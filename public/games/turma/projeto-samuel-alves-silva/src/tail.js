/**
 * FESTIVAL DE PIPA 3D - FÍSICA E RENDERIZAÇÃO DA RABIOLA (TAIL)
 * Implementa física de Verlet elástica para o rastro da rabiola,
 * com dezenas de fitilhos de plástico/seda coloridos tremulando com o vento.
 */

class KiteTail {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.numNodes = options.numNodes || 32;
    this.segmentLength = options.segmentLength || 0.65;
    this.ribbonColor = options.ribbonColor || 0x111111; // Cor dos fitilhos
    this.ribbonAccent = options.ribbonAccent || 0xffeb3b; // Fitilhos alternados

    this.nodes = [];
    for (let i = 0; i < this.numNodes; i++) {
      this.nodes.push({
        pos: new THREE.Vector3(0, -i * this.segmentLength, -i * 0.2),
        oldPos: new THREE.Vector3(0, -i * this.segmentLength, -i * 0.2),
        acc: new THREE.Vector3()
      });
    }

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.buildGeometry();
  }

  buildGeometry() {
    // 1. Linha guia da rabiola
    const positions = new Float32Array(this.numNodes * 3);
    this.lineGeometry = new THREE.BufferAttribute(positions, 3);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', this.lineGeometry);

    const lineMat = new THREE.LineBasicMaterial({
      color: 0x444444,
      transparent: true,
      opacity: 0.65
    });
    this.lineMesh = new THREE.Line(geom, lineMat);
    this.group.add(this.lineMesh);

    // 2. Fitilhos de Plástico (Pedaços de fita presos nos nós)
    // Usamos InstancedMesh para altíssima performance e visual realista
    this.numFitilhos = this.numNodes - 2;
    const ribbonGeom = new THREE.PlaneGeometry(0.35, 0.08);
    // Dobra sutil no meio do fitilho
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: this.ribbonColor,
      roughness: 0.5,
      metalness: 0.1,
      side: THREE.DoubleSide
    });

    this.ribbonInstanced = new THREE.InstancedMesh(ribbonGeom, ribbonMat, this.numFitilhos);
    this.ribbonInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    
    // Cores alternadas nos fitilhos
    const c1 = new THREE.Color(this.ribbonColor);
    const c2 = new THREE.Color(this.ribbonAccent);
    for (let i = 0; i < this.numFitilhos; i++) {
      this.ribbonInstanced.setColorAt(i, i % 3 === 0 ? c2 : c1);
    }
    if (this.ribbonInstanced.instanceColor) {
      this.ribbonInstanced.instanceColor.needsUpdate = true;
    }

    this.group.add(this.ribbonInstanced);
    this.dummy = new THREE.Object3D();
  }

  update(anchorPos, kiteQuat, windVector, delta = 0.016) {
    if (!anchorPos) return;

    // Fixa o primeiro nó na base da pipa
    this.nodes[0].pos.copy(anchorPos);

    const gravity = new THREE.Vector3(0, -9.8, 0);
    const time = performance.now() * 0.003;

    // Física de Verlet para os nós
    for (let i = 1; i < this.numNodes; i++) {
      const node = this.nodes[i];

      // Arrasto do vento e turbulência ondulante
      const flutterOffset = Math.sin(time + i * 0.4) * 0.45;
      const flutterVector = new THREE.Vector3(
        windVector.x + flutterOffset * 0.3,
        windVector.y + Math.cos(time + i * 0.5) * 0.25,
        windVector.z + flutterOffset
      );

      // Aceleração = gravidade + vento proporcional
      node.acc.copy(gravity).multiplyScalar(0.4).add(flutterVector.multiplyScalar(0.7));

      // Verlet
      const vel = new THREE.Vector3().subVectors(node.pos, node.oldPos).multiplyScalar(0.92); // Damping
      node.oldPos.copy(node.pos);
      node.pos.add(vel).add(node.acc.clone().multiplyScalar(delta * delta * 20));
    }

    // Resolução de restrições de distância (relaxamento elástico)
    const iterations = 3;
    for (let iter = 0; iter < iterations; iter++) {
      for (let i = 0; i < this.numNodes - 1; i++) {
        const n1 = this.nodes[i];
        const n2 = this.nodes[i + 1];

        const deltaV = new THREE.Vector3().subVectors(n2.pos, n1.pos);
        const dist = deltaV.length();
        if (dist > 0.0001) {
          const diff = (dist - this.segmentLength) / dist;
          if (i === 0) {
            n2.pos.sub(deltaV.multiplyScalar(diff));
          } else {
            n1.pos.add(deltaV.clone().multiplyScalar(diff * 0.5));
            n2.pos.sub(deltaV.multiplyScalar(diff * 0.5));
          }
        }
      }
    }

    // Atualiza geometria da linha
    const positions = this.lineGeometry.array;
    for (let i = 0; i < this.numNodes; i++) {
      positions[i * 3] = this.nodes[i].pos.x;
      positions[i * 3 + 1] = this.nodes[i].pos.y;
      positions[i * 3 + 2] = this.nodes[i].pos.z;
    }
    this.lineGeometry.needsUpdate = true;

    // Atualiza fitilhos de plástico
    for (let i = 1; i < this.numNodes - 1; i++) {
      const p1 = this.nodes[i].pos;
      const p2 = this.nodes[i + 1].pos;

      this.dummy.position.copy(p1);
      
      // Orientação do fitilho
      const dir = new THREE.Vector3().subVectors(p2, p1).normalize();
      this.dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      
      // Flutuação orgânica do plástico
      const angleRot = Math.sin(time * 2 + i) * 0.8;
      this.dummy.rotateZ(angleRot);

      this.dummy.updateMatrix();
      this.ribbonInstanced.setMatrixAt(i - 1, this.dummy.matrix);
    }
    this.ribbonInstanced.instanceMatrix.needsUpdate = true;
  }

  destroy() {
    this.scene.remove(this.group);
  }
}

window.KiteTail = KiteTail;
