/**
 * Detailed 3D Low-Poly Horse Rig & Kinematic Animation System
 * Features authentic horse anatomy, multi-joint legs, fluid gaits, 5 coat styles,
 * a deluxe equestrian saddle, and an animated 3D rider (boneco/cavaleiro).
 */

const HORSE_COATS = {
  alazao: {
    name: "Alazão (Castanho)",
    body: 0x8a4522,
    belly: 0x9b542c,
    muzzle: 0x6e3314,
    mane: 0x241108,
    tail: 0x241108,
    hooves: 0x222222,
    saddle: 0x4a2c16,
    blanket: 0xb71c1c, // Crimson Red
    riderJacket: 0x1a365d, // Navy Blue
    riderPants: 0xede6d6,
    eyes: 0x111111
  },
  tordilho: {
    name: "Tordilho (Branco)",
    body: 0xe6e8eb,
    belly: 0xf0f2f5,
    muzzle: 0xb0b6bf,
    mane: 0xfdfdfd,
    tail: 0xe0e3e8,
    hooves: 0x4a4a4a,
    saddle: 0x3d2314,
    blanket: 0x1565c0, // Royal Blue
    riderJacket: 0x822727, // Burgundy / Red
    riderPants: 0xf5f5f5,
    eyes: 0x1a2530
  },
  negro: {
    name: "Negro Selvagem (Preto)",
    body: 0x1e1e24,
    belly: 0x2b2b33,
    muzzle: 0x151518,
    mane: 0x0d0d10,
    tail: 0x0d0d10,
    hooves: 0x111111,
    saddle: 0x2e1c12,
    blanket: 0xf57c00, // Vibrant Amber
    riderJacket: 0x1e1e24, // Sleek Onyx
    riderPants: 0xe0d7c5,
    eyes: 0x050505
  },
  palomino: {
    name: "Palomino (Dourado)",
    body: 0xe0ad53,
    belly: 0xefbe6a,
    muzzle: 0xbf8b36,
    mane: 0xfffae6,
    tail: 0xfffae6,
    hooves: 0x382d1c,
    saddle: 0x4e342e,
    blanket: 0x2e7d32, // Emerald Green
    riderJacket: 0x1b4332, // Hunter Green
    riderPants: 0xf0e8d8,
    eyes: 0x1c1209
  },
  pampa: {
    name: "Pampa (Manchado)",
    body: 0x26262b,
    belly: 0xf0f2f5,
    muzzle: 0xd8dce3,
    mane: 0x18181b,
    tail: 0xf0f2f5,
    hooves: 0x2d2d2d,
    saddle: 0x3e2723,
    blanket: 0x6a1b9a, // Deep Purple
    riderJacket: 0x4a148c, // Royal Purple
    riderPants: 0xe5ded0,
    eyes: 0x151515
  }
};

class Horse {
  constructor(scene) {
    this.scene = scene;
    this.currentCoat = 'alazao';

    // Root Group
    this.mesh = new THREE.Group();
    this.scene.add(this.mesh);

    // Materials map
    this.materials = {};

    // Animation / State variables
    this.state = 'IDLE'; // IDLE, WALK, TROT, GALLOP, JUMP, REAR
    this.speed = 0;
    this.maxSpeed = 22;
    this.acceleration = 14;
    this.deceleration = 10;
    this.turnSpeed = 2.4;
    this.heading = 0; // Yaw angle in radians

    // Jump state
    this.isGrounded = true;
    this.verticalVelocity = 0;
    this.jumpForce = 8.5;
    this.gravity = -22;
    this.jumpProgress = 0;

    // Rear up state
    this.isRearing = false;
    this.rearTimer = 0;

    // Stamina
    this.stamina = 100;
    this.maxStamina = 100;

    // Animation cycle timers
    this.animTime = 0;
    this.breathTime = 0;
    this.earTwitchTimer = 0;
    this.earTwitchLeft = 0;
    this.earTwitchRight = 0;
    this.lastHoofSoundStep = -1;

    // Build the anatomical 3D horse rig & rider
    this.initMaterials();
    this.buildRig();
    this.setCoat('alazao');
  }

