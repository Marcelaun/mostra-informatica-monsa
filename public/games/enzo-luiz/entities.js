/**
 * Entities Module: Player & Monster 3D Models, AI, Animations, Weapons and Armor Sets
 */

const WEAPONS_DATA = {
    iron_sword: {
        id: 'iron_sword',
        name: 'Espada de Ferro Nobre',
        icon: '🗡️',
        levelRequired: 1,
        damage: 32,
        reach: 3.4,
        cooldown: 0.38,
        color: 0x94a3b8,
        colorClass: 'damage-spark',
        desc: 'Espada de aço forjado com corte ágil e golpes equilibrados.'
    },
    flame_blade: {
        id: 'flame_blade',
        name: 'Lâmina do Vulcão',
        icon: '🔥🗡️',
        levelRequired: 2,
        damage: 62,
        reach: 3.7,
        cooldown: 0.48,
        burnDamage: 22,
        color: 0xf97316,
        colorClass: 'damage-fire',
        desc: 'Espada de basalto com lâmina de magma vivo. Incinera os inimigos atingidos.'
    },
    holy_blade: {
        id: 'holy_blade',
        name: 'Espada Rúnica Sagrada',
        icon: '✨⚔️',
        levelRequired: 3,
        damage: 88,
        reach: 4.0,
        cooldown: 0.45,
        lifesteal: 0.15,
        color: 0xfbbf24,
        colorClass: 'damage-heal',
        desc: 'Lâmina de luz solar. Restaura vida equivalente a 15% do dano causado.'
    },
    thunder_spear: {
        id: 'thunder_spear',
        name: 'Lança do Relâmpago',
        icon: '⚡🔱',
        levelRequired: 4,
        damage: 120,
        reach: 5.2,
        cooldown: 0.52,
        pierce: true,
        color: 0x00f0ff,
        colorClass: 'damage-lightning',
        desc: 'Lança celestial de ponta dupla que dispara faíscas e perfura inimigos.'
    },
    void_scythe: {
        id: 'void_scythe',
        name: 'Foice Astral do Vácuo',
        icon: '🌌🌙',
        levelRequired: 5,
        damage: 185,
        reach: 4.6,
        cooldown: 0.65,
        spin360: true,
        color: 0xc084fc,
        colorClass: 'damage-crit',
        desc: 'Foice celestial forjada no cosmos. Executa giros colossais em 360 graus.'
    }
};

const ARMORS_DATA = {
    robe: {
        id: 'robe',
        name: 'Manto do Aprendiz',
        icon: '🥋',
        levelRequired: 1,
        hpBonus: 0,
        defense: 0.0,
        speedBonus: 0.6,
        manaBonus: 15,
        desc: 'Traje de tecido que proporciona agilidade e foco mágico inicial.'
    },
    knight_plate: {
        id: 'knight_plate',
        name: 'Armadura do Cavaleiro',
        icon: '🛡️',
        levelRequired: 2,
        hpBonus: 70,
        defense: 0.18,
        speedBonus: 0.0,
        manaBonus: 20,
        desc: 'Peitoral de aço maciço com elmo de ferro e ombreiras. +70 HP, +18% Defesa.'
    },
    magma_plate: {
        id: 'magma_plate',
        name: 'Armadura do Vulcão',
        icon: '🌋',
        levelRequired: 3,
        hpBonus: 140,
        defense: 0.26,
        speedBonus: 0.2,
        manaBonus: 35,
        damageBonus: 0.20,
        desc: 'Placas de basalto com rachaduras de lava. +140 HP, +26% Defesa, +20% Dano.'
    },
    paladin_plate: {
        id: 'paladin_plate',
        name: 'Armadura Sagrada do Paladino',
        icon: '👑',
        levelRequired: 4,
        hpBonus: 210,
        defense: 0.34,
        speedBonus: 0.4,
        manaBonus: 50,
        damageBonus: 0.25,
        desc: 'Armadura dourada com cruz solar e asas de glória. +210 HP, +34% Defesa.'
    },
    celestial_plate: {
        id: 'celestial_plate',
        name: 'Regalia Divina Celestial',
        icon: '🌟',
        levelRequired: 5,
        hpBonus: 320,
        defense: 0.45,
        speedBonus: 0.8,
        manaBonus: 80,
        damageBonus: 0.40,
        desc: 'Armadura de cristal estelar com coroa solar divina. +320 HP, +45% Defesa, +40% Dano.'
    }
};

const SKILLS_TREE_DATA = {
    fire_branch: {
        id: 'fire_branch',
        name: '🔥 Fogo & Destruição',
        color: '#f97316',
        skills: [
            {
                id: 'fire_spark_boost',
                name: 'Centelha Ardente',
                icon: '⚡🔥',
                tier: 1,
                maxLevel: 3,
                desc: 'Aumenta o dano da Centelha Fraca e concede chance de queimar alvos.',
                getBonusText: (lvl) => lvl > 0 ? `+${lvl * 15}% Dano de Centelha | ${lvl * 12}% Chance de Queimar` : '+15% Dano de Centelha | 12% Chance de Queimar por ponto',
                requires: null
            },
            {
                id: 'fire_fireball_aoe',
                name: 'Ignição Concentrada',
                icon: '💥',
                tier: 2,
                maxLevel: 3,
                desc: 'Expande o raio de impacto da Bola de Fogo e aumenta seu dano explosivo.',
                getBonusText: (lvl) => lvl > 0 ? `+${lvl * 25}% Área de Explosão | +${lvl * 20}% Dano` : '+25% Área e +20% Dano por ponto',
                requires: 'fire_spark_boost'
            },
            {
                id: 'fire_burn_dot',
                name: 'Pira Voraz',
                icon: '🌋',
                tier: 3,
                maxLevel: 2,
                desc: 'Inimigos queimados sofrem dano contínuo e recebem dano ampliado de armas.',
                getBonusText: (lvl) => lvl > 0 ? `Queima causa ${lvl * 16} dano/seg | +${lvl * 20}% Dano de Armas em queimados` : 'Queima contínua amplifica golpes de armas',
                requires: 'fire_fireball_aoe'
            },
            {
                id: 'fire_apocalypse',
                name: 'Chuva do Apocalipse',
                icon: '☄️🔥',
                tier: 4,
                maxLevel: 1,
                desc: 'O Meteoro Celestial fragmenta-se em 3 meteoritos menores na área de impacto!',
                getBonusText: (lvl) => lvl > 0 ? 'DESPERTADO: 3 Mini-Meteoros adicionais ao impactar' : 'Invoca 3 fragmentos de cometa ao impactar',
                requires: 'fire_burn_dot'
            }
        ]
    },
    storm_branch: {
        id: 'storm_branch',
        name: '⚡ Trovões & Velocidade',
        color: '#00f0ff',
        skills: [
            {
                id: 'storm_speed',
                name: 'Passos de Trovão',
                icon: '👟⚡',
                tier: 1,
                maxLevel: 3,
                desc: 'Aumenta a velocidade de movimento do herói e acelera a recuperação de esquiva.',
                getBonusText: (lvl) => lvl > 0 ? `+${(lvl * 1.0).toFixed(1)} m/s Velocidade | -${lvl * 15}% Recarga da Esquiva` : '+1.0 m/s Velocidade | -15% Recarga da Esquiva por ponto',
                requires: null
            },
            {
                id: 'storm_chain',
                name: 'Condução Voltaica',
                icon: '🌩️🔗',
                tier: 2,
                maxLevel: 3,
                desc: 'A Tempestade de Raios salta para mais monstros e tem recarga reduzida.',
                getBonusText: (lvl) => lvl > 0 ? `+${lvl * 2} Alvos adicionais no raio | -${lvl * 15}% Tempo de Recarga` : '+2 Alvos em cadeia e -15% Recarga por ponto',
                requires: 'storm_speed'
            },
            {
                id: 'storm_mana_flow',
                name: 'Fluxo Cósmico',
                icon: '🌌💧',
                tier: 3,
                maxLevel: 3,
                desc: 'Reduz o consumo de Mana de todas as magias e gera regeneração passiva.',
                getBonusText: (lvl) => lvl > 0 ? `-${lvl * 12}% Custo de Mana | +${lvl * 4} MP/seg regenerado` : '-12% Custo de Mana e +4 MP/seg por ponto',
                requires: 'storm_chain'
            },
            {
                id: 'storm_overcharge',
                name: 'Sobrecarga de Tempestade',
                icon: '⚡⚔️',
                tier: 4,
                maxLevel: 1,
                desc: 'Cada golpe de espada tem 30% de chance de soltar faíscas elétricas nos inimigos vizinhos!',
                getBonusText: (lvl) => lvl > 0 ? 'DESPERTADO: 30% Chance de raio em cadeia em golpes físicos' : 'Armas disparam arcos elétricos nos golpes',
                requires: 'storm_mana_flow'
            }
        ]
    },
    holy_branch: {
        id: 'holy_branch',
        name: '🛡️ Guardião & Vida Sagrada',
        color: '#fbbf24',
        skills: [
            {
                id: 'holy_vigor',
                name: 'Vigor do Guardião',
                icon: '❤️🛡️',
                tier: 1,
                maxLevel: 3,
                desc: 'Aumenta permanentemente o HP máximo e reduz passivamente o dano sofrido.',
                getBonusText: (lvl) => lvl > 0 ? `+${lvl * 40} HP Máximo | +${lvl * 6}% Redução de Dano` : '+40 HP e +6% Defesa passiva por ponto',
                requires: null
            },
            {
                id: 'holy_sanctuary',
                name: 'Aura do Santuário',
                icon: '✨🌿',
                tier: 2,
                maxLevel: 3,
                desc: 'Acelera a cura do Santuário e o Escudo Sagrado cura mais HP ao ser invocado.',
                getBonusText: (lvl) => lvl > 0 ? `+${lvl * 50}% Cura no Santuário | +${lvl * 30} HP na ativação do Escudo` : 'Santuário cura 50% mais rápido e Escudo cura mais',
                requires: 'holy_vigor'
            },
            {
                id: 'holy_retribution',
                name: 'Retribuição Rúnica',
                icon: '🪞⚔️',
                tier: 3,
                maxLevel: 2,
                desc: 'Com o Escudo Sagrado ativo, reflete dano aos agressores e causa dano de luz ao redor.',
                getBonusText: (lvl) => lvl > 0 ? `Reflete ${lvl * 35}% do dano | Pulso divino de ${lvl * 25} dano ao ativar` : 'Reflete 35% do dano de volta aos agressores',
                requires: 'holy_sanctuary'
            },
            {
                id: 'holy_immortal',
                name: 'Avatar da Ressurreição',
                icon: '👼👑',
                tier: 4,
                maxLevel: 1,
                desc: 'Ao sofrer dano fatal, a Luz Divina rescata sua alma, curando 60% de HP instantaneamente (90s recarga).',
                getBonusText: (lvl) => lvl > 0 ? 'DESPERTADO: Imunidade a 1 morte fatal a cada 90s (cura 60% HP)' : 'Salva você da morte restaurando 60% de HP',
                requires: 'holy_retribution'
            }
        ]
    }
};

class Player {
    constructor(scene) {
        this.scene = scene;
        this.level = 1;
        this.xp = 0;
        this.maxXp = 100;
        this.baseMaxHp = 150;
        this.maxHp = 150;
        this.hp = 150;
        this.baseMaxMana = 200;
        this.maxMana = 200;
        this.mana = 200;
        this.baseSpeed = 10.5;
        this.speed = 10.5;
        this.isDashing = false;
        this.dashCooldown = 0;
        this.dashDuration = 0;
        this.isInvulnerable = false;
        this.shieldActive = false;
        this.shieldTimer = 0;

        // Skill Tree Progression & Active Spells (TODOS OS PODERES LIBERADOS!)
        this.skillPoints = 14; // 14 Pontos de Habilidade iniciais para upar as magias no Grimório e Árvore!
        this.skills = {};
        this.spellLevels = {
            spark: 1,
            fireball: 1,
            shield: 1,
            lightning: 1,
            meteor: 1,
            ice_nova: 1,
            divine_slash: 1
        };
        this.equippedSlots = ['spark', 'fireball', 'shield', 'lightning', 'meteor'];
        this.resurrectionCooldown = 0;

        // Weapons and Armor Equipment (Todas Liberadas para uso livre)
        this.currentWeapon = 'iron_sword';
        this.currentArmor = 'robe';
        this.weaponsUnlocked = ['iron_sword', 'flame_blade', 'holy_blade', 'thunder_spear', 'void_scythe'];
        this.armorsUnlocked = ['robe', 'knight_plate', 'magma_plate', 'paladin_plate', 'celestial_plate'];
        this.weaponMeshes = {};
        this.armorMeshes = {};
        this.weaponSwingTimer = 0;
        this.weaponCooldown = 0;

        // Animation Timers
        this.walkCycle = 0;
        this.castAnimTimer = 0;

        // Visual Meshes
        this.mesh = new THREE.Group();
        this.buildHumanModel();
        this.buildWeaponModels();
        this.buildArmorModels();
        this.scene.add(this.mesh);

        // Visual Evolution Elements (unlocked per level)
        this.evolutionParts = {};
        this.buildEvolutionVisuals();
        this.updateEvolutionVisuals();
        this.updateEquipmentStats();
    }

    getSkillLevel(skillId) {
        return this.skills[skillId] || 0;
    }

    upgradeSkill(skillId) {
        if (this.skillPoints <= 0) return { success: false, reason: 'Sem pontos suficientes!' };

        // Find skill definition
        let foundSkill = null;
        for (let branchKey in SKILLS_TREE_DATA) {
            const sk = SKILLS_TREE_DATA[branchKey].skills.find(s => s.id === skillId);
            if (sk) {
                foundSkill = sk;
                break;
            }
        }
        if (!foundSkill) return { success: false, reason: 'Habilidade não encontrada' };

        const currentLvl = this.getSkillLevel(skillId);
        if (currentLvl >= foundSkill.maxLevel) {
            return { success: false, reason: 'Nível máximo atingido!' };
        }

        // Check prerequisite
        if (foundSkill.requires) {
            const reqLvl = this.getSkillLevel(foundSkill.requires);
            if (reqLvl <= 0) {
                return { success: false, reason: 'Desbloqueie o talento anterior primeiro!' };
            }
        }

        this.skillPoints--;
        this.skills[skillId] = currentLvl + 1;
        this.updateEquipmentStats();
        window.soundEngine && window.soundEngine.playSkillUnlock();

        return { success: true, newLevel: this.skills[skillId] };
    }

    resetSkills() {
        let refunded = 0;
        for (let sk in this.skills) {
            refunded += this.skills[sk];
        }
        if (refunded === 0) return false;

        this.skillPoints += refunded;
        this.skills = {};
        this.updateEquipmentStats();
        window.soundEngine && window.soundEngine.playSkillReset();
        return true;
    }

    upgradeSpell(spellId) {
        if (this.skillPoints <= 0) return { success: false, reason: 'Sem pontos de habilidade!' };
        if (!window.SPELLS_DATA || !window.SPELLS_DATA[spellId]) return { success: false, reason: 'Habilidade não encontrada' };

        if (!this.spellLevels[spellId]) this.spellLevels[spellId] = 1;
        if (this.spellLevels[spellId] >= 5) return { success: false, reason: 'Nível máximo atingido (Nv. 5)!' };

        this.skillPoints--;
        this.spellLevels[spellId]++;
        window.soundEngine && window.soundEngine.playSkillUnlock();
        return { success: true, newLevel: this.spellLevels[spellId] };
    }

    equipSpellToSlot(slotIndex, spellId) {
        if (slotIndex < 0 || slotIndex >= 5) return false;
        if (!window.SPELLS_DATA || !window.SPELLS_DATA[spellId]) return false;

        this.equippedSlots[slotIndex] = spellId;
        window.soundEngine && window.soundEngine.playEquipSound();
        return true;
    }

