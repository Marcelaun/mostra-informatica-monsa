import * as THREE from 'three';

/* ==========================================================================
   AUDIO SYNTHESIZER (Web Audio API - Zero External Dependencies)
   ========================================================================== */
class SoundController {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playHoofStep(rate = 1.0) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Gerador de ruído abafado simulando batida de casco na terra
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(95 * rate, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch (_) {}
  }

  playJump() {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.25);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    } catch (_) {}
  }

  playCollect() {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      // Dois tons alegres e brilhantes (arpeggio de sino)
      [587.33, 880].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = now + idx * 0.07;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.2, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(start);
        osc.stop(start + 0.18);
      });
    } catch (_) {}
  }

  playHit() {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.35);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch (_) {}
  }
}

const sound = new SoundController();

/* ==========================================================================
   PRESETS DE PELAGENS / RAÇAS DE CAVALOS
   ========================================================================== */
export const HORSE_PRESETS = [
  {
    id: 'chestnut',
    name: 'Castanho Alazão',
    desc: 'Pelagem avermelhada musculosa, crina escura e porte clássico',
    bodyColor: 0x8a4b27,
    darkColor: 0x271406,
    saddleColor: 0x3d2011,
    starColor: 0xffffff,
    hoofColor: 0x1f140e,
    badgeBg: '#8a4b27',
    whiteSocks: []
  },
  {
    id: 'black',
    name: 'Negro Ébano',
    desc: 'Imponente e misterioso com pelagem ônix reluzente',
    bodyColor: 0x1c1917,
    darkColor: 0x09090b,
    saddleColor: 0x44403c,
    starColor: 0x78716c,
    hoofColor: 0x09090b,
    badgeBg: '#1c1917',
    whiteSocks: []
  },
  {
    id: 'white',
    name: 'Tordilho Nevado',
    desc: 'Puro e nobre com pelagem branca perolada e crina prateada',
    bodyColor: 0xf8fafc,
    darkColor: 0x94a3b8,
    saddleColor: 0x334155,
    starColor: 0xffffff,
    hoofColor: 0x64748b,
    badgeBg: '#e2e8f0',
    whiteSocks: []
  },
  {
    id: 'palomino',
    name: 'Palomino Dourado',
    desc: 'Dourado reluzente como mel com crina alva como linho',
    bodyColor: 0xd97706,
    darkColor: 0xfef3c7,
    saddleColor: 0x78350f,
    starColor: 0xffffff,
    hoofColor: 0x451a03,
    badgeBg: '#f59e0b',
    whiteSocks: []
  },
  {
    id: 'pinto',
    name: 'Pampa Malhado',
    desc: 'Pelagem malhada com meias brancas distintas nas patas',
    bodyColor: 0x9a3412,
    darkColor: 0x431407,
    saddleColor: 0x27272a,
    starColor: 0xffffff,
    hoofColor: 0x1c1917,
    badgeBg: 'linear-gradient(135deg, #9a3412 50%, #ffffff 50%)',
    whiteSocks: ['frontRight', 'backLeft']
  },
  {
    id: 'celestial',
    name: 'Pégaso Celestial',
    desc: 'Criatura mística com tons azul celeste e crina violeta neon',
    bodyColor: 0x0284c7,
    darkColor: 0x9333ea,
    saddleColor: 0x38bdf8,
    starColor: 0xf43f5e,
    hoofColor: 0x581c87,
    badgeBg: 'linear-gradient(135deg, #0284c7 30%, #9333ea 100%)',
    whiteSocks: [],
    magical: true
  },
  {
    id: 'ruby',
    name: 'Rubi Escarlate',
    desc: 'Pelagem carmesim de fogo com sela escura e estrela dourada',
    bodyColor: 0xbe123c,
    darkColor: 0x18181b,
    saddleColor: 0x4c0519,
    starColor: 0xfacc15,
    hoofColor: 0x18181b,
    badgeBg: 'linear-gradient(135deg, #be123c 50%, #18181b 100%)',
    whiteSocks: []
  }
];

/* ==========================================================================
   MODELO DO CAVALO PROCEDURAL (Geometric Stylized Low-Poly)
   ========================================================================== */
