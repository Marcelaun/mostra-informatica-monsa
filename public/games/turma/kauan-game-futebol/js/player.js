/**
 * Entidade do Jogador de Futebol
 * Controle de movimento, animação de corrida, drible, condução de bola,
 * chute carregado, passe cirúrgico, carrinho (tackle) e inteligência de goleiro.
 */

class Player {
  constructor(data, team, side, pitchConfig) {
    this.id = data.id;
    this.name = data.name;
    this.number = data.number;
    this.role = data.pos; // 'GK', 'DEF', 'MID', 'FWD'
    this.team = team;
    this.side = side; // 'left' ou 'right'
    this.pitchConfig = pitchConfig;

    // Posições táticas
    this.xRatio = side === 'left' ? data.xRatio : (1 - data.xRatio);
    this.yRatio = side === 'left' ? data.yRatio : (1 - data.yRatio);
    
    this.pos = new Vector2(0, 0);
    this.basePos = new Vector2(0, 0);
    this.vel = new Vector2(0, 0);
    this.dir = new Vector2(side === 'left' ? 1 : -1, 0);
    
    // Atributos derivados do time
    const stats = team.stats || { speed: 85, shooting: 85, passing: 85, defense: 85 };
    this.baseSpeed = 2.8 + (stats.speed / 100) * 1.3; // 3.9 a 4.1 aprox
    this.shootPowerMax = 18 + (stats.shooting / 100) * 8; // 25 a 26
    this.passAccuracy = stats.passing / 100;
    this.defenseSkill = stats.defense / 100;

    this.radius = 14;
    this.stamina = 100;
    this.isSprinting = false;
    this.isControlled = false;

    // Estados e Cooldowns
    this.isTackling = false;
    this.tackleTimer = 0;
    this.tackleDuration = 22; // frames
    this.tackleCooldown = 0;
    this.kickCooldown = 0;
    this.diveTimer = 0;
    this.diveTargetY = null;

    // Chute carregado
    this.isChargingShot = false;
    this.shotCharge = 0; // 0.0 a 1.0

    // Animações
    this.animStep = 0;
    this.isMoving = false;
    this.celebrateTimer = 0;

    this.calculateBasePosition();
    this.pos.copy(this.basePos);
  }

  calculateBasePosition() {
    const minX = this.pitchConfig.margin + 40;
    const maxX = this.pitchConfig.width - this.pitchConfig.margin - 40;
    const minY = this.pitchConfig.margin + 40;
    const maxY = this.pitchConfig.height - this.pitchConfig.margin - 40;

    const targetX = minX + (maxX - minX) * this.xRatio;
    const targetY = minY + (maxY - minY) * this.yRatio;

    this.basePos.set(targetX, targetY);
  }

  resetPosition(isKickoff = false) {
    this.calculateBasePosition();
    this.pos.copy(this.basePos);
    this.vel.set(0, 0);
    this.dir.set(this.side === 'left' ? 1 : -1, 0);
    this.isTackling = false;
    this.tackleTimer = 0;
    this.shotCharge = 0;
    this.isChargingShot = false;
    this.diveTimer = 0;
    this.stamina = 100;
    this.celebrateTimer = 0;
  }

