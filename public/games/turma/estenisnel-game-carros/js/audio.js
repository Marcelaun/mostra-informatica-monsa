/**
 * TURBO APEX 3D - Audio System (Web Audio API)
 * Procedurally synthesized sound effects and background synthwave music.
 * Zero external audio files required, operates completely offline and lag-free.
 */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.musicMuted = false;
        this.initialized = false;

        // Sound nodes
        this.engineOsc1 = null;
        this.engineOsc2 = null;
        this.engineFilter = null;
        this.engineGain = null;

        this.skidSource = null;
        this.skidGain = null;
        this.skidFilter = null;

        this.nitroGain = null;
        this.nitroSource = null;

        // Music state
        this.musicGain = null;
        this.musicPlaying = false;
        this.musicStep = 0;
        this.musicInterval = null;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.7;
            this.masterGain.connect(this.ctx.destination);

            this.initEngineSound();
            this.initSkidSound();
            this.initNitroSound();
            this.initCurbSound();
            this.initWallScrapeSound();
            this.initMusicSystem();

            this.initialized = true;
        } catch (e) {
            console.warn("AudioContext not supported or blocked", e);
        }
    }

    resume() {
        if (!this.initialized) {
            this.init();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.masterGain) {
            this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.7, this.ctx.currentTime);
        }
        return this.isMuted;
    }

    toggleMusic() {
        this.musicMuted = !this.musicMuted;
        if (this.musicGain) {
            this.musicGain.gain.setValueAtTime(this.musicMuted ? 0 : 0.22, this.ctx.currentTime);
        }
        return !this.musicMuted;
    }

    /* ENGINE SOUND: Dual oscillator with waveshaping & dynamic low-pass */
    initEngineSound() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.setValueAtTime(0.001, now);

        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.setValueAtTime(350, now);
        this.engineFilter.Q.setValueAtTime(2.5, now);

        // Sub bass oscillator
        this.engineOsc1 = this.ctx.createOscillator();
        this.engineOsc1.type = 'sawtooth';
        this.engineOsc1.frequency.setValueAtTime(55, now);

        // Rumble oscillator
        this.engineOsc2 = this.ctx.createOscillator();
        this.engineOsc2.type = 'triangle';
        this.engineOsc2.frequency.setValueAtTime(110, now);

        this.engineOsc1.connect(this.engineFilter);
        this.engineOsc2.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.masterGain);

        this.engineOsc1.start();
        this.engineOsc2.start();
    }

    updateEngine(speedRatio, throttle, isBraking) {
        if (!this.initialized || !this.ctx || this.isMuted) return;

        const now = this.ctx.currentTime;
        // Gear calculation (1 to 6)
        const gearProgress = (speedRatio * 5) % 1;
        const gear = Math.floor(speedRatio * 5) + 1;
        const baseFreq = 45 + (gearProgress * 70) + (throttle * 25);

        this.engineOsc1.frequency.setTargetAtTime(baseFreq, now, 0.05);
        this.engineOsc2.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.05);

        // Filter opens with throttle
        const filterCutoff = 280 + (gearProgress * 950) + (throttle * 1200);
        this.engineFilter.frequency.setTargetAtTime(filterCutoff, now, 0.05);

        // Volume rises with speed and gas
        const targetVol = 0.12 + (throttle * 0.2) + (speedRatio * 0.15);
        this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
    }

    stopEngine() {
        if (this.engineGain) {
            this.engineGain.gain.setTargetAtTime(0.001, this.ctx.currentTime, 0.1);
        }
    }

    /* TIRE SKID SOUND: Bandpass filtered white noise */
    initSkidSound() {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        this.skidFilter = this.ctx.createBiquadFilter();
        this.skidFilter.type = 'bandpass';
        this.skidFilter.frequency.setValueAtTime(1100, this.ctx.currentTime);
        this.skidFilter.Q.setValueAtTime(3.5, this.ctx.currentTime);

        this.skidGain = this.ctx.createGain();
        this.skidGain.gain.setValueAtTime(0, this.ctx.currentTime);

        whiteNoise.connect(this.skidFilter);
        this.skidFilter.connect(this.skidGain);
        this.skidGain.connect(this.masterGain);

        whiteNoise.start();
    }

    updateSkid(slipIntensity) {
        if (!this.initialized || !this.skidGain || this.isMuted) return;
        const now = this.ctx.currentTime;
        const clamped = Math.min(Math.max(slipIntensity, 0), 1);
        this.skidGain.gain.setTargetAtTime(clamped * 0.35, now, 0.04);
        this.skidFilter.frequency.setTargetAtTime(800 + clamped * 600, now, 0.04);
    }

    /* NITRO BOOST SOUND: Turbine resonance + whoosh */
    initNitroSound() {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.7;
        }

        const source = this.ctx.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, this.ctx.currentTime);

        this.nitroGain = this.ctx.createGain();
        this.nitroGain.gain.setValueAtTime(0, this.ctx.currentTime);

        source.connect(filter);
        filter.connect(this.nitroGain);
        this.nitroGain.connect(this.masterGain);

        source.start();
    }

    setNitro(active) {
        if (!this.initialized || !this.nitroGain || this.isMuted) return;
        this.nitroGain.gain.setTargetAtTime(active ? 0.35 : 0, this.ctx.currentTime, 0.06);
    }

    /* CURB / RUMBLE STRIP SOUND: Low-frequency rhythmic staccato vibration */
    initCurbSound() {
        if (!this.ctx) return;
        this.curbOsc = this.ctx.createOscillator();
        this.curbOsc.type = 'triangle';
        this.curbOsc.frequency.setValueAtTime(75, this.ctx.currentTime);

        this.curbFilter = this.ctx.createBiquadFilter();
        this.curbFilter.type = 'lowpass';
        this.curbFilter.frequency.setValueAtTime(220, this.ctx.currentTime);

        this.curbGain = this.ctx.createGain();
        this.curbGain.gain.setValueAtTime(0, this.ctx.currentTime);

        this.curbOsc.connect(this.curbFilter);
        this.curbFilter.connect(this.curbGain);
        this.curbGain.connect(this.masterGain);

        this.curbOsc.start();
    }

    updateCurb(intensity) {
        if (!this.initialized || !this.curbGain || this.isMuted) return;
        const now = this.ctx.currentTime;
        const clamped = Math.min(Math.max(intensity, 0), 1);
        this.curbGain.gain.setTargetAtTime(clamped * 0.28, now, 0.03);
        this.curbOsc.frequency.setTargetAtTime(65 + clamped * 45, now, 0.03);
    }

    /* WALL SCRAPE SOUND: High-frequency metallic friction grind against Armco steel barriers */
    initWallScrapeSound() {
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            // Metallic gritty noise
            output[i] = (Math.random() * 2 - 1) * 0.8 + Math.sin(i * 0.15) * 0.2;
        }

        const scrapeNoise = this.ctx.createBufferSource();
        scrapeNoise.buffer = noiseBuffer;
        scrapeNoise.loop = true;

        this.wallScrapeFilter = this.ctx.createBiquadFilter();
        this.wallScrapeFilter.type = 'bandpass';
        this.wallScrapeFilter.frequency.setValueAtTime(2400, this.ctx.currentTime);
        this.wallScrapeFilter.Q.setValueAtTime(4.2, this.ctx.currentTime);

        this.wallScrapeGain = this.ctx.createGain();
        this.wallScrapeGain.gain.setValueAtTime(0, this.ctx.currentTime);

        scrapeNoise.connect(this.wallScrapeFilter);
        this.wallScrapeFilter.connect(this.wallScrapeGain);
        this.wallScrapeGain.connect(this.masterGain);

        scrapeNoise.start();
    }

    updateWallScrape(intensity) {
        if (!this.initialized || !this.wallScrapeGain || this.isMuted) return;
        const now = this.ctx.currentTime;
        const clamped = Math.min(Math.max(intensity, 0), 1);
        this.wallScrapeGain.gain.setTargetAtTime(clamped * 0.25, now, 0.04);
        if (clamped > 0.01) {
            this.wallScrapeFilter.frequency.setTargetAtTime(1800 + clamped * 1200, now, 0.04);
        }
    }

    /* SOUND FX: Collision, Beeps, Checkpoints */
    playCollision(intensity = 0.8) {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;
        const vol = Math.min(intensity, 1.0);

        // Layer 1: Low Chassis Crunch / Heavy Impact Thud
        const oscLow = this.ctx.createOscillator();
        const gainLow = this.ctx.createGain();
        oscLow.type = 'sawtooth';
        oscLow.frequency.setValueAtTime(140, now);
        oscLow.frequency.exponentialRampToValueAtTime(32, now + 0.24);

        gainLow.gain.setValueAtTime(Math.min(vol * 0.45, 0.55), now);
        gainLow.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

        oscLow.connect(gainLow);
        gainLow.connect(this.masterGain);
        oscLow.start(now);
        oscLow.stop(now + 0.26);

        // Layer 2: High-Pitch Metallic Armco Clang Resonance
        const oscMetal = this.ctx.createOscillator();
        const metalGain = this.ctx.createGain();
        const metalFilter = this.ctx.createBiquadFilter();

        oscMetal.type = 'triangle';
        oscMetal.frequency.setValueAtTime(680 + Math.random() * 120, now);
        oscMetal.frequency.exponentialRampToValueAtTime(240, now + 0.18);

        metalFilter.type = 'bandpass';
        metalFilter.frequency.setValueAtTime(950, now);
        metalFilter.Q.setValueAtTime(5.0, now);

        metalGain.gain.setValueAtTime(vol * 0.35, now);
        metalGain.gain.exponentialRampToValueAtTime(0.001, now + 0.20);

        oscMetal.connect(metalFilter);
        metalFilter.connect(metalGain);
        metalGain.connect(this.masterGain);
        oscMetal.start(now);
        oscMetal.stop(now + 0.20);
    }

    playCountdown(isFinal = false) {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = isFinal ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(isFinal ? 880 : 440, now);
        if (isFinal) {
            osc.frequency.exponentialRampToValueAtTime(1320, now + 0.2);
        }

        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isFinal ? 0.6 : 0.25));

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + (isFinal ? 0.6 : 0.25));
    }

    playCheckpoint() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;
        [523.25, 659.25, 783.99].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);

            gain.gain.setValueAtTime(0.18, now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.2);

            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now + idx * 0.05);
            osc.stop(now + idx * 0.05 + 0.2);
        });
    }

    playLapComplete() {
        if (!this.initialized || this.isMuted) return;
        const now = this.ctx.currentTime;
        [523, 659, 784, 1046].forEach((f, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + i * 0.08);

            gain.gain.setValueAtTime(0.25, now + i * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.35);

            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.35);
        });
    }

    playTurboBlowoff() {
        if (!this.initialized || !this.ctx || this.isMuted) return;
        const now = this.ctx.currentTime;

        // 1. Air release noise hiss
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.35);
        const noiseBuf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const out = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            out[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
        }
        const noiseSrc = this.ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;

        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.setValueAtTime(2200, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.35, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.masterGain);
        noiseSrc.start(now);

        // 2. Flutter tone
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.25);

        oscGain.gain.setValueAtTime(0.2, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

        osc.connect(oscGain);
        oscGain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    /* SYNTHWAVE PROCEDURAL BACKGROUND MUSIC */
    initMusicSystem() {
        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.setValueAtTime(0.22, this.ctx.currentTime);
        this.musicGain.connect(this.masterGain);
    }

    startMusic() {
        if (this.musicPlaying || !this.ctx) return;
        this.musicPlaying = true;
        this.musicStep = 0;

        // 130 BPM Synthwave Racing Rhythm
        const bpm = 128;
        const stepTime = (60 / bpm) / 4; // 16th notes

        // Cyberpunk synth chords & bass sequence
        const bassNotes = [36, 36, 36, 36, 39, 39, 41, 41, 36, 36, 36, 36, 44, 44, 43, 43];
        const arpeggio = [60, 63, 67, 72, 67, 63, 60, 63, 65, 68, 72, 75, 72, 68, 65, 68];

        this.musicInterval = setInterval(() => {
            if (!this.musicPlaying || this.musicMuted || !this.ctx) return;
            const now = this.ctx.currentTime;
            const step = this.musicStep % 16;

            // 1. Four-on-the-floor Kick (beats 0, 4, 8, 12)
            if (step % 4 === 0) {
                const kickOsc = this.ctx.createOscillator();
                const kickGain = this.ctx.createGain();
                kickOsc.frequency.setValueAtTime(140, now);
                kickOsc.frequency.exponentialRampToValueAtTime(38, now + 0.12);

                kickGain.gain.setValueAtTime(0.4, now);
                kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

                kickOsc.connect(kickGain);
                kickGain.connect(this.musicGain);
                kickOsc.start(now);
                kickOsc.stop(now + 0.15);
            }

            // 2. Snare / Clap on 4 and 12
            if (step === 4 || step === 12) {
                const snareFilter = this.ctx.createBiquadFilter();
                snareFilter.type = 'highpass';
                snareFilter.frequency.setValueAtTime(800, now);

                const noiseOsc = this.ctx.createOscillator();
                noiseOsc.type = 'triangle';
                noiseOsc.frequency.setValueAtTime(190, now);
                noiseOsc.frequency.exponentialRampToValueAtTime(60, now + 0.1);

                const snareGain = this.ctx.createGain();
                snareGain.gain.setValueAtTime(0.2, now);
                snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

                noiseOsc.connect(snareFilter);
                snareFilter.connect(snareGain);
                snareGain.connect(this.musicGain);
                noiseOsc.start(now);
                noiseOsc.stop(now + 0.15);
            }

            // 3. Hi-hat on offbeats
            if (step % 2 === 1) {
                const hatFilter = this.ctx.createBiquadFilter();
                hatFilter.type = 'highpass';
                hatFilter.frequency.setValueAtTime(7000, now);

                const hatOsc = this.ctx.createOscillator();
                hatOsc.type = 'square';
                hatOsc.frequency.setValueAtTime(12000, now);

                const hatGain = this.ctx.createGain();
                hatGain.gain.setValueAtTime(0.04, now);
                hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

                hatOsc.connect(hatFilter);
                hatFilter.connect(hatGain);
                hatGain.connect(this.musicGain);
                hatOsc.start(now);
                hatOsc.stop(now + 0.04);
            }

            // 4. Synth Bass
            const midiBass = bassNotes[step];
            const bassFreq = 440 * Math.pow(2, (midiBass - 69) / 12);
            const bassOsc = this.ctx.createOscillator();
            const bassGain = this.ctx.createGain();
            const bassFilter = this.ctx.createBiquadFilter();

            bassOsc.type = 'sawtooth';
            bassOsc.frequency.setValueAtTime(bassFreq, now);

            bassFilter.type = 'lowpass';
            bassFilter.frequency.setValueAtTime(450, now);
            bassFilter.Q.setValueAtTime(3, now);

            bassGain.gain.setValueAtTime(0.18, now);
            bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepTime * 0.9);

            bassOsc.connect(bassFilter);
            bassFilter.connect(bassGain);
            bassGain.connect(this.musicGain);
            bassOsc.start(now);
            bassOsc.stop(now + stepTime * 0.9);

            // 5. Arpeggio Lead
            if (step % 2 === 0) {
                const midiLead = arpeggio[step];
                const leadFreq = 440 * Math.pow(2, (midiLead - 69) / 12);
                const leadOsc = this.ctx.createOscillator();
                const leadGain = this.ctx.createGain();

                leadOsc.type = 'triangle';
                leadOsc.frequency.setValueAtTime(leadFreq, now);

                leadGain.gain.setValueAtTime(0.08, now);
                leadGain.gain.exponentialRampToValueAtTime(0.001, now + stepTime * 1.5);

                leadOsc.connect(leadGain);
                leadGain.connect(this.musicGain);
                leadOsc.start(now);
                leadOsc.stop(now + stepTime * 1.5);
            }

            this.musicStep++;
        }, stepTime * 1000);
    }

    stopMusic() {
        this.musicPlaying = false;
        if (this.musicInterval) {
            clearInterval(this.musicInterval);
            this.musicInterval = null;
        }
    }
}

// Global Sound Instance
window.soundEngine = new SoundEngine();
