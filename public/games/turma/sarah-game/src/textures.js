import * as THREE from 'three';

/**
 * Procedural PBR Texture Factory for Mystic Falls
 * Generates high-fidelity, seamless diffuse and bump maps using HTML5 Canvas.
 * Zero network latency, zero CORS issues, perfect tiling and instant rendering.
 */
class TextureFactory {
  constructor() {
    this.cache = new Map();
  }

  // 1. Cobblestone Paving (Town Square Plaza & Walkways)
  getCobblestone(repeatX = 12, repeatY = 12) {
    const key = `cobble_${repeatX}_${repeatY}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Base dark mortar
    ctx.fillStyle = '#0f1420';
    ctx.fillRect(0, 0, size, size);

    // Stone dimensions
    const cols = 16;
    const rows = 16;
    const stoneW = size / cols;
    const stoneH = size / rows;

    for (let r = 0; r < rows; r++) {
      const offsetX = (r % 2) * (stoneW * 0.5);
      for (let c = -1; c < cols + 1; c++) {
        const x = c * stoneW + offsetX + 2;
        const y = r * stoneH + 2;
        const w = stoneW - 4;
        const h = stoneH - 4;

        // Subtle color variations per stone
        const hueVariation = Math.floor(Math.sin(c * 12.3 + r * 7.7) * 8);
        const lum = 24 + Math.floor(Math.cos(c * 5.1 + r * 11.2) * 6);
        ctx.fillStyle = `hsl(${215 + hueVariation}, 18%, ${lum}%)`;

        // Rounded cobblestone
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 4);
        ctx.fill();

        // Surface speckling / noise
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        for (let i = 0; i < 6; i++) {
          const rx = x + Math.random() * w;
          const ry = y + Math.random() * h;
          ctx.fillRect(rx, ry, 2, 2);
        }

        // Top highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.fillRect(x + 2, y + 2, w - 4, 3);

        // Bottom shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x + 2, y + h - 4, w - 4, 2);
      }
    }

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.colorSpace = THREE.SRGBColorSpace;

    // Bump Map
    const bumpMap = this.createBumpFromCanvas(canvas, repeatX, repeatY);

    const result = { map, bumpMap };
    this.cache.set(key, result);
    return result;
  }

  // 2. Weathered Virginia Red Brick (Clock Tower & Town Buildings)
  getBrick(repeatX = 8, repeatY = 16) {
    const key = `brick_${repeatX}_${repeatY}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Mortar background
    ctx.fillStyle = '#1e2430';
    ctx.fillRect(0, 0, size, size);

    const cols = 8;
    const rows = 24;
    const bw = size / cols;
    const bh = size / rows;

    for (let r = 0; r < rows; r++) {
      const offsetX = (r % 2) * (bw * 0.5);
      for (let c = -1; c < cols + 1; c++) {
        const x = c * bw + offsetX + 1.5;
        const y = r * bh + 1.5;
        const w = bw - 3;
        const h = bh - 3;

        // Brick tones: antique Virginia crimson-brown
        const toneRand = Math.sin(c * 19.3 + r * 13.7);
        const rColor = Math.floor(65 + toneRand * 18);
        const gColor = Math.floor(25 + toneRand * 8);
        const bColor = Math.floor(25 + toneRand * 8);
        ctx.fillStyle = `rgb(${rColor}, ${gColor}, ${bColor})`;
        ctx.fillRect(x, y, w, h);

        // Texture noise
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.fillRect(x, y + h - 2, w, 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.fillRect(x, y, w, 2);
      }
    }

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = this.createBumpFromCanvas(canvas, repeatX, repeatY);

    const result = { map, bumpMap };
    this.cache.set(key, result);
    return result;
  }

  // 3. Rustic Wood Planks (Mystic Grill, Gazebo Deck & Benches)
  getWoodPlanks(repeatX = 4, repeatY = 8) {
    const key = `wood_${repeatX}_${repeatY}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Plank gaps
    ctx.fillStyle = '#110c08';
    ctx.fillRect(0, 0, size, size);

    const planks = 10;
    const pw = size / planks;

    for (let p = 0; p < planks; p++) {
      const x = p * pw + 2;
      const w = pw - 4;

      // Base wood tone
      const baseL = 16 + (p % 3) * 3;
      ctx.fillStyle = `hsl(28, 45%, ${baseL}%)`;
      ctx.fillRect(x, 0, w, size);

      // Wood grain lines
      ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
      for (let g = 0; g < 14; g++) {
        const gx = x + Math.random() * w;
        ctx.fillRect(gx, 0, 1.5, size);
      }

      // Edge shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(x + w - 2, 0, 2, size);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(x, 0, 1.5, size);

      // Wood nails
      ctx.fillStyle = '#0a0a0c';
      for (let ny = 20; ny < size; ny += 80) {
        ctx.beginPath();
        ctx.arc(x + w * 0.5, ny, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = this.createBumpFromCanvas(canvas, repeatX, repeatY);

    const result = { map, bumpMap };
    this.cache.set(key, result);
    return result;
  }

  // 4. Nocturnal Lawn Grass (Park Lawns)
  getGrass(repeatX = 8, repeatY = 8) {
    const key = `grass_${repeatX}_${repeatY}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Rich nocturnal dark grass base
    ctx.fillStyle = '#0d2113';
    ctx.fillRect(0, 0, size, size);

    // Blades & clovers
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const l = 14 + Math.random() * 12;
      ctx.fillStyle = `hsl(${135 + Math.random() * 25}, 48%, ${l}%)`;
      ctx.fillRect(x, y, 2, 4);
    }

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = this.createBumpFromCanvas(canvas, repeatX, repeatY);

    const result = { map, bumpMap };
    this.cache.set(key, result);
    return result;
  }

