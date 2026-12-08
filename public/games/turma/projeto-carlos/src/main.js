import * as THREE from 'three';
import { createBlockTextures, ALL_BLOCKS_INFO, BLOCK_TYPES } from './textures.js';
import { World } from './world.js';
import { Physics } from './physics.js';
import { ParticleSystem } from './particles.js';
import { Player } from './player.js';
import { Environment } from './environment.js';
import { JutsuSystem } from './jutsus.js';

class Game {
  constructor() {
    this.container = document.getElementById('game-container');
    this.overlay = document.getElementById('overlay');
    this.playBtn = document.getElementById('play-btn');
    this.debugPanel = document.getElementById('debug-info');
    this.hotbarSlots = document.querySelectorAll('.hotbar-slot');
    this.blockTooltip = document.getElementById('block-tooltip');

    // Elementos do Criativo e Naruto Jedi X
    this.creativeMenu = document.getElementById('creative-menu');
    this.creativeGrid = document.getElementById('creative-grid');
    this.creativeTabs = document.querySelectorAll('.tab-btn');
    this.closeCreativeBtn = document.getElementById('close-creative-btn');
    this.currentSlotLabel = document.getElementById('current-slot-label');
    this.flightBadge = document.getElementById('flight-badge');

    this.chakraBarFill = document.getElementById('chakra-bar-fill');
    this.chakraText = document.getElementById('chakra-text');
    this.chakraContainer = document.querySelector('.chakra-container');

    this.clock = new THREE.Clock();
    this.fpsCount = 0;
    this.fpsTimer = 0;
    this.currentFps = 60;
    this.showDebug = true;
    this.currentCategory = 'ALL';

    this.initThree();
    this.initGame();
    this.initUI();
    this.initCreativeMenu();
    this.animate();
  }

  initThree() {
    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.container.appendChild(this.renderer.domElement);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  initGame() {
    const { materials } = createBlockTextures();
    this.materials = materials;

    this.environment = new Environment(this.scene);
    this.particles = new ParticleSystem(this.scene);

    // Mundo expandido para exploração ampla (80x80)
    this.world = new World(this.scene, this.materials, { worldSize: 80 });
    this.world.generate();

    this.physics = new Physics(this.world);

    // Sistema de Jutsus do Naruto Jedi X
    this.jutsus = new JutsuSystem(this.scene, this.camera, this.world, this.particles);
    this.jutsus.onChakraChange = (chakra, maxChakra, isKurama) => {
      this.updateChakraUI(chakra, maxChakra, isKurama);
    };

    // Jogador com Criativo e Jutsus
    this.player = new Player(
      this.camera,
      this.scene,
      this.world,
      this.physics,
      this.particles,
      this.materials,
      this.jutsus
    );

    this.player.onSlotChange = (index) => {
      this.updateHotbarUI(index);
    };

    this.player.onHotbarChange = (slotIndex, blockType) => {
      this.renderHotbarIconForSlot(slotIndex, blockType);
      this.updateHotbarUI(this.player.selectedSlot);
    };

    this.player.onFlyModeChange = (isFlying) => {
      if (this.flightBadge) {
        this.flightBadge.classList.toggle('hidden', !isFlying);
      }
    };

    this.player.onToggleCreativeMenu = () => {
      this.toggleCreativeMenu();
    };

    this.renderAllHotbarIcons();
  }

  updateChakraUI(chakra, maxChakra, isKurama) {
    if (!this.chakraBarFill || !this.chakraText) return;
    const pct = Math.max(0, Math.min(100, (chakra / maxChakra) * 100));
    this.chakraBarFill.style.width = `${pct}%`;
    this.chakraText.textContent = `${Math.round(chakra)} / ${maxChakra}`;
    if (this.chakraContainer) {
      this.chakraContainer.classList.toggle('kurama-active', isKurama);
    }
  }

  // Desenha miniatura isométrica do bloco no Canvas
  drawBlockPreview(canvas, color) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const size = canvas.width * 0.38;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Topo
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size * 1.1, cy - size * 0.4);
    ctx.lineTo(cx, cy + size * 0.2);
    ctx.lineTo(cx - size * 1.1, cy - size * 0.4);
    ctx.closePath();
    ctx.fill();

    // Esquerda
    ctx.fillStyle = this.adjustBrightness(color, -25);
    ctx.beginPath();
    ctx.moveTo(cx - size * 1.1, cy - size * 0.4);
    ctx.lineTo(cx, cy + size * 0.2);
    ctx.lineTo(cx, cy + size * 1.1);
    ctx.lineTo(cx - size * 1.1, cy + size * 0.5);
    ctx.closePath();
    ctx.fill();