    buildHumanModel() {
        const matSkin = new THREE.MeshStandardMaterial({ color: 0xffd1b3, roughness: 0.6 });
        const matHair = new THREE.MeshStandardMaterial({ color: 0x3d2314, roughness: 0.8 });
        const matClothes = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 });
        const matPants = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
        const matBoots = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 });

        // Torso
        const torsoGeo = new THREE.BoxGeometry(0.7, 0.9, 0.45);
        this.torso = new THREE.Mesh(torsoGeo, matClothes);
        this.torso.position.y = 1.15;
        this.torso.castShadow = true;
        this.mesh.add(this.torso);

        // Head
        const headGeo = new THREE.BoxGeometry(0.45, 0.45, 0.45);
        this.head = new THREE.Mesh(headGeo, matSkin);
        this.head.position.y = 1.85;
        this.head.castShadow = true;
        this.mesh.add(this.head);

        // Hair
        const hairGeo = new THREE.BoxGeometry(0.5, 0.22, 0.5);
        const hair = new THREE.Mesh(hairGeo, matHair);
        hair.position.y = 0.22;
        this.head.add(hair);

        // Glowing Eyes
        const eyeGeo = new THREE.BoxGeometry(0.08, 0.05, 0.05);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        this.leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        this.leftEye.position.set(-0.12, 0.02, 0.23);
        this.rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        this.rightEye.position.set(0.12, 0.02, 0.23);
        this.head.add(this.leftEye);
        this.head.add(this.rightEye);

        // Arms
        const armGeo = new THREE.BoxGeometry(0.22, 0.75, 0.22);

        this.leftArm = new THREE.Mesh(armGeo, matClothes);
        this.leftArm.position.set(-0.5, 1.15, 0);
        this.leftArm.castShadow = true;
        this.mesh.add(this.leftArm);

        this.rightArm = new THREE.Mesh(armGeo, matClothes);
        this.rightArm.position.set(0.5, 1.15, 0);
        this.rightArm.castShadow = true;
        this.mesh.add(this.rightArm);

        // Right Hand Magic Focus / Spark Node
        const sparkNodeGeo = new THREE.SphereGeometry(0.12, 6, 6);
        this.handSparkMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.8 });
        this.handSpark = new THREE.Mesh(sparkNodeGeo, this.handSparkMat);
        this.handSpark.position.set(0, -0.42, 0.05);
        this.rightArm.add(this.handSpark);

        // Legs
        const legGeo = new THREE.BoxGeometry(0.28, 0.8, 0.28);

        this.leftLeg = new THREE.Mesh(legGeo, matPants);
        this.leftLeg.position.set(-0.2, 0.45, 0);
        this.leftLeg.castShadow = true;
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Mesh(legGeo, matPants);
        this.rightLeg.position.set(0.2, 0.45, 0);
        this.rightLeg.castShadow = true;
        this.mesh.add(this.rightLeg);

        // Cape / Mantle
        const capeGeo = new THREE.PlaneGeometry(0.65, 1.1);
        this.capeMat = new THREE.MeshStandardMaterial({
            color: 0x1e3a8a,
            side: THREE.DoubleSide,
            roughness: 0.7
        });
        this.cape = new THREE.Mesh(capeGeo, this.capeMat);
        this.cape.position.set(0, 1.25, -0.26);
        this.cape.rotation.x = 0.15;
        this.mesh.add(this.cape);

        // Ground shadow circle
        const shadowGeo = new THREE.CircleGeometry(0.6, 16);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.35
        });
        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.y = 0.02;
        this.mesh.add(shadow);
    }

    buildWeaponModels() {
        this.weaponHolder = new THREE.Group();
        this.weaponHolder.position.set(0, -0.38, 0.1);
        this.rightArm.add(this.weaponHolder);

        // 1. Espada de Ferro Nobre (Iron Sword)
        const ironGroup = new THREE.Group();
        // Hilt
        const hiltGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.28, 8);
        const hiltMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
        const hilt = new THREE.Mesh(hiltGeo, hiltMat);
        hilt.position.y = -0.14;
        ironGroup.add(hilt);
        // Pommel
        const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8 }));
        pommel.position.y = -0.28;
        ironGroup.add(pommel);
        // Crossguard
        const guardGeo = new THREE.BoxGeometry(0.36, 0.06, 0.08);
        const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
        const guard = new THREE.Mesh(guardGeo, steelMat);
        guard.position.y = 0.02;
        ironGroup.add(guard);
        // Blade
        const bladeGeo = new THREE.BoxGeometry(0.12, 1.1, 0.03);
        const blade = new THREE.Mesh(bladeGeo, steelMat);
        blade.position.y = 0.58;
        ironGroup.add(blade);
        // Blade Tip
        const tipGeo = new THREE.ConeGeometry(0.06, 0.2, 4);
        const tip = new THREE.Mesh(tipGeo, steelMat);
        tip.position.y = 1.18;
        tip.rotation.y = Math.PI / 4;
        ironGroup.add(tip);

        ironGroup.rotation.x = Math.PI / 2;
        ironGroup.scale.set(0.9, 0.9, 0.9);
        this.weaponHolder.add(ironGroup);
        this.weaponMeshes['iron_sword'] = ironGroup;

        // 2. Lâmina Flamejante do Vulcão (Flamebrand Greatsword)
        const flameGroup = new THREE.Group();
        const fHilt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.9 }));
        fHilt.position.y = -0.17;
        flameGroup.add(fHilt);
        const fGuard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.1), new THREE.MeshStandardMaterial({ color: 0x78350f, metalness: 0.6 }));
        fGuard.position.y = 0.02;
        flameGroup.add(fGuard);
        // Broad Jagged Magma Blade
        const fBladeGeo = new THREE.BoxGeometry(0.2, 1.35, 0.05);
        const fBladeMat = new THREE.MeshStandardMaterial({
            color: 0x450a0a,
            emissive: 0xf97316,
            emissiveIntensity: 1.2,
            roughness: 0.3
        });
        const fBlade = new THREE.Mesh(fBladeGeo, fBladeMat);
        fBlade.position.y = 0.72;
        flameGroup.add(fBlade);
        // Ember light
        const fLight = new THREE.PointLight(0xf97316, 1.2, 3);
        fLight.position.y = 0.8;
        flameGroup.add(fLight);

        flameGroup.rotation.x = Math.PI / 2;
        flameGroup.scale.set(0.95, 0.95, 0.95);
        flameGroup.visible = false;
        this.weaponHolder.add(flameGroup);
        this.weaponMeshes['flame_blade'] = flameGroup;

        // 3. Espada Rúnica Sagrada (Holy Lightblade)
        const holyGroup = new THREE.Group();
        const hGuard = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 16), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9 }));
        hGuard.position.y = 0.02;
        holyGroup.add(hGuard);
        // Crystal / Radiant Blade
        const hBladeGeo = new THREE.BoxGeometry(0.14, 1.25, 0.04);
        const hBladeMat = new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xfbbf24,
            emissiveIntensity: 1.6,
            transparent: true,
            opacity: 0.92
        });
        const hBlade = new THREE.Mesh(hBladeGeo, hBladeMat);
        hBlade.position.y = 0.65;
        holyGroup.add(hBlade);
        const hLight = new THREE.PointLight(0xfbbf24, 1.4, 4);
        hLight.position.y = 0.7;
        holyGroup.add(hLight);

        holyGroup.rotation.x = Math.PI / 2;
        holyGroup.visible = false;
        this.weaponHolder.add(holyGroup);
        this.weaponMeshes['holy_blade'] = holyGroup;

        // 4. Lança do Relâmpago (Thunder Spear)
        const spearGroup = new THREE.Group();
        const shaftGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.3, 8);
        const shaftMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 });
        const shaft = new THREE.Mesh(shaftGeo, shaftMat);
        shaft.position.y = 0.4;
        spearGroup.add(shaft);
        // Double spearhead
        const tipGeo1 = new THREE.ConeGeometry(0.12, 0.45, 4);
        const tipMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const sTip = new THREE.Mesh(tipGeo1, tipMat);
        sTip.position.y = 1.65;
        spearGroup.add(sTip);
        const sLight = new THREE.PointLight(0x00f0ff, 1.6, 5);
        sLight.position.y = 1.6;
        spearGroup.add(sLight);

        spearGroup.rotation.x = Math.PI / 2;
        spearGroup.visible = false;
        this.weaponHolder.add(spearGroup);
        this.weaponMeshes['thunder_spear'] = spearGroup;

        // 5. Foice Astral do Vácuo (Void Scythe)
        const scytheGroup = new THREE.Group();
        const scStaffGeo = new THREE.CylinderGeometry(0.05, 0.05, 2.1, 8);
        const scStaffMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
        const scStaff = new THREE.Mesh(scStaffGeo, scStaffMat);
        scStaff.position.y = 0.35;
        scytheGroup.add(scStaff);
        // Crescent curved blade
        const scBladeShape = new THREE.Shape();
        scBladeShape.moveTo(0, 0);
        scBladeShape.quadraticCurveTo(0.6, 0.3, 0.9, -0.6);
        scBladeShape.quadraticCurveTo(0.4, -0.1, 0, -0.15);
        scBladeShape.closePath();
        const scBladeGeo = new THREE.ShapeGeometry(scBladeShape);
        const scBladeMat = new THREE.MeshStandardMaterial({
            color: 0x581c87,
            emissive: 0xa855f7,
            emissiveIntensity: 1.8,
            side: THREE.DoubleSide
        });
        const scBlade = new THREE.Mesh(scBladeGeo, scBladeMat);
        scBlade.position.set(0, 1.35, 0);
        scBlade.rotation.z = Math.PI * 0.15;
        scytheGroup.add(scBlade);
        const scLight = new THREE.PointLight(0xa855f7, 1.8, 5);
        scLight.position.set(0.4, 1.3, 0);
        scytheGroup.add(scLight);

        scytheGroup.rotation.x = Math.PI / 2;
        scytheGroup.visible = false;
        this.weaponHolder.add(scytheGroup);
        this.weaponMeshes['void_scythe'] = scytheGroup;
    }

    buildArmorModels() {
        this.armorGroup = new THREE.Group();
        this.mesh.add(this.armorGroup);

        // Knight Steel Armor (Peitoral e Elmo de Aço)
        const knightGroup = new THREE.Group();
        const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.2 });
        // Chestplate
        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.85, 0.48), steelMat);
        chest.position.y = 1.15;
        knightGroup.add(chest);
        // Helmet Visor
        const helm = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.48), steelMat);
        helm.position.y = 1.95;
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.06), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
        visor.position.set(0, -0.04, 0.25);
        helm.add(visor);
        knightGroup.add(helm);
        // Shoulders
        const spLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), steelMat);
        spLeft.position.set(-0.55, 1.5, 0);
        const spRight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.32), steelMat);
        spRight.position.set(0.55, 1.5, 0);
        knightGroup.add(spLeft);
        knightGroup.add(spRight);
        knightGroup.visible = false;
        this.armorGroup.add(knightGroup);
        this.armorMeshes['knight_plate'] = knightGroup;

        // Magma Plate (Vulcânica)
        const magmaGroup = new THREE.Group();
        const magmaMat = new THREE.MeshStandardMaterial({
            color: 0x1c1917,
            emissive: 0xef4444,
            emissiveIntensity: 0.6,
            roughness: 0.7
        });
        const mChest = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.5), magmaMat);
        mChest.position.y = 1.15;
        magmaGroup.add(mChest);
        // Horned Helmet
        const mHelm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.5), magmaMat);
        mHelm.position.y = 1.95;
        const hornGeo = new THREE.ConeGeometry(0.08, 0.35, 4);
        const hornMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316 });
        const h1 = new THREE.Mesh(hornGeo, hornMat);
        h1.position.set(-0.25, 0.25, 0);
        h1.rotation.z = Math.PI / 4;
        const h2 = new THREE.Mesh(hornGeo, hornMat);
        h2.position.set(0.25, 0.25, 0);
        h2.rotation.z = -Math.PI / 4;
        mHelm.add(h1);
        mHelm.add(h2);
        magmaGroup.add(mHelm);
        magmaGroup.visible = false;
        this.armorGroup.add(magmaGroup);
        this.armorMeshes['magma_plate'] = magmaGroup;

        // Radiant Paladin Plate (Dourada Sagrada)
        const paladinGroup = new THREE.Group();
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.95, roughness: 0.15 });
        const pChest = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.88, 0.5), goldMat);
        pChest.position.y = 1.15;
        paladinGroup.add(pChest);
        // Golden Coronet
        const coronet = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.05, 8, 16), goldMat);
        coronet.rotation.x = Math.PI / 2;
        coronet.position.y = 2.15;
        paladinGroup.add(coronet);
        paladinGroup.visible = false;
        this.armorGroup.add(paladinGroup);
        this.armorMeshes['paladin_plate'] = paladinGroup;

        // Celestial Deity Regalia (Cristalina Divina)
        const celestialGroup = new THREE.Group();
        const celestialMat = new THREE.MeshStandardMaterial({
            color: 0xec4899,
            emissive: 0xa855f7,
            emissiveIntensity: 0.8,
            metalness: 0.5,
            roughness: 0.1,
            transparent: true,
            opacity: 0.9
        });
        const cChest = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.9, 0.52), celestialMat);
        cChest.position.y = 1.15;
        celestialGroup.add(cChest);
        // Floating Crown Crystals
        for (let i = 0; i < 4; i++) {
            const angle = (i * Math.PI) / 2;
            const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), celestialMat);
            cr.position.set(Math.cos(angle) * 0.35, 2.2, Math.sin(angle) * 0.35);
            celestialGroup.add(cr);
        }
        celestialGroup.visible = false;
        this.armorGroup.add(celestialGroup);
        this.armorMeshes['celestial_plate'] = celestialGroup;
    }

    equipWeapon(weaponId) {
        if (!WEAPONS_DATA[weaponId]) return false;
        this.currentWeapon = weaponId;
        for (let wid in this.weaponMeshes) {
            this.weaponMeshes[wid].visible = wid === weaponId;
        }
        window.soundEngine && window.soundEngine.playEquipSound();
        return true;
    }

    equipArmor(armorId) {
        if (!ARMORS_DATA[armorId]) return false;
        this.currentArmor = armorId;
        for (let aid in this.armorMeshes) {
            this.armorMeshes[aid].visible = aid === armorId;
        }
        this.updateEquipmentStats();
        window.soundEngine && window.soundEngine.playEquipSound();
        return true;
    }

    updateEquipmentStats() {
        const armor = ARMORS_DATA[this.currentArmor] || ARMORS_DATA.robe;

        // Bônus da Árvore de Habilidades
        const holyVigorLvl = this.getSkillLevel('holy_vigor');
        const holyHpBonus = holyVigorLvl * 40;
        const holyDefBonus = holyVigorLvl * 0.06;

        const stormSpeedLvl = this.getSkillLevel('storm_speed');
        const stormSpeedBonus = stormSpeedLvl * 1.0;

        this.maxHp = this.baseMaxHp + (armor.hpBonus || 0) + holyHpBonus;
        this.hp = Math.min(this.hp, this.maxHp);
        this.maxMana = this.baseMaxMana + (armor.manaBonus || 0);
        this.speed = this.baseSpeed + (armor.speedBonus || 0) + stormSpeedBonus;
        this.armorDefense = (armor.defense || 0) + holyDefBonus;
        this.armorDamageBonus = armor.damageBonus || 0;
    }

    performWeaponAttack(monsters, spawnDamageFn) {
        if (this.weaponCooldown > 0) return false;
        const weapon = WEAPONS_DATA[this.currentWeapon] || WEAPONS_DATA.iron_sword;
        this.weaponCooldown = weapon.cooldown;
        this.weaponSwingTimer = 0.26;

        window.soundEngine && window.soundEngine.playSwordSlash();

        // Visual Slash Arc
        this.createSlashArcVisual(weapon.color);

        // Find enemies in reach
        const origin = this.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
        const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.mesh.rotation.y);

        let hitAny = false;
        monsters.forEach(m => {
            if (!m.alive) return;
            const toMonster = m.mesh.position.clone().sub(this.mesh.position);
            toMonster.y = 0;
            const dist = toMonster.length();

            if (dist <= weapon.reach) {
                // Check frontal angle (or 360 for void scythe)
                const dot = forward.dot(toMonster.clone().normalize());
                if (weapon.spin360 || dot > 0.15) {
                    hitAny = true;
                    // Calculate damage with armor bonus
                    let totalDmg = weapon.damage * (1 + (this.armorDamageBonus || 0));
                    totalDmg = Math.floor(totalDmg * THREE.MathUtils.randFloat(0.9, 1.15));

                    // Bonus de dano em alvos queimados (Pira Voraz)
                    const burnSkillLvl = this.getSkillLevel('fire_burn_dot');
                    if (burnSkillLvl > 0 && m.burnTimer > 0) {
                        totalDmg = Math.floor(totalDmg * (1 + burnSkillLvl * 0.20));
                    }

                    m.takeDamage(totalDmg, this);
                    m.applyKnockback(this.mesh.position, 6.0);
                    spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), totalDmg, weapon.colorClass || 'damage-spark');

                    // Sobrecarga de Tempestade (30% de chance de raio estático)
                    if (this.getSkillLevel('storm_overcharge') > 0 && Math.random() < 0.30) {
                        if (window.gameInstance && window.gameInstance.spellManager) {
                            window.gameInstance.spellManager.createLightningArc(
                                this.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)),
                                m.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0))
                            );
                            m.takeDamage(48, this);
                            spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 2.0, 0)), '⚡ 48', 'damage-lightning');
                        }
                    }

                    // Lifesteal
                    if (weapon.lifesteal) {
                        const heal = Math.floor(totalDmg * weapon.lifesteal);
                        this.hp = Math.min(this.maxHp, this.hp + heal);
                        spawnDamageFn(this.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), `+${heal} HP`, 'damage-heal');
                    }
                }
            }
        });

        if (hitAny) {
            window.soundEngine && window.soundEngine.playSwordHit();
        }

        return true;
    }

    createSlashArcVisual(colorHex) {
        const arcGeo = new THREE.RingGeometry(1.2, 2.8, 16, 1, -Math.PI * 0.4, Math.PI * 0.8);
        const arcMat = new THREE.MeshBasicMaterial({
            color: colorHex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85
        });
        const arc = new THREE.Mesh(arcGeo, arcMat);
        arc.position.copy(this.mesh.position).add(new THREE.Vector3(0, 1.2, 0));
        arc.rotation.x = -Math.PI / 2;
        arc.rotation.z = -this.mesh.rotation.y;
        this.scene.add(arc);

        let fadeTimer = 0.15;
        const fadeInterval = setInterval(() => {
            fadeTimer -= 0.03;
            arcMat.opacity = (fadeTimer / 0.15) * 0.85;
            arc.scale.multiplyScalar(1.06);
            if (fadeTimer <= 0) {
                clearInterval(fadeInterval);
                this.scene.remove(arc);
                arcGeo.dispose();
                arcMat.dispose();
            }
        }, 30);
    }

    buildEvolutionVisuals() {
        // NÍVEL 2: Pauldrons de Fogo e Brasas Flutuantes
        const firePauldrons = new THREE.Group();
        const pauldronGeo = new THREE.BoxGeometry(0.3, 0.2, 0.3);
        const pauldronMat = new THREE.MeshStandardMaterial({
            color: 0xb45309,
            emissive: 0xf97316,
            emissiveIntensity: 0.7
        });
        const pLeft = new THREE.Mesh(pauldronGeo, pauldronMat);
        pLeft.position.set(-0.55, 1.5, 0);
        const pRight = new THREE.Mesh(pauldronGeo, pauldronMat);
        pRight.position.set(0.55, 1.5, 0);
        firePauldrons.add(pLeft);
        firePauldrons.add(pRight);
        this.mesh.add(firePauldrons);
        this.evolutionParts.level2 = firePauldrons;

        // NÍVEL 3: Armadura Dourada Sagrada & Auréola Flutuante
        const holyAuraGroup = new THREE.Group();
        const haloGeo = new THREE.TorusGeometry(0.35, 0.04, 8, 24);
        const haloMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.rotation.x = Math.PI / 2;
        halo.position.set(0, 2.2, 0);
        holyAuraGroup.add(halo);
        this.mesh.add(holyAuraGroup);
        this.evolutionParts.level3 = holyAuraGroup;

        // NÍVEL 4: Anéis Elétricos Giratórios & Faíscas de Relâmpago
        const lightningAuraGroup = new THREE.Group();
        const ringGeo = new THREE.TorusGeometry(0.9, 0.03, 6, 24);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        this.lightningRing1 = new THREE.Mesh(ringGeo, ringMat);
        this.lightningRing1.position.y = 1.1;
        this.lightningRing2 = new THREE.Mesh(ringGeo, ringMat);
        this.lightningRing2.position.y = 1.1;
        this.lightningRing2.rotation.x = Math.PI / 3;
        lightningAuraGroup.add(this.lightningRing1);
        lightningAuraGroup.add(this.lightningRing2);
        this.mesh.add(lightningAuraGroup);
        this.evolutionParts.level4 = lightningAuraGroup;

        // NÍVEL 5: ASAS CELESTIAIS DE LUZ DIVINA (Ascended Deity Form)
        const wingsGroup = new THREE.Group();
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.lineTo(1.8, 1.2);
        wingShape.lineTo(2.2, 0.4);
        wingShape.lineTo(1.4, -0.6);
        wingShape.lineTo(0.4, -0.2);
        wingShape.closePath();

        const wingGeo = new THREE.ShapeGeometry(wingShape);
        const wingMat = new THREE.MeshBasicMaterial({
            color: 0xec4899,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });

        this.leftWing = new THREE.Mesh(wingGeo, wingMat);
        this.leftWing.position.set(-0.25, 1.4, -0.3);
        this.leftWing.rotation.y = Math.PI * 0.15;
        this.leftWing.scale.set(0.8, 0.8, 0.8);

        this.rightWing = new THREE.Mesh(wingGeo, wingMat);
        this.rightWing.position.set(0.25, 1.4, -0.3);
        this.rightWing.rotation.y = -Math.PI * 0.15;
        this.rightWing.scale.set(-0.8, 0.8, 0.8);

        wingsGroup.add(this.leftWing);
        wingsGroup.add(this.rightWing);
        this.mesh.add(wingsGroup);
        this.evolutionParts.level5 = wingsGroup;

        // Active Shield Sphere (Bubble)
        const shieldBubbleGeo = new THREE.SphereGeometry(1.6, 16, 16);
        const shieldBubbleMat = new THREE.MeshStandardMaterial({
            color: 0xfbbf24,
            transparent: true,
            opacity: 0.45,
            roughness: 0.1,
            metalness: 0.8,
            emissive: 0xf59e0b,
            emissiveIntensity: 0.6
        });
        this.shieldMesh = new THREE.Mesh(shieldBubbleGeo, shieldBubbleMat);
        this.shieldMesh.position.y = 1.1;
        this.shieldMesh.visible = false;
        this.mesh.add(this.shieldMesh);
    }

    updateEvolutionVisuals() {
        if (this.evolutionParts.level2) this.evolutionParts.level2.visible = this.level >= 2;
        if (this.evolutionParts.level3) this.evolutionParts.level3.visible = this.level >= 3;
        if (this.evolutionParts.level4) this.evolutionParts.level4.visible = this.level >= 4;
        if (this.evolutionParts.level5) this.evolutionParts.level5.visible = this.level >= 5;

        // Evolution colors and eye power
        if (this.level >= 5) {
            this.leftEye.material.color.setHex(0xf43f5e);
            this.rightEye.material.color.setHex(0xf43f5e);
            this.handSparkMat.color.setHex(0xf43f5e);
            this.capeMat.color.setHex(0x7c3aed);
        } else if (this.level >= 4) {
            this.leftEye.material.color.setHex(0xfacc15);
            this.rightEye.material.color.setHex(0xfacc15);
            this.handSparkMat.color.setHex(0xfacc15);
            this.capeMat.color.setHex(0x0284c7);
        } else if (this.level >= 3) {
            this.leftEye.material.color.setHex(0xfbbf24);
            this.rightEye.material.color.setHex(0xfbbf24);
            this.handSparkMat.color.setHex(0xfbbf24);
            this.capeMat.color.setHex(0xd97706);
        } else if (this.level >= 2) {
            this.leftEye.material.color.setHex(0xf97316);
            this.rightEye.material.color.setHex(0xf97316);
            this.handSparkMat.color.setHex(0xf97316);
        }
    }

    gainXp(amount, onLevelUpCallback) {
        this.xp += amount;
        while (this.xp >= this.maxXp) {
            this.xp -= this.maxXp;
            this.levelUp(onLevelUpCallback);
        }
    }

    levelUp(onLevelUpCallback) {
        this.level++;
        this.maxXp = Math.floor(this.maxXp * 1.8);
        this.baseMaxHp += 40;
        this.baseMaxMana += 25;
        this.mana = this.maxMana;
        this.baseSpeed += 0.3;

        // Concede +2 Pontos de Habilidade ao subir de nível
        this.skillPoints += 2;

        // Unlock weapons and armors by level
        if (this.level >= 2) {
            if (!this.weaponsUnlocked.includes('flame_blade')) this.weaponsUnlocked.push('flame_blade');
            if (!this.armorsUnlocked.includes('knight_plate')) this.armorsUnlocked.push('knight_plate');
        }
        if (this.level >= 3) {
            if (!this.weaponsUnlocked.includes('holy_blade')) this.weaponsUnlocked.push('holy_blade');
            if (!this.armorsUnlocked.includes('magma_plate')) this.armorsUnlocked.push('magma_plate');
        }
        if (this.level >= 4) {
            if (!this.weaponsUnlocked.includes('thunder_spear')) this.weaponsUnlocked.push('thunder_spear');
            if (!this.armorsUnlocked.includes('paladin_plate')) this.armorsUnlocked.push('paladin_plate');
        }
        if (this.level >= 5) {
            if (!this.weaponsUnlocked.includes('void_scythe')) this.weaponsUnlocked.push('void_scythe');
            if (!this.armorsUnlocked.includes('celestial_plate')) this.armorsUnlocked.push('celestial_plate');
        }

        this.updateEquipmentStats();
        this.hp = this.maxHp;
        this.updateEvolutionVisuals();

        if (onLevelUpCallback) {
            onLevelUpCallback(this.level);
        }
    }

    activateShield(duration) {
        this.shieldActive = true;
        this.shieldTimer = duration;
        this.shieldMesh.visible = true;
    }

    takeDamage(amount, attacker = null) {
        if (this.isInvulnerable) return 0;

        // Apply armor defense reduction
        let finalDamage = amount * (1 - (this.armorDefense || 0));
        if (this.shieldActive) {
            finalDamage = Math.max(1, Math.floor(finalDamage * 0.3)); // 70% damage reduction from shield

            // Retribuição Rúnica: reflete dano aos agressores
            const retribLvl = this.getSkillLevel('holy_retribution');
            if (retribLvl > 0 && attacker && attacker.alive) {
                const reflectDmg = Math.floor(amount * (retribLvl * 0.35));
                attacker.takeDamage(reflectDmg, this);
                window.gameInstance && window.gameInstance.showFloatingDamage(
                    attacker.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
                    `Refletido: ${reflectDmg}`,
                    'damage-lightning'
                );
            }
        }
        finalDamage = Math.max(1, Math.floor(finalDamage));

        this.hp = Math.max(0, this.hp - finalDamage);

        // Flash hurt
        const flashEl = document.getElementById('screen-flash');
        if (flashEl) {
            flashEl.className = 'hurt';
            setTimeout(() => { flashEl.className = ''; }, 200);
        }

        // Avatar da Ressurreição (Holy Immortal)
        if (this.hp <= 0 && this.getSkillLevel('holy_immortal') > 0 && this.resurrectionCooldown <= 0) {
            this.resurrectionCooldown = 90;
            this.hp = Math.floor(this.maxHp * 0.6);
            window.soundEngine && window.soundEngine.playLevelUp();
            window.gameInstance && window.gameInstance.showAnnouncement(
                'RESSURREIÇÃO DIVINA!',
                'O Avatar Sagrado impediu sua morte!',
                '❤️ +60% HP RESTAURADO'
            );
            if (window.gameInstance && window.gameInstance.spellManager) {
                window.gameInstance.spellManager.createShockwave(this.mesh.position, 0xfbbf24, 12);
            }
            return 0;
        }

        return finalDamage;
    }

    triggerCastAnimation() {
        this.castAnimTimer = 0.25;
    }

    dash(moveDir) {
        if (this.dashCooldown > 0 || this.isDashing) return false;
        this.isDashing = true;
        this.isInvulnerable = true;
        this.dashDuration = 0.22;

        // Redução de recarga da esquiva por Passos de Trovão
        const stormSpeedLvl = this.getSkillLevel('storm_speed');
        const cdMult = 1.0 - (stormSpeedLvl * 0.15);
        this.dashCooldown = Math.max(0.4, 1.2 * cdMult);

        // Direction to dash
        this.dashDir = moveDir.lengthSq() > 0.01 
            ? moveDir.clone().normalize() 
            : new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.mesh.rotation.y);

        window.soundEngine && window.soundEngine.playDash();
        return true;
    }

    update(delta, isMoving) {
        // Cooldowns & Timers
        if (this.dashCooldown > 0) this.dashCooldown -= delta;
        if (this.weaponCooldown > 0) this.weaponCooldown -= delta;
        if (this.resurrectionCooldown > 0) this.resurrectionCooldown -= delta;
        
        // Dash handling
        if (this.isDashing) {
            this.dashDuration -= delta;
            this.mesh.position.addScaledVector(this.dashDir, 26 * delta);

            // Trail ghost particle
            if (Math.random() < 0.6) {
                const trailGeo = new THREE.SphereGeometry(0.3, 6, 6);
                const trailMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.6 });
                const trailMesh = new THREE.Mesh(trailGeo, trailMat);
                trailMesh.position.copy(this.mesh.position).add(new THREE.Vector3(0, 1, 0));
                this.scene.add(trailMesh);
                setTimeout(() => {
                    this.scene.remove(trailMesh);
                    trailGeo.dispose();
                    trailMat.dispose();
                }, 180);
            }

            if (this.dashDuration <= 0) {
                this.isDashing = false;
                this.isInvulnerable = false;
            }
        }

        // Mana regeneration (ampliada por Fluxo Cósmico)
        const stormManaLvl = this.getSkillLevel('storm_mana_flow');
        const regenRate = 22.0 + (stormManaLvl * 6.0);
        if (this.mana < this.maxMana) {
            this.mana = Math.min(this.maxMana, this.mana + regenRate * delta);
        }

        // Shield logic
        if (this.shieldActive) {
            this.shieldTimer -= delta;
            this.shieldMesh.rotation.y += 2 * delta;
            this.shieldMesh.rotation.x += 1 * delta;
            if (this.shieldTimer <= 0) {
                this.shieldActive = false;
                this.shieldMesh.visible = false;
            }
        }

        // Animations: Walking swing
        if (isMoving && !this.isDashing) {
            this.walkCycle += delta * 12;
            const legSwing = Math.sin(this.walkCycle) * 0.6;
            this.leftLeg.rotation.x = legSwing;
            this.rightLeg.rotation.x = -legSwing;
            this.leftArm.rotation.x = -legSwing * 0.7;
            if (this.weaponSwingTimer <= 0 && this.castAnimTimer <= 0) {
                this.rightArm.rotation.x = legSwing * 0.7;
                this.rightArm.rotation.z = 0;
            }

            // Cape swing
            this.cape.rotation.x = 0.35 + Math.sin(this.walkCycle * 2) * 0.15;
        } else {
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
            this.cape.rotation.x = 0.15;
            if (this.weaponSwingTimer <= 0 && this.castAnimTimer <= 0) {
                this.leftArm.rotation.x = 0;
                this.rightArm.rotation.x = 0;
                this.rightArm.rotation.z = 0;
            }
        }

        // Weapon Slash Animation
        if (this.weaponSwingTimer > 0) {
            this.weaponSwingTimer -= delta;
            const progress = 1 - (this.weaponSwingTimer / 0.26);
            // Dynamic diagonal slash from high to low
            this.rightArm.rotation.x = -Math.PI * 0.75 + progress * Math.PI * 0.95;
            this.rightArm.rotation.z = -Math.sin(progress * Math.PI) * 0.6;
            this.rightArm.rotation.y = Math.sin(progress * Math.PI) * 0.4;
        } else if (this.castAnimTimer > 0) {
            // Cast Animation override
            this.castAnimTimer -= delta;
            this.rightArm.rotation.x = -Math.PI * 0.45;
            this.rightArm.rotation.z = 0;
            this.rightArm.rotation.y = 0;
        }

        // Hand Spark pulse
        const s = 1.0 + Math.sin(Date.now() * 0.01) * 0.25;
        this.handSpark.scale.set(s, s, s);

        // Wings Flap (Level 5)
        if (this.level >= 5 && this.leftWing && this.rightWing) {
            const wingFlap = Math.sin(Date.now() * 0.006) * 0.25;
            this.leftWing.rotation.y = Math.PI * 0.15 + wingFlap;
            this.rightWing.rotation.y = -Math.PI * 0.15 - wingFlap;
        }

        // Lightning Rings Spin (Level 4)
        if (this.level >= 4 && this.lightningRing1 && this.lightningRing2) {
            this.lightningRing1.rotation.z += 3 * delta;
            this.lightningRing2.rotation.y += 4 * delta;
        }
    }
}

