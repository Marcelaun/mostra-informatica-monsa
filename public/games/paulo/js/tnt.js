// js/tnt.js - Minecraft Primed TNT Physics, White Flashing Fuse, Chain Explosions & Terrain Craters
import * as THREE from '../libs/three.module.js';
import { audio } from './audio.js';
import { BLOCK_AIR, BLOCK_TNT, BLOCK_OBSIDIAN, BLOCK_WATER } from './textures.js';

export class PrimedTNT {
  constructor(scene, pos, world, game, fuse = 3.0, customVel = null) {
    this.scene = scene;
    this.pos = pos.clone();
    this.world = world;
    this.game = game;
    this.fuse = fuse;
    this.initialFuse = fuse;
    this.dead = false;

    // Initial Hop & Scatter Velocity
    if (customVel) {
      this.velocity = customVel.clone();
    } else {
      this.velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 1.8,
        3.8,
        (Math.random() - 0.5) * 1.8
      );
    }

    this.flashTimer = 0;
    this.isFlashingWhite = false;

    this.initMesh();
    audio.playTNTFuse();
  }

  initMesh() {
    const geo = new THREE.BoxGeometry(0.96, 0.96, 0.96);
    const uvAttr = geo.attributes.uv;

    // Map exact authentic TNT face textures from atlas
    const faceNames = ['east', 'west', 'top', 'bottom', 'north', 'south'];
    for (let f = 0; f < 6; f++) {
      const tileName = this.game.textureManager.getTileForFace(BLOCK_TNT, faceNames[f]);
      const [u0, v0, u1, v1] = this.game.textureManager.getUVs(tileName);
      const offset = f * 4;
      uvAttr.setXY(offset + 0, u0, v1);
      uvAttr.setXY(offset + 1, u1, v1);
      uvAttr.setXY(offset + 2, u0, v0);
      uvAttr.setXY(offset + 3, u1, v0);
    }
    uvAttr.needsUpdate = true;

    this.normalMat = new THREE.MeshLambertMaterial({
      map: this.game.textureManager.texture,
      side: THREE.FrontSide
    });

    this.whiteMat = new THREE.MeshBasicMaterial({
      color: 0xffffff
    });

    this.mesh = new THREE.Mesh(geo, this.normalMat);
    this.mesh.position.copy(this.pos);
    this.scene.add(this.mesh);
  }

  update(delta) {
    if (this.dead) return;

    this.fuse -= delta;

    // White Flashing Fuse Animation (accelerates as fuse runs out)
    const flashInterval = this.fuse > 1.2 ? 0.26 : (this.fuse > 0.4 ? 0.12 : 0.06);
    this.flashTimer += delta;
    if (this.flashTimer >= flashInterval) {
      this.flashTimer = 0;
      this.isFlashingWhite = !this.isFlashingWhite;
      this.mesh.material = this.isFlashingWhite ? this.whiteMat : this.normalMat;
    }

    // Swell up right before detonation
    if (this.fuse < 0.4) {
      const s = 1.0 + (0.4 - this.fuse) * 0.4;
      this.mesh.scale.set(s, s, s);
    }

    // Physics Simulation (Gravity + Collision Bouncing)
    this.velocity.y -= 16.0 * delta;
    this.velocity.x *= (1.0 - 0.8 * delta);
    this.velocity.z *= (1.0 - 0.8 * delta);

    // X axis motion
    const nextX = this.pos.x + this.velocity.x * delta;
    if (this.isSolidAt(nextX, this.pos.y, this.pos.z)) {
      this.velocity.x *= -0.4;
    } else {
      this.pos.x = nextX;
    }

    // Y axis motion
    const nextY = this.pos.y + this.velocity.y * delta;
    if (this.isSolidAt(this.pos.x, nextY - 0.48, this.pos.z)) {
      if (this.velocity.y < 0) {
        this.pos.y = Math.floor(nextY - 0.48) + 1.0 + 0.48;
        if (Math.abs(this.velocity.y) > 2.0) {
          this.velocity.y = -this.velocity.y * 0.35; // bouncy
        } else {
          this.velocity.y = 0;
        }
        this.velocity.x *= 0.8;
        this.velocity.z *= 0.8;
      } else {
        this.velocity.y = 0;
      }
    } else {
      this.pos.y = nextY;
    }

    // Z axis motion
    const nextZ = this.pos.z + this.velocity.z * delta;
    if (this.isSolidAt(this.pos.x, this.pos.y, nextZ)) {
      this.velocity.z *= -0.4;
    } else {
      this.pos.z = nextZ;
    }

    this.mesh.position.copy(this.pos);

    // Fuse Exploded!
    if (this.fuse <= 0) {
      this.explode();
    }
  }

  isSolidAt(x, y, z) {
    const bx = Math.floor(x);
    const by = Math.floor(y);
    const bz = Math.floor(z);
    const blk = this.world.getBlock(bx, by, bz);
    return blk !== BLOCK_AIR && blk !== BLOCK_WATER;
  }

  explode() {
    if (this.dead) return;
    this.dispose();

    // Detonate through TNTManager
    this.game.tntManager?.createExplosion(this.pos.x, this.pos.y, this.pos.z, 4.2, 60);
  }

  dispose() {
    if (this.dead) return;
    this.dead = true;
    if (this.mesh) {
      this.scene.remove(this.mesh);
      this.mesh.geometry.dispose();
    }
  }
}

