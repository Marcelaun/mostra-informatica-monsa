// 3D Player, Weapons, AI Enemies (Skeletons & Boss), and Magic Projectiles

class Player {
  constructor(camera, scene, dungeon) {
    this.camera = camera;
    this.scene = scene;
    this.dungeon = dungeon;

    // Position & physics
    this.position = this.dungeon.playerStart.clone();
    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();
    this.radius = 0.42;
    this.speed = 5.2;
    this.sprintMultiplier = 1.6;
    this.isSprinting = false;

    // Player RPG Stats & Leveling
    this.maxHp = 100;
    this.hp = 100;
    this.maxMp = 100;
    this.mp = 100;
    this.maxStamina = 100;
    this.stamina = 100;

    this.level = 1;
    this.exp = 0;
    this.damageMultiplier = 1.0;
    this.gold = 0;
    this.ironKeys = 0;
    this.bossKeys = 0;
    this.healthPotions = 2;
    this.manaPotions = 2;

    // View mode: 'first' or 'third'
    this.viewMode = 'first';
    this.thirdPersonOffset = new THREE.Vector3(0, 1.8, 3.2);

    // Multi-Weapon System (12 Weapons including Ultra Elemental Swords)
    this.weaponKeys = [
      'elemental_godblade',
      'sword_fire',
      'sword_ice',
      'sword_thunder',
      'sword',
      'axe',
      'daggers',
      'hammer',
      'staff',
      'bow',
      'spear',
      'dragonblade'
    ];
    this.weaponIndex = 0;
    this.activeWeapon = 'elemental_godblade';
    this.weaponMeshes = {};

    this.weaponDefs = {
      elemental_godblade: {
        id: 'elemental_godblade',
        name: 'Espada Primordial dos Elementos',
        icon: '👑🗡️✨',
        desc: 'Arma Suprema: Rajadas cósmicas de Fogo, Gelo e Trovão que aniquilam tudo!',
        cooldown: 0.32,
        damageMin: 95,
        damageMax: 155,
        waveDamageMin: 115,
        waveDamageMax: 175,
        critChance: 0.50,
        critMult: 2.6,
        range: 3.6,
        angle: Math.PI / 2.2,
        speedBonus: 1.15,
        piercing: true,
        elementalWave: 'primordial'
      },
      sword_fire: {
        id: 'sword_fire',
        name: 'Lâmina Solar do Fogo Eterno',
        icon: '🔥⚔️',
        desc: 'Forjada no magma estelar: Rajadas de chamas que queimam hordas inteiras',
        cooldown: 0.36,
        damageMin: 75,
        damageMax: 115,
        waveDamageMin: 85,
        waveDamageMax: 125,
        critChance: 0.35,
        critMult: 2.2,
        range: 3.2,
        angle: Math.PI / 2.5,
        speedBonus: 1.05,
        burn: true,
        elementalWave: 'fire'
      },
      sword_ice: {
        id: 'sword_ice',
        name: 'Lâmina Glacial do Zero Absoluto',
        icon: '❄️⚔️',
        desc: 'Cristal puro de gelo: Rajadas de geada perfurantes que congelam e paralisam',
        cooldown: 0.34,
        damageMin: 70,
        damageMax: 110,
        waveDamageMin: 80,
        waveDamageMax: 120,
        critChance: 0.40,
        critMult: 2.3,
        range: 3.4,
        angle: Math.PI / 2.4,
        speedBonus: 1.05,
        piercing: true,
        freeze: true,
        elementalWave: 'ice'
      },
      sword_thunder: {
        id: 'sword_thunder',
        name: 'Lâmina Relâmpago da Tempestade',
        icon: '⚡⚔️',
        desc: 'Fúria dos céus: Rajadas elétricas ultra velozes com choque em cadeia',
        cooldown: 0.30,
        damageMin: 72,
        damageMax: 112,
        waveDamageMin: 82,
        waveDamageMax: 122,
        critChance: 0.38,
        critMult: 2.2,
        range: 3.0,
        angle: Math.PI / 2.3,
        speedBonus: 1.10,
        shockwave: true,
        elementalWave: 'thunder'
      },
      sword: {
        id: 'sword',
        name: 'Espada Rúnica',
        icon: '⚔️',
        desc: 'Equilibrada e versátil',
        cooldown: 0.42,
        damageMin: 28,
        damageMax: 42,
        critChance: 0.25,
        critMult: 1.8,
        range: 2.8,
        angle: Math.PI / 3,
        speedBonus: 1.0
      },
      axe: {
        id: 'axe',
        name: 'Machado de Batalha',
        icon: '🪓',
        desc: 'Alto dano e forte empurrão',
        cooldown: 0.65,
        damageMin: 50,
        damageMax: 78,
        critChance: 0.30,
        critMult: 2.0,
        range: 3.2,
        angle: Math.PI / 2.5,
        speedBonus: 0.95
      },
      daggers: {
        id: 'daggers',
        name: 'Adagas Gêmeas Sombrias',
        icon: '🗡️',
        desc: 'Ataques ultra rápidos e +15% de corrida',
        cooldown: 0.22,
        damageMin: 18,
        damageMax: 28,
        critChance: 0.50,
        critMult: 2.2,
        range: 2.3,
        angle: Math.PI / 3.5,
        speedBonus: 1.15
      },
      hammer: {
        id: 'hammer',
        name: 'Martelo do Trovão',
        icon: '🔨',
        desc: 'Impacto sísmico e choque elétrico',
        cooldown: 0.60,
        damageMin: 45,
        damageMax: 65,
        critChance: 0.25,
        critMult: 1.9,
        range: 3.0,
        angle: Math.PI / 2.2,
        speedBonus: 0.95,
        shockwave: true
      },
      staff: {
        id: 'staff',
        name: 'Cajado Arcano Ancestral',
        icon: '🪄',
        desc: 'Dispara orbes mágicos sem gastar mana',
        cooldown: 0.38,
        damageMin: 32,
        damageMax: 48,
        critChance: 0.20,
        critMult: 1.7,
        range: 30.0,
        speedBonus: 1.0,
        isRanged: true
      },
      bow: {
        id: 'bow',
        name: 'Arco Longo Élfico',
        icon: '🏹',
        desc: 'Dispara flechas velozes com alto crítico (40%)',
        cooldown: 0.48,
        damageMin: 36,
        damageMax: 56,
        critChance: 0.40,
        critMult: 2.2,
        range: 35.0,
        speedBonus: 1.05,
        isRanged: true,
        isArrow: true
      },
      spear: {
        id: 'spear',
        name: 'Lança Imperial',
        icon: '🔱',
        desc: 'Alcance épico (4.4m) que perfura múltiplos inimigos',
        cooldown: 0.44,
        damageMin: 38,
        damageMax: 58,
        critChance: 0.30,
        critMult: 1.9,
        range: 4.4,
        angle: Math.PI / 5.5,
        speedBonus: 1.0,
        piercing: true
      },
      dragonblade: {
        id: 'dragonblade',
        name: 'Lâmina Infernal do Dragão',
        icon: '🗡️🔥',
        desc: 'Forjada em magma ardente; incendeia alvos com dano contínuo',
        cooldown: 0.48,
        damageMin: 55,
        damageMax: 85,
        critChance: 0.35,
        critMult: 2.1,
        range: 3.2,
        angle: Math.PI / 2.6,
        speedBonus: 1.0,
        burn: true
      }
    };

    this.isAttacking = false;
    this.attackProgress = 0;
    this.attackCooldown = 0;
    this.spellCooldown = 0;

    // Head bobbing
    this.bobTimer = 0;
    this.bobAmount = 0.05;

    // Setup 3D Weapon Model
    this.createWeapon();
  }

  getExpForNextLevel() {
    return this.level * 100 + (this.level - 1) * 60;
  }

  addExp(amount) {
    this.exp += amount;
    const needed = this.getExpForNextLevel();
    if (this.exp >= needed) {
      this.exp -= needed;
      this.level++;
      this.maxHp += 25;
      this.hp = this.maxHp;
      this.maxMp += 20;
      this.mp = this.maxMp;
      this.damageMultiplier += 0.15;

      if (window.AudioSys) window.AudioSys.playLevelUp();
      if (window.GameParticles) window.GameParticles.spawnAura(this.position, 0xfacc15);
      if (window.ShowBanner) {
        window.ShowBanner(`🌟 SUBIU DE NÍVEL! Nível ${this.level} Alcançado! Vida & Mana Restauradas (+15% Dano)!`);
      }
    }
  }

  setWeapon(id) {
    if (!this.weaponDefs[id]) return;
    this.activeWeapon = id;
    this.weaponIndex = this.weaponKeys.indexOf(id);

    Object.keys(this.weaponMeshes).forEach(key => {
      this.weaponMeshes[key].visible = (key === id);
    });

    if (window.AudioSys) window.AudioSys.playWeaponSwitch();

    const def = this.weaponDefs[id];
    if (window.ShowBanner) {
      window.ShowBanner(`Arma: ${def.icon} ${def.name} - ${def.desc}`);
    }
    if (window.UpdateWeaponHUD) {
      window.UpdateWeaponHUD(def);
    }
  }

  cycleWeapon(direction = 1) {
    this.weaponIndex = (this.weaponIndex + direction + this.weaponKeys.length) % this.weaponKeys.length;
    this.setWeapon(this.weaponKeys[this.weaponIndex]);
  }

