/* ===================================================================
   CYBERDRIVE 3D - VEHICLE PHYSICS & DYNAMICS ENGINE
   Arcade Physics with Realistic Drift Slip, Gear Ratios & Nitro Boost
   =================================================================== */

class VehiclePhysics {
  constructor(car, trackManager) {
    this.car = car;
    this.track = trackManager;

    // Transform State
    this.position = new THREE.Vector3(0, 0, 5); // Start on track
    this.heading = 0; // Yaw angle in radians (faces along track tangent)
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.speed = 0; // Scalar forward speed in m/s (1 m/s = 3.6 km/h)
    this.verticalVelocity = 0;
    this.isAirborne = false;

    // Steering & Controls
    this.steerAngle = 0;
    this.targetSteer = 0;
    this.maxSteerAngle = 0.52; // ~30 degrees

    // Engine & Transmission
    this.throttle = 0;
    this.brake = 0;
    this.handbrake = false;
    this.nitro = false;
    this.gear = 1;
    this.rpm = 1000;
    this.rpmRatio = 0.1;

    // Performance Specs
    this.maxSpeedNormal = 65; // ~234 km/h
    this.maxSpeedNitro = 82;  // ~295 km/h
    this.acceleration = 36.0;  // m/s^2 base torque
    this.brakingPower = 48.0;
    this.reverseMaxSpeed = 16; // ~58 km/h
    this.dragCoeff = 0.28;

    // Nitro System
    this.nitroCapacity = 100;
    this.nitroAmount = 100;
    this.nitroDrainRate = 28; // per second
    this.nitroRechargeRate = 6; // passive regen per second

    // Drift Dynamics
    this.isDrifting = false;
    this.driftAngle = 0;
    this.driftScore = 0;
    this.driftMultiplier = 1;
    this.driftTimer = 0;

    // Lap & Racing Stats
    this.currentLap = 1;
    this.lapStartTime = performance.now();
    this.currentLapTime = 0;
    this.bestLapTime = null;
    this.coinsCollected = 0;
    this.nextCheckpointIndex = 0;

    // Skid marks & Particles references
    this.particleSystem = null;

    this.alignToTrackStart();
  }

  alignToTrackStart() {
    const startPoint = this.track.trackCurve.getPointAt(0);
    const tangent = this.track.trackCurve.getTangentAt(0).normalize();
    this.position.copy(startPoint).add(new THREE.Vector3(0, 0.45, 10));
    this.heading = Math.atan2(tangent.x, tangent.z);
    this.car.mesh.position.copy(this.position);
    this.car.mesh.rotation.y = this.heading;
  }

  setInputs(input) {
    // Accelerate / Reverse
    this.throttle = input.forward ? 1 : 0;
    this.brake = input.backward ? 1 : 0;
    
    // Steering
    this.targetSteer = 0;
    if (input.left) this.targetSteer += this.maxSteerAngle;
    if (input.right) this.targetSteer -= this.maxSteerAngle;

    // Handbrake / Drift
    this.handbrake = input.handbrake;

    // Nitro
    this.nitro = input.nitro && this.nitroAmount > 5;
  }

