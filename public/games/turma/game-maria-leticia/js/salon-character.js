/* ==========================================================================
   SALÃO DE BELEZA DA MARIA LETÍCIA - MODELOS DE PERSONAGENS & RENDERIZAÇÃO
   Personagens: Maria Letícia, Sofia, Lucas, Princesa Aurora e Gatinho Mingau
   ========================================================================== */

const SALON_CHARACTERS = {
  maria: {
    id: 'maria',
    name: 'Maria Letícia',
    title: 'A Estrela do Salão ⭐',
    avatar: '👧',
    skinColor: '#fcd3b6',
    skinShadow: '#f0b592',
    blushColor: 'rgba(255, 105, 180, 0.45)',
    eyeColor: '#4e8d53', // Verde-esmeralda avelã
    lipColor: '#ff6b9d',
    defaultHairColor: '#6d4c41', // Castanho dourado
    defaultHairLength: 190,
    bangsLength: 65,
    defaultCurl: 0.15,
    outfit: 'dress-pink',
    scalp: { cx: 400, cy: 300, rx: 85, ry: 95, backCount: 48, midCount: 56, bangsCount: 30 }
  },
  sofia: {
    id: 'sofia',
    name: 'Sofia Fashion',
    title: 'Estilosa & Moderna 💜',
    avatar: '👱‍♀️',
    skinColor: '#ffe0bd',
    skinShadow: '#f3c49e',
    blushColor: 'rgba(255, 64, 129, 0.4)',
    eyeColor: '#29b6f6', // Azul celeste
    lipColor: '#e91e63',
    defaultHairColor: '#3e2723', // Castanho escuro
    defaultHairLength: 150,
    bangsLength: 55,
    defaultCurl: 0.0,
    outfit: 'jacket-purple',
    scalp: { cx: 400, cy: 300, rx: 82, ry: 92, backCount: 44, midCount: 50, bangsCount: 26 }
  },
  lucas: {
    id: 'lucas',
    name: 'Lucas Aventureiro',
    title: 'Garoto Radical & Barba 🛹',
    avatar: '👦',
    skinColor: '#f7caa2',
    skinShadow: '#e4aa7e',
    blushColor: 'rgba(255, 138, 128, 0.3)',
    eyeColor: '#5d4037', // Castanho escuro
    lipColor: '#d87a74',
    defaultHairColor: '#212121', // Preto
    defaultHairLength: 110,
    bangsLength: 45,
    defaultCurl: 0.05,
    hasBeard: true,
    outfit: 'shirt-teal',
    scalp: { cx: 400, cy: 300, rx: 85, ry: 95, backCount: 42, midCount: 48, bangsCount: 24 }
  },
  aurora: {
    id: 'aurora',
    name: 'Princesa Aurora',
    title: 'Princesa Real Encantada 👑',
    avatar: '👸',
    skinColor: '#ffebd2',
    skinShadow: '#f8d2b2',
    blushColor: 'rgba(255, 110, 160, 0.45)',
    eyeColor: '#5c6bc0', // Azul real
    lipColor: '#ff4081',
    defaultHairColor: '#ffd54f', // Loiro dourado real
    defaultHairLength: 220,
    bangsLength: 70,
    defaultCurl: 0.25,
    outfit: 'gown-royal',
    scalp: { cx: 400, cy: 300, rx: 85, ry: 95, backCount: 52, midCount: 60, bangsCount: 32 }
  },
  mingau: {
    id: 'mingau',
    name: 'Mingau o Gatinho',
    title: 'Pet Fofinho de Pelagem Branca 🐾',
    avatar: '🐱',
    isCat: true,
    skinColor: '#fdfbfb',
    skinShadow: '#ebe5e8',
    blushColor: 'rgba(255, 150, 190, 0.5)',
    eyeColor: '#00e676', // Olhos verdes felinos
    lipColor: '#ff80ab',
    defaultHairColor: '#ffffff', // Pelagem branca
    defaultHairLength: 95,
    bangsLength: 40,
    defaultCurl: 0.08,
    outfit: 'collar-bell',
    scalp: { cx: 400, cy: 310, rx: 90, ry: 85, backCount: 45, midCount: 55, bangsCount: 28 }
  }
};

