// ============================================================================
// GRAND PRIX TURFE & HIPISMO 3D - SIMULADOR REALISTA DE CORRIDA E SALTO
// ============================================================================

const HORSE_ROSTER = [
    {
        id: 0,
        name: "Trovão Negro",
        breed: "Puro-Sangue Inglês",
        coatColor: 0x141210,
        coatRoughness: 0.38,
        snipColor: 0xf8fafc,
        maneColor: 0x050403,
        silkColor: 0xdc2626,
        silkHex: "#dc2626",
        statsText: "Velocidade: ★★★★★ | Impulso de Salto: ★★★★★",
        topSpeedMod: 1.05,
        staminaMod: 0.98,
        accelMod: 1.04,
        jumpPowerMod: 1.08
    },
    {
        id: 1,
        name: "Relâmpago Dourado",
        breed: "Pampa / Palomino",
        coatColor: 0xd49b4b,
        coatRoughness: 0.42,
        snipColor: 0xfef9c3,
        maneColor: 0xfef08a,
        silkColor: 0x2563eb,
        silkHex: "#2563eb",
        statsText: "Vigor: ★★★★★ | Equilíbrio: ★★★★★",
        topSpeedMod: 1.01,
        staminaMod: 1.10,
        accelMod: 1.02,
        jumpPowerMod: 1.02
    },
    {
        id: 2,
        name: "Fantasma Branco",
        breed: "Árabe Tordilho",
        coatColor: 0xe5e7eb,
        coatRoughness: 0.35,
        snipColor: 0xffffff,
        maneColor: 0x94a3b8,
        silkColor: 0x059669,
        silkHex: "#059669",
        statsText: "Arrancada: ★★★★★ | Salto Elegante: ★★★★★",
        topSpeedMod: 1.02,
        staminaMod: 1.02,
        accelMod: 1.08,
        jumpPowerMod: 1.06
    },
    {
        id: 3,
        name: "Fúria Alazã",
        breed: "Quarto de Milha",
        coatColor: 0x8a3814,
        coatRoughness: 0.40,
        snipColor: 0xffffff,
        maneColor: 0x291206,
        silkColor: 0xd97706,
        silkHex: "#d97706",
        statsText: "Potência Bruta: ★★★★★ | Arrancada: ★★★★★",
        topSpeedMod: 1.06,
        staminaMod: 0.95,
        accelMod: 1.05,
        jumpPowerMod: 1.04
    },
    {
        id: 4,
        name: "Castanho Imperial",
        breed: "Hanoveriano Alemão",
        coatColor: 0x422213,
        coatRoughness: 0.37,
        snipColor: 0xf8fafc,
        maneColor: 0x0f0804,
        silkColor: 0x7c3aed,
        silkHex: "#7c3aed",
        statsText: "Mestre do Salto: ★★★★★+ | Precisão: ★★★★★",
        topSpeedMod: 1.03,
        staminaMod: 1.04,
        accelMod: 1.03,
        jumpPowerMod: 1.12
    },
    {
        id: 5,
        name: "Brisa da Meia-Noite",
        breed: "Frísio Negro Real",
        coatColor: 0x0f0f12,
        coatRoughness: 0.30,
        snipColor: 0x0f0f12,
        maneColor: 0x050508,
        silkColor: 0xdb2777,
        silkHex: "#db2777",
        statsText: "Resistência Máxima: ★★★★★+ | Galope Firme",
        topSpeedMod: 1.01,
        staminaMod: 1.15,
        accelMod: 1.01,
        jumpPowerMod: 1.03
    }
];

// Geometria da Pista de Hipismo e Corrida
const TRACK = {
    straightLength: 140,
    radiusCenter: 62,
    width: 24,
    get arcLength() {
        return Math.PI * this.radiusCenter;
    },
    get totalLength() {
        return 2 * this.straightLength + 2 * this.arcLength;
    }
};

function getTrackPoint(s, laneOffset = 0) {
    const L = TRACK.straightLength;
    const R = TRACK.radiusCenter;
    const A = TRACK.arcLength;
    const total = TRACK.totalLength;

    let dist = ((s % total) + total) % total;
    let x = 0, z = 0, tx = 0, tz = 0, nx = 0, nz = 0, inCurve = false;

    if (dist < L) {
        const u = dist;
        x = -L / 2 + u;
        z = R + laneOffset;
        tx = 1;
        tz = 0;
        nx = 0;
        nz = 1;
        inCurve = false;
    } else if (dist < L + A) {
        const u = dist - L;
        const angle = Math.PI / 2 - (u / R);
        const r = R + laneOffset;
        x = L / 2 + Math.cos(angle) * r;
        z = Math.sin(angle) * r;
        tx = Math.sin(angle);
        tz = -Math.cos(angle);
        nx = Math.cos(angle);
        nz = Math.sin(angle);
        inCurve = true;
    } else if (dist < 2 * L + A) {
        const u = dist - (L + A);
        x = L / 2 - u;
        z = -(R + laneOffset);
        tx = -1;
        tz = 0;
        nx = 0;
        nz = -1;
        inCurve = false;
    } else {
        const u = dist - (2 * L + A);
        const angle = -Math.PI / 2 - (u / R);
        const r = R + laneOffset;
        x = -L / 2 + Math.cos(angle) * r;
        z = Math.sin(angle) * r;
        tx = Math.sin(angle);
        tz = -Math.cos(angle);
        nx = Math.cos(angle);
        nz = Math.sin(angle);
        inCurve = true;
    }

    const heading = Math.atan2(tx, tz);
    return { x, z, tx, tz, nx, nz, heading, inCurve };
}

// ============================================================================
// SISTEMA DE ÁUDIO REALISTA PROCEDURAL (WEB AUDIO API)
// ============================================================================
class RealisticSoundSystem {
    constructor() {
        this.ctx = null;
        this.gallopBeats = 0;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === "suspended") {
            this.ctx.resume();
        }
    }

    // Galope realista em 4 batidas distintas sobre terra/turfe
    playQuadrupleHoof(speedNorm = 1.0) {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const delays = [0.0, 0.045, 0.09, 0.14];
        const freqs = [155, 130, 145, 120];

        delays.forEach((del, i) => {
            const t = now + del;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = "sine";
            osc.frequency.setValueAtTime(freqs[i] + (Math.random() - 0.5) * 20, t);
            osc.frequency.exponentialRampToValueAtTime(38, t + 0.05);

            const vol = (i === 3 ? 0.18 : 0.12) * Math.min(1.2, speedNorm);
            gain.gain.setValueAtTime(vol, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.06);
        });
    }

    // Relincho realista do cavalo (Neigh / Whinny)
    playNeigh() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const gain = this.ctx.createGain();

        osc.type = "sawtooth";
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(14, now); // Vibrato
        lfoGain.gain.setValueAtTime(45, now);

        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);

        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(820, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.65);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1200, now);
        filter.Q.setValueAtTime(3, now);

        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 0.7);
        osc.stop(now + 0.7);
    }

    // Bufo / Respiração forte do cavalo (Snort)
    playSnort() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const bufSize = Math.floor(this.ctx.sampleRate * 0.25);
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufSize) * Math.PI);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buf;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(450, now);
        filter.Q.setValueAtTime(1.5, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Salto / Impulso aerodinâmico
    playJumpWhoosh() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(580, now + 0.3);

        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.33);
    }

    // Pouso pesado dos cascos na areia/terra
    playLandThud() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.15);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
    }

    // Colisão com a madeira da barreira de salto
    playHurdleCrash() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.28);

        gain.gain.setValueAtTime(0.38, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    playSuccessChime() {
        if (!this.ctx) return;
        const notes = [587.33, 739.99, 880, 1174.66];
        notes.forEach((freq, idx) => {
            const t = this.ctx.currentTime + idx * 0.07;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, t);
            gain.gain.setValueAtTime(0.18, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.22);
        });
    }

    playBeep(freq = 440, duration = 0.15, type = "triangle", vol = 0.2) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(vol, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }
}

const sound = new RealisticSoundSystem();

