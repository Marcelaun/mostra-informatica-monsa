/**
 * O LADRÃO DE OVOS 3D - INTELIGÊNCIA ARTIFICIAL DOS GUARDIÕES
 * Máquina de estados: SLEEPING, PATROLLING, SUSPICIOUS, CHASING, STUNNED
 */

class GuardAI {
  constructor(options = {}) {
    this.type = options.type || 'rooster'; // 'rooster' ou 'dragon'
    this.initialState = options.state || 'PATROLLING';
    this.state = this.initialState;

    this.patrolSpeed = options.patrolSpeed || 2.4;
    this.chaseSpeed = options.chaseSpeed || 5.2;
    this.hearingRadius = options.hearingRadius || 14.0;
    this.visionRange = options.visionRange || 18.0;
    this.visionAngle = (options.visionAngleDeg || 68) * (Math.PI / 180);

    this.waypoints = options.waypoints || [];
    this.currentWaypointIndex = 0;
    this.waypointWaitTime = 0;

    this.investigationPoint = new THREE.Vector3();
    this.investigationTimer = 0;

    this.stunTimer = 0;
    this.snoreTimer = 0;

    this.alertMeter = 0; // 0 a 100%
    this.isAlerting = false;

    // Criar o modelo visual 3D
    this.model = GameModels.createGuardian(this.type);
    this.mesh = this.model.mesh;

    // Posição inicial
    if (options.position) {
      this.mesh.position.copy(options.position);
    }
    if (options.rotationY !== undefined) {
      this.mesh.rotation.y = options.rotationY;
    }

    // Vetores temporários para cálculos de física e IA
    this.forward = new THREE.Vector3();
    this.toPlayer = new THREE.Vector3();
  }

  update(delta, player, obstacles = [], soundWaves = []) {
    // 1. Atualizar temporizador de atordoamento (Bomba de Fumaça)
    if (this.state === 'STUNNED') {
      this.stunTimer -= delta;
      this.model.updateVisualState('SUSPICIOUS', delta, 0);
      if (this.stunTimer <= 0) {
        this.state = this.initialState === 'SLEEPING' ? 'PATROLLING' : this.initialState;
        this.alertMeter = 0;
      }
      return;
    }

    // 2. Ouvir ondas de ruído do jogador (Passos correndo / Isca)
    this.checkHearing(player, soundWaves);

    // 3. Verificação de Visão do Jogador (Cone de Visão)
    const canSeePlayer = this.checkVision(player, obstacles);

    // 4. Execução da Máquina de Estados
    switch (this.state) {
      case 'SLEEPING':
        this.updateSleeping(delta, canSeePlayer, player);
        break;

      case 'PATROLLING':
        this.updatePatrolling(delta, canSeePlayer, player);
        break;

      case 'SUSPICIOUS':
        this.updateSuspicious(delta, canSeePlayer, player);
        break;

      case 'CHASING':
        this.updateChasing(delta, canSeePlayer, player);
        break;
    }

    // 5. Atualizar animação do modelo visual
    const currentSpeed = this.state === 'CHASING' ? this.chaseSpeed : (this.state === 'PATROLLING' ? this.patrolSpeed : 0);
    this.model.updateVisualState(this.state, delta, currentSpeed);
  }

  // Estado: ADORMECIDO (Zzz)
  updateSleeping(delta, canSeePlayer, player) {
    this.snoreTimer -= delta;
    if (this.snoreTimer <= 0) {
      this.snoreTimer = 2.5 + Math.random() * 1.5;
      if (window.audioEngine) window.audioEngine.playGuardSnore();
    }

    // Se o jogador estiver muito próximo sem agachar ou fizer barulho, o monstro acorda!
    const distToPlayer = this.mesh.position.distanceTo(player.mesh.position);
    if (distToPlayer < 4.5 && !player.isCrouching) {
      this.wakeUp(player.mesh.position);
    }
  }

  wakeUp(targetPos) {
    if (this.state === 'SLEEPING') {
      this.state = 'SUSPICIOUS';
      this.investigationPoint.copy(targetPos);
      this.investigationTimer = 4.0;
      this.alertMeter = 60;
      if (window.audioEngine) window.audioEngine.playGuardAlert();
    }
  }

