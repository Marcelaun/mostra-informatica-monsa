import * as THREE from 'three';

export class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];
    this.geometry = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  }

  // Cria explosão de detritos voxel ao quebrar bloco
  spawnBlockBreak(position, color = 0x888888, count = 16) {
    const material = new THREE.MeshLambertMaterial({ color });

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.geometry, material);
      mesh.position.set(
        position.x + (Math.random() - 0.5) * 0.8,
        position.y + (Math.random() - 0.5) * 0.8,
        position.z + (Math.random() - 0.5) * 0.8
      );

      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 5,
        Math.random() * 4 + 2,
        (Math.random() - 0.5) * 5
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0
      });
    }
  }

  update(delta) {
    const gravity = -18;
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

      p.velocity.y += gravity * delta;
      p.mesh.position.addScaledVector(p.velocity, delta);
      p.mesh.rotation.x += delta * 5;
      p.mesh.rotation.y += delta * 7;

      // Escala diminuindo com o tempo
      const scale = Math.max(0, p.life / p.maxLife);
      p.mesh.scale.set(scale, scale, scale);
    }
  }
}