// ============================================================================
// CONSTRUÇÃO ANATÔMICA ESCULPIDA DO CAVALO 3D + JÓQUEI DE HIPISMO
// ============================================================================
function createRealisticHorseMesh(config) {
    const root = new THREE.Group();

    // Materiais PBR com brilho natural de pelagem equina
    const coatMat = new THREE.MeshStandardMaterial({
        color: config.coatColor,
        roughness: config.coatRoughness,
        metalness: 0.08
    });
    const snoutMat = new THREE.MeshStandardMaterial({
        color: 0x1f1917,
        roughness: 0.65
    });
    const starMat = new THREE.MeshStandardMaterial({
        color: config.snipColor,
        roughness: 0.5
    });
    const maneMat = new THREE.MeshStandardMaterial({
        color: config.maneColor,
        roughness: 0.75
    });
    const eyeMat = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        roughness: 0.1,
        metalness: 0.9
    });
    const hoofMat = new THREE.MeshStandardMaterial({
        color: 0x1c1917,
        roughness: 0.45,
        metalness: 0.15
    });
    const horseshoeMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        metalness: 0.85,
        roughness: 0.25
    });
    const leatherMat = new THREE.MeshStandardMaterial({
        color: 0x2b1810,
        roughness: 0.4,
        metalness: 0.1
    });
    const bitMat = new THREE.MeshStandardMaterial({
        color: 0xe5e7eb,
        metalness: 0.9,
        roughness: 0.2
    });
    const padMat = new THREE.MeshStandardMaterial({
        color: config.silkColor,
        roughness: 0.55
    });
    const skinMat = new THREE.MeshStandardMaterial({
        color: 0xf3c59a,
        roughness: 0.6
    });
    const whiteClothMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.5
    });
    const bootMat = new THREE.MeshStandardMaterial({
        color: 0x09090b,
        roughness: 0.25,
        metalness: 0.2
    });
    const helmetMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        roughness: 0.3
    });

    // Grupo do Corpo do Cavalo
    const bodyGroup = new THREE.Group();
    bodyGroup.position.y = 1.48;
    root.add(bodyGroup);

    // 1. Barril / Caixa Torácica (Cilindro orgânico afilado e arredondado)
    const ribcageGeo = new THREE.CylinderGeometry(0.52, 0.48, 1.35, 16);
    ribcageGeo.rotateX(Math.PI / 2);
    const ribcage = new THREE.Mesh(ribcageGeo, coatMat);
    ribcage.position.set(0, 0.05, 0.1);
    ribcage.scale.set(0.95, 1.15, 1.0);
    ribcage.castShadow = true;
    bodyGroup.add(ribcage);

    // Peito muscular dianteiro (Withers / Peitoral forte)
    const chestGeo = new THREE.SphereGeometry(0.52, 14, 12);
    const chest = new THREE.Mesh(chestGeo, coatMat);
    chest.position.set(0, 0.08, 0.75);
    chest.scale.set(0.9, 1.12, 0.9);
    chest.castShadow = true;
    bodyGroup.add(chest);

    // Garupa / Ancas musculosas traseiras (Croup & Quarters)
    const croupGeo = new THREE.SphereGeometry(0.54, 14, 12);
    const croup = new THREE.Mesh(croupGeo, coatMat);
    croup.position.set(0, 0.06, -0.65);
    croup.scale.set(0.94, 1.15, 1.05);
    croup.castShadow = true;
    bodyGroup.add(croup);

    // Manta de Sela (Saddle Pad elegante de hipismo com bordas)
    const padGeo = new THREE.BoxGeometry(0.96, 0.52, 0.95);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(0, 0.22, 0.08);
    bodyGroup.add(pad);

    // Sela de Hipismo / Salto em couro inglês esculpido
    const saddleSeatGeo = new THREE.CylinderGeometry(0.38, 0.42, 0.65, 12);
    saddleSeatGeo.rotateX(Math.PI / 2);
    const saddleSeat = new THREE.Mesh(saddleSeatGeo, leatherMat);
    saddleSeat.position.set(0, 0.42, 0.08);
    saddleSeat.scale.set(0.85, 0.35, 1.0);
    bodyGroup.add(saddleSeat);

    // Cantle (traseira curvada da sela)
    const cantle = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.12), leatherMat);
    cantle.position.set(0, 0.48, -0.22);
    cantle.rotation.x = -0.3;
    bodyGroup.add(cantle);

    // Estribos de Salto (Stirrup Irons prateados)
    const stirrupMat = bitMat;
    [-0.42, 0.42].forEach(sideX => {
        const leatherStrap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.48, 0.05), leatherMat);
        leatherStrap.position.set(sideX, 0.15, 0.1);
        bodyGroup.add(leatherStrap);

        const stirrupIron = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12), stirrupMat);
        stirrupIron.position.set(sideX, -0.1, 0.1);
        bodyGroup.add(stirrupIron);
    });

    // 2. Pescoço Arqueado Muscular
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 0.35, 0.82);
    bodyGroup.add(neckPivot);

    const neckBase = new THREE.Group();
    neckBase.rotation.x = -0.62; // Inclinação elegante para frente
    neckPivot.add(neckBase);

    // Pescoço com afunilamento suave
    const neckGeo = new THREE.CylinderGeometry(0.28, 0.44, 1.05, 12);
    const neck = new THREE.Mesh(neckGeo, coatMat);
    neck.position.set(0, 0.48, 0);
    neck.scale.set(0.85, 1.0, 1.18);
    neck.castShadow = true;
    neckBase.add(neck);

    // Crina volumosa e elegante em camadas
    for (let m = 0; m < 5; m++) {
        const maneSeg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.28), maneMat);
        maneSeg.position.set(0, 0.15 + m * 0.18, -0.22 - m * 0.03);
        maneSeg.rotation.x = -0.25;
        neckBase.add(maneSeg);
    }

    // 3. Cabeça Anatômica Esculpida
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.98, 0.12);
    neckBase.add(headPivot);

    const headGroup = new THREE.Group();
    headGroup.rotation.x = 0.72; // Cabeça erguida na postura de rédeas
    headPivot.add(headGroup);

    // Crânio / Testa
    const skull = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.58, 10), coatMat);
    skull.position.set(0, 0.12, 0.18);
    skull.scale.set(0.85, 1.0, 1.05);
    skull.castShadow = true;
    headGroup.add(skull);

    // Estrela branca na testa (marcação nobre)
    const star = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.04), starMat);
    star.position.set(0, 0.26, 0.34);
    star.rotation.x = 0.15;
    headGroup.add(star);

    // Ganachas / Mandíbula arredondada
    const jawL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), coatMat);
    jawL.position.set(0.14, 0.05, 0.05);
    jawL.scale.set(0.7, 1.0, 1.2);
    headGroup.add(jawL);
    const jawR = jawL.clone();
    jawR.position.x = -0.14;
    headGroup.add(jawR);

    // Focinho afilado com narinas flexíveis
    const muzzleGeo = new THREE.CylinderGeometry(0.16, 0.22, 0.42, 10);
    const muzzle = new THREE.Mesh(muzzleGeo, snoutMat);
    muzzle.position.set(0, -0.25, 0.24);
    muzzle.scale.set(0.85, 1.0, 0.9);
    muzzle.castShadow = true;
    headGroup.add(muzzle);

    // Narinas esculpidas
    [-0.08, 0.08].forEach(nx => {
        const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), hoofMat);
        nostril.position.set(nx, -0.42, 0.28);
        headGroup.add(nostril);
    });

    // Olhos escuros expressivos com brilho vítreo
    [-0.19, 0.19].forEach(ex => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), eyeMat);
        eye.position.set(ex, 0.18, 0.22);
        headGroup.add(eye);
    });

    // Orelhas alertas esculpidas
    const earGeo = new THREE.ConeGeometry(0.085, 0.28, 6);
    const earL = new THREE.Mesh(earGeo, coatMat);
    earL.position.set(0.12, 0.45, 0.05);
    earL.rotation.set(0.15, 0, -0.15);
    headGroup.add(earL);

    const earR = new THREE.Mesh(earGeo, coatMat);
    earR.position.set(-0.12, 0.45, 0.05);
    earR.rotation.set(0.15, 0, 0.15);
    headGroup.add(earR);

    // Cabeçada / Bridão de Couro & Embocadura (Bridle & Bit)
    const browband = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.04), leatherMat);
    browband.position.set(0, 0.32, 0.19);
    headGroup.add(browband);

    const noseband = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.04), leatherMat);
    noseband.position.set(0, -0.15, 0.36);
    headGroup.add(noseband);

    // Argolas prateadas da embocadura
    const bitRingL = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12), bitMat);
    bitRingL.position.set(0.18, -0.32, 0.25);
    bitRingL.rotation.y = Math.PI / 2;
    headGroup.add(bitRingL);

    const bitRingR = bitRingL.clone();
    bitRingR.position.x = -0.18;
    headGroup.add(bitRingR);

    // 4. Cauda Equina Elegante Articulada
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.24, -1.02);
    bodyGroup.add(tailPivot);

    const tailGeo = new THREE.ConeGeometry(0.22, 1.25, 8);
    const tail = new THREE.Mesh(tailGeo, maneMat);
    tail.position.set(0, -0.55, -0.16);
    tail.rotation.x = 0.42;
    tail.scale.set(0.85, 1.0, 0.85);
    tail.castShadow = true;
    tailPivot.add(tail);

    // 5. Pernas Realistas com 4 Articulações
    function createLeg(x, z, isFront) {
        const hipPivot = new THREE.Group();
        hipPivot.position.set(x, -0.25, z);
        bodyGroup.add(hipPivot);

        // Coxa / Antebraço muscular
        const upperGeo = new THREE.CylinderGeometry(0.16, 0.13, 0.72, 8);
        const upper = new THREE.Mesh(upperGeo, coatMat);
        upper.position.y = -0.32;
        upper.castShadow = true;
        hipPivot.add(upper);

        // Articulação do Joelho / Jarrete
        const kneePivot = new THREE.Group();
        kneePivot.position.y = -0.68;
        hipPivot.add(kneePivot);

        const jointMesh = new THREE.Mesh(new THREE.SphereGeometry(0.135, 8, 8), coatMat);
        kneePivot.add(jointMesh);

        // Canela fina e elegante (Cannon bone)
        const lowerGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.65, 8);
        const lower = new THREE.Mesh(lowerGeo, coatMat);
        lower.position.y = -0.32;
        lower.castShadow = true;
        kneePivot.add(lower);

        // Boleto e Quartela (Fetlock & Pastern)
        const pasternPivot = new THREE.Group();
        pasternPivot.position.y = -0.65;
        kneePivot.add(pasternPivot);

        const pastern = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.18, 8), coatMat);
        pastern.position.set(0, -0.06, 0.03);
        pastern.rotation.x = 0.25;
        pasternPivot.add(pastern);

        // Casco Negro Polido com Ferradura de Prata na Base
        const hoofGeo = new THREE.CylinderGeometry(0.11, 0.145, 0.14, 10);
        const hoof = new THREE.Mesh(hoofGeo, hoofMat);
        hoof.position.set(0, -0.18, 0.06);
        pasternPivot.add(hoof);

        // Ferradura
        const horseshoe = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 4, 10, Math.PI * 1.5), horseshoeMat);
        horseshoe.rotation.x = Math.PI / 2;
        horseshoe.position.set(0, -0.24, 0.06);
        pasternPivot.add(horseshoe);

        return { hipPivot, kneePivot, pasternPivot };
    }

    const legFL = createLeg(0.32, 0.75, true);
    const legFR = createLeg(-0.32, 0.75, true);
    const legBL = createLeg(0.32, -0.75, false);
    const legBR = createLeg(-0.32, -0.75, false);

    // 6. Jóquei de Hipismo em Posição de Salto Equilibrada
    const jockeyGroup = new THREE.Group();
    jockeyGroup.position.set(0, 0.58, 0.08);
    bodyGroup.add(jockeyGroup);

    // Tronco inclinado para frente na postura clássica de salto
    const jTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.62, 10), padMat);
    jTorso.position.set(0, 0.26, 0.08);
    jTorso.rotation.x = 0.82;
    jTorso.castShadow = true;
    jockeyGroup.add(jTorso);

    // Pernas / Culotes brancos de montaria
    [-0.24, 0.24].forEach(legX => {
        const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.45, 8), whiteClothMat);
        thigh.position.set(legX, 0.05, 0.12);
        thigh.rotation.x = 1.1;
        jockeyGroup.add(thigh);

        const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.48, 8), bootMat);
        boot.position.set(legX, -0.22, 0.08);
        boot.rotation.x = -0.2;
        jockeyGroup.add(boot);
    });

    // Cabeça do Jóquei
    const jHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), skinMat);
    jHead.position.set(0, 0.54, 0.36);
    jockeyGroup.add(jHead);

    // Capacete de Veludo com Aba
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), helmetMat);
    helmet.position.set(0, 0.58, 0.36);
    helmet.scale.set(1.0, 0.9, 1.1);
    jockeyGroup.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.12), helmetMat);
    visor.position.set(0, 0.52, 0.48);
    visor.rotation.x = 0.25;
    jockeyGroup.add(visor);

    // Braços com rédeas estendidas
    [-0.26, 0.26].forEach(armX => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.46, 8), padMat);
        arm.position.set(armX, 0.32, 0.32);
        arm.rotation.x = 1.35;
        arm.rotation.z = (armX > 0 ? -1 : 1) * 0.2;
        jockeyGroup.add(arm);
    });

    return {
        root,
        bodyGroup,
        neckPivot,
        headGroup,
        earL,
        earR,
        tailPivot,
        jockeyGroup,
        legs: { legFL, legFR, legBL, legBR }
    };
}

