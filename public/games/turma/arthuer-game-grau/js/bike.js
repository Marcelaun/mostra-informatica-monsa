/**
 * Modelo 3D da Moto e Piloto (Estilo Titan 160 Brasileira)
 * - Geometria precisa e proporções reais
 * - Roda dianteira e traseira alinhadas perfeitamente no chão (Y = 0)
 * - Garfo dianteiro, guidão e farol girando em conjunto no eixo correto
 * - Carenagens esportivas estilo Titan 160 com asas de tanque e rabeta
 * - Piloto articulado com capacete esportivo
 */

class BikeModel {
    constructor(scene) {
        this.scene = scene;

        // Dimensões exatas da moto:
        // Raio da roda: 0.32m -> Eixos ficam em Y = 0.32m
        // Eixo traseiro: Z = -0.65m
        // Eixo dianteiro: Z = +0.75m
        this.wheelRadius = 0.32;
        this.rearAxleZ = -0.65;
        this.frontAxleZ = 0.75;
        this.axleY = 0.32;

        // Grupo mestre (posicionado e rotacionado pelo mundo)
        this.mesh = new THREE.Group();
        this.scene.add(this.mesh);

        // Pivô do Grau: Roda Traseira em (0, this.axleY, this.rearAxleZ)
        this.wheeliePivot = new THREE.Group();
        this.wheeliePivot.position.set(0, this.axleY, this.rearAxleZ);
        this.mesh.add(this.wheeliePivot);

        // Grupo da moto dentro do pivô do grau (deslocado para manter o centro do pivô no eixo traseiro)
        this.bikeBody = new THREE.Group();
        this.bikeBody.position.set(0, -this.axleY, -this.rearAxleZ);
        this.wheeliePivot.add(this.bikeBody);

        // Pontos de interesse
        this.exhaustTip = new THREE.Vector3();
        this.scrapePoint = new THREE.Vector3();

        // Materiais
        this.materials = this.createMaterials();

        // Construir tudo
        this.buildBike();
        this.buildRider();
    }

