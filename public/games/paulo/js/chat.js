// js/chat.js - In-Game Minecraft Text & Voice Chat with J.A.R.V.I.S. AI & Slash Commands
import { audio } from './audio.js';
import { HEROES } from './marvel_skins.js';

export class ChatManager {
  constructor(game) {
    this.game = game;
    this.isOpen = false;
    this.isListening = false;
    this.ttsEnabled = true;
    this.messages = [];
    this.maxMessages = 60;
    this.fadeTimeout = null;

    // Web Speech API Voice Recognition setup
    this.initSpeechRecognition();

    // Cache DOM Elements
    this.cacheDOMElements();

    // Bind event listeners
    this.bindEvents();

    // Send Welcome message from J.A.R.V.I.S.
    setTimeout(() => {
      this.addMessage(
        'J.A.R.V.I.S.',
        'Sistemas online, Senhor. Pressione [T] para abrir o chat de texto ou segure [Y] para falar por voz no rádio. Digite /ajuda para ver os comandos.',
        'jarvis',
        '#00e5ff'
      );
    }, 1200);
  }

  cacheDOMElements() {
    this.chatContainer = document.getElementById('chat-container');
    this.chatMessages = document.getElementById('chat-messages');
    this.chatInputBar = document.getElementById('chat-input-bar');
    this.chatQuickActions = document.getElementById('chat-quick-actions');
    this.chatInput = document.getElementById('chat-input');
    this.btnSend = document.getElementById('btn-chat-send');
    this.btnMic = document.getElementById('btn-chat-mic');
    this.btnTtsToggle = document.getElementById('btn-chat-tts-toggle');
    this.btnHudOpenChat = document.getElementById('btn-hud-open-chat');
    this.voiceIndicator = document.getElementById('voice-indicator');
    this.voiceStatusText = document.getElementById('voice-status-text');
  }

  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'pt-BR';

        this.recognition.onstart = () => {
          this.isListening = true;
          this.updateVoiceIndicator(true, 'Ouvindo... Fale agora!');
          audio.playRadioBeep(true);
        };