  createWeapon() {
    this.weaponGroup = new THREE.Group();
    const gripMat = new THREE.MeshStandardMaterial({ color: 0x2b1c10, roughness: 0.8 });

    // ==========================================
    // 0. Primordial Godblade (4 Elements Cosmic Sword)
    // ==========================================
    this.elementalGodbladeGroup = new THREE.Group();
    const godBladeGeo = new THREE.BoxGeometry(0.12, 1.55, 0.038);
    const godBladeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.95,
      roughness: 0.1
    });
    const godBlade = new THREE.Mesh(godBladeGeo, godBladeMat);
    godBlade.position.y = 0.75;
    this.elementalGodbladeGroup.add(godBlade);

    // Glowing prismatic rainbow fuller core
    const godCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const godCore = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.45, 0.046), godCoreMat);
    godCore.position.y = 0.75;
    this.elementalGodbladeGroup.add(godCore);

    // 3 Embedded Elemental Crystals
    const rubyMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });
    const ruby = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), rubyMat);
    ruby.position.set(0, 0.45, 0.024);
    this.elementalGodbladeGroup.add(ruby);

    const sapphireMat = new THREE.MeshBasicMaterial({ color: 0x00f2fe });
    const sapphire = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), sapphireMat);
    sapphire.position.set(0, 0.85, 0.024);
    this.elementalGodbladeGroup.add(sapphire);

    const topazMat = new THREE.MeshBasicMaterial({ color: 0xffe600 });
    const topaz = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), topazMat);
    topaz.position.set(0, 1.25, 0.024);
    this.elementalGodbladeGroup.add(topaz);

    // Winged Golden Guard
    const godGuardMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.95, roughness: 0.15 });
    const godGuard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.12), godGuardMat);
    godGuard.position.y = 0.03;
    this.elementalGodbladeGroup.add(godGuard);

    const godWingL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), godGuardMat);
    godWingL.position.set(0.24, 0.12, 0);
    godWingL.rotation.z = -0.6;
    this.elementalGodbladeGroup.add(godWingL);

    const godWingR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), godGuardMat);
    godWingR.position.set(-0.24, 0.12, 0);
    godWingR.rotation.z = 0.6;
    this.elementalGodbladeGroup.add(godWingR);

    // Royal Purple Grip & Diamond Pommel
    const godGripMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.7 });
    const godGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.32, 8), godGripMat);
    godGrip.position.y = -0.16;
    this.elementalGodbladeGroup.add(godGrip);

    const godPommel = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), godGuardMat);
    godPommel.position.y = -0.34;
    this.elementalGodbladeGroup.add(godPommel);

    const godLight1 = new THREE.PointLight(0xffd700, 1.5, 4.0);
    godLight1.position.set(0, 0.8, 0.15);
    this.elementalGodbladeGroup.add(godLight1);

    const godLight2 = new THREE.PointLight(0x00f2fe, 1.0, 3.0);
    godLight2.position.set(0, 1.2, -0.1);
    this.elementalGodbladeGroup.add(godLight2);

    this.elementalGodbladeGroup.position.set(0.32, -0.35, -0.65);
    this.elementalGodbladeGroup.rotation.set(0.2, -0.15, -0.1);
    this.elementalGodbladeGroup.visible = true;
    this.weaponGroup.add(this.elementalGodbladeGroup);
    this.weaponMeshes['elemental_godblade'] = this.elementalGodbladeGroup;

    // ==========================================
    // 0B. Fire Elemental Sword (Solar Flame Blade)
    // ==========================================
    this.swordFireGroup = new THREE.Group();
    const fireBladeMat = new THREE.MeshStandardMaterial({ color: 0x1f1917, roughness: 0.3, metalness: 0.85 });
    const fireEdgeMat = new THREE.MeshBasicMaterial({ color: 0xff4500 });

    const fBlade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.45, 0.035), fireBladeMat);
    fBlade.position.y = 0.7;
    this.swordFireGroup.add(fBlade);

    const fEdge = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.42, 0.045), fireEdgeMat);
    fEdge.position.y = 0.7;
    this.swordFireGroup.add(fEdge);

    for (let t = 0; t < 4; t++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.14, 4), fireEdgeMat);
      spike.position.set(-0.065, 0.45 + t * 0.25, 0);
      spike.rotation.z = Math.PI / 2;
      this.swordFireGroup.add(spike);
    }

    const fGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 8), godGuardMat);
    fGuard.position.y = 0.02;
    this.swordFireGroup.add(fGuard);

    const fGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), gripMat);
    fGrip.position.y = -0.15;
    this.swordFireGroup.add(fGrip);

    const fPommel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), fireEdgeMat);
    fPommel.position.y = -0.32;
    this.swordFireGroup.add(fPommel);

    const fireLight = new THREE.PointLight(0xff4500, 1.5, 3.8);
    fireLight.position.set(0, 0.7, 0.12);
    this.swordFireGroup.add(fireLight);

    this.swordFireGroup.position.set(0.32, -0.35, -0.65);
    this.swordFireGroup.rotation.set(0.2, -0.15, -0.1);
    this.swordFireGroup.visible = false;
    this.weaponGroup.add(this.swordFireGroup);
    this.weaponMeshes['sword_fire'] = this.swordFireGroup;

    // ==========================================
    // 0C. Ice Elemental Sword (Glacial Frost Blade)
    // ==========================================
    this.swordIceGroup = new THREE.Group();
    const iceBladeMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.1,
      metalness: 0.75,
      transparent: true,
      opacity: 0.92
    });
    const iceSpineMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
    const iceTipMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });

    const iBlade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.42, 0.032), iceBladeMat);
    iBlade.position.y = 0.68;
    this.swordIceGroup.add(iBlade);

    const iSpine = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.35, 0.04), iceSpineMat);
    iSpine.position.y = 0.68;
    this.swordIceGroup.add(iSpine);

    for (let t = 0; t < 4; t++) {
      const barb = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 4), iceTipMat);
      barb.position.set(0.06, 0.4 + t * 0.25, 0);
      barb.rotation.z = -Math.PI / 2.5;
      this.swordIceGroup.add(barb);
    }

    const iceGuardMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 });
    const iGuard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.09), iceGuardMat);
    iGuard.position.y = 0.02;
    this.swordIceGroup.add(iGuard);

    const iGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.3, 8), gripMat);
    iGrip.position.y = -0.15;
    this.swordIceGroup.add(iGrip);

    const iPommel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 4), iceTipMat);
    iPommel.position.y = -0.34;
    iPommel.rotation.x = Math.PI;
    this.swordIceGroup.add(iPommel);

    const iceLight = new THREE.PointLight(0x00f2fe, 1.4, 3.6);
    iceLight.position.set(0, 0.7, 0.12);
    this.swordIceGroup.add(iceLight);

    this.swordIceGroup.position.set(0.32, -0.35, -0.65);
    this.swordIceGroup.rotation.set(0.2, -0.15, -0.1);
    this.swordIceGroup.visible = false;
    this.weaponGroup.add(this.swordIceGroup);
    this.weaponMeshes['sword_ice'] = this.swordIceGroup;

    // ==========================================
    // 0D. Thunder Elemental Sword (Storm Lightning Blade)
    // ==========================================
    this.swordThunderGroup = new THREE.Group();
    const stormBladeMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, metalness: 0.95, roughness: 0.15 });
    const lightningMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const tBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.03), stormBladeMat);
    tBlade.position.y = 0.68;
    this.swordThunderGroup.add(tBlade);

    const tCore = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.32, 0.042), lightningMat);
    tCore.position.y = 0.68;
    this.swordThunderGroup.add(tCore);

    const tGuard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.09), godGuardMat);
    tGuard.position.y = 0.02;
    this.swordThunderGroup.add(tGuard);

    const tGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.3, 8), gripMat);
    tGrip.position.y = -0.15;
    this.swordThunderGroup.add(tGrip);

    const tPommel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), lightningMat);
    tPommel.position.y = -0.33;
    this.swordThunderGroup.add(tPommel);

    const thunderLight = new THREE.PointLight(0xfacc15, 1.6, 3.8);
    thunderLight.position.set(0, 0.7, 0.12);
    this.swordThunderGroup.add(thunderLight);

    this.swordThunderGroup.position.set(0.32, -0.35, -0.65);
    this.swordThunderGroup.rotation.set(0.2, -0.15, -0.1);
    this.swordThunderGroup.visible = false;
    this.weaponGroup.add(this.swordThunderGroup);
    this.weaponMeshes['sword_thunder'] = this.swordThunderGroup;

    // ==========================================
    // 1. Runic Greatsword
    // ==========================================
    this.swordGroup = new THREE.Group();
    const bladeGeo = new THREE.BoxGeometry(0.08, 1.3, 0.03);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xd8e2ec,
      metalness: 0.95,
      roughness: 0.15
    });
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.65;
    this.swordGroup.add(blade);

    const runeGrooveMat = new THREE.MeshBasicMaterial({ color: 0x3a86ff });
    const runeGroove = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.0, 0.035), runeGrooveMat);
    runeGroove.position.y = 0.65;
    this.swordGroup.add(runeGroove);

    const guardMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.08), guardMat);
    guard.position.y = 0.03;
    this.swordGroup.add(guard);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), gripMat);
    grip.position.y = -0.15;
    this.swordGroup.add(grip);

    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), guardMat);
    pommel.position.y = -0.32;
    this.swordGroup.add(pommel);

    const swordLight = new THREE.PointLight(0x3a86ff, 0.8, 2.5);
    swordLight.position.set(0, 0.6, 0.1);
    this.swordGroup.add(swordLight);

    this.swordGroup.position.set(0.32, -0.35, -0.65);
    this.swordGroup.rotation.set(0.2, -0.15, -0.1);
    this.swordGroup.visible = false;
    this.weaponGroup.add(this.swordGroup);
    this.weaponMeshes['sword'] = this.swordGroup;

    // ==========================================
    // 2. Heavy Orc War Axe
    // ==========================================
    this.axeGroup = new THREE.Group();
    const axeHaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.045, 1.3, 8),
      new THREE.MeshStandardMaterial({ color: 0x2e1a0e, roughness: 0.9 })
    );
    axeHaft.position.y = 0.45;
    this.axeGroup.add(axeHaft);

    const axeIronMat = new THREE.MeshStandardMaterial({ color: 0x242830, metalness: 0.9, roughness: 0.25 });
    const axeEdgeMat = new THREE.MeshBasicMaterial({ color: 0xff3322 });

    const axeBladeMain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.05), axeIronMat);
    axeBladeMain.position.set(0.24, 0.85, 0);
    this.axeGroup.add(axeBladeMain);

    const axeGlowMain = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.46, 0.06), axeEdgeMat);
    axeGlowMain.position.set(0.44, 0.85, 0);
    this.axeGroup.add(axeGlowMain);

    const axeBackSpike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), axeIronMat);
    axeBackSpike.position.set(-0.25, 0.85, 0);
    axeBackSpike.rotation.z = Math.PI / 2;
    this.axeGroup.add(axeBackSpike);

    const axeLight = new THREE.PointLight(0xff2200, 0.9, 2.5);
    axeLight.position.set(0.3, 0.85, 0.1);
    this.axeGroup.add(axeLight);

    this.axeGroup.position.set(0.32, -0.35, -0.65);
    this.axeGroup.rotation.set(0.2, -0.15, -0.1);
    this.axeGroup.visible = false;
    this.weaponGroup.add(this.axeGroup);
    this.weaponMeshes['axe'] = this.axeGroup;

    // ==========================================
    // 3. Dual Shadow Daggers
    // ==========================================
    this.daggersGroup = new THREE.Group();
    const daggerMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, metalness: 0.9, roughness: 0.2 });
    const daggerGlowMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });

    const d1 = new THREE.Group();
    d1.position.set(0.16, 0.1, 0);
    const d1Blade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.75, 4), daggerMat);
    d1Blade.position.y = 0.35;
    d1.add(d1Blade);
    const d1Edge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.6, 0.07), daggerGlowMat);
    d1Edge.position.y = 0.35;
    d1.add(d1Edge);
    const d1Grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 6), gripMat);
    d1Grip.position.y = -0.1;
    d1.add(d1Grip);
    this.daggersGroup.add(d1);

    const d2 = new THREE.Group();
    d2.position.set(-0.24, -0.05, 0.1);
    d2.rotation.z = 0.3;
    const d2Blade = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.68, 4), daggerMat);
    d2Blade.position.y = 0.32;
    d2.add(d2Blade);
    const d2Edge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.55, 0.065), daggerGlowMat);
    d2Edge.position.y = 0.32;
    d2.add(d2Edge);
    const d2Grip = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 6), gripMat);
    d2Grip.position.y = -0.08;
    d2.add(d2Grip);
    this.daggersGroup.add(d2);

    const daggersLight = new THREE.PointLight(0x10b981, 0.8, 2.2);
    daggersLight.position.set(0, 0.3, 0.1);
    this.daggersGroup.add(daggersLight);

    this.daggersGroup.position.set(0.32, -0.35, -0.65);
    this.daggersGroup.rotation.set(0.2, -0.15, -0.1);
    this.daggersGroup.visible = false;
    this.weaponGroup.add(this.daggersGroup);
    this.weaponMeshes['daggers'] = this.daggersGroup;

    // ==========================================
    // 4. Thunder War Hammer
    // ==========================================
    this.hammerGroup = new THREE.Group();
    const hammerHaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.05, 1.25, 8),
      new THREE.MeshStandardMaterial({ color: 0x3d2716, roughness: 0.85 })
    );
    hammerHaft.position.y = 0.4;
    this.hammerGroup.add(hammerHaft);

    const hammerHeadMat = new THREE.MeshStandardMaterial({ color: 0x333742, metalness: 0.85, roughness: 0.3 });
    const hammerRuneMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

    const hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.52), hammerHeadMat);
    hammerHead.position.set(0, 0.95, 0);
    this.hammerGroup.add(hammerHead);

    const hammerRuneL = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.35), hammerRuneMat);
    hammerRuneL.position.set(0.23, 0.95, 0);
    this.hammerGroup.add(hammerRuneL);

    const hammerRuneR = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.35), hammerRuneMat);
    hammerRuneR.position.set(-0.23, 0.95, 0);
    this.hammerGroup.add(hammerRuneR);

    const hammerLight = new THREE.PointLight(0xfacc15, 1.0, 3.0);
    hammerLight.position.set(0, 0.95, 0.15);
    this.hammerGroup.add(hammerLight);

    this.hammerGroup.position.set(0.32, -0.35, -0.65);
    this.hammerGroup.rotation.set(0.2, -0.15, -0.1);
    this.hammerGroup.visible = false;
    this.weaponGroup.add(this.hammerGroup);
    this.weaponMeshes['hammer'] = this.hammerGroup;

    // ==========================================
    // 5. Archmage Arcane Staff
    // ==========================================
    this.staffGroup = new THREE.Group();
    const staffWood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 1.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x241829, roughness: 0.7 })
    );
    staffWood.position.y = 0.5;
    this.staffGroup.add(staffWood);

    const staffCrown = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.3, 5),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 })
    );
    staffCrown.position.set(0, 1.25, 0);
    staffCrown.rotation.x = Math.PI;
    this.staffGroup.add(staffCrown);

    const orbGeo = new THREE.SphereGeometry(0.13, 12, 12);
    const orbMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
    const staffOrb = new THREE.Mesh(orbGeo, orbMat);
    staffOrb.position.set(0, 1.48, 0);
    this.staffGroup.add(staffOrb);

    const staffLight = new THREE.PointLight(0xa855f7, 1.2, 3.5);
    staffLight.position.set(0, 1.48, 0);
    this.staffGroup.add(staffLight);

    this.staffGroup.position.set(0.32, -0.35, -0.65);
    this.staffGroup.rotation.set(0.2, -0.15, -0.1);
    this.staffGroup.visible = false;
    this.weaponGroup.add(this.staffGroup);
    this.weaponMeshes['staff'] = this.staffGroup;

    // ==========================================
    // 6. Elven Longbow
    // ==========================================
    this.bowGroup = new THREE.Group();
    const bowWoodMat = new THREE.MeshStandardMaterial({ color: 0x2b422a, roughness: 0.7 });
    const bowGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });

    // Bow riser / grip
    const bowGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.35, 8), gripMat);
    this.bowGroup.add(bowGrip);

    // Upper limb
    const upperLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.035, 0.65, 8), bowWoodMat);
    upperLimb.position.set(0, 0.45, -0.08);
    upperLimb.rotation.x = -0.3;
    this.bowGroup.add(upperLimb);

    // Upper tip
    const upperTip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.35, 8), bowGoldMat);
    upperTip.position.set(0, 0.85, -0.22);
    upperTip.rotation.x = -0.55;
    this.bowGroup.add(upperTip);

    // Lower limb
    const lowerLimb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.65, 8), bowWoodMat);
    lowerLimb.position.set(0, -0.45, -0.08);
    lowerLimb.rotation.x = 0.3;
    this.bowGroup.add(lowerLimb);

    // Lower tip
    const lowerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.35, 8), bowGoldMat);
    lowerTip.position.set(0, -0.85, -0.22);
    lowerTip.rotation.x = 0.55;
    this.bowGroup.add(lowerTip);

    // Bowstring
    const stringMat = new THREE.MeshBasicMaterial({ color: 0x86efac });
    const bowString = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.75, 4), stringMat);
    bowString.position.set(0, 0, -0.32);
    this.bowGroup.add(bowString);

    // Nocked arrow preview
    const arrowShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.85, 6),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.8 })
    );
    arrowShaft.rotation.x = Math.PI / 2;
    arrowShaft.position.set(0, 0, -0.1);
    this.bowGroup.add(arrowShaft);

    const arrowHead = new THREE.Mesh(
      new THREE.ConeGeometry(0.04, 0.15, 5),
      new THREE.MeshBasicMaterial({ color: 0x10b981 })
    );
    arrowHead.rotation.x = -Math.PI / 2;
    arrowHead.position.set(0, 0, 0.38);
    this.bowGroup.add(arrowHead);

    const bowLight = new THREE.PointLight(0x10b981, 1.0, 3.0);
    bowLight.position.set(0, 0, 0.2);
    this.bowGroup.add(bowLight);

    this.bowGroup.position.set(0.28, -0.32, -0.65);
    this.bowGroup.rotation.set(0.15, -0.2, -0.1);
    this.bowGroup.visible = false;
    this.weaponGroup.add(this.bowGroup);
    this.weaponMeshes['bow'] = this.bowGroup;

    // ==========================================
    // 7. Imperial Piercing Spear
    // ==========================================
    this.spearGroup = new THREE.Group();
    const spearShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.035, 2.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e1510, roughness: 0.85 })
    );
    spearShaft.position.y = 0.6;
    this.spearGroup.add(spearShaft);

    const spearCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.15, 8), guardMat);
    spearCollar.position.y = 1.7;
    this.spearGroup.add(spearCollar);

    const spearCrossbar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.06), guardMat);
    spearCrossbar.position.y = 1.72;
    this.spearGroup.add(spearCrossbar);

    const spearBladeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.15 });
    const spearBlade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 4), spearBladeMat);
    spearBlade.position.y = 2.05;
    this.spearGroup.add(spearBlade);

    const spearRune = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.45, 0.09), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    spearRune.position.y = 2.05;
    this.spearGroup.add(spearRune);

    const spearLight = new THREE.PointLight(0x38bdf8, 1.1, 3.2);
    spearLight.position.set(0, 2.05, 0.1);
    this.spearGroup.add(spearLight);

    this.spearGroup.position.set(0.32, -0.35, -0.65);
    this.spearGroup.rotation.set(0.2, -0.15, -0.1);
    this.spearGroup.visible = false;
    this.weaponGroup.add(this.spearGroup);
    this.weaponMeshes['spear'] = this.spearGroup;

    // ==========================================
    // 8. Infernal Dragonblade
    // ==========================================
    this.dragonbladeGroup = new THREE.Group();
    const dragonObsidianMat = new THREE.MeshStandardMaterial({ color: 0x171212, metalness: 0.85, roughness: 0.25 });
    const dragonFlameMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });

    const dBlade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.45, 0.035), dragonObsidianMat);
    dBlade.position.y = 0.72;
    this.dragonbladeGroup.add(dBlade);

    const dCore = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.3, 0.045), dragonFlameMat);
    dCore.position.y = 0.72;
    this.dragonbladeGroup.add(dCore);

    // Serrated dragon teeth on blade back
    for (let t = 0; t < 5; t++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 3), dragonObsidianMat);
      tooth.position.set(-0.08, 0.35 + t * 0.22, 0);
      tooth.rotation.z = Math.PI / 2;
      this.dragonbladeGroup.add(tooth);
    }

    const dragonGuardMat = new THREE.MeshStandardMaterial({ color: 0x831843, metalness: 0.9, roughness: 0.2 });
    const dGuard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.12), dragonGuardMat);
    dGuard.position.y = 0.03;
    this.dragonbladeGroup.add(dGuard);

    const dGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.32, 8), gripMat);
    dGrip.position.y = -0.16;
    this.dragonbladeGroup.add(dGrip);

    const dPommel = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), dragonFlameMat);
    dPommel.position.y = -0.34;
    this.dragonbladeGroup.add(dPommel);

    const dragonLight = new THREE.PointLight(0xff3b00, 1.4, 3.5);
    dragonLight.position.set(0, 0.72, 0.12);
    this.dragonbladeGroup.add(dragonLight);

    this.dragonbladeGroup.position.set(0.32, -0.35, -0.65);
    this.dragonbladeGroup.rotation.set(0.2, -0.15, -0.1);
    this.dragonbladeGroup.visible = false;
    this.weaponGroup.add(this.dragonbladeGroup);
    this.weaponMeshes['dragonblade'] = this.dragonbladeGroup;

    this.scene.add(this.weaponGroup);
  }

  // Attack Trigger: attacks with the active equipped weapon!
  attack(enemies, particleSystem) {
    if (this.attackCooldown > 0) return;
    const def = this.weaponDefs[this.activeWeapon] || this.weaponDefs['sword'];

    this.isAttacking = true;
    this.attackProgress = 0;
    this.attackCooldown = def.cooldown;

    // Elemental Burst Attack: Releases Elemental Wave Projectile
    if (def.elementalWave) {
      this.fireElementalWave(def, particleSystem);
    }

    if (def.isArrow) {
      // Elven Longbow: Shoots Piercing Arrow Projectile!
      if (window.AudioSys) window.AudioSys.playBowShoot();

      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const spawnPos = this.camera.position.clone().addScaledVector(forward, 0.7);

      const isCrit = Math.random() < def.critChance;
      const baseDmg = Math.floor(def.damageMin + Math.random() * (def.damageMax - def.damageMin));
      const finalDmg = Math.floor((isCrit ? baseDmg * def.critMult : baseDmg) * this.damageMultiplier);

      const arrow = new Arrow(this.scene, spawnPos, forward, finalDmg, isCrit);
      if (window.GameProjectiles) window.GameProjectiles.push(arrow);

      this.camera.rotation.z += (Math.random() - 0.5) * 0.02;
    } else if (def.isRanged) {
      // Arcane Staff: Free Magic Orb Projectile Attack!
      if (window.AudioSys) window.AudioSys.playStaffBlast();

      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const spawnPos = this.camera.position.clone().addScaledVector(forward, 0.7);

      const isCrit = Math.random() < def.critChance;
      const baseDmg = Math.floor(def.damageMin + Math.random() * (def.damageMax - def.damageMin));
      const finalDmg = Math.floor((isCrit ? baseDmg * def.critMult : baseDmg) * this.damageMultiplier);

      const orb = new MagicOrb(this.scene, spawnPos, forward, finalDmg, isCrit);
      if (window.GameProjectiles) window.GameProjectiles.push(orb);

      this.camera.rotation.z += (Math.random() - 0.5) * 0.02;
    } else {
      // Melee Weapons (Elemental Swords, Runic Sword, Axe, Daggers, Hammer, Spear, Dragonblade)
      if (def.id === 'elemental_godblade') {
        if (window.AudioSys) {
          window.AudioSys.playSwordSwing();
          window.AudioSys.playElementalSlash('primordial');
        }
      } else if (def.id === 'sword_fire') {
        if (window.AudioSys) {
          window.AudioSys.playSwordSwing();
          window.AudioSys.playElementalSlash('fire');
        }
      } else if (def.id === 'sword_ice') {
        if (window.AudioSys) {
          window.AudioSys.playSwordSwing();
          window.AudioSys.playElementalSlash('ice');
        }
      } else if (def.id === 'sword_thunder') {
        if (window.AudioSys) {
          window.AudioSys.playSwordSwing();
          window.AudioSys.playElementalSlash('thunder');
        }
      } else if (def.id === 'axe') {
        if (window.AudioSys) window.AudioSys.playAxeSwing();
      } else if (def.id === 'daggers') {
        if (window.AudioSys) window.AudioSys.playDaggerSwing();
      } else if (def.id === 'hammer') {
        if (window.AudioSys) window.AudioSys.playAxeSwing();
      } else if (def.id === 'spear') {
        if (window.AudioSys) window.AudioSys.playSpearThrust();
      } else if (def.id === 'dragonblade') {
        if (window.AudioSys) window.AudioSys.playFlameBurst();
      } else {
        if (window.AudioSys) window.AudioSys.playSwordSwing();
      }

      const delay = Math.min(160, Math.floor(def.cooldown * 380));
      setTimeout(() => {
        this.checkMeleeHits(enemies, particleSystem, def);
      }, delay);
    }
  }

  // Unleashes crescent elemental blade wave forward in camera aim vector
  fireElementalWave(def, particleSystem) {
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    const spawnPos = this.camera.position.clone().addScaledVector(forward, 0.85);

    const isCrit = Math.random() < def.critChance;
    const minD = def.waveDamageMin || def.damageMin;
    const maxD = def.waveDamageMax || def.damageMax;
    const baseDmg = Math.floor(minD + Math.random() * (maxD - minD));
    const finalDmg = Math.floor((isCrit ? baseDmg * def.critMult : baseDmg) * this.damageMultiplier);

    const wave = new ElementalSlashWave(this.scene, spawnPos, forward, {
      element: def.elementalWave,
      damage: finalDmg,
      isCrit: isCrit,
      piercing: def.piercing
    });
    if (window.GameProjectiles) window.GameProjectiles.push(wave);
    this.camera.rotation.z += (Math.random() - 0.5) * 0.035;
  }

  checkMeleeHits(enemies, particleSystem, def) {
    if (!def) def = this.weaponDefs[this.activeWeapon] || this.weaponDefs['sword'];
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);

    const hitRange = def.range;
    const hitAngle = def.angle;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;

      const toEnemy = e.position.clone().sub(this.position);
      toEnemy.y = 0;
      const dist = toEnemy.length();

      if (dist < hitRange) {
        toEnemy.normalize();
        const angle = forward.angleTo(toEnemy);

        if (angle < hitAngle) {
          const isCrit = Math.random() < def.critChance;
          const baseDmg = Math.floor(def.damageMin + Math.random() * (def.damageMax - def.damageMin));
          const finalDmg = Math.floor((isCrit ? baseDmg * def.critMult : baseDmg) * this.damageMultiplier);

          e.takeDamage(finalDmg, this.position, isCrit, particleSystem);

          // Weapon specific on-hit impacts
          if (def.id === 'elemental_godblade') {
            if (window.AudioSys) window.AudioSys.playSwordHit();
            if (particleSystem) {
              particleSystem.spawnExplosion(e.position, 16);
              particleSystem.spawnIceExplosion(e.position, 14);
              particleSystem.spawnLightningSparks(e.position, 18);
            }
            setTimeout(() => {
              if (!e.isDead) e.takeDamage(Math.floor(finalDmg * 0.3), this.position, false, particleSystem);
            }, 250);
            const originalSpeed = e.speed;
            e.speed = Math.max(0.6, e.speed * 0.35);
            setTimeout(() => { if (!e.isDead) e.speed = originalSpeed; }, 3200);
            for (let j = 0; j < enemies.length; j++) {
              if (j !== i && !enemies[j].isDead && enemies[j].position.distanceTo(e.position) < 4.5) {
                enemies[j].takeDamage(Math.floor(finalDmg * 0.5), e.position, false, particleSystem);
                if (particleSystem) particleSystem.spawnLightningSparks(enemies[j].position, 10);
              }
            }
          } else if (def.id === 'sword_fire') {
            if (window.AudioSys) window.AudioSys.playFlameBurst();
            if (particleSystem) particleSystem.spawnExplosion(e.position, 18);
            setTimeout(() => {
              if (!e.isDead) e.takeDamage(Math.floor(finalDmg * 0.35), this.position, false, particleSystem);
            }, 280);
          } else if (def.id === 'sword_ice') {
            if (window.AudioSys) window.AudioSys.playIceCast();
            if (particleSystem) particleSystem.spawnIceExplosion(e.position, 18);
            const originalSpeed = e.speed;
            e.speed = Math.max(0.8, e.speed * 0.4);
            setTimeout(() => { if (!e.isDead) e.speed = originalSpeed; }, 2800);
          } else if (def.id === 'sword_thunder') {
            if (window.AudioSys) window.AudioSys.playLightningCast();
            if (particleSystem) particleSystem.spawnLightningSparks(e.position, 22);
            for (let j = 0; j < enemies.length; j++) {
              if (j !== i && !enemies[j].isDead && enemies[j].position.distanceTo(e.position) < 4.0) {
                enemies[j].takeDamage(Math.floor(finalDmg * 0.45), e.position, false, particleSystem);
              }
            }
          } else if (def.id === 'hammer') {
            if (window.AudioSys) window.AudioSys.playHammerImpact();
            if (particleSystem) particleSystem.spawnLightningSparks(e.position, 22);

            // Ground Shockwave: damages all other nearby enemies!
            for (let j = 0; j < enemies.length; j++) {
              if (j !== i && !enemies[j].isDead && enemies[j].position.distanceTo(e.position) < 3.8) {
                enemies[j].takeDamage(Math.floor(finalDmg * 0.5), e.position, false, particleSystem);
              }
            }
          } else if (def.id === 'axe') {
            if (window.AudioSys) window.AudioSys.playSwordHit();
            const knockDir = e.position.clone().sub(this.position).normalize();
            e.position.addScaledVector(knockDir, 0.6);
          } else if (def.id === 'spear') {
            if (window.AudioSys) window.AudioSys.playSwordHit();
            if (particleSystem) particleSystem.spawnSparks(e.position, 12);
          } else if (def.id === 'dragonblade') {
            if (window.AudioSys) window.AudioSys.playFlameBurst();
            if (particleSystem) particleSystem.spawnExplosion(e.position, 16);
            setTimeout(() => {
              if (!e.isDead) e.takeDamage(Math.floor(finalDmg * 0.35), this.position, false, particleSystem);
            }, 300);
          } else {
            if (window.AudioSys) window.AudioSys.playSwordHit();
          }

          // Camera impact shake
          this.camera.rotation.z += (Math.random() - 0.5) * (def.id === 'elemental_godblade' ? 0.08 : (def.id === 'hammer' || def.id === 'axe' || def.id === 'dragonblade' ? 0.07 : 0.035));

          // Only hit first enemy unless weapon pierces or does aoe
          if (!def.piercing && def.id !== 'hammer' && def.id !== 'dragonblade' && def.id !== 'elemental_godblade') {
            break;
          }
        }
      }
    }
  }

  // Cast Spells by Type (Triggered directly via Number Keys 1, 2, 3)
  castSpell(spellType, projectiles, particleSystem) {
    if (this.spellCooldown > 0) return false;

    if (spellType === 'fireball') {
      if (this.mp < 25) {
        if (window.ShowBanner) window.ShowBanner('Mana insuficiente para Bola de Fogo! (25 MP)');
        return false;
      }
      this.mp -= 25;
      this.spellCooldown = 0.45;
      AudioSys.playFireballCast();

      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const spawnPos = this.camera.position.clone().add(forward.clone().multiplyScalar(0.8));
      projectiles.push(new Fireball(this.scene, spawnPos, forward));
      if (window.ShowBanner) window.ShowBanner('🔥 Bola de Fogo Arcana!');
      return true;
    } else if (spellType === 'ice') {
      if (this.mp < 20) {
        if (window.ShowBanner) window.ShowBanner('Mana insuficiente para Lança de Gelo! (20 MP)');
        return false;
      }
      this.mp -= 20;
      this.spellCooldown = 0.4;
      AudioSys.playIceCast();

      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const spawnPos = this.camera.position.clone().add(forward.clone().multiplyScalar(0.8));
      projectiles.push(new IceShard(this.scene, spawnPos, forward));
      if (window.ShowBanner) window.ShowBanner('❄️ Lança de Gelo Glacial!');
      return true;
    } else if (spellType === 'lightning') {
      if (this.mp < 30) {
        if (window.ShowBanner) window.ShowBanner('Mana insuficiente para Raio! (30 MP)');
        return false;
      }
      this.mp -= 30;
      this.spellCooldown = 0.55;
      AudioSys.playLightningCast();

      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const spawnPos = this.camera.position.clone().add(forward.clone().multiplyScalar(0.8));
      projectiles.push(new LightningBolt(this.scene, spawnPos, forward));
      if (window.ShowBanner) window.ShowBanner('⚡ Raio da Tempestade!');
      return true;
    }
    return false;
  }

  // Consume Health Potion
  drinkHealthPotion(particleSystem) {
    if (this.healthPotions <= 0 || this.hp >= this.maxHp) return false;
    this.healthPotions--;
    this.hp = Math.min(this.maxHp, this.hp + 45);
    AudioSys.playHeal();
    particleSystem.spawnAura(this.position, 0x2ed573);
    return true;
  }

  // Consume Mana Potion
  drinkManaPotion(particleSystem) {
    if (this.manaPotions <= 0 || this.mp >= this.maxMp) return false;
    this.manaPotions--;
    this.mp = Math.min(this.maxMp, this.mp + 50);
    AudioSys.playHeal();
    particleSystem.spawnAura(this.position, 0x3a86ff);
    return true;
  }

  // Receive damage from enemy
  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    AudioSys.playPlayerHurt();

    const vignette = document.getElementById('vignette');
    if (vignette) {
      vignette.classList.add('damaged');
      setTimeout(() => vignette.classList.remove('damaged'), 350);
    }
  }

  // Handle dungeon wall collisions with smooth continuous Circle-to-AABB Pushout
  resolveCollisions(nextX, nextZ) {
    const ts = this.dungeon.tileSize;
    const grid = this.dungeon.collisionGrid;
    const r = this.radius;

    let px = nextX;
    let pz = nextZ;

    // Run 2 iterations for corner pushout stability
    for (let iter = 0; iter < 2; iter++) {
      const curGx = Math.floor((px + ts / 2) / ts);
      const curGz = Math.floor((pz + ts / 2) / ts);

      // Check surrounding 3x3 tiles
      for (let gz = curGz - 1; gz <= curGz + 1; gz++) {
        for (let gx = curGx - 1; gx <= curGx + 1; gx++) {
          if (
            gx < 0 || gx >= this.dungeon.gridWidth ||
            gz < 0 || gz >= this.dungeon.gridHeight ||
            grid[gz][gx] > 0
          ) {
            // Box bounds of solid tile
            const minX = gx * ts - ts / 2;
            const maxX = gx * ts + ts / 2;
            const minZ = gz * ts - ts / 2;
            const maxZ = gz * ts + ts / 2;

            // Closest point on box to circle center
            const cx = Math.max(minX, Math.min(px, maxX));
            const cz = Math.max(minZ, Math.min(pz, maxZ));

            const diffX = px - cx;
            const diffZ = pz - cz;
            const distSq = diffX * diffX + diffZ * diffZ;

            if (distSq < r * r) {
              const dist = Math.sqrt(distSq);
              if (dist > 0.0001) {
                const overlap = r - dist;
                px += (diffX / dist) * overlap;
                pz += (diffZ / dist) * overlap;
              } else {
                // Inside solid: push away from cell center
                const cellCenterX = gx * ts;
                const cellCenterZ = gz * ts;
                const awayX = px - cellCenterX || 0.1;
                const awayZ = pz - cellCenterZ || 0.1;
                const awayLen = Math.hypot(awayX, awayZ) || 1;
                px += (awayX / awayLen) * (r * 0.6);
                pz += (awayZ / awayLen) * (r * 0.6);
              }
            }
          }
        }
      }
    }

    this.position.x = px;
    this.position.z = pz;
  }

  // Teleport player to the nearest safe, open walkable tile (Emergency Unstuck)
  unstuck(particleSystem) {
    const ts = this.dungeon.tileSize;
    const grid = this.dungeon.collisionGrid;
    const curGx = Math.floor((this.position.x + ts / 2) / ts);
    const curGz = Math.floor((this.position.z + ts / 2) / ts);

    let bestTile = null;
    let bestDist = Infinity;

    // Search in expanding spiral rings up to 5 tiles away
    for (let r = 0; r <= 5; r++) {
      for (let dz = -r; dz <= r; dz++) {
        for (let dx = -r; dx <= r; dx++) {
          const gx = curGx + dx;
          const gz = curGz + dz;

          if (
            gx >= 0 && gx < this.dungeon.gridWidth &&
            gz >= 0 && gz < this.dungeon.gridHeight &&
            grid[gz][gx] === 0 // completely clear floor
          ) {
            const tileCenterX = gx * ts;
            const tileCenterZ = gz * ts;
            const dist = Math.hypot(this.position.x - tileCenterX, this.position.z - tileCenterZ);

            if (dist < bestDist) {
              bestDist = dist;
              bestTile = { x: tileCenterX, z: tileCenterZ };
            }
          }
        }
      }
      if (bestTile) break; // Found nearest safe walkable spot
    }

    if (bestTile) {
      this.position.x = bestTile.x;
      this.position.z = bestTile.z;
      this.position.y = 1.6;

      if (particleSystem) {
        particleSystem.spawnAura(this.position, 0x00f2fe);
      }
      if (AudioSys) {
        AudioSys.playHeal();
      }
      if (window.ShowBanner) {
        window.ShowBanner('🆘 Personagem destravado para área segura!');
      }
      return true;
    }
    return false;
  }

  update(delta, input) {
    // Cooldowns
    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.spellCooldown > 0) this.spellCooldown -= delta;

    // Mana & Stamina natural regeneration
    if (this.mp < this.maxMp) {
      this.mp = Math.min(this.maxMp, this.mp + delta * 4);
    }

    if (!this.isSprinting && this.stamina < this.maxStamina) {
      this.stamina = Math.min(this.maxStamina, this.stamina + delta * 15);
    }

    // Handle Movement
    const moveZ = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
    const moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const isMoving = moveZ !== 0 || moveX !== 0;

    // Sprinting logic
    this.isSprinting = input.sprint && isMoving && this.stamina > 10;
    if (this.isSprinting) {
      this.stamina = Math.max(0, this.stamina - delta * 25);
    }

    let moveSpeed = this.speed * (this.isSprinting ? this.sprintMultiplier : 1.0);
    // Weapon passive speed modifier (e.g. Daggers +15% speed)
    const activeDef = this.weaponDefs[this.activeWeapon];
    if (activeDef && activeDef.speedBonus) {
      moveSpeed *= activeDef.speedBonus;
    }

    if (isMoving) {
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();

      const right = new THREE.Vector3();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      const moveDir = forward.clone().multiplyScalar(moveZ).add(right.clone().multiplyScalar(moveX)).normalize();
      const nextX = this.position.x + moveDir.x * moveSpeed * delta;
      const nextZ = this.position.z + moveDir.z * moveSpeed * delta;

      this.resolveCollisions(nextX, nextZ);

      // Footstep sound & Head bobbing
      AudioSys.playFootstep();
      this.bobTimer += delta * (this.isSprinting ? 14 : 9);
    } else {
      this.bobTimer += delta * 2;
    }

    // Camera positioning
    const bobY = Math.sin(this.bobTimer) * (isMoving ? this.bobAmount : 0.015);

    if (this.viewMode === 'first') {
      this.camera.position.set(this.position.x, this.position.y + bobY, this.position.z);
      // Sword attached to camera
      this.weaponGroup.position.copy(this.camera.position);
      this.weaponGroup.quaternion.copy(this.camera.quaternion);
    } else {
      // Third-person mode
      const backOffset = new THREE.Vector3(0, 1.8, 3.2);
      backOffset.applyQuaternion(this.camera.quaternion);
      this.camera.position.copy(this.position).add(backOffset);

      this.weaponGroup.position.copy(this.position).add(new THREE.Vector3(0.3, 0.8, 0));
      this.weaponGroup.quaternion.copy(this.camera.quaternion);
    }

    // Dynamic Weapon Attack Animation
    const currentMesh = this.weaponMeshes[this.activeWeapon] || this.swordGroup;

    if (this.isAttacking) {
      const def = this.weaponDefs[this.activeWeapon] || this.weaponDefs['sword'];
      const animSpeed = 1.0 / Math.max(0.18, def.cooldown * 0.9);
      this.attackProgress += delta * animSpeed;
      if (this.attackProgress >= 1) {
        this.attackProgress = 1;
        this.isAttacking = false;
      }

      if (this.activeWeapon === 'axe') {
        const chop = Math.sin(this.attackProgress * Math.PI) * 1.5;
        currentMesh.rotation.x = 0.2 + chop * 1.1;
        currentMesh.rotation.z = -0.15 - chop * 0.2;
        currentMesh.position.y = -0.35 - chop * 0.2;
        currentMesh.position.z = -0.65 - chop * 0.35;
      } else if (this.activeWeapon === 'daggers') {
        const stab = Math.sin(this.attackProgress * Math.PI) * 0.35;
        currentMesh.position.z = -0.65 - stab;
        currentMesh.rotation.z = -0.1 + Math.sin(this.attackProgress * Math.PI * 2) * 0.25;
      } else if (this.activeWeapon === 'hammer') {
        const slam = Math.sin(this.attackProgress * Math.PI) * 1.6;
        currentMesh.rotation.x = 0.2 + slam * 1.2;
        currentMesh.position.y = -0.35 - slam * 0.25;
        currentMesh.position.z = -0.65 - slam * 0.25;
      } else if (this.activeWeapon === 'staff') {
        const thrust = Math.sin(this.attackProgress * Math.PI) * 0.4;
        currentMesh.position.z = -0.65 - thrust;
        currentMesh.rotation.x = 0.2 + thrust * 0.5;
      } else if (this.activeWeapon === 'bow') {
        const draw = Math.sin(this.attackProgress * Math.PI) * 0.3;
        currentMesh.position.z = -0.65 + draw * 0.35;
        currentMesh.rotation.y = -0.15 + draw * 0.25;
      } else if (this.activeWeapon === 'spear') {
        const thrust = Math.sin(this.attackProgress * Math.PI) * 0.65;
        currentMesh.position.z = -0.65 - thrust;
        currentMesh.rotation.x = 0.2 + thrust * 0.25;
      } else if (this.activeWeapon === 'dragonblade') {
        const sweep = Math.sin(this.attackProgress * Math.PI) * 1.4;
        currentMesh.rotation.z = -0.15 - sweep * 1.1;
        currentMesh.rotation.x = 0.2 + sweep * 0.7;
        currentMesh.position.x = 0.32 - sweep * 0.3;
        currentMesh.position.z = -0.65 - sweep * 0.25;
      } else if (this.activeWeapon === 'elemental_godblade') {
        const sweep = Math.sin(this.attackProgress * Math.PI) * 1.5;
        currentMesh.rotation.z = -0.15 - sweep * 1.3;
        currentMesh.rotation.x = 0.2 + sweep * 0.9;
        currentMesh.position.x = 0.32 - sweep * 0.35;
        currentMesh.position.z = -0.65 - sweep * 0.28;
      } else if (this.activeWeapon === 'sword_fire' || this.activeWeapon === 'sword_ice' || this.activeWeapon === 'sword_thunder') {
        const sweep = Math.sin(this.attackProgress * Math.PI) * 1.35;
        currentMesh.rotation.z = -0.12 - sweep * 1.15;
        currentMesh.rotation.x = 0.2 + sweep * 0.85;
        currentMesh.position.x = 0.32 - sweep * 0.32;
        currentMesh.position.z = -0.65 - sweep * 0.22;
      } else {
        // Sword: Dynamic arc slash swing
        const slashAngle = Math.sin(this.attackProgress * Math.PI) * 1.2;
        currentMesh.rotation.z = -0.1 - slashAngle;
        currentMesh.rotation.x = 0.2 + slashAngle * 0.8;
        currentMesh.position.x = 0.32 - slashAngle * 0.3;
        currentMesh.position.z = -0.65 - slashAngle * 0.2;
      }
    } else {
      // Idle weapon breathing sway
      const idleBob = Math.sin(this.bobTimer * 0.5) * 0.02;
      currentMesh.position.set(0.32, -0.35 + idleBob, -0.65);
      currentMesh.rotation.set(0.2, -0.15, -0.1);
    }
  }
}

