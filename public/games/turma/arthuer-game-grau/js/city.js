/**
 * Cidade 3D Brasileira Procedural (Avenida do Grau)
 * - Pista de asfalto com faixas duplas amarelas e faixas seccionadas
 * - Calçadas com guias pintadas
 * - Casas brasileiras de 2 e 3 andares, lajes com caixas d'água azuis (Fortlev)
 * - Muros com grafites e portões de grade
 * - Postes de luz de concreto com luminárias
 * - Lombadas (quebra-molas) para dar salto no grau
 * - Palmeiras e ipês
 * - Otimizado com blocos modulares reciclados conforme a moto avança
 */

class CityManager {
    constructor(scene) {
        this.scene = scene;

        // Dimensões do grid
        this.roadWidth = 14; // Pista de 3 faixas
        this.sidewalkWidth = 3.5;
        this.chunkLength = 60; // Comprimento de cada quarteirão
        this.numChunks = 12; // 12 * 60 = 720 metros visíveis
        this.chunks = [];

        // Geometrias e materiais reutilizáveis para máxima performance
        this.materials = this.createMaterials();
        this.geometries = this.createGeometries();

        // Quebra-molas / lombadas
        this.speedBumps = [];

        // Inicializar blocos da cidade
        this.initChunks();
    }

    createMaterials() {
        return {
            asphalt: new THREE.MeshStandardMaterial({
                color: 0x222225,
                roughness: 0.9,
                metalness: 0.1
            }),
            yellowLine: new THREE.MeshBasicMaterial({ color: 0xffcc00 }),
            whiteLine: new THREE.MeshBasicMaterial({ color: 0xeeeeee }),
            curb: new THREE.MeshStandardMaterial({
                color: 0xdddddd,
                roughness: 0.8
            }),
            sidewalk: new THREE.MeshStandardMaterial({
                color: 0x7a7a7d,
                roughness: 0.9
            }),
            bumpYellow: new THREE.MeshStandardMaterial({
                color: 0xebad00,
                roughness: 0.6
            }),
            // Cores típicas de casas brasileiras
            houseColors: [
                new THREE.MeshStandardMaterial({ color: 0xd97443, roughness: 0.85 }), // Tijolo / Terracota
                new THREE.MeshStandardMaterial({ color: 0xe8dfc8, roughness: 0.85 }), // Creme
                new THREE.MeshStandardMaterial({ color: 0x5b9aa0, roughness: 0.85 }), // Azul pastel
                new THREE.MeshStandardMaterial({ color: 0x8cb369, roughness: 0.85 }), // Verde claro
                new THREE.MeshStandardMaterial({ color: 0xd88c51, roughness: 0.85 }), // Laranja pastel
                new THREE.MeshStandardMaterial({ color: 0x9a8c98, roughness: 0.85 })  // Cinza chumbo
            ],
            brick: new THREE.MeshStandardMaterial({
                color: 0xaa4422,
                roughness: 0.9
            }),
            waterTank: new THREE.MeshStandardMaterial({
                color: 0x0055b3, // Azul Caixa d'água Fortlev
                roughness: 0.4
            }),
            windowGlass: new THREE.MeshStandardMaterial({
                color: 0x1a2d3f,
                metalness: 0.8,
                roughness: 0.1
            }),
            windowLit: new THREE.MeshBasicMaterial({
                color: 0xffe699 // Luz acesa à noite
            }),
            poleConcrete: new THREE.MeshStandardMaterial({
                color: 0x888888,
                roughness: 0.9
            }),
            foliage: new THREE.MeshStandardMaterial({
                color: 0x2e6f40,
                roughness: 0.85
            }),
            woodTrunk: new THREE.MeshStandardMaterial({
                color: 0x4a2e18,
                roughness: 0.9
            })
        };
    }

    createGeometries() {
        return {
            road: new THREE.PlaneGeometry(this.roadWidth, this.chunkLength),
            curb: new THREE.BoxGeometry(0.35, 0.25, this.chunkLength),
            sidewalk: new THREE.PlaneGeometry(this.sidewalkWidth, this.chunkLength),
            pole: new THREE.CylinderGeometry(0.12, 0.16, 7.5, 8),
            poleArm: new THREE.BoxGeometry(1.6, 0.1, 0.1),
            waterTank: new THREE.CylinderGeometry(0.7, 0.6, 0.8, 12),
            window: new THREE.PlaneGeometry(1.2, 1.5)
        };
    }

