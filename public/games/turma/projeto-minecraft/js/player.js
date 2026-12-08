/**
 * Controlador do Jogador, Física AABB, Câmera em Primeira Pessoa
 * e Raycasting Voxel (DDA) para Minerar e Construir
 */

class Player {
  constructor(camera, scene, world, soundSystem, particleSystem) {
    this.camera = camera;
    this.scene = scene;
    this.world = world;
    this.sound = soundSystem;
    this.particles = particleSystem;

    // Dimensões do Jogador (Minecraft padrão)
    this.width = 0.6;
    this.height = 1.8;
    this.eyeHeight = 1.62;

    // Posição e Velocidade
    this.position = new THREE.Vector3(0, 26, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.onGround = false;
    this.isFlying = false;
    this.isSprinting = false;

    // Modo de Jogo e Sobrevivência
    this.gameMode = 'survival'; // 'survival' ou 'creative'
    this.health = 20;
    this.maxHealth = 20;
    this.hunger = 20;
    this.air = 20;
    this.fallDistance = 0;
    this.isDead = false;
    this.drownTimer = 0;
    this.regenTimer = 0;

    // Estado na Água
    this.inWater = false;
    this.wasInWater = false;
    this.isUnderwater = false;
    this.swimTimer = 0;

    // Rotação da câmera (Euler pitch/yaw)
    this.pitch = 0; // Olhar para cima/baixo (-PI/2 até PI/2)
    this.yaw = 0;   // Olhar para os lados

    // Controles
    this.keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      jump: false,
      sneak: false
    };

    this.selectedBlock = BLOCKS.GRASS;
    this.isPointerLocked = false;
    this.reachDistance = 5.5;

    // Temporizador de passos
    this.stepDistance = 0;

    // Alvo atual do raycast
    this.target = null; // { block: {x,y,z}, face: {x,y,z, normal} }

    // Cria wireframe seletor de bloco
    this.createTargetHighlight();

    // Cria mão / item em primeira pessoa (Viewmodel)
    this.createHandModel();

    // Registra eventos de teclado e mouse
    this.initEventListeners();

    // Posiciona o jogador com segurança na superfície
    this.teleportToSpawn();
  }

