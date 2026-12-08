// ============================================================================
// Free Fire 3D - Player System & Third Person Shooter (TPS) Controller
// Personagem 3D, animações procedurais, movimentação TPS, armas e mira
// ============================================================================

class Player {
    constructor(scene, camera, domElement) {
        this.scene = scene;
        this.camera = camera;
        this.domElement = domElement;

        // Atributos de Sobrevivência
        this.maxHp = 200;
        this.hp = 200;
        this.maxArmor = 100;
        this.armor = 100;
        this.isAlive = true;
        this.kills = 0;
        this.totalDamage = 0;

        // Inventário e Recursos
        this.glooCount = 3;
        this.medkitCount = 2;
        this.isHealing = false;
        this.healTimer = 0;

        // Armas do Jogador (Free Fire Arsenal com Sistema Balístico e Decaimento)
        this.weapons = [
            {
                id: 'ak47',
                name: 'AK-47',
                type: 'ar',
                damageBody: 38,
                damageHead: 92,
                fireRate: 0.11,
                magSize: 30,
                currentMag: 30,
                reserveAmmo: 120,
                range: 160,
                effectiveRange: 38,       // Distância de 100% do dano
                minDamageMultiplier: 0.55, // Dano mínimo a longa distância
                bulletSpeed: 270,          // Velocidade em m/s
                bulletDrop: 7.5,           // Gravidade / queda da bala (m/s²)
                spread: 0.032,
                recoil: 0.02
            },
            {
                id: 'mp40',
                name: 'MP40',
                type: 'smg',
                damageBody: 24,
                damageHead: 62,
                fireRate: 0.075,
                magSize: 32,
                currentMag: 32,
                reserveAmmo: 150,
                range: 85,
                effectiveRange: 16,       // Ótima até 16m, depois cai bruscamente
                minDamageMultiplier: 0.32,
                bulletSpeed: 190,
                bulletDrop: 12.0,          // Queda mais acentuada
                spread: 0.045,
                recoil: 0.015
            },
            {
                id: 'awm',
                name: 'AWM',
                type: 'sniper',
                damageBody: 150,
                damageHead: 350,
                fireRate: 1.2,
                magSize: 5,
                currentMag: 5,
                reserveAmmo: 25,
                range: 260,
                effectiveRange: 140,      // Dano quase pleno até 140m
                minDamageMultiplier: 0.85,
                bulletSpeed: 420,          // Tiro ultra veloz
                bulletDrop: 2.8,           // Queda mínima, trajetória reta
                spread: 0.003,
                recoil: 0.08
            },
            {
                id: 'm1014',
                name: 'M1014 Doze',
                type: 'shotgun',
                damageBody: 22,           // 6 bagos x 22 = 132
                damageHead: 48,
                fireRate: 0.65,
                magSize: 6,
                currentMag: 6,
                reserveAmmo: 30,
                range: 45,
                effectiveRange: 8,        // Devastadora colada, decai rápido
                minDamageMultiplier: 0.20,
                bulletSpeed: 140,
                bulletDrop: 18.0,         // Chumbinho cai rápido com a gravidade
                pellets: 6,
                spread: 0.085,
                recoil: 0.05
            }
        ];
        this.currentWeaponIndex = 0;
        this.isReloading = false;
        this.reloadTimer = 0;
        this.fireCooldown = 0;

        // Estados de Controle
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jump: false,
            sprint: false,
            shoot: false,
            aim: false
        };

        // Física e Movimento
        this.position = new THREE.Vector3(0, 0, 0);
        this.velocity = new THREE.Vector3();
        this.isGrounded = true;
        this.walkSpeed = 7.5;
        this.sprintSpeed = 12.0;
        this.jumpForce = 8.5;
        this.gravity = 24.0;

        // Câmera TPS
        this.yaw = 0;
        this.pitch = 0;
        this.mouseSensitivity = 0.0022;
        this.cameraDistance = 4.2;
        this.cameraOffset = new THREE.Vector3(0.7, 1.8, 0); // Ombro direito
        this.currentCameraOffset = new THREE.Vector3().copy(this.cameraOffset);
        this.isAiming = false;

