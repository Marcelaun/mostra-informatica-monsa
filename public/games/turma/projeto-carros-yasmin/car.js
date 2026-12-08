import * as THREE from 'three';

// ============================================================
// CAR GENERATOR & SUSPENSION SIMULATOR
// ============================================================

export class LoweredCar {
  constructor(scene, audioManager) {
    this.scene = scene;
    this.audio = audioManager;

    // Configurações do Carro
    this.modelType = 'gol'; // 'gol', 'saveiro', 'sedan'
    this.carColor = 0xd91424; // Vermelho Candy padrão
    this.wheelColor = 0xdddddd; // Alumínio diamantado
    this.caliperColor = 0xe60000; // Pinças vermelhas
    this.tintColor = 0x111111; // Insulfilm escuro
    this.tintOpacity = 0.85;
    this.neonColor = 0x00ffff; // Ciano vibrante
    this.neonEnabled = true;
    this.headlightsOn = true;

    // Suspensão a Ar (0 = socado no chão, 1 = alto original)
    this.suspensionFront = 0.15; // padrão: rebaixado
    this.suspensionRear = 0.15;
    this.targetFront = 0.15;
    this.targetRear = 0.15;
    this.camberAngle = -0.06; // Leve cambagem negativa estilo stance

    // Estado Físico e Condução
    this.position = new THREE.Vector3(0, 0, 0);
    this.speed = 0; // m/s
    this.speedKmh = 0;
    this.acceleration = 0;
    this.steeringAngle = 0;
    this.targetSteering = 0;
    this.heading = 0; // rotação Y
    this.rpm = 900;
    this.gear = 1;

    // Dinâmica de peso (pitch/roll na aceleração/curva)
    this.bodyPitch = 0;
    this.bodyRoll = 0;

    // Objetos 3D
    this.root = new THREE.Group();
    this.bodyGroup = new THREE.Group();
    this.wheels = []; // { mesh, isFront, isLeft, baseOffset, currentY }
    this.headlightMeshes = [];
    this.taillightMeshes = [];
    this.reverseMeshes = [];
    this.neonLight = null;
    this.neonMesh = null;
    this.speakerCones = []; // Para pulsar no som
    this.exhaustMesh = null;
    this.exhaustFire = null;

    // Efeitos de partículas
    this.sparks = [];
    this.tireSmokes = [];
    this.isScrapingGround = false;

    // Materiais compartilhados
    this.initMaterials();
    this.buildCar();
    this.scene.add(this.root);
  }

