import * as THREE from 'three';
import { BLOCK_TYPES } from './textures.js';
import { PerlinNoise } from './noise.js';

export class World {
  constructor(scene, materials, options = {}) {
    this.scene = scene;
    this.materials = materials;
    this.worldSize = options.worldSize || 80; // Terreno expandido estilo Minecraft amplo
    this.noise = new PerlinNoise(options.seed || Math.floor(Math.random() * 100000));
    
    // Armazena blocos por coordenada "x,y,z" => blockType
    this.blocks = new Map();
    this.instancedMeshes = new Map();
    this.geometry = new THREE.BoxGeometry(1, 1, 1);

    this.spawnPoint = new THREE.Vector3(0, 20, 0);
  }

  getKey(x, y, z) {
    return `${x},${y},${z}`;
  }

  getBlock(x, y, z) {
    return this.blocks.get(this.getKey(x, y, z)) || BLOCK_TYPES.AIR;
  }

  setBlockRaw(x, y, z, type) {
    const key = this.getKey(x, y, z);
    if (type === BLOCK_TYPES.AIR) {
      this.blocks.delete(key);
    } else {
      this.blocks.set(key, type);
    }
  }

  isSolid(x, y, z) {
    const b = this.getBlock(x, y, z);
    return b !== BLOCK_TYPES.AIR;
  }

  isTransparent(x, y, z) {
    const b = this.getBlock(x, y, z);
    return b === BLOCK_TYPES.AIR || b === BLOCK_TYPES.GLASS || b === BLOCK_TYPES.LEAVES;
  }

  isExposed(x, y, z) {
    return (
      this.isTransparent(x + 1, y, z) ||
      this.isTransparent(x - 1, y, z) ||
      this.isTransparent(x, y + 1, z) ||
      this.isTransparent(x, y - 1, z) ||
      this.isTransparent(x, y, z + 1) ||
      this.isTransparent(x, y, z - 1)
    );
  }

  generate() {
    this.blocks.clear();
    const half = Math.floor(this.worldSize / 2);
    const minHeight = 1;

    for (let x = -half; x <= half; x++) {
      for (let z = -half; z <= half; z++) {
        // Relevo amplo com montanhas e planícies
        const n = this.noise.fbm2D(x * 0.022, z * 0.022, 4, 0.52);
        const mountainFactor = this.noise.noise2D(x * 0.01, z * 0.01);
        const surfaceY = Math.floor(n * 14 + (mountainFactor > 0.3 ? 8 : 4));

        for (let y = minHeight; y <= surfaceY; y++) {
          if (y === surfaceY) {
            if (surfaceY <= 4) {
              this.setBlockRaw(x, y, z, BLOCK_TYPES.SAND);
            } else if (surfaceY > 16) {
              // Pico da montanha
              this.setBlockRaw(x, y, z, BLOCK_TYPES.STONE);
            } else {
              this.setBlockRaw(x, y, z, BLOCK_TYPES.GRASS);
            }
          } else if (y >= surfaceY - 3) {
            this.setBlockRaw(x, y, z, BLOCK_TYPES.DIRT);
          } else {
            const oreNoise = this.noise.noise3D(x * 0.18, y * 0.18, z * 0.18);
            if (oreNoise > 0.52 && y < 5) {
              this.setBlockRaw(x, y, z, BLOCK_TYPES.COAL_ORE);
            } else if (oreNoise < -0.55 && y < 3) {
              this.setBlockRaw(x, y, z, BLOCK_TYPES.OBSIDIAN);
            } else {
              this.setBlockRaw(x, y, z, BLOCK_TYPES.STONE);
            }
          }
        }

        // Bedrock no fundo
        this.setBlockRaw(x, 0, z, BLOCK_TYPES.OBSIDIAN);

        // Árvores espalhadas
        if (surfaceY > 4 && surfaceY <= 15 && x > -half + 4 && x < half - 4 && z > -half + 4 && z < half - 4) {
          const treeNoise = Math.sin(x * 83 + z * 149);
          if (treeNoise > 0.94 && this.getBlock(x, surfaceY, z) === BLOCK_TYPES.GRASS) {
            this.generateTree(x, surfaceY + 1, z);
          }
        }
      }
    }

    // Estruturas Temáticas Shinobi do Naruto Jedi X (Portais Torii e Dojos)
    this.generateKonohaStructures();

    const spawnY = this.getHighestBlockY(0, 0) + 2;
    this.spawnPoint.set(0, Math.max(spawnY, 10), 0);

    this.rebuildMeshes();
  }

