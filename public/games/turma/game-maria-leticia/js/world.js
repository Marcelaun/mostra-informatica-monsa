// Voxel World Manager with DDA Raycasting, Fast Procedural Generation, and InstancedMesh Rendering
class VoxelWorld {
  constructor(scene, soundManager, particleSystem) {
    this.scene = scene;
    this.soundManager = soundManager;
    this.particleSystem = particleSystem;

    // World bounds
    this.sizeX = 48;
    this.sizeZ = 48;
    this.sizeY = 32;
    this.seaLevel = 7;

    // Voxel map: "x,y,z" => blockId (0 = air)
    this.voxels = new Map();
    this.instancedMeshes = new Map(); // blockId => THREE.InstancedMesh
    this.primedTNTs = [];

    // Shared box geometry for standard blocks
    this.boxGeometry = new THREE.BoxGeometry(1, 1, 1);

    // Target block selection outline wireframe
    const wireGeo = new THREE.BoxGeometry(1.002, 1.002, 1.002);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
      depthTest: true,
    });
    this.highlightBox = new THREE.Mesh(wireGeo, wireMat);
    this.highlightBox.visible = false;
    this.scene.add(this.highlightBox);

    // Crack breaking stage mesh overlay
    this.breakOverlay = this.createBreakOverlay();
    this.scene.add(this.breakOverlay);
    this.breakProgress = 0; // 0 to 1
  }

  // Visual crack breaking texture overlay
  createBreakOverlay() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 1;

    // Crack lines
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(6, 7); ctx.lineTo(12, 10); ctx.lineTo(10, 16);
    ctx.moveTo(0, 8); ctx.lineTo(6, 7); ctx.lineTo(8, 14);
    ctx.moveTo(16, 4); ctx.lineTo(10, 8); ctx.lineTo(14, 16);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0,
      depthTest: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.004, 1.004, 1.004), mat);
    mesh.visible = false;
    return mesh;
  }

  setBreakProgress(progress, pos = null) {
    this.breakProgress = progress;
    if (progress <= 0 || !pos) {
      this.breakOverlay.visible = false;
    } else {
      this.breakOverlay.position.set(pos.x + 0.5, pos.y + 0.5, pos.z + 0.5);
      this.breakOverlay.visible = true;
      this.breakOverlay.material.opacity = Math.min(0.85, progress * 0.9);
    }
  }

  getKey(x, y, z) {
    return `${x},${y},${z}`;
  }

  getBlock(x, y, z) {
    if (y < 0 || y >= this.sizeY) return 0;
    return this.voxels.get(this.getKey(x, y, z)) || 0;
  }

  setBlockInternal(x, y, z, id) {
    const key = this.getKey(x, y, z);
    if (id === 0) {
      this.voxels.delete(key);
    } else {
      this.voxels.set(key, id);
    }
  }

  // Smooth layered noise for realistic terrain
  noise(x, z, seed = 42) {
    const s1 = Math.sin(x * 0.08 + seed) * Math.cos(z * 0.08 + seed);
    const s2 = Math.sin(x * 0.16 + seed * 1.5) * Math.cos(z * 0.16 - seed * 1.5) * 0.5;
    const s3 = Math.sin(x * 0.32 - seed) * Math.cos(z * 0.32 + seed) * 0.25;
    return (s1 + s2 + s3) / 1.75; // Normalized approx -1 to 1
  }

  // Generate world terrain based on preset
  generate(preset = 'hills') {
    this.voxels.clear();
    const halfX = Math.floor(this.sizeX / 2);
    const halfZ = Math.floor(this.sizeZ / 2);
    const seed = Math.random() * 1000;

    for (let x = -halfX; x < halfX; x++) {
      for (let z = -halfZ; z < halfZ; z++) {
        // Bedrock at base
        this.setBlockInternal(x, 0, z, 20); // Bedrock

        if (preset === 'flat') {
          // Flat Creative world
          for (let y = 1; y <= 3; y++) this.setBlockInternal(x, y, z, 3); // Stone
          for (let y = 4; y <= 5; y++) this.setBlockInternal(x, y, z, 2); // Dirt
          this.setBlockInternal(x, 6, z, 1); // Grass
          continue;
        }

        // Rolling Hills or Mountains or Floating
        let height;
        if (preset === 'mountains') {
          const n = (this.noise(x, z, seed) + 1) * 0.5;
          height = Math.floor(8 + Math.pow(n, 1.4) * 18);
        } else if (preset === 'floating') {
          const n = (this.noise(x, z, seed) + 1) * 0.5;
          height = Math.floor(10 + n * 12);
        } else {
          // Standard Hills
          const n = (this.noise(x, z, seed) + 1) * 0.5;
          height = Math.floor(8 + n * 10);
        }

        // Fill columns
        for (let y = 1; y <= height; y++) {
          if (y === height) {
            // Surface block
            if (y <= this.seaLevel + 1) {
              this.setBlockInternal(x, y, z, 8); // Sand beach
            } else {
              this.setBlockInternal(x, y, z, 1); // Grass
            }
          } else if (y >= height - 3) {
            this.setBlockInternal(x, y, z, 2); // Dirt
          } else {
            // Stone layer with ores
            const oreRand = Math.random();
            if (y < 6 && oreRand < 0.015) {
              this.setBlockInternal(x, y, z, 11); // Diamond Ore!
            } else if (y < 10 && oreRand < 0.025) {
              this.setBlockInternal(x, y, z, 12); // Gold Ore
            } else if (oreRand < 0.05) {
              this.setBlockInternal(x, y, z, 13); // Iron Ore
            } else if (oreRand < 0.08) {
              this.setBlockInternal(x, y, z, 14); // Coal Ore
            } else {
              this.setBlockInternal(x, y, z, 3); // Stone
            }
          }
        }

        // Water lakes/seas in depressions below sea level
        if (height < this.seaLevel) {
          for (let y = height + 1; y <= this.seaLevel; y++) {
            this.setBlockInternal(x, y, z, 19); // Water
          }
        }

        // Plant Oak Trees on hills
        if (preset !== 'flat' && height > this.seaLevel + 1) {
          // Tree chance
          if (Math.random() < 0.025 && Math.abs(x) < halfX - 3 && Math.abs(z) < halfZ - 3) {
            this.growTree(x, height + 1, z);
          }
        }
      }
    }

    this.rebuildAllMeshes();
  }

  // Grow an authentic Minecraft Oak Tree
  growTree(baseX, baseY, baseZ) {
    const trunkHeight = 4 + Math.floor(Math.random() * 2);

    // Trunk
    for (let dy = 0; dy < trunkHeight; dy++) {
      this.setBlockInternal(baseX, baseY + dy, baseZ, 5); // Wood log
    }

    // Leaves canopy
    const leafStart = baseY + trunkHeight - 2;
    const leafEnd = baseY + trunkHeight + 1;

    for (let ly = leafStart; ly <= leafEnd; ly++) {
      const radius = ly >= leafEnd ? 1 : 2;
      for (let lx = -radius; lx <= radius; lx++) {
        for (let lz = -radius; lz <= radius; lz++) {
          if (Math.abs(lx) === radius && Math.abs(lz) === radius && Math.random() > 0.4) continue;
          const curr = this.getBlock(baseX + lx, ly, baseZ + lz);
          if (curr === 0) {
            this.setBlockInternal(baseX + lx, ly, baseZ + lz, 7); // Leaves
          }
        }
      }
    }
  }

  // Check if a block face is exposed to air or transparent block
  isBlockExposed(x, y, z) {
    const neighbors = [
      [x + 1, y, z],
      [x - 1, y, z],
      [x, y + 1, z],
      [x, y - 1, z],
      [x, y, z + 1],
      [x, y, z - 1],
    ];

    for (const [nx, ny, nz] of neighbors) {
      const nId = this.getBlock(nx, ny, nz);
      if (nId === 0) return true; // Air neighbor
      const def = window.textureGenerator.getBlock(nId);
      if (def && (def.transparent || def.fluid)) return true;
    }
    return false;
  }

  // Rebuild Three.js InstancedMeshes
  rebuildAllMeshes() {
    // Remove old instanced meshes
    this.instancedMeshes.forEach((mesh) => {
      this.scene.remove(mesh);
      if (mesh.dispose) mesh.dispose();
    });
    this.instancedMeshes.clear();

    // Group exposed blocks by block ID
    const blocksByType = new Map();

    for (const [key, blockId] of this.voxels.entries()) {
      const [x, y, z] = key.split(',').map(Number);
      if (this.isBlockExposed(x, y, z)) {
        if (!blocksByType.has(blockId)) {
          blocksByType.set(blockId, []);
        }
        blocksByType.get(blockId).push({ x, y, z });
      }
    }

    const dummy = new THREE.Object3D();

    blocksByType.forEach((positions, blockId) => {
      const def = window.textureGenerator.getBlock(blockId);
      if (!def) return;

      const count = positions.length;
      const mesh = new THREE.InstancedMesh(this.boxGeometry, def.material, count);
      mesh.castShadow = !def.transparent;
      mesh.receiveShadow = !def.transparent;

      for (let i = 0; i < count; i++) {
        const p = positions[i];
        dummy.position.set(p.x + 0.5, p.y + 0.5, p.z + 0.5);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
      this.scene.add(mesh);
      this.instancedMeshes.set(blockId, mesh);
    });
  }

  // Set block with sound, particles, and mesh update
  placeBlock(x, y, z, blockId) {
    if (this.getBlock(x, y, z) !== 0) return false;

    this.setBlockInternal(x, y, z, blockId);
    const def = window.textureGenerator.getBlock(blockId);
    this.soundManager.playPlaceBlock(def ? def.sound : 'dirt');

    this.rebuildAllMeshes();
    this.saveWorld();
    return true;
  }

  // Remove block with sound, particles, and mesh update
  breakBlock(x, y, z) {
    const oldId = this.getBlock(x, y, z);
    if (oldId === 0) return false;

    const def = window.textureGenerator.getBlock(oldId);
    if (def && def.indestructible) return false; // Bedrock is indestructible

    this.setBlockInternal(x, y, z, 0);
    this.soundManager.playBreakBlock(def ? def.sound : 'dirt');
    this.particleSystem.spawnBreakParticles(new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5), oldId);

    // If TNT was broken or hit, it drops or ignites
    this.rebuildAllMeshes();
    this.saveWorld();
    return true;
  }

  // Prime TNT for explosion
  primeTNT(x, y, z) {
    this.setBlockInternal(x, y, z, 0);
    this.rebuildAllMeshes();

    const def = window.textureGenerator.getBlock(15);
    const tntMesh = new THREE.Mesh(this.boxGeometry, def.material);
    tntMesh.position.set(x + 0.5, y + 0.5, z + 0.5);
    this.scene.add(tntMesh);

    this.soundManager.playFuse();

    this.primedTNTs.push({
      mesh: tntMesh,
      pos: new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5),
      timer: 2.4, // Seconds to boom
      flashTimer: 0,
      origMat: def.material,
      flashMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    });
  }

  // Explode primed TNT
  explode(pos, radius = 3.5) {
    this.soundManager.playExplosion();
    this.particleSystem.spawnExplosion(pos);

    const r = Math.ceil(radius);
    const minX = Math.floor(pos.x - r);
    const maxX = Math.ceil(pos.x + r);
    const minY = Math.max(1, Math.floor(pos.y - r)); // Protect bedrock at Y=0
    const maxY = Math.min(this.sizeY - 1, Math.ceil(pos.y + r));
    const minZ = Math.floor(pos.z - r);
    const maxZ = Math.ceil(pos.z + r);

    for (let x = minX; x <= maxX; x++) {
      for (let y = minY; y <= maxY; y++) {
        for (let z = minZ; z <= maxZ; z++) {
          const distSq = (x + 0.5 - pos.x) ** 2 + (y + 0.5 - pos.y) ** 2 + (z + 0.5 - pos.z) ** 2;
          if (distSq <= radius * radius) {
            const bId = this.getBlock(x, y, z);
            if (bId !== 0 && bId !== 20) {
              if (bId === 15) {
                // Chain reaction TNT!
                this.primeTNT(x, y, z);
              } else {
                this.setBlockInternal(x, y, z, 0);
                if (Math.random() < 0.25) {
                  this.particleSystem.spawnBreakParticles(new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5), bId);
                }
              }
            }
          }
        }
      }
    }

    this.rebuildAllMeshes();
    this.saveWorld();
  }

  // Update primed TNT animation
  update(delta) {
    for (let i = this.primedTNTs.length - 1; i >= 0; i--) {
      const tnt = this.primedTNTs[i];
      tnt.timer -= delta;
      tnt.flashTimer += delta * 8;

      // Flashing white
      const isWhite = Math.sin(tnt.flashTimer) > 0;
      tnt.mesh.material = isWhite ? tnt.flashMat : tnt.origMat;

      // Slight scale pulse
      const pulse = 1 + Math.sin(tnt.flashTimer) * 0.08;
      tnt.mesh.scale.set(pulse, pulse, pulse);

      if (tnt.timer <= 0) {
        this.scene.remove(tnt.mesh);
        this.explode(tnt.pos);
        this.primedTNTs.splice(i, 1);
      }
    }
  }

  // DDA Voxel Traversal Algorithm (Fast, Exact, Smooth)
  raycast(origin, direction, maxDistance = 6.0) {
    let px = origin.x;
    let py = origin.y;
    let pz = origin.z;

    let dx = direction.x;
    let dy = direction.y;
    let dz = direction.z;

    let x = Math.floor(px);
    let y = Math.floor(py);
    let z = Math.floor(pz);

    const stepX = dx > 0 ? 1 : dx < 0 ? -1 : 0;
    const stepY = dy > 0 ? 1 : dy < 0 ? -1 : 0;
    const stepZ = dz > 0 ? 1 : dz < 0 ? -1 : 0;

    const tDeltaX = stepX !== 0 ? Math.abs(1 / dx) : Infinity;
    const tDeltaY = stepY !== 0 ? Math.abs(1 / dy) : Infinity;
    const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dz) : Infinity;

    let tMaxX = stepX > 0 ? (Math.floor(px) + 1 - px) / dx : (px - Math.floor(px)) / -dx;
    let tMaxY = stepY > 0 ? (Math.floor(py) + 1 - py) / dy : (py - Math.floor(py)) / -dy;
    let tMaxZ = stepZ > 0 ? (Math.floor(pz) + 1 - pz) / dz : (pz - Math.floor(pz)) / -dz;

    if (isNaN(tMaxX)) tMaxX = Infinity;
    if (isNaN(tMaxY)) tMaxY = Infinity;
    if (isNaN(tMaxZ)) tMaxZ = Infinity;

    let normalX = 0, normalY = 0, normalZ = 0;
    let dist = 0;

    while (dist < maxDistance) {
      const blockId = this.getBlock(x, y, z);
      if (blockId !== 0 && blockId !== 19) { // 19 is water (pass-through for breaking/placing)
        return {
          hit: true,
          point: new THREE.Vector3(x, y, z),
          normal: new THREE.Vector3(normalX, normalY, normalZ),
          blockId,
          distance: dist,
        };
      }

      if (tMaxX < tMaxY) {
        if (tMaxX < tMaxZ) {
          x += stepX;
          dist = tMaxX;
          tMaxX += tDeltaX;
          normalX = -stepX; normalY = 0; normalZ = 0;
        } else {
          z += stepZ;
          dist = tMaxZ;
          tMaxZ += tDeltaZ;
          normalX = 0; normalY = 0; normalZ = -stepZ;
        }
      } else {
        if (tMaxY < tMaxZ) {
          y += stepY;
          dist = tMaxY;
          tMaxY += tDeltaY;
          normalX = 0; normalY = -stepY; normalZ = 0;
        } else {
          z += stepZ;
          dist = tMaxZ;
          tMaxZ += tDeltaZ;
          normalX = 0; normalY = 0; normalZ = -stepZ;
        }
      }
    }

    return { hit: false };
  }

  // Update selection highlight box
  updateHighlight(rayResult) {
    if (rayResult && rayResult.hit) {
      this.highlightBox.position.set(
        rayResult.point.x + 0.5,
        rayResult.point.y + 0.5,
        rayResult.point.z + 0.5
      );
      this.highlightBox.visible = true;
    } else {
      this.highlightBox.visible = false;
    }
  }

  // Save modified world into LocalStorage
  saveWorld() {
    try {
      const data = [];
      for (const [key, id] of this.voxels.entries()) {
        data.push(`${key}:${id}`);
      }
      localStorage.setItem('minecraft_threejs_world', JSON.stringify(data));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  }

  // Load saved world if available
  loadSavedWorld() {
    try {
      const raw = localStorage.getItem('minecraft_threejs_world');
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (!Array.isArray(data) || data.length === 0) return false;

      this.voxels.clear();
      for (const entry of data) {
        const [k, idStr] = entry.split(':');
        this.voxels.set(k, Number(idStr));
      }
      this.rebuildAllMeshes();
      return true;
    } catch (e) {
      console.warn('Failed to load saved world:', e);
      return false;
    }
  }

  clearSavedWorld() {
    localStorage.removeItem('minecraft_threejs_world');
    this.generate('hills');
  }
}

window.VoxelWorld = VoxelWorld;
