// Dark Fantasy RPG Inventory System
// Manages player keys, consumables, weapon arsenal, character stats, and equipment

const InventorySys = {
  isOpen: false,

  init() {
    this.modal = document.getElementById('screen-inventory');
    this.bindEvents();
    console.log('[InventorySys] Initialized.');
  },

  bindEvents() {
    const closeBtn = document.getElementById('btn-close-inventory');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.close();
      });
    }

    const openBtns = document.querySelectorAll('.btn-open-inventory');
    openBtns.forEach(b => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        this.open();
      });
    });

    const btnUseHp = document.getElementById('inv-btn-use-hp');
    if (btnUseHp) {
      btnUseHp.addEventListener('click', (e) => {
        e.stopPropagation();
        this.useHealthPotion();
      });
    }

    const btnUseMp = document.getElementById('inv-btn-use-mp');
    if (btnUseMp) {
      btnUseMp.addEventListener('click', (e) => {
        e.stopPropagation();
        this.useManaPotion();
      });
    }
  },

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  },

  open() {
    this.isOpen = true;
    if (document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (e) {}
    }
    if (this.modal) {
      this.modal.classList.add('active');
      this.modal.style.display = 'flex';
      this.modal.style.opacity = '1';
      this.modal.style.pointerEvents = 'auto';
      this.modal.style.zIndex = '2000';
    }
    this.updateUI();
  },

  close() {
    this.isOpen = false;
    if (this.modal) {
      this.modal.classList.remove('active');
      this.modal.style.display = 'none';
      this.modal.style.opacity = '0';
      this.modal.style.pointerEvents = 'none';
    }
    const canvas = document.getElementById('game-canvas');
    if (
      canvas &&
      window.GameActive &&
      !document.getElementById('screen-settings').classList.contains('active') &&
      !document.getElementById('screen-pause').classList.contains('active') &&
      !document.getElementById('screen-start').classList.contains('active')
    ) {
      try { canvas.requestPointerLock(); } catch (e) {}
    }
  },

  updateUI() {
    const player = window.PlayerRef;
    if (!player) return;

    // 1. Keys & Currency
    const ironEl = document.getElementById('inv-iron-keys');
    const bossEl = document.getElementById('inv-boss-keys');
    const goldEl = document.getElementById('inv-gold');

    if (ironEl) ironEl.innerText = `${player.ironKeys}x`;
    if (bossEl) bossEl.innerText = `${player.bossKeys}x`;
    if (goldEl) goldEl.innerText = `${player.gold}`;

    // 2. Potions
    const hpCountEl = document.getElementById('inv-hp-count');
    const mpCountEl = document.getElementById('inv-mp-count');
    if (hpCountEl) hpCountEl.innerText = `${player.healthPotions}x`;
    if (mpCountEl) mpCountEl.innerText = `${player.manaPotions}x`;

    // 3. Hero Sheet
    const levelEl = document.getElementById('inv-level');
    const titleEl = document.getElementById('inv-title');
    const hpEl = document.getElementById('inv-hp');
    const mpEl = document.getElementById('inv-mp');
    const expEl = document.getElementById('inv-exp');
    const floorEl = document.getElementById('inv-floor');
    const dmgEl = document.getElementById('inv-dmg');

    const curF = window.GameCurrentFloor || 1;
    const fName = window.GameDungeon && window.GameDungeon.floorNames ? window.GameDungeon.floorNames[curF] : 'Masmorra';

    const titles = {
      1: '⚔️ Cavaleiro Aprendiz',
      2: '🛡️ Guerreiro das Sombras',
      3: '⚡ Mestre de Armas',
      4: '🔥 Campeão da Chama',
      5: '👑 Lorde Matador de Dragões'
    };

    if (levelEl) levelEl.innerText = `Nível ${player.level}`;
    if (titleEl) titleEl.innerText = titles[player.level] || '🌟 Semideus Lendário';
    if (hpEl) hpEl.innerText = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    if (mpEl) mpEl.innerText = `${Math.ceil(player.mp)} / ${player.maxMp}`;

    const expNeeded = player.getExpForNextLevel ? player.getExpForNextLevel() : 100;
    if (expEl) expEl.innerText = `${player.exp} / ${expNeeded} EXP`;
    if (floorEl) floorEl.innerText = `Andar ${curF}: ${fName}`;
    if (dmgEl) dmgEl.innerText = `+${Math.round((player.damageMultiplier - 1.0) * 100)}% (x${player.damageMultiplier.toFixed(2)})`;

    // 4. Weapons Grid
    this.renderWeaponsGrid(player);
  },

  renderWeaponsGrid(player) {
    const grid = document.getElementById('inv-weapons-grid');
    if (!grid || !player.weaponDefs) return;

    grid.innerHTML = '';
    player.weaponKeys.forEach(wKey => {
      const def = player.weaponDefs[wKey];
      if (!def) return;
      const isEquipped = (player.activeWeapon === wKey);

      const card = document.createElement('div');
      const isElemental = !!def.elementalWave;
      card.className = `inv-weapon-card ${isEquipped ? 'equipped' : ''} ${isElemental ? 'elemental-weapon' : ''}`;
      card.innerHTML = `
        <div class="inv-weapon-header">
          <span class="inv-weapon-icon">${def.icon}</span>
          <div class="inv-weapon-info">
            <div class="inv-weapon-name">${def.name}</div>
            <div class="inv-weapon-desc">${def.desc}</div>
          </div>
          <div style="display: flex; flex-direction: column; gap: 4px; align-items: flex-end;">
            ${isEquipped ? '<span class="inv-badge-equipped">EQUIPADA</span>' : ''}
            ${def.id === 'elemental_godblade' ? '<span class="inv-badge-god">SUPREMA</span>' : (isElemental ? '<span class="inv-badge-elem">ELEMENTAL</span>' : '')}
          </div>
        </div>
        <div class="inv-weapon-stats">
          <span>⚔️ Dano: <strong>${def.damageMin}-${def.damageMax}</strong></span>
          <span>🎯 Crítico: <strong>${Math.round(def.critChance * 100)}%</strong></span>
          ${def.waveDamageMin ? `<span>🌊 Rajada: <strong>${def.waveDamageMin}-${def.waveDamageMax}</strong></span>` : `<span>⚡ Cadência: <strong>${def.cooldown}s</strong></span>`}
          <span>📏 Alcance: <strong>${def.range}m</strong></span>
        </div>
        <button class="btn-fantasy inv-btn-equip ${isEquipped ? 'active' : ''}">
          <span>${isEquipped ? '✓ Em Uso' : 'Equipar'}</span>
        </button>
      `;

      card.addEventListener('click', () => {
        player.setWeapon(wKey);
        this.updateUI();
        if (window.AudioSys) window.AudioSys.playWeaponSwitch();
      });

      grid.appendChild(card);
    });
  },

  useHealthPotion() {
    const player = window.PlayerRef;
    if (!player) return;
    if (player.healthPotions <= 0) {
      if (window.ShowBanner) window.ShowBanner('Você não possui Poções de Vida!');
      return;
    }
    if (player.hp >= player.maxHp) {
      if (window.ShowBanner) window.ShowBanner('Sua vida já está cheia!');
      return;
    }
    player.drinkHealthPotion(window.GameParticles);
    this.updateUI();
  },

  useManaPotion() {
    const player = window.PlayerRef;
    if (!player) return;
    if (player.manaPotions <= 0) {
      if (window.ShowBanner) window.ShowBanner('Você não possui Poções de Mana!');
      return;
    }
    if (player.mp >= player.maxMp) {
      if (window.ShowBanner) window.ShowBanner('Sua mana já está cheia!');
      return;
    }
    player.drinkManaPotion(window.GameParticles);
    this.updateUI();
  }
};

window.InventorySys = InventorySys;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => InventorySys.init());
} else {
  InventorySys.init();
}