// ============================================================================
// CENA 3D REALISTA (ILUMINAÇÃO SOLAR, CÉU ATMOSFÉRICO E AMBIENTAÇÃO)
// ============================================================================
let scene, camera, renderer;
let horses = [];
let playerHorse = null;
let boostPads = [];
let hurdles = [];
let dustParticles = [];

let selectedHorseId = 0;
let totalLaps = 2;
let aiDifficulty = 1.0;
let gameMode = "solo";
let perfectJumpsCount = 0;
let missedJumpsCount = 0;
let jumpScore = 0;
let raceState = "MENU";
let raceTimer = 0;
let cameraMode = 0;

const keys = { w: false, s: false, a: false, d: false, boost: false, jump: false };

function initThreeScene() {
    const container = document.getElementById("game-container");
    scene = new THREE.Scene();

    // Céu e Névoa Atmosférica
    scene.background = new THREE.Color(0x60a5fa);
    scene.fog = new THREE.FogExp2(0x93c5fd, 0.0015);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Iluminação Realista: Sol Direcional Quente + Luz Hemisférica do Céu
    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x3b661d, 0.75);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.35);
    sunLight.position.set(110, 160, 95);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0004;

    const d = 180;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 480;
    scene.add(sunLight);

    buildAtmosphericEnvironment();

    window.addEventListener("resize", () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

function buildAtmosphericEnvironment() {
    // 1. Cúpula Celeste com Gradiente Atmosférico
    const skyGeo = new THREE.SphereGeometry(650, 24, 16);
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 16;
    skyCanvas.height = 256;
    const sctx = skyCanvas.getContext("2d");
    const skyGrad = sctx.createLinearGradient(0, 0, 0, 256);
    skyGrad.addColorStop(0, "#1e3a8a");
    skyGrad.addColorStop(0.45, "#3b82f6");
    skyGrad.addColorStop(0.85, "#93c5fd");
    skyGrad.addColorStop(1, "#fef3c7"); // Luz dourada no horizonte
    sctx.fillStyle = skyGrad;
    sctx.fillRect(0, 0, 16, 256);

    const skyTex = new THREE.CanvasTexture(skyCanvas);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
    const skyMesh = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyMesh);

    // 2. Gramado Externo Gigante
    const groundGeo = new THREE.PlaneGeometry(1400, 1400);
    const groundMat = new THREE.MeshStandardMaterial({
        color: 0x2d6a1e,
        roughness: 0.9,
        metalness: 0.05
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    scene.add(ground);

    // 3. Pista de Areia/Turfe Batida Realista
    const segments = 220;
    const positions = [];
    const uvs = [];
    const indices = [];

    const halfW = TRACK.width / 2;
    for (let i = 0; i <= segments; i++) {
        const s = (i / segments) * TRACK.totalLength;
        const innerPt = getTrackPoint(s, -halfW);
        const outerPt = getTrackPoint(s, halfW);

        positions.push(innerPt.x, 0.02, innerPt.z);
        positions.push(outerPt.x, 0.02, outerPt.z);

        const v = (i / segments) * 45;
        uvs.push(0, v, 1, v);

        if (i < segments) {
            const base = i * 2;
            indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
    }

    const trackGeo = new THREE.BufferGeometry();
    trackGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    trackGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    trackGeo.setIndex(indices);
    trackGeo.computeVertexNormals();

    // Textura Procedural Rica de Pista de Hipismo (Areia Batida com Ranhuras de Rolo)
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#a87441";
    ctx.fillRect(0, 0, 256, 256);

    // Grãos de areia
    for (let i = 0; i < 3500; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(115, 68, 28, 0.35)" : "rgba(224, 175, 122, 0.35)";
        ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    // Ranhuras lineares de rastro de cascos
    ctx.fillStyle = "rgba(70, 38, 12, 0.08)";
    for (let y = 0; y < 256; y += 4) {
        ctx.fillRect(0, y, 256, 1.5);
    }
    // Raias subtis
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 2;
    for (let lane = 1; lane < 6; lane++) {
        const lx = (lane / 6) * 256;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, 256);
        ctx.stroke();
    }

    const trackTex = new THREE.CanvasTexture(canvas);
    trackTex.wrapS = THREE.RepeatWrapping;
    trackTex.wrapT = THREE.RepeatWrapping;

    const trackMat = new THREE.MeshStandardMaterial({
        map: trackTex,
        roughness: 0.88,
        metalness: 0.05
    });
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.receiveShadow = true;
    scene.add(trackMesh);

    // 4. Cercas Brancas de Hipismo
    buildFences(halfW + 0.4, -(halfW + 0.4));

    // 5. Linha de Partida / Chegada
    buildFinishLineArch(halfW);

    // 6. Arquibancada e Vegetação
    buildGrandstand();
    buildInfieldDecor();
}

function buildFences(outerOffset, innerOffset) {
    const numPosts = 140;
    const totalInstances = numPosts * 2;
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.4 });
    const postGeo = new THREE.BoxGeometry(0.24, 1.25, 0.24);
    const railGeo = new THREE.BoxGeometry(0.12, 0.16, 3.8);

    const postInst = new THREE.InstancedMesh(postGeo, fenceMat, totalInstances);
    const railInst = new THREE.InstancedMesh(railGeo, fenceMat, totalInstances);
    postInst.castShadow = true;
    postInst.receiveShadow = true;

    const dummy = new THREE.Object3D();
    let idx = 0;

    [outerOffset, innerOffset].forEach(offset => {
        for (let i = 0; i < numPosts; i++) {
            const s = (i / numPosts) * TRACK.totalLength;
            const pt = getTrackPoint(s, offset);

            dummy.position.set(pt.x, 0.6, pt.z);
            dummy.rotation.set(0, pt.heading, 0);
            dummy.updateMatrix();
            postInst.setMatrixAt(idx, dummy.matrix);

            dummy.position.set(pt.x, 0.98, pt.z);
            dummy.updateMatrix();
            railInst.setMatrixAt(idx, dummy.matrix);
            idx++;
        }
    });

    scene.add(postInst);
    scene.add(railInst);
}

function buildFinishLineArch(halfW) {
    TRACK.finishS = TRACK.straightLength * 0.55;
    const innerPt = getTrackPoint(TRACK.finishS, -halfW);
    const outerPt = getTrackPoint(TRACK.finishS, halfW);
    const centerPt = getTrackPoint(TRACK.finishS, 0);

    // Faixa quadriculada no chão
    const checkCanvas = document.createElement("canvas");
    checkCanvas.width = 64;
    checkCanvas.height = 256;
    const cctx = checkCanvas.getContext("2d");
    for (let y = 0; y < 256; y += 32) {
        for (let x = 0; x < 64; x += 32) {
            cctx.fillStyle = ((x + y) / 32) % 2 === 0 ? "#f8fafc" : "#18181b";
            cctx.fillRect(x, y, 32, 32);
        }
    }
    const strip = new THREE.Mesh(
        new THREE.PlaneGeometry(2.8, TRACK.width),
        new THREE.MeshStandardMaterial({
            map: new THREE.CanvasTexture(checkCanvas),
            roughness: 0.5
        })
    );
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(centerPt.x, 0.04, centerPt.z);
    scene.add(strip);

    // Pilares do Pórtico de Chegada
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.35 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.6 });
    const pillarGeo = new THREE.CylinderGeometry(0.48, 0.58, 9.5, 12);

    const p1 = new THREE.Mesh(pillarGeo, pillarMat);
    p1.position.set(innerPt.x, 4.75, innerPt.z - 0.8);
    p1.castShadow = true;
    scene.add(p1);

    const p2 = new THREE.Mesh(pillarGeo, pillarMat);
    p2.position.set(outerPt.x, 4.75, outerPt.z + 0.8);
    p2.castShadow = true;
    scene.add(p2);

    // Faixa do Grande Prêmio
    const banner = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, TRACK.width + 2.5), goldMat);
    banner.position.set(centerPt.x, 9.2, centerPt.z);
    banner.castShadow = true;
    scene.add(banner);
}

