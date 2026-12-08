// Defensive Wall of Players for Free Kick Mode (with jumping & collision)
class DefensiveWall {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.soundEngine = soundEngine;
        this.isActive = false;
        this.players = [];
        this.group = new THREE.Group();
        this.jumpTimer = 0;
        this.isJumping = false;
        this.baseY = 0;

        this.initWall();
        this.scene.add(this.group);
        this.setVisible(false);
    }

    initWall() {
        const playerCount = 4;
        const spacing = 0.68;

        // Materials for Wall players (Red away team jerseys)
        const jerseyMat = new THREE.MeshStandardMaterial({ color: 0xd32f2f, roughness: 0.5 });
        const shortsMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.7 });
        const bootMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
        const hairColors = [0x212121, 0x5d4037, 0x8d6e63, 0x1b1b1b];

        for (let i = 0; i < playerCount; i++) {
            const player = new THREE.Group();
            const posX = (i - (playerCount - 1) / 2) * spacing;
            player.position.set(posX, 0, 0);

            // Torso
            const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.65, 0.28), jerseyMat);
            torso.position.y = 1.25;
            torso.castShadow = true;
            player.add(torso);

            // Head
            const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 14), skinMat);
            head.position.y = 1.72;
            head.castShadow = true;
            player.add(head);

            // Hair
            const hairMat = new THREE.MeshStandardMaterial({ color: hairColors[i % hairColors.length] });
            const hair = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.38), hairMat);
            hair.position.set(0, 1.82, 0.02);
            player.add(hair);

            // Shorts
            const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.28), shortsMat);
            shorts.position.y = 0.84;
            shorts.castShadow = true;
            player.add(shorts);

            // Legs
            const legGeo = new THREE.CylinderGeometry(0.085, 0.08, 0.65, 10);
            const leftLeg = new THREE.Mesh(legGeo, skinMat);
            leftLeg.position.set(-0.15, 0.38, 0);
            leftLeg.castShadow = true;
            player.add(leftLeg);

            const rightLeg = new THREE.Mesh(legGeo, skinMat);
            rightLeg.position.set(0.15, 0.38, 0);
            rightLeg.castShadow = true;
            player.add(rightLeg);

            // Boots
            const bootGeo = new THREE.BoxGeometry(0.13, 0.11, 0.27);
            const leftBoot = new THREE.Mesh(bootGeo, bootMat);
            leftBoot.position.set(-0.15, 0.05, 0.04);
            leftBoot.castShadow = true;
            player.add(leftBoot);

            const rightBoot = new THREE.Mesh(bootGeo, bootMat);
            rightBoot.position.set(0.15, 0.05, 0.04);
            rightBoot.castShadow = true;
            player.add(rightBoot);

            // Arms folded defensively (classic soccer wall pose)
            const armGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.46, 10);
            const leftArm = new THREE.Mesh(armGeo, jerseyMat);
            leftArm.position.set(-0.24, 1.15, 0.12);
            leftArm.rotation.set(0.55, 0, -0.6);
            leftArm.castShadow = true;
            player.add(leftArm);

            const rightArm = new THREE.Mesh(armGeo, jerseyMat);
            rightArm.position.set(0.24, 1.15, 0.12);
            rightArm.rotation.set(0.55, 0, 0.6);
            rightArm.castShadow = true;
            player.add(rightArm);

            this.players.push(player);
            this.group.add(player);
        }
    }

    setupForFreeKick(ballPos) {
        this.isActive = true;
        this.setVisible(true);
        this.isJumping = false;
        this.jumpTimer = 0;

        // Position wall between ball and goal
        const wallZ = ballPos.z - 5.5;
        // Offset slightly to leave a corner tempting
        const wallX = ballPos.x * 0.45 + (Math.random() > 0.5 ? 0.9 : -0.9);

        this.group.position.set(wallX, 0, wallZ);
        this.group.lookAt(ballPos.x, 0, ballPos.z);
    }

    setupForPenalty(ballPos) {
        // Place wall slightly further or as training mannequins if enabled
        this.isActive = true;
        this.setVisible(true);
        this.isJumping = false;
        this.jumpTimer = 0;

        const wallZ = ballPos.z - 5.5;
        const wallX = 1.6; // Guarding one side of the goal
        this.group.position.set(wallX, 0, wallZ);
        this.group.lookAt(ballPos.x, 0, ballPos.z);
    }

    setVisible(visible) {
        this.isActive = visible;
        this.group.visible = visible;
    }

    onBallKicked() {
        if (!this.isActive) return;
        // Players jump shortly after kick
        setTimeout(() => {
            if (this.isActive) {
                this.isJumping = true;
                this.jumpTimer = 0;
            }
        }, 120);
    }

    update(delta) {
        if (!this.isActive) return;

        if (this.isJumping) {
            this.jumpTimer += delta * 4.2;
            // Parabolic jump arc
            const jumpHeight = 0.62;
            const currentY = Math.sin(Math.min(Math.PI, this.jumpTimer)) * jumpHeight;
            this.group.position.y = Math.max(0, currentY);

            if (this.jumpTimer >= Math.PI) {
                this.isJumping = false;
                this.group.position.y = 0;
            }
        }
    }

    checkBallCollision(ball) {
        if (!this.isActive) return;

        const ballPos = ball.mesh.position;
        const wallPos = this.group.position;

        // Check if ball is near the wall's Z plane
        if (Math.abs(ballPos.z - wallPos.z) < 0.65) {
            // Check bounding radius for each player
            for (let i = 0; i < this.players.length; i++) {
                const player = this.players[i];
                const playerWorldPos = new THREE.Vector3();
                player.getWorldPosition(playerWorldPos);

                const dx = ballPos.x - playerWorldPos.x;
                const dy = ballPos.y - (playerWorldPos.y + 1.15); // Center of torso

                if (Math.abs(dx) < 0.42 && Math.abs(dy) < 1.05) {
                    // Collision with wall player!
                    ball.isBlocked = true;
                    ball.isSaved = true;

                    this.soundEngine.playKick(0.8); // Body thud
                    this.soundEngine.playCrowdMiss();

                    // Rebound ball backwards toward midfield
                    ball.velocity.z = Math.abs(ball.velocity.z) * 0.45;
                    ball.velocity.x += (dx >= 0 ? 3.5 : -3.5);
                    ball.velocity.y = Math.max(2.0, Math.abs(ball.velocity.y) * 0.4);
                    ball.spin.set((Math.random() - 0.5) * 12, 0, 0);
                    return;
                }
            }
        }
    }
}

window.DefensiveWall = DefensiveWall;
