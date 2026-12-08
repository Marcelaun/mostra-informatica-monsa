/**
 * Moto Xtreme 3D - Física da Moto, Dinâmica de Marchas e Sistema de Manobras
 */
class BikePhysics {
    constructor() {
        // Posição e Orientação
        this.position = new THREE.Vector3(0, 0, 0);
        this.speed = 0; // m/s
        this.maxSpeed = 75; // ~270 km/h normal
        this.nitroMaxSpeed = 95; // ~342 km/h com nitro

        // Dinâmica Lateral (Curva e Inclinação)
        this.steerAngle = 0;
        this.leanAngle = 0;
        this.maxLean = 0.65; // radianos (~37 graus)

        // Dinâmica Vertical (Saltos e Gravidade)
        this.isAirborne = false;
        this.velocityY = 0;
        this.gravity = -24; // m/s²
        this.airTime = 0;

        // Manobras: Empinar (Wheelie)
        this.isWheelie = false;
        this.wheelieRatio = 0;
        this.wheelieTime = 0;

        // Marchas e RPM
        this.currentGear = 1;
        this.maxGears = 6;
        this.rpmRatio = 0;
        this.gearRatios = [0.18, 0.35, 0.52, 0.70, 0.86, 1.0];

        // Sistema de Nitro
        this.nitroAmount = 100; // Porcentagem (0 a 100)
        this.nitroActive = false;

        // Limites da Pista
        this.roadBoundX = 8.2;

        // Bounding Box da Moto para Colisão
        this.collisionBox = { width: 0.9, length: 2.2, height: 1.5 };
    }

    reset() {
        this.position.set(0, 0, 0);
        this.speed = 0;
        this.steerAngle = 0;
        this.leanAngle = 0;
        this.isAirborne = false;
        this.velocityY = 0;
        this.airTime = 0;
        this.isWheelie = false;
        this.wheelieRatio = 0;
        this.wheelieTime = 0;
        this.currentGear = 1;
        this.rpmRatio = 0;
        this.nitroAmount = 100;
        this.nitroActive = false;
    }

    update(delta, input) {
        // 1. GERENCIAMENTO DO NITRO
        if (input.nitro && this.nitroAmount > 5 && this.speed > 5) {
            this.nitroActive = true;
            this.nitroAmount = Math.max(0, this.nitroAmount - delta * 24);
        } else {
            this.nitroActive = false;
            // Regeneração lenta de nitro
            this.nitroAmount = Math.min(100, this.nitroAmount + delta * 5.5);
        }

        // 2. ACELERAÇÃO E FRENAGEM
        const currentTopSpeed = this.nitroActive ? this.nitroMaxSpeed : this.maxSpeed;

        if (input.throttle) {
            const accelRate = (this.nitroActive ? 22 : 14) * (1 - (this.speed / currentTopSpeed) * 0.75);
            this.speed = Math.min(currentTopSpeed, this.speed + accelRate * delta);
        } else if (input.brake) {
            // Freio potente
            if (this.speed > 0) {
                this.speed = Math.max(0, this.speed - 26 * delta);
            } else {
                // Marcha ré leve
                this.speed = Math.max(-6, this.speed - 8 * delta);
            }
        } else {
            // Atrito natural e freio motor
            const drag = 3.5 + (this.speed * 0.05);
            if (this.speed > 0) {
                this.speed = Math.max(0, this.speed - drag * delta);
            } else if (this.speed < 0) {
                this.speed = Math.min(0, this.speed + drag * delta);
            }
        }

        // 3. SISTEMA DE MARCHAS E RPM
        this.updateGears();

        // 4. DIREÇÃO E INCLINAÇÃO (LEANING)
        const steerInput = (input.right ? 1 : 0) - (input.left ? 1 : 0);
        const steerResponsiveness = Math.min(1.0, this.speed / 12);

        if (steerInput !== 0) {
            // Inclina na direção da curva
            const targetLean = steerInput * this.maxLean;
            this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, targetLean, delta * 9);

            // Deslocamento lateral proporcional à velocidade
            const lateralSpeed = steerInput * (6.0 + (this.speed * 0.16)) * steerResponsiveness;
            this.position.x += lateralSpeed * delta;
        } else {
            // Volta para a posição vertical
            this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, 0, delta * 12);
        }

        // Limites físicos da pista (Guarda-corpos)
        if (this.position.x < -this.roadBoundX) {
            this.position.x = -this.roadBoundX;
            this.speed *= 0.95; // Fricção no guarda-corpo
        } else if (this.position.x > this.roadBoundX) {
            this.position.x = this.roadBoundX;
            this.speed *= 0.95;
        }

        // 5. MANOBRA DE EMPINAR (WHEELIE)
        if (input.wheelie && this.speed > 6 && !this.isAirborne) {
            this.isWheelie = true;
            this.wheelieRatio = Math.min(1.0, this.wheelieRatio + delta * 3.5);
            this.wheelieTime += delta;
        } else {
            this.isWheelie = false;
            this.wheelieRatio = Math.max(0, this.wheelieRatio - delta * 4.0);
            this.wheelieTime = 0;
        }

        // 6. FÍSICA VERTICAL (SALTOS NAS RAMPAS / GRAVIDADE)
        if (this.isAirborne) {
            this.airTime += delta;
            this.velocityY += this.gravity * delta;
            this.position.y += this.velocityY * delta;

            if (this.position.y <= 0) {
                // Aterrissagem
                this.position.y = 0;
                this.velocityY = 0;
                this.isAirborne = false;
            }
        } else {
            this.position.y = 0;
        }

        // 7. AVANÇO LONGITUDINAL NA PISTA (Z)
        this.position.z += this.speed * delta;
    }

    launchFromRamp() {
        if (!this.isAirborne) {
            this.isAirborne = true;
            // Velocidade vertical baseada na velocidade horizontal
            this.velocityY = 8.5 + (this.speed * 0.18);
            this.airTime = 0;
        }
    }

    updateGears() {
        const speedRatio = Math.max(0, this.speed / this.maxSpeed);

        // Determina a marcha atual
        let gear = 1;
        for (let i = 0; i < this.gearRatios.length; i++) {
            if (speedRatio >= this.gearRatios[i] && i + 1 < this.gearRatios.length) {
                gear = i + 2;
            }
        }
        this.currentGear = gear;

        // RPM varia entre 0.2 (lenta) e 1.0 (corte de giro) dentro da faixa da marcha
        const prevRatio = gear > 1 ? this.gearRatios[gear - 2] : 0;
        const nextRatio = this.gearRatios[gear - 1];
        const gearProgress = (speedRatio - prevRatio) / Math.max(0.01, (nextRatio - prevRatio));

        this.rpmRatio = Math.min(1.0, Math.max(0.15, gearProgress));
    }

    getSpeedKmh() {
        return Math.round(this.speed * 3.6);
    }
}

window.BikePhysics = BikePhysics;
