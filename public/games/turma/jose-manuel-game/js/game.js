/**
 * O LADRÃO DE OVOS 3D - NÚCLEO DO JOGO E LOOP PRINCIPAL
 * Integrando Three.js, Física Furtiva, Controles e Interface
 */

class EggHeistGame {
  constructor() {
    this.container = document.getElementById('game-container');

    // Estado Geral do Jogo
    this.currentLevel = 1;
    this.score = 0;
    this.levelScore = 0;
    this.eggsDelivered = 0;
    this.totalLevelEggs = 4;
    this.levelTime = 0;
    this.isPaused = false;
    this.isPlaying = false;
    this.isGameOver = false;

    // Jogador
    this.player = null;
    this.playerSpeed = 7.0;
    this.sprintMultiplier = 1.75;
    this.crouchMultiplier = 0.55;
    this.stamina = 100;
    this.maxStamina = 100;
    this.isSprinting = false;
    this.isCrouching = false;
    this.isHidden = false;
    this.backpack = []; // Até 2 ovos
    this.maxBackpackSlots = 2;

    // Habilidades
    this.distractCooldown = 0;
    this.maxDistractCooldown = 4.0;
    this.smokeCount = 1;

    // Elementos do Mundo
    this.guards = [];
    this.nests = [];
    this.eggs = [];
    this.bushes = [];
    this.obstacles = [];
    this.soundWaves = [];
    this.projectiles = [];
    this.particles = [];
    this.safeZone = { position: new THREE.Vector3(0, 0, 18), radius: 3.2 };

    // Controles & Teclas
    this.keys = {};
    this.mouse = { x: 0, y: 0 };
    this.touchJoystick = { active: false, deltaX: 0, deltaY: 0 };

    // Configurações Gráficas
    this.shadowsEnabled = true;

    // Inicialização da Cena
    this.initThree();
    this.setupInputs();
    this.setupUI();
    this.setupMinimap();

    // Iniciar loop de renderização
    this.clock = new THREE.Clock();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  // 1. Inicialização do Three.js
  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a1120); // Azul noturno profundo
    this.scene.fog = new THREE.FogExp2(0x0a1120, 0.016);

