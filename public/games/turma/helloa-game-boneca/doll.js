// doll.js - Beautiful Stylized Chibi Doll with Vector-Clean Face, Harmonious Proportions & Voluminous Hair
class Doll {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();
        this.scene.add(this.group);

        // State customization
        this.state = {
            skinColor: '#FBD7C8',        // Natural glowing peach skin
            eyeColor: '#2563EB',         // Sapphire blue
            eyeshadowColor: '#FFAAA6',   // Soft rose
            blushColor: '#FF6584',       // Sweet pink blush
            lipColor: '#FF4D6D',         // Cherry gloss lips
            hairColor: '#FF6584',        // Candy pink hair
            hairStyle: 'twintails',      // twintails, princess, buns, bob, braid
            outfit: 'princess',          // princess, lolita, casual, fairy, idol, pajama
            outfitColor1: '#FF4D6D',     // Vibrant rose
            outfitColor2: '#FFF5F8',     // Pastel cream
            shoes: 'maryjane',           // maryjane, ballet, sneakers, heels
            shoesColor: '#FF4D6D',
            headwear: 'tiara',           // none, tiara, catears, bunnyears, bigbow, halo
            glasses: 'none',             // none, round, heart
            neckwear: 'choker',          // none, choker, pearls
            handheld: 'wand',            // none, wand, teddy, bag, icecream
            wings: 'fairy',              // none, fairy, angel
            pet: 'bunny',                // none, bunny, kitten, cloud
            pose: 'idle'                 // idle, wave, peace, spin, model
        };

        this.parts = {};
        this.pivots = {};
        this.materials = {};
        this.currentHairGroup = null;
        this.currentOutfitGroup = null;
        this.currentShoesGroup = null;
        this.currentAccessories = {};
        this.currentPetGroup = null;

        // Animation timers
        this.idleTime = 0;
        this.blinkTimer = 0;
        this.isBlinking = false;
        this.isSpinning = false;
        this.spinProgress = 0;

