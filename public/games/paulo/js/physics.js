// js/physics.js - Voxel AABB Collision and DDA Raycasting
import { BLOCK_AIR, BLOCK_WATER, BLOCK_DEFS } from './textures.js';

export class Physics {
  constructor(world) {
    this.world = world;
  }

  // Check if a block at (x,y,z) is solid for physical collisions
  isSolid(x, y, z) {
    const block = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
    if (block === BLOCK_AIR || block === BLOCK_WATER) return false;
    const def = BLOCK_DEFS[block];
    return def ? def.solid : false;
  }

  // Check if player's AABB collides with any solid voxel in the world
  checkCollision(pos, halfW, height) {
    const minX = Math.floor(pos.x - halfW);
    const maxX = Math.floor(pos.x + halfW);
    const minY = Math.floor(pos.y);
    const maxY = Math.floor(pos.y + height - 0.05);
    const minZ = Math.floor(pos.z - halfW);
    const maxZ = Math.floor(pos.z + halfW);

    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          if (this.isSolid(x, y, z)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Fast Voxel DDA (Digital Differential Analyzer) Raycasting for block selection
  raycast(origin, direction, maxDistance = 6.0) {
    let px = origin.x;
    let py = origin.y;
    let pz = origin.z;

    const dx = direction.x;
    const dy = direction.y;
    const dz = direction.z;

    let x = Math.floor(px);
    let y = Math.floor(py);
    let z = Math.floor(pz);

    const stepX = dx > 0 ? 1 : -1;
    const stepY = dy > 0 ? 1 : -1;
    const stepZ = dz > 0 ? 1 : -1;

    const deltaDistX = Math.abs(1 / (dx || 0.00001));
    const deltaDistY = Math.abs(1 / (dy || 0.00001));
    const deltaDistZ = Math.abs(1 / (dz || 0.00001));

    let sideDistX = dx > 0 ? (x + 1.0 - px) * deltaDistX : (px - x) * deltaDistX;
    let sideDistY = dy > 0 ? (y + 1.0 - py) * deltaDistY : (py - y) * deltaDistY;
    let sideDistZ = dz > 0 ? (z + 1.0 - pz) * deltaDistZ : (pz - z) * deltaDistZ;

    let normalX = 0, normalY = 0, normalZ = 0;
    let distance = 0;

    while (distance < maxDistance) {
      if (sideDistX < sideDistY) {
        if (sideDistX < sideDistZ) {
          x += stepX;
          distance = sideDistX;
          sideDistX += deltaDistX;
          normalX = -stepX; normalY = 0; normalZ = 0;
        } else {
          z += stepZ;
          distance = sideDistZ;
          sideDistZ += deltaDistZ;
          normalX = 0; normalY = 0; normalZ = -stepZ;
        }
      } else {
        if (sideDistY < sideDistZ) {
          y += stepY;
          distance = sideDistY;
          sideDistY += deltaDistY;
          normalX = 0; normalY = -stepY; normalZ = 0;
        } else {
          z += stepZ;
          distance = sideDistZ;
          sideDistZ += deltaDistZ;
          normalX = 0; normalY = 0; normalZ = -stepZ;
        }
      }

      const block = this.world.getBlock(x, y, z);
      if (block !== BLOCK_AIR && block !== BLOCK_WATER) {
        return {
          hit: true,
          block: { x, y, z, type: block },
          normal: { x: normalX, y: normalY, z: normalZ },
          placePos: { x: x + normalX, y: y + normalY, z: z + normalZ },
          distance
        };
      }
    }

    return { hit: false };
  }
}
