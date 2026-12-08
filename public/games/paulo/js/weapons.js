// js/weapons.js - Weapons Arsenal: Diamond Sword, Bow & Arrow, Stark Plasma Blaster & Rocket Launcher
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import { BLOCK_AIR, BLOCK_WATER } from './textures.js';

export const WEAPON_DEFS = {
  sword: {
    id: 'sword',
    name: 'Espada de Diamante',
    icon: '⚔️',
    type: 'melee',
    damage: 26,
    cooldown: 0.35,
    range: 4.8,
    color: '#00e5ff',
    desc: 'Lâmina afiada de diamante puro. Golpes rápidos e críticos devastadores.'
  },
  bow: {
    id: 'bow',
    name: 'Arco & Flecha',
    icon: '🏹',
    type: 'ranged',
    damage: 22,
    cooldown: 0.6,
    range: 60,
    color: '#8d6e63',
    desc: 'Arco clássico de longo alcance. Dispara flechas balísticas de alta precisão.'
  },
  blaster: {
    id: 'blaster',
    name: 'Blaster Plasma Stark',
    icon: '🔫',
    type: 'energy',
    damage: 18,
    cooldown: 0.18,
    range: 80,
    color: '#00e5ff',
    desc: 'Tecnologia das Indústrias Stark. Disparos contínuos de plasma energético com recuo leve.'
  },
  rocket: {
    id: 'rocket',
    name: 'Lança-Mísseis Tático',
    icon: '🚀',
    type: 'heavy',
    damage: 48,
    cooldown: 1.5,
    range: 100,
    color: '#ff5722',
    desc: 'Míssil guiado por propulsão. Causa tremenda explosão em área ao impactar.'
  }
};

// Projectile: Energy Plasma Bolt
export class PlasmaBolt {
  constructor(scene, startPos, dir, game) {
    this.scene = scene;
    this.game = game;
    this.position = startPos.clone();
    this.velocity = dir.clone().normalize().multiplyScalar(48.0);
    this.life = 2.0;
    this.dead = false;

    // Glowing Cyan Laser Mesh
    const geo = new THREE.CylinderGeometry(0.05, 0.05, 0.7, 6);
    geo.rotateX(Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));
    this.scene.add(this.mesh);
  }

  update(delta) {
    if (this.dead) return;
    this.life -= delta;
    if (this.life <= 0) {
      this.dispose();
      return;
    }

    this.position.addScaledVector(this.velocity, delta);
    this.mesh.position.copy(this.position);

    // Hit enemies check (Hostile mobs, MCU Villains, Animals)
    const hitTarget = this.checkEnemyHit(1.2);
    if (hitTarget) {
      hitTarget.takeDamage(22);
      this.game.particles.spawnBreakParticles(
        Math.floor(this.position.x),
        Math.floor(this.position.y),
        Math.floor(this.position.z),
        15 // Glowstone sparkle burst
      );
      this.dispose();
      return;
    }

    // Hit solid block check
    const bx = Math.floor(this.position.x);
    const by = Math.floor(this.position.y);
    const bz = Math.floor(this.position.z);
    const blk = this.game.world.getBlock(bx, by, bz);
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      if (blk === 14) { // BLOCK_TNT
        this.game.tntManager?.igniteBlock(bx, by, bz);
      }
      this.game.particles.spawnBreakParticles(bx, by, bz, 15);
      this.dispose();
    }
  }

  checkEnemyHit(radius) {
    // 1. MCU Villains
    const villain = this.game.villainManager?.villains.find(v => !v.isDead && v.position.distanceTo(this.position) < radius + 0.6);
    if (villain) return villain;

    // 2. Minecraft Mobs
    const mob = this.game.villageManager?.hostileMobs.find(m => !m.isDead && m.position.distanceTo(this.position) < radius + 0.5);
    if (mob) return mob;

    // 3. Animals
    const animal = this.game.animalManager?.animals.find(a => !a.isDead && a.position.distanceTo(this.position) < radius + 0.4);
    if (animal) return animal;

    return null;
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    this.scene.remove(this.mesh);
  }
}

// Projectile: Tactical Rocket
export class RocketProjectile {
  constructor(scene, startPos, dir, game) {
    this.scene = scene;
    this.game = game;
    this.position = startPos.clone();
    this.velocity = dir.clone().normalize().multiplyScalar(32.0);
    this.life = 3.0;
    this.dead = false;

    // Rocket 3D Model
    this.mesh = new THREE.Group();
    const bodyGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 6);
    bodyGeo.rotateX(Math.PI / 2);
    const bodyMat = new THREE.MeshLambertMaterial({ color: '#37474f' });
    this.mesh.add(new THREE.Mesh(bodyGeo, bodyMat));

