// ==========================================
// MODELAGEM E FÍSICA DOS VEÍCULOS
// ==========================================

// Definições dos 4 Carros da Garagem
const CAR_DATABASE = [
  {
    id: 'viper_neon',
    name: 'Viper Neon GT',
    desc: 'Esportivo equilibrado com tração traseira e nitro ágil.',
    price: 0, // Desbloqueado por padrão
    unlocked: true,
    color: '#00f3ff',
    accentColor: '#ff007f',
    baseStats: { speed: 65, accel: 60, handling: 70, nitro: 60 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  },
  {
    id: 'phantom_cyber',
    name: 'Phantom Cyber 2077',
    desc: 'Protótipo aerodinâmico com suspensão eletromagnética e alto controle.',
    price: 800,
    unlocked: false,
    color: '#9d00ff',
    accentColor: '#00f3ff',
    baseStats: { speed: 78, accel: 72, handling: 88, nitro: 70 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  },
  {
    id: 'thunder_v8',
    name: 'Thunder Muscle V8',
    desc: 'Muscle car brutal com torque massivo e aceleração avassaladora.',
    price: 1500,
    unlocked: false,
    color: '#ff3300',
    accentColor: '#ffd700',
    baseStats: { speed: 85, accel: 90, handling: 58, nitro: 80 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  },
  {
    id: 'apex_hyper',
    name: 'Apex Hyper Prototype',
    desc: 'O ápice da engenharia futurista: velocidade supersônica e turbo infinito.',
    price: 3000,
    unlocked: false,
    color: '#00ff88',
    accentColor: '#00f3ff',
    baseStats: { speed: 96, accel: 94, handling: 92, nitro: 95 },
    upgrades: { speed: 0, accel: 0, handling: 0, nitro: 0 }
  }
];

class PlayerCar {
  constructor() {
    this.carData = CAR_DATABASE[0];
    this.x = 0;
    this.y = 0;
    this.width = 44;
    this.height = 84;
    
    // Física do jogador
    this.speed = 0;          // km/h relativo
    this.maxSpeed = 160;     // Calculado com stats
    this.accel = 0.35;
    this.brakeRate = 0.7;
    this.friction = 0.15;
    this.handling = 5.0;
    this.angle = 0;          // Ângulo de inclinação visual nas curvas
    
    // Nitro Turbo
    this.nitro = 100;
    this.maxNitro = 100;
    this.isNitroActive = false;
    this.nitroRechargeRate = 0.08;

    // Power-ups ativos
    this.shieldTimer = 0;     // Tempo restante de escudo (ou 1 se ativo)
    this.magnetTimer = 0;     // Tempo restante do ímã de moedas
    this.doubleScoreTimer = 0;

    // Estado do carro
    this.isCrashed = false;
    this.steerDirection = 0;  // -1 esquerda, +1 direita, 0 reto
  }

  setCarModel(carModelData) {
    this.carData = carModelData;
    this.applyUpgrades();
  }

  applyUpgrades() {
    const stats = this.carData.baseStats;
    const up = this.carData.upgrades;

    // Cada nível de upgrade adiciona 6% a mais nos atributos
    this.maxSpeed = 140 + (stats.speed + up.speed * 6) * 1.5;
    this.accel = 0.28 + (stats.accel + up.accel * 6) * 0.005;
    this.handling = 3.8 + (stats.handling + up.handling * 6) * 0.045;
    this.maxNitro = 80 + (stats.nitro + up.nitro * 6) * 0.8;
    this.nitro = Math.min(this.nitro, this.maxNitro);
  }

  reset(startX, startY) {
    this.x = startX;
    this.y = startY;
    this.speed = 30;
    this.angle = 0;
    this.nitro = this.maxNitro * 0.8;
    this.isNitroActive = false;
    this.shieldTimer = 0;
    this.magnetTimer = 0;
    this.doubleScoreTimer = 0;
    this.isCrashed = false;
    this.steerDirection = 0;
  }

  update(inputs, road, particles) {
    if (this.isCrashed) return;

    // 1. Aceleração e Frenagem
    let targetMaxSpeed = this.maxSpeed;
    if (inputs.nitro && this.nitro > 5) {
      this.isNitroActive = true;
      targetMaxSpeed *= 1.45;
      this.speed += this.accel * 2.2;
      this.nitro = Math.max(0, this.nitro - 0.75);
    } else {
      this.isNitroActive = false;
      // Recarga passiva lenta de nitro
      this.nitro = Math.min(this.maxNitro, this.nitro + this.nitroRechargeRate);
    }

    if (inputs.gas) {
      if (this.speed < targetMaxSpeed) {
        this.speed += this.accel;
      }
    } else if (inputs.brake) {
      this.speed = Math.max(20, this.speed - this.brakeRate);
      // Fumaça de pneu ao frear forte em alta velocidade
      if (this.speed > 80 && Math.random() > 0.4) {
        particles.addTireSmoke(this.x - 14, this.y + 35, 0);
        particles.addTireSmoke(this.x + 14, this.y + 35, 0);
      }
    } else {
      // Inércia / Resistência do ar
      if (this.speed > 50) {
        this.speed -= this.friction;
      }
    }

    // 2. Direção / Curvas
    this.steerDirection = 0;
    if (inputs.left) this.steerDirection -= 1;
    if (inputs.right) this.steerDirection += 1;

    const currentSteerSpeed = this.handling * (0.6 + (this.speed / this.maxSpeed) * 0.7);
    this.x += this.steerDirection * currentSteerSpeed;

    // Inclinação suave da lataria
    const targetAngle = this.steerDirection * 0.14;
    this.angle += (targetAngle - this.angle) * 0.2;

    // Limites da pista com impacto suave nos guardrails
    const minX = road.roadX + this.width / 2 + 8;
    const maxX = road.roadX + road.roadWidth - this.width / 2 - 8;

    if (this.x < minX) {
      this.x = minX;
      particles.addSparks(minX - this.width / 2, this.y, 4);
    } else if (this.x > maxX) {
      this.x = maxX;
      particles.addSparks(maxX + this.width / 2, this.y, 4);
    }

    // 3. Efeitos de Nitro e Fumaça
    if (this.isNitroActive) {
      // Jatos duplos de escape
      particles.addNitroFlame(this.x - 12, this.y + 40, this.steerDirection * 2);
      particles.addNitroFlame(this.x + 12, this.y + 40, this.steerDirection * 2);
    }

    if (Math.abs(this.angle) > 0.08 && this.speed > 90) {
      // Efeito de Drift
      if (Math.random() > 0.3) {
        particles.addTireSmoke(this.x - 14, this.y + 35, -this.steerDirection * 3);
        particles.addTireSmoke(this.x + 14, this.y + 35, -this.steerDirection * 3);
      }
    }

    // 4. Temporizadores de Power-ups
    if (this.shieldTimer > 0) this.shieldTimer--;
    if (this.magnetTimer > 0) this.magnetTimer--;
    if (this.doubleScoreTimer > 0) this.doubleScoreTimer--;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // 1. Faróis Dianteiros de Alta Intensidade (Cones de Luz)
    this.renderHeadlights(ctx);

    // 2. Neon Underglow (Brilho sob o chassi)
    const glowGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 48);
    glowGrad.addColorStop(0, this.carData.color);
    glowGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = glowGrad;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(0, 5, 26, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // 3. Sombra do Carro
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.beginPath();
    ctx.roundRect(-this.width / 2 + 2, -this.height / 2 + 4, this.width - 4, this.height - 4, 12);
    ctx.fill();

    // 4. Rodas / Pneus com Rodas de Liga Leve
    this.renderWheels(ctx);

    // 5. Chassi e Lataria Principal
    this.renderChassis(ctx);

    // 6. Lanternas Traseiras Neon
    this.renderTailLights(ctx);

    // 7. Bolha do Escudo Eletromagnético (se ativo)
    if (this.shieldTimer > 0) {
      this.renderShieldBubble(ctx);
    }

    ctx.restore();
  }

  renderHeadlights(ctx) {
    ctx.save();
    // Feixes de luz projetados na estrada à frente
    const beamGrad = ctx.createLinearGradient(0, -this.height / 2, 0, -this.height / 2 - 220);
    beamGrad.addColorStop(0, 'rgba(0, 243, 255, 0.45)');
    beamGrad.addColorStop(0.3, 'rgba(0, 243, 255, 0.25)');
    beamGrad.addColorStop(1, 'transparent');

    ctx.fillStyle = beamGrad;
    // Feixe Esquerdo
    ctx.beginPath();
    ctx.moveTo(-16, -this.height / 2 + 5);
    ctx.lineTo(-42, -this.height / 2 - 210);
    ctx.lineTo(-2, -this.height / 2 - 210);
    ctx.closePath();
    ctx.fill();

    // Feixe Direito
    ctx.beginPath();
    ctx.moveTo(16, -this.height / 2 + 5);
    ctx.lineTo(2, -this.height / 2 - 210);
    ctx.lineTo(42, -this.height / 2 - 210);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  renderWheels(ctx) {
    ctx.fillStyle = '#111';
    const wheelW = 7;
    const wheelH = 18;

    // Roda Dianteira Esquerda
    ctx.fillRect(-this.width / 2 - 2, -this.height / 2 + 10, wheelW, wheelH);
    // Roda Dianteira Direita
    ctx.fillRect(this.width / 2 - wheelW + 2, -this.height / 2 + 10, wheelW, wheelH);
    // Roda Traseira Esquerda
    ctx.fillRect(-this.width / 2 - 2, this.height / 2 - 28, wheelW, wheelH);
    // Roda Traseira Direita
    ctx.fillRect(this.width / 2 - wheelW + 2, this.height / 2 - 28, wheelW, wheelH);

    // Faixas neon nas calotas
    ctx.fillStyle = this.carData.accentColor;
    ctx.fillRect(-this.width / 2, -this.height / 2 + 16, 3, 6);
    ctx.fillRect(this.width / 2 - 3, -this.height / 2 + 16, 3, 6);
    ctx.fillRect(-this.width / 2, this.height / 2 - 22, 3, 6);
    ctx.fillRect(this.width / 2 - 3, this.height / 2 - 22, 3, 6);
  }

  renderChassis(ctx) {
    const w = this.width;
    const h = this.height;

    // Lataria aerodinâmica
    ctx.save();
    ctx.fillStyle = this.carData.color;
    ctx.strokeStyle = this.carData.accentColor;
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-w / 2 + 6, -h / 2);
    ctx.lineTo(w / 2 - 6, -h / 2);
    ctx.quadraticCurveTo(w / 2 + 2, -h / 4, w / 2, 0);
    ctx.lineTo(w / 2 + 2, h / 2 - 8);
    ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - 6, h / 2);
    ctx.lineTo(-w / 2 + 6, h / 2);
    ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2 - 2, h / 2 - 8);
    ctx.lineTo(-w / 2, 0);
    ctx.quadraticCurveTo(-w / 2 - 2, -h / 4, -w / 2 + 6, -h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Faixa central de corrida (Racing Stripe)
    ctx.fillStyle = this.carData.accentColor;
    ctx.fillRect(-4, -h / 2 + 4, 8, h - 8);

    // Parabrisa e Vidros Escuros (Insulfilm Cyber)
    ctx.fillStyle = '#0a0d18';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;

    // Parabrisa dianteiro
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 8, -h / 4);
    ctx.lineTo(w / 2 - 8, -h / 4);
    ctx.lineTo(w / 2 - 6, -6);
    ctx.lineTo(-w / 2 + 6, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vidro traseiro
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 7, 10);
    ctx.lineTo(w / 2 - 7, 10);
    ctx.lineTo(w / 2 - 9, h / 3);
    ctx.lineTo(-w / 2 + 9, h / 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Aerofólio / Spoiler Traseiro
    ctx.fillStyle = '#111';
    ctx.fillRect(-w / 2 + 2, h / 2 - 10, w - 4, 6);
    ctx.fillStyle = this.carData.accentColor;
    ctx.fillRect(-w / 2 + 2, h / 2 - 10, 4, 7);
    ctx.fillRect(w / 2 - 6, h / 2 - 10, 4, 7);

    // Lâmpadas dos Faróis Dianteiros (LEDs Brancos/Ciano)
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 10;
    ctx.fillRect(-w / 2 + 6, -h / 2 + 2, 8, 4);
    ctx.fillRect(w / 2 - 14, -h / 2 + 2, 8, 4);

    ctx.restore();
  }

  renderTailLights(ctx) {
    ctx.save();
    // Lanterna traseira contínua em LED vermelho neon
    ctx.fillStyle = '#ff0044';
    ctx.shadowColor = '#ff0044';
    ctx.shadowBlur = 14;
    ctx.fillRect(-this.width / 2 + 6, this.height / 2 - 3, this.width - 12, 3);
    ctx.restore();
  }

  renderShieldBubble(ctx) {
    ctx.save();
    const time = Date.now() * 0.005;
    const pulse = Math.sin(time) * 3;
    const shieldRadius = this.height * 0.65 + pulse;

    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(0, 255, 255, 0.15)';

    ctx.beginPath();
    ctx.arc(0, 0, shieldRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Arco de energia circulando
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, shieldRadius, time, time + Math.PI * 0.7);
    ctx.stroke();
    ctx.restore();
  }

  getHitbox() {
    return {
      x: this.x - this.width / 2 + 4,
      y: this.y - this.height / 2 + 6,
      width: this.width - 8,
      height: this.height - 12
    };
  }

  getNearMissHitbox() {
    // Área estendida ao redor do carro para checar near miss
    const pad = 24;
    return {
      x: this.x - this.width / 2 - pad,
      y: this.y - this.height / 2 - pad,
      width: this.width + pad * 2,
      height: this.height + pad * 2
    };
  }
}

// ==========================================
// VEÍCULOS DE TRÁFEGO (IA E OBSTÁCULOS)
// ==========================================

class TrafficCar {
  constructor(lane, road, playerSpeed) {
    this.lane = lane;
    this.x = road.getLaneX(lane);
    this.y = -120; // Inicia fora da tela superior

    // Tipos de Veículos: sedan, sport, truck, police
    const roll = Math.random();
    if (roll < 0.45) {
      this.type = 'sedan';
      this.width = 42;
      this.height = 78;
      this.speed = 45 + Math.random() * 20;
      this.color = ['#2980b9', '#8e44ad', '#27ae60', '#d35400'][Math.floor(Math.random() * 4)];
    } else if (roll < 0.70) {
      this.type = 'sport';
      this.width = 42;
      this.height = 80;
      this.speed = 70 + Math.random() * 25;
      this.color = ['#c0392b', '#f1c40f', '#e67e22'][Math.floor(Math.random() * 3)];
    } else if (roll < 0.88) {
      this.type = 'truck';
      this.width = 48;
      this.height = 135; // Caminhão longo
      this.speed = 35 + Math.random() * 12;
      this.color = '#34495e';
    } else {
      this.type = 'police';
      this.width = 44;
      this.height = 82;
      this.speed = 85 + Math.random() * 20;
      this.color = '#0b0c10';
      this.sirenTimer = 0;
    }

    this.nearMissRegistered = false;
  }

  update(playerRelativeSpeed) {
    // Movimento relativo: a pista sobe na velocidade do jogador,
    // enquanto o tráfego se move para frente com sua própria velocidade
    const deltaSpeed = playerRelativeSpeed - this.speed;
    this.y += deltaSpeed * 0.16;

    if (this.type === 'police') {
      this.sirenTimer += 0.2;
    }
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Sombra do veículo
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.roundRect(-this.width / 2 + 2, -this.height / 2 + 4, this.width - 4, this.height - 4, 8);
    ctx.fill();

    // Rodas
    ctx.fillStyle = '#111';
    const wheelW = 6;
    const wheelH = 16;
    ctx.fillRect(-this.width / 2 - 2, -this.height / 2 + 10, wheelW, wheelH);
    ctx.fillRect(this.width / 2 - wheelW + 2, -this.height / 2 + 10, wheelW, wheelH);
    ctx.fillRect(-this.width / 2 - 2, this.height / 2 - 26, wheelW, wheelH);
    ctx.fillRect(this.width / 2 - wheelW + 2, this.height / 2 - 26, wheelW, wheelH);

    // Carroceria
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.roundRect(-this.width / 2, -this.height / 2, this.width, this.height, 10);
    ctx.fill();

    // Detalhes específicos de cada modelo
    if (this.type === 'truck') {
      // Cavalo mecânico e cabine
      ctx.fillStyle = '#222';
      ctx.fillRect(-this.width / 2 + 3, -this.height / 2 + 4, this.width - 6, 32);
      // Caçamba / Baú
      ctx.fillStyle = '#95a5a6';
      ctx.fillRect(-this.width / 2 + 2, -this.height / 2 + 40, this.width - 4, this.height - 44);
      // Listras de perigo traseiras
      ctx.fillStyle = '#e74c3c';
      ctx.fillRect(-this.width / 2 + 4, this.height / 2 - 5, this.width - 8, 3);
    } else {
      // Parabrisa dianteiro e traseiro
      ctx.fillStyle = '#1a1f2c';
      ctx.beginPath();
      ctx.roundRect(-this.width / 2 + 5, -this.height / 2 + 18, this.width - 10, 16, 4);
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(-this.width / 2 + 6, this.height / 2 - 24, this.width - 12, 12, 4);
      ctx.fill();
    }

    // Sirene Policial com giro azul e vermelho piscante
    if (this.type === 'police') {
      const isBlue = Math.sin(this.sirenTimer) > 0;
      ctx.fillStyle = isBlue ? '#00f3ff' : '#ff0044';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(0, -6, 7, 0, Math.PI * 2);
      ctx.fill();

      // Inscrição POLICE no capô
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POLICE', 0, -this.height / 2 + 12);
    }

    // Lanternas traseiras
    ctx.fillStyle = '#ff2222';
    ctx.shadowColor = '#ff2222';
    ctx.shadowBlur = 8;
    ctx.fillRect(-this.width / 2 + 4, this.height / 2 - 4, 8, 3);
    ctx.fillRect(this.width / 2 - 12, this.height / 2 - 4, 8, 3);

    ctx.restore();
  }

  getHitbox() {
    return {
      x: this.x - this.width / 2 + 3,
      y: this.y - this.height / 2 + 4,
      width: this.width - 6,
      height: this.height - 8
    };
  }
}
