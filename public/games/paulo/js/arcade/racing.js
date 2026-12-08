// js/arcade/racing.js - Mega Corrida Turbo Neon (4-Lane Arcade Racing)
import { arcadeAudio } from './sound.js';

export class RacingGame {
  constructor(canvas, ctx, onScore) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.onScore = onScore;
    this.W = canvas.width;
    this.H = canvas.height;
    this.keys = {};
    this.roadW = 420;
    this.roadX = (this.W - this.roadW) / 2;
    this.laneW = this.roadW / 4;
    this.reset();
  }

  reset() {
    this.car = {
      x: this.roadX + this.laneW * 1.5,
      y: this.H - 110,
      w: 44, h: 78,
      tilt: 0,
      nitro: 100,
      nitroActive: 0,
      shield: 0
    };
    this.speed = 360;
    this.distance = 0;
    this.coins = 0;
    this.score = 0;
    this.scroll = 0;
    this.enemies = [];
    this.pickups = [];
    this.particles = [];
    this.spawnTimer = 0.6;
    this.pickupTimer = 1.0;
    this.gameOver = false;
    this.shake = 0;
  }

  onKeyDown(code) {
    this.keys[code] = true;
    if (code === 'Space') {
      if (this.gameOver) this.reset();
      else if (this.car.nitro >= 30 && this.car.nitroActive <= 0) {
        this.car.nitroActive = 2.6;
        this.car.nitro = Math.max(0, this.car.nitro - 40);
        arcadeAudio.playNitro();
      }
    }
    if (code === 'KeyR' && this.gameOver) this.reset();
  }

  onKeyUp(code) { this.keys[code] = false; }

  spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 240,
        vy: (Math.random() - 0.5) * 240,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        color,
        size: 4 + Math.random() * 4
      });
    }
  }

  update(dt) {
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 25);
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    if (this.gameOver) return;

    // Speed progression
    const baseSpeed = Math.min(760, 360 + this.distance * 0.04);
    if (this.car.nitroActive > 0) {
      this.car.nitroActive -= dt;
      this.speed = baseSpeed * 1.6;
      this.spawnParticles(this.car.x + (Math.random() - 0.5) * 16, this.car.y + 40, '#00e5ff', 2);
    } else {
      this.speed = baseSpeed;
      this.car.nitro = Math.min(100, this.car.nitro + 9 * dt);
    }

    this.scroll = (this.scroll + this.speed * dt) % 60;
    this.distance += this.speed * dt * 0.1;
    this.score = Math.floor(this.distance) + this.coins * 50;
    this.onScore(this.score);

    // Steering
    let dir = 0;
    if (this.keys['ArrowLeft'] || this.keys['KeyA']) dir -= 1;
    if (this.keys['ArrowRight'] || this.keys['KeyD']) dir += 1;
    this.car.x += dir * 370 * dt;
    this.car.tilt += (dir * 0.14 - this.car.tilt) * Math.min(1, dt * 12);
    const minX = this.roadX + this.car.w / 2 + 8;
    const maxX = this.roadX + this.roadW - this.car.w / 2 - 8;
    this.car.x = Math.max(minX, Math.min(maxX, this.car.x));

    // Vertical micro-adjust
    if (this.keys['ArrowUp'] || this.keys['KeyW']) this.car.y = Math.max(this.H * 0.55, this.car.y - 200 * dt);
    if (this.keys['ArrowDown'] || this.keys['KeyS']) this.car.y = Math.min(this.H - 70, this.car.y + 200 * dt);

    // Spawn traffic cars
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      const lane = Math.floor(Math.random() * 4);
      const colors = ['#ff1744', '#ff9100', '#aa00ff', '#00e676', '#ffea00'];
      const isTruck = Math.random() < 0.25;
      this.enemies.push({
        x: this.roadX + lane * this.laneW + this.laneW / 2,
        y: -90,
        w: isTruck ? 50 : 42,
        h: isTruck ? 105 : 74,
        speed: 120 + Math.random() * 140,
        color: colors[Math.floor(Math.random() * colors.length)],
        isTruck
      });
      this.spawnTimer = Math.max(0.32, 0.92 - this.distance * 0.00018);
    }

    // Spawn coins & nitro
    this.pickupTimer -= dt;
    if (this.pickupTimer <= 0) {
      const lane = Math.floor(Math.random() * 4);
      const type = Math.random() < 0.25 ? 'nitro' : 'coin';
      this.pickups.push({
        x: this.roadX + lane * this.laneW + this.laneW / 2,
        y: -30,
        type, r: 15
      });
      this.pickupTimer = 0.75;
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.y += (this.speed - e.speed) * dt;
      if (e.y > this.H + 120) { this.enemies.splice(i, 1); continue; }

      // Collision check
      if (Math.abs(e.x - this.car.x) < (e.w + this.car.w) * 0.42 &&
          Math.abs(e.y - this.car.y) < (e.h + this.car.h) * 0.42) {
        if (this.car.nitroActive > 0) {
          // Smash enemy during nitro!
          arcadeAudio.playExplosion();
          this.spawnParticles(e.x, e.y, e.color, 20);
          this.enemies.splice(i, 1);
          this.coins += 2;
          this.shake = 7;
        } else {
          arcadeAudio.playExplosion();
          arcadeAudio.playGameOver();
          this.spawnParticles(this.car.x, this.car.y, '#ff5252', 35);
          this.gameOver = true;
          this.shake = 14;
        }
      }
    }

    // Update pickups
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const pk = this.pickups[i];
      pk.y += this.speed * dt;
      if (pk.y > this.H + 40) { this.pickups.splice(i, 1); continue; }
      if (Math.hypot(pk.x - this.car.x, pk.y - this.car.y) < 36) {
        if (pk.type === 'coin') {
          this.coins++;
          arcadeAudio.playCoin();
          this.spawnParticles(pk.x, pk.y, '#ffd700', 10);
        } else {
          this.car.nitro = Math.min(100, this.car.nitro + 45);
          arcadeAudio.playPowerup();
          this.spawnParticles(pk.x, pk.y, '#00e5ff', 14);
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  drawCar(x, y, w, h, color, tilt = 0, isPlayer = false) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // Glow under player car
    if (isPlayer) {
      ctx.shadowColor = this.car.nitroActive > 0 ? '#00e5ff' : '#ffd700';
      ctx.shadowBlur = this.car.nitroActive > 0 ? 24 : 10;
    }

    // Wheels
    ctx.fillStyle = '#111';
    ctx.fillRect(-w / 2 - 4, -h / 2 + 8, 6, 16);
    ctx.fillRect(w / 2 - 2, -h / 2 + 8, 6, 16);
    ctx.fillRect(-w / 2 - 4, h / 2 - 24, 6, 16);
    ctx.fillRect(w / 2 - 2, h / 2 - 24, 6, 16);

    // Chassis
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 10);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Racing stripe
    ctx.fillStyle = isPlayer ? '#ffd700' : 'rgba(255,255,255,0.25)';
    ctx.fillRect(-4, -h / 2 + 2, 8, h - 4);

    // Windshield
    ctx.fillStyle = '#102030';
    ctx.beginPath();
    ctx.roundRect(-w / 2 + 6, -h / 4, w - 12, h * 0.36, 4);
    ctx.fill();

    // Headlights
    ctx.fillStyle = '#fff59d';
    ctx.fillRect(-w / 2 + 5, -h / 2 + 2, 9, 5);
    ctx.fillRect(w / 2 - 14, -h / 2 + 2, 9, 5);

    ctx.restore();
  }

  render() {
    const ctx = this.ctx, W = this.W, H = this.H;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // Neon night grass / city shoulders
    ctx.fillStyle = '#0c1222';
    ctx.fillRect(0, 0, W, H);

    // Side neon speed lines
    for (let y = (this.scroll * 2) % 80 - 80; y < H; y += 80) {
      ctx.fillStyle = '#1c2b4a';
      ctx.fillRect(20, y, this.roadX - 45, 22);
      ctx.fillRect(this.roadX + this.roadW + 25, y, W - (this.roadX + this.roadW) - 45, 22);
    }

    // Asphalt road
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(this.roadX, 0, this.roadW, H);

    // Neon curbs
    ctx.fillStyle = this.car.nitroActive > 0 ? '#00e5ff' : '#ff1744';
    ctx.fillRect(this.roadX - 8, 0, 8, H);
    ctx.fillRect(this.roadX + this.roadW, 0, 8, H);

    // Dashed lane markers
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let l = 1; l < 4; l++) {
      const lx = this.roadX + l * this.laneW;
      for (let y = this.scroll - 60; y < H; y += 60) {
        ctx.fillRect(lx - 2, y, 4, 30);
      }
    }

    // Pickups
    for (const pk of this.pickups) {
      ctx.save();
      ctx.translate(pk.x, pk.y);
      if (pk.type === 'coin') {
        ctx.fillStyle = '#ffd700';
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff6f00';
        ctx.font = 'bold 14px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$', 0, 5);
      } else {
        ctx.fillStyle = '#00e5ff';
        ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000';
        ctx.font = 'bold 16px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('⚡', 0, 6);
      }
      ctx.restore();
    }

    // Traffic
    for (const e of this.enemies) {
      this.drawCar(e.x, e.y, e.w, e.h, e.color, 0, false);
    }

    // Player Car (Paulo's Cyan Turbo GT)
    this.drawCar(this.car.x, this.car.y, this.car.w, this.car.h, '#00b0ff', this.car.tilt, true);

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // HUD Panels
    ctx.fillStyle = 'rgba(10, 15, 25, 0.85)';
    ctx.fillRect(14, 14, 175, 118);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 175, 118);

    ctx.textAlign = 'left';
    ctx.font = 'bold 15px Outfit, sans-serif';
    ctx.fillStyle = '#ffd700';
    ctx.fillText(`PONTOS: ${this.score}`, 26, 40);
    ctx.fillStyle = '#00e676';
    ctx.fillText(`MOEDAS: ${this.coins} 🪙`, 26, 64);
    ctx.fillStyle = '#00e5ff';
    ctx.fillText(`VELOC.: ${Math.round(this.speed * 0.48)} km/h`, 26, 88);

    // Nitro Bar
    ctx.fillStyle = '#263238';
    ctx.fillRect(26, 102, 150, 16);
    ctx.fillStyle = this.car.nitroActive > 0 ? '#ffd700' : '#00e5ff';
    ctx.fillRect(26, 102, 150 * (this.car.nitro / 100), 16);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 10px Outfit, sans-serif';
    ctx.fillText(this.car.nitroActive > 0 ? 'NITRO ATIVO! 🔥' : 'NITRO [ESPAÇO]', 32, 114);

    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.78)';
      ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.font = '900 42px Outfit, sans-serif';
      ctx.fillStyle = '#ff5252';
      ctx.fillText('💥 BATEU O CARRO!', W / 2, H / 2 - 30);
      ctx.font = 'bold 24px Outfit, sans-serif';
      ctx.fillStyle = '#ffd700';
      ctx.fillText(`PONTUAÇÃO: ${this.score}  •  MOEDAS: ${this.coins}`, W / 2, H / 2 + 16);
      ctx.font = 'bold 16px Outfit, sans-serif';
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('Aperte [ESPAÇO] ou [R] para correr de novo!', W / 2, H / 2 + 60);
    }
  }
}
