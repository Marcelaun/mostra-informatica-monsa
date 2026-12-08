import * as THREE from 'three';

// Tipos de blocos disponíveis (Expandido com blocos clássicos e Naruto Jedi X)
export const BLOCK_TYPES = {
  AIR: 0,
  GRASS: 1,
  DIRT: 2,
  STONE: 3,
  WOOD: 4,
  LEAVES: 5,
  PLANKS: 6,
  BRICKS: 7,
  SAND: 8,
  GLASS: 9,
  COAL_ORE: 10,
  // Novos blocos do Criativo
  COBBLESTONE: 11,
  STONE_BRICKS: 12,
  OBSIDIAN: 13,
  GOLD_BLOCK: 14,
  DIAMOND_BLOCK: 15,
  // Blocos temáticos Naruto Jedi X
  CHAKRA_CRYSTAL: 16,
  KONOHA_TORII: 17,
  TATAMI_DOJO: 18,
  HOKAGE_STONE: 19
};

// Informações completas dos Blocos e Categorias do Menu Criativo
export const CREATIVE_CATEGORIES = {
  BUILDING: 'Construção',
  NATURE: 'Natureza & Terreno',
  MINERALS: 'Minérios & Riquezas',
  NARUTO_JEDI: 'Naruto Jedi X'
};

export const ALL_BLOCKS_INFO = [
  // Categoria: Construção
  { id: BLOCK_TYPES.PLANKS, name: 'Pranchas de Carvalho', category: CREATIVE_CATEGORIES.BUILDING, color: '#b9935a' },
  { id: BLOCK_TYPES.BRICKS, name: 'Tijolos Vermelhos', category: CREATIVE_CATEGORIES.BUILDING, color: '#9c4d38' },
  { id: BLOCK_TYPES.COBBLESTONE, name: 'Pedregulho (Cobblestone)', category: CREATIVE_CATEGORIES.BUILDING, color: '#636363' },
  { id: BLOCK_TYPES.STONE_BRICKS, name: 'Tijolos de Pedra', category: CREATIVE_CATEGORIES.BUILDING, color: '#7a7a7a' },
  { id: BLOCK_TYPES.GLASS, name: 'Vidro Translúcido', category: CREATIVE_CATEGORIES.BUILDING, color: '#c0e8ff' },
  
  // Categoria: Natureza
  { id: BLOCK_TYPES.GRASS, name: 'Bloco de Grama', category: CREATIVE_CATEGORIES.NATURE, color: '#5b8e34' },
  { id: BLOCK_TYPES.DIRT, name: 'Terra Compacta', category: CREATIVE_CATEGORIES.NATURE, color: '#866043' },
  { id: BLOCK_TYPES.STONE, name: 'Pedra Natural', category: CREATIVE_CATEGORIES.NATURE, color: '#7a7a7a' },
  { id: BLOCK_TYPES.WOOD, name: 'Tronco de Carvalho', category: CREATIVE_CATEGORIES.NATURE, color: '#685332' },
  { id: BLOCK_TYPES.LEAVES, name: 'Folhas de Carvalho', category: CREATIVE_CATEGORIES.NATURE, color: '#387322' },
  { id: BLOCK_TYPES.SAND, name: 'Areia do Deserto', category: CREATIVE_CATEGORIES.NATURE, color: '#ded18f' },
  
  // Categoria: Minerais
  { id: BLOCK_TYPES.COAL_ORE, name: 'Minério de Carvão', category: CREATIVE_CATEGORIES.MINERALS, color: '#363636' },
  { id: BLOCK_TYPES.GOLD_BLOCK, name: 'Bloco de Ouro Puro', category: CREATIVE_CATEGORIES.MINERALS, color: '#fcd02c' },
  { id: BLOCK_TYPES.DIAMOND_BLOCK, name: 'Bloco de Diamante', category: CREATIVE_CATEGORIES.MINERALS, color: '#5de3de' },
  { id: BLOCK_TYPES.OBSIDIAN, name: 'Obsidiana Negra', category: CREATIVE_CATEGORIES.MINERALS, color: '#261b3b' },
  
  // Categoria: Naruto Jedi X
  { id: BLOCK_TYPES.CHAKRA_CRYSTAL, name: 'Cristal de Chakra Azul', category: CREATIVE_CATEGORIES.NARUTO_JEDI, color: '#00d2ff' },
  { id: BLOCK_TYPES.KONOHA_TORII, name: 'Madeira Vermelha de Konoha', category: CREATIVE_CATEGORIES.NARUTO_JEDI, color: '#c52828' },
  { id: BLOCK_TYPES.TATAMI_DOJO, name: 'Tatami do Dojo Shinobi', category: CREATIVE_CATEGORIES.NARUTO_JEDI, color: '#b09f6b' },
  { id: BLOCK_TYPES.HOKAGE_STONE, name: 'Pedra do Monumento Hokage', category: CREATIVE_CATEGORIES.NARUTO_JEDI, color: '#82786b' }
];

