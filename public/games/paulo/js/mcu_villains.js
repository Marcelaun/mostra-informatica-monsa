// js/mcu_villains.js - Hostile MCU Villains with Levels, Boss AI, and Powers
import * as THREE from '../libs/three.module.js';
import { VoxelCharacter } from './character_model.js';
import { BLOCK_AIR, BLOCK_WATER } from './textures.js';
import { audio } from './audio.js';

export const VILLAIN_DEFS = {
  ultron: {
    id: 'ultron',
    name: 'Ultron',
    title: 'Inteligência Artificial Suprema',
    level: 5,
    maxHp: 95,
    speed: 2.4,
    attackRange: 10,
    attackCooldown: 2.6,
    xpReward: 220,
    color: '#ff1744',
    quotes: [
      'Não há cordas em mim!',
      'A evolução exige a sua extinção.',
      'Vocês querem salvar o mundo, mas não querem que ele mude.',
      'Sua armadura é obsoleta!'
    ],
    deathQuote: 'Eu voltarei... na rede...'
  },
  goblin: {
    id: 'goblin',
    name: 'Duende Verde',
    title: 'Norman Osborn',
    level: 4,
    maxHp: 75,
    speed: 2.5,
    attackRange: 10,
    attackCooldown: 2.6,
    xpReward: 160,
    color: '#aa00ff',
    quotes: [
      'HAHAHA! Vingador idiota!',
      'Hora da brincadeira acabar!',
      'Deus velocidade, herói!',
      'A dor te tornará fraco!'
    ],
    deathQuote: 'Não conte ao Harry...'
  },
  loki: {
    id: 'loki',
    name: 'Loki',
    title: 'Deus da Trapaça',
    level: 3,
    maxHp: 65,
    speed: 2.3,
    attackRange: 10,
    attackCooldown: 2.8,
    xpReward: 130,
    color: '#00e676',
    quotes: [
      'Ajoelhem-se perante o seu Rei!',
      'Eu sou Loki de Asgard!',
      'Você é apenas um verme insignificante!',
      'Suas armas terrenas não me afetam!'
    ],
    deathQuote: 'Eu sou um Deus... criatura idiota...'
  },
  venom: {
    id: 'venom',
    name: 'Venom',
    title: 'Simbionte Letal',
    level: 6,
    maxHp: 120,
    speed: 2.6,
    attackRange: 8,
    attackCooldown: 2.8,
    xpReward: 280,
    color: '#ffffff',
    quotes: [
      'NÓS SOMOS VENOM!',
      'HORA DO LANCHE!',
      'VAMOS DEVORAR SEU CÉREBRO!',
      'SEUS OSSOS VÃO CRUNCH!'
    ],
    deathQuote: 'EDDIE... ELE É FORTE DEMAIS...'
  }
};

