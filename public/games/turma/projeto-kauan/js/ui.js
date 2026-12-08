// UI Manager: HUD, Hotbar, Inventory Screen, F3 Debug, Settings, and Touch Controls
import { sound } from './audio.js';

export class UIManager {
    constructor(game) {
        this.game = game;
        this.activeHotbarSlot = 0; // 0 to 8

        // Default hotbar slots (Block IDs)
        this.hotbarSlots = [1, 2, 3, 4, 5, 6, 7, 11, 15]; // Grass, Dirt, Stone, Cobble, Wood, Leaves, Planks, Diamond Ore, TNT

        this.f3Visible = false;
        this.fpsCounter = 60;
        this.frameCount = 0;
        this.lastFpsTime = performance.now();

        this.inventoryOpen = false;
        this.pauseMenuOpen = false;

        this._initDOM();
        this._bindEvents();
        this.renderHotbar();
    }

    _initDOM() {
        this.hotbarContainer = document.getElementById('hotbar');
        this.blockNamePopup = document.getElementById('block-name-popup');
        this.f3Element = document.getElementById('f3-overlay');
        this.inventoryModal = document.getElementById('inventory-modal');
        this.pauseModal = document.getElementById('pause-modal');
        this.healthBar = document.getElementById('health-bar');
        this.oxygenBar = document.getElementById('oxygen-bar');
        this.crosshair = document.getElementById('crosshair');
    }

    _bindEvents() {
        // Number keys 1-9
        window.addEventListener('keydown', (e) => {
            if (this.inventoryOpen || this.pauseMenuOpen) {
                if (e.code === 'KeyE' || e.code === 'Escape') {
                    this.closeModals();
                }
                return;
            }

            if (e.code >= 'Digit1' && e.code <= 'Digit9') {
                const slot = parseInt(e.code.replace('Digit', '')) - 1;
                this.selectHotbarSlot(slot);
            }

            // F3 key for debug
            if (e.code === 'F3') {
                e.preventDefault();
                this.f3Visible = !this.f3Visible;
                this.f3Element.style.display = this.f3Visible ? 'block' : 'none';
            }

            // 'E' for inventory
            if (e.code === 'KeyE') {
                e.preventDefault();
                this.toggleInventory();
            }

            // 'Escape' for pause menu
            if (e.code === 'Escape') {
                if (this.inventoryOpen) {
                    this.closeModals();
                } else {
                    this.togglePauseMenu();
                }
            }
        });

        // Mouse wheel to cycle hotbar
        window.addEventListener('wheel', (e) => {
            if (this.inventoryOpen || this.pauseMenuOpen) return;
            if (e.deltaY > 0) {
                this.selectHotbarSlot((this.activeHotbarSlot + 1) % 9);
            } else if (e.deltaY < 0) {
                this.selectHotbarSlot((this.activeHotbarSlot - 1 + 9) % 9);
            }
        });
    }

    selectHotbarSlot(index) {
        if (index < 0 || index >= 9) return;
        this.activeHotbarSlot = index;
        sound.playClick();
        this.renderHotbar();

        const blockId = this.hotbarSlots[index];
        const blockDef = this.game.world.blocks[blockId];
        this.game.player.setHeldBlock(blockId);

        // Show block name popup
        if (blockDef && this.blockNamePopup) {
            this.blockNamePopup.textContent = blockDef.name;
            this.blockNamePopup.classList.add('visible');
            clearTimeout(this.popupTimeout);
            this.popupTimeout = setTimeout(() => {
                this.blockNamePopup.classList.remove('visible');
            }, 1800);
        }
    }

    getActiveBlockId() {
        return this.hotbarSlots[this.activeHotbarSlot];
    }

    renderHotbar() {
        if (!this.hotbarContainer) return;
        this.hotbarContainer.innerHTML = '';

        for (let i = 0; i < 9; i++) {
            const blockId = this.hotbarSlots[i];
            const blockDef = this.game.world.blocks[blockId];

            const slot = document.createElement('div');
            slot.className = `hotbar-slot ${i === this.activeHotbarSlot ? 'active' : ''}`;
            slot.dataset.slot = i;

            if (blockDef && blockDef.icon) {
                const img = document.createElement('img');
                img.src = blockDef.icon;
                img.alt = blockDef.name;
                img.className = 'slot-icon';
                slot.appendChild(img);
            }

            const num = document.createElement('span');
            num.className = 'slot-num';
            num.textContent = i + 1;
            slot.appendChild(num);

            slot.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectHotbarSlot(i);
            });

