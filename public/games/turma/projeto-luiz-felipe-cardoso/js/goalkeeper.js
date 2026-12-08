// 3D Goalkeeper with Articulated Limbs, Dynamic AI Dive Physics & Glove Collision
class Goalkeeper {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.soundEngine = soundEngine;

        this.initialPos = new THREE.Vector3(0, 0, -14.7); // Just on the goal line
        this.state = 'idle'; // 'idle', 'reacting', 'diving', 'saved', 'conceded'

        this.diveTarget = new THREE.Vector3();
        this.diveVelocity = new THREE.Vector3();
        this.reactionTimer = 0;
        this.reactionDelay = 0.22; // 220ms human reaction time
        this.diveProgress = 0;
        this.diveDuration = 0.85;

        this.initModel();
        this.reset();
    }

    initModel() {
        this.group = new THREE.Group();

        // Materials
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.6 });
        const jerseyMat = new THREE.MeshStandardMaterial({ color: 0x00e676, roughness: 0.5 }); // Neon Green keeper jersey
        const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
        const gloveMat = new THREE.MeshStandardMaterial({ color: 0xff3d00, roughness: 0.3 }); // Bright orange gloves
        const bootMat = new THREE.MeshStandardMaterial({ color: 0x212121, roughness: 0.4 });
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.8 });

        // Torso
        const torsoGeo = new THREE.BoxGeometry(0.55, 0.65, 0.32);
        this.torso = new THREE.Mesh(torsoGeo, jerseyMat);
        this.torso.position.y = 1.25;
        this.torso.castShadow = true;
        this.group.add(this.torso);

        // Head
        const headGeo = new THREE.SphereGeometry(0.18, 16, 16);
        this.head = new THREE.Mesh(headGeo, skinMat);
        this.head.position.set(0, 1.72, 0);
        this.head.castShadow = true;
        this.group.add(this.head);

        // Hair
        const hairGeo = new THREE.BoxGeometry(0.38, 0.12, 0.38);
        const hair = new THREE.Mesh(hairGeo, hairMat);
        hair.position.set(0, 1.83, 0.02);
        this.group.add(hair);

        // Pelvis / Shorts
        const shortsGeo = new THREE.BoxGeometry(0.52, 0.35, 0.32);
        this.shorts = new THREE.Mesh(shortsGeo, shortsMat);
        this.shorts.position.y = 0.85;
        this.shorts.castShadow = true;
        this.group.add(this.shorts);

        // Left Leg & Boot
        this.leftLegGroup = new THREE.Group();
        this.leftLegGroup.position.set(-0.16, 0.72, 0);
        const legGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.65, 12);
        const leftLeg = new THREE.Mesh(legGeo, skinMat);
        leftLeg.position.y = -0.32;
        leftLeg.castShadow = true;
        this.leftLegGroup.add(leftLeg);

        const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.28), bootMat);
        leftBoot.position.set(0, -0.66, 0.06);
        leftBoot.castShadow = true;
        this.leftLegGroup.add(leftBoot);
        this.group.add(this.leftLegGroup);

        // Right Leg & Boot
        this.rightLegGroup = new THREE.Group();
        this.rightLegGroup.position.set(0.16, 0.72, 0);
        const rightLeg = new THREE.Mesh(legGeo, skinMat);
        rightLeg.position.y = -0.32;
        rightLeg.castShadow = true;
        this.rightLegGroup.add(rightLeg);

        const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.28), bootMat);
        rightBoot.position.set(0, -0.66, 0.06);
        rightBoot.castShadow = true;
        this.rightLegGroup.add(rightBoot);
        this.group.add(this.rightLegGroup);

        // Left Arm & Glove
        this.leftArmGroup = new THREE.Group();
        this.leftArmGroup.position.set(-0.35, 1.48, 0);
        const armGeo = new THREE.CylinderGeometry(0.07, 0.065, 0.58, 12);
        const leftArm = new THREE.Mesh(armGeo, jerseyMat);
        leftArm.position.y = -0.28;
        leftArm.castShadow = true;
        this.leftArmGroup.add(leftArm);

        // Left Glove (Colllision sphere radius 0.2)
        const gloveGeo = new THREE.BoxGeometry(0.2, 0.22, 0.14);
        this.leftGlove = new THREE.Mesh(gloveGeo, gloveMat);
        this.leftGlove.position.set(0, -0.62, 0);
        this.leftGlove.castShadow = true;
        this.leftArmGroup.add(this.leftGlove);
        this.group.add(this.leftArmGroup);

        // Right Arm & Glove
        this.rightArmGroup = new THREE.Group();
        this.rightArmGroup.position.set(0.35, 1.48, 0);
        const rightArm = new THREE.Mesh(armGeo, jerseyMat);
        rightArm.position.y = -0.28;
        rightArm.castShadow = true;
        this.rightArmGroup.add(rightArm);

        this.rightGlove = new THREE.Mesh(gloveGeo, gloveMat);
        this.rightGlove.position.set(0, -0.62, 0);
        this.rightGlove.castShadow = true;
        this.rightArmGroup.add(this.rightGlove);
        this.group.add(this.rightArmGroup);

        this.scene.add(this.group);
    }

    reset() {
        this.state = 'idle';
        this.group.position.copy(this.initialPos);
        this.group.rotation.set(0, 0, 0);

        this.leftArmGroup.rotation.set(0.3, 0, 0.3);
        this.rightArmGroup.rotation.set(0.3, 0, -0.3);
        this.leftLegGroup.rotation.set(0, 0, 0);
        this.rightLegGroup.rotation.set(0, 0, 0);
        this.torso.rotation.set(0, 0, 0);

        this.diveVelocity.set(0, 0, 0);
        this.reactionTimer = 0;
        this.diveProgress = 0;
    }

    onBallKicked(ball) {
        this.state = 'reacting';
        // Randomize reaction delay slightly based on skill
        this.reactionDelay = 0.18 + Math.random() * 0.12;
        this.reactionTimer = 0;

        // Predict where the ball will arrive at z = goalZ
        this.predictBallTarget(ball);
    }

    predictBallTarget(ball) {
        const goalZ = this.initialPos.z;
        const currentPos = ball.mesh.position.clone();
        const vel = ball.velocity.clone();

        if (vel.z >= -0.1) {
            // Ball not moving toward goal
            this.diveTarget.set(0, 1.2, goalZ);
            return;
        }

        // Time to reach goal line
        const timeToGoal = Math.abs((currentPos.z - goalZ) / vel.z);

        // Basic physics prediction (with slight keeper error/hesitation)
        const predictedX = currentPos.x + vel.x * timeToGoal;
        const predictedY = Math.max(0.3, currentPos.y + vel.y * timeToGoal + 0.5 * ball.gravity * Math.pow(timeToGoal, 2));

        // If ball has huge spin (Magnus curve), the keeper might misjudge by up to 25%!
        const spinError = (ball.spin.y / 20) * (Math.random() * 0.6);
        const finalX = THREE.MathUtils.clamp(predictedX - spinError, -3.4, 3.4);
        const finalY = THREE.MathUtils.clamp(predictedY, 0.4, 2.3);

        this.diveTarget.set(finalX, finalY, goalZ + 0.2);
    }

    startDive() {
        this.state = 'diving';
        this.diveProgress = 0;

        const deltaX = this.diveTarget.x - this.group.position.x;
        const deltaY = this.diveTarget.y - 1.2;

        // Determine dive posture and velocity
        const speed = 5.5 + Math.random() * 2.0;
        this.diveVelocity.set(deltaX * speed, deltaY * speed, 0);
    }

    update(delta, ball) {
        const time = performance.now() * 0.005;

        if (this.state === 'idle') {
            // Athletic ready stance: small bounce and lateral weight shift
            const bounce = Math.sin(time * 3) * 0.05;
            this.group.position.y = bounce;
            this.group.position.x = Math.sin(time * 1.5) * 0.2;

            this.leftArmGroup.rotation.z = 0.25 + Math.sin(time * 3) * 0.06;
            this.rightArmGroup.rotation.z = -0.25 - Math.sin(time * 3) * 0.06;
            this.leftArmGroup.rotation.x = 0.35;
            this.rightArmGroup.rotation.x = 0.35;
        } else if (this.state === 'reacting') {
            this.reactionTimer += delta;
            // Tense up before jumping
            this.group.position.y = -0.1;
            if (this.reactionTimer >= this.reactionDelay) {
                this.startDive();
            }
        } else if (this.state === 'diving') {
            this.diveProgress += delta / this.diveDuration;
            const t = Math.min(1.0, this.diveProgress);

            // Interpolate toward dive target
            const targetX = this.diveTarget.x;
            const targetY = this.diveTarget.y;

            this.group.position.x = THREE.MathUtils.lerp(this.group.position.x, targetX, delta * 7.5);
            this.group.position.y = Math.max(0, THREE.MathUtils.lerp(this.group.position.y, targetY - 0.7, delta * 6.5));

            // Lean body toward dive direction
            const diveDir = Math.sign(targetX);
            const diveAngle = Math.min(1.3, Math.abs(targetX) * 0.45) * -diveDir;
            this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, diveAngle, delta * 8.0);

            // Extend arms toward target
            if (diveDir > 0) {
                // Diving to right
                this.rightArmGroup.rotation.set(-1.2, 0, -1.3);
                this.leftArmGroup.rotation.set(-1.0, 0, -0.9);
            } else if (diveDir < 0) {
                // Diving to left
                this.leftArmGroup.rotation.set(-1.2, 0, 1.3);
                this.rightArmGroup.rotation.set(-1.0, 0, 0.9);
            } else {
                // Jumping up center
                this.leftArmGroup.rotation.set(-2.2, 0, 0.3);
                this.rightArmGroup.rotation.set(-2.2, 0, -0.3);
            }
        } else if (this.state === 'saved') {
            // Celebration pose
            this.leftArmGroup.rotation.set(-2.5, 0, 0.3);
            this.rightArmGroup.rotation.set(-2.5, 0, -0.3);
            this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 0, delta * 5);
        } else if (this.state === 'conceded') {
            // Disappointment: Head down, hands on hips
            this.group.position.y = 0;
            this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, 0, delta * 5);
            this.torso.rotation.x = 0.35;
            this.leftArmGroup.rotation.set(0.5, 0, 0.4);
            this.rightArmGroup.rotation.set(0.5, 0, -0.4);
        }
    }

    checkBallCollision(ball) {
        if (this.state !== 'diving' && this.state !== 'reacting') return;

        // Glove world positions
        const leftGlovePos = new THREE.Vector3();
        this.leftGlove.getWorldPosition(leftGlovePos);

        const rightGlovePos = new THREE.Vector3();
        this.rightGlove.getWorldPosition(rightGlovePos);

        const torsoPos = new THREE.Vector3();
        this.torso.getWorldPosition(torsoPos);

        const ballPos = ball.mesh.position;
        const hitDistance = ball.radius + 0.32; // Glove catch radius
        const bodyHitDistance = ball.radius + 0.45;

        let hasIntercepted = false;
        let contactPoint = null;

        if (ballPos.distanceTo(leftGlovePos) < hitDistance) {
            hasIntercepted = true;
            contactPoint = leftGlovePos;
        } else if (ballPos.distanceTo(rightGlovePos) < hitDistance) {
            hasIntercepted = true;
            contactPoint = rightGlovePos;
        } else if (ballPos.distanceTo(torsoPos) < bodyHitDistance) {
            hasIntercepted = true;
            contactPoint = torsoPos;
        }

        if (hasIntercepted) {
            this.state = 'saved';
            ball.isSaved = true;
            this.soundEngine.playSave();
            this.soundEngine.playCrowdMiss();

            // Deflect ball forward & away with chaotic rebound impulse
            const deflectDir = ballPos.clone().sub(contactPoint).normalize();
            deflectDir.z = Math.abs(deflectDir.z) + 0.8; // Bounce back onto field
            deflectDir.y += 0.3;
            deflectDir.normalize();

            ball.velocity.copy(deflectDir.multiplyScalar(12 + Math.random() * 6));
            ball.spin.set((Math.random() - 0.5) * 15, (Math.random() - 0.5) * 15, 0);
        }
    }
}

window.Goalkeeper = Goalkeeper;
