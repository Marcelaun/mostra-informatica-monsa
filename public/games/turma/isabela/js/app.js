// Application UI Controller, Piano Keyboard builder, event handlers, and recorder

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Audio & Canvas Engines
    window.pianoAudio.init();
    window.particleEngine = new ParticleEngine('fxCanvas');
    window.pianoGame.init('gameCanvas');

    // App State
    let currentTab = 'game'; // 'game', 'free', 'songs'
    let labelMode = 'keys'; // 'keys', 'notes', 'solfege', 'none'
    let activeKeyPointers = new Map(); // For multitouch support
    let isRecording = false;
    let recordedNotes = [];
    let recordStartTime = 0;
    let isAutoPlaying = false;
    let autoPlayTimeout = null;

    // Metronome State
    let metronomeActive = false;
    let metronomeInterval = null;
    let metronomeBpm = 100;

    // DOM Elements
    const pianoContainer = document.getElementById('pianoKeysBed') || document.getElementById('pianoKeyboard');
    const songsGrid = document.getElementById('songsGrid');
    const modalSongsList = document.getElementById('modalSongsList');
    const songSelectModal = document.getElementById('songSelectModal');
    const resultModal = document.getElementById('resultModal');
    const scoreVal = document.getElementById('scoreVal');
    const comboVal = document.getElementById('comboVal');
    const comboContainer = document.getElementById('comboContainer');
    const multiplierVal = document.getElementById('multiplierVal');
    const songProgressBar = document.getElementById('songProgressBar');
    const currentSongTitle = document.getElementById('currentSongTitle');
    const currentSongArtist = document.getElementById('currentSongArtist');
    const sustainBtn = document.getElementById('sustainBtn');
    const instrumentSelect = document.getElementById('instrumentSelect');
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeIcon = document.getElementById('volumeIcon');

    // Define Piano Keys (2 full octaves + high C: C4 to C6)
    const PIANO_KEYS = [
        { note: 'C4', type: 'white', key: 'A', solfege: 'Dó4' },
        { note: 'C#4', type: 'black', key: 'W', solfege: 'Dó#4' },
        { note: 'D4', type: 'white', key: 'S', solfege: 'Ré4' },
        { note: 'D#4', type: 'black', key: 'E', solfege: 'Ré#4' },
        { note: 'E4', type: 'white', key: 'D', solfege: 'Mi4' },
        { note: 'F4', type: 'white', key: 'F', solfege: 'Fá4' },
        { note: 'F#4', type: 'black', key: 'T', solfege: 'Fá#4' },
        { note: 'G4', type: 'white', key: 'G', solfege: 'Sol4' },
        { note: 'G#4', type: 'black', key: 'Y', solfege: 'Sol#4' },
        { note: 'A4', type: 'white', key: 'H', solfege: 'Lá4' },
        { note: 'A#4', type: 'black', key: 'U', solfege: 'Lá#4' },
        { note: 'B4', type: 'white', key: 'J', solfege: 'Si4' },

        { note: 'C5', type: 'white', key: 'K', solfege: 'Dó5' },
        { note: 'C#5', type: 'black', key: 'O', solfege: 'Dó#5' },
        { note: 'D5', type: 'white', key: 'L', solfege: 'Ré5' },
        { note: 'D#5', type: 'black', key: 'P', solfege: 'Ré#5' },
        { note: 'E5', type: 'white', key: 'Ç', solfege: 'Mi5' },
        { note: 'F5', type: 'white', key: 'Z', solfege: 'Fá5' },
        { note: 'F#5', type: 'black', key: 'X', solfege: 'Fá#5' },
        { note: 'G5', type: 'white', key: 'C', solfege: 'Sol5' },
        { note: 'G#5', type: 'black', key: 'V', solfege: 'Sol#5' },
        { note: 'A5', type: 'white', key: 'B', solfege: 'Lá5' },
        { note: 'A#5', type: 'black', key: 'N', solfege: 'Lá#5' },
        { note: 'B5', type: 'white', key: 'M', solfege: 'Si5' },
        { note: 'C6', type: 'white', key: ',', solfege: 'Dó6' }
    ];

    // Key to Note Map for quick lookups
    const keyToNoteMap = {};
    const noteToKeyMap = {};
    PIANO_KEYS.forEach(k => {
        keyToNoteMap[k.key.toUpperCase()] = k.note;
        noteToKeyMap[k.note] = k;
    });

    // 1. Build Interactive Keyboard DOM
    function renderPianoKeyboard() {
        if (!pianoContainer) return;
        pianoContainer.innerHTML = '';

        PIANO_KEYS.forEach((kData) => {
            const keyEl = document.createElement('div');
            keyEl.className = `piano-key ${kData.type}-key`;
            keyEl.dataset.note = kData.note;
            keyEl.dataset.key = kData.key;
            keyEl.id = `key-${kData.note.replace('#', 's')}`;

            // Inner label
            const labelEl = document.createElement('span');
            labelEl.className = 'key-label';
            keyEl.appendChild(labelEl);

            // Mouse / Touch events on keys
            keyEl.addEventListener('mousedown', (e) => {
                e.preventDefault();
                pressKey(kData.note);
            });

            keyEl.addEventListener('mouseup', (e) => {
                e.preventDefault();
                releaseKey(kData.note);
            });

            keyEl.addEventListener('mouseleave', () => {
                releaseKey(kData.note);
            });

            keyEl.addEventListener('mouseenter', (e) => {
                if (e.buttons === 1) { // Click & Drag
                    pressKey(kData.note);
                }
            });

            // Touch events for mobile/tablet
            keyEl.addEventListener('touchstart', (e) => {
                e.preventDefault();
                pressKey(kData.note);
            }, { passive: false });

            keyEl.addEventListener('touchend', (e) => {
                e.preventDefault();
                releaseKey(kData.note);
            }, { passive: false });

            pianoContainer.appendChild(keyEl);
        });

        updateKeyLabels();
    }

    function updateKeyLabels() {
        PIANO_KEYS.forEach((kData) => {
            const keyEl = document.querySelector(`.piano-key[data-note="${kData.note}"]`);
            if (!keyEl) return;
            const labelEl = keyEl.querySelector('.key-label');
            if (!labelEl) return;

            if (labelMode === 'keys') {
                labelEl.textContent = kData.key;
            } else if (labelMode === 'notes') {
                labelEl.textContent = kData.note;
            } else if (labelMode === 'solfege') {
                labelEl.textContent = kData.solfege;
            } else {
                labelEl.textContent = '';
            }
        });
    }

    // Key Press Trigger
    function pressKey(note, fromComputerKey = false) {
        window.pianoAudio.resume();
        const keyEl = document.querySelector(`.piano-key[data-note="${note}"]`);
        if (keyEl) {
            keyEl.classList.add('active');
            keyEl.classList.remove('practice-highlight');
        }

        // Play Sound
        window.pianoAudio.playNote(note);

        // Record note if recording
        if (isRecording) {
            recordedNotes.push({
                note: note,
                time: (performance.now() - recordStartTime) / 1000,
                duration: 0.4
            });
        }

        // Pass event to Game Engine
        if (window.pianoGame && window.pianoGame.state === 'PLAYING') {
            window.pianoGame.handleKeyPress(note);
        } else if (currentTab === 'free') {
            // Particle visual burst in Free Play mode too!
            if (keyEl && window.particleEngine) {
                const rect = keyEl.getBoundingClientRect();
                const fxCanvas = document.getElementById('fxCanvas');
                const canvasRect = fxCanvas ? fxCanvas.getBoundingClientRect() : rect;
                const x = (rect.left + rect.width / 2) - canvasRect.left;
                const y = rect.top - canvasRect.top;
                window.particleEngine.createHitBlast(x, y, 'perfect', note);
            }
        }
    }

    function releaseKey(note) {
        const keyEl = document.querySelector(`.piano-key[data-note="${note}"]`);
        if (keyEl) {
            keyEl.classList.remove('active');
        }
        window.pianoAudio.releaseNote(note);
    }

    // 2. Physical Computer Keyboard Listeners
    const activePhysicalKeys = new Set();

    window.addEventListener('keydown', (e) => {
        // Spacebar: Sustain Pedal toggle
        if (e.code === 'Space' && !e.repeat) {
            e.preventDefault();
            toggleSustain();
            return;
        }

        if (e.repeat) return;
        const keyChar = e.key.toUpperCase();

        // 4-Lane Mode mapping (D, F, J, K)
        if (window.pianoGame && window.pianoGame.state === 'PLAYING' && window.pianoGame.mode === 'lanes') {
            const laneIndex = window.pianoGame.laneKeys.indexOf(keyChar);
            if (laneIndex !== -1) {
                const laneNote = window.pianoGame.laneNoteMap[laneIndex];
                pressKey(laneNote);
                window.pianoGame.handleKeyPress(laneIndex);
                activePhysicalKeys.add(keyChar);
                return;
            }
        }

        // Synthesia / Free Play standard note mapping
        const note = keyToNoteMap[keyChar];
        if (note) {
            activePhysicalKeys.add(keyChar);
            pressKey(note, true);
        }
    });

    window.addEventListener('keyup', (e) => {
        const keyChar = e.key.toUpperCase();
        if (activePhysicalKeys.has(keyChar)) {
            activePhysicalKeys.delete(keyChar);
            const note = keyToNoteMap[keyChar];
            if (note) {
                releaseKey(note);
            }
        }
    });

    // 3. Game Score & HUD Updates
    window.pianoGame.onScoreUpdate = (data) => {
        if (scoreVal) scoreVal.textContent = data.score.toLocaleString();
        if (comboVal) comboVal.textContent = data.combo;
        if (multiplierVal) multiplierVal.textContent = `x${data.multiplier}`;
        if (songProgressBar) songProgressBar.style.width = `${Math.min(100, data.progress * 100)}%`;

        if (comboContainer) {
            if (data.combo >= 5) {
                comboContainer.classList.add('has-combo');
                if (data.combo >= 20) comboContainer.classList.add('fire-combo');
            } else {
                comboContainer.classList.remove('has-combo', 'fire-combo');
            }
        }
    };

    window.pianoGame.onStateChange = (state) => {
        const playBtn = document.getElementById('playPauseBtn');
        if (playBtn) {
            playBtn.innerHTML = state === 'PLAYING' 
                ? '<i class="fas fa-pause"></i><span>Pausar</span>' 
                : '<i class="fas fa-play"></i><span>Jogar</span>';
        }

        document.body.classList.toggle('playing', state === 'PLAYING');

        if (state === 'ENDED') {
            showResultModal();
        }
    };

    // 4. Result Modal Presentation
    function showResultModal() {
        if (!resultModal) return;
        const data = window.pianoGame.getScoreData();
        const song = window.pianoGame.currentSong;

        document.getElementById('resultSongTitle').textContent = song ? song.title : '';
        document.getElementById('finalScoreVal').textContent = data.score.toLocaleString();
        document.getElementById('finalMaxComboVal').textContent = data.maxCombo;
        document.getElementById('countPerfect').textContent = data.hits.perfect;
        document.getElementById('countGreat').textContent = data.hits.great;
        document.getElementById('countGood').textContent = data.hits.good;
        document.getElementById('countMiss').textContent = data.hits.miss;

        // Calculate Stars (1 to 3)
        const total = data.hits.perfect + data.hits.great + data.hits.good + data.hits.miss;
        const accuracy = total > 0 ? (data.hits.perfect * 1 + data.hits.great * 0.75 + data.hits.good * 0.4) / total : 0;

        let starsCount = 1;
        if (accuracy > 0.85) starsCount = 3;
        else if (accuracy > 0.6) starsCount = 2;

        const starsContainer = document.getElementById('resultStars');
        if (starsContainer) {
            starsContainer.innerHTML = '';
            for (let i = 1; i <= 3; i++) {
                const star = document.createElement('i');
                star.className = `fas fa-star ${i <= starsCount ? 'active' : ''}`;
                starsContainer.appendChild(star);
            }
        }

        // Show Highscore indicator
        const storageKey = `piano_highscore_${song.id}`;
        const best = parseInt(localStorage.getItem(storageKey) || '0', 10);
        document.getElementById('finalBestVal').textContent = best.toLocaleString();

        resultModal.classList.add('show');
    }

    // 5. Song Catalog Render
    function renderSongCatalog() {
        const targets = [songsGrid, modalSongsList].filter(Boolean);
        targets.forEach(target => {
            target.innerHTML = '';

            window.SONGS_LIBRARY.forEach(song => {
                const card = document.createElement('div');
                card.className = 'song-card';
                card.dataset.id = song.id;

                const bestScore = localStorage.getItem(`piano_highscore_${song.id}`) || 0;
                const diffClass = song.difficulty === 'Fácil' ? 'diff-easy' : (song.difficulty === 'Médio' ? 'diff-medium' : 'diff-hard');

                card.innerHTML = `
                    <div class="song-header">
                        <span class="difficulty-badge ${diffClass}">${song.difficulty}</span>
                        <span class="bpm-tag"><i class="fas fa-drum"></i> ${song.bpm} BPM</span>
                    </div>
                    <h3 class="song-title">${song.title}</h3>
                    <p class="song-artist">${song.artist}</p>
                    <div class="song-meta">
                        <span class="notes-count"><i class="fas fa-music"></i> ${song.notes.length} notas</span>
                        <span class="best-score"><i class="fas fa-trophy"></i> Recorde: ${parseInt(bestScore).toLocaleString()}</span>
                    </div>
                    <div class="song-actions">
                        <button class="btn btn-primary btn-play-song" data-id="${song.id}">
                            <i class="fas fa-play"></i> Jogar
                        </button>
                        <button class="btn btn-outline btn-practice-song" data-id="${song.id}">
                            <i class="fas fa-graduation-cap"></i> Aprender
                        </button>
                        <button class="btn btn-ghost btn-demo-song" data-id="${song.id}" title="Ouvir Demonstração">
                            <i class="fas fa-volume-up"></i>
                        </button>
                    </div>
                `;

                // Action triggers
                card.querySelector('.btn-play-song').addEventListener('click', () => {
                    selectAndStartSong(song.id, 'synthesia');
                });
                card.querySelector('.btn-practice-song').addEventListener('click', () => {
                    selectAndStartSong(song.id, 'practice');
                });
                card.querySelector('.btn-demo-song').addEventListener('click', () => {
                    demoSong(song.id);
                });

                target.appendChild(card);
            });
        });
    }

    function selectAndStartSong(songId, mode = 'synthesia') {
        stopAutoPlay();
        window.pianoGame.setMode(mode);
        const loaded = window.pianoGame.loadSong(songId);
        if (loaded) {
            const song = window.pianoGame.currentSong;
            if (currentSongTitle) currentSongTitle.textContent = song.title;
            if (currentSongArtist) currentSongArtist.textContent = song.artist;

            closeModal(songSelectModal);
            closeModal(resultModal);

            // Switch to game tab
            switchTab('game');
            setTimeout(() => {
                window.pianoGame.start();
            }, 300);
        }
    }

    // Auto Play Demonstration
    function demoSong(songId) {
        stopAutoPlay();
        const song = window.SONGS_LIBRARY.find(s => s.id === songId);
        if (!song) return;

        isAutoPlaying = true;
        closeModal(songSelectModal);
        switchTab('game');
        if (currentSongTitle) currentSongTitle.textContent = `${song.title} (Demonstração)`;
        if (currentSongArtist) currentSongArtist.textContent = song.artist;

        window.pianoGame.stop();
        window.pianoAudio.resume();

        const startTime = performance.now();
        song.notes.forEach(n => {
            const delay = n.time * 1000;
            const tId = setTimeout(() => {
                if (!isAutoPlaying) return;
                pressKey(n.note);
                setTimeout(() => releaseKey(n.note), (n.duration || 0.3) * 1000);
            }, delay);
            // track timeout
        });
    }

    function stopAutoPlay() {
        isAutoPlaying = false;
        if (autoPlayTimeout) clearTimeout(autoPlayTimeout);
    }

    // 6. UI Navigation Tabs & Modals
    function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        const gameView = document.getElementById('gameView');
        const freeView = document.getElementById('freeView');
        const songSection = document.getElementById('songCatalogSection');

        if (tab === 'game') {
            gameView.classList.remove('hidden');
            freeView.classList.add('hidden');
            songSection.classList.add('hidden');
            window.pianoGame.resize();
        } else if (tab === 'free') {
            window.pianoGame.stop();
            gameView.classList.add('hidden');
            freeView.classList.remove('hidden');
            songSection.classList.add('hidden');
        } else if (tab === 'songs') {
            window.pianoGame.stop();
            gameView.classList.add('hidden');
            freeView.classList.add('hidden');
            songSection.classList.remove('hidden');
            renderSongCatalog();
        }
    }

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.dataset.tab);
        });
    });

    function openModal(modal) {
        if (modal) modal.classList.add('show');
    }

    function closeModal(modal) {
        if (modal) modal.classList.remove('show');
    }

    // Modal Close Triggers
    document.querySelectorAll('.close-modal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal-overlay');
            closeModal(modal);
        });
    });

    // Sustain Toggle
    function toggleSustain() {
        const next = !window.pianoAudio.sustainPedal;
        window.pianoAudio.setSustain(next);
        if (sustainBtn) {
            sustainBtn.classList.toggle('active', next);
            sustainBtn.innerHTML = next 
                ? '<i class="fas fa-drum-steelpan"></i><span>Sustain: ATIVADO</span>' 
                : '<i class="fas fa-drum-steelpan"></i><span>Sustain: DESLIGADO</span>';
        }
    }

    if (sustainBtn) {
        sustainBtn.addEventListener('click', toggleSustain);
    }

    // Instrument Selection
    if (instrumentSelect) {
        instrumentSelect.addEventListener('change', (e) => {
            window.pianoAudio.setInstrument(e.target.value);
        });
    }

    // Volume Slider & Mute
    if (volumeSlider) {
        volumeSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            window.pianoAudio.setVolume(val);
            if (volumeIcon) {
                if (val === 0) volumeIcon.className = 'fas fa-volume-mute';
                else if (val < 0.5) volumeIcon.className = 'fas fa-volume-down';
                else volumeIcon.className = 'fas fa-volume-up';
            }
        });
    }

    if (volumeIcon) {
        volumeIcon.addEventListener('click', () => {
            const muted = !window.pianoAudio.isMuted;
            window.pianoAudio.setMuted(muted);
            volumeIcon.className = muted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
        });
    }

    // Label Mode Toggle (Teclas / Notas / Solfège)
    const labelToggleBtn = document.getElementById('labelToggleBtn');
    if (labelToggleBtn) {
        labelToggleBtn.addEventListener('click', () => {
            const modes = ['keys', 'notes', 'solfege', 'none'];
            const names = {
                keys: 'Teclado (A, S, D...)',
                notes: 'Notas (C4, D4...)',
                solfege: 'Solfêjo (Dó, Ré...)',
                none: 'Oculto'
            };
            const currentIndex = modes.indexOf(labelMode);
            labelMode = modes[(currentIndex + 1) % modes.length];
            labelToggleBtn.innerHTML = `<i class="fas fa-tag"></i> <span>Rótulos: ${names[labelMode]}</span>`;
            updateKeyLabels();
        });
    }

    // Game Mode Toggle (Synthesia / 4 Trilhas / Praticar)
    const modeSelectBtn = document.getElementById('modeSelectBtn');
    if (modeSelectBtn) {
        modeSelectBtn.addEventListener('click', () => {
            const modes = ['synthesia', 'lanes', 'practice'];
            const labels = {
                synthesia: 'Modo: Synthesia (Teclado)',
                lanes: 'Modo: 4 Trilhas (Arcade)',
                practice: 'Modo: Aprender (Passo a Passo)'
            };
            const currentIndex = modes.indexOf(window.pianoGame.mode);
            const nextMode = modes[(currentIndex + 1) % modes.length];
            window.pianoGame.setMode(nextMode);
            modeSelectBtn.innerHTML = `<i class="fas fa-sliders-h"></i> <span>${labels[nextMode]}</span>`;
            if (window.pianoGame.state === 'PLAYING') {
                window.pianoGame.start();
            }
        });
    }

    // Play / Pause Button
    const playPauseBtn = document.getElementById('playPauseBtn');
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', () => {
            if (window.pianoGame.state === 'PLAYING') {
                window.pianoGame.pause();
            } else if (window.pianoGame.state === 'PAUSED') {
                window.pianoGame.pause();
            } else {
                if (!window.pianoGame.currentSong) {
                    window.pianoGame.loadSong('furelise');
                }
                window.pianoGame.start();
            }
        });
    }

    // Restart Button
    const restartBtn = document.getElementById('restartBtn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            if (window.pianoGame.currentSong) {
                window.pianoGame.start();
            }
        });
    }

    // Change Song Button
    const changeSongBtn = document.getElementById('changeSongBtn');
    if (changeSongBtn) {
        changeSongBtn.addEventListener('click', () => {
            renderSongCatalog();
            openModal(songSelectModal);
        });
    }

    // Result Modal Buttons
    const replaySongBtn = document.getElementById('replaySongBtn');
    if (replaySongBtn) {
        replaySongBtn.addEventListener('click', () => {
            closeModal(resultModal);
            window.pianoGame.start();
        });
    }

    const selectOtherSongBtn = document.getElementById('selectOtherSongBtn');
    if (selectOtherSongBtn) {
        selectOtherSongBtn.addEventListener('click', () => {
            closeModal(resultModal);
            renderSongCatalog();
            openModal(songSelectModal);
        });
    }

    // 7. Free Play Recorder & Metronome Logic
    const recordBtn = document.getElementById('recordBtn');
    const playRecordBtn = document.getElementById('playRecordBtn');
    const recordStatus = document.getElementById('recordStatus');

    if (recordBtn) {
        recordBtn.addEventListener('click', () => {
            if (!isRecording) {
                isRecording = true;
                recordedNotes = [];
                recordStartTime = performance.now();
                recordBtn.classList.add('recording');
                recordBtn.innerHTML = '<i class="fas fa-stop"></i> <span>Parar Gravação</span>';
                if (recordStatus) recordStatus.textContent = 'Gravando suas notas ao vivo...';
                if (playRecordBtn) playRecordBtn.disabled = true;
            } else {
                isRecording = false;
                recordBtn.classList.remove('recording');
                recordBtn.innerHTML = '<i class="fas fa-circle"></i> <span>Gravar Performance</span>';
                if (recordStatus) {
                    recordStatus.textContent = `Gravado com sucesso! ${recordedNotes.length} notas capturadas.`;
                }
                if (playRecordBtn) playRecordBtn.disabled = recordedNotes.length === 0;
            }
        });
    }

    if (playRecordBtn) {
        playRecordBtn.addEventListener('click', () => {
            if (recordedNotes.length === 0) return;
            playRecordBtn.disabled = true;
            recordStatus.textContent = 'Reproduzindo sua gravação...';

            recordedNotes.forEach((n, idx) => {
                setTimeout(() => {
                    pressKey(n.note);
                    setTimeout(() => releaseKey(n.note), n.duration * 1000);

                    if (idx === recordedNotes.length - 1) {
                        setTimeout(() => {
                            playRecordBtn.disabled = false;
                            recordStatus.textContent = 'Pronto para tocar novamente!';
                        }, (n.duration + 0.5) * 1000);
                    }
                }, n.time * 1000);
            });
        });
    }

    // Metronome
    const metronomeBtn = document.getElementById('metronomeBtn');
    const bpmInput = document.getElementById('bpmInput');

    if (bpmInput) {
        bpmInput.addEventListener('change', (e) => {
            metronomeBpm = Math.max(40, Math.min(240, parseInt(e.target.value, 10) || 100));
            bpmInput.value = metronomeBpm;
            if (metronomeActive) {
                restartMetronome();
            }
        });
    }

    if (metronomeBtn) {
        metronomeBtn.addEventListener('click', () => {
            metronomeActive = !metronomeActive;
            metronomeBtn.classList.toggle('active', metronomeActive);
            metronomeBtn.innerHTML = metronomeActive 
                ? '<i class="fas fa-stopwatch"></i> <span>Metrônomo: LIGADO</span>'
                : '<i class="fas fa-stopwatch"></i> <span>Metrônomo: DESLIGADO</span>';

            if (metronomeActive) {
                restartMetronome();
            } else {
                if (metronomeInterval) clearInterval(metronomeInterval);
            }
        });
    }

    function restartMetronome() {
        if (metronomeInterval) clearInterval(metronomeInterval);
        const intervalMs = (60 / metronomeBpm) * 1000;
        metronomeInterval = setInterval(() => {
            playMetronomeClick();
        }, intervalMs);
    }

    function playMetronomeClick() {
        window.pianoAudio.resume();
        const ctx = window.pianoAudio.ctx;
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1000, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
    }

    // Initialize Keyboard and Default Song
    renderPianoKeyboard();
    renderSongCatalog();
    window.pianoGame.loadSong('furelise');

    // On resize adjust piano key layout & canvas
    window.addEventListener('resize', () => {
        window.pianoGame.resize();
    });
});
