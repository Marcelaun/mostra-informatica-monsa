// js/player.js - First Person & Third Person Controls, Marvel Hero Skins & Powers
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import {
  BLOCK_AIR, BLOCK_DEFS, BLOCK_WOOD, BLOCK_PLANKS, BLOCK_STONE_BRICK,
  BLOCK_OAK_DOOR, BLOCK_ROOF_TILE, BLOCK_WINDOW, BLOCK_CHEST,
  BLOCK_BED, BLOCK_TORCH, BLOCK_RED_WOOL, BLOCK_HOUSE_BUILDER,
  BLOCK_CRAFTING_TABLE, BLOCK_FURNACE, BLOCK_BOOKSHELF, BLOCK_LANTERN,
  BLOCK_EMERALD_BLOCK
} from './textures.js';
import { VoxelCharacter } from './character_model.js';

export class Player {
  constructor(camera, domElement, world, physics, particleSystem, textureManager, skinManager, powerManager) {
    this.camera = camera;
    this.domElement = domElement;
    this.world = world;
    this.physics = physics;
    this.particles = particleSystem;
    this.textureManager = textureManager;
    this.skinManager = skinManager;
    this.powerManager = powerManager;

    // Dimensions
    this.width = 0.6;
    this.halfW = 0.3;
    this.height = 1.8;
    this.eyeHeight = 1.62;

    // Movement state
    this.position = new THREE.Vector3(0, 25, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.onGround = false;
    this.isFlying = false;
    this.isSprinting = false;
    this.isSneaking = false;

    // Gameplay stats & Leveling System
    this.health = 20;
    this.maxHealth = 20;
    this.hunger = 20;
    this.fallDistance = 0;

    // MCU Levels & XP
    this.level = 1;
    this.xp = 0;
    this.xpToNext = 100;
    this.rankTitle = 'Recruta dos Vingadores';

    // Minecraft Village Economy & Stats
    this.emeralds = 15;
    this.wheatCount = 0;
    this.bonusMeleeDamage = 0;
    this.speedMultiplier = 1.0;

    // Camera angles
    this.yaw = 0;
    this.pitch = 0;
    this.mouseSensitivity = 0.0022;

    // View mode: 0 = 1st person, 1 = 3rd person back, 2 = 3rd person front
    this.viewMode = 0;

    // Current Marvel Hero
    this.currentHeroId = 'ironman';

    // Input state
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false,
      sneak: false,
      zoom: false,
      turnLeft: false,
      turnRight: false,
      lookUp: false,
      lookDown: false
    };
    this.houseTeleportIndex = 0;
    this.villageTeleportIndex = 0;

    // Selected block
    this.selectedBlock = 1; // Default to Grass block

    // Raycast target block
    this.targetedBlock = null;

    // Mouse repeat placement for house building
    this.isMouseDown = { left: false, right: false };
    this.buildRepeatTimer = 0;
    this.mineRepeatTimer = 0;

    // Setup Components
    this.initHighlightBox();
    this.initFirstPersonHand();
    this.init3DCharacterModel();
    this.bindEvents();

    this.stepTimer = 0;
    this.bobTimer = 0;
    this.swingAnimation = 0;
    this.screenShake = 0;
  }

