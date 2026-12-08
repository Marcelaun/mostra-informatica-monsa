import * as THREE from "../libs/three.module.js";
import { createBallTexture } from "./textures.js";
import { soundEngine } from "./audio.js";

export class SoccerBall {
  constructor(scene, stadium) {
    this.scene = scene;
    this.stadium = stadium;
    this.radius = 0.22;

    // Physics state
    this.position = new THREE.Vector3(0, this.radius, 11);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.spin = new THREE.Vector3(0, 0, 0);
    this.isKicked = false;
    this.isInAir = false;
    this.hasHitPost = false;
    this.hasHitNet = false;
    this.isGoal = false;
    this.isSaved = false;

    // Constants
    this.gravity = -9.81;
    this.airDrag = 0.994;
    this.magnusCoeff = 0.045;
    this.restitution = 0.62;
    this.groundFriction = 0.92;

    // Trail
    this.trailPoints = [];
    this.maxTrailPoints = 35;
    this.currentSkin = "classic";

    this.createMesh();
    this.createKickRing();
    this.createTrail();
    this.createAimGuide();
  }

  createMesh() {
    const ballTex = createBallTexture(this.currentSkin);
    const ballGeo = new THREE.SphereGeometry(this.radius, 32, 32);
    this.ballMat = new THREE.MeshStandardMaterial({
      map: ballTex,
      roughness: 0.28,
      metalness: 0.15
    });

    this.mesh = new THREE.Mesh(ballGeo, this.ballMat);
    this.mesh.position.copy(this.position);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.scene.add(this.mesh);
  }

  setSkin(skinName) {
    this.currentSkin = skinName;
    if (this.ballMat) {
      if (this.ballMat.map) this.ballMat.map.dispose();
      this.ballMat.map = createBallTexture(skinName);
      if (skinName === "gold") {
        this.ballMat.metalness = 0.85;
        this.ballMat.roughness = 0.2;
      } else {
        this.ballMat.metalness = 0.15;
        this.ballMat.roughness = 0.28;
      }
      this.ballMat.needsUpdate = true;
    }
  }

  createAimGuide() {
    this.aimPointsCount = 28;
    const aimGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.aimPointsCount * 3);
    aimGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const aimMat = new THREE.LineDashedMaterial({
      color: 0x00e5ff,
      linewidth: 3,
      scale: 1,
      dashSize: 0.35,
      gapSize: 0.2,
      transparent: true,
      opacity: 0.85
    });

