// 3D Soccer Match Engine (Modo Partida Completa 3v3 Sincronizado, Placar Oficial e Chute Preciso)
class MatchPlayer {
    constructor(scene, team, role, number, startPos) {
        this.scene = scene;
        this.team = team; // 'brazil' or 'rival'
        this.role = role; // 'striker', 'midfielder', 'defender'
        this.number = number;
        this.startPos = startPos.clone();

        this.position = startPos.clone();
        this.velocity = new THREE.Vector3();
        this.facing = new THREE.Vector3(0, 0, team === 'brazil' ? -1 : 1);
        this.speed = 0;
        this.maxSpeed = team === 'brazil' ? 8.6 : 7.8;
        this.hasBall = false;
        this.isControlled = false;

        this.state = 'idle'; // 'idle', 'running', 'kicking', 'tackling'
        this.animTimer = 0;
        this.kickCooldown = 0;

        this.initModel();
        this.initMarker();
        this.scene.add(this.group);
    }

    initModel() {
        this.group = new THREE.Group();

        const isBrazil = this.team === 'brazil';
        const jerseyMat = new THREE.MeshStandardMaterial({
            color: isBrazil ? 0xffd600 : 0x0284c7,
            roughness: 0.5
        });
        const shortsMat = new THREE.MeshStandardMaterial({
            color: isBrazil ? 0x1d4ed8 : 0x1e293b,
            roughness: 0.6
        });
        const skinColors = [0xdeb887, 0xf5d0a9, 0x8d5524, 0xc68642];
        const skinMat = new THREE.MeshStandardMaterial({
            color: skinColors[(this.number + (isBrazil ? 0 : 2)) % skinColors.length],
            roughness: 0.7
        });
        const bootMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x1f140e, roughness: 0.9 });

        // Torso
        const torsoGeo = new THREE.BoxGeometry(0.5, 0.62, 0.28);
        this.torso = new THREE.Mesh(torsoGeo, jerseyMat);
        this.torso.position.y = 1.25;
        this.torso.castShadow = true;
        this.group.add(this.torso);

        // Head
        const headGeo = new THREE.SphereGeometry(0.17, 14, 14);
        this.head = new THREE.Mesh(headGeo, skinMat);
        this.head.position.set(0, 1.72, 0);
        this.head.castShadow = true;
        this.group.add(this.head);

        // Hair
        const hairGeo = new THREE.BoxGeometry(0.36, 0.12, 0.36);
        const hair = new THREE.Mesh(hairGeo, hairMat);
        hair.position.set(0, 1.83, 0.02);
        this.group.add(hair);

        // Shorts
        const shortsGeo = new THREE.BoxGeometry(0.48, 0.34, 0.28);
        this.shorts = new THREE.Mesh(shortsGeo, shortsMat);
        this.shorts.position.y = 0.85;
        this.shorts.castShadow = true;
        this.group.add(this.shorts);

        // Legs
        this.leftLeg = new THREE.Group();
        this.leftLeg.position.set(-0.15, 0.72, 0);
        const legGeo = new THREE.CylinderGeometry(0.08, 0.075, 0.62, 10);
        const leftMesh = new THREE.Mesh(legGeo, skinMat);
        leftMesh.position.y = -0.31;
        leftMesh.castShadow = true;
        this.leftLeg.add(leftMesh);

        const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.28), bootMat);
        leftBoot.position.set(0, -0.62, 0.05);
        leftBoot.castShadow = true;
        this.leftLeg.add(leftBoot);
        this.group.add(this.leftLeg);

        this.rightLeg = new THREE.Group();
        this.rightLeg.position.set(0.15, 0.72, 0);
        const rightMesh = new THREE.Mesh(legGeo, skinMat);
        rightMesh.position.y = -0.31;
        rightMesh.castShadow = true;
        this.rightLeg.add(rightMesh);

        const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.28), bootMat);
        rightBoot.position.set(0, -0.62, 0.05);
        rightBoot.castShadow = true;
        this.rightLeg.add(rightBoot);
        this.group.add(this.rightLeg);

        // Arms
        this.leftArm = new THREE.Group();
        this.leftArm.position.set(-0.32, 1.48, 0);
        const armGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.56, 10);
        const leftArmMesh = new THREE.Mesh(armGeo, skinMat);
        leftArmMesh.position.y = -0.28;
        leftArmMesh.castShadow = true;
        this.leftArm.add(leftArmMesh);
        this.group.add(this.leftArm);

        this.rightArm = new THREE.Group();
        this.rightArm.position.set(0.32, 1.48, 0);
        const rightArmMesh = new THREE.Mesh(armGeo, skinMat);
        rightArmMesh.position.y = -0.28;
        rightArmMesh.castShadow = true;
        this.rightArm.add(rightArmMesh);
        this.group.add(this.rightArm);

        this.group.position.copy(this.position);
    }

    initMarker() {
        const coneGeo = new THREE.ConeGeometry(0.24, 0.35, 4);
        const coneMat = new THREE.MeshBasicMaterial({ color: 0x00e676 });
        this.marker = new THREE.Mesh(coneGeo, coneMat);
        this.marker.rotation.x = Math.PI;
        this.marker.position.y = 2.45;
        this.marker.visible = false;
        this.group.add(this.marker);
    }

    setControlled(isControlled) {
        this.isControlled = isControlled;
        this.marker.visible = isControlled;
    }

    resetPosition() {
        this.position.copy(this.startPos);
        this.group.position.copy(this.position);
        this.velocity.set(0, 0, 0);
        this.facing.set(0, 0, this.team === 'brazil' ? -1 : 1);
        this.group.rotation.y = this.team === 'brazil' ? 0 : Math.PI;
        this.hasBall = false;
        this.state = 'idle';
        this.kickCooldown = 0;
    }

    update(delta, ball, match) {
        this.animTimer += delta;
        if (this.kickCooldown > 0) this.kickCooldown -= delta;

        // Apply movement velocity
        this.position.addScaledVector(this.velocity, delta);

        // Clamp to pitch boundaries (X: [-14, 14], Z: [-14.5, 14.5])
        this.position.x = THREE.MathUtils.clamp(this.position.x, -13.5, 13.5);
        this.position.z = THREE.MathUtils.clamp(this.position.z, -14.2, 14.2);
        this.group.position.copy(this.position);

        // Turn to face movement direction
        if (this.velocity.lengthSq() > 0.05) {
            const targetAngle = Math.atan2(this.velocity.x, this.velocity.z);
            this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, targetAngle + Math.PI, delta * 12);
            this.facing.copy(this.velocity).normalize();
            this.state = 'running';
        } else if (this.state === 'running') {
            this.state = 'idle';
        }

        // Animate limbs
        if (this.state === 'running') {
            const stride = Math.sin(this.animTimer * 14) * 0.75;
            this.leftLeg.rotation.x = stride;
            this.rightLeg.rotation.x = -stride;
            this.leftArm.rotation.x = -stride * 0.8;
            this.rightArm.rotation.x = stride * 0.8;
            this.group.position.y = Math.abs(Math.sin(this.animTimer * 14)) * 0.08;
        } else {
            this.leftLeg.rotation.set(0.1, 0, 0);
            this.rightLeg.rotation.set(-0.1, 0, 0);
            this.leftArm.rotation.set(0.2, 0, 0.2);
            this.rightArm.rotation.set(0.2, 0, -0.2);
            this.group.position.y = Math.sin(this.animTimer * 3) * 0.03;
        }

        // Floating marker bobbing
        if (this.isControlled) {
            this.marker.position.y = 2.45 + Math.sin(this.animTimer * 6) * 0.12;
            this.marker.rotation.y += delta * 3;
        }

        // Friction dampening
        this.velocity.multiplyScalar(0.85);

        // AI behavior if not controlled by human
        if (!this.isControlled) {
            this.updateAI(delta, ball, match);
        }
    }

    updateAI(delta, ball, match) {
        const ballPos = ball.mesh.position;
        const distToBall = this.position.distanceTo(ballPos);
        const myTeamHasBall = match.hasPossession(this.team);

        if (this.hasBall) {
            // Dribbling towards opponent goal (-15 for Brazil, +15 for Rival)
            const targetGoalZ = this.team === 'brazil' ? -15 : 15;
            const dirToGoal = new THREE.Vector3(0, 0, targetGoalZ).sub(this.position).normalize();

            this.velocity.addScaledVector(dirToGoal, 14 * delta);

            // Close to opponent goal: SHOOT!
            const distToGoal = Math.abs(this.position.z - targetGoalZ);
            if (distToGoal < 10.5 && this.kickCooldown <= 0) {
                const aimX = (Math.random() - 0.5) * 4.2;
                const shootTarget = new THREE.Vector3(aimX, 1.0 + Math.random() * 0.8, targetGoalZ);
                match.shootBall(this, shootTarget, 1.1);
                this.kickCooldown = 1.0;
            } else if (Math.random() < 0.02 && this.kickCooldown <= 0) {
                // Pass to open teammate
                const teammate = match.getOpenTeammate(this);
                if (teammate) {
                    match.passBall(this, teammate);
                    this.kickCooldown = 0.8;
                }
            }
        } else if (myTeamHasBall) {
            // Support attack forward
            const attackZ = this.team === 'brazil' ? -6 : 6;
            const targetPos = new THREE.Vector3(
                this.startPos.x + Math.sin(this.animTimer * 1.5) * 2.0,
                0,
                this.role === 'striker' ? attackZ : attackZ * 0.5
            );
            const moveDir = targetPos.sub(this.position).normalize();
            if (this.position.distanceTo(targetPos) > 1.2) {
                this.velocity.addScaledVector(moveDir, 10 * delta);
            }
        } else {
            // Defend & press ball
            if (distToBall < 11 || this.role === 'defender') {
                const moveDir = ballPos.clone().sub(this.position).normalize();
                this.velocity.addScaledVector(moveDir, 13 * delta);
            } else {
                const moveDir = this.startPos.clone().sub(this.position).normalize();
                if (this.position.distanceTo(this.startPos) > 1.8) {
                    this.velocity.addScaledVector(moveDir, 9 * delta);
                }
            }
        }
    }
}