class CharacterRenderer {
  constructor() {
    this.currentChar = SALON_CHARACTERS.maria;
    this.headAngle = 0;
    this.targetHeadAngle = 0;
    this.blinkTimer = 0;
    this.isBlinking = false;
    this.expression = 'smile'; // 'smile', 'laugh', 'amazed', 'wink'
    this.expressionTimer = 0;

    // Equipped Accessories & Custom Styling
    this.equipped = {
      tiara: null,       // 'crown-gold', 'cat-ears', 'flower-crown', 'gamer-headset', 'unicorn-horn'
      glasses: null,     // 'heart-pink', 'round-gold', 'star-glasses', 'cat-eye'
      bow: null,         // 'bow-pink', 'clip-star', 'clip-flower', 'clip-butterfly'
      earrings: null,    // 'pearl', 'star-drop', 'hoops'
      faceSticker: null, // 'heart', 'star', 'butterfly'
      lipstick: null,    // custom override color or null
      outfit: 'dress-pink'
    };
  }

  setCharacter(charId) {
    if (SALON_CHARACTERS[charId]) {
      this.currentChar = SALON_CHARACTERS[charId];
      this.equipped.outfit = this.currentChar.outfit;
      this.equipped.lipstick = null;
      this.equipped.faceSticker = null;
      this.equipped.tiara = this.currentChar.id === 'aurora' ? 'crown-gold' : null;
      this.equipped.bow = null;
      this.equipped.glasses = null;
      this.equipped.earrings = null;
    }
  }

  setExpression(expr, durationSec = 2) {
    this.expression = expr;
    this.expressionTimer = durationSec * 60;
  }

  update(mousePos) {
    // Expression countdown
    if (this.expressionTimer > 0) {
      this.expressionTimer--;
      if (this.expressionTimer <= 0) {
        this.expression = 'smile';
      }
    }

    // Blinking logic
    this.blinkTimer++;
    if (this.blinkTimer > 180 + Math.random() * 120) {
      this.isBlinking = true;
      if (this.blinkTimer > 195) {
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    // Smooth head tilt towards cursor
    const cx = this.currentChar.scalp.cx;
    const cy = this.currentChar.scalp.cy;
    const dx = (mousePos.x - cx) / 800;
    this.targetHeadAngle = Math.max(-0.08, Math.min(0.08, dx * 0.15));
    this.headAngle += (this.targetHeadAngle - this.headAngle) * 0.08;
  }

  // Draw the entire character body, face, and accessories
  drawBase(ctx, mousePos) {
    const cx = this.currentChar.scalp.cx;
    const cy = this.currentChar.scalp.cy;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.headAngle);
    ctx.translate(-cx, -cy);

    if (this.currentChar.isCat) {
      this.drawCatBody(ctx, cx, cy);
    } else {
      this.drawHumanBody(ctx, cx, cy);
    }

    ctx.restore();
  }

  drawFaceAndFeatures(ctx, mousePos) {
    const cx = this.currentChar.scalp.cx;
    const cy = this.currentChar.scalp.cy;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.headAngle);
    ctx.translate(-cx, -cy);

    if (this.currentChar.isCat) {
      this.drawCatHead(ctx, cx, cy, mousePos);
    } else {
      this.drawHumanHead(ctx, cx, cy, mousePos);
    }

    // Draw Face Stickers (corações, estrelas, borboleta)
    this.drawFacePaint(ctx, cx, cy);

    ctx.restore();
  }

  drawAccessories(ctx) {
    const cx = this.currentChar.scalp.cx;
    const cy = this.currentChar.scalp.cy;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.headAngle);
    ctx.translate(-cx, -cy);

    // 1. Glasses
    if (this.equipped.glasses) {
      this.drawGlasses(ctx, cx, cy + 5, this.equipped.glasses);
    }

    // 2. Tiaras & Crowns
    if (this.equipped.tiara) {
      this.drawTiara(ctx, cx, cy - 85, this.equipped.tiara);
    }

    // 3. Hair Bows & Clips
    if (this.equipped.bow) {
      this.drawBow(ctx, cx + 55, cy - 65, this.equipped.bow);
    }

    // 4. Earrings
    if (this.equipped.earrings && !this.currentChar.isCat) {
      this.drawEarrings(ctx, cx, cy, this.equipped.earrings);
    }

