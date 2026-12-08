// Particle System for Block Breaking & TNT Explosions
class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];

    // Reusable geometry for block break particles
    this.particleGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    this.matCache = new Map();
  }

  getMaterial(colorHex) {
    if (!this.matCache.has(colorHex)) {
      this.matCache.set(colorHex, new THREE.MeshBasicMaterial({ color: colorHex }));
    }
    return this.matCache.get(colorHex);
  }

  // Get average representative color for block break particles
  getBlockColor(blockId) {
    const colorMap = {
      1: 0x55aa30, // Grass
      2: 0x866043, // Dirt
      3: 0x7d7d7d, // Stone
      4: 0x6e6e6e, // Cobble
      5: 0x675231, // Wood
      6: 0xa2824e, // Planks
      7: 0x34781e, // Leaves
      8: 0xded7a4, // Sand
      9: 0xe0f2fe, // Glass
      10: 0x9b4436, // Brick
      11: 0x55ffff, // Diamond Ore
      12: 0xfcee4b, // Gold Ore
      13: 0xd8af93, // Iron Ore
      14: 0x242424, // Coal Ore
      15: 0xb92d1e, // TNT
      16: 0xf0c86e, // Glowstone
      17: 0x854d0e, // Bookshelf
      18: 0x78562d, // Crafting Table
      19: 0x286edc, // Water
      20: 0x333333, // Bedrock
    };
    return colorMap[blockId] || 0x866043;
  }

  // Spawn break particles around block position
  spawnBreakParticles(pos, blockId) {
    const baseColor = this.getBlockColor(blockId);
    const count = 18;

    for (let i = 0; i < count; i++) {
      // Slight color variation
      const col = new THREE.Color(baseColor);
      col.offsetHSL(0, (Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.15);

      const mat = new THREE.MeshBasicMaterial({ color: col });
      const mesh = new THREE.Mesh(this.particleGeo, mat);

      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 0.8,
        pos.y + (Math.random() - 0.5) * 0.8,
        pos.z + (Math.random() - 0.5) * 0.8
      );

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 4,
        Math.random() * 4 + 1.5,
        (Math.random() - 0.5) * 4
      );

      const rotSpeed = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );

      this.scene.add(mesh);

      this.particles.push({
        mesh,
        vel,
        rotSpeed,
        life: 0.7 + Math.random() * 0.3,
        maxLife: 1.0,
      });
    }
  }

  // Spawn explosion particles
  spawnExplosion(pos) {
    const count = 60;
    const colors = [0xffffff, 0xfacc15, 0xf97316, 0xef4444, 0x475569];

    for (let i = 0; i < count; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 0.15 + Math.random() * 0.35;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = new THREE.MeshBasicMaterial({ color });
      const mesh = new THREE.Mesh(geo, mat);

      mesh.position.copy(pos);

      // Spherical burst
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 4 + Math.random() * 12;

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.abs(Math.cos(phi)) * speed * 1.2,
        Math.sin(phi) * Math.sin(theta) * speed
      );

      this.scene.add(mesh);

      this.particles.push({
        mesh,
        vel,
        rotSpeed: new THREE.Vector3(Math.random() * 15, Math.random() * 15, Math.random() * 15),
        life: 0.6 + Math.random() * 0.6,
        maxLife: 1.2,
        isExplosion: true,
      });
    }
  }

  update(delta) {
    const gravity = -16;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        if (p.mesh.material.dispose) p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      // Physics
      p.vel.y += gravity * delta;
      p.mesh.position.addScaledVector(p.vel, delta);
      p.mesh.rotation.x += p.rotSpeed.x * delta;
      p.mesh.rotation.y += p.rotSpeed.y * delta;

      // Scale down towards end of life
      const scale = Math.max(0.01, p.life / p.maxLife);
      p.mesh.scale.set(scale, scale, scale);
    }
  }
}

window.ParticleSystem = ParticleSystem;
