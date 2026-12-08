// Web Audio API Synthesizer for CyberMoto 3D
// Fully procedural audio: engine, turbo, crash, skid, near-miss, and synthwave soundtrack!

export class SoundFX {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.muted = false;
        this.musicMuted = false;
        
        // Engine sound nodes
        this.engineOsc1 = null;
        this.engineOsc2 = null;
        this.engineSub = null;
        this.engineFilter = null;
        this.engineGain = null;
        this.engineDistortion = null;

        // Music synth nodes
        this.musicInterval = null;
        this.musicGain = null;
        this.musicStep = 0;
        this.bpm = 124;
    }

    init() {
        if (this.initialized) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        this.initialized = true;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.7;
        this.masterGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.8;
        this.sfxGain.connect(this.masterGain);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.35;
        this.musicGain.connect(this.masterGain);

        this.initEngineSynth();
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Procedural distortion curve
    makeDistortionCurve(amount = 20) {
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

    initEngineSynth() {
        if (!this.ctx) return;

        // Dual sawtooth oscillators for aggressive motorcycle exhaust timbre
        this.engineOsc1 = this.ctx.createOscillator();
        this.engineOsc1.type = 'sawtooth';
        this.engineOsc1.frequency.value = 55;

        this.engineOsc2 = this.ctx.createOscillator();
        this.engineOsc2.type = 'triangle';
        this.engineOsc2.frequency.value = 27.5;

        // Sub thumper for exhaust pop
        this.engineSub = this.ctx.createOscillator();
        this.engineSub.type = 'square';
        this.engineSub.frequency.value = 110;

        const subGain = this.ctx.createGain();
        subGain.gain.value = 0.15;
        this.engineSub.connect(subGain);

        // Lowpass filter responsive to throttle
        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.value = 350;
        this.engineFilter.Q.value = 3.5;

        // Waveshaper for grit
        this.engineDistortion = this.ctx.createWaveShaper();
        this.engineDistortion.curve = this.makeDistortionCurve(15);
        this.engineDistortion.oversample = '2x';

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0; // Off until started

        this.engineOsc1.connect(this.engineFilter);
        this.engineOsc2.connect(this.engineFilter);
        subGain.connect(this.engineFilter);

        this.engineFilter.connect(this.engineDistortion);
        this.engineDistortion.connect(this.engineGain);
        this.engineGain.connect(this.sfxGain);

        this.engineOsc1.start();
        this.engineOsc2.start();
        this.engineSub.start();
    }

    updateEngine(rpmRatio, throttle, isBraking) {
        if (!this.initialized || !this.engineGain || this.muted) return;

        const baseFreq = 45 + rpmRatio * 180; // 45Hz to ~225Hz
        const now = this.ctx.currentTime;

        this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
        this.engineOsc2.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.05);
        this.engineSub.frequency.setTargetAtTime(baseFreq * 2, now, 0.05);

        // Filter opens with throttle
        const filterTarget = 300 + throttle * 1600 + (rpmRatio * 900);
        this.engineFilter.frequency.setTargetAtTime(filterTarget, now, 0.04);

        // Volume
        const targetVol = 0.22 + (throttle * 0.28) + (rpmRatio * 0.15);
        this.engineGain.gain.setTargetAtTime(targetVol, now, 0.05);
    }

    startEngine() {
        if (!this.initialized) this.init();
        if (this.engineGain) {
            this.engineGain.gain.setTargetAtTime(0.2, this.ctx.currentTime, 0.1);
        }
    }

    stopEngine() {
        if (this.engineGain && this.ctx) {
            this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.1);
        }
    }

    playNitro() {
        if (!this.initialized || this.muted) return;
        const now = this.ctx.currentTime;

        // White noise whoosh
        const bufferSize = this.ctx.sampleRate * 1.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(600, now);
        filter.frequency.exponentialRampToValueAtTime(3200, now + 0.3);
        filter.Q.value = 2.0;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.35, now + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        // Bass punch
        const sub = this.ctx.createOscillator();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(35, now + 0.4);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.5, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        sub.connect(subGain);
        subGain.connect(this.sfxGain);

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        whiteNoise.start(now);
        sub.start(now);
        sub.stop(now + 0.5);
    }

    playNearMiss() {
        if (!this.initialized || this.muted) return;
        const now = this.ctx.currentTime;

        // Doppler whoosh
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.25);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.3);
    }

    playBrakeSkid() {
        if (!this.initialized || this.muted) return;
        const now = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * 0.7;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, now);
        filter.Q.value = 8;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(now);
    }

    playCrash() {
        if (!this.initialized || this.muted) return;
        const now = this.ctx.currentTime;

        // Heavy sub explosion
        const sub = this.ctx.createOscillator();
        sub.type = 'triangle';
        sub.frequency.setValueAtTime(160, now);
        sub.frequency.exponentialRampToValueAtTime(20, now + 0.8);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.8, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        sub.connect(subGain);
        subGain.connect(this.sfxGain);
        sub.start(now);
        sub.stop(now + 1.0);

        // Metal crunch noise
        const bufferSize = this.ctx.sampleRate * 0.8;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.2));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2500, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.7);

        noise.connect(filter);
        filter.connect(this.sfxGain);
        noise.start(now);
    }

    playPickup() {
        if (!this.initialized || this.muted) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.setValueAtTime(880.00, now + 0.08); // A5
        osc.frequency.setValueAtTime(1174.66, now + 0.16); // D6

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.35);
    }

    // Procedural 80s Synthwave Radio
    startSynthwaveMusic() {
        if (!this.initialized) this.init();
        if (this.musicInterval) return;

        // Bassline notes (Frequencies in Hz for D minor synthwave progression: D2, F2, G2, A2, C2)
        const bassNotes = [
            73.42, 73.42, 73.42, 73.42, // D2
            73.42, 73.42, 87.31, 98.00, // D2, F2, G2
            65.41, 65.41, 65.41, 65.41, // C2
            87.31, 87.31, 110.0, 98.00  // F2, A2, G2
        ];

        // Lead / Arp notes
        const arpNotes = [
            293.66, 349.23, 440.0, 523.25, // D4, F4, A4, C5
            392.00, 349.23, 440.0, 293.66,
            261.63, 329.63, 392.0, 523.25,
            349.23, 440.0, 587.33, 440.0
        ];

        const stepTime = (60 / this.bpm) / 4; // 16th notes

        this.musicInterval = setInterval(() => {
            if (this.musicMuted || this.muted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const step = this.musicStep % 16;

            // Bass note trigger on 16th notes
            const bassFreq = bassNotes[step];
            const bassOsc = this.ctx.createOscillator();
            bassOsc.type = 'sawtooth';
            bassOsc.frequency.setValueAtTime(bassFreq, now);

            const bassFilter = this.ctx.createBiquadFilter();
            bassFilter.type = 'lowpass';
            bassFilter.frequency.setValueAtTime(450, now);
            bassFilter.frequency.exponentialRampToValueAtTime(120, now + stepTime * 0.9);

            const bGain = this.ctx.createGain();
            bGain.gain.setValueAtTime(0.18, now);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + stepTime * 0.9);

            bassOsc.connect(bassFilter);
            bassFilter.connect(bGain);
            bGain.connect(this.musicGain);

            bassOsc.start(now);
            bassOsc.stop(now + stepTime * 0.95);

            // Snare / Clap on beat 4 and 12
            if (step === 4 || step === 12) {
                this.playSynthSnare(now);
            }

            // Kick on 0, 4, 8, 12 (Four-on-the-floor)
            if (step % 4 === 0) {
                this.playSynthKick(now);
            }

            // High Arpeggio (every other step)
            if (step % 2 === 0) {
                const arpFreq = arpNotes[(step / 2) % arpNotes.length];
                const arpOsc = this.ctx.createOscillator();
                arpOsc.type = 'triangle';
                arpOsc.frequency.setValueAtTime(arpFreq, now);

                const aGain = this.ctx.createGain();
                aGain.gain.setValueAtTime(0.08, now);
                aGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

                arpOsc.connect(aGain);
                aGain.connect(this.musicGain);

                arpOsc.start(now);
                arpOsc.stop(now + 0.2);
            }

            this.musicStep++;
        }, stepTime * 1000);
    }

    playSynthKick(time) {
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, time);
        osc.frequency.exponentialRampToValueAtTime(38, time + 0.12);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(time);
        osc.stop(time + 0.16);
    }

    playSynthSnare(time) {
        const bufferSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.05));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1000, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.18, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);
        noise.start(time);
    }

    stopMusic() {
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.7, this.ctx.currentTime);
        }
        return this.muted;
    }
}
