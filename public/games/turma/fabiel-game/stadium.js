/**
 * Stadium & Arena Builder for X1 Soccer 3D
 * Builds high-detail 3D urban stadium with striped grass turf, realistic goalposts,
 * nets, animated LED boards, corner flags, crowd stands, and floodlight towers.
 */

class StadiumBuilder {
  constructor(scene, fieldParams) {
    this.scene = scene;
    this.field = fieldParams; // { length: 44, width: 26, goalWidth: 6.5, goalHeight: 2.8, goalDepth: 2.4 }
    this.ledTexture = null;
    this.ledOffset = 0;
  }

  buildAll() {
    this.buildPitch();
    this.buildPitchMarkings();
    this.buildGoals();
    this.buildCornerFlags();
    this.buildPerimeterBoards();
    this.buildStandsAndCrowd();
    this.setupLighting();
    return this.createSoccerBall();
  }

  // 1. Gramado com listras estilizadas cortadas por cortador de grama
  buildPitch() {
    const pitchCanvas = document.createElement('canvas');
    pitchCanvas.width = 1024;
    pitchCanvas.height = 1024;
    const ctx = pitchCanvas.getContext('2d');

    // Mower grass stripes
    const stripes = 16;
    const stripeH = pitchCanvas.height / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#267a33' : '#1f692a';
      ctx.fillRect(0, i * stripeH, pitchCanvas.width, stripeH);

      // Noise grain
      ctx.fillStyle = 'rgba(0,0,0,0.03)';
      for (let n = 0; n < 300; n++) {
        const x = Math.random() * pitchCanvas.width;
        const y = i * stripeH + Math.random() * stripeH;
        ctx.fillRect(x, y, 2, 2);
      }
    }

    const turfTexture = new THREE.CanvasTexture(pitchCanvas);
    turfTexture.wrapS = THREE.RepeatWrapping;
    turfTexture.wrapT = THREE.RepeatWrapping;
    turfTexture.repeat.set(1, 1);

    const pitchGeo = new THREE.PlaneGeometry(this.field.width, this.field.length);
    const pitchMat = new THREE.MeshStandardMaterial({
      map: turfTexture,
      roughness: 0.85,
      metalness: 0.05
    });

    const pitchMesh = new THREE.Mesh(pitchGeo, pitchMat);
    pitchMesh.rotation.x = -Math.PI / 2;
    pitchMesh.receiveShadow = true;
    this.scene.add(pitchMesh);

