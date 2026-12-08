/**
 * TURBO APEX 3D - AI Opponent Racers
 * Controls competitor cars with racing lines, dynamic lookahead steering,
 * corner speed management, and collision avoidance.
 */

const AI_CONFIGS = [
    {
        name: 'Rival Sombra',
        preset: 'fenix',
        color: 0x111625,
        accentColor: 0xe62e2d,
        rimColor: 0xff3344,
        speedScale: 0.95,
        targetOffset: -3.5, // Inside line
        aggressiveness: 0.9
    },
    {
        name: 'Viper Nitro',
        preset: 'trovao',
        color: 0x10b981,
        accentColor: 0x064e3b,
        rimColor: 0x34d399,
        speedScale: 0.92,
        targetOffset: 3.5, // Outside line
        aggressiveness: 0.8
    },
    {
        name: 'Tufão Vermelho',
        preset: 'fantasma',
        color: 0xf97316,
        accentColor: 0x7c2d12,
        rimColor: 0xfdba74,
        speedScale: 0.89,
        targetOffset: 0.5, // Center line
        aggressiveness: 0.75
    }
];

class AIManager {
    constructor(scene, trackSystem) {
        this.scene = scene;
        this.track = trackSystem;
        this.opponents = [];
        this.initOpponents();
    }

    initOpponents() {
        AI_CONFIGS.forEach((cfg, idx) => {
            const carVisual = new CarVisual(this.scene, {
                color: cfg.color,
                accentColor: cfg.accentColor,
                rimColor: cfg.rimColor,
                preset: cfg.preset
            });

            const physics = new VehiclePhysics(carVisual, this.track, false);

            // Starting grid positions behind the player
            // Player starts at t = 0.015, AI at 0.008, 0.002, 0.996
            const startT = (1.0 + (0.012 - (idx + 1) * 0.005)) % 1;
            const startOffset = cfg.targetOffset;
            physics.setSpawn(startT, startOffset);

            this.opponents.push({
                config: cfg,
                car: carVisual,
                physics: physics,
                currentT: startT,
                targetOffset: cfg.targetOffset,
                currentOffset: cfg.targetOffset,
                lookaheadDistance: 0.025
            });
        });
    }

    update(dt, playerPhysics) {
        this.opponents.forEach((ai, idx) => {
            if (ai.physics.raceFinished) return;

            const phys = ai.physics;
            const trackInfo = this.track.getClosestTrackPoint(phys.position);
            ai.currentT = trackInfo.t;

            // 1. Lookahead target point along spline
            const lookT = (ai.currentT + ai.lookaheadDistance) % 1;
            const targetCenter = this.track.trackSpline.getPointAt(lookT);
            const targetTangent = this.track.trackSpline.getTangentAt(lookT).normalize();
            const targetNormal = new THREE.Vector3().crossVectors(targetTangent, new THREE.Vector3(0, 1, 0)).normalize();

            // Dynamic offset: oscillate slightly to simulate human driving line & overtake
            let desiredOffset = ai.targetOffset;

            // Player avoidance
            const distToPlayer = phys.position.distanceTo(playerPhysics.position);
            if (distToPlayer < 12) {
                // If close to player, nudge offset to the side
                const toPlayer = new THREE.Vector3().subVectors(playerPhysics.position, phys.position);
                const dotNormal = toPlayer.dot(targetNormal);
                if (Math.abs(dotNormal) < 3.5) {
                    desiredOffset = dotNormal > 0 ? -5.0 : 5.0;
                }
            }

            ai.currentOffset = THREE.MathUtils.lerp(ai.currentOffset, desiredOffset, dt * 1.5);

            const targetWorldPos = targetCenter.clone().add(targetNormal.multiplyScalar(ai.currentOffset));

            // 2. Steering toward target
            const toTarget = new THREE.Vector3().subVectors(targetWorldPos, phys.position);
            const targetYaw = Math.atan2(toTarget.x, toTarget.z);

            // Angle difference
            let angleDiff = targetYaw - phys.yaw;
            while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
            while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

            // Match steering sign: negative steering increases yaw
            phys.steering = -THREE.MathUtils.clamp(angleDiff * 2.2, -1, 1);

            // 3. Speed & Throttle logic
            // Slow down on sharp turns
            const turnSharpness = Math.abs(angleDiff);
            const maxTurnSpeed = 190 - (turnSharpness * 110);
            const targetMaxSpeed = phys.car.config.maxSpeed * ai.config.speedScale;
            const allowedSpeed = Math.min(targetMaxSpeed, maxTurnSpeed);

            if (phys.speed < allowedSpeed) {
                phys.throttle = 1.0;
                phys.brake = 0;
            } else if (phys.speed > allowedSpeed + 15) {
                phys.throttle = 0;
                phys.brake = 0.8;
            } else {
                phys.throttle = 0.3;
                phys.brake = 0;
            }

            // Periodic Nitro for AI
            if (Math.random() < 0.005 && phys.nitro > 40 && turnSharpness < 0.2) {
                phys.isNitro = true;
                setTimeout(() => { phys.isNitro = false; }, 2000);
            }

            phys.update(dt);
        });
    }

    getAllRacers(playerPhysics) {
        const racers = [
            { name: 'VOCÊ', physics: playerPhysics, isPlayer: true }
        ];

        this.opponents.forEach(ai => {
            racers.push({
                name: ai.config.name,
                physics: ai.physics,
                isPlayer: false
            });
        });

        // Calculate total race progress for ranking
        racers.forEach(r => {
            const trackInfo = this.track.getClosestTrackPoint(r.physics.position);
            r.progressScore = (r.physics.currentLap - 1) + trackInfo.t;
        });

        // Sort descending by progress
        racers.sort((a, b) => b.progressScore - a.progressScore);

        return racers;
    }
}
