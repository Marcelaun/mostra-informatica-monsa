import * as THREE from 'three';
import { BLOCK_TYPES, ALL_BLOCKS_INFO, DEFAULT_HOTBAR } from './textures.js';
import { soundManager } from './audio.js';

export class Player {
  constructor(camera, scene, world, physics, particles, materials, jutsus) {
    this.camera = camera;
    this.scene = scene;
    this.world = world;
    this.physics = physics;
    this.particles = particles;
    this.materials = materials;
    this.jutsus = jutsus;

    this.position = new THREE.Vector3().copy(world.spawnPoint);
    this.velocity = new THREE.Vector3(0, 0, 0);

    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false,
      sprint: false,
      flyUp: false,
      flyDown: false
    };

    this.isGrounded = false;
    this.walkSpeed = 5.6;
    this.sprintSpeed = 9.2;
    this.jumpForce = 8.6;

    // Modo Criativo: Voo Livre
    this.isFlying = false;
    this.flySpeed = 16.0;

    // Rotação da Câmera
    this.yaw = 0;
    this.pitch = 0;
    this.sensitivity = 0.0022;

    // Hotbar dinâmica (9 slots carregados do DEFAULT_HOTBAR)
    this.hotbarSlots = [...DEFAULT_HOTBAR];
    this.selectedSlot = 0;

    // Raycaster para seleção de blocos
    this.raycaster = new THREE.Raycaster();
    this.raycaster.far = 6.0;
    this.targetBlock = null;

    this.highlightBox = this.createHighlightBox();
    this.scene.add(this.highlightBox);

    // Mão 3D e bloco segurado
    this.heldBlockMesh = null;
    this.handGroup = new THREE.Group();
    this.camera.add(this.handGroup);
    this.handSwing = 0;
    this.isSwinging = false;
    this.walkCycle = 0;
    this.stepTimer = 0;

    this.isLocked = false;

