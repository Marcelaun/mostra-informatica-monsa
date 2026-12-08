/**
 * Superbike GP - 3D Race Track & Environment Generator
 * Circuito GP completo com asfalto, zebras, guardrails, arquibancadas e ambiente 3D
 */
class TrackGenerator {
  constructor(scene) {
    this.scene = scene;
    this.trackWidth = 14.0; // 14 metros de largura
    this.trackLength = 0;
    this.curve = null;
    this.sampledPoints = [];
    this.numSamples = 400;

    this.trackMesh = null;
    this.sceneryGroup = new THREE.Group();
    this.scene.add(this.sceneryGroup);

    this.buildCircuit();
  }

  buildCircuit() {
    // 1. Definir pontos de controle do circuito Grand Prix (loop fechado)
    // Curvas rápidas, chicanes técnicas, elevações e reta longa de largada
    const controlPoints = [
      new THREE.Vector3(0, 0, 0),         // Reta Principal / Largada
      new THREE.Vector3(0, 0, 150),       // Fim da Reta Principal
      new THREE.Vector3(30, 1, 230),      // Entrada Curva 1 (Direita rápida)
      new THREE.Vector3(90, 2, 280),      // Apogeu Curva 1
      new THREE.Vector3(160, 3, 270),     // Saída Curva 1
      new THREE.Vector3(220, 2, 200),     // Curva 2 (Hairpin técnico)
      new THREE.Vector3(240, 1, 140),     // Descida Curva 2
      new THREE.Vector3(210, 0, 80),      // Transição para os Esses
      new THREE.Vector3(160, 0.5, 20),    // Esse 1 (Esquerda)
      new THREE.Vector3(180, 1, -50),     // Esse 2 (Direita)
      new THREE.Vector3(160, 1.5, -120),  // Reta Secundária (Subida)
      new THREE.Vector3(140, 2, -200),    // Topo da Colina
      new THREE.Vector3(80, 1.5, -280),   // Curva da Ferradura (Longo raio)
      new THREE.Vector3(0, 1, -330),      // Apogeu Ferradura
      new THREE.Vector3(-90, 0.5, -310),  // Saída Ferradura
      new THREE.Vector3(-160, 0, -240),   // Chicane de Baixa Velocidade
      new THREE.Vector3(-140, 0, -180),   // Chicane Inversão
      new THREE.Vector3(-180, 0, -100),   // Curva da Vitória (Esquerda de alta)
      new THREE.Vector3(-150, 0, 0),      // Parabólica de entrada da reta
      new THREE.Vector3(-80, 0, -30),     // Alinhamento final
      new THREE.Vector3(-20, 0, -50),     // Entrada na Reta Principal
    ];

    this.curve = new THREE.CatmullRomCurve3(controlPoints, true, 'centripetal', 0.5);
    this.trackLength = this.curve.getLength();

    // Amostragem de pontos para consultas rápidas
    this.sampledPoints = [];
    for (let i = 0; i < this.numSamples; i++) {
      const u = i / this.numSamples;
      const pt = this.curve.getPointAt(u);
      const tangent = this.curve.getTangentAt(u).normalize();
      const normal = new THREE.Vector3(0, 1, 0);
      const binormal = new THREE.Vector3().crossVectors(tangent, normal).normalize();
      const heading = Math.atan2(tangent.x, tangent.z);

      this.sampledPoints.push({
        progress: u,
        point: pt,
        tangent: tangent,
        binormal: binormal,
        heading: heading
      });
    }

    // 2. Criar Geometria da Pista (Asfalto e Zebras)
    this.createTrackMesh();

    // 3. Criar Decorações e Elementos de Pista
    this.createStartFinishGantry();
    this.createGuardrailsAndTires();
    this.createGrandstands();
    this.createBillboards();
    this.createTerrainAndTrees();
  }

