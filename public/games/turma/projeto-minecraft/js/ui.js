/**
 * Interface do Usuário (UI) do Minecraft
 * Hotbar de 9 slots, Inventário Criativo (E), Tela de Depuração F3,
 * Notificações Toast e Atalhos Rápidos
 */

class UIManager {
  constructor(player, world, blockManager, soundSystem) {
    this.player = player;
    this.world = world;
    this.blockManager = blockManager;
    this.sound = soundSystem;

    // Hotbar inicial com espadas, picareta e blocos variados
    this.hotbarSlots = [
      BLOCKS.DIAMOND_SWORD,
      BLOCKS.DIAMOND_PICKAXE,
      BLOCKS.IRON_SWORD,
      BLOCKS.OAK_PLANKS,
      BLOCKS.COBBLESTONE,
      BLOCKS.DIRT,
      BLOCKS.TNT,
      BLOCKS.TORCH,
      BLOCKS.WATER
    ];

    this.activeSlotIndex = 0;
    this.inventoryOpen = false;
    this.f3Open = false;

    this.initHotbarUI();
    this.initInventoryUI();
    this.initDebugUI();
    this.initToastSystem();
    this.initKeyboardListeners();

    // Sincroniza o bloco inicial do jogador
    this.selectSlot(0);
  }

  initHotbarUI() {
    const hotbarEl = document.getElementById('hotbar');
    if (!hotbarEl) return;

    hotbarEl.innerHTML = '';
    this.hotbarSlots.forEach((blockId, index) => {
      const slot = document.createElement('div');
      slot.className = `hotbar-slot ${index === this.activeSlotIndex ? 'active' : ''}`;
      slot.dataset.index = index;

      const iconUrl = this.blockManager.getIconDataURL(blockId);
      const def = this.blockManager.getDefinition(blockId);

      slot.innerHTML = `
        <span class="slot-number">${index + 1}</span>
        <img src="${iconUrl}" alt="${def ? def.name : ''}" class="slot-icon" />
      `;

      slot.addEventListener('click', () => {
        this.selectSlot(index);
      });

      hotbarEl.appendChild(slot);
    });

    // Rolar com a roda do mouse para trocar slot
    window.addEventListener('wheel', (e) => {
      if (!this.player.isPointerLocked) return;
      if (e.deltaY > 0) {
        this.selectSlot((this.activeSlotIndex + 1) % 9);
      } else {
        this.selectSlot((this.activeSlotIndex + 8) % 9);
      }
    });
  }

  selectSlot(index) {
    this.activeSlotIndex = index;
    const blockId = this.hotbarSlots[index];
    this.player.selectedBlock = blockId;
    this.player.updateHeldBlockTexture();
    this.sound.playSelect();

    // Atualiza classes visuais
    const slots = document.querySelectorAll('.hotbar-slot');
    slots.forEach((s, idx) => {
      s.classList.toggle('active', idx === index);
    });

    // Tooltip com nome do bloco
    const def = this.blockManager.getDefinition(blockId);
    if (def) {
      this.showHeldItemName(def.name);
    }
  }

  showHeldItemName(name) {
    let tooltip = document.getElementById('item-tooltip');
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.id = 'item-tooltip';
      document.body.appendChild(tooltip);
    }
    tooltip.textContent = name;
    tooltip.classList.add('visible');