// 3D Skeleton AI Enemy
class SkeletonEnemy {
  constructor(scene, x, z, isBoss = false) {
    this.scene = scene;
    this.isBoss = isBoss;
    this.position = new THREE.Vector3(x, 1.4, z);
    this.startPos = this.position.clone();

    this.maxHp = isBoss ? 350 : 80;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = isBoss ? 2.8 : 3.4;
    this.attackRange = isBoss ? 3.0 : 2.2;
    this.attackCooldown = 0;
    this.aggroRadius = isBoss ? 16 : 10;
    this.hasAggro = false;

    this.hurtTimer = 0;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const boneMat = new THREE.MeshStandardMaterial({
      color: this.isBoss ? 0xb5804c : 0xd8d8d0,
      roughness: 0.65,
      metalness: 0.2
    });

    const scale = this.isBoss ? 1.6 : 1.0;

    // Skull
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.35 * scale, 0.4 * scale, 0.35 * scale), boneMat);
    skull.position.y = 0.8 * scale;
    this.group.add(skull);

    // Glowing Demon Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: this.isBoss ? 0xff0033 : 0xff3300 });
    const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 6, 6), eyeMat);
    eyeLeft.position.set(-0.09 * scale, 0.82 * scale, 0.18 * scale);
    this.group.add(eyeLeft);

    const eyeRight = new THREE.Mesh(new THREE.SphereGeometry(0.06 * scale, 6, 6), eyeMat);
    eyeRight.position.set(0.09 * scale, 0.82 * scale, 0.18 * scale);
    this.group.add(eyeRight);

    // Spine & Ribcage
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * scale, 0.2 * scale, 0.6 * scale, 6), boneMat);
    rib.position.y = 0.35 * scale;
    this.group.add(rib);

    // Skeleton Blade Arm
    const weaponMat = new THREE.MeshStandardMaterial({
      color: this.isBoss ? 0x8b0000 : 0x777788,
      metalness: 0.8,
      roughness: 0.3
    });
    this.blade = new THREE.Mesh(new THREE.BoxGeometry(0.08 * scale, 1.0 * scale, 0.04 * scale), weaponMat);
    this.blade.position.set(0.38 * scale, 0.3 * scale, 0.3 * scale);
    this.blade.rotation.x = Math.PI / 4;
    this.group.add(this.blade);

    // Boss Horns/Crown
    if (this.isBoss) {
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.3 * scale, 0.4 * scale, 5), crownMat);
      crown.position.y = 1.15 * scale;
      this.group.add(crown);

      // Boss Red Aura Light
      const bossLight = new THREE.PointLight(0xff0022, 1.8, 6);
      bossLight.position.y = 1.0 * scale;
      this.group.add(bossLight);
    }

    // 3D Floating Health Bar over monster head
    this.hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2 * scale, 0.14 * scale),
      new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
    );
    this.hpBarBg.position.y = 1.35 * scale;
    this.group.add(this.hpBarBg);

    this.hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18 * scale, 0.12 * scale),
      new THREE.MeshBasicMaterial({ color: this.isBoss ? 0xff2200 : 0x22c55e, side: THREE.DoubleSide })
    );
    this.hpBarFill.position.set(0, 1.35 * scale, 0.01);
    this.group.add(this.hpBarFill);

    this.boneMat = boneMat;
    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;

    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;

    // Floating text
    this.spawnDamageNumber(amount, isCrit);

    // Hit sparks
    particleSystem.spawnHitSparks(this.position.clone().add(new THREE.Vector3(0, 0.5, 0)), true);

    // Red emissive flash
    this.boneMat.emissive.setHex(0xff0000);

    // Knockback
    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.45);

    if (this.hp <= 0) {
      this.die(particleSystem);
    }
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 1.5;

    // Disintegration sparks
    particleSystem.spawnExplosion(this.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 35);

    if (window.PlayerRef) {
      const expReward = this.isBoss ? 120 : 35;
      const goldReward = this.isBoss ? 75 : 20;
      window.PlayerRef.gold += goldReward;
      window.PlayerRef.addExp(expReward);

      // Guaranteed or high-chance key drop
      if (window.GameDungeon && (window.PlayerRef.ironKeys === 0 || Math.random() < 0.35)) {
        window.GameDungeon.createPickup(this.position.x, this.position.z, Math.random() < 0.25 ? 'key_bag' : 'iron_key');
      }
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;

    // Project 3D position to 2D screen
    const screenPos = this.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    screenPos.project(window.GameCamera);

    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.rotation.x += delta * 2;
        this.group.position.y -= delta * 1.2;
        if (this.deathTimer <= 0) {
          this.scene.remove(this.group);
        }
      }
      return;
    }

    // Hurt flash reset
    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.boneMat.emissive.setHex(0x000000);
      }
    }

    // Face camera for health bar
    this.hpBarBg.lookAt(player.camera.position);
    this.hpBarFill.lookAt(player.camera.position);

    // Update HP bar scale
    const hpPct = Math.max(0, this.hp / this.maxHp);
    this.hpBarFill.scale.x = hpPct;

    // Distance to player
    const dist = this.position.distanceTo(player.position);

    if (dist < this.aggroRadius) {
      if (!this.hasAggro) {
        this.hasAggro = true;
        AudioSys.playMonsterRoar();
      }

      // Turn towards player
      const lookTarget = player.position.clone();
      lookTarget.y = this.position.y;
      this.group.lookAt(lookTarget);

      if (dist > this.attackRange) {
        // Move towards player
        const moveDir = player.position.clone().sub(this.position).normalize();
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.copy(this.position);
      } else {
        // Attack player
        if (this.attackCooldown <= 0) {
          this.attackCooldown = this.isBoss ? 1.5 : 1.2;
          const dmg = this.isBoss ? Math.floor(25 + Math.random() * 15) : Math.floor(10 + Math.random() * 8);
          player.takeDamage(dmg);

          // Attack animation slash
          this.blade.rotation.x = Math.PI * 0.8;
          setTimeout(() => {
            if (this.blade) this.blade.rotation.x = Math.PI / 4;
          }, 300);
        }
      }
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
    }
  }
}

