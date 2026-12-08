import * as THREE from "../libs/three.module.js";
import { soundEngine } from "./audio.js";

export class GameManager {
  constructor(scene, camera, ball, goalkeeper, wall, targets) {
    this.scene = scene;
    this.camera = camera;
    this.ball = ball;
    this.goalkeeper = goalkeeper;
    this.wall = wall;
    this.targets = targets;

    // Game state
    this.mode = "penalty"; // "penalty", "freekick", "targets"
    this.score = 0;
    this.streak = 0;
    this.highScore = parseInt(localStorage.getItem("football_high_score") || "0", 10);
    this.shotsTotal = 0;
    this.goalsTotal = 0;

    // Target challenge timer
    this.challengeTimer = 30;
    this.isTimerActive = false;

    // Phase: "aiming", "flying", "result", "gameover"
    this.phase = "aiming";
    this.phaseTimer = 0;

    // Drag / Swipe input
    this.isDragging = false;
    this.dragStart = { x: 0, y: 0, time: 0 };
    this.dragCurrent = { x: 0, y: 0 };

    // Default Camera behind ball
    this.baseCamPos = new THREE.Vector3(0, 2.7, 15.6);
    this.baseCamLook = new THREE.Vector3(0, 1.3, 0);
    this.currentCamLook = new THREE.Vector3(0, 1.3, 0);

    // Speed radar
    this.lastShotSpeedKmh = 0;

    this.setupUI();
    this.setupInputs();
    this.updateHUD();
  }

  setupUI() {
    this.scoreEl = document.getElementById("val-score");
    this.streakEl = document.getElementById("val-streak");
    this.highScoreEl = document.getElementById("val-highscore");
    this.feedbackOverlay = document.getElementById("feedback-overlay");
    this.feedbackTitle = document.getElementById("feedback-title");
    this.feedbackSubtitle = document.getElementById("feedback-subtitle");
    this.shotStatsCard = document.getElementById("shot-stats-card");
    this.statSpeedEl = document.getElementById("stat-speed");
    this.statSpinEl = document.getElementById("stat-spin");
    this.spinMarker = document.getElementById("spin-marker");

    // Power Meter
    this.powerContainer = document.getElementById("power-meter-container");
    this.powerFill = document.getElementById("power-fill");
    this.powerVal = document.getElementById("val-power");

    // Challenge Mode Timer
    this.boxTimer = document.getElementById("box-timer");
    this.valTimer = document.getElementById("val-timer");

    // Ball Skins UI
    this.lblCurrentSkin = document.getElementById("lbl-current-skin");
    this.modalSkins = document.getElementById("modal-skins");

    // Confetti canvas
    this.confettiCanvas = document.getElementById("confetti-canvas");
    if (this.confettiCanvas) {
      this.confettiCtx = this.confettiCanvas.getContext("2d");
    }

    // Drag / Swipe visualizer canvas
    this.dragCanvas = document.getElementById("drag-canvas");
    if (this.dragCanvas) {
      this.dragCtx = this.dragCanvas.getContext("2d");
    }

    this.resizeCanvases();
    window.addEventListener("resize", () => this.resizeCanvases());
  }

