/**
 * Moto Xtreme 3D - Gerenciador do Mundo, Rodovia, Tráfego e Objetos
 * Cria rodovia infinita, carros de trânsito procedurais, rampas de manobra e moedas.
 */
class WorldManager {
    constructor(scene, mode = 'highway') {
        this.scene = scene;
        this.mode = mode;

        // Parâmetros da Rodovia
        this.roadWidth = 18; // 4 pistas largas
        this.segmentLength = 60;
        this.numSegments = 14;
        this.segments = [];

        // Tráfego e Carros
        this.trafficCars = [];
        this.trafficPoolSize = 14;
        this.trafficLanes = [-6.5, -2.2, 2.2, 6.5];

        // Colecionáveis e Rampas
        this.coins = [];
        this.ramps = [];

        // Decoração lateral (Postes e Palmeiras/Árvores)
        this.decorations = [];

        this.initWorld();
    }

    setMode(mode) {
        this.mode = mode;
        this.resetWorld();
    }

    initWorld() {
        this.createSkyAndEnvironment();
        this.createRoadSegments();
        this.createTrafficPool();
        this.createCollectiblesPool();
    }

    createSkyAndEnvironment() {
        // Céu estilizado Sunset / Cyberpunk
        const vertexShader = `
            varying vec3 vWorldPosition;
            void main() {
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;
        const fragmentShader = `
            varying vec3 vWorldPosition;
            void main() {
                vec3 topColor = vec3(0.08, 0.05, 0.25); // Roxo espacial profundo
                vec3 horizonColor = vec3(1.0, 0.35, 0.15); // Laranja pôr do sol
                vec3 groundColor = vec3(0.05, 0.07, 0.12);
                float h = normalize(vWorldPosition).y;
                if (h > 0.0) {
                    gl_FragColor = vec4(mix(horizonColor, topColor, pow(max(h, 0.0), 0.7)), 1.0);
                } else {
                    gl_FragColor = vec4(mix(horizonColor, groundColor, pow(max(-h, 0.0), 0.5)), 1.0);
                }
            }
        `;

        const skyGeo = new THREE.SphereGeometry(600, 32, 20);
        const skyMat = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            side: THREE.BackSide
        });
        const sky = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(sky);

        // Chão infinito ao redor da pista (Deserto / Planície Cyber)
        const groundGeo = new THREE.PlaneGeometry(800, 800);
        groundGeo.rotateX(-Math.PI / 2);
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x121722,
            roughness: 0.9,
            metalness: 0.1
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.position.y = -0.05;
        this.scene.add(ground);

        // Grade Neon no horizonte para profundidade estética
        const gridHelper = new THREE.GridHelper(800, 80, 0x00f0ff, 0x1a2640);
        gridHelper.position.y = 0.01;
        this.scene.add(gridHelper);
    }

    createRoadSegments() {
        for (let i = 0; i < this.numSegments; i++) {
            const segment = this.buildSingleSegment();
            segment.position.z = i * this.segmentLength;
            this.scene.add(segment);
            this.segments.push(segment);
        }
    }

    buildSingleSegment() {
        const group = new THREE.Group();

        // 1. Asfalto principal
        const roadGeo = new THREE.PlaneGeometry(this.roadWidth, this.segmentLength);
        roadGeo.rotateX(-Math.PI / 2);
        const roadMat = new THREE.MeshStandardMaterial({
            color: 0x1c212a,
            roughness: 0.75,
            metalness: 0.2
        });
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.receiveShadow = true;
        group.add(road);

        // 2. Faixas da pista (Linhas pontilhadas e contínuas)
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });

        // Faixa central amarela dupla
        const yellowLineGeo = new THREE.PlaneGeometry(0.2, this.segmentLength);
        yellowLineGeo.rotateX(-Math.PI / 2);
        const centerLineL = new THREE.Mesh(yellowLineGeo, yellowLineMat);
        centerLineL.position.set(-0.25, 0.02, 0);
        group.add(centerLineL);

        const centerLineR = new THREE.Mesh(yellowLineGeo, yellowLineMat);
        centerLineR.position.set(0.25, 0.02, 0);
        group.add(centerLineR);

        // Faixas brancas tracejadas para pistas laterais
        const dashLanes = [-4.3, 4.3];
        dashLanes.forEach(laneX => {
            for (let z = -this.segmentLength / 2; z < this.segmentLength / 2; z += 6) {
                const dashGeo = new THREE.PlaneGeometry(0.18, 3.2);
                dashGeo.rotateX(-Math.PI / 2);
                const dash = new THREE.Mesh(dashGeo, lineMat);
                dash.position.set(laneX, 0.02, z + 1.6);
                group.add(dash);
            }
        });

        // 3. Guard rails laterais reflexivos
        const railGeo = new THREE.BoxGeometry(0.4, 0.8, this.segmentLength);
        const railMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, metalness: 0.8, roughness: 0.3 });
        const neonStripMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

        const railLeft = new THREE.Mesh(railGeo, railMat);
        railLeft.position.set(-this.roadWidth / 2 - 0.2, 0.4, 0);
        group.add(railLeft);

        const stripGeo = new THREE.PlaneGeometry(0.08, this.segmentLength);
        stripGeo.rotateY(Math.PI / 2);
        const stripL = new THREE.Mesh(stripGeo, neonStripMat);
        stripL.position.set(-this.roadWidth / 2 + 0.02, 0.6, 0);
        group.add(stripL);

        const railRight = new THREE.Mesh(railGeo, railMat);
        railRight.position.set(this.roadWidth / 2 + 0.2, 0.4, 0);
        group.add(railRight);

        const stripR = new THREE.Mesh(stripGeo, neonStripMat);
        stripR.position.set(this.roadWidth / 2 - 0.02, 0.6, 0);
        stripR.rotateY(Math.PI);
        group.add(stripR);

        // 4. Postes de Iluminação Neon nas margens
        for (let side = -1; side <= 1; side += 2) {
            const poleGeo = new THREE.CylinderGeometry(0.12, 0.14, 7, 8);
            const pole = new THREE.Mesh(poleGeo, railMat);
            pole.position.set(side * (this.roadWidth / 2 + 2.5), 3.5, 0);
            group.add(pole);

            // Luminária curva
            const lampArmGeo = new THREE.BoxGeometry(1.6, 0.1, 0.2);
            const lampArm = new THREE.Mesh(lampArmGeo, railMat);
            lampArm.position.set(side * (this.roadWidth / 2 + 1.8), 6.9, 0);
            group.add(lampArm);

            // Bulbo emissor de luz ciano/âmbar
            const bulbGeo = new THREE.SphereGeometry(0.35, 12, 12);
            const bulbMat = new THREE.MeshBasicMaterial({ color: side < 0 ? 0x00f0ff : 0xff7700 });
            const bulb = new THREE.Mesh(bulbGeo, bulbMat);
            bulb.position.set(side * (this.roadWidth / 2 + 1.1), 6.8, 0);
            group.add(bulb);
        }

        return group;
    }

    createTrafficPool() {
        const carColors = [0xff2222, 0x2288ff, 0xffffff, 0x333333, 0xffaa00, 0x00cc66];

        for (let i = 0; i < this.trafficPoolSize; i++) {
            const carGroup = new THREE.Group();

            const isTruck = i % 4 === 0;
            const color = carColors[i % carColors.length];

            const bodyMat = new THREE.MeshStandardMaterial({
                color: color,
                metalness: 0.6,
                roughness: 0.3
            });
            const glassMat = new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 0.1
            });
            const wheelMat = new THREE.MeshStandardMaterial({
                color: 0x151515,
                roughness: 0.8
            });

            if (isTruck) {
                // Caminhão / Carreta
                const cabGeo = new THREE.BoxGeometry(2.4, 2.5, 3.2);
                const cab = new THREE.Mesh(cabGeo, bodyMat);
                cab.position.set(0, 1.4, 2.5);
                carGroup.add(cab);

                const trailerGeo = new THREE.BoxGeometry(2.5, 3.0, 7.5);
                const trailerMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.5 });
                const trailer = new THREE.Mesh(trailerGeo, trailerMat);
                trailer.position.set(0, 1.8, -2.5);
                carGroup.add(trailer);

                carGroup.userData = { width: 2.6, length: 11, height: 3.4 };
            } else {
                // Carro Esportivo / Sedan
                const bodyGeo = new THREE.BoxGeometry(2.0, 0.75, 4.4);
                const body = new THREE.Mesh(bodyGeo, bodyMat);
                body.position.set(0, 0.65, 0);
                body.castShadow = true;
                carGroup.add(body);

                const cabinGeo = new THREE.BoxGeometry(1.7, 0.65, 2.3);
                const cabin = new THREE.Mesh(cabinGeo, glassMat);
                cabin.position.set(0, 1.25, -0.2);
                carGroup.add(cabin);

                // Rodas
                const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12);
                wheelGeo.rotateZ(Math.PI / 2);
                const wheelPositions = [
                    [-0.95, 0.35, 1.4], [0.95, 0.35, 1.4],
                    [-0.95, 0.35, -1.4], [0.95, 0.35, -1.4]
                ];
                wheelPositions.forEach(pos => {
                    const w = new THREE.Mesh(wheelGeo, wheelMat);
                    w.position.set(...pos);
                    carGroup.add(w);
                });

                // Faróis
                const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
                const lightGeo = new THREE.BoxGeometry(0.3, 0.15, 0.05);
                const h1 = new THREE.Mesh(lightGeo, lightMat);
                h1.position.set(0.65, 0.65, 2.22);
                carGroup.add(h1);
                const h2 = new THREE.Mesh(lightGeo, lightMat);
                h2.position.set(-0.65, 0.65, 2.22);
                carGroup.add(h2);

                // Lanternas traseiras
                const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0022 });
                const t1 = new THREE.Mesh(lightGeo, tailMat);
                t1.position.set(0.65, 0.65, -2.22);
                carGroup.add(t1);
                const t2 = new THREE.Mesh(lightGeo, tailMat);
                t2.position.set(-0.65, 0.65, -2.22);
                carGroup.add(t2);

                carGroup.userData = { width: 2.1, length: 4.6, height: 1.6 };
            }

            carGroup.userData.speed = 10 + Math.random() * 12; // Velocidade do tráfego (m/s)
            carGroup.userData.lane = this.trafficLanes[i % this.trafficLanes.length];
            carGroup.position.set(carGroup.userData.lane, 0, 50 + i * 45);
            carGroup.visible = true;

            this.scene.add(carGroup);
            this.trafficCars.push(carGroup);
        }
    }

    createCollectiblesPool() {
        // Moedas Douradas 3D (Cilindros com borda brilhante)
        const coinGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.12, 16);
        coinGeo.rotateX(Math.PI / 2);
        const coinMat = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.9,
            roughness: 0.2,
            emissive: 0xaa7700,
            emissiveIntensity: 0.3
        });

        for (let i = 0; i < 20; i++) {
            const coin = new THREE.Mesh(coinGeo, coinMat);
            coin.position.set(
                this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)],
                0.9,
                30 + i * 28
            );
            coin.userData = { collected: false, radius: 1.0 };
            this.scene.add(coin);
            this.coins.push(coin);
        }

        // Rampas de Manobra (Ramps)
        const rampMat = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            metalness: 0.7,
            roughness: 0.3,
            emissive: 0x004466,
            emissiveIntensity: 0.5
        });

        for (let i = 0; i < 6; i++) {
            const rampGroup = new THREE.Group();

            // Rampa triangular inclinada
            const rampGeo = new THREE.BoxGeometry(3.5, 0.4, 6.0);
            rampGeo.rotateX(-Math.PI / 12); // ~15 graus de inclinação
            const rampMesh = new THREE.Mesh(rampGeo, rampMat);
            rampMesh.position.set(0, 0.6, 0);
            rampMesh.castShadow = true;
            rampGroup.add(rampMesh);

            // Setas indicativas na rampa
            const arrowGeo = new THREE.ConeGeometry(0.6, 1.2, 3);
            arrowGeo.rotateX(-Math.PI / 2.4);
            const arrowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            const arrow = new THREE.Mesh(arrowGeo, arrowMat);
            arrow.position.set(0, 0.8, 0);
            rampGroup.add(arrow);

            const lane = this.trafficLanes[i % this.trafficLanes.length];
            rampGroup.position.set(lane, 0, 80 + i * 95);
            rampGroup.userData = { width: 3.5, length: 6.0, height: 1.5, passed: false };

            this.scene.add(rampGroup);
            this.ramps.push(rampGroup);
        }
    }

    resetWorld() {
        // Reposicionar carros de trânsito
        this.trafficCars.forEach((car, i) => {
            const lane = this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)];
            car.position.set(lane, 0, 40 + i * 45);
            car.userData.speed = this.mode === 'sunset' ? 0 : 10 + Math.random() * 14;
            car.visible = this.mode !== 'sunset'; // No pôr do sol livre, pista quase vazia
        });

        // Reposicionar moedas
        this.coins.forEach((coin, i) => {
            const lane = this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)];
            coin.position.set(lane, 0.9, 30 + i * 28);
            coin.userData.collected = false;
            coin.visible = true;
        });

        // Reposicionar rampas
        this.ramps.forEach((ramp, i) => {
            const lane = this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)];
            ramp.position.set(lane, 0, (this.mode === 'stunt' ? 40 : 80) + i * (this.mode === 'stunt' ? 50 : 100));
            ramp.userData.passed = false;
        });
    }

    update(playerZ, delta) {
        // 1. Reciclagem infinita de segmentos de pista
        const halfTotalLength = (this.numSegments * this.segmentLength) / 2;

        this.segments.forEach(segment => {
            if (segment.position.z < playerZ - this.segmentLength * 1.5) {
                // Achar o segmento mais à frente
                let maxZ = -Infinity;
                this.segments.forEach(s => {
                    if (s.position.z > maxZ) maxZ = s.position.z;
                });
                segment.position.z = maxZ + this.segmentLength;
            }
        });

        // 2. Atualizar Carros do Trânsito
        this.trafficCars.forEach(car => {
            if (!car.visible) return;

            // Carro avança na mesma direção do jogador
            car.position.z += car.userData.speed * delta;

            // Se o carro ficou muito para trás do jogador, reposicionar na frente
            if (car.position.z < playerZ - 30) {
                const lane = this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)];
                car.position.set(lane, 0, playerZ + 240 + Math.random() * 100);
                car.userData.speed = 10 + Math.random() * 14;
            }
            // Se o carro foi muito para frente
            else if (car.position.z > playerZ + 400) {
                car.position.z = playerZ + 150 + Math.random() * 60;
            }
        });

        // 3. Atualizar Moedas (Rotação e Reciclagem)
        this.coins.forEach(coin => {
            coin.rotation.z += delta * 3.5;

            // Reciclar moeda quando fica para trás
            if (coin.position.z < playerZ - 20 || coin.userData.collected) {
                if (coin.position.z < playerZ - 20) {
                    const lane = this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)];
                    coin.position.set(lane, 0.9, playerZ + 200 + Math.random() * 80);
                    coin.userData.collected = false;
                    coin.visible = true;
                }
            }
        });

        // 4. Atualizar Rampas
        this.ramps.forEach(ramp => {
            if (ramp.position.z < playerZ - 40) {
                const lane = this.trafficLanes[Math.floor(Math.random() * this.trafficLanes.length)];
                ramp.position.set(lane, 0, playerZ + 250 + Math.random() * 120);
                ramp.userData.passed = false;
            }
        });
    }

    checkCarCollision(playerPos, playerBox) {
        if (this.mode === 'sunset') return null;

        for (let car of this.trafficCars) {
            if (!car.visible) continue;

            const dx = Math.abs(car.position.x - playerPos.x);
            const dz = Math.abs(car.position.z - playerPos.z);

            const hitX = (car.userData.width / 2 + playerBox.width / 2) * 0.85;
            const hitZ = (car.userData.length / 2 + playerBox.length / 2) * 0.85;

            if (dx < hitX && dz < hitZ && playerPos.y < car.userData.height) {
                return car;
            }
        }
        return null;
    }

    checkNearMiss(playerPos, playerBox, speed) {
        if (speed < 15) return false;

        for (let car of this.trafficCars) {
            if (!car.visible) continue;

            const dx = Math.abs(car.position.x - playerPos.x);
            const dz = Math.abs(car.position.z - playerPos.z);

            // Quase colisão: muito perto lateralmente e passando rentes
            if (dx > 1.2 && dx < 2.5 && dz < 2.5 && !car.userData.nearMissed) {
                car.userData.nearMissed = true;
                setTimeout(() => { car.userData.nearMissed = false; }, 2000);
                return true;
            }
        }
        return false;
    }

    checkCoinPickup(playerPos) {
        for (let coin of this.coins) {
            if (coin.userData.collected || !coin.visible) continue;

            const dist = coin.position.distanceTo(playerPos);
            if (dist < 1.8) {
                coin.userData.collected = true;
                coin.visible = false;
                return true;
            }
        }
        return false;
    }

    checkRampCollision(playerPos) {
        for (let ramp of this.ramps) {
            const dx = Math.abs(ramp.position.x - playerPos.x);
            const dz = playerPos.z - ramp.position.z;

            // Jogador passando por cima da rampa
            if (dx < 1.6 && dz > -3.0 && dz < 3.0 && !ramp.userData.passed) {
                ramp.userData.passed = true;
                return ramp;
            }
        }
        return null;
    }
}

window.WorldManager = WorldManager;
