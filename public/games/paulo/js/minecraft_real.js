// js/minecraft_real.js - Authentic Real Minecraft Mechanics:
// 1) Survival/Creative Gamemode, 2) 3D Dropped Items + Magnetic Pickup,
// 3) Underwater Oxygen Bubbles, 4) Armor & Enchantments, 5) Fishing Rod in Water,
// 6) Tree Growing / Farming, 7) The End Dimension & 3D Flying Ender Dragon Boss,
// 8) Save & Load World Edits + Player Progress!
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import {
  BLOCK_AIR, BLOCK_GRASS, BLOCK_DIRT, BLOCK_WOOD, BLOCK_LEAVES,
  BLOCK_WATER, BLOCK_FARMLAND, BLOCK_WHEAT, BLOCK_EMERALD_BLOCK,
  BLOCK_GLOWSTONE, BLOCK_OBSIDIAN
} from './textures.js';

export class MinecraftRealManager {
  constructor(game) {
    this.game = game;

    // 1. Gamemode: 'survival' or 'creative'
    this.gamemode = 'survival';

    // 2. Dropped 3D spinning block items on the ground
    this.drops = [];
    this.dropGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);

    // 3. Underwater Oxygen (0..20 = 10 bubbles)
    this.oxygen = 20;
    this.drownTimer = 0;

    // 4. Real Minecraft Armor (0..20 = 10 shields) & Enchantments
    this.armor = 6; // Starts with Leather/Chainmail equivalent (3 shields)
    this.armorTier = 'Couro';
    this.enchantments = {
      sharpness: 0,   // +8 melee/weapon damage per level
      protection: 0,  // extra damage reduction
      swiftness: 0    // +12% movement speed per level
    };

    // 5. Fishing Rod state
    this.fishingBobber = null;
    this.fishingLine = null;
    this.fishingTimer = 0;
    this.fishingBite = false;

    // 6. The End & 3D Ender Dragon Boss
    this.isInEnd = false;
    this.dragon = null;
    this.dragonFireballs = [];

    // 7. World block edits tracker for Save/Load
    this.modifiedBlocks = new Map(); // "x,y,z" -> blockType

    this.cacheHUD();
    this.updateGamemodeUI();
    this.updateArmorUI();
    this.updateOxygenUI();

