// Dynamic Traffic AI, Collectibles & Near-Miss Detection for CyberMoto 3D
import * as THREE from 'three';

export class TrafficManager {
    constructor(scene) {
        this.scene = scene;
        this.vehicles = [];
        this.collectibles = [];
        this.maxVehicles = 14;
        this.lanes = [-9, -3, 3, 9];

        // Shared materials
        this.carBodyMat1 = new THREE.MeshStandardMaterial({ color: 0x1b263b, roughness: 0.2, metalness: 0.8 });
        this.carBodyMat2 = new THREE.MeshStandardMaterial({ color: 0x7b2cbf, roughness: 0.2, metalness: 0.8 });
        this.carBodyMat3 = new THREE.MeshStandardMaterial({ color: 0xd90429, roughness: 0.2, metalness: 0.8 });
        this.carBodyMat4 = new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.2, metalness: 0.8 });
        this.taxiMat = new THREE.MeshStandardMaterial({ color: 0xffb703, roughness: 0.3, metalness: 0.6 });
        this.truckMat = new THREE.MeshStandardMaterial({ color: 0x3d405b, roughness: 0.4, metalness: 0.5 });
        this.glassMat = new THREE.MeshStandardMaterial({ color: 0x111116, roughness: 0.1, metalness: 0.9 });
        this.tailLightMat = new THREE.MeshBasicMaterial({ color: 0xff0033 });
        this.headlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });

        // Coin & Nitro geometry
        this.coinGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.15, 16);
        this.coinGeo.rotateX(Math.PI / 2);
        this.coinMat = new THREE.MeshStandardMaterial({
            color: 0xffd700,
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0xffaa00,
            emissiveIntensity: 0.3
        });

        this.nitroCanGeo = new THREE.CylinderGeometry(0.35, 0.35, 1.0, 16);
        this.nitroCanMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    }

    createCar(type = 'sedan') {
        const group = new THREE.Group();
        let length = 4.2;
        let width = 2.0;
        let height = 1.4;

        if (type === 'truck') {
            length = 9.5;
            width = 2.5;
            height = 3.2;

            // Truck Cab
            const cabGeo = new THREE.BoxGeometry(width, 2.8, 2.8);
            const cab = new THREE.Mesh(cabGeo, this.truckMat);
            cab.position.set(0, 1.6, -length / 2 + 1.4);
            group.add(cab);

            // Container Trailer
            const trailerGeo = new THREE.BoxGeometry(width * 0.98, height, length - 2.8);
            const containerMat = new THREE.MeshStandardMaterial({ color: 0x5c677d, roughness: 0.5 });
            const trailer = new THREE.Mesh(trailerGeo, containerMat);
            trailer.position.set(0, height / 2 + 0.3, 1.4);
            group.add(trailer);
        } else {
            // Sedan / Sports / Taxi
            const materials = [this.carBodyMat1, this.carBodyMat2, this.carBodyMat3, this.carBodyMat4];
            const bodyMat = type === 'taxi' ? this.taxiMat : materials[Math.floor(Math.random() * materials.length)];

            // Main chassis
            const chassisGeo = new THREE.BoxGeometry(width, 0.7, length);
            const chassis = new THREE.Mesh(chassisGeo, bodyMat);
            chassis.position.y = 0.55;
            group.add(chassis);

            // Cabin Roof
            const cabinGeo = new THREE.BoxGeometry(width * 0.85, 0.65, length * 0.55);
            const cabin = new THREE.Mesh(cabinGeo, this.glassMat);
            cabin.position.set(0, 1.1, -0.2);
            group.add(cabin);

            // Taxi roof sign
            if (type === 'taxi') {
                const sign = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.3), new THREE.MeshBasicMaterial({ color: 0xffff00 }));
                sign.position.set(0, 1.5, -0.2);
                group.add(sign);
            }
        }

        // Taillights
        const tl1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), this.tailLightMat);
        tl1.position.set(-width / 2 + 0.3, 0.7, length / 2);
        const tl2 = tl1.clone();
        tl2.position.x = width / 2 - 0.3;
        group.add(tl1, tl2);

        // Headlights
        const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.15, 0.05), this.headlightMat);
        hl1.position.set(-width / 2 + 0.3, 0.7, -length / 2);
        const hl2 = hl1.clone();
        hl2.position.x = width / 2 - 0.3;
        group.add(hl1, hl2);

        // Wheels
        const wRadius = 0.35;
        const wWidth = 0.25;
        const wGeo = new THREE.CylinderGeometry(wRadius, wRadius, wWidth, 12);
        wGeo.rotateZ(Math.PI / 2);
        const wPositions = [
            [-width / 2, wRadius, -length / 3],
            [width / 2, wRadius, -length / 3],
            [-width / 2, wRadius, length / 3],
            [width / 2, wRadius, length / 3]
        ];
        wPositions.forEach(pos => {
            const wheel = new THREE.Mesh(wGeo, this.wheelMat);
            wheel.position.set(pos[0], pos[1], pos[2]);
            group.add(wheel);
        });

        return {
            mesh: group,
            type,
            width,
            length,
            height,
            speed: 65 + Math.random() * 45, // km/h
            targetLane: 0,
            currentLane: 0,
            changingLane: false,
            laneChangeTimer: Math.random() * 6 + 3,
            nearMissChecked: false
        };
    }

    spawnInitialTraffic(playerZ) {
        // Clear old
        this.clear();

        for (let i = 0; i < this.maxVehicles; i++) {
            const types = ['sedan', 'sedan', 'taxi', 'truck'];
            const type = types[Math.floor(Math.random() * types.length)];
            const vehicle = this.createCar(type);

            const laneIndex = Math.floor(Math.random() * this.lanes.length);
            const x = this.lanes[laneIndex];
            const z = playerZ - (70 + i * 45 + Math.random() * 20);

            vehicle.currentLane = laneIndex;
            vehicle.targetLane = laneIndex;
            vehicle.mesh.position.set(x, 0, z);

            this.scene.add(vehicle.mesh);
            this.vehicles.push(vehicle);
        }

        // Spawn some collectibles
        this.spawnCollectibles(playerZ);
    }

    spawnCollectibles(playerZ) {
        for (let i = 0; i < 8; i++) {
            const isCoin = Math.random() > 0.3;
            const geo = isCoin ? this.coinGeo : this.nitroCanGeo;
            const mat = isCoin ? this.coinMat : this.nitroCanMat;
            const mesh = new THREE.Mesh(geo, mat);

            const lane = this.lanes[Math.floor(Math.random() * this.lanes.length)];
            const z = playerZ - (40 + i * 75 + Math.random() * 30);
            mesh.position.set(lane, 0.9, z);

            this.scene.add(mesh);
            this.collectibles.push({
                mesh,
                type: isCoin ? 'coin' : 'nitro',
                value: isCoin ? 50 : 40,
                collected: false
            });
        }
    }

    update(delta, playerZ, playerBike, onNearMiss, onCollect) {
        const bikeSpeedMs = (playerBike.speed / 3.6);

        // Update Vehicles
        for (let i = 0; i < this.vehicles.length; i++) {
            const v = this.vehicles[i];
            const vSpeedMs = (v.speed / 3.6);

            // Forward movement relative to road:
            // player is moving forwards (in negative Z direction).
            // Vehicle moves forwards (in negative Z direction) with its own speed.
            v.mesh.position.z -= vSpeedMs * delta;

            // Lane changing AI
            v.laneChangeTimer -= delta;
            if (v.laneChangeTimer <= 0 && !v.changingLane && Math.random() < 0.4) {
                const step = Math.random() > 0.5 ? 1 : -1;
                const nextLane = v.currentLane + step;
                if (nextLane >= 0 && nextLane < this.lanes.length) {
                    v.targetLane = nextLane;
                    v.changingLane = true;
                }
                v.laneChangeTimer = Math.random() * 8 + 4;
            }

            if (v.changingLane) {
                const targetX = this.lanes[v.targetLane];
                const dx = targetX - v.mesh.position.x;
                v.mesh.position.x += Math.sign(dx) * Math.min(Math.abs(dx), 3.5 * delta);
                if (Math.abs(dx) < 0.1) {
                    v.mesh.position.x = targetX;
                    v.currentLane = v.targetLane;
                    v.changingLane = false;
                }
            }

            // Near Miss Detection:
            // If player overtakes within near miss threshold and speed > 85 km/h
            const zDiff = Math.abs(playerBike.position.z - v.mesh.position.z);
            const xDiff = Math.abs(playerBike.position.x - v.mesh.position.x);

            if (!v.nearMissChecked && playerBike.speed > 80) {
                // If the player passed the vehicle along Z
                if (playerBike.position.z < v.mesh.position.z - v.length * 0.5) {
                    // Check lateral closeness
                    const safeDistX = (v.width * 0.5 + 0.9);
                    if (xDiff <= safeDistX + 1.2 && xDiff >= safeDistX * 0.7) {
                        v.nearMissChecked = true;
                        if (onNearMiss) {
                            onNearMiss(v.mesh.position);
                        }
                    }
                }
            }

            // Recycle vehicles when they fall far behind or far ahead
            if (v.mesh.position.z > playerZ + 45) {
                // Respawn far ahead
                let minZ = playerZ;
                for (let j = 0; j < this.vehicles.length; j++) {
                    if (this.vehicles[j].mesh.position.z < minZ) {
                        minZ = this.vehicles[j].mesh.position.z;
                    }
                }
                v.mesh.position.z = minZ - (45 + Math.random() * 35);
                v.currentLane = Math.floor(Math.random() * this.lanes.length);
                v.targetLane = v.currentLane;
                v.mesh.position.x = this.lanes[v.currentLane];
                v.speed = 65 + Math.random() * 50;
                v.nearMissChecked = false;
                v.changingLane = false;
            }
        }

        // Update Collectibles (Spinning & Floating)
        for (let i = this.collectibles.length - 1; i >= 0; i--) {
            const item = this.collectibles[i];
            item.mesh.rotation.y += 2.5 * delta;
            item.mesh.position.y = 0.9 + Math.sin(Date.now() * 0.005 + i) * 0.15;

            // Check collision with player
            const dist = item.mesh.position.distanceTo(playerBike.position);
            if (dist < 1.7 && !item.collected) {
                item.collected = true;
                this.scene.remove(item.mesh);
                if (onCollect) onCollect(item.type, item.value);
                this.collectibles.splice(i, 1);
                continue;
            }

            // Recycle collectible if passed
            if (item.mesh.position.z > playerZ + 25) {
                item.mesh.position.z -= 600;
                item.mesh.position.x = this.lanes[Math.floor(Math.random() * this.lanes.length)];
            }
        }
    }

    checkCollision(bikePos, bikeRadius = 0.6) {
        for (let i = 0; i < this.vehicles.length; i++) {
            const v = this.vehicles[i];
            const halfW = v.width * 0.5 + 0.3;
            const halfL = v.length * 0.5 + 0.4;

            const dx = Math.abs(bikePos.x - v.mesh.position.x);
            const dz = Math.abs(bikePos.z - v.mesh.position.z);

            if (dx < halfW && dz < halfL) {
                return {
                    collided: true,
                    vehiclePos: v.mesh.position.clone()
                };
            }
        }
        return { collided: false };
    }

    clear() {
        this.vehicles.forEach(v => this.scene.remove(v.mesh));
        this.vehicles = [];
        this.collectibles.forEach(c => this.scene.remove(c.mesh));
        this.collectibles = [];
    }
}
