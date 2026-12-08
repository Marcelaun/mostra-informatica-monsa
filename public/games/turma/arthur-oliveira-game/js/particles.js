// ==========================================
// SISTEMA DE PARTÍCULAS E EFEITOS VISUAIS
// ==========================================

class ParticleSystem {
  constructor() {
    this.particles = [];
    this.skidmarks = [];
    this.floatingTexts = [];
  }

  // Marcas de pneu no asfalto que deslizam com a pista e desaparecem aos poucos
  addSkidmark(x1, y1, x2, y2, opacity = 0.55) {
    this.skidmarks.push({
      x1, y1, x2, y2,
      opacity: opacity,
      fadeRate: 0.003
    });
    // Limite para performance constante a 60fps
    if (this.skidmarks.length > 150) {
      this.skidmarks.shift();
    }
  }

  // Fumaça de pneu e derrapagem
  addTireSmoke(x, y, vx = 0) {
    this.particles.push({
      type: 'smoke',
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 4,
      vx: vx * 0.2 + (Math.random() - 0.5) * 1.5,
      vy: 2 + Math.random() * 2,
      size: 4 + Math.random() * 6,
      growRate: 0.25,
      color: 'rgba(180, 200, 220,',
      opacity: 0.6,
      fadeRate: 0.035
    });
  }

  // Chamas de Nitro (Jatos azuis/roxos de alta velocidade)
  addNitroFlame(x, y, vx = 0) {
    const isCore = Math.random() > 0.4;
    this.particles.push({
      type: 'nitro',
      x: x + (Math.random() - 0.5) * 4,
      y: y + Math.random() * 3,
      vx: vx * 0.1 + (Math.random() - 0.5) * 1.2,
      vy: 7 + Math.random() * 6,
      size: isCore ? 3 + Math.random() * 3 : 5 + Math.random() * 5,
      growRate: 0.1,
      color: isCore ? 'rgba(0, 243, 255,' : 'rgba(255, 0, 127,',
      opacity: 0.9,
      fadeRate: 0.06
    });
  }

  // Faíscas elétricas e de fricção
  addSparks(x, y, count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      this.particles.push({
        type: 'spark',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2 + Math.random() * 2,
        growRate: -0.05,
        color: Math.random() > 0.5 ? 'rgba(255, 230, 0,' : 'rgba(0, 243, 255,',
        opacity: 1,
        fadeRate: 0.04
      });
    }
  }

  // Explosão gigante de batida com peças, fogo e fumaça
  addExplosion(x, y) {
    // 1. Bolas de fogo
    for (let i = 0; i < 28; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 7;
      this.particles.push({
        type: 'fireball',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 8 + Math.random() * 16,
        growRate: 0.4,
        color: Math.random() > 0.4 ? 'rgba(255, 60, 0,' : 'rgba(255, 210, 0,',
        opacity: 1,
        fadeRate: 0.025
      });
    }

    // 2. Destroços / Fragmentos de lataria
    for (let i = 0; i < 18; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 9;
      this.particles.push({
        type: 'debris',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.3,
        size: 4 + Math.random() * 6,
        growRate: 0,
        color: Math.random() > 0.5 ? '#ff007f' : '#222',
        opacity: 1,
        fadeRate: 0.015
      });
    }

    // 3. Faíscas de alta energia
    this.addSparks(x, y, 25);
  }

  // Brilho de coleta de moeda
  addCoinSparkle(x, y) {
    for (let i = 0; i < 12; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4;
      this.particles.push({
        type: 'spark',
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 2.5 + Math.random() * 2,
        growRate: -0.05,
        color: 'rgba(255, 215, 0,',
        opacity: 1,
        fadeRate: 0.035
      });
    }
  }

  // Textos flutuantes (+100, NEAR MISS, TURBO!)
  addFloatingText(text, x, y, color = '#ffd700', size = 18) {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -1.8,
      color,
      size,
      opacity: 1,
      fadeRate: 0.025
    });
  }

  update(roadSpeed) {
    // Atualiza marcas de pneu
    for (let i = this.skidmarks.length - 1; i >= 0; i--) {
      const sm = this.skidmarks[i];
      sm.y1 += roadSpeed;
      sm.y2 += roadSpeed;
      sm.opacity -= sm.fadeRate;
      if (sm.opacity <= 0 || sm.y1 > window.innerHeight + 100) {
        this.skidmarks.splice(i, 1);
      }
    }

    // Atualiza partículas
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy + (p.type === 'debris' || p.type === 'smoke' ? roadSpeed * 0.4 : 0);
      p.size += p.growRate;
      p.opacity -= p.fadeRate;
      if (p.rotation !== undefined) {
        p.rotation += p.vRot;
      }

      if (p.opacity <= 0 || p.size <= 0.5) {
        this.particles.splice(i, 1);
      }
    }

    // Atualiza textos flutuantes
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy;
      t.opacity -= t.fadeRate;
      if (t.opacity <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();

    // Renderiza marcas de pneu no asfalto
    for (const sm of this.skidmarks) {
      ctx.beginPath();
      ctx.moveTo(sm.x1, sm.y1);
      ctx.lineTo(sm.x2, sm.y2);
      ctx.strokeStyle = `rgba(15, 10, 25, ${sm.opacity})`;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Renderiza partículas
    for (const p of this.particles) {
      ctx.save();
      if (p.type === 'debris') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.size), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color} ${Math.max(0, p.opacity)})`;
        ctx.fill();
      }
      ctx.restore();
    }

    // Renderiza textos flutuantes
    for (const t of this.floatingTexts) {
      ctx.save();
      ctx.font = `900 ${t.size}px 'Orbitron', monospace`;
      ctx.fillStyle = t.color;
      ctx.globalAlpha = Math.max(0, t.opacity);
      ctx.textAlign = 'center';
      ctx.shadowColor = t.color;
      ctx.shadowBlur = 10;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }

    ctx.restore();
  }

  clear() {
    this.particles = [];
    this.skidmarks = [];
    this.floatingTexts = [];
  }
}