  update(dt) {
    if (dt > 0.1) dt = 0.1; // Clamp delta time against tab lags

    // 1. Steering Interpolation with speed-dependent damping
    const speedRatio = Math.min(1, Math.abs(this.speed) / 45);
    const currentMaxSteer = this.maxSteerAngle * (1 - speedRatio * 0.45);
    const clampedTargetSteer = Math.max(-currentMaxSteer, Math.min(currentMaxSteer, this.targetSteer));
    const steerSpeed = this.handbrake ? 12 : 8;
    this.steerAngle += (clampedTargetSteer - this.steerAngle) * steerSpeed * dt;

    // 2. Nitro Handling
    const isNitroActive = this.nitro && this.throttle > 0 && this.speed > 3;
    if (isNitroActive) {
      this.nitroAmount = Math.max(0, this.nitroAmount - this.nitroDrainRate * dt);
    } else {
      this.nitroAmount = Math.min(this.nitroCapacity, this.nitroAmount + this.nitroRechargeRate * dt);
    }

    // 3. Engine Acceleration & Braking
    const maxSpeed = isNitroActive ? this.maxSpeedNitro : this.maxSpeedNormal;
    let accelForce = 0;

    if (this.throttle > 0) {
      // Forward drive
      const availableTorque = this.getTorqueCurve(this.speed);
      const nitroMultiplier = isNitroActive ? 1.85 : 1.0;
      accelForce = this.acceleration * availableTorque * nitroMultiplier;
      this.speed += accelForce * dt;
      if (this.speed > maxSpeed) this.speed = maxSpeed;
    } else if (this.brake > 0) {
      // Braking or Reverse
      if (this.speed > 1.5) {
        this.speed -= this.brakingPower * dt;
        if (this.speed < 0) this.speed = 0;
      } else {
        // Reverse
        this.speed -= (this.acceleration * 0.6) * dt;
        if (this.speed < -this.reverseMaxSpeed) this.speed = -this.reverseMaxSpeed;
      }
    } else {
      // Coasting aerodynamic drag & rolling resistance
      const naturalDrag = this.dragCoeff * (this.speed * Math.abs(this.speed)) * 0.04 + 3.5;
      if (this.speed > 0) {
        this.speed -= naturalDrag * dt;
        if (this.speed < 0) this.speed = 0;
      } else if (this.speed < 0) {
        this.speed += naturalDrag * dt;
        if (this.speed > 0) this.speed = 0;
      }
    }

    // Handbrake extra deceleration
    if (this.handbrake && Math.abs(this.speed) > 10) {
      this.speed -= 12 * dt;
    }

    // 4. Drift Mechanics & Lateral Slip
    const lateralSpeed = Math.sin(this.steerAngle) * this.speed;
    const isSlideRequested = this.handbrake || (Math.abs(lateralSpeed) > 12 && Math.abs(this.speed) > 22);

    if (isSlideRequested && Math.abs(this.speed) > 12) {
      this.isDrifting = true;
      const driftDir = Math.sign(this.steerAngle || this.driftAngle || 1);
      const targetDriftAngle = driftDir * Math.min(0.75, Math.abs(this.steerAngle) * 1.6 + 0.25);
      this.driftAngle += (targetDriftAngle - this.driftAngle) * 6 * dt;

      // Turning yaw acceleration into drift
      this.heading += (this.steerAngle * (this.speed / 28) * 1.6) * dt;

      // Accumulate Drift Score
      const angleFactor = Math.abs(this.driftAngle);
      const speedKmH = Math.abs(this.speed) * 3.6;
      this.driftScore += Math.floor(speedKmH * angleFactor * this.driftMultiplier * dt * 10);
      this.driftTimer += dt;
      if (this.driftTimer > 2.0) this.driftMultiplier = 2;
      if (this.driftTimer > 4.5) this.driftMultiplier = 3;
      if (this.driftTimer > 8.0) this.driftMultiplier = 4;
    } else {
      this.isDrifting = false;
      this.driftAngle *= Math.exp(-8 * dt); // Recover straight alignment
      this.heading += (this.steerAngle * (this.speed / 38)) * dt;
      this.driftTimer = 0;
      this.driftMultiplier = 1;
    }

    // 5. Update Position Vector based on Heading & Drift Angle
    const effectiveTravelAngle = this.heading - this.driftAngle * 0.65;
    const forwardX = Math.sin(effectiveTravelAngle);
    const forwardZ = Math.cos(effectiveTravelAngle);

    this.position.x += forwardX * this.speed * dt;
    this.position.z += forwardZ * this.speed * dt;

    // 6. Vertical Gravity & Suspension
    if (this.position.y > 0.45) {
      this.verticalVelocity -= 22 * dt; // Gravity
      this.position.y += this.verticalVelocity * dt;
      this.isAirborne = true;
      if (this.position.y <= 0.45) {
        this.position.y = 0.45;
        this.verticalVelocity = 0;
        this.isAirborne = false;
        // Landing audio impact
        if (window.gameAudio) window.gameAudio.playCrash(0.4);
      }
    } else {
      this.position.y = 0.45;
      this.verticalVelocity = 0;
      this.isAirborne = false;
    }

    // 7. Update 3D Model Transform
    this.car.mesh.position.copy(this.position);
    this.car.mesh.rotation.y = this.heading;

    // Update Wheel spins, steering, lights & flames
    this.car.update(
      dt,
      this.speed,
      this.steerAngle,
      this.brake > 0 && this.speed > 2,
      this.speed < -1,
      isNitroActive,
      this.throttle
    );

    // 8. Transmission & RPM Simulation
    this.updateGearsAndRPM();

    // 9. Collision Checks (Barriers, Boost Pads, Collectibles, Checkpoints)
    this.handleCollisions();

    // 10. Update Lap Timing
    this.updateLapTimes();
  }

  getTorqueCurve(speed) {
    // 6 gear ratios
    const kmh = Math.abs(speed) * 3.6;
    if (kmh < 45) return 1.4;
    if (kmh < 95) return 1.25;
    if (kmh < 150) return 1.1;
    if (kmh < 205) return 0.95;
    if (kmh < 250) return 0.8;
    return 0.65;
  }

  updateGearsAndRPM() {
    const kmh = Math.abs(this.speed) * 3.6;
    if (this.speed < -0.5) {
      this.gear = 'R';
      this.rpmRatio = Math.min(1, Math.abs(kmh) / 55);
    } else if (kmh < 42) {
      this.gear = 1;
      this.rpmRatio = kmh / 42;
    } else if (kmh < 85) {
      this.gear = 2;
      this.rpmRatio = (kmh - 38) / 47;
    } else if (kmh < 135) {
      this.gear = 3;
      this.rpmRatio = (kmh - 80) / 55;
    } else if (kmh < 185) {
      this.gear = 4;
      this.rpmRatio = (kmh - 130) / 55;
    } else if (kmh < 235) {
      this.gear = 5;
      this.rpmRatio = (kmh - 180) / 55;
    } else {
      this.gear = 6;
      this.rpmRatio = Math.min(1, (kmh - 230) / 65);
    }

    this.rpmRatio = Math.max(0.12, Math.min(1.0, this.rpmRatio));
    this.rpm = Math.floor(900 + this.rpmRatio * 7600);
  }