function buildGrandstand() {
    const standGroup = new THREE.Group();
    standGroup.position.set(0, 0, TRACK.radiusCenter + TRACK.width / 2 + 16);
    scene.add(standGroup);

    const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.45 });

    for (let step = 0; step < 6; step++) {
        const stepMesh = new THREE.Mesh(new THREE.BoxGeometry(105, 1.7, 3.2), baseMat);
        stepMesh.position.set(0, 0.85 + step * 1.55, step * 2.8);
        stepMesh.castShadow = true;
        stepMesh.receiveShadow = true;
        standGroup.add(stepMesh);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(108, 0.8, 22), roofMat);
    roof.position.set(0, 14.0, 6.5);
    roof.rotation.x = 0.14;
    roof.castShadow = true;
    standGroup.add(roof);

    // Público com bandeiras
    const crowdGeo = new THREE.BoxGeometry(0.65, 1.15, 0.65);
    const crowdMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 });
    const crowdInst = new THREE.InstancedMesh(crowdGeo, crowdMat, 150);
    const dummy = new THREE.Object3D();
    const colors = [0xef4444, 0x3b82f6, 0xfbbf24, 0x10b981, 0xa855f7, 0xf97316, 0xffffff];

    for (let i = 0; i < 150; i++) {
        const step = i % 6;
        dummy.position.set((Math.random() - 0.5) * 98, 2.0 + step * 1.55, step * 2.8 - 0.35);
        dummy.updateMatrix();
        crowdInst.setMatrixAt(i, dummy.matrix);
        crowdInst.setColorAt(i, new THREE.Color(colors[i % colors.length]));
    }
    standGroup.add(crowdInst);
}

function buildInfieldDecor() {
    // Lago com reflexo de água
    const lake = new THREE.Mesh(
        new THREE.CircleGeometry(26, 32),
        new THREE.MeshStandardMaterial({
            color: 0x0284c7,
            roughness: 0.15,
            metalness: 0.3
        })
    );
    lake.rotation.x = -Math.PI / 2;
    lake.position.set(-22, 0.03, 0);
    scene.add(lake);

    // Vegetação Realista (Pinheiros e Carvalhos)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a2e18, roughness: 0.85 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
    const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.75 });

    function spawnRealisticTree(x, z, scale = 1, isPine = true) {
        const tree = new THREE.Group();
        tree.position.set(x, 0, z);
        tree.scale.setScalar(scale);

        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 3.4, 8), trunkMat);
        trunk.position.y = 1.7;
        trunk.castShadow = true;
        tree.add(trunk);

        if (isPine) {
            for (let t = 0; t < 3; t++) {
                const tier = new THREE.Mesh(new THREE.ConeGeometry(2.6 - t * 0.5, 3.2, 8), leafMat);
                tier.position.y = 3.6 + t * 1.8;
                tier.castShadow = true;
                tree.add(tier);
            }
        } else {
            const crown = new THREE.Mesh(new THREE.SphereGeometry(2.4, 8, 8), darkLeafMat);
            crown.position.y = 4.2;
            crown.scale.set(1.1, 1.3, 1.1);
            crown.castShadow = true;
            tree.add(crown);
        }
        scene.add(tree);
    }

    [
        [22, 16, 1.1, true],
        [38, -12, 1.25, false],
        [15, -22, 0.95, true],
        [48, 10, 1.05, false],
        [-52, 14, 1.2, true],
        [-48, -16, 1.0, false],
        [6, 30, 0.9, true]
    ].forEach(([x, z, sc, pine]) => spawnRealisticTree(x, z, sc, pine));
}

// ============================================================================
// OBSTÁCULOS PROFISSIONAIS DE HIPISMO (SHOW-JUMPING HURDLES)
// ============================================================================
function spawnTrackHurdles() {
    hurdles.forEach(h => scene.remove(h.mesh));
    hurdles = [];

    const numHurdles = 6;

    // Paleta de cores para obstáculos show-jumping oficiais
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 });
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });
    const flagRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
    const flagWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });

    const poleThemes = [
        { c1: 0xdc2626, c2: 0xf8fafc }, // Vermelho e Branco clássico
        { c1: 0x1d4ed8, c2: 0xfacc15 }, // Azul Royal e Dourado
        { c1: 0x15803d, c2: 0xf8fafc }, // Verde e Branco
        { c1: 0xe11d48, c2: 0x38bdf8 }, // Magenta e Turquesa
        { c1: 0x7c3aed, c2: 0xfef08a }, // Púrpura e Ouro
        { c1: 0xd97706, c2: 0x0f172a }  // Âmbar e Preto
    ];

    for (let i = 0; i < numHurdles; i++) {
        const s = (TRACK.finishS + 45 + (i * (TRACK.totalLength / numHurdles))) % TRACK.totalLength;
        const pt = getTrackPoint(s, 0);

        const hurdleGroup = new THREE.Group();
        hurdleGroup.position.set(pt.x, 0, pt.z);
        hurdleGroup.rotation.y = pt.heading;

        const w = TRACK.width - 2.5;
        const theme = poleThemes[i % poleThemes.length];

        // Sebe Verde Natural na Base do Obstáculo
        const hedge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.68, 0.85), hedgeMat);
        hedge.position.set(0, 0.34, 0);
        hedge.castShadow = true;
        hedge.receiveShadow = true;
        hurdleGroup.add(hedge);

        // Barra de Chão (Ground Pole para profundidade visual de salto)
        const groundPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, w, 8), woodMat);
        groundPole.rotation.z = Math.PI / 2;
        groundPole.position.set(0, 0.08, 0.7);
        hurdleGroup.add(groundPole);

        // Barra Superior de Salto Listrada
        const barPivot = new THREE.Group();
        barPivot.position.set(0, 1.28, 0);
        hurdleGroup.add(barPivot);

        const barMat1 = new THREE.MeshStandardMaterial({ color: theme.c1, roughness: 0.35 });
        const barMat2 = new THREE.MeshStandardMaterial({ color: theme.c2, roughness: 0.35 });

        const barBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, w, 10), barMat1);
        barBase.rotation.z = Math.PI / 2;
        barBase.castShadow = true;
        barPivot.add(barBase);

        // Segmentos listrados alternados
        const stripeWidth = 1.4;
        const numStripes = Math.floor(w / stripeWidth);
        for (let sIdx = 0; sIdx < numStripes; sIdx += 2) {
            const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, stripeWidth, 10), barMat2);
            stripe.rotation.z = Math.PI / 2;
            stripe.position.x = -w / 2 + (sIdx + 0.5) * stripeWidth;
            barPivot.add(stripe);
        }

        // Mouroes / Suportes Laterais de Madeira
        [-w / 2, w / 2].forEach((postX, pIdx) => {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.75, 0.38), wingMat);
            post.position.set(postX, 0.88, 0);
            post.castShadow = true;
            hurdleGroup.add(post);

            // Bandeirola oficial FEI (Vermelha na direita, Branca na esquerda)
            const flag = new THREE.Mesh(
                new THREE.BoxGeometry(0.12, 0.22, 0.28),
                pIdx === 1 ? flagRedMat : flagWhiteMat
            );
            flag.position.set(postX, 1.85, 0.1);
            hurdleGroup.add(flag);
        });

        scene.add(hurdleGroup);

        hurdles.push({
            id: i,
            s,
            halfWidth: w / 2,
            mesh: hurdleGroup,
            barPivot,
            clearedBy: new Set()
        });
    }
}

