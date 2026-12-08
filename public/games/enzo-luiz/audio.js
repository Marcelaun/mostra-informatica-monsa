/**
 * Procedural Web Audio API Sound Engine
 * Zero external audio dependencies - 100% reliable, zero load time, zero broken assets!
 */

class SoundEngine {
    constructor() {
        this.ctx = null;
        this.masterVolume = 0.7;
        this.sfxVolume = 0.8;
        this.bgmVolume = 0.35;
        this.muted = false;
        this.bgmPlaying = false;
        this.bgmInterval = null;
        this.bgmOscillators = [];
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

    setMuted(muted) {
        this.muted = muted;
        if (this.muted && this.bgmPlaying) {
            this.stopBGM();
        } else if (!this.muted && !this.bgmPlaying) {
            this.startBGM();
        }
    }

    toggleMute() {
        this.setMuted(!this.muted);
        return this.muted;
    }

    // Centelha Fraca (Weak Spark)
    playSpark() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.15);

        gain.gain.setValueAtTime(this.sfxVolume * 0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.15);
    }

    // Bola de Fogo (Fireball Launch)
    playFireballLaunch() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        // Low whoosh
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);

        gain.gain.setValueAtTime(this.sfxVolume * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    // Explosão de Fogo (Fireball / Impact Explosion)
    playExplosion() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = this.ctx.sampleRate * 0.4;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.08));
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(60, now + 0.4);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(this.sfxVolume * 0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Escudo Sagrado (Aegis Shield Cast)
    playShield() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const chords = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

        chords.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);

            gain.gain.setValueAtTime(0.001, now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(this.sfxVolume * 0.25, now + idx * 0.05 + 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.05);
            osc.stop(now + 0.9);
        });
    }

    // Tempestade de Raios (Lightning Surge)
    playLightning() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        // Electric zap
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.25);

        gain.gain.setValueAtTime(this.sfxVolume * 0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);

        // Thunder crack
        setTimeout(() => {
            if (this.ctx && !this.muted) {
                this.playExplosion();
            }
        }, 120);
    }

    // Meteoro Celestial (Cosmic Meteor)
    playMeteor() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Whistle crescendo
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.8);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(this.sfxVolume * 0.8, now + 0.7);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.85);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.85);

        // Huge detonation
        setTimeout(() => {
            if (this.ctx && !this.muted) {
                this.playMegaDetonation();
            }
        }, 750);
    }

    playMegaDetonation() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        // Deep sub-bass boom
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 0.8);

        gain.gain.setValueAtTime(this.sfxVolume * 0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);

        this.playExplosion();
    }

    // Dash / Esquiva
    playDash() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.18);

        gain.gain.setValueAtTime(this.sfxVolume * 0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
    }

    // Subida de Nível (Level Up Fanfare)
    playLevelUp() {
        if (this.muted || !this.ctx) return;
        const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C, E, G, C, E, G, C high
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.08;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(this.sfxVolume * 0.4, now + 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.5);
        });
    }

    // Monstro atingido
    playMonsterHit() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.08);

        gain.gain.setValueAtTime(this.sfxVolume * 0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    // Monstro derrotado
    playMonsterDie() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.25);

        gain.gain.setValueAtTime(this.sfxVolume * 0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    // Jogador Ferido
    playPlayerHurt() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);

        gain.gain.setValueAtTime(this.sfxVolume * 0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Santuário Sagrado (Heal Aura)
    playSanctuaryChime() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.3);

        gain.gain.setValueAtTime(this.sfxVolume * 0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
    }

    // Boss Rugido
    playBossRoar() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(70, now);
        osc.frequency.linearRampToValueAtTime(110, now + 0.4);
        osc.frequency.exponentialRampToValueAtTime(40, now + 1.2);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(this.sfxVolume * 0.8, now + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 1.2);
    }

    // Golpe de Espada / Arma (Sword Slash Whoosh)
    playSwordSlash() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        // High-speed blade whoosh
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.14);

        gain.gain.setValueAtTime(this.sfxVolume * 0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
    }

    // Impacto de Espada em Monstro (Metallic Flesh Slash)
    playSwordHit() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.12);

        gain.gain.setValueAtTime(this.sfxVolume * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
    }

    // Equipar Item / Armadura (Equip Chime)
    playEquipSound() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const notes = [440, 660, 880];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.04);

            gain.gain.setValueAtTime(this.sfxVolume * 0.25, now + idx * 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.18);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.04);
            osc.stop(now + idx * 0.04 + 0.18);
        });
    }

    // Música de Fundo Mística Procedural (Procedural Ambient BGM)
    startBGM() {
        if (this.bgmPlaying || this.muted) return;
        this.init();
        this.bgmPlaying = true;

        const chordProgression = [
            [220.00, 261.63, 329.63], // Am
            [174.61, 220.00, 261.63], // F
            [196.00, 246.94, 293.66], // G
            [164.81, 196.00, 246.94]  // Em
        ];

        let chordIndex = 0;
        const playPad = () => {
            if (!this.bgmPlaying || !this.ctx || this.muted) return;
            const now = this.ctx.currentTime;
            const chord = chordProgression[chordIndex % chordProgression.length];
            chordIndex++;

            chord.forEach(freq => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);

                gain.gain.setValueAtTime(0.001, now);
                gain.gain.linearRampToValueAtTime(this.bgmVolume * 0.08, now + 1.5);
                gain.gain.linearRampToValueAtTime(0.001, now + 4.0);

                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(now);
                osc.stop(now + 4.2);
            });
        };

        playPad();
        this.bgmInterval = setInterval(playPad, 3800);
    }

    // Rugido Feroz do Dragão Ancestral (Deep guttural roar with high harmonic screech)
    playDragonRoar() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Sub rumble
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'sawtooth';
        subOsc.frequency.setValueAtTime(110, now);
        subOsc.frequency.exponentialRampToValueAtTime(35, now + 1.2);
        subGain.gain.setValueAtTime(this.sfxVolume * 0.9, now);
        subGain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
        subOsc.connect(subGain);
        subGain.connect(this.ctx.destination);
        subOsc.start(now);
        subOsc.stop(now + 1.2);

        // Mid dragon scream
        const midOsc = this.ctx.createOscillator();
        const midGain = this.ctx.createGain();
        midOsc.type = 'sawtooth';
        midOsc.frequency.setValueAtTime(320, now);
        midOsc.frequency.exponentialRampToValueAtTime(120, now + 1.4);
        midGain.gain.setValueAtTime(this.sfxVolume * 0.6, now);
        midGain.gain.exponentialRampToValueAtTime(0.01, now + 1.4);
        midOsc.connect(midGain);
        midGain.connect(this.ctx.destination);
        midOsc.start(now);
        midOsc.stop(now + 1.4);

        // Noise crackle
        const bufferSize = Math.floor(this.ctx.sampleRate * 1.0);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.35));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(500, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + 1.0);
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(this.sfxVolume * 0.5, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 1.0);
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Sopro de Chamas Dracônico (Continuous flame torrent whoosh)
    playDragonBreath() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.8);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1);
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, now);
        filter.frequency.exponentialRampToValueAtTime(300, now + 0.8);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(this.sfxVolume * 0.55, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Batimento de Asas Colossal (Low bass wind flap)
    playWingFlap() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(75, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);
        gain.gain.setValueAtTime(this.sfxVolume * 0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
    }

    // Desbloqueio / Evolução de Ponto na Árvore de Habilidades
    playSkillUnlock() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
        freqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);

            gain.gain.setValueAtTime(this.sfxVolume * 0.25, now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.05);
            osc.stop(now + idx * 0.05 + 0.26);
        });
    }

    // Resetar Talentos da Árvore de Habilidades
    playSkillReset() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(700, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.35);

        gain.gain.setValueAtTime(this.sfxVolume * 0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
    }

    // Nova Congelante (Cristais de gelo explodindo em 360 graus)
    playIceNova() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const freqs = [880, 1174, 1567, 2093]; // A5, D6, G6, C7 crystalline chime
        freqs.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.03);
            osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + idx * 0.03 + 0.2);

            gain.gain.setValueAtTime(this.sfxVolume * 0.3, now + idx * 0.03);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.35);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.03);
            osc.stop(now + idx * 0.03 + 0.36);
        });

        // Frost whoosh burst
        const bufferSize = Math.floor(this.ctx.sampleRate * 0.4);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (this.ctx.sampleRate * 0.15));
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.linearRampToValueAtTime(400, now + 0.35);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(this.sfxVolume * 0.4, now);
        nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
    }

    // Corte Cósmico Sagrado (Holy Crescent Blade Sweep)
    playDivineSlash() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.3);

        gain.gain.setValueAtTime(this.sfxVolume * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
    }

    // Teleporte / Travessia de Portal Dimensional (Interdimensional Warp)
    playPortalWarp() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // Sub-bass sweep
        const oscSub = this.ctx.createOscillator();
        const gainSub = this.ctx.createGain();
        oscSub.type = 'sine';
        oscSub.frequency.setValueAtTime(90, now);
        oscSub.frequency.exponentialRampToValueAtTime(340, now + 0.35);
        oscSub.frequency.exponentialRampToValueAtTime(60, now + 0.7);

        gainSub.gain.setValueAtTime(this.sfxVolume * 0.6, now);
        gainSub.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

        oscSub.connect(gainSub);
        gainSub.connect(this.ctx.destination);
        oscSub.start(now);
        oscSub.stop(now + 0.75);

        // Chimes cósmicos ascendentes
        [440, 554, 659, 880, 1108].forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + idx * 0.08);
            osc.frequency.exponentialRampToValueAtTime(f * 1.5, now + idx * 0.08 + 0.3);

            gain.gain.setValueAtTime(this.sfxVolume * 0.25, now + idx * 0.08);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.4);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.08);
            osc.stop(now + idx * 0.08 + 0.4);
        });
    }

    // Rugido Triplo do Dragão Cósmico de 3 Cabeças (Tiamat Roar)
    playTriDragonRoar() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        // 1. Cabeça Infernal: Rugido Grave de Fogo
        const oscLow = this.ctx.createOscillator();
        const gainLow = this.ctx.createGain();
        oscLow.type = 'sawtooth';
        oscLow.frequency.setValueAtTime(70, now);
        oscLow.frequency.linearRampToValueAtTime(140, now + 0.4);
        oscLow.frequency.exponentialRampToValueAtTime(35, now + 1.2);
        gainLow.gain.setValueAtTime(this.sfxVolume * 0.6, now);
        gainLow.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
        oscLow.connect(gainLow);
        gainLow.connect(this.ctx.destination);
        oscLow.start(now);
        oscLow.stop(now + 1.3);

        // 2. Cabeça Glacial: Chiado Agudo Congelante
        const oscMid = this.ctx.createOscillator();
        const gainMid = this.ctx.createGain();
        oscMid.type = 'triangle';
        oscMid.frequency.setValueAtTime(420, now + 0.1);
        oscMid.frequency.linearRampToValueAtTime(680, now + 0.5);
        oscMid.frequency.exponentialRampToValueAtTime(180, now + 1.1);
        gainMid.gain.setValueAtTime(this.sfxVolume * 0.35, now + 0.1);
        gainMid.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
        oscMid.connect(gainMid);
        gainMid.connect(this.ctx.destination);
        oscMid.start(now + 0.1);
        oscMid.stop(now + 1.15);

        // 3. Cabeça Astral: Ressonância Cósmica
        const oscHigh = this.ctx.createOscillator();
        const gainHigh = this.ctx.createGain();
        oscHigh.type = 'sine';
        oscHigh.frequency.setValueAtTime(880, now + 0.15);
        oscHigh.frequency.linearRampToValueAtTime(1320, now + 0.6);
        oscHigh.frequency.exponentialRampToValueAtTime(220, now + 1.2);
        gainHigh.gain.setValueAtTime(this.sfxVolume * 0.3, now + 0.15);
        gainHigh.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
        oscHigh.connect(gainHigh);
        gainHigh.connect(this.ctx.destination);
        oscHigh.start(now + 0.15);
        oscHigh.stop(now + 1.25);
    }

    // Impacto do Yeti Glacial (Glacier Pound)
    playYetiSlam() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.5);
        gain.gain.setValueAtTime(this.sfxVolume * 0.75, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.55);

        this.playIceShatter();
    }

    // Terremoto de Areia e Julgamento de Anúbis
    playAnubisQuake() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, now);
        osc.frequency.linearRampToValueAtTime(240, now + 0.2);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.6);
        gain.gain.setValueAtTime(this.sfxVolume * 0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.65);
    }

    // Estilhaçamento de Gelo (Ice Shatter)
    playIceShatter() {
        if (this.muted || !this.ctx) return;
        const now = this.ctx.currentTime;

        [800, 1200, 1600, 2400].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.02);
            osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + idx * 0.02 + 0.12);

            gain.gain.setValueAtTime(this.sfxVolume * 0.35, now + idx * 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.02 + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + idx * 0.02);
            osc.stop(now + idx * 0.02 + 0.15);
        });
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmInterval) {
            clearInterval(this.bgmInterval);
            this.bgmInterval = null;
        }
    }
}

window.soundEngine = new SoundEngine();