    // Direita
    ctx.fillStyle = this.adjustBrightness(color, -45);
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.2);
    ctx.lineTo(cx + size * 1.1, cy - size * 0.4);
    ctx.lineTo(cx + size * 1.1, cy + size * 0.5);
    ctx.lineTo(cx, cy + size * 1.1);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  renderHotbarIconForSlot(slotIdx, blockType) {
    const slot = this.hotbarSlots[slotIdx];
    if (!slot) return;
    const canvas = slot.querySelector('canvas');
    if (!canvas) return;

    const info = ALL_BLOCKS_INFO.find((b) => b.id === blockType);
    if (info) {
      this.drawBlockPreview(canvas, info.color);
    }
  }

  renderAllHotbarIcons() {
    this.hotbarSlots.forEach((slot, idx) => {
      const blockType = this.player.hotbarSlots[idx];
      this.renderHotbarIconForSlot(idx, blockType);
    });
  }

  adjustBrightness(hex, percent) {
    let num = parseInt(hex.replace('#', ''), 16);
    let r = (num >> 16) + percent;
    let g = ((num >> 8) & 0x00ff) + percent;
    let b = (num & 0x0000ff) + percent;
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `rgb(${r},${g},${b})`;
  }

  initCreativeMenu() {
    // Renderiza blocos na grade do Criativo
    this.renderCreativeGrid();

    // Abas de categorias
    this.creativeTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.creativeTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        this.currentCategory = tab.dataset.category;
        this.renderCreativeGrid();
      });
    });

    // Botão de fechar menu criativo
    if (this.closeCreativeBtn) {
      this.closeCreativeBtn.addEventListener('click', () => {
        this.toggleCreativeMenu(false);
      });
    }
  }

  renderCreativeGrid() {
    if (!this.creativeGrid) return;
    this.creativeGrid.innerHTML = '';

    const filtered = this.currentCategory === 'ALL'
      ? ALL_BLOCKS_INFO
      : ALL_BLOCKS_INFO.filter((b) => b.category === this.currentCategory);

    filtered.forEach((block) => {
      const item = document.createElement('div');
      item.className = 'creative-item';
      item.title = `${block.name} (${block.category})`;

      const canvas = document.createElement('canvas');
      canvas.width = 38;
      canvas.height = 38;
      this.drawBlockPreview(canvas, block.color);

      item.appendChild(canvas);

      // Clicar no item equipa no slot atualmente selecionado
      item.addEventListener('click', () => {
        this.player.setSlotBlock(this.player.selectedSlot, block.id);
        this.updateHotbarUI(this.player.selectedSlot);

        // Feedback sonoro e fechamento opcional
        this.toggleCreativeMenu(false);
      });

      this.creativeGrid.appendChild(item);
    });
  }

  toggleCreativeMenu(forceState) {
    const isOpening = forceState !== undefined ? forceState : this.creativeMenu.classList.contains('hidden');

    if (isOpening) {
      document.exitPointerLock();
      this.player.isLocked = false;
      this.creativeMenu.classList.remove('hidden');
      if (this.currentSlotLabel) {
        this.currentSlotLabel.textContent = `Slot ${this.player.selectedSlot + 1}`;
      }
    } else {
      this.creativeMenu.classList.add('hidden');
      this.container.requestPointerLock();
    }
  }

  initUI() {
    this.playBtn.addEventListener('click', () => {
      this.container.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === this.container) {
        this.player.isLocked = true;
        this.overlay.classList.add('hidden');
        this.creativeMenu.classList.add('hidden');
      } else {
        // Se o menu criativo não estiver aberto, mostra o overlay
        if (this.creativeMenu.classList.contains('hidden')) {
          this.player.isLocked = false;
          this.overlay.classList.remove('hidden');
          this.playBtn.textContent = 'CONTINUAR JOGANDO';
        }
      }
    });

    this.hotbarSlots.forEach((slot) => {
      slot.addEventListener('click', () => {
        const slotIdx = parseInt(slot.dataset.slot);
        this.player.selectSlot(slotIdx);
      });
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'F3') {
        e.preventDefault();
        this.showDebug = !this.showDebug;
        this.debugPanel.style.display = this.showDebug ? 'block' : 'none';
      }
    });

    const resetBtn = document.getElementById('reset-world-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.world.noise.init(Math.floor(Math.random() * 999999));
        this.world.generate();
        this.player.position.copy(this.world.spawnPoint);
        this.player.velocity.set(0, 0, 0);
      });
    }
  }

  updateHotbarUI(index) {
    this.hotbarSlots.forEach((slot, i) => {
      slot.classList.toggle('active', i === index);
    });

    const blockType = this.player.hotbarSlots[index];
    const info = ALL_BLOCKS_INFO.find((b) => b.id === blockType);
    if (info && this.blockTooltip) {
      this.blockTooltip.textContent = info.name;
      this.blockTooltip.classList.remove('show');
      void this.blockTooltip.offsetWidth;
      this.blockTooltip.classList.add('show');
    }
    if (this.currentSlotLabel) {
      this.currentSlotLabel.textContent = `Slot ${index + 1}`;
    }
  }

  updateDebug(delta) {
    this.fpsCount++;
    this.fpsTimer += delta;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = Math.round(this.fpsCount / this.fpsTimer);
      this.fpsCount = 0;
      this.fpsTimer = 0;
    }

    if (this.showDebug && this.debugPanel) {
      const p = this.player.position;
      const target = this.player.targetBlock;
      const targetName = target ? (ALL_BLOCKS_INFO.find(b => b.id === target.type)?.name || 'Bloco') : 'Nenhum';

      let facing = 'Norte (Z-)';
      const angle = (this.player.yaw % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      if (angle >= 0.78 && angle < 2.35) facing = 'Oeste (X-)';
      else if (angle >= 2.35 && angle < 3.92) facing = 'Sul (Z+)';
      else if (angle >= 3.92 && angle < 5.49) facing = 'Leste (X+)';

      this.debugPanel.innerHTML = `
        <div class="dbg-line"><strong>MINE-JS 3D [JEDI X]</strong></div>
        <div class="dbg-line">FPS: <span class="dbg-val">${this.currentFps}</span> | Voo: <span class="dbg-val">${this.player.isFlying ? 'SIM' : 'NÃO'}</span></div>
        <div class="dbg-line">Posição: <span class="dbg-val">${p.x.toFixed(1)}, ${p.y.toFixed(1)}, ${p.z.toFixed(1)}</span></div>
        <div class="dbg-line">Olhando: <span class="dbg-val">${facing}</span></div>
        <div class="dbg-line">Mirado: <span class="dbg-val">${targetName}</span></div>
      `;
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);

    this.player.update(delta);
    this.jutsus.update(delta, this.player.position);
    this.environment.update(delta);
    this.particles.update(delta);
    this.updateDebug(delta);

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Game();
});
