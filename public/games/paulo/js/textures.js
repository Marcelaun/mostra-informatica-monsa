// js/textures.js - Procedural Pixel-Art Texture Atlas & Block Definitions
import * as THREE from '../libs/three.module.js';

export const BLOCK_AIR = 0;
export const BLOCK_GRASS = 1;
export const BLOCK_DIRT = 2;
export const BLOCK_STONE = 3;
export const BLOCK_COBBLESTONE = 4;
export const BLOCK_WOOD = 5;
export const BLOCK_LEAVES = 6;
export const BLOCK_PLANKS = 7;
export const BLOCK_BRICK = 8;
export const BLOCK_SAND = 9;
export const BLOCK_GLASS = 10;
export const BLOCK_DIAMOND_ORE = 11;
export const BLOCK_GOLD_ORE = 12;
export const BLOCK_COAL_ORE = 13;
export const BLOCK_TNT = 14;
export const BLOCK_GLOWSTONE = 15;
export const BLOCK_WATER = 16;
export const BLOCK_ASPHALT = 17;
export const BLOCK_ROAD_STRIPE = 18;
export const BLOCK_CONCRETE = 19;
export const BLOCK_STARK_STEEL = 20;
export const BLOCK_AVENGERS_A = 21;
export const BLOCK_NEON_SIGN = 22;
export const BLOCK_EMERALD_ORE = 23;
export const BLOCK_EMERALD_BLOCK = 24;
export const BLOCK_FARMLAND = 25;
export const BLOCK_WHEAT = 26;
export const BLOCK_HAY = 27;
export const BLOCK_FURNACE = 28;
export const BLOCK_CRAFTING_TABLE = 29;
export const BLOCK_BOOKSHELF = 30;
export const BLOCK_OBSIDIAN = 31;
export const BLOCK_LANTERN = 32;
export const BLOCK_STONE_BRICK = 33;
export const BLOCK_OAK_DOOR = 34;
export const BLOCK_ROOF_TILE = 35;
export const BLOCK_WINDOW = 36;
export const BLOCK_CHEST = 37;
export const BLOCK_BED = 38;
export const BLOCK_TORCH = 39;
export const BLOCK_RED_WOOL = 40;
export const BLOCK_HOUSE_BUILDER = 41;

const ATLAS_GRID = 8; // 8x8 tiles in atlas
const TILE_SIZE = 16;  // 16x16 pixels per tile
const ATLAS_SIZE = ATLAS_GRID * TILE_SIZE; // 128x128

// Pseudo-random helper for consistent texture generation
function seededRandom(seed) {
  let s = Math.sin(seed) * 10000;
  return s - Math.floor(s);
}

