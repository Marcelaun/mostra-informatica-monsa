/**
 * Player & AI System for X1 Soccer 3D
 * Generates procedural 3D soccer player models with running/kicking/tackle/celebration animations,
 * ball control, stamina, and competitive AI.
 */

class SoccerPlayer {
  constructor(id, name, isAI, teamConfig, fieldParams) {
    this.id = id; // 'p1' or 'p2'
    this.name = name;
    this.isAI = isAI;
    this.team = teamConfig; // { jerseyColor, shortsColor, socksColor, skinColor, hairColor, number }
    this.field = fieldParams;

    // Movement & physical attributes
    this.radius = 0.55;
    this.baseSpeed = 7.8;
    this.sprintSpeed = 11.2;
    this.turnSpeed = 12.0;
    this.position = new THREE.Vector3();
    this.velocity = new THREE.Vector3();
    this.targetDirection = new THREE.Vector3(0, 0, id === 'p1' ? 1 : -1);
    this.currentRotation = id === 'p1' ? 0 : Math.PI;

    // Stamina & actions
    this.stamina = 100.0;
    this.maxStamina = 100.0;
    this.isSprinting = false;
    this.isKicking = false;
    this.kickPower = 0;
    this.maxKickPower = 28.0;
    this.isTackling = false;
    this.tackleCooldown = 0;
    this.tackleTimer = 0;
    this.isCelebrating = false;
    this.celebrationTimer = 0;

    // Ball possession & control
    this.dribbleRange = 1.05;
    this.tackleRange = 1.45;
    this.hasBall = false;

    // Stats
    this.shots = 0;
    this.tackles = 0;
    this.possessionFrames = 0;

    // AI state machine
    this.aiDifficulty = 'medium'; // 'easy', 'medium', 'hard'
    this.aiState = 'IDLE';
    this.aiTimer = 0;
    this.aiShootCharge = 0;

    // 3D Visual Mesh Components
    this.buildPlayerMesh();
    this.animTime = Math.random() * 10;
  }

