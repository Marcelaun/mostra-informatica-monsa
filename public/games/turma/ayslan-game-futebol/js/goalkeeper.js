// 3D Goalkeeper Model, Rigging, Dynamic Animations & Smart AI
class Goalkeeper {
    constructor(scene) {
        this.scene = scene;
        this.mesh = null;
        this.state = 'IDLE'; // IDLE, ANTICIPATING, DIVING, SAVED, CONCEDED
        this.animTime = 0;
        this.difficulty = 'medium'; // easy, medium, hard, legendary

        // Dive physics & animation
        this.diveTarget = new THREE.Vector3();
        this.diveProgress = 0;
        this.diveDuration = 0.55;
        this.isDiving = false;
        this.hasMadeContact = false;

        // Limbs references for procedural animations
        this.limbs = {};

        this.init();
    }

    createJerseyTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Bright neon lime / yellow goalkeeper kit
        ctx.fillStyle = '#a3e635';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Black geometric jersey accents
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(canvas.width, 0);
        ctx.lineTo(canvas.width, 100);
        ctx.lineTo(0, 50);
        ctx.fill();

        // Goalkeeper number 1 on chest and back
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 160px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('1', canvas.width / 2, canvas.height / 2 + 30);

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    createGloveTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Padded neon orange glove with white grip latex
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(16, 16, canvas.width - 32, canvas.height - 32);

        // Grip grooves
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        for (let y = 30; y < canvas.height - 30; y += 16) {
            ctx.beginPath();
            ctx.moveTo(20, y);
            ctx.lineTo(canvas.width - 20, y);
            ctx.stroke();
        }

