/**
 * Greyce Kelly - Haute Couture & Royal Glamour
 * Main Game State, Controller & Interaction Logic
 */

class FashionGame {
  constructor() {
    this.state = {
      // Body & Makeup
      skinTone: 'porcelain',
      hairColor: 'champagne_blonde',
      eyeColor: 'sapphire_blue',
      lipstick: 'carmine_red',
      eyeshadow: 'glam_gold',

      // Wardrobe
      hairstyle: 'hollywood_waves',
      outfit: 'gala_imperial',
      dressColor: '#D4AF37',
      jewelryNeck: 'pearl_necklace_triple',
      jewelryHead: 'royal_tiara',
      eyewear: 'none',
      gloves: 'opera_white_silk',
      bag: 'crystal_clutch',
      stole: 'none',
      shoe: 'crystal_stiletto',

      // Studio
      background: 'monaco_terrace',
      magazineCover: 'vogue_monaco',
      photoFilter: 'normal'
    };

    this.activeTab = 'outfits';
    this.avatar = null;
    this.studio = null;
    this.savedLooks = [];
  }

  init() {
    this.avatar = new AvatarEngine('avatar-display');
    this.studio = new PhotoStudio();
    this.studio.initSparkles('sparkle-canvas');

    this.loadSavedLooks();
    this.setupEventListeners();
    this.renderTabs();
    this.renderTabContent(this.activeTab);
    this.updateBackground();
    this.updateFilter();
    this.updateMagazinePreview();
    this.avatar.render(this.state);

    if (window.adventureEngine) {
      window.adventureEngine.init();
    }
  }

  setupEventListeners() {
    // Sound & Music buttons
    const btnMusic = document.getElementById('btn-toggle-music');
    if (btnMusic) {
      btnMusic.addEventListener('click', () => {
        const isPlaying = window.soundEngine.toggleAmbientMusic();
        btnMusic.classList.toggle('active', isPlaying);
        btnMusic.querySelector('.btn-label').textContent = isPlaying ? 'Música: Ligada' : 'Música: Desligada';
      });
    }

    const btnMute = document.getElementById('btn-toggle-sound');
    if (btnMute) {
      btnMute.addEventListener('click', () => {
        const isMuted = window.soundEngine.toggleMute();
        btnMute.classList.toggle('muted', isMuted);
        btnMute.querySelector('.btn-label').textContent = isMuted ? 'Som: Mudo' : 'Som: Ativo';
      });
    }

    // Sparkles button
    const btnSparkles = document.getElementById('btn-toggle-sparkles');
    if (btnSparkles) {
      btnSparkles.addEventListener('click', () => {
        const active = this.studio.toggleSparkles();
        btnSparkles.classList.toggle('active', active);
        btnSparkles.querySelector('.btn-label').textContent = active ? 'Brilhos: Ligados' : 'Brilhos: Ocultos';
        window.soundEngine.playSparkle();
      });
    }

    // Capture & Download Photo Button
    const btnCapture = document.getElementById('btn-take-photo');
    if (btnCapture) {
      btnCapture.addEventListener('click', () => {
        this.studio.capturePhoto(this.state);
      });
    }

    // Red Carpet Critic Button
    const btnRate = document.getElementById('btn-rate-look');
    if (btnRate) {
      btnRate.addEventListener('click', () => {
        this.openCriticModal();
      });
    }

    // Save Look Button
    const btnSaveLook = document.getElementById('btn-save-look');
    if (btnSaveLook) {
      btnSaveLook.addEventListener('click', () => {
        this.saveCurrentLook();
      });
    }

    // Open Lookbook Modal Button
    const btnOpenLookbook = document.getElementById('btn-open-lookbook');
    if (btnOpenLookbook) {
      btnOpenLookbook.addEventListener('click', () => {
        this.openLookbookModal();
      });
    }

    // Randomize Look Button
    const btnRandom = document.getElementById('btn-random-look');
    if (btnRandom) {
      btnRandom.addEventListener('click', () => {
        this.randomizeLook();
      });
    }

    // Modal Close Buttons
    document.querySelectorAll('.modal-close, .modal-backdrop').forEach(el => {
      el.addEventListener('click', (e) => {
        if (e.target === el) {
          document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
        }
      });
    });
  }

