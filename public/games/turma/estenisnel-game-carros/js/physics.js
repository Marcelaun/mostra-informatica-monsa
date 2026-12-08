/**
 * TURBO APEX 3D - Vehicle Dynamics & Realistic Suspension Physics
 * 4-wheel independent spring-damper suspension, longitudinal & lateral weight transfer,
 * curb rumble vibration, counter-steering drift dynamics, and collision response.
 */

class VehiclePhysics {
    constructor(carVisual, trackSystem, isPlayer = true) {
        this.car = carVisual;
        this.track = trackSystem;
        this.isPlayer = isPlayer;

        // Position & Orientation
        this.position = new THREE.Vector3();
        this.yaw = 0; // In radians (Y-axis rotation)
        this.velocity = new THREE.Vector3();
        this.speed = 0; // Forward speed in km/h
        this.acceleration = 0; // Current longitudinal accel (m/s^2)

        // Controls
        this.throttle = 0; // 0 to 1
        this.brake = 0;    // 0 to 1
        this.steering = 0; // -1 to 1 (negative = left, positive = right)
        this.isDrifting = false;
        this.isNitro = false;

        // Nitro tank
        this.nitro = 100;
        this.maxNitro = 100;

        // Transmission & Gear Shift Simulation
        this.currentGear = 1;
        this.lastGear = 1;
        this.gearShiftJolt = 0; // Longitudinal jerk on gear change

        // Rotational Dynamics & Yaw Momentum (Ackermann & Angular Inertia)
        this.yawVelocity = 0;   // Rotational velocity (rad/s)
        this.steeringAngle = 0; // Filtered steering rack angle

        // Pacejka Slip & Aerodynamic Downforce
        this.slipAngle = 0;     // Lateral tire slip angle
        this.downforce = 0;     // Aerodynamic high-speed suction
        this.normalLoads = { fl: 0.25, fr: 0.25, rl: 0.25, rr: 0.25 };

        // Real Spring-Damper Suspension System
        this.pitch = 0;          // Chassis pitch angle (rad)
        this.pitchVelocity = 0;
        this.roll = 0;           // Chassis roll angle (rad)
        this.rollVelocity = 0;
        this.bounce = 0;         // Chassis vertical displacement (m)
        this.bounceVelocity = 0;

        // 4-Wheel Individual Suspension Compression
        this.wheelTravel = { fl: 0, fr: 0, rl: 0, rr: 0 };
        this.curbRumble = 0; // Curb vibration intensity
        this.curbBump = { fl: 0, fr: 0, rl: 0, rr: 0 };

        // Drift scoring & Mini-Turbo (from godot-genre-racing)
        this.driftAngle = 0;
        this.driftCharge = 0;      // Mini-Turbo boost accumulator
        this.turboBoostTimer = 0;  // Active burst duration
        this.driftScore = 0;
        this.totalDriftScore = 0;
        this.driftMultiplier = 1;
        this.isCurrentlyDrifting = false;

        // Lap & Checkpoint Tracking
        this.currentLap = 1;
        this.totalLaps = 3;
        this.nextCheckpointIdx = 0;
        this.lapStartTime = 0;
        this.currentLapTime = 0;
        this.bestLapTime = null;
        this.totalRaceTime = 0;
        this.raceFinished = false;

        // Tire Smoke Particles
        this.particlePool = this.initSmokePool();

        // Screen Shake callback
        this.onCollisionShake = null;

        // Cooldown for collision impacts
        this.lastCollisionTime = 0;
    }

