/**
 * Moto Xtreme 3D - Modelo Procedural da Moto e do Piloto
 * Constrói modelo 3D esportivo com iluminação, suspensão e partículas de escape.
 */
class Motorcycle {
    constructor(scene, color = 0xff1053) {
        this.scene = scene;
        this.colorHex = color;

        // Grupo Principal da Moto
        this.mesh = new THREE.Group();
        this.scene.add(this.mesh);

        // Subgrupos para animação
        this.bodyGroup = new THREE.Group();
        this.mesh.add(this.bodyGroup);

        this.frontWheelGroup = new THREE.Group();
        this.rearWheelGroup = new THREE.Group();
        this.steeringGroup = new THREE.Group();
        this.riderGroup = new THREE.Group();

        // Partículas de Escape
        this.exhaustParticles = [];
        this.nitroParticles = [];

        // Rodas para rotação
        this.wheels = [];

        // Farol e lanterna
        this.headlight = null;
        this.taillightMesh = null;

        this.buildBike();
        this.buildRider();
        this.setupExhaustParticles();
    }

    setColor(colorHex) {
        this.colorHex = colorHex;
        if (this.fairingMaterial) {
            this.fairingMaterial.color.set(colorHex);
        }
    }

    buildBike() {
        // MATERIAIS
        const metalMaterial = new THREE.MeshStandardMaterial({
            color: 0x22252a,
            metalness: 0.85,
            roughness: 0.25
        });

        const chromeMaterial = new THREE.MeshStandardMaterial({
            color: 0xd0d5dd,
            metalness: 0.95,
            roughness: 0.1
        });

        this.fairingMaterial = new THREE.MeshStandardMaterial({
            color: this.colorHex,
            metalness: 0.6,
            roughness: 0.3,
            clearcoat: 0.8,
            clearcoatRoughness: 0.1
        });

        const tireMaterial = new THREE.MeshStandardMaterial({
            color: 0x111114,
            roughness: 0.85,
            metalness: 0.1
        });

        const rimMaterial = new THREE.MeshStandardMaterial({
            color: 0x333842,
            metalness: 0.9,
            roughness: 0.2
        });

        // 1. CHASSI PRINCIPAL
        const frameGeom = new THREE.BoxGeometry(0.35, 0.45, 1.2);
        const frame = new THREE.Mesh(frameGeom, metalMaterial);
        frame.position.set(0, 0.65, 0);
        frame.castShadow = true;
        this.bodyGroup.add(frame);

        // 2. TANQUE DE COMBUSTÍVEL E CARENAGEM
        const tankGeom = new THREE.CylinderGeometry(0.24, 0.3, 0.7, 8);
        tankGeom.rotateX(Math.PI / 2.3);
        const tank = new THREE.Mesh(tankGeom, this.fairingMaterial);
        tank.position.set(0, 0.88, 0.1);
        tank.scale.set(1, 0.75, 1.2);
        tank.castShadow = true;
        this.bodyGroup.add(tank);

        // Carenagem Frontal / Bolha aerodinâmica
        const fairingGeom = new THREE.ConeGeometry(0.32, 0.8, 6);
        fairingGeom.rotateX(-Math.PI / 2.2);
        const fairing = new THREE.Mesh(fairingGeom, this.fairingMaterial);
        fairing.position.set(0, 0.9, 0.7);
        fairing.scale.set(0.9, 0.7, 1);
        fairing.castShadow = true;
        this.bodyGroup.add(fairing);

        // Para-brisa fumê
        const windshieldGeom = new THREE.BoxGeometry(0.26, 0.35, 0.05);
        windshieldGeom.rotateX(-Math.PI / 4);
        const windshieldMat = new THREE.MeshPhysicalMaterial({
            color: 0x111111,
            transparent: true,
            opacity: 0.75,
            roughness: 0.1,
            metalness: 0.1
        });
        const windshield = new THREE.Mesh(windshieldGeom, windshieldMat);
        windshield.position.set(0, 1.1, 0.75);
        this.bodyGroup.add(windshield);

        // 3. ASSENTO DA MOTO
        const seatGeom = new THREE.BoxGeometry(0.28, 0.1, 0.65);
        const seatMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.9 });
        const seat = new THREE.Mesh(seatGeom, seatMat);
        seat.position.set(0, 0.78, -0.35);
        this.bodyGroup.add(seat);

        // Rabeta traseira esportiva
        const tailGeom = new THREE.ConeGeometry(0.24, 0.7, 5);
        tailGeom.rotateX(Math.PI / 2.2);
        const tail = new THREE.Mesh(tailGeom, this.fairingMaterial);
        tail.position.set(0, 0.82, -0.8);
        tail.scale.set(0.8, 0.5, 1);
        this.bodyGroup.add(tail);

        // Lanterna Traseira (LED Vermelho)
        const tailLightGeom = new THREE.BoxGeometry(0.18, 0.05, 0.05);
        const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });
        this.taillightMesh = new THREE.Mesh(tailLightGeom, tailLightMat);
        this.taillightMesh.position.set(0, 0.8, -1.16);
        this.bodyGroup.add(this.taillightMesh);

        // 4. ESCAPAMENTO ESPORTIVO
        const exhaustGeom = new THREE.CylinderGeometry(0.06, 0.08, 0.75, 12);
        exhaustGeom.rotateX(Math.PI / 2.3);
        const exhaustLeft = new THREE.Mesh(exhaustGeom, chromeMaterial);
        exhaustLeft.position.set(0.18, 0.52, -0.7);
        this.bodyGroup.add(exhaustLeft);

        const exhaustRight = new THREE.Mesh(exhaustGeom, chromeMaterial);
        exhaustRight.position.set(-0.18, 0.52, -0.7);
        this.bodyGroup.add(exhaustRight);

        // 5. GUIDÃO E CONTROLES
        const handleBarGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.75, 8);
        handleBarGeom.rotateZ(Math.PI / 2);
        const handleBar = new THREE.Mesh(handleBarGeom, metalMaterial);
        handleBar.position.set(0, 0.98, 0.65);
        this.bodyGroup.add(handleBar);

        // Manoplas de borracha
        const gripGeom = new THREE.CylinderGeometry(0.03, 0.03, 0.14, 8);
        gripGeom.rotateZ(Math.PI / 2);
        const gripLeft = new THREE.Mesh(gripGeom, seatMat);
        gripLeft.position.set(0.32, 0.98, 0.65);
        const gripRight = new THREE.Mesh(gripGeom, seatMat);
        gripRight.position.set(-0.32, 0.98, 0.65);
        this.bodyGroup.add(gripLeft);
        this.bodyGroup.add(gripRight);

        // 6. FAROL DIANTEIRO COM ILUMINAÇÃO REAL
        const headlightGeom = new THREE.SphereGeometry(0.1, 16, 16);
        const headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const headlightMesh = new THREE.Mesh(headlightGeom, headlightMat);
        headlightMesh.position.set(0, 0.8, 1.05);
        headlightMesh.scale.set(1.4, 0.8, 0.5);
        this.bodyGroup.add(headlightMesh);

        // Luz de Projeção no Asfalto
        this.headlight = new THREE.SpotLight(0xffffff, 2.5, 55, Math.PI / 5, 0.4, 1.2);
        this.headlight.position.set(0, 0.8, 1.1);
        this.headlight.target.position.set(0, 0, 15);
        this.bodyGroup.add(this.headlight);
        this.bodyGroup.add(this.headlight.target);

        // 7. RODAS (DIANTEIRA E TRASEIRA)
        const createWheel = () => {
            const group = new THREE.Group();

            // Pneu
            const tireGeom = new THREE.TorusGeometry(0.42, 0.12, 14, 30);
            const tire = new THREE.Mesh(tireGeom, tireMaterial);
            tire.castShadow = true;
            group.add(tire);

            // Aro
            const rimGeom = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 16);
            rimGeom.rotateZ(Math.PI / 2);
            const rim = new THREE.Mesh(rimGeom, rimMaterial);
            group.add(rim);

            // Raios estilizados
            for (let i = 0; i < 5; i++) {
                const spokeGeom = new THREE.BoxGeometry(0.03, 0.68, 0.05);
                spokeGeom.rotateZ((i * Math.PI) / 5);
                const spoke = new THREE.Mesh(spokeGeom, chromeMaterial);
                group.add(spoke);
            }

            // Disco de freio perfurado
            const discGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16);
            discGeom.rotateZ(Math.PI / 2);
            const disc = new THREE.Mesh(discGeom, chromeMaterial);
            group.add(disc);

            return group;
        };

        // Roda Dianteira
        this.frontWheelGroup = createWheel();
        this.frontWheelGroup.position.set(0, 0.42, 0.95);
        this.bodyGroup.add(this.frontWheelGroup);
        this.wheels.push(this.frontWheelGroup);

        // Garfo da suspensão dianteira
        const forkGeom = new THREE.CylinderGeometry(0.03, 0.03, 0.85, 10);
        forkGeom.rotateX(-Math.PI / 9);
        const forkL = new THREE.Mesh(forkGeom, chromeMaterial);
        forkL.position.set(0.12, 0.7, 0.82);
        const forkR = new THREE.Mesh(forkGeom, chromeMaterial);
        forkR.position.set(-0.12, 0.7, 0.82);
        this.bodyGroup.add(forkL);
        this.bodyGroup.add(forkR);

        // Roda Traseira
        this.rearWheelGroup = createWheel();
        this.rearWheelGroup.position.set(0, 0.42, -0.95);
        this.bodyGroup.add(this.rearWheelGroup);
        this.wheels.push(this.rearWheelGroup);

        // Balança traseira (Swingarm)
        const swingarmGeom = new THREE.BoxGeometry(0.28, 0.06, 0.8);
        const swingarm = new THREE.Mesh(swingarmGeom, metalMaterial);
        swingarm.position.set(0, 0.44, -0.5);
        this.bodyGroup.add(swingarm);
    }

    buildRider() {
        // MATERIAIS DO PILOTO
        const suitMat = new THREE.MeshStandardMaterial({
            color: 0x181c24,
            roughness: 0.6
        });

        const accentMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.4
        });

        const helmetMat = new THREE.MeshStandardMaterial({
            color: 0x0a0c10,
            metalness: 0.4,
            roughness: 0.2
        });

        const visorMat = new THREE.MeshPhysicalMaterial({
            color: 0x00f0ff,
            metalness: 0.9,
            roughness: 0.1,
            reflectivity: 1
        });

        // Grupo do Tronco e Piloto
        this.riderGroup.position.set(0, 0.82, -0.2);

        // Tronco inclinado para frente em posição de corrida
        const torsoGeom = new THREE.BoxGeometry(0.36, 0.5, 0.25);
        torsoGeom.rotateX(Math.PI / 6);
        const torso = new THREE.Mesh(torsoGeom, suitMat);
        torso.position.set(0, 0.28, 0.08);
        torso.castShadow = true;
        this.riderGroup.add(torso);

        // Capacete Esportivo
        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.62, 0.3);

        const helmetGeom = new THREE.SphereGeometry(0.18, 16, 16);
        helmetGeom.scale(1, 1.15, 1.2);
        const helmet = new THREE.Mesh(helmetGeom, helmetMat);
        helmet.castShadow = true;
        headGroup.add(helmet);

        // Viseira Espelhada
        const visorGeom = new THREE.BoxGeometry(0.24, 0.12, 0.1);
        const visor = new THREE.Mesh(visorGeom, visorMat);
        visor.position.set(0, 0.02, 0.16);
        headGroup.add(visor);

        this.riderGroup.add(headGroup);

        // Braços alcançando o guidão
        const armGeom = new THREE.CylinderGeometry(0.05, 0.05, 0.45, 8);
        armGeom.rotateX(Math.PI / 3);

        const armL = new THREE.Mesh(armGeom, suitMat);
        armL.position.set(0.22, 0.35, 0.38);
        armL.rotateZ(-0.2);
        this.riderGroup.add(armL);

        const armR = new THREE.Mesh(armGeom, suitMat);
        armR.position.set(-0.22, 0.35, 0.38);
        armR.rotateZ(0.2);
        this.riderGroup.add(armR);

        // Pernas apoiadas nas pedaleiras
        const legGeom = new THREE.BoxGeometry(0.12, 0.35, 0.22);
        const legL = new THREE.Mesh(legGeom, suitMat);
        legL.position.set(0.22, 0.02, -0.05);
        legL.rotateX(-0.4);
        this.riderGroup.add(legL);

        const legR = new THREE.Mesh(legGeom, suitMat);
        legR.position.set(-0.22, 0.02, -0.05);
        legR.rotateX(-0.4);
        this.riderGroup.add(legR);

        this.bodyGroup.add(this.riderGroup);
    }

    setupExhaustParticles() {
        const particleCount = 40;
        const geom = new THREE.SphereGeometry(0.06, 6, 6);

        // Partículas normais de fumaça
        const smokeMat = new THREE.MeshBasicMaterial({
            color: 0x888888,
            transparent: true,
            opacity: 0.4
        });

        for (let i = 0; i < particleCount; i++) {
            const p = new THREE.Mesh(geom, smokeMat.clone());
            p.visible = false;
            p.userData = { life: 0, maxLife: 0.4, vx: 0, vy: 0, vz: 0 };
            this.scene.add(p);
            this.exhaustParticles.push(p);
        }

        // Partículas de Fogo Turbo Nitro
        const nitroMat = new THREE.MeshBasicMaterial({
            color: 0x00f0ff,
            transparent: true,
            opacity: 0.9
        });

        for (let i = 0; i < 30; i++) {
            const p = new THREE.Mesh(geom, nitroMat.clone());
            p.visible = false;
            p.userData = { life: 0, maxLife: 0.25, vx: 0, vy: 0, vz: 0 };
            this.scene.add(p);
            this.nitroParticles.push(p);
        }
    }

    spawnExhaust(speed, isNitro) {
        // Posição de origem dos escapamentos em coordenadas mundiais
        const exhaustPosLeft = new THREE.Vector3(0.18, 0.52, -1.1).applyMatrix4(this.mesh.matrixWorld);
        const exhaustPosRight = new THREE.Vector3(-0.18, 0.52, -1.1).applyMatrix4(this.mesh.matrixWorld);

        const pool = isNitro ? this.nitroParticles : this.exhaustParticles;
        const p = pool.find(item => !item.visible);

        if (p) {
            p.visible = true;
            const pos = Math.random() > 0.5 ? exhaustPosLeft : exhaustPosRight;
            p.position.copy(pos);
            p.scale.setScalar(isNitro ? 1.4 : 0.8);
            p.userData.life = isNitro ? 0.25 : 0.4;
            p.userData.maxLife = p.userData.life;
            p.userData.vx = (Math.random() - 0.5) * 0.4;
            p.userData.vy = 0.2 + Math.random() * 0.4;
            p.userData.vz = -speed * 0.5 - 2;

            if (isNitro) {
                p.material.color.set(Math.random() > 0.4 ? 0x00f0ff : 0xff7700);
            }
        }
    }

    update(delta, speed, leanAngle, wheelieRatio, isBraking, isNitro) {
        // 1. Rotação das rodas baseada na velocidade
        const wheelCircumference = 2 * Math.PI * 0.42;
        const wheelRotSpeed = (speed / wheelCircumference) * delta * 2 * Math.PI;

        this.wheels.forEach(wheel => {
            wheel.rotation.x += wheelRotSpeed;
        });

        // 2. Inclinação lateral nas curvas (Lean)
        this.bodyGroup.rotation.z = -leanAngle * 0.65;
        this.riderGroup.rotation.z = -leanAngle * 0.3; // Piloto se inclina ainda mais

        // 3. Efeito de Empinar (Wheelie) - pivô na roda traseira
        this.bodyGroup.rotation.x = wheelieRatio * 0.75;
        this.bodyGroup.position.y = wheelieRatio * 0.35;

        // 4. Luz de freio fica mais intensa ao frear
        if (this.taillightMesh) {
            this.taillightMesh.material.color.setHex(isBraking ? 0xff0000 : 0x880011);
        }

        // 5. Atualizar partículas de escape
        const emitInterval = isNitro ? 0.02 : 0.08;
        if (Math.random() < (speed > 2 ? 0.8 : 0.2)) {
            this.spawnExhaust(speed, isNitro);
        }

        const updateParticlePool = (pool) => {
            pool.forEach(p => {
                if (p.visible) {
                    p.userData.life -= delta;
                    if (p.userData.life <= 0) {
                        p.visible = false;
                    } else {
                        const progress = p.userData.life / p.userData.maxLife;
                        p.position.x += p.userData.vx * delta;
                        p.position.y += p.userData.vy * delta;
                        p.position.z += p.userData.vz * delta;
                        p.scale.multiplyScalar(1 + delta * 1.5);
                        p.material.opacity = progress * 0.6;
                    }
                }
            });
        };

        updateParticlePool(this.exhaustParticles);
        updateParticlePool(this.nitroParticles);
    }
}

window.Motorcycle = Motorcycle;
