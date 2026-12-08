/**
 * Superbike GP - Motorcycle Physics & Dynamics
 * Simulação física arcade de alta velocidade para motos esportivas
 */
class MotorcyclePhysics {
  constructor() {
    // Posição e orientação no espaço 3D
    this.position = new THREE.Vector3(0, 0, 0);
    this.quaternion = new THREE.Quaternion();
    this.heading = 0; // Ângulo de guinada (Yaw)
    this.leanAngle = 0; // Ângulo de inclinação na curva (Roll)
    this.pitchAngle = 0; // Empinada / Frenagem frontal (Pitch)

    // Velocidades
    this.speed = 0; // m/s
    this.speedKmh = 0;
    this.angularVelocity = 0;

    // Transmissão e Marchas
    this.currentGear = 1;
    this.rpm = 1500;
    this.gearRatios = [
      { maxSpeed: 18, minRPM: 1500, maxRPM: 14000 }, // 1ª marcha (~65 km/h)
      { maxSpeed: 31, minRPM: 6000, maxRPM: 14000 }, // 2ª marcha (~112 km/h)
      { maxSpeed: 45, minRPM: 7500, maxRPM: 14000 }, // 3ª marcha (~162 km/h)
      { maxSpeed: 58, minRPM: 8500, maxRPM: 14000 }, // 4ª marcha (~208 km/h)
      { maxSpeed: 69, minRPM: 9000, maxRPM: 14000 }, // 5ª marcha (~248 km/h)
      { maxSpeed: 82, minRPM: 9500, maxRPM: 14500 }  // 6ª marcha (~295 km/h)
    ];

    // Constantes de Desempenho
    this.maxSpeedBase = 72; // ~260 km/h
    this.maxSpeedNitro = 86; // ~310 km/h
    this.accelPower = 22.0; // m/s²
    this.brakingPower = 34.0;
    this.dragCoeff = 0.0035;
    this.rollingResistance = 0.985;
    this.maxLeanAngle = 0.85; // ~49 graus de inclinação (MotoGP style)

    // Sistema de Nitro
    this.nitro = 100;
    this.maxNitro = 100;
    this.isNitroActive = false;

    // Estado de derrapagem e off-road
    this.isDrifting = false;
    this.isOffTrack = false;
    this.driftAngle = 0;

    // Efeitos visuais
    this.frontWheelSteer = 0;
    this.wheelRotation = 0;
    this.suspensionBounce = 0;

    // Rastreamento de progresso na pista
    this.splineProgress = 0; // 0.0 a 1.0
    this.lap = 1;
    this.totalDistance = 0;
    this.lastCheckpointProgress = 0;

    // Callback de som
    this.onGearShift = null;
  }

