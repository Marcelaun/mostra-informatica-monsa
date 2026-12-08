/**
 * Superbike GP - Main Game Engine
 * Loop principal, renderizador Three.js, câmeras dinâmicas e gerenciamento de estados
 */
class SuperbikeGame {
  constructor() {
    this.container = document.getElementById('game-container');

    // Estado do Jogo
    this.state = 'MENU'; // 'MENU' | 'COUNTDOWN' | 'RACING' | 'PAUSED' | 'FINISHED'
    this.gameMode = 'race'; // 'race' | 'timeattack' | 'freeride'
    this.totalLaps = 3;
    this.currentLap = 1;
    this.lapStartTime = 0;
    this.currentLapTime = 0;
    this.bestLapTime = 0;
    this.lapTimes = [];
    this.raceStartTime = 0;
    this.totalRaceTime = 0;
    this.topSpeedRecorded = 0;
    this.selectedColor = 0xe60000;

    // Three.js Core
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.clock = new THREE.Clock();

    // Módulos
    this.audio = new SoundEngine();
    window.gameAudio = this.audio;
    this.physics = new MotorcyclePhysics();
    this.playerModel = null;
    this.track = null;
    this.aiManager = null;
    this.hud = new HUDManager();

    // Câmeras: 0 = Chase Cam (3ª P), 1 = Cockpit/Helmet (1ª P), 2 = Nose Cam
    this.cameraMode = 0;
    this.cameraTarget = new THREE.Vector3();
    this.cameraPosition = new THREE.Vector3();

    // Entradas do Jogador
    this.inputs = {
      throttle: 0,
      brake: 0,
      steer: 0,
      reverse: false,
      handbrake: false,
      nitro: false
    };

    this.keys = {};

    // Sistema de Partículas (Fumaça de Pneu e Poeira)
    this.particles = [];
    this.particlePool = null;

    this.init();
  }

  init() {
    this.setupThree();
    this.setupLightsAndSky();
    this.setupTrackAndBikes();
    this.setupParticleSystem();
    this.setupInputs();
    this.setupUI();

    // Iniciar loop de animação
    window.addEventListener('resize', () => this.onWindowResize());
    requestAnimationFrame((t) => this.renderLoop(t));
  }

  setupThree() {
    // Cena 3D com neblina atmosférica
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c1322);
    this.scene.fog = new THREE.FogExp2(0x0c1322, 0.002);

    // Câmera
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(2.8, 1.4, 3.2);
    this.camera.lookAt(0, 0.7, 0);