  initHighlightBox() {
    const geo = new THREE.BoxGeometry(1.005, 1.005, 1.005);
    const edges = new THREE.EdgesGeometry(geo);
    this.highlightBox = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 })
    );
    this.highlightBox.visible = false;
    this.world.scene.add(this.highlightBox);
  }

  // 3D Animated Hand & Held Block in bottom-right corner
  initFirstPersonHand() {
    this.handHolder = new THREE.Group();
    this.camera.add(this.handHolder);

    // Hero Forearm in first person
    const armGeo = new THREE.BoxGeometry(0.18, 0.42, 0.18);
    this.fpArmMat = new THREE.MeshLambertMaterial({
      map: this.skinManager.textures[this.currentHeroId]?.arm
    });
    this.fpArmMesh = new THREE.Mesh(armGeo, this.fpArmMat);
    this.fpArmMesh.position.set(0.12, -0.22, 0.1);
    this.fpArmMesh.rotation.set(-0.3, 0.2, -0.1);
    this.handHolder.add(this.fpArmMesh);

    // Held Block Mesh
    const blockGeo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
    const mat = new THREE.MeshLambertMaterial({
      map: this.textureManager.texture,
      side: THREE.FrontSide
    });

    this.heldBlockMesh = new THREE.Mesh(blockGeo, mat);
    this.heldBlockMesh.position.set(0, 0.1, -0.05);
    this.handHolder.add(this.heldBlockMesh);

    this.handHolder.position.set(0.32, -0.28, -0.55);
    this.handHolder.rotation.set(0.15, -0.35, 0.1);
    this.updateHeldBlockGeometry();
  }

  // 3D Humanoid Marvel Character for 3rd Person View
  init3DCharacterModel() {
    this.characterModel = new VoxelCharacter(this.currentHeroId, this.skinManager);
    this.characterModel.group.visible = false;
    this.world.scene.add(this.characterModel.group);
  }

  setHero(heroId) {
    this.currentHeroId = heroId;
    this.characterModel.applySkin(heroId);

    // Update 1st person arm texture
    const tex = this.skinManager.textures[heroId];
    if (tex && this.fpArmMesh) {
      this.fpArmMesh.material = new THREE.MeshLambertMaterial({ map: tex.arm });
    }

    // Play transform pop sound
    audio.playBlockPlace('wood');
  }

  // Update UV coordinates of held block to match selected block
  updateHeldBlockGeometry() {
    const blockType = this.selectedBlock;
    const def = BLOCK_DEFS[blockType];
    if (!def) return;

    const geo = new THREE.BoxGeometry(0.26, 0.26, 0.26);
    const uvAttr = geo.attributes.uv;

    const faceNames = ['east', 'west', 'top', 'bottom', 'north', 'south'];
    for (let f = 0; f < 6; f++) {
      const tileName = this.textureManager.getTileForFace(blockType, faceNames[f]);
      const [u0, v0, u1, v1] = this.textureManager.getUVs(tileName);
      const offset = f * 4;
      uvAttr.setXY(offset + 0, u0, v1);
      uvAttr.setXY(offset + 1, u1, v1);
      uvAttr.setXY(offset + 2, u0, v0);
      uvAttr.setXY(offset + 3, u1, v0);
    }
    uvAttr.needsUpdate = true;

    this.heldBlockMesh.geometry.dispose();
    this.heldBlockMesh.geometry = geo;
  }

  bindEvents() {
    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement !== this.domElement) return;

      this.yaw -= e.movementX * this.mouseSensitivity;
      this.pitch -= e.movementY * this.mouseSensitivity;

      const maxPitch = Math.PI / 2 - 0.02;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    });

    window.addEventListener('keydown', (e) => {
      this.onKeyDown(e);
    });

    window.addEventListener('keyup', (e) => {
      this.onKeyUp(e);
    });

    this.domElement.addEventListener('mousedown', (e) => {
      if (document.pointerLockElement !== this.domElement) {
        this.domElement.requestPointerLock();
        return;
      }

      if (e.button === 0) {
        this.isMouseDown.left = true;
        this.mineRepeatTimer = 0;
        this.mineBlock();
      } else if (e.button === 2) {
        this.isMouseDown.right = true;
        this.buildRepeatTimer = 0;
        this.placeBlock();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.isMouseDown.left = false;
      if (e.button === 2) this.isMouseDown.right = false;
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  onKeyDown(e) {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
    if (e.repeat && !['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyZ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) return;

    switch (e.code) {
      case 'KeyW': this.keys.forward = true; break;
      case 'KeyS': this.keys.backward = true; break;
      case 'KeyA': this.keys.left = true; break;
      case 'KeyD': this.keys.right = true; break;
      case 'Space': this.keys.jump = true; break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.keys.sneak = true;
        this.isSprinting = true;
        break;
      case 'ArrowLeft': this.keys.turnLeft = true; break;
      case 'ArrowRight': this.keys.turnRight = true; break;
      case 'ArrowUp': this.keys.lookUp = true; break;
      case 'ArrowDown': this.keys.lookDown = true; break;

      case 'KeyB': {
        // B: Construir Casa Instantânea na sua frente!
        const dir = new THREE.Vector3();
        this.camera.getWorldDirection(dir);
        const hx = Math.floor(this.position.x + dir.x * 7);
        const hz = Math.floor(this.position.z + dir.z * 7);
        const hy = Math.max(18, Math.floor(this.position.y));
        this.buildInstantHouse(hx, hy, hz);
        break;
      }
      case 'KeyC':
        // C: Bancada de Crafting & Fornalha
        if (this.game?.mcSystems?.isCraftingOpen) this.game.mcSystems.closeCrafting();
        else this.game?.mcSystems?.openCrafting();
        break;
      case 'KeyF':
        // F: Ligar/Desligar Modo Voo
        this.isFlying = !this.isFlying;
        this.velocity.y = 0;
        this.game?.ui?.showBlockToast(this.isFlying ? '🕊️ Modo Voo LIGADO!' : '🥾 Modo Voo DESLIGADO');
        break;
      case 'KeyG':
        // G: Comer Comida (Pão, Bife, Maçã Dourada)
        this.game?.mcSystems?.eatFood();
        break;
      case 'KeyH': {
        // H: Teletransportar para a Casa de cada personagem!
        const houses = this.world.houses || [];
        if (houses.length > 0) {
          const h = houses[this.houseTeleportIndex % houses.length];
          this.houseTeleportIndex = (this.houseTeleportIndex + 1) % houses.length;
          this.position.copy(h.doorPos);
          this.velocity.set(0, 0, 0);
          audio.playTradeSuccess?.();
          this.game?.ui?.showBlockToast(`🏡 Visitando ${h.ownerName} (${h.villageName})! [H] Próxima Casa`);
        }
        break;
      }
      case 'KeyI':
        // I: Lanterna Portátil Realista
        this.game?.mcSystems?.toggleFlashlight();
        break;
      case 'KeyJ':
        // J: Super Pulo / Impulso Aéreo!
        this.velocity.y = 14.0;
        this.onGround = false;
        audio.playJump();
        this.particles.spawnBreakParticles(Math.floor(this.position.x), Math.floor(this.position.y), Math.floor(this.position.z), 11);
        this.game?.ui?.showBlockToast('🚀 SUPER PULO ATIVADO!');
        break;
      case 'KeyK': {
        // K: Lançar TNT Acesa!
        const camDir = new THREE.Vector3();
        this.camera.getWorldDirection(camDir);
        const spX = this.position.x + camDir.x * 2.8;
        const spY = this.position.y + 1.0;
        const spZ = this.position.z + camDir.z * 2.8;
        this.game?.tntManager?.spawnPrimedTNT(spX, spY, spZ, 2.8);
        this.game?.ui?.showBlockToast('💣 TNT LANÇADA! CORRA DA EXPLOSÃO!');
        break;
      }
      case 'KeyL': {
        // L: Alternar Horário (Manhã -> Meio-Dia -> Pôr do Sol -> Noite)
        if (this.game?.sky) {
          const slots = [
            { t: 0.08, label: '🌅 Manhã Ensolarada' },
            { t: 0.24, label: '☀️ Meio-Dia Brilhante' },
            { t: 0.48, label: '🌇 Pôr do Sol Dourado' },
            { t: 0.76, label: '🌙 Noite Estrelada com Vagalumes' }
          ];
          this.timeSlotIdx = ((this.timeSlotIdx || 0) + 1) % slots.length;
          this.game.sky.timeOfDay = slots[this.timeSlotIdx].t;
          audio.playClick();
          this.game.ui?.showBlockToast(`🕒 Horário: ${slots[this.timeSlotIdx].label}`);
        }
        break;
      }
      case 'KeyN': {
        // N: Portal da Dimensão NETHER!
        const inNether = this.game?.mcSystems?.toggleNether();
        this.game?.ui?.showBlockToast(inNether ? '🌌 DIMENSÃO NETHER ATIVADA! (XP em Dobro!)' : '🌍 Você voltou para o Mundo Normal!');
        break;
      }
      case 'KeyO': {
        // O: Ligar / Desligar Música Ambiente
        const active = audio.toggleMusic?.();
        this.game?.ui?.showBlockToast(active ? '🎵 Música Ambiente TOCANDO!' : '🔇 Música Ambiente PAUSADA');
        break;
      }
      case 'KeyP':
        // P: Chuva Realista & Tempestade!
        this.game?.mcSystems?.toggleRain();
        break;
      case 'KeyQ':
        // Q: Trocar Arma (Espada -> Arco -> Blaster -> Lança-Míssil)
        this.game?.weaponsManager?.cycleWeapon();
        break;
      case 'KeyR':
        // R: Usar Superpoder Especial!
        this.powerManager?.triggerPower();
        break;
      case 'KeyU':
        // U: Virar o Paulo (11 anos, Cabelos Cacheados) na hora!
        this.setHero('paulo');
        this.game?.ui?.updateHeroBadge();
        audio.playJump();
        this.game?.ui?.showBlockToast('👦 PAULO ATIVADO! (11 Anos • Cabelos Cacheados)');
        break;
      case 'KeyV':
      case 'F5':
        // V: Alternar Câmera (1ª Pessoa -> 3ª Atrás -> 3ª Frente)
        e.preventDefault();
        this.viewMode = (this.viewMode + 1) % 3;
        break;
      case 'KeyX':
        // X: Chamar Amigos & Multidão de Fãs!
        this.game?.npcManager?.spawnCrowdWave(this.position, 8);
        audio.playCrowdCheer?.();
        this.game?.ui?.showBlockToast('👥 AMIGOS E FÃS CHEGARAM PARA COMEMORAR COM VOCÊ!');
        break;
      case 'KeyZ':
        // Z: Segure para Zoom Binóculo Realista (estilo OptiFine!)
        this.keys.zoom = true;
        break;
      case 'Digit0':
        // 0: Bônus Esmeraldas + Cura Total!
        this.addEmeralds(10);
        this.health = this.maxHealth;
        this.hunger = 20;
        this.game?.ui?.updateHealthBar();
        this.game?.mcSystems?.updateHungerBar();
        audio.playTradeSuccess?.();
        this.game?.ui?.showBlockToast('💎 BÔNUS! +10 Esmeraldas & Vida/Fome 100%!');
        break;
      case 'Tab': {
        // TAB: Viajar entre todas as 5 Vilas + Nova York!
        e.preventDefault();
        const villages = this.world.villages || [];
        if (villages.length > 0) {
          const v = villages[this.villageTeleportIndex % villages.length];
          this.villageTeleportIndex = (this.villageTeleportIndex + 1) % villages.length;
          this.position.copy(v.pos);
          this.velocity.set(0, 0, 0);
          audio.playTradeSuccess?.();
          this.game?.ui?.showBlockToast(`🏘️ Viajando para: ${v.name}! [TAB] Próxima Vila`);
        }
        break;
      }
      case 'Enter':
        // ENTER: Virar Neymar Jr & Chutar Bola de Ouro!
        this.setHero('neymar');
        this.game?.ui?.updateHeroBadge();
        this.powerManager?.neymarGoldenCurvedKick();
        break;
      case 'F1':
        // F1: Abrir/Fechar Mapa Completo de Todas as Teclas A-Z!
        e.preventDefault();
        this.game?.ui?.controlsModal?.classList.toggle('hidden');
        if (!this.game?.ui?.controlsModal?.classList.contains('hidden')) {
          document.exitPointerLock();
        }
        break;
      case 'F2':
      case 'F9':
        // F2 / F9: Gravar / Parar GIF do jogo!
        e.preventDefault();
        this.game?.gifRecorder?.toggle();
        break;
    }
  }

  onKeyUp(e) {
    if (document.activeElement && (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA')) return;
    switch (e.code) {
      case 'KeyW': this.keys.forward = false; break;
      case 'KeyS': this.keys.backward = false; break;
      case 'KeyA': this.keys.left = false; break;
      case 'KeyD': this.keys.right = false; break;
      case 'Space': this.keys.jump = false; break;
      case 'KeyZ': this.keys.zoom = false; break;
      case 'ArrowLeft': this.keys.turnLeft = false; break;
      case 'ArrowRight': this.keys.turnRight = false; break;
      case 'ArrowUp': this.keys.lookUp = false; break;
      case 'ArrowDown': this.keys.lookDown = false; break;
      case 'ShiftLeft':
      case 'ShiftRight':
        this.keys.sneak = false;
        this.isSprinting = false;
        break;
    }
  }

  setSelectedBlock(blockId) {
    if (this.selectedBlock !== blockId) {
      this.selectedBlock = blockId;
      this.updateHeldBlockGeometry();
      audio.playClick();
    }
  }

  addEmeralds(amount) {
    this.emeralds = Math.max(0, (this.emeralds || 0) + amount);
    window.game?.ui?.updateEmeraldUI();
    if (amount > 0) {
      window.game?.ui?.showBlockToast(`💎 +${amount} Esmeralda(s)! (Total: ${this.emeralds})`);
    }
  }

  addXP(amount) {
    this.xp += amount;
    while (this.xp >= this.xpToNext) {
      this.xp -= this.xpToNext;
      this.levelUp();
    }
    window.game?.ui?.updateLevelUI();
  }

  levelUp() {
    this.level++;
    this.xpToNext = Math.round(100 * Math.pow(1.35, this.level - 1));
    this.maxHealth = Math.min(30, 20 + (this.level - 1) * 2);
    this.health = this.maxHealth;

    const ranks = [
      'Recruta dos Vingadores',
      'Agente Especial da S.H.I.E.L.D.',
      'Herói de Nova York',
      'Vingador Oficial',
      'Defensor da Terra',
      'Lenda Cósmica',
      'Guardião do Multiverso'
    ];
    this.rankTitle = ranks[Math.min(ranks.length - 1, this.level - 1)];

    if (audio.playThunderSound) audio.playThunderSound();
    window.game?.ui?.triggerLevelUpBanner(this.level, this.rankTitle);
    window.game?.ui?.updateHealthBar();
  }

  takeDamage(amount) {
    const finalDmg = this.game?.mcReal ? this.game.mcReal.filterDamage(amount) : amount;
    if (finalDmg <= 0) return; // Immortal in Creative mode!

    this.health = Math.max(0, this.health - finalDmg);
    audio.playBlockBreak('glass');
    window.game?.ui?.triggerHurtFlash();
    window.game?.ui?.updateHealthBar();

    if (this.health <= 0) {
      this.health = this.maxHealth;
      this.hunger = 20;
      const bedSpawn = this.game?.mcSystems?.bedSpawn;
      const spawn = bedSpawn ? bedSpawn.clone() : this.world.getSpawnPoint();
      this.position.copy(spawn);
      this.velocity.set(0, 0, 0);
      window.game?.ui?.showBlockToast(bedSpawn ? '🛏️ Você renasceu na sua cama!' : 'Você foi resgatado e levado de volta à Torre Stark!');
      window.game?.ui?.updateHealthBar();
      this.game?.mcSystems?.updateHungerBar();
    }
  }

  mineBlock() {
    this.triggerSwing();

    // Check Weapon Attack if weapon is equipped and active
    if (this.game?.weaponsManager && this.game.weaponsManager.isActive) {
      const curWeapon = this.game.weaponsManager.getCurrentWeapon();
      // If ranged/heavy/energy weapon (Bow, Stark Blaster, Rocket Launcher), fire projectile!
      if (curWeapon.type === 'ranged' || curWeapon.type === 'energy' || curWeapon.type === 'heavy') {
        this.game.weaponsManager.attack();
        return;
      }

      // If melee weapon (Diamond Sword): check enemy in melee reach first
      const camDir = new THREE.Vector3();
      this.camera.getWorldDirection(camDir);
      const eyePos = new THREE.Vector3(this.position.x, this.position.y + this.eyeHeight, this.position.z);
      const enemy = this.game.weaponsManager.getMeleeTarget(eyePos, camDir, curWeapon.range || 4.8);
      if (enemy) {
        this.game.weaponsManager.attack();
        return;
      }
    }

    // 1. Check if aiming directly at an MCU villain, Minecraft Mob, or Animal!
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const eyePos = new THREE.Vector3(this.position.x, this.position.y + this.eyeHeight, this.position.z);

    // Check if aiming at the 3D Ender Dragon in The End!
    if (this.game?.mcReal?.dragon) {
      const drPos = this.game.mcReal.dragon.group.position;
      const toDr = drPos.clone().sub(eyePos);
      const proj = toDr.dot(camDir);
      if (proj > 0 && proj < 55) {
        const perp = toDr.clone().sub(camDir.clone().multiplyScalar(proj)).length();
        if (perp < 4.5) {
          const dmg = 18 + (this.bonusMeleeDamage || 0);
          this.game.mcReal.damageDragon(dmg);
          return;
        }
      }
    }

    const villain = window.game?.villainManager?.getVillainAtRaycast(eyePos, camDir, 4.2);
    if (villain) {
      const baseMeleeDmg = (this.currentHeroId === 'hulk' ? 20 : this.currentHeroId === 'wolverine' ? 16 : 10) + (this.bonusMeleeDamage || 0);
      const finalDmg = Math.round(baseMeleeDmg * (1.0 + (this.level - 1) * 0.15));
      villain.takeDamage(finalDmg);
      audio.playBlockBreak('stone');
      return;
    }

    const mob = window.game?.villageManager?.getMobAtRaycast(eyePos, camDir, 4.5);
    if (mob) {
      const baseMeleeDmg = (this.currentHeroId === 'hulk' ? 20 : this.currentHeroId === 'wolverine' ? 16 : 10) + (this.bonusMeleeDamage || 0);
      const finalDmg = Math.round(baseMeleeDmg * (1.0 + (this.level - 1) * 0.15));
      mob.takeDamage(finalDmg);
      audio.playBlockBreak('stone');
      return;
    }

    const animal = window.game?.animalManager?.getAnimalAtRaycast(eyePos, camDir, 4.5);
    if (animal) {
      const baseMeleeDmg = (this.currentHeroId === 'hulk' ? 20 : this.currentHeroId === 'wolverine' ? 16 : 10) + (this.bonusMeleeDamage || 0);
      animal.takeDamage(baseMeleeDmg);
      return;
    }

    if (!this.targetedBlock || !this.targetedBlock.hit) return;

    const b = this.targetedBlock.block;

    // 0. Ignite TNT when punched / struck!
    if (b.type === 14) { // BLOCK_TNT
      this.game.tntManager?.igniteBlock(b.x, b.y, b.z);
      return;
    }

    const def = BLOCK_DEFS[b.type];
    const soundType = def ? def.sound : 'stone';

    // Award XP and items for mining ores and harvesting crops!
    if (b.type === 11) { // Diamond ore
      this.addXP(30);
      window.game?.ui?.showBlockToast('+30 XP (Minério de Diamante)');
    } else if (b.type === 12) { // Gold ore
      this.addXP(20);
      window.game?.ui?.showBlockToast('+20 XP (Minério de Ouro)');
    } else if (b.type === 13) { // Coal ore
      this.addXP(10);
    } else if (b.type === 23) { // Emerald ore
      this.addEmeralds(1);
      this.addXP(25);
    } else if (b.type === 26) { // Wheat crop
      this.wheatCount = (this.wheatCount || 0) + 2;
      this.addXP(5);
      window.game?.ui?.showBlockToast(`🌾 +2 Trigos Coletados! (Total: ${this.wheatCount})`);
    }

    // Collect resource + Drop 3D Spinning Block on the ground + Track for Save/Load!
    this.game?.mcSystems?.onBlockMined(b.type);
    this.game?.mcReal?.spawnDrop(b.x, b.y, b.z, b.type);
    this.game?.mcReal?.recordBlockChange(b.x, b.y, b.z, BLOCK_AIR);
    if (this.game?.sky?.isNether) this.addXP(4);

    audio.playBlockBreak(soundType);
    this.particles.spawnBreakParticles(b.x, b.y, b.z, b.type);
    this.world.setBlock(b.x, b.y, b.z, BLOCK_AIR);
  }

  placeBlock() {
    this.triggerSwing();

    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    const eyePos = new THREE.Vector3(this.position.x, this.position.y + this.eyeHeight, this.position.z);

    // 1. Check if interacting with an Animal (Feeding with Wheat / petting)
    const animal = window.game?.animalManager?.getAnimalAtRaycast(eyePos, camDir, 4.5);
    if (animal) {
      animal.feedWithWheat();
      return;
    }

    // 2. Check if right-clicking on an interactive Villager (Aldeão) to open trading!
    const villager = window.game?.villageManager?.getInteractiveEntity(eyePos, camDir, 4.5);
    if (villager) {
      villager.interact();
      return;
    }

    if (!this.targetedBlock || !this.targetedBlock.hit) return;

    // 2b. Real Minecraft Functional Block Interactions (Crafting Table, Furnace, Bed, Chest, Door, Obsidian Portal)
    const tb = this.targetedBlock.block;
    if (this.game?.mcSystems?.interactWithBlock(tb.x, tb.y, tb.z, tb.type)) {
      return;
    }

    const p = this.targetedBlock.placePos;

    // 3. Instant House Builder Cube!
    if (this.selectedBlock === BLOCK_HOUSE_BUILDER) {
      this.buildInstantHouse(p.x, p.y, p.z);
      return;
    }

    const blockMinX = p.x;
    const blockMaxX = p.x + 1;
    const blockMinY = p.y;
    const blockMaxY = p.y + 1;
    const blockMinZ = p.z;
    const blockMaxZ = p.z + 1;

    const playerMinX = this.position.x - this.halfW;
    const playerMaxX = this.position.x + this.halfW;
    const playerMinY = this.position.y;
    const playerMaxY = this.position.y + this.height;
    const playerMinZ = this.position.z - this.halfW;
    const playerMaxZ = this.position.z + this.halfW;

    const intersectsPlayer = (
      playerMinX < blockMaxX && playerMaxX > blockMinX &&
      playerMinY < blockMaxY && playerMaxY > blockMinY &&
      playerMinZ < blockMaxZ && playerMaxZ > blockMinZ
    );

    if (intersectsPlayer) return;

    const def = BLOCK_DEFS[this.selectedBlock];
    const soundType = def ? def.sound : 'stone';

    this.world.setBlock(p.x, p.y, p.z, this.selectedBlock);
    this.game?.mcReal?.recordBlockChange(p.x, p.y, p.z, this.selectedBlock);
    audio.playBlockPlace(soundType);
  }

  // Automatic Instant House Builder
  buildInstantHouse(startX, startY, startZ) {
    const w = 7;
    const l = 7;
    const h = 5;
    const x0 = startX - Math.floor(w / 2);
    const z0 = startZ - Math.floor(l / 2);
    const y0 = startY;

    // 1. Foundation & Floor
    for (let x = x0; x < x0 + w; x++) {
      for (let z = z0; z < z0 + l; z++) {
        this.world.setBlock(x, y0 - 1, z, BLOCK_STONE_BRICK);
        this.world.setBlock(x, y0, z, BLOCK_PLANKS);
      }
    }

    // 2. Clear interior air
    for (let y = y0 + 1; y <= y0 + h + 2; y++) {
      for (let x = x0; x < x0 + w; x++) {
        for (let z = z0; z < z0 + l; z++) {
          this.world.setBlock(x, y, z, BLOCK_AIR);
        }
      }
    }

    // 3. Walls & Windows
    for (let y = y0 + 1; y <= y0 + 4; y++) {
      for (let x = x0; x < x0 + w; x++) {
        for (let z = z0; z < z0 + l; z++) {
          const isCorner = (x === x0 || x === x0 + w - 1) && (z === z0 || z === z0 + l - 1);
          const isWall = (x === x0 || x === x0 + w - 1 || z === z0 || z === z0 + l - 1);

          if (isCorner) {
            this.world.setBlock(x, y, z, BLOCK_WOOD);
          } else if (isWall) {
            if (y === y0 + 1) {
              this.world.setBlock(x, y, z, BLOCK_STONE_BRICK);
            } else if (y === y0 + 2 || y === y0 + 3) {
              const isFrontDoor = (z === z0 && x === x0 + 3);
              const isWindowPos = (x === x0 + 2 || x === x0 + 4 || z === z0 + 2 || z === z0 + 4);
              if (isFrontDoor) {
                this.world.setBlock(x, y, z, BLOCK_AIR);
              } else if (isWindowPos && y === y0 + 2) {
                this.world.setBlock(x, y, z, BLOCK_WINDOW);
              } else {
                this.world.setBlock(x, y, z, BLOCK_PLANKS);
              }
            } else {
              this.world.setBlock(x, y, z, BLOCK_PLANKS);
            }
          }
        }
      }
    }

    // 4. Oak Door
    this.world.setBlock(x0 + 3, y0 + 1, z0, BLOCK_OAK_DOOR);

    // 5. Roof (Terracotta Tiles)
    for (let r = 0; r <= 3; r++) {
      const ry = y0 + 4 + r;
      for (let x = x0 + r; x < x0 + w - r; x++) {
        for (let z = z0 + r; z < z0 + l - r; z++) {
          this.world.setBlock(x, ry, z, BLOCK_ROOF_TILE);
        }
      }
    }

    // 6. Furnish interior
    // Soft Bed & Red Carpet
    this.world.setBlock(x0 + 1, y0 + 1, z0 + 5, BLOCK_BED);
    this.world.setBlock(x0 + 1, y0 + 1, z0 + 4, BLOCK_RED_WOOL);
    // Chest beside bed
    this.world.setBlock(x0 + 1, y0 + 1, z0 + 3, BLOCK_CHEST);
    // Crafting table, Furnace & Bookshelf on opposite wall
    this.world.setBlock(x0 + 5, y0 + 1, z0 + 5, BLOCK_CRAFTING_TABLE);
    this.world.setBlock(x0 + 5, y0 + 1, z0 + 4, BLOCK_FURNACE);
    this.world.setBlock(x0 + 5, y0 + 1, z0 + 3, BLOCK_BOOKSHELF);
    // Red Carpet runner in center
    this.world.setBlock(x0 + 3, y0 + 1, z0 + 2, BLOCK_RED_WOOL);
    this.world.setBlock(x0 + 3, y0 + 1, z0 + 3, BLOCK_RED_WOOL);
    this.world.setBlock(x0 + 3, y0 + 1, z0 + 4, BLOCK_RED_WOOL);
    // Torches & Hanging Lantern
    this.world.setBlock(x0 + 2, y0 + 3, z0 + 1, BLOCK_TORCH);
    this.world.setBlock(x0 + 4, y0 + 3, z0 + 1, BLOCK_TORCH);
    this.world.setBlock(x0 + 3, y0 + 4, z0 + 3, BLOCK_LANTERN);

    // Audio & particles
    audio.playBlockPlace('wood');
    if (audio.playTradeSuccess) audio.playTradeSuccess();
    this.particles.spawnBreakParticles(startX, startY + 2, startZ, BLOCK_EMERALD_BLOCK);
    window.game?.ui?.showBlockToast('🏡 Casa Concluída com Sucesso! Seu novo lar no Minecraft!');
  }

  triggerSwing() {
    this.swingAnimation = 1.0;
    this.characterModel?.triggerAttack();
  }

  update(delta) {
    // Mouse hold continuous building & mining for houses!
    if (this.isMouseDown.right) {
      this.buildRepeatTimer += delta;
      if (this.buildRepeatTimer >= 0.2) {
        this.buildRepeatTimer = 0;
        this.placeBlock();
      }
    }
    if (this.isMouseDown.left) {
      this.mineRepeatTimer += delta;
      if (this.mineRepeatTimer >= 0.25) {
        this.mineRepeatTimer = 0;
        this.mineBlock();
      }
    }

    // 1. Calculate Movement Direction
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    const moveDir = new THREE.Vector3();
    if (this.keys.forward) moveDir.add(forward);
    if (this.keys.backward) moveDir.sub(forward);
    if (this.keys.right) moveDir.add(right);
    if (this.keys.left) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0.001;
    if (isMoving) moveDir.normalize();

    // 2. Physics / Flight Modes
    if (this.isFlying) {
      const flySpeed = (this.isSprinting ? 20.0 : 10.0) * (this.speedMultiplier || 1.0);
      this.velocity.x = moveDir.x * flySpeed;
      this.velocity.z = moveDir.z * flySpeed;

      if (this.keys.jump) {
        this.velocity.y = flySpeed * 0.8;
      } else if (this.keys.sneak) {
        this.velocity.y = -flySpeed * 0.8;
      } else {
        this.velocity.y = 0;
      }

      this.position.x += this.velocity.x * delta;
      this.position.y += this.velocity.y * delta;
      this.position.z += this.velocity.z * delta;

      // Iron Man thruster sparks at boots
      if (this.currentHeroId === 'ironman' && Math.random() > 0.4) {
        this.particles.spawnBreakParticles(
          this.position.x - 0.5,
          this.position.y - 0.2,
          this.position.z - 0.5,
          15 // Glowstone gold/spark color
        );
      }
    } else {
      const walkSpeed = (this.isSprinting ? 8.0 : 4.8) * (this.speedMultiplier || 1.0);

      // Realistic Swimming & Water Buoyancy Physics
      const feetBlock = this.world.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + 0.3), Math.floor(this.position.z));
      const eyeBlock = this.world.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + this.eyeHeight), Math.floor(this.position.z));
      const inWater = (feetBlock === 16 || eyeBlock === 16); // BLOCK_WATER = 16
      this.game?.sky?.setUnderwater(eyeBlock === 16);

      const moveSpeed = inWater ? walkSpeed * 0.62 : walkSpeed;
      const accel = inWater ? 10.0 : (this.onGround ? 22.0 : 8.0);

      this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, moveDir.x * moveSpeed, accel * delta);
      this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, moveDir.z * moveSpeed, accel * delta);

      if (inWater) {
        this.fallDistance = 0; // Water cushions all falls like real Minecraft!
        if (this.keys.jump) {
          this.velocity.y = THREE.MathUtils.lerp(this.velocity.y, 4.4, 8 * delta);
        } else {
          this.velocity.y = THREE.MathUtils.lerp(this.velocity.y, -1.6, 5 * delta);
        }
      } else {
        const gravity = -26.0;
        this.velocity.y += gravity * delta;

        if (this.keys.jump && this.onGround) {
          // Hulk super jump
          const jumpVel = this.currentHeroId === 'hulk' ? 12.0 : 8.5;
          this.velocity.y = jumpVel;
          this.onGround = false;
          audio.playJump();
        }
      }

      // X Movement & Collision
      this.position.x += this.velocity.x * delta;
      if (this.physics.checkCollision(this.position, this.halfW, this.height)) {
        const canStep = !this.physics.checkCollision(
          new THREE.Vector3(this.position.x, this.position.y + 0.6, this.position.z),
          this.halfW, this.height
        );
        if (canStep && this.onGround) {
          this.position.y += 0.5;
        } else {
          this.position.x -= this.velocity.x * delta;
          this.velocity.x = 0;
        }
      }

      // Z Movement & Collision
      this.position.z += this.velocity.z * delta;
      if (this.physics.checkCollision(this.position, this.halfW, this.height)) {
        const canStep = !this.physics.checkCollision(
          new THREE.Vector3(this.position.x, this.position.y + 0.6, this.position.z),
          this.halfW, this.height
        );
        if (canStep && this.onGround) {
          this.position.y += 0.5;
        } else {
          this.position.z -= this.velocity.z * delta;
          this.velocity.z = 0;
        }
      }

      // Y Movement & Collision
      this.position.y += this.velocity.y * delta;

      if (this.physics.checkCollision(this.position, this.halfW, this.height)) {
        if (this.velocity.y < 0) {
          this.position.y = Math.floor(this.position.y) + 1.0;
          this.velocity.y = 0;
          this.onGround = true;

          if (this.fallDistance > 4.5 && this.currentHeroId !== 'hulk' && this.game?.mcReal?.gamemode !== 'creative') {
            const damage = Math.floor((this.fallDistance - 4.5) * 2);
            this.takeDamage(damage);
          }
          this.fallDistance = 0;
        } else {
          this.position.y -= this.velocity.y * delta;
          this.velocity.y = 0;
        }
      } else {
        this.onGround = false;
        if (this.velocity.y < 0) {
          this.fallDistance += Math.abs(this.velocity.y * delta);
        }
      }

      // Footstep audio
      if (this.onGround && isMoving) {
        this.stepTimer += delta * (this.isSprinting ? 1.6 : 1.0);
        if (this.stepTimer >= 0.38) {
          this.stepTimer = 0;
          const blockBelow = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(this.position.y - 0.2),
            Math.floor(this.position.z)
          );
          const def = BLOCK_DEFS[blockBelow];
          audio.playFootstep(def ? def.sound : 'grass');
        }
      } else {
        this.stepTimer = 0;
      }
    }

    // Keyboard arrow camera turning (play smoothly even with keyboard only!)
    const turnSpeed = 2.0 * delta;
    if (this.keys.turnLeft) this.yaw += turnSpeed;
    if (this.keys.turnRight) this.yaw -= turnSpeed;
    if (this.keys.lookUp) this.pitch = Math.min(Math.PI / 2 - 0.02, this.pitch + turnSpeed * 0.8);
    if (this.keys.lookDown) this.pitch = Math.max(-Math.PI / 2 + 0.02, this.pitch - turnSpeed * 0.8);

    // 3. Camera Modes (1st person vs 3rd person) + Realistic Sprint FOV & Spyglass Zoom [Z]
    const targetFov = this.keys.zoom ? 28 : ((this.isSprinting && isMoving) ? 84 : 75);
    if (Math.abs(this.camera.fov - targetFov) > 0.1) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, Math.min(1, delta * 10));
      this.camera.updateProjectionMatrix();
    }

    let headBobY = 0;
    if (this.onGround && isMoving && !this.isFlying) {
      this.bobTimer += delta * (this.isSprinting ? 14 : 9);
      headBobY = Math.sin(this.bobTimer) * 0.05;
    } else {
      this.bobTimer = 0;
    }

    const eyePos = new THREE.Vector3(
      this.position.x,
      this.position.y + this.eyeHeight + headBobY,
      this.position.z
    );

    // Dynamic Camera Screen Shake on Nearby TNT Explosions
    if (this.screenShake > 0) {
      const shakeMag = this.screenShake * 0.45;
      eyePos.x += (Math.random() - 0.5) * shakeMag;
      eyePos.y += (Math.random() - 0.5) * shakeMag;
      eyePos.z += (Math.random() - 0.5) * shakeMag;
      this.screenShake = Math.max(0, this.screenShake - delta * 1.8);
    }

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');

    if (this.viewMode === 0) {
      // 1st Person: Camera at eyes
      euler.x = this.pitch;
      euler.y = this.yaw;
      this.camera.quaternion.setFromEuler(euler);
      this.camera.position.copy(eyePos);

      this.characterModel.group.visible = false;
      this.handHolder.visible = true;
    } else if (this.viewMode === 1) {
      // 3rd Person Back: Behind player
      euler.x = this.pitch;
      euler.y = this.yaw;
      this.camera.quaternion.setFromEuler(euler);

      const lookDir = new THREE.Vector3();
      this.camera.getWorldDirection(lookDir);

      const camDist = 3.6;
      this.camera.position.copy(eyePos).sub(lookDir.clone().multiplyScalar(camDist)).add(new THREE.Vector3(0, 0.4, 0));

      this.characterModel.group.visible = true;
      this.handHolder.visible = false;
    } else if (this.viewMode === 2) {
      // 3rd Person Front: Front selfie view looking at hero
      euler.x = -this.pitch;
      euler.y = this.yaw + Math.PI;
      this.camera.quaternion.setFromEuler(euler);

      const lookDir = new THREE.Vector3();
      this.camera.getWorldDirection(lookDir);

      const camDist = 3.4;
      this.camera.position.copy(eyePos).sub(lookDir.clone().multiplyScalar(camDist)).add(new THREE.Vector3(0, 0.3, 0));

      this.characterModel.group.visible = true;
      this.handHolder.visible = false;
    }

    // 4. Update 3D Character Model Transform & Animation (+PI so VoxelCharacter +Z face looks FORWARD!)
    this.characterModel.group.position.copy(this.position);
    this.characterModel.group.rotation.y = this.yaw + Math.PI;
    this.characterModel.updateAnimation(
      delta,
      isMoving,
      this.isSprinting,
      this.isFlying,
      this.pitch,
      0
    );

    // 5. Update Raycast Block Target & Highlight
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);
    this.targetedBlock = this.physics.raycast(eyePos, camDir, 6.0);

    if (this.targetedBlock.hit) {
      const b = this.targetedBlock.block;
      this.highlightBox.position.set(b.x + 0.5, b.y + 0.5, b.z + 0.5);
      this.highlightBox.visible = true;
    } else {
      this.highlightBox.visible = false;
    }

    // 6. Update 1st Person Held Arm Animation
    if (this.swingAnimation > 0) {
      this.swingAnimation -= delta * 4.5;
      if (this.swingAnimation < 0) this.swingAnimation = 0;
    }

    const swingRot = Math.sin(this.swingAnimation * Math.PI) * 0.65;
    const handBobX = Math.cos(this.bobTimer) * 0.02;
    const handBobY = Math.abs(Math.sin(this.bobTimer)) * 0.03;

    this.handHolder.position.set(
      0.32 + handBobX,
      -0.28 + handBobY - swingRot * 0.15,
      -0.55 + swingRot * 0.1
    );
    this.handHolder.rotation.set(
      0.15 + swingRot * 0.8,
      -0.35 - swingRot * 0.4,
      0.1 + swingRot * 0.5
    );
  }
}
