// Audio System using Web Audio API (Zero external assets needed)
class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.initialized = false;
        this.crowdGain = null;
        this.crowdNode = null;
    }

    init() {
        if (this.initialized) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.initialized = true;
            this.startCrowdAmbient();
        } catch (e) {
            console.warn("Web Audio API not supported", e);
        }
    }

    resume() {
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

    // Continuous Stadium Ambient Noise
    startCrowdAmbient() {
        if (!this.ctx || !this.enabled) return;
        try {
            const bufferSize = this.ctx.sampleRate * 3;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let lastOut = 0.0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                // Brown noise filter for deep crowd rumble
                data[i] = (lastOut + (0.02 * white)) / 1.02;
                lastOut = data[i];
                data[i] *= 3.5;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            noise.loop = true;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 450;

            this.crowdGain = this.ctx.createGain();
            this.crowdGain.gain.value = this.enabled ? 0.08 : 0;

            noise.connect(filter);
            filter.connect(this.crowdGain);
            this.crowdGain.connect(this.ctx.destination);
            noise.start();
            this.crowdNode = noise;
        } catch (e) {
            console.warn("Could not start crowd ambient", e);
        }
    }

    // Intensity of crowd based on ball proximity to goal (0 to 1)
    setCrowdExcitement(intensity) {
        if (!this.ctx || !this.crowdGain || !this.enabled) return;
        const target = 0.08 + Math.min(1, Math.max(0, intensity)) * 0.15;
        this.crowdGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.2);
    }

    // Referee Whistle (Dual tone with trill)
    playWhistle(isDouble = false) {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const playTone = (startTime, duration) => {
            const osc1 = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc1.type = 'sine';
            osc2.type = 'sine';
            osc1.frequency.value = 2400;
            osc2.frequency.value = 2800;

            // Tremolo / trill
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.value = 35;
            lfoGain.gain.value = 300;
            lfo.connect(osc1.frequency);
            lfo.connect(osc2.frequency);
            lfo.start(startTime);
            lfo.stop(startTime + duration);

            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.25, startTime + 0.03);
            gain.gain.setValueAtTime(0.25, startTime + duration - 0.04);
            gain.gain.linearRampToValueAtTime(0, startTime + duration);

            osc1.connect(gain);
            osc2.connect(gain);
            gain.connect(this.ctx.destination);

            osc1.start(startTime);
            osc2.start(startTime);
            osc1.stop(startTime + duration);
            osc2.stop(startTime + duration);
        };

        const now = this.ctx.currentTime;
        playTone(now, 0.4);
        if (isDouble) {
            playTone(now + 0.48, 0.6);
        }
    }

    // Ball Kick sound (pitch depends on power)
    playKick(power = 0.5) {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const baseFreq = 110 + power * 60;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);

        gain.gain.setValueAtTime(0.4 + power * 0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);

        // Click transient for realism
        const click = this.ctx.createOscillator();
        const clickGain = this.ctx.createGain();
        click.type = 'square';
        click.frequency.setValueAtTime(320, now);
        click.frequency.exponentialRampToValueAtTime(80, now + 0.03);
        clickGain.gain.setValueAtTime(0.2, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        click.connect(clickGain);
        clickGain.connect(this.ctx.destination);
        click.start(now);
        click.stop(now + 0.03);
    }

    // Post / Crossbar Metallic Clang
    playPostHit() {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;
        const freqs = [520, 780, 1150, 1480];
        freqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;

            const decay = 0.4 + idx * 0.15;
            gain.gain.setValueAtTime(0.25 / (idx + 1), now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + decay);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + decay);
        });
    }

    // Ball Hitting Net (Soft whoosh / rustle)
    playNetHit() {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.25;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 600;
        filter.Q.value = 1.5;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Goal Roar & Horn Fanfare
    playGoalCheer() {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;

        // Stadium Horn (Air horn burst)
        const playHornNote = (freq, start, duration) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 1600;

            gain.gain.setValueAtTime(0.2, start);
            gain.gain.setValueAtTime(0.2, start + duration - 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(start);
            osc.stop(start + duration);
        };

        // Rhythmic Horn blast: "PA-PA-PAAAA"
        playHornNote(260, now, 0.25);
        playHornNote(260, now + 0.35, 0.25);
        playHornNote(330, now + 0.7, 0.85);

        // Huge crowd cheer burst
        const bufferSize = this.ctx.sampleRate * 2.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            const envelope = Math.sin((i / bufferSize) * Math.PI);
            data[i] = (Math.random() * 2 - 1) * envelope;
        }

        const cheer = this.ctx.createBufferSource();
        cheer.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(550, now);
        filter.frequency.linearRampToValueAtTime(900, now + 1.2);
        filter.Q.value = 0.8;

        const cheerGain = this.ctx.createGain();
        cheerGain.gain.setValueAtTime(0.01, now);
        cheerGain.gain.linearRampToValueAtTime(0.5, now + 0.4);
        cheerGain.gain.exponentialRampToValueAtTime(0.01, now + 2.5);

        cheer.connect(filter);
        filter.connect(cheerGain);
        cheerGain.connect(this.ctx.destination);
        cheer.start(now);
    }

    // Goalkeeper Dive / Catch Sound
    playCatch() {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.1);

        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    // Slide Tackle turf sound
    playSlide() {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1200;
        filter.Q.value = 2.0;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }
}

export const sound = new SoundManager();
