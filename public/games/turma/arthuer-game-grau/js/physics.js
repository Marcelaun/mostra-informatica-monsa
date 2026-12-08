/**
 * Motor de Física e Mecânica do Grau
 * - Marchas (1ª a 5ª), rotação do motor (RPM), torque e velocidade
 * - Dinâmica real de empinar (Grau):
 *    * Aceleração puxa a frente para cima
 *    * Freio traseiro ("pé no freio") baixa a frente e mantém o equilíbrio
 *    * Ponto de equilíbrio (Sweet Spot) entre 55° e 75°
 *    * Zona de raspagem da rabeta (78° a 87°) com faíscas intensas
 *    * Limite de capotagem (> 88°): tombo se não pisar no freio a tempo!
 * - Sistema de combos e pontuação de manobras
 */

class BikePhysics {
    constructor() {
        // Posição e velocidade no mundo
        this.x = 0;
        this.y = 0;
        this.z = 0;
        this.speed = 0; // m/s
        this.maxSpeed = 50; // ~180 km/h
        this.acceleration = 0;

        // Câmbio e Motor
        this.gear = 1;
        this.maxGears = 5;
        this.gearRatios = [0, 3.2, 2.1, 1.5, 1.1, 0.85];
        this.rpm = 1200; // Marcha lenta
        this.maxRpm = 10500;
        this.isRedline = false;
        this.isCutting = false;

        // Dinâmica do Grau (em radianos)
        this.wheelieAngle = 0; // 0 = chão, ~1.1 rad (63°) = equilíbrio, ~1.4 rad (80°) = raspando
        this.wheelieVelocity = 0;
        this.targetWheelieAngle = 0;
        this.isScraping = false;
        this.scrapeIntensity = 0;
        this.isWheelie = false;
        this.wheelieTime = 0;

        // Direção e inclinação
        this.steerAngle = 0;
        this.leanAngle = 0;

        // Estado do jogo / queda
        this.isCrashed = false;
        this.crashTime = 0;
        this.crashReason = '';

        // Manobras
        this.currentTrick = 0; // 0 = normal, 1 = uma mão, 2 = no pé

        // Pontuação e Combos
        this.score = 0;
        this.comboMultiplier = 1;
        this.comboTimer = 0;
        this.grauDistance = 0;
        this.bestGrauTime = 0;
        this.trickName = '';
        this.trickDisplayTimer = 0;
    }

    reset() {
        this.x = 0;
        this.y = 0;
        this.speed = 0;
        this.gear = 1;
        this.rpm = 1200;
        this.wheelieAngle = 0;
        this.wheelieVelocity = 0;
        this.steerAngle = 0;
        this.leanAngle = 0;
        this.isCrashed = false;
        this.crashTime = 0;
        this.crashReason = '';
        this.isScraping = false;
        this.currentTrick = 0;
        this.comboMultiplier = 1;
        this.comboTimer = 0;
        this.trickName = '';
        this.trickDisplayTimer = 0;
    }

    update(dt, inputs, bumpHeight = 0) {
        // Temporizador de exibição de manobra na tela
        if (this.trickDisplayTimer > 0) {
            this.trickDisplayTimer -= dt;
            if (this.trickDisplayTimer <= 0 && !this.isWheelie) {
                this.trickName = '';
            }
        }

        if (this.isCrashed) {
            this.crashTime += dt;
            // Desaceleração rápida ao cair
            this.speed = Math.max(0, this.speed - 30 * dt);
            this.z += this.speed * dt;
            // Moto desliza deitada no asfalto (sem empinar no céu)
            this.wheelieAngle = Math.max(0, this.wheelieAngle - 6.0 * dt);
            this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, 1.35, 8 * dt);
            return;
        }

        // ==========================================
        // 1. ACELERAÇÃO, MARCHAS E RPM
        // ==========================================
        const throttle = inputs.throttle ? 1.0 : 0.0;
        const frontBrake = inputs.brake ? 1.0 : 0.0;
        const rearBrake = inputs.rearBrake ? 1.0 : 0.0;
        this.isCutting = inputs.corteGiro;

