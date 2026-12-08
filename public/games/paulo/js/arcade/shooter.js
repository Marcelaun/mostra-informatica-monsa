// js/arcade/shooter.js - Invasão Galáctica (Space Shooter com Boss & Poderes)
import { arcadeAudio } from './sound.js';

export class ShooterGame {
  constructor(canvas, ctx, onScore) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onScore = onScore;
    this.W = canvas.width;
    this.H = canvas.height;
    this.keys = {};
    this.stars = Array.from({ length: 70 }, () => ({
      x: Math.random() * this.W,
      y: Math.random() * this.H,
      s: 1 + Math.random() * 2.5,
      sp: 40 + Math.random() * 110
    }));
    this.reset();
  }

  reset() {
    this.ship = { x: this.W / 2, y: this.H - 72, r: 20, hp: 5, maxHp: 5, shield: 0, tripleTimer: 0, invuln: 0 };
    this.bullets = [];
    this.enemyBullets = [];
    this.enemies = [];
    this.powerups = [];
    this.particles = [];
    this.boss = null;
    this.wave = 1;
    this.killsInWave = 0;
    this.score = 0;
    this.shootCd = 0;
    this.spawnTimer = 0.6;
    this.gameOver = false;
    this.shake = 0;
  }

  onKeyDown(code) {
    this.keys[code] = true;
    if ((code === 'Space' || code === 'KeyR') && this.gameOver) this.reset();
  }

  onKeyUp(code) { this.keys[code] = false; }

  spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 40 + Math.random() * 220;
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: 0.3 + Math.random() * 0.35, maxLife: 0.65,
        color, size: 3 + Math.random() * 4
      });
    }
  }

  firePlayer() {
    arcadeAudio.playLaser();
    if (this.ship.tripleTimer > 0) {
      this.bullets.push({ x: this.ship.x, y: this.ship.y - 24, vx: 0, vy: -640, color: '#00e5ff' });
      this.bullets.push({ x: this.ship.x - 14, y: this.ship.y - 14, vx: -130, vy: -610, color: '#ffd700' });
      this.bullets.push({ x: this.ship.x + 14, y: this.ship.y - 14, vx: 130, vy: -610, color: '#ffd700' });
    } else {
      this.bullets.push({ x: this.ship.x, y: this.ship.y - 24, vx: 0, vy: -640, color: '#00e5ff' });
    }
  }

  damageShip() {
    if (this.ship.invuln > 0) return;
    if (this.ship.shield > 0) {
      this.ship.shield = 0;
      this.ship.invuln = 1.0;
      this.shake = 8;
      arcadeAudio.playExplosion();
      this.spawnParticles(this.ship.x, this.ship.y, '#00e5ff', 22);
      return;
    }
    this.ship.hp--;
    this.ship.invuln = 1.2;
    this.shake = 12;
    arcadeAudio.playExplosion();
    this.spawnParticles(this.ship.x, this.ship.y, '#ff5252', 24);
    if (this.ship.hp <= 0) {
      this.gameOver = true;
      arcadeAudio.playGameOver();
    }
  }

  update(dt) {
    // Stars always scroll
    for (const s of this.stars) {
      s.y += s.sp * dt;
      if (s.y > this.H) { s.y = 0; s.x = Math.random() * this.W; }
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 25);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    if (this.gameOver) return;

    // Movement
    let mx = 0, my = 0;
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) mx -= 1;
    if (this.keys['ArrowRight'] || this.keys['KeyD']) mx += 1;
    if (this.keys['ArrowUp'] || this.keys['KeyW']) my -= 1;
    if (this.keys['ArrowDown'] || this.keys['KeyS']) my += 1;
    const len = Math.hypot(mx, my) || 1;
    if (mx || my) {
      this.ship.x = Math.max(28, Math.min(this.W - 28, this.ship.x + (mx / len) * 390 * dt));
      this.ship.y = Math.max(120, Math.min(this.H - 34, this.ship.y + (my / len) * 340 * dt));
    }
    if (this.ship.invuln > 0) this.ship.invuln -= dt;
    if (this.ship.tripleTimer > 0) this.ship.tripleTimer -= dt;

    // Auto-fire or Space
    this.shootCd -= dt;
    if (this.shootCd <= 0 && (this.keys['Space'] || true)) {
      this.firePlayer();
      this.shootCd = this.ship.tripleTimer > 0 ? 0.14 : 0.18;
    }

    // Spawn enemies or Boss
    if (!this.boss) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        const fast = Math.random() < 0.3;
        this.enemies.push({
          x: 40 + Math.random() * (this.W - 80),
          y: -30,
          vx: (Math.random() - 0.5) * 110,
          vy: (fast ? 175 : 105) + this.wave * 15,
          r: fast ? 16 : 21,
          hp: fast ? 1 : 2 + Math.floor(this.wave / 2),
          shootCd: 1.0 + Math.random() * 1.5,
          color: fast ? '#ff9100' : '#ff1744'
        });
        this.spawnTimer = Math.max(0.28, 0.85 - this.wave * 0.08);
      }

      if (this.killsInWave >= 12 + this.wave * 4) {
        this.boss = {
          x: this.W / 2, y: -70, targetY: 95,
          vx: 140 + this.wave * 20,
          hp: 24 + this.wave * 14,
          maxHp: 24 + this.wave * 14,
          r: 46, shootCd: 1.0
        };
      }
    } else {
      const b = this.boss;
      if (b.y < b.targetY) b.y += 90 * dt;
      else {
        b.x += b.vx * dt;
        if (b.x < 70 || b.x > this.W - 70) b.vx *= -1;
        b.shootCd -= dt;
        if (b.shootCd <= 0) {
          for (let a = -2; a <= 2; a++) {
            this.enemyBullets.push({ x: b.x + a * 18, y: b.y + 34, vx: a * 65, vy: 280 });
          }
          b.shootCd = Math.max(0.65, 1.3 - this.wave * 0.08);
        }
      }
    }

    // Player bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bl = this.bullets[i];
      bl.x += bl.vx * dt; bl.y += bl.vy * dt;
      if (bl.y < -20) { this.bullets.splice(i, 1); continue; }

      let hit = false;
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const e = this.enemies[j];
        if (Math.hypot(bl.x - e.x, bl.y - e.y) < e.r + 7) {
          e.hp--;
          hit = true;
          this.spawnParticles(bl.x, bl.y, '#ffd700', 5);
          if (e.hp <= 0) {
            arcadeAudio.playExplosion();
            this.spawnParticles(e.x, e.y, e.color, 18);
            this.score += 100;
            this.killsInWave++;
            this.onScore(this.score);
            if (Math.random() < 0.22) {
              this.powerups.push({ x: e.x, y: e.y, type: Math.random() < 0.55 ? 'triple' : 'shield' });
            }
            this.enemies.splice(j, 1);
          }
          break;
        }
      }

      if (!hit && this.boss && Math.hypot(bl.x - this.boss.x, bl.y - this.boss.y) < this.boss.r + 8) {
        this.boss.hp--;
        hit = true;
        this.spawnParticles(bl.x, bl.y, '#ffd700', 6);
        if (this.boss.hp <= 0) {
          arcadeAudio.playGoal();
          this.spawnParticles(this.boss.x, this.boss.y, '#ffea00', 48);
          this.score += 1000 * this.wave;
          this.onScore(this.score);
          this.wave++;
          this.killsInWave = 0;
          this.ship.hp = Math.min(this.ship.maxHp, this.ship.hp + 1);
          this.boss = null;
          this.shake = 16;
        }
      }
      if (hit) this.bullets.splice(i, 1);
    }

    // Enemies update
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.x < 24 || e.x > this.W - 24) e.vx *= -1;
      e.shootCd -= dt;
      if (e.shootCd <= 0) {
        this.enemyBullets.push({ x: e.x, y: e.y + e.r, vx: 0, vy: 270 });
        e.shootCd = 1.6 + Math.random();
      }
      if (Math.hypot(e.x - this.ship.x, e.y - this.ship.y) < e.r + this.ship.r - 4) {
        this.enemies.splice(i, 1);
        this.damageShip();
        continue;
      }
      if (e.y > this.H + 40) this.enemies.splice(i, 1);
    }

    // Enemy bullets
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.x += eb.vx * dt; eb.y += eb.vy * dt;
      if (Math.hypot(eb.x - this.ship.x, eb.y - this.ship.y) < this.ship.r + 4) {
        this.enemyBullets.splice(i, 1);
        this.damageShip();
        continue;
      }
      if (eb.y > this.H + 20) this.enemyBullets.splice(i, 1);
    }

    // Powerups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pk = this.powerups[i];
      pk.y += 140 * dt;
      if (Math.hypot(pk.x - this.ship.x, pk.y - this.ship.y) < 32) {
        arcadeAudio.playPowerup();
        if (pk.type === 'triple') this.ship.tripleTimer = 9.0;
        else this.ship.shield = 1;
        this.powerups.splice(i, 1);
        continue;
      }
      if (pk.y > this.H + 30) this.powerups.splice(i, 1);
    }
  }

  render() {
    const ctx = this.ctx, W = this.W, H = this.H;
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    // Deep space
    ctx.fillStyle = '#060918';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    for (const s of this.stars) {
      ctx.globalAlpha = 0.4 + s.s * 0.2;
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1;

    // Powerups
    for (const pk of this.powerups) {
      ctx.fillStyle = pk.type === 'triple' ? '#ffd700' : '#00e5ff';
      ctx.beginPath(); ctx.arc(pk.x, pk.y, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#000';
      ctx.font = 'bold 14px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pk.type === 'triple' ? '⚡' : '🛡️', pk.x, pk.y + 5);
    }

    // Bullets
    for (const bl of this.bullets) {
      ctx.fillStyle = bl.color;
      ctx.fillRect(bl.x - 3, bl.y - 10, 6, 18);
    }
    ctx.fillStyle = '#ff5252';
    for (const eb of this.enemyBullets) {
      ctx.beginPath(); ctx.arc(eb.x, eb.y, 5, 0, Math.PI * 2); ctx.fill();
    }

    // Enemies
    for (const e of this.enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.moveTo(0, e.r);
      ctx.lineTo(-e.r, -e.r * 0.7);
      ctx.lineTo(0, -e.r * 0.3);
      ctx.lineTo(e.r, -e.r * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffea00';
      ctx.fillRect(-5, -4, 10, 5);
      ctx.restore();
    }

    // Boss UFO
    if (this.boss) {
      const b = this.boss;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = '#aa00ff';
      ctx.beginPath(); ctx.ellipse(0, 0, b.r + 14, b.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath(); ctx.arc(0, -10, 22, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#ff1744';
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.arc(i * 18, 4, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // Boss HP bar
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(W / 2 - 160, 14, 320, 16);
      ctx.fillStyle = '#ff1744';
      ctx.fillRect(W / 2 - 160, 14, 320 * (b.hp / b.maxHp), 16);
      ctx.strokeStyle = '#fff'; ctx.strokeRect(W / 2 - 160, 14, 320, 16);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Outfit, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`🛸 CHEFÃO ALIENÍGENA - ONDA ${this.wave}`, W / 2, 26);
    }

    // Player Ship
    if (!(this.ship.invuln > 0 && Math.floor(this.ship.invuln * 16) % 2 === 0)) {
      ctx.save();
      ctx.translate(this.ship.x, this.ship.y);
      // Thruster flame
      ctx.fillStyle = '#ff9100';
      ctx.beginPath();
      ctx.moveTo(-7, 16); ctx.lineTo(7, 16); ctx.lineTo(0, 28 + Math.random() * 10);
      ctx.closePath(); ctx.fill();
      // Wings & Hull
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.moveTo(0, -24); ctx.lineTo(-22, 18); ctx.lineTo(0, 10); ctx.lineTo(22, 18);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.fill();
      if (this.ship.shield > 0) {
        ctx.strokeStyle = '#00e5ff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // HUD
    ctx.textAlign = 'left';
    ctx.font = 'bold 16px Outfit, sans-serif';
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`PONTOS: ${this.score}`, 16, 30);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`ONDA: ${this.wave}`, 16, 54);
    ctx.fillStyle = '#ff5252';
    ctx.fillText('❤️'.repeat(Math.max(0, this.ship.hp)), 16, 80);
    if (this.ship.tripleTimer > 0) {
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`⚡ TIRO TRIPLO: ${Math.ceil(this.ship.tripleTimer)}s`, 16, 106);
    }

    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.8)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.font = '900 42px Outfit, sans-serif';
      ctx.fillStyle = '#ff5252';
      ctx.fillText('👾 NAVE DESTRUÍDA!', W / 2, H / 2 - 28);
      ctx.font = 'bold 24px Outfit, sans-serif';
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`PONTUAÇÃO: ${this.score}  •  ONDA ${this.wave}`, W / 2, H / 2 + 18);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('Aperte [ESPAÇO] ou [R] para defender a galáxia de novo!', W / 2, H / 2 + 62);
    }
  }
}
