import * as THREE from '../libs/three.module.js';
import { TextureGenerator } from './textures.js';
import { sound } from './audio.js';

export class Character {
    constructor(scene, options = {}) {
        this.scene = scene;
        this.team = options.team || 'TeamA'; // 'TeamA' or 'TeamB'
        this.isGoalkeeper = !!options.isGoalkeeper;
        this.name = options.name || (this.isGoalkeeper ? 'Goleiro' : 'Craque');
        this.number = options.number || (this.isGoalkeeper ? '1' : '10');

        this.jerseyColor = options.jerseyColor || (this.team === 'TeamA' ? '#2563eb' : '#dc2626');
        this.stripeColor = options.stripeColor || '#ffffff';
        this.skinColor = options.skinColor || '#d49b6a';
        this.hairColor = options.hairColor || '#1e1b18';

        // Gameplay state
        this.position = new THREE.Vector3(options.x || 0, 0, options.z || 0);
        this.velocity = new THREE.Vector3();
        this.facingAngle = options.facingAngle || (this.team === 'TeamA' ? 0 : Math.PI);
        this.baseSpeed = this.isGoalkeeper ? 9.5 : 10.5;
        this.sprintSpeed = 15.0;
        this.isSprinting = false;

        // Kicking & Tackling
        this.isChargingKick = false;
        this.kickCharge = 0; // 0 to 1
        this.isKickingAnim = false;
        this.kickAnimTimer = 0;

        this.isSliding = false;
        this.slideTimer = 0;
        this.slideCooldown = 0;

        // Goalkeeper dive state
        this.isDiving = false;
        this.diveTimer = 0;
        this.diveDir = 0; // -1 left, +1 right

        // Celebration state
        this.isCelebrating = false;
        this.celebrateTimer = 0;

        // Animation cycle
        this.animTime = Math.random() * 10;
        this.runCycle = 0;

        this.init();
    }

    init() {
        this.root = new THREE.Group();

        // Materials
        const skinMat = new THREE.MeshStandardMaterial({
            color: this.skinColor,
            roughness: 0.6
        });

        const hairMat = new THREE.MeshStandardMaterial({
            color: this.hairColor,
            roughness: 0.8
        });

        const jerseyTex = TextureGenerator.createJerseyTexture(
            this.jerseyColor,
            this.stripeColor,
            this.number
        );
        const jerseyMat = new THREE.MeshStandardMaterial({
            map: jerseyTex,
            roughness: 0.5
        });

        const shortsMat = new THREE.MeshStandardMaterial({
            color: this.team === 'TeamA' ? 0x1e3a8a : 0x171717,
            roughness: 0.6
        });

        const sockMat = new THREE.MeshStandardMaterial({
            color: this.stripeColor,
            roughness: 0.6
        });

        const cleatMat = new THREE.MeshStandardMaterial({
            color: 0x09090b,
            roughness: 0.3
        });

        const gloveMat = new THREE.MeshStandardMaterial({
            color: 0x10b981, // Neon green gloves
            roughness: 0.4
        });

        // Pelvis / Hips Center
        this.hips = new THREE.Group();
        this.hips.position.y = 1.05;
        this.root.add(this.hips);

        // Shorts
        const shortsGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.35, 12);
        const shortsMesh = new THREE.Mesh(shortsGeo, shortsMat);
        shortsMesh.position.y = -0.15;
        shortsMesh.castShadow = true;
        this.hips.add(shortsMesh);

        // Torso
        const torsoGeo = new THREE.BoxGeometry(0.62, 0.68, 0.35);
        this.torso = new THREE.Mesh(torsoGeo, jerseyMat);
        this.torso.position.y = 0.36;
        this.torso.castShadow = true;
        this.hips.add(this.torso);

        // Neck & Head
        this.headGroup = new THREE.Group();
        this.headGroup.position.y = 0.45;
        this.torso.add(this.headGroup);

        const headGeo = new THREE.BoxGeometry(0.34, 0.36, 0.34);
        const headMesh = new THREE.Mesh(headGeo, skinMat);
        headMesh.position.y = 0.22;
        headMesh.castShadow = true;
        this.headGroup.add(headMesh);

        // Hair
        const hairGeo = new THREE.BoxGeometry(0.36, 0.16, 0.36);
        const hairMesh = new THREE.Mesh(hairGeo, hairMat);
        hairMesh.position.y = 0.38;
        hairMesh.castShadow = true;
        this.headGroup.add(hairMesh);

