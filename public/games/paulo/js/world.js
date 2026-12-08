// js/world.js - Voxel World, Procedural Terrain, and High-Performance Chunk Mesher
import * as THREE from '../libs/three.module.js';
import { SimplexNoise } from './noise.js';
import {
  BLOCK_AIR, BLOCK_GRASS, BLOCK_DIRT, BLOCK_STONE, BLOCK_COBBLESTONE,
  BLOCK_WOOD, BLOCK_LEAVES, BLOCK_PLANKS, BLOCK_BRICK, BLOCK_SAND,
  BLOCK_GLASS, BLOCK_DIAMOND_ORE, BLOCK_GOLD_ORE, BLOCK_COAL_ORE,
  BLOCK_TNT, BLOCK_GLOWSTONE, BLOCK_WATER,
  BLOCK_ASPHALT, BLOCK_ROAD_STRIPE, BLOCK_CONCRETE, BLOCK_STARK_STEEL,
  BLOCK_AVENGERS_A, BLOCK_NEON_SIGN,
  BLOCK_EMERALD_ORE, BLOCK_EMERALD_BLOCK, BLOCK_FARMLAND, BLOCK_WHEAT,
  BLOCK_HAY, BLOCK_FURNACE, BLOCK_CRAFTING_TABLE, BLOCK_BOOKSHELF,
  BLOCK_OBSIDIAN, BLOCK_LANTERN, BLOCK_STONE_BRICK, BLOCK_OAK_DOOR,
  BLOCK_ROOF_TILE, BLOCK_WINDOW, BLOCK_CHEST, BLOCK_BED, BLOCK_TORCH,
  BLOCK_RED_WOOL, BLOCK_DEFS
} from './textures.js';

export const CHUNK_WIDTH = 16;
export const CHUNK_HEIGHT = 48;
export const SEA_LEVEL = 14;

export class Chunk {
  constructor(cx, cz, world) {
    this.cx = cx;
    this.cz = cz;
    this.world = world;
    this.voxels = new Uint8Array(CHUNK_WIDTH * CHUNK_HEIGHT * CHUNK_WIDTH);

    // Three.js Meshes
    this.solidMesh = null;
    this.transparentMesh = null;
    this.waterMesh = null;
    this.needsRebuild = true;
  }

  getIndex(x, y, z) {
    return y * (CHUNK_WIDTH * CHUNK_WIDTH) + z * CHUNK_WIDTH + x;
  }

  getBlock(x, y, z) {
    if (x < 0 || x >= CHUNK_WIDTH || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_WIDTH) {
      return this.world.getBlock(this.cx * CHUNK_WIDTH + x, y, this.cz * CHUNK_WIDTH + z);
    }
    return this.voxels[this.getIndex(x, y, z)];
  }

  setBlockLocal(x, y, z, blockType) {
    if (x < 0 || x >= CHUNK_WIDTH || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_WIDTH) return;
    this.voxels[this.getIndex(x, y, z)] = blockType;
    this.needsRebuild = true;
  }