    initSmokePool() {
        if (!this.isPlayer) return null;
        const pool = [];
        const geom = new THREE.PlaneGeometry(0.8, 0.8);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xcccccc,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        });

        for (let i = 0; i < 35; i++) {
            const mesh = new THREE.Mesh(geom, mat.clone());
            mesh.rotation.x = -Math.PI / 2;
            mesh.visible = false;
            this.car.scene.add(mesh);
            pool.push({ mesh, life: 0, maxLife: 0.55, scale: 1 });
        }
        return pool;
    }

    spawnSmoke(pos) {
        if (!this.particlePool) return;
        const p = this.particlePool.find(item => item.life <= 0);
        if (p) {
            p.mesh.position.copy(pos);
            p.mesh.position.y += 0.2;
            p.mesh.scale.set(0.6, 0.6, 0.6);
            p.mesh.material.opacity = 0.4;
            p.mesh.visible = true;
            p.life = p.maxLife;
        }
    }

    updateSmoke(dt) {
        if (!this.particlePool) return;
        this.particlePool.forEach(p => {
            if (p.life > 0) {
                p.life -= dt;
                const ratio = p.life / p.maxLife;
                p.mesh.position.y += 0.5 * dt;
                const s = 1 + (1 - ratio) * 2.0;
                p.mesh.scale.set(s, s, s);
                p.mesh.material.opacity = ratio * 0.35;
                if (p.life <= 0) {
                    p.mesh.visible = false;
                }
            }
        });
    }

    setSpawn(trackT, lateralOffset = 0) {
        const pt = this.track.trackSpline.getPointAt(trackT);
        const tangent = this.track.trackSpline.getTangentAt(trackT).normalize();
        const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

        this.position.copy(pt).add(normal.clone().multiplyScalar(lateralOffset));
        this.position.y = pt.y + 0.35;

        this.yaw = Math.atan2(tangent.x, tangent.z);
        this.speed = 0;
        this.acceleration = 0;
        this.velocity.set(0, 0, 0);

        // Reset suspension state
        this.pitch = 0;
        this.pitchVelocity = 0;
        this.roll = 0;
        this.rollVelocity = 0;
        this.bounce = 0;
        this.bounceVelocity = 0;

        this.car.setPosition(this.position.x, this.position.y, this.position.z);
        this.car.setRotation(this.yaw);
    }

    update(dt) {
        if (dt > 0.08) dt = 0.08;

        const cfg = this.car.config;
        const prevSpeed = this.speed;

        // 1. Nitro Boost & Mini-Turbo Handling
        let nitroMultiplier = 1.0;
        if (this.turboBoostTimer > 0) {
            this.turboBoostTimer -= dt;
            nitroMultiplier = Math.max(nitroMultiplier, (cfg.driftBoostPower || 1.30));
        }

        if (this.isNitro && this.nitro > 0 && this.throttle > 0.1) {
            this.nitro = Math.max(0, this.nitro - 25 * dt);
            nitroMultiplier = Math.max(nitroMultiplier, (cfg.nitroPower || 1.45));
            if (this.isPlayer && window.soundEngine) {
                window.soundEngine.setNitro(true);
            }
        } else if (this.turboBoostTimer <= 0) {
            if (this.isPlayer && window.soundEngine) {
                window.soundEngine.setNitro(false);
            }
        }

        // 2. Acceleration, Braking & Dynamic Weight Transfer
        const maxForwardSpeed = cfg.maxSpeed * nitroMultiplier;
        const maxReverseSpeed = -45;
        const accelRate = cfg.acceleration * ((this.isNitro || this.turboBoostTimer > 0) ? 1.6 : 1.0);
        const brakeRate = 92;
        const dragRate = 12;

        if (this.throttle > 0) {
            this.speed += this.throttle * accelRate * dt;
            if (this.speed > maxForwardSpeed) this.speed = maxForwardSpeed;
        } else if (this.brake > 0) {
            if (this.speed > 2) {
                this.speed -= this.brake * brakeRate * dt;
            } else {
                this.speed -= this.brake * (accelRate * 0.45) * dt;
                if (this.speed < maxReverseSpeed) this.speed = maxReverseSpeed;
            }
        } else {
            if (this.speed > 0) {
                this.speed = Math.max(0, this.speed - dragRate * dt);
            } else if (this.speed < 0) {
                this.speed = Math.min(0, this.speed + dragRate * dt);
            }
        }

        // Calculate longitudinal acceleration (m/s^2) for suspension weight transfer
        this.acceleration = ((this.speed - prevSpeed) / 3.6) / Math.max(dt, 0.001);

        // Aerodynamic Downforce (scales quadratically with forward velocity)
        const downforceCoeff = cfg.downforceCoeff || 0.048;
        this.downforce = Math.min(0.08, Math.pow(Math.abs(this.speed) / 220, 2) * downforceCoeff);

        // Dynamic Normal Load Distribution on 4 wheels
        const weightDist = cfg.weightDistribution || 0.50; // rear weight ratio
        const loadFront = (1 - weightDist) - (this.acceleration * 0.012) + (this.downforce * 0.5);
        const loadRear = weightDist + (this.acceleration * 0.012) + (this.downforce * 0.5);

        this.normalLoads.fl = Math.max(0.08, Math.min(0.45, loadFront * 0.5 - this.roll * 0.45));
        this.normalLoads.fr = Math.max(0.08, Math.min(0.45, loadFront * 0.5 + this.roll * 0.45));
        this.normalLoads.rl = Math.max(0.08, Math.min(0.45, loadRear * 0.5 - this.roll * 0.45));
        this.normalLoads.rr = Math.max(0.08, Math.min(0.45, loadRear * 0.5 + this.roll * 0.45));

        // Transmission Gear Shift Simulation (Automatic 1 to 6)
        const newGear = Math.min(6, Math.max(1, Math.floor(Math.abs(this.speed) / 40) + 1));
        if (newGear !== this.currentGear) {
            this.currentGear = newGear;
            this.gearShiftJolt = 0.025;
        }
        this.gearShiftJolt = THREE.MathUtils.lerp(this.gearShiftJolt, 0, dt * 12);

        // Standstill deadzone (clean stop without micro-jitter)
        if (this.throttle === 0 && this.brake === 0 && Math.abs(this.speed) < 0.25) {
            this.speed = 0;
            this.velocity.set(0, 0, 0);
            this.acceleration = 0;
            this.yawVelocity = 0;
        }

        // 3. Realistic Steering & Yaw Angular Inertia (Ackermann + Rotational Momentum)
        const speedRatio = Math.abs(this.speed) / cfg.maxSpeed;
        // High speed stability: progressive steering angle limit to prevent instant snap
        const maxSteerRad = 0.52 * (1.0 / (1.0 + Math.pow(Math.abs(this.speed) / 125, 1.25)));
        const targetSteerAngle = -this.steering * maxSteerRad;
        this.steeringAngle = THREE.MathUtils.lerp(this.steeringAngle, targetSteerAngle, dt * 16);

        // Trail-braking: braking hard into a corner unloads the rear, creating natural controllable rotation
        const isBrakingInTurn = (this.brake > 0 && Math.abs(this.speed) > 35 && Math.abs(this.steering) > 0.15);
        const trailBrakingOversteer = isBrakingInTurn ? 1.45 : 1.0;

        const steerSens = cfg.handling * (0.85 + 0.45 * (1 - Math.min(speedRatio, 1)));
        const steerDir = this.speed >= 0 ? 1 : -1;

        if (Math.abs(this.speed) > 0.2) {
            const targetYawRate = (this.steeringAngle * steerSens * steerDir * trailBrakingOversteer);
            // Rotational momentum with damping: smooth angular acceleration instead of rigid snap
            this.yawVelocity = THREE.MathUtils.lerp(this.yawVelocity, targetYawRate, dt * 14);
            this.yaw += this.yawVelocity * dt;
        } else {
            this.yawVelocity = 0;
            this.steeringAngle = 0;
        }

        // 4. Pacejka-Inspired Tire Friction with Counter-Steering Mechanics
        const forwardVector = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        const rightVector = new THREE.Vector3(forwardVector.z, 0, -forwardVector.x);
        const targetForwardVel = (this.speed / 3.6);

        // Project velocity onto forward and lateral vectors
        if (Math.abs(this.speed) > 0.05 || this.velocity.lengthSq() > 0.001) {
            const currentFwdSpeed = this.velocity.dot(forwardVector);
            const currentLatSpeed = this.velocity.dot(rightVector);

            // Calculate Slip Angle alpha = atan2(v_lat, |v_fwd|)
            this.slipAngle = Math.atan2(currentLatSpeed, Math.max(Math.abs(currentFwdSpeed), 0.5));

            // Dynamic tire grip: high downforce increases grip; drift / handbrake decreases rear lateral grip
            let baseGrip = this.isDrifting ? (cfg.driftGrip || 0.94) : (0.985 + this.downforce * 0.15);
            if (isBrakingInTurn) {
                baseGrip -= 0.035; // Trail-braking slip release
            }
            if (Math.abs(this.speed) < 20) {
                baseGrip = 0.995;
            }

            const newFwdSpeed = THREE.MathUtils.lerp(currentFwdSpeed, targetForwardVel, dt * 10);
            const newLatSpeed = THREE.MathUtils.lerp(currentLatSpeed, 0, (1 - baseGrip) * 8.5 * dt);

            this.velocity.copy(forwardVector).multiplyScalar(newFwdSpeed);
            this.velocity.add(rightVector.clone().multiplyScalar(newLatSpeed));

            this.position.add(this.velocity.clone().multiplyScalar(dt));
        } else {
            this.velocity.set(0, 0, 0);
            this.slipAngle = 0;
        }

        // 5. Drift Angle, Mini-Turbo Charging & Tire Smoke
        this.driftAngle = 0;
        if (this.velocity.length() > 6) {
            const velNorm = this.velocity.clone().normalize();
            this.driftAngle = Math.abs(Math.sin(this.yaw) * velNorm.z - Math.cos(this.yaw) * velNorm.x);
        }

        const isSlipping = (this.driftAngle > 0.20 || Math.abs(this.slipAngle) > 0.18) && this.speed > 38;
        this.isCurrentlyDrifting = isSlipping;

        if (this.isPlayer) {
            if (isSlipping) {
                this.driftScore += Math.floor(this.driftAngle * this.speed * dt * 25);
                this.driftMultiplier = Math.min(4, 1 + Math.floor(this.driftScore / 800));
                this.nitro = Math.min(this.maxNitro, this.nitro + 12 * dt);

                // Accumulate Mini-Turbo boost charge during sustained drift
                this.driftCharge = Math.min(2.5, this.driftCharge + dt * 1.3);

                const rearLeftPos = this.position.clone().add(forwardVector.clone().multiplyScalar(-1.4)).add(rightVector.clone().multiplyScalar(1.1));
                const rearRightPos = this.position.clone().add(forwardVector.clone().multiplyScalar(-1.4)).add(rightVector.clone().multiplyScalar(-1.1));
                this.spawnSmoke(rearLeftPos);
                this.spawnSmoke(rearRightPos);

                if (window.soundEngine) {
                    window.soundEngine.updateSkid(this.driftAngle * 1.5);
                }
            } else {
                // Mini-Turbo Drift-Boost trigger on drift exit!
                if (this.driftCharge > 0.7 && this.speed > 30) {
                    this.executeMiniTurbo(this.driftCharge);
                }
                this.driftCharge = 0;

                if (this.driftScore > 0) {
                    this.totalDriftScore += this.driftScore * this.driftMultiplier;
                    this.driftScore = 0;
                    this.driftMultiplier = 1;
                }
                if (window.soundEngine) {
                    window.soundEngine.updateSkid(0);
                }
            }
        }

        // 6. Track Alignment & Road Height
        const trackInfo = this.track.getClosestTrackPoint(this.position);
        const targetY = trackInfo.center.y + 0.35;
        this.position.y = THREE.MathUtils.lerp(this.position.y, targetY, dt * 10);

        // 7. Track Bounds Collision (Guardrails)
        const totalBarrierDist = (this.track.trackWidth / 2) + this.track.curbWidth + this.track.shoulderWidth - 0.8;
        if (trackInfo.distanceFromCenter > totalBarrierDist) {
            const penetration = trackInfo.distanceFromCenter - totalBarrierDist;
            const pushDir = trackInfo.lateralDist > 0 ? -1 : 1;
            const correctVector = trackInfo.normal.clone().multiplyScalar(penetration * pushDir);

            this.position.add(correctVector);

            const now = performance.now();
            if (Math.abs(this.speed) > 15 && (now - this.lastCollisionTime > 350)) {
                this.lastCollisionTime = now;
                this.speed *= 0.75;

                // Collision impact jostles suspension
                this.pitchVelocity += (Math.random() - 0.5) * 0.8;
                this.rollVelocity += (pushDir > 0 ? 1 : -1) * 1.2;

                if (this.isPlayer && window.soundEngine) {
                    window.soundEngine.playCollision(Math.min(1.0, Math.abs(this.speed) / 90));
                }
                if (this.isPlayer && this.onCollisionShake) {
                    this.onCollisionShake(0.25);
                }
            } else if (Math.abs(this.speed) <= 15) {
                this.speed *= 0.95;
            }
        }

        // 8. REALISTIC 4-WHEEL SUSPENSION SIMULATION (Spring-Damper Dynamics)
        this.updateSuspensionPhysics(dt, trackInfo);

        // 9. Checkpoint & Lap Progression
        this.updateCheckpoints(trackInfo);

        // 10. Update Car Visual Transforms with Full Suspension Telemetry
        this.car.setPosition(this.position.x, this.position.y, this.position.z);
        this.car.setRotation(this.yaw);
        this.car.update(
            this.speed,
            this.steering,
            this.brake > 0,
            (this.isNitro && this.nitro > 0) || this.turboBoostTimer > 0,
            dt,
            {
                pitch: this.pitch,
                roll: this.roll,
                bounce: this.bounce,
                wheels: this.wheelTravel,
                curbBump: this.curbBump
            }
        );

        // Update smoke particles
        this.updateSmoke(dt);
    }

    executeMiniTurbo(charge) {
        const cfg = this.car.config;
        const boostPower = (cfg.driftBoostPower || 1.30);
        this.turboBoostTimer = 0.85;
        this.speed = Math.min(cfg.maxSpeed * boostPower, this.speed + charge * 16);

        if (this.isPlayer) {
            if (window.soundEngine) {
                window.soundEngine.playTurboBlowoff();
                window.soundEngine.setNitro(true);
            }
            if (this.onCollisionShake) {
                this.onCollisionShake(0.18); // Crisp boost punch
            }
        }
    }

    updateSuspensionPhysics(dt, trackInfo) {
        const kSpring = this.car.config.suspensionStiffness || 18.0;
        const dDamper = this.car.config.suspensionDamping || 6.8;
        const arbStiffness = this.car.config.antiRollStiffness || 14.0;

        // A. PITCH (Dive under braking, squat under acceleration & launch)
        let targetPitch = 0;
        if (Math.abs(this.speed) > 0.5) {
            targetPitch = -this.acceleration * 0.0055 + this.gearShiftJolt;
            targetPitch = THREE.MathUtils.clamp(targetPitch, -0.065, 0.08);
        }

        const pitchForce = -kSpring * (this.pitch - targetPitch) - dDamper * this.pitchVelocity;
        this.pitchVelocity += pitchForce * dt;
        this.pitch += this.pitchVelocity * dt;

        // B. ROLL with Anti-Roll Bar (ARB) Coupling
        let targetRoll = 0;
        if (Math.abs(this.speed) > 1.0) {
            const lateralG = (this.speed / 100) * this.steering;
            targetRoll = lateralG * 0.065;
            targetRoll = THREE.MathUtils.clamp(targetRoll, -0.11, 0.11);
        }

        // Anti-roll bar coupling resists excessive lean and keeps tires flat on track
        const arbMoment = (this.wheelTravel.fl - this.wheelTravel.fr) * arbStiffness * 0.12;
        const rollForce = -kSpring * (this.roll - targetRoll) - arbMoment - dDamper * this.rollVelocity;
        this.rollVelocity += rollForce * dt;
        this.roll += this.rollVelocity * dt;

        // C. CURB RUMBLE & ROAD BUMPS (Serrated rumble strips vibration)
        const halfRoad = this.track.trackWidth / 2;
        const curbOuter = halfRoad + this.track.curbWidth;
        const isTouchingCurb = trackInfo.distanceFromCenter >= (halfRoad - 0.4) && trackInfo.distanceFromCenter <= (curbOuter + 0.3);

        let curbVibrationLeft = 0;
        let curbVibrationRight = 0;

        if (isTouchingCurb && Math.abs(this.speed) > 15) {
            const freq = (this.speed / 3.6) * 32;
            const rumbleAmp = Math.min(0.045, (Math.abs(this.speed) / 180) * 0.045);
            const wave = Math.sin(performance.now() * 0.001 * freq) * rumbleAmp;

            if (trackInfo.lateralDist > 0) {
                curbVibrationLeft = wave;
            } else {
                curbVibrationRight = wave;
            }

            this.curbRumble = Math.abs(wave) * 25;
        } else {
            this.curbRumble = 0;
        }

        if (this.isPlayer && window.soundEngine) {
            window.soundEngine.updateCurb(this.curbRumble);
        }

        this.curbBump = {
            fl: curbVibrationLeft,
            fr: curbVibrationRight,
            rl: curbVibrationLeft * 0.8,
            rr: curbVibrationRight * 0.8
        };

        // D. VERTICAL HEAVE & AERODYNAMIC DOWNFORCE (Compresses suspension at high speed)
        const targetBounce = (curbVibrationLeft + curbVibrationRight) * 0.5 - this.downforce;
        const bounceForce = -kSpring * 1.5 * (this.bounce - targetBounce) - dDamper * 1.2 * this.bounceVelocity;
        this.bounceVelocity += bounceForce * dt;
        this.bounce += this.bounceVelocity * dt;

        // E. 4-WHEEL INDEPENDENT VERTICAL DEFLECTION (Suspension Travel)
        this.wheelTravel.fl = this.pitch * 1.2 - this.roll * 0.9 + curbVibrationLeft;
        this.wheelTravel.fr = this.pitch * 1.2 + this.roll * 0.9 + curbVibrationRight;
        this.wheelTravel.rl = -this.pitch * 1.2 - this.roll * 0.9 + curbVibrationLeft * 0.8;
        this.wheelTravel.rr = -this.pitch * 1.2 + this.roll * 0.9 + curbVibrationRight * 0.8;

        // Dampen completely when vehicle is stationary
        if (Math.abs(this.speed) < 0.2 && this.throttle === 0) {
            this.pitch = THREE.MathUtils.lerp(this.pitch, 0, dt * 10);
            this.pitchVelocity = 0;
            this.roll = THREE.MathUtils.lerp(this.roll, 0, dt * 10);
            this.rollVelocity = 0;
            this.bounce = THREE.MathUtils.lerp(this.bounce, 0, dt * 10);
            this.bounceVelocity = 0;
        }
    }

    updateCheckpoints(trackInfo) {
        if (this.raceFinished) return;

        const nextCp = this.track.checkpoints[this.nextCheckpointIdx];
        const distSq = this.position.distanceToSquared(nextCp.center);

        if (distSq < (nextCp.radius * nextCp.radius * 2.5)) {
            if (this.isPlayer && this.nextCheckpointIdx !== 0 && window.soundEngine) {
                window.soundEngine.playCheckpoint();
            }

            this.nextCheckpointIdx = (this.nextCheckpointIdx + 1) % this.track.numCheckpoints;

            if (this.nextCheckpointIdx === 0) {
                const lapTime = (performance.now() - this.lapStartTime) / 1000;

                if (this.lapStartTime > 0) {
                    if (this.bestLapTime === null || lapTime < this.bestLapTime) {
                        this.bestLapTime = lapTime;
                    }
                    if (this.isPlayer && window.soundEngine) {
                        window.soundEngine.playLapComplete();
                    }
                }

                this.currentLap++;
                this.lapStartTime = performance.now();

                if (this.currentLap > this.totalLaps) {
                    this.raceFinished = true;
                }
            }
        }
    }
}