    const warhead = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 6), new THREE.MeshLambertMaterial({ color: '#d32f2f' }));
    warhead.rotation.x = -Math.PI / 2;
    warhead.position.z = -0.45;
    this.mesh.add(warhead);

    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));
    this.scene.add(this.mesh);
  }

  update(delta) {
    if (this.dead) return;
    this.life -= delta;
    if (this.life <= 0) {
      this.explode();
      return;
    }

    this.position.addScaledVector(this.velocity, delta);
    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));

    // Smoke trail particles
    if (Math.random() > 0.3) {
      this.game.particles.spawnBreakParticles(
        Math.floor(this.position.x),
        Math.floor(this.position.y),
        Math.floor(this.position.z),
        14 // TNT / smoke
      );
    }

    // Direct enemy hit
    const enemy = this.checkEnemyHit(1.4);
    if (enemy) {
      this.explode();
      return;
    }

    // Block collision
    const bx = Math.floor(this.position.x);
    const by = Math.floor(this.position.y);
    const bz = Math.floor(this.position.z);
    const blk = this.game.world.getBlock(bx, by, bz);
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      this.explode();
    }
  }

  checkEnemyHit(radius) {
    const villain = this.game.villainManager?.villains.find(v => !v.isDead && v.position.distanceTo(this.position) < radius + 0.6);
    if (villain) return villain;

    const mob = this.game.villageManager?.hostileMobs.find(m => !m.isDead && m.position.distanceTo(this.position) < radius + 0.5);
    if (mob) return mob;

    return null;
  }

  explode() {
    if (this.dead) return;
    this.dead = true;

    // Trigger crater and explosion blast through TNTManager
    if (this.game.tntManager) {
      this.game.tntManager.createExplosion(this.position.x, this.position.y, this.position.z, 3.8, 55);
    } else {
      audio.playRocketExplode();
      this.game.particles.spawnBreakParticles(
        Math.floor(this.position.x),
        Math.floor(this.position.y),
        Math.floor(this.position.z),
        14
      );
    }

    // Area of effect damage (AoE radius = 6.0)
    const aoeRadius = 6.0;

    // Damage villains
    this.game.villainManager?.villains.forEach(v => {
      if (!v.isDead) {
        const d = v.position.distanceTo(this.position);
        if (d < aoeRadius) {
          const dmg = Math.round(50 * (1 - d / aoeRadius));
          v.takeDamage(Math.max(15, dmg));
        }
      }
    });

    // Damage hostile mobs
    this.game.villageManager?.hostileMobs.forEach(m => {
      if (!m.isDead) {
        const d = m.position.distanceTo(this.position);
        if (d < aoeRadius) {
          const dmg = Math.round(45 * (1 - d / aoeRadius));
          m.takeDamage(Math.max(15, dmg));
        }
      }
    });

    this.scene.remove(this.mesh);
  }

  dispose() {
    this.explode();
  }
}

// Projectile: Player Arrow
export class PlayerArrow {
  constructor(scene, startPos, dir, game) {
    this.scene = scene;
    this.game = game;
    this.position = startPos.clone();
    this.velocity = dir.clone().normalize().multiplyScalar(36.0);
    this.life = 3.5;
    this.dead = false;

    // 3D Arrow
    this.mesh = new THREE.Group();
    const shaftGeo = new THREE.BoxGeometry(0.05, 0.05, 0.65);
    const shaftMat = new THREE.MeshLambertMaterial({ color: 0x8d6e63 });
    this.mesh.add(new THREE.Mesh(shaftGeo, shaftMat));

    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), new THREE.MeshLambertMaterial({ color: 0x424242 }));
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.35;
    this.mesh.add(tip);

    const feather = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    feather.position.z = 0.28;
    this.mesh.add(feather);

    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));
    this.scene.add(this.mesh);
  }

  update(delta) {
    if (this.dead) return;
    this.life -= delta;
    if (this.life <= 0) {
      this.dispose();
      return;
    }

    this.velocity.y -= 10.0 * delta; // Gravity arc
    this.position.addScaledVector(this.velocity, delta);
    this.mesh.position.copy(this.position);
    this.mesh.lookAt(this.position.clone().add(this.velocity));

    // Enemy hit check
    const hitTarget = this.checkEnemyHit(1.2);
    if (hitTarget) {
      hitTarget.takeDamage(24);
      audio.playBlockBreak('stone');
      this.game.particles.spawnBreakParticles(
        Math.floor(this.position.x),
        Math.floor(this.position.y),
        Math.floor(this.position.z),
        4 // Cobblestone hit
      );
      this.dispose();
      return;
    }

    // Block collision
    const bx = Math.floor(this.position.x);
    const by = Math.floor(this.position.y);
    const bz = Math.floor(this.position.z);
    const blk = this.game.world.getBlock(bx, by, bz);
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      if (blk === 14) { // BLOCK_TNT
        this.game.tntManager?.igniteBlock(bx, by, bz);
      }
      audio.playBlockBreak('wood');
      this.dispose();
    }
  }

  checkEnemyHit(radius) {
    const villain = this.game.villainManager?.villains.find(v => !v.isDead && v.position.distanceTo(this.position) < radius + 0.6);
    if (villain) return villain;

    const mob = this.game.villageManager?.hostileMobs.find(m => !m.isDead && m.position.distanceTo(this.position) < radius + 0.5);
    if (mob) return mob;

    const animal = this.game.animalManager?.animals.find(a => !a.isDead && a.position.distanceTo(this.position) < radius + 0.4);
    if (animal) return animal;

    return null;
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    this.scene.remove(this.mesh);
  }
}

