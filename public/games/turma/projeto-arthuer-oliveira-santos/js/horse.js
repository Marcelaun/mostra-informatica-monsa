// horse.js - Modelagem 3D Procedural e Física Aprimorada de Cavalo
class Horse3D {
    constructor(options = {}) {
        this.name = options.name || "Cavalo";
        this.number = options.number || 1;
        this.color = options.color || 0x6e3b1f;
        this.maneColor = options.maneColor || 0x1f140e;
        this.saddleColor = options.saddleColor || 0xd12424;
        this.isPlayer = options.isPlayer || false;

        this.mesh = new THREE.Group();
        this.currentSpeed = 0;
        this.maxSpeed = options.maxSpeed || (this.isPlayer ? 39 : 37);
        this.acceleration = 16;     // Resposta de aceleração mais viva e rápida
        this.deceleration = 9;      // Desaceleração suave orgânica
        this.brakeForce = 22;       // Freio responsivo com tecla S
        
        // Física lateral suave (Inércia e fluidez de faixa)
        this.lateralVelocity = 0;
        this.lateralAccel = 36;     // Resposta ágil ao virar
        this.lateralDamping = 8.5;  // Amortecimento natural sem derrapagem excessiva
        this.currentLean = 0;       // Inclinação corporal nas curvas (Roll/Banking)
        this.neckYaw = 0;           // Direcionamento da cabeça nas viradas

        // Estamina e Turbo
        this.stamina = 100;
        this.maxStamina = 100;
        this.staminaRegenRate = 7;
        this.staminaDrainRate = 18;
        this.isBoosting = false;
        this.superBoostTimer = 0; // Temporizador de Super Booster coletado na pista

        // Propriedades de Salto Aprimoradas
        this.isJumping = false;
        this.jumpTime = 0;
        this.jumpDuration = 0.72;   // Salto mais ágil e enérgico
        this.jumpPeakHeight = 1.75; // Altura ideal para ultrapassar com folga
        this.currentJumpY = 0;
        this.landingSquash = 0;     // Amortecimento elástico na aterrissagem
        this.jumpBuffer = 0;        // Buffer de entrada para nunca perder um comando de salto

        // Estado de colisão / tropeço
        this.stumbleTime = 0;

        this.trackProgress = 0;
        this.laneOffset = options.laneOffset || 0;
        this.currentLap = 1;
        this.lapTimes = [];
        this.totalDistance = 0;
        this.finished = false;

        this.onHoofHit = options.onHoofHit || null;
        this.onJumpStart = options.onJumpStart || null;

        this.animTime = Math.random() * 10;
        this.limbs = {};
        this.lastHoofStep = 0;

        this.buildModel();
    }

