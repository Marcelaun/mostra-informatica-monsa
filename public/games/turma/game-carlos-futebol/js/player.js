// Player Entity and Artificial Intelligence System
class Player {
    constructor(teamType, teamData, playerData, index, isHomeSide) {
        this.teamType = teamType; // 'home' or 'away'
        this.teamData = teamData;
        this.playerData = playerData;
        this.index = index; // 0=GK, 1=DF, 2=DF, 3=MF, 4=FW
        this.isHomeSide = isHomeSide; // true if defending left goal, attacking right goal

        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.angle = 0;
        this.radius = 14;

        // Stats
        this.baseSpeed = 3.6 + (playerData.speed / 100) * 1.5;
        this.shotPower = 14 + (playerData.shot / 100) * 8;
        this.tackleSkill = 0.5 + (playerData.tackle / 100) * 0.45;

        // Attributes & States
        this.stamina = 100;
        this.maxStamina = 100;
        this.isUserControlled = false;
        this.state = 'IDLE'; // IDLE, RUNNING, SPRINTING, KICKING, SLIDING, DIVING, CELEBRATING, STUNNED
        this.stateTimer = 0;
        this.animFrame = 0;
        this.tackleCooldown = 0;
        this.possessionCooldown = 0;
        this.shotCharge = 0;
        this.isChargingShot = false;
        this.diveTarget = null;
        this.diveProgress = 0;

        // Base formation coordinates
        this.homeX = 0;
        this.homeY = 0;
        this.calcHomePosition();
        this.resetPosition();
    }

    calcHomePosition() {
        const fw = window.FIELD.width;
        const fh = window.FIELD.height;
        const sideDir = this.isHomeSide ? 1 : -1;
        const midX = fw / 2;

        if (this.playerData.role === 'GK') {
            this.homeX = this.isHomeSide ? 40 : fw - 40;
            this.homeY = fh / 2;
        } else if (this.index === 1) { // DF 1
            this.homeX = midX - sideDir * 320;
            this.homeY = fh / 2 - 140;
        } else if (this.index === 2) { // DF 2
            this.homeX = midX - sideDir * 320;
            this.homeY = fh / 2 + 140;
        } else if (this.index === 3) { // MF
            this.homeX = midX - sideDir * 120;
            this.homeY = fh / 2;
        } else if (this.index === 4) { // FW
            this.homeX = midX + sideDir * 140;
            this.homeY = fh / 2;
        }
    }

    resetPosition() {
        this.x = this.homeX;
        this.y = this.homeY;
        this.vx = 0;
        this.vy = 0;
        this.angle = this.isHomeSide ? 0 : Math.PI;
        this.state = 'IDLE';
        this.stateTimer = 0;
        this.stamina = 100;
        this.shotCharge = 0;
        this.isChargingShot = false;
        this.tackleCooldown = 0;
        this.possessionCooldown = 0;
    }

    update(ball, match) {
        this.animFrame += 0.2;
        if (this.tackleCooldown > 0) this.tackleCooldown--;
        if (this.possessionCooldown > 0) this.possessionCooldown--;

        // Regenerate stamina slowly
        if (this.state !== 'SPRINTING') {
            this.stamina = Math.min(this.maxStamina, this.stamina + 0.18);
        }

        // Action timer countdown
        if (this.stateTimer > 0) {
            this.stateTimer--;
            if (this.stateTimer <= 0) {
                if (this.state === 'SLIDING' || this.state === 'DIVING' || this.state === 'KICKING' || this.state === 'STUNNED') {
                    this.state = 'IDLE';
                }
            }
        }

        // Handle active states with special movement
        if (this.state === 'SLIDING') {
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.88;
            this.vy *= 0.88;
            this.checkSlideTackle(ball, match);
            this.clampToPitch();
            return;
        }

        if (this.state === 'DIVING') {
            if (this.diveTarget) {
                this.x += (this.diveTarget.x - this.x) * 0.2;
                this.y += (this.diveTarget.y - this.y) * 0.2;
                this.checkGkInterception(ball, match);
            }
            this.clampToPitch();
            return;
        }

        if (this.state === 'STUNNED') {
            this.vx *= 0.8;
            this.vy *= 0.8;
            this.x += this.vx;
            this.y += this.vy;
            return;
        }

        // Normal movement & AI
        if (this.isUserControlled) {
            this.handleUserMovement(ball, match);
        } else {
            this.handleAI(ball, match);
        }

        this.x += this.vx;
        this.y += this.vy;

        // Apply friction
        this.vx *= 0.75;
        this.vy *= 0.75;

        // Dribble / Ball pickup check
        if (ball.carrier === this) {
            this.angle = Math.atan2(this.vy || Math.sin(this.angle), this.vx || Math.cos(this.angle));
        } else if (this.possessionCooldown <= 0 && ball.z < 18 && !ball.inGoal) {
            const distToBall = Math.hypot(this.x - ball.x, this.y - ball.y);
            if (distToBall < this.radius + 12) {
                if (!ball.carrier) {
                    ball.carrier = this;
                    this.possessionCooldown = 15;
                }
            }
        }

        this.clampToPitch();
    }

