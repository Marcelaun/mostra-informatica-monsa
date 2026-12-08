// js/ui.js - HUD, Hotbar, Marvel Heroes Selector, Superpowers, Inventory & Debug
import { BLOCK_DEFS, BLOCK_AIR } from './textures.js';
import { HEROES } from './marvel_skins.js';
import { audio } from './audio.js';

export class UIManager {
  constructor(game) {
    this.game = game;
    this.hotbarSlots = [7, 33, 34, 35, 36, 37, 38, 14, 41]; // Full House Building & Dinamite TNT Kit!
    this.activeSlotIndex = 0;

    this.isPaused = false;
    this.isInventoryOpen = false;
    this.isHeroesOpen = false;
    this.isTradeOpen = false;
    this.currentVillager = null;
    this.showDebug = false;

    this.fps = 60;
    this.frames = 0;
    this.lastFpsUpdate = performance.now();

    this.splashPhrases = [
      'Vingadores... Avante!',
      'Bora construir! - Paulo (11 anos)',
      '12.334.556.667.788.899.900 pessoas com o Paulo!',
      'O pai tá on! - Neymar Jr',
      'Cabelos cacheados no comando!',
      'Multidão em festa nas vilas!',
      'Eu sou o Homem de Ferro!',
      'HULK ESMAGA!',
      'Com grandes poderes...',
      'Toca no pai!',
      'Pelo poder de Asgard!',
      'Eu posso fazer isso o dia todo!',
      'Pressione M para Heróis!',
      'Pressione R para Superpoder!',
      'Pressione V para 3ª Pessoa!'
    ];

    this.cacheDOMElements();
    this.setupSplashText();
    this.setupHotbar();
    this.setupInventoryGrid();
    this.setupHeroesGrid();
    this.updateHeroBadge();
    this.updateEmeraldUI();
    this.bindEvents();
  }

  cacheDOMElements() {
    this.startScreen = document.getElementById('start-screen');
    this.btnStart = document.getElementById('btn-start');
    this.btnNewWorld = document.getElementById('btn-new-world');
    this.seedInput = document.getElementById('seed-input');
    this.splashTextEl = document.getElementById('splash-text');
    this.btnOpenHeroesMenu = document.getElementById('btn-open-heroes-menu');

    this.hud = document.getElementById('hud');
    this.hotbarEl = document.getElementById('hotbar');
    this.blockToast = document.getElementById('block-toast');
    this.debugScreen = document.getElementById('debug-screen');

    // Marvel Widgets
    this.heroBadge = document.getElementById('hero-badge');
    this.heroBadgeIcon = document.getElementById('hero-badge-icon');
    this.heroBadgeName = document.getElementById('hero-badge-name');
    this.heroBadgePower = document.getElementById('hero-badge-power');

    // World Population Badge
    this.populationBadge = document.getElementById('population-badge');
    this.popCounter = document.getElementById('pop-counter');

    this.btnTriggerPower = document.getElementById('btn-trigger-power');
    this.powerNameLabel = document.getElementById('power-name-label');
    this.powerCooldownFill = document.getElementById('power-cooldown-fill');

    // Pause Menu
    this.pauseMenu = document.getElementById('pause-menu');
    this.btnResume = document.getElementById('btn-resume');
    this.btnPauseNewWorld = document.getElementById('btn-pause-new-world');
    this.btnPauseHeroes = document.getElementById('btn-pause-heroes');
    this.btnToggleVillain = document.getElementById('btn-toggle-villain');
    this.btnToggleCamera = document.getElementById('btn-toggle-camera');
    this.btnToggleFly = document.getElementById('btn-toggle-fly');
    this.btnToggleMusic = document.getElementById('btn-toggle-music');
    this.sliderTimeOfDay = document.getElementById('slider-time-of-day');
    this.sliderVolume = document.getElementById('slider-volume');

    // Modals
    this.heroesModal = document.getElementById('heroes-modal');
    this.heroesGrid = document.getElementById('heroes-grid');
    this.btnCloseHeroes = document.getElementById('btn-close-heroes');

    this.inventoryModal = document.getElementById('inventory-modal');
    this.inventoryGrid = document.getElementById('inventory-grid');
    this.btnCloseInventory = document.getElementById('btn-close-inventory');

    this.controlsModal = document.getElementById('controls-modal');
    this.btnOpenControls = document.getElementById('btn-open-controls');
    this.btnCloseControls = document.getElementById('btn-close-controls');

    this.healthBar = document.getElementById('health-bar');
    this.hungerBar = document.getElementById('hunger-bar');

    // MCU Levels & XP Elements
    this.playerLevelNumber = document.getElementById('player-level-number');
    this.playerRankTitle = document.getElementById('player-rank-title');
    this.xpBarFill = document.getElementById('xp-bar-fill');
    this.xpTextLabel = document.getElementById('xp-text-label');
    this.levelUpBanner = document.getElementById('level-up-banner');
    this.bannerLevelNum = document.getElementById('banner-level-num');
    this.bannerRankTitle = document.getElementById('banner-rank-title');
    this.hurtOverlay = document.getElementById('hurt-overlay');

    // Emerald Currency & Village Trading Elements
    this.emeraldBadge = document.getElementById('emerald-badge');
    this.emeraldCount = document.getElementById('emerald-count');
    this.tradeModal = document.getElementById('trade-modal');
    this.tradeVillagerTitle = document.getElementById('trade-villager-title');
    this.tradeVillagerSubtitle = document.getElementById('trade-villager-subtitle');
    this.tradePlayerEmeralds = document.getElementById('trade-player-emeralds');
    this.tradePlayerWheat = document.getElementById('trade-player-wheat');
    this.tradeItemsList = document.getElementById('trade-items-list');
    this.btnCloseTrade = document.getElementById('btn-close-trade');
  }

