window.PG2 = window.PG2 || {};

window.PG2.World = function (scene, renderer) {
  this.scene = scene;
  this.renderer = renderer;
  this.timeOfDay = 'sunset';
  this.mode = 'avenida';

  this.roadWidth = 16;
  this.chunkLength = 45;
  this.chunkCount = 14;
  this.chunks = [];
  this.traffic = [];

  this.asphaltTex = window.PG2.Textures.createAsphaltTextures();
  this.sidewalkTex = window.PG2.Textures.createSidewalkTexture();
  this.glowTex = window.PG2.Textures.createSoftGlowTexture('rgba(255,220,140,0.9)', 'rgba(255,160,60,0.18)');
  this.smokeTex = window.PG2.Textures.createSoftGlowTexture('rgba(220,225,235,0.55)', 'rgba(180,190,205,0.15)');

  this.pmrem = new THREE.PMREMGenerator(renderer);
  this.pmrem.compileEquirectangularShader();
  this.envRT = null;

  this.initLightsAndSky();
  this.initRoadChunks();
  this.initTraffic();
  this.initParticles();
  this.applyTimeOfDay('sunset');
};

window.PG2.World.prototype.initLightsAndSky = function () {
  this.hemiLight = new THREE.HemisphereLight(0xffd2a6, 0x2a2d36, 0.75);
  this.scene.add(this.hemiLight);

  this.sunLight = new THREE.DirectionalLight(0xffb46e, 1.8);
  this.sunLight.position.set(28, 32, -40);
  this.sunLight.castShadow = true;
  this.sunLight.shadow.mapSize.width = 2048;
  this.sunLight.shadow.mapSize.height = 2048;
  this.sunLight.shadow.camera.near = 2;
  this.sunLight.shadow.camera.far = 140;
  const d = 26;
  this.sunLight.shadow.camera.left = -d;
  this.sunLight.shadow.camera.right = d;
  this.sunLight.shadow.camera.top = d;
  this.sunLight.shadow.camera.bottom = -d;
  this.sunLight.shadow.bias = -0.0005;
  this.scene.add(this.sunLight);
  this.scene.add(this.sunLight.target);

  // Sky dome shader
  const skyGeo = new THREE.SphereGeometry(520, 28, 18);
  this.skyUniforms = {
    topColor: { value: new THREE.Color(0x1f3668) },
    midColor: { value: new THREE.Color(0xdf6b42) },
    bottomColor: { value: new THREE.Color(0xffb668) },
    sunDir: { value: new THREE.Vector3(0.25, 0.16, -0.95).normalize() },
    sunColor: { value: new THREE.Color(0xffe09c) }
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: this.skyUniforms,
    vertexShader: [
      'varying vec3 vWorldDir;',
      'void main() {',
      '  vWorldDir = normalize(position);',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
      '}'
    ].join('\n'),
    fragmentShader: [
      'uniform vec3 topColor;',
      'uniform vec3 midColor;',
      'uniform vec3 bottomColor;',
      'uniform vec3 sunDir;',
      'uniform vec3 sunColor;',
      'varying vec3 vWorldDir;',
      'void main() {',
      '  float h = clamp(vWorldDir.y, 0.0, 1.0);',
      '  vec3 col = mix(bottomColor, midColor, smoothstep(0.0, 0.24, h));',
      '  col = mix(col, topColor, smoothstep(0.22, 0.85, h));',
      '  float sunAmt = max(dot(normalize(vWorldDir), normalize(sunDir)), 0.0);',
      '  col += sunColor * pow(sunAmt, 14.0) * 0.45;',
      '  col += sunColor * smoothstep(0.997, 0.9994, sunAmt) * 1.4;',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  this.skyDome = new THREE.Mesh(skyGeo, skyMat);
  this.scene.add(this.skyDome);

  // Distant mountain / serra silhouette ring around horizon
  const mtnGroup = new THREE.Group();
  const mtnMat = new THREE.MeshBasicMaterial({ color: 0x262535, fog: true });
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const dist = 360 + (i % 3) * 28;
    const h = 38 + ((i * 29) % 55);
    const w = 90 + ((i * 17) % 60);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(w, h, 5), mtnMat);
    cone.position.set(Math.cos(a) * dist, h * 0.42 - 4, Math.sin(a) * dist);
    mtnGroup.add(cone);
  }
  this.mtnMat = mtnMat;
  this.mountains = mtnGroup;
  this.scene.add(mtnGroup);
};

