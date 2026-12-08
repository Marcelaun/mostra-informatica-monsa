import * as THREE from 'three';

// ============================================================
// BRAZILIAN URBAN ENVIRONMENT ("CIDADE DO ROLÊ DOS REBAIXADOS")
// ============================================================

export class CityWorld {
  constructor(scene) {
    this.scene = scene;
    this.speedBumps = []; // Caixas de colisão das lombadas
    this.sparks = []; // Partículas de faísca
    this.smokes = []; // Partículas de fumaça
    this.streetLights = [];
    this.ambientLight = null;
    this.sunLight = null;
    this.isNightMode = true;
    this.particleQuality = 'full'; // 'low' ou 'full'

    this.buildWorld();
  }

  buildWorld() {
    this.setupLighting();
    this.buildRoadNetwork();
    this.buildSpeedBumps();
    this.buildGasStation();
    this.buildGarageShop();
    this.buildBuildingsAndHouses();
    this.buildStreetLights();
    this.buildTreesAndPalms();
    this.setupParticleSystems();
  }

  // ============================================================
  // ILUMINAÇÃO (NOITE NEON / ROLÊ NOTURNO)
  // ============================================================
  setupLighting() {
    // Luz ambiente para atmosfera noturna com reflexos azuis/roxos
    this.ambientLight = new THREE.AmbientLight(0x1a2238, 1.2);
    this.scene.add(this.ambientLight);

    // Luar / Luz direcional suave
    this.sunLight = new THREE.DirectionalLight(0xa5c4f5, 1.8);
    this.sunLight.position.set(60, 90, 40);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 300;
    const d = 120;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);

