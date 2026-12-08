// ==========================================
// MOTOR PRINCIPAL DO JOGO 3D (THREE.JS)
// ==========================================

class Game3D {
  constructor() {
    this.container = document.getElementById('webgl-container');

    // 1. Criação do Cenário Three.js
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080614);
    this.scene.fog = new THREE.FogExp2(0x080614, 0.004);

    // 2. Câmera de Perspectiva 3D
    this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.cameraMode = 0; // 0: Chase Cam, 1: Close Cam, 2: Hood Cam
    this.cameraOffset = new THREE.Vector3(0, 3.8, -8.5);

    // 3. Renderizador WebGL de Alta Performance
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    // 4. Iluminação Cyberpunk
    this.setupLighting();

    // 5. Pista e Cenário
    this.road = new Road3D(this.scene);

    // 6. Dados e Estado do Jogo
    this.state = 'MENU'; // 'MENU', 'PLAYING', 'PAUSED', 'GAMEOVER'
    this.score = 0;
    this.distance = 0;
    this.coins = parseInt(localStorage.getItem('cyber_coins') || '200', 10);
    this.runCoins = 0;
    this.bestScore = parseInt(localStorage.getItem('cyber_best_score') || '0', 10);
    this.nearMissCount = 0;
    this.combo = 1;
    this.comboTimer = 0;

    // Física e Atributos do Carro do Jogador
    this.selectedCarIndex = parseInt(localStorage.getItem('cyber_selected_car') || '0', 10);
    this.playerSpeed = 0;       // km/h
    this.maxSpeed = 160;
    this.playerX = 0;           // Posição na pista (-9 a +9)
    this.playerZ = 0;           // Posição de avanço na rodovia
    this.tiltAngle = 0;
    this.nitro = 100;
    this.maxNitro = 100;
    this.isNitroActive = false;
    this.shieldTimer = 0;
    this.magnetTimer = 0;
    this.doubleScoreTimer = 0;
    this.isCrashed = false;

    // Câmera Shake
    this.shakeIntensity = 0;

    // Tráfego 3D
    this.traffic = [];
    this.trafficSpawnTimer = 0;

    // Controles
    this.inputs = {
      left: false,
      right: false,
      gas: true,
      brake: false,
      nitro: false
    };

    // Partículas 3D (Destroços de explosão)
    this.explosionParticles = [];

    // Inicialização dos Carros
    this.loadSaveData();
    this.createPlayerMesh();

    // Visores 3D do Menu e da Garagem
    this.setupPreviewRenderers();

    // Eventos e Interface
    this.setupEvents();
    this.updateHUD();
    this.updateGarageUI();

    // Loop
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  setupLighting() {
    // Luz ambiente cibernética
    const ambientLight = new THREE.AmbientLight(0x2a164d, 1.2);
    this.scene.add(ambientLight);

    // Luz Direcional Principal (Luar Neon / Sol Retrowave)
    const dirLight = new THREE.DirectionalLight(0x00f3ff, 1.4);
    dirLight.position.set(20, 40, 50);
    this.scene.add(dirLight);

    const pinkLight = new THREE.DirectionalLight(0xff007f, 0.9);
    pinkLight.position.set(-20, 25, -30);
    this.scene.add(pinkLight);
  }

  loadSaveData() {
    try {
      const savedCars = localStorage.getItem('cyber_cars_data_3d');
      if (savedCars) {
        const parsed = JSON.parse(savedCars);
        parsed.forEach((saved, idx) => {
          if (CAR_DATABASE_3D[idx]) {
            CAR_DATABASE_3D[idx].unlocked = saved.unlocked;
            CAR_DATABASE_3D[idx].upgrades = saved.upgrades;
          }
        });
      }
    } catch (e) {
      console.warn("Erro ao carregar dados salvos 3D:", e);
    }
  }

  saveGameData() {
    try {
      localStorage.setItem('cyber_coins', this.coins.toString());
      localStorage.setItem('cyber_best_score', this.bestScore.toString());
      localStorage.setItem('cyber_selected_car', this.selectedCarIndex.toString());
      const carsToSave = CAR_DATABASE_3D.map(c => ({
        id: c.id,
        unlocked: c.unlocked,
        upgrades: c.upgrades
      }));
      localStorage.setItem('cyber_cars_data_3d', JSON.stringify(carsToSave));
    } catch (e) {
      console.warn("Erro ao salvar dados 3D:", e);
    }
  }

