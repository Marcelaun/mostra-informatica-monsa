/**
 * Sistema de Partículas para o Game de Grau
 * - Faíscas douradas e laranjas da rabeta raspando no asfalto
 * - Labaredas de fogo no escape durante o corte de giro ("Chama no Corte!")
 * - Fumaça de pneu / frenagem
 * - Fumaça do motor
 */

class ParticleSystem {
    constructor(scene) {
        this.scene = scene;

        // Limites de partículas
        this.maxSparks = 250;
        this.maxFlames = 80;
        this.maxSmoke = 120;

        this.sparks = [];
        this.flames = [];
        this.smoke = [];

        this.initSparks();
        this.initFlames();
        this.initSmoke();
    }

    initSparks() {
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(this.maxSparks * 3);
        const colors = new Float32Array(this.maxSparks * 3);
        const sizes = new Float32Array(this.maxSparks);

        for (let i = 0; i < this.maxSparks; i++) {
            positions[i * 3 + 0] = 0;
            positions[i * 3 + 1] = -100;
            positions[i * 3 + 2] = 0;

            colors[i * 3 + 0] = 1.0;
            colors[i * 3 + 1] = 0.8;
            colors[i * 3 + 2] = 0.2;

            sizes[i] = 0;
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geom.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        // Material pontual com brilho
        const mat = new THREE.PointsMaterial({
            size: 0.22,
            vertexColors: true,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.sparksMesh = new THREE.Points(geom, mat);
        this.scene.add(this.sparksMesh);

        for (let i = 0; i < this.maxSparks; i++) {
            this.sparks.push({
                active: false,
                vx: 0, vy: 0, vz: 0,
                life: 0, maxLife: 1
            });
        }
    }

    initFlames() {
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(this.maxFlames * 3);
        const colors = new Float32Array(this.maxFlames * 3);

        for (let i = 0; i < this.maxFlames; i++) {
            positions[i * 3 + 1] = -100;
            colors[i * 3 + 0] = 1.0;
            colors[i * 3 + 1] = 0.4;
            colors[i * 3 + 2] = 0.05;
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.45,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.flamesMesh = new THREE.Points(geom, mat);
        this.scene.add(this.flamesMesh);

        for (let i = 0; i < this.maxFlames; i++) {
            this.flames.push({
                active: false,
                vx: 0, vy: 0, vz: 0,
                life: 0, maxLife: 0.3
            });
        }
    }

    initSmoke() {
        const geom = new THREE.BufferGeometry();
        const positions = new Float32Array(this.maxSmoke * 3);
        const colors = new Float32Array(this.maxSmoke * 3);

        for (let i = 0; i < this.maxSmoke; i++) {
            positions[i * 3 + 1] = -100;
            colors[i * 3 + 0] = 0.7;
            colors[i * 3 + 1] = 0.7;
            colors[i * 3 + 2] = 0.7;
        }

        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.35,
            blending: THREE.NormalBlending,
            depthWrite: false
        });

        this.smokeMesh = new THREE.Points(geom, mat);
        this.scene.add(this.smokeMesh);

        for (let i = 0; i < this.maxSmoke; i++) {
            this.smoke.push({
                active: false,
                vx: 0, vy: 0, vz: 0,
                life: 0, maxLife: 1.0,
                size: 0.4
            });
        }
    }

    // Emitir faíscas da rabeta raspando no asfalto
    emitSparks(worldPos, bikeVelocity, count = 8) {
        const positions = this.sparksMesh.geometry.attributes.position.array;
        const colors = this.sparksMesh.geometry.attributes.color.array;

        let emitted = 0;
        for (let i = 0; i < this.maxSparks && emitted < count; i++) {
            const p = this.sparks[i];
            if (!p.active) {
                p.active = true;
                p.life = 0;
                p.maxLife = 0.25 + Math.random() * 0.35;

                positions[i * 3 + 0] = worldPos.x + (Math.random() - 0.5) * 0.15;
                positions[i * 3 + 1] = Math.max(0.02, worldPos.y);
                positions[i * 3 + 2] = worldPos.z + (Math.random() - 0.5) * 0.15;

                // Velocidade das faíscas: espalham para trás e para cima
                p.vx = (Math.random() - 0.5) * 4.0;
                p.vy = 1.0 + Math.random() * 4.5;
                p.vz = bikeVelocity.z * 0.4 - (2.0 + Math.random() * 5.0);

                // Cor: branco-dourado ou laranja incandescente
                const isHot = Math.random() > 0.4;
                colors[i * 3 + 0] = 1.0;
                colors[i * 3 + 1] = isHot ? 0.9 : 0.4;
                colors[i * 3 + 2] = isHot ? 0.4 : 0.05;

                emitted++;
            }
        }
        this.sparksMesh.geometry.attributes.position.needsUpdate = true;
        this.sparksMesh.geometry.attributes.color.needsUpdate = true;
    }

    // Emitir chamas no corte de giro
    emitFlames(exhaustWorldPos, bikeDirection, count = 4) {
        const positions = this.flamesMesh.geometry.attributes.position.array;
        const colors = this.flamesMesh.geometry.attributes.color.array;

        let emitted = 0;
        for (let i = 0; i < this.maxFlames && emitted < count; i++) {
            const p = this.flames[i];
            if (!p.active) {
                p.active = true;
                p.life = 0;
                p.maxLife = 0.12 + Math.random() * 0.18;

                positions[i * 3 + 0] = exhaustWorldPos.x + (Math.random() - 0.5) * 0.08;
                positions[i * 3 + 1] = exhaustWorldPos.y + (Math.random() - 0.5) * 0.08;
                positions[i * 3 + 2] = exhaustWorldPos.z + (Math.random() - 0.5) * 0.08;

                // Jato saindo para trás do escapamento
                p.vx = -bikeDirection.x * 5.0 + (Math.random() - 0.5) * 1.5;
                p.vy = (Math.random() - 0.2) * 1.5;
                p.vz = -bikeDirection.z * 5.0 + (Math.random() - 0.5) * 1.5;

                // Fogo: azul na base, amarelo/laranja na ponta
                const isBlue = Math.random() > 0.7;
                colors[i * 3 + 0] = isBlue ? 0.2 : 1.0;
                colors[i * 3 + 1] = isBlue ? 0.5 : 0.6;
                colors[i * 3 + 2] = isBlue ? 1.0 : 0.05;

                emitted++;
            }
        }
        this.flamesMesh.geometry.attributes.position.needsUpdate = true;
        this.flamesMesh.geometry.attributes.color.needsUpdate = true;
    }

    // Emitir fumaça de pneu / asfalto
    emitTireSmoke(pos, count = 2) {
        const positions = this.smokeMesh.geometry.attributes.position.array;

        let emitted = 0;
        for (let i = 0; i < this.maxSmoke && emitted < count; i++) {
            const p = this.smoke[i];
            if (!p.active) {
                p.active = true;
                p.life = 0;
                p.maxLife = 0.6 + Math.random() * 0.6;

                positions[i * 3 + 0] = pos.x + (Math.random() - 0.5) * 0.3;
                positions[i * 3 + 1] = pos.y + 0.1;
                positions[i * 3 + 2] = pos.z + (Math.random() - 0.5) * 0.3;

                p.vx = (Math.random() - 0.5) * 0.8;
                p.vy = 0.4 + Math.random() * 0.8;
                p.vz = (Math.random() - 0.5) * 0.8;

                emitted++;
            }
        }
        this.smokeMesh.geometry.attributes.position.needsUpdate = true;
    }

    update(dt) {
        // Atualizar faíscas
        const sparkPos = this.sparksMesh.geometry.attributes.position.array;
        let sparksActive = false;

        for (let i = 0; i < this.maxSparks; i++) {
            const p = this.sparks[i];
            if (p.active) {
                sparksActive = true;
                p.life += dt;
                if (p.life >= p.maxLife) {
                    p.active = false;
                    sparkPos[i * 3 + 1] = -100;
                    continue;
                }

                // Gravidade e arrasto
                p.vy -= 14.0 * dt;

                sparkPos[i * 3 + 0] += p.vx * dt;
                sparkPos[i * 3 + 1] += p.vy * dt;
                sparkPos[i * 3 + 2] += p.vz * dt;

                // Ricochete no chão
                if (sparkPos[i * 3 + 1] < 0.02) {
                    sparkPos[i * 3 + 1] = 0.02;
                    p.vy = -p.vy * 0.45;
                    p.vx *= 0.7;
                    p.vz *= 0.7;
                }
            }
        }
        if (sparksActive) this.sparksMesh.geometry.attributes.position.needsUpdate = true;

        // Atualizar chamas
        const flamePos = this.flamesMesh.geometry.attributes.position.array;
        let flamesActive = false;

        for (let i = 0; i < this.maxFlames; i++) {
            const p = this.flames[i];
            if (p.active) {
                flamesActive = true;
                p.life += dt;
                if (p.life >= p.maxLife) {
                    p.active = false;
                    flamePos[i * 3 + 1] = -100;
                    continue;
                }

                flamePos[i * 3 + 0] += p.vx * dt;
                flamePos[i * 3 + 1] += p.vy * dt;
                flamePos[i * 3 + 2] += p.vz * dt;
            }
        }
        if (flamesActive) this.flamesMesh.geometry.attributes.position.needsUpdate = true;

        // Atualizar fumaça
        const smokePos = this.smokeMesh.geometry.attributes.position.array;
        let smokeActive = false;

        for (let i = 0; i < this.maxSmoke; i++) {
            const p = this.smoke[i];
            if (p.active) {
                smokeActive = true;
                p.life += dt;
                if (p.life >= p.maxLife) {
                    p.active = false;
                    smokePos[i * 3 + 1] = -100;
                    continue;
                }

                smokePos[i * 3 + 0] += p.vx * dt;
                smokePos[i * 3 + 1] += p.vy * dt;
                smokePos[i * 3 + 2] += p.vz * dt;
            }
        }
        if (smokeActive) this.smokeMesh.geometry.attributes.position.needsUpdate = true;
    }
}

window.ParticleSystem = ParticleSystem;