    // Nevoeiro urbano atmosférico
    this.scene.fog = new THREE.FogExp2(0x0a0e17, 0.007);
    this.scene.background = new THREE.Color(0x0a0e17);
  }

  setNightMode(isNight) {
    this.isNightMode = isNight;
    if (isNight) {
      this.ambientLight.color.setHex(0x1a2238);
      this.ambientLight.intensity = 1.2;
      this.sunLight.color.setHex(0x88aaff);
      this.sunLight.intensity = 1.5;
      this.scene.fog.color.setHex(0x0a0e17);
      this.scene.background.setHex(0x0a0e17);
      this.streetLights.forEach(sl => sl.intensity = 3.5);
    } else {
      // Golden Hour / Entardecer alaranjado
      this.ambientLight.color.setHex(0xffaa77);
      this.ambientLight.intensity = 1.8;
      this.sunLight.color.setHex(0xff8833);
      this.sunLight.intensity = 2.8;
      this.scene.fog.color.setHex(0x382218);
      this.scene.background.setHex(0x382218);
      this.streetLights.forEach(sl => sl.intensity = 1.2);
    }
  }

  // ============================================================
  // AJUSTES DE DESEMPENHO E QUALIDADE GRÁFICA
  // ============================================================
  setShadows(mode) {
    if (mode === 'off') {
      this.sunLight.castShadow = false;
    } else if (mode === 'low') {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.width = 512;
      this.sunLight.shadow.mapSize.height = 512;
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    } else {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.width = 1024;
      this.sunLight.shadow.mapSize.height = 1024;
      if (this.sunLight.shadow.map) {
        this.sunLight.shadow.map.dispose();
        this.sunLight.shadow.map = null;
      }
    }
  }

  setStreetLightsEnabled(enabled) {
    this.streetLights.forEach(sl => {
      sl.visible = enabled;
    });
  }

  setParticleQuality(quality) {
    this.particleQuality = quality;
  }

  // ============================================================
  // MALHA ASFÁLTICA E CALÇADAS
  // ============================================================
  buildRoadNetwork() {
    // Chão geral / Terreno da cidade
    const groundGeo = new THREE.PlaneGeometry(600, 600);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x11161d,
      roughness: 0.95
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.05;
    this.scene.add(ground);

    // Asfalto das Avenidas Principais (cruzamento em T e anel viário)
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x1c1e22,
      roughness: 0.85
    });

    // Pista Norte-Sul (longa reta para acelerar e testar corte de giro!)
    const road1Geo = new THREE.PlaneGeometry(16, 320);
    road1Geo.rotateX(-Math.PI / 2);
    const road1 = new THREE.Mesh(road1Geo, roadMat);
    road1.position.set(0, 0, 0);
    this.scene.add(road1);

    // Pista Leste-Oeste (cruzamento)
    const road2Geo = new THREE.PlaneGeometry(280, 16);
    road2Geo.rotateX(-Math.PI / 2);
    const road2 = new THREE.Mesh(road2Geo, roadMat);
    road2.position.set(0, 0.005, 0);
    this.scene.add(road2);

    // Faixas Amarelas Centrais e Faixas Brancas
    this.buildRoadMarkings();

    // Calçadas com meio-fio branco clássico do Brasil
    this.buildSidewalks();
  }

  buildRoadMarkings() {
    const yellowMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xeeeeee });

    // Faixa pontilhada amarela Norte-Sul
    for (let z = -150; z <= 150; z += 8) {
      if (Math.abs(z) < 12) continue; // Pular cruzamento
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 4.5), yellowMat);
      stripe.rotateX(-Math.PI / 2);
      stripe.position.set(0, 0.015, z);
      this.scene.add(stripe);
    }

    // Faixa pontilhada amarela Leste-Oeste
    for (let x = -130; x <= 130; x += 8) {
      if (Math.abs(x) < 12) continue;
      const stripe = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.3), yellowMat);
      stripe.rotateX(-Math.PI / 2);
      stripe.position.set(x, 0.016, 0);
      this.scene.add(stripe);
    }

    // Faixas de Pedestre nos 4 lados do cruzamento central
    const crossPositions = [
      { x: 0, z: 12, rot: 0 },
      { x: 0, z: -12, rot: 0 },
      { x: 12, z: 0, rot: Math.PI / 2 },
      { x: -12, z: 0, rot: Math.PI / 2 }
    ];

    crossPositions.forEach(pos => {
      for (let i = -6; i <= 6; i += 1.6) {
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 3.2), whiteMat);
        bar.rotateX(-Math.PI / 2);
        if (pos.rot !== 0) bar.rotateZ(pos.rot);

        if (pos.rot === 0) {
          bar.position.set(pos.x + i, 0.018, pos.z);
        } else {
          bar.position.set(pos.x, 0.018, pos.z + i);
        }
        this.scene.add(bar);
      }
    });
  }

  buildSidewalks() {
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.8 }); // Meio-fio pintado de cal
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x5a5e66, roughness: 0.9 }); // Concreto da calçada

    // 4 Quadrantes das calçadas do cruzamento
    const quadrants = [
      { x: 55, z: 55, sx: 90, sz: 90 },
      { x: -55, z: 55, sx: 90, sz: 90 },
      { x: 55, z: -55, sx: 90, sz: 90 },
      { x: -55, z: -55, sx: 90, sz: 90 },
      // Prolongamentos
      { x: 55, z: 125, sx: 90, sz: 50 },
      { x: -55, z: 125, sx: 90, sz: 50 },
      { x: 55, z: -125, sx: 90, sz: 50 },
      { x: -55, z: -125, sx: 90, sz: 50 }
    ];

    quadrants.forEach(q => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(q.sx, 0.22, q.sz), sidewalkMat);
      sw.position.set(q.x, 0.1, q.z);
      this.scene.add(sw);

      // Meio-fio ao redor
      const curb = new THREE.Mesh(new THREE.BoxGeometry(q.sx + 0.1, 0.24, q.sz + 0.1), curbMat);
      curb.position.set(q.x, 0.11, q.z);
      this.scene.add(curb);
    });
  }

  // ============================================================
  // LOMBADAS / QUEBRA-MOLAS BRASILEIROS (O terror do rebaixado!)
  // ============================================================
  buildSpeedBumps() {
    const bumpPositions = [
      { x: 0, z: 45, width: 15.6, angle: 0 },
      { x: 0, z: -55, width: 15.6, angle: 0 },
      { x: 60, z: 0, width: 15.6, angle: Math.PI / 2 },
      { x: -60, z: 0, width: 15.6, angle: Math.PI / 2 }
    ];

    bumpPositions.forEach((bp, idx) => {
      // Formato arredondado da lombada
      const bumpGeo = new THREE.CylinderGeometry(0.16, 0.16, bp.width, 16, 1, false, 0, Math.PI);
      bumpGeo.rotateZ(Math.PI / 2);
      if (bp.angle !== 0) bumpGeo.rotateY(bp.angle);

      // Textura listrada amarela e preta da lombada
      const bumpMat = new THREE.MeshStandardMaterial({
        color: 0xffcc00,
        roughness: 0.6
      });
      const bumpMesh = new THREE.Mesh(bumpGeo, bumpMat);
      bumpMesh.position.set(bp.x, 0.05, bp.z);
      this.scene.add(bumpMesh);

      // Listras pretas alternadas
      for (let s = -bp.width / 2 + 0.6; s < bp.width / 2; s += 1.4) {
        const stripe = new THREE.Mesh(
          new THREE.PlaneGeometry(0.6, 0.8),
          new THREE.MeshBasicMaterial({ color: 0x111111 })
        );
        stripe.rotateX(-Math.PI / 2);
        if (bp.angle !== 0) stripe.rotateZ(bp.angle);

        if (bp.angle === 0) {
          stripe.position.set(bp.x + s, 0.13, bp.z);
        } else {
          stripe.position.set(bp.x, 0.13, bp.z + s);
        }
        this.scene.add(stripe);
      }

      // Placa de advertência brasileira "LOMBADA A 50m"
      const signGroup = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0x888888 }));
      pole.position.y = 1.25;
      signGroup.add(pole);

      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.7, 0.7, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xffbb00 })
      );
      signBoard.position.y = 2.2;
      signBoard.rotation.z = Math.PI / 4; // Losango clássico
      signGroup.add(signBoard);

      const signX = bp.angle === 0 ? 8.5 : bp.x;
      const signZ = bp.angle === 0 ? bp.z - 3 : 8.5;
      signGroup.position.set(signX, 0, signZ);
      this.scene.add(signGroup);

      this.speedBumps.push({
        x: bp.x,
        z: bp.z,
        radius: 1.4,
        height: 0.16,
        isVertical: bp.angle === 0
      });
    });
  }

  // ============================================================
  // POSTO DE GASOLINA BR ("PONTO DE ENCONTRO DOS REBAIXADOS")
  // ============================================================
  buildGasStation() {
    const group = new THREE.Group();
    group.position.set(38, 0, 32);

    // Pátio de concreto polido do posto
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.22, 28),
      new THREE.MeshStandardMaterial({ color: 0x282c35, roughness: 0.6 })
    );
    floor.position.set(0, 0.11, 0);
    group.add(floor);

    // Cobertura do Posto
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(30, 0.8, 20),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    roof.position.set(0, 5.2, 0);
    group.add(roof);

    // Borda Neon Verde e Amarela na cobertura (Estilo BR)
    const neonBand = new THREE.Mesh(
      new THREE.BoxGeometry(30.4, 0.3, 20.4),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 })
    );
    neonBand.position.set(0, 5.2, 0);
    group.add(neonBand);

    // 4 Pilares de sustentação
    const pillarPositions = [
      [-12, -7], [12, -7], [-12, 7], [12, 7]
    ];
    pillarPositions.forEach(([px, pz]) => {
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 5.0, 16),
        new THREE.MeshStandardMaterial({ color: 0xdddddd })
      );
      pillar.position.set(px, 2.5, pz);
      group.add(pillar);
    });

    // Bombas de Gasolina
    for (let b = -6; b <= 6; b += 12) {
      const island = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.35, 1.2),
        new THREE.MeshStandardMaterial({ color: 0xffcc00 })
      );
      island.position.set(b, 0.25, 0);
      group.add(island);

      const pump = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 2.0, 0.8),
        new THREE.MeshStandardMaterial({ color: 0x0088ff })
      );
      pump.position.set(b, 1.25, 0);
      group.add(pump);
    }

    // Luzes sob a cobertura iluminando o pátio
    const stationLight = new THREE.PointLight(0xffffff, 4.5, 25, 1.2);
    stationLight.position.set(0, 4.8, 0);
    group.add(stationLight);

    // Loja de Conveniência ao fundo
    const store = new THREE.Mesh(
      new THREE.BoxGeometry(22, 4.5, 6),
      new THREE.MeshStandardMaterial({ color: 0x22262e })
    );
    store.position.set(0, 2.25, 11);
    group.add(store);

    // Vidraça da conveniência brilhando com luz interna quente
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 2.8),
      new THREE.MeshBasicMaterial({ color: 0xffea9f })
    );
    glass.position.set(0, 2.0, 7.95);
    group.add(glass);

    this.scene.add(group);
  }

  // ============================================================
  // OFICINA MECÂNICA / GARAGEM CUSTOM
  // ============================================================
  buildGarageShop() {
    const group = new THREE.Group();
    group.position.set(-38, 0, 32);

    // Prédio da Oficina
    const shop = new THREE.Mesh(
      new THREE.BoxGeometry(26, 6.0, 24),
      new THREE.MeshStandardMaterial({ color: 0x1f242d, roughness: 0.8 })
    );
    shop.position.set(0, 3.0, 0);
    group.add(shop);

    // Portão de enrolar aberto da oficina
    const bayOpen = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 4.2),
      new THREE.MeshBasicMaterial({ color: 0x080c12 })
    );
    bayOpen.position.set(0, 2.1, 12.05);
    group.add(bayOpen);

    // Letreiro Neon da Oficina "OFICINA CUSTOM - SUSPENSÃO A AR"
    const signBox = new THREE.Mesh(
      new THREE.BoxGeometry(14, 1.2, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x111111 })
    );
    signBox.position.set(0, 5.2, 12.2);
    group.add(signBox);

    const signNeon = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 0.9),
      new THREE.MeshBasicMaterial({ color: 0xff0055 })
    );
    signNeon.position.set(0, 5.2, 12.42);
    group.add(signNeon);

    const shopLight = new THREE.PointLight(0xff0055, 3.0, 15, 1.2);
    shopLight.position.set(0, 4.0, 13);
    group.add(shopLight);

    this.scene.add(group);
  }

  // ============================================================
  // CASAS, PRÉDIOS E MUROS
  // ============================================================
  buildBuildingsAndHouses() {
    const buildingColors = [0x222a36, 0x1c212a, 0x2e3544, 0x1a2838, 0x362c3a];
    const windowMat = new THREE.MeshBasicMaterial({ color: 0xffe699 });

    // Prédios no horizonte e quarteirões
    const buildingSpots = [
      { x: -55, z: -55, w: 22, d: 24, h: 28 },
      { x: -85, z: -55, w: 24, d: 24, h: 36 },
      { x: -55, z: -85, w: 22, d: 22, h: 22 },
      { x: 55, z: -55, w: 24, d: 24, h: 32 },
      { x: 85, z: -55, w: 22, d: 26, h: 42 },
      { x: 55, z: -85, w: 24, d: 22, h: 26 },
      { x: -85, z: 55, w: 24, d: 24, h: 30 },
      { x: 85, z: 55, w: 24, d: 24, h: 38 },
      { x: -85, z: 120, w: 26, d: 26, h: 25 },
      { x: 85, z: 120, w: 26, d: 26, h: 32 }
    ];

    buildingSpots.forEach((b, idx) => {
      const color = buildingColors[idx % buildingColors.length];
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat);
      mesh.position.set(b.x, b.h / 2, b.z);
      this.scene.add(mesh);

      // Algumas janelas iluminadas no prédio
      for (let y = 4; y < b.h - 4; y += 4.5) {
        for (let xOff = -b.w / 2 + 3; xOff < b.w / 2 - 2; xOff += 4.5) {
          if (Math.random() > 0.4) {
            const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), windowMat);
            win.position.set(b.x + xOff, y, b.z + b.d / 2 + 0.05);
            this.scene.add(win);
          }
        }
      }
    });
  }

  // ============================================================
  // POSTES DE ILUMINAÇÃO PÚBLICA COM LUZES HALÓGENAS
  // ============================================================
  buildStreetLights() {
    const lightPositions = [
      { x: 9.5, z: 25 },
      { x: 9.5, z: 80 },
      { x: 9.5, z: -25 },
      { x: 9.5, z: -80 },
      { x: -9.5, z: 25 },
      { x: -9.5, z: 80 },
      { x: -9.5, z: -25 },
      { x: -9.5, z: -80 },
      // Pista transversal
      { x: 35, z: 9.5 },
      { x: 90, z: 9.5 },
      { x: -35, z: 9.5 },
      { x: -90, z: 9.5 }
    ];

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x444455, metalness: 0.7, roughness: 0.3 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffddaa });

    lightPositions.forEach(lp => {
      const group = new THREE.Group();
      group.position.set(lp.x, 0, lp.z);

      // Poste vertical
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7.5, 12), poleMat);
      pole.position.y = 3.75;
      group.add(pole);

      // Braço curvado apontando para a rua
      const armDir = lp.x > 0 ? -1 : 1;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.12, 0.12), poleMat);
      arm.position.set(armDir * 0.9, 7.4, 0);
      group.add(arm);

      // Luminária
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.3), bulbMat);
      lamp.position.set(armDir * 1.8, 7.3, 0);
      group.add(lamp);

      // Ponto de luz no chão
      const light = new THREE.PointLight(0xffddaa, 3.5, 28, 1.3);
      light.position.set(armDir * 1.8, 7.0, 0);
      group.add(light);
      this.streetLights.push(light);

      this.scene.add(group);
    });
  }

  // ============================================================
  // PALMEIRAS E ÁRVORES TROPICAIS BRASILEIRAS
  // ============================================================
  buildTreesAndPalms() {
    const palmSpots = [
      { x: 10, z: 10 },
      { x: -10, z: 10 },
      { x: 10, z: -10 },
      { x: -10, z: -10 },
      { x: 10.5, z: 50 },
      { x: -10.5, z: 50 },
      { x: 10.5, z: -50 },
      { x: -10.5, z: -50 }
    ];

    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4228, roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x1f662f, roughness: 0.6 });

    palmSpots.forEach(p => {
      const group = new THREE.Group();
      group.position.set(p.x, 0, p.z);

      // Tronco de palmeira com curvatura
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.5, 10), trunkMat);
      trunk.position.set(0, 3.25, 0);
      trunk.rotation.z = (Math.random() - 0.5) * 0.12;
      group.add(trunk);

      // Folhas em leque
      for (let i = 0; i < 7; i++) {
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3.2, 4), leafMat);
        leaf.position.set(0, 6.4, 0);
        leaf.rotation.z = Math.PI / 3;
        leaf.rotation.y = (i / 7) * Math.PI * 2;
        group.add(leaf);
      }

      this.scene.add(group);
    });
  }

  // ============================================================
  // SISTEMA DE FAÍSCAS (RASPAR NO CHÃO) E FUMAÇA (BURNOUT)
  // ============================================================
  setupParticleSystems() {
    this.sparkGroup = new THREE.Group();
    this.scene.add(this.sparkGroup);

    this.smokeGroup = new THREE.Group();
    this.scene.add(this.smokeGroup);

    // Geometria e materiais reutilizáveis
    this.sparkGeo = new THREE.BufferGeometry();
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });

    this.smokeMat = new THREE.MeshBasicMaterial({
      color: 0xcccccc,
      transparent: true,
      opacity: 0.5
    });
  }

  emitSparks(carPos, heading, intensity = 1.0) {
    const baseCount = this.particleQuality === 'low' ? 3 : 8;
    const count = Math.min(this.particleQuality === 'low' ? 4 : 12, Math.floor(baseCount * intensity));
    for (let i = 0; i < count; i++) {
      const sparkMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.04 + Math.random() * 0.04, 4, 4),
        new THREE.MeshBasicMaterial({
          color: Math.random() > 0.3 ? 0xffcc00 : 0xff4400
        })
      );

      // Surgem embaixo do carro / ponteira
      const spread = (Math.random() - 0.5) * 0.8;
      sparkMesh.position.set(
        carPos.x - Math.sin(heading) * 1.5 + spread,
        0.05 + Math.random() * 0.1,
        carPos.z - Math.cos(heading) * 1.5 + spread
      );

      const speed = 4 + Math.random() * 8;
      const angle = heading + Math.PI + (Math.random() - 0.5) * 0.8;
      const vel = new THREE.Vector3(
        Math.sin(angle) * speed,
        1.5 + Math.random() * 2.5,
        Math.cos(angle) * speed
      );

      this.sparkGroup.add(sparkMesh);
      this.sparks.push({ mesh: sparkMesh, vel, life: 0.35 + Math.random() * 0.25 });
    }
  }

  emitTireSmoke(wheelPos) {
    if (this.particleQuality === 'low' && Math.random() > 0.4) {
      return; // Reduz alocações em modo leve
    }
    const smokeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.25, 5, 5),
      this.smokeMat.clone()
    );
    smokeMesh.position.copy(wheelPos);
    smokeMesh.position.y += 0.15;

    this.smokeGroup.add(smokeMesh);
    this.smokes.push({
      mesh: smokeMesh,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.8 + Math.random() * 0.5, (Math.random() - 0.5) * 0.5),
      scale: 0.3,
      opacity: 0.6,
      life: 0.8
    });
  }

  updateParticles(dt) {
    // Atualizar Faíscas
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparkGroup.remove(s.mesh);
        this.sparks.splice(i, 1);
        continue;
      }
      s.vel.y -= 18.0 * dt; // Gravidade
      s.mesh.position.addScaledVector(s.vel, dt);
      if (s.mesh.position.y < 0.02) {
        s.mesh.position.y = 0.02;
        s.vel.y *= -0.4; // Quicar no chão
      }
    }

    // Atualizar Fumaça
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const sm = this.smokes[i];
      sm.life -= dt;
      if (sm.life <= 0) {
        this.smokeGroup.remove(sm.mesh);
        this.smokes.splice(i, 1);
        continue;
      }
      sm.mesh.position.addScaledVector(sm.vel, dt);
      sm.scale += dt * 1.6;
      sm.opacity -= dt * 0.7;
      sm.mesh.scale.set(sm.scale, sm.scale, sm.scale);
      sm.mesh.material.opacity = Math.max(0, sm.opacity);
    }
  }

  // Checa impacto do carro com lombadas
  checkSpeedBumpImpact(carPos, carSuspensionAvg) {
    for (let b of this.speedBumps) {
      const dist = Math.hypot(carPos.x - b.x, carPos.z - b.z);
      if (dist < b.radius) {
        // Se a suspensão estiver muito baixa (menos de 0.3), carro raspa violentamente!
        const isLow = carSuspensionAvg < 0.3;
        return {
          hit: true,
          scraping: isLow,
          bumpHeight: b.height
        };
      }
    }
    return { hit: false, scraping: false, bumpHeight: 0 };
  }
}
