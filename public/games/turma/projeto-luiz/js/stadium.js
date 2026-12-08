import * as THREE from "../libs/three.module.js";
import { createGrassTexture, createBallTexture, createNetTexture, createAdBoardTexture, createCrowdTexture } from "./textures.js";

export class Stadium {
  constructor(scene) {
    this.scene = scene;
    this.goalWidth = 7.32;
    this.goalHeight = 2.44;
    this.goalDepth = 2.2;
    this.postRadius = 0.08;

    this.postMeshes = [];
    this.adBoards = [];

    this.init();
  }

  init() {
    this.createPitch();
    this.createFieldMarkings();
    this.createGoal();
    this.createAdBoards();
    this.createStands();
    this.createFloodlights();
  }

  createPitch() {
    const grassTex = createGrassTexture();
    grassTex.repeat.set(12, 16);

    const pitchGeo = new THREE.PlaneGeometry(60, 80);
    const pitchMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.7,
      metalness: 0.05
    });

    const pitch = new THREE.Mesh(pitchGeo, pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.set(0, 0, 10);
    pitch.receiveShadow = true;
    this.scene.add(pitch);
  }

  createFieldMarkings() {
    const lineMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95
    });

    const addLine = (w, h, x, z) => {
      const geo = new THREE.PlaneGeometry(w, h);
      const mesh = new THREE.Mesh(geo, lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.015, z);
      this.scene.add(mesh);
      return mesh;
    };

    // Goal line
    addLine(20, 0.12, 0, 0);

    // 6-yard box
    const sixYdWidth = 14;
    const sixYdDepth = 5.5;
    addLine(sixYdWidth, 0.12, 0, sixYdDepth);
    addLine(0.12, sixYdDepth, -sixYdWidth / 2, sixYdDepth / 2);
    addLine(0.12, sixYdDepth, sixYdWidth / 2, sixYdDepth / 2);

    // 18-yard box
    const boxWidth = 26;
    const boxDepth = 14;
    addLine(boxWidth, 0.12, 0, boxDepth);
    addLine(0.12, boxDepth, -boxWidth / 2, boxDepth / 2);
    addLine(0.12, boxDepth, boxWidth / 2, boxDepth / 2);

    // Penalty spot at Z = 11m
    const spotGeo = new THREE.CircleGeometry(0.18, 24);
    const spotMesh = new THREE.Mesh(spotGeo, lineMat);
    spotMesh.rotation.x = -Math.PI / 2;
    spotMesh.position.set(0, 0.02, 11);
    this.scene.add(spotMesh);

    // Penalty Arc
    const arcGeo = new THREE.RingGeometry(6.94, 7.06, 32, 1, 0, Math.PI);
    const arcMesh = new THREE.Mesh(arcGeo, lineMat);
    arcMesh.rotation.x = -Math.PI / 2;
    arcMesh.rotation.z = -Math.PI / 2;
    arcMesh.position.set(0, 0.02, 11);
    this.scene.add(arcMesh);
  }

  createGoal() {
    const postMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.15,
      metalness: 0.7
    });

    const hw = this.goalWidth / 2;
    const h = this.goalHeight;
    const r = this.postRadius;
    const d = this.goalDepth;

    // Left vertical post
    const leftPostGeo = new THREE.CylinderGeometry(r, r, h, 20);
    const leftPost = new THREE.Mesh(leftPostGeo, postMat);
    leftPost.position.set(-hw, h / 2, 0);
    leftPost.castShadow = true;
    this.scene.add(leftPost);
    this.postMeshes.push({ type: "left", mesh: leftPost, x: -hw, minY: 0, maxY: h, z: 0 });

    // Right vertical post
    const rightPostGeo = new THREE.CylinderGeometry(r, r, h, 20);
    const rightPost = new THREE.Mesh(rightPostGeo, postMat);
    rightPost.position.set(hw, h / 2, 0);
    rightPost.castShadow = true;
    this.scene.add(rightPost);
    this.postMeshes.push({ type: "right", mesh: rightPost, x: hw, minY: 0, maxY: h, z: 0 });

    // Crossbar
    const crossbarGeo = new THREE.CylinderGeometry(r, r, this.goalWidth + r * 2, 20);
    const crossbar = new THREE.Mesh(crossbarGeo, postMat);
    crossbar.rotation.z = Math.PI / 2;
    crossbar.position.set(0, h, 0);
    crossbar.castShadow = true;
    this.scene.add(crossbar);
    this.postMeshes.push({ type: "crossbar", mesh: crossbar, minX: -hw, maxX: hw, y: h, z: 0 });

    // Net frame supports
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xaaaaaa,
      roughness: 0.4,
      metalness: 0.5
    });

    // Top depth bars
    [-hw, hw].forEach(x => {
      const topBarGeo = new THREE.CylinderGeometry(0.04, 0.04, d, 12);
      const topBar = new THREE.Mesh(topBarGeo, frameMat);
      topBar.rotation.x = Math.PI / 2;
      topBar.position.set(x, h, -d / 2);
      this.scene.add(topBar);

      // Back vertical support
      const backPostGeo = new THREE.CylinderGeometry(0.04, 0.04, h, 12);
      const backPost = new THREE.Mesh(backPostGeo, frameMat);
      backPost.position.set(x, h / 2, -d);
      this.scene.add(backPost);
    });

    // Back bottom bar
    const backBottomGeo = new THREE.CylinderGeometry(0.04, 0.04, this.goalWidth, 12);
    const backBottom = new THREE.Mesh(backBottomGeo, frameMat);
    backBottom.rotation.z = Math.PI / 2;
    backBottom.position.set(0, 0.04, -d);
    this.scene.add(backBottom);

    // Goal Net
    const netTex = createNetTexture();
    const netMat = new THREE.MeshStandardMaterial({
      map: netTex,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      roughness: 0.8,
      metalness: 0.0
    });

    // Back net
    const backNetGeo = new THREE.PlaneGeometry(this.goalWidth, h);
    const backNet = new THREE.Mesh(backNetGeo, netMat);
    backNet.position.set(0, h / 2, -d);
    this.scene.add(backNet);

    // Top net
    const topNetGeo = new THREE.PlaneGeometry(this.goalWidth, d);
    const topNet = new THREE.Mesh(topNetGeo, netMat);
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set(0, h, -d / 2);
    this.scene.add(topNet);

    // Left net
    const leftNetGeo = new THREE.PlaneGeometry(d, h);
    const leftNet = new THREE.Mesh(leftNetGeo, netMat);
    leftNet.rotation.y = Math.PI / 2;
    leftNet.position.set(-hw, h / 2, -d / 2);
    this.scene.add(leftNet);

    // Right net
    const rightNetGeo = new THREE.PlaneGeometry(d, h);
    const rightNet = new THREE.Mesh(rightNetGeo, netMat);
    rightNet.rotation.y = Math.PI / 2;
    rightNet.position.set(hw, h / 2, -d / 2);
    this.scene.add(rightNet);
  }

  createAdBoards() {
    const adTex = createAdBoardTexture();
    const adMat = new THREE.MeshStandardMaterial({
      map: adTex,
      roughness: 0.3,
      metalness: 0.4,
      emissive: 0x071e2e,
      emissiveIntensity: 0.85
    });

    // Back board behind the goal
    const backBoardGeo = new THREE.BoxGeometry(40, 1.2, 0.2);
    const backBoard = new THREE.Mesh(backBoardGeo, adMat);
    backBoard.position.set(0, 0.6, -4.5);
    this.scene.add(backBoard);
    this.adBoards.push(backBoard);

    // Left board
    const leftBoardGeo = new THREE.BoxGeometry(30, 1.2, 0.2);
    const leftBoard = new THREE.Mesh(leftBoardGeo, adMat);
    leftBoard.rotation.y = Math.PI / 2;
    leftBoard.position.set(-18, 0.6, 6);
    this.scene.add(leftBoard);
    this.adBoards.push(leftBoard);

    // Right board
    const rightBoardGeo = new THREE.BoxGeometry(30, 1.2, 0.2);
    const rightBoard = new THREE.Mesh(rightBoardGeo, adMat);
    rightBoard.rotation.y = -Math.PI / 2;
    rightBoard.position.set(18, 0.6, 6);
    this.scene.add(rightBoard);
    this.adBoards.push(rightBoard);
  }

  createStands() {
    const crowdTex = createCrowdTexture();
    const standsMat = new THREE.MeshStandardMaterial({
      map: crowdTex,
      roughness: 0.8,
      metalness: 0.2
    });

    // Back Grandstand
    const backStandsGeo = new THREE.PlaneGeometry(50, 18);
    const backStands = new THREE.Mesh(backStandsGeo, standsMat);
    backStands.position.set(0, 8, -12);
    backStands.rotation.x = -0.25;
    this.scene.add(backStands);

    // Stadium roof
    const roofGeo = new THREE.BoxGeometry(54, 0.8, 14);
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0x111c29,
      roughness: 0.7,
      metalness: 0.5
    });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.set(0, 16.5, -9);
    roof.rotation.x = 0.05;
    this.scene.add(roof);

    // Left Grandstand
    const leftStandsGeo = new THREE.PlaneGeometry(40, 18);
    const leftStands = new THREE.Mesh(leftStandsGeo, standsMat);
    leftStands.rotation.y = Math.PI / 2;
    leftStands.rotation.x = -0.25;
    leftStands.position.set(-24, 8, 4);
    this.scene.add(leftStands);

    // Right Grandstand
    const rightStandsGeo = new THREE.PlaneGeometry(40, 18);
    const rightStands = new THREE.Mesh(rightStandsGeo, standsMat);
    rightStands.rotation.y = -Math.PI / 2;
    rightStands.rotation.x = -0.25;
    rightStands.position.set(24, 8, 4);
    this.scene.add(rightStands);
  }

  createFloodlights() {
    const towerPositions = [
      { x: -16, y: 16, z: -8, targetX: -2, targetZ: 2 },
      { x: 16, y: 16, z: -8, targetX: 2, targetZ: 2 },
      { x: -18, y: 16, z: 20, targetX: 0, targetZ: 6 },
      { x: 18, y: 16, z: 20, targetX: 0, targetZ: 6 }
    ];

    const towerGeo = new THREE.CylinderGeometry(0.3, 0.5, 16, 8);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x243242,
      roughness: 0.6,
      metalness: 0.8
    });

    towerPositions.forEach((pos, idx) => {
      const pole = new THREE.Mesh(towerGeo, towerMat);
      pole.position.set(pos.x, 8, pos.z);
      this.scene.add(pole);

      const headGeo = new THREE.BoxGeometry(2.5, 1.4, 0.6);
      const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(pos.x, 16, pos.z);
      head.lookAt(pos.targetX, 0, pos.targetZ);
      this.scene.add(head);

      const spot = new THREE.SpotLight(0xfff8e8, 4.0);
      spot.position.set(pos.x, 16, pos.z);
      spot.target.position.set(pos.targetX, 0, pos.targetZ);
      spot.angle = Math.PI / 4.0;
      spot.penumbra = 0.5;
      spot.distance = 70;
      spot.castShadow = (idx === 0 || idx === 1);
      if (spot.castShadow) {
        spot.shadow.mapSize.width = 1024;
        spot.shadow.mapSize.height = 1024;
        spot.shadow.camera.near = 2;
        spot.shadow.camera.far = 40;
        spot.shadow.bias = -0.001;
      }
      this.scene.add(spot);
      this.scene.add(spot.target);
    });

    // Front high directional floodlight for crisp ball & pitch illumination
    const frontDir = new THREE.DirectionalLight(0xffffff, 2.2);
    frontDir.position.set(0, 18, 16);
    frontDir.target.position.set(0, 0, 4);
    frontDir.castShadow = true;
    frontDir.shadow.mapSize.width = 1024;
    frontDir.shadow.mapSize.height = 1024;
    this.scene.add(frontDir);
    this.scene.add(frontDir.target);

    // Warm ambient light
    const ambient = new THREE.AmbientLight(0x38557a, 2.2);
    this.scene.add(ambient);

    // Hemisphere light
    const hemi = new THREE.HemisphereLight(0x5588cc, 0x1f3822, 1.4);
    this.scene.add(hemi);
  }

  update(delta) {
    if (this.adBoards.length > 0 && this.adBoards[0].material.map) {
      this.adBoards[0].material.map.offset.x += delta * 0.04;
    }
  }
}
