/**
 * Fashion Runway 3D - 3D Character Model, Wardrobe & Rigging Engine
 * Stylized Haute-Couture Mannequin Rig with Procedural Shaders & Canvas Textures
 * (100% CORS-Safe for file:/// and web servers alike!)
 */

class FashionModel {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        // Generate High-Res Procedural Canvas Textures (zero CORS issues!)
        this.glitterTexture = this.createProceduralGlitterTexture();
        this.faceTexture = this.createProceduralFaceTexture();

        // Rigging Groups
        this.bones = {};
        this.meshes = {};
        this.hairMesh = null;
        this.outfitMeshes = [];
        this.shoeMeshes = [];
        this.accessoryMeshes = [];

        // Current Style Configuration
        this.style = {
            skinTone: '#D9A066', // Bronze
            hairStyle: 'hollywood_waves',
            hairColor: '#2b1b17', // Rich Brunette
            lipstickColor: '#C41E3A', // Red Carpet
            eyeColor: '#2d6a4f', // Emerald Eyes
            outfitId: 'mermaid_gown',
            outfitColor: '#D4AF37', // Gold
            fabricType: 'glitter', // glitter, silk, velvet, metallic, neon
            shoesId: 'stiletto',
            shoesColor: '#D4AF37',
            accessories: {
                tiara: true,
                wings: false,
                glasses: false,
                jewelry: true,
                clutch: true
            }
        };

        // Animation State
        this.animState = 'idle'; // idle, walk, pose
        this.walkTime = 0;
        this.poseTime = 0;
        this.currentPose = 'pose_hip';
        this.lastStepSide = 0;