  // Generate face-culled geometry for this chunk
  buildMesh(textureManager) {
    const solidPositions = [];
    const solidNormals = [];
    const solidUvs = [];
    const solidColors = [];

    const transPositions = [];
    const transNormals = [];
    const transUvs = [];
    const transColors = [];

    const waterPositions = [];
    const waterNormals = [];
    const waterUvs = [];

    // Face definitions: [dx, dy, dz, normal, faceName, brightnessFactor]
    const faces = [
      { dir: [0, 1, 0], name: 'top', bright: 1.0, corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
      { dir: [0, -1, 0], name: 'bottom', bright: 0.5, corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
      { dir: [0, 0, 1], name: 'north', bright: 0.8, corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
      { dir: [0, 0, -1], name: 'south', bright: 0.8, corners: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
      { dir: [1, 0, 0], name: 'east', bright: 0.7, corners: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
      { dir: [-1, 0, 0], name: 'west', bright: 0.7, corners: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] }
    ];

    for (let y = 0; y < CHUNK_HEIGHT; y++) {
      for (let z = 0; z < CHUNK_WIDTH; z++) {
        for (let x = 0; x < CHUNK_WIDTH; x++) {
          const block = this.voxels[this.getIndex(x, y, z)];
          if (block === BLOCK_AIR) continue;

          const def = BLOCK_DEFS[block];
          if (!def) continue;

          const isWaterBlock = (block === BLOCK_WATER);
          const isTransparentBlock = !isWaterBlock && (def.transparent || block === BLOCK_GLASS || block === BLOCK_LEAVES);
          const targetPos = isTransparentBlock ? transPositions : solidPositions;
          const targetNorm = isTransparentBlock ? transNormals : solidNormals;
          const targetUvs = isTransparentBlock ? transUvs : solidUvs;
          const targetCols = isTransparentBlock ? transColors : solidColors;

          for (const f of faces) {
            const nx = x + f.dir[0];
            const ny = y + f.dir[1];
            const nz = z + f.dir[2];

            const neighbor = this.getBlock(nx, ny, nz);
            const neighborDef = BLOCK_DEFS[neighbor];

            let shouldRenderFace = false;

            if (neighbor === BLOCK_AIR) {
              shouldRenderFace = true;
            } else if (neighborDef && neighborDef.transparent && neighbor !== block) {
              // Show face against other transparent materials or air
              shouldRenderFace = true;
            } else if (block === BLOCK_LEAVES && neighborDef && neighborDef.transparent) {
              shouldRenderFace = true;
            }

            if (!shouldRenderFace) continue;

            // Dedicated Realistic Animated Reflective Water Geometry!
            if (isWaterBlock) {
              const c = f.corners;
              const topDrop = (f.name === 'top') ? 0.12 : 0.0;
              const yAdj = (cy) => (cy === 1 && this.getBlock(x, y + 1, z) !== BLOCK_WATER) ? (1 - 0.12) : cy;
              const wp0 = [x + c[0][0], y + yAdj(c[0][1]), z + c[0][2]];
              const wp1 = [x + c[1][0], y + yAdj(c[1][1]), z + c[1][2]];
              const wp2 = [x + c[2][0], y + yAdj(c[2][1]), z + c[2][2]];
              const wp3 = [x + c[3][0], y + yAdj(c[3][1]), z + c[3][2]];
              waterPositions.push(...wp0, ...wp1, ...wp2, ...wp0, ...wp2, ...wp3);
              waterNormals.push(...f.dir, ...f.dir, ...f.dir, ...f.dir, ...f.dir, ...f.dir);
              waterUvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
              continue;
            }

            const tileName = textureManager.getTileForFace(block, f.name);
            const [uMin, vMin, uMax, vMax] = textureManager.getUVs(tileName);

            // Compute Minecraft-style per-vertex Smooth Ambient Occlusion (AO)
            const isSolidAt = (bx, by, bz) => {
              const nb = this.getBlock(bx, by, bz);
              if (nb === BLOCK_AIR || nb === BLOCK_WATER || nb === BLOCK_GLASS || nb === BLOCK_LEAVES) return 0;
              const nd = BLOCK_DEFS[nb];
              return (nd && nd.transparent) ? 0 : 1;
            };

            const isEmissive = (block === BLOCK_GLOWSTONE || block === BLOCK_LANTERN || block === BLOCK_NEON_SIGN || block === 39);
            const c = f.corners;
            const p0 = [x + c[0][0], y + c[0][1], z + c[0][2]];
            const p1 = [x + c[1][0], y + c[1][1], z + c[1][2]];
            const p2 = [x + c[2][0], y + c[2][1], z + c[2][2]];
            const p3 = [x + c[3][0], y + c[3][1], z + c[3][2]];

            // Per-corner AO calculation (3 neighbor checks per corner)
            const aoVals = [1, 1, 1, 1];
            if (!isEmissive && !isTransparentBlock) {
              const [dx, dy, dz] = f.dir;
              for (let ci = 0; ci < 4; ci++) {
                const cxOff = c[ci][0] === 1 ? 1 : -1;
                const cyOff = c[ci][1] === 1 ? 1 : -1;
                const czOff = c[ci][2] === 1 ? 1 : -1;
                let s1 = 0, s2 = 0, cr = 0;
                if (dy !== 0) {
                  s1 = isSolidAt(x + cxOff, ny, z);
                  s2 = isSolidAt(x, ny, z + czOff);
                  cr = (s1 && s2) ? 1 : isSolidAt(x + cxOff, ny, z + czOff);
                } else if (dx !== 0) {
                  s1 = isSolidAt(nx, y + cyOff, z);
                  s2 = isSolidAt(nx, y, z + czOff);
                  cr = (s1 && s2) ? 1 : isSolidAt(nx, y + cyOff, z + czOff);
                } else {
                  s1 = isSolidAt(x + cxOff, y, nz);
                  s2 = isSolidAt(x, y + cyOff, nz);
                  cr = (s1 && s2) ? 1 : isSolidAt(x + cxOff, y + cyOff, nz);
                }
                const occ = s1 + s2 + cr;
                aoVals[ci] = occ === 0 ? 1.0 : occ === 1 ? 0.80 : occ === 2 ? 0.62 : 0.45;
              }
            }

            const b = isEmissive ? 1.25 : f.bright;
            const b0 = b * aoVals[0];
            const b1 = b * aoVals[1];
            const b2 = b * aoVals[2];
            const b3 = b * aoVals[3];

            // Flip quad diagonal when needed to keep smooth AO interpolation
            if (aoVals[0] + aoVals[2] > aoVals[1] + aoVals[3]) {
              // Triangle 1: p0, p1, p2
              targetPos.push(...p0, ...p1, ...p2);
              targetNorm.push(...f.dir, ...f.dir, ...f.dir);
              targetUvs.push(uMin, vMin, uMax, vMin, uMax, vMax);
              targetCols.push(b0, b0, b0, b1, b1, b1, b2, b2, b2);

              // Triangle 2: p0, p2, p3
              targetPos.push(...p0, ...p2, ...p3);
              targetNorm.push(...f.dir, ...f.dir, ...f.dir);
              targetUvs.push(uMin, vMin, uMax, vMax, uMin, vMax);
              targetCols.push(b0, b0, b0, b2, b2, b2, b3, b3, b3);
            } else {
              // Flipped Triangle 1: p1, p2, p3
              targetPos.push(...p1, ...p2, ...p3);
              targetNorm.push(...f.dir, ...f.dir, ...f.dir);
              targetUvs.push(uMax, vMin, uMax, vMax, uMin, vMax);
              targetCols.push(b1, b1, b1, b2, b2, b2, b3, b3, b3);

              // Flipped Triangle 2: p1, p3, p0
              targetPos.push(...p1, ...p3, ...p0);
              targetNorm.push(...f.dir, ...f.dir, ...f.dir);
              targetUvs.push(uMax, vMin, uMin, vMax, uMin, vMin);
              targetCols.push(b1, b1, b1, b3, b3, b3, b0, b0, b0);
            }
          }
        }
      }
    }

    // Rebuild Solid Mesh
    if (this.solidMesh) {
      this.world.scene.remove(this.solidMesh);
      this.solidMesh.geometry.dispose();
      this.solidMesh = null;
    }

    if (solidPositions.length > 0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(solidPositions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(solidNormals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(solidUvs, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(solidColors, 3));

      this.solidMesh = new THREE.Mesh(geo, this.world.solidMaterial);
      this.solidMesh.position.set(this.cx * CHUNK_WIDTH, 0, this.cz * CHUNK_WIDTH);
      this.solidMesh.castShadow = true;
      this.solidMesh.receiveShadow = true;
      this.world.scene.add(this.solidMesh);
    }

    // Rebuild Transparent Mesh
    if (this.transparentMesh) {
      this.world.scene.remove(this.transparentMesh);
      this.transparentMesh.geometry.dispose();
      this.transparentMesh = null;
    }

    if (transPositions.length > 0) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(transPositions, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(transNormals, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(transUvs, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(transColors, 3));

      this.transparentMesh = new THREE.Mesh(geo, this.world.transparentMaterial);
      this.transparentMesh.position.set(this.cx * CHUNK_WIDTH, 0, this.cz * CHUNK_WIDTH);
      this.world.scene.add(this.transparentMesh);
    }

    // Rebuild Realistic Animated Water Mesh
    if (this.waterMesh) {
      this.world.scene.remove(this.waterMesh);
      this.waterMesh.geometry.dispose();
      this.waterMesh = null;
    }

    if (waterPositions.length > 0) {
      const wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute('position', new THREE.Float32BufferAttribute(waterPositions, 3));
      wGeo.setAttribute('normal', new THREE.Float32BufferAttribute(waterNormals, 3));
      wGeo.setAttribute('uv', new THREE.Float32BufferAttribute(waterUvs, 2));

      this.waterMesh = new THREE.Mesh(wGeo, this.world.waterMaterial);
      this.waterMesh.position.set(this.cx * CHUNK_WIDTH, 0, this.cz * CHUNK_WIDTH);
      this.world.scene.add(this.waterMesh);
    }

    this.needsRebuild = false;
  }

  dispose() {
    if (this.solidMesh) {
      this.world.scene.remove(this.solidMesh);
      this.solidMesh.geometry.dispose();
      this.solidMesh = null;
    }
    if (this.transparentMesh) {
      this.world.scene.remove(this.transparentMesh);
      this.transparentMesh.geometry.dispose();
      this.transparentMesh = null;
    }
    if (this.waterMesh) {
      this.world.scene.remove(this.waterMesh);
      this.waterMesh.geometry.dispose();
      this.waterMesh = null;
    }
  }
}

export class World {
  constructor(scene, textureManager, seed = 2024) {
    this.scene = scene;
    this.textureManager = textureManager;
    this.seed = seed;
    this.noise = new SimplexNoise(seed);

    // Chunks map: "cx,cz" -> Chunk
    this.chunks = new Map();

    // World render range in chunks (-4 to +4 = 9x9 chunks = 144x144 blocks = 20,736 blocks)
    this.viewDistance = 4;

    this.initMaterials();
    this.glowLights = new Map(); // coordinate -> THREE.PointLight
    this.houseSigns = []; // 3D floating nameplates above every character's house
    this.houses = [];     // Registered personal houses for teleport [H] & NPC home spawns
    this.villages = [];   // Registered villages for teleport [TAB]
  }

  initMaterials() {
    // Fast Realistic Solid Material (HD Atlas + 3D Bump Relief + Specular Sun Shine + Smooth AO — 3x faster than Standard PBR!)
    this.solidMaterial = new THREE.MeshPhongMaterial({
      map: this.textureManager.texture,
      bumpMap: this.textureManager.bumpTexture,
      bumpScale: 0.09,
      shininess: 18,
      specular: new THREE.Color(0x28323c),
      vertexColors: true,
      side: THREE.FrontSide
    });

    // Fast Transparent Material (Leaves, Glass, Windows)
    this.transparentMaterial = new THREE.MeshLambertMaterial({
      map: this.textureManager.texture,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      alphaTest: 0.1,
      side: THREE.DoubleSide
    });

    // Custom GLSL Realistic Reflective & Animated Water Shader (BSL/RTX Style!)
    this.waterMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uSunDir: { value: new THREE.Vector3(0.4, 0.85, -0.3).normalize() },
        uSkyColor: { value: new THREE.Color(0x88ccff) },
        uSunColor: { value: new THREE.Color(0xfff5d6) },
        uDeepColor: { value: new THREE.Color(0x044b78) },
        uShallowColor: { value: new THREE.Color(0x16a5c4) }
      },
      vertexShader: `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          // Realistic gentle wave displacement on top water surface
          if (normal.y > 0.5) {
            float wave = sin(worldPos.x * 1.4 + uTime * 2.2) * 0.045
                       + cos(worldPos.z * 1.7 + uTime * 1.9) * 0.04
                       + sin((worldPos.x + worldPos.z) * 0.9 - uTime * 2.6) * 0.025;
            worldPos.y += wave;
          }
          vWorldPos = worldPos.xyz;
          vNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uSunDir;
        uniform vec3 uSkyColor;
        uniform vec3 uSunColor;
        uniform vec3 uDeepColor;
        uniform vec3 uShallowColor;
        varying vec3 vWorldPos;
        varying vec3 vNormal;
        void main() {
          // Procedural multi-octave animated water ripples normal perturbation
          float w1 = sin(vWorldPos.x * 3.2 + uTime * 2.4) * cos(vWorldPos.z * 2.8 - uTime * 2.0);
          float w2 = sin((vWorldPos.x - vWorldPos.z) * 5.0 + uTime * 3.1) * 0.5;
          vec3 n = normalize(vNormal + vec3(w1 * 0.14 + w2 * 0.08, 0.0, (w1 - w2) * 0.14));

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
          fresnel = clamp(0.18 + fresnel * 0.78, 0.0, 1.0);

          // Blend crystal turquoise shallow water with deep ocean blue + reflected sky
          vec3 waterBase = mix(uDeepColor, uShallowColor, 0.45 + 0.25 * w1);
          vec3 col = mix(waterBase, uSkyColor, fresnel * 0.72);

          // Sparkling sunlight specular reflection on ripples
          vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
          float spec = pow(max(dot(n, halfVec), 0.0), 96.0);
          col += uSunColor * spec * 1.5;

          // Subtle foam/shimmer crests
          float caustic = smoothstep(0.55, 0.95, w1 + w2 * 0.5);
          col += vec3(0.12, 0.22, 0.26) * caustic;

          gl_FragColor = vec4(col, 0.78 + fresnel * 0.16);
        }
      `
    });
  }

  updateShaders(elapsedTime, sky) {
    if (!this.waterMaterial) return;
    this.waterMaterial.uniforms.uTime.value = elapsedTime;
    if (sky) {
      if (sky.sunDir) this.waterMaterial.uniforms.uSunDir.value.copy(sky.sunDir);
      if (sky.currentSkyColor) this.waterMaterial.uniforms.uSkyColor.value.copy(sky.currentSkyColor);
      if (sky.currentSunColor) this.waterMaterial.uniforms.uSunColor.value.copy(sky.currentSunColor);
    }
  }

  getChunkKey(cx, cz) {
    return `${cx},${cz}`;
  }

  getChunk(cx, cz) {
    return this.chunks.get(this.getChunkKey(cx, cz));
  }

  // Get block at global world coordinates
  getBlock(x, y, z) {
    if (y < 0 || y >= CHUNK_HEIGHT) return BLOCK_AIR;
    const cx = Math.floor(x / CHUNK_WIDTH);
    const cz = Math.floor(z / CHUNK_WIDTH);
    const chunk = this.getChunk(cx, cz);
    if (!chunk) return BLOCK_AIR;

    const lx = ((x % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
    const lz = ((z % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
    return chunk.voxels[chunk.getIndex(lx, y, lz)];
  }

  // Set block at global world coordinates
  setBlock(x, y, z, blockType) {
    if (y < 0 || y >= CHUNK_HEIGHT) return false;
    const cx = Math.floor(x / CHUNK_WIDTH);
    const cz = Math.floor(z / CHUNK_WIDTH);
    const chunk = this.getChunk(cx, cz);
    if (!chunk) return false;

    const lx = ((x % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
    const lz = ((z % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;

    const prevBlock = chunk.voxels[chunk.getIndex(lx, y, lz)];
    chunk.setBlockLocal(lx, y, lz, blockType);
    chunk.buildMesh(this.textureManager);

    // Handle light for glowstone
    const lightKey = `${x},${y},${z}`;
    if (blockType === BLOCK_GLOWSTONE) {
      if (!this.glowLights.has(lightKey)) {
        const pLight = new THREE.PointLight(0xffea88, 1.2, 12, 1.5);
        pLight.position.set(x + 0.5, y + 0.5, z + 0.5);
        this.scene.add(pLight);
        this.glowLights.set(lightKey, pLight);
      }
    } else if (prevBlock === BLOCK_GLOWSTONE) {
      const pLight = this.glowLights.get(lightKey);
      if (pLight) {
        this.scene.remove(pLight);
        this.glowLights.delete(lightKey);
      }
    }

    // Check if neighbor chunks need rebuild (if block is on chunk edge)
    if (lx === 0) this.rebuildChunkAt(cx - 1, cz);
    if (lx === CHUNK_WIDTH - 1) this.rebuildChunkAt(cx + 1, cz);
    if (lz === 0) this.rebuildChunkAt(cx, cz - 1);
    if (lz === CHUNK_WIDTH - 1) this.rebuildChunkAt(cx, cz + 1);

    return true;
  }

  rebuildChunkAt(cx, cz) {
    const neighborChunk = this.getChunk(cx, cz);
    if (neighborChunk) {
      neighborChunk.buildMesh(this.textureManager);
    }
  }

  // Generate initial world
  generateWorld() {
    this.clearWorld();

    const vd = this.viewDistance;
    // 1. Generate voxel data for all chunks
    for (let cx = -vd; cx <= vd; cx++) {
      for (let cz = -vd; cz <= vd; cz++) {
        const chunk = new Chunk(cx, cz, this);
        this.populateChunkTerrain(chunk);
        this.chunks.set(this.getChunkKey(cx, cz), chunk);
      }
    }

    // 2. Generate trees (after terrain is generated so foliage crosses chunk borders cleanly)
    this.generateVegetation();

    // 3. Generate New York City with Avengers Tower, Manhattan Avenues, and Skyscraper District
    this.generateNewYorkCity();

    // 4. Generate Authentic Minecraft Village with blacksmith, church, library, farmlands, houses & well
    this.generateMinecraftVillage();

    // 4b. Generate 3 Additional Themed Villages & Personalized Furnished Houses for Everyone!
    this.generateExtraVillagesAndHouses();

    // 5. Build geometry meshes for all chunks
    for (const chunk of this.chunks.values()) {
      chunk.buildMesh(this.textureManager);
    }
  }

  // Procedural terrain generation for a chunk
  populateChunkTerrain(chunk) {
    const cx = chunk.cx;
    const cz = chunk.cz;

    for (let lx = 0; lx < CHUNK_WIDTH; lx++) {
      for (let lz = 0; lz < CHUNK_WIDTH; lz++) {
        const wx = cx * CHUNK_WIDTH + lx;
        const wz = cz * CHUNK_WIDTH + lz;

        // Multi-octave terrain height
        const heightNoise = this.noise.fbm2D(wx * 0.02, wz * 0.02, 4, 0.45, 2.1);
        const mountainNoise = Math.max(0, this.noise.noise2D(wx * 0.008, wz * 0.008));

        // Base ground level around Y=18, hills up to Y=32
        const rawHeight = 17 + Math.floor(heightNoise * 8) + Math.floor(mountainNoise * 9);
        const surfaceY = Math.min(CHUNK_HEIGHT - 6, Math.max(8, rawHeight));

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
          if (y === 0) {
            // Bedrock layer
            chunk.setBlockLocal(lx, y, lz, BLOCK_STONE);
          } else if (y < surfaceY - 3) {
            // Deep underground stone + ores
            let block = BLOCK_STONE;
            const oreNoise = Math.sin(wx * 11 + y * 19 + wz * 7);

            if (y <= 10 && oreNoise > 0.88) {
              block = BLOCK_DIAMOND_ORE;
            } else if (y <= 16 && oreNoise > 0.82) {
              block = BLOCK_GOLD_ORE;
            } else if (oreNoise > 0.75) {
              block = BLOCK_COAL_ORE;
            }

            chunk.setBlockLocal(lx, y, lz, block);
          } else if (y < surfaceY) {
            // Dirt layer under surface
            if (surfaceY <= SEA_LEVEL + 1) {
              chunk.setBlockLocal(lx, y, lz, BLOCK_SAND);
            } else {
              chunk.setBlockLocal(lx, y, lz, BLOCK_DIRT);
            }
          } else if (y === surfaceY) {
            // Surface block
            if (surfaceY <= SEA_LEVEL + 1) {
              chunk.setBlockLocal(lx, y, lz, BLOCK_SAND);
            } else {
              chunk.setBlockLocal(lx, y, lz, BLOCK_GRASS);
            }
          } else if (y <= SEA_LEVEL && y > surfaceY) {
            // Water body fills up to SEA_LEVEL
            chunk.setBlockLocal(lx, y, lz, BLOCK_WATER);
          } else {
            // Air above
            chunk.setBlockLocal(lx, y, lz, BLOCK_AIR);
          }
        }
      }
    }
  }

  // Plant trees on grass surface
  generateVegetation() {
    const vd = this.viewDistance;
    const minX = -vd * CHUNK_WIDTH + 4;
    const maxX = (vd + 1) * CHUNK_WIDTH - 5;
    const minZ = -vd * CHUNK_WIDTH + 4;
    const maxZ = (vd + 1) * CHUNK_WIDTH - 5;

    for (let x = minX; x <= maxX; x += 5) {
      for (let z = minZ; z <= maxZ; z += 5) {
        // Pseudo-random tree placement offset
        const tx = x + Math.floor(this.noise.noise2D(x * 3.7, z * 7.1) * 3);
        const tz = z + Math.floor(this.noise.noise2D(z * 5.3, x * 2.9) * 3);

        const treeChance = this.noise.noise2D(tx * 0.08, tz * 0.08);
        if (treeChance > 0.25) {
          this.plantTree(tx, tz);
        }
      }
    }
  }

  plantTree(x, z) {
    // Find surface Y
    let surfaceY = -1;
    for (let y = CHUNK_HEIGHT - 1; y >= 0; y--) {
      const b = this.getBlock(x, y, z);
      if (b === BLOCK_GRASS) {
        surfaceY = y;
        break;
      }
      if (b !== BLOCK_AIR && b !== BLOCK_WATER) break;
    }

    if (surfaceY < SEA_LEVEL + 2 || surfaceY > CHUNK_HEIGHT - 12) return;

    const trunkHeight = 4 + Math.floor(Math.random() * 2);

    // Build Oak Trunk
    for (let ty = 1; ty <= trunkHeight; ty++) {
      this.setBlockDirect(x, surfaceY + ty, z, BLOCK_WOOD);
    }

    // Build Oak Leaf Canopy
    const topY = surfaceY + trunkHeight;
    for (let ly = topY - 1; ly <= topY + 2; ly++) {
      const radius = ly <= topY ? 2 : 1;
      for (let ox = -radius; ox <= radius; ox++) {
        for (let oz = -radius; oz <= radius; oz++) {
          if (ox === 0 && oz === 0 && ly <= topY) continue; // trunk inside
          if (Math.abs(ox) === radius && Math.abs(oz) === radius && Math.random() > 0.6) continue; // rounded corners

          if (this.getBlock(x + ox, ly, z + oz) === BLOCK_AIR) {
            this.setBlockDirect(x + ox, ly, z + oz, BLOCK_LEAVES);
          }
        }
      }
    }
  }

  setBlockDirect(x, y, z, blockType) {
    if (y < 0 || y >= CHUNK_HEIGHT) return;
    const cx = Math.floor(x / CHUNK_WIDTH);
    const cz = Math.floor(z / CHUNK_WIDTH);
    const chunk = this.getChunk(cx, cz);
    if (!chunk) return;

    const lx = ((x % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
    const lz = ((z % CHUNK_WIDTH) + CHUNK_WIDTH) % CHUNK_WIDTH;
    chunk.voxels[chunk.getIndex(lx, y, lz)] = blockType;
  }

  clearWorld() {
    for (const chunk of this.chunks.values()) {
      chunk.dispose();
    }
    this.chunks.clear();

    for (const light of this.glowLights.values()) {
      this.scene.remove(light);
    }
    this.glowLights.clear();

    if (this.houseSigns) {
      for (const s of this.houseSigns) {
        this.scene.remove(s);
        if (s.material && s.material.map) s.material.map.dispose();
        if (s.material) s.material.dispose();
      }
      this.houseSigns = [];
    }
    this.houses = [];
    this.villages = [];
  }

  // Generate massive expanded New York City district with Avengers Tower, Manhattan Avenues,
  // Baxter Building, Central Park, Brooklyn Bridge, and Stark Expo
  generateNewYorkCity() {
    const streetLevel = 18;

    // 1. Level ground across entire central Manhattan (-52 <= x <= 52, -52 <= z <= 52)
    for (let x = -52; x <= 52; x++) {
      for (let z = -52; z <= 52; z++) {
        // Clear air above street level
        for (let y = streetLevel + 1; y < CHUNK_HEIGHT; y++) {
          this.setBlockDirect(x, y, z, BLOCK_AIR);
        }
        // Solid foundation below
        for (let y = 1; y < streetLevel; y++) {
          this.setBlockDirect(x, y, z, BLOCK_STONE);
        }
        // Base street layer
        this.setBlockDirect(x, streetLevel, z, BLOCK_STONE);
      }
    }

    // 2. Main Avenue (Avenida dos Vingadores / 5th Ave) running East-West along z = 0..4
    for (let x = -52; x <= 52; x++) {
      for (let z = 0; z <= 4; z++) {
        if (z === 2 && (Math.abs(x) % 3 !== 0)) {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ROAD_STRIPE);
        } else {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ASPHALT);
        }
      }
      this.setBlockDirect(x, streetLevel, -1, BLOCK_CONCRETE);
      this.setBlockDirect(x, streetLevel, 5, BLOCK_CONCRETE);
    }

    // 3. Cross Avenue (Broadway) running North-South along x = -4..0
    for (let z = -52; z <= 52; z++) {
      for (let x = -4; x <= 0; x++) {
        if (x === -2 && (Math.abs(z) % 3 !== 0)) {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ROAD_STRIPE);
        } else {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ASPHALT);
        }
      }
      this.setBlockDirect(-5, streetLevel, z, BLOCK_CONCRETE);
      this.setBlockDirect(1, streetLevel, z, BLOCK_CONCRETE);
    }

    // 4. Secondary Avenues (Manhattan Grid):
    // 42nd Street (East-West along z = 24..27)
    for (let x = -52; x <= 52; x++) {
      for (let z = 24; z <= 27; z++) {
        if (z === 25 && (Math.abs(x) % 3 !== 0)) {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ROAD_STRIPE);
        } else {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ASPHALT);
        }
      }
      this.setBlockDirect(x, streetLevel, 23, BLOCK_CONCRETE);
      this.setBlockDirect(x, streetLevel, 28, BLOCK_CONCRETE);
    }

    // Wall Street / Financial Ave (East-West along z = -28..-25)
    for (let x = -52; x <= 52; x++) {
      for (let z = -28; z <= -25; z++) {
        if (z === -27 && (Math.abs(x) % 3 !== 0)) {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ROAD_STRIPE);
        } else {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ASPHALT);
        }
      }
      this.setBlockDirect(x, streetLevel, -29, BLOCK_CONCRETE);
      this.setBlockDirect(x, streetLevel, -24, BLOCK_CONCRETE);
    }

    // Park Avenue / Stark Parkway (North-South along x = 24..27)
    for (let z = -52; z <= 52; z++) {
      for (let x = 24; x <= 27; x++) {
        if (x === 25 && (Math.abs(z) % 3 !== 0)) {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ROAD_STRIPE);
        } else {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ASPHALT);
        }
      }
      this.setBlockDirect(23, streetLevel, z, BLOCK_CONCRETE);
      this.setBlockDirect(28, streetLevel, z, BLOCK_CONCRETE);
    }

    // 8th Avenue / Hell's Kitchen (North-South along x = -28..-25)
    for (let z = -52; z <= 52; z++) {
      for (let x = -28; x <= -25; x++) {
        if (x === -27 && (Math.abs(z) % 3 !== 0)) {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ROAD_STRIPE);
        } else {
          this.setBlockDirect(x, streetLevel, z, BLOCK_ASPHALT);
        }
      }
      this.setBlockDirect(-29, streetLevel, z, BLOCK_CONCRETE);
      this.setBlockDirect(-24, streetLevel, z, BLOCK_CONCRETE);
    }

    // 5. Street Lamps Network along avenues
    const lampCoords = [
      // Central 5th Ave
      [-36, -2], [-20, -2], [-10, -2], [10, -2], [20, -2], [36, -2],
      [-36, 6], [-20, 6], [-10, 6], [10, 6], [20, 6], [36, 6],
      // Broadway
      [-6, -36], [-6, -20], [-6, -10], [-6, 10], [-6, 20], [-6, 36],
      [2, -36], [2, -20], [2, -10], [2, 10], [2, 20], [2, 36],
      // 42nd St
      [-36, 22], [-14, 22], [14, 22], [36, 22],
      [-36, 29], [-14, 29], [14, 29], [36, 29],
      // Wall Street
      [-36, -30], [-14, -30], [14, -30], [36, -30],
      [-36, -23], [-14, -23], [14, -23], [36, -23]
    ];
    for (const [lx, lz] of lampCoords) {
      this.setBlockDirect(lx, streetLevel + 1, lz, BLOCK_COBBLESTONE);
      this.setBlockDirect(lx, streetLevel + 2, lz, BLOCK_STONE);
      this.setBlockDirect(lx, streetLevel + 3, lz, BLOCK_STONE);
      this.setBlockDirect(lx, streetLevel + 4, lz, BLOCK_GLOWSTONE);
    }

    // 6. Central Plaza with Stark Fountain in front of Avengers Tower
    for (let px = 4; px <= 15; px++) {
      for (let pz = 7; pz <= 18; pz++) {
        this.setBlockDirect(px, streetLevel, pz, BLOCK_CONCRETE);
      }
    }
    // Fountain border and water
    for (let fx = 7; fx <= 12; fx++) {
      for (let fz = 10; fz <= 15; fz++) {
        const isBorder = (fx === 7 || fx === 12 || fz === 10 || fz === 15);
        if (isBorder) {
          this.setBlockDirect(fx, streetLevel + 1, fz, BLOCK_STARK_STEEL);
        } else {
          this.setBlockDirect(fx, streetLevel, fz, BLOCK_WATER);
          this.setBlockDirect(fx, streetLevel + 1, fz, BLOCK_WATER);
        }
      }
    }
    this.setBlockDirect(9, streetLevel + 1, 12, BLOCK_STARK_STEEL);
    this.setBlockDirect(10, streetLevel + 1, 12, BLOCK_STARK_STEEL);
    this.setBlockDirect(9, streetLevel + 2, 12, BLOCK_GLOWSTONE);
    this.setBlockDirect(10, streetLevel + 2, 12, BLOCK_GLOWSTONE);

    // 7. AVENGERS TOWER (Torre dos Vingadores) - Iconic Skyscraper reaching Y=46!
    const towerBaseY = streetLevel + 1;
    const towerTopY = 46;

    for (let y = towerBaseY; y <= towerTopY; y++) {
      const isTopSection = y >= 38;
      const minX = isTopSection ? 6 : 4;
      const maxX = isTopSection ? 13 : 15;
      const minZ = isTopSection ? -14 : -16;
      const maxZ = isTopSection ? -7 : -5;

      for (let tx = minX; tx <= maxX; tx++) {
        for (let tz = minZ; tz <= maxZ; tz++) {
          const isEdge = (tx === minX || tx === maxX || tz === minZ || tz === maxZ);
          const isCorner = (tx === minX && tz === minZ) || (tx === minX && tz === maxZ) ||
            (tx === maxX && tz === minZ) || (tx === maxX && tz === maxZ);
          const isFloor = (y % 4 === 0);

          if (isCorner) {
            this.setBlockDirect(tx, y, tz, BLOCK_STARK_STEEL);
          } else if (isFloor) {
            this.setBlockDirect(tx, y, tz, (isEdge ? BLOCK_STARK_STEEL : BLOCK_CONCRETE));
            if (tx === Math.floor((minX + maxX) / 2) && tz === Math.floor((minZ + maxZ) / 2)) {
              this.setBlockDirect(tx, y, tz, BLOCK_GLOWSTONE);
            }
          } else if (isEdge) {
            this.setBlockDirect(tx, y, tz, BLOCK_GLASS);
          } else {
            this.setBlockDirect(tx, y, tz, BLOCK_AIR);
          }
        }
      }
    }

    // Cantilevered Flight Landing Pad (Quinjet / Iron Man terrace) at Y = 34
    for (let lx = 6; lx <= 13; lx++) {
      for (let lz = -4; lz <= 0; lz++) {
        this.setBlockDirect(lx, 34, lz, BLOCK_STARK_STEEL);
        if ((lx === 7 || lx === 12) && (lz === -1 || lz === -3)) {
          this.setBlockDirect(lx, 34, lz, BLOCK_GLOWSTONE);
        }
      }
    }

    // Giant Glowing Avengers "A" Logo Emblem on the crown of the tower!
    for (let ax = 7; ax <= 12; ax++) {
      for (let ay = 42; ay <= 45; ay++) {
        this.setBlockDirect(ax, ay, -5, BLOCK_AVENGERS_A);
      }
    }
    this.setBlockDirect(9, 47, -10, BLOCK_GLOWSTONE);
    this.setBlockDirect(10, 47, -10, BLOCK_GLOWSTONE);

    // 8. Skyscraper 2: Daily Bugle / Oscorp Tower (x: -18 to -8, z: -18 to -7)
    for (let y = streetLevel + 1; y <= 36; y++) {
      for (let bx = -18; bx <= -8; bx++) {
        for (let bz = -18; bz <= -7; bz++) {
          const isEdge = (bx === -18 || bx === -8 || bz === -18 || bz === -7);
          const isFloor = (y % 4 === 0);

          if (isEdge && !isFloor) {
            this.setBlockDirect(bx, y, bz, ((bx + bz) % 2 === 0 ? BLOCK_BRICK : BLOCK_GLASS));
          } else if (isFloor) {
            this.setBlockDirect(bx, y, bz, BLOCK_CONCRETE);
          } else {
            this.setBlockDirect(bx, y, bz, BLOCK_AIR);
          }
        }
      }
    }
    // Rooftop Neon Billboard at Y = 37..39
    for (let bx = -16; bx <= -10; bx++) {
      for (let by = 37; by <= 39; by++) {
        this.setBlockDirect(bx, by, -7, BLOCK_NEON_SIGN);
      }
    }

    // 9. Sanctum Sanctorum (x: -18 to -8, z: 8 to 18)
    for (let y = streetLevel + 1; y <= 31; y++) {
      for (let sx = -18; sx <= -8; sx++) {
        for (let sz = 8; sz <= 18; sz++) {
          const isEdge = (sx === -18 || sx === -8 || sz === 8 || sz === 18);
          const isFloor = (y % 5 === 0);
          if (isEdge && !isFloor) {
            this.setBlockDirect(sx, y, sz, BLOCK_BRICK);
          } else if (isFloor) {
            this.setBlockDirect(sx, y, sz, BLOCK_PLANKS);
          } else {
            this.setBlockDirect(sx, y, sz, BLOCK_AIR);
          }
        }
      }
    }
    // Circular Mystical Window on Sanctum (Y = 28..30)
    this.setBlockDirect(-13, 28, 8, BLOCK_GLASS);
    this.setBlockDirect(-14, 29, 8, BLOCK_GLASS);
    this.setBlockDirect(-13, 29, 8, BLOCK_GLOWSTONE);
    this.setBlockDirect(-12, 29, 8, BLOCK_GLASS);
    this.setBlockDirect(-13, 30, 8, BLOCK_GLASS);

    // 10. NEW LANDMARK: THE BAXTER BUILDING (Edifício Baxter - Quarteto Fantástico)
    // Located at x: 12..20, z: -24..-16
    for (let y = streetLevel + 1; y <= 40; y++) {
      for (let bx = 12; bx <= 20; bx++) {
        for (let bz = -24; bz <= -16; bz++) {
          const isEdge = (bx === 12 || bx === 20 || bz === -24 || bz === -16);
          const isCorner = (bx === 12 && bz === -24) || (bx === 12 && bz === -16) ||
            (bx === 20 && bz === -24) || (bx === 20 && bz === -16);
          const isFloor = (y % 4 === 0);

          if (isCorner) {
            this.setBlockDirect(bx, y, bz, BLOCK_STARK_STEEL);
          } else if (isFloor) {
            this.setBlockDirect(bx, y, bz, BLOCK_CONCRETE);
          } else if (isEdge) {
            this.setBlockDirect(bx, y, bz, BLOCK_GLASS);
          } else {
            this.setBlockDirect(bx, y, bz, BLOCK_AIR);
          }
        }
      }
    }
    // Baxter Building "4" Rooftop Heliport Emblem (Y = 41)
    for (let bx = 13; bx <= 19; bx++) {
      for (let bz = -23; bz <= -17; bz++) {
        this.setBlockDirect(bx, 41, bz, BLOCK_CONCRETE);
      }
    }
    // Blue/Gold Glowing "4" Symbol
    this.setBlockDirect(15, 41, -21, BLOCK_GLOWSTONE);
    this.setBlockDirect(15, 41, -20, BLOCK_GLOWSTONE);
    this.setBlockDirect(15, 41, -19, BLOCK_GLOWSTONE);
    this.setBlockDirect(16, 41, -20, BLOCK_GLOWSTONE);
    this.setBlockDirect(17, 41, -20, BLOCK_GLOWSTONE);
    this.setBlockDirect(17, 41, -21, BLOCK_GLOWSTONE);
    this.setBlockDirect(17, 41, -22, BLOCK_GLOWSTONE);
    this.setBlockDirect(17, 41, -19, BLOCK_GLOWSTONE);

    // 11. NEW LANDMARK: CENTRAL PARK (Parque Central de Manhattan)
    // Located in North-West sector: x: -48..-30, z: -48..-30
    for (let px = -48; px <= -30; px++) {
      for (let pz = -48; pz <= -30; pz++) {
        // Lush green lawn
        this.setBlockDirect(px, streetLevel, pz, BLOCK_GRASS);
        // Pathway loops
        if (px === -39 || pz === -39) {
          this.setBlockDirect(px, streetLevel, pz, BLOCK_COBBLESTONE);
        }
      }
    }
    // Central Park Serene Pond / Lake (x: -44..-34, z: -44..-34)
    for (let lx = -44; lx <= -34; lx++) {
      for (let lz = -44; lz <= -34; lz++) {
        const isPondBorder = (lx === -44 || lx === -34 || lz === -44 || lz === -34);
        if (isPondBorder) {
          this.setBlockDirect(lx, streetLevel, lz, BLOCK_SAND);
        } else {
          this.setBlockDirect(lx, streetLevel, lz, BLOCK_WATER);
          this.setBlockDirect(lx, streetLevel - 1, lz, BLOCK_SAND);
        }
      }
    }
    // Central Park Trees and Benches
    const parkTrees = [
      [-46, -32], [-32, -46], [-46, -46], [-32, -32], [-42, -32], [-32, -42]
    ];
    for (const [tx, tz] of parkTrees) {
      for (let ty = 1; ty <= 5; ty++) {
        this.setBlockDirect(tx, streetLevel + ty, tz, BLOCK_WOOD);
      }
      for (let ox = -2; ox <= 2; ox++) {
        for (let oz = -2; oz <= 2; oz++) {
          for (let ly = streetLevel + 4; ly <= streetLevel + 7; ly++) {
            if (Math.abs(ox) === 2 && Math.abs(oz) === 2 && Math.random() > 0.5) continue;
            if (this.getBlock(tx + ox, ly, tz + oz) === BLOCK_AIR) {
              this.setBlockDirect(tx + ox, ly, tz + oz, BLOCK_LEAVES);
            }
          }
        }
      }
    }
    // Park wooden benches with glowstone lanterns
    this.setBlockDirect(-38, streetLevel + 1, -38, BLOCK_PLANKS);
    this.setBlockDirect(-40, streetLevel + 1, -38, BLOCK_PLANKS);
    this.setBlockDirect(-39, streetLevel + 2, -39, BLOCK_GLOWSTONE);

    // 12. NEW LANDMARK: BROOKLYN / MANHATTAN SUSPENSION BRIDGE
    // Extends 5th Avenue across East River from x = 30 to x = 52 along z = 0..4
    for (let bx = 30; bx <= 52; bx++) {
      // Water canal below bridge
      for (let bz = -6; bz <= 10; bz++) {
        for (let y = 14; y < streetLevel; y++) {
          this.setBlockDirect(bx, y, bz, BLOCK_WATER);
        }
      }
      // Bridge Deck (Concrete roadbed + Asphalt)
      for (let bz = 0; bz <= 4; bz++) {
        this.setBlockDirect(bx, streetLevel, bz, (bz === 2 ? BLOCK_ROAD_STRIPE : BLOCK_ASPHALT));
      }
      this.setBlockDirect(bx, streetLevel, -1, BLOCK_STARK_STEEL);
      this.setBlockDirect(bx, streetLevel, 5, BLOCK_STARK_STEEL);
    }
    // Twin Suspension Towers with Arches (Tower 1 at x = 36, Tower 2 at x = 46)
    for (const tx of [36, 46]) {
      for (let ty = streetLevel; ty <= 33; ty++) {
        // Pillars on both sides of road
        this.setBlockDirect(tx, ty, -1, BLOCK_STONE);
        this.setBlockDirect(tx, ty, -2, BLOCK_STONE);
        this.setBlockDirect(tx, ty, 5, BLOCK_STONE);
        this.setBlockDirect(tx, ty, 6, BLOCK_STONE);

        // Arch over road at top (Y >= 28)
        if (ty >= 28) {
          for (let z = -1; z <= 5; z++) {
            this.setBlockDirect(tx, ty, z, BLOCK_STONE);
          }
        }
      }
      // Beacon lights on tower crowns
      this.setBlockDirect(tx, 34, -1, BLOCK_GLOWSTONE);
      this.setBlockDirect(tx, 34, 5, BLOCK_GLOWSTONE);
    }
    // Suspension Cables (diagonal steel lines with glowing beacons)
    for (let cx = 30; cx <= 52; cx++) {
      const distFromPillar = Math.min(Math.abs(cx - 36), Math.abs(cx - 46));
      const cableY = Math.round(streetLevel + 1 + (12 - distFromPillar * 2.2));
      if (cableY > streetLevel + 1 && cableY <= 33) {
        this.setBlockDirect(cx, cableY, -1, BLOCK_STARK_STEEL);
        this.setBlockDirect(cx, cableY, 5, BLOCK_STARK_STEEL);
        if (cx % 3 === 0) {
          this.setBlockDirect(cx, cableY, -1, BLOCK_GLOWSTONE);
          this.setBlockDirect(cx, cableY, 5, BLOCK_GLOWSTONE);
        }
      }
    }

    // 13. NEW LANDMARK: STARK EXPO PAVILION & HALL OF ARMOR
    // Located at x: 12..20, z: 12..20
    for (let ex = 12; ex <= 20; ex++) {
      for (let ez = 12; ez <= 20; ez++) {
        this.setBlockDirect(ex, streetLevel, ez, BLOCK_CONCRETE);
      }
    }
    // Futuristic Glass Pyramid Dome
    for (let py = 1; py <= 6; py++) {
      const inset = py - 1;
      const minX = 12 + inset;
      const maxX = 20 - inset;
      const minZ = 12 + inset;
      const maxZ = 20 - inset;

      for (let px = minX; px <= maxX; px++) {
        for (let pz = minZ; pz <= maxZ; pz++) {
          const isEdge = (px === minX || px === maxX || pz === minZ || pz === maxZ);
          if (isEdge) {
            this.setBlockDirect(px, streetLevel + py, pz, BLOCK_GLASS);
          }
        }
      }
    }
    // Giant Glowing Arc Reactor Core in center of Stark Pavilion
    this.setBlockDirect(16, streetLevel + 1, 16, BLOCK_STARK_STEEL);
    this.setBlockDirect(16, streetLevel + 2, 16, BLOCK_GLOWSTONE);
    this.setBlockDirect(16, streetLevel + 3, 16, BLOCK_GLOWSTONE);
  }

  // Generate authentic Minecraft Village with blacksmith, church, library, cottages, farmlands, and well
  generateMinecraftVillage() {
    const streetLevel = 18;

    // 1. Naturalize village district ground (Cobblestone / Dirt / Grass / Gravel paths)
    // Village spans from x = -54 to -14, z = 24 to 62
    for (let x = -54; x <= -14; x++) {
      for (let z = 24; z <= 62; z++) {
        // Clear air above
        for (let y = streetLevel + 1; y < CHUNK_HEIGHT; y++) {
          this.setBlockDirect(x, y, z, BLOCK_AIR);
        }
        // Base ground is lush grass with occasional gravel/dirt
        this.setBlockDirect(x, streetLevel, z, BLOCK_GRASS);
      }
    }

    // 2. Village Gravel & Cobblestone Path Network
    // Main Village Street from Broadway (x = -4) into the Village Well (x = -32, z = 40)
    for (let x = -34; x <= -4; x++) {
      for (let z = 39; z <= 41; z++) {
        this.setBlockDirect(x, streetLevel, z, (x % 2 === 0 ? BLOCK_COBBLESTONE : BLOCK_DIRT));
      }
    }
    // North-South Village Path from Farmlands (z = 60) through Well (z = 40) to Church/Blacksmith (z = 26)
    for (let z = 26; z <= 60; z++) {
      for (let x = -33; x <= -31; x++) {
        this.setBlockDirect(x, streetLevel, z, (z % 2 === 0 ? BLOCK_COBBLESTONE : BLOCK_SAND));
      }
    }
    // Cross path to Library (x = -20) and Blacksmith (x = -44)
    for (let x = -48; x <= -16; x++) {
      this.setBlockDirect(x, streetLevel, 36, BLOCK_COBBLESTONE);
      this.setBlockDirect(x, streetLevel, 50, BLOCK_COBBLESTONE);
    }

    // Village Rustic Lantern Posts along paths
    const vLamps = [
      [-26, 39], [-38, 39], [-32, 34], [-32, 46], [-32, 54],
      [-44, 34], [-20, 34], [-44, 48], [-20, 48]
    ];
    for (const [lx, lz] of vLamps) {
      this.setBlockDirect(lx, streetLevel + 1, lz, BLOCK_WOOD);
      this.setBlockDirect(lx, streetLevel + 2, lz, BLOCK_WOOD);
      this.setBlockDirect(lx, streetLevel + 3, lz, BLOCK_LANTERN);
    }

    // 3. O POÇO CENTRAL DA VILA (Iconic Village Town Well) at x = -32, z = 40
    // Basin 4x4
    for (let wx = -34; wx <= -30; wx++) {
      for (let wz = 38; wz <= 42; wz++) {
        const isRim = (wx === -34 || wx === -30 || wz === 38 || wz === 42);
        if (isRim) {
          this.setBlockDirect(wx, streetLevel + 1, wz, BLOCK_COBBLESTONE);
        } else {
          // Deep well water
          for (let wy = streetLevel - 4; wy <= streetLevel; wy++) {
            this.setBlockDirect(wx, wy, wz, BLOCK_WATER);
          }
        }
      }
    }
    // 4 Corner Pillars
    this.setBlockDirect(-34, streetLevel + 2, 38, BLOCK_WOOD);
    this.setBlockDirect(-34, streetLevel + 3, 38, BLOCK_WOOD);
    this.setBlockDirect(-30, streetLevel + 2, 38, BLOCK_WOOD);
    this.setBlockDirect(-30, streetLevel + 3, 38, BLOCK_WOOD);
    this.setBlockDirect(-34, streetLevel + 2, 42, BLOCK_WOOD);
    this.setBlockDirect(-34, streetLevel + 3, 42, BLOCK_WOOD);
    this.setBlockDirect(-30, streetLevel + 2, 42, BLOCK_WOOD);
    this.setBlockDirect(-30, streetLevel + 3, 42, BLOCK_WOOD);
    // Wooden Roof with Lantern
    for (let wx = -35; wx <= -29; wx++) {
      for (let wz = 37; wz <= 43; wz++) {
        this.setBlockDirect(wx, streetLevel + 4, wz, BLOCK_PLANKS);
      }
    }
    this.setBlockDirect(-32, streetLevel + 3, 40, BLOCK_LANTERN);

    // 4. FERRARIA DA VILA (Authentic Village Blacksmith) at x: -48..-38, z: 30..38
    // Cobblestone foundation & patio
    for (let bx = -48; bx <= -38; bx++) {
      for (let bz = 30; bz <= 38; bz++) {
        this.setBlockDirect(bx, streetLevel, bz, BLOCK_COBBLESTONE);
      }
    }
    // Blacksmith walls & posts (x: -47..-41, z: 31..37)
    for (let y = streetLevel + 1; y <= streetLevel + 4; y++) {
      for (let bx = -47; bx <= -41; bx++) {
        for (let bz = 31; bz <= 37; bz++) {
          const isCorner = (bx === -47 && bz === 31) || (bx === -47 && bz === 37) ||
            (bx === -41 && bz === 31) || (bx === -41 && bz === 37);
          const isWall = (bx === -47 || bx === -41 || bz === 31 || bz === 37);
          if (isCorner) {
            this.setBlockDirect(bx, y, bz, BLOCK_WOOD);
          } else if (isWall) {
            // Leave door and window
            if (bx === -41 && bz === 34 && (y === streetLevel + 1 || y === streetLevel + 2)) {
              this.setBlockDirect(bx, y, bz, BLOCK_AIR); // doorway
            } else if (bz === 37 && bx === -44 && y === streetLevel + 2) {
              this.setBlockDirect(bx, y, bz, BLOCK_GLASS); // window
            } else {
              this.setBlockDirect(bx, y, bz, BLOCK_COBBLESTONE);
            }
          }
        }
      }
    }
    // Furnaces and Crafting Table inside Blacksmith
    this.setBlockDirect(-46, streetLevel + 1, 32, BLOCK_FURNACE);
    this.setBlockDirect(-45, streetLevel + 1, 32, BLOCK_FURNACE);
    this.setBlockDirect(-44, streetLevel + 1, 32, BLOCK_CRAFTING_TABLE);
    this.setBlockDirect(-43, streetLevel + 1, 32, BLOCK_STONE); // Anvil counter
    this.setBlockDirect(-44, streetLevel + 3, 34, BLOCK_LANTERN);
    // Outdoor Lava Trough on Blacksmith Patio (x: -40..-38, z: 32..35)
    for (let px = -40; px <= -38; px++) {
      for (let pz = 32; pz <= 35; pz++) {
        const isTroughEdge = (px === -40 || px === -38 || pz === 32 || pz === 35);
        if (isTroughEdge) {
          this.setBlockDirect(px, streetLevel + 1, pz, BLOCK_COBBLESTONE);
        } else {
          this.setBlockDirect(px, streetLevel + 1, pz, BLOCK_TNT); // Explosive forge fuel
        }
      }
    }
    // Blacksmith Wooden Roof
    for (let bx = -48; bx <= -40; bx++) {
      for (let bz = 30; bz <= 38; bz++) {
        this.setBlockDirect(bx, streetLevel + 5, bz, BLOCK_PLANKS);
      }
    }

    // 5. IGREJA DA VILA E TORRE DO SINO (Village Church & Spire) at x: -24..-16, z: 28..38
    // Church Nave & 3-Story Cobblestone Tower reaching Y = 36!
    for (let y = streetLevel + 1; y <= streetLevel + 5; y++) {
      for (let cx = -24; cx <= -16; cx++) {
        for (let cz = 28; cz <= 38; cz++) {
          const isEdge = (cx === -24 || cx === -16 || cz === 28 || cz === 38);
          if (isEdge) {
            // Stained glass windows
            if (y >= streetLevel + 2 && y <= streetLevel + 3 && (cz === 31 || cz === 35)) {
              this.setBlockDirect(cx, y, cz, BLOCK_GLASS);
            } else if (cx === -20 && cz === 38 && (y === streetLevel + 1 || y === streetLevel + 2)) {
              this.setBlockDirect(cx, y, cz, BLOCK_AIR); // Front Church Door
            } else {
              this.setBlockDirect(cx, y, cz, BLOCK_COBBLESTONE);
            }
          } else {
            // Church Interior Pews (Benches)
            if (y === streetLevel + 1 && (cz === 31 || cz === 33 || cz === 35)) {
              if (cx === -22 || cx === -18) {
                this.setBlockDirect(cx, y, cz, BLOCK_PLANKS);
              }
            }
          }
        }
      }
    }
    // High Church Bell Tower Spire (x: -22..-18, z: 28..32) reaching Y = 36!
    for (let y = streetLevel + 6; y <= 35; y++) {
      for (let tx = -22; tx <= -18; tx++) {
        for (let tz = 28; tz <= 32; tz++) {
          const isEdge = (tx === -22 || tx === -18 || tz === 28 || tz === 32);
          if (isEdge) {
            if (y === 33) {
              this.setBlockDirect(tx, y, tz, BLOCK_AIR); // Bell observation window
            } else {
              this.setBlockDirect(tx, y, tz, BLOCK_COBBLESTONE);
            }
          }
        }
      }
    }
    // Church Golden Bell & Tower Spire Crown with Lantern
    this.setBlockDirect(-20, 33, 30, BLOCK_GOLD_ORE); // Church Bell
    this.setBlockDirect(-20, 36, 30, BLOCK_LANTERN);

    // 6. BIBLIOTECA DA VILA (Village Library) at x: -24..-16, z: 46..56
    for (let y = streetLevel + 1; y <= streetLevel + 4; y++) {
      for (let bx = -24; bx <= -16; bx++) {
        for (let bz = 46; bz <= 56; bz++) {
          const isCorner = (bx === -24 && bz === 46) || (bx === -24 && bz === 56) ||
            (bx === -16 && bz === 46) || (bx === -16 && bz === 56);
          const isWall = (bx === -24 || bx === -16 || bz === 46 || bz === 56);
          if (isCorner) {
            this.setBlockDirect(bx, y, bz, BLOCK_WOOD);
          } else if (isWall) {
            if (bx === -20 && bz === 46 && (y === streetLevel + 1 || y === streetLevel + 2)) {
              this.setBlockDirect(bx, y, bz, BLOCK_AIR); // Entrance
            } else if ((bz === 49 || bz === 53) && y === streetLevel + 2) {
              this.setBlockDirect(bx, y, bz, BLOCK_GLASS); // Library windows
            } else {
              this.setBlockDirect(bx, y, bz, BLOCK_PLANKS);
            }
          }
        }
      }
    }
    // Bookshelves lining interior walls of library!
    for (let bz = 48; bz <= 54; bz += 2) {
      this.setBlockDirect(-23, streetLevel + 1, bz, BLOCK_BOOKSHELF);
      this.setBlockDirect(-23, streetLevel + 2, bz, BLOCK_BOOKSHELF);
      this.setBlockDirect(-17, streetLevel + 1, bz, BLOCK_BOOKSHELF);
      this.setBlockDirect(-17, streetLevel + 2, bz, BLOCK_BOOKSHELF);
    }
    // Librarian desk & crafting table
    this.setBlockDirect(-20, streetLevel + 1, 54, BLOCK_CRAFTING_TABLE);
    this.setBlockDirect(-21, streetLevel + 1, 54, BLOCK_BOOKSHELF);
    this.setBlockDirect(-20, streetLevel + 3, 51, BLOCK_LANTERN);
    // Library Pitched Roof
    for (let bx = -25; bx <= -15; bx++) {
      for (let bz = 45; bz <= 57; bz++) {
        this.setBlockDirect(bx, streetLevel + 5, bz, BLOCK_PLANKS);
      }
    }

    // 7. CASAS DOS ALDEÕES (3 Distinct Rustic Minecraft Cottages)
    // Casa 1: Casa do Fazendeiro (x: -48..-40, z: 44..52)
    for (let y = streetLevel + 1; y <= streetLevel + 4; y++) {
      for (let cx = -48; cx <= -40; cx++) {
        for (let cz = 44; cz <= 52; cz++) {
          const isCorner = (cx === -48 && cz === 44) || (cx === -48 && cz === 52) ||
            (cx === -40 && cz === 44) || (cx === -40 && cz === 52);
          const isWall = (cx === -48 || cx === -40 || cz === 44 || cz === 52);
          if (isCorner) {
            this.setBlockDirect(cx, y, cz, BLOCK_WOOD);
          } else if (isWall) {
            if (cx === -40 && cz === 48 && (y === streetLevel + 1 || y === streetLevel + 2)) {
              this.setBlockDirect(cx, y, cz, BLOCK_AIR); // Doorway
            } else if (cz === 44 && cx === -44 && y === streetLevel + 2) {
              this.setBlockDirect(cx, y, cz, BLOCK_GLASS);
            } else {
              this.setBlockDirect(cx, y, cz, BLOCK_PLANKS);
            }
          }
        }
      }
    }
    // Farmer House Roof & Hay Stacks
    for (let cx = -49; cx <= -39; cx++) {
      for (let cz = 43; cz <= 53; cz++) {
        this.setBlockDirect(cx, streetLevel + 5, cz, BLOCK_PLANKS);
      }
    }
    // Hay Bales stacked outside farmer's cottage!
    this.setBlockDirect(-39, streetLevel + 1, 46, BLOCK_HAY);
    this.setBlockDirect(-39, streetLevel + 1, 47, BLOCK_HAY);
    this.setBlockDirect(-39, streetLevel + 2, 46, BLOCK_HAY);
    this.setBlockDirect(-39, streetLevel + 1, 50, BLOCK_HAY);

    // Casa 2: Casa Grande de Dois Andares (Townhouse) at x: -36..-28, z: 48..58
    for (let y = streetLevel + 1; y <= streetLevel + 7; y++) {
      for (let cx = -36; cx <= -28; cx++) {
        for (let cz = 48; cz <= 58; cz++) {
          const isCorner = (cx === -36 && cz === 48) || (cx === -36 && cz === 58) ||
            (cx === -28 && cz === 48) || (cx === -28 && cz === 58);
          const isWall = (cx === -36 || cx === -28 || cz === 48 || cz === 58);
          const isFloor2 = (y === streetLevel + 4);

          if (isCorner) {
            this.setBlockDirect(cx, y, cz, BLOCK_WOOD);
          } else if (isFloor2) {
            this.setBlockDirect(cx, y, cz, BLOCK_PLANKS);
          } else if (isWall) {
            if (cx === -28 && cz === 53 && (y === streetLevel + 1 || y === streetLevel + 2)) {
              this.setBlockDirect(cx, y, cz, BLOCK_AIR); // Door 1st floor
            } else if ((cz === 51 || cz === 55) && (y === streetLevel + 2 || y === streetLevel + 5)) {
              this.setBlockDirect(cx, y, cz, BLOCK_GLASS); // Windows
            } else {
              this.setBlockDirect(cx, y, cz, (y <= streetLevel + 3 ? BLOCK_COBBLESTONE : BLOCK_PLANKS));
            }
          }
        }
      }
    }
    for (let cx = -37; cx <= -27; cx++) {
      for (let cz = 47; cz <= 59; cz++) {
        this.setBlockDirect(cx, streetLevel + 8, cz, BLOCK_PLANKS);
      }
    }

    // 8. GRANDES PLANTAÇÕES DA VILA (Authentic Minecraft Crop Farmlands)
    // Plot A: Northern wheat fields at x: -52..-38, z: 54..62
    for (let fx = -52; fx <= -38; fx++) {
      for (let fz = 54; fz <= 62; fz++) {
        const isBorder = (fx === -52 || fx === -38 || fz === 54 || fz === 62);
        const isWaterCanal = (fz === 58);
        if (isBorder) {
          this.setBlockDirect(fx, streetLevel + 1, fz, BLOCK_WOOD); // Fence border
        } else if (isWaterCanal) {
          this.setBlockDirect(fx, streetLevel, fz, BLOCK_WATER); // Irrigation canal
        } else {
          this.setBlockDirect(fx, streetLevel, fz, BLOCK_FARMLAND); // Hydrated tilled soil
          this.setBlockDirect(fx, streetLevel + 1, fz, BLOCK_WHEAT); // Mature golden crops
        }
      }
    }
    // Hay bale storage near farm
    this.setBlockDirect(-36, streetLevel + 1, 56, BLOCK_HAY);
    this.setBlockDirect(-36, streetLevel + 1, 57, BLOCK_HAY);
    this.setBlockDirect(-36, streetLevel + 2, 56, BLOCK_HAY);

    // 9. MINA SECRETA DE ESMERALDAS DA VILA (Village Secret Mine Shaft)
    // Located into the rock at x: -54..-48, z: 36..42
    // Wood support arches
    for (let my = streetLevel + 1; my <= streetLevel + 3; my++) {
      this.setBlockDirect(-50, my, 36, BLOCK_WOOD);
      this.setBlockDirect(-50, my, 42, BLOCK_WOOD);
    }
    this.setBlockDirect(-50, streetLevel + 4, 36, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 4, 37, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 4, 38, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 4, 39, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 4, 40, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 4, 41, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 4, 42, BLOCK_WOOD);
    this.setBlockDirect(-50, streetLevel + 3, 39, BLOCK_LANTERN);

    // Exposed Ore Veins inside village mine cave!
    this.setBlockDirect(-52, streetLevel + 1, 38, BLOCK_EMERALD_ORE);
    this.setBlockDirect(-52, streetLevel + 2, 38, BLOCK_EMERALD_ORE);
    this.setBlockDirect(-53, streetLevel + 1, 39, BLOCK_EMERALD_BLOCK);
    this.setBlockDirect(-52, streetLevel + 1, 40, BLOCK_DIAMOND_ORE);
    this.setBlockDirect(-52, streetLevel + 2, 40, BLOCK_GOLD_ORE);
    this.setBlockDirect(-53, streetLevel + 1, 41, BLOCK_OBSIDIAN);
    this.setBlockDirect(-53, streetLevel + 2, 41, BLOCK_OBSIDIAN);
  }

  // Create floating 3D glowing nameplate above a character's house or village entrance
  createFloatingSign(text, subtitle, x, y, z, borderColor = '#00e5ff') {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 84;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(10, 14, 26, 0.9)';
    if (ctx.roundRect) ctx.roundRect(6, 6, 308, 72, 12);
    else ctx.rect(6, 6, 308, 72);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = borderColor;
    ctx.stroke();

    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(text, 160, 38);

    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = borderColor;
    ctx.fillText(subtitle, 160, 62);

    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(4.2, 1.1, 1);
    sprite.position.set(x, y, z);
    this.scene.add(sprite);
    this.houseSigns.push(sprite);
  }

  // Build a personalized, fully furnished house for a specific character!
  buildCharacterHouse(x0, z0, y0, opts) {
    const w = opts.w || 7;
    const l = opts.l || 7;
    const h = 4;
    const wall = opts.wall || BLOCK_PLANKS;
    const corner = opts.corner || BLOCK_WOOD;
    const floor = opts.floor || BLOCK_PLANKS;
    const roof = opts.roof || BLOCK_ROOF_TILE;
    const accent = opts.accent || BLOCK_STONE_BRICK;
    const doorSide = opts.doorSide || 'south'; // 'south' (z=z0+l-1) or 'north' (z=z0)

    // Clear above & build foundation/floor
    for (let x = x0 - 1; x <= x0 + w; x++) {
      for (let z = z0 - 1; z <= z0 + l; z++) {
        for (let y = y0 + 1; y <= y0 + 9; y++) {
          this.setBlockDirect(x, y, z, BLOCK_AIR);
        }
        if (x >= x0 && x < x0 + w && z >= z0 && z < z0 + l) {
          this.setBlockDirect(x, y0 - 1, z, BLOCK_STONE_BRICK);
          this.setBlockDirect(x, y0, z, floor);
        }
      }
    }

    const doorX = x0 + Math.floor(w / 2);
    const doorZ = doorSide === 'north' ? z0 : (z0 + l - 1);

    // Walls, corners, windows & doorway
    for (let y = y0 + 1; y <= y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        for (let z = z0; z < z0 + l; z++) {
          const isCorner = (x === x0 || x === x0 + w - 1) && (z === z0 || z === z0 + l - 1);
          const isWall = (x === x0 || x === x0 + w - 1 || z === z0 || z === z0 + l - 1);
          if (!isWall) continue;

          if (isCorner) {
            this.setBlockDirect(x, y, z, corner);
          } else if (x === doorX && z === doorZ && (y === y0 + 1 || y === y0 + 2)) {
            this.setBlockDirect(x, y, z, y === y0 + 1 ? BLOCK_OAK_DOOR : BLOCK_AIR);
          } else if (y === y0 + 1) {
            this.setBlockDirect(x, y, z, accent);
          } else if (y === y0 + 2 && ((x === x0 + 2 || x === x0 + w - 3) || (z === z0 + 2 || z === z0 + l - 3))) {
            this.setBlockDirect(x, y, z, BLOCK_WINDOW);
          } else {
            this.setBlockDirect(x, y, z, wall);
          }
        }
      }
    }

    // Pitched roof
    for (let r = 0; r <= 2; r++) {
      for (let x = x0 - 1 + r; x <= x0 + w - r; x++) {
        for (let z = z0 - 1 + r; z <= z0 + l - r; z++) {
          this.setBlockDirect(x, y0 + h + 1 + r, z, roof);
        }
      }
    }

    // Interior furniture: Bed, Chest, Crafting Table, Furnace, Bookshelf, Red Carpet & Lantern
    const backZ = doorSide === 'north' ? z0 + l - 2 : z0 + 1;
    this.setBlockDirect(x0 + 1, y0 + 1, backZ, BLOCK_BED);
    this.setBlockDirect(x0 + 2, y0 + 1, backZ, BLOCK_CHEST);
    this.setBlockDirect(x0 + w - 2, y0 + 1, backZ, BLOCK_CRAFTING_TABLE);
    this.setBlockDirect(x0 + w - 3, y0 + 1, backZ, BLOCK_FURNACE);
    this.setBlockDirect(x0 + 1, y0 + 1, z0 + Math.floor(l / 2), BLOCK_BOOKSHELF);
    this.setBlockDirect(doorX, y0 + 1, z0 + Math.floor(l / 2), BLOCK_RED_WOOL);
    this.setBlockDirect(doorX, y0 + h, z0 + Math.floor(l / 2), BLOCK_LANTERN);

    // Front porch lanterns
    const porchZ = doorSide === 'north' ? z0 - 1 : z0 + l;
    this.setBlockDirect(doorX - 1, y0 + 2, porchZ, BLOCK_TORCH);
    this.setBlockDirect(doorX + 1, y0 + 2, porchZ, BLOCK_TORCH);
    if (opts.yardBlock) {
      this.setBlockDirect(doorX - 2, y0 + 1, porchZ, opts.yardBlock);
      this.setBlockDirect(doorX + 2, y0 + 1, porchZ, opts.yardBlock);
    }

    // Floating 3D House Nameplate above roof!
    this.createFloatingSign(
      opts.title,
      opts.subtitle || opts.villageName,
      x0 + w / 2,
      y0 + h + 4.8,
      z0 + l / 2,
      opts.signColor || '#00e5ff'
    );

    // Register house for [H] House Teleport & NPC spawning
    const frontZ = doorSide === 'north' ? z0 - 2.5 : z0 + l + 2.5;
    this.houses.push({
      ownerId: opts.ownerId,
      ownerName: opts.title,
      villageName: opts.villageName,
      doorPos: new THREE.Vector3(doorX + 0.5, y0 + 1.1, frontZ)
    });
  }

  // Generate 3 brand-new Villages + Personal Furnished Houses for Every Friend & Hero!
  generateExtraVillagesAndHouses() {
    const y0 = 18;

    // Register all 5 Villages for [TAB] Village Travel!
    this.villages = [
      { name: '🏡 Vila dos Amigos (Casa do Paulo)', pos: new THREE.Vector3(46, y0 + 1.5, 14) },
      { name: '⚽ Vila do Futebol & Esportes (Neymar)', pos: new THREE.Vector3(45, y0 + 1.5, -38) },
      { name: '⚡ Vila dos Heróis Marvel', pos: new THREE.Vector3(46, y0 + 1.5, 60) },
      { name: '🏜️ Vila do Deserto & Oásis', pos: new THREE.Vector3(-42, y0 + 1.5, -42) },
      { name: '🌾 Vila Clássica dos Aldeões', pos: new THREE.Vector3(-32, y0 + 1.5, 44) },
      { name: '🏙️ Centro de Nova York (Torre Stark)', pos: new THREE.Vector3(-1.5, y0 + 2.0, 8.5) }
    ];

    // =========================================================================
    // VILA 1: VILA DOS AMIGOS (Leste: x = 30..72, z = -4..34)
    // =========================================================================
    for (let x = 30; x <= 72; x++) {
      for (let z = -4; z <= 34; z++) {
        for (let y = y0 + 1; y < CHUNK_HEIGHT; y++) this.setBlockDirect(x, y, z, BLOCK_AIR);
        this.setBlockDirect(x, y0, z, BLOCK_GRASS);
        this.setBlockDirect(x, y0 - 1, z, BLOCK_DIRT);
      }
    }
    // Main cobblestone street connecting New York to Vila dos Amigos
    for (let x = 22; x <= 70; x++) {
      for (let z = 13; z <= 16; z++) {
        this.setBlockDirect(x, y0, z, (x + z) % 2 === 0 ? BLOCK_COBBLESTONE : BLOCK_STONE_BRICK);
      }
    }
    // Street lamps
    for (let lx = 34; lx <= 66; lx += 10) {
      this.setBlockDirect(lx, y0 + 1, 12, BLOCK_WOOD);
      this.setBlockDirect(lx, y0 + 2, 12, BLOCK_WOOD);
      this.setBlockDirect(lx, y0 + 3, 12, BLOCK_LANTERN);
    }
    this.createFloatingSign('🏡 VILA DOS AMIGOS', 'Bairro do Paulo (11 Anos) & Galera!', 31, y0 + 6, 14.5, '#00e5ff');

    // Row 1 (North side of street, doors facing south z=12)
    this.buildCharacterHouse(32, 3, y0, {
      ownerId: 'paulo', title: '👦 Casa do Paulo', subtitle: '11 Anos • Cabelos Cacheados',
      villageName: 'Vila dos Amigos', wall: BLOCK_PLANKS, corner: BLOCK_STONE_BRICK,
      accent: BLOCK_EMERALD_BLOCK, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_EMERALD_BLOCK,
      doorSide: 'south', signColor: '#00e5ff'
    });
    this.buildCharacterHouse(44, 3, y0, {
      ownerId: 'sofia', title: '👧 Casa da Sofia', subtitle: 'Amiga Criativa',
      villageName: 'Vila dos Amigos', wall: BLOCK_BRICK, corner: BLOCK_WOOD,
      accent: BLOCK_STONE_BRICK, roof: BLOCK_PLANKS, yardBlock: BLOCK_GLOWSTONE,
      doorSide: 'south', signColor: '#e040fb'
    });
    this.buildCharacterHouse(56, 3, y0, {
      ownerId: 'pedro', title: '🛹 Casa do Pedro', subtitle: 'Skatista Radical',
      villageName: 'Vila dos Amigos', wall: BLOCK_COBBLESTONE, corner: BLOCK_WOOD,
      accent: BLOCK_PLANKS, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_COBBLESTONE,
      doorSide: 'south', signColor: '#69f0ae'
    });

    // Row 2 (South side of street, doors facing north z=17)
    this.buildCharacterHouse(32, 20, y0, {
      ownerId: 'lucas', title: '🎮 Casa do Lucas', subtitle: 'Quarto Gamer Neon',
      villageName: 'Vila dos Amigos', wall: BLOCK_STARK_STEEL, corner: BLOCK_OBSIDIAN,
      accent: BLOCK_NEON_SIGN, roof: BLOCK_STONE_BRICK, yardBlock: BLOCK_LANTERN,
      doorSide: 'north', signColor: '#00e676'
    });
    this.buildCharacterHouse(44, 20, y0, {
      ownerId: 'lara', title: '💖 Casa da Lara', subtitle: 'Namorada do Paulo 💕',
      villageName: 'Vila dos Amigos', wall: BLOCK_PLANKS, corner: BLOCK_WOOD,
      accent: BLOCK_RED_WOOL, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_HAY,
      doorSide: 'north', signColor: '#ff4081'
    });
    this.buildCharacterHouse(56, 20, y0, {
      ownerId: 'julia', title: '🎨 Ateliê da Julia', subtitle: 'Casa de Arte',
      villageName: 'Vila dos Amigos', wall: BLOCK_CONCRETE, corner: BLOCK_BRICK,
      accent: BLOCK_RED_WOOL, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_GLOWSTONE,
      doorSide: 'north', signColor: '#b388ff'
    });

    // =========================================================================
    // VILA 2: VILA DO FUTEBOL & ESPORTES (Nordeste: x = 28..68, z = -58..-18)
    // =========================================================================
    for (let x = 28; x <= 68; x++) {
      for (let z = -58; z <= -18; z++) {
        for (let y = y0 + 1; y < CHUNK_HEIGHT; y++) this.setBlockDirect(x, y, z, BLOCK_AIR);
        this.setBlockDirect(x, y0, z, BLOCK_GRASS);
        this.setBlockDirect(x, y0 - 1, z, BLOCK_DIRT);
      }
    }
    // Soccer Pitch (x: 34..58, z: -36..-22)
    for (let x = 34; x <= 58; x++) {
      for (let z = -36; z <= -22; z++) {
        const isLine = (x === 34 || x === 58 || z === -36 || z === -22 || x === 46);
        this.setBlockDirect(x, y0, z, isLine ? BLOCK_CONCRETE : BLOCK_GRASS);
      }
    }
    // Soccer Goals (left x=33, right x=59)
    for (const gx of [33, 59]) {
      for (let gy = 1; gy <= 3; gy++) {
        this.setBlockDirect(gx, y0 + gy, -31, BLOCK_CONCRETE);
        this.setBlockDirect(gx, y0 + gy, -27, BLOCK_CONCRETE);
      }
      for (let gz = -31; gz <= -27; gz++) this.setBlockDirect(gx, y0 + 3, gz, BLOCK_CONCRETE);
    }
    // Stadium Floodlights
    for (const [fx, fz] of [[33, -37], [59, -37], [33, -21], [59, -21]]) {
      for (let fy = 1; fy <= 5; fy++) this.setBlockDirect(fx, y0 + fy, fz, BLOCK_STARK_STEEL);
      this.setBlockDirect(fx, y0 + 6, fz, BLOCK_GLOWSTONE);
    }
    this.createFloatingSign('⚽ VILA DO FUTEBOL', 'Arena do Neymar Jr & Gabriel!', 46, y0 + 7, -29, '#ffd600');

    this.buildCharacterHouse(34, -52, y0, {
      ownerId: 'neymar', title: '⚽ Mansão do Neymar Jr', subtitle: 'Camisa 10 • O Pai Tá On!',
      villageName: 'Vila do Futebol', w: 9, l: 8, wall: BLOCK_GOLD_ORE, corner: BLOCK_EMERALD_BLOCK,
      accent: BLOCK_STARK_STEEL, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_GOLD_ORE,
      doorSide: 'south', signColor: '#ffd600'
    });
    this.buildCharacterHouse(50, -52, y0, {
      ownerId: 'gabriel', title: '🏀 Casa do Gabriel', subtitle: 'Esporte & Basquete #7',
      villageName: 'Vila do Futebol', wall: BLOCK_BRICK, corner: BLOCK_WOOD,
      accent: BLOCK_COBBLESTONE, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_LANTERN,
      doorSide: 'south', signColor: '#ff6d00'
    });

    // =========================================================================
    // VILA 3: VILA DOS HERÓIS MARVEL (Sudeste: x = 24..68, z = 42..70)
    // =========================================================================
    for (let x = 24; x <= 68; x++) {
      for (let z = 42; z <= 70; z++) {
        for (let y = y0 + 1; y < CHUNK_HEIGHT; y++) this.setBlockDirect(x, y, z, BLOCK_AIR);
        this.setBlockDirect(x, y0, z, BLOCK_GRASS);
        this.setBlockDirect(x, y0 - 1, z, BLOCK_STONE);
      }
    }
    for (let x = 24; x <= 66; x++) {
      for (let z = 58; z <= 61; z++) this.setBlockDirect(x, y0, z, BLOCK_ASPHALT);
    }
    this.createFloatingSign('⚡ VILA DOS HERÓIS MARVEL', 'Condomínio dos Vingadores!', 45, y0 + 7, 60, '#ff5252');

    this.buildCharacterHouse(28, 46, y0, {
      ownerId: 'ironman', title: '🦾 Casa do Homem de Ferro', subtitle: 'Oficina Stark Mark 85',
      villageName: 'Vila dos Heróis', wall: BLOCK_STARK_STEEL, corner: BLOCK_GOLD_ORE,
      accent: BLOCK_RED_WOOL, roof: BLOCK_STARK_STEEL, yardBlock: BLOCK_GLOWSTONE,
      doorSide: 'south', signColor: '#ff5252'
    });
    this.buildCharacterHouse(42, 46, y0, {
      ownerId: 'spiderman', title: '🕷️ Casa do Homem-Aranha', subtitle: 'Queens • Vizinhança',
      villageName: 'Vila dos Heróis', wall: BLOCK_BRICK, corner: BLOCK_STONE_BRICK,
      accent: BLOCK_RED_WOOL, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_LANTERN,
      doorSide: 'south', signColor: '#2979ff'
    });
    this.buildCharacterHouse(56, 46, y0, {
      ownerId: 'captain', title: '🛡️ Casa do Capitão América', subtitle: 'Primeiro Vingador',
      villageName: 'Vila dos Heróis', wall: BLOCK_STONE_BRICK, corner: BLOCK_WOOD,
      accent: BLOCK_CONCRETE, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_LANTERN,
      doorSide: 'south', signColor: '#40c4ff'
    });

    // =========================================================================
    // VILA 4: VILA DO DESERTO & OÁSIS (Noroeste: x = -60..-26, z = -60..-26)
    // =========================================================================
    for (let x = -60; x <= -26; x++) {
      for (let z = -60; z <= -26; z++) {
        for (let y = y0 + 1; y < CHUNK_HEIGHT; y++) this.setBlockDirect(x, y, z, BLOCK_AIR);
        this.setBlockDirect(x, y0, z, BLOCK_SAND);
        this.setBlockDirect(x, y0 - 1, z, BLOCK_SAND);
      }
    }
    // Realistic shimmering Desert Oasis Lake (x: -47..-37, z: -47..-37)
    for (let x = -47; x <= -37; x++) {
      for (let z = -47; z <= -37; z++) {
        const d = Math.hypot(x + 42, z + 42);
        if (d <= 4.5) {
          this.setBlockDirect(x, y0, z, BLOCK_WATER);
          this.setBlockDirect(x, y0 - 1, z, BLOCK_WATER);
          this.setBlockDirect(x, y0 - 2, z, BLOCK_SAND);
        } else if (d <= 6.2) {
          this.setBlockDirect(x, y0, z, BLOCK_GRASS);
        }
      }
    }
    // Oasis Palm Trees
    for (const [px, pz] of [[-48, -42], [-36, -42], [-42, -48], [-42, -36]]) {
      for (let ty = 1; ty <= 5; ty++) this.setBlockDirect(px, y0 + ty, pz, BLOCK_WOOD);
      for (let ox = -2; ox <= 2; ox++) this.setBlockDirect(px + ox, y0 + 6, pz, BLOCK_LEAVES);
      for (let oz = -2; oz <= 2; oz++) this.setBlockDirect(px, y0 + 6, pz + oz, BLOCK_LEAVES);
    }
    this.createFloatingSign('🏜️ VILA DO DESERTO & OÁSIS', 'Lago Cristalino & Casas de Areia!', -42, y0 + 7, -42, '#ffd54f');

    this.buildCharacterHouse(-58, -58, y0, {
      ownerId: 'torcedor', title: '🏆 Casa do Torcedor', subtitle: 'Fã #1 do Paulo!',
      villageName: 'Vila do Deserto', wall: BLOCK_SAND, corner: BLOCK_BRICK,
      accent: BLOCK_GOLD_ORE, roof: BLOCK_PLANKS, yardBlock: BLOCK_LANTERN,
      doorSide: 'south', signColor: '#ffd600'
    });
    this.buildCharacterHouse(-36, -58, y0, {
      ownerId: 'cidadao', title: '🏺 Casa do Oásis', subtitle: 'Vila do Deserto',
      villageName: 'Vila do Deserto', wall: BLOCK_SAND, corner: BLOCK_STONE_BRICK,
      accent: BLOCK_BRICK, roof: BLOCK_ROOF_TILE, yardBlock: BLOCK_HAY,
      doorSide: 'south', signColor: '#ffab40'
    });
  }

  // Get safe spawn point on solid ground (never inside a solid block!)
  getSpawnPoint() {
    const spawnX = -2;
    const spawnZ = 8;
    let spawnY = 20;
    for (let y = 18; y < CHUNK_HEIGHT - 2; y++) {
      const b1 = this.getBlock(spawnX, y, spawnZ);
      const b2 = this.getBlock(spawnX, y + 1, spawnZ);
      if (b1 === BLOCK_AIR && b2 === BLOCK_AIR) {
        spawnY = y;
        break;
      }
    }
    return new THREE.Vector3(spawnX + 0.5, spawnY, spawnZ + 0.5);
  }
}
