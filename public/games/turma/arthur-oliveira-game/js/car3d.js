// ==========================================
// MODELAGEM E FÍSICA DOS VEÍCULOS EM 3D REAL (THREE.JS)
// ==========================================

const CAR_DATABASE_3D = [
  {
    id: 'viper_neon',
    name: 'Viper Neon GT 3D',
    desc: 'Esportivo veloz com tração traseira, aerofólio e nitro duplo.',
    price: 0,
    unlocked: true,
    color: 0x00f3ff,
    accentColor: 0xff007f,
    roughness: 0.2,
    metalness: 0.8,
    baseStats: { speed: 65, accel: 60, handling: 70, nitro: 60 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  },
  {
    id: 'phantom_cyber',
    name: 'Phantom Cyber 2077 3D',
    desc: 'Protótipo aerodinâmico futurista com asas duplas e estabilidade máxima.',
    price: 800,
    unlocked: false,
    color: 0x8a2be2,
    accentColor: 0x00f3ff,
    roughness: 0.15,
    metalness: 0.9,
    baseStats: { speed: 78, accel: 72, handling: 88, nitro: 70 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  },
  {
    id: 'thunder_v8',
    name: 'Thunder Muscle V8 3D',
    desc: 'Muscle car brutal com motor supercharger gigante sobre o capô.',
    price: 1500,
    unlocked: false,
    color: 0xdd1122,
    accentColor: 0xffcc00,
    roughness: 0.3,
    metalness: 0.7,
    baseStats: { speed: 85, accel: 90, handling: 58, nitro: 80 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  },
  {
    id: 'apex_hyper',
    name: 'Apex Hypercar 3D',
    desc: 'Protótipo hipercarro estilo Le Mans com velocidade supersônica.',
    price: 3000,
    unlocked: false,
    color: 0x00ff88,
    accentColor: 0x00e1ff,
    roughness: 0.1,
    metalness: 0.95,
    baseStats: { speed: 96, accel: 94, handling: 92, nitro: 95 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  }
];

class Car3DBuilder {
  static createPlayerCar(carData) {
    const group = new THREE.Group();

    // Materiais
    const bodyMat = new THREE.MeshStandardMaterial({
      color: carData.color,
      roughness: carData.roughness || 0.2,
      metalness: carData.metalness || 0.8
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: carData.accentColor,
      roughness: 0.3,
      metalness: 0.7
    });

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0a101f,
      roughness: 0.05,
      metalness: 0.9,
      transparent: true,
      opacity: 0.88
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x111115,
      roughness: 0.6,
      metalness: 0.2
    });

    // 1. Chassi Inferior (Base)
    const baseGeo = new THREE.BoxGeometry(2.0, 0.45, 4.4);
    const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
    baseMesh.position.y = 0.55;
    group.add(baseMesh);

    // 2. Cabine com Vidros (Teto e Parabrisas)
    const cabinGeo = new THREE.BoxGeometry(1.6, 0.55, 2.2);
    const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
    cabinMesh.position.set(0, 0.95, -0.2);
    group.add(cabinMesh);

    // Teto pintado
    const roofGeo = new THREE.BoxGeometry(1.5, 0.08, 1.8);
    const roofMesh = new THREE.Mesh(roofGeo, bodyMat);
    roofMesh.position.set(0, 1.25, -0.2);
    group.add(roofMesh);

    // 3. Capô e Frente Aerodinâmica
    const hoodGeo = new THREE.BoxGeometry(1.85, 0.25, 1.3);
    const hoodMesh = new THREE.Mesh(hoodGeo, bodyMat);
    hoodMesh.position.set(0, 0.65, 1.4);
    group.add(hoodMesh);

    // Faixa de corrida central
    const stripeGeo = new THREE.BoxGeometry(0.35, 0.02, 4.2);
    const stripeMesh = new THREE.Mesh(stripeGeo, accentMat);
    stripeMesh.position.set(0, 0.79, 0);
    group.add(stripeMesh);

    // 4. Detalhes específicos de cada modelo
    if (carData.id === 'thunder_v8') {
      // Supercharger gigante no capô
      const blowerGeo = new THREE.BoxGeometry(0.55, 0.35, 0.7);
      const blowerMesh = new THREE.Mesh(blowerGeo, carbonMat);
      blowerMesh.position.set(0, 0.9, 1.2);
      group.add(blowerMesh);

      const scoopGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.55, 12);
      scoopGeo.rotateZ(Math.PI / 2);
      const scoopMesh = new THREE.Mesh(scoopGeo, accentMat);
      scoopMesh.position.set(0, 1.05, 1.45);
      group.add(scoopMesh);
    } else {
      // Aerofólio / Spoiler Traseiro Esportivo
      const wingGeo = new THREE.BoxGeometry(2.1, 0.08, 0.45);
      const wingMesh = new THREE.Mesh(wingGeo, accentMat);
      wingMesh.position.set(0, 1.25, -2.0);
      group.add(wingMesh);

      // Suportes do Aerofólio
      const postGeo = new THREE.BoxGeometry(0.08, 0.4, 0.15);
      const postL = new THREE.Mesh(postGeo, carbonMat);
      postL.position.set(-0.65, 1.05, -2.0);
      group.add(postL);
      const postR = new THREE.Mesh(postGeo, carbonMat);
      postR.position.set(0.65, 1.05, -2.0);
      group.add(postR);
    }

    // 5. Faróis Dianteiros com Brilho Neon Emissivo
    const headMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
    const headGeo = new THREE.BoxGeometry(0.4, 0.15, 0.08);
    const headL = new THREE.Mesh(headGeo, headMat);
    headL.position.set(-0.7, 0.6, 2.22);
    group.add(headL);
    const headR = new THREE.Mesh(headGeo, headMat);
    headR.position.set(0.7, 0.6, 2.22);
    group.add(headR);

    // 6. Lanterna Traseira Neon Contínua
    const tailMat = new THREE.MeshBasicMaterial({ color: 0xff0044 });
    const tailGeo = new THREE.BoxGeometry(1.8, 0.12, 0.08);
    const tailMesh = new THREE.Mesh(tailGeo, tailMat);
    tailMesh.position.set(0, 0.6, -2.22);
    group.add(tailMesh);

    // 7. 4 Rodas 3D Funcionais
    const wheels = [];
    const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 16);
    wheelGeo.rotateZ(Math.PI / 2);

    const tireMat = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.9 });
    const rimMat = new THREE.MeshStandardMaterial({ color: carData.accentColor, metalness: 0.9, roughness: 0.2 });

    const wheelPositions = [
      { x: -1.05, y: 0.42, z: 1.3, isFront: true },   // Dianteira Esquerda
      { x: 1.05, y: 0.42, z: 1.3, isFront: true },    // Dianteira Direita
      { x: -1.05, y: 0.42, z: -1.3, isFront: false }, // Traseira Esquerda
      { x: 1.05, y: 0.42, z: -1.3, isFront: false }   // Traseira Direita
    ];

    wheelPositions.forEach((pos) => {
      const wheelHub = new THREE.Group();
      wheelHub.position.set(pos.x, pos.y, pos.z);

      const tire = new THREE.Mesh(wheelGeo, tireMat);
      wheelHub.add(tire);

      // Calota / Roda de liga leve neon
      const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 12);
      rimGeo.rotateZ(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wheelHub.add(rim);

      group.add(wheelHub);
      wheels.push({ hub: wheelHub, tire: tire, isFront: pos.isFront });
    });
    group.userData.wheels = wheels;

    // 8. Chamas de Escape do Nitro (Ocultas inicialmente)
    const flameGeo = new THREE.ConeGeometry(0.18, 1.2, 12);
    flameGeo.rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      transparent: true,
      opacity: 0.9
    });

    const flameL = new THREE.Mesh(flameGeo, flameMat);
    flameL.position.set(-0.55, 0.45, -2.7);
    flameL.visible = false;
    group.add(flameL);

    const flameR = new THREE.Mesh(flameGeo, flameMat);
    flameR.position.set(0.55, 0.45, -2.7);
    flameR.visible = false;
    group.add(flameR);

    group.userData.nitroFlames = [flameL, flameR];

    // 9. Cúpula do Escudo Protetor (Oculto inicialmente)
    const shieldGeo = new THREE.SphereGeometry(2.8, 16, 16);
    const shieldMat = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.y = 0.8;
    shieldMesh.visible = false;
    group.add(shieldMesh);
    group.userData.shieldMesh = shieldMesh;

    // 10. Neon Underglow (Luz sob o carro)
    const underLight = new THREE.PointLight(carData.color, 1.8, 7);
    underLight.position.set(0, 0.2, 0);
    group.add(underLight);

    return group;
  }

  static createTrafficCar(type) {
    const group = new THREE.Group();

    if (type === 'truck') {
      // Caminhão Cyber Longo
      const cabMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.4, metalness: 0.6 });
      const trailerMat = new THREE.MeshStandardMaterial({ color: 0xbdc3c7, roughness: 0.5, metalness: 0.3 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x111, roughness: 0.1 });

      // Cabine
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.8, 2.2), cabMat);
      cab.position.set(0, 1.2, 3.0);
      group.add(cab);

      // Parabrisa Cabine
      const glass = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.7, 0.1), glassMat);
      glass.position.set(0, 1.6, 4.11);
      group.add(glass);

      // Baú / Container
      const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 6.2), trailerMat);
      trailer.position.set(0, 1.6, -1.5);
      group.add(trailer);

      // Lanterna traseira
      const tail = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 0.1), new THREE.MeshBasicMaterial({ color: 0xff0000 }));
      tail.position.set(0, 0.6, -4.62);
      group.add(tail);

    } else if (type === 'police') {
      // Viatura Policial Cyber
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x05070c, roughness: 0.2, metalness: 0.8 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x0a101f, roughness: 0.1 });

      // Chassi
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.5, 4.4), bodyMat);
      body.position.y = 0.55;
      group.add(body);

      // Portas brancas
      const doors = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.48, 1.8), whiteMat);
      doors.position.set(0, 0.55, 0);
      group.add(doors);

      // Cabine
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.2), glassMat);
      cabin.position.set(0, 0.95, -0.2);
      group.add(cabin);

      // Giroflex Policial (Luzes Vermelha e Azul)
      const sirenBar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.15, 0.3), new THREE.MeshBasicMaterial({ color: 0x222 }));
      sirenBar.position.set(0, 1.3, -0.2);
      group.add(sirenBar);

      const sirenBlue = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.25), new THREE.MeshBasicMaterial({ color: 0x00f3ff }));
      sirenBlue.position.set(-0.35, 1.32, -0.2);
      group.add(sirenBlue);

      const sirenRed = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.25), new THREE.MeshBasicMaterial({ color: 0xff0044 }));
      sirenRed.position.set(0.35, 1.32, -0.2);
      group.add(sirenRed);

      group.userData.sirenLights = [sirenBlue, sirenRed];

    } else {
      // Carro Comum / Sedan / Esportivo
      const colors = [0x2980b9, 0xe74c3c, 0xf39c12, 0x8e44ad, 0x16a085];
      const carColor = colors[Math.floor(Math.random() * colors.length)];
      const bodyMat = new THREE.MeshStandardMaterial({ color: carColor, roughness: 0.3, metalness: 0.6 });
      const glassMat = new THREE.MeshStandardMaterial({ color: 0x111, roughness: 0.1 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.5, 4.2), bodyMat);
      body.position.y = 0.55;
      group.add(body);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.52, 2.1), glassMat);
      cabin.position.set(0, 0.95, -0.2);
      group.add(cabin);

      // Lanternas Traseiras
      const tail = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 0.1), new THREE.MeshBasicMaterial({ color: 0xff1122 }));
      tail.position.set(0, 0.55, -2.11);
      group.add(tail);
    }

    return group;
  }
}
