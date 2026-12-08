/* ==========================================================================
   SUPER COPA DANTAS 2026 - 3D BALL PHYSICS & FIELD GEOMETRY
   Realistic physics with ball elevation (z), spin, bounce, and goalposts
   ========================================================================== */

const PITCH_W = 1400;
const PITCH_H = 880;
const GOAL_WIDTH = 180;
const GOAL_DEPTH = 60;
const GOAL_CROSSBAR_HEIGHT = 50;

class Ball {
  constructor() {
    this.reset();
    this.radius = 8;
    this.trail = [];
    this.isSuperShot = false;
    this.lastTouchPlayer = null;
    this.lastTouchTeam = null;
  }

  reset(x = PITCH_W / 2, y = PITCH_H / 2) {
    this.x = x;
    this.y = y;
    this.z = 0; // Height off ground
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.spin = 0; // Curve effect
    this.isSuperShot = false;
    this.carrier = null;
    this.trail = [];
  }

  update(dt = 1) {
    // Record trail for visual motion blur and flame effect
    this.trail.push({ x: this.x, y: this.y, z: this.z, isSuper: this.isSuperShot });
    if (this.trail.length > 12) {
      this.trail.shift();
    }

    if (this.carrier) {
      // Ball stuck to carrier's feet
      const dist = 14;
      this.x = this.carrier.x + Math.cos(this.carrier.angle) * dist;
      this.y = this.carrier.y + Math.sin(this.carrier.angle) * dist;
      this.z = 0;
      this.vx = this.carrier.vx;
      this.vy = this.carrier.vy;
      this.vz = 0;
      return;
    }

    // Apply spin/curve effect to trajectory (Magnus effect)
    if (Math.abs(this.spin) > 0.05) {
      const perpX = -this.vy;
      const perpY = this.vx;
      this.vx += perpX * this.spin * 0.05 * dt;
      this.vy += perpY * this.spin * 0.05 * dt;
      this.spin *= 0.96; // Spin dampening
    }

    // Move in (X, Y)
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Apply 3D vertical gravity & motion
    this.z += this.vz * dt;
    if (this.z > 0) {
      this.vz -= 0.65 * dt; // Gravity
      // Air drag (lower friction in air)
      this.vx *= 0.992;
      this.vy *= 0.992;
    } else {
      // Ball is on the ground
      this.z = 0;
      if (this.vz < -1.5) {
        // Bounce
        this.vz = -this.vz * 0.58;
        if (Math.abs(this.vz) < 1.0) this.vz = 0;
      } else {
        this.vz = 0;
      }
      // Turf rolling friction
      this.vx *= 0.965;
      this.vy *= 0.965;
      this.isSuperShot = false;
    }

    // Goal Post and Crossbar Collisions
    this.checkGoalCollisions();

    // Field touchline bounds friction/bounce
    this.checkFieldBounds();
  }

  kick(power, angle, elevation = 0, spin = 0, isSuper = false) {
    this.carrier = null;
    this.vx = Math.cos(angle) * power;
    this.vy = Math.sin(angle) * power;
    this.vz = elevation;
    this.spin = spin;
    this.isSuperShot = isSuper;

    if (window.soundEngine) {
      if (isSuper) {
        window.soundEngine.superShot();
      } else {
        window.soundEngine.kick(Math.min(1.5, power / 14));
      }
    }
  }

  checkGoalCollisions() {
    const goalYMin = (PITCH_H - GOAL_WIDTH) / 2;
    const goalYMax = (PITCH_H + GOAL_WIDTH) / 2;

    // Left Goal Posts & Crossbar
    this.checkSingleGoal(0, goalYMin, goalYMax, -1);
    // Right Goal Posts & Crossbar
    this.checkSingleGoal(PITCH_W, goalYMin, goalYMax, 1);
  }

  checkSingleGoal(goalX, yMin, yMax, side) {
    const postRadius = 5;

    // Check Posts (Top post and bottom post)
    const checkPost = (postY) => {
      const dx = this.x - goalX;
      const dy = this.y - postY;
      const dist = Math.hypot(dx, dy);
      if (dist < this.radius + postRadius && this.z <= GOAL_CROSSBAR_HEIGHT + 5) {
        // Hit post!
        const normalX = dx / (dist || 1);
        const normalY = dy / (dist || 1);
        const dot = this.vx * normalX + this.vy * normalY;
        this.vx -= 2 * dot * normalX * 0.8;
        this.vy -= 2 * dot * normalY * 0.8;
        this.x = goalX + normalX * (this.radius + postRadius + 2);
        this.y = postY + normalY * (this.radius + postRadius + 2);

        if (window.soundEngine) {
          window.soundEngine.postHit();
          window.soundEngine.crowdGasp();
        }
      }
    };

    checkPost(yMin);
    checkPost(yMax);

    // Check Crossbar
    if (Math.abs(this.x - goalX) < 12 && this.y >= yMin && this.y <= yMax) {
      if (Math.abs(this.z - GOAL_CROSSBAR_HEIGHT) < 8) {
        this.vz = Math.abs(this.vz) * 0.6;
        this.vx *= -0.7;
        this.z = GOAL_CROSSBAR_HEIGHT + 8;
        if (window.soundEngine) {
          window.soundEngine.postHit();
          window.soundEngine.crowdGasp();
        }
      }
    }
  }

  checkFieldBounds() {
    const margin = 20;
    const goalYMin = (PITCH_H - GOAL_WIDTH) / 2;
    const goalYMax = (PITCH_H + GOAL_WIDTH) / 2;

    // Top / Bottom sidelines
    if (this.y < margin) {
      this.y = margin;
      this.vy = -this.vy * 0.5;
    } else if (this.y > PITCH_H - margin) {
      this.y = PITCH_H - margin;
      this.vy = -this.vy * 0.5;
    }

    // Left / Right touchlines (except inside the goal mouth!)
    const isInsideGoalY = (this.y >= goalYMin && this.y <= goalYMax);

    if (!isInsideGoalY) {
      if (this.x < margin) {
        this.x = margin;
        this.vx = -this.vx * 0.5;
      } else if (this.x > PITCH_W - margin) {
        this.x = PITCH_W - margin;
        this.vx = -this.vx * 0.5;
      }
    } else {
      // Inside goal back net limits
      if (this.x < -GOAL_DEPTH) {
        this.x = -GOAL_DEPTH;
        this.vx = -this.vx * 0.2;
        this.vy *= 0.5;
      } else if (this.x > PITCH_W + GOAL_DEPTH) {
        this.x = PITCH_W + GOAL_DEPTH;
        this.vx = -this.vx * 0.2;
        this.vy *= 0.5;
      }
    }
  }
}
