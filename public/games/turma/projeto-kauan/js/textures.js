// Procedural Pixel-Art Texture Generator for Minecraft Three.js
// Ultra-Lightweight Edition (MeshBasicMaterial with baked face lighting, zero heavy shaders!)
import * as THREE from '../libs/three.module.js';

// Helper to generate a 16x16 canvas texture
function createPixelTexture(drawFn) {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    drawFn(ctx);

    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return { texture, canvas };
}

// Pseudo-random noise for pixel art dithering
function pRnd(x, y, seed = 42) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
    return n - Math.floor(n);
}

// Texture drawing functions
function drawDirt(ctx) {
    const colors = ['#866043', '#775237', '#69462D', '#5E3E26', '#4A311D'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const idx = Math.floor(pRnd(x, y, 1) * colors.length);
            ctx.fillStyle = colors[idx];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawGrassTop(ctx) {
    const colors = ['#5E9439', '#558833', '#4D7D2D', '#68A43E', '#416B25'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            const idx = Math.floor(pRnd(x, y, 2) * colors.length);
            ctx.fillStyle = colors[idx];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawGrassSide(ctx) {
    drawDirt(ctx);
    const grassColors = ['#5E9439', '#558833', '#4D7D2D', '#68A43E'];
    for (let x = 0; x < 16; x++) {
        const depth = 2 + Math.floor(pRnd(x, 0, 3) * 3);
        for (let y = 0; y < depth; y++) {
            ctx.fillStyle = grassColors[Math.floor(pRnd(x, y, 4) * grassColors.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawStone(ctx) {
    const colors = ['#858585', '#7D7D7D', '#727272', '#686868', '#5E5E5E', '#919191'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            ctx.fillStyle = colors[Math.floor(pRnd(x, y, 5) * colors.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawCobblestone(ctx) {
    drawStone(ctx);
    ctx.fillStyle = '#3F3F3F';
    const cracks = [
        [0, 4, 16, 1], [0, 9, 16, 1], [0, 14, 16, 1],
        [4, 0, 1, 4], [11, 0, 1, 4],
        [7, 5, 1, 4], [14, 5, 1, 4],
        [3, 10, 1, 4], [10, 10, 1, 4]
    ];
    cracks.forEach(([cx, cy, cw, ch]) => ctx.fillRect(cx, cy, cw, ch));
}

function drawBedrock(ctx) {
    const colors = ['#111111', '#222222', '#383838', '#505050', '#000000'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            ctx.fillStyle = colors[Math.floor(pRnd(x, y, 6) * colors.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawOakLogSide(ctx) {
    const bark = ['#6B5335', '#5C4427', '#4E371D', '#3E2A12', '#7A5E3E'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            ctx.fillStyle = bark[Math.floor(pRnd(Math.floor(x / 2), y, 7) * bark.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawOakLogTop(ctx) {
    ctx.fillStyle = '#4E371D';
    ctx.fillRect(0, 0, 16, 16);
    const rings = ['#9A7A4D', '#B38E5A', '#A38150', '#C59E68'];
    for (let y = 2; y < 14; y++) {
        for (let x = 2; x < 14; x++) {
            const dist = Math.sqrt((x - 7.5)**2 + (y - 7.5)**2);
            if (dist < 6) {
                const ringIdx = (Math.floor(dist * 1.5)) % rings.length;
                ctx.fillStyle = rings[ringIdx];
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }
    ctx.fillStyle = '#6E522F';
    ctx.fillRect(7, 7, 2, 2);
}

function drawLeaves(ctx) {
    ctx.clearRect(0, 0, 16, 16);
    const leafColors = ['#2F671E', '#3A7D26', '#469230', '#265317'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            if (pRnd(x, y, 9) > 0.2) {
                ctx.fillStyle = leafColors[Math.floor(pRnd(x, y, 8) * leafColors.length)];
                ctx.fillRect(x, y, 1, 1);
            }
        }
    }
}

function drawSand(ctx) {
    const colors = ['#DFD59A', '#D8CC8C', '#CEBF7C', '#DDD292', '#BFB06E'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            ctx.fillStyle = colors[Math.floor(pRnd(x, y, 10) * colors.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawGlass(ctx) {
    ctx.clearRect(0, 0, 16, 16);
    ctx.fillStyle = 'rgba(215, 240, 255, 0.9)';
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 15, 16, 1);
    ctx.fillRect(0, 0, 1, 16);
    ctx.fillRect(15, 0, 1, 16);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(2, 2, 2, 1);
    ctx.fillRect(3, 3, 2, 1);
    ctx.fillRect(8, 2, 2, 1);
    ctx.fillRect(9, 3, 2, 1);
    ctx.fillStyle = 'rgba(180, 220, 245, 0.2)';
    ctx.fillRect(1, 1, 14, 14);
}

function drawWater(ctx) {
    ctx.fillStyle = 'rgba(38, 92, 217, 0.85)';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = 'rgba(74, 133, 255, 0.6)';
    for (let y = 0; y < 16; y += 4) {
        for (let x = 0; x < 16; x += 3) {
            ctx.fillRect((x + (y % 8)) % 16, y, 2, 1);
        }
    }
}

function drawPlanks(ctx) {
    const wood = ['#BA8F58', '#AB814B', '#9D733F', '#BE935D'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            ctx.fillStyle = wood[Math.floor(pRnd(x, y, 11) * wood.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
    ctx.fillStyle = '#654720';
    [0, 4, 8, 12].forEach(y => ctx.fillRect(0, y, 16, 1));
}

function drawBrick(ctx) {
    ctx.fillStyle = '#C8C4BE';
    ctx.fillRect(0, 0, 16, 16);
    const bricks = ['#9E3D29', '#B1452F', '#8C3523'];
    for (let row = 0; row < 4; row++) {
        const y = row * 4 + 1;
        const offset = (row % 2) * 4;
        for (let x = 0; x < 16; x++) {
            if ((x + offset) % 8 !== 7) {
                ctx.fillStyle = bricks[Math.floor(pRnd(x, y, 12) * bricks.length)];
                ctx.fillRect(x, y, 1, 3);
            }
        }
    }
}

function drawOre(ctx, oreColor, oreHighlight) {
    drawStone(ctx);
    const spots = [
        [3, 3], [4, 3], [3, 4],
        [10, 4], [11, 4],
        [6, 9], [7, 9],
        [12, 11], [13, 11],
        [4, 12], [5, 12]
    ];
    ctx.fillStyle = oreColor;
    spots.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
    ctx.fillStyle = oreHighlight;
    spots.filter((_, i) => i % 2 === 0).forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));
}

function drawTNT(ctx, side = true) {
    if (!side) {
        ctx.fillStyle = '#B22222';
        ctx.fillRect(0, 0, 16, 16);
        ctx.fillStyle = '#654321';
        ctx.fillRect(6, 6, 4, 4);
        return;
    }
    ctx.fillStyle = '#D32F2F';
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 5, 16, 6);
    ctx.fillStyle = '#000000';
    // TNT text
    ctx.fillRect(1, 6, 3, 1); ctx.fillRect(2, 7, 1, 3);
    ctx.fillRect(6, 6, 1, 4); ctx.fillRect(7, 7, 1, 1); ctx.fillRect(8, 8, 1, 1); ctx.fillRect(9, 6, 1, 4);
    ctx.fillRect(12, 6, 3, 1); ctx.fillRect(13, 7, 1, 3);
}

function drawGlowstone(ctx) {
    const colors = ['#FFE87C', '#FFD151', '#F5AF25', '#E68E00'];
    for (let y = 0; y < 16; y++) {
        for (let x = 0; x < 16; x++) {
            ctx.fillStyle = colors[Math.floor(pRnd(x, y, 13) * colors.length)];
            ctx.fillRect(x, y, 1, 1);
        }
    }
}

function drawBookshelf(ctx) {
    drawPlanks(ctx);
    ctx.fillStyle = '#2A1808';
    ctx.fillRect(1, 1, 14, 6);
    ctx.fillRect(1, 9, 14, 6);
    const bookColors = ['#992222', '#2266AA', '#338833', '#CC8822'];
    for (let y of [1, 9]) {
        for (let x = 2; x < 14; x += 2) {
            ctx.fillStyle = bookColors[Math.floor(pRnd(x, y, 14) * bookColors.length)];
            ctx.fillRect(x, y + 1, 1, 5);
        }
    }
}

// Generate textures dictionary with ULTRA-LIGHT MeshBasicMaterial
export function initBlockRegistry() {
    const raw = {};
    const reg = (id, draw) => {
        raw[id] = createPixelTexture(draw);
    };

    reg('dirt', drawDirt);
    reg('grass_top', drawGrassTop);
    reg('grass_side', drawGrassSide);
    reg('stone', drawStone);
    reg('cobble', drawCobblestone);
    reg('bedrock', drawBedrock);
    reg('oak_log_side', drawOakLogSide);
    reg('oak_log_top', drawOakLogTop);
    reg('leaves', drawLeaves);
    reg('sand', drawSand);
    reg('glass', drawGlass);
    reg('water', drawWater);
    reg('planks', drawPlanks);
    reg('brick', drawBrick);
    reg('diamond_ore', ctx => drawOre(ctx, '#00FFFF', '#FFFFFF'));
    reg('gold_ore', ctx => drawOre(ctx, '#FFD700', '#FFF8DC'));
    reg('iron_ore', ctx => drawOre(ctx, '#D2B48C', '#F5DEB3'));
    reg('coal_ore', ctx => drawOre(ctx, '#222222', '#444444'));
    reg('tnt_side', ctx => drawTNT(ctx, true));
    reg('tnt_top', ctx => drawTNT(ctx, false));
    reg('glowstone', drawGlowstone);
    reg('bookshelf', drawBookshelf);

    // Face brightness multipliers (Classic Minecraft Baked Face Shading)
    // [+X: 0.72, -X: 0.72, +Y (Top): 1.0, -Y (Bot): 0.55, +Z: 0.85, -Z: 0.85]
    const FACE_TINTS = [
        new THREE.Color(0xB8B8B8), // +X East
        new THREE.Color(0xB8B8B8), // -X West
        new THREE.Color(0xFFFFFF), // +Y Top (Full light)
        new THREE.Color(0x8C8C8C), // -Y Bottom (Shadow)
        new THREE.Color(0xD9D9D9), // +Z South
        new THREE.Color(0xD9D9D9)  // -Z North
    ];

    // Build 6 ultra-fast MeshBasicMaterial faces
    const makeCubeMat = (sideTex, topTex = sideTex, botTex = sideTex, options = {}) => {
        const texMap = [sideTex, sideTex, topTex, botTex, sideTex, sideTex];
        return texMap.map((t, idx) => {
            return new THREE.MeshBasicMaterial({
                map: t.texture,
                color: FACE_TINTS[idx],
                transparent: options.transparent || false,
                opacity: options.opacity !== undefined ? options.opacity : 1.0,
                alphaTest: options.alphaTest || 0,
                fog: true
            });
        });
    };

    const BLOCKS = {
        0: { id: 0, name: 'Ar', solid: false, transparent: true },
        1: {
            id: 1, name: 'Grama', solid: true, sound: 'grass', hardness: 0.4,
            materials: makeCubeMat(raw['grass_side'], raw['grass_top'], raw['dirt']),
            icon: raw['grass_side'].canvas.toDataURL()
        },
        2: {
            id: 2, name: 'Terra', solid: true, sound: 'grass', hardness: 0.4,
            materials: makeCubeMat(raw['dirt']),
            icon: raw['dirt'].canvas.toDataURL()
        },
        3: {
            id: 3, name: 'Pedra', solid: true, sound: 'stone', hardness: 1.0,
            materials: makeCubeMat(raw['stone']),
            icon: raw['stone'].canvas.toDataURL()
        },
        4: {
            id: 4, name: 'Pedregulho', solid: true, sound: 'stone', hardness: 1.2,
            materials: makeCubeMat(raw['cobble']),
            icon: raw['cobble'].canvas.toDataURL()
        },
        5: {
            id: 5, name: 'Tronco de Carvalho', solid: true, sound: 'wood', hardness: 1.2,
            materials: makeCubeMat(raw['oak_log_side'], raw['oak_log_top'], raw['oak_log_top']),
            icon: raw['oak_log_side'].canvas.toDataURL()
        },
        6: {
            id: 6, name: 'Folhas', solid: true, sound: 'grass', hardness: 0.2, transparent: true,
            materials: makeCubeMat(raw['leaves'], raw['leaves'], raw['leaves'], { transparent: true, alphaTest: 0.4 }),
            icon: raw['leaves'].canvas.toDataURL()
        },
        7: {
            id: 7, name: 'Tábuas de Madeira', solid: true, sound: 'wood', hardness: 0.8,
            materials: makeCubeMat(raw['planks']),
            icon: raw['planks'].canvas.toDataURL()
        },
        8: {
            id: 8, name: 'Areia', solid: true, sound: 'sand', hardness: 0.4,
            materials: makeCubeMat(raw['sand']),
            icon: raw['sand'].canvas.toDataURL()
        },
        9: {
            id: 9, name: 'Vidro', solid: true, sound: 'glass', hardness: 0.3, transparent: true,
            materials: makeCubeMat(raw['glass'], raw['glass'], raw['glass'], { transparent: true, opacity: 0.8 }),
            icon: raw['glass'].canvas.toDataURL()
        },
        10: {
            id: 10, name: 'Tijolos', solid: true, sound: 'stone', hardness: 1.5,
            materials: makeCubeMat(raw['brick']),
            icon: raw['brick'].canvas.toDataURL()
        },
        11: {
            id: 11, name: 'Minério de Diamante', solid: true, sound: 'stone', hardness: 2.5,
            materials: makeCubeMat(raw['diamond_ore']),
            icon: raw['diamond_ore'].canvas.toDataURL()
        },
        12: {
            id: 12, name: 'Minério de Ouro', solid: true, sound: 'stone', hardness: 2.0,
            materials: makeCubeMat(raw['gold_ore']),
            icon: raw['gold_ore'].canvas.toDataURL()
        },
        13: {
            id: 13, name: 'Minério de Ferro', solid: true, sound: 'stone', hardness: 1.8,
            materials: makeCubeMat(raw['iron_ore']),
            icon: raw['iron_ore'].canvas.toDataURL()
        },
        14: {
            id: 14, name: 'Minério de Carvão', solid: true, sound: 'stone', hardness: 1.4,
            materials: makeCubeMat(raw['coal_ore']),
            icon: raw['coal_ore'].canvas.toDataURL()
        },
        15: {
            id: 15, name: 'TNT', solid: true, sound: 'grass', hardness: 0.1,
            materials: makeCubeMat(raw['tnt_side'], raw['tnt_top'], raw['tnt_top']),
            icon: raw['tnt_side'].canvas.toDataURL()
        },
        16: {
            id: 16, name: 'Pedra Luminosa', solid: true, sound: 'glass', hardness: 0.4,
            materials: makeCubeMat(raw['glowstone'], raw['glowstone'], raw['glowstone']),
            icon: raw['glowstone'].canvas.toDataURL()
        },
        17: {
            id: 17, name: 'Estante de Livros', solid: true, sound: 'wood', hardness: 1.0,
            materials: makeCubeMat(raw['bookshelf'], raw['planks'], raw['planks']),
            icon: raw['bookshelf'].canvas.toDataURL()
        },
        18: {
            id: 18, name: 'Rocha Matriz', solid: true, sound: 'stone', hardness: 9999,
            materials: makeCubeMat(raw['bedrock']),
            icon: raw['bedrock'].canvas.toDataURL()
        },
        19: {
            id: 19, name: 'Água', solid: false, sound: 'water', hardness: 9999, transparent: true,
            materials: makeCubeMat(raw['water'], raw['water'], raw['water'], { transparent: true, opacity: 0.7 }),
            icon: raw['water'].canvas.toDataURL()
        }
    };

    return BLOCKS;
}