        // Limbs function
        const createArm = (isLeft) => {
            const shoulder = new THREE.Group();
            shoulder.position.set(isLeft ? -0.38 : 0.38, 0.25, 0);

            // Upper arm
            const armGeo = new THREE.CylinderGeometry(0.09, 0.08, 0.34, 8);
            const armMesh = new THREE.Mesh(armGeo, skinMat);
            armMesh.position.y = -0.17;
            armMesh.castShadow = true;
            shoulder.add(armMesh);

            // Forearm & Hand/Glove
            const handGeo = this.isGoalkeeper
                ? new THREE.BoxGeometry(0.16, 0.18, 0.1) // Big Goalie Glove
                : new THREE.SphereGeometry(0.09, 8, 8);
            const handMesh = new THREE.Mesh(handGeo, this.isGoalkeeper ? gloveMat : skinMat);
            handMesh.position.y = -0.38;
            handMesh.castShadow = true;
            shoulder.add(handMesh);

            return shoulder;
        };

        this.leftArm = createArm(true);
        this.rightArm = createArm(false);
        this.torso.add(this.leftArm);
        this.torso.add(this.rightArm);

        // Legs
        const createLeg = (isLeft) => {
            const hipJoint = new THREE.Group();
            hipJoint.position.set(isLeft ? -0.17 : 0.17, -0.28, 0);

            // Upper leg (Thigh)
            const thighGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.4, 8);
            const thighMesh = new THREE.Mesh(thighGeo, skinMat);
            thighMesh.position.y = -0.2;
            thighMesh.castShadow = true;
            hipJoint.add(thighMesh);

            // Knee & Shin with Sock
            const shinGeo = new THREE.CylinderGeometry(0.1, 0.09, 0.38, 8);
            const shinMesh = new THREE.Mesh(shinGeo, sockMat);
            shinMesh.position.y = -0.52;
            shinMesh.castShadow = true;
            hipJoint.add(shinMesh);

            // Foot / Cleat
            const footGeo = new THREE.BoxGeometry(0.14, 0.1, 0.28);
            const footMesh = new THREE.Mesh(footGeo, cleatMat);
            footMesh.position.set(0, -0.74, 0.06);
            footMesh.castShadow = true;
            hipJoint.add(footMesh);

