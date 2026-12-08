/**
 * FESTIVAL DE PIPA 3D - SISTEMA DA LOJA E INVENTÁRIO (SHOP)
 * Gerencia a compra e equipamento de pipas, linhas (cerol/chilena) e carretilhas,
 * com persistência em localStorage e atualização da carteira.
 */

class ShopSystem {
  constructor(game) {
    this.game = game;
    this.money = parseInt(localStorage.getItem('pipa_money')) || 120;
    this.cuts = parseInt(localStorage.getItem('pipa_cuts')) || 0;

    // Catálogo de Produtos
    this.catalog = {
      kites: [
        { id: 'brazil', name: 'Pipa Carioca Brasil', price: 0, bought: true, icon: '🪁', pattern: 'brazil', desc: 'A clássica pipa do festival brasileiro, ágil e equilibrada.', agility: '+15%', stability: 'Média' },
        { id: 'sunset', name: 'Pipa Pôr do Sol', price: 80, bought: false, icon: '🌅', pattern: 'sunset', desc: 'Cores vibrantes de fim de tarde. Ganha excelente sustentação no vento.', agility: '+25%', stability: 'Alta' },
        { id: 'dragon', name: 'Dragão Noturno', price: 180, bought: false, icon: '🐉', pattern: 'dragon', desc: 'Armação reforçada em taquara pura. Rasga o ar com velocidade impiedosa.', agility: '+40%', stability: 'Muito Alta' },
        { id: 'neon', name: 'Cyber Neon Veloz', price: 300, bought: false, icon: '⚡', pattern: 'neon', desc: 'Fibra ultraleve de alta tecnologia para manobras e botes acrobáticos.', agility: '+60%', stability: 'Máxima' }
      ],
      lines: [
        { id: 'cotton', name: 'Linha 10 Algodão', price: 0, bought: true, icon: '🧵', color: 0xffffff, sharpness: 1.0, durability: 60, desc: 'Linha pura tradicional. Boa para treinar, mas perde em cruzamentos.', cutPower: '1x (Fraco)', res: 'Baixa' },
        { id: 'cerol', name: 'Linha com Cerol Cristal', price: 50, bought: true, icon: '✨', color: 0xff8a80, sharpness: 2.5, durability: 100, desc: 'Mistura clássica de cola e pó de vidro. Corta adversários desprevenidos.', cutPower: '2.5x (Médio)', res: 'Média' },
        { id: 'chilena', name: 'Linha Chilena 3 Passadas', price: 160, bought: false, icon: '🔥', color: 0x00e676, sharpness: 4.2, durability: 160, desc: 'Tratada com óxido de alumínio e quartzo. Famosa pelo poder letal de corte.', cutPower: '4.2x (Forte)', res: 'Alta' },
        { id: 'indonesia', name: 'Linha Indonésia Laser', price: 320, bought: false, icon: '🔮', color: 0x9c27b0, sharpness: 6.5, durability: 220, desc: 'A linha definitiva de torneio internacional. Rompe qualquer linha no atrito.', cutPower: '6.5x (Extremo)', res: 'Blindada' }
      ],
      reels: [
        { id: 'wood', name: 'Carretilha de Madeira', price: 0, bought: true, icon: '🪵', speedMul: 1.0, desc: 'Carretilha artesanal rústica de madeira nobre torneada na favela.', spoolSpeed: 'Normal' },
        { id: 'bearing', name: 'Carretilha com Rolamento', price: 90, bought: false, icon: '⚙️', speedMul: 1.4, desc: 'Rolamento de skate de alta precisão. Descarrega e puxa 40% mais rápido.', spoolSpeed: '+40%' },
        { id: 'acrylic', name: 'Carretilha de Acrílico Neon', price: 190, bought: false, icon: '💎', speedMul: 1.8, desc: 'Acrílico translúcido balanceado para controle cirúrgico da linha no céu.', spoolSpeed: '+80%' },
        { id: 'turbo', name: 'Carretilha Turbo Mestre', price: 350, bought: false, icon: '🚀', speedMul: 2.4, desc: 'O ápice da engenharia pipeira. Tração imediata em qualquer distância.', spoolSpeed: '+140%' }
      ]
    };

    // Itens atualmente equipados
    this.equipped = {
      kite: localStorage.getItem('pipa_eq_kite') || 'brazil',
      line: localStorage.getItem('pipa_eq_line') || 'cerol',
      reel: localStorage.getItem('pipa_eq_reel') || 'wood'
    };

    this.loadSavedPurchases();
    this.bindEvents();
    this.updateHUD();
  }

