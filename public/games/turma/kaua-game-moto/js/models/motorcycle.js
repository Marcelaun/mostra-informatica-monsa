/**
 * Superbike GP - Procedural 3D Superbike & Racer Model
 * Modelo 3D esportivo detalhado com piloto animado e efeitos visuais
 */
class MotorcycleModel {
  constructor(color = 0xe60000, isPlayer = true) {
    this.primaryColor = color;
    this.isPlayer = isPlayer;

    // Grupos Three.js
    this.mesh = new THREE.Group();
    this.bikeGroup = new THREE.Group();
    this.steeringGroup = new THREE.Group();
    this.frontWheelGroup = new THREE.Group();
    this.rearWheelGroup = new THREE.Group();
    this.riderGroup = new THREE.Group();
    this.exhaustFlame = null;
    this.brakeLightMat = null;

    // Partes do piloto para animação corporal
    this.riderTorso = null;
    this.riderHead = null;
    this.riderLeftLeg = null;
    this.riderRightLeg = null;

    this.buildModel();
  }

  buildModel() {
    // Materiais principais
    const bodyMat = new THREE.MeshStandardMaterial({
      color: this.primaryColor,
      roughness: 0.25,
      metalness: 0.65
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.45,
      metalness: 0.35
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.3,
      metalness: 0.8
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.2,
      metalness: 0.9
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.1,
      metalness: 0.95
    });

    const rubberMat = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.85,
      metalness: 0.05
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x050b14,
      transparent: true,
      opacity: 0.65,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.5
    });

    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.9,
      roughness: 0.2
    });

    this.brakeLightMat = new THREE.MeshStandardMaterial({
      color: 0xff0022,
      emissive: 0xff0022,
      emissiveIntensity: 0.3,
      roughness: 0.2
    });

    // ================= 1. CHASSI E MOTOR =================
    // Chassi principal (Twin-Spar Aluminum Frame)
    const frameGeo = new THREE.BoxGeometry(0.38, 0.35, 1.1);
    const frameMesh = new THREE.Mesh(frameGeo, darkMetalMat);
    frameMesh.position.set(0, 0.65, 0.05);
    frameMesh.castShadow = true;
    this.bikeGroup.add(frameMesh);

    // Bloco do Motor 4 cilindros
    const engineGeo = new THREE.BoxGeometry(0.42, 0.42, 0.55);
    const engineMesh = new THREE.Mesh(engineGeo, darkMetalMat);
    engineMesh.position.set(0, 0.45, 0.1);
    engineMesh.castShadow = true;
    this.bikeGroup.add(engineMesh);

    // Tampas laterais do motor (Clutch Cover em bronze)
    const clutchGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16);
    clutchGeo.rotateZ(Math.PI / 2);
    const clutchMesh = new THREE.Mesh(clutchGeo, goldMat);
    clutchMesh.position.set(0.23, 0.42, 0.05);
    this.bikeGroup.add(clutchMesh);

    // Coletor de escapamento (Headers saindo do motor)
    const headerGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.5, 12);
    headerGeo.rotateX(Math.PI / 4);
    const headerMesh = new THREE.Mesh(headerGeo, chromeMat);
    headerMesh.position.set(0.12, 0.3, 0.35);
    this.bikeGroup.add(headerMesh);

    // Ponteira de escapamento esportiva (Muffler)
    const mufflerGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.65, 16);
    mufflerGeo.rotateX(Math.PI / 3);
    const mufflerMesh = new THREE.Mesh(mufflerGeo, carbonMat);
    mufflerMesh.position.set(0.24, 0.48, -0.7);
    mufflerMesh.castShadow = true;
    this.bikeGroup.add(mufflerMesh);

    // Ponta cromada do escapamento
    const tipGeo = new THREE.CylinderGeometry(0.05, 0.055, 0.08, 16);
    tipGeo.rotateX(Math.PI / 3);
    const tipMesh = new THREE.Mesh(tipGeo, chromeMat);
    tipMesh.position.set(0.24, 0.63, -0.98);
    this.bikeGroup.add(tipMesh);

    // Chama do Nitro no escape (escondida por padrão)
    const flameGeo = new THREE.ConeGeometry(0.08, 0.5, 12);
    flameGeo.rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85
    });
    this.exhaustFlame = new THREE.Mesh(flameGeo, flameMat);
    this.exhaustFlame.position.set(0.24, 0.68, -1.25);
    this.exhaustFlame.visible = false;
    this.bikeGroup.add(this.exhaustFlame);

    // Balança traseira (Swingarm)
    const swingarmGeo = new THREE.BoxGeometry(0.32, 0.08, 0.68);
    const swingarmMesh = new THREE.Mesh(swingarmGeo, darkMetalMat);
    swingarmMesh.position.set(0, 0.44, -0.45);
    this.bikeGroup.add(swingarmMesh);

    // ================= 2. CARENAGEM E CARROCERIA =================
    // Tanque de combustível aerodinâmico
    const tankGeo = new THREE.BoxGeometry(0.36, 0.28, 0.62);
    const tankMesh = new THREE.Mesh(tankGeo, bodyMat);
    tankMesh.position.set(0, 0.88, 0.22);
    tankMesh.castShadow = true;
    this.bikeGroup.add(tankMesh);

    // Tampa do tanque
    const capGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16);
    const capMesh = new THREE.Mesh(capGeo, chromeMat);
    capMesh.position.set(0, 1.03, 0.3);
    this.bikeGroup.add(capMesh);

    // Carenagens laterais
    const sideGeo = new THREE.BoxGeometry(0.44, 0.38, 0.7);
    const sideMesh = new THREE.Mesh(sideGeo, bodyMat);
    sideMesh.position.set(0, 0.68, 0.35);
    sideMesh.castShadow = true;
    this.bikeGroup.add(sideMesh);

    // Winglets aerodinâmicos (Downforce Wings)
    const wingGeo = new THREE.BoxGeometry(0.68, 0.03, 0.18);
    const wingMesh = new THREE.Mesh(wingGeo, carbonMat);
    wingMesh.position.set(0, 0.76, 0.68);
    this.bikeGroup.add(wingMesh);

    // Rabeta esportiva (Tail Cowl)
    const tailGeo = new THREE.BoxGeometry(0.26, 0.2, 0.65);
    const tailMesh = new THREE.Mesh(tailGeo, bodyMat);
    tailMesh.position.set(0, 0.86, -0.52);
    tailMesh.rotation.x = 0.18;
    tailMesh.castShadow = true;
    this.bikeGroup.add(tailMesh);

    // Banco de corrida (Racing Seat)
    const seatGeo = new THREE.BoxGeometry(0.28, 0.06, 0.38);
    const seatMesh = new THREE.Mesh(seatGeo, carbonMat);
    seatMesh.position.set(0, 0.82, -0.15);
    this.bikeGroup.add(seatMesh);

    // Lanterna traseira LED
    const brakeGeo = new THREE.BoxGeometry(0.18, 0.04, 0.04);
    const brakeMesh = new THREE.Mesh(brakeGeo, this.brakeLightMat);
    brakeMesh.position.set(0, 0.94, -0.84);
    this.bikeGroup.add(brakeMesh);

    // ================= 3. CONJUNTO DE DIREÇÃO E GUIDÃO =================
    // Posicionado na frente para girar com o guidão
    this.steeringGroup.position.set(0, 0.65, 0.75);

    // Garfos telescópicos invertidos dourados (Golden USD Forks)
    const forkGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.65, 12);
    forkGeo.rotateX(0.25); // Ângulo de cáster da moto

    const forkLeft = new THREE.Mesh(forkGeo, goldMat);
    forkLeft.position.set(-0.13, -0.1, 0.05);
    this.steeringGroup.add(forkLeft);

    const forkRight = new THREE.Mesh(forkGeo, goldMat);
    forkRight.position.set(0.13, -0.1, 0.05);
    this.steeringGroup.add(forkRight);

    // Mesa superior e guidão clip-on
    const handlebarGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.6, 12);
    handlebarGeo.rotateZ(Math.PI / 2);
    const handlebarMesh = new THREE.Mesh(handlebarGeo, darkMetalMat);
    handlebarMesh.position.set(0, 0.26, -0.05);
    this.steeringGroup.add(handlebarMesh);

    // Manoplas de borracha
    const gripGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.12, 12);
    gripGeo.rotateZ(Math.PI / 2);
    const gripL = new THREE.Mesh(gripGeo, rubberMat);
    gripL.position.set(-0.25, 0.26, -0.05);
    this.steeringGroup.add(gripL);

    const gripR = new THREE.Mesh(gripGeo, rubberMat);
    gripR.position.set(0.25, 0.26, -0.05);
    this.steeringGroup.add(gripR);

    // Painel Digital TFT (Dashboard)
    const dashGeo = new THREE.BoxGeometry(0.14, 0.09, 0.03);
    const dashMesh = new THREE.Mesh(dashGeo, carbonMat);
    dashMesh.position.set(0, 0.32, -0.04);
    dashMesh.rotation.x = -0.5;
    this.steeringGroup.add(dashMesh);

    // Carenagem frontal / Bico
    const noseGeo = new THREE.BoxGeometry(0.38, 0.32, 0.35);
    const noseMesh = new THREE.Mesh(noseGeo, bodyMat);
    noseMesh.position.set(0, 0.22, 0.18);
    this.steeringGroup.add(noseMesh);

    // Para-brisa aerodinâmico transparente (Windscreen)
    const shieldGeo = new THREE.BoxGeometry(0.28, 0.25, 0.18);
    const shieldMesh = new THREE.Mesh(shieldGeo, glassMat);
    shieldMesh.position.set(0, 0.42, 0.15);
    shieldMesh.rotation.x = -0.45;
    this.steeringGroup.add(shieldMesh);

    // Faróis duplos LED agressivos
    const lightGeo = new THREE.BoxGeometry(0.1, 0.04, 0.04);
    const lightL = new THREE.Mesh(lightGeo, headlightMat);
    lightL.position.set(-0.11, 0.2, 0.36);
    this.steeringGroup.add(lightL);

    const lightR = new THREE.Mesh(lightGeo, headlightMat);
    lightR.position.set(0.11, 0.2, 0.36);
    this.steeringGroup.add(lightR);

    // Para-lama dianteiro (Front Fender)
    const fenderGeo = new THREE.BoxGeometry(0.18, 0.08, 0.36);
    const fenderMesh = new THREE.Mesh(fenderGeo, bodyMat);
    fenderMesh.position.set(0, -0.08, 0.18);
    this.steeringGroup.add(fenderMesh);

    // ================= 4. RODAS E FREIOS =================
    // Roda Dianteira
    this.frontWheelGroup = this.createWheel(rubberMat, goldMat, chromeMat, 0.32, 0.12, true);
    this.frontWheelGroup.position.set(0, -0.34, 0.18);
    this.steeringGroup.add(this.frontWheelGroup);

    this.bikeGroup.add(this.steeringGroup);

    // Roda Traseira (mais larga)
    this.rearWheelGroup = this.createWheel(rubberMat, goldMat, chromeMat, 0.33, 0.18, false);
    this.rearWheelGroup.position.set(0, 0.33, -0.76);
    this.bikeGroup.add(this.rearWheelGroup);

    // ================= 5. PILOTO 3D (RIDER) =================
    this.buildRider(carbonMat, bodyMat, glassMat);

    this.mesh.add(this.bikeGroup);
  }

  createWheel(rubberMat, rimMat, discMat, radius, width, isFront) {
    const wheelGroup = new THREE.Group();

    // Pneu (Tire)
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, rubberMat);
    tireMesh.castShadow = true;
    wheelGroup.add(tireMesh);

    // Aro de Liga Leve (Alloy Rim)
    const rimGeo = new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, width * 0.9, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    wheelGroup.add(rimMesh);

    // Raios do Aro
    for (let i = 0; i < 5; i++) {
      const spokeGeo = new THREE.BoxGeometry(width * 0.75, radius * 1.35, 0.035);
      const spokeMesh = new THREE.Mesh(spokeGeo, rimMat);
      spokeMesh.rotation.x = (i * Math.PI) / 5;
      wheelGroup.add(spokeMesh);
    }

    // Discos de Freio Perfurados
    const discRadius = radius * 0.68;
    const discGeo = new THREE.CylinderGeometry(discRadius, discRadius, 0.015, 20);
    discGeo.rotateZ(Math.PI / 2);

    const discL = new THREE.Mesh(discGeo, discMat);
    discL.position.x = -width * 0.52;
    wheelGroup.add(discL);

    if (isFront) {
      // Disco duplo na frente
      const discR = new THREE.Mesh(discGeo, discMat);
      discR.position.x = width * 0.52;
      wheelGroup.add(discR);
    }

    return wheelGroup;
  }

  buildRider(suitMat, liveryMat, visorMat) {
    this.riderGroup = new THREE.Group();
    this.riderGroup.position.set(0, 0.85, -0.1);

    // Tronco / Jaqueta com Cupim Aerodinâmico
    const suitBlack = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
    const suitAccent = liveryMat;

    const torsoGeo = new THREE.BoxGeometry(0.32, 0.42, 0.28);
    this.riderTorso = new THREE.Mesh(torsoGeo, suitBlack);
    this.riderTorso.position.set(0, 0.26, 0);
    this.riderTorso.rotation.x = 0.55; // Postura inclinada para frente (Racing Tuck)
    this.riderTorso.castShadow = true;
    this.riderGroup.add(this.riderTorso);

    // Cupim aerodinâmico nas costas (Speed Hump)
    const humpGeo = new THREE.BoxGeometry(0.18, 0.28, 0.12);
    const humpMesh = new THREE.Mesh(humpGeo, suitAccent);
    humpMesh.position.set(0, 0.08, -0.16);
    this.riderTorso.add(humpMesh);

    // Cabeça e Capacete Integral (Full-Face Racing Helmet)
    this.riderHead = new THREE.Group();
    this.riderHead.position.set(0, 0.3, 0.12);

    const helmetGeo = new THREE.SphereGeometry(0.15, 16, 16);
    const helmetMesh = new THREE.Mesh(helmetGeo, suitAccent);
    helmetMesh.castShadow = true;
    this.riderHead.add(helmetMesh);

    // Viseira espelhada fumê
    const visorGeo = new THREE.BoxGeometry(0.2, 0.08, 0.12);
    const visorMesh = new THREE.Mesh(visorGeo, visorMat);
    visorMesh.position.set(0, 0.02, 0.1);
    this.riderHead.add(visorMesh);

    this.riderTorso.add(this.riderHead);

    // Braços segurando o guidão
    const armGeo = new THREE.CylinderGeometry(0.045, 0.04, 0.38, 12);
    armGeo.rotateX(0.7);

    const armL = new THREE.Mesh(armGeo, suitBlack);
    armL.position.set(-0.22, 0.12, 0.18);
    armL.rotation.z = -0.3;
    this.riderTorso.add(armL);

    const armR = new THREE.Mesh(armGeo, suitBlack);
    armR.position.set(0.22, 0.12, 0.18);
    armR.rotation.z = 0.3;
    this.riderTorso.add(armR);

    // Pernas nas pedaleiras esportivas
    const legGeo = new THREE.BoxGeometry(0.1, 0.32, 0.14);

    this.riderLeftLeg = new THREE.Mesh(legGeo, suitBlack);
    this.riderLeftLeg.position.set(-0.19, -0.12, -0.05);
    this.riderLeftLeg.rotation.x = -0.6;
    this.riderGroup.add(this.riderLeftLeg);

    this.riderRightLeg = new THREE.Mesh(legGeo, suitBlack);
    this.riderRightLeg.position.set(0.19, -0.12, -0.05);
    this.riderRightLeg.rotation.x = -0.6;
    this.riderGroup.add(this.riderRightLeg);

    // Raspadores de joelho (Knee Sliders)
    const puckMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const puckGeo = new THREE.BoxGeometry(0.06, 0.08, 0.04);

    const puckL = new THREE.Mesh(puckGeo, puckMat);
    puckL.position.set(-0.06, 0, 0.07);
    this.riderLeftLeg.add(puckL);

    const puckR = new THREE.Mesh(puckGeo, puckMat);
    puckR.position.set(0.06, 0, 0.07);
    this.riderRightLeg.add(puckR);

    this.bikeGroup.add(this.riderGroup);
  }

  // Atualização gráfica por frame
  update(physics, dt) {
    // 1. Posição no mundo 3D
    this.mesh.position.copy(physics.position);

    // 2. Rotação de rumo (Heading/Yaw)
    this.mesh.rotation.y = physics.heading;

    // 3. Inclinação lateral (Lean/Roll) na curva
    this.bikeGroup.rotation.z = physics.leanAngle;

    // 4. Empinada / Mergulho de frenagem (Pitch)
    this.bikeGroup.rotation.x = physics.pitchAngle;

    // 5. Esterçamento do guidão e garfo dianteiro
    this.steeringGroup.rotation.y = physics.frontWheelSteer;

    // 6. Rotação das rodas com a velocidade
    this.frontWheelGroup.rotation.x = physics.wheelRotation;
    this.rearWheelGroup.rotation.x = physics.wheelRotation;

    // 7. Luz de freio acesa quando freando
    if (this.brakeLightMat) {
      const isBraking = physics.speed > 1 && physics.pitchAngle < -0.02;
      this.brakeLightMat.emissiveIntensity = isBraking ? 1.6 : 0.3;
    }

    // 8. Fogo no escape durante Nitro
    if (this.exhaustFlame) {
      this.exhaustFlame.visible = physics.isNitroActive;
      if (physics.isNitroActive) {
        const flicker = 0.8 + Math.random() * 0.5;
        this.exhaustFlame.scale.set(flicker, flicker, flicker * 1.3);
      }
    }

    // 9. Dinâmica do piloto (MotoGP Knee Down / Hang-off)
    if (this.riderTorso && this.riderGroup) {
      // leanIntensity > 0: Curva para a Esquerda
      // leanIntensity < 0: Curva para a Direita
      const leanIntensity = physics.leanAngle / physics.maxLeanAngle; // -1.0 a 1.0
      this.riderGroup.position.x = -leanIntensity * 0.15; // Desloca para o lado de dentro da curva
      this.riderTorso.rotation.z = leanIntensity * 0.22;

      // Joelho para fora na curva (Knee Slider raspando)
      if (leanIntensity > 0.18) {
        // Inclinando para a esquerda: joelho esquerdo para fora
        this.riderLeftLeg.rotation.z = (leanIntensity - 0.18) * 0.7;
        this.riderRightLeg.rotation.z = 0;
      } else if (leanIntensity < -0.18) {
        // Inclinando para a direita: joelho direito para fora
        this.riderRightLeg.rotation.z = (-leanIntensity - 0.18) * 0.7;
        this.riderLeftLeg.rotation.z = 0;
      } else {
        this.riderLeftLeg.rotation.z = 0;
        this.riderRightLeg.rotation.z = 0;
      }

      // Em alta velocidade, piloto agacha mais atrás do para-brisa
      const speedRatio = Math.min(1.0, physics.speed / 70.0);
      this.riderTorso.rotation.x = 0.55 + (speedRatio * 0.22);
    }
  }
}

window.MotorcycleModel = MotorcycleModel;