// Base Monster Class
class Monster {
    constructor(scene, type, x, z) {
        this.scene = scene;
        this.type = type;
        this.alive = true;
        this.stunTimer = 0;
        this.attackCooldown = 0;
        this.mesh = new THREE.Group();
        this.mesh.position.set(x, 0, z);

        // Stats to be configured by subclasses
        this.maxHp = 40;
        this.hp = 40;
        this.speed = 4.0;
        this.damage = 10;
        this.xpReward = 35;
        this.isBoss = false;
        this.name = 'Monstro';

        // Overhead Health Bar
        this.buildFloatingHealthBar();
    }

    buildFloatingHealthBar() {
        const bgGeo = new THREE.PlaneGeometry(1.2, 0.15);
        const bgMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, side: THREE.DoubleSide });
        this.hpBarBg = new THREE.Mesh(bgGeo, bgMat);
        this.hpBarBg.position.y = 2.1;

        const fillGeo = new THREE.PlaneGeometry(1.16, 0.11);
        const fillMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
        this.hpBarFill = new THREE.Mesh(fillGeo, fillMat);
        this.hpBarFill.position.z = 0.01;
        this.hpBarBg.add(this.hpBarFill);

        this.mesh.add(this.hpBarBg);
    }

    updateFloatingHealthBar(camera) {
        if (!this.hpBarBg) return;
        this.hpBarBg.lookAt(camera.position);
        const pct = Math.max(0, this.hp / this.maxHp);
        this.hpBarFill.scale.x = pct;
        this.hpBarFill.position.x = -(1.16 * (1 - pct)) / 2;
    }

    stun(duration) {
        this.stunTimer = duration;
    }

    applyKnockback(fromPos, force) {
        const dir = this.mesh.position.clone().sub(fromPos).normalize();
        dir.y = 0;
        this.mesh.position.addScaledVector(dir, force * 0.12);
    }

    takeDamage(amount, player) {
        if (!this.alive) return;
        this.hp -= amount;

        // Flash red
        this.mesh.traverse(child => {
            if (child.isMesh && child.material && child !== this.hpBarFill && child !== this.hpBarBg) {
                if (!child.userData.origColor) {
                    child.userData.origColor = child.material.color.clone();
                }
                child.material.color.setHex(0xffffff);
                setTimeout(() => {
                    if (child.userData.origColor) {
                        child.material.color.copy(child.userData.origColor);
                    }
                }, 120);
            }
        });

        if (this.hp <= 0) {
            this.hp = 0;
            this.die(player);
        }
    }

    die(player) {
        this.alive = false;
        window.soundEngine && window.soundEngine.playMonsterDie();

        // Give XP to player
        if (player) {
            player.gainXp(this.xpReward, (lvl) => {
                window.gameInstance && window.gameInstance.onPlayerLevelUp(lvl);
            });
        }

        // Notify quests
        window.questManager && window.questManager.onMonsterKilled(this);

        // Death shrink animation
        let scale = 1.0;
        const deathInterval = setInterval(() => {
            scale -= 0.15;
            this.mesh.scale.set(scale, scale, scale);
            this.mesh.position.y -= 0.1;
            if (scale <= 0.1) {
                clearInterval(deathInterval);
                this.scene.remove(this.mesh);
            }
        }, 30);
    }

    update(delta, player, camera) {
        if (!this.alive) return;

        this.updateFloatingHealthBar(camera);

        if (this.stunTimer > 0) {
            this.stunTimer -= delta;
            return;
        }

        if (this.attackCooldown > 0) {
            this.attackCooldown -= delta;
        }

        // Dano contínuo de queimadura (Pira Voraz)
        if (this.burnTimer > 0) {
            this.burnTimer -= delta;
            this.burnTickTimer = (this.burnTickTimer || 0) - delta;
            if (this.burnTickTimer <= 0) {
                this.burnTickTimer = 0.6;
                const burnSkill = (player && player.getSkillLevel) ? player.getSkillLevel('fire_burn_dot') : 0;
                const dotDmg = 8 + burnSkill * 8;
                this.hp = Math.max(0, this.hp - dotDmg);
                window.gameInstance && window.gameInstance.showFloatingDamage(
                    this.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0)),
                    `🔥 ${dotDmg}`,
                    'damage-fire'
                );
                if (this.hp <= 0) {
                    this.die(player);
                    return;
                }
            }
        }

        // Aggro & Chase AI
        const dist = this.mesh.position.distanceTo(player.mesh.position);
        const aggroRange = this.isBoss ? 50 : 25;
        const attackRange = this.isBoss ? 4.2 : 1.8;

        if (dist <= aggroRange && dist > attackRange) {
            const dir = player.mesh.position.clone().sub(this.mesh.position);
            dir.y = 0;
            dir.normalize();

            this.mesh.position.addScaledVector(dir, this.speed * delta);
            this.mesh.rotation.y = Math.atan2(dir.x, dir.z);
        } else if (dist <= attackRange && this.attackCooldown <= 0) {
            this.performAttack(player);
        }
    }

    performAttack(player) {
        this.attackCooldown = 1.4;
        player.takeDamage(this.damage, this);
        window.soundEngine && window.soundEngine.playPlayerHurt();
    }
}

