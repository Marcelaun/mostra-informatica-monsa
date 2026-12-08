// Character Models & NPC AI for TVD 3D Game
class TVDCharacters {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.player = null;
        this.playerMesh = null;
        this.playerLimbs = {};
        this.hunters = [];
        this.townspeople = [];
        this.ghostTrails = [];
    }

    // BUILD PLAYER VAMPIRE MODEL
    createPlayerModel(characterType = 'damon') {
        const group = new THREE.Group();
        this.playerLimbs = {};

        // Color palettes based on character
        let jacketColor = 0x18181b; // Damon: black leather
        let shirtColor = 0x27272a;
        let hairColor = 0x111115;
        let pantsColor = 0x1e2025;
        let hairStyle = 'damon';

        if (characterType === 'stefan') {
            jacketColor = 0x1e3a2f; // Stefan: dark forest green vintage
            shirtColor = 0x1f2428;
            hairColor = 0x3d2817; // Stefan brown
            hairStyle = 'stefan';
        } else if (characterType === 'katherine') {
            jacketColor = 0x3b0713; // Katherine: deep velvet maroon
            shirtColor = 0x150307;
            hairColor = 0x1a120e;
            hairStyle = 'katherine';
        }

        const skinMat = new THREE.MeshStandardMaterial({
            color: 0xf5d0b5,
            roughness: 0.6,
            metalness: 0.05
        });

        const jacketMat = new THREE.MeshStandardMaterial({
            color: jacketColor,
            roughness: 0.4,
            metalness: 0.2
        });

        const pantsMat = new THREE.MeshStandardMaterial({
            color: pantsColor,
            roughness: 0.7
        });

        const bootsMat = new THREE.MeshStandardMaterial({
            color: 0x0f0f12,
            roughness: 0.3
        });

        const hairMat = new THREE.MeshStandardMaterial({
            color: hairColor,
            roughness: 0.9
        });

        // 1. Torso / Jacket
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.1, 0.45), jacketMat);
        torso.position.y = 1.35;
        torso.castShadow = true;
        group.add(torso);
        this.playerLimbs.torso = torso;

        // V-Neck / Shirt collar
        const collar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.4, 0.05), new THREE.MeshStandardMaterial({ color: shirtColor }));
        collar.position.set(0, 1.6, 0.23);
        group.add(collar);

        // 2. Head & Neck
        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.25, 8), skinMat);
        neck.position.y = 1.95;
        group.add(neck);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 2.15, 0);

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.55, 0.5), skinMat);
        head.castShadow = true;
        headGroup.add(head);

        // Hair styles
        if (hairStyle === 'damon') {
            // Textured messy dark raven hair
            const hair = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.28, 0.56), hairMat);
            hair.position.set(0, 0.22, 0);
            headGroup.add(hair);
            const bangs = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.15), hairMat);
            bangs.position.set(0, 0.16, 0.24);
            bangs.rotation.x = 0.2;
            headGroup.add(bangs);
        } else if (hairStyle === 'stefan') {
            // Hero hair swept upward
            const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.35, 0.54), hairMat);
            hair.position.set(0, 0.25, -0.02);
            hair.rotation.x = -0.15;
            headGroup.add(hair);
        } else {
            // Katherine's long curly locks flowing over shoulders
            const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.3, 0.58), hairMat);
            hairTop.position.set(0, 0.22, 0);
            headGroup.add(hairTop);
            const locksLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.2), hairMat);
            locksLeft.position.set(-0.25, -0.2, 0.1);
            const locksRight = locksLeft.clone();
            locksRight.position.x = 0.25;
            headGroup.add(locksLeft, locksRight);
        }

        // Piercing Eyes
        const eyeColor = characterType === 'damon' ? 0x38bdf8 : (characterType === 'stefan' ? 0x22c55e : 0x78350f);
        const eyeMat = new THREE.MeshBasicMaterial({ color: eyeColor });
        const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.04), eyeMat);
        eyeL.position.set(-0.13, 0.04, 0.25);
        const eyeR = eyeL.clone();
        eyeR.position.x = 0.13;
        headGroup.add(eyeL, eyeR);

        group.add(headGroup);
        this.playerLimbs.head = headGroup;

        // 3. Arms (Pivot points at shoulders)
        const armGeo = new THREE.BoxGeometry(0.24, 0.95, 0.24);
        
        // Left Arm
        const leftArmPivot = new THREE.Group();
        leftArmPivot.position.set(-0.55, 1.75, 0);
        const leftArm = new THREE.Mesh(armGeo, jacketMat);
        leftArm.position.y = -0.45;
        leftArm.castShadow = true;
        leftArmPivot.add(leftArm);

        // Hand + Daylight Ring
        const handL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.2), skinMat);
        handL.position.set(0, -0.98, 0);
        leftArmPivot.add(handL);

        // Lapis Lazuli Daylight Ring on left hand!
        const ring = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshStandardMaterial({
            color: 0x1d4ed8,
            emissive: 0x3b82f6,
            emissiveIntensity: 0.8
        }));
        ring.position.set(0.08, -0.98, 0.08);
        leftArmPivot.add(ring);

        group.add(leftArmPivot);
        this.playerLimbs.leftArm = leftArmPivot;

        // Right Arm
        const rightArmPivot = new THREE.Group();
        rightArmPivot.position.set(0.55, 1.75, 0);
        const rightArm = new THREE.Mesh(armGeo, jacketMat);
        rightArm.position.y = -0.45;
        rightArm.castShadow = true;
        rightArmPivot.add(rightArm);

        const handR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.2), skinMat);
        handR.position.set(0, -0.98, 0);
        rightArmPivot.add(handR);

        group.add(rightArmPivot);
        this.playerLimbs.rightArm = rightArmPivot;

        // 4. Legs (Pivot points at hips)
        const legGeo = new THREE.BoxGeometry(0.3, 1.0, 0.3);

        // Left Leg
        const leftLegPivot = new THREE.Group();
        leftLegPivot.position.set(-0.25, 0.85, 0);
        const leftLeg = new THREE.Mesh(legGeo, pantsMat);
        leftLeg.position.y = -0.45;
        leftLeg.castShadow = true;
        leftLegPivot.add(leftLeg);

        const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 0.42), bootsMat);
        bootL.position.set(0, -0.95, 0.05);
        leftLegPivot.add(bootL);

        group.add(leftLegPivot);
        this.playerLimbs.leftLeg = leftLegPivot;

        // Right Leg
        const rightLegPivot = new THREE.Group();
        rightLegPivot.position.set(0.25, 0.85, 0);
        const rightLeg = new THREE.Mesh(legGeo, pantsMat);
        rightLeg.position.y = -0.45;
        rightLeg.castShadow = true;
        rightLegPivot.add(rightLeg);

        const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, 0.42), bootsMat);
        bootR.position.set(0, -0.95, 0.05);
        rightLegPivot.add(bootR);

        group.add(rightLegPivot);
        this.playerLimbs.rightLeg = rightLegPivot;

        this.playerMesh = group;
        this.scene.add(group);
        return group;
    }

    // Animate Player Walk / Run / Dash
    animatePlayer(velocity, isGrounded, isAttacking, time) {
        if (!this.playerMesh || !this.playerLimbs.torso) return;

        const speed = Math.hypot(velocity.x, velocity.z);

        if (!isGrounded) {
            // Super Jump pose (tucked knees, arms back)
            this.playerLimbs.leftLeg.rotation.x = -0.6;
            this.playerLimbs.rightLeg.rotation.x = -0.4;
            this.playerLimbs.leftArm.rotation.x = 0.5;
            this.playerLimbs.rightArm.rotation.x = 0.5;
            return;
        }

        if (isAttacking) {
            // Strike lunge with right arm
            this.playerLimbs.rightArm.rotation.x = -Math.PI / 1.8;
            this.playerLimbs.rightArm.rotation.y = -0.4;
            this.playerLimbs.leftArm.rotation.x = 0.3;
            return;
        }

        if (speed > 0.1) {
            // Running leg swing
            const legAngle = Math.sin(time * 12) * Math.min(0.8, speed * 0.15);
            this.playerLimbs.leftLeg.rotation.x = legAngle;
            this.playerLimbs.rightLeg.rotation.x = -legAngle;

            // Opposite arm swing
            this.playerLimbs.leftArm.rotation.x = -legAngle * 0.9;
            this.playerLimbs.rightArm.rotation.x = legAngle * 0.9;
            this.playerLimbs.torso.position.y = 1.35 + Math.abs(Math.sin(time * 12)) * 0.08;
        } else {
            // Idle breathing
            this.playerLimbs.leftLeg.rotation.x = 0;
            this.playerLimbs.rightLeg.rotation.x = 0;
            this.playerLimbs.leftArm.rotation.x = Math.sin(time * 2) * 0.05;
            this.playerLimbs.rightArm.rotation.x = -Math.sin(time * 2) * 0.05;
            this.playerLimbs.torso.position.y = 1.35 + Math.sin(time * 2) * 0.03;
            this.playerLimbs.head.position.y = 2.15 + Math.sin(time * 2) * 0.02;
        }
    }

    // VAMPIRE SPEED GHOST TRAIL (Visual effect during Super Dash)
    spawnGhostTrail(position, rotation) {
        if (!this.playerMesh) return;

        const ghost = this.playerMesh.clone(true);
        ghost.position.copy(position);
        ghost.rotation.copy(rotation);

        // Apply semi-transparent glowing crimson ghost material
        ghost.traverse(child => {
            if (child.isMesh) {
                child.material = new THREE.MeshBasicMaterial({
                    color: 0xe50914,
                    transparent: true,
                    opacity: 0.6,
                    wireframe: Math.random() > 0.5
                });
            }
        });

        this.scene.add(ghost);
        this.ghostTrails.push({
            mesh: ghost,
            createdAt: performance.now(),
            duration: 400
        });
    }

    updateGhostTrails() {
        const now = performance.now();
        for (let i = this.ghostTrails.length - 1; i >= 0; i--) {
            const trail = this.ghostTrails[i];
            const elapsed = now - trail.createdAt;
            const progress = elapsed / trail.duration;

            if (progress >= 1.0) {
                this.scene.remove(trail.mesh);
                this.ghostTrails.splice(i, 1);
            } else {
                trail.mesh.traverse(child => {
                    if (child.isMesh && child.material) {
                        child.material.opacity = (1.0 - progress) * 0.6;
                    }
                });
            }
        }
    }

    // SPAWN TOWN COUNCIL VAMPIRE HUNTERS
    spawnHunters() {
        const hunterConfigs = [
            { x: 30, z: 20, name: 'Council Patrol A' },
            { x: 42, z: 32, name: 'Grill Guard' },
            { x: 12, z: -10, name: 'Town Square Sentry' },
            { x: -15, z: 25, name: 'Fountain Scout' }
        ];

        hunterConfigs.forEach((cfg, idx) => {
            const hunterGroup = new THREE.Group();
            hunterGroup.position.set(cfg.x, 0, cfg.z);

            // Hunter Body: Trenchcoat & Fedora
            const coatMat = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.7 });
            const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.5), coatMat);
            body.position.y = 1.4;
            body.castShadow = true;
            hunterGroup.add(body);

            // Head & Fedora
            const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.5, 0.48), new THREE.MeshStandardMaterial({ color: 0xe2b49a }));
            head.position.y = 2.25;
            hunterGroup.add(head);

            // Fedora Hat
            const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 12), coatMat);
            hatBrim.position.y = 2.52;
            const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.35, 12), coatMat);
            hatCrown.position.y = 2.7;
            hunterGroup.add(hatBrim, hatCrown);

            // Wooden Stake Weapon in right hand
            const stake = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.8, 6), new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.8 }));
            stake.position.set(0.55, 1.2, 0.35);
            stake.rotation.x = Math.PI / 2;
            hunterGroup.add(stake);

            // Legs
            const legs = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.35), new THREE.MeshStandardMaterial({ color: 0x111315 }));
            legs.position.y = 0.4;
            hunterGroup.add(legs);

            // Floating Health Bar
            const barBg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.18), new THREE.MeshBasicMaterial({ color: 0x000000 }));
            barBg.position.y = 3.1;
            const barFill = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.14), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
            barFill.position.set(0, 3.1, 0.01);
            hunterGroup.add(barBg, barFill);

            this.scene.add(hunterGroup);

            this.hunters.push({
                id: idx,
                name: cfg.name,
                mesh: hunterGroup,
                healthBar: barFill,
                health: 100,
                maxHealth: 100,
                patrolOrigin: new THREE.Vector3(cfg.x, 0, cfg.z),
                state: 'PATROL', // PATROL, ALERT, CHASE, ATTACK, DEAD
                patrolAngle: Math.random() * Math.PI * 2,
                speed: 3.5,
                attackCooldown: 0,
                isDead: false
            });
        });
    }

    // UPDATE HUNTER AI & COMBAT
    updateHunters(playerPos, deltaTime) {
        this.hunters.forEach(hunter => {
            if (hunter.isDead) return;

            const distToPlayer = hunter.mesh.position.distanceTo(playerPos);

            // State Transitions
            if (distToPlayer < 18) {
                hunter.state = 'CHASE';
            } else if (distToPlayer > 30) {
                hunter.state = 'PATROL';
            }

            if (hunter.state === 'CHASE') {
                // Face player
                hunter.mesh.lookAt(playerPos.x, hunter.mesh.position.y, playerPos.z);

                // Move toward player
                if (distToPlayer > 2.2) {
                    const dir = new THREE.Vector3().subVectors(playerPos, hunter.mesh.position).normalize();
                    dir.y = 0;
                    hunter.mesh.position.addScaledVector(dir, hunter.speed * deltaTime);
                } else {
                    // In attack range
                    hunter.attackCooldown -= deltaTime;
                    if (hunter.attackCooldown <= 0) {
                        hunter.attackCooldown = 1.6; // Hunter strikes every 1.6s
                        if (window.tvdGame) {
                            window.tvdGame.onPlayerAttackedByHunter(hunter);
                        }
                    }
                }
            } else {
                // Gentle patrol circle
                hunter.patrolAngle += deltaTime * 0.4;
                const targetX = hunter.patrolOrigin.x + Math.cos(hunter.patrolAngle) * 6;
                const targetZ = hunter.patrolOrigin.z + Math.sin(hunter.patrolAngle) * 6;
                hunter.mesh.lookAt(targetX, hunter.mesh.position.y, targetZ);
                const dir = new THREE.Vector3(targetX - hunter.mesh.position.x, 0, targetZ - hunter.mesh.position.z).normalize();
                hunter.mesh.position.addScaledVector(dir, hunter.speed * 0.5 * deltaTime);
            }

            // Always make health bar face active camera
            if (window.tvdGame && window.tvdGame.camera) {
                hunter.healthBar.parent.children.forEach(child => {
                    if (child.isMesh && child.geometry.type === 'PlaneGeometry') {
                        child.quaternion.copy(window.tvdGame.camera.quaternion);
                    }
                });
            }
        });
    }

    // Damage a Hunter
    damageHunter(hunter, amount) {
        if (hunter.isDead) return;
        hunter.health = Math.max(0, hunter.health - amount);
        const ratio = hunter.health / hunter.maxHealth;
        hunter.healthBar.scale.x = Math.max(0.01, ratio);

        // Knockback
        const kbDir = new THREE.Vector3().subVectors(hunter.mesh.position, this.playerMesh.position).normalize();
        kbDir.y = 0;
        hunter.mesh.position.addScaledVector(kbDir, 2.5);

        if (hunter.health <= 0) {
            this.killHunter(hunter);
        }
    }

    killHunter(hunter) {
        hunter.isDead = true;
        hunter.state = 'DEAD';
        window.tvdAudio.playStakeImpact();

        // Fall animation
        hunter.mesh.rotation.x = Math.PI / 2;
        hunter.mesh.position.y = 0.3;

        // Hide health bar
        hunter.healthBar.parent.visible = false;

        // Check quest progress
        if (window.tvdGame) {
            window.tvdGame.onHunterDefeated(hunter);
        }
    }
}

window.TVDCharacters = TVDCharacters;