    handleUserMovement(ball, match) {
        const input = match.input;
        let moveX = 0;
        let moveY = 0;

        if (input.up) moveY -= 1;
        if (input.down) moveY += 1;
        if (input.left) moveX -= 1;
        if (input.right) moveX += 1;

        if (input.joystickActive) {
            moveX = input.joystickX;
            moveY = input.joystickY;
        }

        const len = Math.hypot(moveX, moveY);
        let currentSpeed = this.baseSpeed;

        if (len > 0.05) {
            let normalizedX = moveX / (len > 1 ? len : 1);
            let normalizedY = moveY / (len > 1 ? len : 1);

            // Sprint
            if (input.sprint && this.stamina > 8) {
                currentSpeed *= 1.48;
                this.stamina = Math.max(0, this.stamina - 0.55);
                this.state = 'SPRINTING';
            } else {
                this.state = 'RUNNING';
            }

            this.vx = normalizedX * currentSpeed;
            this.vy = normalizedY * currentSpeed;
            this.angle = Math.atan2(normalizedY, normalizedX);
        } else {
            this.state = 'IDLE';
        }

        // Shot Charging
        if (ball.carrier === this) {
            if (input.shoot) {
                this.isChargingShot = true;
                this.shotCharge = Math.min(1.0, this.shotCharge + 0.035);
            } else if (this.isChargingShot) {
                // Shoot on release!
                this.executeShot(ball, match, this.shotCharge);
                this.isChargingShot = false;
                this.shotCharge = 0;
            } else if (input.pass) {
                this.executePass(ball, match);
            } else if (input.lob) {
                this.executeLob(ball, match);
            }
        } else {
            // Defending inputs
            this.shotCharge = 0;
            this.isChargingShot = false;
            if (input.shoot && this.tackleCooldown <= 0) {
                this.executeSlideTackle();
            } else if (input.pass) {
                // Switch to player closest to ball
                match.switchUserToClosest();
            }
        }
    }

    handleAI(ball, match) {
        if (this.playerData.role === 'GK') {
            this.handleGkAI(ball, match);
            return;
        }

        const isAttacking = (ball.carrier && ball.carrier.teamType === this.teamType) || 
                            (!ball.carrier && (this.isHomeSide ? ball.vx > 0 : ball.vx < 0));
        const opponentGoalX = this.isHomeSide ? window.FIELD.width : 0;
        const opponentGoalY = window.FIELD.height / 2;

        // If this AI player possesses the ball
        if (ball.carrier === this) {
            const distToGoal = Math.hypot(opponentGoalX - this.x, opponentGoalY - this.y);
            const goalAngle = Math.atan2(opponentGoalY - this.y, opponentGoalX - this.x);

            // If in dangerous shooting range (within 380px of goal)
            if (distToGoal < 380 && Math.random() < 0.04) {
                this.angle = goalAngle + (Math.random() - 0.5) * 0.3;
                this.executeShot(ball, match, 0.65 + Math.random() * 0.35);
                return;
            }

            // Look for passing options if pressured
            const nearestOpponent = this.getNearestOpponent(match);
            if (nearestOpponent && Math.hypot(nearestOpponent.x - this.x, nearestOpponent.y - this.y) < 70) {
                if (Math.random() < 0.08) {
                    this.executePass(ball, match);
                    return;
                }
            }

            // Otherwise dribble towards goal with slight evasion
            this.angle = goalAngle;
            this.vx = Math.cos(this.angle) * this.baseSpeed * 0.95;
            this.vy = Math.sin(this.angle) * this.baseSpeed * 0.95;
            this.state = 'RUNNING';
            return;
        }

        // Without ball
        const distToBall = Math.hypot(ball.x - this.x, ball.y - this.y);
        const myTeam = this.teamType === 'home' ? match.homePlayers : match.awayPlayers;
        const isClosestToBall = myTeam.filter(p => p.playerData.role !== 'GK')
                                      .sort((a, b) => Math.hypot(a.x - ball.x, a.y - ball.y) - Math.hypot(b.x - ball.x, b.y - ball.y))[0] === this;

        if (isClosestToBall && (!ball.carrier || ball.carrier.teamType !== this.teamType)) {
            // Chase down the ball
            const angleToBall = Math.atan2(ball.y - this.y, ball.x - this.x);
            this.angle = angleToBall;
            this.vx = Math.cos(angleToBall) * this.baseSpeed * 1.05;
            this.vy = Math.sin(angleToBall) * this.baseSpeed * 1.05;
            this.state = 'RUNNING';

            // Attempt slide tackle if close enough to opponent carrier
            if (ball.carrier && distToBall < 45 && this.tackleCooldown <= 0 && Math.random() < 0.04) {
                this.executeSlideTackle();
            }
        } else {
            // Tactical positioning based on role and ball position
            let targetX = this.homeX;
            let targetY = this.homeY;

            if (isAttacking) {
                // Shift team forward
                targetX += (this.isHomeSide ? 1 : -1) * 160;
                targetY += (ball.y - window.FIELD.height / 2) * 0.3;
            } else {
                // Drop back to defend
                targetX -= (this.isHomeSide ? 1 : -1) * 90;
                targetY += (ball.y - window.FIELD.height / 2) * 0.25;
            }

            const dx = targetX - this.x;
            const dy = targetY - this.y;
            const dist = Math.hypot(dx, dy);

            if (dist > 25) {
                const angle = Math.atan2(dy, dx);
                this.angle = angle;
                this.vx = Math.cos(angle) * this.baseSpeed * 0.75;
                this.vy = Math.sin(angle) * this.baseSpeed * 0.75;
                this.state = 'RUNNING';
            } else {
                this.state = 'IDLE';
                this.angle = this.isHomeSide ? 0 : Math.PI;
            }
        }
    }

