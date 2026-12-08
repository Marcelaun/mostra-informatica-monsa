// Soccer Ball with Ballistic Parabolic Physics, Magnus Banana Curve & Realistic Turf Collision
class SoccerBall {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.soundEngine = soundEngine;
        this.radius = 0.23; // Official soccer ball proportion

        this.velocity = new THREE.Vector3(0, 0, 0);
        this.spin = new THREE.Vector3(0, 0, 0);
        this.gravity = -12.5; // Realistic soccer gravity
        this.drag = 0.996;
        this.bounceRestitution = 0.48; // Realistic turf dampening
        this.groundFriction = 0.90;
        this.curveAcceleration = 0;

        this.isKicked = false;
        this.hasHitPost = false;
        this.hasScored = false;
        this.isSaved = false;
        this.isBlocked = false;
        this.isOutOfBounds = false;
        this.isStopped = false;
        this.timeSinceKick = 0;

        this.trailPositions = [];
        this.maxTrailLength = 30;

        this.initMesh();
        this.initTrail();
        this.resetPosition(0, -4); // Default penalty spot
    }

    createBallTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        // Pure white base leather
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 512, 256);

        // Draw classic pentagons & hexagons with gold/neon trims
        const drawPatch = (x, y, radius, color = '#111827') => {
            ctx.fillStyle = color;
            ctx.strokeStyle = '#030712';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
                const px = x + radius * Math.cos(angle);
                const py = y + radius * Math.sin(angle);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Champion gold inner trim
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 1.8;
            ctx.stroke();
        };

        const patchRadius = 26;
        for (let row = 0; row < 5; row++) {
            const y = 30 + row * 50;
            const offsetX = (row % 2) * 45;
            for (let col = 0; col < 6; col++) {
                const x = 35 + col * 90 + offsetX;
                drawPatch(x, y, patchRadius, '#111827');
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    initMesh() {
        const geo = new THREE.SphereGeometry(this.radius, 32, 32);
        const tex = this.createBallTexture();
        const mat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.3,
            metalness: 0.1
        });

        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.scene.add(this.mesh);

        // Ground shadow
        const shadowGeo = new THREE.CircleGeometry(this.radius * 1.15, 24);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x051508,
            transparent: true,
            opacity: 0.55
        });
        this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadowMesh.rotation.x = -Math.PI / 2;
        this.shadowMesh.position.y = 0.01;
        this.scene.add(this.shadowMesh);
    }

    initTrail() {
        const trailGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(this.maxTrailLength * 3);
        const colors = new Float32Array(this.maxTrailLength * 3);

        for (let i = 0; i < this.maxTrailLength; i++) {
            const ratio = i / this.maxTrailLength;
            colors[i * 3] = 0.1 + 0.9 * (1 - ratio);
            colors[i * 3 + 1] = 0.9 * (1 - ratio);
            colors[i * 3 + 2] = 1.0 * ratio;
        }

        trailGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        trailGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const trailMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.75,
            linewidth: 3
        });

        this.trailLine = new THREE.Line(trailGeo, trailMat);
        this.scene.add(this.trailLine);
    }

    resetPosition(x = 0, z = -4) {
        this.mesh.position.set(x, this.radius, z);
        this.mesh.rotation.set(0, 0, 0);
        this.velocity.set(0, 0, 0);
        this.spin.set(0, 0, 0);
        this.curveAcceleration = 0;
        this.isKicked = false;
        this.hasHitPost = false;
        this.hasScored = false;
        this.isSaved = false;
        this.isBlocked = false;
        this.isOutOfBounds = false;
        this.isStopped = false;
        this.timeSinceKick = 0;
        this.trailPositions = [];
        this.updateTrail();
        this.updateShadow();
    }

    // Ballistic calculation to reach target with authentic soccer flight
    kick(targetVector, power = 1.0, spinAmount = 0) {
        if (this.isKicked) return;

        this.isKicked = true;
        this.hasHitPost = false;
        this.hasScored = false;
        this.isSaved = false;
        this.isBlocked = false;
        this.isOutOfBounds = false;
        this.isStopped = false;
        this.timeSinceKick = 0;
        this.trailPositions = [];

        const p0 = this.mesh.position.clone();
        const pTarget = targetVector.clone();

        // Flight time scaled from power:
        // power 0.6 -> 0.72s (placed curl), power 1.25 -> 0.44s (pancada)
        const clampedPower = THREE.MathUtils.clamp(power, 0.55, 1.35);
        const flightTime = THREE.MathUtils.clamp(0.60 / clampedPower, 0.40, 0.80);
        this.flightDuration = flightTime;

        // Forward Z distance & velocity
        const distZ = pTarget.z - p0.z;
        const vz = distZ / flightTime;

        // Vertical Y velocity: targetY = y0 + vy*T + 0.5*g*T^2
        // => vy = (targetY - y0 - 0.5*g*T^2) / T
        const distY = pTarget.y - p0.y;
        const vy = (distY - 0.5 * this.gravity * flightTime * flightTime) / flightTime;

        // Lateral X velocity with Magnus curve compensation
        // If there is spin, lateral acceleration = -spinAmount * 11.5
        const curveAcc = -spinAmount * 11.5;
        this.curveAcceleration = curveAcc;

        // Initial Vx starts towards target, offset slightly by curve so it bends into the goal
        const distX = pTarget.x - p0.x;
        const vx = (distX - 0.5 * curveAcc * flightTime * flightTime) / flightTime;

        this.velocity.set(vx, vy, vz);

        // Visual ball roll and spin
        this.spin.set(
            (Math.random() - 0.5) * 4,
            -spinAmount * 24,
            spinAmount * 12
        );

        this.soundEngine.playKick(clampedPower);
    }

    update(delta, stadium, goalkeeper, wall) {
        this.updateShadow();

        if (!this.isKicked) return;

        this.timeSinceKick += delta;

        // Apply Lateral Magnus Curve Acceleration
        if (Math.abs(this.curveAcceleration) > 0.01) {
            this.velocity.x += this.curveAcceleration * delta;
        }

        // Apply Gravity
        this.velocity.y += this.gravity * delta;

        // Apply Aerodynamic Drag
        this.velocity.multiplyScalar(Math.pow(this.drag, delta * 60));

        // Update Position
        this.mesh.position.addScaledVector(this.velocity, delta);

        // Rotate ball dynamically
        const rotAxis = new THREE.Vector3(-this.velocity.z, 0, this.velocity.x).normalize();
        const rotAngle = (this.velocity.length() / this.radius) * delta;
        if (rotAxis.lengthSq() > 0.001) {
            this.mesh.rotateOnWorldAxis(rotAxis, rotAngle);
        }

        // Trail recording
        this.trailPositions.push(this.mesh.position.clone());
        if (this.trailPositions.length > this.maxTrailLength) {
            this.trailPositions.shift();
        }
        this.updateTrail();

        // Ground Collision & Bounce
        if (this.mesh.position.y <= this.radius) {
            this.mesh.position.y = this.radius;
            if (Math.abs(this.velocity.y) > 0.6) {
                this.velocity.y = -this.velocity.y * this.bounceRestitution;
                this.velocity.x *= this.groundFriction;
                this.velocity.z *= this.groundFriction;
            } else {
                this.velocity.y = 0;
                this.velocity.x *= this.groundFriction;
                this.velocity.z *= this.groundFriction;
            }

            // Detect if ball has come to a stop on turf
            if (this.timeSinceKick > 0.5 && this.velocity.length() < 0.4) {
                this.isStopped = true;
            }
        }

        // Check Goal Post Collisions
        this.checkPostCollisions(stadium);

        // Check Defensive Wall Collision
        if (wall && wall.isActive) {
            wall.checkBallCollision(this);
        }

        // Check Goalkeeper Collision
        if (goalkeeper && !this.isSaved && !this.hasScored) {
            goalkeeper.checkBallCollision(this);
        }

        // Check Goal Net & Line Collision
        this.checkGoalCollision(stadium);
    }

    checkPostCollisions(stadium) {
        if (this.hasHitPost) return;

        const p = this.mesh.position;
        const gz = stadium.goalZ;
        const halfW = stadium.goalWidth / 2;
        const h = stadium.goalHeight;
        const postRad = 0.09;
        const totalRad = this.radius + postRad;

        // Check around the goal line plane Z
        if (Math.abs(p.z - gz) < totalRad) {
            // Left Post collision
            const distLeft = Math.hypot(p.x - (-halfW), p.z - gz);
            if (distLeft < totalRad && p.y <= h + totalRad) {
                this.resolvePostBounce(new THREE.Vector3(-halfW, p.y, gz));
                return;
            }

            // Right Post collision
            const distRight = Math.hypot(p.x - halfW, p.z - gz);
            if (distRight < totalRad && p.y <= h + totalRad) {
                this.resolvePostBounce(new THREE.Vector3(halfW, p.y, gz));
                return;
            }

            // Crossbar collision
            const distCross = Math.hypot(p.y - h, p.z - gz);
            if (distCross < totalRad && Math.abs(p.x) <= halfW + totalRad) {
                this.resolvePostBounce(new THREE.Vector3(p.x, h, gz));
                return;
            }
        }
    }

    resolvePostBounce(postCenter) {
        this.hasHitPost = true;
        this.soundEngine.playPostHit();

        const normal = this.mesh.position.clone().sub(postCenter).normalize();
        const dot = this.velocity.dot(normal);
        this.velocity.sub(normal.multiplyScalar(2 * dot));
        this.velocity.multiplyScalar(0.70); // Loss
        this.curveAcceleration = 0; // Curve breaks on post hit
        this.spin.multiplyScalar(-0.5);

        this.mesh.position.addScaledVector(normal, 0.08);
    }

    checkGoalCollision(stadium) {
        const p = this.mesh.position;
        const gz = stadium.goalZ;
        const halfW = stadium.goalWidth / 2;
        const h = stadium.goalHeight;
        const depth = stadium.goalDepth;

        // Check if ball is crossing into the goal
        if (!this.hasScored && p.z <= gz && p.z >= gz - depth) {
            if (Math.abs(p.x) < halfW - this.radius && p.y < h - this.radius && p.y >= this.radius * 0.3) {
                this.hasScored = true;
                this.soundEngine.playNetSwish();
                stadium.triggerNetRattle();
            }
        }

        // Inside net deceleration
        if (p.z <= gz && p.z >= gz - depth) {
            if (Math.abs(p.x) <= halfW && p.y <= h) {
                this.velocity.multiplyScalar(0.85);
                if (p.z <= gz - depth + this.radius) {
                    this.velocity.z = Math.abs(this.velocity.z) * 0.2;
                    p.z = gz - depth + this.radius;
                }
                if (Math.abs(p.x) >= halfW - this.radius) {
                    this.velocity.x *= -0.2;
                    p.x = Math.sign(p.x) * (halfW - this.radius);
                }
                if (p.y >= h - this.radius) {
                    this.velocity.y *= -0.2;
                    p.y = h - this.radius;
                }
            }
        }

        // Out of bounds detection
        if (p.z <= gz && !this.hasScored) {
            if (Math.abs(p.x) >= halfW || p.y >= h) {
                this.isOutOfBounds = true;
            }
        }

        if (p.z < gz - depth - 1.0 || p.z > 22 || Math.abs(p.x) > 24) {
            this.isOutOfBounds = true;
        }
    }

    updateShadow() {
        if (!this.shadowMesh) return;
        this.shadowMesh.position.x = this.mesh.position.x;
        this.shadowMesh.position.z = this.mesh.position.z;

        const height = Math.max(0, this.mesh.position.y - this.radius);
        const scale = 1 + height * 0.25;
        this.shadowMesh.scale.set(scale, scale, 1);
        this.shadowMesh.material.opacity = Math.max(0.08, 0.55 - height * 0.08);
    }

    updateTrail() {
        if (!this.trailLine) return;
        const posAttr = this.trailLine.geometry.attributes.position;
        const count = this.trailPositions.length;

        for (let i = 0; i < this.maxTrailLength; i++) {
            if (i < count) {
                const p = this.trailPositions[i];
                posAttr.setXYZ(i, p.x, p.y, p.z);
            } else if (count > 0) {
                const last = this.trailPositions[count - 1];
                posAttr.setXYZ(i, last.x, last.y, last.z);
            } else {
                posAttr.setXYZ(i, this.mesh.position.x, this.mesh.position.y, this.mesh.position.z);
            }
        }
        posAttr.needsUpdate = true;
        this.trailLine.geometry.setDrawRange(0, count);
    }
}

window.SoccerBall = SoccerBall;