    this.setupInputs();
    this.updateHeldBlock();
  }

  createHighlightBox() {
    const geom = new THREE.BoxGeometry(1.004, 1.004, 1.004);
    const edges = new THREE.EdgesGeometry(geom);
    const mat = new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2, transparent: true, opacity: 0.65 });
    const wireframe = new THREE.LineSegments(edges, mat);
    wireframe.visible = false;
    return wireframe;
  }

  setupInputs() {
    window.addEventListener('keydown', (e) => {
      // Menu Criativo (tecla E)
      if (e.code === 'KeyE') {
        if (this.onToggleCreativeMenu) {
          this.onToggleCreativeMenu();
          return;
        }
      }

      // Alternar Modo Voo Criativo (tecla G)
      if (e.code === 'KeyG') {
        this.isFlying = !this.isFlying;
        this.velocity.set(0, 0, 0);
        if (this.onFlyModeChange) this.onFlyModeChange(this.isFlying);
        return;
      }

      // Jutsus do Naruto Jedi X
      if (this.isLocked && this.jutsus) {
        if (e.code === 'KeyC') {
          this.jutsus.startChargingChakra();
          return;
        }
        if (e.code === 'KeyR') {
          this.triggerSwing();
          this.jutsus.castRasengan();
          return;
        }
        if (e.code === 'KeyV') {
          this.triggerSwing();
          this.jutsus.castKaton();
          return;
        }
        if (e.code === 'KeyX') {
          this.triggerSwing();
          this.jutsus.castChidori(this);
          return;
        }
        if (e.code === 'KeyZ') {
          this.jutsus.toggleKuramaMode();
          return;
        }
        if (e.code === 'KeyQ') {
          this.triggerSwing();
          this.jutsus.throwKunai();
          return;
        }
      }

      switch (e.code) {
        case 'KeyW': case 'ArrowUp':
          this.keys.forward = true;
          break;
        case 'KeyS': case 'ArrowDown':
          this.keys.backward = true;
          break;
        case 'KeyA': case 'ArrowLeft':
          this.keys.left = true;
          break;
        case 'KeyD': case 'ArrowRight':
          this.keys.right = true;
          break;
        case 'Space':
          this.keys.jump = true;
          this.keys.flyUp = true;
          break;
        case 'ShiftLeft': case 'ShiftRight':
          this.keys.sprint = true;
          this.keys.flyDown = true;
          break;
        case 'Digit1': case 'Digit2': case 'Digit3':
        case 'Digit4': case 'Digit5': case 'Digit6':
        case 'Digit7': case 'Digit8': case 'Digit9':
          const slot = parseInt(e.code.replace('Digit', '')) - 1;
          this.selectSlot(slot);
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyC' && this.jutsus) {
        this.jutsus.stopChargingChakra();
      }

      switch (e.code) {
        case 'KeyW': case 'ArrowUp':
          this.keys.forward = false;
          break;
        case 'KeyS': case 'ArrowDown':
          this.keys.backward = false;
          break;
        case 'KeyA': case 'ArrowLeft':
          this.keys.left = false;
          break;
        case 'KeyD': case 'ArrowRight':
          this.keys.right = false;
          break;
        case 'Space':
          this.keys.jump = false;
          this.keys.flyUp = false;
          break;
        case 'ShiftLeft': case 'ShiftRight':
          this.keys.sprint = false;
          this.keys.flyDown = false;
          break;
      }
    });

    window.addEventListener('wheel', (e) => {
      if (!this.isLocked) return;
      if (e.deltaY > 0) {
        this.selectSlot((this.selectedSlot + 1) % 9);
      } else {
        this.selectSlot((this.selectedSlot + 8) % 9);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isLocked) return;
      this.yaw -= e.movementX * this.sensitivity;
      this.pitch -= e.movementY * this.sensitivity;

      const maxPitch = Math.PI / 2 - 0.02;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    });

    window.addEventListener('mousedown', (e) => {
      if (!this.isLocked) return;
      this.triggerSwing();

      if (e.button === 0) {
        this.breakBlock();
      } else if (e.button === 2) {
        this.placeBlock();
      }
    });

    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  selectSlot(index) {
    if (index >= 0 && index < 9 && index !== this.selectedSlot) {
      this.selectedSlot = index;
      soundManager.playSelect();
      this.updateHeldBlock();
      if (this.onSlotChange) this.onSlotChange(index);
    }
  }

  // Substitui o bloco da hotbar (via Menu Criativo)
  setSlotBlock(slotIndex, blockType) {
    if (slotIndex >= 0 && slotIndex < 9) {
      this.hotbarSlots[slotIndex] = blockType;
      if (this.selectedSlot === slotIndex) {
        this.updateHeldBlock();
      }
      if (this.onHotbarChange) this.onHotbarChange(slotIndex, blockType);
    }
  }

  getSelectedBlockType() {
    return this.hotbarSlots[this.selectedSlot];
  }

  updateHeldBlock() {
    if (this.heldBlockMesh) {
      this.handGroup.remove(this.heldBlockMesh);
      if (this.heldBlockMesh.geometry) this.heldBlockMesh.geometry.dispose();
    }

    const type = this.getSelectedBlockType();
    const material = this.materials[type] || this.materials[BLOCK_TYPES.STONE];
    const geom = new THREE.BoxGeometry(0.35, 0.35, 0.35);

    this.heldBlockMesh = new THREE.Mesh(geom, material);
    this.heldBlockMesh.position.set(0.48, -0.42, -0.72);
    this.heldBlockMesh.rotation.set(0.2, -0.4, 0.1);
    this.handGroup.add(this.heldBlockMesh);
  }

  triggerSwing() {
    this.isSwinging = true;
    this.handSwing = 0;
  }

  updateRaycast() {
    this.raycaster.setFromCamera({ x: 0, y: 0 }, this.camera);
    const targets = this.world.getRaycastTargets();
    const intersects = this.raycaster.intersectObjects(targets, false);

    if (intersects.length > 0) {
      const hit = intersects[0];
      const instancedMesh = hit.object;
      const instanceId = hit.instanceId;

      if (instancedMesh.userData && instancedMesh.userData.blockList) {
        const block = instancedMesh.userData.blockList[instanceId];
        if (block) {
          const normal = hit.face.normal.clone();
          this.targetBlock = {
            x: block.x,
            y: block.y,
            z: block.z,
            normal: normal,
            type: instancedMesh.userData.blockType
          };

          this.highlightBox.position.set(block.x + 0.5, block.y + 0.5, block.z + 0.5);
          this.highlightBox.visible = true;
          return;
        }
      }
    }

    this.targetBlock = null;
    this.highlightBox.visible = false;
  }

  breakBlock() {
    if (!this.targetBlock) return;
    const { x, y, z, type } = this.targetBlock;

    soundManager.playBreak();

    const info = ALL_BLOCKS_INFO.find((b) => b.id === type);
    const colorHex = info ? parseInt(info.color.replace('#', '0x'), 16) : 0x888888;
    this.particles.spawnBlockBreak(new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5), colorHex, 20);

    this.world.removeBlock(x, y, z);
    this.updateRaycast();
  }

  placeBlock() {
    if (!this.targetBlock) return;
    const { x, y, z, normal } = this.targetBlock;

    const nx = Math.round(x + normal.x);
    const ny = Math.round(y + normal.y);
    const nz = Math.round(z + normal.z);

    const playerMinX = this.position.x - this.physics.playerRadius;
    const playerMaxX = this.position.x + this.physics.playerRadius;
    const playerMinY = this.position.y;
    const playerMaxY = this.position.y + this.physics.playerHeight;
    const playerMinZ = this.position.z - this.physics.playerRadius;
    const playerMaxZ = this.position.z + this.physics.playerRadius;

    if (
      nx + 1 > playerMinX && nx < playerMaxX &&
      ny + 1 > playerMinY && ny < playerMaxY &&
      nz + 1 > playerMinZ && nz < playerMaxZ
    ) {
      return;
    }

    const typeToPlace = this.getSelectedBlockType();
    soundManager.playPlace();
    this.world.placeBlock(nx, ny, nz, typeToPlace);
    this.updateRaycast();
  }

  update(delta) {
    if (!this.isLocked) return;

    const sinYaw = Math.sin(this.yaw);
    const cosYaw = Math.cos(this.yaw);

    const forwardDir = new THREE.Vector3(-sinYaw, 0, -cosYaw);
    const rightDir = new THREE.Vector3(cosYaw, 0, -sinYaw);

    const moveVector = new THREE.Vector3(0, 0, 0);
    if (this.keys.forward) moveVector.add(forwardDir);
    if (this.keys.backward) moveVector.sub(forwardDir);
    if (this.keys.right) moveVector.add(rightDir);
    if (this.keys.left) moveVector.sub(rightDir);

    const isMoving = moveVector.lengthSq() > 0;
    if (isMoving) moveVector.normalize();

    // Boost do Modo Kurama
    const isKurama = this.jutsus && this.jutsus.kuramaMode;
    const kuramaSpeedMult = isKurama ? 1.7 : 1.0;
    const kuramaJumpMult = isKurama ? 1.5 : 1.0;

    if (this.isFlying) {
      // Movimento de Voo Livre no Criativo
      const flySpeed = this.flySpeed * (this.keys.sprint ? 1.8 : 1.0) * kuramaSpeedMult;
      this.velocity.x = moveVector.x * flySpeed;
      this.velocity.z = moveVector.z * flySpeed;
      this.velocity.y = 0;

      if (this.keys.flyUp) this.velocity.y = flySpeed * 0.8;
      if (this.keys.flyDown) this.velocity.y = -flySpeed * 0.8;

      this.position.addScaledVector(this.velocity, delta);
      this.isGrounded = false;
    } else {
      // Movimento com Física Terrestre
      const currentSpeed = (this.keys.sprint ? this.sprintSpeed : this.walkSpeed) * kuramaSpeedMult;
      const accel = this.isGrounded ? 15 : 6;
      this.velocity.x += (moveVector.x * currentSpeed - this.velocity.x) * Math.min(1, accel * delta);
      this.velocity.z += (moveVector.z * currentSpeed - this.velocity.z) * Math.min(1, accel * delta);

      if (this.keys.jump && this.isGrounded) {
        this.velocity.y = this.jumpForce * kuramaJumpMult;
        this.isGrounded = false;
      }

      const physicsResult = this.physics.update(this.position, this.velocity, delta);
      this.isGrounded = physicsResult.isGrounded;
    }

    if (this.position.y < -20) {
      this.position.copy(this.world.spawnPoint);
      this.velocity.set(0, 0, 0);
    }

    if (this.isGrounded && isMoving && !this.isFlying) {
      this.stepTimer += delta * (this.keys.sprint ? 1.5 : 1.0);
      if (this.stepTimer >= 0.38) {
        soundManager.playStep();
        this.stepTimer = 0;
      }
    } else {
      this.stepTimer = 0.25;
    }

    this.camera.position.set(
      this.position.x,
      this.position.y + this.physics.eyeHeight,
      this.position.z
    );

    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);

    if (this.isSwinging) {
      this.handSwing += delta * 12;
      if (this.handSwing >= Math.PI) {
        this.handSwing = 0;
        this.isSwinging = false;
      }
    }

    if (this.heldBlockMesh) {
      const swingRot = Math.sin(this.handSwing) * 0.45;
      const swingZ = -Math.sin(this.handSwing) * 0.15;

      let bobX = 0;
      let bobY = 0;
      if (isMoving && this.isGrounded && !this.isFlying) {
        this.walkCycle += delta * (this.keys.sprint ? 12 : 8);
        bobX = Math.cos(this.walkCycle) * 0.03;
        bobY = Math.abs(Math.sin(this.walkCycle)) * 0.03;
      } else {
        this.walkCycle = 0;
      }

      this.heldBlockMesh.position.set(
        0.48 + bobX,
        -0.42 + bobY - swingRot * 0.3,
        -0.72 + swingZ
      );
      this.heldBlockMesh.rotation.set(
        0.2 + swingRot,
        -0.4 - swingRot * 0.5,
        0.1 + swingRot * 0.2
      );
    }

    this.updateRaycast();
  }
}