// 3D Fireball Spell Projectile
class Fireball {
  constructor(scene, position, direction) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.speed = 18;
    this.life = 3.0;
    this.isDead = false;

    // Fiery glowing orb mesh
    const geo = new THREE.SphereGeometry(0.22, 12, 12);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffaa22 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);

    // Dynamic light illuminates walls as fireball travels
    this.light = new THREE.PointLight(0xff5500, 2.8, 8);
    this.mesh.add(this.light);

    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    // Move
    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    // Wall collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);

    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Enemy collision
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;

      if (this.position.distanceTo(e.position) < 1.4) {
        // Fireball direct hit + AOE explosion!
        e.takeDamage(65, this.position, true, particleSystem);
        this.destroy(particleSystem);
        return;
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;

    AudioSys.playExplosion();
    particleSystem.spawnExplosion(this.position, 40);

    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

// 3D Ice Shard Spell Projectile (Glacial Magic)
class IceShard {
  constructor(scene, position, direction) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.speed = 22;
    this.life = 2.5;
    this.isDead = false;

    // Crystalline spike mesh
    const geo = new THREE.ConeGeometry(0.18, 0.7, 5);
    const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);
    this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.direction);

    // Cyan glowing light
    this.light = new THREE.PointLight(0x0284c7, 2.2, 7);
    this.mesh.add(this.light);

    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    // Wall collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);

    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Enemy collision
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;

      if (this.position.distanceTo(e.position) < 1.3) {
        // Freeze damage + slow
        e.takeDamage(48, this.position, false, particleSystem);
        e.speed = Math.max(1.2, e.speed * 0.55); // Slow down
        setTimeout(() => {
          if (e && !e.isDead) e.speed = e.isBoss ? 2.8 : 3.4;
        }, 2500);
        this.destroy(particleSystem);
        return;
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;

    particleSystem.spawnIceExplosion(this.position, 25);
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

// 3D Lightning Bolt Spell Projectile (Storm Magic)
class LightningBolt {
  constructor(scene, position, direction) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.speed = 30;
    this.life = 2.0;
    this.isDead = false;

    // Glowing beam cylinder
    const geo = new THREE.CylinderGeometry(0.08, 0.08, 1.2, 5);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfff066 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);
    this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.direction);

    // Yellow lightning light
    this.light = new THREE.PointLight(0xfacc15, 3.0, 9);
    this.mesh.add(this.light);

    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    // Wall collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);

    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Enemy collision (Pierces through or bursts)
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;

      if (this.position.distanceTo(e.position) < 1.4) {
        // High electric damage!
        e.takeDamage(75, this.position, true, particleSystem);
        this.destroy(particleSystem);
        return;
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;

    particleSystem.spawnLightningSparks(this.position, 25);
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

// 3D Orc Warrior AI Enemy
class OrcEnemy {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'orc';
    this.position = new THREE.Vector3(x, 1.4, z);
    this.startPos = this.position.clone();

    this.maxHp = 140;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 2.8;
    this.attackRange = 2.4;
    this.attackCooldown = 0;
    this.aggroRadius = 13;
    this.hasAggro = false;

    this.isEnraged = false;
    this.hurtTimer = 0;
    this.walkAnimTimer = 0;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Greenish Orc Skin
    this.skinMat = new THREE.MeshStandardMaterial({
      color: 0x3d6332,
      roughness: 0.75,
      metalness: 0.1
    });

    // Dark Iron Armor / Spikes
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x24272c,
      roughness: 0.5,
      metalness: 0.8
    });

    const leatherMat = new THREE.MeshStandardMaterial({
      color: 0x422616,
      roughness: 0.85
    });

    // Muscular Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.75, 0.45), this.skinMat);
    torso.position.y = 0.5;
    this.group.add(torso);

    // Iron Chestplate Armor
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.55, 0.48), armorMat);
    chestPlate.position.set(0, 0.55, 0.02);
    this.group.add(chestPlate);

    // Leather Belt
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.47), leatherMat);
    belt.position.set(0, 0.18, 0.02);
    this.group.add(belt);

    // Orc Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.42), this.skinMat);
    head.position.set(0, 1.05, 0.06);
    this.group.add(head);

    // Lower Jaw & Tusks (Iconic Orc Feature)
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.22), this.skinMat);
    jaw.position.set(0, 0.88, 0.22);
    this.group.add(jaw);

    const tuskMat = new THREE.MeshStandardMaterial({ color: 0xeeeedd, roughness: 0.4 });
    const tuskLeft = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), tuskMat);
    tuskLeft.position.set(-0.14, 1.02, 0.28);
    tuskLeft.rotation.x = -Math.PI * 0.1;
    this.group.add(tuskLeft);

    const tuskRight = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 5), tuskMat);
    tuskRight.position.set(0.14, 1.02, 0.28);
    tuskRight.rotation.x = -Math.PI * 0.1;
    this.group.add(tuskRight);

    // Glowing Yellow/Red Orc Eyes
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0xffcc00 });
    const eyeLeft = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), this.eyeMat);
    eyeLeft.position.set(-0.12, 1.12, 0.26);
    this.group.add(eyeLeft);

    const eyeRight = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), this.eyeMat);
    eyeRight.position.set(0.12, 1.12, 0.26);
    this.group.add(eyeRight);

    // Spiked Iron Pauldrons (Shoulders)
    const pauldronLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.35), armorMat);
    pauldronLeft.position.set(-0.52, 0.85, 0);
    this.group.add(pauldronLeft);

    const pauldronRight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.35), armorMat);
    pauldronRight.position.set(0.52, 0.85, 0);
    this.group.add(pauldronRight);

    const spikeMat = new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.9, roughness: 0.3 });
    const spikeL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 5), spikeMat);
    spikeL.position.set(-0.52, 1.02, 0);
    this.group.add(spikeL);

    const spikeR = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 5), spikeMat);
    spikeR.position.set(0.52, 1.02, 0);
    this.group.add(spikeR);

    // Left Arm with Round Iron Shield
    this.shieldArm = new THREE.Group();
    this.shieldArm.position.set(-0.46, 0.5, 0.15);
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 12), armorMat);
    shield.rotation.x = Math.PI / 2;
    this.shieldArm.add(shield);
    const shieldBoss = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 8), spikeMat);
    shieldBoss.position.set(0, 0, 0.12);
    shieldBoss.rotation.x = Math.PI / 2;
    this.shieldArm.add(shieldBoss);
    this.group.add(this.shieldArm);

    // Right Arm with Heavy Battle Axe
    this.weaponArm = new THREE.Group();
    this.weaponArm.position.set(0.52, 0.5, 0.1);

    const handleMat = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.9 });
    const axeHaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.25, 6), handleMat);
    axeHaft.position.set(0, 0.25, 0.2);
    axeHaft.rotation.x = Math.PI / 3;
    this.weaponArm.add(axeHaft);

    const bladeMat = new THREE.MeshStandardMaterial({ color: 0x777984, metalness: 0.85, roughness: 0.25 });
    const axeBladeL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.05), bladeMat);
    axeBladeL.position.set(0.18, 0.62, 0.42);
    axeBladeL.rotation.x = Math.PI / 3;
    this.weaponArm.add(axeBladeL);

    const axeBladeR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.05), bladeMat);
    axeBladeR.position.set(-0.16, 0.62, 0.42);
    axeBladeR.rotation.x = Math.PI / 3;
    this.weaponArm.add(axeBladeR);

    this.group.add(this.weaponArm);

    // Floating HP Bar
    this.hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
    );
    this.hpBarBg.position.y = 1.6;
    this.group.add(this.hpBarBg);

    this.hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.28, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide })
    );
    this.hpBarFill.position.set(0, 1.6, 0.01);
    this.group.add(this.hpBarFill);

    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;

    this.spawnDamageNumber(amount, isCrit);
    particleSystem.spawnHitSparks(this.position.clone().add(new THREE.Vector3(0, 0.7, 0)), true);
    this.skinMat.emissive.setHex(0xff0000);

    // Knockback
    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.35);

    // Berserk Enrage at low health
    if (this.hp <= this.maxHp * 0.45 && !this.isEnraged) {
      this.isEnraged = true;
      this.speed = 3.8;
      this.eyeMat.color.setHex(0xff0000);
      if (window.AudioSys) window.AudioSys.playOrcRoar();
      if (window.ShowBanner) window.ShowBanner('⚔️ O Orc entrou em Fúria!');
    }

    if (this.hp <= 0) {
      this.die(particleSystem);
    }
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 1.8;
    particleSystem.spawnExplosion(this.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 30);
    if (window.PlayerRef) {
      window.PlayerRef.gold += 35 + Math.floor(Math.random() * 25);
      window.PlayerRef.addExp(65);

      if (window.GameDungeon && (window.PlayerRef.ironKeys === 0 || Math.random() < 0.45)) {
        window.GameDungeon.createPickup(this.position.x, this.position.z, Math.random() < 0.3 ? 'key_bag' : 'iron_key');
      }
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;

    const screenPos = this.position.clone().add(new THREE.Vector3(0, 1.7, 0));
    screenPos.project(window.GameCamera);
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.rotation.x += delta * 1.5;
        this.group.position.y -= delta * 1.0;
        if (this.deathTimer <= 0) {
          this.scene.remove(this.group);
        }
      }
      return;
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.skinMat.emissive.setHex(this.isEnraged ? 0x440000 : 0x000000);
      }
    }

    this.hpBarBg.lookAt(player.camera.position);
    this.hpBarFill.lookAt(player.camera.position);
    const hpPct = Math.max(0, this.hp / this.maxHp);
    this.hpBarFill.scale.x = hpPct;
    if (this.isEnraged) {
      this.hpBarFill.material.color.setHex(0xdc2626);
    }

    const dist = this.position.distanceTo(player.position);

    if (dist < this.aggroRadius) {
      if (!this.hasAggro) {
        this.hasAggro = true;
        if (window.AudioSys) window.AudioSys.playOrcRoar();
      }

      const lookTarget = player.position.clone();
      lookTarget.y = this.position.y;
      this.group.lookAt(lookTarget);

      if (dist > this.attackRange) {
        const moveDir = player.position.clone().sub(this.position).normalize();
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.copy(this.position);

        this.walkAnimTimer += delta * (this.isEnraged ? 10 : 7);
        this.group.position.y = 1.4 + Math.sin(this.walkAnimTimer) * 0.08;
      } else {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = this.isEnraged ? 0.9 : 1.3;
          const dmg = Math.floor(18 + Math.random() * 12);
          player.takeDamage(dmg);

          if (window.AudioSys) window.AudioSys.playAxeSwing();

          this.weaponArm.rotation.x = Math.PI * 0.7;
          setTimeout(() => {
            if (this.weaponArm) this.weaponArm.rotation.x = 0;
          }, 280);
        }
      }
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
    }
  }
}

