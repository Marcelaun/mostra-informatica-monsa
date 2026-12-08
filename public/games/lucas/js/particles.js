// 3D Particle System with Dynamic Quality Scaling

class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.torchParticles = [];
    this.dustPoints = null;
    this.quality = 'low'; // 'off', 'low', 'high'
    this.initDust();
  }

  initDust() {
    const count = 150; // Optimized default
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;

      speeds[i * 3] = (Math.random() - 0.5) * 0.005;
      speeds[i * 3 + 1] = Math.random() * 0.003 + 0.001;
      speeds[i * 3 + 2] = (Math.random() - 0.5) * 0.005;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.dustSpeeds = speeds;

    const material = new THREE.PointsMaterial({
      size: 0.15,
      color: 0xffd175,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.dustPoints = new THREE.Points(geometry, material);
    this.scene.add(this.dustPoints);
  }

  applyQuality(quality) {
    this.quality = quality;
    if (this.dustPoints) {
      this.dustPoints.visible = quality !== 'off';
    }
  }

  // Create single one-off particle
  spawnParticle(pos, vel, color, size, life, decay = true) {
    if (this.quality === 'off') return;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([pos.x, pos.y, pos.z]), 3));

    const mat = new THREE.PointsMaterial({
      size: size,
      color: color,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const mesh = new THREE.Points(geo, mat);
    this.scene.add(mesh);

    this.particles.push({
      mesh: mesh,
      pos: pos.clone(),
      vel: vel.clone(),
      life: life,
      maxLife: life,
      decay: decay
    });
  }

  addTorchEmitter(position) {
    this.torchParticles.push({
      pos: position.clone(),
      lastSpawn: 0
    });
  }

  // Fiery explosion burst (e.g. Fireball)
  spawnExplosion(pos, count = 30) {
    if (this.quality === 'off') return;
    const finalCount = this.quality === 'low' ? 15 : count;

    for (let i = 0; i < finalCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2 + Math.random() * 5;

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed + 1,
        Math.cos(phi) * speed
      );

      const colors = [0xffffff, 0xffbb33, 0xff5500, 0xcc2200];
      const color = colors[Math.floor(Math.random() * colors.length)];

      this.spawnParticle(pos, vel, color, 0.35 + Math.random() * 0.4, 0.35 + Math.random() * 0.3);
    }
  }

  // Ice crystal burst (Ice Shard)
  spawnIceExplosion(pos, count = 25) {
    if (this.quality === 'off') return;
    const finalCount = this.quality === 'low' ? 12 : count;

    for (let i = 0; i < finalCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2 + Math.random() * 4.5;

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed + 0.8,
        Math.cos(phi) * speed
      );

      const colors = [0xffffff, 0xa0e8ff, 0x38bdf8, 0x0284c7];
      const color = colors[Math.floor(Math.random() * colors.length)];

      this.spawnParticle(pos, vel, color, 0.3 + Math.random() * 0.35, 0.3 + Math.random() * 0.25);
    }
  }

  // Electric spark burst (Lightning)
  spawnLightningSparks(pos, count = 20) {
    if (this.quality === 'off') return;
    const finalCount = this.quality === 'low' ? 10 : count;

    for (let i = 0; i < finalCount; i++) {
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 5
      );
      const colors = [0xffffff, 0xfde047, 0xfacc15, 0x38bdf8];
      const color = colors[Math.floor(Math.random() * colors.length)];
      this.spawnParticle(pos, vel, color, 0.25, 0.25);
    }
  }

  // Combat impact spark / blood burst
  spawnHitSparks(pos, isMonster = true) {
    if (this.quality === 'off') return;
    const count = this.quality === 'low' ? 8 : 16;

    for (let i = 0; i < count; i++) {
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        Math.random() * 2.5 + 1,
        (Math.random() - 0.5) * 3
      );
      const color = isMonster ? 0xff2222 : 0xffdd44;
      this.spawnParticle(pos, vel, color, 0.22, 0.3);
    }
  }

  // Heal / Mana spiral aura
  spawnAura(pos, color = 0x2ed573) {
    if (this.quality === 'off') return;
    const count = this.quality === 'low' ? 10 : 20;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const r = 0.8;
      const p = pos.clone().add(new THREE.Vector3(Math.cos(angle) * r, (i / count) * 1.5, Math.sin(angle) * r));
      const vel = new THREE.Vector3(0, 1.2, 0);
      this.spawnParticle(p, vel, color, 0.25, 0.5);
    }
  }

  update(delta) {
    // 1. Update dust
    if (this.dustPoints && this.dustPoints.visible) {
      const posAttr = this.dustPoints.geometry.attributes.position;
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i) + this.dustSpeeds[i * 3 + 1];
        if (y > 6) y = 0.5;
        posAttr.setY(i, y);

        let x = posAttr.getX(i) + this.dustSpeeds[i * 3];
        let z = posAttr.getZ(i) + this.dustSpeeds[i * 3 + 2];
        posAttr.setX(i, x);
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;
    }

    // 2. Torch particles only if quality != 'off'
    if (this.quality !== 'off') {
      const now = performance.now();
      const interval = this.quality === 'low' ? 180 : 90;

      for (let t = 0; t < this.torchParticles.length; t++) {
        const torch = this.torchParticles[t];
        if (now - torch.lastSpawn > interval) {
          torch.lastSpawn = now;
          const vel = new THREE.Vector3(
            (Math.random() - 0.5) * 0.3,
            Math.random() * 0.7 + 0.5,
            (Math.random() - 0.5) * 0.3
          );
          const col = Math.random() > 0.3 ? 0xff6600 : 0xffcc00;
          this.spawnParticle(torch.pos, vel, col, 0.2, 0.4);
        }
      }
    }

    // 3. Update dynamic particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }

      p.pos.addScaledVector(p.vel, delta);
      p.vel.y -= 3.5 * delta;

      const posAttr = p.mesh.geometry.attributes.position;
      posAttr.setXYZ(0, p.pos.x, p.pos.y, p.pos.z);
      posAttr.needsUpdate = true;

      if (p.decay) {
        p.mesh.material.opacity = (p.life / p.maxLife) * 0.9;
      }
    }
  }
}