    createMaterials() {
        return {
            paint: new THREE.MeshStandardMaterial({
                color: 0xd62828,
                metalness: 0.6,
                roughness: 0.25
            }),
            frameBlack: new THREE.MeshStandardMaterial({
                color: 0x181818,
                metalness: 0.8,
                roughness: 0.4
            }),
            engineMetal: new THREE.MeshStandardMaterial({
                color: 0x282c34,
                metalness: 0.7,
                roughness: 0.3
            }),
            engineFins: new THREE.MeshStandardMaterial({
                color: 0xcccccc,
                metalness: 0.85,
                roughness: 0.25
            }),
            chrome: new THREE.MeshStandardMaterial({
                color: 0xf0f0f0,
                metalness: 0.95,
                roughness: 0.08
            }),
            goldRim: new THREE.MeshStandardMaterial({
                color: 0xdfb13b,
                metalness: 0.85,
                roughness: 0.25
            }),
            rubber: new THREE.MeshStandardMaterial({
                color: 0x121212,
                roughness: 0.92,
                metalness: 0.05
            }),
            brakeDisc: new THREE.MeshStandardMaterial({
                color: 0x999999,
                metalness: 0.9,
                roughness: 0.2
            }),
            brakeCaliper: new THREE.MeshStandardMaterial({
                color: 0xdd1111,
                metalness: 0.5,
                roughness: 0.3
            }),
            seatLeather: new THREE.MeshStandardMaterial({
                color: 0x1c1c1e,
                roughness: 0.85,
                metalness: 0.1
            }),
            seatStitch: new THREE.MeshStandardMaterial({
                color: 0xd62828,
                roughness: 0.5
            }),
            glassHeadlight: new THREE.MeshStandardMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.85,
                roughness: 0.05,
                metalness: 0.2
            }),
            tailLight: new THREE.MeshBasicMaterial({
                color: 0xff1122
            }),
            riderSuit: new THREE.MeshStandardMaterial({
                color: 0x161a24,
                roughness: 0.8
            }),
            riderSkin: new THREE.MeshStandardMaterial({
                color: 0xb07d58,
                roughness: 0.8
            }),
            helmetShell: new THREE.MeshStandardMaterial({
                color: 0x111111,
                metalness: 0.7,
                roughness: 0.2
            }),
            helmetVisor: new THREE.MeshStandardMaterial({
                color: 0x00f0ff,
                metalness: 0.95,
                roughness: 0.05
            })
        };
    }

    setTankColor(hexColor) {
        this.materials.paint.color.setHex(hexColor);
    }

    buildBike() {
        const m = this.materials;

        // ==========================================
        // 1. RODA TRASEIRA (Posição no mundo: 0, 0.32, -0.65)
        // ==========================================
        this.rearWheelGroup = new THREE.Group();
        this.rearWheelGroup.position.set(0, this.axleY, this.rearAxleZ);
        const rearWheelMesh = this.createWheelMesh(true);
        this.rearWheelGroup.add(rearWheelMesh);
        this.bikeBody.add(this.rearWheelGroup);

        // Balança traseira (Swingarm) ligando chassi ao eixo traseiro
        const swingarmGeo = new THREE.BoxGeometry(0.22, 0.05, 0.62);
        const swingarm = new THREE.Mesh(swingarmGeo, m.frameBlack);
        swingarm.position.set(0, this.axleY + 0.02, this.rearAxleZ + 0.31);
        this.bikeBody.add(swingarm);

        // Amortecedores duplos traseiros
        for (let side of [-0.11, 0.11]) {
            const shockGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.38, 8);
            const shock = new THREE.Mesh(shockGeo, m.chrome);
            shock.rotation.x = -0.32;
            shock.position.set(side, this.axleY + 0.18, this.rearAxleZ + 0.15);
            this.bikeBody.add(shock);

            // Mola
            const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8), m.paint);
            spring.rotation.x = -0.32;
            spring.position.set(side, this.axleY + 0.18, this.rearAxleZ + 0.15);
            this.bikeBody.add(spring);
        }

        // ==========================================
        // 2. CHASSI CENTRAL E MOTOR
        // ==========================================
        // Tubo principal do quadro
        const mainFrameGeo = new THREE.BoxGeometry(0.12, 0.14, 0.85);
        const mainFrame = new THREE.Mesh(mainFrameGeo, m.frameBlack);
        mainFrame.rotation.x = 0.32;
        mainFrame.position.set(0, 0.65, 0.05);
        this.bikeBody.add(mainFrame);

        // Bloco do motor 160cc
        const engineGroup = new THREE.Group();
        engineGroup.position.set(0, 0.42, 0.06);

        // Cárter / bloco preto
        const crankcase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.32), m.engineMetal);
        engineGroup.add(crankcase);

        // Tampas laterais do motor cromadas
        const sideCoverGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.27, 16);
        const sideCover = new THREE.Mesh(sideCoverGeo, m.chrome);
        sideCover.rotation.z = Math.PI / 2;
        engineGroup.add(sideCover);

        // Cilindro com aletas prateadas
        const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 12), m.engineMetal);
        cylinder.rotation.x = 0.22;
        cylinder.position.set(0, 0.16, 0.06);
        engineGroup.add(cylinder);

        for (let i = 0; i < 4; i++) {
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.2), m.engineFins);
            fin.position.set(0, 0.1 + i * 0.038, 0.06);
            engineGroup.add(fin);
        }
        this.bikeBody.add(engineGroup);

        // ==========================================
        // 3. ESCAPAMENTO ESPORTIVO (TORBAL BOCA 8)
        // ==========================================
        const exhaustGroup = new THREE.Group();
        // Curva do escape saindo do motor
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.08, 0.52, 0.15),
            new THREE.Vector3(0.12, 0.32, 0.12),
            new THREE.Vector3(0.13, 0.26, -0.2),
            new THREE.Vector3(0.14, 0.33, -0.55),
            new THREE.Vector3(0.15, 0.42, -0.85)
        ]);
        const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.024, 8, false), m.chrome);
        exhaustGroup.add(pipe);

        // Ponteira esportiva
        const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.35, 16), m.chrome);
        canister.rotation.x = Math.PI / 2.3;
        canister.position.set(0.15, 0.4, -0.78);
        exhaustGroup.add(canister);

        // Boca do escape (onde sai fogo)
        this.exhaustTipMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), m.frameBlack);
        this.exhaustTipMesh.rotation.x = Math.PI / 2.3;
        this.exhaustTipMesh.position.set(0.15, 0.47, -0.93);
        exhaustGroup.add(this.exhaustTipMesh);
        this.bikeBody.add(exhaustGroup);

        // ==========================================
        // 4. TANQUE DE COMBUSTÍVEL ESPORTIVO
        // ==========================================
        const tankGroup = new THREE.Group();
        tankGroup.position.set(0, 0.76, 0.22);

        // Corpo central do tanque
        const tankGeo = new THREE.BoxGeometry(0.28, 0.22, 0.52);
        const tankMesh = new THREE.Mesh(tankGeo, m.paint);
        tankGroup.add(tankMesh);

        // Tampa de combustível cromada
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 16), m.chrome);
        cap.position.set(0, 0.12, 0.04);
        tankGroup.add(cap);

        // Asas do tanque (Carenagens laterais estilo Titan 160)
        for (let side of [-1, 1]) {
            const wing = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.34), m.paint);
            wing.position.set(side * 0.16, -0.02, 0.1);
            wing.rotation.y = side * 0.18;
            tankGroup.add(wing);

            // Friso preto
            const badge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.03, 0.18), m.frameBlack);
            badge.position.set(side * 0.165, 0.02, 0.1);
            tankGroup.add(badge);
        }
        this.bikeBody.add(tankGroup);

        // ==========================================
        // 5. BANCO EM COURO (Assento duplo)
        // ==========================================
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.09, 0.56), m.seatLeather);
        seat.position.set(0, 0.77, -0.22);
        seat.rotation.x = -0.12;
        this.bikeBody.add(seat);

        // Costura esportiva no banco
        const stitch = new THREE.Mesh(new THREE.BoxGeometry(0.235, 0.02, 0.54), m.seatStitch);
        stitch.position.set(0, 0.75, -0.22);
        stitch.rotation.x = -0.12;
        this.bikeBody.add(stitch);

        // ==========================================
        // 6. RABETA AFUNILADA COM CHAPA DE RASPAR
        // ==========================================
        const tailGroup = new THREE.Group();
        tailGroup.position.set(0, 0.73, -0.62);

        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.38), m.paint);
        tail.rotation.x = 0.18;
        tailGroup.add(tail);

        // Lanterna traseira LED vermelha
        const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.03), m.tailLight);
        tailLight.position.set(0, 0.05, -0.2);
        tailGroup.add(tailLight);

        // Placa Mercosul "GRAU-244"
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.015), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
        plate.position.set(0, -0.06, -0.21);
        plate.rotation.x = -0.25;
        tailGroup.add(plate);

        // Faixa azul no topo da placa
        const plateTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.018), new THREE.MeshBasicMaterial({ color: 0x0033aa }));
        plateTop.position.set(0, -0.025, -0.21);
        plateTop.rotation.x = -0.25;
        tailGroup.add(plateTop);

        // Chapa de raspar (Scrape Bar) - no ponto inferior da rabeta
        this.scrapeBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.07), m.chrome);
        this.scrapeBar.position.set(0, -0.09, -0.22);
        tailGroup.add(this.scrapeBar);

        this.bikeBody.add(tailGroup);

        // ==========================================
        // 7. SISTEMA DIANTEIRO INTEGRADO (GARFO + GUIDÃO + RODA)
        // Posicionado exatamente no eixo dianteiro: (0, 0.32, 0.75)
        // Gira perfeitamente no eixo Y sem entortar a roda!
        // ==========================================
        this.steerAssembly = new THREE.Group();
        this.steerAssembly.position.set(0, this.axleY, this.frontAxleZ);
        this.bikeBody.add(this.steerAssembly);

        // Roda Dianteira montada na origem do steerAssembly: (0, 0, 0)
        this.frontWheelGroup = new THREE.Group();
        const frontWheelMesh = this.createWheelMesh(false);
        this.frontWheelGroup.add(frontWheelMesh);
        this.steerAssembly.add(this.frontWheelGroup);

        // Garfo telescópico (Bengalas cromadas subindo da roda até o guidão)
        // Vai de (0, 0, 0) até a mesa em (0, 0.50, -0.26)
        const forkGroup = new THREE.Group();
        for (let side of [-0.11, 0.11]) {
            const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 12), m.chrome);
            fork.position.set(side, 0.25, -0.13);
            fork.rotation.x = 0.48; // Inclinação do cáster do garfo
            forkGroup.add(fork);
        }

        // Mesa de direção inferior e superior
        const clampLower = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.08), m.frameBlack);
        clampLower.position.set(0, 0.44, -0.23);
        forkGroup.add(clampLower);

        const clampUpper = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.08), m.frameBlack);
        clampUpper.position.set(0, 0.52, -0.27);
        forkGroup.add(clampUpper);

        // Guidão esportivo
        const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 12), m.frameBlack);
        handlebar.rotation.z = Math.PI / 2;
        handlebar.position.set(0, 0.56, -0.26);
        forkGroup.add(handlebar);

        // Manoplas em borracha preta
        for (let side of [-0.3, 0.3]) {
            const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 10), m.rubber);
            grip.rotation.z = Math.PI / 2;
            grip.position.set(side, 0.56, -0.26);
            forkGroup.add(grip);
        }

        // Retrovisores (estilo de quebrada, voltados para dentro)
        for (let side of [-1, 1]) {
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.12, 8), m.frameBlack);
            stem.position.set(side * 0.18, 0.62, -0.25);
            stem.rotation.z = side * 0.3;
            forkGroup.add(stem);

            const mirror = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 12), m.chrome);
            mirror.rotation.x = Math.PI / 2;
            mirror.position.set(side * 0.22, 0.68, -0.25);
            forkGroup.add(mirror);
        }

        // Farol esportivo (com máscara preta e lente)
        const lightHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.12), m.frameBlack);
        lightHousing.position.set(0, 0.44, -0.14);
        forkGroup.add(lightHousing);

        const lightLens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), m.glassHeadlight);
        lightLens.rotation.x = Math.PI / 2;
        lightLens.position.set(0, 0.44, -0.07);
        forkGroup.add(lightLens);

        this.steerAssembly.add(forkGroup);

        // Pedaleiras do piloto
        for (let side of [-0.17, 0.17]) {
            const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), m.chrome);
            peg.rotation.z = Math.PI / 2;
            peg.position.set(side, this.axleY + 0.05, -0.15);
            this.bikeBody.add(peg);
        }
    }

    createWheelMesh(isRear = false) {
        const m = this.materials;
        const wheel = new THREE.Group();

        // Pneu de borracha (Torus alinhado perfeitamente no plano YZ, com o furo no eixo X)
        // Geometria padrão do Torus fica no plano XY (furo em Z).
        // Rotacionamos 90° em Y para o furo apontar para o eixo X!
        const tireGeo = new THREE.TorusGeometry(0.24, 0.075, 12, 28);
        const tire = new THREE.Mesh(tireGeo, m.rubber);
        tire.rotation.y = Math.PI / 2;
        wheel.add(tire);

        // Aro dourado da roda de liga leve (Cilindro com eixo em X)
        const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24, 1, true);
        const rim = new THREE.Mesh(rimGeo, m.goldRim);
        rim.rotation.z = Math.PI / 2;
        wheel.add(rim);

        // Cubo central da roda
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 12), m.goldRim);
        hub.rotation.z = Math.PI / 2;
        wheel.add(hub);

        // 5 Raios da roda de liga leve
        for (let i = 0; i < 5; i++) {
            const angle = (i / 5) * Math.PI * 2;
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.19, 0.02), m.goldRim);
            spoke.position.set(0, Math.cos(angle) * 0.1, Math.sin(angle) * 0.1);
            spoke.rotation.x = -angle;
            wheel.add(spoke);
        }

        // Disco de freio perfurado
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.008, 20), m.brakeDisc);
        disc.rotation.z = Math.PI / 2;
        disc.position.set(0.045, 0, 0);
        wheel.add(disc);

        // Pinça de freio vermelha
        const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.07, 0.07), m.brakeCaliper);
        caliper.position.set(0.05, 0.1, 0);
        wheel.add(caliper);

        return wheel;
    }

    buildRider() {
        const m = this.materials;
        this.riderGroup = new THREE.Group();
        this.riderGroup.position.set(0, 0.78, -0.18); // Sentado no banco

        // Quadril
        const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.16), m.riderSuit);
        this.riderGroup.add(pelvis);

        // Tronco / Jaqueta Streetwear
        this.torso = new THREE.Group();
        this.torso.position.set(0, 0.08, 0);
        const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.16), m.riderSuit);
        torsoMesh.position.set(0, 0.18, 0);
        this.torso.add(torsoMesh);

        // Cabeça com Capacete
        this.head = new THREE.Group();
        this.head.position.set(0, 0.42, 0.02);

        const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), m.helmetShell);
        helmet.scale.set(0.9, 1.05, 1.1);
        this.head.add(helmet);

        // Viseira espelhada azul neon
        const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.07, 16, 1, false, 0, Math.PI), m.helmetVisor);
        visor.rotation.y = -Math.PI / 2;
        visor.position.set(0, 0.01, 0.06);
        this.head.add(visor);

        this.torso.add(this.head);

        // Braços
        this.leftArm = this.createArm(-1);
        this.rightArm = this.createArm(1);
        this.torso.add(this.leftArm);
        this.torso.add(this.rightArm);

        // Pernas apoiadas nas pedaleiras
        const leftLeg = this.createLeg(-1);
        const rightLeg = this.createLeg(1);
        this.riderGroup.add(leftLeg);
        this.riderGroup.add(rightLeg);

        this.bikeBody.add(this.riderGroup);
    }

    createArm(side) {
        const armGroup = new THREE.Group();
        armGroup.position.set(side * 0.16, 0.32, 0);

        // Braço superior
        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.26), this.materials.riderSuit);
        upperArm.position.set(0, -0.11, 0.08);
        upperArm.rotation.x = -0.65;
        upperArm.rotation.z = -side * 0.25;
        armGroup.add(upperArm);

        // Antebraço alcançando a manopla
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.028, 0.26), this.materials.riderSuit);
        forearm.position.set(side * 0.08, -0.22, 0.28);
        forearm.rotation.x = -1.15;
        forearm.rotation.y = side * 0.3;
        armGroup.add(forearm);

        // Mão na manopla
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), this.materials.frameBlack);
        hand.position.set(side * 0.12, -0.28, 0.42);
        armGroup.add(hand);

        return armGroup;
    }

    createLeg(side) {
        const legGroup = new THREE.Group();
        legGroup.position.set(side * 0.11, -0.04, 0);

        // Coxa
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.32), this.materials.riderSuit);
        thigh.position.set(side * 0.04, -0.14, 0.1);
        thigh.rotation.x = 0.55;
        thigh.rotation.z = side * 0.18;
        legGroup.add(thigh);

        // Canela descendo até a pedaleira
        const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.3), this.materials.riderSuit);
        shin.position.set(side * 0.06, -0.34, 0.03);
        shin.rotation.x = -0.45;
        legGroup.add(shin);

        // Tênis na pedaleira
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.15), this.materials.frameBlack);
        shoe.position.set(side * 0.06, -0.45, 0.07);
        legGroup.add(shoe);

        return legGroup;
    }

    // Atualização por frame
    update(speed, wheelieAngle, steerAngle, leanAngle, trickType = 0) {
        // 1. Rotação contínua das rodas baseada na velocidade
        const wheelRot = speed * 0.14;
        this.frontWheelGroup.rotation.x += wheelRot;
        this.rearWheelGroup.rotation.x += wheelRot;

        // 2. Esterçamento do guidão dianteiro (gira o steerAssembly perfeitamente no eixo Y)
        this.steerAssembly.rotation.y = steerAngle;

        // 3. Inclinação lateral nas curvas (Lean)
        this.mesh.rotation.z = -leanAngle * 0.6;

        // 4. ÂNGULO DO GRAU (Wheelie) em torno do eixo exato da roda traseira
        this.wheeliePivot.rotation.x = wheelieAngle;

        // 5. Postura dinâmica do piloto
        if (this.torso && this.leftArm && this.rightArm) {
            const wheelieRatio = Math.min(1.0, wheelieAngle / (Math.PI * 0.45));
            this.torso.rotation.x = -wheelieRatio * 0.25;

            // Manobra: Sem uma mão
            if (trickType === 1 && wheelieRatio > 0.25) {
                this.leftArm.rotation.x = -1.2;
                this.leftArm.rotation.z = -0.8;
                this.leftArm.position.y = 0.42;
            } else {
                this.leftArm.rotation.x = 0;
                this.leftArm.rotation.z = 0;
                this.leftArm.position.y = 0.32;
            }

            // Cabeça olha para frente compensando o grau
            this.head.rotation.x = -wheelieAngle * 0.55;
        }

        // 6. Atualizar posições globais da ponta do escape e da rabeta
        if (this.exhaustTipMesh) {
            this.exhaustTipMesh.getWorldPosition(this.exhaustTip);
        }
        if (this.scrapeBar) {
            this.scrapeBar.getWorldPosition(this.scrapePoint);
        }
    }
}

window.BikeModel = BikeModel;