  // Gera estruturas ninja no mundo (Portal Torii de Konoha no centro e Tatami)
  generateKonohaStructures() {
    // Portal Torii de Konoha próximo à origem
    const px = 4;
    const pz = 4;
    const py = this.getHighestBlockY(px, pz) + 1;

    // Pilares
    for (let y = 0; y < 6; y++) {
      this.setBlockRaw(px, py + y, pz, BLOCK_TYPES.KONOHA_TORII);
      this.setBlockRaw(px + 4, py + y, pz, BLOCK_TYPES.KONOHA_TORII);
    }
    // Vigas horizontais
    for (let x = px - 1; x <= px + 5; x++) {
      this.setBlockRaw(x, py + 5, pz, BLOCK_TYPES.KONOHA_TORII);
      this.setBlockRaw(x, py + 4, pz, BLOCK_TYPES.KONOHA_TORII);
    }

    // Pequena área de Tatami de Treinamento
    for (let tx = px + 1; tx <= px + 3; tx++) {
      for (let tz = pz + 1; tz <= pz + 3; tz++) {
        const ground = this.getHighestBlockY(tx, tz);
        this.setBlockRaw(tx, ground, tz, BLOCK_TYPES.TATAMI_DOJO);
      }
    }

    // Cristal de Chakra no topo central
    this.setBlockRaw(px + 2, py + 6, pz, BLOCK_TYPES.CHAKRA_CRYSTAL);
  }

  generateTree(trunkX, trunkY, trunkZ) {
    const trunkHeight = 4 + Math.floor(Math.random() * 2);

    for (let dy = 0; dy < trunkHeight; dy++) {
      this.setBlockRaw(trunkX, trunkY + dy, trunkZ, BLOCK_TYPES.WOOD);
    }

    const leavesStartY = trunkY + trunkHeight - 2;
    const leavesEndY = trunkY + trunkHeight + 1;

    for (let y = leavesStartY; y <= leavesEndY; y++) {
      const radius = y >= leavesEndY ? 1 : 2;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx === 0 && dz === 0 && y < trunkY + trunkHeight) continue;
          if (Math.abs(dx) === radius && Math.abs(dz) === radius && Math.random() > 0.6) continue;
          
          const lx = trunkX + dx;
          const lz = trunkZ + dz;
          if (this.getBlock(lx, y, lz) === BLOCK_TYPES.AIR) {
            this.setBlockRaw(lx, y, lz, BLOCK_TYPES.LEAVES);
          }
        }
      }
    }
  }

  getHighestBlockY(x, z) {
    for (let y = 35; y >= 0; y--) {
      if (this.isSolid(x, y, z)) {
        return y;
      }
    }
    return 1;
  }

  removeBlock(x, y, z) {
    const current = this.getBlock(x, y, z);
    if (current === BLOCK_TYPES.AIR) return null;

    this.setBlockRaw(x, y, z, BLOCK_TYPES.AIR);
    this.rebuildMeshes();
    return current;
  }

  placeBlock(x, y, z, type) {
    if (type === BLOCK_TYPES.AIR) return false;
    this.setBlockRaw(x, y, z, type);
    this.rebuildMeshes();
    return true;
  }

  // Destrói uma esfera de blocos (Cratera de Rasengan / Katon do Naruto Jedi X)
  destroyArea(centerX, centerY, centerZ, radius = 3) {
    const destroyed = [];
    const minX = Math.floor(centerX - radius);
    const maxX = Math.ceil(centerX + radius);
    const minY = Math.max(1, Math.floor(centerY - radius));
    const maxY = Math.ceil(centerY + radius);
    const minZ = Math.floor(centerZ - radius);
    const maxZ = Math.ceil(centerZ + radius);

    const rSq = radius * radius;

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const dx = x - centerX;
          const dy = y - centerY;
          const dz = z - centerZ;
          if (dx * dx + dy * dy + dz * dz <= rSq) {
            const b = this.getBlock(x, y, z);
            if (b !== BLOCK_TYPES.AIR && b !== BLOCK_TYPES.OBSIDIAN) {
              destroyed.push({ x, y, z, type: b });
              this.setBlockRaw(x, y, z, BLOCK_TYPES.AIR);
            }
          }
        }
      }
    }

    if (destroyed.length > 0) {
      this.rebuildMeshes();
    }
    return destroyed;
  }

  rebuildMeshes() {
    for (const mesh of this.instancedMeshes.values()) {
      this.scene.remove(mesh);
      if (mesh.dispose) mesh.dispose();
    }
    this.instancedMeshes.clear();

    const visibleBlocksByType = new Map();

    for (const [key, type] of this.blocks.entries()) {
      const [sx, sy, sz] = key.split(',').map(Number);
      if (this.isExposed(sx, sy, sz)) {
        if (!visibleBlocksByType.has(type)) {
          visibleBlocksByType.set(type, []);
        }
        visibleBlocksByType.get(type).push({ x: sx, y: sy, z: sz });
      }
    }

    const dummy = new THREE.Object3D();

    for (const [type, blockList] of visibleBlocksByType.entries()) {
      const material = this.materials[type] || this.materials[BLOCK_TYPES.STONE];
      const count = blockList.length;
      if (count === 0) continue;

      const instancedMesh = new THREE.InstancedMesh(this.geometry, material, count);
      instancedMesh.castShadow = true;
      instancedMesh.receiveShadow = true;

      for (let i = 0; i < count; i++) {
        const b = blockList[i];
        dummy.position.set(b.x + 0.5, b.y + 0.5, b.z + 0.5);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
      }

      instancedMesh.instanceMatrix.needsUpdate = true;
      instancedMesh.userData = { blockType: type, blockList };

      this.scene.add(instancedMesh);
      this.instancedMeshes.set(type, instancedMesh);
    }
  }

  getRaycastTargets() {
    return Array.from(this.instancedMeshes.values());
  }
}
