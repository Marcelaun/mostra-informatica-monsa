/* ===================================================================
   CYBERDRIVE 3D - PROCEDURAL SUPERCAR 3D BUILDER
   High-Fidelity Model with Dynamic Lights, Wheels, Flames & Underglow
   =================================================================== */

class SuperCar {
  constructor(scene, options = {}) {
    this.scene = scene;
    
    // Customization state
    this.primaryColor = options.primaryColor || 0x00f3ff; // Cyber Cyan default
    this.underglowColor = options.underglowColor || 0x00f3ff;
    
    // Car root group and sub-groups
    this.mesh = new THREE.Group();
    this.chassisGroup = new THREE.Group(); // Handles suspension roll & pitch
    this.mesh.add(this.chassisGroup);

    // Wheel references for animation
    this.wheelFL = null; // Front Left
    this.wheelFR = null; // Front Right
    this.wheelRL = null; // Rear Left
    this.wheelRR = null; // Rear Right
    this.steerFL = null;
    this.steerFR = null;

    // Lights
    this.headlights = [];
    this.taillightMeshes = [];
    this.taillightMaterial = null;
    this.underglowLight = null;
    this.underglowMesh = null;

    // Exhaust flames
    this.flameLeft = null;
    this.flameRight = null;
    this.flameLight = null;

    // Materials dictionary for color changes
    this.materials = {};

    this.buildCar();
    this.scene.add(this.mesh);
  }

