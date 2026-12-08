// ============================================================================
// Free Fire 3D - Web Audio API Sound Synthesizer
// Não depende de arquivos externos - funciona 100% offline em qualquer navegador!
// ============================================================================

class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.masterVolume = 0.5;
        this.init();
    }

    init() {
        // Inicializa AudioContext no primeiro clique do usuário
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
            this.ctx = new AudioCtx();
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Criador de ruído branco (White Noise buffer)
    createNoiseBuffer(duration = 0.5) {
        if (!this.ctx) return null;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    // Tiro de Arma (AK47, MP40, AWM, Shotgun)
    playShoot(type = 'ar') {
        if (!this.ctx || !this.enabled) return;
        this.resume();

        const now = this.ctx.currentTime;

        if (type === 'sniper') {
            // AWM - Tiro potente e estrondoso com eco
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.createNoiseBuffer(0.8);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1400, now);
            filter.frequency.exponentialRampToValueAtTime(100, now + 0.7);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(1.0 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start(now);

            // Sub-grave de impacto
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(150, now);
            osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);
            oscGain.gain.setValueAtTime(0.8 * this.masterVolume, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.4);

        } else if (type === 'shotgun') {
            // Shotgun (Doze) - Explosão potente e rápida
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.createNoiseBuffer(0.5);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2200, now);
            filter.frequency.exponentialRampToValueAtTime(150, now + 0.4);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.9 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start(now);

            // Punch punchy
            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(180, now);
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);
            oscGain.gain.setValueAtTime(0.6 * this.masterVolume, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.25);

        } else if (type === 'smg') {
            // MP40 - Rajada rápida e estalada
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.createNoiseBuffer(0.18);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1800, now);
            filter.Q.value = 2.0;

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.6 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start(now);

            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(60, now + 0.1);
            oscGain.gain.setValueAtTime(0.4 * this.masterVolume, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.1);

        } else {
            // AR (AK47 / Scar) - Tiro metálico encorpado
            const noise = this.ctx.createBufferSource();
            noise.buffer = this.createNoiseBuffer(0.28);

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2800, now);
            filter.frequency.exponentialRampToValueAtTime(250, now + 0.25);

            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.75 * this.masterVolume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            noise.start(now);

            const osc = this.ctx.createOscillator();
            const oscGain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(260, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.18);
            oscGain.gain.setValueAtTime(0.5 * this.masterVolume, now);
            oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

            osc.connect(oscGain);
            oscGain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.18);
        }
    }

    // Som de Acerto Normal (Hit marker de peito)
    playHit() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(480, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.08);
        gain.gain.setValueAtTime(0.4 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    // Som de CAPA / HEADSHOT (O som icônico de tiro na cabeça!)
    playHeadshot() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;

        // Ding agudo metálico
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(1400, now);
        osc1.frequency.setValueAtTime(2200, now + 0.04);
        gain1.gain.setValueAtTime(0.7 * this.masterVolume, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc1.connect(gain1);
        gain1.connect(this.ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.35);

        // Estalo crocante
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.1);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 3000;
        const gain2 = this.ctx.createGain();
        gain2.gain.setValueAtTime(0.5 * this.masterVolume, now);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        noise.connect(filter);
        filter.connect(gain2);
        gain2.connect(this.ctx.destination);
        noise.start(now);
    }

    // Som da Parede de Gelo (Gloo Wall Deploy)
    playGlooWall() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;

        // Som de cristal/gelo se formando
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.25);
        gain.gain.setValueAtTime(0.6 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);

        // Impacto do gelo fincando no chão
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(120, now + 0.05);
        osc2.frequency.exponentialRampToValueAtTime(40, now + 0.3);
        gain2.gain.setValueAtTime(0.8 * this.masterVolume, now + 0.05);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc2.connect(gain2);
        gain2.connect(this.ctx.destination);
        osc2.start(now + 0.05);
        osc2.stop(now + 0.3);
    }

    // Som de Recarregar (Reload click-clack)
    playReload() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;

        // Mag out
        this.triggerClick(now, 500);
        // Mag in
        this.triggerClick(now + 0.3, 700);
        // Bolt cock
        this.triggerClick(now + 0.6, 1200);
    }

    triggerClick(time, freq) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc.frequency.exponentialRampToValueAtTime(freq / 2, time + 0.06);
        gain.gain.setValueAtTime(0.4 * this.masterVolume, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(time);
        osc.stop(time + 0.06);
    }

    // Som de Kit Médico (Healing)
    playMedkit() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.linearRampToValueAtTime(640, now + 0.5);
        osc.frequency.linearRampToValueAtTime(880, now + 1.0);
        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.35 * this.masterVolume, now + 0.5);
        gain.gain.linearRampToValueAtTime(0.01, now + 1.0);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.0);
    }

    // Som de Pulo
    playJump() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.12);
        gain.gain.setValueAtTime(0.3 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Som de Passos (Footstep)
    playFootstep() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(0.08);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400 + Math.random() * 200;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.15 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Som de Explosão (Barril ou Granada)
    playExplosion() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(1.2);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(40, now + 1.1);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(1.0 * this.masterVolume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Alarme de Encolhimento de Zona Segura
    playSafeZoneWarning() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;

        for (let i = 0; i < 3; i++) {
            const time = now + i * 0.25;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(600, time);
            osc.frequency.exponentialRampToValueAtTime(300, time + 0.18);
            gain.gain.setValueAtTime(0.3 * this.masterVolume, time);
            gain.gain.exponentialRampToValueAtTime(0.01, time + 0.18);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(time);
            osc.stop(time + 0.18);
        }
    }

    // BOOYAH! Fanfarra de Vitória Épica!
    playBooyah() {
        if (!this.ctx || !this.enabled) return;
        this.resume();
        const now = this.ctx.currentTime;
        const notes = [
            { f: 523.25, d: 0.15 }, // C5
            { f: 659.25, d: 0.15 }, // E5
            { f: 783.99, d: 0.15 }, // G5
            { f: 1046.50, d: 0.50 }, // C6 (long)
            { f: 880.00, d: 0.2 },  // A5
            { f: 1046.50, d: 0.8 }  // C6 (grand finish)
        ];

        let cursor = now;
        notes.forEach(note => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(note.f, cursor);
            gain.gain.setValueAtTime(0.6 * this.masterVolume, cursor);
            gain.gain.exponentialRampToValueAtTime(0.001, cursor + note.d);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(cursor);
            osc.stop(cursor + note.d);
            cursor += note.d * 0.9;
        });
    }
}

// Instância global de áudio
window.soundManager = new SoundManager();

