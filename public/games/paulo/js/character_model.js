// js/character_model.js - 3D Voxel Marvel Character Model with Hierarchical Animations
import * as THREE from '../libs/three.module.js';

export class VoxelCharacter {
  constructor(heroId = 'ironman', skinManager) {
    this.heroId = heroId;
    this.skinManager = skinManager;

    this.group = new THREE.Group();
    this.walkTimer = 0;
    this.attackProgress = 0;

    this.initModel();
    this.applySkin(heroId);
  }

  initModel() {
    // 1. Torso Group
    this.torsoGroup = new THREE.Group();
    this.torsoGroup.position.set(0, 0.82, 0);
    this.group.add(this.torsoGroup);

    const torsoGeo = new THREE.BoxGeometry(0.5, 0.68, 0.28);
    this.torsoMesh = new THREE.Mesh(torsoGeo, new THREE.MeshLambertMaterial());
    this.torsoMesh.castShadow = true;
    this.torsoGroup.add(this.torsoMesh);

    // 2. Head Group (Pivots at neck)
    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.38, 0);
    this.torsoGroup.add(this.headGroup);

    const headGeo = new THREE.BoxGeometry(0.48, 0.48, 0.48);
    this.headMesh = new THREE.Mesh(headGeo, new THREE.MeshLambertMaterial());
    this.headMesh.position.set(0, 0.24, 0);
    this.headMesh.castShadow = true;
    this.headGroup.add(this.headMesh);

    // 3. Right Arm Group (Pivots at shoulder)
    this.rightArmGroup = new THREE.Group();
    this.rightArmGroup.position.set(0.36, 0.3, 0);
    this.torsoGroup.add(this.rightArmGroup);

    const armGeo = new THREE.BoxGeometry(0.22, 0.65, 0.22);
    this.rightArmMesh = new THREE.Mesh(armGeo, new THREE.MeshLambertMaterial());
    this.rightArmMesh.position.set(0, -0.28, 0);
    this.rightArmMesh.castShadow = true;
    this.rightArmGroup.add(this.rightArmMesh);

    // 4. Left Arm Group (Pivots at shoulder)
    this.leftArmGroup = new THREE.Group();
    this.leftArmGroup.position.set(-0.36, 0.3, 0);
    this.torsoGroup.add(this.leftArmGroup);

    this.leftArmMesh = new THREE.Mesh(armGeo, new THREE.MeshLambertMaterial());
    this.leftArmMesh.position.set(0, -0.28, 0);
    this.leftArmMesh.castShadow = true;
    this.leftArmGroup.add(this.leftArmMesh);

    // 5. Right Leg Group (Pivots at hip)
    this.rightLegGroup = new THREE.Group();
    this.rightLegGroup.position.set(0.14, 0.48, 0);
    this.group.add(this.rightLegGroup);

    const legGeo = new THREE.BoxGeometry(0.22, 0.72, 0.22);
    this.rightLegMesh = new THREE.Mesh(legGeo, new THREE.MeshLambertMaterial());
    this.rightLegMesh.position.set(0, -0.36, 0);
    this.rightLegMesh.castShadow = true;
    this.rightLegGroup.add(this.rightLegMesh);

    // 6. Left Leg Group (Pivots at hip)
    this.leftLegGroup = new THREE.Group();
    this.leftLegGroup.position.set(-0.14, 0.48, 0);
    this.group.add(this.leftLegGroup);

    this.leftLegMesh = new THREE.Mesh(legGeo, new THREE.MeshLambertMaterial());
    this.leftLegMesh.position.set(0, -0.36, 0);
    this.leftLegMesh.castShadow = true;
    this.leftLegGroup.add(this.leftLegMesh);