  setupSplashText() {
    if (this.splashTextEl) {
      const idx = Math.floor(Math.random() * this.splashPhrases.length);
      this.splashTextEl.textContent = this.splashPhrases[idx];
    }
  }

  setupHotbar() {
    this.hotbarEl.innerHTML = '';
    for (let i = 0; i < 9; i++) {
      const blockId = this.hotbarSlots[i];
      const slot = document.createElement('div');
      slot.className = `hotbar-slot ${i === this.activeSlotIndex ? 'active' : ''}`;
      slot.dataset.index = i;

      const keyLabel = document.createElement('span');
      keyLabel.className = 'slot-key';
      keyLabel.textContent = i + 1;
      slot.appendChild(keyLabel);

      const iconImg = document.createElement('img');
      iconImg.className = 'slot-icon';
      iconImg.src = this.game.textureManager.icons[blockId] || '';
      iconImg.alt = BLOCK_DEFS[blockId]?.name || '';
      slot.appendChild(iconImg);

      slot.addEventListener('click', () => {
        this.selectSlot(i);
      });

      this.hotbarEl.appendChild(slot);
    }
  }

  setupInventoryGrid() {
    this.inventoryGrid.innerHTML = '';
    for (const [idStr, def] of Object.entries(BLOCK_DEFS)) {
      const id = parseInt(idStr, 10);
      if (id === BLOCK_AIR) continue;

      const item = document.createElement('div');
      item.className = 'inv-item';
      item.title = def.name;

      const img = document.createElement('img');
      img.src = this.game.textureManager.icons[id] || '';
      img.alt = def.name;
      item.appendChild(img);

      const nameLabel = document.createElement('span');
      nameLabel.className = 'inv-name';
      nameLabel.textContent = def.name;
      item.appendChild(nameLabel);

      item.addEventListener('click', () => {
        this.hotbarSlots[this.activeSlotIndex] = id;
        this.setupHotbar();
        this.selectSlot(this.activeSlotIndex);
        this.toggleInventory(false);
      });

      this.inventoryGrid.appendChild(item);
    }
  }