    // Câmera em Terceira Pessoa
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 12, 14);

    // Renderer com Sombras Suaves
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = this.shadowsEnabled;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Iluminação
    this.ambientLight = new THREE.AmbientLight(0x38bdf8, 0.55); // Luz azul da lua
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xfef08a, 0.95); // Luar quente
    this.dirLight.position.set(25, 40, 20);
    this.dirLight.castShadow = this.shadowsEnabled;
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 100;
    this.dirLight.shadow.camera.left = -30;
    this.dirLight.shadow.camera.right = 30;
    this.dirLight.shadow.camera.top = 30;
    this.dirLight.shadow.camera.bottom = -30;
    this.scene.add(this.dirLight);

    // Chão com Textura de Grama Procedural
    const groundGeo = new THREE.PlaneGeometry(100, 100);
    const grassTex = GameModels.textures.createGrassTexture();
    const groundMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.85,
      metalness: 0.05
    });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI * 0.5;
    this.ground.receiveShadow = this.shadowsEnabled;
    this.scene.add(this.ground);

    // Sistema de Vaga-lumes / Partículas no Ar
    this.initFireflies();

    // Redimensionamento de Janela
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  // Partículas flutuantes (Vaga-lumes mágicos)
  initFireflies() {
    const count = 75;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 60;
      positions[i + 1] = 0.5 + Math.random() * 6;
      positions[i + 2] = (Math.random() - 0.5) * 60;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.28,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });

    this.fireflies = new THREE.Points(geo, mat);
    this.scene.add(this.fireflies);
  }

  // 2. Construção dos Níveis do Jogo
  loadLevel(levelIndex) {
    this.currentLevel = levelIndex;
    this.levelScore = 0;
    this.eggsDelivered = 0;
    this.levelTime = 0;
    this.backpack = [];
    this.distractCooldown = 0;
    this.smokeCount = 1;
    this.isGameOver = false;
    this.isPaused = false;
    this.isPlaying = true;

    // Remover foco de qualquer botão HTML para o teclado funcionar 100%
    if (document.activeElement) document.activeElement.blur();
    window.focus();

    // Limpar cena anterior
    this.clearLevel();

    // 1. Criar Jogador - Posição segura com espaço livre
    this.playerObj = GameModels.createPlayer();
    this.player = this.playerObj;
    this.player.mesh.position.set(0, 0, 13); // Espaço à frente do carrinho
    this.player.mesh.rotation.y = Math.PI; // Olhando para o norte (em direção aos ninhos)
    this.scene.add(this.player.mesh);

    // 2. Criar Base / Carrinho de Fuga (atrás do jogador)
    this.safeZone.position.set(0, 0, 18);
    this.safeCart = GameModels.createSafeCart();
    this.safeCart.position.copy(this.safeZone.position);
    this.scene.add(this.safeCart);

    // 3. Configurar Nível Específico
    if (levelIndex === 1) {
      this.setupLevel1();
    } else if (levelIndex === 2) {
      this.setupLevel2();
    } else if (levelIndex === 3) {
      this.setupLevel3();
    } else {
      this.setupLevelInfinite();
    }

    // 4. Período de Graça Furtivo (3 segundos de imunidade no início)
    this.gracePeriodTimer = 3.0;

    // Fechar quaisquer modais abertos
    ['victory-modal', 'gameover-modal', 'pause-modal'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.add('hidden');
        el.classList.remove('active');
      }
    });

    // Atualizar UI
    this.updateHUD();
    this.showBanner(`FASE ${levelIndex}: INFILTRE-SE E ROUBE OS OVOS!`);
    if (window.audioEngine) window.audioEngine.setChaseState(false);
  }

  clearLevel() {
    // Remover guardas
    this.guards.forEach(g => this.scene.remove(g.mesh));
    this.guards = [];

    // Remover ninhos e ovos
    this.nests.forEach(n => this.scene.remove(n.mesh));
    this.nests = [];
    this.eggs.forEach(e => this.scene.remove(e.mesh));
    this.eggs = [];

    // Remover moitas e obstáculos
    this.bushes.forEach(b => this.scene.remove(b));
    this.bushes = [];
    this.obstacles.forEach(o => this.scene.remove(o));
    this.obstacles = [];

    // Remover projéteis e ondas
    this.soundWaves.forEach(w => this.scene.remove(w.mesh));
    this.soundWaves = [];
    this.projectiles.forEach(p => this.scene.remove(p.mesh));
    this.projectiles = [];

    if (this.player) {
      this.scene.remove(this.player.mesh);
      this.player = null;
    }
    if (this.safeCart) {
      this.scene.remove(this.safeCart);
    }
  }

  // Fase 1: O Ninho da Fazenda (1 Guarda em patrulha calma, 4 ovos)
  setupLevel1() {
    this.totalLevelEggs = 4;

    // Adicionar Guardião Barnaby (Galo Titã) - Começa patrulhando ao norte
    const guard = new GuardAI({
      type: 'rooster',
      state: 'PATROLLING',
      position: new THREE.Vector3(0, 0, -4),
      rotationY: Math.PI, // Olhando para o norte
      waypoints: [
        { x: -12, z: -8 },
        { x: 12, z: -8 },
        { x: 10, z: 2 },
        { x: -10, z: 2 }
      ],
      patrolSpeed: 1.8,
      chaseSpeed: 4.2
    });
    this.guards.push(guard);
    this.scene.add(guard.mesh);

    // 4 Ninhos com Ovos
    this.addNestWithEgg(-12, -8, 'common', 100);
    this.addNestWithEgg(12, -8, 'common', 100);
    this.addNestWithEgg(-10, 6, 'common', 100);
    this.addNestWithEgg(10, 6, 'emerald', 250);

    // Moitas de Esconderijo (Bushes)
    this.addBush(-4, 0, 1.8);
    this.addBush(4, 0, 1.8);
    this.addBush(-14, 2, 2.0);
    this.addBush(14, 2, 2.0);
    this.addBush(0, 7, 2.2);

    // Fardos de Palha e Cercas
    this.addHayBale(-6, -5);
    this.addHayBale(6, -5);
    this.addFence(-8, -12, 6);
    this.addFence(8, -12, 6);
    this.addTree(-18, -10);
    this.addTree(18, -10);
    this.addTree(-18, 12);
    this.addTree(18, 12);
  }

  // Fase 2: O Pátio das Sombras (2 Guardas, obstáculos, ovos mais valiosos)
  setupLevel2() {
    this.totalLevelEggs = 5;

    // Guarda 1 (Patrulha Externa)
    const guard1 = new GuardAI({
      type: 'rooster',
      state: 'PATROLLING',
      position: new THREE.Vector3(-12, 0, 0),
      waypoints: [
        { x: -14, z: -10 },
        { x: -14, z: 10 },
        { x: 0, z: 8 },
        { x: 0, z: -8 }
      ],
      patrolSpeed: 2.5,
      chaseSpeed: 5.4
    });
    this.guards.push(guard1);
    this.scene.add(guard1.mesh);

    // Guarda 2 (Guardião Interno dos Tesouros)
    const guard2 = new GuardAI({
      type: 'rooster',
      state: 'PATROLLING',
      position: new THREE.Vector3(10, 0, -5),
      waypoints: [
        { x: 6, z: -10 },
        { x: 14, z: -10 },
        { x: 14, z: 4 },
        { x: 6, z: 4 }
      ],
      patrolSpeed: 2.6,
      chaseSpeed: 5.5
    });
    this.guards.push(guard2);
    this.scene.add(guard2.mesh);

    // Ninhos
    this.addNestWithEgg(-15, -12, 'common', 100);
    this.addNestWithEgg(-15, 12, 'emerald', 250);
    this.addNestWithEgg(15, -12, 'emerald', 250);
    this.addNestWithEgg(15, 6, 'common', 100);
    this.addNestWithEgg(0, -6, 'ruby', 500); // Ovo de rubi no centro!

    // Moitas táticas
    this.addBush(-6, -2, 2.0);
    this.addBush(6, -2, 2.0);
    this.addBush(-8, 6, 2.2);
    this.addBush(8, 6, 2.2);
    this.addBush(0, 3, 2.0);

    // Obstáculos
    this.addHayBale(-8, -8);
    this.addHayBale(8, -8);
    this.addFence(0, -12, 8);
    this.addFence(-10, 0, 4);
    this.addFence(10, 0, 4);
  }

  // Fase 3: O Altar do Ovo Dourado (Guardião Adormecido no Ninho Central de Ouro!)
  setupLevel3() {
    this.totalLevelEggs = 5;

    // Guarda 1: Patrulha Ágil
    const sentryGuard = new GuardAI({
      type: 'rooster',
      state: 'PATROLLING',
      position: new THREE.Vector3(-14, 0, 6),
      waypoints: [
        { x: -14, z: 6 },
        { x: -14, z: -14 },
        { x: 14, z: -14 },
        { x: 14, z: 6 }
      ],
      patrolSpeed: 2.8,
      chaseSpeed: 5.6
    });
    this.guards.push(sentryGuard);
    this.scene.add(sentryGuard.mesh);

    // Guarda 2: O Guardião Dragão Titã ADORMECIDO sobre o Altar!
    const titanBoss = new GuardAI({
      type: 'dragon',
      state: 'SLEEPING',
      position: new THREE.Vector3(0, 0, -4),
      rotationY: 0,
      patrolSpeed: 3.2,
      chaseSpeed: 6.0,
      hearingRadius: 16.0
    });
    this.guards.push(titanBoss);
    this.scene.add(titanBoss.mesh);

    // Ninho de Chefe no Centro com o Lendário OVO DOURADO!
    this.addNestWithEgg(0, -4, 'golden', 1000, true);

    // Outros ninhos secundários
    this.addNestWithEgg(-16, -10, 'ruby', 500);
    this.addNestWithEgg(16, -10, 'ruby', 500);
    this.addNestWithEgg(-12, 10, 'emerald', 250);
    this.addNestWithEgg(12, 10, 'emerald', 250);

    // Moitas e Fardos de proteção
    this.addBush(-7, -4, 2.4);
    this.addBush(7, -4, 2.4);
    this.addBush(-5, 4, 2.2);
    this.addBush(5, 4, 2.2);
    this.addBush(0, 9, 2.0);

    this.addHayBale(-6, 0);
    this.addHayBale(6, 0);
    this.addFence(-12, -5, 6);
    this.addFence(12, -5, 6);
  }

  // Modo Infinito / Caos
  setupLevelInfinite() {
    this.totalLevelEggs = 999;
    this.setupLevel2();
  }

  // Helpers para adicionar elementos ao cenário
  addNestWithEgg(x, z, eggType, points, isBoss = false) {
    const nestObj = GameModels.createNest(isBoss);
    nestObj.position.set(x, 0, z);
    this.scene.add(nestObj);
    this.nests.push({ mesh: nestObj, position: new THREE.Vector3(x, 0, z), hasEgg: true });

    const eggMesh = GameModels.createEggModel(eggType);
    eggMesh.position.set(x, 0.45, z);
    this.scene.add(eggMesh);
    this.eggs.push({
      mesh: eggMesh,
      type: eggType,
      points: points,
      isBoss: isBoss,
      position: new THREE.Vector3(x, 0.45, z),
      nestIndex: this.nests.length - 1
    });
  }

  addBush(x, z, radius = 1.8) {
    const bush = GameModels.createBush(radius);
    bush.position.set(x, 0, z);
    this.scene.add(bush);
    this.bushes.push(bush);
  }

  addHayBale(x, z) {
    const bale = GameModels.createHayBale();
    bale.position.set(x, 0, z);
    bale.userData = { blocksVision: true, radius: 1.6 };
    this.scene.add(bale);
    this.obstacles.push(bale);
  }

  addFence(x, z, length = 4) {
    const fence = GameModels.createFence(length);
    fence.position.set(x, 0, z);
    fence.userData = { blocksVision: true, radius: length * 0.45 };
    this.scene.add(fence);
    this.obstacles.push(fence);
  }

  addTree(x, z) {
    const tree = GameModels.createTree();
    tree.position.set(x, 0, z);
    tree.userData = { blocksVision: true, radius: 1.2 };
    this.scene.add(tree);
    this.obstacles.push(tree);
  }

  // 3. Sistema de Entradas (Teclado, Mouse e Touch)
  setupInputs() {
    const handleKeyDown = (e) => {
      const k = e.key ? e.key.toLowerCase() : '';
      const code = e.code ? e.code.toLowerCase() : '';

      this.keys[k] = true;
      this.keys[code] = true;

      // Atalhos diretos
      if (k === ' ' || k === 'e' || code === 'space' || code === 'keye') {
        this.interact();
      } else if (k === 'q' || code === 'keyq') {
        this.throwDistraction();
      } else if (k === 'f' || code === 'keyf') {
        this.useSmokeBomb();
      } else if (k === 'c' || code === 'keyc' || k === 'control' || code === 'controlleft') {
        this.toggleCrouch();
      } else if (k === 'escape' || k === 'p' || code === 'keyp') {
        this.togglePause();
      }
    };

    const handleKeyUp = (e) => {
      const k = e.key ? e.key.toLowerCase() : '';
      const code = e.code ? e.code.toLowerCase() : '';
      this.keys[k] = false;
      this.keys[code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    document.addEventListener('keyup', handleKeyUp);

    // Botão Direito do Mouse para Isca
    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.isPlaying && !this.isPaused) {
        this.throwDistraction();
      }
    });

    // Restaurar foco do teclado ao clicar no canvas do jogo
    this.container.addEventListener('click', () => {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
        document.activeElement.blur();
      }
      window.focus();
    });

    // Touch Controls (Mobile)
    this.setupTouchControls();
  }

  setupTouchControls() {
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const touchOverlay = document.getElementById('touch-controls');
    if (isTouchDevice && touchOverlay) {
      touchOverlay.classList.add('active');
    }

    const joystickZone = document.getElementById('joystick-zone');
    const joystickThumb = document.getElementById('joystick-thumb');

    if (joystickZone && joystickThumb) {
      let touchId = null;
      let startX = 0, startY = 0;

      const onTouchStart = (e) => {
        const touch = e.changedTouches[0];
        touchId = touch.identifier;
        const rect = joystickZone.getBoundingClientRect();
        startX = rect.left + rect.width / 2;
        startY = rect.top + rect.height / 2;
        this.touchJoystick.active = true;
      };

      const onTouchMove = (e) => {
        if (!this.touchJoystick.active) return;
        for (let i = 0; i < e.changedTouches.length; i++) {
          const touch = e.changedTouches[i];
          if (touch.identifier === touchId) {
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;
            const dist = Math.hypot(dx, dy);
            const maxR = 40;
            const clampedDist = Math.min(dist, maxR);
            const angle = Math.atan2(dy, dx);

            const tx = Math.cos(angle) * clampedDist;
            const ty = Math.sin(angle) * clampedDist;

            joystickThumb.style.transform = `translate(${tx}px, ${ty}px)`;
            this.touchJoystick.deltaX = tx / maxR;
            this.touchJoystick.deltaY = ty / maxR;
          }
        }
      };

      const onTouchEnd = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === touchId) {
            this.touchJoystick.active = false;
            this.touchJoystick.deltaX = 0;
            this.touchJoystick.deltaY = 0;
            joystickThumb.style.transform = 'translate(0px, 0px)';
            touchId = null;
          }
        }
      };

      joystickZone.addEventListener('touchstart', onTouchStart, { passive: false });
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', onTouchEnd, { passive: false });
      window.addEventListener('touchcancel', onTouchEnd, { passive: false });
    }

    // Botões touch de ação
    document.getElementById('touch-sprint-btn')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.isSprinting = !this.isSprinting;
    });
    document.getElementById('touch-interact-btn')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.interact();
    });
    document.getElementById('touch-distract-btn')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.throwDistraction();
    });
    document.getElementById('touch-crouch-btn')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.toggleCrouch();
    });
  }

  // 4. Configuração dos Menus e Botões de Interface
  setupUI() {
    // Menu Inicial: Escolha de Fase
    const levelCards = document.querySelectorAll('.level-card');
    levelCards.forEach(card => {
      card.addEventListener('click', () => {
        levelCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        const lvl = card.getAttribute('data-level');
        this.selectedLevel = lvl === 'infinite' ? 'infinite' : parseInt(lvl);
      });
    });
    this.selectedLevel = 1;

    // Botão Iniciar Jogo
    document.getElementById('btn-start-game').addEventListener('click', () => {
      if (window.audioEngine) window.audioEngine.ensureContext();
      document.getElementById('menu-modal').classList.remove('active');
      this.isPlaying = true;
      this.isPaused = false;
      this.isGameOver = false;
      this.loadLevel(this.selectedLevel || 1);
    });

    // Botão de Opções
    document.getElementById('btn-open-settings').addEventListener('click', () => {
      document.getElementById('pause-modal').classList.remove('hidden');
      document.getElementById('pause-modal').classList.add('active');
    });

    // Modais de Vitória
    document.getElementById('btn-next-level').addEventListener('click', () => {
      document.getElementById('victory-modal').classList.remove('active');
      document.getElementById('victory-modal').classList.add('hidden');
      const nextLvl = typeof this.currentLevel === 'number' ? (this.currentLevel % 3) + 1 : 1;
      this.loadLevel(nextLvl);
    });

    document.getElementById('btn-retry-victory').addEventListener('click', () => {
      document.getElementById('victory-modal').classList.remove('active');
      document.getElementById('victory-modal').classList.add('hidden');
      this.loadLevel(this.currentLevel);
    });

    // Modais de Derrota (Game Over)
    document.getElementById('btn-try-again').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.remove('active');
      document.getElementById('gameover-modal').classList.add('hidden');
      this.loadLevel(this.currentLevel);
    });

    document.getElementById('btn-back-menu').addEventListener('click', () => {
      document.getElementById('gameover-modal').classList.remove('active');
      document.getElementById('gameover-modal').classList.add('hidden');
      document.getElementById('menu-modal').classList.add('active');
      this.isPlaying = false;
    });

    // Menu de Pausa
    document.getElementById('btn-resume-game').addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('btn-restart-from-pause').addEventListener('click', () => {
      this.togglePause();
      this.loadLevel(this.currentLevel);
    });

    document.getElementById('btn-exit-to-menu').addEventListener('click', () => {
      this.togglePause();
      document.getElementById('menu-modal').classList.add('active');
      this.isPlaying = false;
    });

    // Toggles de Áudio e Sombras
    const sfxBtn = document.getElementById('btn-toggle-sfx');
    sfxBtn.addEventListener('click', () => {
      const active = sfxBtn.classList.toggle('active');
      sfxBtn.textContent = active ? 'LIGADO' : 'MUTADO';
      if (window.audioEngine) window.audioEngine.setSfxEnabled(active);
    });

    const musicBtn = document.getElementById('btn-toggle-music');
    musicBtn.addEventListener('click', () => {
      const active = musicBtn.classList.toggle('active');
      musicBtn.textContent = active ? 'LIGADO' : 'MUTADO';
      if (window.audioEngine) window.audioEngine.setMusicEnabled(active);
    });

    const shadowBtn = document.getElementById('btn-toggle-shadows');
    shadowBtn.addEventListener('click', () => {
      this.shadowsEnabled = !this.shadowsEnabled;
      shadowBtn.classList.toggle('active', this.shadowsEnabled);
      shadowBtn.textContent = this.shadowsEnabled ? 'ALTO' : 'BAIXO';
      this.renderer.shadowMap.enabled = this.shadowsEnabled;
      this.dirLight.castShadow = this.shadowsEnabled;
    });

    // Atalhos de Habilidades no HUD
    document.getElementById('btn-ability-distract').addEventListener('click', () => this.throwDistraction());
    document.getElementById('btn-ability-smoke').addEventListener('click', () => this.useSmokeBomb());
    document.getElementById('btn-ability-crouch').addEventListener('click', () => this.toggleCrouch());

    // Hook Global para quando o monstro pegar o jogador
    window.onPlayerCaught = () => this.triggerGameOver();
  }

  // 5. Mecânicas de Jogabilidade: Interação, Roubo e Entrega
  interact() {
    if (!this.player || !this.isPlaying || this.isPaused || this.isGameOver) return;

    const playerPos = this.player.mesh.position;

    // 1. Checar se está na Zona Segura (Carrinho de Fuga) para Entregar Ovos
    const distToSafe = playerPos.distanceTo(this.safeZone.position);
    if (distToSafe < this.safeZone.radius) {
      if (this.backpack.length > 0) {
        this.deliverEggs();
        return;
      }
    }

    // 2. Checar se está perto de um ninho para Roubar Ovo
    if (this.backpack.length >= this.maxBackpackSlots) {
      this.showBanner('MOCHILA CHEIA! Leve os ovos ao Carrinho de Fuga!');
      return;
    }

    for (let i = 0; i < this.eggs.length; i++) {
      const egg = this.eggs[i];
      if (!egg.collected) {
        const distToEgg = playerPos.distanceTo(egg.position);
        if (distToEgg < 2.2) {
          this.stealEgg(egg, i);
          return;
        }
      }
    }
  }

  stealEgg(egg, index) {
    egg.collected = true;
    this.scene.remove(egg.mesh);
    this.backpack.push(egg);

    // Atualizar modelo do jogador com os ovos na mochila
    this.player.setCarriedEggs(this.backpack);

    // Áudio
    if (window.audioEngine) window.audioEngine.playEggPick(egg.type);

    this.showBanner(`OVO ROUBADO! +${egg.points} pts potenciais`);

    // Se for o Ovo Dourado ou o Guarda Adormecido estiver por perto, acorda com fúria!
    if (egg.isBoss || egg.type === 'golden') {
      this.guards.forEach(g => {
        if (g.state === 'SLEEPING') {
          g.wakeUp(this.player.mesh.position);
          g.triggerChase(this.player);
        }
      });
      this.showBanner('🚨 OVO DOURADO ROUBADO! O TITÃ DESPERTOU!');
    }

    this.updateHUD();
  }

  deliverEggs() {
    let earned = 0;
    this.backpack.forEach(egg => {
      earned += egg.points;
      this.eggsDelivered++;
    });

    this.score += earned;
    this.levelScore += earned;
    this.backpack = [];
    this.player.setCarriedEggs(this.backpack);

    // Efeitos de áudio e partículas
    if (window.audioEngine) window.audioEngine.playEggDeposit();
    this.spawnConfetti(this.safeZone.position);

    this.showBanner(`OVOS ENTREGUES COM SUCESSO! +${earned} PONTOS!`);
    this.updateHUD();

    // Checar vitória da fase
    if (this.eggsDelivered >= this.totalLevelEggs) {
      this.triggerVictory();
    }
  }

  // Habilidade: Jogar Isca (Distração)
  throwDistraction() {
    if (this.distractCooldown > 0 || !this.isPlaying || this.isPaused) return;
    this.distractCooldown = this.maxDistractCooldown;

    // Criar projétil
    const pebble = GameModels.createDistractionPebble();
    const startPos = this.player.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
    pebble.position.copy(startPos);
    this.scene.add(pebble);

    // Calcular direção à frente do jogador
    const forward = new THREE.Vector3();
    this.player.mesh.getWorldDirection(forward);
    const targetGround = startPos.clone().add(forward.multiplyScalar(9.0));
    targetGround.y = 0.2;

    this.projectiles.push({
      mesh: pebble,
      start: startPos,
      target: targetGround,
      progress: 0,
      duration: 0.65
    });

    if (window.audioEngine) window.audioEngine.playDistractionThrow();
  }

  // Habilidade: Bomba de Fumaça
  useSmokeBomb() {
    if (this.smokeCount <= 0 || !this.isPlaying || this.isPaused) return;
    this.smokeCount--;

    const smoke = GameModels.createSmokeCloud();
    smoke.position.copy(this.player.mesh.position);
    this.scene.add(smoke);

    this.particles.push({
      mesh: smoke,
      timer: 4.5,
      type: 'smoke'
    });

    // Atordoar guardas dentro do raio
    this.guards.forEach(g => g.applySmokeBomb(this.player.mesh.position, 6.0));

    if (window.audioEngine) window.audioEngine.playSmokeBomb();
    this.showBanner('💨 BOMBA DE FUMAÇA! GUARDIÕES ATORDOADOS!');
    this.updateHUD();
  }

  toggleCrouch() {
    this.isCrouching = !this.isCrouching;
    document.getElementById('btn-ability-crouch')?.classList.toggle('active-state', this.isCrouching);
  }

  togglePause() {
    if (!this.isPlaying || this.isGameOver) return;
    this.isPaused = !this.isPaused;
    const pauseModal = document.getElementById('pause-modal');
    if (this.isPaused) {
      pauseModal.classList.remove('hidden');
      pauseModal.classList.add('active');
    } else {
      pauseModal.classList.remove('active');
      pauseModal.classList.add('hidden');
    }
  }

  // 6. Atualização da Física e Movimento
  updatePlayerMovement(delta) {
    if (!this.player) return;

    let moveX = 0;
    let moveZ = 0;

    // Teclado (suporte a 'w', 'KeyW', maiúsculas e setas)
    if (this.keys['w'] || this.keys['keyw'] || this.keys['arrowup']) moveZ -= 1;
    if (this.keys['s'] || this.keys['keys'] || this.keys['arrowdown']) moveZ += 1;
    if (this.keys['a'] || this.keys['keya'] || this.keys['arrowleft']) moveX -= 1;
    if (this.keys['d'] || this.keys['keyd'] || this.keys['arrowright']) moveX += 1;

    // Touch Joystick
    if (this.touchJoystick.active) {
      moveX = this.touchJoystick.deltaX;
      moveZ = this.touchJoystick.deltaY;
    }

    const inputMag = Math.hypot(moveX, moveZ);

    // Corrida com Shift
    const shiftPressed = this.keys['shift'] || this.isSprinting;
    if (shiftPressed && inputMag > 0.1 && this.stamina > 5 && !this.isCrouching) {
      this.player.isSprinting = true;
      this.stamina = Math.max(0, this.stamina - delta * 24);
    } else {
      this.player.isSprinting = false;
      this.stamina = Math.min(this.maxStamina, this.stamina + delta * 14);
    }

    this.player.isCrouching = this.isCrouching;

    // Cálculo da Velocidade Efetiva
    let speed = this.playerSpeed;
    if (this.player.isSprinting) speed *= this.sprintMultiplier;
    if (this.player.isCrouching) speed *= this.crouchMultiplier;

    // Penalidade sutil de peso por carregar ovos raros
    if (this.backpack.length > 0) {
      speed *= (1 - this.backpack.length * 0.08);
    }

    if (inputMag > 0.05) {
      const dir = new THREE.Vector3(moveX, 0, moveZ).normalize();

      // Mover o jogador com colisão simples
      const nextPos = this.player.mesh.position.clone().addScaledVector(dir, speed * delta);

      // Limites da arena (-28 a 28)
      nextPos.x = Math.max(-28, Math.min(28, nextPos.x));
      nextPos.z = Math.max(-22, Math.min(26, nextPos.z));

      // Checagem de colisão contra obstáculos
      let canMove = true;
      for (let obs of this.obstacles) {
        const obsDist = nextPos.distanceTo(obs.position);
        if (obsDist < (obs.userData.radius || 1.4)) {
          canMove = false;
          break;
        }
      }

      if (canMove) {
        this.player.mesh.position.copy(nextPos);
      }

      // Rotação suave em direção ao movimento
      const targetAngle = Math.atan2(dir.x, dir.z);
      this.player.mesh.rotation.y = targetAngle;

      // Áudio de passos
      this.stepTimer = (this.stepTimer || 0) + delta;
      const stepRate = this.player.isSprinting ? 0.22 : (this.player.isCrouching ? 0.45 : 0.32);
      if (this.stepTimer >= stepRate) {
        this.stepTimer = 0;
        if (window.audioEngine) window.audioEngine.playFootstep(this.player.isSprinting, this.player.isCrouching);

        // Se estiver correndo, gera onda sonora visível no chão
        if (this.player.isSprinting && !this.isHidden) {
          this.spawnSoundWave(this.player.mesh.position, 8.0);
        }
      }
    }

    // Animação 3D dos membros do jogador
    this.player.updateAnimation(inputMag * (speed / this.playerSpeed), this.isCrouching, delta);

    // 7. Checar se o jogador está escondido dentro de uma Moita (Bush)
    this.checkHidingStatus();

    // 8. Câmera Suave seguindo o Jogador
    const targetCamPos = this.player.mesh.position.clone().add(new THREE.Vector3(0, 11, 13));
    this.camera.position.lerp(targetCamPos, 0.08);
    this.camera.lookAt(this.player.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)));
  }

  // Checagem de Esconderijo em Moitas
  checkHidingStatus() {
    let insideBush = false;
    for (let bush of this.bushes) {
      const dist = this.player.mesh.position.distanceTo(bush.position);
      if (dist < (bush.userData.radius || 1.8)) {
        insideBush = true;
        break;
      }
    }

    this.player.isHidden = insideBush;
    this.isHidden = insideBush;

    // Feedback visual do jogador ficando semi-transparente quando escondido
    this.player.mesh.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.transparent = true;
        child.material.opacity = insideBush ? 0.45 : 1.0;
      }
    });

    const hidingBadge = document.getElementById('hiding-badge');
    if (hidingBadge) {
      hidingBadge.classList.toggle('hidden', !insideBush);
    }
  }

  // 9. Atualização das Ondas Sonoras e Projéteis
  updateProjectiles(delta) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.progress += delta / p.duration;

      if (p.progress >= 1.0) {
        // Impacto da isca no chão
        this.scene.remove(p.mesh);
        this.spawnSoundWave(p.target, 12.0);
        if (window.audioEngine) window.audioEngine.playDistractionLand();

        // Atrair guardiões para o som da isca
        this.guards.forEach(g => g.attractToDistraction(p.target));

        this.projectiles.splice(i, 1);
      } else {
        // Arco parabólico do arremesso
        p.mesh.position.lerpVectors(p.start, p.target, p.progress);
        p.mesh.position.y += Math.sin(p.progress * Math.PI) * 3.5;
        p.mesh.rotation.x += delta * 12;
      }
    }

    // Ondas Sonoras no Chão
    for (let i = this.soundWaves.length - 1; i >= 0; i--) {
      const wave = this.soundWaves[i];
      wave.progress += delta / wave.duration;

      if (wave.progress >= 1.0) {
        this.scene.remove(wave.mesh);
        this.soundWaves.splice(i, 1);
      } else {
        const scale = wave.progress * wave.maxRadius;
        wave.mesh.scale.set(scale, scale, 1);
        wave.mesh.material.opacity = (1 - wave.progress) * 0.6;
      }
    }
  }

  spawnSoundWave(pos, maxRadius = 10.0) {
    const geo = new THREE.RingGeometry(0.9, 1.0, 32);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI * 0.5;
    mesh.position.set(pos.x, 0.06, pos.z);
    this.scene.add(mesh);

    this.soundWaves.push({
      mesh: mesh,
      position: pos.clone(),
      radius: maxRadius,
      maxRadius: maxRadius,
      progress: 0,
      duration: 0.85
    });
  }

  // Partículas de Fumaça e Confetes
  updateParticles(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.timer -= delta;

      if (pt.timer <= 0) {
        this.scene.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        if (pt.type === 'smoke') {
          pt.mesh.scale.multiplyScalar(1 + delta * 0.15);
          pt.mesh.children.forEach(c => {
            if (c.material) c.material.opacity = Math.max(0, pt.timer / 4.5 * 0.65);
          });
        } else if (pt.type === 'confetti') {
          pt.mesh.position.y += delta * 1.5;
          pt.mesh.rotation.y += delta * 3;
        }
      }
    }

    // Atualizar Vaga-lumes
    if (this.fireflies) {
      const pos = this.fireflies.geometry.attributes.position.array;
      const t = Date.now() * 0.0015;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += Math.sin(t + pos[i - 1]) * 0.005;
      }
      this.fireflies.geometry.attributes.position.needsUpdate = true;
    }

    // Animação de flutuação dos ovos e anéis de runas
    this.eggs.forEach(egg => {
      if (!egg.collected && egg.mesh) {
        egg.mesh.position.y = egg.mesh.userData.baseY + Math.sin(Date.now() * 0.003 + egg.position.x) * 0.08;
        if (egg.mesh.userData.runeRing) {
          egg.mesh.userData.runeRing.rotation.z += delta * 1.5;
        }
      }
    });
  }

  spawnConfetti(pos) {
    const group = new THREE.Group();
    const colors = [0xfbbf24, 0x10b981, 0x38bdf8, 0xef4444, 0xa855f7];
    for (let i = 0; i < 40; i++) {
      const geo = new THREE.PlaneGeometry(0.2, 0.2);
      const mat = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)],
        side: THREE.DoubleSide
      });
      const c = new THREE.Mesh(geo, mat);
      c.position.set((Math.random() - 0.5) * 3, 0.5 + Math.random() * 2, (Math.random() - 0.5) * 3);
      group.add(c);
    }
    group.position.copy(pos);
    this.scene.add(group);
    this.particles.push({ mesh: group, timer: 2.2, type: 'confetti' });
  }

  // 10. Atualização do HUD e Minimapa Tático
  updateHUD() {
    // Pontuação e Ovos
    document.getElementById('score-display').textContent = this.score.toLocaleString();
    document.getElementById('level-name-display').textContent = `FASE ${this.currentLevel}`;
    document.getElementById('eggs-count-display').textContent = `${this.eggsDelivered} / ${this.totalLevelEggs}`;

    // Vigor
    const staminaFill = document.getElementById('stamina-bar');
    const staminaText = document.getElementById('stamina-text');
    const stamPercent = Math.round((this.stamina / this.maxStamina) * 100);
    staminaFill.style.width = `${stamPercent}%`;
    staminaText.textContent = `${stamPercent}%`;

    // Medidor de Ruído
    const noiseWaves = document.getElementById('noise-waves');
    const noiseText = document.getElementById('noise-text');
    if (this.player.isSprinting && !this.isHidden) {
      noiseWaves.className = 'noise-waves active danger';
      noiseText.textContent = 'MUITO ALTO!';
    } else if (this.player.isCrouching || this.isHidden) {
      noiseWaves.className = 'noise-waves';
      noiseText.textContent = 'SILENCIOSO';
    } else {
      noiseWaves.className = 'noise-waves active';
      noiseText.textContent = 'NORMAL';
    }

    // Mochila Slots
    document.getElementById('backpack-weight-text').textContent = `${this.backpack.length}/${this.maxBackpackSlots} Ovos`;
    for (let s = 0; s < this.maxBackpackSlots; s++) {
      const slotEl = document.getElementById(`slot-${s}`);
      if (this.backpack[s]) {
        slotEl.className = 'egg-slot filled';
        const type = this.backpack[s].type;
        slotEl.textContent = type === 'golden' ? '👑' : (type === 'ruby' ? '🔥' : (type === 'emerald' ? '💎' : '🥚'));
      } else {
        slotEl.className = 'egg-slot empty';
        slotEl.textContent = '';
      }
    }

    // Cooldown da Distração
    const distCd = document.getElementById('distract-cooldown');
    if (this.distractCooldown > 0) {
      distCd.classList.remove('hidden');
      distCd.textContent = `${Math.ceil(this.distractCooldown)}s`;
    } else {
      distCd.classList.add('hidden');
    }

    // Contador de Fumaça
    document.getElementById('smoke-count').textContent = this.smokeCount;

    // Prompt de Interação no Centro
    this.updateInteractionPrompt();
  }

  updateInteractionPrompt() {
    const prompt = document.getElementById('interaction-prompt');
    const promptText = document.getElementById('prompt-text');

    if (!this.player) {
      prompt.classList.add('hidden');
      return;
    }

    const playerPos = this.player.mesh.position;

    // Checar Safe Zone
    if (playerPos.distanceTo(this.safeZone.position) < this.safeZone.radius && this.backpack.length > 0) {
      prompt.classList.remove('hidden');
      promptText.textContent = `Entregar ${this.backpack.length} Ovo(s) no Carrinho`;
      return;
    }

    // Checar Ninhos
    let nearNest = false;
    for (let egg of this.eggs) {
      if (!egg.collected && playerPos.distanceTo(egg.position) < 2.2) {
        prompt.classList.remove('hidden');
        promptText.textContent = `Roubar Ovo (${egg.points} pts)`;
        nearNest = true;
        break;
      }
    }

    if (!nearNest) {
      prompt.classList.add('hidden');
    }
  }

  // Medidor Global de Alerta dos Guardas
  updateGuardAlertHUD() {
    let maxAlert = 0;
    let anyChasing = false;

    this.guards.forEach(g => {
      if (g.alertMeter > maxAlert) maxAlert = g.alertMeter;
      if (g.state === 'CHASING') anyChasing = true;
    });

    const alertBar = document.getElementById('detection-bar-fill');
    const alertPercent = document.getElementById('detection-percent');
    const alertStatus = document.getElementById('detection-status-text');
    const alertIcon = document.getElementById('detection-icon');
    const vignette = document.getElementById('danger-vignette');

    alertBar.style.width = `${Math.round(maxAlert)}%`;
    alertPercent.textContent = `${Math.round(maxAlert)}%`;

    if (anyChasing || maxAlert >= 90) {
      alertBar.className = 'detection-bar-fill danger';
      alertStatus.textContent = 'EM PERSEGUIÇÃO!';
      alertStatus.style.color = '#ef4444';
      alertIcon.textContent = '🚨';
      vignette.classList.add('active');
    } else if (maxAlert >= 35) {
      alertBar.className = 'detection-bar-fill';
      alertStatus.textContent = 'SUSPEITO';
      alertStatus.style.color = '#f59e0b';
      alertIcon.textContent = '👁️';
      vignette.classList.remove('active');
    } else {
      alertBar.className = 'detection-bar-fill';
      alertStatus.textContent = 'DESPERCEBIDO';
      alertStatus.style.color = '#10b981';
      alertIcon.textContent = '💤';
      vignette.classList.remove('active');
    }
  }

  // Minimapa Radar 2D
  setupMinimap() {
    this.minimapCanvas = document.getElementById('minimap-canvas');
    if (!this.minimapCanvas) return;
    this.minimapCtx = this.minimapCanvas.getContext('2d');
  }

  renderMinimap() {
    if (!this.minimapCtx || !this.player) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Escala: arena de 60x60 mapeada para 130x130
    const toMapX = (worldX) => (worldX + 30) * (w / 60);
    const toMapY = (worldZ) => (worldZ + 30) * (h / 60);

    // 1. Zona Segura (Carrinho de Fuga)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(toMapX(this.safeZone.position.x), toMapY(this.safeZone.position.z), 6, 0, Math.PI * 2);
    ctx.stroke();

    // 2. Moitas de Esconderijo
    ctx.fillStyle = 'rgba(16, 185, 129, 0.4)';
    this.bushes.forEach(b => {
      ctx.beginPath();
      ctx.arc(toMapX(b.position.x), toMapY(b.position.z), 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Ovos nos Ninhos
    this.eggs.forEach(egg => {
      if (!egg.collected) {
        ctx.fillStyle = egg.type === 'golden' ? '#fbbf24' : (egg.type === 'ruby' ? '#ef4444' : '#10b981');
        ctx.beginPath();
        ctx.arc(toMapX(egg.position.x), toMapY(egg.position.z), 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 4. Guardas e Cones de Visão
    this.guards.forEach(g => {
      const gx = toMapX(g.mesh.position.x);
      const gy = toMapY(g.mesh.position.z);

      // Cone de visão no radar
      if (g.state !== 'SLEEPING') {
        const angle = g.mesh.rotation.y + Math.PI * 0.5;
        const fov = g.visionAngle;
        ctx.fillStyle = g.state === 'CHASING' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(245, 158, 11, 0.25)';
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.arc(gx, gy, 18, angle - fov * 0.5, angle + fov * 0.5);
        ctx.closePath();
        ctx.fill();
      }

      // Ponto do guarda
      ctx.fillStyle = g.state === 'CHASING' ? '#ef4444' : (g.state === 'SLEEPING' ? '#38bdf8' : '#f59e0b');
      ctx.beginPath();
      ctx.arc(gx, gy, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // 5. Jogador (Seta Verde)
    const px = toMapX(this.player.mesh.position.x);
    const py = toMapY(this.player.mesh.position.z);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // 11. Banners Flutuantes de Mensagem
  showBanner(text) {
    const banner = document.getElementById('floating-banner');
    const bannerText = document.getElementById('floating-banner-text');
    if (!banner || !bannerText) return;

    bannerText.textContent = text;
    banner.classList.remove('hidden');

    if (this.bannerTimer) clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => {
      banner.classList.add('hidden');
    }, 2800);
  }

  // 12. Telas de Fim de Jogo: Vitória & Derrota
  triggerVictory() {
    this.isPlaying = false;
    if (window.audioEngine) window.audioEngine.playVictory();

    document.getElementById('vic-eggs').textContent = `${this.eggsDelivered} / ${this.totalLevelEggs}`;
    document.getElementById('vic-score').textContent = `+${this.levelScore}`;
    document.getElementById('vic-stealth').textContent = '+500';
    document.getElementById('vic-time').textContent = `${Math.floor(this.levelTime)}s`;

    const victoryModal = document.getElementById('victory-modal');
    victoryModal.classList.remove('hidden');
    victoryModal.classList.add('active');
  }

  triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.isPlaying = false;

    if (window.audioEngine) {
      window.audioEngine.playGameOver();
      window.audioEngine.setChaseState(false);
    }

    const goEggs = document.getElementById('go-eggs');
    const goScore = document.getElementById('go-score');
    if (goEggs) goEggs.textContent = this.eggsDelivered;
    if (goScore) goScore.textContent = this.score;

    const quotes = [
      '"O Galo Titã bicou a sua cauda e recuperou os ovos sagrados!"',
      '"Você fez muito barulho ao correr! Os guardiões não perdoam."',
      '"Pego em flagrante com as patas na palha do ninho!"'
    ];
    const quoteEl = document.getElementById('gameover-quote');
    if (quoteEl) quoteEl.textContent = quotes[Math.floor(Math.random() * quotes.length)];

    const goModal = document.getElementById('gameover-modal');
    if (goModal) {
      goModal.classList.remove('hidden');
      void goModal.offsetWidth; // Força recálculo do DOM para disparar transição CSS
      goModal.classList.add('active');
    }
  }

  // 13. Loop de Animação Principal (60 FPS)
  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.1);

    if (this.isPlaying && !this.isPaused && !this.isGameOver) {
      this.levelTime += delta;

      // Diminuir período de graça inicial da infiltração
      if (this.gracePeriodTimer > 0) {
        this.gracePeriodTimer = Math.max(0, this.gracePeriodTimer - delta);
      }

      // Cooldown de Habilidades
      if (this.distractCooldown > 0) {
        this.distractCooldown = Math.max(0, this.distractCooldown - delta);
      }

      // Atualizar Jogador e Câmera
      this.updatePlayerMovement(delta);

      // Atualizar Guardas (IA)
      this.guards.forEach(guard => {
        guard.update(delta, this.player, this.obstacles, this.soundWaves);
      });

      // Atualizar Projéteis, Ondas e Partículas
      this.updateProjectiles(delta);
      this.updateParticles(delta);

      // Atualizar HUD e Radar
      this.updateHUD();
      this.updateGuardAlertHUD();
      this.renderMinimap();
    }

    // Renderizar Cena 3D
    this.renderer.render(this.scene, this.camera);
  }
}

// Inicializar Jogo quando o DOM estiver pronto
window.addEventListener('DOMContentLoaded', () => {
  window.game = new EggHeistGame();
});
