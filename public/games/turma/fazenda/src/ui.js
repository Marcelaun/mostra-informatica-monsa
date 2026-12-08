/* ============================================================
   FAZENDA VALE VERDE 3D - INTERFACE DO USUÁRIO (HUD & MODAIS)
   Gerenciamento de D-Pad na tela, missões, inventário, loja e boas-vindas
   ============================================================ */

import { CROP_DATA } from './farmSystem.js';
import { sounds } from './audio.js';

export class UIManager {
  constructor(game) {
    this.game = game;

    // Elementos do HUD
    this.hudGold = document.getElementById('hud-gold');
    this.hudDay = document.getElementById('hud-day');
    this.hudSeason = document.getElementById('hud-season');
    this.hudTime = document.getElementById('hud-time');
    this.hudPeriod = document.getElementById('hud-period');
    this.clockIcon = document.getElementById('clock-icon');
    this.waterFill = document.getElementById('water-fill');
    this.seedBadge = document.getElementById('seed-badge');
    this.questText = document.getElementById('quest-text');

    // Contextual Action Prompt
    this.actionPrompt = document.getElementById('action-prompt');
    this.promptAction = document.getElementById('prompt-action');
    this.promptHint = document.getElementById('prompt-hint');

    // Modais
    this.shopModal = document.getElementById('shop-modal');
    this.shopGrid = document.getElementById('shop-items-grid');
    this.inventoryModal = document.getElementById('inventory-modal');
    this.inventoryGrid = document.getElementById('inventory-items-grid');
    this.sellAllTotal = document.getElementById('sell-all-total');
    this.helpModal = document.getElementById('help-modal');
    this.welcomeModal = document.getElementById('welcome-modal');

    // Seed selector
    this.seedSelector = document.getElementById('seed-selector');

    this.setupEventListeners();
    this.setupDPadControls();
  }