        // Se estiver cortando o giro voluntariamente (botão do corte)
        if (this.isCutting) {
            this.rpm = this.maxRpm;
            this.isRedline = true;
        } else if (throttle > 0) {
            // Acelera o RPM da marcha atual
            const targetRpm = Math.min(this.maxRpm, 1400 + (this.speed / (this.maxSpeed / this.maxGears * this.gear)) * 8500 + throttle * 1200);
            this.rpm += (targetRpm - this.rpm) * 12 * dt;

            // Troca de marcha automática inteligente para sensação de moto potente
            if (this.rpm >= 9800 && this.gear < this.maxGears) {
                this.gear++;
                this.rpm = 5800; // Queda de giro na troca de marcha
                if (window.soundEngine) window.soundEngine.triggerBackfire(true);
            }
        } else {
            // Desaceleração do motor / freio motor
            const idleRpm = 1200;
            this.rpm += (idleRpm - this.rpm) * 4 * dt;
            if (this.rpm < 2800 && this.gear > 1) {
                this.gear--;
                this.rpm = 4200;
            }
        }

        this.isRedline = this.rpm >= this.maxRpm - 200 || this.isCutting;

        // Potência de tração baseada na marcha e aceleração
        let engineForce = 0;
        if (!this.isCutting && throttle > 0) {
            const gearFactor = (6 - this.gear) * 0.28;
            engineForce = 18.0 * gearFactor * throttle;
        }

        // Resistência do ar e atrito
        const dragForce = 0.006 * this.speed * this.speed + 0.3;
        const brakingForce = (frontBrake * 24.0) + (rearBrake * 18.0);

        this.acceleration = engineForce - dragForce - brakingForce;
        this.speed = Math.max(0, Math.min(this.maxSpeed, this.speed + this.acceleration * dt));

        // Posição no eixo Z (avanço para frente)
        this.z += this.speed * dt;

        // ==========================================
        // 2. FÍSICA DO GRAU (WHEELIE DYNAMICS)
        // ==========================================
        // Comando para puxar o grau (Shift, Barra de Espaço ou Botão de Grau)
        const pullWheelie = inputs.pullWheelie || (inputs.throttle && inputs.rearBrake);

        // Torque de empinar:
        // Aumenta quando acelera em marcha baixa ou com o botão de puxar
        let wheelieTorque = 0;

        if (pullWheelie) {
            // Puxada forte no guidão
            wheelieTorque += (this.speed > 2.0 ? 5.8 : 3.5);
            // Salto na lombada ajuda a empinar muito mais alto!
            if (bumpHeight > 0.05) wheelieTorque += 6.0;
        } else if (throttle > 0 && this.gear === 1 && this.speed > 3.0 && this.speed < 18.0) {
            // Subida natural de potência da 1ª marcha
            wheelieTorque += 2.2;
        }

        // FREIO TRASEIRO: é a chave mestre do grau ("o pé no freio")
        if (rearBrake > 0) {
            // Freio traseiro derruba a frente rapidamente
            wheelieTorque -= 9.5 * rearBrake;
        }

        // Freio dianteiro derruba e desestabiliza
        if (frontBrake > 0) {
            wheelieTorque -= 12.0 * frontBrake;
        }

        // Efeito da gravidade dependendo do ângulo:
        // Perto de 65° (1.13 rad), o centro de gravidade se alinha sobre a roda traseira (Sweet Spot)
        // Abaixo de 60°, a gravidade puxa a frente para baixo com força
        const sweetSpot = 1.15; // ~66 graus
        const gravityTorque = -4.5 * Math.cos(this.wheelieAngle);

        this.wheelieVelocity += (wheelieTorque + gravityTorque) * dt;
        // Amortecimento do ar e da suspensão
        this.wheelieVelocity *= Math.pow(0.85, dt * 60);

        this.wheelieAngle += this.wheelieVelocity * dt;

        // Limite inferior: roda no chão
        if (this.wheelieAngle < 0) {
            this.wheelieAngle = 0;
            this.wheelieVelocity = 0;
        }

        // ==========================================
        // 3. ZONAS DO GRAU E RASPAGEM DA RABETA
        // ==========================================
        // 78 graus em radianos = ~1.36 rad
        const scrapeAngle = 1.36;
        // 88 graus em radianos = ~1.54 rad (Capotamento fatal!)
        const crashAngle = 1.54;

