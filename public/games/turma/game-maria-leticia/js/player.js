// First-Person Player Controller with AABB Collision, Pointer Lock, Flying, Sprinting, and 3D Hand Model
class Player {
  constructor(camera, domElement, world, soundManager) {
    this.camera = camera;
    this.domElement = domElement;
    this.world = world;
    this.soundManager = soundManager;

    // Dimensions (Standard Minecraft Player AABB)
    this.width = 0.6;
    this.height = 1.8;
    this.eyeHeight = 1.62;

    // Position & Velocity
    this.position = new THREE.Vector3(0, 18, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);

    // Look rotation (Euler angles)
    this.yaw = 0;
    this.pitch = 0;
    this.sensitivity = 0.0022;

    // Movement state
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false,
      sneak: false,
      sprint: false,
    };

    // Modes & States
    this.isFlying = false;
    this.isSprinting = false;
    this.isGrounded = false;
    this.isUnderwater = false;
    this.isLocked = false;

    // Speeds
    this.walkSpeed = 4.3;
    this.sprintSpeed = 7.0;
    this.flySpeed = 11.0;
    this.jumpForce = 8.6;
    this.gravity = -24.0;

    // Bobbing & Swing
    this.bobTimer = 0;
    this.swingTimer = 0;
    this.isSwinging = false;
    this.stepTimer = 0;

    // Selected block to hold
    this.activeBlockId = 1;

    // Setup 3D Hand / Held Item
    this.setupHandModel();

