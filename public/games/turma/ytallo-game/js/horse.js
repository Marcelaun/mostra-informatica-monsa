/**
 * Procedural 3D Horse Model & Animation Engine
 * Rancho Esperança - Jogo de Cavalo 3D
 */

class HorseModel {
    constructor() {
        this.group = new THREE.Group();
        this.materials = {};
        this.bones = {};
        this.dirtMeshes = [];
        this.reins = null;
        
        // Parâmetros de animação
        this.animTime = 0;
        this.gaitTime = 0;
        this.currentGait = 'idle'; // idle, walk, trot, gallop, jump
        this.gaitSpeed = 0;
        this.headTurn = 0;
        this.earTwitchTimer = 0;
        this.tailSwishTimer = 0;
        this.jumpProgress = 0; // 0 to 1
        this.isJumping = false;
        this.dirtLevel = 0.5; // 0 (limpo) a 1 (muito sujo)

        // Configuração de pelagens
        this.coatPresets = {
            alazao: {
                name: "Alazão Nobre",
                body: 0x8a3816,
                secondary: 0x54210a,
                muzzle: 0x3d1706,
                mane: 0x3d1706,
                hoof: 0x222222,
                sheen: 0.25
            },
            baio: {
                name: "Baio Dourado",
                body: 0xd4a04d,
                secondary: 0xb8812c,
                muzzle: 0x4a3212,
                mane: 0xf5eedc,
                hoof: 0x2b251e,
                sheen: 0.35
            },
            negro: {
                name: "Negro Carvão",
                body: 0x18181a,
                secondary: 0x111112,
                muzzle: 0x111111,
                mane: 0x0a0a0b,
                hoof: 0x111111,
                sheen: 0.5
            },
            tordilho: {
                name: "Tordilho Prateado",
                body: 0xdcdfe3,
                secondary: 0xb3b8be,
                muzzle: 0x6e7278,
                mane: 0xf5f7fa,
                hoof: 0x3d3f42,
                sheen: 0.3
            },
            malhado: {
                name: "Pampa / Malhado",
                body: 0x7c3f1d,
                secondary: 0xffffff,
                muzzle: 0x4a220d,
                mane: 0x2b1509,
                hoof: 0x2d2d2d,
                sheen: 0.25,
                isPaint: true
            }
        };

        this.saddlePresets = {
            couro: { name: "Couro Tradicional", saddle: 0x5c2c16, blanket: 0x8b2500 },
            nobre: { name: "Nobreza Azul", saddle: 0x1f2421, blanket: 0x19456b },
            esmeralda: { name: "Pampa Esmeralda", saddle: 0x3e2723, blanket: 0x2d6a4f },
            ouro: { name: "Cavaleiro Real", saddle: 0x1a1a1a, blanket: 0xc69214 }
        };

        this.currentCoat = 'alazao';
        this.currentSaddleTheme = 'couro';
        this.hasSaddle = true;

        this.initMaterials();
        this.buildHorse();
        this.setCoat('alazao');
        this.setSaddle('couro');
    }