// ============================================================================
// PARTÍCULAS REALISTAS DE TERRA / POEIRA
// ============================================================================
const dustGeo = new THREE.SphereGeometry(0.24, 6, 6);
const dustMat = new THREE.MeshStandardMaterial({
    color: 0xcaa27a,
    roughness: 0.95,
    transparent: true,
    opacity: 0.7
});
const boostDustMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    roughness: 0.4
});

function emitRealisticDust(x, z, count = 2, isBoost = false) {
    if (dustParticles.length > 60) return;
    for (let k = 0; k < count; k++) {
        const mesh = new THREE.Mesh(dustGeo, isBoost ? boostDustMat : dustMat);
        mesh.position.set(
            x + (Math.random() - 0.5) * 0.7,
            0.18 + Math.random() * 0.2,
            z + (Math.random() - 0.5) * 0.7
        );
        scene.add(mesh);
        dustParticles.push({
            mesh,
            vy: 1.4 + Math.random() * 1.6,
            life: 0.42
        });
    }
}

function updateDustParticles(dt) {
    for (let i = dustParticles.length - 1; i >= 0; i--) {
        const p = dustParticles[i];
        p.life -= dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.scale.multiplyScalar(0.92);
        if (p.life <= 0) {
            scene.remove(p.mesh);
            dustParticles.splice(i, 1);
        }
    }
}

// ============================================================================
// INICIALIZAÇÃO DOS CAVALOS
// ============================================================================
function setupRaceHorses() {
    horses.forEach(h => scene.remove(h.model.root));
    horses = [];

    const startS = TRACK.finishS;
    const isSolo = (gameMode === "solo");

    const rosterToUse = isSolo
        ? [HORSE_ROSTER.find(c => c.id === selectedHorseId) || HORSE_ROSTER[0]]
        : HORSE_ROSTER;

    const laneSpacing = 3.2;

    rosterToUse.forEach((cfg, idx) => {
        const isPlayer = isSolo || cfg.id === selectedHorseId;
        const laneOffset = isSolo ? 0 : (-8.0 + idx * laneSpacing);
        const model = createRealisticHorseMesh(cfg);
        scene.add(model.root);

        const pt = getTrackPoint(startS, laneOffset);
        model.root.position.set(pt.x, 0, pt.z);
        model.root.rotation.y = pt.heading;

        const horseObj = {
            id: cfg.id,
            name: cfg.name,
            silkHex: cfg.silkHex,
            isPlayer,
            model,
            s: startS,
            totalDistance: 0,
            laneOffset,
            targetLane: laneOffset,
            speed: 0,
            cruiseTarget: 32.0,
            baseMaxSpeed: 36.0 * cfg.topSpeedMod * (isPlayer ? 1.0 : aiDifficulty),
            stamina: 100,
            maxStamina: 100 * cfg.staminaMod,
            accelRate: 18.0 * cfg.accelMod,
            jumpPower: 2.3 * cfg.jumpPowerMod,
            exhaustedTimer: 0,
            boostTimer: 0,
            inDraft: false,
            gallopPhase: Math.random() * Math.PI * 2,
            lastHoofPhase: 0,
            finished: false,
            finishTime: 0,
            aiDecisionTimer: 0.4 + Math.random() * 0.6,
            isJumping: false,
            jumpProgress: 0,
            jumpDuration: 0.74,
            jumpY: 0,
            jumpCooldown: 0,
            hitHurdleCooldown: 0,
            statusBadgeTimer: 0,
            statusBadgeText: "",
            statusBadgeType: ""
        };

        horses.push(horseObj);
        if (isPlayer) playerHorse = horseObj;
    });
}

// ============================================================================
// DINÂMICA DE MOVIMENTO E FÍSICA DE SALTO (BASCULE)
// ============================================================================
function updateHorses(dt) {
    const finishTotalDist = totalLaps * TRACK.totalLength;

    horses.forEach(h => {
        h.inDraft = false;
        if (!h.finished && raceState === "RACING" && gameMode === "race") {
            for (const other of horses) {
                if (other === h) continue;
                const distAhead = other.totalDistance - h.totalDistance;
                const laneDiff = Math.abs(other.laneOffset - h.laneOffset);
                if (distAhead > 2.0 && distAhead < 12.0 && laneDiff < 1.8) {
                    h.inDraft = true;
                    break;
                }
            }
        }

        if (raceState === "RACING" && !h.finished) {
            if (h.isPlayer) {
                updatePlayerControls(h, dt);
            } else {
                updateAIHorse(h, dt, finishTotalDist);
            }
        } else if (raceState === "FINISHED" || h.finished) {
            h.speed = Math.max(10, h.speed - 12 * dt);
        }

        // Curva interna percorre trajeto menor
        const currentPt = getTrackPoint(h.s, h.laneOffset);
        let curveFactor = 1.0;
        if (currentPt.inCurve) {
            const actualRadius = Math.max(24, TRACK.radiusCenter + h.laneOffset);
            curveFactor = TRACK.radiusCenter / actualRadius;
        }

        const ds = h.speed * curveFactor * dt;
        h.s = (h.s + ds) % TRACK.totalLength;
        h.totalDistance += ds;

        if (gameMode === "race") {
            resolveHorseCollisions(h, dt);
        }

        const maxLane = TRACK.width / 2 - 1.4;
        h.laneOffset = Math.max(-maxLane, Math.min(maxLane, h.laneOffset));

        const newPt = getTrackPoint(h.s, h.laneOffset);
        h.model.root.position.set(newPt.x, 0, newPt.z);
        h.model.root.rotation.y = newPt.heading;

        // Física da parábola de salto (The Bascule Arc)
        if (h.isJumping) {
            h.jumpProgress += dt / h.jumpDuration;
            if (h.jumpProgress >= 1.0) {
                h.isJumping = false;
                h.jumpProgress = 0;
                h.jumpY = 0;
                if (h.isPlayer) {
                    sound.playLandThud();
                    sound.playSnort();
                }
                emitRealisticDust(h.model.root.position.x, h.model.root.position.z, 4, true);
            } else {
                // Arco de basculamento: sobe limpo, atinge altura máxima e desce suave
                h.jumpY = Math.sin(h.jumpProgress * Math.PI) * h.jumpPower;
            }
        }

        if (h.jumpCooldown > 0) h.jumpCooldown -= dt;
        if (h.hitHurdleCooldown > 0) h.hitHurdleCooldown -= dt;
        if (h.statusBadgeTimer > 0) h.statusBadgeTimer -= dt;

        animateRealisticHorseGallop(h, dt);
        checkHurdleCollisions(h, dt);

        if (!h.finished && h.totalDistance >= finishTotalDist) {
            h.finished = true;
            h.finishTime = raceTimer;
            if (h.isPlayer) {
                sound.playSuccessChime();
                finishRace();
            }
        }
    });
}

function updatePlayerControls(h, dt) {
    if (h.exhaustedTimer > 0) h.exhaustedTimer -= dt;
    if (h.boostTimer > 0) h.boostTimer -= dt;

    // Salto Imediato e Responsivo com ESPAÇO, W ou Seta Cima
    if (keys.jump && !h.isJumping && h.jumpCooldown <= 0) {
        h.isJumping = true;
        h.jumpProgress = 0;
        h.jumpCooldown = 0.82;
        sound.playJumpWhoosh();
    }

    if (keys.w) h.cruiseTarget = Math.min(h.baseMaxSpeed, h.cruiseTarget + 14 * dt);
    if (keys.s) h.cruiseTarget = Math.max(20, h.cruiseTarget - 16 * dt);

    const steerSpeed = 11.5;
    if (keys.a) h.laneOffset -= steerSpeed * dt;
    if (keys.d) h.laneOffset += steerSpeed * dt;

    const isSprinting = keys.boost && h.exhaustedTimer <= 0 && h.stamina > 2;
    let targetSpeed = h.cruiseTarget;

    if (h.exhaustedTimer > 0) {
        targetSpeed = h.baseMaxSpeed * 0.7;
        h.stamina = Math.min(h.maxStamina, h.stamina + 16 * dt);
    } else if (isSprinting) {
        targetSpeed = h.baseMaxSpeed * 1.22;
        const drain = h.inDraft ? 9.5 : 16.5;
        h.stamina -= drain * dt;
        if (h.stamina <= 0) {
            h.stamina = 0;
            h.exhaustedTimer = 2.4;
            sound.playBeep(180, 0.25, "sawtooth", 0.22);
        }
    } else {
        const speedRatio = h.speed / h.baseMaxSpeed;
        if (h.inDraft) {
            h.stamina = Math.min(h.maxStamina, h.stamina + 12 * dt);
        } else if (speedRatio > 0.94) {
            h.stamina = Math.max(0, h.stamina - 3.2 * dt);
        } else {
            h.stamina = Math.min(h.maxStamina, h.stamina + 8.5 * dt);
        }
    }

    if (h.boostTimer > 0) {
        targetSpeed = Math.max(targetSpeed, h.baseMaxSpeed * 1.25);
    }

    const accel = targetSpeed > h.speed ? h.accelRate : 12.0;
    h.speed += Math.sign(targetSpeed - h.speed) * Math.min(Math.abs(targetSpeed - h.speed), accel * dt);
}

