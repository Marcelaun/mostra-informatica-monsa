// js/animals.js - Authentic Minecraft Animals (Cows, Pigs, Sheep, and Chickens)
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import { BLOCK_AIR, BLOCK_WATER, BLOCK_WHEAT } from './textures.js';

export class MinecraftAnimal {
  constructor(type = 'cow', spawnPos, game) {
    this.game = game;
    this.type = type; // 'cow', 'pig', 'sheep', 'chicken'
    this.position = spawnPos.clone();
    this.spawnPos = spawnPos.clone();
    this.velocity = new THREE.Vector3();
    this.yaw = Math.random() * Math.PI * 2;

    this.hp = type === 'chicken' ? 6 : type === 'pig' ? 12 : 16;
    this.maxHp = this.hp;
    this.isDead = false;
    this.isWalking = false;
    this.isPanic = false;
    this.panicTimer = 0;
    this.walkTimer = 2.0 + Math.random() * 4.0;
    this.walkDir = new THREE.Vector3();
    this.soundTimer = 4.0 + Math.random() * 7.0;
    this.loveTimer = 0;
    this.onGround = false;

    this.initModel();
  }

  initModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    if (this.type === 'cow') {
      // 1. COW (Black & White Quadruped with Horns)
      const cowBodyMat = new THREE.MeshLambertMaterial({ color: '#3e2723' }); // Dark brown
      const cowHeadMat = new THREE.MeshLambertMaterial({ color: '#4e342e' });
      const whiteMat = new THREE.MeshLambertMaterial({ color: '#f5f5f5' });
      const hornMat = new THREE.MeshLambertMaterial({ color: '#cfd8dc' });
      const pinkMat = new THREE.MeshLambertMaterial({ color: '#ffab91' });

      // Body (Long horizontal box)
      const bodyGeo = new THREE.BoxGeometry(0.72, 0.68, 1.05);
      this.bodyMesh = new THREE.Mesh(bodyGeo, cowBodyMat);
      this.bodyMesh.position.set(0, 0.72, 0);
      this.group.add(this.bodyMesh);

      // White spots on body
      const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.35), whiteMat);
      spot1.position.set(0.2, 0.85, 0.15);
      this.group.add(spot1);
      const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.38), whiteMat);
      spot2.position.set(-0.22, 0.75, -0.2);
      this.group.add(spot2);

      // Udder
      const udder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.28), pinkMat);
      udder.position.set(0, 0.35, -0.15);
      this.group.add(udder);

      // Head
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 1.05, 0.58);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.44), cowHeadMat);
      this.headGroup.add(head);

      // Snout
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.14), pinkMat);
      snout.position.set(0, -0.12, 0.26);
      this.headGroup.add(snout);

      // Horns
      const horn1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.08), hornMat);
      horn1.position.set(0.26, 0.28, -0.05);
      this.headGroup.add(horn1);
      const horn2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 0.08), hornMat);
      horn2.position.set(-0.26, 0.28, -0.05);
      this.headGroup.add(horn2);

      this.group.add(this.headGroup);

      // 4 Legs
      const legGeo = new THREE.BoxGeometry(0.18, 0.48, 0.18);
      this.legFL = new THREE.Mesh(legGeo, cowBodyMat); this.legFL.position.set(0.24, 0.24, 0.34); this.group.add(this.legFL);
      this.legFR = new THREE.Mesh(legGeo, cowBodyMat); this.legFR.position.set(-0.24, 0.24, 0.34); this.group.add(this.legFR);
      this.legBL = new THREE.Mesh(legGeo, cowBodyMat); this.legBL.position.set(0.24, 0.24, -0.34); this.group.add(this.legBL);
      this.legBR = new THREE.Mesh(legGeo, cowBodyMat); this.legBR.position.set(-0.24, 0.24, -0.34); this.group.add(this.legBR);

    } else if (this.type === 'pig') {
      // 2. PIG (Cute Pink Blocky Pig)
      const pigMat = new THREE.MeshLambertMaterial({ color: '#f48fb1' });
      const snoutMat = new THREE.MeshLambertMaterial({ color: '#e91e63' });

      // Body
      const bodyGeo = new THREE.BoxGeometry(0.62, 0.58, 0.88);
      this.bodyMesh = new THREE.Mesh(bodyGeo, pigMat);
      this.bodyMesh.position.set(0, 0.58, 0);
      this.group.add(this.bodyMesh);

      // Head
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 0.82, 0.48);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.42), pigMat);
      this.headGroup.add(head);

      // Snout
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.12), snoutMat);
      snout.position.set(0, -0.06, 0.24);
      this.headGroup.add(snout);

      this.group.add(this.headGroup);

      // 4 Legs
      const legGeo = new THREE.BoxGeometry(0.16, 0.38, 0.16);
      this.legFL = new THREE.Mesh(legGeo, pigMat); this.legFL.position.set(0.2, 0.19, 0.28); this.group.add(this.legFL);
      this.legFR = new THREE.Mesh(legGeo, pigMat); this.legFR.position.set(-0.2, 0.19, 0.28); this.group.add(this.legFR);
      this.legBL = new THREE.Mesh(legGeo, pigMat); this.legBL.position.set(0.2, 0.19, -0.28); this.group.add(this.legBL);
      this.legBR = new THREE.Mesh(legGeo, pigMat); this.legBR.position.set(-0.2, 0.19, -0.28); this.group.add(this.legBR);

    } else if (this.type === 'sheep') {
      // 3. SHEEP (Fluffy Wool Coat with Tan Face)
      const woolMat = new THREE.MeshLambertMaterial({ color: '#f8fafc' });
      const skinMat = new THREE.MeshLambertMaterial({ color: '#d7ccc8' });

      // Fluffy Wool Body
      const bodyGeo = new THREE.BoxGeometry(0.74, 0.72, 0.95);
      this.bodyMesh = new THREE.Mesh(bodyGeo, woolMat);
      this.bodyMesh.position.set(0, 0.72, 0);
      this.group.add(this.bodyMesh);

      // Head
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 0.96, 0.54);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.42), skinMat);
      this.headGroup.add(head);
      // Wool patch on head
      const headWool = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), woolMat);
      headWool.position.set(0, 0.14, 0);
      this.headGroup.add(headWool);

      this.group.add(this.headGroup);

      // 4 Thin Legs
      const legGeo = new THREE.BoxGeometry(0.16, 0.48, 0.16);
      this.legFL = new THREE.Mesh(legGeo, skinMat); this.legFL.position.set(0.22, 0.24, 0.32); this.group.add(this.legFL);
      this.legFR = new THREE.Mesh(legGeo, skinMat); this.legFR.position.set(-0.22, 0.24, 0.32); this.group.add(this.legFR);
      this.legBL = new THREE.Mesh(legGeo, skinMat); this.legBL.position.set(0.22, 0.24, -0.32); this.group.add(this.legBL);
      this.legBR = new THREE.Mesh(legGeo, skinMat); this.legBR.position.set(-0.22, 0.24, -0.32); this.group.add(this.legBR);

    } else {
      // 4. CHICKEN (White Feathers with Red Wattle & Yellow Beak)
      const whiteMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
      const beakMat = new THREE.MeshLambertMaterial({ color: '#ffb300' });
      const wattleMat = new THREE.MeshLambertMaterial({ color: '#e53935' });

      // Body
      const bodyGeo = new THREE.BoxGeometry(0.38, 0.38, 0.46);
      this.bodyMesh = new THREE.Mesh(bodyGeo, whiteMat);
      this.bodyMesh.position.set(0, 0.42, 0);
      this.group.add(this.bodyMesh);

      // Wings
      const wingGeo = new THREE.BoxGeometry(0.08, 0.24, 0.32);
      this.wingL = new THREE.Mesh(wingGeo, whiteMat);
      this.wingL.position.set(0.22, 0.42, 0);
      this.group.add(this.wingL);
      this.wingR = new THREE.Mesh(wingGeo, whiteMat);
      this.wingR.position.set(-0.22, 0.42, 0);
      this.group.add(this.wingR);

      // Head
      this.headGroup = new THREE.Group();
      this.headGroup.position.set(0, 0.65, 0.22);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.26), whiteMat);
      this.headGroup.add(head);

      // Beak
      const beak = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.16), beakMat);
      beak.position.set(0, -0.04, 0.18);
      this.headGroup.add(beak);

      // Red wattle
      const wattle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), wattleMat);
      wattle.position.set(0, -0.16, 0.12);
      this.headGroup.add(wattle);

      this.group.add(this.headGroup);

      // 2 Feet
      const legGeo = new THREE.BoxGeometry(0.08, 0.26, 0.08);
      this.legFL = new THREE.Mesh(legGeo, beakMat); this.legFL.position.set(0.1, 0.13, 0); this.group.add(this.legFL);
      this.legFR = new THREE.Mesh(legGeo, beakMat); this.legFR.position.set(-0.1, 0.13, 0); this.group.add(this.legFR);
    }

    this.initOverheadTag();
    this.game.scene.add(this.group);
  }

  initOverheadTag() {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 48;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(20, 25, 30, 0.75)';
    if (ctx.roundRect) ctx.roundRect(4, 4, 184, 40, 6);
    else ctx.rect(4, 4, 184, 40);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#4caf50';
    ctx.stroke();

    const nameMap = {
      cow: '🐮 Vaca',
      pig: '🐷 Porco',
      sheep: '🐑 Ovelha',
      chicken: '🐔 Galinha'
    };

    ctx.font = 'bold 15px sans-serif';
    ctx.fillStyle = '#69f0ae';
    ctx.textAlign = 'center';
    ctx.fillText(nameMap[this.type] || 'Animal', 96, 28);

    const tex = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    this.tagSprite = new THREE.Sprite(spriteMat);
    this.tagSprite.scale.set(1.4, 0.36, 1);
    this.tagSprite.position.set(0, this.type === 'chicken' ? 1.1 : 1.7, 0);
    this.group.add(this.tagSprite);
  }

  feedWithWheat() {
    this.hp = this.maxHp;
    this.loveTimer = 2.5;

    // Play authentic animal voice
    if (this.type === 'cow') audio.playCowMoo();
    else if (this.type === 'pig') audio.playPigOink();
    else if (this.type === 'sheep') audio.playSheepBaa();
    else if (this.type === 'chicken') audio.playChickenCluck();

    // Heart particles (sparkle explosion)
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y + 1),
      Math.floor(this.position.z),
      40 // Red wool hearts!
    );

    this.game.player.addXP(15);
    const names = { cow: 'Vaca', pig: 'Porco', sheep: 'Ovelha', chicken: 'Galinha' };
    this.game.ui.showBlockToast(`❤️ Você alimentou a ${names[this.type]} com Trigo! (+15 XP)`);
  }

  takeDamage(amount) {
    if (this.isDead) return;
    this.hp -= amount;
    audio.playBlockBreak('wood');
    this.isPanic = true;
    this.panicTimer = 3.5;

    // Flee away from player
    const awayDir = this.position.clone().sub(this.game.player.position).setY(0).normalize();
    this.walkDir.copy(awayDir);
    this.yaw = Math.atan2(this.walkDir.x, this.walkDir.z);

    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      14
    );

    if (this.hp <= 0) {
      this.die();
    }
  }

  die() {
    this.isDead = true;
    this.game.particles.spawnBreakParticles(
      Math.floor(this.position.x),
      Math.floor(this.position.y),
      Math.floor(this.position.z),
      27 // Hay/meat particles
    );

    // Drop items and heal player!
    this.game.player.addXP(10);
    if (this.type === 'cow') {
      this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + 6);
      this.game.ui.showBlockToast('🥩 Bife Suculento obtido! (+6 Vida)');
    } else if (this.type === 'pig') {
      this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + 5);
      this.game.ui.showBlockToast('🥓 Costeleta de Porco obtida! (+5 Vida)');
    } else if (this.type === 'sheep') {
      this.game.ui.showBlockToast('🧶 Lã Macia obtida da ovelha!');
    } else if (this.type === 'chicken') {
      this.game.player.health = Math.min(this.game.player.maxHealth, this.game.player.health + 4);
      this.game.ui.showBlockToast('🍗 Frango Assado obtido! (+4 Vida)');
    }

    this.game.ui.updateHealthBar();
    this.dispose();
  }

  update(delta, playerPos) {
    if (this.isDead) return;

    const toPlayer = playerPos.clone().sub(this.position).setY(0);
    const distToPlayer = this.position.distanceTo(playerPos);

    // Audio cue
    this.soundTimer -= delta;
    if (distToPlayer < 14.0 && this.soundTimer <= 0) {
      this.soundTimer = 7.0 + Math.random() * 8.0;
      if (this.type === 'cow') audio.playCowMoo();
      else if (this.type === 'pig') audio.playPigOink();
      else if (this.type === 'sheep') audio.playSheepBaa();
      else if (this.type === 'chicken') audio.playChickenCluck();
    }

    // Check if player is holding wheat or has wheat in hand!
    const isPlayerHoldingWheat = (this.game.player.selectedBlock === BLOCK_WHEAT || (this.game.player.wheatCount > 0 && distToPlayer < 8.0));

    if (this.isPanic) {
      // Panic Fleeing
      this.panicTimer -= delta;
      if (this.panicTimer <= 0) this.isPanic = false;
      this.isWalking = true;
      this.velocity.x = this.walkDir.x * 4.2;
      this.velocity.z = this.walkDir.z * 4.2;
    } else if (isPlayerHoldingWheat && distToPlayer < 12.0) {
      // Attracted to player holding wheat!
      this.yaw = Math.atan2(toPlayer.x, toPlayer.z);
      this.walkDir = toPlayer.clone().normalize();
      if (distToPlayer > 2.0) {
        this.isWalking = true;
        this.velocity.x = this.walkDir.x * 2.2;
        this.velocity.z = this.walkDir.z * 2.2;
      } else {
        this.isWalking = false;
        this.velocity.x *= 0.5;
        this.velocity.z *= 0.5;
      }
    } else {
      // Peaceful Idle Wandering
      this.walkTimer -= delta;
      if (this.walkTimer <= 0) {
        this.walkTimer = 3.0 + Math.random() * 5.0;
        this.isWalking = Math.random() > 0.45;
        if (this.isWalking) {
          const angle = Math.random() * Math.PI * 2;
          this.walkDir.set(Math.cos(angle), 0, Math.sin(angle));
          this.yaw = Math.atan2(this.walkDir.x, this.walkDir.z);
        }
      }

      if (this.isWalking) {
        this.velocity.x = this.walkDir.x * 1.3;
        this.velocity.z = this.walkDir.z * 1.3;
      } else {
        this.velocity.x *= 0.7;
        this.velocity.z *= 0.7;
      }
    }

    // Jump over obstacles!
    if (this.isWalking) {
      const nextX = this.position.x + this.velocity.x * delta * 2.4;
      const nextZ = this.position.z + this.velocity.z * delta * 2.4;
      const blkFront = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y), Math.floor(nextZ));
      const blkAbove = this.game.world.getBlock(Math.floor(nextX), Math.floor(this.position.y + 1), Math.floor(nextZ));
      if (blkFront !== BLOCK_AIR && blkFront !== BLOCK_WATER && blkAbove === BLOCK_AIR && this.onGround) {
        this.velocity.y = 5.8;
        this.onGround = false;
      }
    }

    // Leg walk animation
    const speedMult = this.isPanic ? 0.018 : 0.009;
    if (this.isWalking) {
      const swing = Math.sin(performance.now() * speedMult) * 0.45;
      if (this.legFL) this.legFL.rotation.x = swing;
      if (this.legFR) this.legFR.rotation.x = -swing;
      if (this.legBL) this.legBL.rotation.x = -swing;
      if (this.legBR) this.legBR.rotation.x = swing;
      if (this.wingL && this.wingR) {
        const flap = Math.sin(performance.now() * 0.02) * 0.6;
        this.wingL.rotation.z = flap;
        this.wingR.rotation.z = -flap;
      }
    } else {
      if (this.legFL) this.legFL.rotation.x = 0;
      if (this.legFR) this.legFR.rotation.x = 0;
      if (this.legBL) this.legBL.rotation.x = 0;
      if (this.legBR) this.legBR.rotation.x = 0;
      if (this.wingL && this.wingR) {
        this.wingL.rotation.z = 0;
        this.wingR.rotation.z = 0;
      }
    }

    // Physics
    this.velocity.y -= 22.0 * delta;
    this.position.x += this.velocity.x * delta;
    this.position.z += this.velocity.z * delta;
    this.position.y += this.velocity.y * delta;

    const floorY = Math.floor(this.position.y);
    const blk = this.game.world.getBlock(Math.floor(this.position.x), floorY, Math.floor(this.position.z));
    if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
      this.position.y = floorY + 1.0;
      this.velocity.y = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    this.group.position.copy(this.position);
    this.group.rotation.y = this.yaw;
  }

  dispose() {
    this.game.scene.remove(this.group);
  }
}

