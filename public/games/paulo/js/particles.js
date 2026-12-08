// js/particles.js - 3D Voxel Break & Place Particle Effects
import * as THREE from '../libs/three.module.js';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];

    // Shared geometry for all cube debris particles
    this.cubeGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  }

  // Block color palettes for debris particles
  getBlockColor(blockType) {
    switch (blockType) {
      case 1: // Grass
        return Math.random() > 0.4 ? 0x5ea027 : 0x775237;
      case 2: // Dirt
        return 0x775237;
      case 3: // Stone
        return 0x757575;
      case 4: // Cobblestone
        return 0x666666;
      case 5: // Wood
        return 0x634728;
      case 6: // Leaves
        return 0x357c24;
      case 7: // Planks
        return 0xb2864d;
      case 8: // Brick
        return 0xa13b2c;
      case 9: // Sand
        return 0xddcf94;
      case 10: // Glass
        return 0xd5eef7;
      case 11: // Diamond
        return Math.random() > 0.5 ? 0x00e5ff : 0x757575;
      case 12: // Gold
        return Math.random() > 0.5 ? 0xffd700 : 0x757575;
      case 13: // Coal
        return Math.random() > 0.5 ? 0x222222 : 0x757575;
      case 14: // TNT
        return Math.random() > 0.5 ? 0xd32f2f : 0xffffff;
      case 15: // Glowstone
        return 0xffd54f;
      case 16: // Water
        return 0x2196f3;
      default:
        return 0x888888;
    }
  }

  // Spawn debris explosion when a block is broken
  spawnBreakParticles(bx, by, bz, blockType) {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const color = this.getBlockColor(blockType);
      const mat = new THREE.MeshLambertMaterial({
        color: color,
        transparent: true,
        opacity: 1.0
      });

      const mesh = new THREE.Mesh(this.cubeGeo, mat);
      // Spawn near block center
      mesh.position.set(
        bx + 0.5 + (Math.random() - 0.5) * 0.7,
        by + 0.5 + (Math.random() - 0.5) * 0.7,
        bz + 0.5 + (Math.random() - 0.5) * 0.7
      );

      // Random burst velocity
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 4.5,
        Math.random() * 3.5 + 1.5,
        (Math.random() - 0.5) * 4.5
      );

      const rotSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15
      );

      this.scene.add(mesh);

      this.particles.push({
        mesh,
        velocity,
        rotSpeed,
        life: 0.75, // duration in seconds
        maxLife: 0.75
      });
    }
  }

  // Spawn high-impact explosive fireball, smoke and debris cloud
  spawnExplosionEffect(x, y, z, radius = 4.0) {
    const fireColors = [0xffeb3b, 0xff9800, 0xff5722, 0xd50000, 0xffffff];
    const smokeColors = [0x212121, 0x424242, 0x616161, 0x9e9e9e];

    // 1. Fiery explosion blast
    const fireCount = 36;
    for (let i = 0; i < fireCount; i++) {
      const col = fireColors[Math.floor(Math.random() * fireColors.length)];
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1.0 });
      const size = 0.16 + Math.random() * 0.22;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mesh = new THREE.Mesh(geo, mat);

      mesh.position.set(
        x + (Math.random() - 0.5) * 1.2,
        y + (Math.random() - 0.5) * 1.2,
        z + (Math.random() - 0.5) * 1.2
      );

      // Radial outward blast speed
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2 + 0.6,
        (Math.random() - 0.5) * 2
      ).normalize();
      const speed = 4.0 + Math.random() * 12.0;
      const velocity = dir.multiplyScalar(speed);

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity,
        rotSpeed: new THREE.Vector3(Math.random() * 20, Math.random() * 20, Math.random() * 20),
        life: 0.85 + Math.random() * 0.4,
        maxLife: 1.2
      });
    }

    // 2. Thick billowing smoke clouds
    const smokeCount = 24;
    for (let i = 0; i < smokeCount; i++) {
      const col = smokeColors[Math.floor(Math.random() * smokeColors.length)];
      const mat = new THREE.MeshLambertMaterial({ color: col, transparent: true, opacity: 0.85 });
      const size = 0.25 + Math.random() * 0.35;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mesh = new THREE.Mesh(geo, mat);

      mesh.position.set(
        x + (Math.random() - 0.5) * 1.6,
        y + 0.5 + Math.random() * 1.0,
        z + (Math.random() - 0.5) * 1.6
      );

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 3.0,
        2.5 + Math.random() * 4.5,
        (Math.random() - 0.5) * 3.0
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity,
        rotSpeed: new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5),
        life: 1.4 + Math.random() * 0.6,
        maxLife: 2.0
      });
    }
  }

  // Update particles physics & life cycle
  update(delta) {
    const gravity = -12.0;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        // Never dispose the shared cubeGeo used by spawnBreakParticles!
        if (p.mesh.geometry && p.mesh.geometry !== this.cubeGeo) {
          p.mesh.geometry.dispose();
        }
        if (p.mesh.material) {
          p.mesh.material.dispose();
        }
        this.particles.splice(i, 1);
        continue;
      }

      // Physics
      p.velocity.y += gravity * delta;
      p.mesh.position.x += p.velocity.x * delta;
      p.mesh.position.y += p.velocity.y * delta;
      p.mesh.position.z += p.velocity.z * delta;

      // Rotation
      p.mesh.rotation.x += p.rotSpeed.x * delta;
      p.mesh.rotation.y += p.rotSpeed.y * delta;
      p.mesh.rotation.z += p.rotSpeed.z * delta;

      // Fade & shrink
      const progress = p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, progress));
      p.mesh.material.opacity = progress;
    }
  }
}