// 1. Gosma Sombria (Slime Monster)
class SlimeMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'slime', x, z);
        this.name = 'Gosma Sombria';
        this.maxHp = 35;
        this.hp = 35;
        this.speed = 3.6;
        this.damage = 10;
        this.xpReward = 35;

        this.buildSlimeModel();
        this.scene.add(this.mesh);
    }

    buildSlimeModel() {
        const slimeGeo = new THREE.SphereGeometry(0.8, 12, 10);
        const slimeMat = new THREE.MeshStandardMaterial({
            color: 0x8b5cf6,
            roughness: 0.1,
            metalness: 0.2,
            transparent: true,
            opacity: 0.85
        });
        this.body = new THREE.Mesh(slimeGeo, slimeMat);
        this.body.position.y = 0.7;
        this.mesh.add(this.body);

        // Core
        const coreGeo = new THREE.DodecahedronGeometry(0.35, 0);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0x4c1d95 });
        const core = new THREE.Mesh(coreGeo, coreMat);
        this.body.add(core);

        // Cute glowing eyes
        const eyeGeo = new THREE.SphereGeometry(0.12, 6, 6);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.25, 0.2, 0.65);
        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.25, 0.2, 0.65);
        this.body.add(leftEye);
        this.body.add(rightEye);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        // Slime bounce squish animation
        const bounce = Math.sin(Date.now() * 0.008 + this.mesh.position.x);
        this.body.scale.set(1 + bounce * 0.15, 1 - bounce * 0.2, 1 + bounce * 0.15);
    }
}

// 2. Goblin da Floresta Negra (Forest Goblin)
class GoblinMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'goblin', x, z);
        this.name = 'Goblin da Floresta';
        this.maxHp = 65;
        this.hp = 65;
        this.speed = 5.2;
        this.damage = 16;
        this.xpReward = 65;

        this.buildGoblinModel();
        this.scene.add(this.mesh);
    }

    buildGoblinModel() {
        const matSkin = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
        const matClothes = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
        const matClub = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.4), matClothes);
        torso.position.y = 0.9;
        this.mesh.add(torso);

        // Head
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.4, 0.4), matSkin);
        head.position.y = 1.45;
        this.mesh.add(head);

        // Pointy Goblin Ears
        const earGeo = new THREE.ConeGeometry(0.12, 0.35, 4);
        const leftEar = new THREE.Mesh(earGeo, matSkin);
        leftEar.rotation.z = Math.PI / 2.5;
        leftEar.position.set(-0.35, 0.05, 0);
        const rightEar = new THREE.Mesh(earGeo, matSkin);
        rightEar.rotation.z = -Math.PI / 2.5;
        rightEar.position.set(0.35, 0.05, 0);
        head.add(leftEar);
        head.add(rightEar);

        // Glowing Yellow Eyes
        const eyeGeo = new THREE.BoxGeometry(0.08, 0.06, 0.05);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const e1 = new THREE.Mesh(eyeGeo, eyeMat);
        e1.position.set(-0.12, 0.05, 0.22);
        const e2 = new THREE.Mesh(eyeGeo, eyeMat);
        e2.position.set(0.12, 0.05, 0.22);
        head.add(e1);
        head.add(e2);

        // Spiked Club in hand
        const club = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 1.1, 6), matClub);
        club.position.set(0.5, 0.9, 0.3);
        club.rotation.x = Math.PI / 3;
        this.mesh.add(club);
    }
}

// 3. Besta do Vácuo / Lobo Espectral (Shadow Beast)
class ShadowHoundMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'hound', x, z);
        this.name = 'Besta do Vácuo';
        this.maxHp = 110;
        this.hp = 110;
        this.speed = 6.2;
        this.damage = 24;
        this.xpReward = 110;

        this.buildHoundModel();
        this.scene.add(this.mesh);
    }

    buildHoundModel() {
        const matBody = new THREE.MeshStandardMaterial({
            color: 0x0f172a,
            roughness: 0.4,
            emissive: 0x3b0764,
            emissiveIntensity: 0.5
        });

        // Elongated Quadruped Body
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 1.4), matBody);
        body.position.y = 0.8;
        this.mesh.add(body);

        // Beast Head with Horns
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.7), matBody);
        head.position.set(0, 1.1, 0.8);
        this.mesh.add(head);

        const hornGeo = new THREE.ConeGeometry(0.08, 0.4, 4);
        const hornMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
        const h1 = new THREE.Mesh(hornGeo, hornMat);
        h1.position.set(-0.2, 0.35, 0);
        h1.rotation.x = -Math.PI / 4;
        const h2 = new THREE.Mesh(hornGeo, hornMat);
        h2.position.set(0.2, 0.35, 0);
        h2.rotation.x = -Math.PI / 4;
        head.add(h1);
        head.add(h2);

        // Glowing Purple Eyes
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
        const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 4, 4), eyeMat);
        e1.position.set(-0.16, 0.1, 0.36);
        const e2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 4, 4), eyeMat);
        e2.position.set(0.16, 0.1, 0.36);
        head.add(e1);
        head.add(e2);
    }
}

// 4. BOSS: Golem Titânico Ancestral (Ancient Titan Golem)
class TitanGolemBoss extends Monster {
    constructor(scene, x, z) {
        super(scene, 'boss_golem', x, z);
        this.name = 'Golem Titânico Ancestral';
        this.maxHp = 650;
        this.hp = 650;
        this.speed = 3.8;
        this.damage = 38;
        this.xpReward = 800;
        this.isBoss = true;

        this.phase = 1;
        this.quakeTimer = 4.0;

        // Custom Boss Size & Model
        this.buildGolemModel();
        this.scene.add(this.mesh);

        // Adjust floating HP bar position for giant size
        this.hpBarBg.position.y = 5.2;
        this.hpBarBg.scale.set(2.5, 2.0, 1);
    }

    buildGolemModel() {
        const volcanicTex = TextureGenerator.createGolemVolcanicTexture();
        const matStone = new THREE.MeshStandardMaterial({
            map: volcanicTex,
            roughness: 0.8,
            metalness: 0.1
        });

        const matLava = new THREE.MeshStandardMaterial({
            color: 0xff3b00,
            emissive: 0xef4444,
            emissiveIntensity: 1.8
        });

        // Massive Torso
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 1.8), matStone);
        this.torso.position.y = 2.8;
        this.torso.castShadow = true;
        this.mesh.add(this.torso);

        // Glowing Lava Core in Chest
        const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 0), matLava);
        core.position.set(0, 0.2, 0.95);
        this.torso.add(core);

        // Massive Golem Head
        this.head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.3), matStone);
        this.head.position.y = 4.2;
        this.mesh.add(this.head);

        // Fiery Glowing Eye Visor
        const visor = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.25, 0.2), matLava);
        visor.position.set(0, 0.1, 0.65);
        this.head.add(visor);

        // Colossal Stone Fist Arms
        const armGeo = new THREE.BoxGeometry(0.9, 2.2, 0.9);
        this.leftArm = new THREE.Mesh(armGeo, matStone);
        this.leftArm.position.set(-1.8, 2.6, 0);
        this.mesh.add(this.leftArm);

        this.rightArm = new THREE.Mesh(armGeo, matStone);
        this.rightArm.position.set(1.8, 2.6, 0);
        this.mesh.add(this.rightArm);

        // Stone Pillars for Legs
        const legGeo = new THREE.BoxGeometry(1.0, 1.8, 1.0);
        this.leftLeg = new THREE.Mesh(legGeo, matStone);
        this.leftLeg.position.set(-0.8, 0.9, 0);
        this.mesh.add(this.leftLeg);

        this.rightLeg = new THREE.Mesh(legGeo, matStone);
        this.rightLeg.position.set(0.8, 0.9, 0);
        this.mesh.add(this.rightLeg);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        // Boss Phase Checks
        if (this.hp <= this.maxHp * 0.5 && this.phase === 1) {
            this.phase = 2;
            this.speed = 4.8;
            window.soundEngine && window.soundEngine.playBossRoar();
            window.gameInstance && window.gameInstance.showDialogue('Golem Titânico Ancestral', 'ROAAARRR! A TERRA TREME COM A FÚRIA DO TITÃ!');
            // Spawn minion slimes
            window.gameInstance && window.gameInstance.spawnBossMinions(this.mesh.position);
        }

        // Seismic Quake special attack
        this.quakeTimer -= delta;
        if (this.quakeTimer <= 0) {
            this.quakeTimer = THREE.MathUtils.randFloat(5.0, 7.5);
            this.performSeismicQuake(player);
        }

        // Arm swing animation
        this.leftArm.rotation.x = Math.sin(Date.now() * 0.003) * 0.3;
        this.rightArm.rotation.x = -Math.sin(Date.now() * 0.003) * 0.3;
    }

    performSeismicQuake(player) {
        window.soundEngine && window.soundEngine.playMegaDetonation();
        window.gameInstance && window.gameInstance.triggerScreenShake(0.6, 1.5);

        // Visual Shockwave
        if (window.gameInstance && window.gameInstance.spellManager) {
            window.gameInstance.spellManager.createShockwave(this.mesh.position, 0xef4444, 12);
        }

        // Check if player is close enough to take quake damage
        const dist = this.mesh.position.distanceTo(player.mesh.position);
        if (dist <= 12) {
            player.takeDamage(28);
            window.soundEngine && window.soundEngine.playPlayerHurt();
        }
    }
}

// 5. SUPREMO CHEFE: Ignis, o Dragão de Cinzas (Ancient Fire Dragon)
class DragonBoss extends Monster {
    constructor(scene, x, z) {
        super(scene, 'boss_dragon', x, z);
        this.name = 'Ignis, o Dragão de Cinzas';
        this.maxHp = 1200;
        this.hp = 1200;
        this.speed = 4.8;
        this.damage = 44;
        this.xpReward = 1500;
        this.isBoss = true;
        this.isDragon = true;

        this.phase = 1; // 1: Ground/Breath, 2: Flight/Meteors (<=65% HP), 3: Infernal Overdrive (<=30% HP)
        this.state = 'ground'; // 'ground', 'breath', 'takeoff', 'flying', 'divebomb'
        this.breathCooldown = 5.0;
        this.flightCooldown = 16.0;
        this.wingTimer = 0;
        this.breathTimer = 0;
        this.flightTimer = 0;
        this.meteorTimer = 0;
        this.meteorsToRain = 0;
        this.diveTarget = new THREE.Vector3();

        this.buildDragonModel();
        this.scene.add(this.mesh);

        // Position HP bar higher for the huge dragon
        this.hpBarBg.position.y = 5.6;
        this.hpBarBg.scale.set(3.2, 2.2, 1);
    }