    initMaterials() {
        this.materials.body = new THREE.MeshStandardMaterial({
            color: 0x8a3816,
            roughness: 0.55,
            metalness: 0.08,
            flatShading: false
        });

        this.materials.underbelly = new THREE.MeshStandardMaterial({
            color: 0x722c10,
            roughness: 0.6,
            metalness: 0.05
        });

        this.materials.muzzle = new THREE.MeshStandardMaterial({
            color: 0x3d1706,
            roughness: 0.7,
            metalness: 0.02
        });

        this.materials.eye = new THREE.MeshStandardMaterial({
            color: 0x050505,
            roughness: 0.1,
            metalness: 0.8
        });

        this.materials.eyeWhite = new THREE.MeshBasicMaterial({
            color: 0xffffff
        });

        this.materials.mane = new THREE.MeshStandardMaterial({
            color: 0x3d1706,
            roughness: 0.75,
            metalness: 0.05
        });

        this.materials.hoof = new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.4,
            metalness: 0.25
        });

        this.materials.horseshoe = new THREE.MeshStandardMaterial({
            color: 0x888888,
            roughness: 0.3,
            metalness: 0.75
        });

        this.materials.saddle = new THREE.MeshStandardMaterial({
            color: 0x5c2c16,
            roughness: 0.45,
            metalness: 0.15
        });

        this.materials.blanket = new THREE.MeshStandardMaterial({
            color: 0x8b2500,
            roughness: 0.8,
            metalness: 0.0
        });

        this.materials.bridle = new THREE.MeshStandardMaterial({
            color: 0x2b1509,
            roughness: 0.4,
            metalness: 0.2
        });

        this.materials.metal = new THREE.MeshStandardMaterial({
            color: 0xd4af37, // latão dourado
            roughness: 0.2,
            metalness: 0.85
        });

        this.materials.dirt = new THREE.MeshStandardMaterial({
            color: 0x4a3219,
            roughness: 0.95,
            metalness: 0.0,
            transparent: true,
            opacity: 0.75
        });
    }

    buildHorse() {
        // Ponto central de rotação e movimento do cavalo
        const root = new THREE.Group();
        this.group.add(root);
        this.bones.root = root;

        // Torso / Corpo do cavalo (Barrica e Cernelha)
        const torso = new THREE.Group();
        torso.position.y = 1.35;
        root.add(torso);
        this.bones.torso = torso;

        // Caixa torácica principal (peito musculoso)
        const chestGeo = new THREE.CylinderGeometry(0.42, 0.48, 1.0, 16);
        chestGeo.rotateZ(Math.PI / 2);
        chestGeo.scale(1.15, 0.9, 0.95);
        const chest = new THREE.Mesh(chestGeo, this.materials.body);
        chest.castShadow = true;
        chest.receiveShadow = true;
        chest.position.set(0, 0, 0.25);
        torso.add(chest);
        this.bones.chest = chest;

        // Croup / Garupa traseira (arredondada e forte)
        const rumpGeo = new THREE.SphereGeometry(0.48, 16, 14);
        rumpGeo.scale(0.85, 0.95, 1.05);
        const rump = new THREE.Mesh(rumpGeo, this.materials.body);
        rump.castShadow = true;
        rump.receiveShadow = true;
        rump.position.set(0, 0.02, -0.45);
        torso.add(rump);
        this.bones.rump = rump;

        // Cernelha (withers)
        const withersGeo = new THREE.ConeGeometry(0.2, 0.35, 8);
        withersGeo.scale(0.8, 1, 1.4);
        const withers = new THREE.Mesh(withersGeo, this.materials.body);
        withers.position.set(0, 0.42, 0.5);
        withers.rotation.x = -0.3;
        torso.add(withers);

        // --- PESCOÇO E CABEÇA ---
        const neckPivot = new THREE.Group();
        neckPivot.position.set(0, 0.25, 0.65);
        torso.add(neckPivot);
        this.bones.neckPivot = neckPivot;

        // Pescoço arqueado
        const neckGeo = new THREE.CylinderGeometry(0.22, 0.36, 0.95, 12);
        neckGeo.scale(0.65, 1, 1.15);
        const neck = new THREE.Mesh(neckGeo, this.materials.body);
        neck.castShadow = true;
        neck.receiveShadow = true;
        neck.position.set(0, 0.4, 0.2);
        neck.rotation.x = Math.PI / 4.2;
        neckPivot.add(neck);
        this.bones.neck = neck;

        // Crina no pescoço
        const maneGeo = new THREE.BoxGeometry(0.08, 0.9, 0.2);
        const mane = new THREE.Mesh(maneGeo, this.materials.mane);
        mane.position.set(0, 0.42, 0.32);
        mane.rotation.x = Math.PI / 4.2;
        neckPivot.add(mane);

        // Articulação da cabeça
        const headPivot = new THREE.Group();
        headPivot.position.set(0, 0.8, 0.52);
        neckPivot.add(headPivot);
        this.bones.headPivot = headPivot;

        // Crânio do cavalo
        const headGeo = new THREE.BoxGeometry(0.3, 0.32, 0.4);
        const head = new THREE.Mesh(headGeo, this.materials.body);
        head.castShadow = true;
        headPivot.add(head);

        // Focinho alongado
        const muzzleGeo = new THREE.ConeGeometry(0.22, 0.45, 10);
        muzzleGeo.scale(0.65, 1, 0.9);
        const muzzle = new THREE.Mesh(muzzleGeo, this.materials.muzzle);
        muzzle.castShadow = true;
        muzzle.position.set(0, -0.15, 0.32);
        muzzle.rotation.x = -Math.PI / 3;
        headPivot.add(muzzle);

        // Narinas
        const nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), this.materials.muzzle);
        nostrilL.position.set(0.09, -0.28, 0.48);
        const nostrilR = nostrilL.clone();
        nostrilR.position.x = -0.09;
        headPivot.add(nostrilL, nostrilR);

        // Olhos expressivos com brilho de vida
        const eyeGeo = new THREE.SphereGeometry(0.055, 12, 10);
        const eyeL = new THREE.Mesh(eyeGeo, this.materials.eye);
        eyeL.position.set(0.16, 0.05, 0.08);
        const eyeR = eyeL.clone();
        eyeR.position.x = -0.16;
        headPivot.add(eyeL, eyeR);

        const glintGeo = new THREE.SphereGeometry(0.016, 6, 6);
        const glintL = new THREE.Mesh(glintGeo, this.materials.eyeWhite);
        glintL.position.set(0.18, 0.07, 0.1);
        const glintR = glintL.clone();
        glintR.position.x = -0.18;
        headPivot.add(glintL, glintR);

        // Orelhas articuladas (podem girar expressivamente)
        const earGeo = new THREE.ConeGeometry(0.07, 0.24, 6);
        earGeo.scale(0.4, 1, 0.8);

        const earPivotL = new THREE.Group();
        earPivotL.position.set(0.1, 0.2, -0.05);
        const earMeshL = new THREE.Mesh(earGeo, this.materials.body);
        earMeshL.position.y = 0.1;
        earPivotL.add(earMeshL);
        headPivot.add(earPivotL);
        this.bones.earL = earPivotL;

        const earPivotR = new THREE.Group();
        earPivotR.position.set(-0.1, 0.2, -0.05);
        const earMeshR = new THREE.Mesh(earGeo, this.materials.body);
        earMeshR.position.y = 0.1;
        earPivotR.add(earMeshR);
        headPivot.add(earPivotR);
        this.bones.earR = earPivotR;

        // Topete / Franja de crina na cabeça
        const forelockGeo = new THREE.ConeGeometry(0.08, 0.28, 6);
        forelockGeo.rotation.x = -0.4;
        const forelock = new THREE.Mesh(forelockGeo, this.materials.mane);
        forelock.position.set(0, 0.2, 0.12);
        headPivot.add(forelock);

        // --- CAUDA ARTICULADA (3 SEGMENTOS COM FÍSICA SUAVE) ---
        const tailRoot = new THREE.Group();
        tailRoot.position.set(0, 0.25, -0.85);
        torso.add(tailRoot);
        this.bones.tailRoot = tailRoot;

        const tailGeo1 = new THREE.CylinderGeometry(0.07, 0.11, 0.35, 8);
        const tailSeg1 = new THREE.Mesh(tailGeo1, this.materials.mane);
        tailSeg1.position.set(0, -0.15, -0.08);
        tailSeg1.rotation.x = -0.4;
        tailRoot.add(tailSeg1);

        const tailJoint2 = new THREE.Group();
        tailJoint2.position.set(0, -0.3, -0.15);
        tailRoot.add(tailJoint2);
        this.bones.tailJoint2 = tailJoint2;

        const tailGeo2 = new THREE.CylinderGeometry(0.11, 0.14, 0.45, 8);
        const tailSeg2 = new THREE.Mesh(tailGeo2, this.materials.mane);
        tailSeg2.position.set(0, -0.2, 0);
        tailJoint2.add(tailSeg2);

        const tailJoint3 = new THREE.Group();
        tailJoint3.position.set(0, -0.4, 0);
        tailJoint2.add(tailJoint3);
        this.bones.tailJoint3 = tailJoint3;

        const tailGeo3 = new THREE.ConeGeometry(0.14, 0.45, 8);
        const tailSeg3 = new THREE.Mesh(tailGeo3, this.materials.mane);
        tailSeg3.position.set(0, -0.2, 0);
        tailJoint3.add(tailSeg3);

        // --- PERNAS (4 ARTICULAÇÕES INDEPENDENTES) ---
        this.bones.legs = {};
        
        // Função auxiliar para construir pata dianteira
        const buildFrontLeg = (side) => {
            const xSign = side === 'L' ? 1 : -1;
            const shoulder = new THREE.Group();
            shoulder.position.set(xSign * 0.28, -0.1, 0.45);
            torso.add(shoulder);

            // Braço superior
            const upperGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.5, 8);
            const upper = new THREE.Mesh(upperGeo, this.materials.body);
            upper.castShadow = true;
            upper.position.set(0, -0.22, 0);
            shoulder.add(upper);

            // Joelho / Canela
            const knee = new THREE.Group();
            knee.position.set(0, -0.45, 0);
            shoulder.add(knee);

            const lowerGeo = new THREE.CylinderGeometry(0.08, 0.065, 0.52, 8);
            const lower = new THREE.Mesh(lowerGeo, this.materials.body);
            lower.castShadow = true;
            lower.position.set(0, -0.24, 0);
            knee.add(lower);

            // Boleto e Casco
            const hoofGroup = new THREE.Group();
            hoofGroup.position.set(0, -0.48, 0);
            knee.add(hoofGroup);

            const hoofGeo = new THREE.CylinderGeometry(0.07, 0.095, 0.16, 12);
            const hoof = new THREE.Mesh(hoofGeo, this.materials.hoof);
            hoof.castShadow = true;
            hoof.position.set(0, -0.06, 0.02);
            hoofGroup.add(hoof);

            const shoeGeo = new THREE.TorusGeometry(0.09, 0.015, 6, 12, Math.PI * 1.5);
            shoeGeo.rotateX(Math.PI / 2);
            const shoe = new THREE.Mesh(shoeGeo, this.materials.horseshoe);
            shoe.position.set(0, -0.13, 0.02);
            hoofGroup.add(shoe);

            return { shoulder, knee, hoof: hoofGroup };
        };

        // Função auxiliar para construir pata traseira
        const buildHindLeg = (side) => {
            const xSign = side === 'L' ? 1 : -1;
            const hip = new THREE.Group();
            hip.position.set(xSign * 0.28, -0.05, -0.45);
            torso.add(hip);

            // Coxa larga e forte
            const thighGeo = new THREE.CylinderGeometry(0.18, 0.11, 0.55, 10);
            thighGeo.scale(0.85, 1, 1.25);
            const thigh = new THREE.Mesh(thighGeo, this.materials.body);
            thigh.castShadow = true;
            thigh.position.set(0, -0.24, 0);
            hip.add(thigh);

            // Jarrete (Hock - articulação angular marcante do cavalo)
            const hock = new THREE.Group();
            hock.position.set(0, -0.5, 0);
            hip.add(hock);

            const lowerGeo = new THREE.CylinderGeometry(0.09, 0.065, 0.52, 8);
            const lower = new THREE.Mesh(lowerGeo, this.materials.body);
            lower.castShadow = true;
            lower.position.set(0, -0.24, 0);
            hock.add(lower);

            // Casco traseiro
            const hoofGroup = new THREE.Group();
            hoofGroup.position.set(0, -0.48, 0);
            hock.add(hoofGroup);

            const hoofGeo = new THREE.CylinderGeometry(0.068, 0.092, 0.16, 12);
            const hoof = new THREE.Mesh(hoofGeo, this.materials.hoof);
            hoof.castShadow = true;
            hoof.position.set(0, -0.06, 0.02);
            hoofGroup.add(hoof);

            const shoeGeo = new THREE.TorusGeometry(0.088, 0.015, 6, 12, Math.PI * 1.5);
            shoeGeo.rotateX(Math.PI / 2);
            const shoe = new THREE.Mesh(shoeGeo, this.materials.horseshoe);
            shoe.position.set(0, -0.13, 0.02);
            hoofGroup.add(shoe);

            return { hip, hock, hoof: hoofGroup };
        };

        this.bones.legs.FL = buildFrontLeg('L');
        this.bones.legs.FR = buildFrontLeg('R');
        this.bones.legs.BL = buildHindLeg('L');
        this.bones.legs.BR = buildHindLeg('R');

        // --- MANCHAS DE SUJEIRA / LAMA REMOVÍVEIS ---
        this.buildDirtSpots(torso);

        // --- ARREIOS: SELA, MANTA E ESTRIBOS ---
        this.buildSaddleAndBridle(torso, headPivot);
    }

    buildDirtSpots(parent) {
        // Criar placas de lama realistas na garupa e flanco do cavalo
        const spotPositions = [
            { pos: [0.38, 0.08, -0.3], scale: [0.3, 0.25, 0.1] },
            { pos: [-0.4, -0.05, 0.1], scale: [0.25, 0.35, 0.1] },
            { pos: [0.35, -0.15, 0.25], scale: [0.28, 0.2, 0.1] },
            { pos: [0.0, 0.25, -0.5], scale: [0.35, 0.25, 0.1] },
            { pos: [-0.32, 0.15, -0.35], scale: [0.25, 0.25, 0.1] }
        ];

        spotPositions.forEach(data => {
            const geo = new THREE.SphereGeometry(0.18, 8, 6);
            geo.scale(...data.scale);
            const mesh = new THREE.Mesh(geo, this.materials.dirt);
            mesh.position.set(...data.pos);
            parent.add(mesh);
            this.dirtMeshes.push(mesh);
        });
    }

    buildSaddleAndBridle(torso, headPivot) {
        const saddleGroup = new THREE.Group();
        saddleGroup.position.set(0, 0.35, 0.05);
        torso.add(saddleGroup);
        this.bones.saddleGroup = saddleGroup;

        // Manta / Baixeiro acolchoado
        const blanketGeo = new THREE.BoxGeometry(0.85, 0.08, 0.85);
        blanketGeo.scale(1, 0.5, 1);
        const blanket = new THREE.Mesh(blanketGeo, this.materials.blanket);
        blanket.position.set(0, 0.04, 0);
        saddleGroup.add(blanket);
        this.bones.blanket = blanket;

        // Assento da sela em couro
        const seatGeo = new THREE.BoxGeometry(0.55, 0.18, 0.58);
        const seat = new THREE.Mesh(seatGeo, this.materials.saddle);
        seat.castShadow = true;
        seat.position.set(0, 0.12, 0);
        saddleGroup.add(seat);
        this.bones.seat = seat;

        // Cabeçote / Pito da sela dianteiro
        const pommelGeo = new THREE.ConeGeometry(0.08, 0.16, 8);
        const pommel = new THREE.Mesh(pommelGeo, this.materials.saddle);
        pommel.position.set(0, 0.25, 0.25);
        saddleGroup.add(pommel);

        // Cantilho / Encosto traseiro
        const cantleGeo = new THREE.BoxGeometry(0.48, 0.18, 0.1);
        const cantle = new THREE.Mesh(cantleGeo, this.materials.saddle);
        cantle.position.set(0, 0.22, -0.26);
        cantle.rotation.x = -0.3;
        saddleGroup.add(cantle);

        // Estribos laterais com correias
        const makeStirrup = (side) => {
            const xSign = side === 'L' ? 1 : -1;
            const strapGeo = new THREE.BoxGeometry(0.03, 0.55, 0.06);
            const strap = new THREE.Mesh(strapGeo, this.materials.saddle);
            strap.position.set(xSign * 0.44, -0.22, 0.05);

            const ironGeo = new THREE.TorusGeometry(0.08, 0.015, 6, 12, Math.PI);
            ironGeo.rotateZ(Math.PI);
            const iron = new THREE.Mesh(ironGeo, this.materials.metal);
            iron.position.set(xSign * 0.44, -0.5, 0.05);

            saddleGroup.add(strap, iron);
        };
        makeStirrup('L');
        makeStirrup('R');

        // Barrigueira (cinta de couro embaixo do cavalo)
        const girthGeo = new THREE.TorusGeometry(0.46, 0.03, 6, 16, Math.PI);
        girthGeo.rotateX(Math.PI / 2);
        const girth = new THREE.Mesh(girthGeo, this.materials.saddle);
        girth.position.set(0, -0.15, 0.1);
        saddleGroup.add(girth);

        // --- CABEÇADA E RÉDEAS ---
        const bridleGroup = new THREE.Group();
        headPivot.add(bridleGroup);
        this.bones.bridleGroup = bridleGroup;

        // Fita testeira e focinheira
        const browbandGeo = new THREE.BoxGeometry(0.33, 0.035, 0.06);
        const browband = new THREE.Mesh(browbandGeo, this.materials.bridle);
        browband.position.set(0, 0.12, 0.08);
        bridleGroup.add(browband);

        const nosebandGeo = new THREE.BoxGeometry(0.24, 0.035, 0.28);
        const noseband = new THREE.Mesh(nosebandGeo, this.materials.bridle);
        noseband.position.set(0, -0.14, 0.28);
        bridleGroup.add(noseband);

        // Bocal / Argolas metálicas do freio
        const bitRingL = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 12), this.materials.metal);
        bitRingL.position.set(0.14, -0.2, 0.28);
        bitRingL.rotation.y = Math.PI / 2;
        const bitRingR = bitRingL.clone();
        bitRingR.position.x = -0.14;
        bridleGroup.add(bitRingL, bitRingR);

        // Rédeas dinâmicas (linha curva que vai da boca até a sela)
        this.buildReins(bitRingL, bitRingR, saddleGroup);
    }

    buildReins(ringL, ringR, saddle) {
        // Criar rédeas que conectam o freio ao selim/mãos do cavaleiro
        const reinMat = new THREE.MeshStandardMaterial({
            color: 0x3d2010,
            roughness: 0.6
        });

        const pointsL = [
            new THREE.Vector3(0.14, 1.85, 1.1),
            new THREE.Vector3(0.25, 1.6, 0.6),
            new THREE.Vector3(0.18, 1.65, 0.15)
        ];
        const curveL = new THREE.CatmullRomCurve3(pointsL);
        const reinGeoL = new THREE.TubeGeometry(curveL, 12, 0.018, 6, false);
        const reinMeshL = new THREE.Mesh(reinGeoL, reinMat);
        this.group.add(reinMeshL);

        const pointsR = [
            new THREE.Vector3(-0.14, 1.85, 1.1),
            new THREE.Vector3(-0.25, 1.6, 0.6),
            new THREE.Vector3(-0.18, 1.65, 0.15)
        ];
        const curveR = new THREE.CatmullRomCurve3(pointsR);
        const reinGeoR = new THREE.TubeGeometry(curveR, 12, 0.018, 6, false);
        const reinMeshR = new THREE.Mesh(reinGeoR, reinMat);
        this.group.add(reinMeshR);

        this.reins = { left: reinMeshL, right: reinMeshR };
    }

    setCoat(presetKey) {
        const p = this.coatPresets[presetKey];
        if (!p) return;
        this.currentCoat = presetKey;
        this.materials.body.color.setHex(p.body);
        this.materials.underbelly.color.setHex(p.secondary);
        this.materials.muzzle.color.setHex(p.muzzle);
        this.materials.mane.color.setHex(p.mane);
        this.materials.hoof.color.setHex(p.hoof);
        this.materials.body.roughness = 0.6 - p.sheen;
    }

    setSaddle(themeKey) {
        const s = this.saddlePresets[themeKey];
        if (!s) return;
        this.currentSaddleTheme = themeKey;
        this.materials.saddle.color.setHex(s.saddle);
        this.materials.blanket.color.setHex(s.blanket);
    }

    toggleSaddle(visible) {
        this.hasSaddle = visible;
        if (this.bones.saddleGroup) {
            this.bones.saddleGroup.visible = visible;
        }
    }

    setDirtLevel(level) {
        this.dirtLevel = Math.max(0, Math.min(1, level));
        this.dirtMeshes.forEach((mesh, idx) => {
            // Conforme limpa, as manchas vão sumindo gradualmente
            const threshold = idx / this.dirtMeshes.length;
            mesh.visible = this.dirtLevel > threshold;
            mesh.scale.setScalar(Math.min(1, this.dirtLevel * 1.5));
        });
    }

    cleanSpotNear(worldPos, radius = 0.8) {
        let cleanedSomething = false;
        this.dirtMeshes.forEach(mesh => {
            if (mesh.visible) {
                const spotWorldPos = new THREE.Vector3();
                mesh.getWorldPosition(spotWorldPos);
                if (spotWorldPos.distanceTo(worldPos) < radius) {
                    mesh.visible = false;
                    cleanedSomething = true;
                }
            }
        });
        if (cleanedSomething) {
            const activeSpots = this.dirtMeshes.filter(m => m.visible).length;
            this.dirtLevel = activeSpots / this.dirtMeshes.length;
        }
        return cleanedSomething;
    }

    /**
     * Sistema de animação procedural física do cavalo
     * @param {number} delta Tempo decorrido em segundos
     * @param {number} speed Velocidade atual (0 a 14)
     * @param {string} gait 'idle', 'walk', 'trot', 'gallop'
     * @param {boolean} isJumping Se o cavalo está no ar saltando
     * @param {number} jumpPhase Progresso do salto (0 a 1)
     */
    update(delta, speed = 0, gait = 'idle', isJumping = false, jumpPhase = 0) {
        this.animTime += delta;
        this.currentGait = gait;
        this.isJumping = isJumping;
        this.jumpProgress = jumpPhase;

        const bones = this.bones;
        if (!bones.torso) return;

        // Movimento de orelhas e cauda mesmo parado
        this.earTwitchTimer += delta;
        if (this.earTwitchTimer > 2.5) {
            this.earTwitchTimer = 0;
            const twitchL = (Math.random() - 0.5) * 0.4;
            const twitchR = (Math.random() - 0.5) * 0.4;
            bones.earL.rotation.y = twitchL;
            bones.earR.rotation.y = twitchR;
        }

        // Se está no salto, a pose de salto tem prioridade absoluta!
        if (isJumping) {
            this.animateJump(jumpPhase);
            return;
        }

        // Animação baseada na marcha
        if (gait === 'idle') {
            this.animateIdle(delta);
        } else if (gait === 'walk') {
            this.animateWalk(delta, speed);
        } else if (gait === 'trot') {
            this.animateTrot(delta, speed);
        } else if (gait === 'gallop') {
            this.animateGallop(delta, speed);
        }
    }

    animateIdle(delta) {
        const t = this.animTime;
        const bones = this.bones;

        // Respiração suave da caixa torácica
        const breath = Math.sin(t * 1.8) * 0.025;
        bones.chest.scale.set(1.15 + breath, 0.9 + breath, 0.95);

        // Movimento suave da cabeça
        bones.headPivot.rotation.x = Math.sin(t * 1.2) * 0.06;
        bones.headPivot.rotation.y = Math.sin(t * 0.5) * 0.12;
        bones.neckPivot.rotation.x = Math.sin(t * 1.2) * 0.03;

        // Cauda abanando suavemente contra moscas
        bones.tailRoot.rotation.z = Math.sin(t * 2.2) * 0.18;
        bones.tailJoint2.rotation.z = Math.sin(t * 2.2 - 0.5) * 0.22;
        bones.tailJoint3.rotation.z = Math.sin(t * 2.2 - 1.0) * 0.28;
        bones.tailRoot.rotation.x = -0.1 + Math.sin(t * 1.5) * 0.05;

        // Pernas em descanso estável
        const resetLeg = (leg) => {
            if (leg.shoulder) {
                leg.shoulder.rotation.set(0, 0, 0);
                leg.knee.rotation.set(0, 0, 0);
            } else if (leg.hip) {
                leg.hip.rotation.set(0, 0, 0);
                leg.hock.rotation.set(0, 0, 0);
            }
        };
        resetLeg(bones.legs.FL);
        resetLeg(bones.legs.FR);
        resetLeg(bones.legs.BL);
        resetLeg(bones.legs.BR);

        bones.torso.position.y = 1.35;
        bones.torso.rotation.set(0, 0, 0);
    }

    animateWalk(delta, speed) {
        // Passo: 4 tempos rítmicos distintos
        const freq = 5.0;
        this.gaitTime += delta * freq;
        const phi = this.gaitTime;
        const bones = this.bones;

        // Oscilação vertical e lateral do corpo
        bones.torso.position.y = 1.35 + Math.sin(phi * 2) * 0.035;
        bones.torso.rotation.z = Math.sin(phi) * 0.03;
        bones.torso.rotation.x = Math.sin(phi * 2) * 0.02;

        // Cabeça acompanha o passo do cavalo
        bones.neckPivot.rotation.x = Math.sin(phi) * 0.08;
        bones.headPivot.rotation.x = -Math.sin(phi) * 0.06;

        // Cauda acompanha o balanço da anca
        bones.tailRoot.rotation.z = Math.sin(phi) * 0.25;
        bones.tailJoint2.rotation.z = Math.sin(phi - 0.4) * 0.3;

        // Passo 4 tempos: defasagem de fase para cada pata
        const swing = 0.45;
        const fl = Math.sin(phi);
        const fr = Math.sin(phi + Math.PI);
        const bl = Math.sin(phi + Math.PI * 0.5);
        const br = Math.sin(phi + Math.PI * 1.5);

        bones.legs.FL.shoulder.rotation.x = fl * swing;
        bones.legs.FL.knee.rotation.x = Math.max(0, -fl) * swing * 1.2;

        bones.legs.FR.shoulder.rotation.x = fr * swing;
        bones.legs.FR.knee.rotation.x = Math.max(0, -fr) * swing * 1.2;

        bones.legs.BL.hip.rotation.x = bl * swing;
        bones.legs.BL.hock.rotation.x = Math.max(0, bl) * swing * 1.1;

        bones.legs.BR.hip.rotation.x = br * swing;
        bones.legs.BR.hock.rotation.x = Math.max(0, br) * swing * 1.1;
    }

    animateTrot(delta, speed) {
        // Trote: 2 tempos diagonais sincronizados (FL + BR, FR + BL)
        const freq = 8.5;
        this.gaitTime += delta * freq;
        const phi = this.gaitTime;
        const bones = this.bones;

        // Suspensão elástica marcante do trote
        const bounce = Math.abs(Math.sin(phi));
        bones.torso.position.y = 1.32 + bounce * 0.08;
        bones.torso.rotation.x = Math.sin(phi) * 0.04;
        bones.torso.rotation.z = Math.sin(phi) * 0.02;

        bones.neckPivot.rotation.x = 0.05 + Math.sin(phi * 2) * 0.05;
        bones.headPivot.rotation.x = -0.05 - Math.sin(phi * 2) * 0.04;

        bones.tailRoot.rotation.x = 0.25;
        bones.tailRoot.rotation.z = Math.sin(phi) * 0.15;

        const diag1 = Math.sin(phi);
        const diag2 = -diag1;
        const swing = 0.65;

        // Par 1: FL + BR
        bones.legs.FL.shoulder.rotation.x = diag1 * swing;
        bones.legs.FL.knee.rotation.x = Math.max(0, -diag1) * swing * 1.4;
        bones.legs.BR.hip.rotation.x = diag1 * swing;
        bones.legs.BR.hock.rotation.x = Math.max(0, diag1) * swing * 1.3;

        // Par 2: FR + BL
        bones.legs.FR.shoulder.rotation.x = diag2 * swing;
        bones.legs.FR.knee.rotation.x = Math.max(0, -diag2) * swing * 1.4;
        bones.legs.BL.hip.rotation.x = diag2 * swing;
        bones.legs.BL.hock.rotation.x = Math.max(0, diag2) * swing * 1.3;
    }

    animateGallop(delta, speed) {
        // Galope: 3 tempos com fase de suspensão aérea completa e impulsão
        const freq = 10.5;
        this.gaitTime += delta * freq;
        const phi = this.gaitTime;
        const bones = this.bones;

        // Grande oscilação de arfagem (pitch)
        const pitch = Math.sin(phi);
        bones.torso.rotation.x = pitch * 0.16;
        bones.torso.position.y = 1.35 + Math.sin(phi) * 0.12;

        // Pescoço e cabeça esticam no galope
        bones.neckPivot.rotation.x = 0.15 - pitch * 0.14;
        bones.headPivot.rotation.x = 0.1 - pitch * 0.08;

        // Cauda flutua com a velocidade do vento
        bones.tailRoot.rotation.x = 0.55 + Math.sin(phi) * 0.2;
        bones.tailJoint2.rotation.x = 0.3;
        bones.tailRoot.rotation.z = Math.sin(phi * 0.5) * 0.1;

        const swing = 0.85;
        // Pata dianteira guia estica mais à frente
        bones.legs.FL.shoulder.rotation.x = Math.sin(phi + 0.3) * swing;
        bones.legs.FL.knee.rotation.x = Math.max(0, -Math.sin(phi + 0.3)) * 1.5;

        bones.legs.FR.shoulder.rotation.x = Math.sin(phi) * swing * 1.1;
        bones.legs.FR.knee.rotation.x = Math.max(0, -Math.sin(phi)) * 1.6;

        // Traseiras agrupam e empurram o chão juntas
        bones.legs.BL.hip.rotation.x = -Math.sin(phi - 0.4) * swing;
        bones.legs.BL.hock.rotation.x = Math.max(0, -Math.sin(phi - 0.4)) * 1.4;

        bones.legs.BR.hip.rotation.x = -Math.sin(phi - 0.2) * swing;
        bones.legs.BR.hock.rotation.x = Math.max(0, -Math.sin(phi - 0.2)) * 1.4;
    }

    animateJump(phase) {
        // Fase de 0 a 1:
        // 0.0 - 0.25: Compressão e impulsão (cabeça ergue, mãos encolhem)
        // 0.25 - 0.65: Arco no ar sobre o obstáculo (corpo inclina, pernas recolhidas)
        // 0.65 - 1.0: Pouso e amortecimento (mãos esticam, joelhos flexionam)
        const bones = this.bones;

        if (phase < 0.3) {
            // Decolagem
            const sub = phase / 0.3;
            bones.torso.rotation.x = THREE.MathUtils.lerp(0, -0.45, sub);
            bones.neckPivot.rotation.x = THREE.MathUtils.lerp(0, -0.2, sub);
            bones.headPivot.rotation.x = 0.15;

            // Mãos recolhem alto
            bones.legs.FL.shoulder.rotation.x = -1.1 * sub;
            bones.legs.FL.knee.rotation.x = 1.4 * sub;
            bones.legs.FR.shoulder.rotation.x = -1.1 * sub;
            bones.legs.FR.knee.rotation.x = 1.4 * sub;

            // Traseiras empurram para trás
            bones.legs.BL.hip.rotation.x = 0.8 * sub;
            bones.legs.BL.hock.rotation.x = 0.2 * sub;
            bones.legs.BR.hip.rotation.x = 0.8 * sub;
            bones.legs.BR.hock.rotation.x = 0.2 * sub;
        } else if (phase < 0.7) {
            // Ápice do salto
            const sub = (phase - 0.3) / 0.4;
            bones.torso.rotation.x = THREE.MathUtils.lerp(-0.45, 0.4, sub);
            bones.neckPivot.rotation.x = 0.2;
            bones.headPivot.rotation.x = -0.2;

            // Ambas recolhidas para não encostar na cerca
            bones.legs.FL.shoulder.rotation.x = -0.8;
            bones.legs.FL.knee.rotation.x = 1.2;
            bones.legs.FR.shoulder.rotation.x = -0.8;
            bones.legs.FR.knee.rotation.x = 1.2;

            bones.legs.BL.hip.rotation.x = -0.6;
            bones.legs.BL.hock.rotation.x = 0.8;
            bones.legs.BR.hip.rotation.x = -0.6;
            bones.legs.BR.hock.rotation.x = 0.8;
        } else {
            // Pouso
            const sub = (phase - 0.7) / 0.3;
            bones.torso.rotation.x = THREE.MathUtils.lerp(0.4, 0, sub);
            bones.neckPivot.rotation.x = THREE.MathUtils.lerp(0.2, 0, sub);

            // Mãos esticam para amortecer impacto
            bones.legs.FL.shoulder.rotation.x = THREE.MathUtils.lerp(0.3, 0, sub);
            bones.legs.FL.knee.rotation.x = THREE.MathUtils.lerp(0.5, 0, sub);
            bones.legs.FR.shoulder.rotation.x = THREE.MathUtils.lerp(0.3, 0, sub);
            bones.legs.FR.knee.rotation.x = THREE.MathUtils.lerp(0.5, 0, sub);

            bones.legs.BL.hip.rotation.x = THREE.MathUtils.lerp(0.2, 0, sub);
            bones.legs.BR.hip.rotation.x = THREE.MathUtils.lerp(0.2, 0, sub);
        }
    }
}