// 3D Shambling Undead Zombie AI Enemy
class ZombieEnemy {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'zombie';
    this.position = new THREE.Vector3(x, 1.4, z);
    this.startPos = this.position.clone();

    this.maxHp = 110;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 2.1; // Slower, shambling walk
    this.attackRange = 2.2;
    this.attackCooldown = 0;
    this.aggroRadius = 14;
    this.hasAggro = false;

    this.hurtTimer = 0;
    this.shambleAnimTimer = Math.random() * 10;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Decayed zombie flesh
    this.fleshMat = new THREE.MeshStandardMaterial({
      color: 0x475f42, // Rotting sickly greenish grey
      roughness: 0.85,
      metalness: 0.05
    });

    // Tattered rags / cloth
    const ragsMat = new THREE.MeshStandardMaterial({
      color: 0x272421,
      roughness: 0.9,
      metalness: 0.1
    });

    // 1. Torso in tattered clothes
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.32), ragsMat);
    torso.position.y = 0.45;
    this.group.add(torso);

    // Exposed rib / rotting flesh patch on chest
    const wound = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.05), this.fleshMat);
    wound.position.set(0.1, 0.5, 0.16);
    this.group.add(wound);

    // 2. Head with hollow eerie glowing yellow/red eyes & tilted posture
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.95, 0.05);
    headGroup.rotation.z = 0.12; // Lurching tilted neck
    headGroup.rotation.x = 0.08;

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.42, 0.38), this.fleshMat);
    headGroup.add(head);

    // Rotten Jaw
    const jaw = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.14, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x364832, roughness: 0.9 })
    );
    jaw.position.set(0, -0.22, 0.1);
    headGroup.add(jaw);

    // Glowing Undead Eyes
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 }); // Haunting pale yellow
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), this.eyeMat);
    eyeL.position.set(-0.1, 0.04, 0.2);
    headGroup.add(eyeL);

    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), this.eyeMat);
    eyeR.position.set(0.1, 0.02, 0.2);
    headGroup.add(eyeR);

    this.group.add(headGroup);
    this.headGroup = headGroup;

    // 3. Outstretched Shambling Arms
    this.armLeft = new THREE.Group();
    this.armLeft.position.set(-0.35, 0.65, 0);
    this.armLeft.rotation.x = Math.PI * 0.45;
    this.armLeft.rotation.z = -0.15;
    const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.14), this.fleshMat);
    armLMesh.position.y = -0.28;
    this.armLeft.add(armLMesh);
    const clawL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.08), new THREE.MeshBasicMaterial({ color: 0x273324 }));
    clawL.position.y = -0.65;
    this.armLeft.add(clawL);
    this.group.add(this.armLeft);

    this.armRight = new THREE.Group();
    this.armRight.position.set(0.35, 0.62, 0);
    this.armRight.rotation.x = Math.PI * 0.48;
    this.armRight.rotation.z = 0.12;
    const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.14), this.fleshMat);
    armRMesh.position.y = -0.28;
    this.armRight.add(armRMesh);
    const clawR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 0.08), new THREE.MeshBasicMaterial({ color: 0x273324 }));
    clawR.position.y = -0.65;
    this.armRight.add(clawR);
    this.group.add(this.armRight);

    // 4. Shambling Legs
    const legMat = new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 0.95 });
    this.legLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), legMat);
    this.legLeft.position.set(-0.16, -0.25, 0);
    this.group.add(this.legLeft);

    this.legRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), legMat);
    this.legRight.position.set(0.16, -0.25, 0);
    this.group.add(this.legRight);

    // 5. Floating Health Bar
    this.hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.14),
      new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
    );
    this.hpBarBg.position.y = 1.45;
    this.group.add(this.hpBarBg);

    this.hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x84cc16, side: THREE.DoubleSide }) // Toxic zombie green
    );
    this.hpBarFill.position.set(0, 1.45, 0.01);
    this.group.add(this.hpBarFill);

    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;

    this.spawnDamageNumber(amount, isCrit);
    particleSystem.spawnHitSparks(this.position.clone().add(new THREE.Vector3(0, 0.6, 0)), true);
    this.fleshMat.emissive.setHex(0x880000);

    // Knockback
    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.3);

    if (this.hp <= 0) {
      this.die(particleSystem);
    }
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 1.6;
    if (window.AudioSys) window.AudioSys.playZombieDeath();
    particleSystem.spawnExplosion(this.position.clone().add(new THREE.Vector3(0, 0.5, 0)), 32);

    if (window.PlayerRef) {
      window.PlayerRef.gold += 12 + Math.floor(Math.random() * 14);
      window.PlayerRef.addExp(45);

      if (window.GameDungeon && (window.PlayerRef.ironKeys === 0 || Math.random() < 0.35)) {
        window.GameDungeon.createPickup(this.position.x, this.position.z, 'iron_key');
      }
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;

    const screenPos = this.position.clone().add(new THREE.Vector3(0, 1.6, 0));
    screenPos.project(window.GameCamera);
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.rotation.x += delta * 1.8;
        this.group.position.y -= delta * 1.1;
        if (this.deathTimer <= 0) {
          this.scene.remove(this.group);
        }
      }
      return;
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.fleshMat.emissive.setHex(0x000000);
      }
    }

    this.hpBarBg.lookAt(player.camera.position);
    this.hpBarFill.lookAt(player.camera.position);
    const hpPct = Math.max(0, this.hp / this.maxHp);
    this.hpBarFill.scale.x = hpPct;

    const dist = this.position.distanceTo(player.position);

    if (dist < this.aggroRadius) {
      if (!this.hasAggro) {
        this.hasAggro = true;
        if (window.AudioSys) window.AudioSys.playZombieGroan();
      }

      const lookTarget = player.position.clone();
      lookTarget.y = this.position.y;
      this.group.lookAt(lookTarget);

      if (dist > this.attackRange) {
        const moveDir = player.position.clone().sub(this.position).normalize();
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.copy(this.position);

        // Creepy shambling limp animation
        this.shambleAnimTimer += delta * 4.5;
        this.group.position.y = 1.4 + Math.sin(this.shambleAnimTimer) * 0.09;
        this.group.rotation.z = Math.sin(this.shambleAnimTimer * 0.5) * 0.12;

        // Limbs sway
        this.armLeft.rotation.x = Math.PI * 0.45 + Math.sin(this.shambleAnimTimer) * 0.2;
        this.armRight.rotation.x = Math.PI * 0.48 - Math.sin(this.shambleAnimTimer) * 0.2;
        this.legLeft.rotation.x = Math.sin(this.shambleAnimTimer) * 0.35;
        this.legRight.rotation.x = -Math.sin(this.shambleAnimTimer) * 0.35;
      } else {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.35;
          const dmg = Math.floor(16 + Math.random() * 10);
          player.takeDamage(dmg);

          if (window.AudioSys) window.AudioSys.playZombieAttack();

          // Lunging bite/claw animation
          this.armLeft.rotation.x = Math.PI * 0.7;
          this.armRight.rotation.x = Math.PI * 0.7;
          setTimeout(() => {
            if (this.armLeft) this.armLeft.rotation.x = Math.PI * 0.45;
            if (this.armRight) this.armRight.rotation.x = Math.PI * 0.48;
          }, 320);
        }
      }
    }

    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
    }
  }
}

