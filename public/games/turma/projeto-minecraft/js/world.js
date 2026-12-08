/**
 * Sistema de Mundo Voxel e Gerenciamento de Chunks do Minecraft Three.js
 * Face Culling super otimizado para mais de 100 FPS
 * Geração procedural com relevo, praias, cavernas, minérios e árvores
 */

class World {
  constructor(scene, blockManager, noiseSeed = 1337) {
    this.scene = scene;
    this.blockManager = blockManager;
    this.noise = new PerlinNoise(noiseSeed);

    // Dimensões do Chunk
    this.CHUNK_WIDTH = 16;
    this.CHUNK_DEPTH = 16;
    this.CHUNK_HEIGHT = 48;
    this.SEA_LEVEL = 15;

    // Raio de chunks carregados (5x5 chunks = 80x80 blocos)
    this.CHUNK_RADIUS = 2; // -2 até +2 (5x5 = 25 chunks)

    this.chunks = new Map();
    this.chunkMeshes = new Map();
    this.pointLights = new Map();

    // Materiais unificados com Texture Atlas
    this.atlasTexture = this.blockManager.textures.atlas;
    this.tileUVs = this.blockManager.textures.tileUVs;

    this.opaqueMaterial = new THREE.MeshLambertMaterial({
      map: this.atlasTexture,
      vertexColors: true,
      side: THREE.FrontSide
    });

    this.transparentMaterial = new THREE.MeshLambertMaterial({
      map: this.atlasTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      alphaTest: 0.2,
      side: THREE.DoubleSide
    });

    this.modifiedBlocks = new Map(); // Mapa de blocos alterados pelo jogador
    this.loadSavedModifications();
  }

  getChunkKey(cx, cz) {
    return `${cx},${cz}`;
  }

  getIndex(lx, y, lz) {
    return lx + this.CHUNK_WIDTH * (lz + this.CHUNK_DEPTH * y);
  }

  // Obtém bloco nas coordenadas mundiais (wx, y, wz)
  getBlock(wx, y, wz) {
    if (y < 0 || y >= this.CHUNK_HEIGHT) return BLOCKS.AIR;

    const cx = Math.floor(wx / this.CHUNK_WIDTH);
    const cz = Math.floor(wz / this.CHUNK_DEPTH);
    const key = this.getChunkKey(cx, cz);

    const chunk = this.chunks.get(key);
    if (!chunk) return BLOCKS.AIR;

    const lx = ((wx % this.CHUNK_WIDTH) + this.CHUNK_WIDTH) % this.CHUNK_WIDTH;
    const lz = ((wz % this.CHUNK_DEPTH) + this.CHUNK_DEPTH) % this.CHUNK_DEPTH;

    return chunk[this.getIndex(lx, y, lz)];
  }

  // Define bloco e re-renderiza os chunks afetados
  setBlock(wx, y, wz, blockId, save = true) {
    if (y < 0 || y >= this.CHUNK_HEIGHT) return;

    const cx = Math.floor(wx / this.CHUNK_WIDTH);
    const cz = Math.floor(wz / this.CHUNK_DEPTH);
    const key = this.getChunkKey(cx, cz);

    let chunk = this.chunks.get(key);
    if (!chunk) return;

    const lx = ((wx % this.CHUNK_WIDTH) + this.CHUNK_WIDTH) % this.CHUNK_WIDTH;
    const lz = ((wz % this.CHUNK_DEPTH) + this.CHUNK_DEPTH) % this.CHUNK_DEPTH;

    const oldBlock = chunk[this.getIndex(lx, y, lz)];
    chunk[this.getIndex(lx, y, lz)] = blockId;

    if (save) {
      this.modifiedBlocks.set(`${wx},${y},${wz}`, blockId);
      this.saveModifications();
    }

    // Gerencia tochas e iluminação pontual
    const torchKey = `${wx},${y},${wz}`;
    if (blockId === BLOCKS.TORCH) {
      this.addTorchLight(wx, y, wz);
    } else if (oldBlock === BLOCKS.TORCH) {
      this.removeTorchLight(torchKey);
    }

    // Atualiza mesh do chunk principal
    this.buildChunkMesh(cx, cz);

    // Se estiver na borda, atualiza o chunk vizinho correspondente para recalcular face-culling
    if (lx === 0) this.buildChunkMesh(cx - 1, cz);
    if (lx === this.CHUNK_WIDTH - 1) this.buildChunkMesh(cx + 1, cz);
    if (lz === 0) this.buildChunkMesh(cx, cz - 1);
    if (lz === this.CHUNK_DEPTH - 1) this.buildChunkMesh(cx, cz + 1);

    // Física básica de fluido: água escorre para baixo se houver ar
    if (blockId === BLOCKS.WATER && save) {
      setTimeout(() => {
        for (let dy = 1; dy <= 4; dy++) {
          const belowY = y - dy;
          if (belowY > 0 && this.getBlock(wx, belowY, wz) === BLOCKS.AIR) {
            this.setBlock(wx, belowY, wz, BLOCKS.WATER, false);
          } else {
            break;
          }
        }
      }, 100);
    }
  }