window.PG2.World.prototype.generateEnvironmentMap = function (topHex, botHex, accentHex) {
  const envScene = new THREE.Scene();
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 16, 12),
    new THREE.MeshBasicMaterial({ color: topHex, side: THREE.BackSide })
  );
  envScene.add(sky);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshBasicMaterial({ color: botHex })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4;
  envScene.add(floor);
  const lightPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 8),
    new THREE.MeshBasicMaterial({ color: accentHex })
  );
  lightPanel.position.set(6, 7, -10);
  lightPanel.lookAt(0, 0, 0);
  envScene.add(lightPanel);

  if (this.envRT) this.envRT.dispose();
  this.envRT = this.pmrem.fromScene(envScene, 0.04);
  this.scene.environment = this.envRT.texture;
};

window.PG2.World.prototype.applyTimeOfDay = function (tod) {
  this.timeOfDay = tod;
  const isNight = tod === 'night';

  if (tod === 'sunset') {
    this.skyUniforms.topColor.value.set(0x1d3464);
    this.skyUniforms.midColor.value.set(0xd9663c);
    this.skyUniforms.bottomColor.value.set(0xffb566);
    this.skyUniforms.sunDir.value.set(0.22, 0.14, -0.96).normalize();
    this.skyUniforms.sunColor.value.set(0xffe29a);
    this.scene.fog = new THREE.FogExp2(0xd8885c, 0.0036);
    this.hemiLight.color.set(0xffc994);
    this.hemiLight.groundColor.set(0x2d2430);
    this.hemiLight.intensity = 0.85;
    this.sunLight.color.set(0xffa95e);
    this.sunLight.intensity = 2.05;
    this.sunOffset = new THREE.Vector3(24, 18, -38);
    this.mtnMat.color.set(0x4c3745);
    this.renderer.toneMappingExposure = 1.12;
    this.generateEnvironmentMap(0x4d5a82, 0x262126, 0xffc680);
  } else if (tod === 'day') {
    this.skyUniforms.topColor.value.set(0x1b66c9);
    this.skyUniforms.midColor.value.set(0x6bb4f0);
    this.skyUniforms.bottomColor.value.set(0xcce6fa);
    this.skyUniforms.sunDir.value.set(0.32, 0.62, -0.71).normalize();
    this.skyUniforms.sunColor.value.set(0xfffbe6);
    this.scene.fog = new THREE.FogExp2(0xb8d7ef, 0.0026);
    this.hemiLight.color.set(0xdceeff);
    this.hemiLight.groundColor.set(0x3a3d42);
    this.hemiLight.intensity = 0.95;
    this.sunLight.color.set(0xfff6e5);
    this.sunLight.intensity = 2.2;
    this.sunOffset = new THREE.Vector3(22, 42, -26);
    this.mtnMat.color.set(0x5b768f);
    this.renderer.toneMappingExposure = 1.08;
    this.generateEnvironmentMap(0x7fb8f0, 0x383c40, 0xffffff);
  } else {
    // Night on the Brazilian avenue
    this.skyUniforms.topColor.value.set(0x040712);
    this.skyUniforms.midColor.value.set(0x0b1328);
    this.skyUniforms.bottomColor.value.set(0x182036);
    this.skyUniforms.sunDir.value.set(-0.25, 0.45, -0.85).normalize();
    this.skyUniforms.sunColor.value.set(0xa4c0ff);
    this.scene.fog = new THREE.FogExp2(0x0b1020, 0.0052);
    this.hemiLight.color.set(0x40598a);
    this.hemiLight.groundColor.set(0x12131a);
    this.hemiLight.intensity = 0.55;
    this.sunLight.color.set(0x88a8e8);
    this.sunLight.intensity = 0.65;
    this.sunOffset = new THREE.Vector3(-18, 30, -28);
    this.mtnMat.color.set(0x0d1220);
    this.renderer.toneMappingExposure = 1.25;
    this.generateEnvironmentMap(0x101830, 0x0b0c10, 0xffaa44);
  }

  // Update streetlight glow sprites & building textures
  if (this.lampSprites) {
    this.lampSprites.forEach(sp => {
      sp.visible = isNight || tod === 'sunset';
      sp.material.opacity = isNight ? 0.95 : 0.45;
    });
  }
  if (this.lampPools) {
    this.lampPools.forEach(p => {
      p.visible = isNight;
    });
  }
  if (this.buildingMaterials) {
    this.buildingMaterials.forEach(item => {
      item.mat.map = isNight ? item.nightTex : item.dayTex;
      item.mat.emissive.set(isNight ? 0x221b12 : 0x000000);
      item.mat.needsUpdate = true;
    });
  }
};