function updateAIHorse(h, dt, finishTotalDist) {
    if (h.exhaustedTimer > 0) h.exhaustedTimer -= dt;
    if (h.boostTimer > 0) h.boostTimer -= dt;

    h.aiDecisionTimer -= dt;
    if (h.aiDecisionTimer <= 0) {
        h.aiDecisionTimer = 0.5 + Math.random() * 0.6;
        let desiredLane = -7.5 + (h.id % 4) * 2.5;

        for (const other of horses) {
            if (other === h) continue;
            const ahead = other.totalDistance - h.totalDistance;
            if (ahead > 0 && ahead < 8.0 && Math.abs(other.laneOffset - desiredLane) < 1.8) {
                desiredLane = other.laneOffset + 2.8;
            }
        }
        h.targetLane = Math.max(-9.0, Math.min(9.0, desiredLane));
    }

    const laneDiff = h.targetLane - h.laneOffset;
    h.laneOffset += Math.sign(laneDiff) * Math.min(Math.abs(laneDiff), 5.5 * dt);

    // IA salta com precisão natural
    if (!h.isJumping && h.jumpCooldown <= 0) {
        for (const hurdle of hurdles) {
            let dist = hurdle.s - h.s;
            if (dist < -TRACK.totalLength / 2) dist += TRACK.totalLength;
            if (dist > TRACK.totalLength / 2) dist -= TRACK.totalLength;
            if (dist > 5.2 && dist < 8.8 && Math.abs(h.laneOffset) <= hurdle.halfWidth + 0.5) {
                if (Math.random() < 0.95 && h.exhaustedTimer <= 0) {
                    h.isJumping = true;
                    h.jumpProgress = 0;
                    h.jumpCooldown = 0.85;
                }
                break;
            }
        }
    }

    const remainingDist = finishTotalDist - h.totalDistance;
    const isFinalStretch = remainingDist < 140;

    let targetSpeed = h.baseMaxSpeed * 0.93;
    if (h.exhaustedTimer > 0) {
        targetSpeed = h.baseMaxSpeed * 0.72;
        h.stamina += 14 * dt;
    } else if ((isFinalStretch && h.stamina > 12) || h.stamina > 80) {
        targetSpeed = h.baseMaxSpeed * 1.12;
        h.stamina -= 12 * dt;
        if (h.stamina <= 3) h.exhaustedTimer = 2.0;
    } else {
        h.stamina = Math.min(h.maxStamina, h.stamina + 6.5 * dt);
    }

    if (h.boostTimer > 0) targetSpeed = h.baseMaxSpeed * 1.2;

    h.speed += (targetSpeed - h.speed) * Math.min(1, 4.8 * dt);
}

function resolveHorseCollisions(h, dt) {
    for (const other of horses) {
        if (other === h) continue;
        const distS = Math.abs(other.totalDistance - h.totalDistance);
        const distLane = h.laneOffset - other.laneOffset;
        if (distS < 2.3 && Math.abs(distLane) < 1.4) {
            h.laneOffset += (distLane >= 0 ? 1 : -1) * 5.2 * dt;
        }
    }
}

function checkHurdleCollisions(h, dt) {
    hurdles.forEach(hurdle => {
        let dist = hurdle.s - h.s;
        if (dist < -TRACK.totalLength / 2) dist += TRACK.totalLength;
        if (dist > TRACK.totalLength / 2) dist -= TRACK.totalLength;

        if (Math.abs(dist) < 2.2) {
            if (Math.abs(h.laneOffset) <= hurdle.halfWidth + 0.5) {
                if (h.isJumping && h.jumpY >= 0.9) {
                    // Salto limpo com sucesso!
                    if (!hurdle.clearedBy.has(h.id)) {
                        hurdle.clearedBy.add(h.id);
                        if (h.isPlayer) {
                            sound.playSuccessChime();
                            perfectJumpsCount++;
                            jumpScore += 100;
                            h.stamina = Math.min(h.maxStamina, h.stamina + 25);
                            h.boostTimer = 2.0;
                            h.statusBadgeText = "🐎 SALTO PERFEITO! +TURBO (+100 PTS)";
                            h.statusBadgeType = "badge-jump";
                            h.statusBadgeTimer = 1.6;
                        }
                    }
                } else if (h.hitHurdleCooldown <= 0) {
                    // Colisão com a barreira!
                    h.hitHurdleCooldown = 1.4;
                    h.speed = Math.max(8, h.speed * 0.52);
                    if (hurdle.barPivot) {
                        hurdle.barPivot.rotation.x = Math.PI * 0.32;
                    }
                    if (h.isPlayer) {
                        sound.playHurdleCrash();
                        missedJumpsCount++;
                        jumpScore = Math.max(0, jumpScore - 30);
                        h.statusBadgeText = "⚠️ BATEU NO OBSTÁCULO! -VELOCIDADE";
                        h.statusBadgeType = "badge-crash";
                        h.statusBadgeTimer = 1.6;
                    }
                }
            }
        } else if (Math.abs(dist) > 12) {
            hurdle.clearedBy.delete(h.id);
            if (hurdle.barPivot && hurdle.barPivot.rotation.x !== 0) {
                hurdle.barPivot.rotation.x = 0;
            }
        }
    });
}

// ============================================================================
// ANIMAÇÃO REALISTA DO GALOPE EM 4 TEMPOS E DO SALTO
// ============================================================================
function animateRealisticHorseGallop(h, dt) {
    const { legFL, legFR, legBL, legBR } = h.model.legs;

    // 1. Postura Completa de Salto (The Equestrian Bascule)
    if (h.isJumping) {
        h.model.root.position.y = h.jumpY;

        // O cavalo arqueia o dorso sobre o obstáculo (Bascule)
        const pitchAngle = (0.5 - h.jumpProgress) * 0.85;
        h.model.bodyGroup.rotation.x = pitchAngle;
        h.model.neckPivot.rotation.x = -0.35 + pitchAngle * 0.45;
        h.model.headGroup.rotation.x = 0.55;
        h.model.earL.rotation.x = 0.4; // Orelhas perked para frente focando no obstáculo
        h.model.earR.rotation.x = 0.4;
        h.model.tailPivot.rotation.x = 0.65;

        // Patas dianteiras esticadas à frente no ápice e hinds recolhidas
        legFL.hipPivot.rotation.x = 1.05;
        legFL.kneePivot.rotation.x = -0.85;
        legFR.hipPivot.rotation.x = 0.98;
        legFR.kneePivot.rotation.x = -0.8;

        legBL.hipPivot.rotation.x = -1.0;
        legBL.kneePivot.rotation.x = 0.25;
        legBR.hipPivot.rotation.x = -0.95;
        legBR.kneePivot.rotation.x = 0.25;

        // Jóquei inclinado em posição de dois pontos (Two-Point Jumping Seat)
        h.model.jockeyGroup.rotation.x = 0.25;
        return;
    } else {
        h.model.root.position.y = 0;
        h.model.jockeyGroup.rotation.x = 0;
    }

    if (h.speed < 0.5) {
        legFL.hipPivot.rotation.x = 0;
        legFR.hipPivot.rotation.x = 0;
        legBL.hipPivot.rotation.x = 0;
        legBR.hipPivot.rotation.x = 0;
        return;
    }

    const speedNorm = h.speed / 36;
    h.gallopPhase += dt * (6.0 + h.speed * 0.45);
    const p = h.gallopPhase;

    // 2. Ciclo de Galope Realista em 4 Tempos (Pata esquerda e direita defasadas com suspensão)
    const amp = Math.min(1.15, 0.42 + speedNorm * 0.65);

    // Dianteira Esquerda
    legFL.hipPivot.rotation.x = Math.sin(p) * amp;
    legFL.kneePivot.rotation.x = Math.max(0, -Math.cos(p) * amp * 0.9);

    // Dianteira Direita (defasada)
    legFR.hipPivot.rotation.x = Math.sin(p + 0.62) * amp;
    legFR.kneePivot.rotation.x = Math.max(0, -Math.cos(p + 0.62) * amp * 0.9);

    // Traseira Esquerda
    legBL.hipPivot.rotation.x = Math.sin(p + Math.PI + 0.1) * amp;
    legBL.kneePivot.rotation.x = Math.min(0, Math.cos(p + Math.PI + 0.1) * amp * 0.8);

    // Traseira Direita
    legBR.hipPivot.rotation.x = Math.sin(p + Math.PI + 0.72) * amp;
    legBR.kneePivot.rotation.x = Math.min(0, Math.cos(p + Math.PI + 0.72) * amp * 0.8);

    // 3. Balanço Vertical da Coluna e Cabeça
    h.model.bodyGroup.position.y = 1.48 + Math.abs(Math.sin(p)) * 0.16 * speedNorm;
    h.model.bodyGroup.rotation.x = Math.cos(p) * 0.09 * speedNorm;
    h.model.neckPivot.rotation.x = Math.sin(p - 0.4) * 0.16 * speedNorm;
    h.model.tailPivot.rotation.x = 0.32 + Math.sin(p * 1.6) * 0.25;

    // Som rítmico dos cascos e poeira
    const cycleCount = Math.floor(p / (Math.PI * 2));
    if (cycleCount > h.lastHoofPhase) {
        h.lastHoofPhase = cycleCount;
        emitRealisticDust(h.model.root.position.x, h.model.root.position.z, 2, h.boostTimer > 0);
        if (h.isPlayer && raceState === "RACING") {
            sound.playQuadrupleHoof(speedNorm);
        }
    }
}

