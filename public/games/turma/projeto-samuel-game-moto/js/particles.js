// Particle Effects System for CyberMoto 3D
import * as THREE from 'three';

export class ParticleSystem {
    constructor(scene) {
        this.scene = scene;
        this.particles = [];
        this.maxParticles = 600;

        // Shared geometries and materials for high performance
        this.sparkGeo = new THREE.BufferGeometry();
        this.sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
        
        // Quad geometry for glow sprites
        this.quadGeo = new THREE.PlaneGeometry(0.3, 0.3);

        // Pre-create canvas texture for smooth soft glowing particles
        this.glowTexture = this.createParticleTexture();
        this.glowMaterial = new THREE.MeshBasicMaterial({
            map: this.glowTexture,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        // Speed lines geometry
        this.initSpeedLines();
    }

    createParticleTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.3, 'rgba(0, 240, 255, 0.8)');
        gradient.addColorStop(0.7, 'rgba(255, 0, 128, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(canvas);
    }

    initSpeedLines() {
        const count = 120;
        const positions = new Float32Array(count * 6); // 2 vertices per line
        const colors = new Float32Array(count * 6);

        for (let i = 0; i < count; i++) {
            const idx = i * 6;
            const x = (Math.random() - 0.5) * 22;
            const y = Math.random() * 8 + 0.5;
            const z = (Math.random() - 0.5) * 80;
            const length = Math.random() * 8 + 6;

            positions[idx] = x;
            positions[idx + 1] = y;
            positions[idx + 2] = z;

            positions[idx + 3] = x;
            positions[idx + 4] = y;
            positions[idx + 5] = z - length;

            // Cyan/white neon streaks
            colors[idx] = 0.2; colors[idx + 1] = 0.9; colors[idx + 2] = 1.0;
            colors[idx + 3] = 0.0; colors[idx + 4] = 0.5; colors[idx + 5] = 0.9;
        }

        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        lineGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const lineMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending
        });

        this.speedLines = new THREE.LineSegments(lineGeo, lineMat);
        this.scene.add(this.speedLines);
    }

    emitNitro(pos, color = 0x00f0ff) {
        for (let i = 0; i < 3; i++) {
            const mat = this.glowMaterial.clone();
            mat.color.setHex(color);
            const mesh = new THREE.Mesh(this.quadGeo, mat);
            mesh.position.copy(pos);
            mesh.position.x += (Math.random() - 0.5) * 0.15;
            mesh.position.y += (Math.random() - 0.5) * 0.15;
            mesh.position.z += (Math.random() - 0.5) * 0.15;

            const scale = 0.4 + Math.random() * 0.5;
            mesh.scale.set(scale, scale, scale);

            this.scene.add(mesh);
            this.particles.push({
                mesh,
                velocity: new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, 8 + Math.random() * 12),
                life: 0.35,
                maxLife: 0.35,
                decay: 1.0,
                grow: 1.8
            });
        }
    }

    emitSparks(pos, count = 5) {
        for (let i = 0; i < count; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.4 ? 0xffcc00 : 0xff3300,
                transparent: true,
                opacity: 1
            });
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.15), mat);
            mesh.position.copy(pos);

            this.scene.add(mesh);
            this.particles.push({
                mesh,
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 6,
                    Math.random() * 4 + 1,
                    (Math.random() - 0.5) * 6 + 4
                ),
                gravity: -12,
                life: 0.4,
                maxLife: 0.4,
                decay: 1.0,
                grow: -0.5
            });
        }
    }

    emitExplosion(pos) {
        // Fireball burst & shrapnel
        for (let i = 0; i < 40; i++) {
            const isSmoke = i % 3 === 0;
            const mat = this.glowMaterial.clone();
            mat.color.setHex(isSmoke ? 0x444444 : (Math.random() > 0.5 ? 0xff4500 : 0xffcc00));
            
            const mesh = new THREE.Mesh(this.quadGeo, mat);
            mesh.position.copy(pos);
            const scale = Math.random() * 1.5 + 0.6;
            mesh.scale.set(scale, scale, scale);

            const speed = Math.random() * 16 + 4;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            this.scene.add(mesh);
            this.particles.push({
                mesh,
                velocity: new THREE.Vector3(
                    Math.sin(phi) * Math.cos(theta) * speed,
                    Math.abs(Math.cos(phi)) * speed + 2,
                    Math.sin(phi) * Math.sin(theta) * speed
                ),
                gravity: -8,
                life: 0.8 + Math.random() * 0.4,
                maxLife: 1.2,
                decay: 1.0,
                grow: 2.5
            });
        }
    }

    update(delta, playerPos, playerSpeed) {
        // Update individual particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= delta;

            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                if (p.mesh.geometry && p.mesh.geometry !== this.quadGeo) p.mesh.geometry.dispose();
                if (p.mesh.material && p.mesh.material !== this.glowMaterial) p.mesh.material.dispose();
                this.particles.splice(i, 1);
                continue;
            }

            // Movement
            p.mesh.position.x += p.velocity.x * delta;
            p.mesh.position.y += p.velocity.y * delta;
            p.mesh.position.z += p.velocity.z * delta;

            if (p.gravity) {
                p.velocity.y += p.gravity * delta;
                if (p.mesh.position.y < 0.1) {
                    p.mesh.position.y = 0.1;
                    p.velocity.y *= -0.4;
                }
            }

            // Scale and fade
            const progress = p.life / p.maxLife;
            p.mesh.material.opacity = Math.max(0, progress);
            if (p.grow) {
                const s = Math.max(0.05, p.mesh.scale.x + p.grow * delta);
                p.mesh.scale.set(s, s, s);
            }
        }

        // Update speed lines based on player velocity
        if (this.speedLines) {
            // Speed threshold for lines: > 140 km/h
            const speedRatio = Math.max(0, (playerSpeed - 130) / 150);
            this.speedLines.material.opacity = Math.min(0.85, speedRatio * 0.9);

            // Follow player position in Z
            this.speedLines.position.x = playerPos.x * 0.3;
            this.speedLines.position.z = playerPos.z;

            // Animate line segments downwards
            const posAttr = this.speedLines.geometry.attributes.position;
            const arr = posAttr.array;
            for (let i = 0; i < arr.length; i += 6) {
                arr[i + 2] += (playerSpeed * 0.08 + 10) * delta;
                arr[i + 5] += (playerSpeed * 0.08 + 10) * delta;
                if (arr[i + 2] > 20) {
                    arr[i + 2] -= 80;
                    arr[i + 5] -= 80;
                }
            }
            posAttr.needsUpdate = true;
        }
    }
}
