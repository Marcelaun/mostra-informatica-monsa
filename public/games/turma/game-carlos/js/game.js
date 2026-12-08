/**
 * ===================================================================
 * MARVEL: GUERRA INFINITA - CONTROLADOR PRINCIPAL DO JOGO (GAME ENGINE)
 * ===================================================================
 */

class MarvelGame {
  constructor() {
    // Canvas & Contexto
    this.canvas = document.getElementById('battleCanvas');
    this.ctx = this.canvas.getContext('2d');

    // Estado Geral
    this.state = 'MENU'; // 'MENU', 'SELECT', 'PLAYING', 'UPGRADE', 'GAMEOVER', 'VICTORY'
    this.selectedHeroKey = 'iron_man';
    this.player = null;
    this.waveManager = new WaveManager();
    this.enemies = [];
    this.enemyProjectiles = [];

    // Placar & Combos
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.comboTimer = 0;
    this.kills = 0;
    this.highScore = parseInt(localStorage.getItem('marvel_high_score') || '0', 10);

    // Controles & Input
    this.keys = {};
    this.mouse = { x: 0, y: 0, isDown: false, rightDown: false };
    this.touchJoystick = { active: false, startX: 0, startY: 0, curX: 0, curY: 0, vx: 0, vy: 0 };

    // Tempo
    this.lastTime = 0;

    // Inicialização
    this.initDOM();
    this.initEvents();
    this.resizeCanvas();
    this.renderHeroCards();
    this.updatePreviewPanel('iron_man');
    this.updateHighScoreUI();

    // Auto-start direto se chamado com ?auto=1
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('auto') === '1' || urlParams.get('auto') === 'true') {
      setTimeout(() => {
        sound.ensureContext();
        this.startGameWithHero(this.selectedHeroKey);
      }, 200);
    }
  }

  // =================================================================
  // INICIALIZAÇÃO DE EVENTOS E TELAS
  // =================================================================

  initDOM() {
    this.screenMenu = document.getElementById('screen-menu');
    this.screenSelect = document.getElementById('screen-select');
    this.screenGame = document.getElementById('screen-game');

    // Modals
    this.modalUpgrade = document.getElementById('modal-upgrade');
    this.modalGameover = document.getElementById('modal-gameover');
    this.modalVictory = document.getElementById('modal-victory');
    this.modalHelp = document.getElementById('modal-help');

    // HUD Elements
    this.hudHeroName = document.getElementById('hud-hero-name');
    this.hudHeroLvl = document.getElementById('hud-hero-lvl');
    this.hudHpBar = document.getElementById('hud-hp-bar');
    this.hudHpText = document.getElementById('hud-hp-text');
    this.hudUltBar = document.getElementById('hud-ult-bar');
    this.hudUltText = document.getElementById('hud-ult-text');
    this.hudAvatar = document.getElementById('hud-avatar');
    this.hudWave = document.getElementById('hud-wave');
    this.hudScore = document.getElementById('hud-score');
    this.hudComboNum = document.getElementById('hud-combo-num');
    this.hudComboBox = document.getElementById('hud-combo-box');

    this.dockSpecialCd = document.getElementById('dock-special-cd');
    this.dockDashCd = document.getElementById('dock-dash-cd');
    this.ultReadyGlow = document.getElementById('ult-ready-glow');

    this.hudBossThreat = document.getElementById('hud-boss-threat');
    this.threatBarFill = document.getElementById('threat-bar-fill');
    this.threatPercent = document.getElementById('threat-percent');

    this.comicAnnouncer = document.getElementById('comic-announcer');
    this.announcerText = document.getElementById('announcer-text');
  }

  initEvents() {
    window.addEventListener('resize', () => this.resizeCanvas());

    // Botões do Menu Principal
    const btnQuick = document.getElementById('btn-quick-play');
    if (btnQuick) {
      btnQuick.addEventListener('click', () => {
        sound.ensureContext();
        this.startGameWithHero(this.selectedHeroKey);
      });
    }

    const btnPlay = document.getElementById('btn-play-game');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        sound.ensureContext();
        this.switchScreen('SELECT');
      });
    }

    const btnGuide = document.getElementById('btn-heroes-guide');
    if (btnGuide) {
      btnGuide.addEventListener('click', () => {
        sound.ensureContext();
        this.switchScreen('SELECT');
      });
    }

    document.getElementById('btn-back-menu').addEventListener('click', () => {
      this.switchScreen('MENU');
    });

    document.getElementById('btn-confirm-hero').addEventListener('click', () => {
      this.startGameWithHero(this.selectedHeroKey);
    });

    // Controles de Som e Fullscreen no Header
    document.getElementById('btn-sound').addEventListener('click', () => {
      const muted = sound.toggleMute();
      document.getElementById('sound-icon').textContent = muted ? '🔇' : '🔊';
    });

    document.getElementById('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    });

    document.getElementById('btn-help').addEventListener('click', () => {
      this.modalHelp.classList.add('active');
    });

    document.getElementById('btn-close-help').addEventListener('click', () => {
      this.modalHelp.classList.remove('active');
    });

    // Botões de Retry e Menu nos Modals
    document.getElementById('btn-retry').addEventListener('click', () => {
      this.modalGameover.classList.remove('active');
      this.startGameWithHero(this.selectedHeroKey);
    });

    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
      this.modalGameover.classList.remove('active');
      this.switchScreen('MENU');
    });

    document.getElementById('btn-victory-replay').addEventListener('click', () => {
      this.modalVictory.classList.remove('active');
      this.switchScreen('SELECT');
    });

    document.getElementById('btn-victory-menu').addEventListener('click', () => {
      this.modalVictory.classList.remove('active');
      this.switchScreen('MENU');
    });

    // Teclado
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;

      // Iniciar batalha direto com Enter ou Espaço no Menu
      if (this.state === 'MENU' && (e.key === 'Enter' || e.key === ' ')) {
        sound.ensureContext();
        this.startGameWithHero(this.selectedHeroKey);
        return;
      }

      if (this.state === 'PLAYING' && this.player) {
        if (e.key === ' ' || e.key === 'Spacebar') {
          // Espaço para ataque básico ou dash com tecla direcional
          if (this.keys['w'] || this.keys['a'] || this.keys['s'] || this.keys['d'] ||
              this.keys['arrowup'] || this.keys['arrowdown'] || this.keys['arrowleft'] || this.keys['arrowright']) {
            this.player.dash(this.mouse.x, this.mouse.y);
          } else {
            this.player.fireBasic(this.mouse.x, this.mouse.y);
          }
        }
        if (e.key.toLowerCase() === 'q') {
          this.player.useSpecial(this.mouse.x, this.mouse.y, this.enemies);
        }
        if (e.key.toLowerCase() === 'e' || e.key.toLowerCase() === 'f') {
          this.player.useUltimate(this.enemies);
        }
        if (e.key === 'Shift') {
          this.player.dash(this.mouse.x, this.mouse.y);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    // Mouse na tela do Canvas
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      if (this.player) {
        this.player.angle = Math.atan2(this.mouse.y - this.player.y, this.mouse.x - this.player.x);
      }
    });

    this.canvas.addEventListener('mousedown', (e) => {
      sound.ensureContext();
      if (e.button === 0) {
        this.mouse.isDown = true;
        if (this.state === 'PLAYING' && this.player) {
          this.player.fireBasic(this.mouse.x, this.mouse.y);
        }
      } else if (e.button === 2) {
        e.preventDefault();
        this.mouse.rightDown = true;
        if (this.state === 'PLAYING' && this.player) {
          this.player.useSpecial(this.mouse.x, this.mouse.y, this.enemies);
        }
      }
    });

    this.canvas.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.isDown = false;
      if (e.button === 2) this.mouse.rightDown = false;
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    // Suporte a Controles Touch na tela (Mobile & Tablet)
    this.initTouchControls();
  }

  initTouchControls() {
    const joyZone = document.getElementById('touch-joystick-zone');
    const joyStick = document.getElementById('touch-joystick-stick');

    if (!joyZone || !joyStick) return;

    joyZone.addEventListener('touchstart', (e) => {
      e.preventDefault();
      sound.ensureContext();
      const touch = e.touches[0];
      const rect = joyZone.getBoundingClientRect();
      this.touchJoystick.active = true;
      this.touchJoystick.startX = rect.left + rect.width / 2;
      this.touchJoystick.startY = rect.top + rect.height / 2;
    }, { passive: false });

    joyZone.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (!this.touchJoystick.active) return;
      const touch = e.touches[0];
      const dx = touch.clientX - this.touchJoystick.startX;
      const dy = touch.clientY - this.touchJoystick.startY;
      const dist = Math.min(45, Math.hypot(dx, dy));
      const angle = Math.atan2(dy, dx);

      this.touchJoystick.vx = Math.cos(angle) * (dist / 45);
      this.touchJoystick.vy = Math.sin(angle) * (dist / 45);

      joyStick.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px)`;
    }, { passive: false });

    const endTouch = () => {
      this.touchJoystick.active = false;
      this.touchJoystick.vx = 0;
      this.touchJoystick.vy = 0;
      joyStick.style.transform = `translate(0px, 0px)`;
    };

    joyZone.addEventListener('touchend', endTouch);
    joyZone.addEventListener('touchcancel', endTouch);

    // Botões touch de ataque
    document.getElementById('touch-btn-attack')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.player) this.player.fireBasic(this.mouse.x, this.mouse.y);
    });

    document.getElementById('touch-btn-special')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.player) this.player.useSpecial(this.mouse.x, this.mouse.y, this.enemies);
    });

    document.getElementById('touch-btn-dash')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.player) this.player.dash(this.mouse.x, this.mouse.y);
    });

    document.getElementById('touch-btn-ult')?.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (this.player) this.player.useUltimate(this.enemies);
    });
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  switchScreen(screenName) {
    this.screenMenu.classList.remove('active');
    this.screenSelect.classList.remove('active');
    this.screenGame.classList.remove('active');

    this.state = screenName;

    if (screenName === 'MENU') {
      sound.stopTheme();
      this.screenMenu.classList.add('active');
      this.updateHighScoreUI();
    } else if (screenName === 'SELECT') {
      this.screenSelect.classList.add('active');
    } else if (screenName === 'PLAYING') {
      this.screenGame.classList.add('active');
    }
  }

  // =================================================================
  // RENDERIZAÇÃO DA SELEÇÃO DE HERÓIS
  // =================================================================

  getHeroSVG(heroKey, size) {
    if (heroKey === 'iron_man') return MarvelAvatars.getIronManSVG(size);
    if (heroKey === 'spiderman') return MarvelAvatars.getSpiderManSVG(size);
    if (heroKey === 'thor') return MarvelAvatars.getThorSVG(size);
    if (heroKey === 'scarlet_witch') return MarvelAvatars.getScarletSVG(size);
    if (heroKey === 'cap') return MarvelAvatars.getCapSVG(size);
    if (heroKey === 'hulk') return MarvelAvatars.getHulkSVG(size);
    if (heroKey === 'doctor_strange') return MarvelAvatars.getDoctorStrangeSVG(size);
    return '';
  }

  renderHeroCards() {
    const container = document.getElementById('hero-cards-container');
    container.innerHTML = '';

    const heroKeys = Object.keys(HERO_DATABASE);
    heroKeys.forEach(key => {
      const hero = HERO_DATABASE[key];
      const card = document.createElement('div');
      card.className = `hero-card ${key === this.selectedHeroKey ? 'selected' : ''}`;
      card.dataset.key = key;

      const avatarSvg = this.getHeroSVG(key, 70);

      card.innerHTML = `
        <div class="hero-card-avatar">${avatarSvg}</div>
        <div class="hero-card-name">${hero.name}</div>
        <div class="hero-card-role">${hero.alias.split('•')[1] || 'Vingador'}</div>
      `;

      card.addEventListener('click', () => {
        sound.playUpgrade();
        document.querySelectorAll('.hero-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.selectedHeroKey = key;
        this.updatePreviewPanel(key);
      });

      container.appendChild(card);
    });
  }

  updatePreviewPanel(heroKey) {
    const hero = HERO_DATABASE[heroKey];
    if (!hero) return;

    const avatarBox = document.getElementById('preview-avatar');
    avatarBox.innerHTML = this.getHeroSVG(heroKey, 140);

    document.getElementById('preview-name').textContent = hero.name;
    document.getElementById('preview-alias').textContent = hero.alias;
    document.getElementById('preview-desc').textContent = hero.desc;

    document.getElementById('stat-power').style.width = `${hero.powerStat}%`;
    document.getElementById('stat-speed').style.width = `${hero.speedStat}%`;
    document.getElementById('stat-defense').style.width = `${hero.defenseStat}%`;

    document.getElementById('preview-skill-basic').textContent = hero.basicSkillName;
    document.getElementById('preview-skill-special').textContent = hero.specialSkillName;
    document.getElementById('preview-skill-ult').textContent = hero.ultSkillName;
  }

  // =================================================================
  // INÍCIO DA PARTIDA
  // =================================================================

  startGameWithHero(heroKey) {
    this.selectedHeroKey = heroKey;
    this.switchScreen('PLAYING');

    // Inicialização do Herói
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    this.player = new HeroPlayer(heroKey, centerX, centerY);

    // Reset de arrays e sistemas
    this.enemies = [];
    this.enemyProjectiles = [];
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.kills = 0;
    particles.reset();

    // Inicialização de HUD
    this.hudHeroName.textContent = this.player.name;
    this.updateHUDHeroAvatar(heroKey);

    // Inicia na Onda 1
    this.waveManager.startWave(1);
    this.announceWave(1);

    // Inicia Música de Fundo
    sound.startTheme(false);

    // Inicia Game Loop
    this.lastTime = performance.now();
    requestAnimationFrame((ts) => this.gameLoop(ts));
  }

  updateHUDHeroAvatar(heroKey) {
    this.hudAvatar.innerHTML = this.getHeroSVG(heroKey, 48);
  }

  announceWave(waveNum) {
    const titles = [
      'ONDA 1: DRONES DE ULTRON!',
      'ONDA 2: INVASÃO CHITAURI!',
      'ONDA 3: HORDA SIMBIONTE!',
      'ONDA 4: FORÇAS DE ELITE!',
      'ONDA 5: THANOS CHEGOU COM A MANOPLA!'
    ];

    this.announcerText.textContent = titles[waveNum - 1] || `ONDA ${waveNum}!`;
    this.comicAnnouncer.classList.add('active');

    if (waveNum === 5) {
      sound.stopTheme();
      sound.startTheme(true); // Tema de Chefe Final
      this.hudBossThreat.style.display = 'flex';
    } else {
      this.hudBossThreat.style.display = 'none';
    }

    setTimeout(() => {
      this.comicAnnouncer.classList.remove('active');
    }, 2800);
  }

  // =================================================================
  // LOOP PRINCIPAL (60 FPS)
  // =================================================================

  gameLoop(currentTime) {
    if (this.state !== 'PLAYING') return;

    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1);
    this.lastTime = currentTime;

    this.update(dt);
    this.draw();

    requestAnimationFrame((ts) => this.gameLoop(ts));
  }

  // ATUALIZAÇÃO DO JOGO
  update(dt) {
    if (!this.player) return;

    // Processamento de Input de Movimento do Jogador
    let moveX = 0;
    let moveY = 0;

    if (this.keys['w'] || this.keys['arrowup']) moveY -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) moveY += 1;
    if (this.keys['a'] || this.keys['arrowleft']) moveX -= 1;
    if (this.keys['d'] || this.keys['arrowright']) moveX += 1;

    // Suporte ao Joystick Touch Mobile
    if (this.touchJoystick.active) {
      moveX += this.touchJoystick.vx;
      moveY += this.touchJoystick.vy;
    }

    if (moveX !== 0 || moveY !== 0) {
      const moveLen = Math.hypot(moveX, moveY);
      const curSpeed = this.player.speed;
      this.player.vx += (moveX / moveLen) * curSpeed * 0.22;
      this.player.vy += (moveY / moveLen) * curSpeed * 0.22;
    }

    // Tiro automático contínuo se segurar o botão esquerdo
    if (this.mouse.isDown) {
      this.player.fireBasic(this.mouse.x, this.mouse.y);
    }

    // Atualização do Herói
    this.player.update(dt, this.canvas.width, this.canvas.height, this.enemies);

    // Atualização das Ondas & Spawner
    this.waveManager.update(dt, this.enemies, this.canvas.width, this.canvas.height, this.player);

    // Atualização dos Inimigos
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(dt, this.player, this.enemyProjectiles, this.canvas.width, this.canvas.height);

      // Morte de Inimigo
      if (enemy.hp <= 0) {
        sound.playExplosion();
        particles.shake(enemy.isBoss ? 20 : 5);
        particles.createSparks(enemy.x, enemy.y, enemy.isBoss ? '#A855F7' : '#FFD700', 16, 5);

        // Pontuação e Combo
        this.addScore(enemy.scoreValue);
        this.incrementCombo();
        this.kills++;

        // Drop de orbes de cura / energia
        particles.spawnOrb(enemy.x, enemy.y, Math.random() < 0.28 ? 'heal' : 'energy');

        // Onomatopeia comic aleatória
        const popups = ['POW!', 'KRAK!', 'SMASH!', 'BOOM!', 'ZAP!'];
        particles.addComicPopup(enemy.x, enemy.y, popups[Math.floor(Math.random() * popups.length)]);

        // Se for Thanos, vitória imediata!
        if (enemy.isBoss) {
          this.triggerVictory();
          return;
        }

        this.enemies.splice(i, 1);
      }
    }

    // Atualização dos Projéteis dos Inimigos
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx;
      ep.y += ep.vy;
      ep.life--;

      // Colisão com o Herói
      const dist = Math.hypot(this.player.x - ep.x, this.player.y - ep.y);
      if (dist < this.player.radius + ep.radius) {
        const taken = this.player.takeDamage(ep.damage);
        if (taken > 0) this.resetCombo();
        this.enemyProjectiles.splice(i, 1);
        continue;
      }

      if (ep.life <= 0) {
        this.enemyProjectiles.splice(i, 1);
      }
    }

    // Partículas
    particles.update(this.player);

    // Decaimento do Combo
    if (this.combo > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.resetCombo();
    }

    // Checagem de Fim de Onda
    if (this.waveManager.isWaveInProgress &&
        this.waveManager.enemiesToSpawn.length === 0 &&
        this.enemies.length === 0) {
      this.handleWaveCompleted();
    }

    // Checagem de Derrota do Jogador
    if (this.player.hp <= 0) {
      this.triggerGameOver();
      return;
    }

    // Atualização da Interface do HUD
    this.updateHUD();
  }

  // =================================================================
  // SISTEMA DE COMBO & PLACAR
  // =================================================================

  addScore(points) {
    const multiplier = 1 + Math.floor(this.combo / 5) * 0.5;
    this.score += Math.round(points * multiplier);
  }

  incrementCombo() {
    this.combo++;
    this.comboTimer = 3.5;
    if (this.combo > this.maxCombo) this.maxCombo = this.combo;

    this.hudComboNum.textContent = this.combo;
    this.hudComboBox.classList.add('active');

    if (this.combo % 10 === 0) {
      particles.addComicPopup(this.player.x, this.player.y, `${this.combo}x MARVELOUS!`, '#00F0FF');
    }
  }

  resetCombo() {
    this.combo = 0;
    this.hudComboBox.classList.remove('active');
  }

  // =================================================================
  // ATUALIZAÇÃO DO HUD
  // =================================================================

  updateHUD() {
    // Barra de Vida
    const hpRatio = Math.max(0, this.player.hp / this.player.maxHp);
    this.hudHpBar.style.width = `${hpRatio * 100}%`;
    this.hudHpText.textContent = `${Math.round(this.player.hp)} / ${this.player.maxHp} HP`;
    if (hpRatio < 0.3) this.hudHpBar.classList.add('low');
    else this.hudHpBar.classList.remove('low');

    // Barra de Ultimate
    const ultRatio = Math.max(0, Math.min(100, this.player.ultPercent));
    this.hudUltBar.style.width = `${ultRatio}%`;
    this.hudUltText.textContent = `SUPER: ${Math.round(ultRatio)}%`;
    if (ultRatio >= 100) this.ultReadyGlow.classList.add('ready');
    else this.ultReadyGlow.classList.remove('ready');

    // Cooldown Overlays
    const specialRatio = Math.max(0, this.player.specialCdCurrent / (this.player.specialCdMax * this.player.cooldownMult));
    this.dockSpecialCd.style.transform = `scaleY(${specialRatio})`;

    const dashRatio = Math.max(0, this.player.dashCdCurrent / this.player.dashCdMax);
    this.dockDashCd.style.transform = `scaleY(${dashRatio})`;

    // Onda e Placar
    this.hudWave.textContent = this.waveManager.currentWave;
    this.hudScore.textContent = String(this.score).padStart(6, '0');

    // Ameaça de Thanos (se Onda 5)
    if (this.waveManager.thanosBossInstance) {
      const threat = Math.round(this.waveManager.thanosBossInstance.snapCharge);
      this.threatBarFill.style.width = `${threat}%`;
      this.threatPercent.textContent = `${threat}%`;
    }
  }

  // =================================================================
  // TRANSIÇÕES DE ONDAS & LABORATÓRIO STARK
  // =================================================================

  handleWaveCompleted() {
    this.waveManager.isWaveInProgress = false;

    if (this.waveManager.currentWave < this.waveManager.maxWaves) {
      sound.playUpgrade();
      this.showUpgradeModal();
    }
  }

  showUpgradeModal() {
    this.state = 'UPGRADE';
    const container = document.getElementById('upgrade-options-container');
    container.innerHTML = '';

    const options = UpgradeManager.getRandomOptions(3);
    options.forEach(opt => {
      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div class="upgrade-icon">${opt.icon}</div>
        <div class="upgrade-title">${opt.title}</div>
        <div class="upgrade-desc">${opt.desc}</div>
      `;

      card.addEventListener('click', () => {
        sound.playUpgrade();
        opt.apply(this.player);
        this.player.level++;
        this.hudHeroLvl.textContent = this.player.level;

        this.modalUpgrade.classList.remove('active');
        this.state = 'PLAYING';

        // Inicia a próxima onda
        const nextWave = this.waveManager.currentWave + 1;
        this.waveManager.startWave(nextWave);
        this.announceWave(nextWave);

        this.lastTime = performance.now();
        requestAnimationFrame((ts) => this.gameLoop(ts));
      });

      container.appendChild(card);
    });

    this.modalUpgrade.classList.add('active');
  }

  // =================================================================
  // FIM DE JOGO & VITÓRIA
  // =================================================================

  triggerGameOver() {
    this.state = 'GAMEOVER';
    sound.stopTheme();
    sound.playDefeat();

    this.checkHighScore();

    document.getElementById('result-kills').textContent = this.kills;
    document.getElementById('result-wave').textContent = this.waveManager.currentWave;
    document.getElementById('result-score').textContent = this.score;

    this.modalGameover.classList.add('active');
  }

  triggerVictory() {
    this.state = 'VICTORY';
    sound.stopTheme();
    sound.playVictory();

    this.checkHighScore();

    document.getElementById('victory-hero-name').textContent = this.player.name;
    document.getElementById('victory-max-combo').textContent = `${this.maxCombo}x`;
    document.getElementById('victory-score').textContent = this.score;

    this.modalVictory.classList.add('active');
  }

  checkHighScore() {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      localStorage.setItem('marvel_high_score', this.highScore.toString());
      this.updateHighScoreUI();
    }
  }

  updateHighScoreUI() {
    document.getElementById('menu-high-score').textContent = this.highScore;
  }

  // =================================================================
  // RENDERIZAÇÃO NO CANVAS
  // =================================================================

  draw() {
    this.ctx.save();

    // Aplicação de tremor de tela (screen shake)
    if (particles.screenShakeIntensity > 0) {
      const shakeX = (Math.random() - 0.5) * particles.screenShakeIntensity;
      const shakeY = (Math.random() - 0.5) * particles.screenShakeIntensity;
      this.ctx.translate(shakeX, shakeY);
    }

    // Fundo da Arena de Batalha (Grid espacial sci-fi)
    this.drawBattleBackground();

    // Inimigos
    for (const enemy of this.enemies) {
      enemy.draw(this.ctx);
    }

    // Projéteis dos Inimigos
    for (const ep of this.enemyProjectiles) {
      this.ctx.save();
      this.ctx.fillStyle = ep.color;
      this.ctx.shadowColor = ep.color;
      this.ctx.shadowBlur = 10;
      this.ctx.beginPath();
      this.ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Projéteis do Jogador
    if (this.player) {
      this.player.drawProjectiles(this.ctx);

      // Desenho do Herói
      MarvelAvatars.drawHeroOnCanvas(
        this.ctx,
        this.player.x,
        this.player.y,
        this.player.key,
        this.player.angle,
        this.player.radius,
        this.player.isDashing
      );
    }

    // Partículas, Relâmpagos e Onomatopeias
    particles.draw(this.ctx);

    // Mira do Mouse
    this.drawCrosshair();

    this.ctx.restore();
  }

  drawBattleBackground() {
    // Fundo escuro estelar
    this.ctx.fillStyle = '#07090f';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Linhas de Grid Tecnológico
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    this.ctx.lineWidth = 1;

    const gridSize = 64;
    for (let x = 0; x < this.canvas.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.canvas.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }

    // Círculo Central da Arena dos Vingadores
    this.ctx.strokeStyle = 'rgba(247, 185, 40, 0.08)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(this.canvas.width / 2, this.canvas.height / 2, 280, 0, Math.PI * 2);
    this.ctx.stroke();

    // Logotipo 'A' dos Vingadores estilizado e sutil no centro da arena
    this.ctx.save();
    this.ctx.font = "900 120px 'Outfit', sans-serif";
    this.ctx.fillStyle = 'rgba(247, 185, 40, 0.03)';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    this.ctx.fillText('A', this.canvas.width / 2, this.canvas.height / 2);
    this.ctx.restore();
  }

  drawCrosshair() {
    const mx = this.mouse.x;
    const my = this.mouse.y;

    this.ctx.save();
    this.ctx.strokeStyle = '#00F0FF';
    this.ctx.lineWidth = 1.5;
    this.ctx.shadowColor = '#00F0FF';
    this.ctx.shadowBlur = 8;

    // Círculo de Mira
    this.ctx.beginPath();
    this.ctx.arc(mx, my, 10, 0, Math.PI * 2);
    this.ctx.stroke();

    // Pontos cardeais da mira
    this.ctx.beginPath();
    this.ctx.moveTo(mx - 15, my);
    this.ctx.lineTo(mx - 5, my);
    this.ctx.moveTo(mx + 5, my);
    this.ctx.lineTo(mx + 15, my);
    this.ctx.moveTo(mx, my - 15);
    this.ctx.lineTo(mx, my - 5);
    this.ctx.moveTo(mx, my + 5);
    this.ctx.lineTo(mx, my + 15);
    this.ctx.stroke();

    this.ctx.restore();
  }
}

// Inicia o jogo quando o DOM carregar
window.addEventListener('DOMContentLoaded', () => {
  window.game = new MarvelGame();
});