// Generate individual 16x16 tile pixel data on an offscreen canvas
function createTileCanvases() {
  const tiles = {};

  const makeCanvas = () => {
    const c = document.createElement('canvas');
    c.width = TILE_SIZE;
    c.height = TILE_SIZE;
    return c;
  };

  // Helper to fill noise pixels
  const fillPixels = (ctx, palette, noiseMap) => {
    for (let y = 0; y < TILE_SIZE; y++) {
      for (let x = 0; x < TILE_SIZE; x++) {
        const val = noiseMap(x, y);
        const colIdx = Math.min(palette.length - 1, Math.max(0, Math.floor(val * palette.length)));
        ctx.fillStyle = palette[colIdx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  };

  // 1. DIRT
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const palette = ['#5a3d28', '#68472f', '#775237', '#865d3f', '#966948'];
    fillPixels(ctx, palette, (x, y) => seededRandom(x * 7 + y * 31));
    tiles['dirt'] = c;
  }

  // 2. GRASS TOP
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const palette = ['#477a1e', '#538c22', '#5ea027', '#6cb32e', '#79c434'];
    fillPixels(ctx, palette, (x, y) => seededRandom(x * 13 + y * 29));
    tiles['grass_top'] = c;
  }

  // 3. GRASS SIDE
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.drawImage(tiles['dirt'], 0, 0);
    // Draw hanging grass overhang
    const grassPalette = ['#477a1e', '#538c22', '#5ea027', '#6cb32e'];
    for (let x = 0; x < TILE_SIZE; x++) {
      const drop = 2 + Math.floor(seededRandom(x * 17) * 3);
      for (let y = 0; y <= drop; y++) {
        const cIdx = Math.floor(seededRandom(x * 11 + y * 7) * grassPalette.length);
        ctx.fillStyle = grassPalette[cIdx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    tiles['grass_side'] = c;
  }

  // 4. STONE
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const palette = ['#545454', '#666666', '#757575', '#858585', '#969696'];
    fillPixels(ctx, palette, (x, y) => seededRandom(x * 23 + y * 41));
    // Add subtle stone fracture lines
    ctx.fillStyle = '#424242';
    for (let i = 0; i < 8; i++) {
      const px = Math.floor(seededRandom(i * 19) * 15);
      const py = Math.floor(seededRandom(i * 37) * 15);
      ctx.fillRect(px, py, 2, 1);
    }
    tiles['stone'] = c;
  }

  // 5. COBBLESTONE
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#424242';
    ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    // Irregular stones
    const stoneCols = ['#5e5e5e', '#757575', '#8a8a8a', '#6c6c6c'];
    const stones = [
      [1, 1, 6, 3], [8, 1, 7, 3], [1, 5, 4, 4], [6, 5, 5, 4], [12, 5, 3, 4],
      [1, 10, 7, 5], [9, 10, 6, 5]
    ];
    for (const [sx, sy, sw, sh] of stones) {
      for (let y = sy; y < sy + sh && y < TILE_SIZE; y++) {
        for (let x = sx; x < sx + sw && x < TILE_SIZE; x++) {
          const col = stoneCols[Math.floor(seededRandom(x * 13 + y * 23) * stoneCols.length)];
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    tiles['cobblestone'] = c;
  }

  // 6. WOOD SIDE (Oak Bark)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const barkPalette = ['#46321b', '#543c21', '#634728', '#73532f'];
    for (let x = 0; x < TILE_SIZE; x++) {
      for (let y = 0; y < TILE_SIZE; y++) {
        // Vertical grain pattern
        const v = seededRandom(x * 47 + Math.floor(y / 2) * 5);
        const col = barkPalette[Math.floor(v * barkPalette.length)];
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    tiles['wood_side'] = c;
  }

  // 7. WOOD TOP (Tree Rings)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#543c21'; // Bark outer border
    ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    const ringCols = ['#9c7744', '#8a6739', '#af8751', '#78572e'];
    const cx = 7.5, cy = 7.5;
    for (let y = 1; y < 15; y++) {
      for (let x = 1; x < 15; x++) {
        const dist = Math.hypot(x - cx, y - cy);
        const ring = Math.floor(dist * 1.5) % ringCols.length;
        ctx.fillStyle = ringCols[ring];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    tiles['wood_top'] = c;
  }

  // 8. LEAVES (Oak Foliage)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const leafCols = ['#1e4d14', '#28631b', '#357c24', '#44962f', '#56b33c'];
    for (let y = 0; y < TILE_SIZE; y++) {
      for (let x = 0; x < TILE_SIZE; x++) {
        const r = seededRandom(x * 19 + y * 71);
        if (r < 0.12) {
          // Transparent gaps in leaves
          ctx.clearRect(x, y, 1, 1);
        } else {
          const col = leafCols[Math.floor(r * leafCols.length)];
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    tiles['leaves'] = c;
  }

  // 9. PLANKS (Wooden Boards)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const plankCols = ['#a07742', '#b2864d', '#c29457', '#916937'];
    fillPixels(ctx, plankCols, (x, y) => seededRandom(x * 17 + y * 31));
    // Draw 4 horizontal plank divider lines
    ctx.fillStyle = '#614421';
    for (let py = 3; py < TILE_SIZE; py += 4) {
      ctx.fillRect(0, py, TILE_SIZE, 1);
    }
    // Nails / vertical joints
    ctx.fillRect(4, 0, 1, 3);
    ctx.fillRect(11, 4, 1, 3);
    ctx.fillRect(6, 8, 1, 3);
    ctx.fillRect(13, 12, 1, 3);
    tiles['planks'] = c;
  }

  // 10. BRICK
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    // Mortar background
    ctx.fillStyle = '#d3c9ba';
    ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    // Brick pattern
    const brickCols = ['#8d3326', '#a13b2c', '#b64433', '#792a1f'];
    const drawRow = (sy, offset) => {
      for (let bx = 0; bx < 2; bx++) {
        const startX = (bx * 8 + offset) % TILE_SIZE;
        for (let y = sy; y < sy + 3 && y < TILE_SIZE; y++) {
          for (let x = startX; x < startX + 7; x++) {
            const rx = x % TILE_SIZE;
            const col = brickCols[Math.floor(seededRandom(rx * 29 + y * 13) * brickCols.length)];
            ctx.fillStyle = col;
            ctx.fillRect(rx, y, 1, 1);
          }
        }
      }
    };
    drawRow(0, 0);
    drawRow(4, 4);
    drawRow(8, 0);
    drawRow(12, 4);
    tiles['brick'] = c;
  }

  // 11. SAND
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const sandPalette = ['#d1c283', '#ddcf94', '#e8dca5', '#f3e8b6', '#c4b574'];
    fillPixels(ctx, sandPalette, (x, y) => seededRandom(x * 37 + y * 59));
    tiles['sand'] = c;
  }

  // 12. GLASS
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, TILE_SIZE, TILE_SIZE);
    // Translucent light tint
    ctx.fillStyle = 'rgba(215, 240, 255, 0.25)';
    ctx.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    // Frame borders
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(0, 0, TILE_SIZE, 1);
    ctx.fillRect(0, TILE_SIZE - 1, TILE_SIZE, 1);
    ctx.fillRect(0, 0, 1, TILE_SIZE);
    ctx.fillRect(TILE_SIZE - 1, 0, 1, TILE_SIZE);
    // Diagonal glare streaks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.fillRect(2, 2, 2, 2);
    ctx.fillRect(4, 4, 3, 2);
    ctx.fillRect(10, 9, 3, 2);
    ctx.fillRect(12, 11, 2, 2);
    tiles['glass'] = c;
  }

  // 13. ORES HELPER
  const makeOre = (crystalColors) => {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.drawImage(tiles['stone'], 0, 0);
    // Add ore clusters
    const spots = [
      [3, 3, 3, 2], [9, 4, 2, 3], [5, 9, 3, 3], [11, 10, 3, 2], [2, 12, 2, 2]
    ];
    for (const [ox, oy, ow, oh] of spots) {
      for (let y = oy; y < oy + oh; y++) {
        for (let x = ox; x < ox + ow; x++) {
          const col = crystalColors[Math.floor(seededRandom(x * 19 + y * 31) * crystalColors.length)];
          ctx.fillStyle = col;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return c;
  };

  tiles['diamond_ore'] = makeOre(['#00e5ff', '#18ffff', '#84ffff', '#00b0ff']);
  tiles['gold_ore'] = makeOre(['#ffd700', '#ffc107', '#ffea00', '#ffb300']);
  tiles['coal_ore'] = makeOre(['#212121', '#333333', '#111111', '#424242']);

  // 14. TNT
  {
    // TNT Side
    const cSide = makeCanvas();
    const ctxS = cSide.getContext('2d');
    ctxS.fillStyle = '#d32f2f'; // Red background
    ctxS.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    // White label band
    ctxS.fillStyle = '#f5f5f5';
    ctxS.fillRect(0, 5, TILE_SIZE, 6);
    // Black "TNT" text
    ctxS.fillStyle = '#111111';
    // 'T'
    ctxS.fillRect(2, 6, 3, 1);
    ctxS.fillRect(3, 7, 1, 3);
    // 'N'
    ctxS.fillRect(6, 6, 1, 4);
    ctxS.fillRect(7, 7, 1, 2);
    ctxS.fillRect(8, 6, 1, 4);
    // 'T'
    ctxS.fillRect(10, 6, 3, 1);
    ctxS.fillRect(11, 7, 1, 3);
    tiles['tnt_side'] = cSide;

    // TNT Top
    const cTop = makeCanvas();
    const ctxT = cTop.getContext('2d');
    ctxT.fillStyle = '#c62828';
    ctxT.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    ctxT.fillStyle = '#e0e0e0';
    ctxT.fillRect(6, 6, 4, 4); // center fuse base
    ctxT.fillStyle = '#212121';
    ctxT.fillRect(7, 7, 2, 2); // fuse
    tiles['tnt_top'] = cTop;

    // TNT Bottom
    const cBot = makeCanvas();
    const ctxB = cBot.getContext('2d');
    ctxB.fillStyle = '#b71c1c';
    ctxB.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
    tiles['tnt_bottom'] = cBot;
  }

  // 15. GLOWSTONE
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const glowCols = ['#fff59d', '#ffee58', '#ffd54f', '#ffca28', '#ffb300', '#ffa000'];
    fillPixels(ctx, glowCols, (x, y) => seededRandom(x * 67 + y * 83));
    tiles['glowstone'] = c;
  }

  // 16. WATER
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const waterCols = ['rgba(25, 118, 210, 0.75)', 'rgba(33, 150, 243, 0.75)', 'rgba(66, 165, 245, 0.75)'];
    fillPixels(ctx, waterCols, (x, y) => seededRandom(x * 43 + y * 97));
    tiles['water'] = c;
  }

  // 17. ASPHALT (New York Streets)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const asphaltPalette = ['#1a1a20', '#22222a', '#282832', '#1e1e26'];
    fillPixels(ctx, asphaltPalette, (x, y) => seededRandom(x * 41 + y * 67));
    // Fine gravel speckles
    ctx.fillStyle = '#3a3a46';
    for (let i = 0; i < 14; i++) {
      const rx = Math.floor(seededRandom(i * 31) * 16);
      const ry = Math.floor(seededRandom(i * 59) * 16);
      ctx.fillRect(rx, ry, 1, 1);
    }
    tiles['asphalt'] = c;
  }

  // 18. ROAD STRIPE (New York Avenue Yellow Lane Divider)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.drawImage(tiles['asphalt'], 0, 0);
    // Yellow dashed center line
    ctx.fillStyle = '#fbc02d';
    ctx.fillRect(7, 1, 2, 6);
    ctx.fillRect(7, 9, 2, 6);
    ctx.fillStyle = '#f57f17';
    ctx.fillRect(7, 2, 2, 1);
    ctx.fillRect(7, 10, 2, 1);
    tiles['road_stripe'] = c;
  }

  // 19. CONCRETE (Manhattan Skyscraper Facade)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const concretePalette = ['#8d99ae', '#9aa5b8', '#a8b3c4', '#7d899e'];
    fillPixels(ctx, concretePalette, (x, y) => seededRandom(x * 29 + y * 47));
    // Architecture panel borders
    ctx.fillStyle = '#65738a';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillStyle = '#b8c4d6';
    ctx.fillRect(1, 15, 15, 1);
    ctx.fillRect(15, 1, 1, 15);
    tiles['concrete'] = c;
  }

  // 20. STARK STEEL (Avengers Tower High-Tech Alloy)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const steelPalette = ['#263238', '#37474f', '#455a64', '#546e7a'];
    fillPixels(ctx, steelPalette, (x, y) => seededRandom(x * 53 + y * 73));
    // High-tech cyan neon seam
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(0, 7, 16, 1);
    ctx.fillStyle = '#80d8ff';
    ctx.fillRect(7, 0, 1, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, 7, 1, 1); // Corner reactor node
    tiles['stark_steel'] = c;
  }

  // 21. AVENGERS 'A' LOGO (Tower Crest Block)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#102027'; // Dark titanium base
    ctx.fillRect(0, 0, 16, 16);
    // Outer circular rim
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, 14, 14);
    // Avengers 'A' Logo with arrow
    ctx.fillStyle = '#00e5ff';
    // Apex
    ctx.fillRect(7, 2, 2, 2);
    // Legs
    ctx.fillRect(5, 4, 2, 9);
    ctx.fillRect(9, 4, 2, 9);
    // Crossbar
    ctx.fillRect(4, 7, 8, 2);
    // Arrow pointing up-right
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, 6, 4, 2);
    ctx.fillRect(12, 5, 2, 4);
    tiles['avengers_logo'] = c;
  }

  // 22. NEON SIGN (Times Square Holographic Billboard)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0a0a16';
    ctx.fillRect(0, 0, 16, 16);
    // Neon digital stripes
    ctx.fillStyle = '#ff007f';
    ctx.fillRect(1, 2, 14, 2);
    ctx.fillStyle = '#00f0ff';
    ctx.fillRect(1, 6, 14, 2);
    ctx.fillStyle = '#ffe600';
    ctx.fillRect(1, 10, 14, 2);
    ctx.fillStyle = '#76ff03';
    ctx.fillRect(1, 13, 14, 1);
    // Pixel glow noise
    for (let x = 2; x < 14; x += 3) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, 2, 1, 1);
      ctx.fillRect(x + 1, 6, 1, 1);
      ctx.fillRect(x, 10, 1, 1);
    }
    tiles['neon_sign'] = c;
  }

  // 23. EMERALD ORE (Classic Minecraft Emerald Ore)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.drawImage(tiles['stone'], 0, 0);
    const emeraldCols = ['#00e676', '#69f0ae', '#00c853', '#004d40', '#b9f6ca'];
    const gemCoords = [
      [3, 3], [4, 3], [3, 4], [4, 4],
      [11, 4], [12, 4], [11, 5],
      [7, 9], [8, 9], [7, 10], [8, 10],
      [3, 11], [4, 11], [12, 11], [12, 12]
    ];
    for (const [x, y] of gemCoords) {
      const col = emeraldCols[Math.floor(seededRandom(x * 13 + y * 19) * emeraldCols.length)];
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
    tiles['emerald_ore'] = c;
  }

  // 24. EMERALD BLOCK (Cut Gemstone)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const emeraldPal = ['#00e676', '#00c853', '#00b248', '#69f0ae', '#00701a'];
    fillPixels(ctx, emeraldPal, (x, y) => seededRandom(x * 17 + y * 23));
    // Beveled frame
    ctx.strokeStyle = '#b9f6ca';
    ctx.lineWidth = 1;
    ctx.strokeRect(1.5, 1.5, 13, 13);
    ctx.strokeStyle = '#004d40';
    ctx.strokeRect(0.5, 0.5, 15, 15);
    tiles['emerald_block'] = c;
  }

  // 25. FARMLAND (Tilled Soil)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    // Dark rich damp soil
    const farmPal = ['#3e2723', '#4e342e', '#37201c', '#2c1810'];
    fillPixels(ctx, farmPal, (x, y) => seededRandom(x * 31 + y * 47));
    // Tilled hydration furrows
    ctx.fillStyle = '#271206';
    for (let y = 1; y < 16; y += 3) {
      ctx.fillRect(0, y, 16, 1);
    }
    tiles['farmland'] = c;
  }

  // 26. WHEAT (Crops on farmland)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    // Clear background for foliage
    ctx.clearRect(0, 0, 16, 16);
    // Golden mature wheat stalks
    const wheatCols = ['#fdd835', '#ffee58', '#fbc02d', '#c0ca33', '#827717'];
    for (let x = 1; x < 15; x += 2) {
      const h = 8 + Math.floor(seededRandom(x * 19) * 6);
      for (let y = 16 - h; y < 16; y++) {
        ctx.fillStyle = y < 16 - h + 3 ? wheatCols[1] : wheatCols[0];
        ctx.fillRect(x, y, 1, 1);
        if (y < 16 - h + 4) {
          ctx.fillStyle = wheatCols[2];
          ctx.fillRect(x + 1, y, 1, 1);
        }
      }
    }
    tiles['wheat'] = c;
  }

  // 27. HAY BALE (Side & Top)
  {
    const cSide = makeCanvas();
    const ctxSide = cSide.getContext('2d');
    const strawPal = ['#fbc02d', '#fdd835', '#f9a825', '#e65100'];
    fillPixels(ctxSide, strawPal, (x, y) => seededRandom(x * 29 + y * 41));
    // Red tied twine cords around bale
    ctxSide.fillStyle = '#b71c1c';
    ctxSide.fillRect(0, 4, 16, 2);
    ctxSide.fillRect(0, 10, 16, 2);
    ctxSide.fillStyle = '#ff8a80';
    ctxSide.fillRect(0, 4, 16, 1);
    ctxSide.fillRect(0, 10, 16, 1);
    tiles['hay_side'] = cSide;

    const cTop = makeCanvas();
    const ctxTop = cTop.getContext('2d');
    fillPixels(ctxTop, strawPal, (x, y) => seededRandom(x * 43 + y * 17));
    // Concentric straw end rings
    ctxTop.strokeStyle = '#e65100';
    ctxTop.lineWidth = 1;
    ctxTop.strokeRect(3.5, 3.5, 9, 9);
    ctxTop.strokeRect(6.5, 6.5, 3, 3);
    tiles['hay_top'] = cTop;
  }

  // 28. FURNACE (Front with glowing fire, Side & Top)
  {
    const cFront = makeCanvas();
    const ctxFront = cFront.getContext('2d');
    ctxFront.drawImage(tiles['stone'], 0, 0);
    // Furnace opening border
    ctxFront.fillStyle = '#212121';
    ctxFront.fillRect(3, 4, 10, 9);
    // Fiery glow inside
    ctxFront.fillStyle = '#bf360c';
    ctxFront.fillRect(4, 5, 8, 7);
    ctxFront.fillStyle = '#ff5722';
    ctxFront.fillRect(4, 7, 8, 4);
    ctxFront.fillStyle = '#ffeb3b';
    ctxFront.fillRect(6, 8, 4, 2);
    tiles['furnace_front'] = cFront;

    const cSide = makeCanvas();
    const ctxSide = cSide.getContext('2d');
    ctxSide.drawImage(tiles['stone'], 0, 0);
    ctxSide.strokeStyle = '#37474f';
    ctxSide.strokeRect(1.5, 1.5, 13, 13);
    tiles['furnace_side'] = cSide;

    tiles['furnace_top'] = tiles['stone'];
  }

  // 29. CRAFTING TABLE (Top & Side)
  {
    const cTop = makeCanvas();
    const ctxTop = cTop.getContext('2d');
    ctxTop.drawImage(tiles['planks'], 0, 0);
    // 3x3 crafting grid border
    ctxTop.fillStyle = '#4e342e';
    ctxTop.fillRect(2, 2, 12, 12);
    ctxTop.fillStyle = '#8d6e63';
    for (let gy = 0; gy < 3; gy++) {
      for (let gx = 0; gx < 3; gx++) {
        ctxTop.fillRect(3 + gx * 4, 3 + gy * 4, 3, 3);
      }
    }
    tiles['crafting_table_top'] = cTop;

    const cSide = makeCanvas();
    const ctxSide = cSide.getContext('2d');
    ctxSide.drawImage(tiles['planks'], 0, 0);
    // Hanging tools (hammer and saw)
    ctxSide.fillStyle = '#3e2723';
    ctxSide.fillRect(3, 4, 4, 8);
    ctxSide.fillStyle = '#90a4ae';
    ctxSide.fillRect(4, 4, 3, 3);
    ctxSide.fillStyle = '#3e2723';
    ctxSide.fillRect(10, 4, 3, 8);
    ctxSide.fillStyle = '#cfd8dc';
    ctxSide.fillRect(10, 9, 3, 2);
    tiles['crafting_table_side'] = cSide;
  }

  // 30. BOOKSHELF (Oak Wood with Colorful Books)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.drawImage(tiles['planks'], 0, 0);
    // Upper and lower book compartments
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(1, 1, 14, 6);
    ctx.fillRect(1, 9, 14, 6);
    const bookColors = ['#d32f2f', '#1976d2', '#388e3c', '#f57c00', '#7b1fa2', '#c2185b'];
    // Row 1 books
    for (let x = 2; x < 14; x += 2) {
      ctx.fillStyle = bookColors[Math.floor(seededRandom(x * 17) * bookColors.length)];
      ctx.fillRect(x, 2, 2, 5);
      ctx.fillStyle = '#ffd54f';
      ctx.fillRect(x, 4, 2, 1); // gold bookmark
    }
    // Row 2 books
    for (let x = 2; x < 14; x += 2) {
      ctx.fillStyle = bookColors[Math.floor(seededRandom(x * 31) * bookColors.length)];
      ctx.fillRect(x, 10, 2, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, 12, 2, 1);
    }
    tiles['bookshelf'] = c;
  }

  // 31. OBSIDIAN (Dark Volcanic Glass with Purple Flecks)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const obsPal = ['#10081d', '#180d2b', '#24143d', '#311b52', '#3d2066'];
    fillPixels(ctx, obsPal, (x, y) => seededRandom(x * 53 + y * 67));
    // Purple crystals
    for (let i = 0; i < 6; i++) {
      const rx = Math.floor(seededRandom(i * 11) * 15);
      const ry = Math.floor(seededRandom(i * 23) * 15);
      ctx.fillStyle = '#7c4dff';
      ctx.fillRect(rx, ry, 1, 1);
    }
    tiles['obsidian'] = c;
  }

  // 32. LANTERN (Rustic Village Lantern)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#212121'; // Dark metal frame
    ctx.fillRect(2, 2, 12, 12);
    // Glowing warm glass center
    ctx.fillStyle = '#ff9800';
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#ffea00';
    ctx.fillRect(5, 5, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, 7, 2, 2);
    // Metal cage bars
    ctx.fillStyle = '#424242';
    ctx.fillRect(2, 7, 12, 1);
    ctx.fillRect(7, 2, 1, 12);
    tiles['lantern'] = c;
  }

  // 33. STONE BRICK (Classic Minecraft Carved Stone Bricks)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const stonePal = ['#757575', '#858585', '#9e9e9e', '#616161'];
    fillPixels(ctx, stonePal, (x, y) => seededRandom(x * 37 + y * 79));
    // Mortar lines separating 4 bricks (2 rows of 2 bricks)
    ctx.fillStyle = '#373737';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 8, 16, 1);
    ctx.fillRect(8, 0, 1, 8);
    ctx.fillRect(0, 8, 1, 8);
    ctx.fillRect(15, 8, 1, 8);
    // Subtle bevel highlights
    ctx.fillStyle = '#b0bec5';
    ctx.fillRect(1, 1, 7, 1);
    ctx.fillRect(9, 1, 7, 1);
    ctx.fillRect(1, 9, 14, 1);
    tiles['stone_brick'] = c;
  }

  // 34. OAK DOOR (Classic Wooden House Door with Window & Handle)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.drawImage(tiles['planks'], 0, 0);
    // Outer wooden door frame
    ctx.fillStyle = '#3e2723';
    ctx.strokeRect(0.5, 0.5, 15, 15);
    // Upper window pane with iron grate
    ctx.fillStyle = '#81d4fa';
    ctx.fillRect(4, 2, 8, 5);
    ctx.fillStyle = '#263238';
    ctx.fillRect(7, 2, 2, 5);
    ctx.fillRect(4, 4, 8, 1);
    // Lower recessed wooden panel
    ctx.fillStyle = '#4e342e';
    ctx.fillRect(3, 9, 10, 5);
    ctx.fillStyle = '#795548';
    ctx.fillRect(4, 10, 8, 3);
    // Brass door handle
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(11, 8, 2, 2);
    ctx.fillStyle = '#ff8f00';
    ctx.fillRect(11, 9, 1, 1);
    tiles['oak_door'] = c;
  }

  // 35. ROOF TILE (Terracotta Spanish Shingles for House Roofs)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const tilePal = ['#bf360c', '#d84315', '#e64a19', '#ff5722'];
    fillPixels(ctx, tilePal, (x, y) => seededRandom(x * 59 + y * 71));
    // Overlapping curved tile ridges
    ctx.fillStyle = '#870000';
    ctx.fillRect(0, 4, 16, 1);
    ctx.fillRect(0, 9, 16, 1);
    ctx.fillRect(0, 14, 16, 1);
    ctx.fillStyle = '#ff8a65';
    ctx.fillRect(0, 5, 16, 1);
    ctx.fillRect(0, 10, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    tiles['roof_tile'] = c;
  }

  // 36. WINDOW (Framed Glass with Cross Panes for Houses)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    // Wooden frame border
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(0, 0, 16, 16);
    // Glass Panes (transparent cyan-white)
    ctx.fillStyle = 'rgba(179, 229, 252, 0.85)';
    ctx.fillRect(2, 2, 5, 5);
    ctx.fillRect(9, 2, 5, 5);
    ctx.fillRect(2, 9, 5, 5);
    ctx.fillRect(9, 9, 5, 5);
    // Glass reflection gleams
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(10, 3, 2, 2);
    ctx.fillRect(3, 10, 2, 2);
    ctx.fillRect(10, 10, 2, 2);
    tiles['window'] = c;
  }

  // 37. CHEST (Front, Side & Top)
  {
    const cFront = makeCanvas();
    const ctxFront = cFront.getContext('2d');
    ctxFront.drawImage(tiles['planks'], 0, 0);
    // Iron banding
    ctxFront.fillStyle = '#212121';
    ctxFront.fillRect(0, 0, 16, 2);
    ctxFront.fillRect(0, 6, 16, 1);
    ctxFront.fillRect(0, 14, 16, 2);
    ctxFront.fillRect(0, 0, 2, 16);
    ctxFront.fillRect(14, 0, 2, 16);
    // Silver Clasp in center
    ctxFront.fillStyle = '#cfd8dc';
    ctxFront.fillRect(7, 5, 2, 4);
    ctxFront.fillStyle = '#37474f';
    ctxFront.fillRect(7, 7, 2, 1);
    tiles['chest_front'] = cFront;

    const cSide = makeCanvas();
    const ctxSide = cSide.getContext('2d');
    ctxSide.drawImage(tiles['planks'], 0, 0);
    ctxSide.fillStyle = '#212121';
    ctxSide.fillRect(0, 0, 16, 2);
    ctxSide.fillRect(0, 6, 16, 1);
    ctxSide.fillRect(0, 14, 16, 2);
    ctxSide.fillRect(0, 0, 2, 16);
    ctxSide.fillRect(14, 0, 2, 16);
    tiles['chest_side'] = cSide;

    const cTop = makeCanvas();
    const ctxTop = cTop.getContext('2d');
    ctxTop.drawImage(tiles['planks'], 0, 0);
    ctxTop.fillStyle = '#212121';
    ctxTop.strokeRect(1, 1, 14, 14);
    tiles['chest_top'] = cTop;
  }

  // 38. BED (Red Bed with Fluffy Pillow)
  {
    const cTop = makeCanvas();
    const ctxTop = cTop.getContext('2d');
    // Red wool blanket
    ctxTop.fillStyle = '#c62828';
    ctxTop.fillRect(0, 0, 16, 16);
    ctxTop.fillStyle = '#b71c1c';
    ctxTop.fillRect(0, 13, 16, 3);
    // White pillow at head
    ctxTop.fillStyle = '#fafafa';
    ctxTop.fillRect(2, 2, 12, 5);
    ctxTop.fillStyle = '#e0e0e0';
    ctxTop.strokeRect(2, 2, 12, 5);
    tiles['bed_top'] = cTop;

    const cSide = makeCanvas();
    const ctxSide = cSide.getContext('2d');
    // Wooden frame at bottom
    ctxSide.fillStyle = '#5d4037';
    ctxSide.fillRect(0, 10, 16, 6);
    // White sheet & red blanket
    ctxSide.fillStyle = '#fafafa';
    ctxSide.fillRect(0, 8, 16, 2);
    ctxSide.fillStyle = '#c62828';
    ctxSide.fillRect(0, 2, 16, 6);
    tiles['bed_side'] = cSide;
  }

  // 39. TORCH (Wall Torch with Burning Flame)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e1e24';
    ctx.fillRect(0, 0, 16, 16);
    // Wooden stick
    ctx.fillStyle = '#6d4c41';
    ctx.fillRect(7, 5, 2, 10);
    // Glowing flame
    ctx.fillStyle = '#ff6d00';
    ctx.fillRect(6, 2, 4, 4);
    ctx.fillStyle = '#ffd600';
    ctx.fillRect(7, 2, 2, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, 3, 2, 1);
    tiles['torch'] = c;
  }

  // 40. RED WOOL (Plush Cozy Floor Carpet)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const woolPal = ['#b71c1c', '#c62828', '#d32f2f', '#e53935'];
    fillPixels(ctx, woolPal, (x, y) => seededRandom(x * 47 + y * 73));
    tiles['red_wool'] = c;
  }

  // 41. HOUSE BUILDER (Magic Blueprint House Builder)
  {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    // Vibrant blueprint blue
    ctx.fillStyle = '#0d47a1';
    ctx.fillRect(0, 0, 16, 16);
    ctx.strokeStyle = '#42a5f5';
    ctx.strokeRect(1, 1, 14, 14);
    // Golden house icon
    ctx.fillStyle = '#ffd54f';
    // Roof triangle
    ctx.fillRect(7, 3, 2, 1);
    ctx.fillRect(6, 4, 4, 1);
    ctx.fillRect(5, 5, 6, 1);
    ctx.fillRect(4, 6, 8, 1);
    // Walls
    ctx.fillRect(4, 7, 8, 6);
    // Chimney
    ctx.fillRect(10, 2, 2, 3);
    // Doorway
    ctx.fillStyle = '#1565c0';
    ctx.fillRect(7, 9, 2, 4);
    // Sparkle star
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, 3, 1, 1);
    ctx.fillRect(13, 11, 1, 1);
    tiles['house_builder'] = c;
  }

  return tiles;
}