    ctx.restore();
  }

  // --- Human Body & Outfit ---
  drawHumanBody(ctx, cx, cy) {
    // Neck
    ctx.fillStyle = this.currentChar.skinShadow;
    ctx.beginPath();
    ctx.roundRect(cx - 24, cy + 70, 48, 60, 10);
    ctx.fill();

    // Shoulders & Chest
    ctx.fillStyle = this.getOutfitColor();
    ctx.beginPath();
    ctx.moveTo(cx - 160, cy + 300);
    ctx.quadraticCurveTo(cx - 150, cy + 115, cx - 45, cy + 110);
    ctx.lineTo(cx + 45, cy + 110);
    ctx.quadraticCurveTo(cx + 150, cy + 115, cx + 160, cy + 300);
    ctx.closePath();
    ctx.fill();

    // Collar / neckline decoration
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy + 110, 42, 0, Math.PI);
    ctx.fill();

    // Dress embellishments
    if (this.equipped.outfit === 'dress-pink' || this.equipped.outfit === 'gown-royal') {
      ctx.fillStyle = '#ff80ab';
      ctx.beginPath();
      ctx.arc(cx, cy + 145, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.arc(cx, cy + 175, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  getOutfitColor() {
    switch (this.equipped.outfit) {
      case 'dress-pink': return '#ff4081';
      case 'jacket-purple': return '#7c4dff';
      case 'shirt-teal': return '#00b4d8';
      case 'gown-royal': return '#ba68c8';
      case 'rock-black': return '#212121';
      case 'hoodie-pastel': return '#a7ffeb';
      default: return '#ff4081';
    }
  }

  // --- Human Head & Facial Features ---
  drawHumanHead(ctx, cx, cy, mousePos) {
    // Ears
    ctx.fillStyle = this.currentChar.skinColor;
    ctx.beginPath();
    ctx.arc(cx - 86, cy + 5, 18, 0, Math.PI * 2); // Left ear
    ctx.arc(cx + 86, cy + 5, 18, 0, Math.PI * 2); // Right ear
    ctx.fill();
    ctx.fillStyle = this.currentChar.skinShadow;
    ctx.beginPath();
    ctx.arc(cx - 86, cy + 5, 10, 0, Math.PI * 2);
    ctx.arc(cx + 86, cy + 5, 10, 0, Math.PI * 2);
    ctx.fill();

    // Head Base Oval
    ctx.fillStyle = this.currentChar.skinColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 84, 98, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheeks & Blush
    ctx.fillStyle = this.currentChar.blushColor;
    ctx.beginPath();
    ctx.ellipse(cx - 48, cy + 22, 20, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 48, cy + 22, 20, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows
    ctx.strokeStyle = this.currentChar.defaultHairColor;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const browTilt = this.expression === 'amazed' ? -6 : (this.expression === 'laugh' ? 2 : 0);
    ctx.moveTo(cx - 58, cy - 26 + browTilt);
    ctx.quadraticCurveTo(cx - 38, cy - 36 + browTilt, cx - 18, cy - 28 + browTilt);
    ctx.moveTo(cx + 18, cy - 28 + browTilt);
    ctx.quadraticCurveTo(cx + 38, cy - 36 + browTilt, cx + 58, cy - 26 + browTilt);
    ctx.stroke();

    // Eyes
    this.drawEye(ctx, cx - 38, cy - 2, mousePos, this.isBlinking);
    this.drawEye(ctx, cx + 38, cy - 2, mousePos, this.isBlinking || this.expression === 'wink');

    // Nose
    ctx.fillStyle = this.currentChar.skinShadow;
    ctx.beginPath();
    ctx.arc(cx, cy + 18, 4.5, 0, Math.PI);
    ctx.fill();

    // Mouth & Lips
    this.drawMouth(ctx, cx, cy + 45);
  }

  drawEye(ctx, eyeX, eyeY, mousePos, isClosed) {
    ctx.save();

    if (isClosed) {
      // Closed eye / happy wink curve
      ctx.strokeStyle = '#2c1830';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 14, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();

      // Cute eyelashes
      ctx.beginPath();
      ctx.moveTo(eyeX - 8, eyeY + 12);
      ctx.lineTo(eyeX - 12, eyeY + 17);
      ctx.moveTo(eyeX + 8, eyeY + 12);
      ctx.lineTo(eyeX + 12, eyeY + 17);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Eye white base
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil look vector
    const dx = mousePos.x - eyeX;
    const dy = mousePos.y - eyeY;
    const dist = Math.hypot(dx, dy) || 1;
    const maxLook = 6.5;
    const px = eyeX + (dx / dist) * Math.min(dist * 0.05, maxLook);
    const py = eyeY + (dy / dist) * Math.min(dist * 0.05, maxLook);

    // Iris
    ctx.fillStyle = this.currentChar.eyeColor;
    ctx.beginPath();
    ctx.arc(px, py, 11, 0, Math.PI * 2);
    ctx.fill();

    // Dark pupil
    ctx.fillStyle = '#1a1020';
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // Sparkle highlights (anime style)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px - 3.5, py - 3.5, 3.5, 0, Math.PI * 2);
    ctx.arc(px + 3, py + 3, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Eyelash line on top
    ctx.strokeStyle = '#2c1830';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 19, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    // Flirty eyelashes
    ctx.beginPath();
    ctx.moveTo(eyeX + (eyeX > 400 ? 15 : -15), eyeY - 14);
    ctx.lineTo(eyeX + (eyeX > 400 ? 23 : -23), eyeY - 20);
    ctx.stroke();

    ctx.restore();
  }

  drawMouth(ctx, mouthX, mouthY) {
    ctx.save();
    const lipCol = this.equipped.lipstick || this.currentChar.lipColor;

    if (this.expression === 'laugh') {
      // Big open happy laugh mouth
      ctx.fillStyle = '#880e4f';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY, 18, 0, Math.PI);
      ctx.fill();

      // White teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.rect(mouthX - 12, mouthY, 24, 6);
      ctx.fill();

      // Cute tongue
      ctx.fillStyle = '#ff80ab';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 14, 10, Math.PI, 0);
      ctx.fill();

      // Lip outline
      ctx.strokeStyle = lipCol;
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (this.expression === 'amazed') {
      // "Ooooh!" round mouth
      ctx.fillStyle = '#880e4f';
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + 3, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = lipCol;
      ctx.lineWidth = 3;
      ctx.stroke();
    } else {
      // Charming sweet smile with glossy lips
      ctx.strokeStyle = lipCol;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY - 4, 16, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();

      // Gloss highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(mouthX, mouthY + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Cat Body & Head (Mingau) ---
  drawCatBody(ctx, cx, cy) {
    // White fluffy cat chest
    ctx.fillStyle = this.currentChar.skinColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 200, 110, 130, 0, 0, Math.PI * 2);
    ctx.fill();

    // Collar with golden bell
    ctx.fillStyle = '#ff4081';
    ctx.beginPath();
    ctx.roundRect(cx - 50, cy + 90, 100, 16, 8);
    ctx.fill();

    // Bell
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(cx, cy + 105, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b78103';
    ctx.beginPath();
    ctx.arc(cx, cy + 107, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawCatHead(ctx, cx, cy, mousePos) {
    // Cat Pointy Ears
    ctx.fillStyle = this.currentChar.skinColor;
    ctx.beginPath();
    // Left ear
    ctx.moveTo(cx - 75, cy - 40);
    ctx.lineTo(cx - 95, cy - 130);
    ctx.lineTo(cx - 30, cy - 70);
    ctx.closePath();
    ctx.fill();
    // Right ear
    ctx.moveTo(cx + 75, cy - 40);
    ctx.lineTo(cx + 95, cy - 130);
    ctx.lineTo(cx + 30, cy - 70);
    ctx.closePath();
    ctx.fill();

    // Inner pink ears
    ctx.fillStyle = '#ffb2d9';
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy - 45);
    ctx.lineTo(cx - 88, cy - 118);
    ctx.lineTo(cx - 38, cy - 72);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 70, cy - 45);
    ctx.lineTo(cx + 88, cy - 118);
    ctx.lineTo(cx + 38, cy - 72);
    ctx.closePath();
    ctx.fill();

    // Fluffy Head Base
    ctx.fillStyle = this.currentChar.skinColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 92, 82, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pink Blush Cheeks
    ctx.fillStyle = this.currentChar.blushColor;
    ctx.beginPath();
    ctx.ellipse(cx - 52, cy + 16, 18, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 52, cy + 16, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cat Big Eyes
    this.drawEye(ctx, cx - 40, cy - 8, mousePos, this.isBlinking);
    this.drawEye(ctx, cx + 40, cy - 8, mousePos, this.isBlinking);

    // Pink Triangle Nose
    ctx.fillStyle = '#ff80ab';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 18);
    ctx.lineTo(cx - 7, cy + 10);
    ctx.lineTo(cx + 7, cy + 10);
    ctx.closePath();
    ctx.fill();

    // Cute Kitty Mouth ( :3 )
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - 8, cy + 22, 8, 0, Math.PI * 0.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 22, 8, Math.PI * 0.15, Math.PI);
    ctx.stroke();

    // Whiskers
    ctx.strokeStyle = '#8d6e63';
    ctx.lineWidth = 2;
    // Left
    ctx.beginPath();
    ctx.moveTo(cx - 40, cy + 14);
    ctx.lineTo(cx - 95, cy + 10);
    ctx.moveTo(cx - 40, cy + 20);
    ctx.lineTo(cx - 95, cy + 24);
    ctx.moveTo(cx - 40, cy + 26);
    ctx.lineTo(cx - 92, cy + 38);
    // Right
    ctx.moveTo(cx + 40, cy + 14);
    ctx.lineTo(cx + 95, cy + 10);
    ctx.moveTo(cx + 40, cy + 20);
    ctx.lineTo(cx + 95, cy + 24);
    ctx.moveTo(cx + 40, cy + 26);
    ctx.lineTo(cx + 92, cy + 38);
    ctx.stroke();
  }

  // --- Face Paint / Stickers ---
  drawFacePaint(ctx, cx, cy) {
    if (!this.equipped.faceSticker) return;

    ctx.save();
    const stX = cx + 50;
    const stY = cy + 24;

    if (this.equipped.faceSticker === 'heart') {
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(stX - 4, stY - 4, 6, 0, Math.PI * 2);
      ctx.arc(stX + 4, stY - 4, 6, 0, Math.PI * 2);
      ctx.moveTo(stX - 10, stY - 2);
      ctx.lineTo(stX, stY + 9);
      ctx.lineTo(stX + 10, stY - 2);
      ctx.fill();
    } else if (this.equipped.faceSticker === 'star') {
      ctx.fillStyle = '#ffd600';
      ctx.beginPath();
      ctx.arc(stX, stY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(stX - 2, stY - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.equipped.faceSticker === 'butterfly') {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.ellipse(stX - 6, stY - 4, 7, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(stX + 6, stY - 4, 7, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c4dff';
      ctx.beginPath();
      ctx.ellipse(stX - 4, stY + 4, 5, 3.5, 0.3, 0, Math.PI * 2);
      ctx.ellipse(stX + 4, stY + 4, 5, 3.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Accessories: Glasses ---
  drawGlasses(ctx, x, y, type) {
    ctx.save();
    ctx.lineWidth = 4;

    if (type === 'heart-pink') {
      ctx.strokeStyle = '#ff4081';
      ctx.fillStyle = 'rgba(255, 64, 129, 0.25)';
      [-36, 36].forEach(gx => {
        ctx.beginPath();
        ctx.arc(x + gx - 10, y - 5, 12, 0, Math.PI * 2);
        ctx.arc(x + gx + 10, y - 5, 12, 0, Math.PI * 2);
        ctx.moveTo(x + gx - 21, y - 2);
        ctx.lineTo(x + gx, y + 20);
        ctx.lineTo(x + gx + 21, y - 2);
        ctx.fill();
        ctx.stroke();
      });
      // Bridge
      ctx.beginPath();
      ctx.moveTo(x - 14, y);
      ctx.lineTo(x + 14, y);
      ctx.stroke();
    } else if (type === 'round-gold') {
      ctx.strokeStyle = '#ffd700';
      ctx.fillStyle = 'rgba(255, 235, 59, 0.18)';
      [-38, 38].forEach(gx => {
        ctx.beginPath();
        ctx.arc(x + gx, y + 2, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(x - 16, y + 2);
      ctx.lineTo(x + 16, y + 2);
      ctx.stroke();
    } else if (type === 'star-glasses') {
      ctx.strokeStyle = '#7c4dff';
      ctx.fillStyle = 'rgba(124, 77, 255, 0.3)';
      [-38, 38].forEach(gx => {
        ctx.beginPath();
        ctx.arc(x + gx, y + 2, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.moveTo(x - 18, y + 2);
      ctx.lineTo(x + 18, y + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // --- Accessories: Tiaras & Crowns ---
  drawTiara(ctx, x, y, type) {
    ctx.save();
    if (type === 'crown-gold') {
      // Royal golden crown
      ctx.fillStyle = '#ffd700';
      ctx.strokeStyle = '#f57f17';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 45, y + 20);
      ctx.lineTo(x - 45, y - 10);
      ctx.lineTo(x - 22, y + 5);
      ctx.lineTo(x, y - 28); // center peak
      ctx.lineTo(x + 22, y + 5);
      ctx.lineTo(x + 45, y - 10);
      ctx.lineTo(x + 45, y + 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Jewels
      ctx.fillStyle = '#ff1744'; // Ruby center
      ctx.beginPath();
      ctx.arc(x, y - 8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#00e5ff'; // Sapphires
      ctx.beginPath();
      ctx.arc(x - 22, y + 10, 4.5, 0, Math.PI * 2);
      ctx.arc(x + 22, y + 10, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'cat-ears') {
      // Cute cat ears headband
      ctx.strokeStyle = '#212121';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y + 25, 65, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Pink ears
      ctx.fillStyle = '#ff4081';
      ctx.beginPath();
      ctx.moveTo(x - 55, y + 5);
      ctx.lineTo(x - 65, y - 35);
      ctx.lineTo(x - 25, y - 12);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x + 55, y + 5);
      ctx.lineTo(x + 65, y - 35);
      ctx.lineTo(x + 25, y - 12);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'flower-crown') {
      // Floral spring wreath
      const flowers = ['#ff4081', '#ffeb3b', '#00e676', '#7c4dff', '#ff9100'];
      for (let i = 0; i < 7; i++) {
        const fx = x - 55 + i * 18;
        const fy = y + 15 + Math.sin((i / 6) * Math.PI) * -12;
        ctx.fillStyle = flowers[i % flowers.length];
        ctx.beginPath();
        ctx.arc(fx, fy, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(fx, fy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (type === 'gamer-headset') {
      // Cute cat gamer headphones
      ctx.strokeStyle = '#ff4081';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(x, y + 20, 80, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Earcups
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#ff4081';
      ctx.lineWidth = 4;
      [-78, 78].forEach(hx => {
        ctx.beginPath();
        ctx.roundRect(x + hx - 14, y + 80, 28, 48, 14);
        ctx.fill();
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  // --- Accessories: Bows & Clips ---
  drawBow(ctx, x, y, type) {
    ctx.save();
    if (type === 'bow-pink') {
      ctx.fillStyle = '#ff4081';
      ctx.beginPath();
      // Left loop
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x - 30, y - 25, x - 30, y + 25, x, y);
      // Right loop
      ctx.bezierCurveTo(x + 30, y - 25, x + 30, y + 25, x, y);
      ctx.fill();

      // Center knot
      ctx.fillStyle = '#d81b60';
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'clip-star') {
      ctx.fillStyle = '#ffd600';
      ctx.beginPath();
      ctx.arc(x, y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x - 4, y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'clip-butterfly') {
      ctx.fillStyle = '#b388ff';
      ctx.beginPath();
      ctx.ellipse(x - 10, y - 6, 12, 8, -0.3, 0, Math.PI * 2);
      ctx.ellipse(x + 10, y - 6, 12, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7c4dff';
      ctx.beginPath();
      ctx.roundRect(x - 3, y - 10, 6, 20, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  // --- Accessories: Earrings ---
  drawEarrings(ctx, cx, cy, type) {
    ctx.save();
    [-86, 86].forEach(ex => {
      if (type === 'pearl') {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0,0,0,0.2)';
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(cx + ex, cy + 22, 6, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'star-drop') {
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx + ex, cy + 18);
        ctx.lineTo(cx + ex, cy + 30);
        ctx.stroke();

        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(cx + ex, cy + 32, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }
}

// Global instance
window.charRenderer = new CharacterRenderer();
