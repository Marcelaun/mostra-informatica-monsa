/**
 * 3D Rider Model & Mounted Animation
 * Rancho Esperança - Jogo de Cavalo 3D
 */

class RiderModel {
    constructor() {
        this.group = new THREE.Group();
        this.bones = {};
        this.materials = {};
        this.isMounted = false;

        this.initMaterials();
        this.buildRider();
    }

    initMaterials() {
        this.materials.shirt = new THREE.MeshStandardMaterial({
            color: 0x1d3557, // Azul marinho elegante
            roughness: 0.65
        });

        this.materials.pants = new THREE.MeshStandardMaterial({
            color: 0xf1faee, // Culotes brancos / bege de montaria
            roughness: 0.7
        });

        this.materials.boots = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a, // Botas de couro preto brilhante
            roughness: 0.35,
            metalness: 0.2
        });

        this.materials.skin = new THREE.MeshStandardMaterial({
            color: 0xdfb08c, // Tom de pele caloroso
            roughness: 0.8
        });

        this.materials.helmet = new THREE.MeshStandardMaterial({
            color: 0x111111, // Capacete de veludo preto
            roughness: 0.3,
            metalness: 0.3
        });

        this.materials.vest = new THREE.MeshStandardMaterial({
            color: 0x8b263e, // Colete de montaria vinho nobre
            roughness: 0.6
        });
    }

    buildRider() {
        const root = new THREE.Group();
        this.group.add(root);
        this.bones.root = root;

        // Quadril / Assento do cavaleiro
        const pelvis = new THREE.Group();
        pelvis.position.set(0, 0.42, 0);
        root.add(pelvis);
        this.bones.pelvis = pelvis;

        // Tronco / Coluna vertebral
        const spine = new THREE.Group();
        pelvis.add(spine);
        this.bones.spine = spine;

        // Tronco com colete e camisa
        const torsoGeo = new THREE.CylinderGeometry(0.24, 0.2, 0.55, 10);
        torsoGeo.scale(1.15, 1, 0.75);
        const torso = new THREE.Mesh(torsoGeo, this.materials.vest);
        torso.castShadow = true;
        torso.position.set(0, 0.32, 0);
        spine.add(torso);

        // Pescoço e Cabeça
        const neckGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.14, 8);
        const neck = new THREE.Mesh(neckGeo, this.materials.skin);
        neck.position.set(0, 0.62, 0);
        spine.add(neck);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.78, 0);
        spine.add(headGroup);
        this.bones.head = headGroup;

        // Rosto
        const headGeo = new THREE.SphereGeometry(0.14, 12, 10);
        const headMesh = new THREE.Mesh(headGeo, this.materials.skin);
        headMesh.castShadow = true;
        headGroup.add(headMesh);

        // Capacete clássico de hipismo (Toque) com aba
        const helmetGeo = new THREE.SphereGeometry(0.155, 14, 10);
        helmetGeo.scale(1, 0.95, 1.05);
        const helmet = new THREE.Mesh(helmetGeo, this.materials.helmet);
        helmet.position.set(0, 0.05, 0);
        headGroup.add(helmet);

        const brimGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.02, 12, 1, false, -Math.PI / 3, Math.PI * 0.66);
        const brim = new THREE.Mesh(brimGeo, this.materials.helmet);
        brim.position.set(0, 0.02, 0.09);
        brim.rotation.x = 0.15;
        headGroup.add(brim);

        // --- BRAÇOS E RÉDEAS ---
        const buildArm = (side) => {
            const xSign = side === 'L' ? 1 : -1;
            const shoulder = new THREE.Group();
            shoulder.position.set(xSign * 0.26, 0.52, 0);
            spine.add(shoulder);

            // Braço superior
            const upperGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.28, 8);
            const upper = new THREE.Mesh(upperGeo, this.materials.shirt);
            upper.position.set(0, -0.14, 0);
            shoulder.add(upper);

            // Cotovelo
            const elbow = new THREE.Group();
            elbow.position.set(0, -0.28, 0);
            shoulder.add(elbow);

            // Antebraço estendido à frente segurando as rédeas
            const lowerGeo = new THREE.CylinderGeometry(0.055, 0.045, 0.28, 8);
            const lower = new THREE.Mesh(lowerGeo, this.materials.shirt);
            lower.position.set(0, -0.14, 0);
            elbow.add(lower);

            // Mão com luva
            const handGeo = new THREE.BoxGeometry(0.06, 0.08, 0.08);
            const hand = new THREE.Mesh(handGeo, this.materials.boots);
            hand.position.set(0, -0.28, 0.02);
            elbow.add(hand);

            return { shoulder, elbow, hand };
        };

        this.bones.armL = buildArm('L');
        this.bones.armR = buildArm('R');

        // Posição inicial dos braços segurando rédeas
        this.bones.armL.shoulder.rotation.set(0.65, 0.15, -0.15);
        this.bones.armL.elbow.rotation.set(-1.1, 0, 0);
        this.bones.armR.shoulder.rotation.set(0.65, -0.15, 0.15);
        this.bones.armR.elbow.rotation.set(-1.1, 0, 0);

        // --- PERNAS E BOTAS NOS ESTRIBOS ---
        const buildLeg = (side) => {
            const xSign = side === 'L' ? 1 : -1;
            const hip = new THREE.Group();
            hip.position.set(xSign * 0.2, 0, 0);
            pelvis.add(hip);

            // Coxa inclinada para frente/baixo contornando o cavalo
            const thighGeo = new THREE.CylinderGeometry(0.11, 0.085, 0.38, 8);
            const thigh = new THREE.Mesh(thighGeo, this.materials.pants);
            thigh.position.set(0, -0.18, 0);
            hip.add(thigh);

            // Joelho
            const knee = new THREE.Group();
            knee.position.set(0, -0.36, 0);
            hip.add(knee);

            // Panturrilha descendo até o estribo
            const calfGeo = new THREE.CylinderGeometry(0.08, 0.065, 0.38, 8);
            const calf = new THREE.Mesh(calfGeo, this.materials.boots);
            calf.position.set(0, -0.18, 0);
            knee.add(calf);

            // Pé no estribo (calcanhar para baixo)
            const footGeo = new THREE.BoxGeometry(0.09, 0.07, 0.2);
            const foot = new THREE.Mesh(footGeo, this.materials.boots);
            foot.position.set(0, -0.38, 0.05);
            foot.rotation.x = -0.15;
            knee.add(foot);

            return { hip, knee, foot };
        };

        this.bones.legL = buildLeg('L');
        this.bones.legR = buildLeg('R');

        // Posicionar as pernas abraçando o cavalo nos estribos
        this.bones.legL.hip.rotation.set(0.45, 0.2, -0.35);
        this.bones.legL.knee.rotation.set(-0.95, 0, 0);

        this.bones.legR.hip.rotation.set(0.45, -0.2, 0.35);
        this.bones.legR.knee.rotation.set(-0.95, 0, 0);
    }

    setMounted(mounted, saddleGroup = null) {
        this.isMounted = mounted;
        this.group.visible = mounted;
        if (mounted && saddleGroup) {
            saddleGroup.add(this.group);
            this.group.position.set(0, 0.12, 0);
        } else {
            if (this.group.parent) {
                this.group.parent.remove(this.group);
            }
        }
    }

    /**
     * Animação da postura do cavaleiro adaptada à marcha
     */
    update(delta, gait = 'idle', speed = 0, isJumping = false, jumpPhase = 0) {
        if (!this.isMounted) return;

        const bones = this.bones;
        const t = performance.now() * 0.001;

        if (isJumping) {
            // Postura de salto (dois pontos / forward jumping seat)
            // Cavaleiro inclina o tronco à frente acompanhando o cavalo
            bones.spine.rotation.x = 0.55;
            bones.spine.position.z = 0.15;
            bones.armL.shoulder.rotation.x = 0.95;
            bones.armR.shoulder.rotation.x = 0.95;
            return;
        }

        if (gait === 'idle') {
            bones.spine.rotation.set(0, 0, 0);
            bones.spine.position.set(0, 0, 0);
            bones.head.rotation.y = Math.sin(t * 0.8) * 0.15;
        } else if (gait === 'walk') {
            // Passo: postura relaxada, balançando suavemente
            bones.spine.rotation.x = 0.05 + Math.sin(t * 5.0) * 0.04;
            bones.spine.rotation.z = Math.sin(t * 2.5) * 0.03;
            bones.pelvis.position.y = 0.42 + Math.sin(t * 5.0) * 0.015;
        } else if (gait === 'trot') {
            // Trote: postura de trote elevado (posting trot / rising trot)
            // Sobe e desce com a suspensão do cavalo
            const trotBounce = Math.sin(t * 8.5);
            bones.pelvis.position.y = 0.42 + Math.max(0, trotBounce) * 0.12;
            bones.spine.rotation.x = 0.18 + trotBounce * 0.08;
        } else if (gait === 'gallop') {
            // Galope: inclinado à frente em dois pontos (two-point seat)
            bones.spine.rotation.x = 0.42 + Math.sin(t * 10.5) * 0.08;
            bones.pelvis.position.y = 0.48;
            bones.armL.shoulder.rotation.x = 0.85;
            bones.armR.shoulder.rotation.x = 0.85;
        }
    }
}
