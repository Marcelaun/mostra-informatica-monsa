// js/minecraft_systems.js - Full Real Minecraft Gameplay: Crafting, Furnace, Chests, Food/Hunger, Doors, Beds, Weather & Nether
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import {
  BLOCK_AIR, BLOCK_WOOD, BLOCK_PLANKS, BLOCK_STONE, BLOCK_COBBLESTONE,
  BLOCK_SAND, BLOCK_COAL_ORE, BLOCK_GOLD_ORE, BLOCK_DIAMOND_ORE,
  BLOCK_EMERALD_ORE, BLOCK_WHEAT, BLOCK_TNT, BLOCK_TORCH, BLOCK_LANTERN,
  BLOCK_GLOWSTONE, BLOCK_HOUSE_BUILDER, BLOCK_OBSIDIAN, BLOCK_OAK_DOOR,
  BLOCK_BED, BLOCK_CRAFTING_TABLE, BLOCK_FURNACE, BLOCK_CHEST,
  BLOCK_EMERALD_BLOCK
} from './textures.js';

export const CRAFTING_RECIPES = [
  {
    id: 'bread',
    icon: '🍞',
    name: 'Pão Quentinho (x2)',
    desc: 'Comida deliciosa! Aperte [G] para comer e recuperar fome e vida.',
    cost: { wheat: 2 },
    costText: '2 Trigos',
    craft: (mc) => { mc.bag.bread += 2; return '🍞 Você fez 2 Pães! Aperte [G] para comer.'; }
  },
  {
    id: 'golden_apple',
    icon: '🍎',
    name: 'Maçã Dourada Encantada',
    desc: 'Restaura 100% da Vida, Fome e dá Super Velocidade por 10s!',
    cost: { gold: 1, wheat: 1 },
    costText: '1 Ouro + 1 Trigo',
    craft: (mc) => { mc.bag.goldenApple += 1; return '🍎 Maçã Dourada criada! Aperte [G] para comer.'; }
  },
  {
    id: 'torches',
    icon: '🔦',
    name: 'Tochas Realistas (Iluminação)',
    desc: 'Equipa Tocha na mão com luz dinâmica real para iluminar a noite!',
    cost: { wood: 1, coal: 1 },
    costText: '1 Madeira + 1 Carvão',
    craft: (mc) => {
      mc.game.player.setSelectedBlock(BLOCK_TORCH);
      return '🔦 Tochas criadas e equipadas! Segure para iluminar o caminho!';
    }
  },
  {
    id: 'tnt_pack',
    icon: '💣',
    name: 'Dinamite TNT Explosiva',
    desc: 'Seleciona TNT explosiva pronta para colocar e detonar!',
    cost: { sand: 1, coal: 1 },
    costText: '1 Areia + 1 Carvão',
    craft: (mc) => {
      mc.game.player.setSelectedBlock(BLOCK_TNT);
      return '💣 TNT fabricada e equipada! Coloque no chão e dê um soco!';
    }
  },
  {
    id: 'diamond_pick',
    icon: '⛏️',
    name: 'Upgrade Picareta & Espada de Diamante',
    desc: 'Aumenta seu dano de combate (+10) e ganha +80 XP!',
    cost: { diamond: 1, wood: 1 },
    costText: '1 Diamante + 1 Madeira',
    craft: (mc) => {
      mc.game.player.bonusMeleeDamage = (mc.game.player.bonusMeleeDamage || 0) + 10;
      mc.game.player.addXP(80);
      return '⛏️ Ferramentas de Diamante forjadas! (+10 Dano + 80 XP)';
    }
  },
  {
    id: 'instant_house',
    icon: '🏡',
    name: 'Kit Casa Instantânea Completa',
    desc: 'Equipa o bloco mágico que constrói uma casa inteira mobiliada!',
    cost: { wood: 3, stone: 2 },
    costText: '3 Madeiras + 2 Pedras',
    craft: (mc) => {
      mc.game.player.setSelectedBlock(BLOCK_HOUSE_BUILDER);
      return '🏡 Kit Casa Instantânea equipado! Clique com o botão direito no chão!';
    }
  },
  {
    id: 'furnace_smelt_gold',
    icon: '🔥',
    name: 'Fornalha: Assar Bife & Fundir Ouro',
    desc: 'Usa Carvão para assar 2 Bifes Suculentos (+8 Esmeraldas)!',
    cost: { coal: 1 },
    costText: '1 Carvão',
    craft: (mc) => {
      mc.bag.steak += 2;
      mc.game.player.addEmeralds(8);
      return '🥩 2 Bifes Assados na Fornalha + 8 Esmeraldas!';
    }
  },
  {
    id: 'nether_portal',
    icon: '🌌',
    name: 'Portal do Nether (Obsidiana)',
    desc: 'Viaja entre o Mundo Normal e a Dimensão Nether (XP em Dobro)!',
    cost: { stone: 2 },
    costText: '2 Pedras',
    craft: (mc) => {
      const inNether = mc.toggleNether();
      return inNether ? '🌌 PORTAL ABERTO! Bem-vindo ao NETHER (XP x2)!' : '🌍 Você voltou para o Mundo Normal!';
    }
  },
  {
    id: 'diamond_armor',
    icon: '🛡️',
    name: 'Armadura de Diamante Completa (20/20)',
    desc: 'Enche sua Barra de Armadura e reduz 65% de todo dano recebido!',
    cost: { diamond: 1, wood: 1 },
    costText: '1 Diamante + 1 Madeira',
    craft: (mc) => {
      mc.game.mcReal?.equipArmor('Diamante', 20);
      return '🛡️ Armadura de Diamante Completa equipada! (Defesa Máxima!)';
    }
  },
  {
    id: 'enchant_sharpness',
    icon: '✨',
    name: 'Mesa de Encantamento: Afiação & Proteção',
    desc: 'Encanta sua espada (+8 Dano) e armadura (+Proteção e Velocidade)!',
    cost: { gold: 1 },
    costText: '1 Ouro',
    craft: (mc) => {
      mc.game.mcReal?.applyEnchantment('sharpness');
      mc.game.mcReal?.applyEnchantment('protection');
      mc.game.mcReal?.applyEnchantment('swiftness');
      return '✨ ENCANTAMENTO APLICADO! Afiação + Proteção + Velocidade!';
    }
  },
  {
    id: 'fishing_rod',
    icon: '🎣',
    name: 'Vara de Pescar (Pescar no Lago)',
    desc: 'Lança a linha na água para pescar peixes, esmeraldas e diamantes!',
    cost: { wood: 1 },
    costText: '1 Madeira',
    craft: (mc) => {
      mc.closeCrafting();
      setTimeout(() => mc.game.mcReal?.castFishingRod(), 120);
      return '🎣 Vara de Pescar pronta! Olhe para a água!';
    }
  },
  {
    id: 'bonemeal_tree',
    icon: '🌳',
    name: 'Farinha de Osso (Crescer Árvore 3D)',
    desc: 'Faz crescer uma árvore inteira do Minecraft bem na sua frente!',
    cost: { wheat: 1 },
    costText: '1 Trigo',
    craft: (mc) => {
      const p = mc.game.player;
      const d = new THREE.Vector3();
      mc.game.camera.getWorldDirection(d);
      mc.game.mcReal?.growTreeAt(Math.floor(p.position.x + d.x * 4), Math.floor(p.position.y), Math.floor(p.position.z + d.z * 4));
      return '🌳 Árvore 3D plantada e crescida na hora!';
    }
  },
  {
    id: 'wheat_farm',
    icon: '🌾',
    name: 'Criar Fazenda de Trigo Irrigada',
    desc: 'Cria um canteiro 3x3 com água no centro e trigo pronto para colher!',
    cost: { wheat: 1 },
    costText: '1 Trigo',
    craft: (mc) => {
      const p = mc.game.player;
      const d = new THREE.Vector3();
      mc.game.camera.getWorldDirection(d);
      mc.game.mcReal?.plantFarmPlot(Math.floor(p.position.x + d.x * 4), Math.floor(p.position.y), Math.floor(p.position.z + d.z * 4));
      return '🌾 Fazenda de Trigo criada com água no centro!';
    }
  },
  {
    id: 'end_portal',
    icon: '🐉',
    name: 'Portal do THE END (Ender Dragon!)',
    desc: 'Abre a dimensão final e invoca o ENDER DRAGON 3D voando no céu!',
    cost: { stone: 1 },
    costText: '1 Pedra',
    craft: (mc) => {
      mc.closeCrafting();
      const inEnd = mc.game.mcReal?.toggleEndDimension();
      return inEnd ? '🐉 ENDER DRAGON INVOCADO NO THE END!' : '🌍 Você voltou do The End!';
    }
  },
  {
    id: 'save_world',
    icon: '💾',
    name: 'Salvar Meu Mundo & Construções',
    desc: 'Salva todos os blocos construídos, armadura, nível e inventário!',
    cost: {},
    costText: 'Grátis',
    craft: (mc) => {
      mc.game.mcReal?.saveWorld();
      return '💾 Mundo salvo com sucesso no seu computador!';
    }
  }
];

