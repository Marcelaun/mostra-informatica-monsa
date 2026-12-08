// ============================================================================
// Free Fire 3D - World & Bermuda Island Generator
// Gera mapa 3D completo: terreno, casas, guaritas, galpões, árvores, drops e loot
// ============================================================================

class BermudaWorld {
    constructor(scene) {
        this.scene = scene;
        this.colliders = [];        // Caixas de colisão para física e balas
        this.lootItems = [];        // Itens no chão para pegar
        this.explosiveBarrels = []; // Barris explosivos
        this.airdrop = null;
        this.mapBounds = 110;       // Raio do mapa (-110 a +110)

        this.initTextures();
        this.buildTerrain();
        this.buildOcean();
        this.buildBermudaBuildings();
        this.buildProps();
        this.spawnAirdrop();
        this.spawnInitialLoot();
    }

    // Geração de texturas procedurais usando Canvas 2D HTML5
    initTextures() {
        this.textures = {
            grass: this.createNoiseTexture('#4a7c29', '#3b6520', '#568f30', 256),
            dirt: this.createNoiseTexture('#8d6e4a', '#735738', '#5b442b', 256),
            wall: this.createBrickTexture('#c2a278', '#a88860', 256),
            metal: this.createMetalTexture('#70757a', '#54585c', 128),
            wood: this.createWoodTexture('#8b5a2b', '#6d451e', 128),
            roof: this.createRoofTexture('#9e3a26', '#7e2a18', 128),
            gel: this.createGelTexture(256)
        };
    }