        // Construção do Personagem 3D
        this.buildCharacterMesh();
        this.setupInputListeners();
    }

    // Criação do Modelo 3D Procedural do Jogador (Estilo Free Fire)
    buildCharacterMesh() {
        this.mesh = new THREE.Group();
        this.mesh.position.set(0, 0, 0);

        // Materiais
        const skinMat = new THREE.MeshLambertMaterial({ color: 0xd2a679 });
        const shirtMat = new THREE.MeshLambertMaterial({ color: 0x1a237e }); // Azul marinho
        const vestMat = new THREE.MeshLambertMaterial({ color: 0x37474f });  // Colete Tático Preto
        const pantsMat = new THREE.MeshLambertMaterial({ color: 0x4e5d42 }); // Camuflado oliva
        const bootsMat = new THREE.MeshLambertMaterial({ color: 0x212121 }); // Botas pretas
        const helmetMat = new THREE.MeshLambertMaterial({ color: 0x263238 }); // Capacete Nv3
        const gunMat = new THREE.MeshLambertMaterial({ color: 0x111111 });

        // Tronco e Peitoral
        this.torso = new THREE.Group();
        this.torso.position.y = 0.95;
        this.mesh.add(this.torso);

        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.65, 0.3), shirtMat);
        chest.castShadow = true;
        this.torso.add(chest);

        // Colete Balístico Tático
        const vest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.55, 0.34), vestMat);
        vest.castShadow = true;
        this.torso.add(vest);

        // Mochila Nível 3 nas costas (+Z é as costas)
        const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.25), new THREE.MeshLambertMaterial({ color: 0xd84315 }));
        backpack.position.set(0, 0.05, 0.25);
        backpack.castShadow = true;
        this.torso.add(backpack);

        // Cabeça e Pescoço
        this.head = new THREE.Group();
        this.head.position.y = 0.45;
        this.torso.add(this.head);

        const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), skinMat);
        headMesh.castShadow = true;
        this.head.add(headMesh);

        // Capacete Nível 3 com Viseira (-Z é a frente)
        const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.34), helmetMat);
        helmet.position.y = 0.1;
        this.head.add(helmet);

        const visor = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.08, 0.05),
            new THREE.MeshLambertMaterial({ color: 0x00e5ff })
        );
        visor.position.set(0, 0.05, -0.18);
        this.head.add(visor);

        // Braço Direito (Lado direito +X, segurando a arma apontada para frente -Z)
        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.36, 0.25, 0);
        this.torso.add(this.rightArm);

        const rShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), shirtMat);
        rShoulder.position.y = -0.22;
        this.rightArm.add(rShoulder);

        // Suporte para Arma
        this.weaponContainer = new THREE.Group();
        this.weaponContainer.position.set(0, -0.45, -0.35);
        this.rightArm.add(this.weaponContainer);

        // Modelo 3D da Arma Atual
        this.gunMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.9), gunMat);
        this.gunMesh.castShadow = true;
        this.weaponContainer.add(this.gunMesh);

        // Cano da arma
        this.barrelMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6),
            gunMat
        );
        this.barrelMesh.rotation.x = Math.PI / 2;
        this.barrelMesh.position.set(0, 0.04, -0.55);
        this.weaponContainer.add(this.barrelMesh);

        // Flash de tiro (Muzzle flash)
        this.muzzleFlash = new THREE.PointLight(0xffaa00, 0, 8);
        this.muzzleFlash.position.set(0, 0.05, -0.9);
        this.weaponContainer.add(this.muzzleFlash);

        // Braço Esquerdo
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.36, 0.25, 0);
        this.torso.add(this.leftArm);

        const lShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.18), shirtMat);
        lShoulder.position.y = -0.22;
        this.leftArm.add(lShoulder);

        // Perna Direita
        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.16, 0, 0);
        this.mesh.add(this.rightLeg);

        const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), pantsMat);
        rLegMesh.position.y = -0.25;
        this.rightLeg.add(rLegMesh);

        const rBoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.28), bootsMat);
        rBoot.position.set(0, -0.68, 0.03);
        this.rightLeg.add(rBoot);

        // Perna Esquerda
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.16, 0, 0);
        this.mesh.add(this.leftLeg);

        const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.2), pantsMat);
        lLegMesh.position.y = -0.25;
        this.leftLeg.add(lLegMesh);

        const lBoot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.28), bootsMat);
        lBoot.position.set(0, -0.68, 0.03);
        this.leftLeg.add(lBoot);

        this.scene.add(this.mesh);

        // Caixa de colisão do Jogador
        this.collider = new THREE.Box3();
        this.colliderSize = new THREE.Vector3(0.7, 1.8, 0.7);
    }

    // Configuração dos controles de teclado e mouse
    setupInputListeners() {
        window.addEventListener('keydown', (e) => {
            switch (e.code) {
                case 'KeyW': case 'ArrowUp': this.keys.forward = true; break;
                case 'KeyS': case 'ArrowDown': this.keys.backward = true; break;
                case 'KeyA': case 'ArrowLeft': this.keys.left = true; break;
                case 'KeyD': case 'ArrowRight': this.keys.right = true; break;
                case 'Space': this.keys.jump = true; break;
                case 'ShiftLeft': case 'ShiftRight': this.keys.sprint = true; break;
                case 'KeyR': this.reload(); break;
                case 'KeyG': this.deployGlooWall(); break;
                case 'KeyF': this.useMedkit(); break;
                case 'Digit1': this.switchWeapon(0); break;
                case 'Digit2': this.switchWeapon(1); break;
                case 'Digit3': this.switchWeapon(2); break;
                case 'Digit4': this.switchWeapon(3); break;
            }
        });

        window.addEventListener('keyup', (e) => {
            switch (e.code) {
                case 'KeyW': case 'ArrowUp': this.keys.forward = false; break;
                case 'KeyS': case 'ArrowDown': this.keys.backward = false; break;
                case 'KeyA': case 'ArrowLeft': this.keys.left = false; break;
                case 'KeyD': case 'ArrowRight': this.keys.right = false; break;
                case 'Space': this.keys.jump = false; break;
                case 'ShiftLeft': case 'ShiftRight': this.keys.sprint = false; break;
            }
        });

        // Previne menu de contexto do botão direito ao mirar
        window.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });

        // Controles de mouse
        window.addEventListener('mousedown', (e) => {
            if (document.pointerLockElement !== this.domElement) return;
            if (e.button === 0) {
                this.keys.shoot = true;
            } else if (e.button === 2) {
                this.isAiming = true;
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) {
                this.keys.shoot = false;
            } else if (e.button === 2) {
                this.isAiming = false;
            }
        });

        // Movimento de câmera por mouse
        window.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement !== this.domElement) return;
            const sens = this.isAiming ? this.mouseSensitivity * 0.55 : this.mouseSensitivity;
            this.yaw -= e.movementX * sens;
            this.pitch -= e.movementY * sens;

            // Limita elevação da câmera (não dar volta completa na cabeça)
            const maxPitch = Math.PI / 2.3;
            this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
        });

        // Travar mouse com Pointer Lock ao clicar no jogo
        this.domElement.addEventListener('click', () => {
            if (document.pointerLockElement !== this.domElement && this.isAlive) {
                this.domElement.requestPointerLock();
            }
        });
    }

    // Troca de Armas
    switchWeapon(index) {
        if (index < 0 || index >= this.weapons.length) return;
        this.currentWeaponIndex = index;
        this.isReloading = false;
        this.reloadTimer = 0;

        const w = this.getCurrentWeapon();
        // Atualiza cor e formato do modelo da arma
        if (w.type === 'sniper') {
            this.gunMesh.scale.set(0.8, 1.2, 1.4);
            this.barrelMesh.scale.set(0.9, 1.8, 0.9);
            this.gunMesh.material.color.setHex(0x1b5e20); // Verde oliva AWM
        } else if (w.type === 'smg') {
            this.gunMesh.scale.set(0.9, 0.9, 0.75);
            this.barrelMesh.scale.set(0.8, 0.8, 0.8);
            this.gunMesh.material.color.setHex(0x212121); // MP40 Preto
        } else if (w.type === 'shotgun') {
            this.gunMesh.scale.set(1.2, 1.1, 0.85);
            this.barrelMesh.scale.set(1.4, 0.9, 1.4);
            this.gunMesh.material.color.setHex(0x4e342e); // Doze marrom madeira
        } else {
            this.gunMesh.scale.set(1, 1, 1);
            this.barrelMesh.scale.set(1, 1, 1);
            this.gunMesh.material.color.setHex(0xb26a2e); // AK47 madeira clássica
        }

        if (window.onWeaponChanged) window.onWeaponChanged(w);
    }

    getCurrentWeapon() {
        return this.weapons[this.currentWeaponIndex];
    }

    // Recarregar arma (Reload)
    reload() {
        const w = this.getCurrentWeapon();
        if (this.isReloading || w.currentMag >= w.magSize || w.reserveAmmo <= 0) return;

        this.isReloading = true;
        this.reloadTimer = 1.8; // 1.8s tempo de recarga
        if (window.soundManager) window.soundManager.playReload();
    }

    // Colocar Parede de Gelo (Gloo Wall)
    deployGlooWall() {
        if (this.glooCount <= 0 || !window.gameWorld) return;

        // Posição 2.8 metros à frente do jogador
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
        const wallPos = new THREE.Vector3().copy(this.position).add(forward.multiplyScalar(2.8));
        wallPos.y = 0;

        window.gameWorld.spawnGlooWall(wallPos, this.yaw);
        this.glooCount--;

        if (window.updateHUD) window.updateHUD();
    }

    // Usar Kit Médico
    useMedkit() {
        if (this.medkitCount <= 0 || this.hp >= this.maxHp || this.isHealing) return;

        this.isHealing = true;
        this.healTimer = 2.5; // 2.5s para aplicar o kit
        if (window.soundManager) window.soundManager.playMedkit();
    }

    // Aplicação de Dano recebido
    takeDamage(amount, isHeadshot = false) {
        if (!this.isAlive) return;

        // Dano mitigado pelo Colete
        if (this.armor > 0) {
            const armorAbsorb = amount * 0.65;
            this.armor = Math.max(0, this.armor - armorAbsorb);
            this.hp = Math.max(0, this.hp - (amount - armorAbsorb));
        } else {
            this.hp = Math.max(0, this.hp - amount);
        }

        if (window.soundManager) window.soundManager.playHit();
        if (window.flashDamageScreen) window.flashDamageScreen();

        if (this.hp <= 0) {
            this.die();
        }

        if (window.updateHUD) window.updateHUD();
    }

    die() {
        this.isAlive = false;
        this.hp = 0;
        this.mesh.rotation.x = Math.PI / 2; // Tombou no chão
        this.mesh.position.y = 0.3;
        if (document.exitPointerLock) document.exitPointerLock();
        if (window.onPlayerDied) window.onPlayerDied();
    }

    // Atualização física, animações procedurais e câmera TPS
    update(delta, time, worldColliders) {
        if (!this.isAlive) return;

        // Atualização de Cooldowns
        if (this.fireCooldown > 0) this.fireCooldown -= delta;

        // Timer de Recarga
        if (this.isReloading) {
            this.reloadTimer -= delta;
            if (this.reloadTimer <= 0) {
                this.isReloading = false;
                const w = this.getCurrentWeapon();
                const needed = w.magSize - w.currentMag;
                const toAdd = Math.min(needed, w.reserveAmmo);
                w.currentMag += toAdd;
                w.reserveAmmo -= toAdd;
                if (window.updateHUD) window.updateHUD();
            }
        }

        // Timer de Kit Médico
        if (this.isHealing) {
            this.healTimer -= delta;
            if (this.healTimer <= 0) {
                this.isHealing = false;
                this.medkitCount--;
                this.hp = Math.min(this.maxHp, this.hp + 75); // Cura 75 HP
                if (window.updateHUD) window.updateHUD();
            }
        }

        // Movimentação Baseada na Visão da Câmera (Yaw)
        const moveDir = new THREE.Vector3();
        if (this.keys.forward) moveDir.z -= 1;
        if (this.keys.backward) moveDir.z += 1;
        if (this.keys.left) moveDir.x -= 1;
        if (this.keys.right) moveDir.x += 1;

        const isMoving = moveDir.lengthSq() > 0;
        if (isMoving) {
            moveDir.normalize();
            // Rotaciona a direção conforme o Yaw da câmera
            moveDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

            const speed = (this.keys.sprint && !this.isAiming) ? this.sprintSpeed : this.walkSpeed;
            this.velocity.x = moveDir.x * speed;
            this.velocity.z = moveDir.z * speed;

            // Sons sutis de passos
            if (this.isGrounded && Math.random() < delta * 4) {
                if (window.soundManager) window.soundManager.playFootstep();
            }
        } else {
            this.velocity.x *= 0.75;
            this.velocity.z *= 0.75;
        }

        // Pulo e Gravidade
        if (this.keys.jump && this.isGrounded) {
            this.velocity.y = this.jumpForce;
            this.isGrounded = false;
            if (window.soundManager) window.soundManager.playJump();
        }

        this.velocity.y -= this.gravity * delta;

        // Cálculo de nova posição candidata com colisão
        const deltaPos = this.velocity.clone().multiplyScalar(delta);

        // Movimento no Eixo X com Colisão
        this.position.x += deltaPos.x;
        this.updateCollider();
        if (this.checkCollision(worldColliders)) {
            this.position.x -= deltaPos.x; // Cancela penetração
            this.velocity.x = 0;
        }

        // Movimento no Eixo Z com Colisão
        this.position.z += deltaPos.z;
        this.updateCollider();
        if (this.checkCollision(worldColliders)) {
            this.position.z -= deltaPos.z;
            this.velocity.z = 0;
        }

        // Movimento Vertical no Eixo Y (Piso / Obstáculos)
        this.position.y += deltaPos.y;
        this.updateCollider();

        // Checagem de Piso
        if (this.position.y <= 0) {
            this.position.y = 0;
            this.velocity.y = 0;
            this.isGrounded = true;
        } else if (this.checkCollision(worldColliders)) {
            if (this.velocity.y < 0) {
                // Aterrissou em cima de uma guarita, telhado ou caixa!
                this.position.y -= deltaPos.y;
                this.velocity.y = 0;
                this.isGrounded = true;
            } else {
                this.position.y -= deltaPos.y;
                this.velocity.y = 0;
            }
        }

        // Rotação do Personagem: encara sempre a mira para combate ágil
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = this.yaw;
        if (this.torso) {
            this.torso.rotation.x = this.pitch * 0.5; // Inclina tronco ao mirar para cima/baixo
        }

        // Animação Procedural de Pernas e Braços
        const moveMagnitude = Math.hypot(this.velocity.x, this.velocity.z);
        if (moveMagnitude > 0.5 && this.isGrounded) {
            const swingSpeed = (this.keys.sprint ? 14 : 9) * time;
            const legAngle = Math.sin(swingSpeed) * 0.65;
            this.rightLeg.rotation.x = legAngle;
            this.leftLeg.rotation.x = -legAngle;
            this.leftArm.rotation.x = legAngle * 0.6;
        } else {
            // Repouso / Idle
            this.rightLeg.rotation.x = 0;
            this.leftLeg.rotation.x = 0;
            this.leftArm.rotation.x = 0.2;
        }

        // Mira ADS (Aim Down Sights)
        const targetOffset = this.isAiming
            ? new THREE.Vector3(0.45, 1.6, 0)
            : this.cameraOffset;
        this.currentCameraOffset.lerp(targetOffset, delta * 12);

        const targetDist = this.isAiming ? 2.0 : this.cameraDistance;

        // Vetor Direção Frontal da Câmera e da Mira
        const forward = new THREE.Vector3(
            -Math.sin(this.yaw) * Math.cos(this.pitch),
            Math.sin(this.pitch),
            -Math.cos(this.yaw) * Math.cos(this.pitch)
        ).normalize();

        const shoulderWorldOffset = this.currentCameraOffset.clone()
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

        // Posiciona a câmera atrás do ombro na distância desejada
        const desiredCamPos = this.position.clone()
            .add(shoulderWorldOffset)
            .sub(forward.clone().multiplyScalar(targetDist));

        this.camera.position.copy(desiredCamPos);
        this.camera.lookAt(desiredCamPos.clone().add(forward.clone().multiplyScalar(20)));

        // Suave atenuação do flash de tiro
        if (this.muzzleFlash.intensity > 0) {
            this.muzzleFlash.intensity = Math.max(0, this.muzzleFlash.intensity - delta * 30);
        }
    }

    updateCollider() {
        this.collider.min.set(
            this.position.x - this.colliderSize.x / 2,
            this.position.y,
            this.position.z - this.colliderSize.z / 2
        );
        this.collider.max.set(
            this.position.x + this.colliderSize.x / 2,
            this.position.y + this.colliderSize.y,
            this.position.z + this.colliderSize.z / 2
        );
    }

    checkCollision(worldColliders) {
        for (let i = 0; i < worldColliders.length; i++) {
            if (this.collider.intersectsBox(worldColliders[i])) {
                return true;
            }
        }
        return false;
    }
}