export class MinecraftSystemsManager {
  constructor(game) {
    this.game = game;
    this.isCraftingOpen = false;
    this.hungerTimer = 0;
    this.regenTimer = 0;
    this.openedChests = new Set();
    this.bedSpawn = null;

    // Starting Minecraft Survival/Creative Hybrid Resource Bag so Paulo can test everything immediately!
    this.bag = {
      wood: 8,
      stone: 8,
      coal: 6,
      sand: 6,
      gold: 3,
      diamond: 2,
      wheat: 6,
      bread: 5,
      steak: 3,
      goldenApple: 2
    };

    // Real dynamic warm torch/lantern light held by player!
    this.handLight = new THREE.PointLight(0xffae42, 0, 16, 1.3);
    this.flashlightOn = false;
    this.game.scene.add(this.handLight);

    this.initModalElements();
    this.updateFoodHUD();
  }

  initModalElements() {
    this.craftingModal = document.getElementById('crafting-modal');
    this.craftingGrid = document.getElementById('crafting-recipes-list');
    this.bagSummary = document.getElementById('crafting-bag-summary');
    this.btnCloseCrafting = document.getElementById('btn-close-crafting');
    this.foodBadgeCount = document.getElementById('food-badge-count');
    this.foodBadge = document.getElementById('food-badge');

    this.btnCloseCrafting?.addEventListener('click', () => this.closeCrafting());
    this.foodBadge?.addEventListener('click', () => this.eatFood());
  }

