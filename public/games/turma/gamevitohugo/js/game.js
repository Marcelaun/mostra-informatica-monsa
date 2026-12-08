/**
 * GAME ENGINE PRINCIPAL: MOTO GRAU 244 (VITO HUGO)
 * Física de empinar, dosar freio traseiro, raspar a placa,
 * corte de giro, sistema de combos, garagem e partículas 2D.
 */

class MotoGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.fxCanvas = document.getElementById('fx-canvas');
    this.fxCtx = this.fxCanvas.getContext('2d');

    // Estado do Jogador e Pontos
    this.score = 0;
    this.cash = parseInt(localStorage.getItem('grau244_cash')) || 1500;
    this.unlockedBikes = JSON.parse(localStorage.getItem('grau244_unlocked')) || ['titan160'];
    this.currentBikeKey = localStorage.getItem('grau244_bike') || 'titan160';

    this.customOptions = {
      color: 0xdc2626,
      exhaust: 'original',
      hasPlate: true,
      hasMirrors: true,
      riderStyle: 'helmet'
    };

    // Física e Dinâmica da Moto
    this.speed = 0; // m/s
    this.speedKmh = 0;
    this.gear = 1;
    this.rpm = 1200;
    this.wheelieAngle = 0; // radianos (0 a 1.45 rad = ~83 graus)
    this.wheelieAngularVel = 0;
    this.steerAngle = 0;
    this.lateralVel = 0;
    this.isGrounded = true;
    this.isScraping = false;
    this.isCutting = false;
    this.isCrashed = false;
    this.inStoppie = false;

    // Manobras e Combos
    this.currentStuntName = 'ASFALTO LISO';
    this.stuntTimer = 0;
    this.comboMultiplier = 1;
    this.scrapeTime = 0;

    // Modo de Jogo
    this.gameMode = 'livre'; // 'livre', 'fuga', 'desafio'
    this.policeActive = false;

    // Teclas Pressionadas
    this.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      wheelie: false,
      rearBrake: false,
      corte: false,
      stunt1: false,
      stunt2: false
    };

    // Partículas de faíscas da placa
    this.sparks = [];

    // Setup Three.js
    this.initThree();
    this.initSceneObjects();
    this.initEventListeners();
    this.initGarageUI();
    this.updateHUD();

    // Loop
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080b12);
    this.scene.fog = new THREE.FogExp2(0x080b12, 0.009);

    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 400);
    this.camera.position.set(0, 3.2, 5.5);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Iluminação
    const hemiLight = new THREE.HemisphereLight(0xffeedd, 0x080820, 0.6);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.2);
    dirLight.position.set(15, 30, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 120;
    this.scene.add(dirLight);

    // Ajusta tamanho do canvas de efeitos 2D
    this.resizeCanvas();
    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  resizeCanvas() {
    this.fxCanvas.width = window.innerWidth;
    this.fxCanvas.height = window.innerHeight;
  }

  initSceneObjects() {
    // Cidade e Pista
    this.city = new CityEnvironment(this.scene);

    // Moto
    this.loadBike(this.currentBikeKey);
  }

  loadBike(bikeKey) {
    if (this.bikeMesh) {
      this.scene.remove(this.bikeMesh);
    }
    this.currentBikeKey = bikeKey;
    const bikeData = window.motoModels.bikeData[bikeKey];
    this.currentBikeData = bikeData;

    this.bikeMesh = window.motoModels.createBike(bikeKey, this.customOptions);
    this.bikeMesh.scale.set(bikeData.scale, bikeData.scale, bikeData.scale);
    this.bikeMesh.position.set(0, 0, 0);
    this.scene.add(this.bikeMesh);

    // Cache de referências de subpartes para animações rápidas
    this.steerMesh = this.bikeMesh.getObjectByName('steerGroup');
    this.frontWheel = this.bikeMesh.getObjectByName('frontWheel');
    this.rearWheel = this.bikeMesh.getObjectByName('rearWheel');
    this.riderMesh = this.bikeMesh.getObjectByName('riderRoot');
    this.scrapePoint = this.bikeMesh.getObjectByName('scrapePoint');

    // Atualiza áudio com o tipo de escape
    if (window.motoAudio) {
      window.motoAudio.setExhaust(this.customOptions.exhaust);
    }
  }

  // Controles de Teclado e Touch
  initEventListeners() {
    // Iniciar Jogo
    const btnStart = document.getElementById('btn-start-game');
    const introScreen = document.getElementById('intro-screen');
    btnStart.addEventListener('click', () => {
      introScreen.classList.add('hidden');
      if (window.motoAudio) {
        window.motoAudio.init();
        window.motoAudio.resume();
      }
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      if (window.motoAudio) window.motoAudio.resume();

      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.up = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;

      // Puxar o Grau (Shift ou Seta Cima + Espaço)
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.keys.wheelie = true;
      }
      // Freio Traseiro no pé (Espaço)
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.isCrashed) {
          this.respawn();
        } else {
          this.keys.rearBrake = true;
        }
      }
      // Corte de Giro (C)
      if (e.code === 'KeyC') {
        this.keys.corte = true;
      }
      // Buzina (H)
      if (e.code === 'KeyH') {
        if (window.motoAudio) window.motoAudio.playHorn();
      }
      // Manobras especiais no grau (1, 2)
      if (e.code === 'Digit1') this.keys.stunt1 = true;
      if (e.code === 'Digit2') this.keys.stunt2 = true;
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.up = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.down = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.wheelie = false;
      if (e.code === 'Space') this.keys.rearBrake = false;
      if (e.code === 'KeyC') this.keys.corte = false;
      if (e.code === 'Digit1') this.keys.stunt1 = false;
      if (e.code === 'Digit2') this.keys.stunt2 = false;
    });

    // Touch Buttons para Celular
    this.setupTouchButton('touch-gas', (val) => (this.keys.up = val));
    this.setupTouchButton('touch-wheelie', (val) => (this.keys.wheelie = val));
    this.setupTouchButton('touch-brake-rear', (val) => (this.keys.rearBrake = val));
    this.setupTouchButton('touch-corte', (val) => (this.keys.corte = val));
    this.setupTouchButton('touch-left', (val) => (this.keys.left = val));
    this.setupTouchButton('touch-right', (val) => (this.keys.right = val));

    // Botões do Top Bar
    document.getElementById('btn-sound').addEventListener('click', () => {
      if (window.motoAudio) {
        const isMuted = window.motoAudio.toggleMute();
        document.getElementById('btn-sound').innerText = isMuted ? '🔇' : '🔊';
      }
    });

    document.getElementById('btn-garage').addEventListener('click', () => {
      document.getElementById('garage-modal').classList.remove('hidden');
    });

    document.getElementById('garage-close-btn').addEventListener('click', () => {
      document.getElementById('garage-modal').classList.add('hidden');
    });

    document.getElementById('garage-start-btn').addEventListener('click', () => {
      document.getElementById('garage-modal').classList.add('hidden');
    });

    // Botão Modo de Jogo
    const btnMode = document.getElementById('btn-mode');
    btnMode.addEventListener('click', () => {
      if (this.gameMode === 'livre') {
        this.gameMode = 'fuga';
        btnMode.innerText = 'MODO: FUGA 🚨';
        document.getElementById('police-alert').classList.remove('hidden');
        setTimeout(() => document.getElementById('police-alert').classList.add('hidden'), 2500);
      } else {
        this.gameMode = 'livre';
        btnMode.innerText = 'MODO: LIVRE';
      }
    });

    // Botão de Respawn após tombo
    document.getElementById('btn-respawn').addEventListener('click', () => {
      this.respawn();
    });
  }

  setupTouchButton(id, callback) {
    const el = document.getElementById(id);
    if (!el) return;
    const startHandler = (e) => {
      e.preventDefault();
      if (window.motoAudio) window.motoAudio.resume();
      callback(true);
    };
    const endHandler = (e) => {
      e.preventDefault();
      callback(false);
    };
    el.addEventListener('mousedown', startHandler);
    el.addEventListener('mouseup', endHandler);
    el.addEventListener('touchstart', startHandler);
    el.addEventListener('touchend', endHandler);
  }

  // Respawn após queda
  respawn() {
    this.isCrashed = false;
    this.wheelieAngle = 0;
    this.wheelieAngularVel = 0;
    this.speed = 0;
    this.bikeMesh.position.y = 0;
    this.bikeMesh.rotation.set(0, 0, 0);
    document.getElementById('fall-modal').classList.add('hidden');
  }

  // Física completa da moto no frame
  updatePhysics(dt) {
    if (this.isCrashed) return;

    const data = this.currentBikeData;

    // 1. ACELERAÇÃO & FREIO DIANTEIRO / TRASEIRO
    if (this.keys.up) {
      const topSpeedMs = data.maxSpeed / 3.6;
      if (this.speed < topSpeedMs) {
        this.speed += data.accel * dt;
      }
    } else if (this.keys.down) {
      // Freio dianteiro
      this.speed = Math.max(0, this.speed - 35 * dt);
    } else {
      // Fricção natural do asfalto e ar
      this.speed = Math.max(0, this.speed - 6 * dt);
    }

    // Freio Traseiro (Espaço) - Essencial para controlar o grau!
    if (this.keys.rearBrake) {
      this.speed = Math.max(0, this.speed - 22 * dt);
    }

    this.speedKmh = Math.round(this.speed * 3.6);

    // 2. RPM E MARCHA
    const maxRpm = 11500;
    const idleRpm = 1400;

    if (this.keys.corte) {
      // Corte de giro instantâneo
      this.rpm = maxRpm;
      this.isCutting = true;
    } else {
      this.isCutting = false;
      const speedRatio = Math.min(1, this.speed / (data.maxSpeed / 3.6));
      this.rpm = idleRpm + (maxRpm - idleRpm) * Math.min(1, (speedRatio * 2.8) % 1);
    }

    // Calcula marcha estimada
    if (this.speedKmh < 2) this.gear = 'N';
    else if (this.speedKmh < 35) this.gear = '1';
    else if (this.speedKmh < 60) this.gear = '2';
    else if (this.speedKmh < 90) this.gear = '3';
    else if (this.speedKmh < 120) this.gear = '4';
    else if (this.speedKmh < 155) this.gear = '5';
    else this.gear = '6';

    // 3. FÍSICA DO GRAU (WHEELIE)
    // Puxada no grau depende da velocidade e do torque
    const maxWheelieAngle = 1.48; // ~85 graus (quase 90 graus, ponto crítico de tombo)
    const scrapeAngle = 1.25; // ~72 graus (onde a placa encosta no asfalto)

    if (this.keys.wheelie && this.speed > 2) {
      // Força de empinada (torque na roda traseira)
      const liftPower = 2.4 * data.wheelieBalance;
      this.wheelieAngularVel += liftPower * dt;
    }

    // Freio traseiro abaixa a frente rapidamente!
    if (this.keys.rearBrake) {
      this.wheelieAngularVel -= 5.5 * dt;
    }

    // Gravidade puxa a moto de volta para o chão se não estiver sustentada
    const gravityTorque = Math.cos(this.wheelieAngle) * 2.2;
    this.wheelieAngularVel -= gravityTorque * dt;

    // Amortecimento
    this.wheelieAngularVel *= 0.94;
    this.wheelieAngle += this.wheelieAngularVel * dt;

    // Limites de chão e queda
    if (this.wheelieAngle <= 0) {
      this.wheelieAngle = 0;
      this.wheelieAngularVel = 0;
    }

    // RASPANDO A PLACA?
    if (this.wheelieAngle >= scrapeAngle && this.wheelieAngle < maxWheelieAngle) {
      this.isScraping = true;
      this.scrapeTime += dt;
      this.spawnSparks();
      // Resistência ao atrito da placa
      this.wheelieAngularVel -= 1.8 * dt;
    } else {
      this.isScraping = false;
    }

    // CAPOTOU PRA TRÁS?
    if (this.wheelieAngle >= maxWheelieAngle) {
      this.triggerCrash('Empinou demais e virou pra trás!');
      return;
    }

    // 4. DIREÇÃO LATERAL (CURVAS)
    let steerInput = 0;
    if (this.keys.left) steerInput -= 1;
    if (this.keys.right) steerInput += 1;

    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, steerInput * 0.4, 0.15);
    this.lateralVel = -this.steerAngle * (this.speed * 0.4);

    // Movimentação no espaço 3D (Z negativo = para frente)
    this.bikeMesh.position.z -= this.speed * dt;
    this.bikeMesh.position.x += this.lateralVel * dt;

    // Limite das bordas da rua
    const maxRoadX = 5.8;
    this.bikeMesh.position.x = THREE.MathUtils.clamp(this.bikeMesh.position.x, -maxRoadX, maxRoadX);

    // Rotações visuais da moto
    // Inclinação no grau (X)
    this.bikeMesh.rotation.x = this.wheelieAngle;
    // Inclinação na curva (Z)
    this.bikeMesh.rotation.z = -this.steerAngle * 0.4;
    // Rotação do guidão
    if (this.steerMesh) {
      this.steerMesh.rotation.y = -this.steerAngle;
    }

    // Giro das rodas
    const wheelRotSpeed = this.speed * 3.5 * dt;
    if (this.rearWheel) this.rearWheel.rotation.x += wheelRotSpeed;
    if (this.frontWheel && this.wheelieAngle < 0.1) this.frontWheel.rotation.x += wheelRotSpeed;

    // Animação de postura do piloto
    this.updateRiderPose();

    // Atualização do Áudio
    if (window.motoAudio) {
      window.motoAudio.updateEngine(this.rpm, this.isCutting);
      window.motoAudio.setScraping(this.isScraping);
    }

    // Atualiza a cidade (recicla blocos de rua e atualiza trânsito)
    this.city.update(this.bikeMesh.position.z);

    // Checagem de colisões com trânsito
    this.checkCollisions();

    // Sistema de Pontuação e Manobras
    this.updateScoreSystem(dt);
  }

  // Animação dinâmica do piloto (levanta o pé, joga o corpo pra trás no grau)
  updateRiderPose() {
    if (!this.riderMesh) return;

    const armL = this.riderMesh.getObjectByName('armLeft');
    const armR = this.riderMesh.getObjectByName('armRight');
    const legL = this.riderMesh.getObjectByName('legLeft');
    const legR = this.riderMesh.getObjectByName('legRight');

    if (this.wheelieAngle > 0.4) {
      // Inclinando corpo para trás
      this.riderMesh.position.z = -0.45;

      if (this.keys.stunt1 && legL) {
        // Manobra "Pé na Frente / Grau de Quebrada"
        legL.rotation.x = -1.2;
        this.currentStuntName = 'NO GRAU COM O PÉ';
      } else if (this.keys.stunt2 && armL) {
        // "Uma mão só no guidão"
        armL.rotation.x = 0;
        armL.position.y = 0.8;
        this.currentStuntName = 'GRAU SEM AS MÃOS';
      } else if (this.isScraping) {
        this.currentStuntName = '💥 RASPA A PLACA!';
      } else {
        this.currentStuntName = 'CHAMA NO GRAU 244';
      }
    } else {
      this.riderMesh.position.z = -0.35;
      if (legL) legL.rotation.x = 0.6;
      if (armL) {
        armL.rotation.x = 1.1;
        armL.position.y = 0.52;
      }
      this.currentStuntName = this.speedKmh > 10 ? 'ACELERANDO' : 'ASFALTO LISO';
    }
  }

  // Verifica colisões com carros civis ou viatura
  checkCollisions() {
    const motoPos = this.bikeMesh.position;
    const cars = this.city.trafficCars;

    for (let car of cars) {
      const dx = Math.abs(motoPos.x - car.position.x);
      const dz = Math.abs(motoPos.z - car.position.z);

      if (dx < 1.4 && dz < 2.5) {
        this.triggerCrash('Bateu na traseira do carro!');
        return;
      }
    }
  }

  // Gatilho de queda / acidente
  triggerCrash(reason) {
    this.isCrashed = true;
    if (window.motoAudio) window.motoAudio.playCrash();

    // Alerta de queda e ganhos
    const earnedPoints = Math.floor(this.stuntTimer * 10 * this.comboMultiplier);
    const earnedCash = Math.floor(earnedPoints * 0.15);
    this.cash += earnedCash;
    this.saveData();

    document.getElementById('fall-desc').innerText = reason;
    document.getElementById('fall-points').innerText = earnedPoints;
    document.getElementById('fall-cash').innerText = `+ R$ ${earnedCash}`;
    document.getElementById('fall-modal').classList.remove('hidden');

    this.comboMultiplier = 1;
    this.stuntTimer = 0;
    this.updateHUD();
  }

  // Sistema de Pontuação, Manobras e Combos
  updateScoreSystem(dt) {
    const stuntAlert = document.getElementById('stunt-alert');
    const scrapeAlert = document.getElementById('scrape-alert');
    const corteAlert = document.getElementById('corte-alert');
    const comboEl = document.getElementById('combo-multiplier');

    if (this.wheelieAngle > 0.3) {
      this.stuntTimer += dt;
      // Multiplicador sobe quanto mais tempo mantiver o grau
      this.comboMultiplier = 1 + Math.floor(this.stuntTimer / 2);

      const pts = Math.round(50 * this.comboMultiplier * dt);
      this.score += pts;

      stuntAlert.classList.remove('hidden');
      comboEl.classList.remove('hidden');
      comboEl.innerText = `x${this.comboMultiplier}`;

      if (this.isScraping) {
        scrapeAlert.classList.remove('hidden');
        this.score += Math.round(150 * dt);
      } else {
        scrapeAlert.classList.add('hidden');
      }
    } else {
      if (this.stuntTimer > 0) {
        // Concluiu manobra com sucesso e aterrisou perfeito!
        const bonusCash = Math.floor(this.stuntTimer * 8 * this.comboMultiplier);
        this.cash += bonusCash;
        this.saveData();
        if (window.motoAudio && bonusCash > 10) window.motoAudio.playStuntScore();
      }
      this.stuntTimer = 0;
      this.comboMultiplier = 1;
      stuntAlert.classList.add('hidden');
      scrapeAlert.classList.add('hidden');
      comboEl.classList.add('hidden');
    }

    if (this.isCutting) {
      corteAlert.classList.remove('hidden');
    } else {
      corteAlert.classList.add('hidden');
    }

    this.updateHUD();
  }

  // Atualiza painel e velocímetro
  updateHUD() {
    document.getElementById('score-val').innerText = this.score.toLocaleString('pt-BR');
    document.getElementById('cash-val').innerText = `R$ ${this.cash.toLocaleString('pt-BR')}`;
    document.getElementById('stunt-val').innerText = this.currentStuntName;

    // Velocímetro e Tacômetro
    document.getElementById('speed-val').innerText = this.speedKmh;
    document.getElementById('gear-val').innerText = this.gear;

    // RPM fill (0 a 100%)
    const rpmPercent = Math.min(100, (this.rpm / 11500) * 100);
    const rpmFill = document.getElementById('rpm-bar-fill');
    if (rpmFill) rpmFill.style.width = `${rpmPercent}%`;

    const shiftLight = document.getElementById('shift-light');
    if (shiftLight) {
      if (this.rpm > 10500) shiftLight.classList.add('active');
      else shiftLight.classList.remove('active');
    }

    // Ponteiro do Medidor de Grau (0 a 100%)
    const pointer = document.getElementById('gauge-pointer');
    if (pointer) {
      const anglePercent = Math.min(100, (this.wheelieAngle / 1.45) * 100);
      pointer.style.left = `${anglePercent}%`;
    }
  }

  // Partículas 2D de faíscas ao raspar a placa no asfalto
  spawnSparks() {
    if (!this.scrapePoint) return;

    // Projeta o ponto 3D na tela 2D
    const pos = new THREE.Vector3();
    this.scrapePoint.getWorldPosition(pos);
    pos.project(this.camera);

    const screenX = ((pos.x + 1) * window.innerWidth) / 2;
    const screenY = ((-pos.y + 1) * window.innerHeight) / 2;

    for (let i = 0; i < 4; i++) {
      this.sparks.push({
        x: screenX + (Math.random() - 0.5) * 15,
        y: screenY + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 6 - 2,
        life: 1.0,
        decay: 0.05 + Math.random() * 0.05,
        color: Math.random() > 0.4 ? '#ffb703' : '#ff0055',
        size: 2.5 + Math.random() * 3.5
      });
    }
  }

  drawSparks() {
    this.fxCtx.clearRect(0, 0, this.fxCanvas.width, this.fxCanvas.height);

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.4; // gravidade na faísca
      p.life -= p.decay;

      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }

      this.fxCtx.fillStyle = p.color;
      this.fxCtx.shadowColor = p.color;
      this.fxCtx.shadowBlur = 8;
      this.fxCtx.beginPath();
      this.fxCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      this.fxCtx.fill();
    }
  }

  // Garagem: Seleção de motos, compra e customização
  initGarageUI() {
    const container = document.getElementById('bike-cards');
    container.innerHTML = '';

    const bikes = window.motoModels.bikeData;
    for (let key in bikes) {
      const b = bikes[key];
      const isUnlocked = this.unlockedBikes.includes(key);
      const isSelected = this.currentBikeKey === key;

      const card = document.createElement('div');
      card.className = `bike-card ${isSelected ? 'selected' : ''}`;
      card.innerHTML = `
        <div class="bike-icon">🏍️</div>
        <div class="bike-name">${b.name}</div>
        <div class="bike-desc">${b.desc}</div>
        <div class="bike-price">${isUnlocked ? 'GARAGEM' : `R$ ${b.price.toLocaleString('pt-BR')}`}</div>
      `;

      card.addEventListener('click', () => {
        if (isUnlocked) {
          this.loadBike(key);
          this.initGarageUI();
        } else {
          if (this.cash >= b.price) {
            this.cash -= b.price;
            this.unlockedBikes.push(key);
            this.saveData();
            this.loadBike(key);
            this.initGarageUI();
          } else {
            alert('Grana insuficiente! Mande mais grau na pista para faturar R$!');
          }
        }
      });

      container.appendChild(card);
    }

    document.getElementById('garage-cash-display').innerText = `R$ ${this.cash.toLocaleString('pt-BR')}`;

    // Cores
    const dots = document.querySelectorAll('#color-picker-moto .color-dot');
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        dots.forEach((d) => d.classList.remove('active'));
        dot.classList.add('active');
        const hex = parseInt(dot.dataset.color.replace('#', '0x'));
        this.customOptions.color = hex;
        this.loadBike(this.currentBikeKey);
      });
    });

    // Escape
    this.setupToggleGroup('#exhaust-selector button', (val) => {
      this.customOptions.exhaust = val;
      this.loadBike(this.currentBikeKey);
    });

    // Placa
    this.setupToggleGroup('#plate-selector button', (val) => {
      this.customOptions.hasPlate = val === 'true';
      this.loadBike(this.currentBikeKey);
    });

    // Retrovisores
    this.setupToggleGroup('#mirror-selector button', (val) => {
      this.customOptions.hasMirrors = val === 'true';
      this.loadBike(this.currentBikeKey);
    });

    // Piloto
    this.setupToggleGroup('#rider-selector button', (val) => {
      this.customOptions.riderStyle = val;
      this.loadBike(this.currentBikeKey);
    });
  }

  setupToggleGroup(selector, callback) {
    const btns = document.querySelectorAll(selector);
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const val = btn.dataset.exhaust || btn.dataset.plate || btn.dataset.mirror || btn.dataset.rider;
        callback(val);
      });
    });
  }

  saveData() {
    localStorage.setItem('grau244_cash', this.cash);
    localStorage.setItem('grau244_unlocked', JSON.stringify(this.unlockedBikes));
    localStorage.setItem('grau244_bike', this.currentBikeKey);
    document.getElementById('garage-cash-display').innerText = `R$ ${this.cash.toLocaleString('pt-BR')}`;
  }

  // Câmera dinâmica de 3ª pessoa que acompanha a moto com elasticidade
  updateCamera() {
    if (!this.bikeMesh) return;

    // Alvo da câmera atrás e acima da moto
    const targetZ = this.bikeMesh.position.z + 5.2 + this.speed * 0.05;
    const targetY = 2.4 + this.wheelieAngle * 0.6;
    const targetX = this.bikeMesh.position.x * 0.7;

    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetX, 0.12);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, 0.12);
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, 0.18);

    // Ponto focal logo à frente da moto
    const lookTarget = new THREE.Vector3(
      this.bikeMesh.position.x * 0.9,
      1.1 + this.wheelieAngle * 0.4,
      this.bikeMesh.position.z - 8
    );
    this.camera.lookAt(lookTarget);
  }

  // Loop de Renderização
  animate(currentTime) {
    requestAnimationFrame(this.animate);

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.updatePhysics(dt);
    this.updateCamera();
    this.drawSparks();

    this.renderer.render(this.scene, this.camera);
  }
}

// Inicializa o jogo quando o DOM carregar
window.addEventListener('DOMContentLoaded', () => {
  window.game = new MotoGame();
});
