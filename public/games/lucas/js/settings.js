// Graphics Settings & Performance Manager
// Presets, Resolution Scaling, Dynamic Light Culling, Shadows & FPS Counter

const GraphicsSettings = {
  // Current active settings
  preset: 'medium', // 'low', 'medium', 'high'
  resolutionScale: 0.85, // 0.5 to 1.0
  shadows: false, // true / false
  maxLights: 4, // 0, 4, 8, or 99 (all)
  particles: 'low', // 'off', 'low', 'high'
  drawDistance: 48, // fog density: 0.08 (curta), 0.045 (media), 0.028 (longa)
  showFps: true,
  minimapInterval: 120, // ms between minimap 2D redraws (throttled)

  // Presets definitions
  presets: {
    low: {
      name: 'Desempenho (Rápido)',
      resolutionScale: 0.6,
      shadows: false,
      maxLights: 2,
      particles: 'off',
      drawDistance: 32,
      minimapInterval: 200,
      badge: '⚡ Modo Desempenho ativado (FPS Máximo, Resolução 60%)'
    },
    medium: {
      name: 'Equilibrado (Recomendado)',
      resolutionScale: 0.85,
      shadows: false,
      maxLights: 4,
      particles: 'low',
      drawDistance: 48,
      minimapInterval: 100,
      badge: '⚖️ Modo Equilibrado ativado (Resolução 85%, Iluminação Otimizada)'
    },
    high: {
      name: 'Alta Qualidade',
      resolutionScale: 1.0,
      shadows: true,
      maxLights: 8,
      particles: 'high',
      drawDistance: 70,
      minimapInterval: 60,
      badge: '✨ Modo Alta Qualidade ativado (Resolução 100%, Sombras e Partículas)'
    }
  },

  init() {
    this.loadFromStorage();
    this.bindUI();
    this.applyAll();
    console.log('[GraphicsSettings] Initialized with preset:', this.preset);
  },

  loadFromStorage() {
    try {
      const saved = localStorage.getItem('dungeon3d_graphics');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(this, parsed);
      }
    } catch (e) {
      console.warn('Storage load error:', e);
    }
  },

  saveToStorage() {
    try {
      const toSave = {
        preset: this.preset,
        resolutionScale: this.resolutionScale,
        shadows: this.shadows,
        maxLights: this.maxLights,
        particles: this.particles,
        drawDistance: this.drawDistance,
        showFps: this.showFps,
        minimapInterval: this.minimapInterval
      };
      localStorage.setItem('dungeon3d_graphics', JSON.stringify(toSave));
    } catch (e) {
      console.warn('Save storage error:', e);
    }
  },

  showFeedback(text, isError = false) {
    const badge = document.getElementById('settings-status-badge');
    if (badge) {
      badge.innerText = text;
      badge.style.color = isError ? '#ff4757' : '#2ed573';
      badge.style.opacity = '1';
      clearTimeout(this.badgeTimer);
      this.badgeTimer = setTimeout(() => {
        badge.style.opacity = '0.7';
      }, 3000);
    }

    // Also update quick badge on start screen if present
    const quickBadge = document.getElementById('start-preset-feedback');
    if (quickBadge) {
      quickBadge.innerText = text;
    }

    if (window.ShowBanner) {
      window.ShowBanner(text);
    }
  },

  applyPreset(presetKey) {
    const p = this.presets[presetKey];
    if (!p) return;

    this.preset = presetKey;
    this.resolutionScale = p.resolutionScale;
    this.shadows = p.shadows;
    this.maxLights = p.maxLights;
    this.particles = p.particles;
    this.drawDistance = p.drawDistance;
    this.minimapInterval = p.minimapInterval;

    this.updateUIValues();
    this.applyAll();
    this.saveToStorage();

    this.showFeedback(p.badge || `Gráficos: ${p.name}`);
  },

  applyAll() {
    const game = window.DungeonGameInstance;
    if (!game) return;

    // 1. Resolution Scale
    if (game.renderer) {
      const baseRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      game.renderer.setPixelRatio(baseRatio * this.resolutionScale);
      game.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    // 2. Shadows
    if (game.renderer) {
      game.renderer.shadowMap.enabled = this.shadows;
      game.scene.traverse((obj) => {
        if (obj.material) {
          obj.material.needsUpdate = true;
        }
      });
    }

    // 3. Fog & Draw Distance
    if (game.scene && game.scene.fog) {
      let density = 0.045;
      if (this.drawDistance <= 35) density = 0.08;
      else if (this.drawDistance >= 65) density = 0.028;
      game.scene.fog.density = density;
    }

    // 4. Particles visibility / limits
    if (window.GameParticles) {
      window.GameParticles.applyQuality(this.particles);
    }

    // 5. FPS counter visibility
    const fpsEl = document.getElementById('fps-counter');
    if (fpsEl) {
      fpsEl.style.display = this.showFps ? 'block' : 'none';
    }
  },

  bindUI() {
    // Preset buttons in modal
    const presetBtns = document.querySelectorAll('.btn-preset');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.currentTarget.dataset.preset;
        this.applyPreset(key);
      });
    });

    // Quick preset buttons on start screen
    const quickBtns = document.querySelectorAll('.btn-preset-quick');
    quickBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const key = e.currentTarget.dataset.preset;
        this.applyPreset(key);
      });
    });

    // Resolution slider
    const resSlider = document.getElementById('opt-resolution');
    const resLabel = document.getElementById('lbl-resolution');
    if (resSlider) {
      resSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.resolutionScale = val;
        this.preset = 'custom';
        if (resLabel) resLabel.innerText = `${Math.round(val * 100)}%`;
        this.applyAll();
        this.saveToStorage();
        this.updateActivePresetHighlight();
        this.showFeedback(`Resolução ajustada para ${Math.round(val * 100)}%`);
      });
    }

    // Shadows checkbox
    const shadowCheck = document.getElementById('opt-shadows');
    if (shadowCheck) {
      shadowCheck.addEventListener('change', (e) => {
        this.shadows = e.target.checked;
        this.preset = 'custom';
        this.applyAll();
        this.saveToStorage();
        this.updateActivePresetHighlight();
        this.showFeedback(`Sombras ${this.shadows ? 'Ativadas' : 'Desativadas'}`);
      });
    }

    // Lights quality select
    const lightsSelect = document.getElementById('opt-lights');
    if (lightsSelect) {
      lightsSelect.addEventListener('change', (e) => {
        this.maxLights = parseInt(e.target.value, 10);
        this.preset = 'custom';
        this.applyAll();
        this.saveToStorage();
        this.updateActivePresetHighlight();
        this.showFeedback(`Luzes ativas: ${this.maxLights}`);
      });
    }

    // Particles select
    const particlesSelect = document.getElementById('opt-particles');
    if (particlesSelect) {
      particlesSelect.addEventListener('change', (e) => {
        this.particles = e.target.value;
        this.preset = 'custom';
        this.applyAll();
        this.saveToStorage();
        this.updateActivePresetHighlight();
        this.showFeedback(`Partículas: ${this.particles}`);
      });
    }

    // Draw distance select
    const distSelect = document.getElementById('opt-distance');
    if (distSelect) {
      distSelect.addEventListener('change', (e) => {
        this.drawDistance = parseInt(e.target.value, 10);
        this.preset = 'custom';
        this.applyAll();
        this.saveToStorage();
        this.updateActivePresetHighlight();
        this.showFeedback(`Alcance de visão ajustado`);
      });
    }

    // Show FPS checkbox
    const fpsCheck = document.getElementById('opt-fps');
    if (fpsCheck) {
      fpsCheck.addEventListener('change', (e) => {
        this.showFps = e.target.checked;
        this.applyAll();
        this.saveToStorage();
        this.showFeedback(`Contador FPS ${this.showFps ? 'Ativado' : 'Oculto'}`);
      });
    }

    // Settings modal open/close buttons
    const openSettingsBtns = document.querySelectorAll('.btn-open-settings');
    openSettingsBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.openModal();
      });
    });

    const closeSettingsBtn = document.getElementById('btn-close-settings');
    if (closeSettingsBtn) {
      closeSettingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.closeModal();
      });
    }

    this.updateUIValues();
  },

  updateUIValues() {
    const resSlider = document.getElementById('opt-resolution');
    const resLabel = document.getElementById('lbl-resolution');
    if (resSlider) resSlider.value = this.resolutionScale;
    if (resLabel) resLabel.innerText = `${Math.round(this.resolutionScale * 100)}%`;

    const shadowCheck = document.getElementById('opt-shadows');
    if (shadowCheck) shadowCheck.checked = this.shadows;

    const lightsSelect = document.getElementById('opt-lights');
    if (lightsSelect) lightsSelect.value = this.maxLights;

    const particlesSelect = document.getElementById('opt-particles');
    if (particlesSelect) particlesSelect.value = this.particles;

    const distSelect = document.getElementById('opt-distance');
    if (distSelect) distSelect.value = this.drawDistance;

    const fpsCheck = document.getElementById('opt-fps');
    if (fpsCheck) fpsCheck.checked = this.showFps;

    this.updateActivePresetHighlight();
  },

  updateActivePresetHighlight() {
    const presetBtns = document.querySelectorAll('.btn-preset');
    presetBtns.forEach(btn => {
      if (btn.dataset.preset === this.preset) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    const quickBtns = document.querySelectorAll('.btn-preset-quick');
    quickBtns.forEach(btn => {
      if (btn.dataset.preset === this.preset) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  },

  openModal() {
    if (document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (err) {}
    }
    const modal = document.getElementById('screen-settings');
    if (modal) {
      modal.classList.add('active');
      modal.style.display = 'flex';
      modal.style.opacity = '1';
      modal.style.pointerEvents = 'auto';
      modal.style.zIndex = '2000';
      this.updateUIValues();
    }
  },

  closeModal() {
    const modal = document.getElementById('screen-settings');
    if (modal) {
      modal.classList.remove('active');
      modal.style.display = 'none';
      modal.style.opacity = '0';
      modal.style.pointerEvents = 'none';
    }
  }
};

window.GraphicsSettings = GraphicsSettings;

// Auto-bind immediately when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => GraphicsSettings.init());
} else {
  GraphicsSettings.init();
}