// ============================================================================
// CÂMERAS CINEMATOGRÁFICAS SUAVES
// ============================================================================
function updateCamera(dt) {
    if (!playerHorse) return;

    const pos = playerHorse.model.root.position;
    const heading = playerHorse.model.root.rotation.y;
    const forwardX = Math.sin(heading);
    const forwardZ = Math.cos(heading);

    // FOV dinâmico na arrancada / turbo
    const targetFov = (keys.boost || playerHorse.boostTimer > 0) ? 75 : 60;
    camera.fov += (targetFov - camera.fov) * Math.min(1, 6 * dt);
    camera.updateProjectionMatrix();

    if (cameraMode === 0) {
        // Câmera 3ª Pessoa: Segue com amortecimento suave e elevação nos saltos
        const jumpOffset = playerHorse.jumpY * 0.5;
        const targetCamX = pos.x - forwardX * 8.5;
        const targetCamZ = pos.z - forwardZ * 8.5;
        const targetCamY = 4.2 + jumpOffset;

        camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), Math.min(1, 9 * dt));
        camera.lookAt(pos.x + forwardX * 6, 2.0 + jumpOffset * 0.8, pos.z + forwardZ * 6);
    } else if (cameraMode === 1) {
        // Câmera 1ª Pessoa: Visão do Jóquei entre as orelhas do cavalo
        const bob = Math.sin(playerHorse.gallopPhase) * 0.08;
        const jumpY = playerHorse.jumpY;
        camera.position.set(
            pos.x + forwardX * 0.72,
            2.75 + bob + jumpY,
            pos.z + forwardZ * 0.72
        );
        camera.lookAt(pos.x + forwardX * 20, 2.3 + bob + jumpY, pos.z + forwardZ * 20);
    } else {
        // Câmera de Transmissão de TV de Alta Resolução
        const pt = getTrackPoint(playerHorse.s, playerHorse.laneOffset);
        const camX = pos.x + pt.nx * 15 - forwardX * 3.5;
        const camZ = pos.z + pt.nz * 15 - forwardZ * 3.5;
        camera.position.lerp(new THREE.Vector3(camX, 5.4, camZ), Math.min(1, 7 * dt));
        camera.lookAt(pos.x, 1.8 + playerHorse.jumpY * 0.5, pos.z);
    }
}

// ============================================================================
// HUD DINÂMICO E MINIMAPA
// ============================================================================
function updateHUD() {
    if (!playerHorse) return;

    const sorted = [...horses].sort((a, b) => {
        if (a.finished && b.finished) return a.finishTime - b.finishTime;
        if (a.finished) return -1;
        if (b.finished) return 1;
        return b.totalDistance - a.totalDistance;
    });

    const currentLap = Math.min(totalLaps, Math.floor(playerHorse.totalDistance / TRACK.totalLength) + 1);
    document.getElementById("hud-lap").textContent = `${currentLap} / ${totalLaps}`;
    document.getElementById("hud-time").textContent = formatTime(raceTimer);

    // Velocidade realista em km/h
    const kmh = Math.round(playerHorse.speed * 1.88);
    document.getElementById("hud-speed").textContent = kmh;

    // Vigor
    const staminaPct = Math.round((playerHorse.stamina / playerHorse.maxStamina) * 100);
    document.getElementById("hud-stamina-pct").textContent = `${staminaPct}%`;
    const barFill = document.getElementById("stamina-bar-fill");
    barFill.style.width = `${staminaPct}%`;

    if (playerHorse.exhaustedTimer > 0) {
        barFill.style.background = "#ef4444";
    } else if (staminaPct < 30) {
        barFill.style.background = "linear-gradient(90deg, #f97316, #ef4444)";
    } else {
        barFill.style.background = "linear-gradient(90deg, #10b981, #eab308)";
    }

    const badge = document.getElementById("status-badge");
    const whipInd = document.getElementById("whip-indicator");

    if (playerHorse.statusBadgeTimer > 0) {
        badge.className = playerHorse.statusBadgeType;
        badge.textContent = playerHorse.statusBadgeText;
        badge.classList.remove("hidden");
        whipInd.textContent = playerHorse.statusBadgeText;
        whipInd.style.color = playerHorse.statusBadgeType === "badge-crash" ? "#ef4444" : "#10b981";
    } else if (playerHorse.isJumping) {
        badge.className = "badge-jump";
        badge.textContent = "🐎 SALTANDO OBSTÁCULO NO AR!";
        badge.classList.remove("hidden");
        whipInd.textContent = "SALTANDO!";
        whipInd.style.color = "#10b981";
    } else if (playerHorse.exhaustedTimer > 0) {
        badge.className = "badge-exhausted";
        badge.textContent = "⚠️ CAVALO EXAUSTO! RECUPERANDO FOLEGO...";
        badge.classList.remove("hidden");
        whipInd.textContent = "SEM ENERGIA";
        whipInd.style.color = "#ef4444";
    } else if (playerHorse.boostTimer > 0) {
        badge.className = "badge-boost";
        badge.textContent = "⚡ TURBO ATIVO!";
        badge.classList.remove("hidden");
        whipInd.textContent = "TURBO VELOZ!";
        whipInd.style.color = "#fde047";
    } else if (playerHorse.inDraft) {
        badge.className = "badge-draft";
        badge.textContent = "💨 VÁCUO ATIVO (+ENERGIA RECUPERANDO)";
        badge.classList.remove("hidden");
        whipInd.textContent = "NO VÁCUO";
        whipInd.style.color = "#38bdf8";
    } else {
        badge.classList.add("hidden");
        whipInd.textContent = keys.boost ? "🔥 SPRINT / CHICOTE!" : "RITMO DE GALOPE";
        whipInd.style.color = keys.boost ? "#f97316" : "#fbbf24";
    }

    const stat1Label = document.getElementById("hud-stat1-label");
    const lbContainer = document.getElementById("leaderboard-list");
    const lbTitle = document.getElementById("leaderboard-title");

    if (gameMode === "solo") {
        if (stat1Label) stat1Label.textContent = "Saltos";
        document.getElementById("hud-pos").textContent = `${perfectJumpsCount} ⭐`;
        if (lbTitle) lbTitle.textContent = "Hipismo Solo";

        lbContainer.innerHTML = `
            <div class="leaderboard-item is-player">
                <div class="lb-left"><span>⭐ Saltos Perfeitos:</span></div>
                <span>${perfectJumpsCount}</span>
            </div>
            <div class="leaderboard-item">
                <div class="lb-left"><span>💥 Faltas / Batidas:</span></div>
                <span style="color:#ef4444">${missedJumpsCount}</span>
            </div>
            <div class="leaderboard-item" style="border-top:1px solid rgba(255,255,255,0.2);margin-top:4px;">
                <div class="lb-left"><span>🏆 Pontos:</span></div>
                <span style="color:#fbbf24">${jumpScore} pts</span>
            </div>
        `;
    } else {
        if (stat1Label) stat1Label.textContent = "Posição";
        const playerRank = sorted.findIndex(h => h.isPlayer) + 1;
        document.getElementById("hud-pos").textContent = `${playerRank}º / ${horses.length}`;
        if (lbTitle) lbTitle.textContent = "Classificação ao Vivo";

        lbContainer.innerHTML = sorted
            .map((h, i) => `
                <div class="leaderboard-item ${h.isPlayer ? "is-player" : ""}">
                    <div class="lb-left">
                        <span>${i + 1}º</span>
                        <span class="lb-dot" style="background:${h.silkHex}"></span>
                        <span>${h.name}</span>
                    </div>
                    <span>${h.isPlayer ? "VOCÊ" : ""}</span>
                </div>
            `)
            .join("");
    }

    drawMinimap();
}