  initMaterials() {
    this.materials = {
      body: new THREE.MeshPhysicalMaterial({
        color: this.carColor,
        metalness: 0.85,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        reflectivity: 0.9,
      }),
      blackTrim: new THREE.MeshStandardMaterial({
        color: 0x181818,
        roughness: 0.7,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.98,
        roughness: 0.05,
      }),
      rim: new THREE.MeshStandardMaterial({
        color: this.wheelColor,
        metalness: 0.9,
        roughness: 0.15,
      }),
      tire: new THREE.MeshStandardMaterial({
        color: 0x151515,
        roughness: 0.9,
      }),
      brakeDisc: new THREE.MeshStandardMaterial({
        color: 0xbbbbbb,
        metalness: 0.95,
        roughness: 0.2,
      }),
      caliper: new THREE.MeshStandardMaterial({
        color: this.caliperColor,
        metalness: 0.3,
        roughness: 0.3,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: this.tintColor,
        metalness: 0.1,
        roughness: 0.1,
        transmission: 0.25,
        transparent: true,
        opacity: this.tintOpacity,
      }),
      headlightGlass: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 1.2,
        roughness: 0.1,
      }),
      headlightOff: new THREE.MeshStandardMaterial({
        color: 0xcccccc,
        roughness: 0.2,
      }),
      taillightGlass: new THREE.MeshStandardMaterial({
        color: 0xcc0000,
        emissive: 0xaa0000,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      }),
      reverseGlass: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x000000,
        emissiveIntensity: 0,
      }),
      neon: new THREE.MeshBasicMaterial({
        color: this.neonColor,
        transparent: true,
        opacity: 0.9,
      }),
      speakerCone: new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        roughness: 0.4,
      }),
      speakerRing: new THREE.MeshStandardMaterial({
        color: 0x3333ff,
        emissive: 0x1111aa,
        emissiveIntensity: 0.8,
      }),
      exhaustFireMat: new THREE.MeshBasicMaterial({
        color: 0x00aaff,
        transparent: true,
        opacity: 0.9,
      })
    };
  }

  buildCar() {
    // Limpar nós antigos se já construídos
    while (this.root.children.length > 0) {
      this.root.remove(this.root.children[0]);
    }
    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    this.wheels = [];
    this.headlightMeshes = [];
    this.taillightMeshes = [];
    this.reverseMeshes = [];
    this.speakerCones = [];

    if (this.modelType === 'gol') {
      this.buildGolQuadrado();
    } else if (this.modelType === 'saveiro') {
      this.buildSaveiroCross();
    } else {
      this.buildSedanSport();
    }

    this.buildWheels();
    this.buildUnderglowNeon();
    this.buildExhaustFire();
    this.updateLights();
  }

  // ============================================================
  // MODELO 1: GOL QUADRADO (O clássico dos rebaixados)
  // ============================================================
  buildGolQuadrado() {
    const bg = this.bodyGroup;

    // Chassi Principal inferior
    const floorGeo = new THREE.BoxGeometry(1.68, 0.16, 3.6);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.blackTrim);
    floorMesh.position.y = 0.22;
    bg.add(floorMesh);

    // Carroceria Inferior (Portas, capô, para-lamas)
    const lowerBodyGeo = new THREE.BoxGeometry(1.72, 0.52, 3.75);
    const lowerBody = new THREE.Mesh(lowerBodyGeo, this.materials.body);
    lowerBody.position.set(0, 0.48, 0);
    bg.add(lowerBody);

    // Capô ligeiramente inclinado para frente
    const hoodGeo = new THREE.BoxGeometry(1.66, 0.12, 1.25);
    const hood = new THREE.Mesh(hoodGeo, this.materials.body);
    hood.position.set(0, 0.72, 1.15);
    hood.rotation.x = 0.04;
    bg.add(hood);

    // Cabine / Teto Quadrado
    const cabinGeo = new THREE.BoxGeometry(1.54, 0.48, 1.95);
    const cabin = new THREE.Mesh(cabinGeo, this.materials.body);
    cabin.position.set(0, 0.95, -0.32);
    bg.add(cabin);

    // Teto fino superior
    const roofGeo = new THREE.BoxGeometry(1.5, 0.05, 1.85);
    const roof = new THREE.Mesh(roofGeo, this.materials.body);
    roof.position.set(0, 1.21, -0.32);
    bg.add(roof);

    // Para-brisa dianteiro (ângulo característico)
    const windshieldGeo = new THREE.BoxGeometry(1.48, 0.44, 0.08);
    const windshield = new THREE.Mesh(windshieldGeo, this.materials.glass);
    windshield.position.set(0, 0.94, 0.65);
    windshield.rotation.x = 0.35;
    bg.add(windshield);

    // Vidro Traseiro com aerofólio
    const rearWindowGeo = new THREE.BoxGeometry(1.48, 0.44, 0.08);
    const rearWindow = new THREE.Mesh(rearWindowGeo, this.materials.glass);
    rearWindow.position.set(0, 0.94, -1.28);
    rearWindow.rotation.x = -0.35;
    bg.add(rearWindow);

    // Vidros Laterais
    const sideWindowGeo = new THREE.BoxGeometry(0.04, 0.38, 1.7);
    const leftWindow = new THREE.Mesh(sideWindowGeo, this.materials.glass);
    leftWindow.position.set(-0.76, 0.96, -0.32);
    const rightWindow = new THREE.Mesh(sideWindowGeo, this.materials.glass);
    rightWindow.position.set(0.76, 0.96, -0.32);
    bg.add(leftWindow);
    bg.add(rightWindow);

    // Frisos pretos laterais clássicos do Gol GL/GTI
    const trimGeo = new THREE.BoxGeometry(1.74, 0.08, 3.4);
    const trim = new THREE.Mesh(trimGeo, this.materials.blackTrim);
    trim.position.set(0, 0.42, 0);
    bg.add(trim);

    // Para-choque Dianteiro com Spoiler/Milha
    const frontBumperGeo = new THREE.BoxGeometry(1.74, 0.24, 0.3);
    const frontBumper = new THREE.Mesh(frontBumperGeo, this.materials.blackTrim);
    frontBumper.position.set(0, 0.32, 1.95);
    bg.add(frontBumper);

    // Grade dianteira com logo central
    const grillGeo = new THREE.BoxGeometry(1.1, 0.18, 0.1);
    const grill = new THREE.Mesh(grillGeo, this.materials.blackTrim);
    grill.position.set(0, 0.58, 1.88);
    bg.add(grill);

    // Friso vermelho da grade (estilo GTI)
    const gtiRedGeo = new THREE.BoxGeometry(1.08, 0.02, 0.11);
    const gtiRed = new THREE.Mesh(gtiRedGeo, new THREE.MeshBasicMaterial({ color: 0xff0022 }));
    gtiRed.position.set(0, 0.58, 1.88);
    bg.add(gtiRed);

    // Faróis Principais Dianteiros
    const headlightGeo = new THREE.BoxGeometry(0.3, 0.18, 0.08);
    const hlLeft = new THREE.Mesh(headlightGeo, this.materials.headlightGlass);
    hlLeft.position.set(-0.65, 0.58, 1.89);
    const hlRight = new THREE.Mesh(headlightGeo, this.materials.headlightGlass);
    hlRight.position.set(0.65, 0.58, 1.89);
    bg.add(hlLeft);
    bg.add(hlRight);
    this.headlightMeshes.push(hlLeft, hlRight);

    // Faróis de Milha no Para-choque inferior
    const fogGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16);
    fogGeo.rotateX(Math.PI / 2);
    const fogMat = new THREE.MeshStandardMaterial({ color: 0xffff44, emissive: 0xffaa00, emissiveIntensity: 0.9 });
    const fogLeft = new THREE.Mesh(fogGeo, fogMat);
    fogLeft.position.set(-0.4, 0.28, 2.05);
    const fogRight = new THREE.Mesh(fogGeo, fogMat);
    fogRight.position.set(0.4, 0.28, 2.05);
    bg.add(fogLeft);
    bg.add(fogRight);

    // Para-choque Traseiro
    const rearBumperGeo = new THREE.BoxGeometry(1.74, 0.24, 0.28);
    const rearBumper = new THREE.Mesh(rearBumperGeo, this.materials.blackTrim);
    rearBumper.position.set(0, 0.34, -1.94);
    bg.add(rearBumper);

    // Lanternas Traseiras Fume/Vermelhas
    const taillightGeo = new THREE.BoxGeometry(0.32, 0.18, 0.08);
    const tlLeft = new THREE.Mesh(taillightGeo, this.materials.taillightGlass);
    tlLeft.position.set(-0.66, 0.6, -1.89);
    const tlRight = new THREE.Mesh(taillightGeo, this.materials.taillightGlass);
    tlRight.position.set(0.66, 0.6, -1.89);
    bg.add(tlLeft);
    bg.add(tlRight);
    this.taillightMeshes.push(tlLeft, tlRight);

    // Luz de ré
    const revGeo = new THREE.BoxGeometry(0.1, 0.08, 0.085);
    const revL = new THREE.Mesh(revGeo, this.materials.reverseGlass);
    revL.position.set(-0.45, 0.6, -1.89);
    const revR = new THREE.Mesh(revGeo, this.materials.reverseGlass);
    revR.position.set(0.45, 0.6, -1.89);
    bg.add(revL);
    bg.add(revR);
    this.reverseMeshes.push(revL, revR);

    // Aerofólio de Borracha Clássico GTI
    const spoilerGeo = new THREE.BoxGeometry(1.52, 0.07, 0.22);
    const spoiler = new THREE.Mesh(spoilerGeo, this.materials.blackTrim);
    spoiler.position.set(0, 1.22, -1.35);
    spoiler.rotation.x = -0.1;
    bg.add(spoiler);

    // Escapamento Dimensionado 3 polegadas em Inox
    const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.45, 16);
    exhaustGeo.rotateX(Math.PI / 2);
    this.exhaustMesh = new THREE.Mesh(exhaustGeo, this.materials.chrome);
    this.exhaustMesh.position.set(0.55, 0.24, -1.95);
    this.exhaustMesh.rotation.y = 0.08;
    bg.add(this.exhaustMesh);

    // Caixa de Som no Porta-malas (Subwoofers visíveis pelo vidro traseiro)
    this.buildTrunkSpeakers(bg);
  }

  // ============================================================
  // MODELO 2: SAVEIRO CROSS COM PAREDÃO NA CAÇAMBA
  // ============================================================
  buildSaveiroCross() {
    const bg = this.bodyGroup;

    // Chassi
    const floorGeo = new THREE.BoxGeometry(1.72, 0.16, 4.0);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.blackTrim);
    floorMesh.position.y = 0.22;
    bg.add(floorMesh);

    // Carroceria Frontal e Cabine
    const frontBodyGeo = new THREE.BoxGeometry(1.74, 0.54, 2.1);
    const frontBody = new THREE.Mesh(frontBodyGeo, this.materials.body);
    frontBody.position.set(0, 0.5, 0.95);
    bg.add(frontBody);

    // Cabine Simples
    const cabinGeo = new THREE.BoxGeometry(1.58, 0.5, 1.25);
    const cabin = new THREE.Mesh(cabinGeo, this.materials.body);
    cabin.position.set(0, 0.98, 0.35);
    bg.add(cabin);

    // Para-brisa
    const windshieldGeo = new THREE.BoxGeometry(1.5, 0.46, 0.08);
    const windshield = new THREE.Mesh(windshieldGeo, this.materials.glass);
    windshield.position.set(0, 0.98, 0.98);
    windshield.rotation.x = 0.42;
    bg.add(windshield);

    // Vidro Traseiro Cabine
    const rearCabGlass = new THREE.BoxGeometry(1.4, 0.35, 0.06);
    const rGlass = new THREE.Mesh(rearCabGlass, this.materials.glass);
    rGlass.position.set(0, 0.98, -0.28);
    bg.add(rGlass);

    // Santo Antônio esportivo na caçamba
    const rollbarMat = this.materials.chrome;
    const rbTopGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.5, 16);
    rbTopGeo.rotateZ(Math.PI / 2);
    const rbTop = new THREE.Mesh(rbTopGeo, rollbarMat);
    rbTop.position.set(0, 1.18, -0.35);
    bg.add(rbTop);

    // Caçamba Aberta (Laterais e Tampa)
    const bedSideLGeo = new THREE.BoxGeometry(0.12, 0.45, 1.85);
    const bedSideL = new THREE.Mesh(bedSideLGeo, this.materials.body);
    bedSideL.position.set(-0.8, 0.55, -1.05);
    const bedSideR = new THREE.Mesh(bedSideLGeo, this.materials.body);
    bedSideR.position.set(0.8, 0.55, -1.05);
    bg.add(bedSideL);
    bg.add(bedSideR);

    // Tampa da Caçamba
    const tailgateGeo = new THREE.BoxGeometry(1.65, 0.45, 0.12);
    const tailgate = new THREE.Mesh(tailgateGeo, this.materials.body);
    tailgate.position.set(0, 0.55, -1.98);
    bg.add(tailgate);

    // PAREDÃO DE SOM BRUTO NA CAÇAMBA!
    this.buildPickupWallOfSound(bg);

    // Para-choques e Faróis da Saveiro
    const frontBumperGeo = new THREE.BoxGeometry(1.78, 0.28, 0.32);
    const frontBumper = new THREE.Mesh(frontBumperGeo, this.materials.blackTrim);
    frontBumper.position.set(0, 0.34, 2.05);
    bg.add(frontBumper);

    const hlGeo = new THREE.BoxGeometry(0.34, 0.18, 0.08);
    const hlLeft = new THREE.Mesh(hlGeo, this.materials.headlightGlass);
    hlLeft.position.set(-0.66, 0.6, 2.0);
    const hlRight = new THREE.Mesh(hlGeo, this.materials.headlightGlass);
    hlRight.position.set(0.66, 0.6, 2.0);
    bg.add(hlLeft);
    bg.add(hlRight);
    this.headlightMeshes.push(hlLeft, hlRight);

    // Lanternas traseiras
    const tlGeo = new THREE.BoxGeometry(0.16, 0.38, 0.1);
    const tlLeft = new THREE.Mesh(tlGeo, this.materials.taillightGlass);
    tlLeft.position.set(-0.8, 0.55, -1.98);
    const tlRight = new THREE.Mesh(tlGeo, this.materials.taillightGlass);
    tlRight.position.set(0.8, 0.55, -1.98);
    bg.add(tlLeft);
    bg.add(tlRight);
    this.taillightMeshes.push(tlLeft, tlRight);

    // Escapamento duplo
    const exGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.4, 16);
    exGeo.rotateX(Math.PI / 2);
    this.exhaustMesh = new THREE.Mesh(exGeo, this.materials.chrome);
    this.exhaustMesh.position.set(0.55, 0.24, -2.05);
    bg.add(this.exhaustMesh);
  }

  // ============================================================
  // MODELO 3: SEDAN ESPORTIVO (Estilo Civic / Vectra Stance)
  // ============================================================
  buildSedanSport() {
    const bg = this.bodyGroup;

    // Chassi
    const floorGeo = new THREE.BoxGeometry(1.75, 0.16, 4.2);
    const floorMesh = new THREE.Mesh(floorGeo, this.materials.blackTrim);
    floorMesh.position.y = 0.22;
    bg.add(floorMesh);

    // Carroceria
    const lowerBodyGeo = new THREE.BoxGeometry(1.78, 0.5, 4.3);
    const lowerBody = new THREE.Mesh(lowerBodyGeo, this.materials.body);
    lowerBody.position.set(0, 0.48, 0);
    bg.add(lowerBody);

    // Cabine Aerodinâmica
    const cabinGeo = new THREE.BoxGeometry(1.58, 0.46, 2.2);
    const cabin = new THREE.Mesh(cabinGeo, this.materials.body);
    cabin.position.set(0, 0.94, -0.15);
    bg.add(cabin);

    // Para-brisa inclinado
    const frontWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.5, 0.08), this.materials.glass);
    frontWindshield.position.set(0, 0.94, 0.95);
    frontWindshield.rotation.x = 0.52;
    bg.add(frontWindshield);

    // Vidro traseiro caimento coupé
    const rearWindshield = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.5, 0.08), this.materials.glass);
    rearWindshield.position.set(0, 0.94, -1.25);
    rearWindshield.rotation.x = -0.52;
    bg.add(rearWindshield);

    // Porta-malas traseiro
    const trunkGeo = new THREE.BoxGeometry(1.74, 0.46, 0.9);
    const trunk = new THREE.Mesh(trunkGeo, this.materials.body);
    trunk.position.set(0, 0.58, -1.7);
    bg.add(trunk);

    // Aerofólio esportivo com suportes de alumínio
    const wingGeo = new THREE.BoxGeometry(1.6, 0.05, 0.32);
    const wing = new THREE.Mesh(wingGeo, this.materials.blackTrim);
    wing.position.set(0, 0.95, -2.05);
    bg.add(wing);

    // Suportes do aerofólio
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.08), this.materials.chrome);
    p1.position.set(-0.55, 0.85, -2.0);
    const p2 = p1.clone();
    p2.position.set(0.55, 0.85, -2.0);
    bg.add(p1);
    bg.add(p2);

    // Faróis Agressivos / LED
    const hlGeo = new THREE.BoxGeometry(0.38, 0.14, 0.1);
    const hlLeft = new THREE.Mesh(hlGeo, this.materials.headlightGlass);
    hlLeft.position.set(-0.65, 0.55, 2.15);
    hlLeft.rotation.y = -0.15;
    const hlRight = new THREE.Mesh(hlGeo, this.materials.headlightGlass);
    hlRight.position.set(0.65, 0.55, 2.15);
    hlRight.rotation.y = 0.15;
    bg.add(hlLeft);
    bg.add(hlRight);
    this.headlightMeshes.push(hlLeft, hlRight);

    // Lanternas traseiras em barra de LED contínua
    const tlGeo = new THREE.BoxGeometry(1.55, 0.1, 0.08);
    const tlBar = new THREE.Mesh(tlGeo, this.materials.taillightGlass);
    tlBar.position.set(0, 0.64, -2.15);
    bg.add(tlBar);
    this.taillightMeshes.push(tlBar);

    // Ponteira dupla esportiva
    const exGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.45, 16);
    exGeo.rotateX(Math.PI / 2);
    this.exhaustMesh = new THREE.Mesh(exGeo, this.materials.chrome);
    this.exhaustMesh.position.set(0.52, 0.24, -2.18);
    bg.add(this.exhaustMesh);

    this.buildTrunkSpeakers(bg);
  }

  // ============================================================
  // CAIXA DE GRAVE NO PORTA-MALAS (GOL / SEDAN)
  // ============================================================
  buildTrunkSpeakers(parent) {
    const boxGeo = new THREE.BoxGeometry(1.35, 0.42, 0.6);
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x1f1f2e, roughness: 0.8 });
    const box = new THREE.Mesh(boxGeo, boxMat);
    box.position.set(0, 0.65, -1.25);
    parent.add(box);

    // 2 Subwoofers de 12 polegadas
    const wooferGeo = new THREE.CylinderGeometry(0.24, 0.12, 0.08, 24);
    wooferGeo.rotateX(-Math.PI / 2);

    const positions = [-0.35, 0.35];
    positions.forEach((xPos) => {
      const cone = new THREE.Mesh(wooferGeo, this.materials.speakerCone);
      cone.position.set(xPos, 0.65, -0.95);
      parent.add(cone);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.02, 16, 24),
        this.materials.speakerRing
      );
      ring.position.set(xPos, 0.65, -0.94);
      parent.add(ring);

      this.speakerCones.push(cone);
    });
  }

  // ============================================================
  // SUPER PAREDÃO DE SOM NA CAÇAMBA DA SAVEIRO
  // ============================================================
  buildPickupWallOfSound(parent) {
    // Gabinete principal
    const wallGeo = new THREE.BoxGeometry(1.48, 0.72, 1.6);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x161622, roughness: 0.8 });
    const wall = new THREE.Mesh(wallGeo, wallMat);
    wall.position.set(0, 0.65, -1.05);
    parent.add(wall);

    // 4 Super Woofers de 15"
    const wooferGeo = new THREE.CylinderGeometry(0.22, 0.1, 0.08, 24);
    wooferGeo.rotateX(-Math.PI / 2);

    const coords = [
      [-0.38, 0.82],
      [0.38, 0.82],
      [-0.38, 0.48],
      [0.38, 0.48]
    ];

    coords.forEach(([x, y]) => {
      const cone = new THREE.Mesh(wooferGeo, this.materials.speakerCone);
      cone.position.set(x, y, -0.24);
      parent.add(cone);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22, 0.02, 16, 24),
        this.materials.speakerRing
      );
      ring.position.set(x, y, -0.23);
      parent.add(ring);

      this.speakerCones.push(cone);
    });

    // Cornetas de Alumínio e Super Tweeters no topo
    const hornGeo = new THREE.ConeGeometry(0.08, 0.14, 16);
    hornGeo.rotateX(Math.PI / 2);
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.9, roughness: 0.1 });

    for (let i = -2; i <= 2; i++) {
      const horn = new THREE.Mesh(hornGeo, hornMat);
      horn.position.set(i * 0.28, 1.05, -0.25);
      parent.add(horn);
    }
  }

  // ============================================================
  // RODAS PERSONALIZADAS (ORBITAL / BBS COM PNEU SLICK/STRETCH)
  // ============================================================
  buildWheels() {
    // 4 rodas independentes conectadas ao chassi
    const wheelPositions = [
      { x: -0.84, z: 1.25, isFront: true, isLeft: true },
      { x: 0.84, z: 1.25, isFront: true, isLeft: false },
      { x: -0.84, z: -1.25, isFront: false, isLeft: true },
      { x: 0.84, z: -1.25, isFront: false, isLeft: false }
    ];

    wheelPositions.forEach((pos) => {
      const wheelMount = new THREE.Group();
      wheelMount.position.set(pos.x, 0.32, pos.z);
      this.root.add(wheelMount);

      // Grupo giratório da roda
      const wheelSpinGroup = new THREE.Group();
      wheelMount.add(wheelSpinGroup);

      // Pneu perfil ultra baixo
      const tireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 28);
      tireGeo.rotateZ(Math.PI / 2);
      const tire = new THREE.Mesh(tireGeo, this.materials.tire);
      wheelSpinGroup.add(tire);

      // Borda do Aro Alumínio Polido
      const rimEdgeGeo = new THREE.TorusGeometry(0.26, 0.03, 16, 28);
      rimEdgeGeo.rotateY(Math.PI / 2);
      const rimEdge = new THREE.Mesh(rimEdgeGeo, this.materials.rim);
      wheelSpinGroup.add(rimEdge);

      // Miolo Orbital / Estrela 4 pontas
      const spokeGeo = new THREE.BoxGeometry(0.08, 0.48, 0.06);
      const spoke1 = new THREE.Mesh(spokeGeo, this.materials.rim);
      const spoke2 = spoke1.clone();
      spoke2.rotation.x = Math.PI / 2;
      wheelSpinGroup.add(spoke1);
      wheelSpinGroup.add(spoke2);

      // Calotinha central cromada
      const capGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.24, 16);
      capGeo.rotateZ(Math.PI / 2);
      const cap = new THREE.Mesh(capGeo, this.materials.chrome);
      wheelSpinGroup.add(cap);

      // Disco de freio ventilado + pinça vermelha
      const discGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24);
      discGeo.rotateZ(Math.PI / 2);
      const disc = new THREE.Mesh(discGeo, this.materials.brakeDisc);
      wheelMount.add(disc);

      const caliperGeo = new THREE.BoxGeometry(0.08, 0.12, 0.14);
      const caliper = new THREE.Mesh(caliperGeo, this.materials.caliper);
      caliper.position.set(pos.isLeft ? 0.03 : -0.03, 0.1, 0);
      wheelMount.add(caliper);

      this.wheels.push({
        mount: wheelMount,
        spinGroup: wheelSpinGroup,
        isFront: pos.isFront,
        isLeft: pos.isLeft,
        baseX: pos.x,
        baseZ: pos.z,
        baseY: 0.32
      });
    });
  }

  // ============================================================
  // NEON UNDERGLOW ILUMINANDO O ASFALTO
  // ============================================================
  buildUnderglowNeon() {
    const neonGeo = new THREE.PlaneGeometry(1.6, 3.2);
    neonGeo.rotateX(-Math.PI / 2);

    this.neonMesh = new THREE.Mesh(neonGeo, this.materials.neon);
    this.neonMesh.position.set(0, 0.04, 0);
    this.root.add(this.neonMesh);

    this.neonLight = new THREE.PointLight(this.neonColor, 3.2, 5.0, 1.2);
    this.neonLight.position.set(0, 0.12, 0);
    this.root.add(this.neonLight);
  }

  // ============================================================
  // FOGO NO ESCAPAMENTO (BACKFIRE / NITRO)
  // ============================================================
  buildExhaustFire() {
    const flameGeo = new THREE.ConeGeometry(0.08, 0.35, 8);
    flameGeo.rotateX(-Math.PI / 2);
    this.exhaustFire = new THREE.Mesh(flameGeo, this.materials.exhaustFireMat);
    this.exhaustFire.visible = false;
    this.root.add(this.exhaustFire);
  }

  // ============================================================
  // CONTROLE DA SUSPENSÃO A AR INDEPENDENTE
  // ============================================================
  adjustSuspensionFront(delta) {
    this.targetFront = Math.max(0.0, Math.min(1.0, this.targetFront + delta));
    this.audio.playAirSuspensionSound(delta < 0);
  }

  adjustSuspensionRear(delta) {
    this.targetRear = Math.max(0.0, Math.min(1.0, this.targetRear + delta));
    this.audio.playAirSuspensionSound(delta < 0);
  }

  dropAll() {
    // "Socar no chão" (0 mm)
    this.targetFront = 0.02;
    this.targetRear = 0.02;
    this.audio.playAirSuspensionSound(true);
  }

  liftAll() {
    // Subir tudo para passar de boa
    this.targetFront = 0.85;
    this.targetRear = 0.85;
    this.audio.playAirSuspensionSound(false);
  }

  bounceDance() {
    // Pular / Dança da suspensão a ar
    this.targetFront = Math.random() > 0.5 ? 0.9 : 0.05;
    this.targetRear = Math.random() > 0.5 ? 0.9 : 0.05;
    this.audio.playAirSuspensionSound(true);
  }

  // ============================================================
  // CUSTOMIZAÇÕES VISUAIS DA GARAGEM
  // ============================================================
  setModel(type) {
    if (this.modelType === type) return;
    this.modelType = type;
    this.buildCar();
  }

  setColor(hexColor) {
    this.carColor = hexColor;
    this.materials.body.color.setHex(hexColor);
  }

  setWheelColor(hexColor) {
    this.wheelColor = hexColor;
    this.materials.rim.color.setHex(hexColor);
  }

  setNeonColor(hexColor) {
    this.neonColor = hexColor;
    this.materials.neon.color.setHex(hexColor);
    if (this.neonLight) this.neonLight.color.setHex(hexColor);
  }

  toggleNeon() {
    this.neonEnabled = !this.neonEnabled;
    if (this.neonMesh) this.neonMesh.visible = this.neonEnabled;
    if (this.neonLight) this.neonLight.intensity = this.neonEnabled ? 3.2 : 0;
    return this.neonEnabled;
  }

  toggleHeadlights() {
    this.headlightsOn = !this.headlightsOn;
    this.updateLights();
    return this.headlightsOn;
  }

  updateLights() {
    const intensity = this.headlightsOn ? 1.4 : 0.05;
    const color = this.headlightsOn ? 0xffffff : 0x444444;

    this.headlightMeshes.forEach(hl => {
      hl.material.emissive.setHex(color);
      hl.material.emissiveIntensity = intensity;
    });
  }

  // ============================================================
  // FÍSICA E ATUALIZAÇÃO POR FRAME
  // ============================================================
  update(dt, input) {
    // Interpolar Suspensão a Ar suavemente
    const suspSpeed = 3.5;
    this.suspensionFront += (this.targetFront - this.suspensionFront) * Math.min(1, dt * suspSpeed);
    this.suspensionRear += (this.targetRear - this.suspensionRear) * Math.min(1, dt * suspSpeed);

    // Altura calculada da lataria
    // Se suspensão = 0, chassi fica a 0.06m do chão (raspa no asfalto com qualquer desnível!)
    const frontRideHeight = 0.06 + this.suspensionFront * 0.28;
    const rearRideHeight = 0.06 + this.suspensionRear * 0.28;
    const avgHeight = (frontRideHeight + rearRideHeight) / 2;
    const suspensionPitch = (rearRideHeight - frontRideHeight) * 0.35;

    // Condução / Controles
    const maxSpeedForward = 46; // ~165 km/h
    const maxSpeedReverse = -12; // ~43 km/h
    const accelPower = 18.0;
    const brakePower = 28.0;
    const handbrakePower = 45.0;
    const friction = 1.6;

    let throttle = 0;
    let isBraking = false;

    if (input.forward) {
      throttle = 1.0;
      this.speed += accelPower * dt;
    } else if (input.backward) {
      if (this.speed > 0.5) {
        // Freando
        isBraking = true;
        this.speed -= brakePower * dt;
      } else {
        // Marcha à Ré
        this.speed -= accelPower * 0.6 * dt;
      }
    } else {
      // Desaceleração natural / freio motor
      if (this.speed > 0) {
        this.speed = Math.max(0, this.speed - friction * dt);
      } else if (this.speed < 0) {
        this.speed = Math.min(0, this.speed + friction * dt);
      }
    }

    if (input.handbrake) {
      isBraking = true;
      if (Math.abs(this.speed) > 0.1) {
        this.speed -= Math.sign(this.speed) * handbrakePower * dt;
      }
    }

    // Limites de velocidade
    this.speed = THREE.MathUtils.clamp(this.speed, maxSpeedReverse, maxSpeedForward);
    this.speedKmh = Math.round(this.speed * 3.6);

    // Direção (esterçamento)
    const maxSteer = 0.58;
    let targetSteer = 0;
    if (input.left) targetSteer += maxSteer;
    if (input.right) targetSteer -= maxSteer;

    // Em alta velocidade, reduz o esterçamento para estabilidade
    const speedFactor = 1.0 - Math.min(0.65, Math.abs(this.speed) / maxSpeedForward);
    targetSteer *= speedFactor;

    this.steeringAngle += (targetSteer - this.steeringAngle) * Math.min(1, dt * 10);

    // Viragem do veículo (raio de giro)
    if (Math.abs(this.speed) > 0.05) {
      const turnRate = (this.speed / 2.6) * Math.sin(this.steeringAngle);
      this.heading += turnRate * dt;
    }

    // Dinâmica de peso (Pitch e Roll)
    const targetRoll = -Math.sin(this.steeringAngle) * (this.speed / maxSpeedForward) * 0.12;
    const targetPitch = (throttle ? -0.06 : 0) + (isBraking ? 0.09 : 0) + suspensionPitch;

    this.bodyRoll += (targetRoll - this.bodyRoll) * 0.1;
    this.bodyPitch += (targetPitch - this.bodyPitch) * 0.1;

    // Atualizar posição no mundo
    this.position.x += Math.sin(this.heading) * this.speed * dt;
    this.position.z += Math.cos(this.heading) * this.speed * dt;
    this.root.position.copy(this.position);
    this.root.rotation.y = this.heading;

    // Atualizar grupo da lataria
    this.bodyGroup.position.y = avgHeight;
    this.bodyGroup.rotation.x = this.bodyPitch;
    this.bodyGroup.rotation.z = this.bodyRoll;

    // Atualizar luzes de freio e ré
    this.taillightMeshes.forEach(tl => {
      tl.material.emissiveIntensity = isBraking ? 2.5 : 0.5;
    });
    this.reverseMeshes.forEach(rev => {
      rev.material.emissiveIntensity = (input.backward && this.speed < 0) ? 1.5 : 0;
    });

    // Atualizar Rodas (Posicionamento, Esterçamento e Rotação)
    const wheelRotSpeed = (this.speed / 0.32) * dt;
    this.wheels.forEach(w => {
      // Altura independente da roda com base na suspensão
      const currentSusp = w.isFront ? this.suspensionFront : this.suspensionRear;
      w.mount.position.y = 0.32 - (1.0 - currentSusp) * 0.16;

      // Esterçamento nas dianteiras
      if (w.isFront) {
        w.mount.rotation.y = this.steeringAngle;
      }

      // Cambagem negativa (Camber estilo Stance)
      const camberSign = w.isLeft ? 1 : -1;
      w.mount.rotation.z = this.camberAngle * camberSign;

      // Giro da roda com o movimento
      w.spinGroup.rotation.x += wheelRotSpeed;
    });

    // Simulação do RPM do motor
    if (throttle) {
      this.rpm += (6800 - this.rpm) * 0.08;
    } else {
      const idle = 900;
      const speedRpm = Math.abs(this.speedKmh) * 55;
      const targetRpm = Math.max(idle, speedRpm);
      this.rpm += (targetRpm - this.rpm) * 0.06;
    }

    // Áudio do motor
    this.audio.update(this.rpm, this.speedKmh, throttle, isBraking);

    // Efeito de Fogo no Escapamento ao cortar giro
    const isPopping = this.rpm >= 6600 && throttle;
    if (this.exhaustFire && this.exhaustMesh) {
      if (isPopping && Math.random() > 0.4) {
        this.exhaustFire.visible = true;
        this.exhaustFire.position.copy(this.exhaustMesh.position);
        this.exhaustFire.position.z -= 0.28;
        this.exhaustFire.scale.set(
          0.8 + Math.random() * 0.5,
          0.8 + Math.random() * 0.5,
          1.0 + Math.random() * 0.8
        );
      } else {
        this.exhaustFire.visible = false;
      }
    }

    // Alto-falantes pulsando com os graves do paredão
    if (this.audio.stereoEnabled && this.speakerCones.length > 0) {
      const pulseScale = 1.0 + this.audio.bassPulsing * 0.22;
      this.speakerCones.forEach(cone => {
        cone.scale.set(pulseScale, pulseScale, 1.0 + this.audio.bassPulsing * 0.35);
      });
    }

    // Detecção de raspagem no chão (chassi colado no asfalto)
    this.isScrapingGround = (avgHeight <= 0.09 && Math.abs(this.speedKmh) > 10);
    this.audio.setScraping(this.isScrapingGround, Math.abs(this.speedKmh) / 60);

    // Buzina
    this.audio.playHorn(input.horn || false);
  }

  resetPosition(x = 0, z = 0) {
    this.position.set(x, 0, z);
    this.speed = 0;
    this.heading = 0;
    this.root.position.copy(this.position);
    this.root.rotation.y = 0;
  }
}
