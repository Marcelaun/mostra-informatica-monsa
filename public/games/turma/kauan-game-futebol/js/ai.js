/**
 * Inteligência Artificial Tática de Futebol
 * Gerencia posicionamento de defesa e ataque de companheiros de equipe,
 * tomada de decisão dos adversários (chute, passe, condução, desarme)
 * e reflexos e mergulhos acrobáticos dos goleiros.
 */

class SoccerAI {
  constructor(difficulty = 'normal') {
    this.difficulty = difficulty;
    this.updateDifficultySettings();
  }

  setDifficulty(level) {
    this.difficulty = level;
    this.updateDifficultySettings();
  }

  updateDifficultySettings() {
    switch (this.difficulty) {
      case 'easy':
        this.reactionDelay = 18;    // frames de hesitação
        this.pressAggressiveness = 0.55;
        this.shootDistance = 240;
        this.tackleChance = 0.015;
        this.speedFactor = 0.88;
        break;
      case 'hard':
        this.reactionDelay = 3;
        this.pressAggressiveness = 0.95;
        this.shootDistance = 330;
        this.tackleChance = 0.055;
        this.speedFactor = 1.05;
        break;
      case 'normal':
      default:
        this.reactionDelay = 8;
        this.pressAggressiveness = 0.78;
        this.shootDistance = 290;
        this.tackleChance = 0.032;
        this.speedFactor = 0.96;
        break;
    }
  }

  // Atualiza todo o time controlado pela CPU ou companheiros sem a bola
  updateTeam(teamPlayers, opponentPlayers, ball, isCPU, pitch, humanControlledPlayer = null) {
    // 1. Identifica quem é o jogador mais próximo da bola
    let closestToBall = null;
    let closestDistSq = Infinity;

    teamPlayers.forEach(p => {
      if (p.role !== 'GK') {
        const dSq = p.pos.distSq(ball.pos);
        if (dSq < closestDistSq) {
          closestDistSq = dSq;
          closestToBall = p;
        }
      }
    });

    const teamHasBall = ball.owner && ball.owner.team.id === teamPlayers[0].team.id;
    const opponentHasBall = ball.owner && ball.owner.team.id !== teamPlayers[0].team.id;

    // 2. Atualiza cada jogador individualmente
    teamPlayers.forEach(player => {
      // Goleiro tem rotina própria
      if (player.role === 'GK') {
        this.updateGoalkeeper(player, ball, pitch);
        return;
      }

      // Se for o jogador controlado pelo humano, a AI não intervém
      if (player === humanControlledPlayer) {
        return;
      }

      if (isCPU) {
        this.updateCPUPlayer(player, teamPlayers, opponentPlayers, ball, closestToBall, pitch);
      } else {
        // Companheiro de time humano auxiliando
        this.updateTeammateAI(player, teamPlayers, opponentPlayers, ball, closestToBall, teamHasBall, pitch);
      }
    });
  }