// 3D Dragon Fireball Projectile (Enemy attack)
class DragonFireball {
  constructor(scene, position, targetPos) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = targetPos.clone().sub(position).normalize();
    this.speed = 14;
    this.life = 3.5;
    this.isDead = false;

    const geo = new THREE.SphereGeometry(0.38, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color: 0xff3300 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);

    this.light = new THREE.PointLight(0xff4400, 3.5, 9);
    this.mesh.add(this.light);
    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;
    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    // Particle flame trail
    if (particleSystem && Math.random() < 0.6) {
      particleSystem.spawnExplosion(this.position, 2);
    }

    // Dungeon Wall collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);
    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Hit player
    if (window.PlayerRef) {
      const pDist = this.position.distanceTo(window.PlayerRef.position);
      if (pDist < 1.4) {
        const dmg = Math.floor(24 + Math.random() * 12);
        window.PlayerRef.takeDamage(dmg);
        this.destroy(particleSystem);
        return;
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;
    if (window.AudioSys) window.AudioSys.playExplosion();
    if (particleSystem) particleSystem.spawnExplosion(this.position, 35);
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

// 3D Ancient Red Dragon Boss AI Enemy
class DragonEnemy {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'dragon';
    this.isBoss = true;
    this.position = new THREE.Vector3(x, 2.2, z);
    this.startPos = this.position.clone();

    this.maxHp = 500;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 3.2;
    this.meleeRange = 3.4;
    this.fireRange = 15.0;
    this.attackCooldown = 0;
    this.fireCooldown = 0;
    this.aggroRadius = 18;
    this.hasAggro = false;

    this.hurtTimer = 0;
    this.animTime = 0;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Dragon Scale Materials
    this.scaleMat = new THREE.MeshStandardMaterial({
      color: 0x8b1c1c, // Crimson dragon scales
      roughness: 0.6,
      metalness: 0.3
    });

    const underbellyMat = new THREE.MeshStandardMaterial({
      color: 0xbf8332, // Golden underbelly
      roughness: 0.7
    });

    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x5a1111,
      roughness: 0.85,
      side: THREE.DoubleSide
    });

    const hornMat = new THREE.MeshStandardMaterial({
      color: 0x1f1f1f,
      roughness: 0.4,
      metalness: 0.6
    });

    // 1. Dragon Main Body (Torso)
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.4, 8), this.scaleMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0, 0.2);
    this.group.add(body);

    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.45, 1.6), underbellyMat);
    belly.position.set(0, -0.3, 0.1);
    this.group.add(belly);

    // 2. Spine Ridges along back
    for (let i = -0.6; i <= 0.8; i += 0.35) {
      const spine = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.32, 4), hornMat);
      spine.position.set(0, 0.52, i);
      spine.rotation.x = -Math.PI * 0.1;
      this.group.add(spine);
    }

    // 3. Serpentine Neck & Head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 1.1, 7), this.scaleMat);
    neck.position.set(0, 0.45, 1.25);
    neck.rotation.x = -Math.PI / 4;
    this.group.add(neck);

    // Dragon Snout / Head
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.85, 1.75);

    const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.95), this.scaleMat);
    headGroup.add(headMesh);

    // Glowing Fiery Dragon Eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), eyeMat);
    eyeL.position.set(-0.24, 0.12, 0.25);
    headGroup.add(eyeL);

    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), eyeMat);
    eyeR.position.set(0.24, 0.12, 0.25);
    headGroup.add(eyeR);

    // Horns
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.75, 5), hornMat);
    hornL.position.set(-0.28, 0.35, -0.25);
    hornL.rotation.set(-Math.PI * 0.3, 0, -Math.PI * 0.15);
    headGroup.add(hornL);

    const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.75, 5), hornMat);
    hornR.position.set(0.28, 0.35, -0.25);
    hornR.rotation.set(-Math.PI * 0.3, 0, Math.PI * 0.15);
    headGroup.add(hornR);

    this.group.add(headGroup);
    this.headGroup = headGroup;

    // 4. Large Animated Bat-like Wings
    this.wingLeft = new THREE.Group();
    this.wingLeft.position.set(-0.6, 0.3, 0.4);
    const wingArmL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 5), hornMat);
    wingArmL.position.set(-1.1, 0.3, 0);
    wingArmL.rotation.z = Math.PI / 2.3;
    this.wingLeft.add(wingArmL);
    const wingMembraneL = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), wingMat);
    wingMembraneL.position.set(-1.1, -0.1, -0.2);
    wingMembraneL.rotation.x = Math.PI / 2;
    this.wingLeft.add(wingMembraneL);
    this.group.add(this.wingLeft);

    this.wingRight = new THREE.Group();
    this.wingRight.position.set(0.6, 0.3, 0.4);
    const wingArmR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 5), hornMat);
    wingArmR.position.set(1.1, 0.3, 0);
    wingArmR.rotation.z = -Math.PI / 2.3;
    this.wingRight.add(wingArmR);
    const wingMembraneR = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.3), wingMat);
    wingMembraneR.position.set(1.1, -0.1, -0.2);
    wingMembraneR.rotation.x = Math.PI / 2;
    this.wingRight.add(wingMembraneR);
    this.group.add(this.wingRight);

    // 5. Swaying Spiked Tail
    this.tailGroup = new THREE.Group();
    this.tailGroup.position.set(0, -0.05, -1.0);
    const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.8, 6), this.scaleMat);
    tailMesh.position.set(0, 0, -0.9);
    tailMesh.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailMesh);
    const tailSpike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 4), hornMat);
    tailSpike.position.set(0, 0.1, -1.8);
    tailSpike.rotation.x = -Math.PI / 2;
    this.tailGroup.add(tailSpike);
    this.group.add(this.tailGroup);

    // 6. Dynamic Inner Fire Light
    this.fireLight = new THREE.PointLight(0xff4400, 2.8, 10);
    this.fireLight.position.set(0, -0.2, 0.8);
    this.group.add(this.fireLight);

    // 7. Boss Health Bar
    this.hpBarBg = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 0.22),
      new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.DoubleSide })
    );
    this.hpBarBg.position.y = 2.4;
    this.group.add(this.hpBarBg);

    this.hpBarFill = new THREE.Mesh(
      new THREE.PlaneGeometry(2.16, 0.18),
      new THREE.MeshBasicMaterial({ color: 0xff3b30, side: THREE.DoubleSide })
    );
    this.hpBarFill.position.set(0, 2.4, 0.01);
    this.group.add(this.hpBarFill);

    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;

    this.spawnDamageNumber(amount, isCrit);
    particleSystem.spawnHitSparks(this.position.clone().add(new THREE.Vector3(0, 0.5, 0)), true);
    this.scaleMat.emissive.setHex(0xff3300);

    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.15);

    if (this.hp <= 0) {
      this.die(particleSystem);
    }
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 2.5;
    if (window.AudioSys) window.AudioSys.playDragonRoar();
    particleSystem.spawnExplosion(this.position, 60);

    if (window.PlayerRef) {
      window.PlayerRef.gold += 250;
      window.PlayerRef.addExp(350);
      if (window.ShowBanner) window.ShowBanner('👑 O DRAGÃO ANCESTRAL FOI DERROTADO! +250 OURO');
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;

    const screenPos = this.position.clone().add(new THREE.Vector3(0, 2.5, 0));
    screenPos.project(window.GameCamera);
    const x = (screenPos.x * 0.5 + 0.5) * window.innerWidth;
    const y = (-(screenPos.y * 0.5) + 0.5) * window.innerHeight;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.rotation.z += delta * 0.8;
        this.group.position.y -= delta * 0.9;
        this.wingLeft.rotation.z = Math.PI * 0.3;
        this.wingRight.rotation.z = -Math.PI * 0.3;
        if (this.deathTimer <= 0) {
          this.scene.remove(this.group);
        }
      }
      return;
    }

    this.animTime += delta;

    // Wing flapping animation
    const wingFlap = Math.sin(this.animTime * 5) * 0.35;
    this.wingLeft.rotation.z = wingFlap;
    this.wingRight.rotation.z = -wingFlap;

    // Tail sway
    this.tailGroup.rotation.y = Math.sin(this.animTime * 2.5) * 0.3;

    // Hovering bob
    this.group.position.y = this.position.y + Math.sin(this.animTime * 3) * 0.15;

    // Hurt flash reset
    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.scaleMat.emissive.setHex(0x000000);
      }
    }

    this.hpBarBg.lookAt(player.camera.position);
    this.hpBarFill.lookAt(player.camera.position);
    const hpPct = Math.max(0, this.hp / this.maxHp);
    this.hpBarFill.scale.x = hpPct;

    const dist = this.position.distanceTo(player.position);

    if (dist < this.aggroRadius) {
      if (!this.hasAggro) {
        this.hasAggro = true;
        if (window.AudioSys) window.AudioSys.playDragonRoar();
        if (window.ShowBanner) window.ShowBanner('🔥 O Dragão Ancestral Despertou!');
      }

      const lookTarget = player.position.clone();
      lookTarget.y = this.position.y;
      this.group.lookAt(lookTarget);

      // Melee Bite Attack
      if (dist < this.meleeRange) {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.4;
          const dmg = Math.floor(28 + Math.random() * 14);
          player.takeDamage(dmg);

          this.headGroup.position.z = 2.4;
          setTimeout(() => {
            if (this.headGroup) this.headGroup.position.z = 1.75;
          }, 300);
        }
      } else {
        // Ranged Fire Breath / Fireball Attack
        if (dist <= this.fireRange) {
          if (this.fireCooldown <= 0) {
            this.fireCooldown = 2.8;
            if (window.AudioSys) {
              window.AudioSys.playDragonFire();
            }

            const mouthPos = this.position.clone().add(new THREE.Vector3(0, 0.4, 0));
            const targetPos = player.position.clone().add(new THREE.Vector3(0, 0.3, 0));
            const dragonBall = new DragonFireball(this.scene, mouthPos, targetPos);
            window.GameProjectiles.push(dragonBall);

            if (particleSystem) {
              particleSystem.spawnExplosion(mouthPos, 15);
            }
          }

          const moveDir = player.position.clone().sub(this.position).normalize();
          moveDir.y = 0;
          this.position.addScaledVector(moveDir, this.speed * delta);
          this.group.position.x = this.position.x;
          this.group.position.z = this.position.z;
        }
      }
    }

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.fireCooldown > 0) this.fireCooldown -= delta;
  }
}

// ============================================================
// Celestial Bolt Projectile (Fired by Sky Gargoyle)
// ============================================================
class CelestialBolt {
  constructor(scene, position, direction) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.speed = 18;
    this.life = 2.8;
    this.isDead = false;

    const geo = new THREE.SphereGeometry(0.18, 8, 8);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffea00 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);

    this.light = new THREE.PointLight(0xfacc15, 2.0, 6);
    this.mesh.add(this.light);
    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;
    this.life -= delta;
    if (this.life <= 0) { this.destroy(particleSystem); return; }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    if (particleSystem) {
      particleSystem.spawnParticle(this.position, new THREE.Vector3((Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.8), 0xfef08a, 0.2, 0.2);
    }

    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);
    if (gx < 0 || gx >= dungeon.gridWidth || gz < 0 || gz >= dungeon.gridHeight || dungeon.collisionGrid[gz][gx] > 0) {
      this.destroy(particleSystem);
      return;
    }

    if (window.PlayerRef && this.position.distanceTo(window.PlayerRef.position) < 1.3) {
      window.PlayerRef.takeDamage(18);
      this.destroy(particleSystem);
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;
    if (particleSystem) particleSystem.spawnExplosion(this.position, 14);
    this.scene.remove(this.mesh);
  }
}

// ============================================================
// Water Bubble Vortex Projectile (Fired by Ocean Fishman)
// ============================================================
class WaterBubble {
  constructor(scene, position, direction) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.speed = 16;
    this.life = 3.0;
    this.isDead = false;

    const geo = new THREE.SphereGeometry(0.2, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.85 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);

    this.light = new THREE.PointLight(0x06b6d4, 1.8, 6);
    this.mesh.add(this.light);
    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;
    this.life -= delta;
    if (this.life <= 0) { this.destroy(particleSystem); return; }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    if (particleSystem) {
      particleSystem.spawnParticle(this.position, new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6), 0x22d3ee, 0.22, 0.25);
    }

    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);
    if (gx < 0 || gx >= dungeon.gridWidth || gz < 0 || gz >= dungeon.gridHeight || dungeon.collisionGrid[gz][gx] > 0) {
      this.destroy(particleSystem);
      return;
    }

    if (window.PlayerRef && this.position.distanceTo(window.PlayerRef.position) < 1.25) {
      window.PlayerRef.takeDamage(16);
      this.destroy(particleSystem);
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;
    if (particleSystem) particleSystem.spawnIceExplosion(this.position, 14);
    this.scene.remove(this.mesh);
  }
}

// ============================================================
// Ink Torpedo Projectile (Fired by Kraken Boss)
// ============================================================
class InkTorpedo {
  constructor(scene, position, direction) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.speed = 19;
    this.life = 3.5;
    this.isDead = false;

    const geo = new THREE.SphereGeometry(0.35, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color: 0x2e0854 });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);

    this.light = new THREE.PointLight(0xa855f7, 2.5, 7);
    this.mesh.add(this.light);
    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;
    this.life -= delta;
    if (this.life <= 0) { this.destroy(particleSystem); return; }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);
    if (gx < 0 || gx >= dungeon.gridWidth || gz < 0 || gz >= dungeon.gridHeight || dungeon.collisionGrid[gz][gx] > 0) {
      this.destroy(particleSystem);
      return;
    }

    if (window.PlayerRef && this.position.distanceTo(window.PlayerRef.position) < 1.6) {
      window.PlayerRef.takeDamage(32);
      this.destroy(particleSystem);
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;
    if (particleSystem) particleSystem.spawnExplosion(this.position, 28);
    this.scene.remove(this.mesh);
  }
}

// ============================================================
// 3D Celestial Sky Gargoyle AI Enemy (Mundo do Céu)
// Winged floating predator with flapping wings and celestial bolts
// ============================================================
class SkyGargoyleEnemy {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'gargoyle';
    this.isBoss = false;
    this.position = new THREE.Vector3(x, 1.8, z);
    this.startPos = this.position.clone();