  update(inputs, dt, track) {
    if (dt <= 0 || dt > 0.1) dt = 0.016; // Trava delta time

    // 1. Processar Nitro
    if (inputs.nitro && this.nitro > 0 && inputs.throttle > 0.1) {
      this.isNitroActive = true;
      this.nitro = Math.max(0, this.nitro - 20 * dt);
    } else {
      this.isNitroActive = false;
      // Regeneração contínua de nitro
      this.nitro = Math.min(this.maxNitro, this.nitro + 7 * dt);
    }

    const currentMaxSpeed = this.isNitroActive ? this.maxSpeedNitro : this.maxSpeedBase;
    const accelMult = this.isNitroActive ? 1.75 : 1.0;

    // 2. Aceleração e Frenagem Aperfeiçoadas
    let appliedForce = 0;

    if (inputs.throttle > 0) {
      // Potência alta na saída para arrancada forte e ágil
      const speedRatio = Math.min(1.0, Math.max(0, this.speed) / currentMaxSpeed);
      const torque = Math.max(16.0, (1.0 - Math.pow(speedRatio, 1.4)) * 28.0 * accelMult);
      appliedForce += torque * inputs.throttle;
    }

    if (inputs.brake > 0) {
      appliedForce -= this.brakingPower * inputs.brake;
    }

    // Ré suave se o jogador estiver parado e segurar freio / ré (S / Seta Baixo)
    if (inputs.reverse && this.speed < 1.0) {
      appliedForce -= 10.0;
    }

    // 3. Resistência do Ar e Atrito com Solo
    const aeroDrag = this.dragCoeff * this.speed * Math.abs(this.speed);
    let terrainFriction = this.isOffTrack ? 2.2 : 0.6;

    // Freio de mão / Drift
    if (inputs.handbrake) {
      terrainFriction *= 1.6;
      this.isDrifting = Math.abs(this.speed) > 6.0;
    } else {
      this.isDrifting = false;
    }

    // Integração da velocidade linear
    this.speed += (appliedForce - aeroDrag - (this.speed * terrainFriction)) * dt;

    // Prevenir ré descontrolada
    if (this.speed < -6.0) this.speed = -6.0;

    this.speedKmh = Math.max(0, this.speed * 3.6);

    // 4. Câmbio e Cálculo de RPM
    this.updateGearsAndRPM(inputs.throttle, dt);

    // 5. Direção e Dinâmica de Inclinação (Correção de Teclas Esquerda/Direita)
    // steer < 0: Esquerda (A / Seta Esquerda)
    // steer > 0: Direita (D / Seta Direita)
    const steerSens = Math.max(0.5, 1.0 - (this.speed / currentMaxSpeed) * 0.4);
    const targetSteer = inputs.steer * steerSens;

    // Rotação da roda dianteira (Gira para a esquerda se targetSteer < 0, para a direita se targetSteer > 0)
    this.frontWheelSteer = THREE.MathUtils.lerp(this.frontWheelSteer, -targetSteer * 0.42, dt * 14);

    // Velocidade de curva: permite manobrar mesmo em velocidade baixa sem travar a moto
    const speedFactor = Math.max(0.35, Math.min(1.0, Math.abs(this.speed) / 12.0));
    const turnDirection = this.speed < -0.5 ? -1 : 1; // Inverte direção na ré
    const turnRate = targetSteer * (2.8 + (Math.abs(this.speed) / 30.0) * 0.8) * turnDirection * speedFactor;
    this.heading += turnRate * dt;

    // Ângulo de inclinação (Roll) realista da moto:
    // targetSteer < 0 (Esquerda) => leanAngle > 0 (inclina para a esquerda)
    // targetSteer > 0 (Direita)  => leanAngle < 0 (inclina para a direita)
    const targetLean = -targetSteer * this.maxLeanAngle * Math.min(1.0, Math.abs(this.speed) / 8.0);
    this.leanAngle = THREE.MathUtils.lerp(this.leanAngle, targetLean, dt * 9.0);

    // Drift / Escorregamento da traseira
    if (this.isDrifting) {
      const targetDrift = -targetSteer * 0.35;
      this.driftAngle = THREE.MathUtils.lerp(this.driftAngle, targetDrift, dt * 7.0);
    } else {
      this.driftAngle = THREE.MathUtils.lerp(this.driftAngle, 0, dt * 8.0);
    }

    // Efeito de empinar leve na arrancada e mergulho na frenagem
    const targetPitch = (inputs.throttle * (this.isNitroActive ? 0.08 : 0.04)) - (inputs.brake * 0.06);
    this.pitchAngle = THREE.MathUtils.lerp(this.pitchAngle, targetPitch, dt * 7.0);

    // 6. Atualizar Posição no Espaço
    const moveHeading = this.heading + this.driftAngle;
    const forwardX = Math.sin(moveHeading);
    const forwardZ = Math.cos(moveHeading);

    this.position.x += forwardX * this.speed * dt;
    this.position.z += forwardZ * this.speed * dt;

    // Rotação contínua das rodas
    this.wheelRotation += (this.speed / 0.32) * dt;

    // 7. Checagem com a Pista (Elevação e se está dentro do asfalto)
    if (track) {
      this.updateTrackInteraction(track, dt);
    }
  }