            return hipJoint;
        };

        this.leftLeg = createLeg(true);
        this.rightLeg = createLeg(false);
        this.hips.add(this.leftLeg);
        this.hips.add(this.rightLeg);

        // Ground shadow blob
        const shadowGeo = new THREE.PlaneGeometry(0.9, 0.9);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.45,
            depthWrite: false
        });
        this.shadow = new THREE.Mesh(shadowGeo, shadowMat);
        this.shadow.rotation.x = -Math.PI / 2;
        this.shadow.position.y = 0.02;
        this.scene.add(this.shadow);

        // Direction Indicator Ring (under player feet)
        const ringGeo = new THREE.RingGeometry(0.55, 0.72, 24);
        const ringMat = new THREE.MeshBasicMaterial({
            color: this.team === 'TeamA' ? 0x38bdf8 : 0xef4444,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85
        });
        this.indicatorRing = new THREE.Mesh(ringGeo, ringMat);
        this.indicatorRing.rotation.x = -Math.PI / 2;
        this.indicatorRing.position.y = 0.03;
        this.scene.add(this.indicatorRing);

        // Floating Player Indicator Cone (like FIFA/PES over player head)
        if (!this.isGoalkeeper) {
            const coneGeo = new THREE.ConeGeometry(0.22, 0.45, 4);
            const coneMat = new THREE.MeshBasicMaterial({
                color: this.team === 'TeamA' ? 0x38bdf8 : 0xef4444
            });
            this.overheadCone = new THREE.Mesh(coneGeo, coneMat);
            this.overheadCone.rotation.x = Math.PI; // Point down towards head
            this.overheadCone.position.y = 2.4;
            this.root.add(this.overheadCone);
        }

        this.scene.add(this.root);
        this.updateTransform();
    }

    resetPosition(x, z, facingAngle) {
        this.position.set(x, 0, z);
        this.velocity.set(0, 0, 0);
        this.facingAngle = facingAngle;
        this.isKickingAnim = false;
        this.isSliding = false;
        this.isDiving = false;
        this.isCelebrating = false;
        this.kickCharge = 0;
        this.updateTransform();
    }

    startSlide() {
        if (this.slideCooldown > 0 || this.isSliding || this.isGoalkeeper) return;
        this.isSliding = true;
        this.slideTimer = 0.55;
        this.slideCooldown = 1.4;

        // Slide forward impulse
        const dirX = Math.cos(this.facingAngle);
        const dirZ = Math.sin(this.facingAngle);
        this.velocity.set(dirX * 18, 0, dirZ * 18);

        sound.playSlide();
    }

    dive(direction) {
        if (this.isDiving) return;
        this.isDiving = true;
        this.diveDir = direction; // -1 or +1
        this.diveTimer = 0.75;
        sound.playCatch();
    }

    celebrate() {
        this.isCelebrating = true;
        this.celebrateTimer = 3.5;
    }

    update(dt) {
        this.animTime += dt;
        if (this.slideCooldown > 0) this.slideCooldown -= dt;

        // Handling Animations & Physics
        if (this.isCelebrating) {
            this.celebrateTimer -= dt;
            if (this.celebrateTimer <= 0) this.isCelebrating = false;
            // Jumping up and down celebration
            this.hips.position.y = 1.05 + Math.abs(Math.sin(this.animTime * 8)) * 0.6;
            this.leftArm.rotation.x = -Math.PI * 0.85 + Math.sin(this.animTime * 10) * 0.2;
            this.rightArm.rotation.x = -Math.PI * 0.85 - Math.sin(this.animTime * 10) * 0.2;
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
        } else if (this.isDiving) {
            this.diveTimer -= dt;
            if (this.diveTimer <= 0) {
                this.isDiving = false;
                this.root.rotation.z = 0;
            } else {
                // Horizontal dive leap
                const progress = 1 - (this.diveTimer / 0.75);
                const jumpH = Math.sin(progress * Math.PI) * 1.2;
                this.hips.position.y = 0.7 + jumpH;

                // Roll body to side
                this.root.rotation.z = this.diveDir * (Math.PI / 2.3);
                this.leftArm.rotation.x = -Math.PI * 0.7;
                this.rightArm.rotation.x = -Math.PI * 0.7;
            }
        } else if (this.isSliding) {
            this.slideTimer -= dt;
            if (this.slideTimer <= 0) {
                this.isSliding = false;
                this.hips.position.y = 1.05;
                this.hips.rotation.x = 0;
            } else {
                // Slide pose
                this.hips.position.y = 0.45;
                this.hips.rotation.x = -0.9;
                this.leftLeg.rotation.x = -1.2;
                this.rightLeg.rotation.x = 0.5;
                this.leftArm.rotation.x = 0.8;
                this.rightArm.rotation.x = -0.8;

                // Move with friction
                this.position.x += this.velocity.x * dt;
                this.position.z += this.velocity.z * dt;
                this.velocity.multiplyScalar(0.92);
            }
        } else {
            // Normal Movement & Running Animation
            const speed = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
            if (speed > 0.3) {
                this.facingAngle = Math.atan2(this.velocity.z, this.velocity.x);
                this.runCycle += dt * speed * 2.8;

                // Leg swing
                const swing = Math.sin(this.runCycle) * 0.75;
                this.leftLeg.rotation.x = swing;
                this.rightLeg.rotation.x = -swing;

                // Arm swing
                this.leftArm.rotation.x = -swing * 0.85;
                this.rightArm.rotation.x = swing * 0.85;

                // Body bounce
                this.hips.position.y = 1.05 + Math.abs(Math.sin(this.runCycle * 2)) * 0.08;
            } else {
                // Idle breathing
                this.hips.position.y = 1.05 + Math.sin(this.animTime * 3) * 0.02;
                this.leftLeg.rotation.x = 0;
                this.rightLeg.rotation.x = 0;
                this.leftArm.rotation.x = Math.sin(this.animTime * 2.5) * 0.05;
                this.rightArm.rotation.x = -Math.sin(this.animTime * 2.5) * 0.05;
                this.hips.rotation.x = 0;
            }

            // Kicking animation override
            if (this.isKickingAnim) {
                this.kickAnimTimer += dt;
                if (this.kickAnimTimer > 0.3) {
                    this.isKickingAnim = false;
                } else {
                    const kickSwing = Math.sin((this.kickAnimTimer / 0.3) * Math.PI) * 1.3;
                    this.rightLeg.rotation.x = -kickSwing;
                }
            }

            // Move position
            this.position.x += this.velocity.x * dt;
            this.position.z += this.velocity.z * dt;

            // Restrict bounds
            this.clampPosition();
        }

        this.updateTransform();
    }

    clampPosition() {
        // Goalkeepers stay in defensive penalty area
        if (this.isGoalkeeper) {
            if (this.team === 'TeamA') {
                this.position.x = Math.max(-31.6, Math.min(-22.0, this.position.x));
            } else {
                this.position.x = Math.max(22.0, Math.min(31.6, this.position.x));
            }
            this.position.z = Math.max(-6.5, Math.min(6.5, this.position.z));
        } else {
            // Outfield field players
            this.position.x = Math.max(-31.5, Math.min(31.5, this.position.x));
            this.position.z = Math.max(-19.5, Math.min(19.5, this.position.z));
        }
    }

    updateTransform() {
        this.root.position.copy(this.position);
        if (!this.isDiving) {
            this.root.rotation.y = -this.facingAngle + Math.PI / 2;
        }

        // Shadow follows player
        this.shadow.position.x = this.position.x;
        this.shadow.position.z = this.position.z;

        // Indicator ring follows player
        this.indicatorRing.position.x = this.position.x;
        this.indicatorRing.position.z = this.position.z;
    }
}