  // Estado: PATRULHANDO (Verde)
  updatePatrolling(delta, canSeePlayer, player) {
    // Reduzir alerta gradualmente se calmo
    if (this.alertMeter > 0) {
      this.alertMeter = Math.max(0, this.alertMeter - delta * 25);
    }

    if (canSeePlayer) {
      this.alertMeter += delta * 70;
      if (this.alertMeter >= 100) {
        this.triggerChase(player);
        return;
      } else if (this.alertMeter >= 40) {
        this.state = 'SUSPICIOUS';
        this.investigationPoint.copy(player.mesh.position);
        this.investigationTimer = 3.5;
        return;
      }
    }

    // Mover-se entre os waypoints de patrulha
    if (this.waypoints.length === 0) return;

    if (this.waypointWaitTime > 0) {
      this.waypointWaitTime -= delta;
      return;
    }

    const targetWp = this.waypoints[this.currentWaypointIndex];
    const targetVec = new THREE.Vector3(targetWp.x, this.mesh.position.y, targetWp.z);
    const dist = this.mesh.position.distanceTo(targetVec);

    if (dist < 0.6) {
      // Chegou no waypoint, aguarda um instante
      this.waypointWaitTime = 1.8 + Math.random() * 1.5;
      this.currentWaypointIndex = (this.currentWaypointIndex + 1) % this.waypoints.length;
    } else {
      this.moveTowards(targetVec, this.patrolSpeed * delta, 4.0 * delta);
    }
  }

  // Estado: SUSPEITO (Amarelo / ?)
  updateSuspicious(delta, canSeePlayer, player) {
    if (canSeePlayer) {
      this.alertMeter += delta * 120;
      if (this.alertMeter >= 100) {
        this.triggerChase(player);
        return;
      }
    } else {
      this.alertMeter = Math.max(20, this.alertMeter - delta * 15);
    }

    // Caminhar até o ponto de barulho ou distração
    const distToPoint = this.mesh.position.distanceTo(this.investigationPoint);
    if (distToPoint > 1.2) {
      this.moveTowards(this.investigationPoint, this.patrolSpeed * 1.2 * delta, 5.0 * delta);
    } else {
      this.investigationTimer -= delta;
      if (this.investigationTimer <= 0) {
        // Nada encontrado, retorna à patrulha
        this.state = this.initialState === 'SLEEPING' ? 'SLEEPING' : 'PATROLLING';
        this.alertMeter = 0;
      }
    }
  }

  // Estado: PERSEGUIÇÃO (Vermelho / !)
  updateChasing(delta, canSeePlayer, player) {
    this.alertMeter = 100;

    // Se o jogador estiver visível, atualiza ponto de caça
    if (canSeePlayer && !player.isHidden) {
      this.investigationPoint.copy(player.mesh.position);
      this.investigationTimer = 3.0; // Lembra da última posição vista
    } else {
      // Jogador se escondeu em uma moita ou perdeu linha de visão
      this.investigationTimer -= delta;
      if (this.investigationTimer <= 0) {
        // Desistiu da perseguição
        this.state = 'SUSPICIOUS';
        this.investigationTimer = 3.0;
        if (window.audioEngine) window.audioEngine.setChaseState(false);
        return;
      }
    }

    // Correr em direção ao jogador ou última posição
    this.moveTowards(this.investigationPoint, this.chaseSpeed * delta, 6.0 * delta);

    // Checar se pegou o jogador
    const dist = this.mesh.position.distanceTo(player.mesh.position);
    if (dist < 1.7 && !player.isHidden) {
      if (window.onPlayerCaught) {
        window.onPlayerCaught();
      }
    }
  }

  triggerChase(player) {
    if (this.state !== 'CHASING') {
      this.state = 'CHASING';
      this.alertMeter = 100;
      this.investigationPoint.copy(player.mesh.position);
      if (window.audioEngine) {
        window.audioEngine.playGuardAlert();
        window.audioEngine.setChaseState(true);
      }
    }
  }

