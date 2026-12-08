// Audio Engine using Web Audio API
// High-fidelity multi-harmonic physical modeling piano synthesis + reverb + sound effects

class PianoAudioEngine {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.reverbNode = null;
        this.compressor = null;
        this.activeVoices = new Map();
        this.sustainPedal = false;
        this.currentInstrument = 'grand'; // 'grand', 'bright', 'electric', 'synth', 'musicbox'
        this.volume = 0.8;
        this.isMuted = false;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContext();

        // Dynamics Compressor to avoid clipping and give rich presence
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(30, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);

        // Master Gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);

        // Algorithmic Reverb Impulse
        this.createReverb();

        // Routing: Voice -> Compressor -> MasterGain -> Destination
        // Voice also connects to Reverb -> MasterGain
        this.compressor.connect(this.masterGain);
        this.reverbGain = this.ctx.createGain();
        this.reverbGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
        this.reverbNode.connect(this.reverbGain);
        this.reverbGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        this.initialized = true;
    }

    createReverb() {
        const rate = this.ctx.sampleRate;
        const length = rate * 2.2; // 2.2 seconds reverb tail
        const decay = 2.5;
        const impulse = this.ctx.createBuffer(2, length, rate);
        const left = impulse.getChannelData(0);
        const right = impulse.getChannelData(1);

        for (let i = 0; i < length; i++) {
            const t = i / rate;
            const n = (Math.random() * 2 - 1) * Math.pow(1 - t / 2.2, decay);
            left[i] = n * Math.cos(t * 10);
            right[i] = n * Math.sin(t * 10);
        }

        this.reverbNode = this.ctx.createConvolver();
        this.reverbNode.buffer = impulse;
    }

    resume() {
        if (!this.initialized) this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setVolume(val) {
        this.volume = Math.max(0, Math.min(1, val));
        if (this.masterGain && !this.isMuted) {
            this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
        }
    }

    setMuted(muted) {
        this.isMuted = muted;
        if (this.masterGain) {
            this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
        }
    }

    setInstrument(name) {
        this.currentInstrument = name;
    }

    setSustain(enabled) {
        this.sustainPedal = enabled;
        if (!enabled) {
            // Release voices that were held solely by sustain
            const now = this.ctx ? this.ctx.currentTime : 0;
            for (const [key, voice] of this.activeVoices.entries()) {
                if (voice.keyReleased) {
                    this.stopVoice(key);
                }
            }
        }
    }

    // Convert scientific note or MIDI note to frequency
    // E.g. "C4" -> 261.63, 60 -> 261.63
    noteToFreq(note) {
        if (typeof note === 'number') {
            return 440 * Math.pow(2, (note - 69) / 12);
        }
        const noteMap = { 'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11 };
        const match = note.match(/^([A-G][b#]?)(-?\d+)$/);
        if (!match) return 440;
        const key = match[1];
        const octave = parseInt(match[2], 10);
        const midi = (octave + 1) * 12 + noteMap[key];
        return 440 * Math.pow(2, (midi - 69) / 12);
    }

    // Convert note name to MIDI number for panning and calculations
    noteToMidi(note) {
        if (typeof note === 'number') return note;
        const noteMap = { 'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11 };
        const match = note.match(/^([A-G][b#]?)(-?\d+)$/);
        if (!match) return 60;
        return (parseInt(match[2], 10) + 1) * 12 + noteMap[match[1]];
    }

    // Play a piano note
    playNote(note, velocity = 0.85, duration = null) {
        this.resume();
        const freq = this.noteToFreq(note);
        const midi = this.noteToMidi(note);
        const now = this.ctx.currentTime;

        // Stop existing voice on this note if active
        if (this.activeVoices.has(note)) {
            this.stopVoice(note, true);
        }

        // Voice nodes container
        const voice = {
            oscillators: [],
            gains: [],
            filter: null,
            panner: null,
            envGain: null,
            keyReleased: false,
            note: note
        };

        // Panning: Low notes on left (-0.5), High notes on right (+0.5)
        const panValue = Math.max(-0.6, Math.min(0.6, ((midi - 60) / 36)));
        let pannerNode;
        if (this.ctx.createStereoPanner) {
            pannerNode = this.ctx.createStereoPanner();
            pannerNode.pan.setValueAtTime(panValue, now);
        } else {
            pannerNode = this.ctx.createGain();
        }
        voice.panner = pannerNode;

        // Envelope Gain
        const envGain = this.ctx.createGain();
        envGain.gain.setValueAtTime(0, now);
        voice.envGain = envGain;

        // Dynamic Lowpass Filter (simulates hammer felt & string damping)
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        // Base cutoff higher for harder strike (velocity)
        const baseCutoff = Math.min(12000, freq * (this.currentInstrument === 'bright' ? 8 : 5) * (0.6 + velocity * 0.7));
        filter.frequency.setValueAtTime(baseCutoff, now);
        filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.5), now + 3.0);
        voice.filter = filter;

        // Acoustic Harmonics Configuration
        let harmonics;
        if (this.currentInstrument === 'grand') {
            harmonics = [
                { ratio: 1.0, gain: 1.0, type: 'triangle' },
                { ratio: 1.0, gain: 0.65, type: 'sine' },
                { ratio: 2.0, gain: 0.35, type: 'sine' },
                { ratio: 3.0, gain: 0.18, type: 'sine' },
                { ratio: 4.0, gain: 0.08, type: 'sine' },
                { ratio: 5.0, gain: 0.03, type: 'sine' }
            ];
        } else if (this.currentInstrument === 'bright') {
            harmonics = [
                { ratio: 1.0, gain: 0.8, type: 'triangle' },
                { ratio: 2.0, gain: 0.6, type: 'sawtooth' },
                { ratio: 3.0, gain: 0.3, type: 'sine' },
                { ratio: 4.0, gain: 0.2, type: 'sine' }
            ];
        } else if (this.currentInstrument === 'electric') {
            harmonics = [
                { ratio: 1.0, gain: 0.9, type: 'sine' },
                { ratio: 3.0, gain: 0.45, type: 'sine' },
                { ratio: 7.0, gain: 0.15, type: 'sine' },
                { ratio: 14.0, gain: 0.05, type: 'triangle' }
            ];
        } else if (this.currentInstrument === 'synth') {
            harmonics = [
                { ratio: 1.0, gain: 0.7, type: 'sawtooth' },
                { ratio: 1.01, gain: 0.5, type: 'sawtooth' },
                { ratio: 2.0, gain: 0.3, type: 'square' }
            ];
        } else { // musicbox
            harmonics = [
                { ratio: 1.0, gain: 1.0, type: 'sine' },
                { ratio: 3.0, gain: 0.35, type: 'sine' },
                { ratio: 6.0, gain: 0.1, type: 'sine' }
            ];
        }

        // Initial Hammer Click / Strike Transient (0.015s subtle impulse)
        if (this.currentInstrument === 'grand' || this.currentInstrument === 'bright') {
            const clickOsc = this.ctx.createOscillator();
            const clickGain = this.ctx.createGain();
            clickOsc.type = 'triangle';
            clickOsc.frequency.setValueAtTime(freq * 1.5, now);
            clickGain.gain.setValueAtTime(velocity * 0.3, now);
            clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
            clickOsc.connect(clickGain);
            clickGain.connect(filter);
            clickOsc.start(now);
            clickOsc.stop(now + 0.03);
            voice.oscillators.push(clickOsc);
            voice.gains.push(clickGain);
        }

        // Create oscillators for harmonics
        harmonics.forEach(h => {
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();

            osc.type = h.type;
            // Slight detune for acoustic warmth (string unison effect)
            const detune = (Math.random() - 0.5) * 4;
            osc.frequency.setValueAtTime(freq * h.ratio, now);
            osc.detune.setValueAtTime(detune, now);

            oscGain.gain.setValueAtTime(h.gain * velocity, now);

            osc.connect(oscGain);
            oscGain.connect(filter);
            osc.start(now);

            voice.oscillators.push(osc);
            voice.gains.push(oscGain);
        });

        // Envelope curve: Quick attack (0.005s) -> Decay -> Natural acoustic release
        const attackTime = 0.006;
        envGain.gain.linearRampToValueAtTime(velocity * 0.9, now + attackTime);
        // Piano natural decay
        const decayTime = (this.currentInstrument === 'musicbox') ? 1.8 : 3.5;
        envGain.gain.exponentialRampToValueAtTime(0.001, now + attackTime + decayTime);

        // Connections
        filter.connect(envGain);
        envGain.connect(pannerNode);
        pannerNode.connect(this.compressor);
        pannerNode.connect(this.reverbNode);

        this.activeVoices.set(note, voice);

        // If a fixed duration is specified (e.g. In song auto-play or tiles mode)
        if (duration) {
            setTimeout(() => {
                this.releaseNote(note);
            }, duration * 1000);
        }

        return voice;
    }

    // Release note (key lifted by player)
    releaseNote(note) {
        const voice = this.activeVoices.get(note);
        if (!voice) return;

        voice.keyReleased = true;

        // If sustain pedal is held down, do not mute immediately
        if (this.sustainPedal) {
            return;
        }

        this.stopVoice(note);
    }

    stopVoice(note, instant = false) {
        const voice = this.activeVoices.get(note);
        if (!voice) return;

        const now = this.ctx.currentTime;
        const releaseTime = instant ? 0.03 : 0.25;

        try {
            voice.envGain.gain.cancelScheduledValues(now);
            const currentGain = Math.max(0.0001, voice.envGain.gain.value);
            voice.envGain.gain.setValueAtTime(currentGain, now);
            voice.envGain.gain.exponentialRampToValueAtTime(0.00001, now + releaseTime);

            setTimeout(() => {
                voice.oscillators.forEach(osc => {
                    try { osc.stop(); osc.disconnect(); } catch (e) {}
                });
                voice.gains.forEach(g => {
                    try { g.disconnect(); } catch (e) {}
                });
                try { voice.filter.disconnect(); } catch (e) {}
                try { voice.panner.disconnect(); } catch (e) {}
                try { voice.envGain.disconnect(); } catch (e) {}
                this.activeVoices.delete(note);
            }, releaseTime * 1000 + 50);
        } catch (e) {
            this.activeVoices.delete(note);
        }
    }

    // Sound effects for game events
    playHitSfx(type) {
        if (this.isMuted) return;
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.connect(gain);
        gain.connect(this.masterGain);

        if (type === 'perfect') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, now);
            osc.frequency.exponentialRampToValueAtTime(1760, now + 0.12);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.16);
        } else if (type === 'miss') {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(60, now + 0.25);
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
            osc.start(now);
            osc.stop(now + 0.27);
        } else if (type === 'combo') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(523.25, now); // C5
            osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
            osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
            osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            osc.start(now);
            osc.stop(now + 0.46);
        } else if (type === 'victory') {
            const chords = [523.25, 659.25, 783.99, 1046.50];
            chords.forEach((f, i) => {
                const cOsc = this.ctx.createOscillator();
                const cGain = this.ctx.createGain();
                cOsc.type = 'triangle';
                cOsc.frequency.setValueAtTime(f, now + i * 0.1);
                cGain.gain.setValueAtTime(0.2, now + i * 0.1);
                cGain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.1 + 0.8);
                cOsc.connect(cGain);
                cGain.connect(this.masterGain);
                cOsc.start(now + i * 0.1);
                cOsc.stop(now + i * 0.1 + 0.85);
            });
        }
    }
}

// Global audio engine singleton
window.pianoAudio = new PianoAudioEngine();
