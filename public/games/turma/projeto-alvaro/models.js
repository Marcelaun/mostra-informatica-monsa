// Fábrica de Modelos 3D Procedurais (Three.js) para Motoboy 3D
// Compatível 100% com carregamento offline sem falhas de CORS

const Models = {
    // Cores e materiais compartilhados para alta performance
    materials: {
        tire: new THREE.MeshStandardMaterial({ color: 0x181818, roughness: 0.85 }),
        rimChrome: new THREE.MeshStandardMaterial({ color: 0xd0d0d0, metalness: 0.9, roughness: 0.15 }),
        rimGold: new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 }),
        chrome: new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 0.95, roughness: 0.1 }),
        blackMetal: new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7, roughness: 0.3 }),
        engineBlock: new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8, roughness: 0.3 }),
        seat: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 }),
        headlightGlass: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffee, emissiveIntensity: 0.8, roughness: 0.1 }),
        taillightGlass: new THREE.MeshStandardMaterial({ color: 0xdd1111, emissive: 0xff1111, emissiveIntensity: 0.8 }),
        glass: new THREE.MeshStandardMaterial({ color: 0x112233, roughness: 0.1, transparent: true, opacity: 0.65 }),
        deliveryBoxBlack: new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 0.5 }),
        deliveryBoxRed: new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.4 }),
        deliverySticker: new THREE.MeshBasicMaterial({ color: 0xffcc00 }),
        asphalt: new THREE.MeshStandardMaterial({ color: 0x2a2a2e, roughness: 0.9 }),
        sidewalk: new THREE.MeshStandardMaterial({ color: 0x888890, roughness: 0.8 }),
        grass: new THREE.MeshStandardMaterial({ color: 0x2e6b36, roughness: 0.9 }),
        bark: new THREE.MeshStandardMaterial({ color: 0x4a2f1b, roughness: 0.9 }),
        helmetVisor: new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1, metalness: 0.9 }),
        vestYellow: new THREE.MeshStandardMaterial({ color: 0xd4e11e, roughness: 0.6 }),
        aluminumBox: new THREE.MeshStandardMaterial({ color: 0xd4d8dd, metalness: 0.85, roughness: 0.25 }),
        windshield: new THREE.MeshStandardMaterial({ color: 0xcfe2ff, transparent: true, opacity: 0.5, roughness: 0.1 }),
        roofTile: new THREE.MeshStandardMaterial({ color: 0xba5338, roughness: 0.85 }),
        doorWood: new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.7 }),
        windowFrame: new THREE.MeshStandardMaterial({ color: 0x1e272e, metalness: 0.7, roughness: 0.3 }),
        windowGlass: new THREE.MeshStandardMaterial({ color: 0x101e2b, roughness: 0.1, metalness: 0.8 }),
        gateMetal: new THREE.MeshStandardMaterial({ color: 0x2f3640, metalness: 0.7, roughness: 0.35 }),
        wallBrick: new THREE.MeshStandardMaterial({ color: 0x8d493a, roughness: 0.9 }),
        fenceMetal: new THREE.MeshStandardMaterial({ color: 0x1e272e, metalness: 0.8, roughness: 0.2 }),
        awningRed: new THREE.MeshStandardMaterial({ color: 0xd63031, roughness: 0.8 }),
        awningWhite: new THREE.MeshStandardMaterial({ color: 0xf5f6fa, roughness: 0.8 })
    },

    // Cria a Moto do Jogador com peças animáveis
    createMotorcycle(modelKey = 'cg160', colorHex = 0xd90429) {
        const root = new THREE.Group();
        root.name = "MotorcycleRoot";

        const paintMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.6,
            roughness: 0.3
        });

        // Grupo da Base da Moto (inclinável no grau)
        const chassis = new THREE.Group();
        chassis.name = "Chassis";
        root.add(chassis);

        // 1. Quadro / Chassi
        const frameGeo = new THREE.BoxGeometry(0.24, 0.35, 1.3);
        const frame = new THREE.Mesh(frameGeo, this.materials.blackMetal);
        frame.position.set(0, 0.48, 0.1);
        frame.castShadow = true;
        chassis.add(frame);

        // 2. Bloco do Motor (com aletas de refrigeração)
        const engineGroup = new THREE.Group();
        const engBlock = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.42), this.materials.engineBlock);
        engBlock.position.set(0, 0.35, 0.2);
        engineGroup.add(engBlock);

        // Cilindro / Cabeçote inclinado
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.35, 12), this.materials.chrome);
        cyl.rotation.x = Math.PI * 0.15;
        cyl.position.set(0, 0.45, 0.32);
        engineGroup.add(cyl);

        // Configurações específicas de motor por modelo
        if (modelKey === 'hornet') {
            // 4 Cilindros em linha com coletores cromados
            for (let i = -1; i <= 1; i += 0.66) {
                const header = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), this.materials.chrome);
                header.position.set(i * 0.15, 0.3, 0.45);
                engineGroup.add(header);
            }
        } else if (modelKey === 'bmwgs') {
            // Motor Boxer bicilíndrico com cabeçotes laterais proeminentes
            const boxerL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 12), this.materials.engineBlock);
            boxerL.rotation.z = Math.PI / 2;
            boxerL.position.set(0.28, 0.35, 0.2);
            const boxerR = boxerL.clone();
            boxerR.position.x = -0.28;
            engineGroup.add(boxerL);
            engineGroup.add(boxerR);

            // Protetor de motor tubular
            const barL = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.02, 6, 12), this.materials.chrome);
            barL.rotation.y = Math.PI / 2;
            barL.position.set(0.32, 0.35, 0.2);
            const barR = barL.clone();
            barR.position.x = -0.32;
            engineGroup.add(barL);
            engineGroup.add(barR);
        }
        chassis.add(engineGroup);

        // 3. Tanque de Combustível / Carenagem
        const tankGeo = new THREE.CylinderGeometry(modelKey === 'pop110' ? 0.14 : (modelKey === 'bmwgs' ? 0.28 : 0.22), 0.16, 0.65, 12);
        const tank = new THREE.Mesh(tankGeo, paintMat);
        tank.rotation.x = Math.PI * 0.5;
        tank.rotation.z = Math.PI * 0.05;
        tank.scale.set(0.9, 1.0, 1.25);
        tank.position.set(0, 0.66, 0.38);
        tank.castShadow = true;
        chassis.add(tank);

        // Aletas e asas laterais da Fazer 250
        if (modelKey === 'fazer250') {
            const scoopL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.35), paintMat);
            scoopL.position.set(0.2, 0.64, 0.45);
            scoopL.rotation.y = 0.2;
            const scoopR = scoopL.clone();
            scoopR.position.x = -0.2;
            scoopR.rotation.y = -0.2;
            chassis.add(scoopL);
            chassis.add(scoopR);
        }

        // Carenagem frontal / escudo da Pop 110i
        if (modelKey === 'pop110') {
            const apron = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.12), paintMat);
            apron.position.set(0, 0.6, 0.52);
            apron.rotation.x = 0.22;
            chassis.add(apron);
        }

        // Tampa do tanque
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 8), this.materials.chrome);
        cap.position.set(0, 0.81, 0.45);
        chassis.add(cap);

        // 4. Banco / Assento
        const seatGeo = new THREE.BoxGeometry(0.24, 0.1, 0.65);
        const seat = new THREE.Mesh(seatGeo, this.materials.seat);
        seat.position.set(0, 0.68, -0.2);
        seat.rotation.x = -0.08;
        chassis.add(seat);

        // 5. Rabeta Traseira
        const tailGeo = new THREE.ConeGeometry(0.18, 0.45, 6);
        const tail = new THREE.Mesh(tailGeo, paintMat);
        tail.rotation.x = -Math.PI * 0.45;
        tail.position.set(0, 0.65, -0.6);
        chassis.add(tail);

        // 6. Lanterna Traseira (Vermelha)
        const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.04), this.materials.taillightGlass);
        taillight.position.set(0, 0.67, -0.83);
        chassis.add(taillight);

        // 7. Placa com suporte (Estilo Mercosul)
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.02), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        plate.position.set(0, 0.52, -0.85);
        plate.rotation.x = 0.25;
        chassis.add(plate);

        // 8. Escapamento (Cromado com ponteira estilosa)
        const exhaustGroup = new THREE.Group();
        const pipe1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), this.materials.chrome);
        pipe1.rotation.x = Math.PI * 0.45;
        pipe1.position.set(0.16, 0.26, 0.1);
        exhaustGroup.add(pipe1);

        const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.65, 10), this.materials.chrome);
        muffler.rotation.x = Math.PI * 0.42;
        muffler.position.set(0.2, 0.34, -0.38);
        exhaustGroup.add(muffler);

        // Ponto de saída do fogo/fumaça do escape
        const exhaustTip = new THREE.Object3D();
        exhaustTip.position.set(0.2, 0.38, -0.72);
        exhaustGroup.add(exhaustTip);
        chassis.add(exhaustTip);
        chassis.add(exhaustGroup);

        // 9. Roda Traseira
        const rearWheelGroup = new THREE.Group();
        rearWheelGroup.name = "RearWheel";
        rearWheelGroup.position.set(0, 0.38, -0.62);

        // Pneu orientado corretamente no plano YZ (alinhado com o comprimento da moto)
        const tireGeo = new THREE.TorusGeometry(0.32, 0.08, 14, 28);
        tireGeo.rotateY(Math.PI / 2);
        const rearTire = new THREE.Mesh(tireGeo, this.materials.tire);
        rearTire.castShadow = true;
        rearWheelGroup.add(rearTire);

        const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.09, 16);
        rimGeo.rotateZ(Math.PI / 2);
        const rearRim = new THREE.Mesh(rimGeo, modelKey === 'hornet' ? this.materials.rimGold : this.materials.rimChrome);
        rearWheelGroup.add(rearRim);

        // Raios da roda
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.44, 0.015), this.materials.chrome);
            spoke.rotation.x = a;
            rearWheelGroup.add(spoke);
        }
        chassis.add(rearWheelGroup);

        // Balança Traseira
        const swingArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.6), this.materials.blackMetal);
        swingArm.position.set(0, 0.34, -0.32);
        chassis.add(swingArm);

        // Amortecedores traseiros (com mola)
        const shockL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), paintMat);
        shockL.position.set(0.12, 0.48, -0.5);
        shockL.rotation.x = -0.35;
        const shockR = shockL.clone();
        shockR.position.x = -0.12;
        chassis.add(shockL);
        chassis.add(shockR);

        // 10. Garfo Dianteiro + Guidão + Roda Dianteira (Esterçável / gira com o guidão)
        const forkGroup = new THREE.Group();
        forkGroup.name = "ForkGroup";
        forkGroup.position.set(0, 0.65, 0.68);
        forkGroup.rotation.x = 0.26; // Ângulo de cáster natural da moto

        // Bengala dianteira dupla
        const forkL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.58, 8), this.materials.chrome);
        forkL.position.set(0.1, -0.05, 0);
        const forkR = forkL.clone();
        forkR.position.x = -0.1;
        forkGroup.add(forkL);
        forkGroup.add(forkR);

        // Mesa superior do guidão
        const tripleClamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.08), this.materials.blackMetal);
        tripleClamp.position.set(0, 0.22, 0);
        forkGroup.add(tripleClamp);

        // Guidão
        const barGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8);
        barGeo.rotateZ(Math.PI / 2);
        const handlebar = new THREE.Mesh(barGeo, this.materials.chrome);
        handlebar.position.set(0, 0.26, 0.03);
        forkGroup.add(handlebar);

        // Manoplas (Pretas)
        const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), this.materials.seat);
        gripL.rotation.z = Math.PI / 2;
        gripL.position.set(0.32, 0.26, 0.03);
        const gripR = gripL.clone();
        gripR.position.x = -0.32;
        forkGroup.add(gripL);
        forkGroup.add(gripR);

        // Retrovisores
        const mirrorL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10), this.materials.blackMetal);
        mirrorL.position.set(0.3, 0.36, 0.06);
        mirrorL.rotation.x = 0.3;
        const mirrorR = mirrorL.clone();
        mirrorR.position.x = -0.3;
        forkGroup.add(mirrorL);
        forkGroup.add(mirrorR);

        // Detalhes frontais exclusivos por moto
        if (modelKey === 'xre300') {
            // Bico de pato característico da XRE / Trail
            const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 4), paintMat);
            beak.rotation.x = -Math.PI * 0.48;
            beak.scale.set(1.0, 1.3, 0.4);
            beak.position.set(0, 0.16, 0.28);
            forkGroup.add(beak);
        } else if (modelKey === 'bmwgs') {
            // Parabrisa alto fumê da BMW GS
            const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.02), this.materials.windshield);
            windshield.position.set(0, 0.42, 0.12);
            windshield.rotation.x = -0.25;
            forkGroup.add(windshield);
        }

        // Farol Dianteiro
        const headlightGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.15, 12);
        headlightGeo.rotateX(Math.PI / 2);
        const headlight = new THREE.Mesh(headlightGeo, this.materials.blackMetal);
        headlight.position.set(0, 0.1, 0.12);
        const headlightLens = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), this.materials.headlightGlass);
        headlightLens.position.set(0, 0.1, 0.2);
        forkGroup.add(headlight);
        forkGroup.add(headlightLens);

        // Painel Digital / Velocímetro
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.08), this.materials.blackMetal);
        dash.position.set(0, 0.26, -0.05);
        dash.rotation.x = -0.5;
        forkGroup.add(dash);

        // Roda Dianteira (na mesma altura de solo da roda traseira)
        const frontWheelGroup = new THREE.Group();
        frontWheelGroup.name = "FrontWheel";
        frontWheelGroup.position.set(0, -0.28, 0);

        const frontTire = new THREE.Mesh(tireGeo, this.materials.tire);
        frontTire.castShadow = true;
        frontWheelGroup.add(frontTire);

        const frontRim = new THREE.Mesh(rimGeo, modelKey === 'hornet' ? this.materials.rimGold : this.materials.rimChrome);
        frontWheelGroup.add(frontRim);

        for (let a = 0; a < Math.PI * 2; a += Math.PI / 3) {
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.44, 0.015), this.materials.chrome);
            spoke.rotation.x = a;
            frontWheelGroup.add(spoke);
        }
        forkGroup.add(frontWheelGroup);

        chassis.add(forkGroup);

        // Luz do Farol (Spotlight projetada na rua)
        const light = new THREE.SpotLight(0xfffaed, 2.5, 35, Math.PI * 0.22, 0.4, 1.2);
        light.position.set(0, 0.8, 1.1);
        light.target.position.set(0, 0, 15);
        chassis.add(light);
        chassis.add(light.target);

        // 11. Baú de Entrega do Motoboy ("O Baú do Delivery")
        const boxGroup = new THREE.Group();
        boxGroup.name = "DeliveryBox";
        const isBmw = (modelKey === 'bmwgs');
        const boxMat = isBmw ? this.materials.aluminumBox : this.materials.deliveryBoxBlack;
        const boxGeo = new THREE.BoxGeometry(isBmw ? 0.54 : 0.48, 0.45, 0.48);
        const deliveryBox = new THREE.Mesh(boxGeo, boxMat);
        deliveryBox.position.set(0, 0.98, -0.48);
        deliveryBox.castShadow = true;
        boxGroup.add(deliveryBox);

        // Faixa reflexiva no baú
        const stripeGeo = new THREE.BoxGeometry(isBmw ? 0.56 : 0.5, 0.08, 0.5);
        const stripe = new THREE.Mesh(stripeGeo, isBmw ? this.materials.blackMetal : this.materials.vestYellow);
        stripe.position.set(0, 0.98, -0.48);
        boxGroup.add(stripe);

        // Logo / Texto do Baú ("RAPIDÃO")
        const logoPlate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.02), this.materials.deliveryBoxRed);
        logoPlate.position.set(0, 1.0, -0.73);
        boxGroup.add(logoPlate);

        // Suporte metálico do baú preso ao chassi
        const rackGeo = new THREE.BoxGeometry(0.4, 0.04, 0.4);
        const rack = new THREE.Mesh(rackGeo, this.materials.chrome);
        rack.position.set(0, 0.74, -0.48);
        boxGroup.add(rack);

        chassis.add(boxGroup);

        // 12. Piloto (Motoboy)
        const riderGroup = this.createRider();
        riderGroup.position.set(0, 0.65, 0.05);
        chassis.add(riderGroup);

        // Armazena referências para animações
        root.userData = {
            chassis: chassis,
            forkGroup: forkGroup,
            frontWheel: frontWheelGroup,
            rearWheel: rearWheelGroup,
            rider: riderGroup,
            exhaustTip: exhaustTip,
            headlightLight: light,
            modelKey: modelKey,
            paintMesh: tank
        };

        return root;
    },

    // Cria o Personagem Piloto (Motoboy brasileiro com capacete e colete)
    createRider() {
        const rider = new THREE.Group();
        rider.name = "Rider";

        // Tronco com jaqueta / colete reflexivo
        const bodyGeo = new THREE.BoxGeometry(0.36, 0.48, 0.24);
        const torso = new THREE.Mesh(bodyGeo, this.materials.vestYellow);
        torso.position.set(0, 0.38, -0.05);
        torso.rotation.x = 0.25; // levemente inclinado para frente
        rider.add(torso);

        // Detalhe faixa preta / refletor no colete
        const vestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.25), this.materials.blackMetal);
        vestStripe.position.set(0, 0.38, -0.05);
        vestStripe.rotation.x = 0.25;
        rider.add(vestStripe);

        // Cabeça com Capacete
        const helmetGroup = new THREE.Group();
        helmetGroup.position.set(0, 0.72, 0.05);

        const helmetMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 });
        const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), helmetMat);
        helmetGroup.add(helmet);

        // Viseira espelhada preta
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), this.materials.helmetVisor);
        visor.position.set(0, 0.02, 0.11);
        helmetGroup.add(visor);
        rider.add(helmetGroup);

        // Pernas (com calça jeans)
        const legMat = this.materials.jeans;
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.16), legMat);
        legL.position.set(0.16, 0.05, 0.08);
        legL.rotation.x = 0.5;

        const legR = legL.clone();
        legR.position.x = -0.16;
        rider.add(legL);
        rider.add(legR);

        // Braços segurando o guidão
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.08), this.materials.blackMetal);
        armL.position.set(0.22, 0.36, 0.22);
        armL.rotation.x = -0.8;
        armL.rotation.z = -0.2;

        const armR = armL.clone();
        armR.position.x = -0.22;
        armR.rotation.z = 0.2;
        rider.add(armL);
        rider.add(armR);

        return rider;
    },

    // Cria o Personagem para andar a pé pela cidade
    createWalkingCharacter() {
        const char = new THREE.Group();
        char.name = "WalkingCharacter";

        // Tronco em pé com colete refletivo
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.22), this.materials.vestYellow);
        torso.position.set(0, 1.05, 0);
        torso.castShadow = true;
        char.add(torso);

        // Faixa preta refletiva
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.23), this.materials.blackMetal);
        stripe.position.set(0, 1.05, 0);
        char.add(stripe);

        // Cabeça com Capacete
        const helmetGroup = new THREE.Group();
        helmetGroup.position.set(0, 1.45, 0);
        const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.2 }));
        helmetGroup.add(helmet);

        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.14), this.materials.helmetVisor);
        visor.position.set(0, 0.02, 0.11);
        helmetGroup.add(visor);
        char.add(helmetGroup);

        // Pernas com articulação no quadril para animar o caminhar
        const legMat = this.materials.jeans;
        const legPivotL = new THREE.Group();
        legPivotL.position.set(0.12, 0.8, 0);
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.14), legMat);
        legL.position.set(0, -0.36, 0);
        legL.castShadow = true;
        legPivotL.add(legL);
        const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.22), this.materials.blackMetal);
        shoeL.position.set(0, -0.72, 0.04);
        legPivotL.add(shoeL);
        char.add(legPivotL);

        const legPivotR = new THREE.Group();
        legPivotR.position.set(-0.12, 0.8, 0);
        const legR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.14), legMat);
        legR.position.set(0, -0.36, 0);
        legR.castShadow = true;
        legPivotR.add(legR);
        const shoeR = shoeL.clone();
        legPivotR.add(shoeR);
        char.add(legPivotR);

        // Braços com articulação no ombro
        const armPivotL = new THREE.Group();
        armPivotL.position.set(0.24, 1.25, 0);
        const armL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.1), this.materials.blackMetal);
        armL.position.set(0, -0.24, 0);
        armPivotL.add(armL);
        char.add(armPivotL);

        const armPivotR = new THREE.Group();
        armPivotR.position.set(-0.24, 1.25, 0);
        const armR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 0.1), this.materials.blackMetal);
        armR.position.set(0, -0.24, 0);
        armPivotR.add(armR);
        char.add(armPivotR);

        char.userData = {
            legL: legPivotL,
            legR: legPivotR,
            armL: armPivotL,
            armR: armPivotR,
            walkCycle: 0
        };

        return char;
    },

    // Cria Veículos do Trânsito Urbano (Carros, Táxis, Ônibus)
    createTrafficVehicle(type = 'car') {
        const root = new THREE.Group();
        root.name = "TrafficVehicle";

        const carColors = [0xd62828, 0x003049, 0xfdf0d5, 0x669bbc, 0x333333, 0xffffff];
        const color = carColors[Math.floor(Math.random() * carColors.length)];
        const bodyMat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.3, metalness: 0.5 });

        if (type === 'bus') {
            // Ônibus Coletivo
            const busGeo = new THREE.BoxGeometry(2.4, 2.6, 9.0);
            const busMat = new THREE.MeshStandardMaterial({ color: 0x1976d2, roughness: 0.4 });
            const busBody = new THREE.Mesh(busGeo, busMat);
            busBody.position.y = 1.6;
            busBody.castShadow = true;
            root.add(busBody);

            // Janelas do ônibus
            const windowGeo = new THREE.BoxGeometry(2.45, 0.9, 8.0);
            const busWin = new THREE.Mesh(windowGeo, this.materials.glass);
            busWin.position.y = 2.0;
            root.add(busWin);

            // 6 Rodas
            for (let z of [-3.2, 0, 3.2]) {
                for (let x of [-1.15, 1.15]) {
                    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.3, 12), this.materials.tire);
                    wheel.rotation.z = Math.PI / 2;
                    wheel.position.set(x, 0.48, z);
                    root.add(wheel);
                }
            }
            root.userData.length = 9.5;
            root.userData.width = 2.6;
        } else {
            // Carro de Passeio / Sedan
            const chassisGeo = new THREE.BoxGeometry(1.8, 0.75, 4.2);
            const carChassis = new THREE.Mesh(chassisGeo, bodyMat);
            carChassis.position.y = 0.65;
            carChassis.castShadow = true;
            root.add(carChassis);

            // Cabine / Teto
            const cabinGeo = new THREE.BoxGeometry(1.5, 0.65, 2.3);
            const carCabin = new THREE.Mesh(cabinGeo, this.materials.glass);
            carCabin.position.set(0, 1.25, -0.2);
            root.add(carCabin);

            // Faróis Dianteiros
            for (let x of [-0.65, 0.65]) {
                const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.05), this.materials.headlightGlass);
                head.position.set(x, 0.7, 2.11);
                root.add(head);

                // Lanternas Traseiras
                const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.05), this.materials.taillightGlass);
                tail.position.set(x, 0.7, -2.11);
                root.add(tail);
            }

            // 4 Rodas
            for (let z of [-1.3, 1.3]) {
                for (let x of [-0.92, 0.92]) {
                    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 12), this.materials.tire);
                    wheel.rotation.z = Math.PI / 2;
                    wheel.position.set(x, 0.35, z);
                    root.add(wheel);
                }
            }
            root.userData.length = 4.4;
            root.userData.width = 2.0;
        }

        return root;
    },

    // Cria o Ponto de Entrega (Beacon Iluminado / Radar de Destino)
    createDeliveryBeacon() {
        const beaconGroup = new THREE.Group();
        beaconGroup.name = "DeliveryBeacon";

        // Cilindro de luz translúcido que sobe até o céu
        const beamGeo = new THREE.CylinderGeometry(1.8, 2.2, 28, 16, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0x00f59b,
            transparent: true,
            opacity: 0.35,
            side: THREE.DoubleSide
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.y = 14;
        beaconGroup.add(beam);

        // Anel pulsante no chão
        const ringGeo = new THREE.RingGeometry(1.5, 2.6, 24);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f59b, side: THREE.DoubleSide });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.y = 0.08;
        beaconGroup.add(ring);

        // Ícone 3D flutuante e giratório da Entrega (Caixa / Pizza)
        const iconGeo = new THREE.BoxGeometry(1.2, 0.35, 1.2);
        const iconMat = new THREE.MeshStandardMaterial({
            color: 0xffa200,
            emissive: 0xff6600,
            emissiveIntensity: 0.6
        });
        const icon = new THREE.Mesh(iconGeo, iconMat);
        icon.position.y = 2.8;
        beaconGroup.add(icon);

        beaconGroup.userData = {
            beam: beam,
            ring: ring,
            icon: icon
        };

        return beaconGroup;
    },

    // Cria Árvores para calçadas
    createTree() {
        const tree = new THREE.Group();
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.2, 8), this.materials.bark);
        trunk.position.y = 1.1;
        trunk.castShadow = true;
        tree.add(trunk);

        const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 1), this.materials.leaves);
        foliage.position.y = 2.8;
        foliage.castShadow = true;
        tree.add(foliage);
        return tree;
    },

    // Cria Poste de Luz com iluminação funcional
    createStreetLight() {
        const post = new THREE.Group();
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 6.0, 8), this.materials.blackMetal);
        pole.position.y = 3.0;
        pole.castShadow = true;
        post.add(pole);

        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.08), this.materials.blackMetal);
        arm.position.set(0.55, 5.9, 0);
        post.add(arm);

        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.2), this.materials.headlightGlass);
        lamp.position.set(1.1, 5.85, 0);
        post.add(lamp);

        return post;
    },

    // Cria Casas, Sobrados e Estabelecimentos Comerciais Ultra Realistas
    createRealisticHouse(w, d, h, type = 'sobrado', colorHex = 0xf0ede6) {
        const root = new THREE.Group();
        root.name = "RealisticHouse";

        const wallMat = new THREE.MeshStandardMaterial({
            color: colorHex,
            roughness: 0.85,
            metalness: 0.15
        });

        // 1. Corpo Principal das Paredes
        const bodyGeo = new THREE.BoxGeometry(w, h, d);
        const houseBody = new THREE.Mesh(bodyGeo, wallMat);
        houseBody.position.y = h / 2;
        houseBody.castShadow = true;
        houseBody.receiveShadow = true;
        root.add(houseBody);

        // 2. Telhado Colonial ou Comercial
        if (type === 'sobrado' || type === 'house') {
            const roofPitch = 0.38; // Inclinação das telhas
            const roofDepthPart = (d * 0.5) / Math.cos(roofPitch) + 0.8;
            const roofWidth = w + 1.4;

            // Telha dianteira
            const roofGeoF = new THREE.BoxGeometry(roofWidth, 0.22, roofDepthPart);
            const roofF = new THREE.Mesh(roofGeoF, this.materials.roofTile);
            roofF.rotation.x = roofPitch;
            roofF.position.set(0, h + Math.sin(roofPitch) * (roofDepthPart * 0.45) - 0.2, (d * 0.26));
            roofF.castShadow = true;
            root.add(roofF);

            // Telha traseira
            const roofB = new THREE.Mesh(roofGeoF, this.materials.roofTile);
            roofB.rotation.x = -roofPitch;
            roofB.position.set(0, h + Math.sin(roofPitch) * (roofDepthPart * 0.45) - 0.2, -(d * 0.26));
            roofB.castShadow = true;
            root.add(roofB);

            // Cumeeira central
            const ridge = new THREE.Mesh(new THREE.BoxGeometry(roofWidth + 0.1, 0.2, 0.4), this.materials.roofTile);
            ridge.position.set(0, h + Math.sin(roofPitch) * (roofDepthPart * 0.9) - 0.2, 0);
            root.add(ridge);

            // Moldura de beiral branca
            const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.35, d + 1.2), this.materials.sidewalk);
            trim.position.set(0, h, 0);
            root.add(trim);

            // 3. Garagem Residencial Térrea (Portão Basculante)
            const gateGeo = new THREE.BoxGeometry(5.2, 2.7, 0.15);
            const gate = new THREE.Mesh(gateGeo, this.materials.gateMetal);
            gate.position.set(-w * 0.22, 1.35, d / 2 + 0.08);
            gate.castShadow = true;
            root.add(gate);

            // Frisos horizontais no portão
            for (let fz = 0.5; fz <= 2.4; fz += 0.5) {
                const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.05, 0.18), this.materials.blackMetal);
                stripe.position.set(-w * 0.22, fz, d / 2 + 0.1);
                root.add(stripe);
            }

            // 4. Porta Social de Entrada
            const doorGeo = new THREE.BoxGeometry(1.3, 2.4, 0.12);
            const door = new THREE.Mesh(doorGeo, this.materials.doorWood);
            door.position.set(w * 0.24, 1.2, d / 2 + 0.08);
            door.castShadow = true;
            root.add(door);

            // Puxador da porta dourado
            const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), this.materials.rimGold);
            handle.position.set(w * 0.24 - 0.45, 1.2, d / 2 + 0.18);
            root.add(handle);

            // 5. Sacada / Varanda com Guarda-Corpo no 1º Andar (y ~ 5m)
            const balconyFloor = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, 0.25, 2.0), this.materials.sidewalk);
            balconyFloor.position.set(-w * 0.15, 4.6, d / 2 + 1.0);
            balconyFloor.castShadow = true;
            root.add(balconyFloor);

            // Guarda-corpo de ferro da sacada
            const railGeo = new THREE.BoxGeometry(w * 0.55, 1.05, 0.08);
            const railing = new THREE.Mesh(railGeo, this.materials.fenceMetal);
            railing.position.set(-w * 0.15, 5.25, d / 2 + 2.0);
            root.add(railing);

            // Janelão de correr da sacada
            const balconyWindow = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.4, 0.15), this.materials.windowGlass);
            balconyWindow.position.set(-w * 0.15, 5.8, d / 2 + 0.08);
            root.add(balconyWindow);

            // Janela do quarto ao lado
            const winGeo = new THREE.BoxGeometry(2.0, 1.6, 0.15);
            const win2 = new THREE.Mesh(winGeo, this.materials.windowGlass);
            win2.position.set(w * 0.24, 5.4, d / 2 + 0.08);
            root.add(win2);

            // Peitoril da janela
            const sill = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.25), this.materials.sidewalk);
            sill.position.set(w * 0.24, 4.55, d / 2 + 0.14);
            root.add(sill);

        } else {
            // Edifício Comercial ou Loja
            // Platibanda moderna
            const parapet = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 1.2, d + 0.6), this.materials.sidewalk);
            parapet.position.set(0, h + 0.6, 0);
            root.add(parapet);

            // Vitrine grande de vidro no térreo
            const shopFront = new THREE.Mesh(new THREE.BoxGeometry(w * 0.75, 3.2, 0.15), this.materials.windowGlass);
            shopFront.position.set(0, 1.6, d / 2 + 0.08);
            root.add(shopFront);

            // Toldo retrátil listrado projetado para frente da loja
            const awningGroup = new THREE.Group();
            const awningW = w * 0.8;
            const numStripes = 8;
            const stripeW = awningW / numStripes;

            for (let s = 0; s < numStripes; s++) {
                const mat = (s % 2 === 0) ? this.materials.awningRed : this.materials.awningWhite;
                const stripeMesh = new THREE.Mesh(new THREE.BoxGeometry(stripeW, 0.1, 2.6), mat);
                stripeMesh.position.set(-awningW / 2 + stripeW * (s + 0.5), 0, 1.3);
                awningGroup.add(stripeMesh);
            }
            awningGroup.rotation.x = 0.25;
            awningGroup.position.set(0, 3.4, d / 2);
            root.add(awningGroup);

            // Janelas dos andares superiores com persianas
            for (let y = 6.0; y < h - 2.0; y += 3.5) {
                for (let x of [-w * 0.28, 0, w * 0.28]) {
                    const win = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 0.15), this.materials.windowGlass);
                    win.position.set(x, y, d / 2 + 0.08);
                    root.add(win);
                }
            }
        }

        // 6. Muro e Grade Perimetral Frontal (A BARREIRA FÍSICA PROTETORA)
        const wallGroup = new THREE.Group();
        const wallDepth = d / 2 + 3.8;

        // Mureta de alvenaria frontal
        const wallBase = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.85, 0.4), this.materials.wallBrick);
        wallBase.position.set(0, 0.425, wallDepth);
        wallBase.castShadow = true;
        wallGroup.add(wallBase);

        // Grade de proteção de ferro sobre a mureta
        const fence = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 1.1, 0.08), this.materials.fenceMetal);
        fence.position.set(0, 1.4, wallDepth);
        wallGroup.add(fence);

        // Pilares de concreto nas extremidades
        for (let px of [-(w + 1.5) / 2, (w + 1.5) / 2]) {
            const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.1, 0.7), this.materials.sidewalk);
            pillar.position.set(px, 1.05, wallDepth);
            pillar.castShadow = true;
            wallGroup.add(pillar);

            // Luminária no topo do pilar
            const lampTop = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), this.materials.headlightGlass);
            lampTop.position.set(px, 2.25, wallDepth);
            wallGroup.add(lampTop);
        }

        root.add(wallGroup);

        return root;
    }
};

window.Models = Models;