class HorseModel {
  constructor() {
    this.mesh = new THREE.Group();

    // Paleta de Materiais Dinâmicos
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0x8a4b27,
      roughness: 0.65,
      metalness: 0.05
    });

    this.darkMat = new THREE.MeshStandardMaterial({
      color: 0x271406,
      roughness: 0.8
    });

    this.saddleMat = new THREE.MeshStandardMaterial({
      color: 0x3d2011,
      roughness: 0.5
    });

    this.goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.8
    });

    this.whiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7
    });

    this.sockMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.65
    });

    this.hoofMat = new THREE.MeshStandardMaterial({
      color: 0x1f140e,
      roughness: 0.85
    });

    // 1. Tronco / Corpo Principal
    const torsoGeo = new THREE.BoxGeometry(0.85, 0.95, 2.1);
    this.torso = new THREE.Mesh(torsoGeo, this.bodyMat);
    this.torso.position.y = 1.6;
    this.torso.castShadow = true;
    this.torso.receiveShadow = true;
    this.mesh.add(this.torso);

    // Sela e Manta
    const saddleGeo = new THREE.BoxGeometry(0.92, 0.25, 0.8);
    const saddle = new THREE.Mesh(saddleGeo, this.saddleMat);
    saddle.position.set(0, 0.45, -0.1);
    saddle.castShadow = true;
    this.torso.add(saddle);

    const saddleStrapGeo = new THREE.BoxGeometry(0.88, 0.7, 0.15);
    const strap = new THREE.Mesh(saddleStrapGeo, this.darkMat);
    strap.position.set(0, -0.1, -0.1);
    this.torso.add(strap);

    // 2. Pescoço e Cabeça
    this.neck = new THREE.Group();
    this.neck.position.set(0, 0.35, 0.9);

    const neckMeshGeo = new THREE.BoxGeometry(0.48, 1.0, 0.65);
    const neckMesh = new THREE.Mesh(neckMeshGeo, this.bodyMat);
    neckMesh.position.set(0, 0.45, 0.15);
    neckMesh.rotation.x = 0.35;
    neckMesh.castShadow = true;
    this.neck.add(neckMesh);

    // Crina
    const maneGeo = new THREE.BoxGeometry(0.16, 1.05, 0.3);
    const mane = new THREE.Mesh(maneGeo, this.darkMat);
    mane.position.set(0, 0.52, -0.12);
    mane.rotation.x = 0.35;
    this.neck.add(mane);

    // Cabeça
    this.head = new THREE.Group();
    this.head.position.set(0, 0.85, 0.4);

    const headGeo = new THREE.BoxGeometry(0.5, 0.6, 0.85);
    const headMesh = new THREE.Mesh(headGeo, this.bodyMat);
    headMesh.position.set(0, 0, 0.18);
    headMesh.rotation.x = -0.3;
    headMesh.castShadow = true;
    this.head.add(headMesh);

    // Focinho
    const muzzleGeo = new THREE.BoxGeometry(0.42, 0.45, 0.5);
    const muzzle = new THREE.Mesh(muzzleGeo, this.darkMat);
    muzzle.position.set(0, -0.12, 0.55);
    muzzle.rotation.x = -0.3;
    muzzle.castShadow = true;
    this.head.add(muzzle);

    // Estrela na testa
    const starGeo = new THREE.PlaneGeometry(0.18, 0.22);
    this.star = new THREE.Mesh(starGeo, this.whiteMat);
    this.star.position.set(0, 0.18, 0.48);
    this.star.rotation.x = -0.3;
    this.head.add(this.star);

    // Orelhas
    const earGeo = new THREE.ConeGeometry(0.09, 0.25, 4);
    const earL = new THREE.Mesh(earGeo, this.bodyMat);
    earL.position.set(0.16, 0.38, 0.05);
    earL.rotation.x = -0.1;
    const earR = earL.clone();
    earR.position.x = -0.16;
    this.head.add(earL, earR);

    // Olhos
    const eyeGeo = new THREE.BoxGeometry(0.06, 0.08, 0.1);
    const eyeL = new THREE.Mesh(eyeGeo, this.darkMat);
    eyeL.position.set(0.26, 0.05, 0.2);
    const eyeR = eyeL.clone();
    eyeR.position.x = -0.26;
    this.head.add(eyeL, eyeR);

    this.neck.add(this.head);
    this.torso.add(this.neck);

    // 3. Rabo
    this.tail = new THREE.Group();
    this.tail.position.set(0, 0.3, -1.05);
    const tailGeo = new THREE.BoxGeometry(0.18, 0.9, 0.22);
    const tailMesh = new THREE.Mesh(tailGeo, this.darkMat);
    tailMesh.position.set(0, -0.4, -0.1);
    tailMesh.rotation.x = -0.25;
    tailMesh.castShadow = true;
    this.tail.add(tailMesh);
    this.torso.add(this.tail);

    // 4. Pernas (Dianteira E/D, Traseira E/D)
    this.legs = {};
    const legConfigs = [
      { name: 'frontLeft', x: 0.35, z: 0.75, isFront: true },
      { name: 'frontRight', x: -0.35, z: 0.75, isFront: true },
      { name: 'backLeft', x: 0.36, z: -0.75, isFront: false },
      { name: 'backRight', x: -0.36, z: -0.75, isFront: false }
    ];

    legConfigs.forEach(cfg => {
      const legRoot = new THREE.Group();
      legRoot.position.set(cfg.x, -0.2, cfg.z);

      // Coxa / Coxim superior
      const upperGeo = new THREE.BoxGeometry(0.24, 0.7, 0.28);
      const upper = new THREE.Mesh(upperGeo, this.bodyMat);
      upper.position.y = -0.3;
      upper.castShadow = true;
      legRoot.add(upper);

      // Joelho / Canela inferior
      const lowerRoot = new THREE.Group();
      lowerRoot.position.set(0, -0.65, 0);

      const lowerGeo = new THREE.BoxGeometry(0.18, 0.65, 0.2);
      const lower = new THREE.Mesh(lowerGeo, this.bodyMat);
      lower.position.y = -0.28;
      lower.castShadow = true;
      lowerRoot.add(lower);

      // Casco
      const hoofGeo = new THREE.BoxGeometry(0.22, 0.16, 0.26);
      const hoof = new THREE.Mesh(hoofGeo, this.hoofMat);
      hoof.position.set(0, -0.6, 0.02);
      hoof.castShadow = true;
      lowerRoot.add(hoof);

      legRoot.add(lowerRoot);
      this.torso.add(legRoot);

      this.legs[cfg.name] = {
        root: legRoot,
        lower: lowerRoot,
        lowerMesh: lower,
        upperMesh: upper,
        hoofMesh: hoof,
        isFront: cfg.isFront
      };
    });

    this.gallopPhase = 0;
    this.currentPreset = HORSE_PRESETS[0];
  }

  // Aplica uma pelagem/estilo customizado ao cavalo
  applyPreset(preset) {
    if (!preset) return;
    this.currentPreset = preset;

    this.bodyMat.color.setHex(preset.bodyColor);
    this.darkMat.color.setHex(preset.darkColor);
    this.saddleMat.color.setHex(preset.saddleColor);
    this.whiteMat.color.setHex(preset.starColor);
    this.hoofMat.color.setHex(preset.hoofColor || preset.darkColor);

    // Configura marcas de meias brancas nas patas (ex: Pampa)
    const whiteSocks = preset.whiteSocks || [];
    for (const [name, leg] of Object.entries(this.legs)) {
      if (whiteSocks.includes(name)) {
        leg.lowerMesh.material = this.sockMat;
      } else {
        leg.lowerMesh.material = this.bodyMat;
      }
    }
  }

  // Animação de Galope Procedural
  update(dt, speedFactor, isJumping) {
    if (isJumping) {
      // Postura majestosa de salto: pernas dianteiras recolhidas e traseiras estendidas
      this.legs.frontLeft.root.rotation.x = THREE.MathUtils.lerp(this.legs.frontLeft.root.rotation.x, -0.75, dt * 10);
      this.legs.frontRight.root.rotation.x = THREE.MathUtils.lerp(this.legs.frontRight.root.rotation.x, -0.85, dt * 10);
      this.legs.frontLeft.lower.rotation.x = THREE.MathUtils.lerp(this.legs.frontLeft.lower.rotation.x, 0.9, dt * 10);
      this.legs.frontRight.lower.rotation.x = THREE.MathUtils.lerp(this.legs.frontRight.lower.rotation.x, 0.95, dt * 10);

      this.legs.backLeft.root.rotation.x = THREE.MathUtils.lerp(this.legs.backLeft.root.rotation.x, 0.85, dt * 10);
      this.legs.backRight.root.rotation.x = THREE.MathUtils.lerp(this.legs.backRight.root.rotation.x, 0.75, dt * 10);
      this.legs.backLeft.lower.rotation.x = THREE.MathUtils.lerp(this.legs.backLeft.lower.rotation.x, 0.2, dt * 10);
      this.legs.backRight.lower.rotation.x = THREE.MathUtils.lerp(this.legs.backRight.lower.rotation.x, 0.2, dt * 10);

      this.torso.rotation.x = THREE.MathUtils.lerp(this.torso.rotation.x, -0.22, dt * 8);
      this.neck.rotation.x = THREE.MathUtils.lerp(this.neck.rotation.x, 0.2, dt * 8);
      return false;
    }

    // Galope Rítmico de 4 tempos
    const freq = 12 * speedFactor;
    this.gallopPhase += dt * freq;

    const p = this.gallopPhase;
    const sinP = Math.sin(p);
    const cosP = Math.cos(p);

    // Oscilação vertical e arfagem do corpo (pitch & bounce)
    this.torso.position.y = 1.6 + Math.sin(p * 2) * 0.12;
    this.torso.rotation.x = sinP * 0.12;
    this.torso.rotation.z = Math.cos(p) * 0.04;

    // Movimentação da cabeça e pescoço
    this.neck.rotation.x = -sinP * 0.1;
    this.head.rotation.x = sinP * 0.08;

    // Rabo esvoaçante
    this.tail.rotation.x = -0.3 + Math.abs(sinP) * 0.4;
    this.tail.rotation.z = Math.cos(p) * 0.25;

    // Rotação das pernas (deslocamento de fase do galope)
    this.legs.frontLeft.root.rotation.x = Math.sin(p + 0.3) * 0.75;
    this.legs.frontLeft.lower.rotation.x = Math.max(0, -Math.cos(p + 0.3) * 0.9);

    this.legs.frontRight.root.rotation.x = Math.sin(p + 0.9) * 0.75;
    this.legs.frontRight.lower.rotation.x = Math.max(0, -Math.cos(p + 0.9) * 0.9);

    this.legs.backLeft.root.rotation.x = -Math.sin(p - 0.2) * 0.7;
    this.legs.backLeft.lower.rotation.x = Math.max(0, Math.cos(p - 0.2) * 0.75);

    this.legs.backRight.root.rotation.x = -Math.sin(p + 0.4) * 0.7;
    this.legs.backRight.lower.rotation.x = Math.max(0, Math.cos(p + 0.4) * 0.75);

    // Dispara som de passo quando o ciclo passa por determinados ângulos
    const stepTrigger = Math.sin(p * 2);
    return stepTrigger > 0.95;
  }
}