  buildCar() {
    // 1. Common Materials
    this.materials.body = new THREE.MeshStandardMaterial({
      color: this.primaryColor,
      metalness: 0.85,
      roughness: 0.22,
      envMapIntensity: 1.5
    });

    this.materials.carbon = new THREE.MeshStandardMaterial({
      color: 0x111317,
      metalness: 0.4,
      roughness: 0.6
    });

    this.materials.glass = new THREE.MeshStandardMaterial({
      color: 0x080c14,
      metalness: 0.95,
      roughness: 0.05,
      transparent: true,
      opacity: 0.88
    });

    this.materials.chrome = new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      metalness: 0.95,
      roughness: 0.1
    });

    this.materials.rubber = new THREE.MeshStandardMaterial({
      color: 0x1a1a1c,
      roughness: 0.85,
      metalness: 0.1
    });

    this.materials.brakeCalipers = new THREE.MeshStandardMaterial({
      color: 0xff1122,
      metalness: 0.6,
      roughness: 0.3
    });

    this.materials.headlightLens = new THREE.MeshStandardMaterial({
      color: 0xddeeff,
      emissive: 0x00f3ff,
      emissiveIntensity: 1.2,
      roughness: 0.1
    });

    this.taillightMaterial = new THREE.MeshStandardMaterial({
      color: 0x330005,
      emissive: 0xff002b,
      emissiveIntensity: 0.8,
      roughness: 0.2
    });

    // --- 2. CHASSIS & AERODYNAMIC BODY ---
    // Lower Main Body Hull
    const mainHullGeo = new THREE.BoxGeometry(1.95, 0.42, 4.3);
    const mainHull = new THREE.Mesh(mainHullGeo, this.materials.body);
    mainHull.position.y = 0.48;
    mainHull.castShadow = true;
    mainHull.receiveShadow = true;
    this.chassisGroup.add(mainHull);

    // Front Nose Wedge (Sloping hood)
    const noseGeo = new THREE.CylinderGeometry(0.85, 0.98, 1.25, 4);
    noseGeo.rotateY(Math.PI / 4);
    noseGeo.rotateX(Math.PI / 2);
    const noseMesh = new THREE.Mesh(noseGeo, this.materials.body);
    noseMesh.position.set(0, 0.44, 2.05);
    noseMesh.scale.set(1.95, 0.48, 0.8);
    noseMesh.castShadow = true;
    this.chassisGroup.add(noseMesh);

    // Front Splitter (Carbon Fiber)
    const splitterGeo = new THREE.BoxGeometry(2.05, 0.06, 0.8);
    const splitter = new THREE.Mesh(splitterGeo, this.materials.carbon);
    splitter.position.set(0, 0.22, 2.3);
    splitter.castShadow = true;
    this.chassisGroup.add(splitter);

    // Cabin / Greenhouse (Sloping cockpit)
    const cabinGeo = new THREE.BoxGeometry(1.5, 0.52, 2.1);
    const cabin = new THREE.Mesh(cabinGeo, this.materials.glass);
    cabin.position.set(0, 0.85, -0.15);
    cabin.castShadow = true;
    this.chassisGroup.add(cabin);

    // Roof Cap
    const roofGeo = new THREE.BoxGeometry(1.4, 0.08, 1.5);
    const roof = new THREE.Mesh(roofGeo, this.materials.body);
    roof.position.set(0, 1.12, -0.2);
    roof.castShadow = true;
    this.chassisGroup.add(roof);

    // Windshield frame / pillars
    const pillarGeo = new THREE.BoxGeometry(0.08, 0.5, 0.08);
    const pillarL = new THREE.Mesh(pillarGeo, this.materials.body);
    pillarL.position.set(-0.72, 0.85, 0.65);
    pillarL.rotation.x = -0.45;
    this.chassisGroup.add(pillarL);

    const pillarR = pillarL.clone();
    pillarR.position.x = 0.72;
    this.chassisGroup.add(pillarR);

    // Side Skirts & Air Intakes
    const skirtGeo = new THREE.BoxGeometry(0.12, 0.25, 2.3);
    const skirtL = new THREE.Mesh(skirtGeo, this.materials.carbon);
    skirtL.position.set(-1.0, 0.35, 0);
    this.chassisGroup.add(skirtL);

    const skirtR = skirtL.clone();
    skirtR.position.x = 1.0;
    this.chassisGroup.add(skirtR);

    // Rear Diffuser (Carbon aerodynamic fins)
    const diffuserGeo = new THREE.BoxGeometry(1.9, 0.22, 0.5);
    const diffuser = new THREE.Mesh(diffuserGeo, this.materials.carbon);
    diffuser.position.set(0, 0.32, -2.2);
    diffuser.castShadow = true;
    this.chassisGroup.add(diffuser);

    // Rear GT Wing / Spoiler
    const wingBladeGeo = new THREE.BoxGeometry(2.1, 0.06, 0.42);
    const wingBlade = new THREE.Mesh(wingBladeGeo, this.materials.carbon);
    wingBlade.position.set(0, 1.18, -2.15);
    wingBlade.rotation.x = 0.12;
    wingBlade.castShadow = true;
    this.chassisGroup.add(wingBlade);

    // Wing Stanchions (Uprights)
    const stanchionGeo = new THREE.BoxGeometry(0.06, 0.45, 0.25);
    const stanchionL = new THREE.Mesh(stanchionGeo, this.materials.carbon);
    stanchionL.position.set(-0.65, 0.95, -2.1);
    this.chassisGroup.add(stanchionL);

    const stanchionR = stanchionL.clone();
    stanchionR.position.x = 0.65;
    this.chassisGroup.add(stanchionR);

    // --- 3. WHEELS & TIRES ---
    const wheelRadius = 0.38;
    const wheelWidth = 0.32;
    const wheelTrack = 0.98; // Lateral offset
    const wheelBaseF = 1.35; // Front Z offset
    const wheelBaseR = -1.35; // Rear Z offset

    // Create 4 Wheels
    const flData = this.createWheel(wheelRadius, wheelWidth, true);
    this.steerFL = flData.steerGroup;
    this.wheelFL = flData.wheelGroup;
    this.steerFL.position.set(-wheelTrack, wheelRadius, wheelBaseF);
    this.chassisGroup.add(this.steerFL);

    const frData = this.createWheel(wheelRadius, wheelWidth, false);
    this.steerFR = frData.steerGroup;
    this.wheelFR = frData.wheelGroup;
    this.steerFR.position.set(wheelTrack, wheelRadius, wheelBaseF);
    this.chassisGroup.add(this.steerFR);

    const rlData = this.createWheel(wheelRadius, wheelWidth, true);
    this.wheelRL = rlData.wheelGroup;
    rlData.steerGroup.position.set(-wheelTrack, wheelRadius, wheelBaseR);
    this.chassisGroup.add(rlData.steerGroup);

    const rrData = this.createWheel(wheelRadius, wheelWidth, false);
    this.wheelRR = rrData.wheelGroup;
    rrData.steerGroup.position.set(wheelTrack, wheelRadius, wheelBaseR);
    this.chassisGroup.add(rrData.steerGroup);

    // --- 4. LIGHTS & ILLUMINATION ---
    // LED Headlight strips (3D Emissive Meshes)
    const headlightGeo = new THREE.BoxGeometry(0.38, 0.08, 0.25);
    const headL = new THREE.Mesh(headlightGeo, this.materials.headlightLens);
    headL.position.set(-0.7, 0.48, 2.3);
    headL.rotation.y = -0.2;
    this.chassisGroup.add(headL);

    const headR = new THREE.Mesh(headlightGeo, this.materials.headlightLens);
    headR.position.set(0.7, 0.48, 2.3);
    headR.rotation.y = 0.2;
    this.chassisGroup.add(headR);

    // Active Headlight SpotLights (Cast real light on road)
    const spotL = new THREE.SpotLight(0x00f3ff, 2.8, 45, Math.PI / 6, 0.4, 1.2);
    spotL.position.set(-0.7, 0.5, 2.3);
    const spotTargetL = new THREE.Object3D();
    spotTargetL.position.set(-0.7, 0.2, 18);
    this.chassisGroup.add(spotL);
    this.chassisGroup.add(spotTargetL);
    spotL.target = spotTargetL;
    this.headlights.push(spotL);

    const spotR = new THREE.SpotLight(0x00f3ff, 2.8, 45, Math.PI / 6, 0.4, 1.2);
    spotR.position.set(0.7, 0.5, 2.3);
    const spotTargetR = new THREE.Object3D();
    spotTargetR.position.set(0.7, 0.2, 18);
    this.chassisGroup.add(spotR);
    this.chassisGroup.add(spotTargetR);
    spotR.target = spotTargetR;
    this.headlights.push(spotR);

    // Rear Neon Taillight Bar
    const taillightGeo = new THREE.BoxGeometry(1.7, 0.07, 0.08);
    const taillight = new THREE.Mesh(taillightGeo, this.taillightMaterial);
    taillight.position.set(0, 0.65, -2.18);
    this.chassisGroup.add(taillight);
    this.taillightMeshes.push(taillight);

    // Underglow Neon Light
    this.underglowLight = new THREE.PointLight(this.underglowColor, 3.2, 5.0, 2);
    this.underglowLight.position.set(0, 0.15, 0);
    this.chassisGroup.add(this.underglowLight);

    // Underglow ground projector disc
    const underglowDiscGeo = new THREE.PlaneGeometry(2.4, 4.4);
    const underglowDiscMat = new THREE.MeshBasicMaterial({
      color: this.underglowColor,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    this.underglowMesh = new THREE.Mesh(underglowDiscGeo, underglowDiscMat);
    this.underglowMesh.rotation.x = -Math.PI / 2;
    this.underglowMesh.position.y = 0.05;
    this.chassisGroup.add(this.underglowMesh);

    // --- 5. DUAL EXHAUST PIPES & NITRO FLAMES ---
    const exhaustGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.2, 12);
    exhaustGeo.rotateX(Math.PI / 2);
    const exL = new THREE.Mesh(exhaustGeo, this.materials.chrome);
    exL.position.set(-0.45, 0.32, -2.25);
    this.chassisGroup.add(exL);

    const exR = new THREE.Mesh(exhaustGeo, this.materials.chrome);
    exR.position.set(0.45, 0.32, -2.25);
    this.chassisGroup.add(exR);

    // Nitro Jet Flames
    const flameGeo = new THREE.ConeGeometry(0.12, 0.75, 12);
    flameGeo.rotateX(-Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending
    });

    this.flameLeft = new THREE.Mesh(flameGeo, flameMat);
    this.flameLeft.position.set(-0.45, 0.32, -2.7);
    this.chassisGroup.add(this.flameLeft);

    this.flameRight = new THREE.Mesh(flameGeo, flameMat.clone());
    this.flameRight.position.set(0.45, 0.32, -2.7);
    this.chassisGroup.add(this.flameRight);

    this.flameLight = new THREE.PointLight(0x00f3ff, 0, 5);
    this.flameLight.position.set(0, 0.32, -2.8);
    this.chassisGroup.add(this.flameLight);
  }

  createWheel(radius, width, isLeft) {
    const steerGroup = new THREE.Group();
    const wheelGroup = new THREE.Group();
    steerGroup.add(wheelGroup);

    // Tire Rubber
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const tire = new THREE.Mesh(tireGeo, this.materials.rubber);
    tire.castShadow = true;
    wheelGroup.add(tire);

    // Alloy Rim
    const rimGeo = new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, width * 1.02, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rim = new THREE.Mesh(rimGeo, this.materials.chrome);
    wheelGroup.add(rim);

    // Rim Spokes (5-Star Pattern)
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5;
      const spokeGeo = new THREE.BoxGeometry(width * 1.05, radius * 0.65, 0.05);
      const spoke = new THREE.Mesh(spokeGeo, this.materials.chrome);
      spoke.position.y = Math.cos(angle) * (radius * 0.32);
      spoke.position.z = Math.sin(angle) * (radius * 0.32);
      spoke.rotation.x = -angle;
      wheelGroup.add(spoke);
    }

    // Sport Brake Caliper
    const caliperGeo = new THREE.BoxGeometry(width * 0.6, 0.14, 0.18);
    const caliper = new THREE.Mesh(caliperGeo, this.materials.brakeCalipers);
    caliper.position.set(isLeft ? -0.06 : 0.06, radius * 0.45, 0);
    steerGroup.add(caliper); // Doesn't rotate with wheel

    return { steerGroup, wheelGroup };
  }

  setPrimaryColor(hex) {
    this.primaryColor = hex;
    if (this.materials.body) {
      this.materials.body.color.setHex(hex);
    }
  }

  setUnderglowColor(hex) {
    this.underglowColor = hex;
    if (this.underglowLight) {
      this.underglowLight.color.setHex(hex);
    }
    if (this.underglowMesh) {
      this.underglowMesh.material.color.setHex(hex);
    }
  }

  update(dt, speed, steerAngle, isBraking, isReversing, isNitro, throttle) {
    // 1. Wheel Rotation (spin along X axis)
    const angularSpeed = (speed / 0.38) * dt;
    if (this.wheelFL) this.wheelFL.rotation.x += angularSpeed;
    if (this.wheelFR) this.wheelFR.rotation.x += angularSpeed;
    if (this.wheelRL) this.wheelRL.rotation.x += angularSpeed;
    if (this.wheelRR) this.wheelRR.rotation.x += angularSpeed;

    // 2. Front Wheel Steering Angle
    if (this.steerFL) this.steerFL.rotation.y = steerAngle;
    if (this.steerFR) this.steerFR.rotation.y = steerAngle;

    // 3. Taillight / Brake light brightness
    if (this.taillightMaterial) {
      if (isBraking || isReversing) {
        this.taillightMaterial.emissive.setHex(0xff0022);
        this.taillightMaterial.emissiveIntensity = 3.2;
      } else {
        this.taillightMaterial.emissive.setHex(0xff002b);
        this.taillightMaterial.emissiveIntensity = 0.8;
      }
    }

    // 4. Nitro Flames
    if (this.flameLeft && this.flameRight && this.flameLight) {
      if (isNitro && throttle > 0) {
        const flicker = 0.85 + Math.random() * 0.35;
        this.flameLeft.material.opacity = 0.95;
        this.flameRight.material.opacity = 0.95;
        this.flameLeft.scale.set(flicker, 1.2 * flicker, flicker);
        this.flameRight.scale.set(flicker, 1.2 * flicker, flicker);
        this.flameLight.intensity = 3.5 * flicker;
      } else if (throttle > 0.8 && speed > 10) {
        // Minor exhaust pop
        const pop = Math.random() > 0.7 ? 0.35 : 0;
        this.flameLeft.material.opacity = pop;
        this.flameRight.material.opacity = pop;
        this.flameLeft.scale.set(0.6, 0.4, 0.6);
        this.flameRight.scale.set(0.6, 0.4, 0.6);
        this.flameLight.intensity = pop * 1.5;
      } else {
        this.flameLeft.material.opacity = 0;
        this.flameRight.material.opacity = 0;
        this.flameLight.intensity = 0;
      }
    }

    // 5. Dynamic Suspension Roll & Pitch (Chassis Tilt)
    // Lateral roll during turning
    const targetRoll = -steerAngle * (speed / 40) * 0.12;
    // Longitudinal pitch during acceleration/braking
    let targetPitch = 0;
    if (isBraking) targetPitch = -0.06;
    else if (throttle > 0) targetPitch = 0.04 * (isNitro ? 1.6 : 1.0);

    this.chassisGroup.rotation.z += (targetRoll - this.chassisGroup.rotation.z) * 8 * dt;
    this.chassisGroup.rotation.x += (targetPitch - this.chassisGroup.rotation.x) * 8 * dt;
  }
}

window.SuperCar = SuperCar;