    // Auto-load saved player progress & builds if present!
    this.loadWorld(true);
  }

  cacheHUD() {
    this.gamemodeBadge = document.getElementById('gamemode-badge');
    this.armorBar = document.getElementById('armor-bar');
    this.oxygenBar = document.getElementById('oxygen-bar');
    this.dragonBossBar = document.getElementById('dragon-boss-bar');
    this.dragonHpFill = document.getElementById('dragon-hp-fill');

    this.gamemodeBadge?.addEventListener('click', () => this.toggleGamemode());
  }

  // =========================================================================
  // 1. SURVIVAL / CREATIVE GAMEMODE
  // =========================================================================
  toggleGamemode(forceMode) {
    if (forceMode === 'creative' || forceMode === 'survival') {
      this.gamemode = forceMode;
    } else {
      this.gamemode = this.gamemode === 'survival' ? 'creative' : 'survival';
    }
    const p = this.game.player;
    if (this.gamemode === 'creative' && p) {
      p.health = p.maxHealth;
      p.hunger = 20;
      this.oxygen = 20;
      this.game.ui?.updateHealthBar();
      this.game.mcSystems?.updateHungerBar();
      this.updateOxygenUI();
    }
    this.updateGamemodeUI();
    audio.playClick();
    this.game.ui?.showBlockToast(
      this.gamemode === 'creative'
        ? '✨ MODO CRIATIVO ATIVADO! (Imortal, Sem Fome & Voo Livre!)'
        : '⚔️ MODO SOBREVIVÊNCIA ATIVADO! (Vida, Fome, Armadura & Oxigênio!)'
    );
    return this.gamemode;
  }

  updateGamemodeUI() {
    if (!this.gamemodeBadge) return;
    if (this.gamemode === 'creative') {
      this.gamemodeBadge.textContent = '✨ CRIATIVO';
      this.gamemodeBadge.style.borderColor = '#ffd700';
      this.gamemodeBadge.style.color = '#ffd700';
    } else {
      this.gamemodeBadge.textContent = '⚔️ SOBREVIVÊNCIA';
      this.gamemodeBadge.style.borderColor = '#69f0ae';
      this.gamemodeBadge.style.color = '#69f0ae';
    }
  }

  // Compute real damage after Minecraft Armor & Protection Enchantment
  filterDamage(rawAmount) {
    if (this.gamemode === 'creative') return 0;
    const armorReduction = Math.min(0.65, this.armor * 0.032);
    const enchReduction = Math.min(0.25, this.enchantments.protection * 0.08);
    const finalDmg = Math.max(1, Math.round(rawAmount * (1 - armorReduction - enchReduction)));
    return finalDmg;
  }

  // =========================================================================
  // 2. 3D DROPPED BLOCK ITEMS + MAGNETIC PICKUP
  // =========================================================================
  spawnDrop(bx, by, bz, blockType) {
    if (blockType === BLOCK_AIR || blockType === BLOCK_WATER) return;
    // Cap drops to 24 for silky 60 FPS
    if (this.drops.length >= 24) {
      const oldest = this.drops.shift();
      this.removeDrop(oldest);
    }

    const col = this.game.particles?.getBlockColor(blockType) || 0x88ccff;
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      roughness: 0.4,
      metalness: 0.15,
      emissive: col,
      emissiveIntensity: 0.12
    });
    const mesh = new THREE.Mesh(this.dropGeo, mat);
    mesh.position.set(bx + 0.5, by + 0.45, bz + 0.5);
    this.game.scene.add(mesh);

    this.drops.push({
      mesh,
      blockType,
      baseY: by + 0.35,
      vy: 3.4,
      age: 0,
      life: 25.0
    });
  }

  removeDrop(d) {
    this.game.scene.remove(d.mesh);
    if (d.mesh.material) d.mesh.material.dispose();
  }

  // =========================================================================
  // 3. ARMOR & ENCHANTMENTS UI
  // =========================================================================
  equipArmor(tierName, armorPoints) {
    this.armorTier = tierName;
    this.armor = Math.min(20, Math.max(this.armor, armorPoints));
    this.updateArmorUI();
    audio.playTradeSuccess?.();
  }

  applyEnchantment(type) {
    const p = this.game.player;
    if (this.enchantments[type] === undefined) return false;
    this.enchantments[type]++;
    if (type === 'sharpness') {
      p.bonusMeleeDamage = (p.bonusMeleeDamage || 0) + 8;
    } else if (type === 'swiftness') {
      p.speedMultiplier = Math.min(1.65, 1.0 + this.enchantments.swiftness * 0.12);
    }
    this.updateArmorUI();
    if (audio.playTradeSuccess) audio.playTradeSuccess();
    return true;
  }

  updateArmorUI() {
    if (!this.armorBar) return;
    let html = '';
    for (let i = 0; i < 10; i++) {
      const filled = this.armor >= (i + 1) * 2;
      html += `<span class="armor-icon" style="opacity:${filled ? 1 : 0.2}">🛡️</span>`;
    }
    this.armorBar.innerHTML = html;
  }

  updateOxygenUI() {
    if (!this.oxygenBar) return;
    const show = this.oxygen < 20 || this.game.sky?.isUnderwater;
    this.oxygenBar.style.display = show ? 'flex' : 'none';
    if (!show) return;
    let html = '';
    for (let i = 0; i < 10; i++) {
      const filled = this.oxygen >= (i + 1) * 2;
      html += `<span style="opacity:${filled ? 1 : 0.15}">🫧</span>`;
    }
    this.oxygenBar.innerHTML = html;
  }

  // =========================================================================
  // 4. REALISTIC FISHING ROD (Cast & Reel Fish/Treasures from Water!)
  // =========================================================================
  castFishingRod() {
    // If already fishing, reel in!
    if (this.fishingBobber) {
      const caught = this.fishingBite;
      this.clearFishing();
      if (caught) {
        const roll = Math.random();
        const mc = this.game.mcSystems;
        if (roll < 0.55) {
          if (mc) { mc.bag.steak += 2; mc.updateFoodHUD(); }
          this.game.player.addXP(20);
          audio.playTradeSuccess?.();
          this.game.ui?.showBlockToast('🎣 PESCA PERFEITA! Você pescou 🐟 2 Peixes Assados (+20 XP)!');
        } else if (roll < 0.85) {
          this.game.player.addEmeralds(6);
          this.game.player.addXP(30);
          this.game.ui?.showBlockToast('🎣 TESOURO PESCADO! 💎 +6 Esmeraldas & +30 XP!');
        } else {
          if (mc) { mc.bag.diamond += 1; mc.bag.goldenApple += 1; mc.updateFoodHUD(); }
          this.game.player.addXP(50);
          audio.playTradeSuccess?.();
          this.game.ui?.showBlockToast('🎣 TESOURO RARO! 💎 1 Diamante + 🍎 1 Maçã Dourada!');
        }
      } else {
        audio.playClick();
        this.game.ui?.showBlockToast('🎣 Você puxou a vara cedo demais! Espere a boia afundar!');
      }
      return;
    }

    // Cast bobber forward into water or lake!
    const p = this.game.player;
    const dir = new THREE.Vector3();
    this.game.camera.getWorldDirection(dir);
    let bobPos = null;
    for (let d = 2; d <= 12; d++) {
      const tx = Math.floor(p.position.x + dir.x * d);
      const tz = Math.floor(p.position.z + dir.z * d);
      for (let ty = Math.floor(p.position.y + 2); ty >= Math.floor(p.position.y - 6); ty--) {
        if (this.game.world.getBlock(tx, ty, tz) === BLOCK_WATER) {
          bobPos = new THREE.Vector3(tx + 0.5, ty + 0.95, tz + 0.5);
          break;
        }
      }
      if (bobPos) break;
    }

    if (!bobPos) {
      this.game.ui?.showBlockToast('🎣 Olhe para um lago ou rio (ex: Oásis da Vila do Deserto) para pescar!');
      return;
    }

    const bobGeo = new THREE.SphereGeometry(0.15, 8, 8);
    const bobMat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
    this.fishingBobber = new THREE.Mesh(bobGeo, bobMat);
    this.fishingBobber.position.copy(bobPos);
    this.game.scene.add(this.fishingBobber);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      p.position.clone().add(new THREE.Vector3(0, 1.3, 0)),
      bobPos
    ]);
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff });
    this.fishingLine = new THREE.Line(lineGeo, lineMat);
    this.game.scene.add(this.fishingLine);

    this.fishingTimer = 2.2 + Math.random() * 2.5;
    this.fishingBite = false;
    audio.playJump();
    this.game.ui?.showBlockToast('🎣 Linha lançada na água! Aguarde o peixe morder e digite /pescar ou clique para puxar!');
  }

  clearFishing() {
    if (this.fishingBobber) {
      this.game.scene.remove(this.fishingBobber);
      this.fishingBobber.geometry.dispose();
      this.fishingBobber.material.dispose();
      this.fishingBobber = null;
    }
    if (this.fishingLine) {
      this.game.scene.remove(this.fishingLine);
      this.fishingLine.geometry.dispose();
      this.fishingLine.material.dispose();
      this.fishingLine = null;
    }
    this.fishingBite = false;
  }

  // =========================================================================
  // 5. INSTANT TREE GROWTH & FARMING (Bone Meal!)
  // =========================================================================
  growTreeAt(x, y, z) {
    const w = this.game.world;
    const trunkH = 4 + Math.floor(Math.random() * 2);
    for (let ty = 0; ty < trunkH; ty++) {
      this.setTrackedBlock(x, y + ty, z, BLOCK_WOOD);
    }
    for (let ly = trunkH - 1; ly <= trunkH + 1; ly++) {
      const r = ly === trunkH + 1 ? 1 : 2;
      for (let ox = -r; ox <= r; ox++) {
        for (let oz = -r; oz <= r; oz++) {
          if (Math.abs(ox) === r && Math.abs(oz) === r && ly === trunkH + 1) continue;
          if (w.getBlock(x + ox, y + ly, z + oz) === BLOCK_AIR) {
            this.setTrackedBlock(x + ox, y + ly, z + oz, BLOCK_LEAVES);
          }
        }
      }
    }
    this.game.particles?.spawnBreakParticles(x, y + 2, z, BLOCK_EMERALD_BLOCK);
    audio.playTradeSuccess?.();
    this.game.ui?.showBlockToast('🌳 Árvore Real do Minecraft cresceu com Farinha de Osso!');
  }

  plantFarmPlot(x, y, z) {
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        if (ox === 0 && oz === 0) {
          this.setTrackedBlock(x, y - 1, z, BLOCK_WATER);
        } else {
          this.setTrackedBlock(x + ox, y - 1, z + oz, BLOCK_FARMLAND);
          this.setTrackedBlock(x + ox, y, z + oz, BLOCK_WHEAT);
        }
      }
    }
    audio.playTradeSuccess?.();
    this.game.ui?.showBlockToast('🌾 Plantação de Trigo Irrigada criada!');
  }

  // =========================================================================
  // 6. THE END DIMENSION & 3D FLYING ENDER DRAGON BOSS!
  // =========================================================================
  toggleEndDimension() {
    this.isInEnd = !this.isInEnd;
    if (this.isInEnd) {
      this.game.sky.isNether = false;
      this.spawnEnderDragon();
      if (audio.playThunderSound) audio.playThunderSound();
      this.game.ui?.showBlockToast('🐉 PORTAL DO END ABERTO! DERROTE O ENDER DRAGON VOANDO NO CÉU!');
    } else {
      this.despawnEnderDragon();
      this.game.ui?.showBlockToast('🌍 Você retornou do END para o Mundo Normal!');
    }
    return this.isInEnd;
  }

  spawnEnderDragon() {
    this.despawnEnderDragon();
    const group = new THREE.Group();
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x15121d, roughness: 0.6 });
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x4a148c, emissive: 0x6a1b9a, emissiveIntensity: 0.5 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff00ff });

    // Body
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 4.6), darkMat);
    group.add(body);
    // Neck + Head + Glowing Purple Eyes
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.3, 1.8), darkMat);
    head.position.set(0, 0.3, 3.1);
    group.add(head);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.15), eyeMat);
    eyeL.position.set(-0.42, 0.55, 4.02);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.42;
    group.add(eyeL, eyeR);

    // Tail
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 3.8), spineMat);
    tail.position.set(0, 0.1, -3.9);
    group.add(tail);

    // Flapping Wings
    const wingGeo = new THREE.BoxGeometry(4.6, 0.18, 2.5);
    const leftWing = new THREE.Group();
    leftWing.position.set(-1.1, 0.4, 0.2);
    const lwMesh = new THREE.Mesh(wingGeo, darkMat);
    lwMesh.position.set(-2.3, 0, 0);
    leftWing.add(lwMesh);

    const rightWing = new THREE.Group();
    rightWing.position.set(1.1, 0.4, 0.2);
    const rwMesh = new THREE.Mesh(wingGeo, darkMat);
    rwMesh.position.set(2.3, 0, 0);
    rightWing.add(rwMesh);

    group.add(leftWing, rightWing);
    this.game.scene.add(group);

    this.dragon = {
      group,
      leftWing,
      rightWing,
      hp: 250,
      maxHp: 250,
      angle: 0,
      fireCd: 3.2,
      center: this.game.player.position.clone()
    };

    if (this.dragonBossBar) this.dragonBossBar.classList.remove('hidden');
    this.updateDragonBar();
  }

  despawnEnderDragon() {
    if (this.dragon) {
      this.game.scene.remove(this.dragon.group);
      this.dragon = null;
    }
    for (const fb of this.dragonFireballs) {
      this.game.scene.remove(fb.mesh);
      fb.mesh.geometry.dispose();
      fb.mesh.material.dispose();
    }
    this.dragonFireballs = [];
    if (this.dragonBossBar) this.dragonBossBar.classList.add('hidden');
  }

  damageDragon(dmg) {
    if (!this.dragon) return false;
    this.dragon.hp = Math.max(0, this.dragon.hp - dmg);
    this.updateDragonBar();
    audio.playBlockBreak('stone');
    const pos = this.dragon.group.position;
    this.game.particles?.spawnBreakParticles(Math.floor(pos.x), Math.floor(pos.y), Math.floor(pos.z), BLOCK_OBSIDIAN);

    if (this.dragon.hp <= 0) {
      // ENDER DRAGON DEFEATED -> YOU BEAT THE GAME! (Classic Minecraft Victory Screen!)
      this.game.particles?.spawnExplosionEffect(pos.x, pos.y, pos.z, 5.0);
      if (audio.playCrowdCheer) audio.playCrowdCheer();
      this.game.player.addXP(500);
      this.game.player.addEmeralds(50);
      if (this.game.mcSystems) {
        this.game.mcSystems.bag.diamond += 5;
        this.game.mcSystems.bag.goldenApple += 3;
        this.game.mcSystems.updateFoodHUD();
      }
      this.game.ui?.showBlockToast('🏆🐉 VOCÊ ZEROU O JOGO! ENDER DRAGON DERROTADO! +500 XP & +50 Esmeraldas!');
      this.despawnEnderDragon();
      this.isInEnd = false;
      this.showVictoryScreen();
    }
    return true;
  }

  showVictoryScreen() {
    if (document.pointerLockElement) document.exitPointerLock();
    let modal = document.getElementById('victory-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'victory-modal';
      modal.style.cssText =
        'position:fixed;inset:0;z-index:10005;display:flex;align-items:center;justify-content:center;' +
        'background:radial-gradient(circle,rgba(35,10,65,0.92),rgba(5,5,18,0.96));backdrop-filter:blur(8px);' +
        'font-family:Outfit,sans-serif;color:#fff;text-align:center;';
      document.body.appendChild(modal);
    }
    const p = this.game.player;
    modal.innerHTML = `
      <div style="background:linear-gradient(160deg,#1a1038,#0c1528);border:4px solid #ffd700;border-radius:20px;padding:30px;max-width:560px;width:92vw;box-shadow:0 0 60px rgba(255,215,0,0.45);">
        <div style="font-size:58px;margin-bottom:8px;">🏆🐉👑</div>
        <h1 style="font-family:'Press Start 2P',monospace;font-size:20px;color:#ffd700;line-height:1.5;margin:0 0 12px;">VOCÊ VENCEU O JOGO!</h1>
        <p style="font-size:16px;color:#a7ffeb;margin:0 0 16px;line-height:1.5;">
          Parabéns, <strong>Paulo</strong>! Você derrotou o temível <strong>ENDER DRAGON</strong> na Dimensão The End e zerou o <strong>Minicraft 3D Realista</strong>!
        </p>
        <div style="background:rgba(0,0,0,0.45);border:1px solid #ffd700;border-radius:12px;padding:12px;margin-bottom:20px;font-size:14px;color:#fff59d;">
          ⭐ Nível Atual: <strong>${p.level} (${p.rankTitle})</strong><br>
          💎 Esmeraldas: <strong>${p.emeralds}</strong> • 🏆 Recompensa: <strong>+500 XP, +50 Esmeraldas, 5 Diamantes & 3 Maçãs Douradas!</strong>
        </div>
        <button id="btn-victory-continue" style="background:linear-gradient(135deg,#00e676,#00c853);color:#000;border:none;padding:14px 26px;border-radius:12px;font-weight:900;font-size:15px;cursor:pointer;box-shadow:0 4px 18px rgba(0,230,118,0.4);">
          🌍 CONTINUAR EXPLORANDO MEU MUNDO!
        </button>
      </div>
    `;
    modal.style.display = 'flex';
    modal.querySelector('#btn-victory-continue').addEventListener('click', () => {
      modal.style.display = 'none';
      this.game.renderer.domElement.requestPointerLock();
    });
  }

  updateDragonBar() {
    if (!this.dragonHpFill || !this.dragon) return;
    const pct = Math.max(0, (this.dragon.hp / this.dragon.maxHp) * 100);
    this.dragonHpFill.style.width = `${pct}%`;
  }

  // =========================================================================
  // 7. SAVE & LOAD WORLD BUILDS + PROGRESS (localStorage!)
  // =========================================================================
  setTrackedBlock(x, y, z, blockType) {
    this.game.world.setBlock(x, y, z, blockType);
    this.recordBlockChange(x, y, z, blockType);
  }

  recordBlockChange(x, y, z, blockType) {
    this.modifiedBlocks.set(`${x},${y},${z}`, blockType);
  }

  saveWorld() {
    try {
      const p = this.game.player;
      const mc = this.game.mcSystems;
      const blocksArr = [];
      for (const [key, type] of this.modifiedBlocks.entries()) {
        blocksArr.push([key, type]);
      }
      const data = {
        gamemode: this.gamemode,
        armor: this.armor,
        armorTier: this.armorTier,
        enchantments: this.enchantments,
        emeralds: p.emeralds,
        level: p.level,
        xp: p.xp,
        hero: p.currentHeroId,
        bag: mc?.bag || null,
        bedSpawn: mc?.bedSpawn ? [mc.bedSpawn.x, mc.bedSpawn.y, mc.bedSpawn.z] : null,
        blocks: blocksArr.slice(-2500) // Up to 2,500 custom placed/broken blocks!
      };
      localStorage.setItem('paulo_minicraft_save_v1', JSON.stringify(data));
      audio.playTradeSuccess?.();
      this.game.ui?.showBlockToast(`💾 MUNDO SALVO! (${data.blocks.length} blocos + inventário + nível guardados!)`);
      return true;
    } catch (err) {
      console.warn('Save error:', err);
      return false;
    }
  }

  loadWorld(silent = false) {
    try {
      const raw = localStorage.getItem('paulo_minicraft_save_v1');
      if (!raw) return false;
      const data = JSON.parse(raw);
      const p = this.game.player;
      const mc = this.game.mcSystems;

      if (data.gamemode) this.gamemode = data.gamemode;
      if (typeof data.armor === 'number') this.armor = data.armor;
      if (data.armorTier) this.armorTier = data.armorTier;
      if (data.enchantments) this.enchantments = { ...this.enchantments, ...data.enchantments };
      if (typeof data.emeralds === 'number') p.emeralds = data.emeralds;
      if (typeof data.level === 'number') p.level = data.level;
      if (typeof data.xp === 'number') p.xp = data.xp;
      if (data.bag && mc) mc.bag = { ...mc.bag, ...data.bag };
      if (data.bedSpawn && mc) mc.bedSpawn = new THREE.Vector3(...data.bedSpawn);

      if (Array.isArray(data.blocks) && data.blocks.length > 0) {
        for (const [key, type] of data.blocks) {
          const [x, y, z] = key.split(',').map(Number);
          this.game.world.setBlockDirect(x, y, z, type);
          this.modifiedBlocks.set(key, type);
        }
        // Rebuild chunks once after loading
        for (const chunk of this.game.world.chunks.values()) {
          if (chunk.needsRebuild) chunk.buildMesh(this.game.textureManager);
        }
      }

      this.updateGamemodeUI();
      this.updateArmorUI();
      mc?.updateFoodHUD();
      this.game.ui?.updateEmeraldUI();
      this.game.ui?.updateLevelUI();
      if (!silent) {
        this.game.ui?.showBlockToast('📂 Mundo salvo carregado com sucesso!');
      }
      return true;
    } catch (err) {
      console.warn('Load error:', err);
      return false;
    }
  }

  // =========================================================================
  // FRAME UPDATE LOOP
  // =========================================================================
  update(delta) {
    const p = this.game.player;
    if (!p) return;

    // 1. Update 3D Dropped Items (Spin, bob, gravity & magnetic pickup!)
    const pCenter = p.position.clone().add(new THREE.Vector3(0, 0.9, 0));
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.age += delta;
      d.life -= delta;
      if (d.life <= 0) {
        this.removeDrop(d);
        this.drops.splice(i, 1);
        continue;
      }

      d.mesh.rotation.y += delta * 2.8;
      if (d.mesh.position.y > d.baseY || d.vy > 0) {
        d.vy -= 14 * delta;
        d.mesh.position.y += d.vy * delta;
        if (d.mesh.position.y < d.baseY) {
          d.mesh.position.y = d.baseY;
          d.vy = 0;
        }
      } else {
        d.mesh.position.y = d.baseY + Math.sin(d.age * 4) * 0.08;
      }

      // Magnetic pickup when player walks close!
      const dist = d.mesh.position.distanceTo(pCenter);
      if (dist < 2.6 && d.age > 0.25) {
        d.mesh.position.lerp(pCenter, Math.min(1, delta * 12));
        if (dist < 0.85) {
          audio.playClick();
          this.removeDrop(d);
          this.drops.splice(i, 1);
        }
      }
    }

    // 2. Underwater Oxygen Bubbles System!
    if (this.game.sky?.isUnderwater && this.gamemode === 'survival') {
      this.oxygen = Math.max(0, this.oxygen - delta * 2.2);
      this.updateOxygenUI();
      if (this.oxygen <= 0) {
        this.drownTimer += delta;
        if (this.drownTimer >= 1.2) {
          this.drownTimer = 0;
          p.takeDamage(2);
          this.game.ui?.showBlockToast('🫧 SEM AR! Suba à superfície com [ESPAÇO]!');
        }
      }
    } else if (this.oxygen < 20) {
      this.oxygen = Math.min(20, this.oxygen + delta * 10);
      this.drownTimer = 0;
      this.updateOxygenUI();
    }

    // 3. Fishing Bobber animation & bite alert!
    if (this.fishingBobber) {
      this.fishingTimer -= delta;
      if (this.fishingTimer <= 0 && !this.fishingBite) {
        this.fishingBite = true;
        this.fishingBobber.material.color.setHex(0x00e676);
        audio.playTradeSuccess?.();
        this.game.ui?.showBlockToast('🐟 PEIXE MORDEU A ISCA! Digite /pescar ou use a vara AGORA!');
      }
      this.fishingBobber.position.y += Math.sin(performance.now() * (this.fishingBite ? 0.03 : 0.008)) * 0.006;

      if (this.fishingLine) {
        const pos = this.fishingLine.geometry.attributes.position;
        pos.setXYZ(0, p.position.x, p.position.y + 1.3, p.position.z);
        pos.setXYZ(1, this.fishingBobber.position.x, this.fishingBobber.position.y, this.fishingBobber.position.z);
        pos.needsUpdate = true;
      }
    }

    // 4. The End Purple Void Atmosphere & 3D Flying Ender Dragon!
    if (this.isInEnd && this.game.sky) {
      this.game.sky.skyMat.uniforms.uZenithColor.value.setHex(0x0b0218);
      this.game.sky.skyMat.uniforms.uHorizonColor.value.setHex(0x2c0b47);
      this.game.sky.skyMat.uniforms.uSunStrength.value = 0.0;
      this.game.sky.fog.color.setHex(0x1f0836);
      this.game.sky.fog.near = 25;
      this.game.sky.fog.far = 115;
    }

    if (this.dragon) {
      const dr = this.dragon;
      dr.angle += delta * 0.55;
      const radius = 20;
      const dx = dr.center.x + Math.cos(dr.angle) * radius;
      const dz = dr.center.z + Math.sin(dr.angle) * radius;
      const dy = 31 + Math.sin(dr.angle * 2.5) * 3.5;
      dr.group.position.set(dx, dy, dz);
      dr.group.rotation.y = -dr.angle;

      // Flapping wings animation
      const flap = Math.sin(performance.now() * 0.008) * 0.55;
      dr.leftWing.rotation.z = flap;
      dr.rightWing.rotation.z = -flap;

      // Shoot purple Ender Fireball at player!
      dr.fireCd -= delta;
      if (dr.fireCd <= 0 && dr.group.position.distanceTo(p.position) < 42) {
        dr.fireCd = 3.8;
        const start = dr.group.position.clone();
        const dir = p.position.clone().add(new THREE.Vector3(0, 1, 0)).sub(start).normalize();
        const fbMesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.42, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xd500f9 })
        );
        fbMesh.position.copy(start);
        this.game.scene.add(fbMesh);
        this.dragonFireballs.push({ mesh: fbMesh, dir, life: 4.5 });
      }
    }

    for (let i = this.dragonFireballs.length - 1; i >= 0; i--) {
      const fb = this.dragonFireballs[i];
      fb.life -= delta;
      fb.mesh.position.addScaledVector(fb.dir, 18 * delta);
      const hitPlayer = fb.mesh.position.distanceTo(pCenter) < 1.6;
      if (hitPlayer) {
        p.takeDamage(4);
        this.game.particles?.spawnBreakParticles(Math.floor(p.position.x), Math.floor(p.position.y + 1), Math.floor(p.position.z), BLOCK_OBSIDIAN);
      }
      if (hitPlayer || fb.life <= 0) {
        this.game.scene.remove(fb.mesh);
        fb.mesh.geometry.dispose();
        fb.mesh.material.dispose();
        this.dragonFireballs.splice(i, 1);
      }
    }
  }
}