        if (this.wheelieAngle >= scrapeAngle) {
            this.isScraping = true;
            this.scrapeIntensity = (this.wheelieAngle - scrapeAngle) / (crashAngle - scrapeAngle);
            // Atrito mecânico da rabeta no chão freia a moto levemente e limita rotação
            this.wheelieVelocity -= 4.0 * dt;
            this.speed = Math.max(0, this.speed - 3.5 * dt);

            // Bônus de pontuação por raspar a rabeta
            this.addTrickScore("RASPANDO A RABETA!", 15);
        } else {
            this.isScraping = false;
            this.scrapeIntensity = 0;
        }

        // QUEDA / CAPOTOU DE GRAU: Se passar do ângulo limite sem pisar no freio!
        if (this.wheelieAngle > crashAngle) {
            this.triggerCrash("DEU GRAU DEMAIS! CAPOTOU PRA TRÁS!");
        }

        // Estado "No Grau"
        if (this.wheelieAngle > 0.45 && this.speed > 4.0) {
            this.isWheelie = true;
            this.wheelieTime += dt;
            this.grauDistance += this.speed * dt;

            // Bônus contínuo do grau
            const sweetSpotBonus = Math.abs(this.wheelieAngle - sweetSpot) < 0.15 ? 2.5 : 1.0;
            this.comboTimer = 2.0; // Mantém o combo vivo
            this.comboMultiplier = Math.min(10, 1 + Math.floor(this.wheelieTime * 1.5));
            this.score += Math.round(10 * this.comboMultiplier * sweetSpotBonus * dt * 60);

            if (this.wheelieTime > this.bestGrauTime) {
                this.bestGrauTime = this.wheelieTime;
            }

            if (this.isScraping) {
                this.trickName = "🔥 RASPANDO A RABETA! 🔥";
            } else if (sweetSpotBonus > 1.5) {
                this.trickName = "✨ NO PONTO DO GRAU! ✨";
            } else {
                this.trickName = "NO GRAU!";
            }
        } else {
            this.isWheelie = false;
            this.wheelieTime = 0;
            // Decaimento do combo
            if (this.comboTimer > 0) {
                this.comboTimer -= dt;
                if (this.comboTimer <= 0) {
                    this.comboMultiplier = 1;
                    this.trickName = '';
                }
            }
        }

        // ==========================================
        // 4. DIREÇÃO E INCLINAÇÃO (STEER & LEAN)
        // ==========================================
        let steerInput = 0;
        if (inputs.steerLeft) steerInput += 1;
        if (inputs.steerRight) steerInput -= 1;

        // Esterçamento mais suave em altas velocidades
        const steerSpeedFactor = Math.max(0.2, 1.0 - (this.speed / this.maxSpeed) * 0.7);
        const targetSteer = steerInput * 0.45 * steerSpeedFactor;
        this.steerAngle += (targetSteer - this.steerAngle) * 14 * dt;

        // Inclinação lateral da moto (lean) nas curvas
        const targetLean = steerInput * (this.speed / 18.0) * 0.55;
        this.leanAngle += (targetLean - this.leanAngle) * 8 * dt;

        // Deslocamento lateral X na pista
        const lateralSpeed = this.speed * Math.sin(-this.steerAngle * 0.8);
        this.x += lateralSpeed * dt;

        // Limite da pista (não sair completamente para fora do mundo)
        const roadBoundary = 6.2;
        if (Math.abs(this.x) > roadBoundary) {
            this.x = Math.sign(this.x) * roadBoundary;
            this.speed *= 0.95;
            // Se colidir na guia da calçada em alta velocidade no grau, tombo!
            if (this.isWheelie && this.speed > 20) {
                this.triggerCrash("BATEU NA GUIA DA CALÇADA!");
            }
        }

        // Altura Y com quebra-molas
        this.y = bumpHeight;

        // Manobras extras (soltar uma mão)
        this.currentTrick = inputs.trick1 ? 1 : 0;
        if (this.currentTrick === 1 && this.isWheelie) {
            this.addTrickScore("SEM UMA MÃO!", 25);
        }
    }

    addTrickScore(name, pts) {
        this.score += pts * this.comboMultiplier;
        this.trickName = name;
        this.trickDisplayTimer = 1.0;
    }

    triggerCrash(reason = 'CAPOTOU!') {
        if (this.isCrashed) return;
        this.isCrashed = true;
        this.crashTime = 0;
        this.crashReason = reason;
        this.comboMultiplier = 1;
        this.trickName = '💥 ' + reason;
        if (window.soundEngine) {
            window.soundEngine.playCrash();
        }
    }
}

window.BikePhysics = BikePhysics;

