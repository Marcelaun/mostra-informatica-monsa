/* ==========================================================================
   SALÃO DE BELEZA DA MARIA LETÍCIA - INTERFACE DO USUÁRIO & FERRAMENTAS
   Gerenciamento de estações, ferramentas, paletas, acessórios e estúdio de foto
   ========================================================================== */

class SalonUI {
  constructor() {
    this.currentStation = 'style'; // 'style', 'wash', 'color', 'makeup', 'photo'
    this.currentTool = 'scissors';
    this.currentColor = '#ff4081';
    this.isRainbow = false;
    this.isGlitter = false;
    this.currentBackdrop = 'salon';

    this.initElements();
    this.bindEvents();
    this.renderTools();
    this.renderSubPanel();
  }

  initElements() {
    this.stationTabs = document.querySelectorAll('.station-tab');
    this.toolsPalette = document.getElementById('tools-palette');
    this.subPanelDrawer = document.getElementById('sub-panel-drawer');
    this.floatingCursor = document.getElementById('floating-cursor');
    this.tipText = document.getElementById('tip-text');
    this.toastEl = document.getElementById('salon-toast');
    this.cameraFlash = document.getElementById('camera-flash');
    this.charModal = document.getElementById('character-modal');
    this.photoModal = document.getElementById('photo-modal');
    this.stageBackdrop = document.getElementById('stage-backdrop');
  }

