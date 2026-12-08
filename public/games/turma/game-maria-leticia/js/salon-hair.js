/* ==========================================================================
   SALÃO DE BELEZA DA MARIA LETÍCIA - MOTOR DE CABELOS & FÍSICA DE MECHAS
   Simulação aprimorada de mechas, textura volumosa, brilho e camadas naturais
   ========================================================================== */

class HairStrand {
  constructor(rootX, rootY, angle, length, color, layer = 'mid', width = 5.0) {
    this.rootX = rootX;
    this.rootY = rootY;
    this.angle = angle;
    this.maxLength = 320;
    this.minLength = 12;
    this.currentLength = length;
    this.initialLength = length;
    this.color = color;
    this.originalColor = color;
    this.layer = layer; // 'back', 'mid', 'crown', 'bangs', 'beard'
    this.curliness = 0.0;
    this.curlFrequency = 0.35;
    this.wetness = 0.0;
    this.foam = 0.0;
    this.glitterParticles = [];
    this.width = width;
    
    // Nodes along the strand
    this.numSegments = Math.max(6, Math.floor(length / 12));
    this.nodes = [];
    this.initNodes();
  }

  initNodes() {
    this.nodes = [];
    const segLen = this.currentLength / this.numSegments;
    let cx = this.rootX;
    let cy = this.rootY;

    for (let i = 0; i <= this.numSegments; i++) {
      this.nodes.push({
        x: cx,
        y: cy,
        ox: cx,
        oy: cy,
        vx: 0,
        vy: 0,
        color: this.color
      });
      cx += Math.cos(this.angle) * segLen;
      cy += Math.sin(this.angle) * segLen;
    }
  }

