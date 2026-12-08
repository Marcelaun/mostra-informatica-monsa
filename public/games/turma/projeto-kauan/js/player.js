// First Person Player Controller, Voxel AABB Physics, and Held-Item Viewmodel
import * as THREE from '../libs/three.module.js';
import { sound } from './audio.js';

export class Player {
    constructor(camera, world, domElement) {
        this.camera = camera;
        this.world = world;
        this.domElement = domElement;

        // Position & Rotation
        this.position = new THREE.Vector3(0, 30, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.pitch = 0;
        this.yaw = 0;

        // Player physics bounding box dimensions
        this.width = 0.6;
        this.height = 1.8;
        this.eyeHeight = 1.62;

        // State flags
        this.isGrounded = false;
        this.isFlying = false;
        this.isSprinting = false;
        this.isCrouching = false;
        this.isUnderwater = false;
        this.gameMode = 'creative'; // 'creative' or 'survival'

        // Stats
        this.health = 20; // 10 hearts
        this.maxHealth = 20;
        this.hunger = 20;
        this.oxygen = 10;
        this.maxOxygen = 10;
        this.lastDamageTime = 0;

        // Controls input state
        this.keys = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            jump: false,
            sneak: false,
            sprint: false
        };

        this.mouseSensitivity = 0.0022;
        this.isLocked = false;

        // Footstep timing
        this.stepTimer = 0;
        this.lastFallVelocity = 0;

        // Held item viewmodel
        this._initViewModel();

        // Bind events
        this._bindEvents();
    }

    _initViewModel() {
        this.viewmodelGroup = new THREE.Group();
        this.camera.add(this.viewmodelGroup);

        // Held block mesh (miniature 3D voxel item)
        const itemGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
        // Default grass material
        const grassBlock = this.world.blocks[1];
        this.heldItemMesh = new THREE.Mesh(itemGeo, grassBlock.materials);
        this.heldItemMesh.position.set(0.42, -0.38, -0.65);
        this.heldItemMesh.rotation.set(0.35, -0.55, 0.2);

        this.viewmodelGroup.add(this.heldItemMesh);

        // Animation states
        this.swingTime = 0;
        this.isSwinging = false;
        this.bobTime = 0;
    }

    setHeldBlock(blockId) {
        const block = this.world.blocks[blockId];
        if (block && block.materials) {
            this.heldItemMesh.material = block.materials;
            this.heldItemMesh.visible = (blockId !== 0);
        }
    }

    triggerSwing() {
        this.isSwinging = true;
        this.swingTime = 0;
    }