        this.recognition.onresult = (event) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            transcript += event.results[i][0].transcript;
          }
          if (this.voiceStatusText) {
            this.voiceStatusText.textContent = `"${transcript}"`;
          }
          if (event.results[0].isFinal) {
            this.handleVoiceMessage(transcript);
          }
        };

        this.recognition.onerror = (event) => {
          console.warn('Speech recognition error:', event.error);
          this.stopVoiceListening();
          if (event.error === 'not-allowed') {
            this.addMessage('SISTEMA', 'Permissão do microfone negada. Você ainda pode digitar no chat com [T].', 'system', '#ff5252');
          }
        };

        this.recognition.onend = () => {
          if (this.isListening) {
            this.stopVoiceListening();
          }
        };
      } catch (err) {
        console.warn('SpeechRecognition initialization error:', err);
        this.recognition = null;
      }
    } else {
      console.warn('SpeechRecognition API not supported in this browser.');
      this.recognition = null;
    }
  }

  startVoiceListening() {
    if (!this.recognition) {
      this.addMessage('SISTEMA', 'Reconhecimento de voz não suportado neste navegador. Digite no chat com [T]!', 'system', '#ffd54f');
      return;
    }
    if (this.isListening) return;

    try {
      this.recognition.start();
    } catch (e) {
      console.warn('Could not start recognition:', e);
    }
  }

  stopVoiceListening() {
    if (!this.isListening) return;
    this.isListening = false;
    this.updateVoiceIndicator(false, 'Rádio em espera [Y]');
    audio.playRadioBeep(false);

    try {
      this.recognition?.stop();
    } catch (e) {
      // Ignored
    }
  }

  toggleVoiceListening() {
    if (this.isListening) {
      this.stopVoiceListening();
    } else {
      this.startVoiceListening();
    }
  }

  updateVoiceIndicator(active, text) {
    if (!this.voiceIndicator) return;
    if (active) {
      this.voiceIndicator.classList.add('active');
    } else {
      this.voiceIndicator.classList.remove('active');
    }
    if (this.voiceStatusText) {
      this.voiceStatusText.textContent = text;
    }
  }

  bindEvents() {
    // 1. Text input submit
    this.btnSend?.addEventListener('click', () => {
      this.submitInput();
    });

    // 2. Microphone toggle button
    this.btnMic?.addEventListener('click', () => {
      this.toggleVoiceListening();
    });

    // 3. TTS Sound Toggle
    this.btnTtsToggle?.addEventListener('click', () => {
      this.ttsEnabled = !this.ttsEnabled;
      this.btnTtsToggle.textContent = this.ttsEnabled ? '🔊' : '🔇';
      this.btnTtsToggle.title = this.ttsEnabled ? 'Voz do J.A.R.V.I.S. Ativada' : 'Voz do J.A.R.V.I.S. Mutada';
      this.addMessage('SISTEMA', `Voz sintetizada do J.A.R.V.I.S.: ${this.ttsEnabled ? 'ATIVADA' : 'MUTADA'}`, 'system', '#81c784');
    });

    // 4. Clickable Floating HUD Chat Button
    this.btnHudOpenChat?.addEventListener('click', () => {
      this.openChat();
    });

    // 5. Quick Command & Chat Action Chips
    const chips = document.querySelectorAll('.chat-chip');
    chips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const cmd = chip.getAttribute('data-cmd');
        if (cmd) {
          this.handlePlayerMessage(cmd);
          this.closeChat();
        }
      });
    });

    // 6. Keyboard Shortcuts: [T] or [/] to open chat, [Y] for voice PTT
    window.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');

      // When typing inside chat input
      if (isInputFocused && activeEl === this.chatInput) {
        if (e.code === 'Enter') {
          e.preventDefault();
          this.submitInput();
        } else if (e.code === 'Escape') {
          e.preventDefault();
          this.closeChat();
        }
        return;
      }

      // If another modal or input is active, ignore global game keys
      if (isInputFocused) return;

      // Key 'T': Open Chat
      if (e.code === 'KeyT') {
        e.preventDefault();
        this.openChat();
        return;
      }

      // Key '/': Open Chat with slash ready for commands
      if (e.code === 'Slash' || e.key === '/') {
        e.preventDefault();
        this.openChat('/');
        return;
      }

      // Key 'Y': Push-to-Talk Voice Chat
      if (e.code === 'KeyY' && !e.repeat) {
        e.preventDefault();
        this.startVoiceListening();
        return;
      }
    });

    window.addEventListener('keyup', (e) => {
      // Key 'Y' release stops voice listening (Push-To-Talk)
      if (e.code === 'KeyY') {
        if (this.isListening) {
          this.stopVoiceListening();
        }
      }
    });
  }

  openChat(initialText = '') {
    if (this.game.ui.isPaused || this.game.ui.isInventoryOpen || this.game.ui.isHeroesOpen) return;

    this.isOpen = true;
    if (this.chatContainer) {
      this.chatContainer.classList.add('chat-open');
    }
    if (this.chatQuickActions) {
      this.chatQuickActions.classList.remove('hidden');
    }
    if (this.chatInputBar) {
      this.chatInputBar.classList.remove('hidden');
    }
    if (this.btnHudOpenChat) {
      this.btnHudOpenChat.classList.add('hidden');
    }
    if (this.chatInput) {
      this.chatInput.value = initialText;
      this.chatInput.focus();
    }

    // Release mouse pointer lock so user can type freely
    document.exitPointerLock();

    // Cancel fade
    clearTimeout(this.fadeTimeout);
    if (this.chatMessages) {
      this.chatMessages.style.opacity = '1.0';
    }
    this.scrollToBottom();
  }

  closeChat() {
    this.isOpen = false;
    if (this.chatContainer) {
      this.chatContainer.classList.remove('chat-open');
    }
    if (this.chatQuickActions) {
      this.chatQuickActions.classList.add('hidden');
    }
    if (this.chatInputBar) {
      this.chatInputBar.classList.add('hidden');
    }
    if (this.btnHudOpenChat) {
      this.btnHudOpenChat.classList.remove('hidden');
    }
    if (this.chatInput) {
      this.chatInput.value = '';
      this.chatInput.blur();
    }

    // Re-acquire mouse pointer lock for first-person gameplay
    if (!this.game.ui.isPaused && !this.game.ui.isInventoryOpen && !this.game.ui.isHeroesOpen) {
      this.game.renderer.domElement.requestPointerLock();
    }

    // Schedule chat fade out after 6 seconds of inactivity
    this.scheduleFade();
  }

  scheduleFade() {
    clearTimeout(this.fadeTimeout);
    this.fadeTimeout = setTimeout(() => {
      if (!this.isOpen && this.chatMessages) {
        this.chatMessages.style.opacity = '0.4';
      }
    }, 6000);
  }

  submitInput() {
    if (!this.chatInput) return;
    const text = this.chatInput.value.trim();
    if (!text) {
      this.closeChat();
      return;
    }

    this.handlePlayerMessage(text);
    this.closeChat();
  }

  handleVoiceMessage(transcript) {
    const text = transcript.trim();
    if (!text) return;

    this.addMessage('Você 🎙️ [Rádio]', text, 'player', '#ffeb3b');
    audio.playClick();

    // Check if voice message contains a voice command
    const handled = this.tryProcessVoiceCommand(text);
    if (!handled) {
      // Natural companion response from J.A.R.V.I.S.
      this.generateCompanionResponse(text);
    }
  }

  handlePlayerMessage(text) {
    // Check if command
    if (text.startsWith('/')) {
      this.executeCommand(text);
      return;
    }

    // Normal chat message
    let heroName = HEROES[this.game.player.currentHeroId]?.name || 'Jogador';
    let senderColor = '#4fc3f7';
    if (this.game.player.currentHeroId === 'neymar') {
      heroName = 'Neymar Jr ⚽ [O Pai Tá On]';
      senderColor = '#ffd600';
    } else if (this.game.player.currentHeroId === 'paulo') {
      heroName = 'Paulo 👦 [11 Anos • Cachos]';
      senderColor = '#00e5ff';
    } else if (this.game.player.currentHeroId === 'sofia') {
      heroName = 'Sofia 👧 [Amiga]';
      senderColor = '#f06292';
    } else if (this.game.player.currentHeroId === 'pedro') {
      heroName = 'Pedro 🛹 [Skatista]';
      senderColor = '#69f0ae';
    }
    this.addMessage(heroName, text, 'player', senderColor);
    audio.playClick();

    // Generate intelligent AI / NPC reaction
    this.generateCompanionResponse(text);
  }

  executeCommand(cmdStr) {
    const parts = cmdStr.slice(1).trim().split(/\s+/);
    const cmd = parts[0]?.toLowerCase();
    const arg1 = parts[1]?.toLowerCase();
    const arg2 = parts[2]?.toLowerCase();

    switch (cmd) {
      case 'help':
      case 'ajuda':
      case '?':
        this.addMessage(
          'COMANDOS DISPONÍVEIS',
          '/paulo (jogue como o Paulo de 11 anos!) • /pessoas (chama amigos civis) • /neymar • /voar • /curar • /arma • /tnt [boom] • /tempo [dia|noite] • /heroi • /casa • /limpar',
          'system',
          '#ffd54f'
        );
        break;

      case 'paulo':
      case 'eu':
      case 'menino':
        this.game.player.setHero('paulo');
        this.game.ui.updateHeroBadge();
        audio.playJump();
        this.addMessage('BEM-VINDO!', '👦 PAULO ENTROU NO JOGO! Menino de 11 anos com cabelos cacheados, hoodie ciano e muita energia!', 'system', '#00e5ff');
        this.speakTTS('Bem-vindo, Paulo! Cabelos cacheados prontos para a aventura.');
        break;

      case 'lara':
      case 'namorada':
        this.game.npcManager?.summonLara(this.game.player.position);
        audio.playTradeSuccess?.();
        this.addMessage('💖 LARA (NAMORADA)', '💕 Lara chegou correndo para passear e explorar as vilas com você, Paulo!', 'system', '#ff80ab');
        this.speakTTS('Oi Paulo! Vim passear e explorar as vilas com você!');
        break;

      case 'pessoas':
      case 'amigos':
      case 'cidadãos':
      case 'cidadaos':
        this.game.npcManager?.spawnFriendsNear(this.game.player.position);
        audio.playTradeSuccess?.();
        this.addMessage('CIDADÃOS', '👥 Amigos e pessoas normais chegaram para passear e conversar com você!', 'system', '#a7ffeb');
        break;

      case 'multidao':
      case 'lotar':
      case 'populacao':
      case 'população':
      case '12334556667788899900':
      case 'festa':
        this.game.npcManager?.spawnCrowdWave(this.game.player.position, 40);
        audio.playCrowdCheer();
        this.addMessage(
          '🎉 MEGA MULTIDÃO!',
          '👥 12.334.556.667.788.899.900 PESSOAS CHEGARAM! O mundo está completamente lotado de amigos e fãs do Paulo!',
          'system',
          '#ffd700'
        );
        this.speakTTS('Atenção: mais de doze quintilhões de cidadãos lotaram o mundo com o Paulo!');
        break;

      case 'neymar':
      case 'neymarjr':
      case 'njr':
        this.game.player.setHero('neymar');
        this.game.ui.updateHeroBadge();
        audio.playFootballKick();
        audio.playWhistle();
        this.addMessage('SELEÇÃO BRASILEIRA', '🇧🇷 NEYMAR SELEÇÃO (#10) ENTROU EM CAMPO! O pai tá on!', 'system', '#00e676');
        this.speakTTS('O pai tá on! Neymar da Seleção em campo.');
        break;

      case 'santos':
      case '2011':
      case 'moicano':
        this.game.player.setHero('neymar_santos');
        this.game.ui.updateHeroBadge();
        audio.playFootballKick();
        this.addMessage('SANTOS 2011', '⚡ NEYMAR SANTOS 2011 (#11 Moicano Loiro)! Pressione [R] para o Gol Puskás!', 'system', '#ffffff');
        break;

      case 'barca':
      case 'barcelona':
      case 'msn':
      case '2015':
        this.game.player.setHero('neymar_barca');
        this.game.ui.updateHeroBadge();
        audio.playFootballKick();
        this.addMessage('BARCELONA 2015', '🏆 NEYMAR BARCELONA 2015 (#11 Trio MSN)! Pressione [R] para Chute Triplo da Champions!', 'system', '#ff5252');
        break;

      case 'psg':
      case 'paris':
      case '2018':
        this.game.player.setHero('neymar_psg');
        this.game.ui.updateHeroBadge();
        audio.playFootballKick();
        this.addMessage('PSG 2018', '👑 NEYMAR PSG 2018 (#10 Rei de Paris)! Pressione [R] para o Elástico de Paris!', 'system', '#40c4ff');
        break;

      case 'alhilal':
      case 'hilal':
      case 'arabia':
      case '2023':
        this.game.player.setHero('neymar_alhilal');
        this.game.ui.updateHeroBadge();
        audio.playFootballKick();
        this.addMessage('AL-HILAL 2023', '🐪 NEYMAR AL-HILAL 2023 (#10 Azul Royal)! Pressione [R] para o Chute do Deserto!', 'system', '#2979ff');
        break;

      case 'santos25':
      case 'principe':
      case '2025':
        this.game.player.setHero('neymar_santos25');
        this.game.ui.updateHeroBadge();
        audio.playFootballKick();
        audio.playCrowdCheer?.();
        this.addMessage('SANTOS 2025', '👑 O PRÍNCIPE VOLTOU! Neymar Santos 2025 (#10 do Rei)!', 'system', '#ffd700');
        break;

      case 'neymars':
      case 'epocas':
        this.game.npcManager?.spawnAllNeymarEras(this.game.player.position);
        audio.playCrowdCheer?.();
        this.addMessage('⚽ MULTIVERSO DO NEYMAR!', '🔥 TODAS AS 6 ÉPOCAS DO NEYMAR (Santos 2011, Barça 2015, PSG 2018, Al-Hilal 2023, Brasil e Santos 2025) CHEGARAM!', 'system', '#ffd700');
        break;

      case 'fly':
      case 'voar':
      case 'voo':
        this.game.player.isFlying = !this.game.player.isFlying;
        this.game.player.velocity.y = 0;
        const flyStatus = this.game.player.isFlying ? 'LIGADO' : 'DESLIGADO';
        this.addMessage('J.A.R.V.I.S.', `Protocolo de voo ${flyStatus}.`, 'jarvis', '#00e5ff');
        this.speakTTS(`Protocolo de voo ${flyStatus}, Senhor.`);
        break;

      case 'heal':
      case 'curar':
      case 'vida':
        this.game.player.health = this.game.player.maxHealth;
        this.game.ui.updateHealthBar();
        audio.playTradeSuccess();
        this.addMessage('J.A.R.V.I.S.', 'Sistemas reparados. Saúde restaurada para 100%.', 'jarvis', '#00e5ff');
        this.speakTTS('Saúde restaurada para cem por cento.');
        break;

      case 'weapon':
      case 'arma':
      case 'armas':
        if (!arg1) {
          const cur = this.game.weaponsManager.cycleWeapon();
          this.addMessage('ARSENAL', `Arma selecionada: ${cur.icon} ${cur.name}`, 'system', '#81c784');
        } else {
          let target = 'sword';
          if (arg1.includes('espada') || arg1.includes('sword')) target = 'sword';
          else if (arg1.includes('arco') || arg1.includes('bow')) target = 'bow';
          else if (arg1.includes('blaster') || arg1.includes('plasma') || arg1.includes('laser')) target = 'blaster';
          else if (arg1.includes('missil') || arg1.includes('míssil') || arg1.includes('rocket')) target = 'rocket';

          this.game.weaponsManager.setWeapon(target);
          const cur = this.game.weaponsManager.getCurrentWeapon();
          this.addMessage('ARSENAL', `Arma equipada: ${cur.icon} ${cur.name}`, 'system', '#81c784');
          this.speakTTS(`Arma ${cur.name} equipada.`);
        }
        break;

      case 'time':
      case 'tempo':
      case 'hora':
        if (arg1 === 'day' || arg1 === 'dia') {
          this.game.sky.timeOfDay = 0.25;
          this.addMessage('SISTEMA', 'Horário alterado para: DIA ☀️', 'system', '#ffeb3b');
          this.speakTTS('Ajustando órbita solar para o dia.');
        } else if (arg1 === 'night' || arg1 === 'noite') {
          this.game.sky.timeOfDay = 0.75;
          this.addMessage('SISTEMA', 'Horário alterado para: NOITE 🌙', 'system', '#90caf9');
          this.speakTTS('Horário noturno estabelecido.');
        } else {
          this.addMessage('SISTEMA', 'Uso: /tempo dia ou /tempo noite', 'system', '#ff8a80');
        }
        break;

      case 'hero':
      case 'heroi':
      case 'herói':
        if (!arg1) {
          this.game.ui.toggleHeroes(true);
        } else {
          let chosen = null;
          for (const key of Object.keys(HEROES)) {
            if (key.includes(arg1) || HEROES[key].name.toLowerCase().includes(arg1)) {
              chosen = key;
              break;
            }
          }
          if (chosen) {
            this.game.player.setHero(chosen);
            this.game.ui.updateHeroBadge();
            const h = HEROES[chosen];
            this.addMessage('S.H.I.E.L.D.', `Agente transferido: Armadura e Habilidades de ${h.name} ativadas!`, 'shield', '#00e5ff');
            this.speakTTS(`Identidade confirmada: ${h.name}.`);
          } else {
            this.addMessage('SISTEMA', `Herói não encontrado. Tente: ironman, hulk, spiderman, thor, cap, wolverine, thanos`, 'system', '#ff8a80');
          }
        }
        break;

      case 'casa':
      case 'house':
      case 'build':
        const px = Math.floor(this.game.player.position.x);
        const py = Math.floor(this.game.player.position.y);
        const pz = Math.floor(this.game.player.position.z);
        this.game.player.buildInstantHouse(px + 4, py, pz + 4);
        this.addMessage('CONSTRUTOR', `🏡 Casa de madeira e pedra construída em [${px + 4}, ${py}, ${pz + 4}]!`, 'system', '#81c784');
        this.speakTTS('Casa construída com sucesso.');
        break;

      case 'villain':
      case 'vilao':
      case 'vilão':
      case 'boss':
        const nextBoss = this.game.villainManager?.cycleBoss();
        this.addMessage('ALERTA S.H.I.E.L.D.', `Ameaça Hostil Atualizada: ${nextBoss?.toUpperCase()} se aproxima!`, 'villain', '#ff5252');
        this.speakTTS(`Alerta de perigo: ${nextBoss} detectado.`);
        break;

      case 'emeralds':
      case 'esmeraldas':
      case 'gemas':
      case 'give':
        const qty = parseInt(arg1, 10) || 20;
        this.game.player.addEmeralds(qty);
        this.addMessage('BANCO STARK', `💎 +${qty} Esmeraldas transferidas para sua conta!`, 'system', '#69f0ae');
        audio.playTradeSuccess();
        break;

      case 'tnt':
      case 'dinamite':
      case 'boom':
      case 'explodir':
        if (arg1 === 'boom' || arg1 === 'ativar' || arg1 === 'spawn') {
          const camDir = new THREE.Vector3();
          this.game.camera.getWorldDirection(camDir);
          const spX = this.game.player.position.x + camDir.x * 2.5;
          const spY = this.game.player.position.y + 0.8;
          const spZ = this.game.player.position.z + camDir.z * 2.5;
          this.game.tntManager?.spawnPrimedTNT(spX, spY, spZ, 3.0);
          this.addMessage('EXPLOSIVOS', '💣 Dinamite TNT ativada! Corra da explosão!', 'system', '#ff5252');
          this.speakTTS('Atenção: Dinamite TNT ativada.');
        } else {
          this.game.ui.selectSlot(7); // Select Slot 8 (TNT)
          this.addMessage('INVENTÁRIO', '💣 Dinamite TNT selecionada no slot 8! Coloque no chão com o botão direito e dê um soco para explodir!', 'system', '#ff5252');
          this.speakTTS('Dinamite TNT selecionada no inventário.');
        }
        break;

      case 'clear':
      case 'limpar':
        if (this.chatMessages) {
          this.chatMessages.innerHTML = '';
        }
        this.messages = [];
        this.addMessage('SISTEMA', 'Histórico de chat limpo.', 'system', '#b0bec5');
        break;

      case 'crafting':
      case 'craft':
      case 'bancada':
        this.game.mcSystems?.openCrafting();
        break;

      case 'chuva':
      case 'rain':
      case 'clima':
      case 'tempestade': {
        const raining = this.game.mcSystems?.toggleRain();
        this.addMessage('CLIMA', raining ? '🌧️ Tempestade realista com chuva e relâmpagos ativada!' : '☀️ Tempo limpo e ensolarado!', 'system', '#81d4fa');
        break;
      }

      case 'nether':
      case 'portal': {
        const inNether = this.game.mcSystems?.toggleNether();
        this.addMessage('PORTAL', inNether ? '🌌 Você entrou na DIMENSÃO NETHER! Céu de fogo e XP em dobro!' : '🌍 Você voltou para o Mundo Normal!', 'system', '#ff7043');
        break;
      }

      case 'comer':
      case 'comida':
      case 'eat':
        this.game.mcSystems?.eatFood();
        break;

      case 'gamemode':
      case 'modo':
        this.game.mcReal?.toggleGamemode(arg1 === 'criativo' || arg1 === 'creative' || arg1 === '1' ? 'creative' : (arg1 === 'sobrevivencia' || arg1 === 'survival' || arg1 === '0' ? 'survival' : undefined));
        break;

      case 'criativo':
      case 'creative':
        this.game.mcReal?.toggleGamemode('creative');
        break;

      case 'sobrevivencia':
      case 'survival':
        this.game.mcReal?.toggleGamemode('survival');
        break;

      case 'pescar':
      case 'pesca':
      case 'fish':
        this.game.mcReal?.castFishingRod();
        break;

      case 'end':
      case 'dragao':
      case 'dragon':
        this.game.mcReal?.toggleEndDimension();
        break;

      case 'arvore':
      case 'tree': {
        const p = this.game.player;
        const d = new THREE.Vector3();
        this.game.camera.getWorldDirection(d);
        this.game.mcReal?.growTreeAt(Math.floor(p.position.x + d.x * 4), Math.floor(p.position.y), Math.floor(p.position.z + d.z * 4));
        break;
      }

      case 'fazenda':
      case 'farm': {
        const p = this.game.player;
        const d = new THREE.Vector3();
        this.game.camera.getWorldDirection(d);
        this.game.mcReal?.plantFarmPlot(Math.floor(p.position.x + d.x * 4), Math.floor(p.position.y), Math.floor(p.position.z + d.z * 4));
        break;
      }

      case 'encantar':
      case 'enchant':
        this.game.mcReal?.applyEnchantment('sharpness');
        this.game.mcReal?.applyEnchantment('protection');
        this.addMessage('ENCANTAMENTO', '✨ Espada e Armadura encantadas com Afiação & Proteção!', 'system', '#e040fb');
        break;

      case 'salvar':
      case 'save':
        this.game.mcReal?.saveWorld();
        break;

      case 'gif':
      case 'gravar':
        this.game.gifRecorder?.toggle();
        break;

      default:
        this.addMessage('SISTEMA', `Comando desconhecido: /${cmd}. Digite /ajuda para ver a lista de comandos.`, 'system', '#ff5252');
        break;
    }
  }

  tryProcessVoiceCommand(text) {
    const lower = text.toLowerCase();

    // Voice Flight
    if (lower.includes('voar') || lower.includes('voo') || lower.includes('fly')) {
      this.executeCommand('/voar');
      return true;
    }
    // Voice Heal
    if (lower.includes('curar') || lower.includes('vida') || lower.includes('saúde') || lower.includes('reparar')) {
      this.executeCommand('/curar');
      return true;
    }
    // Voice Weapons
    if (lower.includes('espada')) {
      this.executeCommand('/arma espada');
      return true;
    }
    if (lower.includes('arco') || lower.includes('flecha')) {
      this.executeCommand('/arma arco');
      return true;
    }
    if (lower.includes('blaster') || lower.includes('plasma') || lower.includes('pistola')) {
      this.executeCommand('/arma blaster');
      return true;
    }
    if (lower.includes('míssil') || lower.includes('missil') || lower.includes('foguete') || lower.includes('lança míssil')) {
      this.executeCommand('/arma missil');
      return true;
    }
    if (lower.includes('trocar arma') || lower.includes('mudar arma')) {
      this.executeCommand('/arma');
      return true;
    }
    // Voice Time
    if (lower.includes('dia') || lower.includes('amanhecer') || lower.includes('sol')) {
      this.executeCommand('/tempo dia');
      return true;
    }
    if (lower.includes('noite') || lower.includes('anoitecer') || lower.includes('lua')) {
      this.executeCommand('/tempo noite');
      return true;
    }
    // Voice House
    if (lower.includes('construir casa') || lower.includes('fazer casa') || lower.includes('minha casa')) {
      this.executeCommand('/casa');
      return true;
    }
    // Voice TNT Explosive
    if (lower.includes('tnt') || lower.includes('dinamite') || lower.includes('bomba') || lower.includes('explodir')) {
      this.executeCommand('/tnt boom');
      return true;
    }

    // Voice Neymar
    if (lower.includes('neymar') || lower.includes('futebol') || lower.includes('brasil') || lower.includes('pai tá on')) {
      this.executeCommand('/neymar');
      return true;
    }

    // Voice Paulo / Normal People / Multidão
    if (lower.includes('12334556667788899900') || lower.includes('multidão') || lower.includes('multidao') || lower.includes('lotar') || lower.includes('população') || lower.includes('populacao') || lower.includes('muita gente') || lower.includes('festa')) {
      this.executeCommand('/multidao');
      return true;
    }
    if (lower.includes('paulo') || lower.includes('cabelo cacheado') || lower.includes('cachos') || lower.includes('menino')) {
      this.executeCommand('/paulo');
      return true;
    }
    if (lower.includes('pessoas') || lower.includes('amigos') || lower.includes('gente')) {
      this.executeCommand('/pessoas');
      return true;
    }

    // Voice Superpower
    if (lower.includes('poder') || lower.includes('especial') || lower.includes('atacar')) {
      this.game.powerManager?.triggerPower();
      this.speakTTS('Superpoder ativado!');
      return true;
    }

    return false;
  }

  generateCompanionResponse(playerText) {
    const lower = playerText.toLowerCase();

    // Intelligent responses from Paulo, Neymar Jr, J.A.R.V.I.S., Villagers, or S.H.I.E.L.D.
    setTimeout(() => {
      if (lower.includes('12334556667788899900') || lower.includes('multidão') || lower.includes('multidao') || lower.includes('lotar') || lower.includes('população') || lower.includes('populacao')) {
        this.game.npcManager?.spawnCrowdWave(this.game.player.position, 35);
        if (audio.playCrowdCheer) audio.playCrowdCheer();
        const reply = 'Torcida do Paulo: É A FESTA DOS 12 QUINTILHÕES DE PESSOAS! VAI PAULO! O MUNDO TODO TÁ COM VOCÊ!';
        this.addMessage('Multidão de Fãs 👥', reply, 'player', '#ffd700');
        this.speakTTS('Festa dos doze quintilhões ativada! Vai, Paulo!');
      } else if (lower.includes('paulo') || lower.includes('11 anos') || lower.includes('cacheado') || lower.includes('cachos')) {
        const reply = 'Paulo: Sou eu mesmo! Menino de 11 anos com cabelos cacheados no comando! Pressione [R] para o Super Salto Criativo!';
        this.addMessage('Paulo 👦', reply, 'player', '#00e5ff');
        this.speakTTS('Sou eu, Paulo! Cabelos cacheados e criatividade máxima!');
      } else if (lower.includes('neymar') || lower.includes('pai tá on') || lower.includes('toiss') || lower.includes('gol') || lower.includes('futebol')) {
        const reply = 'Neymar Jr: O pai tá on! É toiss! Pressione [R] para mandar aquele Super Chute de Ouro na gaveta e sair no drible!';
        this.addMessage('Neymar Jr ⚽', reply, 'player', '#ffd600');
        if (audio.playCrowdCheer) audio.playCrowdCheer();
        this.speakTTS('O pai tá on! É toiss!');
      } else if (lower.includes('jarvis') || lower.includes('olá') || lower.includes('oi') || lower.includes('status')) {
        const hp = this.game.player.health;
        const maxHp = this.game.player.maxHealth;
        const heroName = HEROES[this.game.player.currentHeroId]?.name || 'Senhor';
        const weapon = this.game.weaponsManager.getCurrentWeapon()?.name;
        const reply = `Olá, ${heroName}. Integridade do traje em ${Math.round((hp / maxHp) * 100)}%. Arma equipada: ${weapon}. Todos os propulsores e sensores estão operando em potência máxima.`;
        this.addMessage('J.A.R.V.I.S.', reply, 'jarvis', '#00e5ff');
        this.speakTTS(reply);
      } else if (lower.includes('aldeão') || lower.includes('aldeao') || lower.includes('vila') || lower.includes('troca')) {
        const reply = 'Hrmmm... Aldeão: Nós temos esmeraldas e ferramentas na praça central! Venha negociar com a tecla direita!';
        this.addMessage('Aldeão da Vila', reply, 'villager', '#69f0ae');
        if (audio.playVillagerTrade) audio.playVillagerTrade();
      } else if (lower.includes('vilão') || lower.includes('vilao') || lower.includes('inimigo') || lower.includes('thanos') || lower.includes('ultron')) {
        const boss = this.game.villainManager?.getCurrentBossId()?.toUpperCase() || 'ULTRON';
        const reply = `Atenção: Os radares da S.H.I.E.L.D. confirmam a presença de ${boss} nos arredores! Prepare suas armas com [Q]!`;
        this.addMessage('S.H.I.E.L.D. Rádio', reply, 'shield', '#ff80ab');
        this.speakTTS(reply);
      } else {
        // Random tactical radio chatter
        const responses = [
          'J.A.R.V.I.S.: Mensagem copiada. Varrendo perímetro por hostis e recursos minerais.',
          'S.H.I.E.L.D.: Canal de transmissão seguro. Mantenha os olhos abertos, Vingador.',
          'J.A.R.V.I.S.: Coordenadas salvas no GPS tático. Como posso ajudar com seu próximo objetivo?',
          'Voz do Rádio: Comunicação recebida em 5 por 5 na frequência dos Vingadores.'
        ];
        const chosen = responses[Math.floor(Math.random() * responses.length)];
        this.addMessage('J.A.R.V.I.S.', chosen, 'jarvis', '#00e5ff');
      }
    }, 450);
  }

  addMessage(sender, text, type = 'info', color = '#ffffff') {
    const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const msgObj = { sender, text, type, color, time: timeStr };
    this.messages.push(msgObj);

    if (this.messages.length > this.maxMessages) {
      this.messages.shift();
    }

    if (!this.chatMessages) return;

    const msgEl = document.createElement('div');
    msgEl.className = `chat-msg chat-type-${type}`;

    let badgeIcon = '💬';
    if (type === 'jarvis') badgeIcon = '🤖';
    else if (type === 'villager') badgeIcon = '👨‍🌾';
    else if (type === 'shield') badgeIcon = '🛡️';
    else if (type === 'villain') badgeIcon = '⚠️';
    else if (type === 'system') badgeIcon = '⚙️';
    else if (type === 'player') badgeIcon = '🧑';

    msgEl.innerHTML = `
      <span class="chat-time">[${timeStr}]</span>
      <span class="chat-badge">${badgeIcon}</span>
      <strong class="chat-sender" style="color: ${color};">${sender}:</strong>
      <span class="chat-text">${this.escapeHTML(text)}</span>
    `;

    this.chatMessages.appendChild(msgEl);
    this.scrollToBottom();

    // Reset visibility and schedule fade
    this.chatMessages.style.opacity = '1.0';
    this.scheduleFade();
  }

  escapeHTML(str) {
    return str
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  scrollToBottom() {
    if (this.chatMessages) {
      this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
  }

  speakTTS(text) {
    if (!this.ttsEnabled || !window.speechSynthesis) return;

    try {
      window.speechSynthesis.cancel(); // Stop any pending speech
      const cleanText = text.replace(/[\/#!$%\^&\*;:{}=\-_~()]/g, ' ');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'pt-BR';
      utterance.pitch = 1.05;
      utterance.rate = 1.05;

      // Select Portuguese voice if available
      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find(v => v.lang.startsWith('pt') || v.lang.includes('BR'));
      if (ptVoice) {
        utterance.voice = ptVoice;
      }

      utterance.onstart = () => {
        this.updateVoiceIndicator(true, 'J.A.R.V.I.S. Falando...');
      };
      utterance.onend = () => {
        this.updateVoiceIndicator(false, 'Rádio em espera [Y]');
      };
      utterance.onerror = () => {
        this.updateVoiceIndicator(false, 'Rádio em espera [Y]');
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('TTS playback error:', err);
    }
  }
}
