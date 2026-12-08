import * as THREE from '../libs/three.module.js';
import { TextureGenerator } from './textures.js';
import { sound } from './audio.js';

export class Ball {
    constructor(scene, stadium) {
        this.scene = scene;
        this.stadium = stadium;
        this.radius = 0.32;

        // Position & Velocity
        this.position = new THREE.Vector3(0, this.radius, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.rotation = new THREE.Euler(0, 0, 0);

        // Physics constants
        this.gravity = -24;
        this.restitution = 0.72; // bounce factor
        this.friction = 0.982;    // rolling grass friction
        this.airDrag = 0.995;

        // States
        this.lastKickedBy = null;
        this.inGoalNet = false;
        this.scoredTeam = null;

        this.init();
    }

    init() {
        // Ball Mesh
        const geo = new THREE.SphereGeometry(this.radius, 24, 24);
        const tex = TextureGenerator.createBallTexture(512);
        const mat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.35,
            metalness: 0.05
        });

        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.castShadow = true;
        this.scene.add(this.mesh);

        // Dynamic Shadow Blob under ball for high visual clarity
        const shadowGeo = new THREE.PlaneGeometry(this.radius * 2.2, this.radius * 2.2);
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

        this.reset();
    }

    reset(kickoffTeam = 'TeamA') {
        this.position.set(0, this.radius, 0);
        this.velocity.set(0, 0, 0);
        this.inGoalNet = false;
        this.scoredTeam = null;
        this.updateMesh();
    }

    kick(direction, power, verticalAngle = 0.25, kicker = null) {
        this.lastKickedBy = kicker;
        const speed = power * 28; // Up to 28 m/s (~100 km/h)
        const dir = direction.clone().normalize();

        this.velocity.x = dir.x * speed;
        this.velocity.z = dir.z * speed;
        this.velocity.y = Math.sin(verticalAngle) * speed * 0.7 + (power > 0.7 ? 3 : 1);

        sound.playKick(power);
    }

    update(dt) {
        if (dt > 0.1) dt = 0.1; // clamp delta time for stability

        // Apply Gravity
        this.velocity.y += this.gravity * dt;

        // Apply Air Drag
        this.velocity.x *= this.airDrag;
        this.velocity.z *= this.airDrag;

        // Integrate Position
        this.position.x += this.velocity.x * dt;
        this.position.y += this.velocity.y * dt;
        this.position.z += this.velocity.z * dt;

        // Ground Collision & Rolling
        if (this.position.y <= this.radius) {
            this.position.y = this.radius;

            if (Math.abs(this.velocity.y) > 0.8) {
                this.velocity.y = -this.velocity.y * this.restitution;
            } else {
                this.velocity.y = 0;
            }

            // Rolling friction on grass
            this.velocity.x *= this.friction;
            this.velocity.z *= this.friction;
        }

        // Realistic Ball Roll Rotation
        const speedXZ = Math.sqrt(this.velocity.x * this.velocity.x + this.velocity.z * this.velocity.z);
        if (speedXZ > 0.05) {
            const rotAngle = (speedXZ * dt) / this.radius;
            const rotAxis = new THREE.Vector3(-this.velocity.z, 0, this.velocity.x).normalize();
            const q = new THREE.Quaternion().setFromAxisAngle(rotAxis, rotAngle);
            this.mesh.quaternion.premultiply(q);
        }

        // Collisions with Posts and Net
        this.checkGoalAndPostCollisions();

        // Perimeter / Ad Board Wall Rebound (Fast-paced arcade continuous play)
        this.checkPerimeterBounces();

        this.updateMesh();
    }

    checkGoalAndPostCollisions() {
        const goalHalfW = this.stadium.goalWidth / 2;
        const goalH = this.stadium.goalHeight;
        const postRad = 0.12;
        const minPostDist = this.radius + postRad;

        const checkGoalArea = (goalX, facingDir, defendingTeam, scoringTeam) => {
            const isInsideGoalMouthZ = Math.abs(this.position.z) <= goalHalfW - 0.1;
            const isInsideGoalHeight = this.position.y <= goalH;

            // Did ball cross goal line?
            const crossedLine = (facingDir === -1)
                ? (this.position.x < goalX && this.position.x > goalX - this.stadium.goalDepth)
                : (this.position.x > goalX && this.position.x < goalX + this.stadium.goalDepth);

            if (crossedLine && isInsideGoalMouthZ && isInsideGoalHeight) {
                if (!this.scoredTeam) {
                    this.scoredTeam = scoringTeam;
                    sound.playGoalCheer();
                    sound.playNetHit();
                }

                // Slow down dramatically inside net
                this.velocity.x *= 0.7;
                this.velocity.z *= 0.7;
                this.velocity.y *= 0.8;

                // Stop at back of net
                const backNetX = goalX + facingDir * this.stadium.goalDepth;
                if ((facingDir === -1 && this.position.x < backNetX + this.radius) ||
                    (facingDir === 1 && this.position.x > backNetX - this.radius)) {
                    this.position.x = backNetX - facingDir * this.radius;
                    this.velocity.x = -this.velocity.x * 0.2;
                }

                // Stop at side nets
                if (Math.abs(this.position.z) > goalHalfW - this.radius) {
                    this.position.z = Math.sign(this.position.z) * (goalHalfW - this.radius);
                    this.velocity.z = -this.velocity.z * 0.2;
                }

                // Stop at top net
                if (this.position.y > goalH - this.radius) {
                    this.position.y = goalH - this.radius;
                    this.velocity.y = -this.velocity.y * 0.2;
                }
                return;
            }

            // Check Post Hits
            const postsZ = [-goalHalfW, goalHalfW];
            postsZ.forEach((pz) => {
                const dx = this.position.x - goalX;
                const dz = this.position.z - pz;
                const dist2 = dx * dx + dz * dz;

                if (dist2 < minPostDist * minPostDist && this.position.y < goalH + this.radius) {
                    const dist = Math.sqrt(dist2);
                    const nx = dx / dist;
                    const nz = dz / dist;

                    this.position.x = goalX + nx * minPostDist;
                    this.position.z = pz + nz * minPostDist;

                    // Elastic bounce
                    const dot = this.velocity.x * nx + this.velocity.z * nz;
                    if (dot < 0) {
                        this.velocity.x -= 2 * dot * nx * 1.1;
                        this.velocity.z -= 2 * dot * nz * 1.1;
                        sound.playPostHit();
                    }
                }
            });

            // Check Crossbar hit
            if (Math.abs(this.position.z) < goalHalfW && Math.abs(this.position.x - goalX) < minPostDist) {
                const dy = this.position.y - goalH;
                const dx = this.position.x - goalX;
                const dist2 = dx * dx + dy * dy;
                if (dist2 < minPostDist * minPostDist) {
                    const dist = Math.sqrt(dist2);
                    const nx = dx / dist;
                    const ny = dy / dist;

                    this.position.x = goalX + nx * minPostDist;
                    this.position.y = goalH + ny * minPostDist;

                    const dot = this.velocity.x * nx + this.velocity.y * ny;
                    if (dot < 0) {
                        this.velocity.x -= 2 * dot * nx * 1.1;
                        this.velocity.y -= 2 * dot * ny * 1.1;
                        sound.playPostHit();
                    }
                }
            }
        };

        // Goal A (Left: X = -32, Team A defends, Team B scores)
        checkGoalArea(-this.stadium.fieldLength / 2, -1, 'TeamA', 'TeamB');

        // Goal B (Right: X = +32, Team B defends, Team A scores)
        checkGoalArea(this.stadium.fieldLength / 2, 1, 'TeamB', 'TeamA');
    }

    checkPerimeterBounces() {
        const boundX = this.stadium.fieldLength / 2 + 1.2;
        const boundZ = this.stadium.fieldWidth / 2 + 1.2;
        const goalHalfW = this.stadium.goalWidth / 2;

        // Sidelines (Z)
        if (this.position.z > boundZ - this.radius) {
            this.position.z = boundZ - this.radius;
            this.velocity.z = -Math.abs(this.velocity.z) * 0.75;
            sound.playKick(0.3);
        } else if (this.position.z < -boundZ + this.radius) {
            this.position.z = -boundZ + this.radius;
            this.velocity.z = Math.abs(this.velocity.z) * 0.75;
            sound.playKick(0.3);
        }

        // Endlines (X) outside goal mouth
        if (Math.abs(this.position.z) > goalHalfW) {
            if (this.position.x > boundX - this.radius) {
                this.position.x = boundX - this.radius;
                this.velocity.x = -Math.abs(this.velocity.x) * 0.75;
                sound.playKick(0.3);
            } else if (this.position.x < -boundX + this.radius) {
                this.position.x = -boundX + this.radius;
                this.velocity.x = Math.abs(this.velocity.x) * 0.75;
                sound.playKick(0.3);
            }
        }
    }

    updateMesh() {
        this.mesh.position.copy(this.position);

        // Update ground shadow blob
        this.shadow.position.x = this.position.x;
        this.shadow.position.z = this.position.z;
        const hRatio = Math.max(0, 1 - (this.position.y - this.radius) / 4);
        this.shadow.scale.set(hRatio, hRatio, hRatio);
        this.shadow.material.opacity = 0.45 * hRatio;
    }
}