    // 7. Hero Accessories & Props
    this.initHeroProps();
  }

  initHeroProps() {
    this.propsGroup = new THREE.Group();
    this.group.add(this.propsGroup);

    // A. Captain America Vibranium Shield
    const shieldGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.04, 16);
    const shieldMat = new THREE.MeshLambertMaterial({ color: 0x1565c0 });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.shieldMesh.rotation.z = Math.PI / 2;
    this.shieldMesh.position.set(-0.16, -0.2, 0);
    this.shieldMesh.visible = false;
    this.leftArmGroup.add(this.shieldMesh);

    // B. Thor Mjolnir Hammer
    const hammerHeadGeo = new THREE.BoxGeometry(0.18, 0.14, 0.26);
    const hammerHandleGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.35, 8);
    const hammerMat = new THREE.MeshLambertMaterial({ color: 0x90a4ae });
    const handleMat = new THREE.MeshLambertMaterial({ color: 0x5d4037 });

    this.hammerGroup = new THREE.Group();
    const hHead = new THREE.Mesh(hammerHeadGeo, hammerMat);
    const hHandle = new THREE.Mesh(hammerHandleGeo, handleMat);
    hHead.position.set(0, -0.28, 0.15);
    hHandle.position.set(0, -0.28, 0);
    hHandle.rotation.x = Math.PI / 2;
    this.hammerGroup.add(hHead);
    this.hammerGroup.add(hHandle);
    this.hammerGroup.visible = false;
    this.rightArmGroup.add(this.hammerGroup);

    // C. Wolverine Adamantium Claws
    this.clawsGroup = new THREE.Group();
    const clawGeo = new THREE.BoxGeometry(0.015, 0.02, 0.25);
    const clawMat = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
    for (let c = -1; c <= 1; c++) {
      const cMesh = new THREE.Mesh(clawGeo, clawMat);
      cMesh.position.set(c * 0.05, -0.32, 0.16);
      this.clawsGroup.add(cMesh);
    }
    this.clawsGroup.visible = false;
    this.rightArmGroup.add(this.clawsGroup);

    // D. Loki Chitauri Scepter
    this.scepterGroup = new THREE.Group();
    const scepterShaftGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.75, 8);
    const scepterMat = new THREE.MeshLambertMaterial({ color: 0xffd54f }); // Gold
    const scepterBladeMat = new THREE.MeshLambertMaterial({ color: 0xeeeeee }); // Silver blade
    const scepterGemMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff }); // Glowing Mind Stone

    const shaft = new THREE.Mesh(scepterShaftGeo, scepterMat);
    shaft.position.set(0, -0.15, 0);
    shaft.rotation.x = Math.PI / 2;

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.22), scepterBladeMat);
    blade.position.set(0, -0.15, 0.42);

    const gem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), scepterGemMat);
    gem.position.set(0, -0.15, 0.35);

    this.scepterGroup.add(shaft);
    this.scepterGroup.add(blade);
    this.scepterGroup.add(gem);
    this.scepterGroup.visible = false;
    this.rightArmGroup.add(this.scepterGroup);

    // E. Duende Verde (Green Goblin) Glider
    this.gliderGroup = new THREE.Group();
    const gliderWingGeo = new THREE.BoxGeometry(1.2, 0.06, 0.5);
    const gliderMat = new THREE.MeshLambertMaterial({ color: 0x37474f });
    const gliderWing = new THREE.Mesh(gliderWingGeo, gliderMat);

    const thrusterGeo = new THREE.CylinderGeometry(0.06, 0.08, 0.2, 8);
    const thrusterMat = new THREE.MeshBasicMaterial({ color: 0xff3d00 });
    const thrusterL = new THREE.Mesh(thrusterGeo, thrusterMat);
    thrusterL.position.set(-0.35, -0.05, -0.22);
    thrusterL.rotation.x = Math.PI / 2;

    const thrusterR = new THREE.Mesh(thrusterGeo, thrusterMat);
    thrusterR.position.set(0.35, -0.05, -0.22);
    thrusterR.rotation.x = Math.PI / 2;

    this.gliderGroup.add(gliderWing);
    this.gliderGroup.add(thrusterL);
    this.gliderGroup.add(thrusterR);
    this.gliderGroup.position.set(0, -0.25, 0);
    this.gliderGroup.visible = false;
    this.group.add(this.gliderGroup);
  }

  buildHeadBackMaterial(headTex) {
    // Sample top hair/helmet rows of head texture so back/sides/top of head show hair/helmet instead of eyes!
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d');
    if (headTex && headTex.image) {
      // Stretch top 4 rows (hair/helmet) across the entire back/top/side of the head
      ctx.drawImage(headTex.image, 0, 0, 16, 4, 0, 0, 16, 16);
    } else {
      ctx.fillStyle = '#3e2723';
      ctx.fillRect(0, 0, 16, 16);
    }
    const backTex = new THREE.CanvasTexture(c);
    backTex.magFilter = THREE.NearestFilter;
    backTex.minFilter = THREE.NearestFilter;
    return new THREE.MeshLambertMaterial({ map: backTex });
  }

  applySkin(heroId) {
    this.heroId = heroId;
    const textures = this.skinManager.textures[heroId];
    if (!textures) return;

    const faceMat = new THREE.MeshLambertMaterial({ map: textures.head });
    const hairMat = this.buildHeadBackMaterial(textures.head);
    // BoxGeometry material order: [+X left, -X right, +Y top, -Y bottom, +Z FRONT FACE, -Z BACK OF HEAD]
    this.headMesh.material = [hairMat, hairMat, hairMat, hairMat, faceMat, hairMat];
    this.torsoMesh.material = new THREE.MeshLambertMaterial({ map: textures.torso });
    this.rightArmMesh.material = new THREE.MeshLambertMaterial({ map: textures.arm });
    this.leftArmMesh.material = new THREE.MeshLambertMaterial({ map: textures.arm });
    this.rightLegMesh.material = new THREE.MeshLambertMaterial({ map: textures.leg });
    this.leftLegMesh.material = new THREE.MeshLambertMaterial({ map: textures.leg });

    // Show/Hide Props
    this.shieldMesh.visible = (heroId === 'captain');
    this.hammerGroup.visible = (heroId === 'thor');
    this.clawsGroup.visible = (heroId === 'wolverine');
    this.scepterGroup.visible = (heroId === 'loki');
    this.gliderGroup.visible = (heroId === 'goblin');

    // Scale adjustments for Hulk, Thanos and Venom
    if (heroId === 'hulk') {
      this.group.scale.set(1.25, 1.25, 1.25);
    } else if (heroId === 'thanos') {
      this.group.scale.set(1.18, 1.18, 1.18);
    } else if (heroId === 'venom') {
      this.group.scale.set(1.2, 1.2, 1.2);
    } else {
      this.group.scale.set(1.0, 1.0, 1.0);
    }
  }

  triggerAttack() {
    this.attackProgress = 1.0;
  }

  // Update walk and action animations
  updateAnimation(delta, isMoving, isRunning, isFlying, headPitch = 0, headYaw = 0) {
    // 1. Head rotation
    this.headGroup.rotation.x = headPitch;
    this.headGroup.rotation.y = headYaw * 0.5;

    // 2. Attack swing
    if (this.attackProgress > 0) {
      this.attackProgress -= delta * 5.0;
      if (this.attackProgress < 0) this.attackProgress = 0;
    }
    const attackSwing = Math.sin(this.attackProgress * Math.PI) * 1.2;

    // 3. Movement Animation
    if (isFlying) {
      // Iron Man / Superman flight pose
      this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0.45, delta * 8);
      this.rightArmGroup.rotation.x = -0.3;
      this.leftArmGroup.rotation.x = -0.3;
      this.rightArmGroup.rotation.z = -0.15;
      this.leftArmGroup.rotation.z = 0.15;
      this.rightLegGroup.rotation.x = 0.2;
      this.leftLegGroup.rotation.x = 0.2;
      this.rightLegGroup.rotation.z = -0.05;
      this.leftLegGroup.rotation.z = 0.05;
    } else if (isMoving) {
      this.walkTimer += delta * (isRunning ? 14 : 9);
      const legAngle = Math.sin(this.walkTimer) * (isRunning ? 0.8 : 0.55);
      const armAngle = Math.cos(this.walkTimer) * (isRunning ? 0.8 : 0.55);

      this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0.08, delta * 6);
      this.rightLegGroup.rotation.x = legAngle;
      this.leftLegGroup.rotation.x = -legAngle;

      this.rightArmGroup.rotation.x = -armAngle - attackSwing;
      this.leftArmGroup.rotation.x = armAngle;
      this.rightArmGroup.rotation.z = 0;
      this.leftArmGroup.rotation.z = 0;
    } else {
      // Idle Breathing
      this.walkTimer += delta * 2.0;
      const breath = Math.sin(this.walkTimer) * 0.02;

      this.torsoGroup.rotation.x = THREE.MathUtils.lerp(this.torsoGroup.rotation.x, 0, delta * 6);
      this.torsoGroup.position.y = 0.82 + breath;

      this.rightLegGroup.rotation.x = 0;
      this.leftLegGroup.rotation.x = 0;

      this.rightArmGroup.rotation.x = -attackSwing;
      this.leftArmGroup.rotation.x = 0;
      this.rightArmGroup.rotation.z = 0.05 + breath;
      this.leftArmGroup.rotation.z = -0.05 - breath;
    }
  }
}
