// Voxel World Engine with Optimized Face-Culling Chunks
import * as THREE from '../libs/three.module.js';
import { PerlinNoise } from './noise.js';
import { sound } from './audio.js';

export const CHUNK_SIZE_XZ = 16;
export const CHUNK_HEIGHT = 48;
export const WORLD_CHUNKS_X = 5; // 80 blocks wide
export const WORLD_CHUNKS_Z = 5; // 80 blocks deep
export const WATER_LEVEL = 14;

// Face definitions: [nx, ny, nz], [4 vertices: (x,y,z)]
const FACES = [
    { // Right (+X)
        dir: [1, 0, 0], matIdx: 0,
        corners: [
            [1, 1, 1], [1, 0, 1], [1, 0, 0], [1, 1, 0]
        ]
    },
    { // Left (-X)
        dir: [-1, 0, 0], matIdx: 1,
        corners: [
            [0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]
        ]
    },
    { // Top (+Y)
        dir: [0, 1, 0], matIdx: 2,
        corners: [
            [0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]
        ]
    },
    { // Bottom (-Y)
        dir: [0, -1, 0], matIdx: 3,
        corners: [
            [0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 0, 1]
        ]
    },
    { // Front (+Z)
        dir: [0, 0, 1], matIdx: 4,
        corners: [
            [0, 1, 1], [0, 0, 1], [1, 0, 1], [1, 1, 1]
        ]
    },
    { // Back (-Z)
        dir: [0, 0, -1], matIdx: 5,
        corners: [
            [1, 1, 0], [1, 0, 0], [0, 0, 0], [0, 1, 0]
        ]
    }
];

export class VoxelWorld {
    constructor(scene, blockRegistry, seed = 2026) {
        this.scene = scene;
        this.blocks = blockRegistry;
        this.noise = new PerlinNoise(seed);
        this.caveNoise = new PerlinNoise(seed + 999);

        // Chunks map: key "cx,cz" => Chunk object
        this.chunks = new Map();

        // Particles group
        this.particleGroup = new THREE.Group();
        this.scene.add(this.particleGroup);
        this.particles = [];

        // Targeted block highlight wireframe
        const outlineGeo = new THREE.BoxGeometry(1.005, 1.005, 1.005);
        const outlineMat = new THREE.MeshBasicMaterial({
            color: 0x000000,
            wireframe: true,
            transparent: true,
            opacity: 0.65
        });
        this.highlightMesh = new THREE.Mesh(outlineGeo, outlineMat);
        this.highlightMesh.visible = false;
        this.scene.add(this.highlightMesh);

        // Save modifications to allow persistence
        this.modifiedBlocks = new Map();
        this._loadSavedData();
    }

    _loadSavedData() {
        try {
            const saved = localStorage.getItem('minecraft_three_saved_blocks');
            if (saved) {
                const parsed = JSON.parse(saved);
                for (let k in parsed) {
                    this.modifiedBlocks.set(k, parsed[k]);
                }
            }
        } catch (e) {
            console.warn("Could not load saved blocks", e);
        }
    }

    saveWorld() {
        try {
            const obj = {};
            this.modifiedBlocks.forEach((val, key) => {
                obj[key] = val;
            });
            localStorage.setItem('minecraft_three_saved_blocks', JSON.stringify(obj));
            return true;
        } catch (e) {
            console.warn("Could not save world", e);
            return false;
        }
    }

    resetSavedWorld() {
        try {
            localStorage.removeItem('minecraft_three_saved_blocks');
            this.modifiedBlocks.clear();
            this.generateWorld();
            return true;
        } catch (e) {
            return false;
        }
    }

    getChunkKey(cx, cz) {
        return `${cx},${cz}`;
    }