        this.initMaterials();
        this.buildBody();
        this.updateFaceTexture();
        this.setHair(this.state.hairStyle);
        this.setOutfit(this.state.outfit);
        this.setShoes(this.state.shoes);
        this.setHeadwear(this.state.headwear);
        this.setGlasses(this.state.glasses);
        this.setNeckwear(this.state.neckwear);
        this.setHandheld(this.state.handheld);
        this.setWings(this.state.wings);
        this.setPet(this.state.pet);
    }

    initMaterials() {
        this.materials.skin = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.state.skinColor),
            roughness: 0.6,
            metalness: 0.02
        });

        this.materials.hair = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.state.hairColor),
            roughness: 0.38,
            metalness: 0.05
        });

        this.materials.cloth1 = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.state.outfitColor1),
            roughness: 0.45,
            metalness: 0.02
        });

        this.materials.cloth2 = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.state.outfitColor2),
            roughness: 0.45,
            metalness: 0.02
        });

        this.materials.shoes = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.state.shoesColor),
            roughness: 0.3,
            metalness: 0.05
        });

        this.materials.socks = new THREE.MeshStandardMaterial({
            color: 0xFFFFFF,
            roughness: 0.6
        });

        this.materials.gold = new THREE.MeshStandardMaterial({
            color: 0xFFD166,
            roughness: 0.25,
            metalness: 0.8
        });

        this.materials.wings = new THREE.MeshPhysicalMaterial({
            color: 0xFFD8E4,
            transparent: true,
            opacity: 0.6,
            roughness: 0.15,
            metalness: 0.1,
            side: THREE.DoubleSide
        });
    }

    // High Resolution 2D Canvas Procedural Face (Crystal Clean Anime Eyes & Smile)
    generateFaceTexture(isBlinking = false) {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 1024, 1024);

        // 1. Soft Airbrushed Cheeks Blush
        const drawBlush = (x, y) => {
            const rad = ctx.createRadialGradient(x, y, 0, x, y, 75);
            rad.addColorStop(0, this.state.blushColor + 'CC');
            rad.addColorStop(0.5, this.state.blushColor + '55');
            rad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = rad;
            ctx.beginPath();
            ctx.arc(x, y, 75, 0, Math.PI * 2);
            ctx.fill();

            // Tiny cute white sparkle dots inside blush
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(x - 25, y - 8, 4.5, 0, Math.PI * 2);
            ctx.arc(x + 20, y + 10, 3.5, 0, Math.PI * 2);
            ctx.fill();
        };

        drawBlush(300, 560);
        drawBlush(724, 560);

        // 2. Eyes
        const drawEye = (centerX, centerY, isRight = false) => {
            ctx.save();
            ctx.translate(centerX, centerY);
            if (isRight) ctx.scale(-1, 1);

            if (isBlinking) {
                // Cute closed happy curved eye ( ◠ )
                ctx.strokeStyle = '#2B1810';
                ctx.lineWidth = 15;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(0, 15, 65, 0.9 * Math.PI, 2.1 * Math.PI, false);
                ctx.stroke();

                // Eyelashes
                ctx.lineWidth = 9;
                ctx.beginPath();
                ctx.moveTo(55, 20);
                ctx.lineTo(82, 5);
                ctx.moveTo(35, 42);
                ctx.lineTo(60, 36);
                ctx.stroke();
            } else {
                // OPEN SPARKLING ANIME EYE
                // White Sclera
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.ellipse(0, 0, 95, 115, 0, 0, Math.PI * 2);
                ctx.fill();

                // Sclera subtle top shadow
                ctx.fillStyle = 'rgba(210, 220, 235, 0.4)';
                ctx.beginPath();
                ctx.ellipse(0, -35, 90, 60, 0, 0, Math.PI * 2);
                ctx.fill();

                // Iris with Gradient
                ctx.save();
                ctx.beginPath();
                ctx.ellipse(0, 0, 80, 102, 0, 0, Math.PI * 2);
                ctx.clip();

                const irisGrad = ctx.createLinearGradient(0, -90, 0, 90);
                irisGrad.addColorStop(0, '#0F172A');
                irisGrad.addColorStop(0.35, this.state.eyeColor);
                irisGrad.addColorStop(0.85, '#7DD3FC');
                irisGrad.addColorStop(1, '#E0F2FE');
                ctx.fillStyle = irisGrad;
                ctx.fill();

                // Deep Pupil
                ctx.fillStyle = '#090D16';
                ctx.beginPath();
                ctx.ellipse(0, -8, 44, 55, 0, 0, Math.PI * 2);
                ctx.fill();

                // Bright Highlights (Stars & Circles)
                ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
                // Big top-left shine
                ctx.beginPath();
                ctx.arc(-26, -35, 24, 0, Math.PI * 2);
                ctx.fill();
                // Lower right sparkle
                ctx.beginPath();
                ctx.arc(28, 28, 14, 0, Math.PI * 2);
                ctx.fill();
                // Tiny star sparkle
                ctx.beginPath();
                ctx.arc(-14, 42, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();

                // Upper Lash Line (Luscious dark espresso arch)
                ctx.strokeStyle = '#221512';
                ctx.lineWidth = 18;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.arc(0, -8, 98, 1.15 * Math.PI, 1.85 * Math.PI, false);
                ctx.stroke();

                // Winged Eyelash Tip
                ctx.lineWidth = 10;
                ctx.beginPath();
                ctx.moveTo(85, -45);
                ctx.lineTo(122, -68);
                ctx.moveTo(70, -70);
                ctx.lineTo(95, -96);
                ctx.stroke();

                // Lower delicate lash line
                ctx.lineWidth = 5;
                ctx.strokeStyle = '#6E4E42';
                ctx.beginPath();
                ctx.arc(0, 10, 88, 0.22 * Math.PI, 0.78 * Math.PI, false);
                ctx.stroke();
            }

            // Eyebrow
            ctx.strokeStyle = '#5A3D31';
            ctx.lineWidth = 8;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(-5, -135, 65, 1.25 * Math.PI, 1.82 * Math.PI, false);
            ctx.stroke();

            ctx.restore();
        };

        drawEye(335, 450, false);
        drawEye(689, 450, true);

        // 3. Cute Button Nose
        ctx.fillStyle = '#E8927C';
        ctx.beginPath();
        ctx.arc(512, 545, 4, 0, Math.PI * 2);
        ctx.fill();

        // 4. Sweet Glossy Mouth
        ctx.save();
        ctx.translate(512, 635);
        ctx.fillStyle = this.state.lipColor;
        ctx.beginPath();
        ctx.moveTo(-32, -4);
        ctx.quadraticCurveTo(0, 28, 32, -4);
        ctx.quadraticCurveTo(0, 6, -32, -4);
        ctx.fill();

        // Mouth outline
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-34, -4);
        ctx.quadraticCurveTo(0, 10, 34, -4);
        ctx.stroke();

        // Lip gloss shine
        ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.ellipse(0, 12, 10, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    // BUILD HARMONIOUS CHIBI BODY
    buildBody() {
        this.pivots.root = new THREE.Group();
        this.group.add(this.pivots.root);

        // HIPS / WAIST (y = 0.9)
        this.pivots.hips = new THREE.Group();
        this.pivots.hips.position.y = 0.9;
        this.pivots.root.add(this.pivots.hips);

        const pelvis = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.2, 0.18, 20),
            this.materials.skin
        );
        this.pivots.hips.add(pelvis);

        // SPINE / CHEST
        this.pivots.spine = new THREE.Group();
        this.pivots.spine.position.y = 0.12;
        this.pivots.hips.add(this.pivots.spine);

        const chest = new THREE.Mesh(
            new THREE.CylinderGeometry(0.19, 0.16, 0.32, 20),
            this.materials.skin
        );
        chest.position.y = 0.16;
        this.pivots.spine.add(chest);

        // SLENDER DELICATE NECK (No giant cones!)
        this.pivots.neck = new THREE.Group();
        this.pivots.neck.position.y = 0.33;
        this.pivots.spine.add(this.pivots.neck);

        const neckMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.065, 0.07, 0.1, 16),
            this.materials.skin
        );
        neckMesh.position.y = 0.05;
        this.pivots.neck.add(neckMesh);

        // CUTE CHIBI HEAD (Soft rounded chubby cheeks)
        this.pivots.head = new THREE.Group();
        this.pivots.head.position.y = 0.1;
        this.pivots.neck.add(this.pivots.head);

        const headGeo = new THREE.SphereGeometry(0.38, 32, 32);
        // Slightly wider than tall for lovely youthful chibi proportions
        headGeo.scale(1.06, 0.98, 0.96);
        this.parts.headMesh = new THREE.Mesh(headGeo, this.materials.skin);
        this.parts.headMesh.position.y = 0.32;
        this.pivots.head.add(this.parts.headMesh);

        // Front Face Projection Plane (Crisp vector eyes and makeup)
        const facePlaneGeo = new THREE.PlaneGeometry(0.72, 0.72);
        this.faceTexture = this.generateFaceTexture(false);
        const facePlane = new THREE.Mesh(
            facePlaneGeo,
            new THREE.MeshBasicMaterial({
                map: this.faceTexture,
                transparent: true,
                depthWrite: false,
                depthTest: true
            })
        );
        facePlane.position.set(0, 0.32, 0.37);
        facePlane.renderOrder = 20;
        this.pivots.head.add(facePlane);
        this.parts.facePlane = facePlane;

        // Cute Little Ears with Gold Earrings
        const earGeo = new THREE.SphereGeometry(0.07, 12, 12);
        earGeo.scale(0.5, 1.1, 0.7);
        const earL = new THREE.Mesh(earGeo, this.materials.skin);
        earL.position.set(-0.39, 0.31, 0.02);
        earL.rotation.y = -0.3;
        this.pivots.head.add(earL);

        const earR = earL.clone();
        earR.position.x = 0.39;
        earR.rotation.y = 0.3;
        this.pivots.head.add(earR);

        const earringL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), this.materials.gold);
        earringL.position.set(-0.4, 0.25, 0.02);
        this.pivots.head.add(earringL);

        const earringR = earringL.clone();
        earringR.position.x = 0.4;
        this.pivots.head.add(earringR);

        // Arms & Legs
        this.buildArms();
        this.buildLegs();
    }

    buildArms() {
        const createArm = (isRight) => {
            const side = isRight ? 1 : -1;
            const shoulder = new THREE.Group();
            shoulder.position.set(side * 0.24, 0.28, 0);
            this.pivots.spine.add(shoulder);

            const upperArm = new THREE.Group();
            shoulder.add(upperArm);

            const upperMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.055, 0.05, 0.3, 16),
                this.materials.skin
            );
            upperMesh.position.y = -0.15;
            upperArm.add(upperMesh);

            const elbow = new THREE.Group();
            elbow.position.y = -0.3;
            upperArm.add(elbow);

            const forearmMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05, 0.045, 0.28, 16),
                this.materials.skin
            );
            forearmMesh.position.y = -0.14;
            elbow.add(forearmMesh);

            const hand = new THREE.Group();
            hand.position.y = -0.28;
            elbow.add(hand);

            const handMesh = new THREE.Mesh(
                new THREE.SphereGeometry(0.055, 14, 14),
                this.materials.skin
            );
            handMesh.scale.set(0.7, 1.1, 0.8);
            handMesh.position.y = -0.03;
            hand.add(handMesh);

            // Natural resting angle alongside the dress
            shoulder.rotation.z = side * -0.12;
            elbow.rotation.x = -0.15;
            elbow.rotation.z = side * 0.06;

            return { shoulder, upper: upperArm, elbow, hand };
        };

        this.pivots.leftArm = createArm(false);
        this.pivots.rightArm = createArm(true);
    }

    buildLegs() {
        const createLeg = (isRight) => {
            const side = isRight ? 1 : -1;
            const hip = new THREE.Group();
            hip.position.set(side * 0.1, -0.06, 0);
            this.pivots.hips.add(hip);

            const thigh = new THREE.Group();
            hip.add(thigh);

            const thighMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.068, 0.4, 16),
                this.materials.skin
            );
            thighMesh.position.y = -0.2;
            thigh.add(thighMesh);

            const knee = new THREE.Group();
            knee.position.y = -0.4;
            thigh.add(knee);

            const calfMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.068, 0.055, 0.4, 16),
                this.materials.skin
            );
            calfMesh.position.y = -0.2;
            knee.add(calfMesh);

            const foot = new THREE.Group();
            foot.position.y = -0.4;
            knee.add(foot);

            const footMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.1, 0.07, 0.2),
                this.materials.skin
            );
            footMesh.position.set(0, -0.035, 0.04);
            foot.add(footMesh);

            return { hip, thigh, knee, foot };
        };

        this.pivots.leftLeg = createLeg(false);
        this.pivots.rightLeg = createLeg(true);
    }

    // UPDATE FACE TEXTURE
    updateFaceTexture() {
        if (this.parts.facePlane) {
            if (this.faceTexture) this.faceTexture.dispose();
            this.faceTexture = this.generateFaceTexture(this.isBlinking);
            this.parts.facePlane.material.map = this.faceTexture;
            this.parts.facePlane.material.needsUpdate = true;
        }
    }

    // BEAUTIFUL VOLUMINOUS HAIR (Clean sweeping bangs, soft curves, NO spiky cones!)
    setHair(styleName) {
        this.state.hairStyle = styleName;
        if (this.currentHairGroup) {
            this.pivots.head.remove(this.currentHairGroup);
            this.currentHairGroup = null;
        }

        const hair = new THREE.Group();
        this.currentHairGroup = hair;
        this.pivots.head.add(hair);

        // Smooth Scalp Cap hugging head
        const scalpGeo = new THREE.SphereGeometry(0.41, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.62);
        scalpGeo.scale(1.05, 1.0, 1.02);
        const scalp = new THREE.Mesh(scalpGeo, this.materials.hair);
        scalp.position.set(0, 0.33, -0.02);
        hair.add(scalp);

        // Cute Sweeping Anime Bangs (Soft curved fringe, NOT a stepped pyramid!)
        const bangsFringe = new THREE.Mesh(
            new THREE.SphereGeometry(0.42, 24, 16, 0, Math.PI * 0.9, 0, Math.PI * 0.4),
            this.materials.hair
        );
        bangsFringe.position.set(0, 0.33, 0.01);
        bangsFringe.rotation.x = Math.PI * 0.42;
        bangsFringe.rotation.y = -Math.PI * 0.45;
        hair.add(bangsFringe);

        // Soft Side Locks framing cheeks
        const lockL = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.02, 0.42, 12),
            this.materials.hair
        );
        lockL.position.set(-0.35, 0.18, 0.15);
        lockL.rotation.z = -0.15;
        hair.add(lockL);

        const lockR = lockL.clone();
        lockR.position.x = 0.35;
        lockR.rotation.z = 0.15;
        hair.add(lockR);

        // HAIR STYLES
        if (styleName === 'twintails') {
            // Voluminous Bouncy Pigtails
            const createTwintail = (side) => {
                const tail = new THREE.Group();
                tail.position.set(side * 0.38, 0.55, -0.1);
                hair.add(tail);

                // Ribbon Tie
                const bow = new THREE.Mesh(
                    new THREE.TorusGeometry(0.07, 0.025, 10, 20),
                    this.materials.cloth1
                );
                bow.rotation.y = Math.PI / 2;
                tail.add(bow);

                // Sweeping puffy hair curve
                for (let k = 0; k < 2; k++) {
                    const lock = new THREE.Mesh(
                        new THREE.ConeGeometry(0.12 - k * 0.03, 0.75, 14),
                        this.materials.hair
                    );
                    lock.position.set(side * (0.06 + k * 0.04), -0.38, (k - 0.5) * 0.04);
                    lock.rotation.z = -side * (0.28 + k * 0.08);
                    lock.rotation.x = Math.PI;
                    tail.add(lock);
                }
            };

            createTwintail(-1);
            createTwintail(1);

        } else if (styleName === 'princess') {
            // Elegant Long Cascading Waves
            const backHair = new THREE.Mesh(
                new THREE.CylinderGeometry(0.38, 0.48, 0.95, 24, 1, true, 0, Math.PI),
                this.materials.hair
            );
            backHair.position.set(0, -0.06, -0.18);
            backHair.rotation.y = Math.PI / 2;
            hair.add(backHair);

            const curlL = new THREE.Mesh(
                new THREE.CylinderGeometry(0.05, 0.02, 0.75, 12),
                this.materials.hair
            );
            curlL.position.set(-0.28, 0.04, 0.2);
            curlL.rotation.z = -0.12;
            hair.add(curlL);

            const curlR = curlL.clone();
            curlR.position.x = 0.28;
            curlR.rotation.z = 0.12;
            hair.add(curlR);

        } else if (styleName === 'buns') {
            // Fluffy Space Buns
            const createBun = (side) => {
                const bun = new THREE.Group();
                bun.position.set(side * 0.32, 0.7, -0.05);
                hair.add(bun);

                const bunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), this.materials.hair);
                bun.add(bunMesh);

                const scrunchie = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 10, 20), this.materials.cloth1);
                scrunchie.rotation.x = Math.PI / 2;
                bun.add(scrunchie);
            };

            createBun(-1);
            createBun(1);

        } else if (styleName === 'bob') {
            // Clean Chic Bob Cut
            const bobBack = new THREE.Mesh(
                new THREE.CylinderGeometry(0.42, 0.36, 0.48, 24, 1, true, 0, Math.PI),
                this.materials.hair
            );
            bobBack.position.set(0, 0.2, -0.08);
            bobBack.rotation.y = Math.PI / 2;
            hair.add(bobBack);

            const bobSideL = new THREE.Mesh(
                new THREE.ConeGeometry(0.14, 0.48, 12),
                this.materials.hair
            );
            bobSideL.position.set(-0.32, 0.1, 0.08);
            bobSideL.rotation.x = Math.PI;
            bobSideL.rotation.z = -0.1;
            hair.add(bobSideL);

            const bobSideR = bobSideL.clone();
            bobSideR.position.x = 0.32;
            bobSideR.rotation.z = 0.1;
            hair.add(bobSideR);

        } else if (styleName === 'braid') {
            // Side Braid with Flower Pins
            const braid = new THREE.Group();
            braid.position.set(0.32, 0.35, 0.05);
            hair.add(braid);

            for (let b = 0; b < 6; b++) {
                const link = new THREE.Mesh(
                    new THREE.SphereGeometry(0.08 - b * 0.007, 12, 12),
                    this.materials.hair
                );
                link.scale.set(1.2, 0.75, 0.85);
                link.position.set(-b * 0.025, -b * 0.12, 0.05 + b * 0.025);
                link.rotation.z = b % 2 === 0 ? 0.3 : -0.3;
                braid.add(link);

                if (b % 2 === 0) {
                    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), this.materials.cloth1);
                    fl.position.set(-b * 0.025, -b * 0.12, 0.12 + b * 0.025);
                    braid.add(fl);
                }
            }
        }
    }

    // OUTFITS & DRESSES (Proportionate, No Weird Giant Inverted Cones!)
    setOutfit(outfitName) {
        this.state.outfit = outfitName;
        if (this.currentOutfitGroup) {
            this.pivots.spine.remove(this.currentOutfitGroup);
            this.currentOutfitGroup = null;
        }

        const outfit = new THREE.Group();
        this.currentOutfitGroup = outfit;
        this.pivots.spine.add(outfit);

        if (outfitName === 'princess') {
            // Princess Ballgown
            const bodice = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.17, 0.34, 20),
                this.materials.cloth1
            );
            bodice.position.y = 0.17;
            outfit.add(bodice);

            // Delicate Golden Neckline
            const goldTrim = new THREE.Mesh(
                new THREE.TorusGeometry(0.18, 0.016, 10, 24),
                this.materials.gold
            );
            goldTrim.position.y = 0.32;
            goldTrim.rotation.x = Math.PI / 2;
            outfit.add(goldTrim);

            // Beautiful Ballgown Skirt
            const skirt1 = new THREE.Mesh(
                new THREE.ConeGeometry(0.72, 0.68, 28, 1, true),
                this.materials.cloth1
            );
            skirt1.position.y = -0.3;
            outfit.add(skirt1);

            const skirt2 = new THREE.Mesh(
                new THREE.ConeGeometry(0.78, 0.78, 28, 1, true),
                this.materials.cloth2
            );
            skirt2.position.y = -0.38;
            outfit.add(skirt2);

            const bow = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), this.materials.gold);
            bow.position.set(0, 0.02, 0.2);
            outfit.add(bow);

        } else if (outfitName === 'lolita') {
            // Lolita Kawaii Ruffled Dress
            const bodice = new THREE.Mesh(
                new THREE.CylinderGeometry(0.19, 0.17, 0.32, 20),
                this.materials.cloth1
            );
            bodice.position.y = 0.17;
            outfit.add(bodice);

            const skirt = new THREE.Mesh(
                new THREE.SphereGeometry(0.52, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
                this.materials.cloth1
            );
            skirt.position.y = -0.1;
            skirt.rotation.x = Math.PI;
            outfit.add(skirt);

            const laceHem = new THREE.Mesh(
                new THREE.TorusGeometry(0.53, 0.03, 10, 28),
                this.materials.cloth2
            );
            laceHem.position.y = -0.44;
            laceHem.rotation.x = Math.PI / 2;
            outfit.add(laceHem);

            const apron = new THREE.Mesh(
                new THREE.PlaneGeometry(0.2, 0.26),
                this.materials.cloth2
            );
            apron.position.set(0, -0.22, 0.44);
            outfit.add(apron);

        } else if (outfitName === 'casual') {
            const hoodie = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.19, 0.32, 20),
                this.materials.cloth1
            );
            hoodie.position.y = 0.18;
            outfit.add(hoodie);

            const skirt = new THREE.Mesh(
                new THREE.ConeGeometry(0.42, 0.34, 20, 1, true),
                this.materials.cloth2
            );
            skirt.position.y = -0.14;
            outfit.add(skirt);

        } else if (outfitName === 'fairy') {
            const bodice = new THREE.Mesh(
                new THREE.CylinderGeometry(0.19, 0.17, 0.32, 20),
                this.materials.cloth1
            );
            bodice.position.y = 0.17;
            outfit.add(bodice);

            const petalGroup = new THREE.Group();
            petalGroup.position.y = 0.03;
            outfit.add(petalGroup);

            for (let p = 0; p < 8; p++) {
                const angle = (p / 8) * Math.PI * 2;
                const petal = new THREE.Mesh(
                    new THREE.ConeGeometry(0.18, 0.45, 10),
                    p % 2 === 0 ? this.materials.cloth1 : this.materials.cloth2
                );
                petal.scale.set(1, 1, 0.22);
                petal.position.set(Math.sin(angle) * 0.18, -0.22, Math.cos(angle) * 0.18);
                petal.rotation.y = angle;
                petal.rotation.x = 0.3;
                petalGroup.add(petal);
            }

        } else if (outfitName === 'idol') {
            const top = new THREE.Mesh(
                new THREE.CylinderGeometry(0.2, 0.17, 0.32, 20),
                this.materials.cloth1
            );
            top.position.y = 0.17;
            outfit.add(top);

            const starBrooch = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05), this.materials.gold);
            starBrooch.position.set(-0.08, 0.26, 0.19);
            outfit.add(starBrooch);

            const tulle = new THREE.Mesh(
                new THREE.ConeGeometry(0.48, 0.38, 20, 1, true),
                this.materials.cloth2
            );
            tulle.position.y = -0.14;
            outfit.add(tulle);

        } else if (outfitName === 'pajama') {
            const romper = new THREE.Mesh(
                new THREE.CylinderGeometry(0.22, 0.2, 0.44, 20),
                this.materials.cloth1
            );
            romper.position.y = 0.12;
            outfit.add(romper);
        }
    }

    // SHOES
    setShoes(shoesName) {
        this.state.shoes = shoesName;
        if (this.currentShoesGroup) {
            this.pivots.root.remove(this.currentShoesGroup);
            this.currentShoesGroup = null;
        }

        const shoesGroup = new THREE.Group();
        this.currentShoesGroup = shoesGroup;
        this.pivots.root.add(shoesGroup);

        const addShoe = (footPivot) => {
            const holder = new THREE.Group();
            footPivot.add(holder);

            if (shoesName === 'maryjane') {
                const sockFrill = new THREE.Mesh(
                    new THREE.TorusGeometry(0.058, 0.016, 10, 16),
                    this.materials.socks
                );
                sockFrill.position.set(0, 0.05, 0);
                sockFrill.rotation.x = Math.PI / 2;
                holder.add(sockFrill);

                const shoe = new THREE.Mesh(
                    new THREE.BoxGeometry(0.11, 0.08, 0.2),
                    this.materials.shoes
                );
                shoe.position.set(0, -0.035, 0.05);
                holder.add(shoe);

            } else if (shoesName === 'ballet') {
                const slipper = new THREE.Mesh(
                    new THREE.BoxGeometry(0.1, 0.055, 0.19),
                    this.materials.shoes
                );
                slipper.position.set(0, -0.035, 0.04);
                holder.add(slipper);

                for (let r = 0; r < 3; r++) {
                    const ribbon = new THREE.Mesh(
                        new THREE.TorusGeometry(0.058, 0.01, 8, 16),
                        this.materials.shoes
                    );
                    ribbon.position.set(0, 0.03 + r * 0.06, 0);
                    ribbon.rotation.x = Math.PI / 2;
                    holder.add(ribbon);
                }

            } else if (shoesName === 'sneakers') {
                const sole = new THREE.Mesh(
                    new THREE.BoxGeometry(0.13, 0.07, 0.22),
                    this.materials.socks
                );
                sole.position.set(0, -0.045, 0.05);
                holder.add(sole);

                const sneaker = new THREE.Mesh(
                    new THREE.BoxGeometry(0.12, 0.08, 0.21),
                    this.materials.shoes
                );
                sneaker.position.set(0, 0.015, 0.04);
                holder.add(sneaker);

            } else if (shoesName === 'heels') {
                const heelShoe = new THREE.Mesh(
                    new THREE.BoxGeometry(0.1, 0.06, 0.19),
                    this.materials.shoes
                );
                heelShoe.position.set(0, -0.02, 0.04);
                holder.add(heelShoe);

                const peg = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.015, 0.01, 0.08, 10),
                    this.materials.gold
                );
                peg.position.set(0, -0.06, -0.03);
                holder.add(peg);
            }
        };

        addShoe(this.pivots.leftLeg.foot);
        addShoe(this.pivots.rightLeg.foot);
    }

    // ACCESSORIES
    setHeadwear(headwearName) {
        this.state.headwear = headwearName;
        if (this.currentAccessories.headwear) {
            this.pivots.head.remove(this.currentAccessories.headwear);
            this.currentAccessories.headwear = null;
        }
        if (headwearName === 'none') return;

        const hw = new THREE.Group();
        this.currentAccessories.headwear = hw;
        this.pivots.head.add(hw);

        if (headwearName === 'tiara') {
            const tiara = new THREE.Mesh(
                new THREE.TorusGeometry(0.28, 0.018, 10, 20, Math.PI * 0.8),
                this.materials.gold
            );
            tiara.position.set(0, 0.62, 0.14);
            tiara.rotation.x = -Math.PI / 3;
            hw.add(tiara);

            for (let s = -2; s <= 2; s++) {
                const spike = new THREE.Mesh(
                    new THREE.ConeGeometry(0.024, 0.1 + (2 - Math.abs(s)) * 0.03, 8),
                    this.materials.gold
                );
                spike.position.set(s * 0.07, 0.7 + (2 - Math.abs(s)) * 0.018, 0.21 - Math.abs(s) * 0.025);
                hw.add(spike);
            }

        } else if (headwearName === 'catears') {
            const band = new THREE.Mesh(
                new THREE.TorusGeometry(0.38, 0.02, 10, 20, Math.PI),
                this.materials.cloth1
            );
            band.position.set(0, 0.38, 0);
            band.rotation.x = Math.PI / 2;
            hw.add(band);

            const createCatEar = (side) => {
                const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 10), this.materials.cloth1);
                ear.position.set(side * 0.28, 0.74, 0.02);
                ear.rotation.z = -side * 0.35;
                hw.add(ear);

                const inner = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 8), this.materials.cloth2);
                inner.position.set(side * 0.27, 0.72, 0.05);
                inner.rotation.z = -side * 0.35;
                hw.add(inner);
            };

            createCatEar(-1);
            createCatEar(1);

        } else if (headwearName === 'bunnyears') {
            const createBunnyEar = (side) => {
                const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.035, 0.42, 12), this.materials.cloth2);
                ear.scale.set(1, 1, 0.4);
                ear.position.set(side * 0.15, 0.85, 0);
                ear.rotation.z = -side * 0.15;
                hw.add(ear);
            };

            createBunnyEar(-1);
            createBunnyEar(1);

        } else if (headwearName === 'bigbow') {
            const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 12), this.materials.cloth1);
            bowL.position.set(-0.14, 0.72, 0.06);
            bowL.rotation.z = Math.PI / 2.3;
            hw.add(bowL);

            const bowR = bowL.clone();
            bowR.position.x = 0.14;
            bowR.rotation.z = -Math.PI / 2.3;
            hw.add(bowR);

        } else if (headwearName === 'halo') {
            const halo = new THREE.Mesh(
                new THREE.TorusGeometry(0.26, 0.025, 12, 24),
                new THREE.MeshBasicMaterial({ color: 0xFFEB3B })
            );
            halo.position.set(0, 0.88, 0);
            halo.rotation.x = Math.PI / 2;
            hw.add(halo);
        }
    }

    setGlasses(glassesName) {
        this.state.glasses = glassesName;
        if (this.currentAccessories.glasses) {
            this.pivots.head.remove(this.currentAccessories.glasses);
            this.currentAccessories.glasses = null;
        }
        if (glassesName === 'none') return;

        const gl = new THREE.Group();
        this.currentAccessories.glasses = gl;
        this.pivots.head.add(gl);
        gl.position.set(0, 0.32, 0.39);

        if (glassesName === 'round') {
            const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 16), this.materials.gold);
            rimL.position.x = -0.14;
            gl.add(rimL);

            const rimR = rimL.clone();
            rimR.position.x = 0.14;
            gl.add(rimR);

        } else if (glassesName === 'heart') {
            const heartMat = new THREE.MeshBasicMaterial({ color: 0xFF4081 });
            const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 8, 16), heartMat);
            rimL.position.x = -0.14;
            gl.add(rimL);

            const rimR = rimL.clone();
            rimR.position.x = 0.14;
            gl.add(rimR);
        }
    }

    setNeckwear(neckwearName) {
        this.state.neckwear = neckwearName;
        if (this.currentAccessories.neckwear) {
            this.pivots.neck.remove(this.currentAccessories.neckwear);
            this.currentAccessories.neckwear = null;
        }
        if (neckwearName === 'none') return;

        const nw = new THREE.Group();
        this.currentAccessories.neckwear = nw;
        this.pivots.neck.add(nw);
        nw.position.set(0, 0.03, 0);

        if (neckwearName === 'choker') {
            const choker = new THREE.Mesh(
                new THREE.TorusGeometry(0.08, 0.016, 10, 20),
                this.materials.cloth1
            );
            choker.rotation.x = Math.PI / 2;
            nw.add(choker);

            const bell = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), this.materials.gold);
            bell.position.set(0, -0.015, 0.085);
            nw.add(bell);

        } else if (neckwearName === 'pearls') {
            for (let i = 0; i < 14; i++) {
                const angle = (i / 14) * Math.PI * 2;
                const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), this.materials.cloth2);
                pearl.position.set(Math.sin(angle) * 0.085, -Math.cos(angle) * 0.025, Math.cos(angle) * 0.085);
                nw.add(pearl);
            }
        }
    }

    setHandheld(handheldName) {
        this.state.handheld = handheldName;
        if (this.currentAccessories.handheld) {
            this.pivots.rightArm.hand.remove(this.currentAccessories.handheld);
            this.currentAccessories.handheld = null;
        }
        if (handheldName === 'none') return;

        const hh = new THREE.Group();
        this.currentAccessories.handheld = hh;
        this.pivots.rightArm.hand.add(hh);

        if (handheldName === 'wand') {
            const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.01, 0.4, 10), this.materials.gold);
            stick.position.set(0, 0.12, 0);
            hh.add(stick);

            const star = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.07),
                new THREE.MeshBasicMaterial({ color: 0xFFDD55 })
            );
            star.position.set(0, 0.35, 0);
            hh.add(star);

        } else if (handheldName === 'teddy') {
            const teddyMat = new THREE.MeshStandardMaterial({ color: 0xD2996E });
            const body = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), teddyMat);
            body.position.set(0, 0.06, 0.06);
            hh.add(body);

            const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), teddyMat);
            head.position.set(0, 0.18, 0.06);
            hh.add(head);

        } else if (handheldName === 'bag') {
            const bag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.15), this.materials.cloth1);
            bag.position.set(0, -0.1, 0);
            hh.add(bag);

        } else if (handheldName === 'icecream') {
            const cone = new THREE.Mesh(
                new THREE.ConeGeometry(0.045, 0.18, 10),
                new THREE.MeshStandardMaterial({ color: 0xD2A679 })
            );
            cone.rotation.x = Math.PI;
            hh.add(cone);

            const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), this.materials.cloth1);
            scoop.position.set(0, 0.12, 0);
            hh.add(scoop);
        }
    }

    setWings(wingsName) {
        this.state.wings = wingsName;
        if (this.currentAccessories.wings) {
            this.pivots.spine.remove(this.currentAccessories.wings);
            this.currentAccessories.wings = null;
        }
        if (wingsName === 'none') return;

        const wg = new THREE.Group();
        this.currentAccessories.wings = wg;
        this.pivots.spine.add(wg);
        // Position gracefully behind the back, angled back
        wg.position.set(0, 0.26, -0.16);

        if (wingsName === 'fairy') {
            const createWing = (side) => {
                const wingGroup = new THREE.Group();
                wg.add(wingGroup);

                const top = new THREE.Mesh(
                    new THREE.ConeGeometry(0.24, 0.62, 12),
                    this.materials.wings
                );
                top.scale.set(1, 1, 0.08);
                top.position.set(side * 0.22, 0.22, -0.05);
                top.rotation.z = -side * 0.75;
                top.rotation.y = side * 0.2;
                wingGroup.add(top);

                const btm = new THREE.Mesh(
                    new THREE.ConeGeometry(0.16, 0.38, 12),
                    this.materials.wings
                );
                btm.scale.set(1, 1, 0.08);
                btm.position.set(side * 0.18, -0.12, -0.05);
                btm.rotation.z = -side * 0.9;
                wingGroup.add(btm);

                return wingGroup;
            };

            this.parts.leftWing = createWing(-1);
            this.parts.rightWing = createWing(1);

        } else if (wingsName === 'angel') {
            const createAngelWing = (side) => {
                const wingGroup = new THREE.Group();
                wg.add(wingGroup);

                for (let f = 0; f < 4; f++) {
                    const feather = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.04, 0.012, 0.42 - f * 0.04, 10),
                        this.materials.cloth2
                    );
                    feather.position.set(side * (0.12 + f * 0.07), 0.16 - f * 0.07, -0.05);
                    feather.rotation.z = -side * (0.5 + f * 0.18);
                    wingGroup.add(feather);
                }
                return wingGroup;
            };

            this.parts.leftWing = createAngelWing(-1);
            this.parts.rightWing = createAngelWing(1);
        }
    }

    setPet(petName) {
        this.state.pet = petName;
        if (this.currentPetGroup) {
            this.scene.remove(this.currentPetGroup);
            this.currentPetGroup = null;
        }
        if (petName === 'none') return;

        const pet = new THREE.Group();
        this.currentPetGroup = pet;
        this.scene.add(pet);
        pet.position.set(0.85, 0.8, 0.2);

        if (petName === 'bunny') {
            const bunnyMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF });
            const pinkMat = new THREE.MeshBasicMaterial({ color: 0xFFAEC0 });

            const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), bunnyMat);
            pet.add(body);

            const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), bunnyMat);
            head.position.set(0, 0.13, 0.05);
            pet.add(head);

            const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.012, 0.2, 10), bunnyMat);
            earL.position.set(-0.04, 0.28, 0.03);
            earL.rotation.z = 0.2;
            pet.add(earL);

            const earR = earL.clone();
            earR.position.x = 0.04;
            earR.rotation.z = -0.2;
            pet.add(earR);

            const eyeMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
            const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), eyeMat);
            eyeL.position.set(-0.045, 0.14, 0.15);
            pet.add(eyeL);

            const eyeR = eyeL.clone();
            eyeR.position.x = 0.045;
            pet.add(eyeR);

            const nose = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), pinkMat);
            nose.position.set(0, 0.115, 0.16);
            pet.add(nose);

        } else if (petName === 'kitten') {
            const catMat = new THREE.MeshStandardMaterial({ color: 0xFFE2DC });
            const body = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 14), catMat);
            pet.add(body);

            const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), catMat);
            head.position.set(0, 0.12, 0.04);
            pet.add(head);

            const earL = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 8), catMat);
            earL.position.set(-0.06, 0.22, 0.04);
            earL.rotation.z = 0.3;
            pet.add(earL);

            const earR = earL.clone();
            earR.position.x = 0.06;
            earR.rotation.z = -0.3;
            pet.add(earR);

        } else if (petName === 'cloud') {
            const cloudMat = new THREE.MeshStandardMaterial({ color: 0xF0FDF4 });
            const c1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), cloudMat);
            pet.add(c1);

            const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), cloudMat);
            c2.position.set(-0.1, -0.02, 0);
            pet.add(c2);

            const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), cloudMat);
            c3.position.set(0.1, -0.015, 0);
            pet.add(c3);
        }
    }

    // UPDATE COLORS
    updateSkin() {
        this.materials.skin.color.set(this.state.skinColor);
        this.updateFaceTexture();
    }

    updateColors() {
        this.materials.hair.color.set(this.state.hairColor);
        this.materials.cloth1.color.set(this.state.outfitColor1);
        this.materials.cloth2.color.set(this.state.outfitColor2);
        this.materials.shoes.color.set(this.state.shoesColor);
        this.updateFaceTexture();
    }

    // POSES & EMOTES
    setPose(poseName) {
        this.state.pose = poseName;

        this.pivots.leftArm.shoulder.rotation.set(0, 0, -0.12);
        this.pivots.leftArm.elbow.rotation.set(-0.15, 0, 0.06);
        this.pivots.rightArm.shoulder.rotation.set(0, 0, 0.12);
        this.pivots.rightArm.elbow.rotation.set(-0.15, 0, -0.06);
        this.pivots.head.rotation.set(0, 0, 0);
        this.pivots.hips.rotation.set(0, 0, 0);

        if (poseName === 'wave') {
            this.pivots.rightArm.shoulder.rotation.z = -2.0;
            this.pivots.rightArm.shoulder.rotation.x = 0.35;
            this.pivots.rightArm.elbow.rotation.z = -0.65;
            this.pivots.head.rotation.z = -0.1;

        } else if (poseName === 'peace') {
            this.pivots.rightArm.shoulder.rotation.z = -1.9;
            this.pivots.rightArm.shoulder.rotation.x = 0.45;
            this.pivots.rightArm.elbow.rotation.x = -1.3;
            this.pivots.head.rotation.z = 0.12;

        } else if (poseName === 'spin') {
            this.isSpinning = true;
            this.spinProgress = 0;
            this.pivots.leftArm.shoulder.rotation.z = 0.85;
            this.pivots.rightArm.shoulder.rotation.z = -0.85;

        } else if (poseName === 'model') {
            this.pivots.hips.rotation.z = 0.08;
            this.pivots.head.rotation.z = 0.06;
            this.pivots.rightArm.shoulder.rotation.z = -0.5;
            this.pivots.rightArm.elbow.rotation.z = -1.0;
            this.pivots.leftArm.shoulder.rotation.z = 0.3;
        }
    }

    // ANIMATION TICK
    update(deltaTime) {
        this.idleTime += deltaTime;

        // Blinking
        this.blinkTimer += deltaTime;
        if (this.blinkTimer > 3.6) {
            this.isBlinking = true;
            this.updateFaceTexture();
            setTimeout(() => {
                this.isBlinking = false;
                this.updateFaceTexture();
            }, 130);
            this.blinkTimer = Math.random() * 0.8;
        }

        // Breathing
        const breath = Math.sin(this.idleTime * 2.2) * 0.012;
        this.pivots.spine.position.y = 0.12 + breath;

        // Waving
        if (this.state.pose === 'wave') {
            this.pivots.rightArm.elbow.rotation.z = -0.65 + Math.sin(this.idleTime * 7) * 0.28;
        }

        // Spinning
        if (this.isSpinning) {
            this.spinProgress += deltaTime * 5;
            this.group.rotation.y = this.spinProgress;
            if (this.spinProgress >= Math.PI * 2) {
                this.group.rotation.y = 0;
                this.isSpinning = false;
                this.setPose('idle');
            }
        }

        // Flapping Wings
        if (this.parts.leftWing && this.parts.rightWing) {
            const flap = Math.sin(this.idleTime * 6) * 0.25;
            this.parts.leftWing.rotation.y = flap;
            this.parts.rightWing.rotation.y = -flap;
        }

        // Floating Pet
        if (this.currentPetGroup) {
            this.currentPetGroup.position.y = 0.8 + Math.sin(this.idleTime * 2.6) * 0.07;
            this.currentPetGroup.rotation.y = Math.sin(this.idleTime * 1.3) * 0.12;
        }
    }
}

window.Doll = Doll;
