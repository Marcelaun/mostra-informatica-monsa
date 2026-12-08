import * as THREE from 'three';
import { audioManager } from './audio.js';

export class UIController {
  constructor() {
    this.currentModalNPC = null;
    this.abilitiesSystem = null;
    this.toastTimer = null;

    this.cacheDOMElements();
    this.setupModalEvents();
  }

  setAbilitiesSystem(system) {
    this.abilitiesSystem = system;
  }

  cacheDOMElements() {
    this.bloodBarFill = document.getElementById('blood-bar-fill');
    this.bloodVal = document.getElementById('blood-val');
    this.bloodState = document.getElementById('blood-state');
    this.interactionPrompt = document.getElementById('interaction-prompt');
    this.crosshair = document.getElementById('crosshair');
    this.dialogueModal = document.getElementById('dialogue-modal');
    this.npcName = document.getElementById('npc-name');
    this.npcTrait = document.getElementById('npc-trait');
    this.npcSpeech = document.getElementById('npc-speech');
    this.vervainAlert = document.getElementById('vervain-alert');
    this.toast = document.getElementById('toast');
    this.compassTrack = document.getElementById('compass-track');
    this.questTitle = document.getElementById('quest-title');
    this.questDesc = document.getElementById('quest-desc');
  }

  setupModalEvents() {
    const btnClose = document.getElementById('btn-close-dialogue');
    if (btnClose) btnClose.addEventListener('click', () => this.closeDialogueModal());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.dialogueModal && !this.dialogueModal.classList.contains('hidden')) {
        this.closeDialogueModal();
      }
    });

    const daylightBadge = document.getElementById('daylight-ring-badge');
    if (daylightBadge) {
      daylightBadge.addEventListener('click', () => {
        audioManager.playCompulsion();
        this.showToast("💍 Anel da Luz do Dia dos Salvatore: Encantado com Lapis Lazuli por Emily Bennett em 1864. Protege contra a luz solar.");
      });
    }

    const choiceLeave = document.getElementById('choice-leave');
    if (choiceLeave) choiceLeave.addEventListener('click', () => this.closeDialogueModal());

    const choiceFeed = document.getElementById('choice-feed');
    if (choiceFeed) {
      choiceFeed.addEventListener('click', () => {
        if (this.currentModalNPC && this.abilitiesSystem) {
          const success = this.abilitiesSystem.feedOnTarget(this.currentModalNPC);
          if (success) {
            this.npcSpeech.innerHTML = `"O que... foi isso? Eu me sinto tão fraco e sonolento..." <i>(A vítima cai em transe e esquece o ataque)</i>`;
            setTimeout(() => this.closeDialogueModal(), 1800);
          }
        }
      });
    }

    const choiceCompel = document.getElementById('choice-compel');
    if (choiceCompel) {
      choiceCompel.addEventListener('click', () => {
        if (this.currentModalNPC && this.abilitiesSystem) {
          const success = this.abilitiesSystem.compelTarget(this.currentModalNPC, 'forget');
          if (success) {
            this.npcSpeech.innerHTML = `"Seus olhos... sim... eu nunca te vi aqui. Mystic Falls está em paz." <i>(Mente apagada com sucesso)</i>`;
            setTimeout(() => this.closeDialogueModal(), 1800);
          }
        }
      });
    }

    const choiceTalk = document.getElementById('choice-talk');
    if (choiceTalk) {
      choiceTalk.addEventListener('click', () => {
        if (this.currentModalNPC) {
          if (this.currentModalNPC.data.hasVervain) {
            this.npcSpeech.innerHTML = `"O Conselho dos Fundadores sabe que criaturas da noite rondam a cidade. Temos relógios de bolso de verbena e armas de estaca de carvalho branco."`;
          } else {
            this.npcSpeech.innerHTML = `"Dizem que no topo da Torre do Relógio é possível ver toda a cidade e a Mansão Salvatore. Mas cuidado com a névoa perto do cemitério..."`;
          }
        }
      });
    }
  }

  updateBloodMeter(current, max) {
    const pct = Math.max(0, Math.min(100, (current / max) * 100));
    if (this.bloodBarFill) this.bloodBarFill.style.width = `${pct}%`;
    if (this.bloodVal) this.bloodVal.textContent = `${Math.round(pct)}%`;

    if (this.bloodState) {
      if (pct > 75) {
        this.bloodState.textContent = "Saciado • Força Máxima";
        this.bloodState.style.color = "#86efac";
      } else if (pct > 30) {
        this.bloodState.textContent = "Apetite Moderado";
        this.bloodState.style.color = "#fef08a";
      } else {
        this.bloodState.textContent = "SEDE CRÍTICA • ALIMENTE-SE";
        this.bloodState.style.color = "#f87171";
      }
    }
  }

  updateTargetPrompt(targetNPC) {
    if (targetNPC) {
      if (this.interactionPrompt) this.interactionPrompt.classList.remove('hidden');
      if (this.crosshair) this.crosshair.classList.add('targeted');
    } else {
      if (this.interactionPrompt) this.interactionPrompt.classList.add('hidden');
      if (this.crosshair) this.crosshair.classList.remove('targeted');
    }
  }

  openDialogueModal(npc) {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }

    this.currentModalNPC = npc;
    if (this.npcName) this.npcName.textContent = npc.data.name;
    if (this.npcTrait) this.npcTrait.textContent = npc.data.trait;
    if (this.npcSpeech) this.npcSpeech.textContent = `"${npc.data.speech}"`;

    if (this.vervainAlert) {
      if (npc.data.hasVervain) {
        this.vervainAlert.classList.remove('hidden');
      } else {
        this.vervainAlert.classList.add('hidden');
      }
    }

    if (this.dialogueModal) this.dialogueModal.classList.remove('hidden');
  }

  closeDialogueModal() {
    if (this.dialogueModal) this.dialogueModal.classList.add('hidden');
    this.currentModalNPC = null;
  }

  showToast(message) {
    if (!this.toast) return;
    this.toast.textContent = message;
    this.toast.classList.remove('hidden');

    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toast.classList.add('hidden');
    }, 3800);
  }

  updateCompass(playerYaw, playerPos, landmarks) {
    if (!this.compassTrack) return;

    // Relative angle to Clock Tower
    const toClock = landmarks.clockTower.clone().sub(playerPos);
    const clockAngle = Math.atan2(toClock.x, toClock.z);
    
    // Relative angle to Mystic Grill
    const toGrill = landmarks.grill.clone().sub(playerPos);
    const grillAngle = Math.atan2(toGrill.x, toGrill.z);

    // Update active highlight classes
    const grillMark = this.compassTrack.querySelector('.grill-mark');
    const clockMark = this.compassTrack.querySelector('.clock-mark');

    if (grillMark && Math.abs(playerYaw - grillAngle) < 0.6) {
      grillMark.classList.add('active');
    } else if (grillMark) {
      grillMark.classList.remove('active');
    }

    if (clockMark && Math.abs(playerYaw - clockAngle) < 0.6) {
      clockMark.classList.add('active');
    } else if (clockMark) {
      clockMark.classList.remove('active');
    }
  }
}
