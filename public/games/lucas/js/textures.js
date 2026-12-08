// Procedural High-Definition Canvas Textures for 3D Dungeon Crawler
// Generates rich stone, wood, metal, runes and particle textures on the fly!

const TextureGenerator = {
  // Create ancient stone brick texture with moss and mortar, with theme support
  createWallTexture(theme = 'stone', width = 512, height = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Base dark stone color by theme
    if (theme === 'volcanic') {
      ctx.fillStyle = '#1a0907';
    } else if (theme === 'moss') {
      ctx.fillStyle = '#141d16';
    } else if (theme === 'ice') {
      ctx.fillStyle = '#0d1a24';
    } else if (theme === 'toxic') {
      ctx.fillStyle = '#101c12';
    } else if (theme === 'sky') {
      ctx.fillStyle = '#cbd5e1'; // Celestial white/gold base
    } else if (theme === 'ocean') {
      ctx.fillStyle = '#082f49'; // Sunken aquatic abyssal base
    } else {
      ctx.fillStyle = '#1c1f26';
    }
    ctx.fillRect(0, 0, width, height);

    // Stone brick rows
    const rows = 8;
    const rowHeight = height / rows;

    for (let r = 0; r < rows; r++) {
      const y = r * rowHeight;
      const cols = 4;
      const colWidth = width / cols;
      const offset = (r % 2) * (colWidth / 2);

      for (let c = -1; c <= cols; c++) {
        const x = c * colWidth + offset;
        const brickW = colWidth - 6;
        const brickH = rowHeight - 6;

        // Brick base tone variation by theme
        const shade = 35 + Math.floor(Math.random() * 25);
        if (theme === 'volcanic') {
          ctx.fillStyle = `rgb(${shade + 20}, ${Math.floor(shade * 0.5)}, ${Math.floor(shade * 0.4)})`;
        } else if (theme === 'moss') {
          ctx.fillStyle = `rgb(${shade - 5}, ${shade + 12}, ${shade})`;
        } else if (theme === 'ice') {
          ctx.fillStyle = `rgb(${shade - 10}, ${shade + 15}, ${shade + 35})`;
        } else if (theme === 'toxic') {
          ctx.fillStyle = `rgb(${shade - 8}, ${shade + 20}, ${shade - 5})`;
        } else if (theme === 'sky') {
          ctx.fillStyle = `rgb(${210 + Math.floor(Math.random() * 35)}, ${215 + Math.floor(Math.random() * 30)}, ${230 + Math.floor(Math.random() * 25)})`;
        } else if (theme === 'ocean') {
          ctx.fillStyle = `rgb(${12 + Math.floor(Math.random() * 15)}, ${60 + Math.floor(Math.random() * 35)}, ${90 + Math.floor(Math.random() * 45)})`;
        } else {
          ctx.fillStyle = `rgb(${shade}, ${shade + 3}, ${shade + 8})`;
        }
        ctx.fillRect(x + 3, y + 3, brickW, brickH);

        // Brick noise & roughness
        const imgData = ctx.getImageData(x + 3, y + 3, Math.max(1, brickW), Math.max(1, brickH));
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const noise = (Math.random() - 0.5) * 25;
          data[i] = Math.min(255, Math.max(0, data[i] + noise + (theme === 'volcanic' ? 15 : 0)));
          data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise + (theme === 'moss' || theme === 'toxic' ? 15 : theme === 'ice' ? 10 : 0)));
          data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise + (theme === 'ice' ? 30 : theme === 'stone' ? 4 : 0)));
        }
        ctx.putImageData(imgData, x + 3, y + 3);

        // Brick bevel / 3D edge highlight
        ctx.strokeStyle = theme === 'volcanic' ? 'rgba(255, 120, 40, 0.15)' : theme === 'ice' ? 'rgba(180, 230, 255, 0.22)' : 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + 3, y + 3 + brickH);
        ctx.lineTo(x + 3, y + 3);
        ctx.lineTo(x + 3 + brickW, y + 3);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.beginPath();
        ctx.moveTo(x + 3 + brickW, y + 3);
        ctx.lineTo(x + 3 + brickW, y + 3 + brickH);
        ctx.lineTo(x + 3, y + 3 + brickH);
        ctx.stroke();

        // Details by theme
        if (theme === 'moss' && Math.random() < 0.45) {
          ctx.fillStyle = 'rgba(34, 110, 40, 0.35)';
          ctx.fillRect(x + 5, y + brickH - 10, brickW - 4, 12);
        } else if (theme === 'toxic' && Math.random() < 0.35) {
          // Fluorescent acidic slime vein
          ctx.strokeStyle = 'rgba(34, 197, 94, 0.8)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(x + 4, y + brickH - 4);
          ctx.lineTo(x + brickW * 0.6, y + brickH - 7);
          ctx.lineTo(x + brickW - 4, y + brickH - 3);
          ctx.stroke();
        } else if (theme === 'ice' && Math.random() < 0.35) {
          // Crystalline frost fracture
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x + 6, y + 6);
          ctx.lineTo(x + brickW * 0.4, y + brickH * 0.5);
          ctx.lineTo(x + brickW - 8, y + brickH - 5);
          ctx.stroke();
        } else if (theme === 'volcanic' && Math.random() < 0.28) {
          // Glowing magma fissure line
          ctx.strokeStyle = 'rgba(255, 68, 0, 0.7)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(x + 6, y + brickH - 4);
          ctx.lineTo(x + brickW * 0.5, y + brickH - 8);
          ctx.lineTo(x + brickW - 6, y + brickH - 3);
          ctx.stroke();
        } else if (theme === 'stone' && Math.random() < 0.25) {
          ctx.fillStyle = 'rgba(34, 76, 40, 0.22)';
          ctx.fillRect(x + 5, y + brickH - 8, brickW - 4, 10);
        }
      }
    }

    // Mortar lines shadow
    ctx.strokeStyle = theme === 'volcanic' ? '#2b0900' : theme === 'ice' ? '#07131b' : theme === 'toxic' ? '#09150b' : '#090b0e';
    ctx.lineWidth = 4;
    for (let r = 0; r <= rows; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * rowHeight);
      ctx.lineTo(width, r * rowHeight);
      ctx.stroke();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  },

  // Create dungeon flagstone floor texture with pavers and pebbles, themed
  createFloorTexture(theme = 'stone', width = 512, height = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Base stone bed
    if (theme === 'volcanic') {
      ctx.fillStyle = '#120705';
    } else if (theme === 'moss') {
      ctx.fillStyle = '#0f1712';
    } else if (theme === 'ice') {
      ctx.fillStyle = '#09141c';
    } else if (theme === 'toxic') {
      ctx.fillStyle = '#0b160e';
    } else if (theme === 'sky') {
      ctx.fillStyle = '#94a3b8'; // Celestial golden alabaster bed
    } else if (theme === 'ocean') {
      ctx.fillStyle = '#031826'; // Deep sea trench bed
    } else {
      ctx.fillStyle = '#14171d';
    }
    ctx.fillRect(0, 0, width, height);

    // Large flagstones
    const tileSize = 128;
    for (let x = 0; x < width; x += tileSize) {
      for (let y = 0; y < height; y += tileSize) {
        const val = 30 + Math.floor(Math.random() * 20);
        if (theme === 'volcanic') {
          ctx.fillStyle = `rgb(${val + 15}, ${Math.floor(val * 0.6)}, ${Math.floor(val * 0.4)})`;
        } else if (theme === 'moss') {
          ctx.fillStyle = `rgb(${val - 4}, ${val + 10}, ${val})`;
        } else if (theme === 'ice') {
          ctx.fillStyle = `rgb(${val - 12}, ${val + 10}, ${val + 30})`;
        } else if (theme === 'toxic') {
          ctx.fillStyle = `rgb(${val - 8}, ${val + 16}, ${val - 2})`;
        } else if (theme === 'sky') {
          ctx.fillStyle = `rgb(${225 + Math.floor(Math.random() * 30)}, ${228 + Math.floor(Math.random() * 25)}, ${242})`;
        } else if (theme === 'ocean') {
          ctx.fillStyle = `rgb(${8 + Math.floor(Math.random() * 12)}, ${45 + Math.floor(Math.random() * 30)}, ${70 + Math.floor(Math.random() * 35)})`;
        } else {
          ctx.fillStyle = `rgb(${val}, ${val + 2}, ${val + 5})`;
        }
        ctx.fillRect(x + 4, y + 4, tileSize - 8, tileSize - 8);

        // Cracks and worn surface
        ctx.strokeStyle = theme === 'volcanic' ? 'rgba(255, 80, 0, 0.4)' : theme === 'ice' ? 'rgba(56, 189, 248, 0.5)' : theme === 'toxic' ? 'rgba(34, 197, 94, 0.5)' : theme === 'sky' ? 'rgba(250, 204, 21, 0.6)' : theme === 'ocean' ? 'rgba(6, 182, 212, 0.65)' : 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + 10 + Math.random() * 30, y + 10);
        ctx.lineTo(x + tileSize / 2, y + tileSize / 2);
        ctx.lineTo(x + tileSize - 20, y + tileSize - 10);
        ctx.stroke();

        // Edge highlights
        ctx.strokeStyle = theme === 'volcanic' ? 'rgba(255,140,50,0.1)' : theme === 'ice' ? 'rgba(186, 230, 253, 0.15)' : theme === 'sky' ? 'rgba(254, 240, 138, 0.4)' : theme === 'ocean' ? 'rgba(34, 211, 238, 0.35)' : 'rgba(255,255,255,0.06)';
        ctx.strokeRect(x + 4, y + 4, tileSize - 8, tileSize - 8);
      }
    }

    // Fine dirt noise across floor
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = (Math.random() - 0.5) * 16;
      data[i] = Math.min(255, Math.max(0, data[i] + n));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + n));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + n));
    }
    ctx.putImageData(imgData, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  },

  // Create vaulted ceiling or open sky/ocean texture
  createCeilingTexture(theme = 'stone', width = 256, height = 256) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (theme === 'sky') {
      // Open radiant Azure Sky with sunlit clouds
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 0, width, height);

      // Fluffy golden-white clouds
      for (let i = 0; i < 6; i++) {
        const cx = Math.random() * width;
        const cy = Math.random() * height;
        const cr = 35 + Math.random() * 40;
        const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, cr);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
        grad.addColorStop(0.5, 'rgba(254, 240, 138, 0.35)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme === 'ocean') {
      // Deep sea aquatic abyss with underwater light caustics
      ctx.fillStyle = '#021824';
      ctx.fillRect(0, 0, width, height);

      // Turquoise water light ripples
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)';
      ctx.lineWidth = 3;
      for (let y = 0; y < height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        for (let x = 0; x < width; x += 40) {
          ctx.quadraticCurveTo(x + 20, y + (Math.sin(x * 0.1) * 12), x + 40, y);
        }
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#0f1218';
      ctx.fillRect(0, 0, width, height);

      // Dark beams
      ctx.fillStyle = '#1c1713';
      for (let y = 0; y < height; y += 64) {
        ctx.fillRect(0, y, width, 16);
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, y + 14, width, 4);
        ctx.fillStyle = '#1c1713';
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  },

  // Heavy medieval oak door with iron bands & studs
  createDoorTexture(width = 512, height = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Wood base
    ctx.fillStyle = '#2b1d14';
    ctx.fillRect(0, 0, width, height);

    // Wood vertical planks
    const plankW = width / 6;
    for (let i = 0; i < 6; i++) {
      const x = i * plankW;
      const shade = 35 + (i % 3) * 6;
      ctx.fillStyle = `rgb(${shade + 10}, ${shade}, ${shade - 15})`;
      ctx.fillRect(x + 2, 0, plankW - 4, height);

      // Wood grain lines
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      for (let g = 0; g < 8; g++) {
        const gx = x + 5 + Math.random() * (plankW - 10);
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx + (Math.random() - 0.5) * 8, height);
        ctx.stroke();
      }
    }

    // Heavy iron horizontal hinges/bands
    const bands = [height * 0.2, height * 0.5, height * 0.8];
    bands.forEach(by => {
      // Iron plate
      ctx.fillStyle = '#2a2d34';
      ctx.fillRect(0, by - 16, width, 32);

      // Iron highlight and shadow
      ctx.fillStyle = '#4f5563';
      ctx.fillRect(0, by - 16, width, 3);
      ctx.fillStyle = '#111317';
      ctx.fillRect(0, by + 13, width, 3);

      // Iron rivets / bolts
      for (let bx = 30; bx < width; bx += 60) {
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(bx + 1, by + 1, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#7a8190';
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(bx - 1.5, by - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Iron ring handle
    const handleX = width * 0.8;
    const handleY = height * 0.55;
    ctx.strokeStyle = '#181a1f';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(handleX, handleY, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#8a91a0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handleX - 2, handleY - 2, 24, 0, Math.PI * 2);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  },

  // Glowing Magic Rune Decal Texture
  createRuneTexture(size = 512, color = '#3a86ff') {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const center = size / 2;

    ctx.clearRect(0, 0, size, size);

    // Outer circle
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(center, center, center * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    // Inner circle
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(center, center, center * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    // Center star / pentagram / mystic octagram
    const points = 8;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? center * 0.65 : center * 0.35;
      const angle = (i * Math.PI) / points;
      const px = center + radius * Math.cos(angle);
      const py = center + radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();

    // Ancient runic marks
    ctx.font = 'bold 24px serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const runes = ['ᚦ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᛃ', 'ᛈ', 'ᛉ', 'ᛋ', 'ᛏ', 'ᛒ'];
    for (let i = 0; i < runes.length; i++) {
      const angle = (i * 2 * Math.PI) / runes.length;
      const rx = center + center * 0.75 * Math.cos(angle);
      const ry = center + center * 0.75 * Math.sin(angle);
      ctx.fillText(runes[i], rx, ry);
    }

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  },

  // Soft Particle Glow Texture (Fire, sparks, spells)
  createParticleTexture(color = '#ffaa33') {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, color);
    grad.addColorStop(0.7, 'rgba(255, 100, 0, 0.4)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    return new THREE.CanvasTexture(canvas);
  }
};