    this.maxHp = 130;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 3.6;
    this.attackRange = 2.4;
    this.shootRange = 14.0;
    this.attackCooldown = 0;
    this.shootCooldown = 0;
    this.aggroRadius = 16;
    this.hasAggro = false;

    this.hurtTimer = 0;
    this.animTime = 0;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.6, metalness: 0.3 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.2 });

    // Torso
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 0.4), stoneMat);
    body.position.y = 0;
    this.group.add(body);

    // Head with horns
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), stoneMat);
    head.position.set(0, 0.55, 0.1);
    this.group.add(head);

    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 4), goldMat);
    hornL.position.set(0.14, 0.8, 0.05);
    hornL.rotation.z = -0.3;
    this.group.add(hornL);

    const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.25, 4), goldMat);
    hornR.position.set(-0.14, 0.8, 0.05);
    hornR.rotation.z = 0.3;
    this.group.add(hornR);

    // Golden glowing eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), eyeMat);
    eyeL.position.set(0.09, 0.56, 0.28);
    this.group.add(eyeL);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), eyeMat);
    eyeR.position.set(-0.09, 0.56, 0.28);
    this.group.add(eyeR);

    // Articulated Wings (Left and Right)
    this.wingL = new THREE.Group();
    this.wingL.position.set(0.3, 0.25, -0.15);
    const wFeatherL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.04), goldMat);
    wFeatherL.position.x = 0.45;
    this.wingL.add(wFeatherL);
    this.group.add(this.wingL);

    this.wingR = new THREE.Group();
    this.wingR.position.set(-0.3, 0.25, -0.15);
    const wFeatherR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 0.04), goldMat);
    wFeatherR.position.x = -0.45;
    this.wingR.add(wFeatherR);
    this.group.add(this.wingR);

    // Claws / Talons
    const clawMat = new THREE.MeshStandardMaterial({ color: 0x374151 });
    const clawL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 4), clawMat);
    clawL.position.set(0.2, -0.55, 0.1);
    clawL.rotation.x = Math.PI;
    this.group.add(clawL);

    const clawR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 4), clawMat);
    clawR.position.set(-0.2, -0.55, 0.1);
    clawR.rotation.x = Math.PI;
    this.group.add(clawR);

    this.bodyMat = stoneMat;
    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;
    this.spawnDamageNumber(amount, isCrit);

    if (particleSystem) particleSystem.spawnHitSparks(this.position.clone().add(new THREE.Vector3(0, 0.4, 0)), true);
    this.bodyMat.emissive.setHex(0xff0000);

    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.4);

    if (this.hp <= 0) this.die(particleSystem);
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 1.5;
    if (particleSystem) particleSystem.spawnExplosion(this.position, 32);

    if (window.PlayerRef) {
      window.PlayerRef.gold += 45 + Math.floor(Math.random() * 20);
      window.PlayerRef.addExp(75);

      if (window.GameDungeon && (window.PlayerRef.ironKeys === 0 || Math.random() < 0.45)) {
        window.GameDungeon.createPickup(this.position.x, this.position.z, Math.random() < 0.25 ? 'key_bag' : 'iron_key');
      }
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;
    el.style.left = '50%';
    el.style.top = '48%';
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.position.y -= delta * 1.5;
        this.group.scale.multiplyScalar(0.96);
        if (this.deathTimer <= 0) this.scene.remove(this.group);
      }
      return;
    }

    this.animTime += delta;

    // Wing flapping animation
    const flap = Math.sin(this.animTime * 6.5) * 0.45;
    this.wingL.rotation.z = flap;
    this.wingR.rotation.z = -flap;

    // Gentle hovering bob
    this.position.y = 1.7 + Math.sin(this.animTime * 3.0) * 0.25;
    this.group.position.y = this.position.y;

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) this.bodyMat.emissive.setHex(0x000000);
    }

    const dist = this.position.distanceTo(player.position);
    if (dist < this.aggroRadius) this.hasAggro = true;

    if (this.hasAggro && !player.isDead) {
      const lookPos = player.position.clone();
      lookPos.y = this.position.y;
      this.group.lookAt(lookPos);

      // Ranged celestial bolt attack
      if (dist > this.attackRange && dist < this.shootRange && this.shootCooldown <= 0) {
        this.shootCooldown = 2.6;
        const dir = player.position.clone().sub(this.position).normalize();
        const spawn = this.position.clone().addScaledVector(dir, 0.8);
        if (window.GameProjectiles) window.GameProjectiles.push(new CelestialBolt(this.scene, spawn, dir));
      }

      // Melee claw attack
      if (dist < this.attackRange) {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.2;
          player.takeDamage(18);
          if (window.AudioSys) window.AudioSys.playSwordHit();
        }
      } else {
        const moveDir = player.position.clone().sub(this.position).normalize();
        moveDir.y = 0;
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.x = this.position.x;
        this.group.position.z = this.position.z;
      }
    }

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.shootCooldown > 0) this.shootCooldown -= delta;
  }
}

// ============================================================
// 3D Storm Cloud Golem AI Enemy (Mundo do Céu)
// Heavy cloud and storm stone golem with electrical ground slams
// ============================================================
class StormGolemEnemy {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'storm_golem';
    this.isBoss = false;
    this.position = new THREE.Vector3(x, 1.5, z);
    this.startPos = this.position.clone();

    this.maxHp = 250;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 2.4;
    this.attackRange = 2.8;
    this.attackCooldown = 0;
    this.aggroRadius = 15;
    this.hasAggro = false;

    this.hurtTimer = 0;
    this.animTime = 0;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0.1 });
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    // Main cloud torso cluster
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 10), cloudMat);
    torso.scale.set(1.1, 0.9, 1.0);
    torso.position.y = 0.5;
    this.group.add(torso);

    // Glowing electric core
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), coreMat);
    core.position.set(0, 0.5, 0.1);
    this.group.add(core);

    const light = new THREE.PointLight(0x38bdf8, 1.5, 5);
    light.position.set(0, 0.5, 0.1);
    this.group.add(light);

    // Two floating rock fists
    const fistMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8 });
    this.fistL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.5), fistMat);
    this.fistL.position.set(0.9, 0.35, 0.2);
    this.group.add(this.fistL);

    this.fistR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.5), fistMat);
    this.fistR.position.set(-0.9, 0.35, 0.2);
    this.group.add(this.fistR);

    this.bodyMat = cloudMat;
    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;
    this.spawnDamageNumber(amount, isCrit);

    if (particleSystem) particleSystem.spawnLightningSparks(this.position, 16);
    this.bodyMat.emissive.setHex(0xff0000);

    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.25);

    if (this.hp <= 0) this.die(particleSystem);
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 1.6;
    if (particleSystem) particleSystem.spawnLightningSparks(this.position, 35);

    if (window.PlayerRef) {
      window.PlayerRef.gold += 60 + Math.floor(Math.random() * 25);
      window.PlayerRef.addExp(95);

      if (window.GameDungeon) {
        window.GameDungeon.createPickup(this.position.x, this.position.z, 'key_bag');
      }
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;
    el.style.left = '50%';
    el.style.top = '48%';
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.scale.multiplyScalar(0.96);
        if (this.deathTimer <= 0) this.scene.remove(this.group);
      }
      return;
    }

    this.animTime += delta;
    this.fistL.position.y = 0.35 + Math.sin(this.animTime * 3) * 0.15;
    this.fistR.position.y = 0.35 + Math.cos(this.animTime * 3) * 0.15;

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) this.bodyMat.emissive.setHex(0x000000);
    }

    const dist = this.position.distanceTo(player.position);
    if (dist < this.aggroRadius) this.hasAggro = true;

    if (this.hasAggro && !player.isDead) {
      const lookPos = player.position.clone();
      lookPos.y = this.position.y;
      this.group.lookAt(lookPos);

      if (dist < this.attackRange) {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.6;
          player.takeDamage(26);
          if (particleSystem) particleSystem.spawnLightningSparks(player.position, 18);
          if (window.AudioSys) window.AudioSys.playHammerImpact();
        }
      } else {
        const moveDir = player.position.clone().sub(this.position).normalize();
        moveDir.y = 0;
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.x = this.position.x;
        this.group.position.z = this.position.z;
      }
    }

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
  }
}

// ============================================================
// 3D Ocean Fishman AI Enemy (Mundo do Oceano)
// Scaled deep sea tritão warrior wielding a golden trident
// ============================================================
class OceanFishmanEnemy {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'fishman';
    this.isBoss = false;
    this.position = new THREE.Vector3(x, 1.4, z);
    this.startPos = this.position.clone();

    this.maxHp = 145;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 3.8;
    this.attackRange = 2.6;
    this.shootRange = 13.0;
    this.attackCooldown = 0;
    this.shootCooldown = 0;
    this.aggroRadius = 16;
    this.hasAggro = false;

    this.hurtTimer = 0;
    this.animTime = 0;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const scaleMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, roughness: 0.5, metalness: 0.4 });
    const finMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.85 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.4), scaleMat);
    torso.position.y = 0;
    this.group.add(torso);

    // Dorsal Fin
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 3), finMat);
    fin.position.set(0, 0.2, -0.26);
    fin.rotation.x = -Math.PI / 3;
    this.group.add(fin);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), scaleMat);
    head.scale.set(0.9, 1.1, 1.0);
    head.position.set(0, 0.65, 0.1);
    this.group.add(head);

    // Glowing yellow deep-sea eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    eyeL.position.set(0.14, 0.68, 0.32);
    this.group.add(eyeL);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    eyeR.position.set(-0.14, 0.68, 0.32);
    this.group.add(eyeR);

    // Spiked Golden Trident in right hand
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.2 });
    const tridentShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), goldMat);
    tridentShaft.position.set(0.45, 0.2, 0.2);
    this.group.add(tridentShaft);

    // 3 Prongs of Trident
    for (let p = -1; p <= 1; p++) {
      const prong = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.3, 4), goldMat);
      prong.position.set(0.45 + p * 0.1, 1.05, 0.2);
      this.group.add(prong);
    }

    this.bodyMat = scaleMat;
    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;
    this.spawnDamageNumber(amount, isCrit);

    if (particleSystem) particleSystem.spawnIceExplosion(this.position, 14);
    this.bodyMat.emissive.setHex(0xff0000);

    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.4);

    if (this.hp <= 0) this.die(particleSystem);
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 1.6;
    if (particleSystem) particleSystem.spawnIceExplosion(this.position, 30);

    if (window.PlayerRef) {
      window.PlayerRef.gold += 50 + Math.floor(Math.random() * 25);
      window.PlayerRef.addExp(80);

      if (window.GameDungeon && (window.PlayerRef.ironKeys === 0 || Math.random() < 0.45)) {
        window.GameDungeon.createPickup(this.position.x, this.position.z, 'iron_key');
      }
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;
    el.style.left = '50%';
    el.style.top = '48%';
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.scale.multiplyScalar(0.96);
        if (this.deathTimer <= 0) this.scene.remove(this.group);
      }
      return;
    }

    this.animTime += delta;

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) this.bodyMat.emissive.setHex(0x000000);
    }

    const dist = this.position.distanceTo(player.position);
    if (dist < this.aggroRadius) this.hasAggro = true;

    if (this.hasAggro && !player.isDead) {
      const lookPos = player.position.clone();
      lookPos.y = this.position.y;
      this.group.lookAt(lookPos);

      // Water bubble ranged projectile
      if (dist > this.attackRange && dist < this.shootRange && this.shootCooldown <= 0) {
        this.shootCooldown = 2.4;
        const dir = player.position.clone().sub(this.position).normalize();
        const spawn = this.position.clone().addScaledVector(dir, 0.8);
        if (window.GameProjectiles) window.GameProjectiles.push(new WaterBubble(this.scene, spawn, dir));
      }

      // Trident melee thrust
      if (dist < this.attackRange) {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.1;
          player.takeDamage(20);
          if (window.AudioSys) window.AudioSys.playSpearThrust();
        }
      } else {
        const moveDir = player.position.clone().sub(this.position).normalize();
        moveDir.y = 0;
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.x = this.position.x;
        this.group.position.z = this.position.z;
      }
    }

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.shootCooldown > 0) this.shootCooldown -= delta;
  }
}

// ============================================================
// 3D Ancient Kraken Boss AI Enemy (Mundo do Oceano - Guardião)
// Colossal multi-tentacled sea monster boss with ink torpedoes
// ============================================================
class OceanKrakenBoss {
  constructor(scene, x, z) {
    this.scene = scene;
    this.enemyType = 'kraken';
    this.isBoss = true;
    this.position = new THREE.Vector3(x, 2.0, z);
    this.startPos = this.position.clone();

    this.maxHp = 750;
    this.hp = this.maxHp;
    this.isDead = false;
    this.deathTimer = 0;

    this.speed = 2.8;
    this.attackRange = 3.6;
    this.shootRange = 16.0;
    this.attackCooldown = 0;
    this.shootCooldown = 0;
    this.aggroRadius = 20;
    this.hasAggro = false;

    this.hurtTimer = 0;
    this.animTime = 0;
    this.tentacles = [];

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.6, metalness: 0.3 });
    const underMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.4 });

    // Massive bulbous mantle head
    const mantle = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 12), skinMat);
    mantle.scale.set(1.1, 1.4, 1.0);
    mantle.position.y = 0.8;
    this.group.add(mantle);

    // Glowing abyssal eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), eyeMat);
    eyeL.position.set(0.5, 0.4, 0.95);
    this.group.add(eyeL);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), eyeMat);
    eyeR.position.set(-0.5, 0.4, 0.95);
    this.group.add(eyeR);

    // Beak
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 5), new THREE.MeshStandardMaterial({ color: 0x111 }));
    beak.position.set(0, 0.1, 1.05);
    beak.rotation.x = Math.PI / 2;
    this.group.add(beak);

    // 6 Large Writhing Tentacles
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const tGroup = new THREE.Group();
      tGroup.position.set(Math.cos(angle) * 0.9, -0.4, Math.sin(angle) * 0.9);

      const segment = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.8, 8), underMat);
      segment.position.y = -0.7;
      tGroup.add(segment);

      this.group.add(tGroup);
      this.tentacles.push(tGroup);
    }

    const bossLight = new THREE.PointLight(0xa855f7, 2.2, 8);
    bossLight.position.set(0, 0.8, 0.5);
    this.group.add(bossLight);

    this.bodyMat = skinMat;
    this.scene.add(this.group);
  }

  takeDamage(amount, fromPos, isCrit, particleSystem) {
    if (this.isDead) return;
    this.hp = Math.max(0, this.hp - amount);
    this.hurtTimer = 0.25;
    this.spawnDamageNumber(amount, isCrit);

    if (particleSystem) particleSystem.spawnExplosion(this.position, 22);
    this.bodyMat.emissive.setHex(0xff0000);

    const knockDir = this.position.clone().sub(fromPos).normalize();
    this.position.addScaledVector(knockDir, 0.15);

    if (this.hp <= 0) this.die(particleSystem);
  }

  die(particleSystem) {
    this.isDead = true;
    this.deathTimer = 2.5;
    if (particleSystem) {
      particleSystem.spawnExplosion(this.position, 65);
      particleSystem.spawnIceExplosion(this.position, 40);
    }

    if (window.PlayerRef) {
      window.PlayerRef.gold += 300;
      window.PlayerRef.addExp(450);
      if (window.ShowBanner) window.ShowBanner('👑 O KRAKEN ABISSAL DOS MARES FOI DERROTADO! +300 OURO');
    }
  }

  spawnDamageNumber(amount, isCrit) {
    const container = document.getElementById('damage-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `floating-text enemy-damage ${isCrit ? 'crit' : ''}`;
    el.innerText = `${isCrit ? 'CRÍTICO! ' : ''}-${amount}`;
    el.style.left = '50%';
    el.style.top = '48%';
    container.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  update(delta, player, particleSystem) {
    if (this.isDead) {
      if (this.deathTimer > 0) {
        this.deathTimer -= delta;
        this.group.position.y -= delta * 1.2;
        this.group.scale.multiplyScalar(0.97);
        if (this.deathTimer <= 0) this.scene.remove(this.group);
      }
      return;
    }

    this.animTime += delta;

    // Undulating writhing tentacles
    for (let i = 0; i < this.tentacles.length; i++) {
      const t = this.tentacles[i];
      t.rotation.x = Math.sin(this.animTime * 3.5 + i * 1.1) * 0.45;
      t.rotation.z = Math.cos(this.animTime * 2.8 + i * 1.1) * 0.35;
    }

    this.position.y = 1.9 + Math.sin(this.animTime * 2.0) * 0.2;
    this.group.position.y = this.position.y;

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) this.bodyMat.emissive.setHex(0x000000);
    }

    const dist = this.position.distanceTo(player.position);
    if (dist < this.aggroRadius) this.hasAggro = true;

    if (this.hasAggro && !player.isDead) {
      const lookPos = player.position.clone();
      lookPos.y = this.position.y;
      this.group.lookAt(lookPos);

      // Ink Torpedo attack
      if (dist > this.attackRange && dist < this.shootRange && this.shootCooldown <= 0) {
        this.shootCooldown = 3.0;
        const dir = player.position.clone().sub(this.position).normalize();
        const spawn = this.position.clone().addScaledVector(dir, 1.4);
        if (window.GameProjectiles) window.GameProjectiles.push(new InkTorpedo(this.scene, spawn, dir));
      }

      // Tentacle slam melee attack
      if (dist < this.attackRange) {
        if (this.attackCooldown <= 0) {
          this.attackCooldown = 1.8;
          player.takeDamage(34);
          if (particleSystem) particleSystem.spawnExplosion(player.position, 24);
          if (window.AudioSys) window.AudioSys.playHammerImpact();
        }
      } else {
        const moveDir = player.position.clone().sub(this.position).normalize();
        moveDir.y = 0;
        this.position.addScaledVector(moveDir, this.speed * delta);
        this.group.position.x = this.position.x;
        this.group.position.z = this.position.z;
      }
    }

    if (this.attackCooldown > 0) this.attackCooldown -= delta;
    if (this.shootCooldown > 0) this.shootCooldown -= delta;
  }
}

