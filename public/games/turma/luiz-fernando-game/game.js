/**
 * LUIZ FERNANDO SOCCER ARENA 2D
 * High-performance 2D physics soccer game (HaxBall style)
 * Features: Realistic physics, procedural Web Audio SFX, particle system,
 * Smart AI Bot with 3 difficulties, Local 2-Player mode, and match statistics.
 */

// --- Áudio Sintetizado com Web Audio API ---
class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playKick(power = 1) {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140 + power * 40, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);

    gain.gain.setValueAtTime(0.7 * Math.min(power, 1.5), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.15);
  }

  playBounce(intensity = 0.5) {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.06);

    gain.gain.setValueAtTime(0.3 * Math.min(intensity, 1), t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.08);
  }

  playPostHit() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    
    // Som metálico de trave (duplo oscilador)
    const freqs = [1200, 1840];
    freqs.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.95, t + 0.35);

      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.42);
    });
  }

  playWhistle() {
    if (!this.enabled) return;
    this.init();
    const t = this.ctx.currentTime;
    
    // Apito duplo do árbitro com vibrato
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(2800, t);
    osc2.frequency.setValueAtTime(3000, t);

    // Efeito trinado
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.setValueAtTime(0.1, t + 0.12);
    gain.gain.setValueAtTime(0.38, t + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.65);
    osc2.stop(t + 0.65);
  }

  playGoalCheer() {
    if (!this.enabled) return;
    this.init();
    this.playWhistle();

    // Síntese de comemoração da torcida (ruído branco filtrado com ressonância)
    const t = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 2.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, t);
    filter.frequency.linearRampToValueAtTime(1400, t + 0.8);
    filter.frequency.exponentialRampToValueAtTime(500, t + 2.2);
    filter.Q.value = 2.0;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.linearRampToValueAtTime(0.65, t + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 2.2);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    whiteNoise.start(t);
  }
}

// --- Sistema de Partículas e Efeitos Visuais ---
class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  addSparks(x, y, color = '#ffd700', count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 5;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3,
        color,
        alpha: 1,
        decay: 0.03 + Math.random() * 0.03,
        type: 'spark'
      });
    }
  }

  addConfetti(x, y, count = 60) {
    const colors = ['#ff3366', '#00d2ff', '#ffd700', '#00ff88', '#ffffff', '#ff9900'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 8;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        width: 6 + Math.random() * 6,
        height: 4 + Math.random() * 5,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        decay: 0.008 + Math.random() * 0.015,
        type: 'confetti'
      });
    }
  }

  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.type === 'confetti') {
        p.vy += 0.12; // gravidade
        p.rotation += p.vRot;
      } else {
        p.vx *= 0.95;
        p.vy *= 0.95;
      }

      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      if (p.type === 'confetti') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

// --- Entidade Jogador ---
class Player {
  constructor(id, name, color, number, isLeftHalf) {
    this.id = id;
    this.name = name;
    this.color = color;
    this.number = number;
    this.isLeftHalf = isLeftHalf;

    this.radius = 23;
    this.mass = 2.4;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;

    this.baseSpeed = 0.65;
    this.sprintSpeed = 0.95;
    this.friction = 0.88;
    this.maxSpeed = 5.6;

    this.kickRadius = 38;
    this.kickPower = 9.8;
    this.isKicking = false;
    this.kickCooldown = 0;
    this.facingAngle = 0;

    // Estatísticas da partida
    this.shots = 0;
    this.touches = 0;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facingAngle = this.isLeftHalf ? 0 : Math.PI;
    this.kickCooldown = 0;
  }

  update(input, pitch, isSprint = false) {
    // Aceleração
    const accel = isSprint ? this.sprintSpeed : this.baseSpeed;
    let ax = 0;
    let ay = 0;

    if (input.left) ax -= accel;
    if (input.right) ax += accel;
    if (input.up) ay -= accel;
    if (input.down) ay += accel;

    // Normalização diagonal
    if (ax !== 0 && ay !== 0) {
      ax *= 0.7071;
      ay *= 0.7071;
    }

    this.vx += ax;
    this.vy += ay;

    // Atrito
    this.vx *= this.friction;
    this.vy *= this.friction;

    // Limite de velocidade
    const maxV = isSprint ? this.maxSpeed * 1.3 : this.maxSpeed;
    const currentSpeed = Math.hypot(this.vx, this.vy);
    if (currentSpeed > maxV) {
      this.vx = (this.vx / currentSpeed) * maxV;
      this.vy = (this.vy / currentSpeed) * maxV;
    }

    this.x += this.vx;
    this.y += this.vy;

    // Atualizar direção de mira
    if (currentSpeed > 0.2) {
      this.facingAngle = Math.atan2(this.vy, this.vx);
    }

    // Cooldown de chute
    if (this.kickCooldown > 0) this.kickCooldown--;

    // Colisão com os limites do campo de jogo (jogadores não entram no gol)
    const minX = pitch.x + this.radius;
    const maxX = pitch.x + pitch.width - this.radius;
    const minY = pitch.y + this.radius;
    const maxY = pitch.y + pitch.height - this.radius;

    if (this.x < minX) { this.x = minX; this.vx = Math.max(0, this.vx); }
    if (this.x > maxX) { this.x = maxX; this.vx = Math.min(0, this.vx); }
    if (this.y < minY) { this.y = minY; this.vy = Math.max(0, this.vy); }
    if (this.y > maxY) { this.y = maxY; this.vy = Math.min(0, this.vy); }

    // Colisão física dos jogadores com os 4 postes das traves (evita prender na trave)
    if (pitch.posts) {
      pitch.posts.forEach(post => {
        const dx = this.x - post.x;
        const dy = this.y - post.y;
        const dist = Math.hypot(dx, dy);
        const minDist = this.radius + post.radius;
        if (dist < minDist && dist > 0) {
          const nx = dx / dist;
          const ny = dy / dist;
          this.x = post.x + nx * minDist;
          this.y = post.y + ny * minDist;
          this.vx *= 0.5;
          this.vy *= 0.5;
        }
      });
    }
  }

