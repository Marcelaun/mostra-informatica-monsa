/**
 * Audio Engine para Rancho Esperança - Jogo de Cavalo 3D
 * Sintetizador procedural completo usando Web Audio API
 * Sem dependência de arquivos externos - funciona 100% offline
 */

class HorseAudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.sfxGain = null;
        this.ambientGain = null;
        this.isMuted = false;
        this.initialized = false;
        this.ambientTimer = null;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.setValueAtTime(0.9, this.ctx.currentTime);
            this.sfxGain.connect(this.masterGain);

            this.ambientGain = this.ctx.createGain();
            this.ambientGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
            this.ambientGain.connect(this.masterGain);

            this.initialized = true;
            this.startAmbience();
        } catch (e) {
            console.warn("Web Audio API não suportada ou bloqueada:", e);
        }
    }

    resume() {
        if (!this.initialized) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        if (!this.initialized) this.init();
        this.isMuted = !this.isMuted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime);
        }
        return this.isMuted;
    }

    // Som de casco tocando o chão (Clip-clop)
    playHoofbeat(surface = 'grass', intensity = 0.5) {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        // Oscilador de corpo oco do casco
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        const baseFreq = surface === 'wood' ? 140 : (surface === 'dirt' ? 95 : 110);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq * (1 + (Math.random() * 0.15 - 0.07)), now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.08);

        // Ruído de impacto no solo
        const bufferSize = this.ctx.sampleRate * 0.04;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.4 * intensity, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.04);

        filter.type = surface === 'wood' ? 'bandpass' : 'lowpass';
        filter.frequency.setValueAtTime(surface === 'wood' ? 600 : 350, now);

        gain.gain.setValueAtTime(0.8 * intensity, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.connect(noiseGain);
        noiseGain.connect(this.sfxGain);

        osc.start(now);
        noise.start(now);
        osc.stop(now + 0.1);
        noise.stop(now + 0.05);
    }

    // Relincho expressivo do cavalo
    playWhinny() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        // LFO para o vibrato característico do relincho
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(14, now);
        lfoGain.gain.setValueAtTime(45, now);
        lfo.connect(osc.frequency);

        osc.type = 'sawtooth';
        // Envelope de frequência: começa agudo, sobe um pouco, e desce com tremor
        osc.frequency.setValueAtTime(550, now);
        osc.frequency.linearRampToValueAtTime(950, now + 0.2);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.5);
        osc.frequency.linearRampToValueAtTime(700, now + 0.9);
        osc.frequency.exponentialRampToValueAtTime(350, now + 1.4);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now);
        filter.Q.setValueAtTime(3, now);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.35, now + 0.15);
        gain.gain.setValueAtTime(0.35, now + 0.7);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        lfo.start(now);
        osc.start(now);
        lfo.stop(now + 1.45);
        osc.stop(now + 1.45);
    }

    // Bufada / Resfolegar carinhoso do cavalo
    playSnort() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.45;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            const flutter = 1 + 0.3 * Math.sin(i * 0.03);
            data[i] = (Math.random() * 2 - 1) * flutter * Math.exp(-i / (bufferSize * 0.4));
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(420, now);
        filter.Q.setValueAtTime(1.8, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        source.start(now);
    }

    // Mastigação crocante (maçã / cenoura)
    playEat() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        // Três pequenas mordidas
        for (let i = 0; i < 3; i++) {
            const delay = i * 0.18;
            const t = now + delay;

            // Barulho crocante
            const bufferSize = this.ctx.sampleRate * 0.08;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let j = 0; j < bufferSize; j++) {
                data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufferSize * 0.25));
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.setValueAtTime(1400, t);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.35, t);
            gain.gain.exponentialRampToValueAtTime(0.01, t + 0.08);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGain);

            noise.start(t);
        }
    }

    // Escovação de pelos
    playBrush() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2200, now);
        filter.Q.setValueAtTime(1.2, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(now);
    }

    // Splash de água / esponja
    playWater() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400 + Math.random() * 300, now);
        osc.frequency.exponentialRampToValueAtTime(1200 + Math.random() * 400, now + 0.08);

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Chime mágico de afeição / coração / item
    playChime(type = 'heart') {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const notes = type === 'collect' ? [523.25, 659.25, 783.99, 1046.50] : [587.33, 739.99, 880.00];
        notes.forEach((freq, idx) => {
            const t = now + idx * 0.07;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, t);

            gain.gain.setValueAtTime(0.18, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

            osc.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(t);
            osc.stop(t + 0.35);
        });
    }

    // Salto do cavalo (Whoosh)
    playJump() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.25);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        filter.frequency.linearRampToValueAtTime(1000, now + 0.25);

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.35);
    }

    // Pouso com impacto
    playLand() {
        if (!this.initialized || this.isMuted) return;
        this.playHoofbeat('dirt', 1.0);
        setTimeout(() => this.playHoofbeat('dirt', 0.8), 60);
    }

    // Derrubar vara de obstáculo (madeira caindo)
    playKnockdown() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.15);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Ambiência do campo (vento suave e passarinhos)
    startAmbience() {
        if (this.ambientTimer) return;

        const playBird = () => {
            if (!this.isMuted && this.initialized && this.ctx.state === 'running') {
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'sine';
                const base = 2400 + Math.random() * 800;
                osc.frequency.setValueAtTime(base, now);
                osc.frequency.linearRampToValueAtTime(base + 400, now + 0.05);
                osc.frequency.linearRampToValueAtTime(base - 200, now + 0.12);

                gain.gain.setValueAtTime(0.04, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

                osc.connect(gain);
                gain.connect(this.ambientGain);

                osc.start(now);
                osc.stop(now + 0.18);
            }
            this.ambientTimer = setTimeout(playBird, 3500 + Math.random() * 5000);
        };

        this.ambientTimer = setTimeout(playBird, 2000);
    }
}

// Instância global
window.audioEngine = new HorseAudioManager();