  update(ball, dt = 1.0) {
    // Regeneração ou consumo de Stamina
    if (this.isSprinting && this.vel.magSq() > 0.1) {
      this.stamina = Math.max(0, this.stamina - 0.45 * dt);
      if (this.stamina <= 0) {
        this.isSprinting = false;
      }
    } else {
      this.stamina = Math.min(100, this.stamina + 0.35 * dt);
    }

    if (this.kickCooldown > 0) this.kickCooldown--;
    if (this.tackleCooldown > 0) this.tackleCooldown--;

    // Processa carrinho (Slide Tackle)
    if (this.isTackling) {
      this.tackleTimer--;
      this.vel.mult(0.93);
      this.pos.add(this.vel);

      // Checa colisão do carrinho com a bola
      const distBall = this.pos.dist(ball.pos);
      if (distBall < this.radius + ball.radius + 12 && ball.z < 15) {
        // Desarme com sucesso!
        if (ball.owner && ball.owner !== this) {
          ball.owner = null;
        }
        const tackleDir = this.dir.clone().normalize();
        ball.kick(tackleDir, 11 + Math.random() * 4, 2, 0, this);
        if (typeof audioManager !== 'undefined') {
          audioManager.playKick(0.6);
        }
      }

      if (this.tackleTimer <= 0) {
        this.isTackling = false;
        this.tackleCooldown = 30;
      }
      return;
    }

    // Processa pulo/mergulho de Goleiro (Diving)
    if (this.role === 'GK' && this.diveTimer > 0) {
      this.diveTimer--;
      this.pos.add(this.vel);
      this.vel.mult(0.9);
      return;
    }

    // Movimentação normal
    this.pos.add(this.vel);
    this.isMoving = this.vel.magSq() > 0.05;

    if (this.isMoving) {
      this.animStep += (this.isSprinting ? 0.35 : 0.22);
      // Suaviza a direção para onde o jogador está olhando
      const moveDir = this.vel.clone().normalize();
      this.dir.x = this.dir.x * 0.75 + moveDir.x * 0.25;
      this.dir.y = this.dir.y * 0.75 + moveDir.y * 0.25;
      this.dir.normalize();
    }

    // Aplica limites das 4 linhas do campo
    const minX = this.pitchConfig.margin;
    const maxX = this.pitchConfig.width - this.pitchConfig.margin;
    const minY = this.pitchConfig.margin;
    const maxY = this.pitchConfig.height - this.pitchConfig.margin;

    this.pos.x = Math.max(minX + this.radius, Math.min(maxX - this.radius, this.pos.x));
    this.pos.y = Math.max(minY + this.radius, Math.min(maxY - this.radius, this.pos.y));

    // Condução da bola quando o jogador está em posse
    if (ball.owner === this) {
      const ballOffset = this.isSprinting ? (this.radius + 14) : (this.radius + 9);
      const targetBallX = this.pos.x + this.dir.x * ballOffset;
      const targetBallY = this.pos.y + this.dir.y * ballOffset;

      // Suaviza o movimento da bola junto aos pés
      ball.pos.x += (targetBallX - ball.pos.x) * 0.45;
      ball.pos.y += (targetBallY - ball.pos.y) * 0.45;
      ball.z = 0;
      ball.vz = 0;
    } else {
      // Tentativa de domínio automático se a bola estiver muito perto no chão
      if (!ball.owner && this.kickCooldown <= 0 && ball.z < 18) {
        const d = this.pos.dist(ball.pos);
        if (d < this.radius + ball.radius + 4 && ball.vel.mag() < 16) {
          ball.owner = this;
          ball.lastKicker = this;
          ball.vel.set(0, 0);
        }
      }
    }

    // Fricção de desaceleração se não for controlado ou estiver soltando
    this.vel.mult(0.82);
  }

  // Executa passe para um companheiro
  pass(targetPlayer, isLob = false) {
    if (this.kickCooldown > 0) return false;
    this.kickCooldown = 15;

    let targetPos = targetPlayer.pos.clone();
    // Antecipação de passe na corrida (Lead pass)
    if (targetPlayer.vel.magSq() > 0.1) {
      targetPos.add(targetPlayer.vel.clone().mult(12));
    }

    const passDir = targetPos.sub(this.pos);
    const dist = passDir.mag();
    passDir.normalize();

    // Adiciona pequena imperfeição humana ou tática
    const error = (1 - this.passAccuracy) * 0.15;
    passDir.x += (Math.random() - 0.5) * error;
    passDir.y += (Math.random() - 0.5) * error;
    passDir.normalize();

    let speed = Math.max(9, Math.min(18, dist * 0.055 + 7));
    let elevation = isLob ? 7.5 : 0.8;

    if (typeof audioManager !== 'undefined') {
      audioManager.playKick(0.5);
    }

    return { dir: passDir, power: speed, elevation: elevation, kicker: this };
  }

  // Chute a gol
  shoot(aimDir, powerMultiplier = 1.0) {
    if (this.kickCooldown > 0) return null;
    this.kickCooldown = 20;

    const basePower = this.shootPowerMax * Math.max(0.4, Math.min(1.0, powerMultiplier));
    const shootDir = aimDir.clone().normalize();

    // Efeito e elevação calculados com base na força
    const elevation = 2.5 + powerMultiplier * 5.5;
    const curve = (Math.random() - 0.5) * 0.18;

    if (typeof audioManager !== 'undefined') {
      audioManager.playKick(0.85 * powerMultiplier);
    }

    return { dir: shootDir, power: basePower, elevation: elevation, curve: curve, kicker: this };
  }

  // Inicia carrinho / desarme deslizante
  tackle() {
    if (this.isTackling || this.tackleCooldown > 0 || this.role === 'GK') return;

    this.isTackling = true;
    this.tackleTimer = this.tackleDuration;
    
    // Impulso de aceleração no sentido que está correndo
    const tackleDir = this.dir.clone().normalize();
    this.vel.x = tackleDir.x * 7.5;
    this.vel.y = tackleDir.y * 7.5;

    if (typeof audioManager !== 'undefined') {
      audioManager.playTackle();
    }
  }