  addTorchLight(x, y, z) {
    const key = `${x},${y},${z}`;
    if (this.pointLights.has(key)) return;
    const light = new THREE.PointLight(0xffaa44, 1.8, 14, 1.5);
    light.position.set(x + 0.5, y + 0.6, z + 0.5);
    this.scene.add(light);
    this.pointLights.set(key, light);
  }

  removeTorchLight(key) {
    if (this.pointLights.has(key)) {
      const light = this.pointLights.get(key);
      this.scene.remove(light);
      light.dispose();
      this.pointLights.delete(key);
    }
  }

  // Gera o mundo inicial 5x5 chunks
  generateWorld() {
    console.log('Gerando mundo procedural...');
    for (let cx = -this.CHUNK_RADIUS; cx <= this.CHUNK_RADIUS; cx++) {
      for (let cz = -this.CHUNK_RADIUS; cz <= this.CHUNK_RADIUS; cz++) {
        this.generateChunkData(cx, cz);
      }
    }

    // Coloca árvores
    for (let cx = -this.CHUNK_RADIUS; cx <= this.CHUNK_RADIUS; cx++) {
      for (let cz = -this.CHUNK_RADIUS; cz <= this.CHUNK_RADIUS; cz++) {
        this.generateChunkFeatures(cx, cz);
      }
    }

    // Aplica alterações salvas pelo jogador
    this.applySavedModifications();

    // Constrói todas as meshes com Face-Culling
    for (let cx = -this.CHUNK_RADIUS; cx <= this.CHUNK_RADIUS; cx++) {
      for (let cz = -this.CHUNK_RADIUS; cz <= this.CHUNK_RADIUS; cz++) {
        this.buildChunkMesh(cx, cz);
      }
    }
  }

  // Gera o terreno básico de um chunk
  generateChunkData(cx, cz) {
    const key = this.getChunkKey(cx, cz);
    const chunk = new Uint8Array(this.CHUNK_WIDTH * this.CHUNK_DEPTH * this.CHUNK_HEIGHT);

    for (let lx = 0; lx < this.CHUNK_WIDTH; lx++) {
      for (let lz = 0; lz < this.CHUNK_DEPTH; lz++) {
        const wx = cx * this.CHUNK_WIDTH + lx;
        const wz = cz * this.CHUNK_DEPTH + lz;

        // Altura do terreno com ruído Perlin
        const n = this.noise.fbm2D(wx * 0.025, wz * 0.025, 4, 0.45, 2.0);
        const surfaceY = Math.floor(18 + n * 12); // Varia de ~14 a ~28

        for (let y = 0; y < this.CHUNK_HEIGHT; y++) {
          const idx = this.getIndex(lx, y, lz);

          if (y === 0) {
            chunk[idx] = BLOCKS.BEDROCK;
          } else if (y < surfaceY - 3) {
            // Camada de pedra e minérios
            let block = BLOCKS.STONE;
            const oreNoise = this.noise.noise3D(wx * 0.15, y * 0.15, wz * 0.15);

            if (y <= 12 && oreNoise > 0.65) {
              block = BLOCKS.DIAMOND_ORE;
            } else if (y <= 18 && oreNoise > 0.55) {
              block = BLOCKS.GOLD_ORE;
            } else if (y <= 28 && oreNoise > 0.45) {
              block = BLOCKS.IRON_ORE;
            } else if (oreNoise < -0.5) {
              block = BLOCKS.COBBLESTONE;
            }
            chunk[idx] = block;
          } else if (y < surfaceY) {
            // Camada de terra
            chunk[idx] = BLOCKS.DIRT;
          } else if (y === surfaceY) {
            // Superfície: Areia perto da água, senão Grama
            if (surfaceY <= this.SEA_LEVEL + 1) {
              chunk[idx] = BLOCKS.SAND;
            } else {
              chunk[idx] = BLOCKS.GRASS;
            }
          } else if (y <= this.SEA_LEVEL) {
            // Nível da água
            chunk[idx] = BLOCKS.WATER;
          } else {
            chunk[idx] = BLOCKS.AIR;
          }
        }
      }
    }

    this.chunks.set(key, chunk);
  }

