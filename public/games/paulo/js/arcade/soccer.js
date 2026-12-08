// js/arcade/soccer.js - Super Futebol do Paulo & Neymar (2v2 Arcade)
import { arcadeAudio } from './sound.js';

export class SoccerGame {
  constructor(canvas, ctx, onScore) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onScore = onScore;
    this.W = canvas.width;
    this.H = canvas.height;
    this.keys = {};
    this.reset();
  }

  reset() {
    this.scoreBlue = 0;
    this.scoreRed = 0;
    this.timeLeft = 90;
    this.gameOver = false;
    this.goalBanner = '';
    this.goalTimer = 0;
    this.particles = [];
    this.resetPositions();
  }

  resetPositions() {
    const W = this.W, H = this.H;
    this.ball = { x: W / 2, y: H / 2, vx: 0, vy: 0, r: 12, trail: [], superShot: false };
    this.paulo = {
      x: W * 0.28, y: H * 0.45, vx: 0, vy: 0, r: 19,
      speed: 290, turbo: 100, superCharge: 0, facing: 0,
      name: 'PAULO #11', color: '#00e5ff', hair: '#3e2723', curly: true
    };
    this.neymar = {
      x: W * 0.34, y: H * 0.65, vx: 0, vy: 0, r: 18,
      speed: 245, facing: 0, kickCd: 0,
      name: 'NEYMAR #10', color: '#ffd600', hair: '#1a1a1a', curly: false
    };
    this.bots = [
      { x: W * 0.72, y: H * 0.38, vx: 0, vy: 0, r: 18, speed: 215, role: 'striker', kickCd: 0, color: '#ff1744', name: 'BOT #9' },
      { x: W * 0.87, y: H * 0.50, vx: 0, vy: 0, r: 18, speed: 195, role: 'keeper', kickCd: 0, color: '#d50000', name: 'GOLEIRO' }
    ];
  }

  onKeyDown(code) {
    this.keys[code] = true;
    if (code === 'Space') {
      if (this.gameOver) {
        this.reset();
      } else {
        this.tryKick(this.paulo, true);
      }
    }
    if (code === 'KeyR' && this.gameOver) this.reset();
  }

  onKeyUp(code) { this.keys[code] = false; }

  spawnParticles(x, y, color, count = 16, speed = 220) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * speed;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.4 + Math.random() * 0.4, maxLife: 0.8,
        color, size: 3 + Math.random() * 4
      });
    }
  }

  tryKick(player, isPaulo = false) {
    const dx = this.ball.x - player.x;
    const dy = this.ball.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist < player.r + this.ball.r + 22) {
      const nx = dist > 0.01 ? dx / dist : Math.cos(player.facing);
      const ny = dist > 0.01 ? dy / dist : Math.sin(player.facing);
      const isSuper = isPaulo && this.paulo.superCharge >= 100;
      const power = isSuper ? 860 : 540;
      this.ball.vx = nx * power + player.vx * 0.35;
      this.ball.vy = ny * power + player.vy * 0.35;
      this.ball.superShot = isSuper;
      if (isSuper) {
        this.paulo.superCharge = 0;
        arcadeAudio.playSuperKick();
        this.spawnParticles(this.ball.x, this.ball.y, '#ffd700', 26, 280);
      } else {
        arcadeAudio.playKick();
        this.spawnParticles(this.ball.x, this.ball.y, '#ffffff', 8, 120);
      }
    }
  }

  update(dt) {
    if (this.gameOver) {
      this.updateParticles(dt);
      return;
    }

    if (this.goalTimer > 0) {
      this.goalTimer -= dt;
      this.updateParticles(dt);
      if (this.goalTimer <= 0) this.resetPositions();
      return;
    }

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    if (this.timeLeft <= 0) {
      this.gameOver = true;
      const pts = this.scoreBlue * 100 + (this.scoreBlue > this.scoreRed ? 300 : 0);
      this.onScore(pts);
      if (this.scoreBlue >= this.scoreRed) arcadeAudio.playGoal();
      else arcadeAudio.playGameOver();
      return;
    }

    // 1. Paulo controls
    let mx = 0, my = 0;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) my -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) my += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
    const len = Math.hypot(mx, my);
    const boosting = (this.keys['ShiftLeft'] || this.keys['ShiftRight']) && this.paulo.turbo > 5 && len > 0;
    if (boosting) {
      this.paulo.turbo = Math.max(0, this.paulo.turbo - 48 * dt);
      if (Math.random() < 0.4) this.spawnParticles(this.paulo.x, this.paulo.y, '#00e5ff', 1, 60);
    } else {
      this.paulo.turbo = Math.min(100, this.paulo.turbo + 26 * dt);
    }
    this.paulo.superCharge = Math.min(100, this.paulo.superCharge + 14 * dt);

    const spd = this.paulo.speed * (boosting ? 1.48 : 1.0);
    if (len > 0) {
      this.paulo.vx = (mx / len) * spd;
      this.paulo.vy = (my / len) * spd;
      this.paulo.facing = Math.atan2(my, mx);
    } else {
      this.paulo.vx *= 0.8;
      this.paulo.vy *= 0.8;
    }
    this.moveEntity(this.paulo, dt);

    // 2. Neymar AI teammate (chases ball when on right or supports attack)
    this.updateNeymar(dt);

    // 3. Rival bots AI
    for (const bot of this.bots) this.updateBot(bot, dt);

    // 4. Ball physics & collisions
    this.ball.x += this.ball.vx * dt;
    this.ball.y += this.ball.vy * dt;
    const drag = Math.pow(0.985, dt * 60);
    this.ball.vx *= drag;
    this.ball.vy *= drag;
    if (Math.hypot(this.ball.vx, this.ball.vy) < 280) this.ball.superShot = false;

    this.ball.trail.push({ x: this.ball.x, y: this.ball.y, superShot: this.ball.superShot });
    if (this.ball.trail.length > 12) this.ball.trail.shift();

    // Player-ball collisions
    const allPlayers = [this.paulo, this.neymar, ...this.bots];
    for (const p of allPlayers) {
      const dx = this.ball.x - p.x;
      const dy = this.ball.y - p.y;
      const d = Math.hypot(dx, dy);
      const minD = p.r + this.ball.r;
      if (d < minD && d > 0.001) {
        const nx = dx / d, ny = dy / d;
        this.ball.x = p.x + nx * minD;
        this.ball.y = p.y + ny * minD;
        const kickBoost = p === this.paulo ? 160 : 120;
        this.ball.vx = p.vx * 1.15 + nx * kickBoost;
        this.ball.vy = p.vy * 1.15 + ny * kickBoost;
        if (p === this.paulo) this.paulo.superCharge = Math.min(100, this.paulo.superCharge + 8);
      }
    }

    // Field bounds & Goals
    const pad = 28;
    const goalTop = this.H * 0.34;
    const goalBot = this.H * 0.66;
    const inGoalY = this.ball.y > goalTop && this.ball.y < goalBot;

    if (this.ball.y - this.ball.r < pad) {
      this.ball.y = pad + this.ball.r;
      this.ball.vy = Math.abs(this.ball.vy) * 0.85;
    } else if (this.ball.y + this.ball.r > this.H - pad) {
      this.ball.y = this.H - pad - this.ball.r;
      this.ball.vy = -Math.abs(this.ball.vy) * 0.85;
    }

    if (this.ball.x - this.ball.r < pad) {
      if (inGoalY) {
        this.scoreRed++;
        this.triggerGoal('GOL DO TIME VERMELHO!', '#ff5252');
      } else {
        this.ball.x = pad + this.ball.r;
        this.ball.vx = Math.abs(this.ball.vx) * 0.85;
      }
    } else if (this.ball.x + this.ball.r > this.W - pad) {
      if (inGoalY) {
        this.scoreBlue++;
        this.onScore(this.scoreBlue * 100);
        this.triggerGoal('GOOOOOL DO PAULO & NEYMAR! ⚽🔥', '#ffd700');
      } else {
        this.ball.x = this.W - pad - this.ball.r;
        this.ball.vx = -Math.abs(this.ball.vx) * 0.85;
      }
    }

    this.updateParticles(dt);
  }

  triggerGoal(text, color) {
    this.goalBanner = text;
    this.goalColor = color;
    this.goalTimer = 2.1;
    arcadeAudio.playGoal();
    for (let i = 0; i < 65; i++) {
      this.spawnParticles(this.ball.x, this.ball.y, ['#ffd700', '#00e5ff', '#00e676', '#ff4081'][i % 4], 1, 360);
    }
  }

  updateNeymar(dt) {
    const n = this.neymar;
    n.kickCd = Math.max(0, n.kickCd - dt);
    // Support position or chase ball if closer than Paulo
    const distBallN = Math.hypot(this.ball.x - n.x, this.ball.y - n.y);
    const distBallP = Math.hypot(this.ball.x - this.paulo.x, this.ball.y - this.paulo.y);
    let tx = this.ball.x - 24;
    let ty = this.ball.y;
    if (distBallP < distBallN - 35) {
      // Make an attacking run
      tx = Math.min(this.W - 110, this.ball.x + 110);
      ty = this.paulo.y < this.H / 2 ? this.H * 0.68 : this.H * 0.32;
    }
    const dx = tx - n.x, dy = ty - n.y;
    const d = Math.hypot(dx, dy);
    if (d > 10) {
      n.vx = (dx / d) * n.speed;
      n.vy = (dy / d) * n.speed;
      n.facing = Math.atan2(dy, dx);
    } else {
      n.vx *= 0.8; n.vy *= 0.8;
    }
    this.moveEntity(n, dt);

    if (distBallN < n.r + this.ball.r + 12 && n.kickCd <= 0) {
      const gx = this.W - 25 - this.ball.x;
      const gy = this.H / 2 + (Math.random() - 0.5) * 90 - this.ball.y;
      const gd = Math.hypot(gx, gy) || 1;
      this.ball.vx = (gx / gd) * 520;
      this.ball.vy = (gy / gd) * 520;
      n.kickCd = 0.8;
      arcadeAudio.playKick();
    }
  }

  updateBot(bot, dt) {
    bot.kickCd = Math.max(0, bot.kickCd - dt);
    let tx, ty;
    if (bot.role === 'keeper') {
      tx = this.W - 68;
      ty = Math.max(this.H * 0.35, Math.min(this.H * 0.65, this.ball.y));
    } else {
      tx = this.ball.x + 18;
      ty = this.ball.y;
    }
    const dx = tx - bot.x, dy = ty - bot.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      bot.vx = (dx / d) * bot.speed;
      bot.vy = (dy / d) * bot.speed;
    } else {
      bot.vx *= 0.8; bot.vy *= 0.8;
    }
    this.moveEntity(bot, dt);

    const distBall = Math.hypot(this.ball.x - bot.x, this.ball.y - bot.y);
    if (distBall < bot.r + this.ball.r + 10 && bot.kickCd <= 0) {
      const gx = 25 - this.ball.x;
      const gy = this.H / 2 + (Math.random() - 0.5) * 110 - this.ball.y;
      const gd = Math.hypot(gx, gy) || 1;
      this.ball.vx = (gx / gd) * 440;
      this.ball.vy = (gy / gd) * 440;
      bot.kickCd = 0.9;
      arcadeAudio.playKick();
    }
  }

  moveEntity(e, dt) {
    e.x = Math.max(38, Math.min(this.W - 38, e.x + e.vx * dt));
    e.y = Math.max(38, Math.min(this.H - 38, e.y + e.vy * dt));
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  drawPlayer(p, isPaulo = false) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(p.x, p.y);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, p.r * 0.75, p.r * 0.9, p.r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Super ready aura for Paulo
    if (isPaulo && p.superCharge >= 100) {
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 7 + Math.sin(performance.now() * 0.015) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Jersey body
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Hair / Curly hair for Paulo!
    if (p.curly) {
      ctx.fillStyle = '#3e2723';
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * 7, -4 + Math.sin(ang) * 6, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5d4037';
      ctx.beginPath();
      ctx.arc(-2, -6, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.hair) {
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(0, -4, 9, Math.PI, 0);
      ctx.fill();
    }

    // Name tag
    ctx.font = 'bold 11px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.fillText(p.name, 1, -p.r - 7);
    ctx.fillStyle = isPaulo ? '#00e5ff' : (p === this.neymar ? '#ffd600' : '#ff8a80');
    ctx.fillText(p.name, 0, -p.r - 8);
    ctx.restore();
  }

  render() {
    const ctx = this.ctx, W = this.W, H = this.H;
    // Striped grass pitch
    const stripes = 10;
    const sw = W / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1b8a3a' : '#229e44';
      ctx.fillRect(i * sw, 0, sw + 1, H);
    }

    // Pitch lines
    const pad = 28;
    const goalTop = H * 0.34;
    const goalBot = H * 0.66;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
    ctx.beginPath();
    ctx.moveTo(W / 2, pad); ctx.lineTo(W / 2, H - pad);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, 65, 0, Math.PI * 2);
    ctx.stroke();

    // Penalty boxes
    ctx.strokeRect(pad, H * 0.24, 95, H * 0.52);
    ctx.strokeRect(W - pad - 95, H * 0.24, 95, H * 0.52);

    // Goals
    ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
    ctx.fillRect(4, goalTop, pad - 4, goalBot - goalTop);
    ctx.fillStyle = 'rgba(255, 82, 82, 0.25)';
    ctx.fillRect(W - pad, goalTop, pad - 4, goalBot - goalTop);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, goalTop, pad - 4, goalBot - goalTop);
    ctx.strokeRect(W - pad, goalTop, pad - 4, goalBot - goalTop);

    // Ball trail
    for (let i = 0; i < this.ball.trail.length; i++) {
      const tr = this.ball.trail[i];
      const alpha = (i / this.ball.trail.length) * 0.5;
      ctx.fillStyle = tr.superShot ? `rgba(255, 215, 0, ${alpha})` : `rgba(255,255,255,${alpha * 0.5})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, this.ball.r * (0.4 + (i / this.ball.trail.length) * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }

    // Players
    this.drawPlayer(this.neymar, false);
    for (const bot of this.bots) this.drawPlayer(bot, false);
    this.drawPlayer(this.paulo, true);

    // Ball
    ctx.save();
    ctx.translate(this.ball.x, this.ball.y);
    ctx.fillStyle = this.ball.superShot ? '#ffd700' : '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, this.ball.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Top Scoreboard
    ctx.fillStyle = 'rgba(10, 15, 25, 0.85)';
    ctx.fillRect(W / 2 - 175, 6, 350, 38);
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 175, 6, 350, 38);

    ctx.font = 'bold 16px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`PAULO & NEY  ${this.scoreBlue}`, W / 2 - 90, 31);
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`${Math.ceil(this.timeLeft)}s`, W / 2, 31);
    ctx.fillStyle = '#ff5252';
    ctx.fillText(`${this.scoreRed}  BOTS`, W / 2 + 95, 31);

    // Bottom Turbo & Super Shot bars
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(36, H - 24, 150, 12);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(36, H - 24, 150 * (this.paulo.turbo / 100), 12);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('TURBO [SHIFT]', 40, H - 14);

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(200, H - 24, 180, 12);
    ctx.fillStyle = this.paulo.superCharge >= 100 ? '#ffd700' : '#ff9800';
    ctx.fillRect(200, H - 24, 180 * (this.paulo.superCharge / 100), 12);
    ctx.fillStyle = '#000';
    ctx.fillText(this.paulo.superCharge >= 100 ? 'SUPER CHUTE PRONTO! [ESPAÇO]' : 'CARREGANDO CHUTE DE OURO', 204, H - 14);

    // Goal Banner
    if (this.goalTimer > 0) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(0, H / 2 - 42, W, 84);
      ctx.font = '900 32px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = this.goalColor;
      ctx.fillText(this.goalBanner, W / 2, H / 2 + 10);
    }

    // Game Over Overlay
    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      const win = this.scoreBlue > this.scoreRed;
      const draw = this.scoreBlue === this.scoreRed;
      ctx.font = '900 40px Outfit, sans-serif';
      ctx.fillStyle = win ? '#ffd700' : (draw ? '#00e5ff' : '#ff5252');
      ctx.fillText(win ? '🏆 VITÓRIA DO PAULO & NEYMAR!' : (draw ? '⚽ EMPATE EMOCIONANTE!' : 'FIM DE JOGO!'), W / 2, H / 2 - 25);
      ctx.font = 'bold 26px Outfit, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`PLACAR FINAL: ${this.scoreBlue} x ${this.scoreRed}`, W / 2, H / 2 + 20);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('Aperte [ESPAÇO] ou [R] para jogar outra partida!', W / 2, H / 2 + 65);
    }
  }
}