  createTrackMesh() {
    const segments = this.numSamples;
    const halfW = this.trackWidth * 0.5;
    const curbW = 1.4; // Largura da zebra externa

    // Asfalto Central
    const roadVerts = [];
    const roadUVs = [];
    const roadIndices = [];

    // Zebras (Kerbs) Esquerda e Direita
    const curbVerts = [];
    const curbUVs = [];
    const curbIndices = [];

    for (let i = 0; i <= segments; i++) {
      const u = (i % segments) / segments;
      const sample = this.sampledPoints[i % segments];
      const p = sample.point;
      const b = sample.binormal;

      // Pontos do Asfalto (Esquerda e Direita)
      const pLeft = p.clone().addScaledVector(b, -halfW);
      const pRight = p.clone().addScaledVector(b, halfW);

      roadVerts.push(pLeft.x, pLeft.y + 0.02, pLeft.z);
      roadVerts.push(pRight.x, pRight.y + 0.02, pRight.z);

      roadUVs.push(0, (i / segments) * 80);
      roadUVs.push(1, (i / segments) * 80);

      // Pontos das Zebras (Curb)
      const cLeftOuter = p.clone().addScaledVector(b, -(halfW + curbW));
      const cRightOuter = p.clone().addScaledVector(b, halfW + curbW);

      curbVerts.push(cLeftOuter.x, cLeftOuter.y + 0.08, cLeftOuter.z);
      curbVerts.push(pLeft.x, pLeft.y + 0.04, pLeft.z);
      curbVerts.push(pRight.x, pRight.y + 0.04, pRight.z);
      curbVerts.push(cRightOuter.x, cRightOuter.y + 0.08, cRightOuter.z);

      const curbV = (i / segments) * 160;
      curbUVs.push(0, curbV);
      curbUVs.push(1, curbV);
      curbUVs.push(0, curbV);
      curbUVs.push(1, curbV);

      if (i < segments) {
        // Índices do Asfalto
        const rBase = i * 2;
        roadIndices.push(rBase, rBase + 1, rBase + 2);
        roadIndices.push(rBase + 1, rBase + 3, rBase + 2);

        // Índices das Zebras (Esquerda e Direita)
        const cBase = i * 4;
        // Zebra Esquerda
        curbIndices.push(cBase, cBase + 1, cBase + 4);
        curbIndices.push(cBase + 1, cBase + 5, cBase + 4);
        // Zebra Direita
        curbIndices.push(cBase + 2, cBase + 3, cBase + 6);
        curbIndices.push(cBase + 3, cBase + 7, cBase + 6);
      }
    }

    // Geometria Asfalto
    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUVs, 2));
    roadGeo.setIndex(roadIndices);
    roadGeo.computeVertexNormals();

    // Textura de Asfalto Procedural com Linhas
    const roadCanvas = document.createElement('canvas');
    roadCanvas.width = 512;
    roadCanvas.height = 512;
    const ctx = roadCanvas.getContext('2d');

    // Fundo asfalto escuro com granulado
    ctx.fillStyle = '#1c1f26';
    ctx.fillRect(0, 0, 512, 512);

    for (let p = 0; p < 8000; p++) {
      ctx.fillStyle = Math.random() > 0.5 ? '#15171d' : '#252933';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    // Linhas contínuas brancas nas bordas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, 0, 16, 512);
    ctx.fillRect(486, 0, 16, 512);

    // Linha tracejada amarela/branca no centro
    ctx.fillStyle = '#ffffff';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(250, y, 12, 36);
    }

    const roadTex = new THREE.CanvasTexture(roadCanvas);
    roadTex.wrapS = THREE.RepeatWrapping;
    roadTex.wrapT = THREE.RepeatWrapping;
    roadTex.repeat.set(1, 1);

    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      roughness: 0.85,
      metalness: 0.1
    });

    this.trackMesh = new THREE.Mesh(roadGeo, roadMat);
    this.trackMesh.receiveShadow = true;
    this.sceneryGroup.add(this.trackMesh);

    // Textura das Zebras (Vermelho e Branco alternados)
    const curbCanvas = document.createElement('canvas');
    curbCanvas.width = 128;
    curbCanvas.height = 128;
    const curbCtx = curbCanvas.getContext('2d');
    curbCtx.fillStyle = '#ff1e27';
    curbCtx.fillRect(0, 0, 128, 64);
    curbCtx.fillStyle = '#ffffff';
    curbCtx.fillRect(0, 64, 128, 64);

    const curbTex = new THREE.CanvasTexture(curbCanvas);
    curbTex.wrapS = THREE.RepeatWrapping;
    curbTex.wrapT = THREE.RepeatWrapping;

    const curbGeo = new THREE.BufferGeometry();
    curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbVerts, 3));
    curbGeo.setAttribute('uv', new THREE.Float32BufferAttribute(curbUVs, 2));
    curbGeo.setIndex(curbIndices);
    curbGeo.computeVertexNormals();

    const curbMat = new THREE.MeshStandardMaterial({
      map: curbTex,
      roughness: 0.7,
      metalness: 0.1
    });

    const kerbMesh = new THREE.Mesh(curbGeo, curbMat);
    kerbMesh.receiveShadow = true;
    this.sceneryGroup.add(kerbMesh);
  }

  createStartFinishGantry() {
    // Pórtico metálico da Linha de Chegada / Largada
    const gantry = new THREE.Group();
    const pStart = this.sampledPoints[0];
    const b = pStart.binormal;
    const t = pStart.tangent;

    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x222630, metalness: 0.8, roughness: 0.2 });
    const bannerMat = new THREE.MeshStandardMaterial({ color: 0x05070a, metalness: 0.5, roughness: 0.3 });

    // Pilar Esquerdo
    const pillarGeo = new THREE.BoxGeometry(0.8, 8.5, 0.8);
    const pLeft = new THREE.Mesh(pillarGeo, pillarMat);
    const posL = pStart.point.clone().addScaledVector(b, -(this.trackWidth * 0.5 + 2.5));
    pLeft.position.set(posL.x, 4.25, posL.z);
    gantry.add(pLeft);

    // Pilar Direito
    const pRight = new THREE.Mesh(pillarGeo, pillarMat);
    const posR = pStart.point.clone().addScaledVector(b, (this.trackWidth * 0.5 + 2.5));
    pRight.position.set(posR.x, 4.25, posR.z);
    gantry.add(pRight);

    // Viga Superior
    const beamGeo = new THREE.BoxGeometry(this.trackWidth + 6.0, 1.6, 1.2);
    const beam = new THREE.Mesh(beamGeo, bannerMat);
    beam.position.set(pStart.point.x, 7.8, pStart.point.z);
    beam.rotation.y = pStart.heading + Math.PI / 2;
    gantry.add(beam);

    // Placa de Banner do Pórtico
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ff1e27';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏁 SUPERBIKE GP 🏁', 256, 64);

    const bannerTex = new THREE.CanvasTexture(canvas);
    const bannerMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(this.trackWidth + 5.0, 1.4),
      new THREE.MeshBasicMaterial({ map: bannerTex })
    );
    bannerMesh.position.set(pStart.point.x, 7.8, pStart.point.z);
    bannerMesh.rotation.y = pStart.heading;
    gantry.add(bannerMesh);

    // Linha de Chegada Quadriculada no Asfalto
    const finishCanvas = document.createElement('canvas');
    finishCanvas.width = 256;
    finishCanvas.height = 64;
    const fCtx = finishCanvas.getContext('2d');
    for (let x = 0; x < 256; x += 32) {
      for (let y = 0; y < 64; y += 32) {
        fCtx.fillStyle = (x / 32 + y / 32) % 2 === 0 ? '#ffffff' : '#111111';
        fCtx.fillRect(x, y, 32, 32);
      }
    }
    const finishTex = new THREE.CanvasTexture(finishCanvas);
    const finishLineMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(this.trackWidth, 3.0),
      new THREE.MeshStandardMaterial({ map: finishTex, roughness: 0.5 })
    );
    finishLineMesh.position.set(pStart.point.x, pStart.point.y + 0.04, pStart.point.z);
    finishLineMesh.rotation.x = -Math.PI / 2;
    finishLineMesh.rotation.z = -pStart.heading;
    gantry.add(finishLineMesh);

    this.sceneryGroup.add(gantry);
  }

  createGuardrailsAndTires() {
    // Guardrails e barreiras de proteção metálicas e pilhas de pneus
    const guardMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 });
    const tireMatRed = new THREE.MeshStandardMaterial({ color: 0xff1e27, roughness: 0.8 });
    const tireMatWhite = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });

    const step = 4;
    const barrierOffset = this.trackWidth * 0.5 + 2.8;

    for (let i = 0; i < this.numSamples; i += step) {
      const s = this.sampledPoints[i];
      const nextS = this.sampledPoints[(i + step) % this.numSamples];

      // Guardrail Esquerdo
      const p1L = s.point.clone().addScaledVector(s.binormal, -barrierOffset);
      const p2L = nextS.point.clone().addScaledVector(nextS.binormal, -barrierOffset);

      const railLen = p1L.distanceTo(p2L);
      const railGeo = new THREE.BoxGeometry(0.18, 0.9, railLen);
      const railMesh = new THREE.Mesh(railGeo, guardMat);
      railMesh.position.set((p1L.x + p2L.x) * 0.5, (p1L.y + p2L.y) * 0.5 + 0.55, (p1L.z + p2L.z) * 0.5);
      railMesh.lookAt(p2L.x, railMesh.position.y, p2L.z);
      this.sceneryGroup.add(railMesh);

      // Guardrail Direito
      const p1R = s.point.clone().addScaledVector(s.binormal, barrierOffset);
      const p2R = nextS.point.clone().addScaledVector(nextS.binormal, barrierOffset);

      const railRMesh = new THREE.Mesh(railGeo, guardMat);
      railRMesh.position.set((p1R.x + p2R.x) * 0.5, (p1R.y + p2R.y) * 0.5 + 0.55, (p1R.z + p2R.z) * 0.5);
      railRMesh.lookAt(p2R.x, railRMesh.position.y, p2R.z);
      this.sceneryGroup.add(railRMesh);

      // Barreira de pneus nas saídas de curvas fechadas
      if (i > 60 && i < 110 && i % 8 === 0) {
        const tireGeo = new THREE.CylinderGeometry(0.65, 0.65, 0.7, 12);
        const tireMesh = new THREE.Mesh(tireGeo, (i / 8) % 2 === 0 ? tireMatRed : tireMatWhite);
        const tPos = p1R.clone().addScaledVector(s.binormal, 0.8);
        tireMesh.position.set(tPos.x, tPos.y + 0.35, tPos.z);
        this.sceneryGroup.add(tireMesh);
      }
    }
  }

  createGrandstands() {
    // Arquibancadas da Reta Principal e Curva 1
    const standMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xff1e27, roughness: 0.3 });

    const standSpots = [
      { sampleIdx: 15, side: 1, length: 70 },
      { sampleIdx: 380, side: -1, length: 60 }
    ];

    standSpots.forEach(spot => {
      const s = this.sampledPoints[spot.sampleIdx];
      const offset = (this.trackWidth * 0.5 + 16.0) * spot.side;
      const pos = s.point.clone().addScaledVector(s.binormal, offset);

      const standGroup = new THREE.Group();
      standGroup.position.set(pos.x, pos.y, pos.z);
      standGroup.rotation.y = s.heading + (spot.side > 0 ? -Math.PI / 2 : Math.PI / 2);

      // Degraus da arquibancada
      for (let step = 0; step < 5; step++) {
        const stepGeo = new THREE.BoxGeometry(spot.length, 1.2, 2.2);
        const stepMesh = new THREE.Mesh(stepGeo, standMat);
        stepMesh.position.set(0, (step + 0.5) * 1.2, step * 2.0);
        standGroup.add(stepMesh);
      }

      // Cobertura da arquibancada
      const roofGeo = new THREE.BoxGeometry(spot.length + 4, 0.4, 14);
      const roofMesh = new THREE.Mesh(roofGeo, roofMat);
      roofMesh.position.set(0, 8.5, 5);
      roofMesh.rotation.x = -0.15;
      standGroup.add(roofMesh);

      this.sceneryGroup.add(standGroup);
    });
  }

  createBillboards() {
    // Painéis de patrocinadores ao longo do circuito
    const brands = [
      { name: 'DUCATI RACING', bg: '#d00000', text: '#ffffff' },
      { name: 'YAMAHA MOTOR', bg: '#0033aa', text: '#ffffff' },
      { name: 'BREMBO BRAKES', bg: '#aa0000', text: '#ffffff' },
      { name: 'MOTUL LUBRICANTS', bg: '#e00020', text: '#ffffff' },
      { name: 'PIRELLI TIRES', bg: '#ffe600', text: '#000000' },
      { name: 'ALPINESTARS', bg: '#05070a', text: '#00f0ff' }
    ];

    const billboardSpots = [30, 85, 140, 200, 260, 320];

    billboardSpots.forEach((idx, i) => {
      const s = this.sampledPoints[idx];
      const brand = brands[i % brands.length];

      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = brand.bg;
      ctx.fillRect(0, 0, 512, 128);
      ctx.fillStyle = brand.text;
      ctx.font = '900 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(brand.name, 256, 64);

      const tex = new THREE.CanvasTexture(canvas);
      const boardGeo = new THREE.PlaneGeometry(16, 4.0);
      const boardMesh = new THREE.Mesh(boardGeo, new THREE.MeshBasicMaterial({ map: tex }));

      const dist = this.trackWidth * 0.5 + 8.5;
      const pos = s.point.clone().addScaledVector(s.binormal, dist);
      boardMesh.position.set(pos.x, pos.y + 3.0, pos.z);
      boardMesh.rotation.y = s.heading + Math.PI;

      // Postes do painel
      const poleGeo = new THREE.CylinderGeometry(0.2, 0.2, 4.0, 8);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
      const p1 = new THREE.Mesh(poleGeo, poleMat);
      p1.position.set(-6, -1.0, 0);
      boardMesh.add(p1);

      const p2 = new THREE.Mesh(poleGeo, poleMat);
      p2.position.set(6, -1.0, 0);
      boardMesh.add(p2);

      this.sceneryGroup.add(boardMesh);
    });
  }

  createTerrainAndTrees() {
    // 1. Terreno Verde com Ondulações
    const terrainGeo = new THREE.PlaneGeometry(900, 900, 40, 40);
    terrainGeo.rotateX(-Math.PI / 2);

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x1f3823, // Grama verde escura esportiva
      roughness: 0.95,
      metalness: 0.05
    });

    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    terrain.position.set(0, -0.05, 0);
    terrain.receiveShadow = true;
    this.sceneryGroup.add(terrain);

    // 2. Vegetação / Árvores ao Redor do Circuito
    const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 3.5, 8);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.9 });
    const foliageGeo = new THREE.ConeGeometry(2.8, 6.0, 8);
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });

    for (let i = 0; i < 90; i++) {
      const u = Math.random();
      const s = this.sampledPoints[Math.floor(u * this.numSamples)];
      const side = Math.random() > 0.5 ? 1 : -1;
      const dist = this.trackWidth * 0.5 + 22.0 + Math.random() * 80.0;

      const pos = s.point.clone().addScaledVector(s.binormal, dist * side);

      const tree = new THREE.Group();
      tree.position.set(pos.x, pos.y, pos.z);

      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.75;
      tree.add(trunk);

      const leaves = new THREE.Mesh(foliageGeo, foliageMat);
      leaves.position.y = 5.2;
      tree.add(leaves);

      const sScale = 0.7 + Math.random() * 0.6;
      tree.scale.set(sScale, sScale, sScale);

      this.sceneryGroup.add(tree);
    }
  }

  // Encontra informações do ponto mais próximo da pista
  getTrackInfoAtPosition(pos) {
    let closestDistSq = Infinity;
    let closestIdx = 0;

    for (let i = 0; i < this.numSamples; i++) {
      const p = this.sampledPoints[i].point;
      const dx = p.x - pos.x;
      const dz = p.z - pos.z;
      const distSq = dx * dx + dz * dz;

      if (distSq < closestDistSq) {
        closestDistSq = distSq;
        closestIdx = i;
      }
    }

    const sample = this.sampledPoints[closestIdx];
    
    // Distância lateral exata (perpendicular à linha central da pista usando o vetor binormal)
    const toPos = new THREE.Vector3(pos.x - sample.point.x, 0, pos.z - sample.point.z);
    const lateralDist = Math.abs(toPos.dot(sample.binormal));

    return {
      progress: sample.progress,
      elevation: sample.point.y,
      distanceFromCenter: lateralDist,
      euclideanDistance: Math.sqrt(closestDistSq),
      centerVector: sample.point,
      heading: sample.heading,
      tangent: sample.tangent,
      binormal: sample.binormal
    };
  }

  getNearestPointOnTrack(pos) {
    const info = this.getTrackInfoAtPosition(pos);
    return {
      point: info.centerVector.clone(),
      heading: info.heading
    };
  }
}

window.TrackGenerator = TrackGenerator;

