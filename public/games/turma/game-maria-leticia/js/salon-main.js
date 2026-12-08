/* ==========================================================================
   SALÃO DE BELEZA DA MARIA LETÍCIA - CONTROLADOR PRINCIPAL & LOOP DE ANIMAÇÃO
   Eventos de mouse/touch, aplicação interativa de ferramentas e renderização
   ========================================================================== */

class SalonGame {
  constructor() {
    this.canvas = document.getElementById('hair-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.mouse = { x: 400, y: 300, isDown: false, prevX: 400, prevY: 300 };
    this.dryerWind = { x: 0, y: 0 };
    this.lastSoundTime = 0;

    this.initCanvasSize();
    this.bindEvents();
    
    // Initialize default character (Maria Letícia)
    window.charRenderer.setCharacter('maria');
    window.hairSystem.buildCharacterHair(window.charRenderer.currentChar);

    // Start animation loop
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  initCanvasSize() {
    const width = 800;
    const height = 700;
    const dpr = window.devicePixelRatio || 1;

    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);
    this.width = width;
    this.height = height;
  }

  bindEvents() {
    // Canvas mouse events
    this.canvas.addEventListener('mousedown', (e) => this.onPointerDown(e));
    window.addEventListener('mousemove', (e) => this.onPointerMove(e));
    window.addEventListener('mouseup', (e) => this.onPointerUp(e));

    // Touch events for touchscreens/tablets
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.onPointerDown(touch);
    }, { passive: false });

    window.addEventListener('touchmove', (e) => {
      if (this.mouse.isDown && e.touches.length > 0) {
        const touch = e.touches[0];
        this.onPointerMove(touch);
      }
    }, { passive: false });

    window.addEventListener('touchend', (e) => {
      this.onPointerUp(e);
    });

    // Resize handling
    window.addEventListener('resize', () => {
      this.initCanvasSize();
    });

    // Cursor tracking
    const cursor = document.getElementById('floating-cursor');
    window.addEventListener('mousemove', (e) => {
      if (cursor) {
        cursor.style.display = 'block';
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
      }
    });