    buildDragonModel() {
        const matBody = new THREE.MeshStandardMaterial({
            color: 0x1c1917,
            roughness: 0.65,
            metalness: 0.25
        });
        const matUnderbelly = new THREE.MeshStandardMaterial({
            color: 0x7f1d1d,
            emissive: 0x450a0a,
            emissiveIntensity: 0.5,
            roughness: 0.5
        });
        const matLavaVein = new THREE.MeshStandardMaterial({
            color: 0xff3b00,
            emissive: 0xf97316,
            emissiveIntensity: 1.6
        });
        this.matEyes = new THREE.MeshBasicMaterial({ color: 0xf97316 });
        const matHorns = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.3 });
        const matWings = new THREE.MeshStandardMaterial({
            color: 0x991b1b,
            emissive: 0xf97316,
            emissiveIntensity: 0.45,
            transparent: true,
            opacity: 0.88,
            side: THREE.DoubleSide
        });

        // 1. Torso Central
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 3.8), matBody);
        this.torso.position.y = 2.4;
        this.torso.castShadow = true;
        this.mesh.add(this.torso);

        // Placa Ventral / Peitoral com Chamas
        const underbelly = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 3.4), matUnderbelly);
        underbelly.position.y = -0.8;
        this.torso.add(underbelly);

        // Núcleo de Fogo Interno no Peito
        const chestCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), matLavaVein);
        chestCore.position.set(0, -0.2, 1.4);
        this.torso.add(chestCore);

        // Espinhos Dorsais (Dorsal Ridges)
        for (let i = 0; i < 5; i++) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 4), matHorns);
            spike.position.set(0, 1.1, -1.4 + i * 0.7);
            spike.rotation.x = -Math.PI * 0.12;
            this.torso.add(spike);
        }

        // 2. Pescoço e Cabeça Dracônica Articulada
        this.neckGroup = new THREE.Group();
        this.neckGroup.position.set(0, 0.6, 1.8);

        const neck1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.1, 1.4), matBody);
        neck1.position.set(0, 0.6, 0.6);
        this.neckGroup.add(neck1);

        const neck2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 1.2), matBody);
        neck2.position.set(0, 1.4, 1.4);
        this.neckGroup.add(neck2);

        this.head = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.8), matBody);
        this.head.position.set(0, 2.0, 2.4);

        // Focinho
        const snout = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 1.2), matBody);
        snout.position.set(0, -0.1, 1.2);
        this.head.add(snout);

        // Mandíbula Inferior Articulada (Abre no sopro de fogo)
        this.jaw = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 1.3), matUnderbelly);
        this.jaw.position.set(0, -0.45, 1.1);
        this.head.add(this.jaw);

        // Grandes Chifres Dracônicos
        const hornGeo = new THREE.ConeGeometry(0.2, 1.8, 5);
        const hornL = new THREE.Mesh(hornGeo, matHorns);
        hornL.position.set(-0.55, 0.8, -0.5);
        hornL.rotation.x = -Math.PI * 0.3;
        hornL.rotation.z = -0.2;
        const hornR = new THREE.Mesh(hornGeo, matHorns);
        hornR.position.set(0.55, 0.8, -0.5);
        hornR.rotation.x = -Math.PI * 0.3;
        hornR.rotation.z = 0.2;
        this.head.add(hornL);
        this.head.add(hornR);

        // Olhos Brilhantes
        const eyeGeo = new THREE.SphereGeometry(0.14, 6, 6);
        const eyeL = new THREE.Mesh(eyeGeo, this.matEyes);
        eyeL.position.set(-0.55, 0.2, 0.5);
        const eyeR = new THREE.Mesh(eyeGeo, this.matEyes);
        eyeR.position.set(0.55, 0.2, 0.5);
        this.head.add(eyeL);
        this.head.add(eyeR);

        // Ponto de Luz e Emissão na Boca
        this.mouthLight = new THREE.PointLight(0xff4500, 0, 15);
        this.mouthLight.position.set(0, -0.2, 1.6);
        this.head.add(this.mouthLight);

        this.neckGroup.add(this.head);
        this.torso.add(this.neckGroup);

        // 3. Asas Colossais (Left & Right Wings with Joint Articulation)
        this.buildWings(matHorns, matWings);

        // 4. Cauda Articulada com Lâmina de Fim
        this.tail = new THREE.Group();
        this.tail.position.set(0, -0.1, -1.9);

        const tailGeo1 = new THREE.BoxGeometry(1.2, 1.0, 1.5);
        const t1 = new THREE.Mesh(tailGeo1, matBody);
        t1.position.z = -0.7;
        this.tail.add(t1);

        const tailGeo2 = new THREE.BoxGeometry(0.9, 0.8, 1.6);
        const t2 = new THREE.Mesh(tailGeo2, matBody);
        t2.position.z = -2.1;
        this.tail.add(t2);

        const tailGeo3 = new THREE.BoxGeometry(0.6, 0.6, 1.8);
        const t3 = new THREE.Mesh(tailGeo3, matBody);
        t3.position.z = -3.7;
        this.tail.add(t3);

        // Lâmina Espinho no Fim da Cauda
        const spadeGeo = new THREE.ConeGeometry(0.6, 1.2, 3);
        const spade = new THREE.Mesh(spadeGeo, matHorns);
        spade.rotation.x = -Math.PI / 2;
        spade.position.set(0, 0, -4.8);
        this.tail.add(spade);

        this.torso.add(this.tail);

        // 5. Pernas e Garras
        this.buildLegs(matBody, matHorns);
    }

    buildWings(matBone, matMembrane) {
        // Asa Esquerda
        this.leftWingGroup = new THREE.Group();
        this.leftWingGroup.position.set(-1.1, 0.6, 0.2);

        const boneArmGeo = new THREE.CylinderGeometry(0.18, 0.24, 2.6, 6);
        const boneArmL = new THREE.Mesh(boneArmGeo, matBone);
        boneArmL.rotation.z = Math.PI * 0.42;
        boneArmL.position.set(-1.1, 0.7, 0);
        this.leftWingGroup.add(boneArmL);

        // Membrana da Asa Esquerda (Low poly bat-wing polygon)
        const wingShapeL = new THREE.Shape();
        wingShapeL.moveTo(0, 0);
        wingShapeL.lineTo(-2.8, 1.8);
        wingShapeL.lineTo(-4.4, 0.8);
        wingShapeL.lineTo(-4.2, -0.8);
        wingShapeL.lineTo(-2.6, -1.2);
        wingShapeL.lineTo(-0.8, -0.8);
        wingShapeL.closePath();

        const wingGeoL = new THREE.ShapeGeometry(wingShapeL);
        const wingMeshL = new THREE.Mesh(wingGeoL, matMembrane);
        wingMeshL.position.set(0, 0, -0.05);
        this.leftWingGroup.add(wingMeshL);
        this.torso.add(this.leftWingGroup);

        // Asa Direita
        this.rightWingGroup = new THREE.Group();
        this.rightWingGroup.position.set(1.1, 0.6, 0.2);

        const boneArmR = new THREE.Mesh(boneArmGeo, matBone);
        boneArmR.rotation.z = -Math.PI * 0.42;
        boneArmR.position.set(1.1, 0.7, 0);
        this.rightWingGroup.add(boneArmR);

        const wingShapeR = new THREE.Shape();
        wingShapeR.moveTo(0, 0);
        wingShapeR.lineTo(2.8, 1.8);
        wingShapeR.lineTo(4.4, 0.8);
        wingShapeR.lineTo(4.2, -0.8);
        wingShapeR.lineTo(2.6, -1.2);
        wingShapeR.lineTo(0.8, -0.8);
        wingShapeR.closePath();

        const wingGeoR = new THREE.ShapeGeometry(wingShapeR);
        const wingMeshR = new THREE.Mesh(wingGeoR, matMembrane);
        wingMeshR.position.set(0, 0, -0.05);
        this.rightWingGroup.add(wingMeshR);
        this.torso.add(this.rightWingGroup);
    }

    buildLegs(matBody, matHorns) {
        const legGeo = new THREE.BoxGeometry(0.7, 1.4, 0.7);
        const talonGeo = new THREE.ConeGeometry(0.12, 0.4, 4);

        // 4 patas robustas
        const legOffsets = [
            { x: -1.0, z: 1.2 },
            { x: 1.0, z: 1.2 },
            { x: -1.1, z: -1.2 },
            { x: 1.1, z: -1.2 }
        ];

        legOffsets.forEach(pos => {
            const leg = new THREE.Mesh(legGeo, matBody);
            leg.position.set(pos.x, -1.2, pos.z);
            leg.castShadow = true;

            // Garras
            for (let t = -1; t <= 1; t++) {
                const talon = new THREE.Mesh(talonGeo, matHorns);
                talon.rotation.x = Math.PI / 2.2;
                talon.position.set(t * 0.2, -0.7, 0.35);
                leg.add(talon);
            }
            this.torso.add(leg);
        });
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        // Phase Transitions
        if (this.hp <= this.maxHp * 0.65 && this.phase === 1) {
            this.phase = 2;
            window.soundEngine && window.soundEngine.playDragonRoar();
            window.gameInstance && window.gameInstance.showDialogue('Ignis, o Dragão de Cinzas', 'ROOOAAAR! O CÉU ARDERÁ EM CHAMAS ETERNAS!');
            this.startFlightPhase(player);
        } else if (this.hp <= this.maxHp * 0.30 && this.phase === 2) {
            this.phase = 3;
            this.speed = 6.2;
            this.matEyes.color.setHex(0x00f0ff); // Olhos arcanos cósmicos
            window.soundEngine && window.soundEngine.playDragonRoar();
            window.gameInstance && window.gameInstance.showDialogue('Ignis, o Dragão de Cinzas', 'FÚRIA DRACÔNICA SUPREMA! INFERNO CÓSMICO!');
            window.gameInstance && window.gameInstance.triggerScreenShake(1.2, 2.5);
            // Spawn minions
            window.gameInstance && window.gameInstance.spawnBossMinions(this.mesh.position);
        }

        // Wing Flapping Animation
        const flapSpeed = (this.state === 'flying' || this.state === 'takeoff') ? 7.5 : 2.2;
        this.wingTimer += delta * flapSpeed;
        const flapAngle = Math.sin(this.wingTimer) * ((this.state === 'flying' || this.state === 'takeoff') ? 0.65 : 0.22);
        this.leftWingGroup.rotation.z = flapAngle;
        this.rightWingGroup.rotation.z = -flapAngle;

        // Wing flap audio when flying
        if ((this.state === 'flying' || this.state === 'takeoff') && Math.sin(this.wingTimer) > 0.95 && Math.random() < 0.2) {
            window.soundEngine && window.soundEngine.playWingFlap();
        }

        // Tail Swaying Animation
        this.tail.rotation.y = Math.sin(this.wingTimer * 0.7) * 0.25;

        // State Machine
        if (this.state === 'ground') {
            this.mesh.position.y = 0; // Fixa no chão

            // Breath Attack Cooldown
            this.breathCooldown -= delta;
            if (this.breathCooldown <= 0) {
                this.breathCooldown = THREE.MathUtils.randFloat(6.0, 9.0);
                this.performFlameBreath(player);
            }

            // Flight Phase Cooldown (Phase 2 & 3)
            if (this.phase >= 2) {
                this.flightCooldown -= delta;
                if (this.flightCooldown <= 0) {
                    this.flightCooldown = THREE.MathUtils.randFloat(18.0, 24.0);
                    this.startFlightPhase(player);
                }
            }
        } else if (this.state === 'breath') {
            this.breathTimer -= delta;
            // Snout faces player
            const dir = player.mesh.position.clone().sub(this.mesh.position);
            dir.y = 0;
            this.mesh.rotation.y = Math.atan2(dir.x, dir.z);

            // Mouth light pulse
            this.mouthLight.intensity = 4.0 + Math.sin(Date.now() * 0.02) * 2.0;

            if (this.breathTimer <= 0) {
                this.state = 'ground';
                this.jaw.rotation.x = 0;
                this.mouthLight.intensity = 0;
            }
        } else if (this.state === 'takeoff') {
            this.mesh.position.y += 12 * delta;
            if (this.mesh.position.y >= 10) {
                this.state = 'flying';
                this.flightTimer = 8.0;
                this.meteorsToRain = 4;
                this.meteorTimer = 0.5;
            }
        } else if (this.state === 'flying') {
            // Orbit above player
            const orbitAngle = Date.now() * 0.0012;
            const targetX = player.mesh.position.x + Math.cos(orbitAngle) * 16;
            const targetZ = player.mesh.position.z + Math.sin(orbitAngle) * 16;
            this.mesh.position.x = THREE.MathUtils.lerp(this.mesh.position.x, targetX, 0.05);
            this.mesh.position.z = THREE.MathUtils.lerp(this.mesh.position.z, targetZ, 0.05);
            this.mesh.position.y = 10 + Math.sin(Date.now() * 0.002) * 1.5;

            const flyDir = player.mesh.position.clone().sub(this.mesh.position);
            this.mesh.rotation.y = Math.atan2(flyDir.x, flyDir.z);

            // Rain magma meteors from the sky
            this.meteorTimer -= delta;
            if (this.meteorTimer <= 0 && this.meteorsToRain > 0) {
                this.meteorTimer = 1.3;
                this.meteorsToRain--;
                this.dropAerialMeteor(player.mesh.position.clone());
            }

            this.flightTimer -= delta;
            if (this.flightTimer <= 0 || this.meteorsToRain <= 0) {
                this.state = 'divebomb';
                this.diveTarget.copy(player.mesh.position);
            }
        } else if (this.state === 'divebomb') {
            // Swoop down rapidly onto diveTarget
            const toTarget = this.diveTarget.clone().sub(this.mesh.position);
            const dist = toTarget.length();
            toTarget.normalize();

            this.mesh.position.addScaledVector(toTarget, 28 * delta);
            this.mesh.rotation.x = 0.5; // nose dive

            if (this.mesh.position.y <= 0.5 || dist <= 2.0) {
                // Ground slam!
                this.mesh.position.y = 0;
                this.mesh.rotation.x = 0;
                this.state = 'ground';

                window.soundEngine && window.soundEngine.playMegaDetonation();
                window.gameInstance && window.gameInstance.triggerScreenShake(1.0, 2.2);

                if (window.gameInstance && window.gameInstance.spellManager) {
                    window.gameInstance.spellManager.createShockwave(this.mesh.position, 0xf97316, 14);
                }

                // Damage near player
                const pDist = this.mesh.position.distanceTo(player.mesh.position);
                if (pDist <= 14) {
                    player.takeDamage(38, this);
                    window.soundEngine && window.soundEngine.playPlayerHurt();
                }
            }
        }
    }

    performFlameBreath(player) {
        this.state = 'breath';
        this.breathTimer = 2.0;
        this.jaw.rotation.x = 0.45; // open mouth
        window.soundEngine && window.soundEngine.playDragonRoar();
        window.soundEngine && window.soundEngine.playDragonBreath();

        // Stream 8 fireballs from mouth towards player
        let shots = 0;
        const breathInterval = setInterval(() => {
            if (!this.alive || this.state !== 'breath') {
                clearInterval(breathInterval);
                return;
            }
            shots++;

            // Mouth world position
            const mouthPos = this.mesh.position.clone().add(new THREE.Vector3(0, 3.4, 0));
            const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.mesh.rotation.y);
            mouthPos.add(forward.multiplyScalar(3.0));

            // Aim towards player with slight spread
            const target = player.mesh.position.clone().add(new THREE.Vector3(
                (Math.random() - 0.5) * 3,
                1.0,
                (Math.random() - 0.5) * 3
            ));
            const dir = target.sub(mouthPos).normalize();

            // Spawn fire projectile
            if (window.gameInstance && window.gameInstance.spellManager) {
                const fGeo = new THREE.SphereGeometry(0.5, 8, 8);
                const fMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });
                const fMesh = new THREE.Mesh(fGeo, fMat);
                fMesh.position.copy(mouthPos);
                this.scene.add(fMesh);

                window.gameInstance.spellManager.projectiles.push({
                    type: 'dragon_breath',
                    mesh: fMesh,
                    dir: dir,
                    speed: 28,
                    life: 2.0,
                    radius: 3.5,
                    damageMin: 18,
                    damageMax: 26,
                    color: 'damage-fire',
                    isEnemy: true
                });
            }

            if (shots >= 8) {
                clearInterval(breathInterval);
            }
        }, 180);
    }

    startFlightPhase(player) {
        this.state = 'takeoff';
        window.soundEngine && window.soundEngine.playWingFlap();
        window.soundEngine && window.soundEngine.playDragonRoar();
    }

    dropAerialMeteor(targetPos) {
        window.soundEngine && window.soundEngine.playFireballLaunch();
        if (window.gameInstance && window.gameInstance.spellManager) {
            // Visual target marker on ground
            const markerGeo = new THREE.RingGeometry(0.5, 3.5, 24);
            const markerMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
            const marker = new THREE.Mesh(markerGeo, markerMat);
            marker.rotation.x = -Math.PI / 2;
            marker.position.copy(targetPos).setY(0.08);
            this.scene.add(marker);

            // Falling meteor
            const meteorGeo = new THREE.DodecahedronGeometry(1.2, 0);
            const meteorMat = new THREE.MeshStandardMaterial({
                color: 0x450a0a,
                emissive: 0xef4444,
                emissiveIntensity: 2.0
            });
            const meteor = new THREE.Mesh(meteorGeo, meteorMat);
            meteor.position.set(targetPos.x, 30, targetPos.z);
            this.scene.add(meteor);

            let fallTime = 0;
            const fallInterval = setInterval(() => {
                fallTime += 0.04;
                meteor.position.y -= 35 * 0.04;
                if (meteor.position.y <= 0.5) {
                    clearInterval(fallInterval);
                    this.scene.remove(meteor);
                    this.scene.remove(marker);
                    meteorGeo.dispose();
                    meteorMat.dispose();
                    markerGeo.dispose();
                    markerMat.dispose();

                    window.soundEngine && window.soundEngine.playExplosion();
                    window.gameInstance && window.gameInstance.spellManager.createShockwave(targetPos, 0xef4444, 7);

                    if (window.gameInstance && window.gameInstance.player) {
                        const dist = window.gameInstance.player.mesh.position.distanceTo(targetPos);
                        if (dist <= 5.0) {
                            window.gameInstance.player.takeDamage(32, this);
                            window.soundEngine && window.soundEngine.playPlayerHurt();
                        }
                    }
                }
            }, 40);
        }
    }
}