// Full 3D Match Controller
class SoccerMatch {
    constructor(scene, soundEngine, uiManager) {
        this.scene = scene;
        this.soundEngine = soundEngine;
        this.uiManager = uiManager;
        this.isActive = false;

        this.scoreBrazil = 0;
        this.scoreRival = 0;
        this.matchSeconds = 0;
        this.matchMaxSeconds = 90 * 60; // 90 min match
        this.realDurationSeconds = 160;

        this.players = [];
        this.ballPossessor = null;
        this.isKickOff = true;
        this.isGoalScored = false;

        this.initPitchDecorations();
        this.initSouthGoal(); // Second goal at Z = +15
        this.initTeams();
        this.initInput();
        this.setVisible(false);
    }

    initPitchDecorations() {
        this.decorGroup = new THREE.Group();
        const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        // Center Line (Z = 0)
        const centerLine = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.12), lineMat);
        centerLine.rotation.x = -Math.PI / 2;
        centerLine.position.set(0, 0.015, 0);
        this.decorGroup.add(centerLine);

        // Center Circle
        const circleGeo = new THREE.RingGeometry(4.0, 4.14, 48);
        const centerCircle = new THREE.Mesh(circleGeo, lineMat);
        centerCircle.rotation.x = -Math.PI / 2;
        centerCircle.position.set(0, 0.015, 0);
        this.decorGroup.add(centerCircle);

        // Center Spot
        const spot = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), lineMat);
        spot.rotation.x = -Math.PI / 2;
        spot.position.set(0, 0.018, 0);
        this.decorGroup.add(spot);

        // South Penalty Box at Z = +15 (Defended by Brasil)
        const boxWidth = 18;
        const boxDepth = 7.5;
        const addLine = (w, h, x, z) => {
            const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lineMat);
            m.rotation.x = -Math.PI / 2;
            m.position.set(x, 0.015, z);
            this.decorGroup.add(m);
        };
        addLine(boxWidth, 0.12, 0, 15 - boxDepth);
        addLine(0.12, boxDepth, -boxWidth / 2, 15 - boxDepth / 2);
        addLine(0.12, boxDepth, boxWidth / 2, 15 - boxDepth / 2);

        this.scene.add(this.decorGroup);
    }

    initSouthGoal() {
        // Goal at Z = +15 (Defended by Brasil keeper, symmetrical to North Goal at Z = -15)
        this.southGoalGroup = new THREE.Group();
        const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
        const postRadius = 0.09;
        const h = 2.44;
        const halfW = 7.32 / 2;

        const leftPost = new THREE.Mesh(new THREE.CylinderGeometry(postRadius, postRadius, h, 20), postMat);
        leftPost.position.set(-halfW, h / 2, 15);
        leftPost.castShadow = true;
        this.southGoalGroup.add(leftPost);

        const rightPost = new THREE.Mesh(new THREE.CylinderGeometry(postRadius, postRadius, h, 20), postMat);
        rightPost.position.set(halfW, h / 2, 15);
        rightPost.castShadow = true;
        this.southGoalGroup.add(rightPost);

        const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(postRadius, postRadius, 7.32 + postRadius * 2, 20), postMat);
        crossbar.rotation.z = Math.PI / 2;
        crossbar.position.set(0, h, 15);
        crossbar.castShadow = true;
        this.southGoalGroup.add(crossbar);

        // Net for South Goal
        const netGeo = new THREE.PlaneGeometry(7.32, h);
        const netMat = new THREE.MeshBasicMaterial({ color: 0xcccccc, wireframe: true, transparent: true, opacity: 0.35 });
        const backNet = new THREE.Mesh(netGeo, netMat);
        backNet.position.set(0, h / 2, 16.5);
        this.southGoalGroup.add(backNet);

        // South Goalkeeper (Brasil keeper)
        this.southKeeper = new Goalkeeper(this.southGoalGroup, this.soundEngine);
        this.southKeeper.initialPos.set(0, 0, 14.8);
        this.southKeeper.group.rotation.y = Math.PI; // Look towards pitch (-Z)
        this.southKeeper.reset();

        this.scene.add(this.southGoalGroup);
    }

    initTeams() {
        // Team Brasil (Attacking North towards Z = -15)
        this.player10 = new MatchPlayer(this.scene, 'brazil', 'striker', 10, new THREE.Vector3(0, 0, -1.2));
        this.player10.setControlled(true);
        this.activePlayer = this.player10;

        this.player7 = new MatchPlayer(this.scene, 'brazil', 'midfielder', 7, new THREE.Vector3(-4.5, 0, 3.2));
        this.player5 = new MatchPlayer(this.scene, 'brazil', 'defender', 5, new THREE.Vector3(4.0, 0, 7.8));

        // Team Rival (Attacking South towards Z = +15)
        this.rival9 = new MatchPlayer(this.scene, 'rival', 'striker', 9, new THREE.Vector3(0, 0, 1.2));
        this.rival10 = new MatchPlayer(this.scene, 'rival', 'midfielder', 10, new THREE.Vector3(4.5, 0, -3.2));
        this.rival4 = new MatchPlayer(this.scene, 'rival', 'defender', 4, new THREE.Vector3(-4.0, 0, -7.8));

        this.players = [
            this.player10, this.player7, this.player5,
            this.rival9, this.rival10, this.rival4
        ];
    }

    initInput() {
        this.keys = {};
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            if (!this.isActive) return;

            // Pass: X or C
            if (e.code === 'KeyX' || e.code === 'KeyC') {
                this.triggerPlayerPass();
            }

            // Shoot: Space
            if (e.code === 'Space') {
                this.triggerPlayerShot();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    triggerPlayerPass() {
        if (!this.activePlayer) return;
        const ballPos = this.ball.mesh.position;
        const distToBall = this.activePlayer.position.distanceTo(ballPos);

        if (!this.activePlayer.hasBall && distToBall > 2.4) return;

        const teammates = this.players.filter(p => p.team === 'brazil' && p !== this.activePlayer);
        if (teammates.length === 0) return;

        let bestTeammate = teammates[0];
        let minDist = 999;
        teammates.forEach(t => {
            const dist = this.activePlayer.position.distanceTo(t.position);
            if (dist < minDist) {
                minDist = dist;
                bestTeammate = t;
            }
        });

        this.passBall(this.activePlayer, bestTeammate);
    }

    triggerPlayerShot() {
        if (!this.activePlayer) return;
        const ballPos = this.ball.mesh.position;
        const distToBall = this.activePlayer.position.distanceTo(ballPos);

        // Responsive shooting: triggers if carrying ball OR running close to ball (< 2.5m)
        if (!this.activePlayer.hasBall && distToBall > 2.5) return;

        this.activePlayer.hasBall = false;
        this.ballPossessor = null;

        // Opponent goal is at Z = -15
        const targetGoalZ = -15;

        // Aim towards corners or goal based on keys
        let aimX = 0;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            aimX = -2.6; // Left corner
        } else if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            aimX = 2.6; // Right corner
        } else {
            // Aim across keeper
            aimX = (this.activePlayer.position.x > 0 ? -2.2 : 2.2) + (Math.random() - 0.5) * 1.0;
        }

        const aimY = 0.6 + Math.random() * 1.3;
        const target = new THREE.Vector3(aimX, aimY, targetGoalZ);

        const power = 1.15;
        this.ball.kick(target, power, (aimX > 0 ? 0.25 : -0.25));
        this.soundEngine.playKick(power);
        this.activePlayer.kickCooldown = 0.6;
    }

    passBall(fromPlayer, toPlayer) {
        fromPlayer.hasBall = false;
        this.ballPossessor = null;

        const dir = toPlayer.position.clone().sub(fromPlayer.position).normalize();
        const dist = fromPlayer.position.distanceTo(toPlayer.position);
        const passSpeed = THREE.MathUtils.clamp(dist * 2.2, 13, 22);

        this.ball.isKicked = true;
        this.ball.velocity.copy(dir.multiplyScalar(passSpeed));
        this.ball.velocity.y = 0.6;
        this.soundEngine.playKick(0.7);

        if (toPlayer.team === 'brazil') {
            setTimeout(() => {
                this.switchControlledPlayer(toPlayer);
            }, 180);
        }
    }

    shootBall(player, targetPos, power) {
        player.hasBall = false;
        this.ballPossessor = null;

        this.ball.kick(targetPos, power, (Math.random() - 0.5) * 0.4);
        this.soundEngine.playKick(power);
        player.kickCooldown = 0.8;
    }

    switchControlledPlayer(newPlayer) {
        if (this.activePlayer) this.activePlayer.setControlled(false);
        this.activePlayer = newPlayer;
        this.activePlayer.setControlled(true);
    }

    hasPossession(team) {
        return this.ballPossessor && this.ballPossessor.team === team;
    }

    getOpenTeammate(fromPlayer) {
        const teammates = this.players.filter(p => p.team === fromPlayer.team && p !== fromPlayer);
        return teammates[Math.floor(Math.random() * teammates.length)];
    }

    setVisible(visible) {
        this.isActive = visible;
        if (this.decorGroup) this.decorGroup.visible = visible;
        if (this.southGoalGroup) this.southGoalGroup.visible = visible;
        if (this.players) {
            this.players.forEach(p => {
                if (p && p.group) p.group.visible = visible;
            });
        }
    }

    startMatch(ball) {
        this.ball = ball;
        this.setVisible(true);
        this.scoreBrazil = 0;
        this.scoreRival = 0;
        this.matchSeconds = 0;
        this.isGoalScored = false;
        this.resetKickOff('brazil');
        this.updateScoreHUD();
    }

    resetKickOff(kickTeam = 'brazil') {
        this.isKickOff = true;
        this.isGoalScored = false;
        this.ballPossessor = null;

        // Reset ball to center spot (0, 0)
        this.ball.resetPosition(0, 0);

        // Reset all player positions
        this.players.forEach(p => p.resetPosition());
        this.switchControlledPlayer(this.player10);

        // Hand ball to kicking team
        const kicker = kickTeam === 'brazil' ? this.player10 : this.rival9;
        this.ballPossessor = kicker;
        kicker.hasBall = true;
        this.soundEngine.playWhistle(true);
    }

    update(delta, northGoalkeeper) {
        if (!this.isActive) return;

        // Match clock
        this.matchSeconds += (delta / this.realDurationSeconds) * this.matchMaxSeconds;
        this.updateScoreHUD();

        // 1. Human Player Movement
        this.handleHumanInput(delta);

        // 2. Update all players
        this.players.forEach(p => p.update(delta, this.ball, this));

        // 3. Update South Goalkeeper (Brasil keeper)
        if (this.southKeeper) {
            this.southKeeper.update(delta, this.ball);
            if (this.ball.mesh.position.z > 6) {
                this.southKeeper.checkBallCollision(this.ball);
            }
        }

        // 4. Update North Goalkeeper (Rival keeper)
        if (northGoalkeeper && this.ball.mesh.position.z < -6) {
            northGoalkeeper.update(delta, this.ball);
            northGoalkeeper.checkBallCollision(this.ball);
        }

        // 5. Ball Dribbling & Stealing
        this.handleBallPhysicsAndPossession(delta);

        // 6. Check Match Goals
        this.checkMatchGoals();
    }

    handleHumanInput(delta) {
        if (!this.activePlayer) return;

        const moveVec = new THREE.Vector3();
        if (this.keys['KeyW'] || this.keys['ArrowUp']) moveVec.z -= 1;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) moveVec.z += 1;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveVec.x -= 1;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) moveVec.x += 1;

        if (moveVec.lengthSq() > 0) {
            moveVec.normalize();
            const isSprinting = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
            const accel = (isSprinting ? 30 : 22) * delta;
            this.activePlayer.velocity.addScaledVector(moveVec, accel);
        }
    }

    handleBallPhysicsAndPossession(delta) {
        const ballPos = this.ball.mesh.position;

        if (this.ballPossessor) {
            // Dribbling position in front of player
            const forward = this.ballPossessor.facing.clone().multiplyScalar(0.55);
            const dribblePos = this.ballPossessor.position.clone().add(forward);
            dribblePos.y = this.ball.radius;

            this.ball.mesh.position.lerp(dribblePos, delta * 18);
            this.ball.velocity.set(0, 0, 0);

            if (this.ballPossessor.velocity.lengthSq() > 0.1) {
                this.ball.mesh.rotation.x += delta * 12;
            }

            // Tackle/Steal check by opponents
            for (let i = 0; i < this.players.length; i++) {
                const other = this.players[i];
                if (other.team !== this.ballPossessor.team) {
                    const dist = other.position.distanceTo(this.ballPossessor.position);
                    if (dist < 0.95 && Math.random() < 0.04) {
                        this.ballPossessor.hasBall = false;
                        this.ballPossessor = other;
                        other.hasBall = true;
                        this.soundEngine.playKick(0.5);
                        break;
                    }
                }
            }
        } else {
            // Loose ball: closest player collects it
            for (let i = 0; i < this.players.length; i++) {
                const p = this.players[i];
                const dist = p.position.distanceTo(ballPos);
                if (dist < 0.9 && p.kickCooldown <= 0) {
                    this.ballPossessor = p;
                    p.hasBall = true;
                    this.ball.isKicked = false;
                    this.ball.velocity.set(0, 0, 0);
                    this.soundEngine.playKick(0.4);

                    if (p.team === 'brazil' && p !== this.activePlayer) {
                        this.switchControlledPlayer(p);
                    }
                    break;
                }
            }
        }
    }

    checkMatchGoals() {
        if (this.isGoalScored) return;
        const p = this.ball.mesh.position;

        // GOL DO BRASIL! (Opponent North Goal at Z = -15, width [-3.66, 3.66], height 2.44)
        if (p.z <= -14.6 && p.z >= -17.5 && Math.abs(p.x) <= 3.75 && p.y <= 2.5) {
            this.isGoalScored = true;
            this.scoreBrazil++;
            this.soundEngine.playWhistle(false);
            this.soundEngine.playCrowdGoal();
            this.uiManager.showBanner('GOOOOL DO BRASIL! 🇧🇷⚽', `BRASIL ${this.scoreBrazil} x ${this.scoreRival} RIVAL`, 'goal');
            this.updateScoreHUD();
            this.resetAfterGoal('rival');
            return;
        }

        // GOL DO RIVAL! (Brasil South Goal at Z = +15, width [-3.66, 3.66], height 2.44)
        if (p.z >= 14.6 && p.z <= 17.5 && Math.abs(p.x) <= 3.75 && p.y <= 2.5) {
            this.isGoalScored = true;
            this.scoreRival++;
            this.soundEngine.playWhistle(false);
            this.soundEngine.playCrowdMiss();
            this.uiManager.showBanner('GOL DO RIVAL! 🇦🇷', `BRASIL ${this.scoreBrazil} x ${this.scoreRival} RIVAL`, 'miss');
            this.updateScoreHUD();
            this.resetAfterGoal('brazil');
            return;
        }
    }

    resetAfterGoal(kickTeam) {
        this.ballPossessor = null;
        this.ball.velocity.set(0, 0, 0);

        setTimeout(() => {
            if (this.isActive) {
                this.resetKickOff(kickTeam);
            }
        }, 2200);
    }

    updateScoreHUD() {
        if (!this.isActive) return;

        // Update Left HUD Card (Brasil Score)
        const leftLabel = document.querySelector('.scoreboard .score-label');
        const leftVal = document.getElementById('score-val');
        if (leftLabel) leftLabel.textContent = 'BRASIL 🇧🇷';
        if (leftVal) leftVal.textContent = this.scoreBrazil;

        // Update Right HUD Card (Rival Score)
        const rightLabel = document.querySelector('.streak-card .score-label');
        const rightVal = document.getElementById('streak-val');
        if (rightLabel) rightLabel.textContent = 'RIVAL 🇦🇷';
        if (rightVal) rightVal.textContent = this.scoreRival;

        // Hide shootout round dots in Match mode
        const shotsContainer = document.getElementById('shots-indicator');
        if (shotsContainer) shotsContainer.style.display = 'none';

        // Update Center Timer
        const bannerTitle = document.querySelector('.round-title');
        if (bannerTitle) {
            const minutes = Math.floor(this.matchSeconds / 60);
            const half = minutes < 45 ? '1º TEMPO' : '2º TEMPO';
            bannerTitle.innerHTML = `⏱️ ${half} ${minutes}'`;
        }
    }
}

window.SoccerMatch = SoccerMatch;
window.MatchPlayer = MatchPlayer;