  setupEventListeners() {
    // Início Rápido pelo Welcome Modal
    const startBtn = document.getElementById('btn-start-playing');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (this.welcomeModal) this.welcomeModal.classList.add('hidden');
        sounds.init();
        sounds.startMusic();
        this.showToast('Bem-vindo à Fazenda Vale Verde! Divirta-se! 🌾', '🚜');
      });
    }

    // Hotbar clicks
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((slot) => {
      slot.addEventListener('click', () => {
        const tool = slot.dataset.tool;
        this.game.setTool(tool);
      });
    });

    // Seed selector pills
    const pills = document.querySelectorAll('.seed-pill');
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        this.game.selectedCrop = pill.dataset.crop;
        this.updateSeedBadge();
      });
    });

    // Botões superiores
    document.getElementById('btn-shop').addEventListener('click', () => this.openShop());
    document.getElementById('btn-inventory').addEventListener('click', () => this.openInventory());
    document.getElementById('btn-help').addEventListener('click', () => this.openModal(this.helpModal));
    document.getElementById('btn-sleep').addEventListener('click', () => this.game.sleepAndAdvanceDay());

    document.getElementById('btn-audio').addEventListener('click', () => {
      const isUnmuted = sounds.toggleMute();
      document.getElementById('audio-icon').textContent = isUnmuted ? '🎵' : '🔇';
      this.showToast(isUnmuted ? 'Som e música ligados!' : 'Som desativado');
    });

    document.getElementById('btn-camera').addEventListener('click', () => {
      const mode = this.game.player.toggleCameraMode();
      this.showToast(mode === 'isometric' ? 'Câmera Isométrica ativada' : 'Câmera Terceira Pessoa ativada');
    });

    // Fechar modais
    document.querySelectorAll('.modal-close').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modalId = btn.dataset.close;
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('hidden');
      });
    });

    // Vender tudo no inventário
    document.getElementById('btn-sell-all').addEventListener('click', () => {
      this.sellAllInventory();
    });

    // Ação pelo prompt clicável
    this.actionPrompt.addEventListener('click', () => {
      this.game.executeCurrentAction();
    });
  }

  setupDPadControls() {
    const bindBtn = (id, keyName) => {
      const btn = document.getElementById(id);
      if (!btn) return;

      const start = (e) => {
        e.preventDefault();
        this.game.player.keys[keyName] = true;
      };

      const stop = (e) => {
        e.preventDefault();
        this.game.player.keys[keyName] = false;
      };

      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', stop);
      btn.addEventListener('mouseleave', stop);

      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', stop, { passive: false });
      btn.addEventListener('touchcancel', stop, { passive: false });
    };

    bindBtn('dpad-up', 'forward');
    bindBtn('dpad-down', 'backward');
    bindBtn('dpad-left', 'left');
    bindBtn('dpad-right', 'right');

    const actionBtn = document.getElementById('dpad-action');
    if (actionBtn) {
      const onAction = (e) => {
        e.preventDefault();
        this.game.executeCurrentAction();
      };
      actionBtn.addEventListener('click', onAction);
      actionBtn.addEventListener('touchstart', onAction, { passive: false });
    }
  }

  setQuest(text) {
    if (this.questText) {
      this.questText.textContent = text;
    }
  }

  updateHUD(gold, day, season, timeStr, periodStr, iconStr, waterPercent) {
    if (this.hudGold) this.hudGold.textContent = gold;
    if (this.hudDay) this.hudDay.textContent = `Dia ${day}`;
    if (this.hudSeason) this.hudSeason.textContent = season;
    if (this.hudTime) this.hudTime.textContent = timeStr;
    if (this.hudPeriod) this.hudPeriod.textContent = periodStr;
    if (this.clockIcon) this.clockIcon.textContent = iconStr;
    if (this.waterFill) this.waterFill.style.width = `${waterPercent}%`;
  }

  updateHotbarSelection(toolName) {
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((slot) => {
      if (slot.dataset.tool === toolName) {
        slot.classList.add('active');
      } else {
        slot.classList.remove('active');
      }
    });

    if (this.seedSelector) {
      if (toolName === 'seeds') {
        this.seedSelector.classList.remove('hidden');
      } else {
        this.seedSelector.classList.add('hidden');
      }
    }
  }

  updateSeedBadge() {
    const cropKey = this.game.selectedCrop;
    const cropInfo = CROP_DATA[cropKey];
    const count = this.game.seeds[cropKey] || 0;
    if (this.seedBadge) {
      this.seedBadge.textContent = `${cropInfo.name} (${count})`;
    }

    for (const key in CROP_DATA) {
      const el = document.getElementById(`count-${key}`);
      if (el) el.textContent = this.game.seeds[key] || 0;
    }
  }

  setPrompt(action, hint) {
    if (!action) {
      this.actionPrompt.classList.add('hidden');
    } else {
      this.promptAction.textContent = action;
      this.promptHint.textContent = hint;
      this.actionPrompt.classList.remove('hidden');
    }
  }

  showToast(message, icon = '🌱') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3200);
  }

  openShop() {
    this.shopGrid.innerHTML = '';

    for (const [key, crop] of Object.entries(CROP_DATA)) {
      const card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML = `
        <div class="shop-item-icon">${crop.icon}</div>
        <div class="shop-item-name">Semente de ${crop.name}</div>
        <div class="shop-item-info">Cresce em ${crop.daysToGrow} dias.<br>Venda por ${crop.sellPrice}G</div>
        <button class="shop-buy-btn" data-crop="${key}">
          🪙 Comprar (${crop.seedPrice}G)
        </button>
      `;

      const buyBtn = card.querySelector('.shop-buy-btn');
      buyBtn.addEventListener('click', () => {
        this.game.buySeed(key);
      });

      this.shopGrid.appendChild(card);
    }

    this.openModal(this.shopModal);
  }

  openInventory() {
    this.inventoryGrid.innerHTML = '';
    let totalValue = 0;

    const itemDefs = {
      carrot: { name: 'Cenoura', icon: '🥕', price: CROP_DATA.carrot.sellPrice },
      strawberry: { name: 'Morango', icon: '🍓', price: CROP_DATA.strawberry.sellPrice },
      corn: { name: 'Milho', icon: '🌽', price: CROP_DATA.corn.sellPrice },
      pumpkin: { name: 'Abóbora', icon: '🎃', price: CROP_DATA.pumpkin.sellPrice },
      sunflower: { name: 'Girassol', icon: '🌻', price: CROP_DATA.sunflower.sellPrice },
      egg: { name: 'Ovo Fresco', icon: '🥚', price: 18 },
      milk: { name: 'Leite da Vaquinha', icon: '🥛', price: 35 },
      wool: { name: 'Lã de Ovelha', icon: '🧶', price: 40 }
    };

    let hasItems = false;
    for (const [key, count] of Object.entries(this.game.inventory)) {
      if (count > 0 && itemDefs[key]) {
        hasItems = true;
        const item = itemDefs[key];
        const val = item.price * count;
        totalValue += val;

        const card = document.createElement('div');
        card.className = 'inventory-card';
        card.innerHTML = `
          <div class="inventory-item-count">x${count}</div>
          <div class="inventory-item-icon">${item.icon}</div>
          <div class="inventory-item-name">${item.name}</div>
          <div class="inventory-item-val">+${val}G</div>
          <button class="inventory-sell-btn" data-item="${key}">Vender (x1)</button>
        `;

        card.querySelector('.inventory-sell-btn').addEventListener('click', () => {
          this.game.sellItem(key, 1);
          this.openInventory();
        });

        this.inventoryGrid.appendChild(card);
      }
    }

    if (!hasItems) {
      this.inventoryGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; color: #718096; padding: 24px;">
          Sua mochila está vazia! Colha vegetais na horta ou recolha ovos e leite pelo pasto.
        </div>
      `;
    }

    this.sellAllTotal.textContent = totalValue;
    this.openModal(this.inventoryModal);
  }

  sellAllInventory() {
    this.game.sellAllProduce();
    this.openInventory();
  }

  openModal(modal) {
    if (modal) modal.classList.remove('hidden');
  }

  closeModal(modal) {
    if (modal) modal.classList.add('hidden');
  }
}
