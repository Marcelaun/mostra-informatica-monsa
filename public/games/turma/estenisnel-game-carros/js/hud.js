/**
 * TURBO APEX 3D - HUD & UI System
 * Speedometer, RPM tachometer, Nitro gauge, 2D radar minimap,
 * race position tracker, drift score popups, and countdown animations.
 */

class HUDSystem {
    constructor(trackSystem) {
        this.track = trackSystem;

        // Elements
        this.speedValue = document.getElementById('speed-num');
        this.gearValue = document.getElementById('gear-num');
        this.rpmBar = document.getElementById('rpm-fill');
        this.nitroBar = document.getElementById('nitro-fill');
        this.lapValue = document.getElementById('lap-val');
        this.timeValue = document.getElementById('time-val');
        this.bestTimeValue = document.getElementById('best-val');
        this.posValue = document.getElementById('pos-val');
        this.driftBox = document.getElementById('drift-container');
        this.driftScoreEl = document.getElementById('drift-score');
        this.driftMultiplierEl = document.getElementById('drift-multiplier');

        this.countdownOverlay = document.getElementById('countdown-overlay');
        this.countdownText = document.getElementById('countdown-text');

        // Minimap
        this.mapCanvas = document.getElementById('minimap-canvas');
        this.mapCtx = this.mapCanvas ? this.mapCanvas.getContext('2d') : null;
        this.trackPath2D = null;
        this.mapBounds = null;

        this.initMinimap();
    }

    initMinimap() {
        if (!this.mapCtx) return;
        const w = this.mapCanvas.width;
        const h = this.mapCanvas.height;

        // Calculate track 2D bounding box
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        const samples = 150;
        const points = [];

        for (let i = 0; i <= samples; i++) {
            const pt = this.track.trackSpline.getPointAt((i / samples) % 1);
            points.push(pt);
            if (pt.x < minX) minX = pt.x;
            if (pt.x > maxX) maxX = pt.x;
            if (pt.z < minZ) minZ = pt.z;
            if (pt.z > maxZ) maxZ = pt.z;
        }

        const margin = 20;
        const rangeX = (maxX - minX) || 1;
        const rangeZ = (maxZ - minZ) || 1;
        const scale = Math.min((w - margin * 2) / rangeX, (h - margin * 2) / rangeZ);

        this.mapBounds = { minX, maxX, minZ, maxZ, scale, margin, w, h };
    }

    worldToMap(wx, wz) {
        const b = this.mapBounds;
        if (!b) return { x: 0, y: 0 };
        const mx = b.margin + (wx - b.minX) * b.scale;
        const my = b.margin + (wz - b.minZ) * b.scale;
        return { x: mx, y: my };
    }

    drawMinimap(playerPhysics, opponents) {
        if (!this.mapCtx || !this.mapBounds) return;
        const ctx = this.mapCtx;
        const b = this.mapBounds;

        ctx.clearRect(0, 0, b.w, b.h);

        // Track road line
        ctx.beginPath();
        const steps = 120;
        for (let i = 0; i <= steps; i++) {
            const pt = this.track.trackSpline.getPointAt(i / steps);
            const m = this.worldToMap(pt.x, pt.z);
            if (i === 0) ctx.moveTo(m.x, m.y);
            else ctx.lineTo(m.x, m.y);
        }
        ctx.closePath();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Start / Finish line dot
        const startPt = this.track.trackSpline.getPointAt(0);
        const sm = this.worldToMap(startPt.x, startPt.z);
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, 4, 0, Math.PI * 2);
        ctx.fill();

