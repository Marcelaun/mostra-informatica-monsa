import * as THREE from "../libs/three.module.js";

export class Goalkeeper {
  constructor(scene, stadium) {
    this.scene = scene;
    this.stadium = stadium;

    this.position = new THREE.Vector3(0, 0, 0.4);
    this.velocity = new THREE.Vector3(0, 0, 0);

    // State
    this.state = "idle"; // "idle", "diving", "recovering"
    this.idleTimer = 0;
    this.reactionDelay = 0.16; // Reaction latency in seconds
    this.reactionTimer = 0;
    this.diveTarget = new THREE.Vector3();
    this.diveSpeed = 7.5;
    this.diveDuration = 0;

    // Difficulty (1.0 = normal, increases with streak)
    this.skillLevel = 0.75;

    this.createModel();
  }

  createModel() {
    this.group = new THREE.Group();
    this.group.position.copy(this.position);

    // Materials
    const jerseyMat = new THREE.MeshStandardMaterial({
      color: 0xff3860, // Vibrant neon magenta/red keeper jersey
      roughness: 0.5,
      metalness: 0.1
    });

    const shortsMat = new THREE.MeshStandardMaterial({
      color: 0x11161d,
      roughness: 0.6
    });

    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf5cda7,
      roughness: 0.7
    });

    const gloveMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff, // Neon cyan gloves
      roughness: 0.3,
      metalness: 0.2,
      emissive: 0x005577,
      emissiveIntensity: 0.3
    });

    // 1. Torso
    const torsoGeo = new THREE.BoxGeometry(0.7, 0.8, 0.35);
    this.torso = new THREE.Mesh(torsoGeo, jerseyMat);
    this.torso.position.y = 1.35;
    this.torso.castShadow = true;
    this.group.add(this.torso);

    // Number 1 on back
    const numberGeo = new THREE.PlaneGeometry(0.2, 0.35);
    const numberMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const numberMesh = new THREE.Mesh(numberGeo, numberMat);
    numberMesh.position.set(0, 1.35, -0.18);
    numberMesh.rotation.y = Math.PI;
    this.group.add(numberMesh);

    // 2. Head
    const headGeo = new THREE.SphereGeometry(0.22, 16, 16);
    this.head = new THREE.Mesh(headGeo, skinMat);
    this.head.position.y = 1.95;
    this.head.castShadow = true;
    this.group.add(this.head);

    // Hair / Cap
    const capGeo = new THREE.SphereGeometry(0.23, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 1.97;
    this.group.add(cap);

    // 3. Hips & Shorts
    const hipsGeo = new THREE.BoxGeometry(0.65, 0.35, 0.33);
    this.hips = new THREE.Mesh(hipsGeo, shortsMat);
    this.hips.position.y = 0.85;
    this.hips.castShadow = true;
    this.group.add(this.hips);

    // 4. Legs
    const legGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.7, 12);
    
    this.leftLeg = new THREE.Mesh(legGeo, skinMat);
    this.leftLeg.position.set(-0.2, 0.45, 0);
    this.leftLeg.castShadow = true;
    this.group.add(this.leftLeg);

    this.rightLeg = new THREE.Mesh(legGeo, skinMat);
    this.rightLeg.position.set(0.2, 0.45, 0);
    this.rightLeg.castShadow = true;
    this.group.add(this.rightLeg);

    // Boots
    const bootGeo = new THREE.BoxGeometry(0.14, 0.12, 0.28);
    const bootMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.4 });
    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(-0.2, 0.06, 0.06);
    this.group.add(leftBoot);

    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0.2, 0.06, 0.06);
    this.group.add(rightBoot);

    // 5. Arms & Big Gloves
    this.leftArmGroup = new THREE.Group();
    this.leftArmGroup.position.set(-0.45, 1.6, 0);

    const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12);
    const leftArm = new THREE.Mesh(armGeo, jerseyMat);
    leftArm.position.y = -0.28;
    this.leftArmGroup.add(leftArm);

    // Glove
    const gloveGeo = new THREE.BoxGeometry(0.22, 0.28, 0.16);
    this.leftGlove = new THREE.Mesh(gloveGeo, gloveMat);
    this.leftGlove.position.y = -0.65;
    this.leftArmGroup.add(this.leftGlove);

    this.group.add(this.leftArmGroup);

    this.rightArmGroup = new THREE.Group();
    this.rightArmGroup.position.set(0.45, 1.6, 0);

    const rightArm = new THREE.Mesh(armGeo, jerseyMat);
    rightArm.position.y = -0.28;
    this.rightArmGroup.add(rightArm);

    this.rightGlove = new THREE.Mesh(gloveGeo, gloveMat);
    this.rightGlove.position.y = -0.65;
    this.rightArmGroup.add(this.rightGlove);

    this.group.add(this.rightArmGroup);

    this.scene.add(this.group);
  }

  reset() {
    this.position.set(0, 0, 0.4);
    this.group.position.copy(this.position);
    this.group.rotation.set(0, 0, 0);
    this.torso.rotation.set(0, 0, 0);
    this.leftArmGroup.rotation.set(0, 0, 0.4);
    this.rightArmGroup.rotation.set(0, 0, -0.4);
    this.state = "idle";
    this.idleTimer = 0;
    this.reactionTimer = 0;
    this.diveDuration = 0;
  }

  onBallKicked(ball) {
    if (this.state !== "idle") return;

    // Estimate where the ball will arrive at goal plane Z = 0
    // Time to reach Z = 0: t = (ball.pos.z - 0) / (-ball.velocity.z)
    if (ball.velocity.z >= -0.5) return; // Not moving towards goal

    const t = Math.abs(ball.position.z / ball.velocity.z);

    // Calculate approximate intercept point including curve and gravity
    const targetX = ball.position.x + ball.velocity.x * t + 0.5 * (ball.spin.y * -ball.velocity.z * ball.magnusCoeff) * t * t;
    const targetY = ball.position.y + ball.velocity.y * t + 0.5 * (ball.gravity + ball.spin.x * -ball.velocity.z * ball.magnusCoeff) * t * t;

    // Apply goalkeeper skill imperfection / human inaccuracy
    const maxReachX = this.stadium.goalWidth / 2;
    const maxReachY = this.stadium.goalHeight;

    const errorMargin = (1.0 - this.skillLevel) * 1.4;
    const randomErrorX = (Math.random() - 0.5) * errorMargin;
    const randomErrorY = (Math.random() - 0.5) * errorMargin;

    this.diveTarget.set(
      Math.max(-maxReachX, Math.min(maxReachX, targetX + randomErrorX)),
      Math.max(0.4, Math.min(maxReachY, targetY + randomErrorY)),
      0.3
    );

    // Keeper reaction delay (better keepers react faster)
    this.reactionDelay = Math.max(0.08, 0.22 - this.skillLevel * 0.12);
    this.state = "anticipating";
    this.reactionTimer = 0;
  }

  update(delta, ball) {
    if (this.state === "idle") {
      this.updateIdle(delta);
    } else if (this.state === "anticipating") {
      this.reactionTimer += delta;
      this.updateIdle(delta);
      if (this.reactionTimer >= this.reactionDelay) {
        this.state = "diving";
        this.diveDuration = 0;
      }
    } else if (this.state === "diving") {
      this.updateDiving(delta, ball);
    }

    // Check collision with ball
    this.checkBallCollision(ball);
  }

  updateIdle(delta) {
    this.idleTimer += delta * 4;
    // Bouncing slightly on toes & shifting weight
    const bob = Math.sin(this.idleTimer) * 0.05;
    this.group.position.y = Math.max(0, bob);
    this.leftArmGroup.rotation.z = 0.4 + Math.sin(this.idleTimer) * 0.1;
    this.rightArmGroup.rotation.z = -0.4 - Math.sin(this.idleTimer) * 0.1;
    this.leftArmGroup.rotation.x = -0.3 + Math.cos(this.idleTimer) * 0.08;
    this.rightArmGroup.rotation.x = -0.3 + Math.cos(this.idleTimer) * 0.08;
  }

  updateDiving(delta, ball) {
    this.diveDuration += delta;
    const dirX = this.diveTarget.x - this.position.x;
    const dirY = this.diveTarget.y - this.position.y;

    // Lateral move towards target
    const speedX = Math.sign(dirX) * Math.min(Math.abs(dirX) * 7.5, 9.0);
    this.position.x += speedX * delta;

    // Vertical leap
    if (this.diveTarget.y > 1.2) {
      this.position.y = Math.min(this.diveTarget.y, this.position.y + 6.0 * delta);
    } else if (this.diveTarget.y < 0.8) {
      this.position.y = Math.max(0.2, this.position.y - 4.0 * delta); // Crouch low
    }

    this.group.position.copy(this.position);

    // Dynamic diving body roll & outstretched arms
    const diveProgress = Math.min(1.0, this.diveDuration * 3.5);
    if (Math.abs(this.diveTarget.x) > 0.8) {
      const rollAngle = (this.diveTarget.x > 0 ? -1 : 1) * Math.PI * 0.38 * diveProgress;
      this.group.rotation.z = rollAngle;
    }

    // Stretch arms towards dive target
    if (this.diveTarget.x > 0) {
      this.rightArmGroup.rotation.z = -1.5;
      this.rightArmGroup.rotation.x = -0.8;
      this.leftArmGroup.rotation.z = -1.2;
    } else if (this.diveTarget.x < 0) {
      this.leftArmGroup.rotation.z = 1.5;
      this.leftArmGroup.rotation.x = -0.8;
      this.rightArmGroup.rotation.z = 1.2;
    }
  }

  checkBallCollision(ball) {
    if (!ball.isKicked || ball.isSaved || ball.isGoal) return;

    // Calculate keeper reach volume (effective catching & parrying radius)
    const keeperCenter = this.group.position.clone();
    keeperCenter.y += 1.2;

    const reachRadius = 0.85; // Hands + body span
    const dist = ball.position.distanceTo(keeperCenter);

    if (dist < reachRadius + ball.radius) {
      ball.deflectKeeper(keeperCenter, this.velocity);
      this.state = "idle";
    }
  }
}