    initChunks() {
        for (let i = 0; i < this.numChunks; i++) {
            const zPos = i * this.chunkLength - (this.chunkLength * 2);
            const chunk = this.createChunk(zPos, i);
            this.chunks.push(chunk);
            this.scene.add(chunk.group);
        }
    }

    createChunk(zPos, chunkIndex) {
        const group = new THREE.Group();
        group.position.set(0, 0, zPos);

        const m = this.materials;
        const g = this.geometries;

        // 1. Pista de Asfalto
        const road = new THREE.Mesh(g.road, m.asphalt);
        road.rotation.x = -Math.PI / 2;
        road.receiveShadow = true;
        group.add(road);

        // Faixa central dupla amarela
        for (let offset of [-0.15, 0.15]) {
            const line = new THREE.Mesh(
                new THREE.PlaneGeometry(0.12, this.chunkLength),
                m.yellowLine
            );
            line.rotation.x = -Math.PI / 2;
            line.position.set(offset, 0.005, 0);
            group.add(line);
        }

        // Faixas brancas seccionadas (divisória das faixas laterais)
        for (let laneX of [-3.5, 3.5]) {
            for (let z = -this.chunkLength / 2 + 3; z < this.chunkLength / 2; z += 6) {
                const dash = new THREE.Mesh(
                    new THREE.PlaneGeometry(0.15, 3.0),
                    m.whiteLine
                );
                dash.rotation.x = -Math.PI / 2;
                dash.position.set(laneX, 0.006, z);
                group.add(dash);
            }
        }

        // 2. Calçadas (Esquerda e Direita)
        for (let side of [-1, 1]) {
            const curbX = side * (this.roadWidth / 2 + 0.17);
            const curb = new THREE.Mesh(g.curb, m.curb);
            curb.position.set(curbX, 0.12, 0);
            group.add(curb);

            const walkX = side * (this.roadWidth / 2 + this.sidewalkWidth / 2 + 0.35);
            const sidewalk = new THREE.Mesh(g.sidewalk, m.sidewalk);
            sidewalk.rotation.x = -Math.PI / 2;
            sidewalk.position.set(walkX, 0.24, 0);
            group.add(sidewalk);
        }

        // 3. Quebra-Molas / Lombadas ocasionais (a cada 3 chunks)
        let hasBump = false;
        let bumpZ = 0;
        if (chunkIndex % 3 === 0) {
            hasBump = true;
            bumpZ = (Math.random() - 0.5) * (this.chunkLength - 15);
            const bumpGeo = new THREE.CylinderGeometry(0.65, 0.65, this.roadWidth - 0.8, 12, 1, false, 0, Math.PI);
            const bump = new THREE.Mesh(bumpGeo, m.bumpYellow);
            bump.rotation.z = Math.PI / 2;
            bump.rotation.y = Math.PI / 2;
            bump.position.set(0, 0.1, bumpZ);
            group.add(bump);

            // Faixas pretas e amarelas na lombada
            for (let b = -5; b <= 5; b += 1.8) {
                const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 1.2), m.asphalt);
                stripe.position.set(b, 0.11, bumpZ);
                group.add(stripe);
            }
        }

        // 4. Edifícios e Casas Brasileiras nas margens
        this.addBuildingsToChunk(group, m);

        // 5. Postes de Luz com fiação e árvores
        this.addStreetFurniture(group, m, g);

        return {
            group: group,
            z: zPos,
            hasBump: hasBump,
            bumpZ: bumpZ
        };
    }

    addBuildingsToChunk(group, m) {
        const buildingDepth = 12;
        const spacing = 12;

        for (let z = -this.chunkLength / 2 + 6; z < this.chunkLength / 2; z += spacing) {
            for (let side of [-1, 1]) {
                const posX = side * (this.roadWidth / 2 + this.sidewalkWidth + buildingDepth / 2 + 0.5);

                // Altura aleatória: casa térrea, sobrado de 2 andares ou prédio de 3 andares
                const floors = 1 + Math.floor(Math.random() * 3);
                const height = floors * 3.6;
                const width = 8 + Math.random() * 3;
                const colorMat = m.houseColors[Math.floor(Math.random() * m.houseColors.length)];

                // Corpo do edifício
                const bGeo = new THREE.BoxGeometry(width, height, buildingDepth - 1.5);
                const building = new THREE.Mesh(bGeo, colorMat);
                building.position.set(posX, height / 2 + 0.24, z);
                group.add(building);

                // Laje com platibanda no topo
                const parapet = new THREE.Mesh(
                    new THREE.BoxGeometry(width + 0.2, 0.5, buildingDepth - 1.3),
                    m.curb
                );
                parapet.position.set(posX, height + 0.24, z);
                group.add(parapet);

                // Caixa d'água azul típica brasileira (Fortlev) no terraço
                if (Math.random() > 0.3) {
                    const tank = new THREE.Mesh(this.geometries.waterTank, m.waterTank);
                    tank.position.set(posX + (Math.random() - 0.5) * 3, height + 0.65, z + (Math.random() - 0.5) * 3);
                    group.add(tank);
                }

                // Janelas / Varandas na fachada virada para a rua
                const facadeX = side * (this.roadWidth / 2 + this.sidewalkWidth + 0.4);
                for (let f = 0; f < floors; f++) {
                    const winY = 1.8 + f * 3.4;
                    for (let w = -2.2; w <= 2.2; w += 2.2) {
                        const win = new THREE.Mesh(
                            this.geometries.window,
                            Math.random() > 0.4 ? m.windowGlass : m.windowLit
                        );
                        win.position.set(facadeX, winY, z + w);
                        win.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
                        group.add(win);
                    }
                }

                // Portão de garagem ou comércio no térreo
                const gateGeo = new THREE.BoxGeometry(0.1, 2.6, 4.2);
                const gate = new THREE.Mesh(gateGeo, m.curb);
                gate.position.set(facadeX, 1.4, z);
                group.add(gate);
            }
        }
    }

    addStreetFurniture(group, m, g) {
        // Postes de iluminação de concreto
        for (let side of [-1, 1]) {
            const poleX = side * (this.roadWidth / 2 + 0.6);
            const poleZ = 0;

            const pole = new THREE.Mesh(g.pole, m.poleConcrete);
            pole.position.set(poleX, 3.8, poleZ);
            group.add(pole);

            // Braço da lâmpada avançando sobre a rua
            const arm = new THREE.Mesh(g.poleArm, m.poleConcrete);
            arm.position.set(poleX - side * 0.7, 7.3, poleZ);
            arm.rotation.z = side * 0.1;
            group.add(arm);

            // Luminária com luz noturna
            const lampGeo = new THREE.BoxGeometry(0.4, 0.15, 0.25);
            const lamp = new THREE.Mesh(lampGeo, m.windowLit);
            lamp.position.set(poleX - side * 1.3, 7.15, poleZ);
            group.add(lamp);

            // Árvores tropicais / Palmeiras na calçada
            for (let zOffset of [-18, 18]) {
                const treeX = side * (this.roadWidth / 2 + 2.0);

                // Tronco
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 5.0, 6), m.woodTrunk);
                trunk.position.set(treeX, 2.5, zOffset);
                trunk.rotation.z = -side * 0.08;
                group.add(trunk);

                // Copa da árvore / Folhagem
                const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.8, 1), m.foliage);
                crown.position.set(treeX - side * 0.2, 5.8, zOffset);
                group.add(crown);
            }
        }
    }

    // Reciclagem contínua dos blocos conforme a moto corre para frente
    update(playerZ) {
        const halfVisible = (this.numChunks * this.chunkLength) / 2;

        for (let chunk of this.chunks) {
            // Se o bloco ficou muito para trás do jogador
            if (chunk.group.position.z < playerZ - this.chunkLength * 2.5) {
                // Mover para frente da fila
                let maxZ = -Infinity;
                for (let c of this.chunks) {
                    if (c.group.position.z > maxZ) maxZ = c.group.position.z;
                }
                chunk.group.position.z = maxZ + this.chunkLength;
                chunk.z = chunk.group.position.z;
            }
        }
    }

    // Verificar se o jogador está em cima de um quebra-mola para dar impulso de salto
    getBumpHeightAt(z) {
        for (let chunk of this.chunks) {
            if (chunk.hasBump) {
                const worldBumpZ = chunk.group.position.z + chunk.bumpZ;
                const dist = Math.abs(z - worldBumpZ);
                if (dist < 0.65) {
                    // Perfil arqueado da lombada
                    const h = Math.cos((dist / 0.65) * (Math.PI / 2)) * 0.16;
                    return h;
                }
            }
        }
        return 0;
    }
}

window.CityManager = CityManager;

