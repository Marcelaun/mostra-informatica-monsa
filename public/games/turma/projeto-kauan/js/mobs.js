// Voxel Mobs Engine (Cute Minecraft Sheep & Pigs with Walking AI and Physics)
import * as THREE from '../libs/three.module.js';

export class MobManager {
    constructor(scene, world) {
        this.scene = scene;
        this.world = world;
        this.mobs = [];
    }

    spawnSheep(x, y, z) {
        const mob = new VoxelMob('sheep', x, y, z, this.world);
        this.scene.add(mob.mesh);
        this.mobs.push(mob);
        return mob;
    }

    spawnPig(x, y, z) {
        const mob = new VoxelMob('pig', x, y, z, this.world);
        this.scene.add(mob.mesh);
        this.mobs.push(mob);
        return mob;
    }

    populateWorld(count = 6) {
        for (let i = 0; i < count; i++) {
            const rx = (Math.random() - 0.5) * 40;
            const rz = (Math.random() - 0.5) * 40;
            const ry = 28;

            if (i % 2 === 0) {
                this.spawnSheep(rx, ry, rz);
            } else {
                this.spawnPig(rx, ry, rz);
            }
        }
    }

    update(dt) {
        this.mobs.forEach(mob => mob.update(dt));
    }
}

class VoxelMob {
    constructor(type, x, y, z, world) {
        this.type = type;
        this.world = world;
        this.position = new THREE.Vector3(x, y, z);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.yaw = Math.random() * Math.PI * 2;
        this.isGrounded = false;

        // AI timer
        this.stateTimer = Math.random() * 3;
        this.isWalking = false;
        this.walkSpeed = 1.6;
        this.walkAnimTime = 0;

        // Build 3D mesh
        this.mesh = new THREE.Group();
        this._buildModel();
        this.mesh.position.copy(this.position);
    }

    _buildModel() {
        const whiteMat = new THREE.MeshLambertMaterial({ color: 0xF0F0EC });
        const pinkMat = new THREE.MeshLambertMaterial({ color: 0xF0A39E });
        const snoutMat = new THREE.MeshLambertMaterial({ color: 0xD87C77 });
        const blackMat = new THREE.MeshLambertMaterial({ color: 0x1A1A1A });

        this.legs = [];

        if (this.type === 'sheep') {
            // Sheep Body (fluffy wool box)
            const bodyGeo = new THREE.BoxGeometry(0.9, 0.75, 1.2);
            this.body = new THREE.Mesh(bodyGeo, whiteMat);
            this.body.position.set(0, 0.75, 0);
            this.mesh.add(this.body);

            // Head
            const headGeo = new THREE.BoxGeometry(0.45, 0.45, 0.55);
            this.head = new THREE.Mesh(headGeo, pinkMat);
            this.head.position.set(0, 0.95, -0.75);
            this.mesh.add(this.head);

            // 4 Legs
            const legGeo = new THREE.BoxGeometry(0.22, 0.55, 0.22);
            const legOffsets = [
                [-0.3, 0.27, -0.4], [0.3, 0.27, -0.4],
                [-0.3, 0.27, 0.4], [0.3, 0.27, 0.4]
            ];
            legOffsets.forEach(pos => {
                const leg = new THREE.Mesh(legGeo, pinkMat);
                leg.position.set(pos[0], pos[1], pos[2]);
                this.mesh.add(leg);
                this.legs.push(leg);
            });
        } else {
            // Pig Body
            const bodyGeo = new THREE.BoxGeometry(0.8, 0.7, 1.1);
            this.body = new THREE.Mesh(bodyGeo, pinkMat);
            this.body.position.set(0, 0.65, 0);
            this.mesh.add(this.body);

            // Head
            const headGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55);
            this.head = new THREE.Mesh(headGeo, pinkMat);
            this.head.position.set(0, 0.85, -0.7);

            // Snout
            const snoutGeo = new THREE.BoxGeometry(0.28, 0.18, 0.1);
            const snout = new THREE.Mesh(snoutGeo, snoutMat);
            snout.position.set(0, -0.08, -0.32);
            this.head.add(snout);

            this.mesh.add(this.head);

            // 4 Legs
            const legGeo = new THREE.BoxGeometry(0.2, 0.45, 0.2);
            const legOffsets = [
                [-0.26, 0.22, -0.35], [0.26, 0.22, -0.35],
                [-0.26, 0.22, 0.35], [0.26, 0.22, 0.35]
            ];
            legOffsets.forEach(pos => {
                const leg = new THREE.Mesh(legGeo, pinkMat);
                leg.position.set(pos[0], pos[1], pos[2]);
                this.mesh.add(leg);
                this.legs.push(leg);
            });
        }
    }

    update(dt) {
        // AI State Update
        this.stateTimer -= dt;
        if (this.stateTimer <= 0) {
            this.isWalking = Math.random() > 0.45;
            this.stateTimer = 2.0 + Math.random() * 4.0;
            if (this.isWalking) {
                this.yaw += (Math.random() - 0.5) * Math.PI; // Change heading
            }
        }

        // Movement
        if (this.isWalking) {
            const fwdX = -Math.sin(this.yaw);
            const fwdZ = -Math.cos(this.yaw);
            this.velocity.x = fwdX * this.walkSpeed;
            this.velocity.z = fwdZ * this.walkSpeed;

            // Leg swing animation
            this.walkAnimTime += dt * 8.0;
            const legSwing = Math.sin(this.walkAnimTime) * 0.45;
            if (this.legs.length === 4) {
                this.legs[0].rotation.x = legSwing;
                this.legs[1].rotation.x = -legSwing;
                this.legs[2].rotation.x = -legSwing;
                this.legs[3].rotation.x = legSwing;
            }
        } else {
            this.velocity.x = 0;
            this.velocity.z = 0;
            if (this.legs.length === 4) {
                this.legs.forEach(l => l.rotation.x = 0);
            }
        }

        // Gravity
        this.velocity.y -= 22.0 * dt;
        if (this.velocity.y < -30) this.velocity.y = -30;

        // Collision physics with voxels
        const checkSolid = (x, y, z) => {
            const b = this.world.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
            const def = this.world.blocks[b];
            return def && def.solid;
        };

        // Horizontal step
        const nextX = this.position.x + this.velocity.x * dt;
        const nextZ = this.position.z + this.velocity.z * dt;

        if (checkSolid(nextX, this.position.y + 0.2, nextZ)) {
            // Jump if obstacle is 1 block high and grounded
            if (this.isGrounded && !checkSolid(nextX, this.position.y + 1.2, nextZ)) {
                this.velocity.y = 6.0;
                this.isGrounded = false;
            } else {
                this.yaw += Math.PI * 0.75; // Turn around
            }
        } else {
            this.position.x = nextX;
            this.position.z = nextZ;
        }

        // Vertical step
        const nextY = this.position.y + this.velocity.y * dt;
        if (checkSolid(this.position.x, nextY, this.position.z)) {
            if (this.velocity.y < 0) {
                this.isGrounded = true;
                this.position.y = Math.floor(nextY) + 1.0;
                this.velocity.y = 0;
            } else {
                this.velocity.y = 0;
            }
        } else {
            this.position.y = nextY;
            this.isGrounded = false;
        }

        // Update mesh position and orientation
        this.mesh.position.copy(this.position);
        this.mesh.rotation.y = this.yaw;
    }
}