    getBlock(x, y, z) {
        if (y < 0 || y >= CHUNK_HEIGHT) return 0;
        const key = `${x},${y},${z}`;
        if (this.modifiedBlocks.has(key)) {
            return this.modifiedBlocks.get(key);
        }

        const cx = Math.floor(x / CHUNK_SIZE_XZ);
        const cz = Math.floor(z / CHUNK_SIZE_XZ);
        const chunk = this.chunks.get(this.getChunkKey(cx, cz));
        if (!chunk) return 0;

        const lx = (x % CHUNK_SIZE_XZ + CHUNK_SIZE_XZ) % CHUNK_SIZE_XZ;
        const lz = (z % CHUNK_SIZE_XZ + CHUNK_SIZE_XZ) % CHUNK_SIZE_XZ;
        return chunk.voxels[chunk.getIndex(lx, y, lz)];
    }

    setBlock(x, y, z, blockId, playAudio = true) {
        if (y < 0 || y >= CHUNK_HEIGHT) return false;
        const oldId = this.getBlock(x, y, z);
        if (oldId === blockId) return false;

        const key = `${x},${y},${z}`;
        this.modifiedBlocks.set(key, blockId);

        const cx = Math.floor(x / CHUNK_SIZE_XZ);
        const cz = Math.floor(z / CHUNK_SIZE_XZ);
        const lx = (x % CHUNK_SIZE_XZ + CHUNK_SIZE_XZ) % CHUNK_SIZE_XZ;
        const lz = (z % CHUNK_SIZE_XZ + CHUNK_SIZE_XZ) % CHUNK_SIZE_XZ;

        const chunk = this.chunks.get(this.getChunkKey(cx, cz));
        if (chunk) {
            chunk.voxels[chunk.getIndex(lx, y, lz)] = blockId;
            chunk.isDirty = true;

            // Check neighbor chunks if on border
            if (lx === 0) this._markChunkDirty(cx - 1, cz);
            if (lx === CHUNK_SIZE_XZ - 1) this._markChunkDirty(cx + 1, cz);
            if (lz === 0) this._markChunkDirty(cx, cz - 1);
            if (lz === CHUNK_SIZE_XZ - 1) this._markChunkDirty(cx, cz + 1);
        }

        if (playAudio) {
            if (blockId === 0) {
                // Break sound & particles
                const oldDef = this.blocks[oldId];
                if (oldDef) {
                    sound.playBreak(oldDef.sound);
                    this.spawnBreakParticles(x + 0.5, y + 0.5, z + 0.5, oldId);
                }
            } else {
                const newDef = this.blocks[blockId];
                if (newDef) {
                    sound.playPlace(newDef.sound);
                }
            }
        }

        this.updateDirtyChunks();
        this.saveWorld();
        return true;
    }

    _markChunkDirty(cx, cz) {
        const c = this.chunks.get(this.getChunkKey(cx, cz));
        if (c) c.isDirty = true;
    }

    generateWorld() {
        // Clear previous meshes
        this.chunks.forEach(chunk => {
            if (chunk.mesh) this.scene.remove(chunk.mesh);
            if (chunk.waterMesh) this.scene.remove(chunk.waterMesh);
        });
        this.chunks.clear();

        const halfX = Math.floor(WORLD_CHUNKS_X / 2);
        const halfZ = Math.floor(WORLD_CHUNKS_Z / 2);

        // Initialize chunks data
        for (let cx = -halfX; cx <= halfX; cx++) {
            for (let cz = -halfZ; cz <= halfZ; cz++) {
                const chunk = new Chunk(cx, cz, this);
                chunk.generateTerrain();
                this.chunks.set(this.getChunkKey(cx, cz), chunk);
            }
        }

        // Apply saved modifications
        this.modifiedBlocks.forEach((blockId, key) => {
            const [x, y, z] = key.split(',').map(Number);
            const cx = Math.floor(x / CHUNK_SIZE_XZ);
            const cz = Math.floor(z / CHUNK_SIZE_XZ);
            const lx = (x % CHUNK_SIZE_XZ + CHUNK_SIZE_XZ) % CHUNK_SIZE_XZ;
            const lz = (z % CHUNK_SIZE_XZ + CHUNK_SIZE_XZ) % CHUNK_SIZE_XZ;
            const chunk = this.chunks.get(this.getChunkKey(cx, cz));
            if (chunk) {
                chunk.voxels[chunk.getIndex(lx, y, lz)] = blockId;
            }
        });

        // Build meshes for all chunks
        this.chunks.forEach(chunk => {
            chunk.buildMesh();
        });
    }

