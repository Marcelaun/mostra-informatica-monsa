// Main Game Loop, Camera, Grid Renderer & UI Controller for Neon Edge: Kamilly
class GameEngine {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.state = 'MENU'; // 'MENU', 'PLAYING', 'PAUSED', 'LEVELUP', 'GAMEOVER'
    this.lastTime = 0;
    this.gameTime = 0;

    this.camera = { x: 0, y: 0, width: window.innerWidth, height: window.innerHeight };
    this.player = null;
    this.weapons = null;
    this.enemies = null;

    this.gridSize = 80;
    this.highScoreTime = Number(localStorage.getItem('kamilly_high_time') || 0);
    this.highScoreKills = Number(localStorage.getItem('kamilly_high_kills') || 0);

    this.initCanvas();
    this.initEvents();
    this.updateHighScoreDisplay();
  }

  initCanvas() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * dpr;
    this.canvas.height = window.innerHeight * dpr;
    this.ctx.resetTransform?.();
    this.ctx.scale(dpr, dpr);
    this.camera.width = window.innerWidth;
    this.camera.height = window.innerHeight;
  }

  updateHighScoreDisplay() {
    const hsElem = document.getElementById('high-score-val');
    if (hsElem) {
      const mins = Math.floor(this.highScoreTime / 60);
      const secs = Math.floor(this.highScoreTime % 60);
      const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      hsElem.textContent = `Recorde: ${timeStr} | ${this.highScoreKills} Abates`;
    }
  }

  startNewGame() {
    window.soundManager.ensureContext();
    window.soundManager.startMusic();

    this.player = new Player(0, 0);
    this.weapons = new WeaponManager(this.player);
    this.enemies = new EnemyManager(this.player);
    window.enemyManager = this.enemies;

    this.gameTime = 0;
    this.state = 'PLAYING';
    this.lastTime = performance.now();

    // Hide menus
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('pause-screen').classList.add('hidden');
    document.getElementById('levelup-screen').classList.add('hidden');
    document.getElementById('gameover-screen').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');

    this.updateWeaponsTray();
    requestAnimationFrame((t) => this.loop(t));
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      document.getElementById('pause-screen').classList.remove('hidden');
    } else if (this.state === 'PAUSED') {
      this.state = 'PLAYING';
      document.getElementById('pause-screen').classList.add('hidden');
      this.lastTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
  }

  triggerLevelUp() {
    this.state = 'LEVELUP';
    window.soundManager.playLevelUp();

    const container = document.getElementById('upgrade-cards-container');
    container.innerHTML = '';

    const choices = this.weapons.getAvailableUpgrades();
    choices.forEach(upg => {
      const card = document.createElement('div');
      card.className = `upgrade-card ${upg.rarity}`;
      card.innerHTML = `
        <div class="card-rarity">${upg.rarity}</div>
        <div class="card-icon">${upg.icon}</div>
        <div class="card-title">${upg.name}</div>
        <div class="card-desc">${upg.desc}</div>
        <div class="card-level-tag">${upg.levelText}</div>
      `;

      card.onclick = () => {
        upg.apply();
        this.updateWeaponsTray();
        document.getElementById('levelup-screen').classList.add('hidden');
        this.state = 'PLAYING';
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
      };

      container.appendChild(card);
    });

    document.getElementById('levelup-screen').classList.remove('hidden');
  }

  triggerGameOver() {
    this.state = 'GAMEOVER';
    window.soundManager.stopMusic();
    window.soundManager.playGameOver();

    // Check records
    if (this.gameTime > this.highScoreTime) {
      this.highScoreTime = this.gameTime;
      localStorage.setItem('kamilly_high_time', this.highScoreTime);
    }
    if (this.enemies.totalKills > this.highScoreKills) {
      this.highScoreKills = this.enemies.totalKills;
      localStorage.setItem('kamilly_high_kills', this.highScoreKills);
    }
    this.updateHighScoreDisplay();

    // Populate game over stats
    const mins = Math.floor(this.gameTime / 60);
    const secs = Math.floor(this.gameTime % 60);
    const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    document.getElementById('final-time').textContent = timeStr;
    document.getElementById('final-kills').textContent = this.enemies.totalKills;
    document.getElementById('final-level').textContent = this.player.level;

    document.getElementById('gameover-screen').classList.remove('hidden');
  }

  updateWeaponsTray() {
    const tray = document.getElementById('weapons-tray');
    if (!tray) return;
    tray.innerHTML = '';

    for (const key of Object.keys(this.weapons.weapons)) {
      const w = this.weapons.weapons[key];
      if (w.level > 0) {
        const slot = document.createElement('div');
        slot.className = 'weapon-slot active';
        slot.innerHTML = `
          <span class="icon">${w.icon}</span>
          <span class="lvl-tag">v${w.level}</span>
        `;
        tray.appendChild(slot);
      }
    }
  }

  updateHUD() {
    // 1. Timer
    const mins = Math.floor(this.gameTime / 60);
    const secs = Math.floor(this.gameTime % 60);
    document.getElementById('timer-val').textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    // 2. Kills & Level
    document.getElementById('kill-val').textContent = this.enemies.totalKills;
    document.getElementById('level-val').textContent = `NVL ${this.player.level}`;

    // 3. XP Bar
    const xpPct = Math.min(100, (this.player.xp / this.player.xpNeeded) * 100);
    document.getElementById('xp-bar-inner').style.width = `${xpPct}%`;
    document.getElementById('xp-text').textContent = `${this.player.xp} / ${this.player.xpNeeded} XP`;

    // 4. HP & Shield
    const hpPct = Math.max(0, (this.player.hp / this.player.stats.maxHp) * 100);
    document.getElementById('hp-bar-inner').style.width = `${hpPct}%`;
    document.getElementById('hp-num').textContent = `${Math.ceil(this.player.hp)}/${this.player.stats.maxHp}`;

    const shieldPct = Math.max(0, (this.player.shield / this.player.stats.maxShield) * 100);
    document.getElementById('shield-bar-inner').style.width = `${shieldPct}%`;
    document.getElementById('shield-num').textContent = `${Math.ceil(this.player.shield)}/${this.player.stats.maxShield}`;

    // 5. Dash status
    const dashText = document.getElementById('dash-text');
    if (this.player.dashCooldown <= 0) {
      dashText.textContent = 'PRONTO';
      dashText.className = 'dash-text dash-ready';
    } else {
      dashText.textContent = `${this.player.dashCooldown.toFixed(1)}s`;
      dashText.className = 'dash-text';
    }
  }

  loop(timestamp) {
    if (this.state !== 'PLAYING') return;

    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    // Clamp dt to avoid huge lag spikes
    if (dt > 0.1) dt = 0.1;

    this.gameTime += dt;

    // Update simulation
    this.player.update(dt, this.camera);
    this.weapons.update(dt, this.enemies.enemies);
    this.enemies.update(dt);
    window.particleEngine.update(dt);

    // Camera follow lerp with screen shake
    const targetCamX = this.player.x - this.camera.width / 2;
    const targetCamY = this.player.y - this.camera.height / 2;
    this.camera.x += (targetCamX - this.camera.x) * 0.12;
    this.camera.y += (targetCamY - this.camera.y) * 0.12;

    // Apply Screen Shake
    if (window.particleEngine.screenShake > 0) {
      const shakeMag = window.particleEngine.screenShake;
      this.camera.x += (Math.random() - 0.5) * shakeMag;
      this.camera.y += (Math.random() - 0.5) * shakeMag;
    }

    // Update HUD
    this.updateHUD();

    // Render frame
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }

  renderGrid() {
    const ctx = this.ctx;
    const w = this.camera.width;
    const h = this.camera.height;

    // Background gradient fill
    ctx.fillStyle = '#050711';
    ctx.fillRect(0, 0, w, h);

    // Cyberpunk dynamic grid
    ctx.strokeStyle = 'rgba(0, 243, 255, 0.08)';
    ctx.lineWidth = 1;

    const startX = -((this.camera.x % this.gridSize) + this.gridSize) % this.gridSize;
    const startY = -((this.camera.y % this.gridSize) + this.gridSize) % this.gridSize;

    ctx.beginPath();
    for (let x = startX; x < w; x += this.gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = startY; y < h; y += this.gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Occasional glowing node intersections
    ctx.fillStyle = 'rgba(0, 243, 255, 0.2)';
    for (let x = startX; x < w; x += this.gridSize * 3) {
      for (let y = startY; y < h; y += this.gridSize * 3) {
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.camera.width, this.camera.height);

    // 1. Grid
    this.renderGrid();

    // 2. Pickups, Bullets, Enemies
    this.enemies.render(this.ctx, this.camera);

    // 3. Player
    this.player.render(this.ctx, this.camera);

    // 4. Weapons & Orbital Blades
    this.weapons.render(this.ctx, this.camera);

    // 5. Particles, Slashes, Damage Numbers
    window.particleEngine.render(this.ctx, this.camera);
  }

  initEvents() {
    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      if (this.state === 'PLAYING') {
        if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') this.player.keys.up = true;
        if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') this.player.keys.down = true;
        if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') this.player.keys.left = true;
        if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') this.player.keys.right = true;
        if (e.code === 'Space') {
          e.preventDefault();
          this.player.dash();
        }
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          this.togglePause();
        }
      } else if (this.state === 'PAUSED') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          this.togglePause();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (!this.player) return;
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') this.player.keys.up = false;
      if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') this.player.keys.down = false;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') this.player.keys.left = false;
      if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') this.player.keys.right = false;
    });

    // Mouse aiming & Dash on right click
    window.addEventListener('mousemove', (e) => {
      if (this.player) {
        this.player.mouse.x = e.clientX;
        this.player.mouse.y = e.clientY;
      }
    });

    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.player && this.state === 'PLAYING') {
        this.player.dash();
      }
    });

    // UI Buttons
    document.getElementById('start-btn').addEventListener('click', () => {
      this.startNewGame();
    });

    document.getElementById('pause-btn').addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('resume-btn').addEventListener('click', () => {
      this.togglePause();
    });

    document.getElementById('restart-btn').addEventListener('click', () => {
      this.startNewGame();
    });

    document.getElementById('gameover-restart-btn').addEventListener('click', () => {
      this.startNewGame();
    });

    // Audio toggle
    const audioBtn = document.getElementById('audio-toggle-btn');
    audioBtn.addEventListener('click', () => {
      const isMuted = window.soundManager.toggleMute();
      audioBtn.textContent = isMuted ? '🔇 ÁUDIO: OFF' : '🔊 ÁUDIO: ON';
    });

    // Virtual Touch Joystick for mobile / tablets
    const joyZone = document.getElementById('joystick-zone');
    const joyThumb = document.getElementById('joystick-thumb');
    const mobileDash = document.getElementById('mobile-dash-btn');

    if (joyZone && joyThumb) {
      let touchId = null;
      let center = { x: 60, y: 60 };

      joyZone.addEventListener('touchstart', (e) => {
        const touch = e.changedTouches[0];
        touchId = touch.identifier;
        const rect = joyZone.getBoundingClientRect();
        center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        updateJoystick(touch.clientX, touch.clientY);
      }, { passive: false });

      joyZone.addEventListener('touchmove', (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === touchId) {
            updateJoystick(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
            break;
          }
        }
      }, { passive: false });

      const resetJoy = () => {
        touchId = null;
        joyThumb.style.transform = `translate(0px, 0px)`;
        if (this.player) {
          this.player.joystickVector = { x: 0, y: 0 };
        }
      };

      joyZone.addEventListener('touchend', resetJoy);
      joyZone.addEventListener('touchcancel', resetJoy);

      const updateJoystick = (cx, cy) => {
        const dx = cx - center.x;
        const dy = cy - center.y;
        const dist = Math.hypot(dx, dy);
        const maxDist = 45;
        const clampedDist = Math.min(dist, maxDist);
        const angle = Math.atan2(dy, dx);

        const tx = Math.cos(angle) * clampedDist;
        const ty = Math.sin(angle) * clampedDist;
        joyThumb.style.transform = `translate(${tx}px, ${ty}px)`;

        if (this.player) {
          this.player.joystickVector = {
            x: tx / maxDist,
            y: ty / maxDist
          };
          this.player.facingAngle = angle;
        }
      };
    }

    if (mobileDash) {
      mobileDash.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (this.player && this.state === 'PLAYING') {
          this.player.dash();
        }
      });
    }
  }
}

// Start Game Engine when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  window.gameEngine = new GameEngine();
});