    // Surrounding outer apron (dark concrete / running track)
    const apronGeo = new THREE.PlaneGeometry(this.field.width + 16, this.field.length + 18);
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x0c1420, roughness: 0.9 });
    const apronMesh = new THREE.Mesh(apronGeo, apronMat);
    apronMesh.rotation.x = -Math.PI / 2;
    apronMesh.position.y = -0.01;
    apronMesh.receiveShadow = true;
    this.scene.add(apronMesh);
  }

  // 2. Linhas regulamentares do campo
  buildPitchMarkings() {
    const markingsGroup = new THREE.Group();
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const lineThickness = 0.14;
    const halfW = this.field.width / 2;
    const halfL = this.field.length / 2;

    const makeLine = (w, l, x, z) => {
      const geo = new THREE.PlaneGeometry(w, l);
      const mesh = new THREE.Mesh(geo, lineMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.015, z);
      markingsGroup.add(mesh);
    };

    // Linhas laterais
    makeLine(lineThickness, this.field.length, -halfW, 0);
    makeLine(lineThickness, this.field.length, halfW, 0);

    // Linhas de fundo
    makeLine(this.field.width, lineThickness, 0, -halfL);
    makeLine(this.field.width, lineThickness, 0, halfL);

    // Linha do meio campo
    makeLine(this.field.width, lineThickness, 0, 0);

    // Círculo central
    const circleGeo = new THREE.RingGeometry(3.8 - lineThickness / 2, 3.8 + lineThickness / 2, 48);
    const circleMesh = new THREE.Mesh(circleGeo, lineMat);
    circleMesh.rotation.x = -Math.PI / 2;
    circleMesh.position.set(0, 0.016, 0);
    markingsGroup.add(circleMesh);

    // Ponto central
    const centerSpotGeo = new THREE.CircleGeometry(0.3, 16);
    const centerSpot = new THREE.Mesh(centerSpotGeo, lineMat);
    centerSpot.rotation.x = -Math.PI / 2;
    centerSpot.position.set(0, 0.017, 0);
    markingsGroup.add(centerSpot);

    // Grandes Áreas
    const boxW = 12.0;
    const boxL = 6.5;
    // Gol 1 (Z negativo)
    makeLine(boxW, lineThickness, 0, -halfL + boxL);
    makeLine(lineThickness, boxL, -boxW / 2, -halfL + boxL / 2);
    makeLine(lineThickness, boxL, boxW / 2, -halfL + boxL / 2);

    // Gol 2 (Z positivo)
    makeLine(boxW, lineThickness, 0, halfL - boxL);
    makeLine(lineThickness, boxL, -boxW / 2, halfL - boxL / 2);
    makeLine(lineThickness, boxL, boxW / 2, halfL - boxL / 2);

    this.scene.add(markingsGroup);
  }

  // 3. Traves com redes 3D realistas
  buildGoals() {
    const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.6 });
    const netMat = new THREE.MeshBasicMaterial({
      color: 0xdddddd,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });

    const halfW = this.field.goalWidth / 2;
    const h = this.field.goalHeight;
    const d = this.field.goalDepth;
    const r = 0.08;

    const createSingleGoal = (zPos, facingZ) => {
      const goalGroup = new THREE.Group();
      goalGroup.position.set(0, 0, zPos);

      // Trave Esquerda
      const postGeo = new THREE.CylinderGeometry(r, r, h, 16);
      const postL = new THREE.Mesh(postGeo, postMat);
      postL.position.set(-halfW, h / 2, 0);
      postL.castShadow = true;
      goalGroup.add(postL);

      // Trave Direita
      const postR = new THREE.Mesh(postGeo, postMat);
      postR.position.set(halfW, h / 2, 0);
      postR.castShadow = true;
      goalGroup.add(postR);

      // Travessão
      const barGeo = new THREE.CylinderGeometry(r, r, this.field.goalWidth, 16);
      const bar = new THREE.Mesh(barGeo, postMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, h, 0);
      bar.castShadow = true;
      goalGroup.add(bar);

      // Suportes traseiros (hastes de ferro)
      const strutL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, d * 1.2, 8), postMat);
      strutL.rotation.x = facingZ * Math.PI / 4;
      strutL.position.set(-halfW, h / 2, facingZ * (d / 2));
      goalGroup.add(strutL);

      const strutR = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, d * 1.2, 8), postMat);
      strutR.rotation.x = facingZ * Math.PI / 4;
      strutR.position.set(halfW, h / 2, facingZ * (d / 2));
      goalGroup.add(strutR);

      // Rede Traseira
      const netBackGeo = new THREE.PlaneGeometry(this.field.goalWidth, h);
      const netBack = new THREE.Mesh(netBackGeo, netMat);
      netBack.position.set(0, h / 2, facingZ * d);
      goalGroup.add(netBack);

      // Rede Teto
      const netTopGeo = new THREE.PlaneGeometry(this.field.goalWidth, d);
      const netTop = new THREE.Mesh(netTopGeo, netMat);
      netTop.rotation.x = Math.PI / 2;
      netTop.position.set(0, h, facingZ * (d / 2));
      goalGroup.add(netTop);

      // Redes Laterais
      const netSideGeo = new THREE.PlaneGeometry(d, h);
      const netSideL = new THREE.Mesh(netSideGeo, netMat);
      netSideL.rotation.y = Math.PI / 2;
      netSideL.position.set(-halfW, h / 2, facingZ * (d / 2));
      goalGroup.add(netSideL);

      const netSideR = new THREE.Mesh(netSideGeo, netMat);
      netSideR.rotation.y = Math.PI / 2;
      netSideR.position.set(halfW, h / 2, facingZ * (d / 2));
      goalGroup.add(netSideR);

      this.scene.add(goalGroup);
    };

    // Gol 1 (Z negativo, defende P1)
    createSingleGoal(-this.field.length / 2, -1);
    // Gol 2 (Z positivo, defende P2)
    createSingleGoal(this.field.length / 2, 1);
  }

  // 4. Bandeirinhas de escanteio
  buildCornerFlags() {
    const halfW = this.field.width / 2;
    const halfL = this.field.length / 2;
    const corners = [
      [-halfW, -halfL],
      [halfW, -halfL],
      [-halfW, halfL],
      [halfW, halfL]
    ];

    const poleMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
    const flagMat = new THREE.MeshBasicMaterial({ color: 0xffcc00, side: THREE.DoubleSide });

    corners.forEach(([x, z]) => {
      const poleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8);
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(x, 0.7, z);

      const flagGeo = new THREE.PlaneGeometry(0.35, 0.25);
      const flag = new THREE.Mesh(flagGeo, flagMat);
      flag.position.set(x + 0.18, 1.25, z);

      this.scene.add(pole);
      this.scene.add(flag);
    });
  }

  // 5. Placas de LED animadas ao redor da quadra
  buildPerimeterBoards() {
    const ledCanvas = document.createElement('canvas');
    ledCanvas.width = 1024;
    ledCanvas.height = 128;
    const ctx = ledCanvas.getContext('2d');

    ctx.fillStyle = '#0a1020';
    ctx.fillRect(0, 0, ledCanvas.width, ledCanvas.height);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText('⚽ X1 FUTEBOL BRASIL   ★   REI DA QUADRA   ★   DRIBLE & GOLAÇO   ★   X1 PRO 3D', 20, 80);

    this.ledTexture = new THREE.CanvasTexture(ledCanvas);
    this.ledTexture.wrapS = THREE.RepeatWrapping;
    this.ledTexture.wrapT = THREE.RepeatWrapping;
    this.ledTexture.repeat.set(4, 1);

    const boardMat = new THREE.MeshStandardMaterial({
      map: this.ledTexture,
      emissive: 0x00ff88,
      emissiveIntensity: 0.35,
      roughness: 0.4
    });

    const boardHeight = 0.9;
    const halfW = this.field.width / 2 + 0.3;
    const halfL = this.field.length / 2 + 0.3;

    // Placas laterais
    const sideBoardGeo = new THREE.BoxGeometry(0.2, boardHeight, this.field.length + 0.6);
    const boardLeft = new THREE.Mesh(sideBoardGeo, boardMat);
    boardLeft.position.set(-halfW, boardHeight / 2, 0);
    this.scene.add(boardLeft);

    const boardRight = new THREE.Mesh(sideBoardGeo, boardMat);
    boardRight.position.set(halfW, boardHeight / 2, 0);
    this.scene.add(boardRight);

    // Placas de fundo (com vão para o gol)
    const endSegmentW = (this.field.width - this.field.goalWidth) / 2;
    const endGeo = new THREE.BoxGeometry(endSegmentW, boardHeight, 0.2);

    const addEndBoards = (zPos) => {
      const b1 = new THREE.Mesh(endGeo, boardMat);
      b1.position.set(-this.field.goalWidth / 2 - endSegmentW / 2, boardHeight / 2, zPos);
      this.scene.add(b1);

      const b2 = new THREE.Mesh(endGeo, boardMat);
      b2.position.set(this.field.goalWidth / 2 + endSegmentW / 2, boardHeight / 2, zPos);
      this.scene.add(b2);
    };

    addEndBoards(-halfL);
    addEndBoards(halfL);
  }

  // 6. Arquibancadas e torcida estilizada
  buildStandsAndCrowd() {
    const standsMat = new THREE.MeshStandardMaterial({ color: 0x162235, roughness: 0.8 });
    const crowdGroup = new THREE.Group();

    // Degraus das arquibancadas nas laterais
    const stepCount = 5;
    for (let i = 0; i < stepCount; i++) {
      const stepGeo = new THREE.BoxGeometry(2.0, 0.6 + i * 0.6, this.field.length + 4);
      // Lado esquerdo
      const stepL = new THREE.Mesh(stepGeo, standsMat);
      stepL.position.set(-this.field.width / 2 - 2.5 - i * 1.8, (0.6 + i * 0.6) / 2, 0);
      crowdGroup.add(stepL);

      // Lado direito
      const stepR = new THREE.Mesh(stepGeo, standsMat);
      stepR.position.set(this.field.width / 2 + 2.5 + i * 1.8, (0.6 + i * 0.6) / 2, 0);
      crowdGroup.add(stepR);
    }

    // Torcedores estilizados (cubos coloridos vibrando)
    const fanColors = [0xffd700, 0x00ff88, 0x00e5ff, 0xff3366, 0xffffff];
    const fanGeo = new THREE.BoxGeometry(0.35, 0.55, 0.35);

    for (let side of [-1, 1]) {
      for (let s = 1; s <= 4; s++) {
        for (let z = -this.field.length / 2 + 1; z <= this.field.length / 2 - 1; z += 1.4) {
          if (Math.random() > 0.3) {
            const mat = new THREE.MeshBasicMaterial({
              color: fanColors[Math.floor(Math.random() * fanColors.length)]
            });
            const fan = new THREE.Mesh(fanGeo, mat);
            const x = side * (this.field.width / 2 + 2.5 + s * 1.8);
            const y = s * 0.6 + 0.3;
            fan.position.set(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.4);
            crowdGroup.add(fan);
          }
        }
      }
    }

    this.scene.add(crowdGroup);
  }

  // 7. Iluminação de estádio noturno profissional (Refletores)
  setupLighting() {
    // Luz ambiente suave noturna
    const ambientLight = new THREE.HemisphereLight(0x3a5585, 0x07111e, 0.7);
    this.scene.add(ambientLight);

    // 4 Torres de Refletores nos 4 cantos
    const towerH = 15;
    const cornerX = this.field.width / 2 + 7;
    const cornerZ = this.field.length / 2 + 7;

    const towers = [
      [-cornerX, -cornerZ],
      [cornerX, -cornerZ],
      [-cornerX, cornerZ],
      [cornerX, cornerZ]
    ];

    towers.forEach(([tx, tz]) => {
      // Poste de metal
      const towerGeo = new THREE.CylinderGeometry(0.2, 0.4, towerH, 8);
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x334455, metalness: 0.8 });
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.set(tx, towerH / 2, tz);
      this.scene.add(tower);

      // Painel de luzes
      const headGeo = new THREE.BoxGeometry(2.5, 1.6, 0.6);
      const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const head = new THREE.Mesh(headGeo, headMat);
      head.position.set(tx, towerH, tz);
      head.lookAt(0, 0, 0);
      this.scene.add(head);

      // Luz Direcional com sombras de alta qualidade
      const spot = new THREE.DirectionalLight(0xfff7e6, 0.85);
      spot.position.set(tx, towerH, tz);
      spot.target.position.set(0, 0, 0);

      spot.castShadow = true;
      spot.shadow.mapSize.width = 1024;
      spot.shadow.mapSize.height = 1024;
      spot.shadow.camera.near = 1;
      spot.shadow.camera.far = 60;
      spot.shadow.camera.left = -this.field.width;
      spot.shadow.camera.right = this.field.width;
      spot.shadow.camera.top = this.field.length;
      spot.shadow.camera.bottom = -this.field.length;
      spot.shadow.bias = -0.001;

      this.scene.add(spot);
      this.scene.add(spot.target);
    });
  }

  // 8. Bola de Futebol 3D Oficial com textura procedimental
  createSoccerBall() {
    const ballCanvas = document.createElement('canvas');
    ballCanvas.width = 512;
    ballCanvas.height = 256;
    const ctx = ballCanvas.getContext('2d');

    // Base leather
    ctx.fillStyle = '#f5f5f5';
    ctx.fillRect(0, 0, ballCanvas.width, ballCanvas.height);

    // Pentagon pattern
    ctx.fillStyle = '#111111';
    const drawPentagon = (cx, cy, r) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    // Stamped pentagons across canvas
    for (let y = 30; y < ballCanvas.height; y += 70) {
      for (let x = 30; x < ballCanvas.width; x += 85) {
        drawPentagon(x, y, 22);
      }
    }

    // Seams
    ctx.strokeStyle = '#999999';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, ballCanvas.width, ballCanvas.height);

    const ballTexture = new THREE.CanvasTexture(ballCanvas);
    const ballGeo = new THREE.SphereGeometry(0.38, 32, 32);
    const ballMat = new THREE.MeshStandardMaterial({
      map: ballTexture,
      roughness: 0.35,
      metalness: 0.1
    });

    const ballMesh = new THREE.Mesh(ballGeo, ballMat);
    ballMesh.castShadow = true;
    ballMesh.receiveShadow = false;
    ballMesh.position.set(0, 0.38, 0);

    this.scene.add(ballMesh);
    return ballMesh;
  }

  update(dt) {
    // Scroll LED board texture
    if (this.ledTexture) {
      this.ledOffset += dt * 0.12;
      this.ledTexture.offset.x = this.ledOffset;
    }
  }
}

window.StadiumBuilder = StadiumBuilder;