  // AI para jogadores da CPU
  updateCPUPlayer(player, teammates, opponents, ball, closestToBall, pitch) {
    const oppGoalX = player.side === 'left' ? pitch.maxX : pitch.minX;
    const oppGoalY = pitch.centerY;
    const oppGoalPos = new Vector2(oppGoalX, oppGoalY);

    // CASO A: O jogador da CPU está com a posse da bola!
    if (ball.owner === player) {
      const distToGoal = player.pos.dist(oppGoalPos);

      // Decisão 1: Está em boa posição de chute?
      if (distToGoal < this.shootDistance) {
        // Mira nos cantos do gol
        const cornerOffset = (Math.random() > 0.5 ? 1 : -1) * (pitch.goalWidth * 0.35);
        const aimPoint = new Vector2(oppGoalX, oppGoalY + cornerOffset);
        const aimDir = aimPoint.sub(player.pos).normalize();

        const power = 0.7 + Math.random() * 0.3;
        const shot = player.shoot(aimDir, power);
        if (shot) {
          ball.kick(shot.dir, shot.power, shot.elevation, shot.curve, player);
        }
        return;
      }

      // Decisão 2: Procurar passe para companheiro livre mais à frente
      let bestPassCandidate = null;
      let bestPassScore = -Infinity;

      teammates.forEach(tm => {
        if (tm !== player && tm.role !== 'GK') {
          // Verifica se está mais adiantado no campo de ataque
          const forwardProgress = player.side === 'left' ? (tm.pos.x - player.pos.x) : (player.pos.x - tm.pos.x);
          if (forwardProgress > 40) {
            // Checa se há adversário bloqueando a linha de passe
            let isLaneBlocked = false;
            opponents.forEach(opp => {
              if (this.isPointNearLineSegment(opp.pos, player.pos, tm.pos, 35)) {
                isLaneBlocked = true;
              }
            });

            if (!isLaneBlocked) {
              const score = forwardProgress - player.pos.dist(tm.pos) * 0.2;
              if (score > bestPassScore) {
                bestPassScore = score;
                bestPassCandidate = tm;
              }
            }
          }
        }
      });

      // Se achou um passe seguro e alguém pressiona
      let underPressure = false;
      opponents.forEach(opp => {
        if (opp.pos.dist(player.pos) < 65) {
          underPressure = true;
        }
      });

      if (bestPassCandidate && (underPressure || Math.random() < 0.04)) {
        const passAction = player.pass(bestPassCandidate, false);
        if (passAction) {
          ball.kick(passAction.dir, passAction.power, passAction.elevation, 0, player);
        }
        return;
      }

      // Decisão 3: Conduzir a bola em direção ao gol
      const moveDir = oppGoalPos.clone().sub(player.pos).normalize();
      // Desvio suave de defensores à frente
      opponents.forEach(opp => {
        const d = opp.pos.dist(player.pos);
        if (d < 50) {
          const avoidVec = player.pos.clone().sub(opp.pos).normalize();
          moveDir.add(avoidVec.mult(0.6)).normalize();
        }
      });

      player.vel.x = moveDir.x * player.baseSpeed * this.speedFactor;
      player.vel.y = moveDir.y * player.baseSpeed * this.speedFactor;
      return;
    }

    // CASO B: CPU NÃO tem a posse da bola
    if (player === closestToBall && (!ball.owner || ball.owner.team.id !== player.team.id)) {
      // Jogador mais próximo dá o bote / pressiona o portador da bola
      const toBall = ball.pos.clone().sub(player.pos);
      const dist = toBall.mag();
      toBall.normalize();

      player.vel.x = toBall.x * player.baseSpeed * this.speedFactor * 1.08;
      player.vel.y = toBall.y * player.baseSpeed * this.speedFactor * 1.08;

      // Tenta carrinho se estiver muito próximo e correndo
      if (dist < 42 && Math.random() < this.tackleChance) {
        player.tackle();
      }
    } else {
      // Outros jogadores mantêm a formação com flutuação em relação à bola
      const shiftX = (ball.pos.x - pitch.centerX) * 0.45;
      const shiftY = (ball.pos.y - pitch.centerY) * 0.35;

      const targetX = player.basePos.x + shiftX;
      const targetY = player.basePos.y + shiftY;

      const toPos = new Vector2(targetX - player.pos.x, targetY - player.pos.y);
      if (toPos.magSq() > 16) {
        toPos.normalize();
        player.vel.x = toPos.x * player.baseSpeed * 0.85;
        player.vel.y = toPos.y * player.baseSpeed * 0.85;
      }
    }
  }

  // Companheiro de time do humano quando sem a bola
  updateTeammateAI(player, teammates, opponents, ball, closestToBall, teamHasBall, pitch) {
    if (teamHasBall) {
      // Ofensivo: busca linhas de passe, avança para o ataque
      const forwardDir = player.side === 'left' ? 1 : -1;
      const targetX = player.basePos.x + forwardDir * 110;
      const targetY = player.basePos.y + (ball.pos.y - pitch.centerY) * 0.3;

      const toTarget = new Vector2(targetX - player.pos.x, targetY - player.pos.y);
      if (toTarget.magSq() > 25) {
        toTarget.normalize();
        player.vel.x = toTarget.x * player.baseSpeed * 0.88;
        player.vel.y = toTarget.y * player.baseSpeed * 0.88;
      }
    } else {
      // Defensivo: recompõe a linha e ajuda na cobertura
      const toBase = player.basePos.clone().sub(player.pos);
      if (toBase.magSq() > 36) {
        toBase.normalize();
        player.vel.x = toBase.x * player.baseSpeed * 0.9;
        player.vel.y = toBase.y * player.baseSpeed * 0.9;
      }
    }
  }

