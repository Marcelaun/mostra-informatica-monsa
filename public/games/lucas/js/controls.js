// Controls & Input Manager with Pointer Lock and Interaction Detection

class ControlsManager {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.isLocked = false;
    this.mouseSensitivity = 0.0022;

    this.pitch = 0; // vertical rotation
    this.yaw = 0;   // horizontal rotation

    this.input = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      sprint: false,
      attack: false,
      spell: false,
      interact: false
    };

    // Target interactable object
    this.currentInteractive = null;

    this.initEvents();
  }

  initEvents() {
    // Pointer lock request
    this.domElement.addEventListener('click', () => {
      if (!this.isLocked && window.GameActive) {
        this.domElement.requestPointerLock();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isLocked = document.pointerLockElement === this.domElement;
      if (!this.isLocked && window.GameActive) {
        window.GamePause();
      }
    });

    // Mouse movement
    document.addEventListener('mousemove', (e) => {
      if (!this.isLocked) return;

      this.yaw -= e.movementX * this.mouseSensitivity;
      this.pitch -= e.movementY * this.mouseSensitivity;

      // Clamp vertical look between -85 and +85 degrees
      const maxPitch = Math.PI / 2 - 0.08;
      this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));

      this.camera.rotation.order = 'YXZ';
      this.camera.rotation.y = this.yaw;
      this.camera.rotation.x = this.pitch;
    });

    // Mouse clicks: Left Click = ALWAYS SWORD ATTACK | Right Click = Fireball Spell
    window.addEventListener('mousedown', (e) => {
      if (!this.isLocked) return;

      if (e.button === 0) {
        // If aiming at an interactive object (door, chest, pickup, portal), interact!
        if (this.currentInteractive) {
          this.triggerInteraction();
        } else if (window.PlayerRef) {
          // Left click = Sword Attack
          window.PlayerRef.attack(window.GameEnemies, window.GameParticles);
        }
      } else if (e.button === 2) {
        // Right click = Quick Spell (Fireball)
        if (window.PlayerRef) {
          window.PlayerRef.castSpell('fireball', window.GameProjectiles, window.GameParticles);
          window.TriggerSlotFeedback('spell-fire');
        }
      }
    });

    // Disable context menu on right click in game
    window.addEventListener('contextmenu', (e) => e.preventDefault());

    // Mouse wheel: Cycle weapons (Q / Z)
    this.lastWheelTime = 0;
    window.addEventListener('wheel', (e) => {
      if (!this.isLocked || !window.PlayerRef) return;
      const now = performance.now();
      if (now - this.lastWheelTime < 180) return;
      this.lastWheelTime = now;
      if (e.deltaY > 0) {
        window.PlayerRef.cycleWeapon(1);
      } else {
        window.PlayerRef.cycleWeapon(-1);
      }
      window.TriggerSlotFeedback('slot-sword');
    }, { passive: true });

    // Keyboard keys: Number keys 1, 2, 3 = Spells | 4, 5 = Potions
    window.addEventListener('keydown', (e) => {
      const code = e.code;

      if (code === 'KeyW' || code === 'ArrowUp') this.input.forward = true;
      if (code === 'KeyS' || code === 'ArrowDown') this.input.backward = true;
      if (code === 'KeyA' || code === 'ArrowLeft') this.input.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') this.input.right = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.input.sprint = true;

      // Key 1: Fireball spell 🔥
      if (code === 'Digit1') {
        if (window.PlayerRef) {
          window.PlayerRef.castSpell('fireball', window.GameProjectiles, window.GameParticles);
          window.TriggerSlotFeedback('slot-fireball');
        }
      }

      // Key 2: Ice Shard spell ❄️
      if (code === 'Digit2') {
        if (window.PlayerRef) {
          window.PlayerRef.castSpell('ice', window.GameProjectiles, window.GameParticles);
          window.TriggerSlotFeedback('slot-ice');
        }
      }

      // Key 3: Lightning bolt spell ⚡
      if (code === 'Digit3') {
        if (window.PlayerRef) {
          window.PlayerRef.castSpell('lightning', window.GameProjectiles, window.GameParticles);
          window.TriggerSlotFeedback('slot-lightning');
        }
      }

      // Key 4: Health Potion 🧪
      if (code === 'Digit4') {
        if (window.PlayerRef) {
          window.PlayerRef.drinkHealthPotion(window.GameParticles);
          window.TriggerSlotFeedback('slot-hp');
        }
      }

      // Key 5: Mana Potion 🔮
      if (code === 'Digit5') {
        if (window.PlayerRef) {
          window.PlayerRef.drinkManaPotion(window.GameParticles);
          window.TriggerSlotFeedback('slot-mp');
        }
      }

      // Key 6: Solar Fire Sword 🔥
      if (code === 'Digit6') {
        if (window.PlayerRef) {
          window.PlayerRef.setWeapon('sword_fire');
          window.TriggerSlotFeedback('slot-sword');
        }
      }

      // Key 7: Glacial Ice Sword ❄️
      if (code === 'Digit7') {
        if (window.PlayerRef) {
          window.PlayerRef.setWeapon('sword_ice');
          window.TriggerSlotFeedback('slot-sword');
        }
      }

      // Key 8: Thunder Lightning Sword ⚡
      if (code === 'Digit8') {
        if (window.PlayerRef) {
          window.PlayerRef.setWeapon('sword_thunder');
          window.TriggerSlotFeedback('slot-sword');
        }
      }

      // Key 9 or Key X: Primordial Godblade ✨
      if (code === 'Digit9' || code === 'KeyX') {
        if (window.PlayerRef) {
          window.PlayerRef.setWeapon('elemental_godblade');
          window.TriggerSlotFeedback('slot-sword');
        }
      }

      // Space = Attack with active weapon
      if (code === 'Space') {
        e.preventDefault();
        if (window.PlayerRef) {
          window.PlayerRef.attack(window.GameEnemies, window.GameParticles);
        }
      }

      // Key Q = Cycle Next Weapon
      if (code === 'KeyQ') {
        if (window.PlayerRef) {
          window.PlayerRef.cycleWeapon(1);
          window.TriggerSlotFeedback('slot-sword');
        }
      }

      // Key Z = Cycle Previous Weapon
      if (code === 'KeyZ') {
        if (window.PlayerRef) {
          window.PlayerRef.cycleWeapon(-1);
          window.TriggerSlotFeedback('slot-sword');
        }
      }

      // Inventory toggle [I] or [Tab] or [B]
      if (code === 'KeyI' || code === 'Tab' || code === 'KeyB') {
        e.preventDefault();
        if (window.InventorySys) {
          window.InventorySys.toggle();
        }
      }

      // Interaction key [E]
      if (code === 'KeyE') {
        this.triggerInteraction();
      }

      // Perspective toggle [V]
      if (code === 'KeyV') {
        if (window.PlayerRef) {
          window.PlayerRef.viewMode = window.PlayerRef.viewMode === 'first' ? 'third' : 'first';
          window.ShowBanner(window.PlayerRef.viewMode === 'first' ? 'Visão em 1ª Pessoa' : 'Visão em 3ª Pessoa');
        }
      }

      // Emergency Unstuck key [U]
      if (code === 'KeyU') {
        if (window.PlayerUnstuck) {
          window.PlayerUnstuck();
        }
      }

      // Sound toggle [M]
      if (code === 'KeyM') {
        const soundOn = AudioSys.toggle();
        window.ShowBanner(soundOn ? 'Áudio: Ativado' : 'Áudio: Desativado');
      }

      // World / Floor Teleport Selector [T]
      if (code === 'KeyT') {
        if (window.ToggleWorldSelectModal) {
          window.ToggleWorldSelectModal();
        }
      }

      // Key Bag Shortcut [Y]
      if (code === 'KeyY') {
        if (window.GiveFullKeyBag) {
          window.GiveFullKeyBag();
        }
      }

      // GIF Recorder Toggle [G] or [F9]
      if (code === 'KeyG' || code === 'F9') {
        e.preventDefault();
        if (window.GifRecorder) {
          window.GifRecorder.toggle();
        }
      }

      // Pause or Close Modals [Escape]
      if (code === 'Escape') {
        const gifModal = document.getElementById('screen-gif-preview');
        if (gifModal && gifModal.classList.contains('active')) {
          if (window.GifRecorder) window.GifRecorder.closePreview();
          return;
        }
        const worldModal = document.getElementById('screen-world-select');
        if (worldModal && worldModal.classList.contains('active')) {
          worldModal.classList.remove('active');
          if (window.GameActive && window.DungeonGameInstance && window.DungeonGameInstance.canvas) {
            window.DungeonGameInstance.canvas.requestPointerLock();
          }
          return;
        }
        if (window.InventorySys && window.InventorySys.isOpen) {
          window.InventorySys.close();
          return;
        }
        if (window.GraphicsSettings && document.getElementById('screen-settings').classList.contains('active')) {
          window.GraphicsSettings.closeModal();
          return;
        }
        if (window.GameActive) {
          window.GamePause();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') this.input.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') this.input.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') this.input.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') this.input.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.input.sprint = false;
    });
  }

  // Check proximity for doors, chests, keys, portal
  checkInteractions(player, dungeon) {
    const prompt = document.getElementById('interaction-prompt');
    const promptText = document.getElementById('prompt-text');
    const crosshair = document.getElementById('crosshair');

    let nearest = null;
    let minDist = 4.2;

    // 1. Check doors
    for (let i = 0; i < dungeon.doors.length; i++) {
      const d = dungeon.doors[i];
      if (d.isOpen || d.isOpening) continue;

      const dist = player.position.distanceTo(d.worldPos);
      if (dist < minDist) {
        let msg = 'Abrir Porta de Madeira';
        let canOpen = true;

        if (d.type === 'iron') {
          if (player.ironKeys > 0) {
            msg = 'Usar Chave de Ferro na Porta';
          } else {
            msg = 'Porta Trancada (Requer Chave de Ferro)';
            canOpen = false;
          }
        } else if (d.type === 'boss') {
          if (player.bossKeys > 0) {
            msg = 'Usar Chave Dourada da Cripta';
          } else {
            msg = 'Porta Selada (Requer Chave do Chefe)';
            canOpen = false;
          }
        }

        nearest = { type: 'door', target: d, msg: msg, canOpen: canOpen };
        minDist = dist;
      }
    }

    // 2. Check chests
    for (let i = 0; i < dungeon.chests.length; i++) {
      const c = dungeon.chests[i];
      if (c.isOpen || c.isOpening) continue;

      const dist = player.position.distanceTo(c.worldPos);
      if (dist < minDist) {
        nearest = { type: 'chest', target: c, msg: 'Abrir Baú de Tesouro' };
        minDist = dist;
      }
    }

    // 3. Check Pickups
    for (let i = 0; i < dungeon.pickups.length; i++) {
      const p = dungeon.pickups[i];
      if (p.collected) continue;

      const dist = player.position.distanceTo(p.worldPos);
      if (dist < minDist) {
        let name = 'Item';
        if (p.type === 'health') name = 'Poção de Vida (+45 HP)';
        if (p.type === 'mana') name = 'Poção de Mana (+50 MP)';
        if (p.type === 'iron_key') name = 'Chave de Ferro';
        if (p.type === 'boss_key') name = 'Chave Dourada do Chefe';
        if (p.type === 'key_bag') name = '🎒 Saco de Chaves (Chave de Ferro + Chave Dourada)';

        nearest = { type: 'pickup', target: p, msg: `Pegar ${name}` };
        minDist = dist;
      }
    }

    // 4. Check Exit Portal
    if (dungeon.portal) {
      const dist = player.position.distanceTo(dungeon.portal.worldPos);
      if (dist < minDist) {
        const curFloor = window.GameCurrentFloor || 1;
        const msg = curFloor < 7
          ? `Descer para o Andar ${curFloor + 1} (Portal Místico)`
          : 'Entrar no Portal Ancestral (Concluir Masmorra)';
        nearest = { type: 'portal', target: dungeon.portal, msg: msg };
        minDist = dist;
      }
    }

    this.currentInteractive = nearest;

    if (nearest) {
      if (prompt) prompt.classList.add('show');
      if (promptText) promptText.innerText = nearest.msg;
      if (crosshair) crosshair.classList.add('interactive');
    } else {
      if (prompt) prompt.classList.remove('show');
      if (crosshair) crosshair.classList.remove('interactive');
    }
  }

  // Trigger interaction [E]
  triggerInteraction() {
    if (!this.currentInteractive || !window.PlayerRef) return;
    const inter = this.currentInteractive;
    const player = window.PlayerRef;

    if (inter.type === 'door') {
      const d = inter.target;
      try {
        if (d.type === 'iron') {
          if (player.ironKeys > 0) {
            player.ironKeys--;
            d.isOpening = true;
            if (window.GameDungeon && window.GameDungeon.collisionGrid) {
              window.GameDungeon.collisionGrid[d.gridZ][d.gridX] = 0;
            }
            if (window.AudioSys) window.AudioSys.playDoor();
            window.ShowBanner('Porta de Ferro Destrancada!');
          } else {
            window.ShowBanner('Você precisa de uma Chave de Ferro!');
          }
        } else if (d.type === 'boss') {
          if (player.bossKeys > 0) {
            player.bossKeys--;
            d.isOpening = true;
            if (window.GameDungeon && window.GameDungeon.collisionGrid) {
              window.GameDungeon.collisionGrid[d.gridZ][d.gridX] = 0;
            }
            if (window.AudioSys) window.AudioSys.playDoor();
            window.ShowBanner('Câmara do Chefe Aberta!');
          } else {
            window.ShowBanner('Você precisa da Chave Dourada do Chefe!');
          }
        } else {
          d.isOpening = true;
          if (window.GameDungeon && window.GameDungeon.collisionGrid) {
            window.GameDungeon.collisionGrid[d.gridZ][d.gridX] = 0;
          }
          if (window.AudioSys) window.AudioSys.playDoor();
          window.ShowBanner('Porta Aberta!');
        }
      } catch (err) {
        console.warn('Erro ao abrir porta:', err);
      }
    } else if (inter.type === 'chest') {
      const c = inter.target;
      c.isOpening = true;
      AudioSys.playChestOpen();

      // Give loot
      player.gold += 120 + Math.floor(Math.random() * 80);
      player.addExp(75);
      player.healthPotions++;
      window.ShowBanner('+150 Ouro & Poção Encontrada! (+75 EXP)');
      window.GameParticles.spawnAura(c.worldPos, 0xffd700);
    } else if (inter.type === 'pickup') {
      const p = inter.target;
      if (window.GameDungeon && window.GameDungeon.collectPickup) {
        window.GameDungeon.collectPickup(p);
      }
      this.currentInteractive = null;
    } else if (inter.type === 'portal') {
      if (window.GameNextFloor) {
        window.GameNextFloor();
      } else {
        window.GameVictory();
      }
    }
  }
}
