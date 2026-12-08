/**
 * ===================================================================
 * MARVEL: BATALHA INFINITA - SISTEMA DE PARTÍCULAS E EFEITOS DE HQ
 * Efeitos de impacto, onomatopeias de quadrinhos, relâmpagos e orbes.
 * ===================================================================
 */

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.comicPopups = [];
    this.damageNumbers = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.orbs = [];
    this.screenShakeIntensity = 0;
  }

  reset() {
    this.particles = [];
    this.comicPopups = [];
    this.damageNumbers = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.orbs = [];
    this.screenShakeIntensity = 0;
  }

  shake(amount = 8) {
    this.screenShakeIntensity = Math.min(this.screenShakeIntensity + amount, 28);
  }

  // 1. PARTICULAS DE IMPACTO & EXPLOSÃO
  createSparks(x, y, color = '#FFD700', count = 12, speed = 4) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (Math.random() * 0.7 + 0.3) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color,
        size: Math.random() * 3 + 2,
        life: 1.0,
        decay: Math.random() * 0.03 + 0.02
      });
    }
  }

  // 2. ONOMATOPEIAS CLÁSSICAS DE QUADRINHOS (COMIC SOUND FX)
  addComicPopup(x, y, text, color = '#F7B928') {
    this.comicPopups.push({
      x,
      y: y - 10,
      text,
      color,
      scale: 0.2,
      targetScale: 1.0,
      rot: (Math.random() - 0.5) * 0.35,
      life: 1.0,
      decay: 0.025
    });
  }

  // 3. NÚMEROS DE DANO FLUTUANTES
  addDamageNumber(x, y, damage, isCrit = false) {
    this.damageNumbers.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y - 12,
      damage: Math.round(damage),
      isCrit,
      life: 1.0,
      decay: 0.03,
      vy: -2
    });
  }

  // 4. ONDAS DE CHOQUE (SHOCKWAVES)
  addShockwave(x, y, maxRadius = 80, color = '#00F0FF', lineWidth = 4) {
    this.shockwaves.push({
      x,
      y,
      radius: 4,
      maxRadius,
      color,
      lineWidth,
      life: 1.0,
      decay: 0.035
    });
  }

  // 5. RELÂMPAGOS EM CADEIA (THOR)
  addLightning(x1, y1, x2, y2, color = '#38BDF8') {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(4, Math.floor(dist / 22));
    const points = [{ x: x1, y: y1 }];

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const nx = x1 + (x2 - x1) * t;
      const ny = y1 + (y2 - y1) * t;
      // Desvio perpendicular para formato quebrado do raio
      const offset = (Math.random() - 0.5) * 22;
      const angle = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
      points.push({
        x: nx + Math.cos(angle) * offset,
        y: ny + Math.sin(angle) * offset
      });
    }
    points.push({ x: x2, y: y2 });

    this.lightningArcs.push({
      points,
      color,
      life: 1.0,
      decay: 0.08
    });
  }

  // 6. ORBES CÓSMICOS COLETÁVEIS (DROP DE INIMIGOS)
  spawnOrb(x, y, type = 'energy') {
    this.orbs.push({
      x,
      y,
      type, // 'energy' (recarrega Ult) ou 'heal' (cura vida)
      color: type === 'heal' ? '#00FF66' : '#F7B928',
      radius: 7,
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
      life: 1.0,
      glowAngle: Math.random() * Math.PI * 2
    });
  }

  // ATUALIZAÇÃO DA FÍSICA
  update(player) {
    // Atenuação do tremor de tela
    if (this.screenShakeIntensity > 0) {
      this.screenShakeIntensity *= 0.9;
      if (this.screenShakeIntensity < 0.2) this.screenShakeIntensity = 0;
    }

    // Partículas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= p.decay;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Onomatopeias
    for (let i = this.comicPopups.length - 1; i >= 0; i--) {
      const c = this.comicPopups[i];
      c.scale += (c.targetScale - c.scale) * 0.25;
      c.y -= 0.6;
      c.life -= c.decay;
      if (c.life <= 0) this.comicPopups.splice(i, 1);
    }

    // Números de dano
    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const d = this.damageNumbers[i];
      d.y += d.vy;
      d.vy *= 0.94;
      d.life -= d.decay;
      if (d.life <= 0) this.damageNumbers.splice(i, 1);
    }

    // Ondas de choque
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * 0.18 + 2;
      sw.life -= sw.decay;
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }

    // Relâmpagos
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      const la = this.lightningArcs[i];
      la.life -= la.decay;
      if (la.life <= 0) this.lightningArcs.splice(i, 1);
    }

    // Orbes Coletáveis com atração magnética ao herói
    if (player) {
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const orb = this.orbs[i];
        orb.x += orb.vx;
        orb.y += orb.vy;
        orb.vx *= 0.92;
        orb.vy *= 0.92;
        orb.glowAngle += 0.08;

        const dx = player.x - orb.x;
        const dy = player.y - orb.y;
        const dist = Math.hypot(dx, dy);

        // Raio de atração magnética
        const magnetRadius = 150 * (player.magnetMult || 1);
        if (dist < magnetRadius) {
          const force = (1 - dist / magnetRadius) * 6;
          orb.vx += (dx / dist) * force;
          orb.vy += (dy / dist) * force;
        }

        // Coleta pelo jogador
        if (dist < player.radius + orb.radius + 6) {
          if (orb.type === 'heal') {
            player.heal(18);
            this.addDamageNumber(player.x, player.y - 20, '+18 HP', false);
          } else {
            player.gainUlt(12);
            this.addDamageNumber(player.x, player.y - 20, '+12% SUPER', false);
          }
          this.createSparks(orb.x, orb.y, orb.color, 8, 3);
          sound.playUpgrade();
          this.orbs.splice(i, 1);
        }
      }
    }
  }

  // RENDERIZAÇÃO NO CANVAS
  draw(ctx) {
    ctx.save();

    // Ondas de choque
    for (const sw of this.shockwaves) {
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = sw.lineWidth * sw.life;
      ctx.globalAlpha = sw.life;
      ctx.shadowColor = sw.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1.0;

    // Relâmpagos
    for (const la of this.lightningArcs) {
      ctx.strokeStyle = la.color;
      ctx.lineWidth = 3.5 * la.life;
      ctx.shadowColor = la.color;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(la.points[0].x, la.points[0].y);
      for (let i = 1; i < la.points.length; i++) {
        ctx.lineTo(la.points[i].x, la.points[i].y);
      }
      ctx.stroke();
    }

    // Partículas
    for (const p of this.particles) {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.globalAlpha = p.life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1.0;

    // Orbes Coletáveis
    for (const orb of this.orbs) {
      ctx.save();
      ctx.translate(orb.x, orb.y);
      ctx.fillStyle = orb.color;
      ctx.shadowColor = orb.color;
      ctx.shadowBlur = 12;

      // Anel pulsante ao redor do orbe
      ctx.beginPath();
      ctx.arc(0, 0, orb.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, orb.radius + 3 + Math.sin(orb.glowAngle) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Números de Dano
    for (const d of this.damageNumbers) {
      ctx.save();
      ctx.font = d.isCrit ? "900 19px 'Bangers', sans-serif" : "700 15px 'Outfit', sans-serif";
      ctx.fillStyle = d.isCrit ? '#FF0055' : (typeof d.damage === 'string' && d.damage.includes('HP') ? '#00FF66' : '#FFD700');
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.globalAlpha = d.life;
      ctx.textAlign = 'center';
      ctx.strokeText(d.damage, d.x, d.y);
      ctx.fillText(d.damage, d.x, d.y);
      ctx.restore();
    }

    // Onomatopeias Estilo Quadrinhos (BAM, POW, ZAP, THWIP)
    for (const c of this.comicPopups) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.scale(c.scale, c.scale);
      ctx.globalAlpha = c.life;

      // Fundo em estrela / explosão comic
      ctx.font = "900 28px 'Bangers', cursive, sans-serif";
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Sombra grossa preta comic
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 7;
      ctx.strokeText(c.text, 0, 0);

      // Preenchimento brilhante
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.color;
      ctx.shadowBlur = 10;
      ctx.fillText(c.text, 0, 0);

      ctx.restore();
    }

    ctx.restore();
  }
}

// Instância global de partículas
const particles = new ParticleSystem();
