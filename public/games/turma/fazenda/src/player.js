/* ============================================================
   FAZENDA VALE VERDE 3D - CONTROLE DO JOGADOR E PERSONAGEM 3D
   Fazendeiro 3D com Click-to-Move (Mouse), Teclado WASD e Ação Automática
   ============================================================ */

import * as THREE from 'three';

export class Player {
  constructor(scene, camera, domElement) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;

    // Estado de movimentação
    this.position = new THREE.Vector3(0, 0, 0.5);
    this.velocity = new THREE.Vector3();
    this.targetRotation = 0;
    this.isMoving = false;
    this.isSprinting = false;
    this.speed = 6.0;
    this.sprintMultiplier = 1.5;
    this.isJumping = false;
    this.verticalVelocity = 0;
    this.gravity = -24.0;

    // Destino para Click-to-Move com o Mouse
    this.targetMovePos = null;
    this.pendingAction = null; // Ação automática a executar ao chegar no alvo

    // Modos de câmera: 'thirdPerson' ou 'isometric'
    this.cameraMode = 'thirdPerson';
    this.cameraDistance = 11.0;
    this.cameraAngleH = 0;
    this.cameraAngleV = 0.58; // Ângulo elevado e claro estilo Harvest Moon / Animal Crossing
    this.isDragging = false;
    this.prevMousePos = { x: 0, y: 0 };
    this.mouseDownTime = 0;

    // Ferramenta ativa
    this.currentTool = 'hand'; // 'hand', 'hoe', 'seeds', 'watering-can', 'basket'
    this.toolMeshes = {};
    this.isToolSwinging = false;
    this.toolSwingProgress = 0;

    // Raycaster para cliques e cursor
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Indicador visual de destino do clique
    this.destinationMarker = null;