  // Called whenever player mines any block in player.js
  onBlockMined(blockType) {
    switch (blockType) {
      case BLOCK_WOOD:
      case BLOCK_PLANKS:
        this.bag.wood += 2;
        this.game.ui?.showBlockToast(`🪵 +2 Madeiras (Total: ${this.bag.wood})`);
        break;
      case BLOCK_STONE:
      case BLOCK_COBBLESTONE:
        this.bag.stone += 2;
        break;
      case BLOCK_SAND:
        this.bag.sand += 2;
        break;
      case BLOCK_COAL_ORE:
        this.bag.coal += 2;
        this.game.ui?.showBlockToast(`⚫ +2 Carvões (Total: ${this.bag.coal})`);
        break;
      case BLOCK_GOLD_ORE:
        this.bag.gold += 1;
        this.game.ui?.showBlockToast(`🥇 +1 Minério de Ouro (Total: ${this.bag.gold})`);
        break;
      case BLOCK_DIAMOND_ORE:
        this.bag.diamond += 1;
        this.game.ui?.showBlockToast(`💎 +1 Diamante Bruto! (Total: ${this.bag.diamond})`);
        break;
      case BLOCK_WHEAT:
        this.bag.wheat += 2;
        break;
      default:
        break;
    }
  }

  // Right-click interaction with real Minecraft functional blocks!
  // Returns true if interaction was handled (so normal block placement is skipped)
  interactWithBlock(bx, by, bz, blockType) {
    if (blockType === BLOCK_CRAFTING_TABLE) {
      this.openCrafting('🔨 BANCADA DE TRABALHO (CRAFTING)');
      return true;
    }
    if (blockType === BLOCK_FURNACE) {
      this.openCrafting('🔥 FORNALHA & BANCADA DO MINECRAFT');
      return true;
    }
    if (blockType === BLOCK_BED) {
      this.sleepInBed(bx, by, bz);
      return true;
    }
    if (blockType === BLOCK_CHEST) {
      this.openChest(bx, by, bz);
      return true;
    }
    if (blockType === BLOCK_OAK_DOOR) {
      // Open door so player can walk inside house!
      this.game.world.setBlock(bx, by, bz, BLOCK_AIR);
      if (this.game.world.getBlock(bx, by + 1, bz) === BLOCK_OAK_DOOR) {
        this.game.world.setBlock(bx, by + 1, bz, BLOCK_AIR);
      }
      audio.playBlockPlace('wood');
      this.game.ui?.showBlockToast('🚪 Porta aberta! (Coloque outra porta do slot 3 para fechar)');
      return true;
    }
    if (blockType === BLOCK_OBSIDIAN) {
      const inNether = this.toggleNether();
      this.game.ui?.showBlockToast(
        inNether ? '🌌 PORTAL DO NETHER ATIVADO! Céu de Fogo & XP x2!' : '🌍 Você retornou ao Mundo Normal!'
      );
      return true;
    }
    return false;
  }

