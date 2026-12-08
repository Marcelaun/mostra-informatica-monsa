/**
 * Texture Generator para Minecraft Three.js
 * Cria texturas pixeladas autênticas 16x16 em HTML5 Canvas
 * e gera Three.js CanvasTextures com NearestFilter para máxima nitidez pixel-art.
 */

class TextureGenerator {
  constructor() {
    this.cache = {};
  }

  // Cria um canvas 16x16 auxiliar
  createCanvas() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    return canvas;
  }

  // Converte canvas para Three.js Texture
  canvasToTexture(canvas) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  // Utilitário para preencher pixels com paleta
  fillGrid(ctx, palette, map) {
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const char = map[y][x];
        const color = palette[char];
        if (color) {
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  }

  // Ruído aleatório dentro de uma variação de cor
  addNoise(ctx, baseColor, variation = 15, count = 256) {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 16, 16);
    const imgData = ctx.getImageData(0, 0, 16, 16);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const delta = (Math.random() - 0.5) * variation * 2;
      data[i] = Math.min(255, Math.max(0, data[i] + delta));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + delta));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + delta));
    }
    ctx.putImageData(imgData, 0, 0);
  }

  /* ====== TEXTURAS ESPECÍFICAS ====== */

  // 1. Terra (Dirt)
  generateDirt() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#866043';
    ctx.fillRect(0, 0, 16, 16);

    const shades = ['#5a3d28', '#6b4931', '#785338', '#8f6749', '#9f7453'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rand = Math.random();
        if (rand < 0.25) ctx.fillStyle = shades[0];
        else if (rand < 0.5) ctx.fillStyle = shades[1];
        else if (rand < 0.75) ctx.fillStyle = shades[3];
        else if (rand < 0.9) ctx.fillStyle = shades[4];
        else ctx.fillStyle = shades[2];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 2. Grama Topo (Grass Top)
  generateGrassTop() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const greens = ['#4c7c28', '#5b8c32', '#699f3b', '#426f22', '#75b042'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = Math.random();
        const color = r < 0.3 ? greens[0] : r < 0.7 ? greens[1] : r < 0.85 ? greens[2] : r < 0.95 ? greens[4] : greens[3];
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 3. Grama Lateral (Grass Side)
  generateGrassSide() {
    const canvas = this.generateDirt();
    const ctx = canvas.getContext('2d');
    const greens = ['#4c7c28', '#5b8c32', '#699f3b', '#75b042'];

    // Topo sempre verde
    for (let x = 0; x < 16; x++) {
      const depth = 2 + Math.floor(Math.sin(x * 1.5) * 1.5 + Math.random() * 2);
      for (let y = 0; y < depth; y++) {
        ctx.fillStyle = greens[Math.floor(Math.random() * greens.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 4. Pedra (Stone)
  generateStone() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const grays = ['#6e6e6e', '#777777', '#808080', '#8b8b8b', '#5f5f5f'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const r = Math.random();
        ctx.fillStyle = r < 0.3 ? grays[0] : r < 0.6 ? grays[1] : r < 0.85 ? grays[2] : r < 0.95 ? grays[3] : grays[4];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 5. Pedregulho (Cobblestone)
  generateCobblestone() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(0, 0, 16, 16);

    const stoneColors = ['#696969', '#7b7b7b', '#8c8c8c', '#5e5e5e'];
    // Cria blocos de pedras menores interligadas
    for (let py = 0; py < 16; py += 4) {
      for (let px = 0; px < 16; px += 4) {
        const offsetX = (py % 8 === 0) ? 0 : 2;
        const x = (px + offsetX) % 16;
        const c = stoneColors[Math.floor(Math.random() * stoneColors.length)];
        ctx.fillStyle = c;
        ctx.fillRect(x + 1, py + 1, 3, 3);
        ctx.fillStyle = stoneColors[(stoneColors.indexOf(c) + 1) % stoneColors.length];
        ctx.fillRect(x + 2, py + 2, 1, 1);
      }
    }
    return canvas;
  }

  // 6. Tronco Lateral (Oak Log Side)
  generateLogSide() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const barks = ['#45321b', '#563e22', '#674a29', '#785731', '#3b2b17'];

    for (let x = 0; x < 16; x++) {
      const stripeCol = barks[x % barks.length];
      for (let y = 0; y < 16; y++) {
        const noise = Math.random() < 0.2 ? barks[(x + 1) % barks.length] : stripeCol;
        ctx.fillStyle = noise;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 7. Tronco Topo (Oak Log Top)
  generateLogTop() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    // Anéis de crescimento
    const barkColor = '#45321b';
    const woodLight = '#a68551';
    const woodDark = '#8c6f44';
    const core = '#705836';

    ctx.fillStyle = barkColor;
    ctx.fillRect(0, 0, 16, 16);

    ctx.fillStyle = woodLight;
    ctx.fillRect(2, 2, 12, 12);

    ctx.fillStyle = woodDark;
    ctx.strokeRect(3.5, 3.5, 9, 9);
    ctx.strokeRect(5.5, 5.5, 5, 5);

    ctx.fillStyle = core;
    ctx.fillRect(7, 7, 2, 2);

    return canvas;
  }

  // 8. Folhas (Oak Leaves)
  generateLeaves() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const greens = ['#295217', '#346b1d', '#3f8224', '#4b992a', '#1e3d11'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        if (Math.random() < 0.18) {
          // Vazio / semitransparente
          ctx.clearRect(x, y, 1, 1);
        } else {
          ctx.fillStyle = greens[Math.floor(Math.random() * greens.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    return canvas;
  }

  // 9. Tábuas de Madeira (Planks)
  generatePlanks() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const woods = ['#b8874b', '#a6753c', '#996c37', '#c29255'];

    ctx.fillStyle = woods[0];
    ctx.fillRect(0, 0, 16, 16);

    // Linhas horizontais separando as 4 ripas
    for (let r = 0; r < 4; r++) {
      const yStart = r * 4;
      for (let y = yStart; y < yStart + 3; y++) {
        for (let x = 0; x < 16; x++) {
          ctx.fillStyle = woods[Math.floor(Math.random() * woods.length)];
          ctx.fillRect(x, y, 1, 1);
        }
      }
      // Linha escura de corte
      ctx.fillStyle = '#6e4a20';
      ctx.fillRect(0, yStart + 3, 16, 1);
      // Prego / junta vertical
      const nailX = (r % 2 === 0) ? 6 : 12;
      ctx.fillStyle = '#5c3d18';
      ctx.fillRect(nailX, yStart, 1, 3);
    }
    return canvas;
  }

  // 10. Areia (Sand)
  generateSand() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const sands = ['#ded095', '#d6c78a', '#e3d69f', '#c9b97b', '#ebdca7'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = sands[Math.floor(Math.random() * sands.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 11. Vidro (Glass)
  generateGlass() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 16, 16);

    // Borda sólida branca/azulada clara
    ctx.fillStyle = 'rgba(230, 245, 255, 0.85)';
    ctx.strokeRect(0.5, 0.5, 15, 15);

    // Reflexos diagonais
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(3, 3, 1, 1);
    ctx.fillRect(4, 4, 1, 1);
    ctx.fillRect(5, 5, 1, 1);

    ctx.fillRect(11, 11, 2, 1);
    ctx.fillRect(12, 12, 1, 1);

    // Centro translúcido
    ctx.fillStyle = 'rgba(200, 235, 255, 0.15)';
    ctx.fillRect(1, 1, 14, 14);

    return canvas;
  }

  // 12. Tijolo (Bricks)
  generateBricks() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    // Argamassa
    ctx.fillStyle = '#b8b2a7';
    ctx.fillRect(0, 0, 16, 16);

    const redBricks = ['#9e3f2c', '#a84532', '#8f3724', '#b34d39'];
    for (let row = 0; row < 4; row++) {
      const y = row * 4;
      const offset = (row % 2 === 0) ? 0 : 4;
      for (let col = -1; col < 3; col++) {
        const x = (col * 8 + offset);
        for (let bx = 0; bx < 7; bx++) {
          for (let by = 0; by < 3; by++) {
            const rx = (x + bx + 16) % 16;
            const ry = y + by;
            if (ry < 16) {
              ctx.fillStyle = redBricks[Math.floor(Math.random() * redBricks.length)];
              ctx.fillRect(rx, ry, 1, 1);
            }
          }
        }
      }
    }
    return canvas;
  }

  // 13. Minério de Diamante (Diamond Ore)
  generateDiamondOre() {
    const canvas = this.generateStone();
    const ctx = canvas.getContext('2d');
    const gems = ['#5bf7f7', '#25cccc', '#96ffff', '#189999'];

    // Clusters de diamante
    const spots = [
      [3, 4], [4, 4], [4, 5],
      [10, 2], [11, 2], [10, 3],
      [7, 9], [8, 9], [8, 10], [9, 9],
      [2, 11], [3, 11], [3, 12],
      [12, 12], [13, 12], [12, 13]
    ];
    for (const [x, y] of spots) {
      ctx.fillStyle = gems[Math.floor(Math.random() * gems.length)];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  }

  // 14. Minério de Ouro (Gold Ore)
  generateGoldOre() {
    const canvas = this.generateStone();
    const ctx = canvas.getContext('2d');
    const golds = ['#fae343', '#deb928', '#fff27d', '#b08c15'];

    const spots = [
      [4, 3], [5, 3], [5, 4],
      [11, 4], [12, 4],
      [7, 8], [8, 8], [7, 9],
      [3, 12], [4, 12],
      [10, 11], [11, 11], [11, 12]
    ];
    for (const [x, y] of spots) {
      ctx.fillStyle = golds[Math.floor(Math.random() * golds.length)];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  }

  // 15. Minério de Ferro (Iron Ore)
  generateIronOre() {
    const canvas = this.generateStone();
    const ctx = canvas.getContext('2d');
    const irons = ['#d1ab8a', '#ba9374', '#e2c5a8', '#9e7557'];

    const spots = [
      [3, 3], [4, 3], [4, 4],
      [9, 3], [10, 3], [10, 4],
      [6, 7], [7, 7], [7, 8], [6, 8],
      [2, 10], [3, 10], [3, 11],
      [11, 11], [12, 11], [12, 12]
    ];
    for (const [x, y] of spots) {
      ctx.fillStyle = irons[Math.floor(Math.random() * irons.length)];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  }

  // 16. TNT Lateral (TNT Side)
  generateTNTSide() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const reds = ['#bd2617', '#d63424', '#a81f12', '#e6402e'];

    // Bastões vermelhos
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < 16; y++) {
        ctx.fillStyle = reds[Math.floor(Math.random() * reds.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }

    // Faixa branca central
    ctx.fillStyle = '#f0ede6';
    ctx.fillRect(0, 5, 16, 6);

    // Letras "TNT" em preto pixelado
    ctx.fillStyle = '#111111';
    // 'T'
    ctx.fillRect(1, 6, 3, 1);
    ctx.fillRect(2, 7, 1, 3);

    // 'N'
    ctx.fillRect(6, 6, 1, 4);
    ctx.fillRect(7, 7, 1, 1);
    ctx.fillRect(8, 8, 1, 1);
    ctx.fillRect(9, 6, 1, 4);

    // 'T'
    ctx.fillRect(12, 6, 3, 1);
    ctx.fillRect(13, 7, 1, 3);

    return canvas;
  }

  // 17. TNT Topo (TNT Top)
  generateTNTTop() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const reds = ['#bd2617', '#d63424', '#a81f12'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = reds[Math.floor(Math.random() * reds.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // Pavio cinza/preto no centro
    ctx.fillStyle = '#222222';
    ctx.fillRect(7, 7, 2, 2);
    ctx.fillStyle = '#555555';
    ctx.fillRect(6, 7, 1, 1);
    ctx.fillRect(8, 6, 1, 1);
    return canvas;
  }

  // 18. TNT Base (TNT Bottom)
  generateTNTBottom() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const reds = ['#bd2617', '#d63424', '#a81f12'];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = reds[Math.floor(Math.random() * reds.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 19. Água (Water)
  generateWater() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const blues = ['#2e6fbb', '#3a82dc', '#225da3', '#4993ec'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = blues[Math.floor(Math.random() * blues.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 20. Bedrock (Rocha Matriz)
  generateBedrock() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    const shades = ['#111111', '#242424', '#383838', '#505050', '#080808'];

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        ctx.fillStyle = shades[Math.floor(Math.random() * shades.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    return canvas;
  }

  // 21. Estante de Livros (Bookshelf)
  generateBookshelf() {
    const canvas = this.generatePlanks();
    const ctx = canvas.getContext('2d');

    // Livros coloridos
    const bookColors = ['#a32424', '#244ca3', '#248a39', '#96781f', '#6c24a3', '#a35724'];
    for (let shelf = 0; shelf < 2; shelf++) {
      const y = shelf * 7 + 2;
      // Fundo escuro do nicho
      ctx.fillStyle = '#4a2f13';
      ctx.fillRect(1, y, 14, 5);

      let x = 2;
      while (x < 13) {
        ctx.fillStyle = bookColors[Math.floor(Math.random() * bookColors.length)];
        const width = Math.random() < 0.6 ? 1 : 2;
        const height = 3 + Math.floor(Math.random() * 2);
        ctx.fillRect(x, y + (5 - height), width, height);
        x += width + 1;
      }
    }
    return canvas;
  }

  // 22. Bancada de Trabalho Topo (Crafting Table Top)
  generateCraftingTableTop() {
    const canvas = this.generatePlanks();
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = '#5a3d1c';
    ctx.lineWidth = 1;
    ctx.strokeRect(1.5, 1.5, 13, 13);
    // Grade 3x3 no topo
    ctx.beginPath();
    ctx.moveTo(5.5, 2); ctx.lineTo(5.5, 14);
    ctx.moveTo(10.5, 2); ctx.lineTo(10.5, 14);
    ctx.moveTo(2, 5.5); ctx.lineTo(14, 5.5);
    ctx.moveTo(2, 10.5); ctx.lineTo(14, 10.5);
    ctx.stroke();
    return canvas;
  }

  // 23. Bancada de Trabalho Lateral
  generateCraftingTableSide() {
    const canvas = this.generatePlanks();
    const ctx = canvas.getContext('2d');
    // Silhueta de ferramenta
    ctx.fillStyle = '#452b12';
    ctx.fillRect(3, 4, 3, 2);
    ctx.fillRect(4, 6, 1, 6);
    ctx.fillRect(9, 5, 4, 2);
    ctx.fillRect(10, 7, 2, 5);
    return canvas;
  }

  // 24. Tocha (Torch Sprite / Face)
  generateTorch() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 16, 16);

    // Fogo
    ctx.fillStyle = '#ff4400';
    ctx.fillRect(7, 3, 2, 3);
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(7, 4, 2, 2);
    ctx.fillStyle = '#ffff66';
    ctx.fillRect(7, 5, 2, 1);

    // Bastão de madeira
    ctx.fillStyle = '#8c602e';
    ctx.fillRect(7, 6, 2, 8);
    ctx.fillStyle = '#5c3d18';
    ctx.fillRect(7, 10, 2, 4);

    return canvas;
  }

  // 25. Espada de Diamante (Diamond Sword)
  generateDiamondSword() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 16, 16);

    // Cabo de madeira e pomo
    ctx.fillStyle = '#3a240e';
    ctx.fillRect(1, 14, 2, 2);
    ctx.fillStyle = '#6b451d';
    ctx.fillRect(2, 13, 2, 2);
    ctx.fillRect(3, 12, 2, 2);
    ctx.fillStyle = '#8c5a27';
    ctx.fillRect(3, 13, 1, 1);

    // Guarda da espada
    ctx.fillStyle = '#1c6266';
    ctx.fillRect(2, 10, 2, 3);
    ctx.fillRect(5, 13, 3, 2);
    ctx.fillRect(4, 11, 2, 2);

    ctx.fillStyle = '#33a5ab';
    ctx.fillRect(3, 11, 1, 1);
    ctx.fillRect(4, 10, 1, 1);
    ctx.fillRect(6, 12, 1, 1);
    ctx.fillRect(5, 13, 1, 1);

    // Lâmina de Diamante (Diagonal brilhante)
    const bladeDark = '#21787d';
    const bladeMid = '#3ad8e0';
    const bladeLight = '#a6fdff';

    // Borda escura da lâmina
    ctx.fillStyle = bladeDark;
    const darkPixels = [
      [4, 8], [5, 7], [6, 6], [7, 5], [8, 4], [9, 3], [10, 2], [11, 1],
      [12, 1], [13, 1], [14, 1], [14, 2], [14, 3],
      [13, 4], [12, 5], [11, 6], [10, 7], [9, 8], [8, 9], [7, 10]
    ];
    darkPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    // Corpo ciano
    ctx.fillStyle = bladeMid;
    const midPixels = [
      [5, 9], [6, 8], [7, 7], [8, 6], [9, 5], [10, 4], [11, 3], [12, 2], [13, 2],
      [6, 9], [7, 8], [8, 7], [9, 6], [10, 5], [11, 4], [12, 3]
    ];
    midPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    // Brilho intenso central
    ctx.fillStyle = bladeLight;
    const lightPixels = [
      [5, 8], [6, 7], [7, 6], [8, 5], [9, 4], [10, 3], [11, 2], [12, 2], [13, 2]
    ];
    lightPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    return canvas;
  }

  // 26. Espada de Ferro (Iron Sword)
  generateIronSword() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 16, 16);

    // Cabo
    ctx.fillStyle = '#2e1c0c';
    ctx.fillRect(1, 14, 2, 2);
    ctx.fillStyle = '#5c3d18';
    ctx.fillRect(2, 13, 2, 2);
    ctx.fillRect(3, 12, 2, 2);

    // Guarda
    ctx.fillStyle = '#444444';
    ctx.fillRect(2, 10, 2, 3);
    ctx.fillRect(5, 13, 3, 2);
    ctx.fillRect(4, 11, 2, 2);

    // Lâmina de Ferro
    const ironDark = '#555555';
    const ironMid = '#cccccc';
    const ironLight = '#ffffff';

    ctx.fillStyle = ironDark;
    const darkPixels = [
      [4, 8], [5, 7], [6, 6], [7, 5], [8, 4], [9, 3], [10, 2], [11, 1],
      [12, 1], [13, 1], [14, 1], [14, 2], [14, 3],
      [13, 4], [12, 5], [11, 6], [10, 7], [9, 8], [8, 9], [7, 10]
    ];
    darkPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    ctx.fillStyle = ironMid;
    const midPixels = [
      [5, 9], [6, 8], [7, 7], [8, 6], [9, 5], [10, 4], [11, 3], [12, 2], [13, 2],
      [6, 9], [7, 8], [8, 7], [9, 6], [10, 5], [11, 4], [12, 3]
    ];
    midPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    ctx.fillStyle = ironLight;
    const lightPixels = [
      [5, 8], [6, 7], [7, 6], [8, 5], [9, 4], [10, 3], [11, 2], [12, 2], [13, 2]
    ];
    lightPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    return canvas;
  }

  // Gera Textura 16x16 da Picareta de Diamante
  generateDiamondPickaxe() {
    const canvas = this.createCanvas();
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 16, 16);

    // Cabo de madeira (diagonal clássica 16x16)
    ctx.fillStyle = '#2e1c0c';
    ctx.fillRect(1, 14, 2, 2);
    ctx.fillRect(3, 12, 1, 1);
    ctx.fillRect(5, 10, 1, 1);

    ctx.fillStyle = '#5c3d18';
    ctx.fillRect(2, 13, 2, 2);
    ctx.fillRect(4, 11, 2, 2);
    ctx.fillRect(6, 9, 2, 2);
    ctx.fillRect(8, 7, 2, 2);
    ctx.fillRect(10, 5, 2, 2);

    ctx.fillStyle = '#8a5d2b';
    ctx.fillRect(3, 13, 1, 1);
    ctx.fillRect(5, 11, 1, 1);
    ctx.fillRect(7, 9, 1, 1);
    ctx.fillRect(9, 7, 1, 1);
    ctx.fillRect(11, 5, 1, 1);

    // Cabeça de Diamante
    const dDark = '#14767e';
    const dMid = '#2bc8d0';
    const dLight = '#4dedf4';
    const dWhite = '#c2f8fa';

    // Contorno e pontas
    ctx.fillStyle = dDark;
    const darkPixels = [
      [6, 3], [7, 2], [8, 1], [9, 1], [10, 1], [11, 1], [12, 2], [13, 3], [14, 4], [14, 5],
      [14, 6], [13, 7], [12, 8], [11, 9], [6, 4], [5, 5], [4, 6], [3, 7], [2, 8], [1, 9], [1, 10]
    ];
    darkPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    // Miolo de diamante
    ctx.fillStyle = dMid;
    const midPixels = [
      [7, 3], [8, 2], [9, 2], [10, 2], [11, 2], [12, 3], [13, 4], [13, 5],
      [5, 6], [4, 7], [3, 8], [2, 9], [11, 8], [12, 7], [10, 3], [11, 4]
    ];
    midPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    // Brilho diamante
    ctx.fillStyle = dLight;
    const lightPixels = [
      [8, 3], [9, 3], [10, 3], [11, 3], [12, 4], [12, 5],
      [6, 5], [5, 7], [4, 8], [3, 9]
    ];
    lightPixels.forEach(([x, y]) => ctx.fillRect(x, y, 1, 1));

    // Ponto de luz branco
    ctx.fillStyle = dWhite;
    ctx.fillRect(9, 2, 2, 1);
    ctx.fillRect(12, 4, 1, 1);

    return canvas;
  }

  // Gera Texture Atlas 128x128 (8x8 tiles de 16x16 pixels)
  buildAtlas() {
    const atlasCanvas = document.createElement('canvas');
    atlasCanvas.width = 128;
    atlasCanvas.height = 128;
    const ctx = atlasCanvas.getContext('2d');

    const tileList = [
      'grass_top',        // 0 (0,0)
      'grass_side',       // 1 (1,0)
      'dirt',             // 2 (2,0)
      'stone',            // 3 (3,0)
      'cobblestone',      // 4 (4,0)
      'log_side',         // 5 (5,0)
      'log_top',          // 6 (6,0)
      'leaves',           // 7 (7,0)
      'planks',           // 8 (0,1)
      'sand',             // 9 (1,1)
      'glass',            // 10 (2,1)
      'bricks',           // 11 (3,1)
      'diamond_ore',      // 12 (4,1)
      'gold_ore',         // 13 (5,1)
      'iron_ore',         // 14 (6,1)
      'tnt_side',         // 15 (7,1)
      'tnt_top',          // 16 (0,2)
      'tnt_bottom',       // 17 (1,2)
      'water',            // 18 (2,2)
      'bedrock',          // 19 (3,2)
      'bookshelf',        // 20 (4,2)
      'crafting_top',     // 21 (5,2)
      'crafting_side',    // 22 (6,2)
      'torch',            // 23 (7,2)
      'diamond_sword',    // 24 (0,3)
      'iron_sword',       // 25 (1,3)
      'diamond_pickaxe'   // 26 (2,3)
    ];

    const canvases = {
      grass_top: this.generateGrassTop(),
      grass_side: this.generateGrassSide(),
      dirt: this.generateDirt(),
      stone: this.generateStone(),
      cobblestone: this.generateCobblestone(),
      log_side: this.generateLogSide(),
      log_top: this.generateLogTop(),
      leaves: this.generateLeaves(),
      planks: this.generatePlanks(),
      sand: this.generateSand(),
      glass: this.generateGlass(),
      bricks: this.generateBricks(),
      diamond_ore: this.generateDiamondOre(),
      gold_ore: this.generateGoldOre(),
      iron_ore: this.generateIronOre(),
      tnt_side: this.generateTNTSide(),
      tnt_top: this.generateTNTTop(),
      tnt_bottom: this.generateTNTBottom(),
      water: this.generateWater(),
      bedrock: this.generateBedrock(),
      bookshelf: this.generateBookshelf(),
      crafting_top: this.generateCraftingTableTop(),
      crafting_side: this.generateCraftingTableSide(),
      torch: this.generateTorch(),
      diamond_sword: this.generateDiamondSword(),
      iron_sword: this.generateIronSword(),
      diamond_pickaxe: this.generateDiamondPickaxe()
    };

    const tileUVs = {};
    const tilesPerRow = 8;
    const tileSize = 16;
    const atlasSize = 128;
    const step = tileSize / atlasSize; // 0.125

    tileList.forEach((name, index) => {
      const col = index % tilesPerRow;
      const row = Math.floor(index / tilesPerRow);
      const cv = canvases[name];
      if (cv) {
        ctx.drawImage(cv, col * tileSize, row * tileSize);
      }

      // UVs no sistema Three.js (0,0 no canto inferior esquerdo)
      const u0 = col * step;
      const u1 = (col + 1) * step;
      const v1 = 1 - (row * step);
      const v0 = 1 - ((row + 1) * step);

      tileUVs[name] = { u0, u1, v0, v1 };
    });

    const atlasTexture = new THREE.CanvasTexture(atlasCanvas);
    atlasTexture.magFilter = THREE.NearestFilter;
    atlasTexture.minFilter = THREE.NearestFilter;
    atlasTexture.generateMipmaps = false;

    return { atlasCanvas, atlasTexture, tileUVs, canvases };
  }

  // Inicializa e compila todas as texturas em materiais do Three.js
  loadAllTextures() {
    const { atlasCanvas, atlasTexture, tileUVs, canvases } = this.buildAtlas();
    const textures = {
      atlas: atlasTexture,
      tileUVs: tileUVs
    };

    for (const key in canvases) {
      textures[key] = this.canvasToTexture(canvases[key]);
      textures[key + '_dataURL'] = canvases[key].toDataURL();
    }

    return textures;
  }
}

window.TextureGenerator = TextureGenerator;
