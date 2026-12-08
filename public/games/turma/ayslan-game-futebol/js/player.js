// 3D Player / Striker Character with Full Match AI, Dribbling, Passing & Floating Name Tags
class Player {
    constructor(scene, options = {}) {
        this.scene = scene;
        this.name = options.name || 'Neymar Jr';
        this.team = options.team || 'home'; // 'home' (Brasil) or 'away' (Mexico)
        this.number = options.number || 10;
        this.isGoalkeeper = options.isGoalkeeper || false;
        this.role = options.role || 'striker'; // 'striker', 'midfielder', 'defender', 'keeper'

        this.mesh = null;
        this.state = 'IDLE'; // IDLE, RUN_UP, KICKING, FOLLOW_THROUGH, CELEBRATE, DISAPPOINTED, RUNNING, DRIBBLING
        this.animTime = 0;

        // Position & Movement physics for Full Match
        this.position = options.position ? options.position.clone() : new THREE.Vector3(-0.65, 0, 12.8);
        this.homePosition = this.position.clone(); // Tactical formation base position
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.facingAngle = options.facingAngle || 0;
        this.speed = 0;
        this.baseSpeed = 7.5;
        this.sprintSpeed = 11.5;
        this.hasBall = false;
        this.isSelected = false;

        // Selection ring and name tag
        this.selectionRing = null;
        this.nameSprite = null;

        // Kick execution parameters (for penalty mode and match mode)
        this.kickProgress = 0;
        this.kickDuration = 0.42;
        this.hasTriggeredContact = false;
        this.onContactCallback = null;

        // Stance positions for penalty mode
        this.startPos = this.position.clone();
        this.plantPos = new THREE.Vector3(-0.32, 0, 11.15);

        this.limbs = {};

        this.init();
    }

    createJerseyTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        if (this.team === 'home') {
            // Brasil: Canarinho Yellow with Green Trim
            ctx.fillStyle = '#facc15';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = '#15803d';
            ctx.fillRect(0, 0, canvas.width, 60);
            ctx.fillRect(0, 0, 36, canvas.height);
            ctx.fillRect(canvas.width - 36, 0, 36, canvas.height);

            ctx.fillStyle = '#15803d';
        } else {
            // Mexico / Opponent: Dark Navy / Electric Cyan Stripes
            ctx.fillStyle = '#0284c7';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, 0, canvas.width, 60);

            // Vertical stripes
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(120, 60, 60, canvas.height - 60);
            ctx.fillRect(330, 60, 60, canvas.height - 60);