/* ==========================================================================
   SISTEMA DE PARTÍCULAS (Poeira dos cascos & Brilho de Maçã)
   ========================================================================== */
class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];

    // Geometria e material reutilizáveis
    this.dustGeo = new THREE.DodecahedronGeometry(0.12, 0);
    this.dustMat = new THREE.MeshBasicMaterial({
      color: 0xdeb887,
      transparent: true,
      opacity: 0.6
    });

    this.sparkleGeo = new THREE.OctahedronGeometry(0.15, 0);
    this.sparkleMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.9
    });
  }

  emitDust(pos) {
    for (let i = 0; i < 3; i++) {
      const mesh = new THREE.Mesh(this.dustGeo, this.dustMat.clone());
      mesh.position.copy(pos);
      mesh.position.x += (Math.random() - 0.5) * 0.5;
      mesh.position.y += 0.1;
      mesh.position.z += (Math.random() - 0.5) * 0.4;

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        life: 0.45,
        maxLife: 0.45,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 1.5,
          Math.random() * 2 + 1,
          Math.random() * 3 + 4 // empurrado para trás
        )
      });
    }
  }

  emitCollect(pos) {
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(this.sparkleGeo, this.sparkleMat.clone());
      mesh.position.copy(pos);

      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4 + 2;

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        life: 0.6,
        maxLife: 0.6,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          Math.random() * 4 + 2,
          Math.sin(angle) * speed
        )
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.scale.multiplyScalar(0.96);
      p.mesh.material.opacity = (p.life / p.maxLife) * 0.8;
    }
  }

  setTheme(preset) {
    if (preset && preset.magical) {
      this.dustMat.color.setHex(0x38bdf8);
      this.sparkleMat.color.setHex(0xa855f7);
    } else {
      this.dustMat.color.setHex(0xdeb887);
      this.sparkleMat.color.setHex(0xfbbf24);
    }
  }

  clear() {
    this.particles.forEach(p => {
      this.scene.remove(p.mesh);
    });
    this.particles = [];
  }
}

