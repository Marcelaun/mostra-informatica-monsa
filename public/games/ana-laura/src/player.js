window.Parkour = window.Parkour || {};

window.Parkour.Player = class PlayerController {
  constructor(camera, particles, onFeed) {
    this.camera = camera;
    this.particles = particles;
    this.onFeed = onFeed;

    // Dimensions
    this.radius = 0.42;
    this.standHeight = 1.8;
    this.slideHeight = 0.85;
    this.height = this.standHeight;
    this.eyeOffsetStand = 1.62;
    this.eyeOffsetSlide = 0.68;
    this.currentEyeOffset = this.eyeOffsetStand;

    // Transform & Velocity
    this.pos = new THREE.Vector3(0, 2, 0);
    this.vel = new THREE.Vector3(0, 0, 0);
    this.yaw = 0;
    this.pitch = 0;
    this.roll = 0;
    this.sensitivity = 1.0;

    // Input state
    this.keys = {};
    this.jumpBuffer = 0;

    // Movement state
    this.grounded = false;
    this.coyoteTimer = 0;
    this.canDoubleJump = true;
    this.sliding = false;
    this.slideTimer = 0;

    // Wall run state
    this.wallRunning = false;
    this.wallNormal = new THREE.Vector3();
    this.wallCooldown = 0;
    this.wallSide = 0; // -1 left, +1 right for camera roll

    // Air Dash state
    this.dashCooldown = 0;
    this.dashMaxCooldown = 2.2;
    this.dashActiveTimer = 0;

    // Ledge Grab & Climb state
    this.ledgeGrabbing = false;
    this.ledgeClimbing = false;
    this.ledgeClimbTimer = 0;
    this.ledgeClimbDuration = 0.18;
    this.ledgeClimbStart = new THREE.Vector3();
    this.ledgeClimbTarget = new THREE.Vector3();
    this.ledgeCooldown = 0;
    this.ledgeNormal = new THREE.Vector3();
    this.ledgeBlock = null;

    // Visual/Audio timers
    this.stepTimer = 0;
    this.bobTimer = 0;
    this.lastBoostTime = 0;
  }

  reset(spawn) {
    this.pos.set(spawn.x, spawn.y, spawn.z);
    this.vel.set(0, 0, 0);
    this.yaw = spawn.yaw || 0;
    this.pitch = 0;
    this.roll = 0;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.canDoubleJump = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.wallRunning = false;
    this.wallCooldown = 0;
    this.dashCooldown = 0;
    this.dashActiveTimer = 0;
    this.ledgeGrabbing = false;
    this.ledgeClimbing = false;
    this.ledgeClimbTimer = 0;
    this.ledgeCooldown = 0;
    this.ledgeBlock = null;
    this.jumpBuffer = 0;
    this.height = this.standHeight;
    this.currentEyeOffset = this.eyeOffsetStand;
    this.updateCamera(0.016);
  }

  onKeyDown(code) {
    if (!this.keys[code]) {
      this.keys[code] = true;

      if (this.ledgeGrabbing) {
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          this.startLedgeClimb();
          return;
        }
        if (code === 'KeyS' || code === 'ArrowDown' || code === 'KeyC' || code === 'ShiftLeft' || code === 'ShiftRight') {
          this.releaseLedge();
          return;
        }
      }

      if (code === 'Space') {
        this.jumpBuffer = 0.14;
      }
      if (code === 'KeyE') {
        this.tryDash();
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyC') {
        this.tryStartSlide();
      }
    }
  }

  onKeyUp(code) {
    this.keys[code] = false;
  }

  onMouseMove(dx, dy) {
    const sens = 0.0022 * this.sensitivity;
    this.yaw -= dx * sens;
    this.pitch -= dy * sens;
    const maxPitch = Math.PI / 2 - 0.05;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  }

  tryStartSlide() {
    const horizSpeed = Math.hypot(this.vel.x, this.vel.z);
    if (this.grounded && !this.sliding && horizSpeed > 5.0) {
      this.sliding = true;
      this.slideTimer = 0.72;
      const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      const boostSpeed = Math.max(horizSpeed + 3.2, 16.0);
      this.vel.x = forward.x * boostSpeed;
      this.vel.z = forward.z * boostSpeed;
      window.Parkour.Audio.slide();
      this.onFeed('SLIDE', '#00e5ff');
    }
  }

  tryDash() {
    if (this.dashCooldown > 0) return;
    this.dashCooldown = this.dashMaxCooldown;
    this.dashActiveTimer = 0.18;

    const dir = new THREE.Vector3(0, 0, -1).applyEuler(
      new THREE.Euler(this.pitch * 0.45, this.yaw, 0, 'YXZ')
    ).normalize();

    this.vel.copy(dir.multiplyScalar(22));
    if (this.vel.y < 3.5) this.vel.y = 3.5;

    this.wallRunning = false;
    if (this.ledgeGrabbing) {
      this.ledgeGrabbing = false;
      this.ledgeCooldown = 0.25;
    }
    window.Parkour.Audio.dash();
    this.particles.burst(this.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0xff3b30, 14, 7);
    this.onFeed('AIR DASH', '#ff3b30');
  }

  update(dt, colliders) {
    dt = Math.min(dt, 0.05);

    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;
    if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.wallCooldown > 0) this.wallCooldown -= dt;
    if (this.ledgeCooldown > 0) this.ledgeCooldown -= dt;
    if (this.dashCooldown > 0) this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (this.dashActiveTimer > 0) this.dashActiveTimer -= dt;

    // Ledge climb animation
    if (this.ledgeClimbing) {
      this.ledgeClimbTimer += dt;
      const t = Math.min(1, this.ledgeClimbTimer / this.ledgeClimbDuration);
      const ease = 1 - Math.pow(1 - t, 3);
      // Rise up first, then push forward onto ledge
      const upT = Math.min(1, t * 1.45);
      this.pos.y = THREE.MathUtils.lerp(this.ledgeClimbStart.y, this.ledgeClimbTarget.y, upT);
      this.pos.x = THREE.MathUtils.lerp(this.ledgeClimbStart.x, this.ledgeClimbTarget.x, ease);
      this.pos.z = THREE.MathUtils.lerp(this.ledgeClimbStart.z, this.ledgeClimbTarget.z, ease);

      if (t >= 1) {
        this.ledgeClimbing = false;
        this.grounded = true;
        this.canDoubleJump = true;
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        this.vel.set(forward.x * 5.0, 0, forward.z * 5.0);
      }
      this.updateCamera(dt);
      return;
    }

    // Holding onto a ledge
    if (this.ledgeGrabbing) {
      this.vel.set(0, 0, 0);
      if (this.jumpBuffer > 0) {
        this.jumpBuffer = 0;
        this.startLedgeClimb();
        return;
      }
      this.updateCamera(dt);
      return;
    }

    // Input direction
    const moveForward = (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) -
      (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0);
    const moveRight = (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) -
      (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0);

    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const wishDir = new THREE.Vector3()
      .addScaledVector(forward, moveForward)
      .addScaledVector(right, moveRight);
    if (wishDir.lengthSq() > 0) wishDir.normalize();

    // Slide management
    if (this.sliding) {
      this.slideTimer -= dt;
      const crouchHeld = this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['KeyC'];
      if (this.slideTimer <= 0 && !crouchHeld && this.canStandUp(colliders)) {
        this.sliding = false;
      } else if (!this.grounded && this.slideTimer <= 0 && this.canStandUp(colliders)) {
        this.sliding = false;
      }
    }
    this.height = this.sliding ? this.slideHeight : this.standHeight;

    // Horizontal acceleration
    if (this.dashActiveTimer <= 0) {
      if (this.wallRunning) {
        // Maintain brisk speed along wall
        const tangent = new THREE.Vector3(-this.wallNormal.z, 0, this.wallNormal.x);
        if (tangent.dot(forward) < 0) tangent.negate();
        const targetSpeed = 13.8;
        this.vel.x = THREE.MathUtils.lerp(this.vel.x, tangent.x * targetSpeed, 10 * dt);
        this.vel.z = THREE.MathUtils.lerp(this.vel.z, tangent.z * targetSpeed, 10 * dt);
      } else if (this.grounded) {
        const maxSpeed = this.sliding ? 15.5 : 12.2;
        const accel = this.sliding ? 2.5 : 13.0;
        if (this.sliding) {
          this.vel.x *= Math.pow(0.45, dt);
          this.vel.z *= Math.pow(0.45, dt);
        } else if (wishDir.lengthSq() > 0) {
          this.vel.x = THREE.MathUtils.lerp(this.vel.x, wishDir.x * maxSpeed, accel * dt);
          this.vel.z = THREE.MathUtils.lerp(this.vel.z, wishDir.z * maxSpeed, accel * dt);
        } else {
          this.vel.x = THREE.MathUtils.lerp(this.vel.x, 0, 11 * dt);
          this.vel.z = THREE.MathUtils.lerp(this.vel.z, 0, 11 * dt);
        }
      } else {
        // Air control
        const airAccel = 26.0;
        const maxAirSpeed = 13.5;
        if (wishDir.lengthSq() > 0) {
          this.vel.x += wishDir.x * airAccel * dt;
          this.vel.z += wishDir.z * airAccel * dt;
          const hSpeed = Math.hypot(this.vel.x, this.vel.z);
          if (hSpeed > maxAirSpeed && hSpeed > 0) {
            // Preserve momentum if above maxAirSpeed, only gently cap
            const excess = hSpeed - maxAirSpeed;
            const damped = maxAirSpeed + excess * Math.pow(0.5, dt);
            this.vel.x = (this.vel.x / hSpeed) * damped;
            this.vel.z = (this.vel.z / hSpeed) * damped;
          }
        }
      }
    }

    // Gravity
    if (this.dashActiveTimer <= 0) {
      if (this.wallRunning) {
        this.vel.y = Math.max(this.vel.y - 5.5 * dt, -2.0);
      } else {
        this.vel.y -= 26.0 * dt;
      }
    }

    // Jumping (Ground / Coyote / Wall Jump / Double Jump)
    if (this.jumpBuffer > 0) {
      if (this.wallRunning) {
        // Wall Jump!
        this.vel.y = 10.8;
        this.vel.x = this.wallNormal.x * 10.0 + forward.x * 11.5;
        this.vel.z = this.wallNormal.z * 10.0 + forward.z * 11.5;
        this.wallRunning = false;
        this.wallCooldown = 0.28;
        this.canDoubleJump = true;
        this.jumpBuffer = 0;
        window.Parkour.Audio.wallJump();
        this.particles.burst(this.pos.clone().add(new THREE.Vector3(0, 1, 0)), 0x00e5ff, 12, 6);
        this.onFeed('WALL JUMP', '#00e5ff');
      } else if (this.grounded || this.coyoteTimer > 0) {
        this.vel.y = 10.6;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.sliding = false;
        this.jumpBuffer = 0;
        window.Parkour.Audio.jump();
      } else if (this.canDoubleJump) {
        this.vel.y = 10.2;
        if (wishDir.lengthSq() > 0) {
          this.vel.x = THREE.MathUtils.lerp(this.vel.x, wishDir.x * 11.5, 0.55);
          this.vel.z = THREE.MathUtils.lerp(this.vel.z, wishDir.z * 11.5, 0.55);
        }
        this.canDoubleJump = false;
        this.jumpBuffer = 0;
        window.Parkour.Audio.doubleJump();
        this.particles.burst(this.pos.clone(), 0xffffff, 8, 4);
        this.onFeed('DOUBLE JUMP', '#ffd166');
      }
    }

    // Integrate & Collide
    const wasGrounded = this.grounded;
    this.moveAndCollide(dt, colliders);

    // Landing feedback
    if (!wasGrounded && this.grounded) {
      this.canDoubleJump = true;
      this.wallRunning = false;
      window.Parkour.Audio.step();
      this.particles.burst(this.pos.clone(), 0xe2e8f0, 6, 3);
    }

    // Wall-run detection when airborne
    if (!this.grounded && this.wallCooldown <= 0 && moveForward > 0) {
      this.checkWallRun(colliders, forward, right);
    } else if (this.grounded || moveForward <= 0) {
      this.wallRunning = false;
    }

    // Ledge grab detection when airborne near a platform edge
    if (!this.grounded && !this.wallRunning && !this.ledgeGrabbing &&
      this.ledgeCooldown <= 0 && this.dashActiveTimer <= 0 && this.vel.y <= 3.5) {
      this.checkLedgeGrab(colliders, forward);
    }

    // Footsteps
    const horizSpeed = Math.hypot(this.vel.x, this.vel.z);
    if (this.grounded && !this.sliding && horizSpeed > 2.5) {
      this.stepTimer -= dt * (horizSpeed / 10);
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.34;
        window.Parkour.Audio.step();
      }
    } else if (this.wallRunning) {
      this.stepTimer -= dt * 1.4;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.24;
        window.Parkour.Audio.step();
      }
    }

    this.updateCamera(dt);
  }

  canStandUp(colliders) {
    const r = this.radius * 0.9;
    const minX = this.pos.x - r;
    const maxX = this.pos.x + r;
    const minZ = this.pos.z - r;
    const maxZ = this.pos.z + r;
    const minY = this.pos.y + 0.1;
    const maxY = this.pos.y + this.standHeight;

    for (const c of colliders) {
      if (maxX > c.minX && minX < c.maxX &&
        maxZ > c.minZ && minZ < c.maxZ &&
        maxY > c.minY && minY < c.maxY) {
        return false;
      }
    }
    return true;
  }

  moveAndCollide(dt, colliders) {
    const r = this.radius;

    // 1. Move X
    this.pos.x += this.vel.x * dt;
    for (const c of colliders) {
      if (this.overlaps(c, r)) {
        if (this.tryMantle(c)) continue;
        if (this.vel.x > 0) {
          this.pos.x = c.minX - r - 0.001;
        } else if (this.vel.x < 0) {
          this.pos.x = c.maxX + r + 0.001;
        }
        this.vel.x = 0;
      }
    }

    // 2. Move Z
    this.pos.z += this.vel.z * dt;
    for (const c of colliders) {
      if (this.overlaps(c, r)) {
        if (this.tryMantle(c)) continue;
        if (this.vel.z > 0) {
          this.pos.z = c.minZ - r - 0.001;
        } else if (this.vel.z < 0) {
          this.pos.z = c.maxZ + r + 0.001;
        }
        this.vel.z = 0;
      }
    }

    // 3. Move Y
    this.pos.y += this.vel.y * dt;
    let nowGrounded = false;

    for (const c of colliders) {
      if (this.overlaps(c, r)) {
        if (c.type === 'boost') {
          const now = performance.now();
          if (now - this.lastBoostTime > 250) {
            this.lastBoostTime = now;
            this.vel.y = c.power;
            this.canDoubleJump = true;
            this.wallRunning = false;
            window.Parkour.Audio.boost();
            this.particles.burst(this.pos.clone(), 0x00f5d4, 16, 8);
            this.onFeed('BOOST PAD!', '#00f5d4');
          }
          continue;
        }

        if (this.vel.y <= 0) {
          this.pos.y = c.maxY;
          this.vel.y = 0;
          nowGrounded = true;
        } else if (this.vel.y > 0) {
          this.pos.y = c.minY - this.height - 0.001;
          this.vel.y = 0;
        }
      }
    }

    if (this.grounded && !nowGrounded && this.vel.y <= 0) {
      this.coyoteTimer = 0.14;
    }
    this.grounded = nowGrounded;
  }

  overlaps(c, r) {
    return (
      this.pos.x + r > c.minX &&
      this.pos.x - r < c.maxX &&
      this.pos.z + r > c.minZ &&
      this.pos.z - r < c.maxZ &&
      this.pos.y + this.height > c.minY &&
      this.pos.y < c.maxY
    );
  }

  tryMantle(c) {
    if (c.type === 'hazard' || c.type === 'boost') return false;
    const diff = c.maxY - this.pos.y;
    if (diff > 0.05 && diff <= 0.85 && this.vel.y >= -6.0) {
      this.pos.y = c.maxY + 0.01;
      this.vel.y = Math.max(this.vel.y, 2.5);
      window.Parkour.Audio.vault();
      this.onFeed('VAULT', '#06d6a0');
      return true;
    }
    return false;
  }

  checkLedgeGrab(colliders, forward) {
    const probe = this.radius + 0.32;

    for (const c of colliders) {
      if (c.type === 'hazard' || c.type === 'boost') continue;

      const diff = c.maxY - this.pos.y;
      if (diff <= 0.85 || diff > 2.15) continue;

      let nx = 0;
      let nz = 0;
      let snapX = this.pos.x;
      let snapZ = this.pos.z;
      let hit = false;

      // Check Z-aligned edges (X faces)
      if (this.pos.z + this.radius * 0.6 > c.minZ && this.pos.z - this.radius * 0.6 < c.maxZ) {
        if (this.pos.x >= c.maxX && this.pos.x - c.maxX < probe) {
          nx = 1;
          snapX = c.maxX + this.radius + 0.02;
          hit = true;
        } else if (this.pos.x <= c.minX && c.minX - this.pos.x < probe) {
          nx = -1;
          snapX = c.minX - this.radius - 0.02;
          hit = true;
        }
      }

      // Check X-aligned edges (Z faces)
      if (!hit && this.pos.x + this.radius * 0.6 > c.minX && this.pos.x - this.radius * 0.6 < c.maxX) {
        if (this.pos.z >= c.maxZ && this.pos.z - c.maxZ < probe) {
          nz = 1;
          snapZ = c.maxZ + this.radius + 0.02;
          hit = true;
        } else if (this.pos.z <= c.minZ && c.minZ - this.pos.z < probe) {
          nz = -1;
          snapZ = c.minZ - this.radius - 0.02;
          hit = true;
        }
      }

      if (!hit) continue;

      // Require player to be facing toward the ledge
      const dot = forward.x * nx + forward.z * nz;
      if (dot > -0.2) continue;

      // Grab the ledge!
      this.ledgeGrabbing = true;
      this.ledgeBlock = c;
      this.ledgeNormal.set(nx, 0, nz);
      this.pos.x = snapX;
      this.pos.z = snapZ;
      this.pos.y = c.maxY - 1.32;
      this.vel.set(0, 0, 0);
      this.sliding = false;
      this.canDoubleJump = true;

      window.Parkour.Audio.grab();
      this.particles.burst(new THREE.Vector3(this.pos.x, c.maxY, this.pos.z), 0x06d6a0, 8, 3.5);
      this.onFeed('LEDGE GRAB', '#06d6a0');
      return;
    }
  }

  startLedgeClimb() {
    if (!this.ledgeGrabbing || !this.ledgeBlock) return;
    this.ledgeGrabbing = false;
    this.ledgeClimbing = true;
    this.ledgeClimbTimer = 0;
    this.ledgeClimbStart.copy(this.pos);

    const pushIn = 0.65;
    this.ledgeClimbTarget.set(
      this.pos.x - this.ledgeNormal.x * pushIn,
      this.ledgeBlock.maxY + 0.02,
      this.pos.z - this.ledgeNormal.z * pushIn
    );

    window.Parkour.Audio.vault();
    this.onFeed('CLIMB UP', '#06d6a0');
  }

  releaseLedge() {
    if (!this.ledgeGrabbing) return;
    this.ledgeGrabbing = false;
    this.ledgeCooldown = 0.38;
    this.vel.x = this.ledgeNormal.x * 2.5;
    this.vel.z = this.ledgeNormal.z * 2.5;
    this.vel.y = -1.5;
  }

  checkWallRun(colliders, forward, right) {
    const probeDist = this.radius + 0.35;
    let found = false;

    for (const c of colliders) {
      if (c.type !== 'wallrun') continue;
      if (this.pos.y + this.height < c.minY + 0.4 || this.pos.y > c.maxY - 0.3) continue;

      // Check Z-aligned wall (normal along X)
      if (this.pos.z + this.radius > c.minZ && this.pos.z - this.radius < c.maxZ) {
        if (Math.abs((this.pos.x - c.maxX)) < probeDist && this.pos.x > c.maxX) {
          this.wallNormal.set(1, 0, 0);
          found = true;
        } else if (Math.abs((c.minX - this.pos.x)) < probeDist && this.pos.x < c.minX) {
          this.wallNormal.set(-1, 0, 0);
          found = true;
        }
      }

      // Check X-aligned wall (normal along Z)
      if (!found && this.pos.x + this.radius > c.minX && this.pos.x - this.radius < c.maxX) {
        if (Math.abs((this.pos.z - c.maxZ)) < probeDist && this.pos.z > c.maxZ) {
          this.wallNormal.set(0, 0, 1);
          found = true;
        } else if (Math.abs((c.minZ - this.pos.z)) < probeDist && this.pos.z < c.minZ) {
          this.wallNormal.set(0, 0, -1);
          found = true;
        }
      }

      if (found) break;
    }

    if (found) {
      if (!this.wallRunning) {
        this.wallRunning = true;
        this.canDoubleJump = true;
        if (this.vel.y < 1.5) this.vel.y = 2.2;
        this.onFeed('WALL RUN', '#00e5ff');
      }
      // Determine side relative to camera right vector for camera roll
      const dotRight = this.wallNormal.dot(right);
      this.wallSide = dotRight > 0 ? -1 : 1; // wall on left -> tilt right, wall on right -> tilt left
    } else {
      this.wallRunning = false;
      this.wallSide = 0;
    }
  }

  updateCamera(dt) {
    const targetEye = this.sliding ? this.eyeOffsetSlide : this.eyeOffsetStand;
    this.currentEyeOffset = THREE.MathUtils.lerp(this.currentEyeOffset, targetEye, 14 * dt);

    const horizSpeed = Math.hypot(this.vel.x, this.vel.z);

    // Subtle head bob
    let bobY = 0;
    if (this.grounded && !this.sliding && horizSpeed > 2.0) {
      this.bobTimer += dt * horizSpeed * 1.15;
      bobY = Math.sin(this.bobTimer) * 0.055;
    } else if (this.wallRunning) {
      this.bobTimer += dt * 13;
      bobY = Math.sin(this.bobTimer) * 0.04;
    }

    this.camera.position.set(
      this.pos.x,
      this.pos.y + this.currentEyeOffset + bobY,
      this.pos.z
    );

    // Camera roll for wall-running & strafing
    const targetRoll = this.wallRunning ? this.wallSide * 0.24 : 0;
    this.roll = THREE.MathUtils.lerp(this.roll, targetRoll, 10 * dt);

    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
    this.camera.rotation.z = this.roll;

    // Dynamic FOV kick based on speed
    const targetFov = THREE.MathUtils.clamp(76 + (horizSpeed - 8) * 1.4, 76, 96);
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, 8 * dt);
      this.camera.updateProjectionMatrix();
    }
  }
};

