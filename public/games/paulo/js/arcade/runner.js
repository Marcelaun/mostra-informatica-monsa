// js/arcade/runner.js - Paulo Parkour Runner (11 anos com Cabelos Cacheados!)
import { arcadeAudio } from './sound.js';

export class RunnerGame {
  constructor(canvas, ctx, onScore) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onScore = onScore;
    this.W = canvas.width;
    this.H = canvas.height;
    this.groundY = this.H - 84;
    this.keys = {};
    this.reset();
  }

  reset() {
    this.paulo = {
      x: 130, y: this.groundY, vy: 0,
      w: 34, h: 56,
      jumps: 0, maxJumps: 2,
      ducking: false,
      jetpack: 0,
      runPhase: 0
    };
    this.speed = 340;
    this.distance = 0;
    this.emeralds = 0;
    this.score = 0;
    this.obstacles = [];
    this.items = [];
    this.particles = [];
    this.clouds = Array.from({ length: 6 }, (_, i) => ({ x: i * 160 + 40, y: 45 + (i % 3) * 38, w: 64 + (i % 2) * 30 }));
    this.obsTimer = 1.0;
    this.itemTimer = 0.7;
    this.gameOver = false;
  }

  onKeyDown(code) {
    this.keys[code] = true;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      if (this.gameOver) { this.reset(); return; }
      if (this.paulo.jumps < this.paulo.maxJumps) {
        this.paulo.vy = this.paulo.jumps === 0 ? -570 : -510;
        this.paulo.jumps++;
        if (this.paulo.jumps === 1) arcadeAudio.playJump();
        else {
          arcadeAudio.playDoubleJump();
          this.spawnParticles(this.paulo.x, this.paulo.y, '#00e5ff', 10);
        }
      }
    }
    if (code === 'KeyR' && this.gameOver) this.reset();
  }

  onKeyUp(code) { this.keys[code] = false; }

  spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200,
        life: 0.35 + Math.random() * 0.3, maxLife: 0.65,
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

    this.speed = Math.min(680, 340 + this.distance * 0.08);
    this.distance += this.speed * dt * 0.05;
    this.score = Math.floor(this.distance) + this.emeralds * 40;
    this.onScore(this.score);

    // Clouds
    for (const c of this.clouds) {
      c.x -= this.speed * 0.14 * dt;
      if (c.x + c.w < -20) c.x = this.W + 40;
    }

    // Paulo physics
    const p = this.paulo;
    p.ducking = !!(this.keys['ArrowDown'] || this.keys['KeyS']);
    p.h = p.ducking && p.y >= this.groundY - 2 ? 32 : 56;
    p.runPhase += dt * (this.speed * 0.04);

    if (p.jetpack > 0) {
      p.jetpack -= dt;
      p.y += (this.groundY - 170 - p.y) * Math.min(1, dt * 8);
      p.vy = 0;
      p.jumps = 0;
      if (Math.random() < 0.6) this.spawnParticles(p.x - 16, p.y - 10, '#ff9100', 1);
    } else {
      const grav = p.ducking ? 2400 : 1450;
      p.vy += grav * dt;
      p.y += p.vy * dt;
      if (p.y >= this.groundY) {
        p.y = this.groundY;
        p.vy = 0;
        p.jumps = 0;
      }
    }

    // Obstacles (TNT Crate, Creeper, Flying Laser Drone)
    this.obsTimer -= dt;
    if (this.obsTimer <= 0) {
      const roll = Math.random();
      if (roll < 0.42) {
        this.obstacles.push({ type: 'tnt', x: this.W + 40, y: this.groundY, w: 42, h: 42 });
      } else if (roll < 0.72) {
        this.obstacles.push({ type: 'creeper', x: this.W + 40, y: this.groundY, w: 34, h: 58 });
      } else {
        this.obstacles.push({ type: 'drone', x: this.W + 40, y: this.groundY - 46, w: 46, h: 24 });
      }
      this.obsTimer = Math.max(0.62, 1.45 - this.distance * 0.0005) + Math.random() * 0.35;
    }

    // Emeralds & Jetpacks
    this.itemTimer -= dt;
    if (this.itemTimer <= 0) {
      const isJet = Math.random() < 0.14;
      this.items.push({
        type: isJet ? 'jetpack' : 'emerald',
        x: this.W + 40,
        y: this.groundY - (isJet ? 115 : 40 + Math.random() * 110),
        r: 14
      });
      this.itemTimer = 0.65 + Math.random() * 0.45;
    }

    // Update obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const o = this.obstacles[i];
      o.x -= this.speed * dt;
      if (o.x < -80) { this.obstacles.splice(i, 1); continue; }

      const px1 = p.x - p.w * 0.38, px2 = p.x + p.w * 0.38;
      const py1 = p.y - p.h + 4, py2 = p.y;
      const ox1 = o.x - o.w * 0.42, ox2 = o.x + o.w * 0.42;
      const oy1 = o.y - o.h + 4, oy2 = o.y;

      if (px1 < ox2 && px2 > ox1 && py1 < oy2 && py2 > oy1) {
        if (p.jetpack > 0) {
          arcadeAudio.playExplosion();
          this.spawnParticles(o.x, o.y - o.h / 2, '#ff5252', 18);
          this.obstacles.splice(i, 1);
        } else {
          arcadeAudio.playExplosion();
          arcadeAudio.playGameOver();
          this.spawnParticles(p.x, p.y - 25, '#ff5252', 28);
          this.gameOver = true;
        }
      }
    }

    // Update items
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.x -= this.speed * dt;
      if (it.x < -40) { this.items.splice(i, 1); continue; }
      if (Math.hypot(it.x - p.x, it.y - (p.y - p.h / 2)) < 34) {
        if (it.type === 'emerald') {
          this.emeralds++;
          arcadeAudio.playCoin();
          this.spawnParticles(it.x, it.y, '#00e676', 10);
        } else {
          p.jetpack = 4.5;
          arcadeAudio.playPowerup();
          this.spawnParticles(it.x, it.y, '#ffd700', 18);
        }
        this.items.splice(i, 1);
      }
    }
  }

  drawPaulo() {
    const ctx = this.ctx, p = this.paulo;
    ctx.save();
    ctx.translate(p.x, p.y);
    const legSwing = p.y >= this.groundY - 2 ? Math.sin(p.runPhase) * 10 : 6;

    // Sneakers & Jeans
    ctx.fillStyle = '#3949ab';
    ctx.fillRect(-10, -20, 8, 16 + legSwing * 0.25);
    ctx.fillRect(2, -20, 8, 16 - legSwing * 0.25);
    ctx.fillStyle = '#e53935';
    ctx.fillRect(-11, -5, 11, 5);
    ctx.fillRect(2, -5, 11, 5);

    // Cyan Hoodie
    const bodyH = p.ducking && p.y >= this.groundY - 2 ? 15 : 22;
    ctx.fillStyle = '#00bcd4';
    ctx.fillRect(-12, -18 - bodyH, 24, bodyH);
    ctx.fillStyle = '#ff9800';
    ctx.fillRect(-3, -16 - bodyH, 2, 8);
    ctx.fillRect(3, -16 - bodyH, 2, 8);

    // Head
    const headY = -18 - bodyH - 18;
    ctx.fillStyle = '#f1c27d';
    ctx.fillRect(-11, headY, 22, 19);
    // Eyes & big happy smile
    ctx.fillStyle = '#111';
    ctx.fillRect(2, headY + 7, 3, 3);
    ctx.fillRect(7, headY + 7, 3, 3);
    ctx.fillStyle = '#c62828';
    ctx.fillRect(3, headY + 13, 6, 2);

    // Voluminous Dark Brown Curly Hair (Paulo's signature curls!)
    ctx.fillStyle = '#3e2723';
    const curls = [[-10, 0], [-5, -4], [1, -5], [7, -4], [11, 0], [-12, 6], [-8, -1], [0, -2], [8, -1]];
    for (const [cx, cy] of curls) {
      ctx.beginPath();
      ctx.arc(cx, headY + cy, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(-2, headY - 3, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(6, headY - 2, 3.5, 0, Math.PI * 2); ctx.fill();

    // Jetpack
    if (p.jetpack > 0) {
      ctx.fillStyle = '#ffd700';
      ctx.fillRect(-20, -34, 9, 20);
    }
    ctx.restore();
  }

  render() {
    const ctx = this.ctx, W = this.W, H = this.H;
    // Dynamic Day/Sunset/Night sky
    const cycle = (Math.sin(this.distance * 0.008) + 1) / 2;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    if (cycle > 0.35) {
      grad.addColorStop(0, '#1e88e5');
      grad.addColorStop(1, '#81d4fa');
    } else {
      grad.addColorStop(0, '#1a1040');
      grad.addColorStop(1, '#ff6d00');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Clouds
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    for (const c of this.clouds) {
      ctx.beginPath();
      ctx.roundRect(c.x, c.y, c.w, 22, 11);
      ctx.fill();
    }

    // Minecraft Grass & Dirt Ground
    ctx.fillStyle = '#43a047';
    ctx.fillRect(0, this.groundY, W, 16);
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(0, this.groundY + 16, W, H - this.groundY - 16);
    // Blocky scrolling dirt pattern
    const offset = (this.distance * 20) % 48;
    ctx.fillStyle = '#5d4037';
    for (let x = -offset; x < W; x += 48) {
      ctx.fillRect(x, this.groundY + 26, 20, 16);
      ctx.fillRect(x + 24, this.groundY + 50, 20, 16);
    }

    // Items
    for (const it of this.items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      if (it.type === 'emerald') {
        ctx.fillStyle = '#00e676';
        ctx.beginPath();
        ctx.moveTo(0, -14); ctx.lineTo(11, 0); ctx.lineTo(0, 14); ctx.lineTo(-11, 0);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      } else {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000'; ctx.font = 'bold 16px Outfit, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🚀', 0, 6);
      }
      ctx.restore();
    }

    // Obstacles
    for (const o of this.obstacles) {
      ctx.save();
      ctx.translate(o.x, o.y);
      if (o.type === 'tnt') {
        ctx.fillStyle = '#d32f2f';
        ctx.fillRect(-21, -42, 42, 42);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-21, -28, 42, 14);
        ctx.fillStyle = '#000';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TNT', 0, -17);
      } else if (o.type === 'creeper') {
        ctx.fillStyle = '#2e7d32';
        ctx.fillRect(-16, -56, 32, 56);
        ctx.fillStyle = '#111';
        ctx.fillRect(-10, -48, 6, 6);
        ctx.fillRect(4, -48, 6, 6);
        ctx.fillRect(-4, -40, 8, 8);
      } else {
        // Flying Drone
        ctx.fillStyle = '#ff1744';
        ctx.fillRect(-23, -24, 46, 20);
        ctx.fillStyle = '#00e5ff';
        ctx.fillRect(-14, -18, 28, 8);
      }
      ctx.restore();
    }

    this.drawPaulo();

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // HUD
    ctx.fillStyle = 'rgba(10, 15, 25, 0.78)';
    ctx.fillRect(14, 14, 240, 74);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 240, 74);
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px Outfit, sans-serif';
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`PONTOS: ${this.score}`, 26, 40);
    ctx.fillStyle = '#00e676';
    ctx.fillText(`💎 ESMERALDAS: ${this.emeralds}`, 26, 68);
    if (this.paulo.jetpack > 0) {
      ctx.fillStyle = '#ff9100';
      ctx.font = 'bold 18px Outfit, sans-serif';
      ctx.fillText(`🚀 JETPACK ATIVO: ${Math.ceil(this.paulo.jetpack)}s!`, 270, 42);
    }

    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.font = '900 42px Outfit, sans-serif';
      ctx.fillStyle = '#ff5252';
      ctx.fillText('💥 BOOM! TENTE DE NOVO!', W / 2, H / 2 - 26);
      ctx.font = 'bold 24px Outfit, sans-serif';
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`PONTOS: ${this.score}  •  ESMERALDAS: ${this.emeralds} 💎`, W / 2, H / 2 + 18);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('Aperte [ESPAÇO] ou [R] para correr novamente!', W / 2, H / 2 + 62);
    }
  }
}
