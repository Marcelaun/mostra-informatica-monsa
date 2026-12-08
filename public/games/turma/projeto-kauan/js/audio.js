// Web Audio API Sound Synthesizer for Minecraft Three.js
// Procedural audio generation - no external audio files required!

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.masterVolume = 0.6;
        this.muted = false;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioCtx();
            this.initialized = true;
        } catch (e) {
            console.warn("AudioContext not supported or blocked", e);
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setVolume(val) {
        this.masterVolume = Math.max(0, Math.min(1, val));
    }

    setMuted(mute) {
        this.muted = mute;
    }

    // Helper to generate white noise buffer
    _createNoiseBuffer(duration = 0.2) {
        if (!this.ctx) return null;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    // Play footstep sound based on block type
    playStep(blockType = 'grass') {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const noiseBuffer = this._createNoiseBuffer(0.12);
        if (!noiseBuffer) return;

        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        let freq = 800;
        let q = 1.0;
        let gainVal = 0.2 * this.masterVolume;

        switch (blockType) {
            case 'wood':
            case 'planks':
            case 'log':
                filter.type = 'lowpass';
                freq = 450;
                gainVal = 0.35 * this.masterVolume;
                break;
            case 'stone':
            case 'cobblestone':
            case 'brick':
            case 'ore':
                filter.type = 'bandpass';
                freq = 1200;
                q = 2.0;
                gainVal = 0.3 * this.masterVolume;
                break;
            case 'sand':
                filter.type = 'lowpass';
                freq = 900;
                gainVal = 0.25 * this.masterVolume;
                break;
            case 'water':
                this.playSplash(0.3);
                return;
            default: // grass, dirt, leaves
                filter.type = 'bandpass';
                freq = 700;
                gainVal = 0.22 * this.masterVolume;
        }

        filter.frequency.setValueAtTime(freq, now);
        filter.Q.setValueAtTime(q, now);

        gain.gain.setValueAtTime(gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + 0.1);
    }

    // Play block place sound
    playPlace(blockType = 'grass') {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        // Low click thud + quick noise
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        let baseFreq = 160;
        if (blockType === 'wood' || blockType === 'planks') baseFreq = 220;
        if (blockType === 'stone' || blockType === 'brick') baseFreq = 300;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.08);

        oscGain.gain.setValueAtTime(0.4 * this.masterVolume, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc.connect(oscGain);
        oscGain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);

        // Little crunch
        this.playStep(blockType);
    }

    // Play block break sound
    playBreak(blockType = 'grass') {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const noiseBuffer = this._createNoiseBuffer(0.22);
        if (!noiseBuffer) return;

        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        let freq = 1000;
        if (blockType === 'wood' || blockType === 'planks') freq = 600;
        if (blockType === 'stone' || blockType === 'cobblestone') freq = 1500;
        if (blockType === 'glass') freq = 3200;

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.2);

        gain.gain.setValueAtTime(0.5 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + 0.2);
    }

    // Play jump sound
    playJump() {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);

        gain.gain.setValueAtTime(0.25 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Play splash sound
    playSplash(intensity = 0.5) {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const noiseBuffer = this._createNoiseBuffer(0.35);
        if (!noiseBuffer) return;

        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.35);

        gain.gain.setValueAtTime(0.4 * intensity * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + 0.35);
    }

    // Play hit / fall damage sound
    playHit() {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);

        gain.gain.setValueAtTime(0.5 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.18);
    }

    // UI Click sound
    playClick() {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(1760, now + 0.02);

        gain.gain.setValueAtTime(0.15 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.05);
    }

    // Explosion sound (TNT)
    playExplosion() {
        if (this.muted || !this.ctx) return;
        this.resume();

        const now = this.ctx.currentTime;
        const noiseBuffer = this._createNoiseBuffer(1.0);
        if (!noiseBuffer) return;

        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(50, now + 0.9);

        gain.gain.setValueAtTime(0.8 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
        noise.stop(now + 0.9);
    }
}

export const sound = new SoundEngine();