// Map each tile name to its slot in the 8x8 Texture Atlas
const ATLAS_SLOTS = {
  'grass_top': [0, 0],
  'grass_side': [1, 0],
  'dirt': [2, 0],
  'stone': [3, 0],
  'cobblestone': [4, 0],
  'wood_side': [5, 0],
  'wood_top': [6, 0],
  'leaves': [7, 0],

  'planks': [0, 1],
  'brick': [1, 1],
  'sand': [2, 1],
  'glass': [3, 1],
  'diamond_ore': [4, 1],
  'gold_ore': [5, 1],
  'coal_ore': [6, 1],
  'glowstone': [7, 1],

  'tnt_side': [0, 2],
  'tnt_top': [1, 2],
  'tnt_bottom': [2, 2],
  'water': [3, 2],
  'asphalt': [4, 2],
  'road_stripe': [5, 2],
  'concrete': [6, 2],
  'stark_steel': [7, 2],

  'avengers_logo': [0, 3],
  'neon_sign': [1, 3],
  'emerald_ore': [2, 3],
  'emerald_block': [3, 3],
  'farmland': [4, 3],
  'wheat': [5, 3],
  'hay_side': [6, 3],
  'hay_top': [7, 3],

  'furnace_front': [0, 4],
  'furnace_side': [1, 4],
  'furnace_top': [2, 4],
  'crafting_table_top': [3, 4],
  'crafting_table_side': [4, 4],
  'bookshelf': [5, 4],
  'obsidian': [6, 4],
  'lantern': [7, 4],

  // Row 5: House Building Blocks
  'stone_brick': [0, 5],
  'oak_door': [1, 5],
  'roof_tile': [2, 5],
  'window': [3, 5],
  'chest_front': [4, 5],
  'chest_side': [5, 5],
  'chest_top': [6, 5],
  'bed_top': [7, 5],

  // Row 6: Interior & Tools
  'bed_side': [0, 6],
  'torch': [1, 6],
  'red_wool': [2, 6],
  'house_builder': [3, 6]
};