  loadSavedPurchases() {
    const savedPurchases = JSON.parse(localStorage.getItem('pipa_purchases')) || {};
    for (const cat in this.catalog) {
      if (savedPurchases[cat]) {
        this.catalog[cat].forEach(item => {
          if (savedPurchases[cat].includes(item.id)) {
            item.bought = true;
          }
        });
      }
    }
  }

  savePurchases() {
    const saved = {};
    for (const cat in this.catalog) {
      saved[cat] = this.catalog[cat].filter(i => i.bought).map(i => i.id);
    }
    localStorage.setItem('pipa_purchases', JSON.stringify(saved));
    localStorage.setItem('pipa_money', this.money.toString());
    localStorage.setItem('pipa_cuts', this.cuts.toString());
    localStorage.setItem('pipa_eq_kite', this.equipped.kite);
    localStorage.setItem('pipa_eq_line', this.equipped.line);
    localStorage.setItem('pipa_eq_reel', this.equipped.reel);
  }

  addMoney(amount) {
    this.money += amount;
    this.savePurchases();
    this.updateHUD();
  }

  addCut() {
    this.cuts++;
    this.addMoney(45 + Math.floor(Math.random() * 25));
  }

  updateHUD() {
    const moneyEl = document.getElementById('money-value');
    if (moneyEl) moneyEl.textContent = this.money;

    const cutsEl = document.getElementById('cuts-value');
    if (cutsEl) cutsEl.textContent = this.cuts;

    const shopWalletEl = document.getElementById('shop-wallet-amount');
    if (shopWalletEl) shopWalletEl.textContent = `R$ ${this.money}`;

    const levelEl = document.getElementById('level-value');
    if (levelEl) {
      if (this.cuts >= 20) levelEl.textContent = 'LENDA DO RELO';
      else if (this.cuts >= 10) levelEl.textContent = 'MESTRE DA LAJE';
      else if (this.cuts >= 4) levelEl.textContent = 'PIPEIRO EXPERIENTE';
      else levelEl.textContent = 'PIPEIRO INICIANTE';
    }

    const currentLine = this.catalog.lines.find(l => l.id === this.equipped.line);
    const lineTagEl = document.getElementById('current-line-name');
    if (lineTagEl && currentLine) {
      lineTagEl.textContent = currentLine.name;
    }
  }