export class MCUProjectile {
  constructor(scene, startPos, targetPos, type = 'scepter') {
    this.scene = scene;
    this.type = type; // 'scepter', 'pumpkin', 'laser'
    this.position = startPos.clone();
    const diff = targetPos.clone().sub(startPos);
    this.velocity = diff.lengthSq() > 0.0001 ? diff.normalize() : new THREE.Vector3(0, 0, -1);
    this.life = 4.0;
    this.dead = false;

    if (type === 'pumpkin') {
      this.speed = 18.0;
      // Pumpkin bomb geometry
      const geo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
      const mat = new THREE.MeshLambertMaterial({ color: 0xff6d00 });
      this.mesh = new THREE.Mesh(geo, mat);
      this.velocity.y += 0.25; // Arc trajectory
    } else if (type === 'laser') {
      this.speed = 28.0;
      const geo = new THREE.CylinderGeometry(0.06, 0.06, 0.8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0xff1744 });
      this.mesh = new THREE.Mesh(geo, mat);
      this.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.velocity);
    } else {
      // Loki emerald scepter blast
      this.speed = 20.0;
      const geo = new THREE.SphereGeometry(0.2, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0x00e676 });
      this.mesh = new THREE.Mesh(geo, mat);
    }

    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);
  }

  update(delta, player, particles, world) {
    if (this.dead) return;

    this.life -= delta;
    if (this.life <= 0) {
      this.destroy();
      return;
    }

    if (this.type === 'pumpkin') {
      this.velocity.y -= 9.8 * delta; // Gravity
      this.mesh.rotation.x += delta * 10;
      this.mesh.rotation.z += delta * 8;
    }

    const step = this.velocity.clone().multiplyScalar(this.speed * delta);
    this.position.add(step);
    this.mesh.position.copy(this.position);

    // Hit test with player
    const distToPlayer = this.position.distanceTo(player.position.clone().add(new THREE.Vector3(0, 1, 0)));
    if (distToPlayer < 1.3) {
      const dmg = this.type === 'pumpkin' ? 5 : this.type === 'laser' ? 4 : 3;
      player.takeDamage(dmg);

      audio.playBlockBreak('glass');
      particles.spawnBreakParticles(
        Math.floor(this.position.x),
        Math.floor(this.position.y),
        Math.floor(this.position.z),
        this.type === 'pumpkin' ? 14 : 11
      );

      this.destroy();
      return;
    }

    // Hit test with solid voxel blocks
    const bx = Math.floor(this.position.x);
    const by = Math.floor(this.position.y);
    const bz = Math.floor(this.position.z);
    const blk = world.getBlock(bx, by, bz);

    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      if (this.type === 'pumpkin') {
        // Pumpkin bomb blows up block!
        world.setBlock(bx, by, bz, BLOCK_AIR);
        particles.spawnBreakParticles(bx, by, bz, 14);
        audio.playBlockBreak('stone');
      }
      this.destroy();
    }
  }

  destroy() {
    this.dead = true;
    if (this.mesh) {
      this.scene.remove(this.mesh);
      if (this.mesh.geometry) this.mesh.geometry.dispose();
      if (this.mesh.material) this.mesh.material.dispose();
      this.mesh = null;
    }
  }
}

export class MCUVillain {
  constructor(villainId, spawnPos, game) {
    this.game = game;
    this.villainId = villainId;
    this.def = VILLAIN_DEFS[villainId] || VILLAIN_DEFS.loki;

    this.spawnPos = spawnPos.clone();
    this.position = spawnPos.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = Math.random() * Math.PI * 2;

    this.hp = this.def.maxHp;
    this.maxHp = this.def.maxHp;
    this.level = this.def.level;

    this.isDead = false;
    this.respawnTimer = 0;
    this.attackTimer = 2.5 + Math.random() * 1.5;
    this.quoteTimer = 2.0;

    this.hurtFlash = 0;
    this.jumpTimer = 0;

    // 3D Character Model
    this.character = new VoxelCharacter(villainId, game.skinManager);
    this.character.group.position.copy(this.position);
    this.game.scene.add(this.character.group);

    // Overhead Boss Health Bar & Title UI Sprite
    this.initHealthSprite();
  }

  initHealthSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    this.hpCanvas = canvas;
    this.hpCtx = canvas.getContext('2d');

    this.hpTexture = new THREE.CanvasTexture(canvas);
    this.hpTexture.minFilter = THREE.LinearFilter;
    const spriteMat = new THREE.SpriteMaterial({
      map: this.hpTexture,
      transparent: true,
      depthTest: true
    });

    this.hpSprite = new THREE.Sprite(spriteMat);
    this.hpSprite.scale.set(1.9, 0.54, 1);
    this.hpSprite.position.set(0, 2.3, 0);
    this.character.group.add(this.hpSprite);