            ctx.fillStyle = '#ffffff';
        }

        // Jersey Number
        ctx.font = 'bold 160px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.number.toString(), canvas.width / 2, canvas.height / 2 + 25);

        return new THREE.CanvasTexture(canvas);
    }

    createNameSprite() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Clean white text with dark outline for clear visibility on grass
        ctx.font = 'bold 44px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.lineWidth = 8;
        ctx.strokeText(this.name, canvas.width / 2, canvas.height / 2);

        ctx.fillStyle = '#ffffff';
        ctx.fillText(this.name, canvas.width / 2, canvas.height / 2);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMat = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthTest: false
        });

        const sprite = new THREE.Sprite(spriteMat);
        sprite.scale.set(3.2, 0.8, 1);
        sprite.position.y = 2.65; // Floating just above head
        return sprite;
    }

    createSelectionRing() {
        // Glowing white & neon-green selection ring at feet (matching reference screenshot)
        const ringGroup = new THREE.Group();

        const outerGeo = new THREE.RingGeometry(0.72, 0.96, 32);
        const outerMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.95
        });
        const outerRing = new THREE.Mesh(outerGeo, outerMat);
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.y = 0.03;
        ringGroup.add(outerRing);

        const innerGeo = new THREE.RingGeometry(0.48, 0.72, 32);
        const innerMat = new THREE.MeshBasicMaterial({
            color: 0x00f59b,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.65
        });
        const innerRing = new THREE.Mesh(innerGeo, innerMat);
        innerRing.rotation.x = -Math.PI / 2;
        innerRing.position.y = 0.025;
        ringGroup.add(innerRing);

        ringGroup.visible = false;
        return ringGroup;
    }

    init() {
        const playerGroup = new THREE.Group();
        this.mesh = playerGroup;
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = this.facingAngle;

        // Materials
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xd49b72, roughness: 0.6 });
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.8 });
        const jerseyMat = new THREE.MeshStandardMaterial({
            map: this.createJerseyTexture(),
            roughness: 0.5,
            metalness: 0.05
        });

        const shortsColor = (this.team === 'home') ? 0x1d4ed8 : 0x0f172a;
        const shortsMat = new THREE.MeshStandardMaterial({ color: shortsColor, roughness: 0.6 });
        const socksMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
        const bootsColor = (this.team === 'home') ? 0x0f172a : 0xef4444;
        const bootsMat = new THREE.MeshStandardMaterial({ color: bootsColor, roughness: 0.4, metalness: 0.2 });

        // 1. Torso
        const torsoGeo = new THREE.BoxGeometry(0.68, 0.88, 0.38);
        const torso = new THREE.Mesh(torsoGeo, jerseyMat);
        torso.position.y = 1.30;
        torso.castShadow = true;
        playerGroup.add(torso);
        this.limbs.torso = torso;

        // 2. Head & Hair
        const neckGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.14, 16);
        const neck = new THREE.Mesh(neckGeo, skinMat);
        neck.position.y = 1.80;
        playerGroup.add(neck);

        const headGeo = new THREE.SphereGeometry(0.22, 24, 24);
        const head = new THREE.Mesh(headGeo, skinMat);
        head.position.y = 2.02;
        head.castShadow = true;
        playerGroup.add(head);
        this.limbs.head = head;

        const hairGeo = new THREE.SphereGeometry(0.23, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
        const hair = new THREE.Mesh(hairGeo, hairMat);
        hair.position.set(0, 2.06, -0.01);
        playerGroup.add(hair);

        // Face eyes pointing forward towards -Z
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
        const eyeGeo = new THREE.SphereGeometry(0.038, 8, 8);
        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.08, 2.05, -0.21);
        playerGroup.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.08, 2.05, -0.21);
        playerGroup.add(rightEye);

        // 3. Arms
        const armGeo = new THREE.BoxGeometry(0.18, 0.62, 0.18);
        const handGeo = new THREE.BoxGeometry(0.14, 0.16, 0.14);

        // Left Arm Group
        const leftArmGroup = new THREE.Group();
        leftArmGroup.position.set(-0.44, 1.62, 0);
        const leftArm = new THREE.Mesh(armGeo, jerseyMat);
        leftArm.position.y = -0.30;
        leftArm.castShadow = true;
        leftArmGroup.add(leftArm);

        const leftHand = new THREE.Mesh(handGeo, skinMat);
        leftHand.position.y = -0.66;
        leftArmGroup.add(leftHand);
        playerGroup.add(leftArmGroup);
        this.limbs.leftArm = leftArmGroup;

        // Right Arm Group
        const rightArmGroup = new THREE.Group();
        rightArmGroup.position.set(0.44, 1.62, 0);
        const rightArm = new THREE.Mesh(armGeo, jerseyMat);
        rightArm.position.y = -0.30;
        rightArm.castShadow = true;
        rightArmGroup.add(rightArm);

        const rightHand = new THREE.Mesh(handGeo, skinMat);
        rightHand.position.y = -0.66;
        rightArmGroup.add(rightHand);
        playerGroup.add(rightArmGroup);
        this.limbs.rightArm = rightArmGroup;

        // 4. Hips & Shorts
        const shortsGeo = new THREE.BoxGeometry(0.66, 0.38, 0.36);
        const shorts = new THREE.Mesh(shortsGeo, shortsMat);
        shorts.position.y = 0.82;
        shorts.castShadow = true;
        playerGroup.add(shorts);

        // 5. Legs & Boots (Toes point forward in -Z direction)
        const legGeo = new THREE.BoxGeometry(0.20, 0.72, 0.20);
        const bootGeo = new THREE.BoxGeometry(0.22, 0.15, 0.34);

        // Left Leg
        const leftLegGroup = new THREE.Group();
        leftLegGroup.position.set(-0.20, 0.76, 0);
        const leftLeg = new THREE.Mesh(legGeo, socksMat);
        leftLeg.position.y = -0.36;
        leftLeg.castShadow = true;
        leftLegGroup.add(leftLeg);

        const leftBoot = new THREE.Mesh(bootGeo, bootsMat);
        leftBoot.position.set(0, -0.74, -0.06);
        leftBoot.castShadow = true;
        leftLegGroup.add(leftBoot);
        playerGroup.add(leftLegGroup);
        this.limbs.leftLeg = leftLegGroup;

        // Right Leg
        const rightLegGroup = new THREE.Group();
        rightLegGroup.position.set(0.20, 0.76, 0);
        const rightLeg = new THREE.Mesh(legGeo, socksMat);
        rightLeg.position.y = -0.36;
        rightLeg.castShadow = true;
        rightLegGroup.add(rightLeg);

        const rightBoot = new THREE.Mesh(bootGeo, bootsMat);
        rightBoot.position.set(0, -0.74, -0.06);
        rightBoot.castShadow = true;
        rightBoot.castShadow = true;
        rightLegGroup.add(rightBoot);
        playerGroup.add(rightLegGroup);
        this.limbs.rightLeg = rightLegGroup;

        // 6. Name Sprite Billboard & Selection Ring
        this.nameSprite = this.createNameSprite();
        playerGroup.add(this.nameSprite);

        this.selectionRing = this.createSelectionRing();
        playerGroup.add(this.selectionRing);

        this.scene.add(this.mesh);

        this.reset();
    }

    setSelected(selected) {
        this.isSelected = selected;
        if (this.selectionRing) {
            this.selectionRing.visible = selected;
        }
    }

    setNameVisible(visible) {
        if (this.nameSprite) {
            this.nameSprite.visible = visible;
        }
    }

    reset() {
        this.state = 'IDLE';
        this.animTime = 0;
        this.kickProgress = 0;
        this.hasTriggeredContact = false;
        this.onContactCallback = null;
        this.hasBall = false;
        this.speed = 0;

        this.mesh.position.copy(this.position);
        this.mesh.rotation.set(0, this.facingAngle, 0);
        this.limbs.torso.rotation.set(0.08, 0, 0);
        this.limbs.head.rotation.set(-0.05, 0, 0);

        this.limbs.leftArm.rotation.set(-0.25, 0, -0.2);
        this.limbs.rightArm.rotation.set(-0.25, 0, 0.2);
        this.limbs.leftLeg.rotation.set(-0.1, 0, 0);
        this.limbs.rightLeg.rotation.set(0.12, 0, 0);
    }

    // Trigger run-up and strike (for penalty mode or match shooting)
    kick(onContact) {
        this.state = 'RUN_UP';
        this.animTime = 0;
        this.kickProgress = 0;
        this.hasTriggeredContact = false;
        this.onContactCallback = onContact;
    }

    // In-place dynamic kick for Match Mode (does NOT teleport to penalty plantPos)
    matchKick(onContact) {
        this.state = 'MATCH_KICK';
        this.animTime = 0;
        this.kickProgress = 0;
        this.hasTriggeredContact = false;
        this.onContactCallback = onContact;
    }

    celebrate() {
        this.state = 'CELEBRATE';
        this.animTime = 0;
    }

    disappoint() {
        this.state = 'DISAPPOINTED';
        this.animTime = 0;
    }

    // Move player in full match mode (dx, dz = -1 to 1)
    move(dx, dz, isSprinting = false, dt = 0.016) {
        if (Math.abs(dx) > 0.05 || Math.abs(dz) > 0.05) {
            if (this.state !== 'MATCH_KICK') {
                this.state = 'RUNNING';
            }
            const targetSpeed = isSprinting ? this.sprintSpeed : this.baseSpeed;
            this.speed = THREE.MathUtils.lerp(this.speed, targetSpeed, dt * 8);

            // Compute facing direction smoothly (front of character -Z points in movement direction)
            const targetAngle = Math.atan2(-dx, -dz);
            let diff = targetAngle - this.facingAngle;
            while (diff < -Math.PI) diff += Math.PI * 2;
            while (diff > Math.PI) diff -= Math.PI * 2;
            this.facingAngle += diff * Math.min(1.0, dt * 14);
            this.mesh.rotation.y = this.facingAngle;

            // Velocity vector
            this.velocity.set(dx, 0, dz).normalize().multiplyScalar(this.speed);
            this.position.addScaledVector(this.velocity, dt);

            // Clamp inside pitch boundaries (Length 86m: [-42.5, 42.5], Width 56m: [-27.5, 27.5])
            this.position.x = Math.max(-42.5, Math.min(42.5, this.position.x));
            this.position.z = Math.max(-27.5, Math.min(27.5, this.position.z));
            this.mesh.position.set(this.position.x, this.mesh.position.y, this.position.z);
        } else {
            this.speed = THREE.MathUtils.lerp(this.speed, 0, dt * 12);
            if (this.speed < 0.2 && this.state === 'RUNNING') {
                this.state = 'IDLE';
                this.mesh.position.y = 0;
            }
            this.mesh.position.set(this.position.x, this.mesh.position.y, this.position.z);
        }
    }

    update(deltaTime) {
        this.animTime += deltaTime;

        // Selection ring pulse animation
        if (this.isSelected && this.selectionRing) {
            const scale = 1.0 + Math.sin(this.animTime * 6) * 0.06;
            this.selectionRing.scale.set(scale, scale, 1);
        }

        if (this.state === 'IDLE') {
            this.animateIdle(deltaTime);
        } else if (this.state === 'RUNNING') {
            this.animateRun(deltaTime);
        } else if (this.state === 'MATCH_KICK') {
            this.animateMatchKick(deltaTime);
        } else if (this.state === 'RUN_UP' || this.state === 'KICKING') {
            this.animateRunUpAndKick(deltaTime);
        } else if (this.state === 'FOLLOW_THROUGH') {
            this.animateFollowThrough(deltaTime);
        } else if (this.state === 'CELEBRATE') {
            this.animateCelebrate(deltaTime);
        } else if (this.state === 'DISAPPOINTED') {
            this.animateDisappoint(deltaTime);
        }
    }

    animateMatchKick(deltaTime) {
        this.kickProgress += deltaTime / 0.26;
        const p = Math.min(1.0, this.kickProgress);

        if (p < 0.35) {
            const w = p / 0.35;
            this.limbs.rightLeg.rotation.set(1.1 * w, 0, 0.1 * w); // Leg back
            this.limbs.leftLeg.rotation.set(-0.1, 0, 0);
            this.limbs.torso.rotation.set(0.12 * w, 0, -0.15 * w);
            this.limbs.leftArm.rotation.set(0.5 * w, 0, -0.4 * w);
            this.limbs.rightArm.rotation.set(-0.4 * w, 0, 0.4 * w);
        } else {
            const s = (p - 0.35) / 0.65;
            const kickAngle = THREE.MathUtils.lerp(1.1, -1.35, s); // Strike forward
            this.limbs.rightLeg.rotation.set(kickAngle, 0, 0);
            this.limbs.torso.rotation.set(-0.25, 0, -0.1);

            if (!this.hasTriggeredContact && s >= 0.25) {
                this.hasTriggeredContact = true;
                if (this.onContactCallback) this.onContactCallback();
            }
        }

        if (p >= 1.0) {
            this.state = 'IDLE';
            this.animTime = 0;
        }
    }

    animateIdle(deltaTime) {
        const t = this.animTime * 2.8;
        this.limbs.torso.position.y = 1.30 + Math.sin(t) * 0.02;
        this.limbs.head.position.y = 2.02 + Math.sin(t) * 0.02;
        this.limbs.leftArm.rotation.x = -0.25 + Math.sin(t) * 0.05;
        this.limbs.rightArm.rotation.x = -0.25 + Math.sin(t) * 0.05;
        this.limbs.leftLeg.rotation.set(-0.05, 0, 0);
        this.limbs.rightLeg.rotation.set(0.05, 0, 0);
    }

    animateRun(deltaTime) {
        const strideSpeed = Math.max(6, this.speed * 1.5);
        const t = this.animTime * strideSpeed;

        // Torso lean forward in running direction (-Z)
        this.limbs.torso.rotation.x = -0.22;

        // Alternating leg stride forward and back
        this.limbs.leftLeg.rotation.x = -Math.sin(t) * 0.75;
        this.limbs.rightLeg.rotation.x = Math.sin(t) * 0.75;

        // Opposing arm swing
        this.limbs.leftArm.rotation.x = Math.sin(t) * 0.85;
        this.limbs.rightArm.rotation.x = -Math.sin(t) * 0.85;

        // Running footstep vertical bob
        this.mesh.position.y = Math.abs(Math.sin(t)) * 0.10;
    }

    animateRunUpAndKick(deltaTime) {
        this.kickProgress += deltaTime / this.kickDuration;
        const p = Math.min(1.0, this.kickProgress);

        if (p < 0.65) {
            const runP = p / 0.65;
            this.mesh.position.lerpVectors(this.startPos, this.plantPos, runP);
            this.limbs.torso.rotation.x = 0.22;

            const runCycle = runP * Math.PI * 4;
            this.limbs.leftLeg.rotation.x = Math.sin(runCycle) * 0.65;
            this.limbs.rightLeg.rotation.x = -Math.sin(runCycle) * 0.65;
            this.limbs.leftArm.rotation.x = -Math.sin(runCycle) * 0.75;
            this.limbs.rightArm.rotation.x = Math.sin(runCycle) * 0.75;
            this.mesh.position.y = Math.abs(Math.sin(runCycle)) * 0.08;
        } else if (p < 0.85) {
            const windupP = (p - 0.65) / 0.20;
            this.mesh.position.copy(this.plantPos);
            this.mesh.position.y = 0;

            this.limbs.leftLeg.rotation.set(0.1, 0, -0.05);
            this.limbs.rightLeg.rotation.set(-1.2 * windupP, 0, 0.15 * windupP);

            this.limbs.torso.rotation.set(0.12, 0, -0.25 * windupP);
            this.limbs.leftArm.rotation.set(-0.4, 0, -0.6 * windupP);
            this.limbs.rightArm.rotation.set(0.3, 0, 0.5 * windupP);
        } else {
            const strikeP = (p - 0.85) / 0.15;
            this.mesh.position.copy(this.plantPos);

            const kickAngle = THREE.MathUtils.lerp(-1.2, 1.35, strikeP);
            this.limbs.rightLeg.rotation.set(kickAngle, 0, 0);
            this.limbs.torso.rotation.set(0.28, 0, -0.15);

            if (!this.hasTriggeredContact && strikeP >= 0.7) {
                this.hasTriggeredContact = true;
                if (this.onContactCallback) {
                    this.onContactCallback();
                }
            }
        }

        if (p >= 1.0) {
            this.state = 'FOLLOW_THROUGH';
            this.animTime = 0;
        }
    }

    animateFollowThrough(deltaTime) {
        const t = Math.min(1.0, this.animTime * 2.5);
        this.limbs.rightLeg.rotation.x = THREE.MathUtils.lerp(1.35, 0.2, t);
        this.limbs.torso.rotation.x = THREE.MathUtils.lerp(0.28, 0.08, t);
        this.limbs.leftArm.rotation.set(0.1, 0, -0.15);
        this.limbs.rightArm.rotation.set(0.1, 0, 0.15);
    }

    animateCelebrate(deltaTime) {
        const t = this.animTime * 3.5;
        this.limbs.leftArm.rotation.set(-2.8, 0, -0.4 + Math.sin(t) * 0.15);
        this.limbs.rightArm.rotation.set(-2.8, 0, 0.4 - Math.sin(t) * 0.15);
        this.mesh.position.y = Math.abs(Math.sin(t)) * 0.22;
        this.limbs.torso.rotation.set(-0.15, 0, 0);
    }

    animateDisappoint(deltaTime) {
        this.mesh.position.y = 0;
        this.limbs.torso.rotation.set(0.35, 0, 0);
        this.limbs.head.rotation.set(0.45, 0, 0);
        this.limbs.leftArm.rotation.set(-2.1, 0, 0.7);
        this.limbs.rightArm.rotation.set(-2.1, 0, -0.7);
    }

    destroy() {
        if (this.mesh && this.mesh.parent) {
            this.mesh.parent.remove(this.mesh);
        }
    }
}

window.Player = Player;