    _bindEvents() {
        // Pointer Lock
        this.domElement.addEventListener('click', () => {
            if (!this.isLocked) {
                this.domElement.requestPointerLock();
            }
        });

        document.addEventListener('pointerlockchange', () => {
            this.isLocked = (document.pointerLockElement === this.domElement);
        });

        document.addEventListener('mousemove', (e) => {
            if (!this.isLocked) return;

            this.yaw -= e.movementX * this.mouseSensitivity;
            this.pitch -= e.movementY * this.mouseSensitivity;

            // Clamp pitch (-89 to +89 degrees)
            this.pitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.pitch));
        });

        // Key down / up
        window.addEventListener('keydown', (e) => this._onKeyDown(e));
        window.addEventListener('keyup', (e) => this._onKeyUp(e));
    }

    _onKeyDown(e) {
        if (!this.isLocked) return;

        switch (e.code) {
            case 'KeyW': this.keys.forward = true; break;
            case 'KeyS': this.keys.backward = true; break;
            case 'KeyA': this.keys.left = true; break;
            case 'KeyD': this.keys.right = true; break;
            case 'Space':
                this.keys.jump = true;
                break;
            case 'ShiftLeft':
            case 'ShiftRight':
                this.keys.sneak = true;
                this.isCrouching = true;
                break;
            case 'ControlLeft':
            case 'KeyR':
                this.keys.sprint = true;
                this.isSprinting = true;
                break;
            case 'KeyF':
                // Toggle flying
                this.isFlying = !this.isFlying;
                this.velocity.y = 0;
                break;
        }
    }

    _onKeyUp(e) {
        switch (e.code) {
            case 'KeyW': this.keys.forward = false; break;
            case 'KeyS': this.keys.backward = false; break;
            case 'KeyA': this.keys.left = false; break;
            case 'KeyD': this.keys.right = false; break;
            case 'Space': this.keys.jump = false; break;
            case 'ShiftLeft':
            case 'ShiftRight':
                this.keys.sneak = false;
                this.isCrouching = false;
                break;
            case 'ControlLeft':
            case 'KeyR':
                this.keys.sprint = false;
                this.isSprinting = false;
                break;
        }
    }

    takeDamage(amount) {
        if (this.gameMode === 'creative') return;
        const now = performance.now();
        if (now - this.lastDamageTime < 500) return; // Invulnerability cooldown

        this.lastDamageTime = now;
        this.health = Math.max(0, this.health - amount);
        sound.playHit();

        // Damage flash trigger
        if (this.onDamage) this.onDamage();

        if (this.health <= 0) {
            // Respawn
            this.respawn();
        }
    }

    respawn() {
        this.health = this.maxHealth;
        this.oxygen = this.maxOxygen;
        this.position.set(0, 32, 0);
        this.velocity.set(0, 0, 0);
    }

    // AABB check against voxel world
    _checkBlockCollision(minX, minY, minZ, maxX, maxY, maxZ) {
        const startX = Math.floor(minX);
        const endX = Math.floor(maxX);
        const startY = Math.floor(minY);
        const endY = Math.floor(maxY);
        const startZ = Math.floor(minZ);
        const endZ = Math.floor(maxZ);

        for (let y = startY; y <= endY; y++) {
            for (let z = startZ; z <= endZ; z++) {
                for (let x = startX; x <= endX; x++) {
                    const blockId = this.world.getBlock(x, y, z);
                    const def = this.world.blocks[blockId];
                    if (def && def.solid) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    update(dt) {
        if (dt > 0.1) dt = 0.1; // Cap big frame spikes

        // Check if head/feet are in water
        const eyeBlock = this.world.getBlock(
            Math.floor(this.position.x),
            Math.floor(this.position.y + this.eyeHeight),
            Math.floor(this.position.z)
        );
        this.isUnderwater = (eyeBlock === 19);

        // Movement Speed
        let speed = 4.3; // standard walking speed m/s
        if (this.isSprinting) speed = 6.2;
        if (this.isCrouching) speed = 1.8;
        if (this.isUnderwater) speed = 2.8;
        if (this.isFlying) speed = 11.0;

        // Input vectors in camera horizontal plane
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

        const moveDir = new THREE.Vector3();
        if (this.keys.forward) moveDir.add(forward);
        if (this.keys.backward) moveDir.sub(forward);
        if (this.keys.right) moveDir.add(right);
        if (this.keys.left) moveDir.sub(right);

        if (moveDir.lengthSq() > 0) {
            moveDir.normalize();
        }

        // Apply horizontal acceleration
        if (this.isFlying) {
            // Creative flight
            this.velocity.x = moveDir.x * speed;
            this.velocity.z = moveDir.z * speed;

            if (this.keys.jump) this.velocity.y = speed * 0.8;
            else if (this.keys.sneak) this.velocity.y = -speed * 0.8;
            else this.velocity.y = 0;
        } else if (this.isUnderwater) {
            // Swimming
            this.velocity.x = moveDir.x * speed;
            this.velocity.z = moveDir.z * speed;
            if (this.keys.jump) {
                this.velocity.y = 3.2;
            } else {
                this.velocity.y = -1.2; // slow sink
            }
        } else {
            // Normal walking & jumping
            this.velocity.x = moveDir.x * speed;
            this.velocity.z = moveDir.z * speed;

            // Gravity
            this.velocity.y -= 26.0 * dt;
            if (this.velocity.y < -35.0) this.velocity.y = -35.0; // Terminal velocity

            // Jump
            if (this.keys.jump && this.isGrounded) {
                this.velocity.y = 8.6;
                this.isGrounded = false;
                sound.playJump();
            }
        }

        // Track vertical velocity for fall damage
        if (!this.isGrounded) {
            this.lastFallVelocity = this.velocity.y;
        }

        // Physics step: resolve AABB collisions per axis
        const halfW = this.width / 2;
        const currentH = this.isCrouching ? 1.5 : this.height;

        // Move X
        const nextX = this.position.x + this.velocity.x * dt;
        if (!this.isFlying && this._checkBlockCollision(
            nextX - halfW, this.position.y, this.position.z - halfW,
            nextX + halfW, this.position.y + currentH, this.position.z + halfW
        )) {
            // Auto step-up check (0.6 blocks high obstacle)
            if (this.isGrounded && !this._checkBlockCollision(
                nextX - halfW, this.position.y + 0.6, this.position.z - halfW,
                nextX + halfW, this.position.y + currentH + 0.6, this.position.z + halfW
            )) {
                this.position.y += 0.55;
                this.position.x = nextX;
            } else {
                this.velocity.x = 0;
            }
        } else {
            this.position.x = nextX;
        }

        // Move Z
        const nextZ = this.position.z + this.velocity.z * dt;
        if (!this.isFlying && this._checkBlockCollision(
            this.position.x - halfW, this.position.y, nextZ - halfW,
            this.position.x + halfW, this.position.y + currentH, nextZ + halfW
        )) {
            // Auto step-up check
            if (this.isGrounded && !this._checkBlockCollision(
                this.position.x - halfW, this.position.y + 0.6, nextZ - halfW,
                this.position.x + halfW, this.position.y + currentH + 0.6, nextZ + halfW
            )) {
                this.position.y += 0.55;
                this.position.z = nextZ;
            } else {
                this.velocity.z = 0;
            }
        } else {
            this.position.z = nextZ;
        }

        // Move Y
        const nextY = this.position.y + this.velocity.y * dt;
        this.isGrounded = false;

        if (!this.isFlying && this._checkBlockCollision(
            this.position.x - halfW, nextY, this.position.z - halfW,
            this.position.x + halfW, nextY + currentH, this.position.z + halfW
        )) {
            if (this.velocity.y < 0) {
                // Landed on ground
                this.isGrounded = true;

                // Fall damage calculation
                if (this.lastFallVelocity < -16.0) {
                    const fallDmg = Math.floor((-this.lastFallVelocity - 14) * 1.5);
                    if (fallDmg > 0) this.takeDamage(fallDmg);
                }

                // Snap to block top
                this.position.y = Math.floor(nextY) + 1.0;
                this.velocity.y = 0;
            } else if (this.velocity.y > 0) {
                // Hit ceiling
                this.velocity.y = 0;
            }
        } else {
            this.position.y = nextY;
        }

        // Footstep sounds
        const isMoving = (this.keys.forward || this.keys.backward || this.keys.left || this.keys.right);
        if (this.isGrounded && isMoving && !this.isFlying) {
            this.stepTimer += dt;
            const stepInterval = this.isSprinting ? 0.28 : 0.42;
            if (this.stepTimer >= stepInterval) {
                this.stepTimer = 0;
                const groundBlockId = this.world.getBlock(
                    Math.floor(this.position.x),
                    Math.floor(this.position.y - 0.2),
                    Math.floor(this.position.z)
                );
                const blockDef = this.world.blocks[groundBlockId];
                sound.playStep(blockDef ? blockDef.sound : 'grass');
            }
        } else {
            this.stepTimer = 0;
        }

        // Oxygen handling underwater
        if (this.isUnderwater && this.gameMode === 'survival') {
            this.oxygen -= dt * 0.8;
            if (this.oxygen <= 0) {
                this.oxygen = 0;
                this.takeDamage(1); // Drowning damage
            }
        } else {
            this.oxygen = Math.min(this.maxOxygen, this.oxygen + dt * 2.5);
        }

        // Update Camera Position & Rotation
        this.camera.position.set(
            this.position.x,
            this.position.y + (this.isCrouching ? 1.35 : this.eyeHeight),
            this.position.z
        );

        this.camera.rotation.order = 'YXZ';
        this.camera.rotation.y = this.yaw;
        this.camera.rotation.x = this.pitch;

        // Viewmodel Animation (Bobbing & Swinging)
        this._updateViewModel(dt, isMoving);
    }

    _updateViewModel(dt, isMoving) {
        // Base rest position
        let restX = 0.42;
        let restY = -0.38;
        let restZ = -0.65;

        // Walking bobbing
        if (isMoving && this.isGrounded && !this.isFlying) {
            this.bobTime += dt * (this.isSprinting ? 14 : 9);
            restX += Math.cos(this.bobTime * 0.5) * 0.035;
            restY += Math.abs(Math.sin(this.bobTime)) * 0.035;
        }

        // Tool swing animation
        if (this.isSwinging) {
            this.swingTime += dt * 6.5; // ~0.15s swing
            if (this.swingTime >= 1.0) {
                this.swingTime = 0;
                this.isSwinging = false;
            }
            const swingFactor = Math.sin(this.swingTime * Math.PI);
            restZ -= swingFactor * 0.15;
            restY += swingFactor * 0.08;
            this.heldItemMesh.rotation.x = 0.35 + swingFactor * 0.7;
            this.heldItemMesh.rotation.y = -0.55 - swingFactor * 0.4;
            this.heldItemMesh.rotation.z = 0.2 + swingFactor * 0.5;
        } else {
            this.heldItemMesh.rotation.set(0.35, -0.55, 0.2);
        }

        this.heldItemMesh.position.set(restX, restY, restZ);
    }
}