  update(headX, headY, headAngle = 0, windForce = { x: 0, y: 0 }) {
    if (this.nodes.length === 0) return;

    // Anchor first node to dynamic head position & rotation
    const cosH = Math.cos(headAngle);
    const sinH = Math.sin(headAngle);
    const relX = this.rootX - headX;
    const relY = this.rootY - headY;
    const actualRootX = headX + (relX * cosH - relY * sinH);
    const actualRootY = headY + (relX * sinH + relY * cosH);

    this.nodes[0].x = actualRootX;
    this.nodes[0].y = actualRootY;

    const gravity = 0.32 + (this.wetness * 0.28);
    const damping = 0.86;
    const segLen = Math.max(1, this.currentLength / this.numSegments);

    // Verlet integration
    for (let i = 1; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      let vx = (node.x - node.ox) * damping + windForce.x;
      let vy = (node.y - node.oy) * damping + gravity + windForce.y;

      // Soft natural swaying
      vx += Math.sin(Date.now() * 0.0025 + i * 0.4) * 0.035;

      node.ox = node.x;
      node.oy = node.y;
      node.x += vx;
      node.y += vy;
    }

    // Spring relaxation constraints
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < this.nodes.length - 1; i++) {
        const n1 = this.nodes[i];
        const n2 = this.nodes[i + 1];

        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        const diff = (dist - segLen) / dist;

        if (i === 0) {
          n2.x -= dx * diff;
          n2.y -= dy * diff;
        } else {
          n1.x += dx * diff * 0.45;
          n1.y += dy * diff * 0.45;
          n2.x -= dx * diff * 0.55;
          n2.y -= dy * diff * 0.55;
        }
      }
    }
  }

  // Cut strand at given position
  cutAt(x, y, cutRadius = 26) {
    if (this.currentLength <= this.minLength) return null;

    for (let i = 1; i < this.nodes.length; i++) {
      const n = this.nodes[i];
      const d = Math.hypot(n.x - x, n.y - y);

      if (d < cutRadius) {
        const fraction = i / this.numSegments;
        const newLength = Math.max(this.minLength, this.currentLength * fraction);
        
        // Scrap that falls down
        const fallingHair = {
          points: this.nodes.slice(i).map(nd => ({ x: nd.x, y: nd.y })),
          vx: (Math.random() - 0.5) * 3.5,
          vy: 1 + Math.random() * 2,
          rot: (Math.random() - 0.5) * 0.15,
          angle: 0,
          color: this.color,
          alpha: 1.0,
          width: this.width
        };

        this.currentLength = newLength;
        this.nodes = this.nodes.slice(0, i + 1);
        this.numSegments = Math.max(3, i);
        return fallingHair;
      }
    }
    return null;
  }

  // Shave close to root
  shaveAt(x, y, shaveRadius = 32) {
    const rootDist = Math.hypot(this.nodes[0].x - x, this.nodes[0].y - y);
    if (rootDist < shaveRadius) {
      if (this.currentLength > this.minLength + 2) {
        const scrap = {
          points: this.nodes.map(nd => ({ x: nd.x, y: nd.y })),
          vx: (Math.random() - 0.5) * 4,
          vy: 2 + Math.random() * 2,
          rot: (Math.random() - 0.5) * 0.2,
          angle: 0,
          color: this.color,
          alpha: 1.0,
          width: this.width
        };
        this.currentLength = this.minLength;
        this.numSegments = 3;
        this.nodes = this.nodes.slice(0, 4);
        return scrap;
      }
    }
    return null;
  }

  // Grow hair longer
  grow(amount = 18) {
    if (this.currentLength >= this.maxLength) return false;
    this.currentLength = Math.min(this.maxLength, this.currentLength + amount);
    
    const targetSegments = Math.min(24, Math.max(4, Math.floor(this.currentLength / 12)));
    while (this.nodes.length <= targetSegments) {
      const last = this.nodes[this.nodes.length - 1];
      const prev = this.nodes[this.nodes.length - 2] || last;
      const dx = last.x - prev.x;
      const dy = last.y - prev.y;
      this.nodes.push({
        x: last.x + dx,
        y: last.y + dy,
        ox: last.x + dx,
        oy: last.y + dy,
        vx: 0,
        vy: 0,
        color: this.color
      });
    }
    this.numSegments = this.nodes.length - 1;
    return true;
  }

  // Curl
  curl(intensity = 0.22) {
    this.curliness = Math.min(1.0, this.curliness + intensity);
  }

  // Straighten
  straighten(intensity = 0.3) {
    this.curliness = Math.max(0.0, this.curliness - intensity);
  }

  // Comb
  comb(dragX, dragY, targetAngle) {
    for (let i = 1; i < this.nodes.length; i++) {
      this.nodes[i].x += dragX * (i / this.nodes.length) * 0.55;
      this.nodes[i].y += dragY * (i / this.nodes.length) * 0.55;
    }
  }

  // Dye
  dye(newColor, isRainbow = false, isGlitter = false) {
    if (isGlitter) {
      if (this.glitterParticles.length < 5) {
        this.glitterParticles.push({
          segment: Math.floor(Math.random() * (this.nodes.length - 1)) + 1,
          size: 3 + Math.random() * 4,
          color: ['#ffd700', '#ff80ab', '#80d8ff', '#ffffff', '#b388ff'][Math.floor(Math.random() * 5)],
          phase: Math.random() * Math.PI * 2
        });
      }
      return;
    }

    if (isRainbow) {
      const rainbowColors = ['#ff1744', '#ff9100', '#ffea00', '#00e676', '#00b0ff', '#d500f9'];
      this.color = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];
    } else {
      this.color = newColor;
    }

    this.nodes.forEach(n => n.color = this.color);
  }

  draw(ctx) {
    if (this.nodes.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let renderColor = this.color;
    if (this.wetness > 0.4) {
      ctx.shadowBlur = 4;
      ctx.shadowColor = 'rgba(0, 180, 255, 0.4)';
    }

    ctx.strokeStyle = renderColor;
    ctx.lineWidth = this.width * (this.wetness > 0.5 ? 0.8 : 1.0);

    ctx.beginPath();
    ctx.moveTo(this.nodes[0].x, this.nodes[0].y);

    if (this.curliness > 0.08) {
      // Bouncy wavy / curly curve
      for (let i = 1; i < this.nodes.length; i++) {
        const prev = this.nodes[i - 1];
        const curr = this.nodes[i];
        const normalX = -(curr.y - prev.y);
        const normalY = (curr.x - prev.x);
        const normLen = Math.hypot(normalX, normalY) || 1;
        const wave = Math.sin(i * 1.3 + Date.now() * 0.003) * (this.curliness * 15);

        const cx = curr.x + (normalX / normLen) * wave;
        const cy = curr.y + (normalY / normLen) * wave;

        ctx.lineTo(cx, cy);
      }
    } else {
      // Natural smooth hair flow
      for (let i = 1; i < this.nodes.length - 1; i++) {
        const xc = (this.nodes[i].x + this.nodes[i + 1].x) / 2;
        const yc = (this.nodes[i].y + this.nodes[i + 1].y) / 2;
        ctx.quadraticCurveTo(this.nodes[i].x, this.nodes[i].y, xc, yc);
      }
      const last = this.nodes[this.nodes.length - 1];
      ctx.lineTo(last.x, last.y);
    }
    ctx.stroke();

    // Shampoo foam on strand
    if (this.foam > 0.05) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.strokeStyle = 'rgba(255, 210, 235, 0.7)';
      ctx.lineWidth = 1;

      const bubbleCount = Math.floor(this.nodes.length * this.foam * 0.55);
      for (let b = 0; b < bubbleCount; b++) {
        const nodeIdx = Math.floor(Math.random() * (this.nodes.length - 1)) + 1;
        const node = this.nodes[nodeIdx];
        const r = 3 + (b % 4) * 2;
        ctx.beginPath();
        ctx.arc(node.x + (b % 3 - 1) * 3, node.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Glitter stars
    if (this.glitterParticles.length > 0) {
      this.glitterParticles.forEach(p => {
        const n = this.nodes[Math.min(p.segment, this.nodes.length - 1)];
        if (!n) return;
        const shimmer = 0.5 + 0.5 * Math.sin(Date.now() * 0.008 + p.phase);
        ctx.fillStyle = p.color;
        const cx = n.x;
        const cy = n.y;
        const r = p.size * shimmer;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx - r * 1.5, cy);
        ctx.lineTo(cx + r * 1.5, cy);
        ctx.moveTo(cx, cy - r * 1.5);
        ctx.lineTo(cx, cy + r * 1.5);
        ctx.stroke();
      });
    }

    ctx.restore();
  }
}

class HairSystem {
  constructor() {
    this.strands = [];
    this.fallingScraps = [];
    this.bubbleParticles = [];
    this.waterParticles = [];
    this.magicSparkles = [];
  }

  // Adjust brightness of hex color for natural hair depth
  shadeColor(color, percent) {
    if (!color.startsWith('#')) return color;
    let num = parseInt(color.slice(1), 16);
    let r = (num >> 16) + percent;
    let g = ((num >> 8) & 0x00FF) + percent;
    let b = (num & 0x0000FF) + percent;
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));
    return `#${(g | (r << 8) | (b << 16)).toString(16).padStart(6, '0')}`;
  }

  // Build full, thick, layered, beautiful hairstyle
  buildCharacterHair(characterDef) {
    this.strands = [];
    this.fallingScraps = [];
    this.bubbleParticles = [];
    this.waterParticles = [];

    const scalp = characterDef.scalp;
    const baseColor = characterDef.defaultHairColor;
    const initialLen = characterDef.defaultHairLength || 190;
    const curl = characterDef.defaultCurl || 0.0;

    // 1. Back Layer Strands (thick cascading curtain behind body)
    const backCount = 60;
    for (let i = 0; i < backCount; i++) {
      const t = i / (backCount - 1);
      const angle = Math.PI * 0.05 + t * (Math.PI * 0.9);
      const rx = scalp.cx + Math.cos(angle) * (scalp.rx - 2);
      const ry = scalp.cy - Math.sin(angle) * (scalp.ry - 8);
      const downAngle = Math.PI * 0.5 + (t - 0.5) * 0.4;
      const strandLen = initialLen + Math.sin(t * Math.PI) * 35 + (Math.random() * 12 - 6);
      
      const toneOffset = (i % 4 - 2) * 8;
      const col = this.shadeColor(baseColor, toneOffset - 10);
      const strand = new HairStrand(rx, ry, downAngle, strandLen, col, 'back', 5.5);
      strand.curliness = curl;
      this.strands.push(strand);
    }

    // 2. Crown & Side Strands (voluminous mid layer framing the head)
    const midCount = 70;
    for (let i = 0; i < midCount; i++) {
      const t = i / (midCount - 1);
      const angle = Math.PI * 0.02 + t * (Math.PI * 0.96);
      const rx = scalp.cx + Math.cos(angle) * (scalp.rx + 2);
      const ry = scalp.cy - Math.sin(angle) * (scalp.ry + 2);
      const downAngle = Math.PI * 0.5 + (t - 0.5) * 0.55;
      const strandLen = initialLen + (Math.sin(t * Math.PI) * 20) + (Math.random() * 10 - 5);
      
      const toneOffset = (i % 5 - 2) * 10;
      const col = this.shadeColor(baseColor, toneOffset);
      const strand = new HairStrand(rx, ry, downAngle, strandLen, col, 'mid', 5.2);
      strand.curliness = curl;
      this.strands.push(strand);
    }

    // 3. Bangs / Fringe (beautiful soft, curved face-framing fringe)
    const bangsCount = 38;
    const bangsLen = characterDef.bangsLength || 70;
    for (let i = 0; i < bangsCount; i++) {
      const t = i / (bangsCount - 1); // 0 to 1 across forehead
      // Arched root across forehead
      const arcAngle = Math.PI * 0.22 + t * (Math.PI * 0.56);
      const rx = scalp.cx + Math.cos(arcAngle) * (scalp.rx - 10);
      const ry = scalp.cy - Math.sin(arcAngle) * (scalp.ry - 10);

      // Natural flare: bangs curve slightly outward towards sides
      const flare = (t - 0.5) * 0.35;
      const downAngle = Math.PI * 0.5 + flare;

      // Soft curved length: longer on sides to frame cheekbones, cute arch in middle
      const sideFactor = Math.abs(t - 0.5) * 2; // 0 in center, 1 at edges
      const curLen = bangsLen + (sideFactor * 28) + (Math.random() * 6 - 3);

      const toneOffset = (i % 3 - 1) * 8;
      const col = this.shadeColor(baseColor, toneOffset + 8);
      const strand = new HairStrand(rx, ry, downAngle, curLen, col, 'bangs', 4.8);
      strand.curliness = curl * 0.4;
      this.strands.push(strand);
    }

    // 4. Beard / Mustache (Lucas)
    if (characterDef.hasBeard) {
      const beardCount = 32;
      const beardLen = 48;
      for (let i = 0; i < beardCount; i++) {
        const t = i / (beardCount - 1);
        const bx = scalp.cx - 45 + t * 90;
        const by = scalp.cy + 85 + Math.abs(t - 0.5) * 18;
        const strand = new HairStrand(bx, by, Math.PI * 0.5 + (t - 0.5) * 0.25, beardLen, baseColor, 'beard', 4.5);
        this.strands.push(strand);
      }
    }
  }

  update(headX, headY, headAngle = 0, windForce = { x: 0, y: 0 }) {
    for (let s of this.strands) {
      s.update(headX, headY, headAngle, windForce);
    }

    // Falling cut hair
    for (let i = this.fallingScraps.length - 1; i >= 0; i--) {
      const scrap = this.fallingScraps[i];
      scrap.vy += 0.35;
      scrap.angle += scrap.rot;
      for (let pt of scrap.points) {
        pt.x += scrap.vx;
        pt.y += scrap.vy;
      }
      scrap.alpha -= 0.015;
      if (scrap.alpha <= 0 || scrap.points[0]?.y > 800) {
        this.fallingScraps.splice(i, 1);
      }
    }

    // Soap bubbles
    for (let i = this.bubbleParticles.length - 1; i >= 0; i--) {
      const b = this.bubbleParticles[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy -= 0.02;
      b.life -= 0.012;
      if (b.life <= 0) {
        this.bubbleParticles.splice(i, 1);
      }
    }

    // Water drops
    for (let i = this.waterParticles.length - 1; i >= 0; i--) {
      const w = this.waterParticles[i];
      w.x += w.vx;
      w.y += w.vy;
      w.vy += 0.4;
      w.life -= 0.025;
      if (w.life <= 0 || w.y > 750) {
        this.waterParticles.splice(i, 1);
      }
    }

    // Magic sparkles
    for (let i = this.magicSparkles.length - 1; i >= 0; i--) {
      const sp = this.magicSparkles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.size *= 0.96;
      sp.rot += 0.05;
      sp.life -= 0.02;
      if (sp.life <= 0) {
        this.magicSparkles.splice(i, 1);
      }
    }
  }

  // Draw base hair cap (volumetric under-layer so scalp is never bare)
  drawHairBaseSilhouette(ctx, cx, cy, hairColor) {
    ctx.save();
    ctx.fillStyle = hairColor;

    // Voluminous crown & sides cap behind face
    ctx.beginPath();
    ctx.ellipse(cx, cy - 10, 102, 108, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft highlight shine arc on crown
    ctx.strokeStyle = this.shadeColor(hairColor, 35);
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy - 35, 76, Math.PI * 1.25, Math.PI * 1.75);
    ctx.stroke();

    ctx.restore();
  }

  drawLayer(ctx, layerName) {
    for (let s of this.strands) {
      if (s.layer === layerName) {
        s.draw(ctx);
      }
    }
  }

  drawParticles(ctx) {
    // Cut scraps
    for (let scrap of this.fallingScraps) {
      if (scrap.points.length < 2) continue;
      ctx.save();
      ctx.globalAlpha = scrap.alpha;
      ctx.strokeStyle = scrap.color;
      ctx.lineWidth = scrap.width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(scrap.points[0].x, scrap.points[0].y);
      for (let j = 1; j < scrap.points.length; j++) {
        ctx.lineTo(scrap.points[j].x, scrap.points[j].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Bubbles
    for (let b of this.bubbleParticles) {
      ctx.save();
      ctx.globalAlpha = b.life * 0.85;
      ctx.fillStyle = b.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x - b.radius * 0.35, b.y - b.radius * 0.35, b.radius * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Water
    for (let w of this.waterParticles) {
      ctx.save();
      ctx.globalAlpha = w.life * 0.7;
      ctx.fillStyle = '#4fc3f7';
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sparkles
    for (let sp of this.magicSparkles) {
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      ctx.translate(sp.x, sp.y);
      ctx.rotate(sp.rot);
      ctx.beginPath();
      for (let s = 0; s < 4; s++) {
        ctx.rotate(Math.PI / 2);
        ctx.lineTo(sp.size, 0);
        ctx.lineTo(sp.size * 0.3, sp.size * 0.3);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // --- Tools ---

  cut(x, y, radius = 26) {
    let didCut = false;
    for (let s of this.strands) {
      const scrap = s.cutAt(x, y, radius);
      if (scrap) {
        this.fallingScraps.push(scrap);
        didCut = true;
      }
    }
    return didCut;
  }

  shave(x, y, radius = 32) {
    let didShave = false;
    for (let s of this.strands) {
      const scrap = s.shaveAt(x, y, radius);
      if (scrap) {
        this.fallingScraps.push(scrap);
        didShave = true;
      }
    }
    return didShave;
  }

  applyGrowTonic(x, y, radius = 60) {
    let grewAny = false;
    for (let s of this.strands) {
      const d = Math.hypot(s.nodes[s.nodes.length - 1]?.x - x, s.nodes[s.nodes.length - 1]?.y - y);
      const rootD = Math.hypot(s.rootX - x, s.rootY - y);
      if (d < radius || rootD < radius) {
        if (s.grow(18)) {
          grewAny = true;
        }
      }
    }

    if (grewAny) {
      for (let i = 0; i < 5; i++) {
        this.magicSparkles.push({
          x: x + (Math.random() - 0.5) * 45,
          y: y + (Math.random() - 0.5) * 45,
          vx: (Math.random() - 0.5) * 2,
          vy: -1 - Math.random() * 2,
          size: 7 + Math.random() * 6,
          rot: Math.random() * Math.PI,
          life: 1.0,
          color: ['#ff4081', '#7c4dff', '#ffd54f', '#00e676', '#00e5ff'][Math.floor(Math.random() * 5)]
        });
      }
    }
    return grewAny;
  }

  applyCurler(x, y, radius = 45) {
    let curled = false;
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.curl(0.2);
          curled = true;
          break;
        }
      }
    }
    return curled;
  }

  applyStraightener(x, y, radius = 45) {
    let straightened = false;
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.straighten(0.3);
          straightened = true;
          break;
        }
      }
    }
    return straightened;
  }

  applyComb(x, y, dx, dy, radius = 55) {
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.comb(dx, dy, Math.atan2(dy, dx));
          break;
        }
      }
    }
  }

  applyDryer(x, y, windVec, radius = 110) {
    for (let s of this.strands) {
      for (let n of s.nodes) {
        const dist = Math.hypot(n.x - x, n.y - y);
        if (dist < radius) {
          const power = (1 - dist / radius) * 6;
          n.x += windVec.x * power;
          n.y += windVec.y * power;
          s.wetness = Math.max(0, s.wetness - 0.015);
          s.foam = Math.max(0, s.foam - 0.02);
          break;
        }
      }
    }
  }

  applyDye(x, y, color, isRainbow = false, isGlitter = false, radius = 45) {
    let dyed = false;
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.dye(color, isRainbow, isGlitter);
          dyed = true;
          break;
        }
      }
    }
    return dyed;
  }

  dyeAll(color, isRainbow = false) {
    for (let s of this.strands) {
      s.dye(color, isRainbow, false);
    }
  }

  applyShampoo(x, y, radius = 55) {
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.foam = Math.min(1.0, s.foam + 0.12);
          break;
        }
      }
    }
    for (let i = 0; i < 3; i++) {
      this.bubbleParticles.push({
        x: x + (Math.random() - 0.5) * 35,
        y: y + (Math.random() - 0.5) * 35,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -0.5 - Math.random() * 1.5,
        radius: 6 + Math.random() * 8,
        color: ['rgba(255, 235, 245, 0.85)', 'rgba(230, 245, 255, 0.85)', 'rgba(255, 255, 255, 0.9)'][Math.floor(Math.random() * 3)],
        life: 1.0
      });
    }
  }

  applyShower(x, y, radius = 65) {
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.foam = Math.max(0, s.foam - 0.08);
          s.wetness = Math.min(1.0, s.wetness + 0.15);
          break;
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      this.waterParticles.push({
        x: x + (Math.random() - 0.5) * 40,
        y: y + Math.random() * 15,
        vx: (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 4,
        size: 2.5 + Math.random() * 2.5,
        life: 1.0
      });
    }
  }

  applyTowel(x, y, radius = 70) {
    for (let s of this.strands) {
      for (let n of s.nodes) {
        if (Math.hypot(n.x - x, n.y - y) < radius) {
          s.wetness = Math.max(0, s.wetness - 0.1);
          break;
        }
      }
    }
  }
}

// Global instance
window.hairSystem = new HairSystem();
