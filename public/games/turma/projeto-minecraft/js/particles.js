/**
 * Sistema de Partículas para Minecraft Three.js
 * Detritos de blocos quebrados e fumaça/faíscas de explosões
 */

class ParticleSystem {
  constructor(scene) {
    this.scene = scene;
    this.particles = [];

    // Geometria reutilizada para detritos (cubinho 0.12 x 0.12 x 0.12)
    this.cubeGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
  }

  // Gera detritos ao minerar/quebrar bloco
  createBlockDebris(x, y, z, color = 0x888888, count = 14) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1.0
      });

      const mesh = new THREE.Mesh(this.cubeGeo, mat);
      // Posição inicial levemente espalhada no centro do bloco
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.8,
        y + (Math.random() - 0.5) * 0.8,
        z + (Math.random() - 0.5) * 0.8
      );

      // Velocidade 3D
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 4.0,
        Math.random() * 3.5 + 1.5,
        (Math.random() - 0.5) * 4.0
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.8,
        maxLife: 0.8,
        rotSpeed: new THREE.Vector3(
          Math.random() * 10,
          Math.random() * 10,
          Math.random() * 10
        )
      });
    }
  }

  // Efeito de explosão da TNT (faíscas e nuvens de choque)
  createExplosion(x, y, z, count = 50) {
    for (let i = 0; i < count; i++) {
      const isFire = Math.random() < 0.4;
      const color = isFire ? (Math.random() < 0.5 ? 0xff4400 : 0xffcc00) : 0xdddddd;
      const size = 0.18 + Math.random() * 0.22;
      const geo = new THREE.BoxGeometry(size, size, size);

      const mat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.95
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);

      // Velocidade esférica de dispersão
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 4.0 + Math.random() * 8.0;

      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * speed,
        Math.sin(phi) * Math.sin(theta) * speed,
        Math.cos(phi) * speed
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 1.0 + Math.random() * 0.4,
        maxLife: 1.4,
        rotSpeed: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8)
      });
    }
  }

  // Partículas de Golpe Crítico (estrelas afiadas / faíscas douradas e ciano)
  createCritParticles(x, y, z, count = 18) {
    for (let i = 0; i < count; i++) {
      const isGold = Math.random() < 0.6;
      const color = isGold ? 0xffdd33 : 0x4dedf4;
      const size = 0.14 + Math.random() * 0.12;
      const geo = new THREE.BoxGeometry(size, size, size);

      const mat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1.0
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.4,
        y + (Math.random() - 0.5) * 0.4,
        z + (Math.random() - 0.5) * 0.4
      );

      const theta = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 3.5;
      const vel = new THREE.Vector3(
        Math.cos(theta) * speed,
        Math.random() * 3.0 + 1.0,
        Math.sin(theta) * speed
      );

      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.65 + Math.random() * 0.25,
        maxLife: 0.9,
        rotSpeed: new THREE.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12)
      });
    }
  }

  // Faíscas de impacto padrão ao golpear mob
  createHitSparkParticles(x, y, z, count = 8) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xeeeeee,
        transparent: true,
        opacity: 0.9
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat);
      mesh.position.set(x, y, z);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        Math.random() * 2 + 1,
        (Math.random() - 0.5) * 3
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.4,
        maxLife: 0.4,
        rotSpeed: new THREE.Vector3(5, 5, 5)
      });
    }
  }

  update(delta) {
    const gravity = -18.0;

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

      // Física simples
      p.vel.y += gravity * delta;
      p.mesh.position.addScaledVector(p.vel, delta);

      // Rotação
      p.mesh.rotation.x += p.rotSpeed.x * delta;
      p.mesh.rotation.y += p.rotSpeed.y * delta;
      p.mesh.rotation.z += p.rotSpeed.z * delta;

      // Desvanecimento (fade out)
      p.mesh.material.opacity = p.life / p.maxLife;
    }
  }
}

window.ParticleSystem = ParticleSystem;
