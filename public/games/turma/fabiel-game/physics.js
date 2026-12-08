/**
 * Physics Engine for X1 Soccer 3D
 * Handles realistic ball mechanics, Magnus curve spin, post collisions, goal net collisions, and player dribble contacts.
 */

class SoccerBallPhysics {
  constructor(mesh, fieldParams) {
    this.mesh = mesh;
    this.field = fieldParams; // { length, width, goalWidth, goalHeight, goalDepth }
    this.radius = 0.38;

    this.position = new THREE.Vector3(0, this.radius, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.spin = new THREE.Vector3(0, 0, 0); // Magnus spin (rad/s around Y or horizontal axis)

    this.gravity = -26.0;
    this.restitution = 0.62; // Grass bounce factor
    this.postRestitution = 0.85; // Metallic post bounce
    this.rollingFriction = 0.982;
    this.airDrag = 0.995;

    // Goal detection flags
    this.lastTouchPlayer = null; // 'p1' or 'p2'
    this.isGoalScored = false;

    // Cache goal boundaries
    this.halfLength = this.field.length / 2;
    this.halfWidth = this.field.width / 2;
    this.halfGoalW = this.field.goalWidth / 2;
    this.goalHeight = this.field.goalHeight;
    this.goalDepth = this.field.goalDepth;

    // Define posts as spheres/capsules for crisp collision
    this.definePosts();
  }

  definePosts() {
    this.posts = [
      // Goal 1 (Negative Z side, defending by P1)
      { pos: new THREE.Vector3(-this.halfGoalW, 0, -this.halfLength), height: this.goalHeight, radius: 0.12, type: 'vertical' },
      { pos: new THREE.Vector3(this.halfGoalW, 0, -this.halfLength), height: this.goalHeight, radius: 0.12, type: 'vertical' },
      { start: new THREE.Vector3(-this.halfGoalW, this.goalHeight, -this.halfLength), end: new THREE.Vector3(this.halfGoalW, this.goalHeight, -this.halfLength), radius: 0.12, type: 'horizontal' },

      // Goal 2 (Positive Z side, defending by P2/Bot)
      { pos: new THREE.Vector3(-this.halfGoalW, 0, this.halfLength), height: this.goalHeight, radius: 0.12, type: 'vertical' },
      { pos: new THREE.Vector3(this.halfGoalW, 0, this.halfLength), height: this.goalHeight, radius: 0.12, type: 'vertical' },
      { start: new THREE.Vector3(-this.halfGoalW, this.goalHeight, this.halfLength), end: new THREE.Vector3(this.halfGoalW, this.goalHeight, this.halfLength), radius: 0.12, type: 'horizontal' }
    ];
  }

  reset(x = 0, z = 0) {
    this.position.set(x, this.radius, z);
    this.velocity.set(0, 0, 0);
    this.spin.set(0, 0, 0);
    this.isGoalScored = false;
    this.mesh.position.copy(this.position);
    this.mesh.rotation.set(0, 0, 0);
  }

  applyImpulse(impulseVector, spinVector = null, player = null) {
    this.velocity.add(impulseVector);
    if (spinVector) {
      this.spin.copy(spinVector);
    }
    if (player) {
      this.lastTouchPlayer = player;
    }
    if (window.soundEngine) {
      const pwr = Math.min(1, impulseVector.length() / 25);
      window.soundEngine.playKick(pwr);
    }
  }

  update(dt, onGoalCallback) {
    if (dt > 0.1) dt = 0.1; // Clamp step for stability

    // 1. Magnus effect (Curling shot)
    if (this.velocity.lengthSq() > 1 && this.spin.lengthSq() > 0.1) {
      const magnus = new THREE.Vector3().crossVectors(this.spin, this.velocity).multiplyScalar(0.015);
      this.velocity.add(magnus.multiplyScalar(dt));
      this.spin.multiplyScalar(0.97); // Spin damp
    }

    // 2. Gravity
    if (this.position.y > this.radius + 0.001) {
      this.velocity.y += this.gravity * dt;
      this.velocity.x *= Math.pow(this.airDrag, dt * 60);
      this.velocity.z *= Math.pow(this.airDrag, dt * 60);
    } else {
      // Rolling friction on grass
      this.velocity.x *= Math.pow(this.rollingFriction, dt * 60);
      this.velocity.z *= Math.pow(this.rollingFriction, dt * 60);
      if (Math.abs(this.velocity.y) < 0.4) {
        this.velocity.y = 0;
        this.position.y = this.radius;
      }
    }

    // 3. Integrate position
    this.position.addScaledVector(this.velocity, dt);

    // 4. Ground collision
    if (this.position.y <= this.radius) {
      this.position.y = this.radius;
      if (Math.abs(this.velocity.y) > 0.5) {
        this.velocity.y = -this.velocity.y * this.restitution;
        if (window.soundEngine && Math.abs(this.velocity.y) > 0.8) {
          window.soundEngine.playBounce(Math.abs(this.velocity.y) / 10);
        }
      } else {
        this.velocity.y = 0;
      }
    }

    // 5. Goalposts and crossbars collision
    this.checkPostCollisions();

    // 6. Net containment
    this.checkNetCollisions();

    // 7. Field Boundaries / Boards collision
    this.checkBoundaryCollisions();

    // 8. Goal Line Detection
    this.checkGoal(onGoalCallback);

    // 9. Update Mesh and Visual Rolling Rotation
    this.mesh.position.copy(this.position);

    // Rolling rotation: axis perpendicular to ground velocity
    const groundSpeed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
    if (groundSpeed > 0.02) {
      const rollAngle = (groundSpeed * dt) / this.radius;
      const rollAxis = new THREE.Vector3(-this.velocity.z, 0, this.velocity.x).normalize();
      this.mesh.rotateOnWorldAxis(rollAxis, rollAngle);
    }
  }

  checkPostCollisions() {
    for (const post of this.posts) {
      if (post.type === 'vertical') {
        const dx = this.position.x - post.pos.x;
        const dz = this.position.z - post.pos.z;
        const dist2D = Math.sqrt(dx * dx + dz * dz);
        const minDist = this.radius + post.radius;

        if (dist2D < minDist && this.position.y <= post.height + this.radius) {
          // Normal vector in XZ
          const nx = dx / (dist2D || 1);
          const nz = dz / (dist2D || 1);

          this.position.x = post.pos.x + nx * minDist;
          this.position.z = post.pos.z + nz * minDist;

          // Reflect velocity along normal
          const dot = this.velocity.x * nx + this.velocity.z * nz;
          if (dot < 0) {
            this.velocity.x = (this.velocity.x - 2 * dot * nx) * this.postRestitution;
            this.velocity.z = (this.velocity.z - 2 * dot * nz) * this.postRestitution;
            if (window.soundEngine) window.soundEngine.playPostHit();
          }
        }
      } else if (post.type === 'horizontal') {
        // Crossbar
        const minX = post.start.x;
        const maxX = post.end.x;
        const postZ = post.start.z;
        const postY = post.start.y;

        if (this.position.x >= minX - post.radius && this.position.x <= maxX + post.radius) {
          const dy = this.position.y - postY;
          const dz = this.position.z - postZ;
          const distYZ = Math.sqrt(dy * dy + dz * dz);
          const minDist = this.radius + post.radius;

          if (distYZ < minDist) {
            const ny = dy / (distYZ || 1);
            const nz = dz / (distYZ || 1);

            this.position.y = postY + ny * minDist;
            this.position.z = postZ + nz * minDist;

            const dot = this.velocity.y * ny + this.velocity.z * nz;
            if (dot < 0) {
              this.velocity.y = (this.velocity.y - 2 * dot * ny) * this.postRestitution;
              this.velocity.z = (this.velocity.z - 2 * dot * nz) * this.postRestitution;
              if (window.soundEngine) window.soundEngine.playPostHit();
            }
          }
        }
      }
    }
  }

  checkNetCollisions() {
    // Goal 1 (Defended by P1, negative Z: Z from -halfLength to -halfLength - goalDepth)
    const g1Back = -this.halfLength - this.goalDepth;
    if (this.position.z < -this.halfLength && Math.abs(this.position.x) < this.halfGoalW + 0.3) {
      if (this.position.z <= g1Back + this.radius) {
        this.position.z = g1Back + this.radius;
        this.velocity.z *= -0.25;
        this.velocity.x *= 0.6;
        if (window.soundEngine && Math.abs(this.velocity.z) > 1) window.soundEngine.playNetSwish();
      }
      // Net sides
      if (Math.abs(this.position.x) > this.halfGoalW - this.radius) {
        const sign = Math.sign(this.position.x);
        this.position.x = sign * (this.halfGoalW - this.radius);
        this.velocity.x *= -0.25;
      }
      // Net top
      if (this.position.y > this.goalHeight - this.radius) {
        this.position.y = this.goalHeight - this.radius;
        this.velocity.y *= -0.25;
      }
    }

    // Goal 2 (Defended by P2, positive Z: Z from halfLength to halfLength + goalDepth)
    const g2Back = this.halfLength + this.goalDepth;
    if (this.position.z > this.halfLength && Math.abs(this.position.x) < this.halfGoalW + 0.3) {
      if (this.position.z >= g2Back - this.radius) {
        this.position.z = g2Back - this.radius;
        this.velocity.z *= -0.25;
        this.velocity.x *= 0.6;
        if (window.soundEngine && Math.abs(this.velocity.z) > 1) window.soundEngine.playNetSwish();
      }
      // Net sides
      if (Math.abs(this.position.x) > this.halfGoalW - this.radius) {
        const sign = Math.sign(this.position.x);
        this.position.x = sign * (this.halfGoalW - this.radius);
        this.velocity.x *= -0.25;
      }
      // Net top
      if (this.position.y > this.goalHeight - this.radius) {
        this.position.y = this.goalHeight - this.radius;
        this.velocity.y *= -0.25;
      }
    }
  }

  checkBoundaryCollisions() {
    // Side boards (X boundaries)
    const maxBoundX = this.halfWidth - this.radius;
    if (this.position.x > maxBoundX) {
      this.position.x = maxBoundX;
      this.velocity.x = -Math.abs(this.velocity.x) * 0.7;
    } else if (this.position.x < -maxBoundX) {
      this.position.x = -maxBoundX;
      this.velocity.x = Math.abs(this.velocity.x) * 0.7;
    }

    // End boards (Z boundaries outside goal width)
    const maxBoundZ = this.halfLength - this.radius;
    if (Math.abs(this.position.x) >= this.halfGoalW - 0.1) {
      if (this.position.z > maxBoundZ) {
        this.position.z = maxBoundZ;
        this.velocity.z = -Math.abs(this.velocity.z) * 0.7;
      } else if (this.position.z < -maxBoundZ) {
        this.position.z = -maxBoundZ;
        this.velocity.z = Math.abs(this.velocity.z) * 0.7;
      }
    }
  }

  checkGoal(onGoalCallback) {
    if (this.isGoalScored) return;

    // Ball inside Goal 1 (Negative Z) -> Goal for P2!
    if (this.position.z < -this.halfLength - 0.2 &&
        Math.abs(this.position.x) < this.halfGoalW &&
        this.position.y < this.goalHeight) {
      this.isGoalScored = true;
      if (onGoalCallback) onGoalCallback('p2');
    }

    // Ball inside Goal 2 (Positive Z) -> Goal for P1!
    if (this.position.z > this.halfLength + 0.2 &&
        Math.abs(this.position.x) < this.halfGoalW &&
        this.position.y < this.goalHeight) {
      this.isGoalScored = true;
      if (onGoalCallback) onGoalCallback('p1');
    }
  }
}

window.SoccerBallPhysics = SoccerBallPhysics;
