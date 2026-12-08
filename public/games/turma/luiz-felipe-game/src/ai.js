import * as THREE from '../libs/three.module.js';

export class SoccerAI {
    constructor(difficulty = 'normal') {
        this.difficulty = difficulty; // 'easy', 'normal', 'hard'
        this.setDifficulty(difficulty);
    }

    setDifficulty(diff) {
        this.difficulty = diff;
        switch (diff) {
            case 'easy':
                this.cpuSpeedFactor = 0.78;
                this.cpuShootChance = 0.55;
                this.cpuTackleDist = 1.3;
                this.cpuReactionDelay = 0.25;
                this.gkReactionSpeed = 5.0;
                this.gkDiveRange = 2.4;
                break;
            case 'hard':
                this.cpuSpeedFactor = 1.15;
                this.cpuShootChance = 0.95;
                this.cpuTackleDist = 2.6;
                this.cpuReactionDelay = 0.05;
                this.gkReactionSpeed = 9.5;
                this.gkDiveRange = 3.8;
                break;
            case 'normal':
            default:
                this.cpuSpeedFactor = 0.95;
                this.cpuShootChance = 0.78;
                this.cpuTackleDist = 2.0;
                this.cpuReactionDelay = 0.12;
                this.gkReactionSpeed = 7.5;
                this.gkDiveRange = 3.2;
                break;
        }
    }

    // Goalkeeper AI (For both Team A and Team B)
    updateGoalkeeper(gk, ball, stadium, dt) {
        if (gk.isDiving || gk.isCelebrating) return;

        const isTeamA = gk.team === 'TeamA';
        const goalX = isTeamA ? -stadium.fieldLength / 2 : stadium.fieldLength / 2;
        const goalHalfW = stadium.goalWidth / 2; // 4m
        const targetX = goalX + (isTeamA ? 1.8 : -1.8);

        // Predict ball trajectory
        let predictedZ = ball.position.z;
        const timeToGoal = Math.abs((goalX - ball.position.x) / (ball.velocity.x || 0.001));

        if (timeToGoal > 0 && timeToGoal < 1.5) {
            // Ball is moving towards this goal
            const incoming = isTeamA ? (ball.velocity.x < -3) : (ball.velocity.x > 3);
            if (incoming) {
                predictedZ = ball.position.z + ball.velocity.z * timeToGoal;

                // Check for Dive!
                const isHeadingInGoal = Math.abs(predictedZ) < goalHalfW + 0.5;
                const distToBall = gk.position.distanceTo(ball.position);

                if (isHeadingInGoal && distToBall < this.gkDiveRange && Math.abs(predictedZ - gk.position.z) > 0.8) {
                    const diveDir = Math.sign(predictedZ - gk.position.z);
                    gk.dive(diveDir);

                    // If dive connects with ball
                    setTimeout(() => {
                        if (gk.position.distanceTo(ball.position) < 2.5) {
                            // Deflect ball outwards
                            const deflectX = isTeamA ? 14 : -14;
                            const deflectZ = (Math.random() - 0.5) * 16;
                            ball.velocity.set(deflectX, 4, deflectZ);
                        }
                    }, 180);
                    return;
                }
            }
        }

        // Clamp GK target Z within goal mouth with 0.8m safety margin
        const clampZ = Math.max(-goalHalfW + 0.6, Math.min(goalHalfW - 0.6, predictedZ));

        // Lateral tracking movement
        const dz = clampZ - gk.position.z;
        const dx = targetX - gk.position.x;

        const moveSpeed = this.gkReactionSpeed;
        gk.velocity.z = Math.abs(dz) > 0.1 ? Math.sign(dz) * Math.min(moveSpeed, Math.abs(dz) * 6) : 0;
        gk.velocity.x = Math.abs(dx) > 0.1 ? Math.sign(dx) * Math.min(moveSpeed, Math.abs(dx) * 4) : 0;

        // Facing direction: always face the ball
        gk.facingAngle = Math.atan2(ball.position.z - gk.position.z, ball.position.x - gk.position.x);

        // Goalkeeper Rush & Punch / Clear
        const distToBall = gk.position.distanceTo(ball.position);
        if (distToBall < 1.6 && ball.position.y < 2.2) {
            // Clear ball upfield with power!
            const clearDir = new THREE.Vector3(isTeamA ? 1 : -1, 0, (Math.random() - 0.5) * 0.5).normalize();
            ball.kick(clearDir, 0.85, 0.4, gk);
            gk.isKickingAnim = true;
            gk.kickAnimTimer = 0;
        }
    }

    // CPU Field Player AI (Team B - Player 2)
    updateCPUPlayer(cpu, humanPlayer, ball, stadium, dt) {
        if (cpu.isSliding || cpu.isCelebrating) return;

        const distToBall = cpu.position.distanceTo(ball.position);
        const distToHuman = cpu.position.distanceTo(humanPlayer.position);
        const targetGoalX = -stadium.fieldLength / 2; // Goal A (left)

        // Does CPU possess the ball?
        const hasPossession = distToBall < 1.35 && ball.position.y < 1.6;

        if (hasPossession) {
            // OFFENSE / ATTACK MODE
            const distToGoal = Math.abs(cpu.position.x - targetGoalX);

            // Facing the goal
            const aimZ = (Math.random() - 0.5) * 4; // aim at posts/corners
            const shootDir = new THREE.Vector3(targetGoalX - cpu.position.x, 0, aimZ - cpu.position.z).normalize();
            cpu.facingAngle = Math.atan2(shootDir.z, shootDir.x);

            // In shooting range?
            if (distToGoal < 26 && Math.random() < this.cpuShootChance) {
                // Shoot!
                const power = 0.75 + Math.random() * 0.25;
                const vertAngle = 0.15 + Math.random() * 0.25;
                ball.kick(shootDir, power, vertAngle, cpu);
                cpu.isKickingAnim = true;
                cpu.kickAnimTimer = 0;
            } else {
                // Dribble towards goal
                const dribbleSpeed = cpu.baseSpeed * this.cpuSpeedFactor * 0.95;
                cpu.velocity.x = shootDir.x * dribbleSpeed;
                cpu.velocity.z = shootDir.z * dribbleSpeed;

                // Nudge ball forward
                ball.velocity.x = shootDir.x * dribbleSpeed * 1.05;
                ball.velocity.z = shootDir.z * dribbleSpeed * 1.05;
            }
        } else {
            // DEFENSE / PURSUIT MODE
            const ballDir = new THREE.Vector3(ball.position.x - cpu.position.x, 0, ball.position.z - cpu.position.z).normalize();
            cpu.facingAngle = Math.atan2(ballDir.z, ballDir.x);

            // Tackle opportunity
            if (distToBall < this.cpuTackleDist && distToHuman < 2.0 && Math.random() < 0.05) {
                cpu.startSlide();
                // Knock ball away
                if (distToBall < 1.8) {
                    ball.velocity.set(ballDir.x * 16, 2, ballDir.z * 16);
                }
                return;
            }

            // Sprint to intercept ball
            const speed = (distToBall > 6 ? cpu.sprintSpeed : cpu.baseSpeed) * this.cpuSpeedFactor;
            cpu.velocity.x = ballDir.x * speed;
            cpu.velocity.z = ballDir.z * speed;
        }
    }
}