    this.updateHealthBarCanvas('');
  }

  updateHealthBarCanvas(quote = '') {
    const ctx = this.hpCtx;
    ctx.clearRect(0, 0, 256, 72);

    // Dark rounded background banner
    ctx.fillStyle = 'rgba(10, 10, 18, 0.9)';
    if (ctx.roundRect) {
      ctx.roundRect(4, 4, 248, 64, 8);
    } else {
      ctx.rect(4, 4, 248, 64);
    }
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = this.def.color;
    ctx.stroke();

    // Title: "[Lv. 4] Duende Verde"
    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = this.def.color;
    ctx.textAlign = 'left';
    ctx.fillText(`[Lv.${this.level}] ${this.def.name}`, 14, 24);

    // HP Bar Frame
    const barX = 14;
    const barY = 32;
    const barW = 228;
    const barH = 12;

    ctx.fillStyle = '#212121';
    ctx.fillRect(barX, barY, barW, barH);

    // Fill HP
    const pct = Math.max(0, Math.min(1, this.hp / this.maxHp));
    ctx.fillStyle = pct > 0.5 ? '#d32f2f' : pct > 0.25 ? '#ff9800' : '#b71c1c';
    ctx.fillRect(barX, barY, barW * pct, barH);

    ctx.lineWidth = 1;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(barX, barY, barW, barH);

    // Subtitle / Dialogue Quote
    ctx.font = 'italic 11px sans-serif';
    ctx.fillStyle = quote ? '#ffff00' : '#b0bec5';
    ctx.textAlign = 'center';
    const textToShow = quote || `${Math.ceil(this.hp)} / ${this.maxHp} HP • ${this.def.title}`;
    ctx.fillText(textToShow, 128, 60);

    this.hpTexture.needsUpdate = true;
  }

  showQuote(quoteText) {
    this.activeQuote = quoteText;
    this.updateHealthBarCanvas(quoteText);
    setTimeout(() => {
      this.activeQuote = '';
      if (!this.isDead) this.updateHealthBarCanvas('');
    }, 3200);
  }

  takeDamage(amount) {
    if (this.isDead) return;

    this.hp -= amount;
    this.hurtFlash = 0.25;

    // Flash red material (handles both single material and 6-face head material array)
    if (Array.isArray(this.character.headMesh.material)) {
      for (const m of this.character.headMesh.material) m.color.setHex(0xff3333);
    } else {
      this.character.headMesh.material.color.setHex(0xff3333);
    }
    this.character.torsoMesh.material.color.setHex(0xff3333);

    // Knockback
    const pPos = this.game.player.position;
    const knockDir = this.position.clone().sub(pPos).normalize();
    this.velocity.x += knockDir.x * 6;
    this.velocity.z += knockDir.z * 6;
    this.velocity.y = 4.0;

    audio.playBlockBreak('stone');
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      14
    );

    this.updateHealthBarCanvas();

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.isDead = true;
    this.character.group.visible = false;
    this.respawnTimer = 999.0;

    // Play victory effects & voice line
    if (audio.playThunderSound) audio.playThunderSound();
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      12 // Gold explosion
    );

    // Award XP to player!
    this.game.player.addXP(this.def.xpReward);
    this.game.ui.showBlockToast(`⚡ ${this.def.name.toUpperCase()} DERROTADO! +${this.def.xpReward} XP!`);

    // Invocação do próximo chefe após 5 segundos
    setTimeout(() => {
      if (this.game && this.game.villainManager) {
        const nextName = this.game.villainManager.cycleBoss();
        this.game.ui.showBlockToast(`🚨 NOVO CHEFE: ${nextName.toUpperCase()}!`);
      }
    }, 5000);
  }

  respawn() {
    this.isDead = false;
    this.hp = this.maxHp;
    this.position.copy(this.spawnPos);
    this.velocity.set(0, 0, 0);
    this.character.group.visible = true;
    this.updateHealthBarCanvas();
    this.showQuote(`Eu voltei para governar Nova York!`);
  }

  update(delta, playerPos) {
    if (this.isDead) {
      this.respawnTimer -= delta;
      if (this.respawnTimer <= 0) {
        this.respawn();
      }
      return;
    }

    // Hurt flash reset
    if (this.hurtFlash > 0) {
      this.hurtFlash -= delta;
      if (this.hurtFlash <= 0) {
        if (Array.isArray(this.character.headMesh.material)) {
          for (const m of this.character.headMesh.material) m.color.setHex(0xffffff);
        } else {
          this.character.headMesh.material.color.setHex(0xffffff);
        }
        this.character.torsoMesh.material.color.setHex(0xffffff);
      }
    }

    const distToPlayer = this.position.distanceTo(playerPos);

    // 1. Voice quotes in combat
    this.quoteTimer -= delta;
    if (distToPlayer < 15.0 && this.quoteTimer <= 0) {
      this.quoteTimer = 8.0 + Math.random() * 6.0;
      const q = this.def.quotes[Math.floor(Math.random() * this.def.quotes.length)];
      this.showQuote(q);
    }

    // 2. Face player
    const toPlayer = playerPos.clone().sub(this.position);
    this.yaw = Math.atan2(toPlayer.x, toPlayer.z);

    // 3. Movement AI (keep safe minimum distance so villain mesh NEVER clips inside player camera!)
    const aggroRange = 38.0;
    const isChasing = distToPlayer <= aggroRange && distToPlayer > 2.8;

    if (distToPlayer < 1.8 && distToPlayer > 0.001) {
      // Gently push villain back so its dark head/body never covers the 1st-person camera
      const pushAway = this.position.clone().sub(playerPos).setY(0);
      if (pushAway.lengthSq() < 0.0001) pushAway.set(1, 0, 0);
      pushAway.normalize();
      this.position.x += pushAway.x * (1.8 - distToPlayer);
      this.position.z += pushAway.z * (1.8 - distToPlayer);
      this.velocity.x = 0;
      this.velocity.z = 0;
    } else if (isChasing) {
      const dir = toPlayer.clone().setY(0).normalize();
      this.velocity.x = dir.x * (this.def.speed * 1.25);
      this.velocity.z = dir.z * (this.def.speed * 1.25);

      // Check obstacle jump
      const nextX = this.position.x + this.velocity.x * delta * 2.2;
      const nextZ = this.position.z + this.velocity.z * delta * 2.2;
      const blkFront = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y), Math.floor(nextZ));
      const blkAbove = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y + 1), Math.floor(nextZ));

      if (blkFront !== BLOCK_AIR && blkAbove === BLOCK_AIR && this.position.y - Math.floor(this.position.y) < 0.2) {
        this.velocity.y = 6.4;
      }
    } else {
      this.velocity.x *= 0.8;
      this.velocity.z *= 0.8;
    }

    // 4. Attack AI
    this.attackTimer -= delta;
    if (distToPlayer <= 22.0 && this.attackTimer <= 0) {
      this.attackTimer = this.def.attackCooldown;
      this.character.triggerAttack();

      if (distToPlayer <= 3.2) {
        // Melee strike when in close quarters
        this.game.player.takeDamage(7);
        audio.playBlockBreak('glass');
        this.game.ui.showBlockToast(`⚡ ${this.def.name} te atingiu com golpe corpo a corpo! (-7 HP)`);
      } else {
        // Launch unique villain superpower
        const startP = this.position.clone().add(new THREE.Vector3(0, 1.4, 0));
        const targetP = playerPos.clone().add(new THREE.Vector3(0, 1.2, 0));

        if (this.villainId === 'goblin') {
          audio.playJump();
          this.game.villainManager.spawnProjectile(startP, targetP, 'pumpkin');
        } else if (this.villainId === 'ultron') {
          audio.playBlockBreak('glass');
          this.game.villainManager.spawnProjectile(startP, targetP, 'laser');
        } else if (this.villainId === 'venom') {
          // Venom melee slam leap
          if (audio.playThunderSound) audio.playThunderSound();
          this.velocity.copy(toPlayer.normalize().multiplyScalar(12));
          this.velocity.y = 7.0;
          if (distToPlayer < 4.0) {
            this.game.player.takeDamage(8);
          }
        } else {
          // Loki emerald bolt (spawns safely in front of Loki towards player)
          audio.playClick();
          const boltDir = targetP.clone().sub(startP);
          if (boltDir.lengthSq() > 0.01) {
            boltDir.normalize();
            const safeStart = startP.clone().addScaledVector(boltDir, 0.8);
            this.game.villainManager.spawnProjectile(safeStart, targetP, 'scepter');
          }
        }
      }
    }

    // 5. Physics simulation
    this.velocity.y -= 22.0 * delta; // Gravity

    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    // Floor collision
    const floorY = Math.floor(this.position.y);
    const blkBelow = this.game.world.getBlock(Math.floor(this.position.x), floorY, Math.floor(this.position.z));
    if (blkBelow !== BLOCK_AIR && blkBelow !== BLOCK_WATER) {
      this.position.y = floorY + 1.0;
      this.velocity.y = 0;
    }

    // 6. Update Transform & Animation
    this.character.group.position.copy(this.position);
    this.character.group.rotation.y = this.yaw;
    this.character.updateAnimation(delta, isChasing, true, this.villainId === 'goblin', 0, 0);
  }
}

