/**
 * Spell System & Magic Projectiles / Effects
 * Handles skill progression, projectile physics, particle collisions, and damage.
 */

const SPELLS_DATA = {
    spark: {
        id: 'spark',
        name: 'Centelha Fraca',
        icon: '⚡',
        levelRequired: 1,
        manaCost: 0,
        cooldown: 0.35,
        damageMin: 18,
        damageMax: 26,
        color: 0x00f0ff,
        type: 'projectile',
        desc: 'Um projétil básico de energia. Disparo rápido sem custo de mana.'
    },
    fireball: {
        id: 'fireball',
        name: 'Bola de Fogo',
        icon: '🔥',
        levelRequired: 1,
        manaCost: 15,
        cooldown: 1.2,
        damageMin: 48,
        damageMax: 65,
        radius: 4.8,
        color: 0xf97316,
        type: 'explosive_projectile',
        desc: 'Esfera ígnea condensada que explode em área, incinerando monstros.'
    },
    shield: {
        id: 'shield',
        name: 'Escudo Sagrado',
        icon: '🛡️',
        levelRequired: 1,
        manaCost: 25,
        cooldown: 5.0,
        duration: 5.0,
        healAmount: 40,
        color: 0xfbbf24,
        type: 'buff',
        desc: 'Barreira divina giratória. Cura vida e reduz 70% de todo o dano recebido.'
    },
    lightning: {
        id: 'lightning',
        name: 'Tempestade de Raios',
        icon: '🌩️',
        levelRequired: 1,
        manaCost: 30,
        cooldown: 3.0,
        damageMin: 85,
        damageMax: 115,
        range: 20,
        chainCount: 5,
        color: 0xfacc15,
        type: 'chain_lightning',
        desc: 'Descargas elétricas crepitantes que saltam em cadeia entre múltiplos alvos.'
    },
    meteor: {
        id: 'meteor',
        name: 'Meteoro Celestial',
        icon: '☄️',
        levelRequired: 1,
        manaCost: 55,
        cooldown: 6.5,
        damageMin: 240,
        damageMax: 300,
        radius: 9.5,
        color: 0xf43f5e,
        type: 'cosmic_strike',
        desc: 'Poder divino supremo: convoca uma estrela cadente de destruição massiva.'
    },
    ice_nova: {
        id: 'ice_nova',
        name: 'Nova Congelante',
        icon: '❄️',
        levelRequired: 1,
        manaCost: 20,
        cooldown: 3.0,
        damageMin: 42,
        damageMax: 62,
        radius: 8.0,
        color: 0x38bdf8,
        type: 'aoe_nova',
        desc: 'Explosão glacial em 360° que congela, desacelera e danifica monstros ao redor.'
    },
    divine_slash: {
        id: 'divine_slash',
        name: 'Corte Cósmico',
        icon: '✨',
        levelRequired: 1,
        manaCost: 26,
        cooldown: 2.0,
        damageMin: 80,
        damageMax: 120,
        range: 24,
        color: 0xfacc15,
        type: 'piercing_blade',
        desc: 'Projeta um crescente cortante de luz pura que perfura todos os monstros em seu caminho.'
    }
};

class SpellManager {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.soundEngine = soundEngine;
        this.projectiles = [];
        this.activeParticles = [];
        this.cooldowns = {
            spark: 0,
            fireball: 0,
            shield: 0,
            lightning: 0,
            meteor: 0,
            ice_nova: 0,
            divine_slash: 0
        };

        // Shared Geometries & Materials
        this.sparkGeo = new THREE.SphereGeometry(0.25, 8, 8);
        this.sparkMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

        this.fireballGeo = new THREE.SphereGeometry(0.6, 12, 12);
        this.fireballMat = new THREE.MeshStandardMaterial({
            color: 0xf97316,
            emissive: 0xff3b00,
            emissiveIntensity: 1.5,
            roughness: 0.2
        });