  createTargetHighlight() {
    const geo = new THREE.BoxGeometry(1.005, 1.005, 1.005);
    const edges = new THREE.EdgesGeometry(geo);
    this.highlightBox = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 })
    );
    this.highlightBox.visible = false;
    this.scene.add(this.highlightBox);
  }

  // Cria a mão do jogador segurando o bloco ativo, espada ou picareta 3D
  createHandModel() {
    this.handRoot = new THREE.Group();

    // 1. Mini bloco cúbico na mão (para blocos comuns)
    const geo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
    this.handMaterial = new THREE.MeshLambertMaterial({
      map: this.world.atlasTexture,
      roughness: 0.8
    });
    this.heldBlockMesh = new THREE.Mesh(geo, this.handMaterial);
    this.heldBlockMesh.position.set(0.42, -0.38, -0.7);
    this.heldBlockMesh.rotation.set(0.3, -0.5, 0.2);
    this.handRoot.add(this.heldBlockMesh);

    // 2. Modelo de Espada em Primeira Pessoa (Plane pixel-art em 45 graus)
    const swordGeo = new THREE.PlaneGeometry(0.68, 0.68);
    this.swordMaterial = new THREE.MeshLambertMaterial({
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide
    });
    this.heldSwordMesh = new THREE.Mesh(swordGeo, this.swordMaterial);
    this.heldSwordMesh.position.set(0.40, -0.32, -0.62);
    this.heldSwordMesh.rotation.set(0.1, -0.3, 0.65);
    this.heldSwordMesh.visible = false;
    this.handRoot.add(this.heldSwordMesh);

    // 3. Modelo 3D Real GLB da Picareta de Diamante do Sketchfab
    this.pickaxe3DGroup = new THREE.Group();
    this.pickaxe3DGroup.position.set(0.38, -0.28, -0.58);
    this.pickaxe3DGroup.rotation.set(0.15, -0.4, 0.45);
    this.pickaxe3DGroup.visible = false;
    this.handRoot.add(this.pickaxe3DGroup);

    this.loadPickaxe3DModel();

    this.camera.add(this.handRoot);
    this.scene.add(this.camera);

    this.swingProgress = 0;
    this.isSwinging = false;
  }

  // Carrega o modelo 3D GLB da Picareta de Diamante
  loadPickaxe3DModel() {
    if (typeof THREE.GLTFLoader === 'function') {
      const loader = new THREE.GLTFLoader();
      loader.load('assets/models/tools/diamond_pickaxe.glb', (gltf) => {
        const model = gltf.scene;

        // Centraliza a geometria da picareta e normaliza escala
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        model.position.x -= center.x;
        model.position.y -= center.y;
        model.position.z -= center.z;

        const maxDim = Math.max(size.x, size.y, size.z);
        const s = 0.58 / (maxDim || 1);
        model.scale.set(s, s, s);

        // Suaviza materiais e sombreamento
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.roughness = 0.4;
              child.material.metalness = 0.1;
            }
          }
        });

        this.pickaxe3DGroup.add(model);
        this.pickaxeLoaded = true;

        // Atualiza caso a picareta já esteja em mãos
        this.updateHeldBlockTexture();
      }, undefined, (err) => {
        console.warn('Aviso: Carregando picareta com fallback procedural:', err);
      });
    }
  }

  updateHeldBlockTexture() {
    const def = this.world.blockManager.getDefinition(this.selectedBlock);
    if (!def) return;

    if (def.isTool && def.toolType === 'pickaxe') {
      this.heldBlockMesh.visible = false;
      this.heldSwordMesh.visible = false;
      if (this.pickaxe3DGroup) {
        this.pickaxe3DGroup.visible = true;
      }
    } else if (def.isWeapon) {
      this.heldBlockMesh.visible = false;
      this.heldSwordMesh.visible = true;
      if (this.pickaxe3DGroup) {
        this.pickaxe3DGroup.visible = false;
      }
      const texKey = def.faces.all;
      const tex = this.world.blockManager.textures[texKey];
      if (tex) {
        this.swordMaterial.map = tex;
        this.swordMaterial.needsUpdate = true;
      }
    } else {
      this.heldBlockMesh.visible = true;
      this.heldSwordMesh.visible = false;
      if (this.pickaxe3DGroup) {
        this.pickaxe3DGroup.visible = false;
      }
      const texKey = def.faces.side || def.faces.all || def.faces.top;
      const tex = this.world.blockManager.textures[texKey];
      if (tex) {
        this.heldBlockMesh.material.map = tex;
        this.heldBlockMesh.material.needsUpdate = true;
      }
    }
  }

  triggerSwing() {
    this.isSwinging = true;
    this.swingProgress = 0;
  }

  updateHandAnimation(delta) {
    if (!this.handRoot) return;

    if (this.isSwinging) {
      this.swingProgress += delta * 7.5; // Golpe rápido (~0.13s)
      if (this.swingProgress >= 1.0) {
        this.swingProgress = 0;
        this.isSwinging = false;
      }
    }

    const s = Math.sin(this.swingProgress * Math.PI);

    // Balanço sutil de caminhada
    const isMoving = (this.keys.forward || this.keys.backward || this.keys.left || this.keys.right) && this.onGround;
    const walkBob = isMoving ? Math.sin(this.stepDistance * 4.0) * 0.025 : 0;
    const walkSide = isMoving ? Math.cos(this.stepDistance * 2.0) * 0.015 : 0;

    const def = this.world.blockManager.getDefinition(this.selectedBlock);
    const isTool = def && def.isTool;

    if (isTool) {
      // Arco vigoroso de mineração com a Picareta 3D (golpe de cima para baixo)
      this.handRoot.rotation.x = -s * 1.15;
      this.handRoot.rotation.y = s * 0.35;
      this.handRoot.rotation.z = -s * 0.45;

      this.handRoot.position.x = walkSide;
      this.handRoot.position.y = walkBob - s * 0.12;
      this.handRoot.position.z = -s * 0.16;
    } else {
      // Arco de golpe com espada / bloco (corte transversal)
      this.handRoot.rotation.x = -s * 0.85;
      this.handRoot.rotation.y = s * 0.45;
      this.handRoot.rotation.z = -s * 0.55;

      this.handRoot.position.x = walkSide;
      this.handRoot.position.y = walkBob - s * 0.08;
      this.handRoot.position.z = -s * 0.12;
    }
  }

  initEventListeners() {
    const canvas = document.querySelector('canvas') || document.body;
    const blocker = document.getElementById('blocker');
    const playPrompt = document.querySelector('.play-prompt');

    // Função para desbloquear o jogo e travar o ponteiro
    const lockPointer = () => {
      // Inicia ou resume áudio com gesto do usuário
      if (this.sound && this.sound.ctx && this.sound.ctx.state === 'suspended') {
        this.sound.ctx.resume();
      }

      // Esconde o menu inicial imediatamente
      if (blocker) {
        blocker.style.display = 'none';
      }
      this.isPointerLocked = true;

      // Solicita captura de mouse (Pointer Lock)
      try {
        const reqLock = canvas.requestPointerLock || canvas.mozRequestPointerLock || canvas.webkitRequestPointerLock;
        if (reqLock) {
          const promise = reqLock.call(canvas);
          if (promise && promise.catch) {
            promise.catch(() => {
              // Mesmo se a API recusar o pointerLock, mantém o jogo jogável
              this.isPointerLocked = true;
              if (blocker) blocker.style.display = 'none';
            });
          }
        }
      } catch (err) {
        console.warn('Pointer lock aviso:', err);
      }
    };

    // Eventos de clique na tela inicial / blocker
    if (blocker) {
      blocker.addEventListener('click', lockPointer);
    }
    if (playPrompt) {
      playPrompt.addEventListener('click', (e) => {
        e.stopPropagation();
        lockPointer();
      });
    }
    canvas.addEventListener('click', () => {
      if (!this.isPointerLocked) {
        lockPointer();
      }
    });

    // Permite iniciar também pressionando Espaço ou Enter
    window.addEventListener('keydown', (e) => {
      if (blocker && blocker.style.display !== 'none') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          lockPointer();
        }
      }
    });

    // Sincroniza estado de bloqueio de ponteiro do navegador
    document.addEventListener('pointerlockchange', () => {
      const isLocked = document.pointerLockElement === canvas;
      this.isPointerLocked = isLocked;
      if (blocker) {
        blocker.style.display = isLocked ? 'none' : 'flex';
      }
    });

    document.addEventListener('pointerlockerror', () => {
      console.warn('Pointer lock erro reportado pelo navegador');
      // Garante que o jogo não fique preso na tela inicial
      this.isPointerLocked = true;
      if (blocker) {
        blocker.style.display = 'none';
      }
    });

    // Movimentação do mouse
    document.addEventListener('mousemove', (e) => {
      if (!this.isPointerLocked) return;
      const sensitivity = 0.0022;
      this.yaw -= e.movementX * sensitivity;
      this.pitch -= e.movementY * sensitivity;

      // Limita o pitch para não virar a cabeça 360 verticalmente
      const maxPitch = Math.PI / 2 - 0.02;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
    });

    // Teclado
    document.addEventListener('keydown', (e) => {
      if (e.code === 'KeyW') this.keys.forward = true;
      if (e.code === 'KeyS') this.keys.backward = true;
      if (e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'Space') this.keys.jump = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sneak = true;

      // Alternar voo (Tecla F)
      if (e.code === 'KeyF') {
        if (this.gameMode === 'survival') {
          if (window.showToast) {
            window.showToast('Voo disponível apenas no Modo Criativo!');
          }
          return;
        }
        this.isFlying = !this.isFlying;
        this.velocity.y = 0;
        if (window.showToast) {
          window.showToast(this.isFlying ? 'Modo de Voo ATIVADO (Espaço/Shift)' : 'Modo de Voo DESATIVADO');
        }
      }

      // Respawn (Tecla R)
      if (e.code === 'KeyR') {
        this.respawn();
      }
    });

    document.addEventListener('keyup', (e) => {
      if (e.code === 'KeyW') this.keys.forward = false;
      if (e.code === 'KeyS') this.keys.backward = false;
      if (e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'Space') this.keys.jump = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sneak = false;
    });

    // Ações de mouse (Quebrar / Colocar / Atacar Mobs)
    window.addEventListener('mousedown', (e) => {
      if (!this.isPointerLocked || this.isDead) return;

      if (e.button === 0) {
        // Dispara animação de golpe na mão ou espada
        this.triggerSwing();

        const def = this.world.blockManager.getDefinition(this.selectedBlock);
        const isWeapon = def && def.isWeapon;
        const isTool = def && def.isTool;
        let baseDmg = 2;
        if (isWeapon) baseDmg = def.damage || 6;
        else if (isTool) baseDmg = def.damage || 5;

        // Golpe Crítico: se estiver em queda livre (velocity.y < -0.5 e fora do chão)
        const isCrit = (this.velocity.y < -0.5 && !this.onGround);
        const totalDamage = isCrit ? Math.round(baseDmg * 1.5) : baseDmg;

        // Som de golpe com lâmina ou ferramenta
        if ((isWeapon || isTool) && this.sound.playSwordSlash) {
          this.sound.playSwordSlash();
        }

        // 1. Tenta atacar mob primeiro se houver algum no alcance
        const mobManager = this.mobManager || (window.app && window.app.mobManager);
        if (mobManager) {
          const origin = new THREE.Vector3(
            this.position.x,
            this.position.y + this.eyeHeight,
            this.position.z
          );
          const dir = new THREE.Vector3();
          this.camera.getWorldDirection(dir);

          const hitMob = mobManager.checkAttack(origin, dir, totalDamage, isCrit, 4.2);
          if (hitMob) {
            return; // Acertou o mob! Não quebra o bloco atrás
          }
        }

        // 2. Quebrar bloco
        this.breakTargetedBlock();
      } else if (e.button === 2) {
        // Botão Direito: Colocar bloco
        this.placeBlockOnTarget();
      }
    });

    // Previne menu de contexto padrão
    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  teleportToSpawn() {
    let spawnY = 22;
    for (let y = this.world.CHUNK_HEIGHT - 1; y >= 0; y--) {
      const b = this.world.getBlock(0, y, 0);
      if (b !== BLOCKS.AIR && b !== BLOCKS.WATER) {
        spawnY = y + 1;
        break;
      }
    }
    this.position.set(0.5, spawnY, 0.5);
    this.velocity.set(0, 0, 0);
  }

  // Alterna entre Criativo e Sobrevivência
  setGameMode(mode) {
    this.gameMode = mode;
    if (mode === 'survival') {
      this.isFlying = false;
      this.health = 20;
      this.hunger = 20;
      this.air = 20;
      if (window.showToast) window.showToast('Modo SOBREVIVÊNCIA ativado! (Vida e fome ativadas)');
    } else {
      this.health = 20;
      if (window.showToast) window.showToast('Modo CRIATIVO ativado! (Voo e invencibilidade)');
    }
  }

  // Recebe dano com efeito visual e sonoro
  takeDamage(amount, source = 'generic') {
    if (this.gameMode === 'creative' || this.isDead) return;

    this.health = Math.max(0, this.health - amount);
    this.sound.playHurt();

    // Flash vermelho de dano na tela
    const dmgVignette = document.getElementById('damage-vignette');
    if (dmgVignette) {
      dmgVignette.classList.add('active');
      setTimeout(() => dmgVignette.classList.remove('active'), 250);
    }

    if (this.health <= 0) {
      this.die();
    }
  }

  die() {
    this.isDead = true;
    this.health = 0;
    try { document.exitPointerLock(); } catch (e) {}
    const deathScreen = document.getElementById('death-screen');
    if (deathScreen) {
      deathScreen.style.display = 'flex';
    }
  }

  respawn() {
    this.isDead = false;
    this.health = this.maxHealth;
    this.hunger = 20;
    this.air = 20;
    this.fallDistance = 0;
    const deathScreen = document.getElementById('death-screen');
    if (deathScreen) {
      deathScreen.style.display = 'none';
    }
    this.teleportToSpawn();
    if (window.showToast) window.showToast('Você renasceu no ponto inicial!');
  }

  // DDA Voxel Raycaster (Amanatides & Woo Fast Voxel Traversal)
  updateRaycast() {
    const origin = new THREE.Vector3(
      this.position.x,
      this.position.y + this.eyeHeight,
      this.position.z
    );

    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);

    let x = Math.floor(origin.x);
    let y = Math.floor(origin.y);
    let z = Math.floor(origin.z);

    const stepX = dir.x > 0 ? 1 : dir.x < 0 ? -1 : 0;
    const stepY = dir.y > 0 ? 1 : dir.y < 0 ? -1 : 0;
    const stepZ = dir.z > 0 ? 1 : dir.z < 0 ? -1 : 0;

    const tDeltaX = stepX !== 0 ? Math.abs(1 / dir.x) : Infinity;
    const tDeltaY = stepY !== 0 ? Math.abs(1 / dir.y) : Infinity;
    const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dir.z) : Infinity;

    let tMaxX = stepX > 0 ? (Math.floor(origin.x) + 1 - origin.x) * tDeltaX : (origin.x - Math.floor(origin.x)) * tDeltaX;
    let tMaxY = stepY > 0 ? (Math.floor(origin.y) + 1 - origin.y) * tDeltaY : (origin.y - Math.floor(origin.y)) * tDeltaY;
    let tMaxZ = stepZ > 0 ? (Math.floor(origin.z) + 1 - origin.z) * tDeltaZ : (origin.z - Math.floor(origin.z)) * tDeltaZ;

    let hit = false;
    let faceNormal = new THREE.Vector3();
    let distance = 0;

    while (distance < this.reachDistance) {
      const blockId = this.world.getBlock(x, y, z);
      const def = this.world.blockManager.getDefinition(blockId);

      // Blocos sólidos e interativos
      if (blockId !== BLOCKS.AIR && blockId !== BLOCKS.WATER) {
        hit = true;
        this.target = {
          block: { x, y, z, id: blockId, def },
          faceNormal: faceNormal.clone(),
          placeCoord: {
            x: x + faceNormal.x,
            y: y + faceNormal.y,
            z: z + faceNormal.z
          }
        };
        break;
      }

      if (tMaxX < tMaxY) {
        if (tMaxX < tMaxZ) {
          x += stepX;
          distance = tMaxX;
          tMaxX += tDeltaX;
          faceNormal.set(-stepX, 0, 0);
        } else {
          z += stepZ;
          distance = tMaxZ;
          tMaxZ += tDeltaZ;
          faceNormal.set(0, 0, -stepZ);
        }
      } else {
        if (tMaxY < tMaxZ) {
          y += stepY;
          distance = tMaxY;
          tMaxY += tDeltaY;
          faceNormal.set(0, -stepY, 0);
        } else {
          z += stepZ;
          distance = tMaxZ;
          tMaxZ += tDeltaZ;
          faceNormal.set(0, 0, -stepZ);
        }
      }
    }

    if (hit) {
      this.highlightBox.visible = true;
      this.highlightBox.position.set(x + 0.5, y + 0.5, z + 0.5);
    } else {
      this.highlightBox.visible = false;
      this.target = null;
    }
  }

  // Quebrar bloco mirado
  breakTargetedBlock() {
    if (!this.target) return;
    const { x, y, z, id, def } = this.target.block;

    // Rocha matriz é inquebrável
    if (def && def.unbreakable) return;

    this.triggerSwing();

    // Se quebrar TNT, ela explode imediatamente
    if (id === BLOCKS.TNT) {
      this.igniteTNT(x, y, z);
      return;
    }

    const heldDef = this.world.blockManager.getDefinition(this.selectedBlock);
    const isPickaxe = heldDef && heldDef.isTool && heldDef.toolType === 'pickaxe';
    const debrisCount = isPickaxe ? 24 : 14;

    // Toca som e gera partículas
    this.sound.playBreak(def ? def.sound : 'stone');
    this.particles.createBlockDebris(x + 0.5, y + 0.5, z + 0.5, def ? def.color : 0x888888, debrisCount);

    // Remove bloco
    this.world.setBlock(x, y, z, BLOCKS.AIR);
  }

  // Colocar bloco selecionado
  placeBlockOnTarget() {
    if (!this.target) return;
    const { x, y, z } = this.target.placeCoord;

    // Se mirou em uma TNT já existente, acende ela
    if (this.target.block.id === BLOCKS.TNT) {
      this.igniteTNT(this.target.block.x, this.target.block.y, this.target.block.z);
      return;
    }

    // Verifica se a coordenada não colide com o próprio jogador (exceto tochas/água)
    const playerAABB = this.getAABB();
    const blockAABB = {
      minX: x, maxX: x + 1,
      minY: y, maxY: y + 1,
      minZ: z, maxZ: z + 1
    };

    const def = this.world.blockManager.getDefinition(this.selectedBlock);
    if (def && def.solid && this.checkAABBIntersection(playerAABB, blockAABB)) {
      return; // Impede sufocar o jogador
    }

    this.triggerSwing();
    this.sound.playPlace(def ? def.sound : 'stone');
    this.world.setBlock(x, y, z, this.selectedBlock);
  }

  // Explosão da TNT com contagem regressiva e efeitos
  igniteTNT(x, y, z) {
    this.world.setBlock(x, y, z, BLOCKS.AIR);
    this.sound.playFuse();

    // Animação de pavio piscando
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tntGhost = new THREE.Mesh(geo, whiteMat);
    tntGhost.position.set(x + 0.5, y + 0.5, z + 0.5);
    this.scene.add(tntGhost);

    let flashes = 0;
    const interval = setInterval(() => {
      flashes++;
      tntGhost.visible = !tntGhost.visible;
      tntGhost.scale.multiplyScalar(1.04);
      if (flashes >= 10) {
        clearInterval(interval);
        this.scene.remove(tntGhost);
        geo.dispose();
        whiteMat.dispose();
        this.explodeTNT(x, y, z);
      }
    }, 150);
  }

  explodeTNT(cx, cy, cz) {
    this.sound.playExplosion();
    this.particles.createExplosion(cx + 0.5, cy + 0.5, cz + 0.5, 60);

    const radius = 3.5;
    const rInt = Math.ceil(radius);

    for (let dx = -rInt; dx <= rInt; dx++) {
      for (let dy = -rInt; dy <= rInt; dy++) {
        for (let dz = -rInt; dz <= rInt; dz++) {
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist <= radius) {
            const bx = cx + dx;
            const by = cy + dy;
            const bz = cz + dz;
            const bId = this.world.getBlock(bx, by, bz);
            const bDef = this.world.blockManager.getDefinition(bId);

            if (bId !== BLOCKS.AIR && (!bDef || !bDef.unbreakable)) {
              this.world.setBlock(bx, by, bz, BLOCKS.AIR, false);
            }
          }
        }
      }
    }

    // Salva o mundo após a explosão
    this.world.saveModifications();

    // Impulso de choque no jogador se estiver próximo
    const pDist = this.position.distanceTo(new THREE.Vector3(cx + 0.5, cy + 0.5, cz + 0.5));
    if (pDist < 8.0) {
      const shockDir = this.position.clone().sub(new THREE.Vector3(cx + 0.5, cy + 0.5, cz + 0.5)).normalize();
      const force = (8.0 - pDist) * 3.5;
      this.velocity.addScaledVector(shockDir, force);
      this.velocity.y += 4.0;
    }
  }

  getAABB() {
    const hw = this.width / 2;
    return {
      minX: this.position.x - hw,
      maxX: this.position.x + hw,
      minY: this.position.y,
      maxY: this.position.y + this.height,
      minZ: this.position.z - hw,
      maxZ: this.position.z + hw
    };
  }

  checkAABBIntersection(a, b) {
    return (
      a.minX < b.maxX && a.maxX > b.minX &&
      a.minY < b.maxY && a.maxY > b.minY &&
      a.minZ < b.maxZ && a.maxZ > b.minZ
    );
  }

  // Atualização física e movimentação por frame
  update(delta) {
    // Atualiza animação da mão
    if (this.isSwinging) {
      this.swingProgress += delta * 12;
      const angle = Math.sin(this.swingProgress) * 0.8;
      this.heldBlockMesh.rotation.x = 0.3 - angle;
      this.heldBlockMesh.rotation.z = 0.2 + angle * 0.5;
      if (this.swingProgress >= Math.PI) {
        this.isSwinging = false;
        this.heldBlockMesh.rotation.set(0.3, -0.5, 0.2);
      }
    }

    // Balanço da mão ao caminhar (Bobbing)
    const isMoving = this.keys.forward || this.keys.backward || this.keys.left || this.keys.right;
    if (isMoving && this.onGround && !this.isFlying) {
      const bobT = Date.now() * 0.008;
      this.heldBlockMesh.position.y = -0.38 + Math.sin(bobT) * 0.02;
      this.heldBlockMesh.position.x = 0.42 + Math.cos(bobT * 0.5) * 0.015;
    }

    // Direção da Câmera (Yaw & Pitch)
    this.camera.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    const pitchQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.pitch);
    this.camera.quaternion.multiply(pitchQuat);

    // Vetores de direção horizontal no chão
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (this.keys.forward) moveDir.add(forward);
    if (this.keys.backward) moveDir.sub(forward);
    if (this.keys.right) moveDir.add(right);
    if (this.keys.left) moveDir.sub(right);

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();
    }

    // Velocidade de deslocamento
    let speed = 4.5;
    if (this.isFlying) speed = 11.0;
    else if (this.keys.sneak) speed = 2.4;

    // --- DETECÇÃO DE ÁGUA NOS PÉS, TRONCO E OLHOS ---
    const feetBlock = this.world.getBlock(
      Math.floor(this.position.x),
      Math.floor(this.position.y + 0.15),
      Math.floor(this.position.z)
    );
    const waistBlock = this.world.getBlock(
      Math.floor(this.position.x),
      Math.floor(this.position.y + 0.9),
      Math.floor(this.position.z)
    );
    const eyesBlock = this.world.getBlock(
      Math.floor(this.position.x),
      Math.floor(this.position.y + this.eyeHeight),
      Math.floor(this.position.z)
    );

    this.inWater = (feetBlock === BLOCKS.WATER || waistBlock === BLOCKS.WATER);
    this.isUnderwater = (eyesBlock === BLOCKS.WATER);

    // Efeito sonoro de splash ao mergulhar na água
    if (this.inWater && !this.wasInWater) {
      this.sound.playSplash();
    }
    this.wasInWater = this.inWater;

    if (this.isFlying) {
      // Movimento 3D livre no modo de voo
      this.velocity.x = moveDir.x * speed;
      this.velocity.z = moveDir.z * speed;
      this.velocity.y = 0;
      if (this.keys.jump) this.velocity.y = speed;
      if (this.keys.sneak) this.velocity.y = -speed;

      this.position.addScaledVector(this.velocity, delta);
    } else if (this.inWater) {
      // --- FÍSICA BÁSICA DA ÁGUA ---
      const waterSpeed = 2.6; // Arrasto / resistência hidrodinâmica
      this.velocity.x = moveDir.x * waterSpeed;
      this.velocity.z = moveDir.z * waterSpeed;

      // Flutuabilidade: gravidade muito atenuada e velocidade terminal baixa
      const waterGravity = -4.5;
      this.velocity.y += waterGravity * delta;
      this.velocity.y = Math.max(this.velocity.y, -2.4); // Afunda devagar

      // Nadar para cima com ESPAÇO
      if (this.keys.jump) {
        this.velocity.y = 3.6;
      }
      // Mergulhar para o fundo com SHIFT
      if (this.keys.sneak) {
        this.velocity.y = -3.6;
      }

      // Som rítmico de nado / deslocamento de água
      if (moveDir.lengthSq() > 0 || this.keys.jump) {
        this.swimTimer += delta;
        if (this.swimTimer > 0.42) {
          this.sound.playSwim();
          this.swimTimer = 0;
        }
      }

      // Colisão física contra blocos sólidos sob a água
      this.moveWithCollision(delta);
      this.fallDistance = 0; // Água anula completamente o dano de queda
    } else {
      // Física normal em terra firme (Gravidade e Colisão AABB)
      this.velocity.x = moveDir.x * speed;
      this.velocity.z = moveDir.z * speed;

      const gravity = -28.0;
      this.velocity.y += gravity * delta;
      this.velocity.y = Math.max(this.velocity.y, -40); // Velocidade terminal

      if (this.keys.jump && this.onGround) {
        this.velocity.y = 8.8;
        this.onGround = false;
        this.sound.playJump();
      }

      // Resolução de colisão eixo a eixo (X, Y, Z)
      this.moveWithCollision(delta);

      // Efeito sonoro de passos ao andar no chão
      if (this.onGround && moveDir.lengthSq() > 0) {
        this.stepDistance += speed * delta;
        if (this.stepDistance > 2.3) {
          const underBlock = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(this.position.y - 0.2),
            Math.floor(this.position.z)
          );
          const underDef = this.world.blockManager.getDefinition(underBlock);
          this.sound.playStep(underDef ? underDef.sound : 'grass');
          this.stepDistance = 0;
        }
      }
    }

    // --- MECÂNICAS DO MODO SOBREVIVÊNCIA ---
    if (this.gameMode === 'survival' && !this.isDead) {
      // 1. Rastreamento e cálculo de dano de queda
      if (!this.onGround && !this.inWater && !this.isFlying) {
        if (this.velocity.y < 0) {
          this.fallDistance += -this.velocity.y * delta;
        }
      } else if (this.onGround) {
        if (this.fallDistance > 3.8) {
          const fallDmg = Math.floor(this.fallDistance - 3.2);
          if (fallDmg > 0) this.takeDamage(fallDmg, 'fall');
        }
        this.fallDistance = 0;
      }

      // 2. Afogamento debaixo d'água
      if (this.isUnderwater) {
        this.air = Math.max(0, this.air - delta * 2.0); // Cerca de 10 segundos de ar
        if (this.air <= 0) {
          this.drownTimer = (this.drownTimer || 0) + delta;
          if (this.drownTimer >= 1.2) {
            this.takeDamage(2, 'drown');
            this.drownTimer = 0;
          }
        }
      } else {
        this.air = Math.min(20, this.air + delta * 8.0); // Recupera ar rapidamente
        this.drownTimer = 0;
      }

      // 3. Regeneração natural de vida
      if (this.health < this.maxHealth && this.hunger >= 18) {
        this.regenTimer = (this.regenTimer || 0) + delta;
        if (this.regenTimer >= 4.0) {
          this.health = Math.min(this.maxHealth, this.health + 1);
          this.regenTimer = 0;
        }
      }
    }

    // Teleporta se cair no vazio profundo
    if (this.position.y < -15) {
      this.teleportToSpawn();
    }

    // Sincroniza a câmera com os olhos do jogador
    this.camera.position.set(
      this.position.x,
      this.position.y + this.eyeHeight,
      this.position.z
    );

    // 4. Animação de balanço e golpe da mão / espada
    this.updateHandAnimation(delta);

    // Atualiza mira raycast com posição e rotação exatas deste frame
    this.updateRaycast();
  }

  // Resolução de Colisão AABB contra voxels sólidos
  moveWithCollision(delta) {
    const hw = this.width / 2;

    // --- Movimento no Eixo X ---
    this.position.x += this.velocity.x * delta;
    let aabb = this.getAABB();
    let collidedX = false;

    this.checkBlocksInAABB(aabb, (bx, by, bz) => {
      const bId = this.world.getBlock(bx, by, bz);
      const def = this.world.blockManager.getDefinition(bId);
      if (def && def.solid) {
        collidedX = true;
        if (this.velocity.x > 0) {
          this.position.x = bx - hw - 0.001;
        } else if (this.velocity.x < 0) {
          this.position.x = bx + 1 + hw + 0.001;
        }
        this.velocity.x = 0;
      }
    });

    // --- Movimento no Eixo Z ---
    this.position.z += this.velocity.z * delta;
    aabb = this.getAABB();

    this.checkBlocksInAABB(aabb, (bx, by, bz) => {
      const bId = this.world.getBlock(bx, by, bz);
      const def = this.world.blockManager.getDefinition(bId);
      if (def && def.solid) {
        if (this.velocity.z > 0) {
          this.position.z = bz - hw - 0.001;
        } else if (this.velocity.z < 0) {
          this.position.z = bz + 1 + hw + 0.001;
        }
        this.velocity.z = 0;
      }
    });

    // --- Movimento no Eixo Y (Gravidade / Pulo) ---
    this.position.y += this.velocity.y * delta;
    aabb = this.getAABB();
    this.onGround = false;

    this.checkBlocksInAABB(aabb, (bx, by, bz) => {
      const bId = this.world.getBlock(bx, by, bz);
      const def = this.world.blockManager.getDefinition(bId);
      if (def && def.solid) {
        if (this.velocity.y > 0) {
          // Bateu no teto
          this.position.y = by - this.height - 0.001;
          this.velocity.y = 0;
        } else if (this.velocity.y < 0) {
          // Aterrissou no chão
          this.position.y = by + 1;
          this.velocity.y = 0;
          this.onGround = true;
        }
      }
    });
  }

  // Percorre todos os blocos contidos na AABB
  checkBlocksInAABB(aabb, callback) {
    const minX = Math.floor(aabb.minX);
    const maxX = Math.floor(aabb.maxX);
    const minY = Math.floor(aabb.minY);
    const maxY = Math.floor(aabb.maxY);
    const minZ = Math.floor(aabb.minZ);
    const maxZ = Math.floor(aabb.maxZ);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          callback(x, y, z);
        }
      }
    }
  }
}

window.Player = Player;