  sleepInBed(bx, by, bz) {
    this.bedSpawn = new THREE.Vector3(bx + 0.5, by + 1.2, bz + 0.5);
    this.game.sky.timeOfDay = 0.08; // Sunny morning!
    this.game.sky.toggleRain(false);
    const p = this.game.player;
    p.health = p.maxHealth;
    p.hunger = 20;
    this.game.ui?.updateHealthBar();
    this.updateHungerBar();
    if (audio.playTradeSuccess) audio.playTradeSuccess();
    this.game.particles?.spawnBreakParticles(bx, by + 1, bz, BLOCK_EMERALD_BLOCK);
    this.game.ui?.showBlockToast('🛏️ Bom dia! Você dormiu na cama, salvou o spawn e recuperou 100% da vida!');
  }

  openChest(bx, by, bz) {
    const key = `${bx},${by},${bz}`;
    audio.playBlockPlace('wood');
    if (this.openedChests.has(key)) {
      this.bag.bread += 1;
      this.updateFoodHUD();
      this.game.ui?.showBlockToast('📦 Você pegou +1 Pão quentinho do baú!');
      return;
    }
    this.openedChests.add(key);
    this.bag.diamond += 1;
    this.bag.gold += 2;
    this.bag.goldenApple += 1;
    this.bag.bread += 2;
    this.game.player.addEmeralds(10);
    this.updateFoodHUD();
    if (audio.playTradeSuccess) audio.playTradeSuccess();
    this.game.particles?.spawnBreakParticles(bx, by + 1, bz, BLOCK_GLOWSTONE);
    this.game.ui?.showBlockToast('📦 TESOURO NO BAÚ! +10 Esmeraldas, +1 Diamante, +1 Maçã Dourada e +2 Pães!');
  }

  eatFood() {
    const p = this.game.player;
    if (this.bag.goldenApple > 0 && (p.health < p.maxHealth || p.hunger < 20)) {
      this.bag.goldenApple--;
      p.health = p.maxHealth;
      p.hunger = 20;
      p.speedMultiplier = 1.4;
      setTimeout(() => { if (p) p.speedMultiplier = 1.0; }, 10000);
      audio.playTradeSuccess?.();
      this.game.ui?.showBlockToast('🍎 NHAC! Maçã Dourada comida! Vida 100% + Super Velocidade!');
    } else if (this.bag.steak > 0) {
      this.bag.steak--;
      p.hunger = Math.min(20, p.hunger + 8);
      p.health = Math.min(p.maxHealth, p.health + 6);
      audio.playBlockBreak('wood');
      this.game.ui?.showBlockToast('🥩 NHAC! Bife Assado delicioso! (+8 Fome, +6 Vida)');
    } else if (this.bag.bread > 0) {
      this.bag.bread--;
      p.hunger = Math.min(20, p.hunger + 6);
      p.health = Math.min(p.maxHealth, p.health + 4);
      audio.playBlockBreak('wood');
      this.game.ui?.showBlockToast('🍞 NHAC! Pão quentinho! (+6 Fome, +4 Vida)');
    } else {
      this.game.ui?.showBlockToast('🍽️ Sem comida! Aperte [C] para fazer Pão na Bancada de Crafting!');
      return;
    }
    this.game.ui?.updateHealthBar();
    this.updateHungerBar();
    this.updateFoodHUD();
  }

  toggleRain() {
    const raining = this.game.sky.toggleRain();
    this.game.ui?.showBlockToast(raining ? '🌧️ Chuva Realista & Trovões ATIVADOS!' : '☀️ O céu abriu! Tempo ensolarado!');
    return raining;
  }

  toggleNether() {
    const inNether = this.game.sky.toggleNether();
    if (audio.playThunderSound) audio.playThunderSound();
    return inNether;
  }

  toggleFlashlight() {
    this.flashlightOn = !this.flashlightOn;
    audio.playClick();
    this.game.ui?.showBlockToast(this.flashlightOn ? '🔦 Lanterna Portátil LIGADA!' : '🔦 Lanterna Portátil DESLIGADA');
    return this.flashlightOn;
  }

  openCrafting(title = '🔨 BANCADA DE CRAFTING DO MINECRAFT') {
    if (!this.craftingModal) return;
    this.isCraftingOpen = true;
    const h2 = this.craftingModal.querySelector('h2');
    if (h2) h2.textContent = title;
    this.renderCraftingUI();
    this.craftingModal.classList.remove('hidden');
    document.exitPointerLock();
  }