  handleCollisions() {
    const carPos = this.position;
    const carRadius = 2.4;

    // A. Track Perimeter Barrier Collisions
    for (let i = 0; i < this.track.colliders.length; i++) {
      const col = this.track.colliders[i];
      const dist = carPos.distanceTo(col.position);
      if (dist < carRadius + col.radius) {
        // Bounce reaction
        const pushDir = new THREE.Vector3().subVectors(carPos, col.position).normalize();
        this.position.addScaledVector(pushDir, 0.4);
        this.speed *= -0.45; // Speed penalty + rebound
        this.heading += (Math.random() - 0.5) * 0.3; // Deflection

        if (window.gameAudio) {
          window.gameAudio.playCrash(0.65);
        }
        break;
      }
    }

    // B. Speed Boost Pads
    this.track.boostPads.forEach(pad => {
      const dist = carPos.distanceTo(pad.position);
      if (dist < pad.radius) {
        this.speed = Math.max(this.speed + 18, 62); // Instant surge to ~225+ km/h
        this.nitroAmount = Math.min(this.nitroCapacity, this.nitroAmount + 35);
        if (window.gameAudio) {
          window.gameAudio.playBoostPadSound();
        }
        // Flash HUD notification
        if (window.showHudNotification) {
          window.showHudNotification("BOOST SURGE!", "nitro");
        }
      }
    });

    // C. Energy Gems Collectibles
    this.track.collectibles.forEach(gem => {
      if (!gem.collected) {
        const dist = carPos.distanceTo(gem.mesh.position);
        if (dist < gem.radius) {
          gem.collected = true;
          this.coinsCollected++;
          this.nitroAmount = Math.min(this.nitroCapacity, this.nitroAmount + 25);
          if (window.gameAudio) {
            window.gameAudio.playCoinChime();
          }
          if (window.showHudNotification) {
            window.showHudNotification("+1 GEM (+25% NITRO)", "checkpoint");
          }
        }
      }
    });

    // D. Dynamic Cones & Obstacles
    this.track.dynamicProps.forEach(prop => {
      if (!prop.isHit) {
        const dist = carPos.distanceTo(prop.mesh.position);
        if (dist < carRadius + prop.radius) {
          prop.isHit = true;
          // Launch prop with car momentum
          const hitImpulse = new THREE.Vector3(
            Math.sin(this.heading) * (this.speed * 0.7),
            12 + Math.random() * 8,
            Math.cos(this.heading) * (this.speed * 0.7)
          );
          prop.velocity.copy(hitImpulse);
          prop.rotVelocity.set(Math.random() * 15, Math.random() * 15, Math.random() * 15);
          if (window.gameAudio) {
            window.gameAudio.playCrash(0.3);
          }
        }
      }
    });

    // E. Checkpoints & Finish Line
    const currentCp = this.track.checkpoints[this.nextCheckpointIndex];
    if (currentCp) {
      const dist = carPos.distanceTo(currentCp.position);
      if (dist < currentCp.radius) {
        currentCp.passed = true;
        this.nextCheckpointIndex++;

        // Pass Finish Line (Completed Lap)
        if (this.nextCheckpointIndex >= this.track.checkpoints.length) {
          this.onCompleteLap();
        } else {
          if (window.gameAudio) window.gameAudio.playCheckpointChime();
          if (window.showHudNotification) {
            window.showHudNotification(`CHECKPOINT ${this.nextCheckpointIndex} / ${this.track.checkpoints.length}`, "checkpoint");
          }
        }
      }
    }
  }

  onCompleteLap() {
    const lapTime = (performance.now() - this.lapStartTime) / 1000;
    if (!this.bestLapTime || lapTime < this.bestLapTime) {
      this.bestLapTime = lapTime;
      if (window.showHudNotification) {
        window.showHudNotification(`NEW RECORD! ${lapTime.toFixed(2)}s`, "lap");
      }
    } else {
      if (window.showHudNotification) {
        window.showHudNotification(`LAP ${this.currentLap} COMPLETED: ${lapTime.toFixed(2)}s`, "lap");
      }
    }

    if (window.gameAudio) window.gameAudio.playCheckpointChime();

    this.currentLap++;
    this.nextCheckpointIndex = 0;
    this.lapStartTime = performance.now();
    this.track.resetLapCollectibles();
  }

  updateLapTimes() {
    this.currentLapTime = (performance.now() - this.lapStartTime) / 1000;
  }

  resetPosition() {
    this.alignToTrackStart();
    this.speed = 0;
    this.velocity.set(0, 0, 0);
    this.steerAngle = 0;
    this.driftAngle = 0;
  }
}

window.VehiclePhysics = VehiclePhysics;