// -------------------------------------------------------------
// WEAPONS MANAGER
// -------------------------------------------------------------
export class WeaponsManager {
  constructor(game) {
    this.game = game;
    this.weaponList = ['sword', 'bow', 'blaster', 'rocket'];
    this.currentIndex = 0;
    this.cooldown = 0;
    this.projectiles = [];

    this.weaponMeshGroup = new THREE.Group();
    this.initWeaponModels();
    this.updateHUD();
  }

  getCurrentWeapon() {
    const id = this.weaponList[this.currentIndex];
    return WEAPON_DEFS[id];
  }

  cycleWeapon() {
    this.currentIndex = (this.currentIndex + 1) % this.weaponList.length;
    const w = this.getCurrentWeapon();
    audio.playClick();
    this.updateWeaponMeshVisibility();
    this.updateHUD();
    this.game.ui.showBlockToast(`Arma Equipada: ${w.icon} ${w.name}!`);
    return w;
  }

  setWeapon(weaponId) {
    const idx = this.weaponList.indexOf(weaponId);
    if (idx !== -1) {
      this.currentIndex = idx;
      const w = this.getCurrentWeapon();
      audio.playClick();
      this.updateWeaponMeshVisibility();
      this.updateHUD();
      this.game.ui.showBlockToast(`Arma Equipada: ${w.icon} ${w.name}!`);
    }
  }

