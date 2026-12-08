/* ==========================================================================
   Cozy Farm 3D - Particle System
   Water splashes, harvest sparkles, chimney smoke, fireflies, rain & pollen
   ========================================================================== */

class FarmParticles {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.ambientParticles = [];
        this.rainParticles = null;
        this.isRaining = false;

        this.initAmbientParticles();
        this.initRainSystem();
    }

    // Floating daylight pollen / nighttime fireflies
    initAmbientParticles() {
        const count = 130;
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const velocities = [];

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 82;
            positions[i * 3 + 1] = 0.5 + Math.random() * 8;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 82;

            // Warm gold / soft green glow
            colors[i * 3] = 1.0;
            colors[i * 3 + 1] = 0.85 + Math.random() * 0.15;
            colors[i * 3 + 2] = 0.3;

            velocities.push({
                x: (Math.random() - 0.5) * 0.015,
                y: (Math.random() - 0.5) * 0.012,
                z: (Math.random() - 0.5) * 0.015,
                baseY: positions[i * 3 + 1],
                phase: Math.random() * Math.PI * 2
            });
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Create round glowing particle texture using canvas
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.3, 'rgba(255, 240, 150, 0.8)');
        grad.addColorStop(1, 'rgba(255, 200, 50, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);

        const texture = new THREE.CanvasTexture(canvas);

        const mat = new THREE.PointsMaterial({
            size: 0.5,
            map: texture,
            transparent: true,
            opacity: 0.75,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.ambientPoints = new THREE.Points(geom, mat);
        this.ambientVelocities = velocities;
        this.scene.add(this.ambientPoints);
    }

    // Cozy gentle rain system
    initRainSystem() {
        const count = 850;
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 86;
            positions[i * 3 + 1] = Math.random() * 25;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 86;
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({
            color: 0x81d4fa,
            size: 0.25,
            transparent: true,
            opacity: 0.65,
            blending: THREE.NormalBlending
        });

        this.rainPoints = new THREE.Points(geom, mat);
        this.rainPoints.visible = false;
        this.scene.add(this.rainPoints);
    }

    setRain(active) {
        this.isRaining = active;
        this.rainPoints.visible = active;
    }

    // Water splash burst when player waters a tile
    spawnWaterSplash(x, y, z) {
        const count = 16;
        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.04 + Math.random() * 0.04, 4, 4),
                new THREE.MeshBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.9 })
            );
            mesh.position.set(x + (Math.random() - 0.5) * 0.4, y + 0.1, z + (Math.random() - 0.5) * 0.4);
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.04 + Math.random() * 0.05;
            
            this.particles.push({
                mesh,
                vx: Math.cos(angle) * speed,
                vy: 0.08 + Math.random() * 0.08,
                vz: Math.sin(angle) * speed,
                gravity: -0.005,
                life: 1.0,
                decay: 0.035
            });
            this.scene.add(mesh);
        }
    }

    // Dirt dust when tilling soil
    spawnDirtPuff(x, y, z) {
        const count = 10;
        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.06 + Math.random() * 0.05, 4, 4),
                new THREE.MeshLambertMaterial({ color: 0x6d4c41, transparent: true, opacity: 0.85 })
            );
            mesh.position.set(x + (Math.random() - 0.5) * 0.3, y + 0.1, z + (Math.random() - 0.5) * 0.3);
            this.particles.push({
                mesh,
                vx: (Math.random() - 0.5) * 0.03,
                vy: 0.04 + Math.random() * 0.05,
                vz: (Math.random() - 0.5) * 0.03,
                gravity: -0.003,
                life: 1.0,
                decay: 0.04
            });
            this.scene.add(mesh);
        }
    }

    // Stone / Ore chips when hitting a rock with a pickaxe
    spawnStoneChips(x, y, z, colorHex = 0x90a4ae) {
        const count = 14;
        for (let i = 0; i < count; i++) {
            const geom = new THREE.DodecahedronGeometry(0.05 + Math.random() * 0.04, 0);
            const mesh = new THREE.Mesh(
                geom,
                new THREE.MeshLambertMaterial({ color: colorHex, transparent: true, opacity: 0.95 })
            );
            mesh.position.set(x + (Math.random() - 0.5) * 0.3, y + 0.2 + Math.random() * 0.2, z + (Math.random() - 0.5) * 0.3);
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.04 + Math.random() * 0.06;
            this.particles.push({
                mesh,
                vx: Math.cos(angle) * speed,
                vy: 0.08 + Math.random() * 0.07,
                vz: Math.sin(angle) * speed,
                gravity: -0.006,
                rotX: (Math.random() - 0.5) * 0.3,
                rotY: (Math.random() - 0.5) * 0.3,
                life: 1.0,
                decay: 0.035
            });
            this.scene.add(mesh);
        }
    }

    // Wood chips when chopping logs with axe
    spawnWoodChips(x, y, z) {
        const count = 12;
        for (let i = 0; i < count; i++) {
            const geom = new THREE.BoxGeometry(0.06, 0.04, 0.04);
            const mesh = new THREE.Mesh(
                geom,
                new THREE.MeshLambertMaterial({ color: 0x8d6e63, transparent: true, opacity: 0.9 })
            );
            mesh.position.set(x + (Math.random() - 0.5) * 0.2, y + 0.2, z + (Math.random() - 0.5) * 0.2);
            this.particles.push({
                mesh,
                vx: (Math.random() - 0.5) * 0.05,
                vy: 0.07 + Math.random() * 0.06,
                vz: (Math.random() - 0.5) * 0.05,
                gravity: -0.005,
                rotX: 0.2,
                rotZ: 0.2,
                life: 1.0,
                decay: 0.035
            });
            this.scene.add(mesh);
        }
    }

    // Joyful sawdust, stars and golden burst when a building is completed
    spawnConstructionBurst(x, y, z) {
        this.spawnHarvestSparkles(x, y + 1.0, z, 0xffd54f);
        this.spawnHarvestSparkles(x, y + 1.5, z, 0x81d4fa);
        for (let i = 0; i < 18; i++) {
            const mesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.09, 0.09, 0.09),
                new THREE.MeshLambertMaterial({ color: (i % 2 === 0) ? 0x8d6e63 : 0xfff9c4, transparent: true, opacity: 0.9 })
            );
            mesh.position.set(x + (Math.random() - 0.5) * 0.8, y + 0.3, z + (Math.random() - 0.5) * 0.8);
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.06 + Math.random() * 0.08;
            this.particles.push({
                mesh,
                vx: Math.cos(angle) * speed,
                vy: 0.09 + Math.random() * 0.08,
                vz: Math.sin(angle) * speed,
                gravity: -0.005,
                life: 1.0,
                decay: 0.025
            });
            this.scene.add(mesh);
        }
    }

    // Golden sparkles and star bursts on harvest or level up
    spawnHarvestSparkles(x, y, z, colorHex = 0xffd54f) {
        const count = 22;
        for (let i = 0; i < count; i++) {
            const geom = (i % 2 === 0) ? new THREE.TetrahedronGeometry(0.08, 0) : new THREE.SphereGeometry(0.06, 4, 4);
            const mesh = new THREE.Mesh(
                geom,
                new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 })
            );
            mesh.position.set(x, y + 0.3, z);
            const angle = Math.random() * Math.PI * 2;
            const elevation = (Math.random() - 0.2) * Math.PI;
            const speed = 0.05 + Math.random() * 0.08;

            this.particles.push({
                mesh,
                vx: Math.cos(angle) * Math.cos(elevation) * speed,
                vy: Math.sin(elevation) * speed + 0.05,
                vz: Math.sin(angle) * Math.cos(elevation) * speed,
                gravity: -0.002,
                rotX: (Math.random() - 0.5) * 0.2,
                rotY: (Math.random() - 0.5) * 0.2,
                life: 1.0,
                decay: 0.025
            });
            this.scene.add(mesh);
        }
    }

    // Chimney smoke puff
    spawnSmokePuff(x, y, z) {
        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.18 + Math.random() * 0.08, 5, 5),
            new THREE.MeshLambertMaterial({ color: 0xeeeeee, transparent: true, opacity: 0.6 })
        );
        mesh.position.set(x + (Math.random() - 0.5) * 0.1, y, z + (Math.random() - 0.5) * 0.1);
        this.particles.push({
            mesh,
            vx: 0.005 + (Math.random() - 0.5) * 0.008,
            vy: 0.025 + Math.random() * 0.01,
            vz: (Math.random() - 0.5) * 0.008,
            gravity: 0.0003, // gently rises
            grow: 1.015,
            life: 1.0,
            decay: 0.015
        });
        this.scene.add(mesh);
    }

    // Sprinkler water spray loop tick
    spawnSprinklerSpray(x, y, z) {
        for (let i = 0; i < 6; i++) {
            const mesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.03, 3, 3),
                new THREE.MeshBasicMaterial({ color: 0x81d4fa, transparent: true, opacity: 0.8 })
            );
            mesh.position.set(x, y + 0.35, z);
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.07 + Math.random() * 0.04;
            this.particles.push({
                mesh,
                vx: Math.cos(angle) * speed,
                vy: 0.06 + Math.random() * 0.03,
                vz: Math.sin(angle) * speed,
                gravity: -0.006,
                life: 1.0,
                decay: 0.04
            });
            this.scene.add(mesh);
        }
    }

    update(delta = 0.016, isNight = false) {
        // Update temporary action particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.mesh.position.x += p.vx;
            p.mesh.position.y += p.vy;
            p.mesh.position.z += p.vz;
            p.vy += p.gravity || 0;
            p.life -= p.decay;

            if (p.grow) {
                p.mesh.scale.multiplyScalar(p.grow);
            }
            if (p.rotX) p.mesh.rotation.x += p.rotX;
            if (p.rotY) p.mesh.rotation.y += p.rotY;

            p.mesh.material.opacity = Math.max(0, p.life);

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                if (p.mesh.geometry) p.mesh.geometry.dispose();
                if (p.mesh.material) p.mesh.material.dispose();
                this.particles.splice(i, 1);
            }
        }

        // Update ambient fireflies / floating pollen
        if (this.ambientPoints) {
            const pos = this.ambientPoints.geometry.attributes.position.array;
            const time = Date.now() * 0.0015;
            for (let i = 0; i < this.ambientVelocities.length; i++) {
                const vel = this.ambientVelocities[i];
                pos[i * 3] += vel.x;
                pos[i * 3 + 1] = vel.baseY + Math.sin(time + vel.phase) * 0.6;
                pos[i * 3 + 2] += vel.z;

                // Wrap around farm bounds
                if (pos[i * 3] > 42) pos[i * 3] = -42;
                if (pos[i * 3] < -42) pos[i * 3] = 42;
                if (pos[i * 3 + 2] > 42) pos[i * 3 + 2] = -42;
                if (pos[i * 3 + 2] < -42) pos[i * 3 + 2] = 42;
            }
            this.ambientPoints.geometry.attributes.position.needsUpdate = true;
            this.ambientPoints.material.size = isNight ? 0.65 : 0.4;
            this.ambientPoints.material.opacity = isNight ? 0.9 : 0.55;
        }

        // Update rain if active
        if (this.isRaining && this.rainPoints) {
            const rPos = this.rainPoints.geometry.attributes.position.array;
            for (let i = 0; i < rPos.length / 3; i++) {
                rPos[i * 3 + 1] -= 0.6;
                if (rPos[i * 3 + 1] < 0) {
                    rPos[i * 3 + 1] = 22;
                }
            }
            this.rainPoints.geometry.attributes.position.needsUpdate = true;
        }
    }
}

window.FarmParticles = FarmParticles;
