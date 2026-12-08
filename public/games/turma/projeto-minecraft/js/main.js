/**
 * Loop Principal do Jogo Minecraft Three.js
 * Gerencia iluminação dinâmica, ciclo dia/noite, nuvens flutuantes,
 * renderizador WebGL, câmera e inicialização completa
 */

class MinecraftApp {
  constructor() {
    this.initThree();
    this.initEnvironment();
    this.initGameSystems();
    this.initControls();
    this.setupWindowEvents();

    this.clock = new THREE.Clock();
    this.fpsCounter = 0;
    this.lastFpsUpdate = 0;
    this.currentFps = 60;

    // Ciclo Dia/Noite (tempo em segundos)
    this.dayTime = 0.25; // Começa de manhã (0 = Meia-noite, 0.25 = Amanhecer/Dia, 0.5 = Meio-dia)
    this.dayCycleSpeed = 0.005; // Velocidade do ciclo
    this.timePaused = false;

    // Inicia loop
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      250
    );

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    document.getElementById('canvas-container').appendChild(this.renderer.domElement);

    // Nevoeiro (Fog) estilizado do Minecraft
    this.skyColorDay = new THREE.Color(0x78a7ff);
    this.skyColorSunset = new THREE.Color(0xff884d);
    this.skyColorNight = new THREE.Color(0x0c101d);

