/**
 * Moto Entrega 3D - Motorcycle Model & Physics Controller
 * Constrói o modelo 3D detalhado da moto (cockpit em 1ª pessoa, guidão, painel, smartphone GPS)
 * e gerencia a física, manobras de grau, inclinação e nitro.
 */

import * as THREE from 'three';
import { sound } from './audio.js';

export class Motorcycle {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Estado da moto
    this.position = new THREE.Vector3(3.5, 0, 0);
    this.velocity = 0; // m/s
    this.maxSpeed = 38; // ~137 km/h base
    this.acceleration = 24; // m/s² (arrancada rápida e responsiva)
    this.braking = 35; // m/s²
    this.reverseMaxSpeed = 8; // ~29 km/h
    this.friction = 4.0; // desaceleração natural suave

    this.heading = 0; // rotação no eixo Y (radianos)
    this.turnSpeed = 1.8;
    this.steerAngle = 0;
    this.maxSteerAngle = 0.55;
    this.leanAngle = 0; // inclinação lateral na curva (roll)
    this.maxLeanAngle = 0.52; // ~30 graus

    // Manobra do Grau (Wheelie)
    this.isWheelie = false;
    this.wheelieAngle = 0; // rotação no eixo X (pitch)
    this.targetWheelieAngle = 0;
    this.wheelieScore = 0;
    this.wheelieTime = 0;

    // Nitro
    this.nitro = 100;
    this.maxNitro = 100;
    this.isNitroActive = false;
    this.nitroRechargeRate = 8;
    this.nitroDrainRate = 28;

    // Física de Salto e Obstáculos
    this.jumpY = 0;
    this.jumpVelocity = 0;
    this.slipTimer = 0;

    // Marchas e RPM
    this.gear = 1;
    this.rpm = 1000;
    this.gearRatios = [0.2, 0.38, 0.56, 0.74, 0.88, 1.0]; // 6 marchas

    // Câmera
    this.cameraMode = 'first'; // 'first' ou 'third'
    this.baseFov = 65;
    this.cameraShake = 0;

    // Upgrades
    this.upgrades = {
      speedLevel: 1,
      accelLevel: 1,
      nitroLevel: 1,
      brakesLevel: 1
    };

    // Cor da carenagem
    this.bikeColor = '#e62e00';

    // Construção dos grupos 3D
    this.rootGroup = new THREE.Group();
    this.chassisGroup = new THREE.Group(); // Inclina nas curvas e no grau
    this.forkGroup = new THREE.Group();    // Vira junto com a direção
    this.rootGroup.add(this.chassisGroup);
    this.scene.add(this.rootGroup);

