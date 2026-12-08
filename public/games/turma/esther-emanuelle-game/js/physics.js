/**
 * BlockParkour 3D - Sistema de Física e Detecção de Colisão AABB
 * Suporta plataformas estáticas, móveis, blocos quebradiços, molas e nitro.
 */

export class BoxCollider {
  constructor(minX, maxX, minY, maxY, minZ, maxZ, blockData = {}) {
    this.minX = minX;
    this.maxX = maxX;
    this.minY = minY;
    this.maxY = maxY;
    this.minZ = minZ;
    this.maxZ = maxZ;
    this.blockData = blockData; // { type, mesh, platformRef, etc }
  }

  updateFromMesh(mesh, width, height, depth) {
    const hw = width / 2;
    const hh = height / 2;
    const hd = depth / 2;
    this.minX = mesh.position.x - hw;
    this.maxX = mesh.position.x + hw;
    this.minY = mesh.position.y - hh;
    this.maxY = mesh.position.y + hh;
    this.minZ = mesh.position.z - hd;
    this.maxZ = mesh.position.z + hd;
  }

  intersects(other) {
    return (
      this.minX < other.maxX &&
      this.maxX > other.minX &&
      this.minY < other.maxY &&
      this.maxY > other.minY &&
      this.minZ < other.maxZ &&
      this.maxZ > other.minZ
    );
  }
}

export class PhysicsEngine {
  constructor() {
    this.colliders = [];
    this.gravity = -30.0;
    this.terminalVelocity = -36.0;
  }

  setColliders(colliders) {
    this.colliders = colliders;
  }

  addCollider(collider) {
    this.colliders.push(collider);
  }

  removeCollider(collider) {
    const idx = this.colliders.indexOf(collider);
    if (idx !== -1) {
      this.colliders.splice(idx, 1);
    }
  }

  clear() {
    this.colliders = [];
  }

  /**
   * Move o jogador com resolução AABB separada por eixos
   * @param {Object} player Objeto do jogador com posição, velocidade, tamanho
   * @param {number} dt Delta time em segundos
   * @returns {Object} Informações sobre a colisão (ex: grounded, steppedOn, etc)
   */
  updatePlayer(player, dt) {
    const pw = player.width;
    const ph = player.height;
    const pd = player.depth;

    let standingPlatform = null;
    let touchedSpecialBlock = null;

    // Se estava em cima de uma plataforma móvel no frame anterior, aplica o deslocamento dela
    if (player.currentPlatform && player.currentPlatform.deltaPosition) {
      player.position.x += player.currentPlatform.deltaPosition.x;
      player.position.y += player.currentPlatform.deltaPosition.y;
      player.position.z += player.currentPlatform.deltaPosition.z;
    }

    // 1. Resolução Vertical (Eixo Y)
    const oldY = player.position.y;
    player.position.y += player.velocity.y * dt;

    let playerBoxY = new BoxCollider(
      player.position.x - pw / 2,
      player.position.x + pw / 2,
      player.position.y,
      player.position.y + ph,
      player.position.z - pd / 2,
      player.position.z + pd / 2
    );

    let grounded = false;

    for (let i = 0; i < this.colliders.length; i++) {
      const col = this.colliders[i];
      if (col.blockData.disabled) continue;

      if (playerBoxY.intersects(col)) {
        if (col.blockData.type === 'LAVA') {
          touchedSpecialBlock = { type: 'LAVA' };
          continue;
        }

        // Queda para baixo (Aterrissagem)
        if (player.velocity.y <= 0 && oldY >= col.maxY - 0.15) {
          player.position.y = col.maxY;
          player.velocity.y = 0;
          grounded = true;
          standingPlatform = col;

          if (col.blockData.type === 'BOUNCE') {
            touchedSpecialBlock = { type: 'BOUNCE' };
          } else if (col.blockData.type === 'BOOST') {
            touchedSpecialBlock = { type: 'BOOST' };
          } else if (col.blockData.type === 'CRUMBLE') {
            touchedSpecialBlock = { type: 'CRUMBLE', collider: col };
          } else if (col.blockData.type === 'ICE') {
            touchedSpecialBlock = { type: 'ICE' };
          }
        }
        // Subida para cima (Bateu a cabeça no teto)
        else if (player.velocity.y > 0 && oldY + ph <= col.minY + 0.15) {
          player.position.y = col.minY - ph;
          player.velocity.y = 0;
        }

        // Reatualiza caixa Y após ajuste
        playerBoxY.minY = player.position.y;
        playerBoxY.maxY = player.position.y + ph;
      }
    }

    // 2. Resolução Horizontal (Eixo X)
    player.position.x += player.velocity.x * dt;
    let playerBoxX = new BoxCollider(
      player.position.x - pw / 2,
      player.position.x + pw / 2,
      player.position.y,
      player.position.y + ph,
      player.position.z - pd / 2,
      player.position.z + pd / 2
    );

    for (let i = 0; i < this.colliders.length; i++) {
      const col = this.colliders[i];
      if (col.blockData.disabled) continue;

      if (playerBoxX.intersects(col)) {
        if (col.blockData.type === 'LAVA') {
          touchedSpecialBlock = { type: 'LAVA' };
          continue;
        }

        // Degrau assistido (Step Assist de até 0.25 unidades)
        const stepHeight = col.maxY - player.position.y;
        if (grounded && stepHeight > 0 && stepHeight <= 0.28) {
          player.position.y = col.maxY;
          playerBoxX.minY = player.position.y;
          playerBoxX.maxY = player.position.y + ph;
        } else {
          if (player.velocity.x > 0) {
            player.position.x = col.minX - pw / 2;
          } else if (player.velocity.x < 0) {
            player.position.x = col.maxX + pw / 2;
          }
          player.velocity.x = 0;
          playerBoxX.minX = player.position.x - pw / 2;
          playerBoxX.maxX = player.position.x + pw / 2;
        }
      }
    }

    // 3. Resolução Horizontal (Eixo Z)
    player.position.z += player.velocity.z * dt;
    let playerBoxZ = new BoxCollider(
      player.position.x - pw / 2,
      player.position.x + pw / 2,
      player.position.y,
      player.position.y + ph,
      player.position.z - pd / 2,
      player.position.z + pd / 2
    );

    for (let i = 0; i < this.colliders.length; i++) {
      const col = this.colliders[i];
      if (col.blockData.disabled) continue;

      if (playerBoxZ.intersects(col)) {
        if (col.blockData.type === 'LAVA') {
          touchedSpecialBlock = { type: 'LAVA' };
          continue;
        }

        const stepHeight = col.maxY - player.position.y;
        if (grounded && stepHeight > 0 && stepHeight <= 0.28) {
          player.position.y = col.maxY;
          playerBoxZ.minY = player.position.y;
          playerBoxZ.maxY = player.position.y + ph;
        } else {
          if (player.velocity.z > 0) {
            player.position.z = col.minZ - pd / 2;
          } else if (player.velocity.z < 0) {
            player.position.z = col.maxZ + pd / 2;
          }
          player.velocity.z = 0;
          playerBoxZ.minZ = player.position.z - pd / 2;
          playerBoxZ.maxZ = player.position.z + pd / 2;
        }
      }
    }

    player.currentPlatform = standingPlatform ? standingPlatform.blockData.platformRef : null;

    return {
      grounded,
      standingPlatform,
      touchedSpecialBlock
    };
  }
}