  // Verificação de Visão: Cone angular + Distância + Obstáculos
  checkVision(player, obstacles = []) {
    if (player.isHidden || this.state === 'SLEEPING') return false;

    // Imunidade durante o período de início ou dentro da Zona Segura (Carrinho de Fuga)
    if (window.game) {
      if (window.game.gracePeriodTimer > 0) return false;
      const distToSafe = player.mesh.position.distanceTo(window.game.safeZone.position);
      if (distToSafe < window.game.safeZone.radius + 0.5) return false;
    }

    const guardPos = this.mesh.position;
    const playerPos = player.mesh.position;
    const dist = guardPos.distanceTo(playerPos);

    if (dist > this.visionRange) return false;

    // Calcular vetor para frente do monstro
    this.mesh.getWorldDirection(this.forward);

    // Calcular direção até o jogador (em 2D horizontal XZ)
    this.toPlayer.subVectors(playerPos, guardPos);
    this.toPlayer.y = 0;
    this.toPlayer.normalize();

    // Produto escalar para verificar se está dentro do campo de visão (FOV)
    const dot = this.forward.dot(this.toPlayer);
    const minDot = Math.cos(this.visionAngle * 0.5);

    if (dot < minDot) return false;

    // Checar se há obstáculos no caminho (Raycast simples contra caixas de colisão)
    for (let obs of obstacles) {
      if (obs.userData && obs.userData.blocksVision) {
        const obsPos = obs.position;
        const distToObs = guardPos.distanceTo(obsPos);
        if (distToObs < dist) {
          // Checagem de raio simplificada para alta performance
          const toObs = new THREE.Vector3().subVectors(obsPos, guardPos);
          toObs.y = 0;
          const proj = toObs.dot(this.toPlayer);
          if (proj > 0 && proj < dist) {
            const perpDist = Math.sqrt(Math.max(0, toObs.lengthSq() - proj * proj));
            if (perpDist < (obs.userData.radius || 1.0)) {
              return false; // Visão bloqueada pela parede/fardo
            }
          }
        }
      }
    }

    return true;
  }

  // Verificação de Audição
  checkHearing(player, soundWaves = []) {
    if (this.state === 'CHASING') return;

    if (window.game && window.game.gracePeriodTimer > 0) return;

    // Barulho gerado pelos passos do jogador
    if (player.isSprinting && !player.isHidden) {
      const dist = this.mesh.position.distanceTo(player.mesh.position);
      if (dist < this.hearingRadius) {
        if (this.state === 'SLEEPING') {
          this.wakeUp(player.mesh.position);
        } else if (this.state === 'PATROLLING') {
          this.state = 'SUSPICIOUS';
          this.investigationPoint.copy(player.mesh.position);
          this.investigationTimer = 3.5;
          this.alertMeter = Math.max(this.alertMeter, 50);
        }
      }
    }

    // Ondas sonoras de isca arremessada
    for (let wave of soundWaves) {
      const dist = this.mesh.position.distanceTo(wave.position);
      if (dist < wave.radius + 6.0) {
        if (this.state === 'SLEEPING') {
          this.wakeUp(wave.position);
        } else {
          this.state = 'SUSPICIOUS';
          this.investigationPoint.copy(wave.position);
          this.investigationTimer = 4.0;
        }
      }
    }
  }

  // Resposta à distração lançada (Milho / Pedra)
  attractToDistraction(point) {
    if (this.state === 'STUNNED') return;
    const dist = this.mesh.position.distanceTo(point);
    if (dist < 26.0) {
      this.state = 'SUSPICIOUS';
      this.investigationPoint.copy(point);
      this.investigationTimer = 4.5;
      this.alertMeter = Math.max(30, this.alertMeter);
      if (this.state === 'CHASING' && dist < 12.0) {
        // Isca pode desviar até o monstro em perseguição!
        this.state = 'SUSPICIOUS';
        if (window.audioEngine) window.audioEngine.setChaseState(false);
      }
    }
  }

  // Atordoamento por bomba de fumaça
  applySmokeBomb(position, radius = 5.5) {
    const dist = this.mesh.position.distanceTo(position);
    if (dist < radius) {
      this.state = 'STUNNED';
      this.stunTimer = 5.0;
      this.alertMeter = 0;
      if (window.audioEngine) window.audioEngine.setChaseState(false);
    }
  }

  // Movimento suave e rotação em direção ao alvo
  moveTowards(targetPos, moveDist, rotateSpeed) {
    const dir = new THREE.Vector3().subVectors(targetPos, this.mesh.position);
    dir.y = 0;
    const len = dir.length();

    if (len > 0.05) {
      dir.normalize();

      // Suavização da rotação
      const targetAngle = Math.atan2(dir.x, dir.z);
      let diff = targetAngle - this.mesh.rotation.y;
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;

      this.mesh.rotation.y += Math.sign(diff) * Math.min(Math.abs(diff), rotateSpeed);

      // Deslocamento
      this.mesh.position.addScaledVector(dir, Math.min(moveDist, len));
    }
  }
}
