/**
 * FESTIVAL DE PIPA 3D - SISTEMA DA LINHA E CÁLCULO DE CATENÁRIA
 * Renderiza a linha de combate entre a laje e a pipa com curvatura dinâmica,
 * catenária de tensão e detecção 3D de cruzamento de linhas.
 */

class KiteLine {
  constructor(scene, options = {}) {
    this.scene = scene;
    this.numSegments = options.numSegments || 24;
    this.lineColor = options.color || 0xffffff;
    this.lineType = options.type || 'cerol'; // 'cotton', 'cerol', 'chilena', 'indonesia'
    this.sharpness = options.sharpness || 2.5; // Poder de corte relativo
    this.durability = options.durability || 100;
    this.currentHealth = this.durability;

    this.points = [];
    for (let i = 0; i <= this.numSegments; i++) {
      this.points.push(new THREE.Vector3());
    }

    this.curve = new THREE.CatmullRomCurve3(this.points);

    // Geometria da linha
    const lineGeom = new THREE.BufferGeometry().setFromPoints(this.points);
    this.material = new THREE.LineBasicMaterial({
      color: this.lineColor,
      linewidth: 2,
      transparent: true,
      opacity: 0.85
    });

    this.mesh = new THREE.Line(lineGeom, this.material);
    this.scene.add(this.mesh);

    // Sistema de faíscas de atrito quando linhas se cruzam
    this.setupSparkSystem();
  }

  setupSparkSystem() {
    this.sparkCount = 30;
    const sparkGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(this.sparkCount * 3);
    const colors = new Float32Array(this.sparkCount * 3);

    for (let i = 0; i < this.sparkCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.8;
      colors[i * 3 + 2] = 0.2;
    }

    sparkGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sparkGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const sparkMat = new THREE.PointsMaterial({
      size: 0.45,
      vertexColors: true,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending
    });

    this.sparkMesh = new THREE.Points(sparkGeom, sparkMat);
    this.scene.add(this.sparkMesh);
    this.sparkActive = false;
    this.sparkTimer = 0;
  }

  update(startPos, endPos, tension = 0.5) {
    if (!startPos || !endPos) return;

    // Catenária: quando tensão é baixa (0), a linha cai mais; quando alta (1), fica quase reta.
    const sagAmount = (1.0 - Math.min(1.0, Math.max(0.05, tension))) * 5.0;

    for (let i = 0; i <= this.numSegments; i++) {
      const t = i / this.numSegments;
      // Interpolação linear da posição
      this.points[i].lerpVectors(startPos, endPos, t);

      // Parábola de catenária vertical (sag)
      const sag = Math.sin(t * Math.PI) * sagAmount;
      this.points[i].y -= sag;
    }

    this.mesh.geometry.setFromPoints(this.points);
    this.mesh.geometry.attributes.position.needsUpdate = true;

    // Atualiza partículas de faísca se ativas
    if (this.sparkActive) {
      this.sparkTimer -= 0.016;
      if (this.sparkTimer <= 0) {
        this.sparkActive = false;
        this.sparkMesh.material.opacity = 0;
      }
    }
  }

  emitSparks(contactPoint) {
    this.sparkActive = true;
    this.sparkTimer = 0.25;
    this.sparkMesh.material.opacity = 1.0;

    const positions = this.sparkMesh.geometry.attributes.position.array;
    for (let i = 0; i < this.sparkCount; i++) {
      positions[i * 3] = contactPoint.x + (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 1] = contactPoint.y + (Math.random() - 0.5) * 0.8;
      positions[i * 3 + 2] = contactPoint.z + (Math.random() - 0.5) * 0.8;
    }
    this.sparkMesh.geometry.attributes.position.needsUpdate = true;
  }

  // Define nova aparência da linha conforme compra na loja
  setLineProfile(profile) {
    this.lineColor = profile.color;
    this.lineType = profile.id;
    this.sharpness = profile.sharpness;
    this.durability = profile.durability;
    this.currentHealth = this.durability;
    this.material.color.setHex(this.lineColor);
  }

  destroy() {
    this.scene.remove(this.mesh);
    this.scene.remove(this.sparkMesh);
  }
}

/**
 * Função utilitária geométrica 3D:
 * Calcula a menor distância entre dois segmentos de linha 3D no espaço.
 */
function getClosestDistanceBetweenSegments(p1, p2, p3, p4) {
  const d1 = new THREE.Vector3().subVectors(p2, p1);
  const d2 = new THREE.Vector3().subVectors(p4, p3);
  const r = new THREE.Vector3().subVectors(p1, p3);

  const a = d1.dot(d1);
  const e = d2.dot(d2);
  const f = d2.dot(r);

  if (a <= 0.0001 && e <= 0.0001) {
    return { dist: r.length(), point: p1.clone() };
  }

  let s = 0;
  let t = 0;
  const c = d1.dot(r);
  const b = d1.dot(d2);
  const denom = a * e - b * b;

  if (denom !== 0) {
    s = THREE.MathUtils.clamp((b * f - c * e) / denom, 0, 1);
  } else {
    s = 0;
  }

  t = (b * s + f) / e;
  if (t < 0) {
    t = 0;
    s = THREE.MathUtils.clamp(-c / a, 0, 1);
  } else if (t > 1) {
    t = 1;
    s = THREE.MathUtils.clamp((b - c) / a, 0, 1);
  }

  const c1 = p1.clone().add(d1.clone().multiplyScalar(s));
  const c2 = p3.clone().add(d2.clone().multiplyScalar(t));
  const dist = c1.distanceTo(c2);
  const midPoint = c1.clone().add(c2).multiplyScalar(0.5);

  return { dist, point: midPoint, s, t };
}

window.KiteLine = KiteLine;
window.getClosestDistanceBetweenSegments = getClosestDistanceBetweenSegments;