  buildPlayerMesh() {
    this.group = new THREE.Group();

    // Shadow blob
    const shadowGeo = new THREE.CircleGeometry(0.55, 16);
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4 });
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.02;
    this.group.add(shadow);

    // Player base model container for animation tilts
    this.bodyContainer = new THREE.Group();
    this.group.add(this.bodyContainer);

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({ color: this.team.skinColor, roughness: 0.6 });
    const jerseyMat = new THREE.MeshStandardMaterial({ color: this.team.jerseyColor, roughness: 0.5 });
    const shortsMat = new THREE.MeshStandardMaterial({ color: this.team.shortsColor, roughness: 0.6 });
    const socksMat = new THREE.MeshStandardMaterial({ color: this.team.socksColor, roughness: 0.6 });
    const bootsMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.2 });
    const hairMat = new THREE.MeshStandardMaterial({ color: this.team.hairColor, roughness: 0.8 });

    // Hips
    const hipsGeo = new THREE.BoxGeometry(0.48, 0.25, 0.32);
    this.hips = new THREE.Mesh(hipsGeo, shortsMat);
    this.hips.position.y = 0.85;
    this.bodyContainer.add(this.hips);

    // Torso (Jersey)
    const torsoGeo = new THREE.BoxGeometry(0.52, 0.55, 0.34);
    this.torso = new THREE.Mesh(torsoGeo, jerseyMat);
    this.torso.position.y = 0.4;
    this.hips.add(this.torso);

    // Head
    const headGeo = new THREE.SphereGeometry(0.2, 16, 16);
    this.head = new THREE.Mesh(headGeo, skinMat);
    this.head.position.y = 0.42;
    this.torso.add(this.head);

    // Hair
    const hairGeo = new THREE.BoxGeometry(0.42, 0.14, 0.42);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.y = 0.12;
    this.head.add(hair);

    // Arms (Shoulders + Forearms)
    this.buildArm(true, jerseyMat, skinMat);
    this.buildArm(false, jerseyMat, skinMat);

    // Legs (Shorts + Socks + Cleats)
    this.buildLeg(true, shortsMat, socksMat, bootsMat);
    this.buildLeg(false, shortsMat, socksMat, bootsMat);

    // Indicator Arrow / Ring under active player
    const ringGeo = new THREE.RingGeometry(0.58, 0.72, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: this.id === 'p1' ? 0x00ff88 : 0x00e5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7
    });
    this.indicator = new THREE.Mesh(ringGeo, ringMat);
    this.indicator.rotation.x = -Math.PI / 2;
    this.indicator.position.y = 0.03;
    this.group.add(this.indicator);

    // Enable shadows
    this.group.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = false;
      }
    });
  }

  buildArm(isLeft, jerseyMat, skinMat) {
    const shoulderGroup = new THREE.Group();
    shoulderGroup.position.set(isLeft ? -0.34 : 0.34, 0.22, 0);

    const upperArmGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.25, 8);
    const upperArm = new THREE.Mesh(upperArmGeo, jerseyMat);
    upperArm.position.y = -0.12;
    shoulderGroup.add(upperArm);

    const forearmGeo = new THREE.CylinderGeometry(0.07, 0.065, 0.25, 8);
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.position.y = -0.32;
    shoulderGroup.add(forearm);

    this.torso.add(shoulderGroup);
    if (isLeft) this.leftArm = shoulderGroup;
    else this.rightArm = shoulderGroup;
  }

  buildLeg(isLeft, shortsMat, socksMat, bootsMat) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(isLeft ? -0.16 : 0.16, -0.1, 0);

    // Thigh (Shorts)
    const thighGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.35, 10);
    const thigh = new THREE.Mesh(thighGeo, shortsMat);
    thigh.position.y = -0.18;
    hipJoint.add(thigh);

    // Shin (Socks)
    const shinGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.38, 10);
    const shin = new THREE.Mesh(shinGeo, socksMat);
    shin.position.y = -0.5;
    hipJoint.add(shin);

    // Boot (Cleats)
    const bootGeo = new THREE.BoxGeometry(0.15, 0.11, 0.28);
    const boot = new THREE.Mesh(bootGeo, bootsMat);
    boot.position.set(0, -0.72, 0.06);
    hipJoint.add(boot);

    this.hips.add(hipJoint);
    if (isLeft) this.leftLeg = hipJoint;
    else this.rightLeg = hipJoint;
  }

  resetPosition(x, z, facingZ = 1) {
    this.position.set(x, 0, z);
    this.velocity.set(0, 0, 0);
    this.targetDirection.set(0, 0, facingZ);
    this.currentRotation = Math.atan2(0, facingZ);
    this.group.position.copy(this.position);
    this.group.rotation.y = this.currentRotation;
    this.hasBall = false;
    this.isKicking = false;
    this.isTackling = false;
    this.isCelebrating = false;
    this.stamina = this.maxStamina;
    this.kickPower = 0;
  }

  update(dt, input, ball, opponent) {
    if (dt > 0.1) dt = 0.1;
    this.animTime += dt;

    if (this.tackleCooldown > 0) this.tackleCooldown -= dt;
    if (this.tackleTimer > 0) this.tackleTimer -= dt;

    if (this.isCelebrating) {
      this.updateCelebration(dt);
      return;
    }

    // Process inputs: Human or AI
    let moveDir = new THREE.Vector3();
    let wantSprint = false;
    let wantKick = false;
    let wantTackle = false;

    if (this.isAI) {
      const aiCmd = this.computeAI(ball, opponent, dt);
      moveDir = aiCmd.moveDir;
      wantSprint = aiCmd.sprint;
      wantKick = aiCmd.kick;
      wantTackle = aiCmd.tackle;
    } else {
      moveDir = input.moveDir;
      wantSprint = input.sprint;
      wantKick = input.kick;
      wantTackle = input.tackle;
    }

    // Stamina & Sprinting
    this.isSprinting = wantSprint && this.stamina > 5 && moveDir.lengthSq() > 0.01;
    if (this.isSprinting) {
      this.stamina = Math.max(0, this.stamina - dt * 24);
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * 14);
    }

    const currentSpeed = this.isSprinting ? this.sprintSpeed : this.baseSpeed;

    // Tackle execution
    if (wantTackle && this.tackleCooldown <= 0 && !this.isTackling) {
      this.startTackle(ball, opponent);
    }

    // Kicking / Shooting charge
    if (wantKick) {
      this.kickPower = Math.min(this.maxKickPower, this.kickPower + dt * 26);
      this.isKicking = true;
    } else if (this.isKicking) {
      // Release shot!
      this.performKick(ball);
      this.isKicking = false;
      this.kickPower = 0;
    }

    // Movement & Acceleration
    if (!this.isTackling) {
      if (moveDir.lengthSq() > 0.001) {
        moveDir.normalize();
        this.targetDirection.copy(moveDir);
        this.velocity.x = moveDir.x * currentSpeed;
        this.velocity.z = moveDir.z * currentSpeed;

        // Smooth rotation to target direction
        const targetAngle = Math.atan2(moveDir.x, moveDir.z);
        let diff = targetAngle - this.currentRotation;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.currentRotation += diff * Math.min(1, dt * this.turnSpeed);
      } else {
        this.velocity.x *= Math.pow(0.8, dt * 60);
        this.velocity.z *= Math.pow(0.8, dt * 60);
      }
    } else {
      // Sliding during tackle
      this.velocity.multiplyScalar(Math.pow(0.92, dt * 60));
      if (this.tackleTimer <= 0) {
        this.isTackling = false;
      }
    }

    // Integrate position
    this.position.x += this.velocity.x * dt;
    this.position.z += this.velocity.z * dt;

    // Pitch boundaries collision
    const halfW = this.field.width / 2 - this.radius;
    const halfL = this.field.length / 2 - this.radius;
    this.position.x = Math.max(-halfW, Math.min(halfW, this.position.x));
    this.position.z = Math.max(-halfL, Math.min(halfL, this.position.z));

    // Player vs Opponent collision (shoulder push)
    if (opponent) {
      const dx = this.position.x - opponent.position.x;
      const dz = this.position.z - opponent.position.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      const minDist = this.radius * 2;
      if (dist < minDist && dist > 0.01) {
        const overlap = (minDist - dist) * 0.5;
        const nx = dx / dist;
        const nz = dz / dist;
        this.position.x += nx * overlap;
        this.position.z += nz * overlap;
        opponent.position.x -= nx * overlap;
        opponent.position.z -= nz * overlap;
      }
    }

    // Dribbling & Ball contact
    this.handleBallControl(ball, dt);

    // Update 3D Group Transform
    this.group.position.copy(this.position);
    this.group.rotation.y = this.currentRotation;

    // Animate Limbs
    this.animateModel(dt);
  }

  handleBallControl(ball, dt) {
    const toBall = new THREE.Vector3().subVectors(ball.position, this.position);
    toBall.y = 0;
    const distToBall = toBall.length();

    // Check if player is near the ball
    if (distToBall < this.dribbleRange && ball.position.y < 1.2) {
      this.hasBall = true;
      this.possessionFrames++;

      // When running with the ball, nudge it gently in front of feet
      if (this.velocity.lengthSq() > 0.5) {
        const forward = new THREE.Vector3(Math.sin(this.currentRotation), 0, Math.cos(this.currentRotation));
        const idealBallPos = this.position.clone().addScaledVector(forward, 0.75);

        // Soft attraction force towards front of feet
        const dirToIdeal = idealBallPos.sub(ball.position);
        dirToIdeal.y = 0;
        ball.velocity.add(dirToIdeal.multiplyScalar(14 * dt));

        // Limit speed matching player
        const playerSpeed = this.velocity.length();
        if (ball.velocity.length() < playerSpeed * 1.05) {
          ball.velocity.x = forward.x * playerSpeed * 1.1;
          ball.velocity.z = forward.z * playerSpeed * 1.1;
        }
      }
    } else {
      this.hasBall = false;
    }
  }

  performKick(ball) {
    const toBall = new THREE.Vector3().subVectors(ball.position, this.position);
    toBall.y = 0;
    const distToBall = toBall.length();

    if (distToBall < this.dribbleRange + 0.5) {
      this.shots++;
      const power = Math.max(9.0, this.kickPower);

      // Aim direction: player forward vector with slight curve
      const forward = new THREE.Vector3(Math.sin(this.currentRotation), 0, Math.cos(this.currentRotation)).normalize();

      // Loft shot slightly based on power
      const loft = 0.22 + (power / this.maxKickPower) * 0.25;
      const kickVec = new THREE.Vector3(
        forward.x * power,
        power * loft,
        forward.z * power
      );

      // Spin for curve
      const spin = new THREE.Vector3(0, (Math.random() - 0.5) * 15, 0);

      ball.applyImpulse(kickVec, spin, this.id);

      // Kick animation kick leg back-forward
      if (this.rightLeg) {
        this.rightLeg.rotation.x = -1.2;
      }
    }
  }

  startTackle(ball, opponent) {
    this.isTackling = true;
    this.tackleCooldown = 1.4;
    this.tackleTimer = 0.35;
    this.tackles++;

    if (window.soundEngine) window.soundEngine.playTackle();

    // Slide forward impulsively
    const forward = new THREE.Vector3(Math.sin(this.currentRotation), 0, Math.cos(this.currentRotation));
    this.velocity.copy(forward).multiplyScalar(13.5);

    // Steal ball or tackle opponent
    const toBall = new THREE.Vector3().subVectors(ball.position, this.position);
    toBall.y = 0;
    if (toBall.length() < this.tackleRange) {
      // Poke ball away
      const pokeVec = forward.clone().multiplyScalar(12).add(new THREE.Vector3((Math.random() - 0.5) * 8, 2, 0));
      ball.applyImpulse(pokeVec, null, this.id);
    }
  }

  startCelebration() {
    this.isCelebrating = true;
    this.celebrationTimer = 3.5;
  }

  updateCelebration(dt) {
    this.celebrationTimer -= dt;
    if (this.celebrationTimer <= 0) {
      this.isCelebrating = false;
      return;
    }
    // Jumping and raising hands in celebration!
    const jumpY = Math.abs(Math.sin(this.animTime * 6)) * 0.8;
    this.bodyContainer.position.y = jumpY;

    if (this.leftArm) this.leftArm.rotation.x = -2.8;
    if (this.rightArm) this.rightArm.rotation.x = -2.8;
    if (this.leftLeg) this.leftLeg.rotation.x = Math.sin(this.animTime * 6) * 0.4;
    if (this.rightLeg) this.rightLeg.rotation.x = -Math.sin(this.animTime * 6) * 0.4;

    this.group.rotation.y += dt * 3;
  }

  animateModel(dt) {
    const speed = this.velocity.length();
    const isMoving = speed > 0.4;

    if (this.isTackling) {
      // Slide pose
      this.bodyContainer.position.y = -0.3;
      this.bodyContainer.rotation.x = -0.4;
      if (this.rightLeg) this.rightLeg.rotation.x = 1.3;
      if (this.leftLeg) this.leftLeg.rotation.x = -0.7;
      if (this.leftArm) this.leftArm.rotation.x = 0.8;
      if (this.rightArm) this.rightArm.rotation.x = 0.8;
      return;
    }

    if (isMoving) {
      // Dynamic run stride
      const strideFreq = this.isSprinting ? 14 : 10;
      const legAngle = Math.sin(this.animTime * strideFreq) * (this.isSprinting ? 0.9 : 0.6);
      const armAngle = -legAngle * 0.85;

      if (this.leftLeg) this.leftLeg.rotation.x = legAngle;
      if (this.rightLeg) this.rightLeg.rotation.x = -legAngle;
      if (this.leftArm) this.leftArm.rotation.x = armAngle;
      if (this.rightArm) this.rightArm.rotation.x = -armAngle;

      // Vertical bounce and forward lean
      this.bodyContainer.position.y = Math.abs(Math.sin(this.animTime * strideFreq)) * 0.08;
      this.bodyContainer.rotation.x = this.isSprinting ? 0.25 : 0.12;
    } else {
      // Idle breathing
      const breath = Math.sin(this.animTime * 2.5) * 0.03;
      this.bodyContainer.position.y = breath;
      this.bodyContainer.rotation.x = 0;

      if (this.leftLeg) this.leftLeg.rotation.x = 0;
      if (this.rightLeg) this.rightLeg.rotation.x = 0;
      if (this.leftArm) this.leftArm.rotation.x = Math.sin(this.animTime * 2) * 0.05;
      if (this.rightArm) this.rightArm.rotation.x = -Math.sin(this.animTime * 2) * 0.05;
    }
  }

  // ================= SMART AI LOGIC =================
  computeAI(ball, opponent, dt) {
    const cmd = { moveDir: new THREE.Vector3(), sprint: false, kick: false, tackle: false };
    const goalTarget = new THREE.Vector3(0, 0, -this.field.length / 2); // AI aims at P1's goal (Negative Z)
    const ownGoal = new THREE.Vector3(0, 0, this.field.length / 2); // AI defends Positive Z goal

    const distToBall = this.position.distanceTo(ball.position);
    const opponentDistToBall = opponent.position.distanceTo(ball.position);
    const distToTargetGoal = this.position.distanceTo(goalTarget);

    // AI Difficulty tuning
    let shootDist = 18;
    let tackleAggro = 1.3;
    let sprintThreshold = 4.0;
    if (this.aiDifficulty === 'easy') {
      shootDist = 12;
      tackleAggro = 0.9;
      sprintThreshold = 7.0;
    } else if (this.aiDifficulty === 'hard') {
      shootDist = 24;
      tackleAggro = 1.6;
      sprintThreshold = 2.5;
    }

    // State 1: Ball is loose or AI is closer -> Chase Ball
    if (this.hasBall) {
      // Offense: Dribble towards opponent goal, avoid opponent, shoot when ready
      const dirToGoal = new THREE.Vector3().subVectors(goalTarget, this.position).normalize();

      // Evade opponent if they block the way
      const toOpponent = new THREE.Vector3().subVectors(opponent.position, this.position);
      if (toOpponent.length() < 3.0 && toOpponent.dot(dirToGoal) > 0) {
        // Cut sideways (drible corte)
        const sideDir = new THREE.Vector3(-dirToGoal.z, 0, dirToGoal.x);
        if (this.position.x < opponent.position.x) {
          dirToGoal.add(sideDir.multiplyScalar(0.7)).normalize();
        } else {
          dirToGoal.add(sideDir.multiplyScalar(-0.7)).normalize();
        }
      }

      cmd.moveDir.copy(dirToGoal);
      cmd.sprint = distToTargetGoal < 20 && this.stamina > 30;

      // Shooting condition
      if (distToTargetGoal < shootDist && Math.abs(this.position.x) < this.field.goalWidth * 1.5) {
        this.aiShootCharge += dt;
        if (this.aiShootCharge > (this.aiDifficulty === 'hard' ? 0.3 : 0.6)) {
          cmd.kick = true;
          this.aiShootCharge = 0;
        }
      }
    } else {
      // Defense or Loose Ball
      if (distToBall < opponentDistToBall || ball.velocity.length() < 2.0) {
        // Rush ball!
        const dirToBall = new THREE.Vector3().subVectors(ball.position, this.position).normalize();
        cmd.moveDir.copy(dirToBall);
        cmd.sprint = distToBall > sprintThreshold && this.stamina > 25;

        // Tackle check
        if (opponent.hasBall && distToBall < tackleAggro && this.tackleCooldown <= 0) {
          cmd.tackle = true;
        }
      } else {
        // Opponent has ball: Guard between ball and own goal (Zweikampf / Marcar linha de passe)
        const defensivePos = new THREE.Vector3().lerpVectors(ball.position, ownGoal, 0.45);
        defensivePos.x = Math.max(-this.field.width * 0.4, Math.min(this.field.width * 0.4, defensivePos.x));
        const dirToDefend = new THREE.Vector3().subVectors(defensivePos, this.position);

        if (dirToDefend.length() > 0.5) {
          cmd.moveDir.copy(dirToDefend.normalize());
          cmd.sprint = dirToDefend.length() > 3.0 && this.stamina > 40;
        }

        // Close down tackle
        if (distToBall < tackleAggro && this.tackleCooldown <= 0) {
          cmd.tackle = true;
        }
      }
    }

    return cmd;
  }
}

window.SoccerPlayer = SoccerPlayer;