window.PG2.World.prototype.initRoadChunks = function () {
  const asphaltMat = new THREE.MeshStandardMaterial({
    map: this.asphaltTex.map,
    bumpMap: this.asphaltTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.78,
    metalness: 0.06
  });

  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: this.sidewalkTex,
    roughness: 0.88,
    metalness: 0.02
  });

  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x2f3b28,
    roughness: 0.96,
    metalness: 0.0
  });

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c6470, metalness: 0.72, roughness: 0.35 });
  const lampHeadMat = new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xffb850, emissiveIntensity: 1.6 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2c5c2a, roughness: 0.85 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x9c9286, roughness: 0.9 });

  // Pre-build 4 distinct building facade palettes (day + night)
  const palette = ['#b8a898', '#8d9aa6', '#c49b7c', '#7c828c'];
  this.buildingMaterials = palette.map(hex => {
    const dayTex = window.PG2.Textures.createBuildingFacadeTexture(hex, false);
    const nightTex = window.PG2.Textures.createBuildingFacadeTexture(hex, true);
    const mat = new THREE.MeshStandardMaterial({
      map: dayTex,
      roughness: 0.82,
      metalness: 0.08
    });
    return { mat, dayTex, nightTex };
  });

  this.lampSprites = [];
  this.lampPools = [];

  const lampPoolMat = new THREE.MeshBasicMaterial({
    map: this.glowTex,
    color: 0xffc878,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  for (let i = 0; i < this.chunkCount; i++) {
    const chunk = new THREE.Group();
    const zPos = -i * this.chunkLength + this.chunkLength;
    chunk.position.z = zPos;

    // Main asphalt road surface
    const road = new THREE.Mesh(new THREE.PlaneGeometry(this.roadWidth, this.chunkLength), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    chunk.add(road);

    // Outer grass / urban ground skirt
    [-1, 1].forEach(side => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, this.chunkLength), sidewalkMat);
      sw.position.set(side * (this.roadWidth * 0.5 + 2.2), 0.09, 0);
      sw.receiveShadow = true;
      chunk.add(sw);

      const earth = new THREE.Mesh(new THREE.PlaneGeometry(90, this.chunkLength), groundMat);
      earth.rotation.x = -Math.PI / 2;
      earth.position.set(side * (this.roadWidth * 0.5 + 49), -0.02, 0);
      chunk.add(earth);

      // Streetlight Pole
      const poleX = side * (this.roadWidth * 0.5 + 0.65);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 8.6, 8), poleMat);
      pole.position.set(poleX, 4.3, 0);
      pole.castShadow = true;
      chunk.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.10, 0.10), poleMat);
      arm.position.set(poleX - side * 1.05, 8.5, 0);
      chunk.add(arm);

      const fixture = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.25), lampHeadMat);
      fixture.position.set(poleX - side * 2.0, 8.42, 0);
      chunk.add(fixture);

      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffc46b,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      glow.scale.set(3.2, 3.2, 1);
      glow.position.set(poleX - side * 2.0, 8.25, 0);
      chunk.add(glow);
      this.lampSprites.push(glow);

      // Ground light pool (visible at night!)
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), lampPoolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(poleX - side * 2.2, 0.02, 0);
      pool.visible = false;
      chunk.add(pool);
      this.lampPools.push(pool);

      // Palm Trees & Brazilian street trees
      for (let t = 0; t < 2; t++) {
        const tz = -12 + t * 24;
        const tx = side * (this.roadWidth * 0.5 + 2.8);
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 6.2, 7), trunkMat);
        trunk.position.set(tx, 3.1, tz);
        trunk.rotation.z = side * -0.05;
        trunk.castShadow = true;
        chunk.add(trunk);

        // Palm fronds
        for (let f = 0; f < 6; f++) {
          const fa = (f / 6) * Math.PI * 2;
          const frond = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 2.5), leafMat);
          frond.position.set(tx + Math.sin(fa) * 1.0, 6.1, tz + Math.cos(fa) * 1.0);
          frond.rotation.y = fa;
          frond.rotation.x = 0.35;
          chunk.add(frond);
        }
      }

      // Buildings & Walls along the avenue
      const seed = (i * 7 + (side > 0 ? 3 : 1));
      const bCount = 2;
      for (let b = 0; b < bCount; b++) {
        const bw = 10 + ((seed + b * 5) % 8);
        const bh = 8 + ((seed * 3 + b * 7) % 22);
        const bd = 14 + ((seed + b * 3) % 6);
        const matItem = this.buildingMaterials[(seed + b) % this.buildingMaterials.length];
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), matItem.mat);
        bldg.position.set(
          side * (this.roadWidth * 0.5 + 5.2 + bw * 0.5),
          bh * 0.5,
          -11 + b * 22
        );
        bldg.castShadow = true;
        bldg.receiveShadow = true;
        chunk.add(bldg);
      }

      // Low perimeter street wall
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, this.chunkLength), wallMat);
      wall.position.set(side * (this.roadWidth * 0.5 + 4.5), 1.1, 0);
      chunk.add(wall);
    });

    // Reflective road cat's eyes (olho de gato) along center yellow lines
    const studMat = new THREE.MeshBasicMaterial({ color: 0xffcc22 });
    for (let s = -18; s <= 18; s += 9) {
      const stud = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.14), studMat);
      stud.position.set(0, 0.015, s);
      chunk.add(stud);
    }

    this.scene.add(chunk);
    this.chunks.push(chunk);
  }
};