  bindEvents() {
    // Station tabs click
    this.stationTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        this.setStation(tab.dataset.station);
      });
    });

    // Top actions
    document.getElementById('btn-characters')?.addEventListener('click', () => {
      this.openCharacterModal();
    });

    document.getElementById('btn-music')?.addEventListener('click', (e) => {
      const playing = window.salonAudio.toggleMusic();
      e.currentTarget.classList.toggle('active', playing);
      this.showToast(playing ? '🎵 Música do Salão Ligada!' : '🔇 Música Pausada');
    });

    document.getElementById('btn-mute')?.addEventListener('click', (e) => {
      const unmuted = window.salonAudio.toggleMute();
      e.currentTarget.innerHTML = unmuted ? '🔊' : '🔇';
      this.showToast(unmuted ? '🔊 Som Ativado' : '🔇 Efeitos Silenciados');
    });

    document.getElementById('btn-reset-hair')?.addEventListener('click', () => {
      this.resetHair();
    });

    document.getElementById('btn-quick-photo')?.addEventListener('click', () => {
      this.setStation('photo');
      this.takePhoto();
    });

    // Character modal close
    document.getElementById('close-char-modal')?.addEventListener('click', () => {
      this.closeCharacterModal();
    });

    // Photo modal close & download
    document.getElementById('close-photo-modal')?.addEventListener('click', () => {
      this.photoModal.classList.remove('active');
    });

    document.getElementById('btn-download-photo')?.addEventListener('click', () => {
      this.downloadPhoto();
    });
  }

  setStation(stationId) {
    this.currentStation = stationId;

    // Update active tab UI
    this.stationTabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.station === stationId);
    });

    // Select default tool for station
    switch (stationId) {
      case 'style':
        this.currentTool = 'scissors';
        this.setTip('✂️ Dica: Clique e arraste para cortar as mechas de cabelo!');
        break;
      case 'wash':
        this.currentTool = 'shampoo';
        this.setTip('🧴 Dica: Passe shampoo para fazer espuma e depois use a ducha!');
        break;
      case 'color':
        this.currentTool = 'dye-brush';
        this.setTip('🎨 Dica: Escolha sua cor favorita e pinte mechas brilhantes!');
        break;
      case 'makeup':
        this.currentTool = 'accessory';
        this.setTip('✨ Dica: Escolha tiaras, óculos e maquiagem para o visual perfeito!');
        break;
      case 'photo':
        this.currentTool = 'camera';
        this.setTip('📸 Dica: Escolha um cenário deslumbrante e tire fotos mágicas!');
        break;
    }

    this.renderTools();
    this.renderSubPanel();
    this.updateCursorVisual();
  }

  setTool(toolId) {
    this.currentTool = toolId;
    this.renderTools();
    this.updateCursorVisual();

    // Tool specific tips
    const tips = {
      'scissors': '✂️ Tesoura: Corte o cabelo no tamanho que quiser!',
      'clipper': '🪒 Máquina: Raspe o cabelo ou faça degradê radical!',
      'tonic': '🧪 Poção Mágica: Faça o cabelo crescer até onde quiser!',
      'comb': '🪮 Pente: Penteie e alinhe as mechas suavemente!',
      'dryer': '💨 Secador: Sopre vento quentinho e dê volume aos fios!',
      'curler': '🪄 Babyliss: Transforme fios lisos em cachos elásticos!',
      'straightener': '⚡ Chapadinha: Deixe o cabelo super lisinho e sedoso!',
      'shampoo': '🧴 Shampoo: Faça muita espuma cheirosa no cabelo!',
      'shower': '🚿 Chuveirinho: Enxágue a espuma e lave os cabelos!',
      'towel': '🧖‍♀️ Toalha: Seque o excesso de água com carinho!',
      'dye-brush': '🖌️ Pincel de Mechas: Pinte mechas selecionadas com a cor!',
      'dye-bucket': '🪣 Tinta Total: Pinte todo o cabelo de uma vez só!',
      'glitter': '✨ Spray de Brilho: Encha o cabelo de purpurina e estrelinhas!',
      'camera': '📸 Câmera: Clique para registrar esse look deslumbrante!'
    };
    if (tips[toolId]) this.setTip(tips[toolId]);
  }

  renderTools() {
    this.toolsPalette.innerHTML = '';

    const toolsByStation = {
      style: [
        { id: 'scissors', name: 'Tesoura', icon: '✂️' },
        { id: 'clipper', name: 'Máquina', icon: '🪒' },
        { id: 'tonic', name: 'Crescer', icon: '🧪' },
        { id: 'comb', name: 'Pente', icon: '🪮' },
        { id: 'dryer', name: 'Secador', icon: '💨' },
        { id: 'curler', name: 'Babyliss', icon: '🪄' },
        { id: 'straightener', name: 'Chapinha', icon: '⚡' }
      ],
      wash: [
        { id: 'shampoo', name: 'Shampoo', icon: '🧴' },
        { id: 'shower', name: 'Ducha', icon: '🚿' },
        { id: 'towel', name: 'Toalha', icon: '🧖‍♀️' },
        { id: 'dryer', name: 'Secador', icon: '💨' }
      ],
      color: [
        { id: 'dye-brush', name: 'Pincel', icon: '🖌️' },
        { id: 'dye-bucket', name: 'Tudo', icon: '🪣' },
        { id: 'glitter', name: 'Glitter', icon: '✨' },
        { id: 'tonic', name: 'Crescer', icon: '🧪' }
      ],
      makeup: [
        { id: 'lipstick', name: 'Batom', icon: '💄' },
        { id: 'blush', name: 'Blush', icon: '🌸' },
        { id: 'stickers', name: 'Adesivos', icon: '⭐' },
        { id: 'tiara', name: 'Tiaras', icon: '👑' },
        { id: 'glasses', name: 'Óculos', icon: '🕶️' },
        { id: 'bow', name: 'Laços', icon: '🎀' },
        { id: 'outfit', name: 'Roupas', icon: '👗' }
      ],
      photo: [
        { id: 'camera', name: 'Foto', icon: '📸' },
        { id: 'expression', name: 'Pose', icon: '💖' },
        { id: 'backdrop', name: 'Fundo', icon: '🖼️' }
      ]
    };

    const currentList = toolsByStation[this.currentStation] || [];
    currentList.forEach(tool => {
      const btn = document.createElement('button');
      btn.className = `tool-btn ${this.currentTool === tool.id ? 'active' : ''}`;
      btn.innerHTML = `<span class="tool-emoji">${tool.icon}</span><span class="tool-name">${tool.name}</span>`;
      btn.addEventListener('click', () => {
        if (tool.id === 'dye-bucket') {
          window.hairSystem.dyeAll(this.currentColor, this.isRainbow);
          window.salonAudio.playMagicSparkle();
          window.charRenderer.setExpression('amazed');
          this.showToast('✨ Todo o cabelo foi colorido!');
        } else if (tool.id === 'camera') {
          this.takePhoto();
        } else {
          this.setTool(tool.id);
        }
      });
      this.toolsPalette.appendChild(btn);
    });
  }

  renderSubPanel() {
    this.subPanelDrawer.innerHTML = '';

    if (this.currentStation === 'color') {
      this.renderColorPalette();
    } else if (this.currentStation === 'makeup') {
      this.renderMakeupAndAccessories();
    } else if (this.currentStation === 'photo') {
      this.renderPhotoStudioOptions();
    } else {
      // Small tips/style presets drawer
      this.renderStylePresets();
    }
  }

  // Color Palette Drawer
  renderColorPalette() {
    const colors = [
      '#ff4081', '#ff1744', '#f50057', '#d500f9',
      '#7c4dff', '#3d5afe', '#00b0ff', '#00e5ff',
      '#00e676', '#aeea00', '#ffd600', '#ff9100',
      '#ff6d00', '#8d6e63', '#4e342e', '#212121'
    ];

    const header = document.createElement('div');
    header.className = 'sub-panel-header';
    header.innerHTML = `<h3>🎨 Paleta de Tintas</h3>`;
    this.subPanelDrawer.appendChild(header);

    const grid = document.createElement('div');
    grid.className = 'color-grid';

    // Special: Rainbow swatch
    const rainbowSwatch = document.createElement('div');
    rainbowSwatch.className = `color-swatch rainbow-swatch ${this.isRainbow ? 'active' : ''}`;
    rainbowSwatch.title = 'Tinta Arco-Íris Mágica!';
    rainbowSwatch.addEventListener('click', () => {
      this.isRainbow = true;
      this.isGlitter = false;
      this.renderColorPalette();
      this.showToast('🌈 Modo Arco-Íris ativado!');
    });
    grid.appendChild(rainbowSwatch);

    // Special: Glitter swatch
    const glitterSwatch = document.createElement('div');
    glitterSwatch.className = `color-swatch glitter-swatch ${this.isGlitter ? 'active' : ''}`;
    glitterSwatch.title = 'Spray de Glitter Brilhante!';
    glitterSwatch.addEventListener('click', () => {
      this.isGlitter = true;
      this.isRainbow = false;
      this.renderColorPalette();
      this.showToast('✨ Spray de Glitter ativado!');
    });
    grid.appendChild(glitterSwatch);

    // Standard vibrant colors
    colors.forEach(col => {
      const sw = document.createElement('div');
      sw.className = `color-swatch ${(!this.isRainbow && !this.isGlitter && this.currentColor === col) ? 'active' : ''}`;
      sw.style.backgroundColor = col;
      sw.addEventListener('click', () => {
        this.currentColor = col;
        this.isRainbow = false;
        this.isGlitter = false;
        this.renderColorPalette();
        this.showToast(`Cor escolhida: ${col}`);
      });
      grid.appendChild(sw);
    });

    this.subPanelDrawer.appendChild(grid);

    // Quick dye all button
    const dyeAllBtn = document.createElement('button');
    dyeAllBtn.className = 'quick-action-btn btn-primary-action';
    dyeAllBtn.style.marginTop = '12px';
    dyeAllBtn.style.width = '100%';
    dyeAllBtn.style.justifyContent = 'center';
    dyeAllBtn.innerHTML = `<span>🪣 Colorir Todo o Cabelo</span>`;
    dyeAllBtn.addEventListener('click', () => {
      window.hairSystem.dyeAll(this.currentColor, this.isRainbow);
      window.salonAudio.playMagicSparkle();
      window.charRenderer.setExpression('laugh');
      this.showToast('✨ Todo o cabelo foi colorido!');
    });
    this.subPanelDrawer.appendChild(dyeAllBtn);
  }

  // Makeup & Accessories Drawer
  renderMakeupAndAccessories() {
    const header = document.createElement('div');
    header.className = 'sub-panel-header';
    header.innerHTML = `<h3>✨ Glamour & Acessórios</h3>`;
    this.subPanelDrawer.appendChild(header);

    // Category Tabs
    const catBar = document.createElement('div');
    catBar.className = 'accessory-categories';
    const cats = [
      { id: 'tiara', label: '👑 Tiaras' },
      { id: 'glasses', label: '🕶️ Óculos' },
      { id: 'bow', label: '🎀 Laços' },
      { id: 'stickers', label: '⭐ Adesivos' },
      { id: 'lipstick', label: '💄 Batons' },
      { id: 'outfit', label: '👗 Roupas' }
    ];

    if (!this.activeAccessoryCat) this.activeAccessoryCat = 'tiara';

    cats.forEach(c => {
      const btn = document.createElement('button');
      btn.className = `accessory-cat-btn ${this.activeAccessoryCat === c.id ? 'active' : ''}`;
      btn.innerText = c.label;
      btn.addEventListener('click', () => {
        this.activeAccessoryCat = c.id;
        this.renderMakeupAndAccessories();
      });
      catBar.appendChild(btn);
    });
    this.subPanelDrawer.appendChild(catBar);

    // Items Grid
    const itemsGrid = document.createElement('div');
    itemsGrid.className = 'items-grid';

    const itemsMap = {
      tiara: [
        { id: null, preview: '🚫', label: 'Nenhum' },
        { id: 'crown-gold', preview: '👑', label: 'Coroa Real' },
        { id: 'cat-ears', preview: '🐱', label: 'Gatinho' },
        { id: 'flower-crown', preview: '🌸', label: 'Flores' },
        { id: 'gamer-headset', preview: '🎧', label: 'Gamer' }
      ],
      glasses: [
        { id: null, preview: '🚫', label: 'Nenhum' },
        { id: 'heart-pink', preview: '💖', label: 'Coração' },
        { id: 'round-gold', preview: '👓', label: 'Retrô Gold' },
        { id: 'star-glasses', preview: '⭐', label: 'Estrela' }
      ],
      bow: [
        { id: null, preview: '🚫', label: 'Nenhum' },
        { id: 'bow-pink', preview: '🎀', label: 'Laço Rosa' },
        { id: 'clip-star', preview: '⭐', label: 'Presilha Estrela' },
        { id: 'clip-butterfly', preview: '🦋', label: 'Borboleta' }
      ],
      stickers: [
        { id: null, preview: '🚫', label: 'Nenhum' },
        { id: 'heart', preview: '❤️', label: 'Coraçãozinho' },
        { id: 'star', preview: '⭐', label: 'Estrelinha' },
        { id: 'butterfly', preview: '🦋', label: 'Borboletinha' }
      ],
      lipstick: [
        { id: null, preview: 'Natural', label: 'Original' },
        { id: '#ff1744', preview: '🔴', label: 'Rubi' },
        { id: '#ff4081', preview: '💖', label: 'Pink Gloss' },
        { id: '#d500f9', preview: '💜', label: 'Roxo Pop' },
        { id: '#ff9100', preview: '🧡', label: 'Coral' }
      ],
      outfit: [
        { id: 'dress-pink', preview: '👗', label: 'Vestido Rosa' },
        { id: 'jacket-purple', preview: '🧥', label: 'Jaqueta Fashion' },
        { id: 'shirt-teal', preview: '👕', label: 'Camiseta Teve' },
        { id: 'gown-royal', preview: '✨', label: 'Vestido Real' },
        { id: 'rock-black', preview: '🎸', label: 'Look Rocker' },
        { id: 'hoodie-pastel', preview: '🦄', label: 'Moletom Fofo' }
      ]
    };

    const currentItems = itemsMap[this.activeAccessoryCat] || [];
    currentItems.forEach(item => {
      const card = document.createElement('div');
      card.className = 'item-card';

      // Check equipped state
      const eq = window.charRenderer.equipped;
      const isEquipped = (this.activeAccessoryCat === 'tiara' && eq.tiara === item.id) ||
                         (this.activeAccessoryCat === 'glasses' && eq.glasses === item.id) ||
                         (this.activeAccessoryCat === 'bow' && eq.bow === item.id) ||
                         (this.activeAccessoryCat === 'stickers' && eq.faceSticker === item.id) ||
                         (this.activeAccessoryCat === 'lipstick' && eq.lipstick === item.id) ||
                         (this.activeAccessoryCat === 'outfit' && eq.outfit === item.id);

      if (isEquipped) card.classList.add('equipped');

      card.innerHTML = `<span class="item-preview">${item.preview}</span><span class="item-label">${item.label}</span>`;
      card.addEventListener('click', () => {
        if (this.activeAccessoryCat === 'tiara') eq.tiara = item.id;
        if (this.activeAccessoryCat === 'glasses') eq.glasses = item.id;
        if (this.activeAccessoryCat === 'bow') eq.bow = item.id;
        if (this.activeAccessoryCat === 'stickers') eq.faceSticker = item.id;
        if (this.activeAccessoryCat === 'lipstick') eq.lipstick = item.id;
        if (this.activeAccessoryCat === 'outfit') eq.outfit = item.id;

        window.salonAudio.playMagicSparkle();
        window.charRenderer.setExpression('amazed');
        this.renderMakeupAndAccessories();
      });
      itemsGrid.appendChild(card);
    });

    this.subPanelDrawer.appendChild(itemsGrid);
  }

  // Photo Studio Options Drawer
  renderPhotoStudioOptions() {
    const header = document.createElement('div');
    header.className = 'sub-panel-header';
    header.innerHTML = `<h3>📸 Estúdio de Fotografia</h3>`;
    this.subPanelDrawer.appendChild(header);

    // Backdrops
    const backdropsTitle = document.createElement('div');
    backdropsTitle.className = 'tool-category-title';
    backdropsTitle.innerText = 'Cenários de Fundo';
    this.subPanelDrawer.appendChild(backdropsTitle);

    const bgGrid = document.createElement('div');
    bgGrid.className = 'items-grid';
    const bgs = [
      { id: 'salon', icon: '🌸', label: 'Salão Glamour' },
      { id: 'runway', icon: '👠', label: 'Passarela' },
      { id: 'castle', icon: '🏰', label: 'Castelo Real' },
      { id: 'beach', icon: '🌴', label: 'Praia Tropical' },
      { id: 'disco', icon: '🪩', label: 'Balada Neon' }
    ];

    bgs.forEach(bg => {
      const card = document.createElement('div');
      card.className = `item-card ${this.currentBackdrop === bg.id ? 'equipped' : ''}`;
      card.innerHTML = `<span class="item-preview">${bg.icon}</span><span class="item-label">${bg.label}</span>`;
      card.addEventListener('click', () => {
        this.setBackdrop(bg.id);
        this.renderPhotoStudioOptions();
      });
      bgGrid.appendChild(card);
    });
    this.subPanelDrawer.appendChild(bgGrid);

    // Poses & Expressions
    const poseTitle = document.createElement('div');
    poseTitle.className = 'tool-category-title';
    poseTitle.innerText = 'Poses do Cliente';
    this.subPanelDrawer.appendChild(poseTitle);

    const poseGrid = document.createElement('div');
    poseGrid.className = 'items-grid';
    const poses = [
      { id: 'smile', icon: '😊', label: 'Sorriso' },
      { id: 'wink', icon: '😉', label: 'Piscadinha' },
      { id: 'laugh', icon: '😄', label: 'Gargalhada' },
      { id: 'amazed', icon: '🤩', label: 'Uau!' }
    ];

    poses.forEach(p => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML = `<span class="item-preview">${p.icon}</span><span class="item-label">${p.label}</span>`;
      card.addEventListener('click', () => {
        window.charRenderer.setExpression(p.id, 4);
        window.salonAudio.playReaction('happy');
      });
      poseGrid.appendChild(card);
    });
    this.subPanelDrawer.appendChild(poseGrid);

    // Big Photo Snap Button
    const snapBtn = document.createElement('button');
    snapBtn.className = 'btn-primary-action';
    snapBtn.style.marginTop = '12px';
    snapBtn.style.justifyContent = 'center';
    snapBtn.innerHTML = `<span>📸 Tirar Foto Agora!</span>`;
    snapBtn.addEventListener('click', () => {
      this.takePhoto();
    });
    this.subPanelDrawer.appendChild(snapBtn);
  }

  setBackdrop(backdropId) {
    this.currentBackdrop = backdropId;
    this.stageBackdrop.className = `stage-backdrop backdrop-${backdropId}`;
    this.showToast(`Cenário alterado!`);
  }

  // Style presets drawer
  renderStylePresets() {
    const header = document.createElement('div');
    header.className = 'sub-panel-header';
    header.innerHTML = `<h3>💡 Ideias de Penteado</h3>`;
    this.subPanelDrawer.appendChild(header);

    const tipBox = document.createElement('div');
    tipBox.style.fontSize = '12px';
    tipBox.style.lineHeight = '1.6';
    tipBox.style.color = 'var(--text-muted)';
    tipBox.innerHTML = `
      <p>✨ <b>Cachos Volumosos:</b> Passe o Babyliss e depois o secador!</p><br>
      <p>✂️ <b>Chanel Elegante:</b> Use a tesoura na altura dos ombros.</p><br>
      <p>🌈 <b>Arco-Íris:</b> Vá na aba de Cores e escolha a tinta mágica!</p><br>
      <p>🧪 <b>Rapuzel:</b> Use a Poção Mágica para fazer o cabelo crescer até o chão!</p>
    `;
    this.subPanelDrawer.appendChild(tipBox);
  }

  // Custom cursor visual
  updateCursorVisual() {
    const icons = {
      'scissors': '✂️',
      'clipper': '🪒',
      'tonic': '🧪',
      'comb': '🪮',
      'dryer': '💨',
      'curler': '🪄',
      'straightener': '⚡',
      'shampoo': '🧴',
      'shower': '🚿',
      'towel': '🧖‍♀️',
      'dye-brush': '🖌️',
      'dye-bucket': '🪣',
      'glitter': '✨',
      'camera': '📸'
    };
    if (this.floatingCursor) {
      this.floatingCursor.innerText = icons[this.currentTool] || '✨';
    }
  }

  // Reset Hair to Default
  resetHair() {
    window.hairSystem.buildCharacterHair(window.charRenderer.currentChar);
    window.salonAudio.playMagicSparkle();
    window.charRenderer.setExpression('amazed');
    this.showToast('✨ Cabelo restaurado como mágica!');
  }

  // Toast notification
  showToast(message) {
    if (!this.toastEl) return;
    this.toastEl.innerText = message;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      this.toastEl.classList.remove('show');
    }, 2400);
  }

  setTip(tip) {
    if (this.tipText) this.tipText.innerText = tip;
  }

  // Character Picker Modal
  openCharacterModal() {
    const grid = document.getElementById('characters-picker-grid');
    if (!grid) return;
    grid.innerHTML = '';

    Object.values(SALON_CHARACTERS).forEach(char => {
      const card = document.createElement('div');
      card.className = `char-choice-card ${window.charRenderer.currentChar.id === char.id ? 'active' : ''}`;
      card.innerHTML = `
        <div class="char-portrait">${char.avatar}</div>
        <div class="char-name">${char.name}</div>
        <div class="char-desc">${char.title}</div>
      `;
      card.addEventListener('click', () => {
        window.charRenderer.setCharacter(char.id);
        window.hairSystem.buildCharacterHair(char);
        window.salonAudio.playReaction('happy');
        this.closeCharacterModal();
        this.showToast(`Cliente atendido: ${char.name}!`);
        // Update mini avatar on button
        const avatarEl = document.getElementById('current-client-avatar');
        if (avatarEl) avatarEl.innerText = char.avatar;
      });
      grid.appendChild(card);
    });

    this.charModal.classList.add('active');
  }

  closeCharacterModal() {
    this.charModal?.classList.remove('active');
  }

  // Camera Flash & Photo Booth Shoot
  takePhoto() {
    // 1. Play shutter SFX
    window.salonAudio.playCameraShutter();

    // 2. Flash screen
    if (this.cameraFlash) {
      this.cameraFlash.classList.add('flash');
      setTimeout(() => {
        this.cameraFlash.classList.remove('flash');
      }, 150);
    }

    // 3. Make client smile happily
    window.charRenderer.setExpression('laugh', 3);

    // 4. Capture Canvas image
    setTimeout(() => {
      const canvas = document.getElementById('hair-canvas');
      if (!canvas) return;

      const dataUrl = canvas.toDataURL('image/png');
      const imgEl = document.getElementById('photo-snapshot-img');
      if (imgEl) imgEl.src = dataUrl;

      this.lastCapturedPhoto = dataUrl;
      this.photoModal?.classList.add('active');
    }, 200);
  }

  downloadPhoto() {
    if (!this.lastCapturedPhoto) return;
    const a = document.createElement('a');
    a.href = this.lastCapturedPhoto;
    a.download = `salao-maria-leticia-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    this.showToast('💾 Foto salva no seu computador!');
  }
}

// Global instance
window.salonUI = new SalonUI();
