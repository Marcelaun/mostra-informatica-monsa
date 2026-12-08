/**
 * Superbike GP - Modern Racing HUD & Minimap Controller
 * Gerencia velocímetro, tacômetro, minimapa dinâmico, cronômetros e semáforo
 */
class HUDManager {
  constructor() {
    // Elementos DOM
    this.hudEl = document.getElementById('hud');
    this.posEl = document.getElementById('hud-pos');
    this.lapEl = document.getElementById('hud-lap');
    this.currentTimeEl = document.getElementById('hud-current-time');
    this.bestTimeEl = document.getElementById('hud-best-time');
    this.speedEl = document.getElementById('hud-speed');
    this.gearEl = document.getElementById('hud-gear');
    this.rpmBarEl = document.getElementById('hud-rpm-fill');
    this.nitroBarEl = document.getElementById('hud-nitro-bar');
    this.announcementEl = document.getElementById('hud-announcement');

    // Semáforo
    this.countdownEl = document.getElementById('countdown-lights');
    this.countdownText = document.getElementById('countdown-text');
    this.light1 = document.querySelector('.light-1');
    this.light2 = document.querySelector('.light-2');
    this.light3 = document.querySelector('.light-3');

    // Minimapa
    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;

    // Dimensões do minimapa calculadas
    this.mapBounds = { minX: -200, maxX: 260, minZ: -360, maxZ: 300 };

    this.announcementTimer = null;
  }

  show() {
    if (this.hudEl) this.hudEl.classList.remove('hidden');
  }

  hide() {
    if (this.hudEl) this.hudEl.classList.add('hidden');
  }

  formatTime(seconds) {
    if (!seconds || seconds <= 0 || isNaN(seconds)) return "--:--.--";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  }

  update(physics, lapData, rankData, track, rivals) {
    // 1. Velocímetro e Marcha
    if (this.speedEl) {
      const spd = Math.round(physics.speedKmh);
      this.speedEl.textContent = String(spd).padStart(3, '0');
    }

    if (this.gearEl) {
      this.gearEl.textContent = physics.speed < 0.5 ? 'N' : physics.currentGear;
    }

    // 2. Tacômetro RPM (Barra)
    if (this.rpmBarEl) {
      const rpmPercent = Math.min(100, Math.max(0, ((physics.rpm - 1200) / 13300) * 100));
      this.rpmBarEl.style.width = `${rpmPercent}%`;

      // Piscar vermelho no corte de giro (>13500 RPM)
      if (physics.rpm > 13500) {
        this.rpmBarEl.style.boxShadow = '0 0 15px #ff1e27';
      } else {
        this.rpmBarEl.style.boxShadow = 'none';
      }
    }

    // 3. Barra de Nitro
    if (this.nitroBarEl) {
      const nitroPercent = (physics.nitro / physics.maxNitro) * 100;
      this.nitroBarEl.style.width = `${nitroPercent}%`;
    }

    // 4. Voltas e Posição
    if (this.lapEl) {
      this.lapEl.textContent = Math.min(lapData.totalLaps, lapData.currentLap);
    }

    if (this.posEl) {
      this.posEl.textContent = rankData.rank;
    }

    // 5. Cronômetros
    if (this.currentTimeEl) {
      this.currentTimeEl.textContent = this.formatTime(lapData.currentLapTime);
    }

    if (this.bestTimeEl && lapData.bestLapTime > 0) {
      this.bestTimeEl.textContent = this.formatTime(lapData.bestLapTime);
    }

    // 6. Atualizar Minimapa
    if (this.minimapCtx && track) {
      this.drawMinimap(physics, track, rivals);
    }
  }

