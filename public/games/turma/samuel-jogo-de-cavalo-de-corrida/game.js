/* ============================================================================
   HIPISMO 3D — Salto de Obstáculos Realista (Three.js)
   ============================================================================ */

(() => {
  'use strict';

  // ---------- Configurações de pelagem ----------
  const COATS = {
    bay: {
      name: 'Castanho',
      body: 0x6f3518,
      muzzle: 0x2b1d16,
      mane: 0x15110e,
      socks: 0x221814,
      saddlePad: 0x164e63,
      dapple: false
    },
    chestnut: {
      name: 'Alazão',
      body: 0xa64b21,
      muzzle: 0x7c3416,
      mane: 0x742d12,
      socks: 0xe7dcd0,
      saddlePad: 0x14532d,
      dapple: false
    },
    grey: {
      name: 'Tordilho',
      body: 0xd8dce0,
      muzzle: 0x646a73,
      mane: 0xb0b7c0,
      socks: 0x9ca3af,
      saddlePad: 0x7f1d1d,
      dapple: true
    },
    black: {
      name: 'Frísio Preto',
      body: 0x1c1c21,
      muzzle: 0x121216,
      mane: 0x0b0b0e,
      socks: 0x151519,
      saddlePad: 0x854d0e,
      dapple: false
    }
  };

  const TRACK_HALF_WIDTH = 5.4;
  const PLAYER_MAX_X = 3.9;
  const GRAVITY = 27.5;
  const JUMP_VELOCITY = 11.4;

  // ---------- Estado do Jogo ----------
  const state = {
    mode: 'menu', // menu | playing | paused | gameover
    coat: 'bay',
    score: 0,
    bestScore: parseInt(localStorage.getItem('hipismo3d_best') || '0', 10),
    jumpsCleared: 0,
    perfectJumps: 0,
    combo: 0,
    lives: 3,
    speed: 14.5,       // m/s (~52 km/h base canter/gallop scaled visually)
    targetSpeed: 15.0,
    baseMinSpeed: 11.5,
    baseMaxSpeed: 23.5,
    stamina: 100,
    distance: 0,
    horseX: 0,
    horseVX: 0,
    horseY: 0,
    horseVY: 0,
    isJumping: false,
    jumpDuration: 0,
    jumpBuffer: 0,
    stumbleTimer: 0,
    invulnTimer: 0,
    cameraShake: 0,
    cameraMode: 0, // 0: 3ª Pessoa, 1: Lateral, 2: 1ª Pessoa
    gallopPhase: 0,
    lastHoofIndex: -1,
    muted: false,
    nextObstacleDist: 28,
    nextAppleDist: 18,
    timeOfDay: 0
  };

  const keys = {
    left: false,
    right: false,
    up: false,
    down: false,
    shift: false
  };

  // ---------- Referências DOM ----------
  const container = document.getElementById('game-container');
  const hud = document.getElementById('hud');
  const startOverlay = document.getElementById('start-overlay');
  const pauseOverlay = document.getElementById('pause-overlay');
  const gameoverOverlay = document.getElementById('gameover-overlay');

  const scoreVal = document.getElementById('score-val');
  const bestVal = document.getElementById('best-val');
  const speedVal = document.getElementById('speed-val');
  const jumpsVal = document.getElementById('jumps-val');
  const staminaFill = document.getElementById('stamina-fill');
  const gaitLabel = document.getElementById('gait-label');
  const comboPill = document.getElementById('combo-pill');
  const livesDisplay = document.getElementById('lives-display');
  const feedbackBanner = document.getElementById('feedback-banner');
  const camNameEl = document.getElementById('cam-name');
  const btnMute = document.getElementById('btn-mute');

  const finalScoreEl = document.getElementById('final-score');
  const finalBestEl = document.getElementById('final-best');
  const finalJumpsEl = document.getElementById('final-jumps');
  const finalPerfectsEl = document.getElementById('final-perfects');
  const gameoverTitleEl = document.getElementById('gameover-title');

  let feedbackTimer = null;

  // ---------- Áudio Procedural (Web Audio API) ----------
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.noiseBuffer = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      // Buffer de ruído branco para cascos, terra, vento e aplausos
      const sr = this.ctx.sampleRate;
      const len = sr * 1.5;
      this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    playHoof(intensity = 0.5, pitchOffset = 0) {
      if (state.muted || !this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;

      // Impacto grave na grama/terra
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      const baseFreq = 95 + pitchOffset * 18 + Math.random() * 14;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(34, now + 0.065);
      gain.gain.setValueAtTime(0.14 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);

      // Estalo seco de terra/casco
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 650 + Math.random() * 250;
      filter.Q.value = 1.6;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.08 * intensity, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now, Math.random() * 0.8, 0.06);
    }

    playJump() {
      if (state.muted || !this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      // Impulso forte de decolagem + bufada do cavalo
      this.playHoof(1.0, -0.5);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(420, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.16);
      filter.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      noise.start(now, 0.1, 0.24);
    }

    playLand() {
      if (state.muted || !this.ctx) return;
      this.playHoof(1.15, -0.8);
      setTimeout(() => this.playHoof(0.9, -0.3), 55);
    }

    playPerfect() {
      if (state.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.055);
        gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
        gain.gain.linearRampToValueAtTime(0.09, now + idx * 0.055 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.32);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.055);
        osc.stop(now + idx * 0.055 + 0.34);
      });
    }

    playApple() {
      if (state.muted || !this.ctx) return;
      const now = this.ctx.currentTime;
      [587.33, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        g.gain.setValueAtTime(0.1, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.16);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.18);
      });
    }

    playWoodHit() {
      if (state.muted || !this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      // Estalo de madeira batendo e caindo
      [190, 260, 145].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        osc.frequency.exponentialRampToValueAtTime(75, now + i * 0.07 + 0.12);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 700;
        g.gain.setValueAtTime(0.14 / (i + 1), now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.14);
        osc.connect(f);
        f.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.15);
      });
    }

    playWaterSplash() {
      if (state.muted || !this.ctx || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.45);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      noise.start(now, 0, 0.5);
    }
  }

  const audio = new SoundEngine();

  // ---------- Texturas Procedurais Realistas ----------
  function createTrackTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Grama verde realista nas bordas + pista de areia/terra batida no centro
    ctx.fillStyle = '#3d6b2d';
    ctx.fillRect(0, 0, 512, 512);

    // Variação orgânica de grama
    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const shade = Math.random();
      ctx.fillStyle = shade > 0.65 ? '#4c8037' : shade > 0.3 ? '#325a24' : '#5b8f40';
      ctx.fillRect(x, y, 2, 4 + Math.random() * 6);
    }

    // Faixa central de pista equestre (areia + terra batida suave)
    const grad = ctx.createLinearGradient(56, 0, 456, 0);
    grad.addColorStop(0, 'rgba(138, 108, 72, 0)');
    grad.addColorStop(0.08, 'rgba(166, 134, 92, 0.92)');
    grad.addColorStop(0.5, 'rgba(186, 154, 110, 0.96)');
    grad.addColorStop(0.92, 'rgba(166, 134, 92, 0.92)');
    grad.addColorStop(1, 'rgba(138, 108, 72, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(56, 0, 400, 512);

    // Granulação da areia e marcas sutis de cascos
    for (let i = 0; i < 5500; i++) {
      const x = 80 + Math.random() * 352;
      const y = Math.random() * 512;
      const bright = Math.random() > 0.5;
      ctx.fillStyle = bright ? 'rgba(225, 202, 165, 0.25)' : 'rgba(98, 74, 46, 0.25)';
      ctx.fillRect(x, y, 2 + Math.random() * 2, 2 + Math.random() * 3);
    }

    // Rastos sutis longitudinais de pista gradeada
    ctx.strokeStyle = 'rgba(120, 92, 58, 0.14)';
    ctx.lineWidth = 2;
    for (let x = 104; x <= 408; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 24);
    tex.anisotropy = 8;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMeadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#386829';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 9000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = Math.random();
      ctx.fillStyle = r > 0.7 ? '#4d8237' : r > 0.35 ? '#2f5922' : '#639644';
      ctx.fillRect(x, y, 2 + Math.random() * 2, 5 + Math.random() * 5);
    }

    // Pequenas flores silvestres no campo
    for (let i = 0; i < 120; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,250,210,0.6)' : 'rgba(255,230,130,0.5)';
      ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 24);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createStripedPoleTexture(colorA, colorB) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const stripes = 8;
    const w = canvas.width / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.fillRect(i * w, 0, w, 64);
    }
    // Sutil textura de madeira pintada
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 160; i++) {
      ctx.fillRect(0, Math.random() * 64, 512, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBrickTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#c8c0b4'; // Argamassa
    ctx.fillRect(0, 0, 512, 256);

    const rows = 8;
    const cols = 8;
    const bh = 256 / rows;
    const bw = 512 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (bw / 2);
      for (let c = -1; c <= cols; c++) {
        const tone = 130 + Math.floor(Math.random() * 45);
        const g = 55 + Math.floor(Math.random() * 22);
        const b = 42 + Math.floor(Math.random() * 18);
        ctx.fillStyle = `rgb(${tone}, ${g}, ${b})`;
        ctx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBarkTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#5a3d28';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#422a1a' : '#735036';
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 6, 18 + Math.random() * 36);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createCoatTexture(baseHex, dapple) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const c = new THREE.Color(baseHex);
    const r = Math.round(c.r * 255);
    const g = Math.round(c.g * 255);
    const b = Math.round(c.b * 255);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, 256, 256);

    // Fios sutis de pelagem equina
    for (let i = 0; i < 2200; i++) {
      const delta = (Math.random() - 0.5) * 26;
      ctx.fillStyle = `rgba(${Math.min(255, Math.max(0, r + delta))},${Math.min(255, Math.max(0, g + delta))},${Math.min(255, Math.max(0, b + delta))},0.28)`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1.5, 8);
    }

    if (dapple) {
      // Manchas suaves de tordilho (dapple grey)
      for (let i = 0; i < 45; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const rad = 10 + Math.random() * 18;
        const gr = ctx.createRadialGradient(x, y, 2, x, y, rad);
        gr.addColorStop(0, 'rgba(255,255,255,0.28)');
        gr.addColorStop(0.65, 'rgba(130,138,150,0.22)');
        gr.addColorStop(1, 'rgba(130,138,150,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSkyDome() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Céu realista de tarde ensolarada (golden hour suave)
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#1e5aa8');
    grad.addColorStop(0.32, '#4a90d9');
    grad.addColorStop(0.50, '#a6d2f2');
    grad.addColorStop(0.56, '#f6dfc0');
    grad.addColorStop(0.66, '#d9e3c6');
    grad.addColorStop(1.0, '#466832');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Nuvens suaves espalhadas no céu
    for (let i = 0; i < 28; i++) {
      const cx = Math.random() * 512;
      const cy = 90 + Math.random() * 145;
      const rx = 28 + Math.random() * 55;
      const ry = 8 + Math.random() * 14;
      const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255, 252, 245, 0.58)');
      cg.addColorStop(0.6, 'rgba(255, 248, 238, 0.25)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
    return new THREE.Mesh(new THREE.SphereGeometry(260, 32, 24), mat);
  }

  // ---------- Cena, Câmera e Renderer ----------
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xcde0e8, 0.0072);

  const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.15, 340);
  camera.position.set(0, 3.6, 8.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  // Céu e Sol
  const skyDome = createSkyDome();
  scene.add(skyDome);

  const sunSphere = new THREE.Mesh(
    new THREE.SphereGeometry(9, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff5d6, fog: false })
  );
  sunSphere.position.set(65, 72, -165);
  scene.add(sunSphere);

  // Iluminação realista
  const hemiLight = new THREE.HemisphereLight(0x9bd2ff, 0x4b5e35, 0.78);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.45);
  sunLight.position.set(22, 34, -22);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 110;
  const d = 28;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Luz de preenchimento sutil
  const fillLight = new THREE.DirectionalLight(0xa3c8ff, 0.35);
  fillLight.position.set(-18, 12, 16);
  scene.add(fillLight);

  // ---------- Solo e Pista ----------
  const trackTex = createTrackTexture();
  const trackGeo = new THREE.PlaneGeometry(TRACK_HALF_WIDTH * 2 + 2.4, 280);
  const trackMat = new THREE.MeshStandardMaterial({
    map: trackTex,
    roughness: 0.92,
    metalness: 0.02
  });
  const trackMesh = new THREE.Mesh(trackGeo, trackMat);
  trackMesh.rotation.x = -Math.PI / 2;
  trackMesh.position.set(0, 0.01, -90);
  trackMesh.receiveShadow = true;
  scene.add(trackMesh);

  const meadowTex = createMeadowTexture();
  const meadowGeo = new THREE.PlaneGeometry(320, 320);
  const meadowMat = new THREE.MeshStandardMaterial({
    map: meadowTex,
    roughness: 0.96,
    metalness: 0.0
  });
  const meadowMesh = new THREE.Mesh(meadowGeo, meadowMat);
  meadowMesh.rotation.x = -Math.PI / 2;
  meadowMesh.position.set(0, 0, -90);
  meadowMesh.receiveShadow = true;
  scene.add(meadowMesh);

  // Colinas distantes para horizonte realista
  const hillsGroup = new THREE.Group();
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x3f6b32, roughness: 0.95 });
  const distantHillMat = new THREE.MeshStandardMaterial({ color: 0x527a4d, roughness: 0.98 });
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const dist = 145 + (i % 3) * 28;
    const rad = 28 + (i % 4) * 14;
    const h = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      i % 2 === 0 ? hillMat : distantHillMat
    );
    h.scale.set(1.8, 0.42 + (i % 3) * 0.14, 1.3);
    h.position.set(Math.cos(angle) * dist, -2, Math.sin(angle) * dist - 40);
    hillsGroup.add(h);
  }
  scene.add(hillsGroup);

  // ---------- Materiais compartilhados ----------
  const whiteFenceMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.55 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ map: createBarkTexture(), roughness: 0.9 });
  const brickMat = new THREE.MeshStandardMaterial({ map: createBrickTexture(), roughness: 0.85 });
  const redWhitePoleMat = new THREE.MeshStandardMaterial({
    map: createStripedPoleTexture('#c92a2a', '#f8fafc'),
    roughness: 0.38
  });
  const blueWhitePoleMat = new THREE.MeshStandardMaterial({
    map: createStripedPoleTexture('#1d4ed8', '#f8fafc'),
    roughness: 0.38
  });
  const goldGreenPoleMat = new THREE.MeshStandardMaterial({
    map: createStripedPoleTexture('#15803d', '#eab308'),
    roughness: 0.38
  });
  const foliageMat1 = new THREE.MeshStandardMaterial({ color: 0x2d5e26, roughness: 0.88 });
  const foliageMat2 = new THREE.MeshStandardMaterial({ color: 0x3f7a30, roughness: 0.85 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x1d7fa8,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.88
  });

  // ---------- Cenário Lateral Reciclável (Cercas, Árvores, Arquibancadas, Bandeiras) ----------
  const sceneryChunks = [];
  const flags = [];
  const CHUNK_LEN = 22;
  const CHUNK_COUNT = 12;

  function createTree(scale = 1) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 * scale, 0.3 * scale, 2.8 * scale, 8),
      darkWoodMat
    );
    trunk.position.y = 1.4 * scale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const isPine = Math.random() > 0.5;
    if (isPine) {
      for (let i = 0; i < 3; i++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry((1.8 - i * 0.42) * scale, (2.2 - i * 0.25) * scale, 8),
          i % 2 === 0 ? foliageMat1 : foliageMat2
        );
        cone.position.y = (2.6 + i * 1.15) * scale;
        cone.castShadow = true;
        g.add(cone);
      }
    } else {
      const puffs = [
        [0, 3.6, 0, 1.55],
        [0.85, 3.1, 0.4, 1.1],
        [-0.85, 3.2, -0.35, 1.15],
        [0.2, 4.35, -0.3, 1.05]
      ];
      puffs.forEach(([x, y, z, r], idx) => {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(r * scale, 1),
          idx % 2 === 0 ? foliageMat2 : foliageMat1
        );
        crown.position.set(x * scale, y * scale, z * scale);
        crown.castShadow = true;
        g.add(crown);
      });
    }
    return g;
  }

  function createGrandstand(side) {
    const g = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x7c5434, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.6 });

    // Degraus da arquibancada
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 11.5), wood);
      step.position.set(side * (i * 0.95), 0.35 + i * 0.55, 0);
      step.castShadow = true;
      step.receiveShadow = true;
      g.add(step);
    }

    // Pilares e cobertura
    for (const z of [-5.2, 0, 5.2]) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.8, 8), whiteFenceMat);
      pillar.position.set(side * 3.1, 2.4, z);
      pillar.castShadow = true;
      g.add(pillar);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 12.6), roofMat);
    roof.position.set(side * 1.6, 4.9, 0);
    roof.rotation.z = side * -0.14;
    roof.castShadow = true;
    g.add(roof);

    // Público estilizado colorido
    const shirtColors = [0xe11d48, 0x2563eb, 0xf59e0b, 0x10b981, 0xf8fafc, 0x7c3aed];
    for (let i = 0; i < 16; i++) {
      const row = i % 4;
      const col = Math.floor(i / 4);
      const person = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.18, 0.36, 4, 6),
        new THREE.MeshStandardMaterial({ color: shirtColors[i % shirtColors.length], roughness: 0.7 })
      );
      person.position.set(side * (row * 0.95), 1.0 + row * 0.55, -4.4 + col * 2.8 + (row % 2) * 0.6);
      g.add(person);
    }

    return g;
  }

  function createFlagPole(colorHex) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.07, 4.6, 8),
      whiteFenceMat
    );
    pole.position.y = 2.3;
    pole.castShadow = true;
    g.add(pole);

    const flagGeo = new THREE.PlaneGeometry(1.3, 0.72, 6, 2);
    flagGeo.translate(0.65, 0, 0);
    const flagMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.6,
      side: THREE.DoubleSide
    });
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(0, 4.15, 0);
    flagMesh.userData.phase = Math.random() * Math.PI * 2;
    flags.push(flagMesh);
    g.add(flagMesh);
    return g;
  }

  function createSceneryChunk(index) {
    const chunk = new THREE.Group();

    // Cercas brancas de hipismo dos dois lados
    const railX = TRACK_HALF_WIDTH + 0.65;
    for (const side of [-1, 1]) {
      // 4 postes por bloco
      for (let p = 0; p < 4; p++) {
        const pz = -CHUNK_LEN / 2 + (p + 0.5) * (CHUNK_LEN / 4);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.32, 0.16), whiteFenceMat);
        post.position.set(side * railX, 0.66, pz);
        post.castShadow = true;
        post.receiveShadow = true;
        chunk.add(post);
      }
      // 2 travessas horizontais
      for (const ry of [0.52, 1.08]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, CHUNK_LEN), whiteFenceMat);
        rail.position.set(side * railX, ry, 0);
        rail.castShadow = true;
        chunk.add(rail);
      }

      // Árvores e arbustos ao lado da pista
      for (let t = 0; t < 3; t++) {
        const tree = createTree(0.95 + Math.random() * 0.75);
        const distOut = railX + 4.5 + Math.random() * 24;
        const tz = (Math.random() - 0.5) * CHUNK_LEN;
        tree.position.set(side * distOut, 0, tz);
        chunk.add(tree);
      }
    }

    // Bandeiras equestres periódicas
    if (index % 2 === 0) {
      const fColors = [0xdc2626, 0x2563eb, 0xeab308, 0x16a34a];
      const side = index % 4 === 0 ? -1 : 1;
      const fp = createFlagPole(fColors[index % fColors.length]);
      fp.position.set(side * (railX + 1.4), 0, 0);
      chunk.add(fp);
    }

    // Arquibancada a cada 5 blocos
    if (index % 5 === 2) {
      const side = index % 10 === 2 ? 1 : -1;
      const stand = createGrandstand(side);
      stand.position.set(side * (railX + 4.2), 0, 0);
      chunk.add(stand);
    }

    // Fardos de feno rústicos ocasionais
    if (index % 3 === 1) {
      const hayMat = new THREE.MeshStandardMaterial({ color: 0xd4a94e, roughness: 0.95 });
      const side = index % 2 === 0 ? -1 : 1;
      const hay = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.35, 12), hayMat);
      hay.rotation.z = Math.PI / 2;
      hay.position.set(side * (railX + 2.6), 0.75, 3);
      hay.castShadow = true;
      chunk.add(hay);
    }

    chunk.position.z = 22 - index * CHUNK_LEN;
    scene.add(chunk);
    sceneryChunks.push(chunk);
  }

  for (let i = 0; i < CHUNK_COUNT; i++) {
    createSceneryChunk(i);
  }

  // ---------- Construção do Cavalo 3D Realista + Cavaleiro ----------
  const horseRoot = new THREE.Group();
  scene.add(horseRoot);

  const horseBodyPivot = new THREE.Group();
  horseBodyPivot.position.y = 1.42; // Altura da cernelha/tronco
  horseRoot.add(horseBodyPivot);

  // Materiais do cavalo (atualizáveis ao trocar a pelagem)
  const horseMats = {
    coat: new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.08 }),
    muzzle: new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 }),
    mane: new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0.02 }),
    sock: new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.04 }),
    hoof: new THREE.MeshStandardMaterial({ color: 0x1a1817, roughness: 0.32, metalness: 0.15 }),
    leather: new THREE.MeshStandardMaterial({ color: 0x3b1f0e, roughness: 0.42, metalness: 0.08 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.2, metalness: 0.85 }),
    saddlePad: new THREE.MeshStandardMaterial({ roughness: 0.75 })
  };

  function applyCoat(coatKey) {
    const cfg = COATS[coatKey] || COATS.bay;
    state.coat = coatKey;
    if (horseMats.coat.map) horseMats.coat.map.dispose();
    horseMats.coat.map = createCoatTexture(cfg.body, cfg.dapple);
    horseMats.coat.color.setHex(0xffffff);
    horseMats.coat.needsUpdate = true;

    horseMats.muzzle.color.setHex(cfg.muzzle);
    horseMats.mane.color.setHex(cfg.mane);
    horseMats.sock.color.setHex(cfg.socks);
    horseMats.saddlePad.color.setHex(cfg.saddlePad);
  }

  applyCoat('bay');

  // --- Tronco esculpido (peito, barril, garupa) ---
  const barrel = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.05, 10, 16), horseMats.coat);
  barrel.rotation.x = Math.PI / 2;
  barrel.scale.set(0.92, 1.0, 1.04);
  barrel.castShadow = true;
  barrel.receiveShadow = true;
  horseBodyPivot.add(barrel);

  // Peito musculoso
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), horseMats.coat);
  chest.position.set(0, -0.02, -0.58);
  chest.scale.set(0.92, 1.02, 0.96);
  chest.castShadow = true;
  horseBodyPivot.add(chest);

  // Cernelha (withers)
  const withers = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), horseMats.coat);
  withers.position.set(0, 0.25, -0.45);
  withers.scale.set(0.75, 0.85, 1.15);
  withers.castShadow = true;
  horseBodyPivot.add(withers);

  // Garupa (hindquarters / croup)
  const croup = new THREE.Mesh(new THREE.SphereGeometry(0.43, 14, 14), horseMats.coat);
  croup.position.set(0, 0.05, 0.6);
  croup.scale.set(0.94, 1.02, 1.05);
  croup.castShadow = true;
  horseBodyPivot.add(croup);

  // --- Pescoço e Cabeça articulados ---
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.18, -0.62);
  horseBodyPivot.add(neckPivot);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, 0.95, 12), horseMats.coat);
  neckMesh.position.set(0, 0.40, -0.22);
  neckMesh.rotation.x = 0.52;
  neckMesh.scale.set(0.84, 1, 1.08);
  neckMesh.castShadow = true;
  neckPivot.add(neckMesh);

  // Crina em camadas ao longo do pescoço
  const maneSegments = [];
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 6), horseMats.mane);
    tuft.position.set(0.04, 0.14 + t * 0.68, 0.06 - t * 0.34);
    tuft.rotation.set(0.45, 0, -0.22);
    tuft.castShadow = true;
    neckPivot.add(tuft);
    maneSegments.push(tuft);
  }

  // Cabeça
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.84, -0.42);
  neckPivot.add(headPivot);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 12), horseMats.coat);
  cranium.scale.set(0.85, 0.92, 1.12);
  cranium.castShadow = true;
  headPivot.add(cranium);

  // Focinho alongado
  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.155, 0.48, 10), horseMats.coat);
  snout.position.set(0, -0.15, -0.24);
  snout.rotation.x = Math.PI / 2 - 0.56;
  snout.scale.set(0.9, 1, 0.95);
  snout.castShadow = true;
  headPivot.add(snout);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), horseMats.muzzle);
  muzzle.position.set(0, -0.28, -0.44);
  muzzle.scale.set(0.95, 0.85, 1.05);
  headPivot.add(muzzle);

  // Estrela branca na testa
  const blaze = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.24, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.7 })
  );
  blaze.position.set(0, -0.02, -0.19);
  blaze.rotation.x = -0.52;
  headPivot.add(blaze);

  // Olhos expressivos e orelhas atentas
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x110e0c, roughness: 0.1, metalness: 0.2 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(side * 0.135, 0.02, -0.12);
    headPivot.add(eye);

    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.21, 6), horseMats.coat);
    ear.position.set(side * 0.1, 0.22, 0.02);
    ear.rotation.set(0.24, 0, side * -0.18);
    ear.castShadow = true;
    headPivot.add(ear);
  }

  // Cabeçada / Freio (Bridle)
  const noseband = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 14), horseMats.leather);
  noseband.position.set(0, -0.21, -0.34);
  noseband.rotation.x = 0.95;
  headPivot.add(noseband);

  const browband = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.014, 6, 14), horseMats.leather);
  browband.position.set(0, 0.08, -0.05);
  browband.rotation.x = 0.45;
  headPivot.add(browband);

  // --- Cauda fluida articulada ---
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.22, 0.96);
  horseBodyPivot.add(tailPivot);

  const tailTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.44, 6, 8), horseMats.mane);
  tailTop.position.set(0, -0.22, 0.14);
  tailTop.rotation.x = 0.55;
  tailTop.castShadow = true;
  tailPivot.add(tailTop);

  const tailLowerPivot = new THREE.Group();
  tailLowerPivot.position.set(0, -0.42, 0.28);
  tailPivot.add(tailLowerPivot);

  const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.65, 8), horseMats.mane);
  tailTip.position.set(0, -0.28, 0.08);
  tailTip.rotation.x = Math.PI + 0.18;
  tailTip.castShadow = true;
  tailLowerPivot.add(tailTip);

  // --- 4 Pernas com 3 articulações realistas ---
  function createHorseLeg(isFront, side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.25, -0.14, isFront ? -0.58 : 0.60);
    horseBodyPivot.add(hip);

    const upperLen = isFront ? 0.56 : 0.60;
    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(isFront ? 0.105 : 0.135, upperLen * 0.72, 6, 10),
      horseMats.coat
    );
    upper.position.y = -upperLen * 0.5;
    upper.castShadow = true;
    hip.add(upper);

    // Joelho / Jarrete
    const knee = new THREE.Group();
    knee.position.y = -upperLen;
    hip.add(knee);

    const jointBall = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 8), horseMats.coat);
    knee.add(jointBall);

    const lowerLen = 0.56;
    const cannon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.048, lowerLen, 8),
      horseMats.sock
    );
    cannon.position.y = -lowerLen * 0.5;
    cannon.castShadow = true;
    knee.add(cannon);

    // Boleto e Casco
    const ankle = new THREE.Group();
    ankle.position.y = -lowerLen;
    knee.add(ankle);

    const pastern = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.06, 0.13, 8), horseMats.sock);
    pastern.position.set(0, -0.05, -0.02);
    pastern.rotation.x = 0.22;
    ankle.add(pastern);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.082, 0.11, 10), horseMats.hoof);
    hoof.position.set(0, -0.13, -0.03);
    hoof.castShadow = true;
    ankle.add(hoof);

    return { hip, knee, ankle, isFront, side };
  }

  const legs = {
    FL: createHorseLeg(true, -1),
    FR: createHorseLeg(true, 1),
    HL: createHorseLeg(false, -1),
    HR: createHorseLeg(false, 1)
  };

  // --- Sela e Cavaleiro (Jockey de Hipismo) ---
  const saddlePad = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.09, 0.86), horseMats.saddlePad);
  saddlePad.position.set(0, 0.38, -0.04);
  saddlePad.castShadow = true;
  horseBodyPivot.add(saddlePad);

  const saddleSeat = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 6, 10), horseMats.leather);
  saddleSeat.rotation.x = Math.PI / 2;
  saddleSeat.scale.set(1.25, 1.0, 0.55);
  saddleSeat.position.set(0, 0.44, -0.04);
  saddleSeat.castShadow = true;
  horseBodyPivot.add(saddleSeat);

  // Cavaleiro articulado (inclina para frente no salto!)
  const riderPivot = new THREE.Group();
  riderPivot.position.set(0, 0.48, -0.02);
  horseBodyPivot.add(riderPivot);

  const jacketMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 }); // Paletó azul-marinho clássico
  const breechesMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xe8be9e, roughness: 0.65 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.25, metalness: 0.2 });

  const riderTorso = new THREE.Group();
  riderPivot.add(riderTorso);

  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 6, 10), jacketMat);
  torsoMesh.position.set(0, 0.42, 0);
  torsoMesh.scale.set(1.08, 1.0, 0.78);
  torsoMesh.castShadow = true;
  riderTorso.add(torsoMesh);

  // Gola branca de hipismo
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.09, 8), breechesMat);
  collar.position.set(0, 0.69, -0.02);
  riderTorso.add(collar);

  // Cabeça + Capacete
  const riderHead = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), skinMat);
  riderHead.position.set(0, 0.84, -0.02);
  riderHead.castShadow = true;
  riderTorso.add(riderHead);

  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.64),
    helmetMat
  );
  helmet.position.set(0, 0.86, -0.01);
  helmet.rotation.x = -0.15;
  helmet.castShadow = true;
  riderTorso.add(helmet);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.022, 0.12), helmetMat);
  visor.position.set(0, 0.87, -0.16);
  visor.rotation.x = 0.2;
  riderTorso.add(visor);

  // Braços segurando as rédeas e pernas nas botas
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.44, 4, 8), jacketMat);
    arm.position.set(side * 0.22, 0.48, -0.18);
    arm.rotation.set(0.85, 0, side * -0.18);
    arm.castShadow = true;
    riderTorso.add(arm);

    // Coxa
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 4, 8), breechesMat);
    thigh.position.set(side * 0.33, 0.02, -0.08);
    thigh.rotation.set(0.75, 0, side * 0.22);
    thigh.castShadow = true;
    riderPivot.add(thigh);

    // Bota longa de couro
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.052, 0.42, 8), horseMats.leather);
    boot.position.set(side * 0.39, -0.25, -0.08);
    boot.rotation.x = -0.22;
    boot.castShadow = true;
    riderPivot.add(boot);

    // Estribo
    const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 10), horseMats.metal);
    stirrup.position.set(side * 0.39, -0.46, -0.06);
    riderPivot.add(stirrup);
  }

  // ---------- Sistema de Obstáculos Realistas ----------
  const obstacles = [];
  const fallingPoles = [];
  const apples = [];

  function createFlowerBox(width) {
    const boxGroup = new THREE.Group();
    const planter = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.34, 0.42),
      whiteFenceMat
    );
    planter.position.y = 0.17;
    planter.castShadow = true;
    planter.receiveShadow = true;
    boxGroup.add(planter);

    const bush = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.1, 0.22, 0.32),
      foliageMat2
    );
    bush.position.y = 0.38;
    boxGroup.add(bush);

    const flowerColors = [0xf43f5e, 0xfacc15, 0xfb923c, 0xf8fafc, 0xc084fc];
    const count = Math.max(4, Math.floor(width * 2.5));
    for (let i = 0; i < count; i++) {
      const f = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 6, 6),
        new THREE.MeshStandardMaterial({ color: flowerColors[i % flowerColors.length], roughness: 0.7 })
      );
      f.position.set(-width / 2 + 0.25 + (i / (count - 1)) * (width - 0.5), 0.50, (Math.random() - 0.5) * 0.18);
      boxGroup.add(f);
    }
    return boxGroup;
  }

  function createJumpStandard(height) {
    const std = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, height, 0.18), whiteFenceMat);
    post.position.y = height / 2;
    post.castShadow = true;
    std.add(post);

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.9), whiteFenceMat);
    foot.position.y = 0.07;
    foot.castShadow = true;
    std.add(foot);

    // Asa lateral decorativa de hipismo
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.65, height * 0.65, 0.09), whiteFenceMat);
    wing.position.set(0.36, height * 0.42, 0);
    wing.castShadow = true;
    std.add(wing);
    return std;
  }

  function createTakeoffGuide(width) {
    // Linha discreta de referência no chão (sweet spot de salto)
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.24), mat);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(0, 0.03, 3.0);
    return strip;
  }

  function spawnObstacle(zPos) {
    // Escolhe o tipo de obstáculo conforme o progresso
    const types = ['vertical', 'oxer', 'brick', 'log', 'water'];
    const poolSize = state.jumpsCleared < 2 ? 3 : types.length;
    const type = types[Math.floor(Math.random() * poolSize)];

    const group = new THREE.Group();

    // Alguns obstáculos cobrem a pista toda; outros cobrem parte (permitindo escolher linha ou pular)
    const fullWidth = Math.random() > 0.32 || type === 'water';
    const width = fullWidth ? TRACK_HALF_WIDTH * 1.82 : 4.2 + Math.random() * 1.4;
    const offsetX = fullWidth ? 0 : (Math.random() - 0.5) * (TRACK_HALF_WIDTH * 1.75 - width);

    let height = 1.12;
    let depth = 0.7;
    let knockablePoles = [];
    let isWater = false;

    if (type === 'vertical') {
      height = 1.1 + Math.min(0.35, state.jumpsCleared * 0.015);
      const poleMat = Math.random() > 0.5 ? redWhitePoleMat : blueWhitePoleMat;

      for (const side of [-1, 1]) {
        const st = createJumpStandard(height + 0.55);
        st.position.set(side * (width / 2 + 0.14), 0, 0);
        if (side === -1) st.scale.x = -1;
        group.add(st);
      }

      // 2 barras horizontais derrubáveis
      [height * 0.52, height].forEach((py) => {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, width, 12), poleMat);
        pole.rotation.z = Math.PI / 2;
        pole.position.y = py;
        pole.castShadow = true;
        group.add(pole);
        knockablePoles.push(pole);
      });

      group.add(createFlowerBox(width * 0.85));
    } else if (type === 'oxer') {
      // Oxer duplo: mais largo e desafiador
      height = 1.18 + Math.min(0.32, state.jumpsCleared * 0.014);
      depth = 1.55;
      const poleMat = goldGreenPoleMat;

      for (const rz of [-0.62, 0.62]) {
        for (const side of [-1, 1]) {
          const st = createJumpStandard(height + 0.55);
          st.position.set(side * (width / 2 + 0.14), 0, rz);
          if (side === -1) st.scale.x = -1;
          group.add(st);
        }
        const barH = rz > 0 ? height * 0.88 : height;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, width, 12), poleMat);
        pole.rotation.z = Math.PI / 2;
        pole.position.set(0, barH, rz);
        pole.castShadow = true;
        group.add(pole);
        knockablePoles.push(pole);
      }
      const fb = createFlowerBox(width * 0.82);
      fb.position.z = 0.62;
      group.add(fb);
    } else if (type === 'brick') {
      // Muro clássico de tijolos de hipismo
      height = 1.08 + Math.min(0.3, state.jumpsCleared * 0.012);
      depth = 0.82;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.52), brickMat);
      wall.position.y = height / 2;
      wall.castShadow = true;
      wall.receiveShadow = true;
      group.add(wall);

      // Topo removível de tijolos brancos
      const cap = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.14, 0.58), whiteFenceMat);
      cap.position.y = height + 0.06;
      cap.castShadow = true;
      group.add(cap);
      knockablePoles.push(cap);

      // Pilastras nas extremidades
      for (const side of [-1, 1]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, height + 0.42, 0.65), brickMat);
        pillar.position.set(side * (width / 2 + 0.25), (height + 0.42) / 2, 0);
        pillar.castShadow = true;
        group.add(pillar);
      }
    } else if (type === 'log') {
      // Obstáculo Cross-Country: Tronco rústico + Sebe verde
      height = 1.15;
      depth = 1.05;
      const logMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, width, 14), darkWoodMat);
      logMesh.rotation.z = Math.PI / 2;
      logMesh.position.set(0, 0.45, 0.15);
      logMesh.castShadow = true;
      logMesh.receiveShadow = true;
      group.add(logMesh);

      const hedge = new THREE.Mesh(new THREE.BoxGeometry(width - 0.15, 0.72, 0.52), foliageMat1);
      hedge.position.set(0, 0.78, -0.15);
      hedge.castShadow = true;
      group.add(hedge);

      // Bandeirinhas vermelho/branco de Cross-Country
      for (const side of [-1, 1]) {
        const flagPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.85, 6), whiteFenceMat);
        flagPost.position.set(side * (width / 2 + 0.2), 0.92, 0);
        group.add(flagPost);

        const marker = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.22, 0.04),
          new THREE.MeshStandardMaterial({ color: side === 1 ? 0xdc2626 : 0xf8fafc })
        );
        marker.position.set(side * (width / 2 + 0.36), 1.65, 0);
        group.add(marker);
      }
    } else if (type === 'water') {
      // Fosso d'água (precisa pular por cima sem pisar na água!)
      isWater = true;
      height = 0.55;
      depth = 3.1;
      const border = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.12, depth + 0.3), whiteFenceMat);
      border.position.y = 0.04;
      border.receiveShadow = true;
      group.add(border);

      const water = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.11;
      group.add(water);

      // Pequena sebe na entrada do fosso
      const brush = new THREE.Mesh(new THREE.BoxGeometry(width, 0.46, 0.35), foliageMat2);
      brush.position.set(0, 0.23, depth / 2 + 0.15);
      brush.castShadow = true;
      group.add(brush);
    }

    group.add(createTakeoffGuide(width));
    group.position.set(offsetX, 0, zPos);
    scene.add(group);

    obstacles.push({
      mesh: group,
      type,
      x: offsetX,
      width,
      height,
      depth,
      isWater,
      knockablePoles,
      cleared: false,
      hit: false,
      takeoffQuality: null // avaliado no momento do salto
    });
  }

  // ---------- Maçãs Colecionáveis (Estamina + Pontos) ----------
  const appleMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.25, metalness: 0.1 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });

  function spawnApple(zPos) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), appleMat);
    body.scale.set(1, 0.92, 1);
    body.castShadow = true;
    g.add(body);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.16, 6), darkWoodMat);
    stem.position.y = 0.27;
    g.add(stem);

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), leafMat);
    leaf.scale.set(1.5, 0.4, 0.8);
    leaf.position.set(0.08, 0.29, 0);
    leaf.rotation.z = 0.4;
    g.add(leaf);

    // Anel luminoso sutil no chão
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.44, 18),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.78;
    g.add(ring);

    const x = (Math.random() - 0.5) * (PLAYER_MAX_X * 1.7);
    g.position.set(x, 0.85, zPos);
    scene.add(g);
    apples.push({ mesh: g, x, collected: false, phase: Math.random() * Math.PI * 2 });
  }

  // ---------- Partículas de Poeira, Terra e Água ----------
  const particles = [];
  const dirtGeo = new THREE.DodecahedronGeometry(0.09, 0);
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0x8b6b46, roughness: 0.95 });
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xd8c3a2, transparent: true, opacity: 0.45 });
  const splashMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.78 });

  function emitParticles(x, y, z, count = 6, kind = 'dirt') {
    for (let i = 0; i < count; i++) {
      const isDust = kind === 'dust' || (kind === 'dirt' && i % 2 === 0);
      const mat = kind === 'water' ? splashMat : (isDust ? dustMat : dirtMat);
      const m = new THREE.Mesh(dirtGeo, mat);
      const s = kind === 'dust' ? 1.4 + Math.random() * 1.2 : 0.6 + Math.random() * 0.9;
      m.scale.setScalar(s);
      m.position.set(
        x + (Math.random() - 0.5) * 0.65,
        Math.max(0.06, y + Math.random() * 0.22),
        z + (Math.random() - 0.5) * 0.65
      );
      scene.add(m);
      particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * (kind === 'water' ? 5.2 : 2.6),
        vy: (kind === 'water' ? 3.5 : 1.5) + Math.random() * 3.0,
        vz: state.speed * 0.38 + Math.random() * 3.0,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        gravity: isDust ? 1.5 : 14.0
      });
    }
  }

  // ---------- Feedback visual no HUD ----------
  function showFeedback(text, styleClass = 'good') {
    feedbackBanner.textContent = text;
    feedbackBanner.className = `feedback-banner show ${styleClass}`;
    clearTimeout(feedbackTimer);
    feedbackTimer = setTimeout(() => {
      feedbackBanner.classList.remove('show');
    }, 1050);
  }

  function updateLivesHUD() {
    const spans = livesDisplay.querySelectorAll('.horseshoe');
    spans.forEach((sp, i) => {
      sp.classList.toggle('lost', i >= state.lives);
    });
  }

  function updateHUD() {
    scoreVal.textContent = Math.floor(state.score).toLocaleString('pt-BR');
    bestVal.textContent = `Recorde: ${state.bestScore.toLocaleString('pt-BR')}`;
    speedVal.textContent = Math.round(state.speed * 2.55);
    jumpsVal.textContent = state.jumpsCleared;
    staminaFill.style.width = `${Math.max(0, Math.min(100, state.stamina))}%`;

    if (state.speed > 20.5) {
      gaitLabel.textContent = 'Galope Máximo';
      gaitLabel.style.color = '#fde047';
    } else if (state.speed > 15.2) {
      gaitLabel.textContent = 'Galope';
      gaitLabel.style.color = '#86efac';
    } else {
      gaitLabel.textContent = 'Trote Controlado';
      gaitLabel.style.color = '#93c5fd';
    }

    if (state.combo >= 2) {
      comboPill.textContent = `COMBO x${Math.min(5, 1 + Math.floor(state.combo / 2))}`;
      comboPill.classList.remove('hidden');
    } else {
      comboPill.classList.add('hidden');
    }
  }

  // ---------- Mecânica de Salto ----------
  function triggerJump() {
    if (state.mode !== 'playing') return;
    audio.init();
    if (!state.isJumping && state.horseY <= 0.02) {
      executeJump();
    } else {
      // Input buffer de 160ms para resposta ágil ao pousar
      state.jumpBuffer = 0.16;
    }
  }

  function executeJump() {
    state.isJumping = true;
    // Pequeno bônus de altura se estiver em bom galope
    const speedBonus = Math.max(0, (state.speed - 14) * 0.12);
    state.horseVY = JUMP_VELOCITY + speedBonus;
    state.jumpDuration = 0;
    state.stamina = Math.max(0, state.stamina - 6);
    audio.playJump();
    emitParticles(state.horseX, 0.1, 0.55, 10, 'dirt');

    // Avalia se pulou na zona ideal antes do obstáculo mais próximo
    for (const obs of obstacles) {
      if (obs.cleared || obs.hit) continue;
      const distAhead = -obs.mesh.position.z; // positivo quando o obstáculo está à frente (-Z)
      if (distAhead > 0.5 && distAhead < 7.2) {
        const halfW = obs.width / 2 + 0.5;
        if (Math.abs(state.horseX - obs.x) <= halfW) {
          const idealDist = obs.isWater ? 3.2 : 2.95 + (state.speed - 15) * 0.12;
          const err = Math.abs(distAhead - idealDist);
          if (err < 1.15) {
            obs.takeoffQuality = 'perfect';
          } else if (err < 2.2) {
            obs.takeoffQuality = 'good';
          }
          break;
        }
      }
    }
  }

  // ---------- Animação Realista do Cavalo (Galope 4 tempos + Arco de Salto) ----------
  function animateHorse(dt, time) {
    if (state.mode === 'menu') {
      // Animação idle elegante na tela inicial (respiração + mexer orelhas/cauda)
      horseBodyPivot.position.y = 1.42 + Math.sin(time * 2.2) * 0.025;
      horseBodyPivot.rotation.set(0, 0, 0);
      neckPivot.rotation.x = Math.sin(time * 1.4) * 0.07;
      headPivot.rotation.x = Math.sin(time * 1.4 + 0.6) * 0.05;
      tailPivot.rotation.z = Math.sin(time * 2.5) * 0.14;
      tailPivot.rotation.x = 0.05;
      riderTorso.rotation.x = 0.14;

      // Pernas paradas firmes
      Object.values(legs).forEach((l) => {
        l.hip.rotation.x = 0;
        l.knee.rotation.x = 0;
        l.ankle.rotation.x = 0;
      });
      return;
    }

    const speedRatio = Math.max(0.6, state.speed / 15.5);

    if (!state.isJumping) {
      // Avança a fase do galope proporcional à velocidade
      const prevPhase = state.gallopPhase;
      state.gallopPhase = (state.gallopPhase + dt * (6.8 + state.speed * 0.34)) % (Math.PI * 2);

      // Sons de casco sincronizados nos 4 tempos do galope
      const beat = Math.floor((state.gallopPhase / (Math.PI * 2)) * 4);
      if (beat !== state.lastHoofIndex && state.mode === 'playing') {
        state.lastHoofIndex = beat;
        audio.playHoof(0.45 + speedRatio * 0.25, beat * 0.35 - 0.5);
        emitParticles(state.horseX + (beat % 2 === 0 ? -0.25 : 0.25), 0.04, 0.35, 2, 'dirt');
      }

      const p = state.gallopPhase;

      // Balanço vertical e inclinação natural do galope
      horseBodyPivot.position.y = 1.42 + Math.sin(p) * 0.11;
      horseBodyPivot.rotation.x = Math.cos(p) * 0.085;
      // Inclinação suave nas curvas laterais (banking)
      horseBodyPivot.rotation.z = THREE.MathUtils.lerp(horseBodyPivot.rotation.z, -state.horseVX * 0.032, dt * 10);

      // Cabeça e pescoço acompanham o ritmo do galope
      neckPivot.rotation.x = 0.08 + Math.sin(p - 0.6) * 0.16;
      headPivot.rotation.x = -0.06 + Math.sin(p - 1.1) * 0.11;

      // Cavaleiro acompanha o balanço na sela
      riderTorso.rotation.x = 0.26 + Math.sin(p - 0.4) * 0.07;
      riderPivot.position.y = 0.48 + Math.max(0, Math.sin(p)) * 0.05;

      // Cauda esvoaçando com a velocidade
      tailPivot.rotation.x = 0.38 + speedRatio * 0.22 + Math.sin(p * 2) * 0.12;
      tailPivot.rotation.z = Math.sin(p) * 0.12;
      tailLowerPivot.rotation.x = 0.25 + Math.sin(p * 2 - 0.8) * 0.16;

      // Crina ondulando
      maneSegments.forEach((m, i) => {
        m.rotation.z = -0.22 + Math.sin(time * 12 + i * 0.8) * 0.1;
      });

      // Galope assimétrico em 4 tempos (defasagem realista entre as 4 patas)
      const legConfigs = [
        { leg: legs.HL, offset: 0.0, amp: 0.72 },
        { leg: legs.HR, offset: 0.75, amp: 0.72 },
        { leg: legs.FL, offset: 2.35, amp: 0.82 },
        { leg: legs.FR, offset: 3.15, amp: 0.82 }
      ];

      for (const cfg of legConfigs) {
        const lp = p + cfg.offset;
        const swing = Math.sin(lp);
        const lift = Math.max(0, Math.cos(lp)); // dobra o joelho quando a perna recolhe

        cfg.leg.hip.rotation.x = swing * cfg.amp;
        if (cfg.leg.isFront) {
          cfg.leg.knee.rotation.x = -lift * 1.18 - Math.max(0, swing) * 0.22;
          cfg.leg.ankle.rotation.x = lift * 0.4;
        } else {
          cfg.leg.knee.rotation.x = -0.25 - lift * 0.75;
          cfg.leg.ankle.rotation.x = lift * 0.55;
        }
      }
    } else {
      // Pose realista de SALTO (Decolagem -> Bascule no ápice -> Aterrissagem)
      state.jumpDuration += dt;
      // Normaliza a velocidade vertical em [-1, 1]
      const vyNorm = THREE.MathUtils.clamp(state.horseVY / JUMP_VELOCITY, -1, 1);

      // Pitch do corpo: sobe o peito na decolagem, nivela no ápice, inclina para frente no pouso
      const targetPitch = vyNorm * 0.42;
      horseBodyPivot.rotation.x = THREE.MathUtils.lerp(horseBodyPivot.rotation.x, targetPitch, dt * 11);
      horseBodyPivot.rotation.z = THREE.MathUtils.lerp(horseBodyPivot.rotation.z, -state.horseVX * 0.025, dt * 8);
      horseBodyPivot.position.y = 1.42;

      // Pescoço se estica para frente (bascule) durante o salto
      neckPivot.rotation.x = THREE.MathUtils.lerp(neckPivot.rotation.x, 0.36 - vyNorm * 0.14, dt * 10);
      headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, -0.18, dt * 10);

      // Cavaleiro entra em posição de salto (two-point / suspensão)
      riderTorso.rotation.x = THREE.MathUtils.lerp(riderTorso.rotation.x, 0.68, dt * 12);
      riderPivot.position.y = THREE.MathUtils.lerp(riderPivot.position.y, 0.58, dt * 12);

      // Cauda estendida para trás
      tailPivot.rotation.x = THREE.MathUtils.lerp(tailPivot.rotation.x, 0.85, dt * 8);
      tailLowerPivot.rotation.x = 0.2;

      // Pernas dianteiras: encolhem firme no joelho durante subida/ápice e esticam para pousar
      const frontTuck = vyNorm > -0.25 ? 1.0 : THREE.MathUtils.clamp((vyNorm + 0.8) / 0.55, 0, 1);
      for (const fl of [legs.FL, legs.FR]) {
        const targetHip = frontTuck * 0.95 + (1 - frontTuck) * 0.65;
        const targetKnee = frontTuck * -1.78 + (1 - frontTuck) * -0.18;
        fl.hip.rotation.x = THREE.MathUtils.lerp(fl.hip.rotation.x, targetHip, dt * 14);
        fl.knee.rotation.x = THREE.MathUtils.lerp(fl.knee.rotation.x, targetKnee, dt * 14);
        fl.ankle.rotation.x = THREE.MathUtils.lerp(fl.ankle.rotation.x, frontTuck * 0.5, dt * 14);
      }

      // Pernas traseiras: esticam no impulso da decolagem e recolhem sobre a barra
      const hindStretch = THREE.MathUtils.clamp(vyNorm, 0, 1);
      const hindTuck = 1 - hindStretch;
      for (const hl of [legs.HL, legs.HR]) {
        const targetHip = -0.92 * hindStretch + 0.58 * hindTuck;
        const targetKnee = -0.15 * hindStretch - 1.25 * hindTuck;
        hl.hip.rotation.x = THREE.MathUtils.lerp(hl.hip.rotation.x, targetHip, dt * 12);
        hl.knee.rotation.x = THREE.MathUtils.lerp(hl.knee.rotation.x, targetKnee, dt * 12);
        hl.ankle.rotation.x = 0.25;
      }
    }

    // Efeito de tropeço se bateu numa barra
    if (state.stumbleTimer > 0) {
      state.stumbleTimer -= dt;
      horseBodyPivot.rotation.x -= Math.sin(state.stumbleTimer * 24) * 0.12;
      horseBodyPivot.rotation.z += Math.sin(state.stumbleTimer * 20) * 0.08;
    }

    horseRoot.position.set(state.horseX, state.horseY, 0);
  }

  // ---------- Física de Barras Derrubadas ----------
  function knockObstaclePoles(obs) {
    obs.knockablePoles.forEach((pole, idx) => {
      // Move a barra para a cena global para tombar livremente
      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      pole.getWorldPosition(worldPos);
      pole.getWorldQuaternion(worldQuat);
      obs.mesh.remove(pole);
      scene.add(pole);
      pole.position.copy(worldPos);
      pole.quaternion.copy(worldQuat);

      fallingPoles.push({
        mesh: pole,
        vx: (Math.random() - 0.5) * 3.5,
        vy: 3.4 + idx * 1.1,
        vz: -state.speed * 0.45 - Math.random() * 2,
        rx: (Math.random() - 0.5) * 8,
        ry: (Math.random() - 0.5) * 6,
        rz: (Math.random() - 0.5) * 5,
        life: 3.2
      });
    });
    obs.knockablePoles = [];
  }

  // ---------- Registro de Falta / Colisão ----------
  function registerFault(obs, reason) {
    obs.hit = true;
    state.combo = 0;
    state.lives -= 1;
    state.stumbleTimer = 0.48;
    state.invulnTimer = 0.7;
    state.cameraShake = 0.35;
    state.speed = Math.max(state.baseMinSpeed, state.speed * 0.72);

    if (obs.isWater) {
      audio.playWaterSplash();
      emitParticles(state.horseX, 0.2, 0, 22, 'water');
    } else {
      audio.playWoodHit();
      knockObstaclePoles(obs);
      emitParticles(state.horseX, 0.5, -0.4, 14, 'dirt');
    }

    updateLivesHUD();
    showFeedback(reason, 'fault');

    if (state.lives <= 0) {
      endGame(reason);
    }
  }

  function endGame(reason) {
    state.mode = 'gameover';
    const finalPts = Math.floor(state.score);
    if (finalPts > state.bestScore) {
      state.bestScore = finalPts;
      localStorage.setItem('hipismo3d_best', String(state.bestScore));
    }

    gameoverTitleEl.textContent = reason === 'PISOU NA ÁGUA!'
      ? 'O Cavalo Caiu no Fosso d\'Água!'
      : '3 Faltas na Prova de Salto!';
    finalScoreEl.textContent = finalPts.toLocaleString('pt-BR');
    finalBestEl.textContent = state.bestScore.toLocaleString('pt-BR');
    finalJumpsEl.textContent = state.jumpsCleared;
    finalPerfectsEl.textContent = state.perfectJumps;

    hud.classList.add('hidden');
    gameoverOverlay.classList.remove('hidden');
  }

  // ---------- Reset e Início da Prova ----------
  function clearDynamicObjects() {
    obstacles.forEach((o) => scene.remove(o.mesh));
    obstacles.length = 0;

    fallingPoles.forEach((p) => scene.remove(p.mesh));
    fallingPoles.length = 0;

    apples.forEach((a) => scene.remove(a.mesh));
    apples.length = 0;

    particles.forEach((p) => scene.remove(p.mesh));
    particles.length = 0;
  }

  function startGame() {
    audio.init();
    clearDynamicObjects();

    state.mode = 'playing';
    state.score = 0;
    state.jumpsCleared = 0;
    state.perfectJumps = 0;
    state.combo = 0;
    state.lives = 3;
    state.speed = 15.2;
    state.targetSpeed = 15.2;
    state.stamina = 100;
    state.distance = 0;
    state.horseX = 0;
    state.horseVX = 0;
    state.horseY = 0;
    state.horseVY = 0;
    state.isJumping = false;
    state.jumpBuffer = 0;
    state.stumbleTimer = 0;
    state.invulnTimer = 0;
    state.cameraShake = 0;
    state.nextObstacleDist = 30;
    state.nextAppleDist = 18;

    // Pré-gera os primeiros obstáculos na pista
    let z = -34;
    for (let i = 0; i < 4; i++) {
      spawnObstacle(z);
      z -= 28 + Math.random() * 8;
    }
    spawnApple(-20);

    updateLivesHUD();
    updateHUD();
    riderPivot.visible = state.cameraMode !== 2;

    startOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    gameoverOverlay.classList.add('hidden');
    hud.classList.remove('hidden');
    showFeedback('VALENDO! BOA PROVA!', 'good');
  }

  // ---------- Atualização da Câmera ----------
  const camTargetPos = new THREE.Vector3();
  const camLookAt = new THREE.Vector3();
  const CAM_NAMES = ['3ª Pessoa', 'Lateral', '1ª Pessoa'];

  function updateCamera(dt, time) {
    if (state.mode === 'menu') {
      // Órbita cinematográfica ao redor do cavalo no menu
      const angle = time * 0.34;
      camera.position.set(Math.sin(angle) * 5.2, 2.35 + Math.sin(time * 0.6) * 0.15, Math.cos(angle) * 5.2);
      camera.lookAt(0, 1.48, -0.2);
      return;
    }

    const shake = state.cameraShake > 0 ? (Math.random() - 0.5) * state.cameraShake : 0;
    if (state.cameraShake > 0) state.cameraShake = Math.max(0, state.cameraShake - dt * 1.4);

    if (state.cameraMode === 0) {
      // 3ª Pessoa dinâmica (puxa levemente para trás em alta velocidade)
      const speedPull = (state.speed - 14) * 0.14;
      camTargetPos.set(
        state.horseX * 0.68 + shake,
        3.25 + state.horseY * 0.45 + shake * 0.5,
        6.6 + speedPull
      );
      camLookAt.set(state.horseX * 0.55, 1.55 + state.horseY * 0.55, -8.0);
      camera.position.lerp(camTargetPos, Math.min(1, dt * 7.5));
      camera.lookAt(camLookAt);
    } else if (state.cameraMode === 1) {
      // Câmera Lateral Cinematográfica (estilo transmissão de hipismo)
      camTargetPos.set(
        state.horseX + 8.6 + shake,
        2.7 + state.horseY * 0.35,
        2.6
      );
      camLookAt.set(state.horseX, 1.45 + state.horseY * 0.55, -2.5);
      camera.position.lerp(camTargetPos, Math.min(1, dt * 6.5));
      camera.lookAt(camLookAt);
    } else {
      // 1ª Pessoa do Cavaleiro (visão sobre as orelhas do cavalo!)
      const bob = state.isJumping ? 0 : Math.sin(state.gallopPhase) * 0.08;
      camTargetPos.set(
        state.horseX + shake * 0.25,
        2.68 + state.horseY + bob,
        -0.18
      );
      camera.position.copy(camTargetPos);
      camLookAt.set(state.horseX * 0.92, 1.85 + state.horseY * 0.75 + horseBodyPivot.rotation.x * 2.2, -16);
      camera.lookAt(camLookAt);
    }
  }

  // ---------- Loop Principal de Simulação ----------
  const clock = new THREE.Clock();

  function updateGame(dt) {
    // Controle de ritmo / velocidade (W acelera, S freia)
    const difficultyBoost = Math.min(4.2, state.jumpsCleared * 0.14);
    const cruiseSpeed = 15.2 + difficultyBoost;

    if ((keys.up || keys.shift) && state.stamina > 4) {
      state.targetSpeed = state.baseMaxSpeed + difficultyBoost * 0.6;
      state.stamina = Math.max(0, state.stamina - dt * 18);
    } else if (keys.down) {
      state.targetSpeed = state.baseMinSpeed;
      state.stamina = Math.min(100, state.stamina + dt * 16);
    } else {
      state.targetSpeed = cruiseSpeed;
      state.stamina = Math.min(100, state.stamina + dt * 7.5);
    }

    state.speed = THREE.MathUtils.lerp(state.speed, state.targetSpeed, dt * 3.2);

    // Controle lateral suave
    let steer = 0;
    if (keys.left) steer -= 1;
    if (keys.right) steer += 1;
    const lateralSpeed = state.isJumping ? 4.2 : 8.5;
    state.horseVX = THREE.MathUtils.lerp(state.horseVX, steer * lateralSpeed, dt * 10);
    state.horseX = THREE.MathUtils.clamp(state.horseX + state.horseVX * dt, -PLAYER_MAX_X, PLAYER_MAX_X);

    // Física vertical do salto
    if (state.jumpBuffer > 0) state.jumpBuffer -= dt;
    if (state.invulnTimer > 0) state.invulnTimer -= dt;

    if (state.isJumping) {
      state.horseY += state.horseVY * dt;
      state.horseVY -= GRAVITY * dt;
      if (state.horseY <= 0) {
        state.horseY = 0;
        state.horseVY = 0;
        state.isJumping = false;
        audio.playLand();
        emitParticles(state.horseX, 0.08, -0.45, 11, 'dirt');

        if (state.jumpBuffer > 0) {
          state.jumpBuffer = 0;
          executeJump();
        }
      }
    }

    // Avanço do mundo
    const moveZ = state.speed * dt;
    state.distance += moveZ;
    state.score += moveZ * (1 + Math.min(4, Math.floor(state.combo / 2)) * 0.35);

    // Rolagem das texturas do chão
    trackTex.offset.y += (moveZ / 280) * 24;
    meadowTex.offset.y += (moveZ / 320) * 24;

    // Reciclagem dos blocos de cenário lateral
    for (const chunk of sceneryChunks) {
      chunk.position.z += moveZ;
      if (chunk.position.z > 28) {
        chunk.position.z -= CHUNK_COUNT * CHUNK_LEN;
      }
    }

    // Spawn de novos obstáculos mantendo distância justa
    let furthestObsZ = 0;
    for (const obs of obstacles) {
      if (obs.mesh.position.z < furthestObsZ) furthestObsZ = obs.mesh.position.z;
    }
    if (furthestObsZ > -115) {
      const gap = Math.max(21, 31 - state.jumpsCleared * 0.25) + Math.random() * 10;
      spawnObstacle(furthestObsZ - gap);
    }

    // Spawn periódico de maçãs
    state.nextAppleDist -= moveZ;
    if (state.nextAppleDist <= 0) {
      spawnApple(-105 - Math.random() * 20);
      state.nextAppleDist = 28 + Math.random() * 22;
    }

    // Atualização e colisão dos obstáculos
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      obs.mesh.position.z += moveZ;
      const z = obs.mesh.position.z;

      const halfW = obs.width / 2 + 0.35;
      const inLateralBounds = Math.abs(state.horseX - obs.x) < halfW;
      const halfDepth = obs.depth / 2 + 0.45;

      if (!obs.hit && !obs.cleared && inLateralBounds) {
        if (Math.abs(z) < halfDepth) {
          if (obs.isWater) {
            // No fosso d'água, não pode tocar o chão dentro da zona da água
            if (state.horseY < 0.28 && state.invulnTimer <= 0) {
              registerFault(obs, 'PISOU NA ÁGUA!');
            }
          } else {
            // Obstáculo sólido/barras: verifica altura das patas do cavalo
            const clearance = obs.height - 0.18;
            if (state.horseY < clearance && state.invulnTimer <= 0) {
              registerFault(obs, obs.type === 'brick' ? 'BATEU NO MURO!' : 'DERRUBOU A BARRA!');
            }
          }
        }
      }

      // Passou pelo obstáculo sem falta!
      if (!obs.cleared && !obs.hit && z > halfDepth + 0.45) {
        obs.cleared = true;
        if (inLateralBounds) {
          state.jumpsCleared += 1;
          state.combo += 1;
          const mult = Math.min(5, 1 + Math.floor(state.combo / 2));

          if (obs.takeoffQuality === 'perfect') {
            state.perfectJumps += 1;
            const pts = 150 * mult;
            state.score += pts;
            state.stamina = Math.min(100, state.stamina + 12);
            audio.playPerfect();
            showFeedback(`SALTO PERFEITO! +${pts}`, 'perfect');
          } else {
            const pts = 80 * mult;
            state.score += pts;
            showFeedback(`OBSTÁCULO SUPERADO! +${pts}`, 'good');
          }
        }
      }

      if (z > 22) {
        scene.remove(obs.mesh);
        obstacles.splice(i, 1);
      }
    }

    // Maçãs colecionáveis
    for (let i = apples.length - 1; i >= 0; i--) {
      const ap = apples[i];
      ap.mesh.position.z += moveZ;
      ap.mesh.rotation.y += dt * 2.4;
      ap.mesh.position.y = 0.88 + Math.sin(ap.phase + state.distance * 0.25) * 0.14;

      if (!ap.collected && Math.abs(ap.mesh.position.z) < 1.25 && Math.abs(ap.x - state.horseX) < 1.15 && state.horseY < 1.7) {
        ap.collected = true;
        state.stamina = Math.min(100, state.stamina + 28);
        state.score += 60;
        audio.playApple();
        showFeedback('🍎 +ESTAMINA +60', 'good');
        scene.remove(ap.mesh);
        apples.splice(i, 1);
        continue;
      }

      if (ap.mesh.position.z > 16) {
        scene.remove(ap.mesh);
        apples.splice(i, 1);
      }
    }

    // Física das barras derrubadas
    for (let i = fallingPoles.length - 1; i >= 0; i--) {
      const fp = fallingPoles[i];
      fp.life -= dt;
      fp.vy -= 22 * dt;
      fp.mesh.position.x += fp.vx * dt;
      fp.mesh.position.y += fp.vy * dt;
      fp.mesh.position.z += (fp.vz + state.speed) * dt;
      fp.mesh.rotation.x += fp.rx * dt;
      fp.mesh.rotation.y += fp.ry * dt;
      fp.mesh.rotation.z += fp.rz * dt;

      if (fp.mesh.position.y < 0.08) {
        fp.mesh.position.y = 0.08;
        fp.vy *= -0.35;
        fp.vx *= 0.7;
      }

      if (fp.life <= 0) {
        scene.remove(fp.mesh);
        fallingPoles.splice(i, 1);
      }
    }

    // Partículas de terra/poeira/água
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy -= p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      if (p.mesh.position.y < 0.03) {
        p.mesh.position.y = 0.03;
        p.vy *= -0.2;
      }
      const scaleFade = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.setScalar(scaleFade);

      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    // Mantém a luz de sombra acompanhando o cavalo
    sunLight.position.set(state.horseX + 22, 34, -22);
    sunLight.target.position.set(state.horseX, 0, -6);

    updateHUD();
  }

  function animateFlags(time) {
    for (const fl of flags) {
      const pos = fl.geometry.attributes.position;
      const ph = fl.userData.phase;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const wave = Math.sin(time * 5.2 + x * 3.5 + ph) * 0.11 * x;
        pos.setZ(i, wave);
      }
      pos.needsUpdate = true;
    }
  }

  function tick() {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    animateFlags(elapsed);

    if (state.mode === 'playing') {
      updateGame(dt);
    }

    if (state.mode !== 'paused') {
      animateHorse(dt, elapsed);
      updateCamera(dt, elapsed);
    }

    renderer.render(scene, camera);
  }

  // ---------- Controles & Eventos ----------
  function cycleCamera() {
    state.cameraMode = (state.cameraMode + 1) % 3;
    camNameEl.textContent = CAM_NAMES[state.cameraMode];
    riderPivot.visible = state.cameraMode !== 2;
  }

  function togglePause() {
    if (state.mode === 'playing') {
      state.mode = 'paused';
      pauseOverlay.classList.remove('hidden');
    } else if (state.mode === 'paused') {
      state.mode = 'playing';
      pauseOverlay.classList.add('hidden');
      clock.getDelta();
    }
  }

  function toggleMute() {
    state.muted = !state.muted;
    btnMute.textContent = state.muted ? '🔇' : '🔊';
  }

  window.addEventListener('keydown', (e) => {
    const code = e.code;
    if (code === 'Space') {
      e.preventDefault();
      if (state.mode === 'playing') triggerJump();
      else if (state.mode === 'menu' || state.mode === 'gameover') startGame();
    } else if (code === 'ArrowLeft' || code === 'KeyA') {
      keys.left = true;
    } else if (code === 'ArrowRight' || code === 'KeyD') {
      keys.right = true;
    } else if (code === 'ArrowUp' || code === 'KeyW') {
      keys.up = true;
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      keys.down = true;
    } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
      keys.shift = true;
    } else if (code === 'KeyC') {
      cycleCamera();
    } else if (code === 'KeyP' || code === 'Escape') {
      togglePause();
    } else if (code === 'KeyM') {
      toggleMute();
    }
  });

  window.addEventListener('keyup', (e) => {
    const code = e.code;
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
    else if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
    else if (code === 'ArrowUp' || code === 'KeyW') keys.up = false;
    else if (code === 'ArrowDown' || code === 'KeyS') keys.down = false;
    else if (code === 'ShiftLeft' || code === 'ShiftRight') keys.shift = false;
  });

  // Clique na cena para pular
  container.addEventListener('pointerdown', () => {
    if (state.mode === 'playing') triggerJump();
  });

  // Seletor de pelagem
  document.querySelectorAll('.coat-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.coat-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyCoat(btn.dataset.coat);
    });
  });

  // Botões da interface
  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-restart').addEventListener('click', startGame);
  document.getElementById('btn-restart-pause').addEventListener('click', startGame);
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  document.getElementById('btn-menu').addEventListener('click', () => {
    gameoverOverlay.classList.add('hidden');
    startOverlay.classList.remove('hidden');
    clearDynamicObjects();
    state.mode = 'menu';
    state.horseX = 0;
    state.horseY = 0;
    horseRoot.position.set(0, 0, 0);
    riderPivot.visible = true;
  });

  document.getElementById('btn-camera').addEventListener('click', (e) => {
    e.stopPropagation();
    cycleCamera();
  });
  btnMute.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMute();
  });
  document.getElementById('btn-pause').addEventListener('click', (e) => {
    e.stopPropagation();
    togglePause();
  });

  // Controles touch (mobile)
  const bindTouch = (id, onStart, onEnd) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); onStart(); });
    el.addEventListener('pointerup', (e) => { e.stopPropagation(); if (onEnd) onEnd(); });
    el.addEventListener('pointerleave', () => { if (onEnd) onEnd(); });
  };
  bindTouch('touch-left', () => { keys.left = true; }, () => { keys.left = false; });
  bindTouch('touch-right', () => { keys.right = true; }, () => { keys.right = false; });
  bindTouch('touch-jump', () => triggerJump());

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Inicia renderização
  bestVal.textContent = `Recorde: ${state.bestScore.toLocaleString('pt-BR')}`;
  tick();
})();
