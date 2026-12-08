// Gerenciador de Cidade 3D, Malha Viária, Prédios e Tráfego de Veículos

class CityManager {
    constructor(scene) {
        this.scene = scene;
        this.buildings = [];
        this.colliders = []; // Caixas de colisão para prédios e obstáculos
        this.traffic = [];   // Carros e ônibus em movimento
        this.gridSize = 7;   // Grade 7x7 quadras
        this.blockSize = 90; // Tamanho de cada quadra em metros
        this.roadWidth = 24; // Largura das avenidas principais

        this.deliveryPoints = [];
        this.beaconMesh = null;
        this.currentDeliveryTarget = null;
    }

    init() {
        this.createGroundAndRoads();
        this.generateCityBlocks();
        this.spawnTraffic(22);
        this.beaconMesh = Models.createDeliveryBeacon();
        this.beaconMesh.visible = false;
        this.scene.add(this.beaconMesh);
    }

    createGroundAndRoads() {
        const totalSize = (this.gridSize + 2) * this.blockSize;

        // Chão de asfalto geral
        const groundGeo = new THREE.PlaneGeometry(totalSize, totalSize);
        groundGeo.rotateX(-Math.PI / 2);
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x222226,
            roughness: 0.95
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Faixas de trânsito (Linhas tracejadas amarelas e brancas)
        const lineMatYellow = new THREE.MeshBasicMaterial({ color: 0xffd100 });
        const lineMatWhite = new THREE.MeshBasicMaterial({ color: 0xefefef });

        const half = Math.floor(this.gridSize / 2);
        for (let gx = -half; gx <= half; gx++) {
            const posX = gx * this.blockSize;

            // Linha contínua amarela dupla no centro da avenida norte-sul
            const yellowLine = new THREE.Mesh(new THREE.PlaneGeometry(0.3, totalSize), lineMatYellow);
            yellowLine.rotation.x = -Math.PI / 2;
            yellowLine.position.set(posX, 0.02, 0);
            this.scene.add(yellowLine);

            // Faixas brancas tracejadas para pistas da direita e esquerda
            for (let z = -totalSize / 2; z < totalSize / 2; z += 8) {
                const dashL = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 4.0), lineMatWhite);
                dashL.rotation.x = -Math.PI / 2;
                dashL.position.set(posX - 4.5, 0.02, z);
                this.scene.add(dashL);

                const dashR = dashL.clone();
                dashR.position.x = posX + 4.5;
                this.scene.add(dashR);
            }
        }

        for (let gz = -half; gz <= half; gz++) {
            const posZ = gz * this.blockSize;

            // Linhas leste-oeste
            const yellowLine = new THREE.Mesh(new THREE.PlaneGeometry(totalSize, 0.3), lineMatYellow);
            yellowLine.rotation.x = -Math.PI / 2;
            yellowLine.position.set(0, 0.02, posZ);
            this.scene.add(yellowLine);

            for (let x = -totalSize / 2; x < totalSize / 2; x += 8) {
                const dashU = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.25), lineMatWhite);
                dashU.rotation.x = -Math.PI / 2;
                dashU.position.set(x, 0.02, posZ - 4.5);
                this.scene.add(dashU);

                const dashD = dashU.clone();
                dashD.position.z = posZ + 4.5;
                this.scene.add(dashD);
            }
        }
    }

    generateCityBlocks() {
        const half = Math.floor(this.gridSize / 2);
        const curbMat = Models.materials.sidewalk;

        const buildingColors = [
            0x2c3e50, 0x34495e, 0x1abc9c, 0x16a085,
            0x7f8c8d, 0x95a5a6, 0x27ae60, 0x2980b9,
            0xd35400, 0x8e44ad, 0x2c2c54, 0x474787
        ];

        // Estabelecimentos brasileiros para pontos de entrega
        const spots = [
            "Pizzaria Bella Napoli", "Burguer do Zé", "Lanchonete 2 Irmãos", 
            "Sushi Express", "Drogaria São Paulo", "Padaria Estrela", 
            "Açaí no Grau", "Churrascaria Gaúcha", "Edifício Copan", 
            "Condomínio Flamboyant", "Residencial Jardins", "República dos Estudantes",
            "Farmácia 24 Horas", "Bar do Bigode", "Restaurante Bom Sabor"
        ];

        let spotIndex = 0;

        for (let gx = -half; gx <= half; gx++) {
            for (let gz = -half; gz <= half; gz++) {
                // Se estiver no cruzamento de ruas, cria a quadra
                const blockCenterX = gx * this.blockSize + this.blockSize * 0.5;
                const blockCenterZ = gz * this.blockSize + this.blockSize * 0.5;

                // Calçada elevada da quadra
                const sidewalkWidth = this.blockSize - this.roadWidth;
                const sidewalkGeo = new THREE.BoxGeometry(sidewalkWidth, 0.35, sidewalkWidth);
                const sidewalk = new THREE.Mesh(sidewalkGeo, curbMat);
                sidewalk.position.set(blockCenterX, 0.175, blockCenterZ);
                sidewalk.receiveShadow = true;
                this.scene.add(sidewalk);

                // Prédios dentro da quadra
                const lots = [
                    { x: -16, z: -16 }, { x: 16, z: -16 },
                    { x: -16, z: 16 },  { x: 16, z: 16 }
                ];

                lots.forEach((lot, i) => {
                    const bX = blockCenterX + lot.x;
                    const bZ = blockCenterZ + lot.z;
                    const bWidth = 20 + Math.floor(Math.random() * 4);
                    const bDepth = 20 + Math.floor(Math.random() * 4);
                    
                    const houseTypes = ['sobrado', 'house', 'commercial'];
                    const chosenType = houseTypes[(i + gx + gz + 10) % houseTypes.length];
                    const bHeight = chosenType === 'commercial' ? (16 + Math.floor(Math.random() * 12)) : (chosenType === 'sobrado' ? 8.5 : 5.5);

                    const color = buildingColors[(i * 3 + spotIndex) % buildingColors.length];
                    const house = Models.createRealisticHouse(bWidth, bDepth, bHeight, chosenType, color);
                    
                    // Rotaciona a casa para que a fachada e a barreira frontal fiquem viradas para a rua
                    house.rotation.y = lot.z < 0 ? Math.PI : 0;
                    house.position.set(bX, 0.35, bZ);
                    this.scene.add(house);

                    // Registra o colisor sólido da casa e dos muros
                    const box = new THREE.Box3().setFromObject(house);
                    this.colliders.push({
                        box: box,
                        type: 'building',
                        minX: box.min.x,
                        maxX: box.max.x,
                        minZ: box.min.z,
                        maxZ: box.max.z
                    });

                    // Registra ponto de entrega potencial em frente ao prédio
                    const spotName = spots[spotIndex % spots.length];
                    this.deliveryPoints.push({
                        name: spotName,
                        x: bX + (lot.x > 0 ? 14 : -14),
                        z: bZ + (lot.z > 0 ? 16 : -16),
                        address: `Rua ${Math.abs(gx * 10 + gz + 1)}, nº ${Math.floor(Math.random() * 800) + 10}`
                    });
                    spotIndex++;
                });

                // Árvores e Postes nas esquinas da quadra
                const corners = [
                    { x: -sidewalkWidth / 2 + 3, z: -sidewalkWidth / 2 + 3 },
                    { x: sidewalkWidth / 2 - 3, z: -sidewalkWidth / 2 + 3 },
                    { x: -sidewalkWidth / 2 + 3, z: sidewalkWidth / 2 - 3 },
                    { x: sidewalkWidth / 2 - 3, z: sidewalkWidth / 2 - 3 }
                ];

                corners.forEach((c, idx) => {
                    if (idx % 2 === 0) {
                        const tree = Models.createTree();
                        tree.position.set(blockCenterX + c.x, 0.35, blockCenterZ + c.z);
                        this.scene.add(tree);
                    } else {
                        const lamp = Models.createStreetLight();
                        lamp.position.set(blockCenterX + c.x, 0.35, blockCenterZ + c.z);
                        this.scene.add(lamp);
                    }
                });
            }
        }
    }

    addBuildingWindows(building, w, h, d) {
        // Detalhe de janelas envidraçadas no topo ou fachada
        const roofTrimGeo = new THREE.BoxGeometry(w + 0.6, 1.0, d + 0.6);
        const roofTrim = new THREE.Mesh(roofTrimGeo, Models.materials.blackMetal);
        roofTrim.position.y = h / 2 + 0.5;
        building.add(roofTrim);

        // Letreiro luminoso em alguns prédios
        if (Math.random() > 0.6) {
            const signMat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? 0x00f5ff : 0xff007f
            });
            const sign = new THREE.Mesh(new THREE.BoxGeometry(8, 2, 0.5), signMat);
            sign.position.set(0, -h / 2 + 4, d / 2 + 0.3);
            building.add(sign);
        }
    }

    // Inicializa Tráfego Autônomo de Carros e Ônibus
    spawnTraffic(count = 20) {
        const half = Math.floor(this.gridSize / 2);

        for (let i = 0; i < count; i++) {
            const isBus = Math.random() < 0.2;
            const vehicle = Models.createTrafficVehicle(isBus ? 'bus' : 'car');

            // Determina se trafega na avenida Norte-Sul (z) ou Leste-Oeste (x)
            const isNorthSouth = Math.random() > 0.5;
            const laneOffset = (Math.random() > 0.5 ? 1 : -1) * (isBus ? 6.5 : 3.5);
            const gridIndex = Math.floor(Math.random() * this.gridSize) - half;

            let x, z, dirX, dirZ;
            const speed = (isBus ? 12 : 18) + Math.random() * 8; // m/s (aprox 40-70 km/h)

            if (isNorthSouth) {
                x = gridIndex * this.blockSize + laneOffset;
                z = (Math.random() - 0.5) * this.gridSize * this.blockSize;
                dirX = 0;
                dirZ = laneOffset > 0 ? 1 : -1;
                vehicle.rotation.y = dirZ > 0 ? 0 : Math.PI;
            } else {
                x = (Math.random() - 0.5) * this.gridSize * this.blockSize;
                z = gridIndex * this.blockSize + laneOffset;
                dirX = laneOffset > 0 ? -1 : 1;
                dirZ = 0;
                vehicle.rotation.y = dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
            }

            vehicle.position.set(x, 0, z);
            this.scene.add(vehicle);

            this.traffic.push({
                mesh: vehicle,
                speed: speed,
                dirX: dirX,
                dirZ: dirZ,
                length: vehicle.userData.length,
                width: vehicle.userData.width,
                isBus: isBus,
                honkedCooldown: 0
            });
        }
    }

    // Atualiza a posição dos veículos de trânsito
    updateTraffic(dt, playerPos) {
        const boundary = (this.gridSize * this.blockSize) * 0.55;

        for (let car of this.traffic) {
            car.mesh.position.x += car.dirX * car.speed * dt;
            car.mesh.position.z += car.dirZ * car.speed * dt;

            // Se sair dos limites da cidade, teletransporta para o outro lado
            if (Math.abs(car.mesh.position.x) > boundary) {
                car.mesh.position.x = -car.mesh.position.x * 0.95;
            }
            if (Math.abs(car.mesh.position.z) > boundary) {
                car.mesh.position.z = -car.mesh.position.z * 0.95;
            }

            if (car.honkedCooldown > 0) {
                car.honkedCooldown -= dt;
            }
        }
    }

    // Buzina do jogador espanta o carro à frente ou faz ele desviar
    reactToPlayerHorn(playerPos) {
        let reacted = false;
        for (let car of this.traffic) {
            const dist = car.mesh.position.distanceTo(playerPos);
            if (dist < 22 && car.honkedCooldown <= 0) {
                car.honkedCooldown = 4.0;
                // Aumenta a velocidade do carro ligeiramente ou desacelera abrindo passagem
                car.speed *= 1.35;
                setTimeout(() => { car.speed /= 1.35; }, 2000);
                reacted = true;
            }
        }
        return reacted;
    }

    // Define um novo destino de entrega
    setDeliveryTarget(target) {
        this.currentDeliveryTarget = target;
        if (target) {
            this.beaconMesh.position.set(target.x, 0, target.z);
            this.beaconMesh.visible = true;
        } else {
            this.beaconMesh.visible = false;
        }
    }

    // Atualiza animações do beacon luminoso
    updateBeacon(time) {
        if (!this.beaconMesh || !this.beaconMesh.visible) return;
        if (this.beaconMesh.userData.icon) {
            this.beaconMesh.userData.icon.rotation.y = time * 2.2;
            this.beaconMesh.userData.icon.position.y = 2.8 + Math.sin(time * 3.5) * 0.4;
        }
        if (this.beaconMesh.userData.ring) {
            const scale = 1.0 + Math.sin(time * 4) * 0.2;
            this.beaconMesh.userData.ring.scale.set(scale, scale, 1);
        }
    }

    getRandomDeliveryPoint(excludePoint = null) {
        let available = this.deliveryPoints;
        if (excludePoint) {
            available = this.deliveryPoints.filter(p => p.name !== excludePoint.name);
        }
        return available[Math.floor(Math.random() * available.length)];
    }
}

window.CityManager = CityManager;