    updateDirtyChunks() {
        this.chunks.forEach(chunk => {
            if (chunk.isDirty) {
                chunk.buildMesh();
                chunk.isDirty = false;
            }
        });
    }

    // Raycast block from camera
    raycast(origin, direction, maxDistance = 6.0) {
        // Fast voxel traversal algorithm
        let x = Math.floor(origin.x);
        let y = Math.floor(origin.y);
        let z = Math.floor(origin.z);

        const dx = direction.x;
        const dy = direction.y;
        const dz = direction.z;

        const stepX = dx > 0 ? 1 : (dx < 0 ? -1 : 0);
        const stepY = dy > 0 ? 1 : (dy < 0 ? -1 : 0);
        const stepZ = dz > 0 ? 1 : (dz < 0 ? -1 : 0);

        const tDeltaX = stepX !== 0 ? Math.abs(1 / dx) : Infinity;
        const tDeltaY = stepY !== 0 ? Math.abs(1 / dy) : Infinity;
        const tDeltaZ = stepZ !== 0 ? Math.abs(1 / dz) : Infinity;

        let tMaxX = stepX > 0 ? (x + 1 - origin.x) / dx : (origin.x - x) / -dx;
        let tMaxY = stepY > 0 ? (y + 1 - origin.y) / dy : (origin.y - y) / -dy;
        let tMaxZ = stepZ > 0 ? (z + 1 - origin.z) / dz : (origin.z - z) / -dz;

        if (isNaN(tMaxX)) tMaxX = Infinity;
        if (isNaN(tMaxY)) tMaxY = Infinity;
        if (isNaN(tMaxZ)) tMaxZ = Infinity;

        let normal = [0, 0, 0];
        let distance = 0;

        while (distance <= maxDistance) {
            const blockId = this.getBlock(x, y, z);
            if (blockId > 0 && blockId !== 19) { // 19 is water, not selectable
                return {
                    hit: true,
                    blockId,
                    blockPos: [x, y, z],
                    placePos: [x + normal[0], y + normal[1], z + normal[2]],
                    normal,
                    distance
                };
            }

            if (tMaxX < tMaxY) {
                if (tMaxX < tMaxZ) {
                    x += stepX;
                    distance = tMaxX;
                    tMaxX += tDeltaX;
                    normal = [-stepX, 0, 0];
                } else {
                    z += stepZ;
                    distance = tMaxZ;
                    tMaxZ += tDeltaZ;
                    normal = [0, 0, -stepZ];
                }
            } else {
                if (tMaxY < tMaxZ) {
                    y += stepY;
                    distance = tMaxY;
                    tMaxY += tDeltaY;
                    normal = [0, -stepY, 0];
                } else {
                    z += stepZ;
                    distance = tMaxZ;
                    tMaxZ += tDeltaZ;
                    normal = [0, 0, -stepZ];
                }
            }
        }

        return { hit: false };
    }

    updateHighlight(hitResult) {
        if (hitResult && hitResult.hit) {
            const [x, y, z] = hitResult.blockPos;
            this.highlightMesh.position.set(x + 0.5, y + 0.5, z + 0.5);
            this.highlightMesh.visible = true;
        } else {
            this.highlightMesh.visible = false;
        }
    }