        this.meteorGeo = new THREE.DodecahedronGeometry(1.6, 1);
        this.meteorMat = new THREE.MeshStandardMaterial({
            color: 0x450a0a,
            emissive: 0xef4444,
            emissiveIntensity: 2.0,
            roughness: 0.4
        });
    }

    canCast(spellId, player) {
        const spell = SPELLS_DATA[spellId];
        if (!spell) return false;
        if (player.level < spell.levelRequired) return false;
        if (this.cooldowns[spellId] > 0) return false;

        // Desconto de mana por Fluxo Cósmico (storm_mana_flow) e nível da própria habilidade (-5% por nível)
        const manaDiscount = player.getSkillLevel ? (player.getSkillLevel('storm_mana_flow') * 0.12) : 0;
        const spellLvl = (player.spellLevels && player.spellLevels[spellId]) || 1;
        const levelDiscount = (spellLvl - 1) * 0.05;
        const totalDiscount = Math.min(0.65, manaDiscount + levelDiscount);
        const actualCost = Math.max(0, Math.floor(spell.manaCost * (1 - totalDiscount)));

        if (player.mana < actualCost) return false;
        return true;
    }

    castSpell(spellId, player, targetPos, monsters, spawnDamageFn) {
        if (!this.canCast(spellId, player)) return false;

        const spell = SPELLS_DATA[spellId];
        const manaDiscount = player.getSkillLevel ? (player.getSkillLevel('storm_mana_flow') * 0.12) : 0;
        const spellLvl = (player.spellLevels && player.spellLevels[spellId]) || 1;
        const levelDiscount = (spellLvl - 1) * 0.05;
        const totalDiscount = Math.min(0.65, manaDiscount + levelDiscount);
        const actualCost = Math.max(0, Math.floor(spell.manaCost * (1 - totalDiscount)));
        player.mana -= actualCost;

        // Cooldown com redução da Condução Voltaica e por nível do feitiço
        let cd = spell.cooldown * Math.max(0.65, 1 - (spellLvl - 1) * 0.08);
        if (spellId === 'lightning' && player.getSkillLevel) {
            const chainLvl = player.getSkillLevel('storm_chain');
            cd *= (1 - chainLvl * 0.15);
        }
        this.cooldowns[spellId] = cd;

        // Player cast animation trigger
        player.triggerCastAnimation();

        switch (spellId) {
            case 'spark':
                this.castSpark(player, targetPos);
                break;
            case 'fireball':
                this.castFireball(player, targetPos);
                break;
            case 'shield':
                this.castShield(player, spawnDamageFn, monsters);
                break;
            case 'lightning':
                this.castLightning(player, monsters, spawnDamageFn);
                break;
            case 'meteor':
                this.castMeteor(player, targetPos, monsters, spawnDamageFn);
                break;
            case 'ice_nova':
                this.castIceNova(player, spawnDamageFn, monsters);
                break;
            case 'divine_slash':
                this.castDivineSlash(player, targetPos, monsters, spawnDamageFn);
                break;
        }

        return true;
    }

    // 1. Centelha Fraca
    castSpark(player, targetPos) {
        this.soundEngine.playSpark();

        const spawnPos = player.mesh.position.clone().add(new THREE.Vector3(0, 1.4, 0));
        const dir = targetPos.clone().sub(spawnPos).normalize();
        if (dir.y < -0.3) dir.y = -0.3;
        dir.normalize();

        const mesh = new THREE.Mesh(this.sparkGeo, this.sparkMat.clone());
        mesh.position.copy(spawnPos);

        const light = new THREE.PointLight(0x00f0ff, 2.5, 6);
        mesh.add(light);
        this.scene.add(mesh);

        // Bônus de Centelha Ardente e Nível de Habilidade
        const sparkLvl = player.getSkillLevel ? player.getSkillLevel('fire_spark_boost') : 0;
        const spellLvl = (player.spellLevels && player.spellLevels.spark) || 1;
        const dmgMult = (1 + sparkLvl * 0.15) * (1 + (spellLvl - 1) * 0.25);

        this.projectiles.push({
            type: 'spark',
            mesh: mesh,
            dir: dir,
            speed: 38,
            life: 1.8,
            damageMin: Math.floor(SPELLS_DATA.spark.damageMin * dmgMult),
            damageMax: Math.floor(SPELLS_DATA.spark.damageMax * dmgMult),
            burnChance: sparkLvl * 0.12,
            color: 'damage-spark'
        });
    }

    // 2. Bola de Fogo
    castFireball(player, targetPos) {
        this.soundEngine.playFireballLaunch();

        const spawnPos = player.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0));
        const dir = targetPos.clone().sub(spawnPos).normalize();
        if (dir.y < -0.35) dir.y = -0.35;
        dir.normalize();

        const mesh = new THREE.Mesh(this.fireballGeo, this.fireballMat.clone());
        mesh.position.copy(spawnPos);

        const light = new THREE.PointLight(0xf97316, 4.0, 10);
        mesh.add(light);
        this.scene.add(mesh);

        // Bônus da Ignição Concentrada (fire_fireball_aoe) e Nível de Habilidade
        const aoeLvl = player.getSkillLevel ? player.getSkillLevel('fire_fireball_aoe') : 0;
        const spellLvl = (player.spellLevels && player.spellLevels.fireball) || 1;
        const radius = SPELLS_DATA.fireball.radius * (1 + aoeLvl * 0.25 + (spellLvl - 1) * 0.08);
        const dmgMult = (1 + aoeLvl * 0.20) * (1 + (spellLvl - 1) * 0.25);

        this.projectiles.push({
            type: 'fireball',
            mesh: mesh,
            dir: dir,
            speed: 26,
            life: 2.5,
            radius: radius,
            damageMin: Math.floor(SPELLS_DATA.fireball.damageMin * dmgMult),
            damageMax: Math.floor(SPELLS_DATA.fireball.damageMax * dmgMult),
            color: 'damage-fire'
        });
    }

    // 3. Escudo Sagrado
    castShield(player, spawnDamageFn, monsters = []) {
        this.soundEngine.playShield();
        player.activateShield(SPELLS_DATA.shield.duration);

        // Instant Heal + Bônus de Aura do Santuário e Nível de Habilidade
        const spellLvl = (player.spellLevels && player.spellLevels.shield) || 1;
        const extraHeal = (player.getSkillLevel ? player.getSkillLevel('holy_sanctuary') * 30 : 0) + (spellLvl - 1) * 18;
        const heal = SPELLS_DATA.shield.healAmount + extraHeal;
        player.hp = Math.min(player.maxHp, player.hp + heal);
        spawnDamageFn(player.mesh.position.clone().add(new THREE.Vector3(0, 2, 0)), `+${heal} HP`, 'damage-heal');

        // Radiant Burst Shockwave
        this.createShockwave(player.mesh.position, 0xfbbf24, 4.0 + (spellLvl - 1) * 0.5);

        // Retribuição Rúnica: Pulso divino que repele monstros
        const retribLvl = player.getSkillLevel ? player.getSkillLevel('holy_retribution') : 0;
        if (retribLvl > 0 && monsters) {
            const burstDmg = Math.floor(retribLvl * 25 * (1 + (spellLvl - 1) * 0.25));
            monsters.forEach(m => {
                if (m.alive && m.mesh.position.distanceTo(player.mesh.position) <= 8) {
                    m.takeDamage(burstDmg, player);
                    m.applyKnockback(player.mesh.position, 7);
                    spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), `${burstDmg}`, 'damage-heal');
                }
            });
        }
    }

    // 4. Tempestade de Raios
    castLightning(player, monsters, spawnDamageFn) {
        this.soundEngine.playLightning();

        const origin = player.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0));
        const maxRange = SPELLS_DATA.lightning.range;
        const spellLvl = (player.spellLevels && player.spellLevels.lightning) || 1;
        const dmgMult = 1 + (spellLvl - 1) * 0.25;

        // Bônus da Condução Voltaica: +2 alvos adicionais por ponto
        const extraChains = player.getSkillLevel ? player.getSkillLevel('storm_chain') * 2 : 0;
        const chainMax = SPELLS_DATA.lightning.chainCount + extraChains;

        // Find enemies in range
        const nearbyMonsters = monsters
            .filter(m => m.alive && m.mesh.position.distanceTo(origin) <= maxRange)
            .sort((a, b) => a.mesh.position.distanceTo(origin) - b.mesh.position.distanceTo(origin));

        if (nearbyMonsters.length === 0) {
            const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.mesh.rotation.y);
            const target = origin.clone().add(forward.multiplyScalar(8));
            this.createLightningArc(origin, target);
            return;
        }

        const hitTargets = nearbyMonsters.slice(0, chainMax);
        let lastPos = origin;

        hitTargets.forEach((targetMonster, index) => {
            const targetPos = targetMonster.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0));
            this.createLightningArc(lastPos, targetPos);
            lastPos = targetPos;

            setTimeout(() => {
                if (targetMonster.alive) {
                    const dmg = Math.floor(THREE.MathUtils.randFloat(SPELLS_DATA.lightning.damageMin, SPELLS_DATA.lightning.damageMax) * dmgMult);
                    targetMonster.takeDamage(dmg, player);
                    targetMonster.stun(1.2 + (spellLvl - 1) * 0.15);
                    spawnDamageFn(targetPos, dmg, 'damage-lightning');
                    this.createSparks(targetPos, 0xfacc15, 12);
                }
            }, index * 80);
        });
    }

    // 5. Meteoro Celestial
    castMeteor(player, targetPos, monsters, spawnDamageFn) {
        this.soundEngine.playMeteor();

        const spellLvl = (player.spellLevels && player.spellLevels.meteor) || 1;
        const dmgMult = 1 + (spellLvl - 1) * 0.25;

        // Target spot clamped to ground
        const groundTarget = targetPos.clone();
        groundTarget.y = 0.1;

        // Summoning Rune on ground
        const runeGeo = new THREE.RingGeometry(0.5, SPELLS_DATA.meteor.radius, 32);
        const runeMat = new THREE.MeshBasicMaterial({
            color: 0xef4444,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.7
        });
        const runeMesh = new THREE.Mesh(runeGeo, runeMat);
        runeMesh.rotation.x = -Math.PI / 2;
        runeMesh.position.copy(groundTarget);
        runeMesh.position.y = 0.15;
        this.scene.add(runeMesh);

        // Meteor falling from sky
        const meteorSpawn = groundTarget.clone().add(new THREE.Vector3(12, 35, 12));
        const meteorMesh = new THREE.Mesh(this.meteorGeo, this.meteorMat.clone());
        meteorMesh.position.copy(meteorSpawn);

        const light = new THREE.PointLight(0xef4444, 5.0, 15);
        meteorMesh.add(light);
        this.scene.add(meteorMesh);

        const meteorObj = {
            mesh: meteorMesh,
            target: groundTarget,
            speed: 45,
            rune: runeMesh,
            alive: true,
            update: (delta) => {
                const dir = groundTarget.clone().sub(meteorMesh.position).normalize();
                meteorMesh.position.add(dir.multiplyScalar(45 * delta));
                meteorMesh.rotation.x += 3 * delta;
                meteorMesh.rotation.y += 4 * delta;

                // Rune pulsating
                runeMat.opacity = 0.5 + Math.sin(Date.now() * 0.015) * 0.3;

                // Hit ground
                if (meteorMesh.position.y <= groundTarget.y + 0.5) {
                    meteorObj.alive = false;
                    this.scene.remove(meteorMesh);
                    this.scene.remove(runeMesh);

                    // Massive explosion & camera shake
                    window.gameInstance && window.gameInstance.triggerScreenShake(0.8, 1.2);
                    this.soundEngine.playMegaDetonation();
                    this.createShockwave(groundTarget, 0xef4444, SPELLS_DATA.meteor.radius);
                    this.createFieryExplosion(groundTarget, 30);

                    // Deal massive damage to all monsters in radius
                    monsters.forEach(m => {
                        if (m.alive) {
                            const dist = m.mesh.position.distanceTo(groundTarget);
                            if (dist <= SPELLS_DATA.meteor.radius) {
                                const falloff = 1 - (dist / SPELLS_DATA.meteor.radius) * 0.4;
                                const baseDmg = THREE.MathUtils.randFloat(SPELLS_DATA.meteor.damageMin, SPELLS_DATA.meteor.damageMax) * dmgMult;
                                const totalDmg = Math.floor(baseDmg * falloff);
                                m.takeDamage(totalDmg, player);
                                m.applyKnockback(groundTarget, 15);
                                m.burnTimer = 5.0;
                                spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), totalDmg, 'damage-meteor');
                            }
                        }
                    });

                    // Chuva do Apocalipse (fire_apocalypse): invoca 3 mini-cometas secundários!
                    if (player.getSkillLevel && player.getSkillLevel('fire_apocalypse') > 0) {
                        for (let k = 0; k < 3; k++) {
                            setTimeout(() => {
                                const angle = (k * Math.PI * 2) / 3 + Math.random() * 0.5;
                                const dist = THREE.MathUtils.randFloat(4.0, 7.5);
                                const miniTarget = groundTarget.clone().add(new THREE.Vector3(Math.cos(angle) * dist, 0, Math.sin(angle) * dist));
                                this.createMiniMeteor(miniTarget, player, monsters, spawnDamageFn);
                            }, (k + 1) * 320);
                        }
                    }
                }
            }
        };

        this.activeParticles.push(meteorObj);
    }

    createMiniMeteor(groundTarget, player, monsters, spawnDamageFn) {
        this.soundEngine.playFireballLaunch();

        const spawnPos = groundTarget.clone().add(new THREE.Vector3(8, 22, 8));
        const miniGeo = new THREE.DodecahedronGeometry(0.8, 0);
        const miniMat = new THREE.MeshStandardMaterial({
            color: 0x450a0a,
            emissive: 0xf97316,
            emissiveIntensity: 2.0
        });
        const miniMesh = new THREE.Mesh(miniGeo, miniMat);
        miniMesh.position.copy(spawnPos);
        this.scene.add(miniMesh);

        const miniObj = {
            alive: true,
            update: (delta) => {
                const dir = groundTarget.clone().sub(miniMesh.position).normalize();
                miniMesh.position.addScaledVector(dir, 48 * delta);
                miniMesh.rotation.x += 5 * delta;

                if (miniMesh.position.y <= groundTarget.y + 0.4) {
                    miniObj.alive = false;
                    this.scene.remove(miniMesh);
                    miniGeo.dispose();
                    miniMat.dispose();

                    this.soundEngine.playExplosion();
                    this.createFieryExplosion(groundTarget, 14);
                    this.createShockwave(groundTarget, 0xf97316, 5.0);

                    monsters.forEach(m => {
                        if (m.alive && m.mesh.position.distanceTo(groundTarget) <= 5.5) {
                            const dmg = Math.floor(THREE.MathUtils.randFloat(75, 110));
                            m.takeDamage(dmg, player);
                            m.burnTimer = 4.0;
                            spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), `${dmg} (Fragmento)`, 'damage-fire');
                        }
                    });
                }
            }
        };
        this.activeParticles.push(miniObj);
    }

    // 6. Nova Congelante
    castIceNova(player, spawnDamageFn, monsters = []) {
        this.soundEngine.playIceNova();

        const center = player.mesh.position.clone();
        center.y = 0.2;
        const spellLvl = (player.spellLevels && player.spellLevels.ice_nova) || 1;
        const radius = SPELLS_DATA.ice_nova.radius * (1 + (spellLvl - 1) * 0.1);
        const dmgMult = 1 + (spellLvl - 1) * 0.25;

        // Shockwave de gelo ciano
        this.createShockwave(center, 0x38bdf8, radius);

        // Faíscas congeladas radiais
        for (let i = 0; i < 16; i++) {
            const angle = (i / 16) * Math.PI * 2;
            const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
            const spikePos = center.clone().add(dir.clone().multiplyScalar(radius * 0.6));
            this.createSparks(spikePos, 0x38bdf8, 3);
        }

        // Congela e causa dano em área
        monsters.forEach(m => {
            if (m.alive) {
                const dist = m.mesh.position.distanceTo(player.mesh.position);
                if (dist <= radius) {
                    const dmg = Math.floor(THREE.MathUtils.randFloat(SPELLS_DATA.ice_nova.damageMin, SPELLS_DATA.ice_nova.damageMax) * dmgMult);
                    m.takeDamage(dmg, player);
                    m.stun(2.2 + (spellLvl - 1) * 0.3); // Stun congelante
                    spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), `${dmg} ❄️ CONGELADO!`, 'damage-spark');
                }
            }
        });
    }

    // 7. Corte Cósmico Sagrado
    castDivineSlash(player, targetPos, monsters, spawnDamageFn) {
        this.soundEngine.playDivineSlash();

        const spawnPos = player.mesh.position.clone().add(new THREE.Vector3(0, 1.3, 0));
        let dir = targetPos.clone().sub(spawnPos);
        dir.y = 0;
        dir.normalize();
        if (dir.lengthSq() < 0.1) {
            dir.set(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), player.mesh.rotation.y);
        }

        const spellLvl = (player.spellLevels && player.spellLevels.divine_slash) || 1;
        const dmgMult = 1 + (spellLvl - 1) * 0.25;

        // Lâmina em formato de anel toroidal luminoso
        const bladeGeo = new THREE.TorusGeometry(1.5, 0.2, 8, 20, Math.PI);
        const bladeMat = new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            side: THREE.DoubleSide
        });
        const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
        bladeMesh.position.copy(spawnPos);
        bladeMesh.rotation.x = Math.PI / 2;
        bladeMesh.rotation.z = Math.atan2(dir.x, dir.z) + Math.PI / 2;

        const light = new THREE.PointLight(0xfacc15, 3.5, 8);
        bladeMesh.add(light);
        this.scene.add(bladeMesh);

        const hitSet = new Set();
        this.projectiles.push({
            type: 'divine_slash',
            mesh: bladeMesh,
            geo: bladeGeo,
            mat: bladeMat,
            dir: dir,
            speed: 38,
            life: 0.8,
            hitSet: hitSet,
            damageMin: Math.floor(SPELLS_DATA.divine_slash.damageMin * dmgMult),
            damageMax: Math.floor(SPELLS_DATA.divine_slash.damageMax * dmgMult),
            color: 'damage-lightning'
        });
    }

    // Visual: Arc of lightning between 2 points
    createLightningArc(p1, p2) {
        const segments = 8;
        const points = [];
        points.push(p1);

        for (let i = 1; i < segments; i++) {
            const alpha = i / segments;
            const mid = p1.clone().lerp(p2, alpha);
            mid.x += (Math.random() - 0.5) * 1.2;
            mid.y += (Math.random() - 0.5) * 1.2;
            mid.z += (Math.random() - 0.5) * 1.2;
            points.push(mid);
        }
        points.push(p2);

        const curve = new THREE.CatmullRomCurve3(points);
        const tubeGeo = new THREE.TubeGeometry(curve, 16, 0.08, 4, false);
        const tubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
        this.scene.add(tubeMesh);

        setTimeout(() => {
            this.scene.remove(tubeMesh);
            tubeGeo.dispose();
            tubeMat.dispose();
        }, 120);
    }

    // Visual: Ground shockwave ring
    createShockwave(center, colorHex, maxRadius) {
        const ringGeo = new THREE.RingGeometry(0.2, 0.6, 32);
        const ringMat = new THREE.MeshBasicMaterial({
            color: colorHex,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 1.0
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.copy(center);
        ring.position.y = 0.2;
        this.scene.add(ring);

        let scale = 1.0;
        const waveObj = {
            alive: true,
            update: (delta) => {
                scale += (maxRadius * 4) * delta;
                ring.scale.set(scale, scale, 1);
                ringMat.opacity -= 1.8 * delta;
                if (ringMat.opacity <= 0) {
                    waveObj.alive = false;
                    this.scene.remove(ring);
                    ringGeo.dispose();
                    ringMat.dispose();
                }
            }
        };
        this.activeParticles.push(waveObj);
    }

    // Visual: Sparks explosion
    createSparks(pos, colorHex, count = 12) {
        for (let i = 0; i < count; i++) {
            const pGeo = new THREE.SphereGeometry(0.12, 4, 4);
            const pMat = new THREE.MeshBasicMaterial({ color: colorHex });
            const pMesh = new THREE.Mesh(pGeo, pMat);
            pMesh.position.copy(pos);
            this.scene.add(pMesh);

            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 10,
                Math.random() * 8 + 2,
                (Math.random() - 0.5) * 10
            );

            let life = 0.4 + Math.random() * 0.3;
            const pObj = {
                alive: true,
                update: (delta) => {
                    vel.y -= 18 * delta; // gravity
                    pMesh.position.addScaledVector(vel, delta);
                    life -= delta;
                    if (life <= 0) {
                        pObj.alive = false;
                        this.scene.remove(pMesh);
                        pGeo.dispose();
                        pMat.dispose();
                    }
                }
            };
            this.activeParticles.push(pObj);
        }
    }

    // Visual: Fiery explosion
    createFieryExplosion(pos, count = 20) {
        for (let i = 0; i < count; i++) {
            const size = 0.3 + Math.random() * 0.5;
            const pGeo = new THREE.DodecahedronGeometry(size, 0);
            const pMat = new THREE.MeshBasicMaterial({
                color: Math.random() > 0.5 ? 0xf97316 : 0xef4444,
                transparent: true,
                opacity: 0.9
            });
            const pMesh = new THREE.Mesh(pGeo, pMat);
            pMesh.position.copy(pos);
            this.scene.add(pMesh);

            const vel = new THREE.Vector3(
                (Math.random() - 0.5) * 14,
                Math.random() * 12 + 3,
                (Math.random() - 0.5) * 14
            );

            let life = 0.5 + Math.random() * 0.4;
            const pObj = {
                alive: true,
                update: (delta) => {
                    vel.y -= 12 * delta;
                    pMesh.position.addScaledVector(vel, delta);
                    pMesh.rotation.x += 4 * delta;
                    pMesh.rotation.y += 3 * delta;
                    life -= delta;
                    pMat.opacity = life / 0.8;
                    if (life <= 0) {
                        pObj.alive = false;
                        this.scene.remove(pMesh);
                        pGeo.dispose();
                        pMat.dispose();
                    }
                }
            };
            this.activeParticles.push(pObj);
        }
    }

    // Main Update Loop for Projectiles & Spells
    update(delta, player, monsters, spawnDamageFn) {
        // Decrease cooldowns
        for (let k in this.cooldowns) {
            if (this.cooldowns[k] > 0) {
                this.cooldowns[k] = Math.max(0, this.cooldowns[k] - delta);
            }
        }

        // Update Projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            if (!p || !p.mesh || !p.mesh.position) {
                this.projectiles.splice(i, 1);
                continue;
            }

            const dir = p.dir || p.direction;
            if (!dir || typeof dir.x !== 'number') {
                if (p.mesh && p.mesh.parent) {
                    p.mesh.parent.remove(p.mesh);
                }
                this.projectiles.splice(i, 1);
                continue;
            }

            p.mesh.position.addScaledVector(dir, (p.speed || 20) * delta);
            p.life = (p.life !== undefined ? p.life : 2.5) - delta;

            // Small trail spark
            if (Math.random() < 0.4) {
                this.createSparks(p.mesh.position, p.type === 'spark' ? 0x00f0ff : 0xf97316, 1);
            }

            let collided = false;

            // Check if enemy projectile (e.g. Dragon Flame Breath)
            if (p.isEnemy) {
                const distToPlayer = p.mesh.position.distanceTo(player.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)));
                if (distToPlayer <= 1.8) {
                    collided = true;
                    const dmg = Math.floor(THREE.MathUtils.randFloat(p.damageMin, p.damageMax));
                    player.takeDamage(dmg);
                    spawnDamageFn(player.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0)), dmg, 'damage-fire');
                    this.createFieryExplosion(p.mesh.position, 8);
                    this.soundEngine.playPlayerHurt();
                }
            } else if (p.type === 'divine_slash') {
                // Piercing Divine Slash: perfura múltiplos inimigos em alta velocidade
                for (let m of monsters) {
                    if (!m.alive || p.hitSet.has(m)) continue;
                    const dist = p.mesh.position.distanceTo(m.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)));
                    if (dist <= 2.2) {
                        p.hitSet.add(m);
                        const dmg = Math.floor(THREE.MathUtils.randFloat(p.damageMin, p.damageMax));
                        m.takeDamage(dmg, player);
                        m.applyKnockback(p.mesh.position, 6);
                        spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), `${dmg} ✨`, p.color);
                        this.createSparks(m.mesh.position, 0xfacc15, 8);
                        this.soundEngine.playMonsterHit();
                    }
                }
            } else {
                // Monster hit test
                for (let m of monsters) {
                    if (!m.alive) continue;
                    const dist = p.mesh.position.distanceTo(m.mesh.position.clone().add(new THREE.Vector3(0, 1.0, 0)));
                    const hitRadius = m.isBoss ? 2.8 : 1.2;

                    if (dist <= hitRadius) {
                        collided = true;
                        if (p.type === 'spark') {
                            const dmg = Math.floor(THREE.MathUtils.randFloat(p.damageMin, p.damageMax));
                            m.takeDamage(dmg, player);
                            spawnDamageFn(p.mesh.position, dmg, p.color);
                            this.createSparks(p.mesh.position, 0x00f0ff, 8);
                            this.soundEngine.playMonsterHit();

                            // Chance de Queimar por Centelha Ardente
                            if (p.burnChance && Math.random() < p.burnChance) {
                                m.burnTimer = 4.0;
                                spawnDamageFn(m.mesh.position.clone().add(new THREE.Vector3(0, 2.2, 0)), '🔥 QUEIMANDO', 'damage-fire');
                            }
                        } else if (p.type === 'fireball') {
                            // AoE explosion on impact
                            this.soundEngine.playExplosion();
                            this.createFieryExplosion(p.mesh.position, 16);
                            this.createShockwave(p.mesh.position, 0xf97316, p.radius);

                            monsters.forEach(nearM => {
                                if (nearM.alive) {
                                    const d = p.mesh.position.distanceTo(nearM.mesh.position);
                                    if (d <= p.radius) {
                                        const dmg = Math.floor(THREE.MathUtils.randFloat(p.damageMin, p.damageMax));
                                        nearM.takeDamage(dmg, player);
                                        nearM.applyKnockback(p.mesh.position, 8);
                                        nearM.burnTimer = 4.0; // Aplica queimadura
                                        spawnDamageFn(nearM.mesh.position.clone().add(new THREE.Vector3(0, 1.2, 0)), dmg, p.color);
                                    }
                                }
                            });
                        }
                        break;
                    }
                }
            }

            // Ground / Wall / Expiry check
            if ((collided && p.type !== 'divine_slash') || p.life <= 0 || p.mesh.position.y < 0.1) {
                if (!collided && p.type === 'fireball') {
                    this.soundEngine.playExplosion();
                    this.createFieryExplosion(p.mesh.position, 12);
                    this.createShockwave(p.mesh.position, 0xf97316, p.radius);
                }
                this.scene.remove(p.mesh);
                if (p.geo) p.geo.dispose();
                if (p.mat) p.mat.dispose();
                this.projectiles.splice(i, 1);
            }
        }

        // Update active custom particle objects (meteor, shockwaves, sparks)
        for (let i = this.activeParticles.length - 1; i >= 0; i--) {
            const part = this.activeParticles[i];
            part.update(delta);
            if (!part.alive) {
                this.activeParticles.splice(i, 1);
            }
        }
    }
}

window.SPELLS_DATA = SPELLS_DATA;
window.SpellManager = SpellManager;