  draw(ctx, isBallInRange = false) {
    ctx.save();

    // Sombra do jogador
    ctx.beginPath();
    ctx.ellipse(this.x + 2, this.y + 6, this.radius * 0.9, this.radius * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fill();

    // Círculo de alcance de chute (ativa quando a bola está próxima)
    if (isBallInRange) {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.kickRadius, 0, Math.PI * 2);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Corpo do Jogador (Disco HaxBall)
    const gradient = ctx.createRadialGradient(
      this.x - 6, this.y - 6, 2,
      this.x, this.y, this.radius
    );
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(0.3, this.color);
    gradient.addColorStop(1, '#0f172a');

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Borda do jogador
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = this.isKicking ? '#ffd700' : 'rgba(255, 255, 255, 0.9)';
    ctx.stroke();

    // Indicador de direção (Pequeno triângulo/seta)
    const arrowX = this.x + Math.cos(this.facingAngle) * (this.radius - 2);
    const arrowY = this.y + Math.sin(this.facingAngle) * (this.radius - 2);
    ctx.beginPath();
    ctx.arc(arrowX, arrowY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Número do Jogador no centro
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.number, this.x, this.y + 1);

    ctx.restore();
  }
}

// --- Entidade Bola de Futebol ---
class Ball {
  constructor(pitch) {
    this.pitch = pitch;
    this.radius = 13;
    this.mass = 1.0;
    this.x = pitch.centerX;
    this.y = pitch.centerY;
    this.vx = 0;
    this.vy = 0;

    this.friction = 0.988; // Deslize suave de gramado
    this.restitution = 0.82; // Elasticidade nas paredes
    this.rotation = 0;
    this.trail = [];
    this.lastTouchBy = null;
  }

  reset() {
    this.x = this.pitch.centerX;
    this.y = this.pitch.centerY;
    this.vx = 0;
    this.vy = 0;
    this.trail = [];
    this.lastTouchBy = null;
  }

  update(soundManager, particles) {
    // Salvar posições para rastro (trail)
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 1.8) {
      this.trail.unshift({ x: this.x, y: this.y, alpha: 0.65, speed });
      if (this.trail.length > 8) this.trail.pop();
    } else {
      if (this.trail.length > 0) this.trail.pop();
    }

    for (let t of this.trail) {
      t.alpha *= 0.85;
    }

    // Movimento
    this.x += this.vx;
    this.y += this.vy;

    // Atrito com o gramado
    this.vx *= this.friction;
    this.vy *= this.friction;

    // Rotação visual da bola
    this.rotation += (this.vx + this.vy) * 0.05;

    // Parar se muito devagar
    if (Math.abs(this.vx) < 0.01) this.vx = 0;
    if (Math.abs(this.vy) < 0.01) this.vy = 0;

    // Colisão com as 4 paredes e bocas de gol
    this.checkPitchCollisions(soundManager, particles);
  }

  checkPitchCollisions(soundManager, particles) {
    const p = this.pitch;
    const r = this.radius;

    // Topo e Fundo do campo
    if (this.y - r < p.y) {
      this.y = p.y + r;
      this.vy = -this.vy * this.restitution;
      soundManager.playBounce(Math.abs(this.vy));
      particles.addSparks(this.x, this.y, '#ffffff', 4);
    } else if (this.y + r > p.y + p.height) {
      this.y = p.y + p.height - r;
      this.vy = -this.vy * this.restitution;
      soundManager.playBounce(Math.abs(this.vy));
      particles.addSparks(this.x, this.y, '#ffffff', 4);
    }

    // Aberturas dos Gols
    const goalTop = p.goalY;
    const goalBottom = p.goalY + p.goalHeight;
    const inGoalYRange = (this.y >= goalTop - r && this.y <= goalBottom + r);

    // Lateral Esquerda
    if (this.x - r < p.x) {
      if (!inGoalYRange) {
        // Bateu na parede lateral esquerda
        this.x = p.x + r;
        this.vx = -this.vx * this.restitution;
        soundManager.playBounce(Math.abs(this.vx));
        particles.addSparks(this.x, this.y, '#ffffff', 4);
      } else {
        // Entrou na área da trave esquerda
        // Colisão com o fundo da rede
        if (this.x - r < p.goalLeftX) {
          this.x = p.goalLeftX + r;
          this.vx = -this.vx * 0.4; // amortecimento da rede
        }
        // Colisão com teto e chão da rede
        if (this.y - r < goalTop) {
          this.y = goalTop + r;
          this.vy = -this.vy * 0.4;
        } else if (this.y + r > goalBottom) {
          this.y = goalBottom - r;
          this.vy = -this.vy * 0.4;
        }
      }
    }

    // Lateral Direita
    if (this.x + r > p.x + p.width) {
      if (!inGoalYRange) {
        // Bateu na parede lateral direita
        this.x = p.x + p.width - r;
        this.vx = -this.vx * this.restitution;
        soundManager.playBounce(Math.abs(this.vx));
        particles.addSparks(this.x, this.y, '#ffffff', 4);
      } else {
        // Entrou na área da trave direita
        // Colisão com o fundo da rede
        if (this.x + r > p.goalRightX) {
          this.x = p.goalRightX - r;
          this.vx = -this.vx * 0.4;
        }
        // Colisão com teto e chão da rede
        if (this.y - r < goalTop) {
          this.y = goalTop + r;
          this.vy = -this.vy * 0.4;
        } else if (this.y + r > goalBottom) {
          this.y = goalBottom - r;
          this.vy = -this.vy * 0.4;
        }
      }
    }

    // Colisão com as 4 traves (Postes com física circular)
    p.posts.forEach(post => {
      const dx = this.x - post.x;
      const dy = this.y - post.y;
      const dist = Math.hypot(dx, dy);
      const minDist = this.radius + post.radius;

      if (dist < minDist && dist > 0) {
        const nx = dx / dist;
        const ny = dy / dist;

        // Reposicionar bola fora da trave
        this.x = post.x + nx * minDist;
        this.y = post.y + ny * minDist;

        // Reflexão de velocidade
        const dot = this.vx * nx + this.vy * ny;
        this.vx = (this.vx - 2 * dot * nx) * 0.88;
        this.vy = (this.vy - 2 * dot * ny) * 0.88;

        soundManager.playPostHit();
        particles.addSparks(this.x, this.y, '#ffd700', 14);
      }
    });
  }