    document.addEventListener('mouseleave', () => {
      if (cursor) cursor.style.display = 'none';
      if (this.mouse.isDown) this.onPointerUp();
    });
  }

  getCanvasCoords(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.width / rect.width;
    const scaleY = this.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  onPointerDown(e) {
    const coords = this.getCanvasCoords(e);
    this.mouse.x = coords.x;
    this.mouse.y = coords.y;
    this.mouse.prevX = coords.x;
    this.mouse.prevY = coords.y;
    this.mouse.isDown = true;

    // Start tool continuous sounds
    const tool = window.salonUI.currentTool;
    if (tool === 'clipper') {
      window.salonAudio.startClipper();
    } else if (tool === 'shower') {
      window.salonAudio.startShower();
    } else if (tool === 'dryer') {
      window.salonAudio.startDryer();
    }

    this.applyActiveTool();
  }

  onPointerMove(e) {
    const coords = this.getCanvasCoords(e);
    this.mouse.prevX = this.mouse.x;
    this.mouse.prevY = this.mouse.y;
    this.mouse.x = coords.x;
    this.mouse.y = coords.y;

    if (this.mouse.isDown) {
      this.applyActiveTool();
    }
  }

  onPointerUp() {
    this.mouse.isDown = false;
    this.dryerWind = { x: 0, y: 0 };

    // Stop continuous audio
    window.salonAudio.stopClipper();
    window.salonAudio.stopShower();
    window.salonAudio.stopDryer();
  }

  applyActiveTool() {
    const tool = window.salonUI.currentTool;
    const hs = window.hairSystem;
    const x = this.mouse.x;
    const y = this.mouse.y;
    const dx = this.mouse.x - this.mouse.prevX;
    const dy = this.mouse.y - this.mouse.prevY;
    const now = performance.now();

    switch (tool) {
      case 'scissors':
        if (hs.cut(x, y, 26)) {
          if (now - this.lastSoundTime > 120) {
            window.salonAudio.playScissors();
            this.lastSoundTime = now;
            // Customer reacts occasionally
            if (Math.random() < 0.15) window.charRenderer.setExpression('wink', 1);
          }
        }
        break;

      case 'clipper':
        if (hs.shave(x, y, 32)) {
          if (Math.random() < 0.1) {
            window.charRenderer.setExpression('laugh', 1.5);
            window.salonAudio.playReaction('tickle');
          }
        }
        break;

      case 'tonic':
        if (hs.applyGrowTonic(x, y, 60)) {
          if (now - this.lastSoundTime > 200) {
            window.salonAudio.playMagicSparkle();
            this.lastSoundTime = now;
            window.charRenderer.setExpression('amazed', 2);
          }
        }
        break;

      case 'comb':
        hs.applyComb(x, y, dx * 1.5, dy * 1.5, 60);
        if (Math.hypot(dx, dy) > 8 && now - this.lastSoundTime > 220) {
          window.salonAudio.playComb();
          this.lastSoundTime = now;
        }
        break;

      case 'dryer':
        const windPower = 4;
        const windVec = {
          x: (dx * 0.4 + (Math.random() - 0.5) * 1.5) * windPower,
          y: (dy * 0.4 - 1.5) * windPower
        };
        hs.applyDryer(x, y, windVec, 120);
        this.dryerWind = windVec;
        break;

      case 'curler':
        if (hs.applyCurler(x, y, 50)) {
          if (now - this.lastSoundTime > 260) {
            window.salonAudio.playCurlBoing();
            this.lastSoundTime = now;
            window.charRenderer.setExpression('smile', 1.5);
          }
        }
        break;

      case 'straightener':
        if (hs.applyStraightener(x, y, 50)) {
          if (now - this.lastSoundTime > 240) {
            window.salonAudio.playSizzle();
            this.lastSoundTime = now;
          }
        }
        break;

      case 'shampoo':
        hs.applyShampoo(x, y, 60);
        if (now - this.lastSoundTime > 160) {
          window.salonAudio.playBubblePop();
          this.lastSoundTime = now;
          window.charRenderer.setExpression('laugh', 1.5);
        }
        break;

      case 'shower':
        hs.applyShower(x, y, 65);
        break;

      case 'towel':
        hs.applyTowel(x, y, 75);
        if (now - this.lastSoundTime > 200) {
          window.salonAudio.playComb();
          this.lastSoundTime = now;
        }
        break;

      case 'dye-brush':
        if (hs.applyDye(x, y, window.salonUI.currentColor, window.salonUI.isRainbow, window.salonUI.isGlitter, 40)) {
          if (now - this.lastSoundTime > 180) {
            window.salonAudio.playMagicSparkle();
            this.lastSoundTime = now;
            window.charRenderer.setExpression('amazed', 1.5);
          }
        }
        break;

      case 'glitter':
        if (hs.applyDye(x, y, '#ffd700', false, true, 50)) {
          if (now - this.lastSoundTime > 180) {
            window.salonAudio.playMagicSparkle();
            this.lastSoundTime = now;
            window.charRenderer.setExpression('laugh', 2);
          }
        }
        break;
    }
  }

  loop() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    const cr = window.charRenderer;
    const hs = window.hairSystem;
    const scalp = cr.currentChar.scalp;

    // 1. Update Character expressions & head movement
    cr.update(this.mouse);

    // 2. Update Hair strands and physical nodes
    hs.update(scalp.cx, scalp.cy, cr.headAngle, this.dryerWind);

    // 3. Draw Base Hair Silhouette (rich volume under-layer)
    if (!cr.currentChar.isCat) {
      this.ctx.save();
      this.ctx.translate(scalp.cx, scalp.cy);
      this.ctx.rotate(cr.headAngle);
      this.ctx.translate(-scalp.cx, -scalp.cy);
      hs.drawHairBaseSilhouette(this.ctx, scalp.cx, scalp.cy, hs.strands[0]?.color || cr.currentChar.defaultHairColor);
      this.ctx.restore();
    }

    // 4. Draw Hair Back Layer (behind body and face)
    hs.drawLayer(this.ctx, 'back');

    // 5. Draw Character Body & Outfit
    cr.drawBase(this.ctx, this.mouse);

    // 6. Draw Hair Mid Layer (sides)
    hs.drawLayer(this.ctx, 'mid');

    // 7. Draw Character Face, Eyes, Blush, Mouth, Face Stickers
    cr.drawFaceAndFeatures(this.ctx, this.mouse);

    // 8. Draw Hair Front Bangs & Beard
    hs.drawLayer(this.ctx, 'bangs');
    hs.drawLayer(this.ctx, 'beard');

    // 9. Draw Accessories (Tiaras, Glasses, Bows, Earrings)
    cr.drawAccessories(this.ctx);

    // 10. Draw Falling Scraps, Foam Bubbles, Water & Magic Sparkles
    hs.drawParticles(this.ctx);

    // 11. Draw Dryer Wind visual effect if active
    if (this.mouse.isDown && window.salonUI.currentTool === 'dryer') {
      this.drawDryerWindEffect();
    }

    requestAnimationFrame(this.loop);
  }

  drawDryerWindEffect() {
    const x = this.mouse.x;
    const y = this.mouse.y;
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    this.ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const offsetX = (Math.random() - 0.5) * 50;
      const offsetY = (Math.random() - 0.5) * 30;
      this.ctx.beginPath();
      this.ctx.moveTo(x + offsetX, y + offsetY);
      this.ctx.quadraticCurveTo(
        x + offsetX + (Math.random() - 0.5) * 40,
        y + offsetY - 30,
        x + offsetX + (Math.random() - 0.5) * 60,
        y + offsetY - 60
      );
      this.ctx.stroke();
    }
    this.ctx.restore();
  }
}

// Boot up game when DOM is loaded
window.addEventListener('DOMContentLoaded', () => {
  window.salonGame = new SalonGame();
});
