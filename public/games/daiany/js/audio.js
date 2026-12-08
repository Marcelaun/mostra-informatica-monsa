/* ==========================================================================
   Cozy Farm 3D - Audio System (Web Audio API Synthesizer)
   Fully procedural sounds & cozy melodic background music. No external files needed!
   ========================================================================== */

class FarmAudio {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.musicPlaying = false;
        this.musicInterval = null;
        this.initOnFirstInteraction = this.initOnFirstInteraction.bind(this);

        window.addEventListener('click', this.initOnFirstInteraction, { once: true });
        window.addEventListener('keydown', this.initOnFirstInteraction, { once: true });
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    initOnFirstInteraction() {
        this.init();
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        if (this.isMuted) {
            this.stopMusic();
        } else {
            this.init();
            this.startMusic();
        }
        return this.isMuted;
    }

    // Play a gentle acoustic/marimba chord note
    playNote(freq, duration = 0.5, type = 'sine', gainVal = 0.15) {
        if (this.isMuted || !this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {
            console.warn(e);
        }
    }

    // Tilling / Digging sound (soft thud and noise)
    playHoe() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(140, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.18);

            gain.gain.setValueAtTime(0.25, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.2);
        } catch (e) { }
    }

    // Watering spray sound (pleasant white noise whoosh / water drops)
    playWater() {
        if (this.isMuted || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            const bufferSize = this.ctx.sampleRate * 0.25;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(800, now);
            filter.frequency.exponentialRampToValueAtTime(1600, now + 0.25);
            filter.Q.setValueAtTime(3, now);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            noise.start(now);
        } catch (e) { }
    }

    // Plant seed (soft high rustle / tap)
    playPlant() {
        if (this.isMuted || !this.ctx) return;
        this.playNote(480, 0.12, 'sine', 0.12);
        setTimeout(() => this.playNote(620, 0.15, 'sine', 0.1), 50);
    }

    // Harvest harvest pop + happy sparkle
    playHarvest() {
        if (this.isMuted || !this.ctx) return;
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
            setTimeout(() => {
                this.playNote(freq, 0.35, 'triangle', 0.18);
            }, idx * 75);
        });
    }

    // Coin clink when selling / buying
    playCoin() {
            if (this.isMuted || !this.ctx) return;
            this.playNote(987.77, 0.15, 'sine', 0.2); // B5
            setTimeout(() => {
                this.playNote(1318.51, 0.35, 'sine', 0.25); // E6
            }, 80);
        }

        // Level up fanfare
        playLevelUp() {
            if (this.isMuted || !this.ctx) return;
            const melody = [
                { f: 440, d: 0.15, t: 0 },
                { f: 554.37, d: 0.15, t: 120 },
                { f: 659.25, d: 0.15, t: 240 },
                { f: 880, d: 0.45, t: 360 },
                { f: 1108.73, d: 0.6, t: 500 }
            ];
            melody.forEach(item => {
                setTimeout(() => {
                    this.playNote(item.f, item.d, 'triangle', 0.25);
                }, item.t);
            });
        }

        // Cute animal pet sound (soft high chirpy bleat/squeak)
        playPet() {
            if (this.isMuted || !this.ctx) return;
            this.playNote(740, 0.1, 'sine', 0.15);
            setTimeout(() => this.playNote(880, 0.2, 'sine', 0.2), 70);
        }

        // Footstep rustle
        playFootstep() {
            if (this.isMuted || !this.ctx) return;
            this.playNote(110 + Math.random() * 40, 0.08, 'triangle', 0.04);
        }

        // Cozy wooden door open/close sound
        playDoor() {
            if (this.isMuted || !this.ctx) return;
            this.playNote(220, 0.12, 'triangle', 0.16);
            setTimeout(() => this.playNote(330, 0.16, 'sine', 0.15), 80);
        }

        // Cozy procedural melody generator (gentle acoustic kalimba/guitar feel)
        startMusic() {
            if (this.musicPlaying || this.isMuted) return;
            this.init();
            this.musicPlaying = true;

            const chords = [
                [261.63, 329.63, 392.00], // C major
                [220.00, 261.63, 329.63], // A minor
                [174.61, 220.00, 261.63], // F major
                [196.00, 246.94, 293.66], // G major
            ];

            const arpeggioOffsets = [0, 1, 2, 1, 0, 2];
            let chordIdx = 0;
            let step = 0;

            this.musicInterval = setInterval(() => {
                if (this.isMuted || !this.musicPlaying || !this.ctx) return;
                const currentChord = chords[chordIdx];
                const noteIdx = arpeggioOffsets[step % arpeggioOffsets.length];
                const baseFreq = currentChord[noteIdx];

                // Add soft octave sparkle occasionally
                const freq = (step % 4 === 0 && Math.random() > 0.5) ? baseFreq * 2 : baseFreq;
                this.playNote(freq, 0.6, 'sine', 0.035);

                step++;
                if (step >= arpeggioOffsets.length) {
                    step = 0;
                    chordIdx = (chordIdx + 1) % chords.length;
                }
            }, 500);
        }

        stopMusic() {
            this.musicPlaying = false;
            if (this.musicInterval) {
                clearInterval(this.musicInterval);
                this.musicInterval = null;
            }
        }
    }

window.farmAudio = new FarmAudio();
