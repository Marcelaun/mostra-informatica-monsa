// Sound Engine using Web Audio API (100% Procedural - No external assets required)
class SoundFX {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.crowdGain = null;
        this.crowdFilter = null;
        this.crowdSource = null;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.setupCrowdAmbiance();
            this.initialized = true;
        } catch (e) {
            console.warn("Web Audio API not supported", e);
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

    toggleSound() {
        this.enabled = !this.enabled;
        if (this.crowdGain) {
            this.crowdGain.gain.setValueAtTime(this.enabled ? 0.08 : 0, this.ctx.currentTime);
        }
        return this.enabled;
    }

    setupCrowdAmbiance() {
        if (!this.ctx) return;
        // Generate 5 seconds of pink noise in a loop buffer
        const bufferSize = this.ctx.sampleRate * 4;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.1;
            b6 = white * 0.115926;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 450;
        filter.Q.value = 1.2;

        const gain = this.ctx.createGain();
        gain.gain.value = this.enabled ? 0.08 : 0;

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        whiteNoise.start(0);
        this.crowdSource = whiteNoise;
        this.crowdFilter = filter;
        this.crowdGain = gain;
    }

    updateCrowdIntensity(intensity) { // 0.0 to 1.0
        if (!this.crowdGain || !this.enabled || !this.ctx) return;
        const targetGain = 0.05 + intensity * 0.18;
        const targetFreq = 400 + intensity * 500;
        const now = this.ctx.currentTime;
        this.crowdGain.gain.setTargetAtTime(targetGain, now, 0.2);
        this.crowdFilter.frequency.setTargetAtTime(targetFreq, now, 0.2);
    }

    playKick(power = 1.0) {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // Low thump oscillator
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const baseFreq = 80 + (power * 40);
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.15);

        gain.gain.setValueAtTime(0.4 * power, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        // Click transient
        const click = this.ctx.createOscillator();
        const clickGain = this.ctx.createGain();
        click.frequency.setValueAtTime(450, now);
        click.frequency.exponentialRampToValueAtTime(80, now + 0.03);
        clickGain.gain.setValueAtTime(0.3 * power, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        click.connect(clickGain);
        clickGain.connect(this.ctx.destination);
        click.start(now);
        click.stop(now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
    }

    playPass() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.1);

        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    playTackle() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(150, now + 0.2);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start(now);
    }

    playPostHit() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        // Metallic dual chime
        [1100, 1680, 2400].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.28 / (idx + 1), now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.7);
        });
    }

    playNet() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.35;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(650, now);
        filter.Q.value = 2.0;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    playWhistle(type = 'short') {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const playTone = (startTime, duration) => {
            const now = startTime;
            // Realistic pea whistle uses two close frequencies creating acoustic beat
            const freq1 = 2600;
            const freq2 = 2850;

            [freq1, freq2].forEach(f => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const lfo = this.ctx.createOscillator();
                const lfoGain = this.ctx.createGain();

                // 25Hz pea warble
                lfo.frequency.setValueAtTime(28, now);
                lfoGain.gain.setValueAtTime(15, now);
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);

                osc.type = 'triangle';
                osc.frequency.setValueAtTime(f, now);

                gain.gain.setValueAtTime(0.01, now);
                gain.gain.linearRampToValueAtTime(0.25, now + 0.04);
                gain.gain.setValueAtTime(0.25, now + duration - 0.05);
                gain.gain.linearRampToValueAtTime(0.001, now + duration);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                lfo.start(now);
                osc.start(now);
                lfo.stop(now + duration);
                osc.stop(now + duration);
            });
        };

        const now = this.ctx.currentTime;
        if (type === 'short') {
            playTone(now, 0.28);
        } else if (type === 'double') {
            playTone(now, 0.22);
            playTone(now + 0.28, 0.4);
        } else if (type === 'long') {
            playTone(now, 0.7);
        }
    }

    playGoalCelebration() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        this.playWhistle('long');

        // Massive roar + airhorns
        const now = this.ctx.currentTime;
        
        // Airhorn blast
        const playHorn = (startTime, duration, pitch = 466.16) => { // Bb4
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(pitch, startTime);

            gain.gain.setValueAtTime(0.01, startTime);
            gain.gain.linearRampToValueAtTime(0.2, startTime + 0.05);
            gain.gain.setValueAtTime(0.18, startTime + duration - 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(startTime);
            osc.stop(startTime + duration);
        };

        // Triple airhorn melody!
        playHorn(now + 0.1, 0.25, 466.16);
        playHorn(now + 0.38, 0.25, 466.16);
        playHorn(now + 0.65, 0.6, 523.25);

        // Huge crowd cheer swell
        if (this.crowdGain && this.crowdFilter) {
            this.crowdGain.gain.setValueAtTime(0.25, now);
            this.crowdGain.gain.exponentialRampToValueAtTime(0.4, now + 1.2);
            this.crowdGain.gain.exponentialRampToValueAtTime(0.1, now + 4.5);
            this.crowdFilter.frequency.setValueAtTime(600, now);
            this.crowdFilter.frequency.linearRampToValueAtTime(1200, now + 1.2);
            this.crowdFilter.frequency.linearRampToValueAtTime(450, now + 4.5);
        }
    }

    playClick() {
        if (!this.enabled) return;
        this.ensureContext();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }
}

window.soundEngine = new SoundFX();