  // Goleiro se atira para defender a bola
  dive(targetY) {
    if (this.role !== 'GK' || this.diveTimer > 0) return;
    this.diveTimer = 18;
    this.diveTargetY = targetY;

    const dy = targetY - this.pos.y;
    this.vel.set(this.side === 'left' ? 2 : -2, Math.sign(dy) * Math.min(8, Math.abs(dy) * 0.3));

    if (typeof audioManager !== 'undefined') {
      audioManager.playTackle();
    }
  }

  // Renderização gráfica no Canvas
  draw(ctx, isSelected = false) {
    ctx.save();

    // 1. Sombra projetada do jogador
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(this.pos.x, this.pos.y + 4, this.radius * 0.9, this.radius * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Indicador do jogador ativo controlado pelo usuário
    if (isSelected) {
      // Anel no chão com pulsação
      ctx.strokeStyle = '#00FF88';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.pos.x, this.pos.y, this.radius + 6, 0, Math.PI * 2);
      ctx.stroke();

      // Triângulo flutuante acima da cabeça do jogador
      const triY = this.pos.y - this.radius - 18;
      ctx.fillStyle = '#00FF88';
      ctx.beginPath();
      ctx.moveTo(this.pos.x, triY + 6);
      ctx.lineTo(this.pos.x - 6, triY - 4);
      ctx.lineTo(this.pos.x + 6, triY - 4);
      ctx.closePath();
      ctx.fill();

      // Barra de Chute Carregado se estiver segurando o botão
      if (this.isChargingShot) {
        const barW = 34;
        const barH = 5;
        const barX = this.pos.x - barW / 2;
        const barY = this.pos.y - this.radius - 28;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(barX, barY, barW, barH);

        // Cor gradiente de verde para amarelo e vermelho
        let chargeColor = '#00FF88';
        if (this.shotCharge > 0.5) chargeColor = '#FFD700';
        if (this.shotCharge > 0.85) chargeColor = '#FF3344';

        ctx.fillStyle = chargeColor;
        ctx.fillRect(barX + 1, barY + 1, (barW - 2) * this.shotCharge, barH - 2);
      }
    }

    // 3. Pés / Chuteiras (Animadas quando em movimento ou em carrinho)
    const legOffset = Math.sin(this.animStep) * 6;
    const perpX = -this.dir.y;
    const perpY = this.dir.x;

    if (!this.isTackling) {
      ctx.fillStyle = '#111111'; // Chuteiras pretas com detalhes
      // Pé esquerdo
      ctx.beginPath();
      ctx.arc(
        this.pos.x + perpX * 5 + this.dir.x * legOffset,
        this.pos.y + perpY * 5 + this.dir.y * legOffset,
        4.5, 0, Math.PI * 2
      );
      ctx.fill();

      // Pé direito
      ctx.beginPath();
      ctx.arc(
        this.pos.x - perpX * 5 - this.dir.x * legOffset,
        this.pos.y - perpY * 5 - this.dir.y * legOffset,
        4.5, 0, Math.PI * 2
      );
      ctx.fill();
    } else {
      // Renderiza perna esticada em carrinho
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(this.pos.x + this.dir.x * 16, this.pos.y + this.dir.y * 16, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Corpo e Camisa (Kit da Seleção)
    const jerseyColor = this.role === 'GK' ? this.team.gkColor : this.team.primaryColor;
    const shortsColor = this.team.shortsColor;

    // Shorts / Calção
    ctx.fillStyle = shortsColor;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y + 1, this.radius * 0.75, 0, Math.PI * 2);
    ctx.fill();

    // Camisa / Tronco
    ctx.fillStyle = jerseyColor;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y - 2, this.radius * 0.88, 0, Math.PI * 2);
    ctx.fill();

    // Detalhe secundário da camisa (gola ou listra)
    ctx.fillStyle = this.team.secondaryColor || '#FFFFFF';
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y - 4, 3, 0, Math.PI * 2);
    ctx.fill();

    // 5. Cabeça e Cabelo do Jogador
    ctx.fillStyle = '#E0AC69'; // Tom de pele padrão
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y - 6, 6, 0, Math.PI * 2);
    ctx.fill();

    // Cabelo
    ctx.fillStyle = '#212121';
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y - 8, 5, Math.PI, 0);
    ctx.fill();

    // 6. Número na camisa ou Nome do craque
    ctx.fillStyle = this.team.numberColor || '#FFFFFF';
    ctx.font = 'bold 8px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.number, this.pos.x, this.pos.y + 1);

    // Nome abreviado do jogador abaixo dos pés
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = '500 9px Montserrat, sans-serif';
    ctx.fillText(this.name, this.pos.x, this.pos.y + this.radius + 10);

    ctx.restore();
  }
}
