// Physics and Field Engine for Super Carlos Futebol
const FIELD = {
    width: 1400,
    height: 860,
    margin: 80,
    goalWidth: 160,
    goalDepth: 60,
    goalHeight: 48,
    penaltyWidth: 260,
    penaltyHeight: 460,
    centerRadius: 100,
    cornerArcRadius: 25
};

class Ball {
    constructor() {
        this.x = FIELD.width / 2;
        this.y = FIELD.height / 2;
        this.z = 0;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.spinX = 0;
        this.spinY = 0;
        this.radius = 8;
        this.frictionGround = 0.982;
        this.frictionAir = 0.994;
        this.gravity = 0.35;
        this.bounceRestitution = 0.68;
        this.carrier = null; // Player currently possessing ball
        this.lastKickedBy = null;
        this.history = [];
        this.inGoal = false;
        this.goalTriggered = false;
        this.flamePower = 0;
    }

    reset(x = FIELD.width / 2, y = FIELD.height / 2) {
        this.x = x;
        this.y = y;
        this.z = 0;
        this.vx = 0;
        this.vy = 0;
        this.vz = 0;
        this.spinX = 0;
        this.spinY = 0;
        this.carrier = null;
        this.inGoal = false;
        this.goalTriggered = false;
        this.history = [];
        this.flamePower = 0;
    }

    kick(vx, vy, vz = 0, spin = 0, kicker = null, isPowerShot = false) {
        this.carrier = null;
        this.vx = vx;
        this.vy = vy;
        this.vz = vz;
        this.spinX = -vy * spin * 0.15;
        this.spinY = vx * spin * 0.15;
        this.lastKickedBy = kicker;
        const totalSpeed = Math.hypot(vx, vy, vz);
        this.flamePower = isPowerShot || totalSpeed > 17 ? 1.0 : (totalSpeed > 13 ? 0.5 : 0);

        if (window.soundEngine) {
            window.soundEngine.playKick(Math.min(1.0, totalSpeed / 20));
        }
    }

    update() {
        // Record trail history
        const speed = Math.hypot(this.vx, this.vy);
        if (speed > 4 || this.z > 2) {
            this.history.unshift({ x: this.x, y: this.y, z: this.z, flame: this.flamePower });
            if (this.history.length > 15) this.history.pop();
        } else {
            this.history.pop();
        }

        if (this.flamePower > 0) {
            this.flamePower = Math.max(0, this.flamePower - 0.015);
        }

        // If carried by a player, ball adheres slightly in front of carrier
        if (this.carrier) {
            const dribbleDist = 12;
            const targetX = this.carrier.x + Math.cos(this.carrier.angle) * dribbleDist;
            const targetY = this.carrier.y + Math.sin(this.carrier.angle) * dribbleDist;
            this.x += (targetX - this.x) * 0.45;
            this.y += (targetY - this.y) * 0.45;
            this.z = 0;
            this.vx = this.carrier.vx;
            this.vy = this.carrier.vy;
            this.vz = 0;
            return;
        }

        // Apply Magnus spin effect in flight
        if (this.z > 0) {
            this.vx += this.spinY * 0.04;
            this.vy -= this.spinX * 0.04;
            this.spinX *= 0.98;
            this.spinY *= 0.98;
        }

        // Movement
        this.x += this.vx;
        this.y += this.vy;
        this.z += this.vz;

        // Vertical physics (gravity and ground bounce)
        if (this.z > 0) {
            this.vz -= this.gravity;
            this.vx *= this.frictionAir;
            this.vy *= this.frictionAir;
        } else {
            this.z = 0;
            if (Math.abs(this.vz) > 0.8) {
                this.vz = -this.vz * this.bounceRestitution;
                // Grass bounce friction
                this.vx *= 0.88;
                this.vy *= 0.88;
            } else {
                this.vz = 0;
                this.vx *= this.frictionGround;
                this.vy *= this.frictionGround;
            }
        }

        // Check Goalposts and crossbars
        this.checkWoodwork();

        // Check Net collisions inside goals
        this.checkNet();

        // Out of bounds pitch boundary clamp if not in goal
        this.checkPitchBounds();
    }