export class AnimalManager {
  constructor(game) {
    this.game = game;
    this.animals = [];
    this.respawnTimer = 10.0;
  }

  spawnInitialAnimals() {
    this.clear();

    // Pasture herd near the village farmlands
    this.spawnAnimal('cow', new THREE.Vector3(-38, 19, 52));
    this.spawnAnimal('cow', new THREE.Vector3(-42, 19, 48));
    this.spawnAnimal('pig', new THREE.Vector3(-34, 19, 56));
    this.spawnAnimal('pig', new THREE.Vector3(-30, 19, 52));
    this.spawnAnimal('sheep', new THREE.Vector3(-26, 19, 38));
    this.spawnAnimal('sheep', new THREE.Vector3(-28, 19, 28));
    this.spawnAnimal('chicken', new THREE.Vector3(-24, 19, 45));
    this.spawnAnimal('chicken', new THREE.Vector3(-18, 19, 36));

    // Friendly animals around Central Park / spawn
    this.spawnAnimal('cow', new THREE.Vector3(14, 19, 10));
    this.spawnAnimal('sheep', new THREE.Vector3(18, 19, 16));
    this.spawnAnimal('chicken', new THREE.Vector3(-8, 19, 4));
    this.spawnAnimal('pig', new THREE.Vector3(12, 19, -12));
  }