  resizeCanvases() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (this.confettiCanvas) {
      this.confettiCanvas.width = w;
      this.confettiCanvas.height = h;
    }
    if (this.dragCanvas) {
      this.dragCanvas.width = w;
      this.dragCanvas.height = h;
    }
  }

  drawDragArrow(x1, y1, x2, y2, powerRatio) {
    if (!this.dragCtx) return;
    this.dragCtx.clearRect(0, 0, this.dragCanvas.width, this.dragCanvas.height);

    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 10) return;

    const angle = Math.atan2(dy, dx);

    // Color based on power ratio
    let color = "#00e5ff";
    if (powerRatio > 0.75) color = "#ff3860";
    else if (powerRatio > 0.45) color = "#ffd700";
    else if (powerRatio > 0.2) color = "#00ff88";

    this.dragCtx.save();
    this.dragCtx.shadowColor = color;
    this.dragCtx.shadowBlur = 14;

    // Start circle on touch point
    this.dragCtx.beginPath();
    this.dragCtx.arc(x1, y1, 14, 0, Math.PI * 2);
    this.dragCtx.fillStyle = "rgba(255, 255, 255, 0.18)";
    this.dragCtx.fill();
    this.dragCtx.lineWidth = 3;
    this.dragCtx.strokeStyle = color;
    this.dragCtx.stroke();

    // Connecting line
    this.dragCtx.beginPath();
    this.dragCtx.moveTo(x1, y1);
    this.dragCtx.lineTo(x2, y2);
    this.dragCtx.lineWidth = Math.min(10, 4 + powerRatio * 6);
    this.dragCtx.strokeStyle = color;
    this.dragCtx.lineCap = "round";
    this.dragCtx.stroke();

    // Arrowhead
    const headLen = Math.min(26, 14 + powerRatio * 12);
    this.dragCtx.beginPath();
    this.dragCtx.moveTo(x2, y2);
    this.dragCtx.lineTo(
      x2 - headLen * Math.cos(angle - Math.PI / 6),
      y2 - headLen * Math.sin(angle - Math.PI / 6)
    );
    this.dragCtx.lineTo(
      x2 - headLen * Math.cos(angle + Math.PI / 6),
      y2 - headLen * Math.sin(angle + Math.PI / 6)
    );
    this.dragCtx.closePath();
    this.dragCtx.fillStyle = color;
    this.dragCtx.fill();

    this.dragCtx.restore();
  }

  clearDragCanvas() {
    if (this.dragCtx) {
      this.dragCtx.clearRect(0, 0, this.dragCanvas.width, this.dragCanvas.height);
    }
  }

  setupInputs() {
    const canvas = document.getElementById("canvas-container");

    const onPointerDown = (e) => {
      if (this.phase !== "aiming") return;
      soundEngine.init();

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      this.isDragging = true;
      this.dragStart = { x: clientX, y: clientY, time: performance.now() };
      this.dragCurrent = { x: clientX, y: clientY };

      if (this.mode === "targets" && !this.isTimerActive) {
        this.isTimerActive = true;
      }
    };

    const onPointerMove = (e) => {
      if (!this.isDragging || this.phase !== "aiming") return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      this.dragCurrent = { x: clientX, y: clientY };

      const dx = this.dragCurrent.x - this.dragStart.x;
      const dy = this.dragCurrent.y - this.dragStart.y;
      const dt = Math.max(0.04, (performance.now() - this.dragStart.time) / 1000);
      const swipeSpeed = Math.hypot(dx, dy) / dt;
      const speedRatio = Math.min(1.0, Math.max(0.0, (swipeSpeed - 200) / 2200));

      // Update HUD Power Meter
      if (this.powerContainer) {
        this.powerContainer.classList.add("active");
        const percent = Math.round(speedRatio * 100);
        if (this.powerFill) this.powerFill.style.width = `${percent}%`;
        if (this.powerVal) this.powerVal.textContent = `${percent}%`;
      }

      // Update HUD spin meter preview
      const spinPreview = Math.max(-1, Math.min(1, dx / 150));
      if (this.spinMarker) {
        this.spinMarker.style.left = `${50 + spinPreview * 45}%`;
      }

      // Draw 2D Swipe Arrow
      this.drawDragArrow(this.dragStart.x, this.dragStart.y, this.dragCurrent.x, this.dragCurrent.y, speedRatio);

      // Real-time 3D Trajectory Aiming Guide
      if (dy < -12) {
        const vz = -(19 + speedRatio * 13);
        const aimAngle = dx / (window.innerWidth * 0.45);
        const vx = aimAngle * 12.0;
        const liftRatio = Math.min(1.0, Math.max(0.2, Math.abs(dy) / (window.innerHeight * 0.4)));
        const vy = 4.2 + liftRatio * 6.5;
        const spinY = (dx / 120) * 1.8;
        const spinX = (speedRatio - 0.5) * 0.8;

        this.ball.updateAimTrajectory(vx, vy, vz, spinY, spinX);
      }
    };

    const onPointerUp = (e) => {
      if (!this.isDragging || this.phase !== "aiming") return;
      this.isDragging = false;
      this.clearDragCanvas();

      if (this.powerContainer) {
        this.powerContainer.classList.remove("active");
      }
      this.ball.hideAimTrajectory();

      const clientX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
      const clientY = e.changedTouches ? e.changedTouches[0].clientY : e.clientY;
      const endTime = performance.now();
      const dt = Math.max(0.04, (endTime - this.dragStart.time) / 1000);

      const dx = clientX - this.dragStart.x;
      const dy = clientY - this.dragStart.y; // Upwards is negative dy

      // Must swipe upwards towards goal
      if (dy > -25) {
        return; // Too short or wrong direction
      }

      this.executeKick(dx, dy, dt);
    };

    canvas.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);

    canvas.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("touchend", onPointerUp, { passive: true });

    // Mode Buttons
    const btnPenalty = document.getElementById("btn-mode-penalty");
    const btnFreekick = document.getElementById("btn-mode-freekick");
    const btnTargets = document.getElementById("btn-mode-targets");

    if (btnPenalty) btnPenalty.addEventListener("click", () => this.setMode("penalty"));
    if (btnFreekick) btnFreekick.addEventListener("click", () => this.setMode("freekick"));
    if (btnTargets) btnTargets.addEventListener("click", () => this.setMode("targets"));

    // Action button
    const btnRestart = document.getElementById("btn-restart");
    if (btnRestart) {
      btnRestart.addEventListener("click", () => {
        if (this.mode === "targets") {
          this.challengeTimer = 30;
          this.isTimerActive = false;
          this.score = 0;
          this.updateHUD();
        }
        this.resetRound();
      });
    }

    // Sound button
    const btnSound = document.getElementById("btn-sound");
    if (btnSound) {
      btnSound.addEventListener("click", () => {
        const muted = soundEngine.toggleMute();
        btnSound.textContent = muted ? "🔇" : "🔊";
      });
    }

    // Modal Help
    const btnHelp = document.getElementById("btn-help");
    const modalHelp = document.getElementById("modal-help");
    const btnCloseHelp = document.getElementById("btn-close-help");
    if (btnHelp && modalHelp) {
      btnHelp.addEventListener("click", () => modalHelp.classList.add("show"));
      if (btnCloseHelp) btnCloseHelp.addEventListener("click", () => modalHelp.classList.remove("show"));
      modalHelp.addEventListener("click", (e) => {
        if (e.target === modalHelp) modalHelp.classList.remove("show");
      });
    }

    // Modal Skins
    const btnSkins = document.getElementById("btn-skins");
    const btnBallMenu = document.getElementById("btn-ball-menu");
    const modalSkins = document.getElementById("modal-skins");
    const btnCloseSkins = document.getElementById("btn-close-skins");

    const openSkinsModal = () => {
      if (modalSkins) modalSkins.classList.add("show");
    };

    if (btnSkins) btnSkins.addEventListener("click", openSkinsModal);
    if (btnBallMenu) btnBallMenu.addEventListener("click", openSkinsModal);
    if (btnCloseSkins) {
      btnCloseSkins.addEventListener("click", () => {
        if (modalSkins) modalSkins.classList.remove("show");
      });
    }
    if (modalSkins) {
      modalSkins.addEventListener("click", (e) => {
        if (e.target === modalSkins) modalSkins.classList.remove("show");
      });
    }

    // Skin card selection
    const skinCards = document.querySelectorAll(".skin-card");
    const skinNamesMap = {
      classic: "Clássica",
      cyberpunk: "Cyberpunk",
      brazil: "Canarinho",
      gold: "Bola de Ouro"
    };

    skinCards.forEach(card => {
      card.addEventListener("click", () => {
        skinCards.forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        const skin = card.getAttribute("data-skin") || "classic";
        this.ball.setSkin(skin);
        if (this.lblCurrentSkin) {
          this.lblCurrentSkin.textContent = skinNamesMap[skin] || skin;
        }
        soundEngine.playTargetHit();
        setTimeout(() => {
          if (modalSkins) modalSkins.classList.remove("show");
        }, 300);
      });
    });
  }

  setMode(mode) {
    this.mode = mode;
    const btnPenalty = document.getElementById("btn-mode-penalty");
    const btnFreekick = document.getElementById("btn-mode-freekick");
    const btnTargets = document.getElementById("btn-mode-targets");
    const modeBadge = document.getElementById("mode-badge");

    [btnPenalty, btnFreekick, btnTargets].forEach(btn => {
      if (btn) btn.classList.remove("active");
    });

    if (mode === "penalty") {
      if (btnPenalty) btnPenalty.classList.add("active");
      if (modeBadge) modeBadge.textContent = "MODO PÊNALTI";
      if (this.boxTimer) this.boxTimer.style.display = "none";
      this.isTimerActive = false;
      this.wall.hide();
    } else if (mode === "freekick") {
      if (btnFreekick) btnFreekick.classList.add("active");
      if (modeBadge) modeBadge.textContent = "MODO FALTA";
      if (this.boxTimer) this.boxTimer.style.display = "none";
      this.isTimerActive = false;
      this.wall.buildWall(this.ball.position.x);
      this.wall.show();
    } else if (mode === "targets") {
      if (btnTargets) btnTargets.classList.add("active");
      if (modeBadge) modeBadge.textContent = "DESAFIO ALVOS";
      if (this.boxTimer) this.boxTimer.style.display = "flex";
      this.challengeTimer = 30;
      this.isTimerActive = false;
      this.wall.hide();
    }

    this.resetRound();
  }

  executeKick(dx, dy, dt) {
    this.phase = "flying";
    this.shotsTotal++;

    // Calculate swipe velocity in pixels/sec
    const swipeSpeed = Math.hypot(dx, dy) / dt;

    // Forward speed (Z velocity): map 250..2400 px/s to -19..-32 m/s
    const speedRatio = Math.min(1.0, Math.max(0.0, (swipeSpeed - 200) / 2200));
    const vz = -(19 + speedRatio * 13);
    const speedKmh = Math.abs(vz) * 3.6;
    this.lastShotSpeedKmh = speedKmh.toFixed(1);

    // Horizontal aim angle (X velocity)
    const aimAngle = dx / (window.innerWidth * 0.45);
    const vx = aimAngle * 12.0;

    // Upward lift (Y velocity)
    const liftRatio = Math.min(1.0, Math.max(0.2, Math.abs(dy) / (window.innerHeight * 0.4)));
    const vy = 4.2 + liftRatio * 6.5;

    // Lateral spin (Magnus curve)
    const spinY = (dx / 120) * 1.8;
    const spinX = (speedRatio - 0.5) * 0.8;

    this.ball.kick(vx, vy, vz, spinY, spinX);
    this.goalkeeper.onBallKicked(this.ball);
    if (this.mode === "freekick") {
      this.wall.onBallKicked();
    }

    // Show radar card
    this.showShotStats(this.lastShotSpeedKmh, (spinY > 0 ? "Curva Direita" : spinY < 0 ? "Curva Esquerda" : "Reto"));
  }

  showShotStats(speed, spin) {
    if (!this.shotStatsCard) return;
    this.statSpeedEl.textContent = `${speed} km/h`;
    this.statSpinEl.textContent = spin;
    this.shotStatsCard.classList.add("visible");
  }

  hideShotStats() {
    if (this.shotStatsCard) {
      this.shotStatsCard.classList.remove("visible");
    }
  }

  update(delta) {
    // Challenge Timer logic
    if (this.mode === "targets" && this.isTimerActive && this.challengeTimer > 0) {
      this.challengeTimer -= delta;
      if (this.valTimer) {
        this.valTimer.textContent = `${Math.max(0, Math.ceil(this.challengeTimer))}s`;
      }
      if (this.challengeTimer <= 0) {
        this.challengeTimer = 0;
        this.isTimerActive = false;
        this.showFeedback("FIM DE TEMPO!", `PONTUAÇÃO FINAL: ${this.score} PTS`, "goal");
      }
    }

    // Sub-modules updates
    this.ball.update(delta);
    this.goalkeeper.update(delta, this.ball);
    if (this.mode === "freekick") {
      this.wall.update(delta, this.ball);
    }

    // Targets update (allow respawn in targets mode)
    const allowRespawn = this.mode === "targets";
    const bonusPoints = this.targets.update(delta, this.ball, allowRespawn);
    if (bonusPoints > 0) {
      const multiplier = Math.max(1, this.streak);
      const earned = bonusPoints * multiplier;
      this.score += earned;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem("football_high_score", this.highScore.toString());
      }
      this.updateHUD();
      this.showFeedback("GOLAÇO NO ALVO!", `+${earned} PONTOS!`, "goal");
    }

    // Camera follow during shot
    this.updateCamera(delta);

    // Update confetti particles
    this.updateConfetti();

    // Game state resolution
    if (this.phase === "flying") {
      this.phaseTimer += delta;

      // Check results
      if (this.ball.isGoal) {
        this.handleResult("goal");
      } else if (this.ball.isSaved) {
        this.handleResult("saved");
      } else if (this.ball.hasHitPost && !this.ball.isGoal && this.phaseTimer > 1.2) {
        this.handleResult("post");
      } else if (this.ball.position.z < -4 || (this.phaseTimer > 2.8 && !this.ball.isGoal)) {
        this.handleResult("miss");
      }
    } else if (this.phase === "result") {
      this.phaseTimer += delta;
      if (this.phaseTimer > 3.0) {
        this.resetRound();
      }
    }
  }

  handleResult(type) {
    this.phase = "result";
    this.phaseTimer = 0;

    if (type === "goal") {
      this.goalsTotal++;
      this.streak++;
      const multiplier = Math.min(4, Math.floor(this.streak / 2) + 1);
      const pointsWon = 150 * multiplier;
      this.score += pointsWon;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem("football_high_score", this.highScore.toString());
      }
      this.goalkeeper.skillLevel = Math.min(0.95, 0.75 + this.streak * 0.04);

      this.triggerConfetti();
      this.showFeedback("GOOOOOOL!", `+${pointsWon} PTS (COMBO ${multiplier}X)`, "goal");
    } else if (type === "saved") {
      this.streak = 0;
      this.showFeedback("DEFESA HISTÓRICA!", "O goleiro espalmou!", "save");
    } else if (type === "post") {
      this.streak = 0;
      this.showFeedback("NA TRAVE!", "Por um triz!", "post");
    } else {
      this.streak = 0;
      this.showFeedback("PRA FORA!", "Chute sem pontaria", "miss");
    }

    this.updateHUD();
  }

  showFeedback(title, subtitle, type) {
    if (!this.feedbackOverlay) return;
    this.feedbackOverlay.className = "feedback-overlay active " + type + "-feedback";
    this.feedbackTitle.textContent = title;
    this.feedbackSubtitle.textContent = subtitle;
  }

  hideFeedback() {
    if (this.feedbackOverlay) {
      this.feedbackOverlay.className = "feedback-overlay";
    }
  }

  updateHUD() {
    if (this.scoreEl) this.scoreEl.textContent = this.score;
    if (this.streakEl) this.streakEl.textContent = this.streak > 0 ? `🔥 ${this.streak}` : "0";
    if (this.highScoreEl) this.highScoreEl.textContent = this.highScore;
  }

  resetRound() {
    this.phase = "aiming";
    this.phaseTimer = 0;
    this.hideFeedback();
    this.hideShotStats();
    this.clearDragCanvas();

    // Reset ball position
    const startZ = this.mode === "freekick" ? 14 : (this.mode === "targets" ? 12 : 11);
    const startX = this.mode === "freekick" ? (Math.random() - 0.5) * 5.5 : 0;
    this.ball.reset(startZ, startX);

    // Reset Keeper and Wall
    this.goalkeeper.reset();
    if (this.mode === "freekick") {
      this.wall.buildWall(startX);
    } else {
      this.wall.reset();
    }

    if (this.mode !== "targets") {
      this.targets.reset();
    }

    // Reset Camera with enhanced perspective
    this.baseCamPos.set(startX * 0.45, 2.7, startZ + 4.6);
    this.camera.position.copy(this.baseCamPos);
    this.currentCamLook.set(0, 1.3, 0);
    this.camera.lookAt(this.currentCamLook);

    if (this.spinMarker) {
      this.spinMarker.style.left = "50%";
    }
  }

  updateCamera(delta) {
    if (this.phase === "flying") {
      // Dynamic ball tracking
      const targetCamPos = new THREE.Vector3(
        this.ball.position.x * 0.4,
        Math.max(2.0, this.ball.position.y + 0.8),
        Math.max(3.8, this.ball.position.z + 4.8)
      );

      this.camera.position.lerp(targetCamPos, delta * 3.8);

      // Look at ball
      const targetLook = this.ball.position.clone();
      targetLook.y = Math.max(1.1, targetLook.y);
      this.currentCamLook.lerp(targetLook, delta * 5.5);
      this.camera.lookAt(this.currentCamLook);
    } else if (this.phase === "result") {
      // Cinematic slow-motion celebration zoom towards goal
      const targetCamPos = new THREE.Vector3(
        this.ball.position.x * 0.25,
        1.8,
        Math.max(2.6, this.ball.position.z + 2.8)
      );
      this.camera.position.lerp(targetCamPos, delta * 1.8);
      this.currentCamLook.lerp(this.ball.position, delta * 3.0);
      this.camera.lookAt(this.currentCamLook);
    } else {
      // Smooth reset to behind ball
      this.camera.position.lerp(this.baseCamPos, delta * 4.0);
      this.currentCamLook.lerp(new THREE.Vector3(0, 1.3, 0), delta * 4.0);
      this.camera.lookAt(this.currentCamLook);
    }
  }

  triggerConfetti() {
    this.confettiParticles = [];
    const colors = ["#00ff88", "#00e5ff", "#ffd700", "#ff3860", "#ffffff"];
    for (let i = 0; i < 130; i++) {
      this.confettiParticles.push({
        x: window.innerWidth * (0.3 + Math.random() * 0.4),
        y: window.innerHeight * 0.35,
        vx: (Math.random() - 0.5) * 15,
        vy: -Math.random() * 13 - 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        life: 1.0
      });
    }
  }

  updateConfetti() {
    if (!this.confettiCtx || !this.confettiParticles || this.confettiParticles.length === 0) return;
    this.confettiCtx.clearRect(0, 0, this.confettiCanvas.width, this.confettiCanvas.height);

    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const p = this.confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35; // Gravity
      p.rot += p.vrot;
      p.life -= 0.012;

      this.confettiCtx.save();
      this.confettiCtx.translate(p.x, p.y);
      this.confettiCtx.rotate(p.rot);
      this.confettiCtx.fillStyle = p.color;
      this.confettiCtx.globalAlpha = Math.max(0, p.life);
      this.confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      this.confettiCtx.restore();

      if (p.life <= 0 || p.y > this.confettiCanvas.height) {
        this.confettiParticles.splice(i, 1);
      }
    }
  }
}
