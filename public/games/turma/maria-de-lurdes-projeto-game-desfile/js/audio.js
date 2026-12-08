/**
 * Fashion Runway 3D - Web Audio Synthesizer & Sound FX Engine
 * Pure Web Audio API: Zero external audio files required!
 */

class FashionAudioEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.musicPlaying = false;
        this.tempo = 122; // BPM Fashion Runway Groove
        this.stepTimer = null;
        this.currentStep = 0;
        this.filterFreq = 800; // Dressing room = warm muffle; Runway = bright open!
        this.targetFilterFreq = 800;
        
        // Volumes
        this.masterVolume = 0.8;
        this.musicVolume = 0.55;
        this.sfxVolume = 0.75;
    }

    init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();

        // Master Gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);

        // Music Bus with Dynamic Filter (Dressing room muffle vs Runway open sound)
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);

        this.filter = this.ctx.createBiquadFilter();
        this.filter.type = 'lowpass';
        this.filter.frequency.setValueAtTime(this.filterFreq, this.ctx.currentTime);
        this.filter.Q.setValueAtTime(2.5, this.ctx.currentTime);

        this.musicGain.connect(this.filter);
        this.filter.connect(this.masterGain);

        // SFX Bus
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
        this.sfxGain.connect(this.masterGain);
    }

    resume() {
        if (!this.ctx) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain && this.ctx) {
            this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.masterVolume, this.ctx.currentTime, 0.05);
        }
        return this.isMuted;
    }

    setMode(mode) {
        if (!this.ctx) return;
        // Dressing room: chic muffled lounge beat. Runway: fully opened sparkling dance beat!
        if (mode === 'runway') {
            this.targetFilterFreq = 18000;
        } else {
            this.targetFilterFreq = 1200;
        }
        if (this.filter) {
            this.filter.frequency.setTargetAtTime(this.targetFilterFreq, this.ctx.currentTime, 0.4);
        }
    }

    startMusic() {
        this.resume();
        if (this.musicPlaying) return;
        this.musicPlaying = true;
        this.currentStep = 0;
        this.scheduleNextTick();
    }

    stopMusic() {
        this.musicPlaying = false;
        if (this.stepTimer) {
            clearTimeout(this.stepTimer);
            this.stepTimer = null;
        }
    }

    scheduleNextTick() {
        if (!this.musicPlaying || !this.ctx) return;
        const secondsPerStep = (60 / this.tempo) / 4; // 16th notes
        
        this.playMusicStep(this.currentStep, this.ctx.currentTime);

        this.currentStep = (this.currentStep + 1) % 64; // 4-bar loop
        this.stepTimer = setTimeout(() => {
            this.scheduleNextTick();
        }, secondsPerStep * 1000);
    }

    playMusicStep(step, time) {
        if (this.isMuted || !this.ctx) return;

        const beatInBar = step % 16;
        const barIndex = Math.floor(step / 16);

        // 1. Kick Drum (Four on the floor: steps 0, 4, 8, 12)
        if (beatInBar % 4 === 0) {
            this.synthKick(time);
        }

        // 2. Snare / Clap (Steps 4 and 12)
        if (beatInBar === 4 || beatInBar === 12) {
            this.synthClap(time);
        }

        // 3. Hi-Hats (Off-beat open hat on 2, 6, 10, 14; closed hat on every even step)
        if (beatInBar % 2 === 0) {
            const isOpen = (beatInBar % 4 === 2);
            this.synthHiHat(time, isOpen);
        }

        // 4. Bassline (Deep chic runway bass pattern)
        const bassNotes = [
            // Bar 0: F# (46.25 Hz)
            [0, 46.25], [3, 46.25], [6, 46.25], [8, 46.25], [11, 51.91], [14, 46.25],
            // Bar 1: A (55.0 Hz)
            [0, 55.00], [3, 55.00], [6, 55.00], [8, 55.00], [10, 61.74], [14, 55.00],
            // Bar 2: B (61.74 Hz)
            [0, 61.74], [3, 61.74], [6, 61.74], [8, 61.74], [11, 69.30], [14, 61.74],
            // Bar 3: D (73.42 Hz) -> C# (69.30 Hz)
            [0, 73.42], [4, 73.42], [8, 69.30], [12, 69.30], [14, 65.41]
        ];

        const currentBarEvents = bassNotes.filter(n => Math.floor(step / 16) === barIndex && n[0] === beatInBar);
        if (currentBarEvents.length > 0) {
            this.synthBass(time, currentBarEvents[0][1]);
        }

        // 5. Glamour Chords (Lush Fashion Week pads on bar start and syncopated stabs)
        if (beatInBar === 0 || beatInBar === 6 || beatInBar === 10) {
            const chordRoots = [185.00, 220.00, 246.94, 293.66]; // F#, A, B, D
            const root = chordRoots[barIndex % chordRoots.length];
            const chord = [root, root * 1.2, root * 1.5, root * 1.88]; // Minor 9th color
            this.synthChordStab(time, chord, beatInBar === 0 ? 0.8 : 0.4);
        }

        // 6. Arpeggio Synth (16th note runway sparkle)
        if (beatInBar % 2 === 1) {
            const arpFreqs = [370.00, 440.00, 493.88, 587.33, 659.25, 739.99];
            const freq = arpFreqs[(step * 3) % arpFreqs.length];
            this.synthArp(time, freq);
        }
    }

    // Synthesizer Instruments
    synthKick(time) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, time);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.12);

        gain.gain.setValueAtTime(0.7, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.25);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(time);
        osc.stop(time + 0.25);
    }

    synthClap(time) {
        // Noise burst with snappy envelope
        const bufferSize = this.ctx.sampleRate * 0.15;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1200, time);
        filter.Q.setValueAtTime(3.0, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.45, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.15);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        noise.start(time);
        noise.stop(time + 0.15);
    }

    synthHiHat(time, isOpen) {
        const bufferSize = this.ctx.sampleRate * (isOpen ? 0.16 : 0.04);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7500, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(isOpen ? 0.35 : 0.2, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + (isOpen ? 0.15 : 0.04));

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        noise.start(time);
        noise.stop(time + (isOpen ? 0.16 : 0.05));
    }

    synthBass(time, freq) {
        const osc = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);

        sub.type = 'sine';
        sub.frequency.setValueAtTime(freq / 2, time);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, time);
        filter.Q.setValueAtTime(3.0, time);

        gain.gain.setValueAtTime(0.4, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + 0.28);

        osc.connect(filter);
        sub.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain);

        osc.start(time);
        sub.start(time);
        osc.stop(time + 0.3);
        sub.stop(time + 0.3);
    }

    synthChordStab(time, chord, duration) {
        chord.forEach(freq => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, time);

            gain.gain.setValueAtTime(0.12, time);
            gain.gain.exponentialRampToValueAtTime(0.005, time + duration);

            osc.connect(gain);
            gain.connect(this.musicGain);

            osc.start(time);
            osc.stop(time + duration);
        });
    }

    synthArp(time, freq) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

        osc.connect(gain);
        gain.connect(this.musicGain);

        osc.start(time);
        osc.stop(time + 0.12);
    }

    // ================= SFX =================

    playClick() {
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1400, this.ctx.currentTime + 0.04);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.04);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
    }

    playEquip() {
        // Shimmering harp sparkle
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.04);
            gain.gain.setValueAtTime(0.25, now + idx * 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.25);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + idx * 0.04);
            osc.stop(now + idx * 0.04 + 0.25);
        });
    }

    playHeelStep() {
        // High heel clack tap on runway floor
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Wood/marble click
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(650, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.04);

        // Tap snap
        const bufferSize = this.ctx.sampleRate * 0.03;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 80);
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2400, now);
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.35, now);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.sfxGain);

        osc.start(now);
        osc.stop(now + 0.05);
        noise.start(now);
        noise.stop(now + 0.04);
    }

    playCameraFlash() {
        // High-fashion DSLR shutter click + flash discharge
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Shutter snap
        const bufferSize = this.ctx.sampleRate * 0.08;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (i < 400 ? 1 : 0.3) * Math.exp(-i / 500);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2000, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(now);
        noise.stop(now + 0.09);

        // Flash recharge high whine
        const whine = this.ctx.createOscillator();
        const whineGain = this.ctx.createGain();
        whine.type = 'sine';
        whine.frequency.setValueAtTime(3200, now + 0.03);
        whine.frequency.exponentialRampToValueAtTime(6400, now + 0.2);
        whineGain.gain.setValueAtTime(0.08, now + 0.03);
        whineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        whine.connect(whineGain);
        whineGain.connect(this.sfxGain);
        whine.start(now + 0.03);
        whine.stop(now + 0.2);
    }

    playPoseSuccess() {
        // Perfect pose chime
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const chord = [587.33, 739.99, 880.00, 1174.66]; // D maj
        chord.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.03);
            gain.gain.setValueAtTime(0.3, now + idx * 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.5);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + idx * 0.03);
            osc.stop(now + idx * 0.03 + 0.55);
        });
    }

    playApplause() {
        // Roaring fashion audience applause
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const duration = 2.5;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            // Clapping burst overlay
            const clapProb = Math.sin(i / 1500) * 0.3 + 0.5;
            const burst = Math.random() < 0.05 ? (Math.random() * 2 - 1) * 1.5 : 0;
            data[i] = (Math.random() * 2 - 1) * 0.4 + burst;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.Q.setValueAtTime(1.2, now);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.65, now + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);

        noise.start(now);
        noise.stop(now + duration);
    }

    playFanfare() {
        // Grand Haute-Couture finale fanfare
        this.resume();
        if (this.isMuted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const melody = [
            { f: 587.33, t: 0.0, d: 0.2 },
            { f: 739.99, t: 0.2, d: 0.2 },
            { f: 880.00, t: 0.4, d: 0.3 },
            { f: 1174.66, t: 0.7, d: 0.9 }
        ];

        melody.forEach(note => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(note.f, now + note.t);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1800, now + note.t);

            gain.gain.setValueAtTime(0.3, now + note.t);
            gain.gain.exponentialRampToValueAtTime(0.001, now + note.t + note.d);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGain);

            osc.start(now + note.t);
            osc.stop(now + note.t + note.d);
        });
    }
}

// Global instance
window.fashionAudio = new FashionAudioEngine();
