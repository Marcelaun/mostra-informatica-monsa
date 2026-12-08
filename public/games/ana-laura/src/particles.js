window.Parkour = window.Parkour || {};

window.Parkour.Particles = class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  }

  burst(pos, color = 0x00e5ff, count = 12, speed = 6) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this.geo, mat);
      mesh.position.copy(pos);

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const v = (0.4 + Math.random() * 0.8) * speed;

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * v,
        Math.abs(Math.cos(phi)) * v * 0.8 + 1.5,
        Math.sin(phi) * Math.sin(theta) * v
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 14 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += 5 * dt;
      p.mesh.rotation.y += 4 * dt;
      const ratio = Math.max(0, p.life / p.maxLife);
      p.mesh.scale.setScalar(ratio);
      p.mesh.material.opacity = ratio;
    }
  }

  clear() {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      p.mesh.material.dispose();
    }
    this.particles.length = 0;
  }
};

