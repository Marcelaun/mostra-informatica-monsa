// Procedural Audio Engine for The Vampire Diaries 3D Game using Web Audio API
class TVDAudioEngine {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.ambientGain = null;
        this.heartbeatInterval = null;
        this.currentBpm = 60;
        this.isHeartbeatPlaying = false;
        this.ambientNodes = [];
    }

    init() {
        if (this.ctx) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();
        
        // Master Ambient Node
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);

        this.startAmbientSoundtrack();
    }

    resume() {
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

    // Gothic Ambient Drone (Dark cello/organ low chords with night wind)
    startAmbientSoundtrack() {
        if (!this.ctx || this.ambientNodes.length > 0) return;

        // Dark gothic low octave drone: D minor chord (D2, A2, F3)
        const freqs = [73.42, 110.00, 174.61, 220.00];
        
        freqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(280 + idx * 40, this.ctx.currentTime);

            // Subtle slow tremolo (lfo)
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.setValueAtTime(0.15 + idx * 0.05, this.ctx.currentTime);
            lfoGain.gain.setValueAtTime(10, this.ctx.currentTime);
            lfo.connect(filter.frequency);
            lfo.start();

            gain.gain.setValueAtTime(0.04 / (idx + 1), this.ctx.currentTime);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.masterGain);

            osc.start();
            this.ambientNodes.push(osc, lfo);
        });

        // Subtle Night Wind noise generator
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const windFilter = this.ctx.createBiquadFilter();
        windFilter.type = 'bandpass';
        windFilter.frequency.setValueAtTime(320, this.ctx.currentTime);
        windFilter.Q.setValueAtTime(2.0, this.ctx.currentTime);

        const windGain = this.ctx.createGain();
        windGain.gain.setValueAtTime(0.025, this.ctx.currentTime);

        whiteNoise.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(this.masterGain);

        whiteNoise.start();
        this.ambientNodes.push(whiteNoise);
    }

    // Vampire Speed Flash-Step / Dash Whoosh
    playVampireDash() {
        if (!this.ctx || this.isMuted) return;
        this.resume();

        const t = this.ctx.currentTime;
        // High-speed whoosh with filtered noise and downward pitch bend
        const bufferSize = this.ctx.sampleRate * 0.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600, t);
        filter.frequency.exponentialRampToValueAtTime(180, t + 0.38);
        filter.Q.setValueAtTime(3.5, t);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.38);

        // Sub bass thump for visceral vampire power
        const sub = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(140, t);
        sub.frequency.exponentialRampToValueAtTime(35, t + 0.3);
        subGain.gain.setValueAtTime(0.6, t);
        subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        sub.connect(subGain);
        subGain.connect(this.masterGain);

        noise.start(t);
        sub.start(t);
        noise.stop(t + 0.4);
        sub.stop(t + 0.3);
    }

    // Heartbeat Sound (Adjustable BPM based on low blood or vampire vision)
    startHeartbeat(bpm = 60) {
        if (!this.ctx) return;
        this.currentBpm = bpm;
        if (this.isHeartbeatPlaying) return;
        this.isHeartbeatPlaying = true;

        const beat = () => {
            if (!this.isHeartbeatPlaying || this.isMuted) return;
            const t = this.ctx.currentTime;
            
            // First thump (Lub)
            this.playSingleHeartThump(t, 65, 0.5);
            // Second thump (Dub) ~ 120ms later
            this.playSingleHeartThump(t + 0.12, 50, 0.4);

            const intervalMs = (60 / this.currentBpm) * 1000;
            this.heartbeatTimeout = setTimeout(beat, intervalMs);
        };

        beat();
    }

    setHeartbeatBpm(bpm) {
        this.currentBpm = Math.max(45, Math.min(160, bpm));
    }

    stopHeartbeat() {
        this.isHeartbeatPlaying = false;
        if (this.heartbeatTimeout) {
            clearTimeout(this.heartbeatTimeout);
            this.heartbeatTimeout = null;
        }
    }

    playSingleHeartThump(time, freq, volume) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(28, time + 0.14);

        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(time);
        osc.stop(time + 0.15);
    }

    // Vampire Feeding / Blood Drink
    playFeedSound() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const t = this.ctx.currentTime;

        // Fang bite crunch
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(260, t);
        osc.frequency.exponentialRampToValueAtTime(70, t + 0.18);
        gain.gain.setValueAtTime(0.4, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.2);

        // Fluid blood surge sound
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                if (this.isMuted || !this.ctx) return;
                const st = this.ctx.currentTime;
                const waterOsc = this.ctx.createOscillator();
                const waterGain = this.ctx.createGain();
                waterOsc.type = 'sine';
                waterOsc.frequency.setValueAtTime(220 + i * 80, st);
                waterOsc.frequency.exponentialRampToValueAtTime(450 + i * 50, st + 0.12);
                waterGain.gain.setValueAtTime(0.2, st);
                waterGain.gain.exponentialRampToValueAtTime(0.01, st + 0.12);
                waterOsc.connect(waterGain);
                waterGain.connect(this.masterGain);
                waterOsc.start(st);
                waterOsc.stop(st + 0.13);
            }, i * 140);
        }
    }

    // Supernatural Attack / Melee Strike
    playAttackSound() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.16);

        gain.gain.setValueAtTime(0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.18);
    }

    // Wooden Stake / Hunter Defeat impact
    playStakeImpact() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const t = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(80, t + 0.25);

        gain.gain.setValueAtTime(0.45, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.26);
    }

    // Vervain Burning Sizzle
    playVervainSizzle() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const t = this.ctx.currentTime;

        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin(i * 0.05);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(2400, t);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        noise.start(t);
        noise.stop(t + 0.36);
    }

    // Mystic Falls Clock Tower Bell Toll (Iconic deep bronze bell)
    playClockTowerBell() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const t = this.ctx.currentTime;

        // Rich metallic bell partials: fundamental 210Hz + harmonics
        const partials = [
            { freq: 210, gain: 0.7, decay: 3.5 },
            { freq: 425, gain: 0.45, decay: 2.8 },
            { freq: 640, gain: 0.3, decay: 2.0 },
            { freq: 880, gain: 0.2, decay: 1.5 },
            { freq: 1190, gain: 0.12, decay: 1.0 }
        ];

        partials.forEach(p => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(p.freq, t);

            gain.gain.setValueAtTime(p.gain, t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + p.decay);

            osc.connect(gain);
            gain.connect(this.masterGain);

            osc.start(t);
            osc.stop(t + p.decay);
        });
    }

    // Quest Complete Jingle
    playQuestComplete() {
        if (!this.ctx || this.isMuted) return;
        this.resume();
        const notes = [293.66, 369.99, 440.00, 587.33]; // D, F#, A, D'
        notes.forEach((note, index) => {
            setTimeout(() => {
                if (this.isMuted || !this.ctx) return;
                const t = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(note, t);

                gain.gain.setValueAtTime(0.35, t);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);

                osc.connect(gain);
                gain.connect(this.masterGain);
                osc.start(t);
                osc.stop(t + 0.85);
            }, index * 120);
        });
    }
}

window.tvdAudio = new TVDAudioEngine();