/* ==========================================================================
   GERADOR DE CENÁRIO (Pista, Cercas, Árvores e Colecionáveis)
   ========================================================================== */
class WorldManager {
  constructor(scene) {
    this.scene = scene;
    this.trackWidth = 14;
    this.chunkLength = 120;
    this.chunks = [];
    this.obstacles = [];
    this.collectibles = [];
    this.sceneryProps = [];

    this.nextSpawnZ = 30; // Distância do próximo obstáculo à frente

    // Materiais compartilhados
    this.groundMat = new THREE.MeshStandardMaterial({
      color: 0x487e38, // Verde campo vibrante
      roughness: 0.85
    });

    this.trailMat = new THREE.MeshStandardMaterial({
      color: 0xc49a6c, // Trilha de terra batida
      roughness: 0.9
    });

    this.woodMat = new THREE.MeshStandardMaterial({
      color: 0x854d0e,
      roughness: 0.7
    });

    this.stripedRedMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.5
    });

    this.stripedWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.5
    });

    this.appleMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.3,
      metalness: 0.1
    });

    this.goldAppleMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.2,
      metalness: 0.6
    });

    this.leafMat = new THREE.MeshStandardMaterial({
      color: 0x226727,
      roughness: 0.8
    });

    this.leafPineMat = new THREE.MeshStandardMaterial({
      color: 0x1b4332,
      roughness: 0.8
    });

    // Inicializa pedaços de chão
    this.createGroundChunks();
  }

  createGroundChunks() {
    for (let i = 0; i < 3; i++) {
      const group = new THREE.Group();
      group.position.z = -i * this.chunkLength;

      // Terreno base
      const groundGeo = new THREE.PlaneGeometry(160, this.chunkLength);
      const ground = new THREE.Mesh(groundGeo, this.groundMat);
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      group.add(ground);

      // Pista central de corrida
      const trailGeo = new THREE.PlaneGeometry(this.trackWidth, this.chunkLength);
      const trail = new THREE.Mesh(trailGeo, this.trailMat);
      trail.rotation.x = -Math.PI / 2;
      trail.position.y = 0.02;
      trail.receiveShadow = true;
      group.add(trail);

      // Adiciona árvores e colinas decorativas nas bordas laterais
      this.populateDecorations(group);

      this.scene.add(group);
      this.chunks.push(group);
    }
  }

  populateDecorations(chunk) {
    const halfLen = this.chunkLength / 2;
    // Árvores nas laterais esquerda e direita
    for (let z = -halfLen; z < halfLen; z += 12) {
      // Lateral esquerda (X entre -12 e -45)
      const xLeft = -(10 + Math.random() * 25);
      const treeL = this.createTree();
      treeL.position.set(xLeft, 0, z + (Math.random() - 0.5) * 6);
      chunk.add(treeL);

      // Lateral direita (X entre +10 e +45)
      const xRight = 10 + Math.random() * 25;
      const treeR = this.createTree();
      treeR.position.set(xRight, 0, z + (Math.random() - 0.5) * 6);
      chunk.add(treeR);

      // Cercas de madeira decorativas margeando a pista
      const fenceL = this.createSideFence();
      fenceL.position.set(-this.trackWidth / 2 - 0.5, 0, z);
      chunk.add(fenceL);

      const fenceR = this.createSideFence();
      fenceR.position.set(this.trackWidth / 2 + 0.5, 0, z);
      chunk.add(fenceR);
    }
  }

  createTree() {
    const tree = new THREE.Group();
    const isPine = Math.random() > 0.5;

    // Tronco
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 2.5, 6);
    const trunk = new THREE.Mesh(trunkGeo, this.woodMat);
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    tree.add(trunk);

    if (isPine) {
      // Pinheiro em camadas
      for (let i = 0; i < 3; i++) {
        const coneGeo = new THREE.ConeGeometry(2.4 - i * 0.6, 2.2, 6);
        const cone = new THREE.Mesh(coneGeo, this.leafPineMat);
        cone.position.y = 2.6 + i * 1.3;
        cone.castShadow = true;
        tree.add(cone);
      }
    } else {
      // Árvore frondosa geométrica
      const foliageGeo = new THREE.DodecahedronGeometry(1.8 + Math.random() * 0.4, 1);
      const foliage = new THREE.Mesh(foliageGeo, this.leafMat);
      foliage.position.y = 3.6;
      foliage.castShadow = true;
      tree.add(foliage);
    }

    const scale = 0.8 + Math.random() * 0.5;
    tree.scale.set(scale, scale, scale);
    return tree;
  }

  createSideFence() {
    const fence = new THREE.Group();
    // Postes verticais
    const postGeo = new THREE.BoxGeometry(0.18, 1.2, 0.18);
    const post1 = new THREE.Mesh(postGeo, this.woodMat);
    post1.position.y = 0.6;
    fence.add(post1);

    // Barra horizontal
    const barGeo = new THREE.BoxGeometry(0.1, 0.14, 12);
    const bar = new THREE.Mesh(barGeo, this.woodMat);
    bar.position.set(0, 0.8, 6);
    fence.add(bar);

    const bar2 = bar.clone();
    bar2.position.y = 0.45;
    fence.add(bar2);

    return fence;
  }

  // Cria Obstáculo de Hipismo (Cerca de salto com barras listradas)
  createHurdle(laneX) {
    const hurdle = new THREE.Group();
    hurdle.position.set(laneX, 0, this.nextSpawnZ);

    const hurdleWidth = 3.8;
    const hurdleHeight = 1.45; // Altura precisa para salto do cavalo

    // Postes laterais
    const postGeo = new THREE.BoxGeometry(0.28, 1.8, 0.28);
    const postL = new THREE.Mesh(postGeo, this.woodMat);
    postL.position.set(-hurdleWidth / 2, 0.9, 0);
    postL.castShadow = true;
    hurdle.add(postL);

    const postR = postL.clone();
    postR.position.x = hurdleWidth / 2;
    hurdle.add(postR);

    // Barras listradas (vermelho e branco)
    const barGeo = new THREE.CylinderGeometry(0.12, 0.12, hurdleWidth, 8);
    
    // Barra superior
    const barTop = new THREE.Mesh(barGeo, this.stripedRedMat);
    barTop.rotation.z = Math.PI / 2;
    barTop.position.set(0, hurdleHeight, 0);
    barTop.castShadow = true;
    hurdle.add(barTop);

    // Barra intermediária
    const barMid = new THREE.Mesh(barGeo, this.stripedWhiteMat);
    barMid.rotation.z = Math.PI / 2;
    barMid.position.set(0, hurdleHeight * 0.55, 0);
    barMid.castShadow = true;
    hurdle.add(barMid);

    // Canteiro de flores na base
    const bushGeo = new THREE.BoxGeometry(hurdleWidth * 0.9, 0.45, 0.6);
    const bush = new THREE.Mesh(bushGeo, this.leafMat);
    bush.position.set(0, 0.22, 0);
    bush.castShadow = true;
    hurdle.add(bush);

    this.scene.add(hurdle);
    this.obstacles.push({
      mesh: hurdle,
      box: new THREE.Box3(),
      laneX: laneX,
      width: hurdleWidth,
      height: hurdleHeight,
      cleared: false
    });
  }

  // Cria Maçã Coletável
  createApple(laneX, inAir = false) {
    const isGold = Math.random() < 0.25;
    const appleGroup = new THREE.Group();
    const yPos = inAir ? 2.3 : 1.1; // Se estiver no ar, requer salto para pegar!
    appleGroup.position.set(laneX, yPos, this.nextSpawnZ);

    const sphereGeo = new THREE.SphereGeometry(0.35, 8, 8);
    const appleMesh = new THREE.Mesh(sphereGeo, isGold ? this.goldAppleMat : this.appleMat);
    appleMesh.castShadow = true;
    appleGroup.add(appleMesh);

    // Cabinho da maçã
    const stemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.25, 4);
    const stem = new THREE.Mesh(stemGeo, this.woodMat);
    stem.position.set(0, 0.35, 0);
    stem.rotation.z = 0.2;
    appleGroup.add(stem);

    this.scene.add(appleGroup);
    this.collectibles.push({
      mesh: appleGroup,
      isGold: isGold,
      collected: false,
      baseY: yPos,
      time: Math.random() * Math.PI
    });
  }

  // Gera novos obstáculos à medida que o jogador avança
  updateSpawns(horseZ, speed) {
    const spawnDistanceAhead = 90;
    while (this.nextSpawnZ < horseZ + spawnDistanceAhead) {
      // 3 Pistas: -3.6 (Esquerda), 0 (Centro), +3.6 (Direita)
      const lanes = [-3.6, 0, 3.6];
      const randomLane = lanes[Math.floor(Math.random() * lanes.length)];

      const r = Math.random();
      if (r < 0.65) {
        // Cerca de hipismo
        this.createHurdle(randomLane);

        // Ocasionalmente coloca maçã sobre a cerca incentivando o salto!
        if (Math.random() < 0.5) {
          this.createApple(randomLane, true);
        }
      } else {
        // Maçã no chão em uma das pistas
        this.createApple(randomLane, false);
      }

      // Intervalo entre obstáculos reduz ligeiramente com a velocidade
      const spacing = Math.max(16, 26 - (speed - 16) * 0.4);
      this.nextSpawnZ += spacing;
    }

    // Recicla terrenos infinitos
    this.chunks.forEach(chunk => {
      if (chunk.position.z + this.chunkLength < horseZ - 30) {
        chunk.position.z += this.chunkLength * this.chunks.length;
      }
    });

    // Limpa obstáculos e colecionáveis passados
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];
      if (obs.mesh.position.z < horseZ - 15) {
        this.scene.remove(obs.mesh);
        this.obstacles.splice(i, 1);
      }
    }

    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const col = this.collectibles[i];
      if (col.mesh.position.z < horseZ - 15) {
        this.scene.remove(col.mesh);
        this.collectibles.splice(i, 1);
      }
    }
  }

  // Animação dos colecionáveis (girar e flutuar)
  updateCollectibles(dt) {
    this.collectibles.forEach(col => {
      col.time += dt * 3;
      col.mesh.rotation.y += dt * 2.5;
      col.mesh.position.y = col.baseY + Math.sin(col.time) * 0.15;
    });
  }

  reset() {
    this.obstacles.forEach(o => this.scene.remove(o.mesh));
    this.collectibles.forEach(c => this.scene.remove(c.mesh));
    this.obstacles = [];
    this.collectibles = [];
    this.nextSpawnZ = 35;

    // Reposiciona chunks
    this.chunks.forEach((chunk, i) => {
      chunk.position.z = -i * this.chunkLength;
    });
  }
}