window.PG2.World.prototype.createCarMesh = function (colorHex, isSuv) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness: 0.62,
    roughness: 0.26
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x111722,
    metalness: 0.85,
    roughness: 0.12
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.8 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0cc, emissiveIntensity: 2.5 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x990000, emissive: 0xff1a1a, emissiveIntensity: 2.2 });

  const h = isSuv ? 0.72 : 0.58;
  const len = isSuv ? 4.4 : 4.1;
  const wid = 1.82;

  const lower = new THREE.Mesh(new THREE.BoxGeometry(wid, h, len), bodyMat);
  lower.position.y = 0.32 + h * 0.5;
  lower.castShadow = true;
  lower.receiveShadow = true;
  car.add(lower);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.86, isSuv ? 0.62 : 0.48, len * 0.54), glassMat);
  cabin.position.set(0, 0.32 + h + (isSuv ? 0.28 : 0.22), 0.15);
  cabin.castShadow = true;
  car.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(wid * 0.84, 0.06, len * 0.46), bodyMat);
  roof.position.set(0, 0.32 + h + (isSuv ? 0.60 : 0.47), 0.18);
  car.add(roof);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.24, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  [[-0.86, -1.25], [0.86, -1.25], [-0.86, 1.25], [0.86, 1.25]].forEach(p => {
    const w = new THREE.Mesh(wheelGeo, darkMat);
    w.position.set(p[0], 0.33, p[1]);
    car.add(w);
  });

  // Headlights (front = -Z) & Taillights (back = +Z)
  [-0.64, 0.64].forEach(x => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.06), headMat);
    hl.position.set(x, 0.64, -len * 0.5 - 0.01);
    car.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.06), tailMat);
    tl.position.set(x, 0.68, len * 0.5 + 0.01);
    car.add(tl);
  });

  return car;
};

