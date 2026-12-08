/**
 * Motor de Física e Vetores para o Jogo de Futebol
 * Gerencia cinemática 2.5D da bola (altura Z, gravidade, quique, efeito curva),
 * colisões com traves, redes e limites de campo.
 */

const PITCH_CONFIG = {
  width: 1280,
  height: 760,
  margin: 60,
  goalWidth: 160,       // Largura vertical da abertura da trave
  goalDepth: 55,        // Profundidade da rede
  postRadius: 6,        // Raio físico do poste
  centerCircleRadius: 90,
  penaltyAreaWidth: 170,
  penaltyAreaHeight: 340,
  goalAreaWidth: 65,
  goalAreaHeight: 180,
  cornerArcRadius: 20
};

class Vector2 {
  constructor(x = 0, y = 0) {
    this.x = x;
    this.y = y;
  }

  set(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  copy(v) {
    this.x = v.x;
    this.y = v.y;
    return this;
  }

  clone() {
    return new Vector2(this.x, this.y);
  }

  add(v) {
    this.x += v.x;
    this.y += v.y;
    return this;
  }

  sub(v) {
    this.x -= v.x;
    this.y -= v.y;
    return this;
  }

  mult(n) {
    this.x *= n;
    this.y *= n;
    return this;
  }

  div(n) {
    if (n !== 0) {
      this.x /= n;
      this.y /= n;
    }
    return this;
  }

  mag() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }

  magSq() {
    return this.x * this.x + this.y * this.y;
  }

  normalize() {
    const m = this.mag();
    if (m > 0.00001) {
      this.div(m);
    }
    return this;
  }

  heading() {
    return Math.atan2(this.y, this.x);
  }

  dist(v) {
    const dx = this.x - v.x;
    const dy = this.y - v.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  distSq(v) {
    const dx = this.x - v.x;
    const dy = this.y - v.y;
    return dx * dx + dy * dy;
  }

  dot(v) {
    return this.x * v.x + this.y * v.y;
  }

  limit(max) {
    const mSq = this.magSq();
    if (mSq > max * max) {
      this.div(Math.sqrt(mSq)).mult(max);
    }
    return this;
  }
}

class Ball {
  constructor(x, y) {
    this.pos = new Vector2(x, y);
    this.vel = new Vector2(0, 0);
    this.z = 0;              // Altura acima do solo
    this.vz = 0;             // Velocidade vertical
    this.radius = 8.5;       // Raio da bola
    this.friction = 0.982;   // Atrito com a grama
    this.airResistance = 0.993; // Resistência do ar
    this.gravity = 0.38;     // Gravidade
    this.bounce = 0.65;      // Coeficiente de restituição ao quicar
    this.curve = 0;          // Efeito de curva (Magnus effect)
    this.owner = null;       // Jogador em posse da bola
    this.lastKicker = null;  // Último jogador que tocou/chutou
    this.trail = [];         // Rastro para chutes potentes
    this.netImpacting = false;
    this.netDeformX = 0;
    this.netDeformY = 0;
  }

  reset(x, y) {
    this.pos.set(x, y);
    this.vel.set(0, 0);
    this.z = 0;
    this.vz = 0;
    this.curve = 0;
    this.owner = null;
    this.lastKicker = null;
    this.trail = [];
    this.netImpacting = false;
    this.netDeformX = 0;
    this.netDeformY = 0;
  }

  kick(dir, power, elevation = 0, curve = 0, kicker = null) {
    this.owner = null;
    this.lastKicker = kicker;
    this.vel.x = dir.x * power;
    this.vel.y = dir.y * power;
    this.vz = elevation;
    this.curve = curve;

    if (power > 14) {
      this.trail.push({ x: this.pos.x, y: this.pos.y, z: this.z, alpha: 1.0 });
    }
  }

  update(dt = 1.0) {
    // Se está em posse de um jogador, a posição é governada pelo jogador
    if (this.owner) {
      this.z = 0;
      this.vz = 0;
      this.vel.set(0, 0);
      return;
    }

    // Aplica curva (Efeito Magnus)
    if (Math.abs(this.curve) > 0.01 && this.vel.magSq() > 4) {
      const perpX = -this.vel.y;
      const perpY = this.vel.x;
      this.vel.x += perpX * this.curve * 0.035;
      this.vel.y += perpY * this.curve * 0.035;
      this.curve *= 0.96; // Decaimento do efeito
    }

    // Movimento 2D
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;

    // Movimento Vertical Z
    if (this.z > 0 || this.vz !== 0) {
      this.z += this.vz * dt;
      this.vz -= this.gravity * dt;

      // Quique no gramado
      if (this.z <= 0) {
        this.z = 0;
        if (Math.abs(this.vz) > 1.2) {
          this.vz = -this.vz * this.bounce;
          this.vel.mult(0.88); // Perde velocidade horizontal no quique
        } else {
          this.vz = 0;
        }
      }
    }

    // Atrito
    if (this.z <= 0.5) {
      this.vel.mult(this.friction);
    } else {
      this.vel.mult(this.airResistance);
    }

    // Trava de velocidade mínima para parar a bola
    if (this.vel.magSq() < 0.02 && this.z <= 0) {
      this.vel.set(0, 0);
    }

    // Atualiza rastro de movimento
    if (this.vel.mag() > 10 || this.trail.length > 0) {
      if (this.vel.mag() > 8) {
        this.trail.push({ x: this.pos.x, y: this.pos.y, z: this.z, alpha: 0.8 });
      }
      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].alpha -= 0.07;
        if (this.trail[i].alpha <= 0) {
          this.trail.splice(i, 1);
        }
      }
    }

