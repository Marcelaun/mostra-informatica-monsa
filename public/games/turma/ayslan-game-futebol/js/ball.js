// Soccer Ball with Procedural Texture, Aerodynamic Physics & Curve Spin (Magnus Effect)
class Ball {
    constructor(scene) {
        this.scene = scene;
        this.radius = 0.22;
        this.mesh = null;

        // Physics State
        this.position = new THREE.Vector3(0, this.radius, 11); // Penalty spot at z = 11
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.spin = new THREE.Vector3(0, 0, 0); // Angular velocity for curve/dip
        this.isMoving = false;
        this.hasScored = false;
        this.hasHitPost = false;
        this.hasHitNet = false;
        this.hasBeenSaved = false;
        this.isOutOfBounds = false;
        this.flightTime = 0;

        // Tuning parameters
        this.gravity = -13.5;
        this.drag = 0.994;
        this.magnusCoeff = 0.0035;

        this.init();
    }

    createSoccerTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // White base leather
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Subtle leather texture noise
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
            const grain = (Math.random() - 0.5) * 12;
            data[i] = Math.min(255, Math.max(0, data[i] + grain));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + grain));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + grain));
        }
        ctx.putImageData(imgData, 0, 0);

        // Draw classic soccer ball black pentagons and pentagon trim
        function drawPolygon(x, y, radius, sides, color, strokeColor = '#0f172a') {
            ctx.fillStyle = color;
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 6;
            ctx.beginPath();
            for (let i = 0; i < sides; i++) {
                const angle = (i * 2 * Math.PI / sides) - Math.PI / 2;
                const px = x + radius * Math.cos(angle);
                const py = y + radius * Math.sin(angle);
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Internal geometric accents for modern champion league style
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        // Grid of pentagons across UV sphere map
        const pentagonPositions = [
            { x: 256, y: 150 }, { x: 768, y: 150 },
            { x: 128, y: 350 }, { x: 512, y: 350 }, { x: 896, y: 350 },
            { x: 384, y: 220 }, { x: 640, y: 220 },
            { x: 512, y: 90 },  { x: 0, y: 220 }, { x: 1024, y: 220 }
        ];

        pentagonPositions.forEach(p => {
            drawPolygon(p.x, p.y, 52, 5, '#1e293b', '#0f172a');
        });

        // Add stylish gold & teal graphics stripes (Modern match ball)
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(512, 256, 110, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(512, 256, 125, 0, Math.PI * 2);
        ctx.stroke();

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        return texture;
    }

    init() {
        const ballGeo = new THREE.SphereGeometry(this.radius, 32, 32);
        const ballMat = new THREE.MeshStandardMaterial({
            map: this.createSoccerTexture(),
            roughness: 0.35,
            metalness: 0.1
        });

        this.mesh = new THREE.Mesh(ballGeo, ballMat);
        this.mesh.castShadow = true;
        this.mesh.receiveShadow = true;
        this.mesh.position.copy(this.position);
        this.scene.add(this.mesh);

        // Ground shadow blob for extra visual punch
        const shadowGeo = new THREE.CircleGeometry(this.radius * 1.2, 24);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x051008,
            transparent: true,
            opacity: 0.45
        });
        this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadowMesh.rotation.x = -Math.PI / 2;
        this.shadowMesh.position.set(this.position.x, 0.01, this.position.z);
        this.scene.add(this.shadowMesh);
    }

    reset() {
        this.position.set(0, this.radius, 11);
        this.velocity.set(0, 0, 0);
        this.spin.set(0, 0, 0);
        this.isMoving = false;
        this.hasScored = false;
        this.hasHitPost = false;
        this.hasHitNet = false;
        this.hasBeenSaved = false;
        this.isOutOfBounds = false;
        this.flightTime = 0;

        if (this.mesh) {
            this.mesh.position.copy(this.position);
            this.mesh.rotation.set(0, 0, 0);
        }
        if (this.shadowMesh) {
            this.shadowMesh.position.set(this.position.x, 0.01, this.position.z);
            this.shadowMesh.scale.set(1, 1, 1);
        }
    }

    // Launch ball towards goal with power, horizontal angle, vertical elevation and curve spin
    kick(power, targetX, targetY, curveSpin = 0) {
        this.isMoving = true;
        this.flightTime = 0;
        this.hasScored = false;
        this.hasHitPost = false;
        this.hasHitNet = false;
        this.hasBeenSaved = false;
        this.isOutOfBounds = false;

        // Calculate velocity needed to travel from z = 11 to goal z = 0
        const distanceZ = 11.0;
        // Flight duration between 0.38s (fast rocket) and 0.75s (lofted shot)
        const duration = THREE.MathUtils.lerp(0.72, 0.40, Math.min(1.0, power));

        const vz = -distanceZ / duration;
        const vx = (targetX - this.position.x) / duration;
        // Gravity compensation: targetY = y0 + vy * t + 0.5 * g * t^2 => vy = (targetY - y0 - 0.5 * g * t^2) / t
        const vy = (targetY - this.position.y - 0.5 * this.gravity * duration * duration) / duration;

        this.velocity.set(vx, vy, vz);

        // Spin: Y-axis spin gives horizontal curve (Magnus effect)
        // X-axis spin gives top-spin or back-spin
        this.spin.set(-power * 8, curveSpin * 18, -curveSpin * 6);

        if (window.soundFX) {
            window.soundFX.playKick(power);
        }
    }

    update(deltaTime, stadium) {
        if (!this.isMoving) return;

        this.flightTime += deltaTime;

        // Magnus effect: lateral acceleration perpendicular to velocity & spin
        // a_magnus = S * (spin x velocity)
        const magnus = new THREE.Vector3().crossVectors(this.spin, this.velocity).multiplyScalar(this.magnusCoeff);
        this.velocity.addScaledVector(magnus, deltaTime);

        // Gravity
        this.velocity.y += this.gravity * deltaTime;

        // Air drag
        this.velocity.multiplyScalar(Math.pow(this.drag, deltaTime * 60));

        // Position update
        this.position.addScaledVector(this.velocity, deltaTime);

        // Ball rotation in 3D
        if (this.mesh) {
            const rotSpeed = this.velocity.length() * 3.5;
            this.mesh.rotation.x += this.spin.x * deltaTime + (this.velocity.z < 0 ? -rotSpeed * deltaTime * 0.2 : rotSpeed * deltaTime * 0.2);
            this.mesh.rotation.y += this.spin.y * deltaTime;
            this.mesh.rotation.z += this.spin.z * deltaTime + (this.velocity.x * deltaTime * 0.2);
            this.mesh.position.copy(this.position);
        }

        // Shadow update
        if (this.shadowMesh) {
            this.shadowMesh.position.x = this.position.x;
            this.shadowMesh.position.z = this.position.z;
            const height = Math.max(0, this.position.y - this.radius);
            const scale = Math.max(0.2, 1.0 - height * 0.25);
            this.shadowMesh.scale.set(scale, scale, 1);
            this.shadowMesh.material.opacity = Math.max(0.1, 0.45 - height * 0.12);
        }

        // Ground collision & bouncing
        if (this.position.y <= this.radius) {
            this.position.y = this.radius;
            if (Math.abs(this.velocity.y) > 0.8) {
                this.velocity.y = -this.velocity.y * 0.55; // Ground bounce restitution
                this.velocity.x *= 0.8;
                this.velocity.z *= 0.8;
            } else {
                this.velocity.y = 0;
                // Grass friction rolling
                this.velocity.x *= 0.94;
                this.velocity.z *= 0.94;
            }
        }

        // Goal frame collision (Posts & Crossbar)
        this.checkGoalFrameCollision(stadium);

        // Goal Net collision & Score validation
        this.checkNetAndGoal(stadium);

        // Stop moving when slow enough
        if (this.position.z < -4 || this.position.z > 14 || Math.abs(this.position.x) > 12 || this.flightTime > 4.5) {
            if (this.velocity.length() < 0.2 || this.flightTime > 4.5) {
                this.isMoving = false;
            }
        }
    }

    // Check collision with Left Post, Right Post, and Crossbar
    checkGoalFrameCollision(stadium) {
        if (!stadium || !stadium.goalBounds || this.hasHitPost) return;

        const b = stadium.goalBounds;
        const pr = b.postRadius;
        const totalRadius = this.radius + pr;

        // Only check when ball is near the goal line plane (z around 0)
        if (Math.abs(this.position.z) > 0.45) return;

        // Left Post: line from (-3.66, 0, 0) to (-3.66, 2.44, 0)
        const leftPostDist = Math.hypot(this.position.x - b.left, this.position.z);
        if (leftPostDist < totalRadius && this.position.y <= b.top + 0.1) {
            this.reboundFromPost(b.left, 0);
            return;
        }

        // Right Post: line from (3.66, 0, 0) to (3.66, 2.44, 0)
        const rightPostDist = Math.hypot(this.position.x - b.right, this.position.z);
        if (rightPostDist < totalRadius && this.position.y <= b.top + 0.1) {
            this.reboundFromPost(b.right, 0);
            return;
        }

        // Crossbar: horizontal cylinder from x = [-3.66, 3.66] at y = 2.44, z = 0
        if (this.position.x >= b.left - pr && this.position.x <= b.right + pr) {
            const crossbarDist = Math.hypot(this.position.y - b.top, this.position.z);
            if (crossbarDist < totalRadius) {
                this.reboundFromCrossbar(b.top);
                return;
            }
        }
    }

    reboundFromPost(postX, postZ) {
        this.hasHitPost = true;
        if (window.soundFX) window.soundFX.playPost();

        // Normal from post to ball
        const nx = this.position.x - postX;
        const nz = this.position.z - postZ;
        const len = Math.hypot(nx, nz) || 1;
        const normal = new THREE.Vector3(nx / len, 0, nz / len);

        // Reflect velocity with restitution
        const dot = this.velocity.dot(normal);
        this.velocity.subScaledVector(normal, 1.8 * dot);
        this.velocity.multiplyScalar(0.75);

        // Give extra outwards push
        this.position.x += normal.x * 0.1;
        this.position.z += normal.z * 0.1;
    }

    reboundFromCrossbar(crossbarY) {
        this.hasHitPost = true;
        if (window.soundFX) window.soundFX.playPost();

        // Normal from crossbar to ball
        const ny = this.position.y - crossbarY;
        const nz = this.position.z;
        const len = Math.hypot(ny, nz) || 1;
        const normal = new THREE.Vector3(0, ny / len, nz / len);

        const dot = this.velocity.dot(normal);
        this.velocity.subScaledVector(normal, 1.8 * dot);
        this.velocity.multiplyScalar(0.75);

        this.position.y += normal.y * 0.1;
        this.position.z += normal.z * 0.1;
    }

    // Goal & Net detection
    checkNetAndGoal(stadium) {
        if (!stadium || !stadium.goalBounds) return;
        const b = stadium.goalBounds;

        // Ball crosses goal line (z <= 0)
        if (this.position.z <= 0 && this.position.z >= -b.depth) {
            const insideWidth = Math.abs(this.position.x) < (b.width / 2 - this.radius * 0.8);
            const insideHeight = this.position.y > this.radius && this.position.y < (b.height - this.radius * 0.5);

            if (insideWidth && insideHeight && !this.hasScored && !this.hasBeenSaved) {
                this.hasScored = true;
            }

            // Hitting net back wall (z <= -1.8) or side net
            if (this.hasScored && !this.hasHitNet) {
                if (this.position.z <= -1.6 || Math.abs(this.position.x) > (b.width / 2 - 0.4) || this.position.y > (b.height - 0.35)) {
                    this.hasHitNet = true;
                    if (window.soundFX) window.soundFX.playNet();
                    stadium.hitNet(this.position, this.velocity.length() / 25);

                    // Net deceleration
                    this.velocity.z *= 0.18;
                    this.velocity.x *= 0.25;
                    this.velocity.y *= 0.2;
                }
            }
        }

        // Passed goal line outside posts
        if (this.position.z <= 0 && !this.hasScored && !this.isOutOfBounds) {
            const outsideWidth = Math.abs(this.position.x) > (b.width / 2 + this.radius);
            const outsideHeight = this.position.y > (b.height + this.radius);
            if (outsideWidth || outsideHeight) {
                this.isOutOfBounds = true;
            }
        }
    }
}

window.Ball = Ball;