    // Teclas pressionadas
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      shift: false,
      space: false
    };

    // Joystick virtual para mobile
    this.joystickVector = new THREE.Vector2(0, 0);

    this.createCharacterMesh();
    this.createTileCursor();
    this.createDestinationMarker();
    this.setupInputListeners();
  }

  createCharacterMesh() {
    this.mesh = new THREE.Group();
    this.mesh.position.copy(this.position);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffd1b3, roughness: 0.6 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: 0xdd6b20, roughness: 0.7 });
    const overallsMat = new THREE.MeshStandardMaterial({ color: 0x2b6cb0, roughness: 0.8 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0xd69e2e, roughness: 0.9 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4a2e1b, roughness: 0.8 });

    // Tronco
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.45), shirtMat);
    torso.position.y = 0.95;
    torso.castShadow = true;
    this.mesh.add(torso);

    // Jardineira
    const overalls = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.55, 0.47), overallsMat);
    overalls.position.y = 0.82;
    this.mesh.add(overalls);

    // Pernas
    this.legL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.55), overallsMat);
    this.legL.position.set(-0.2, 0.35, 0);
    this.legR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.55), overallsMat);
    this.legR.position.set(0.2, 0.35, 0);
    this.mesh.add(this.legL, this.legR);

    const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.34), shoeMat);
    bootL.position.set(-0.2, 0.08, 0.04);
    const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.34), shoeMat);
    bootR.position.set(0.2, 0.08, 0.04);
    this.mesh.add(bootL, bootR);

    // Cabeça
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), skinMat);
    head.position.y = 1.6;
    head.castShadow = true;
    this.mesh.add(head);

    // Cabelo
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.34, 10, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x5a3418 })
    );
    hair.position.y = 1.62;
    this.mesh.add(hair);

    // Chapéu de palha
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 1.82, 0);

    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 16), hatMat);
    const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.32, 16), hatMat);
    hatCrown.position.y = 0.18;
    const hatRibbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16),
      new THREE.MeshStandardMaterial({ color: 0x9b2c2c })
    );
    hatRibbon.position.y = 0.08;

    hatGroup.add(hatBrim, hatCrown, hatRibbon);
    this.mesh.add(hatGroup);

    // Braços
    this.armL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6), shirtMat);
    this.armL.position.set(-0.45, 0.95, 0);
    this.armR = new THREE.Group();
    this.armR.position.set(0.45, 1.15, 0);

    const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6), shirtMat);
    armRMesh.position.y = -0.25;
    this.armR.add(armRMesh);

    const handR = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), skinMat);
    handR.position.y = -0.55;
    this.armR.add(handR);

    this.mesh.add(this.armL, this.armR);

    this.createToolModels(this.armR);
    this.scene.add(this.mesh);
  }

  createToolModels(armGroup) {
    // 1. Enxada
    const hoe = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
    );
    handle.position.set(0, -0.6, 0.3);
    handle.rotation.x = Math.PI / 4;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.15, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xa0aec0, metalness: 0.8, roughness: 0.3 })
    );
    blade.position.set(0, -0.2, 0.7);
    blade.rotation.x = Math.PI / 2;
    hoe.add(handle, blade);
    armGroup.add(hoe);
    this.toolMeshes.hoe = hoe;

    // 2. Regador
    const can = new THREE.Group();
    can.position.set(0, -0.6, 0.25);
    const canBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.22, 0.4, 10),
      new THREE.MeshStandardMaterial({ color: 0x3182ce, roughness: 0.4, metalness: 0.3 })
    );
    const spout = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.06, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x2b6cb0 })
    );
    spout.position.set(0, 0.1, 0.25);
    spout.rotation.x = Math.PI / 3;
    can.add(canBody, spout);
    armGroup.add(can);
    this.toolMeshes['watering-can'] = can;

    // 3. Sementes
    const seeds = new THREE.Group();
    seeds.position.set(0, -0.55, 0.2);
    const bag = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xd6bc8e, roughness: 0.9 })
    );
    bag.scale.set(0.9, 1.2, 0.9);
    seeds.add(bag);
    armGroup.add(seeds);
    this.toolMeshes.seeds = seeds;

    // 4. Cesta
    const basket = new THREE.Group();
    basket.position.set(0, -0.6, 0.25);
    const basketMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.18, 0.35, 10),
      new THREE.MeshStandardMaterial({ color: 0x9c4221, roughness: 0.8 })
    );
    basket.add(basketMesh);
    armGroup.add(basket);
    this.toolMeshes.basket = basket;

    this.setTool('hand');
  }

  setTool(toolName) {
    this.currentTool = toolName;
    for (const key in this.toolMeshes) {
      this.toolMeshes[key].visible = (key === toolName);
    }
  }

  createTileCursor() {
    const geo = new THREE.RingGeometry(0.7, 0.85, 16);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });
    this.cursorMesh = new THREE.Mesh(geo, mat);
    this.cursorMesh.rotation.x = -Math.PI / 2;
    this.cursorMesh.position.y = 0.08;
    this.scene.add(this.cursorMesh);
  }

  createDestinationMarker() {
    const geo = new THREE.RingGeometry(0.3, 0.5, 16);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x48bb78,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    this.destinationMarker = new THREE.Mesh(geo, mat);
    this.destinationMarker.rotation.x = -Math.PI / 2;
    this.destinationMarker.position.y = 0.06;
    this.destinationMarker.visible = false;
    this.scene.add(this.destinationMarker);
  }

  showDestination(pos) {
    this.destinationMarker.position.set(pos.x, 0.06, pos.z);
    this.destinationMarker.scale.set(1, 1, 1);
    this.destinationMarker.material.opacity = 0.9;
    this.destinationMarker.visible = true;
  }

  setupInputListeners() {
    // Teclado
    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      this.targetMovePos = null; // Tecla cancela o click-to-move

      switch (e.code) {
        case 'KeyW': case 'ArrowUp': this.keys.forward = true; break;
        case 'KeyS': case 'ArrowDown': this.keys.backward = true; break;
        case 'KeyA': case 'ArrowLeft': this.keys.left = true; break;
        case 'KeyD': case 'ArrowRight': this.keys.right = true; break;
        case 'ShiftLeft': case 'ShiftRight': this.keys.shift = true; break;
        case 'Space':
          if (!this.isJumping) this.jump();
          break;
        case 'Digit1': this.setTool('hand'); break;
        case 'Digit2': this.setTool('hoe'); break;
        case 'Digit3': this.setTool('seeds'); break;
        case 'Digit4': this.setTool('watering-can'); break;
        case 'Digit5': this.setTool('basket'); break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'KeyW': case 'ArrowUp': this.keys.forward = false; break;
        case 'KeyS': case 'ArrowDown': this.keys.backward = false; break;
        case 'KeyA': case 'ArrowLeft': this.keys.left = false; break;
        case 'KeyD': case 'ArrowRight': this.keys.right = false; break;
        case 'ShiftLeft': case 'ShiftRight': this.keys.shift = false; break;
      }
    });

    // MOUSE: Click-to-Move e rotação da câmera com botão direito ou arraste
    this.domElement.addEventListener('mousedown', (e) => {
      this.mouseDownTime = Date.now();
      this.prevMousePos = { x: e.clientX, y: e.clientY };
      if (e.button === 2) {
        this.isDragging = true;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        const deltaX = e.clientX - this.prevMousePos.x;
        const deltaY = e.clientY - this.prevMousePos.y;

        this.cameraAngleH -= deltaX * 0.006;
        this.cameraAngleV = Math.max(0.2, Math.min(1.2, this.cameraAngleV + deltaY * 0.005));

        this.prevMousePos = { x: e.clientX, y: e.clientY };
      }
    });

    window.addEventListener('mouseup', (e) => {
      const clickDuration = Date.now() - this.mouseDownTime;
      const movedDist = Math.hypot(e.clientX - this.prevMousePos.x, e.clientY - this.prevMousePos.y);

      // Se foi um clique rápido sem arrastar, ativa Click-to-Move!
      if (e.button === 0 && clickDuration < 300 && movedDist < 8) {
        this.handleClickToMove(e);
      }
      this.isDragging = false;
    });

    // Zoom
    this.domElement.addEventListener('wheel', (e) => {
      this.cameraDistance = Math.max(5.0, Math.min(18.0, this.cameraDistance + e.deltaY * 0.008));
    }, { passive: true });

    this.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  handleClickToMove(event) {
    const rect = this.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersectPoint = new THREE.Vector3();

    if (this.raycaster.ray.intersectPlane(this.groundPlane, intersectPoint)) {
      this.targetMovePos = intersectPoint.clone();
      this.showDestination(intersectPoint);
    }
  }

  jump() {
    if (!this.isJumping) {
      this.isJumping = true;
      this.verticalVelocity = 8.5;
    }
  }

  swingTool() {
    this.isToolSwinging = true;
    this.toolSwingProgress = 0;
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'thirdPerson' ? 'isometric' : 'thirdPerson';
    return this.cameraMode;
  }

  update(delta, farmSystem, animalSystem, world, onArriveAction) {
    // 1. Movimento pelo Teclado ou Joystick
    const moveDir = new THREE.Vector3(0, 0, 0);

    if (this.keys.forward) moveDir.z += 1; // W anda para frente (em direção à horta no Z+)
    if (this.keys.backward) moveDir.z -= 1;
    if (this.keys.left) moveDir.x -= 1;
    if (this.keys.right) moveDir.x += 1;

    if (this.joystickVector.lengthSq() > 0.05) {
      moveDir.x += this.joystickVector.x;
      moveDir.z += this.joystickVector.y;
    }

    const hasKeyInput = moveDir.lengthSq() > 0.01;

    if (hasKeyInput) {
      this.targetMovePos = null; // Teclado sobrepõe o clique
      this.destinationMarker.visible = false;

      moveDir.normalize();

      const angle = this.cameraAngleH;
      const rotMoveX = moveDir.x * Math.cos(angle) + moveDir.z * Math.sin(angle);
      const rotMoveZ = -moveDir.x * Math.sin(angle) + moveDir.z * Math.cos(angle);

      const curSpeed = this.speed * (this.keys.shift ? this.sprintMultiplier : 1.0);
      this.position.x += rotMoveX * curSpeed * delta;
      this.position.z += rotMoveZ * curSpeed * delta;

      this.targetRotation = Math.atan2(rotMoveX, rotMoveZ);
      this.isMoving = true;
    } else if (this.targetMovePos) {
      // Movimento por Clique (Click-to-Move)
      const toTarget = new THREE.Vector3().subVectors(this.targetMovePos, this.position);
      toTarget.y = 0;
      const dist = toTarget.length();

      if (dist > 0.3) {
        toTarget.normalize();
        this.position.addScaledVector(toTarget, this.speed * delta);
        this.targetRotation = Math.atan2(toTarget.x, toTarget.z);
        this.isMoving = true;

        // Pulso suave no marcador de destino
        const s = 1 + Math.sin(Date.now() * 0.01) * 0.15;
        this.destinationMarker.scale.set(s, s, s);
      } else {
        // Chegou ao destino!
        this.targetMovePos = null;
        this.destinationMarker.visible = false;
        this.isMoving = false;

        // Executa ação contextualmente se estiver em cima do alvo
        if (onArriveAction) {
          onArriveAction();
        }
      }
    } else {
      this.isMoving = false;
    }

    // Animação de passinhos
    if (this.isMoving) {
      const walkCycle = Date.now() * 0.014 * (this.keys.shift ? 1.4 : 1.0);
      this.legL.rotation.x = Math.sin(walkCycle) * 0.6;
      this.legR.rotation.x = -Math.sin(walkCycle) * 0.6;
      this.armL.rotation.x = -Math.sin(walkCycle) * 0.5;
    } else {
      this.legL.rotation.x = 0;
      this.legR.rotation.x = 0;
      this.armL.rotation.x = 0;
    }

    // 2. Gravidade e Pulo
    if (this.isJumping) {
      this.verticalVelocity += this.gravity * delta;
      this.position.y += this.verticalVelocity * delta;
      if (this.position.y <= 0) {
        this.position.y = 0;
        this.isJumping = false;
        this.verticalVelocity = 0;
      }
    }

    // Suaviza a rotação do personagem para a direção do movimento
    this.mesh.rotation.y = THREE.MathUtils.lerp(this.mesh.rotation.y, this.targetRotation, delta * 14);
    this.mesh.position.copy(this.position);

    // 3. Animação de ferramenta
    if (this.isToolSwinging) {
      this.toolSwingProgress += delta * 6;
      const swingAngle = Math.sin(this.toolSwingProgress * Math.PI) * 1.3;
      this.armR.rotation.x = swingAngle;
      if (this.toolSwingProgress >= 1.0) {
        this.isToolSwinging = false;
        this.armR.rotation.x = 0;
      }
    }

    // 4. Cursor de chão
    this.updateTargetCursor(farmSystem, animalSystem, world);

    // 5. Atualiza a Câmera
    this.updateCamera(delta);
  }

  updateTargetCursor(farmSystem, animalSystem, world) {
    const forwardX = Math.sin(this.mesh.rotation.y);
    const forwardZ = Math.cos(this.mesh.rotation.y);
    const targetPoint = new THREE.Vector3(
      this.position.x + forwardX * 1.5,
      0,
      this.position.z + forwardZ * 1.5
    );

    const closestPlot = farmSystem.getClosestPlot(targetPoint, 1.8);
    if (closestPlot) {
      this.cursorMesh.position.set(closestPlot.position.x, 0.12, closestPlot.position.z);
      this.cursorMesh.visible = true;
      this.cursorMesh.scale.set(1.1, 1.1, 1.1);
      return;
    }

    const closestAnimal = animalSystem.getClosestAnimal(this.position, 2.4);
    if (closestAnimal) {
      this.cursorMesh.position.set(closestAnimal.group.position.x, 0.08, closestAnimal.group.position.z);
      this.cursorMesh.visible = true;
      this.cursorMesh.scale.set(0.8, 0.8, 0.8);
      return;
    }

    this.cursorMesh.position.set(targetPoint.x, 0.08, targetPoint.z);
    this.cursorMesh.visible = true;
    this.cursorMesh.scale.set(0.7, 0.7, 0.7);
  }

  updateCamera(delta) {
    if (this.cameraMode === 'isometric') {
      const targetCamPos = new THREE.Vector3(
        this.position.x + 12,
        this.position.y + 14,
        this.position.z - 12
      );
      this.camera.position.lerp(targetCamPos, delta * 6);
      this.camera.lookAt(this.position.x, this.position.y + 1.2, this.position.z);
    } else {
      // Terceira pessoa elevada olhando para a fazenda
      const camX = this.position.x + Math.sin(this.cameraAngleH) * Math.cos(this.cameraAngleV) * this.cameraDistance;
      const camY = this.position.y + Math.sin(this.cameraAngleV) * this.cameraDistance + 1.2;
      const camZ = this.position.z - Math.cos(this.cameraAngleH) * Math.cos(this.cameraAngleV) * this.cameraDistance;

      const targetCamPos = new THREE.Vector3(camX, Math.max(camY, 2.5), camZ);
      this.camera.position.lerp(targetCamPos, delta * 10);
      this.camera.lookAt(this.position.x, this.position.y + 1.2, this.position.z);
    }
  }
}