            this.hotbarContainer.appendChild(slot);
        }
    }

    toggleInventory() {
        if (this.inventoryOpen) {
            this.closeModals();
        } else {
            this.openInventory();
        }
    }

    openInventory() {
        this.inventoryOpen = true;
        this.inventoryModal.style.display = 'flex';
        document.exitPointerLock();
        this.populateInventoryGrid();
    }

    populateInventoryGrid(filterText = '') {
        const grid = document.getElementById('inventory-grid');
        if (!grid) return;
        grid.innerHTML = '';

        const allBlocks = this.game.world.blocks;
        for (let id in allBlocks) {
            const b = allBlocks[id];
            if (b.id === 0 || b.id === 18) continue; // Skip air and bedrock

            if (filterText && !b.name.toLowerCase().includes(filterText.toLowerCase())) {
                continue;
            }

            const item = document.createElement('div');
            item.className = 'inventory-item';
            item.title = b.name;

            const img = document.createElement('img');
            img.src = b.icon;
            img.alt = b.name;
            item.appendChild(img);

            const nameLabel = document.createElement('span');
            nameLabel.className = 'item-name';
            nameLabel.textContent = b.name;
            item.appendChild(nameLabel);

            item.addEventListener('click', () => {
                sound.playClick();
                this.hotbarSlots[this.activeHotbarSlot] = b.id;
                this.renderHotbar();
                this.game.player.setHeldBlock(b.id);
                this.closeModals();
            });

            grid.appendChild(item);
        }
    }

    togglePauseMenu() {
        if (this.pauseMenuOpen) {
            this.closeModals();
        } else {
            this.pauseMenuOpen = true;
            this.pauseModal.style.display = 'flex';
            document.exitPointerLock();
        }
    }

    closeModals() {
        this.inventoryOpen = false;
        this.pauseMenuOpen = false;
        if (this.inventoryModal) this.inventoryModal.style.display = 'none';
        if (this.pauseModal) this.pauseModal.style.display = 'none';
        this.game.renderer.domElement.requestPointerLock();
    }

    update(dt) {
        // Calculate FPS
        this.frameCount++;
        const now = performance.now();
        if (now - this.lastFpsTime >= 1000) {
            this.fpsCounter = Math.round((this.frameCount * 1000) / (now - this.lastFpsTime));
            this.frameCount = 0;
            this.lastFpsTime = now;
        }

        // Update F3 Screen
        if (this.f3Visible && this.f3Element) {
            const p = this.game.player.position;
            const cx = Math.floor(p.x / 16);
            const cz = Math.floor(p.z / 16);

            let facing = 'Norte (-Z)';
            const rotY = (this.game.player.yaw % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
            if (rotY >= Math.PI * 0.25 && rotY < Math.PI * 0.75) facing = 'Oeste (-X)';
            else if (rotY >= Math.PI * 0.75 && rotY < Math.PI * 1.25) facing = 'Sul (+Z)';
            else if (rotY >= Math.PI * 1.25 && rotY < Math.PI * 1.75) facing = 'Leste (+X)';

            const activeBlock = this.game.world.blocks[this.getActiveBlockId()];

            this.f3Element.innerHTML = `
                <div class="f3-line"><b>Minecraft Three.js r160</b> (${this.fpsCounter} FPS)</div>
                <div class="f3-line">XYZ: ${p.x.toFixed(2)} / ${p.y.toFixed(2)} / ${p.z.toFixed(2)}</div>
                <div class="f3-line">Chunk: ${cx}, ${cz} (no bloco ${(Math.floor(p.x) % 16 + 16) % 16}, ${(Math.floor(p.z) % 16 + 16) % 16})</div>
                <div class="f3-line">Olhando: ${facing}</div>
                <div class="f3-line">Modo: ${this.game.player.gameMode === 'creative' ? 'Criativo (Voo F)' : 'Sobrevivência'}</div>
                <div class="f3-line">Hora do Dia: ${this.game.sky.getTimeFormatted()}</div>
                <div class="f3-line">Item Selecionado: ${activeBlock ? activeBlock.name : 'Nenhum'}</div>
            `;
        }

        // Update Health & Oxygen Bar
        if (this.healthBar) {
            if (this.game.player.gameMode === 'survival') {
                this.healthBar.style.display = 'flex';
                this.renderHearts();
            } else {
                this.healthBar.style.display = 'none';
            }
        }

        if (this.oxygenBar) {
            if (this.game.player.isUnderwater && this.game.player.gameMode === 'survival') {
                this.oxygenBar.style.display = 'flex';
                this.renderBubbles();
            } else {
                this.oxygenBar.style.display = 'none';
            }
        }
    }

    renderHearts() {
        const hp = this.game.player.health;
        let html = '';
        for (let i = 0; i < 10; i++) {
            if (hp >= (i + 1) * 2) {
                html += '<span class="heart full">❤</span>';
            } else if (hp >= i * 2 + 1) {
                html += '<span class="heart half">❤</span>';
            } else {
                html += '<span class="heart empty">♡</span>';
            }
        }
        this.healthBar.innerHTML = html;
    }

    renderBubbles() {
        const oxy = Math.ceil(this.game.player.oxygen);
        let html = '';
        for (let i = 0; i < 10; i++) {
            if (i < oxy) {
                html += '<span class="bubble">🫧</span>';
            } else {
                html += '<span class="bubble popped">·</span>';
            }
        }
        this.oxygenBar.innerHTML = html;
    }
}
