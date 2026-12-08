// Main Game Orchestrator: Scene, Minimap, HUD, FPS Counter & Game Loop

window.GameActive = false;
window.PlayerRef = null;
window.GameEnemies = [];
window.GameProjectiles = [];
window.GameParticles = null;
window.GameCamera = null;
window.DungeonGameInstance = null;

class DungeonGame {
  constructor() {
    window.DungeonGameInstance = this;

    this.container = document.getElementById('game-container');
    this.canvas = document.getElementById('game-canvas');
    this.minimapCanvas = document.getElementById('minimap');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    this.clock = new THREE.Clock();

    // Minimap throttling timer
    this.lastMinimapUpdate = 0;

    // FPS Counter
    this.fpsEl = document.getElementById('fps-counter');
    this.frameCount = 0;
    this.fpsTimer = 0;

    // Fog of war grid
    this.exploredMap = [];

    this.initThree();
    this.initDungeon();
    this.initUI();

    // Initialize graphics settings after scene is ready
    if (window.GraphicsSettings) {
      window.GraphicsSettings.init();
    }

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  initThree() {
    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x07090e);
    this.scene.fog = new THREE.FogExp2(0x07090e, 0.045);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.set(0, 1.6, 0);
    window.GameCamera = this.camera;

    // 3. Renderer with powerPreference & soft shadows
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false, // Disabling MSAA antialias delivers massive 30-40% FPS boost, especially on iGPUs!
      powerPreference: 'high-performance',
      precision: 'mediump'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5) * 0.85);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = false; // Default false for high FPS

    // 4. Ambient light
    const ambient = new THREE.AmbientLight(0x222638, 0.45);
    this.scene.add(ambient);

    // 5. Particle System
    this.particles = new ParticleSystem(this.scene);
    window.GameParticles = this.particles;

    // 6. Controls
    this.controls = new ControlsManager(this.camera, this.canvas);
    window.ControlsRef = this.controls;

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      if (window.GraphicsSettings) {
        window.GraphicsSettings.applyAll();
      } else {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      }
    });
  }

  initDungeon() {
    this.dungeon = new DungeonBuilder(this.scene, this.particles);
    this.dungeon.buildDungeon();
    window.GameDungeon = this.dungeon;

    this.player = new Player(this.camera, this.scene, this.dungeon);
    window.PlayerRef = this.player;

    this.spawnEnemies();
    this.resetMinimapExploration();
  }

  spawnEnemies() {
    window.GameEnemies = [];
    this.dungeon.enemySpawns.forEach(spawn => {
      let enemy;
      if (spawn.type === 'orc') {
        enemy = new OrcEnemy(this.scene, spawn.x, spawn.z);
      } else if (spawn.type === 'zombie') {
        enemy = new ZombieEnemy(this.scene, spawn.x, spawn.z);
      } else if (spawn.type === 'dragon') {
        enemy = new DragonEnemy(this.scene, spawn.x, spawn.z);
      } else if (spawn.type === 'gargoyle') {
        enemy = new SkyGargoyleEnemy(this.scene, spawn.x, spawn.z);
      } else if (spawn.type === 'storm_golem') {
        enemy = new StormGolemEnemy(this.scene, spawn.x, spawn.z);
      } else if (spawn.type === 'fishman') {
        enemy = new OceanFishmanEnemy(this.scene, spawn.x, spawn.z);
      } else if (spawn.type === 'kraken') {
        enemy = new OceanKrakenBoss(this.scene, spawn.x, spawn.z);
      } else {
        enemy = new SkeletonEnemy(this.scene, spawn.x, spawn.z, spawn.isBoss);
      }
      window.GameEnemies.push(enemy);
    });
  }

  resetMinimapExploration() {
    this.exploredMap = [];
    for (let z = 0; z < this.dungeon.gridHeight; z++) {
      this.exploredMap[z] = [];
      for (let x = 0; x < this.dungeon.gridWidth; x++) {
        this.exploredMap[z][x] = false;
      }
    }
  }

  initUI() {
    // Start button
    const startBtn = document.getElementById('btn-start-game');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        AudioSys.init();
        AudioSys.resume();
        this.startGame();
      });
    }

    // Resume button
    const resumeBtn = document.getElementById('btn-resume-game');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => {
        this.resumeGame();
      });
    }

    // Restart buttons
    const restartBtns = document.querySelectorAll('.btn-restart');
    restartBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        location.reload();
      });
    });

    // Audio HUD toggle button
    const audioBtn = document.getElementById('audio-toggle-btn');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        const enabled = AudioSys.toggle();
        audioBtn.innerHTML = enabled ? '🔊 Som: Ligado' : '🔇 Som: Desligado';
      });
    }

    // View mode HUD toggle button
    const viewBtn = document.getElementById('view-toggle-btn');
    if (viewBtn) {
      viewBtn.addEventListener('click', () => {
        if (this.player) {
          this.player.viewMode = this.player.viewMode === 'first' ? 'third' : 'first';
          viewBtn.innerHTML = this.player.viewMode === 'first' ? '👁️ Visão: 1ª Pessoa' : '👁️ Visão: 3ª Pessoa';
        }
      });
    }

    // Hotbar click events (direct triggers)
    const slotSword = document.getElementById('slot-sword');
    const slotFire = document.getElementById('slot-fireball');
    const slotIce = document.getElementById('slot-ice');
    const slotLightning = document.getElementById('slot-lightning');
    const slotHp = document.getElementById('slot-hp');
    const slotMp = document.getElementById('slot-mp');

    if (slotSword) {
      slotSword.addEventListener('click', () => {
        if (this.player) this.player.attack(window.GameEnemies, this.particles);
        window.TriggerSlotFeedback('slot-sword');
      });
    }
    if (slotFire) {
      slotFire.addEventListener('click', () => {
        if (this.player) this.player.castSpell('fireball', window.GameProjectiles, this.particles);
        window.TriggerSlotFeedback('slot-fireball');
      });
    }
    if (slotIce) {
      slotIce.addEventListener('click', () => {
        if (this.player) this.player.castSpell('ice', window.GameProjectiles, this.particles);
        window.TriggerSlotFeedback('slot-ice');
      });
    }
    if (slotLightning) {
      slotLightning.addEventListener('click', () => {
        if (this.player) this.player.castSpell('lightning', window.GameProjectiles, this.particles);
        window.TriggerSlotFeedback('slot-lightning');
      });
    }
    if (slotHp) {
      slotHp.addEventListener('click', () => {
        if (this.player) this.player.drinkHealthPotion(this.particles);
        window.TriggerSlotFeedback('slot-hp');
      });
    }
    if (slotMp) {
      slotMp.addEventListener('click', () => {
        if (this.player) this.player.drinkManaPotion(this.particles);
        window.TriggerSlotFeedback('slot-mp');
      });
    }
  }

  startGame() {
    window.GameActive = true;
    document.getElementById('screen-start').classList.remove('active');
    document.getElementById('hud').style.display = 'block';
    this.canvas.requestPointerLock();
    window.ShowBanner('Explore a Masmorra e Encontre o Portal!');
  }

  resumeGame() {
    window.GameActive = true;
    document.getElementById('screen-pause').classList.remove('active');
    this.canvas.requestPointerLock();
  }

  updateMinimap() {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const ts = this.dungeon.tileSize;
    const gw = this.dungeon.gridWidth;
    const gh = this.dungeon.gridHeight;

    const cellW = w / gw;
    const cellH = h / gh;

    const pGx = Math.floor((this.player.position.x + ts / 2) / ts);
    const pGz = Math.floor((this.player.position.z + ts / 2) / ts);

    const revealRadius = 4;
    for (let rz = -revealRadius; rz <= revealRadius; rz++) {
      for (let rx = -revealRadius; rx <= revealRadius; rx++) {
        const nx = pGx + rx;
        const nz = pGz + rz;
        if (nx >= 0 && nx < gw && nz >= 0 && nz < gh) {
          if (rx * rx + rz * rz <= revealRadius * revealRadius) {
            this.exploredMap[nz][nx] = true;
          }
        }
      }
    }

    for (let z = 0; z < gh; z++) {
      for (let x = 0; x < gw; x++) {
        if (!this.exploredMap[z][x]) {
          ctx.fillStyle = '#06080d';
          ctx.fillRect(x * cellW, z * cellH, cellW, cellH);
          continue;
        }

        const char = this.dungeon.layout[z][x];
        if (char === '1') {
          ctx.fillStyle = '#222838';
          ctx.fillRect(x * cellW, z * cellH, cellW, cellH);
        } else {
          ctx.fillStyle = '#0f1422';
          ctx.fillRect(x * cellW, z * cellH, cellW, cellH);
        }
      }
    }

    // Doors (Wood, Iron, Boss)
    if (this.dungeon.doors) {
      for (let i = 0; i < this.dungeon.doors.length; i++) {
        const d = this.dungeon.doors[i];
        if (!d.isOpen) {
          const dgx = Math.floor((d.worldPos.x + ts / 2) / ts);
          const dgz = Math.floor((d.worldPos.z + ts / 2) / ts);
          if (this.exploredMap[dgz] && this.exploredMap[dgz][dgx]) {
            const dx = (d.worldPos.x / ts) * cellW;
            const dz = (d.worldPos.z / ts) * cellH;
            if (d.type === 'boss') {
              ctx.fillStyle = '#ef4444'; // Red for boss door
            } else if (d.type === 'iron') {
              ctx.fillStyle = '#38bdf8'; // Glowing sky blue for iron door
            } else {
              ctx.fillStyle = '#b45309'; // Brown for wood door
            }
            ctx.fillRect(dx - 3, dz - 3, 6, 6);
          }
        }
      }
    }

    // Chests
    for (let i = 0; i < this.dungeon.chests.length; i++) {
      const c = this.dungeon.chests[i];
      if (!c.isOpen) {
        const cx = (c.worldPos.x / ts) * cellW;
        const cz = (c.worldPos.z / ts) * cellH;
        ctx.fillStyle = '#ffd700';
        ctx.fillRect(cx - 2.5, cz - 2.5, 5, 5);
      }
    }

    // Pickups (Keys & Key Bags) - Highly visible on minimap
    for (let i = 0; i < this.dungeon.pickups.length; i++) {
      const p = this.dungeon.pickups[i];
      if (!p.collected) {
        const px = (p.worldPos.x / ts) * cellW;
        const pz = (p.worldPos.z / ts) * cellH;
        if (p.type === 'iron_key') {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, pz, 3.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (p.type === 'boss_key') {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(px, pz, 4.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (p.type === 'key_bag') {
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(px, pz, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }

    // Enemies
    for (let i = 0; i < window.GameEnemies.length; i++) {
      const e = window.GameEnemies[i];
      if (!e.isDead) {
        const egx = Math.floor((e.position.x + ts / 2) / ts);
        const egz = Math.floor((e.position.z + ts / 2) / ts);
        if (this.exploredMap[egz] && this.exploredMap[egz][egx]) {
          const ex = (e.position.x / ts) * cellW;
          const ez = (e.position.z / ts) * cellH;
          if (e.enemyType === 'dragon') {
            ctx.fillStyle = '#ff6600'; // Fiery orange for Dragon
            ctx.beginPath();
            ctx.arc(ex, ez, 5.0, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.enemyType === 'kraken') {
            ctx.fillStyle = '#06b6d4'; // Glowing cyan for Kraken Boss
            ctx.beginPath();
            ctx.arc(ex, ez, 5.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.enemyType === 'gargoyle') {
            ctx.fillStyle = '#eab308'; // Celestial gold for Gargoyle
            ctx.beginPath();
            ctx.arc(ex, ez, 3.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.enemyType === 'storm_golem') {
            ctx.fillStyle = '#3b82f6'; // Storm blue for Cloud Golem
            ctx.beginPath();
            ctx.arc(ex, ez, 4.2, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.enemyType === 'fishman') {
            ctx.fillStyle = '#10b981'; // Emerald for Fishman
            ctx.beginPath();
            ctx.arc(ex, ez, 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.enemyType === 'orc') {
            ctx.fillStyle = '#22c55e'; // Emerald green for Orc
            ctx.beginPath();
            ctx.arc(ex, ez, 3.2, 0, Math.PI * 2);
            ctx.fill();
          } else if (e.enemyType === 'zombie') {
            ctx.fillStyle = '#84cc16'; // Toxic lime green for Zombie
            ctx.beginPath();
            ctx.arc(ex, ez, 2.8, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = e.isBoss ? '#ff0033' : '#ff4444'; // Skeletons
            ctx.beginPath();
            ctx.arc(ex, ez, e.isBoss ? 4 : 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Portal
    if (this.dungeon.portal) {
      const px = (this.dungeon.portal.worldPos.x / ts) * cellW;
      const pz = (this.dungeon.portal.worldPos.z / ts) * cellH;
      ctx.fillStyle = '#00f2fe';
      ctx.beginPath();
      ctx.arc(px, pz, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Player marker
    const pPx = (this.player.position.x / ts) * cellW;
    const pPz = (this.player.position.z / ts) * cellH;

    ctx.save();
    ctx.translate(pPx, pPz);
    ctx.rotate(-this.controls.yaw);

    ctx.fillStyle = '#4facfe';
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 4);
    ctx.lineTo(-4, 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  updateHUD() {
    if (!this.player) return;

    // Player Identity & Level
    const titleEl = document.getElementById('player-title');
    const levelEl = document.getElementById('player-level-badge');
    if (levelEl) levelEl.innerText = `Nível ${this.player.level}`;
    if (titleEl) {
      const titles = {
        1: '⚔️ Cavaleiro Aprendiz',
        2: '🛡️ Guerreiro das Sombras',
        3: '⚡ Mestre de Armas',
        4: '🔥 Campeão da Chama',
        5: '👑 Lorde Matador de Dragões'
      };
      titleEl.innerText = titles[this.player.level] || '🌟 Semideus Lendário';
    }

    // Health
    const hpBar = document.getElementById('hp-bar');
    const hpText = document.getElementById('hp-text');
    if (hpBar) hpBar.style.width = `${(this.player.hp / this.player.maxHp) * 100}%`;
    if (hpText) hpText.innerText = `${Math.ceil(this.player.hp)} / ${this.player.maxHp}`;

    // Mana
    const mpBar = document.getElementById('mp-bar');
    const mpText = document.getElementById('mp-text');
    if (mpBar) mpBar.style.width = `${(this.player.mp / this.player.maxMp) * 100}%`;
    if (mpText) mpText.innerText = `${Math.ceil(this.player.mp)} / ${this.player.maxMp}`;

    // Experience (EXP)
    const expBar = document.getElementById('exp-bar');
    const expText = document.getElementById('exp-text');
    const expNeeded = this.player.getExpForNextLevel ? this.player.getExpForNextLevel() : 100;
    if (expBar) expBar.style.width = `${Math.min(100, (this.player.exp / expNeeded) * 100)}%`;
    if (expText) expText.innerText = `${this.player.exp} / ${expNeeded}`;

    // Floor Badge
    const floorBadge = document.getElementById('floor-badge');
    if (floorBadge && this.dungeon) {
      const curF = window.GameCurrentFloor || 1;
      const fName = this.dungeon.floorNames ? this.dungeon.floorNames[curF] : 'Masmorra';
      floorBadge.innerText = `🏰 Andar ${curF}: ${fName}`;
    }

    // Active Weapon Badge
    const weaponIcon = document.getElementById('weapon-icon');
    const weaponName = document.getElementById('weapon-name');
    const curWep = this.player.weaponDefs ? this.player.weaponDefs[this.player.activeWeapon] : null;
    if (curWep) {
      if (weaponIcon) weaponIcon.innerText = curWep.icon;
      if (weaponName) weaponName.innerText = curWep.name.split(' ')[0];
    }

    // Stamina
    const stamBar = document.getElementById('stamina-bar');
    if (stamBar) stamBar.style.width = `${(this.player.stamina / this.player.maxStamina) * 100}%`;

    const goldCount = document.getElementById('gold-count');
    if (goldCount) goldCount.innerText = this.player.gold;

    const ironKeyCount = document.getElementById('iron-key-count');
    if (ironKeyCount) ironKeyCount.innerText = this.player.ironKeys;

    const bossKeyCount = document.getElementById('boss-key-count');
    if (bossKeyCount) bossKeyCount.innerText = this.player.bossKeys;

    const hpCount = document.getElementById('potion-hp-count');
    if (hpCount) hpCount.innerText = this.player.healthPotions;

    const mpCount = document.getElementById('potion-mp-count');
    if (mpCount) mpCount.innerText = this.player.manaPotions;

    // Sync Inventory screen if currently opened
    if (window.InventorySys && window.InventorySys.isOpen) {
      window.InventorySys.updateUI();
    }

    if (this.player.hp <= 0 && window.GameActive) {
      window.GameOver();
    }
  }

  animate() {
    requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.1);

    // Update FPS Counter
    this.frameCount++;
    this.fpsTimer += delta;
    if (this.fpsTimer >= 0.5) {
      const currentFps = Math.round(this.frameCount / this.fpsTimer);
      if (this.fpsEl) {
        this.fpsEl.innerText = `${currentFps} FPS`;
        if (currentFps >= 50) this.fpsEl.style.color = '#2ed573';
        else if (currentFps >= 30) this.fpsEl.style.color = '#ffa502';
        else this.fpsEl.style.color = '#ff4757';
      }
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    if (window.GameActive && this.player) {
      // 1. Update Player
      this.player.update(delta, this.controls.input);

      // 2. Update Dungeon Props with Light Culling
      this.dungeon.update(delta, this.player.position);

      // 3. Update Interactions
      this.controls.checkInteractions(this.player, this.dungeon);

      // 4. Update Enemies
      for (let i = 0; i < window.GameEnemies.length; i++) {
        window.GameEnemies[i].update(delta, this.player, this.particles);
      }

      // 5. Update Projectiles
      for (let i = window.GameProjectiles.length - 1; i >= 0; i--) {
        const proj = window.GameProjectiles[i];
        proj.update(delta, this.dungeon, window.GameEnemies, this.particles);
        if (proj.isDead) {
          window.GameProjectiles.splice(i, 1);
        }
      }

      // 6. Update Particles
      this.particles.update(delta);

      // 7. Throttled Minimap Update (saves CPU/GPU cycles)
      const now = performance.now();
      const interval = GraphicsSettings ? GraphicsSettings.minimapInterval : 100;
      if (now - this.lastMinimapUpdate > interval) {
        this.updateMinimap();
        this.lastMinimapUpdate = now;
      }

      // 8. Update HUD
      this.updateHUD();
    }

    // Render Scene
    this.renderer.render(this.scene, this.camera);

    // Capture frame for GIF Recorder immediately after WebGL render
    if (window.GifRecorder && window.GifRecorder.isRecording) {
      window.GifRecorder.captureFrame(this.canvas);
    }
  }
}

// Global Actions & UI helpers
window.GameCurrentFloor = 1;

window.UpdateWeaponHUD = function(def) {
  const icon = document.getElementById('weapon-icon');
  const name = document.getElementById('weapon-name');
  if (icon && def.icon) icon.innerText = def.icon;
  if (name && def.name) name.innerText = def.name.split(' ')[0];
  window.TriggerSlotFeedback('slot-sword');
};

window.GameNextFloor = function() {
  const game = window.DungeonGameInstance;
  if (!game || !game.dungeon) return;

  if (window.GameCurrentFloor < 7) {
    window.GameCurrentFloor++;
    const nextF = window.GameCurrentFloor;
    const floorName = game.dungeon.floorNames[nextF] || 'Masmorra';

    // Remove existing enemies from scene
    if (window.GameEnemies) {
      window.GameEnemies.forEach(e => {
        if (e.group) game.scene.remove(e.group);
      });
      window.GameEnemies = [];
    }

    // Remove existing projectiles from scene
    if (window.GameProjectiles) {
      window.GameProjectiles.forEach(p => {
        if (p.mesh) game.scene.remove(p.mesh);
      });
      window.GameProjectiles = [];
    }

    // Load next floor architecture & theme
    game.dungeon.loadFloor(nextF);

    // Reposition player at start
    game.player.position.copy(game.dungeon.playerStart);
    game.player.velocity.set(0, 0, 0);
    game.player.hp = Math.min(game.player.maxHp, game.player.hp + 50);
    game.player.mp = Math.min(game.player.maxMp, game.player.mp + 45);

    // Spawn new enemies for this floor
    game.spawnEnemies();

    // Reset minimap exploration
    game.resetMinimapExploration();

    if (window.AudioSys) window.AudioSys.playLevelUp();
    window.ShowBanner(`🏰 Avançou para o Andar ${nextF}: ${floorName}! (+50 HP/MP)`);
  } else {
    window.GameVictory();
  }
};

// Direct warp to any floor (1 to 7)
window.WarpToFloor = function(targetFloor) {
  const game = window.DungeonGameInstance;
  if (!game || !game.dungeon) return;

  targetFloor = Math.max(1, Math.min(7, parseInt(targetFloor, 10) || 1));
  window.GameCurrentFloor = targetFloor;
  const floorName = game.dungeon.floorNames[targetFloor] || 'Masmorra';

  // Remove existing enemies from scene
  if (window.GameEnemies) {
    window.GameEnemies.forEach(e => {
      if (e.group) game.scene.remove(e.group);
    });
    window.GameEnemies = [];
  }

  // Remove existing projectiles
  if (window.GameProjectiles) {
    window.GameProjectiles.forEach(p => {
      if (p.mesh) game.scene.remove(p.mesh);
    });
    window.GameProjectiles = [];
  }

  // Load target floor
  game.dungeon.loadFloor(targetFloor);

  // Reposition player at start
  game.player.position.copy(game.dungeon.playerStart);
  game.player.velocity.set(0, 0, 0);
  game.player.hp = game.player.maxHp;
  game.player.mp = game.player.maxMp;

  // Spawn enemies
  game.spawnEnemies();

  // Reset minimap exploration
  game.resetMinimapExploration();

  // Close modals if open
  const worldModal = document.getElementById('screen-world-select');
  if (worldModal) worldModal.classList.remove('active');
  const pauseModal = document.getElementById('screen-pause');
  if (pauseModal) pauseModal.classList.remove('active');

  window.GameActive = true;
  if (game.canvas) game.canvas.requestPointerLock();

  if (window.AudioSys) window.AudioSys.playLevelUp();
  window.ShowBanner(`🌀 Teleportado para o Andar ${targetFloor}: ${floorName}!`);
  if (window.UpdateInventoryUI) window.UpdateInventoryUI();
};

// Toggle World Selector Modal [T]
window.ToggleWorldSelectModal = function() {
  const modal = document.getElementById('screen-world-select');
  if (!modal) return;
  const isOpening = !modal.classList.contains('active');
  if (isOpening) {
    if (document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    modal.classList.add('active');
    modal.style.display = 'flex';
    modal.style.opacity = '1';
    modal.style.pointerEvents = 'auto';
  } else {
    modal.classList.remove('active');
    modal.style.display = 'none';
    modal.style.opacity = '0';
    modal.style.pointerEvents = 'none';
    const canvas = document.getElementById('game-canvas');
    if (
      canvas &&
      window.GameActive &&
      !document.getElementById('screen-settings').classList.contains('active') &&
      !document.getElementById('screen-pause').classList.contains('active') &&
      !document.getElementById('screen-start').classList.contains('active') &&
      (!window.InventorySys || !window.InventorySys.isOpen)
    ) {
      try { canvas.requestPointerLock(); } catch (e) {}
    }
  }
};

// Bag of Keys Shortcut (Button or Key Y)
window.GiveFullKeyBag = function() {
  const player = window.PlayerRef;
  if (!player) return;
  player.ironKeys = (player.ironKeys || 0) + 3;
  player.bossKeys = (player.bossKeys || 0) + 2;
  player.gold = (player.gold || 0) + 100;
  if (window.AudioSys) window.AudioSys.playKeyJingle();
  if (window.ShowBanner) window.ShowBanner('🎒 Saco Cheio de Chaves: +3 Chaves de Ferro & +2 do Chefe!');
  if (window.GameParticles && player.position) {
    window.GameParticles.spawnAura(player.position, 0xffd700);
  }
  if (window.InventorySys && window.InventorySys.isOpen) {
    window.InventorySys.updateUI();
  }
};

window.TriggerSlotFeedback = function(slotId) {
  const el = document.getElementById(slotId);
  if (!el) return;
  el.classList.add('cast-pulse');
  setTimeout(() => el.classList.remove('cast-pulse'), 300);
};

window.ShowBanner = function(msg) {
  const banner = document.getElementById('game-banner');
  if (!banner) return;
  banner.innerText = msg;
  banner.classList.add('show');
  clearTimeout(window.bannerTimer);
  window.bannerTimer = setTimeout(() => {
    banner.classList.remove('show');
  }, 2400);
};

window.PlayerUnstuck = function() {
  if (window.PlayerRef) {
    const success = window.PlayerRef.unstuck(window.GameParticles);
    const pauseScreen = document.getElementById('screen-pause');
    if (pauseScreen && pauseScreen.classList.contains('active')) {
      if (window.DungeonGameInstance) {
        window.DungeonGameInstance.resumeGame();
      }
    }
    return success;
  }
};

window.GamePause = function() {
  window.GameActive = false;
  document.getElementById('screen-pause').classList.add('active');
};

window.GameOver = function() {
  window.GameActive = false;
  document.exitPointerLock();
  document.getElementById('screen-gameover').classList.add('active');
  const summary = document.getElementById('death-stats');
  if (summary && window.PlayerRef) {
    const def = window.PlayerRef.weaponDefs[window.PlayerRef.activeWeapon] || { name: 'Espada' };
    summary.innerHTML = `
      <div class="stat-box"><span class="stat-label">Andar Alcançado</span><span class="stat-value">Andar ${window.GameCurrentFloor || 1} / 7</span></div>
      <div class="stat-box"><span class="stat-label">Nível de Personagem</span><span class="stat-value">Nível ${window.PlayerRef.level}</span></div>
      <div class="stat-box"><span class="stat-label">Arma Empunhada</span><span class="stat-value">${def.name}</span></div>
      <div class="stat-box"><span class="stat-label">Ouro Acumulado</span><span class="stat-value">${window.PlayerRef.gold}</span></div>
      <div class="stat-box"><span class="stat-label">Inimigos Derrotados</span><span class="stat-value">${window.GameEnemies.filter(e => e.isDead).length}</span></div>
    `;
  }
};

window.GameVictory = function() {
  window.GameActive = false;
  document.exitPointerLock();
  if (window.AudioSys) window.AudioSys.playVictory();
  document.getElementById('screen-victory').classList.add('active');
  const summary = document.getElementById('victory-stats');
  if (summary && window.PlayerRef) {
    const def = window.PlayerRef.weaponDefs[window.PlayerRef.activeWeapon] || { name: 'Espada' };
    summary.innerHTML = `
      <div class="stat-box"><span class="stat-label">Andares Conquistados</span><span class="stat-value">7 / 7 (Todos os 7 Mundos e Andares!)</span></div>
      <div class="stat-box"><span class="stat-label">Nível Final</span><span class="stat-value">Nível ${window.PlayerRef.level}</span></div>
      <div class="stat-box"><span class="stat-label">Arma Utilizada</span><span class="stat-value">${def.name}</span></div>
      <div class="stat-box"><span class="stat-label">Ouro Total</span><span class="stat-value">${window.PlayerRef.gold}</span></div>
      <div class="stat-box"><span class="stat-label">Inimigos Eliminados</span><span class="stat-value">${window.GameEnemies.filter(e => e.isDead).length}</span></div>
    `;
  }
};

// Start initialization once DOM is ready
function initGame() {
  if (!window.DungeonGameInstance) {
    new DungeonGame();
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}