// Block type definitions
export const BLOCK_DEFS = {
  [BLOCK_AIR]: {
    name: 'Ar',
    solid: false,
    transparent: true,
    light: 0,
    faces: null
  },
  [BLOCK_GRASS]: {
    name: 'Bloco de Grama',
    solid: true,
    transparent: false,
    sound: 'grass',
    faces: {
      top: 'grass_top',
      bottom: 'dirt',
      north: 'grass_side',
      south: 'grass_side',
      east: 'grass_side',
      west: 'grass_side'
    }
  },
  [BLOCK_DIRT]: {
    name: 'Terra',
    solid: true,
    transparent: false,
    sound: 'gravel',
    faces: { all: 'dirt' }
  },
  [BLOCK_STONE]: {
    name: 'Pedra',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'stone' }
  },
  [BLOCK_COBBLESTONE]: {
    name: 'Pedregulho',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'cobblestone' }
  },
  [BLOCK_WOOD]: {
    name: 'Tronco de Carvalho',
    solid: true,
    transparent: false,
    sound: 'wood',
    faces: {
      top: 'wood_top',
      bottom: 'wood_top',
      north: 'wood_side',
      south: 'wood_side',
      east: 'wood_side',
      west: 'wood_side'
    }
  },
  [BLOCK_LEAVES]: {
    name: 'Folhas de Carvalho',
    solid: true,
    transparent: true,
    sound: 'grass',
    faces: { all: 'leaves' }
  },
  [BLOCK_PLANKS]: {
    name: 'Tábuas de Carvalho',
    solid: true,
    transparent: false,
    sound: 'wood',
    faces: { all: 'planks' }
  },
  [BLOCK_BRICK]: {
    name: 'Tijolos de Barro',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'brick' }
  },
  [BLOCK_SAND]: {
    name: 'Areia',
    solid: true,
    transparent: false,
    sound: 'sand',
    faces: { all: 'sand' }
  },
  [BLOCK_GLASS]: {
    name: 'Vidro',
    solid: true,
    transparent: true,
    sound: 'glass',
    faces: { all: 'glass' }
  },
  [BLOCK_DIAMOND_ORE]: {
    name: 'Minério de Diamante',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'diamond_ore' }
  },
  [BLOCK_GOLD_ORE]: {
    name: 'Minério de Ouro',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'gold_ore' }
  },
  [BLOCK_COAL_ORE]: {
    name: 'Minério de Carvão',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'coal_ore' }
  },
  [BLOCK_TNT]: {
    name: 'Dinamite TNT',
    solid: true,
    transparent: false,
    sound: 'cloth',
    faces: {
      top: 'tnt_top',
      bottom: 'tnt_bottom',
      north: 'tnt_side',
      south: 'tnt_side',
      east: 'tnt_side',
      west: 'tnt_side'
    }
  },
  [BLOCK_GLOWSTONE]: {
    name: 'Pedra Luminosa',
    solid: true,
    transparent: false,
    light: 15,
    sound: 'glass',
    faces: { all: 'glowstone' }
  },
  [BLOCK_WATER]: {
    name: 'Água',
    solid: false,
    transparent: true,
    isFluid: true,
    sound: 'water',
    faces: { all: 'water' }
  },
  [BLOCK_ASPHALT]: {
    name: 'Asfalto de Nova York',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'asphalt' }
  },
  [BLOCK_ROAD_STRIPE]: {
    name: 'Asfalto com Faixa',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: {
      top: 'road_stripe',
      bottom: 'asphalt',
      north: 'asphalt',
      south: 'asphalt',
      east: 'asphalt',
      west: 'asphalt'
    }
  },
  [BLOCK_CONCRETE]: {
    name: 'Concreto de Manhattan',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'concrete' }
  },
  [BLOCK_STARK_STEEL]: {
    name: 'Aço da Torre Stark',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'stark_steel' }
  },
  [BLOCK_AVENGERS_A]: {
    name: 'Emblema dos Vingadores',
    solid: true,
    transparent: false,
    light: 12,
    sound: 'glass',
    faces: {
      top: 'stark_steel',
      bottom: 'stark_steel',
      north: 'avengers_logo',
      south: 'avengers_logo',
      east: 'avengers_logo',
      west: 'avengers_logo'
    }
  },
  [BLOCK_NEON_SIGN]: {
    name: 'Painel Neon da Times Square',
    solid: true,
    transparent: false,
    light: 14,
    sound: 'glass',
    faces: { all: 'neon_sign' }
  },
  [BLOCK_EMERALD_ORE]: {
    name: 'Minério de Esmeralda',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'emerald_ore' }
  },
  [BLOCK_EMERALD_BLOCK]: {
    name: 'Bloco de Esmeralda',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'emerald_block' }
  },
  [BLOCK_FARMLAND]: {
    name: 'Terra Arada',
    solid: true,
    transparent: false,
    sound: 'gravel',
    faces: {
      top: 'farmland',
      bottom: 'dirt',
      north: 'dirt',
      south: 'dirt',
      east: 'dirt',
      west: 'dirt'
    }
  },
  [BLOCK_WHEAT]: {
    name: 'Plantação de Trigo',
    solid: false,
    transparent: true,
    sound: 'grass',
    faces: { all: 'wheat' }
  },
  [BLOCK_HAY]: {
    name: 'Fardo de Feno',
    solid: true,
    transparent: false,
    sound: 'grass',
    faces: {
      top: 'hay_top',
      bottom: 'hay_top',
      north: 'hay_side',
      south: 'hay_side',
      east: 'hay_side',
      west: 'hay_side'
    }
  },
  [BLOCK_FURNACE]: {
    name: 'Fornalha do Ferreiro',
    solid: true,
    transparent: false,
    light: 13,
    sound: 'stone',
    faces: {
      top: 'furnace_top',
      bottom: 'furnace_top',
      north: 'furnace_front',
      south: 'furnace_side',
      east: 'furnace_side',
      west: 'furnace_side'
    }
  },
  [BLOCK_CRAFTING_TABLE]: {
    name: 'Bancada de Trabalho',
    solid: true,
    transparent: false,
    sound: 'wood',
    faces: {
      top: 'crafting_table_top',
      bottom: 'planks',
      north: 'crafting_table_side',
      south: 'crafting_table_side',
      east: 'crafting_table_side',
      west: 'crafting_table_side'
    }
  },
  [BLOCK_BOOKSHELF]: {
    name: 'Estante de Livros',
    solid: true,
    transparent: false,
    sound: 'wood',
    faces: {
      top: 'planks',
      bottom: 'planks',
      north: 'bookshelf',
      south: 'bookshelf',
      east: 'bookshelf',
      west: 'bookshelf'
    }
  },
  [BLOCK_OBSIDIAN]: {
    name: 'Obsidiana',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'obsidian' }
  },
  [BLOCK_LANTERN]: {
    name: 'Lanterna da Vila',
    solid: true,
    transparent: false,
    light: 15,
    sound: 'glass',
    faces: { all: 'lantern' }
  },
  [BLOCK_STONE_BRICK]: {
    name: 'Tijolos de Pedra',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'stone_brick' }
  },
  [BLOCK_OAK_DOOR]: {
    name: 'Porta de Carvalho',
    solid: true,
    transparent: true,
    sound: 'wood',
    faces: { all: 'oak_door' }
  },
  [BLOCK_ROOF_TILE]: {
    name: 'Telhado de Casa',
    solid: true,
    transparent: false,
    sound: 'stone',
    faces: { all: 'roof_tile' }
  },
  [BLOCK_WINDOW]: {
    name: 'Janela Enquadrada',
    solid: true,
    transparent: true,
    sound: 'glass',
    faces: { all: 'window' }
  },
  [BLOCK_CHEST]: {
    name: 'Baú de Madeira',
    solid: true,
    transparent: false,
    sound: 'wood',
    faces: {
      top: 'chest_top',
      bottom: 'planks',
      north: 'chest_front',
      south: 'chest_side',
      east: 'chest_side',
      west: 'chest_side'
    }
  },
  [BLOCK_BED]: {
    name: 'Cama Macia',
    solid: true,
    transparent: false,
    sound: 'wood',
    faces: {
      top: 'bed_top',
      bottom: 'planks',
      north: 'bed_side',
      south: 'bed_side',
      east: 'bed_side',
      west: 'bed_side'
    }
  },
  [BLOCK_TORCH]: {
    name: 'Tocha de Parede',
    solid: false,
    transparent: true,
    light: 15,
    sound: 'wood',
    faces: { all: 'torch' }
  },
  [BLOCK_RED_WOOL]: {
    name: 'Lã / Carpete Vermelho',
    solid: true,
    transparent: false,
    sound: 'grass',
    faces: { all: 'red_wool' }
  },
  [BLOCK_HOUSE_BUILDER]: {
    name: 'Construtor de Casa (Mágico)',
    solid: true,
    transparent: false,
    light: 12,
    sound: 'wood',
    faces: { all: 'house_builder' }
  }
};