    spawnBreakParticles(x, y, z, blockId) {
        const block = this.blocks[blockId];
        if (!block || !block.materials) return;

        const count = 10;
        const particleGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
        const mat = block.materials[0]; // Side material

        for (let i = 0; i < count; i++) {
            const p = new THREE.Mesh(particleGeo, mat);
            p.position.set(
                x + (Math.random() - 0.5) * 0.6,
                y + (Math.random() - 0.5) * 0.6,
                z + (Math.random() - 0.5) * 0.6
            );
            p.userData = {
                vel: new THREE.Vector3(
                    (Math.random() - 0.5) * 4,
                    Math.random() * 4 + 1.5,
                    (Math.random() - 0.5) * 4
                ),
                life: 0.8 + Math.random() * 0.4
            };
            this.particleGroup.add(p);
            this.particles.push(p);
        }
    }

    updateParticles(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.userData.life -= dt;
            if (p.userData.life <= 0) {
                this.particleGroup.remove(p);
                this.particles.splice(i, 1);
            } else {
                p.userData.vel.y -= 15 * dt; // gravity
                p.position.addScaledVector(p.userData.vel, dt);
                p.rotation.x += 6 * dt;
                p.rotation.y += 6 * dt;
                const scale = Math.max(0.01, p.userData.life);
                p.scale.set(scale, scale, scale);
            }
        }
    }
}

// Chunk representation
class Chunk {
    constructor(cx, cz, world) {
        this.cx = cx;
        this.cz = cz;
        this.world = world;
        this.voxels = new Uint8Array(CHUNK_SIZE_XZ * CHUNK_HEIGHT * CHUNK_SIZE_XZ);
        this.mesh = null;
        this.waterMesh = null;
        this.isDirty = false;
    }

    getIndex(x, y, z) {
        return x + CHUNK_SIZE_XZ * (z + CHUNK_SIZE_XZ * y);
    }

    generateTerrain() {
        const ox = this.cx * CHUNK_SIZE_XZ;
        const oz = this.cz * CHUNK_SIZE_XZ;

        for (let x = 0; x < CHUNK_SIZE_XZ; x++) {
            for (let z = 0; z < CHUNK_SIZE_XZ; z++) {
                const wx = ox + x;
                const wz = oz + z;

                // Height calculation using fractal noise
                const baseElevation = 18;
                const scale = 0.025;
                const heightNoise = this.world.noise.fbm2D(wx * scale, wz * scale, 4, 0.5, 2.0);
                const surfaceHeight = Math.floor(baseElevation + heightNoise * 10);

                // Populate column
                for (let y = 0; y < CHUNK_HEIGHT; y++) {
                    let id = 0;

                    if (y === 0) {
                        id = 18; // Bedrock
                    } else if (y < surfaceHeight - 3) {
                        // Underground stone and ores
                        id = 3; // Stone

                        // Ore generation
                        const oreRnd = Math.random();
                        if (y < 8 && oreRnd < 0.015) {
                            id = 11; // Diamond ore
                        } else if (y < 14 && oreRnd < 0.02) {
                            id = 12; // Gold ore
                        } else if (y < 24 && oreRnd < 0.035) {
                            id = 13; // Iron ore
                        } else if (y < 30 && oreRnd < 0.045) {
                            id = 14; // Coal ore
                        }

                        // 3D Cave carving
                        const caveVal = this.world.caveNoise.noise3D(wx * 0.06, y * 0.09, wz * 0.06);
                        if (caveVal > 0.48 && y > 2) {
                            id = 0; // Cave air!
                        }
                    } else if (y < surfaceHeight) {
                        // Dirt layer or Sand
                        id = surfaceHeight <= WATER_LEVEL + 1 ? 8 : 2; // Sand or Dirt
                    } else if (y === surfaceHeight) {
                        // Surface top layer
                        if (surfaceHeight <= WATER_LEVEL + 1) {
                            id = 8; // Sand beach
                        } else {
                            id = 1; // Grass
                        }
                    } else if (y <= WATER_LEVEL) {
                        // Fill depressions with water
                        id = 19; // Water
                    }

                    this.voxels[this.getIndex(x, y, z)] = id;
                }

                // Place Trees on grass
                if (surfaceHeight > WATER_LEVEL + 1 && x >= 2 && x < CHUNK_SIZE_XZ - 2 && z >= 2 && z < CHUNK_SIZE_XZ - 2) {
                    const treeNoise = Math.sin(wx * 37.1 + wz * 83.7);
                    if (treeNoise > 0.88) {
                        this._generateTree(x, surfaceHeight + 1, z);
                    }
                }
            }
        }
    }