  drawMinimap(playerPhysics, track, rivals) {
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width;
    const h = this.minimapCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Fundo do mapa com efeito radar
    ctx.fillStyle = 'rgba(8, 12, 20, 0.9)';
    ctx.fillRect(0, 0, w, h);

    // Matriz de conversão mundo 3D -> canvas 2D
    const b = this.mapBounds;
    const pad = 24;
    const worldW = b.maxX - b.minX;
    const worldH = b.maxZ - b.minZ;

    const toMapX = (wx) => pad + ((wx - b.minX) / worldW) * (w - pad * 2);
    const toMapY = (wz) => pad + ((wz - b.minZ) / worldH) * (h - pad * 2);

    // 1. Desenhar Traçado da Pista
    ctx.beginPath();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const pts = track.sampledPoints;
    if (pts.length > 0) {
      ctx.moveTo(toMapX(pts[0].point.x), toMapY(pts[0].point.z));
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(toMapX(pts[i].point.x), toMapY(pts[i].point.z));
      }
      ctx.closePath();
      ctx.stroke();

      // Linha central luminosa
      ctx.beginPath();
      ctx.strokeStyle = '#00f0ff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // 2. Linha de Largada
    if (pts.length > 0) {
      const startX = toMapX(pts[0].point.x);
      const startY = toMapY(pts[0].point.z);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(startX - 4, startY - 2, 8, 4);
    }

    // 3. Desenhar Adversários (Pontos coloridos)
    if (rivals && rivals.length > 0) {
      rivals.forEach(r => {
        const rx = toMapX(r.position.x);
        const ry = toMapY(r.position.z);

        ctx.fillStyle = '#' + r.color.toString(16).padStart(6, '0');
        ctx.beginPath();
        ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    // 4. Desenhar Moto do Jogador (Seta dourada orientada)
    const px = toMapX(playerPhysics.position.x);
    const py = toMapY(playerPhysics.position.z);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-playerPhysics.heading); // Orienta com a rotação da moto

    // Seta triangular do jogador
    ctx.fillStyle = '#ffe600';
    ctx.shadowColor = '#ffe600';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(-4.5, -5);
    ctx.lineTo(0, -2);
    ctx.lineTo(4.5, -5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  showAnnouncement(text, durationMs = 2000) {
    if (!this.announcementEl) return;
    this.announcementEl.textContent = text;
    this.announcementEl.classList.add('show');

    if (this.announcementTimer) clearTimeout(this.announcementTimer);
    this.announcementTimer = setTimeout(() => {
      this.announcementEl.classList.remove('show');
    }, durationMs);
  }

  startCountdown(onComplete) {
    if (!this.countdownEl) {
      if (onComplete) onComplete();
      return;
    }

    this.countdownEl.classList.remove('hidden');
    this.light1.className = 'light light-1';
    this.light2.className = 'light light-2';
    this.light3.className = 'light light-3';
    this.countdownText.textContent = "PREPARE-SE";

    // 1º Sinal Vermelho (3s)
    setTimeout(() => {
      this.light1.classList.add('red-on');
      this.countdownText.textContent = "3";
      if (window.gameAudio) window.gameAudio.playBeep(false);
    }, 700);

    // 2º Sinal Vermelho (2s)
    setTimeout(() => {
      this.light2.classList.add('red-on');
      this.countdownText.textContent = "2";
      if (window.gameAudio) window.gameAudio.playBeep(false);
    }, 1500);

    // 3º Sinal Vermelho (1s)
    setTimeout(() => {
      this.light3.classList.add('red-on');
      this.countdownText.textContent = "1";
      if (window.gameAudio) window.gameAudio.playBeep(false);
    }, 2300);

    // SINAL VERDE: LARGADA!
    setTimeout(() => {
      this.light1.className = 'light light-1 green-on';
      this.light2.className = 'light light-2 green-on';
      this.light3.className = 'light light-3 green-on';
      this.countdownText.textContent = "ACELERA!";
      if (window.gameAudio) window.gameAudio.playBeep(true);
      if (onComplete) onComplete();
    }, 3100);

    // Esconde semáforo
    setTimeout(() => {
      this.countdownEl.classList.add('hidden');
    }, 4200);
  }
}

window.HUDManager = HUDManager;

