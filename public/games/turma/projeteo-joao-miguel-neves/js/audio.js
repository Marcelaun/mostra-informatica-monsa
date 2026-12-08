/**
 * Moto Xtreme 3D - Sistema de Áudio Procedural (Web Audio API)
 * Gera som de motor realista, nitro, freada, colisões e moedas em tempo real.
 */
class SoundSystem {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.initialized = false;

        // Nós de Áudio do Motor
        this.engineOsc1 = null;
        this.engineOsc2 = null;
        this.engineGain = null;
        this.engineFilter = null;
        this.noiseNode = null;
        this.noiseGain = null;

        // Som de Nitro
        this.nitroNoise = null;
        this.nitroGain = null;
        this.nitroFilter = null;

        // Som de Freio
        this.skidGain = null;
        this.skidFilter = null;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.setupEngineSound();
            this.setupNitroSound();
            this.setupSkidSound();
            this.initialized = true;
        } catch (e) {
            console.warn("Web Audio API não suportada ou bloqueada:", e);
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setupEngineSound() {
        if (!this.ctx) return;

        // Oscilador 1: Onda dente de serra para os pistões
        this.engineOsc1 = this.ctx.createOscillator();
        this.engineOsc1.type = 'sawtooth';
        this.engineOsc1.frequency.setValueAtTime(45, this.ctx.currentTime);

        // Oscilador 2: Sub-grave para corpo do motor
        this.engineOsc2 = this.ctx.createOscillator();
        this.engineOsc2.type = 'triangle';
        this.engineOsc2.frequency.setValueAtTime(22.5, this.ctx.currentTime);

        // Filtro passa-baixa para o ronco esportivo
        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.setValueAtTime(280, this.ctx.currentTime);
        this.engineFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);

        // Controle de Ganho do Motor
        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.setValueAtTime(0.001, this.ctx.currentTime);

        // Ruído de escape
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        this.noiseNode = this.ctx.createBufferSource();
        this.noiseNode.buffer = noiseBuffer;
        this.noiseNode.loop = true;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.setValueAtTime(300, this.ctx.currentTime);
        noiseFilter.Q.setValueAtTime(1.5, this.ctx.currentTime);

        this.noiseGain = this.ctx.createGain();
        this.noiseGain.gain.setValueAtTime(0.02, this.ctx.currentTime);

        // Conexões
        this.engineOsc1.connect(this.engineFilter);
        this.engineOsc2.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);

        this.noiseNode.connect(noiseFilter);
        noiseFilter.connect(this.noiseGain);
        this.noiseGain.connect(this.engineGain);

        this.engineGain.connect(this.ctx.destination);

        this.engineOsc1.start();
        this.engineOsc2.start();
        this.noiseNode.start();
    }

    setupNitroSound() {
        if (!this.ctx) return;

        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        this.nitroNoise = this.ctx.createBufferSource();
        this.nitroNoise.buffer = noiseBuffer;
        this.nitroNoise.loop = true;

        this.nitroFilter = this.ctx.createBiquadFilter();
        this.nitroFilter.type = 'bandpass';
        this.nitroFilter.frequency.setValueAtTime(1200, this.ctx.currentTime);
        this.nitroFilter.Q.setValueAtTime(3.0, this.ctx.currentTime);

        this.nitroGain = this.ctx.createGain();
        this.nitroGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        this.nitroNoise.connect(this.nitroFilter);
        this.nitroFilter.connect(this.nitroGain);
        this.nitroGain.connect(this.ctx.destination);

        this.nitroNoise.start();
    }

    setupSkidSound() {
        if (!this.ctx) return;

        const bufferSize = this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const skidNoise = this.ctx.createBufferSource();
        skidNoise.buffer = noiseBuffer;
        skidNoise.loop = true;

        this.skidFilter = this.ctx.createBiquadFilter();
        this.skidFilter.type = 'bandpass';
        this.skidFilter.frequency.setValueAtTime(900, this.ctx.currentTime);
        this.skidFilter.Q.setValueAtTime(4.0, this.ctx.currentTime);

        this.skidGain = this.ctx.createGain();
        this.skidGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

        skidNoise.connect(this.skidFilter);
        this.skidFilter.connect(this.skidGain);
        this.skidGain.connect(this.ctx.destination);

        skidNoise.start();
    }

    updateEngine(rpmRatio, throttle, isBraking, isNitro) {
        if (!this.initialized || this.isMuted || !this.ctx) return;

        const now = this.ctx.currentTime;

        // Frequência do motor varia de 45Hz (marcha lenta) até ~240Hz (limite de giro)
        const targetFreq = 40 + (rpmRatio * 180) + (isNitro ? 30 : 0);
        this.engineOsc1.frequency.setTargetAtTime(targetFreq, now, 0.05);
        this.engineOsc2.frequency.setTargetAtTime(targetFreq * 0.5, now, 0.05);

        // Filtro abre mais quanto mais acelerado
        const cutoff = 260 + (rpmRatio * 1400) + (throttle ? 400 : 0);
        this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.06);

        // Volume do motor
        const targetVolume = 0.08 + (rpmRatio * 0.12) + (throttle ? 0.05 : 0);
        this.engineGain.gain.setTargetAtTime(targetVolume, now, 0.05);

        // Nitro
        if (isNitro) {
            this.nitroGain.gain.setTargetAtTime(0.18, now, 0.08);
            this.nitroFilter.frequency.setTargetAtTime(1400 + rpmRatio * 600, now, 0.08);
        } else {
            this.nitroGain.gain.setTargetAtTime(0.0001, now, 0.1);
        }

        // Cantada de pneu / freada
        if (isBraking && rpmRatio > 0.2) {
            this.skidGain.gain.setTargetAtTime(0.12, now, 0.04);
        } else {
            this.skidGain.gain.setTargetAtTime(0.0001, now, 0.08);
        }
    }

    playCoinSound() {
        if (!this.initialized || this.isMuted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.35);
    }

    playStuntSound() {
        if (!this.initialized || this.isMuted || !this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.06); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.12); // G5
        osc.frequency.setValueAtTime(1046.50, now + 0.18); // C6

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.45);
    }

    playCrashSound() {
        if (!this.initialized || this.isMuted || !this.ctx) return;

        const now = this.ctx.currentTime;

        // Ruído de impacto metálico e explosão
        const bufferSize = this.ctx.sampleRate * 0.8;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.2));
        }

        const crashSource = this.ctx.createBufferSource();
        crashSource.buffer = noiseBuffer;

        const crashFilter = this.ctx.createBiquadFilter();
        crashFilter.type = 'lowpass';
        crashFilter.frequency.setValueAtTime(800, now);
        crashFilter.frequency.exponentialRampToValueAtTime(80, now + 0.7);

        const crashGain = this.ctx.createGain();
        crashGain.gain.setValueAtTime(0.4, now);
        crashGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        crashSource.connect(crashFilter);
        crashFilter.connect(crashGain);
        crashGain.connect(this.ctx.destination);

        crashSource.start(now);

        // Silenciar motor temporariamente
        if (this.engineGain) {
            this.engineGain.gain.setValueAtTime(0.0001, now);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.ctx) {
            if (this.isMuted) {
                if (this.engineGain) this.engineGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
                if (this.nitroGain) this.nitroGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
                if (this.skidGain) this.skidGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
            }
        }
        return this.isMuted;
    }
}

window.soundSystem = new SoundSystem();
