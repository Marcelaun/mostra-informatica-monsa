// Procedural 16x16 Pixel Texture Generator for Minecraft Blocks
class TextureGenerator {
  constructor() {
    this.textures = {};
    this.materials = {};
    this.icons = {};
    this.blockDefinitions = {};
    this.init();
  }

  // Create an offscreen 16x16 canvas
  createCanvas() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    return canvas;
  }

  // Convert canvas to a Three.js nearest-filtered texture
  toTexture(canvas) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  // Helper to draw random pixel noise with a base color and variations
  noiseCanvas(canvas, r, g, b, variation = 15) {
    const ctx = canvas.getContext('2d');
    const imgData = ctx.createImageData(16, 16);
    const data = imgData.data;

    for (let i = 0; i < 16 * 16; i++) {
      const v = (Math.random() - 0.5) * variation * 2;
      const pi = i * 4;
      data[pi] = Math.min(255, Math.max(0, r + v));
      data[pi + 1] = Math.min(255, Math.max(0, g + v));
      data[pi + 2] = Math.min(255, Math.max(0, b + v));
      data[pi + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas;
  }

  init() {
    // 1. Dirt Texture
    const dirtCanvas = this.createCanvas();
    this.noiseCanvas(dirtCanvas, 134, 96, 67, 18);
    // Add darker specks
    const dirtCtx = dirtCanvas.getContext('2d');
    for (let i = 0; i < 25; i++) {
      const x = Math.floor(Math.random() * 16);
      const y = Math.floor(Math.random() * 16);
      dirtCtx.fillStyle = Math.random() > 0.5 ? '#694a30' : '#997352';
      dirtCtx.fillRect(x, y, 1, 1);
    }
    const dirtTex = this.toTexture(dirtCanvas);

    // 2. Grass Top Texture
    const grassTopCanvas = this.createCanvas();
    this.noiseCanvas(grassTopCanvas, 85, 160, 48, 16);
    const gTopCtx = grassTopCanvas.getContext('2d');
    for (let i = 0; i < 30; i++) {
      const x = Math.floor(Math.random() * 16);
      const y = Math.floor(Math.random() * 16);
      gTopCtx.fillStyle = Math.random() > 0.5 ? '#6cb839' : '#4a8e2a';
      gTopCtx.fillRect(x, y, 1, 1);
    }
    const grassTopTex = this.toTexture(grassTopCanvas);

    // 3. Grass Side Texture (Grass top hanging over dirt)
    const grassSideCanvas = this.createCanvas();
    const gSideCtx = grassSideCanvas.getContext('2d');
    gSideCtx.drawImage(dirtCanvas, 0, 0);
    // Draw hanging grass
    for (let x = 0; x < 16; x++) {
      const hang = 2 + Math.floor(Math.random() * 3);
      for (let y = 0; y < hang; y++) {
        gSideCtx.fillStyle = Math.random() > 0.5 ? '#6cb839' : '#4a8e2a';
        gSideCtx.fillRect(x, y, 1, 1);
      }
    }
    const grassSideTex = this.toTexture(grassSideCanvas);

    // 4. Stone Texture
    const stoneCanvas = this.createCanvas();
    this.noiseCanvas(stoneCanvas, 125, 125, 125, 16);
    const stoneCtx = stoneCanvas.getContext('2d');
    for (let i = 0; i < 30; i++) {
      stoneCtx.fillStyle = Math.random() > 0.5 ? '#606060' : '#a5a5a5';
      stoneCtx.fillRect(Math.floor(Math.random() * 16), Math.floor(Math.random() * 16), 1, 1);
    }
    const stoneTex = this.toTexture(stoneCanvas);

    // 5. Cobblestone Texture
    const cobbleCanvas = this.createCanvas();
    this.noiseCanvas(cobbleCanvas, 110, 110, 110, 20);
    const cobbleCtx = cobbleCanvas.getContext('2d');
    // Draw brick cracks
    cobbleCtx.fillStyle = '#404040';
    for (let i = 0; i < 16; i += 4) {
      cobbleCtx.fillRect(0, i, 16, 1);
    }
    for (let i = 0; i < 16; i += 4) {
      cobbleCtx.fillRect((i * 3) % 16, i, 1, 4);
    }
    const cobbleTex = this.toTexture(cobbleCanvas);

    // 6. Oak Log Side
    const logSideCanvas = this.createCanvas();
    this.noiseCanvas(logSideCanvas, 103, 82, 49, 12);
    const logSideCtx = logSideCanvas.getContext('2d');
    // Vertical bark lines
    for (let x = 0; x < 16; x += 2) {
      logSideCtx.fillStyle = (x % 4 === 0) ? '#4a371c' : '#7d6139';
      logSideCtx.fillRect(x, 0, 1, 16);
    }
    const logSideTex = this.toTexture(logSideCanvas);

    // 7. Oak Log Top
    const logTopCanvas = this.createCanvas();
    const logTopCtx = logTopCanvas.getContext('2d');
    this.noiseCanvas(logTopCanvas, 180, 148, 97, 10);
    // Tree rings
    logTopCtx.strokeStyle = '#4a371c';
    logTopCtx.lineWidth = 1;
    logTopCtx.strokeRect(0.5, 0.5, 15, 15);
    logTopCtx.strokeStyle = '#9c7d4d';
    logTopCtx.strokeRect(3.5, 3.5, 9, 9);
    logTopCtx.strokeRect(6.5, 6.5, 3, 3);
    const logTopTex = this.toTexture(logTopCanvas);

    // 8. Planks
    const planksCanvas = this.createCanvas();
    this.noiseCanvas(planksCanvas, 162, 130, 78, 14);
    const planksCtx = planksCanvas.getContext('2d');
    // Horizontal board seams
    planksCtx.fillStyle = '#654f2c';
    planksCtx.fillRect(0, 3, 16, 1);
    planksCtx.fillRect(0, 7, 16, 1);
    planksCtx.fillRect(0, 11, 16, 1);
    planksCtx.fillRect(0, 15, 16, 1);
    // Board vertical joints
    planksCtx.fillRect(7, 0, 1, 4);
    planksCtx.fillRect(12, 4, 1, 4);
    planksCtx.fillRect(4, 8, 1, 4);
    planksCtx.fillRect(10, 12, 1, 4);
    const planksTex = this.toTexture(planksCanvas);

    // 9. Oak Leaves
    const leavesCanvas = this.createCanvas();
    this.noiseCanvas(leavesCanvas, 52, 120, 30, 25);
    const leavesCtx = leavesCanvas.getContext('2d');
    for (let i = 0; i < 40; i++) {
      leavesCtx.fillStyle = Math.random() > 0.5 ? '#245915' : '#4cb02c';
      leavesCtx.fillRect(Math.floor(Math.random() * 16), Math.floor(Math.random() * 16), 1, 1);
    }
    const leavesTex = this.toTexture(leavesCanvas);

    // 10. Sand
    const sandCanvas = this.createCanvas();
    this.noiseCanvas(sandCanvas, 222, 215, 164, 12);
    const sandCtx = sandCanvas.getContext('2d');
    for (let i = 0; i < 20; i++) {
      sandCtx.fillStyle = '#b8af7a';
      sandCtx.fillRect(Math.floor(Math.random() * 16), Math.floor(Math.random() * 16), 1, 1);
    }
    const sandTex = this.toTexture(sandCanvas);

    // 11. Glass (Semi transparent)
    const glassCanvas = this.createCanvas();
    const glassCtx = glassCanvas.getContext('2d');
    glassCtx.fillStyle = 'rgba(235, 245, 255, 0.25)';
    glassCtx.fillRect(0, 0, 16, 16);
    glassCtx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    glassCtx.lineWidth = 1;
    glassCtx.strokeRect(0.5, 0.5, 15, 15);
    // Glare streaks
    glassCtx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    glassCtx.fillRect(2, 2, 2, 1);
    glassCtx.fillRect(3, 3, 1, 2);
    glassCtx.fillRect(8, 7, 2, 1);
    const glassTex = this.toTexture(glassCanvas);

    // 12. Bricks
    const brickCanvas = this.createCanvas();
    this.noiseCanvas(brickCanvas, 155, 68, 54, 14);
    const brickCtx = brickCanvas.getContext('2d');
    brickCtx.fillStyle = '#c5c5c5';
    // Mortar lines
    brickCtx.fillRect(0, 3, 16, 1);
    brickCtx.fillRect(0, 7, 16, 1);
    brickCtx.fillRect(0, 11, 16, 1);
    brickCtx.fillRect(0, 15, 16, 1);
    brickCtx.fillRect(8, 0, 1, 4);
    brickCtx.fillRect(0, 4, 1, 4);
    brickCtx.fillRect(8, 8, 1, 4);
    brickCtx.fillRect(0, 12, 1, 4);
    const brickTex = this.toTexture(brickCanvas);

    // Helper for Ores
    const makeOre = (gemColor, gemGlow) => {
      const oreCanvas = this.createCanvas();
      const oreCtx = oreCanvas.getContext('2d');
      oreCtx.drawImage(stoneCanvas, 0, 0);
      for (let i = 0; i < 7; i++) {
        const ox = 2 + Math.floor(Math.random() * 11);
        const oy = 2 + Math.floor(Math.random() * 11);
        oreCtx.fillStyle = gemGlow;
        oreCtx.fillRect(ox - 1, oy, 3, 1);
        oreCtx.fillRect(ox, oy - 1, 1, 3);
        oreCtx.fillStyle = gemColor;
        oreCtx.fillRect(ox, oy, 1, 1);
      }
      return this.toTexture(oreCanvas);
    };

    const diamondOreTex = makeOre('#55ffff', '#1d9393');
    const goldOreTex = makeOre('#fcee4b', '#b3971c');
    const ironOreTex = makeOre('#d8af93', '#8e7159');
    const coalOreTex = makeOre('#242424', '#111111');

    // 13. TNT Textures
    const tntSideCanvas = this.createCanvas();
    const tntSideCtx = tntSideCanvas.getContext('2d');
    this.noiseCanvas(tntSideCanvas, 185, 45, 30, 15);
    // White band
    tntSideCtx.fillStyle = '#f8fafc';
    tntSideCtx.fillRect(0, 5, 16, 6);
    // "TNT" Letters
    tntSideCtx.fillStyle = '#0f172a';
    tntSideCtx.font = 'bold 5px sans-serif';
    tntSideCtx.textAlign = 'center';
    tntSideCtx.textBaseline = 'middle';
    tntSideCtx.fillText('TNT', 8, 8);
    const tntSideTex = this.toTexture(tntSideCanvas);

    const tntTopCanvas = this.createCanvas();
    const tntTopCtx = tntTopCanvas.getContext('2d');
    this.noiseCanvas(tntTopCanvas, 185, 45, 30, 15);
    tntTopCtx.fillStyle = '#404040';
    tntTopCtx.fillRect(7, 7, 2, 2);
    tntTopCtx.fillStyle = '#fcee4b';
    tntTopCtx.fillRect(7, 6, 2, 1);
    const tntTopTex = this.toTexture(tntTopCanvas);

    // 14. Glowstone
    const glowCanvas = this.createCanvas();
    this.noiseCanvas(glowCanvas, 240, 200, 110, 25);
    const glowCtx = glowCanvas.getContext('2d');
    for (let i = 0; i < 30; i++) {
      glowCtx.fillStyle = Math.random() > 0.5 ? '#fff3ad' : '#c49339';
      glowCtx.fillRect(Math.floor(Math.random() * 16), Math.floor(Math.random() * 16), 1, 1);
    }
    const glowTex = this.toTexture(glowCanvas);

    // 15. Bookshelf Side
    const bookCanvas = this.createCanvas();
    const bookCtx = bookCanvas.getContext('2d');
    bookCtx.drawImage(planksCanvas, 0, 0);
    // Bookshelves interior
    const colors = ['#991b1b', '#1e40af', '#166534', '#854d0e', '#374151'];
    for (let row = 0; row < 2; row++) {
      const yStart = row === 0 ? 2 : 9;
      bookCtx.fillStyle = '#261b0d';
      bookCtx.fillRect(1, yStart, 14, 5);
      let bx = 2;
      while (bx < 14) {
        bookCtx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        const bWidth = 1 + Math.floor(Math.random() * 2);
        bookCtx.fillRect(bx, yStart + 1, Math.min(bWidth, 14 - bx), 4);
        bx += bWidth + 1;
      }
    }
    const bookTex = this.toTexture(bookCanvas);

    // 16. Crafting Table
    const craftTopCanvas = this.createCanvas();
    const craftTopCtx = craftTopCanvas.getContext('2d');
    craftTopCtx.drawImage(planksCanvas, 0, 0);
    craftTopCtx.strokeStyle = '#3f2e18';
    craftTopCtx.lineWidth = 1;
    craftTopCtx.strokeRect(1.5, 1.5, 13, 13);
    for (let i = 5; i <= 10; i += 4) {
      craftTopCtx.beginPath();
      craftTopCtx.moveTo(i + 0.5, 2);
      craftTopCtx.lineTo(i + 0.5, 14);
      craftTopCtx.stroke();
      craftTopCtx.beginPath();
      craftTopCtx.moveTo(2, i + 0.5);
      craftTopCtx.lineTo(14, i + 0.5);
      craftTopCtx.stroke();
    }
    const craftTopTex = this.toTexture(craftTopCanvas);

    const craftSideCanvas = this.createCanvas();
    const craftSideCtx = craftSideCanvas.getContext('2d');
    craftSideCtx.drawImage(planksCanvas, 0, 0);
    craftSideCtx.fillStyle = '#222';
    craftSideCtx.fillRect(4, 4, 2, 7);
    craftSideCtx.fillRect(3, 4, 4, 2);
    const craftSideTex = this.toTexture(craftSideCanvas);

    // 17. Water Texture
    const waterCanvas = this.createCanvas();
    this.noiseCanvas(waterCanvas, 40, 110, 220, 20);
    const waterTex = this.toTexture(waterCanvas);

    // 18. Bedrock Texture
    const bedrockCanvas = this.createCanvas();
    this.noiseCanvas(bedrockCanvas, 50, 50, 50, 30);
    const bedCtx = bedrockCanvas.getContext('2d');
    for (let i = 0; i < 40; i++) {
      bedCtx.fillStyle = Math.random() > 0.5 ? '#151515' : '#888888';
      bedCtx.fillRect(Math.floor(Math.random() * 16), Math.floor(Math.random() * 16), 1, 1);
    }
    const bedrockTex = this.toTexture(bedrockCanvas);

    // Store raw textures
    this.textures = {
      dirt: dirtTex,
      grassTop: grassTopTex,
      grassSide: grassSideTex,
      stone: stoneTex,
      cobble: cobbleTex,
      logSide: logSideTex,
      logTop: logTopTex,
      planks: planksTex,
      leaves: leavesTex,
      sand: sandTex,
      glass: glassTex,
      brick: brickTex,
      diamondOre: diamondOreTex,
      goldOre: goldOreTex,
      ironOre: ironOreTex,
      coalOre: coalOreTex,
      tntSide: tntSideTex,
      tntTop: tntTopTex,
      glow: glowTex,
      book: bookTex,
      craftTop: craftTopTex,
      craftSide: craftSideTex,
      water: waterTex,
      bedrock: bedrockTex,
    };

    // Store canvases for icon rendering
    this.canvases = {
      dirt: dirtCanvas,
      grass: grassSideCanvas,
      stone: stoneCanvas,
      cobble: cobbleCanvas,
      wood: logSideCanvas,
      planks: planksCanvas,
      leaves: leavesCanvas,
      sand: sandCanvas,
      glass: glassCanvas,
      brick: brickCanvas,
      diamondOre: diamondOreTex.image,
      goldOre: goldOreTex.image,
      ironOre: ironOreTex.image,
      coalOre: coalOreTex.image,
      tnt: tntSideCanvas,
      glowstone: glowCanvas,
      bookshelf: bookCanvas,
      craftingTable: craftTopCanvas,
      water: waterCanvas,
      bedrock: bedrockCanvas,
    };

    // Build block definitions & material arrays
    // Order in Three.js multi-material: [+X, -X, +Y, -Y, +Z, -Z]
    this.createBlockMaterials();
  }

  createBlockMaterials() {
    const lambert = (map, opts = {}) => new THREE.MeshLambertMaterial({ map, ...opts });

    // Grass block
    const mGrassSide = lambert(this.textures.grassSide);
    const mGrassTop = lambert(this.textures.grassTop);
    const mDirt = lambert(this.textures.dirt);
    const grassMat = [mGrassSide, mGrassSide, mGrassTop, mDirt, mGrassSide, mGrassSide];

    // Log block
    const mLogSide = lambert(this.textures.logSide);
    const mLogTop = lambert(this.textures.logTop);
    const logMat = [mLogSide, mLogSide, mLogTop, mLogTop, mLogSide, mLogSide];

    // TNT block
    const mTntSide = lambert(this.textures.tntSide);
    const mTntTop = lambert(this.textures.tntTop);
    const tntMat = [mTntSide, mTntSide, mTntTop, mTntTop, mTntSide, mTntSide];

    // Crafting Table
    const mCraftSide = lambert(this.textures.craftSide);
    const mCraftTop = lambert(this.textures.craftTop);
    const mPlanks = lambert(this.textures.planks);
    const craftMat = [mCraftSide, mCraftSide, mCraftTop, mPlanks, mCraftSide, mCraftSide];

    // Bookshelf
    const mBookSide = lambert(this.textures.book);
    const bookMat = [mBookSide, mBookSide, mPlanks, mPlanks, mBookSide, mBookSide];

    // Glass (transparent)
    const glassMat = lambert(this.textures.glass, { transparent: true, opacity: 0.65 });

    // Water
    const waterMat = lambert(this.textures.water, { transparent: true, opacity: 0.75 });

    // Leaves
    const leavesMat = lambert(this.textures.leaves, { transparent: false });

    // Glowstone
    const glowMat = new THREE.MeshBasicMaterial({ map: this.textures.glow });

    this.blockDefinitions = {
      1: { id: 1, name: 'Grama (Grass)', type: 'grass', material: grassMat, sound: 'grass', icon: this.canvases.grass },
      2: { id: 2, name: 'Terra (Dirt)', type: 'dirt', material: lambert(this.textures.dirt), sound: 'dirt', icon: this.canvases.dirt },
      3: { id: 3, name: 'Pedra (Stone)', type: 'stone', material: lambert(this.textures.stone), sound: 'stone', icon: this.canvases.stone },
      4: { id: 4, name: 'Pedregulho (Cobble)', type: 'cobble', material: lambert(this.textures.cobble), sound: 'stone', icon: this.canvases.cobble },
      5: { id: 5, name: 'Tronco de Carvalho', type: 'wood', material: logMat, sound: 'wood', icon: this.canvases.wood },
      6: { id: 6, name: 'Tábua de Madeira', type: 'planks', material: lambert(this.textures.planks), sound: 'wood', icon: this.canvases.planks },
      7: { id: 7, name: 'Folhas (Leaves)', type: 'leaves', material: leavesMat, sound: 'leaves', icon: this.canvases.leaves },
      8: { id: 8, name: 'Areia (Sand)', type: 'sand', material: lambert(this.textures.sand), sound: 'sand', icon: this.canvases.sand },
      9: { id: 9, name: 'Vidro (Glass)', type: 'glass', material: glassMat, sound: 'stone', transparent: true, icon: this.canvases.glass },
      10: { id: 10, name: 'Tijolos (Bricks)', type: 'brick', material: lambert(this.textures.brick), sound: 'stone', icon: this.canvases.brick },
      11: { id: 11, name: 'Minério de Diamante', type: 'diamondOre', material: lambert(this.textures.diamondOre), sound: 'stone', icon: this.canvases.diamondOre },
      12: { id: 12, name: 'Minério de Ouro', type: 'goldOre', material: lambert(this.textures.goldOre), sound: 'stone', icon: this.canvases.goldOre },
      13: { id: 13, name: 'Minério de Ferro', type: 'ironOre', material: lambert(this.textures.ironOre), sound: 'stone', icon: this.canvases.ironOre },
      14: { id: 14, name: 'Minério de Carvão', type: 'coalOre', material: lambert(this.textures.coalOre), sound: 'stone', icon: this.canvases.coalOre },
      15: { id: 15, name: 'TNT Explosiva', type: 'tnt', material: tntMat, sound: 'wood', icon: this.canvases.tnt },
      16: { id: 16, name: 'Pedra Luminosa', type: 'glowstone', material: glowMat, sound: 'glass', icon: this.canvases.glowstone, light: true },
      17: { id: 17, name: 'Estante de Livros', type: 'bookshelf', material: bookMat, sound: 'wood', icon: this.canvases.bookshelf },
      18: { id: 18, name: 'Bancada de Trabalho', type: 'craftingTable', material: craftMat, sound: 'wood', icon: this.canvases.craftingTable },
      19: { id: 19, name: 'Água (Water)', type: 'water', material: waterMat, sound: 'splash', fluid: true, transparent: true, icon: this.canvases.water },
      20: { id: 20, name: 'Rocha Matriz (Bedrock)', type: 'bedrock', material: lambert(this.textures.bedrock), sound: 'stone', indestructible: true, icon: this.canvases.bedrock },
    };
  }

  getBlock(id) {
    return this.blockDefinitions[id] || this.blockDefinitions[1];
  }
}

window.textureGenerator = new TextureGenerator();
