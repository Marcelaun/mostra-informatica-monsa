import * as THREE from "../libs/three.module.js";
import { soundEngine } from "./audio.js";

export class DefensiveWall {
  constructor(scene) {
    this.scene = scene;
    this.defenders = [];
    this.active = false;
    this.isJumping = false;
    this.jumpTimer = 0;
    this.baseZ = 7.5;

    this.group = new THREE.Group();
    this.scene.add(this.group);
  }

  buildWall(ballX = 0) {
    // Clear old defenders
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.defenders = [];

    // Materials
    const jerseyMat = new THREE.MeshStandardMaterial({
      color: 0x304ffe, // Vibrant blue defenders
      roughness: 0.5
    });

    const shortsMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.7
    });

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf5cda7,
      roughness: 0.7
    });

    // 4 defenders grouped together offset towards ball angle
    const wallCenterX = ballX * 0.45;
    const defenderCount = 4;
    const spacing = 0.65;
    const startX = wallCenterX - ((defenderCount - 1) * spacing) / 2;

    for (let i = 0; i < defenderCount; i++) {
      const defGroup = new THREE.Group();
      const x = startX + i * spacing;
      defGroup.position.set(x, 0, this.baseZ);

      // Torso
      const torsoGeo = new THREE.BoxGeometry(0.55, 0.75, 0.3);
      const torso = new THREE.Mesh(torsoGeo, jerseyMat);
      torso.position.y = 1.35;
      torso.castShadow = true;
      defGroup.add(torso);

      // Head
      const headGeo = new THREE.SphereGeometry(0.18, 16, 16);
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.9;
      head.castShadow = true;
      defGroup.add(head);

      // Shorts
      const hipsGeo = new THREE.BoxGeometry(0.52, 0.35, 0.28);
      const hips = new THREE.Mesh(hipsGeo, shortsMat);
      hips.position.y = 0.85;
      defGroup.add(hips);

      // Legs
      const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.7, 10);
      const leftLeg = new THREE.Mesh(legGeo, skinMat);
      leftLeg.position.set(-0.16, 0.45, 0);
      defGroup.add(leftLeg);

      const rightLeg = new THREE.Mesh(legGeo, skinMat);
      rightLeg.position.set(0.16, 0.45, 0);
      defGroup.add(rightLeg);

      // Arms covering face/chest (classic free-kick wall posture)
      const armGeo = new THREE.BoxGeometry(0.48, 0.14, 0.14);
      const arm = new THREE.Mesh(armGeo, jerseyMat);
      arm.position.set(0, 1.25, 0.2);
      defGroup.add(arm);

      this.group.add(defGroup);
      this.defenders.push({
        group: defGroup,
        baseY: 0,
        jumpOffset: Math.random() * 0.05
      });
    }

    this.active = true;
    this.isJumping = false;
    this.jumpTimer = 0;
  }

  hide() {
    this.active = false;
    this.group.visible = false;
  }

  show() {
    this.active = true;
    this.group.visible = true;
  }

  onBallKicked() {
    if (!this.active) return;
    this.isJumping = true;
    this.jumpTimer = 0;
  }

  reset() {
    this.isJumping = false;
    this.jumpTimer = 0;
    this.defenders.forEach(d => {
      d.group.position.y = 0;
    });
  }

  update(delta, ball) {
    if (!this.active) return;

    if (this.isJumping) {
      this.jumpTimer += delta * 4.5;
      // Parabolic jump arc up to 0.75m
      const jumpHeight = Math.max(0, Math.sin(this.jumpTimer) * 0.75);
      this.defenders.forEach(d => {
        d.group.position.y = jumpHeight;
      });

      if (this.jumpTimer > Math.PI) {
        this.isJumping = false;
        this.defenders.forEach(d => {
          d.group.position.y = 0;
        });
      }
    }

    // Check collision with ball
    this.checkCollision(ball);
  }

  checkCollision(ball) {
    if (!this.active || !ball.isKicked || ball.isSaved || ball.isGoal) return;

    // Check if ball is near wall Z
    if (Math.abs(ball.position.z - this.baseZ) < 0.35) {
      for (const d of this.defenders) {
        const dx = Math.abs(ball.position.x - d.group.position.x);
        const dy = ball.position.y - (d.group.position.y + 1.2);

        if (dx < 0.35 && Math.abs(dy) < 0.95) {
          // Ball hit defender!
          ball.velocity.z = Math.abs(ball.velocity.z) * 0.4; // Rebound forward
          ball.velocity.x += (Math.random() - 0.5) * 8;
          ball.velocity.y = Math.max(2, ball.velocity.y * 0.5);
          ball.spin.multiplyScalar(0.2);

          soundEngine.playGloveDeflect();
          soundEngine.playCrowdGroan();
          ball.isSaved = true;
          break;
        }
      }
    }
  }
}