  closeCrafting() {
    if (!this.isCraftingOpen) return;
    this.isCraftingOpen = false;
    this.craftingModal?.classList.add('hidden');
    if (!this.game.ui.isPaused && !this.game.ui.isInventoryOpen && !this.game.ui.isHeroesOpen) {
      this.game.renderer.domElement.requestPointerLock();
    }
  }

  canAfford(cost) {
    for (const [k, v] of Object.entries(cost)) {
      if ((this.bag[k] || 0) < v) return false;
    }
    return true;
  }

  renderCraftingUI() {
    if (this.bagSummary) {
      this.bagSummary.innerHTML =
        `<span>🪵 ${this.bag.wood}</span>` +
        `<span>🪨 ${this.bag.stone}</span>` +
        `<span>⚫ ${this.bag.coal}</span>` +
        `<span>🟨 ${this.bag.sand}</span>` +
        `<span>🥇 ${this.bag.gold}</span>` +
        `<span>💎 ${this.bag.diamond}</span>` +
        `<span>🌾 ${this.bag.wheat}</span>` +
        `<span>🍞 ${this.bag.bread}</span>` +
        `<span>🥩 ${this.bag.steak}</span>` +
        `<span>🍎 ${this.bag.goldenApple}</span>`;
    }
    if (!this.craftingGrid) return;
    this.craftingGrid.innerHTML = '';

    for (const r of CRAFTING_RECIPES) {
      const ok = this.canAfford(r.cost);
      const row = document.createElement('div');
      row.className = 'trade-row';
      row.innerHTML = `
        <div class="trade-row-icon">${r.icon}</div>
        <div class="trade-row-info">
          <div class="trade-row-title">${r.name}</div>
          <div class="trade-row-desc">${r.desc} <br><strong style="color:#ffd54f">Custo: ${r.costText}</strong></div>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'mc-btn primary btn-trade-action';
      btn.textContent = ok ? 'CRIAR' : 'FALTA ITEM';
      btn.disabled = !ok;
      btn.addEventListener('click', () => {
        if (!this.canAfford(r.cost)) return;
        for (const [k, v] of Object.entries(r.cost)) this.bag[k] -= v;
        const msg = r.craft(this);
        audio.playTradeSuccess?.();
        this.game.ui?.showBlockToast(msg);
        this.updateFoodHUD();
        this.renderCraftingUI();
      });
      row.appendChild(btn);
      this.craftingGrid.appendChild(row);
    }
  }

  updateFoodHUD() {
    if (this.foodBadgeCount) {
      const total = this.bag.bread + this.bag.steak + this.bag.goldenApple;
      this.foodBadgeCount.textContent = total;
    }
  }

  updateHungerBar() {
    const bar = document.getElementById('hunger-bar');
    if (!bar) return;
    const h = this.game.player.hunger;
    let html = '';
    for (let i = 0; i < 10; i++) {
      const filled = h >= (i + 1) * 2;
      html += `<span class="hunger" style="opacity:${filled ? 1 : 0.25}">🍗</span>`;
    }
    bar.innerHTML = html;
  }

  update(delta) {
    const p = this.game.player;
    if (!p) return;

    // 1. Realistic Dynamic Handheld Light when holding Torch/Lantern/Glowstone OR Flashlight [I] is ON!
    const sel = p.selectedBlock;
    const isLightItem = (sel === BLOCK_TORCH || sel === BLOCK_LANTERN || sel === BLOCK_GLOWSTONE);
    if (isLightItem || this.flashlightOn) {
      const flicker = (this.flashlightOn ? 2.2 : 1.7) + Math.sin(performance.now() * 0.015) * 0.18;
      this.handLight.intensity = flicker;
      this.handLight.position.set(p.position.x, p.position.y + 1.5, p.position.z);
    } else {
      this.handLight.intensity = 0;
    }

    // 2. Real Minecraft Hunger drain & Natural Health Regeneration (skipped in Creative mode)
    if (this.game.mcReal?.gamemode === 'creative') return;
    this.hungerTimer += delta * (p.isSprinting ? 2.2 : 0.6);
    if (this.hungerTimer >= 18) {
      this.hungerTimer = 0;
      if (p.hunger > 2) {
        p.hunger = Math.max(2, p.hunger - 1);
        this.updateHungerBar();
      }
    }

    if (p.hunger >= 16 && p.health < p.maxHealth) {
      this.regenTimer += delta;
      if (this.regenTimer >= 3.5) {
        this.regenTimer = 0;
        p.health = Math.min(p.maxHealth, p.health + 1);
        this.game.ui?.updateHealthBar();
      }
    }
  }
}