    this.fog = new THREE.Fog(this.skyColorDay.getHex(), 35, 75);
    this.scene.fog = this.fog;
  }

  initEnvironment() {
    // 1. Luz Ambiente
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    this.scene.add(this.ambientLight);

    // 2. Luz do Sol (Direcional)
    this.sunLight = new THREE.DirectionalLight(0xfffae8, 0.95);
    this.sunLight.position.set(50, 80, 40);
    this.scene.add(this.sunLight);

    // 3. Sol Quadrado do Minecraft
    const sunGeo = new THREE.PlaneGeometry(16, 16);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xffffee,
      side: THREE.DoubleSide
    });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.scene.add(this.sunMesh);

    // 4. Lua Quadrada
    const moonGeo = new THREE.PlaneGeometry(12, 12);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xeeeeff,
      side: THREE.DoubleSide
    });
    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.scene.add(this.moonMesh);

    // 5. Nuvens volumétricas do Minecraft
    this.createClouds();
  }

  createClouds() {
    this.cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65
    });

    // Gera camada de nuvens quadradas a Y=40
    for (let x = -80; x <= 80; x += 16) {
      for (let z = -80; z <= 80; z += 16) {
        if (Math.sin(x * 0.1) * Math.cos(z * 0.1) > 0.1) {
          const cloudGeo = new THREE.BoxGeometry(14, 2.5, 14);
          const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
          cloudMesh.position.set(x, 40, z);
          this.cloudGroup.add(cloudMesh);
        }
      }
    }
    this.scene.add(this.cloudGroup);
  }

  initGameSystems() {
    // Geradores de recursos
    this.textureGen = new TextureGenerator();
    this.blockManager = new BlockManager(this.textureGen);
    this.sound = new SoundSystem();
    this.particles = new ParticleSystem(this.scene);

    // Mundo Voxel
    this.world = new World(this.scene, this.blockManager);
    this.world.generateWorld();

    // Jogador e Câmera
    this.player = new Player(this.camera, this.scene, this.world, this.sound, this.particles);

    // Sistema de Mobs (Criaturas e Inimigos)
    this.mobManager = new MobManager(this.scene, this.world, this.sound, this.particles);
    this.player.mobManager = this.mobManager;

    // Interface e Controles
    this.ui = new UIManager(this.player, this.world, this.blockManager, this.sound);
  }

  initControls() {
    // Botão de Alternar Modo de Jogo (Sobrevivência / Criativo)
    const modeBtn = document.getElementById('btn-gamemode');
    if (modeBtn) {
      modeBtn.addEventListener('click', () => {
        const nextMode = this.player.gameMode === 'survival' ? 'creative' : 'survival';
        this.player.setGameMode(nextMode);
        modeBtn.textContent = nextMode === 'survival' ? '⚔️ Sobrevivência' : '🏗️ Criativo';
      });
    }

    // Botão de Renascer (Tela de Morte)
    const respawnBtn = document.getElementById('btn-respawn');
    if (respawnBtn) {
      respawnBtn.addEventListener('click', () => {
        this.player.respawn();
      });
    }

    // Botão de Áudio
    const soundBtn = document.getElementById('btn-sound');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        this.sound.enabled = !this.sound.enabled;
        soundBtn.textContent = this.sound.enabled ? '🔊 Som: ON' : '🔇 Som: OFF';
      });
    }

    // Botão de Reiniciar Mundo
    const resetBtn = document.getElementById('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Deseja realmente gerar um novo mundo procedural? Suas construções atuais serão resetadas.')) {
          this.world.resetWorld();
          this.player.teleportToSpawn();
          window.showToast('Novo mundo gerado com sucesso!');
        }
      });
    }

    // Botão de Alternar Hora (Dia / Noite)
    const timeBtn = document.getElementById('btn-time');
    if (timeBtn) {
      timeBtn.addEventListener('click', () => {
        this.dayTime = (this.dayTime + 0.5) % 1.0;
        window.showToast(this.dayTime >= 0.25 && this.dayTime < 0.75 ? 'Sol colocado!' : 'Noite iniciada!');
      });
    }

    // Botão de Tela Cheia
    const fullBtn = document.getElementById('btn-fullscreen');
    if (fullBtn) {
      fullBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });
    }
  }

  setupWindowEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  updateDayNightCycle(delta) {
    if (!this.timePaused) {
      this.dayTime = (this.dayTime + this.dayCycleSpeed * delta) % 1.0;
    }

    // Ângulo orbital do Sol e da Lua
    const angle = this.dayTime * Math.PI * 2;
    const distance = 140;

    const sunX = Math.cos(angle) * distance;
    const sunY = Math.sin(angle) * distance;
    const sunZ = Math.sin(angle * 0.5) * 30;

    this.sunLight.position.set(sunX, sunY, sunZ);
    this.sunMesh.position.set(
      this.player.position.x + sunX,
      this.player.position.y + sunY,
      this.player.position.z + sunZ
    );
    this.sunMesh.lookAt(this.player.position);

    // Lua no lado oposto (180 graus)
    this.moonMesh.position.set(
      this.player.position.x - sunX,
      this.player.position.y - sunY,
      this.player.position.z - sunZ
    );
    this.moonMesh.lookAt(this.player.position);

    // Interpolação suave de cores do céu e da iluminação
    const sunElevation = Math.sin(angle); // 1 = meio-dia, -1 = meia-noite

    let skyCol = new THREE.Color();
    let ambientIntensity = 0.5;

    if (sunElevation > 0.2) {
      // Dia pleno
      skyCol.copy(this.skyColorDay);
      ambientIntensity = 0.65;
      this.sunLight.intensity = 1.0;
      this.sunLight.color.setHex(0xfffae8);
    } else if (sunElevation > -0.1) {
      // Pôr do sol / Amanhecer
      const t = (sunElevation + 0.1) / 0.3;
      skyCol.copy(this.skyColorSunset).lerp(this.skyColorDay, t);
      ambientIntensity = 0.35 + t * 0.3;
      this.sunLight.intensity = 0.6;
      this.sunLight.color.setHex(0xffaa55);
    } else {
      // Noite estrelada
      skyCol.copy(this.skyColorNight);
      ambientIntensity = 0.18; // Noite escura estilo Minecraft
      this.sunLight.intensity = 0.12;
      this.sunLight.color.setHex(0x5566aa); // Luz prateada da lua
    }

    // Ajusta efeitos visuais se o jogador estiver debaixo d'água (Submerso)
    const waterOverlay = document.getElementById('water-overlay');
    if (this.player && this.player.isUnderwater) {
      const underWaterColor = new THREE.Color(0x144070);
      this.scene.background = underWaterColor;
      this.fog.color.copy(underWaterColor);
      this.fog.near = 1;
      this.fog.far = 20;
      if (waterOverlay) waterOverlay.classList.add('active');
    } else {
      this.scene.background = skyCol;
      this.fog.color.copy(skyCol);
      this.fog.near = 35;
      this.fog.far = 75;
      if (waterOverlay) waterOverlay.classList.remove('active');
    }

    this.ambientLight.intensity = ambientIntensity;

    // Deslocamento suave das nuvens flutuantes
    if (this.cloudGroup) {
      this.cloudGroup.position.x = (this.cloudGroup.position.x + delta * 1.5) % 32;
    }

    // Formata hora para o F3
    const hours = Math.floor(this.dayTime * 24);
    const minutes = Math.floor((this.dayTime * 24 - hours) * 60);
    this.formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.1);

    // Atualiza FPS
    this.fpsCounter++;
    const now = performance.now();
    if (now - this.lastFpsUpdate >= 1000) {
      this.currentFps = this.fpsCounter;
      this.fpsCounter = 0;
      this.lastFpsUpdate = now;
    }

    // 1. Atualiza Ciclo Dia/Noite e Céu
    this.updateDayNightCycle(delta);

    // 2. Atualiza Jogador (Física, AABB, Raycasting e Câmera)
    this.player.update(delta);

    // 3. Atualiza Sistema de Partículas (Detritos e TNT)
    this.particles.update(delta);

    // 4. Atualiza Mobs (Inteligência Artificial, Animação e Perseguição)
    if (this.mobManager) {
      this.mobManager.update(delta, this.player);
    }

    // 5. Atualiza Interface (Debug F3 e HUD de Sobrevivência)
    this.ui.updateDebug(this.currentFps, this.formattedTime);
    this.ui.updateSurvivalHUD(this.player);

    // 6. Renderiza a cena 3D
    this.renderer.render(this.scene, this.camera);
  }
}

// Inicializa o jogo quando o DOM carregar
window.addEventListener('DOMContentLoaded', () => {
  window.app = new MinecraftApp();
});