// 6. INIMIGOS DO DESERTO: Escorpião das Areias
class SandScorpionMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'sand_scorpion', x, z);
        this.name = 'Escorpião das Areias';
        this.maxHp = 95;
        this.hp = 95;
        this.speed = 5.8;
        this.damage = 22;
        this.xpReward = 95;
        this.tailTimer = 0;

        this.buildScorpionModel();
        this.scene.add(this.mesh);
    }

    buildScorpionModel() {
        const matChitin = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6, metalness: 0.2 });
        const matPincers = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.5 });
        const matStinger = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.8 });

        // Corpo Segmentado
        this.body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.45, 1.4), matChitin);
        this.body.position.y = 0.4;
        this.mesh.add(this.body);

        // Cabeça
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.6), matChitin);
        head.position.set(0, 0.05, 0.85);
        this.body.add(head);

        // Olhos múltiplos brilhantes
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        for (let i = -1; i <= 1; i += 2) {
            const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 4, 4), eyeMat);
            eye.position.set(i * 0.2, 0.12, 0.3);
            head.add(eye);
        }

        // Pinças Frontais
        this.leftClaw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.8), matPincers);
        this.leftClaw.position.set(-0.65, 0.05, 1.2);
        this.leftClaw.rotation.y = 0.35;
        this.body.add(this.leftClaw);

        this.rightClaw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.2, 0.8), matPincers);
        this.rightClaw.position.set(0.65, 0.05, 1.2);
        this.rightClaw.rotation.y = -0.35;
        this.body.add(this.rightClaw);

        // 6 Patas Articuladas
        this.legs = [];
        for (let i = 0; i < 3; i++) {
            const zOff = -0.3 + i * 0.4;
            const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 4), matChitin);
            legL.position.set(-0.65, -0.1, zOff);
            legL.rotation.z = Math.PI * 0.35;
            this.body.add(legL);
            this.legs.push(legL);

            const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 4), matChitin);
            legR.position.set(0.65, -0.1, zOff);
            legR.rotation.z = -Math.PI * 0.35;
            this.body.add(legR);
            this.legs.push(legR);
        }

        // Cauda Arqueada Articulada com Ferrão Venenoso
        this.tailGroup = new THREE.Group();
        this.tailGroup.position.set(0, 0.2, -0.7);
        this.body.add(this.tailGroup);

        let curParent = this.tailGroup;
        for (let i = 0; i < 4; i++) {
            const segment = new THREE.Mesh(new THREE.BoxGeometry(0.35 - i * 0.04, 0.3, 0.4), matChitin);
            segment.position.set(0, 0.25, -0.2);
            segment.rotation.x = 0.45;
            curParent.add(segment);
            curParent = segment;
        }

        // Ferrão Venenoso Rubro na Ponta
        this.stinger = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.4, 5), matStinger);
        this.stinger.position.set(0, 0.2, -0.25);
        this.stinger.rotation.x = Math.PI * 0.85;
        curParent.add(this.stinger);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        // Animação de patas rastejantes
        this.tailTimer += delta * 14;
        for (let i = 0; i < this.legs.length; i++) {
            const side = i % 2 === 0 ? 1 : -1;
            this.legs[i].rotation.x = Math.sin(this.tailTimer + i) * 0.35 * side;
        }

        // Ferrão balançando pronto para picar
        if (this.tailGroup) {
            this.tailGroup.rotation.x = 0.2 + Math.sin(this.tailTimer * 0.5) * 0.2;
        }
    }
}

// 7. INIMIGOS DO DESERTO: Múmia Maldita
class MummyMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'mummy', x, z);
        this.name = 'Múmia Maldita';
        this.maxHp = 145;
        this.hp = 145;
        this.speed = 3.6;
        this.damage = 28;
        this.xpReward = 135;
        this.walkTimer = 0;

        this.buildMummyModel();
        this.scene.add(this.mesh);
    }

    buildMummyModel() {
        const matBandage = new THREE.MeshStandardMaterial({ color: 0xd6cbb8, roughness: 0.95 });
        const matRotten = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });
        const matEyeGlow = new THREE.MeshBasicMaterial({ color: 0xfacc15 });

        // Tronco Enfaixado
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.5), matBandage);
        this.torso.position.y = 1.2;
        this.mesh.add(this.torso);

        // Faixas penduradas (tiras de pano soltas)
        for (let i = 0; i < 4; i++) {
            const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.05), matBandage);
            strip.position.set(-0.3 + i * 0.2, -0.4, 0.28);
            strip.rotation.z = (Math.random() - 0.5) * 0.4;
            this.torso.add(strip);
        }

        // Cabeça
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.6, 0.5), matBandage);
        head.position.y = 0.9;
        this.torso.add(head);

        // Olhos Amaldiçoados Dourados Brilhantes
        const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 4), matEyeGlow);
        leftEye.position.set(-0.14, 0.08, 0.27);
        const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 4), matEyeGlow);
        rightEye.position.set(0.14, 0.08, 0.27);
        head.add(leftEye);
        head.add(rightEye);

        // Braços Estendidos para Frente (estilo clássico morto-vivo)
        this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), matBandage);
        this.leftArm.position.set(-0.55, 0.2, 0.35);
        this.leftArm.rotation.x = -Math.PI * 0.45;
        this.torso.add(this.leftArm);

        this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.85, 0.24), matBandage);
        this.rightArm.position.set(0.55, 0.2, 0.35);
        this.rightArm.rotation.x = -Math.PI * 0.45;
        this.torso.add(this.rightArm);

        // Pernas
        this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 0.3), matBandage);
        this.leftLeg.position.set(-0.22, -0.9, 0);
        this.torso.add(this.leftLeg);

        this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.9, 0.3), matBandage);
        this.rightLeg.position.set(0.22, -0.9, 0);
        this.torso.add(this.rightLeg);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.walkTimer += delta * 6;
        this.leftLeg.rotation.x = Math.sin(this.walkTimer) * 0.45;
        this.rightLeg.rotation.x = -Math.sin(this.walkTimer) * 0.45;
        this.leftArm.rotation.x = -Math.PI * 0.45 + Math.sin(this.walkTimer * 0.8) * 0.15;
        this.rightArm.rotation.x = -Math.PI * 0.45 - Math.sin(this.walkTimer * 0.8) * 0.15;
    }
}

// 8. CHEFE DO DESERTO: Anúbis, o Titã das Areias
class AnubisBoss extends Monster {
    constructor(scene, x, z) {
        super(scene, 'boss_anubis', x, z);
        this.name = 'Anúbis, o Titã das Areias';
        this.maxHp = 1600;
        this.hp = 1600;
        this.speed = 4.4;
        this.damage = 45;
        this.xpReward = 2200;
        this.isBoss = true;

        this.quakeCooldown = 6.0;
        this.tornadoCooldown = 9.0;
        this.animTimer = 0;

        this.buildAnubisModel();
        this.scene.add(this.mesh);

        this.hpBarBg.position.y = 5.2;
        this.hpBarBg.scale.set(3.0, 2.0, 1);
    }

    buildAnubisModel() {
        const matBasalt = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.3 });
        const matGold = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.4, roughness: 0.3, metalness: 0.8 });
        const matCyanGlow = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const matRedEyes = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

        // Tronco Titânico do Deus Chacal
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.6, 1.4), matBasalt);
        this.torso.position.y = 2.8;
        this.mesh.add(this.torso);

        // Peitoral de Ouro Faraônico (Pectoral com Olho de Hórus)
        const chestGold = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.3), matGold);
        chestGold.position.set(0, 0.4, 0.7);
        this.torso.add(chestGold);

        // Ombreiras Douradas
        const shoulderL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 1.2), matGold);
        shoulderL.position.set(-1.4, 1.1, 0);
        this.torso.add(shoulderL);

        const shoulderR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 1.2), matGold);
        shoulderR.position.set(1.4, 1.1, 0);
        this.torso.add(shoulderR);

        // Cabeça Canina de Chacal
        this.head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.3), matBasalt);
        this.head.position.y = 1.9;
        this.torso.add(this.head);

        // Focinho Alongado de Chacal
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 1.2), matBasalt);
        snout.position.set(0, -0.2, 1.1);
        this.head.add(snout);

        // Orelhas Pontiagudas Altas de Chacal
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 4), matGold);
        earL.position.set(-0.5, 1.1, -0.1);
        earL.rotation.z = -0.15;
        this.head.add(earL);

        const earR = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.4, 4), matGold);
        earR.position.set(0.5, 1.1, -0.1);
        earR.rotation.z = 0.15;
        this.head.add(earR);

        // Olhos Carmesins Incandescentes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), matRedEyes);
        eyeL.position.set(-0.35, 0.15, 0.6);
        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), matRedEyes);
        eyeR.position.set(0.35, 0.15, 0.6);
        this.head.add(eyeL);
        this.head.add(eyeR);

        // Braço Direito Segurando o Cetro de Rá
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(1.4, 0.6, 0);
        const armMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.0, 0.65), matBasalt);
        armMeshR.position.y = -0.7;
        this.rightArm.add(armMeshR);
        this.torso.add(this.rightArm);

        // Grande Cetro Sagrado com Ankh Solar
        const staffStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 5.5, 8), matGold);
        staffStaff.position.set(0.3, -0.2, 0.8);
        staffStaff.rotation.x = Math.PI * 0.15;
        this.rightArm.add(staffStaff);

        const solarOrb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 12), matGold);
        solarOrb.position.set(0.3, 2.5, 1.4);
        this.rightArm.add(solarOrb);

        const orbLight = new THREE.PointLight(0xf59e0b, 2.5, 12);
        solarOrb.add(orbLight);

        // Braço Esquerdo
        this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.0, 0.65), matBasalt);
        this.leftArm.position.set(-1.4, -0.1, 0);
        this.torso.add(this.leftArm);

        // Pernas Titânicas
        this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.8), matBasalt);
        this.leftLeg.position.set(-0.6, -1.9, 0);
        this.torso.add(this.leftLeg);

        this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.0, 0.8), matBasalt);
        this.rightLeg.position.set(0.6, -1.9, 0);
        this.torso.add(this.rightLeg);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.animTimer += delta * 4;
        this.leftLeg.rotation.x = Math.sin(this.animTimer) * 0.3;
        this.rightLeg.rotation.x = -Math.sin(this.animTimer) * 0.3;

        if (this.quakeCooldown > 0) this.quakeCooldown -= delta;
        if (this.tornadoCooldown > 0) this.tornadoCooldown -= delta;

        // Golpe Sísmico com o Cetro de Rá
        if (this.quakeCooldown <= 0) {
            this.quakeCooldown = 8.5;
            this.performSandQuake(player);
        }

        // Evocação de Redemoinho de Areia
        if (this.tornadoCooldown <= 0) {
            this.tornadoCooldown = 12.0;
            this.summonSandTornado(player);
        }
    }

    performSandQuake(player) {
        window.soundEngine && window.soundEngine.playAnubisQuake();
        window.gameInstance && window.gameInstance.triggerScreenShake(0.8, 1.8);

        if (window.gameInstance && window.gameInstance.spellManager) {
            window.gameInstance.spellManager.createShockwave(this.mesh.position, 0xf59e0b, 14);
        }

        const dist = this.mesh.position.distanceTo(player.mesh.position);
        if (dist <= 14) {
            player.takeDamage(34, this);
            window.soundEngine && window.soundEngine.playPlayerHurt();
        }
    }

    summonSandTornado(player) {
        window.soundEngine && window.soundEngine.playFireballLaunch();
        if (window.gameInstance && window.gameInstance.spellManager) {
            const dir = player.mesh.position.clone().sub(this.mesh.position).normalize();
            dir.y = 0;
            window.gameInstance.spellManager.projectiles.push({
                type: 'tornado',
                mesh: this.createTornadoMesh(),
                dir: dir,
                direction: dir,
                speed: 16,
                life: 3.5,
                maxDistance: 60,
                distanceTraveled: 0,
                radius: 3.5,
                damageMin: 22,
                damageMax: 32,
                color: 'damage-fire',
                isEnemy: true
            });
        }
    }

    createTornadoMesh() {
        const group = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.65 });
        for (let i = 0; i < 4; i++) {
            const ring = new THREE.Mesh(new THREE.RingGeometry(0.5 + i * 0.5, 0.9 + i * 0.6, 8), mat);
            ring.rotation.x = -Math.PI / 2;
            ring.position.y = i * 0.7;
            group.add(ring);
        }
        group.position.copy(this.mesh.position).add(new THREE.Vector3(0, 0.5, 0));
        this.scene.add(group);
        return group;
    }
}

// 9. INIMIGOS DO GELO: Lobo Glacial
class IceWolfMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'ice_wolf', x, z);
        this.name = 'Lobo Glacial';
        this.maxHp = 125;
        this.hp = 125;
        this.speed = 6.8;
        this.damage = 26;
        this.xpReward = 120;
        this.runTimer = 0;

        this.buildWolfModel();
        this.scene.add(this.mesh);
    }

    buildWolfModel() {
        const matFur = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.7 });
        const matFrostIce = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8, roughness: 0.2 });
        const matEye = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

        // Tronco Quadrupede
        this.body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 1.6), matFur);
        this.body.position.y = 0.9;
        this.mesh.add(this.body);

        // Cristais de Gelo na Espinha Dorsal
        for (let i = 0; i < 4; i++) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.5, 4), matFrostIce);
            spike.position.set(0, 0.55, -0.5 + i * 0.35);
            spike.rotation.x = -0.3;
            this.body.add(spike);
        }

        // Cabeça Lupina
        this.head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.8), matFur);
        this.head.position.set(0, 0.4, 1.0);
        this.body.add(this.head);

        // Focinho
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.6), matFur);
        snout.position.set(0, -0.1, 0.55);
        this.head.add(snout);

        // Orelhas pontudas
        const earL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), matFur);
        earL.position.set(-0.22, 0.4, -0.1);
        const earR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), matFur);
        earR.position.set(0.22, 0.4, -0.1);
        this.head.add(earL);
        this.head.add(earR);

        // Olhos Azuis Gélidos
        const eL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 4), matEye);
        eL.position.set(-0.18, 0.1, 0.3);
        const eR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 4), matEye);
        eR.position.set(0.18, 0.1, 0.3);
        this.head.add(eL);
        this.head.add(eR);

        // 4 Patas
        this.fl = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.25), matFur);
        this.fl.position.set(-0.35, -0.5, 0.6);
        this.fr = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.25), matFur);
        this.fr.position.set(0.35, -0.5, 0.6);
        this.bl = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.25), matFur);
        this.bl.position.set(-0.35, -0.5, -0.6);
        this.br = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.8, 0.25), matFur);
        this.br.position.set(0.35, -0.5, -0.6);

        this.body.add(this.fl);
        this.body.add(this.fr);
        this.body.add(this.bl);
        this.body.add(this.br);

        // Cauda Felpuda
        this.tail = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 0.9, 5), matFur);
        this.tail.position.set(0, 0.1, -1.0);
        this.tail.rotation.x = -Math.PI * 0.35;
        this.body.add(this.tail);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.runTimer += delta * 15;
        this.fl.rotation.x = Math.sin(this.runTimer) * 0.6;
        this.fr.rotation.x = -Math.sin(this.runTimer) * 0.6;
        this.bl.rotation.x = -Math.sin(this.runTimer) * 0.6;
        this.br.rotation.x = Math.sin(this.runTimer) * 0.6;
        this.tail.rotation.y = Math.sin(this.runTimer * 0.5) * 0.35;
    }
}

