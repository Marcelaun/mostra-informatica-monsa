/* ===================================================================
   CYBERDRIVE 3D - PROCEDURAL TRACK & CYBERPUNK ENVIRONMENT
   Complete Racing Circuit with Neon City, Checkpoints, Boost Pads & Props
   =================================================================== */

class TrackManager {
  constructor(scene) {
    this.scene = scene;
    
    // Track definition
    this.trackPoints = [];
    this.trackCurve = null;
    this.trackWidth = 24;
    this.trackLength = 0;

    // Interactive elements
    this.checkpoints = [];
    this.boostPads = [];
    this.collectibles = [];
    this.colliders = []; // Track barriers and props
    this.dynamicProps = []; // Cones & barrels that can be knocked over

    // Visual elements
    this.roadMesh = null;
    this.tunnelGroup = null;

    this.initTrackCurve();
    this.buildGround();
    this.buildRoadMesh();
    this.buildBarriers();
    this.buildCitySkyline();
    this.buildTunnel();
    this.buildJumpRamp();
    this.buildCheckpoints();
    this.buildBoostPads();
    this.buildCollectibles();
    this.buildTrackProps();
  }

  initTrackCurve() {
    // Elegant flowing racing circuit with straights, chicanes, wide sweepers & hairpin
    const rawPoints = [
      new THREE.Vector3(0, 0, 0),        // Start / Finish Line
      new THREE.Vector3(0, 0, 150),      // Main Straight
      new THREE.Vector3(30, 2, 260),     // Sweeper into chicane
      new THREE.Vector3(90, 4, 320),     // High turn 1
      new THREE.Vector3(180, 2, 300),    // Downhill
      new THREE.Vector3(250, 0, 200),    // Right curve
      new THREE.Vector3(260, 0, 60),     // East straight
      new THREE.Vector3(220, 0, -80),    // Hairpin entry
      new THREE.Vector3(140, 1, -160),   // Hairpin apex
      new THREE.Vector3(60, 2, -180),    // Hairpin exit
      new THREE.Vector3(-40, 0, -170),   // Back section
      new THREE.Vector3(-140, 0, -120),  // Western bend
      new THREE.Vector3(-200, 3, 0),     // Tunnel section
      new THREE.Vector3(-190, 5, 120),   // Elevated ramp crest
      new THREE.Vector3(-130, 1, 180),   // Jump landing
      new THREE.Vector3(-60, 0, 100),    // Final S-turn
      new THREE.Vector3(-20, 0, 30)      // Final bend back to start
    ];

    this.trackCurve = new THREE.CatmullRomCurve3(rawPoints, true, 'centripetal');
    this.trackLength = this.trackCurve.getLength();
  }

  buildGround() {
    // Vast sci-fi dark grid terrain
    const groundGeo = new THREE.PlaneGeometry(1600, 1600, 64, 64);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x05070f,
      roughness: 0.9,
      metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.1;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Neon grid overlay on ground
    const gridHelper = new THREE.GridHelper(1600, 80, 0x00f3ff, 0x0a1628);
    gridHelper.position.y = -0.05;
    this.scene.add(gridHelper);
  }

  buildRoadMesh() {
    const segments = 400;
    const roadWidth = this.trackWidth;
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const uvs = [];
    const indices = [];

    // Generate asphalt texture on canvas
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    
    // Dark asphalt base
    ctx.fillStyle = '#12151e';
    ctx.fillRect(0, 0, 512, 512);

    // Asphalt noise grain
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const gray = Math.floor(25 + Math.random() * 30);
      ctx.fillStyle = `rgb(${gray},${gray},${gray})`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Outer edge boundary lines (Solid Neon Cyan)
    ctx.fillStyle = '#00f3ff';
    ctx.fillRect(16, 0, 12, 512);
    ctx.fillRect(512 - 28, 0, 12, 512);

    // Dashed Centerline (Neon Yellow)
    ctx.fillStyle = '#ffe600';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(250, y + 12, 12, 40);
    }