// Hotbar inicial padrão (9 slots)
export const DEFAULT_HOTBAR = [
  BLOCK_TYPES.GRASS,
  BLOCK_TYPES.DIRT,
  BLOCK_TYPES.STONE,
  BLOCK_TYPES.WOOD,
  BLOCK_TYPES.LEAVES,
  BLOCK_TYPES.PLANKS,
  BLOCK_TYPES.CHAKRA_CRYSTAL,
  BLOCK_TYPES.KONOHA_TORII,
  BLOCK_TYPES.GLASS
];

// Helper para ruído pseudo-aleatório consistente em pixels
function seededRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Gerador de textura procedural 16x16 em pixel-art
function createPixelCanvas(width = 16, height = 16, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Geradores de texturas
export function createBlockTextures() {
  // 1. Terra
  const dirtTex = createPixelCanvas(16, 16, (ctx) => {
    const baseColors = ['#866043', '#79553a', '#6f4e35', '#916a4b', '#5c3e28'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 17 + y * 31) * baseColors.length);
        ctx.fillStyle = baseColors[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 2. Grama Topo
  const grassTopTex = createPixelCanvas(16, 16, (ctx) => {
    const greens = ['#5e9336', '#52832f', '#6ba33e', '#487528', '#649c39'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 19 + y * 29) * greens.length);
        ctx.fillStyle = greens[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 3. Grama Lateral
  const grassSideTex = createPixelCanvas(16, 16, (ctx) => {
    const dirtColors = ['#866043', '#79553a', '#6f4e35', '#916a4b'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 17 + y * 31) * dirtColors.length);
        ctx.fillStyle = dirtColors[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    const greens = ['#5e9336', '#52832f', '#6ba33e', '#487528'];
    for (let x = 0; x < 16; x++) {
      const drop = 2 + Math.floor(seededRandom(x * 13) * 3);
      for (let y = 0; y <= drop; y++) {
        const rand = Math.floor(seededRandom(x * 23 + y * 7) * greens.length);
        ctx.fillStyle = greens[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 4. Pedra
  const stoneTex = createPixelCanvas(16, 16, (ctx) => {
    const grays = ['#757575', '#6b6b6b', '#828282', '#5e5e5e', '#8c8c8c'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 41 + y * 53) * grays.length);
        ctx.fillStyle = grays[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 5. Tronco de Madeira Lateral
  const woodSideTex = createPixelCanvas(16, 16, (ctx) => {
    const bark = ['#624e30', '#564429', '#6c5636', '#4a3a22'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const colShift = Math.floor(seededRandom(x * 37) * bark.length);
        const noise = Math.floor(seededRandom(x * 7 + y * 13) * 2);
        const colorIdx = (colShift + noise) % bark.length;
        ctx.fillStyle = bark[colorIdx];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 6. Tronco de Madeira Topo
  const woodTopTex = createPixelCanvas(16, 16, (ctx) => {
    const outer = '#4a3a22';
    const innerLight = '#a68759';
    const innerDark = '#8e7146';
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const dx = x - 7.5;
        const dy = y - 7.5;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > 6.5) ctx.fillStyle = outer;
        else if (dist > 4.5) ctx.fillStyle = innerDark;
        else if (dist > 2.5) ctx.fillStyle = innerLight;
        else ctx.fillStyle = innerDark;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 7. Folhas
  const leavesTex = createPixelCanvas(16, 16, (ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    const leafColors = ['#2e6b18', '#387e1f', '#469b27', '#225511'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const isTransparent = seededRandom(x * 11 + y * 17) > 0.82;
        if (!isTransparent) {
          const rand = Math.floor(seededRandom(x * 3 + y * 5) * leafColors.length);
          ctx.fillStyle = leafColors[rand];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });

  // 8. Pranchas
  const planksTex = createPixelCanvas(16, 16, (ctx) => {
    const plankColors = ['#b8945f', '#a98552', '#c5a069', '#9b7948'];
    for (let y = 0; y < 16; y++) {
      const plankRow = Math.floor(y / 4);
      for (let x = 0; x < 16; x++) {
        if (y % 4 === 3) ctx.fillStyle = '#6e5430';
        else {
          const rand = Math.floor(seededRandom(x * 7 + plankRow * 19 + y) * plankColors.length);
          ctx.fillStyle = plankColors[rand];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 9. Tijolos
  const bricksTex = createPixelCanvas(16, 16, (ctx) => {
    const mortar = '#d3c9be';
    const brickRed = ['#9e4733', '#8f3e2b', '#aa503b', '#803423'];
    for (let y = 0; y < 16; y++) {
      const row = Math.floor(y / 4);
      for (let x = 0; x < 16; x++) {
        const offset = (row % 2 === 0) ? 0 : 4;
        const col = (x + offset) % 8;
        if (y % 4 === 3 || col === 7) ctx.fillStyle = mortar;
        else {
          const rand = Math.floor(seededRandom(x * 9 + y * 13) * brickRed.length);
          ctx.fillStyle = brickRed[rand];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 10. Areia
  const sandTex = createPixelCanvas(16, 16, (ctx) => {
    const sandColors = ['#ded18f', '#d4c682', '#e5d99c', '#c8b975'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 23 + y * 43) * sandColors.length);
        ctx.fillStyle = sandColors[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 11. Vidro
  const glassTex = createPixelCanvas(16, 16, (ctx) => {
    ctx.clearRect(0, 0, 16, 16);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (x === 0 || x === 15 || y === 0 || y === 15) {
          ctx.fillStyle = 'rgba(215, 238, 255, 0.7)';
          ctx.fillRect(x, y, 1, 1);
        } else if ((x === y && x >= 3 && x <= 6) || (x === y + 1 && x >= 4 && x <= 7)) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.fillRect(x, y, 1, 1);
        } else if (x === 11 && y === 11) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
          ctx.fillRect(x, y, 1, 1);
        } else {
          ctx.fillStyle = 'rgba(190, 220, 245, 0.18)';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  });

  // 12. Minério de Carvão
  const coalOreTex = createPixelCanvas(16, 16, (ctx) => {
    const stoneGrays = ['#757575', '#6b6b6b', '#828282'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 41 + y * 53) * stoneGrays.length);
        ctx.fillStyle = stoneGrays[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // Manchas de carvão
    const coalSpots = [[3,4], [4,4], [4,5], [9,3], [10,3], [10,4], [6,10], [7,10], [7,11], [12,11], [13,11]];
    ctx.fillStyle = '#1e1e1e';
    for (const [cx, cy] of coalSpots) {
      ctx.fillRect(cx, cy, 1, 1);
      if (Math.random() > 0.3) ctx.fillRect(cx+1, cy, 1, 1);
    }
  });

  // 13. Pedregulho (Cobblestone)
  const cobbleTex = createPixelCanvas(16, 16, (ctx) => {
    const rocks = ['#525252', '#636363', '#777777', '#424242', '#363636'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 29 + y * 47) * rocks.length);
        ctx.fillStyle = rocks[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 14. Tijolos de Pedra (Stone Bricks)
  const stoneBricksTex = createPixelCanvas(16, 16, (ctx) => {
    const grays = ['#7c7c7c', '#6f6f6f', '#858585'];
    for (let y = 0; y < 16; y++) {
      const row = Math.floor(y / 4);
      for (let x = 0; x < 16; x++) {
        const offset = (row % 2 === 0) ? 0 : 4;
        const col = (x + offset) % 8;
        if (y % 4 === 3 || col === 7) {
          ctx.fillStyle = '#3a3a3a'; // Rejunte
        } else {
          const rand = Math.floor(seededRandom(x * 11 + y * 19) * grays.length);
          ctx.fillStyle = grays[rand];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 15. Obsidiana
  const obsidianTex = createPixelCanvas(16, 16, (ctx) => {
    const obs = ['#1d152b', '#261b3b', '#130d1c', '#3a2b57', '#170f24'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 67 + y * 71) * obs.length);
        ctx.fillStyle = obs[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 16. Bloco de Ouro
  const goldTex = createPixelCanvas(16, 16, (ctx) => {
    const golds = ['#fcd02c', '#f7be16', '#e5ab0d', '#ffe366', '#d49b04'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (x === 0 || x === 15 || y === 0 || y === 15) {
          ctx.fillStyle = '#b8860b';
        } else {
          const rand = Math.floor(seededRandom(x * 13 + y * 29) * golds.length);
          ctx.fillStyle = golds[rand];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 17. Bloco de Diamante
  const diamondTex = createPixelCanvas(16, 16, (ctx) => {
    const diamonds = ['#5de3de', '#47cfca', '#6ff5f0', '#36b8b3', '#a1fcf9'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (x === 0 || x === 15 || y === 0 || y === 15) {
          ctx.fillStyle = '#23938e';
        } else {
          const rand = Math.floor(seededRandom(x * 17 + y * 31) * diamonds.length);
          ctx.fillStyle = diamonds[rand];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 18. NARUTO JEDI X: Cristal de Chakra Azul
  const chakraTex = createPixelCanvas(16, 16, (ctx) => {
    const chakras = ['#00d2ff', '#00a6ff', '#54e3ff', '#0072ff', '#e0f9ff'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        // Padrão de vórtice de chakra espiral
        const dx = x - 7.5;
        const dy = y - 7.5;
        const angle = Math.atan2(dy, dx);
        const dist = Math.sqrt(dx*dx + dy*dy);
        const spiral = Math.sin(angle * 3 + dist * 0.8);
        const rand = Math.floor(Math.abs(spiral + seededRandom(x*7+y*11)) * chakras.length) % chakras.length;
        ctx.fillStyle = chakras[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 19. NARUTO JEDI X: Madeira Vermelha de Konoha (Torii)
  const toriiTex = createPixelCanvas(16, 16, (ctx) => {
    const reds = ['#c52828', '#b32222', '#d93636', '#981818'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 19 + y * 23) * reds.length);
        ctx.fillStyle = reds[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 20. NARUTO JEDI X: Tatami do Dojo Shinobi
  const tatamiTex = createPixelCanvas(16, 16, (ctx) => {
    const mats = ['#b8a870', '#aa9a62', '#c7b77e', '#9b8c55'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (x === 0 || x === 15) {
          ctx.fillStyle = '#222222'; // Borda preta clássica do tatami
        } else {
          const rand = Math.floor(seededRandom(x * 5 + y * 37) * mats.length);
          ctx.fillStyle = mats[rand];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 21. NARUTO JEDI X: Pedra do Monumento Hokage
  const hokageTex = createPixelCanvas(16, 16, (ctx) => {
    const sands = ['#877d70', '#7b7165', '#93897c', '#6d6459'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.floor(seededRandom(x * 31 + y * 41) * sands.length);
        ctx.fillStyle = sands[rand];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const matOptions = { roughness: 0.88, metalness: 0.05 };

  const materials = {
    [BLOCK_TYPES.GRASS]: [
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: grassTopTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: dirtTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: grassSideTex, ...matOptions }),
    ],
    [BLOCK_TYPES.DIRT]: new THREE.MeshStandardMaterial({ map: dirtTex, ...matOptions }),
    [BLOCK_TYPES.STONE]: new THREE.MeshStandardMaterial({ map: stoneTex, ...matOptions }),
    [BLOCK_TYPES.WOOD]: [
      new THREE.MeshStandardMaterial({ map: woodSideTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: woodSideTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: woodTopTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: woodTopTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: woodSideTex, ...matOptions }),
      new THREE.MeshStandardMaterial({ map: woodSideTex, ...matOptions }),
    ],
    [BLOCK_TYPES.LEAVES]: new THREE.MeshStandardMaterial({
      map: leavesTex,
      transparent: true,
      alphaTest: 0.3,
      ...matOptions
    }),
    [BLOCK_TYPES.PLANKS]: new THREE.MeshStandardMaterial({ map: planksTex, ...matOptions }),
    [BLOCK_TYPES.BRICKS]: new THREE.MeshStandardMaterial({ map: bricksTex, ...matOptions }),
    [BLOCK_TYPES.SAND]: new THREE.MeshStandardMaterial({ map: sandTex, ...matOptions }),
    [BLOCK_TYPES.GLASS]: new THREE.MeshStandardMaterial({
      map: glassTex,
      transparent: true,
      opacity: 0.85,
      ...matOptions
    }),
    [BLOCK_TYPES.COAL_ORE]: new THREE.MeshStandardMaterial({ map: coalOreTex, ...matOptions }),
    [BLOCK_TYPES.COBBLESTONE]: new THREE.MeshStandardMaterial({ map: cobbleTex, ...matOptions }),
    [BLOCK_TYPES.STONE_BRICKS]: new THREE.MeshStandardMaterial({ map: stoneBricksTex, ...matOptions }),
    [BLOCK_TYPES.OBSIDIAN]: new THREE.MeshStandardMaterial({ map: obsidianTex, roughness: 0.4, metalness: 0.3 }),
    [BLOCK_TYPES.GOLD_BLOCK]: new THREE.MeshStandardMaterial({ map: goldTex, roughness: 0.3, metalness: 0.85 }),
    [BLOCK_TYPES.DIAMOND_BLOCK]: new THREE.MeshStandardMaterial({ map: diamondTex, roughness: 0.2, metalness: 0.5 }),
    [BLOCK_TYPES.CHAKRA_CRYSTAL]: new THREE.MeshStandardMaterial({
      map: chakraTex,
      emissive: new THREE.Color(0x0088ff),
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.1
    }),
    [BLOCK_TYPES.KONOHA_TORII]: new THREE.MeshStandardMaterial({ map: toriiTex, ...matOptions }),
    [BLOCK_TYPES.TATAMI_DOJO]: new THREE.MeshStandardMaterial({ map: tatamiTex, ...matOptions }),
    [BLOCK_TYPES.HOKAGE_STONE]: new THREE.MeshStandardMaterial({ map: hokageTex, ...matOptions })
  };

  return { materials };
}
