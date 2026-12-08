/**
 * Particle Effects System for 3D Horse Game
 * High-performance pooled particle system for dust puffs, collection bursts & ambient air
 */

class ParticleSystem {
  constructor(scene) {
    this.scene = scene;

    // --- Dust Puffs Pool ---
    this.maxDust = 120;
    this.dustParticles = [];
    const dustGeo = new THREE.DodecahedronGeometry(0.18, 0);
    const dustMat = new THREE.MeshLambertMaterial({
      color: 0xc8b598,
      transparent: true,
      opacity: 0.7,
      flatShading: true
    });

    for (let i = 0; i < this.maxDust; i++) {
      const mesh = new THREE.Mesh(dustGeo, dustMat.clone());
      mesh.visible = false;
      this.scene.add(mesh);
      this.dustParticles.push({
        mesh: mesh,
        active: false,
        life: 0,
        maxLife: 0.6,
        velocity: new THREE.Vector3(),
        initialScale: 1
      });
    }

    // --- Sparkle Starburst Pool (Carrot / Apple pickups) ---
    this.maxSparkles = 80;
    this.sparkles = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.12, 0);
    for (let i = 0; i < this.maxSparkles; i++) {
      const sparkMat = new THREE.MeshBasicMaterial({
        color: 0xffe066,
        transparent: true,
        opacity: 1
      });
      const mesh = new THREE.Mesh(sparkGeo, sparkMat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.sparkles.push({
        mesh: mesh,
        active: false,
        life: 0,
        maxLife: 0.8,
        velocity: new THREE.Vector3()
      });
    }

    // --- Ambient Flying Pollen / Sunbeam Motes ---
    this.ambientCount = 150;
    const ambientGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.ambientCount * 3);
    for (let i = 0; i < this.ambientCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 80;
      positions[i + 1] = 0.5 + Math.random() * 8;
      positions[i + 2] = (Math.random() - 0.5) * 80;
    }
    ambientGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const ambientMat = new THREE.PointsMaterial({
      color: 0xfff3c4,
      size: 0.25,
      transparent: true,
      opacity: 0.65
    });
    this.ambientPoints = new THREE.Points(ambientGeo, ambientMat);
    this.scene.add(this.ambientPoints);
  }

  // Spawn a dust puff at a hoof ground contact position
  spawnDust(position, speedRatio = 1.0) {
    const particle = this.dustParticles.find(p => !p.active);
    if (!particle) return;

    particle.active = true;
    particle.mesh.visible = true;
    particle.life = 0;
    particle.maxLife = 0.45 + Math.random() * 0.25;

    const scale = (0.7 + Math.random() * 0.6) * Math.min(speedRatio, 1.8);
    particle.initialScale = scale;
    particle.mesh.scale.set(scale, scale, scale);

    // Position with small random jitter
    particle.mesh.position.set(
      position.x + (Math.random() - 0.5) * 0.2,
      position.y + 0.1,
      position.z + (Math.random() - 0.5) * 0.2
    );

    // Upward and slight outward drift
    particle.velocity.set(
      (Math.random() - 0.5) * 0.8,
      0.8 + Math.random() * 1.2,
      (Math.random() - 0.5) * 0.8
    );
  }

  // Spawn sparkle burst when collecting carrot/apple
  spawnSparkleBurst(position, hexColor = 0xffd700, count = 25) {
    let spawned = 0;
    for (let i = 0; i < this.sparkles.length && spawned < count; i++) {
      const p = this.sparkles[i];
      if (!p.active) {
        p.active = true;
        p.mesh.visible = true;
        p.mesh.material.color.setHex(hexColor);
        p.life = 0;
        p.maxLife = 0.5 + Math.random() * 0.4;
        p.mesh.position.copy(position);

        // Spherical velocity
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const speed = 2.5 + Math.random() * 4.0;
        p.velocity.set(
          speed * Math.sin(phi) * Math.cos(theta),
          speed * Math.sin(phi) * Math.sin(theta) + 1.5,
          speed * Math.cos(phi)
        );
        spawned++;
      }
    }
  }

  update(dt, playerPosition) {
    // 1. Update Dust Particles
    for (let i = 0; i < this.dustParticles.length; i++) {
      const p = this.dustParticles[i];
      if (p.active) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }

        const progress = p.life / p.maxLife;
        // Expand then fade
        const currentScale = p.initialScale * (1 + progress * 1.5);
        p.mesh.scale.set(currentScale, currentScale, currentScale);
        p.mesh.material.opacity = (1 - progress) * 0.7;

        p.mesh.position.x += p.velocity.x * dt;
        p.mesh.position.y += p.velocity.y * dt;
        p.mesh.position.z += p.velocity.z * dt;
        p.velocity.y -= 0.8 * dt; // slight gravity
      }
    }

    // 2. Update Sparkles
    for (let i = 0; i < this.sparkles.length; i++) {
      const p = this.sparkles[i];
      if (p.active) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }

        const progress = p.life / p.maxLife;
        p.mesh.material.opacity = 1 - progress;
        p.mesh.rotation.x += dt * 5;
        p.mesh.rotation.y += dt * 5;

        p.mesh.position.x += p.velocity.x * dt;
        p.mesh.position.y += p.velocity.y * dt;
        p.mesh.position.z += p.velocity.z * dt;
        p.velocity.y -= 3.5 * dt; // gravity
      }
    }

    // 3. Keep Ambient Motes centered around the player
    if (playerPosition && this.ambientPoints) {
      this.ambientPoints.position.x = playerPosition.x;
      this.ambientPoints.position.z = playerPosition.z;
    }
  }
}

window.ParticleSystem = ParticleSystem;

