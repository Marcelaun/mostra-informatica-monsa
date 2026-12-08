/**
 * Superbike GP - AI Rival Racers
 * Pilotos adversários controlados por inteligência artificial com física e traçados dinâmicos
 */
class AIRivalsManager {
  constructor(scene, track) {
    this.scene = scene;
    this.track = track;
    this.rivals = [];

    // Configuração dos 4 adversários do GP
    this.rivalConfigs = [
      { name: "Marc #93", color: 0xff1e27, maxSpeed: 68, skill: 0.95, gridOffset: { lateral: -2.8, longitudinal: -12 } },
      { name: "Valentino #46", color: 0x0088ff, maxSpeed: 66, skill: 0.92, gridOffset: { lateral: 2.8, longitudinal: -18 } },
      { name: "Fabio #20", color: 0x00ff66, maxSpeed: 65, skill: 0.88, gridOffset: { lateral: -3.0, longitudinal: -26 } },
      { name: "Pecco #63", color: 0xffaa00, maxSpeed: 67, skill: 0.93, gridOffset: { lateral: 2.5, longitudinal: -34 } }
    ];

    this.initRivals();
  }

  initRivals() {
    this.rivalConfigs.forEach(cfg => {
      const model = new MotorcycleModel(cfg.color, false);
      this.scene.add(model.mesh);

      const rival = {
        name: cfg.name,
        color: cfg.color,
        model: model,
        maxSpeed: cfg.maxSpeed,
        skill: cfg.skill,
        gridOffset: cfg.gridOffset,

        // Estado físico simulado
        position: new THREE.Vector3(),
        speed: 0,
        speedKmh: 0,
        heading: 0,
        leanAngle: 0,
        wheelRotation: 0,
        frontWheelSteer: 0,

        // Traçado na pista
        splineProgress: 0,
        lap: 1,
        totalDistance: 0,
        lateralOffset: cfg.gridOffset.lateral,
        targetOffset: cfg.gridOffset.lateral,
        laneWanderTimer: Math.random() * 3
      };

      this.rivals.push(rival);
    });

    this.resetToGrid();
  }

  resetToGrid() {
    const startSample = this.track.sampledPoints[0];

    this.rivals.forEach(r => {
      // Posiciona na grelha de largada atrás do jogador
      const gridPos = startSample.point.clone()
        .addScaledVector(startSample.binormal, r.gridOffset.lateral)
        .addScaledVector(startSample.tangent, r.gridOffset.longitudinal);

      r.position.copy(gridPos);
      r.position.y += 0.35;
      r.speed = 0;
      r.speedKmh = 0;
      r.heading = startSample.heading;
      r.leanAngle = 0;
      r.wheelRotation = 0;
      r.frontWheelSteer = 0;
      r.splineProgress = 0;
      r.lap = 1;
      r.totalDistance = r.gridOffset.longitudinal;
      r.lateralOffset = r.gridOffset.lateral;

      r.model.mesh.position.copy(r.position);
      r.model.mesh.rotation.y = r.heading;
    });
  }