    handleGkAI(ball, match) {
        const fw = window.FIELD.width;
        const fh = window.FIELD.height;
        const goalCenterY = fh / 2;
        const goalX = this.isHomeSide ? 25 : fw - 25;

        // Position on the goal line tracking ball Y
        const targetY = Math.max(goalCenterY - 60, Math.min(goalCenterY + 60, goalCenterY + (ball.y - goalCenterY) * 0.5));
        const dy = targetY - this.y;
        this.y += Math.sign(dy) * Math.min(Math.abs(dy), this.baseSpeed * 0.95);
        this.x = goalX;
        this.angle = this.isHomeSide ? 0 : Math.PI;

        // Goalkeeper dive logic if shot is coming towards goal!
        const isHeadingToMyGoal = this.isHomeSide ? (ball.vx < -6 && ball.x < 360) : (ball.vx > 6 && ball.x > fw - 360);
        if (isHeadingToMyGoal && this.state !== 'DIVING' && this.stateTimer <= 0) {
            // Dive if within reach
            const distY = Math.abs(ball.y - this.y);
            if (distY < 95 && Math.abs(ball.x - this.x) < 180) {
                this.state = 'DIVING';
                this.stateTimer = 35;
                this.diveTarget = { x: this.x + (this.isHomeSide ? 30 : -30), y: ball.y };
                if (window.soundEngine) window.soundEngine.playTackle();
            }
        }

        // Clear or gather loose ball if very close inside 6-yard box
        const distToBall = Math.hypot(ball.x - this.x, ball.y - this.y);
        if (distToBall < 35 && !ball.inGoal && (!ball.carrier || ball.carrier.teamType !== this.teamType)) {
            ball.carrier = null;
            // Clear ball upfield!
            const clearAngle = (this.isHomeSide ? 0 : Math.PI) + (Math.random() - 0.5) * 0.7;
            ball.kick(Math.cos(clearAngle) * 18, Math.sin(clearAngle) * 18, 5, 0, this, false);
            if (match) match.triggerPopup('DEFESAÇA!');
        }
    }

    checkGkInterception(ball, match) {
        const dist = Math.hypot(ball.x - this.x, ball.y - this.y);
        if (dist < 32 && ball.z < window.FIELD.goalHeight && !ball.inGoal) {
            ball.carrier = null;
            // Parried or caught!
            const parryAngle = (this.isHomeSide ? 0.3 : Math.PI - 0.3) * (ball.y > this.y ? 1 : -1);
            ball.kick(Math.cos(parryAngle) * 9, Math.sin(parryAngle) * 9, 2, 0, this, false);
            this.state = 'IDLE';
            if (match) match.triggerPopup('ESPALMA O GOLEIRO!');
        }
    }

    executeShot(ball, match, powerRatio = 0.8) {
        if (ball.carrier !== this) return;
        ball.carrier = null;

        const opponentGoalX = this.isHomeSide ? window.FIELD.width : 0;
        const opponentGoalY = window.FIELD.height / 2;

        // Aim towards corners of goal
        let targetY = opponentGoalY + (Math.random() > 0.5 ? 55 : -55);
        if (this.isUserControlled && match.input) {
            if (match.input.up) targetY -= 65;
            if (match.input.down) targetY += 65;
        }

        const angleToGoal = Math.atan2(targetY - this.y, opponentGoalX - this.x);
        const power = this.shotPower * Math.max(0.4, powerRatio);
        const isScreamer = powerRatio > 0.85;

        // Elevation based on charge
        const vz = powerRatio > 0.5 ? 2.5 + powerRatio * 4.5 : 0.5;
        const spin = (Math.random() - 0.5) * 1.5;

        ball.kick(Math.cos(angleToGoal) * power, Math.sin(angleToGoal) * power, vz, spin, this, isScreamer);
        this.state = 'KICKING';
        this.stateTimer = 14;

        if (isScreamer) {
            match.triggerPopup('BOMBA!');
        }
    }