/* ==========================================================================
   MOTOR PRINCIPAL DO JOGO (Game Loop, Física, Controles e HUD)
   ========================================================================== */
class Game {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.state = 'START'; // START, PLAYING, GAMEOVER

    // HUD Elements
    this.hudEl = document.getElementById('hud');
    this.distEl = document.getElementById('hud-distance');
    this.applesEl = document.getElementById('hud-apples');
    this.speedBarEl = document.getElementById('speed-bar');
    this.speedLabelEl = document.getElementById('speed-label');
    this.startScreen = document.getElementById('start-screen');
    this.gameOverScreen = document.getElementById('game-over-screen');
    this.touchControls = document.getElementById('touch-controls');
    this.flashEl = document.getElementById('screen-flash');

    // Estatísticas da Partida
    this.distance = 0;
    this.applesCount = 0;
    this.score = 0;
    this.highScore = parseInt(localStorage.getItem('horse_high_score') || '0', 10);
    this.currentPresetId = localStorage.getItem('horse_selected_coat') || 'chestnut';

    this.showroomDragging = false;
    this.showroomPrevX = 0;

    // Física e Movimentação do Cavalo
    this.baseSpeed = 16.0;
    this.currentSpeed = this.baseSpeed;
    this.maxSpeed = 30.0;
    this.horseX = 0;
    this.targetX = 0;
    this.horseY = 0;
    this.velocityY = 0;
    this.gravity = -34.0;
    this.jumpForce = 12.8;
    this.isJumping = false;
    this.boostActive = false;

