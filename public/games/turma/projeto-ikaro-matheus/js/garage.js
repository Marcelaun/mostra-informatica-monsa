/**
 * Moto Entrega 3D - Garage & Customization System
 * Gerencia a compra de melhorias na moto, pintura e tuning visual.
 */

import { sound } from './audio.js';

export class GarageSystem {
  constructor(motorcycle, deliverySystem) {
    this.motorcycle = motorcycle;
    this.deliverySystem = deliverySystem;

    this.isOpen = false;

    // Custos e níveis máximos
    this.upgradesConfig = {
      speed: { maxLevel: 5, basePrice: 120, mult: 1.6 },
      accel: { maxLevel: 5, basePrice: 90, mult: 1.5 },
      nitro: { maxLevel: 5, basePrice: 100, mult: 1.55 },
      brakes: { maxLevel: 5, basePrice: 70, mult: 1.4 }
    };

    this.currentLevels = {
      speed: 1,
      accel: 1,
      nitro: 1,
      brakes: 1
    };

    this._setupUI();
  }

  _setupUI() {
    this.modal = document.getElementById('garage-modal');
    this.moneyEl = document.getElementById('garage-money');

    // Botões de upgrade
    ['speed', 'accel', 'nitro', 'brakes'].forEach(type => {
      const btn = document.getElementById(`btn-buy-${type}`);
      if (btn) {
        btn.addEventListener('click', () => this.purchaseUpgrade(type));
      }
    });

    // Paleta de cores da carenagem
    const colorBtns = document.querySelectorAll('.color-btn');
    colorBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const color = btn.getAttribute('data-color');
        this.motorcycle.setBikeColor(color);
        sound.playCoin();
      });
    });

    // Fechar modal
    const closeBtn = document.getElementById('btn-close-garage');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    this.updateUI();
  }

  open() {
    this.isOpen = true;
    if (this.modal) this.modal.classList.remove('hidden');
    this.updateUI();
  }

  close() {
    this.isOpen = false;
    if (this.modal) this.modal.classList.add('hidden');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  getPrice(type) {
    const config = this.upgradesConfig[type];
    const lvl = this.currentLevels[type];
    if (lvl >= config.maxLevel) return null;
    return Math.round(config.basePrice * Math.pow(config.mult, lvl - 1));
  }

  purchaseUpgrade(type) {
    const price = this.getPrice(type);
    if (price === null) return; // Já no nível máximo

    if (this.deliverySystem.money >= price) {
      this.deliverySystem.money -= price;
      this.currentLevels[type]++;
      this.motorcycle.applyUpgrade(type, this.currentLevels[type]);
      sound.playDeliverySuccess();
      this.updateUI();

      // Atualiza carteira no HUD geral
      const hudMoney = document.getElementById('hud-money');
      if (hudMoney) hudMoney.textContent = `R$ ${this.deliverySystem.money.toFixed(2)}`;
    }
  }

  updateUI() {
    if (this.moneyEl) {
      this.moneyEl.textContent = `R$ ${this.deliverySystem.money.toFixed(2)}`;
    }

    ['speed', 'accel', 'nitro', 'brakes'].forEach(type => {
      const lvl = this.currentLevels[type];
      const max = this.upgradesConfig[type].maxLevel;
      const price = this.getPrice(type);

      // Renderiza pontos de nível
      const dotsContainer = document.getElementById(`dots-${type}`);
      if (dotsContainer) {
        dotsContainer.innerHTML = '';
        for (let i = 1; i <= max; i++) {
          const dot = document.createElement('span');
          dot.className = `level-dot ${i <= lvl ? 'filled' : ''}`;
          dotsContainer.appendChild(dot);
        }
      }

      // Preço e botão de compra
      const priceEl = document.getElementById(`price-${type}`);
      const btn = document.getElementById(`btn-buy-${type}`);

      if (btn && priceEl) {
        if (lvl >= max) {
          priceEl.textContent = 'MÁXIMO';
          btn.disabled = true;
        } else {
          priceEl.textContent = `R$ ${price}`;
          btn.disabled = this.deliverySystem.money < price;
        }
      }
    });
  }
}