  // Setup Marvel Heroes Selection Cards
  setupHeroesGrid() {
    this.heroesGrid.innerHTML = '';

    for (const [heroId, hero] of Object.entries(HEROES)) {
      const card = document.createElement('div');
      card.className = `hero-card ${heroId === this.game.player.currentHeroId ? 'active' : ''}`;
      card.style.borderColor = hero.accentColor;

      const avatar = document.createElement('img');
      avatar.className = 'hero-card-avatar';
      avatar.src = this.game.skinManager.icons[heroId] || '';
      avatar.alt = hero.name;
      card.appendChild(avatar);

      const infoBox = document.createElement('div');
      infoBox.className = 'hero-card-info';

      const title = document.createElement('h3');
      title.textContent = hero.name;
      title.style.color = hero.accentColor;
      infoBox.appendChild(title);

      const sub = document.createElement('p');
      sub.className = 'hero-card-subtitle';
      sub.textContent = hero.subtitle;
      infoBox.appendChild(sub);

      const power = document.createElement('p');
      power.className = 'hero-card-power';
      power.innerHTML = `<strong>⚡ ${hero.powerName}:</strong> ${hero.powerDesc}`;
      infoBox.appendChild(power);

      card.appendChild(infoBox);

      const btnSelect = document.createElement('button');
      btnSelect.className = 'mc-btn hero-select-btn';
      btnSelect.textContent = heroId === this.game.player.currentHeroId ? 'EQUIPADO' : 'EQUIPAR';
      card.appendChild(btnSelect);

      card.addEventListener('click', () => {
        this.selectHero(heroId);
      });

      this.heroesGrid.appendChild(card);
    }
  }

  selectHero(heroId) {
    this.game.player.setHero(heroId);
    this.updateHeroBadge();
    this.setupHeroesGrid();
    this.toggleHeroes(false);
    this.showBlockToast(`Herói Equipado: ${HEROES[heroId].name}!`);
  }

  updateHeroBadge() {
    const heroId = this.game.player.currentHeroId;
    const hero = HEROES[heroId];
    if (!hero) return;

    if (this.heroBadgeIcon) {
      this.heroBadgeIcon.src = this.game.skinManager.icons[heroId] || '';
    }
    if (this.heroBadgeName) {
      this.heroBadgeName.textContent = hero.name;
      this.heroBadgeName.style.color = hero.accentColor;
    }
    if (this.heroBadgePower) {
      this.heroBadgePower.textContent = `Poder: ${hero.powerName}`;
    }
    if (this.powerNameLabel) {
      this.powerNameLabel.textContent = hero.powerName.toUpperCase();
    }
  }

  selectSlot(index) {
    if (index < 0 || index >= 9) return;
    this.activeSlotIndex = index;
    const blockId = this.hotbarSlots[index];
    this.game.player.setSelectedBlock(blockId);
    this.game.weaponsManager?.disableWeaponMode();

    const slots = this.hotbarEl.children;
    for (let i = 0; i < slots.length; i++) {
      slots[i].classList.toggle('active', i === index);
    }

    this.showBlockToast(BLOCK_DEFS[blockId]?.name || '');
  }

