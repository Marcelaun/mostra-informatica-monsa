// Particle & Visual Effects Engine for Neon Edge: Kamilly
class ParticleEngine {
  constructor() {
    this.particles = [];
    this.slashes = [];
    this.shockwaves = [];
    this.damageTexts = [];
    this.dashTrails = [];
    this.screenShake = 0;
    this.shakeDuration = 0;
  }

  triggerScreenShake(intensity = 8, duration = 0.25) {
    this.screenShake = Math.max(this.screenShake, intensity);
    this.shakeDuration = duration;
  }

  addSlash(x, y, radius, startAngle, endAngle, color = '#00f3ff') {
    this.slashes.push({
      x, y, radius,
      startAngle, endAngle,
      color,
      alpha: 1.0,
      life: 0.16,
      maxLife: 0.16
    });
  }

  addShockwave(x, y, maxRadius = 150, color = '#00f3ff', duration = 0.4) {
    this.shockwaves.push({
      x, y,
      radius: 5,
      maxRadius,
      color,
      life: duration,
      maxLife: duration
    });
  }

  addDashGhost(x, y, angle, radius = 22, color = '#ff007f') {
    this.dashTrails.push({
      x, y, angle, radius,
      color,
      alpha: 0.8,
      life: 0.22,
      maxLife: 0.22
    });
  }

  addSparks(x, y, count = 10, color = '#00f3ff', speed = 120, life = 0.35) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (Math.random() * 0.8 + 0.2) * speed;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color,
        size: Math.random() * 3.5 + 1.5,
        alpha: 1,
        life,
        maxLife: life
      });
    }
  }

  addExplosion(x, y, color = '#ff007f', count = 30) {
    // Core blast
    this.addShockwave(x, y, 90, color, 0.3);
    this.triggerScreenShake(8, 0.2);

    // Sparks
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 260 + 60;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: Math.random() > 0.4 ? color : '#ffe600',
        size: Math.random() * 4 + 2,
        alpha: 1,
        life: Math.random() * 0.3 + 0.2,
        maxLife: 0.5
      });
    }
  }

  addDamageText(x, y, text, isCrit = false, isHeal = false) {
    this.damageTexts.push({
      x: x + (Math.random() * 20 - 10),
      y: y - 10,
      text: String(Math.round(text)),
      isCrit,
      isHeal,
      color: isHeal ? '#39ff14' : (isCrit ? '#ffe600' : '#ffffff'),
      alpha: 1,
      life: 0.7,
      maxLife: 0.7,
      vy: -60 - (isCrit ? 30 : 0)
    });
  }

  update(dt) {
    // Screen shake update
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      if (this.shakeDuration <= 0) this.screenShake = 0;
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.alpha = p.life / p.maxLife;
    }

    // Dash trails
    for (let i = this.dashTrails.length - 1; i >= 0; i--) {
      const d = this.dashTrails[i];
      d.life -= dt;
      if (d.life <= 0) {
        this.dashTrails.splice(i, 1);
        continue;
      }
      d.alpha = (d.life / d.maxLife) * 0.7;
    }

    // Slashes
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      const s = this.slashes[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.slashes.splice(i, 1);
        continue;
      }
      s.alpha = s.life / s.maxLife;
    }

    // Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      if (sw.life <= 0) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const progress = 1 - (sw.life / sw.maxLife);
      sw.radius = progress * sw.maxRadius;
      sw.alpha = (1 - progress);
    }

    // Damage Texts
    for (let i = this.damageTexts.length - 1; i >= 0; i--) {
      const dtObj = this.damageTexts[i];
      dtObj.life -= dt;
      if (dtObj.life <= 0) {
        this.damageTexts.splice(i, 1);
        continue;
      }
      dtObj.y += dtObj.vy * dt;
      dtObj.vy *= 0.92;
      dtObj.alpha = dtObj.life / dtObj.maxLife;
    }
  }

  render(ctx, camera) {
    ctx.save();

    // 1. Dash Ghosts
    for (const d of this.dashTrails) {
      const sx = d.x - camera.x;
      const sy = d.y - camera.y;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(d.angle);
      ctx.globalAlpha = d.alpha;
      ctx.fillStyle = d.color;
      ctx.shadowColor = d.color;
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(0, 0, d.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Shockwaves
    for (const sw of this.shockwaves) {
      const sx = sw.x - camera.x;
      const sy = sw.y - camera.y;
      ctx.save();
      ctx.globalAlpha = sw.alpha;
      ctx.strokeStyle = sw.color;
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 18;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx, sy, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Slashes
    for (const s of this.slashes) {
      const sx = s.x - camera.x;
      const sy = s.y - camera.y;
      ctx.save();
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 20;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius, s.startAngle, s.endAngle);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Particles (Sparks & Debris)
    for (const p of this.particles) {
      const sx = p.x - camera.x;
      const sy = p.y - camera.y;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Floating Damage Numbers
    for (const dtObj of this.damageTexts) {
      const sx = dtObj.x - camera.x;
      const sy = dtObj.y - camera.y;
      ctx.save();
      ctx.globalAlpha = dtObj.alpha;
      ctx.font = dtObj.isCrit ? '900 1.25rem "Orbitron", sans-serif' : '700 0.95rem "Orbitron", sans-serif';
      ctx.fillStyle = dtObj.color;
      ctx.shadowColor = dtObj.color;
      ctx.shadowBlur = dtObj.isCrit ? 14 : 6;
      ctx.textAlign = 'center';
      ctx.fillText((dtObj.isCrit ? '★ ' : '') + dtObj.text, sx, sy);
      ctx.restore();
    }

    ctx.restore();
  }
}

window.particleEngine = new ParticleEngine();