    // Red & white racing kerb edges
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = (Math.floor(y / 32) % 2 === 0) ? '#ff003c' : '#ffffff';
      ctx.fillRect(0, y, 16, 32);
      ctx.fillRect(512 - 16, y, 16, 32);
    }

    const roadTex = new THREE.CanvasTexture(canvas);
    roadTex.wrapS = THREE.RepeatWrapping;
    roadTex.wrapT = THREE.RepeatWrapping;
    roadTex.repeat.set(1, 120);

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.75,
      metalness: 0.15
    });

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const point = this.trackCurve.getPointAt(t);
      const tangent = this.trackCurve.getTangentAt(t).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

      const left = new THREE.Vector3().copy(point).addScaledVector(normal, -roadWidth / 2);
      const right = new THREE.Vector3().copy(point).addScaledVector(normal, roadWidth / 2);

      positions.push(left.x, left.y, left.z);
      positions.push(right.x, right.y, right.z);

      uvs.push(0, t * 120);
      uvs.push(1, t * 120);

      if (i < segments) {
        const row1 = i * 2;
        const row2 = (i + 1) * 2;
        indices.push(row1, row1 + 1, row2);
        indices.push(row1 + 1, row2 + 1, row2);
      }
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    this.roadMesh = new THREE.Mesh(geometry, roadMat);
    this.roadMesh.receiveShadow = true;
    this.scene.add(this.roadMesh);

    // Start / Finish Line Banner
    this.buildStartFinishLine();
  }

  buildStartFinishLine() {
    const startPoint = this.trackCurve.getPointAt(0);
    const tangent = this.trackCurve.getTangentAt(0).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();

    // Checkered Banner Line on asphalt
    const startMeshGeo = new THREE.PlaneGeometry(this.trackWidth * 0.96, 6);
    const checkCanvas = document.createElement('canvas');
    checkCanvas.width = 256;
    checkCanvas.height = 64;
    const cctx = checkCanvas.getContext('2d');
    for (let x = 0; x < 256; x += 32) {
      for (let y = 0; y < 64; y += 32) {
        cctx.fillStyle = ((x / 32 + y / 32) % 2 === 0) ? '#ffffff' : '#111111';
        cctx.fillRect(x, y, 32, 32);
      }
    }
    const checkTex = new THREE.CanvasTexture(checkCanvas);
    const checkMat = new THREE.MeshBasicMaterial({ map: checkTex });
    const finishLine = new THREE.Mesh(startMeshGeo, checkMat);
    finishLine.rotation.x = -Math.PI / 2;
    finishLine.rotation.z = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
    finishLine.position.copy(startPoint).add(new THREE.Vector3(0, 0.05, 0));
    this.scene.add(finishLine);

    // Overhead Start Arch
    const archGroup = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(1.2, 10, 1.2);
    const archMat = new THREE.MeshStandardMaterial({ color: 0x1a233a, metalness: 0.8, roughness: 0.2 });
    const neonCyan = new THREE.MeshBasicMaterial({ color: 0x00f3ff });

    const pL = new THREE.Mesh(pillarGeo, archMat);
    pL.position.set(-this.trackWidth / 2 - 1, 5, 0);
    archGroup.add(pL);

    const pR = new THREE.Mesh(pillarGeo, archMat);
    pR.position.set(this.trackWidth / 2 + 1, 5, 0);
    archGroup.add(pR);

    const crossbar = new THREE.Mesh(new THREE.BoxGeometry(this.trackWidth + 4, 1.8, 1.4), archMat);
    crossbar.position.set(0, 9.5, 0);
    archGroup.add(crossbar);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(this.trackWidth * 0.7, 1.2, 0.2), neonCyan);
    signBoard.position.set(0, 9.5, 0.8);
    archGroup.add(signBoard);

    archGroup.position.copy(startPoint);
    archGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    this.scene.add(archGroup);
  }

  buildBarriers() {
    // Glowing perimeter barriers along both sides of track
    const segments = 120;
    const barrierMat = new THREE.MeshStandardMaterial({
      color: 0x00f3ff,
      emissive: 0x00f3ff,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2
    });

    for (let i = 0; i < segments; i++) {
      const t1 = i / segments;
      const t2 = (i + 1) / segments;
      const p1 = this.trackCurve.getPointAt(t1);
      const p2 = this.trackCurve.getPointAt(t2);

      const tan1 = this.trackCurve.getTangentAt(t1).normalize();
      const tan2 = this.trackCurve.getTangentAt(t2).normalize();
      const normal1 = new THREE.Vector3().crossVectors(tan1, new THREE.Vector3(0, 1, 0)).normalize();
      const normal2 = new THREE.Vector3().crossVectors(tan2, new THREE.Vector3(0, 1, 0)).normalize();

      const offset = this.trackWidth / 2 + 0.8;
      // Left rail point
      const l1 = new THREE.Vector3().copy(p1).addScaledVector(normal1, -offset);
      const l2 = new THREE.Vector3().copy(p2).addScaledVector(normal2, -offset);
      // Right rail point
      const r1 = new THREE.Vector3().copy(p1).addScaledVector(normal1, offset);
      const r2 = new THREE.Vector3().copy(p2).addScaledVector(normal2, offset);

      this.createRailSegment(l1, l2, barrierMat);
      this.createRailSegment(r1, r2, barrierMat);
    }
  }

  createRailSegment(p1, p2, material) {
    const dist = p1.distanceTo(p2);
    const railGeo = new THREE.BoxGeometry(0.4, 0.9, dist);
    const rail = new THREE.Mesh(railGeo, material);
    
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    rail.position.set(mid.x, mid.y + 0.45, mid.z);
    rail.lookAt(p2.x, mid.y + 0.45, p2.z);

    this.scene.add(rail);

    // Register collider
    this.colliders.push({
      type: 'box',
      position: rail.position,
      radius: dist * 0.52,
      normal: new THREE.Vector3().subVectors(p2, p1).normalize()
    });
  }

  buildCitySkyline() {
    // 70+ Futuristic neon skyscrapers in background & surrounding track
    const buildingColors = [0x090f1e, 0x0e172a, 0x141b33, 0x0d1326];
    const neonColors = [0x00f3ff, 0xff007f, 0x9d00ff, 0xffb300];

    const cityGroup = new THREE.Group();
    const numBuildings = 75;

    for (let i = 0; i < numBuildings; i++) {
      // Place buildings in a ring outside track
      const angle = (i / numBuildings) * Math.PI * 2 + Math.random() * 0.1;
      const dist = 320 + Math.random() * 380;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const width = 25 + Math.random() * 35;
      const depth = 25 + Math.random() * 35;
      const height = 60 + Math.random() * 160;

      const buildingGeo = new THREE.BoxGeometry(width, height, depth);
      const bColor = buildingColors[Math.floor(Math.random() * buildingColors.length)];
      const buildingMat = new THREE.MeshStandardMaterial({
        color: bColor,
        roughness: 0.6,
        metalness: 0.5
      });

      const building = new THREE.Mesh(buildingGeo, buildingMat);
      building.position.set(x, height / 2, z);
      cityGroup.add(building);

      // Glowing Neon Roof Rim or Billboard
      const neonMat = new THREE.MeshBasicMaterial({
        color: neonColors[Math.floor(Math.random() * neonColors.length)]
      });
      const roofRim = new THREE.Mesh(new THREE.BoxGeometry(width * 1.02, 2.5, depth * 1.02), neonMat);
      roofRim.position.set(x, height, z);
      cityGroup.add(roofRim);

      // Rooftop spire / antenna with beacon
      if (Math.random() > 0.4) {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.2, 25, 8), neonMat);
        spire.position.set(x, height + 12.5, z);
        cityGroup.add(spire);
      }
    }

    this.scene.add(cityGroup);
  }

  buildTunnel() {
    // Futuristic Hexagonal Neon Tunnel around t = 0.7 to 0.78
    this.tunnelGroup = new THREE.Group();
    const tStart = 0.68;
    const tEnd = 0.78;
    const steps = 24;

    const ringMatCyan = new THREE.MeshBasicMaterial({ color: 0x00f3ff, wireframe: false });
    const ringMatPink = new THREE.MeshBasicMaterial({ color: 0xff007f, wireframe: false });

    for (let i = 0; i <= steps; i++) {
      const t = tStart + (i / steps) * (tEnd - tStart);
      const point = this.trackCurve.getPointAt(t);
      const tangent = this.trackCurve.getTangentAt(t).normalize();

      // Hexagonal Arch
      const archGeo = new THREE.TorusGeometry(16, 0.4, 6, 6);
      const mat = (i % 2 === 0) ? ringMatCyan : ringMatPink;
      const arch = new THREE.Mesh(archGeo, mat);

      arch.position.copy(point).add(new THREE.Vector3(0, 5, 0));
      arch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
      this.tunnelGroup.add(arch);
    }

    this.scene.add(this.tunnelGroup);
  }

  buildJumpRamp() {
    // Jump ramp at elevated crest t = 0.82
    const t = 0.82;
    const point = this.trackCurve.getPointAt(t);
    const tangent = this.trackCurve.getTangentAt(t).normalize();

    const rampGeo = new THREE.BoxGeometry(this.trackWidth * 0.8, 1.5, 12);
    const rampMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.5,
      metalness: 0.8
    });
    const ramp = new THREE.Mesh(rampGeo, rampMat);
    ramp.rotation.x = -0.15;
    ramp.position.copy(point).add(new THREE.Vector3(0, 0.8, 0));
    ramp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    this.scene.add(ramp);
  }

  buildCheckpoints() {
    // 5 Major checkpoints along the circuit
    const checkpointT = [0.2, 0.4, 0.6, 0.8, 0.99];

    checkpointT.forEach((t, index) => {
      const point = this.trackCurve.getPointAt(t);
      const tangent = this.trackCurve.getTangentAt(t).normalize();
      
      this.checkpoints.push({
        id: index + 1,
        t: t,
        position: point,
        tangent: tangent,
        radius: this.trackWidth * 0.65,
        passed: false
      });
    });
  }

  buildBoostPads() {
    // 4 Speed booster pads embedded in the asphalt
    const boostT = [0.08, 0.35, 0.55, 0.85];

    boostT.forEach((t) => {
      const point = this.trackCurve.getPointAt(t);
      const tangent = this.trackCurve.getTangentAt(t).normalize();

      // Glowing Arrow Mesh
      const padGeo = new THREE.PlaneGeometry(8, 14);
      const padCanvas = document.createElement('canvas');
      padCanvas.width = 128;
      padCanvas.height = 256;
      const pctx = padCanvas.getContext('2d');

      // Gradient background
      const grad = pctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, 'rgba(0, 243, 255, 0.9)');
      grad.addColorStop(1, 'rgba(0, 120, 255, 0.1)');
      pctx.fillStyle = grad;
      pctx.fillRect(0, 0, 128, 256);

      // Fast forward Chevrons
      pctx.fillStyle = '#ffffff';
      for (let y = 30; y < 220; y += 60) {
        pctx.beginPath();
        pctx.moveTo(64, y);
        pctx.lineTo(110, y + 40);
        pctx.lineTo(95, y + 40);
        pctx.lineTo(64, y + 15);
        pctx.lineTo(33, y + 40);
        pctx.lineTo(18, y + 40);
        pctx.closePath();
        pctx.fill();
      }

      const padTex = new THREE.CanvasTexture(padCanvas);
      const padMat = new THREE.MeshBasicMaterial({
        map: padTex,
        transparent: true,
        blending: THREE.AdditiveBlending
      });

      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.copy(point).add(new THREE.Vector3(0, 0.08, 0));
      pad.rotation.x = -Math.PI / 2;
      pad.rotation.z = Math.atan2(tangent.x, tangent.z);

      this.scene.add(pad);

      this.boostPads.push({
        position: point,
        mesh: pad,
        radius: 7.0,
        active: true
      });
    });
  }

  buildCollectibles() {
    // 16 Floating Neon Energy Gems
    const gemGeo = new THREE.OctahedronGeometry(1.2, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: 0xffe600,
      emissive: 0xffb300,
      emissiveIntensity: 1.2,
      metalness: 0.9,
      roughness: 0.1
    });

    for (let i = 0; i < 16; i++) {
      const t = (i + 0.5) / 16;
      const point = this.trackCurve.getPointAt(t);
      const tangent = this.trackCurve.getTangentAt(t).normalize();
      const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

      // S-curve lateral placement along apex
      const lateral = Math.sin(i * 1.5) * (this.trackWidth * 0.28);
      const pos = new THREE.Vector3().copy(point).addScaledVector(normal, lateral);
      pos.y += 1.8;

      const gem = new THREE.Mesh(gemGeo, gemMat.clone());
      gem.position.copy(pos);
      this.scene.add(gem);

      this.collectibles.push({
        id: i,
        mesh: gem,
        baseY: pos.y,
        collected: false,
        radius: 3.5
      });
    }
  }

  buildTrackProps() {
    // Traffic cones and neon barrels on track shoulders
    const coneGeo = new THREE.ConeGeometry(0.35, 0.9, 12);
    const coneMat = new THREE.MeshStandardMaterial({
      color: 0xff5500,
      roughness: 0.4
    });

    for (let i = 0; i < 20; i++) {
      const t = Math.random();
      const point = this.trackCurve.getPointAt(t);
      const tangent = this.trackCurve.getTangentAt(t).normalize();
      const normal = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();

      const side = Math.random() > 0.5 ? 1 : -1;
      const pos = new THREE.Vector3().copy(point).addScaledVector(normal, side * (this.trackWidth * 0.45));
      pos.y += 0.45;

      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.copy(pos);
      cone.castShadow = true;
      this.scene.add(cone);

      this.dynamicProps.push({
        mesh: cone,
        velocity: new THREE.Vector3(),
        rotVelocity: new THREE.Vector3(),
        radius: 0.6,
        isHit: false
      });
    }
  }

  update(dt, carPos) {
    // 1. Animate Collectibles (Rotation + Bobbing)
    const time = performance.now() * 0.003;
    this.collectibles.forEach(col => {
      if (!col.collected) {
        col.mesh.rotation.y += 2.5 * dt;
        col.mesh.rotation.x = Math.sin(time) * 0.2;
        col.mesh.position.y = col.baseY + Math.sin(time * 2) * 0.35;
      } else {
        col.mesh.visible = false;
      }
    });

    // 2. Animate Knocked Dynamic Props
    this.dynamicProps.forEach(prop => {
      if (prop.isHit) {
        prop.mesh.position.addScaledVector(prop.velocity, dt);
        prop.mesh.rotation.x += prop.rotVelocity.x * dt;
        prop.mesh.rotation.z += prop.rotVelocity.z * dt;
        prop.velocity.y -= 9.8 * dt; // Gravity
        if (prop.mesh.position.y < 0.4) {
          prop.mesh.position.y = 0.4;
          prop.velocity.multiplyScalar(0.7); // Ground friction
        }
      }
    });
  }

  resetLapCollectibles() {
    this.collectibles.forEach(c => {
      c.collected = false;
      c.mesh.visible = true;
    });
    this.checkpoints.forEach(cp => {
      cp.passed = false;
    });
  }
}

window.TrackManager = TrackManager;
