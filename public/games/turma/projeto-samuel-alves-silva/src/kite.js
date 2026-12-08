/**
 * FESTIVAL DE PIPA 3D - MODELO 3D E FÍSICA DE VOO DA PIPA (KITE)
 * Cria a geometria autêntica da pipa brasileira (taquara de bambu, seda translúcida,
 * estribo/cabresto) e simula as manobras reais (desbicar, puxar, aparar, rodopiar).
 */

class Kite {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.isBot = options.isBot || false;
    this.name = options.name || (this.isBot ? 'Rival da Laje' : 'Sua Pipa');
    this.width = options.width || 2.4;
    this.height = options.height || 3.2;
    this.colorPattern = options.pattern || 'brazil'; // 'brazil', 'sunset', 'dragon', 'neon'

    // Estado físico
    this.position = options.initialPos ? options.initialPos.clone() : new THREE.Vector3(0, 35, -45);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.rotation = new THREE.Euler(0, 0, 0, 'YXZ');
    this.quaternion = new THREE.Quaternion();
    
    // Parâmetros de linha
    this.lineLength = options.lineLength || 55.0; // Comprimento da linha em metros
    this.minLineLength = 15.0;
    this.maxLineLength = 220.0;
    this.lineTension = 0.5; // 0.0 (frouxa) a 1.0 (tracionada máxima)
    this.isPulling = false;
    this.isReleasing = false;

    // Estado de combate
    this.isCut = false; // Se foi cortada (pipa voada)
    this.tumbleVelocity = new THREE.Vector3(0, 0, 0); // Rotação desgovernada após corte

    // Grupo Three.js
    this.group = new THREE.Group();
    this.group.position.copy(this.position);
    this.scene.add(this.group);

    // Constrói o modelo 3D da pipa
    this.build3DKiteMesh();