export class MCUVillainManager {
  constructor(game) {
    this.game = game;
    this.villains = [];
    this.projectiles = [];
    this.currentBossIndex = 0;
    this.bossList = ['ultron', 'goblin', 'loki', 'venom'];
  }

  getCurrentBossId() {
    return this.bossList[this.currentBossIndex];
  }

  cycleBoss() {
    this.currentBossIndex = (this.currentBossIndex + 1) % this.bossList.length;
    this.spawnVillains();
    const bossDef = VILLAIN_DEFS[this.getCurrentBossId()];
    return bossDef ? bossDef.name : 'Vilão';
  }

  setBoss(bossId) {
    const idx = this.bossList.indexOf(bossId);
    if (idx !== -1) {
      this.currentBossIndex = idx;
      this.spawnVillains();
    }
  }

  spawnVillains() {
    this.clear();

    // Spawna APENAS 1 VILÃO CHEFE por vez na Praça da Torre Stark!
    const bossId = this.getCurrentBossId();
    const bossPos = new THREE.Vector3(8, 19, -4);

    const villain = new MCUVillain(bossId, bossPos, this.game);
    this.villains.push(villain);
  }

  spawnProjectile(startPos, targetPos, type) {
    const proj = new MCUProjectile(this.game.scene, startPos, targetPos, type);
    this.projectiles.push(proj);
  }

  getVillainAtRaycast(origin, dir, maxDist = 5.0) {
    let closest = null;
    let minDist = maxDist;

    for (const v of this.villains) {
      if (v.isDead) continue;
      const vPos = v.position.clone().add(new THREE.Vector3(0, 1.0, 0));
      const toVillain = vPos.clone().sub(origin);
      const projDist = toVillain.dot(dir);

      if (projDist > 0 && projDist < minDist) {
        const perpDist = toVillain.clone().sub(dir.clone().multiplyScalar(projDist)).length();
        if (perpDist < 1.0) {
          closest = v;
          minDist = projDist;
        }
      }
    }

    return closest;
  }

  update(delta, playerPos) {
    for (const villain of this.villains) {
      villain.update(delta, playerPos);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.update(delta, this.game.player, this.game.particles, this.game.world);
      if (p.dead) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  clear() {
    for (const villain of this.villains) {
      this.game.scene.remove(villain.character.group);
    }
    this.villains = [];

    for (const p of this.projectiles) {
      p.destroy();
    }
    this.projectiles = [];
  }
}
