// ==========================================
// LOOP PRINCIPAL E GERENCIADOR DO JOGO
// ==========================================

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    // Módulos do jogo
    this.particles = new ParticleSystem();
    this.road = new Road(this.canvas);
    this.player = new PlayerCar();
    this.traffic = [];

    // Estado Geral do Jogo: 'MENU', 'PLAYING', 'PAUSED', 'GAMEOVER'
    this.state = 'MENU';

    // Métricas da Partida
    this.score = 0;
    this.distance = 0; // em metros
    this.coins = parseInt(localStorage.getItem('cyber_coins') || '150', 10);
    this.runCoins = 0;
    this.bestScore = parseInt(localStorage.getItem('cyber_best_score') || '0', 10);
    this.nearMissCount = 0;
    this.combo = 1;
    this.comboTimer = 0;

    // Câmera e Shake de impacto
    this.shakeIntensity = 0;
    this.shakeDecay = 0.9;

    // Gerador de Tráfego
    this.trafficSpawnTimer = 0;
    this.trafficSpawnInterval = 85;

    // Entradas do Jogador
    this.inputs = {
      left: false,
      right: false,
      gas: true, // Aceleração automática ou assistida por padrão
      brake: false,
      nitro: false
    };

    // Garagem
    this.selectedCarIndex = 0;
    this.previewAngle = 0;

    // Carrega dados salvos
    this.loadSaveData();

    // Inicialização
    this.setupEvents();
    this.resizeCanvas();
    this.updateHUD();
    this.updateGarageUI();

    // Inicia loop
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  loadSaveData() {
    try {
      const savedCars = localStorage.getItem('cyber_cars_data');
      if (savedCars) {
        const parsed = JSON.parse(savedCars);
        parsed.forEach((saved, idx) => {
          if (CAR_DATABASE[idx]) {
            CAR_DATABASE[idx].unlocked = saved.unlocked;
            CAR_DATABASE[idx].upgrades = saved.upgrades;
          }
        });
      }
      const savedSelected = localStorage.getItem('cyber_selected_car');
      if (savedSelected !== null) {
        this.selectedCarIndex = parseInt(savedSelected, 10);
      }
    } catch (e) {
      console.warn("Erro ao carregar dados salvos:", e);
    }
    this.player.setCarModel(CAR_DATABASE[this.selectedCarIndex]);
  }

  saveGameData() {
    try {
      localStorage.setItem('cyber_coins', this.coins.toString());
      localStorage.setItem('cyber_best_score', this.bestScore.toString());
      localStorage.setItem('cyber_selected_car', this.selectedCarIndex.toString());
      const carsToSave = CAR_DATABASE.map(c => ({
        id: c.id,
        unlocked: c.unlocked,
        upgrades: c.upgrades
      }));
      localStorage.setItem('cyber_cars_data', JSON.stringify(carsToSave));
    } catch (e) {
      console.warn("Erro ao salvar dados:", e);
    }
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.road.resize();
    if (this.state === 'MENU' || this.state === 'GAMEOVER') {
      this.player.reset(this.road.roadX + this.road.roadWidth / 2, this.canvas.height - 140);
    }
  }

  setupEvents() {
    window.addEventListener('resize', () => this.resizeCanvas());

    // Teclado
    window.addEventListener('keydown', (e) => {
      audio.init(); // Ativa áudio no primeiro clique/toque do usuário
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
        case 'ArrowUp':
        case 'KeyW':
          // Mantém gás ativo se preferir dirigibilidade arcade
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

    // Controles Touch na Tela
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
      el.addEventListener('mouseleave', () => {
        this.inputs[prop] = false;
      });
    };

    bindTouch('touch-left', 'left');
    bindTouch('touch-right', 'right');
    bindTouch('touch-gas', 'gas');
    bindTouch('touch-brake', 'brake');
    bindTouch('touch-nitro', 'nitro');

    // Botões da Interface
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
    this.traffic = [];
    this.particles.clear();
    this.road.clearItems();

    // Posiciona o carro do jogador na pista
    const startX = this.road.roadX + this.road.roadWidth / 2;
    const startY = this.canvas.height - 150;
    this.player.reset(startX, startY);

    // Inicia áudio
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
    this.updateMenuPreview();
  }

  hideAllModals() {
    document.querySelectorAll('.ui-screen').forEach(el => el.classList.add('hidden'));
  }

  // ================= GARAGEM E UPGRADES =================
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
    this.selectedCarIndex = (this.selectedCarIndex + dir + CAR_DATABASE.length) % CAR_DATABASE.length;
    this.updateGarageUI();
  }

  updateGarageUI() {
    const car = CAR_DATABASE[this.selectedCarIndex];
    document.getElementById('garage-coins').textContent = this.coins;
    document.getElementById('garage-car-title').textContent = car.name;
    document.getElementById('garage-car-desc').textContent = car.desc;

    // Atualiza barras de estatísticas
    const up = car.upgrades;
    const stats = car.baseStats;
    document.getElementById('garage-stat-speed').style.width = `${Math.min(100, stats.speed + up.speed * 8)}%`;
    document.getElementById('garage-stat-accel').style.width = `${Math.min(100, stats.accel + up.accel * 8)}%`;
    document.getElementById('garage-stat-handling').style.width = `${Math.min(100, stats.handling + up.handling * 8)}%`;
    document.getElementById('garage-stat-nitro').style.width = `${Math.min(100, stats.nitro + up.nitro * 8)}%`;

    // Botões de Upgrade (custo: 200 moedas por nível)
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

    // Botão de Selecionar ou Comprar
    const btnSelect = document.getElementById('btn-select-car');
    const btnBuy = document.getElementById('btn-buy-car');

    if (car.unlocked) {
      btnSelect.classList.remove('hidden');
      btnBuy.classList.add('hidden');
      btnSelect.textContent = (this.player.carData.id === car.id) ? 'CARRO EQUIPADO ✓' : 'EQUIPAR ESTE CARRO';
    } else {
      btnSelect.classList.add('hidden');
      btnBuy.classList.remove('hidden');
      btnBuy.textContent = `DESBLOQUEAR (${car.price} 🟡)`;
      btnBuy.disabled = this.coins < car.price;
    }

    this.renderGaragePreview();
  }

  upgradeStat(statKey) {
    const car = CAR_DATABASE[this.selectedCarIndex];
    const cost = 200;
    if (this.coins >= cost && car.upgrades[statKey] < 5) {
      this.coins -= cost;
      car.upgrades[statKey]++;
      audio.playPowerup();
      this.saveGameData();
      this.player.applyUpgrades();
      this.updateGarageUI();
    }
  }

  buyCurrentGarageCar() {
    const car = CAR_DATABASE[this.selectedCarIndex];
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
    const car = CAR_DATABASE[this.selectedCarIndex];
    if (car.unlocked) {
      this.player.setCarModel(car);
      this.saveGameData();
      this.updateGarageUI();
      this.updateMenuPreview();
    }
  }

  renderGaragePreview() {
    const canvas = document.getElementById('garageCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const car = CAR_DATABASE[this.selectedCarIndex];
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);

    // Efeito de iluminação sob o carro
    const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 80);
    glow.addColorStop(0, car.color);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();

    // Desenha o carro estático no preview
    const dummy = new PlayerCar();
    dummy.setCarModel(car);
    dummy.render(ctx);

    ctx.restore();
  }

  updateMenuPreview() {
    const canvas = document.getElementById('previewCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    this.player.render(ctx);
    ctx.restore();

    document.getElementById('menu-car-name').textContent = this.player.carData.name;
    document.getElementById('menu-best-score').textContent = `${this.bestScore} PTS`;

    const stats = this.player.carData.baseStats;
    const up = this.player.carData.upgrades;
    document.getElementById('stat-speed').style.width = `${Math.min(100, stats.speed + up.speed * 8)}%`;
    document.getElementById('stat-accel').style.width = `${Math.min(100, stats.accel + up.accel * 8)}%`;
    document.getElementById('stat-handling').style.width = `${Math.min(100, stats.handling + up.handling * 8)}%`;
    document.getElementById('stat-nitro').style.width = `${Math.min(100, stats.nitro + up.nitro * 8)}%`;
  }

  // ================= LOOP DO JOGO =================
  loop(currentTime) {
    const delta = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    if (this.state === 'PLAYING') {
      this.update(delta);
    } else if (this.state === 'MENU') {
      // Menu suave com estrada rolando ao fundo
      this.road.update(12, this.player, this.particles);
      this.particles.update(12);
    }

    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  update(delta) {
    const speedRatio = this.player.speed / 100;
    const roadScrollSpeed = (this.player.speed / 10);

    // 1. Atualiza Jogador
    this.player.update(this.inputs, this.road, this.particles);

    // 2. Atualiza Pista e Colecionáveis
    this.road.update(roadScrollSpeed, this.player, this.particles);

    // 3. Atualiza Partículas e Efeitos Visuais
    this.particles.update(roadScrollSpeed);

    // 4. Sons Dinâmicos do Motor
    audio.updateEngine(this.player.speed / this.player.maxSpeed, this.player.isNitroActive);

    // 5. Linhas de Velocidade Relativística
    const speedLinesEl = document.getElementById('speed-lines');
    if (this.player.speed > 160 || this.player.isNitroActive) {
      speedLinesEl.classList.add('active');
    } else {
      speedLinesEl.classList.remove('active');
    }

    // 6. Spawn e Atualização do Tráfego
    this.trafficSpawnTimer++;
    // Intervalo diminui com a velocidade (mais carros vindo)
    const currentInterval = Math.max(35, this.trafficSpawnInterval - Math.floor(this.player.speed / 10));
    if (this.trafficSpawnTimer > currentInterval) {
      this.trafficSpawnTimer = 0;
      const lane = Math.floor(Math.random() * this.road.laneCount);
      // Evita spawn se já houver um carro muito próximo na mesma faixa
      const hasCloseCar = this.traffic.some(tc => tc.lane === lane && tc.y < 120);
      if (!hasCloseCar) {
        this.traffic.push(new TrafficCar(lane, this.road, this.player.speed));
      }
    }

    // 7. Colisões e Near Misses
    const playerHitbox = this.player.getHitbox();
    const nearMissHitbox = this.player.getNearMissHitbox();

    for (let i = this.traffic.length - 1; i >= 0; i--) {
      const tc = this.traffic[i];
      tc.update(this.player.speed);

      const tcHitbox = tc.getHitbox();

      // Checa Colisão Letal
      if (this.checkCollision(playerHitbox, tcHitbox)) {
        if (this.player.shieldTimer > 0) {
          // Escudo absorve a batida!
          this.player.shieldTimer = 0;
          this.shakeIntensity = 18;
          audio.playCrash();
          this.particles.addExplosion(tc.x, tc.y);
          this.particles.addFloatingText('ESCUDO DESTRUÍDO!', this.player.x, this.player.y - 40, '#00ffff');
          this.traffic.splice(i, 1);
          continue;
        } else {
          // Batida Fatal! Fim de Jogo!
          this.handleGameOver();
          return;
        }
      }

      // Checa Near Miss (Passe Raspando!)
      if (!tc.nearMissRegistered && this.checkCollision(nearMissHitbox, tcHitbox)) {
        tc.nearMissRegistered = true;
        this.handleNearMiss(tc);
      }

      // Remove se saiu da tela (muito acima ou muito abaixo)
      if (tc.y > this.canvas.height + 150 || tc.y < -300) {
        this.traffic.splice(i, 1);
      }
    }

    // 8. Coleta de Itens
    for (let i = this.road.items.length - 1; i >= 0; i--) {
      const item = this.road.items[i];
      const dist = Math.hypot(this.player.x - item.x, this.player.y - item.y);
      if (dist < this.player.width / 2 + item.radius) {
        this.collectItem(item);
        this.road.items.splice(i, 1);
      }
    }

    // 9. Pontuação e Distância
    const scoreMultiplier = (this.player.doubleScoreTimer > 0 ? 2 : 1) * this.combo;
    this.score += Math.floor((this.player.speed / 20) * scoreMultiplier);
    this.distance += (this.player.speed / 3600) * 1000 * delta * 2.8;

    // Timer de Combo
    if (this.comboTimer > 0) {
      this.comboTimer--;
      if (this.comboTimer <= 0) {
        this.combo = 1;
      }
    }

    // Decay do Camera Shake
    if (this.shakeIntensity > 0) {
      this.shakeIntensity *= this.shakeDecay;
      if (this.shakeIntensity < 0.2) this.shakeIntensity = 0;
    }

    this.updateHUD();
  }

  checkCollision(rect1, rect2) {
    return (
      rect1.x < rect2.x + rect2.width &&
      rect1.x + rect1.width > rect2.x &&
      rect1.y < rect2.y + rect2.height &&
      rect1.y + rect1.height > rect2.y
    );
  }

  handleNearMiss(tc) {
    this.nearMissCount++;
    this.combo = Math.min(5, this.combo + 1);
    this.comboTimer = 160;

    // Recarrega 20% do nitro do jogador
    this.player.nitro = Math.min(this.player.maxNitro, this.player.nitro + this.player.maxNitro * 0.2);

    const bonusPoints = 500 * this.combo;
    this.score += bonusPoints;

    audio.playNearMiss();
    this.shakeIntensity = 6;

    // Feedback visual
    this.particles.addFloatingText(`+${bonusPoints} NEAR MISS!`, this.player.x, this.player.y - 50, '#ff007f', 20);

    const nearMissBox = document.getElementById('near-miss-indicator');
    const comboEl = document.getElementById('near-miss-combo');
    comboEl.textContent = `x${this.combo}`;
    nearMissBox.classList.add('show');
    clearTimeout(this.nearMissTimeout);
    this.nearMissTimeout = setTimeout(() => nearMissBox.classList.remove('show'), 900);
  }

  collectItem(item) {
    if (item.type === 'coin') {
      this.coins++;
      this.runCoins++;
      this.score += 200;
      audio.playCoin();
      this.particles.addCoinSparkle(item.x, item.y);
      this.particles.addFloatingText('+1 🟡', item.x, item.y - 20, '#ffd700');
    } else if (item.type === 'nitro') {
      this.player.nitro = this.player.maxNitro;
      audio.playPowerup();
      this.particles.addFloatingText('NITRO CHEIO!', item.x, item.y - 20, '#00f3ff');
    } else if (item.type === 'shield') {
      this.player.shieldTimer = 600; // ~10 segundos de escudo
      audio.playPowerup();
      this.particles.addFloatingText('ESCUDO ATIVO!', item.x, item.y - 20, '#00ffff');
    } else if (item.type === 'magnet') {
      this.player.magnetTimer = 500;
      audio.playPowerup();
      this.particles.addFloatingText('ÍMÃ DE MOEDAS!', item.x, item.y - 20, '#ff007f');
    }
  }

  handleGameOver() {
    this.state = 'GAMEOVER';
    this.player.isCrashed = true;
    this.shakeIntensity = 28;

    audio.playCrash();
    audio.stopEngine();
    this.particles.addExplosion(this.player.x, this.player.y);

    // Pisca tela vermelha
    const fxOverlay = document.getElementById('fx-overlay');
    fxOverlay.style.backgroundColor = 'rgba(255, 0, 80, 0.5)';
    setTimeout(() => { fxOverlay.style.backgroundColor = 'transparent'; }, 250);

    // Verifica novo recorde
    const isNewRecord = this.score > this.bestScore;
    if (isNewRecord) {
      this.bestScore = this.score;
    }
    this.saveGameData();

    // Mostra tela de Game Over após breve delay dramático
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
    document.getElementById('hud-speed').textContent = Math.round(this.player.speed);
    document.getElementById('hud-distance').textContent = `${(this.distance / 1000).toFixed(1)} km`;

    const nitroPct = Math.round((this.player.nitro / this.player.maxNitro) * 100);
    document.getElementById('nitro-percent').textContent = `${nitroPct}%`;
    document.getElementById('nitro-bar').style.width = `${nitroPct}%`;

    const gear = Math.min(6, Math.max(1, Math.floor(this.player.speed / 38) + 1));
    document.getElementById('hud-gear').textContent = `MARCHA ${gear}`;

    const multTag = document.getElementById('hud-multiplier');
    multTag.textContent = `COMBO ${this.combo}.0x`;
    multTag.style.opacity = this.combo > 1 ? '1' : '0.4';

    // Power-up pills no HUD
    const puContainer = document.getElementById('active-powerups');
    puContainer.innerHTML = '';
    if (this.player.shieldTimer > 0) {
      const p = document.createElement('div');
      p.className = 'powerup-pill';
      p.innerHTML = `🛡️ ESCUDO (${Math.ceil(this.player.shieldTimer / 60)}s)`;
      puContainer.appendChild(p);
    }
    if (this.player.magnetTimer > 0) {
      const p = document.createElement('div');
      p.className = 'powerup-pill';
      p.innerHTML = `🧲 ÍMÃ (${Math.ceil(this.player.magnetTimer / 60)}s)`;
      puContainer.appendChild(p);
    }
  }

  render() {
    this.ctx.save();

    // Aplica Câmera Shake
    if (this.shakeIntensity > 0) {
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.ctx.translate(sx, sy);
    }

    // Limpa a tela
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Cenário de Fundo (Céu, Sol Retrowave, Skyline)
    this.road.renderBackground(this.ctx);

    // 2. Rodovia e Asfalto
    this.road.renderRoad(this.ctx);

    // 3. Marcas de Pneu e Partículas de Chão
    this.particles.render(this.ctx);

    // 4. Tráfego de Veículos
    for (const tc of this.traffic) {
      tc.render(this.ctx);
    }

    // 5. Carro do Jogador (se não destruído completamente)
    if (!this.player.isCrashed) {
      this.player.render(this.ctx);
    }

    this.ctx.restore();
  }
}

// Inicia o jogo assim que a página carrega
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
