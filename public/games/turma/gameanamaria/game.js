/**
 * ROBLOX OBBY 3D - GAME ENGINE (VERSÃO OTIMIZADA COM HITBOXES CORRIGIDAS)
 * Hitboxes calibradas com precisão para o boneco, lava, plataformas móveis,
 * hélices giratórias (OBB) e visualizador de hitboxes em tempo real (Tecla H).
 */

// ==============================================================================
// 1. SISTEMA DE ÁUDIO SINTETIZADO (WEB AUDIO API - 100% NATIVO)
// ==============================================================================
class RobloxAudioEngine {
  constructor() {
    this.ctx = null;
    this.volume = 0.8;
    this.soundEnabled = true;
    this.musicEnabled = false;
    this.musicInterval = null;
  }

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
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
  }

  // O lendário som "OOF!" do Roblox (curva clássica de 235Hz para 130Hz com formante vocal)
  playOof() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(235, t);
    osc.frequency.exponentialRampToValueAtTime(130, t + 0.18);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, t);
    filter.Q.setValueAtTime(3.0, t);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(this.volume * 0.9, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.23);
  }

  // Som clássico de pulo do Roblox ("boing" rápido de mola)
  playJump() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(450, t + 0.12);

    gain.gain.setValueAtTime(this.volume * 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.14);
  }

  // Som de passo
  playStep() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, t);
    gain.gain.setValueAtTime(this.volume * 0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.05);
  }

  // Som de sino de Checkpoint
  playCheckpoint() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const t = this.ctx.currentTime + (idx * 0.06);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(this.volume * 0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  // Fanfarra de vitória
  playVictory() {
    if (!this.soundEnabled) return;
    this.init();
    if (!this.ctx) return;

    const notes = [440, 554.37, 659.25, 880, 783.99, 880];
    notes.forEach((freq, idx) => {
      const t = this.ctx.currentTime + (idx * 0.12);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(this.volume * 0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  // Trilha sonora procedural 8-bit
  toggleMusic() {
    this.musicEnabled = !this.musicEnabled;
    if (this.musicEnabled) {
      this.init();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
    return this.musicEnabled;
  }

  startMusicLoop() {
    if (this.musicInterval) clearInterval(this.musicInterval);
    const chords = [
      [261.63, 329.63, 392.00],
      [220.00, 261.63, 329.63],
      [174.61, 220.00, 261.63],
      [196.00, 246.94, 293.66]
    ];
    let step = 0;

    this.musicInterval = setInterval(() => {
      if (!this.musicEnabled || !this.ctx) return;
      const chord = chords[Math.floor(step / 4) % chords.length];
      const note = chord[step % chord.length];
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, t);
      gain.gain.setValueAtTime(this.volume * 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);

      step++;
    }, 280);
  }

  stopMusicLoop() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

// ==============================================================================
// 2. TEXTURAS PROCEDURAIS ROBLOX (CARA DO NOOB & STUDS)
// ==============================================================================
function createRobloxFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FED800';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.ellipse(82, 95, 14, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(174, 95, 14, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(80, 88, 4, 0, Math.PI * 2);
  ctx.arc(172, 88, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 130, 48, 0.25 * Math.PI, 0.75 * Math.PI, false);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

function createRobloxStudsTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 64, 64);

  ctx.fillStyle = '#E8E8E8';
  ctx.beginPath();
  ctx.arc(32, 32, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#BDBDBD';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// ==============================================================================
// 3. CLASSE DO PERSONAGEM (AVATAR 3D COM HITBOX PRECISA)
// ==============================================================================
class RobloxCharacter {
  constructor(scene, audio) {
    this.scene = scene;
    this.audio = audio;

    // Dimensões do Avatar estilo R6
    // Altura visual total: ~3.2 studs (Pés em y=0, topo da cabeça em y=3.2)
    this.position = new THREE.Vector3(0, 5, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.isGrounded = false;
    this.gravity = 34.0;
    this.jumpForce = 15.5;
    this.speed = 13.0;
    this.rotation = 0;

    // Parâmetros de Hitbox Calibrados:
    // Meia-largura X: 0.45 (largura total 0.9)
    // Meia-profundidade Z: 0.35 (profundidade total 0.7)
    // Altura total Y: 3.0 (dos pés à cabeça)
    this.halfWidth = 0.45;
    this.halfDepth = 0.35;
    this.height = 3.0;

    // Estado de vida
    this.isDead = false;
    this.inAntigravity = false;
    this.speedBoost = 1.0;

    // Coiote time e Jump Buffer (tornam os pulos fluidos e justos como no Roblox oficial)
    this.coyoteTime = 0.0;
    this.jumpBuffer = 0.0;

    // Membros para animação
    this.walkPhase = 0;
    this.isMoving = false;
    this.detachedLimbs = [];

    this.group = new THREE.Group();
    this.createModel();
    this.scene.add(this.group);
  }

  createModel() {
    const matHead = new THREE.MeshStandardMaterial({ color: 0xFED800, roughness: 0.35 });
    const faceTex = createRobloxFaceTexture();
    const matFace = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35 });
    const matTorso = new THREE.MeshStandardMaterial({ color: 0x0D69AC, roughness: 0.4 });
    const matLimbsYellow = new THREE.MeshStandardMaterial({ color: 0xFED800, roughness: 0.4 });
    const matLegsGreen = new THREE.MeshStandardMaterial({ color: 0x27C93F, roughness: 0.4 });

    // 1. Torso
    const torsoGeo = new THREE.BoxGeometry(1.6, 1.6, 0.8);
    this.torso = new THREE.Mesh(torsoGeo, matTorso);
    this.torso.castShadow = true;
    this.torso.position.y = 1.6;
    this.group.add(this.torso);

    // 2. Cabeça
    const headMats = [matHead, matHead, matHead, matHead, matFace, matHead];
    const headGeo = new THREE.BoxGeometry(1.0, 1.0, 1.0);
    this.head = new THREE.Mesh(headGeo, headMats);
    this.head.castShadow = true;
    this.head.position.set(0, 1.35, 0);
    this.torso.add(this.head);

    // 3. Braço Esquerdo
    this.leftArmPivot = new THREE.Group();
    this.leftArmPivot.position.set(1.15, 0.7, 0);
    const armGeo = new THREE.BoxGeometry(0.7, 1.5, 0.7);
    this.leftArm = new THREE.Mesh(armGeo, matLimbsYellow);
    this.leftArm.castShadow = true;
    this.leftArm.position.y = -0.7;
    this.leftArmPivot.add(this.leftArm);
    this.torso.add(this.leftArmPivot);

    // 4. Braço Direito
    this.rightArmPivot = new THREE.Group();
    this.rightArmPivot.position.set(-1.15, 0.7, 0);
    this.rightArm = new THREE.Mesh(armGeo, matLimbsYellow);
    this.rightArm.castShadow = true;
    this.rightArm.position.y = -0.7;
    this.rightArmPivot.add(this.rightArm);
    this.torso.add(this.rightArmPivot);

    // 5. Perna Esquerda
    this.leftLegPivot = new THREE.Group();
    this.leftLegPivot.position.set(0.42, -0.8, 0);
    const legGeo = new THREE.BoxGeometry(0.76, 1.6, 0.76);
    this.leftLeg = new THREE.Mesh(legGeo, matLegsGreen);
    this.leftLeg.castShadow = true;
    this.leftLeg.position.y = -0.8;
    this.leftLegPivot.add(this.leftLeg);
    this.torso.add(this.leftLegPivot);

    // 6. Perna Direita
    this.rightLegPivot = new THREE.Group();
    this.rightLegPivot.position.set(-0.42, -0.8, 0);
    this.rightLeg = new THREE.Mesh(legGeo, matLegsGreen);
    this.rightLeg.castShadow = true;
    this.rightLeg.position.y = -0.8;
    this.rightLegPivot.add(this.rightLeg);
    this.torso.add(this.rightLegPivot);
  }

  // Hitbox de movimento e colisão com paredes/chão
  getBounds() {
    return new THREE.Box3(
      new THREE.Vector3(this.position.x - this.halfWidth, this.position.y, this.position.z - this.halfDepth),
      new THREE.Vector3(this.position.x + this.halfWidth, this.position.y + this.height, this.position.z + this.halfDepth)
    );
  }

  // Hitbox de perigo (lava e kill bricks):
  // Levemente recuada para dentro (0.07 nas laterais e 0.1 no pé/topo) para evitar mortes fantasmas no ar!
  getHazardBounds() {
    return new THREE.Box3(
      new THREE.Vector3(this.position.x - (this.halfWidth - 0.08), this.position.y + 0.12, this.position.z - (this.halfDepth - 0.08)),
      new THREE.Vector3(this.position.x + (this.halfWidth - 0.08), this.position.y + (this.height - 0.15), this.position.z + (this.halfDepth - 0.08))
    );
  }

  animateLimbs(delta) {
    if (this.isDead) return;

    if (!this.isGrounded) {
      this.leftArmPivot.rotation.x = -1.4;
      this.rightArmPivot.rotation.x = -1.4;
      this.leftLegPivot.rotation.x = 0.35;
      this.rightLegPivot.rotation.x = -0.35;
      return;
    }

    if (this.isMoving) {
      this.walkPhase += delta * 12.0;
      const swing = Math.sin(this.walkPhase) * 0.85;

      this.leftLegPivot.rotation.x = swing;
      this.rightLegPivot.rotation.x = -swing;
      this.leftArmPivot.rotation.x = -swing * 0.9;
      this.rightArmPivot.rotation.x = swing * 0.9;

      if (Math.abs(Math.sin(this.walkPhase)) > 0.95) {
        if (!this.stepSoundCooldown) {
          this.audio.playStep();
          this.stepSoundCooldown = true;
          setTimeout(() => { this.stepSoundCooldown = false; }, 220);
        }
      }
    } else {
      this.walkPhase = 0;
      this.leftLegPivot.rotation.x *= 0.8;
      this.rightLegPivot.rotation.x *= 0.8;
      this.leftArmPivot.rotation.x *= 0.8;
      this.rightArmPivot.rotation.x *= 0.8;
    }
  }

  die(cause) {
    if (this.isDead) return;
    this.isDead = true;
    this.audio.playOof();
    this.group.visible = false;

    const pieces = [
      { geo: new THREE.BoxGeometry(1.0, 1.0, 1.0), col: 0xFED800, pos: new THREE.Vector3(0, 2.9, 0) },
      { geo: new THREE.BoxGeometry(1.6, 1.6, 0.8), col: 0x0D69AC, pos: new THREE.Vector3(0, 1.6, 0) },
      { geo: new THREE.BoxGeometry(0.7, 1.5, 0.7), col: 0xFED800, pos: new THREE.Vector3(1.15, 1.6, 0) },
      { geo: new THREE.BoxGeometry(0.7, 1.5, 0.7), col: 0xFED800, pos: new THREE.Vector3(-1.15, 1.6, 0) },
      { geo: new THREE.BoxGeometry(0.76, 1.6, 0.76), col: 0x27C93F, pos: new THREE.Vector3(0.42, 0.8, 0) },
      { geo: new THREE.BoxGeometry(0.76, 1.6, 0.76), col: 0x27C93F, pos: new THREE.Vector3(-0.42, 0.8, 0) }
    ];

    this.detachedLimbs = [];
    pieces.forEach(p => {
      const mat = new THREE.MeshStandardMaterial({ color: p.col, roughness: 0.4 });
      const mesh = new THREE.Mesh(p.geo, mat);
      mesh.castShadow = true;
      mesh.position.copy(this.position).add(p.pos);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        Math.random() * 8 + 6,
        (Math.random() - 0.5) * 12
      );
      const rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15
      );

      this.scene.add(mesh);
      this.detachedLimbs.push({ mesh, vel, rotVel });
    });
  }

  updateLimbPhysics(delta) {
    if (!this.isDead || this.detachedLimbs.length === 0) return;
    this.detachedLimbs.forEach(item => {
      item.vel.y -= 25.0 * delta;
      item.mesh.position.addScaledVector(item.vel, delta);
      item.mesh.rotation.x += item.rotVel.x * delta;
      item.mesh.rotation.y += item.rotVel.y * delta;
      item.mesh.rotation.z += item.rotVel.z * delta;
    });
  }

  cleanupLimbs() {
    this.detachedLimbs.forEach(item => {
      this.scene.remove(item.mesh);
      if (item.mesh.geometry) item.mesh.geometry.dispose();
      if (item.mesh.material) item.mesh.material.dispose();
    });
    this.detachedLimbs = [];
  }

  respawn(spawnPos) {
    this.cleanupLimbs();
    this.position.copy(spawnPos);
    this.velocity.set(0, 0, 0);
    this.isDead = false;
    this.group.visible = true;
    this.group.position.copy(this.position);
    this.leftArmPivot.rotation.set(0, 0, 0);
    this.rightArmPivot.rotation.set(0, 0, 0);
    this.leftLegPivot.rotation.set(0, 0, 0);
    this.rightLegPivot.rotation.set(0, 0, 0);
  }
}

// ==============================================================================
// 4. CLASSE PRINCIPAL DO JOGO COM HITBOXES PRECISAS
// ==============================================================================
class RobloxObbyGame {
  constructor() {
    this.canvas = document.getElementById('roblox-canvas');
    this.audio = new RobloxAudioEngine();

    // SISTEMA DE CHECKPOINTS DESATIVADO CONFORME PEDIDO
    this.checkpointsEnabled = false;

    // Estatísticas
    this.currentStage = 1;
    this.totalStages = 8;
    this.deathsCount = 0;
    this.gameTimer = 0;
    this.timerInterval = null;
    this.playerName = 'Ana Maria';

    // Coleções de objetos do mundo
    this.platforms = [];
    this.hazardBlocks = [];
    this.spinnerHazards = [];
    this.fadingPlatforms = [];
    this.antigravityZones = [];
    this.checkpointPads = [];
    this.movingPlatforms = [];
    this.trophyMesh = null;

    // Visualizador de Hitboxes 3D (Tecla H)
    this.showHitboxes = false;
    this.hitboxHelpersGroup = new THREE.Group();

    // Spawns
    this.stageSpawns = {
      1: new THREE.Vector3(0, 4, 0),
      2: new THREE.Vector3(0, 4, -48),
      3: new THREE.Vector3(0, 4, -98),
      4: new THREE.Vector3(0, 4, -150),
      5: new THREE.Vector3(0, 4, -206),
      6: new THREE.Vector3(0, 4, -266),
      7: new THREE.Vector3(0, 4, -330),
      8: new THREE.Vector3(0, 4, -400)
    };

    // Câmera Orbital
    this.cameraDistance = 12.0;
    this.cameraYaw = 0.0;
    this.cameraPitch = 0.35;
    this.isDraggingMouse = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.cameraSensitivity = 1.0;

    // Controles
    this.keys = { forward: false, backward: false, left: false, right: false, jump: false };
    this.touchStickVector = { x: 0, y: 0 };

    this.initThree();
    this.initAudioAndUI();
    this.buildObbyWorld();
    this.bindEvents();
    this.startTimer();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    setTimeout(() => {
      this.showToast('✅ Hitboxes Corrigidas! Pressione "H" ou clique em 🔲 para visualizar as caixas 3D!');
    }, 1000);
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x76B5FF);
    this.scene.fog = new THREE.FogExp2(0x76B5FF, 0.0035);

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.65);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    sunLight.position.set(40, 80, 50);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    const d = 150;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    this.scene.add(sunLight);

    this.createRobloxClouds();

    this.scene.add(this.hitboxHelpersGroup);

    this.player = new RobloxCharacter(this.scene, this.audio);
    this.player.respawn(this.stageSpawns[1]);
  }

  createRobloxClouds() {
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: 0.75 });
    for (let i = 0; i < 25; i++) {
      const cloudGroup = new THREE.Group();
      const numBlocks = Math.floor(Math.random() * 4) + 3;
      for (let b = 0; b < numBlocks; b++) {
        const sx = Math.random() * 20 + 15;
        const sy = Math.random() * 6 + 4;
        const sz = Math.random() * 20 + 15;
        const block = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), cloudMat);
        block.position.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 4, (Math.random() - 0.5) * 20);
        cloudGroup.add(block);
      }
      cloudGroup.position.set((Math.random() - 0.5) * 600, Math.random() * 40 + 70, (Math.random() - 0.5) * 600 - 150);
      this.scene.add(cloudGroup);
    }
  }

  // ==============================================================================
  // 5. CONSTRUÇÃO DO MUNDO DO OBBY COM HITBOXES CALIBRADAS
  // ==============================================================================
  buildObbyWorld() {
    // Helper para criar blocos com bounds perfeitamente alinhados
    const addBlock = (w, h, d, x, y, z, color, isLava = false, isAntigrav = false) => {
      const mat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: isLava ? 0.1 : 0.4,
        metalness: isLava ? 0.8 : 0.1,
        emissive: isLava ? new THREE.Color(color) : new THREE.Color(0x000000),
        emissiveIntensity: isLava ? 0.8 : 0
      });

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = !isLava;
      mesh.receiveShadow = true;
      this.scene.add(mesh);

      const halfW = w / 2;
      const halfH = h / 2;
      const halfD = d / 2;

      // Hitbox exata AABB calculada a partir dos parâmetros
      const bounds = new THREE.Box3(
        new THREE.Vector3(x - halfW, y - halfH, z - halfD),
        new THREE.Vector3(x + halfW, y + halfH, z + halfD)
      );

      const obj = { mesh, bounds, isLava, isAntigrav, width: w, height: h, depth: d };

      if (isLava) {
        // Hitbox de perigo ligeiramente recuada (0.08) para evitar mortes injustas nas quinas
        obj.hazardBounds = new THREE.Box3(
          new THREE.Vector3(x - halfW + 0.08, y - halfH, z - halfD + 0.08),
          new THREE.Vector3(x + halfW - 0.08, y + halfH - 0.04, z + halfD - 0.08)
        );
        this.hazardBlocks.push(obj);
      } else {
        this.platforms.push(obj);
      }
      return obj;
    };

    const addCheckpointPad = (stageNum, x, y, z) => {
      const padGeo = new THREE.BoxGeometry(8, 0.6, 8);
      const color = this.checkpointsEnabled ? 0x00E676 : 0xFF334B;
      const padMat = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.3,
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.4
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(x, y, z);
      pad.receiveShadow = true;
      this.scene.add(pad);

      const bounds = new THREE.Box3(
        new THREE.Vector3(x - 4, y - 0.3, z - 4),
        new THREE.Vector3(x + 4, y + 0.3, z + 4)
      );

      const obj = { mesh: pad, mat: padMat, stage: stageNum, bounds, activated: false };
      this.platforms.push({ mesh: pad, bounds: obj.bounds, isLava: false });
      this.checkpointPads.push(obj);
      return obj;
    };

    // --------------------------------------------------------------------------
    // FASE 1: ILHA DO SPAWN & BLOCOS COLORIDOS
    // --------------------------------------------------------------------------
    addBlock(16, 2, 16, 0, 1, 0, 0x333333);
    addBlock(14, 0.4, 14, 0, 2.2, 0, 0xEEEEEE);
    addBlock(6, 0.5, 6, 0, 2.3, 0, 0x00A2FF);

    const rainbowColors = [0xFF2A2A, 0xFF7F00, 0xFFD700, 0x00E676, 0x00A2FF, 0x8A2BE2, 0xFF007F];
    rainbowColors.forEach((col, idx) => {
      const zPos = -10 - (idx * 5.2);
      const xOffset = Math.sin(idx * 1.5) * 2.5;
      addBlock(3.5, 1, 3.5, xOffset, 2.5 + (idx * 0.2), zPos, col);
    });

    // --------------------------------------------------------------------------
    // FASE 2: LAVA NEON VERMELHA COM HITBOX CORRIGIDA
    // A passarela cinza tem topo em y = 2.75. A lava é uma faixa no chão com topo em 2.90.
    // --------------------------------------------------------------------------
    addCheckpointPad(2, 0, 2.5, -48);
    // Passarela cinza
    addBlock(10, 1.5, 36, 0, 2.0, -70, 0x444444);

    // Tiras de lava neon precisas sobre o piso
    for (let i = 0; i < 6; i++) {
      const lavaZ = -55 - (i * 5.0);
      // Largura 9.6, altura 0.25 (senta perfeitamente no piso), profundidade 1.1
      addBlock(9.6, 0.25, 1.1, 0, 2.85, lavaZ, 0xFF1744, true);
    }

    // --------------------------------------------------------------------------
    // FASE 3: HÉLICES GIRATÓRIAS COM DETECÇÃO OBB EXATA
    // --------------------------------------------------------------------------
    addCheckpointPad(3, 0, 2.5, -98);

    for (let i = 0; i < 3; i++) {
      const islandZ = -110 - (i * 12.0);
      addBlock(7.5, 1.2, 7.5, 0, 2.5, islandZ, 0x2C3E50);

      // Barra giratória
      const armLength = 6.2;
      const armThickness = 0.5;
      const armHeight = 0.5;
      const armGeo = new THREE.BoxGeometry(armLength, armHeight, armThickness);
      const armMat = new THREE.MeshStandardMaterial({
        color: 0xFF0033,
        emissive: 0xFF0033,
        emissiveIntensity: 0.95
      });
      const spinnerArm = new THREE.Mesh(armGeo, armMat);
      spinnerArm.position.set(0, 3.55, islandZ);
      this.scene.add(spinnerArm);

      // Armazena dados matemáticos para colisão OBB precisa
      this.spinnerHazards.push({
        mesh: spinnerArm,
        speed: 1.6 * (i % 2 === 0 ? 1 : -1),
        center: new THREE.Vector3(0, 3.55, islandZ),
        halfLength: armLength / 2,
        halfHeight: armHeight / 2,
        halfThickness: armThickness / 2
      });
    }

    // --------------------------------------------------------------------------
    // FASE 4: BLOCOS QUE DESAPARECEM COM HITBOX DINÂMICA
    // --------------------------------------------------------------------------
    addCheckpointPad(4, 0, 2.5, -150);

    for (let i = 0; i < 6; i++) {
      const fadeZ = -160 - (i * 6.8);
      const fadeX = (i % 2 === 0 ? -2.0 : 2.0);

      const fadeMat = new THREE.MeshStandardMaterial({
        color: 0x9B59B6,
        roughness: 0.3,
        transparent: true,
        opacity: 1.0
      });
      const fadeMesh = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.8, 4.4), fadeMat);
      fadeMesh.position.set(fadeX, 2.5, fadeZ);
      fadeMesh.castShadow = true;
      this.scene.add(fadeMesh);

      const bounds = new THREE.Box3(
        new THREE.Vector3(fadeX - 2.1, 2.1, fadeZ - 2.2),
        new THREE.Vector3(fadeX + 2.1, 2.9, fadeZ + 2.2)
      );

      this.fadingPlatforms.push({
        mesh: fadeMesh,
        mat: fadeMat,
        bounds,
        isStepped: false,
        fadeProgress: 0,
        isSolid: true,
        initialY: 2.5,
        respawnTimer: 0
      });
    }

    // --------------------------------------------------------------------------
    // FASE 5: ZONA ANTIGRAVIDADE
    // --------------------------------------------------------------------------
    addCheckpointPad(5, 0, 2.5, -206);

    const zoneMat = new THREE.MeshBasicMaterial({ color: 0x00F0FF, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    const zoneMesh = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 25, 16), zoneMat);
    zoneMesh.position.set(0, 14, -236);
    this.scene.add(zoneMesh);

    this.antigravityZones.push({
      bounds: new THREE.Box3(new THREE.Vector3(-14, 0, -260), new THREE.Vector3(14, 30, -212))
    });

    for (let i = 0; i < 5; i++) {
      const astZ = -216 - (i * 8.5);
      const astY = 5.0 + (i * 2.2);
      const astX = Math.sin(i * 2) * 4.5;
      addBlock(4.2, 1.0, 4.2, astX, astY, astZ, 0x00E5FF);
    }

    // --------------------------------------------------------------------------
    // FASE 6: SALTO DE VELOCIDADE
    // --------------------------------------------------------------------------
    addCheckpointPad(6, 0, 16.5, -266);

    for (let i = 0; i < 4; i++) {
      const boostZ = -278 - (i * 12.0);
      const posY = 16.5 - (i * 0.8);
      addBlock(5.2, 1.0, 6.2, 0, posY, boostZ, 0x111111);

      const boostMat = new THREE.MeshStandardMaterial({ color: 0xFFFF00, emissive: 0xFFCC00, emissiveIntensity: 0.8 });
      const booster = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 4.2), boostMat);
      booster.position.set(0, posY + 0.6, boostZ);
      this.scene.add(booster);
    }

    // --------------------------------------------------------------------------
    // FASE 7: LABIRINTO DE LASER & PLATAFORMAS MÓVEIS
    // --------------------------------------------------------------------------
    addCheckpointPad(7, 0, 13.5, -330);

    for (let i = 0; i < 3; i++) {
      const moveZ = -345 - (i * 16.0);
      const moveMat = new THREE.MeshStandardMaterial({ color: 0xE67E22, roughness: 0.3 });
      const moveMesh = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.0, 5.2), moveMat);
      moveMesh.position.set(0, 13.5, moveZ);
      moveMesh.castShadow = true;
      this.scene.add(moveMesh);

      const bounds = new THREE.Box3(
        new THREE.Vector3(-2.6, 13.0, moveZ - 2.6),
        new THREE.Vector3(2.6, 14.0, moveZ + 2.6)
      );

      this.movingPlatforms.push({
        mesh: moveMesh,
        bounds,
        baseX: 0,
        currentX: 0,
        prevX: 0,
        deltaX: 0,
        range: 6.5,
        speed: 1.6 + (i * 0.3),
        offset: i * 1.5,
        moveZ
      });

      // Mar de lava mortal abaixo
      addBlock(24, 1.0, 14, 0, 2.0, moveZ, 0xFF0033, true);
    }

    // --------------------------------------------------------------------------
    // FASE 8: O TROFÉU DE OURO DO VENCEDOR
    // --------------------------------------------------------------------------
    addCheckpointPad(8, 0, 13.5, -400);

    for (let i = 0; i < 7; i++) {
      addBlock(8.0, 0.8, 3.0, 0, 14.0 + (i * 1.0), -408 - (i * 3.0), 0xF1C40F);
    }

    addBlock(20, 2.0, 20, 0, 21.0, -438, 0x222222);

    const victoryPadMat = new THREE.MeshStandardMaterial({ color: 0x00FF88, emissive: 0x00FF88, emissiveIntensity: 0.6 });
    const victoryPad = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 0.5, 32), victoryPadMat);
    victoryPad.position.set(0, 22.2, -438);
    this.scene.add(victoryPad);
    this.victoryPadBounds = new THREE.Box3(
      new THREE.Vector3(-5, 21.9, -443),
      new THREE.Vector3(5, 22.7, -433)
    );

    this.createGoldenTrophy(0, 26.5, -438);
  }

  createGoldenTrophy(x, y, z) {
    const trophyGroup = new THREE.Group();
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xFFD700, metalness: 0.9, roughness: 0.15, emissive: 0xFFA500, emissiveIntensity: 0.25
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.0, 1.0, 16), goldMat);
    base.position.y = 0.5;
    trophyGroup.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.8, 16), goldMat);
    stem.position.y = 1.9;
    trophyGroup.add(stem);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 0.8, 2.8, 16), goldMat);
    cup.position.y = 3.6;
    trophyGroup.add(cup);

    const handleL = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.2, 8, 16), goldMat);
    handleL.position.set(-1.8, 3.6, 0);
    trophyGroup.add(handleL);

    const handleR = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.2, 8, 16), goldMat);
    handleR.position.set(1.8, 3.6, 0);
    trophyGroup.add(handleR);

    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), goldMat);
    star.position.y = 5.8;
    trophyGroup.add(star);

    trophyGroup.position.set(x, y, z);
    this.scene.add(trophyGroup);
    this.trophyMesh = trophyGroup;
  }

  // ==============================================================================
  // 6. VISUALIZADOR DE HITBOXES EM TEMPO REAL (TECLA H)
  // ==============================================================================
  toggleHitboxVisualizer() {
    this.showHitboxes = !this.showHitboxes;
    this.hitboxHelpersGroup.visible = this.showHitboxes;

    const btn = document.getElementById('btn-hitbox-toggle');
    const menuBtn = document.getElementById('btn-menu-toggle-hitbox');
    const lbl = document.getElementById('lbl-hitbox-btn');

    if (this.showHitboxes) {
      this.rebuildHitboxHelpers();
      if (btn) btn.style.background = 'rgba(0, 230, 118, 0.35)';
      if (menuBtn) menuBtn.className = 'btn-pill-toggle active-enabled';
      if (lbl) lbl.textContent = 'ATIVADO';
      this.showToast('🔲 Visualizador de Hitboxes 3D ATIVADO!');
      this.addChatMessage('Sistema', 'Hitboxes 3D ativadas: Verde=Boneco, Vermelho=Lava, Ciano=Plataformas, Amarelo=Hélice', 'system');
    } else {
      if (btn) btn.style.background = '';
      if (menuBtn) menuBtn.className = 'btn-pill-toggle active-disabled';
      if (lbl) lbl.textContent = 'DESATIVADO';
      this.showToast('🔲 Visualizador de Hitboxes Ocultado.');
    }
  }

  rebuildHitboxHelpers() {
    // Limpa helpers anteriores
    while (this.hitboxHelpersGroup.children.length > 0) {
      this.hitboxHelpersGroup.remove(this.hitboxHelpersGroup.children[0]);
    }

    // Helper da Hitbox do Jogador (Verde brilhante)
    const playerGeo = new THREE.BoxGeometry(this.player.halfWidth * 2, this.player.height, this.player.halfDepth * 2);
    const playerEdges = new THREE.EdgesGeometry(playerGeo);
    this.playerHitboxHelper = new THREE.LineSegments(playerEdges, new THREE.LineBasicMaterial({ color: 0x00FF00, linewidth: 2 }));
    this.hitboxHelpersGroup.add(this.playerHitboxHelper);

    // Helpers das plataformas (Ciano)
    this.platforms.forEach(plat => {
      const helper = new THREE.Box3Helper(plat.bounds, 0x00E5FF);
      this.hitboxHelpersGroup.add(helper);
    });

    // Helpers da lava / kill bricks (Vermelho)
    this.hazardBlocks.forEach(haz => {
      const bounds = haz.hazardBounds || haz.bounds;
      const helper = new THREE.Box3Helper(bounds, 0xFF0033);
      this.hitboxHelpersGroup.add(helper);
    });

    // Helpers das hélices giratórias (Amarelo)
    this.spinnerHazards.forEach(sp => {
      const geo = new THREE.BoxGeometry(sp.halfLength * 2, sp.halfHeight * 2, sp.halfThickness * 2);
      const edges = new THREE.EdgesGeometry(geo);
      const helper = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xFFFF00, linewidth: 2 }));
      this.hitboxHelpersGroup.add(helper);
      sp.helper = helper;
    });
  }

  updateHitboxHelpers() {
    if (!this.showHitboxes) return;

    // Atualiza posição do wireframe do jogador
    if (this.playerHitboxHelper) {
      this.playerHitboxHelper.position.set(
        this.player.position.x,
        this.player.position.y + this.player.height / 2,
        this.player.position.z
      );
    }

    // Atualiza wireframes das hélices giratórias
    this.spinnerHazards.forEach(sp => {
      if (sp.helper) {
        sp.helper.position.copy(sp.mesh.position);
        sp.helper.rotation.y = sp.mesh.rotation.y;
      }
    });
  }

  // ==============================================================================
  // 7. UI, ÁUDIO E CONTROLES DO JOGO
  // ==============================================================================
  initAudioAndUI() {
    this.updateCheckpointBadgeUI();
    this.updateLeaderboardUI();
  }

  toggleCheckpoints() {
    this.checkpointsEnabled = !this.checkpointsEnabled;
    this.updateCheckpointBadgeUI();

    this.checkpointPads.forEach(pad => {
      const col = this.checkpointsEnabled ? 0x00E676 : 0xFF334B;
      pad.mat.color.setHex(col);
      pad.mat.emissive.setHex(col);
    });

    if (this.checkpointsEnabled) {
      this.showToast('✅ Checkpoints ATIVADOS! Seu progresso será salvo ao tocar no pad.');
      this.addChatMessage('Sistema', 'Sistema de Checkpoints ATIVADO!', 'system');
    } else {
      this.showToast('🚫 Checkpoints DESATIVADOS! Se morrer, voltará para a Fase 1!');
      this.addChatMessage('Sistema', '⚠️ Checkpoints DESATIVADOS! Modo Hardcore ativo!', 'system warning');
    }
  }

  updateCheckpointBadgeUI() {
    const badge = document.getElementById('checkpoint-status-badge');
    const menuBtn = document.getElementById('btn-menu-toggle-checkpoints');
    const lblMenu = document.getElementById('lbl-checkpoints-btn');

    if (this.checkpointsEnabled) {
      badge.className = 'checkpoint-badge enabled';
      badge.querySelector('.badge-title').innerHTML = 'CHECKPOINTS: <strong>ATIVADOS</strong>';
      badge.querySelector('.badge-sub').textContent = 'Salva na fase atual';
      badge.querySelector('.badge-icon').textContent = '🚩';

      if (menuBtn) {
        menuBtn.className = 'btn-pill-toggle active-enabled';
        lblMenu.textContent = 'ATIVADO';
      }
    } else {
      badge.className = 'checkpoint-badge disabled';
      badge.querySelector('.badge-title').innerHTML = 'CHECKPOINTS: <strong>DESATIVADOS</strong>';
      badge.querySelector('.badge-sub').textContent = 'Modo Hardcore (Volta pro Início ao Morrer)';
      badge.querySelector('.badge-icon').textContent = '🚫🚩';

      if (menuBtn) {
        menuBtn.className = 'btn-pill-toggle active-disabled';
        lblMenu.textContent = 'DESATIVADO (Padrão)';
      }
    }
  }

  updateLeaderboardUI() {
    document.getElementById('player-display-name').textContent = this.playerName;
    document.getElementById('stat-stage').textContent = `${this.currentStage} / ${this.totalStages}`;
    document.getElementById('stat-deaths').textContent = this.deathsCount;
  }

  startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.gameTimer++;
      const mins = String(Math.floor(this.gameTimer / 60)).padStart(2, '0');
      const secs = String(this.gameTimer % 60).padStart(2, '0');
      const timerEl = document.getElementById('stat-timer');
      if (timerEl) timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  showToast(msg) {
    const toast = document.getElementById('roblox-toast');
    const toastMsg = document.getElementById('toast-message');
    toastMsg.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3500);
  }

  addChatMessage(author, text, type = 'player') {
    const chatContainer = document.getElementById('chat-messages');
    if (!chatContainer) return;

    const line = document.createElement('div');
    line.className = `chat-line ${type}`;

    const authorSpan = document.createElement('span');
    authorSpan.className = 'chat-author';
    authorSpan.textContent = `[${author}]:`;

    const textSpan = document.createElement('span');
    textSpan.className = 'chat-text';
    textSpan.textContent = ` ${text}`;

    line.appendChild(authorSpan);
    line.appendChild(textSpan);
    chatContainer.appendChild(line);
    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  setStage(stageNum, stageName) {
    if (this.currentStage !== stageNum) {
      this.currentStage = stageNum;
      this.updateLeaderboardUI();
      const badge = document.querySelector('.stage-badge');
      const title = document.getElementById('stage-title');
      if (badge) badge.textContent = `FASE ${stageNum}`;
      if (title) title.textContent = stageName;

      this.showToast(`🚩 Você entrou na Fase ${stageNum}: ${stageName}!`);
      this.addChatMessage('Sistema', `Ana Maria alcançou a Fase ${stageNum}!`, 'system');
      this.audio.playCheckpoint();
    }
  }

  // ==============================================================================
  // 8. EVENTOS DE ENTRADA
  // ==============================================================================
  bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('keydown', (e) => {
      if (document.activeElement === document.getElementById('chat-input') ||
          document.activeElement === document.getElementById('input-player-name')) {
        if (e.key === 'Enter') this.handleChatSend();
        return;
      }

      switch (e.code) {
        case 'KeyW': case 'ArrowUp': this.keys.forward = true; break;
        case 'KeyS': case 'ArrowDown': this.keys.backward = true; break;
        case 'KeyA': case 'ArrowLeft': this.keys.left = true; break;
        case 'KeyD': case 'ArrowRight': this.keys.right = true; break;
        case 'Space':
          this.keys.jump = true;
          this.player.jumpBuffer = 0.12; // Buffer de pulo
          if (this.canJump()) {
            this.executeJump();
          }
          break;
        case 'KeyH':
          this.toggleHitboxVisualizer();
          break;
        case 'KeyR':
          this.triggerDeath('Reset');
          break;
        case 'Escape':
          this.toggleRobloxMenu();
          break;
        case 'KeyC':
          this.toggleChat();
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': this.keys.forward = false; break;
        case 'KeyS': case 'ArrowDown': this.keys.backward = false; break;
        case 'KeyA': case 'ArrowLeft': this.keys.left = false; break;
        case 'KeyD': case 'ArrowRight': this.keys.right = false; break;
        case 'Space': this.keys.jump = false; break;
      }
    });

    // Câmera Orbital com o Mouse
    const handlePointerDown = (clientX, clientY) => {
      this.isDraggingMouse = true;
      this.lastMouseX = clientX;
      this.lastMouseY = clientY;
    };

    const handlePointerMove = (clientX, clientY) => {
      if (!this.isDraggingMouse) return;
      const dx = clientX - this.lastMouseX;
      const dy = clientY - this.lastMouseY;
      this.lastMouseX = clientX;
      this.lastMouseY = clientY;

      this.cameraYaw -= dx * 0.005 * this.cameraSensitivity;
      this.cameraPitch = Math.max(-0.2, Math.min(1.3, this.cameraPitch + (dy * 0.005 * this.cameraSensitivity)));
    };

    const handlePointerUp = () => {
      this.isDraggingMouse = false;
    };

    this.canvas.addEventListener('mousedown', (e) => {
      this.audio.init();
      handlePointerDown(e.clientX, e.clientY);
    });

    window.addEventListener('mousemove', (e) => handlePointerMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', handlePointerUp);

    this.canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.cameraDistance = Math.max(3.0, Math.min(30.0, this.cameraDistance + (e.deltaY * 0.015)));
    }, { passive: false });

    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.audio.init();
        handlePointerDown(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1 && this.isDraggingMouse) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchend', handlePointerUp);

    // Botões
    document.getElementById('btn-roblox-menu').addEventListener('click', () => this.toggleRobloxMenu());
    document.getElementById('btn-modal-close').addEventListener('click', () => this.toggleRobloxMenu(false));
    document.getElementById('btn-resume-game').addEventListener('click', () => this.toggleRobloxMenu(false));

    document.getElementById('btn-toggle-checkpoints').addEventListener('click', () => this.toggleCheckpoints());
    document.getElementById('btn-menu-toggle-checkpoints').addEventListener('click', () => this.toggleCheckpoints());

    // Botão de Hitbox
    const btnHitbox = document.getElementById('btn-hitbox-toggle');
    if (btnHitbox) btnHitbox.addEventListener('click', () => this.toggleHitboxVisualizer());

    const btnMenuHitbox = document.getElementById('btn-menu-toggle-hitbox');
    if (btnMenuHitbox) btnMenuHitbox.addEventListener('click', () => this.toggleHitboxVisualizer());

    document.getElementById('btn-sound').addEventListener('click', (e) => {
      this.audio.soundEnabled = !this.audio.soundEnabled;
      e.currentTarget.textContent = this.audio.soundEnabled ? '🔊' : '🔇';
    });

    document.getElementById('btn-music').addEventListener('click', (e) => {
      const active = this.audio.toggleMusic();
      e.currentTarget.textContent = active ? '🎶' : '🎵';
      this.showToast(active ? '🎵 Música Roblox Ativada!' : '🔇 Música Desativada');
    });

    document.getElementById('btn-reset-character').addEventListener('click', () => {
      this.toggleRobloxMenu(false);
      this.triggerDeath('Reset Menu');
    });

    const nameInput = document.getElementById('input-player-name');
    nameInput.addEventListener('change', () => {
      const val = nameInput.value.trim() || 'Ana Maria';
      this.playerName = val;
      this.updateLeaderboardUI();
      this.showToast(`👤 Nome atualizado para ${val}!`);
    });

    document.getElementById('range-sensitivity').addEventListener('input', (e) => {
      this.cameraSensitivity = parseFloat(e.target.value);
    });

    document.getElementById('range-volume').addEventListener('input', (e) => {
      this.audio.setVolume(parseFloat(e.target.value));
    });

    document.getElementById('btn-chat-toggle').addEventListener('click', () => this.toggleChat());
    document.getElementById('btn-close-chat').addEventListener('click', () => this.toggleChat(false));
    document.getElementById('btn-send-chat').addEventListener('click', () => this.handleChatSend());

    const btnJump = document.getElementById('btn-mobile-jump');
    if (btnJump) {
      btnJump.addEventListener('touchstart', (e) => {
        e.preventDefault();
        this.audio.init();
        this.player.jumpBuffer = 0.12;
        if (this.canJump()) {
          this.executeJump();
        }
      });
    }

    this.setupMobileJoystick();

    document.getElementById('btn-play-again').addEventListener('click', () => {
      document.getElementById('screen-victory').classList.add('hidden');
      this.currentStage = 1;
      this.deathsCount = 0;
      this.gameTimer = 0;
      this.updateLeaderboardUI();
      this.player.respawn(this.stageSpawns[1]);
      this.showToast('🚀 Novo jogo iniciado! Boa sorte no Obby!');
    });
  }

  setupMobileJoystick() {
    const zone = document.getElementById('virtual-joystick-zone');
    const stick = document.getElementById('joystick-stick');
    if (!zone || !stick) return;

    let touchId = null;
    let baseRect = null;

    zone.addEventListener('touchstart', (e) => {
      if (touchId === null) {
        const touch = e.changedTouches[0];
        touchId = touch.identifier;
        baseRect = zone.getBoundingClientRect();
        this.audio.init();
      }
    }, { passive: true });

    zone.addEventListener('touchmove', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        const touch = e.changedTouches[i];
        if (touch.identifier === touchId && baseRect) {
          const centerX = baseRect.left + baseRect.width / 2;
          const centerY = baseRect.top + baseRect.height / 2;
          const dx = touch.clientX - centerX;
          const dy = touch.clientY - centerY;
          const dist = Math.hypot(dx, dy);
          const maxDist = 45;
          const angle = Math.atan2(dy, dx);
          const clampedDist = Math.min(dist, maxDist);

          const stickX = Math.cos(angle) * clampedDist;
          const stickY = Math.sin(angle) * clampedDist;
          stick.style.transform = `translate(${stickX}px, ${stickY}px)`;

          this.touchStickVector.x = stickX / maxDist;
          this.touchStickVector.y = stickY / maxDist;
        }
      }
    }, { passive: true });

    const resetStick = (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === touchId) {
          touchId = null;
          stick.style.transform = 'translate(0px, 0px)';
          this.touchStickVector.x = 0;
          this.touchStickVector.y = 0;
        }
      }
    };

    zone.addEventListener('touchend', resetStick);
    zone.addEventListener('touchcancel', resetStick);
  }

  toggleRobloxMenu(forceState) {
    const modal = document.getElementById('modal-roblox-menu');
    if (typeof forceState === 'boolean') {
      if (forceState) modal.classList.remove('hidden');
      else modal.classList.add('hidden');
    } else {
      modal.classList.toggle('hidden');
    }
  }

  toggleChat(forceState) {
    const box = document.getElementById('roblox-chat-box');
    if (typeof forceState === 'boolean') {
      if (forceState) box.classList.remove('collapsed');
      else box.classList.add('collapsed');
    } else {
      box.classList.toggle('collapsed');
    }
  }

  handleChatSend() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;
    this.addChatMessage(this.playerName, text, 'player');
    input.value = '';

    if (text.toLowerCase().includes('oof')) {
      setTimeout(() => this.audio.playOof(), 150);
    }
  }

  canJump() {
    // Permite pulo se estiver no chão ou dentro do Coyote Time (0.12s após sair da borda)
    return (this.player.isGrounded || this.player.coyoteTime > 0) && !this.player.isDead;
  }

  executeJump() {
    const jumpPower = this.player.inAntigravity ? 24.0 : this.player.jumpForce;
    this.player.velocity.y = jumpPower;
    this.player.isGrounded = false;
    this.player.coyoteTime = 0.0;
    this.player.jumpBuffer = 0.0;
    this.audio.playJump();
  }

  // ==============================================================================
  // 9. MORTE E RESPAWN DO JOGADOR (SISTEMA DE CHECKPOINTS DESATIVADO)
  // ==============================================================================
  triggerDeath(cause) {
    if (this.player.isDead) return;
    this.deathsCount++;
    this.updateLeaderboardUI();
    this.player.die(cause);

    let respawnStage = 1;
    let msg = '';

    if (!this.checkpointsEnabled) {
      respawnStage = 1;
      this.currentStage = 1;
      this.updateLeaderboardUI();
      msg = `💀 OOF! ${this.playerName} caiu! Checkpoints DESATIVADOS: Voltando para a Fase 1!`;
    } else {
      respawnStage = this.currentStage;
      msg = `💀 OOF! ${this.playerName} caiu! Renascendo na Fase ${this.currentStage}...`;
    }

    this.showToast(msg);
    this.addChatMessage('Sistema', `${this.playerName} resetou! (OOF!)`, 'system');

    setTimeout(() => {
      const targetSpawn = this.stageSpawns[respawnStage] || this.stageSpawns[1];
      this.player.respawn(targetSpawn);
    }, 1200);
  }

  // Lista de todas as plataformas sólidas ativas
  getAllSolidPlatforms() {
    const list = [...this.platforms];

    // Inclui plataformas que somem apenas se ainda estiverem sólidas
    for (let fp of this.fadingPlatforms) {
      if (fp.isSolid) {
        list.push({ bounds: fp.bounds, isFading: true, fadingObj: fp });
      }
    }

    // Inclui plataformas móveis
    for (let mp of this.movingPlatforms) {
      list.push({ bounds: mp.bounds, isMoving: true, movingObj: mp, dx: mp.deltaX });
    }

    return list;
  }

  // ==============================================================================
  // 10. DETECÇÃO OBB MATEMÁTICA DE COLISÃO COM HÉLICE GIRATÓRIA
  // ==============================================================================
  checkSpinnerCollision(playerBounds, spinner) {
    const angle = spinner.mesh.rotation.y;
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);

    // Centro da hitbox do jogador
    const pCenter = new THREE.Vector3();
    playerBounds.getCenter(pCenter);
    const pHalf = new THREE.Vector3();
    playerBounds.getSize(pHalf).multiplyScalar(0.5);

    // Vetor do centro do spinner ao centro do jogador
    const dx = pCenter.x - spinner.center.x;
    const dy = pCenter.y - spinner.center.y;
    const dz = pCenter.z - spinner.center.z;

    // Converte para coordenadas locais da hélice girada
    const localX = dx * cos - dz * sin;
    const localZ = dx * sin + dz * cos;
    const localY = dy;

    // Distância máxima permitida para colisão nos eixos locais
    const marginX = spinner.halfLength + pHalf.x * 0.75;
    const marginY = spinner.halfHeight + pHalf.y;
    const marginZ = spinner.halfThickness + pHalf.z * 0.75;

    return (
      Math.abs(localX) <= marginX &&
      Math.abs(localY) <= marginY &&
      Math.abs(localZ) <= marginZ
    );
  }

  // ==============================================================================
  // 11. LOOP PRINCIPAL DE FÍSICA E ANIMAÇÃO
  // ==============================================================================
  animate(timestamp) {
    requestAnimationFrame(this.animate);

    const delta = Math.min(0.05, 1 / 60);

    // 1. Rotação do troféu
    if (this.trophyMesh) {
      this.trophyMesh.rotation.y += 0.8 * delta;
    }

    // 2. Atualiza hélices giratórias
    this.spinnerHazards.forEach(s => {
      s.mesh.rotation.y += s.speed * delta;
    });

    // 3. Atualiza plataformas móveis e calcula deltaX exato
    this.movingPlatforms.forEach(p => {
      p.offset += p.speed * delta;
      p.prevX = p.currentX;
      p.currentX = p.baseX + Math.sin(p.offset) * p.range;
      p.deltaX = p.currentX - p.prevX;

      p.mesh.position.x = p.currentX;
      p.bounds.set(
        new THREE.Vector3(p.currentX - 2.6, 13.0, p.moveZ - 2.6),
        new THREE.Vector3(p.currentX + 2.6, 14.0, p.moveZ + 2.6)
      );
    });

    // 4. Atualiza plataformas que desaparecem
    this.fadingPlatforms.forEach(fp => {
      if (fp.isStepped && fp.isSolid) {
        fp.fadeProgress += delta * 2.0;
        fp.mat.opacity = Math.max(0.05, 1.0 - fp.fadeProgress);
        fp.mesh.position.y = fp.initialY - (fp.fadeProgress * 0.6);
        fp.bounds.min.y = fp.mesh.position.y - 0.4;
        fp.bounds.max.y = fp.mesh.position.y + 0.4;

        if (fp.fadeProgress >= 1.0) {
          fp.isSolid = false;
          fp.mesh.visible = false;
          fp.respawnTimer = 2.4;
        }
      } else if (!fp.isSolid) {
        fp.respawnTimer -= delta;
        if (fp.respawnTimer <= 0) {
          fp.isSolid = true;
          fp.isStepped = false;
          fp.fadeProgress = 0;
          fp.mat.opacity = 1.0;
          fp.mesh.position.y = fp.initialY;
          fp.bounds.min.y = fp.initialY - 0.4;
          fp.bounds.max.y = fp.initialY + 0.4;
          fp.mesh.visible = true;
        }
      }
    });

    // Se o jogador estiver morto, apenas atualiza física dos bloquinhos
    if (this.player.isDead) {
      this.player.updateLimbPhysics(delta);
      this.updateCamera();
      this.updateHitboxHelpers();
      this.renderer.render(this.scene, this.camera);
      return;
    }

    // 5. Timers de Pulo (Coyote Time & Jump Buffer)
    if (this.player.isGrounded) {
      this.player.coyoteTime = 0.12;
    } else {
      this.player.coyoteTime = Math.max(0, this.player.coyoteTime - delta);
    }

    if (this.player.jumpBuffer > 0) {
      this.player.jumpBuffer = Math.max(0, this.player.jumpBuffer - delta);
      if (this.canJump()) {
        this.executeJump();
      }
    }

    // 6. Vetor de Movimento
    let moveX = 0;
    let moveZ = 0;

    if (this.keys.forward) moveZ -= 1;
    if (this.keys.backward) moveZ += 1;
    if (this.keys.left) moveX -= 1;
    if (this.keys.right) moveX += 1;

    if (Math.abs(this.touchStickVector.x) > 0.1 || Math.abs(this.touchStickVector.y) > 0.1) {
      moveX += this.touchStickVector.x;
      moveZ += this.touchStickVector.y;
    }

    const inputLen = Math.hypot(moveX, moveZ);
    if (inputLen > 0.05) {
      moveX /= inputLen;
      moveZ /= inputLen;
      this.player.isMoving = true;

      const angle = this.cameraYaw;
      const targetAngle = Math.atan2(moveX, moveZ) + angle;
      this.player.rotation = targetAngle;
      this.player.torso.rotation.y = targetAngle;

      const currentSpeed = this.player.speed * this.player.speedBoost;
      this.player.velocity.x = Math.sin(targetAngle) * currentSpeed;
      this.player.velocity.z = Math.cos(targetAngle) * currentSpeed;
    } else {
      this.player.isMoving = false;
      this.player.velocity.x *= 0.75;
      this.player.velocity.z *= 0.75;
    }

    // 7. Gravidade e Antigravidade
    let gravity = this.player.gravity;
    this.player.inAntigravity = false;
    const playerBounds = this.player.getBounds();

    for (let zone of this.antigravityZones) {
      if (zone.bounds.intersectsBox(playerBounds)) {
        this.player.inAntigravity = true;
        gravity = 8.5;
        break;
      }
    }
    this.player.velocity.y -= gravity * delta;

    const solids = this.getAllSolidPlatforms();

    // ==============================================================================
    // 8. RESOLUÇÃO DE COLISÃO MULTI-EIXO (X, Z, Y) - ADEUS CLIPPING E PAREDES
    // ==============================================================================

    // --- EIXO X ---
    const stepX = this.player.velocity.x * delta;
    this.player.position.x += stepX;
    let bX = this.player.getBounds();

    for (let plat of solids) {
      if (bX.intersectsBox(plat.bounds)) {
        // Colisão com lateral de plataforma
        if (this.player.position.y < (plat.bounds.max.y - 0.25) && (this.player.position.y + this.player.height) > (plat.bounds.min.y + 0.25)) {
          if (stepX > 0) {
            this.player.position.x = plat.bounds.min.x - this.player.halfWidth;
          } else if (stepX < 0) {
            this.player.position.x = plat.bounds.max.x + this.player.halfWidth;
          }
          this.player.velocity.x = 0;
          bX = this.player.getBounds();
        }
      }
    }

    // --- EIXO Z ---
    const stepZ = this.player.velocity.z * delta;
    this.player.position.z += stepZ;
    let bZ = this.player.getBounds();

    for (let plat of solids) {
      if (bZ.intersectsBox(plat.bounds)) {
        if (this.player.position.y < (plat.bounds.max.y - 0.25) && (this.player.position.y + this.player.height) > (plat.bounds.min.y + 0.25)) {
          if (stepZ > 0) {
            this.player.position.z = plat.bounds.min.z - this.player.halfDepth;
          } else if (stepZ < 0) {
            this.player.position.z = plat.bounds.max.z + this.player.halfDepth;
          }
          this.player.velocity.z = 0;
          bZ = this.player.getBounds();
        }
      }
    }

    // --- EIXO Y (CHÃO E TETO) ---
    const stepY = this.player.velocity.y * delta;
    this.player.position.y += stepY;
    this.player.isGrounded = false;
    let bY = this.player.getBounds();

    for (let plat of solids) {
      if (bY.intersectsBox(plat.bounds)) {
        const platTop = plat.bounds.max.y;

        // Pouso seguro no topo da plataforma
        if (this.player.velocity.y <= 0 && (this.player.position.y - stepY) >= (platTop - 0.45)) {
          this.player.position.y = platTop;
          this.player.velocity.y = 0;
          this.player.isGrounded = true;

          if (plat.isFading && plat.fadingObj) {
            plat.fadingObj.isStepped = true;
          }

          if (plat.isMoving && plat.movingObj) {
            // Arrasta suavemente com a plataforma móvel
            this.player.position.x += plat.dx;
          }
        } else if (this.player.velocity.y > 0 && (this.player.position.y + this.player.height - stepY) <= (plat.bounds.min.y + 0.35)) {
          // Bateu a cabeça no teto
          this.player.position.y = plat.bounds.min.y - this.player.height;
          this.player.velocity.y = 0;
        }
      }
    }

    // Verificação de chão com raio suave para evitar queda imediata em bordas microscópicas
    if (!this.player.isGrounded && this.player.velocity.y <= 0) {
      const feetBox = new THREE.Box3(
        new THREE.Vector3(this.player.position.x - this.player.halfWidth * 0.7, this.player.position.y - 0.08, this.player.position.z - this.player.halfDepth * 0.7),
        new THREE.Vector3(this.player.position.x + this.player.halfWidth * 0.7, this.player.position.y + 0.05, this.player.position.z + this.player.halfDepth * 0.7)
      );
      for (let plat of solids) {
        if (feetBox.intersectsBox(plat.bounds) && this.player.position.y >= plat.bounds.max.y - 0.1) {
          this.player.position.y = plat.bounds.max.y;
          this.player.velocity.y = 0;
          this.player.isGrounded = true;
          if (plat.isMoving && plat.movingObj) {
            this.player.position.x += plat.dx;
          }
          break;
        }
      }
    }

    // ==============================================================================
    // 9. COLISÃO PRECISA COM LAVA / KILL BRICKS
    // ==============================================================================
    const hazardBounds = this.player.getHazardBounds();

    for (let haz of this.hazardBlocks) {
      const b = haz.hazardBounds || haz.bounds;
      if (hazardBounds.intersectsBox(b)) {
        this.triggerDeath('Lava');
        return;
      }
    }

    // Colisão matemática OBB com Hélices Giratórias (sem falsos positivos!)
    for (let sp of this.spinnerHazards) {
      if (this.checkSpinnerCollision(hazardBounds, sp)) {
        this.triggerDeath('Hélice Giratória');
        return;
      }
    }

    // Queda no abismo
    if (this.player.position.y < -12.0) {
      this.triggerDeath('Abismo');
      return;
    }

    // 10. Checkpoints ao longo do percurso
    for (let cp of this.checkpointPads) {
      if (bY.intersectsBox(cp.bounds)) {
        if (!cp.activated) {
          cp.activated = true;
          if (!this.checkpointsEnabled) {
            this.showToast(`🚩 Fase ${cp.stage} alcançada! (Lembrete: Checkpoints estão DESATIVADOS, ao morrer você volta para a Fase 1)`);
          } else {
            this.setStage(cp.stage, `FASE ${cp.stage}`);
          }
        }
      }
    }

    // 11. Vitória (Troféu de Ouro)
    if (this.victoryPadBounds && bY.intersectsBox(this.victoryPadBounds)) {
      if (!this.victoryTriggered) {
        this.victoryTriggered = true;
        this.handleVictory();
      }
    }

    // Atualiza modelo 3D do personagem
    this.player.group.position.copy(this.player.position);
    this.player.animateLimbs(delta);

    // Câmera e Helpers de Hitbox
    this.updateCamera();
    this.updateHitboxHelpers();

    this.renderer.render(this.scene, this.camera);
  }

  updateCamera() {
    const target = this.player.position.clone().add(new THREE.Vector3(0, 2.0, 0));
    const cx = target.x + this.cameraDistance * Math.sin(this.cameraYaw) * Math.cos(this.cameraPitch);
    const cy = target.y + this.cameraDistance * Math.sin(this.cameraPitch);
    const cz = target.z + this.cameraDistance * Math.cos(this.cameraYaw) * Math.cos(this.cameraPitch);

    this.camera.position.set(cx, cy, cz);
    this.camera.lookAt(target);
  }

  handleVictory() {
    this.audio.playVictory();
    const modal = document.getElementById('screen-victory');
    modal.classList.remove('hidden');

    const mins = String(Math.floor(this.gameTimer / 60)).padStart(2, '0');
    const secs = String(this.gameTimer % 60).padStart(2, '0');

    document.getElementById('victory-final-time').textContent = `${mins}:${secs}`;
    document.getElementById('victory-final-deaths').textContent = this.deathsCount;

    this.showToast('🏆 VOCÊ VENCEU O ROBLOX OBBY 3D!');
    this.addChatMessage('Sistema', `🎉 PARABÉNS! ${this.playerName} completou o Obby no modo SEM CHECKPOINTS!`, 'system');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.robloxGame = new RobloxObbyGame();
});