        // Draw Opponents (Yellow/Orange dots)
        if (opponents) {
            opponents.forEach(ai => {
                const am = this.worldToMap(ai.physics.position.x, ai.physics.position.z);
                ctx.fillStyle = '#' + (ai.config.rimColor ? ai.config.rimColor.toString(16).padStart(6, '0') : 'ff9900');
                ctx.beginPath();
                ctx.arc(am.x, am.y, 4, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        // Draw Player (Glowing Cyan Arrow)
        const pm = this.worldToMap(playerPhysics.position.x, playerPhysics.position.z);
        ctx.save();
        ctx.translate(pm.x, pm.y);
        ctx.rotate(-playerPhysics.yaw + Math.PI);

        ctx.fillStyle = '#00f0ff';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.lineTo(4.5, 5);
        ctx.lineTo(-4.5, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    formatTime(sec) {
        if (!sec || isNaN(sec)) return '--:--.---';
        const mins = Math.floor(sec / 60);
        const remSec = (sec % 60).toFixed(2);
        const strMins = mins.toString().padStart(2, '0');
        const strSec = remSec.padStart(5, '0');
        return `${strMins}:${strSec}`;
    }

    update(playerPhysics, rankedRacers, opponents) {
        // Speed & Gear
        const absSpeed = Math.round(Math.abs(playerPhysics.speed));
        if (this.speedValue) this.speedValue.textContent = absSpeed;

        if (this.gearValue) {
            if (playerPhysics.speed < -1) {
                this.gearValue.textContent = 'R';
                this.gearValue.style.color = '#ff3b30';
            } else if (absSpeed < 3) {
                this.gearValue.textContent = 'N';
                this.gearValue.style.color = '#ffffff';
            } else {
                const gear = Math.min(6, Math.floor(absSpeed / 42) + 1);
                this.gearValue.textContent = gear;
                this.gearValue.style.color = '#00f0ff';
            }
        }

        // RPM bar calculation
        if (this.rpmBar) {
            const rpmRatio = (absSpeed % 42) / 42;
            const fullRatio = Math.min(1.0, 0.2 + rpmRatio * 0.8);
            this.rpmBar.style.width = `${Math.floor(fullRatio * 100)}%`;
            if (fullRatio > 0.85) {
                this.rpmBar.style.background = 'linear-gradient(90deg, #ffcc00, #ff1744)';
            } else {
                this.rpmBar.style.background = 'linear-gradient(90deg, #00f0ff, #0070f3)';
            }
        }

        // Nitro bar
        if (this.nitroBar) {
            const nitroPct = (playerPhysics.nitro / playerPhysics.maxNitro) * 100;
            this.nitroBar.style.width = `${nitroPct}%`;
        }

        // Lap & Times
        if (this.lapValue) {
            const lap = Math.min(playerPhysics.currentLap, playerPhysics.totalLaps);
            this.lapValue.textContent = `${lap} / ${playerPhysics.totalLaps}`;
        }

        if (this.timeValue) {
            const currentSec = (performance.now() - playerPhysics.lapStartTime) / 1000;
            this.timeValue.textContent = this.formatTime(playerPhysics.lapStartTime > 0 ? currentSec : 0);
        }

        if (this.bestTimeValue) {
            this.bestTimeValue.textContent = this.formatTime(playerPhysics.bestLapTime);
        }

        // Race Position (1º, 2º, 3º, 4º)
        if (this.posValue && rankedRacers) {
            const playerRank = rankedRacers.findIndex(r => r.isPlayer) + 1;
            this.posValue.textContent = `${playerRank}º`;
            if (playerRank === 1) {
                this.posValue.style.color = '#ffcc00';
            } else if (playerRank === 2) {
                this.posValue.style.color = '#c0c0c0';
            } else {
                this.posValue.style.color = '#00f0ff';
            }
        }

        // Drift HUD Popup
        if (this.driftBox) {
            if (playerPhysics.isCurrentlyDrifting && playerPhysics.driftScore > 30) {
                this.driftBox.classList.add('active');
                if (this.driftScoreEl) this.driftScoreEl.textContent = `+${playerPhysics.driftScore}`;
                if (this.driftMultiplierEl) this.driftMultiplierEl.textContent = `x${playerPhysics.driftMultiplier}`;
            } else {
                this.driftBox.classList.remove('active');
            }
        }

        // Minimap
        this.drawMinimap(playerPhysics, opponents);
    }

    showCountdown(numText, callback) {
        if (!this.countdownOverlay || !this.countdownText) {
            if (callback) callback();
            return;
        }

        this.countdownOverlay.style.display = 'flex';
        this.countdownText.textContent = numText;
        this.countdownText.classList.remove('pulse-anim');
        void this.countdownText.offsetWidth; // trigger reflow
        this.countdownText.classList.add('pulse-anim');

        if (numText === 'VAI!') {
            this.countdownText.style.color = '#00ff88';
            setTimeout(() => {
                this.countdownOverlay.style.display = 'none';
                if (callback) callback();
            }, 600);
        } else {
            this.countdownText.style.color = '#ffcc00';
            setTimeout(() => {
                if (callback) callback();
            }, 650);
        }
    }
}