  showBlockToast(text) {
    if (!this.blockToast) return;
    this.blockToast.textContent = text;
    this.blockToast.classList.add('show');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.blockToast.classList.remove('show');
    }, 1800);
  }

  toggleInventory(forcedState) {
    this.isInventoryOpen = forcedState !== undefined ? forcedState : !this.isInventoryOpen;
    this.inventoryModal.classList.toggle('hidden', !this.isInventoryOpen);

    if (this.isInventoryOpen) {
      this.toggleHeroes(false);
      this.closeTradeModal();
      document.exitPointerLock();
    } else {
      if (!this.isPaused && !this.isHeroesOpen && !this.isTradeOpen) {
        this.game.renderer.domElement.requestPointerLock();
      }
    }
  }

  toggleHeroes(forcedState) {
    this.isHeroesOpen = forcedState !== undefined ? forcedState : !this.isHeroesOpen;
    this.heroesModal.classList.toggle('hidden', !this.isHeroesOpen);

    if (this.isHeroesOpen) {
      this.toggleInventory(false);
      this.closeTradeModal();
      this.setupHeroesGrid();
      document.exitPointerLock();
    } else {
      if (!this.isPaused && !this.isInventoryOpen && !this.isTradeOpen) {
        this.game.renderer.domElement.requestPointerLock();
      }
    }
  }

  togglePause(paused) {
    this.isPaused = paused;
    this.pauseMenu.classList.toggle('hidden', !this.isPaused);

    if (this.isPaused) {
      this.closeTradeModal();
      document.exitPointerLock();
      if (this.btnToggleFly) {
        this.btnToggleFly.textContent = `Modo Voo (F): ${this.game.player.isFlying ? 'LIGADO' : 'DESLIGADO'}`;
      }
      if (this.btnToggleVillain && this.game.villainManager) {
        const bossDef = this.game.villainManager.getCurrentBossId();
        this.btnToggleVillain.textContent = `Vilão Ativo: ${bossDef.toUpperCase()} (Clique p/ Trocar)`;
      }
      if (this.btnToggleCamera) {
        const camModes = ['1ª PESSOA', '3ª PESSOA (ATRÁS)', '3ª PESSOA (FRENTE)'];
        this.btnToggleCamera.textContent = `Câmera (V): ${camModes[this.game.player.viewMode]}`;
      }
    } else {
      this.game.renderer.domElement.requestPointerLock();
    }
  }

  bindEvents() {
    this.btnStart.addEventListener('click', () => {
      audio.init();
      audio.playClick();
      this.startScreen.classList.add('hidden');
      this.hud.classList.remove('hidden');
      this.game.renderer.domElement.requestPointerLock();
    });

    this.btnOpenHeroesMenu?.addEventListener('click', () => {
      this.toggleHeroes(true);
    });

    this.heroBadge?.addEventListener('click', () => {
      this.toggleHeroes();
    });

    this.populationBadge?.addEventListener('click', () => {
      this.game.chatManager?.executeCommand('/multidao');
    });

    this.btnPauseHeroes?.addEventListener('click', () => {
      this.toggleHeroes(true);
    });

    this.btnNewWorld?.addEventListener('click', () => {
      const customSeed = parseInt(this.seedInput.value, 10) || Math.floor(Math.random() * 999999);
      this.game.regenerateWorld(customSeed);
    });

    this.btnPauseNewWorld?.addEventListener('click', () => {
      const newSeed = Math.floor(Math.random() * 999999);
      this.game.regenerateWorld(newSeed);
      this.togglePause(false);
    });

    this.btnResume?.addEventListener('click', () => {
      this.togglePause(false);
    });

    this.btnToggleFly?.addEventListener('click', () => {
      this.game.player.isFlying = !this.game.player.isFlying;
      this.btnToggleFly.textContent = `Modo Voo (F): ${this.game.player.isFlying ? 'LIGADO' : 'DESLIGADO'}`;
    });

    this.btnToggleCamera?.addEventListener('click', () => {
      this.game.player.viewMode = (this.game.player.viewMode + 1) % 3;
      const camModes = ['1ª PESSOA', '3ª PESSOA (ATRÁS)', '3ª PESSOA (FRENTE)'];
      this.btnToggleCamera.textContent = `Câmera (V): ${camModes[this.game.player.viewMode]}`;
    });

    this.btnTriggerPower?.addEventListener('click', () => {
      this.game.powerManager.triggerPower();
    });

    this.btnToggleVillain?.addEventListener('click', () => {
      const nextName = this.game.villainManager.cycleBoss();
      this.btnToggleVillain.textContent = `Vilão Ativo: ${nextName.toUpperCase()} (Clique p/ Trocar)`;
      this.showBlockToast(`Vilão alterado para: ${nextName}!`);
    });

    this.btnToggleMusic?.addEventListener('click', () => {
      const active = audio.toggleMusic();
      this.btnToggleMusic.textContent = `Música Ambiente: ${active ? 'TOCANDO' : 'PAUSADA'}`;
    });

    this.sliderTimeOfDay?.addEventListener('input', (e) => {
      this.game.sky.timeOfDay = parseFloat(e.target.value);
    });

    this.sliderVolume?.addEventListener('input', (e) => {
      audio.volume = parseFloat(e.target.value);
    });

    this.btnOpenControls?.addEventListener('click', () => {
      this.controlsModal.classList.remove('hidden');
    });

    this.btnCloseControls?.addEventListener('click', () => {
      this.controlsModal.classList.add('hidden');
    });

    this.btnCloseInventory?.addEventListener('click', () => {
      this.toggleInventory(false);
    });

    this.btnCloseHeroes?.addEventListener('click', () => {
      this.toggleHeroes(false);
    });

    this.btnCloseTrade?.addEventListener('click', () => {
      this.closeTradeModal();
    });

    window.addEventListener('keydown', (e) => {
      if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;

      if (e.key >= '1' && e.key <= '9') {
        const slotIdx = parseInt(e.key, 10) - 1;
        this.selectSlot(slotIdx);
      }

      if (e.code === 'KeyE') {
        if (!this.isPaused && !this.isHeroesOpen) {
          this.toggleInventory();
        }
      }

      // 'M' Key to toggle Marvel Heroes Menu
      if (e.code === 'KeyM') {
        if (!this.isPaused && !this.isInventoryOpen) {
          this.toggleHeroes();
        }
      }

      if (e.code === 'F3') {
        e.preventDefault();
        this.showDebug = !this.showDebug;
        this.debugScreen.classList.toggle('hidden', !this.showDebug);
      }

      if (e.code === 'Escape') {
        if (this.game.mcSystems?.isCraftingOpen) {
          this.game.mcSystems.closeCrafting();
        } else if (this.isTradeOpen) {
          this.closeTradeModal();
        } else if (this.isHeroesOpen) {
          this.toggleHeroes(false);
        } else if (this.isInventoryOpen) {
          this.toggleInventory(false);
        } else if (!this.startScreen.classList.contains('hidden')) {
          // In start screen
        } else {
          this.togglePause(!this.isPaused);
        }
      }
    });

    window.addEventListener('wheel', (e) => {
      if (document.pointerLockElement !== this.game.renderer.domElement) return;
      if (e.deltaY > 0) {
        this.selectSlot((this.activeSlotIndex + 1) % 9);
      } else {
        this.selectSlot((this.activeSlotIndex + 8) % 9);
      }
    });

    document.addEventListener('pointerlockchange', () => {
      const isLocked = document.pointerLockElement === this.game.renderer.domElement;
      const isCrafting = this.game.mcSystems?.isCraftingOpen;
      if (!isLocked && !this.isInventoryOpen && !this.isHeroesOpen && !this.isTradeOpen && !isCrafting && this.startScreen.classList.contains('hidden')) {
        this.togglePause(true);
      }
    });
  }

  update(delta) {
    this.frames++;
    const now = performance.now();
    if (now - this.lastFpsUpdate >= 500) {
      this.fps = Math.round((this.frames * 1000) / (now - this.lastFpsUpdate));
      this.frames = 0;
      this.lastFpsUpdate = now;
    }

    // Update Superpower Cooldown Bar
    if (this.powerCooldownFill && this.game.powerManager) {
      const pm = this.game.powerManager;
      if (pm.cooldown > 0) {
        const pct = ((pm.maxCooldown - pm.cooldown) / pm.maxCooldown) * 100;
        this.powerCooldownFill.style.width = `${pct}%`;
        this.btnTriggerPower?.classList.add('cooling');
      } else {
        this.powerCooldownFill.style.width = '100%';
        this.btnTriggerPower?.classList.remove('cooling');
      }
    }

    // Update F3 Debug Screen
    if (this.showDebug) {
      const p = this.game.player.position;
      const yawDeg = (THREE.MathUtils.radToDeg(this.game.player.yaw) % 360 + 360) % 360;

      let facing = 'Norte (-Z)';
      if (yawDeg >= 45 && yawDeg < 135) facing = 'Oeste (-X)';
      else if (yawDeg >= 135 && yawDeg < 225) facing = 'Sul (+Z)';
      else if (yawDeg >= 225 && yawDeg < 315) facing = 'Leste (+X)';

      const tb = this.game.player.targetedBlock;
      let targetInfo = 'Nenhum';
      if (tb && tb.hit) {
        const def = BLOCK_DEFS[tb.block.type];
        targetInfo = `${def?.name || 'Bloco'} [${tb.block.x}, ${tb.block.y}, ${tb.block.z}]`;
      }

      const camModes = ['1ª Pessoa', '3ª Pessoa (Atrás)', '3ª Pessoa (Frente)'];

      this.debugScreen.innerHTML = `
        <div class="dbg-line bold">Minicraft Marvel 3D (Three.js v0.160)</div>
        <div class="dbg-line">Herói Ativo: <span>${HEROES[this.game.player.currentHeroId]?.name}</span></div>
        <div class="dbg-line">Modo Câmera (V): <span>${camModes[this.game.player.viewMode]}</span></div>
        <div class="dbg-line">FPS: <span>${this.fps}</span> (Delta: ${(delta * 1000).toFixed(1)}ms)</div>
        <div class="dbg-line">XYZ: <span>${p.x.toFixed(2)} / ${p.y.toFixed(2)} / ${p.z.toFixed(2)}</span></div>
        <div class="dbg-line">Chunk: <span>${Math.floor(p.x / 16)}, ${Math.floor(p.z / 16)}</span></div>
        <div class="dbg-line">Olhando: <span>${facing} (${yawDeg.toFixed(1)}°)</span></div>
        <div class="dbg-line">Modo Voo (F): <span>${this.game.player.isFlying ? 'LIGADO' : 'DESLIGADO'}</span></div>
        <div class="dbg-line">Mirando em: <span>${targetInfo}</span></div>
        <div class="dbg-line">Hora do Dia: <span>${(this.game.sky.timeOfDay * 24).toFixed(1)}h</span></div>
      `;
    }

    this.updateHealthBar();
    this.updateLevelUI();
  }

  updateLevelUI() {
    if (!this.playerLevelNumber || !this.game.player) return;

    const p = this.game.player;
    this.playerLevelNumber.textContent = p.level;
    if (this.playerRankTitle) {
      this.playerRankTitle.textContent = p.rankTitle;
    }

    const pct = Math.min(100, Math.max(0, (p.xp / p.xpToNext) * 100));
    if (this.xpBarFill) {
      this.xpBarFill.style.width = `${pct}%`;
    }
    if (this.xpTextLabel) {
      this.xpTextLabel.textContent = `${p.xp} / ${p.xpToNext} XP`;
    }
  }

  triggerLevelUpBanner(level, rankTitle) {
    if (!this.levelUpBanner) return;

    if (this.bannerLevelNum) this.bannerLevelNum.textContent = `NÍVEL ${level}`;
    if (this.bannerRankTitle) this.bannerRankTitle.textContent = rankTitle;

    this.levelUpBanner.classList.remove('hidden');
    clearTimeout(this.levelUpTimeout);
    this.levelUpTimeout = setTimeout(() => {
      this.levelUpBanner.classList.add('hidden');
    }, 4500);
  }

  triggerHurtFlash() {
    if (!this.hurtOverlay) return;
    this.hurtOverlay.classList.add('active');
    clearTimeout(this.hurtTimeout);
    this.hurtTimeout = setTimeout(() => {
      this.hurtOverlay.classList.remove('active');
    }, 140);
  }

  updateHealthBar() {
    const hp = this.game.player.health;
    if (!this.healthBar) return;

    let heartsHtml = '';
    for (let i = 0; i < 10; i++) {
      const heartVal = (i + 1) * 2;
      if (hp >= heartVal) {
        heartsHtml += '<span class="heart full">❤️</span>';
      } else if (hp >= heartVal - 1) {
        heartsHtml += '<span class="heart half">💔</span>';
      } else {
        heartsHtml += '<span class="heart empty">🖤</span>';
      }
    }
    this.healthBar.innerHTML = heartsHtml;
  }

  // ============================================================
  // MINECRAFT VILLAGER TRADING SYSTEM
  // ============================================================

  openTradeModal(villager) {
    if (!villager) return;
    this.currentVillager = villager;
    this.isTradeOpen = true;

    if (this.tradeVillagerTitle) {
      this.tradeVillagerTitle.textContent = `🏪 [ALDEÃO] ${villager.prof.name.toUpperCase()}`;
    }
    if (this.tradeVillagerSubtitle) {
      this.tradeVillagerSubtitle.textContent = villager.prof.title;
    }

    this.tradeModal?.classList.remove('hidden');
    this.updateEmeraldUI();
    this.renderTrades();
    document.exitPointerLock();
  }

  closeTradeModal() {
    if (!this.isTradeOpen) return;
    this.isTradeOpen = false;
    this.currentVillager = null;
    this.tradeModal?.classList.add('hidden');

    if (!this.isPaused && !this.isInventoryOpen && !this.isHeroesOpen) {
      this.game.renderer.domElement.requestPointerLock();
    }
  }

  updateEmeraldUI() {
    const p = this.game?.player;
    if (!p) return;

    if (this.emeraldCount) {
      this.emeraldCount.textContent = p.emeralds || 0;
    }
    if (this.tradePlayerEmeralds) {
      this.tradePlayerEmeralds.textContent = p.emeralds || 0;
    }
    if (this.tradePlayerWheat) {
      this.tradePlayerWheat.textContent = p.wheatCount || 0;
    }
  }

  renderTrades() {
    if (!this.currentVillager || !this.tradeItemsList) return;
    this.tradeItemsList.innerHTML = '';

    const trades = this.currentVillager.prof.trades || [];
    const p = this.game.player;

    for (const trade of trades) {
      const row = document.createElement('div');
      row.className = 'trade-row';

      const hasSufficient = trade.cost.type === 'wheat'
        ? (p.wheatCount || 0) >= trade.cost.amount
        : (p.emeralds || 0) >= trade.cost.amount;

      if (!hasSufficient) {
        row.classList.add('insufficient');
      }

      // Visual Cost -> Reward
      const visualBox = document.createElement('div');
      visualBox.className = 'trade-deal-visual';

      const costBox = document.createElement('div');
      costBox.className = 'trade-cost-box';
      costBox.textContent = trade.cost.label;
      visualBox.appendChild(costBox);

      const arrow = document.createElement('span');
      arrow.className = 'trade-arrow';
      arrow.textContent = '➜';
      visualBox.appendChild(arrow);

      const rewardBox = document.createElement('div');
      rewardBox.className = 'trade-reward-box';
      rewardBox.textContent = trade.reward.label;
      visualBox.appendChild(rewardBox);

      row.appendChild(visualBox);

      // Info text
      const infoBox = document.createElement('div');
      infoBox.className = 'trade-row-info';

      const titleEl = document.createElement('div');
      titleEl.className = 'trade-row-title';
      titleEl.textContent = trade.title;
      infoBox.appendChild(titleEl);

      const descEl = document.createElement('div');
      descEl.className = 'trade-row-desc';
      descEl.textContent = trade.desc;
      infoBox.appendChild(descEl);

      row.appendChild(infoBox);

      // Trade Action Button
      const btnTrade = document.createElement('button');
      btnTrade.className = 'mc-btn btn-trade-action primary';
      btnTrade.textContent = 'TROCAR';
      if (!hasSufficient) {
        btnTrade.disabled = true;
      }

      btnTrade.addEventListener('click', () => {
        this.executeTrade(trade);
      });

      row.appendChild(btnTrade);

      this.tradeItemsList.appendChild(row);
    }
  }

  executeTrade(trade) {
    const p = this.game.player;
    if (!p) return;

    if (trade.cost.type === 'wheat') {
      if ((p.wheatCount || 0) < trade.cost.amount) {
        this.showBlockToast(`Precisa de ${trade.cost.amount} trigos! Colha nas plantações.`);
        audio.playBlockBreak('wood');
        return;
      }
      p.wheatCount -= trade.cost.amount;
      p.addEmeralds(trade.reward.amount);
    } else if (trade.cost.type === 'emerald') {
      if ((p.emeralds || 0) < trade.cost.amount) {
        this.showBlockToast(`Esmeraldas insuficientes! Você precisa de ${trade.cost.amount} 💎`);
        audio.playBlockBreak('stone');
        return;
      }
      p.addEmeralds(-trade.cost.amount);

      // Rewards
      if (trade.reward.type === 'heal') {
        p.health = Math.min(p.maxHealth, p.health + trade.reward.amount);
        this.updateHealthBar();
        this.showBlockToast(`❤️ Vida Restaurada (+${trade.reward.amount})!`);
      } else if (trade.reward.type === 'golden_apple') {
        p.health = p.maxHealth;
        p.bonusMeleeDamage = (p.bonusMeleeDamage || 0) + 5;
        this.updateHealthBar();
        this.showBlockToast('🍎 Maçã Dourada Consumida! Vida cheia e +5 Dano Físico!');
      } else if (trade.reward.type === 'sword_upgrade') {
        p.bonusMeleeDamage = (p.bonusMeleeDamage || 0) + trade.reward.amount;
        this.showBlockToast(`⚔️ Espada Afiada! +${trade.reward.amount} de Dano de Ataque!`);
      } else if (trade.reward.type === 'max_health') {
        p.maxHealth += trade.reward.amount;
        p.health = p.maxHealth;
        this.updateHealthBar();
        this.showBlockToast(`🛡️ Armadura Completa Equipada! +${trade.reward.amount} Vida Máxima!`);
      } else if (trade.reward.type === 'obsidian_blocks') {
        this.hotbarSlots[this.activeSlotIndex] = 31; // BLOCK_OBSIDIAN
        this.setupHotbar();
        this.selectSlot(this.activeSlotIndex);
        this.showBlockToast('⬛ Pacote de Obsidiana adicionado ao seu slot!');
      } else if (trade.reward.type === 'speed_boost') {
        p.speedMultiplier = (p.speedMultiplier || 1.0) * 1.25;
        this.showBlockToast('⚡ Agilidade dos Ventos concedida! +25% de Velocidade!');
      } else if (trade.reward.type === 'cooldown_reduction') {
        if (this.game.powerManager) {
          this.game.powerManager.maxCooldown = Math.max(1.0, this.game.powerManager.maxCooldown * 0.8);
        }
        this.showBlockToast('📖 Sabedoria dos Antigos! -20% de Recarga no Poder Especial!');
      } else if (trade.reward.type === 'bookshelf_blocks') {
        this.hotbarSlots[this.activeSlotIndex] = 29; // BLOCK_BOOKSHELF
        this.setupHotbar();
        this.selectSlot(this.activeSlotIndex);
        this.showBlockToast('📚 Estante de Livros equipada no slot!');
      } else if (trade.reward.type === 'teleport_tower') {
        p.position.set(0, 48, 0);
        p.velocity.set(0, 0, 0);
        this.closeTradeModal();
        this.showBlockToast('🌀 Teletransportado para o topo da Torre dos Vingadores!');
        return;
      } else if (trade.reward.type === 'summon_golem') {
        const spawnP = p.position.clone();
        spawnP.x += 2;
        spawnP.z += 2;
        this.game.villageManager.spawnExtraGolem(spawnP);
        this.showBlockToast('🛡️ Golem de Ferro Invocado para Proteger a Vila!');
      }
    }

    if (this.currentVillager) {
      this.currentVillager.showHappySparkles();
    }
    this.updateEmeraldUI();
    this.renderTrades();
  }
}