  bindEvents() {
    // Alternar abas da loja
    document.querySelectorAll('.shop-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

        tab.classList.add('active');
        const targetPane = document.getElementById(`pane-${tab.dataset.tab}`);
        if (targetPane) targetPane.classList.add('active');
      });
    });

    // Abrir/Fechar Loja
    const shopModal = document.getElementById('shop-modal');
    const openBtn = document.getElementById('btn-shop');
    const closeBtn = document.getElementById('btn-close-shop');
    const playBtn = document.getElementById('btn-shop-play');

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        this.renderCatalog();
        shopModal.classList.remove('hidden');
      });
    }

    const closeHandler = () => {
      shopModal.classList.add('hidden');
    };

    if (closeBtn) closeBtn.addEventListener('click', closeHandler);
    if (playBtn) playBtn.addEventListener('click', closeHandler);
  }

  renderCatalog() {
    this.updateHUD();

    // Render Pipas
    const kitesContainer = document.getElementById('kites-grid');
    if (kitesContainer) {
      kitesContainer.innerHTML = '';
      this.catalog.kites.forEach(kite => {
        const isEq = this.equipped.kite === kite.id;
        const card = document.createElement('div');
        card.className = `item-card ${isEq ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="item-preview"><span class="item-preview-icon">${kite.icon}</span></div>
          <div class="item-info">
            <h4>${kite.name}</h4>
            <p>${kite.desc}</p>
            <div class="item-stats">
              <div class="item-stat-row"><span>Agilidade:</span><strong>${kite.agility}</strong></div>
              <div class="item-stat-row"><span>Sustentação:</span><strong>${kite.stability}</strong></div>
            </div>
          </div>
          <button class="item-action-btn ${kite.bought ? (isEq ? 'equipped' : 'equip') : 'buy'}" data-type="kites" data-id="${kite.id}">
            ${kite.bought ? (isEq ? 'EQUIPADO' : 'EQUIPAR') : `COMPRAR (R$ ${kite.price})`}
          </button>
        `;
        kitesContainer.appendChild(card);
      });
    }

    // Render Linhas
    const linesContainer = document.getElementById('lines-grid');
    if (linesContainer) {
      linesContainer.innerHTML = '';
      this.catalog.lines.forEach(line => {
        const isEq = this.equipped.line === line.id;
        const card = document.createElement('div');
        card.className = `item-card ${isEq ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="item-preview"><span class="item-preview-icon">${line.icon}</span></div>
          <div class="item-info">
            <h4>${line.name}</h4>
            <p>${line.desc}</p>
            <div class="item-stats">
              <div class="item-stat-row"><span>Poder de Corte:</span><strong>${line.cutPower}</strong></div>
              <div class="item-stat-row"><span>Resistência:</span><strong>${line.res}</strong></div>
            </div>
          </div>
          <button class="item-action-btn ${line.bought ? (isEq ? 'equipped' : 'equip') : 'buy'}" data-type="lines" data-id="${line.id}">
            ${line.bought ? (isEq ? 'EQUIPADO' : 'EQUIPAR') : `COMPRAR (R$ ${line.price})`}
          </button>
        `;
        linesContainer.appendChild(card);
      });
    }

    // Render Carretilhas
    const reelsContainer = document.getElementById('reels-grid');
    if (reelsContainer) {
      reelsContainer.innerHTML = '';
      this.catalog.reels.forEach(reel => {
        const isEq = this.equipped.reel === reel.id;
        const card = document.createElement('div');
        card.className = `item-card ${isEq ? 'equipped' : ''}`;
        card.innerHTML = `
          <div class="item-preview"><span class="item-preview-icon">${reel.icon}</span></div>
          <div class="item-info">
            <h4>${reel.name}</h4>
            <p>${reel.desc}</p>
            <div class="item-stats">
              <div class="item-stat-row"><span>Velocidade de Linha:</span><strong>${reel.spoolSpeed}</strong></div>
            </div>
          </div>
          <button class="item-action-btn ${reel.bought ? (isEq ? 'equipped' : 'equip') : 'buy'}" data-type="reels" data-id="${reel.id}">
            ${reel.bought ? (isEq ? 'EQUIPADO' : 'EQUIPAR') : `COMPRAR (R$ ${reel.price})`}
          </button>
        `;
        reelsContainer.appendChild(card);
      });
    }

    // Ações de compra e equipar
    document.querySelectorAll('.item-action-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const cat = e.currentTarget.dataset.type;
        const id = e.currentTarget.dataset.id;
        this.handleItemAction(cat, id);
      });
    });
  }

  handleItemAction(category, itemId) {
    const list = this.catalog[category];
    const item = list.find(i => i.id === itemId);
    if (!item) return;

    if (!item.bought) {
      // Tenta comprar
      if (this.money >= item.price) {
        this.money -= item.price;
        item.bought = true;
        this.equipItem(category, itemId);
        if (window.soundSystem) window.soundSystem.playVictory();
      } else {
        alert('Saldo insuficiente na carteira! Corte mais pipas para ganhar moedas.');
      }
    } else {
      // Equipar
      this.equipItem(category, itemId);
    }

    this.savePurchases();
    this.renderCatalog();
  }

  equipItem(category, itemId) {
    if (category === 'kites') {
      this.equipped.kite = itemId;
      if (this.game) this.game.applyEquippedKite(itemId);
    } else if (category === 'lines') {
      this.equipped.line = itemId;
      if (this.game) this.game.applyEquippedLine(itemId);
    } else if (category === 'reels') {
      this.equipped.reel = itemId;
    }
  }

  getCurrentLineProfile() {
    return this.catalog.lines.find(l => l.id === this.equipped.line);
  }

  getCurrentReelProfile() {
    return this.catalog.reels.find(r => r.id === this.equipped.reel);
  }
}

window.ShopSystem = ShopSystem;