    buildModel() {
        const bodyMat = new THREE.MeshStandardMaterial({
            color: this.color,
            roughness: 0.65,
            metalness: 0.1
        });

        const darkMat = new THREE.MeshStandardMaterial({
            color: this.maneColor,
            roughness: 0.8,
            metalness: 0.05
        });

        const hoofMat = new THREE.MeshStandardMaterial({
            color: 0x1c1a18,
            roughness: 0.4,
            metalness: 0.3
        });

        const saddleMat = new THREE.MeshStandardMaterial({
            color: this.saddleColor,
            roughness: 0.5,
            metalness: 0.2
        });

        const whiteMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            roughness: 0.3
        });

        const leatherMat = new THREE.MeshStandardMaterial({
            color: 0x24170d,
            roughness: 0.6
        });

        // Grupo principal que recebe a inclinação (banking) e squash
        this.bodyGroup = new THREE.Group();
        this.mesh.add(this.bodyGroup);

        // 1. Torso Central
        const torsoGeo = new THREE.CylinderGeometry(0.52, 0.48, 1.9, 12);
        torsoGeo.rotateZ(Math.PI / 2);
        const torso = new THREE.Mesh(torsoGeo, bodyMat);
        torso.castShadow = true;
        torso.receiveShadow = true;
        torso.position.y = 1.45;
        this.bodyGroup.add(torso);

        // Peitoral robusto
        const chestGeo = new THREE.SphereGeometry(0.55, 12, 10);
        chestGeo.scale(1.0, 1.2, 0.9);
        const chest = new THREE.Mesh(chestGeo, bodyMat);
        chest.castShadow = true;
        chest.position.set(0.75, 1.5, 0);
        this.bodyGroup.add(chest);

        // Garupa traseira
        const rearGeo = new THREE.SphereGeometry(0.56, 12, 10);
        rearGeo.scale(1.0, 1.15, 0.95);
        const rear = new THREE.Mesh(rearGeo, bodyMat);
        rear.castShadow = true;
        rear.position.set(-0.75, 1.48, 0);
        this.bodyGroup.add(rear);

        // 2. Pescoço e Cabeça
        this.neckGroup = new THREE.Group();
        this.neckGroup.position.set(0.85, 1.6, 0);
        this.bodyGroup.add(this.neckGroup);

        const neckGeo = new THREE.CylinderGeometry(0.28, 0.42, 1.1, 10);
        neckGeo.rotateZ(-Math.PI / 4);
        const neck = new THREE.Mesh(neckGeo, bodyMat);
        neck.castShadow = true;
        neck.position.set(0.35, 0.45, 0);
        this.neckGroup.add(neck);

        // Cabeça
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0.72, 0.85, 0);
        this.neckGroup.add(this.headGroup);

        const headGeo = new THREE.BoxGeometry(0.65, 0.38, 0.36);
        const head = new THREE.Mesh(headGeo, bodyMat);
        head.castShadow = true;
        head.position.set(0.18, 0, 0);
        this.headGroup.add(head);

        // Focinho
        const snoutGeo = new THREE.BoxGeometry(0.45, 0.28, 0.28);
        const snout = new THREE.Mesh(snoutGeo, bodyMat);
        snout.castShadow = true;
        snout.position.set(0.55, -0.05, 0);
        this.headGroup.add(snout);

        // Narinas
        const nostrilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const nostrilGeo = new THREE.BoxGeometry(0.06, 0.05, 0.05);
        const nostrilL = new THREE.Mesh(nostrilGeo, nostrilMat);
        nostrilL.position.set(0.75, -0.05, 0.1);
        const nostrilR = new THREE.Mesh(nostrilGeo, nostrilMat);
        nostrilR.position.set(0.75, -0.05, -0.1);
        this.headGroup.add(nostrilL, nostrilR);

        // Orelhas
        const earGeo = new THREE.ConeGeometry(0.09, 0.3, 6);
        const earL = new THREE.Mesh(earGeo, bodyMat);
        earL.position.set(0.1, 0.28, 0.12);
        earL.rotation.z = -0.2;
        earL.rotation.x = 0.2;
        const earR = new THREE.Mesh(earGeo, bodyMat);
        earR.position.set(0.1, 0.28, -0.12);
        earR.rotation.z = -0.2;
        earR.rotation.x = -0.2;
        this.headGroup.add(earL, earR);

        // Olhos
        const eyeGeo = new THREE.SphereGeometry(0.06, 8, 8);
        const eyeMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.1 });
        const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
        eyeL.position.set(0.3, 0.08, 0.18);
        const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
        eyeR.position.set(0.3, 0.08, -0.18);
        this.headGroup.add(eyeL, eyeR);

        // Crina
        const maneGeo = new THREE.BoxGeometry(0.85, 0.25, 0.1);
        const mane = new THREE.Mesh(maneGeo, darkMat);
        mane.position.set(0.3, 0.65, 0);
        mane.rotation.z = -Math.PI / 4;
        this.neckGroup.add(mane);

        // 3. Sela e Manta
        const blanketGeo = new THREE.BoxGeometry(0.95, 0.55, 0.98);
        const blanket = new THREE.Mesh(blanketGeo, saddleMat);
        blanket.position.set(0.05, 1.5, 0);
        this.bodyGroup.add(blanket);

        const saddleSeatGeo = new THREE.BoxGeometry(0.65, 0.12, 0.55);
        const saddleSeat = new THREE.Mesh(saddleSeatGeo, leatherMat);
        saddleSeat.position.set(0.05, 1.82, 0);
        this.bodyGroup.add(saddleSeat);

        this.createNumberPlate(blanket);

        // 4. Rabo
        this.tailGroup = new THREE.Group();
        this.tailGroup.position.set(-1.0, 1.6, 0);
        this.tailGroup.rotation.z = -Math.PI / 6;
        this.bodyGroup.add(this.tailGroup);

        const tailGeo = new THREE.CylinderGeometry(0.12, 0.25, 1.1, 8);
        tailGeo.translate(0, -0.55, 0);
        const tail = new THREE.Mesh(tailGeo, darkMat);
        tail.castShadow = true;
        this.tailGroup.add(tail);

        // 5. Patas articuladas
        this.limbs = {
            frontLeft: this.createLeg(0.65, 1.25, 0.35, false, bodyMat, hoofMat),
            frontRight: this.createLeg(0.65, 1.25, -0.35, false, bodyMat, hoofMat),
            rearLeft: this.createLeg(-0.7, 1.25, 0.36, true, bodyMat, hoofMat),
            rearRight: this.createLeg(-0.7, 1.25, -0.36, true, bodyMat, hoofMat)
        };

        // 6. Jóquei
        this.createJockey(saddleMat, whiteMat);
    }

    createLeg(x, y, z, isRear, bodyMat, hoofMat) {
        const root = new THREE.Group();
        root.position.set(x, y, z);
        this.bodyGroup.add(root); // Anexado a bodyGroup para herdar inclinação e pulo harmoniosamente

        const upperLen = isRear ? 0.65 : 0.6;
        const upperWidth = isRear ? 0.24 : 0.19;
        const upperGeo = new THREE.CylinderGeometry(upperWidth * 0.8, upperWidth, upperLen, 8);
        upperGeo.translate(0, -upperLen / 2, 0);
        const upper = new THREE.Mesh(upperGeo, bodyMat);
        upper.castShadow = true;
        root.add(upper);

        const kneeGroup = new THREE.Group();
        kneeGroup.position.set(0, -upperLen, 0);
        root.add(kneeGroup);

        const lowerLen = 0.55;
        const lowerGeo = new THREE.CylinderGeometry(0.12, 0.1, lowerLen, 8);
        lowerGeo.translate(0, -lowerLen / 2, 0);
        const lower = new THREE.Mesh(lowerGeo, bodyMat);
        lower.castShadow = true;
        kneeGroup.add(lower);

        const hoofGeo = new THREE.CylinderGeometry(0.12, 0.15, 0.18, 8);
        hoofGeo.translate(0, -0.09, 0.04);
        const hoof = new THREE.Mesh(hoofGeo, hoofMat);
        hoof.position.set(0, -lowerLen, 0);
        hoof.castShadow = true;
        kneeGroup.add(hoof);

        return { root, kneeGroup, isRear };
    }

    createJockey(saddleMat, whiteMat) {
        const jockeyGroup = new THREE.Group();
        jockeyGroup.position.set(0.1, 1.95, 0);
        this.bodyGroup.add(jockeyGroup);

        const torsoGeo = new THREE.BoxGeometry(0.35, 0.45, 0.32);
        const torso = new THREE.Mesh(torsoGeo, saddleMat);
        torso.rotation.z = -0.45;
        torso.position.set(0.1, 0.2, 0);
        torso.castShadow = true;
        jockeyGroup.add(torso);

        const helmGeo = new THREE.SphereGeometry(0.18, 10, 10);
        const helm = new THREE.Mesh(helmGeo, saddleMat);
        helm.position.set(0.32, 0.48, 0);
        helm.castShadow = true;
        jockeyGroup.add(helm);

        const visorGeo = new THREE.BoxGeometry(0.12, 0.08, 0.22);
        const visorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1 });
        const visor = new THREE.Mesh(visorGeo, visorMat);
        visor.position.set(0.42, 0.48, 0);
        jockeyGroup.add(visor);

        const armGeo = new THREE.BoxGeometry(0.35, 0.1, 0.1);
        const armL = new THREE.Mesh(armGeo, saddleMat);
        armL.position.set(0.28, 0.18, 0.2);
        armL.rotation.z = -0.3;
        const armR = new THREE.Mesh(armGeo, saddleMat);
        armR.position.set(0.28, 0.18, -0.2);
        armR.rotation.z = -0.3;
        jockeyGroup.add(armL, armR);

        const legGeo = new THREE.BoxGeometry(0.35, 0.14, 0.12);
        const legL = new THREE.Mesh(legGeo, whiteMat);
        legL.position.set(-0.02, 0.02, 0.22);
        legL.rotation.z = 0.5;
        const legR = new THREE.Mesh(legGeo, whiteMat);
        legR.position.set(-0.02, 0.02, -0.22);
        legR.rotation.z = 0.5;
        jockeyGroup.add(legL, legR);
    }

    createNumberPlate(blanket) {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(8, 8, 112, 112);

        ctx.strokeStyle = '#222222';
        ctx.lineWidth = 6;
        ctx.strokeRect(8, 8, 112, 112);

        ctx.fillStyle = '#111111';
        ctx.font = 'bold 72px Outfit, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.number.toString(), 64, 64);

        const tex = new THREE.CanvasTexture(canvas);
        const numMat = new THREE.MeshBasicMaterial({ map: tex });

        const plateGeo = new THREE.PlaneGeometry(0.38, 0.38);
        const plateL = new THREE.Mesh(plateGeo, numMat);
        plateL.position.set(0, 0, 0.5);
        blanket.add(plateL);

        const plateR = new THREE.Mesh(plateGeo, numMat);
        plateR.position.set(0, 0, -0.5);
        plateR.rotation.y = Math.PI;
        blanket.add(plateR);
    }

    // Executa o Salto com buffer de comando
    jump() {
        if (this.currentSpeed < 3.5) return false;
        if (this.isJumping) {
            this.jumpBuffer = 0.2; // Guarda a intenção de salto
            return false;
        }

        this.isJumping = true;
        this.jumpTime = 0;
        this.jumpBuffer = 0;
        if (this.onJumpStart) {
            this.onJumpStart(this);
        }
        return true;
    }

    // Tropeço suave e recuperável
    hitObstacle() {
        this.currentSpeed = Math.max(8, this.currentSpeed * 0.72); // Perde 28% em vez de 45% (mais justo)
        this.stumbleTime = 0.38;
        this.superBoostTimer = 0; // Cancela super boost se tropeçar
    }

    // Ativa Super Booster de Velocidade
    activateSuperBoost(duration = 2.4) {
        this.superBoostTimer = duration;
        // Bônus imediato de estamina
        this.stamina = Math.min(this.maxStamina, this.stamina + 25);
        // Explosão de velocidade para além do limite
        this.currentSpeed = Math.max(this.currentSpeed, this.maxSpeed * 1.35);
    }

    update(delta) {
        const speedRatio = Math.max(0, Math.min(1.3, this.currentSpeed / (this.maxSpeed || 1)));
        
        // Ritmo de passada proporcional à velocidade real
        const freq = 2.5 + speedRatio * 15.0;
        this.animTime += delta * freq;
        const t = this.animTime;

        // Recuperação de amortecimento de aterrissagem (Squash & Stretch)
        if (this.landingSquash > 0) {
            this.landingSquash = Math.max(0, this.landingSquash - delta * 4.5);
        }

        // Buffer de pulo
        if (this.jumpBuffer > 0) {
            this.jumpBuffer -= delta;
            if (!this.isJumping && this.jumpBuffer > 0) {
                this.jump();
            }
        }

        // Processamento da física do pulo
        if (this.isJumping) {
            this.jumpTime += delta;
            const progress = this.jumpTime / this.jumpDuration;

            if (progress >= 1.0) {
                // Aterrissagem com amortecimento elástico
                this.isJumping = false;
                this.currentJumpY = 0;
                this.landingSquash = 0.22; // Amortece no chão
                if (this.onHoofHit) {
                    this.onHoofHit(this, 1.4);
                }
            } else {
                // Curva parabólica natural
                this.currentJumpY = Math.sin(progress * Math.PI) * this.jumpPeakHeight;

                // Animação atlética de transposição
                const jumpPitch = (progress < 0.45) 
                    ? (0.42 * (1 - (progress / 0.45)))  // Subida ágil
                    : (-0.38 * ((progress - 0.45) / 0.55)); // Mergulho para aterrissar

                this.bodyGroup.rotation.z = jumpPitch;

                // Pernas dianteiras recolhidas no peito
                this.limbs.frontLeft.root.rotation.z = -0.7;
                this.limbs.frontLeft.kneeGroup.rotation.z = -1.25;
                this.limbs.frontRight.root.rotation.z = -0.6;
                this.limbs.frontRight.kneeGroup.rotation.z = -1.15;

                // Pernas traseiras estendidas
                this.limbs.rearLeft.root.rotation.z = 0.8;
                this.limbs.rearLeft.kneeGroup.rotation.z = 0.25;
                this.limbs.rearRight.root.rotation.z = 0.7;
                this.limbs.rearRight.kneeGroup.rotation.z = 0.25;

                this.neckGroup.rotation.z = -jumpPitch * 0.4;
                this.tailGroup.rotation.z = -Math.PI / 4;
            }
        } else {
            this.currentJumpY = 0;

            if (this.currentSpeed > 0.4) {
                // Galope rítmico dinâmico
                this.limbs.frontLeft.root.rotation.z = Math.sin(t) * 0.78 * speedRatio;
                this.limbs.frontLeft.kneeGroup.rotation.z = -Math.max(0, Math.sin(t - 0.4)) * 0.95 * speedRatio;

                this.limbs.frontRight.root.rotation.z = Math.sin(t + 0.5) * 0.78 * speedRatio;
                this.limbs.frontRight.kneeGroup.rotation.z = -Math.max(0, Math.sin(t + 0.1)) * 0.95 * speedRatio;

                this.limbs.rearLeft.root.rotation.z = -Math.sin(t + 1.8) * 0.78 * speedRatio;
                this.limbs.rearLeft.kneeGroup.rotation.z = Math.max(0, Math.sin(t + 1.2)) * 0.85 * speedRatio;

                this.limbs.rearRight.root.rotation.z = -Math.sin(t + 2.3) * 0.78 * speedRatio;
                this.limbs.rearRight.kneeGroup.rotation.z = Math.max(0, Math.sin(t + 1.7)) * 0.85 * speedRatio;

                // Oscilação vertical do corpo e leve arfagem
                const bounceY = Math.abs(Math.sin(t * 0.5)) * 0.18 * speedRatio - (this.landingSquash * 0.3);
                this.bodyGroup.position.y = bounceY;
                this.bodyGroup.rotation.z = Math.sin(t) * 0.08 * speedRatio;

                // Balanço de pescoço e cabeça
                this.neckGroup.rotation.z = Math.sin(t + 0.5) * 0.09 * speedRatio;
                this.headGroup.rotation.z = -Math.sin(t + 0.8) * 0.12 * speedRatio;

                // Rabo fluido com o vento
                this.tailGroup.rotation.z = -Math.PI / 6 - (speedRatio * 0.45) + Math.sin(t * 2) * 0.15;
                this.tailGroup.rotation.y = Math.sin(t * 1.5) * 0.15 * speedRatio;

                // Som de cascos
                const stepPeriod = Math.PI * 2;
                const currentStepCycle = Math.floor(t / stepPeriod);
                if (currentStepCycle > this.lastHoofStep) {
                    this.lastHoofStep = currentStepCycle;
                    if (this.onHoofHit && this.currentSpeed > 3.0) {
                        this.onHoofHit(this, speedRatio);
                    }
                }
            } else {
                // Parado (Idle respirando)
                this.limbs.frontLeft.root.rotation.z = 0;
                this.limbs.frontLeft.kneeGroup.rotation.z = 0;
                this.limbs.frontRight.root.rotation.z = 0;
                this.limbs.frontRight.kneeGroup.rotation.z = 0;
                this.limbs.rearLeft.root.rotation.z = 0;
                this.limbs.rearLeft.kneeGroup.rotation.z = 0;
                this.limbs.rearRight.root.rotation.z = 0;
                this.limbs.rearRight.kneeGroup.rotation.z = 0;

                this.bodyGroup.position.y = Math.sin(t * 0.3) * 0.03;
                this.bodyGroup.rotation.z = 0;
                this.neckGroup.rotation.z = Math.sin(t * 0.3) * 0.04;
                this.tailGroup.rotation.z = -Math.PI / 5 + Math.sin(t * 0.5) * 0.06;
                this.tailGroup.rotation.y = Math.sin(t * 0.4) * 0.08;
            }
        }

        // Inclinação nas curvas (Roll/Banking): inclina o corpo elegantemente na direção da velocidade lateral
        const targetLean = THREE.MathUtils.clamp(-this.lateralVelocity * 0.038, -0.26, 0.26);
        this.currentLean = THREE.MathUtils.lerp(this.currentLean, targetLean, delta * 9.0);
        this.bodyGroup.rotation.x = this.currentLean;

        // Cabeça direcionada para onde está virando
        const targetYaw = THREE.MathUtils.clamp(this.lateralVelocity * 0.025, -0.3, 0.3);
        this.neckYaw = THREE.MathUtils.lerp(this.neckYaw, targetYaw, delta * 8.0);
        this.neckGroup.rotation.y = this.neckYaw;

        // Tremor suave em caso de tropeço
        if (this.stumbleTime > 0) {
            this.stumbleTime -= delta;
            this.mesh.rotation.z = (Math.random() - 0.5) * 0.12;
        } else {
            this.mesh.rotation.z = 0;
        }

        // Super Booster de Velocidade
        if (this.superBoostTimer > 0) {
            this.superBoostTimer -= delta;
            // Mantém a velocidade em alta potência sem drenar estamina
            if (this.superBoostTimer <= 0) {
                this.superBoostTimer = 0;
            }
        }

        // Estamina e Turbo Normal
        if (this.isBoosting && this.stamina > 0 && this.superBoostTimer <= 0) {
            this.stamina = Math.max(0, this.stamina - this.staminaDrainRate * delta);
            if (this.stamina <= 0) {
                this.isBoosting = false;
            }
        } else if (!this.isBoosting && this.stamina < this.maxStamina) {
            this.stamina = Math.min(this.maxStamina, this.stamina + this.staminaRegenRate * delta);
        }
    }
}

window.Horse3D = Horse3D;