    this._buildMotorcycle();
    this._setupHeadlight();
    this._setupExhaustFlames();
  }

  /**
   * Constrói o modelo 3D estilizado e detalhado da moto esportiva
   */
  _buildMotorcycle() {
    // Materiais PBR
    this.materials = {
      bodyPaint: new THREE.MeshStandardMaterial({
        color: new THREE.Color(this.bikeColor),
        metalness: 0.8,
        roughness: 0.25,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1
      }),
      darkMetal: new THREE.MeshStandardMaterial({
        color: 0x1b1f24,
        metalness: 0.85,
        roughness: 0.35
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: 0xd8e0e8,
        metalness: 0.95,
        roughness: 0.1
      }),
      rubberTire: new THREE.MeshStandardMaterial({
        color: 0x141414,
        roughness: 0.9,
        metalness: 0.1
      }),
      leatherSeat: new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        roughness: 0.7
      }),
      glassScreen: new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x004455,
        roughness: 0.1
      }),
      phoneScreen: new THREE.MeshBasicMaterial({
        color: 0x0a1128
      }),
      redBrakeLight: new THREE.MeshStandardMaterial({
        color: 0xff0022,
        emissive: 0x880011,
        roughness: 0.2
      }),
      neonGold: new THREE.MeshStandardMaterial({
        color: 0xffb703,
        emissive: 0x553300
      })
    };

    // 1. CHASSIS / QUADRO PRINCIPAL
    const frameGeo = new THREE.BoxGeometry(0.24, 0.45, 1.3);
    const frame = new THREE.Mesh(frameGeo, this.materials.darkMetal);
    frame.position.set(0, 0.48, 0);
    this.chassisGroup.add(frame);

    // 2. MOTOR (Bloco e aletas)
    const engineGeo = new THREE.BoxGeometry(0.32, 0.32, 0.45);
    const engine = new THREE.Mesh(engineGeo, this.materials.darkMetal);
    engine.position.set(0, 0.35, 0);
    this.chassisGroup.add(engine);

    // 3. TANQUE DE COMBUSTÍVEL & CARENAGEM SUPERIOR
    const tankGeo = new THREE.BoxGeometry(0.36, 0.32, 0.65);
    this.tankMesh = new THREE.Mesh(tankGeo, this.materials.bodyPaint);
    this.tankMesh.position.set(0, 0.72, 0.25);
    this.chassisGroup.add(this.tankMesh);

    // Carenagem frontal esportiva
    const fairingGeo = new THREE.ConeGeometry(0.22, 0.55, 4);
    fairingGeo.rotateX(Math.PI / 2);
    this.fairingMesh = new THREE.Mesh(fairingGeo, this.materials.bodyPaint);
    this.fairingMesh.position.set(0, 0.78, 0.7);
    this.chassisGroup.add(this.fairingMesh);

    // 4. BANCO DO PILOTO
    const seatGeo = new THREE.BoxGeometry(0.26, 0.14, 0.48);
    const seat = new THREE.Mesh(seatGeo, this.materials.leatherSeat);
    seat.position.set(0, 0.68, -0.25);
    this.chassisGroup.add(seat);

    // 5. CAIXA / BAG DE ENTREGA NA TRASEIRA
    const bagGeo = new THREE.BoxGeometry(0.42, 0.42, 0.38);
    const bagMat = new THREE.MeshStandardMaterial({
      color: 0xd90429, // Vermelho bag clássico
      roughness: 0.6
    });
    const bag = new THREE.Mesh(bagGeo, bagMat);
    bag.position.set(0, 0.85, -0.65);
    this.chassisGroup.add(bag);

    // Faixa refletiva na bag
    const reflectGeo = new THREE.BoxGeometry(0.43, 0.08, 0.39);
    const reflectMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const reflect = new THREE.Mesh(reflectGeo, reflectMat);
    reflect.position.set(0, 0.85, -0.65);
    this.chassisGroup.add(reflect);

    // Lanterna Traseira (Luz de freio)
    const tailLightGeo = new THREE.BoxGeometry(0.2, 0.06, 0.04);
    this.tailLight = new THREE.Mesh(tailLightGeo, this.materials.redBrakeLight);
    this.tailLight.position.set(0, 0.62, -0.85);
    this.chassisGroup.add(this.tailLight);

    // 6. ESCAPAMENTO DUPLO ESPORTIVO
    const pipeGeo = new THREE.CylinderGeometry(0.04, 0.05, 0.7, 12);
    pipeGeo.rotateX(Math.PI / 2 - 0.2);
    const pipeR = new THREE.Mesh(pipeGeo, this.materials.chrome);
    pipeR.position.set(0.18, 0.35, -0.4);
    this.chassisGroup.add(pipeR);

    // 7. RODA TRASEIRA
    const rearWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.16, 24);
    rearWheelGeo.rotateZ(Math.PI / 2);
    this.rearWheel = new THREE.Mesh(rearWheelGeo, this.materials.rubberTire);
    this.rearWheel.position.set(0, 0.32, -0.65);
    this.chassisGroup.add(this.rearWheel);

    // Aro traseiro metálico
    const rearRimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.165, 16);
    rearRimGeo.rotateZ(Math.PI / 2);
    const rearRim = new THREE.Mesh(rearRimGeo, this.materials.darkMetal);
    this.rearWheel.add(rearRim);

    // 8. CONJUNTO DIANTEIRO (GARFO, GUIDÃO, RODA DIANTEIRA)
    // O garfo fica pivotado no chassis e gira com o esterçamento
    this.forkGroup.position.set(0, 0.32, 0.75);
    this.chassisGroup.add(this.forkGroup);

    // Hastes do Garfo (Suspensão dianteira cromada)
    const forkTubeGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.75, 12);
    forkTubeGeo.rotateX(-0.35); // Ângulo de cáster
    const forkL = new THREE.Mesh(forkTubeGeo, this.materials.chrome);
    forkL.position.set(-0.1, 0.25, 0);
    const forkR = new THREE.Mesh(forkTubeGeo, this.materials.chrome);
    forkR.position.set(0.1, 0.25, 0);
    this.forkGroup.add(forkL);
    this.forkGroup.add(forkR);

    // Mesa superior do guidão (Triple clamp)
    const clampGeo = new THREE.BoxGeometry(0.28, 0.04, 0.1);
    const clamp = new THREE.Mesh(clampGeo, this.materials.darkMetal);
    clamp.position.set(0, 0.58, -0.1);
    this.forkGroup.add(clamp);

    // Guidão Esportivo (Barra transversal)
    const barGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.72, 12);
    barGeo.rotateZ(Math.PI / 2);
    const bar = new THREE.Mesh(barGeo, this.materials.darkMetal);
    bar.position.set(0, 0.62, -0.1);
    this.forkGroup.add(bar);

    // Punhos / Manoplas de borracha
    const gripGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.14, 12);
    gripGeo.rotateZ(Math.PI / 2);
    const gripL = new THREE.Mesh(gripGeo, this.materials.rubberTire);
    gripL.position.set(-0.3, 0.62, -0.1);
    const gripR = new THREE.Mesh(gripGeo, this.materials.rubberTire);
    gripR.position.set(0.3, 0.62, -0.1);
    this.forkGroup.add(gripL);
    this.forkGroup.add(gripR);

    // Manetes de freio e embreagem
    const leverGeo = new THREE.BoxGeometry(0.12, 0.015, 0.02);
    const leverL = new THREE.Mesh(leverGeo, this.materials.chrome);
    leverL.position.set(-0.28, 0.6, -0.06);
    const leverR = new THREE.Mesh(leverGeo, this.materials.chrome);
    leverR.position.set(0.28, 0.6, -0.06);
    this.forkGroup.add(leverL);
    this.forkGroup.add(leverR);

    // Retrovisores (Esquerdo e Direito)
    const mirrorStemGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8);
    const mirrorGlassGeo = new THREE.BoxGeometry(0.1, 0.06, 0.015);

    const mirrorL = new THREE.Group();
    const stemL = new THREE.Mesh(mirrorStemGeo, this.materials.darkMetal);
    stemL.rotation.z = -0.5;
    const glassL = new THREE.Mesh(mirrorGlassGeo, this.materials.chrome);
    glassL.position.set(-0.1, 0.1, 0);
    mirrorL.add(stemL);
    mirrorL.add(glassL);
    mirrorL.position.set(-0.32, 0.68, -0.08);
    this.forkGroup.add(mirrorL);

    const mirrorR = new THREE.Group();
    const stemR = new THREE.Mesh(mirrorStemGeo, this.materials.darkMetal);
    stemR.rotation.z = 0.5;
    const glassR = new THREE.Mesh(mirrorGlassGeo, this.materials.chrome);
    glassR.position.set(0.1, 0.1, 0);
    mirrorR.add(stemR);
    mirrorR.add(glassR);
    mirrorR.position.set(0.32, 0.68, -0.08);
    this.forkGroup.add(mirrorR);

    // 9. PAINEL DIGITAL & SMARTPHONE GPS FIXADO NO GUIDÃO
    // Painel Central LCD
    const dashGeo = new THREE.BoxGeometry(0.2, 0.1, 0.04);
    dashGeo.rotateX(-0.5);
    const dash = new THREE.Mesh(dashGeo, this.materials.glassScreen);
    dash.position.set(0, 0.68, -0.04);
    this.forkGroup.add(dash);

    // Suporte e Smartphone GPS (à esquerda do painel)
    const phoneBodyGeo = new THREE.BoxGeometry(0.08, 0.14, 0.015);
    phoneBodyGeo.rotateX(-0.5);
    phoneBodyGeo.rotateY(0.15);
    const phone = new THREE.Mesh(phoneBodyGeo, this.materials.darkMetal);
    phone.position.set(-0.14, 0.72, -0.04);

    // Tela do celular
    const phoneScreenGeo = new THREE.PlaneGeometry(0.07, 0.12);
    phoneScreenGeo.rotateX(-0.5);
    phoneScreenGeo.rotateY(0.15);
    const phoneScreen = new THREE.Mesh(phoneScreenGeo, this.materials.phoneScreen);
    phoneScreen.position.set(-0.14, 0.722, -0.032);

    this.forkGroup.add(phone);
    this.forkGroup.add(phoneScreen);

    // 10. RODA DIANTEIRA
    const frontWheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.13, 24);
    frontWheelGeo.rotateZ(Math.PI / 2);
    this.frontWheel = new THREE.Mesh(frontWheelGeo, this.materials.rubberTire);
    this.frontWheel.position.set(0, 0, 0); // Fica na ponta do garfo
    this.forkGroup.add(this.frontWheel);

    const frontRimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.135, 16);
    frontRimGeo.rotateZ(Math.PI / 2);
    const frontRim = new THREE.Mesh(frontRimGeo, this.materials.darkMetal);
    this.frontWheel.add(frontRim);

    // Disco de Freio dianteiro perfurado
    const brakeDiscGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.01, 16);
    brakeDiscGeo.rotateZ(Math.PI / 2);
    const brakeDisc = new THREE.Mesh(brakeDiscGeo, this.materials.chrome);
    brakeDisc.position.set(0.08, 0, 0);
    this.frontWheel.add(brakeDisc);
  }

  /**
   * Configura o farol potente da moto com SpotLight dinâmica
   */
  _setupHeadlight() {
    this.headlight = new THREE.SpotLight(0xffffff, 4.0, 60, Math.PI / 5, 0.4, 1.2);
    this.headlight.position.set(0, 0.7, 0.85);

    this.headlightTarget = new THREE.Object3D();
    this.headlightTarget.position.set(0, 0, 15);
    this.chassisGroup.add(this.headlightTarget);

    this.headlight.target = this.headlightTarget;
    this.chassisGroup.add(this.headlight);

    // Lâmpada física visível no farol
    const bulbGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(0, 0.7, 0.82);
    this.chassisGroup.add(bulb);
  }

  /**
   * Chamas do Nitro no escapamento
   */
  _setupExhaustFlames() {
    const flameGeo = new THREE.ConeGeometry(0.06, 0.35, 8);
    flameGeo.rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85
    });
    this.exhaustFlame = new THREE.Mesh(flameGeo, flameMat);
    this.exhaustFlame.position.set(0.18, 0.33, -0.85);
    this.exhaustFlame.visible = false;
    this.chassisGroup.add(this.exhaustFlame);
  }

  /**
   * Atualiza a física da moto a cada frame
   */
  update(delta, input) {
    if (delta > 0.1) delta = 0.1; // Previne salto de física em lag

    // 1. Processamento de Nitro
    if (input.nitro && this.nitro > 5 && this.velocity > 5) {
      this.isNitroActive = true;
      this.nitro = Math.max(0, this.nitro - this.nitroDrainRate * delta);
      this.exhaustFlame.visible = true;
      this.exhaustFlame.scale.set(
        1 + Math.sin(Date.now() * 0.05) * 0.3,
        1 + Math.cos(Date.now() * 0.04) * 0.4,
        1.5 + Math.random() * 0.5
      );
    } else {
      this.isNitroActive = false;
      this.exhaustFlame.visible = false;
      this.nitro = Math.min(this.maxNitro, this.nitro + this.nitroRechargeRate * delta);
    }

    // 2. Aceleração, Freio e Desaceleração
    const currentMaxSpeed = this.isNitroActive ? this.maxSpeed * 1.38 : this.maxSpeed;
    const currentAccel = this.isNitroActive ? this.acceleration * 1.45 : this.acceleration;

    if (input.forward) {
      if (this.velocity < currentMaxSpeed) {
        this.velocity += currentAccel * delta;
      }
    } else if (input.backward) {
      if (this.velocity > 0) {
        // Freio potente
        this.velocity -= this.braking * delta;
        if (this.velocity < 0) this.velocity = 0;
      } else {
        // Marcha à ré
        if (this.velocity > -this.reverseMaxSpeed) {
          this.velocity -= (this.acceleration * 0.5) * delta;
        }
      }
    } else {
      // Fricção natural da pista
      if (this.velocity > 0) {
        this.velocity = Math.max(0, this.velocity - this.friction * delta);
      } else if (this.velocity < 0) {
        this.velocity = Math.min(0, this.velocity + this.friction * delta);
      }
    }

    // Luz de freio acende quando freando
    if (this.tailLight) {
      if (input.backward && this.velocity > 1) {
        this.materials.redBrakeLight.emissive.setHex(0xff0022);
      } else {
        this.materials.redBrakeLight.emissive.setHex(0x550008);
      }
    }

    // 3. Direção & Esterçamento (Steering & Banking)
    const speedRatio = Math.abs(this.velocity) / this.maxSpeed;
    const steerDir = (input.left ? 1 : 0) - (input.right ? 1 : 0);

    // Em alta velocidade a direção fica mais estável e a moto inclina mais
    const targetSteerAngle = steerDir * this.maxSteerAngle * (1 - speedRatio * 0.45);
    this.steerAngle += (targetSteerAngle - this.steerAngle) * 8 * delta;

    if (Math.abs(this.velocity) > 0.2) {
      const turnFactor = this.velocity > 0 ? 1 : -1;
      this.heading += this.steerAngle * this.turnSpeed * (0.4 + speedRatio * 0.7) * turnFactor * delta;

      // Efeito de derrapagem se passou no óleo
      if (this.slipTimer > 0) {
        this.slipTimer -= delta;
        this.heading += Math.sin(Date.now() * 0.02) * 1.6 * delta;
      }
    }

    // Garfo gira com a direção
    this.forkGroup.rotation.y = this.steerAngle * 0.6;

    // Inclinação lateral da moto (Roll)
    const targetLean = -this.steerAngle * 1.1 * Math.min(1.2, speedRatio + 0.2);
    this.leanAngle += (targetLean - this.leanAngle) * 6 * delta;
    if (this.slipTimer > 0) {
      this.leanAngle += Math.cos(Date.now() * 0.025) * 0.25 * delta;
    }

    // 4. Manobra do Grau (Wheelie)
    if (input.wheelie && this.velocity > 3) {
      this.isWheelie = true;
      this.targetWheelieAngle = 0.68; // ~39 graus de inclinação empinada
      this.wheelieTime += delta;
      this.wheelieScore += Math.floor(delta * 120 * (1 + speedRatio));
    } else {
      this.isWheelie = false;
      this.targetWheelieAngle = 0;
      if (this.wheelieTime > 0.8) {
        // Terminou um grau longo
        this.wheelieTime = 0;
      }
    }

    // Pitch suavizado do grau
    this.wheelieAngle += (this.targetWheelieAngle - this.wheelieAngle) * 5 * delta;

    // 5. Suspensão e Rotação das Rodas
    const wheelRotSpeed = (this.velocity / 0.32) * delta;
    this.rearWheel.rotation.x -= wheelRotSpeed;
    // Roda dianteira para de girar se estiver no grau alto!
    if (this.wheelieAngle < 0.3) {
      this.frontWheel.rotation.x -= wheelRotSpeed;
    }

    // 6. Atualização de Posição
    const moveX = Math.sin(this.heading) * this.velocity * delta;
    const moveZ = Math.cos(this.heading) * this.velocity * delta;
    this.position.x += moveX;
    this.position.z += moveZ;

    // Física de salto vertical (lombadas e rampas)
    if (this.jumpY > 0 || this.jumpVelocity > 0) {
      this.jumpY += this.jumpVelocity * delta;
      this.jumpVelocity -= 20 * delta; // Gravidade
      if (this.jumpY <= 0) {
        this.jumpY = 0;
        this.jumpVelocity = 0;
      }
    }

    // Altura Y da moto (sobe ligeiramente no grau e nos saltos)
    const groundY = 0;
    const wheelieYOffset = Math.sin(this.wheelieAngle) * 0.28;
    this.position.y = groundY + wheelieYOffset + this.jumpY;

    // Aplicação na raiz 3D
    this.rootGroup.position.copy(this.position);
    this.rootGroup.rotation.y = this.heading;

    // Rotação do chassis (Roll nas curvas + Pitch no grau)
    this.chassisGroup.rotation.z = this.leanAngle;
    this.chassisGroup.rotation.x = this.wheelieAngle;

    // 7. Cálculo de Marcha e RPM para Som e Painel
    this._calculateGearsAndRPM(input);

    // 8. Atualização do Áudio Sintetizado
    const throttleVal = input.forward ? (this.isNitroActive ? 1.0 : 0.8) : 0;
    sound.updateEngine(this.rpm, throttleVal, this.isNitroActive);

    // 9. Atualização da Câmera
    this._updateCamera(delta);
  }

  /**
   * Simula marcha realista e rotações por minuto do motor
   */
  _calculateGearsAndRPM(input) {
    const kmh = Math.abs(this.getSpeedKmh());

    if (kmh < 1 && !input.forward) {
      this.gear = 0; // Ponto morto (N)
      this.rpm = 1100 + Math.sin(Date.now() * 0.01) * 80; // Marcha lenta
      return;
    }

    // Determina a marcha baseada na velocidade
    if (kmh < 30) this.gear = 1;
    else if (kmh < 58) this.gear = 2;
    else if (kmh < 88) this.gear = 3;
    else if (kmh < 120) this.gear = 4;
    else if (kmh < 155) this.gear = 5;
    else this.gear = 6;

    // RPM dentro da faixa de marcha
    const gearSpeedMins = [0, 0, 30, 58, 88, 120, 155];
    const gearSpeedMaxs = [0, 30, 58, 88, 120, 155, 260];

    const minS = gearSpeedMins[this.gear] || 0;
    const maxS = gearSpeedMaxs[this.gear] || 180;
    const ratio = Math.min(1, Math.max(0, (kmh - minS) / (maxS - minS)));

    let targetRpm = 2500 + ratio * 8500;
    if (input.forward) targetRpm += 800;
    if (this.isNitroActive) targetRpm = Math.min(12000, targetRpm + 1500);

    this.rpm += (targetRpm - this.rpm) * 0.2;
  }

  /**
   * Atualiza a posição da câmera em 1ª Pessoa (Cockpit) ou 3ª Pessoa
   */
  _updateCamera(delta) {
    const speedRatio = Math.abs(this.velocity) / this.maxSpeed;

    // Efeito de vibração em alta velocidade
    const vibration = speedRatio > 0.6 ? (Math.random() - 0.5) * 0.015 * speedRatio : 0;

    // FOV se expande com a velocidade e nitro (efeito túnel de velocidade)
    const targetFov = this.isNitroActive ? this.baseFov + 18 : this.baseFov + speedRatio * 8;
    this.camera.fov += (targetFov - this.camera.fov) * 5 * delta;
    this.camera.updateProjectionMatrix();

    if (this.cameraMode === 'first') {
      // VISÃO EM 1ª PESSOA (COCKPIT DO PILOTO)
      // A câmera fica posicionada exatamente nos olhos do piloto,
      // logo acima do tanque e ligeiramente atrás do guidão
      const eyeOffset = new THREE.Vector3(
        0,
        1.14 + vibration,
        -0.08
      );

      // Leva em conta a inclinação do chassis e manobra de grau
      eyeOffset.applyAxisAngle(new THREE.Vector3(0, 0, 1), this.leanAngle * 0.4); // Cabeça do piloto compensa parte da curva
      eyeOffset.applyAxisAngle(new THREE.Vector3(1, 0, 0), this.wheelieAngle);
      eyeOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.heading);

      this.camera.position.copy(this.position).add(eyeOffset);

      // Ponto de foco à frente na pista
      const lookAhead = new THREE.Vector3(
        Math.sin(this.heading) * 20,
        -0.5 + Math.sin(this.wheelieAngle) * 8, // Olhar sobe quando empina!
        Math.cos(this.heading) * 20
      );
      this.camera.lookAt(this.camera.position.clone().add(lookAhead));

      // Inclinação suave da câmera no horizonte
      this.camera.rotateZ(-this.leanAngle * 0.25);

    } else {
      // VISÃO EM 3ª PESSOA (CHASE CAMERA)
      const distance = 4.8 + speedRatio * 1.5;
      const height = 1.8 + Math.sin(this.wheelieAngle) * 0.5;

      const camOffset = new THREE.Vector3(
        -Math.sin(this.heading) * distance,
        height,
        -Math.cos(this.heading) * distance
      );

      this.camera.position.copy(this.position).add(camOffset);

      const lookTarget = this.position.clone().add(new THREE.Vector3(0, 0.8, 0));
      this.camera.lookAt(lookTarget);
    }
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'first' ? 'third' : 'first';
    return this.cameraMode;
  }

  setBikeColor(hexColor) {
    this.bikeColor = hexColor;
    if (this.materials.bodyPaint) {
      this.materials.bodyPaint.color.set(hexColor);
    }
  }

  applyUpgrade(type, level) {
    if (type === 'speed') {
      this.upgrades.speedLevel = level;
      this.maxSpeed = 38 + (level - 1) * 7; // Até ~190 km/h sem nitro
    } else if (type === 'accel') {
      this.upgrades.accelLevel = level;
      this.acceleration = 18 + (level - 1) * 4;
    } else if (type === 'nitro') {
      this.upgrades.nitroLevel = level;
      this.nitroDrainRate = 28 - (level - 1) * 3;
      this.nitroRechargeRate = 8 + (level - 1) * 3;
    } else if (type === 'brakes') {
      this.upgrades.brakesLevel = level;
      this.braking = 28 + (level - 1) * 6;
    }
  }

  getSpeedKmh() {
    return Math.round(this.velocity * 3.6);
  }

  resetPosition(x = 0, z = 0) {
    this.position.set(x, 0, z);
    this.velocity = 0;
    this.heading = 0;
    this.steerAngle = 0;
    this.leanAngle = 0;
    this.wheelieAngle = 0;
    this.jumpY = 0;
    this.jumpVelocity = 0;
    this.slipTimer = 0;
  }

  triggerJump(power = 6.0) {
    if (this.jumpY <= 0.05) {
      this.jumpVelocity = power;
    }
  }

  triggerOilSlip(duration = 1.0) {
    this.slipTimer = Math.max(this.slipTimer, duration);
  }
}