export class TNTManager {
  constructor(game) {
    this.game = game;
    this.primedTNTs = [];
  }

  spawnPrimedTNT(x, y, z, fuse = 3.0, vel = null) {
    const pos = new THREE.Vector3(x, y, z);
    const tnt = new PrimedTNT(this.game.scene, pos, this.game.world, this.game, fuse, vel);
    this.primedTNTs.push(tnt);
    return tnt;
  }

  // Ignite an in-world static TNT block into an active flashing primed entity
  igniteBlock(bx, by, bz, fuse = 3.0) {
    const blk = this.game.world.getBlock(bx, by, bz);
    if (blk !== BLOCK_TNT) return false;

    // 1. Remove static block
    this.game.world.setBlock(bx, by, bz, BLOCK_AIR);

    // 2. Spawn primed dynamic entity
    this.spawnPrimedTNT(bx + 0.5, by + 0.5, bz + 0.5, fuse);
    this.game.ui.showBlockToast('💣 TNT ATIVADA! Corra da explosão!');
    return true;
  }

  // High-yield Minecraft TNT Explosion with Crater, Knockback, Particles & Screen Shake
  createExplosion(centerX, centerY, centerZ, radius = 4.2, baseDamage = 60) {
    const explPos = new THREE.Vector3(centerX, centerY, centerZ);

    // 1. Audio Blast
    audio.playTNTExplode();

    // 2. Explosion Particles (Fire burst, smoke clouds, debris)
    this.game.particles.spawnExplosionEffect(centerX, centerY, centerZ, radius);

    // 3. Screen Shake & Player Damage/Knockback
    const pDist = this.game.player.position.distanceTo(explPos);
    if (pDist < 32) {
      const shakeStrength = Math.max(0, (1.0 - pDist / 32) * 1.8);
      this.game.player.screenShake = Math.max(this.game.player.screenShake || 0, shakeStrength);
    }

    if (pDist < radius * 2.4) {
      const dmgFactor = Math.max(0, 1.0 - pDist / (radius * 2.4));
      const damage = Math.round(baseDamage * dmgFactor);
      if (damage > 0) {
        this.game.player.health = Math.max(0, this.game.player.health - damage);
        this.game.ui.updateHealthBar();

        // Hurt overlay flash
        const hurtEl = document.getElementById('hurt-overlay');
        if (hurtEl) {
          hurtEl.classList.add('active');
          setTimeout(() => hurtEl.classList.remove('active'), 250);
        }

        // Violent blast knockback impulse
        const knockDir = this.game.player.position.clone().sub(explPos).normalize();
        if (knockDir.lengthSq() < 0.001) knockDir.set(0, 1, 0);

        this.game.player.velocity.x += knockDir.x * 24.0 * dmgFactor;
        this.game.player.velocity.z += knockDir.z * 24.0 * dmgFactor;
        this.game.player.velocity.y = Math.max(this.game.player.velocity.y + 12.0, 15.0 * dmgFactor);
        this.game.player.onGround = false;

        this.game.ui.showBlockToast(`💥 BOOOM! Detonação de TNT! (-${damage} HP)`);
      }
    }

    // 4. Damage Entities (MCU Villains, Mobs, Animals)
    // Villains
    if (this.game.villainManager?.villains) {
      for (const v of this.game.villainManager.villains) {
        if (!v.isDead) {
          const dist = v.position.distanceTo(explPos);
          if (dist < radius * 2.5) {
            const vDmg = Math.round(baseDamage * 1.5 * (1.0 - dist / (radius * 2.5)));
            v.takeDamage(vDmg);
          }
        }
      }
    }

    // Hostile Mobs (Zombies, Creepers, Skeletons)
    if (this.game.villageManager?.hostileMobs) {
      for (const m of this.game.villageManager.hostileMobs) {
        if (!m.isDead) {
          const dist = m.position.distanceTo(explPos);
          if (dist < radius * 2.2) {
            m.takeDamage(85);
          }
        }
      }
    }

    // Peaceful Animals
    if (this.game.animalManager?.animals) {
      for (const a of this.game.animalManager.animals) {
        if (!a.isDead) {
          const dist = a.position.distanceTo(explPos);
          if (dist < radius * 2.0) {
            a.takeDamage(60);
          }
        }
      }
    }

    // 5. Destructive Crater & Chain Reactions
    const rInt = Math.ceil(radius);
    const rSq = radius * radius;
    const CHUNK_WIDTH = 16;
    const CHUNK_HEIGHT = 64;
    const affectedChunks = new Set();
    const chainTNTs = [];

    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq > rSq) continue;