    _generateTree(tx, ty, tz) {
        const trunkHeight = 4 + Math.floor(Math.random() * 2);
        // Trunk
        for (let h = 0; h < trunkHeight; h++) {
            if (ty + h < CHUNK_HEIGHT) {
                this.voxels[this.getIndex(tx, ty + h, tz)] = 5; // Oak log
            }
        }

        // Leaves canopy (3x3x2)
        const leafBase = ty + trunkHeight - 2;
        for (let ly = leafBase; ly <= ty + trunkHeight + 1; ly++) {
            if (ly >= CHUNK_HEIGHT) continue;
            const radius = ly > ty + trunkHeight ? 1 : 2;
            for (let lx = tx - radius; lx <= tx + radius; lx++) {
                for (let lz = tz - radius; lz <= tz + radius; lz++) {
                    if (lx >= 0 && lx < CHUNK_SIZE_XZ && lz >= 0 && lz < CHUNK_SIZE_XZ) {
                        // Don't replace trunk
                        if (lx === tx && lz === tz && ly < ty + trunkHeight) continue;
                        // Avoid corners on outer layer
                        if (Math.abs(lx - tx) === radius && Math.abs(lz - tz) === radius && Math.random() > 0.5) continue;
                        this.voxels[this.getIndex(lx, ly, lz)] = 6; // Leaves
                    }
                }
            }
        }
    }