    // Renderizador WebGL
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    this.container.appendChild(this.renderer.domElement);
  }

  setupLightsAndSky() {
    // Luz ambiente difusa
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.7);
    this.scene.add(ambientLight);

    // Luz hemisférica para iluminação realista de céu e solo
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x14532d, 0.6);
    this.scene.add(hemiLight);

    // Sol Direcional com Sombras Nítidas
    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.4);
    sunLight.position.set(120, 180, 100);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 400;

    const d = 120;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0005;

    this.scene.add(sunLight);
  }

  setupTrackAndBikes() {
    // 1. Gerar Pista e Cenário
    this.track = new TrackGenerator(this.scene);

    // 2. Criar Moto do Jogador
    this.playerModel = new MotorcycleModel(this.selectedColor, true);
    this.scene.add(this.playerModel.mesh);

    // Posição inicial no grid
    const startPoint = this.track.sampledPoints[0];
    this.physics.position.copy(startPoint.point);
    this.physics.position.y += 0.35;
    this.physics.heading = startPoint.heading;

    // Som de troca de marcha
    this.physics.onGearShift = () => {
      this.audio.playGearShift();
    };

    // 3. Gerenciador de Adversários IA
    this.aiManager = new AIRivalsManager(this.scene, this.track);
  }

  setupParticleSystem() {
    // Fumaça de pneu / drift / terra
    const particleCount = 120;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i++) {
      positions[i] = 0;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Textura circular suave para partículas
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,0.8)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const pTex = new THREE.CanvasTexture(canvas);
    const pMat = new THREE.PointsMaterial({
      size: 1.2,
      map: pTex,
      transparent: true,
      opacity: 0.4,
      depthWrite: false
    });

    this.particlePool = new THREE.Points(pGeo, pMat);
    this.scene.add(this.particlePool);

    this.particles = [];
    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1.0,
        size: 1.0
      });
    }
  }

  spawnParticle(pos, vel, color) {
    const p = this.particles.find(item => !item.active);
    if (!p) return;

    p.active = true;
    p.pos.copy(pos);
    p.vel.copy(vel);
    p.life = 0;
    p.maxLife = 0.5 + Math.random() * 0.4;
  }

  updateParticles(dt) {
    if (!this.particlePool) return;
    const posAttr = this.particlePool.geometry.attributes.position;

    // Gerar novas partículas na roda traseira se derrapando ou off-road
    if (this.physics.isDrifting || (this.physics.isOffTrack && this.physics.speed > 5)) {
      const rearWheelPos = this.physics.position.clone()
        .addScaledVector(new THREE.Vector3(Math.sin(this.physics.heading), 0, Math.cos(this.physics.heading)), -0.7);

      for (let k = 0; k < 2; k++) {
        const vel = new THREE.Vector3(
          (Math.random() - 0.5) * 1.5,
          0.8 + Math.random() * 1.5,
          (Math.random() - 0.5) * 1.5
        );
        this.spawnParticle(rearWheelPos, vel);
      }
    }

    this.particles.forEach((p, idx) => {
      if (p.active) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          posAttr.setXYZ(idx, 0, -100, 0);
        } else {
          p.pos.addScaledVector(p.vel, dt);
          posAttr.setXYZ(idx, p.pos.x, p.pos.y, p.pos.z);
        }
      } else {
        posAttr.setXYZ(idx, 0, -100, 0);
      }
    });

    posAttr.needsUpdate = true;
  }

  setupInputs() {
    // Teclado
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      // Atalhos instantâneos
      if (e.code === 'KeyC') {
        this.toggleCamera();
      } else if (e.code === 'KeyR') {
        this.physics.resetToTrack(this.track);
        this.hud.showAnnouncement("MOTO RECUPERADA!", 1200);
      } else if (e.code === 'Escape') {
        this.togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Controles Touch (Mobile)
    const touchMap = [
      { id: 'touch-accel', key: 'KeyW' },
      { id: 'touch-brake', key: 'KeyS' },
      { id: 'touch-left', key: 'KeyA' },
      { id: 'touch-right', key: 'KeyD' },
      { id: 'touch-nitro', key: 'ShiftLeft' }
    ];

    touchMap.forEach(item => {
      const btn = document.getElementById(item.id);
      if (btn) {
        btn.addEventListener('touchstart', (e) => {
          e.preventDefault();
          this.keys[item.key] = true;
        });
        btn.addEventListener('touchend', (e) => {
          e.preventDefault();
          this.keys[item.key] = false;
        });
      }
    });
  }

  processInputs() {
    // Suporte a Gamepad (Controles de Xbox / PlayStation via Gamepad API)
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gamepads[0];

    let throttle = 0;
    let brake = 0;
    let steer = 0;
    let nitro = false;
    let handbrake = false;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) throttle = 1.0;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) brake = 1.0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) steer = -1.0; // ESQUERDA = -1.0
    if (this.keys['KeyD'] || this.keys['ArrowRight']) steer = 1.0;  // DIREITA = +1.0
    if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) nitro = true;
    if (this.keys['Space']) handbrake = true;

    // Leitura analógica de controle USB/Bluetooth
    if (gp) {
      // Gatilho direito (RT) para acelerar, Gatilho esquerdo (LT) para frear
      if (gp.buttons[7] && gp.buttons[7].value > 0.05) throttle = Math.max(throttle, gp.buttons[7].value);
      if (gp.buttons[6] && gp.buttons[6].value > 0.05) brake = Math.max(brake, gp.buttons[6].value);

      // Direcional analógico esquerdo (Stick X: negativo = esquerda, positivo = direita)
      if (Math.abs(gp.axes[0]) > 0.1) steer = gp.axes[0];

      // Botão A (0) para Nitro
      if (gp.buttons[0] && gp.buttons[0].pressed) nitro = true;
      // Botão B (1) ou X (2) para freio de mão
      if (gp.buttons[1] && gp.buttons[1].pressed) handbrake = true;
    }

    this.inputs.throttle = throttle;
    this.inputs.brake = brake;
    this.inputs.steer = steer;
    this.inputs.reverse = brake > 0 && this.physics.speed < 0.5;
    this.inputs.nitro = nitro;
    this.inputs.handbrake = handbrake;
  }

  setupUI() {
    // Escolha do Modo
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.gameMode = btn.dataset.mode;
      });
    });

    // Escolha da Cor da Moto
    document.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        this.selectedColor = parseInt(dot.dataset.color);
        this.rebuildPlayerBike(this.selectedColor);
      });
    });

    // Botão Iniciar Jogo
    const btnStart = document.getElementById('btn-start');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        this.audio.init();
        this.audio.resume();
        this.startRace();
      });
    }

    // Botões do HUD
    document.getElementById('btn-cam')?.addEventListener('click', () => this.toggleCamera());
    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.physics.resetToTrack(this.track);
      this.hud.showAnnouncement("MOTO RECUPERADA!", 1200);
    });
    document.getElementById('btn-audio')?.addEventListener('click', (e) => {
      const isMuted = this.audio.toggleMute();
      e.target.textContent = isMuted ? "🔇 MUDO" : "🔊 SOM";
    });
    document.getElementById('btn-pause')?.addEventListener('click', () => this.togglePause());

    // Botões do Menu de Pausa
    document.getElementById('btn-resume')?.addEventListener('click', () => this.togglePause());
    document.getElementById('btn-restart')?.addEventListener('click', () => {
      document.getElementById('pause-screen').classList.add('hidden');
      this.startRace();
    });
    document.getElementById('btn-main-menu')?.addEventListener('click', () => this.returnToMenu());

    // Botões da Tela de Pódio
    document.getElementById('btn-play-again')?.addEventListener('click', () => {
      document.getElementById('finish-screen').classList.add('hidden');
      this.startRace();
    });
    document.getElementById('btn-finish-menu')?.addEventListener('click', () => {
      document.getElementById('finish-screen').classList.add('hidden');
      this.returnToMenu();
    });
  }

  rebuildPlayerBike(color) {
    if (this.playerModel) {
      this.scene.remove(this.playerModel.mesh);
    }
    this.playerModel = new MotorcycleModel(color, true);
    this.scene.add(this.playerModel.mesh);
  }

  startRace() {
    document.getElementById('start-screen').classList.remove('active');
    document.getElementById('start-screen').classList.add('hidden');
    this.hud.show();

    // Reset de física e voltas
    const startPoint = this.track.sampledPoints[0];
    this.physics.position.copy(startPoint.point);
    this.physics.position.y += 0.35;
    this.physics.heading = startPoint.heading;
    this.physics.speed = 0;
    this.physics.leanAngle = 0;
    this.physics.pitchAngle = 0;
    this.physics.currentGear = 1;
    this.physics.nitro = 100;
    this.physics.lap = 1;
    this.physics.splineProgress = 0;
    this.physics.totalDistance = 0;

    this.currentLap = 1;
    this.lapTimes = [];
    this.bestLapTime = 0;
    this.topSpeedRecorded = 0;

    // Inicializa a câmera imediatamente posicionada atrás da moto no grid
    const fwd = new THREE.Vector3(Math.sin(this.physics.heading), 0, Math.cos(this.physics.heading));
    this.cameraPosition.copy(this.physics.position).addScaledVector(fwd, -5.2).add(new THREE.Vector3(0, 2.4, 0));
    this.cameraTarget.copy(this.physics.position).addScaledVector(fwd, 6.0).add(new THREE.Vector3(0, 1.2, 0));
    this.camera.position.copy(this.cameraPosition);
    this.camera.lookAt(this.cameraTarget);

    // Reset dos Adversários
    this.aiManager.resetToGrid();

    // Estado de contagem regressiva
    this.state = 'COUNTDOWN';
    this.cameraMode = 0;

    this.hud.startCountdown(() => {
      this.state = 'RACING';
      this.raceStartTime = performance.now();
      this.lapStartTime = performance.now();
    });
  }

  togglePause() {
    if (this.state === 'RACING') {
      this.state = 'PAUSED';
      document.getElementById('pause-screen').classList.remove('hidden');
    } else if (this.state === 'PAUSED') {
      this.state = 'RACING';
      document.getElementById('pause-screen').classList.add('hidden');
    }
  }

  returnToMenu() {
    this.state = 'MENU';
    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('finish-screen').classList.add('hidden');
    document.getElementById('start-screen').classList.remove('hidden');
    document.getElementById('start-screen').classList.add('active');
    this.hud.hide();
  }

  toggleCamera() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    const names = ["VISÃO TRASEIRA (3ªP)", "COCKPIT / CAPACETE (1ªP)", "CÂMERA DE AÇÃO BAIXA"];
    this.hud.showAnnouncement(names[this.cameraMode], 1000);
  }

  updateLapTracking() {
    if (this.state !== 'RACING') return;

    const now = performance.now();
    this.currentLapTime = (now - this.lapStartTime) / 1000;

    // Se completou uma volta
    if (this.physics.lap > this.currentLap) {
      const finishedLapTime = this.currentLapTime;
      this.lapTimes.push(finishedLapTime);

      if (this.bestLapTime === 0 || finishedLapTime < this.bestLapTime) {
        this.bestLapTime = finishedLapTime;
        this.hud.showAnnouncement("⚡ MELHOR VOLTA! " + this.hud.formatTime(finishedLapTime), 2500);
      } else {
        this.hud.showAnnouncement("VOLTA " + this.currentLap + " COMPLETADA!", 2000);
      }

      this.currentLap = this.physics.lap;
      this.lapStartTime = now;

      // Anúncio da última volta
      if (this.gameMode === 'race' && this.currentLap === this.totalLaps) {
        this.hud.showAnnouncement("🔥 ÚLTIMA VOLTA! DÊ TUDO!", 2500);
      }

      // Fim da corrida após 3 voltas no modo GP
      if (this.gameMode === 'race' && this.currentLap > this.totalLaps) {
        this.finishRace();
      }
    }
  }

  finishRace() {
    this.state = 'FINISHED';
    this.totalRaceTime = (performance.now() - this.raceStartTime) / 1000;

    const rankInfo = this.aiManager.getAllRacersProgress(this.physics.totalDistance);

    // Exibir tela de pódio
    const podiumEl = document.getElementById('finish-screen');
    const posEl = document.getElementById('podium-position');
    const trophyEl = document.getElementById('podium-trophy');
    const titleEl = document.getElementById('podium-title');

    posEl.textContent = rankInfo.rank + "º LUGAR";

    if (rankInfo.rank === 1) {
      trophyEl.textContent = "🏆";
      titleEl.textContent = "VITÓRIA ESPETACULAR!";
    } else if (rankInfo.rank === 2) {
      trophyEl.textContent = "🥈";
      titleEl.textContent = "VICE-CAMPEÃO!";
    } else if (rankInfo.rank === 3) {
      trophyEl.textContent = "🥉";
      titleEl.textContent = "SUBIU AO PÓDIO!";
    } else {
      trophyEl.textContent = "🏁";
      titleEl.textContent = "CORRIDA CONCLUÍDA!";
    }

    document.getElementById('podium-total-time').textContent = this.hud.formatTime(this.totalRaceTime);
    document.getElementById('podium-best-lap').textContent = this.hud.formatTime(this.bestLapTime);
    document.getElementById('podium-top-speed').textContent = Math.round(this.topSpeedRecorded) + " KM/H";

    podiumEl.classList.remove('hidden');
  }

  updateCamera(dt) {
    const p = this.physics.position;
    const h = this.physics.heading;
    const speedRatio = Math.min(1.0, this.physics.speed / 70.0);

    // Vetores de direção da moto
    const fwd = new THREE.Vector3(Math.sin(h), 0, Math.cos(h));
    const up = new THREE.Vector3(0, 1, 0);

    let targetCamPos = new THREE.Vector3();
    let targetLookAt = new THREE.Vector3();

    if (this.cameraMode === 0) {
      // 1. Chase Cam Dinâmica (3ª Pessoa)
      // Afasta um pouco mais em alta velocidade para sensação de aceleração
      const dist = 5.2 + (speedRatio * 1.8) + (this.physics.isNitroActive ? 1.0 : 0);
      const height = 2.4 - (speedRatio * 0.4);

      targetCamPos.copy(p).addScaledVector(fwd, -dist).addScaledVector(up, height);
      // Ponto focal ligeiramente à frente do guidão
      targetLookAt.copy(p).addScaledVector(fwd, 6.0).addScaledVector(up, 1.2);

      // FOV dinâmico (efeito túnel de velocidade)
      const targetFOV = 62 + (speedRatio * 16) + (this.physics.isNitroActive ? 12 : 0);
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFOV, dt * 6.0);
      this.camera.updateProjectionMatrix();

      // Interpolação elástica da câmera
      this.cameraPosition.lerp(targetCamPos, dt * 10.0);
      this.cameraTarget.lerp(targetLookAt, dt * 12.0);

      this.camera.position.copy(this.cameraPosition);
      this.camera.lookAt(this.cameraTarget);
    }
    else if (this.cameraMode === 1) {
      // 2. Cockpit / Visão do Capacete do Piloto (1ª Pessoa)
      const headPos = p.clone().addScaledVector(fwd, 0.1).addScaledVector(up, 1.35);
      // Inclina junto com o piloto na curva
      headPos.addScaledVector(new THREE.Vector3(Math.cos(h), 0, -Math.sin(h)), this.physics.leanAngle * 0.2);

      targetCamPos.copy(headPos);
      targetLookAt.copy(headPos).addScaledVector(fwd, 20.0).addScaledVector(up, -0.2);

      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 75, dt * 8.0);
      this.camera.updateProjectionMatrix();

      this.camera.position.copy(targetCamPos);
      this.camera.lookAt(targetLookAt);
    }
    else {
      // 3. Ação Baixa / Bico da Moto
      const nosePos = p.clone().addScaledVector(fwd, 0.9).addScaledVector(up, 0.65);
      targetCamPos.copy(nosePos);
      targetLookAt.copy(nosePos).addScaledVector(fwd, 25.0);

      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, 80, dt * 8.0);
      this.camera.updateProjectionMatrix();

      this.camera.position.copy(targetCamPos);
      this.camera.lookAt(targetLookAt);
    }
  }

  renderLoop() {
    requestAnimationFrame((t) => this.renderLoop(t));

    const dt = this.clock.getDelta();

    if (this.state === 'RACING') {
      this.processInputs();
      this.physics.update(this.inputs, dt, this.track);

      // Registrar velocidade máxima atingida
      if (this.physics.speedKmh > this.topSpeedRecorded) {
        this.topSpeedRecorded = this.physics.speedKmh;
      }

      this.updateLapTracking();

      // Atualizar Adversários IA
      this.aiManager.update(dt, this.physics.position, true);

      // Atualizar Áudio
      this.audio.update(
        this.physics.rpm,
        this.inputs.throttle,
        this.physics.speedKmh,
        this.physics.isDrifting,
        this.physics.isNitroActive
      );
    } else if (this.state === 'COUNTDOWN') {
      // Processar aceleração e esterçamento no neutro durante a contagem
      this.processInputs();
      this.physics.updateGearsAndRPM(this.inputs.throttle, dt);
      this.physics.frontWheelSteer = THREE.MathUtils.lerp(this.physics.frontWheelSteer, -this.inputs.steer * 0.45, dt * 12);
      this.physics.leanAngle = THREE.MathUtils.lerp(this.physics.leanAngle, -this.inputs.steer * 0.35, dt * 9);
      this.audio.update(this.physics.rpm, this.inputs.throttle, 0, false, false);
      this.aiManager.update(dt, this.physics.position, false);
    } else if (this.state === 'MENU') {
      // Posiciona e foca a câmera na moto de exibição no menu inicial
      this.camera.position.set(2.8, 1.4, 3.2);
      this.camera.lookAt(0, 0.7, 0);
      if (this.playerModel) {
        this.playerModel.mesh.rotation.y += 0.01;
      }
    }

    // Atualizar Modelo 3D da moto do Jogador durante a corrida
    if (this.playerModel && this.state !== 'MENU') {
      this.playerModel.update(this.physics, dt);
    }

    // Atualizar Câmera e Partículas
    if (this.state !== 'MENU') {
      this.updateCamera(dt);
      this.updateParticles(dt);

      // Atualizar HUD e Minimapa
      const rankData = this.aiManager.getAllRacersProgress(this.physics.totalDistance);
      this.hud.update(
        this.physics,
        {
          currentLap: this.currentLap,
          totalLaps: this.totalLaps,
          currentLapTime: this.currentLapTime,
          bestLapTime: this.bestLapTime
        },
        rankData,
        this.track,
        this.aiManager.rivals
      );
    }

    // Renderizar Cena 3D
    this.renderer.render(this.scene, this.camera);
  }

  onWindowResize() {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}

// Inicializar quando o DOM estiver pronto
window.addEventListener('DOMContentLoaded', () => {
  window.superbikeGame = new SuperbikeGame();
});

