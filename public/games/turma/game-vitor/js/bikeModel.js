window.PG2 = window.PG2 || {};

window.PG2.BikeBuilder = (function () {
  // Helper: capsule made of cylinder + 2 spheres (Three.js r128 compatible)
  function createLimb(radiusTop, radiusBot, length, material) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBot, length, 12), material);
    cyl.castShadow = true;
    g.add(cyl);
    const s1 = new THREE.Mesh(new THREE.SphereGeometry(radiusTop, 10, 8), material);
    s1.position.y = length * 0.5;
    g.add(s1);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(radiusBot, 10, 8), material);
    s2.position.y = -length * 0.5;
    g.add(s2);
    return g;
  }

  function createWheel(radius, width, isSpoked, tireTex, mats) {
    const wheel = new THREE.Group();

    // Tire (torus aligned in YZ plane so axle is along X)
    const tubeR = width * 0.52;
    const majorR = radius - tubeR * 0.85;
    const tireGeo = new THREE.TorusGeometry(majorR, tubeR, 14, 32);
    tireGeo.rotateY(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({
      color: 0x1b1c1f,
      roughness: 0.86,
      metalness: 0.05,
      bumpMap: tireTex,
      bumpScale: 0.012
    });
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    tire.receiveShadow = true;
    wheel.add(tire);

    // Metallic outer rim lip
    const rimGeo = new THREE.TorusGeometry(majorR - tubeR * 0.72, 0.022, 10, 28);
    rimGeo.rotateY(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, mats.rim);
    wheel.add(rim);

    // Wheel rim stripe accent
    const stripeGeo = new THREE.TorusGeometry(majorR - tubeR * 0.65, 0.008, 8, 28);
    stripeGeo.rotateY(Math.PI / 2);
    const stripe = new THREE.Mesh(stripeGeo, mats.paint);
    wheel.add(stripe);

    // Hub
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, width * 0.9, 14), mats.metalDark);
    hub.rotation.z = Math.PI / 2;
    wheel.add(hub);

    // Spokes
    const spokeCount = isSpoked ? 12 : 6;
    const spokeLen = (majorR - tubeR * 0.72) * 2;
    const spokeR = isSpoked ? 0.0055 : 0.015;
    for (let i = 0; i < spokeCount; i++) {
      const a = (i / spokeCount) * Math.PI;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(spokeR, spokeR, spokeLen, 6), isSpoked ? mats.chrome : mats.rim);
      spoke.rotation.x = a;
      wheel.add(spoke);
    }

    // Brake disc (left side)
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, 0.008, 24), mats.steel);
    disc.rotation.z = Math.PI / 2;
    disc.position.x = -width * 0.48;
    wheel.add(disc);

    return wheel;
  }

  function build(bikeSpec, options) {
    const paintHex = options.paintHex || bikeSpec.defaultColor;
    const paintPreset = window.PG2.PAINTS.find(p => p.hex === paintHex) || window.PG2.PAINTS[0];
    const exhaustId = options.exhaustId || 'fortuna';
    const showMirrors = !!options.mirrors;
    const plateUp = options.plateUp !== false;

    const tireTex = window.PG2.Textures.createTireTexture();
    const plateTex = window.PG2.Textures.createMercosulPlateTexture('GRA2E44');
    const dashScreen = window.PG2.Textures.createDashScreen();
    const glowTex = window.PG2.Textures.createSoftGlowTexture('rgba(255,250,230,0.95)', 'rgba(255,220,160,0.25)');

    // Shared PBR materials
    const mats = {
      paint: new THREE.MeshStandardMaterial({
        color: new THREE.Color(paintHex),
        metalness: paintPreset.metalness,
        roughness: paintPreset.roughness
      }),
      frame: new THREE.MeshStandardMaterial({ color: 0x1e2128, metalness: 0.65, roughness: 0.38 }),
      metalDark: new THREE.MeshStandardMaterial({ color: 0x2b303a, metalness: 0.78, roughness: 0.32 }),
      aluminum: new THREE.MeshStandardMaterial({ color: 0xb9c2cc, metalness: 0.85, roughness: 0.25 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xe6ecf2, metalness: 0.96, roughness: 0.1 }),
      goldFork: new THREE.MeshStandardMaterial({ color: 0xd4a438, metalness: 0.88, roughness: 0.22 }),
      steel: new THREE.MeshStandardMaterial({ color: 0x9aa4b0, metalness: 0.9, roughness: 0.28 }),
      rim: new THREE.MeshStandardMaterial({ color: 0x1a1d22, metalness: 0.6, roughness: 0.3 }),
      seat: new THREE.MeshStandardMaterial({ color: 0x16171a, metalness: 0.05, roughness: 0.92 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x141517, metalness: 0.05, roughness: 0.9 }),
      plasticDark: new THREE.MeshStandardMaterial({ color: 0x1c1e24, metalness: 0.15, roughness: 0.55 }),
      caliper: new THREE.MeshStandardMaterial({ color: 0xd92424, metalness: 0.65, roughness: 0.3 }),
      spring: new THREE.MeshStandardMaterial({ color: 0xe52b2b, metalness: 0.5, roughness: 0.35 }),
      headlight: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfff3d6,
        emissiveIntensity: 2.2,
        roughness: 0.1
      }),
      taillight: new THREE.MeshStandardMaterial({
        color: 0x990000,
        emissive: 0xff1414,
        emissiveIntensity: 0.9,
        roughness: 0.2
      }),
      turnSignal: new THREE.MeshStandardMaterial({
        color: 0xffaa00,
        emissive: 0xff8800,
        emissiveIntensity: 0.35,
        roughness: 0.2
      })
    };

    // Hierarchy: root -> rearPivot (pitch >= 0) -> frontPivot (pitch < 0) -> chassis
    const root = new THREE.Group();
    const leanGroup = new THREE.Group();
    root.add(leanGroup);

    const rearPivot = new THREE.Group();
    leanGroup.add(rearPivot);

    const wb = bikeSpec.wheelbase;
    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0, -wb);
    rearPivot.add(frontPivot);

    const chassis = new THREE.Group();
    chassis.position.set(0, 0, wb);
    frontPivot.add(chassis);

    // Local coordinates in `chassis`:
    // Rear axle: (0, bikeSpec.rearWheelR, 0)
    // Front axle: (0, bikeSpec.frontWheelR, -wb)
    const rR = bikeSpec.rearWheelR;
    const fR = bikeSpec.frontWheelR;
    const isTrail = bikeSpec.style === 'trail' || bikeSpec.style === 'bigtrail';

    // --- REAR WHEEL & SWINGARM ---
    const rearWheel = createWheel(rR, bikeSpec.rearTireW, isTrail, tireTex, mats);
    rearWheel.position.set(0, rR, 0);
    chassis.add(rearWheel);

    // Rear sprocket & chain (local to rearWheel, centered at axle y=0)
    const sprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 18), mats.steel);
    sprocket.rotation.z = Math.PI / 2;
    sprocket.position.set(-bikeSpec.rearTireW * 0.56, 0, 0);
    rearWheel.add(sprocket);

    const swingarm = new THREE.Group();
    [-1, 1].forEach(side => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.055, 0.54), mats.aluminum);
      arm.position.set(side * (bikeSpec.rearTireW * 0.62 + 0.03), rR + 0.04, -0.24);
      arm.rotation.x = 0.14;
      arm.castShadow = true;
      swingarm.add(arm);
    });
    chassis.add(swingarm);

    // Rear monoshock
    const shock = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.30, 10), mats.spring);
    shock.position.set(0, rR + 0.25, -0.34);
    shock.rotation.x = -0.45;
    chassis.add(shock);

    // --- ENGINE BLOCK & FRAME ---
    const engineGroup = new THREE.Group();
    const engY = rR + 0.16;
    const engZ = -wb * 0.45;

    const crankcase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.32), mats.metalDark);
    crankcase.position.set(0, engY, engZ);
    crankcase.castShadow = true;
    engineGroup.add(crankcase);

    // Cylinder bank
    const cylW = bikeSpec.cylinders === 4 ? 0.34 : bikeSpec.cylinders === 2 ? 0.26 : 0.17;
    const cylBlock = new THREE.Mesh(new THREE.BoxGeometry(cylW, 0.26, 0.20), mats.aluminum);
    cylBlock.position.set(0, engY + 0.18, engZ - 0.06);
    cylBlock.rotation.x = 0.26;
    cylBlock.castShadow = true;
    engineGroup.add(cylBlock);

    // R1250 GS iconic boxer side cylinders!
    if (bikeSpec.id === 'gs1250') {
      [-1, 1].forEach(side => {
        const boxer = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.22, 12), mats.aluminum);
        boxer.rotation.z = Math.PI / 2;
        boxer.position.set(side * 0.22, engY + 0.03, engZ - 0.06);
        boxer.castShadow = true;
        engineGroup.add(boxer);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.15), mats.metalDark);
        cap.position.set(side * 0.33, engY + 0.03, engZ - 0.06);
        engineGroup.add(cap);
      });
    }

    // Clutch cover (right) & stator cover (left)
    const clutchCov = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 16), mats.metalDark);
    clutchCov.rotation.z = Math.PI / 2;
    clutchCov.position.set(0.14, engY - 0.01, engZ + 0.03);
    engineGroup.add(clutchCov);

    // Radiator (naked & big bikes)
    if (bikeSpec.cylinders >= 2 || bikeSpec.style === 'trail') {
      const rad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.05), mats.metalDark);
      rad.position.set(0, engY + 0.22, engZ - 0.28);
      rad.rotation.x = 0.2;
      engineGroup.add(rad);
    }

    // Main perimeter frame spars
    [-1, 1].forEach(side => {
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.065, 0.68), mats.frame);
      spar.position.set(side * 0.135, bikeSpec.seatHeight - 0.08, -wb * 0.56);
      spar.rotation.x = -0.35;
      spar.castShadow = true;
      engineGroup.add(spar);

      // Footpegs
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.10, 8), mats.aluminum);
      peg.rotation.z = Math.PI / 2;
      peg.position.set(side * 0.20, rR + 0.05, -0.45);
      engineGroup.add(peg);
    });
    chassis.add(engineGroup);

    // --- EXHAUST SYSTEM ---
    const exhaustGroup = new THREE.Group();
    const headerCount = bikeSpec.cylinders === 4 ? 4 : 1;
    for (let i = 0; i < headerCount; i++) {
      const hx = headerCount === 4 ? (-0.11 + i * 0.073) : 0.06;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(hx, engY + 0.22, engZ - 0.14),
        new THREE.Vector3(hx + 0.04, engY - 0.10, engZ - 0.18),
        new THREE.Vector3(0.14, rR - 0.06, -0.36),
        new THREE.Vector3(0.19, rR + 0.05, -0.10)
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 16, headerCount === 4 ? 0.018 : 0.022, 8, false);
      const tube = new THREE.Mesh(tubeGeo, mats.chrome);
      tube.castShadow = true;
      exhaustGroup.add(tube);
    }

    let exhaustTipPos = new THREE.Vector3(0.22, rR + 0.18, 0.18);
    if (exhaustId === 'stock') {
      const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.52, 12), mats.plasticDark);
      muffler.rotation.x = Math.PI / 2 - 0.28;
      muffler.position.set(0.21, rR + 0.12, 0.08);
      muffler.castShadow = true;
      exhaustGroup.add(muffler);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.032, 0.06, 12), mats.chrome);
      cap.rotation.x = Math.PI / 2 - 0.28;
      cap.position.set(0.21, rR + 0.20, 0.34);
      exhaustGroup.add(cap);
      exhaustTipPos.set(0.21, rR + 0.21, 0.38);
    } else if (exhaustId === 'fortuna') {
      // Sporty Estralador canister (short chrome/titanium)
      const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.38, 14), mats.chrome);
      muffler.rotation.x = Math.PI / 2 - 0.36;
      muffler.position.set(0.21, rR + 0.14, 0.05);
      muffler.castShadow = true;
      exhaustGroup.add(muffler);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.07, 12), mats.goldFork);
      tip.rotation.x = Math.PI / 2 - 0.36;
      tip.position.set(0.21, rR + 0.22, 0.24);
      exhaustGroup.add(tip);
      exhaustTipPos.set(0.21, rR + 0.23, 0.28);
    } else {
      // Só o Cano (Diretão) - raw short pipe with heat-blued tip
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.025, 0.28, 12), mats.chrome);
      pipe.rotation.x = Math.PI / 2 - 0.32;
      pipe.position.set(0.20, rR + 0.10, 0.02);
      pipe.castShadow = true;
      exhaustGroup.add(pipe);
      const blueTipMat = new THREE.MeshStandardMaterial({ color: 0x3b60d4, metalness: 0.95, roughness: 0.18 });
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.029, 0.07, 12), blueTipMat);
      tip.rotation.x = Math.PI / 2 - 0.32;
      tip.position.set(0.20, rR + 0.15, 0.16);
      exhaustGroup.add(tip);
      exhaustTipPos.set(0.20, rR + 0.16, 0.21);
    }

    // Backfire Exhaust Flame Cone
    const flameGroup = new THREE.Group();
    flameGroup.position.copy(exhaustTipPos);
    flameGroup.rotation.x = Math.PI / 2 - 0.32;
    const flameOuterMat = new THREE.MeshBasicMaterial({
      color: 0xff6a00,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const flameInnerMat = new THREE.MeshBasicMaterial({
      color: 0x66ccff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.34, 10), flameOuterMat);
    flameOuter.position.y = 0.17;
    const flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.20, 8), flameInnerMat);
    flameInner.position.y = 0.10;
    flameGroup.add(flameOuter);
    flameGroup.add(flameInner);
    flameGroup.visible = false;
    exhaustGroup.add(flameGroup);

    chassis.add(exhaustGroup);

    // --- BODYWORK: TANK, SHROUDS, SEAT, TAIL ---
    const seatY = bikeSpec.seatHeight;

    // Sculpted Fuel Tank
    const tankW = bikeSpec.style === 'bigtrail' ? 0.38 : bikeSpec.style === 'naked' ? 0.34 : 0.27;
    const tankMain = new THREE.Mesh(new THREE.BoxGeometry(tankW, 0.22, 0.44), mats.paint);
    tankMain.position.set(0, seatY + 0.12, -wb * 0.56);
    tankMain.rotation.x = 0.18;
    tankMain.castShadow = true;
    chassis.add(tankMain);

    const tankTop = new THREE.Mesh(new THREE.SphereGeometry(tankW * 0.54, 16, 12), mats.paint);
    tankTop.scale.set(0.95, 0.52, 1.35);
    tankTop.position.set(0, seatY + 0.19, -wb * 0.57);
    tankTop.castShadow = true;
    chassis.add(tankTop);

    // Tank gas cap
    const gasCap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.016, 12), mats.aluminum);
    gasCap.position.set(0, seatY + 0.28, -wb * 0.58);
    chassis.add(gasCap);

    // Aggressive Side Shrouds (Abas do Tanque)
    [-1, 1].forEach(side => {
      const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.32), mats.paint);
      shroud.position.set(side * (tankW * 0.52), seatY + 0.06, -wb * 0.66);
      shroud.rotation.y = side * -0.18;
      shroud.rotation.x = 0.25;
      shroud.castShadow = true;
      chassis.add(shroud);
    });

    // Rider Seat & Pillion Seat
    const seatMain = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.42), mats.seat);
    seatMain.position.set(0, seatY - 0.01, -0.34);
    seatMain.rotation.x = -0.08;
    seatMain.castShadow = true;
    chassis.add(seatMain);

    const seatRear = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.34), mats.seat);
    seatRear.position.set(0, seatY + 0.06, -0.02);
    seatRear.rotation.x = -0.16;
    seatRear.castShadow = true;
    chassis.add(seatRear);

    // Tail Fairing (Rabeta)
    const tailBody = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.11, 0.46), mats.paint);
    tailBody.position.set(0, seatY + 0.02, 0.02);
    tailBody.rotation.x = -0.22;
    tailBody.castShadow = true;
    chassis.add(tailBody);

    // Grab handles (Alça do garupa)
    [-1, 1].forEach(side => {
      const grab = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.26), mats.metalDark);
      grab.position.set(side * 0.12, seatY + 0.07, 0.06);
      grab.rotation.x = -0.2;
      chassis.add(grab);
    });

    // LED Taillight
    const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.048, 0.03), mats.taillight);
    taillight.position.set(0, seatY + 0.055, 0.24);
    taillight.rotation.x = -0.2;
    chassis.add(taillight);

    // Rear Fender + Brazilian Mercosul Plate
    const fenderGroup = new THREE.Group();
    fenderGroup.position.set(0, seatY - 0.01, 0.22);
    fenderGroup.rotation.x = plateUp ? 0.52 : -0.15; // "Placa Levantada" street style!

    const fenderArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.02), mats.plasticDark);
    fenderArm.position.set(0, -0.10, 0.06);
    fenderArm.rotation.x = -0.45;
    fenderGroup.add(fenderArm);

    const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35, metalness: 0.4 });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.008), plateMat);
    plate.position.set(0, -0.16, 0.11);
    plate.rotation.x = -0.45;
    fenderGroup.add(plate);

    // Turn signals
    [-1, 1].forEach(side => {
      const blinker = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.022, 0.025), mats.turnSignal);
      blinker.position.set(side * 0.11, -0.06, 0.04);
      fenderGroup.add(blinker);
    });
    chassis.add(fenderGroup);

    // Invisible Scrape Point Locator (tail tip) for spawning 3D sparks at exact contact
    const scrapePoint = new THREE.Object3D();
    scrapePoint.position.set(0, seatY - 0.12, 0.30);
    chassis.add(scrapePoint);

    // --- FRONT STEERING & SUSPENSION ASSEMBLY ---
    // Exact kinematics so front wheel center sits precisely at (0, fR, -wb) on every bike
    const headY = seatY + 0.26;
    const headZ = -wb + 0.32;
    const dyFork = fR - headY;
    const dzFork = -wb - headZ;
    const rake = Math.atan2(-dzFork, -dyFork);
    const exactForkLen = Math.hypot(dzFork, dyFork);

    const steerGroup = new THREE.Group();
    steerGroup.position.set(0, headY, headZ);
    steerGroup.rotation.x = rake;
    chassis.add(steerGroup);

    // Upper & Lower Triple Clamps
    const upperClamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.09), mats.metalDark);
    steerGroup.add(upperClamp);
    const lowerClamp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.09), mats.metalDark);
    lowerClamp.position.y = -0.18;
    steerGroup.add(lowerClamp);

    // Fork Upper Stanchions
    const forkMat = bikeSpec.style === 'naked' || bikeSpec.style === 'bigtrail' ? mats.goldFork : mats.metalDark;
    const upperLen = exactForkLen * 0.58;
    [-1, 1].forEach(side => {
      const upperTube = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, upperLen, 10), forkMat);
      upperTube.position.set(side * 0.10, -upperLen * 0.5, 0);
      upperTube.castShadow = true;
      steerGroup.add(upperTube);
    });

    // Lower Fork Sliders + Front Wheel (slides along Y in steerGroup for realistic suspension!)
    const forkSliderGroup = new THREE.Group();
    const forkRestY = -exactForkLen;
    forkSliderGroup.position.set(0, forkRestY, 0);
    steerGroup.add(forkSliderGroup);

    const lowerLen = exactForkLen * 0.56;
    [-1, 1].forEach(side => {
      const lowerTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, lowerLen, 10), mats.chrome);
      lowerTube.position.set(side * 0.10, lowerLen * 0.5, 0);
      forkSliderGroup.add(lowerTube);
    });

    // Brake Caliper
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.06), mats.caliper);
    caliper.position.set(-bikeSpec.frontTireW * 0.56, 0.04, 0.09);
    forkSliderGroup.add(caliper);

    // Front Wheel
    const frontWheel = createWheel(fR, bikeSpec.frontTireW, isTrail, tireTex, mats);
    forkSliderGroup.add(frontWheel);

    // Front Fender
    if (isTrail) {
      // High trail/bigtrail beak fender mounted under lower clamp
      const beak = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.42), mats.paint);
      beak.position.set(0, -0.24, -0.20);
      beak.rotation.x = -rake;
      beak.castShadow = true;
      steerGroup.add(beak);
    } else {
      // Low street/sport fender hugging the wheel
      const fFender = new THREE.Mesh(new THREE.CylinderGeometry(fR + 0.035, fR + 0.035, 0.14, 14, 1, true, -0.9, 1.8), mats.paint);
      fFender.rotation.z = Math.PI / 2;
      fFender.rotation.x = -rake;
      forkSliderGroup.add(fFender);
    }

    // Headlight Cowl & LED Projector
    const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.18), mats.paint);
    cowl.position.set(0, -0.07, -0.14);
    cowl.rotation.x = -rake;
    cowl.castShadow = true;
    steerGroup.add(cowl);

    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.03), mats.headlight);
    lens.position.set(0, -0.08, -0.23);
    lens.rotation.x = -rake;
    steerGroup.add(lens);

    // Windshield for BigTrail / Trail
    if (bikeSpec.style === 'bigtrail') {
      const shieldMat = new THREE.MeshStandardMaterial({
        color: 0xd8ecff,
        transparent: true,
        opacity: 0.35,
        roughness: 0.1,
        metalness: 0.2
      });
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.34, 0.015), shieldMat);
      shield.position.set(0, 0.18, -0.17);
      shield.rotation.x = -rake + 0.2;
      steerGroup.add(shield);
    }

    // Headlight Glow Sprite + Real SpotLight
    const headSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfff5d8,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    headSprite.scale.set(0.85, 0.85, 1);
    headSprite.position.set(0, -0.08, -0.27);
    steerGroup.add(headSprite);

    const headSpot = new THREE.SpotLight(0xfff5e0, 0.0, 55, Math.PI / 5, 0.55, 1.2);
    headSpot.position.set(0, -0.08, -0.25);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -1.8, -14);
    steerGroup.add(spotTarget);
    headSpot.target = spotTarget;
    steerGroup.add(headSpot);

    // Handlebars & Grips (counter-rotated from rake so bar is level)
    const barGroup = new THREE.Group();
    barGroup.position.set(0, 0.08, 0.02);
    barGroup.rotation.x = -rake;
    steerGroup.add(barGroup);

    const barWidth = isTrail ? 0.78 : 0.70;
    const barTube = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, barWidth, 10), mats.metalDark);
    barTube.rotation.z = Math.PI / 2;
    barGroup.add(barTube);

    [-1, 1].forEach(side => {
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.13, 10), mats.rubber);
      grip.rotation.z = Math.PI / 2;
      grip.position.set(side * (barWidth * 0.5 - 0.05), 0, 0.01);
      barGroup.add(grip);

      // Brake / Clutch levers
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.014), mats.aluminum);
      lever.position.set(side * (barWidth * 0.5 - 0.09), -0.006, -0.038);
      lever.rotation.y = side * 0.15;
      barGroup.add(lever);

      // Optional Mirrors
      if (showMirrors) {
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6), mats.metalDark);
        stem.position.set(side * (barWidth * 0.34), 0.08, -0.01);
        stem.rotation.z = side * -0.28;
        barGroup.add(stem);
        const mirrorBack = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.065, 0.016), mats.plasticDark);
        mirrorBack.position.set(side * (barWidth * 0.42), 0.15, -0.01);
        barGroup.add(mirrorBack);
      }
    });

    // Live 3D Digital Dashboard Cluster (visible in First-Person Helmet Cam!)
    const dashHousing = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.095, 0.032), mats.plasticDark);
    dashHousing.position.set(0, 0.055, -0.09);
    dashHousing.rotation.x = -0.65;
    barGroup.add(dashHousing);

    const dashMat = new THREE.MeshBasicMaterial({ map: dashScreen.texture });
    const dashFace = new THREE.Mesh(new THREE.PlaneGeometry(0.152, 0.076), dashMat);
    dashFace.position.set(0, 0.055, -0.072);
    dashFace.rotation.x = -0.65;
    barGroup.add(dashFace);

    // Grip anchor points for Rider Hands & First Person Camera mount
    const leftGripAnchor = new THREE.Object3D();
    leftGripAnchor.position.set(-(barWidth * 0.5 - 0.05), 0.01, 0.01);
    barGroup.add(leftGripAnchor);

    const rightGripAnchor = new THREE.Object3D();
    rightGripAnchor.position.set(barWidth * 0.5 - 0.05, 0.01, 0.01);
    barGroup.add(rightGripAnchor);

    // --- ARTICULATED 3D RIDER (PILOTO) ---
    const rider = new THREE.Group();
    rider.position.set(0, seatY + 0.05, -0.32);
    chassis.add(rider);

    const riderMats = {
      jacket: new THREE.MeshStandardMaterial({ color: 0x1b202a, roughness: 0.72, metalness: 0.08 }),
      jacketAccent: new THREE.MeshStandardMaterial({ color: new THREE.Color(paintHex), roughness: 0.55, metalness: 0.15 }),
      jeans: new THREE.MeshStandardMaterial({ color: 0x22334d, roughness: 0.88, metalness: 0.02 }),
      shoe: new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.65, metalness: 0.05 }),
      glove: new THREE.MeshStandardMaterial({ color: 0x131519, roughness: 0.8 }),
      backpack: new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.85 }),
      helmet: new THREE.MeshStandardMaterial({ color: 0x14161c, metalness: 0.72, roughness: 0.15 }),
      visor: new THREE.MeshStandardMaterial({ color: 0x101828, metalness: 0.96, roughness: 0.06 })
    };

    // Pelvis / Hips
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.22), riderMats.jeans);
    pelvis.castShadow = true;
    rider.add(pelvis);

    // Legs (Thighs + Shins + Sneakers)
    const legs = {};
    [-1, 1].forEach(side => {
      const key = side < 0 ? 'left' : 'right';
      const hipPivot = new THREE.Group();
      hipPivot.position.set(side * 0.12, -0.02, -0.02);
      rider.add(hipPivot);

      const thigh = createLimb(0.068, 0.056, 0.36, riderMats.jeans);
      thigh.position.set(side * 0.04, -0.10, -0.14);
      thigh.rotation.x = 1.05;
      thigh.rotation.z = side * -0.16;
      hipPivot.add(thigh);

      const shin = createLimb(0.052, 0.042, 0.36, riderMats.jeans);
      shin.position.set(side * 0.08, -0.34, -0.16);
      shin.rotation.x = -0.38;
      hipPivot.add(shin);

      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.065, 0.20), riderMats.shoe);
      shoe.position.set(side * 0.09, -0.50, -0.13);
      shoe.castShadow = true;
      hipPivot.add(shoe);

      legs[key] = hipPivot;
    });

    // Upper Torso Pivot (leans forward on speed, leans back on wheelie, rises on stand!)
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.05, 0.0);
    rider.add(torsoPivot);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.21), riderMats.jacket);
    chest.position.set(0, 0.24, 0);
    chest.castShadow = true;
    torsoPivot.add(chest);

    // Jacket shoulder stripe
    const stripeChest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.07, 0.218), riderMats.jacketAccent);
    stripeChest.position.set(0, 0.34, 0);
    torsoPivot.add(stripeChest);

    // Classic street backpack (Mochila preta)
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.12), riderMats.backpack);
    backpack.position.set(0, 0.25, 0.14);
    backpack.castShadow = true;
    torsoPivot.add(backpack);

    // Head & Full-Face Helmet
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.52, -0.02);
    torsoPivot.add(headPivot);

    const helmetShell = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 16), riderMats.helmet);
    helmetShell.scale.set(0.92, 1.0, 1.15);
    helmetShell.position.set(0, 0.10, 0);
    helmetShell.castShadow = true;
    headPivot.add(helmetShell);

    // Helmet chin guard & spoiler
    const chin = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.10, 0.14), riderMats.helmet);
    chin.position.set(0, 0.04, -0.11);
    headPivot.add(chin);

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.11), riderMats.jacketAccent);
    spoiler.position.set(0, 0.16, 0.14);
    spoiler.rotation.x = 0.25;
    headPivot.add(spoiler);

    // Iridescent Dark Visor
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.138, 0.09, 16, 1, true, -Math.PI * 0.38, Math.PI * 0.76), riderMats.visor);
    visor.rotation.y = Math.PI;
    visor.position.set(0, 0.105, -0.035);
    headPivot.add(visor);

    // Arms (Left Arm can do "Sem Mão" stunt!)
    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(-0.20, 0.42, -0.01);
    torsoPivot.add(leftArmPivot);
    const lUpper = createLimb(0.052, 0.044, 0.28, riderMats.jacket);
    lUpper.position.set(-0.04, -0.06, -0.12);
    lUpper.rotation.x = 1.2;
    leftArmPivot.add(lUpper);
    const lFore = createLimb(0.042, 0.035, 0.26, riderMats.jacket);
    lFore.position.set(-0.07, -0.12, -0.34);
    lFore.rotation.x = 1.45;
    leftArmPivot.add(lFore);
    const lGlove = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), riderMats.glove);
    lGlove.position.set(-0.08, -0.14, -0.47);
    leftArmPivot.add(lGlove);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.20, 0.42, -0.01);
    torsoPivot.add(rightArmPivot);
    const rUpper = createLimb(0.052, 0.044, 0.28, riderMats.jacket);
    rUpper.position.set(0.04, -0.06, -0.12);
    rUpper.rotation.x = 1.2;
    rightArmPivot.add(rUpper);
    const rFore = createLimb(0.042, 0.035, 0.26, riderMats.jacket);
    rFore.position.set(0.07, -0.12, -0.34);
    rFore.rotation.x = 1.45;
    rightArmPivot.add(rFore);
    const rGlove = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), riderMats.glove);
    rGlove.position.set(0.08, -0.14, -0.47);
    rightArmPivot.add(rGlove);

    // First-person helmet camera anchor (eye level inside visor)
    const fpvAnchor = new THREE.Object3D();
    fpvAnchor.position.set(0, 0.11, -0.12);
    headPivot.add(fpvAnchor);

    // Update helper called every frame
    function updateVisuals(state, dt, time) {
      // Wheelie pitch (>= 0 around rear wheel, < 0 around front wheel)
      const pitchRad = state.pitch * (Math.PI / 180);
      if (pitchRad >= 0) {
        rearPivot.rotation.x = pitchRad;
        frontPivot.rotation.x = 0;
      } else {
        rearPivot.rotation.x = 0;
        frontPivot.rotation.x = pitchRad;
      }

      // Lateral lean & steering
      leanGroup.rotation.z = -state.lean;
      steerGroup.rotation.y = state.steerAngle;

      // Wheel spin
      rearWheel.rotation.x -= state.rearWheelSpin * dt;
      frontWheel.rotation.x -= state.frontWheelSpin * dt;

      // Front suspension compression
      forkSliderGroup.position.y = forkRestY + state.forkCompression;

      // Brake light intensity
      const braking = state.rearBrake > 0.1 || state.frontBrake > 0.1;
      mats.taillight.emissiveIntensity = braking ? 3.8 : 0.9;

      // Backfire flame flicker
      if (state.backfireTimer > 0) {
        flameGroup.visible = true;
        const s = 0.75 + Math.random() * 0.65;
        flameGroup.scale.set(s, s * (1 + Math.random() * 0.4), s);
      } else {
        flameGroup.visible = false;
      }

      // Rider posture animation
      const wheelieFactor = Math.max(0, Math.min(1, state.pitch / 65));
      const standBlend = state.standBlend || 0;
      const noHandBlend = state.noHandBlend || 0;

      // Stand on seat shifts rider upward & slightly forward
      rider.position.y = seatY + 0.05 + standBlend * 0.34;
      rider.position.z = -0.32 + standBlend * 0.06;

      // Torso counter-balances the wheelie angle so rider stays naturally upright
      torsoPivot.rotation.x = -0.26 - wheelieFactor * 0.45 + standBlend * 0.18;
      // Head looks straight ahead at the road
      headPivot.rotation.x = 0.24 - wheelieFactor * 0.28;
      headPivot.rotation.y = state.steerAngle * 0.5;

      // Left arm "Sem Mão" stunt wave!
      if (noHandBlend > 0.01) {
        leftArmPivot.rotation.x = noHandBlend * (-0.95 + Math.sin(time * 9) * 0.18);
        leftArmPivot.rotation.z = noHandBlend * (0.85 + Math.cos(time * 7) * 0.15);
      } else {
        leftArmPivot.rotation.x = 0;
        leftArmPivot.rotation.z = 0;
      }

      // Update live handlebar LCD dash
      dashScreen.update(state.speedKmh, state.rpm, bikeSpec.maxRpm, state.gear, Math.max(0, state.pitch));
    }

    function setHeadlightNightMode(isNight) {
      headSpot.intensity = isNight ? 3.4 : 0.0;
      headSprite.material.opacity = isNight ? 0.92 : 0.45;
      mats.headlight.emissiveIntensity = isNight ? 3.5 : 1.8;
    }

    function setFirstPersonVisibility(isFpv) {
      headPivot.visible = !isFpv;
      chest.visible = !isFpv;
      stripeChest.visible = !isFpv;
      backpack.visible = !isFpv;
    }

    return {
      root,
      chassis,
      rearPivot,
      frontPivot,
      steerGroup,
      scrapePoint,
      exhaustTipPos,
      fpvAnchor,
      headPivot,
      updateVisuals,
      setHeadlightNightMode,
      setFirstPersonVisibility
    };
  }

  return { build };
})();
