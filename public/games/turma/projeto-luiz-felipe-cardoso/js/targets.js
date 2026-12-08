// Bonus skill targets in goal corners (Targets mode / Bonus points)
class GoalTargets {
    constructor(scene, soundEngine) {
        this.scene = scene;
        this.soundEngine = soundEngine;
        this.targets = [];
        this.isActive = false;

        this.initTargets();
    }

    initTargets() {
        const goalZ = -15;
        const halfW = 7.32 / 2;
        const h = 2.44;

        // 4 Targets: Top-Left (+1000), Top-Right (+1000), Bottom-Left (+500), Bottom-Right (+500)
        const targetDefs = [
            { x: -halfW + 0.55, y: h - 0.55, pts: 1000, label: '1000' },
            { x: halfW - 0.55, y: h - 0.55, pts: 1000, label: '1000' },
            { x: -halfW + 0.65, y: 0.65, pts: 500, label: '500' },
            { x: halfW - 0.65, y: 0.65, pts: 500, label: '500' }
        ];

        targetDefs.forEach((def) => {
            const group = new THREE.Group();
            group.position.set(def.x, def.y, goalZ + 0.1);

            // Circular target ring
            const ringGeo = new THREE.RingGeometry(0.32, 0.45, 32);
            const ringMat = new THREE.MeshBasicMaterial({
                color: def.pts === 1000 ? 0xffeb3b : 0x00e5ff,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            group.add(ring);

            // Center bullseye
            const bullGeo = new THREE.CircleGeometry(0.3, 32);
            const bullMat = new THREE.MeshBasicMaterial({
                color: def.pts === 1000 ? 0xe91e63 : 0x2979ff,
                side: THREE.DoubleSide
            });
            const bull = new THREE.Mesh(bullGeo, bullMat);
            group.add(bull);

            // Suspension chain to crossbar
            const chainGeo = new THREE.CylinderGeometry(0.015, 0.015, (h - def.y), 6);
            const chainMat = new THREE.MeshBasicMaterial({ color: 0xcccccc });
            const chain = new THREE.Mesh(chainGeo, chainMat);
            chain.position.y = (h - def.y) / 2;
            group.add(chain);

            group.userData = {
                pts: def.pts,
                hit: false,
                initialPos: group.position.clone()
            };

            this.targets.push(group);
            this.scene.add(group);
        });

        this.setVisible(false);
    }

    setVisible(visible) {
        this.isActive = visible;
        this.targets.forEach(t => {
            t.visible = visible;
            t.userData.hit = false;
            t.rotation.set(0, 0, 0);
        });
    }

    update(delta) {
        if (!this.isActive) return;

        // Gentle floating/swinging animation
        const time = performance.now() * 0.003;
        this.targets.forEach((t, i) => {
            if (!t.userData.hit) {
                t.rotation.y = Math.sin(time + i) * 0.12;
            } else {
                // Spin away if hit
                t.rotation.x += delta * 12;
                t.position.y -= delta * 3;
            }
        });
    }

    checkHit(ball) {
        if (!this.isActive) return 0;

        const ballPos = ball.mesh.position;
        let points = 0;

        this.targets.forEach(t => {
            if (!t.userData.hit && t.visible) {
                const dist = ballPos.distanceTo(t.position);
                if (dist < ball.radius + 0.4) {
                    t.userData.hit = true;
                    points = t.userData.pts;
                    this.soundEngine.playPostHit();
                }
            }
        });

        return points;
    }
}

window.GoalTargets = GoalTargets;
