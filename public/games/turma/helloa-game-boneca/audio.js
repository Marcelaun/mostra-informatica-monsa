// audio.js - Web Audio API Sound Synthesizer (No external audio files needed!)
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.soundEnabled = true;
        this.musicEnabled = false;
        this.bgmTimer = null;
        this.bgmNoteIndex = 0;
        
        // Soothing cute music box melody (frequencies in Hz)
        // Pentatonic scale (C D E G A C)
        this.melody = [
            523.25, 659.25, 783.99, 659.25, 1046.50, 783.99, 880.00, 783.99,
            659.25, 587.33, 523.25, 659.25, 783.99, 880.00, 659.25, 587.33,
            523.25, 659.25, 783.99, 1046.50, 1174.66, 1046.50, 880.00, 783.99,
            880.00, 783.99, 659.25, 587.33, 523.25, 659.25, 523.25, 0
        ];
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

    // Cute bubble pop sound
    playPop(freq = 600) {
        if (!this.soundEnabled) return;
        this.init();
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        const now = this.ctx.currentTime;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.8, now + 0.08);
        
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.09);
    }

    // Magical chime / sparkle sound (when changing clothes or accessories)
    playSparkle() {
        if (!this.soundEnabled) return;
        this.init();
        
        const notes = [784, 987, 1174, 1567, 1975];
        const now = this.ctx.currentTime;
        
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const startTime = now + idx * 0.045;
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, startTime);
            
            gain.gain.setValueAtTime(0, startTime);
            gain.gain.linearRampToValueAtTime(0.12, startTime + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(startTime);
            osc.stop(startTime + 0.25);
        });
    }

    // Camera shutter sound effect
    playCameraShutter() {
        if (!this.soundEnabled) return;
        this.init();
        
        const now = this.ctx.currentTime;
        
        // Mechanical click 1
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(450, now);
        osc1.frequency.exponentialRampToValueAtTime(100, now + 0.04);
        gain1.gain.setValueAtTime(0.2, now);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.04);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.05);

        // Flash / Shutter chime
        setTimeout(() => {
            if (!this.soundEnabled || !this.ctx) return;
            const t = this.ctx.currentTime;
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(1200, t);
            osc2.frequency.exponentialRampToValueAtTime(2400, t + 0.1);
            gain2.gain.setValueAtTime(0.2, t);
            gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
            osc2.connect(gain2);
            gain2.connect(this.ctx.destination);
            osc2.start(t);
            osc2.stop(t + 0.25);
        }, 60);
    }

    // Happy fanfare when randomizing or completing a look
    playFanfare() {
        if (!this.soundEnabled) return;
        this.init();
        
        const chords = [
            [523.25, 659.25, 783.99],
            [587.33, 739.99, 880.00],
            [659.25, 830.61, 987.77],
            [783.99, 987.77, 1174.66, 1567.98]
        ];
        
        const now = this.ctx.currentTime;
        chords.forEach((chord, step) => {
            const stepTime = now + step * 0.11;
            const isLast = step === chords.length - 1;
            const dur = isLast ? 0.6 : 0.15;
            
            chord.forEach(freq => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, stepTime);
                
                gain.gain.setValueAtTime(0.07, stepTime);
                gain.gain.exponentialRampToValueAtTime(0.001, stepTime + dur);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(stepTime);
                osc.stop(stepTime + dur);
            });
        });
    }

    // Soft Cute Music Box Background Music (Looping)
    toggleMusic(forceState = null) {
        this.init();
        if (forceState !== null) {
            this.musicEnabled = forceState;
        } else {
            this.musicEnabled = !this.musicEnabled;
        }

        if (this.musicEnabled) {
            this.startBgmLoop();
        } else {
            this.stopBgmLoop();
        }
        return this.musicEnabled;
    }

    startBgmLoop() {
        if (this.bgmTimer) return;
        this.bgmNoteIndex = 0;
        
        const playNextNote = () => {
            if (!this.musicEnabled) return;
            
            const freq = this.melody[this.bgmNoteIndex];
            if (freq > 0) {
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);
                
                // Kalimba / music box bell envelope
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.06, now + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                
                osc.start(now);
                osc.stop(now + 0.85);
            }
            
            this.bgmNoteIndex = (this.bgmNoteIndex + 1) % this.melody.length;
            this.bgmTimer = setTimeout(playNextNote, 340);
        };
        
        playNextNote();
    }

    stopBgmLoop() {
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }
}

window.soundEngine = new SoundEngine();