export class TextureManager {
  constructor() {
    this.hdScale = 2; // 32x32 HD per tile -> 256x256 fast crisp atlas (4x faster load & GPU!)
    this.hdSize = ATLAS_SIZE * this.hdScale;

    this.atlasCanvas = document.createElement('canvas');
    this.atlasCanvas.width = this.hdSize;
    this.atlasCanvas.height = this.hdSize;
    this.ctx = this.atlasCanvas.getContext('2d');

    this.bumpCanvas = document.createElement('canvas');
    this.bumpCanvas.width = this.hdSize;
    this.bumpCanvas.height = this.hdSize;
    this.bumpCtx = this.bumpCanvas.getContext('2d');

    this.roughCanvas = document.createElement('canvas');
    this.roughCanvas.width = this.hdSize;
    this.roughCanvas.height = this.hdSize;
    this.roughCtx = this.roughCanvas.getContext('2d');

    this.tiles = createTileCanvases();
    this.buildAtlas();
    this.createTexture();
    this.cacheIcons();
  }

  buildAtlas() {
    const S = this.hdScale;
    const hdTile = TILE_SIZE * S;
    this.ctx.clearRect(0, 0, this.hdSize, this.hdSize);
    this.ctx.imageSmoothingEnabled = false;

    // Glossy/metallic tile names for PBR roughness map
    const glossyTiles = new Set([
      'diamond_ore', 'gold_ore', 'emerald_ore', 'emerald_block', 'glass',
      'window', 'stark_steel', 'avengers_a', 'neon_sign', 'glowstone',
      'lantern', 'obsidian', 'water'
    ]);

    for (const [name, [col, row]] of Object.entries(ATLAS_SLOTS)) {
      const tile = this.tiles[name];
      if (!tile) continue;

      const dx = col * hdTile;
      const dy = row * hdTile;

      // 1. Draw crisp base tile upscaled 4x
      this.ctx.drawImage(tile, 0, 0, TILE_SIZE, TILE_SIZE, dx, dy, hdTile, hdTile);

      // 2. Add realistic HD micro-detail grain & subtle 3D pixel bevels + build Bump & Roughness maps
      const srcImg = this.ctx.getImageData(dx, dy, hdTile, hdTile);
      const data = srcImg.data;
      const bumpImg = this.bumpCtx.createImageData(hdTile, hdTile);
      const bData = bumpImg.data;
      const roughImg = this.roughCtx.createImageData(hdTile, hdTile);
      const rData = roughImg.data;

      const isGlossy = glossyTiles.has(name);
      const isLeaves = (name === 'leaves' || name === 'wheat');
      const isBrick = (name === 'brick' || name === 'stone_brick' || name === 'planks' || name === 'roof_tile');

      for (let py = 0; py < hdTile; py++) {
        for (let px = 0; px < hdTile; px++) {
          const idx = (py * hdTile + px) * 4;
          const alpha = data[idx + 3];
          if (alpha < 10) {
            bData[idx + 3] = 255;
            rData[idx] = 220; rData[idx + 1] = 220; rData[idx + 2] = 220; rData[idx + 3] = 255;
            continue;
          }

          // Subtle sub-pixel realistic micro-grain & bevel inside each 4x4 texel
          const sx = px % S;
          const sy = py % S;
          const microNoise = (seededRandom((dx + px) * 19.3 + (dy + py) * 47.7) - 0.5) * 18;
          let bevel = 0;
          if (!isLeaves) {
            if (sy === 0 || sx === 0) bevel += 7;
            if (sy === S - 1 || sx === S - 1) bevel -= 8;
          }
          // Subtle mortar / plank groove relief
          let groove = 0;
          if (isBrick && (py % 16 === 0 || px % 32 === 0)) groove = -28;

          const r = Math.max(0, Math.min(255, data[idx] + microNoise + bevel + groove * 0.5));
          const g = Math.max(0, Math.min(255, data[idx + 1] + microNoise + bevel + groove * 0.5));
          const b = Math.max(0, Math.min(255, data[idx + 2] + microNoise + bevel + groove * 0.5));
          data[idx] = r;
          data[idx + 1] = g;
          data[idx + 2] = b;

          // Height/Bump value from luminance + groove + micro-relief
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const hVal = Math.max(0, Math.min(255, lum + bevel * 2.2 + groove * 2.0 + microNoise * 1.4));
          bData[idx] = hVal;
          bData[idx + 1] = hVal;
          bData[idx + 2] = hVal;
          bData[idx + 3] = 255;

          // PBR Roughness: low (shiny 45-95) for gems/glass/metal, high (175-235) for natural stone/wood/grass
          const brightSpec = (lum > 185 && isGlossy) ? 45 : (isGlossy ? 95 : 210);
          const rVal = Math.max(30, Math.min(245, brightSpec - microNoise * 0.8));
          rData[idx] = rVal;
          rData[idx + 1] = rVal;
          rData[idx + 2] = rVal;
          rData[idx + 3] = 255;
        }
      }

      this.ctx.putImageData(srcImg, dx, dy);
      this.bumpCtx.putImageData(bumpImg, dx, dy);
      this.roughCtx.putImageData(roughImg, dx, dy);
    }
  }

