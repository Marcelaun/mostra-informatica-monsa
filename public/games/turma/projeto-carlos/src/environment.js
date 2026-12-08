import * as THREE from 'three';

export class Environment {
  constructor(scene) {
    this.scene = scene;
    this.cloudGroup = new THREE.Group();
    this.clouds = [];
    this.cloudSpeed = 0.9;

    this.setupLighting();
    this.setupSkyAndFog();
    this.setupClouds();
  }

  setupSkyAndFog() {
    const skyColor = new THREE.Color(0x78a7ff);
    this.scene.background = skyColor;
    // Neblina ampla para o mundo expandido estilo Minecraft
    this.scene.fog = new THREE.Fog(skyColor, 50, 120);
  }

  setupLighting() {
    this.ambientLight = new THREE.AmbientLight(0xdbe8ff, 0.75);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xfffaed, 1.25);
    this.sunLight.position.set(45, 75, 40);
    this.sunLight.castShadow = true;

    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 180;

    const d = 55;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;

    this.scene.add(this.sunLight);

    // Sol cúbico
    const sunGeom = new THREE.BoxGeometry(8, 8, 8);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xfffbe8 });
    this.sunMesh = new THREE.Mesh(sunGeom, sunMat);
    this.sunMesh.position.set(120, 140, 100);
    this.scene.add(this.sunMesh);
  }

  setupClouds() {
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.65,
      depthWrite: false
    });

    const cloudCount = 32;
    const range = 140;

    for (let i = 0; i < cloudCount; i++) {
      const w = 16 + Math.random() * 32;
      const d = 16 + Math.random() * 32;
      const h = 2 + Math.random() * 3;
      const geom = new THREE.BoxGeometry(w, h, d);
      const cloud = new THREE.Mesh(geom, cloudMat);

      cloud.position.set(
        (Math.random() - 0.5) * range * 2,
        32 + Math.random() * 4,
        (Math.random() - 0.5) * range * 2
      );

      this.cloudGroup.add(cloud);
      this.clouds.push(cloud);
    }

    this.scene.add(this.cloudGroup);
  }

  update(delta) {
    const boundary = 150;
    for (const cloud of this.clouds) {
      cloud.position.x += this.cloudSpeed * delta;
      if (cloud.position.x > boundary) {
        cloud.position.x = -boundary;
      }
    }
  }
}
