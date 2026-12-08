/**
 * BlockParkour 3D - Modelo do Jogador e Controlador de Parkour
 * Avatar voxel carismático feito com mini blocos, animações procedurais e câmera fluida.
 */

import * as THREE from 'three';
import { sound } from './audio.js';

export class Player {
  constructor(scene, camera) {
    this.scene = scene;
    this.camera = camera;

    // Dimensões do colisor
    this.width = 0.65;
    this.height = 1.35;
    this.depth = 0.65;

    // Estado físico
    this.position = new THREE.Vector3(0, 5, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.moveSpeed = 7.5;
    this.sprintSpeed = 11.2;
    this.jumpForce = 13.0;
    this.isGrounded = false;
    this.currentPlatform = null;

    // Mecânicas de Game Feel (Coyote Time & Jump Buffering)
    this.coyoteTime = 0.15;
    this.coyoteTimer = 0;
    this.jumpBufferTime = 0.15;
    this.jumpBufferTimer = 0;
    this.jumpKeyHeld = false;

    // Câmera & Orientação
    this.yaw = 0; // Rotação horizontal (radianos)
    this.pitch = 0.25; // Rotação vertical (radianos)
    this.cameraDistance = 4.2;
    this.cameraMode = 'THIRD_PERSON'; // 'THIRD_PERSON' | 'FIRST_PERSON'
    this.cameraTarget = new THREE.Vector3();

    // Animações Procedurais
    this.walkCycle = 0;
    this.squashStretch = 1.0;
    this.leanAngle = 0;

    // Checkpoint
    this.spawnPoint = new THREE.Vector3(0, 5, 0);

    // Constrói malha voxel 3D do personagem
    this.mesh = this.buildVoxelCharacter();
    this.scene.add(this.mesh);

    // Sombra circular projetada para auxiliar a precisão dos saltos
    this.shadowBlob = this.createShadowBlob();
    this.scene.add(this.shadowBlob);
  }

  /**
   * Constrói avatar estilizado de mini bloquinhos
   */
  buildVoxelCharacter() {
    const group = new THREE.Group();

    // Materiais vibrantes para o mini avatar
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdbac, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x4a2810, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.6 }); // Azul esportivo
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 }); // Jeans escuro
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 }); // Tênis vermelho
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Pivot central para animação de squash & stretch
    this.visualPivot = new THREE.Group();
    group.add(this.visualPivot);

    // 1. Cabeça (Cubo Voxel)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.05, 0);

    const headGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    const headMesh = new THREE.Mesh(headGeo, skinMat);
    headMesh.castShadow = true;
    headGroup.add(headMesh);

    // Cabelo / Boné estilizado
    const hairGeo = new THREE.BoxGeometry(0.44, 0.16, 0.44);
    const hairMesh = new THREE.Mesh(hairGeo, hairMat);
    hairMesh.position.set(0, 0.16, 0);
    hairMesh.castShadow = true;
    headGroup.add(hairMesh);

    // Olhos e Pupilas (Pixel eyes)
    [-0.1, 0.1].forEach(x => {
      const eyeWhite = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.02), whiteMat);
      eyeWhite.position.set(x, 0.02, 0.22);
      const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.025), eyeMat);
      pupil.position.set(x, 0.02, 0.225);
      headGroup.add(eyeWhite);
      headGroup.add(pupil);
    });

    this.head = headGroup;
    this.visualPivot.add(headGroup);

    // 2. Tronco / Corpo
    const torsoGeo = new THREE.BoxGeometry(0.46, 0.48, 0.28);
    this.torso = new THREE.Mesh(torsoGeo, shirtMat);
    this.torso.position.set(0, 0.66, 0);
    this.torso.castShadow = true;
    this.visualPivot.add(this.torso);

    // 3. Braços
    const armGeo = new THREE.BoxGeometry(0.14, 0.44, 0.16);

    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.32, 0.85, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, shirtMat);
    leftArmMesh.position.set(0, -0.2, 0);
    leftArmMesh.castShadow = true;
    this.leftArm.add(leftArmMesh);
    this.visualPivot.add(this.leftArm);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.32, 0.85, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, shirtMat);
    rightArmMesh.position.set(0, -0.2, 0);
    rightArmMesh.castShadow = true;
    this.rightArm.add(rightArmMesh);
    this.visualPivot.add(this.rightArm);

    // 4. Pernas e Tênis
    const legGeo = new THREE.BoxGeometry(0.18, 0.42, 0.2);
    const shoeGeo = new THREE.BoxGeometry(0.19, 0.12, 0.26);

    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.13, 0.44, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, pantsMat);
    leftLegMesh.position.set(0, -0.18, 0);
    leftLegMesh.castShadow = true;
    const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
    leftShoe.position.set(0, -0.34, 0.03);
    leftShoe.castShadow = true;
    this.leftLeg.add(leftLegMesh);
    this.leftLeg.add(leftShoe);
    this.visualPivot.add(this.leftLeg);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.13, 0.44, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, pantsMat);
    rightLegMesh.position.set(0, -0.18, 0);
    rightLegMesh.castShadow = true;
    const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rightShoe.position.set(0, -0.34, 0.03);
    rightShoe.castShadow = true;
    this.rightLeg.add(rightLegMesh);
    this.rightLeg.add(rightShoe);
    this.visualPivot.add(this.rightLeg);

    return group;
  }

  createShadowBlob() {
    const geo = new THREE.PlaneGeometry(0.8, 0.8);
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.3)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.03;
    return mesh;
  }

  setSpawn(x, y, z) {
    this.spawnPoint.set(x, y, z);
    this.respawn();
  }

  respawn() {
    this.position.copy(this.spawnPoint);
    this.velocity.set(0, 0, 0);
    this.mesh.position.copy(this.position);
    this.isGrounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'THIRD_PERSON' ? 'FIRST_PERSON' : 'THIRD_PERSON';
    this.mesh.visible = (this.cameraMode === 'THIRD_PERSON');
    return this.cameraMode;
  }

  /**
   * Processa entrada de controles (teclado / touch) e física
   */
  update(dt, inputState, physicsEngine) {
    // 1. Processamento de Coyote Time & Jump Buffering
    if (this.isGrounded) {
      this.coyoteTimer = this.coyoteTime;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (inputState.jumpPressed) {
      this.jumpBufferTimer = this.jumpBufferTime;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }
    this.jumpKeyHeld = inputState.jumpHeld;

    // Salto ativado se buffer e coyote time estiverem válidos
    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.velocity.y = this.jumpForce;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.isGrounded = false;
      this.squashStretch = 1.35; // Estica ao pular
      sound.playJump();
    }

    // Pulo de altura variável: se soltou a tecla de pulo enquanto subia, reduz velocidade
    if (!this.jumpKeyHeld && this.velocity.y > 4.0) {
      this.velocity.y *= 0.88;
    }

    // Gravidade
    if (!this.isGrounded) {
      this.velocity.y += physicsEngine.gravity * dt;
      if (this.velocity.y < physicsEngine.terminalVelocity) {
        this.velocity.y = physicsEngine.terminalVelocity;
      }
    }

    // 2. Movimentação Horizontal orientada pela câmera
    const currentSpeed = inputState.sprintHeld ? this.sprintSpeed : this.moveSpeed;

    // Vetores de direção relativos ao ângulo de visão da câmera (yaw)
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    const moveDir = new THREE.Vector3();
    if (inputState.moveForward) moveDir.add(forward);
    if (inputState.moveBackward) moveDir.sub(forward);
    if (inputState.moveRight) moveDir.add(right);
    if (inputState.moveLeft) moveDir.sub(right);

    // Suporte a joystick touch analógico
    if (inputState.stickVector && (inputState.stickVector.x !== 0 || inputState.stickVector.y !== 0)) {
      moveDir.addScaledVector(right, inputState.stickVector.x);
      moveDir.addScaledVector(forward, -inputState.stickVector.y);
    }

    const hasInput = moveDir.lengthSq() > 0.01;
    if (hasInput) {
      moveDir.normalize();
      // Aceleração ágil
      const targetVelX = moveDir.x * currentSpeed;
      const targetVelZ = moveDir.z * currentSpeed;
      const accelFactor = this.isGrounded ? 18.0 : 9.0;
      this.velocity.x += (targetVelX - this.velocity.x) * Math.min(1.0, accelFactor * dt);
      this.velocity.z += (targetVelZ - this.velocity.z) * Math.min(1.0, accelFactor * dt);

      // Rotaciona personagem suavemente para a direção do movimento
      const targetAngle = Math.atan2(moveDir.x, moveDir.z);
      let diff = targetAngle - this.mesh.rotation.y;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      this.mesh.rotation.y += diff * Math.min(1.0, 16.0 * dt);
    } else {
      // Fricção para parar sem escorregar como sabão
      const friction = this.isGrounded ? 16.0 : 4.0;
      this.velocity.x += (0 - this.velocity.x) * Math.min(1.0, friction * dt);
      this.velocity.z += (0 - this.velocity.z) * Math.min(1.0, friction * dt);
    }

    // 3. Atualização de Física
    const prevGrounded = this.isGrounded;
    const colResult = physicsEngine.updatePlayer(this, dt);
    this.isGrounded = colResult.grounded;

    // Game feel: Som de aterrissagem + squash ao tocar o chão
    if (!prevGrounded && this.isGrounded) {
      this.squashStretch = 0.72; // Achata suavemente no impacto
      sound.playLand();
    }

    // Blocos especiais
    if (colResult.touchedSpecialBlock) {
      const type = colResult.touchedSpecialBlock.type;
      if (type === 'BOUNCE') {
        this.velocity.y = 20.5; // Super pulo da mola!
        this.isGrounded = false;
        this.squashStretch = 1.45;
        sound.playSpringBounce();
      } else if (type === 'BOOST') {
        // Nitro: empurra na direção atual ou para frente
        const boostDir = hasInput ? moveDir : forward;
        this.velocity.x = boostDir.x * 22.0;
        this.velocity.z = boostDir.z * 22.0;
        this.velocity.y = 7.0;
        sound.playSpeedBoost();
      } else if (type === 'LAVA') {
        sound.playFallOrLava();
        this.respawn();
        return { died: true, reason: 'lava' };
      }
    }

    // Queda no abismo
    if (this.position.y < -25.0) {
      sound.playFallOrLava();
      this.respawn();
      return { died: true, reason: 'void' };
    }

    // 4. Animações Procedurais dos Membros
    this.updateAnimations(dt, hasInput);

    // 5. Atualização da Câmera
    this.updateCamera(dt);

    // 6. Atualização do Mesh e Sombra
    this.mesh.position.copy(this.position);
    this.shadowBlob.position.set(this.position.x, Math.max(-10, this.position.y - 0.05), this.position.z);
    // Encolhe sombra conforme o jogador sobe
    const heightAboveGround = this.isGrounded ? 0 : Math.max(0, this.position.y - (colResult.standingPlatform ? colResult.standingPlatform.maxY : 0));
    const shadowScale = Math.max(0.3, 1.0 - heightAboveGround * 0.15);
    this.shadowBlob.scale.set(shadowScale, shadowScale, 1);

    return { died: false, touchedSpecialBlock: colResult.touchedSpecialBlock };
  }

  updateAnimations(dt, hasInput) {
    // Retorno suave de squash & stretch ao normal (1.0)
    this.squashStretch += (1.0 - this.squashStretch) * Math.min(1.0, 12.0 * dt);
    this.visualPivot.scale.set(
      1 / Math.sqrt(this.squashStretch),
      this.squashStretch,
      1 / Math.sqrt(this.squashStretch)
    );

    const horizontalSpeed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);

    if (this.isGrounded && hasInput && horizontalSpeed > 0.5) {
      // Ciclo de corrida
      this.walkCycle += dt * horizontalSpeed * 3.2;

      // Balanço de braços e pernas
      const legAngle = Math.sin(this.walkCycle) * 0.75;
      const armAngle = Math.cos(this.walkCycle) * 0.75;

      this.leftLeg.rotation.x = legAngle;
      this.rightLeg.rotation.x = -legAngle;
      this.leftArm.rotation.x = -armAngle;
      this.rightArm.rotation.x = armAngle;

      // Balanço sutil do tronco e cabeça (bobbing)
      this.visualPivot.position.y = Math.abs(Math.sin(this.walkCycle * 2)) * 0.08;
      this.head.rotation.y = Math.sin(this.walkCycle) * 0.08;
    } else if (!this.isGrounded) {
      // Postura no ar: pernas levemente recolhidas e braços erguidos
      this.leftLeg.rotation.x = 0.3;
      this.rightLeg.rotation.x = -0.2;
      this.leftArm.rotation.x = -1.1;
      this.rightArm.rotation.x = -1.1;
      this.visualPivot.position.y = 0;
    } else {
      // Parado (Idle): respiração suave
      this.walkCycle += dt * 3.0;
      const idleBob = Math.sin(this.walkCycle) * 0.02;
      this.leftLeg.rotation.x *= 0.8;
      this.rightLeg.rotation.x *= 0.8;
      this.leftArm.rotation.x *= 0.8;
      this.rightArm.rotation.x *= 0.8;
      this.visualPivot.position.y = idleBob;
      this.head.rotation.y *= 0.8;
    }
  }

  updateCamera(dt) {
    const eyeHeight = 1.15;
    const target = this.cameraTarget;

    if (this.cameraMode === 'FIRST_PERSON') {
      target.set(this.position.x, this.position.y + eyeHeight, this.position.z);
      this.camera.position.copy(target);

      // Câmera olha na direção do Yaw e Pitch
      const lookDir = new THREE.Vector3(
        -Math.sin(this.yaw) * Math.cos(this.pitch),
        Math.sin(this.pitch),
        -Math.cos(this.yaw) * Math.cos(this.pitch)
      );
      this.camera.lookAt(target.clone().add(lookDir));
    } else {
      // THIRD_PERSON Câmera suave tipo Obby / Mario 3D
      const lookCenter = new THREE.Vector3(
        this.position.x,
        this.position.y + 0.9,
        this.position.z
      );

      // Posição desejada da câmera orbitando atrás do jogador
      const camOffset = new THREE.Vector3(
        Math.sin(this.yaw) * Math.cos(this.pitch) * this.cameraDistance,
        Math.sin(this.pitch) * this.cameraDistance + 0.5,
        Math.cos(this.yaw) * Math.cos(this.pitch) * this.cameraDistance
      );

      const desiredCamPos = lookCenter.clone().add(camOffset);

      // Suavização do movimento da câmera (damping)
      this.camera.position.lerp(desiredCamPos, Math.min(1.0, 16.0 * dt));
      this.camera.lookAt(lookCenter);
    }
  }

  handleMouseLook(deltaX, deltaY, sensitivity = 0.0028) {
    this.yaw -= deltaX * sensitivity;
    this.pitch -= deltaY * sensitivity;

    // Limites de inclinação vertical (pitch)
    const maxPitch = Math.PI / 2.3;
    const minPitch = -Math.PI / 4.0;
    this.pitch = Math.max(minPitch, Math.min(maxPitch, this.pitch));
  }

  zoomCamera(delta) {
    this.cameraDistance = Math.max(1.8, Math.min(8.5, this.cameraDistance + delta * 0.003));
  }
}