  createTexture() {
    this.texture = new THREE.CanvasTexture(this.atlasCanvas);
    this.texture.magFilter = THREE.LinearFilter;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.generateMipmaps = true;
    this.texture.anisotropy = 4;
    this.texture.colorSpace = THREE.SRGBColorSpace;

    this.bumpTexture = new THREE.CanvasTexture(this.bumpCanvas);
    this.bumpTexture.magFilter = THREE.LinearFilter;
    this.bumpTexture.minFilter = THREE.LinearMipmapLinearFilter;
    this.bumpTexture.generateMipmaps = true;

    this.roughnessTexture = new THREE.CanvasTexture(this.roughCanvas);
    this.roughnessTexture.magFilter = THREE.LinearFilter;
    this.roughnessTexture.minFilter = THREE.LinearMipmapLinearFilter;
    this.roughnessTexture.generateMipmaps = true;
  }

  // Get UV coordinates for a specific face texture name
  // Returns [uMin, vMin, uMax, vMax] in 0..1 space
  getUVs(tileName) {
    const slot = ATLAS_SLOTS[tileName] || [0, 0];
    const [col, row] = slot;
    const eps = 0.0018; // prevent mipmap seam bleeding between HD atlas tiles
    const uMin = col / ATLAS_GRID + eps;
    const uMax = (col + 1) / ATLAS_GRID - eps;
    // In Three.js, UV coordinate V=0 is bottom and V=1 is top
    const vMax = 1.0 - (row / ATLAS_GRID) - eps;
    const vMin = 1.0 - ((row + 1) / ATLAS_GRID) + eps;
    return [uMin, vMin, uMax, vMax];
  }

