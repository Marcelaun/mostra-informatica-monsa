import * as THREE from 'three';

export class Physics {
  constructor(world) {
    this.world = world;
    this.gravity = -24;
    this.playerRadius = 0.3; // Raio horizontal da caixa AABB do jogador (largura total 0.6)
    this.playerHeight = 1.8; // Altura total do jogador
    this.eyeHeight = 1.62;   // Altura dos olhos do jogador a partir do chão
  }

  // Verifica se uma caixa de colisão AABB colide com algum bloco sólido do mundo
  checkAABBCollision(minX, minY, minZ, maxX, maxY, maxZ) {
    const startX = Math.floor(minX);
    const endX = Math.floor(maxX);
    const startY = Math.floor(minY);
    const endY = Math.floor(maxY);
    const startZ = Math.floor(minZ);
    const endZ = Math.floor(maxZ);

    for (let x = startX; x <= endX; x++) {
      for (let y = startY; y <= endY; y++) {
        for (let z = startZ; z <= endZ; z++) {
          if (this.world.isSolid(x, y, z)) {
            return true;
          }
        }
      }
    }
    return false;
  }

  // Atualiza posição do jogador com resolução de colisão por eixo independente
  update(playerPos, playerVelocity, delta) {
    // 1. Aplica gravidade
    playerVelocity.y += this.gravity * delta;
    if (playerVelocity.y < -35) playerVelocity.y = -35; // Limite de queda terminal

    // 2. Movimento no eixo X
    const dx = playerVelocity.x * delta;
    let newX = playerPos.x + dx;
    let collidesX = this.checkAABBCollision(
      newX - this.playerRadius, playerPos.y, playerPos.z - this.playerRadius,
      newX + this.playerRadius, playerPos.y + this.playerHeight, playerPos.z + this.playerRadius
    );
    if (!collidesX) {
      playerPos.x = newX;
    } else {
      playerVelocity.x = 0;
    }

    // 3. Movimento no eixo Z
    const dz = playerVelocity.z * delta;
    let newZ = playerPos.z + dz;
    let collidesZ = this.checkAABBCollision(
      playerPos.x - this.playerRadius, playerPos.y, newZ - this.playerRadius,
      playerPos.x + this.playerRadius, playerPos.y + this.playerHeight, newZ + this.playerRadius
    );
    if (!collidesZ) {
      playerPos.z = newZ;
    } else {
      playerVelocity.z = 0;
    }

    // 4. Movimento no eixo Y (Vertical / Pulo / Gravidade)
    const dy = playerVelocity.y * delta;
    let newY = playerPos.y + dy;
    let isGrounded = false;

    let collidesY = this.checkAABBCollision(
      playerPos.x - this.playerRadius, newY, playerPos.z - this.playerRadius,
      playerPos.x + this.playerRadius, newY + this.playerHeight, playerPos.z + this.playerRadius
    );

    if (!collidesY) {
      playerPos.y = newY;
    } else {
      if (playerVelocity.y < 0) {
        // Encostou no chão: ajusta para o topo do bloco
        playerPos.y = Math.ceil(newY);
        isGrounded = true;
      }
      playerVelocity.y = 0;
    }

    return { isGrounded };
  }
}
