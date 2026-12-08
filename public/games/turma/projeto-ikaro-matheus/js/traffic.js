/**
 * Moto Entrega 3D - High-Performance AI Traffic System
 * Otimizado com materiais leves e contagem balanceada de veículos.
 */

import * as THREE from 'three';
import { sound } from './audio.js';

export class TrafficSystem {
  constructor(scene, city) {
    this.scene = scene;
    this.city = city;
    this.trafficGroup = new THREE.Group();
    this.scene.add(this.trafficGroup);

    this.vehicles = [];
    this.maxVehicles = 9; // Balanceado para fluidez máxima
    this.nearMissCooldown = 0;

    this._initTraffic();
  }

  _initTraffic() {
    const carTypes = ['sedan', 'taxi', 'suv', 'van'];
    const carColors = [0x2255aa, 0xffbb00, 0xdd2233, 0xffffff, 0x333333, 0x118855];

    for (let i = 0; i < this.maxVehicles; i++) {
      const type = carTypes[Math.floor(Math.random() * carTypes.length)];
      const color = type === 'taxi' ? 0xffcc00 : carColors[Math.floor(Math.random() * carColors.length)];
      const vehicle = this._createVehicleMesh(type, color);

      const pos = this.city.getRandomRoadPosition();
      const isHorizontal = Math.random() < 0.5;

      vehicle.mesh.position.set(pos.x, 0, pos.z);
      vehicle.direction = new THREE.Vector3(
        isHorizontal ? (Math.random() < 0.5 ? 1 : -1) : 0,
        0,
        !isHorizontal ? (Math.random() < 0.5 ? 1 : -1) : 0
      );

      vehicle.mesh.rotation.y = Math.atan2(vehicle.direction.x, vehicle.direction.z);
      vehicle.speed = 10 + Math.random() * 8;

      this.trafficGroup.add(vehicle.mesh);
      this.vehicles.push(vehicle);
    }
  }

  _createVehicleMesh(type, colorHex) {
    const group = new THREE.Group();

    let width = 2.0;
    let length = 4.2;
    let height = 1.4;

    if (type === 'van') {
      width = 2.2;
      length = 5.0;
      height = 2.0;
    } else if (type === 'suv') {
      width = 2.1;
      length = 4.6;
      height = 1.7;
    }

    // MeshLambertMaterial é muito mais rápido na GPU
    const bodyMat = new THREE.MeshLambertMaterial({ color: colorHex });
    const glassMat = new THREE.MeshLambertMaterial({ color: 0x112233 });
    const tireMat = new THREE.MeshLambertMaterial({ color: 0x151515 });

    // 1. Chassi
    const bodyGeo = new THREE.BoxGeometry(width, height * 0.55, length);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = height * 0.45;
    group.add(body);

    // 2. Cabine
    const cabinGeo = new THREE.BoxGeometry(width * 0.88, height * 0.5, length * 0.55);
    const cabin = new THREE.Mesh(cabinGeo, glassMat);
    cabin.position.set(0, height * 0.75, -length * 0.05);
    group.add(cabin);

    // 3. Rodas simplificadas
    const wheelGeo = new THREE.BoxGeometry(0.24, 0.65, 0.65);
    const wheelPositions = [
      { x: -width / 2, z: length * 0.3 },
      { x: width / 2, z: length * 0.3 },
      { x: -width / 2, z: -length * 0.3 },
      { x: width / 2, z: -length * 0.3 }
    ];

    wheelPositions.forEach(wp => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wp.x, 0.32, wp.z);
      group.add(wheel);
    });

    // 4. Faróis dianteiros e traseiros
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const tlMat = new THREE.MeshBasicMaterial({ color: 0xff1122 });
    const hlGeo = new THREE.BoxGeometry(0.35, 0.15, 0.08);

    const hlL = new THREE.Mesh(hlGeo, hlMat);
    hlL.position.set(-width * 0.36, height * 0.45, length * 0.51);
    const hlR = new THREE.Mesh(hlGeo, hlMat);
    hlR.position.set(width * 0.36, height * 0.45, length * 0.51);
    group.add(hlL);
    group.add(hlR);

    const tlL = new THREE.Mesh(hlGeo, tlMat);
    tlL.position.set(-width * 0.36, height * 0.45, -length * 0.51);
    const tlR = new THREE.Mesh(hlGeo, tlMat);
    tlR.position.set(width * 0.36, height * 0.45, -length * 0.51);
    group.add(tlL);
    group.add(tlR);

    return { mesh: group, width, length, height, type };
  }

  update(delta, playerPos, playerSpeedKmh, onNearMiss, onCrash) {
    if (this.nearMissCooldown > 0) {
      this.nearMissCooldown -= delta;
    }

    const halfCity = this.city.totalSpan / 2;

    this.vehicles.forEach(v => {
      v.mesh.position.addScaledVector(v.direction, v.speed * delta);

      if (Math.abs(v.mesh.position.x) > halfCity || Math.abs(v.mesh.position.z) > halfCity) {
        v.mesh.position.x = -v.mesh.position.x * 0.95;
        v.mesh.position.z = -v.mesh.position.z * 0.95;
      }

      const dist = playerPos.distanceTo(v.mesh.position);
      const collisionThreshold = (v.width + 0.8) / 2;

      if (dist < collisionThreshold) {
        sound.playCrash();
        if (onCrash) onCrash();
        const pushDir = playerPos.clone().sub(v.mesh.position).normalize();
        playerPos.addScaledVector(pushDir, 1.2);
      } else if (dist < 2.5 && playerSpeedKmh > 55 && this.nearMissCooldown <= 0) {
        this.nearMissCooldown = 1.2;
        sound.playCoin();
        if (onNearMiss) onNearMiss();
      }
    });
  }

  getTrafficPositions() {
    return this.vehicles.map(v => ({
      x: v.mesh.position.x,
      z: v.mesh.position.z
    }));
  }
}
