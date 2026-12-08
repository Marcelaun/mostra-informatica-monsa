// Audio Engine 100% procedural com Web Audio API para Motoboy 3D
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.engineOsc1 = null;
        this.engineOsc2 = null;
        this.engineGain = null;
        this.engineFilter = null;
        this.isPlayingEngine = false;
        this.lastRevLimiterTime = 0;
        this.muted = false;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.initialized = true;
            this.setupEngineSound();
        } catch (e) {
            console.warn("Web Audio API não suportada ou bloqueada:", e);
        }
    }

    ensureContext() {
        if (!this.initialized) {
            this.init();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setupEngineSound() {
        if (!this.ctx) return;

        // Oscilador 1 (Graves e pulso do pistão)
        this.engineOsc1 = this.ctx.createOscillator();
        this.engineOsc1.type = 'sawtooth';
        this.engineOsc1.frequency.setValueAtTime(45, this.ctx.currentTime);

        // Oscilador 2 (Harmônico / ronco do escapamento)
        this.engineOsc2 = this.ctx.createOscillator();
        this.engineOsc2.type = 'triangle';
        this.engineOsc2.frequency.setValueAtTime(90, this.ctx.currentTime);

        // Filtro passa-baixa para suavizar e dar corpo
        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.setValueAtTime(400, this.ctx.currentTime);
        this.engineFilter.Q.setValueAtTime(3.0, this.ctx.currentTime);

        // Controle de Ganho do Motor
        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.setValueAtTime(0.001, this.ctx.currentTime);

        // Conexões
        this.engineOsc1.connect(this.engineFilter);
        this.engineOsc2.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.ctx.destination);

        this.engineOsc1.start();
        this.engineOsc2.start();
        this.isPlayingEngine = true;
    }

    setBikeSoundProfile(modelKey) {
        this.currentModelKey = modelKey || 'cg160';
    }

    updateEngine(rpmRatio, throttle, isCortaGiro = false) {
        if (!this.initialized || !this.ctx || this.muted) return;

        const now = this.ctx.currentTime;
        let baseFreq = 38 + rpmRatio * 180;
        let filterMultiplier = 1.0;

        // Customização acústica por tipo de moto
        if (this.currentModelKey === 'pop110') {
            baseFreq = 48 + rpmRatio * 160;
            filterMultiplier = 0.9;
        } else if (this.currentModelKey === 'fazer250') {
            baseFreq = 36 + rpmRatio * 210;
            filterMultiplier = 1.1;
        } else if (this.currentModelKey === 'xre300') {
            baseFreq = 34 + rpmRatio * 220;
            filterMultiplier = 1.15;
        } else if (this.currentModelKey === 'hornet') {
            baseFreq = 54 + rpmRatio * 320; // 4 Cilindros gritando alto
            filterMultiplier = 1.4;
        } else if (this.currentModelKey === 'bmwgs') {
            baseFreq = 30 + rpmRatio * 175; // Motor Boxer 2 cilindros encorpado
            filterMultiplier = 1.25;
        }

        // Efeito corta giro (corta ignição com estalos rápidos)
        if (isCortaGiro && rpmRatio > 0.92) {
            if (now - this.lastRevLimiterTime > 0.05) {
                this.lastRevLimiterTime = now;
                this.playExhaustPop();
                this.engineGain.gain.setValueAtTime(0.02, now);
                this.engineGain.gain.linearRampToValueAtTime(0.2, now + 0.025);
            }
            baseFreq *= (Math.random() > 0.5 ? 0.92 : 1.06);
        } else {
            // Volume dinâmico
            const targetVol = throttle ? (0.12 + rpmRatio * 0.14) : (0.04 + rpmRatio * 0.06);
            this.engineGain.gain.setTargetAtTime(targetVol, now, 0.05);
        }

        this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
        this.engineOsc2.frequency.setTargetAtTime(baseFreq * 2.02, now, 0.04);

        // Abertura do filtro (mais aberto com acelerador fundo)
        const filterFreq = (350 + (throttle ? 700 : 200) + rpmRatio * 1600) * filterMultiplier;
        this.engineFilter.frequency.setTargetAtTime(filterFreq, now, 0.05);
    }

    // Estalo de escapamento (Pipoco / backfire)
    playExhaustPop() {
        if (!this.initialized || !this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140 + Math.random() * 80, now);
        osc.frequency.exponentialRampToValueAtTime(20, now + 0.06);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    // Buzina característica de motoboy ("Bi-bi!")
    playHorn() {
        this.ensureContext();
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(460, now);
        osc2.frequency.setValueAtTime(580, now);

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.18);
        osc2.stop(now + 0.18);
    }

    // Pneu cantando no asfalto (Freada brusca ou derrapagem)
    playTireSkid() {
        if (!this.initialized || !this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.12;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(900 + Math.random() * 300, now);
        filter.Q.setValueAtTime(4.0, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    // Batida / Colisão
    playCrash() {
        this.ensureContext();
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;

        // Som de impacto grave
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 0.4);

        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);

        // Ruído de amassado metálico
        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.1));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.35, now);
        noise.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Campainha de Casa ("Ding-Dong!")
    playDoorbell() {
        this.ensureContext();
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;

        // Ding (E5 - 659Hz)
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(659.25, now);
        gain1.gain.setValueAtTime(0.25, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.5);

        // Dong (C5 - 523Hz)
        const now2 = now + 0.35;
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(523.25, now2);
        gain2.gain.setValueAtTime(0.28, now2);
        gain2.gain.exponentialRampToValueAtTime(0.001, now2 + 0.65);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(now2);
        osc2.stop(now2 + 0.7);
    }

    // Som de trinco e porta abrindo
    playDoorOpen() {
        this.ensureContext();
        if (!this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.linearRampToValueAtTime(140, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Sucesso na entrega (Caixa registradora / Ding alegre)
    playDeliverySuccess() {
        this.ensureContext();
        if (!this.ctx || this.muted) return;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.4);
        });
    }

    // Ativação do Nitro
    playNitro() {
        if (!this.initialized || !this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.6);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.65);
    }

    // Som de raspar a rabeta no asfalto (Grau no limite)
    playSparkScrape() {
        if (!this.initialized || !this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.05;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2500, now);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Campainha da Casa (Ding-Dong agradável)
    playDoorbell() {
        if (!this.initialized || !this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        // Ding (E5 - 659 Hz)
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(659.25, now);
        gain1.gain.setValueAtTime(0.2, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.55);

        // Dong (C5 - 523 Hz com leve atraso)
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(523.25, now + 0.28);
        gain2.gain.setValueAtTime(0.001, now);
        gain2.gain.setValueAtTime(0.25, now + 0.28);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(now + 0.28);
        osc2.stop(now + 0.9);
    }

    // Abertura de porta de madeira / trinco
    playDoorOpen() {
        if (!this.initialized || !this.ctx || this.muted) return;
        const now = this.ctx.currentTime;
        // Clique da maçaneta
        const oscClick = this.ctx.createOscillator();
        const gainClick = this.ctx.createGain();
        oscClick.type = 'triangle';
        oscClick.frequency.setValueAtTime(800, now);
        oscClick.frequency.exponentialRampToValueAtTime(200, now + 0.08);
        gainClick.gain.setValueAtTime(0.18, now);
        gainClick.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        oscClick.connect(gainClick);
        gainClick.connect(this.ctx.destination);
        oscClick.start(now);
        oscClick.stop(now + 0.08);

        // Rangido suave de porta abrindo
        const oscCreak = this.ctx.createOscillator();
        const gainCreak = this.ctx.createGain();
        oscCreak.type = 'sawtooth';
        oscCreak.frequency.setValueAtTime(140, now + 0.06);
        oscCreak.frequency.linearRampToValueAtTime(280, now + 0.25);
        gainCreak.gain.setValueAtTime(0.001, now);
        gainCreak.gain.setValueAtTime(0.08, now + 0.07);
        gainCreak.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        oscCreak.connect(gainCreak);
        gainCreak.connect(this.ctx.destination);
        oscCreak.start(now + 0.06);
        oscCreak.stop(now + 0.32);
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.engineGain && this.ctx) {
            this.engineGain.gain.setValueAtTime(this.muted ? 0 : 0.08, this.ctx.currentTime);
        }
        return this.muted;
    }
}

window.soundEngine = new SoundEngine();
