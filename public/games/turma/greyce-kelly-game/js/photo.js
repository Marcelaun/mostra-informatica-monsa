/**
 * Greyce Kelly - Haute Couture & Royal Glamour
 * Photo Studio & High-Resolution Canvas Export Engine
 */

class PhotoStudio {
  constructor() {
    this.sparklesEnabled = true;
    this.particleCanvas = null;
    this.particleCtx = null;
    this.particles = [];
    this.animId = null;
  }

  initSparkles(canvasId) {
    this.particleCanvas = document.getElementById(canvasId);
    if (!this.particleCanvas) return;
    this.particleCtx = this.particleCanvas.getContext('2d');
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    this.initParticles();
    this.animateParticles();
  }

  resizeCanvas() {
    if (!this.particleCanvas) return;
    const rect = this.particleCanvas.parentElement.getBoundingClientRect();
    this.particleCanvas.width = rect.width;
    this.particleCanvas.height = rect.height;
  }

  initParticles() {
    this.particles = [];
    const count = 35;
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle());
    }
  }

  createParticle() {
    const w = this.particleCanvas ? this.particleCanvas.width : 500;
    const h = this.particleCanvas ? this.particleCanvas.height : 800;
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      size: Math.random() * 3.5 + 1.2,
      opacity: Math.random() * 0.8 + 0.2,
      fadeSpeed: (Math.random() * 0.02 + 0.01) * (Math.random() > 0.5 ? 1 : -1),
      speedY: -(Math.random() * 0.6 + 0.2),
      speedX: (Math.random() - 0.5) * 0.4,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.04,
      color: Math.random() > 0.4 ? '#F7D77F' : '#FFFFFF'
    };
  }

  animateParticles() {
    if (!this.sparklesEnabled) {
      if (this.particleCtx) {
        this.particleCtx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);
      }
      this.animId = requestAnimationFrame(() => this.animateParticles());
      return;
    }

    if (!this.particleCtx || !this.particleCanvas) return;
    const ctx = this.particleCtx;
    ctx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);

    for (let p of this.particles) {
      p.y += p.speedY;
      p.x += p.speedX;
      p.opacity += p.fadeSpeed;
      p.rotation += p.rotSpeed;

      if (p.opacity > 0.95 || p.opacity < 0.15) {
        p.fadeSpeed = -p.fadeSpeed;
      }

      if (p.y < -10) {
        p.y = this.particleCanvas.height + 10;
        p.x = Math.random() * this.particleCanvas.width;
      }

      // Draw 4-point star sparkle
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = Math.max(0, Math.min(1, p.opacity));
      ctx.fillStyle = p.color;

      ctx.beginPath();
      const s = p.size;
      ctx.moveTo(0, -s * 2.5);
      ctx.quadraticCurveTo(0, 0, s * 2.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, s * 2.5);
      ctx.quadraticCurveTo(0, 0, -s * 2.5, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s * 2.5);
      ctx.fill();

      // Core glow
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.restore();
    }

    this.animId = requestAnimationFrame(() => this.animateParticles());
  }

  toggleSparkles() {
    this.sparklesEnabled = !this.sparklesEnabled;
    return this.sparklesEnabled;
  }

  /**
   * Take a high resolution snapshot of the scene and download as PNG
   */
  async capturePhoto(state, options = {}) {
    // 1. Play realistic sound & trigger visual camera flash
    if (window.soundEngine) {
      window.soundEngine.playCamera();
    }

    const flashOverlay = document.getElementById('camera-flash');
    if (flashOverlay) {
      flashOverlay.classList.remove('active');
      void flashOverlay.offsetWidth; // trigger reflow
      flashOverlay.classList.add('active');
      setTimeout(() => flashOverlay.classList.remove('active'), 600);
    }

    // 2. Setup high-res output canvas (1200 x 1800 - 3:2 portrait print quality)
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = 1200;
    exportCanvas.height = 1800;
    const ctx = exportCanvas.getContext('2d');

    // 3. Draw Background Image
    const bgData = GAME_DATA.backgrounds.find(b => b.id === state.background) || GAME_DATA.backgrounds[0];
    try {
      const bgImg = await this.loadImage(bgData.file);
      // Cover fit
      const bgRatio = bgImg.width / bgImg.height;
      const targetRatio = exportCanvas.width / exportCanvas.height;
      let sWidth, sHeight, sx, sy;

      if (bgRatio > targetRatio) {
        sHeight = bgImg.height;
        sWidth = bgImg.height * targetRatio;
        sx = (bgImg.width - sWidth) / 2;
        sy = 0;
      } else {
        sWidth = bgImg.width;
        sHeight = bgImg.width / targetRatio;
        sx = 0;
        sy = (bgImg.height - sHeight) / 2;
      }
      ctx.drawImage(bgImg, sx, sy, sWidth, sHeight, 0, 0, exportCanvas.width, exportCanvas.height);
    } catch (e) {
      // Fallback luxury gradient if image fails
      const grad = ctx.createLinearGradient(0, 0, 0, exportCanvas.height);
      grad.addColorStop(0, '#2C1B18');
      grad.addColorStop(1, '#0D0908');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    }

    // 4. Subtle Vignette & Luxury Ambient Shadow
    const vignette = ctx.createRadialGradient(
      exportCanvas.width / 2, exportCanvas.height / 2, 300,
      exportCanvas.width / 2, exportCanvas.height / 2, 1000
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    // 5. Draw SVG Avatar
    const svgElem = document.getElementById('gk-avatar-svg');
    if (svgElem) {
      const svgString = new XMLSerializer().serializeToString(svgElem);
      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const URL = window.URL || window.webkitURL || window;
      const blobURL = URL.createObjectURL(svgBlob);
      const avatarImg = await this.loadImage(blobURL);

      // Center and scale avatar gracefully
      const scale = 1.95;
      const aWidth = 500 * scale;
      const aHeight = 820 * scale;
      const aX = (exportCanvas.width - aWidth) / 2;
      const aY = exportCanvas.height - aHeight - 40;

      ctx.drawImage(avatarImg, aX, aY, aWidth, aHeight);
      URL.revokeObjectURL(blobURL);
    }

    // 6. Apply Active Photo Filter if chosen
    if (state.photoFilter && state.photoFilter !== 'normal') {
      this.applyFilterEffect(ctx, exportCanvas.width, exportCanvas.height, state.photoFilter);
    }

    // 7. Draw Magazine Cover Typography (if enabled)
    const magazine = GAME_DATA.magazineCovers.find(m => m.id === state.magazineCover);
    if (magazine && magazine.id !== 'none') {
      this.drawMagazineOverlay(ctx, exportCanvas.width, exportCanvas.height, magazine);
    } else {
      // Draw subtle signature & date watermark
      this.drawWatermark(ctx, exportCanvas.width, exportCanvas.height);
    }

    // 8. Convert to Data URL & Download
    const dataUrl = exportCanvas.toDataURL('image/png');

    if (!options.skipDownload) {
      const link = document.createElement('a');
      link.download = `Greyce_Kelly_Haute_Couture_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }

    return dataUrl;
  }

  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = src;
    });
  }

  applyFilterEffect(ctx, w, h, filterId) {
    ctx.save();
    if (filterId === 'golden_hour') {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255, 185, 95, 0.45)';
      ctx.fillRect(0, 0, w, h);
    } else if (filterId === 'vintage_50s') {
      ctx.globalCompositeOperation = 'sepia';
      ctx.fillStyle = 'rgba(160, 110, 60, 0.35)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(255, 230, 200, 0.15)';
      ctx.fillRect(0, 0, w, h);
    } else if (filterId === 'film_noir') {
      // Convert to B&W via pixel data or overlay
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const avg = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        data[i] = avg;
        data[i + 1] = avg;
        data[i + 2] = avg;
      }
      ctx.putImageData(imgData, 0, 0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.fillRect(0, 0, w, h);
    } else if (filterId === 'haute_glow') {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255, 240, 230, 0.3)';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  drawMagazineOverlay(ctx, w, h, mag) {
    ctx.save();

    // Elegant Outer Gold Border
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 1;
    ctx.strokeRect(38, 38, w - 76, h - 76);

    // Magazine Main Title (VOGUE / L'OFFICIEL / BAZAAR)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 135px "Cinzel Decorative", "Playfair Display", serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '12px';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;
    ctx.fillText(mag.title, w / 2, 160);

    // Subtitle
    ctx.font = '600 20px "Outfit", sans-serif';
    ctx.fillStyle = '#D4AF37';
    ctx.letterSpacing = '10px';
    ctx.shadowBlur = 4;
    ctx.fillText(mag.subtitle, w / 2, 205);

    // Top Header Info
    ctx.font = '400 14px "Outfit", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.textAlign = 'left';
    ctx.fillText('Nº 420 • MONACO • PARIS • CANNES', 55, 60);

    ctx.textAlign = 'right';
    ctx.fillText('SPECIAL COUTURE COLLECTOR EDITION', w - 55, 60);

    // Banner Headline
    ctx.textAlign = 'left';
    ctx.fillStyle = '#D4AF37';
    ctx.font = '700 28px "Playfair Display", serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('EXCLUSIVE COVER STORY', 60, 480);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 48px "Playfair Display", serif';
    ctx.fillText(mag.banner, 60, 540);

    // Editorial Taglines
    let startY = 620;
    mag.taglines.forEach(tagline => {
      ctx.fillStyle = '#F4DE98';
      ctx.font = '700 18px "Outfit", sans-serif';
      ctx.fillText('♦ ' + tagline, 60, startY);
      startY += 45;
    });

    // Gold Medal / Royal Seal in bottom right
    const sealX = w - 160;
    const sealY = h - 160;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 65, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 16, 12, 0.85)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sealX, sealY, 57, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#D4AF37';
    ctx.textAlign = 'center';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.fillText('PRIX DE LA MODE', sealX, sealY - 15);
    ctx.font = '900 24px "Playfair Display", serif';
    ctx.fillText('10 / 10', sealX, sealY + 12);
    ctx.font = '500 10px "Outfit", sans-serif';
    ctx.fillText('EXCELLENCE', sealX, sealY + 28);

    // Barcode on bottom left
    this.drawBarcode(ctx, 60, h - 140, 160, 50);

    ctx.restore();
  }

  drawBarcode(ctx, x, y, width, height) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(x, y, width, height);

    ctx.fillStyle = '#000000';
    let curX = x + 8;
    while (curX < x + width - 12) {
      const barW = Math.random() > 0.5 ? 2 : 4;
      ctx.fillRect(curX, y + 5, barW, height - 18);
      curX += barW + Math.floor(Math.random() * 3 + 2);
    }
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('9 770024 856004', x + width / 2, y + height - 3);
  }

  drawWatermark(ctx, w, h) {
    ctx.save();
    ctx.textAlign = 'right';
    ctx.font = 'italic 700 24px "Playfair Display", serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillText('Greyce Kelly • Haute Couture', w - 60, h - 60);

    ctx.font = '500 14px "Outfit", sans-serif';
    ctx.fillStyle = '#D4AF37';
    ctx.fillText('ROYAL ATELIER & STUDIO', w - 60, h - 35);
    ctx.restore();
  }
}

window.PhotoStudio = PhotoStudio;
