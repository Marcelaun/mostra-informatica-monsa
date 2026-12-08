import * as THREE from "../libs/three.module.js";
import { createTargetTexture } from "./textures.js";
import { soundEngine } from "./audio.js";

export class GoalTargets {
  constructor(scene, stadium) {
    this.scene = scene;
    this.stadium = stadium;
    this.targets = [];
    this.particles = [];

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.init();
  }

  init() {
    const hw = this.stadium.goalWidth / 2;
    const gh = this.stadium.goalHeight;

    // 1. Left top corner ("Gaveta Esquerda" - 500 pts)
    this.createTarget(-hw + 0.65, gh - 0.55, -0.15, 0.42, "500", 500);

    // 2. Right top corner ("Gaveta Direita" - 500 pts)
    this.createTarget(hw - 0.65, gh - 0.55, -0.15, 0.42, "500", 500);

    // 3. Center Crossbar ("Golaço Centro" - 1000 pts)
    this.createTarget(0, gh - 0.45, -0.15, 0.38, "1000", 1000);

    // 4. Bottom left corner ("Rasteira Esquerda" - 300 pts)
    this.createTarget(-hw + 0.65, 0.55, -0.15, 0.40, "300", 300);

    // 5. Bottom right corner ("Rasteira Direita" - 300 pts)
    this.createTarget(hw - 0.65, 0.55, -0.15, 0.40, "300", 300);
  }

  createTarget(x, y, z, radius, label = "500", points = 500) {
    const tex = createTargetTexture(label);
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    this.group.add(mesh);

    this.targets.push({
      mesh: mesh,
      active: true,
      center: new THREE.Vector3(x, y, z),
      radius: radius,
      points: points,
      label: label,
      respawnTimer: 0
    });
  }

  reset() {
    this.targets.forEach(t => {
      t.active = true;
      t.mesh.visible = true;
      t.mesh.scale.set(1, 1, 1);
    });
  }

  checkCollision(ball) {
    if (!ball.isKicked) return 0;

    let points = 0;
    this.targets.forEach(t => {
      if (!t.active) return;

      const dist = ball.position.distanceTo(t.center);
      if (dist < t.radius + ball.radius) {
        // Target struck!
        t.active = false;
        t.mesh.visible = false;
        t.respawnTimer = 2.8;
        points += t.points;
        soundEngine.playTargetHit();
        this.spawnExplosion(t.center);
      }
    });

    return points;
  }

  spawnExplosion(pos) {
    const count = 35;
    const colors = [0xffd700, 0x00ff88, 0x00e5ff, 0xffffff];

    for (let i = 0; i < count; i++) {
      const geo = new THREE.SphereGeometry(0.04, 8, 8);
      const mat = new THREE.MeshBasicMaterial({
        color: colors[Math.floor(Math.random() * colors.length)]
      });
      const p = new THREE.Mesh(geo, mat);
      p.position.copy(pos);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.2) * 5,
        (Math.random() - 0.5) * 6
      );

      this.scene.add(p);
      this.particles.push({ mesh: p, velocity: vel, life: 1.0 });
    }
  }

  update(delta, ball, allowRespawn = false) {
    // Subtle pulsating scale & spin of targets
    const time = performance.now() * 0.002;
    this.targets.forEach((t, i) => {
      if (t.active) {
        t.mesh.rotation.z = Math.sin(time + i) * 0.15;
        const scale = 1.0 + Math.sin(time * 3 + i) * 0.04;
        t.mesh.scale.set(scale, scale, 1);
      } else if (allowRespawn) {
        t.respawnTimer -= delta;
        if (t.respawnTimer <= 0) {
          t.active = true;
          t.mesh.visible = true;
          t.mesh.scale.set(1, 1, 1);
        }
      }
    });

    // Update particle spark explosion
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta * 1.6;
      p.velocity.y -= 9.8 * delta;
      p.mesh.position.addScaledVector(p.velocity, delta);

      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
      } else {
        p.mesh.scale.setScalar(p.life);
      }
    }

    return this.checkCollision(ball);
  }
}
