// particles.js - Sistema de partículas de poeira e terra nos cascos dos cavalos
class DustParticleSystem {
    constructor(scene, maxParticles = 300) {
        this.scene = scene;
        this.maxParticles = maxParticles;
        this.particles = [];

        const geo = new THREE.DodecahedronGeometry(0.18, 0);
        const mat = new THREE.MeshStandardMaterial({
            color: 0xc4a372,
            roughness: 0.9,
            transparent: true,
            opacity: 0.7
        });

        this.instancedMesh = new THREE.InstancedMesh(geo, mat, maxParticles);
        this.instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        this.scene.add(this.instancedMesh);

        this.dummy = new THREE.Object3D();

        for (let i = 0; i < maxParticles; i++) {
            this.particles.push({
                active: false,
                pos: new THREE.Vector3(0, -100, 0),
                vel: new THREE.Vector3(),
                scale: 1,
                life: 0,
                maxLife: 1
            });
            this.dummy.position.set(0, -100, 0);
            this.dummy.updateMatrix();
            this.instancedMesh.setMatrixAt(i, this.dummy.matrix);
        }
        this.instancedMesh.instanceMatrix.needsUpdate = true;
    }

    emit(position, velocity, count = 3) {
        for (let c = 0; c < count; c++) {
            const p = this.particles.find(part => !part.active);
            if (!p) break;

            p.active = true;
            p.pos.copy(position);
            p.pos.y = 0.1 + Math.random() * 0.1;
            
            p.vel.set(
                (Math.random() - 0.5) * 2 - (velocity.x || 0) * 0.2,
                1.2 + Math.random() * 1.5,
                (Math.random() - 0.5) * 2 - (velocity.z || 0) * 0.2
            );

            p.scale = 0.5 + Math.random() * 0.8;
            p.life = 0;
            p.maxLife = 0.4 + Math.random() * 0.3;
        }
    }

    update(delta) {
        let needsUpdate = false;

        this.particles.forEach((p, idx) => {
            if (!p.active) return;

            p.life += delta;
            if (p.life >= p.maxLife) {
                p.active = false;
                this.dummy.position.set(0, -100, 0);
                this.dummy.updateMatrix();
                this.instancedMesh.setMatrixAt(idx, this.dummy.matrix);
                needsUpdate = true;
                return;
            }

            const lifeRatio = p.life / p.maxLife;
            p.pos.addScaledVector(p.vel, delta);
            p.vel.y -= 3.5 * delta;

            const currentScale = p.scale * (1 + lifeRatio * 1.2) * (1 - lifeRatio);

            this.dummy.position.copy(p.pos);
            this.dummy.scale.setScalar(Math.max(0.01, currentScale));
            this.dummy.updateMatrix();
            this.instancedMesh.setMatrixAt(idx, this.dummy.matrix);
            needsUpdate = true;
        });

        if (needsUpdate) {
            this.instancedMesh.instanceMatrix.needsUpdate = true;
        }
    }
}

window.DustParticleSystem = DustParticleSystem;