    this.aimLine = new THREE.Line(aimGeo, aimMat);
    this.aimLine.computeLineDistances();
    this.aimLine.visible = false;
    this.scene.add(this.aimLine);
  }

  updateAimTrajectory(vx, vy, vz, spinY = 0, spinX = 0) {
    if (!this.aimLine || this.isKicked) return;
    this.aimLine.visible = true;

    const posAttr = this.aimLine.geometry.attributes.position;
    const simPos = this.position.clone();
    const simVel = new THREE.Vector3(vx, vy, vz);
    const simDt = 0.024; // 24ms per step

    for (let i = 0; i < this.aimPointsCount; i++) {
      posAttr.setXYZ(i, simPos.x, simPos.y, simPos.z);

      // Simulate step
      const magnusY = spinY * -simVel.z * this.magnusCoeff;
      const magnusX = spinX * -simVel.z * this.magnusCoeff;

      simVel.x += magnusY * simDt;
      simVel.y += (this.gravity + magnusX) * simDt;
      simVel.z *= Math.pow(this.airDrag, simDt * 60);

      simPos.addScaledVector(simVel, simDt);
      if (simPos.y < this.radius) simPos.y = this.radius;
    }

    posAttr.needsUpdate = true;
    this.aimLine.computeLineDistances();
  }

  hideAimTrajectory() {
    if (this.aimLine) {
      this.aimLine.visible = false;
    }
  }

  createKickRing() {
    const ringGeo = new THREE.RingGeometry(0.32, 0.45, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00ff88,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75
    });
    this.kickRing = new THREE.Mesh(ringGeo, ringMat);
    this.kickRing.rotation.x = -Math.PI / 2;
    this.kickRing.position.set(0, 0.03, 11);
    this.scene.add(this.kickRing);
  }

  createTrail() {
    const trailGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxTrailPoints * 3);
    trailGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const trailMat = new THREE.LineBasicMaterial({
      color: 0x00ff88,
      transparent: true,
      opacity: 0.8,
      linewidth: 3
    });

    this.trailLine = new THREE.Line(trailGeo, trailMat);
    this.scene.add(this.trailLine);
  }

  reset(startZ = 11, startX = 0) {
    this.position.set(startX, this.radius, startZ);
    this.velocity.set(0, 0, 0);
    this.spin.set(0, 0, 0);
    this.isKicked = false;
    this.isInAir = false;
    this.hasHitPost = false;
    this.hasHitNet = false;
    this.isGoal = false;
    this.isSaved = false;

    this.mesh.position.copy(this.position);
    this.mesh.rotation.set(0, 0, 0);

    if (this.kickRing) {
      this.kickRing.visible = true;
      this.kickRing.position.set(startX, 0.03, startZ);
    }

    this.trailPoints = [];
    this.updateTrail();
    this.hideAimTrajectory();
  }

  kick(vx, vy, vz, spinY = 0, spinX = 0) {
    if (this.isKicked) return;
    this.velocity.set(vx, vy, vz);
    this.spin.set(spinX, spinY, 0);
    this.isKicked = true;
    this.isInAir = true;

    if (this.kickRing) {
      this.kickRing.visible = false;
    }
    this.hideAimTrajectory();

    soundEngine.playKick();
  }

  update(delta) {
    // Pulse kick ring when waiting for shot
    if (!this.isKicked && this.kickRing) {
      const pulse = 1.0 + Math.sin(performance.now() * 0.006) * 0.12;
      this.kickRing.scale.set(pulse, pulse, 1);
      return;
    }

    const steps = 4;
    const dt = delta / steps;

    for (let s = 0; s < steps; s++) {
      this.stepPhysics(dt);
      this.checkCollisions();
    }

    this.mesh.position.copy(this.position);

    if (this.velocity.lengthSq() > 0.01) {
      const rotAxis = new THREE.Vector3(-this.velocity.z, 0, this.velocity.x).normalize();
      const rotAngle = (this.velocity.length() * delta) / this.radius;
      this.mesh.rotateOnWorldAxis(rotAxis, rotAngle);

      if (Math.abs(this.spin.y) > 0.1) {
        this.mesh.rotateY(this.spin.y * delta * 2.5);
      }
    }

    if (this.isInAir) {
      this.trailPoints.unshift(this.position.clone());
      if (this.trailPoints.length > this.maxTrailPoints) {
        this.trailPoints.pop();
      }
      this.updateTrail();
    }
  }

  stepPhysics(dt) {
    if (this.hasHitNet) {
      this.velocity.x *= 0.85;
      this.velocity.z *= 0.82;
      this.velocity.y += this.gravity * 0.7 * dt;
      this.velocity.y *= 0.9;
      this.position.addScaledVector(this.velocity, dt);

      if (this.position.y <= this.radius) {
        this.position.y = this.radius;
        this.velocity.set(0, 0, 0);
      }
      return;
    }

    const magnusAccX = this.spin.y * -this.velocity.z * this.magnusCoeff;
    const magnusAccY = this.spin.x * -this.velocity.z * this.magnusCoeff;

    this.velocity.x += magnusAccX * dt;
    this.velocity.y += (this.gravity + magnusAccY) * dt;

    this.velocity.x *= Math.pow(this.airDrag, dt * 60);
    this.velocity.y *= Math.pow(this.airDrag, dt * 60);
    this.velocity.z *= Math.pow(this.airDrag, dt * 60);

    this.position.addScaledVector(this.velocity, dt);

    if (this.position.y <= this.radius) {
      this.position.y = this.radius;
      if (this.velocity.y < -0.8) {
        this.velocity.y = -this.velocity.y * this.restitution;
        this.velocity.x *= 0.85;
        this.velocity.z *= 0.85;
      } else {
        this.velocity.y = 0;
        this.isInAir = false;
        this.velocity.x *= this.groundFriction;
        this.velocity.z *= this.groundFriction;
      }
    }
  }

  checkCollisions() {
    const hw = this.stadium.goalWidth / 2;
    const gh = this.stadium.goalHeight;
    const pr = this.stadium.postRadius;
    const br = this.radius;
    const totalR = pr + br;

    if (Math.abs(this.position.z) < 0.4 && !this.hasHitPost) {
      if (this.position.y <= gh + 0.1) {
        const distLeft = Math.hypot(this.position.x - (-hw), this.position.z);
        if (distLeft < totalR) {
          this.deflectPost(new THREE.Vector3(this.position.x - (-hw), 0, this.position.z).normalize());
          return;
        }

        const distRight = Math.hypot(this.position.x - hw, this.position.z);
        if (distRight < totalR) {
          this.deflectPost(new THREE.Vector3(this.position.x - hw, 0, this.position.z).normalize());
          return;
        }
      }

      if (this.position.x >= -hw - 0.1 && this.position.x <= hw + 0.1) {
        const distCrossbar = Math.hypot(this.position.y - gh, this.position.z);
        if (distCrossbar < totalR) {
          this.deflectPost(new THREE.Vector3(0, this.position.y - gh, this.position.z).normalize());
          return;
        }
      }
    }

    if (this.position.z <= 0 && this.position.z > -this.stadium.goalDepth) {
      if (Math.abs(this.position.x) < hw - 0.05 && this.position.y < gh - 0.05 && this.position.y > 0) {
        if (!this.isGoal) {
          this.isGoal = true;
          soundEngine.playNetHit();
          soundEngine.playGoalCheer();
          soundEngine.playWhistle();
        }
      }
    }

    if (this.position.z <= -this.stadium.goalDepth + 0.1 && !this.hasHitNet) {
      if (Math.abs(this.position.x) < hw && this.position.y < gh) {
        this.hasHitNet = true;
        this.position.z = -this.stadium.goalDepth + 0.1;
        this.velocity.z = Math.abs(this.velocity.z) * 0.15;
        soundEngine.playNetHit();
      }
    }
  }

  deflectPost(normal) {
    this.hasHitPost = true;
    soundEngine.playPostHit();
    const dot = this.velocity.dot(normal);
    this.velocity.sub(normal.clone().multiplyScalar(2 * dot));
    this.velocity.multiplyScalar(0.72);
    this.spin.multiplyScalar(0.3);
  }

  deflectKeeper(contactPoint, keeperVelocity) {
    this.isSaved = true;
    soundEngine.playGloveDeflect();
    soundEngine.playCrowdGroan();

    const deflectDir = this.position.clone().sub(contactPoint).normalize();
    deflectDir.z = Math.max(0.4, deflectDir.z);
    this.velocity.copy(deflectDir.multiplyScalar(12 + Math.random() * 5));
    this.velocity.y += 3;
    this.spin.set((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 5, 0);
  }

  updateTrail() {
    const positions = this.trailLine.geometry.attributes.position.array;
    for (let i = 0; i < this.maxTrailPoints; i++) {
      if (i < this.trailPoints.length) {
        const pt = this.trailPoints[i];
        positions[i * 3] = pt.x;
        positions[i * 3 + 1] = pt.y;
        positions[i * 3 + 2] = pt.z;
      } else if (this.trailPoints.length > 0) {
        const last = this.trailPoints[this.trailPoints.length - 1];
        positions[i * 3] = last.x;
        positions[i * 3 + 1] = last.y;
        positions[i * 3 + 2] = last.z;
      }
    }
    this.trailLine.geometry.attributes.position.needsUpdate = true;
  }
}