  // IA do Goleiro
  updateGoalkeeper(gk, ball, pitch) {
    const goalX = gk.side === 'left' ? pitch.minX : pitch.maxX;
    const goalCenterY = pitch.centerY;
    const goalTop = goalCenterY - pitch.goalWidth * 0.44;
    const goalBottom = goalCenterY + pitch.goalWidth * 0.44;

    // Se o goleiro está com a bola na mão
    if (ball.owner === gk) {
      // Pausa e faz a reposição com passe seguro
      if (!gk.holdTimer) gk.holdTimer = 25;
      gk.holdTimer--;
      if (gk.holdTimer <= 0) {
        gk.holdTimer = null;
        // Chuta ou passa para frente
        const passDir = new Vector2(gk.side === 'left' ? 1 : -1, (Math.random() - 0.5) * 0.6).normalize();
        ball.kick(passDir, 14, 4, 0, gk);
      }
      return;
    }

    // Posiciona-se no bissetriz angular entre o centro do gol e a bola
    const toBall = ball.pos.clone().sub(new Vector2(goalX, goalCenterY));
    toBall.normalize();

    // Limite de saída do gol (não sai além da pequena área)
    const maxAdvance = 36;
    const targetX = goalX + (gk.side === 'left' ? 1 : -1) * Math.min(maxAdvance, Math.abs(toBall.x * 35) + 6);
    
    // Altura ideal acompanhando a bola, mas travada no limite da trave
    const targetY = Math.max(goalTop, Math.min(goalBottom, ball.pos.y));

    // Movimentação fluida para a posição ideal
    const dy = targetY - gk.pos.y;
    const dx = targetX - gk.pos.x;

    gk.vel.x = dx * 0.35;
    gk.vel.y = dy * 0.35;

    // Reação a chutes a gol: se a bola estiver rápida vindo na direção do gol
    const ballHeadingToGoal = gk.side === 'left' ? (ball.vel.x < -6) : (ball.vel.x > 6);
    const distBall = gk.pos.dist(ball.pos);

    if (ballHeadingToGoal && distBall < 140 && distBall > 25) {
      // Mergulho para defender chute no ângulo!
      if (Math.abs(ball.pos.y - gk.pos.y) > 18 && gk.diveTimer <= 0) {
        gk.dive(ball.pos.y);
      }
    }

    // Defesa / Agarramento quando a bola chega na área de alcance do goleiro
    if (distBall < gk.radius + ball.radius + 12 && ball.z < 26) {
      // Goleiro espalma ou segura a bola
      if (ball.vel.mag() > 14) {
        // Espalma para escanteio ou lateral
        ball.vel.x = -ball.vel.x * 0.45;
        ball.vel.y = (Math.random() - 0.5) * 12;
        if (typeof audioManager !== 'undefined') {
          audioManager.playKick(0.65);
        }
      } else {
        // Segura a bola
        ball.owner = gk;
        ball.vel.set(0, 0);
        ball.z = 0;
      }
    }
  }

  // Helper para verificar proximidade de um ponto a um segmento de reta
  isPointNearLineSegment(point, lineStart, lineEnd, threshold) {
    const l2 = lineStart.distSq(lineEnd);
    if (l2 === 0) return point.dist(lineStart) < threshold;
    let t = ((point.x - lineStart.x) * (lineEnd.x - lineStart.x) + (point.y - lineStart.y) * (lineEnd.y - lineStart.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    const projX = lineStart.x + t * (lineEnd.x - lineStart.x);
    const projY = lineStart.y + t * (lineEnd.y - lineStart.y);
    const dX = point.x - projX;
    const dY = point.y - projY;
    return (dX * dX + dY * dY) < (threshold * threshold);
  }
}
