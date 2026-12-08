import { audioManager } from './audio.js';

export class VampireAbilities {
  constructor(player, npcManager, uiController) {
    this.player = player;
    this.npcManager = npcManager;
    this.ui = uiController;

    // Blood Thirst state
    this.blood = 100.0;
    this.maxBlood = 100.0;
    this.isHungry = false;
    this.isStarving = false;
    this.heartbeatTimer = 0;

    // Vampire Senses
    this.sensesActive = false;
    this.sensesCooldown = 0;

    this.setupAbilityListeners();
  }

  setupAbilityListeners() {
    window.addEventListener('keydown', (e) => {
      // Key V: Toggle Vampire Senses
      if (e.code === 'KeyV') {
        this.toggleVampireSenses();
      }

      // Key E: Interact / Open Compulsion
      if (e.code === 'KeyE') {
        this.handleInteraction();
      }
    });

    // Setup HUD slot clicks
    const slotSpeed = document.getElementById('slot-speed');
    if (slotSpeed) slotSpeed.addEventListener('click', () => this.player.triggerVampSpeed());

    const slotSenses = document.getElementById('slot-senses');
    if (slotSenses) slotSenses.addEventListener('click', () => this.toggleVampireSenses());

    const slotCompel = document.getElementById('slot-compel');
    if (slotCompel) slotCompel.addEventListener('click', () => this.handleInteraction());
  }

  toggleVampireSenses() {
    this.sensesActive = !this.sensesActive;
    this.player.setVampireEyes(this.sensesActive);
    this.npcManager.setVampireSenses(this.sensesActive);

    const overlay = document.getElementById('vampire-vision-overlay');
    const slot = document.getElementById('slot-senses');

    if (this.sensesActive) {
      if (overlay) overlay.classList.add('active');
      if (slot) slot.classList.add('active');
      audioManager.playHeartbeat();
      this.ui.showToast("👁️ Sentidos de Vampiro Ativados: Batimentos visíveis através de paredes.");
    } else {
      if (overlay) overlay.classList.remove('active');
      if (slot) slot.classList.remove('active');
      this.ui.showToast("Visão normal restaurada.");
    }
  }

  handleInteraction() {
    const target = this.npcManager.getTargetNPC();
    if (target) {
      this.ui.openDialogueModal(target);
    }
  }

  // Feed on victim's neck
  feedOnTarget(npc) {
    if (npc.data.hasVervain) {
      audioManager.playVervainBurn();
      this.blood = Math.max(10, this.blood - 20);
      this.ui.showToast("⚠️ QUEIMADURA DE VERBENA! A vítima estava protegida por verbena!");
      return false;
    }

    // Success feeding
    audioManager.playFeedBite();
    audioManager.playHeartbeat();
    this.blood = Math.min(this.maxBlood, this.blood + 55);
    npc.state = 'COMPELLED';
    npc.compelledTimer = 12.0;

    this.ui.showToast(`🩸 Você se alimentou de ${npc.data.name} e apagou suas memórias.`);
    return true;
  }

  // Compel target mental hypnosis
  compelTarget(npc, commandType) {
    if (npc.data.hasVervain) {
      audioManager.playVervainBurn();
      this.ui.showToast("⚠️ FALHA NA COMPULSÃO: A mente está blindada por Verbena!");
      return false;
    }

    audioManager.playCompulsion();
    npc.state = 'COMPELLED';
    npc.compelledTimer = 15.0;

    this.ui.showToast(`🌀 "Olhe nos meus olhos..." ${npc.data.name} agora está sob seu transe.`);
    return true;
  }

  update(delta) {
    // Passive Blood Thirst consumption
    this.blood -= delta * 0.35; // ~1% every 3 seconds
    if (this.blood < 0) this.blood = 0;

    // Drain slightly during Vamp Speed
    if (this.player.isDashing) {
      this.blood -= delta * 1.5;
    }

    // Blood state thresholds
    const hungerOverlay = document.getElementById('hunger-vignette-overlay');
    if (this.blood < 25) {
      this.isStarving = true;
      if (hungerOverlay) hungerOverlay.classList.add('active');

      // Periodic heartbeat alert
      this.heartbeatTimer += delta;
      if (this.heartbeatTimer > 1.6) {
        audioManager.playHeartbeat();
        this.heartbeatTimer = 0;
      }
    } else {
      this.isStarving = false;
      if (hungerOverlay) hungerOverlay.classList.remove('active');
    }

    // Update UI blood gauge
    this.ui.updateBloodMeter(this.blood, this.maxBlood);
  }
}