    // Cria a Rabiola
    this.tail = new KiteTail(scene, {
      numNodes: options.tailLength || 36,
      segmentLength: 0.65,
      ribbonColor: options.ribbonColor || (this.isBot ? 0xd50000 : 0x00e5ff),
      ribbonAccent: options.ribbonAccent || 0xffeb3b
    });
  }

  // Gera textura procedural rica em Canvas para a seda da pipa
  createPaperTexture(pattern) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Fundo base
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 512, 512);

    if (pattern === 'brazil') {
      // Estampa Verde e Amarelo com Losango e Faixa Azul
      ctx.fillStyle = '#009b3a';
      ctx.fillRect(0, 0, 512, 512);

      // Losango Amarelo
      ctx.fillStyle = '#fedf00';
      ctx.beginPath();
      ctx.moveTo(256, 40);
      ctx.lineTo(480, 256);
      ctx.lineTo(256, 472);
      ctx.lineTo(32, 256);
      ctx.closePath();
      ctx.fill();

      // Círculo Azul
      ctx.fillStyle = '#002776';
      ctx.beginPath();
      ctx.arc(256, 256, 120, 0, Math.PI * 2);
      ctx.fill();

      // Faixa Branca
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.arc(256, 290, 110, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();

    } else if (pattern === 'sunset') {
      // Degradê Radiante de Pôr do Sol
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, '#ff1744');
      grad.addColorStop(0.5, '#ff9100');
      grad.addColorStop(1, '#651fff');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Faixas de estilo Carioca
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 14;
      for (let i = 0; i < 512; i += 70) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i + 100);
        ctx.stroke();
      }

    } else if (pattern === 'dragon') {
      // Estilo Negro e Dourado Chamas
      ctx.fillStyle = '#0d0d14';
      ctx.fillRect(0, 0, 512, 512);

      ctx.fillStyle = '#ff3d00';
      ctx.beginPath();
      ctx.moveTo(256, 20);
      ctx.lineTo(490, 256);
      ctx.lineTo(256, 320);
      ctx.lineTo(20, 256);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffd600';
      ctx.beginPath();
      ctx.arc(256, 220, 70, 0, Math.PI * 2);
      ctx.fill();

    } else {
      // Padrão Neon / Cyber Tron
      ctx.fillStyle = '#0a0e17';
      ctx.fillRect(0, 0, 512, 512);

      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 16;
      ctx.strokeRect(40, 40, 432, 432);

      ctx.strokeStyle = '#ff007f';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(512, 512);
      ctx.moveTo(512, 0);
      ctx.lineTo(0, 512);
      ctx.stroke();
    }

    // Leve textura de fibra de papel de seda
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (let i = 0; i < 2000; i++) {
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  build3DKiteMesh() {
    this.meshGroup = new THREE.Group();

    // 1. Face de Papel de Seda (Losango da Pipa)
    const w = this.width;
    const h = this.height;

    const paperGeom = new THREE.BufferGeometry();
    // 4 vértices do losango clássico
    // Topo (Bico), Direita, Base (Rabiola), Esquerda
    const vertices = new Float32Array([
      // Triângulo superior
      0, h * 0.55, 0,
      w * 0.5, h * 0.15, 0,
      -w * 0.5, h * 0.15, 0,

      // Triângulo inferior
      -w * 0.5, h * 0.15, 0,
      w * 0.5, h * 0.15, 0,
      0, -h * 0.45, 0
    ]);

    const uvs = new Float32Array([
      0.5, 1.0,
      1.0, 0.5,
      0.0, 0.5,

      0.0, 0.5,
      1.0, 0.5,
      0.5, 0.0
    ]);

    paperGeom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    paperGeom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    paperGeom.computeVertexNormals();

    const texture = this.createPaperTexture(this.colorPattern);
    const paperMat = new THREE.MeshStandardMaterial({
      map: texture,
      side: THREE.DoubleSide,
      roughness: 0.35,
      metalness: 0.05,
      transparent: true,
      opacity: 0.96
    });

    this.paperMesh = new THREE.Mesh(paperGeom, paperMat);
    this.meshGroup.add(this.paperMesh);

    // 2. Varetas de Bambu (Armação realista em 3D)
    const bambooMat = new THREE.MeshStandardMaterial({
      color: 0xc49a45, // Cor natural de taquara seca
      roughness: 0.7,
      metalness: 0.1
    });

    // Vareta Central Vertical
    const centerSparGeom = new THREE.CylinderGeometry(0.025, 0.025, h * 1.02, 8);
    const centerSpar = new THREE.Mesh(centerSparGeom, bambooMat);
    centerSpar.position.set(0, h * 0.05, 0.015);
    this.meshGroup.add(centerSpar);

    // Vareta Curvada Horizontal (Arco envergado de fibra)
    // Curva suave em forma de arco
    const arcCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-w * 0.5, h * 0.15, 0),
      new THREE.Vector3(0, h * 0.22, 0.1),
      new THREE.Vector3(w * 0.5, h * 0.15, 0)
    );
    const arcGeom = new THREE.TubeGeometry(arcCurve, 16, 0.02, 6, false);
    const arcMesh = new THREE.Mesh(arcGeom, bambooMat);
    this.meshGroup.add(arcMesh);

    // 3. Estribo / Cabresto (Linhas em triângulo que amarram a pipa)
    const bridlePoints = [
      new THREE.Vector3(0, h * 0.45, 0.02), // Amarração superior
      new THREE.Vector3(0, h * 0.05, 0.55), // Argola / Ponto do nó central (onde a linha puxa)
      new THREE.Vector3(0, -h * 0.25, 0.02) // Amarração inferior
    ];
    const bridleGeom = new THREE.BufferGeometry().setFromPoints(bridlePoints);
    const bridleMat = new THREE.LineBasicMaterial({ color: 0xdddddd, linewidth: 2 });
    this.bridleMesh = new THREE.Line(bridleGeom, bridleMat);
    this.meshGroup.add(this.bridleMesh);

    // Ponto onde a linha se conecta ao cabresto
    this.pullPointLocal = new THREE.Vector3(0, h * 0.05, 0.55);

    // Ponto onde a rabiola se conecta na base
    this.tailPointLocal = new THREE.Vector3(0, -h * 0.45, 0);

    this.group.add(this.meshGroup);
  }

  // Retorna a posição 3D no espaço do mundo do ponto de tração (Cabresto)
  getPullPointWorld() {
    return this.meshGroup.localToWorld(this.pullPointLocal.clone());
  }

  // Retorna a posição 3D no espaço do mundo da base para a rabiola
  getTailPointWorld() {
    return this.meshGroup.localToWorld(this.tailPointLocal.clone());
  }

  // Aplica corte na pipa
  cut() {
    if (this.isCut) return;
    this.isCut = true;
    this.lineTension = 0;
    // Impulso caótico de queda em rodopio
    this.tumbleVelocity.set(
      (Math.random() - 0.5) * 6,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 6
    );
  }

  // Atualização física a cada quadro
  update(windVector, anchorPos, delta = 0.016) {
    if (this.isCut) {
      // --- FÍSICA DE PIPA VOADA (QUEDA LIVRE DESGOVERNADA) ---
      // A pipa solta rodopia no ar como uma folha seca e cai vagarosamente
      this.rotation.x += this.tumbleVelocity.x * delta;
      this.rotation.y += this.tumbleVelocity.y * delta;
      this.rotation.z += this.tumbleVelocity.z * delta;

      // Deriva com o vento + gravidade suave (resistência do papel)
      this.velocity.x = windVector.x * 0.8 + Math.sin(performance.now() * 0.002) * 2;
      this.velocity.y = -3.5; // Cai lentamente
      this.velocity.z = windVector.z * 0.8;

      this.position.addScaledVector(this.velocity, delta);

      // Não afunda abaixo do chão/telhado
      if (this.position.y < 3.0) {
        this.position.y = 3.0;
        this.velocity.set(0, 0, 0);
        this.tumbleVelocity.set(0, 0, 0);
      }

      this.meshGroup.rotation.copy(this.rotation);
      this.group.position.copy(this.position);

      // Rabiola acompanha a pipa voada
      this.tail.update(this.getTailPointWorld(), this.meshGroup.quaternion, windVector, delta);
      return;
    }

    // --- FÍSICA NORMAL DE VOO CONECTADA À LINHA ---
    const toAnchor = new THREE.Vector3().subVectors(anchorPos, this.position);
    const currentDist = toAnchor.length();

    // Comportamento de Puxar ou Descarregar
    if (this.isPulling) {
      this.lineLength = Math.max(this.minLineLength, this.lineLength - 16.0 * delta);
      this.lineTension = Math.min(1.0, this.lineTension + 3.0 * delta);
    } else if (this.isReleasing) {
      this.lineLength = Math.min(this.maxLineLength, this.lineLength + 22.0 * delta);
      this.lineTension = Math.max(0.15, this.lineTension - 2.5 * delta);
    } else {
      // Tensão natural de equilíbrio
      const targetTension = THREE.MathUtils.clamp(windVector.length() / 25.0, 0.35, 0.75);
      this.lineTension = THREE.MathUtils.lerp(this.lineTension, targetTension, 3.0 * delta);
    }

    // Vetor para onde o bico da pipa está apontando no espaço
    const noseDirection = new THREE.Vector3(0, 1, 0).applyEuler(this.rotation).normalize();

    // Força aerodinâmica de Sustentação & Tração da Pipa:
    // Quando puxa com força, a pipa rasga velozmente na direção em que o bico está apontando!
    const pullSpeed = this.isPulling ? 32.0 : 8.0;
    const liftForce = noseDirection.clone().multiplyScalar(pullSpeed * this.lineTension);

    // Arrasto do vento empurrando a pipa no sentido do vento
    const windDrag = windVector.clone().multiplyScalar(0.75);

    // Gravidade sutil compensada pela aerodinâmica
    const gravity = new THREE.Vector3(0, -6.5, 0);

    // Atualiza velocidade
    const totalForce = new THREE.Vector3().add(liftForce).add(windDrag).add(gravity);
    this.velocity.lerp(totalForce, 4.0 * delta);

    // Restrição da linha (corda inextensível com elasticidade elástica)
    this.position.addScaledVector(this.velocity, delta);

    const newDist = this.position.distanceTo(anchorPos);
    if (newDist > this.lineLength) {
      // Restringe a posição na esfera do raio da linha
      const dirFromAnchor = new THREE.Vector3().subVectors(this.position, anchorPos).normalize();
      this.position.copy(anchorPos).addScaledVector(dirFromAnchor, this.lineLength);
    }

    // Altura mínima para não atravessar a laje
    if (this.position.y < anchorPos.y + 2.0) {
      this.position.y = anchorPos.y + 2.0;
    }

    // Orientação visual da pipa:
    // O bico aponta conforme a rotação e sofre estabilização suave
    this.meshGroup.rotation.copy(this.rotation);
    this.group.position.copy(this.position);

    // Atualiza a rabiola
    this.tail.update(this.getTailPointWorld(), this.meshGroup.quaternion, windVector, delta);
  }

  destroy() {
    this.scene.remove(this.group);
    if (this.tail) this.tail.destroy();
  }
}

window.Kite = Kite;