    createNoiseTexture(c1, c2, c3, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = c1;
        ctx.fillRect(0, 0, size, size);

        for (let i = 0; i < 2000; i++) {
            ctx.fillStyle = Math.random() > 0.5 ? c2 : c3;
            const x = Math.random() * size;
            const y = Math.random() * size;
            const s = 1 + Math.random() * 3;
            ctx.fillRect(x, y, s, s);
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    createBrickTexture(color1, color2, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#444';
        ctx.fillRect(0, 0, size, size);

        const rows = 16;
        const cols = 8;
        const h = size / rows;
        const w = size / cols;

        for (let r = 0; r < rows; r++) {
            const offset = (r % 2) * (w / 2);
            for (let c = -1; c <= cols; c++) {
                ctx.fillStyle = Math.random() > 0.3 ? color1 : color2;
                ctx.fillRect(c * w + offset + 1, r * h + 1, w - 2, h - 2);
            }
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    createMetalTexture(c1, c2, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = c1;
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < size; i += 6) {
            ctx.fillStyle = c2;
            ctx.fillRect(i, 0, 3, size);
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    createWoodTexture(c1, c2, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = c1;
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < size; i += 8) {
            ctx.fillStyle = c2;
            ctx.fillRect(0, i, size, 2);
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    createRoofTexture(c1, c2, size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = c1;
        ctx.fillRect(0, 0, size, size);
        for (let y = 0; y < size; y += 10) {
            ctx.fillStyle = c2;
            ctx.fillRect(0, y, size, 3);
        }
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }

    createGelTexture(size) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, '#55d6ff');
        grad.addColorStop(0.5, '#0099ff');
        grad.addColorStop(1, '#a6f3ff');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        for (let i = 0; i < 20; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * size, Math.random() * size);
            ctx.lineTo(Math.random() * size, Math.random() * size);
            ctx.stroke();
        }
        const tex = new THREE.CanvasTexture(canvas);
        return tex;
    }

    // Terreno principal da Ilha
    buildTerrain() {
        const size = 260;
        const geo = new THREE.PlaneGeometry(size, size, 40, 40);
        geo.rotateX(-Math.PI / 2);

        // Suave ondulação nas bordas e elevações
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const dist = Math.hypot(x, z);

            let y = 0;
            // Centro plano para combate equilibrado
            if (dist > 30) {
                y = Math.sin(x * 0.05) * Math.cos(z * 0.05) * 1.8;
            }
            // Beira de praia / encosta
            if (dist > 100) {
                y -= Math.pow((dist - 100) * 0.25, 1.4);
            }
            pos.setY(i, y);
        }
        geo.computeVertexNormals();

        const grassTex = this.textures.grass.clone();
        grassTex.repeat.set(30, 30);
        grassTex.needsUpdate = true;

        const mat = new THREE.MeshLambertMaterial({
            map: grassTex,
            roughness: 0.9
        });

        this.ground = new THREE.Mesh(geo, mat);
        this.ground.receiveShadow = true;
        this.ground.name = "Ground";
        this.scene.add(this.ground);

        // Piso plano base para detecção física de altura
        this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    }

    // Oceano ao redor de Bermuda
    buildOcean() {
        const oceanGeo = new THREE.PlaneGeometry(800, 800);
        oceanGeo.rotateX(-Math.PI / 2);
        const oceanMat = new THREE.MeshLambertMaterial({
            color: 0x1a73e8,
            transparent: true,
            opacity: 0.8
        });
        const ocean = new THREE.Mesh(oceanGeo, oceanMat);
        ocean.position.y = -2.5;
        this.scene.add(ocean);
        this.ocean = ocean;
    }

    // Registra colisor AABB na lista
    addCollider(boxMesh, isDestructible = false, meta = {}) {
        boxMesh.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(boxMesh);
        box.mesh = boxMesh;
        box.isDestructible = isDestructible;
        box.meta = meta;
        this.colliders.push(box);
        return box;
    }

    // Remove colisor (ex: quando um barril explode ou gel quebra)
    removeCollider(boxMesh) {
        const idx = this.colliders.findIndex(c => c.mesh === boxMesh);
        if (idx !== -1) {
            this.colliders.splice(idx, 1);
        }
        if (boxMesh.parent) {
            boxMesh.parent.remove(boxMesh);
        }
    }

    // Construções icônicas de Free Fire (Casarão de Bermuda, Guaritas, Galpões)
    buildBermudaBuildings() {
        // Casas de 2 andares estilo Pochinok / Peak
        this.createHouse(-45, 0, -35, 0);
        this.createHouse(50, 0, -40, Math.PI / 2);
        this.createHouse(-40, 0, 45, Math.PI / 4);
        this.createHouse(45, 0, 50, -Math.PI / 3);
        this.createHouse(0, 0, -65, 0);

        // Galpões industriais estilo Factory / Clock Tower
        this.createWarehouse(-10, 0, 30, 0);
        this.createWarehouse(25, 0, -15, Math.PI / 2);

        // Guaritas de Sniper (Watchtowers)
        this.createWatchtower(-70, 0, -10);
        this.createWatchtower(70, 0, 10);
        this.createWatchtower(0, 0, 75);
        this.createWatchtower(-15, 0, -80);
    }

    // Casa estilo Free Fire com interior acessível, portas e 2º andar
    createHouse(x, y, z, rotation) {
        const group = new THREE.Group();
        group.position.set(x, y, z);
        group.rotation.y = rotation;

        const wallMat = new THREE.MeshLambertMaterial({ map: this.textures.wall });
        const floorMat = new THREE.MeshLambertMaterial({ map: this.textures.wood });
        const roofMat = new THREE.MeshLambertMaterial({ map: this.textures.roof });

        // Dimensões da casa: 12m largura, 8m profundidade, 6.5m altura
        const W = 12, D = 8, H = 3.2;

        // Piso 1º andar
        const floor1 = new THREE.Mesh(new THREE.BoxGeometry(W, 0.3, D), floorMat);
        floor1.position.set(0, 0.15, 0);
        floor1.receiveShadow = true;
        group.add(floor1);
        this.addCollider(floor1);

        // Parede de Trás (Sólida)
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.4), wallMat);
        backWall.position.set(0, H / 2, -D / 2);
        backWall.castShadow = true;
        backWall.receiveShadow = true;
        group.add(backWall);
        this.addCollider(backWall);

        // Paredes Laterais
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, D), wallMat);
        leftWall.position.set(-W / 2, H / 2, 0);
        leftWall.castShadow = true;
        group.add(leftWall);
        this.addCollider(leftWall);

        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, D), wallMat);
        rightWall.position.set(W / 2, H / 2, 0);
        rightWall.castShadow = true;
        group.add(rightWall);
        this.addCollider(rightWall);

        // Parede da Frente com Porta Aberta Central
        const frontWallLeft = new THREE.Mesh(new THREE.BoxGeometry(4.5, H, 0.4), wallMat);
        frontWallLeft.position.set(-3.75, H / 2, D / 2);
        frontWallLeft.castShadow = true;
        group.add(frontWallLeft);
        this.addCollider(frontWallLeft);

        const frontWallRight = new THREE.Mesh(new THREE.BoxGeometry(4.5, H, 0.4), wallMat);
        frontWallRight.position.set(3.75, H / 2, D / 2);
        frontWallRight.castShadow = true;
        group.add(frontWallRight);
        this.addCollider(frontWallRight);

        // Viga sobre a porta
        const frontDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(3, 0.8, 0.4), wallMat);
        frontDoorHeader.position.set(0, H - 0.4, D / 2);
        group.add(frontDoorHeader);

        // Piso do 2º Andar com vão para escada
        const floor2 = new THREE.Mesh(new THREE.BoxGeometry(W - 2.5, 0.3, D), floorMat);
        floor2.position.set(1.25, H + 0.15, 0);
        floor2.receiveShadow = true;
        group.add(floor2);
        this.addCollider(floor2);

        // Escada interna para o 2º Andar
        const steps = 10;
        for (let s = 0; s < steps; s++) {
            const stepMesh = new THREE.Mesh(
                new THREE.BoxGeometry(2.2, H / steps, (D * 0.7) / steps),
                floorMat
            );
            stepMesh.position.set(-4.5, (s + 0.5) * (H / steps), -D * 0.3 + (s * (D * 0.7) / steps));
            group.add(stepMesh);
            this.addCollider(stepMesh);
        }

        // Parapeto / Paredes do 2º Andar
        const parapetMat = wallMat;
        const pBack = new THREE.Mesh(new THREE.BoxGeometry(W, 1.2, 0.3), parapetMat);
        pBack.position.set(0, H + 0.6, -D / 2);
        group.add(pBack);
        this.addCollider(pBack);

        const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, D), parapetMat);
        pLeft.position.set(-W / 2, H + 0.6, 0);
        group.add(pLeft);
        this.addCollider(pLeft);

        const pRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.2, D), parapetMat);
        pRight.position.set(W / 2, H + 0.6, 0);
        group.add(pRight);
        this.addCollider(pRight);

        // Telhado inclinado parcial clássico
        const roof = new THREE.Mesh(new THREE.ConeGeometry(W * 0.65, 2.5, 4), roofMat);
        roof.position.set(0, H + 2.4, 0);
        roof.rotation.y = Math.PI / 4;
        group.add(roof);

        this.scene.add(group);
    }

    // Galpão estilo Factory / Clock Tower
    createWarehouse(x, y, z, rotation) {
        const group = new THREE.Group();
        group.position.set(x, y, z);
        group.rotation.y = rotation;

        const metalMat = new THREE.MeshLambertMaterial({ map: this.textures.metal });
        const W = 18, D = 14, H = 5.5;

        // Piso de concreto
        const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), metalMat);
        floor.position.set(0, 0.1, 0);
        group.add(floor);
        this.addCollider(floor);

        // Parede de trás
        const back = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.4), metalMat);
        back.position.set(0, H / 2, -D / 2);
        group.add(back);
        this.addCollider(back);

        // Paredes laterais com abertura
        const left = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, D), metalMat);
        left.position.set(-W / 2, H / 2, 0);
        group.add(left);
        this.addCollider(left);

        const right = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, D), metalMat);
        right.position.set(W / 2, H / 2, 0);
        group.add(right);
        this.addCollider(right);

        // Telhado de duas águas de galpão
        const roof1 = new THREE.Mesh(new THREE.BoxGeometry(W / 2 + 1, 0.3, D + 1), metalMat);
        roof1.position.set(-W / 4, H + 1.2, 0);
        roof1.rotation.z = 0.22;
        group.add(roof1);

        const roof2 = new THREE.Mesh(new THREE.BoxGeometry(W / 2 + 1, 0.3, D + 1), metalMat);
        roof2.position.set(W / 4, H + 1.2, 0);
        roof2.rotation.z = -0.22;
        group.add(roof2);

        this.scene.add(group);
    }

    // Guarita de Bermuda (Sniper Watchtower)
    createWatchtower(x, y, z) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        const woodMat = new THREE.MeshLambertMaterial({ map: this.textures.wood });
        const roofMat = new THREE.MeshLambertMaterial({ map: this.textures.roof });

        const towerH = 4.5;
        const pSize = 4.0;

        // 4 Pilares de sustentação
        const pillarGeo = new THREE.CylinderGeometry(0.2, 0.25, towerH, 6);
        const offsets = [-pSize / 2 + 0.3, pSize / 2 - 0.3];
        for (let ox of offsets) {
            for (let oz of offsets) {
                const p = new THREE.Mesh(pillarGeo, woodMat);
                p.position.set(ox, towerH / 2, oz);
                group.add(p);
                this.addCollider(p);
            }
        }

        // Plataforma do topo
        const platform = new THREE.Mesh(new THREE.BoxGeometry(pSize, 0.3, pSize), woodMat);
        platform.position.set(0, towerH, 0);
        group.add(platform);
        this.addCollider(platform);

        // Muros de proteção (Parapeto com fresta para atirar!)
        const parapetH = 1.1;
        const sides = [
            { w: pSize, d: 0.2, px: 0, pz: -pSize / 2 },
            { w: 0.2, d: pSize, px: -pSize / 2, pz: 0 },
            { w: 0.2, d: pSize, px: pSize / 2, pz: 0 },
            { w: pSize * 0.6, d: 0.2, px: pSize * 0.2, pz: pSize / 2 } // abertura para escada
        ];
        sides.forEach(s => {
            const m = new THREE.Mesh(new THREE.BoxGeometry(s.w, parapetH, s.d), woodMat);
            m.position.set(s.px, towerH + parapetH / 2, s.pz);
            group.add(m);
            this.addCollider(m);
        });

        // Escada de madeira para subir na guarita
        const ladderSteps = 12;
        for (let l = 0; l < ladderSteps; l++) {
            const st = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.2), woodMat);
            st.position.set(-pSize * 0.25, l * (towerH / ladderSteps) + 0.3, pSize / 2 + 0.2 + (ladderSteps - l) * 0.18);
            group.add(st);
            this.addCollider(st);
        }

        // Teto da guarita
        const roof = new THREE.Mesh(new THREE.ConeGeometry(pSize * 0.8, 1.8, 4), roofMat);
        roof.position.set(0, towerH + 2.8, 0);
        roof.rotation.y = Math.PI / 4;
        group.add(roof);

        this.scene.add(group);
    }

    // Adiciona Árvores, Pedras, Moitas e Barris Explosivos
    buildProps() {
        // Árvores de Bermuda (Palmeiras e Pinheiros)
        for (let i = 0; i < 65; i++) {
            const x = (Math.random() - 0.5) * 190;
            const z = (Math.random() - 0.5) * 190;
            if (Math.hypot(x, z) < 18) continue; // deixa o centro mais limpo
            if (Math.random() > 0.4) {
                this.createPalmTree(x, 0, z);
            } else {
                this.createPineTree(x, 0, z);
            }
        }

        // Rochas / Pedras para Cover
        for (let i = 0; i < 40; i++) {
            const x = (Math.random() - 0.5) * 180;
            const z = (Math.random() - 0.5) * 180;
            this.createRock(x, 0, z);
        }

        // Moitas para emboscadas táticas
        for (let i = 0; i < 35; i++) {
            const x = (Math.random() - 0.5) * 180;
            const z = (Math.random() - 0.5) * 180;
            this.createBush(x, 0, z);
        }

        // Barris Explosivos Vermelhos (Explosive Barrels)
        const barrelCoords = [
            [-5, 0, 15], [12, 0, -20], [-25, 0, -10], [35, 0, 25],
            [-60, 0, 20], [60, 0, -30], [-10, 0, -45], [20, 0, 60]
        ];
        barrelCoords.forEach(pos => this.createExplosiveBarrel(pos[0], pos[1], pos[2]));

        // Caixotes Militares e Barreiras de Concreto
        for (let i = 0; i < 25; i++) {
            const x = (Math.random() - 0.5) * 160;
            const z = (Math.random() - 0.5) * 160;
            this.createMilitaryCrate(x, 0, z);
        }
    }

    createPalmTree(x, y, z) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x6e4b29 });
        const leavesMat = new THREE.MeshLambertMaterial({ color: 0x2e8b57 });

        // Tronco curvado
        const trunkGeo = new THREE.CylinderGeometry(0.35, 0.55, 6.5, 7);
        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 3.25;
        trunk.rotation.z = (Math.random() - 0.5) * 0.15;
        group.add(trunk);
        this.addCollider(trunk);

        // Folhas espalmadas
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const leaf = new THREE.Mesh(new THREE.ConeGeometry(1.2, 3.8, 4), leavesMat);
            leaf.position.set(Math.cos(angle) * 1.4, 6.2, Math.sin(angle) * 1.4);
            leaf.rotation.x = Math.PI / 3;
            leaf.rotation.y = angle;
            group.add(leaf);
        }

        this.scene.add(group);
    }

    createPineTree(x, y, z) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.4, 0.6, 3, 6),
            new THREE.MeshLambertMaterial({ color: 0x4a2e18 })
        );
        trunk.position.y = 1.5;
        group.add(trunk);
        this.addCollider(trunk);

        const leafMat = new THREE.MeshLambertMaterial({ color: 0x1e5e2e });
        const levels = [
            { r: 2.8, h: 3.0, y: 3.5 },
            { r: 2.1, h: 2.5, y: 5.2 },
            { r: 1.4, h: 2.0, y: 6.8 }
        ];
        levels.forEach(l => {
            const cone = new THREE.Mesh(new THREE.ConeGeometry(l.r, l.h, 6), leafMat);
            cone.position.y = l.y;
            group.add(cone);
        });

        this.scene.add(group);
    }

    createRock(x, y, z) {
        const scale = 1.0 + Math.random() * 1.8;
        const rockGeo = new THREE.DodecahedronGeometry(scale, 1);
        const rockMat = new THREE.MeshLambertMaterial({ color: 0x7a7a7a });
        const rock = new THREE.Mesh(rockGeo, rockMat);
        rock.position.set(x, scale * 0.7, z);
        rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        rock.scale.set(1.4, 0.8, 1.2);
        this.scene.add(rock);
        this.addCollider(rock);
    }

    createBush(x, y, z) {
        const bushGeo = new THREE.SphereGeometry(1.6, 7, 6);
        const bushMat = new THREE.MeshLambertMaterial({ color: 0x2d6e32, roughness: 0.9 });
        const bush = new THREE.Mesh(bushGeo, bushMat);
        bush.position.set(x, 1.0, z);
        bush.scale.set(1.2, 0.8, 1.2);
        this.scene.add(bush);
    }

    // Barril Vermelho Explosivo
    createExplosiveBarrel(x, y, z) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        const barrelGeo = new THREE.CylinderGeometry(0.7, 0.7, 1.8, 12);
        const barrelMat = new THREE.MeshLambertMaterial({ color: 0xd32f2f }); // Vermelho vivo
        const barrel = new THREE.Mesh(barrelGeo, barrelMat);
        barrel.position.y = 0.9;
        group.add(barrel);

        // Faixa de perigo amarela
        const stripeGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.35, 12);
        const stripeMat = new THREE.MeshLambertMaterial({ color: 0xffd600 });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.position.y = 0.9;
        group.add(stripe);

        this.scene.add(group);
        const col = this.addCollider(barrel, true, { type: 'barrel', group: group, hp: 60 });
        this.explosiveBarrels.push(col);
    }

    createMilitaryCrate(x, y, z) {
        const crateGeo = new THREE.BoxGeometry(1.8, 1.4, 1.8);
        const crateMat = new THREE.MeshLambertMaterial({ color: 0x556b2f }); // Verde militar
        const crate = new THREE.Mesh(crateGeo, crateMat);
        crate.position.set(x, 0.7, z);
        this.scene.add(crate);
        this.addCollider(crate);
    }

    // Airdrop clássico com Fumaça Amarela/Vermelha subindo até o céu
    spawnAirdrop() {
        const group = new THREE.Group();
        group.position.set(15, 0, 10);

        // Caixa vermelha e azul de airdrop
        const boxGeo = new THREE.BoxGeometry(2.4, 2.0, 2.4);
        const boxMat = new THREE.MeshLambertMaterial({ color: 0xb71c1c });
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.y = 1.0;
        group.add(box);

        // Lona azul superior
        const tarpGeo = new THREE.BoxGeometry(2.5, 0.4, 2.5);
        const tarpMat = new THREE.MeshLambertMaterial({ color: 0x0d47a1 });
        const tarp = new THREE.Mesh(tarpGeo, tarpMat);
        tarp.position.y = 2.1;
        group.add(tarp);

        // Feixe de fumaça amarela icônica subindo ao céu
        const smokeGeo = new THREE.CylinderGeometry(0.5, 1.8, 80, 8);
        const smokeMat = new THREE.MeshBasicMaterial({
            color: 0xffeb3b,
            transparent: true,
            opacity: 0.65
        });
        const smoke = new THREE.Mesh(smokeGeo, smokeMat);
        smoke.position.y = 40;
        group.add(smoke);

        this.scene.add(group);
        this.addCollider(box);
        this.airdrop = group;

        // Adiciona loot especial do Airdrop (AWM + Colete Nv3)
        this.spawnLootItem(15, 0.4, 12, 'gun_awm', 'AWM (Sniper)', 0xff0000);
        this.spawnLootItem(16, 0.4, 10, 'armor_3', 'Colete Nível 3', 0x00e5ff);
        this.spawnLootItem(14, 0.4, 10, 'ammo_sniper', 'Munição Sniper', 0xffd600);
        this.spawnLootItem(15, 0.4, 8, 'gloo', 'Parede de Gel (x3)', 0x29b6f6);
    }

    // Spawna itens espalhados pela ilha para o jogador e bots pegarem
    spawnInitialLoot() {
        const spots = [
            // Próximo a casas
            [-45, 0.3, -33, 'gun_ak47', 'AK-47', 0xff9800],
            [-42, 0.3, -35, 'ammo_ar', 'Munição AR', 0xffeb3b],
            [-40, 0.3, -30, 'medkit', 'Kit Médico', 0x4caf50],
            [-44, 0.3, -28, 'gloo', 'Granada de Gel', 0x00e5ff],

            // Galpões
            [-10, 0.3, 30, 'gun_mp40', 'MP40', 0xff5722],
            [-8, 0.3, 32, 'ammo_smg', 'Munição SMG', 0xffeb3b],
            [-12, 0.3, 28, 'medkit', 'Kit Médico', 0x4caf50],
            [-9, 0.3, 34, 'gloo', 'Granada de Gel', 0x00e5ff],

            // Casa 2
            [50, 0.3, -38, 'gun_shotgun', 'M1014 Doze', 0xe91e63],
            [52, 0.3, -40, 'ammo_sg', 'Cartuchos 12', 0xffeb3b],
            [48, 0.3, -42, 'armor_2', 'Colete Nível 2', 0x00e5ff],

            // Guaritas
            [-70, 4.8, -10, 'gun_awm', 'AWM Sniper', 0xf44336],
            [-70, 4.8, -9, 'ammo_sniper', 'Munição Sniper', 0xffeb3b],
            [70, 4.8, 10, 'gun_ak47', 'AK-47', 0xff9800],
            [0, 4.8, 75, 'medkit', 'Kit Médico', 0x4caf50],

            // Espalhados pelo mapa
            [0, 0.3, 0, 'gun_ak47', 'AK-47', 0xff9800],
            [3, 0.3, 2, 'ammo_ar', 'Munição AR (x60)', 0xffeb3b],
            [-3, 0.3, -2, 'gloo', 'Granada de Gel (x2)', 0x00e5ff],
            [20, 0.3, -10, 'gun_mp40', 'MP40', 0xff5722],
            [-30, 0.3, 15, 'medkit', 'Kit Médico', 0x4caf50],
            [35, 0.3, 40, 'gun_shotgun', 'M1014 Doze', 0xe91e63],
            [-20, 0.3, -50, 'armor_3', 'Colete Nível 3', 0x00e5ff]
        ];

        spots.forEach(s => {
            this.spawnLootItem(s[0], s[1], s[2], s[3], s[4], s[5]);
        });
    }

    // Criação de item 3D flutuante e giratório com feixe de luz
    spawnLootItem(x, y, z, id, name, colorHex) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        // Geometria representativa do item
        let itemMesh;
        if (id.startsWith('gun_')) {
            itemMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.8, 0.25, 0.15),
                new THREE.MeshLambertMaterial({ color: colorHex })
            );
        } else if (id.startsWith('ammo_')) {
            itemMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.35, 0.25, 0.35),
                new THREE.MeshLambertMaterial({ color: 0xffcc00 })
            );
        } else if (id === 'medkit') {
            itemMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.45, 0.35, 0.25),
                new THREE.MeshLambertMaterial({ color: 0x4caf50 })
            );
        } else if (id === 'gloo') {
            itemMesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.25, 8, 8),
                new THREE.MeshLambertMaterial({ color: 0x00d4ff })
            );
        } else {
            itemMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.3, 0.3, 0.2, 8),
                new THREE.MeshLambertMaterial({ color: colorHex })
            );
        }
        group.add(itemMesh);

        // Feixe vertical brilhante de loot
        const beamGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.0, 6);
        const beamMat = new THREE.MeshBasicMaterial({
            color: colorHex,
            transparent: true,
            opacity: 0.6
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 1.5;
        group.add(beam);

        this.scene.add(group);

        const lootData = {
            id: id,
            name: name,
            mesh: group,
            itemMesh: itemMesh,
            pos: new THREE.Vector3(x, y, z),
            startY: y,
            alive: true
        };

        this.lootItems.push(lootData);
        return lootData;
    }

    // Remove item após ser recolhido
    removeLoot(item) {
        item.alive = false;
        if (item.mesh.parent) {
            item.mesh.parent.remove(item.mesh);
        }
        const idx = this.lootItems.indexOf(item);
        if (idx !== -1) {
            this.lootItems.splice(idx, 1);
        }
    }

    // Instancia uma Parede de Gelo (Gloo Wall) clássica de Free Fire
    spawnGlooWall(position, angleY) {
        const group = new THREE.Group();
        group.position.copy(position);
        group.rotation.y = angleY;

        // Parede de gelo curva com 3 seções inclinadas
        const gelMat = new THREE.MeshLambertMaterial({
            color: 0x76d7ea,
            map: this.textures.gel,
            transparent: true,
            opacity: 0.88,
            roughness: 0.1
        });

        const centerWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.35), gelMat);
        centerWall.position.y = 1.2;
        group.add(centerWall);

        const leftWing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.35), gelMat);
        leftWing.position.set(-1.7, 1.2, 0.4);
        leftWing.rotation.y = 0.45;
        group.add(leftWing);

        const rightWing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.35), gelMat);
        rightWing.position.set(1.7, 1.2, 0.4);
        rightWing.rotation.y = -0.45;
        group.add(rightWing);

        this.scene.add(group);

        // Adiciona colisor com 500 de vida (destrutível)
        const colliderBox = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.4, 1.2), new THREE.MeshBasicMaterial({ visible: false }));
        colliderBox.position.y = 1.2;
        group.add(colliderBox);

        const col = this.addCollider(colliderBox, true, {
            type: 'gloo_wall',
            group: group,
            hp: 500,
            maxHp: 500
        });

        // Som de colocação
        if (window.soundManager) window.soundManager.playGlooWall();

        return col;
    }

    // Atualização dos loops visuais do mapa (loot flutuando, airdrop fumegando)
    update(delta, time) {
        // Rotação e flutuação suave dos loots
        for (let i = 0; i < this.lootItems.length; i++) {
            const item = this.lootItems[i];
            if (!item.alive) continue;
            item.mesh.rotation.y += delta * 1.5;
            item.itemMesh.position.y = Math.sin(time * 3 + i) * 0.12;
        }
    }
}

