/**
 * ===================================================================
 * HARAS REAL 3D: SIMULADOR EQUESTRE & AVENTURA
 * Motor 3D em Three.js, Modelo Procedural Articulado, Web Audio API,
 * Pista de Hipismo com Detecção de Saltos, Cuidados e Exploração
 * ===================================================================
 */

(function () {
  'use strict';

  // --- CONFIGURAÇÃO & PARÂMETROS DO JOGO ---
  const CONFIG = {
    worldSize: 400,
    lakeRadius: 36,
    speeds: {
      idle: 0,
      walk: 4.5,       // Passo suave
      trot: 9.5,       // Trote moderado
      gallop: 16.5,    // Galope clássico
      sprint: 23.0     // Disparada máxima
    },
    acceleration: 14.0,
    deceleration: 12.0,
    turnSpeed: 2.2,
    jumpForce: 11.5,
    gravity: 28.0,
    maxStamina: 100,
    staminaDrain: 16,  // Por segundo em disparada
    staminaRegen: 12   // Por segundo no passo ou parado
  };

  // Pelagens disponíveis
  const COAT_PRESETS = {
    black: { body: 0x18181b, mane: 0x09090b, hooves: 0x111111, muzzle: 0x27272a, name: 'Preto Ébano' },
    chestnut: { body: 0x78350f, mane: 0x451a03, hooves: 0x1c1917, muzzle: 0x92400e, name: 'Alazão Nobre' },
    white: { body: 0xf1f5f9, mane: 0xe2e8f0, hooves: 0x52525b, muzzle: 0xf8fafc, name: 'Tordilho Pérola' },
    buckskin: { body: 0xd97706, mane: 0x18181b, hooves: 0x1c1917, muzzle: 0xb45309, name: 'Baio Dourado' },
    pinto: { body: 0x92400e, mane: 0xffffff, hooves: 0x292524, muzzle: 0xb45309, name: 'Pampa Malhado', isPinto: true }
  };

  // Estado do Jogo
  const state = {
    started: false,
    audioMuted: false,
    cameraMode: 0, // 0: 3ª pessoa padrão, 1: Close-up cinemático, 2: 1ª pessoa (cavaleiro)
    todIndex: 0,   // 0: Dia, 1: Pôr do sol, 2: Noite
    
    // Status do Cavalo
    horseName: 'Trovão Negro',
    currentCoat: 'black',
    saddleColor: 0x582f0e,
    speed: 0,
    targetSpeed: 0,
    gait: 'idle', // idle, walk, trot, gallop, sprint
    stamina: 100,
    affection: 35,
    affectionLevel: 1,
    isJumping: false,
    verticalVel: 0,
    jumpY: 0,
    isRearing: false,
    rearAmount: 0,
    isFeeding: false,
    isGrooming: false,

    // Colecionáveis
    apples: 3,
    horseshoes: 0,

    // Minigame de Hipismo
    inShowjumping: false,
    currentObstacleIndex: 0,
    showjumpingScore: 0,
    showjumpingTime: 0,
    bestShowjumpingTime: localStorage.getItem('haras_best_time') || null,
    obstacles: []
  };

  // Entrada de Controles
  const input = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    sprint: false
  };

  // Variáveis do Three.js
  let scene, camera, renderer, clock;
  let dirLight, hemiLight, fog;
  let horseGroup, horseParts = {}, saddleMesh, saddleClothMesh;
  let terrainMesh, lakeMesh, windmillBladesGroup;
  let appleCollectibles = [], horseshoeCollectibles = [];
  let cameraAngle = 0, cameraPitch = 0.25;
  let isPointerDown = false, prevPointerX = 0, prevPointerY = 0;

  // --- 1. SÍNTESE DE ÁUDIO VIA WEB AUDIO API ---
  const AudioEngine = {
    ctx: null,
    nextHoofTime: 0,
    isMusicPlaying: false,
    musicInterval: null,

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    },

    // Som rítmico dos cascos no solo (dois cliques rápidos 'cloc-cloc')
    playHoofStep(speedNormalized) {
      if (!this.ctx || state.audioMuted || speedNormalized <= 0.05) return;
      const now = this.ctx.currentTime;
      if (now < this.nextHoofTime) return;

      const rate = Math.max(0.2, 0.65 - speedNormalized * 0.42);
      this.nextHoofTime = now + rate;

      // Primeiro casco
      this._createHoofClick(now, 180, 0.15);
      // Segundo casco levemente defasado
      this._createHoofClick(now + rate * 0.28, 220, 0.12);
    },

    _createHoofClick(time, baseFreq, gainVal) {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq, time);
        osc.frequency.exponentialRampToValueAtTime(60, time + 0.07);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(450, time);

        gain.gain.setValueAtTime(gainVal, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.065);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(time);
        osc.stop(time + 0.07);
      } catch (e) { }
    },

    // Relincho heroico do cavalo
    playNeigh() {
      if (!this.ctx || state.audioMuted) return;
      this.init();
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        // Sweep de frequência característico do relincho
        osc.frequency.setValueAtTime(650, now);
        osc.frequency.linearRampToValueAtTime(950, now + 0.25);
        osc.frequency.linearRampToValueAtTime(1100, now + 0.5);
        osc.frequency.linearRampToValueAtTime(500, now + 1.1);

        // Modulador de vibrato
        const vibrato = this.ctx.createOscillator();
        const vibratoGain = this.ctx.createGain();
        vibrato.frequency.setValueAtTime(18, now);
        vibratoGain.gain.setValueAtTime(80, now);
        vibrato.connect(osc.frequency);
        vibrato.start(now);
        vibrato.stop(now + 1.15);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, now);
        filter.Q.setValueAtTime(3.5, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.15);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 1.15);
      } catch (e) { }
    },

    // Mastigação ao comer maçã
    playAppleCrunch() {
      if (!this.ctx || state.audioMuted) return;
      this.init();
      try {
        const now = this.ctx.currentTime;
        // Cliques crocantes
        for (let i = 0; i < 3; i++) {
          const t = now + i * 0.14;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(350 + Math.random() * 200, t);
          osc.frequency.exponentialRampToValueAtTime(80, t + 0.08);

          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.08);
        }

        // Acorde harmônico feliz de afeição
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const t = now + 0.3 + idx * 0.08;
          const tone = this.ctx.createOscillator();
          const tGain = this.ctx.createGain();
          tone.type = 'sine';
          tone.frequency.setValueAtTime(freq, t);
          tGain.gain.setValueAtTime(0.08, t);
          tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
          tone.connect(tGain);
          tGain.connect(this.ctx.destination);
          tone.start(t);
          tone.stop(t + 0.5);
        });
      } catch (e) { }
    },

    // Escovação de cerdas macias
    playBrushSound() {
      if (!this.ctx || state.audioMuted) return;
      this.init();
      try {
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, now);
        filter.Q.setValueAtTime(2, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.14, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        whiteNoise.start(now);
      } catch (e) { }
    },

    // Som de impulso do salto
    playJump() {
      if (!this.ctx || state.audioMuted) return;
      this.init();
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.22);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
      } catch (e) { }
    },

    // Som de aterrissagem amortecida
    playLand() {
      if (!this.ctx || state.audioMuted) return;
      this.init();
      try {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);

        gain.gain.setValueAtTime(0.28, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      } catch (e) { }
    },

    // Fanfarra triunfal do hipismo
    playVictoryFanfare() {
      if (!this.ctx || state.audioMuted) return;
      this.init();
      try {
        const notes = [392.00, 523.25, 659.25, 783.99, 1046.50];
        const times = [0.0, 0.18, 0.36, 0.54, 0.85];
        const durations = [0.15, 0.15, 0.15, 0.25, 0.7];

        const now = this.ctx.currentTime;
        notes.forEach((freq, i) => {
          const t = now + times[i];
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);

          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + durations[i]);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + durations[i]);
        });
      } catch (e) { }
    },

    // Música rural acústica em arpejos suaves
    startAmbientMusic() {
      if (this.isMusicPlaying || !this.ctx) return;
      this.isMusicPlaying = true;
      const chords = [
        [261.63, 329.63, 392.00, 523.25], // Dó Maior
        [220.00, 261.63, 329.63, 440.00], // Lá Menor
        [174.61, 220.00, 261.63, 349.23], // Fá Maior
        [196.00, 246.94, 293.66, 392.00]  // Sol Maior
      ];
      let chordIndex = 0;
      let noteIndex = 0;

      this.musicInterval = setInterval(() => {
        if (state.audioMuted || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const currentChord = chords[chordIndex];
          const freq = currentChord[noteIndex % currentChord.length];

          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0.025, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.7);

          noteIndex++;
          if (noteIndex >= 4) {
            noteIndex = 0;
            chordIndex = (chordIndex + 1) % chords.length;
          }
        } catch (e) { }
      }, 500);
    }
  };

  // --- 2. CONSTRUÇÃO DO MODELO 3D ARTICULADO DO CAVALO ---
  function buildHorseModel() {
    horseGroup = new THREE.Group();
    horseGroup.position.set(0, 0, 0);

    const coat = COAT_PRESETS[state.currentCoat];

    // Materiais
    const bodyMat = new THREE.MeshStandardMaterial({
      color: coat.body,
      roughness: 0.65,
      metalness: 0.1
    });
    const maneMat = new THREE.MeshStandardMaterial({
      color: coat.mane,
      roughness: 0.8,
      metalness: 0.05
    });
    const hoofMat = new THREE.MeshStandardMaterial({
      color: coat.hooves,
      roughness: 0.4,
      metalness: 0.3
    });
    const muzzleMat = new THREE.MeshStandardMaterial({
      color: coat.muzzle,
      roughness: 0.7
    });
    const saddleMat = new THREE.MeshStandardMaterial({
      color: state.saddleColor,
      roughness: 0.5,
      metalness: 0.1
    });
    const clothMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.7
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 0.1,
      metalness: 0.9
    });

    horseParts.materials = { bodyMat, maneMat, hoofMat, muzzleMat, saddleMat, clothMat, eyeMat };

    // --- CORPO PRINCIPAL (TRONCO) ---
    const bodyGroup = new THREE.Group();
    bodyGroup.position.set(0, 1.45, 0);

    // Tórax / Peito Musculoso
    const chestGeo = new THREE.BoxGeometry(0.72, 0.78, 0.95);
    const chestMesh = new THREE.Mesh(chestGeo, bodyMat);
    chestMesh.position.set(0, 0.04, 0.4);
    chestMesh.castShadow = true;
    bodyGroup.add(chestMesh);

    // Lombo / Cintura
    const flankGeo = new THREE.BoxGeometry(0.64, 0.70, 0.75);
    const flankMesh = new THREE.Mesh(flankGeo, bodyMat);
    flankMesh.position.set(0, -0.01, -0.35);
    flankMesh.castShadow = true;
    bodyGroup.add(flankMesh);

    // Garupa Traseira Arredondada
    const rumpGeo = new THREE.BoxGeometry(0.70, 0.75, 0.65);
    const rumpMesh = new THREE.Mesh(rumpGeo, bodyMat);
    rumpMesh.position.set(0, 0.02, -0.85);
    rumpMesh.castShadow = true;
    bodyGroup.add(rumpMesh);

    // --- PESCOÇO E CABEÇA ---
    const neckGroup = new THREE.Group();
    neckGroup.position.set(0, 0.35, 0.75);
    neckGroup.rotation.x = -0.42; // Pescoço erguido para frente

    const neckGeo = new THREE.BoxGeometry(0.40, 0.85, 0.50);
    const neckMesh = new THREE.Mesh(neckGeo, bodyMat);
    neckMesh.position.set(0, 0.40, 0.15);
    neckMesh.castShadow = true;
    neckGroup.add(neckMesh);

    // Crina no pescoço
    for (let i = 0; i < 4; i++) {
      const maneGeo = new THREE.BoxGeometry(0.12, 0.22, 0.24);
      const maneMesh = new THREE.Mesh(maneGeo, maneMat);
      maneMesh.position.set(0, 0.2 + i * 0.18, 0.38);
      maneMesh.rotation.x = -0.2;
      neckGroup.add(maneMesh);
    }

    // Grupo da Cabeça
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.85, 0.25);
    headGroup.rotation.x = 0.52; // Rosto inclinado com nobreza

    // Crânio
    const skullGeo = new THREE.BoxGeometry(0.38, 0.38, 0.45);
    const skullMesh = new THREE.Mesh(skullGeo, bodyMat);
    skullMesh.position.set(0, 0.05, 0.12);
    skullMesh.castShadow = true;
    headGroup.add(skullMesh);

    // Focinho
    const muzzleGeo = new THREE.BoxGeometry(0.28, 0.26, 0.42);
    const muzzleMesh = new THREE.Mesh(muzzleGeo, muzzleMat);
    muzzleMesh.position.set(0, -0.06, 0.42);
    muzzleMesh.castShadow = true;
    headGroup.add(muzzleMesh);

    // Narinas
    const nostrilGeo = new THREE.BoxGeometry(0.06, 0.04, 0.06);
    const nostrilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
    const nostrilL = new THREE.Mesh(nostrilGeo, nostrilMat);
    nostrilL.position.set(-0.09, -0.04, 0.63);
    const nostrilR = new THREE.Mesh(nostrilGeo, nostrilMat);
    nostrilR.position.set(0.09, -0.04, 0.63);
    headGroup.add(nostrilL, nostrilR);

    // Olhos
    const eyeGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.20, 0.10, 0.14);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(0.20, 0.10, 0.14);
    headGroup.add(eyeL, eyeR);

    // Orelhas Triangulares Alertas
    const earGeo = new THREE.ConeGeometry(0.06, 0.18, 4);
    const earL = new THREE.Mesh(earGeo, bodyMat);
    earL.position.set(-0.12, 0.30, -0.05);
    earL.rotation.set(-0.1, 0, -0.15);
    const earR = new THREE.Mesh(earGeo, bodyMat);
    earR.position.set(0.12, 0.30, -0.05);
    earR.rotation.set(-0.1, 0, 0.15);
    headGroup.add(earL, earR);

    // Topete de Crina
    const forelockGeo = new THREE.BoxGeometry(0.12, 0.16, 0.16);
    const forelockMesh = new THREE.Mesh(forelockGeo, maneMat);
    forelockMesh.position.set(0, 0.22, 0.14);
    forelockMesh.rotation.x = -0.3;
    headGroup.add(forelockMesh);

    neckGroup.add(headGroup);
    bodyGroup.add(neckGroup);

    // --- CAUDA / RABO ARTICULADO ---
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.22, -1.15);
    tailGroup.rotation.x = -0.45;

    const tailSeg1Geo = new THREE.BoxGeometry(0.15, 0.45, 0.15);
    const tailSeg1 = new THREE.Mesh(tailSeg1Geo, maneMat);
    tailSeg1.position.set(0, -0.22, -0.06);
    tailSeg1.castShadow = true;
    tailGroup.add(tailSeg1);

    const tailSeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.50, 0.16), maneMat);
    tailSeg2.position.set(0, -0.60, -0.14);
    tailSeg2.castShadow = true;
    tailGroup.add(tailSeg2);

    bodyGroup.add(tailGroup);

    // --- SELARIA & ARREIOS ---
    const saddleGroup = new THREE.Group();
    saddleGroup.position.set(0, 0.40, 0.0);

    // Manta sob a sela
    const clothGeo = new THREE.BoxGeometry(0.76, 0.04, 0.62);
    saddleClothMesh = new THREE.Mesh(clothGeo, clothMat);
    saddleClothMesh.position.set(0, 0.01, 0);
    saddleGroup.add(saddleClothMesh);

    // Assento da sela em couro
    const seatGeo = new THREE.BoxGeometry(0.56, 0.12, 0.48);
    saddleMesh = new THREE.Mesh(seatGeo, saddleMat);
    saddleMesh.position.set(0, 0.07, 0);
    saddleMesh.castShadow = true;
    saddleGroup.add(saddleMesh);

    // Pomo dianteiro e Cantil traseiro da sela
    const pommelGeo = new THREE.BoxGeometry(0.24, 0.12, 0.10);
    const pommelMesh = new THREE.Mesh(pommelGeo, saddleMat);
    pommelMesh.position.set(0, 0.14, 0.20);
    const cantleGeo = new THREE.BoxGeometry(0.42, 0.14, 0.10);
    const cantleMesh = new THREE.Mesh(cantleGeo, saddleMat);
    cantleMesh.position.set(0, 0.15, -0.22);
    saddleGroup.add(pommelMesh, cantleMesh);

    // Estribos dourados pendurados
    const stirrupMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.8, roughness: 0.2 });
    const stirrupGeo = new THREE.TorusGeometry(0.08, 0.02, 6, 12);
    const stirrupL = new THREE.Mesh(stirrupGeo, stirrupMat);
    stirrupL.position.set(-0.40, -0.42, 0.05);
    stirrupL.rotation.y = Math.PI / 2;
    const stirrupR = new THREE.Mesh(stirrupGeo, stirrupMat);
    stirrupR.position.set(0.40, -0.42, 0.05);
    stirrupR.rotation.y = Math.PI / 2;
    saddleGroup.add(stirrupL, stirrupR);

    bodyGroup.add(saddleGroup);

    // --- 4 PATAS ARTICULADAS ---
    // Função auxiliar para montar uma pata completa (ombro -> canela -> casco)
    function createLeg(isFront, isLeft) {
      const legRoot = new THREE.Group();
      const xOffset = isLeft ? -0.26 : 0.26;
      const zOffset = isFront ? 0.42 : -0.75;
      legRoot.position.set(xOffset, -0.28, zOffset);

      // Coxa Superior / Ombro
      const upperGeo = new THREE.BoxGeometry(0.22, 0.55, 0.26);
      const upperMesh = new THREE.Mesh(upperGeo, bodyMat);
      upperMesh.position.set(0, -0.24, 0);
      upperMesh.castShadow = true;
      legRoot.add(upperMesh);

      // Joelho / Canela
      const lowerGroup = new THREE.Group();
      lowerGroup.position.set(0, -0.48, 0);

      const lowerGeo = new THREE.BoxGeometry(0.16, 0.55, 0.18);
      const lowerMesh = new THREE.Mesh(lowerGeo, bodyMat);
      lowerMesh.position.set(0, -0.26, 0);
      lowerMesh.castShadow = true;
      lowerGroup.add(lowerMesh);

      // Casco com Ferradura
      const hoofGeo = new THREE.BoxGeometry(0.18, 0.16, 0.22);
      const hoofMesh = new THREE.Mesh(hoofGeo, hoofMat);
      hoofMesh.position.set(0, -0.56, 0.02);
      hoofMesh.castShadow = true;
      lowerGroup.add(hoofMesh);

      // Ferradura de metal
      const shoeGeo = new THREE.BoxGeometry(0.19, 0.03, 0.23);
      const shoeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.3 });
      const shoeMesh = new THREE.Mesh(shoeGeo, shoeMat);
      shoeMesh.position.set(0, -0.63, 0.02);
      lowerGroup.add(shoeMesh);

      legRoot.add(lowerGroup);

      return { root: legRoot, lower: lowerGroup };
    }

    const legFL = createLeg(true, true);
    const legFR = createLeg(true, false);
    const legBL = createLeg(false, true);
    const legBR = createLeg(false, false);

    bodyGroup.add(legFL.root, legFR.root, legBL.root, legBR.root);
    horseGroup.add(bodyGroup);

    // Guardar referências para animações no game loop
    horseParts.bodyGroup = bodyGroup;
    horseParts.neckGroup = neckGroup;
    horseParts.headGroup = headGroup;
    horseParts.tailGroup = tailGroup;
    horseParts.legFL = legFL;
    horseParts.legFR = legFR;
    horseParts.legBL = legBL;
    horseParts.legBR = legBR;

    scene.add(horseGroup);
  }

  // Atualizar pelagem em tempo real
  function updateHorseCoat(coatKey) {
    if (!COAT_PRESETS[coatKey]) return;
    state.currentCoat = coatKey;
    const coat = COAT_PRESETS[coatKey];
    const m = horseParts.materials;
    if (m) {
      m.bodyMat.color.setHex(coat.body);
      m.maneMat.color.setHex(coat.mane);
      m.hoofMat.color.setHex(coat.hooves);
      m.muzzleMat.color.setHex(coat.muzzle);
    }
  }

  // Atualizar cor da sela em tempo real
  function updateSaddleColor(colorHex) {
    state.saddleColor = colorHex;
    if (horseParts.materials && horseParts.materials.saddleMat) {
      horseParts.materials.saddleMat.color.set(colorHex);
    }
  }

  // --- 3. CONSTRUÇÃO DO CENÁRIO RURAL (HARAS, LAGO, ESTÁBULO, OBSTÁCULOS) ---
  function buildEnvironment() {
    // 1. TERRENO COM RELIEVO E GRAMA
    const terrainGeo = new THREE.PlaneGeometry(CONFIG.worldSize, CONFIG.worldSize, 64, 64);
    terrainGeo.rotateX(-Math.PI / 2);

    // Ondulação suave natural do terreno
    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      // Evitar relevo alto no centro onde fica o estábulo e a pista
      const distFromCenter = Math.sqrt(x * x + z * z);
      if (distFromCenter > 35) {
        const height = Math.sin(x * 0.04) * Math.cos(z * 0.04) * 2.2 + Math.sin(x * 0.015) * 3.5;
        pos.setY(i, Math.max(0, height));
      }
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x3d7e35,
      roughness: 0.9,
      metalness: 0.05
    });
    terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // 2. LAGO DE ÁGUA CRISTALINA
    const lakeGeo = new THREE.CircleGeometry(CONFIG.lakeRadius, 40);
    lakeGeo.rotateX(-Math.PI / 2);
    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.85
    });
    lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
    lakeMesh.position.set(-65, 0.08, -50);
    scene.add(lakeMesh);

    // Margem arenosa ao redor do lago
    const sandGeo = new THREE.RingGeometry(CONFIG.lakeRadius - 0.5, CONFIG.lakeRadius + 4.5, 40);
    sandGeo.rotateX(-Math.PI / 2);
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 });
    const sandMesh = new THREE.Mesh(sandGeo, sandMat);
    sandMesh.position.set(-65, 0.05, -50);
    sandMesh.receiveShadow = true;
    scene.add(sandMesh);

    // 3. ESTÁBULO PRINCIPAL DE MADEIRA (The Royal Stables)
    buildStables(0, 0, -85);

    // 4. MOINHO DE VENTO TRADICIONAL
    buildWindmill(85, 0, -70);

    // 5. PISTA OFICIAL DE HIPISMO COM 5 OBSTÁCULOS
    buildShowjumpingArena(55, 0, 40);

    // 6. CERCAS DE MADEIRA PELO HARAS
    buildWoodenFences();

    // 7. ÁRVORES VARIADAS & VEGETAÇÃO
    buildVegetation();

    // 8. COLECIONÁVEIS: MAÇÃS E FERRADURAS
    spawnCollectibles();
  }

  // Estábulo rústico de madeira com baias e feno
  function buildStables(x, y, z) {
    const stables = new THREE.Group();
    stables.position.set(x, y, z);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3818, roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.7 });
    const hayMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.9 });

    // Paredes do celeiro
    const barnGeo = new THREE.BoxGeometry(32, 10, 18);
    const barnMesh = new THREE.Mesh(barnGeo, woodMat);
    barnMesh.position.y = 5;
    barnMesh.castShadow = true;
    barnMesh.receiveShadow = true;
    stables.add(barnMesh);

    // Telhado de duas águas
    const roofGeo = new THREE.ConeGeometry(22, 6, 4);
    roofGeo.rotateY(Math.PI / 4);
    roofGeo.scale(1.2, 1, 0.75);
    const roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.position.y = 12.8;
    roofMesh.castShadow = true;
    stables.add(roofMesh);

    // Porta aberta do celeiro
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 0.8), new THREE.MeshBasicMaterial({ color: 0x1c1917 }));
    doorFrame.position.set(0, 3.5, 9.1);
    stables.add(doorFrame);

    // Fardos de feno empilhados ao lado
    for (let i = 0; i < 5; i++) {
      const hay = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.6, 1.8), hayMat);
      hay.position.set(18 + (i % 2) * 2.8, 0.8 + Math.floor(i / 2) * 1.6, 6 + (i % 3) * 1.5);
      hay.castShadow = true;
      stables.add(hay);
    }

    // Lanternas de iluminação quente âmbar
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.8 });
    const lanternGeo = new THREE.BoxGeometry(0.8, 1.2, 0.8);
    const lantern1 = new THREE.Mesh(lanternGeo, lanternMat);
    lantern1.position.set(-4.5, 5.5, 9.5);
    const lanternLight1 = new THREE.PointLight(0xf59e0b, 1.5, 18);
    lanternLight1.position.copy(lantern1.position);
    stables.add(lantern1, lanternLight1);

    scene.add(stables);
  }

  // Moinho de vento com pás giratórias
  function buildWindmill(x, y, z) {
    const mill = new THREE.Group();
    mill.position.set(x, y, z);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });

    // Torre do moinho
    const towerGeo = new THREE.CylinderGeometry(4.2, 6.5, 20, 12);
    const tower = new THREE.Mesh(towerGeo, stoneMat);
    tower.position.y = 10;
    tower.castShadow = true;
    tower.receiveShadow = true;
    mill.add(tower);

    // Cúpula
    const domeGeo = new THREE.ConeGeometry(5, 5, 12);
    const dome = new THREE.Mesh(domeGeo, woodMat);
    dome.position.y = 22.5;
    dome.castShadow = true;
    mill.add(dome);

    // Eixo e Pás rotativas
    windmillBladesGroup = new THREE.Group();
    windmillBladesGroup.position.set(0, 18.5, 4.8);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 1.2, 8), woodMat);
    hub.rotation.x = Math.PI / 2;
    windmillBladesGroup.add(hub);

    // 4 Pás com treliça
    for (let i = 0; i < 4; i++) {
      const bladeArm = new THREE.Group();
      bladeArm.rotation.z = (Math.PI / 2) * i;

      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.4, 15, 0.3), woodMat);
      beam.position.y = 7.5;
      bladeArm.add(beam);

      const sail = new THREE.Mesh(
        new THREE.PlaneGeometry(2.4, 11),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6, side: THREE.DoubleSide })
      );
      sail.position.set(1.2, 9, 0.1);
      bladeArm.add(sail);

      windmillBladesGroup.add(bladeArm);
    }

    mill.add(windmillBladesGroup);
    scene.add(mill);
  }

  // Pista de Hipismo Oficial com 5 Obstáculos em Sequência
  function buildShowjumpingArena(centerX, centerY, centerZ) {
    const arena = new THREE.Group();
    arena.position.set(centerX, centerY, centerZ);

    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 }); // Cerca branca
    const w = 55, d = 75;

    // Solo de areia da arena de hipismo
    const arenaFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 6, d + 6),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.95 })
    );
    arenaFloor.rotateX(-Math.PI / 2);
    arenaFloor.position.y = 0.04;
    arenaFloor.receiveShadow = true;
    arena.add(arenaFloor);

    // Cerca branca ao redor da arena
    function addFenceLine(x1, z1, x2, z2) {
      const dist = Math.hypot(x2 - x1, z2 - z1);
      const posts = Math.floor(dist / 4);
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const px = x1 + (x2 - x1) * t;
        const pz = z1 + (z2 - z1) * t;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 6), fenceMat);
        post.position.set(px, 0.8, pz);
        post.castShadow = true;
        arena.add(post);
      }
      // Barras horizontais
      const angle = Math.atan2(z2 - z1, x2 - x1);
      for (let h of [0.6, 1.2]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(dist, 0.12, 0.08), fenceMat);
        rail.position.set((x1 + x2) / 2, h, (z1 + z2) / 2);
        rail.rotation.y = -angle;
        arena.add(rail);
      }
    }

    addFenceLine(-w/2, -d/2, w/2, -d/2);
    addFenceLine(w/2, -d/2, w/2, d/2);
    addFenceLine(w/2, d/2, -w/2, d/2);
    addFenceLine(-w/2, d/2, -w/2, -d/2);

    // 5 OBSTÁCULOS DE SALTOS COM CORES OLÍMPICAS
    const obstacleDefs = [
      { zOffset: -24, color1: 0xef4444, color2: 0xffffff, height: 1.1, name: 'Oxer Vermelho' },
      { zOffset: -12, color1: 0x3b82f6, color2: 0xffffff, height: 1.25, name: 'Vertical Azul' },
      { zOffset: 0,   color1: 0x10b981, color2: 0xfbbf24, height: 1.4, name: 'Triplo Esmeralda' },
      { zOffset: 14,  color1: 0x8b5cf6, color2: 0xffffff, height: 1.5, name: 'Muralha Violeta' },
      { zOffset: 26,  color1: 0xd97706, color2: 0x1c1917, height: 1.65, name: 'Grande Oxer Dourado' }
    ];

    state.obstacles = [];

    obstacleDefs.forEach((obs, idx) => {
      const obsGroup = new THREE.Group();
      obsGroup.position.set(0, 0, obs.zOffset);

      // Suportes laterais (Wings)
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
      const wingGeo = new THREE.BoxGeometry(0.5, obs.height + 0.6, 0.8);
      const wingL = new THREE.Mesh(wingGeo, wingMat);
      wingL.position.set(-6, (obs.height + 0.6) / 2, 0);
      wingL.castShadow = true;
      const wingR = new THREE.Mesh(wingGeo, wingMat);
      wingR.position.set(6, (obs.height + 0.6) / 2, 0);
      wingR.castShadow = true;
      obsGroup.add(wingL, wingR);

      // Bandeirinhas Vermelha e Branca
      const flagRed = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 4), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
      flagRed.position.set(6, obs.height + 1.1, 0);
      const flagWhite = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.4, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      flagWhite.position.set(-6, obs.height + 1.1, 0);
      obsGroup.add(flagRed, flagWhite);

      // Barra transversal colorida (o obstáculo a saltar)
      const poleGeo = new THREE.CylinderGeometry(0.12, 0.12, 11.5, 12);
      poleGeo.rotateZ(Math.PI / 2);
      const poleMat = new THREE.MeshStandardMaterial({ color: obs.color1, roughness: 0.4 });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(0, obs.height, 0);
      pole.castShadow = true;
      obsGroup.add(pole);

      // Segunda barra inferior
      const pole2 = new THREE.Mesh(poleGeo, new THREE.MeshStandardMaterial({ color: obs.color2, roughness: 0.4 }));
      pole2.position.set(0, obs.height * 0.5, 0);
      pole2.castShadow = true;
      obsGroup.add(pole2);

      arena.add(obsGroup);

      // Guardar coordenadas mundiais para detecção de colisão e salto
      state.obstacles.push({
        index: idx,
        worldX: centerX,
        worldZ: centerZ + obs.zOffset,
        height: obs.height,
        cleared: false,
        name: obs.name,
        poleMesh: pole
      });
    });

    scene.add(arena);
  }

  // Cercas de madeira pelo campo
  function buildWoodenFences() {
    const fences = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3818, roughness: 0.9 });

    // Cerca decorativa delimitando o pasto
    for (let x = -70; x <= 70; x += 6) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.5, 6), woodMat);
      post.position.set(x, 0.75, -28);
      post.castShadow = true;
      fences.add(post);

      const rail1 = new THREE.Mesh(new THREE.BoxGeometry(6, 0.14, 0.08), woodMat);
      rail1.position.set(x + 3, 1.1, -28);
      const rail2 = new THREE.Mesh(new THREE.BoxGeometry(6, 0.14, 0.08), woodMat);
      rail2.position.set(x + 3, 0.6, -28);
      fences.add(rail1, rail2);
    }
    scene.add(fences);
  }

  // Árvores e Vegetação variadas
  function buildVegetation() {
    const trees = new THREE.Group();
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
    const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
    const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });
    const leafMat3 = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 });

    // 45 Árvores espalhadas
    for (let i = 0; i < 45; i++) {
      const angle = (i / 45) * Math.PI * 2;
      const radius = 60 + (i % 5) * 22;
      const x = Math.cos(angle) * radius + (Math.sin(i * 9) * 15);
      const z = Math.sin(angle) * radius + (Math.cos(i * 7) * 15);

      // Não colocar dentro do estábulo, lago ou arena de saltos
      if (Math.hypot(x - (-65), z - (-50)) < 42) continue; // Lago
      if (Math.hypot(x - 55, z - 40) < 45) continue;       // Arena
      if (Math.hypot(x, z - (-85)) < 30) continue;         // Estábulo

      const tree = new THREE.Group();
      tree.position.set(x, 0, z);

      // Tronco
      const h = 5 + (i % 3) * 1.5;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, h, 8), trunkMat);
      trunk.position.y = h / 2;
      trunk.castShadow = true;
      tree.add(trunk);

      // Copa da Árvore (Estilo Carvalho ou Pinheiro)
      const leafMat = i % 3 === 0 ? leafMat1 : (i % 3 === 1 ? leafMat2 : leafMat3);
      if (i % 2 === 0) {
        // Estilo pinheiro em camadas
        for (let l = 0; l < 3; l++) {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(3.5 - l * 0.8, 4.2, 7), leafMat);
          cone.position.y = h + l * 2.2;
          cone.castShadow = true;
          tree.add(cone);
        }
      } else {
        // Estilo carvalho frondoso arredondado
        const sphere = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 1), leafMat);
        sphere.position.y = h + 2.5;
        sphere.castShadow = true;
        tree.add(sphere);
      }

      trees.add(tree);
    }
    scene.add(trees);
  }

  // Colecionáveis pelo mapa (Maçãs e Ferraduras)
  function spawnCollectibles() {
    const appleMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.1 });
    const stemMat = new THREE.MeshBasicMaterial({ color: 0x451a03 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });

    // 10 Maçãs
    const appleCoords = [
      [15, -15], [-20, -10], [-45, 20], [-80, -20],
      [10, 45], [-35, -70], [30, -60], [70, -20],
      [-10, 80], [35, 95]
    ];

    appleCoords.forEach(([x, z]) => {
      const appleGroup = new THREE.Group();
      appleGroup.position.set(x, 1.2, z);

      const appleBody = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), appleMat);
      appleBody.scale.set(1, 0.9, 1);
      appleGroup.add(appleBody);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.25, 6), stemMat);
      stem.position.set(0, 0.35, 0);
      appleGroup.add(stem);

      scene.add(appleGroup);
      appleCollectibles.push({ group: appleGroup, collected: false, x, z });
    });

    // 4 Ferraduras de Ouro
    const horseshoeCoords = [
      [85, -88], [-75, 45], [0, -105], [95, 30]
    ];

    horseshoeCoords.forEach(([x, z]) => {
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(x, 1.4, z);

      const shoe = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.1, 8, 16, Math.PI * 1.5), goldMat);
      shoe.rotation.x = Math.PI / 2;
      shoeGroup.add(shoe);

      scene.add(shoeGroup);
      horseshoeCollectibles.push({ group: shoeGroup, collected: false, x, z });
    });
  }

  // --- 4. CICLO DE ILUMINAÇÃO (DIA, PÔR DO SOL, NOITE) ---
  function setTimeOfDay(index) {
    state.todIndex = index % 3;

    if (state.todIndex === 0) {
      // ☀️ DIA ENSOLARADO
      scene.background = new THREE.Color(0x87ceeb);
      scene.fog.color.setHex(0xbde0fe);
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0x4ade80);
      hemiLight.intensity = 0.65;
      dirLight.color.setHex(0xfff7ed);
      dirLight.intensity = 1.2;
      dirLight.position.set(80, 120, 60);
      document.getElementById('tod-icon').textContent = '☀️';
    } else if (state.todIndex === 1) {
      // 🌅 PÔR DO SOL DOURADO
      scene.background = new THREE.Color(0xfdba74);
      scene.fog.color.setHex(0xfed7aa);
      hemiLight.color.setHex(0xfb923c);
      hemiLight.groundColor.setHex(0x9a3412);
      hemiLight.intensity = 0.5;
      dirLight.color.setHex(0xf97316);
      dirLight.intensity = 1.4;
      dirLight.position.set(120, 45, -80);
      document.getElementById('tod-icon').textContent = '🌅';
    } else {
      // 🌙 NOITE ESTRELADA
      scene.background = new THREE.Color(0x090d16);
      scene.fog.color.setHex(0x0f172a);
      hemiLight.color.setHex(0x93c5fd);
      hemiLight.groundColor.setHex(0x0f172a);
      hemiLight.intensity = 0.3;
      dirLight.color.setHex(0xc7d2fe);
      dirLight.intensity = 0.55;
      dirLight.position.set(-60, 90, 80);
      document.getElementById('tod-icon').textContent = '🌙';
    }
  }

  // --- 5. LÓGICA DE FÍSICA E ANIMAÇÃO PROCEDURAL ---
  function updateHorsePhysics(delta) {
    if (!horseGroup) return;

    // 1. ACELERAÇÃO E ANDADURAS
    let target = CONFIG.speeds.idle;
    let gaitName = 'PARADO';
    let gaitDot = 'dot-idle';

    if (input.forward) {
      if (input.sprint && state.stamina > 5) {
        target = CONFIG.speeds.sprint;
        gaitName = 'DISPARADA';
        gaitDot = 'dot-sprint';
        state.stamina = Math.max(0, state.stamina - CONFIG.staminaDrain * delta);
      } else {
        // Galope ou Trote
        target = CONFIG.speeds.gallop;
        gaitName = 'GALOPE';
        gaitDot = 'dot-gallop';
      }
    } else if (input.backward) {
      target = -CONFIG.speeds.walk * 0.6; // Marcha à ré lenta
      gaitName = 'RÉ';
      gaitDot = 'dot-walk';
    }

    // Interpolação suave de aceleração/desaceleração
    const accelRate = (Math.abs(target) > Math.abs(state.speed)) ? CONFIG.acceleration : CONFIG.deceleration;
    state.speed += (target - state.speed) * Math.min(1.0, accelRate * delta);

    // Regeneração de Estamina
    if (!input.sprint || Math.abs(state.speed) < CONFIG.speeds.gallop) {
      state.stamina = Math.min(CONFIG.maxStamina, state.stamina + CONFIG.staminaRegen * delta);
    }

    // 2. ROTAÇÃO / VIRAR O CAVALO
    let turnFactor = 0;
    if (input.left) turnFactor += 1;
    if (input.right) turnFactor -= 1;

    if (turnFactor !== 0) {
      const turnMultiplier = (Math.abs(state.speed) > 1) ? 1.0 : 0.4;
      horseGroup.rotation.y += turnFactor * CONFIG.turnSpeed * turnMultiplier * delta;
      // Inclinação anatômica leve nas curvas
      horseParts.bodyGroup.rotation.z = THREE.MathUtils.lerp(
        horseParts.bodyGroup.rotation.z,
        turnFactor * 0.12,
        0.15
      );
    } else {
      horseParts.bodyGroup.rotation.z = THREE.MathUtils.lerp(horseParts.bodyGroup.rotation.z, 0, 0.15);
    }

    // 3. MOVIMENTO NO ESPAÇO MUNDIAL
    const forwardVec = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), horseGroup.rotation.y);
    horseGroup.position.addScaledVector(forwardVec, state.speed * delta);

    // Limites do mundo
    const limit = CONFIG.worldSize / 2 - 10;
    horseGroup.position.x = THREE.MathUtils.clamp(horseGroup.position.x, -limit, limit);
    horseGroup.position.z = THREE.MathUtils.clamp(horseGroup.position.z, -limit, limit);

    // 4. MECÂNICA DE SALTO
    if (input.jump && !state.isJumping && !state.isRearing) {
      state.isJumping = true;
      state.verticalVel = CONFIG.jumpForce;
      AudioEngine.playJump();
    }

    if (state.isJumping) {
      state.jumpY += state.verticalVel * delta;
      state.verticalVel -= CONFIG.gravity * delta;
      if (state.jumpY <= 0) {
        state.jumpY = 0;
        state.isJumping = false;
        state.verticalVel = 0;
        AudioEngine.playLand();
      }
    }
    horseGroup.position.y = state.jumpY;

    // 5. MECÂNICA DE EMPINAR (REAR UP)
    if (state.isRearing) {
      state.rearAmount = Math.min(1.0, state.rearAmount + delta * 2.8);
      if (state.rearAmount >= 1.0) {
        setTimeout(() => { state.isRearing = false; }, 400);
      }
    } else {
      state.rearAmount = Math.max(0, state.rearAmount - delta * 3.0);
    }

    // Aplicar ângulo ao empinar
    horseParts.bodyGroup.rotation.x = -state.rearAmount * 0.85;

    // 6. ANIMAÇÃO PROCEDURAL DAS 4 PATAS E DO CORPO
    animateHorseGait(delta);

    // 7. SOM DE CASCOS
    const speedNorm = Math.abs(state.speed) / CONFIG.speeds.sprint;
    AudioEngine.playHoofStep(speedNorm);

    // 8. ATUALIZAR HUD DE ANDADURA E ESTAMINA
    updateHUD(gaitName, gaitDot);
  }

  // Animação procedimental realista baseada no ciclo de passadas do cavalo
  let gaitCycle = 0;
  function animateHorseGait(delta) {
    const absSpeed = Math.abs(state.speed);
    if (absSpeed > 0.2) {
      gaitCycle += delta * absSpeed * 1.8;
    }

    const { legFL, legFR, legBL, legBR, headGroup, neckGroup, tailGroup } = horseParts;

    if (state.isJumping) {
      // Postura no ar: patas dianteiras encolhidas, traseiras esticadas
      legFL.root.rotation.x = THREE.MathUtils.lerp(legFL.root.rotation.x, 0.6, 0.2);
      legFR.root.rotation.x = THREE.MathUtils.lerp(legFR.root.rotation.x, 0.6, 0.2);
      legFL.lower.rotation.x = THREE.MathUtils.lerp(legFL.lower.rotation.x, -0.9, 0.2);
      legFR.lower.rotation.x = THREE.MathUtils.lerp(legFR.lower.rotation.x, -0.9, 0.2);

      legBL.root.rotation.x = THREE.MathUtils.lerp(legBL.root.rotation.x, -0.5, 0.2);
      legBR.root.rotation.x = THREE.MathUtils.lerp(legBR.root.rotation.x, -0.5, 0.2);
      return;
    }

    if (state.rearAmount > 0.1) {
      // Postura empinando: patas dianteiras pedalando no ar
      const rearPedal = Math.sin(clock.getElapsedTime() * 14) * 0.35;
      legFL.root.rotation.x = -0.5 + rearPedal;
      legFR.root.rotation.x = -0.5 - rearPedal;
      legFL.lower.rotation.x = -0.6;
      legFR.lower.rotation.x = -0.6;
      headGroup.rotation.x = 0.8; // Cabeça erguida para o relincho
      return;
    }

    if (absSpeed <= 0.2) {
      // IDLE: Respiração suave e abanar de cauda
      const t = clock.getElapsedTime();
      horseParts.bodyGroup.position.y = 1.45 + Math.sin(t * 2.2) * 0.02;
      neckGroup.rotation.x = -0.42 + Math.sin(t * 1.8) * 0.03;
      tailGroup.rotation.z = Math.sin(t * 2.5) * 0.15;

      // Reset das pernas para postura neutra em pé
      [legFL, legFR, legBL, legBR].forEach(leg => {
        leg.root.rotation.x = THREE.MathUtils.lerp(leg.root.rotation.x, 0, 0.1);
        leg.lower.rotation.x = THREE.MathUtils.lerp(leg.lower.rotation.x, 0, 0.1);
      });
      return;
    }

    // GALOPE / DISPARADA (Sincronia rápida com suspensão e impulso)
    if (absSpeed > CONFIG.speeds.trot) {
      const gSin = Math.sin(gaitCycle);
      const gCos = Math.cos(gaitCycle);

      // Balanço de corpo
      horseParts.bodyGroup.position.y = 1.45 + Math.abs(gSin) * 0.15;
      neckGroup.rotation.x = -0.42 + gSin * 0.18;

      // Pernas dianteiras
      legFL.root.rotation.x = Math.sin(gaitCycle) * 0.85;
      legFR.root.rotation.x = Math.sin(gaitCycle + 0.5) * 0.85;
      legFL.lower.rotation.x = Math.max(0, -Math.sin(gaitCycle) * 0.9);
      legFR.lower.rotation.x = Math.max(0, -Math.sin(gaitCycle + 0.5) * 0.9);

      // Pernas traseiras
      legBL.root.rotation.x = -Math.sin(gaitCycle + 1.2) * 0.85;
      legBR.root.rotation.x = -Math.sin(gaitCycle + 1.7) * 0.85;
      legBL.lower.rotation.x = Math.max(0, Math.sin(gaitCycle + 1.2) * 0.8);
      legBR.lower.rotation.x = Math.max(0, Math.sin(gaitCycle + 1.7) * 0.8);

      // Cauda esvoaçante ao vento
      tailGroup.rotation.x = -0.7 - (absSpeed / CONFIG.speeds.sprint) * 0.5;
      tailGroup.rotation.y = Math.sin(gaitCycle * 2) * 0.2;
    } else {
      // PASSO / TROTE (Movimento diagonal simétrico suave)
      const tSin = Math.sin(gaitCycle);
      legFL.root.rotation.x = tSin * 0.5;
      legBR.root.rotation.x = tSin * 0.5;

      legFR.root.rotation.x = -tSin * 0.5;
      legBL.root.rotation.x = -tSin * 0.5;

      legFL.lower.rotation.x = Math.max(0, -tSin * 0.5);
      legFR.lower.rotation.x = Math.max(0, tSin * 0.5);

      tailGroup.rotation.z = Math.sin(gaitCycle) * 0.15;
    }
  }

  // Atualizar Mini-Mapa e HUD
  function updateHUD(gaitName, gaitDot) {
    document.getElementById('gait-name').textContent = gaitName;
    const speedKmh = Math.abs(state.speed * 3.6).toFixed(1);
    document.getElementById('speed-kmh').textContent = `${speedKmh} km/h`;

    // Bolinhas indicadoras
    document.querySelectorAll('.gait-dot').forEach(dot => dot.classList.remove('active'));
    const activeDot = document.getElementById(gaitDot);
    if (activeDot) activeDot.classList.add('active');

    // Barra de Estamina
    const staminaFill = document.getElementById('stamina-fill');
    staminaFill.style.width = `${state.stamina}%`;
    document.getElementById('stamina-text').textContent = `${Math.round(state.stamina)}%`;
    if (state.stamina < 20) {
      staminaFill.classList.add('low');
    } else {
      staminaFill.classList.remove('low');
    }
  }

  // --- 6. DETECÇÃO DE SALTOS NA PISTA DE HIPISMO ---
  function checkShowjumpingProgress(delta) {
    if (!horseGroup) return;

    // Verificar se está dentro da arena de hipismo
    const arenaDist = Math.hypot(horseGroup.position.x - 55, horseGroup.position.z - 40);
    const sjHud = document.getElementById('showjumping-hud');

    if (arenaDist < 38) {
      if (!state.inShowjumping) {
        state.inShowjumping = true;
        state.showjumpingTime = 0;
        state.currentObstacleIndex = 0;
        sjHud.classList.remove('hidden');
      }
      state.showjumpingTime += delta;
      const min = Math.floor(state.showjumpingTime / 60);
      const sec = (state.showjumpingTime % 60).toFixed(1);
      document.getElementById('sj-timer').textContent = `${String(min).padStart(2, '0')}:${String(sec).padStart(4, '0')}`;
    } else {
      if (state.inShowjumping) {
        state.inShowjumping = false;
        sjHud.classList.add('hidden');
      }
      return;
    }

    // Verificar obstáculos
    const currentObs = state.obstacles[state.currentObstacleIndex];
    if (currentObs && !currentObs.cleared) {
      const distToObs = Math.hypot(horseGroup.position.x - currentObs.worldX, horseGroup.position.z - currentObs.worldZ);

      // Feedback de proximidade para saltar
      const prompt = document.getElementById('interaction-prompt');
      if (distToObs < 7.0 && !state.isJumping) {
        showPrompt('ESPAÇO', 'Saltar ' + currentObs.name);
      }

      // Detecção de travessia do obstáculo
      if (distToObs < 3.2) {
        if (state.isJumping && state.jumpY > currentObs.height * 0.7) {
          // SALTO PERFEITO
          currentObs.cleared = true;
          state.showjumpingScore += 300;
          showJumpFeedback('SALTO PERFEITO!', '+300 PTS');
          advanceObstacle();
        } else if (state.isJumping && state.jumpY > 0.4) {
          // BOM SALTO
          currentObs.cleared = true;
          state.showjumpingScore += 150;
          showJumpFeedback('BOM SALTO!', '+150 PTS');
          advanceObstacle();
        } else if (!state.isJumping) {
          // Bateu na barra!
          currentObs.cleared = true;
          currentObs.poleMesh.position.y = 0.2; // Barra cai
          state.showjumpingScore = Math.max(0, state.showjumpingScore - 50);
          showJumpFeedback('DERRUBOU A BARRA!', '-50 PTS');
          advanceObstacle();
        }
      }
    }
  }

  function advanceObstacle() {
    state.currentObstacleIndex++;
    document.getElementById('sj-score').textContent = state.showjumpingScore;

    if (state.currentObstacleIndex >= state.obstacles.length) {
      // VENCEU O CIRCUITO DE HIPISMO!
      AudioEngine.playVictoryFanfare();
      const vicModal = document.getElementById('modal-victory');
      document.getElementById('vic-score').textContent = `${state.showjumpingScore} PTS`;
      document.getElementById('vic-time').textContent = document.getElementById('sj-timer').textContent;
      vicModal.classList.remove('hidden');

      // Salvar recorde
      if (!state.bestShowjumpingTime || state.showjumpingTime < parseFloat(state.bestShowjumpingTime)) {
        localStorage.setItem('haras_best_time', state.showjumpingTime.toFixed(1));
        document.getElementById('sj-best').textContent = document.getElementById('sj-timer').textContent;
      }
    } else {
      document.getElementById('sj-obstacle-count').textContent = `Obstáculo ${state.currentObstacleIndex + 1}/5`;
    }
  }

  function showJumpFeedback(text, pts) {
    const fb = document.getElementById('jump-feedback');
    document.getElementById('jump-feedback-text').textContent = text;
    document.getElementById('jump-feedback-points').textContent = pts;
    fb.classList.remove('hidden');
    setTimeout(() => { fb.classList.add('hidden'); }, 1400);
  }

  function showPrompt(key, text) {
    const prompt = document.getElementById('interaction-prompt');
    document.getElementById('prompt-key').textContent = key;
    document.getElementById('prompt-text').textContent = text;
    prompt.classList.remove('hidden');
  }

  function hidePrompt() {
    document.getElementById('interaction-prompt').classList.add('hidden');
  }

  // --- 7. CUIDADOS COM O CAVALO (ALIMENTAÇÃO & ESCOVAÇÃO) ---
  function feedHorse() {
    if (state.apples <= 0) {
      showJumpFeedback('SEM MAÇÃS!', 'Colete mais maçãs pelo haras');
      return;
    }
    state.apples--;
    document.getElementById('apple-count').textContent = state.apples;
    state.stamina = 100;
    state.affection = Math.min(100, state.affection + 15);
    updateAffectionHUD();

    AudioEngine.playAppleCrunch();
    spawnHeartParticles();
    showJumpFeedback('DELICIOSA MAÇÃ!', '+15 AFEIÇÃO');
  }

  function groomHorse() {
    state.affection = Math.min(100, state.affection + 10);
    updateAffectionHUD();

    AudioEngine.playBrushSound();
    spawnStarParticles();
    showJumpFeedback('PELAGEM ESCOVADA!', 'Cavalo Feliz ✨');
  }

  function petHorse() {
    state.affection = Math.min(100, state.affection + 5);
    updateAffectionHUD();

    AudioEngine.playNeigh();
    spawnHeartParticles();
    showJumpFeedback('MUITO CARINHO!', 'Vínculo Fortalecido ❤️');
  }

  function updateAffectionHUD() {
    const fill = document.getElementById('affection-fill');
    fill.style.width = `${state.affection}%`;
    const level = Math.floor(state.affection / 25) + 1;
    document.getElementById('affection-text').textContent = `Nível ${level}`;
  }

  // Efeitos visuais de corações flutuantes
  function spawnHeartParticles() {
    const overlay = document.getElementById('particle-overlay');
    for (let i = 0; i < 5; i++) {
      const heart = document.createElement('div');
      heart.className = 'floating-heart';
      heart.textContent = '❤️';
      heart.style.left = `${50 + (Math.random() * 20 - 10)}%`;
      heart.style.top = `${50 + (Math.random() * 20 - 10)}%`;
      overlay.appendChild(heart);
      setTimeout(() => heart.remove(), 1800);
    }
  }

  // Efeito de estrelinhas de brilho ao escovar
  function spawnStarParticles() {
    const overlay = document.getElementById('particle-overlay');
    for (let i = 0; i < 6; i++) {
      const star = document.createElement('div');
      star.className = 'floating-star';
      star.textContent = '✨';
      star.style.left = `${50 + (Math.random() * 24 - 12)}%`;
      star.style.top = `${50 + (Math.random() * 24 - 12)}%`;
      overlay.appendChild(star);
      setTimeout(() => star.remove(), 1600);
    }
  }

  // Coleta de itens pelo mapa ao se aproximar
  function checkCollectibles() {
    if (!horseGroup) return;
    const hx = horseGroup.position.x;
    const hz = horseGroup.position.z;

    // Maçãs
    appleCollectibles.forEach(apple => {
      if (!apple.collected) {
        apple.group.rotation.y += 0.03;
        const dist = Math.hypot(hx - apple.x, hz - apple.z);
        if (dist < 3.2) {
          apple.collected = true;
          apple.group.visible = false;
          state.apples++;
          document.getElementById('apple-count').textContent = state.apples;
          AudioEngine.playAppleCrunch();
          showJumpFeedback('MAÇÃ COLETADA!', '+1 Maçã Fresca 🍎');
        }
      }
    });

    // Ferraduras
    horseshoeCollectibles.forEach(shoe => {
      if (!shoe.collected) {
        shoe.group.rotation.y += 0.04;
        const dist = Math.hypot(hx - shoe.x, hz - shoe.z);
        if (dist < 3.2) {
          shoe.collected = true;
          shoe.group.visible = false;
          state.horseshoes++;
          document.getElementById('horseshoe-count').textContent = state.horseshoes;
          AudioEngine.playVictoryFanfare();
          showJumpFeedback('FERRADURA DA SORTE!', '+1 Ferradura Dourada 🧲');
        }
      }
    });
  }

  // --- 8. RENDERIZAÇÃO DO MINI-MAPA EM RADAR 2D ---
  function renderMinimap() {
    const canvas = document.getElementById('minimap-canvas');
    if (!canvas || !horseGroup) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const cx = w / 2, cy = h / 2;
    const scale = w / CONFIG.worldSize;

    ctx.clearRect(0, 0, w, h);

    // Fundo verde do pasto
    ctx.fillStyle = '#143823';
    ctx.beginPath();
    ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
    ctx.fill();

    // Lago
    const lakeMapX = cx + (-65) * scale;
    const lakeMapY = cy + (-50) * scale;
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(lakeMapX, lakeMapY, CONFIG.lakeRadius * scale, 0, Math.PI * 2);
    ctx.fill();

    // Estábulo
    const stableMapX = cx + 0 * scale;
    const stableMapY = cy + (-85) * scale;
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(stableMapX - 8, stableMapY - 4, 16, 8);

    // Arena de Hipismo
    const arenaMapX = cx + 55 * scale;
    const arenaMapY = cy + 40 * scale;
    ctx.fillStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(arenaMapX - 10, arenaMapY - 14, 20, 28);
    ctx.fillRect(arenaMapX - 10, arenaMapY - 14, 20, 28);

    // Maçãs não coletadas
    ctx.fillStyle = '#ef4444';
    appleCollectibles.forEach(apple => {
      if (!apple.collected) {
        ctx.beginPath();
        ctx.arc(cx + apple.x * scale, cy + apple.z * scale, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Posição do Cavalo (ponto verde brilhante com seta de direção)
    const horseMapX = cx + horseGroup.position.x * scale;
    const horseMapY = cy + horseGroup.position.z * scale;

    ctx.save();
    ctx.translate(horseMapX, horseMapY);
    ctx.rotate(-horseGroup.rotation.y + Math.PI);

    // Seta orientada
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 5);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // --- 9. CÂMERAS & CONTROLES DE ÓRBITA ---
  function updateCamera() {
    if (!horseGroup) return;

    if (state.cameraMode === 0) {
      // 3ª Pessoa Padrão (Chase Cam graciosa)
      const dist = 7.8;
      const height = 3.6;
      const angle = horseGroup.rotation.y + cameraAngle;

      const targetX = horseGroup.position.x - Math.sin(angle) * dist;
      const targetZ = horseGroup.position.z - Math.cos(angle) * dist;
      const targetY = horseGroup.position.y + height;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.12);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.12);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.12);

      camera.lookAt(horseGroup.position.x, horseGroup.position.y + 1.8, horseGroup.position.z);
    } else if (state.cameraMode === 1) {
      // Close-Up Cinemático (Destaca os detalhes e musculatura)
      const dist = 4.2;
      const height = 2.2;
      const angle = horseGroup.rotation.y + cameraAngle + 0.3;

      camera.position.x = horseGroup.position.x - Math.sin(angle) * dist;
      camera.position.y = horseGroup.position.y + height;
      camera.position.z = horseGroup.position.z - Math.cos(angle) * dist;

      camera.lookAt(horseGroup.position.x, horseGroup.position.y + 1.6, horseGroup.position.z);
    } else {
      // 1ª Pessoa dos olhos do cavaleiro
      const headPos = new THREE.Vector3(0, 2.6, 0.5);
      headPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), horseGroup.rotation.y);
      headPos.add(horseGroup.position);

      camera.position.copy(headPos);
      const lookTarget = new THREE.Vector3(0, 2.2, 12);
      lookTarget.applyAxisAngle(new THREE.Vector3(0, 1, 0), horseGroup.rotation.y);
      lookTarget.add(horseGroup.position);
      camera.lookAt(lookTarget);
    }
  }

  // --- 10. INICIALIZAÇÃO DA CENA THREE.JS ---
  function initThree() {
    const container = document.getElementById('game-container');

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.FogExp2(0xbde0fe, 0.0035);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.2, 800);
    camera.position.set(0, 5, -12);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    clock = new THREE.Clock();

    // Iluminação
    hemiLight = new THREE.HemisphereLight(0xffffff, 0x4ade80, 0.65);
    hemiLight.position.set(0, 200, 0);
    scene.add(hemiLight);

    dirLight = new THREE.DirectionalLight(0xfff7ed, 1.2);
    dirLight.position.set(80, 120, 60);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 400;
    const d = 110;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    // Construção dos elementos do mundo
    buildHorseModel();
    buildEnvironment();
    setTimeOfDay(0);

    // Eventos de janela
    window.addEventListener('resize', onWindowResize);
    setupInputListeners();
    setupUIListeners();

    // Iniciar loop de renderização
    animate();
  }

  function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // --- 11. LOOP PRINCIPAL (REQUEST ANIMATION FRAME) ---
  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.1);

    if (state.started) {
      updateHorsePhysics(delta);
      checkShowjumpingProgress(delta);
      checkCollectibles();
      renderMinimap();

      // Rotação suave das pás do moinho
      if (windmillBladesGroup) {
        windmillBladesGroup.rotation.z += 0.45 * delta;
      }
    }

    updateCamera();
    renderer.render(scene, camera);
  }

  // --- 12. EVENTOS DE ENTRADA (TECLADO & MOUSE & TOUCH) ---
  function setupInputListeners() {
    window.addEventListener('keydown', (e) => {
      AudioEngine.init();
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': input.forward = true; break;
        case 'KeyS': case 'ArrowDown': input.backward = true; break;
        case 'KeyA': case 'ArrowLeft': input.left = true; break;
        case 'KeyD': case 'ArrowRight': input.right = true; break;
        case 'Space':
          e.preventDefault();
          input.jump = true;
          break;
        case 'ShiftLeft': case 'ShiftRight': input.sprint = true; break;
        case 'KeyE':
          if (!state.isRearing && !state.isJumping) {
            state.isRearing = true;
            AudioEngine.playNeigh();
            showJumpFeedback('RELINCHO HEROICO!', 'Bravura 🐎');
          }
          break;
        case 'KeyF': feedHorse(); break;
        case 'KeyB': groomHorse(); break;
        case 'KeyP': petHorse(); break;
        case 'KeyC': toggleCamera(); break;
        case 'KeyT': setTimeOfDay(state.todIndex + 1); break;
        case 'KeyM': toggleAudio(); break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': input.forward = false; break;
        case 'KeyS': case 'ArrowDown': input.backward = false; break;
        case 'KeyA': case 'ArrowLeft': input.left = false; break;
        case 'KeyD': case 'ArrowRight': input.right = false; break;
        case 'Space': input.jump = false; break;
        case 'ShiftLeft': case 'ShiftRight': input.sprint = false; break;
      }
    });

    // Arrastar mouse para girar a câmera
    window.addEventListener('mousedown', (e) => {
      if (e.target.closest('#hud') || e.target.closest('.modal-content')) return;
      isPointerDown = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isPointerDown) return;
      const dx = e.clientX - prevPointerX;
      cameraAngle -= dx * 0.005;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
    });

    window.addEventListener('mouseup', () => { isPointerDown = false; });

    // Controles Virtuais Touch
    const touchUp = document.getElementById('touch-btn-up');
    const touchDown = document.getElementById('touch-btn-down');
    const touchLeft = document.getElementById('touch-btn-left');
    const touchRight = document.getElementById('touch-btn-right');
    const touchJump = document.getElementById('touch-btn-jump');
    const touchInteract = document.getElementById('touch-btn-interact');

    if (touchUp) {
      touchUp.addEventListener('touchstart', (e) => { e.preventDefault(); input.forward = true; });
      touchUp.addEventListener('touchend', () => { input.forward = false; });
      touchDown.addEventListener('touchstart', (e) => { e.preventDefault(); input.backward = true; });
      touchDown.addEventListener('touchend', () => { input.backward = false; });
      touchLeft.addEventListener('touchstart', (e) => { e.preventDefault(); input.left = true; });
      touchLeft.addEventListener('touchend', () => { input.left = false; });
      touchRight.addEventListener('touchstart', (e) => { e.preventDefault(); input.right = true; });
      touchRight.addEventListener('touchend', () => { input.right = false; });

      touchJump.addEventListener('touchstart', (e) => {
        e.preventDefault();
        input.jump = true;
        setTimeout(() => { input.jump = false; }, 200);
      });
      touchInteract.addEventListener('touchstart', (e) => {
        e.preventDefault();
        feedHorse();
      });
    }
  }

  // --- 13. INTERFACE DO USUÁRIO & MODAIS ---
  function setupUIListeners() {
    // Iniciar Aventura
    document.getElementById('btn-start-adventure').addEventListener('click', () => {
      AudioEngine.init();
      AudioEngine.startAmbientMusic();
      document.getElementById('modal-start').classList.add('hidden');
      state.started = true;
      AudioEngine.playNeigh();
    });

    // Botões de Ações Rápidas
    document.getElementById('btn-action-feed').addEventListener('click', feedHorse);
    document.getElementById('btn-action-brush').addEventListener('click', groomHorse);
    document.getElementById('btn-action-jump').addEventListener('click', () => {
      input.jump = true;
      setTimeout(() => { input.jump = false; }, 250);
    });
    document.getElementById('btn-action-rear').addEventListener('click', () => {
      if (!state.isRearing) {
        state.isRearing = true;
        AudioEngine.playNeigh();
        showJumpFeedback('RELINCHO HEROICO!', 'Bravura 🐎');
      }
    });
    document.getElementById('btn-action-pet').addEventListener('click', petHorse);

    // Botões Rápidos do Header
    document.getElementById('btn-tod').addEventListener('click', () => setTimeOfDay(state.todIndex + 1));
    document.getElementById('btn-camera').addEventListener('click', toggleCamera);
    document.getElementById('btn-audio').addEventListener('click', toggleAudio);

    // Modais
    const modalCustomizer = document.getElementById('modal-customizer');
    const modalHelp = document.getElementById('modal-help');
    const modalVictory = document.getElementById('modal-victory');

    document.getElementById('btn-customizer').addEventListener('click', () => modalCustomizer.classList.remove('hidden'));
    document.getElementById('btn-close-customizer').addEventListener('click', () => modalCustomizer.classList.add('hidden'));

    document.getElementById('btn-help').addEventListener('click', () => modalHelp.classList.remove('hidden'));
    document.getElementById('btn-close-help').addEventListener('click', () => modalHelp.classList.add('hidden'));

    document.getElementById('btn-replay-sj').addEventListener('click', () => {
      modalVictory.classList.add('hidden');
      state.currentObstacleIndex = 0;
      state.showjumpingScore = 0;
      state.showjumpingTime = 0;
      state.obstacles.forEach(obs => {
        obs.cleared = false;
        obs.poleMesh.position.y = obs.height;
      });
      // Teletransportar cavalo suavemente para o início da pista
      horseGroup.position.set(55, 0, 75);
      horseGroup.rotation.y = Math.PI;
    });

    document.getElementById('btn-free-ride').addEventListener('click', () => {
      modalVictory.classList.add('hidden');
    });

    // Seletor de Pelagem
    document.querySelectorAll('#coat-options .option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#coat-options .option-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const coat = btn.dataset.coat;
        updateHorseCoat(coat);
        document.getElementById('hud-horse-breed').textContent = COAT_PRESETS[coat].name;
      });
    });

    // Seletor de Sela
    document.querySelectorAll('#saddle-options .option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#saddle-options .option-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updateSaddleColor(btn.dataset.saddle);
      });
    });

    // Salvar Customização
    document.getElementById('btn-save-customizer').addEventListener('click', () => {
      const nameInput = document.getElementById('input-horse-name').value.trim();
      if (nameInput) {
        state.horseName = nameInput;
        document.getElementById('hud-horse-name').textContent = nameInput;
      }
      modalCustomizer.classList.add('hidden');
    });
  }

  function toggleCamera() {
    state.cameraMode = (state.cameraMode + 1) % 3;
    cameraAngle = 0;
  }

  function toggleAudio() {
    state.audioMuted = !state.audioMuted;
    document.getElementById('audio-icon').textContent = state.audioMuted ? '🔇' : '🔊';
  }

  // Iniciar após carregar a página
  window.addEventListener('DOMContentLoaded', initThree);

})();