  update(dt, playerPosition, isRaceActive) {
    if (dt <= 0 || dt > 0.1) dt = 0.016;

    this.rivals.forEach((r, idx) => {
      if (!isRaceActive) {
        // Antes da largada, motos imóveis
        return;
      }

      // 1. Atualizar timer de troca de linha / ultrapassagem
      r.laneWanderTimer -= dt;
      if (r.laneWanderTimer <= 0) {
        r.targetOffset = (Math.random() - 0.5) * (this.track.trackWidth * 0.65);
        r.laneWanderTimer = 2.0 + Math.random() * 3.0;
      }
      r.lateralOffset = THREE.MathUtils.lerp(r.lateralOffset, r.targetOffset, dt * 1.5);

      // 2. Análise da curvatura da pista à frente para frear ou acelerar
      const lookAheadProgress = (r.splineProgress + 0.04) % 1.0;
      const curIdx = Math.floor(r.splineProgress * this.track.numSamples) % this.track.numSamples;
      const aheadIdx = Math.floor(lookAheadProgress * this.track.numSamples) % this.track.numSamples;

      const curTangent = this.track.sampledPoints[curIdx].tangent;
      const aheadTangent = this.track.sampledPoints[aheadIdx].tangent;
      const curveAngle = curTangent.angleTo(aheadTangent);

      // Curvas fechadas exigem frenagem
      const curveSpeedLimit = Math.max(28, r.maxSpeed * (1.0 - curveAngle * 1.8 * (1.1 - r.skill * 0.2)));

      // Aceleração / Frenagem da IA
      if (r.speed < curveSpeedLimit) {
        r.speed += (16.0 * r.skill) * dt;
      } else {
        r.speed -= 26.0 * dt;
      }
      r.speed = Math.max(0, Math.min(r.maxSpeed, r.speed));
      r.speedKmh = r.speed * 3.6;

      // 3. Progresso na spline
      const deltaProgress = (r.speed * dt) / this.track.trackLength;
      const prevProgress = r.splineProgress;
      r.splineProgress = (r.splineProgress + deltaProgress) % 1.0;

      // Volta completada
      if (prevProgress > 0.85 && r.splineProgress < 0.15) {
        r.lap++;
      }
      r.totalDistance = (r.lap - 1) * this.track.trackLength + (r.splineProgress * this.track.trackLength);

      // 4. Calcular Posição 3D correspondente
      const sampleIdx = Math.floor(r.splineProgress * this.track.numSamples) % this.track.numSamples;
      const sample = this.track.sampledPoints[sampleIdx];

      const targetPos = sample.point.clone().addScaledVector(sample.binormal, r.lateralOffset);
      r.position.x = THREE.MathUtils.lerp(r.position.x, targetPos.x, dt * 12.0);
      r.position.z = THREE.MathUtils.lerp(r.position.z, targetPos.z, dt * 12.0);
      r.position.y = sample.point.y + 0.35;

      // 5. Orientação e Inclinação (Lean)
      const targetHeading = sample.heading;
      r.heading = targetHeading;

      // Inclinação proporcional à curvatura e velocidade
      const turnDir = aheadTangent.x * curTangent.z - aheadTangent.z * curTangent.x;
      const targetLean = -turnDir * 0.75 * Math.min(1.0, r.speed / 20.0);
      r.leanAngle = THREE.MathUtils.lerp(r.leanAngle, targetLean, dt * 6.0);

      // Rotação das rodas e guidão
      r.wheelRotation += (r.speed / 0.32) * dt;
      r.frontWheelSteer = -turnDir * 0.25;

      // 6. Atualizar Modelo 3D da Moto do Adversário
      const mockPhysics = {
        position: r.position,
        heading: r.heading,
        leanAngle: r.leanAngle,
        pitchAngle: 0,
        frontWheelSteer: r.frontWheelSteer,
        wheelRotation: r.wheelRotation,
        speed: r.speed,
        maxLeanAngle: 0.85,
        isNitroActive: false
      };

      r.model.update(mockPhysics, dt);

      // 7. Colisão física leve com a moto do Jogador
      if (playerPosition) {
        const distToPlayer = r.position.distanceTo(playerPosition);
        if (distToPlayer < 1.4) {
          // Desvio mútuo
          const repel = r.position.clone().sub(playerPosition).normalize();
          r.lateralOffset += repel.x * 0.6;
          r.speed *= 0.85;
        }
      }
    });
  }

  getAllRacersProgress(playerTotalDistance) {
    const list = [
      { name: "Você", isPlayer: true, distance: playerTotalDistance }
    ];

    this.rivals.forEach(r => {
      list.push({
        name: r.name,
        isPlayer: false,
        distance: r.totalDistance
      });
    });

    // Ordena do que percorreu maior distância para o menor
    list.sort((a, b) => b.distance - a.distance);

    // Retorna a posição do jogador (1 = 1º lugar, etc.)
    const playerRank = list.findIndex(item => item.isPlayer) + 1;
    return {
      rank: playerRank,
      totalRacers: list.length,
      leaderboard: list
    };
  }
}

window.AIRivalsManager = AIRivalsManager;

