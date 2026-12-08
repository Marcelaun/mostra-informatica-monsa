/**
 * 3D Environment & Interactive Ranch World
 * Rancho Esperança - Jogo de Cavalo 3D
 */

class RanchWorld {
    constructor(scene) {
        this.scene = scene;
        this.obstacles = [];
        this.collectibles = [];
        this.animatedObjects = [];
        this.colliders = []; // Caixas de colisão para cercas e construções
        this.materials = {};
        
        this.initMaterials();
        this.buildSkyAndLighting();
        this.buildTerrain();
        this.buildBarn();
        this.buildPaddockFences();
        this.buildObstacleCourse();
        this.buildWindmill();
        this.buildStreamAndBridge();
        this.buildVegetation();
        this.spawnCollectibles();
    }

    initMaterials() {
        this.materials.grass = new THREE.MeshStandardMaterial({
            color: 0x558b2f,
            roughness: 0.85,
            metalness: 0.05,
            flatShading: true
        });

        this.materials.arenaSand = new THREE.MeshStandardMaterial({
            color: 0xdfbe8c,
            roughness: 0.9,
            metalness: 0.0
        });

        this.materials.dirtPath = new THREE.MeshStandardMaterial({
            color: 0x8d6e63,
            roughness: 0.95,
            metalness: 0.0
        });

        this.materials.woodFence = new THREE.MeshStandardMaterial({
            color: 0x5d4037,
            roughness: 0.75,
            metalness: 0.05
        });

        this.materials.whiteFence = new THREE.MeshStandardMaterial({
            color: 0xeeeeee,
            roughness: 0.6,
            metalness: 0.1
        });

        this.materials.barnWood = new THREE.MeshStandardMaterial({
            color: 0xa32a2a, // Vermelho tradicional de celeiro
            roughness: 0.7
        });

        this.materials.barnTrim = new THREE.MeshStandardMaterial({
            color: 0xf5f5f5,
            roughness: 0.5
        });

        this.materials.roof = new THREE.MeshStandardMaterial({
            color: 0x3e2723,
            roughness: 0.8
        });

        this.materials.water = new THREE.MeshStandardMaterial({
            color: 0x29b6f6,
            roughness: 0.1,
            metalness: 0.6,
            transparent: true,
            opacity: 0.75
        });

        this.materials.foliage1 = new THREE.MeshStandardMaterial({
            color: 0x2e7d32,
            roughness: 0.8,
            flatShading: true
        });

        this.materials.foliage2 = new THREE.MeshStandardMaterial({
            color: 0x1b5e20,
            roughness: 0.8,
            flatShading: true
        });

        this.materials.trunk = new THREE.MeshStandardMaterial({
            color: 0x4e342e,
            roughness: 0.9
        });

        this.materials.hay = new THREE.MeshStandardMaterial({
            color: 0xe6c229,
            roughness: 0.9
        });

        this.materials.apple = new THREE.MeshStandardMaterial({
            color: 0xe63946,
            roughness: 0.3,
            metalness: 0.2
        });

        this.materials.goldenApple = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            roughness: 0.2,
            metalness: 0.8
        });

        this.materials.carrot = new THREE.MeshStandardMaterial({
            color: 0xf77f00,
            roughness: 0.4
        });
    }

    buildSkyAndLighting() {
        // Luz hemisférica (céu azul suave e terra quente)
        const hemiLight = new THREE.HemisphereLight(0xb1e1ff, 0x557a2b, 0.65);
        hemiLight.position.set(0, 100, 0);
        this.scene.add(hemiLight);

        // Sol Direcional com sombras nítidas
        const sun = new THREE.DirectionalLight(0xfffaed, 1.25);
        sun.position.set(80, 120, 60);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 2048;
        sun.shadow.mapSize.height = 2048;
        sun.shadow.camera.near = 10;
        sun.shadow.camera.far = 300;
        const d = 110;
        sun.shadow.camera.left = -d;
        sun.shadow.camera.right = d;
        sun.shadow.camera.top = d;
        sun.shadow.camera.bottom = -d;
        sun.shadow.bias = -0.0005;
        this.scene.add(sun);
        this.sun = sun;

        // Nuvenzinhas estilizadas flutuando
        const cloudsGroup = new THREE.Group();
        this.scene.add(cloudsGroup);
        const cloudMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.95,
            flatShading: true
        });

        for (let i = 0; i < 24; i++) {
            const cloud = new THREE.Group();
            const numPuffs = 4 + Math.floor(Math.random() * 4);
            for (let p = 0; p < numPuffs; p++) {
                const puff = new THREE.Mesh(
                    new THREE.DodecahedronGeometry(5 + Math.random() * 4, 1),
                    cloudMat
                );
                puff.position.set((p - numPuffs / 2) * 5 + Math.random() * 2, Math.random() * 2, Math.random() * 3);
                cloud.add(puff);
            }
            cloud.position.set(
                (Math.random() - 0.5) * 350,
                55 + Math.random() * 25,
                (Math.random() - 0.5) * 350
            );
            cloudsGroup.add(cloud);
        }
        this.animatedObjects.push({
            update: (delta) => {
                cloudsGroup.children.forEach(c => {
                    c.position.x += delta * 1.5;
                    if (c.position.x > 180) c.position.x = -180;
                });
            }
        });
    }

    buildTerrain() {
        // Terreno ondulado suave
        const terrainGeo = new THREE.PlaneGeometry(350, 350, 64, 64);
        terrainGeo.rotateX(-Math.PI / 2);

        const pos = terrainGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);

            // Deixar o paddock e estábulo planos no centro
            const distFromCenter = Math.hypot(x, z);
            if (distFromCenter < 35) {
                pos.setY(i, 0);
            } else {
                // Suaves colinas nos arredores
                const hill1 = Math.sin(x * 0.025) * Math.cos(z * 0.025) * 4.5;
                const hill2 = Math.sin(x * 0.05 + 1.2) * Math.cos(z * 0.04) * 2.0;
                // Colina mais alta para o moinho a nordeste (x: 60, z: -60)
                const windmillHillDist = Math.hypot(x - 70, z + 70);
                const windmillHill = Math.max(0, 10 - windmillHillDist * 0.25);

                pos.setY(i, Math.max(-0.5, hill1 + hill2 + windmillHill));
            }
        }
        terrainGeo.computeVertexNormals();

        const terrain = new THREE.Mesh(terrainGeo, this.materials.grass);
        terrain.receiveShadow = true;
        this.scene.add(terrain);
        this.terrain = terrain;

        // Pista de areia de treinamento no centro (Show Arena)
        const arenaGeo = new THREE.PlaneGeometry(55, 40, 16, 16);
        arenaGeo.rotateX(-Math.PI / 2);
        const arena = new THREE.Mesh(arenaGeo, this.materials.arenaSand);
        arena.position.set(0, 0.03, 10);
        arena.receiveShadow = true;
        this.scene.add(arena);

        // Caminhos de terra batida (Trilha do rancho)
        const pathGeo = new THREE.RingGeometry(38, 44, 32);
        pathGeo.rotateX(-Math.PI / 2);
        const trail = new THREE.Mesh(pathGeo, this.materials.dirtPath);
        trail.position.set(0, 0.02, 10);
        trail.receiveShadow = true;
        this.scene.add(trail);
    }

    buildBarn() {
        const barn = new THREE.Group();
        barn.position.set(0, 0, -25);
        this.scene.add(barn);

        // Estrutura principal do celeiro
        const mainGeo = new THREE.BoxGeometry(16, 7, 12);
        const main = new THREE.Mesh(mainGeo, this.materials.barnWood);
        main.position.y = 3.5;
        main.castShadow = true;
        main.receiveShadow = true;
        barn.add(main);

        // Telhado de duas águas rústico
        const roofGeo = new THREE.ConeGeometry(12, 4.5, 4);
        roofGeo.rotateY(Math.PI / 4);
        roofGeo.scale(1.05, 1, 0.7);
        const roof = new THREE.Mesh(roofGeo, this.materials.roof);
        roof.position.set(0, 8.5, 0);
        roof.castShadow = true;
        barn.add(roof);

        // Portão aberto de celeiro tradicional (X de madeira branca)
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(4.5, 4.8, 0.3), this.materials.barnTrim);
        doorFrame.position.set(0, 2.4, 6.05);
        barn.add(doorFrame);

        const doorOpening = new THREE.Mesh(new THREE.BoxGeometry(4.0, 4.5, 0.35), new THREE.MeshBasicMaterial({ color: 0x111111 }));
        doorOpening.position.set(0, 2.25, 6.06);
        barn.add(doorOpening);

        // Fardos de feno empilhados ao lado do celeiro
        const hayMat = this.materials.hay;
        for (let x = 0; x < 3; x++) {
            for (let y = 0; y < 2; y++) {
                const hay = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1.2), hayMat);
                hay.position.set(10 + x * 1.8, 0.5 + y * 1.0, 5 + Math.random() * 0.4);
                hay.rotation.y = (Math.random() - 0.5) * 0.3;
                hay.castShadow = true;
                hay.receiveShadow = true;
                barn.add(hay);
            }
        }

        // Bebedouro / Cocho de água para os cavalos
        const trough = new THREE.Mesh(new THREE.BoxGeometry(4, 1.2, 1.8), this.materials.woodFence);
        trough.position.set(-6, 0.6, 5);
        trough.castShadow = true;
        barn.add(trough);

        const troughWater = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 1.4), this.materials.water);
        troughWater.position.set(-6, 1.0, 5);
        barn.add(troughWater);

        // Caixa de colisão para não atravessar o celeiro
        this.colliders.push({
            minX: -9, maxX: 9, minZ: -32, maxZ: -19
        });
    }

    buildPaddockFences() {
        const fenceGroup = new THREE.Group();
        this.scene.add(fenceGroup);

        const postGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.4, 8);
        const railGeo = new THREE.BoxGeometry(3.2, 0.12, 0.08);

        const buildFenceLine = (start, end, gaps = []) => {
            const dist = start.distanceTo(end);
            const numSegments = Math.round(dist / 3.0);
            const dir = end.clone().sub(start).normalize();
            const angle = Math.atan2(dir.x, dir.z);

            for (let i = 0; i <= numSegments; i++) {
                const t = i / numSegments;
                const pos = start.clone().lerp(end, t);

                // Verificar se é portão/abertura
                const isGap = gaps.some(g => Math.abs(t - g) < 0.06);

                const post = new THREE.Mesh(postGeo, this.materials.whiteFence);
                post.position.set(pos.x, 0.7, pos.z);
                post.castShadow = true;
                fenceGroup.add(post);

                if (i < numSegments && !isGap) {
                    const midPos = pos.clone().add(dir.clone().multiplyScalar(dist / (numSegments * 2)));
                    // Trilho superior
                    const rail1 = new THREE.Mesh(railGeo, this.materials.whiteFence);
                    rail1.position.set(midPos.x, 1.1, midPos.z);
                    rail1.rotation.y = angle + Math.PI / 2;
                    rail1.castShadow = true;
                    fenceGroup.add(rail1);

                    // Trilho inferior
                    const rail2 = new THREE.Mesh(railGeo, this.materials.whiteFence);
                    rail2.position.set(midPos.x, 0.6, midPos.z);
                    rail2.rotation.y = angle + Math.PI / 2;
                    rail2.castShadow = true;
                    fenceGroup.add(rail2);
                }
            }
        };

        // Cerca do Paddock Principal (retângulo de 58x44 com aberturas para cavalgar)
        const w = 28;
        const d = 21;
        const center = new THREE.Vector3(0, 0, 10);

        buildFenceLine(new THREE.Vector3(-w, 0, center.z - d), new THREE.Vector3(w, 0, center.z - d), [0.5]); // Abertura para celeiro
        buildFenceLine(new THREE.Vector3(w, 0, center.z - d), new THREE.Vector3(w, 0, center.z + d));
        buildFenceLine(new THREE.Vector3(w, 0, center.z + d), new THREE.Vector3(-w, 0, center.z + d), [0.5]); // Abertura para pista
        buildFenceLine(new THREE.Vector3(-w, 0, center.z + d), new THREE.Vector3(-w, 0, center.z - d));
    }

    buildObstacleCourse() {
        // Pista de Hipismo com 6 obstáculos numerados de salto!
        const obstaclesConfig = [
            { pos: [0, 0, 18], rot: 0, type: 'crossbar', number: 1, title: 'Cruz de Madeira' },
            { pos: [14, 0, 10], rot: Math.PI / 4, type: 'triple', number: 2, title: 'Tríplice Colorida' },
            { pos: [16, 0, -2], rot: Math.PI / 2, type: 'wall', number: 3, title: 'Muro Clássico' },
            { pos: [-14, 0, -2], rot: -Math.PI / 2, type: 'water', number: 4, title: 'Fosso d\'Água' },
            { pos: [-16, 0, 12], rot: -Math.PI / 4, type: 'crossbar', number: 5, title: 'Vara Alta' },
            { pos: [0, 0, 2], rot: 0, type: 'triple', number: 6, title: 'Grande Final' }
        ];

        obstaclesConfig.forEach(cfg => {
            const group = new THREE.Group();
            group.position.set(...cfg.pos);
            group.rotation.y = cfg.rot;
            this.scene.add(group);

            const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
            const pL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.8, 0.35), postMat);
            pL.position.set(-2.8, 0.9, 0);
            pL.castShadow = true;
            const pR = pL.clone();
            pR.position.x = 2.8;
            group.add(pL, pR);

            // Bandeirolas de salto (branca à esquerda, vermelha à direita segundo as regras oficiais da FEI)
            const flagGeo = new THREE.ConeGeometry(0.18, 0.35, 4);
            const flagWhite = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
            flagWhite.position.set(-2.8, 1.95, 0);
            const flagRed = new THREE.Mesh(flagGeo, new THREE.MeshBasicMaterial({ color: 0xd90429 }));
            flagRed.position.set(2.8, 1.95, 0);
            group.add(flagWhite, flagRed);

            // Plaquinha com o número do obstáculo
            const numMat = new THREE.MeshBasicMaterial({ color: 0xffd166 });
            const numPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16), numMat);
            numPlate.position.set(-3.2, 0.8, 0);
            numPlate.rotation.z = Math.PI / 2;
            group.add(numPlate);

            // As varas que podem cair se esbarrar!
            let barMesh = null;
            if (cfg.type === 'crossbar') {
                const barGeo = new THREE.CylinderGeometry(0.08, 0.08, 5.4, 8);
                barGeo.rotateZ(Math.PI / 2);
                const barMat = new THREE.MeshStandardMaterial({ color: 0xef233c, roughness: 0.6 });
                barMesh = new THREE.Mesh(barGeo, barMat);
                barMesh.position.set(0, 1.1, 0);
                barMesh.castShadow = true;
                group.add(barMesh);

                const barMesh2 = barMesh.clone();
                barMesh2.position.y = 0.65;
                group.add(barMesh2);
            } else if (cfg.type === 'triple') {
                const barGeo = new THREE.CylinderGeometry(0.08, 0.08, 5.4, 8);
                barGeo.rotateZ(Math.PI / 2);
                const barMat = new THREE.MeshStandardMaterial({ color: 0x3a86ff, roughness: 0.6 });
                barMesh = new THREE.Mesh(barGeo, barMat);
                barMesh.position.set(0, 1.25, 0);
                barMesh.castShadow = true;
                group.add(barMesh);

                const bar2 = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: 0xffbe0b }));
                bar2.position.set(0, 0.85, 0.3);
                group.add(bar2);
            } else if (cfg.type === 'wall') {
                const wallGeo = new THREE.BoxGeometry(5.2, 1.1, 0.6);
                const wallMat = new THREE.MeshStandardMaterial({ color: 0xa8422b, roughness: 0.8 });
                barMesh = new THREE.Mesh(wallGeo, wallMat);
                barMesh.position.set(0, 0.55, 0);
                barMesh.castShadow = true;
                group.add(barMesh);
            } else if (cfg.type === 'water') {
                const ditch = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.08, 2.2), this.materials.water);
                ditch.position.set(0, 0.04, 0);
                group.add(ditch);

                const hedge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.9, 0.4), this.materials.foliage1);
                hedge.position.set(0, 0.45, -0.9);
                hedge.castShadow = true;
                group.add(hedge);
                barMesh = hedge;
            }

            this.obstacles.push({
                index: cfg.number,
                title: cfg.title,
                position: new THREE.Vector3(...cfg.pos),
                radius: 3.5,
                height: 1.2,
                group: group,
                barMesh: barMesh,
                cleared: false,
                knockedDown: false
            });
        });
    }

    buildWindmill() {
        // Moinho de Vento na Colina Nordeste
        const windmill = new THREE.Group();
        windmill.position.set(70, 8.5, -70);
        this.scene.add(windmill);

        // Corpo cilíndrico de alvenaria branca
        const towerGeo = new THREE.CylinderGeometry(3.5, 5.0, 14, 12);
        const towerMat = new THREE.MeshStandardMaterial({ color: 0xf4f1de, roughness: 0.85 });
        const tower = new THREE.Mesh(towerGeo, towerMat);
        tower.position.y = 7;
        tower.castShadow = true;
        tower.receiveShadow = true;
        windmill.add(tower);

        // Cúpula cônica
        const domeGeo = new THREE.ConeGeometry(4.2, 3.5, 12);
        const dome = new THREE.Mesh(domeGeo, this.materials.roof);
        dome.position.y = 15.5;
        dome.castShadow = true;
        windmill.add(dome);

        // Rotor e 4 pás giratórias
        const rotor = new THREE.Group();
        rotor.position.set(0, 14.5, 3.6);
        windmill.add(rotor);

        const sailMat = new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.7 });
        const canvasMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide });

        for (let i = 0; i < 4; i++) {
            const arm = new THREE.Group();
            arm.rotation.z = (i * Math.PI) / 2;

            const spar = new THREE.Mesh(new THREE.BoxGeometry(0.2, 7.5, 0.2), sailMat);
            spar.position.y = 4.2;
            arm.add(spar);

            const sail = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 6.2), canvasMat);
            sail.position.set(0.8, 4.4, 0.05);
            arm.add(sail);

            rotor.add(arm);
        }

        this.animatedObjects.push({
            update: (delta) => {
                rotor.rotation.z += delta * 0.8;
            }
        });
    }

    buildStreamAndBridge() {
        // Riacho curvado que corta a fazenda
        const streamGeo = new THREE.PlaneGeometry(16, 120, 8, 32);
        streamGeo.rotateX(-Math.PI / 2);
        const stream = new THREE.Mesh(streamGeo, this.materials.water);
        stream.position.set(-60, 0.08, 20);
        stream.receiveShadow = true;
        this.scene.add(stream);

        // Ponte de madeira sobre o riacho
        const bridge = new THREE.Group();
        bridge.position.set(-60, 0.35, 20);
        this.scene.add(bridge);

        const plankMat = new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.7 });
        for (let i = -7; i <= 7; i++) {
            const plank = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.2, 0.7), plankMat);
            plank.position.set(0, 0.15, i * 0.85);
            plank.castShadow = true;
            bridge.add(plank);
        }

        // Guarda-corpo da ponte
        const railGeo = new THREE.BoxGeometry(0.15, 0.8, 13);
        const railL = new THREE.Mesh(railGeo, this.materials.woodFence);
        railL.position.set(2.2, 0.6, 0);
        const railR = railL.clone();
        railR.position.x = -2.2;
        bridge.add(railL, railR);
    }

    buildVegetation() {
        const vegGroup = new THREE.Group();
        this.scene.add(vegGroup);

        const treeGeo1 = new THREE.ConeGeometry(3.5, 7, 7);
        const treeGeo2 = new THREE.DodecahedronGeometry(3.8, 1);
        const trunkGeo = new THREE.CylinderGeometry(0.4, 0.6, 3.5, 8);

        // Plantar árvores variadas ao redor das colinas e trilhas
        for (let i = 0; i < 55; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 42 + Math.random() * 95;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;

            const tree = new THREE.Group();
            tree.position.set(x, 0, z);

            const trunk = new THREE.Mesh(trunkGeo, this.materials.trunk);
            trunk.position.y = 1.75;
            trunk.castShadow = true;
            tree.add(trunk);

            const isPine = Math.random() > 0.45;
            if (isPine) {
                const leaves = new THREE.Mesh(treeGeo1, this.materials.foliage2);
                leaves.position.y = 5.8;
                leaves.castShadow = true;
                tree.add(leaves);

                const leaves2 = new THREE.Mesh(treeGeo1, this.materials.foliage1);
                leaves2.scale.set(0.75, 0.75, 0.75);
                leaves2.position.y = 8.0;
                tree.add(leaves2);
            } else {
                const leaves = new THREE.Mesh(treeGeo2, this.materials.foliage1);
                leaves.position.y = 4.8;
                leaves.castShadow = true;
                tree.add(leaves);
            }

            vegGroup.add(tree);
        }

        // Arbustos floridos e flores campestres
        const flowerMats = [
            new THREE.MeshBasicMaterial({ color: 0xffd166 }), // Amarelo
            new THREE.MeshBasicMaterial({ color: 0xef476f }), // Rosa / Vermelho
            new THREE.MeshBasicMaterial({ color: 0x06d6a0 })  // Verde claro
        ];
        const bushGeo = new THREE.DodecahedronGeometry(0.9, 1);

        for (let i = 0; i < 40; i++) {
            const x = (Math.random() - 0.5) * 110;
            const z = (Math.random() - 0.5) * 110;
            if (Math.hypot(x, z - 10) < 22) continue; // não colocar no meio da arena

            const bush = new THREE.Mesh(bushGeo, flowerMats[i % flowerMats.length]);
            bush.position.set(x, 0.45, z);
            bush.scale.set(1 + Math.random() * 0.5, 0.7 + Math.random() * 0.4, 1 + Math.random() * 0.5);
            vegGroup.add(bush);
        }
    }

    spawnCollectibles() {
        // Maçãs douradas e cenouras deliciosas espalhadas para coletar
        const items = [
            { pos: [0, 1.2, -12], type: 'apple', title: 'Maçã Vermelha do Pomar' },
            { pos: [28, 1.2, 10], type: 'carrot', title: 'Cenoura Silvestre' },
            { pos: [-28, 1.2, 10], type: 'apple', title: 'Maçã Fresca' },
            { pos: [70, 9.5, -60], type: 'goldenApple', title: 'Maçã Dourada do Moinho' },
            { pos: [-60, 1.5, 20], type: 'carrot', title: 'Cenoura da Ponte' },
            { pos: [45, 1.2, 45], type: 'apple', title: 'Maçã da Colina Sul' },
            { pos: [-45, 1.2, -45], type: 'goldenApple', title: 'Maçã Dourada Antiga' },
            { pos: [0, 1.2, 40], type: 'carrot', title: 'Cenoura da Estrada' },
            { pos: [55, 1.2, -20], type: 'apple', title: 'Maçã Suculenta' },
            { pos: [-50, 1.2, 35], type: 'carrot', title: 'Cenoura Crocante' }
        ];

        items.forEach((item, idx) => {
            const group = new THREE.Group();
            group.position.set(...item.pos);
            this.scene.add(group);

            let mesh;
            if (item.type === 'apple' || item.type === 'goldenApple') {
                const geo = new THREE.SphereGeometry(0.35, 10, 8);
                const mat = item.type === 'goldenApple' ? this.materials.goldenApple : this.materials.apple;
                mesh = new THREE.Mesh(geo, mat);

                // Cabinho da maçã
                const stem = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.03, 0.03, 0.2, 4),
                    this.materials.trunk
                );
                stem.position.y = 0.35;
                mesh.add(stem);
            } else {
                const geo = new THREE.ConeGeometry(0.2, 0.7, 8);
                geo.rotateX(Math.PI);
                mesh = new THREE.Mesh(geo, this.materials.carrot);

                // Folhas verdes da cenoura
                const top = new THREE.Mesh(
                    new THREE.ConeGeometry(0.15, 0.35, 4),
                    this.materials.foliage1
                );
                top.position.y = 0.45;
                mesh.add(top);
            }

            mesh.castShadow = true;
            group.add(mesh);

            // Anel de luz mágica sob o item
            const ringGeo = new THREE.RingGeometry(0.4, 0.55, 16);
            ringGeo.rotateX(-Math.PI / 2);
            const ringMat = new THREE.MeshBasicMaterial({
                color: item.type === 'goldenApple' ? 0xffd700 : 0x06d6a0,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.6
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.position.y = -0.8;
            group.add(ring);

            this.collectibles.push({
                id: idx,
                type: item.type,
                title: item.title,
                position: new THREE.Vector3(...item.pos),
                group: group,
                mesh: mesh,
                collected: false
            });
        });
    }

    getElevation(x, z) {
        const distFromCenter = Math.hypot(x, z);
        if (distFromCenter < 35) return 0;
        const hill1 = Math.sin(x * 0.025) * Math.cos(z * 0.025) * 4.5;
        const hill2 = Math.sin(x * 0.05 + 1.2) * Math.cos(z * 0.04) * 2.0;
        const windmillHillDist = Math.hypot(x - 70, z + 70);
        const windmillHill = Math.max(0, 10 - windmillHillDist * 0.25);
        return Math.max(-0.5, hill1 + hill2 + windmillHill);
    }

    update(delta) {
        // Atualizar moinho, nuvens, etc.
        this.animatedObjects.forEach(obj => obj.update(delta));

        // Rotação e flutuação suave dos itens coletáveis
        const t = performance.now() * 0.002;
        this.collectibles.forEach(c => {
            if (!c.collected) {
                c.mesh.rotation.y += delta * 1.8;
                c.mesh.position.y = Math.sin(t + c.id) * 0.15;
            }
        });
    }
}

