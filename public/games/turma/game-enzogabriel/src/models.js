// Rancho do Boiadeiro 3D - Construtor Procedural de Modelos 3D com Three.js

const RanchModels = {
  // Paletas de materiais compartilhados para alta performance
  materials: {
    woodPlank: new THREE.MeshLambertMaterial({ color: 0x8b5a2b }),
    woodDark: new THREE.MeshLambertMaterial({ color: 0x4a2e1b }),
    woodPost: new THREE.MeshLambertMaterial({ color: 0x6e4726 }),
    roofRed: new THREE.MeshLambertMaterial({ color: 0x992d22 }),
    metalGrey: new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.6, roughness: 0.4 }),
    water: new THREE.MeshStandardMaterial({ 
      color: 0x29b6f6, 
      roughness: 0.1, 
      metalness: 0.1, 
      transparent: true, 
      opacity: 0.85 
    }),
    hay: new THREE.MeshLambertMaterial({ color: 0xe6b800 }),
    salt: new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }),
    leafYellow: new THREE.MeshLambertMaterial({ color: 0xfacc15 }), // Ipê Amarelo
    leafPink: new THREE.MeshLambertMaterial({ color: 0xf472b6 }),   // Ipê Rosa
    leafGreen: new THREE.MeshLambertMaterial({ color: 0x2e7d32 }),  // Eucalipto / Mata
    bark: new THREE.MeshLambertMaterial({ color: 0x543d2b }),
    grassPuff: new THREE.MeshLambertMaterial({ color: 0x4ade80 }),
    tractorBody: new THREE.MeshLambertMaterial({ color: 0x15803d }), // Verde clássico John Deere / Valmet
    tractorYellow: new THREE.MeshLambertMaterial({ color: 0xeab308 }),
    tireRubber: new THREE.MeshLambertMaterial({ color: 0x1f2937 })
  },

  // 1. Criador de Gado (Boi Nelore, Angus, Girolando, Touro ou Bezerro)
  createCow(type = 'nelore', scale = 1.0) {
    const cowGroup = new THREE.Group();
    cowGroup.castShadow = true;
    cowGroup.receiveShadow = true;

    // Definição de cores por raça
    let hideColor = 0xe8e8e5; // Nelore: Branco prateado
    let muzzleColor = 0x2b2b2b; // Focinho escuro
    let hasHump = true;        // Cupim clássico Nelore
    let hasHorns = true;
    let hornColor = 0x333333;
    let hasUdder = false;
    let spotColor = null;

    if (type === 'angus') {
      hideColor = 0x1a1a1a;    // Black Angus total
      muzzleColor = 0x111111;
      hasHump = false;
      hasHorns = false;        // Angus é mocho (sem chifres)
    } else if (type === 'dairy') {
      hideColor = 0xf5f5f5;    // Vaca com manchas pretas
      muzzleColor = 0xf4a4a4;   // Focinho rosado
      hasHump = false;
      hasHorns = true;
      hasUdder = true;
      spotColor = 0x18181b;
    } else if (type === 'champion') {
      hideColor = 0xd8d8d4;
      muzzleColor = 0x1f1f1f;
      hasHump = true;
      hasHorns = true;
      scale *= 1.35;           // Touro bem maior e musculoso
    } else if (type === 'calf') {
      hideColor = 0xdedede;
      scale *= 0.6;            // Bezerro pequeno
      hasHump = false;
      hasHorns = false;
    }

    const matHide = new THREE.MeshLambertMaterial({ color: hideColor });
    const matMuzzle = new THREE.MeshLambertMaterial({ color: muzzleColor });
    const matHoof = new THREE.MeshLambertMaterial({ color: 0x262626 });
    const matHorn = new THREE.MeshLambertMaterial({ color: hornColor });
    const matEye = new THREE.MeshBasicMaterial({ color: 0x111111 });

    // --- CORPO (Tronco) ---
    const bodyGeo = new THREE.BoxGeometry(1.6, 1.4, 2.6);
    const body = new THREE.Mesh(bodyGeo, matHide);
    body.position.y = 1.6;
    body.castShadow = true;
    cowGroup.add(body);

    // Manchas se for vaca de leite (Girolando)
    if (spotColor) {
      const spotMat = new THREE.MeshLambertMaterial({ color: spotColor });
      const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 1.1), spotMat);
      spot1.position.set(0.45, 0.1, 0.2);
      body.add(spot1);

      const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.9), spotMat);
      spot2.position.set(-0.5, -0.1, -0.4);
      body.add(spot2);
    }

    // --- CUPIM (Gibosidade nos ombros do gado zebuíno / Nelore) ---
    if (hasHump) {
      const humpGeo = new THREE.SphereGeometry(0.48, 12, 10);
      humpGeo.scale(1.0, 1.3, 1.1);
      const hump = new THREE.Mesh(humpGeo, matHide);
      hump.position.set(0, 0.85, 0.65);
      hump.castShadow = true;
      body.add(hump);
    }

    // --- BARBELA (Pele pendente no peito típica do Nelore) ---
    if (type === 'nelore' || type === 'champion') {
      const dewlapGeo = new THREE.BoxGeometry(0.2, 0.6, 0.8);
      const dewlap = new THREE.Mesh(dewlapGeo, matHide);
      dewlap.position.set(0, -0.6, 0.85);
      body.add(dewlap);
    }

    // --- CABEÇA E PESCOÇO ---
    const neckGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const neck = new THREE.Mesh(neckGeo, matHide);
    neck.position.set(0, 0.35, 1.35);
    neck.rotation.x = -0.3;
    body.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.25, 0.6);
    neck.add(headGroup);

    // Crânio
    const skullGeo = new THREE.BoxGeometry(0.85, 0.85, 0.95);
    const skull = new THREE.Mesh(skullGeo, matHide);
    headGroup.add(skull);

    // Focinho (Muzzle com ventas)
    const muzzleGeo = new THREE.BoxGeometry(0.75, 0.6, 0.65);
    const muzzle = new THREE.Mesh(muzzleGeo, matMuzzle);
    muzzle.position.set(0, -0.22, 0.65);
    headGroup.add(muzzle);

    // Narinas
    const nostrilGeo = new THREE.BoxGeometry(0.12, 0.08, 0.05);
    const nostrilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const nostrilL = new THREE.Mesh(nostrilGeo, nostrilMat);
    nostrilL.position.set(0.18, -0.05, 0.33);
    muzzle.add(nostrilL);
    const nostrilR = nostrilL.clone();
    nostrilR.position.x = -0.18;
    muzzle.add(nostrilR);

    // Olhos
    const eyeGeo = new THREE.SphereGeometry(0.09, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, matEye);
    eyeL.position.set(0.44, 0.15, 0.25);
    headGroup.add(eyeL);
    const eyeR = eyeL.clone();
    eyeR.position.x = -0.44;
    headGroup.add(eyeR);

    // Orelhas caídas/fendidas
    const earGeo = new THREE.BoxGeometry(0.4, 0.14, 0.22);
    const earL = new THREE.Mesh(earGeo, matHide);
    earL.position.set(0.55, 0.2, -0.1);
    earL.rotation.z = -0.35;
    earL.rotation.y = -0.25;
    headGroup.add(earL);

    const earR = new THREE.Mesh(earGeo, matHide);
    earR.position.set(-0.55, 0.2, -0.1);
    earR.rotation.z = 0.35;
    earR.rotation.y = 0.25;
    headGroup.add(earR);

    // Chifres (Horns)
    if (hasHorns) {
      const hornGeo = new THREE.ConeGeometry(0.1, 0.55, 8);
      const hornL = new THREE.Mesh(hornGeo, matHorn);
      hornL.position.set(0.4, 0.55, -0.15);
      hornL.rotation.x = -0.2;
      hornL.rotation.z = -0.45;
      headGroup.add(hornL);

      const hornR = new THREE.Mesh(hornGeo, matHorn);
      hornR.position.set(-0.4, 0.55, -0.15);
      hornR.rotation.x = -0.2;
      hornR.rotation.z = 0.45;
      headGroup.add(hornR);
    }

    // Chocalho no pescoço (Cowbell)
    const bellStrap = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.05, 6, 16),
      new THREE.MeshLambertMaterial({ color: 0x8b4513 })
    );
    bellStrap.position.set(0, 0, 0.1);
    bellStrap.rotation.x = Math.PI / 2;
    neck.add(bellStrap);

    const cowbell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 0.2, 6),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3 })
    );
    cowbell.position.set(0, -0.5, 0.1);
    neck.add(cowbell);

    // --- ÚBERE (Para vacas leiteiras) ---
    if (hasUdder) {
      const udderMat = new THREE.MeshLambertMaterial({ color: 0xffb6c1 });
      const udder = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), udderMat);
      udder.position.set(0, -0.65, -0.4);
      body.add(udder);

      // Tetas
      const teatGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6);
      [
        [-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]
      ].forEach(([tx, tz]) => {
        const teat = new THREE.Mesh(teatGeo, udderMat);
        teat.position.set(tx, -0.3, tz);
        udder.add(teat);
      });
    }

    // --- 4 PERNAS ARTICULADAS (Para animação de caminhada) ---
    const legGeo = new THREE.BoxGeometry(0.3, 1.0, 0.32);
    const hoofGeo = new THREE.BoxGeometry(0.34, 0.22, 0.36);

    const createLeg = (x, z) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(x, 1.1, z);

      const legMesh = new THREE.Mesh(legGeo, matHide);
      legMesh.position.y = -0.45;
      legMesh.castShadow = true;
      legPivot.add(legMesh);

      const hoof = new THREE.Mesh(hoofGeo, matHoof);
      hoof.position.y = -0.95;
      legPivot.add(hoof);

      cowGroup.add(legPivot);
      return legPivot;
    };

    const legFL = createLeg(0.55, 0.9);   // Frente Esquerda
    const legFR = createLeg(-0.55, 0.9);  // Frente Direita
    const legBL = createLeg(0.55, -0.9);  // Trás Esquerda
    const legBR = createLeg(-0.55, -0.9); // Trás Direita

    // --- RABO ARTICULADO (Com vassoura de pelos na ponta) ---
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.45, -1.3);
    body.add(tailPivot);

    const tailMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 6), matHide);
    tailMesh.position.set(0, -0.4, 0);
    tailPivot.add(tailMesh);

    const tailTuft = new THREE.Mesh(
      new THREE.ConeGeometry(0.09, 0.25, 6),
      new THREE.MeshLambertMaterial({ color: muzzleColor })
    );
    tailTuft.position.set(0, -0.85, 0);
    tailTuft.rotation.x = Math.PI;
    tailPivot.add(tailTuft);

    // Balão de status flutuante (ícone de emoção 3D acima da cabeça)
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 64;
    iconCanvas.height = 64;
    const ictx = iconCanvas.getContext('2d');
    ictx.font = '48px sans-serif';
    ictx.textAlign = 'center';
    ictx.textBaseline = 'middle';
    ictx.fillText('🌾', 32, 34);

    const iconTex = new THREE.CanvasTexture(iconCanvas);
    const iconMat = new THREE.SpriteMaterial({ map: iconTex, transparent: true });
    const statusSprite = new THREE.Sprite(iconMat);
    statusSprite.position.set(0, 2.8, 0);
    statusSprite.scale.set(0.8, 0.8, 1);
    statusSprite.visible = false;
    cowGroup.add(statusSprite);

    // Ajusta a escala geral
    cowGroup.scale.set(scale, scale, scale);

    // Retorna referências para animações e controle
    return {
      mesh: cowGroup,
      head: headGroup,
      neck: neck,
      legs: [legFL, legFR, legBL, legBR],
      tail: tailPivot,
      statusSprite: statusSprite,
      iconCanvas: iconCanvas,
      iconTex: iconTex,
      type: type,
      scale: scale
    };
  },

  // 2. Criador do Peão de Rodeio / Boiadeiro (Player)
  createPlayer() {
    const player = new THREE.Group();
    player.castShadow = true;

    const matSkin = new THREE.MeshLambertMaterial({ color: 0xdeb887 });
    const matShirt = new THREE.MeshLambertMaterial({ color: 0xb91c1c }); // Camisa xadrez vermelha
    const matJeans = new THREE.MeshLambertMaterial({ color: 0x1e3a8a }); // Calça jeans azul
    const matBoots = new THREE.MeshLambertMaterial({ color: 0x3f200c }); // Bota de couro
    const matHat = new THREE.MeshLambertMaterial({ color: 0xc29b6e });   // Chapéu de palha/feltro
    const matBuckle = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });

    // Tronco
    const torsoGeo = new THREE.BoxGeometry(0.7, 0.85, 0.4);
    const torso = new THREE.Mesh(torsoGeo, matShirt);
    torso.position.y = 1.45;
    torso.castShadow = true;
    player.add(torso);

    // Fivela de Campeão de Rodeio
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.05), matBuckle);
    buckle.position.set(0, -0.38, 0.22);
    torso.add(buckle);

    // Pescoço e Cabeça
    const headGeo = new THREE.BoxGeometry(0.38, 0.42, 0.38);
    const head = new THREE.Mesh(headGeo, matSkin);
    head.position.y = 0.65;
    torso.add(head);

    // Olhos
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), eyeMat);
    eyeL.position.set(0.1, 0.05, 0.2);
    head.add(eyeL);
    const eyeR = eyeL.clone();
    eyeR.position.x = -0.1;
    head.add(eyeR);

    // Chapéu de Boiadeiro (Aba curvada + Copa alta)
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.24, 0);
    head.add(hatGroup);

    // Aba
    const brimGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.05, 16);
    const brim = new THREE.Mesh(brimGeo, matHat);
    brim.scale.set(1.1, 1, 1.25);
    hatGroup.add(brim);

    // Copa do chapéu
    const crownGeo = new THREE.CylinderGeometry(0.28, 0.34, 0.35, 12);
    const crown = new THREE.Mesh(crownGeo, matHat);
    crown.position.y = 0.18;
    hatGroup.add(crown);

    // Faixa do chapéu
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.31, 0.34, 0.06, 12),
      new THREE.MeshLambertMaterial({ color: 0x222222 })
    );
    band.position.y = 0.05;
    hatGroup.add(band);

    // Berrante no ombro/costas do peão
    const berranteGeo = new THREE.CylinderGeometry(0.04, 0.15, 0.9, 10);
    const berrante = new THREE.Mesh(
      berranteGeo, 
      new THREE.MeshLambertMaterial({ color: 0xfef08a })
    );
    berrante.position.set(0.38, 0.1, -0.22);
    berrante.rotation.z = 0.6;
    berrante.rotation.y = 0.3;
    torso.add(berrante);

    // Braços
    const armGeo = new THREE.BoxGeometry(0.2, 0.75, 0.2);
    
    const armL = new THREE.Group();
    armL.position.set(0.48, 0.3, 0);
    const armLMesh = new THREE.Mesh(armGeo, matShirt);
    armLMesh.position.y = -0.32;
    armL.add(armLMesh);
    torso.add(armL);

    const armR = new THREE.Group();
    armR.position.set(-0.48, 0.3, 0);
    const armRMesh = new THREE.Mesh(armGeo, matShirt);
    armRMesh.position.y = -0.32;
    armR.add(armRMesh);
    torso.add(armR);

    // Pernas com Botas
    const legGeo = new THREE.BoxGeometry(0.25, 0.75, 0.28);
    const bootGeo = new THREE.BoxGeometry(0.27, 0.28, 0.4);

    const legL = new THREE.Group();
    legL.position.set(0.2, 1.0, 0);
    const legLMesh = new THREE.Mesh(legGeo, matJeans);
    legLMesh.position.y = -0.35;
    legL.add(legLMesh);
    const bootL = new THREE.Mesh(bootGeo, matBoots);
    bootL.position.set(0, -0.75, 0.06);
    legL.add(bootL);
    player.add(legL);

    const legR = new THREE.Group();
    legR.position.set(-0.2, 1.0, 0);
    const legRMesh = new THREE.Mesh(legGeo, matJeans);
    legRMesh.position.y = -0.35;
    legR.add(legRMesh);
    const bootR = new THREE.Mesh(bootGeo, matBoots);
    bootR.position.set(0, -0.75, 0.06);
    legR.add(bootR);
    player.add(legR);

    return {
      mesh: player,
      torso: torso,
      head: head,
      arms: [armL, armR],
      legs: [legL, legR],
      berrante: berrante
    };
  },

  // 3. Celeiro Rústico (Barn) com Feno
  createBarn() {
    const barn = new THREE.Group();

    // Paredes de madeira
    const wallsGeo = new THREE.BoxGeometry(10, 6, 14);
    const walls = new THREE.Mesh(wallsGeo, this.materials.roofRed);
    walls.position.y = 3;
    walls.castShadow = true;
    walls.receiveShadow = true;
    barn.add(walls);

    // Telhado de duas águas
    const roofGeo = new THREE.ConeGeometry(8.5, 3.5, 4);
    roofGeo.rotateY(Math.PI / 4);
    roofGeo.scale(1.2, 1, 1.7);
    const roof = new THREE.Mesh(roofGeo, this.materials.woodDark);
    roof.position.y = 7.7;
    roof.castShadow = true;
    barn.add(roof);

    // Grande Portão do Celeiro
    const doorGeo = new THREE.BoxGeometry(3.6, 4.5, 0.2);
    const door = new THREE.Mesh(doorGeo, this.materials.woodPlank);
    door.position.set(0, 2.25, 7.05);
    barn.add(door);

    // Vigas X da porta
    const crossBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 0.25), this.materials.woodDark);
    crossBar1.rotation.z = 0.65;
    crossBar1.position.set(0, 2.25, 7.1);
    barn.add(crossBar1);

    const crossBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.0, 0.25), this.materials.woodDark);
    crossBar2.rotation.z = -0.65;
    crossBar2.position.set(0, 2.25, 7.1);
    barn.add(crossBar2);

    // Fardos de feno empilhados ao lado do celeiro
    for (let i = 0; i < 6; i++) {
      const bale = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.2), this.materials.hay);
      const layer = Math.floor(i / 3);
      const posInLayer = i % 3;
      bale.position.set(6.2, 0.5 + layer * 1.0, -3 + posInLayer * 1.8);
      bale.castShadow = true;
      barn.add(bale);
    }

    return barn;
  },

  // 4. Moinho de Vento (Windmill que bombeia água para os bebedouros)
  createWindmill() {
    const mill = new THREE.Group();

    // Torre de treliça de madeira
    const towerGeo = new THREE.CylinderGeometry(0.8, 2.2, 12, 4);
    const tower = new THREE.Mesh(towerGeo, this.materials.woodPost);
    tower.position.y = 6;
    tower.castShadow = true;
    mill.add(tower);

    // Cabeça do moinho
    const headGeo = new THREE.BoxGeometry(1.2, 1.2, 1.8);
    const head = new THREE.Mesh(headGeo, this.materials.metalGrey);
    head.position.set(0, 12.5, 0);
    mill.add(head);

    // Leme de vento (traseira)
    const rudderGeo = new THREE.BoxGeometry(0.08, 1.6, 2.2);
    const rudder = new THREE.Mesh(rudderGeo, this.materials.roofRed);
    rudder.position.set(0, 12.5, -2.0);
    mill.add(rudder);

    // Eixo e Pás rotativas
    const bladeHub = new THREE.Group();
    bladeHub.position.set(0, 12.5, 1.1);
    mill.add(bladeHub);

    // 8 pás do moinho
    const bladeGeo = new THREE.BoxGeometry(0.5, 3.8, 0.05);
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const blade = new THREE.Mesh(bladeGeo, this.materials.metalGrey);
      blade.position.set(Math.sin(angle) * 2.2, Math.cos(angle) * 2.2, 0);
      blade.rotation.z = -angle;
      bladeHub.add(blade);
    }

    return { mesh: mill, blades: bladeHub };
  },

  // 5. Cocho de Ração & Sal Mineral
  createTrough(type = 'feed') {
    const troughGroup = new THREE.Group();

    // Calha de madeira
    const troughGeo = new THREE.BoxGeometry(4.0, 0.8, 1.2);
    const trough = new THREE.Mesh(troughGeo, this.materials.woodPlank);
    trough.position.y = 0.7;
    trough.castShadow = true;
    troughGroup.add(trough);

    // 4 Pés do cocho
    const legGeo = new THREE.BoxGeometry(0.2, 0.8, 0.2);
    [[-1.8, -0.5], [-1.8, 0.5], [1.8, -0.5], [1.8, 0.5]].forEach(([x, z]) => {
      const leg = new THREE.Mesh(legGeo, this.materials.woodDark);
      leg.position.set(x, 0.4, z);
      troughGroup.add(leg);
    });

    // Conteúdo (Ração/Feno ou Sal Mineral)
    const fillMat = type === 'feed' ? this.materials.hay : this.materials.salt;
    const fillGeo = new THREE.BoxGeometry(3.6, 0.35, 0.9);
    const fill = new THREE.Mesh(fillGeo, fillMat);
    fill.position.set(0, 0.85, 0);
    troughGroup.add(fill);

    // Plaquinha indicativa no cocho
    const signGeo = new THREE.BoxGeometry(1.2, 0.4, 0.05);
    const sign = new THREE.Mesh(signGeo, this.materials.woodPost);
    sign.position.set(0, 1.3, 0.6);
    troughGroup.add(sign);

    return { mesh: troughGroup, fillMesh: fill, type: type, capacity: 100, current: 80 };
  },

  // 6. Bebedouro de Concreto com Água Fresca
  createWaterTrough() {
    const waterGroup = new THREE.Group();

    // Tanque de concreto
    const tankGeo = new THREE.BoxGeometry(4.5, 0.9, 2.0);
    const tank = new THREE.Mesh(tankGeo, new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
    tank.position.y = 0.5;
    tank.castShadow = true;
    waterGroup.add(tank);

    // Água cristalina
    const waterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.2, 1.8),
      this.materials.water
    );
    waterMesh.position.y = 0.88;
    waterGroup.add(waterMesh);

    // Boia mecânica de abastecimento
    const floatValve = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshLambertMaterial({ color: 0xef4444 })
    );
    floatValve.position.set(1.7, 0.9, 0);
    waterGroup.add(floatValve);

    return { mesh: waterGroup, waterMesh: waterMesh };
  },

  // 7. Caminhão Boiadeiro (Mercedes Bicudo Clássico com Carroceria de Ripas)
  createCattleTruck() {
    const truck = new THREE.Group();

    // Cabine do motorista (Verde esmeralda ou azul clássico)
    const cabMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
    const cabGeo = new THREE.BoxGeometry(2.8, 2.2, 2.5);
    const cab = new THREE.Mesh(cabGeo, cabMat);
    cab.position.set(0, 2.2, 4.0);
    cab.castShadow = true;
    truck.add(cab);

    // Capô dianteiro do motor (Bicudo)
    const hoodGeo = new THREE.BoxGeometry(2.4, 1.4, 2.0);
    const hood = new THREE.Mesh(hoodGeo, cabMat);
    hood.position.set(0, 1.7, 5.8);
    truck.add(hood);

    // Para-brisa e janelas
    const windowMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 0.05), windowMat);
    windshield.position.set(0, 2.6, 5.26);
    windshield.rotation.x = -0.15;
    truck.add(windshield);

    // Grade frontal e faróis
    const grill = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 0.1), this.materials.metalGrey);
    grill.position.set(0, 1.6, 6.82);
    truck.add(grill);

    const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const hlL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), headlightMat);
    hlL.position.set(0.9, 1.6, 6.8);
    truck.add(hlL);
    const hlR = hlL.clone();
    hlR.position.x = -0.9;
    truck.add(hlR);

    // Carroceria Boiadeira de Madeira (Gaiola para transporte de gado)
    const cageGeo = new THREE.BoxGeometry(3.0, 2.8, 7.5);
    const cage = new THREE.Mesh(cageGeo, this.materials.woodPlank);
    cage.position.set(0, 2.6, -1.2);
    cage.castShadow = true;
    truck.add(cage);

    // Ripas de ventilação da boiadeira
    for (let r = 0; r < 4; r++) {
      const slatL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 7.3), this.materials.woodDark);
      slatL.position.set(1.52, 1.8 + r * 0.55, -1.2);
      truck.add(slatL);
      const slatR = slatL.clone();
      slatR.position.x = -1.52;
      truck.add(slatR);
    }

    // Escapamento cromado vertical alto
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 8), this.materials.metalGrey);
    pipe.position.set(1.45, 3.2, 2.8);
    truck.add(pipe);

    // Rodas (6 rodas: 2 na frente, 4 duplas atrás)
    const wheelGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.6, 14);
    wheelGeo.rotateZ(Math.PI / 2);

    [
      [-1.4, 5.0], [1.4, 5.0],    // Eixo dianteiro
      [-1.4, -1.0], [1.4, -1.0],  // Eixo traseiro 1
      [-1.4, -3.2], [1.4, -3.2]   // Eixo traseiro 2
    ].forEach(([wx, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, this.materials.tireRubber);
      wheel.position.set(wx, 0.7, wz);
      wheel.castShadow = true;
      truck.add(wheel);
    });

    return truck;
  },

  // 8. Trator Fazendeiro Clássico
  createTractor() {
    const tractor = new THREE.Group();

    // Chassi e Motor
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 2.2), this.materials.tractorBody);
    hood.position.set(0, 1.4, 0.6);
    tractor.add(hood);

    // Cabine aberta / Para-lama
    const fenders = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 1.4), this.materials.tractorBody);
    fenders.position.set(0, 1.7, -0.8);
    tractor.add(fenders);

    // Banco do tratorista
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.6), new THREE.MeshLambertMaterial({ color: 0x111111 }));
    seat.position.set(0, 2.0, -0.8);
    tractor.add(seat);

    // Volante
    const steering = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 12), this.materials.tireRubber);
    steering.position.set(0, 2.2, -0.2);
    steering.rotation.x = Math.PI / 4;
    tractor.add(steering);

    // Rodas traseiras gigantes com garras
    const bigWheelGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.6, 14);
    bigWheelGeo.rotateZ(Math.PI / 2);
    const wRearL = new THREE.Mesh(bigWheelGeo, this.materials.tireRubber);
    wRearL.position.set(1.3, 1.1, -0.8);
    tractor.add(wRearL);
    const wRearR = wRearL.clone();
    wRearR.position.x = -1.3;
    tractor.add(wRearR);

    // Rodas dianteiras pequenas
    const smallWheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12);
    smallWheelGeo.rotateZ(Math.PI / 2);
    const wFrontL = new THREE.Mesh(smallWheelGeo, this.materials.tireRubber);
    wFrontL.position.set(1.0, 0.55, 1.4);
    tractor.add(wFrontL);
    const wFrontR = wFrontL.clone();
    wFrontR.position.x = -1.0;
    tractor.add(wFrontR);

    return tractor;
  },

  // 9. Cerca de Madeira de 3 Tábuas (Corral Fence)
  createFenceSection(length = 6) {
    const fence = new THREE.Group();

    // Dois postes nas extremidades e um no centro
    const postGeo = new THREE.BoxGeometry(0.25, 1.6, 0.25);
    [-length / 2, 0, length / 2].forEach(px => {
      const post = new THREE.Mesh(postGeo, this.materials.woodPost);
      post.position.set(px, 0.8, 0);
      post.castShadow = true;
      fence.add(post);
    });

    // 3 Tábuas horizontais
    const railGeo = new THREE.BoxGeometry(length, 0.16, 0.08);
    [0.4, 0.8, 1.2].forEach(py => {
      const rail = new THREE.Mesh(railGeo, this.materials.woodPlank);
      rail.position.set(0, py, 0);
      rail.castShadow = true;
      fence.add(rail);
    });

    return fence;
  },

  // 10. Árvore Típica Brasileira (Ipê Amarelo, Ipê Rosa ou Árvore de Sombra)
  createTree(type = 'yellow') {
    const tree = new THREE.Group();

    // Tronco retorcido rústico
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.6, 4.5, 7);
    const trunk = new THREE.Mesh(trunkGeo, this.materials.bark);
    trunk.position.y = 2.25;
    trunk.castShadow = true;
    tree.add(trunk);

    // Folhagem volumosa em nuvens
    const leafMat = type === 'yellow' ? this.materials.leafYellow : 
                    (type === 'pink' ? this.materials.leafPink : this.materials.leafGreen);

    const foliageClusters = [
      { x: 0, y: 5.2, z: 0, r: 2.3 },
      { x: 1.2, y: 4.8, z: 0.8, r: 1.8 },
      { x: -1.0, y: 4.9, z: -0.6, r: 1.7 },
      { x: 0.4, y: 6.2, z: -0.4, r: 1.6 }
    ];

    foliageClusters.forEach(c => {
      const foliage = new THREE.Mesh(
        new THREE.DodecahedronGeometry(c.r, 1),
        leafMat
      );
      foliage.position.set(c.x, c.y, c.z);
      foliage.castShadow = true;
      tree.add(foliage);
    });

    return tree;
  },

  // 11. Cavalo Boiadeiro Montável (Manga-larga / Crioulo)
  createHorse() {
    const horse = new THREE.Group();
    horse.castShadow = true;

    const matCoat = new THREE.MeshLambertMaterial({ color: 0x8b4513 }); // Castanho elegante
    const matMane = new THREE.MeshLambertMaterial({ color: 0x1f1f1f }); // Crina preta
    const matSaddle = new THREE.MeshLambertMaterial({ color: 0x3e2723 }); // Sela de couro
    const matBlanket = new THREE.MeshLambertMaterial({ color: 0xdc2626 }); // Manta vermelha
    const matHoof = new THREE.MeshLambertMaterial({ color: 0x171717 });
    const matMuzzle = new THREE.MeshLambertMaterial({ color: 0x5c2c16 });

    // Tronco do cavalo
    const bodyGeo = new THREE.BoxGeometry(1.2, 1.3, 2.4);
    const body = new THREE.Mesh(bodyGeo, matCoat);
    body.position.y = 1.9;
    body.castShadow = true;
    horse.add(body);

    // Manta e Sela de montaria no dorso
    const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.15, 1.4), matBlanket);
    blanket.position.set(0, 0.68, 0.1);
    body.add(blanket);

    const saddle = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.35, 1.0), matSaddle);
    saddle.position.set(0, 0.85, 0.1);
    saddle.castShadow = true;
    body.add(saddle);

    // Estribos dourados nas laterais
    const stirrupGeo = new THREE.TorusGeometry(0.12, 0.03, 6, 12);
    const stirrupMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.3 });
    const stirrupL = new THREE.Mesh(stirrupGeo, stirrupMat);
    stirrupL.position.set(0.65, 0.1, 0.1);
    stirrupL.rotation.y = Math.PI / 2;
    body.add(stirrupL);
    const stirrupR = stirrupL.clone();
    stirrupR.position.x = -0.65;
    body.add(stirrupR);

    // Pescoço longo e elegante
    const neckGeo = new THREE.BoxGeometry(0.65, 1.4, 0.85);
    const neck = new THREE.Mesh(neckGeo, matCoat);
    neck.position.set(0, 0.9, 1.2);
    neck.rotation.x = -0.65;
    body.add(neck);

    // Crina preta
    const maneGeo = new THREE.BoxGeometry(0.18, 1.3, 0.3);
    const mane = new THREE.Mesh(maneGeo, matMane);
    mane.position.set(0, 0.1, -0.45);
    neck.add(mane);

    // Cabeça
    const head = new THREE.Group();
    head.position.set(0, 0.75, 0.15);
    head.rotation.x = 0.65; // Compensa a inclinação do pescoço
    neck.add(head);

    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.65, 0.85), matCoat);
    head.add(skull);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.5, 0.7), matMuzzle);
    muzzle.position.set(0, -0.15, 0.65);
    head.add(muzzle);

    // Orelhas pontudas alertas
    const earGeo = new THREE.ConeGeometry(0.1, 0.35, 6);
    const earL = new THREE.Mesh(earGeo, matCoat);
    earL.position.set(0.2, 0.45, -0.1);
    earL.rotation.z = -0.2;
    head.add(earL);
    const earR = new THREE.Mesh(earGeo, matCoat);
    earR.position.set(-0.2, 0.45, -0.1);
    earR.rotation.z = 0.2;
    head.add(earR);

    // Olhos
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    eyeL.position.set(0.31, 0.15, 0.15);
    head.add(eyeL);
    const eyeR = eyeL.clone();
    eyeR.position.x = -0.31;
    head.add(eyeR);

    // 4 Pernas articuladas para o galope
    const legGeo = new THREE.BoxGeometry(0.24, 1.2, 0.26);
    const hoofGeo = new THREE.BoxGeometry(0.28, 0.22, 0.3);

    const createHorseLeg = (x, z) => {
      const legPivot = new THREE.Group();
      legPivot.position.set(x, 1.3, z);

      const legMesh = new THREE.Mesh(legGeo, matCoat);
      legMesh.position.y = -0.55;
      legMesh.castShadow = true;
      legPivot.add(legMesh);

      const hoof = new THREE.Mesh(hoofGeo, matHoof);
      hoof.position.y = -1.15;
      legPivot.add(hoof);

      horse.add(legPivot);
      return legPivot;
    };

    const legFL = createHorseLeg(0.45, 0.85);
    const legFR = createHorseLeg(-0.45, 0.85);
    const legBL = createHorseLeg(0.45, -0.85);
    const legBR = createHorseLeg(-0.45, -0.85);

    // Rabo volumoso
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.4, -1.2);
    body.add(tailPivot);

    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 1.4, 8), matMane);
    tail.position.set(0, -0.7, -0.1);
    tail.rotation.x = -0.2;
    tailPivot.add(tail);

    return {
      mesh: horse,
      body: body,
      head: head,
      neck: neck,
      legs: [legFL, legFR, legBL, legBR],
      tail: tailPivot,
      saddlePos: new THREE.Vector3(0, 2.7, 0.1)
    };
  },

  // 12. Balança / Tronco de Pesagem de Gado (Cattle Scale)
  createScale() {
    const scaleGroup = new THREE.Group();

    // Plataforma do piso da balança (onde o boi sobe)
    const platformGeo = new THREE.BoxGeometry(3.2, 0.25, 6.0);
    const platform = new THREE.Mesh(platformGeo, new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5, roughness: 0.6 }));
    platform.position.y = 0.15;
    platform.receiveShadow = true;
    scaleGroup.add(platform);

    // Laterais de madeira do brete/tronco
    const wallGeo = new THREE.BoxGeometry(0.18, 2.4, 6.0);
    const wallL = new THREE.Mesh(wallGeo, this.materials.woodPlank);
    wallL.position.set(1.5, 1.3, 0);
    wallL.castShadow = true;
    scaleGroup.add(wallL);

    const wallR = new THREE.Mesh(wallGeo, this.materials.woodPlank);
    wallR.position.set(-1.5, 1.3, 0);
    wallR.castShadow = true;
    scaleGroup.add(wallR);

    // Vigas superiores
    const beamGeo = new THREE.BoxGeometry(3.3, 0.2, 0.2);
    [-2.5, 0, 2.5].forEach(bz => {
      const b = new THREE.Mesh(beamGeo, this.materials.woodDark);
      b.position.set(0, 2.5, bz);
      scaleGroup.add(b);
    });

    // Poste com Painel Digital de LED para mostrar o peso
    const postGeo = new THREE.BoxGeometry(0.2, 3.2, 0.2);
    const post = new THREE.Mesh(postGeo, this.materials.metalGrey);
    post.position.set(2.2, 1.6, 0);
    scaleGroup.add(post);

    // Caixa do display digital
    const displayBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.9, 0.3),
      new THREE.MeshLambertMaterial({ color: 0x0f172a })
    );
    displayBox.position.set(2.2, 2.8, 0);
    scaleGroup.add(displayBox);

    // Tela digital LED Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 128);
    ctx.font = 'bold 36px monospace';
    ctx.fillStyle = '#22c55e';
    ctx.textAlign = 'center';
    ctx.fillText('BALANÇA', 128, 48);
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 32px monospace';
    ctx.fillText('0.0 @ (0 kg)', 128, 95);

    const tex = new THREE.CanvasTexture(canvas);
    const screenMat = new THREE.MeshBasicMaterial({ map: tex });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.75), screenMat);
    screenMesh.position.set(2.2, 2.8, 0.16);
    scaleGroup.add(screenMesh);

    return {
      mesh: scaleGroup,
      canvas: canvas,
      ctx: ctx,
      tex: tex,
      screenMesh: screenMesh,
      updateWeightDisplay: function(weightKg) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 256, 128);
        ctx.font = 'bold 30px monospace';
        ctx.fillStyle = '#38bdf8';
        ctx.textAlign = 'center';
        ctx.fillText('BALANÇA GADO', 128, 42);
        const arrobas = (weightKg / 30).toFixed(1);
        ctx.font = 'bold 34px monospace';
        ctx.fillStyle = '#22c55e';
        ctx.fillText(`${arrobas} @ (${Math.round(weightKg)}kg)`, 128, 92);
        tex.needsUpdate = true;
      }
    };
  }
};

window.RanchModels = RanchModels;