// 10. INIMIGOS DO GELO: Elemental de Gelo
class IceElementalMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'ice_elemental', x, z);
        this.name = 'Elemental de Gelo';
        this.maxHp = 160;
        this.hp = 160;
        this.speed = 4.2;
        this.damage = 30;
        this.xpReward = 150;
        this.rotTimer = 0;
        this.shootCooldown = 3.5;

        this.buildElementalModel();
        this.scene.add(this.mesh);
    }

    buildElementalModel() {
        const matCore = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            emissive: 0x0284c7,
            emissiveIntensity: 1.5,
            roughness: 0.1
        });
        const matShard = new THREE.MeshStandardMaterial({
            color: 0xe0f2fe,
            roughness: 0.15,
            transparent: true,
            opacity: 0.85
        });

        // Núcleo Flutuante
        this.core = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), matCore);
        this.core.position.y = 1.6;
        this.mesh.add(this.core);

        const light = new THREE.PointLight(0x00f0ff, 2.0, 7);
        this.core.add(light);

        // Estilhaços de Gelo Orbitando
        this.shardsGroup = new THREE.Group();
        this.shardsGroup.position.y = 1.6;
        this.mesh.add(this.shardsGroup);

        this.shards = [];
        for (let i = 0; i < 6; i++) {
            const shard = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 4), matShard);
            const angle = (i / 6) * Math.PI * 2;
            shard.position.set(Math.cos(angle) * 1.3, (i % 2 === 0 ? 0.3 : -0.3), Math.sin(angle) * 1.3);
            shard.rotation.z = Math.PI / 4;
            this.shardsGroup.add(shard);
            this.shards.push(shard);
        }
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.rotTimer += delta * 2.5;
        this.shardsGroup.rotation.y = this.rotTimer;
        this.core.rotation.x += 1.5 * delta;
        this.core.rotation.y += 1.2 * delta;
        this.mesh.position.y = Math.sin(this.rotTimer * 1.5) * 0.3;

        if (this.shootCooldown > 0) this.shootCooldown -= delta;

        // Disparo de Espícula de Gelo em direção ao jogador
        const dist = this.mesh.position.distanceTo(player.mesh.position);
        if (dist <= 24 && this.shootCooldown <= 0) {
            this.shootCooldown = 3.8;
            this.shootFrostSpike(player);
        }
    }

    shootFrostSpike(player) {
        window.soundEngine && window.soundEngine.playIceShatter();
        if (window.gameInstance && window.gameInstance.spellManager) {
            const dir = player.mesh.position.clone().sub(this.mesh.position).normalize();
            dir.y = 0;

            const shardGeo = new THREE.ConeGeometry(0.22, 1.2, 4);
            const shardMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
            const shardMesh = new THREE.Mesh(shardGeo, shardMat);
            shardMesh.rotation.x = Math.PI / 2;
            shardMesh.position.copy(this.mesh.position).add(new THREE.Vector3(0, 1.6, 0));
            this.scene.add(shardMesh);

            window.gameInstance.spellManager.projectiles.push({
                type: 'ice_spike',
                mesh: shardMesh,
                dir: dir,
                direction: dir,
                speed: 22,
                life: 2.5,
                maxDistance: 45,
                distanceTraveled: 0,
                radius: 1.5,
                damageMin: 18,
                damageMax: 26,
                color: 'damage-lightning',
                isEnemy: true
            });
        }
    }
}

// 11. CHEFE DO GELO: Yeti Glacial Ancestral
class YetiBoss extends Monster {
    constructor(scene, x, z) {
        super(scene, 'boss_yeti', x, z);
        this.name = 'Yeti Glacial Ancestral';
        this.maxHp = 1900;
        this.hp = 1900;
        this.speed = 4.2;
        this.damage = 50;
        this.xpReward = 2500;
        this.isBoss = true;

        this.slamCooldown = 6.5;
        this.blizzardCooldown = 10.0;
        this.walkTimer = 0;

        this.buildYetiModel();
        this.scene.add(this.mesh);

        this.hpBarBg.position.y = 5.6;
        this.hpBarBg.scale.set(3.2, 2.2, 1);
    }

    buildYetiModel() {
        const matFur = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.9 });
        const matSkin = new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.7 });
        const matHorns = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.5 });
        const matEyeGlow = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

        // Tronco Gigantesco Musculoso
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.6, 1.8), matFur);
        this.torso.position.y = 2.8;
        this.mesh.add(this.torso);

        // Peitoral Azulado sem pelos
        const chest = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 0.4), matSkin);
        chest.position.set(0, 0.3, 0.85);
        this.torso.add(chest);

        // Cabeça Feroz
        this.head = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.2), matFur);
        this.head.position.y = 1.8;
        this.torso.add(this.head);

        // Rosto
        const face = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.8, 0.3), matSkin);
        face.position.set(0, -0.1, 0.55);
        this.head.add(face);

        // Chifres Curvados de Geada
        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.4, 5), matHorns);
        hornL.position.set(-0.85, 0.6, 0);
        hornL.rotation.z = Math.PI * 0.3;
        const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.4, 5), matHorns);
        hornR.position.set(0.85, 0.6, 0);
        hornR.rotation.z = -Math.PI * 0.3;
        this.head.add(hornL);
        this.head.add(hornR);

        // Olhos Brilhantes
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), matEyeGlow);
        eyeL.position.set(-0.35, 0.15, 0.6);
        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), matEyeGlow);
        eyeR.position.set(0.35, 0.15, 0.6);
        this.head.add(eyeL);
        this.head.add(eyeR);

        // Braços Colossais
        this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.5, 0.9), matFur);
        this.leftArm.position.set(-1.6, 0.2, 0);
        this.torso.add(this.leftArm);

        this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.5, 0.9), matFur);
        this.rightArm.position.set(1.6, 0.2, 0);
        this.torso.add(this.rightArm);

        // Punhos de Gelo Maciço
        const fistL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), matHorns);
        fistL.position.y = -1.3;
        this.leftArm.add(fistL);

        const fistR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), matHorns);
        fistR.position.y = -1.3;
        this.rightArm.add(fistR);

        // Pernas Maciças
        this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 1.0), matFur);
        this.leftLeg.position.set(-0.7, -1.8, 0);
        this.torso.add(this.leftLeg);

        this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 1.0), matFur);
        this.rightLeg.position.set(0.7, -1.8, 0);
        this.torso.add(this.rightLeg);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.walkTimer += delta * 4;
        this.leftLeg.rotation.x = Math.sin(this.walkTimer) * 0.35;
        this.rightLeg.rotation.x = -Math.sin(this.walkTimer) * 0.35;
        this.leftArm.rotation.x = -Math.sin(this.walkTimer) * 0.4;
        this.rightArm.rotation.x = Math.sin(this.walkTimer) * 0.4;

        if (this.slamCooldown > 0) this.slamCooldown -= delta;
        if (this.blizzardCooldown > 0) this.blizzardCooldown -= delta;

        // Esmagamento Glacial Sísmico
        if (this.slamCooldown <= 0) {
            this.slamCooldown = 7.5;
            this.performGlacierSlam(player);
        }

        // Nevasca em Área
        if (this.blizzardCooldown <= 0) {
            this.blizzardCooldown = 11.0;
            this.performBlizzardRoar(player);
        }
    }

    performGlacierSlam(player) {
        window.soundEngine && window.soundEngine.playYetiSlam();
        window.gameInstance && window.gameInstance.triggerScreenShake(0.9, 2.0);

        if (window.gameInstance && window.gameInstance.spellManager) {
            window.gameInstance.spellManager.createShockwave(this.mesh.position, 0x00f0ff, 15);
        }

        const dist = this.mesh.position.distanceTo(player.mesh.position);
        if (dist <= 15) {
            player.takeDamage(38, this);
            window.soundEngine && window.soundEngine.playPlayerHurt();
        }
    }

    performBlizzardRoar(player) {
        window.soundEngine && window.soundEngine.playIceNova();
        if (window.gameInstance && window.gameInstance.spellManager) {
            // Dispara 8 espículas radiais em 360 graus
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2;
                const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));

                const shardGeo = new THREE.ConeGeometry(0.3, 1.4, 4);
                const shardMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
                const shard = new THREE.Mesh(shardGeo, shardMat);
                shard.position.copy(this.mesh.position).add(new THREE.Vector3(0, 2.0, 0));
                this.scene.add(shard);

                window.gameInstance.spellManager.projectiles.push({
                    type: 'ice_shard',
                    mesh: shard,
                    dir: dir,
                    direction: dir,
                    speed: 18,
                    life: 2.5,
                    maxDistance: 40,
                    distanceTraveled: 0,
                    radius: 2.0,
                    damageMin: 20,
                    damageMax: 28,
                    color: 'damage-lightning',
                    isEnemy: true
                });
            }
        }
    }
}

// 12. INIMIGOS DO ESPAÇO: Observador Cósmico (Void Eye Beholder)
class VoidEyeMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'void_eye', x, z);
        this.name = 'Observador Cósmico';
        this.maxHp = 185;
        this.hp = 185;
        this.speed = 4.6;
        this.damage = 34;
        this.xpReward = 180;
        this.floatTimer = 0;
        this.laserCooldown = 3.2;

        this.buildVoidEyeModel();
        this.scene.add(this.mesh);
    }

    buildVoidEyeModel() {
        const matBody = new THREE.MeshStandardMaterial({
            color: 0x3b0764,
            roughness: 0.3,
            metalness: 0.4
        });
        const matIris = new THREE.MeshStandardMaterial({
            color: 0xa855f7,
            emissive: 0x9333ea,
            emissiveIntensity: 1.8
        });
        const matPupil = new THREE.MeshBasicMaterial({ color: 0x020617 });
        const matTentacle = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.6 });

        // Esfera Central do Olho
        this.eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), matBody);
        this.eyeball.position.y = 1.8;
        this.mesh.add(this.eyeball);

        // Íris Brilhante
        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 12), matIris);
        iris.position.set(0, 0, 0.7);
        this.eyeball.add(iris);

        // Pupila Fendada Cósmica
        const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.2), matPupil);
        pupil.position.set(0, 0, 0.4);
        iris.add(pupil);

        // 4 Tentáculos Ondulantes
        this.tentacles = [];
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const tGroup = new THREE.Group();
            tGroup.position.set(Math.cos(angle) * 0.7, -0.6, Math.sin(angle) * 0.7);

            const tentacleMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 1.2, 5), matTentacle);
            tentacleMesh.position.y = -0.6;
            tGroup.add(tentacleMesh);

            this.eyeball.add(tGroup);
            this.tentacles.push(tGroup);
        }
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.floatTimer += delta * 3;
        this.eyeball.position.y = 1.8 + Math.sin(this.floatTimer) * 0.4;
        this.tentacles.forEach((t, idx) => {
            t.rotation.z = Math.sin(this.floatTimer + idx) * 0.3;
        });

        if (this.laserCooldown > 0) this.laserCooldown -= delta;

        const dist = this.mesh.position.distanceTo(player.mesh.position);
        if (dist <= 26 && this.laserCooldown <= 0) {
            this.laserCooldown = 3.6;
            this.shootVoidRay(player);
        }
    }

    shootVoidRay(player) {
        window.soundEngine && window.soundEngine.playDivineSlash();
        if (window.gameInstance && window.gameInstance.spellManager) {
            const dir = player.mesh.position.clone().sub(this.mesh.position).normalize();
            dir.y = 0;

            const rayGeo = new THREE.SphereGeometry(0.4, 8, 8);
            const rayMat = new THREE.MeshBasicMaterial({ color: 0xc084fc });
            const rayMesh = new THREE.Mesh(rayGeo, rayMat);
            rayMesh.position.copy(this.mesh.position).add(new THREE.Vector3(0, 1.8, 0));
            this.scene.add(rayMesh);

            window.gameInstance.spellManager.projectiles.push({
                type: 'void_ray',
                mesh: rayMesh,
                dir: dir,
                direction: dir,
                speed: 24,
                life: 2.5,
                maxDistance: 50,
                distanceTraveled: 0,
                radius: 1.8,
                damageMin: 22,
                damageMax: 32,
                color: 'damage-crit',
                isEnemy: true
            });
        }
    }
}

// 13. INIMIGOS DO ESPAÇO: Sentinela Astral
class SpaceSentinelMonster extends Monster {
    constructor(scene, x, z) {
        super(scene, 'space_sentinel', x, z);
        this.name = 'Sentinela Astral';
        this.maxHp = 240;
        this.hp = 240;
        this.speed = 4.4;
        this.damage = 38;
        this.xpReward = 220;
        this.spinTimer = 0;

        this.buildSentinelModel();
        this.scene.add(this.mesh);
    }

    buildSentinelModel() {
        const matArmor = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.9, roughness: 0.2 });
        const matRing = new THREE.MeshStandardMaterial({
            color: 0x00f0ff,
            emissive: 0x0284c7,
            emissiveIntensity: 1.6,
            roughness: 0.1
        });
        const matCore = new THREE.MeshBasicMaterial({ color: 0xf43f5e });

        // Poliedro Central
        this.coreMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), matArmor);
        this.coreMesh.position.y = 2.0;
        this.mesh.add(this.coreMesh);

        // Olho Central Vermelho
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), matCore);
        eye.position.set(0, 0, 0.7);
        this.coreMesh.add(eye);

        // Anéis de Energia Orbitando em X e Y
        this.ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.08, 8, 24), matRing);
        this.coreMesh.add(this.ring1);

        this.ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.08, 8, 24), matRing);
        this.ring2.rotation.x = Math.PI / 2;
        this.coreMesh.add(this.ring2);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        this.spinTimer += delta * 4;
        this.ring1.rotation.y = this.spinTimer;
        this.ring2.rotation.x = this.spinTimer * 0.8;
        this.coreMesh.rotation.y += 1.2 * delta;
        this.mesh.position.y = Math.sin(this.spinTimer * 0.5) * 0.35;
    }
}

// 14. SUPREMO CHEFE FINAL: Tiamat, o Dragão Cósmico de 3 Cabeças!
class ThreeHeadedDragonBoss extends Monster {
    constructor(scene, x, z) {
        super(scene, 'boss_three_headed_dragon', x, z);
        this.name = 'Tiamat, o Dragão Cósmico de 3 Cabeças';
        this.maxHp = 3000;
        this.hp = 3000;
        this.speed = 5.2;
        this.damage = 58;
        this.xpReward = 6000;
        this.isBoss = true;
        this.isDragon = true;
        this.isTriDragon = true;

        this.phase = 1; // 1: Ground Tri-Breath, 2: Celestial Flight & Starfall (<=65%), 3: Supernova Overdrive (<=30%)
        this.state = 'ground'; // 'ground', 'takeoff', 'flying', 'divebomb'
        this.breathCooldown = 4.0;
        this.flightCooldown = 15.0;
        this.triRoarCooldown = 8.0;

        this.wingTimer = 0;
        this.flightTimer = 0;
        this.breathTimer = 0;
        this.meteorTimer = 0;
        this.meteorsToRain = 0;

        this.buildTriDragonModel();
        this.scene.add(this.mesh);

        // Barra de Vida Gigante
        this.hpBarBg.position.y = 7.0;
        this.hpBarBg.scale.set(4.0, 2.5, 1);
    }