  initMaterials() {
    const coat = HORSE_COATS[this.currentCoat];
    const matConfig = { flatShading: true, roughness: 0.85, metalness: 0.1 };

    // Horse body materials
    this.materials.body = new THREE.MeshLambertMaterial({ color: coat.body, ...matConfig });
    this.materials.belly = new THREE.MeshLambertMaterial({ color: coat.belly, ...matConfig });
    this.materials.muzzle = new THREE.MeshLambertMaterial({ color: coat.muzzle, ...matConfig });
    this.materials.mane = new THREE.MeshLambertMaterial({ color: coat.mane, ...matConfig });
    this.materials.tail = new THREE.MeshLambertMaterial({ color: coat.tail, ...matConfig });
    this.materials.hooves = new THREE.MeshLambertMaterial({ color: coat.hooves, ...matConfig });
    this.materials.leather = new THREE.MeshLambertMaterial({ color: 0x241810, ...matConfig });
    this.materials.metal = new THREE.MeshStandardMaterial({ color: 0xdcdde1, metalness: 0.85, roughness: 0.25 });
    this.materials.eyes = new THREE.MeshStandardMaterial({ color: coat.eyes, roughness: 0.2, metalness: 0.5 });

    // Deluxe Saddle materials
    this.materials.saddle = new THREE.MeshLambertMaterial({ color: coat.saddle, ...matConfig });
    this.materials.saddleSeat = new THREE.MeshLambertMaterial({ color: 0x22130a, ...matConfig });
    this.materials.saddleTrim = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.65, roughness: 0.35 });
    this.materials.blanket = new THREE.MeshLambertMaterial({ color: coat.blanket, ...matConfig });
    this.materials.girth = new THREE.MeshLambertMaterial({ color: 0x1c1a18, ...matConfig });
    this.materials.reins = new THREE.MeshLambertMaterial({ color: 0x2c1a0e, ...matConfig });

    // Rider (Boneco / Cavaleiro) materials
    this.materials.riderSkin = new THREE.MeshLambertMaterial({ color: 0xfad0b0, flatShading: true });
    this.materials.riderJacket = new THREE.MeshLambertMaterial({ color: coat.riderJacket, flatShading: true });
    this.materials.riderPants = new THREE.MeshLambertMaterial({ color: coat.riderPants, flatShading: true });
    this.materials.riderBoots = new THREE.MeshLambertMaterial({ color: 0x141416, flatShading: true });
    this.materials.riderHelmet = new THREE.MeshLambertMaterial({ color: 0x18181b, flatShading: true });
    this.materials.riderGloves = new THREE.MeshLambertMaterial({ color: 0x3d2f26, flatShading: true });
    this.materials.riderShirt = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    this.materials.riderHair = new THREE.MeshLambertMaterial({ color: 0x2d1f18, flatShading: true });
  }

  setCoat(coatKey) {
    if (!HORSE_COATS[coatKey]) return;
    this.currentCoat = coatKey;
    const c = HORSE_COATS[coatKey];

    // Update horse colors
    this.materials.body.color.setHex(c.body);
    this.materials.belly.color.setHex(c.belly);
    this.materials.muzzle.color.setHex(c.muzzle);
    this.materials.mane.color.setHex(c.mane);
    this.materials.tail.color.setHex(c.tail);
    this.materials.hooves.color.setHex(c.hooves);
    this.materials.saddle.color.setHex(c.saddle);
    this.materials.blanket.color.setHex(c.blanket);
    this.materials.eyes.color.setHex(c.eyes);

    // Update coordinated rider attire
    this.materials.riderJacket.color.setHex(c.riderJacket);
    this.materials.riderPants.color.setHex(c.riderPants);
  }

  // --- Construct Hierarchical Horse Rig ---
  buildRig() {
    // Master Body Pivot (height ~1.35 units off ground)
    this.spineGroup = new THREE.Group();
    this.spineGroup.position.y = 1.35;
    this.mesh.add(this.spineGroup);

    // 1. CHEST / WITHERS (Front torso)
    const chestGeo = new THREE.BoxGeometry(0.72, 0.82, 0.8);
    this.chest = new THREE.Mesh(chestGeo, this.materials.body);
    this.chest.position.set(0, 0, 0.35);
    this.chest.castShadow = true;
    this.chest.receiveShadow = true;
    this.spineGroup.add(this.chest);

    // 2. ABDOMEN / BELLY (Center barrel)
    const bellyGeo = new THREE.BoxGeometry(0.68, 0.74, 0.7);
    this.belly = new THREE.Mesh(bellyGeo, this.materials.belly);
    this.belly.position.set(0, -0.04, -0.25);
    this.belly.castShadow = true;
    this.belly.receiveShadow = true;
    this.spineGroup.add(this.belly);

    // 3. RUMP / HAUNCHES (Hindquarters)
    const rumpGeo = new THREE.BoxGeometry(0.74, 0.84, 0.75);
    this.rump = new THREE.Mesh(rumpGeo, this.materials.body);
    this.rump.position.set(0, 0.02, -0.85);
    this.rump.castShadow = true;
    this.rump.receiveShadow = true;
    this.spineGroup.add(this.rump);

    // 4. DELUXE SADDLE & BLANKET (Sela de Couro Profissional e Baixeiro)
    this.buildDeluxeSaddle();

    // 5. ANIMATED RIDER (Boneco / Cavaleiro Articulado)
    this.buildRider();

    // 6. NECK & HEAD HIERARCHY
    this.neckBase = new THREE.Group();
    this.neckBase.position.set(0, 0.28, 0.65);
    this.spineGroup.add(this.neckBase);

    // Neck Mesh (curved upward-forward)
    const neckGeo = new THREE.BoxGeometry(0.38, 0.85, 0.55);
    this.neck = new THREE.Mesh(neckGeo, this.materials.body);
    this.neck.position.set(0, 0.35, 0.2);
    this.neck.rotation.x = -Math.PI / 6; // 30 deg forward slant
    this.neck.castShadow = true;
    this.neckBase.add(this.neck);

    // Mane (Locks on the neck crest)
    for (let i = 0; i < 4; i++) {
      const maneLock = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.22, 0.22),
        this.materials.mane
      );
      maneLock.position.set(0, 0.15 + i * 0.18, -0.22);
      maneLock.rotation.x = -0.2;
      this.neck.add(maneLock);
    }

    // Head Base Pivot (at top of neck)
    this.headBase = new THREE.Group();
    this.headBase.position.set(0, 0.72, 0.42);
    this.neckBase.add(this.headBase);

    // Head Skull
    const headGeo = new THREE.BoxGeometry(0.34, 0.38, 0.52);
    this.head = new THREE.Mesh(headGeo, this.materials.body);
    this.head.position.set(0, 0, 0.16);
    this.head.castShadow = true;
    this.headBase.add(this.head);

    // Forelock (hair between ears)
    const forelock = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.22, 0.18),
      this.materials.mane
    );
    forelock.position.set(0, 0.2, 0.26);
    forelock.rotation.x = 0.3;
    this.headBase.add(forelock);

    // Muzzle (Tapered nose and nostrils)
    const muzzleGeo = new THREE.BoxGeometry(0.26, 0.24, 0.34);
    this.muzzle = new THREE.Mesh(muzzleGeo, this.materials.muzzle);
    this.muzzle.position.set(0, -0.1, 0.52);
    this.muzzle.castShadow = true;
    this.headBase.add(this.muzzle);

    // Nostrils
    [-0.08, 0.08].forEach(x => {
      const nostril = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.03, 0.02),
        this.materials.leather
      );
      nostril.position.set(x, -0.08, 0.7);
      this.headBase.add(nostril);
    });

    // Eyes
    [-0.18, 0.18].forEach(x => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        this.materials.eyes
      );
      eye.position.set(x, 0.06, 0.24);
      this.headBase.add(eye);
    });

    // Ears (Independent pivots for twitching)
    this.earL = new THREE.Group();
    this.earL.position.set(-0.12, 0.22, 0.06);
    const earGeo = new THREE.ConeGeometry(0.06, 0.2, 4);
    const earLMesh = new THREE.Mesh(earGeo, this.materials.body);
    earLMesh.position.y = 0.1;
    earLMesh.rotation.y = Math.PI / 4;
    this.earL.add(earLMesh);
    this.headBase.add(this.earL);

    this.earR = new THREE.Group();
    this.earR.position.set(0.12, 0.22, 0.06);
    const earRMesh = new THREE.Mesh(earGeo, this.materials.body);
    earRMesh.position.y = 0.1;
    earRMesh.rotation.y = -Math.PI / 4;
    this.earR.add(earRMesh);
    this.headBase.add(this.earR);

    // Bridle straps & bit rings
    const browband = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), this.materials.leather);
    browband.position.set(0, 0.16, 0.14);
    this.headBase.add(browband);

    const noseband = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.04), this.materials.leather);
    noseband.position.set(0, -0.04, 0.44);
    this.headBase.add(noseband);

    // Bit Rings (Argolas do freio onde as rédeas se prendem)
    [-0.15, 0.15].forEach(x => {
      const bitRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.04, 0.012, 6, 10),
        this.materials.metal
      );
      bitRing.position.set(x, -0.06, 0.46);
      bitRing.rotation.y = Math.PI / 2;
      this.headBase.add(bitRing);
    });

    // 7. REINS (As Rédeas de Couro)
    this.buildReins();

    // 8. TAIL HIERARCHY (3 Segments for soft physics swing)
    this.tailBase = new THREE.Group();
    this.tailBase.position.set(0, 0.34, -1.22);
    this.spineGroup.add(this.tailBase);

    this.tailSeg1 = new THREE.Group();
    const t1Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.14), this.materials.tail);
    t1Mesh.position.set(0, -0.16, -0.04);
    t1Mesh.castShadow = true;
    this.tailSeg1.add(t1Mesh);
    this.tailBase.add(this.tailSeg1);

    this.tailSeg2 = new THREE.Group();
    this.tailSeg2.position.set(0, -0.32, -0.08);
    const t2Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.4, 0.16), this.materials.tail);
    t2Mesh.position.set(0, -0.18, 0);
    t2Mesh.castShadow = true;
    this.tailSeg2.add(t2Mesh);
    this.tailSeg1.add(this.tailSeg2);

    this.tailSeg3 = new THREE.Group();
    this.tailSeg3.position.set(0, -0.36, 0);
    const t3Mesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.18), this.materials.tail);
    t3Mesh.position.set(0, -0.18, 0);
    t3Mesh.castShadow = true;
    this.tailSeg3.add(t3Mesh);
    this.tailSeg2.add(this.tailSeg3);

    // 9. ARTICULATED LEGS (Front Left, Front Right, Hind Left, Hind Right)
    this.legs = {
      fl: this.createFrontLeg(-0.28, 0.05, 0.45),
      fr: this.createFrontLeg(0.28, 0.05, 0.45),
      hl: this.createHindLeg(-0.3, 0.05, -0.85),
      hr: this.createHindLeg(0.3, 0.05, -0.85)
    };
  }

  // --- Build Deluxe Saddle & Blanket (Uma Sela Muito Melhor) ---
  buildDeluxeSaddle() {
    this.saddleRoot = new THREE.Group();
    this.saddleRoot.position.set(0, 0.38, 0.05);
    this.spineGroup.add(this.saddleRoot);

    // 1. Quilted Saddle Pad (Baixeiro acolchoado anatômico com debrum decorativo)
    const padBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.06, 0.88),
      this.materials.blanket
    );
    padBase.position.y = 0.02;
    padBase.castShadow = true;
    this.saddleRoot.add(padBase);

    // Golden / Contrasting Trim border around the pad
    const padTrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.04, 0.91),
      this.materials.saddleTrim
    );
    padTrim.position.y = 0.01;
    this.saddleRoot.add(padTrim);

    // Side drapes of the saddle pad
    [-0.42, 0.42].forEach(x => {
      const padSkirt = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.44, 0.74),
        this.materials.blanket
      );
      padSkirt.position.set(x, -0.16, 0);
      padSkirt.rotation.z = (x > 0 ? -0.14 : 0.14);
      padSkirt.castShadow = true;
      this.saddleRoot.add(padSkirt);
    });

    // 2. Leather Saddle Body (Armação de couro moldada)
    // Ergonomic dipped seat (Assento anatômico de couro macio)
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.12, 0.58),
      this.materials.saddleSeat
    );
    seat.position.set(0, 0.08, -0.02);
    seat.castShadow = true;
    this.saddleRoot.add(seat);

    // Raised Front Pommel (Pome frontal curvado)
    const pommel = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.22, 0.16),
      this.materials.saddle
    );
    pommel.position.set(0, 0.16, 0.22);
    pommel.rotation.x = -0.16;
    pommel.castShadow = true;
    this.saddleRoot.add(pommel);

    // Saddle Horn (Píton / Cabeça de sela clássica)
    const hornNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 0.15, 8),
      this.materials.metal
    );
    hornNeck.position.set(0, 0.25, 0.22);
    this.saddleRoot.add(hornNeck);

    const hornCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.075, 0.04, 8),
      this.materials.saddle
    );
    hornCap.position.set(0, 0.32, 0.22);
    hornCap.castShadow = true;
    this.saddleRoot.add(hornCap);

    // Raised Rear Cantle (Patilha traseira elevada ergonômica com suporte lombar)
    const cantle = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.26, 0.16),
      this.materials.saddle
    );
    cantle.position.set(0, 0.16, -0.28);
    cantle.rotation.x = 0.38;
    cantle.castShadow = true;
    this.saddleRoot.add(cantle);

    // Side Saddle Flaps & Knee Rolls (Abas laterais com protetores de joelho)
    [-0.30, 0.30].forEach(x => {
      const flapGroup = new THREE.Group();
      flapGroup.position.set(x, 0.02, 0);

      // Main leather flap
      const flap = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.52, 0.46),
        this.materials.saddle
      );
      flap.position.set(0, -0.18, 0);
      flap.rotation.z = (x > 0 ? -0.18 : 0.18);
      flap.castShadow = true;
      flapGroup.add(flap);

      // Padded knee roll
      const kneeRoll = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.22, 0.12),
        this.materials.saddleSeat
      );
      kneeRoll.position.set(x > 0 ? 0.02 : -0.02, -0.10, 0.12);
      kneeRoll.rotation.x = -0.25;
      kneeRoll.rotation.z = (x > 0 ? -0.18 : 0.18);
      flapGroup.add(kneeRoll);

      this.saddleRoot.add(flapGroup);
    });

    // 3. Girth / Cincha (Barrigueira de couro que passa sob o tórax)
    const girth = new THREE.Mesh(
      new THREE.BoxGeometry(0.74, 0.78, 0.10),
      this.materials.girth
    );
    girth.position.set(0, -0.22, 0.05);
    this.saddleRoot.add(girth);

    // 4. Stirrup Leathers & Heavy-duty Irons (Loros de couro com fivela e estribos de ferro)
    this.stirrupGroups = [];
    [-0.34, 0.34].forEach(xSide => {
      const stirrupGroup = new THREE.Group();
      stirrupGroup.position.set(xSide, 0.02, 0.02);

      // Hanging leather strap
      const strap = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.56, 0.08),
        this.materials.leather
      );
      strap.position.set(0, -0.24, 0);
      stirrupGroup.add(strap);

      // Metal Buckle
      const buckle = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 0.05, 0.10),
        this.materials.metal
      );
      buckle.position.set(0, -0.08, 0);
      stirrupGroup.add(buckle);

      // Arched Stirrup Iron (Arco do estribo)
      const ironArch = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.018, 8, 14, Math.PI),
        this.materials.metal
      );
      ironArch.rotation.x = -Math.PI / 2;
      ironArch.rotation.y = Math.PI / 2;
      ironArch.position.set(0, -0.52, 0);
      stirrupGroup.add(ironArch);

      // Stirrup Tread Plate (Base serrilhada de apoio para bota)
      const tread = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.025, 0.16),
        this.materials.leather
      );
      tread.position.set(0, -0.61, 0);
      stirrupGroup.add(tread);

      this.saddleRoot.add(stirrupGroup);
      this.stirrupGroups.push(stirrupGroup);
    });
  }

  // --- Build The 3D Rider (Boneco / Cavaleiro Articulado) ---
  buildRider() {
    this.rider = new THREE.Group();
    // Positioned seated snugly in the saddle
    this.rider.position.set(0, 0.50, 0.02);
    this.spineGroup.add(this.rider);

    // 1. Pelvis / Hips (Bacia assentada)
    const pelvisGeo = new THREE.BoxGeometry(0.34, 0.16, 0.28);
    this.riderPelvis = new THREE.Mesh(pelvisGeo, this.materials.riderPants);
    this.riderPelvis.position.y = 0.08;
    this.riderPelvis.castShadow = true;
    this.rider.add(this.riderPelvis);

    // 2. Rider Legs (Coxas e Botas encaixadas nos estribos)
    this.riderLegs = {
      left: this.createRiderLeg(-0.20, 1),
      right: this.createRiderLeg(0.20, -1)
    };

    // 3. Torso Hierarchy (Tronco, jaqueta de hipismo, botões, colarinho)
    this.riderTorso = new THREE.Group();
    this.riderTorso.position.set(0, 0.16, 0);
    this.rider.add(this.riderTorso);

    // Belt (Cinto com fivela dourada)
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.07, 0.25), this.materials.leather);
    belt.position.y = 0.04;
    this.riderTorso.add(belt);

    const beltBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.03), this.materials.saddleTrim);
    beltBuckle.position.set(0, 0.04, 0.13);
    this.riderTorso.add(beltBuckle);

    // Competition Jacket (Jaqueta de equitação elegante)
    const jacket = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.44, 0.26),
      this.materials.riderJacket
    );
    jacket.position.set(0, 0.26, 0);
    jacket.castShadow = true;
    this.riderTorso.add(jacket);

    // White Shirt / Cravat & Brass Buttons
    const shirtCollar = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.16, 0.04),
      this.materials.riderShirt
    );
    shirtCollar.position.set(0, 0.38, 0.12);
    this.riderTorso.add(shirtCollar);

    for (let b = 0; b < 3; b++) {
      const btn = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 6, 6),
        this.materials.metal
      );
      btn.position.set(0, 0.18 + b * 0.08, 0.135);
      this.riderTorso.add(btn);
    }

    // 4. Head, Face & Velvet Riding Helmet (Cabeça, Rosto e Capacete com Aba)
    this.riderNeck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.08, 0.10, 8),
      this.materials.riderSkin
    );
    this.riderNeck.position.set(0, 0.52, 0);
    this.riderTorso.add(this.riderNeck);

    this.riderHeadGroup = new THREE.Group();
    this.riderHeadGroup.position.set(0, 0.62, 0.02);
    this.riderTorso.add(this.riderHeadGroup);

    // Head / Face
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.22, 0.20),
      this.materials.riderSkin
    );
    face.position.y = 0.04;
    face.castShadow = true;
    this.riderHeadGroup.add(face);

    // Eyes
    [-0.05, 0.05].forEach(x => {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 6, 6),
        this.materials.eyes
      );
      eye.position.set(x, 0.06, 0.105);
      this.riderHeadGroup.add(eye);
    });

    // Hair
    const hair = new THREE.Mesh(
      new THREE.BoxGeometry(0.21, 0.10, 0.21),
      this.materials.riderHair
    );
    hair.position.set(0, 0.10, -0.02);
    this.riderHeadGroup.add(hair);

    // Equestrian Velvet Helmet (Capacete aveludado de hipismo com aba frontal)
    const helmetDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 12, 10, 0, Math.PI * 2, 0, Math.PI / 1.7),
      this.materials.riderHelmet
    );
    helmetDome.position.set(0, 0.10, -0.01);
    helmetDome.castShadow = true;
    this.riderHeadGroup.add(helmetDome);

    // Helmet Peak / Visor (Aba protetora frontal)
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.03, 0.09),
      this.materials.riderHelmet
    );
    visor.position.set(0, 0.11, 0.12);
    visor.rotation.x = 0.15;
    this.riderHeadGroup.add(visor);

    // Chin Harness Strap
    const chinStrap = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.02, 0.02),
      this.materials.leather
    );
    chinStrap.position.set(0, -0.06, 0.05);
    this.riderHeadGroup.add(chinStrap);

    // 5. Articulated Arms & Hands holding Reins (Braços e Mãos segurando as rédeas)
    this.riderArms = {
      left: this.createRiderArm(-0.22, 1),
      right: this.createRiderArm(0.22, -1)
    };
  }

  // Create Rider Leg (Thigh slanting down, Knee, Tall Boot in Stirrup)
  createRiderLeg(xPos, sideSign) {
    const hipJoint = new THREE.Group();
    hipJoint.position.set(xPos, 0.08, 0.05);
    this.rider.add(hipJoint);

    // Thigh (Coxa inclinada abraçando o flanco da sela)
    const thigh = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.38, 0.15),
      this.materials.riderPants
    );
    thigh.position.set(0, -0.15, 0.08);
    thigh.rotation.x = 0.82; // angled forward
    thigh.rotation.y = sideSign * 0.20;
    thigh.castShadow = true;
    hipJoint.add(thigh);

    // Knee Pivot
    const kneeJoint = new THREE.Group();
    kneeJoint.position.set(0, -0.28, 0.22);
    hipJoint.add(kneeJoint);

    // Tall Riding Boot (Bota de cano alto preta polida)
    const calf = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.38, 0.13),
      this.materials.riderBoots
    );
    calf.position.set(0, -0.18, -0.08);
    calf.rotation.x = -0.90; // angled down-back to stirrup
    calf.castShadow = true;
    kneeJoint.add(calf);

    // Boot Foot & Spur (Pé da bota apoiado no estribo com espora)
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.09, 0.22),
      this.materials.riderBoots
    );
    foot.position.set(0, -0.32, -0.01);
    foot.castShadow = true;
    kneeJoint.add(foot);

    // Silver Spur stud
    const spur = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 6, 6),
      this.materials.metal
    );
    spur.position.set(0, -0.32, -0.12);
    kneeJoint.add(spur);

    return { hipJoint, kneeJoint, calf, foot };
  }

  // Create Rider Arm (Shoulder, Upper Arm, Forearm, Gloved Hand)
  createRiderArm(xPos, sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(xPos, 0.42, 0.02);
    this.riderTorso.add(shoulder);

    // Upper Arm
    const upperArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.26, 0.10),
      this.materials.riderJacket
    );
    upperArm.position.set(0, -0.10, 0.06);
    upperArm.rotation.x = 0.52;
    upperArm.rotation.z = -sideSign * 0.12;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    // Elbow Pivot
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.22, 0.12);
    shoulder.add(elbow);

    // Forearm reaching forward toward reins
    const forearm = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.25, 0.09),
      this.materials.riderJacket
    );
    forearm.position.set(0, -0.08, 0.08);
    forearm.rotation.x = 0.75;
    forearm.rotation.y = sideSign * 0.15;
    forearm.castShadow = true;
    elbow.add(forearm);

    // Gloved Hand firmly holding reins
    const hand = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.10),
      this.materials.riderGloves
    );
    hand.position.set(0, -0.18, 0.17);
    elbow.add(hand);

    return { shoulder, elbow, forearm, hand };
  }

  // --- Build 3D Reins (Rédeas de Couro) ---
  buildReins() {
    this.reinsGroup = new THREE.Group();
    this.spineGroup.add(this.reinsGroup);

    // Create Left & Right leather rein straps
    [-0.14, 0.14].forEach(x => {
      const rein = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.03, 0.85),
        this.materials.reins
      );
      rein.position.set(x, 0.46, 0.42);
      rein.rotation.x = 0.35;
      rein.castShadow = true;
      this.reinsGroup.add(rein);
    });
  }

  // --- Front Leg Generator ---
  createFrontLeg(x, y, z) {
    const shoulder = new THREE.Group();
    shoulder.position.set(x, y, z);
    this.spineGroup.add(shoulder);

    // Upper Leg
    const upperGeo = new THREE.BoxGeometry(0.18, 0.52, 0.2);
    const upper = new THREE.Mesh(upperGeo, this.materials.body);
    upper.position.y = -0.22;
    upper.castShadow = true;
    shoulder.add(upper);

    // Knee Pivot
    const knee = new THREE.Group();
    knee.position.y = -0.45;
    shoulder.add(knee);

    // Lower Leg (Cannon)
    const lowerGeo = new THREE.BoxGeometry(0.14, 0.5, 0.16);
    const lower = new THREE.Mesh(lowerGeo, this.materials.body);
    lower.position.y = -0.22;
    lower.castShadow = true;
    knee.add(lower);

    // Hoof
    const hoofGeo = new THREE.BoxGeometry(0.16, 0.14, 0.2);
    const hoof = new THREE.Mesh(hoofGeo, this.materials.hooves);
    hoof.position.set(0, -0.48, 0.02);
    hoof.castShadow = true;
    knee.add(hoof);

    return { shoulder, knee, lower, hoof };
  }

  // --- Hind Leg Generator ---
  createHindLeg(x, y, z) {
    const hip = new THREE.Group();
    hip.position.set(x, y, z);
    this.spineGroup.add(hip);

    // Thigh (Muscular, slants slightly forward)
    const thighGeo = new THREE.BoxGeometry(0.22, 0.58, 0.32);
    const thigh = new THREE.Mesh(thighGeo, this.materials.body);
    thigh.position.set(0, -0.24, 0.04);
    thigh.castShadow = true;
    hip.add(thigh);

    // Hock Pivot
    const hock = new THREE.Group();
    hock.position.set(0, -0.52, -0.06);
    hip.add(hock);

    // Cannon / Lower Shank
    const shankGeo = new THREE.BoxGeometry(0.15, 0.5, 0.16);
    const shank = new THREE.Mesh(shankGeo, this.materials.body);
    shank.position.set(0, -0.22, 0.04);
    shank.castShadow = true;
    hock.add(shank);

    // Hoof
    const hoofGeo = new THREE.BoxGeometry(0.16, 0.14, 0.2);
    const hoof = new THREE.Mesh(hoofGeo, this.materials.hooves);
    hoof.position.set(0, -0.48, 0.06);
    hoof.castShadow = true;
    hock.add(hoof);

    return { hip, hock, shank, hoof };
  }

  // --- Actions & Commands ---
  jump() {
    if (this.isGrounded && !this.isRearing) {
      this.isGrounded = false;
      this.verticalVelocity = this.jumpForce;
      this.jumpProgress = 0;
      if (window.horseAudio) {
        window.horseAudio.playJump();
      }
    }
  }

  rearUp() {
    if (this.isGrounded && !this.isRearing) {
      this.isRearing = true;
      this.rearTimer = 1.6;
      this.speed = 0;
      if (window.horseAudio) {
        window.horseAudio.playNeigh();
      }
    }
  }

  neigh() {
    if (window.horseAudio) {
      window.horseAudio.playNeigh();
    }
  }

  // Hide or show rider head (used during 1st person cockpit camera)
  setRiderHeadVisible(visible) {
    if (this.riderHeadGroup) {
      this.riderHeadGroup.visible = visible;
    }
  }

  // --- Main Animation & Physics Update ---
  update(dt, input, terrainHeightFunc, particleSystem) {
    this.animTime += dt;
    this.breathTime += dt;

    // 1. Handle Rearing State
    if (this.isRearing) {
      this.rearTimer -= dt;
      if (this.rearTimer <= 0) {
        this.isRearing = false;
      }
      this.animateRear(dt);
      return;
    }

    // 2. Handle Steering & Speed Input
    let targetSpeed = 0;
    const isSprint = input.sprint && this.stamina > 5;

    if (input.forward) {
      targetSpeed = isSprint ? this.maxSpeed : (input.slow ? 5 : 12);
    } else if (input.backward) {
      targetSpeed = -4; // Backing up
    }

    // Smooth Acceleration / Deceleration
    if (this.speed < targetSpeed) {
      this.speed = Math.min(this.speed + this.acceleration * dt, targetSpeed);
    } else if (this.speed > targetSpeed) {
      this.speed = Math.max(this.speed - this.deceleration * dt, targetSpeed);
    }

    // Stamina drain & recharge
    if (isSprint && this.speed > 13) {
      this.stamina = Math.max(0, this.stamina - dt * 18);
    } else {
      this.stamina = Math.min(this.maxStamina, this.stamina + dt * 12);
    }

    // Steering
    if (Math.abs(this.speed) > 0.1) {
      const turnDir = (this.speed >= 0 ? 1 : -1);
      if (input.left) {
        this.heading += this.turnSpeed * dt * turnDir;
      }
      if (input.right) {
        this.heading -= this.turnSpeed * dt * turnDir;
      }
    }

    this.mesh.rotation.y = this.heading;

    // Forward displacement
    const moveDist = this.speed * dt;
    this.mesh.position.x += Math.sin(this.heading) * moveDist;
    this.mesh.position.z += Math.cos(this.heading) * moveDist;

    // 3. Terrain Height & Jump Physics
    const groundY = terrainHeightFunc(this.mesh.position.x, this.mesh.position.z);

    if (!this.isGrounded) {
      this.verticalVelocity += this.gravity * dt;
      this.mesh.position.y += this.verticalVelocity * dt;

      if (this.mesh.position.y <= groundY) {
        this.mesh.position.y = groundY;
        this.isGrounded = true;
        this.verticalVelocity = 0;
        if (window.horseAudio) {
          window.horseAudio.playLand();
        }
        if (particleSystem) {
          particleSystem.spawnDust(this.mesh.position, 1.8);
        }
      }
    } else {
      // Smoothly stick to rolling ground
      this.mesh.position.y += (groundY - this.mesh.position.y) * 0.25;
    }

    // 4. Update Audio Wind Rush
    if (window.horseAudio) {
      window.horseAudio.updateWindSpeed(Math.max(0, this.speed) / this.maxSpeed);
    }

    // 5. Determine Gait State
    if (!this.isGrounded) {
      this.state = 'JUMP';
    } else if (Math.abs(this.speed) < 0.3) {
      this.state = 'IDLE';
    } else if (Math.abs(this.speed) < 6.5) {
      this.state = 'WALK';
    } else if (Math.abs(this.speed) < 13.5) {
      this.state = 'TROT';
    } else {
      this.state = 'GALLOP';
    }

    // 6. Execute Specific Gait Animation
    this.animateGait(dt, particleSystem);
  }

  // --- Gait Animation Controller ---
  animateGait(dt, particleSystem) {
    const s = this.speed;
    const absSpeed = Math.abs(s);
    const speedRatio = Math.min(1, absSpeed / this.maxSpeed);

    // Lateral Banking into turns
    const leanTarget = (this.turnSpeed * (s / this.maxSpeed)) * (window.gameInput?.left ? 0.22 : (window.gameInput?.right ? -0.22 : 0));
    this.spineGroup.rotation.z += (leanTarget - this.spineGroup.rotation.z) * 0.15;

    // Handle Idle
    if (this.state === 'IDLE') {
      const breath = Math.sin(this.breathTime * 2.2);
      this.chest.scale.set(1 + breath * 0.02, 1 + breath * 0.025, 1);
      this.neckBase.rotation.x = Math.sin(this.breathTime * 1.5) * 0.04;
      this.headBase.rotation.x = -Math.sin(this.breathTime * 1.5) * 0.03;

      // Soft tail flick
      this.tailBase.rotation.y = Math.sin(this.breathTime * 2.5) * 0.15;
      this.tailSeg1.rotation.z = Math.sin(this.breathTime * 3) * 0.08;
      this.tailSeg2.rotation.z = Math.sin(this.breathTime * 3 - 0.5) * 0.12;

      // Rest legs
      this.resetLegsToStance();
      this.spineGroup.position.y = 1.35;
      this.spineGroup.rotation.x = 0;
      this.animateEars(dt, true);

      // Rider Idle Animation (Respiração suave e postura ereta)
      if (this.rider) {
        this.rider.position.y = 0.50;
        this.riderTorso.rotation.x = -0.04 + breath * 0.015;
        this.riderTorso.rotation.z = 0;
        this.riderHeadGroup.rotation.x = Math.sin(this.breathTime * 1.2) * 0.03;
        this.riderHeadGroup.rotation.y = Math.sin(this.breathTime * 0.8) * 0.08;
      }
      return;
    }

    this.animateEars(dt, false);

    // Jump Animation
    if (this.state === 'JUMP') {
      const rising = this.verticalVelocity > 0;
      // Arch horse spine
      this.spineGroup.rotation.x = rising ? -0.35 : 0.35;
      this.neckBase.rotation.x = rising ? 0.25 : -0.15;

      // Tuck forelegs, extend hindlegs then reverse
      this.legs.fl.shoulder.rotation.x = rising ? -0.9 : 0.4;
      this.legs.fl.knee.rotation.x = rising ? 1.4 : 0.2;
      this.legs.fr.shoulder.rotation.x = rising ? -0.9 : 0.4;
      this.legs.fr.knee.rotation.x = rising ? 1.4 : 0.2;

      this.legs.hl.hip.rotation.x = rising ? 0.6 : -0.4;
      this.legs.hl.hock.rotation.x = rising ? -0.8 : -0.3;
      this.legs.hr.hip.rotation.x = rising ? 0.6 : -0.4;
      this.legs.hr.hock.rotation.x = rising ? -0.8 : -0.3;

      this.tailBase.rotation.x = -0.6;

      // Rider Jump Dynamics (Cavaleiro se inclina para frente absorvendo o salto)
      if (this.rider) {
        this.riderTorso.rotation.x = rising ? 0.45 : 0.15;
        this.rider.position.y = 0.54;
        this.riderArms.left.elbow.rotation.x = 0.55;
        this.riderArms.right.elbow.rotation.x = 0.55;
      }
      return;
    }

    // Walking / Trotting / Galloping cycles
    let cadence = 7;
    if (this.state === 'WALK') cadence = 5.5;
    if (this.state === 'TROT') cadence = 10;
    if (this.state === 'GALLOP') cadence = 15;

    const cycle = this.animTime * cadence;

    if (this.state === 'WALK') {
      // 4-beat walk cycle (FL: 0, HR: PI/2, FR: PI, HL: 3PI/2)
      const fl = Math.sin(cycle);
      const fr = Math.sin(cycle + Math.PI);
      const hl = Math.sin(cycle + Math.PI * 1.5);
      const hr = Math.sin(cycle + Math.PI * 0.5);

      this.legs.fl.shoulder.rotation.x = fl * 0.45;
      this.legs.fl.knee.rotation.x = Math.max(0, -fl * 0.6);

      this.legs.fr.shoulder.rotation.x = fr * 0.45;
      this.legs.fr.knee.rotation.x = Math.max(0, -fr * 0.6);

      this.legs.hl.hip.rotation.x = hl * 0.4;
      this.legs.hl.hock.rotation.x = Math.min(0, hl * 0.5);

      this.legs.hr.hip.rotation.x = hr * 0.4;
      this.legs.hr.hock.rotation.x = Math.min(0, hr * 0.5);

      this.spineGroup.position.y = 1.35 + Math.sin(cycle * 2) * 0.03;
      this.neckBase.rotation.x = Math.sin(cycle) * 0.06;
      this.tailBase.rotation.y = Math.sin(cycle) * 0.12;

      // Rider Walk (Balanço suave no passo)
      if (this.rider) {
        this.rider.position.y = 0.50;
        this.riderTorso.rotation.x = -0.03 + Math.sin(cycle) * 0.03;
        this.riderTorso.rotation.z = Math.sin(cycle) * 0.02;
        this.riderHeadGroup.rotation.y = 0;
      }

      this.triggerStepAudio(cycle, 4, absSpeed, particleSystem);

    } else if (this.state === 'TROT') {
      // 2-beat diagonal trot (FL + HR) together, then (FR + HL) together
      const diag1 = Math.sin(cycle);
      const diag2 = -diag1;

      this.legs.fl.shoulder.rotation.x = diag1 * 0.7;
      this.legs.fl.knee.rotation.x = Math.max(0, -diag1 * 1.1);

      this.legs.hr.hip.rotation.x = diag1 * 0.65;
      this.legs.hr.hock.rotation.x = Math.min(0, diag1 * 0.85);

      this.legs.fr.shoulder.rotation.x = diag2 * 0.7;
      this.legs.fr.knee.rotation.x = Math.max(0, -diag2 * 1.1);

      this.legs.hl.hip.rotation.x = diag2 * 0.65;
      this.legs.hl.hock.rotation.x = Math.min(0, diag2 * 0.85);

      // Springy vertical trot bounce
      const bounce = Math.abs(Math.sin(cycle));
      this.spineGroup.position.y = 1.35 + bounce * 0.09;
      this.neckBase.rotation.x = -bounce * 0.08;

      this.tailBase.rotation.x = -0.25;
      this.tailBase.rotation.y = Math.sin(cycle) * 0.15;

      // Rider Posting Trot (Trote levantado autêntico - o cavaleiro sobe e desce ritmicamente!)
      if (this.rider) {
        this.rider.position.y = 0.50 + bounce * 0.07;
        this.riderTorso.rotation.x = 0.08 + Math.sin(cycle) * 0.04;
        this.riderArms.left.shoulder.rotation.x = 0.48 - bounce * 0.04;
        this.riderArms.right.shoulder.rotation.x = 0.48 - bounce * 0.04;
      }

      this.triggerStepAudio(cycle, 2, absSpeed, particleSystem);

    } else if (this.state === 'GALLOP') {
      // Dynamic asymmetrical gallop with spine flexion & head nod
      const g = Math.sin(cycle);
      const gLead = Math.sin(cycle + 0.6);

      // Spine flexion (rocking horse power)
      this.spineGroup.rotation.x = g * 0.18;
      this.spineGroup.position.y = 1.35 + Math.abs(g) * 0.14;

      // Forelegs reach and strike
      this.legs.fl.shoulder.rotation.x = g * 0.95;
      this.legs.fl.knee.rotation.x = Math.max(0, -g * 1.3);

      this.legs.fr.shoulder.rotation.x = gLead * 0.95;
      this.legs.fr.knee.rotation.x = Math.max(0, -gLead * 1.3);

      // Hind legs push together with stagger
      this.legs.hl.hip.rotation.x = -g * 0.85;
      this.legs.hl.hock.rotation.x = Math.min(0, -g * 1.1);

      this.legs.hr.hip.rotation.x = -gLead * 0.85;
      this.legs.hr.hock.rotation.x = Math.min(0, -gLead * 1.1);

      // Neck & head powerful bobbing
      this.neckBase.rotation.x = -g * 0.22;
      this.headBase.rotation.x = g * 0.12;

      // Tail flying straight back in the wind
      this.tailBase.rotation.x = -0.55 + Math.sin(cycle * 2) * 0.1;
      this.tailSeg1.rotation.y = Math.sin(cycle) * 0.2;
      this.tailSeg2.rotation.y = Math.sin(cycle - 0.4) * 0.3;

      // Rider Gallop "Two-point" racing seat (Cavaleiro inclinado para frente aerodinâmico)
      if (this.rider) {
        this.riderTorso.rotation.x = 0.32 + g * 0.08;
        this.rider.position.y = 0.54 + Math.abs(g) * 0.04;
        this.riderHeadGroup.rotation.x = -0.15; // Olhar fixo à frente
        this.riderArms.left.elbow.rotation.x = 0.82;
        this.riderArms.right.elbow.rotation.x = 0.82;
      }

      this.triggerStepAudio(cycle, 3, absSpeed, particleSystem);
    }
  }

  // --- Step Audio & Dust Triggers ---
  triggerStepAudio(cycle, beatsPerCycle, speed, particleSystem) {
    const currentStep = Math.floor((cycle / Math.PI) * (beatsPerCycle / 2));
    if (currentStep !== this.lastHoofSoundStep) {
      this.lastHoofSoundStep = currentStep;
      const isFront = (currentStep % 2 === 0);
      const intensity = Math.min(1.4, 0.4 + (speed / this.maxSpeed) * 0.9);

      if (window.horseAudio) {
        window.horseAudio.playHoofbeat(intensity, isFront);
      }

      if (particleSystem && speed > 5) {
        // Spawn dust puff from hooves
        const offset = new THREE.Vector3(
          (Math.random() - 0.5) * 0.6,
          0,
          isFront ? 0.4 : -0.7
        ).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.heading);

        particleSystem.spawnDust(
          this.mesh.position.clone().add(offset),
          speed / this.maxSpeed
        );
      }
    }
  }

  // --- Ear Twitching Animation ---
  animateEars(dt, isIdle) {
    this.earTwitchTimer -= dt;
    if (this.earTwitchTimer <= 0) {
      this.earTwitchTimer = 1.5 + Math.random() * 2.5;
      this.earTwitchLeft = (Math.random() - 0.5) * 0.4;
      this.earTwitchRight = (Math.random() - 0.5) * 0.4;
    }
    this.earL.rotation.y = this.earTwitchLeft;
    this.earR.rotation.y = this.earTwitchRight;
    this.earL.rotation.x = isIdle ? Math.sin(this.breathTime) * 0.1 : 0.2;
    this.earR.rotation.x = isIdle ? -Math.sin(this.breathTime) * 0.1 : 0.2;
  }

  // --- Rear Up (Empinar) Animation ---
  animateRear(dt) {
    const progress = 1 - (this.rearTimer / 1.6);
    const arch = Math.sin(progress * Math.PI);

    // Horse pitches up 50 degrees
    this.spineGroup.rotation.x = -arch * 0.95;
    this.spineGroup.position.y = 1.35 + arch * 0.85;

    // Forelegs paw the air
    const paw1 = Math.sin(this.animTime * 14);
    const paw2 = Math.cos(this.animTime * 14);
    this.legs.fl.shoulder.rotation.x = -0.8 + paw1 * 0.4;
    this.legs.fl.knee.rotation.x = 1.2 + paw1 * 0.3;
    this.legs.fr.shoulder.rotation.x = -0.8 + paw2 * 0.4;
    this.legs.fr.knee.rotation.x = 1.2 + paw2 * 0.3;

    // Hind legs bend to support weight
    this.legs.hl.hip.rotation.x = 0.5 * arch;
    this.legs.hl.hock.rotation.x = -0.7 * arch;
    this.legs.hr.hip.rotation.x = 0.5 * arch;
    this.legs.hr.hock.rotation.x = -0.7 * arch;

    // Head held proud
    this.neckBase.rotation.x = 0.4 * arch;
    this.headBase.rotation.x = -0.3 * arch;
    this.tailBase.rotation.x = -0.4;

    // Rider clutches saddle pommel & leans back (Cavaleiro se segura firme!)
    if (this.rider) {
      this.riderTorso.rotation.x = -arch * 0.35;
      this.riderArms.left.shoulder.rotation.x = 0.70;
      this.riderArms.right.shoulder.rotation.x = 0.70;
    }
  }

  // Reset legs to neutral standing posture
  resetLegsToStance() {
    ['fl', 'fr'].forEach(k => {
      this.legs[k].shoulder.rotation.x = 0;
      this.legs[k].knee.rotation.x = 0;
    });
    ['hl', 'hr'].forEach(k => {
      this.legs[k].hip.rotation.x = 0;
      this.legs[k].hock.rotation.x = 0;
    });
  }
}

window.Horse = Horse;
window.HORSE_COATS = HORSE_COATS;