  // Get face tile name for a block type and face direction
  // face: 'top', 'bottom', 'north', 'south', 'east', 'west'
  getTileForFace(blockType, face) {
    const def = BLOCK_DEFS[blockType];
    if (!def || !def.faces) return 'dirt';
    if (def.faces.all) return def.faces.all;
    return def.faces[face] || def.faces.north || 'dirt';
  }

  // Generate an isometric or 2D preview icon Data URL for UI
  cacheIcons() {
    this.icons = {};
    for (const [idStr, def] of Object.entries(BLOCK_DEFS)) {
      const id = parseInt(idStr, 10);
      if (id === BLOCK_AIR) continue;
      this.icons[id] = this.renderBlockIcon(id);
    }
  }

  renderBlockIcon(blockType) {
    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 48;
    iconCanvas.height = 48;
    const ctx = iconCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const topTile = this.tiles[this.getTileForFace(blockType, 'top')];
    const sideTile = this.tiles[this.getTileForFace(blockType, 'north')];
    const rightTile = this.tiles[this.getTileForFace(blockType, 'east')];

    if (!topTile || !sideTile) return '';

    // Draw stylized 2.5D isometric voxel cube icon
    const ox = 24, oy = 24;

    // We can draw a clean, sharp pixel isometric cube:
    // Top face
    ctx.save();
    ctx.transform(0.7071, -0.4082, 0.7071, 0.4082, ox, oy - 8);
    ctx.drawImage(topTile, -8, -8, 16, 16);
    ctx.restore();

    // Left face (shaded slightly darker)
    ctx.save();
    ctx.transform(0.7071, 0.4082, 0, 0.8165, ox - 11.3, oy + 4.5);
    ctx.drawImage(sideTile, -8, -8, 16, 16);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();

    // Right face (shaded darker)
    ctx.save();
    ctx.transform(0.7071, -0.4082, 0, 0.8165, ox, oy + 11);
    ctx.drawImage(rightTile || sideTile, -8, -8, 16, 16);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(-8, -8, 16, 16);
    ctx.restore();

    return iconCanvas.toDataURL();
  }
}
