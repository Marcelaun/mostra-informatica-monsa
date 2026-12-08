/**
 * MODELOS 3D PROCEDURAIS EM THREE.JS
 * Criação detalhada das motos (Titan 160, XRE 300, XT 660 Meiota, Hornet)
 * e do piloto animado (braços, pernas, postura no grau e manobras).
 */

class MotoModels {
  constructor() {
    this.bikeData = {
      titan160: {
        name: 'CG Titan 160',
        desc: 'A clássica do corre! Ágil, leve e perfeita para aprender o grau.',
        price: 0,
        unlocked: true,
        scale: 1.0,
        accel: 24,
        maxSpeed: 145,
        wheelieBalance: 0.95,
        defaultColor: 0xdc2626
      },
      xre300: {
        name: 'XRE 300 Rally',
        desc: 'Trail altinha, suspensão macia e sobe em qualquer calçada.',
        price: 2500,
        unlocked: false,
        scale: 1.1,
        accel: 28,
        maxSpeed: 160,
        wheelieBalance: 1.05,
        defaultColor: 0x2563eb
      },
      xt660: {
        name: 'XT 660 Meiota',
        desc: 'O trator do asfalto! Torque bruto, empina só no acelerador.',
        price: 5000,
        unlocked: false,
        scale: 1.15,
        accel: 36,
        maxSpeed: 190,
        wheelieBalance: 1.18,
        defaultColor: 0x09090b
      },
      hornet: {
        name: 'Hornet 600 4 Caneco',
        desc: 'O som inconfundível dos 4 cilindros cantando alto na avenida.',
        price: 9000,
        unlocked: false,
        scale: 1.12,
        accel: 44,
        maxSpeed: 230,
        wheelieBalance: 1.12,
        defaultColor: 0xeab308
      }
    };
  }