  updateGearsAndRPM(throttle, dt) {
    const curRatio = this.gearRatios[this.currentGear - 1];

    // Troca para cima (Upshift)
    if (this.speed > curRatio.maxSpeed && this.currentGear < this.gearRatios.length) {
      this.currentGear++;
      if (this.onGearShift) this.onGearShift(this.currentGear);
      this.rpm = this.gearRatios[this.currentGear - 1].minRPM + 1500;
    }
    // Troca para baixo (Downshift)
    else if (this.currentGear > 1 && this.speed < this.gearRatios[this.currentGear - 2].maxSpeed * 0.9) {
      this.currentGear--;
      if (this.onGearShift) this.onGearShift(this.currentGear);
    }

    // Interpolação de RPM proporcional à velocidade na marcha atual
    const ratio = this.gearRatios[this.currentGear - 1];
    const prevMax = this.currentGear > 1 ? this.gearRatios[this.currentGear - 2].maxSpeed : 0;
    const progressInGear = Math.max(0, Math.min(1.0, (this.speed - prevMax) / (ratio.maxSpeed - prevMax + 0.001)));

    const baseRPM = ratio.minRPM + progressInGear * (ratio.maxRPM - ratio.minRPM);
    const throttleBonus = throttle * 1200;

    this.rpm = THREE.MathUtils.lerp(this.rpm, baseRPM + throttleBonus, dt * 14.0);
  }

  updateTrackInteraction(track, dt) {
    // Encontrar ponto mais próximo na spline da pista
    const trackInfo = track.getTrackInfoAtPosition(this.position);

    // Altura do solo na pista
    const targetY = trackInfo.elevation;
    this.position.y = THREE.MathUtils.lerp(this.position.y, targetY, dt * 16.0);

    // Distância lateral exata do centro da pista
    const distFromCenter = trackInfo.distanceFromCenter;
    const halfWidth = track.trackWidth * 0.5;

    // Fora do asfalto (Grama / Brita)
    this.isOffTrack = distFromCenter > halfWidth;

    // Colisão com barreiras externas (Guardrails) - Suave sem travar a moto!
    const barrierLimit = halfWidth + 2.5;
    if (distFromCenter > barrierLimit) {
      // Repulsão suave de volta em direção à pista
      const toCenter = trackInfo.centerVector.clone().sub(this.position);
      toCenter.y = 0;
      toCenter.normalize();

      const penetration = distFromCenter - barrierLimit;
      this.position.addScaledVector(toCenter, Math.min(penetration + 0.08, 0.35));

      // Desliza a moto ao longo do sentido da pista para não perder tração
      this.heading = THREE.MathUtils.lerp(this.heading, trackInfo.heading, dt * 3.5);

      // Redução leve apenas se estiver muito rápido, nunca para a moto!
      if (this.speed > 16.0) {
        this.speed *= 0.96;
      }

      if (window.gameAudio && Math.random() < 0.15) {
        window.gameAudio.playCrash();
      }
    }

    // Progresso de volta
    const prevProgress = this.splineProgress;
    this.splineProgress = trackInfo.progress;

    // Detectar cruzamento da linha de chegada (quando vai de 0.95+ para 0.05-)
    if (prevProgress > 0.85 && this.splineProgress < 0.15) {
      this.lap++;
    } else if (prevProgress < 0.15 && this.splineProgress > 0.85) {
      // Andando na contramão
      this.lap = Math.max(1, this.lap - 1);
    }

    this.totalDistance = (this.lap - 1) * track.trackLength + (this.splineProgress * track.trackLength);
  }

  // Recupera a moto no centro da pista mais próxima
  resetToTrack(track) {
    if (!track) return;
    const nearest = track.getNearestPointOnTrack(this.position);
    this.position.copy(nearest.point);
    this.position.y += 0.4;
    this.heading = nearest.heading;
    this.speed = 0;
    this.leanAngle = 0;
    this.pitchAngle = 0;
    this.driftAngle = 0;
  }
}

window.MotorcyclePhysics = MotorcyclePhysics;

