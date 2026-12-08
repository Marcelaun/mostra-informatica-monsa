// 3D Kicker Character (Personagem Chutador com corrida, chute articulado e comemorações)
class KickerCharacter {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();

        this.state = 'idle'; // 'idle', 'running', 'kicking', 'celebrating', 'disappointed'
        this.animTimer = 0;
        this.runDuration = 0.32;
        this.kickDuration = 0.40;
        this.hasImpacted = false;
        this.onImpactCallback = null;

        this.initModel();
        this.scene.add(this.group);
    }

    initModel() {
        // Canarinho Brasil Kit: Yellow Jersey (#ffd600), Blue Shorts (#1e3a8a), Green Details (#00c853)
        const jerseyMat = new THREE.MeshStandardMaterial({ color: 0xffd600, roughness: 0.5 });
        const collarMat = new THREE.MeshStandardMaterial({ color: 0x00c853, roughness: 0.5 });
        const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 });
        const skinMat = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.7 });
        const sockMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
        const bootMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
        const hairMat = new THREE.MeshStandardMaterial({ color: 0x1f140e, roughness: 0.9 });

        // Torso
        const torsoGeo = new THREE.BoxGeometry(0.5, 0.62, 0.28);
        this.torso = new THREE.Mesh(torsoGeo, jerseyMat);
        this.torso.position.y = 1.25;
        this.torso.castShadow = true;
        this.group.add(this.torso);

        // Collar detail
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.29), collarMat);
        collar.position.set(0, 1.54, 0);
        this.group.add(collar);

        // Head
        const headGeo = new THREE.SphereGeometry(0.17, 16, 16);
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

        // Left Leg (Support Leg)
        this.leftLegPivot = new THREE.Group();
        this.leftLegPivot.position.set(-0.15, 0.76, 0);

        const thighGeo = new THREE.CylinderGeometry(0.08, 0.075, 0.36, 10);
        const leftThigh = new THREE.Mesh(thighGeo, skinMat);
        leftThigh.position.y = -0.18;
        leftThigh.castShadow = true;
        this.leftLegPivot.add(leftThigh);

        // Left Knee/Shin + Sock
        this.leftKneePivot = new THREE.Group();
        this.leftKneePivot.position.set(0, -0.36, 0);

        const shinGeo = new THREE.CylinderGeometry(0.075, 0.07, 0.36, 10);
        const leftShin = new THREE.Mesh(shinGeo, sockMat);
        leftShin.position.y = -0.18;
        leftShin.castShadow = true;
        this.leftKneePivot.add(leftShin);

        const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.28), bootMat);
        leftBoot.position.set(0, -0.38, 0.05);
        leftBoot.castShadow = true;
        this.leftKneePivot.add(leftBoot);

        this.leftLegPivot.add(this.leftKneePivot);
        this.group.add(this.leftLegPivot);

        // Right Leg (Kicking Leg)
        this.rightLegPivot = new THREE.Group();
        this.rightLegPivot.position.set(0.15, 0.76, 0);

        const rightThigh = new THREE.Mesh(thighGeo, skinMat);
        rightThigh.position.y = -0.18;
        rightThigh.castShadow = true;
        this.rightLegPivot.add(rightThigh);

        this.rightKneePivot = new THREE.Group();
        this.rightKneePivot.position.set(0, -0.36, 0);

        const rightShin = new THREE.Mesh(shinGeo, sockMat);
        rightShin.position.y = -0.18;
        rightShin.castShadow = true;
        this.rightKneePivot.add(rightShin);

        const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.28), bootMat);
        rightBoot.position.set(0, -0.38, 0.05);
        rightBoot.castShadow = true;
        this.rightKneePivot.add(rightBoot);

        this.rightLegPivot.add(this.rightKneePivot);
        this.group.add(this.rightLegPivot);

        // Left Arm
        this.leftArmPivot = new THREE.Group();
        this.leftArmPivot.position.set(-0.32, 1.48, 0);
        const armGeo = new THREE.CylinderGeometry(0.065, 0.06, 0.58, 10);
        const leftArm = new THREE.Mesh(armGeo, skinMat);
        leftArm.position.y = -0.28;
        leftArm.castShadow = true;
        this.leftArmPivot.add(leftArm);
        this.group.add(this.leftArmPivot);

        // Right Arm
        this.rightArmPivot = new THREE.Group();
        this.rightArmPivot.position.set(0.32, 1.48, 0);
        const rightArm = new THREE.Mesh(armGeo, skinMat);
        rightArm.position.y = -0.28;
        rightArm.castShadow = true;
        this.rightArmPivot.add(rightArm);
        this.group.add(this.rightArmPivot);
    }

    setupPosition(ballPos) {
        // Player stands 1.8m behind the ball, slightly to the left (classic right-footer run-up angle)
        this.startPos = new THREE.Vector3(ballPos.x - 0.65, 0, ballPos.z + 1.85);
        this.targetKickPos = new THREE.Vector3(ballPos.x - 0.25, 0, ballPos.z + 0.35);

        this.group.position.copy(this.startPos);
        this.group.lookAt(ballPos.x, 0, ballPos.z - 5);

        this.resetPose();
    }

    resetPose() {
        this.state = 'idle';
        this.animTimer = 0;
        this.hasImpacted = false;

        this.torso.rotation.set(0, 0, 0);
        this.head.rotation.set(0, 0, 0);
        this.leftLegPivot.rotation.set(0.1, 0, 0.1);
        this.leftKneePivot.rotation.set(0, 0, 0);
        this.rightLegPivot.rotation.set(-0.15, 0, -0.1);
        this.rightKneePivot.rotation.set(0.1, 0, 0);
        this.leftArmPivot.rotation.set(0.25, 0, 0.2);
        this.rightArmPivot.rotation.set(-0.25, 0, -0.2);
    }

    startKickSequence(onImpact) {
        if (this.state === 'running' || this.state === 'kicking') return;
        this.state = 'running';
        this.animTimer = 0;
        this.hasImpacted = false;
        this.onImpactCallback = onImpact;
    }

    celebrate() {
        this.state = 'celebrating';
        this.animTimer = 0;
    }

    disappoint() {
        this.state = 'disappointed';
        this.animTimer = 0;
    }

    update(delta) {
        const time = performance.now() * 0.005;

        if (this.state === 'idle') {
            // Athletic anticipation breathing
            const sway = Math.sin(time * 3) * 0.04;
            this.torso.position.y = 1.25 + sway * 0.4;
            this.leftArmPivot.rotation.z = 0.2 + sway * 0.5;
            this.rightArmPivot.rotation.z = -0.2 - sway * 0.5;
            this.group.position.y = 0;
        } else if (this.state === 'running') {
            this.animTimer += delta;
            const progress = Math.min(1.0, this.animTimer / this.runDuration);

            // Lerp from start position to kicking stance beside ball
            this.group.position.lerpVectors(this.startPos, this.targetKickPos, progress);

            // Sprint strides
            const strideAngle = Math.sin(progress * Math.PI * 4) * 0.8;
            this.leftLegPivot.rotation.x = strideAngle;
            this.rightLegPivot.rotation.x = -strideAngle;
            this.leftArmPivot.rotation.x = -strideAngle * 0.9;
            this.rightArmPivot.rotation.x = strideAngle * 0.9;

            if (progress >= 1.0) {
                this.state = 'kicking';
                this.animTimer = 0;
            }
        } else if (this.state === 'kicking') {
            this.animTimer += delta;
            const progress = Math.min(1.0, this.animTimer / this.kickDuration);

            if (progress < 0.45) {
                // Phase 1: Plant left foot & wind up right leg backwards
                const windup = progress / 0.45;
                this.leftLegPivot.rotation.set(0.1, 0, 0.05);
                this.leftKneePivot.rotation.set(0.2, 0, 0);

                // Right leg winds back
                this.rightLegPivot.rotation.set(-1.3 * windup, 0, -0.2 * windup);
                this.rightKneePivot.rotation.set(1.4 * windup, 0, 0);

                // Torso leans back slightly
                this.torso.rotation.x = -0.25 * windup;
                // Arms provide athletic balance
                this.leftArmPivot.rotation.set(-0.8 * windup, 0, 0.7 * windup);
                this.rightArmPivot.rotation.set(0.6 * windup, 0, -0.6 * windup);
            } else {
                // Phase 2: Explosive forward swing & kick impact
                const swing = (progress - 0.45) / 0.55;

                // Trigger ball kick impact at beginning of forward swing
                if (!this.hasImpacted && swing > 0.08) {
                    this.hasImpacted = true;
                    if (this.onImpactCallback) {
                        this.onImpactCallback();
                    }
                }

                // Leg whips forward
                const kickAngle = -1.3 + swing * 2.5; // From -1.3 to +1.2
                this.rightLegPivot.rotation.set(kickAngle, 0, 0.1);
                this.rightKneePivot.rotation.set(Math.max(0, 1.4 - swing * 2.2), 0, 0);

                // Torso follows through forward
                this.torso.rotation.x = 0.3 * swing;
                this.leftArmPivot.rotation.set(0.4 * swing, 0, 0.5);
                this.rightArmPivot.rotation.set(-0.8 * swing, 0, -0.4);
            }
        } else if (this.state === 'celebrating') {
            // Arms raised high in victory, jumping
            this.animTimer += delta;
            const jump = Math.abs(Math.sin(this.animTimer * 6)) * 0.35;
            this.group.position.y = jump;

            this.leftArmPivot.rotation.set(-2.6, 0, 0.4);
            this.rightArmPivot.rotation.set(-2.6, 0, -0.4);
            this.torso.rotation.x = -0.15;
            this.head.rotation.x = -0.3; // Looking up at the sky
        } else if (this.state === 'disappointed') {
            // Head down, hands on hips
            this.group.position.y = 0;
            this.torso.rotation.x = 0.3;
            this.head.rotation.x = 0.4;
            this.leftArmPivot.rotation.set(0.5, 0, 0.4);
            this.rightArmPivot.rotation.set(0.5, 0, -0.4);
        }
    }
}

window.KickerCharacter = KickerCharacter;