  draw(ctx) {
    ctx.save();

    // Rastro dinâmico da bola quando rápida
    for (let t of this.trail) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, this.radius * (t.alpha + 0.3), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${t.alpha * 0.35})`;
      ctx.fill();
    }

    // Sombra da bola
    ctx.beginPath();
    ctx.ellipse(this.x + 2, this.y + 5, this.radius * 0.9, this.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fill();

    // Corpo da bola
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    // Gradiente esférico
    const grad = ctx.createRadialGradient(-3, -3, 2, 0, 0, this.radius);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.7, '#e2e8f0');
    grad.addColorStop(1, '#94a3b8');

    ctx.beginPath();
    ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    // Gomos pretos estilizados (futebol clássico)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const px = Math.cos(angle) * (this.radius * 0.72);
      const py = Math.sin(angle) * (this.radius * 0.72);
      ctx.beginPath();
      ctx.arc(px, py, this.radius * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Contorno
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.stroke();

    ctx.restore();
  }
}

// --- Dimensões e Desenho do Campo ---
class Pitch {
  constructor(canvasWidth, canvasHeight) {
    this.updateSize(canvasWidth, canvasHeight);
  }

  updateSize(w, h) {
    this.w = w;
    this.h = h;

    // Margens proporcionais
    this.x = 90;
    this.y = 55;
    this.width = w - 180;
    this.height = h - 110;

    this.centerX = this.x + this.width / 2;
    this.centerY = this.y + this.height / 2;

    this.centerCircleRadius = 85;

    // Gols
    this.goalDepth = 55;
    this.goalHeight = 150;
    this.goalY = this.centerY - this.goalHeight / 2;

    this.goalLeftX = this.x - this.goalDepth;
    this.goalRightX = this.x + this.width + this.goalDepth;

    // Traves (4 postes com física circular)
    const postR = 7;
    this.posts = [
      { x: this.x, y: this.goalY, radius: postR }, // Trave Sup Esq
      { x: this.x, y: this.goalY + this.goalHeight, radius: postR }, // Trave Inf Esq
      { x: this.x + this.width, y: this.goalY, radius: postR }, // Trave Sup Dir
      { x: this.x + this.width, y: this.goalY + this.goalHeight, radius: postR } // Trave Inf Dir
    ];
  }

  draw(ctx) {
    ctx.save();

    // 1. Gramado com faixas alternadas
    const stripeWidth = 50;
    const numStripes = Math.ceil(this.w / stripeWidth);
    for (let i = 0; i < numStripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1b6332' : '#17562b';
      ctx.fillRect(i * stripeWidth, 0, stripeWidth, this.h);
    }

    // 2. Redes dos Gols (com efeito de malha)
    this.drawGoalNet(ctx, this.goalLeftX, this.goalY, this.goalDepth, this.goalHeight);
    this.drawGoalNet(ctx, this.x + this.width, this.goalY, this.goalDepth, this.goalHeight);

    // 3. Linhas do Campo (Brancas semi-translúcidas com glow sutil)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    // Borda Externa do Campo
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Linha do Meio de Campo
    ctx.beginPath();
    ctx.moveTo(this.centerX, this.y);
    ctx.lineTo(this.centerX, this.y + this.height);
    ctx.stroke();

    // Círculo Central
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, this.centerCircleRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Ponto Central do pontapé
    ctx.beginPath();
    ctx.arc(this.centerX, this.centerY, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fill();

    // Áreas de Pênalti
    const penaltyW = 120;
    const penaltyH = 260;
    const penaltyY = this.centerY - penaltyH / 2;

    // Área Esquerda
    ctx.strokeRect(this.x, penaltyY, penaltyW, penaltyH);
    // Ponto do Pênalti Esquerdo
    ctx.beginPath();
    ctx.arc(this.x + 90, this.centerY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Área Direita
    ctx.strokeRect(this.x + this.width - penaltyW, penaltyY, penaltyW, penaltyH);
    // Ponto do Pênalti Direito
    ctx.beginPath();
    ctx.arc(this.x + this.width - 90, this.centerY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Arcos de Escanteio (Corner)
    const cornerR = 20;
    ctx.beginPath();
    ctx.arc(this.x, this.y, cornerR, 0, Math.PI * 0.5);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(this.x, this.y + this.height, cornerR, Math.PI * 1.5, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(this.x + this.width, this.y, cornerR, Math.PI * 0.5, Math.PI);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(this.x + this.width, this.y + this.height, cornerR, Math.PI, Math.PI * 1.5);
    ctx.stroke();

    // 4. Desenho das Traves Físicas
    this.posts.forEach((post, idx) => {
      // Glow metálico na trave
      ctx.beginPath();
      ctx.arc(post.x, post.y, post.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#94a3b8';
      ctx.stroke();
    });

    // 5. Vinheta e Iluminação de Holofotes (Refletores de Estádio)
    const vignette = ctx.createRadialGradient(
      this.centerX, this.centerY, this.w * 0.25,
      this.centerX, this.centerY, this.w * 0.65
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(10, 14, 23, 0.45)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.restore();
  }

  drawGoalNet(ctx, x, y, width, height) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(x, y, width, height);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.2;

    const gridSize = 10;
    // Linhas verticais da rede
    for (let gx = x; gx <= x + width; gx += gridSize) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + height);
      ctx.stroke();
    }
    // Linhas horizontais da rede
    for (let gy = y; gy <= y + height; gy += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + width, gy);
      ctx.stroke();
    }

    // Moldura do gol
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, width, height);

    ctx.restore();
  }
}

// --- Motor de Jogo Principal ---
class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.ctx = this.canvas.getContext('2d');

    // Resolução Interna Estável (16:9 widescreen esportivo)
    this.canvas.width = 1100;
    this.canvas.height = 620;

    this.sound = new SoundManager();
    this.particles = new ParticleSystem();
    this.pitch = new Pitch(this.canvas.width, this.canvas.height);

    // Jogadores
    this.p1 = new Player(1, 'LUIZ FC', '#ff3366', '10', true); // Red
    this.p2 = new Player(2, 'BOT PRO', '#00d2ff', '7', false); // Blue
    this.ball = new Ball(this.pitch);

    // Configurações do jogo
    this.mode = 'pve'; // 'pve', 'pvp', 'training'
    this.aiDifficulty = 'medium'; // 'easy', 'medium', 'hard'
    this.matchDuration = 180; // segundos (3 min padrão)
    this.maxGoals = 5;

    // Estado da partida
    this.redScore = 0;
    this.blueScore = 0;
    this.timer = this.matchDuration;
    this.isRunning = false;
    this.isPaused = false;
    this.isGoalSequence = false;
    this.kickoffState = 'red'; // quem deve tocar na bola: 'red', 'blue', 'free'
    
    // Estatísticas
    this.possessionFrames = { red: 0, blue: 0 };
    this.totalMatchFrames = 0;

    // Efeito de tela (Camera Shake)
    this.shakeDuration = 0;
    this.shakeIntensity = 0;

    // Mapeamento de Teclado
    this.keys = {};

    this.initDOM();
    this.bindEvents();
    this.resetPositions('red');
    this.loop();
  }

  initDOM() {
    this.ui = {
      redScore: document.getElementById('redScore'),
      blueScore: document.getElementById('blueScore'),
      matchTimer: document.getElementById('matchTimer'),
      matchStatus: document.getElementById('matchStatus'),
      redTeamName: document.getElementById('redTeamName'),
      blueTeamName: document.getElementById('blueTeamName'),
      bluePlayerTag: document.getElementById('bluePlayerTag'),
      goalBanner: document.getElementById('goalBanner'),
      goalSubtext: document.getElementById('goalSubtext'),
      centerAlert: document.getElementById('centerAlert'),
      centerAlertText: document.getElementById('centerAlertText'),
      menuModal: document.getElementById('menuModal'),
      gameOverModal: document.getElementById('gameOverModal'),
      btnStartGame: document.getElementById('btnStartGame'),
      btnResumeGame: document.getElementById('btnResumeGame'),
      btnPause: document.getElementById('btnPause'),
      btnAudioToggle: document.getElementById('btnAudioToggle'),
      btnResetBall: document.getElementById('btnResetBall'),
      btnNewMatch: document.getElementById('btnNewMatch'),
      btnRematch: document.getElementById('btnRematch'),
      btnMenuBack: document.getElementById('btnMenuBack'),
      modeSelect: document.getElementById('modeSelect'),
      aiDifficulty: document.getElementById('aiDifficulty'),
      difficultyGroup: document.getElementById('difficultyGroup'),
      matchDuration: document.getElementById('matchDuration'),
      maxGoals: document.getElementById('maxGoals'),
      winnerText: document.getElementById('winnerText'),
      finalRedScore: document.getElementById('finalRedScore'),
      finalBlueScore: document.getElementById('finalBlueScore'),
      statPossession: document.getElementById('statPossession'),
      statShots: document.getElementById('statShots'),
    };
  }

  bindEvents() {
    // Teclado
    window.addEventListener('keydown', (e) => {
      // Prevenir rolagem da página com teclas de jogo
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
      }

      this.sound.init();
      this.keys[e.code] = true;

      // Atalhos especiais
      if (e.code === 'KeyP' || e.code === 'Escape') {
        this.togglePause();
      }
      if (e.code === 'KeyM') {
        this.toggleAudio();
      }
      if (e.code === 'KeyR' && e.ctrlKey) {
        // recarregar padrão
      } else if (e.code === 'KeyR') {
        this.resetBallOnly();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Touch / Clique no canvas para chutar
    this.canvas.addEventListener('pointerdown', (e) => {
      this.sound.init();
      this.keys['Space'] = true;
      setTimeout(() => { this.keys['Space'] = false; }, 150);
    });

    // Botões da UI
    this.ui.btnStartGame.addEventListener('click', () => this.applySettingsAndStart());
    this.ui.btnResumeGame.addEventListener('click', () => this.togglePause(false));
    this.ui.btnPause.addEventListener('click', () => this.togglePause());
    this.ui.btnAudioToggle.addEventListener('click', () => this.toggleAudio());
    this.ui.btnResetBall.addEventListener('click', () => this.resetBallOnly());
    this.ui.btnNewMatch.addEventListener('click', () => this.openMainMenu());
    this.ui.btnRematch.addEventListener('click', () => {
      this.ui.gameOverModal.style.display = 'none';
      this.startNewMatch();
    });
    this.ui.btnMenuBack.addEventListener('click', () => {
      this.ui.gameOverModal.style.display = 'none';
      this.openMainMenu();
    });

    // Mudança no Select de Modo de Jogo
    this.ui.modeSelect.addEventListener('change', (e) => {
      const isPvE = e.target.value === 'pve';
      this.ui.difficultyGroup.style.display = isPvE ? 'flex' : 'none';
      if (e.target.value === 'pvp') {
        this.ui.blueTeamName.textContent = 'JOGADOR 2';
        this.ui.bluePlayerTag.textContent = 'Player 2';
      } else if (e.target.value === 'training') {
        this.ui.blueTeamName.textContent = 'BONECO';
        this.ui.bluePlayerTag.textContent = 'Treino';
      } else {
        this.ui.blueTeamName.textContent = 'BOT PRO';
        this.ui.bluePlayerTag.textContent = 'Robô IA';
      }
    });

    // Intervalo do Cronômetro
    setInterval(() => {
      if (this.isRunning && !this.isPaused && !this.isGoalSequence) {
        if (this.matchDuration > 0) {
          this.timer--;
          this.updateTimerDisplay();
          if (this.timer <= 0) {
            this.endMatch('O tempo acabou!');
          }
        }
      }
    }, 1000);
  }

  toggleAudio() {
    const isEnabled = this.sound.toggle();
    this.ui.btnAudioToggle.textContent = isEnabled ? '🔊' : '🔇';
    this.ui.btnAudioToggle.title = isEnabled ? 'Som Ativado' : 'Som Desativado';
  }

  togglePause(forceState) {
    if (!this.isRunning) return;
    this.isPaused = forceState !== undefined ? forceState : !this.isPaused;
    
    if (this.isPaused) {
      this.ui.menuModal.style.display = 'flex';
      this.ui.btnResumeGame.style.display = 'block';
      this.ui.btnStartGame.textContent = 'Reiniciar Jogo';
      this.ui.matchStatus.textContent = 'PAUSADO';
    } else {
      this.ui.menuModal.style.display = 'none';
      this.ui.matchStatus.textContent = 'EM JOGO';
    }
  }

  openMainMenu() {
    this.isPaused = true;
    this.isRunning = false;
    this.ui.menuModal.style.display = 'flex';
    this.ui.btnResumeGame.style.display = 'none';
    this.ui.btnStartGame.textContent = '▶ JOGAR AGORA';
    this.ui.matchStatus.textContent = 'MENU';
  }

  applySettingsAndStart() {
    this.mode = this.ui.modeSelect.value;
    this.aiDifficulty = this.ui.aiDifficulty.value;
    this.matchDuration = parseInt(this.ui.matchDuration.value, 10);
    this.maxGoals = parseInt(this.ui.maxGoals.value, 10);

    this.ui.menuModal.style.display = 'none';
    this.startNewMatch();
  }

  startNewMatch() {
    this.redScore = 0;
    this.blueScore = 0;
    this.timer = this.matchDuration;
    this.possessionFrames = { red: 0, blue: 0 };
    this.totalMatchFrames = 0;
    this.p1.shots = 0;
    this.p2.shots = 0;

    this.ui.redScore.textContent = '0';
    this.ui.blueScore.textContent = '0';
    this.updateTimerDisplay();

    this.isRunning = true;
    this.isPaused = false;
    this.isGoalSequence = false;
    this.ui.matchStatus.textContent = 'EM JOGO';

    this.sound.playWhistle();
    this.resetPositions('red');
    this.showAlert('BOLA EM JOGO! BOA SORTE!');
  }

  resetPositions(kickoffTeam = 'red') {
    this.kickoffState = kickoffTeam;
    this.ball.reset();

    // Posicionamento Tático inicial
    const p1StartX = this.pitch.x + this.pitch.width * 0.28;
    const p2StartX = this.pitch.x + this.pitch.width * 0.72;
    const centerY = this.pitch.centerY;

    this.p1.reset(p1StartX, centerY);
    this.p2.reset(p2StartX, centerY);

    if (kickoffTeam === 'red') {
      this.showAlert('SAÍDA DE BOLA: LUIZ FC');
    } else {
      this.showAlert('SAÍDA DE BOLA: ' + this.ui.blueTeamName.textContent);
    }
  }

  resetBallOnly() {
    this.ball.reset();
    this.showAlert('BOLA REPOSTA NO CENTRO');
  }

  showAlert(text, durationMs = 2000) {
    this.ui.centerAlertText.textContent = text;
    this.ui.centerAlert.style.opacity = '1';
    clearTimeout(this.alertTimeout);
    this.alertTimeout = setTimeout(() => {
      this.ui.centerAlert.style.opacity = '0';
    }, durationMs);
  }

  updateTimerDisplay() {
    if (this.matchDuration === 0) {
      this.ui.matchTimer.textContent = 'LIVRE';
      return;
    }
    const mins = Math.floor(Math.max(0, this.timer) / 60);
    const secs = Math.max(0, this.timer) % 60;
    this.ui.matchTimer.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  // --- Inteligência Artificial (Bot) ---
  updateAI() {
    if (this.mode !== 'pve') return { up: false, down: false, left: false, right: false, kick: false, sprint: false };

    const ball = this.ball;
    const bot = this.p2;
    const pitch = this.pitch;

    const input = { up: false, down: false, left: false, right: false, kick: false, sprint: false };
    if (this.mode === 'training') return input; // Boneco inerte no treino

    // Configuração de habilidades pela dificuldade
    let reactionDelay = 1.0;
    let attackAggressiveness = 1.0;
    let shootDistance = 75;

    if (this.aiDifficulty === 'easy') {
      reactionDelay = 0.65;
      attackAggressiveness = 0.55;
      shootDistance = 60;
    } else if (this.aiDifficulty === 'hard') {
      reactionDelay = 1.25;
      attackAggressiveness = 1.35;
      shootDistance = 90;
    }

    // Predição da posição da bola baseada na velocidade
    const predictedBallX = ball.x + ball.vx * (6 * reactionDelay);
    const predictedBallY = ball.y + ball.vy * (6 * reactionDelay);

    // Alvo do bot: gol adversário (lado esquerdo)
    const targetGoalX = pitch.x;
    const targetGoalY = pitch.centerY;

    // Se a bola estiver muito na defesa do Bot, ele protege o gol azul
    const botGoalX = pitch.x + pitch.width;
    const botGoalY = pitch.centerY;

    let targetX, targetY;

    // Lógica defensiva vs ofensiva
    if (ball.x > pitch.centerX + 50 && ball.x < bot.x) {
      // Bola passou pelo bot em direção ao próprio gol! Correr desesperado para recuperar
      targetX = botGoalX - 50;
      targetY = ball.y;
      input.sprint = true;
    } else if (ball.x < bot.x) {
      // Bot está atrás da bola: Excelente posição para empurrar em direção ao gol de Luiz!
      targetX = predictedBallX + 8; // posiciona-se levemente à direita da bola
      targetY = predictedBallY;
    } else {
      // Bot está na frente da bola: dar a volta para poder chutar pra frente
      targetX = predictedBallX + 50;
      targetY = predictedBallY + (bot.y > pitch.centerY ? 35 : -35);
    }

    // Movimentação
    const dx = targetX - bot.x;
    const dy = targetY - bot.y;
    const distToTarget = Math.hypot(dx, dy);

    if (distToTarget > 12) {
      if (dx < -6) input.left = true;
      if (dx > 6) input.right = true;
      if (dy < -6) input.up = true;
      if (dy > 6) input.down = true;
    }

    // Distância da bola para chute
    const distToBall = Math.hypot(ball.x - bot.x, ball.y - bot.y);
    if (distToBall < bot.kickRadius + ball.radius + 8) {
      // Chutar quando alinhado ou perto do gol
      if (bot.x > ball.x - 5) {
        input.kick = true;
        if (this.aiDifficulty === 'hard') input.sprint = true;
      }
    }

    // Prevenção de "trator" / colisão cega com o Jogador 1 (evita prender ambos na parede)
    const distToP1 = Math.hypot(this.p1.x - bot.x, this.p1.y - bot.y);
    if (distToP1 < 56) {
      // Se estiver colado no adversário, contornar pelo lado livre (flanquear)
      const flankDir = bot.y > this.p1.y ? 1 : -1;
      if (flankDir > 0) { input.down = true; input.up = false; }
      else { input.up = true; input.down = false; }

      // Se P1 estiver na frente fechando o caminho direto, aliviar avanço reto
      if (Math.abs(this.p1.y - bot.y) < 26 && bot.x > this.p1.x) {
        input.left = false;
      }
    }

    return input;
  }

  // --- Atualização de Física e Colisões ---
  update() {
    if (!this.isRunning || this.isPaused) return;

    // Partículas e Efeitos
    this.particles.update();
    if (this.shakeDuration > 0) this.shakeDuration--;

    if (this.isGoalSequence) {
      // Durante o replay/celebração, a bola ainda desacelera na rede
      this.ball.update(this.sound, this.particles);
      return;
    }

    this.totalMatchFrames++;

    // 1. Inputs do Jogador 1 (WASD ou Setas no modo Solo; WASD no PvP)
    const isPvP = (this.mode === 'pvp');
    const p1Input = {
      up: this.keys['KeyW'] || (!isPvP && this.keys['ArrowUp']) || false,
      down: this.keys['KeyS'] || (!isPvP && this.keys['ArrowDown']) || false,
      left: this.keys['KeyA'] || (!isPvP && this.keys['ArrowLeft']) || false,
      right: this.keys['KeyD'] || (!isPvP && this.keys['ArrowRight']) || false,
      kick: this.keys['Space'] || this.keys['KeyX'] || (!isPvP && (this.keys['Enter'] || this.keys['KeyL'])) || false,
      sprint: this.keys['ShiftLeft'] || (!isPvP && this.keys['ShiftRight']) || false
    };

    // 2. Inputs do Jogador 2 (Teclado PvP ou Bot AI)
    let p2Input;
    if (this.mode === 'pvp') {
      p2Input = {
        up: this.keys['ArrowUp'] || false,
        down: this.keys['ArrowDown'] || false,
        left: this.keys['ArrowLeft'] || false,
        right: this.keys['ArrowRight'] || false,
        kick: this.keys['Enter'] || this.keys['KeyL'] || false,
        sprint: this.keys['ShiftRight'] || false
      };
    } else {
      p2Input = this.updateAI();
    }

    // Atualizar Posições dos Jogadores
    this.p1.update(p1Input, this.pitch, p1Input.sprint);
    this.p2.update(p2Input, this.pitch, p2Input.sprint);

    // 3. Chute do Jogador 1
    this.handlePlayerKick(this.p1, p1Input.kick, p1Input.sprint);

    // 4. Chute do Jogador 2
    this.handlePlayerKick(this.p2, p2Input.kick, p2Input.sprint);

    // 5. Colisão Jogador com Jogador
    this.resolvePlayerPlayerCollision(this.p1, this.p2);

    // 6. Colisão Jogador com a Bola (Condução / Empurrão físico)
    this.resolvePlayerBallCollision(this.p1);
    this.resolvePlayerBallCollision(this.p2);

    // 7. Atualizar Bola
    this.ball.update(this.sound, this.particles);

    // 7.5 Mecânica de Dividida / Desencalhe (Anti-Stuck Watchdog)
    const ballSpeed = Math.hypot(this.ball.vx, this.ball.vy);
    const distP1Ball = Math.hypot(this.ball.x - this.p1.x, this.ball.y - this.p1.y);
    const distP2Ball = Math.hypot(this.ball.x - this.p2.x, this.ball.y - this.p2.y);
    if (distP1Ball < 48 && distP2Ball < 48 && ballSpeed < 0.6) {
      this.stuckTimer = (this.stuckTimer || 0) + 1;
      if (this.stuckTimer > 35) {
        // Bola espremida entre os dois jogadores: espirra para o lado livre!
        const popDirY = this.ball.y > this.pitch.centerY ? -1 : 1;
        this.ball.vx = (Math.random() - 0.5) * 5;
        this.ball.vy = popDirY * 7;
        this.sound.playBounce(0.8);
        this.particles.addSparks(this.ball.x, this.ball.y, '#ffd700', 16);
        this.stuckTimer = 0;
      }
    } else {
      this.stuckTimer = 0;
    }

    // 8. Checagem de Gol
    this.checkGoal();
  }

  handlePlayerKick(player, kickPressed, isSprint) {
    if (!kickPressed || player.kickCooldown > 0) {
      player.isKicking = false;
      return;
    }

    player.isKicking = true;
    player.kickCooldown = 14; // cooldown de frames

    const dx = this.ball.x - player.x;
    const dy = this.ball.y - player.y;
    const dist = Math.hypot(dx, dy);

    // Se a bola estiver dentro do raio de chute
    if (dist <= player.kickRadius + this.ball.radius + 6) {
      player.shots++;
      player.touches++;
      this.ball.lastTouchBy = player.id;

      // Calcular direção do chute
      let nx = dx / (dist || 1);
      let ny = dy / (dist || 1);

      // Chute defensivo inteligente: se o jogador estiver prensado perto da sua linha
      // e a bola estiver atrás dele, chutar para frente/alívio em vez de gol contra
      if (player.isLeftHalf && nx < 0 && player.x < this.pitch.x + 80) {
        nx = 0.8;
        ny = dy !== 0 ? Math.sign(dy) * 0.6 : (Math.random() - 0.5);
      } else if (!player.isLeftHalf && nx > 0 && player.x > this.pitch.x + this.pitch.width - 80) {
        nx = -0.8;
        ny = dy !== 0 ? Math.sign(dy) * 0.6 : (Math.random() - 0.5);
      } else if (Math.hypot(player.vx, player.vy) > 0.5) {
        nx = nx * 0.75 + (player.vx / player.maxSpeed) * 0.25;
        ny = ny * 0.75 + (player.vy / player.maxSpeed) * 0.25;
      }
      const norm = Math.hypot(nx, ny) || 1;
      nx /= norm;
      ny /= norm;

      const power = isSprint ? player.kickPower * 1.25 : player.kickPower;
      this.ball.vx = nx * power;
      this.ball.vy = ny * power;

      this.sound.playKick(power / player.kickPower);
      this.particles.addSparks(this.ball.x, this.ball.y, '#ffd700', 16);
      this.triggerShake(4, 8);
    }
  }

  resolvePlayerBallCollision(player) {
    const dx = this.ball.x - player.x;
    const dy = this.ball.y - player.y;
    const dist = Math.hypot(dx, dy);
    const minDist = player.radius + this.ball.radius;

    if (dist < minDist && dist > 0) {
      player.touches++;
      this.ball.lastTouchBy = player.id;
      if (player.id === 1) this.possessionFrames.red++;
      else this.possessionFrames.blue++;

      const nx = dx / dist;
      const ny = dy / dist;

      // Afastar ambos suavemente para evitar prensar a bola
      const overlap = minDist - dist;
      this.ball.x += nx * overlap * 0.75;
      this.ball.y += ny * overlap * 0.75;
      player.x -= nx * overlap * 0.25;
      player.y -= ny * overlap * 0.25;

      // Manter jogador dentro dos limites
      const minX = this.pitch.x + player.radius;
      const maxX = this.pitch.x + this.pitch.width - player.radius;
      const minY = this.pitch.y + player.radius;
      const maxY = this.pitch.y + this.pitch.height - player.radius;
      player.x = Math.max(minX, Math.min(maxX, player.x));
      player.y = Math.max(minY, Math.min(maxY, player.y));

      // Impulso elástico
      const kx = player.vx - this.ball.vx;
      const ky = player.vy - this.ball.vy;
      const p = 2 * (nx * kx + ny * ky) / (player.mass + this.ball.mass);

      this.ball.vx += p * player.mass * nx * 1.15;
      this.ball.vy += p * player.mass * ny * 1.15;

      this.sound.playBounce(0.35);
    }
  }

  resolvePlayerPlayerCollision(p1, p2) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const dist = Math.hypot(dx, dy);
    const minDist = p1.radius + p2.radius;

    if (dist < minDist && dist > 0) {
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = 0.5 * (minDist - dist);

      p1.x -= nx * overlap;
      p1.y -= ny * overlap;
      p2.x += nx * overlap;
      p2.y += ny * overlap;

      // Troca de momento suave
      const kx = p1.vx - p2.vx;
      const ky = p1.vy - p2.vy;
      const p = (nx * kx + ny * ky);

      p1.vx -= p * nx * 0.6;
      p1.vy -= p * ny * 0.6;
      p2.vx += p * nx * 0.6;
      p2.vy += p * ny * 0.6;

      // Manter ambos estritamente dentro dos limites do gramado (evita empurrar para fora)
      const minX = this.pitch.x + p1.radius;
      const maxX = this.pitch.x + this.pitch.width - p1.radius;
      const minY = this.pitch.y + p1.radius;
      const maxY = this.pitch.y + this.pitch.height - p1.radius;

      p1.x = Math.max(minX, Math.min(maxX, p1.x));
      p1.y = Math.max(minY, Math.min(maxY, p1.y));
      p2.x = Math.max(minX, Math.min(maxX, p2.x));
      p2.y = Math.max(minY, Math.min(maxY, p2.y));
    }
  }

  checkGoal() {
    if (this.isGoalSequence) return;
    const p = this.pitch;
    const b = this.ball;
    const goalTop = p.goalY;
    const goalBottom = p.goalY + p.goalHeight;

    // Gol do Azul (Bola cruzou a linha do gol esquerdo)
    if (b.x <= p.x && b.y >= goalTop - 4 && b.y <= goalBottom + 4) {
      this.onGoalScored('blue');
    }
    // Gol do Vermelho (Bola cruzou a linha do gol direito)
    else if (b.x >= p.x + p.width && b.y >= goalTop - 4 && b.y <= goalBottom + 4) {
      this.onGoalScored('red');
    }
  }

  onGoalScored(scoringTeam) {
    this.isGoalSequence = true;
    this.sound.playGoalCheer();
    this.triggerShake(10, 25);
    this.particles.addConfetti(this.ball.x, this.ball.y, 80);

    let scorerName = '';
    if (scoringTeam === 'red') {
      this.redScore++;
      scorerName = this.ui.redTeamName.textContent;
      this.ui.redScore.textContent = this.redScore;
      this.ui.redScore.classList.add('score-pop');
      setTimeout(() => this.ui.redScore.classList.remove('score-pop'), 600);
      this.ui.goalSubtext.textContent = `GOLAÇO DE ${scorerName}!`;
    } else {
      this.blueScore++;
      scorerName = this.ui.blueTeamName.textContent;
      this.ui.blueScore.textContent = this.blueScore;
      this.ui.blueScore.classList.add('score-pop');
      setTimeout(() => this.ui.blueScore.classList.remove('score-pop'), 600);
      this.ui.goalSubtext.textContent = `GOL DE ${scorerName}!`;
    }

    // Exibir Banner Animado de Gol
    this.ui.goalBanner.classList.add('show');

    // Verificar se atingiu limite de gols
    if (this.maxGoals > 0 && (this.redScore >= this.maxGoals || this.blueScore >= this.maxGoals)) {
      setTimeout(() => {
        this.ui.goalBanner.classList.remove('show');
        this.endMatch(`Limite de ${this.maxGoals} gols atingido!`);
      }, 2000);
      return;
    }

    // Reiniciar após 2.4 segundos
    setTimeout(() => {
      this.ui.goalBanner.classList.remove('show');
      this.isGoalSequence = false;
      // Quem tomou o gol dá a saída
      const nextKickoff = scoringTeam === 'red' ? 'blue' : 'red';
      this.resetPositions(nextKickoff);
    }, 2400);
  }

  triggerShake(intensity, duration) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
  }

  endMatch(reason = '') {
    this.isRunning = false;
    this.isPaused = false;
    this.sound.playWhistle();

    // Determinar Vencedor
    let winner = '';
    if (this.redScore > this.blueScore) {
      winner = `${this.ui.redTeamName.textContent} É O CAMPEÃO! 🏆`;
    } else if (this.blueScore > this.redScore) {
      winner = `${this.ui.blueTeamName.textContent} VENCEU A PARTIDA! 🥈`;
    } else {
      winner = 'EMPATE HISTÓRICO! 🤝';
    }

    this.ui.winnerText.textContent = winner;
    this.ui.finalRedScore.textContent = this.redScore;
    this.ui.finalBlueScore.textContent = this.blueScore;
    const finalRedNameEl = document.getElementById('finalRedName');
    const finalBlueNameEl = document.getElementById('finalBlueName');
    if (finalRedNameEl) finalRedNameEl.textContent = this.ui.redTeamName.textContent;
    if (finalBlueNameEl) finalBlueNameEl.textContent = this.ui.blueTeamName.textContent;

    // Calcular Posse de Bola
    const totalPoss = (this.possessionFrames.red + this.possessionFrames.blue) || 1;
    const redPct = Math.round((this.possessionFrames.red / totalPoss) * 100);
    const bluePct = 100 - redPct;
    this.ui.statPossession.textContent = `${redPct}% - ${bluePct}%`;
    this.ui.statShots.textContent = `${this.p1.shots} - ${this.p2.shots}`;

    this.ui.gameOverModal.style.display = 'flex';
  }

  // --- Renderização Gráfica ---
  draw() {
    this.ctx.save();

    // Efeito de Tremor de Tela (Shake)
    if (this.shakeDuration > 0) {
      const offsetX = (Math.random() - 0.5) * this.shakeIntensity;
      const offsetY = (Math.random() - 0.5) * this.shakeIntensity;
      this.ctx.translate(offsetX, offsetY);
    }

    // 1. Campo de Futebol
    this.pitch.draw(this.ctx);

    // 2. Partículas do Gramado / Faíscas
    this.particles.draw(this.ctx);

    // 3. Jogadores (desenhados abaixo da bola para nunca esconder a bola)
    const distP1Ball = Math.hypot(this.ball.x - this.p1.x, this.ball.y - this.p1.y);
    const distP2Ball = Math.hypot(this.ball.x - this.p2.x, this.ball.y - this.p2.y);

    this.p1.draw(this.ctx, distP1Ball < this.p1.kickRadius + this.ball.radius + 6);
    this.p2.draw(this.ctx, distP2Ball < this.p2.kickRadius + this.ball.radius + 6);

    // 4. Bola (sempre desenhada no topo, 100% visível)
    this.ball.draw(this.ctx);

    this.ctx.restore();
  }

  loop() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.loop());
  }
}

// Iniciar Jogo quando a página carregar
window.addEventListener('DOMContentLoaded', () => {
  window.gameInstance = new Game();
});