        return new THREE.CanvasTexture(canvas);
    }

    init() {
        const gkGroup = new THREE.Group();
        this.mesh = gkGroup;
        this.mesh.position.set(0, 0, 0.4); // Stood just in front of goal line

        // Materials
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xd49b72, roughness: 0.6 });
        const jerseyMat = new THREE.MeshStandardMaterial({
            map: this.createJerseyTexture(),
            roughness: 0.5,
            metalness: 0.1
        });
        const shortsMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
        const socksMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.6 });
        const bootsMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, metalness: 0.2 });
        const gloveMat = new THREE.MeshStandardMaterial({
            map: this.createGloveTexture(),
            roughness: 0.4
        });

        // 1. Torso
        const torsoGeo = new THREE.BoxGeometry(0.75, 0.95, 0.42);
        const torso = new THREE.Mesh(torsoGeo, jerseyMat);
        torso.position.y = 1.35;
        torso.castShadow = true;
        gkGroup.add(torso);
        this.limbs.torso = torso;

        // 2. Head & Neck
        const neckGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.16, 16);
        const neck = new THREE.Mesh(neckGeo, skinMat);
        neck.position.y = 1.9;
        gkGroup.add(neck);

        const headGeo = new THREE.SphereGeometry(0.24, 24, 24);
        const head = new THREE.Mesh(headGeo, skinMat);
        head.position.y = 2.12;
        head.castShadow = true;
        gkGroup.add(head);
        this.limbs.head = head;

        // Hair / Sweatband
        const sweatbandGeo = new THREE.TorusGeometry(0.245, 0.03, 12, 24);
        const sweatbandMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
        const sweatband = new THREE.Mesh(sweatbandGeo, sweatbandMat);
        sweatband.rotation.x = Math.PI / 2;
        sweatband.position.y = 2.18;
        gkGroup.add(sweatband);

        // 3. Arms & Large Gloves
        const armGeo = new THREE.BoxGeometry(0.2, 0.65, 0.2);
        const gloveGeo = new THREE.BoxGeometry(0.32, 0.35, 0.18);

        // Left Arm Group
        const leftArmGroup = new THREE.Group();
        leftArmGroup.position.set(-0.48, 1.7, 0);
        const leftArm = new THREE.Mesh(armGeo, jerseyMat);
        leftArm.position.y = -0.32;
        leftArm.castShadow = true;
        leftArmGroup.add(leftArm);

        const leftGlove = new THREE.Mesh(gloveGeo, gloveMat);
        leftGlove.position.y = -0.72;
        leftGlove.castShadow = true;
        leftArmGroup.add(leftGlove);
        gkGroup.add(leftArmGroup);
        this.limbs.leftArm = leftArmGroup;
        this.limbs.leftGlove = leftGlove;

        // Right Arm Group
        const rightArmGroup = new THREE.Group();
        rightArmGroup.position.set(0.48, 1.7, 0);
        const rightArm = new THREE.Mesh(armGeo, jerseyMat);
        rightArm.position.y = -0.32;
        rightArm.castShadow = true;
        rightArmGroup.add(rightArm);

        const rightGlove = new THREE.Mesh(gloveGeo, gloveMat);
        rightGlove.position.y = -0.72;
        rightGlove.castShadow = true;
        rightArmGroup.add(rightGlove);
        gkGroup.add(rightArmGroup);
        this.limbs.rightArm = rightArmGroup;
        this.limbs.rightGlove = rightGlove;

        // 4. Hips & Shorts
        const shortsGeo = new THREE.BoxGeometry(0.72, 0.42, 0.4);
        const shorts = new THREE.Mesh(shortsGeo, shortsMat);
        shorts.position.y = 0.85;
        shorts.castShadow = true;
        gkGroup.add(shorts);

        // 5. Legs & Boots
        const legGeo = new THREE.BoxGeometry(0.22, 0.75, 0.22);
        const bootGeo = new THREE.BoxGeometry(0.24, 0.16, 0.36);

        // Left Leg
        const leftLegGroup = new THREE.Group();
        leftLegGroup.position.set(-0.22, 0.75, 0);
        const leftLeg = new THREE.Mesh(legGeo, socksMat);
        leftLeg.position.y = -0.37;
        leftLeg.castShadow = true;
        leftLegGroup.add(leftLeg);

        const leftBoot = new THREE.Mesh(bootGeo, bootsMat);
        leftBoot.position.set(0, -0.75, 0.06);
        leftBoot.castShadow = true;
        leftLegGroup.add(leftBoot);
        gkGroup.add(leftLegGroup);
        this.limbs.leftLeg = leftLegGroup;

        // Right Leg
        const rightLegGroup = new THREE.Group();
        rightLegGroup.position.set(0.22, 0.75, 0);
        const rightLeg = new THREE.Mesh(legGeo, socksMat);
        rightLeg.position.y = -0.37;
        rightLeg.castShadow = true;
        rightLegGroup.add(rightLeg);

        const rightBoot = new THREE.Mesh(bootGeo, bootsMat);
        rightBoot.position.set(0, -0.75, 0.06);
        rightBoot.castShadow = true;
        rightLegGroup.add(rightBoot);
        gkGroup.add(rightLegGroup);
        this.limbs.rightLeg = rightLegGroup;

        this.scene.add(this.mesh);

        // Reset poses
        this.reset();
    }

    setDifficulty(diff) {
        this.difficulty = diff;
    }

    reset() {
        this.state = 'IDLE';
        this.animTime = 0;
        this.diveProgress = 0;
        this.isDiving = false;
        this.hasMadeContact = false;

        this.mesh.position.set(0, 0, 0.4);
        this.mesh.rotation.set(0, 0, 0);
        this.limbs.torso.rotation.set(0, 0, 0);

        // Reset idle arm stance: hands held out ready
        this.limbs.leftArm.rotation.set(0.4, 0, 0.3);
        this.limbs.rightArm.rotation.set(0.4, 0, -0.3);
        this.limbs.leftLeg.rotation.set(0, 0, 0);
        this.limbs.rightLeg.rotation.set(0, 0, 0);
    }

    // AI logic deciding when and where to dive based on ball kick
    reactToShot(ball, targetX, targetY) {
        let reactionDelay = 0.12;
        let accuracy = 0.85;

        if (this.difficulty === 'easy') {
            reactionDelay = 0.22;
            accuracy = 0.60;
        } else if (this.difficulty === 'medium') {
            reactionDelay = 0.12;
            accuracy = 0.82;
        } else if (this.difficulty === 'hard') {
            reactionDelay = 0.05;
            accuracy = 0.94;
        } else if (this.difficulty === 'legendary') {
            reactionDelay = 0.02;
            accuracy = 0.98;
        }

        // Random check if AI guesses correctly or is beaten
        const guessesRight = Math.random() < accuracy;
        let finalTargetX = targetX;
        let finalTargetY = targetY;

        if (!guessesRight) {
            // Dive wrong way or hesitate!
            if (Math.random() < 0.4) {
                finalTargetX = -targetX * 0.8; // Dives opposite direction!
            } else {
                finalTargetX = targetX * 0.4; // Under-dives
            }
        }

        // Clamp dive limits within goal bounds
        finalTargetX = Math.max(-3.4, Math.min(3.4, finalTargetX));
        finalTargetY = Math.max(0.3, Math.min(2.3, finalTargetY));

        setTimeout(() => {
            if (this.state === 'IDLE' || this.state === 'ANTICIPATING') {
                this.startDive(finalTargetX, finalTargetY);
            }
        }, reactionDelay * 1000);
    }

    startDive(targetX, targetY) {
        this.state = 'DIVING';
        this.isDiving = true;
        this.diveProgress = 0;
        this.diveStartPos = this.mesh.position.clone();
        this.diveTarget.set(targetX, targetY, 0.4);

        // Dive duration: fast reflex
        this.diveDuration = 0.46;
    }

    update(deltaTime, ball) {
        this.animTime += deltaTime;

        if (this.state === 'IDLE') {
            this.animateIdle(deltaTime);
        } else if (this.state === 'DIVING') {
            this.animateDive(deltaTime);
        } else if (this.state === 'SAVED') {
            this.animateCelebrate(deltaTime);
        } else if (this.state === 'CONCEDED') {
            this.animateDisappointment(deltaTime);
        }

        // Collision check with ball while diving or in position
        if (ball && ball.isMoving && !ball.hasScored && !ball.hasBeenSaved && !this.hasMadeContact) {
            this.checkBallCollision(ball);
        }
    }

    animateIdle(deltaTime) {
        const t = this.animTime * 3.5;
        // Bouncing weight shift on toes
        this.mesh.position.y = Math.abs(Math.sin(t)) * 0.08;
        this.mesh.position.x = Math.sin(t * 0.6) * 0.15;

        // Arms ready bounce
        this.limbs.leftArm.rotation.x = 0.4 + Math.sin(t) * 0.1;
        this.limbs.rightArm.rotation.x = 0.4 + Math.sin(t) * 0.1;
        this.limbs.leftArm.rotation.z = 0.3 + Math.cos(t) * 0.08;
        this.limbs.rightArm.rotation.z = -0.3 - Math.cos(t) * 0.08;

        // Slight torso sway
        this.limbs.torso.rotation.z = Math.sin(t * 0.6) * 0.04;
    }

    animateDive(deltaTime) {
        this.diveProgress += deltaTime / this.diveDuration;
        const p = Math.min(1.0, this.diveProgress);
        // Smooth ease-out quad
        const ease = 1 - Math.pow(1 - p, 2.5);

        // Target position interpolation
        this.mesh.position.x = THREE.MathUtils.lerp(this.diveStartPos.x, this.diveTarget.x, ease);
        this.mesh.position.y = THREE.MathUtils.lerp(this.diveStartPos.y, this.diveTarget.y * 0.7, ease);

        // Body roll / tilt into dive
        const diveDir = Math.sign(this.diveTarget.x - this.diveStartPos.x) || 1;
        const diveAngle = Math.min(1.4, Math.abs(this.diveTarget.x) * 0.45) * -diveDir;

        this.mesh.rotation.z = THREE.MathUtils.lerp(0, diveAngle, ease);
        this.mesh.rotation.y = THREE.MathUtils.lerp(0, -diveDir * 0.25, ease);

        // Stretch arms and gloves towards dive direction
        if (diveDir > 0) { // Diving right
            this.limbs.rightArm.rotation.set(-0.2, 0, -1.8 * ease);
            this.limbs.leftArm.rotation.set(-0.1, 0, -1.4 * ease);
            this.limbs.rightLeg.rotation.set(0, 0, 0.4 * ease);
            this.limbs.leftLeg.rotation.set(0, 0, 0.8 * ease);
        } else { // Diving left
            this.limbs.leftArm.rotation.set(-0.2, 0, 1.8 * ease);
            this.limbs.rightArm.rotation.set(-0.1, 0, 1.4 * ease);
            this.limbs.leftLeg.rotation.set(0, 0, -0.4 * ease);
            this.limbs.rightLeg.rotation.set(0, 0, -0.8 * ease);
        }
    }

    animateCelebrate(deltaTime) {
        // Raise fists, celebrate save
        this.mesh.position.y = Math.max(0, this.mesh.position.y - deltaTime * 1.5);
        this.mesh.rotation.z *= 0.9;
        this.limbs.leftArm.rotation.set(-2.6, 0, 0.3);
        this.limbs.rightArm.rotation.set(-2.6, 0, -0.3);
    }

    animateDisappointment(deltaTime) {
        // Head down, hands on hips/head
        this.mesh.position.y = Math.max(0, this.mesh.position.y - deltaTime * 1.2);
        this.limbs.head.rotation.x = 0.5;
        this.limbs.torso.rotation.x = 0.25;
        this.limbs.leftArm.rotation.set(1.2, 0, 0.2);
        this.limbs.rightArm.rotation.set(1.2, 0, -0.2);
    }

    // Check collision between ball and goalkeeper's hands / body
    checkBallCollision(ball) {
        if (!ball || ball.position.z > 1.2 || ball.position.z < -0.2) return;

        // Obtain world coordinates of goalkeeper's gloves and torso
        const leftGlovePos = new THREE.Vector3();
        const rightGlovePos = new THREE.Vector3();
        const torsoPos = new THREE.Vector3();

        this.limbs.leftGlove.getWorldPosition(leftGlovePos);
        this.limbs.rightGlove.getWorldPosition(rightGlovePos);
        this.limbs.torso.getWorldPosition(torsoPos);

        const gloveReach = 0.38 + ball.radius;
        const torsoReach = 0.52 + ball.radius;

        const distLeft = ball.position.distanceTo(leftGlovePos);
        const distRight = ball.position.distanceTo(rightGlovePos);
        const distTorso = ball.position.distanceTo(torsoPos);

        if (distLeft < gloveReach || distRight < gloveReach || distTorso < torsoReach) {
            this.hasMadeContact = true;
            ball.hasBeenSaved = true;
            this.state = 'SAVED';

            if (window.soundFX) {
                window.soundFX.playSave();
            }

            // Deflection impulse outwards
            const hitPoint = (distLeft < gloveReach) ? leftGlovePos : (distRight < gloveReach ? rightGlovePos : torsoPos);
            const deflectDir = new THREE.Vector3().subVectors(ball.position, hitPoint).normalize();

            // Always deflect forward (positive Z) and sideways
            deflectDir.z = Math.abs(deflectDir.z) + 0.5;
            deflectDir.y += 0.3;
            deflectDir.normalize();

            const impulseSpeed = Math.max(6.0, ball.velocity.length() * 0.65);
            ball.velocity.copy(deflectDir.multiplyScalar(impulseSpeed));

            // Spin change
            ball.spin.set(Math.random() * 10 - 5, Math.random() * 10 - 5, 0);
        }
    }
}

window.Goalkeeper = Goalkeeper;