  spawnAnimal(type, pos) {
    if (this.animals.length >= 16) return;
    const animal = new MinecraftAnimal(type, pos, this.game);
    this.animals.push(animal);
  }

  getAnimalAtRaycast(origin, dir, maxDist = 4.5) {
    let closest = null;
    let minDist = maxDist;

    for (const a of this.animals) {
      if (a.isDead) continue;
      const aPos = a.position.clone().add(new THREE.Vector3(0, 0.6, 0));
      const toA = aPos.sub(origin);
      const proj = toA.dot(dir);
      if (proj > 0 && proj < minDist) {
        const perp = toA.sub(dir.clone().multiplyScalar(proj)).length();
        if (perp < 1.0) {
          closest = a;
          minDist = proj;
        }
      }
    }
    return closest;
  }

  update(delta, playerPos) {
    for (let i = this.animals.length - 1; i >= 0; i--) {
      const a = this.animals[i];
      if (a.isDead) {
        this.animals.splice(i, 1);
      } else {
        a.update(delta, playerPos);
      }
    }

    // Gentle periodic animal spawner
    this.respawnTimer -= delta;
    if (this.respawnTimer <= 0) {
      this.respawnTimer = 12.0 + Math.random() * 8.0;
      if (this.animals.length < 12) {
        const types = ['cow', 'pig', 'sheep', 'chicken'];
        const chosen = types[Math.floor(Math.random() * types.length)];
        const angle = Math.random() * Math.PI * 2;
        const dist = 18.0 + Math.random() * 14.0;
        const spawnX = Math.round(playerPos.x + Math.cos(angle) * dist);
        const spawnZ = Math.round(playerPos.z + Math.sin(angle) * dist);

        let groundY = 19;
        for (let y = 35; y >= 14; y--) {
          const blk = this.game.world.getBlock(spawnX, y, spawnZ);
          if (blk !== BLOCK_AIR && blk !== BLOCK_WATER) {
            groundY = y + 1;
            break;
          }
        }
        this.spawnAnimal(chosen, new THREE.Vector3(spawnX, groundY, spawnZ));
      }
    }
  }

  clear() {
    for (const a of this.animals) a.dispose();
    this.animals = [];
  }
}