// 3D Arcane Staff Magic Orb Projectile (Free Basic Magic Attack)
class MagicOrb {
  constructor(scene, position, direction, damage, isCrit = false) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.damage = damage || 35;
    this.isCrit = isCrit;
    this.speed = 22;
    this.life = 2.5;
    this.isDead = false;

    const geo = new THREE.SphereGeometry(0.18, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color: isCrit ? 0xfff066 : 0xc084fc });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);

    this.light = new THREE.PointLight(isCrit ? 0xfacc15 : 0xa855f7, 2.5, 7);
    this.mesh.add(this.light);

    this.scene.add(this.mesh);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    // Wall collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);

    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Enemy collision
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;

      if (this.position.distanceTo(e.position) < 1.4) {
        e.takeDamage(this.damage, this.position, this.isCrit, particleSystem);
        this.destroy(particleSystem);
        return;
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;
    if (particleSystem) {
      particleSystem.spawnExplosion(this.position, 16);
    }
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

// 3D Piercing Arrow Projectile (Elven Bow Attack)
class Arrow {
  constructor(scene, position, direction, damage, isCrit = false) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.damage = damage || 42;
    this.isCrit = isCrit;
    this.speed = 34;
    this.life = 2.5;
    this.isDead = false;

    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Orient arrow towards flying direction
    this.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), this.direction);

    // Arrow Shaft
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.8 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), shaftMat);
    shaft.rotation.x = Math.PI / 2;
    this.group.add(shaft);

    // Arrow Tip
    const tipMat = new THREE.MeshStandardMaterial({
      color: isCrit ? 0xffea00 : 0xd1d5db,
      metalness: 0.9,
      roughness: 0.2
    });
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.18, 5), tipMat);
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.48;
    this.group.add(tip);

    // Fletching Feathers
    const featherMat = new THREE.MeshBasicMaterial({ color: isCrit ? 0xf59e0b : 0x10b981 });
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.16), featherMat);
    f1.position.z = 0.38;
    this.group.add(f1);
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.08, 0.16), featherMat);
    f2.position.z = 0.38;
    this.group.add(f2);

    const light = new THREE.PointLight(isCrit ? 0xf59e0b : 0x10b981, 1.2, 4);
    this.group.add(light);

    this.scene.add(this.group);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    this.position.addScaledVector(this.direction, this.speed * delta);
    this.group.position.copy(this.position);

    // Wall collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);

    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Enemy collision
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead) continue;

      if (this.position.distanceTo(e.position) < 1.3) {
        e.takeDamage(this.damage, this.position, this.isCrit, particleSystem);
        if (window.AudioSys) window.AudioSys.playSwordHit();
        this.destroy(particleSystem);
        return;
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;
    if (particleSystem) {
      particleSystem.spawnSparks(this.position, 12);
    }
    this.scene.remove(this.group);
  }
}

// ============================================================
// 3D Elemental Crescent Slash Wave (Rajada Elemental de Espada)
// Released by Elemental Swords on attack swing (Fire, Ice, Thunder, Primordial)
// ============================================================
class ElementalSlashWave {
  constructor(scene, position, direction, options = {}) {
    this.scene = scene;
    this.position = position.clone();
    this.direction = direction.clone().normalize();
    this.element = options.element || 'fire'; // 'fire', 'ice', 'thunder', 'primordial'
    this.damage = options.damage || 85;
    this.isCrit = options.isCrit || false;
    this.pierce = options.piercing || (this.element === 'primordial' || this.element === 'ice');
    this.hitLimit = options.hitLimit || (this.element === 'primordial' ? 99 : (this.element === 'ice' ? 4 : 2));
    this.hitCount = 0;
    this.hitEnemies = new Set();
    this.life = 2.4;
    this.speed = this.element === 'thunder' ? 36 : (this.element === 'primordial' ? 32 : 28);
    this.isDead = false;

    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Orient group along flying direction
    this.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), this.direction);

    // Build the visual 3D crescent blade wave
    this.buildMesh();

    this.scene.add(this.group);
  }

  buildMesh() {
    const width = this.element === 'primordial' ? 2.3 : 1.75;
    const depth = 0.55;

    // Create razor-sharp curved crescent energy shape
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, depth * 0.7);
    shape.quadraticCurveTo(0, -depth, width / 2, depth * 0.7);
    shape.quadraticCurveTo(0, -depth * 0.35, -width / 2, depth * 0.7);

    const geom = new THREE.ShapeGeometry(shape);

    let mainColor, coreColor, lightColor, lightIntensity;

    if (this.element === 'fire') {
      mainColor = 0xff3b00;
      coreColor = 0xffea00;
      lightColor = 0xff4500;
      lightIntensity = 2.5;
    } else if (this.element === 'ice') {
      mainColor = 0x00f2fe;
      coreColor = 0xffffff;
      lightColor = 0x00f2fe;
      lightIntensity = 2.4;
    } else if (this.element === 'thunder') {
      mainColor = 0xfacc15;
      coreColor = 0xffffff;
      lightColor = 0xfacc15;
      lightIntensity = 2.8;
    } else {
      // Primordial: Shifting prismatic celestial colors
      mainColor = 0xffd700;
      coreColor = 0xffffff;
      lightColor = 0xffffff;
      lightIntensity = 3.5;
    }

    const outerMat = new THREE.MeshBasicMaterial({
      color: mainColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95
    });

    const outerMesh = new THREE.Mesh(geom, outerMat);
    outerMesh.rotation.x = Math.PI / 2;
    outerMesh.rotation.z = Math.PI; // point forward along -Z
    this.group.add(outerMesh);

    // Inner glowing core
    const coreShape = new THREE.Shape();
    const cWidth = width * 0.72;
    const cDepth = depth * 0.72;
    coreShape.moveTo(-cWidth / 2, cDepth * 0.7);
    coreShape.quadraticCurveTo(0, -cDepth, cWidth / 2, cDepth * 0.7);
    coreShape.quadraticCurveTo(0, -cDepth * 0.35, -cWidth / 2, cDepth * 0.7);

    const coreMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(coreShape),
      new THREE.MeshBasicMaterial({ color: coreColor, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    coreMesh.rotation.x = Math.PI / 2;
    coreMesh.rotation.z = Math.PI;
    coreMesh.position.y = 0.01;
    this.group.add(coreMesh);

    // If Primordial: add orbiting elemental satellites
    if (this.element === 'primordial') {
      const pFire = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b00 }));
      pFire.position.set(-0.85, 0, 0);
      this.group.add(pFire);

      const pIce = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00f2fe }));
      pIce.position.set(0.85, 0, 0);
      this.group.add(pIce);

      const pThunder = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
      pThunder.position.set(0, 0.25, 0);
      this.group.add(pThunder);
    }

    // Dynamic light illuminating environment
    this.light = new THREE.PointLight(lightColor, lightIntensity, 8);
    this.group.add(this.light);
  }

  update(delta, dungeon, enemies, particleSystem) {
    if (this.isDead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy(particleSystem);
      return;
    }

    // Fly forward
    this.position.addScaledVector(this.direction, this.speed * delta);
    this.group.position.copy(this.position);

    // Subtle wobble / spin for energy blade effect
    this.group.rotation.z += delta * 3;

    // Particle Trail as wave flies
    if (particleSystem) {
      if (this.element === 'fire') {
        const vel = new THREE.Vector3((Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.5);
        particleSystem.spawnParticle(this.position, vel, 0xff4500, 0.28, 0.25);
      } else if (this.element === 'ice') {
        const vel = new THREE.Vector3((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.2);
        particleSystem.spawnParticle(this.position, vel, 0x38bdf8, 0.25, 0.25);
      } else if (this.element === 'thunder') {
        particleSystem.spawnLightningSparks(this.position, 2);
      } else if (this.element === 'primordial') {
        const colors = [0xff3b00, 0x00f2fe, 0xfacc15, 0xc084fc];
        const col = colors[Math.floor(Math.random() * colors.length)];
        const vel = new THREE.Vector3((Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2);
        particleSystem.spawnParticle(this.position, vel, col, 0.35, 0.3);
      }
    }

    // Dungeon Wall Collision
    const ts = dungeon.tileSize;
    const gx = Math.floor((this.position.x + ts / 2) / ts);
    const gz = Math.floor((this.position.z + ts / 2) / ts);

    if (
      gx < 0 || gx >= dungeon.gridWidth ||
      gz < 0 || gz >= dungeon.gridHeight ||
      dungeon.collisionGrid[gz][gx] > 0
    ) {
      this.destroy(particleSystem);
      return;
    }

    // Enemy Collision Check (Crescent wave width hits monsters within ~1.85m)
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.isDead || this.hitEnemies.has(e)) continue;

      if (this.position.distanceTo(e.position) < 1.85) {
        this.hitEnemies.add(e);
        this.hitCount++;

        // Deal damage
        e.takeDamage(this.damage, this.position, this.isCrit, particleSystem);

        // Apply Elemental Proc Effects
        this.applyElementalHit(e, enemies, particleSystem);

        if (!this.pierce || this.hitCount >= this.hitLimit) {
          this.destroy(particleSystem);
          return;
        }
      }
    }
  }

  applyElementalHit(e, enemies, particleSystem) {
    if (this.element === 'fire') {
      if (particleSystem) particleSystem.spawnExplosion(e.position, 22);
      if (window.AudioSys) window.AudioSys.playFlameBurst();

      // Burning DoT ticks
      setTimeout(() => {
        if (e && !e.isDead) e.takeDamage(Math.floor(this.damage * 0.3), this.position, false, particleSystem);
      }, 260);
      setTimeout(() => {
        if (e && !e.isDead) e.takeDamage(Math.floor(this.damage * 0.2), this.position, false, particleSystem);
      }, 540);
    } else if (this.element === 'ice') {
      if (particleSystem) particleSystem.spawnIceExplosion(e.position, 22);
      if (window.AudioSys) window.AudioSys.playIceCast();

      // Glacial Freeze Slowdown
      const originalSpeed = e.speed;
      e.speed = Math.max(0.7, e.speed * 0.4);
      setTimeout(() => {
        if (e && !e.isDead) e.speed = originalSpeed;
      }, 3000);
    } else if (this.element === 'thunder') {
      if (particleSystem) particleSystem.spawnLightningSparks(e.position, 26);
      if (window.AudioSys) window.AudioSys.playLightningCast();

      // Chain lightning across nearby enemies
      for (let j = 0; j < enemies.length; j++) {
        const other = enemies[j];
        if (other !== e && !other.isDead && other.position.distanceTo(e.position) < 4.5) {
          other.takeDamage(Math.floor(this.damage * 0.55), e.position, false, particleSystem);
          if (particleSystem) particleSystem.spawnLightningSparks(other.position, 12);
        }
      }
    } else if (this.element === 'primordial') {
      // Primordial: Combines Fire Burn, Ice Freeze & Thunder Chain Lightning!
      if (particleSystem) {
        particleSystem.spawnExplosion(e.position, 18);
        particleSystem.spawnIceExplosion(e.position, 16);
        particleSystem.spawnLightningSparks(e.position, 20);
      }
      if (window.AudioSys) {
        window.AudioSys.playFlameBurst();
        window.AudioSys.playLightningCast();
      }

      // Burning ticks
      setTimeout(() => {
        if (e && !e.isDead) e.takeDamage(Math.floor(this.damage * 0.3), this.position, false, particleSystem);
      }, 250);

      // Freeze slow
      const originalSpeed = e.speed;
      e.speed = Math.max(0.6, e.speed * 0.35);
      setTimeout(() => {
        if (e && !e.isDead) e.speed = originalSpeed;
      }, 3200);

      // Thunder Chain across nearby foes
      for (let j = 0; j < enemies.length; j++) {
        const other = enemies[j];
        if (other !== e && !other.isDead && other.position.distanceTo(e.position) < 5.0) {
          other.takeDamage(Math.floor(this.damage * 0.6), e.position, false, particleSystem);
          if (particleSystem) particleSystem.spawnLightningSparks(other.position, 14);
        }
      }
    }
  }

  destroy(particleSystem) {
    if (this.isDead) return;
    this.isDead = true;

    if (particleSystem) {
      if (this.element === 'fire') {
        particleSystem.spawnExplosion(this.position, 24);
      } else if (this.element === 'ice') {
        particleSystem.spawnIceExplosion(this.position, 22);
      } else if (this.element === 'thunder') {
        particleSystem.spawnLightningSparks(this.position, 24);
      } else if (this.element === 'primordial') {
        particleSystem.spawnExplosion(this.position, 25);
        particleSystem.spawnIceExplosion(this.position, 20);
        particleSystem.spawnLightningSparks(this.position, 22);
      }
    }

    this.scene.remove(this.group);
  }
}




