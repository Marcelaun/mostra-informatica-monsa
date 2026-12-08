/**
 * Audio Engine para o Game de Grau (Web Audio API)
 * 100% sintetizado em tempo real:
 * - Ronco realista do motor (160cc / monocilíndrico & 4 cilindros esportivo)
 * - Corte de Giro ("Pá-pá-pá-pá!")
 * - Faíscas da rabeta raspando no asfalto
 * - Estalos de escapamento (backfire)
 * - Cantada de pneu / frenagem
 * - Batida de Funk/Phonk urbana opcional
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.isMuted = false;
        this.isRadioPlaying = false;

        // Motor
        this.motorOsc1 = null;
        this.motorOsc2 = null;
        this.motorSubOsc = null;
        this.motorFilter = null;
        this.motorGain = null;

        // Raspagem de rabeta
        this.scrapeNoiseNode = null;
        this.scrapeGain = null;
        this.isScraping = false;

        // Corte de giro
        this.isCutting = false;
        this.lastCutTime = 0;

        // Rádio / Beat
        this.radioInterval = null;
        this.radioStep = 0;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();

            this.setupMotor();
            this.setupScrape();
            this.initialized = true;
            console.log("Web Audio inicializado com sucesso.");
        } catch (e) {
            console.warn("Falha ao inicializar Web Audio:", e);
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setupMotor() {
        if (!this.ctx) return;

        // Nó mestre do motor
        this.motorGain = this.ctx.createGain();
        this.motorGain.gain.setValueAtTime(0.0, this.ctx.currentTime);

        // Filtro passa-baixa para dar o corpo e abafar na marcha lenta
        this.motorFilter = this.ctx.createBiquadFilter();
        this.motorFilter.type = 'lowpass';
        this.motorFilter.frequency.setValueAtTime(350, this.ctx.currentTime);
        this.motorFilter.Q.setValueAtTime(4.0, this.ctx.currentTime);

        // Distorção leve tipo escape aberto ("boca 8 / torbal")
        const waveshaper = this.ctx.createWaveShaper();
        waveshaper.curve = this.makeDistortionCurve(18);

        // Oscilador 1: Dente de serra (pulsos de explosão)
        this.motorOsc1 = this.ctx.createOscillator();
        this.motorOsc1.type = 'sawtooth';
        this.motorOsc1.frequency.setValueAtTime(38, this.ctx.currentTime);

        // Oscilador 2: Quadrada sutil (ressonância do tubo de escape)
        this.motorOsc2 = this.ctx.createOscillator();
        this.motorOsc2.type = 'triangle';
        this.motorOsc2.frequency.setValueAtTime(76, this.ctx.currentTime);

        // Sub-baixo para dar peso
        this.motorSubOsc = this.ctx.createOscillator();
        this.motorSubOsc.type = 'sine';
        this.motorSubOsc.frequency.setValueAtTime(19, this.ctx.currentTime);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
        this.motorSubOsc.connect(subGain);

        this.motorOsc1.connect(this.motorFilter);
        this.motorOsc2.connect(this.motorFilter);
        subGain.connect(this.motorFilter);

        this.motorFilter.connect(waveshaper);
        waveshaper.connect(this.motorGain);
        this.motorGain.connect(this.ctx.destination);

        this.motorOsc1.start();
        this.motorOsc2.start();
        this.motorSubOsc.start();
    }

    makeDistortionCurve(amount) {
        const k = typeof amount === 'number' ? amount : 50;
        const n_samples = 44100;
        const curve = new Float32Array(n_samples);
        const deg = Math.PI / 180;
        for (let i = 0; i < n_samples; ++i) {
            const x = (i * 2) / n_samples - 1;
            curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
        }
        return curve;
    }

    setupScrape() {
        if (!this.ctx) return;

        // Buffer de ruído branco para o atrito metálico das faíscas
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        // Filtro passa-faixa agudo
        const scrapeFilter = this.ctx.createBiquadFilter();
        scrapeFilter.type = 'bandpass';
        scrapeFilter.frequency.setValueAtTime(3200, this.ctx.currentTime);
        scrapeFilter.Q.setValueAtTime(3.0, this.ctx.currentTime);

        this.scrapeGain = this.ctx.createGain();
        this.scrapeGain.gain.setValueAtTime(0.0, this.ctx.currentTime);

        whiteNoise.connect(scrapeFilter);
        scrapeFilter.connect(this.scrapeGain);
        this.scrapeGain.connect(this.ctx.destination);

        whiteNoise.start();
    }

    updateMotor(rpmRatio, throttle, isLimiter) {
        if (!this.initialized || this.isMuted) return;

        const now = this.ctx.currentTime;

        // Frequência base: 35Hz (marcha lenta) até 260Hz (corte de giro)
        const baseFreq = 35 + Math.pow(rpmRatio, 1.4) * 220;

        if (isLimiter) {
            // Efeito realista de CORTE DE GIRO ("PÁ-PÁ-PÁ-PÁ!")
            const cutPeriod = 0.055; // 18 cortes por segundo
            const timeSinceLast = now - this.lastCutTime;
            
            if (timeSinceLast > cutPeriod) {
                this.lastCutTime = now;
                // Pop de corte
                this.motorGain.gain.setValueAtTime(0.02, now);
                this.motorGain.gain.setValueAtTime(0.35, now + 0.02);
                this.motorOsc1.frequency.setValueAtTime(baseFreq * 1.05, now);
                this.triggerBackfire(true);
            }
        } else {
            // Aceleração normal contínua
            this.motorOsc1.frequency.setTargetAtTime(baseFreq, now, 0.04);
            this.motorOsc2.frequency.setTargetAtTime(baseFreq * 2.01, now, 0.04);
            this.motorSubOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.04);

            // Abertura do filtro proporcional ao acelerador
            const filterCutoff = 350 + (throttle * 3200) + (rpmRatio * 2500);
            this.motorFilter.frequency.setTargetAtTime(filterCutoff, now, 0.05);

            // Volume do motor
            const targetVolume = 0.12 + (throttle * 0.18) + (rpmRatio * 0.12);
            this.motorGain.gain.setTargetAtTime(targetVolume, now, 0.05);
        }
    }

    // Estalo forte de escape (Backfire)
    triggerBackfire(isHighRpm = false) {
        if (!this.initialized || this.isMuted) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(isHighRpm ? 140 : 90, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(isHighRpm ? 800 : 500, now);
        filter.Q.setValueAtTime(1.5, now);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.09);
    }

    // Som de raspar a rabeta no asfalto com faíscas
    setScraping(scraping, intensity = 1.0) {
        if (!this.initialized || !this.scrapeGain) return;
        const now = this.ctx.currentTime;
        if (scraping && !this.isMuted) {
            const vol = Math.min(0.45, 0.2 + intensity * 0.25);
            this.scrapeGain.gain.setTargetAtTime(vol, now, 0.03);
            this.isScraping = true;
        } else {
            this.scrapeGain.gain.setTargetAtTime(0.0, now, 0.05);
            this.isScraping = false;
        }
    }

    // Cantada de pneu
    playTireSkid() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.8;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(950, now);
        filter.Q.setValueAtTime(6.0, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    // Som de colisão / queda
    playCrash() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        // Impacto grave
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 0.5);

        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.6);

        // Ferro batendo
        this.triggerBackfire(false);
    }

    // Buzina clássica de motoca (BIBI!)
    playHorn() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(440, now);
        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(495, now);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.setValueAtTime(0.3, now + 0.16);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.22);
        osc2.stop(now + 0.22);
    }

    // Sintetizador procedural de Rádio Funk / Phonk Urbano (130 BPM)
    toggleRadio() {
        if (!this.initialized) this.init();
        this.resume();

        if (this.isRadioPlaying) {
            this.stopRadio();
            return false;
        } else {
            this.startRadio();
            return true;
        }
    }

    startRadio() {
        if (this.radioInterval) clearInterval(this.radioInterval);
        this.isRadioPlaying = true;
        this.radioStep = 0;

        const stepTime = (60 / 130) / 4 * 1000; // 16th notes a 130 BPM
        this.radioInterval = setInterval(() => {
            this.playBeatStep(this.radioStep % 16);
            this.radioStep++;
        }, stepTime);
    }

    stopRadio() {
        if (this.radioInterval) {
            clearInterval(this.radioInterval);
            this.radioInterval = null;
        }
        this.isRadioPlaying = false;
    }

    playBeatStep(step) {
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Kick de 808 / Funk Tambor nos passos 0, 4, 7, 10, 12
        if (step === 0 || step === 4 || step === 7 || step === 10 || step === 12) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(45, now + 0.18);
            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.22);
        }

        // Snare / Caixa seca com estalo nos passos 4, 12
        if (step === 4 || step === 12) {
            const bufferSize = this.ctx.sampleRate * 0.1;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1);
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            noise.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start(now);
        }

        // Hi-Hat metálico contínuo
        if (step % 2 === 0) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'highpass';
            osc.frequency.setValueAtTime(9000, now);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.05);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.motorGain) {
            this.motorGain.gain.setValueAtTime(this.isMuted ? 0 : 0.15, this.ctx ? this.ctx.currentTime : 0);
        }
        return this.isMuted;
    }
}

window.soundEngine = new SoundEngine();

