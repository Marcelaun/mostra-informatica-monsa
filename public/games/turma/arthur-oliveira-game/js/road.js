// ==========================================
// RENDERIZADOR DE PISTA E CENÁRIO CYBERPUNK
// ==========================================

class Road {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Configurações da Rodovia
    this.laneCount = 4;
    this.roadWidth = 440;
    this.roadX = 0;
    this.stripeOffset = 0;
    this.stripeLength = 40;
    this.stripeGap = 35;
    
    // Prédios de fundo (Parallax Skyline)
    this.buildings = [];
    this.stars = [];
    this.generateSkyline();

    // Colecionáveis / Itens na pista
    this.items = []; // Moedas, Nitro, Escudo, Ímã
    this.itemSpawnTimer = 0;
  }

  resize() {
    // Mantém a pista proporcional e centralizada
    this.roadWidth = Math.min(this.canvas.width * 0.72, 480);
    if (this.canvas.width < 500) {
      this.roadWidth = this.canvas.width * 0.92;
    }
    this.roadX = (this.canvas.width - this.roadWidth) / 2;
    this.generateSkyline();
  }

  generateSkyline() {
    this.buildings = [];
    let curX = 0;
    while (curX < this.canvas.width + 100) {
      const width = 45 + Math.random() * 60;
      const height = 90 + Math.random() * 160;
      const colorHue = Math.random() > 0.5 ? 320 : 190; // Rosa Neon ou Ciano
      this.buildings.push({
        x: curX,
        width: width,
        height: height,
        color: `hsl(${colorHue}, 70%, 12%)`,
        borderColor: `hsl(${colorHue}, 90%, 35%)`,
        windows: Math.floor(Math.random() * 15)
      });
      curX += width + 10;
    }

    // Estrelas cintilantes no céu
    this.stars = [];
    for (let i = 0; i < 60; i++) {
      this.stars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * (this.canvas.height * 0.35),
        size: Math.random() * 2 + 0.5,
        twinkle: Math.random() * Math.PI
      });
    }
  }

  getLaneX(laneIndex) {
    // laneIndex de 0 a 3
    const laneWidth = this.roadWidth / this.laneCount;
    return this.roadX + laneIndex * laneWidth + laneWidth / 2;
  }

  getLaneWidth() {
    return this.roadWidth / this.laneCount;
  }

  spawnItems(speedRatio) {
    this.itemSpawnTimer++;
    if (this.itemSpawnTimer > 70) {
      this.itemSpawnTimer = 0;
      const lane = Math.floor(Math.random() * this.laneCount);
      const laneX = this.getLaneX(lane);

      const roll = Math.random();
      let type = 'coin';
      if (roll < 0.65) {
        type = 'coin';
      } else if (roll < 0.80) {
        type = 'nitro';
      } else if (roll < 0.92) {
        type = 'shield';
      } else {
        type = 'magnet';
      }

      this.items.push({
        type: type,
        x: laneX,
        y: -50,
        radius: 16,
        rotation: 0,
        lane: lane
      });
    }
  }

  update(speed, playerCar, particles) {
    // Rolagem da faixa da pista
    this.stripeOffset = (this.stripeOffset + speed) % (this.stripeLength + this.stripeGap);

    // Gera e atualiza colecionáveis
    this.spawnItems(speed / 20);

    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.y += speed;
      item.rotation += 0.05;

      // Efeito de ímã de moedas se o jogador estiver com ímã ativo
      if (item.type === 'coin' && playerCar.magnetTimer > 0) {
        const dx = playerCar.x - item.x;
        const dy = playerCar.y - item.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 260) {
          item.x += (dx / dist) * 12;
          item.y += (dy / dist) * 12;
        }
      }

      // Remove se saiu da tela inferior
      if (item.y > this.canvas.height + 60) {
        this.items.splice(i, 1);
      }
    }
  }

  renderBackground(ctx) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Céu degradê Synthwave (Azul profundo até Púrpura Neon)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    skyGrad.addColorStop(0, '#04020a');
    skyGrad.addColorStop(0.6, '#18072b');
    skyGrad.addColorStop(1, '#3b0a45');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h * 0.45);

    // Estrelas cintilantes
    for (const star of this.stars) {
      star.twinkle += 0.04;
      const alpha = 0.3 + Math.sin(star.twinkle) * 0.5;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, alpha)})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    // Sol / Lua Retrowave gigante no horizonte
    const sunX = w / 2;
    const sunY = h * 0.28;
    const sunRadius = Math.min(w * 0.16, 90);
    
    ctx.save();
    // Brilho externo do Sol
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunRadius * 0.3, sunX, sunY, sunRadius * 1.8);
    sunGlow.addColorStop(0, 'rgba(255, 0, 128, 0.55)');
    sunGlow.addColorStop(0.5, 'rgba(255, 170, 0, 0.2)');
    sunGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Corpo do Sol Retrowave com listras horizontais
    const sunBodyGrad = ctx.createLinearGradient(0, sunY - sunRadius, 0, sunY + sunRadius);
    sunBodyGrad.addColorStop(0, '#ffe600');
    sunBodyGrad.addColorStop(0.5, '#ff007f');
    sunBodyGrad.addColorStop(1, '#7f00ff');
    ctx.fillStyle = sunBodyGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.fill();

    // Linhas de corte horizontais clássicas Synthwave
    ctx.fillStyle = '#18072b';
    for (let i = 0; i < 7; i++) {
      const sliceY = sunY + (i / 7) * sunRadius;
      const sliceH = (i + 1) * 1.6;
      ctx.fillRect(sunX - sunRadius, sliceY, sunRadius * 2, sliceH);
    }
    ctx.restore();

    // Silhueta da Cidade (Skyline)
    for (const b of this.buildings) {
      const bY = h * 0.42 - b.height;
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, bY, b.width, b.height);
      ctx.strokeStyle = b.borderColor;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(b.x, bY, b.width, b.height);

      // Janelas acesas no prédio
      ctx.fillStyle = 'rgba(0, 243, 255, 0.4)';
      for (let wIdx = 0; wIdx < b.windows; wIdx++) {
        const wx = b.x + 8 + (wIdx % 3) * 12;
        const wy = bY + 12 + Math.floor(wIdx / 3) * 18;
        if (wx < b.x + b.width - 8 && wy < h * 0.4) {
          ctx.fillRect(wx, wy, 5, 8);
        }
      }
    }

    // Grade Cyberpunk no chão lateral (Wireframe Terrain)
    const groundGrad = ctx.createLinearGradient(0, h * 0.42, 0, h);
    groundGrad.addColorStop(0, '#100520');
    groundGrad.addColorStop(1, '#05020c');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, h * 0.42, w, h * 0.58);

    // Linhas de perspectiva da grade neon nas laterais
    ctx.strokeStyle = 'rgba(157, 0, 255, 0.2)';
    ctx.lineWidth = 1;
    for (let gx = -100; gx <= w + 100; gx += 45) {
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.42);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
  }

  renderRoad(ctx) {
    const rx = this.roadX;
    const rw = this.roadWidth;
    const h = this.canvas.height;

    // Asfalto moderno escuro
    ctx.save();
    ctx.fillStyle = '#0f1018';
    ctx.fillRect(rx, 0, rw, h);

    // Textura sutil e reflexo central no asfalto
    const roadReflection = ctx.createLinearGradient(rx, 0, rx + rw, 0);
    roadReflection.addColorStop(0, 'rgba(0, 243, 255, 0.04)');
    roadReflection.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
    roadReflection.addColorStop(1, 'rgba(255, 0, 128, 0.04)');
    ctx.fillStyle = roadReflection;
    ctx.fillRect(rx, 0, rw, h);

    // Guardrails Neon Laterais (Bordas brilhantes da pista)
    // Borda Esquerda (Ciano)
    ctx.strokeStyle = '#00f3ff';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#00f3ff';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx, h);
    ctx.stroke();

    // Borda Direita (Rosa Neon)
    ctx.strokeStyle = '#ff007f';
    ctx.shadowColor = '#ff007f';
    ctx.beginPath();
    ctx.moveTo(rx + rw, 0);
    ctx.lineTo(rx + rw, h);
    ctx.stroke();

    ctx.shadowBlur = 0; // Desativa sombra pesada para as faixas
    ctx.restore();

    // Faixas tracejadas das pistas internas
    const laneW = rw / this.laneCount;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    for (let lane = 1; lane < this.laneCount; lane++) {
      const lineX = rx + lane * laneW;
      let startY = -this.stripeLength + this.stripeOffset;

      while (startY < h) {
        ctx.beginPath();
        ctx.moveTo(lineX, startY);
        ctx.lineTo(lineX, startY + this.stripeLength);
        ctx.stroke();
        startY += this.stripeLength + this.stripeGap;
      }
    }
    ctx.restore();

    // Renderiza Colecionáveis / Itens
    this.renderItems(ctx);
  }

  renderItems(ctx) {
    for (const item of this.items) {
      ctx.save();
      ctx.translate(item.x, item.y);

      if (item.type === 'coin') {
        // Moeda Dourada 3D Giratória
        const scaleX = Math.cos(item.rotation);
        ctx.scale(scaleX, 1);

        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 14;

        // Borda dourada
        ctx.fillStyle = '#ffaa00';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();

        // Face interna brilhante
        ctx.fillStyle = '#ffe600';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();

        // Letra $ ou Estrela no centro
        ctx.fillStyle = '#b37700';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 0);

      } else if (item.type === 'nitro') {
        // Frasco de Nitro Turbo (Cilindro Azul/Roxo)
        ctx.shadowColor = '#00f3ff';
        ctx.shadowBlur = 16;

        ctx.fillStyle = '#00f3ff';
        ctx.fillRect(-8, -14, 16, 28);
        ctx.fillStyle = '#fff';
        ctx.fillRect(-6, -11, 12, 6);

        // Válvula
        ctx.fillStyle = '#888';
        ctx.fillRect(-4, -18, 8, 4);

        ctx.fillStyle = '#000';
        ctx.font = 'bold 8px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('N2O', 0, 3);

      } else if (item.type === 'shield') {
        // Escudo de Energia (Esfera eletrostática)
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 16;

        ctx.fillStyle = 'rgba(0, 255, 255, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#fff';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🛡️', 0, 0);

      } else if (item.type === 'magnet') {
        // Ímã de Moedas
        ctx.shadowColor = '#ff007f';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#fff';
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🧲', 0, 0);
      }

      ctx.restore();
    }
  }

  clearItems() {
    this.items = [];
    this.itemSpawnTimer = 0;
  }
}