  // Gera árvores e flores no chunk
  generateChunkFeatures(cx, cz) {
    for (let lx = 2; lx < this.CHUNK_WIDTH - 2; lx += 3) {
      for (let lz = 2; lz < this.CHUNK_DEPTH - 2; lz += 3) {
        const wx = cx * this.CHUNK_WIDTH + lx;
        const wz = cz * this.CHUNK_DEPTH + lz;

        // Hash determinístico para vegetação
        const rand = (Math.sin(wx * 12.9898 + wz * 78.233) * 43758.5453) % 1;
        if (Math.abs(rand) < 0.15) {
          // Encontra a superfície
          let surfaceY = -1;
          for (let y = this.CHUNK_HEIGHT - 1; y >= 0; y--) {
            const b = this.getBlock(wx, y, wz);
            if (b !== BLOCKS.AIR && b !== BLOCKS.WATER) {
              surfaceY = y;
              break;
            }
          }

          if (surfaceY > this.SEA_LEVEL && this.getBlock(wx, surfaceY, wz) === BLOCKS.GRASS) {
            this.growOakTree(wx, surfaceY + 1, wz);
          }
        }
      }
    }
  }

  growOakTree(wx, trunkStartY, wz) {
    const trunkHeight = 4 + Math.floor(Math.random() * 2);

    // Tronco
    for (let h = 0; h < trunkHeight; h++) {
      this.rawSetBlock(wx, trunkStartY + h, wz, BLOCKS.OAK_LOG);
    }

    // Copa de folhas
    const topY = trunkStartY + trunkHeight;
    for (let dy = -2; dy <= 1; dy++) {
      const radius = dy >= 0 ? 1 : 2;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (Math.abs(dx) === radius && Math.abs(dz) === radius && (dy === 1 || Math.random() < 0.4)) {
            continue; // cantos arredondados
          }
          const lx = wx + dx;
          const ly = topY + dy;
          const lz = wz + dz;
          if (this.getBlock(lx, ly, lz) === BLOCKS.AIR) {
            this.rawSetBlock(lx, ly, lz, BLOCKS.OAK_LEAVES);
          }
        }
      }
    }
  }

  // Modificação direta sem re-gerar meshes imediatamente
  rawSetBlock(wx, y, wz, blockId) {
    if (y < 0 || y >= this.CHUNK_HEIGHT) return;
    const cx = Math.floor(wx / this.CHUNK_WIDTH);
    const cz = Math.floor(wz / this.CHUNK_DEPTH);
    const key = this.getChunkKey(cx, cz);
    const chunk = this.chunks.get(key);
    if (!chunk) return;
    const lx = ((wx % this.CHUNK_WIDTH) + this.CHUNK_WIDTH) % this.CHUNK_WIDTH;
    const lz = ((wz % this.CHUNK_DEPTH) + this.CHUNK_DEPTH) % this.CHUNK_DEPTH;
    chunk[this.getIndex(lx, y, lz)] = blockId;
  }

  // Face Culling & Mesh Builder
  buildChunkMesh(cx, cz) {
    const key = this.getChunkKey(cx, cz);
    const chunk = this.chunks.get(key);
    if (!chunk) return;

    // Remove meshes antigas se existirem
    if (this.chunkMeshes.has(key)) {
      const old = this.chunkMeshes.get(key);
      if (old.opaque) {
        this.scene.remove(old.opaque);
        old.opaque.geometry.dispose();
      }
      if (old.transparent) {
        this.scene.remove(old.transparent);
        old.transparent.geometry.dispose();
      }
      this.chunkMeshes.delete(key);
    }

    // Arrays de geometria
    const opaqueData = { positions: [], normals: [], uvs: [], colors: [], indices: [] };
    const transData = { positions: [], normals: [], uvs: [], colors: [], indices: [] };

    const worldOriginX = cx * this.CHUNK_WIDTH;
    const worldOriginZ = cz * this.CHUNK_DEPTH;

    // Definição das 6 faces de um cubo
    // 0: +X, 1: -X, 2: +Y, 3: -Y, 4: +Z, 5: -Z
    const faceDirs = [
      { dx: 1, dy: 0, dz: 0, nx: 1, ny: 0, nz: 0, light: 0.8 },   // +X (Lado direito)
      { dx: -1, dy: 0, dz: 0, nx: -1, ny: 0, nz: 0, light: 0.8 }, // -X (Lado esquerdo)
      { dx: 0, dy: 1, dz: 0, nx: 0, ny: 1, nz: 0, light: 1.0 },   // +Y (Topo com sol pleno)
      { dx: 0, dy: -1, dz: 0, nx: 0, ny: -1, nz: 0, light: 0.5 }, // -Y (Base com sombra)
      { dx: 0, dy: 0, dz: 1, nx: 0, ny: 0, nz: 1, light: 0.65 },  // +Z (Frente)
      { dx: 0, dy: 0, dz: -1, nx: 0, ny: 0, nz: -1, light: 0.65 }  // -Z (Trás)
    ];

    const faceCorners = [
      // +X
      [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]],
      // -X
      [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]],
      // +Y
      [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]],
      // -Y
      [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
      // +Z
      [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]],
      // -Z
      [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]
    ];

    for (let lx = 0; lx < this.CHUNK_WIDTH; lx++) {
      for (let lz = 0; lz < this.CHUNK_DEPTH; lz++) {
        for (let y = 0; y < this.CHUNK_HEIGHT; y++) {
          const blockId = chunk[this.getIndex(lx, y, lz)];
          if (blockId === BLOCKS.AIR) continue;

          const def = this.blockManager.getDefinition(blockId);
          if (!def) continue;

          const wx = worldOriginX + lx;
          const wz = worldOriginZ + lz;

          // Se for tocha, renderiza modelo especial de tocha menor
          if (blockId === BLOCKS.TORCH) {
            this.addTorchGeometry(wx, y, wz, transData);
            continue;
          }

          const isTransparent = def.transparent || blockId === BLOCKS.WATER;
          const targetData = isTransparent ? transData : opaqueData;

          // Avalia cada uma das 6 faces (Face Culling)
          for (let f = 0; f < 6; f++) {
            const dir = faceDirs[f];
            const nx = wx + dir.dx;
            const ny = y + dir.dy;
            const nz = wz + dir.dz;

            const neighborBlock = this.getBlock(nx, ny, nz);
            const neighborDef = this.blockManager.getDefinition(neighborBlock);

            let renderFace = false;
            if (neighborBlock === BLOCKS.AIR) {
              renderFace = true;
            } else if (neighborDef && neighborDef.transparent && !def.transparent) {
              renderFace = true;
            } else if (def.transparent && neighborBlock !== blockId) {
              renderFace = true;
            }

            if (!renderFace) continue;

            // Determina a textura da face
            let texName;
            if (def.faces.all) {
              texName = def.faces.all;
            } else if (f === 2) {
              texName = def.faces.top;
            } else if (f === 3) {
              texName = def.faces.bottom;
            } else {
              texName = def.faces.side;
            }

            const uv = this.tileUVs[texName] || { u0: 0, u1: 0.125, v0: 0, v1: 0.125 };
            const corners = faceCorners[f];
            const startIndex = targetData.positions.length / 3;

            // Adiciona os 4 vértices
            for (let c = 0; c < 4; c++) {
              targetData.positions.push(
                wx + corners[c][0],
                y + corners[c][1],
                wz + corners[c][2]
              );
              targetData.normals.push(dir.nx, dir.ny, dir.nz);

              // Shading de iluminação por face (ao estilo Minecraft)
              const shade = dir.light;
              targetData.colors.push(shade, shade, shade);
            }

            // UVs do quad
            targetData.uvs.push(
              uv.u0, uv.v0,
              uv.u1, uv.v0,
              uv.u1, uv.v1,
              uv.u0, uv.v1
            );

            // 2 Triângulos por face
            targetData.indices.push(
              startIndex, startIndex + 1, startIndex + 2,
              startIndex, startIndex + 2, startIndex + 3
            );
          }
        }
      }
    }

    const chunkMeshObj = { opaque: null, transparent: null };

    // Constrói Opaque Mesh
    if (opaqueData.positions.length > 0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(opaqueData.positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(opaqueData.normals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(opaqueData.uvs, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(opaqueData.colors, 3));
      geo.setIndex(opaqueData.indices);

      const mesh = new THREE.Mesh(geo, this.opaqueMaterial);
      this.scene.add(mesh);
      chunkMeshObj.opaque = mesh;
    }

    // Constrói Transparent Mesh
    if (transData.positions.length > 0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(transData.positions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(transData.normals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(transData.uvs, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(transData.colors, 3));
      geo.setIndex(transData.indices);

      const mesh = new THREE.Mesh(geo, this.transparentMaterial);
      this.scene.add(mesh);
      chunkMeshObj.transparent = mesh;
    }

    this.chunkMeshes.set(key, chunkMeshObj);
  }

  // Geometria de tocha 3D simplificada
  addTorchGeometry(wx, y, wz, targetData) {
    const uv = this.tileUVs['torch'] || { u0: 0, u1: 0.125, v0: 0, v1: 0.125 };
    const x = wx + 0.5;
    const z = wz + 0.5;
    const w = 0.15;
    const h = 0.6;

    // Dois planos cruzados em X
    const quads = [
      [ [x - w, y, z - w], [x + w, y, z + w], [x + w, y + h, z + w], [x - w, y + h, z - w] ],
      [ [x + w, y, z - w], [x - w, y, z + w], [x - w, y + h, z + w], [x + w, y + h, z - w] ]
    ];

    quads.forEach(corners => {
      const start = targetData.positions.length / 3;
      for (let c = 0; c < 4; c++) {
        targetData.positions.push(corners[c][0], corners[c][1], corners[c][2]);
        targetData.normals.push(0, 1, 0);
        targetData.colors.push(1.0, 0.9, 0.7);
      }
      targetData.uvs.push(uv.u0, uv.v0, uv.u1, uv.v0, uv.u1, uv.v1, uv.u0, uv.v1);
      targetData.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
    });
  }

  // Salvar / Carregar modificações no localStorage
  saveModifications() {
    try {
      const data = Array.from(this.modifiedBlocks.entries());
      localStorage.setItem('minecraft_saved_world', JSON.stringify(data));
    } catch (e) {
      console.warn('Erro ao salvar mundo no localStorage:', e);
    }
  }

  loadSavedModifications() {
    try {
      const raw = localStorage.getItem('minecraft_saved_world');
      if (raw) {
        const arr = JSON.parse(raw);
        this.modifiedBlocks = new Map(arr);
      }
    } catch (e) {
      console.warn('Erro ao carregar mundo do localStorage:', e);
    }
  }

  applySavedModifications() {
    for (const [key, blockId] of this.modifiedBlocks) {
      const [wx, y, wz] = key.split(',').map(Number);
      this.rawSetBlock(wx, y, wz, blockId);
      if (blockId === BLOCKS.TORCH) {
        this.addTorchLight(wx, y, wz);
      }
    }
  }

  // Limpar mundo e regenerar
  resetWorld() {
    localStorage.removeItem('minecraft_saved_world');
    this.modifiedBlocks.clear();

    // Remove todas as point lights
    for (const [key, light] of this.pointLights) {
      this.scene.remove(light);
      light.dispose();
    }
    this.pointLights.clear();

    // Remove todas as meshes
    for (const [key, meshObj] of this.chunkMeshes) {
      if (meshObj.opaque) {
        this.scene.remove(meshObj.opaque);
        meshObj.opaque.geometry.dispose();
      }
      if (meshObj.transparent) {
        this.scene.remove(meshObj.transparent);
        meshObj.transparent.geometry.dispose();
      }
    }
    this.chunkMeshes.clear();
    this.chunks.clear();

    // Regenera com novo seed
    this.noise = new PerlinNoise(Math.floor(Math.random() * 999999));
    this.generateWorld();
  }
}

window.World = World;