    executePass(ball, match) {
        if (ball.carrier !== this) return;
        const myTeam = this.teamType === 'home' ? match.homePlayers : match.awayPlayers;
        
        // Find best teammate in front of player
        const teammates = myTeam.filter(p => p !== this && p.playerData.role !== 'GK');
        let bestTeammate = null;
        let bestScore = -999;

        teammates.forEach(tm => {
            const dx = tm.x - this.x;
            const dy = tm.y - this.y;
            const dist = Math.hypot(dx, dy);
            const angleToTm = Math.atan2(dy, dx);
            let angleDiff = Math.abs(angleToTm - this.angle);
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;

            const score = (1 - Math.abs(angleDiff) / Math.PI) * 100 - (dist * 0.1);
            if (score > bestScore) {
                bestScore = score;
                bestTeammate = tm;
            }
        });

        ball.carrier = null;
        if (bestTeammate) {
            const dx = bestTeammate.x - this.x;
            const dy = bestTeammate.y - this.y;
            const dist = Math.hypot(dx, dy);
            const passSpeed = Math.min(18, Math.max(9, dist * 0.055));
            const angle = Math.atan2(dy, dx);
            ball.kick(Math.cos(angle) * passSpeed, Math.sin(angle) * passSpeed, 0, 0, this, false);
        } else {
            ball.kick(Math.cos(this.angle) * 12, Math.sin(this.angle) * 12, 0, 0, this, false);
        }

        this.state = 'KICKING';
        this.stateTimer = 10;
        if (window.soundEngine) window.soundEngine.playPass();
    }

    executeLob(ball, match) {
        if (ball.carrier !== this) return;
        ball.carrier = null;
        const power = 13;
        ball.kick(Math.cos(this.angle) * power, Math.sin(this.angle) * power, 6.5, 0, this, false);
        this.state = 'KICKING';
        this.stateTimer = 12;
        if (window.soundEngine) window.soundEngine.playKick(0.7);
    }

    executeSlideTackle() {
        this.state = 'SLIDING';
        this.stateTimer = 22;
        this.tackleCooldown = 70;
        const slideSpeed = 8.5;
        this.vx = Math.cos(this.angle) * slideSpeed;
        this.vy = Math.sin(this.angle) * slideSpeed;
        if (window.soundEngine) window.soundEngine.playTackle();
    }

    checkSlideTackle(ball, match) {
        // Check collision with ball
        const distToBall = Math.hypot(ball.x - this.x, ball.y - this.y);
        if (distToBall < this.radius + 16) {
            ball.carrier = null;
            const knockAngle = this.angle + (Math.random() - 0.5) * 0.5;
            ball.kick(Math.cos(knockAngle) * 14, Math.sin(knockAngle) * 14, 2, 0, this, false);
            match.triggerPopup('DESARME LIMPO!');
        }

        // Check collision with opponent players
        const opponentTeam = this.teamType === 'home' ? match.awayPlayers : match.homePlayers;
        opponentTeam.forEach(opp => {
            if (opp.state !== 'STUNNED') {
                const dist = Math.hypot(opp.x - this.x, opp.y - this.y);
                if (dist < this.radius * 2 + 5) {
                    if (ball.carrier === opp) {
                        ball.carrier = null;
                        ball.kick(this.vx * 1.2, this.vy * 1.2, 2, 0, this, false);
                    }
                    opp.state = 'STUNNED';
                    opp.stateTimer = 25;
                    opp.vx = this.vx * 0.6;
                    opp.vy = this.vy * 0.6;
                }
            }
        });
    }

    getNearestOpponent(match) {
        const opponentTeam = this.teamType === 'home' ? match.awayPlayers : match.homePlayers;
        let nearest = null;
        let minDist = 9999;
        opponentTeam.forEach(opp => {
            const d = Math.hypot(opp.x - this.x, opp.y - this.y);
            if (d < minDist) {
                minDist = d;
                nearest = opp;
            }
        });
        return nearest;
    }

    clampToPitch() {
        this.x = Math.max(10, Math.min(window.FIELD.width - 10, this.x));
        this.y = Math.max(10, Math.min(window.FIELD.height - 10, this.y));
    }
}

window.Player = Player;