window.PG2.World.prototype.initTraffic = function () {
  const carColors = ['#d8dde6', '#1e2430', '#961e24', '#22447a', '#6d7580', '#c88c24', '#2c6844'];
  // 4 lanes: right side (+2.0, +5.6) moves forward (-Z), left side (-2.0, -5.6) is oncoming (+Z)
  const lanes = [
    { x: 5.5, dir: -1, speed: 15 },
    { x: 2.0, dir: -1, speed: 20 },
    { x: -2.0, dir: 1, speed: 19 },
    { x: -5.5, dir: 1, speed: 15 }
  ];

  for (let i = 0; i < 12; i++) {
    const lane = lanes[i % lanes.length];
    const color = carColors[i % carColors.length];
    const isSuv = i % 3 === 0;
    const mesh = this.createCarMesh(color, isSuv);
    if (lane.dir === 1) {
      mesh.rotation.y = Math.PI; // oncoming faces +Z
    }
    mesh.position.set(lane.x, 0, -55 - i * 44);
    this.scene.add(mesh);

    this.traffic.push({
      mesh: mesh,
      laneX: lane.x,
      dir: lane.dir,
      speed: lane.speed + (i % 3) * 2.5,
      length: isSuv ? 4.4 : 4.1,
      width: 1.85,
      nearMissAwarded: false
    });
  }
};

window.PG2.World.prototype.setMode = function (mode) {
  this.mode = mode;
  const showTraffic = mode === 'avenida';
  this.traffic.forEach(c => {
    c.mesh.visible = showTraffic;
  });
};

window.PG2.World.prototype.resetTraffic = function (playerZ) {
  const lanes = [
    { x: 5.5, dir: -1, speed: 14 },
    { x: 2.0, dir: -1, speed: 19 },
    { x: -2.0, dir: 1, speed: 18 },
    { x: -5.5, dir: 1, speed: 14 }
  ];
  this.traffic.forEach((c, i) => {
    const lane = lanes[i % lanes.length];
    c.laneX = lane.x;
    c.dir = lane.dir;
    c.speed = lane.speed + Math.random() * 4;
    c.mesh.rotation.y = lane.dir === 1 ? Math.PI : 0;
    c.mesh.position.set(lane.x, 0, playerZ - 70 - i * 46);
    c.nearMissAwarded = false;
  });
};

window.PG2.World.prototype.initParticles = function () {
  // Sparks pool (instanced-like small bright meshes for realistic streaks)
  this.sparks = [];
  const sparkGeo = new THREE.BoxGeometry(0.025, 0.025, 0.24);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffd659 });
  const sparkMatHot = new THREE.MeshBasicMaterial({ color: 0xff7b1a });
  for (let i = 0; i < 65; i++) {
    const m = new THREE.Mesh(sparkGeo, i % 2 === 0 ? sparkMat : sparkMatHot);
    m.visible = false;
    this.scene.add(m);
    this.sparks.push({ mesh: m, vel: new THREE.Vector3(), life: 0, maxLife: 0.35 });
  }
  this.sparkIdx = 0;

  // Smoke puffs pool
  this.smokes = [];
  for (let i = 0; i < 24; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: this.smokeTex,
      transparent: true,
      opacity: 0,
      depthWrite: false
    }));
    sp.visible = false;
    this.scene.add(sp);
    this.smokes.push({ sprite: sp, vel: new THREE.Vector3(), life: 0, maxLife: 0.6 });
  }
  this.smokeIdx = 0;
};