    clearTimeout(this.tooltipTimeout);
    this.tooltipTimeout = setTimeout(() => {
      tooltip.classList.remove('visible');
    }, 1800);
  }

  initInventoryUI() {
    this.currentCategory = 'all';
    this.searchTerm = '';

    // Botão de abrir inventário na barra superior
    const invBtn = document.getElementById('btn-inventory');
    if (invBtn) {
      invBtn.addEventListener('click', () => this.toggleInventory());
    }

    // Configuração das abas de categorias
    const tabs = document.querySelectorAll('.category-tabs .tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentCategory = tab.dataset.cat || 'all';
        this.renderInventoryGrid();
        this.sound.playSelect();
      });
    });

    // Campo de pesquisa
    const searchInput = document.getElementById('inv-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchTerm = e.target.value.toLowerCase().trim();
        this.renderInventoryGrid();
      });
    }

    const closeBtn = document.getElementById('close-inventory');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.toggleInventory(false));
    }

    this.renderInventoryGrid();
    this.renderInventoryHotbarPreview();
  }

  // Renderiza catálogo de blocos com filtros
  renderInventoryGrid() {
    const invGrid = document.getElementById('inventory-grid');
    if (!invGrid) return;
    invGrid.innerHTML = '';

    let visibleCount = 0;

    for (const id in this.blockManager.definitions) {
      const def = this.blockManager.definitions[id];
      if (def.id === BLOCKS.AIR) continue;

      // Filtro de categoria
      if (this.currentCategory !== 'all' && def.category !== this.currentCategory) {
        continue;
      }

      // Filtro de pesquisa por texto
      if (this.searchTerm && !def.name.toLowerCase().includes(this.searchTerm)) {
        continue;
      }

      visibleCount++;
      const itemCard = document.createElement('div');
      itemCard.className = 'inv-item';
      const iconUrl = this.blockManager.getIconDataURL(def.id);

      itemCard.innerHTML = `
        <img src="${iconUrl}" alt="${def.name}" />
        <span class="inv-item-name">${def.name}</span>
      `;

      itemCard.addEventListener('click', () => {
        // Equipa o bloco no slot ativo selecionado
        this.hotbarSlots[this.activeSlotIndex] = def.id;
        this.initHotbarUI();
        this.renderInventoryHotbarPreview();
        this.selectSlot(this.activeSlotIndex);
        this.sound.playPlace(def.sound || 'wood');

        if (window.showToast) {
          window.showToast(`Equipado: ${def.name} no Slot ${this.activeSlotIndex + 1}`);
        }
      });

      invGrid.appendChild(itemCard);
    }

    if (visibleCount === 0) {
      invGrid.innerHTML = `<div class="no-items-msg">Nenhum bloco encontrado para "${this.searchTerm}".</div>`;
    }
  }

  // Renderiza visualização interativa dos 9 slots da hotbar dentro do modal
  renderInventoryHotbarPreview() {
    const previewContainer = document.getElementById('inventory-hotbar-preview');
    const slotNameEl = document.getElementById('active-slot-name');
    if (!previewContainer) return;

    previewContainer.innerHTML = '';

    const currentBlockId = this.hotbarSlots[this.activeSlotIndex];
    const currentDef = this.blockManager.getDefinition(currentBlockId);
    if (slotNameEl) {
      slotNameEl.textContent = `Slot ${this.activeSlotIndex + 1} [${currentDef ? currentDef.name : ''}]`;
    }

    this.hotbarSlots.forEach((blockId, index) => {
      const slot = document.createElement('div');
      slot.className = `inv-hotbar-slot ${index === this.activeSlotIndex ? 'active' : ''}`;
      const iconUrl = this.blockManager.getIconDataURL(blockId);
      const def = this.blockManager.getDefinition(blockId);

      slot.innerHTML = `
        <span class="slot-number">${index + 1}</span>
        <img src="${iconUrl}" alt="${def ? def.name : ''}" class="slot-icon" />
      `;

      slot.addEventListener('click', () => {
        this.selectSlot(index);
        this.renderInventoryHotbarPreview();
        this.sound.playSelect();
      });

      previewContainer.appendChild(slot);
    });
  }

  toggleInventory(forceState) {
    const invModal = document.getElementById('inventory-modal');
    if (!invModal) return;

    this.inventoryOpen = forceState !== undefined ? forceState : !this.inventoryOpen;
    invModal.style.display = this.inventoryOpen ? 'flex' : 'none';

    if (this.inventoryOpen) {
      document.exitPointerLock();
      this.renderInventoryHotbarPreview();
      this.renderInventoryGrid();
    }
  }

  initDebugUI() {
    this.debugOverlay = document.getElementById('debug-overlay');
  }

  toggleDebug(forceState) {
    if (!this.debugOverlay) return;
    this.f3Open = forceState !== undefined ? forceState : !this.f3Open;
    this.debugOverlay.style.display = this.f3Open ? 'block' : 'none';
  }

  updateDebug(fps, timeOfDay) {
    if (!this.f3Open || !this.debugOverlay) return;

    const p = this.player.position;
    const cx = Math.floor(p.x / this.world.CHUNK_WIDTH);
    const cz = Math.floor(p.z / this.world.CHUNK_DEPTH);

    // Direção da bússola
    let facing = 'Norte (-Z)';
    const yaw = ((this.player.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    if (yaw >= Math.PI * 0.25 && yaw < Math.PI * 0.75) facing = 'Oeste (-X)';
    else if (yaw >= Math.PI * 0.75 && yaw < Math.PI * 1.25) facing = 'Sul (+Z)';
    else if (yaw >= Math.PI * 1.25 && yaw < Math.PI * 1.75) facing = 'Leste (+X)';

    const targetInfo = this.player.target
      ? `${this.player.target.block.def.name} (${this.player.target.block.x}, ${this.player.target.block.y}, ${this.player.target.block.z})`
      : 'Nenhum';

    this.debugOverlay.innerHTML = `
      <div class="f3-line"><b>Minecraft 3D Three.js</b></div>
      <div class="f3-line">FPS: ${fps}</div>
      <div class="f3-line">XYZ: ${p.x.toFixed(2)} / ${p.y.toFixed(2)} / ${p.z.toFixed(2)}</div>
      <div class="f3-line">Chunk: [${cx}, ${cz}] em altura ${Math.floor(p.y)}</div>
      <div class="f3-line">Olhando para: ${facing}</div>
      <div class="f3-line">Estado: ${this.player.isFlying ? 'Modo Voo' : (this.player.isUnderwater ? '<b style="color:#5bf7f7">Submerso na Água</b>' : (this.player.inWater ? '<b style="color:#5bf7f7">Nadando</b>' : 'Terra Firme'))}</div>
      <div class="f3-line">Horário: ${timeOfDay}</div>
      <div class="f3-line">Alvo na mira: ${targetInfo}</div>
    `;
  }

  initToastSystem() {
    window.showToast = (msg) => {
      let toastContainer = document.getElementById('toast-container');
      if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        document.body.appendChild(toastContainer);
      }

      const toast = document.createElement('div');
      toast.className = 'minecraft-toast';
      toast.textContent = msg;
      toastContainer.appendChild(toast);

      setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 400);
      }, 2500);
    };
  }

  initKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      // Teclas 1-9 para hotbar
      if (e.key >= '1' && e.key <= '9') {
        const slotIdx = parseInt(e.key) - 1;
        this.selectSlot(slotIdx);
      }

      // Tecla E: Inventário
      if (e.code === 'KeyE') {
        this.toggleInventory();
      }

      // Tecla F3: Depuração
      if (e.code === 'F3') {
        e.preventDefault();
        this.toggleDebug();
      }

      // ESC: Fecha inventário
      if (e.code === 'Escape' && this.inventoryOpen) {
        this.toggleInventory(false);
      }
    });
  }

  // Atualiza barras de vida, fome e bolhas de oxigênio do modo sobrevivência
  updateSurvivalHUD(player) {
    const survivalHud = document.getElementById('survival-hud');
    if (!survivalHud) return;

    if (player.gameMode === 'creative') {
      survivalHud.style.display = 'none';
      return;
    }
    survivalHud.style.display = 'flex';

    // 1. Corações de Vida (20 HP = 10 corações)
    const heartsContainer = document.getElementById('hearts-bar');
    if (heartsContainer) {
      let heartsHTML = '';
      const hp = Math.max(0, Math.min(20, player.health));
      for (let i = 0; i < 10; i++) {
        const heartVal = hp - (i * 2);
        if (heartVal >= 2) {
          heartsHTML += '<span class="mc-heart full" title="Vida">❤️</span>';
        } else if (heartVal === 1) {
          heartsHTML += '<span class="mc-heart half" title="Vida">💔</span>';
        } else {
          heartsHTML += '<span class="mc-heart empty" title="Vida">🖤</span>';
        }
      }
      heartsContainer.innerHTML = heartsHTML;
    }

    // 2. Barra de Fome (10 ícones)
    const hungerContainer = document.getElementById('hunger-bar');
    if (hungerContainer) {
      let hungerHTML = '';
      const hunger = Math.max(0, Math.min(20, player.hunger));
      for (let i = 0; i < 10; i++) {
        const val = hunger - (i * 2);
        if (val >= 2) {
          hungerHTML += '<span class="mc-hunger full" title="Fome">🍖</span>';
        } else if (val === 1) {
          hungerHTML += '<span class="mc-hunger half" title="Fome">🍗</span>';
        } else {
          hungerHTML += '<span class="mc-hunger empty" title="Fome">🦴</span>';
        }
      }
      hungerContainer.innerHTML = hungerHTML;
    }

    // 3. Bolhas de ar quando debaixo d'água
    const bubblesContainer = document.getElementById('bubbles-bar');
    if (bubblesContainer) {
      if (player.isUnderwater || player.air < 19.5) {
        bubblesContainer.style.display = 'flex';
        let bubblesHTML = '';
        const air = Math.max(0, Math.min(20, Math.ceil(player.air)));
        for (let i = 0; i < 10; i++) {
          const val = air - (i * 2);
          if (val > 0) {
            bubblesHTML += '<span class="mc-bubble" title="Oxigênio">🫧</span>';
          } else {
            bubblesHTML += '<span class="mc-bubble popped">·</span>';
          }
        }
        bubblesContainer.innerHTML = bubblesHTML;
      } else {
        bubblesContainer.style.display = 'none';
      }
    }
  }

  updateGameModeUI(mode) {
    const modeBtn = document.getElementById('btn-gamemode');
    if (modeBtn) {
      modeBtn.textContent = mode === 'survival' ? '⚔️ Sobrevivência' : '🏗️ Criativo';
    }
  }
}

window.UIManager = UIManager;
