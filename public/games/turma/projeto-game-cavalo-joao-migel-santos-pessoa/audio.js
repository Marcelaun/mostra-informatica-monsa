// Sistema de Áudio Sintetizado Web Audio API para o Jogo de Cavalo
class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.gallopTimer = 0;
        this.isBgmPlaying = false;
        this.bgmOscs = [];
        this.initOnInteraction();
    }

    initOnInteraction() {
        const unlock = () => {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    this.ctx = new AudioCtx();
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            window.removeEventListener('click', unlock);
            window.removeEventListener('keydown', unlock);
            window.removeEventListener('touchstart', unlock);
        };
        window.addEventListener('click', unlock);
        window.addEventListener('keydown', unlock);
        window.addEventListener('touchstart', unlock);
    }

    ensureContext() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        if (!this.enabled && this.isBgmPlaying) {
            this.stopBgm();
        }
        return this.enabled;
    }

    // Som de Ferradura / Galope "Clip-Clop"
    playGallop(speedRatio = 1) {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;

        // Primeiro toque do casco (Clip)
        this.createHoofBeat(now, 180, 0.04, 0.22);
        // Segundo toque do casco ligeiramente depois (Clop)
        const delay = Math.max(0.06, 0.12 / speedRatio);
        this.createHoofBeat(now + delay, 130, 0.05, 0.18);
    }

    createHoofBeat(time, baseFreq, duration, volume) {
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(baseFreq, time);
            osc.frequency.exponentialRampToValueAtTime(45, time + duration);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(400, time);

            gain.gain.setValueAtTime(volume, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(time);
            osc.stop(time + duration);
        } catch (e) {
            // Audio ignore
        }
    }

    // Salto do cavalo (Whoosh)
    playJump() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(160, now);
            osc.frequency.exponentialRampToValueAtTime(520, now + 0.25);

            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.3);
        } catch (e) {}
    }

    // Coleta de Ferradura Dourada (Chime de Moeda)
    playCoin() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc1.type = 'sine';
            osc2.type = 'triangle';

            osc1.frequency.setValueAtTime(987.77, now); // B5
            osc1.frequency.setValueAtTime(1318.51, now + 0.08); // E6

            osc2.frequency.setValueAtTime(987.77 * 2, now);
            osc2.frequency.setValueAtTime(1318.51 * 2, now + 0.08);

            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.ctx.destination);

            osc1.start(now);
            osc2.start(now);
            osc1.stop(now + 0.35);
            osc2.stop(now + 0.35);
        } catch (e) {}
    }

    // Salto Perfeito! (Fanfarra rápida)
    playPerfectJump() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            const notes = [523.25, 659.25, 783.99, 1046.50]; // C E G C
            notes.forEach((freq, idx) => {
                const now = this.ctx.currentTime + (idx * 0.05);
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now);

                gain.gain.setValueAtTime(0.18, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + 0.25);
            });
        } catch (e) {}
    }

    // Tropeço em obstáculo (Thud)
    playHit() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(90, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.2);

            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.25);
        } catch (e) {}
    }

    // Relincho do Cavalo (Neigh) sintetizado com FM
    playWhinny() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const carrier = this.ctx.createOscillator();
            const mod = this.ctx.createOscillator();
            const modGain = this.ctx.createGain();
            const mainGain = this.ctx.createGain();

            carrier.type = 'sawtooth';
            mod.type = 'sine';

            // Modulador de vibrato
            mod.frequency.setValueAtTime(14, now);
            modGain.gain.setValueAtTime(70, now);

            mod.connect(carrier.frequency);

            // Frequência do relincho
            carrier.frequency.setValueAtTime(500, now);
            carrier.frequency.linearRampToValueAtTime(950, now + 0.25);
            carrier.frequency.linearRampToValueAtTime(700, now + 0.55);
            carrier.frequency.exponentialRampToValueAtTime(350, now + 0.9);

            mainGain.gain.setValueAtTime(0.01, now);
            mainGain.gain.linearRampToValueAtTime(0.2, now + 0.1);
            mainGain.gain.linearRampToValueAtTime(0.2, now + 0.6);
            mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

            carrier.connect(mainGain);
            mainGain.connect(this.ctx.destination);

            mod.start(now);
            carrier.start(now);
            mod.stop(now + 0.9);
            carrier.stop(now + 0.9);
        } catch (e) {}
    }

    // Chicote / Turbo
    playWhip() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);

            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.12);
        } catch (e) {}
    }

    // Fanfarra de Vitória
    playVictory() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        try {
            // Melodia triunfante: C4, G4, C5, E5, G5
            const notes = [
                { f: 523.25, d: 0.18, pause: 0.0 },
                { f: 659.25, d: 0.18, pause: 0.2 },
                { f: 783.99, d: 0.18, pause: 0.4 },
                { f: 1046.50, d: 0.6, pause: 0.62 }
            ];

            notes.forEach(n => {
                const now = this.ctx.currentTime + n.pause;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(n.f, now);

                gain.gain.setValueAtTime(0.28, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + n.d);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(now);
                osc.stop(now + n.d);
            });
        } catch (e) {}
    }

    // Trilha Sonora Dinâmica de Corrida Sintetizada
    startBgm() {
        if (!this.enabled || this.isBgmPlaying) return;
        this.ensureContext();
        if (!this.ctx) return;

        this.isBgmPlaying = true;
        this.bgmStep = 0;
        this.bgmBassLine = [110, 110, 146.83, 130.81, 110, 110, 164.81, 146.83]; // A2, D3, C3, E3

        this.bgmInterval = setInterval(() => {
            if (!this.isBgmPlaying || !this.enabled) return;
            const now = this.ctx.currentTime;
            const freq = this.bgmBassLine[this.bgmStep % this.bgmBassLine.length];

            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(320, now);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.18);

            this.bgmStep++;
        }, 160);
    }

    stopBgm() {
        this.isBgmPlaying = false;
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }
}

const sounds = new SoundManager();