window.PG2.World.prototype.spawnSpark = function (worldPos, bikeSpeed) {
  const s = this.sparks[this.sparkIdx];
  this.sparkIdx = (this.sparkIdx + 1) % this.sparks.length;
  s.mesh.position.copy(worldPos);
  s.mesh.position.y = Math.max(0.03, s.mesh.position.y);
  s.vel.set(
    (Math.random() - 0.5) * 3.8,
    1.2 + Math.random() * 3.2,
    Math.max(4, bikeSpeed * 0.45) + Math.random() * 6
  );
  s.life = 0.22 + Math.random() * 0.24;
  s.maxLife = s.life;
  s.mesh.visible = true;
};

window.PG2.World.prototype.spawnSmoke = function (worldPos) {
  const s = this.smokes[this.smokeIdx];
  this.smokeIdx = (this.smokeIdx + 1) % this.smokes.length;
  s.sprite.position.copy(worldPos);
  s.sprite.scale.set(0.3, 0.3, 1);
  s.vel.set((Math.random() - 0.5) * 0.8, 0.9 + Math.random() * 0.7, 1.5);
  s.life = 0.48 + Math.random() * 0.25;
  s.maxLife = s.life;
  s.sprite.visible = true;
};

window.PG2.World.prototype.update = function (dt, playerPos, playerSpeed) {
  // Keep sky, mountains, and directional sun centered around player
  this.skyDome.position.set(playerPos.x, 0, playerPos.z);
  this.mountains.position.set(playerPos.x, 0, playerPos.z);

  if (this.sunOffset) {
    this.sunLight.position.set(
      playerPos.x + this.sunOffset.x,
      this.sunOffset.y,
      playerPos.z + this.sunOffset.z
    );
    this.sunLight.target.position.set(playerPos.x, 0, playerPos.z - 8);
    this.sunLight.target.updateMatrixWorld();
  }

  // Recycle infinite road chunks ahead of player (player moves toward -Z)
  const totalLen = this.chunkCount * this.chunkLength;
  for (let i = 0; i < this.chunks.length; i++) {
    const ch = this.chunks[i];
    if (ch.position.z > playerPos.z + this.chunkLength * 1.5) {
      ch.position.z -= totalLen;
    } else if (ch.position.z < playerPos.z - totalLen + this.chunkLength * 1.5) {
      ch.position.z += totalLen;
    }
  }

  // Update traffic
  if (this.mode === 'avenida') {
    for (let i = 0; i < this.traffic.length; i++) {
      const c = this.traffic[i];
      c.mesh.position.z += c.dir * c.speed * dt;
      // Recycle behind or too far ahead
      if (c.mesh.position.z > playerPos.z + 55) {
        c.mesh.position.z = playerPos.z - 420 - Math.random() * 140;
        c.nearMissAwarded = false;
      } else if (c.mesh.position.z < playerPos.z - 580) {
        c.mesh.position.z = playerPos.z - 120 - Math.random() * 80;
        c.nearMissAwarded = false;
      }
    }
  }

  // Update sparks
  for (let i = 0; i < this.sparks.length; i++) {
    const s = this.sparks[i];
    if (s.life <= 0) continue;
    s.life -= dt;
    if (s.life <= 0) {
      s.mesh.visible = false;
      continue;
    }
    s.vel.y -= 14.5 * dt;
    s.mesh.position.addScaledVector(s.vel, dt);
    if (s.mesh.position.y < 0.02) {
      s.mesh.position.y = 0.02;
      s.vel.y *= -0.45;
    }
    s.mesh.rotation.x = Math.atan2(s.vel.y, s.vel.z);
    s.mesh.scale.setScalar(s.life / s.maxLife);
  }

  // Update smoke
  for (let i = 0; i < this.smokes.length; i++) {
    const s = this.smokes[i];
    if (s.life <= 0) continue;
    s.life -= dt;
    if (s.life <= 0) {
      s.sprite.visible = false;
      continue;
    }
    s.sprite.position.addScaledVector(s.vel, dt);
    const t = 1 - s.life / s.maxLife;
    const sc = 0.3 + t * 1.45;
    s.sprite.scale.set(sc, sc, 1);
    s.sprite.material.opacity = (1 - t) * 0.42;
  }
};