    buildTriDragonModel() {
        // Materiais
        const matBody = new THREE.MeshStandardMaterial({
            color: 0x1e1b4b, // Basalto cósmico roxo escuro
            roughness: 0.5,
            metalness: 0.4
        });
        const matUnderbelly = new THREE.MeshStandardMaterial({
            color: 0x4c1d95,
            emissive: 0x2e1065,
            emissiveIntensity: 0.6,
            roughness: 0.4
        });
        const matWings = new THREE.MeshStandardMaterial({
            color: 0x7c3aed,
            emissive: 0x4c1d95,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        const matHorns = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.8 }); // Chifres Dourados

        // Materiais das 3 Cabeças Elementais
        const matFireHead = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0xb91c1c, emissiveIntensity: 0.6 });
        const matIceHead = new THREE.MeshStandardMaterial({ color: 0x0369a1, emissive: 0x0284c7, emissiveIntensity: 0.6 });
        const matAstralHead = new THREE.MeshStandardMaterial({ color: 0x581c87, emissive: 0x7c3aed, emissiveIntensity: 0.8 });

        const matFireEye = new THREE.MeshBasicMaterial({ color: 0xf97316 });
        const matIceEye = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
        const matAstralEye = new THREE.MeshBasicMaterial({ color: 0xfef08a });

        // 1. Torso Central Maciço
        this.torso = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.4, 4.8), matBody);
        this.torso.position.y = 3.2;
        this.mesh.add(this.torso);

        // Placa Ventral
        const belly = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 4.2), matUnderbelly);
        belly.position.y = -1.0;
        this.torso.add(belly);

        // Cristais Cósmicos na Coluna Dorsal
        for (let i = 0; i < 6; i++) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.9, 5), matHorns);
            spike.position.set(0, 1.4, -1.8 + i * 0.7);
            spike.rotation.x = -0.25;
            this.torso.add(spike);
        }

        // ==========================================
        // 2. TRÊS PESCOÇOS E CABEÇAS ARTICULADAS!
        // ==========================================

        // --- CABEÇA CENTRAL (ASTRAL / DIVINA) ---
        this.neckCenter = new THREE.Group();
        this.neckCenter.position.set(0, 0.9, 2.2);
        this.torso.add(this.neckCenter);

        const neckC1 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.2, 1.8), matAstralHead);
        neckC1.position.set(0, 0.8, 0.8);
        this.neckCenter.add(neckC1);

        this.headCenter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 2.0), matAstralHead);
        this.headCenter.position.set(0, 1.6, 2.2);
        this.neckCenter.add(this.headCenter);

        const snoutC = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.4), matAstralHead);
        snoutC.position.set(0, -0.1, 1.4);
        this.headCenter.add(snoutC);

        this.jawCenter = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 1.4), matUnderbelly);
        this.jawCenter.position.set(0, -0.5, 1.2);
        this.headCenter.add(this.jawCenter);

        const eyeCL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), matAstralEye);
        eyeCL.position.set(-0.65, 0.25, 0.6);
        const eyeCR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), matAstralEye);
        eyeCR.position.set(0.65, 0.25, 0.6);
        this.headCenter.add(eyeCL);
        this.headCenter.add(eyeCR);

        // Grande Coroa Cósmica de Chifres Dourados
        const hornC1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.2, 5), matHorns);
        hornC1.position.set(-0.6, 1.1, -0.5);
        hornC1.rotation.x = -Math.PI * 0.3;
        const hornC2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 2.2, 5), matHorns);
        hornC2.position.set(0.6, 1.1, -0.5);
        hornC2.rotation.x = -Math.PI * 0.3;
        this.headCenter.add(hornC1);
        this.headCenter.add(hornC2);

        this.lightCenter = new THREE.PointLight(0xa855f7, 0, 16);
        this.lightCenter.position.set(0, 0, 2.2);
        this.headCenter.add(this.lightCenter);

        // --- CABEÇA ESQUERDA (INFERNAL / FOGO) ---
        this.neckLeft = new THREE.Group();
        this.neckLeft.position.set(-1.4, 0.7, 2.0);
        this.neckLeft.rotation.y = 0.35;
        this.torso.add(this.neckLeft);

        const neckL1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.6), matFireHead);
        neckL1.position.set(0, 0.7, 0.7);
        this.neckLeft.add(neckL1);

        this.headLeft = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.8), matFireHead);
        this.headLeft.position.set(0, 1.4, 1.8);
        this.neckLeft.add(this.headLeft);

        const snoutL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 1.2), matFireHead);
        snoutL.position.set(0, -0.1, 1.2);
        this.headLeft.add(snoutL);

        this.jawLeft = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 1.2), matFireHead);
        this.jawLeft.position.set(0, -0.45, 1.0);
        this.headLeft.add(this.jawLeft);

        const eyeLL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), matFireEye);
        eyeLL.position.set(-0.55, 0.2, 0.5);
        const eyeLR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), matFireEye);
        eyeLR.position.set(0.55, 0.2, 0.5);
        this.headLeft.add(eyeLL);
        this.headLeft.add(eyeLR);

        const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.8, 5), matHorns);
        hornL.position.set(-0.5, 0.9, -0.4);
        hornL.rotation.x = -Math.PI * 0.28;
        this.headLeft.add(hornL);

        this.lightLeft = new THREE.PointLight(0xef4444, 0, 15);
        this.lightLeft.position.set(0, 0, 1.8);
        this.headLeft.add(this.lightLeft);

        // --- CABEÇA DIREITA (GLACIAL / GELO) ---
        this.neckRight = new THREE.Group();
        this.neckRight.position.set(1.4, 0.7, 2.0);
        this.neckRight.rotation.y = -0.35;
        this.torso.add(this.neckRight);

        const neckR1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.6), matIceHead);
        neckR1.position.set(0, 0.7, 0.7);
        this.neckRight.add(neckR1);

        this.headRight = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 1.8), matIceHead);
        this.headRight.position.set(0, 1.4, 1.8);
        this.neckRight.add(this.headRight);

        const snoutR = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 1.2), matIceHead);
        snoutR.position.set(0, -0.1, 1.2);
        this.headRight.add(snoutR);

        this.jawRight = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 1.2), matIceHead);
        this.jawRight.position.set(0, -0.45, 1.0);
        this.headRight.add(this.jawRight);

        const eyeRL = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), matIceEye);
        eyeRL.position.set(-0.55, 0.2, 0.5);
        const eyeRR = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), matIceEye);
        eyeRR.position.set(0.55, 0.2, 0.5);
        this.headRight.add(eyeRL);
        this.headRight.add(eyeRR);

        const hornR = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.8, 5), matHorns);
        hornR.position.set(0.5, 0.9, -0.4);
        hornR.rotation.x = -Math.PI * 0.28;
        this.headRight.add(hornR);

        this.lightRight = new THREE.PointLight(0x00f0ff, 0, 15);
        this.lightRight.position.set(0, 0, 1.8);
        this.headRight.add(this.lightRight);

        // ==========================================
        // 3. ASAS CÓSMICAS GIGANTES ARTICULADAS
        // ==========================================
        this.leftWingGroup = new THREE.Group();
        this.leftWingGroup.position.set(-1.6, 1.2, 0.4);
        this.torso.add(this.leftWingGroup);

        const wingArmL = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 0.45), matBody);
        wingArmL.position.set(-1.8, 0.5, 0);
        wingArmL.rotation.z = 0.25;
        this.leftWingGroup.add(wingArmL);

        const wingMembraneL = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.4), matWings);
        wingMembraneL.position.set(-2.5, -0.8, -0.2);
        wingMembraneL.rotation.y = 0.1;
        this.leftWingGroup.add(wingMembraneL);

        this.rightWingGroup = new THREE.Group();
        this.rightWingGroup.position.set(1.6, 1.2, 0.4);
        this.torso.add(this.rightWingGroup);

        const wingArmR = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 0.45), matBody);
        wingArmR.position.set(1.8, 0.5, 0);
        wingArmR.rotation.z = -0.25;
        this.rightWingGroup.add(wingArmR);

        const wingMembraneR = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.4), matWings);
        wingMembraneR.position.set(2.5, -0.8, -0.2);
        wingMembraneR.rotation.y = -0.1;
        this.rightWingGroup.add(wingMembraneR);

        // ==========================================
        // 4. CAUDA ARTICULADA COM LÂMINA CÓSMICA
        // ==========================================
        this.tailGroup = new THREE.Group();
        this.tailGroup.position.set(0, 0.2, -2.4);
        this.torso.add(this.tailGroup);

        let parentT = this.tailGroup;
        for (let i = 0; i < 4; i++) {
            const seg = new THREE.Mesh(new THREE.BoxGeometry(1.2 - i * 0.2, 0.9 - i * 0.15, 1.4), matBody);
            seg.position.set(0, -0.1, -1.0);
            parentT.add(seg);
            parentT = seg;
        }

        const tailBlade = new THREE.Mesh(new THREE.ConeGeometry(0.4, 1.6, 4), matHorns);
        tailBlade.position.set(0, 0, -1.2);
        tailBlade.rotation.x = -Math.PI / 2;
        parentT.add(tailBlade);

        // ==========================================
        // 5. 4 PATAS DRACÔNICAS TITÂNICAS
        // ==========================================
        this.frontLeftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.2, 0.85), matBody);
        this.frontLeftLeg.position.set(-1.4, -1.5, 1.4);
        this.torso.add(this.frontLeftLeg);

        this.frontRightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.2, 0.85), matBody);
        this.frontRightLeg.position.set(1.4, -1.5, 1.4);
        this.torso.add(this.frontRightLeg);

        this.backLeftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.4, 0.95), matBody);
        this.backLeftLeg.position.set(-1.5, -1.5, -1.4);
        this.torso.add(this.backLeftLeg);

        this.backRightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.4, 0.95), matBody);
        this.backRightLeg.position.set(1.5, -1.5, -1.4);
        this.torso.add(this.backRightLeg);
    }

    update(delta, player, camera) {
        super.update(delta, player, camera);
        if (!this.alive) return;

        // Bater de Asas Cósmicas
        this.wingTimer += delta * (this.state === 'flying' ? 12 : 4);
        const wingFlap = Math.sin(this.wingTimer) * 0.45;
        this.leftWingGroup.rotation.z = wingFlap;
        this.rightWingGroup.rotation.z = -wingFlap;

        // Movimento Serpenteante dos 3 Pescoços
        const neckBob = Math.sin(Date.now() * 0.003);
        this.neckCenter.rotation.x = neckBob * 0.15;
        this.neckLeft.rotation.z = Math.sin(Date.now() * 0.0035) * 0.2;
        this.neckRight.rotation.z = -Math.sin(Date.now() * 0.0035) * 0.2;

        // Fase de combate baseada no HP
        const hpPct = this.hp / this.maxHp;
        if (hpPct <= 0.35 && this.phase < 3) {
            this.phase = 3;
            window.soundEngine && window.soundEngine.playTriDragonRoar();
            window.gameInstance && window.gameInstance.triggerScreenShake(1.4, 2.5);
        } else if (hpPct <= 0.65 && this.phase < 2) {
            this.phase = 2;
        }

        // Resfriamentos
        if (this.breathCooldown > 0) this.breathCooldown -= delta;
        if (this.flightCooldown > 0) this.flightCooldown -= delta;
        if (this.triRoarCooldown > 0) this.triRoarCooldown -= delta;

        // Rugido Triplo
        if (this.triRoarCooldown <= 0) {
            this.triRoarCooldown = 14.0;
            window.soundEngine && window.soundEngine.playTriDragonRoar();
            window.gameInstance && window.gameInstance.triggerScreenShake(0.8, 1.6);
        }

        // Máquina de Estados (Chão vs Voo)
        if (this.state === 'ground') {
            if (this.flightCooldown <= 0 && this.phase >= 2) {
                this.startFlightPhase();
            } else if (this.breathCooldown <= 0) {
                this.breathCooldown = this.phase === 3 ? 3.5 : 5.5;
                this.performTriElementalBreath(player);
            }
        } else if (this.state === 'takeoff') {
            this.mesh.position.y += 18 * delta;
            if (this.mesh.position.y >= 22) {
                this.mesh.position.y = 22;
                this.state = 'flying';
                this.flightTimer = 10.0;
                this.meteorsToRain = 8;
            }
        } else if (this.state === 'flying') {
            this.flightTimer -= delta;

            // Órbita aérea sobre o jogador
            const time = Date.now() * 0.001;
            const targetX = player.mesh.position.x + Math.cos(time) * 18;
            const targetZ = player.mesh.position.z + Math.sin(time) * 18;
            this.mesh.position.x = THREE.MathUtils.lerp(this.mesh.position.x, targetX, 0.04);
            this.mesh.position.z = THREE.MathUtils.lerp(this.mesh.position.z, targetZ, 0.04);
            this.mesh.lookAt(player.mesh.position.x, 22, player.mesh.position.z);

            // Chuva de Meteoros e Raios Cósmicos
            this.meteorTimer -= delta;
            if (this.meteorTimer <= 0 && this.meteorsToRain > 0) {
                this.meteorTimer = 0.9;
                this.meteorsToRain--;
                const ox = (Math.random() - 0.5) * 16;
                const oz = (Math.random() - 0.5) * 16;
                const rainPos = player.mesh.position.clone().add(new THREE.Vector3(ox, 0, oz));
                this.dropTriCelestialBomb(rainPos);
            }

            if (this.flightTimer <= 0) {
                this.state = 'divebomb';
            }
        } else if (this.state === 'divebomb') {
            // Mergulho violento ao solo
            this.mesh.position.y -= 28 * delta;
            if (this.mesh.position.y <= 0) {
                this.mesh.position.y = 0;
                this.state = 'ground';
                this.flightCooldown = 18.0;

                window.soundEngine && window.soundEngine.playMegaDetonation();
                window.gameInstance && window.gameInstance.triggerScreenShake(1.2, 2.5);

                if (window.gameInstance && window.gameInstance.spellManager) {
                    window.gameInstance.spellManager.createShockwave(this.mesh.position, 0xa855f7, 20);
                }

                const dist = this.mesh.position.distanceTo(player.mesh.position);
                if (dist <= 18) {
                    player.takeDamage(45, this);
                    window.soundEngine && window.soundEngine.playPlayerHurt();
                }
            }
        }
    }

    startFlightPhase() {
        this.state = 'takeoff';
        window.soundEngine && window.soundEngine.playWingFlap();
        window.soundEngine && window.soundEngine.playTriDragonRoar();
    }

    performTriElementalBreath(player) {
        // Abre as mandíbulas das 3 cabeças
        this.jawCenter.rotation.x = 0.5;
        this.jawLeft.rotation.x = 0.5;
        this.jawRight.rotation.x = 0.5;

        this.lightCenter.intensity = 4.0;
        this.lightLeft.intensity = 4.0;
        this.lightRight.intensity = 4.0;

        window.soundEngine && window.soundEngine.playFireballLaunch();
        window.soundEngine && window.soundEngine.playIceNova();

        // Disparo Simultâneo dos 3 Elementos:
        // 1. Cabeça Esquerda: Fogo
        this.fireStreamProjectile(player, 0xef4444, -1.2, 'damage-fire');
        // 2. Cabeça Direita: Gelo
        this.fireStreamProjectile(player, 0x00f0ff, 1.2, 'damage-lightning');
        // 3. Cabeça Central: Astral Cósmico
        this.fireStreamProjectile(player, 0xa855f7, 0, 'damage-crit');

        setTimeout(() => {
            if (this.jawCenter) this.jawCenter.rotation.x = 0;
            if (this.jawLeft) this.jawLeft.rotation.x = 0;
            if (this.jawRight) this.jawRight.rotation.x = 0;
            if (this.lightCenter) this.lightCenter.intensity = 0;
            if (this.lightLeft) this.lightLeft.intensity = 0;
            if (this.lightRight) this.lightRight.intensity = 0;
        }, 1200);
    }

    fireStreamProjectile(player, colorHex, xOffset, colorClass) {
        if (!window.gameInstance || !window.gameInstance.spellManager) return;

        const startPos = this.mesh.position.clone().add(new THREE.Vector3(xOffset, 3.5, 2.5));
        const dir = player.mesh.position.clone().sub(startPos).normalize();

        const geo = new THREE.SphereGeometry(1.1, 10, 10);
        const mat = new THREE.MeshBasicMaterial({ color: colorHex });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(startPos);
        this.scene.add(mesh);

        window.gameInstance.spellManager.projectiles.push({
            type: 'tri_breath',
            mesh: mesh,
            dir: dir,
            direction: dir,
            speed: 24,
            life: 3.0,
            maxDistance: 70,
            distanceTraveled: 0,
            radius: 3.5,
            damageMin: 24,
            damageMax: 36,
            color: colorClass,
            isEnemy: true
        });
    }

    dropTriCelestialBomb(targetPos) {
        window.soundEngine && window.soundEngine.playFireballLaunch();
        if (window.gameInstance && window.gameInstance.spellManager) {
            // Marcador no solo
            const markerGeo = new THREE.RingGeometry(0.8, 4.0, 24);
            const markerMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, side: THREE.DoubleSide });
            const marker = new THREE.Mesh(markerGeo, markerMat);
            marker.rotation.x = -Math.PI / 2;
            marker.position.copy(targetPos).setY(0.08);
            this.scene.add(marker);

            // Cometa caindo
            const isIce = Math.random() > 0.5;
            const comGeo = new THREE.DodecahedronGeometry(1.4, 0);
            const comMat = new THREE.MeshStandardMaterial({
                color: isIce ? 0x0284c7 : 0x7c3aed,
                emissive: isIce ? 0x00f0ff : 0xa855f7,
                emissiveIntensity: 2.5
            });
            const comet = new THREE.Mesh(comGeo, comMat);
            comet.position.set(targetPos.x, 35, targetPos.z);
            this.scene.add(comet);

            let fallInterval = setInterval(() => {
                comet.position.y -= 42 * 0.04;
                if (comet.position.y <= 0.5) {
                    clearInterval(fallInterval);
                    this.scene.remove(comet);
                    this.scene.remove(marker);
                    comGeo.dispose();
                    comMat.dispose();
                    markerGeo.dispose();
                    markerMat.dispose();

                    window.soundEngine && window.soundEngine.playMegaDetonation();
                    window.gameInstance && window.gameInstance.spellManager.createShockwave(targetPos, isIce ? 0x00f0ff : 0xa855f7, 8);

                    if (window.gameInstance && window.gameInstance.player) {
                        const dist = window.gameInstance.player.mesh.position.distanceTo(targetPos);
                        if (dist <= 5.5) {
                            window.gameInstance.player.takeDamage(36, this);
                            window.soundEngine && window.soundEngine.playPlayerHurt();
                        }
                    }
                }
            }, 40);
        }
    }
}

window.Player = Player;
window.SlimeMonster = SlimeMonster;
window.GoblinMonster = GoblinMonster;
window.ShadowHoundMonster = ShadowHoundMonster;
window.TitanGolemBoss = TitanGolemBoss;
window.DragonBoss = DragonBoss;
window.SandScorpionMonster = SandScorpionMonster;
window.MummyMonster = MummyMonster;
window.AnubisBoss = AnubisBoss;
window.IceWolfMonster = IceWolfMonster;
window.IceElementalMonster = IceElementalMonster;
window.YetiBoss = YetiBoss;
window.VoidEyeMonster = VoidEyeMonster;
window.SpaceSentinelMonster = SpaceSentinelMonster;
window.ThreeHeadedDragonBoss = ThreeHeadedDragonBoss;
window.SKILLS_TREE_DATA = SKILLS_TREE_DATA;
window.WEAPONS_DATA = WEAPONS_DATA;
window.ARMORS_DATA = ARMORS_DATA;