        // Build the Model
        this.buildRig();
        this.buildSkinMeshes();
        this.updateSkinColor();
        this.updateHair();
        this.updateOutfit();
        this.updateShoes();
        this.updateAccessories();
    }

    // ================= PROCEDURAL TEXTURES =================
    createProceduralGlitterTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Gold & diamond sequin pattern
        ctx.fillStyle = '#c59b27';
        ctx.fillRect(0, 0, 512, 512);

        // Draw thousands of sparkling sequin discs
        for (let i = 0; i < 2200; i++) {
            const x = Math.random() * 512;
            const y = Math.random() * 512;
            const r = 2.5 + Math.random() * 4.5;

            const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
            const isDiamond = Math.random() < 0.25;
            if (isDiamond) {
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(0.7, '#fff5cc');
                grad.addColorStop(1, '#d4af37');
            } else {
                grad.addColorStop(0, '#ffe885');
                grad.addColorStop(0.6, '#d4af37');
                grad.addColorStop(1, '#8c6b12');
            }

            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();

            // Specular glint
            if (Math.random() < 0.3) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                ctx.beginPath();
                ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(4, 4);
        return texture;
    }

    createProceduralFaceTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 512;
        const ctx = canvas.getContext('2d');

        // Transparent base
        ctx.clearRect(0, 0, 512, 512);

        // Eyebrows
        ctx.strokeStyle = '#22110c';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        // Left Eyebrow (arched high fashion)
        ctx.beginPath();
        ctx.moveTo(170, 210);
        ctx.quadraticCurveTo(210, 185, 240, 205);
        ctx.stroke();

        // Right Eyebrow
        ctx.beginPath();
        ctx.moveTo(342, 210);
        ctx.quadraticCurveTo(302, 185, 272, 205);
        ctx.stroke();

        // Cat-eye Eyeliner
        ctx.strokeStyle = '#050505';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(165, 240);
        ctx.quadraticCurveTo(205, 225, 240, 242);
        ctx.lineTo(252, 235);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(347, 240);
        ctx.quadraticCurveTo(307, 225, 272, 242);
        ctx.lineTo(260, 235);
        ctx.stroke();

        // Soft Cheek Blush
        const blushGradL = ctx.createRadialGradient(180, 290, 5, 180, 290, 45);
        blushGradL.addColorStop(0, 'rgba(255, 105, 135, 0.35)');
        blushGradL.addColorStop(1, 'rgba(255, 105, 135, 0.0)');
        ctx.fillStyle = blushGradL;
        ctx.beginPath();
        ctx.arc(180, 290, 45, 0, Math.PI * 2);
        ctx.fill();

        const blushGradR = ctx.createRadialGradient(332, 290, 5, 332, 290, 45);
        blushGradR.addColorStop(0, 'rgba(255, 105, 135, 0.35)');
        blushGradR.addColorStop(1, 'rgba(255, 105, 135, 0.0)');
        ctx.fillStyle = blushGradR;
        ctx.beginPath();
        ctx.arc(332, 290, 45, 0, Math.PI * 2);
        ctx.fill();

        const texture = new THREE.CanvasTexture(canvas);
        return texture;
    }

    // ================= SKELETON RIG =================
    buildRig() {
        // Root
        this.bones.root = new THREE.Group();
        this.group.add(this.bones.root);

        // Hips / Pelvis (Center of gravity)
        this.bones.hips = new THREE.Group();
        this.bones.hips.position.y = 1.05;
        this.bones.root.add(this.bones.hips);

        // Waist / Spine
        this.bones.torso = new THREE.Group();
        this.bones.torso.position.y = 0.20;
        this.bones.hips.add(this.bones.torso);

        // Chest & Shoulders
        this.bones.chest = new THREE.Group();
        this.bones.chest.position.y = 0.24;
        this.bones.torso.add(this.bones.chest);

        // Neck
        this.bones.neck = new THREE.Group();
        this.bones.neck.position.y = 0.22;
        this.bones.chest.add(this.bones.neck);

        // Head
        this.bones.head = new THREE.Group();
        this.bones.head.position.y = 0.12;
        this.bones.neck.add(this.bones.head);

        // Left Arm Chain
        this.bones.leftShoulder = new THREE.Group();
        this.bones.leftShoulder.position.set(0.23, 0.14, 0);
        this.bones.chest.add(this.bones.leftShoulder);

        this.bones.leftArm = new THREE.Group();
        this.bones.leftArm.position.set(0.04, -0.04, 0);
        this.bones.leftShoulder.add(this.bones.leftArm);

        this.bones.leftForearm = new THREE.Group();
        this.bones.leftForearm.position.set(0, -0.28, 0);
        this.bones.leftArm.add(this.bones.leftForearm);

        this.bones.leftHand = new THREE.Group();
        this.bones.leftHand.position.set(0, -0.26, 0);
        this.bones.leftForearm.add(this.bones.leftHand);

        // Right Arm Chain
        this.bones.rightShoulder = new THREE.Group();
        this.bones.rightShoulder.position.set(-0.23, 0.14, 0);
        this.bones.chest.add(this.bones.rightShoulder);

        this.bones.rightArm = new THREE.Group();
        this.bones.rightArm.position.set(-0.04, -0.04, 0);
        this.bones.rightShoulder.add(this.bones.rightArm);

        this.bones.rightForearm = new THREE.Group();
        this.bones.rightForearm.position.set(0, -0.28, 0);
        this.bones.rightArm.add(this.bones.rightForearm);

        this.bones.rightHand = new THREE.Group();
        this.bones.rightHand.position.set(0, -0.26, 0);
        this.bones.rightForearm.add(this.bones.rightHand);

        // Left Leg Chain
        this.bones.leftThigh = new THREE.Group();
        this.bones.leftThigh.position.set(0.12, -0.05, 0);
        this.bones.hips.add(this.bones.leftThigh);

        this.bones.leftShin = new THREE.Group();
        this.bones.leftShin.position.set(0, -0.48, 0);
        this.bones.leftThigh.add(this.bones.leftShin);

        this.bones.leftFoot = new THREE.Group();
        this.bones.leftFoot.position.set(0, -0.48, 0);
        this.bones.leftShin.add(this.bones.leftFoot);

        // Right Leg Chain
        this.bones.rightThigh = new THREE.Group();
        this.bones.rightThigh.position.set(-0.12, -0.05, 0);
        this.bones.hips.add(this.bones.rightThigh);

        this.bones.rightShin = new THREE.Group();
        this.bones.rightShin.position.set(0, -0.48, 0);
        this.bones.rightThigh.add(this.bones.rightShin);

        this.bones.rightFoot = new THREE.Group();
        this.bones.rightFoot.position.set(0, -0.48, 0);
        this.bones.rightShin.add(this.bones.rightFoot);
    }

    // ================= SKIN & BODY GEOMETRY =================
    buildSkinMeshes() {
        this.skinMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.style.skinTone),
            roughness: 0.38,
            metalness: 0.04
        });

        const mat = this.skinMaterial;

        // Head (Stylized Haute-Couture sculpted oval)
        const headGeo = new THREE.SphereGeometry(0.125, 24, 24);
        headGeo.scale(0.85, 1.15, 0.95);
        const headMesh = new THREE.Mesh(headGeo, mat);
        headMesh.position.y = 0.08;
        headMesh.castShadow = true;
        this.bones.head.add(headMesh);
        this.meshes.head = headMesh;

        // Face Decal Overlay (Eyebrows, eyeliner, blush)
        const faceGeo = new THREE.SphereGeometry(0.126, 24, 24);
        faceGeo.scale(0.852, 1.152, 0.952);
        const faceMat = new THREE.MeshBasicMaterial({
            map: this.faceTexture,
            transparent: true,
            opacity: 0.95
        });
        const faceMesh = new THREE.Mesh(faceGeo, faceMat);
        faceMesh.position.y = 0.08;
        this.bones.head.add(faceMesh);

        // Glossy Haute-Couture Eyes
        const eyeWhiteGeo = new THREE.SphereGeometry(0.024, 16, 16);
        const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const irisGeo = new THREE.SphereGeometry(0.015, 16, 16);
        this.irisMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(this.style.eyeColor) });
        const pupilGeo = new THREE.SphereGeometry(0.008, 12, 12);
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
        const highlightGeo = new THREE.SphereGeometry(0.004, 8, 8);
        const highlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

        // Left Eye
        const leftEye = new THREE.Group();
        leftEye.position.set(0.046, 0.088, 0.098);
        const lWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
        lWhite.scale.set(1.2, 0.72, 0.5);
        const lIris = new THREE.Mesh(irisGeo, this.irisMat);
        lIris.position.z = 0.012;
        lIris.scale.set(1, 1, 0.4);
        const lPupil = new THREE.Mesh(pupilGeo, pupilMat);
        lPupil.position.z = 0.017;
        const lHi = new THREE.Mesh(highlightGeo, highlightMat);
        lHi.position.set(0.005, 0.005, 0.02);
        leftEye.add(lWhite, lIris, lPupil, lHi);
        this.bones.head.add(leftEye);

        // Right Eye
        const rightEye = new THREE.Group();
        rightEye.position.set(-0.046, 0.088, 0.098);
        const rWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
        rWhite.scale.set(1.2, 0.72, 0.5);
        const rIris = new THREE.Mesh(irisGeo, this.irisMat);
        rIris.position.z = 0.012;
        rIris.scale.set(1, 1, 0.4);
        const rPupil = new THREE.Mesh(pupilGeo, pupilMat);
        rPupil.position.z = 0.017;
        const rHi = new THREE.Mesh(highlightGeo, highlightMat);
        rHi.position.set(0.005, 0.005, 0.02);
        rightEye.add(rWhite, rIris, rPupil, rHi);
        this.bones.head.add(rightEye);

        // Glossy Lips
        const lipGeo = new THREE.TorusGeometry(0.022, 0.008, 12, 16, Math.PI);
        this.lipMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.style.lipstickColor),
            roughness: 0.15,
            metalness: 0.15
        });
        const lips = new THREE.Mesh(lipGeo, this.lipMat);
        lips.rotation.x = Math.PI - 0.2;
        lips.position.set(0, 0.022, 0.106);
        lips.scale.set(1.15, 0.7, 0.75);
        this.bones.head.add(lips);

        // Neck
        const neckGeo = new THREE.CylinderGeometry(0.045, 0.054, 0.22, 16);
        const neckMesh = new THREE.Mesh(neckGeo, mat);
        neckMesh.position.y = 0.10;
        neckMesh.castShadow = true;
        this.bones.neck.add(neckMesh);

        // Chest / Bust
        const chestGeo = new THREE.CylinderGeometry(0.17, 0.135, 0.26, 16);
        chestGeo.scale(1.18, 1, 0.85);
        const chestMesh = new THREE.Mesh(chestGeo, mat);
        chestMesh.position.y = 0.11;
        chestMesh.castShadow = true;
        this.bones.chest.add(chestMesh);

        // Waist / Slim Torso
        const torsoGeo = new THREE.CylinderGeometry(0.13, 0.15, 0.22, 16);
        torsoGeo.scale(1.05, 1, 0.82);
        const torsoMesh = new THREE.Mesh(torsoGeo, mat);
        torsoMesh.position.y = 0.10;
        torsoMesh.castShadow = true;
        this.bones.torso.add(torsoMesh);

        // Hips / Pelvis
        const hipsGeo = new THREE.CylinderGeometry(0.155, 0.175, 0.22, 16);
        hipsGeo.scale(1.22, 1, 0.95);
        const hipsMesh = new THREE.Mesh(hipsGeo, mat);
        hipsMesh.position.y = 0.08;
        hipsMesh.castShadow = true;
        this.bones.hips.add(hipsMesh);

        // Arm Components with joint spheres
        const jointGeo = new THREE.SphereGeometry(0.042, 12, 12);
        const upperArmGeo = new THREE.CylinderGeometry(0.04, 0.034, 0.26, 16);
        const elbowGeo = new THREE.SphereGeometry(0.035, 12, 12);
        const forearmGeo = new THREE.CylinderGeometry(0.033, 0.028, 0.24, 16);
        const handGeo = new THREE.BoxGeometry(0.045, 0.08, 0.02);

        // Left Arm
        const leftShJoint = new THREE.Mesh(jointGeo, mat);
        this.bones.leftShoulder.add(leftShJoint);

        const leftArmM = new THREE.Mesh(upperArmGeo, mat);
        leftArmM.position.y = -0.13;
        leftArmM.castShadow = true;
        this.bones.leftArm.add(leftArmM);

        const leftElbow = new THREE.Mesh(elbowGeo, mat);
        this.bones.leftForearm.add(leftElbow);

        const leftForearmM = new THREE.Mesh(forearmGeo, mat);
        leftForearmM.position.y = -0.12;
        leftForearmM.castShadow = true;
        this.bones.leftForearm.add(leftForearmM);

        const leftHandM = new THREE.Mesh(handGeo, mat);
        leftHandM.position.y = -0.04;
        leftHandM.castShadow = true;
        this.bones.leftHand.add(leftHandM);

        // Right Arm
        const rightShJoint = new THREE.Mesh(jointGeo, mat);
        this.bones.rightShoulder.add(rightShJoint);

        const rightArmM = new THREE.Mesh(upperArmGeo, mat);
        rightArmM.position.y = -0.13;
        rightArmM.castShadow = true;
        this.bones.rightArm.add(rightArmM);

        const rightElbow = new THREE.Mesh(elbowGeo, mat);
        this.bones.rightForearm.add(rightElbow);

        const rightForearmM = new THREE.Mesh(forearmGeo, mat);
        rightForearmM.position.y = -0.12;
        rightForearmM.castShadow = true;
        this.bones.rightForearm.add(rightForearmM);

        const rightHandM = new THREE.Mesh(handGeo, mat);
        rightHandM.position.y = -0.04;
        rightHandM.castShadow = true;
        this.bones.rightHand.add(rightHandM);

        // Leg Components
        const hipJointGeo = new THREE.SphereGeometry(0.065, 12, 12);
        const thighGeo = new THREE.CylinderGeometry(0.07, 0.05, 0.46, 16);
        const kneeGeo = new THREE.SphereGeometry(0.046, 12, 12);
        const shinGeo = new THREE.CylinderGeometry(0.046, 0.035, 0.46, 16);

        // Left Leg
        const lHipJoint = new THREE.Mesh(hipJointGeo, mat);
        this.bones.leftThigh.add(lHipJoint);

        const lThighM = new THREE.Mesh(thighGeo, mat);
        lThighM.position.y = -0.23;
        lThighM.castShadow = true;
        this.bones.leftThigh.add(lThighM);

        const lKnee = new THREE.Mesh(kneeGeo, mat);
        this.bones.leftShin.add(lKnee);

        const lShinM = new THREE.Mesh(shinGeo, mat);
        lShinM.position.y = -0.23;
        lShinM.castShadow = true;
        this.bones.leftShin.add(lShinM);

        // Right Leg
        const rHipJoint = new THREE.Mesh(hipJointGeo, mat);
        this.bones.rightThigh.add(rHipJoint);

        const rThighM = new THREE.Mesh(thighGeo, mat);
        rThighM.position.y = -0.23;
        rThighM.castShadow = true;
        this.bones.rightThigh.add(rThighM);

        const rKnee = new THREE.Mesh(kneeGeo, mat);
        this.bones.rightShin.add(rKnee);

        const rShinM = new THREE.Mesh(shinGeo, mat);
        rShinM.position.y = -0.23;
        rShinM.castShadow = true;
        this.bones.rightShin.add(rShinM);
    }

    updateSkinColor() {
        if (this.skinMaterial) {
            this.skinMaterial.color.set(this.style.skinTone);
        }
        if (this.lipMat) {
            this.lipMat.color.set(this.style.lipstickColor);
        }
    }

    // ================= HAIRSTYLES =================
    updateHair() {
        if (this.hairMesh) {
            this.bones.head.remove(this.hairMesh);
            this.hairMesh.traverse(child => {
                if (child.geometry) child.geometry.dispose();
            });
            this.hairMesh = null;
        }

        const hairColor = new THREE.Color(this.style.hairColor);
        const hairMat = new THREE.MeshStandardMaterial({
            color: hairColor,
            roughness: 0.35,
            metalness: 0.2
        });

        const hairGroup = new THREE.Group();

        switch (this.style.hairStyle) {
            case 'hollywood_waves': {
                // Voluminous classic Hollywood glam waves flowing over shoulders
                const baseCap = new THREE.SphereGeometry(0.142, 16, 16);
                baseCap.scale(0.92, 1.1, 1.05);
                const capMesh = new THREE.Mesh(baseCap, hairMat);
                capMesh.position.set(0, 0.09, -0.015);
                hairGroup.add(capMesh);

                // Cascading wavy locks
                for (let i = 0; i < 16; i++) {
                    const lockGeo = new THREE.CylinderGeometry(0.026, 0.016, 0.48 + (i % 3) * 0.08, 10);
                    const lock = new THREE.Mesh(lockGeo, hairMat);
                    const angle = (i / 16) * Math.PI * 1.6 - Math.PI * 0.8;
                    const r = 0.125;
                    lock.position.set(Math.sin(angle) * r, -0.12 - (i % 2) * 0.04, Math.cos(angle) * r * 0.85 - 0.04);
                    lock.rotation.z = Math.sin(angle) * 0.22;
                    lock.rotation.x = 0.18 + (i % 3) * 0.06;
                    hairGroup.add(lock);
                }
                break;
            }
            case 'high_bun': {
                // Sleek high bun with gold ring
                const baseCap = new THREE.SphereGeometry(0.138, 16, 16);
                baseCap.scale(0.9, 1.05, 1.0);
                const cap = new THREE.Mesh(baseCap, hairMat);
                cap.position.set(0, 0.08, -0.01);
                hairGroup.add(cap);

                // Top knot donut bun
                const bunGeo = new THREE.TorusGeometry(0.075, 0.042, 16, 24);
                const bun = new THREE.Mesh(bunGeo, hairMat);
                bun.rotation.x = Math.PI / 2;
                bun.position.set(0, 0.24, -0.02);
                hairGroup.add(bun);

                // Golden hair pin
                const pinGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8);
                const pinMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.15 });
                const pin = new THREE.Mesh(pinGeo, pinMat);
                pin.rotation.z = Math.PI / 3;
                pin.position.set(0, 0.24, -0.02);
                hairGroup.add(pin);
                break;
            }
            case 'french_bob': {
                // Sharp modern angular haute couture bob
                const capGeo = new THREE.SphereGeometry(0.145, 16, 16);
                capGeo.scale(0.92, 1.06, 1.02);
                const cap = new THREE.Mesh(capGeo, hairMat);
                cap.position.set(0, 0.09, -0.01);
                hairGroup.add(cap);

                // Straight bangs
                const bangsGeo = new THREE.BoxGeometry(0.16, 0.05, 0.04);
                const bangs = new THREE.Mesh(bangsGeo, hairMat);
                bangs.position.set(0, 0.15, 0.10);
                bangs.rotation.x = 0.2;
                hairGroup.add(bangs);

                // Blunt side cuts
                const sideL = new THREE.BoxGeometry(0.04, 0.22, 0.14);
                const sideLMesh = new THREE.Mesh(sideL, hairMat);
                sideLMesh.position.set(0.12, 0.02, 0.02);
                const sideRMesh = sideLMesh.clone();
                sideRMesh.position.set(-0.12, 0.02, 0.02);
                hairGroup.add(sideLMesh, sideRMesh);
                break;
            }
            case 'afro_puffs': {
                // Voluminous afro puffs with golden hair bands
                const baseCap = new THREE.SphereGeometry(0.138, 16, 16);
                const cap = new THREE.Mesh(baseCap, hairMat);
                cap.position.set(0, 0.08, 0);
                hairGroup.add(cap);

                const puffGeo = new THREE.SphereGeometry(0.13, 16, 16);
                puffGeo.scale(1.1, 1.1, 1.1);

                const puffL = new THREE.Mesh(puffGeo, hairMat);
                puffL.position.set(0.16, 0.22, -0.02);

                const puffR = new THREE.Mesh(puffGeo, hairMat);
                puffR.position.set(-0.16, 0.22, -0.02);

                const bandGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.03, 16);
                const bandMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.1 });
                const bandL = new THREE.Mesh(bandGeo, bandMat);
                bandL.rotation.z = -0.5;
                bandL.position.set(0.11, 0.16, -0.02);
                const bandR = new THREE.Mesh(bandGeo, bandMat);
                bandR.rotation.z = 0.5;
                bandR.position.set(-0.11, 0.16, -0.02);

                hairGroup.add(puffL, puffR, bandL, bandR);
                break;
            }
            case 'sleek_ponytail': {
                // High tight snatched runway ponytail
                const baseCap = new THREE.SphereGeometry(0.138, 16, 16);
                const cap = new THREE.Mesh(baseCap, hairMat);
                cap.position.set(0, 0.08, -0.01);
                hairGroup.add(cap);

                const tailCurve = new THREE.QuadraticBezierCurve3(
                    new THREE.Vector3(0, 0.20, -0.12),
                    new THREE.Vector3(0, 0.08, -0.30),
                    new THREE.Vector3(0, -0.45, -0.26)
                );
                const tailGeo = new THREE.TubeGeometry(tailCurve, 20, 0.038, 10, false);
                const tailMesh = new THREE.Mesh(tailGeo, hairMat);
                hairGroup.add(tailMesh);
                break;
            }
            case 'couture_braids': {
                // Double long luxury braids down past the waist
                const baseCap = new THREE.SphereGeometry(0.138, 16, 16);
                const cap = new THREE.Mesh(baseCap, hairMat);
                cap.position.set(0, 0.08, 0);
                hairGroup.add(cap);

                for (let side of [-0.09, 0.09]) {
                    for (let b = 0; b < 14; b++) {
                        const beadGeo = new THREE.SphereGeometry(0.026, 10, 10);
                        const bead = new THREE.Mesh(beadGeo, hairMat);
                        bead.position.set(side, 0.05 - b * 0.052, -0.08 - b * 0.01);
                        bead.scale.set(1.1, 1.4, 0.9);
                        hairGroup.add(bead);
                    }
                }
                break;
            }
        }

        this.hairMesh = hairGroup;
        this.bones.head.add(this.hairMesh);
    }

    // ================= OUTFIT SYSTEM =================
    createOutfitMaterial() {
        const baseColor = new THREE.Color(this.style.outfitColor);
        let mat;

        switch (this.style.fabricType) {
            case 'glitter':
                mat = new THREE.MeshStandardMaterial({
                    color: baseColor,
                    map: this.glitterTexture,
                    roughness: 0.25,
                    metalness: 0.75,
                    side: THREE.DoubleSide
                });
                break;
            case 'silk':
                mat = new THREE.MeshStandardMaterial({
                    color: baseColor,
                    roughness: 0.18,
                    metalness: 0.25,
                    side: THREE.DoubleSide
                });
                break;
            case 'velvet':
                mat = new THREE.MeshStandardMaterial({
                    color: baseColor,
                    roughness: 0.85,
                    metalness: 0.05,
                    side: THREE.DoubleSide
                });
                break;
            case 'metallic':
                mat = new THREE.MeshStandardMaterial({
                    color: baseColor,
                    roughness: 0.12,
                    metalness: 0.95,
                    side: THREE.DoubleSide
                });
                break;
            case 'neon':
                mat = new THREE.MeshStandardMaterial({
                    color: baseColor,
                    emissive: baseColor.clone().multiplyScalar(0.45),
                    roughness: 0.3,
                    metalness: 0.3,
                    side: THREE.DoubleSide
                });
                break;
            default:
                mat = new THREE.MeshStandardMaterial({ color: baseColor, side: THREE.DoubleSide });
        }
        return mat;
    }

    updateOutfit() {
        this.outfitMeshes.forEach(mesh => {
            if (mesh.parent) mesh.parent.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
        });
        this.outfitMeshes = [];

        const outfitMat = this.createOutfitMaterial();
        const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.15 });

        switch (this.style.outfitId) {
            case 'mermaid_gown': {
                // Imperial Mermaid Gown (Bodice + Waist + Fitted Knee + Flared Trumpet)
                const corsetGeo = new THREE.CylinderGeometry(0.175, 0.138, 0.28, 20);
                corsetGeo.scale(1.22, 1, 0.9);
                const corset = new THREE.Mesh(corsetGeo, outfitMat);
                corset.position.y = 0.11;
                this.bones.chest.add(corset);
                this.outfitMeshes.push(corset);

                const waistGeo = new THREE.CylinderGeometry(0.136, 0.158, 0.24, 20);
                waistGeo.scale(1.08, 1, 0.86);
                const waist = new THREE.Mesh(waistGeo, outfitMat);
                waist.position.y = 0.10;
                this.bones.torso.add(waist);
                this.outfitMeshes.push(waist);

                const hipSkirtGeo = new THREE.CylinderGeometry(0.162, 0.185, 0.24, 20);
                hipSkirtGeo.scale(1.26, 1, 0.98);
                const hipSkirt = new THREE.Mesh(hipSkirtGeo, outfitMat);
                hipSkirt.position.y = 0.08;
                this.bones.hips.add(hipSkirt);
                this.outfitMeshes.push(hipSkirt);

                // Fitted lower skirt down to knee
                const midSkirtGeo = new THREE.CylinderGeometry(0.19, 0.165, 0.46, 20);
                const midSkirt = new THREE.Mesh(midSkirtGeo, outfitMat);
                midSkirt.position.y = -0.22;
                this.bones.hips.add(midSkirt);
                this.outfitMeshes.push(midSkirt);

                // Flared Mermaid Trumpet Train
                const flareGeo = new THREE.ConeGeometry(0.55, 0.65, 24, 1, true);
                const flare = new THREE.Mesh(flareGeo, outfitMat);
                flare.position.set(0, -0.65, -0.06);
                flare.scale.set(1.2, 1, 1.4);
                this.bones.hips.add(flare);
                this.outfitMeshes.push(flare);

                // Golden Waist Belt
                const beltGeo = new THREE.TorusGeometry(0.15, 0.015, 12, 24);
                beltGeo.scale(1.15, 0.85, 1);
                const belt = new THREE.Mesh(beltGeo, goldTrimMat);
                belt.rotation.x = Math.PI / 2;
                belt.position.y = 0.01;
                this.bones.torso.add(belt);
                this.outfitMeshes.push(belt);
                break;
            }

            case 'ballgown_princess': {
                // Starlight Princess - Dramatic Ballgown
                const corsetGeo = new THREE.CylinderGeometry(0.175, 0.138, 0.28, 20);
                corsetGeo.scale(1.22, 1, 0.9);
                const corset = new THREE.Mesh(corsetGeo, outfitMat);
                corset.position.y = 0.11;
                this.bones.chest.add(corset);
                this.outfitMeshes.push(corset);

                const waistGeo = new THREE.CylinderGeometry(0.136, 0.158, 0.24, 20);
                waistGeo.scale(1.08, 1, 0.86);
                const waist = new THREE.Mesh(waistGeo, outfitMat);
                waist.position.y = 0.10;
                this.bones.torso.add(waist);
                this.outfitMeshes.push(waist);

                // Huge Ballgown Skirt
                const ballGeo = new THREE.CylinderGeometry(0.18, 0.92, 1.25, 24, 1, true);
                ballGeo.scale(1.15, 1, 1.15);
                const ballSkirt = new THREE.Mesh(ballGeo, outfitMat);
                ballSkirt.position.set(0, -0.55, 0);
                this.bones.hips.add(ballSkirt);
                this.outfitMeshes.push(ballSkirt);

                // Tiered Gold Ruffle
                const ruffleGeo = new THREE.TorusGeometry(0.55, 0.05, 12, 24);
                const ruffle = new THREE.Mesh(ruffleGeo, goldTrimMat);
                ruffle.rotation.x = Math.PI / 2;
                ruffle.position.set(0, -0.45, 0);
                this.bones.hips.add(ruffle);
                this.outfitMeshes.push(ruffle);
                break;
            }

            case 'femme_fatale': {
                // Asymmetric High-Slit Couture Gown
                const topGeo = new THREE.CylinderGeometry(0.175, 0.138, 0.28, 20);
                topGeo.scale(1.22, 1, 0.9);
                const top = new THREE.Mesh(topGeo, outfitMat);
                top.position.y = 0.11;
                this.bones.chest.add(top);
                this.outfitMeshes.push(top);

                const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.158, 0.24, 20), outfitMat);
                waist.scale.set(1.08, 1, 0.86);
                waist.position.y = 0.10;
                this.bones.torso.add(waist);
                this.outfitMeshes.push(waist);

                // Slit skirt revealing right leg
                const slitGeo = new THREE.CylinderGeometry(0.18, 0.42, 1.15, 24, 1, true, 0, Math.PI * 1.55);
                const slitSkirt = new THREE.Mesh(slitGeo, outfitMat);
                slitSkirt.rotation.y = -Math.PI * 0.35;
                slitSkirt.position.set(0, -0.50, 0);
                this.bones.hips.add(slitSkirt);
                this.outfitMeshes.push(slitSkirt);

                // Flowing shoulder drape
                const sash = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 0.02), outfitMat);
                sash.position.set(0.18, -0.12, -0.06);
                sash.rotation.z = -0.3;
                this.bones.chest.add(sash);
                this.outfitMeshes.push(sash);
                break;
            }

            case 'power_suit': {
                // High-Fashion Parisian Trouser Suit
                const bustier = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.142, 0.20, 20), outfitMat);
                bustier.scale.set(1.22, 1, 0.9);
                bustier.position.y = 0.14;
                this.bones.chest.add(bustier);
                this.outfitMeshes.push(bustier);

                // High-Waist Trousers on Hips
                const pantWaist = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.185, 0.26, 20), outfitMat);
                pantWaist.scale.set(1.24, 1, 0.96);
                pantWaist.position.y = 0.08;
                this.bones.hips.add(pantWaist);
                this.outfitMeshes.push(pantWaist);

                // Palazzo Pant Legs
                const leftPant = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.95, 16), outfitMat);
                leftPant.position.y = -0.45;
                this.bones.leftThigh.add(leftPant);
                this.outfitMeshes.push(leftPant);

                const rightPant = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.95, 16), outfitMat);
                rightPant.position.y = -0.45;
                this.bones.rightThigh.add(rightPant);
                this.outfitMeshes.push(rightPant);

                // Gold Blazer Buttons
                for (let b = 0; b < 3; b++) {
                    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.01, 10), goldTrimMat);
                    btn.rotation.x = Math.PI / 2;
                    btn.position.set(0, 0.18 - b * 0.06, 0.14);
                    this.bones.chest.add(btn);
                    this.outfitMeshes.push(btn);
                }
                break;
            }

            case 'cyber_nova': {
                // Futuristic Avant-Garde Neon Mini
                const top = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.138, 0.28, 20), outfitMat);
                top.scale.set(1.22, 1, 0.9);
                top.position.y = 0.11;
                this.bones.chest.add(top);
                this.outfitMeshes.push(top);

                // Geometric Shoulder Pads
                const padGeo = new THREE.BoxGeometry(0.14, 0.04, 0.12);
                const padL = new THREE.Mesh(padGeo, outfitMat);
                padL.position.set(0.24, 0.24, 0);
                padL.rotation.z = -0.3;
                const padR = new THREE.Mesh(padGeo, outfitMat);
                padR.position.set(-0.24, 0.24, 0);
                padR.rotation.z = 0.3;
                this.bones.chest.add(padL, padR);
                this.outfitMeshes.push(padL, padR);

                // Metallic Angular Mini Skirt
                const mini = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.26, 0.36, 6), outfitMat);
                mini.scale.set(1.2, 1, 0.95);
                mini.position.y = -0.05;
                this.bones.hips.add(mini);
                this.outfitMeshes.push(mini);

                // Glowing Neon lines
                const neonLineMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
                const lineL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.38, 0.01), neonLineMat);
                lineL.position.set(0.18, -0.05, 0.12);
                const lineR = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.38, 0.01), neonLineMat);
                lineR.position.set(-0.18, -0.05, 0.12);
                this.bones.hips.add(lineL, lineR);
                this.outfitMeshes.push(lineL, lineR);
                break;
            }

            case 'crystal_couture': {
                // Shimmering Crystal Gown
                const crystalMat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(this.style.outfitColor),
                    transparent: true,
                    opacity: 0.88,
                    roughness: 0.1,
                    metalness: 0.7,
                    side: THREE.DoubleSide
                });

                const top = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.138, 0.28, 20), crystalMat);
                top.scale.set(1.22, 1, 0.9);
                top.position.y = 0.11;
                this.bones.chest.add(top);
                this.outfitMeshes.push(top);

                const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.136, 0.158, 0.24, 20), crystalMat);
                waist.scale.set(1.08, 1, 0.86);
                waist.position.y = 0.10;
                this.bones.torso.add(waist);
                this.outfitMeshes.push(waist);

                const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.65, 1.25, 24, 1, true), crystalMat);
                skirt.position.set(0, -0.55, 0);
                this.bones.hips.add(skirt);
                this.outfitMeshes.push(skirt);
                break;
            }
        }
    }

    // ================= SHOES =================
    updateShoes() {
        this.shoeMeshes.forEach(mesh => {
            if (mesh.parent) mesh.parent.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
        });
        this.shoeMeshes = [];

        const shoeColor = new THREE.Color(this.style.shoesColor);
        const shoeMat = new THREE.MeshStandardMaterial({
            color: shoeColor,
            roughness: 0.2,
            metalness: 0.7
        });
        const redSoleMat = new THREE.MeshBasicMaterial({ color: 0xcc0000 }); // Iconic Red Sole

        ['leftFoot', 'rightFoot'].forEach(footBoneName => {
            const footBone = this.bones[footBoneName];

            // Pointed shoe toe
            const shoeToeGeo = new THREE.ConeGeometry(0.045, 0.15, 12);
            shoeToeGeo.scale(1, 0.45, 1);
            const shoeToe = new THREE.Mesh(shoeToeGeo, shoeMat);
            shoeToe.rotation.x = Math.PI / 2;
            shoeToe.position.set(0, -0.04, 0.07);
            footBone.add(shoeToe);
            this.shoeMeshes.push(shoeToe);

            // Red Sole bottom
            const sole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.008, 0.15), redSoleMat);
            sole.position.set(0, -0.06, 0.05);
            footBone.add(sole);
            this.shoeMeshes.push(sole);

            // Stiletto Needle Heel
            const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.004, 0.12, 10), shoeMat);
            heel.position.set(0, -0.06, -0.02);
            footBone.add(heel);
            this.shoeMeshes.push(heel);

            // Ankle Strap
            const strap = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 10, 16), shoeMat);
            strap.rotation.x = Math.PI / 2;
            strap.position.set(0, 0.01, 0);
            footBone.add(strap);
            this.shoeMeshes.push(strap);
        });
    }

    // ================= ACCESSORIES =================
    updateAccessories() {
        this.accessoryMeshes.forEach(mesh => {
            if (mesh.parent) mesh.parent.remove(mesh);
            if (mesh.geometry) mesh.geometry.dispose();
        });
        this.accessoryMeshes = [];

        const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.95, roughness: 0.1 });
        const diamondMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9, roughness: 0.05 });

        // 1. Royal Tiara
        if (this.style.accessories.tiara) {
            const tiaraGroup = new THREE.Group();
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.008, 10, 24, Math.PI), goldMat);
            ring.rotation.x = Math.PI / 2;
            ring.position.set(0, 0.18, 0.02);
            tiaraGroup.add(ring);

            for (let s = -2; s <= 2; s++) {
                const height = 0.06 - Math.abs(s) * 0.012;
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.012, height, 8), diamondMat);
                spike.position.set(s * 0.038, 0.20 + height / 2, 0.11 - Math.abs(s) * 0.01);
                tiaraGroup.add(spike);
            }
            this.bones.head.add(tiaraGroup);
            this.accessoryMeshes.push(tiaraGroup);
        }

        // 2. Giant Runway Angel Wings
        if (this.style.accessories.wings) {
            const wingsGroup = new THREE.Group();
            wingsGroup.position.set(0, 0.1, -0.15);

            for (let side of [-1, 1]) {
                const wing = new THREE.Group();
                wing.position.set(side * 0.12, 0.1, 0);

                for (let f = 0; f < 8; f++) {
                    const featherGeo = new THREE.ConeGeometry(0.04, 0.5 + f * 0.08, 8);
                    featherGeo.scale(1, 1, 0.2);
                    const feather = new THREE.Mesh(featherGeo, goldMat);
                    feather.rotation.z = side * (0.6 + f * 0.22);
                    feather.rotation.y = side * 0.2;
                    feather.position.set(side * (0.15 + f * 0.06), (f * 0.08), -f * 0.02);
                    wing.add(feather);
                }
                wingsGroup.add(wing);
            }
            this.bones.chest.add(wingsGroup);
            this.accessoryMeshes.push(wingsGroup);
        }

        // 3. Cat-Eye Sunglasses
        if (this.style.accessories.glasses) {
            const glassesGroup = new THREE.Group();
            glassesGroup.position.set(0, 0.088, 0.115);

            const glassMat = new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 0.1,
                metalness: 0.95
            });

            const meshL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, 0.01), glassMat);
            meshL.position.set(0.048, 0, 0);
            meshL.rotation.z = 0.15;
            const meshR = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, 0.01), glassMat);
            meshR.position.set(-0.048, 0, 0);
            meshR.rotation.z = -0.15;

            const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.005, 0.008), goldMat);
            glassesGroup.add(meshL, meshR, bridge);

            this.bones.head.add(glassesGroup);
            this.accessoryMeshes.push(glassesGroup);
        }

        // 4. Choker Necklace & Earrings
        if (this.style.accessories.jewelry) {
            const jewelGroup = new THREE.Group();
            const choker = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.008, 12, 24), diamondMat);
            choker.rotation.x = Math.PI / 2;
            choker.position.set(0, 0.06, 0);
            jewelGroup.add(choker);

            [-0.085, 0.085].forEach(x => {
                const drop = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.05, 8), diamondMat);
                drop.position.set(x, 0.05, -0.01);
                drop.rotation.x = Math.PI;
                jewelGroup.add(drop);
            });
            this.bones.neck.add(jewelGroup);
            this.accessoryMeshes.push(jewelGroup);
        }

        // 5. Luxury Hand Clutch
        if (this.style.accessories.clutch) {
            const clutch = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.03), goldMat);
            clutch.position.set(0, -0.06, 0.02);
            clutch.rotation.y = 0.3;
            this.bones.leftHand.add(clutch);
            this.accessoryMeshes.push(clutch);
        }
    }

    // ================= ANIMATION & MOTIONS =================
    update(deltaTime) {
        if (this.animState === 'walk') {
            this.walkTime += deltaTime * 3.8;
            this.animateWalk(this.walkTime);
        } else if (this.animState === 'pose') {
            this.poseTime += deltaTime;
            this.animatePose(this.currentPose, this.poseTime);
        } else {
            this.walkTime += deltaTime * 1.5;
            this.animateIdle(this.walkTime);
        }
    }

    animateIdle(t) {
        this.bones.chest.position.y = 0.24 + Math.sin(t * 1.8) * 0.006;
        this.bones.hips.rotation.z = Math.sin(t * 0.8) * 0.03;
        this.bones.head.rotation.y = Math.sin(t * 0.6) * 0.06;
        this.bones.head.rotation.x = -0.02 + Math.sin(t * 1.2) * 0.02;

        this.lerpRotation(this.bones.leftArm, 0, 0, 0.15, 0.1);
        this.lerpRotation(this.bones.rightArm, 0, 0, -0.15, 0.1);
        this.lerpRotation(this.bones.leftForearm, 0.1, 0, 0, 0.1);
        this.lerpRotation(this.bones.rightForearm, 0.1, 0, 0, 0.1);
        this.lerpRotation(this.bones.leftThigh, 0, 0, 0, 0.1);
        this.lerpRotation(this.bones.rightThigh, 0, 0, 0, 0.1);
        this.lerpRotation(this.bones.leftShin, 0, 0, 0, 0.1);
        this.lerpRotation(this.bones.rightShin, 0, 0, 0, 0.1);
    }

    animateWalk(t) {
        const hipSway = Math.sin(t);
        const legPhase = Math.sin(t);

        // 1. Pelvis Swivel
        this.bones.hips.rotation.z = hipSway * 0.16;
        this.bones.hips.rotation.y = -legPhase * 0.12;
        this.bones.hips.position.y = 1.05 + Math.abs(Math.sin(t * 2)) * 0.035;

        // 2. Torso & Chest Counter-Twist
        this.bones.torso.rotation.y = legPhase * 0.14;
        this.bones.chest.rotation.z = -hipSway * 0.08;
        this.bones.chest.rotation.y = legPhase * 0.10;

        // 3. Head Stays Forward
        this.bones.head.rotation.y = -legPhase * 0.04;
        this.bones.head.rotation.z = -hipSway * 0.05;

        // 4. Legs
        const leftLegSwing = legPhase;
        const rightLegSwing = -legPhase;

        this.bones.leftThigh.rotation.x = leftLegSwing * 0.58;
        this.bones.leftThigh.rotation.z = -0.04 + hipSway * 0.04;
        this.bones.leftShin.rotation.x = (leftLegSwing < 0) ? Math.max(0, -leftLegSwing * 0.95) : 0.05;

        this.bones.rightThigh.rotation.x = rightLegSwing * 0.58;
        this.bones.rightThigh.rotation.z = 0.04 + hipSway * 0.04;
        this.bones.rightShin.rotation.x = (rightLegSwing < 0) ? Math.max(0, -rightLegSwing * 0.95) : 0.05;

        // 5. Arms
        this.bones.leftArm.rotation.x = -leftLegSwing * 0.45;
        this.bones.leftArm.rotation.z = 0.14;
        this.bones.leftForearm.rotation.x = 0.25 + Math.max(0, leftLegSwing * 0.3);

        this.bones.rightArm.rotation.x = -rightLegSwing * 0.45;
        this.bones.rightArm.rotation.z = -0.14;
        this.bones.rightForearm.rotation.x = 0.25 + Math.max(0, rightLegSwing * 0.3);

        // Sound trigger
        const currentSide = (legPhase > 0) ? 1 : -1;
        if (currentSide !== this.lastStepSide) {
            this.lastStepSide = currentSide;
            if (window.fashionAudio) window.fashionAudio.playHeelStep();
        }
    }

    animatePose(pose, t) {
        switch (pose) {
            case 'pose_hip': {
                this.lerpRotation(this.bones.hips, 0, 0.25, 0.18, 0.15);
                this.lerpRotation(this.bones.torso, 0, -0.15, -0.08, 0.15);
                this.lerpRotation(this.bones.chest, 0, -0.10, -0.05, 0.15);
                this.lerpRotation(this.bones.head, -0.05, -0.22, 0.15, 0.15);

                this.lerpRotation(this.bones.rightArm, 0.1, 0, -0.65, 0.18);
                this.lerpRotation(this.bones.rightForearm, 1.45, 0.2, 0, 0.18);

                this.lerpRotation(this.bones.leftArm, 0.15, 0, 0.22, 0.15);
                this.lerpRotation(this.bones.leftForearm, 0.4, 0, 0, 0.15);

                this.lerpRotation(this.bones.leftThigh, 0, 0, 0.05, 0.15);
                this.lerpRotation(this.bones.leftShin, 0, 0, 0, 0.15);
                this.lerpRotation(this.bones.rightThigh, 0.25, 0.1, -0.12, 0.15);
                this.lerpRotation(this.bones.rightShin, 0.15, 0, 0, 0.15);
                break;
            }

            case 'pose_spin': {
                const spinAngle = t * 4.2;
                this.group.rotation.y = spinAngle;

                this.lerpRotation(this.bones.leftArm, -0.4, 0, 1.1, 0.2);
                this.lerpRotation(this.bones.rightArm, -0.4, 0, -1.1, 0.2);
                this.lerpRotation(this.bones.leftForearm, 0.8, 0, 0, 0.2);
                this.lerpRotation(this.bones.rightForearm, 0.8, 0, 0, 0.2);

                this.lerpRotation(this.bones.rightThigh, 0.35, 0, 0.15, 0.2);
                this.lerpRotation(this.bones.rightShin, 0.65, 0, 0, 0.2);
                break;
            }

            case 'pose_kiss': {
                this.lerpRotation(this.bones.hips, 0, 0.12, 0.12, 0.15);
                this.lerpRotation(this.bones.head, -0.05, 0.15, -0.12, 0.15);

                this.lerpRotation(this.bones.rightArm, -0.7, 0.3, -0.3, 0.2);
                this.lerpRotation(this.bones.rightForearm, 1.85, 0, 0, 0.2);

                this.lerpRotation(this.bones.leftArm, 0.1, 0, 0.55, 0.15);
                this.lerpRotation(this.bones.leftForearm, 1.2, 0, 0, 0.15);
                break;
            }

            case 'pose_power': {
                this.lerpRotation(this.bones.hips, 0, 0, 0, 0.18);
                this.lerpRotation(this.bones.head, -0.15, 0, 0, 0.18);

                this.lerpRotation(this.bones.leftArm, 0.1, 0, 0.72, 0.18);
                this.lerpRotation(this.bones.leftForearm, 1.5, -0.15, 0, 0.18);

                this.lerpRotation(this.bones.rightArm, 0.1, 0, -0.72, 0.18);
                this.lerpRotation(this.bones.rightForearm, 1.5, 0.15, 0, 0.18);

                this.lerpRotation(this.bones.leftThigh, 0, 0, 0.2, 0.18);
                this.lerpRotation(this.bones.rightThigh, 0, 0, -0.2, 0.18);
                break;
            }
        }
    }

    lerpRotation(bone, targetX, targetY, targetZ, speed) {
        bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, targetX, speed);
        bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, targetY, speed);
        bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, targetZ, speed);
    }
}

window.FashionModel = FashionModel;