  // Cria a moto completa com rodas, chassi, motor, guidão, placa e escape
  createBike(bikeKey, options = {}) {
    const config = this.bikeData[bikeKey] || this.bikeData.titan160;
    const bikeGroup = new THREE.Group();
    bikeGroup.name = 'bikeRoot';

    const motoColor = options.color || config.defaultColor;
    const hasPlate = options.hasPlate !== undefined ? options.hasPlate : true;
    const hasMirrors = options.hasMirrors !== undefined ? options.hasMirrors : true;

    // Materiais compartilhados
    const bodyMat = new THREE.MeshStandardMaterial({
      color: motoColor,
      roughness: 0.25,
      metalness: 0.65
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1f242e,
      roughness: 0.5,
      metalness: 0.8
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdddddd,
      roughness: 0.1,
      metalness: 0.95
    });

    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.85
    });

    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x222222,
      roughness: 0.3,
      metalness: 0.85
    });

    const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });

    // 1. CHASSI CENTRAL
    const frameGeo = new THREE.BoxGeometry(0.35, 0.45, 1.4);
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.set(0, 0.65, 0);
    frame.castShadow = true;
    bikeGroup.add(frame);

    // 2. MOTOR (Bloco cromado + aletas)
    const engineGeo = new THREE.BoxGeometry(0.32, 0.35, 0.5);
    const engine = new THREE.Mesh(engineGeo, chromeMat);
    engine.position.set(0, 0.45, 0.1);
    engine.castShadow = true;
    bikeGroup.add(engine);

    // Cabeçote / Cilindro
    const cylGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.28, 12);
    const cyl = new THREE.Mesh(cylGeo, frameMat);
    cyl.position.set(0, 0.72, 0.15);
    cyl.rotation.x = 0.25;
    bikeGroup.add(cyl);

    // 3. TANQUE DE COMBUSTÍVEL
    const tankGeo = new THREE.BoxGeometry(0.42, 0.35, 0.75);
    const tank = new THREE.Mesh(tankGeo, bodyMat);
    tank.position.set(0, 0.92, 0.15);
    tank.name = 'motoBodyTank';
    bikeGroup.add(tank);

    // 4. BANCO DO PILOTO
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
    const seatGeo = new THREE.BoxGeometry(0.34, 0.14, 0.85);
    const seat = new THREE.Mesh(seatGeo, seatMat);
    seat.position.set(0, 0.93, -0.45);
    bikeGroup.add(seat);

    // 5. CARENAGEM TRASEIRA / RABETA
    const tailGeo = new THREE.BoxGeometry(0.3, 0.16, 0.6);
    const tail = new THREE.Mesh(tailGeo, bodyMat);
    tail.position.set(0, 0.95, -0.85);
    tail.rotation.x = -0.15;
    tail.name = 'motoBodyTail';
    bikeGroup.add(tail);

    // Lanterna Traseira
    const tailLightGeo = new THREE.BoxGeometry(0.18, 0.08, 0.04);
    const tailLight = new THREE.Mesh(tailLightGeo, tailLightMat);
    tailLight.position.set(0, 0.94, -1.16);
    bikeGroup.add(tailLight);

    // 6. SUPORTE DA PLACA (Onde rala no asfalto!)
    const plateGroup = new THREE.Group();
    plateGroup.position.set(0, 0.78, -1.22);
    plateGroup.name = 'plateGroup';

    if (hasPlate) {
      const plateHolderGeo = new THREE.BoxGeometry(0.06, 0.28, 0.04);
      const plateHolder = new THREE.Mesh(plateHolderGeo, frameMat);
      plateGroup.add(plateHolder);

      // Placa Mercosul branca com azul
      const plateGeo = new THREE.BoxGeometry(0.32, 0.22, 0.02);
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9 });
      const plateMesh = new THREE.Mesh(plateGeo, plateMat);
      plateMesh.position.set(0, -0.05, -0.02);
      plateGroup.add(plateMesh);

      // Faixa azul
      const stripeGeo = new THREE.BoxGeometry(0.32, 0.06, 0.025);
      const stripeMat = new THREE.MeshBasicMaterial({ color: 0x0044cc });
      const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
      stripeMesh.position.set(0, 0.03, -0.02);
      plateGroup.add(stripeMesh);
    }
    bikeGroup.add(plateGroup);

    // Ponto exato onde saem faíscas ao raspar a traseira
    const scrapePoint = new THREE.Object3D();
    scrapePoint.name = 'scrapePoint';
    scrapePoint.position.set(0, 0.70, -1.25);
    bikeGroup.add(scrapePoint);

    // 7. ESCAPAMENTO (Curva + ponteira cromada)
    const exhaustMat = options.exhaust === 'torbal' || options.exhaust === 'dore' ? chromeMat : frameMat;
    const exhaustPipeGeo = new THREE.CylinderGeometry(0.045, 0.055, 1.1, 12);
    const exhaustPipe = new THREE.Mesh(exhaustPipeGeo, exhaustMat);
    exhaustPipe.position.set(0.24, 0.45, -0.45);
    exhaustPipe.rotation.x = 1.45;
    bikeGroup.add(exhaustPipe);

    // Ponteira esportiva
    const tipGeo = new THREE.CylinderGeometry(0.07, 0.06, 0.4, 12);
    const tip = new THREE.Mesh(tipGeo, exhaustMat);
    tip.position.set(0.26, 0.52, -0.95);
    tip.rotation.x = 1.45;
    bikeGroup.add(tip);

    // 8. RODA TRASEIRA
    const rearWheelGroup = new THREE.Group();
    rearWheelGroup.position.set(0, 0.38, -0.85);
    rearWheelGroup.name = 'rearWheel';

    const tireGeo = new THREE.TorusGeometry(0.36, 0.09, 14, 28);
    const rearTire = new THREE.Mesh(tireGeo, tireMat);
    rearTire.castShadow = true;
    rearWheelGroup.add(rearTire);

    const rimGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16);
    const rearRim = new THREE.Mesh(rimGeo, rimMat);
    rearRim.rotation.z = Math.PI / 2;
    rearWheelGroup.add(rearRim);

    // Balança traseira ligando roda ao chassi
    const swingArmGeo = new THREE.BoxGeometry(0.06, 0.08, 0.85);
    const swingArmL = new THREE.Mesh(swingArmGeo, frameMat);
    swingArmL.position.set(-0.16, 0.45, -0.45);
    const swingArmR = new THREE.Mesh(swingArmGeo, frameMat);
    swingArmR.position.set(0.16, 0.45, -0.45);
    bikeGroup.add(swingArmL);
    bikeGroup.add(swingArmR);

    bikeGroup.add(rearWheelGroup);

    // 9. GARFO DIANTEIRO & GUIDÃO (Direção)
    const steerGroup = new THREE.Group();
    steerGroup.position.set(0, 0.75, 0.7);
    steerGroup.name = 'steerGroup';

    // Garfos telescópicos
    const forkGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.8, 10);
    const forkL = new THREE.Mesh(forkGeo, chromeMat);
    forkL.position.set(-0.16, -0.22, 0.12);
    forkL.rotation.x = -0.32;
    const forkR = new THREE.Mesh(forkGeo, chromeMat);
    forkR.position.set(0.16, -0.22, 0.12);
    forkR.rotation.x = -0.32;
    steerGroup.add(forkL);
    steerGroup.add(forkR);

    // Farol dianteiro
    const headlightGeo = new THREE.BoxGeometry(0.24, 0.24, 0.18);
    const headlight = new THREE.Mesh(headlightGeo, bodyMat);
    headlight.position.set(0, 0.2, 0.18);
    const bulbGeo = new THREE.PlaneGeometry(0.2, 0.18);
    const bulb = new THREE.Mesh(bulbGeo, lightMat);
    bulb.position.set(0, 0.2, 0.28);
    steerGroup.add(headlight);
    steerGroup.add(bulb);

    // Guidão
    const handleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.95, 12);
    const handleBar = new THREE.Mesh(handleGeo, chromeMat);
    handleBar.rotation.z = Math.PI / 2;
    handleBar.position.set(0, 0.35, 0.05);
    steerGroup.add(handleBar);

    // Manoplas
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const gripGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.16, 10);
    const gripL = new THREE.Mesh(gripGeo, gripMat);
    gripL.rotation.z = Math.PI / 2;
    gripL.position.set(-0.42, 0.35, 0.05);
    const gripR = new THREE.Mesh(gripGeo, gripMat);
    gripR.rotation.z = Math.PI / 2;
    gripR.position.set(0.42, 0.35, 0.05);
    steerGroup.add(gripL);
    steerGroup.add(gripR);

    // Retrovisores
    if (hasMirrors) {
      const mirrorStemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8);
      const mirrorGlassGeo = new THREE.CircleGeometry(0.06, 12);
      const mirrorGlassMat = new THREE.MeshBasicMaterial({ color: 0x99ccff });

      const mirrorL = new THREE.Mesh(mirrorStemGeo, frameMat);
      mirrorL.position.set(-0.35, 0.48, 0.05);
      mirrorL.rotation.z = -0.3;
      const glassL = new THREE.Mesh(mirrorGlassGeo, mirrorGlassMat);
      glassL.position.set(-0.4, 0.58, 0.05);
      glassL.rotation.y = Math.PI;

      const mirrorR = new THREE.Mesh(mirrorStemGeo, frameMat);
      mirrorR.position.set(0.35, 0.48, 0.05);
      mirrorR.rotation.z = 0.3;
      const glassR = new THREE.Mesh(mirrorGlassGeo, mirrorGlassMat);
      glassR.position.set(0.4, 0.58, 0.05);
      glassR.rotation.y = Math.PI;

      steerGroup.add(mirrorL);
      steerGroup.add(glassL);
      steerGroup.add(mirrorR);
      steerGroup.add(glassR);
    }

    // 10. RODA DIANTEIRA (presa ao grupo de direção)
    const frontWheelGroup = new THREE.Group();
    frontWheelGroup.position.set(0, -0.4, 0.28);
    frontWheelGroup.name = 'frontWheel';

    const frontTire = new THREE.Mesh(tireGeo, tireMat);
    frontTire.castShadow = true;
    frontWheelGroup.add(frontTire);

    const frontRim = new THREE.Mesh(rimGeo, rimMat);
    frontRim.rotation.z = Math.PI / 2;
    frontWheelGroup.add(frontRim);

    steerGroup.add(frontWheelGroup);
    bikeGroup.add(steerGroup);

    // 11. PILOTO / PERSONAGEM 3D
    const rider = this.createRider(options.riderStyle || 'helmet');
    rider.position.set(0, 0.88, -0.35);
    bikeGroup.add(rider);

    return bikeGroup;
  }

  // Criação do Piloto (corpo, braços, pernas, capacete ou boné de quebrada)
  createRider(style = 'helmet') {
    const riderGroup = new THREE.Group();
    riderGroup.name = 'riderRoot';

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xbc8a5f, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 }); // Camisa de quebrada
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }); // Bermuda/calça escura
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }); // Tênis branco

    // Tronco / Camisa
    const torsoGeo = new THREE.BoxGeometry(0.38, 0.52, 0.26);
    const torso = new THREE.Mesh(torsoGeo, shirtMat);
    torso.position.set(0, 0.42, 0);
    torso.rotation.x = 0.25; // Leve inclinação para frente
    torso.castShadow = true;
    riderGroup.add(torso);

    // Cabeça
    const headGroup = new THREE.Group();
    headGroup.name = 'riderHead';
    headGroup.position.set(0, 0.8, 0.12);

    if (style === 'helmet') {
      // Capacete San Marino / Taurus com viseira espelhada
      const helmetMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.4 });
      const helmetGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const helmet = new THREE.Mesh(helmetGeo, helmetMat);
      headGroup.add(helmet);

      // Viseira cromada/fumê
      const visorGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16, 1, false, -Math.PI / 3, (2 * Math.PI) / 3);
      const visorMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.9, roughness: 0.1 });
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.position.set(0, 0, 0.05);
      visor.rotation.y = Math.PI / 2;
      headGroup.add(visor);
    } else {
      // Piloto de boné pra trás
      const headGeo = new THREE.SphereGeometry(0.15, 14, 14);
      const head = new THREE.Mesh(headGeo, skinMat);
      headGroup.add(head);

      // Boné virado pra trás
      const capMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
      const capDomeGeo = new THREE.SphereGeometry(0.16, 14, 14, 0, Math.PI * 2, 0, Math.PI / 2);
      const capDome = new THREE.Mesh(capDomeGeo, capMat);
      capDome.position.set(0, 0.05, 0);
      headGroup.add(capDome);

      // Aba do boné pra trás
      const brimGeo = new THREE.BoxGeometry(0.18, 0.02, 0.15);
      const brim = new THREE.Mesh(brimGeo, capMat);
      brim.position.set(0, 0.06, -0.16);
      brim.rotation.x = -0.15;
      headGroup.add(brim);
    }
    riderGroup.add(headGroup);

    // Braços segurando o guidão
    const armGeo = new THREE.CylinderGeometry(0.06, 0.05, 0.45, 10);

    const leftArm = new THREE.Mesh(armGeo, shirtMat);
    leftArm.position.set(-0.25, 0.52, 0.35);
    leftArm.rotation.x = 1.1;
    leftArm.rotation.z = -0.3;
    leftArm.name = 'armLeft';
    riderGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeo, shirtMat);
    rightArm.position.set(0.25, 0.52, 0.35);
    rightArm.rotation.x = 1.1;
    rightArm.rotation.z = 0.3;
    rightArm.name = 'armRight';
    riderGroup.add(rightArm);

    // Pernas nas pedaleiras
    const legGeo = new THREE.CylinderGeometry(0.08, 0.06, 0.5, 10);

    const leftLeg = new THREE.Mesh(legGeo, pantsMat);
    leftLeg.position.set(-0.22, 0.15, 0.05);
    leftLeg.rotation.x = 0.6;
    leftLeg.rotation.z = -0.2;
    leftLeg.name = 'legLeft';
    riderGroup.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, pantsMat);
    rightLeg.position.set(0.22, 0.15, 0.05);
    rightLeg.rotation.x = 0.6;
    rightLeg.rotation.z = 0.2;
    rightLeg.name = 'legRight';
    riderGroup.add(rightLeg);

    // Tênis nos pés
    const shoeGeo = new THREE.BoxGeometry(0.11, 0.09, 0.2);
    const shoeL = new THREE.Mesh(shoeGeo, shoeMat);
    shoeL.position.set(-0.25, -0.1, 0.2);
    shoeL.name = 'shoeLeft';
    riderGroup.add(shoeL);

    const shoeR = new THREE.Mesh(shoeGeo, shoeMat);
    shoeR.position.set(0.25, -0.1, 0.2);
    shoeR.name = 'shoeRight';
    riderGroup.add(shoeR);

    return riderGroup;
  }
}

window.motoModels = new MotoModels();
