import * as THREE from 'three';

export class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
    this.targetNPC = null;

    this.spawnTownResidents();
  }

  spawnTownResidents() {
    const residentsData = [
      {
        name: "Elena G.",
        trait: "Residente de Mystic Falls • Sem Verbena",
        speech: "Eu estava a caminho de casa... mas essa névoa em Mystic Falls parece diferente esta noite.",
        hasVervain: false,
        pos: new THREE.Vector3(-14, 0, 12),
        shirtColor: 0x991b1b, // Dark red jacket
        pantsColor: 0x1e293b,
        hairColor: 0x271911,
        patrolRadius: 8
      },
      {
        name: "Guarda do Conselho dos Fundadores",
        trait: "Membro do Conselho • ⚠️ PORTA VERBENA",
        speech: "Identifique-se! O Conselho dos Fundadores está em patrulha noturna após relatos de 'ataques de animais'.",
        hasVervain: true,
        pos: new THREE.Vector3(12, 0, -18),
        shirtColor: 0x1e3a5f, // Deputy blue
        pantsColor: 0x0f172a,
        hairColor: 0x334155,
        patrolRadius: 15
      },
      {
        name: "Cidadão Noturno",
        trait: "Morador Local • Sem Defesas",
        speech: "O Mystic Grill acabou de fechar... adoro caminhar pela praça quando a cidade está vazia.",
        hasVervain: false,
        pos: new THREE.Vector3(-6, 0, -8),
        shirtColor: 0x065f46, // Green sweater
        pantsColor: 0x334155,
        hairColor: 0x451a03,
        patrolRadius: 10
      },
      {
        name: "Garçonete do Mystic Grill",
        trait: "Trabalhadora Local • Sem Defesas",
        speech: "Tive um turno longo limpando as mesas do Mystic Grill... ouvi dizer que os irmãos Salvatore estão na cidade.",
        hasVervain: false,
        pos: new THREE.Vector3(-32, 0.8, 12),
        shirtColor: 0xd97706, // Amber Grill apron
        pantsColor: 0x18181b,
        hairColor: 0xd97706,
        patrolRadius: 4
      },
      {
        name: "Turista Curioso",
        trait: "Visitante • Sem Defesas",
        speech: "Esta cidade tem uma história fascinante... mas sinto como se estivesse sendo observado das sombras.",
        hasVervain: false,
        pos: new THREE.Vector3(20, 0, 16),
        shirtColor: 0x475569,
        pantsColor: 0x1e293b,
        hairColor: 0x18181b,
        patrolRadius: 12
      }
    ];

    residentsData.forEach(data => {
      this.createNPC(data);
    });
  }

  createNPC(data) {
    const group = new THREE.Group();
    group.position.copy(data.pos);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfbd2b8, roughness: 0.8 });
    const shirtMat = new THREE.MeshStandardMaterial({ color: data.shirtColor, roughness: 0.7 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: data.pantsColor, roughness: 0.8 });
    const hairMat = new THREE.MeshStandardMaterial({ color: data.hairColor, roughness: 0.9 });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.4), shirtMat);
    torso.position.y = 1.35;
    torso.castShadow = true;
    group.add(torso);

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.38), skinMat);
    head.position.y = 2.05;
    head.castShadow = true;
    group.add(head);

    // Hair
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), hairMat);
    hair.position.set(0, 2.22, -0.02);
    group.add(hair);

    // Arms
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.85, 0.2), shirtMat);
    armL.position.set(-0.48, 1.35, 0);
    armL.castShadow = true;
    group.add(armL);

    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.85, 0.2), shirtMat);
    armR.position.set(0.48, 1.35, 0);
    armR.castShadow = true;
    group.add(armR);

    // Legs
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.85, 0.26), pantsMat);
    legL.position.set(-0.22, 0.45, 0);
    legL.castShadow = true;
    group.add(legL);

    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.85, 0.26), pantsMat);
    legR.position.set(0.22, 0.45, 0);
    legR.castShadow = true;
    group.add(legR);

    // Pulsing Heart Mesh (visible through walls during Vampire Senses [V]!)
    const heartGeo = new THREE.SphereGeometry(0.18, 12, 12);
    const heartMat = new THREE.MeshBasicMaterial({
      color: 0xff0033,
      transparent: true,
      opacity: 0,
      depthTest: false // Render through walls when active!
    });
    const heart = new THREE.Mesh(heartGeo, heartMat);
    heart.position.set(0, 1.45, 0);
    group.add(heart);

    // Vervain Protection indicator (Subtle purple talisman if carrying vervain)
    let vervainMesh = null;
    if (data.hasVervain) {
      const vGeo = new THREE.OctahedronGeometry(0.08);
      const vMat = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
      vervainMesh = new THREE.Mesh(vGeo, vMat);
      vervainMesh.position.set(0, 1.7, 0.22);
      group.add(vervainMesh);
    }

    // Hypnotic / Compelled Crown Halo (appears when compelled)
    const haloGeo = new THREE.RingGeometry(0.3, 0.38, 16);
    haloGeo.rotateX(Math.PI / 2);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(0, 2.5, 0);
    group.add(halo);

    this.scene.add(group);

    const npcObj = {
      mesh: group,
      data: data,
      heart: heart,
      halo: halo,
      armL: armL,
      armR: armR,
      legL: legL,
      legR: legR,
      state: 'PATROL', // PATROL, IDLE, COMPELLED, FED_ON, PANICKED
      origin: data.pos.clone(),
      targetPos: data.pos.clone(),
      patrolTimer: Math.random() * 4,
      walkCycle: Math.random() * 10,
      compelledTimer: 0,
      heartBeatPhase: Math.random() * Math.PI * 2
    };

    this.npcs.push(npcObj);
  }

  setVampireSenses(active) {
    this.npcs.forEach(npc => {
      if (active) {
        npc.heart.material.opacity = 0.85;
      } else {
        npc.heart.material.opacity = 0;
      }
    });
  }

  update(delta, playerPos) {
    let closestNPC = null;
    let closestDistSq = Infinity;
    const interactRangeSq = 4.2 * 4.2;

    this.npcs.forEach(npc => {
      // Animate heart pulsation (lub-dub pulse)
      npc.heartBeatPhase += delta * 4.5;
      const pulseScale = 1.0 + Math.max(0, Math.sin(npc.heartBeatPhase)) * 0.45;
      npc.heart.scale.set(pulseScale, pulseScale, pulseScale);

      // NPC state machine
      if (npc.state === 'COMPELLED') {
        npc.compelledTimer -= delta;
        npc.halo.rotation.z += delta * 2;
        npc.halo.material.opacity = 0.85;

        // Freeze in trance
        npc.armL.rotation.x = 0;
        npc.armR.rotation.x = 0;
        npc.legL.rotation.x = 0;
        npc.legR.rotation.x = 0;

        if (npc.compelledTimer <= 0) {
          npc.state = 'IDLE';
          npc.halo.material.opacity = 0;
        }
      } else if (npc.state === 'PATROL') {
        npc.patrolTimer -= delta;
        if (npc.patrolTimer <= 0) {
          // Pick new random point within patrol radius
          const angle = Math.random() * Math.PI * 2;
          const dist = Math.random() * npc.data.patrolRadius;
          npc.targetPos.set(
            npc.origin.x + Math.cos(angle) * dist,
            npc.origin.y,
            npc.origin.z + Math.sin(angle) * dist
          );
          npc.patrolTimer = 4.0 + Math.random() * 6.0;
        }

        // Move towards target
        const toTarget = npc.targetPos.clone().sub(npc.mesh.position);
        toTarget.y = 0;
        const distToTarget = toTarget.length();

        if (distToTarget > 0.4) {
          toTarget.normalize();
          npc.mesh.position.add(toTarget.clone().multiplyScalar(delta * 2.2));

          // Look towards movement
          const angle = Math.atan2(toTarget.x, toTarget.z);
          npc.mesh.rotation.y = angle;

          // Walk limb animation
          npc.walkCycle += delta * 6;
          const swing = Math.sin(npc.walkCycle) * 0.4;
          npc.armL.rotation.x = swing;
          npc.armR.rotation.x = -swing;
          npc.legL.rotation.x = -swing;
          npc.legR.rotation.x = swing;
        }
      }

      // Check proximity to player
      const dSq = npc.mesh.position.distanceToSquared(playerPos);
      if (dSq < interactRangeSq && dSq < closestDistSq) {
        closestDistSq = dSq;
        closestNPC = npc;
      }
    });

    this.targetNPC = closestNPC;
  }

  getTargetNPC() {
    return this.targetNPC;
  }
}