  createPlayerMesh() {
    if (this.playerMesh) {
      this.scene.remove(this.playerMesh);
    }
    const carData = CAR_DATABASE_3D[this.selectedCarIndex];
    this.playerMesh = Car3DBuilder.createPlayerCar(carData);
    this.scene.add(this.playerMesh);

    // Calcula atributos com upgrades
    this.applyCarUpgrades();
  }

  applyCarUpgrades() {
    const carData = CAR_DATABASE_3D[this.selectedCarIndex];
    const stats = carData.baseStats;
    const up = carData.upgrades;

    this.maxSpeed = 150 + (stats.speed + up.speed * 6) * 1.4;
    this.accel = 0.45 + (stats.accel + up.accel * 6) * 0.008;
    this.handling = 0.22 + (stats.handling + up.handling * 6) * 0.003;
    this.maxNitro = 80 + (stats.nitro + up.nitro * 6) * 0.8;
    this.nitro = this.maxNitro;
  }

  setupEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      audio.init();
      if (e.repeat) return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.inputs.left = true;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.inputs.right = true;
          break;
        case 'ArrowUp':
        case 'KeyW':
          this.inputs.gas = true;
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.inputs.brake = true;
          break;
        case 'Space':
          e.preventDefault();
          this.inputs.nitro = true;
          if (this.state === 'PLAYING') audio.playNitroBlast();
          break;
        case 'KeyC':
          this.toggleCameraMode();
          break;
        case 'KeyP':
        case 'Escape':
          this.togglePause();
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.inputs.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.inputs.right = false;
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.inputs.brake = false;
          break;
        case 'Space':
          this.inputs.nitro = false;
          break;
      }
    });

    // Botão de Câmera no HUD
    document.getElementById('btn-camera-toggle').addEventListener('click', () => this.toggleCameraMode());

    // Botões Touch
    const bindTouch = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => {
        e.preventDefault();
        audio.init();
        this.inputs[prop] = true;
        if (prop === 'nitro' && this.state === 'PLAYING') audio.playNitroBlast();
      });
      el.addEventListener('touchend', (e) => {
        e.preventDefault();
        this.inputs[prop] = false;
      });
      el.addEventListener('mousedown', () => {
        audio.init();
        this.inputs[prop] = true;
        if (prop === 'nitro' && this.state === 'PLAYING') audio.playNitroBlast();
      });
      el.addEventListener('mouseup', () => {
        this.inputs[prop] = false;
      });
    };

    bindTouch('touch-left', 'left');
    bindTouch('touch-right', 'right');
    bindTouch('touch-gas', 'gas');
    bindTouch('touch-brake', 'brake');
    bindTouch('touch-nitro', 'nitro');
    document.getElementById('touch-cam').addEventListener('click', () => this.toggleCameraMode());

    // Botões de Menu e Navegação
    document.getElementById('btn-start').addEventListener('click', () => this.startGame());
    document.getElementById('btn-pause-toggle').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-resume').addEventListener('click', () => this.togglePause());
    document.getElementById('btn-restart-pause').addEventListener('click', () => this.startGame());
    document.getElementById('btn-quit-to-menu').addEventListener('click', () => this.returnToMenu());

    document.getElementById('btn-retry').addEventListener('click', () => this.startGame());
    document.getElementById('btn-gameover-menu').addEventListener('click', () => this.returnToMenu());
    document.getElementById('btn-gameover-garage').addEventListener('click', () => {
      this.hideAllModals();
      this.openGarage();
    });

    // Garagem
    document.getElementById('btn-open-garage').addEventListener('click', () => this.openGarage());
    document.getElementById('btn-close-garage').addEventListener('click', () => this.closeGarage());
    document.getElementById('btn-car-prev').addEventListener('click', () => this.navigateGarageCar(-1));
    document.getElementById('btn-car-next').addEventListener('click', () => this.navigateGarageCar(1));
    document.getElementById('btn-select-car').addEventListener('click', () => this.selectCurrentGarageCar());
    document.getElementById('btn-buy-car').addEventListener('click', () => this.buyCurrentGarageCar());

    // Upgrades
    document.getElementById('btn-upgrade-speed').addEventListener('click', () => this.upgradeStat('speed'));
    document.getElementById('btn-upgrade-accel').addEventListener('click', () => this.upgradeStat('accel'));
    document.getElementById('btn-upgrade-handling').addEventListener('click', () => this.upgradeStat('handling'));
    document.getElementById('btn-upgrade-nitro').addEventListener('click', () => this.upgradeStat('nitro'));

    // Como Jogar
    document.getElementById('btn-open-howtoplay').addEventListener('click', () => {
      document.getElementById('howtoplay-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-howtoplay').addEventListener('click', () => {
      document.getElementById('howtoplay-modal').classList.add('hidden');
    });

    // Alternar Sons e Músicas
    document.getElementById('btn-sound-toggle').addEventListener('click', (e) => {
      const active = audio.toggleSfx();
      e.target.classList.toggle('active', active);
      e.target.textContent = active ? '🔊 EFEITOS' : '🔇 MUDO';
    });

    document.getElementById('btn-music-toggle').addEventListener('click', (e) => {
      const active = audio.toggleMusic();
      e.target.classList.toggle('active', active);
      e.target.textContent = active ? '🎵 MÚSICA' : '🔇 MÚSICA OFF';
    });
  }

  toggleCameraMode() {
    this.cameraMode = (this.cameraMode + 1) % 3;
    const names = ['TRASEIRA', 'CINEMÁTICA', 'CAPÔ'];
    document.getElementById('btn-camera-toggle').textContent = `📷 ${names[this.cameraMode]} [C]`;
  }

  startGame() {
    this.hideAllModals();
    this.state = 'PLAYING';
    document.getElementById('hud').classList.remove('hidden');

    this.score = 0;
    this.distance = 0;
    this.runCoins = 0;
    this.nearMissCount = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.playerSpeed = 40;
    this.playerX = 0;
    this.playerZ = 0;
    this.tiltAngle = 0;
    this.isCrashed = false;
    this.playerMesh.visible = true;

    // Limpa tráfego anterior
    for (const t of this.traffic) {
      this.scene.remove(t.group);
    }
    this.traffic = [];
    this.road.clearItems();

    // Posiciona o carro do jogador
    this.playerMesh.position.set(0, 0, 0);
    this.playerMesh.rotation.set(0, 0, 0);

    audio.startEngine();
    audio.startMusic();
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      audio.stopEngine();
      document.getElementById('pause-modal').classList.remove('hidden');
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      audio.startEngine();
      document.getElementById('pause-modal').classList.add('hidden');
    }
  }

  returnToMenu() {
    this.hideAllModals();
    this.state = 'MENU';
    audio.stopEngine();
    document.getElementById('main-menu').classList.remove('hidden');
    this.updatePreviewCar();
  }

  hideAllModals() {
    document.querySelectorAll('.ui-screen').forEach(el => el.classList.add('hidden'));
  }

  // ================= GARAGEM E VISORES 3D =================
  setupPreviewRenderers() {
    // 1. Visor no Menu Principal (Preview 3D rotatório)
    const previewBox = document.getElementById('preview3d-container');
    if (previewBox) {
      this.previewScene = new THREE.Scene();
      this.previewCamera = new THREE.PerspectiveCamera(45, 220 / 140, 0.1, 100);
      this.previewCamera.position.set(3.5, 2.2, 5.0);
      this.previewCamera.lookAt(0, 0.4, 0);

      this.previewRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.previewRenderer.setSize(220, 140);
      previewBox.appendChild(this.previewRenderer.domElement);

      const pLight1 = new THREE.DirectionalLight(0x00f3ff, 2.0);
      pLight1.position.set(5, 5, 5);
      this.previewScene.add(pLight1);

      const pLight2 = new THREE.DirectionalLight(0xff007f, 1.5);
      pLight2.position.set(-5, 3, -5);
      this.previewScene.add(pLight2);
      this.previewScene.add(new THREE.AmbientLight(0x332244, 1.5));
    }

    // 2. Visor na Garagem (Turntable 3D)
    const garageBox = document.getElementById('garage3d-container');
    if (garageBox) {
      this.garageScene = new THREE.Scene();
      this.garageCamera = new THREE.PerspectiveCamera(45, 280 / 180, 0.1, 100);
      this.garageCamera.position.set(4.2, 2.4, 5.8);
      this.garageCamera.lookAt(0, 0.5, 0);

      this.garageRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.garageRenderer.setSize(280, 180);
      garageBox.appendChild(this.garageRenderer.domElement);

      const gLight1 = new THREE.DirectionalLight(0x00f3ff, 2.2);
      gLight1.position.set(5, 6, 5);
      this.garageScene.add(gLight1);

      const gLight2 = new THREE.DirectionalLight(0xff007f, 1.8);
      gLight2.position.set(-5, 4, -4);
      this.garageScene.add(gLight2);
      this.garageScene.add(new THREE.AmbientLight(0x332244, 1.5));
    }

    this.updatePreviewCar();
  }

  updatePreviewCar() {
    const carData = CAR_DATABASE_3D[this.selectedCarIndex];

    // Atualiza visor do menu
    if (this.previewScene) {
      if (this.menuPreviewMesh) this.previewScene.remove(this.menuPreviewMesh);
      this.menuPreviewMesh = Car3DBuilder.createPlayerCar(carData);
      this.previewScene.add(this.menuPreviewMesh);
    }

    // Atualiza visor da garagem
    if (this.garageScene) {
      if (this.garageCarMesh) this.garageScene.remove(this.garageCarMesh);
      this.garageCarMesh = Car3DBuilder.createPlayerCar(carData);
      this.garageScene.add(this.garageCarMesh);
    }

    document.getElementById('menu-car-name').textContent = carData.name;
    document.getElementById('menu-best-score').textContent = `${this.bestScore} PTS`;

    const stats = carData.baseStats;
    const up = carData.upgrades;
    document.getElementById('stat-speed').style.width = `${Math.min(100, stats.speed + up.speed * 8)}%`;
    document.getElementById('stat-accel').style.width = `${Math.min(100, stats.accel + up.accel * 8)}%`;
    document.getElementById('stat-handling').style.width = `${Math.min(100, stats.handling + up.handling * 8)}%`;
    document.getElementById('stat-nitro').style.width = `${Math.min(100, stats.nitro + up.nitro * 8)}%`;
  }

  openGarage() {
    this.state = 'GARAGE';
    document.getElementById('garage-modal').classList.remove('hidden');
    this.updateGarageUI();
  }

  closeGarage() {
    document.getElementById('garage-modal').classList.add('hidden');
    this.returnToMenu();
  }

  navigateGarageCar(dir) {
    this.selectedCarIndex = (this.selectedCarIndex + dir + CAR_DATABASE_3D.length) % CAR_DATABASE_3D.length;
    this.updateGarageUI();
    this.updatePreviewCar();
  }

  updateGarageUI() {
    const car = CAR_DATABASE_3D[this.selectedCarIndex];
    document.getElementById('garage-coins').textContent = this.coins;
    document.getElementById('garage-car-title').textContent = car.name;
    document.getElementById('garage-car-desc').textContent = car.desc;

    const up = car.upgrades;
    const stats = car.baseStats;
    document.getElementById('garage-stat-speed').style.width = `${Math.min(100, stats.speed + up.speed * 8)}%`;
    document.getElementById('garage-stat-accel').style.width = `${Math.min(100, stats.accel + up.accel * 8)}%`;
    document.getElementById('garage-stat-handling').style.width = `${Math.min(100, stats.handling + up.handling * 8)}%`;
    document.getElementById('garage-stat-nitro').style.width = `${Math.min(100, stats.nitro + up.nitro * 8)}%`;

    const cost = 200;
    const setupUpgradeBtn = (id, statKey) => {
      const btn = document.getElementById(id);
      if (car.upgrades[statKey] >= 5) {
        btn.textContent = 'MÁXIMO';
        btn.disabled = true;
      } else {
        btn.textContent = `UPGRADE (${cost} 🟡)`;
        btn.disabled = this.coins < cost || !car.unlocked;
      }
    };

    setupUpgradeBtn('btn-upgrade-speed', 'speed');
    setupUpgradeBtn('btn-upgrade-accel', 'accel');
    setupUpgradeBtn('btn-upgrade-handling', 'handling');
    setupUpgradeBtn('btn-upgrade-nitro', 'nitro');

    const btnSelect = document.getElementById('btn-select-car');
    const btnBuy = document.getElementById('btn-buy-car');

    if (car.unlocked) {
      btnSelect.classList.remove('hidden');
      btnBuy.classList.add('hidden');
      btnSelect.textContent = (this.selectedCarIndex === parseInt(localStorage.getItem('cyber_selected_car') || '0', 10)) ? 'CARRO EQUIPADO ✓' : 'EQUIPAR ESTE CARRO';
    } else {
      btnSelect.classList.add('hidden');
      btnBuy.classList.remove('hidden');
      btnBuy.textContent = `DESBLOQUEAR (${car.price} 🟡)`;
      btnBuy.disabled = this.coins < car.price;
    }
  }

  upgradeStat(statKey) {
    const car = CAR_DATABASE_3D[this.selectedCarIndex];
    const cost = 200;
    if (this.coins >= cost && car.upgrades[statKey] < 5) {
      this.coins -= cost;
      car.upgrades[statKey]++;
      audio.playPowerup();
      this.saveGameData();
      this.applyCarUpgrades();
      this.updateGarageUI();
      this.updatePreviewCar();
    }
  }

  buyCurrentGarageCar() {
    const car = CAR_DATABASE_3D[this.selectedCarIndex];
    if (this.coins >= car.price && !car.unlocked) {
      this.coins -= car.price;
      car.unlocked = true;
      audio.playPowerup();
      this.saveGameData();
      this.selectCurrentGarageCar();
      this.updateGarageUI();
    }
  }

  selectCurrentGarageCar() {
    const car = CAR_DATABASE_3D[this.selectedCarIndex];
    if (car.unlocked) {
      this.saveGameData();
      this.createPlayerMesh();
      this.updateGarageUI();
      this.updatePreviewCar();
    }
  }

  // ================= LOOP DO JOGO 3D =================
  loop(currentTime) {
    const delta = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    if (this.state === 'PLAYING') {
      this.updateGame(delta);
    } else if (this.state === 'MENU' || this.state === 'GARAGE') {
      // Gira o carro suavemente no menu e na garagem
      if (this.menuPreviewMesh) this.menuPreviewMesh.rotation.y += 0.015;
      if (this.garageCarMesh) this.garageCarMesh.rotation.y += 0.015;
    }

    // Renderiza visores menores se visíveis
    if (this.previewRenderer && (this.state === 'MENU')) {
      this.previewRenderer.render(this.previewScene, this.previewCamera);
    }
    if (this.garageRenderer && (this.state === 'GARAGE')) {
      this.garageRenderer.render(this.garageScene, this.garageCamera);
    }

    // Renderiza o mundo 3D principal
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this.loop(t));
  }

  updateGame(delta) {
    // 1. Física e Velocidade do Jogador
    let targetMax = this.maxSpeed;
    if (this.inputs.nitro && this.nitro > 5) {
      this.isNitroActive = true;
      targetMax *= 1.45;
      this.playerSpeed += this.accel * 2.2;
      this.nitro = Math.max(0, this.nitro - 0.7);
    } else {
      this.isNitroActive = false;
      this.nitro = Math.min(this.maxNitro, this.nitro + 0.07);
    }

    if (this.inputs.gas) {
      if (this.playerSpeed < targetMax) {
        this.playerSpeed += this.accel;
      }
    } else if (this.inputs.brake) {
      this.playerSpeed = Math.max(25, this.playerSpeed - 1.2);
    } else {
      if (this.playerSpeed > 50) this.playerSpeed -= 0.18;
    }

    // 2. Direção e Manobra
    let steerDir = 0;
    if (this.inputs.left) steerDir -= 1;
    if (this.inputs.right) steerDir += 1;

    this.playerX += steerDir * this.handling * (0.6 + (this.playerSpeed / this.maxSpeed) * 0.7);

    // Limites da pista com proteção nos guardrails laterais
    const bound = (this.road.roadWidth / 2) - 1.4;
    this.playerX = Math.max(-bound, Math.min(bound, this.playerX));

    // Inclinação visual da lataria nas curvas
    const targetTilt = -steerDir * 0.18;
    this.tiltAngle += (targetTilt - this.tiltAngle) * 0.15;

    // Avanço no eixo Z (mundo 3D)
    const forwardMovement = (this.playerSpeed * 0.065);
    this.playerZ += forwardMovement;

    // Atualiza posição e rotação do modelo 3D do jogador
    this.playerMesh.position.set(this.playerX, 0, this.playerZ);
    this.playerMesh.rotation.set(0, 0, this.tiltAngle);

    // Animação de rotação das rodas
    if (this.playerMesh.userData.wheels) {
      const wheelRotSpeed = forwardMovement * 0.8;
      this.playerMesh.userData.wheels.forEach(w => {
        w.tire.rotation.x += wheelRotSpeed;
        if (w.isFront) {
          w.hub.rotation.y = steerDir * 0.35;
        }
      });
    }

    // Jatos de chama do Nitro 3D
    if (this.playerMesh.userData.nitroFlames) {
      const showFlames = this.isNitroActive;
      this.playerMesh.userData.nitroFlames.forEach(f => {
        f.visible = showFlames;
        if (showFlames) {
          f.scale.set(1 + Math.random() * 0.4, 1 + Math.random() * 0.5, 1);
        }
      });
    }

    // Escudo Protetor 3D
    if (this.playerMesh.userData.shieldMesh) {
      this.playerMesh.userData.shieldMesh.visible = (this.shieldTimer > 0);
      if (this.shieldTimer > 0) {
        this.playerMesh.userData.shieldMesh.rotation.y += 0.05;
        this.playerMesh.userData.shieldMesh.rotation.z += 0.03;
      }
    }

    // 3. Atualização da Câmera 3D
    this.updateCamera();

    // 4. Áudio do Motor e Efeitos
    audio.updateEngine(this.playerSpeed / this.maxSpeed, this.isNitroActive);

    // 5. Linhas de Velocidade na Tela
    const speedLinesEl = document.getElementById('speed-lines');
    if (this.playerSpeed > 170 || this.isNitroActive) {
      speedLinesEl.classList.add('active');
    } else {
      speedLinesEl.classList.remove('active');
    }

    // 6. Atualiza Rodovia e Colecionáveis
    this.road.update(this.playerZ, { group: this.playerMesh, magnetTimer: this.magnetTimer });

    // 7. Spawn e Atualização do Tráfego
    this.updateTraffic();

    // 8. Coleta de Itens
    this.updateItemCollection();

    // 9. Pontuação e Distância
    const scoreMultiplier = (this.doubleScoreTimer > 0 ? 2 : 1) * this.combo;
    this.score += Math.floor((this.playerSpeed / 20) * scoreMultiplier);
    this.distance += (this.playerSpeed / 3600) * 1000 * delta * 2.8;

    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    if (this.shieldTimer > 0) this.shieldTimer--;
    if (this.magnetTimer > 0) this.magnetTimer--;
    if (this.doubleScoreTimer > 0) this.doubleScoreTimer--;

    // Partículas de explosão
    this.updateExplosionParticles();

    this.updateHUD();
  }

  updateCamera() {
    let targetPos, lookAtPos;

    if (this.cameraMode === 0) {
      // Câmera Traseira Padrão (Chase Cam com efeito de recuo no Nitro)
      const nitroBackoff = this.isNitroActive ? 1.8 : 0;
      targetPos = new THREE.Vector3(
        this.playerX * 0.7,
        3.6,
        this.playerZ - 8.2 - nitroBackoff
      );
      lookAtPos = new THREE.Vector3(this.playerX, 1.2, this.playerZ + 12);
    } else if (this.cameraMode === 1) {
      // Câmera Próxima de Ação
      targetPos = new THREE.Vector3(
        this.playerX * 0.85,
        2.2,
        this.playerZ - 5.5
      );
      lookAtPos = new THREE.Vector3(this.playerX, 1.0, this.playerZ + 15);
    } else {
      // Câmera no Capô / Cockpit
      targetPos = new THREE.Vector3(
        this.playerX,
        1.3,
        this.playerZ + 1.2
      );
      lookAtPos = new THREE.Vector3(this.playerX, 1.1, this.playerZ + 25);
    }

    // Suavização da Câmera (Lerp)
    this.camera.position.lerp(targetPos, 0.18);

    // Câmera Shake em batidas ou turbos
    if (this.shakeIntensity > 0) {
      this.camera.position.x += (Math.random() - 0.5) * this.shakeIntensity;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeIntensity;
      this.shakeIntensity *= 0.9;
      if (this.shakeIntensity < 0.05) this.shakeIntensity = 0;
    }

    this.camera.lookAt(lookAtPos);
  }

  updateTraffic() {
    this.trafficSpawnTimer++;
    const currentInterval = Math.max(35, 75 - Math.floor(this.playerSpeed / 12));
    if (this.trafficSpawnTimer > currentInterval) {
      this.trafficSpawnTimer = 0;
      const lane = Math.floor(Math.random() * 4);
      const laneX = this.road.getLaneX(lane);

      const roll = Math.random();
      let type = 'sedan';
      let speed = 55 + Math.random() * 20;
      if (roll < 0.4) type = 'sedan';
      else if (roll < 0.65) { type = 'sport'; speed = 75 + Math.random() * 25; }
      else if (roll < 0.85) { type = 'truck'; speed = 40 + Math.random() * 15; }
      else { type = 'police'; speed = 90 + Math.random() * 25; }

      const trafficMesh = Car3DBuilder.createTrafficCar(type);
      trafficMesh.position.set(laneX, 0, this.playerZ + 220); // Spawna bem à frente
      this.scene.add(trafficMesh);

      this.traffic.push({
        group: trafficMesh,
        type: type,
        speed: speed,
        lane: lane,
        nearMissRegistered: false
      });
    }

    // Atualiza movimento dos carros de tráfego
    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const tc = this.traffic[i];
      tc.group.position.z += tc.speed * 0.065;

      // Anima giroflex policial
      if (tc.type === 'police' && tc.group.userData.sirenLights) {
        const isBlue = Math.sin(Date.now() * 0.02) > 0;
        tc.group.userData.sirenLights[0].visible = isBlue;
        tc.group.userData.sirenLights[1].visible = !isBlue;
      }

      // Checa Colisão e Near Miss
      const dx = Math.abs(this.playerX - tc.group.position.x);
      const dz = Math.abs(this.playerZ - tc.group.position.z);

      // Colisão letal 3D (Hitbox)
      if (dx < 2.1 && dz < 4.2) {
        if (this.shieldTimer > 0) {
          // Escudo absorve
          this.shieldTimer = 0;
          this.shakeIntensity = 1.4;
          audio.playCrash();
          this.createExplosionAt(tc.group.position.x, 1, tc.group.position.z);
          this.scene.remove(tc.group);
          this.traffic.splice(i, 1);
          continue;
        } else {
          // Batida Fatal!
          this.handleGameOver();
          return;
        }
      }

      // Near Miss (Passou raspando sem bater)
      if (!tc.nearMissRegistered && dx < 3.8 && dz < 5.0) {
        tc.nearMissRegistered = true;
        this.handleNearMiss();
      }

      // Remove carros que ficaram muito para trás
      if (tc.group.position.z < this.playerZ - 40) {
        this.scene.remove(tc.group);
        this.traffic.splice(i, 1);
      }
    }
  }

  handleNearMiss() {
    this.nearMissCount++;
    this.combo = Math.min(5, this.combo + 1);
    this.comboTimer = 160;

    // Recarrega 20% do nitro
    this.nitro = Math.min(this.maxNitro, this.nitro + this.maxNitro * 0.2);

    const bonusPoints = 500 * this.combo;
    this.score += bonusPoints;

    audio.playNearMiss();
    this.shakeIntensity = 0.45;

    const nearMissBox = document.getElementById('near-miss-indicator');
    const comboEl = document.getElementById('near-miss-combo');
    comboEl.textContent = `x${this.combo}`;
    nearMissBox.classList.add('show');
    clearTimeout(this.nearMissTimeout);
    this.nearMissTimeout = setTimeout(() => nearMissBox.classList.remove('show'), 900);
  }

  updateItemCollection() {
    for (let i = this.road.items.length - 1; i >= 0; i--) {
      const item = this.road.items[i];
      const dx = Math.abs(this.playerX - item.group.position.x);
      const dz = Math.abs(this.playerZ - item.group.position.z);

      if (dx < 2.0 && dz < 2.5) {
        if (item.type === 'coin') {
          this.coins++;
          this.runCoins++;
          this.score += 200;
          audio.playCoin();
        } else if (item.type === 'nitro') {
          this.nitro = this.maxNitro;
          audio.playPowerup();
        } else if (item.type === 'shield') {
          this.shieldTimer = 600; // ~10s
          audio.playPowerup();
        } else if (item.type === 'magnet') {
          this.magnetTimer = 500;
          audio.playPowerup();
        }

        this.scene.remove(item.group);
        this.road.items.splice(i, 1);
      }
    }
  }

  createExplosionAt(x, y, z) {
    const geo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const colors = [0xff007f, 0x00f3ff, 0xffaa00, 0xffffff];

    for (let i = 0; i < 30; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colors[Math.floor(Math.random() * colors.length)] });
      const p = new THREE.Mesh(geo, mat);
      p.position.set(x, y, z);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        Math.random() * 1.8,
        (Math.random() - 0.5) * 1.5
      );

      this.scene.add(p);
      this.explosionParticles.push({ mesh: p, vel: vel, life: 60 });
    }
  }

  updateExplosionParticles() {
    for (let i = this.explosionParticles.length - 1; i >= 0; i--) {
      const ep = this.explosionParticles[i];
      ep.mesh.position.add(ep.vel);
      ep.mesh.rotation.x += 0.1;
      ep.mesh.rotation.y += 0.1;
      ep.vel.y -= 0.05; // Gravidade
      ep.life--;
      if (ep.life <= 0) {
        this.scene.remove(ep.mesh);
        this.explosionParticles.splice(i, 1);
      }
    }
  }

  handleGameOver() {
    this.state = 'GAMEOVER';
    this.isCrashed = true;
    this.shakeIntensity = 2.5;

    audio.playCrash();
    audio.stopEngine();

    this.createExplosionAt(this.playerX, 1, this.playerZ);
    this.playerMesh.visible = false;

    // Pisca tela
    const fxOverlay = document.getElementById('fx-overlay');
    fxOverlay.style.backgroundColor = 'rgba(255, 0, 80, 0.5)';
    setTimeout(() => { fxOverlay.style.backgroundColor = 'transparent'; }, 250);

    const isNewRecord = this.score > this.bestScore;
    if (isNewRecord) {
      this.bestScore = this.score;
    }
    this.saveGameData();

    setTimeout(() => {
      document.getElementById('hud').classList.add('hidden');
      document.getElementById('gameover-modal').classList.remove('hidden');

      document.getElementById('final-score').textContent = this.score.toLocaleString();
      document.getElementById('final-distance').textContent = `${(this.distance / 1000).toFixed(2)} km`;
      document.getElementById('final-nearmisses').textContent = this.nearMissCount;
      document.getElementById('final-coins').textContent = `${this.runCoins} 🟡`;
      document.getElementById('final-best').textContent = this.bestScore.toLocaleString();

      const newRecAlert = document.getElementById('new-record-alert');
      if (isNewRecord) {
        newRecAlert.classList.remove('hidden');
      } else {
        newRecAlert.classList.add('hidden');
      }
    }, 1200);
  }

  updateHUD() {
    document.getElementById('hud-score').textContent = this.score.toLocaleString();
    document.getElementById('hud-coins').textContent = this.runCoins;
    document.getElementById('hud-speed').textContent = Math.round(this.playerSpeed);
    document.getElementById('hud-distance').textContent = `${(this.distance / 1000).toFixed(1)} km`;

    const nitroPct = Math.round((this.nitro / this.maxNitro) * 100);
    document.getElementById('nitro-percent').textContent = `${nitroPct}%`;
    document.getElementById('nitro-bar').style.width = `${nitroPct}%`;

    const gear = Math.min(6, Math.max(1, Math.floor(this.playerSpeed / 38) + 1));
    document.getElementById('hud-gear').textContent = `MARCHA ${gear}`;

    const multTag = document.getElementById('hud-multiplier');
    multTag.textContent = `COMBO ${this.combo}.0x`;
    multTag.style.opacity = this.combo > 1 ? '1' : '0.4';

    const puContainer = document.getElementById('active-powerups');
    puContainer.innerHTML = '';
    if (this.shieldTimer > 0) {
      const p = document.createElement('div');
      p.className = 'powerup-pill';
      p.innerHTML = `🛡️ ESCUDO 3D (${Math.ceil(this.shieldTimer / 60)}s)`;
      puContainer.appendChild(p);
    }
    if (this.magnetTimer > 0) {
      const p = document.createElement('div');
      p.className = 'powerup-pill';
      p.innerHTML = `🧲 ÍMÃ (${Math.ceil(this.magnetTimer / 60)}s)`;
      puContainer.appendChild(p);
    }
  }
}

// Inicializa o jogo 3D
window.addEventListener('DOMContentLoaded', () => {
  window.game3d = new Game3D();
});