    // Relaxa deformação da rede do gol
    this.netDeformX *= 0.88;
    this.netDeformY *= 0.88;
  }

  // Colisão com as traves e redes
  checkGoalPostCollision(pitch) {
    const goalY1 = pitch.centerY - pitch.goalWidth / 2;
    const goalY2 = pitch.centerY + pitch.goalWidth / 2;
    const posts = [
      // Traves esquerdas
      { x: pitch.minX, y: goalY1, side: 'left' },
      { x: pitch.minX, y: goalY2, side: 'left' },
      // Traves direitas
      { x: pitch.maxX, y: goalY1, side: 'right' },
      { x: pitch.maxX, y: goalY2, side: 'right' }
    ];

    posts.forEach(post => {
      const dx = this.pos.x - post.x;
      const dy = this.pos.y - post.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const minDist = this.radius + pitch.postRadius;

      if (dist < minDist && dist > 0.0001) {
        // Impacto na trave!
        const normalX = dx / dist;
        const normalY = dy / dist;

        // Reposiciona fora da trave
        this.pos.x = post.x + normalX * minDist;
        this.pos.y = post.y + normalY * minDist;

        // Reflexão do vetor velocidade com amortecimento
        const dot = this.vel.x * normalX + this.vel.y * normalY;
        this.vel.x = (this.vel.x - 2 * dot * normalX) * 0.75;
        this.vel.y = (this.vel.y - 2 * dot * normalY) * 0.75;

        // Toca som metálico estridente da trave
        if (typeof audioManager !== 'undefined') {
          audioManager.playPostHit();
        }
      }
    });

    // Colisão com o fundo e laterais da rede do gol
    // Gol Esquerdo
    if (this.pos.x < pitch.minX) {
      if (this.pos.y > goalY1 && this.pos.y < goalY2) {
        const netBackX = pitch.minX - pitch.goalDepth;
        if (this.pos.x - this.radius < netBackX) {
          this.pos.x = netBackX + this.radius;
          this.vel.x = -this.vel.x * 0.25;
          this.netDeformX = -12;
        }
        if (this.pos.y - this.radius < goalY1) {
          this.pos.y = goalY1 + this.radius;
          this.vel.y = -this.vel.y * 0.3;
        }
        if (this.pos.y + this.radius > goalY2) {
          this.pos.y = goalY2 - this.radius;
          this.vel.y = -this.vel.y * 0.3;
        }
        this.vel.mult(0.92); // A rede freia a bola suavemente
      }
    }

    // Gol Direito
    if (this.pos.x > pitch.maxX) {
      if (this.pos.y > goalY1 && this.pos.y < goalY2) {
        const netBackX = pitch.maxX + pitch.goalDepth;
        if (this.pos.x + this.radius > netBackX) {
          this.pos.x = netBackX - this.radius;
          this.vel.x = -this.vel.x * 0.25;
          this.netDeformX = 12;
        }
        if (this.pos.y - this.radius < goalY1) {
          this.pos.y = goalY1 + this.radius;
          this.vel.y = -this.vel.y * 0.3;
        }
        if (this.pos.y + this.radius > goalY2) {
          this.pos.y = goalY2 - this.radius;
          this.vel.y = -this.vel.y * 0.3;
        }
        this.vel.mult(0.92); // A rede freia a bola suavemente
      }
    }
  }

  // Verifica se a bola cruzou a linha fatal de gol
  checkGoal(pitch) {
    const goalY1 = pitch.centerY - pitch.goalWidth / 2;
    const goalY2 = pitch.centerY + pitch.goalWidth / 2;

    // Gol no lado esquerdo (time da direita marcou)
    if (this.pos.x < pitch.minX - this.radius && this.pos.y > goalY1 && this.pos.y < goalY2) {
      return 'rightTeam';
    }

    // Gol no lado direito (time da esquerda marcou)
    if (this.pos.x > pitch.maxX + this.radius && this.pos.y > goalY1 && this.pos.y < goalY2) {
      return 'leftTeam';
    }

    return null;
  }
}