    // Event listeners
    this.initEvents();
  }

  setupHandModel() {
    this.handGroup = new THREE.Group();
    this.camera.add(this.handGroup);

    // Hand position relative to camera
    this.handGroup.position.set(0.38, -0.34, -0.55);
    this.handGroup.rotation.set(0.2, -0.35, 0.15);

    // Block mesh held in hand
    const def = window.textureGenerator.getBlock(this.activeBlockId);
    this.heldBlockMesh = new THREE.Mesh(this.world.boxGeometry, def.material);
    this.heldBlockMesh.scale.set(0.28, 0.28, 0.28);
    this.handGroup.add(this.heldBlockMesh);
  }

  updateHeldBlock(blockId) {
    this.activeBlockId = blockId;
    const def = window.textureGenerator.getBlock(blockId);
    if (def && this.heldBlockMesh) {
      this.heldBlockMesh.material = def.material;
    }
  }

  // Trigger mining / placing swing animation
  triggerSwing() {
    this.isSwinging = true;
    this.swingTimer = 0;
  }

  initEvents() {
    // Pointer Lock
    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement === this.domElement;
      const overlay = document.getElementById('pause-modal');
      const startModal = document.getElementById('start-modal');
      const invModal = document.getElementById('inventory-modal');

      if (!this.isLocked) {
        if (invModal.classList.contains('hidden') && startModal.classList.contains('hidden')) {
          overlay.classList.remove('hidden');
        }
      } else {
        overlay.classList.add('hidden');
        invModal.classList.add('hidden');
        startModal.classList.add('hidden');
        this.soundManager.ensureContext();
      }
    });

    // Mouse Move for Camera Rotation
    document.addEventListener('mousemove', (e) => {
      if (!this.isLocked) return;

      this.yaw -= e.movementX * this.sensitivity;
      this.pitch -= e.movementY * this.sensitivity;

      // Clamp vertical pitch to avoid gimbal flip
      const maxPitch = Math.PI / 2 - 0.02;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    });

    // Key Down
    let lastWTime = 0;
    window.addEventListener('keydown', (e) => {
      // Don't capture keys if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

      switch (e.code) {
        case 'KeyW':
          // Double-tap W to sprint
          const now = performance.now();
          if (now - lastWTime < 260) {
            this.isSprinting = true;
          }
          lastWTime = now;
          this.keys.forward = true;
          break;
        case 'KeyS': this.keys.backward = true; break;
        case 'KeyA': this.keys.left = true; break;
        case 'KeyD': this.keys.right = true; break;
        case 'Space':
          this.keys.jump = true;
          e.preventDefault();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          this.keys.sneak = true;
          break;
        case 'ControlLeft':
        case 'ControlRight':
          this.isSprinting = true;
          break;
        case 'KeyF':
          // Toggle flight mode
          this.isFlying = !this.isFlying;
          this.velocity.y = 0;
          const flyBadge = document.getElementById('fly-indicator');
          if (flyBadge) {
            flyBadge.classList.toggle('fly-active', this.isFlying);
            flyBadge.textContent = this.isFlying ? 'VOAR: LIGADO [F]' : 'VOAR: DESLIGADO [F]';
          }
          break;
      }
    });

    // Key Up
    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
          this.keys.forward = false;
          this.isSprinting = false;
          break;
        case 'KeyS': this.keys.backward = false; break;
        case 'KeyA': this.keys.left = false; break;
        case 'KeyD': this.keys.right = false; break;
        case 'Space': this.keys.jump = false; break;
        case 'ShiftLeft':
        case 'ShiftRight': this.keys.sneak = false; break;
        case 'ControlLeft':
        case 'ControlRight': this.isSprinting = false; break;
      }
    });
  }

  // AABB Bounding Box collision test with voxel world
  checkCollision(targetPos) {
    const halfW = this.width / 2;
    const minX = Math.floor(targetPos.x - halfW);
    const maxX = Math.floor(targetPos.x + halfW);
    const minY = Math.floor(targetPos.y);
    const maxY = Math.floor(targetPos.y + this.height);
    const minZ = Math.floor(targetPos.z - halfW);
    const maxZ = Math.floor(targetPos.z + halfW);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const bId = this.world.getBlock(x, y, z);
          if (bId !== 0 && bId !== 19) { // 19 = water (non-solid)
            return true;
          }
        }
      }
    }
    return false;
  }

  // Check if player's head is underwater
  checkWater() {
    const headBlock = this.world.getBlock(
      Math.floor(this.position.x),
      Math.floor(this.position.y + this.eyeHeight),
      Math.floor(this.position.z)
    );
    const wasUnderwater = this.isUnderwater;
    this.isUnderwater = (headBlock === 19);

    if (this.isUnderwater !== wasUnderwater) {
      const waterOverlay = document.getElementById('water-overlay');
      if (waterOverlay) {
        waterOverlay.classList.toggle('underwater', this.isUnderwater);
      }
      this.soundManager.playSplash();
    }
  }

  // Physics & Movement update loop
  update(delta) {
    // Limit delta to prevent tunneling on lag spikes
    const dt = Math.min(delta, 0.05);

    // Check water status
    this.checkWater();

    // Calculate movement direction relative to camera yaw
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (this.keys.forward) moveDir.add(forward);
    if (this.keys.backward) moveDir.sub(forward);
    if (this.keys.right) moveDir.add(right);
    if (this.keys.left) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0.001;
    if (isMoving) moveDir.normalize();

    // Speed calculation
    let currentSpeed = this.walkSpeed;
    if (this.isFlying) {
      currentSpeed = this.flySpeed;
    } else if (this.isSprinting) {
      currentSpeed = this.sprintSpeed;
    } else if (this.keys.sneak) {
      currentSpeed = this.walkSpeed * 0.45;
    }

    if (this.isUnderwater) {
      currentSpeed *= 0.65;
    }

    // Horizontal velocity
    this.velocity.x = moveDir.x * currentSpeed;
    this.velocity.z = moveDir.z * currentSpeed;

    // Vertical velocity / Flying / Gravity
    if (this.isFlying) {
      if (this.keys.jump) this.velocity.y = this.flySpeed * 0.8;
      else if (this.keys.sneak) this.velocity.y = -this.flySpeed * 0.8;
      else this.velocity.y = 0;
    } else if (this.isUnderwater) {
      // Swimming buoyancy
      if (this.keys.jump) {
        this.velocity.y = 3.5;
      } else {
        this.velocity.y = -1.2; // Slowly sink
      }
    } else {
      // Standard gravity
      if (this.keys.jump && this.isGrounded) {
        this.velocity.y = this.jumpForce;
        this.isGrounded = false;
        this.soundManager.playJump();
      }

      this.velocity.y += this.gravity * dt;
      // Clamp terminal fall speed
      if (this.velocity.y < -35) this.velocity.y = -35;
    }

    // AABB Collision Resolution per Axis (X, Z, Y)
    // 1. Move X
    const newPosX = this.position.clone();
    newPosX.x += this.velocity.x * dt;
    if (!this.checkCollision(newPosX)) {
      this.position.x = newPosX.x;
    } else {
      // Try auto-stepping up 1 block if on ground
      const stepUpPos = newPosX.clone();
      stepUpPos.y += 1.05;
      if (this.isGrounded && !this.checkCollision(stepUpPos)) {
        this.position.x = newPosX.x;
        this.position.y += 1.05;
      } else {
        this.velocity.x = 0;
      }
    }

    // 2. Move Z
    const newPosZ = this.position.clone();
    newPosZ.z += this.velocity.z * dt;
    if (!this.checkCollision(newPosZ)) {
      this.position.z = newPosZ.z;
    } else {
      // Try auto-stepping up 1 block
      const stepUpPos = newPosZ.clone();
      stepUpPos.y += 1.05;
      if (this.isGrounded && !this.checkCollision(stepUpPos)) {
        this.position.z = newPosZ.z;
        this.position.y += 1.05;
      } else {
        this.velocity.z = 0;
      }
    }

    // 3. Move Y
    const newPosY = this.position.clone();
    newPosY.y += this.velocity.y * dt;
    if (!this.checkCollision(newPosY)) {
      this.position.y = newPosY.y;
      this.isGrounded = false;
    } else {
      if (this.velocity.y < 0) {
        // Landed on ground!
        if (this.velocity.y < -6.0) {
          this.soundManager.playLand();
        }
        this.isGrounded = true;
      }
      this.velocity.y = 0;
    }

    // Camera FOV Kick on sprint
    const targetFOV = this.isSprinting && isMoving ? 82 : 75;
    this.camera.fov += (targetFOV - this.camera.fov) * dt * 8;
    this.camera.updateProjectionMatrix();

    // View Bobbing & Footsteps
    let bobY = 0;
    let bobX = 0;
    if (isMoving && this.isGrounded && !this.isFlying) {
      const bobFreq = this.isSprinting ? 14 : 10;
      this.bobTimer += dt * bobFreq;
      bobY = Math.sin(this.bobTimer) * 0.05;
      bobX = Math.cos(this.bobTimer * 0.5) * 0.03;

      // Footstep audio trigger
      this.stepTimer += dt;
      const stepInterval = this.isSprinting ? 0.28 : 0.38;
      if (this.stepTimer >= stepInterval) {
        this.stepTimer = 0;
        const underBlock = this.world.getBlock(
          Math.floor(this.position.x),
          Math.floor(this.position.y - 0.2),
          Math.floor(this.position.z)
        );
        const def = window.textureGenerator.getBlock(underBlock);
        this.soundManager.playFootstep(def ? def.sound : 'grass');
      }
    } else {
      this.bobTimer = 0;
      this.stepTimer = 0;
    }

    // Sync camera position and Euler angles
    this.camera.position.set(
      this.position.x + bobX,
      this.position.y + this.eyeHeight + bobY,
      this.position.z
    );

    // Construct camera quaternion from yaw and pitch
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.x = this.pitch;
    euler.y = this.yaw;
    this.camera.quaternion.setFromEuler(euler);

    // Hand swing animation
    this.updateHandAnimation(dt, bobX, bobY);
  }

  updateHandAnimation(dt, bobX, bobY) {
    if (!this.handGroup) return;

    let swingAngle = 0;
    if (this.isSwinging) {
      this.swingTimer += dt * 6.5; // Fast snappy swing
      if (this.swingTimer >= Math.PI) {
        this.isSwinging = false;
        this.swingTimer = 0;
      } else {
        swingAngle = Math.sin(this.swingTimer);
      }
    }

    // Hand resting position + bobbing + swing displacement
    this.handGroup.position.set(
      0.38 + bobX * 0.6,
      -0.34 + bobY * 0.8 - swingAngle * 0.1,
      -0.55 - swingAngle * 0.12
    );

    this.handGroup.rotation.set(
      0.2 + swingAngle * 0.7,
      -0.35 - swingAngle * 0.4,
      0.15 - swingAngle * 0.3
    );
  }

  // Get current look direction vector
  getLookDirection() {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyQuaternion(this.camera.quaternion);
    return dir;
  }
}

window.Player = Player;