    buildMesh() {
        if (this.mesh) {
            this.world.scene.remove(this.mesh);
            this.mesh.geometry.dispose();
            this.mesh = null;
        }
        if (this.waterMesh) {
            this.world.scene.remove(this.waterMesh);
            this.waterMesh.geometry.dispose();
            this.waterMesh = null;
        }

        // Collect solid faces grouped by block ID
        // blockId => { positions: [], normals: [], uvs: [] }
        const solidGroups = new Map();
        const waterPositions = [];
        const waterNormals = [];
        const waterUvs = [];

        const ox = this.cx * CHUNK_SIZE_XZ;
        const oz = this.cz * CHUNK_SIZE_XZ;

        for (let y = 0; y < CHUNK_HEIGHT; y++) {
            for (let z = 0; z < CHUNK_SIZE_XZ; z++) {
                for (let x = 0; x < CHUNK_SIZE_XZ; x++) {
                    const blockId = this.voxels[this.getIndex(x, y, z)];
                    if (blockId === 0) continue;

                    const isWater = blockId === 19;
                    const wx = ox + x;
                    const wz = oz + z;

                    for (const face of FACES) {
                        const nx = x + face.dir[0];
                        const ny = y + face.dir[1];
                        const nz = z + face.dir[2];

                        let neighborBlock = 0;
                        if (nx >= 0 && nx < CHUNK_SIZE_XZ && ny >= 0 && ny < CHUNK_HEIGHT && nz >= 0 && nz < CHUNK_SIZE_XZ) {
                            neighborBlock = this.voxels[this.getIndex(nx, ny, nz)];
                        } else {
                            neighborBlock = this.world.getBlock(wx + face.dir[0], ny, wz + face.dir[2]);
                        }

                        // Face culling test
                        let showFace = false;
                        if (isWater) {
                            showFace = (neighborBlock === 0);
                        } else {
                            // Solid block: show face if neighbor is air, water, or transparent (leaves/glass)
                            const neighborDef = this.world.blocks[neighborBlock];
                            showFace = !neighborDef || !neighborDef.solid || neighborDef.transparent;
                        }

                        if (!showFace) continue;

                        // Add face geometry
                        const c = face.corners;
                        const v0 = [wx + c[0][0], y + c[0][1], wz + c[0][2]];
                        const v1 = [wx + c[1][0], y + c[1][1], wz + c[1][2]];
                        const v2 = [wx + c[2][0], y + c[2][1], wz + c[2][2]];
                        const v3 = [wx + c[3][0], y + c[3][1], wz + c[3][2]];

                        // Two triangles: (v0, v1, v2) and (v0, v2, v3)
                        const norm = face.dir;

                        if (isWater) {
                            waterPositions.push(...v0, ...v1, ...v2, ...v0, ...v2, ...v3);
                            waterNormals.push(...norm, ...norm, ...norm, ...norm, ...norm, ...norm);
                            waterUvs.push(0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1);
                        } else {
                            if (!solidGroups.has(blockId)) {
                                solidGroups.set(blockId, { positions: [], normals: [], uvs: [], groups: [] });
                            }
                            const grp = solidGroups.get(blockId);
                            const startVertex = grp.positions.length / 3;
                            grp.positions.push(...v0, ...v1, ...v2, ...v0, ...v2, ...v3);
                            grp.normals.push(...norm, ...norm, ...norm, ...norm, ...norm, ...norm);
                            grp.uvs.push(0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1);
                            // Track material index for this face (0 to 5)
                            grp.groups.push({
                                start: startVertex,
                                count: 6,
                                materialIndex: face.matIdx
                            });
                        }
                    }
                }
            }
        }

        // Build single merged chunk mesh with multi-material sub-groups
        const allPositions = [];
        const allNormals = [];
        const allUvs = [];
        const geometryGroups = [];
        const materialsList = [];

        solidGroups.forEach((grp, bId) => {
            const blockDef = this.world.blocks[bId];
            if (!blockDef || !blockDef.materials) return;

            const baseMatIndex = materialsList.length;
            materialsList.push(...blockDef.materials); // Add 6 materials

            const vertexOffset = allPositions.length / 3;

            for (let i = 0; i < grp.positions.length; i++) {
                allPositions.push(grp.positions[i]);
                allNormals.push(grp.normals[i]);
            }
            for (let i = 0; i < grp.uvs.length; i++) {
                allUvs.push(grp.uvs[i]);
            }

            for (const g of grp.groups) {
                geometryGroups.push({
                    start: vertexOffset + g.start,
                    count: g.count,
                    materialIndex: baseMatIndex + g.materialIndex
                });
            }
        });

        if (allPositions.length > 0) {
            const geo = new THREE.BufferGeometry();
            geo.setAttribute('position', new THREE.Float32BufferAttribute(allPositions, 3));
            geo.setAttribute('normal', new THREE.Float32BufferAttribute(allNormals, 3));
            geo.setAttribute('uv', new THREE.Float32BufferAttribute(allUvs, 2));

            for (const grp of geometryGroups) {
                geo.addGroup(grp.start, grp.count, grp.materialIndex);
            }

            this.mesh = new THREE.Mesh(geo, materialsList);
            this.mesh.receiveShadow = true;
            this.mesh.castShadow = true;
            this.world.scene.add(this.mesh);
        }

        // Water mesh (separate for translucent blending)
        if (waterPositions.length > 0) {
            const waterGeo = new THREE.BufferGeometry();
            waterGeo.setAttribute('position', new THREE.Float32BufferAttribute(waterPositions, 3));
            waterGeo.setAttribute('normal', new THREE.Float32BufferAttribute(waterNormals, 3));
            waterGeo.setAttribute('uv', new THREE.Float32BufferAttribute(waterUvs, 2));

            const waterMat = this.world.blocks[19].materials[0];
            this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
            this.world.scene.add(this.waterMesh);
        }
    }
}