  renderTabs() {
    const tabsContainer = document.getElementById('wardrobe-tabs');
    if (!tabsContainer) return;

    const tabs = [
      { id: 'outfits', label: 'Vestidos & Trajes', icon: '👗' },
      { id: 'hairstyles', label: 'Penteados & Cor', icon: '💇‍♀️' },
      { id: 'jewelry', label: 'Joias & Tiaras', icon: '👑' },
      { id: 'accessories', label: 'Bolsas & Luvas', icon: '👜' },
      { id: 'shoes', label: 'Calçados', icon: '👠' },
      { id: 'beauty', label: 'Beleza & Make', icon: '💄' },
      { id: 'studio', label: 'Cenários & Capas', icon: '📸' }
    ];

    tabsContainer.innerHTML = tabs.map(tab => `
      <button class="wardrobe-tab-btn ${tab.id === this.activeTab ? 'active' : ''}" data-tab="${tab.id}">
        <span class="tab-icon">${tab.icon}</span>
        <span class="tab-text">${tab.label}</span>
      </button>
    `).join('');

    tabsContainer.querySelectorAll('.wardrobe-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.soundEngine.playClick();
        tabsContainer.querySelectorAll('.wardrobe-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.activeTab = btn.dataset.tab;
        this.renderTabContent(this.activeTab);
      });
    });
  }

  switchTab(tabId) {
    this.activeTab = tabId;
    const tabsContainer = document.getElementById('wardrobe-tabs');
    if (tabsContainer) {
      tabsContainer.querySelectorAll('.wardrobe-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tabId);
      });
    }
    this.renderTabContent(tabId);
  }

  renderTabContent(tabId) {
    const panel = document.getElementById('wardrobe-content');
    if (!panel) return;

    switch (tabId) {
      case 'outfits':
        panel.innerHTML = this.getOutfitsTabHTML();
        this.attachOutfitsEvents(panel);
        break;
      case 'hairstyles':
        panel.innerHTML = this.getHairstylesTabHTML();
        this.attachHairstylesEvents(panel);
        break;
      case 'jewelry':
        panel.innerHTML = this.getJewelryTabHTML();
        this.attachJewelryEvents(panel);
        break;
      case 'accessories':
        panel.innerHTML = this.getAccessoriesTabHTML();
        this.attachAccessoriesEvents(panel);
        break;
      case 'shoes':
        panel.innerHTML = this.getShoesTabHTML();
        this.attachShoesEvents(panel);
        break;
      case 'beauty':
        panel.innerHTML = this.getBeautyTabHTML();
        this.attachBeautyEvents(panel);
        break;
      case 'studio':
        panel.innerHTML = this.getStudioTabHTML();
        this.attachStudioEvents(panel);
        break;
    }
  }

  // --- TAB: OUTFITS ---
  getOutfitsTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Alta Costura & Vestidos Históricos</span>
          <span class="section-badge">${GAME_DATA.outfits.length} Modelos</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.outfits.map(item => `
            <div class="fashion-card ${this.state.outfit === item.id ? 'selected' : ''}" data-item-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-category">${item.category}</div>
                <div class="card-desc">${item.desc}</div>
                ${item.adventureReward ? '<div class="adv-item-badge">🏆 Recompensa Aventura</div>' : ''}
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Paleta de Cores do Tecido</span>
          <span class="section-badge">Alta Seda</span>
        </div>
        <div class="color-swatches-grid">
          ${GAME_DATA.colorPalette.map(color => `
            <button class="color-swatch-btn ${this.state.dressColor === color.hex ? 'active' : ''}" 
                    style="background: linear-gradient(135deg, ${color.hex}, ${color.secondary});"
                    title="${color.name}" data-color="${color.hex}">
            </button>
          `).join('')}
        </div>
        <div class="custom-color-picker-row mt-3">
          <label for="custom-dress-color">Cor Personalizada:</label>
          <input type="color" id="custom-dress-color" value="${this.state.dressColor}">
          <span class="color-hex-tag">${this.state.dressColor}</span>
        </div>
      </div>
    `;
  }

  attachOutfitsEvents(panel) {
    panel.querySelectorAll('.fashion-card').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playFabric();
        this.state.outfit = card.dataset.itemId;
        this.avatar.render(this.state);
        this.renderTabContent('outfits');
      });
    });

    panel.querySelectorAll('.color-swatch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.dressColor = btn.dataset.color;
        this.avatar.render(this.state);
        this.renderTabContent('outfits');
      });
    });

    const customPicker = panel.querySelector('#custom-dress-color');
    if (customPicker) {
      customPicker.addEventListener('input', (e) => {
        this.state.dressColor = e.target.value;
        this.avatar.render(this.state);
        const tag = panel.querySelector('.color-hex-tag');
        if (tag) tag.textContent = e.target.value;
      });
    }
  }

  // --- TAB: HAIRSTYLES ---
  getHairstylesTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Penteados Vintage & Alta Moda</span>
          <span class="section-badge">${GAME_DATA.hairstyles.length} Penteados</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.hairstyles.map(h => `
            <div class="fashion-card ${this.state.hairstyle === h.id ? 'selected' : ''}" data-item-id="${h.id}">
              <div class="card-icon-preview">${h.icon}</div>
              <div class="card-body">
                <div class="card-name">${h.name}</div>
                <div class="card-desc">${h.desc}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Tom do Cabelo</span>
          <span class="section-badge">Brilho Real</span>
        </div>
        <div class="color-options-list">
          ${GAME_DATA.hairColors.map(color => `
            <div class="hair-color-pill ${this.state.hairColor === color.id ? 'selected' : ''}" data-hair-id="${color.id}">
              <span class="color-circle" style="background: linear-gradient(135deg, ${color.highlight}, ${color.base}, ${color.shade});"></span>
              <span class="color-name">${color.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  attachHairstylesEvents(panel) {
    panel.querySelectorAll('.fashion-card').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playFabric();
        this.state.hairstyle = card.dataset.itemId;
        this.avatar.render(this.state);
        this.renderTabContent('hairstyles');
      });
    });

    panel.querySelectorAll('.hair-color-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        this.state.hairColor = pill.dataset.hairId;
        this.avatar.render(this.state);
        this.renderTabContent('hairstyles');
      });
    });
  }

  // --- TAB: JEWELRY ---
  getJewelryTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Tiaras, Coroas & Adornos de Cabelo</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.jewelryHead.map(item => `
            <div class="fashion-card ${this.state.jewelryHead === item.id ? 'selected' : ''}" data-head-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
                ${item.adventureReward ? '<div class="adv-item-badge">🏆 Recompensa Aventura</div>' : ''}
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Colares & Gargantilhas de Alta Joalheria</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.jewelryNeck.map(item => `
            <div class="fashion-card ${this.state.jewelryNeck === item.id ? 'selected' : ''}" data-neck-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
                ${item.adventureReward ? '<div class="adv-item-badge">🏆 Recompensa Aventura</div>' : ''}
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  attachJewelryEvents(panel) {
    panel.querySelectorAll('[data-head-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        this.state.jewelryHead = card.dataset.headId;
        this.avatar.render(this.state);
        this.renderTabContent('jewelry');
      });
    });

    panel.querySelectorAll('[data-neck-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        this.state.jewelryNeck = card.dataset.neckId;
        this.avatar.render(this.state);
        this.renderTabContent('jewelry');
      });
    });
  }

  // --- TAB: ACCESSORIES & BAGS ---
  getAccessoriesTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Bolsas de Grife & Clutches</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.bags.map(item => `
            <div class="fashion-card ${this.state.bag === item.id ? 'selected' : ''}" data-bag-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Luvas de Seda & Veludo</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.gloves.map(item => `
            <div class="fashion-card ${this.state.gloves === item.id ? 'selected' : ''}" data-glove-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Estolas, Capas & Xales</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.stoles.map(item => `
            <div class="fashion-card ${this.state.stole === item.id ? 'selected' : ''}" data-stole-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Óculos de Sol Glamour</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.eyewear.map(item => `
            <div class="fashion-card ${this.state.eyewear === item.id ? 'selected' : ''}" data-eye-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  attachAccessoriesEvents(panel) {
    panel.querySelectorAll('[data-bag-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playFabric();
        this.state.bag = card.dataset.bagId;
        this.avatar.render(this.state);
        this.renderTabContent('accessories');
      });
    });

    panel.querySelectorAll('[data-glove-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playFabric();
        this.state.gloves = card.dataset.gloveId;
        this.avatar.render(this.state);
        this.renderTabContent('accessories');
      });
    });

    panel.querySelectorAll('[data-stole-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playFabric();
        this.state.stole = card.dataset.stoleId;
        this.avatar.render(this.state);
        this.renderTabContent('accessories');
      });
    });

    panel.querySelectorAll('[data-eye-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.eyewear = card.dataset.eyeId;
        this.avatar.render(this.state);
        this.renderTabContent('accessories');
      });
    });
  }

  // --- TAB: SHOES ---
  getShoesTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Calçados de Luxo & Saltos de Gala</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.shoes.map(item => `
            <div class="fashion-card ${this.state.shoe === item.id ? 'selected' : ''}" data-shoe-id="${item.id}">
              <div class="card-icon-preview">${item.icon}</div>
              <div class="card-body">
                <div class="card-name">${item.name}</div>
                <div class="card-desc">${item.desc}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  attachShoesEvents(panel) {
    panel.querySelectorAll('[data-shoe-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.shoe = card.dataset.shoeId;
        this.avatar.render(this.state);
        this.renderTabContent('shoes');
      });
    });
  }

  // --- TAB: BEAUTY & MAKEUP ---
  getBeautyTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Tom de Pele</span>
        </div>
        <div class="skin-tones-list">
          ${GAME_DATA.skinTones.map(tone => `
            <div class="skin-tone-pill ${this.state.skinTone === tone.id ? 'selected' : ''}" data-skin-id="${tone.id}">
              <span class="color-circle" style="background: ${tone.hex}; border: 1px solid rgba(0,0,0,0.2);"></span>
              <span class="color-name">${tone.name}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Batom & Acabamento Labial</span>
        </div>
        <div class="makeup-list">
          ${GAME_DATA.lipsticks.map(lip => `
            <div class="makeup-pill ${this.state.lipstick === lip.id ? 'selected' : ''}" data-lip-id="${lip.id}">
              <span class="color-circle" style="background: ${lip.hex};"></span>
              <span class="color-name">${lip.name}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Sombra dos Olhos & Esfumado</span>
        </div>
        <div class="makeup-list">
          ${GAME_DATA.eyeshadows.map(eye => `
            <div class="makeup-pill ${this.state.eyeshadow === eye.id ? 'selected' : ''}" data-shadow-id="${eye.id}">
              <span class="color-circle" style="background: ${eye.color};"></span>
              <span class="color-name">${eye.name}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Cor dos Olhos</span>
        </div>
        <div class="makeup-list">
          ${GAME_DATA.eyeColors.map(eye => `
            <div class="makeup-pill ${this.state.eyeColor === eye.id ? 'selected' : ''}" data-eye-color-id="${eye.id}">
              <span class="color-circle" style="background: ${eye.iris};"></span>
              <span class="color-name">${eye.name}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  attachBeautyEvents(panel) {
    panel.querySelectorAll('[data-skin-id]').forEach(p => {
      p.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.skinTone = p.dataset.skinId;
        this.avatar.render(this.state);
        this.renderTabContent('beauty');
      });
    });

    panel.querySelectorAll('[data-lip-id]').forEach(p => {
      p.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        this.state.lipstick = p.dataset.lipId;
        this.avatar.render(this.state);
        this.renderTabContent('beauty');
      });
    });

    panel.querySelectorAll('[data-shadow-id]').forEach(p => {
      p.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.eyeshadow = p.dataset.shadowId;
        this.avatar.render(this.state);
        this.renderTabContent('beauty');
      });
    });

    panel.querySelectorAll('[data-eye-color-id]').forEach(p => {
      p.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.eyeColor = p.dataset.eyeColorId;
        this.avatar.render(this.state);
        this.renderTabContent('beauty');
      });
    });
  }

  // --- TAB: STUDIO, BACKGROUNDS & MAGAZINES ---
  getStudioTabHTML() {
    return `
      <div class="panel-section">
        <div class="section-title">
          <span>Cenário de Fundo Real</span>
        </div>
        <div class="bg-previews-grid">
          ${GAME_DATA.backgrounds.map(bg => `
            <div class="bg-card ${this.state.background === bg.id ? 'selected' : ''}" data-bg-id="${bg.id}">
              <div class="bg-thumb" style="background-image: url('${bg.file}');"></div>
              <div class="bg-info">
                <div class="bg-name">${bg.name}</div>
                <div class="bg-tagline">${bg.tagline}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Moldura & Capa de Revista</span>
        </div>
        <div class="items-grid">
          ${GAME_DATA.magazineCovers.map(mag => `
            <div class="fashion-card ${this.state.magazineCover === mag.id ? 'selected' : ''}" data-mag-id="${mag.id}">
              <div class="card-icon-preview">${mag.id === 'none' ? '🖼️' : '📰'}</div>
              <div class="card-body">
                <div class="card-name">${mag.id === 'none' ? 'Foto Pura (Sem Capa)' : mag.title}</div>
                <div class="card-desc">${mag.subtitle || 'Modo estúdio limpo'}</div>
              </div>
              <div class="selection-check">✓</div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="panel-section mt-4">
        <div class="section-title">
          <span>Filtro de Fotografia</span>
        </div>
        <div class="filter-pills-row">
          ${GAME_DATA.photoFilters.map(f => `
            <button class="filter-pill-btn ${this.state.photoFilter === f.id ? 'active' : ''}" data-filter-id="${f.id}">
              ${f.name}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  attachStudioEvents(panel) {
    panel.querySelectorAll('[data-bg-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.background = card.dataset.bgId;
        this.updateBackground();
        this.renderTabContent('studio');
      });
    });

    panel.querySelectorAll('[data-mag-id]').forEach(card => {
      card.addEventListener('click', () => {
        window.soundEngine.playSparkle();
        this.state.magazineCover = card.dataset.magId;
        this.updateMagazinePreview();
        this.renderTabContent('studio');
      });
    });

    panel.querySelectorAll('[data-filter-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        window.soundEngine.playClick();
        this.state.photoFilter = btn.dataset.filterId;
        this.updateFilter();
        this.renderTabContent('studio');
      });
    });
  }

  // --- Background, Filter & Magazine UI Updaters ---
  updateBackground() {
    const bgContainer = document.getElementById('scene-backdrop');
    const bgData = GAME_DATA.backgrounds.find(b => b.id === this.state.background) || GAME_DATA.backgrounds[0];
    if (bgContainer && bgData) {
      bgContainer.style.backgroundImage = `url('${bgData.file}')`;
    }
  }

  updateFilter() {
    const stage = document.getElementById('avatar-stage');
    const filterData = GAME_DATA.photoFilters.find(f => f.id === this.state.photoFilter);
    if (stage && filterData) {
      stage.style.filter = filterData.filter;
    }
  }

  updateMagazinePreview() {
    const overlay = document.getElementById('magazine-overlay');
    if (!overlay) return;

    const mag = GAME_DATA.magazineCovers.find(m => m.id === this.state.magazineCover);
    if (!mag || mag.id === 'none') {
      overlay.style.display = 'none';
      overlay.innerHTML = '';
      return;
    }

    overlay.style.display = 'block';
    overlay.innerHTML = `
      <div class="mag-header-meta">
        <span>Nº 420 • MONACO • PARIS • CANNES</span>
        <span>SPECIAL COUTURE COLLECTOR EDITION</span>
      </div>
      <h1 class="mag-main-title">${mag.title}</h1>
      <div class="mag-subtitle">${mag.subtitle}</div>
      <div class="mag-banner">
        <div class="mag-tagline-kicker">EXCLUSIVE COVER STORY</div>
        <div class="mag-headline">${mag.banner}</div>
        <div class="mag-story-list">
          ${mag.taglines.map(t => `<div class="mag-story-bullet">♦ ${t}</div>`).join('')}
        </div>
      </div>
      <div class="mag-gold-seal">
        <span class="seal-top">PRIX DE LA MODE</span>
        <span class="seal-score">10/10</span>
        <span class="seal-bot">EXCELLENCE</span>
      </div>
    `;
  }

  // --- Randomize Look ---
  randomizeLook() {
    window.soundEngine.playSparkle();

    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    this.state.skinTone = pick(GAME_DATA.skinTones).id;
    this.state.hairColor = pick(GAME_DATA.hairColors).id;
    this.state.eyeColor = pick(GAME_DATA.eyeColors).id;
    this.state.lipstick = pick(GAME_DATA.lipsticks).id;
    this.state.eyeshadow = pick(GAME_DATA.eyeshadows).id;

    this.state.hairstyle = pick(GAME_DATA.hairstyles).id;
    this.state.outfit = pick(GAME_DATA.outfits).id;
    this.state.dressColor = pick(GAME_DATA.colorPalette).hex;

    this.state.jewelryNeck = pick(GAME_DATA.jewelryNeck).id;
    this.state.jewelryHead = pick(GAME_DATA.jewelryHead).id;
    this.state.eyewear = pick(GAME_DATA.eyewear).id;
    this.state.gloves = pick(GAME_DATA.gloves).id;
    this.state.bag = pick(GAME_DATA.bags).id;
    this.state.stole = pick(GAME_DATA.stoles).id;
    this.state.shoe = pick(GAME_DATA.shoes).id;
    this.state.background = pick(GAME_DATA.backgrounds).id;

    this.updateBackground();
    this.avatar.render(this.state);
    this.renderTabContent(this.activeTab);
  }

  // --- Red Carpet Critic Evaluation Modal ---
  openCriticModal() {
    window.soundEngine.playRoyalFanfare();

    // Calculate score based on harmony
    let baseScore = 8.5;
    if (this.state.jewelryNeck !== 'none') baseScore += 0.4;
    if (this.state.jewelryHead === 'royal_tiara') baseScore += 0.5;
    if (this.state.gloves !== 'none') baseScore += 0.3;
    if (this.state.bag !== 'none') baseScore += 0.2;
    if (this.state.eyewear !== 'none') baseScore -= 0.1; // casual vs gala
    if (this.state.outfit === 'royal_lace_wedding' && this.state.jewelryHead === 'royal_tiara') baseScore = 10.0;

    const finalScore = Math.min(10.0, Math.max(7.2, baseScore)).toFixed(1);
    const quoteData = GAME_DATA.criticsQuotes.find(q => parseFloat(finalScore) >= q.minScore) || GAME_DATA.criticsQuotes[0];

    const modal = document.getElementById('critic-modal');
    if (!modal) return;

    modal.querySelector('.critic-score-number').textContent = finalScore;
    modal.querySelector('.critic-rating-title').textContent = quoteData.title;
    modal.querySelector('.critic-status-badge').textContent = quoteData.status;
    modal.querySelector('.critic-quote-text').textContent = quoteData.quote;

    modal.classList.add('active');
  }

  // --- Lookbook Storage ---
  loadSavedLooks() {
    try {
      const data = localStorage.getItem('gk_saved_looks');
      this.savedLooks = data ? JSON.parse(data) : [];
    } catch (e) {
      this.savedLooks = [];
    }
  }

  async saveCurrentLook() {
    const defaultName = `Look Glamour #${this.savedLooks.length + 1}`;
    const name = prompt('Dê um nome ao seu look de Alta Costura:', defaultName);
    if (!name) return;

    window.soundEngine.playSparkle();

    // Generate snapshot dataUrl
    const thumbUrl = await this.studio.capturePhoto(this.state, { skipDownload: true });

    const newLook = {
      id: Date.now(),
      name: name.trim(),
      date: new Date().toLocaleDateString('pt-BR'),
      state: JSON.parse(JSON.stringify(this.state)),
      thumb: thumbUrl
    };

    this.savedLooks.unshift(newLook);
    try {
      localStorage.setItem('gk_saved_looks', JSON.stringify(this.savedLooks));
    } catch (e) {
      console.warn('Storage full or unavailable');
    }

    alert(`Look "${newLook.name}" salvo com sucesso no seu Lookbook!`);
  }

  openLookbookModal() {
    window.soundEngine.playClick();
    const modal = document.getElementById('lookbook-modal');
    if (!modal) return;

    const listContainer = modal.querySelector('.lookbook-grid');
    if (this.savedLooks.length === 0) {
      listContainer.innerHTML = `
        <div class="empty-lookbook-msg">
          <div class="empty-icon">📖</div>
          <h3>Seu Lookbook está vazio</h3>
          <p>Crie uma combinação deslumbrante e clique em "Salvar no Lookbook" para guardar seus looks favoritos!</p>
        </div>
      `;
    } else {
      listContainer.innerHTML = this.savedLooks.map(look => `
        <div class="lookbook-item-card" data-look-id="${look.id}">
          <div class="lookbook-thumb" style="background-image: url('${look.thumb}');"></div>
          <div class="lookbook-meta">
            <div class="look-title">${look.name}</div>
            <div class="look-date">${look.date}</div>
            <div class="look-actions">
              <button class="btn-load-look" data-id="${look.id}">Vestir Look</button>
              <button class="btn-delete-look" data-id="${look.id}" title="Excluir">🗑️</button>
            </div>
          </div>
        </div>
      `).join('');

      listContainer.querySelectorAll('.btn-load-look').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = parseInt(btn.dataset.id, 10);
          const found = this.savedLooks.find(l => l.id === id);
          if (found) {
            window.soundEngine.playFabric();
            this.state = JSON.parse(JSON.stringify(found.state));
            this.avatar.render(this.state);
            this.updateBackground();
            this.updateFilter();
            this.updateMagazinePreview();
            this.renderTabContent(this.activeTab);
            modal.classList.remove('active');
          }
        });
      });

      listContainer.querySelectorAll('.btn-delete-look').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = parseInt(btn.dataset.id, 10);
          if (confirm('Deseja realmente remover este look do seu Lookbook?')) {
            this.savedLooks = this.savedLooks.filter(l => l.id !== id);
            localStorage.setItem('gk_saved_looks', JSON.stringify(this.savedLooks));
            this.openLookbookModal();
          }
        });
      });
    }

    modal.classList.add('active');
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.game = new FashionGame();
  window.game.init();
});
