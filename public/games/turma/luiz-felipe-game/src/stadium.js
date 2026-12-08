import * as THREE from '../libs/three.module.js';
import { TextureGenerator } from './textures.js';

export class Stadium {
    constructor(scene) {
        this.scene = scene;
        this.fieldLength = 64; // X: -32 to +32
        this.fieldWidth = 40;  // Z: -20 to +20
        this.goalWidth = 8;    // Z: -4 to +4
        this.goalHeight = 3.0; // Y: 0 to 3
        this.goalDepth = 2.2;

        this.goalPostsA = [];
        this.goalPostsB = [];
        this.adBoards = [];

        this.init();
    }

    init() {
        this.createField();
        this.createGoals();
        this.createAdBoards();
        this.createGrandstands();
        this.createFloodlights();
        this.createCornerFlags();
    }

    createField() {
        // Main Grass Pitch
        const fieldGeo = new THREE.PlaneGeometry(this.fieldLength, this.fieldWidth);
        const fieldTex = TextureGenerator.createFieldTexture();
        const fieldMat = new THREE.MeshStandardMaterial({
            map: fieldTex,
            roughness: 0.85,
            metalness: 0.1
        });
        const fieldMesh = new THREE.Mesh(fieldGeo, fieldMat);
        fieldMesh.rotation.x = -Math.PI / 2;
        fieldMesh.receiveShadow = true;
        this.scene.add(fieldMesh);

        // Outer Turf & Running Track Surround
        const outerGeo = new THREE.PlaneGeometry(this.fieldLength + 14, this.fieldWidth + 12);
        const outerMat = new THREE.MeshStandardMaterial({
            color: 0x1b4332,
            roughness: 0.95
        });
        const outerMesh = new THREE.Mesh(outerGeo, outerMat);
        outerMesh.rotation.x = -Math.PI / 2;
        outerMesh.position.y = -0.02;
        outerMesh.receiveShadow = true;
        this.scene.add(outerMesh);

        // Concrete apron / walkway
        const apronGeo = new THREE.PlaneGeometry(this.fieldLength + 22, this.fieldWidth + 18);
        const apronMat = new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            roughness: 0.7
        });
        const apronMesh = new THREE.Mesh(apronGeo, apronMat);
        apronMesh.rotation.x = -Math.PI / 2;
        apronMesh.position.y = -0.05;
        apronMesh.receiveShadow = true;
        this.scene.add(apronMesh);
    }

    createGoals() {
        const postRadius = 0.12;
        const postMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            roughness: 0.3,
            metalness: 0.4
        });

        const netMat = new THREE.MeshStandardMaterial({
            map: TextureGenerator.createNetTexture(),
            transparent: true,
            opacity: 0.75,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        // Function to build one goal
        const buildGoal = (team, xPos, facingDir) => {
            const goalGroup = new THREE.Group();
            const postsList = [];

            // Left post (Z = -goalWidth / 2)
            const postGeo = new THREE.CylinderGeometry(postRadius, postRadius, this.goalHeight, 16);
            const leftPost = new THREE.Mesh(postGeo, postMat);
            leftPost.position.set(0, this.goalHeight / 2, -this.goalWidth / 2);
            leftPost.castShadow = true;
            leftPost.receiveShadow = true;
            goalGroup.add(leftPost);
            postsList.push({
                x: xPos,
                z: -this.goalWidth / 2,
                radius: postRadius,
                height: this.goalHeight
            });

            // Right post (Z = goalWidth / 2)
            const rightPost = new THREE.Mesh(postGeo, postMat);
            rightPost.position.set(0, this.goalHeight / 2, this.goalWidth / 2);
            rightPost.castShadow = true;
            rightPost.receiveShadow = true;
            goalGroup.add(rightPost);
            postsList.push({
                x: xPos,
                z: this.goalWidth / 2,
                radius: postRadius,
                height: this.goalHeight
            });

            // Crossbar
            const barGeo = new THREE.CylinderGeometry(postRadius, postRadius, this.goalWidth, 16);
            const bar = new THREE.Mesh(barGeo, postMat);
            bar.rotation.x = Math.PI / 2;
            bar.position.set(0, this.goalHeight, 0);
            bar.castShadow = true;
            goalGroup.add(bar);

            // Back Net Support Frame (diagonal tubes)
            const backPostGeo = new THREE.CylinderGeometry(0.06, 0.06, this.goalDepth * 1.3, 8);
            const backMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8 });

            const leftBack = new THREE.Mesh(backPostGeo, backMat);
            leftBack.rotation.z = facingDir * 0.7;
            leftBack.position.set(facingDir * this.goalDepth * 0.45, this.goalHeight * 0.5, -this.goalWidth / 2);
            goalGroup.add(leftBack);

            const rightBack = new THREE.Mesh(backPostGeo, backMat);
            rightBack.rotation.z = facingDir * 0.7;
            rightBack.position.set(facingDir * this.goalDepth * 0.45, this.goalHeight * 0.5, this.goalWidth / 2);
            goalGroup.add(rightBack);

            // Net Mesh Geometry (Back wall, Top, and Sides)
            // Back wall of net
            const netBackGeo = new THREE.PlaneGeometry(this.goalWidth, this.goalHeight);
            const netBack = new THREE.Mesh(netBackGeo, netMat);
            netBack.rotation.y = Math.PI / 2;
            netBack.position.set(facingDir * this.goalDepth, this.goalHeight / 2, 0);
            goalGroup.add(netBack);

            // Top slope of net
            const netTopGeo = new THREE.PlaneGeometry(this.goalDepth, this.goalWidth);
            const netTop = new THREE.Mesh(netTopGeo, netMat);
            netTop.rotation.x = Math.PI / 2;
            netTop.position.set(facingDir * this.goalDepth / 2, this.goalHeight, 0);
            goalGroup.add(netTop);

            // Left side net
            const netSideGeo = new THREE.PlaneGeometry(this.goalDepth, this.goalHeight);
            const netLeft = new THREE.Mesh(netSideGeo, netMat);
            netLeft.position.set(facingDir * this.goalDepth / 2, this.goalHeight / 2, -this.goalWidth / 2);
            goalGroup.add(netLeft);

            // Right side net
            const netRight = new THREE.Mesh(netSideGeo, netMat);
            netRight.position.set(facingDir * this.goalDepth / 2, this.goalHeight / 2, this.goalWidth / 2);
            goalGroup.add(netRight);

            goalGroup.position.x = xPos;
            this.scene.add(goalGroup);
            return postsList;
        };

        // Goal A (Left: X = -32, facing +1)
        this.goalPostsA = buildGoal('TeamA', -this.fieldLength / 2, -1);

        // Goal B (Right: X = +32, facing -1)
        this.goalPostsB = buildGoal('TeamB', this.fieldLength / 2, 1);
    }

    createAdBoards() {
        const boardHeight = 1.0;
        const boardDepth = 0.3;
        const boardMat = new THREE.MeshStandardMaterial({
            map: TextureGenerator.createAdBoardTexture(),
            roughness: 0.3,
            metalness: 0.1,
            emissive: 0x0f172a,
            emissiveIntensity: 0.4
        });

        // Top sideline board (Z = -20 - 1.5)
        const topBoardGeo = new THREE.BoxGeometry(this.fieldLength + 4, boardHeight, boardDepth);
        const topBoard = new THREE.Mesh(topBoardGeo, boardMat);
        topBoard.position.set(0, boardHeight / 2, -this.fieldWidth / 2 - 1.6);
        topBoard.castShadow = true;
        this.scene.add(topBoard);

        // Bottom sideline board (Z = +20 + 1.5)
        const bottomBoard = new THREE.Mesh(topBoardGeo, boardMat);
        bottomBoard.position.set(0, boardHeight / 2, this.fieldWidth / 2 + 1.6);
        bottomBoard.castShadow = true;
        this.scene.add(bottomBoard);

        // Behind Goal A boards (leaving goal mouth open)
        const goalSideW = (this.fieldWidth - this.goalWidth) / 2 - 1.5;
        const endBoardGeo = new THREE.BoxGeometry(boardDepth, boardHeight, goalSideW);

        // Left goal top side
        const endA1 = new THREE.Mesh(endBoardGeo, boardMat);
        endA1.position.set(-this.fieldLength / 2 - 3.2, boardHeight / 2, -this.fieldWidth / 4 - 2);
        this.scene.add(endA1);

        // Left goal bottom side
        const endA2 = new THREE.Mesh(endBoardGeo, boardMat);
        endA2.position.set(-this.fieldLength / 2 - 3.2, boardHeight / 2, this.fieldWidth / 4 + 2);
        this.scene.add(endA2);

        // Right goal top side
        const endB1 = new THREE.Mesh(endBoardGeo, boardMat);
        endB1.position.set(this.fieldLength / 2 + 3.2, boardHeight / 2, -this.fieldWidth / 4 - 2);
        this.scene.add(endB1);

        // Right goal bottom side
        const endB2 = new THREE.Mesh(endBoardGeo, boardMat);
        endB2.position.set(this.fieldLength / 2 + 3.2, boardHeight / 2, this.fieldWidth / 4 + 2);
        this.scene.add(endB2);
    }

    createGrandstands() {
        // Multi-tiered stands on four sides
        const createStand = (width, depth, tiers, x, y, z, rotY) => {
            const standGroup = new THREE.Group();
            const colors = [0x1e3a8a, 0xb91c1c, 0xfacc15, 0xffffff, 0x15803d, 0x0284c7];

            for (let t = 0; t < tiers; t++) {
                const stepH = 0.85;
                const stepD = 1.1;
                const tierGeo = new THREE.BoxGeometry(width, stepH, stepD);
                const tierMat = new THREE.MeshStandardMaterial({
                    color: 0x334155,
                    roughness: 0.8
                });
                const tier = new THREE.Mesh(tierGeo, tierMat);
                tier.position.set(0, t * stepH + stepH / 2, t * stepD);
                standGroup.add(tier);

                // Crowd Spectators (dense colorful animated dots/cubes)
                const crowdCount = Math.floor(width * 2.2);
                const crowdGeo = new THREE.BoxGeometry(0.35, 0.45, 0.3);
                for (let c = 0; c < crowdCount; c++) {
                    const cMat = new THREE.MeshBasicMaterial({
                        color: colors[Math.floor(Math.random() * colors.length)]
                    });
                    const fan = new THREE.Mesh(crowdGeo, cMat);
                    fan.position.set(
                        -width / 2 + (c / crowdCount) * width + (Math.random() - 0.5) * 0.3,
                        t * stepH + stepH + 0.22 + (Math.random() * 0.05),
                        t * stepD
                    );
                    standGroup.add(fan);
                }
            }

            standGroup.position.set(x, y, z);
            standGroup.rotation.y = rotY;
            this.scene.add(standGroup);
        };

        // Long side North
        createStand(this.fieldLength + 10, 8, 8, 0, 0, -this.fieldWidth / 2 - 4, 0);
        // Long side South
        createStand(this.fieldLength + 10, 8, 8, 0, 0, this.fieldWidth / 2 + 4, Math.PI);
        // Goal side West (behind Goal A)
        createStand(this.fieldWidth + 6, 8, 7, -this.fieldLength / 2 - 5, 0, 0, Math.PI / 2);
        // Goal side East (behind Goal B)
        createStand(this.fieldWidth + 6, 8, 7, this.fieldLength / 2 + 5, 0, 0, -Math.PI / 2);
    }

    createFloodlights() {
        const towerHeight = 22;
        const cornerX = this.fieldLength / 2 + 5;
        const cornerZ = this.fieldWidth / 2 + 5;

        const towerPositions = [
            { x: -cornerX, z: -cornerZ, aimX: -10, aimZ: -8 },
            { x: cornerX, z: -cornerZ, aimX: 10, aimZ: -8 },
            { x: -cornerX, z: cornerZ, aimX: -10, aimZ: 8 },
            { x: cornerX, z: cornerZ, aimX: 10, aimZ: 8 }
        ];

        const poleMat = new THREE.MeshStandardMaterial({
            color: 0x475569,
            metalness: 0.6,
            roughness: 0.4
        });

        const lampMat = new THREE.MeshBasicMaterial({
            color: 0xffffff
        });

        towerPositions.forEach((pos) => {
            const tower = new THREE.Group();

            // Metal Mast (Lattice tower pole)
            const poleGeo = new THREE.CylinderGeometry(0.35, 0.6, towerHeight, 8);
            const pole = new THREE.Mesh(poleGeo, poleMat);
            pole.position.y = towerHeight / 2;
            pole.castShadow = true;
            tower.add(pole);

            // Light Head Frame
            const headGeo = new THREE.BoxGeometry(4, 2.5, 0.4);
            const head = new THREE.Mesh(headGeo, poleMat);
            head.position.y = towerHeight;
            head.lookAt(pos.aimX, 0, pos.aimZ);
            tower.add(head);

            // Light Bulbs array
            const bulbGeo = new THREE.SphereGeometry(0.35, 8, 8);
            for (let bx = -1.4; bx <= 1.4; bx += 0.9) {
                for (let by = -0.7; by <= 0.7; by += 0.7) {
                    const bulb = new THREE.Mesh(bulbGeo, lampMat);
                    bulb.position.set(bx, by, 0.25);
                    head.add(bulb);
                }
            }

            // Real Spotlight for dynamic illumination & shadows
            const spot = new THREE.SpotLight(0xfff7ed, 1.8, 80, Math.PI / 4, 0.4, 1.2);
            spot.position.set(0, towerHeight, 0);
            spot.target.position.set(pos.aimX, 0, pos.aimZ);
            spot.castShadow = true;
            spot.shadow.mapSize.width = 1024;
            spot.shadow.mapSize.height = 1024;
            spot.shadow.camera.near = 5;
            spot.shadow.camera.far = 90;
            spot.shadow.bias = -0.001;

            tower.add(spot);
            tower.add(spot.target);

            tower.position.set(pos.x, 0, pos.z);
            this.scene.add(tower);
        });

        // Main overhead stadium directional light for crisp definition
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        dirLight.position.set(10, 35, 15);
        this.scene.add(dirLight);

        // Ambient Light for overall stadium glow
        const amb = new THREE.AmbientLight(0xffffff, 1.1);
        this.scene.add(amb);

        // Hemisphere light (sky vs turf bounce)
        const hemi = new THREE.HemisphereLight(0xbae6fd, 0x166534, 0.85);
        this.scene.add(hemi);
    }

    createCornerFlags() {
        const flagPoleGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 });
        const flagGeo = new THREE.PlaneGeometry(0.45, 0.3);
        const flagMat = new THREE.MeshStandardMaterial({ color: 0xef4444, side: THREE.DoubleSide });

        const corners = [
            { x: -this.fieldLength / 2, z: -this.fieldWidth / 2 },
            { x: this.fieldLength / 2, z: -this.fieldWidth / 2 },
            { x: -this.fieldLength / 2, z: this.fieldWidth / 2 },
            { x: this.fieldLength / 2, z: this.fieldWidth / 2 }
        ];

        corners.forEach((c) => {
            const flagGroup = new THREE.Group();
            const pole = new THREE.Mesh(flagPoleGeo, poleMat);
            pole.position.y = 0.8;
            flagGroup.add(pole);

            const flag = new THREE.Mesh(flagGeo, flagMat);
            flag.position.set(0.22, 1.4, 0);
            flagGroup.add(flag);

            flagGroup.position.set(c.x, 0, c.z);
            this.scene.add(flagGroup);
        });
    }
}