    checkWoodwork() {
        const topY = (FIELD.height - FIELD.goalWidth) / 2;
        const botY = (FIELD.height + FIELD.goalWidth) / 2;
        const posts = [
            { x: 0, y: topY },
            { x: 0, y: botY },
            { x: FIELD.width, y: topY },
            { x: FIELD.width, y: botY }
        ];

        posts.forEach(post => {
            const dx = this.x - post.x;
            const dy = this.y - post.y;
            const dist = Math.hypot(dx, dy);
            const postRadius = 6;

            if (dist < this.radius + postRadius) {
                // If within goal height, hit the post!
                if (this.z <= FIELD.goalHeight + 5) {
                    const angle = Math.atan2(dy, dx);
                    const speed = Math.hypot(this.vx, this.vy) * 0.85;
                    this.vx = Math.cos(angle) * Math.max(speed, 6);
                    this.vy = Math.sin(angle) * Math.max(speed, 6);
                    this.x = post.x + Math.cos(angle) * (this.radius + postRadius + 1);
                    this.y = post.y + Math.sin(angle) * (this.radius + postRadius + 1);

                    if (window.soundEngine) window.soundEngine.playPostHit();
                    if (window.gameInstance) window.gameInstance.triggerShake(14, 'NA TRAVE!');
                }
            }
        });

        // Crossbar check
        if (this.z >= FIELD.goalHeight - 4 && this.z <= FIELD.goalHeight + 10) {
            // Left crossbar line
            if (Math.abs(this.x) < 8 && this.y >= topY && this.y <= botY) {
                this.vz = -Math.abs(this.vz) * 0.8;
                this.vx = Math.abs(this.vx) * 0.85;
                if (window.soundEngine) window.soundEngine.playPostHit();
                if (window.gameInstance) window.gameInstance.triggerShake(14, 'NO TRAVESSÃO!');
            }
            // Right crossbar line
            if (Math.abs(this.x - FIELD.width) < 8 && this.y >= topY && this.y <= botY) {
                this.vz = -Math.abs(this.vz) * 0.8;
                this.vx = -Math.abs(this.vx) * 0.85;
                if (window.soundEngine) window.soundEngine.playPostHit();
                if (window.gameInstance) window.gameInstance.triggerShake(14, 'NO TRAVESSÃO!');
            }
        }
    }

    checkNet() {
        const topY = (FIELD.height - FIELD.goalWidth) / 2;
        const botY = (FIELD.height + FIELD.goalWidth) / 2;

        // Inside Left Goal
        if (this.x < 0 && this.y > topY && this.y < botY) {
            this.inGoal = true;
            if (this.x < -FIELD.goalDepth + 10) {
                this.x = -FIELD.goalDepth + 10;
                this.vx = -this.vx * 0.2;
                this.vy *= 0.5;
                if (window.soundEngine) window.soundEngine.playNet();
            }
            // Side nets
            if (this.y < topY + 8) {
                this.y = topY + 8;
                this.vy = -this.vy * 0.3;
            } else if (this.y > botY - 8) {
                this.y = botY - 8;
                this.vy = -this.vy * 0.3;
            }
            // Net friction
            this.vx *= 0.85;
            this.vy *= 0.85;
        }
        // Inside Right Goal
        else if (this.x > FIELD.width && this.y > topY && this.y < botY) {
            this.inGoal = true;
            if (this.x > FIELD.width + FIELD.goalDepth - 10) {
                this.x = FIELD.width + FIELD.goalDepth - 10;
                this.vx = -this.vx * 0.2;
                this.vy *= 0.5;
                if (window.soundEngine) window.soundEngine.playNet();
            }
            // Side nets
            if (this.y < topY + 8) {
                this.y = topY + 8;
                this.vy = -this.vy * 0.3;
            } else if (this.y > botY - 8) {
                this.y = botY - 8;
                this.vy = -this.vy * 0.3;
            }
            // Net friction
            this.vx *= 0.85;
            this.vy *= 0.85;
        } else {
            this.inGoal = false;
        }
    }

    checkPitchBounds() {
        // If outside goals and goes past baseline or sidelines
        const topY = (FIELD.height - FIELD.goalWidth) / 2;
        const botY = (FIELD.height + FIELD.goalWidth) / 2;

        // Side lines (top / bottom)
        if (this.y < 0) {
            this.y = 0;
            this.vy = -this.vy * 0.4;
        } else if (this.y > FIELD.height) {
            this.y = FIELD.height;
            this.vy = -this.vy * 0.4;
        }

        // Goal lines outside the goal posts
        if (this.x < 0 && (this.y <= topY || this.y >= botY)) {
            this.x = 0;
            this.vx = -this.vx * 0.5;
        } else if (this.x > FIELD.width && (this.y <= topY || this.y >= botY)) {
            this.x = FIELD.width;
            this.vx = -this.vx * 0.5;
        }
    }
}

window.FIELD = FIELD;
window.Ball = Ball;
