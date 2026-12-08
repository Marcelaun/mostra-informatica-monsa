// js/arcade/snake.js - Cobra Neon Turbo (Classic Arcade Snake with Turbo & Golden Apples)
import { arcadeAudio } from './sound.js';

export class SnakeGame {
  constructor(canvas, ctx, onScore) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onScore = onScore;
    this.W = canvas.width;
    this.H = canvas.height;
    this.cell = 24;
    this.cols = Math.floor(this.W / this.cell);
    this.rows = Math.floor(this.H / this.cell);
    this.keys = {};
    this.reset();
  }

  reset() {
    const cx = Math.floor(this.cols / 2);
    const cy = Math.floor(this.rows / 2);
    this.snake = [
      { x: cx, y: cy },
      { x: cx - 1, y: cy },
      { x: cx - 2, y: cy },
      { x: cx - 3, y: cy }
    ];
    this.dir = { x: 1, y: 0 };
    this.nextDir = { x: 1, y: 0 };
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.stepTimer = 0;
    this.particles = [];
    this.gameOver = false;
    this.food = this.spawnFood();
    this.goldFood = null;
    this.goldTimer = 6;
  }

  spawnFood() {
    for (let tries = 0; tries < 100; tries++) {
      const fx = Math.floor(Math.random() * this.cols);
      const fy = 2 + Math.floor(Math.random() * (this.rows - 2));
      if (!this.snake.some(s => s.x === fx && s.y === fy)) return { x: fx, y: fy };
    }
    return { x: 5, y: 5 };
  }

  onKeyDown(code) {
    this.keys[code] = true;
    if ((code === 'Space' || code === 'KeyR') && this.gameOver) { this.reset(); return; }
    if ((code === 'ArrowUp' || code === 'KeyW') && this.dir.y !== 1) this.nextDir = { x: 0, y: -1 };
    if ((code === 'ArrowDown' || code === 'KeyS') && this.dir.y !== -1) this.nextDir = { x: 0, y: 1 };
    if ((code === 'ArrowLeft' || code === 'KeyA') && this.dir.x !== 1) this.nextDir = { x: -1, y: 0 };
    if ((code === 'ArrowRight' || code === 'KeyD') && this.dir.x !== -1) this.nextDir = { x: 1, y: 0 };
  }

  onKeyUp(code) { this.keys[code] = false; }

  spawnParticles(gx, gy, color, count = 14) {
    const px = gx * this.cell + this.cell / 2;
    const py = gy * this.cell + this.cell / 2;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 180;
      this.particles.push({
        x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.35 + Math.random() * 0.25, maxLife: 0.6,
        color, size: 4 + Math.random() * 4
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    if (this.gameOver) return;

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 1;
    }

    this.goldTimer -= dt;
    if (this.goldTimer <= 0) {
      if (this.goldFood) {
        this.goldFood = null;
        this.goldTimer = 8;
      } else {
        this.goldFood = this.spawnFood();
        this.goldTimer = 6.5;
      }
    }

    const turbo = !!this.keys['Space'];
    const baseInterval = Math.max(0.055, 0.115 - this.snake.length * 0.0012);
    const interval = turbo ? baseInterval * 0.55 : baseInterval;

    this.stepTimer += dt;
    if (this.stepTimer >= interval) {
      this.stepTimer -= interval;
      this.dir = { ...this.nextDir };

      // Wrap around walls for super fun arcade flow!
      let nx = (this.snake[0].x + this.dir.x + this.cols) % this.cols;
      let ny = this.snake[0].y + this.dir.y;
      if (ny < 2) ny = this.rows - 1;
      if (ny >= this.rows) ny = 2;

      // Self-collision check
      if (this.snake.some(s => s.x === nx && s.y === ny)) {
        this.gameOver = true;
        arcadeAudio.playGameOver();
        this.spawnParticles(nx, ny, '#ff5252', 30);
        return;
      }

      this.snake.unshift({ x: nx, y: ny });

      if (nx === this.food.x && ny === this.food.y) {
        this.score += 10 * this.combo;
        this.combo = Math.min(8, this.combo + 1);
        this.comboTimer = 4.0;
        this.onScore(this.score);
        arcadeAudio.playCoin();
        this.spawnParticles(nx, ny, '#00e676', 14);
        this.food = this.spawnFood();
      } else if (this.goldFood && nx === this.goldFood.x && ny === this.goldFood.y) {
        this.score += 60 * this.combo;
        this.combo = Math.min(8, this.combo + 2);
        this.comboTimer = 5.0;
        this.onScore(this.score);
        arcadeAudio.playPowerup();
        this.spawnParticles(nx, ny, '#ffd700', 26);
        this.goldFood = null;
        this.goldTimer = 9;
      } else {
        this.snake.pop();
      }
    }
  }

  render() {
    const ctx = this.ctx, W = this.W, H = this.H, c = this.cell;

    // Dark neon grid
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += c) { ctx.beginPath(); ctx.moveTo(x, c * 2); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = c * 2; y <= H; y += c) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    // Top HUD bar
    ctx.fillStyle = '#0e1628';
    ctx.fillRect(0, 0, W, c * 2);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, c * 2); ctx.lineTo(W, c * 2); ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = 'bold 18px Outfit, sans-serif';
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`🐍 PONTOS: ${this.score}`, 18, 30);
    ctx.fillStyle = '#00e676';
    ctx.fillText(`TAMANHO: ${this.snake.length}`, 220, 30);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`COMBO: x${this.combo}`, 400, 30);
    ctx.fillStyle = this.keys['Space'] ? '#ff9100' : '#90a4ae';
    ctx.fillText(this.keys['Space'] ? '🔥 TURBO LIGADO!' : 'SEGURE [ESPAÇO] = TURBO', 560, 30);

    // Regular Apple
    const pulse = 1 + Math.sin(performance.now() * 0.01) * 0.14;
    ctx.save();
    ctx.translate(this.food.x * c + c / 2, this.food.y * c + c / 2);
    ctx.scale(pulse, pulse);
    ctx.shadowColor = '#ff1744'; ctx.shadowBlur = 14;
    ctx.fillStyle = '#ff1744';
    ctx.beginPath(); ctx.arc(0, 0, c * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#00e676';
    ctx.fillRect(-2, -c * 0.48, 4, 6);
    ctx.restore();

    // Golden Apple
    if (this.goldFood) {
      ctx.save();
      ctx.translate(this.goldFood.x * c + c / 2, this.goldFood.y * c + c / 2);
      ctx.scale(pulse * 1.15, pulse * 1.15);
      ctx.shadowColor = '#ffd700'; ctx.shadowBlur = 20;
      ctx.fillStyle = '#ffd700';
      ctx.beginPath(); ctx.arc(0, 0, c * 0.46, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Neon Rainbow/Cyan Snake
    for (let i = this.snake.length - 1; i >= 0; i--) {
      const s = this.snake[i];
      const hue = (180 + i * 7) % 360;
      ctx.fillStyle = i === 0 ? '#00e5ff' : `hsl(${hue}, 95%, 55%)`;
      if (i === 0) { ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 14; }
      ctx.beginPath();
      ctx.roundRect(s.x * c + 2, s.y * c + 2, c - 4, c - 4, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Eyes on head
      if (i === 0) {
        ctx.fillStyle = '#000';
        ctx.fillRect(s.x * c + 6, s.y * c + 6, 4, 4);
        ctx.fillRect(s.x * c + c - 10, s.y * c + 6, 4, 4);
      }
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.font = '900 42px Outfit, sans-serif';
      ctx.fillStyle = '#ff5252';
      ctx.fillText('🐍 FIM DE JOGO!', W / 2, H / 2 - 26);
      ctx.font = 'bold 24px Outfit, sans-serif';
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`PONTUAÇÃO: ${this.score}  •  TAMANHO: ${this.snake.length}`, W / 2, H / 2 + 18);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('Aperte [ESPAÇO] ou [R] para jogar novamente!', W / 2, H / 2 + 62);
    }
  }
}
