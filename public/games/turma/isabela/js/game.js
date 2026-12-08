// Main Game Engine: Falling Notes / Tiles / Synthesia & Practice Logic

class PianoGame {
    constructor() {
        this.state = 'IDLE'; // 'IDLE', 'PLAYING', 'PAUSED', 'ENDED'
        this.mode = 'synthesia'; // 'synthesia', 'lanes', 'practice'
        this.currentSong = null;
        this.startTime = 0;
        this.currentTime = 0;
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.multiplier = 1;
        this.hits = { perfect: 0, great: 0, good: 0, miss: 0 };
        this.totalNotesCount = 0;
        this.activeNotes = []; // Notes currently on screen
        this.noteIndex = 0;
        this.speed = 280; // pixels per second falling speed
        this.hitLineY = 0; // Y coordinate where keys hit
        this.canvas = null;
        this.ctx = null;
        this.animationFrame = null;
        this.practiceWaitNote = null;
        this.onStateChange = null;
        this.onScoreUpdate = null;

        // 4-Lane Mode key mapping
        this.laneKeys = ['D', 'F', 'J', 'K'];
        this.laneNoteMap = ['C4', 'E4', 'G4', 'C5'];
    }

    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (this.canvas) {
            this.ctx = this.canvas.getContext('2d');
            this.resize();
            window.addEventListener('resize', () => this.resize());
        }
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        // Hit line is located at the bottom of the canvas, just above the piano
        this.hitLineY = this.canvas.height - 24;
    }

    setMode(mode) {
        this.mode = mode;
        if (this.state === 'PLAYING') {
            this.stop();
        }
    }

    loadSong(songId) {
        const song = window.SONGS_LIBRARY.find(s => s.id === songId);
        if (!song) return false;
        this.currentSong = JSON.parse(JSON.stringify(song));
        return true;
    }

    start() {
        if (!this.currentSong) return;
        window.pianoAudio.resume();

        this.state = 'PLAYING';
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.multiplier = 1;
        this.hits = { perfect: 0, great: 0, good: 0, miss: 0 };
        this.activeNotes = [];
        this.noteIndex = 0;
        this.totalNotesCount = this.currentSong.notes.length;
        this.startTime = performance.now() / 1000;
        this.currentTime = 0;
        this.practiceWaitNote = null;

        if (this.onScoreUpdate) {
            this.onScoreUpdate(this.getScoreData());
        }
        if (this.onStateChange) {
            this.onStateChange(this.state);
        }

        this.lastFrameTime = performance.now();
        this.gameLoop();
    }

    pause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
            if (this.onStateChange) this.onStateChange(this.state);
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.lastFrameTime = performance.now();
            this.gameLoop();
            if (this.onStateChange) this.onStateChange(this.state);
        }
    }

    stop() {
        this.state = 'IDLE';
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
        this.activeNotes = [];
        if (this.ctx && this.canvas) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        if (this.onStateChange) this.onStateChange(this.state);
    }

    getScoreData() {
        return {
            score: this.score,
            combo: this.combo,
            maxCombo: this.maxCombo,
            multiplier: this.multiplier,
            hits: this.hits,
            progress: this.totalNotesCount > 0 ? (this.hits.perfect + this.hits.great + this.hits.good + this.hits.miss) / this.totalNotesCount : 0
        };
    }

    // Process player key strike (e.g. 'C4' or lane index 0..3)
    handleKeyPress(keyIdentifier) {
        if (this.state !== 'PLAYING') return null;

        const now = this.currentTime;
        let matchedNote = null;
        let matchDiff = Infinity;
        let matchIndex = -1;

        // Find closest active note corresponding to keyIdentifier
        for (let i = 0; i < this.activeNotes.length; i++) {
            const n = this.activeNotes[i];
            if (n.hit || n.missed) continue;

            const isMatch = (this.mode === 'lanes')
                ? (n.lane === keyIdentifier)
                : (n.note === keyIdentifier);

            if (isMatch) {
                const diff = Math.abs(n.targetTime - now);
                if (diff < matchDiff) {
                    matchDiff = diff;
                    matchedNote = n;
                    matchIndex = i;
                }
            }
        }

        if (this.mode === 'practice' && this.practiceWaitNote) {
            if (this.practiceWaitNote.note === keyIdentifier) {
                // Correct note in practice mode
                this.practiceWaitNote.hit = true;
                this.registerHit(this.practiceWaitNote, 'perfect');
                this.practiceWaitNote = null;
                return 'perfect';
            }
            return null;
        }

        // Timing window thresholds
        const perfectWindow = 0.09; // ±90ms
        const greatWindow = 0.17;   // ±170ms
        const goodWindow = 0.28;    // ±280ms

        if (matchedNote && matchDiff <= goodWindow) {
            let rating = 'good';
            if (matchDiff <= perfectWindow) rating = 'perfect';
            else if (matchDiff <= greatWindow) rating = 'great';

            matchedNote.hit = true;
            this.registerHit(matchedNote, rating);
            return rating;
        }

        return null;
    }

    registerHit(noteObj, rating) {
        this.hits[rating]++;
        this.combo++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;

        // Combo multiplier
        if (this.combo >= 30) this.multiplier = 4;
        else if (this.combo >= 20) this.multiplier = 3;
        else if (this.combo >= 10) this.multiplier = 2;
        else this.multiplier = 1;

        let basePoints = (rating === 'perfect') ? 100 : (rating === 'great') ? 60 : 30;
        this.score += basePoints * this.multiplier;

        // Trigger particles
        const noteX = this.getNoteX(noteObj);
        if (window.particleEngine) {
            window.particleEngine.createHitBlast(noteX, this.hitLineY, rating, noteObj.note);
        }

        // Audio SFX for combo milestones
        if (this.combo % 10 === 0 && this.combo > 0) {
            window.pianoAudio.playHitSfx('combo');
        } else {
            window.pianoAudio.playHitSfx(rating);
        }

        if (this.onScoreUpdate) {
            this.onScoreUpdate(this.getScoreData());
        }
    }

    registerMiss(noteObj) {
        noteObj.missed = true;
        this.hits.miss++;
        this.combo = 0;
        this.multiplier = 1;

        const noteX = this.getNoteX(noteObj);
        if (window.particleEngine) {
            window.particleEngine.createHitBlast(noteX, this.hitLineY, 'miss', noteObj.note);
        }
        window.pianoAudio.playHitSfx('miss');

        if (this.onScoreUpdate) {
            this.onScoreUpdate(this.getScoreData());
        }
    }

    getNoteX(noteObj) {
        if (!this.canvas) return 0;
        if (this.mode === 'lanes') {
            const laneWidth = this.canvas.width / 4;
            return (noteObj.lane + 0.5) * laneWidth;
        }

        // Synthesia Mode: X coordinate corresponds to the center of the matching piano key element
        const keyEl = document.querySelector(`.piano-key[data-note="${noteObj.note}"]`);
        if (keyEl && this.canvas) {
            const keyRect = keyEl.getBoundingClientRect();
            const canvasRect = this.canvas.getBoundingClientRect();
            return (keyRect.left + keyRect.width / 2) - canvasRect.left;
        }

        // Fallback calculation across 2 octaves C4 to C6 (25 keys)
        return this.canvas.width * 0.5;
    }

    gameLoop() {
        if (this.state !== 'PLAYING') return;

        const nowPerf = performance.now();
        const dt = (nowPerf - this.lastFrameTime) / 1000;
        this.lastFrameTime = nowPerf;

        // In practice mode, time pauses if waiting for a note
        if (this.mode !== 'practice' || !this.practiceWaitNote) {
            this.currentTime += dt;
        }

        // Spawn upcoming notes (spawn when note is 2.5 seconds ahead of hit line)
        const spawnLeadTime = (this.hitLineY) / this.speed;

        while (this.noteIndex < this.currentSong.notes.length) {
            const rawNote = this.currentSong.notes[this.noteIndex];
            if (rawNote.time <= this.currentTime + spawnLeadTime) {
                const lane = (this.mode === 'lanes') ? (this.noteIndex % 4) : 0;
                this.activeNotes.push({
                    note: rawNote.note,
                    targetTime: rawNote.time,
                    duration: rawNote.duration || 0.4,
                    lane: lane,
                    hit: false,
                    missed: false,
                    spawnTime: this.currentTime
                });
                this.noteIndex++;
            } else {
                break;
            }
        }

        // Update active notes positions and check misses
        const missThreshold = 0.35; // 350ms past hit line is a miss
        for (let i = this.activeNotes.length - 1; i >= 0; i--) {
            const n = this.activeNotes[i];

            if (this.mode === 'practice' && !n.hit && !n.missed) {
                // If note has reached the hit line, wait for player
                if (n.targetTime <= this.currentTime && !this.practiceWaitNote) {
                    this.practiceWaitNote = n;
                    // Highlight the key to press
                    const keyEl = document.querySelector(`.piano-key[data-note="${n.note}"]`);
                    if (keyEl) keyEl.classList.add('practice-highlight');
                }
            } else {
                if (!n.hit && !n.missed && this.currentTime > n.targetTime + missThreshold) {
                    this.registerMiss(n);
                }
            }

            // Remove notes that have fallen completely off screen
            const y = this.hitLineY - (n.targetTime - this.currentTime) * this.speed;
            if (y > this.canvas.height + 80 || (n.hit && y > this.hitLineY + 20)) {
                this.activeNotes.splice(i, 1);
            }
        }

        // Check Song Completion
        if (this.noteIndex >= this.currentSong.notes.length && this.activeNotes.length === 0) {
            this.completeGame();
            return;
        }

        // Render Canvas
        this.render();

        this.animationFrame = requestAnimationFrame(() => this.gameLoop());
    }

    render() {
        if (!this.ctx || !this.canvas) return;
        const w = this.canvas.width;
        const h = this.canvas.height;

        this.ctx.clearRect(0, 0, w, h);

        // Draw Lanes background if in Lanes mode
        if (this.mode === 'lanes') {
            const laneW = w / 4;
            for (let i = 0; i < 4; i++) {
                this.ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.04)';
                this.ctx.fillRect(i * laneW, 0, laneW, h);

                this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(i * laneW, 0, laneW, h);

                // Lane key labels at bottom
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                this.ctx.font = 'bold 16px Outfit, sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(this.laneKeys[i], (i + 0.5) * laneW, this.hitLineY + 18);
            }
        }

        // Draw Hit / Target Line with neon glow
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.85)';
        this.ctx.lineWidth = 3;
        this.ctx.shadowColor = '#00e5ff';
        this.ctx.shadowBlur = 12;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.hitLineY);
        this.ctx.lineTo(w, this.hitLineY);
        this.ctx.stroke();
        this.ctx.restore();

        // Render Falling Notes
        for (let i = 0; i < this.activeNotes.length; i++) {
            const n = this.activeNotes[i];
            const y = this.hitLineY - (n.targetTime - this.currentTime) * this.speed;
            const noteHeight = Math.max(34, n.duration * this.speed * 0.7);
            const x = this.getNoteX(n);

            if (n.hit) {
                // Skip or fade out hit note
                continue;
            }

            const isBlackKey = n.note.includes('#');
            const noteWidth = (this.mode === 'lanes') ? (w / 4 - 14) : (isBlackKey ? 22 : 36);

            // Dynamic colors based on note type or lane
            let gradColor1, gradColor2;
            if (this.mode === 'lanes') {
                const laneColors = [
                    ['#00ffff', '#0077ff'],
                    ['#ff007f', '#9900ff'],
                    ['#00e676', '#00b0ff'],
                    ['#ffd700', '#ff6d00']
                ];
                gradColor1 = laneColors[n.lane][0];
                gradColor2 = laneColors[n.lane][1];
            } else {
                if (isBlackKey) {
                    gradColor1 = '#b026ff';
                    gradColor2 = '#ff007f';
                } else {
                    gradColor1 = '#00e5ff';
                    gradColor2 = '#0066ff';
                }
            }

            this.ctx.save();

            // Note Body Gradient
            const grad = this.ctx.createLinearGradient(x - noteWidth / 2, y - noteHeight, x + noteWidth / 2, y);
            grad.addColorStop(0, gradColor2);
            grad.addColorStop(1, gradColor1);

            this.ctx.fillStyle = grad;
            this.ctx.shadowColor = gradColor1;
            this.ctx.shadowBlur = 15;

            // Rounded rectangle for falling bar
            this.roundRect(x - noteWidth / 2, y - noteHeight, noteWidth, noteHeight, 8);
            this.ctx.fill();

            // Inner gloss highlight
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            this.roundRect(x - noteWidth / 2 + 3, y - noteHeight + 3, noteWidth - 6, 6, 3);
            this.ctx.fill();

            // Note label
            this.ctx.fillStyle = '#ffffff';
            this.ctx.font = 'bold 12px Outfit, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.shadowBlur = 4;
            const displayLabel = (this.mode === 'lanes') ? this.laneKeys[n.lane] : n.note;
            this.ctx.fillText(displayLabel, x, y - 8);

            this.ctx.restore();
        }
    }

    roundRect(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x + r, y);
        this.ctx.arcTo(x + w, y, x + w, y + h, r);
        this.ctx.arcTo(x + w, y + h, x, y + h, r);
        this.ctx.arcTo(x, y + h, x, y, r);
        this.ctx.arcTo(x, y, x + w, y, r);
        this.ctx.closePath();
    }

    completeGame() {
        this.state = 'ENDED';
        if (this.animationFrame) cancelAnimationFrame(this.animationFrame);

        window.pianoAudio.playHitSfx('victory');
        if (window.particleEngine) {
            window.particleEngine.createVictoryConfetti();
        }

        // Save high score to localStorage
        const storageKey = `piano_highscore_${this.currentSong.id}`;
        const prevBest = parseInt(localStorage.getItem(storageKey) || '0', 10);
        if (this.score > prevBest) {
            localStorage.setItem(storageKey, this.score.toString());
        }

        if (this.onStateChange) {
            this.onStateChange(this.state);
        }
    }
}

window.pianoGame = new PianoGame();
