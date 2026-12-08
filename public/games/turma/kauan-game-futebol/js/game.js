/**
 * Motor Principal de Partida de Futebol (Canvas 2D)
 * Gramado realista, iluminação de estádio, física de rede, câmera dinâmica com zoom suave,
 * radar tático (minimap), sistema de partículas de confete e celebração de Gol!
 */

class SoccerGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Configuração do gramado
    this.pitch = {
      width: PITCH_CONFIG.width,
      height: PITCH_CONFIG.height,
      margin: PITCH_CONFIG.margin,
      minX: PITCH_CONFIG.margin,
      maxX: PITCH_CONFIG.width - PITCH_CONFIG.margin,
      minY: PITCH_CONFIG.margin,
      maxY: PITCH_CONFIG.height - PITCH_CONFIG.margin,
      centerX: PITCH_CONFIG.width / 2,
      centerY: PITCH_CONFIG.height / 2,
      goalWidth: PITCH_CONFIG.goalWidth,
      goalDepth: PITCH_CONFIG.goalDepth,
      postRadius: PITCH_CONFIG.postRadius
    };

    // Entidades
    this.ball = new Ball(this.pitch.centerX, this.pitch.centerY);
    this.teamLeft = null;
    this.teamRight = null;
    this.playersLeft = [];
    this.playersRight = [];
    this.activeHumanPlayer = null;

    // IA
    this.ai = new SoccerAI('normal');

    // Câmera dinâmica
    this.camera = {
      x: this.pitch.centerX,
      y: this.pitch.centerY,
      zoom: 1.0,
      shakeX: 0,
      shakeY: 0,
      shakeIntensity: 0
    };

    // Cronômetro e Placar
    this.matchDurationSeconds = 180; // 3 minutos reais por padrão
    this.matchTime = 0; // segundos decorridos na partida virtual (0 a 90 min)
    this.half = 1;      // 1 ou 2
    this.scoreLeft = 0;
    this.scoreRight = 0;

    // Estatísticas da partida
    this.stats = {
      possessionFramesLeft: 0,
      possessionFramesRight: 0,
      shotsLeft: 0,
      shotsRight: 0,
      shotsOnTargetLeft: 0,
      shotsOnTargetRight: 0,
      passesLeft: 0,
      passesRight: 0,
      passesCompletedLeft: 0,
      passesCompletedRight: 0,
      tacklesLeft: 0,
      tacklesRight: 0
    };

    // Estados do Jogo: 'MENU', 'KICKOFF', 'PLAYING', 'GOAL_CELEBRATION', 'HALFTIME', 'FULLTIME', 'PAUSED'
    this.state = 'KICKOFF';
    this.stateTimer = 0;
    this.goalScorer = null;
    this.goalTeamSide = null;

    // Partículas
    this.particles = [];
    this.confetti = [];

    // Controles de entrada
    this.keys = {};
    this.touchInput = { moveX: 0, moveY: 0, shoot: false, pass: false, lob: false, sprint: false };

    // Callback para UI
    this.onScoreUpdate = null;
    this.onMatchEnd = null;
    this.onTimeUpdate = null;

    this.isRunning = false;
    this.lastFrameTime = performance.now();
  }

  // Inicializa uma nova partida
  setupMatch(teamLeftData, teamRightData, options = {}) {
    this.teamLeft = teamLeftData;
    this.teamRight = teamRightData;

    this.ai.setDifficulty(options.difficulty || 'normal');
    this.matchDurationSeconds = options.durationSeconds || 180;

    // Cria jogadores do time da esquerda (geralmente o usuário)
    this.playersLeft = this.teamLeft.roster.map(r => new Player(r, this.teamLeft, 'left', this.pitch));
    // Cria jogadores do time da direita (CPU)
    this.playersRight = this.teamRight.roster.map(r => new Player(r, this.teamRight, 'right', this.pitch));

    // Seleciona atacante ou meio-campo como jogador inicial controlado pelo usuário
    this.activeHumanPlayer = this.playersLeft.find(p => p.role === 'FWD') || this.playersLeft[1];
    this.activeHumanPlayer.isControlled = true;

    this.scoreLeft = 0;
    this.scoreRight = 0;
    this.matchTime = 0;
    this.half = 1;
    this.stats = {
      possessionFramesLeft: 0,
      possessionFramesRight: 0,
      shotsLeft: 0,
      shotsRight: 0,
      shotsOnTargetLeft: 0,
      shotsOnTargetRight: 0,
      passesLeft: 0,
      passesRight: 0,
      passesCompletedLeft: 0,
      passesCompletedRight: 0,
      tacklesLeft: 0,
      tacklesRight: 0
    };

    this.particles = [];
    this.confetti = [];

    this.prepareKickoff('left');
    this.resizeCanvas();
  }

  resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const parent = this.canvas.parentElement;
    let w = parent ? parent.clientWidth : window.innerWidth;
    let h = parent ? parent.clientHeight : window.innerHeight;
    if (!w || w <= 0) w = window.innerWidth;
    if (!h || h <= 0) h = window.innerHeight;
    this.canvas.width = w * dpr;
    this.canvas.height = h * dpr;
  }

  prepareKickoff(sideWithBall = 'left') {
    this.state = 'KICKOFF';
    this.stateTimer = 90; // 1.5s antes do apito

    // Reseta posições de todos os jogadores
    this.playersLeft.forEach(p => p.resetPosition(true));
    this.playersRight.forEach(p => p.resetPosition(true));

    this.ball.reset(this.pitch.centerX, this.pitch.centerY);

    // Jogador que dará a saída fica na bola
    const kickoffTeam = sideWithBall === 'left' ? this.playersLeft : this.playersRight;
    const kicker = kickoffTeam.find(p => p.role === 'FWD') || kickoffTeam[kickoffTeam.length - 1];
    kicker.pos.set(this.pitch.centerX - (sideWithBall === 'left' ? 12 : -12), this.pitch.centerY);
    this.ball.owner = kicker;

    if (sideWithBall === 'left') {
      this.setActivePlayer(kicker);
    }
  }

  setActivePlayer(player) {
    if (this.activeHumanPlayer) {
      this.activeHumanPlayer.isControlled = false;
    }
    this.activeHumanPlayer = player;
    if (this.activeHumanPlayer) {
      this.activeHumanPlayer.isControlled = true;
    }
  }

  // Alterna para o jogador mais próximo da bola (Troca rápida na defesa)
  switchPlayerToClosestBall() {
    let best = null;
    let minDistSq = Infinity;
    this.playersLeft.forEach(p => {
      if (p.role !== 'GK') {
        const dSq = p.pos.distSq(this.ball.pos);
        if (dSq < minDistSq) {
          minDistSq = dSq;
          best = p;
        }
      }
    });

    if (best && best !== this.activeHumanPlayer) {
      this.setActivePlayer(best);
    }
  }

  // Atualização de estado da simulação
  update(dt = 1.0) {
    // Atualiza tremor da tela
    if (this.camera.shakeIntensity > 0) {
      this.camera.shakeX = (Math.random() - 0.5) * this.camera.shakeIntensity;
      this.camera.shakeY = (Math.random() - 0.5) * this.camera.shakeIntensity;
      this.camera.shakeIntensity *= 0.88;
      if (this.camera.shakeIntensity < 0.2) this.camera.shakeIntensity = 0;
    } else {
      this.camera.shakeX = 0;
      this.camera.shakeY = 0;
    }

    // Gerencia estados
    if (this.state === 'KICKOFF') {
      this.stateTimer--;
      if (this.stateTimer === 30 && typeof audioManager !== 'undefined') {
        audioManager.playWhistle(true);
      }
      if (this.stateTimer <= 0) {
        this.state = 'PLAYING';
      }
      return;
    }

    if (this.state === 'GOAL_CELEBRATION') {
      this.updateGoalCelebration();
      return;
    }

    if (this.state === 'HALFTIME' || this.state === 'FULLTIME' || this.state === 'PAUSED') {
      return;
    }

    // ESTADO: 'PLAYING'
    this.updateMatchClock(dt);
    this.handleHumanInput();

    // Atualiza IA
    this.ai.updateTeam(this.playersLeft, this.playersRight, this.ball, false, this.pitch, this.activeHumanPlayer);
    this.ai.updateTeam(this.playersRight, this.playersLeft, this.ball, true, this.pitch, null);

    // Atualiza todos os jogadores
    this.playersLeft.forEach(p => p.update(this.ball, dt));
    this.playersRight.forEach(p => p.update(this.ball, dt));

    // Atualiza a bola e colisões
    this.ball.update(dt);
    this.ball.checkGoalPostCollision(this.pitch);

    // Colisão entre jogadores (física de corpos)
    this.resolvePlayerCollisions();

    // Rastreamento de posse de bola
    if (this.ball.owner) {
      if (this.ball.owner.side === 'left') {
        this.stats.possessionFramesLeft++;
      } else {
        this.stats.possessionFramesRight++;
      }
    }

    // Efeito de torcida crescendo perto do gol
    const distToLeftGoal = Math.abs(this.ball.pos.x - this.pitch.minX);
    const distToRightGoal = Math.abs(this.ball.pos.x - this.pitch.maxX);
    const closestGoalDist = Math.min(distToLeftGoal, distToRightGoal);
    const excitement = 1 - Math.min(1, closestGoalDist / 380);
    if (typeof audioManager !== 'undefined') {
      audioManager.setCrowdExcitement(excitement);
    }

    // Verificação de Gol!
    const goalSide = this.ball.checkGoal(this.pitch);
    if (goalSide) {
      this.triggerGoal(goalSide);
    }

    // Troca automática de jogador quando outro domina a bola
    if (this.ball.owner && this.ball.owner.side === 'left' && this.ball.owner !== this.activeHumanPlayer) {
      this.setActivePlayer(this.ball.owner);
    }

    // Câmera suave centralizada entre a bola e o jogador ativo
    this.updateCamera();

    // Partículas de grama
    this.updateParticles();
  }

  triggerGoal(scoringTeamSide) {
    this.state = 'GOAL_CELEBRATION';
    this.stateTimer = 180; // 3 segundos de comemoração
    this.camera.shakeIntensity = 18;

    let scoringTeam = null;
    let scorer = this.ball.lastKicker;

    if (scoringTeamSide === 'leftTeam') {
      this.scoreLeft++;
      scoringTeam = this.teamLeft;
      this.stats.shotsOnTargetLeft++;
    } else {
      this.scoreRight++;
      scoringTeam = this.teamRight;
      this.stats.shotsOnTargetRight++;
    }

    this.goalScorer = scorer ? scorer.name : scoringTeam.starPlayer;
    this.goalTeamSide = scoringTeamSide;

    if (typeof audioManager !== 'undefined') {
      audioManager.playWhistle(false);
      audioManager.playGoalCheer();
    }

    // Dispara confetes com as cores do time
    this.spawnGoalConfetti(scoringTeam);

    if (this.onScoreUpdate) {
      this.onScoreUpdate(this.scoreLeft, this.scoreRight, this.goalScorer, scoringTeam);
    }
  }

  updateGoalCelebration() {
    this.stateTimer--;

    // Move bola devagar na rede
    this.ball.update(0.4);
    this.ball.checkGoalPostCollision(this.pitch);

    // Jogadores comemoram
    const winners = this.goalTeamSide === 'leftTeam' ? this.playersLeft : this.playersRight;
    winners.forEach(p => {
      p.celebrateTimer++;
      p.dir.y = Math.sin(p.celebrateTimer * 0.2);
    });

    this.updateConfetti();

    if (this.stateTimer <= 0) {
      // Reinicia após o gol com saída de bola pelo time que sofreu o gol
      const nextKickoffSide = this.goalTeamSide === 'leftTeam' ? 'right' : 'left';
      this.prepareKickoff(nextKickoffSide);
    }
  }

  updateMatchClock(dt) {
    // Converte o tempo real para o relógio de futebol (0' a 45' no 1º tempo, 45' a 90' no 2º tempo)
    const realSecondsPerHalf = this.matchDurationSeconds / 2;
    const matchMinutesPerHalf = 45;
    const progressRate = (matchMinutesPerHalf / realSecondsPerHalf) * (dt / 60);

    this.matchTime += progressRate;

    // Fim do 1º Tempo
    if (this.half === 1 && this.matchTime >= 45) {
      this.matchTime = 45;
      this.state = 'HALFTIME';
      if (typeof audioManager !== 'undefined') {
        audioManager.playWhistle(false);
      }
    }

    // Fim de Jogo (90 minutos)
    if (this.half === 2 && this.matchTime >= 90) {
      this.matchTime = 90;
      this.state = 'FULLTIME';
      if (typeof audioManager !== 'undefined') {
        audioManager.playWhistle(false);
      }
      if (this.onMatchEnd) {
        this.onMatchEnd({
          scoreLeft: this.scoreLeft,
          scoreRight: this.scoreRight,
          teamLeft: this.teamLeft,
          teamRight: this.teamRight,
          stats: this.getCalculatedStats()
        });
      }
    }

    if (this.onTimeUpdate) {
      this.onTimeUpdate(Math.floor(this.matchTime), this.half);
    }
  }

  startSecondHalf() {
    this.half = 2;
    this.matchTime = 45;
    this.prepareKickoff('right'); // Time visitante dá a saída no 2º tempo
  }

  handleHumanInput() {
    if (!this.activeHumanPlayer) return;

    const p = this.activeHumanPlayer;
    let moveX = 0;
    let moveY = 0;

    // Teclado (Setas ou WASD)
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) moveX -= 1;
    if (this.keys['ArrowRight'] || this.keys['KeyD']) moveX += 1;
    if (this.keys['ArrowUp'] || this.keys['KeyW']) moveY -= 1;
    if (this.keys['ArrowDown'] || this.keys['KeyS']) moveY += 1;

    // Controles Touch (Mobile/Tablet)
    if (Math.abs(this.touchInput.moveX) > 0.1 || Math.abs(this.touchInput.moveY) > 0.1) {
      moveX = this.touchInput.moveX;
      moveY = this.touchInput.moveY;
    }

    // Arrancada (Sprint - Shift / E / Botão Touch)
    p.isSprinting = !!(this.keys['ShiftLeft'] || this.keys['ShiftRight'] || this.keys['KeyE'] || this.touchInput.sprint);

    // Aplica vetor de movimento
    if (moveX !== 0 || moveY !== 0) {
      const len = Math.sqrt(moveX * moveX + moveY * moveY);
      const nx = moveX / len;
      const ny = moveY / len;

      const currentSpeed = p.isSprinting ? (p.baseSpeed * 1.35) : p.baseSpeed;
      p.vel.x = nx * currentSpeed;
      p.vel.y = ny * currentSpeed;

      // Adiciona partículas de grama nos pés durante sprint
      if (p.isSprinting && Math.random() < 0.35) {
        this.spawnTurfParticle(p.pos.x, p.pos.y);
      }
    }

    // SISTEMA DE AÇÕES:
    const hasBall = this.ball.owner === p;

    // 1. CHUTE A GOL (Tecla K / Espaço / Touch)
    const isPressingShoot = this.keys['KeyK'] || this.keys['Space'] || this.touchInput.shoot;

    if (hasBall) {
      if (isPressingShoot) {
        p.isChargingShot = true;
        p.shotCharge = Math.min(1.0, p.shotCharge + 0.035);
      } else if (p.isChargingShot) {
        // Soltou o botão de chute: executa a finalização!
        const oppGoalX = p.side === 'left' ? this.pitch.maxX : this.pitch.minX;
        const oppGoalY = this.pitch.centerY;
        const aimDir = new Vector2(oppGoalX - p.pos.x, oppGoalY - p.pos.y).normalize();

        // Permite direcionar com as setas para os cantos
        if (moveY < -0.2) aimDir.y -= 0.35;
        if (moveY > 0.2) aimDir.y += 0.35;
        aimDir.normalize();

        const shot = p.shoot(aimDir, p.shotCharge);
        if (shot) {
          this.ball.kick(shot.dir, shot.power, shot.elevation, shot.curve, p);
          this.stats.shotsLeft++;
          if (p.shotCharge > 0.75) {
            this.camera.shakeIntensity = 6;
          }
        }

        p.isChargingShot = false;
        p.shotCharge = 0;
      }
    } else {
      p.isChargingShot = false;
      p.shotCharge = 0;

      // Se não tem a bola, botão de chute faz Carrinho / Desarme (Slide Tackle)!
      if (isPressingShoot && !p.isTackling && p.tackleCooldown <= 0) {
        p.tackle();
      }
    }

    // 2. PASSE RASTEIRO / TROCA DE JOGADOR (Tecla J / Z / Touch)
    const isPressingPass = this.keys['KeyJ'] || this.keys['KeyZ'] || this.touchInput.pass;
    if (isPressingPass) {
      if (hasBall) {
        if (!this.keys._passLock) {
          this.keys._passLock = true;
          // Acha melhor companheiro na direção do movimento
          const teammate = this.findBestPassTarget(p, false);
          if (teammate) {
            const passAction = p.pass(teammate, false);
            if (passAction) {
              this.ball.kick(passAction.dir, passAction.power, passAction.elevation, 0, p);
              this.stats.passesLeft++;
              // Passa o controle humano para o recebedor do passe
              this.setActivePlayer(teammate);
            }
          }
        }
      } else {
        // Troca manual de jogador para o mais próximo da bola
        if (!this.keys._passLock) {
          this.keys._passLock = true;
          this.switchPlayerToClosestBall();
        }
      }
    } else {
      this.keys._passLock = false;
    }

    // 3. PASSE EM PROFUNDIDADE / LANÇAMENTO (Tecla L / C / Touch)
    const isPressingLob = this.keys['KeyL'] || this.keys['KeyC'] || this.touchInput.lob;
    if (isPressingLob && hasBall) {
      if (!this.keys._lobLock) {
        this.keys._lobLock = true;
        const teammate = this.findBestPassTarget(p, true);
        if (teammate) {
          const passAction = p.pass(teammate, true);
          if (passAction) {
            this.ball.kick(passAction.dir, passAction.power, passAction.elevation, 0, p);
            this.stats.passesLeft++;
            this.setActivePlayer(teammate);
          }
        }
      }
    } else {
      this.keys._lobLock = false;
    }
  }

  // Localiza o melhor companheiro para receber o passe
  findBestPassTarget(passer, isLob = false) {
    let best = null;
    let highestScore = -Infinity;

    this.playersLeft.forEach(tm => {
      if (tm !== passer && tm.role !== 'GK') {
        const toTm = tm.pos.clone().sub(passer.pos);
        const dist = toTm.mag();
        toTm.normalize();

        // Alinhamento com a direção que o jogador está olhando
        const dot = passer.dir.dot(toTm);
        if (dot > -0.2) {
          const score = dot * 100 - (isLob ? Math.abs(dist - 280) * 0.2 : dist * 0.15);
          if (score > highestScore) {
            highestScore = score;
            best = tm;
          }
        }
      }
    });

    return best || this.playersLeft.find(p => p !== passer && p.role !== 'GK');
  }

  // Colisão elástica entre jogadores para não atravessarem uns aos outros
  resolvePlayerCollisions() {
    const all = [...this.playersLeft, ...this.playersRight];
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const p1 = all[i];
        const p2 = all[j];
        const dx = p2.pos.x - p1.pos.x;
        const dy = p2.pos.y - p1.pos.y;
        const distSq = dx * dx + dy * dy;
        const minDist = p1.radius + p2.radius;

        if (distSq < minDist * minDist && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const overlap = (minDist - dist) * 0.5;
          const nx = dx / dist;
          const ny = dy / dist;

          p1.pos.x -= nx * overlap;
          p1.pos.y -= ny * overlap;
          p2.pos.x += nx * overlap;
          p2.pos.y += ny * overlap;

          // Se um jogador está de carrinho contra um adversário com a bola
          if (p1.isTackling && this.ball.owner === p2) {
            this.ball.owner = null;
            this.ball.kick(p1.dir, 10, 2, 0, p1);
            this.stats.tacklesLeft++;
          } else if (p2.isTackling && this.ball.owner === p1) {
            this.ball.owner = null;
            this.ball.kick(p2.dir, 10, 2, 0, p2);
            this.stats.tacklesRight++;
          }
        }
      }
    }
  }

  updateCamera() {
    // Alvo é o ponto médio entre o jogador ativo e a bola
    let targetX = this.ball.pos.x;
    let targetY = this.ball.pos.y;

    if (this.activeHumanPlayer) {
      targetX = targetX * 0.65 + this.activeHumanPlayer.pos.x * 0.35;
      targetY = targetY * 0.65 + this.activeHumanPlayer.pos.y * 0.35;
    }

    // Suavização exponencial da câmera
    this.camera.x += (targetX - this.camera.x) * 0.09;
    this.camera.y += (targetY - this.camera.y) * 0.09;

    // Limites da câmera para não sair das arquibancadas
    const halfViewW = (this.canvas.width / 2) / (window.devicePixelRatio || 1);
    const halfViewH = (this.canvas.height / 2) / (window.devicePixelRatio || 1);

    if (this.pitch.width > halfViewW * 2) {
      this.camera.x = Math.max(halfViewW, Math.min(this.pitch.width - halfViewW, this.camera.x));
    } else {
      this.camera.x = this.pitch.centerX;
    }

    if (this.pitch.height > halfViewH * 2) {
      this.camera.y = Math.max(halfViewH, Math.min(this.pitch.height - halfViewH, this.camera.y));
    } else {
      this.camera.y = this.pitch.centerY;
    }
  }

  // Partículas de grama
  spawnTurfParticle(x, y) {
    for (let i = 0; i < 2; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 2.5,
        vy: (Math.random() - 0.5) * 2.5 - 1.5,
        size: 2 + Math.random() * 2,
        color: Math.random() > 0.5 ? '#43A047' : '#2E7D32',
        alpha: 0.9,
        decay: 0.04
      });
    }
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // gravidade
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  // Confetes do Gol
  spawnGoalConfetti(scoringTeam) {
    this.confetti = [];
    const colors = [
      scoringTeam.primaryColor,
      scoringTeam.secondaryColor || '#FFFFFF',
      '#FFD700',
      '#00FF88',
      '#FFFFFF'
    ];

    for (let i = 0; i < 120; i++) {
      this.confetti.push({
        x: this.ball.pos.x + (Math.random() - 0.5) * 80,
        y: this.ball.pos.y + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        width: 6 + Math.random() * 5,
        height: 10 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1.0,
        decay: 0.006 + Math.random() * 0.006
      });
    }
  }

  updateConfetti() {
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.x += c.vx;
      c.y += c.vy;
      c.vy += 0.2; // gravidade
      c.vx *= 0.98;
      c.rot += c.rotSpeed;
      c.alpha -= c.decay;
      if (c.alpha <= 0) {
        this.confetti.splice(i, 1);
      }
    }
  }

  getCalculatedStats() {
    const totalFrames = this.stats.possessionFramesLeft + this.stats.possessionFramesRight || 1;
    const possLeft = Math.round((this.stats.possessionFramesLeft / totalFrames) * 100);
    const possRight = 100 - possLeft;

    return {
      possessionLeft: possLeft,
      possessionRight: possRight,
      shotsLeft: this.stats.shotsLeft,
      shotsRight: this.stats.shotsRight,
      shotsOnTargetLeft: this.stats.shotsOnTargetLeft,
      shotsOnTargetRight: this.stats.shotsOnTargetRight,
      passesLeft: this.stats.passesLeft,
      passesRight: this.stats.passesRight,
      tacklesLeft: this.stats.tacklesLeft,
      tacklesRight: this.stats.tacklesRight
    };
  }

  // RENDERIZAÇÃO NO CANVAS
  render() {
    const ctx = this.ctx;
    const dpr = window.devicePixelRatio || 1;
    const width = this.canvas.width / dpr;
    const height = this.canvas.height / dpr;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Limpa a tela com tom escuro das arquibancadas
    ctx.fillStyle = '#060B10';
    ctx.fillRect(0, 0, width, height);

    // Aplica matriz de visão da Câmera
    ctx.save();
    const camOffsetX = width / 2 - this.camera.x + this.camera.shakeX;
    const camOffsetY = height / 2 - this.camera.y + this.camera.shakeY;
    ctx.translate(camOffsetX, camOffsetY);

    // 1. Gramado realista
    this.renderPitch(ctx);

    // 2. Partículas de grama
    this.renderParticles(ctx);

    // 3. Jogadores (ordenados por profundidade Y para sobreposição correta)
    const allPlayers = [...this.playersLeft, ...this.playersRight];
    allPlayers.sort((a, b) => a.pos.y - b.pos.y);
    allPlayers.forEach(p => p.draw(ctx, p === this.activeHumanPlayer));

    // 4. Bola e Rastro
    this.renderBall(ctx);

    // 5. Confetes de Gol
    this.renderConfetti(ctx);

    ctx.restore(); // Fecha visão de câmera de campo

    // 6. HUD superior (Radar tático, indicador de jogador)
    this.renderMinimap(ctx, width, height);

    // 7. Banner de Comemoração de Gol (GOLAZO!)
    if (this.state === 'GOAL_CELEBRATION') {
      this.renderGoalBanner(ctx, width, height);
    }

    ctx.restore();
  }

  renderPitch(ctx) {
    const p = this.pitch;

    // Fundo do gramado com faixas verticais alternadas
    const stripeWidth = 64;
    const numStripes = Math.ceil(p.width / stripeWidth);

    for (let i = 0; i < numStripes; i++) {
      ctx.fillStyle = (i % 2 === 0) ? '#287431' : '#2D8237';
      ctx.fillRect(i * stripeWidth, 0, stripeWidth, p.height);
    }

    // Linhas demarcatórias (Chalk lines brancas)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 3.5;

    // Linhas laterais e de fundo (Perímetro)
    ctx.strokeRect(p.minX, p.minY, p.maxX - p.minX, p.maxY - p.minY);

    // Linha de Meio de Campo
    ctx.beginPath();
    ctx.moveTo(p.centerX, p.minY);
    ctx.lineTo(p.centerX, p.maxY);
    ctx.stroke();

    // Círculo Central
    ctx.beginPath();
    ctx.arc(p.centerX, p.centerY, PITCH_CONFIG.centerCircleRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Ponto Central
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.beginPath();
    ctx.arc(p.centerX, p.centerY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Grande Área Esquerda
    const penAreaH = PITCH_CONFIG.penaltyAreaHeight;
    const penAreaW = PITCH_CONFIG.penaltyAreaWidth;
    ctx.strokeRect(p.minX, p.centerY - penAreaH / 2, penAreaW, penAreaH);

    // Pequena Área Esquerda
    const goalAreaH = PITCH_CONFIG.goalAreaHeight;
    const goalAreaW = PITCH_CONFIG.goalAreaWidth;
    ctx.strokeRect(p.minX, p.centerY - goalAreaH / 2, goalAreaW, goalAreaH);

    // Ponto de Pênalti Esquerdo
    ctx.beginPath();
    ctx.arc(p.minX + 110, p.centerY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Grande Área Direita
    ctx.strokeRect(p.maxX - penAreaW, p.centerY - penAreaH / 2, penAreaW, penAreaH);

    // Pequena Área Direita
    ctx.strokeRect(p.maxX - goalAreaW, p.centerY - goalAreaH / 2, goalAreaW, goalAreaH);

    // Ponto de Pênalti Direito
    ctx.beginPath();
    ctx.arc(p.maxX - 110, p.centerY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Traves e Redes dos Gols
    this.renderGoalNets(ctx);
  }

  renderGoalNets(ctx) {
    const p = this.pitch;
    const goalTop = p.centerY - p.goalWidth / 2;
    const goalBottom = p.centerY + p.goalWidth / 2;

    // GOL ESQUERDO
    // Malha da rede
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    const netSpacing = 8;
    for (let y = goalTop; y <= goalBottom; y += netSpacing) {
      ctx.beginPath();
      ctx.moveTo(p.minX, y);
      ctx.lineTo(p.minX - p.goalDepth + this.ball.netDeformX, y);
      ctx.stroke();
    }
    for (let x = p.minX - p.goalDepth; x <= p.minX; x += netSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, goalTop);
      ctx.lineTo(x, goalBottom);
      ctx.stroke();
    }

    // Traves brancas sólidas
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#CCCCCC';
    ctx.lineWidth = 2;
    // Poste Superior Esquerdo
    ctx.beginPath();
    ctx.arc(p.minX, goalTop, p.postRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Poste Inferior Esquerdo
    ctx.beginPath();
    ctx.arc(p.minX, goalBottom, p.postRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // GOL DIREITO
    // Malha da rede
    for (let y = goalTop; y <= goalBottom; y += netSpacing) {
      ctx.beginPath();
      ctx.moveTo(p.maxX, y);
      ctx.lineTo(p.maxX + p.goalDepth + this.ball.netDeformX, y);
      ctx.stroke();
    }
    for (let x = p.maxX; x <= p.maxX + p.goalDepth; x += netSpacing) {
      ctx.beginPath();
      ctx.moveTo(x, goalTop);
      ctx.lineTo(x, goalBottom);
      ctx.stroke();
    }

    // Poste Superior Direito
    ctx.beginPath();
    ctx.arc(p.maxX, goalTop, p.postRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Poste Inferior Direito
    ctx.beginPath();
    ctx.arc(p.maxX, goalBottom, p.postRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  renderBall(ctx) {
    const b = this.ball;

    // Rastro da bola em chutes fortes
    if (b.trail.length > 0) {
      b.trail.forEach(t => {
        ctx.fillStyle = `rgba(255, 255, 255, ${t.alpha * 0.35})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y - t.z, b.radius * 0.8, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Sombra projetada no chão (diminui conforme a bola sobe no eixo Z)
    const shadowScale = Math.max(0.3, 1 - (b.z / 80));
    ctx.fillStyle = `rgba(0, 0, 0, ${0.4 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(b.pos.x, b.pos.y + 2, b.radius * shadowScale, b.radius * 0.6 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bola em posição com elevação Z
    const drawY = b.pos.y - b.z;

    // Corpo esférico da bola
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(b.pos.x, drawY, b.radius, 0, Math.PI * 2);
    ctx.fill();

    // Contorno
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Gomos pretos característicos de bola de futebol (Pentágonos)
    ctx.fillStyle = '#1A1A1A';
    ctx.beginPath();
    ctx.arc(b.pos.x, drawY, b.radius * 0.38, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(b.pos.x - 4, drawY - 3, 2, 0, Math.PI * 2);
    ctx.arc(b.pos.x + 4, drawY - 3, 2, 0, Math.PI * 2);
    ctx.arc(b.pos.x, drawY + 4, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  renderParticles(ctx) {
    this.particles.forEach(p => {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1.0;
    });
  }

  renderConfetti(ctx) {
    this.confetti.forEach(c => {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = c.alpha;
      ctx.fillRect(-c.width / 2, -c.height / 2, c.width, c.height);
      ctx.restore();
    });
  }

  renderMinimap(ctx, width, height) {
    const mapW = 150;
    const mapH = 90;
    const mapX = width - mapW - 16;
    const mapY = 16;

    // Fundo translúcido com borda neon
    ctx.fillStyle = 'rgba(6, 14, 20, 0.75)';
    ctx.strokeStyle = 'rgba(0, 255, 136, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(mapX, mapY, mapW, mapH);
    ctx.strokeRect(mapX, mapY, mapW, mapH);

    // Linha central
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(mapX + mapW / 2, mapY);
    ctx.lineTo(mapX + mapW / 2, mapY + mapH);
    ctx.stroke();

    const scaleX = mapW / this.pitch.width;
    const scaleY = mapH / this.pitch.height;

    // Jogadores do time esquerdo (Azul/Verde/Amarelo)
    this.playersLeft.forEach(p => {
      ctx.fillStyle = p === this.activeHumanPlayer ? '#00FF88' : (this.teamLeft.primaryColor || '#FFEE00');
      ctx.beginPath();
      ctx.arc(mapX + p.pos.x * scaleX, mapY + p.pos.y * scaleY, p === this.activeHumanPlayer ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Jogadores do time direito (Vermelho/Branco)
    this.playersRight.forEach(p => {
      ctx.fillStyle = this.teamRight.primaryColor || '#FF3344';
      ctx.beginPath();
      ctx.arc(mapX + p.pos.x * scaleX, mapY + p.pos.y * scaleY, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Bola no minimap
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(mapX + this.ball.pos.x * scaleX, mapY + this.ball.pos.y * scaleY, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  renderGoalBanner(ctx, width, height) {
    const bannerH = 110;
    const bannerY = height / 2 - bannerH / 2;

    // Faixa escura com gradiente dourado
    const grad = ctx.createLinearGradient(0, bannerY, width, bannerY + bannerH);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
    grad.addColorStop(0.5, 'rgba(255, 215, 0, 0.88)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.85)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, bannerY, width, bannerH);

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, bannerY);
    ctx.lineTo(width, bannerY);
    ctx.moveTo(0, bannerY + bannerH);
    ctx.lineTo(width, bannerY + bannerH);
    ctx.stroke();

    // Texto de Gol
    ctx.fillStyle = '#060B10';
    ctx.font = '900 48px Outfit, Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOOOOOOOL!', width / 2, bannerY + 42);

    // Autor do gol
    ctx.fillStyle = '#111111';
    ctx.font = '700 20px Montserrat, sans-serif';
    ctx.fillText(`GOL DE ${this.goalScorer.toUpperCase()}!`, width / 2, bannerY + 80);
  }
}