  initWeaponModels() {
    // 1. 3D Diamond Sword
    this.swordModel = new THREE.Group();
    // Blade
    const bladeGeo = new THREE.BoxGeometry(0.08, 0.65, 0.12);
    const bladeMat = new THREE.MeshLambertMaterial({ color: '#00e5ff' });
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.position.y = 0.35;
    this.swordModel.add(blade);
    // Crossguard
    const guardGeo = new THREE.BoxGeometry(0.12, 0.08, 0.28);
    const guardMat = new THREE.MeshLambertMaterial({ color: '#ffd54f' });
    this.swordModel.add(new THREE.Mesh(guardGeo, guardMat));
    // Hilt
    const hiltGeo = new THREE.BoxGeometry(0.06, 0.18, 0.06);
    const hiltMat = new THREE.MeshLambertMaterial({ color: '#5d4037' });
    const hilt = new THREE.Mesh(hiltGeo, hiltMat);
    hilt.position.y = -0.12;
    this.swordModel.add(hilt);
    this.weaponMeshGroup.add(this.swordModel);

    // 2. 3D Bow
    this.bowModel = new THREE.Group();
    const bowLimbGeo = new THREE.BoxGeometry(0.06, 0.65, 0.08);
    const bowMat = new THREE.MeshLambertMaterial({ color: '#795548' });
    const limb = new THREE.Mesh(bowLimbGeo, bowMat);
    this.bowModel.add(limb);
    const stringGeo = new THREE.BoxGeometry(0.02, 0.6, 0.02);
    const stringMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const bString = new THREE.Mesh(stringGeo, stringMat);
    bString.position.x = -0.06;
    this.bowModel.add(bString);
    this.bowModel.rotation.set(0, Math.PI / 4, 0);
    this.weaponMeshGroup.add(this.bowModel);

    // 3. 3D Plasma Blaster
    this.blasterModel = new THREE.Group();
    const bBarrel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.45), new THREE.MeshLambertMaterial({ color: '#263238' }));
    this.blasterModel.add(bBarrel);
    const bGrip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.22, 0.1), new THREE.MeshLambertMaterial({ color: '#b71c1c' }));
    bGrip.position.set(0, -0.14, 0.12);
    bGrip.rotation.x = -0.2;
    this.blasterModel.add(bGrip);
    const bCore = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.2), new THREE.MeshBasicMaterial({ color: '#00e5ff' }));
    bCore.position.set(0, 0.04, -0.05);
    this.blasterModel.add(bCore);
    this.weaponMeshGroup.add(this.blasterModel);

    // 4. 3D Rocket Launcher
    this.rocketModel = new THREE.Group();
    const tubeGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.75, 8);
    tubeGeo.rotateX(Math.PI / 2);
    const tubeMat = new THREE.MeshLambertMaterial({ color: '#455a64' });
    this.rocketModel.add(new THREE.Mesh(tubeGeo, tubeMat));
    const rTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 6), new THREE.MeshLambertMaterial({ color: '#d32f2f' }));
    rTip.rotation.x = -Math.PI / 2;
    rTip.position.z = -0.42;
    this.rocketModel.add(rTip);
    this.weaponMeshGroup.add(this.rocketModel);

    // Attach to player first person hand holder
    if (this.game.player && this.game.player.handHolder) {
      this.weaponMeshGroup.position.set(-0.02, 0.12, -0.05);
      this.game.player.handHolder.add(this.weaponMeshGroup);
    }

    this.updateWeaponMeshVisibility();
  }

  updateWeaponMeshVisibility() {
    const cur = this.getCurrentWeapon();
    if (this.swordModel) this.swordModel.visible = (cur.id === 'sword');
    if (this.bowModel) this.bowModel.visible = (cur.id === 'bow');
    if (this.blasterModel) this.blasterModel.visible = (cur.id === 'blaster');
    if (this.rocketModel) this.rocketModel.visible = (cur.id === 'rocket');
  }

  attack() {
    if (this.cooldown > 0) return;
    const w = this.getCurrentWeapon();
    this.cooldown = w.cooldown;

    // Trigger visual swing on player hand and 3rd person model
    this.game.player.triggerSwing();

    const camDir = new THREE.Vector3();
    this.game.camera.getWorldDirection(camDir);
    const eyePos = new THREE.Vector3(
      this.game.player.position.x,
      this.game.player.position.y + this.game.player.eyeHeight,
      this.game.player.position.z
    );

    if (w.id === 'sword') {
      audio.playSwordSlash();

      // Melee strike forward
      const hitTarget = this.getMeleeTarget(eyePos, camDir, w.range);
      if (hitTarget) {
        const bonusDmg = (this.game.player.bonusMeleeDamage || 0) + (this.game.player.currentHeroId === 'hulk' ? 10 : 0);
        const finalDmg = w.damage + bonusDmg;
        hitTarget.takeDamage(finalDmg);
        audio.playBlockBreak('stone');

        // Critical hit particles
        this.game.particles.spawnBreakParticles(
          Math.floor(eyePos.x + camDir.x * 2),
          Math.floor(eyePos.y + camDir.y * 2),
          Math.floor(eyePos.z + camDir.z * 2),
          24 // Emerald sparkles
        );
        this.game.ui.showBlockToast(`⚔️ Golpe Crítico de Espada! (-${finalDmg} Dano)`);
      }
    } else if (w.id === 'bow') {
      audio.playBowShoot();
      const spawnP = eyePos.clone().add(camDir.clone().multiplyScalar(0.8));
      const arrow = new PlayerArrow(this.game.scene, spawnP, camDir, this.game);
      this.projectiles.push(arrow);
    } else if (w.id === 'blaster') {
      audio.playBlasterLaser();
      const spawnP = eyePos.clone().add(camDir.clone().multiplyScalar(0.8));
      const bolt = new PlasmaBolt(this.game.scene, spawnP, camDir, this.game);
      this.projectiles.push(bolt);
    } else if (w.id === 'rocket') {
      audio.playRocketLaunch();
      const spawnP = eyePos.clone().add(camDir.clone().multiplyScalar(0.8));
      const rocket = new RocketProjectile(this.game.scene, spawnP, camDir, this.game);
      this.projectiles.push(rocket);
    }
  }

  getMeleeTarget(origin, dir, maxDist) {
    // 1. Villain
    const villain = this.game.villainManager?.getVillainAtRaycast(origin, dir, maxDist);
    if (villain) return villain;

    // 2. Hostile Mob
    const mob = this.game.villageManager?.getMobAtRaycast(origin, dir, maxDist);
    if (mob) return mob;

    // 3. Animal
    const animal = this.game.animalManager?.getAnimalAtRaycast(origin, dir, maxDist);
    if (animal) return animal;

    return null;
  }

  update(delta) {
    if (this.cooldown > 0) {
      this.cooldown -= delta;
    }

    // Update all active weapon projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (p.dead) {
        this.projectiles.splice(i, 1);
      } else {
        p.update(delta);
      }
    }
  }

  updateHUD() {
    const w = this.getCurrentWeapon();
    const nameEl = document.getElementById('weapon-badge-name');
    const iconEl = document.getElementById('weapon-badge-icon');
    const descEl = document.getElementById('weapon-badge-desc');

    if (nameEl) nameEl.textContent = `${w.icon} ${w.name}`;
    if (iconEl) iconEl.textContent = w.icon;
    if (descEl) descEl.textContent = `Dano: ${w.damage} • [Q] Trocar`;
  }
}