          // Natural rugged crater roughness
          const jitter = (Math.random() - 0.5) * 1.2;
          if (Math.sqrt(dSq) + jitter > radius) continue;

          const bx = Math.floor(centerX + dx);
          const by = Math.floor(centerY + dy);
          const bz = Math.floor(centerZ + dz);

          if (by <= 0 || by >= CHUNK_HEIGHT) continue;

          const blk = this.game.world.getBlock(bx, by, bz);
          if (blk === BLOCK_AIR || blk === BLOCK_WATER || blk === BLOCK_OBSIDIAN) continue;

          // CHAIN REACTION! Nearby TNT blocks ignite and get propelled outwards
          if (blk === BLOCK_TNT) {
            this.game.world.setBlock(bx, by, bz, BLOCK_AIR);
            const outDir = new THREE.Vector3(dx, dy + 1.2, dz).normalize().multiplyScalar(6.5 + Math.random() * 4.0);
            chainTNTs.push({
              x: bx + 0.5,
              y: by + 0.5,
              z: bz + 0.5,
              fuse: 0.25 + Math.random() * 0.45,
              vel: outDir
            });
            continue;
          }

          // Clear block in crater
          const cx = Math.floor(bx / CHUNK_WIDTH);
          const cz = Math.floor(bz / CHUNK_WIDTH);
          const chunk = this.game.world.getChunk(cx, cz);
          if (chunk) {
            const lx = ((bx % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
            const lz = ((bz % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
            chunk.setBlockLocal(lx, by, lz, BLOCK_AIR);
            affectedChunks.add(chunk);

            // Spawn occasional debris
            if (Math.random() < 0.12) {
              this.game.particles.spawnBreakParticles(bx, by, bz, blk);
            }
          }
        }
      }
    }

    // Rebuild chunk meshes once for maximum performance
    for (const chunk of affectedChunks) {
      chunk.buildMesh(this.game.textureManager);
    }

    // Spawn chained TNTs
    for (const ct of chainTNTs) {
      this.spawnPrimedTNT(ct.x, ct.y, ct.z, ct.fuse, ct.vel);
    }
  }

  update(delta) {
    for (let i = this.primedTNTs.length - 1; i >= 0; i--) {
      const tnt = this.primedTNTs[i];
      if (tnt.dead) {
        this.primedTNTs.splice(i, 1);
      } else {
        tnt.update(delta);
      }
    }
  }
}