function drawMinimap() {
    const canvas = document.getElementById("minimap-canvas");
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    const scale = 0.55;
    const cx = w / 2;
    const cy = h / 2;

    // Contorno da pista
    ctx.strokeStyle = "rgba(255,255,255,0.3)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
        const s = (i / 60) * TRACK.totalLength;
        const pt = getTrackPoint(s, 0);
        const mx = cx + pt.x * scale;
        const my = cy + pt.z * scale;
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
    }
    ctx.closePath();
    ctx.stroke();

    // Linha de chegada
    const finPt = getTrackPoint(TRACK.finishS, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx + finPt.x * scale - 2, cy + finPt.z * scale - 6, 4, 12);

    // Obstáculos no minimapa
    hurdles.forEach(hurdle => {
        const pt = getTrackPoint(hurdle.s, 0);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(cx + pt.x * scale - 2, cy + pt.z * scale - 2, 4, 4);
    });

    // Posição dos cavalos
    horses.forEach(horse => {
        const pos = horse.model.root.position;
        const mx = cx + pos.x * scale;
        const my = cy + pos.z * scale;

        ctx.beginPath();
        ctx.arc(mx, my, horse.isPlayer ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = horse.isPlayer ? "#fbbf24" : horse.silkHex;
        ctx.fill();
        ctx.strokeStyle = "#000";
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });
}

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 10);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${ms}`;
}

// ============================================================================
// SELEÇÃO E INÍCIO RÁPIDO DO JOGO
// ============================================================================
function buildHorseSelectionUI() {
    const grid = document.getElementById("horse-selection-grid");
    grid.innerHTML = "";

    HORSE_ROSTER.forEach(cfg => {
        const card = document.createElement("div");
        card.className = `horse-option ${cfg.id === selectedHorseId ? "selected" : ""}`;
        card.innerHTML = `
            <div class="horse-swatch">
                <span class="swatch-circle" style="background:${cfg.silkHex}"></span>
                <div>
                    <span class="horse-name">${cfg.name}</span>
                    <div style="font-size:11px; color:#94a3b8; font-weight:600;">${cfg.breed}</div>
                </div>
            </div>
            <div class="horse-stats">${cfg.statsText}</div>
        `;
        card.addEventListener("click", () => {
            selectedHorseId = cfg.id;
            buildHorseSelectionUI();
            setupRaceHorses();
        });
        grid.appendChild(card);
    });
}

let countdownInterval = null;

function startCountdown() {
    if (countdownInterval) clearInterval(countdownInterval);
    sound.init();

    const modeSelect = document.getElementById("select-mode");
    gameMode = modeSelect ? modeSelect.value : "solo";

    totalLaps = parseInt(document.getElementById("select-laps").value, 10) || 2;
    aiDifficulty = 1.0;
    perfectJumpsCount = 0;
    missedJumpsCount = 0;
    jumpScore = 0;

    document.getElementById("start-screen").classList.add("hidden");
    document.getElementById("result-screen").classList.add("hidden");
    document.getElementById("hud").classList.remove("hidden");

    setupRaceHorses();
    spawnTrackHurdles();

    // Inicia imediatamente com galope fluido
    raceState = "RACING";
    raceTimer = 0;
    horses.forEach(h => {
        h.speed = 26;
        h.cruiseTarget = 33;
    });

    sound.playNeigh();
    const announce = document.getElementById("center-announcement");
    announce.classList.remove("hidden");
    announce.textContent = gameMode === "solo" ? "🐎 PISTA LIVRE! PULE COM [ESPAÇO]!" : "🐎 LARGADA!";

    setTimeout(() => {
        announce.classList.add("hidden");
    }, 1300);
}

function finishRace() {
    raceState = "FINISHED";

    const finishTotalDist = totalLaps * TRACK.totalLength;
    horses.forEach(h => {
        if (!h.finished) {
            const rem = Math.max(0, finishTotalDist - h.totalDistance);
            h.finishTime = raceTimer + rem / Math.max(22, h.speed);
            h.finished = true;
        }
    });

    setTimeout(() => {
        document.getElementById("result-screen").classList.remove("hidden");
        const titleEl = document.getElementById("result-title");
        const subEl = document.getElementById("result-subtitle");
        const tbody = document.getElementById("results-tbody");

        if (gameMode === "solo") {
            titleEl.textContent = "🏆 Percurso de Hipismo Concluído!";
            if (missedJumpsCount === 0) {
                subEl.textContent = `PERFEITO! Você completou o circuito sem nenhuma falta! Pontuação Ouro: ${jumpScore} pts`;
            } else {
                subEl.textContent = `Excelente exibição! Saltos limpos: ${perfectJumpsCount} | Faltas: ${missedJumpsCount} | Pontos: ${jumpScore} pts`;
            }

            tbody.innerHTML = `
                <tr class="player-row">
                    <td>1º</td>
                    <td>${playerHorse.name} (Modo Solo)</td>
                    <td>⭐ ${jumpScore} Pontos (${perfectJumpsCount} Acertos)</td>
                    <td>${formatTime(playerHorse.finishTime)}</td>
                </tr>
            `;
        } else {
            const sorted = [...horses].sort((a, b) => a.finishTime - b.finishTime);
            const playerPos = sorted.findIndex(h => h.isPlayer) + 1;

            if (playerPos === 1) {
                titleEl.textContent = "🏆 VITÓRIA NO GRANDE PRÊMIO!";
                subEl.textContent = `Parabéns! Você levou ${playerHorse.name} ao 1º lugar do pódio!`;
            } else if (playerPos <= 3) {
                titleEl.textContent = `🥈 ${playerPos}º Lugar - Pódio Garantido!`;
                subEl.textContent = "Excelente corrida! Faltou pouco para o troféu de ouro.";
            } else {
                titleEl.textContent = `🏁 ${playerPos}º Lugar na Classificação`;
                subEl.textContent = "Pule os obstáculos e use o turbo para chegar na frente!";
            }

            tbody.innerHTML = sorted
                .map((h, i) => `
                    <tr class="${h.isPlayer ? "player-row" : ""}">
                        <td>${i + 1}º</td>
                        <td>
                            <span class="lb-dot" style="background:${h.silkHex}; margin-right:6px;"></span>
                            ${h.name}
                        </td>
                        <td>${h.isPlayer ? "⭐ VOCÊ" : "IA"}</td>
                        <td>${formatTime(h.finishTime)}</td>
                    </tr>
                `)
                .join("");
        }
    }, 900);
}

// ============================================================================
// EVENTOS DE TECLADO
// ============================================================================
window.addEventListener("keydown", e => {
    const code = e.code;
    if (raceState === "MENU" && (code === "Space" || code === "Enter")) {
        startCountdown();
        return;
    }
    if (code === "Space" || code === "KeyW" || code === "ArrowUp") {
        keys.jump = true;
    }
    if (code === "KeyW" || code === "ArrowUp") keys.w = true;
    if (code === "KeyS" || code === "ArrowDown") keys.s = true;
    if (code === "KeyA" || code === "ArrowLeft") keys.a = true;
    if (code === "KeyD" || code === "ArrowRight") keys.d = true;
    if (code === "ShiftLeft" || code === "ShiftRight" || code === "KeyE") {
        if (!keys.boost && raceState === "RACING") sound.playNeigh();
        keys.boost = true;
    }
    if (code === "KeyC") cameraMode = (cameraMode + 1) % 3;
});

window.addEventListener("keyup", e => {
    const code = e.code;
    if (code === "Space") keys.jump = false;
    if (code === "KeyW" || code === "ArrowUp") {
        keys.w = false;
        keys.jump = false;
    }
    if (code === "KeyS" || code === "ArrowDown") keys.s = false;
    if (code === "KeyA" || code === "ArrowLeft") keys.a = false;
    if (code === "KeyD" || code === "ArrowRight") keys.d = false;
    if (code === "ShiftLeft" || code === "ShiftRight" || code === "KeyE") keys.boost = false;
});

document.getElementById("btn-start-race").addEventListener("click", startCountdown);
document.getElementById("btn-play-again").addEventListener("click", () => {
    document.getElementById("result-screen").classList.add("hidden");
    document.getElementById("hud").classList.add("hidden");
    document.getElementById("start-screen").classList.remove("hidden");
    raceState = "MENU";
});
document.getElementById("btn-camera").addEventListener("click", () => {
    cameraMode = (cameraMode + 1) % 3;
});
document.getElementById("btn-restart-hud").addEventListener("click", startCountdown);

// ============================================================================
// LOOP PRINCIPAL DE RENDERIZAÇÃO
// ============================================================================
let lastTime = performance.now();

function animate(now) {
    requestAnimationFrame(animate);

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (raceState === "RACING") raceTimer += dt;

    updateHorses(dt);
    updateDustParticles(dt);
    updateCamera(dt);

    if (raceState === "RACING" || raceState === "COUNTDOWN") {
        updateHUD();
    }

    renderer.render(scene, camera);
}

// Inicialização
initThreeScene();
buildHorseSelectionUI();
setupRaceHorses();
spawnTrackHurdles();
requestAnimationFrame(animate);