    // Entradas do teclado
    this.keys = {
      left: false,
      right: false,
      jump: false,
      boost: false
    };

    this.clock = new THREE.Clock();

    this.initThree();
    this.initEntities();
    this.initEvents();
    this.animate();
  }

  initThree() {
    // Cena com neblina aconchegante de campo
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xa7dbf8);
    this.scene.fog = new THREE.Fog(0xa7dbf8, 35, 110);

    // Câmera
    this.camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    this.camera.position.set(0, 4.5, -7.5);

    // Renderizador com sombras suaves
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Iluminação
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x4f772d, 0.7);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.25);
    dirLight.position.set(20, 40, -15);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 120;
    dirLight.shadow.camera.left = -25;
    dirLight.shadow.camera.right = 25;
    dirLight.shadow.camera.top = 25;
    dirLight.shadow.camera.bottom = -25;
    this.dirLight = dirLight;
    this.scene.add(dirLight);

    // Luz de preenchimento frontal suave
    const frontFill = new THREE.DirectionalLight(0xbde0fe, 0.35);
    frontFill.position.set(-15, 10, 30);
    this.scene.add(frontFill);
  }

  initEntities() {
    this.horse = new HorseModel();
    this.scene.add(this.horse.mesh);

    this.particles = new ParticleSystem(this.scene);
    this.world = new WorldManager(this.scene);

    // Bounding Box para colisão do cavalo
    this.horseBox = new THREE.Box3();

    // Inicializa seletor de pelagens
    this.initHorseSelector();
    this.selectHorsePreset(this.currentPresetId, false);
  }

  initHorseSelector() {
    const container = document.getElementById('color-options');
    if (!container) return;
    container.innerHTML = '';

    HORSE_PRESETS.forEach(preset => {
      const btn = document.createElement('button');
      btn.className = `color-btn ${preset.id === this.currentPresetId ? 'active' : ''}`;
      btn.setAttribute('data-id', preset.id);
      btn.setAttribute('title', preset.name);
      btn.setAttribute('aria-label', preset.name);
      btn.style.background = preset.badgeBg;
      btn.innerHTML = `<span class="color-btn-check">✔</span>`;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.selectHorsePreset(preset.id, true);
      });

      container.appendChild(btn);
    });
  }

  selectHorsePreset(id, playAudio = true) {
    const preset = HORSE_PRESETS.find(p => p.id === id) || HORSE_PRESETS[0];
    this.currentPresetId = preset.id;
    localStorage.setItem('horse_selected_coat', preset.id);

    // Atualiza classes ativas nos botões
    document.querySelectorAll('.color-btn').forEach(btn => {
      if (btn.getAttribute('data-id') === preset.id) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Atualiza badge e textos de descrição
    const nameEl = document.getElementById('selected-horse-name');
    const descEl = document.getElementById('selected-horse-desc');
    const badgeEl = document.getElementById('selected-horse-badge');

    if (nameEl) nameEl.innerText = preset.name;
    if (descEl) descEl.innerText = preset.desc;
    if (badgeEl) badgeEl.style.background = preset.badgeBg;

    // Aplica no modelo 3D e efeitos de partículas
    this.horse.applyPreset(preset);
    this.particles.setTheme(preset);

    if (playAudio) {
      sound.playHoofStep(1.1);
    }
  }

  openHorseCustomizer() {
    this.state = 'START';
    this.distance = 0;
    this.applesCount = 0;
    this.score = 0;
    this.horseX = 0;
    this.targetX = 0;
    this.horseY = 0;
    this.velocityY = 0;
    this.isJumping = false;
    this.currentSpeed = this.baseSpeed;

    this.horse.mesh.position.set(0, 0, 0);
    this.horse.mesh.rotation.set(0, 0, 0);

    this.particles.clear();
    this.world.reset();

    this.gameOverScreen.classList.remove('active');
    this.gameOverScreen.classList.add('hidden');
    this.hudEl.classList.add('hidden');
    this.touchControls.classList.add('hidden');
    this.startScreen.classList.remove('hidden');
    this.startScreen.classList.add('active');
  }

  initEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        this.triggerJump();
        e.preventDefault();
      }
      if (e.code === 'KeyW' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.keys.boost = true;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'KeyW' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.keys.boost = false;
      }
    });

    // Botões de Iniciar e Reiniciar
    document.getElementById('btn-start').addEventListener('click', () => {
      sound.init();
      this.startGame();
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      sound.init();
      this.restartGame();
    });

    // Botão de Trocar Cavalo no Game Over
    const btnChangeHorse = document.getElementById('btn-change-horse');
    if (btnChangeHorse) {
      btnChangeHorse.addEventListener('click', () => {
        sound.init();
        this.openHorseCustomizer();
      });
    }

    // Toggle de som
    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
      soundToggle.addEventListener('change', (e) => {
        sound.enabled = e.target.checked;
        if (sound.enabled) sound.init();
      });
    }

    // Controles Touch de Jogo
    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnJump = document.getElementById('btn-jump');

    const handleTouchStart = (btn, action) => {
      btn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        action(true);
      });
      btn.addEventListener('touchend', (e) => {
        e.preventDefault();
        action(false);
      });
      btn.addEventListener('mousedown', () => action(true));
      btn.addEventListener('mouseup', () => action(false));
    };

    handleTouchStart(btnLeft, (val) => (this.keys.left = val));
    handleTouchStart(btnRight, (val) => (this.keys.right = val));
    btnJump.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.triggerJump();
    });
    btnJump.addEventListener('mousedown', () => this.triggerJump());

    // Interatividade 3D do Showroom: arrastar com mouse/touch para girar o cavalo 360°
    const onShowroomDragStart = (clientX) => {
      if (this.state === 'START') {
        this.showroomDragging = true;
        this.showroomPrevX = clientX;
      }
    };
    const onShowroomDragMove = (clientX) => {
      if (this.showroomDragging && this.state === 'START') {
        const deltaX = clientX - this.showroomPrevX;
        this.showroomPrevX = clientX;
        this.horse.mesh.rotation.y += deltaX * 0.015;
      }
    };
    const onShowroomDragEnd = () => {
      this.showroomDragging = false;
    };

    window.addEventListener('mousedown', (e) => onShowroomDragStart(e.clientX));
    window.addEventListener('mousemove', (e) => onShowroomDragMove(e.clientX));
    window.addEventListener('mouseup', onShowroomDragEnd);

    window.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) onShowroomDragStart(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) onShowroomDragMove(e.touches[0].clientX);
    }, { passive: true });
    window.addEventListener('touchend', onShowroomDragEnd);
  }

  triggerJump() {
    if (this.state !== 'PLAYING') return;
    if (!this.isJumping) {
      this.isJumping = true;
      this.velocityY = this.jumpForce;
      sound.playJump();
    }
  }

  startGame() {
    this.state = 'PLAYING';
    this.horse.mesh.rotation.set(0, 0, 0);
    this.startScreen.classList.remove('active');
    this.startScreen.classList.add('hidden');
    this.hudEl.classList.remove('hidden');
    this.touchControls.classList.remove('hidden');
  }

  restartGame() {
    this.distance = 0;
    this.applesCount = 0;
    this.score = 0;
    this.horseX = 0;
    this.targetX = 0;
    this.horseY = 0;
    this.velocityY = 0;
    this.isJumping = false;
    this.currentSpeed = this.baseSpeed;

    this.horse.mesh.position.set(0, 0, 0);
    this.horse.mesh.rotation.set(0, 0, 0);

    this.particles.clear();
    this.world.reset();

    this.gameOverScreen.classList.remove('active');
    this.gameOverScreen.classList.add('hidden');
    this.hudEl.classList.remove('hidden');
    this.touchControls.classList.remove('hidden');
    this.state = 'PLAYING';
  }

  triggerGameOver() {
    this.state = 'GAMEOVER';
    sound.playHit();

    // Flash de impacto na tela
    this.flashEl.classList.add('active');
    setTimeout(() => this.flashEl.classList.remove('active'), 250);

    // Calcula pontuação final
    const finalScore = Math.floor(this.distance + this.applesCount * 50);
    if (finalScore > this.highScore) {
      this.highScore = finalScore;
      localStorage.setItem('horse_high_score', this.highScore.toString());
    }

    // Atualiza modal
    document.getElementById('final-distance').innerText = `${Math.floor(this.distance)} m`;
    document.getElementById('final-apples').innerText = `🍎 ${this.applesCount}`;
    document.getElementById('final-score').innerText = `${finalScore} pts`;
    document.getElementById('high-score').innerText = `${this.highScore} pts`;

    setTimeout(() => {
      this.hudEl.classList.add('hidden');
      this.touchControls.classList.add('hidden');
      this.gameOverScreen.classList.remove('hidden');
      this.gameOverScreen.classList.add('active');
    }, 450);
  }

  updatePhysics(dt) {
    // 1. Aceleração progressiva e Sprint (Shift/W)
    const targetBase = Math.min(this.maxSpeed, this.baseSpeed + this.distance * 0.008);
    const sprintFactor = this.keys.boost ? 1.3 : 1.0;
    const goalSpeed = targetBase * sprintFactor;
    this.currentSpeed = THREE.MathUtils.lerp(this.currentSpeed, goalSpeed, dt * 2.5);

    // 2. Movimento Lateral (Esquerda/Direita)
    const steerSpeed = 11.5;
    if (this.keys.left) this.horseX -= steerSpeed * dt;
    if (this.keys.right) this.horseX += steerSpeed * dt;

    // Limites da pista (-4.8 até +4.8)
    const trackBoundary = (this.world.trackWidth / 2) - 1.2;
    this.horseX = THREE.MathUtils.clamp(this.horseX, -trackBoundary, trackBoundary);

    // 3. Salto e Gravidade
    if (this.isJumping) {
      this.horseY += this.velocityY * dt;
      this.velocityY += this.gravity * dt;

      if (this.horseY <= 0) {
        this.horseY = 0;
        this.velocityY = 0;
        this.isJumping = false;
        // Impacto ao aterrissar levanta poeira e produz som suave
        this.particles.emitDust(this.horse.mesh.position);
        sound.playHoofStep(1.3);
      }
    }

    // 4. Avanço frontal (Z aumenta à medida que corre)
    const deltaZ = this.currentSpeed * dt;
    this.horse.mesh.position.z += deltaZ;
    this.horse.mesh.position.x = THREE.MathUtils.lerp(this.horse.mesh.position.x, this.horseX, dt * 14);
    this.horse.mesh.position.y = this.horseY;

    // Inclinação sutil nas curvas
    const bankTarget = (this.keys.left ? 0.15 : 0) + (this.keys.right ? -0.15 : 0);
    this.horse.mesh.rotation.z = THREE.MathUtils.lerp(this.horse.mesh.rotation.z, bankTarget, dt * 10);
    this.horse.mesh.rotation.y = THREE.MathUtils.lerp(this.horse.mesh.rotation.y, bankTarget * -0.5, dt * 10);

    // Atualiza luz direcional para acompanhar o jogador
    this.dirLight.position.z = this.horse.mesh.position.z - 15;
    this.dirLight.target.position.z = this.horse.mesh.position.z;
    this.dirLight.target.updateMatrixWorld();

    // 5. Câmera dinâmica de 3ª pessoa com suavização Lerp
    const targetCamZ = this.horse.mesh.position.z - 8.2;
    const targetCamY = 4.2 + (this.horseY * 0.4);
    const targetCamX = this.horse.mesh.position.x * 0.65;

    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, dt * 7);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, dt * 7);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetCamZ, dt * 14);

    this.camera.lookAt(
      this.horse.mesh.position.x * 0.4,
      1.5 + this.horseY * 0.3,
      this.horse.mesh.position.z + 5
    );

    // 6. Atualização de Distância e HUD
    this.distance += deltaZ;
    this.distEl.innerText = `${Math.floor(this.distance)} m`;

    const speedPercent = Math.min(100, Math.floor(((this.currentSpeed - 16) / (this.maxSpeed * 1.3 - 16)) * 100));
    this.speedBarEl.style.width = `${Math.max(15, speedPercent)}%`;

    if (this.keys.boost) {
      this.speedLabelEl.innerText = '⚡ Galope Máximo!';
      this.speedLabelEl.style.color = '#f59e0b';
    } else if (this.currentSpeed > 22) {
      this.speedLabelEl.innerText = 'Galope Firme';
      this.speedLabelEl.style.color = '#38bdf8';
    } else {
      this.speedLabelEl.innerText = 'Trote / Galope Leve';
      this.speedLabelEl.style.color = '#10b981';
    }
  }

  checkCollisions() {
    const horsePos = this.horse.mesh.position;
    const horseRadius = 0.55;

    // 1. Colisão com Obstáculos (Hurdles)
    for (let i = 0; i < this.world.obstacles.length; i++) {
      const obs = this.world.obstacles[i];
      const obsPos = obs.mesh.position;

      // Distância em Z
      const distZ = Math.abs(horsePos.z - obsPos.z);
      if (distZ < 0.8) {
        // Distância em X (largura do obstáculo)
        const distX = Math.abs(horsePos.x - obsPos.x);
        if (distX < obs.width / 2 + 0.25) {
          // Altura necessária para saltar por cima com folga
          const safeJumpHeight = obs.height + 0.15;
          if (this.horseY < safeJumpHeight) {
            // Colidiu na cerca!
            this.triggerGameOver();
            return;
          } else if (!obs.cleared) {
            obs.cleared = true;
            // Salto bem-sucedido sobre o obstáculo!
            this.applesCount += 1;
            this.applesEl.innerText = `🍎 ${this.applesCount}`;
          }
        }
      }
    }

    // 2. Coleta de Maçãs / Colecionáveis
    for (let i = 0; i < this.world.collectibles.length; i++) {
      const col = this.world.collectibles[i];
      if (col.collected) continue;

      const colPos = col.mesh.position;
      const distXZ = Math.hypot(horsePos.x - colPos.x, horsePos.z - colPos.z);
      const distY = Math.abs((horsePos.y + 1.2) - colPos.y);

      if (distXZ < 1.1 && distY < 1.3) {
        col.collected = true;
        col.mesh.visible = false;
        const pts = col.isGold ? 3 : 1;
        this.applesCount += pts;
        this.applesEl.innerText = `🍎 ${this.applesCount}`;
        this.particles.emitCollect(colPos);
        sound.playCollect();
      }
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.1);

    if (this.state === 'PLAYING') {
      this.updatePhysics(dt);

      // Animação do cavalo
      const speedRate = this.currentSpeed / this.baseSpeed;
      const stepped = this.horse.update(dt, speedRate, this.isJumping);

      // Sons de cascos e poeira quando corre no chão
      if (stepped && !this.isJumping) {
        sound.playHoofStep(speedRate);
        this.particles.emitDust(this.horse.mesh.position);
      }

      this.world.updateSpawns(this.horse.mesh.position.z, this.currentSpeed);
      this.world.updateCollectibles(dt);
      this.checkCollisions();
    } else if (this.state === 'START') {
      // Animação relaxada de espera e showroom 3D na tela de início
      this.horse.update(dt, 0.4, false);
      if (!this.showroomDragging) {
        this.horse.mesh.rotation.y += dt * 0.45;
      }
      this.camera.position.set(0, 3.8, -7.0);
      this.camera.lookAt(0, 1.4, 0);
    }

    this.particles.update(dt);
    this.renderer.render(this.scene, this.camera);
  }
}

// Inicializa o jogo assim que a página estiver pronta
window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
