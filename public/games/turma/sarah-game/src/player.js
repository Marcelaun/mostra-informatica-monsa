import * as THREE from 'three';
import { audioManager } from './audio.js';

export class VampirePlayer {
  constructor(scene, camera, domElement) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;

    // Movement parameters
    this.speed = 12.0;
    this.dashSpeed = 38.0;
    this.jumpForce = 22.0;
    this.gravity = 42.0;
    this.velocity = new THREE.Vector3();
    this.isGrounded = false;
    this.canAirLeap = false;

    // Camera orbit parameters
    this.cameraDistance = 4.4;
    this.cameraHeight = 1.9;
    this.yaw = 0; // horizontal angle
    this.pitch = 0.08; // vertical angle
    this.minPitch = -Math.PI / 4;
    this.maxPitch = Math.PI / 3;
    this.mouseSensitivity = 0.0024;
    this.isPointerLocked = false;

    // Input state
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false,
      dash: false
    };

    // State
    this.isDashing = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.isFeeding = false;
    this.walkCycle = 0;

    // Particle trail for Vamp Speed
    this.dashTrailParticles = [];

    this.createPlayerMesh();
    this.setupInputs();
  }

  createPlayerMesh() {
    this.root = new THREE.Group();
    this.root.position.set(0, 0, 15); // Start on the town square path

    // Vampire styling materials
    const jacketMat = new THREE.MeshStandardMaterial({
      color: 0x18181b, // Dark charcoal leather
      roughness: 0.45,
      metalness: 0.2
    });
    const shirtMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.7
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf1dfd3, // Pale vampire skin
      roughness: 0.8
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a, // Raven black hair
      roughness: 0.9
    });
    const pantsMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      roughness: 0.8
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb, // Salvatore Lapis Lazuli
      roughness: 0.2,
      metalness: 0.8
    });

    // 1. Torso & Jacket
    this.torso = new THREE.Group();
    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.1, 0.45), jacketMat);
    chest.position.y = 1.45;
    chest.castShadow = true;
    this.torso.add(chest);

    // Inner dark shirt (front facing -Z)
    const innerShirt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.46), shirtMat);
    innerShirt.position.set(0, 1.5, -0.01);
    this.torso.add(innerShirt);

    // 2. Head & Hair
    this.head = new THREE.Group();
    this.head.position.set(0, 2.2, 0);

    const face = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.42), skinMat);
    face.castShadow = true;
    this.head.add(face);

    // Hair mesh (back on +Z)
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.25, 0.46), hairMat);
    hair.position.set(0, 0.2, 0.02);
    this.head.add(hair);

    // Vampire Eyes (front facing -Z, glow red during bloodlust or senses)
    this.eyeMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), this.eyeMat);
    eyeL.position.set(-0.11, 0.04, -0.22);
    this.head.add(eyeL);

    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), this.eyeMat);
    eyeR.position.set(0.11, 0.04, -0.22);
    this.head.add(eyeR);

    // Soft Moonlight & Salvatore Ring Aura on Character
    this.vampAura = new THREE.PointLight(0xa5b4fc, 0.9, 7);
    this.vampAura.position.set(0, 2.0, 0.5);
    this.root.add(this.vampAura);

    this.root.add(this.head);
    this.root.add(this.torso);

    // 3. Arms
    this.armL = new THREE.Group();
    this.armL.position.set(-0.54, 1.9, 0);
    const sleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.24), jacketMat);
    sleeveL.position.y = -0.45;
    sleeveL.castShadow = true;
    this.armL.add(sleeveL);
    this.root.add(this.armL);

    this.armR = new THREE.Group();
    this.armR.position.set(0.54, 1.9, 0);
    const sleeveR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.24), jacketMat);
    sleeveR.position.y = -0.45;
    sleeveR.castShadow = true;
    this.armR.add(sleeveR);

    // Daylight Ring on Right Hand!
    this.daylightRingMesh = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.03, 8, 16), ringMat);
    this.daylightRingMesh.position.set(0, -0.92, 0.06);
    this.armR.add(this.daylightRingMesh);

    // Ring subtle mystical blue point light
    this.ringLight = new THREE.PointLight(0x38bdf8, 0.8, 4);
    this.ringLight.position.set(0, -0.92, 0.1);
    this.armR.add(this.ringLight);

    this.root.add(this.armR);

    // 4. Legs
    this.legL = new THREE.Group();
    this.legL.position.set(-0.25, 0.95, 0);
    const pantLegL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.3), pantsMat);
    pantLegL.position.y = -0.45;
    pantLegL.castShadow = true;
    this.legL.add(pantLegL);
    this.root.add(this.legL);

    this.legR = new THREE.Group();
    this.legR.position.set(0.25, 0.95, 0);
    const pantLegR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.3), pantsMat);
    pantLegR.position.y = -0.45;
    pantLegR.castShadow = true;
    this.legR.add(pantLegR);
    this.root.add(this.legR);

    this.scene.add(this.root);
  }

  setupInputs() {
    // Keyboard keydown
    window.addEventListener('keydown', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = true;
          break;
        case 'Space':
          this.keys.jump = true;
          e.preventDefault();
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyQ':
          this.triggerVampSpeed();
          break;
        case 'KeyC':
          this.togglePointerLock();
          break;
      }
    });

    // Keyboard keyup
    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          this.keys.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          this.keys.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.keys.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          this.keys.right = false;
          break;
        case 'Space':
          this.keys.jump = false;
          break;
      }
    });

    // Mouse Look (Pointer Lock & drag)
    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = (document.pointerLockElement === this.domElement);
    });

    this.domElement.addEventListener('click', () => {
      if (!this.isPointerLocked && !this.isFeeding) {
        this.domElement.requestPointerLock();
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked || e.buttons === 2) { // pointer locked or right mouse held
        this.yaw -= e.movementX * this.mouseSensitivity;
        this.pitch -= e.movementY * this.mouseSensitivity;
        this.pitch = Math.max(this.minPitch, Math.min(this.maxPitch, this.pitch));
      }
    });

    // Prevent context menu on right click for smooth mouse orbiting
    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  togglePointerLock() {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    } else {
      this.domElement.requestPointerLock();
    }
  }

  triggerVampSpeed() {
    if (this.dashCooldown > 0 || this.isFeeding) return;

    this.isDashing = true;
    this.dashTimer = 0.35; // Dash lasts 350ms
    this.dashCooldown = 2.2; // Cooldown 2.2s

    audioManager.playVampSpeed();

    // Trigger visual speed lines
    const speedLines = document.getElementById('vamp-speed-lines');
    if (speedLines) speedLines.classList.add('active');

    // Camera punch FOV effect
    this.camera.fov = 85;
    this.camera.updateProjectionMatrix();

    // Spawn ghost particle trail
    this.spawnDashGhost();
  }

  spawnDashGhost() {
    const ghostGeo = new THREE.BoxGeometry(0.9, 2.0, 0.5);
    const ghostMat = new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.6
    });
    const ghost = new THREE.Mesh(ghostGeo, ghostMat);
    ghost.position.copy(this.root.position);
    ghost.position.y += 1.0;
    ghost.rotation.copy(this.root.rotation);
    this.scene.add(ghost);

    this.dashTrailParticles.push({
      mesh: ghost,
      life: 0.4
    });
  }

  setVampireEyes(active) {
    if (active) {
      this.eyeMat.color.setHex(0xdc2626); // Glowing red
    } else {
      this.eyeMat.color.setHex(0x1e293b);
    }
  }

  update(delta, colliders) {
    // Update cooldowns
    if (this.dashCooldown > 0) {
      this.dashCooldown -= delta;
      const cdElem = document.getElementById('cd-speed');
      if (cdElem) {
        const pct = Math.max(0, (this.dashCooldown / 2.2) * 100);
        cdElem.style.height = `${pct}%`;
      }
    }

    // Update Vamp Speed Dash state
    if (this.isDashing) {
      this.dashTimer -= delta;
      if (this.dashTimer <= 0) {
        this.isDashing = false;
        const speedLines = document.getElementById('vamp-speed-lines');
        if (speedLines) speedLines.classList.remove('active');
        this.camera.fov = 65;
        this.camera.updateProjectionMatrix();
      }
    }

    // Update trail particles
    for (let i = this.dashTrailParticles.length - 1; i >= 0; i--) {
      const p = this.dashTrailParticles[i];
      p.life -= delta;
      p.mesh.material.opacity = p.life / 0.4;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        p.mesh.material.dispose();
        this.dashTrailParticles.splice(i, 1);
      }
    }

    if (this.isFeeding) return;

    // Movement direction from input & camera yaw
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (this.keys.forward) moveDir.add(forward);
    if (this.keys.backward) moveDir.sub(forward);
    if (this.keys.right) moveDir.add(right);
    if (this.keys.left) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0.001;
    if (isMoving) {
      moveDir.normalize();

      // Smooth rotate character towards movement direction
      const targetRotation = Math.atan2(moveDir.x, moveDir.z);
      // Interpolate angle
      const currentRot = this.root.rotation.y;
      const diff = Math.atan2(Math.sin(targetRotation - currentRot), Math.cos(targetRotation - currentRot));
      this.root.rotation.y += diff * Math.min(1.0, delta * 12.0);
    }

    // Current movement speed (Vamp Speed vs normal sprint)
    const currentSpeed = this.isDashing ? this.dashSpeed : this.speed;

    // Apply horizontal velocity
    this.velocity.x = moveDir.x * currentSpeed;
    this.velocity.z = moveDir.z * currentSpeed;

    // Super Jump & Aerial Vamp Leap
    if (this.keys.jump) {
      if (this.isGrounded) {
        const isSuper = this.isDashing;
        this.velocity.y = isSuper ? 36.0 : this.jumpForce;
        this.isGrounded = false;
        this.canAirLeap = true;
        audioManager.playJump();
        if (isSuper) {
          this.spawnDashGhost();
        }
      } else if (this.canAirLeap && this.velocity.y < 12.0) {
        // Air Leap boost to reach clock tower balconies!
        this.velocity.y = 28.0;
        this.canAirLeap = false;
        audioManager.playJump();
        this.spawnDashGhost();
      }
      this.keys.jump = false; // consume jump press
    }

    // Apply Gravity
    this.velocity.y -= this.gravity * delta;

    // Move character
    const displacement = this.velocity.clone().multiplyScalar(delta);
    this.root.position.x += displacement.x;
    this.root.position.z += displacement.z;
    this.root.position.y += displacement.y;

    // Ground check & collisions
    this.checkCollisions(colliders);

    // Limb animation (swing arms & legs when walking)
    if (isMoving && this.isGrounded) {
      this.walkCycle += delta * (this.isDashing ? 22 : 10);
      const swing = Math.sin(this.walkCycle) * 0.6;
      this.armL.rotation.x = swing;
      this.armR.rotation.x = -swing;
      this.legL.rotation.x = -swing;
      this.legR.rotation.x = swing;
    } else {
      // Return to idle
      this.armL.rotation.x *= 0.85;
      this.armR.rotation.x *= 0.85;
      this.legL.rotation.x *= 0.85;
      this.legR.rotation.x *= 0.85;
    }

    // Update 3rd-person camera position
    this.updateCamera(delta);
  }

  checkCollisions(colliders) {
    // Town Square Ground level is y = 0
    let groundY = 0;

    // Check elevated platforms (like Clock Tower balconies, gazebo platform, Mystic Grill deck)
    const playerBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(this.root.position.x, this.root.position.y + 1.0, this.root.position.z),
      new THREE.Vector3(1.0, 2.0, 1.0)
    );

    if (colliders && colliders.length > 0) {
      for (const col of colliders) {
        // If above a surface and descending, land on it
        if (
          this.root.position.x >= col.min.x - 0.4 &&
          this.root.position.x <= col.max.x + 0.4 &&
          this.root.position.z >= col.min.z - 0.4 &&
          this.root.position.z <= col.max.z + 0.4
        ) {
          if (this.root.position.y >= col.max.y - 0.6 && col.max.y > groundY) {
            groundY = col.max.y;
          }
        }
      }
    }

    if (this.root.position.y <= groundY) {
      if (!this.isGrounded && this.velocity.y < -5.0) {
        audioManager.playLand();
      }
      this.root.position.y = groundY;
      this.velocity.y = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }
  }

  updateCamera(delta) {
    // Calculate 3rd-person target position behind player
    const targetOffset = new THREE.Vector3(
      Math.sin(this.yaw) * Math.cos(this.pitch) * this.cameraDistance,
      Math.sin(this.pitch) * this.cameraDistance + this.cameraHeight,
      Math.cos(this.yaw) * Math.cos(this.pitch) * this.cameraDistance
    );

    const playerTargetPos = this.root.position.clone();
    playerTargetPos.y += 1.6; // Look at upper chest/head

    const desiredCamPos = playerTargetPos.clone().add(targetOffset);

    // Prevent camera dipping below ground
    if (desiredCamPos.y < 0.6) desiredCamPos.y = 0.6;

    // Smooth camera damping
    this.camera.position.lerp(desiredCamPos, 0.22);
    this.camera.lookAt(playerTargetPos);
  }

  getPosition() {
    return this.root.position;
  }
}