  // 5. Dark Gothic Roof Slate Tiles (Clock Tower Spire & Mystic Grill Roof)
  getRoofSlate(repeatX = 8, repeatY = 8) {
    const key = `slate_${repeatX}_${repeatY}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, size, size);

    const rows = 16;
    const cols = 8;
    const tw = size / cols;
    const th = size / rows;

    for (let r = 0; r < rows; r++) {
      const offsetX = (r % 2) * (tw * 0.5);
      for (let c = -1; c < cols + 1; c++) {
        const x = c * tw + offsetX + 1;
        const y = r * th + 1;
        const w = tw - 2;
        const h = th - 2;

        const lum = 12 + Math.floor(Math.sin(c * 11 + r * 7) * 4);
        ctx.fillStyle = `hsl(215, 20%, ${lum}%)`;
        ctx.fillRect(x, y, w, h);

        // Edge highlights
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(x, y, w, 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.fillRect(x, y + h - 2, w, 2);
      }
    }

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = this.createBumpFromCanvas(canvas, repeatX, repeatY);

    const result = { map, bumpMap };
    this.cache.set(key, result);
    return result;
  }

  // 6. Asphalt Road Texture with Subtle Rain Wetness
  getAsphalt(repeatX = 16, repeatY = 16) {
    const key = `asphalt_${repeatX}_${repeatY}`;
    if (this.cache.has(key)) return this.cache.get(key);

    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0c0f17';
    ctx.fillRect(0, 0, size, size);

    // Fine gravel noise
    for (let i = 0; i < 3000; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const lum = 16 + Math.random() * 12;
      ctx.fillStyle = `rgb(${lum}, ${lum + 2}, ${lum + 5})`;
      ctx.fillRect(x, y, 1.5, 1.5);
    }

    const map = new THREE.CanvasTexture(canvas);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeatX, repeatY);
    map.colorSpace = THREE.SRGBColorSpace;

    const bumpMap = this.createBumpFromCanvas(canvas, repeatX, repeatY);

    const result = { map, bumpMap };
    this.cache.set(key, result);
    return result;
  }

  // Helper: Generates grayscale Bump Map from a canvas
  createBumpFromCanvas(sourceCanvas, repeatX, repeatY) {
    const size = sourceCanvas.width;
    const bCanvas = document.createElement('canvas');
    bCanvas.width = size;
    bCanvas.height = size;
    const bCtx = bCanvas.getContext('2d');

    bCtx.drawImage(sourceCanvas, 0, 0);
    const imgData = bCtx.getImageData(0, 0, size, size);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      // Grayscale luminance
      const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      data[i] = gray;
      data[i + 1] = gray;
      data[i + 2] = gray;
    }
    bCtx.putImageData(imgData, 0, 0);

    const bumpTexture = new THREE.CanvasTexture(bCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.repeat.set(repeatX, repeatY);
    return bumpTexture;
  }
}

export const textureFactory = new TextureFactory();
