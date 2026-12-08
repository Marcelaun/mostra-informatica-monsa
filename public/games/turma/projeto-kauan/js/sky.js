// Dynamic Day/Night Cycle, Sun, Moon, Stars, Clouds and Atmospheric Fog
import * as THREE from '../libs/three.module.js';

export class SkyManager {
    constructor(scene, renderer) {
        this.scene = scene;
        this.renderer = renderer;

        // Time: 0.0 to 1.0 (0.25 = sunrise, 0.5 = noon, 0.75 = sunset, 0.0/1.0 = midnight)
        this.timeOfDay = 0.45; // Start near midday
        this.timeSpeed = 0.006; // ~160 seconds per full day-night cycle
        this.timePaused = false;

        // Lighting setup
        this.ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6);
        this.scene.add(this.ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xFFF6D5, 1.2);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 1024;
        this.sunLight.shadow.mapSize.height = 1024;
        this.sunLight.shadow.camera.near = 0.5;
        this.sunLight.shadow.camera.far = 150;
        const d = 40;
        this.sunLight.shadow.camera.left = -d;
        this.sunLight.shadow.camera.right = d;
        this.sunLight.shadow.camera.top = d;
        this.sunLight.shadow.camera.bottom = -d;
        this.scene.add(this.sunLight);

        // Fog
        this.fog = new THREE.Fog(0x78A7FF, 25, 75);
        this.scene.fog = this.fog;

        // Celestial objects group
        this.skyGroup = new THREE.Group();
        this.scene.add(this.skyGroup);

        // Sun Mesh (Voxel square style)
        const sunGeo = new THREE.PlaneGeometry(12, 12);
        const sunMat = new THREE.MeshBasicMaterial({
            color: 0xFFEE88,
            side: THREE.DoubleSide
        });
        this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
        this.skyGroup.add(this.sunMesh);

        // Moon Mesh
        const moonGeo = new THREE.PlaneGeometry(10, 10);
        const moonMat = new THREE.MeshBasicMaterial({
            color: 0xE6F0FA,
            side: THREE.DoubleSide
        });
        this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
        this.skyGroup.add(this.moonMesh);

        // Starfield Dome
        this._initStars();

        // Clouds
        this._initClouds();
    }

    _initStars() {
        const starCount = 1200;
        const positions = [];
        const radius = 120;

        for (let i = 0; i < starCount; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = radius * Math.cbrt(Math.random() * 0.1 + 0.9);

            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = Math.abs(r * Math.cos(phi)); // Keep in upper hemisphere
            const z = r * Math.sin(phi) * Math.sin(theta);

            positions.push(x, y, z);
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
            color: 0xFFFFFF,
            size: 1.2,
            transparent: true,
            opacity: 0.0
        });
        this.stars = new THREE.Points(geo, mat);
        this.skyGroup.add(this.stars);
    }

    _initClouds() {
        this.cloudGroup = new THREE.Group();
        this.scene.add(this.cloudGroup);

        const cloudGeo = new THREE.BoxGeometry(10, 2.5, 10);
        const cloudMat = new THREE.MeshLambertMaterial({
            color: 0xFFFFFF,
            transparent: true,
            opacity: 0.75,
            roughness: 1.0
        });

        // Generate cloud clusters at altitude Y=42
        for (let i = 0; i < 35; i++) {
            const cluster = new THREE.Mesh(cloudGeo, cloudMat);
            cluster.position.set(
                (Math.random() - 0.5) * 160,
                42 + (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 160
            );
            cluster.scale.set(
                1 + Math.random() * 2,
                0.8,
                1 + Math.random() * 2
            );
            this.cloudGroup.add(cluster);
        }
    }

    update(dt, playerPosition) {
        if (!this.timePaused) {
            this.timeOfDay = (this.timeOfDay + this.timeSpeed * dt) % 1.0;
        }

        // Center sky elements on player
        if (playerPosition) {
            this.skyGroup.position.copy(playerPosition);
            this.sunLight.target.position.copy(playerPosition);
        }

        // Angle of celestial rotation (0 to 2PI)
        // 0.25 = sunrise (sun rising in East), 0.5 = noon (zenith), 0.75 = sunset (West)
        const angle = (this.timeOfDay - 0.25) * 2.0 * Math.PI;
        const orbitRadius = 100;

        const sunX = Math.cos(angle) * orbitRadius;
        const sunY = Math.sin(angle) * orbitRadius;
        this.sunMesh.position.set(sunX, sunY, 0);
        this.sunMesh.lookAt(0, 0, 0);

        // Moon opposite sun
        const moonX = -sunX;
        const moonY = -sunY;
        this.moonMesh.position.set(moonX, moonY, 0);
        this.moonMesh.lookAt(0, 0, 0);

        // Position directional sunlight
        this.sunLight.position.set(
            (playerPosition ? playerPosition.x : 0) + sunX,
            (playerPosition ? playerPosition.y : 0) + Math.max(sunY, -10),
            (playerPosition ? playerPosition.z : 0) + 15
        );

        // Calculate sky & lighting colors based on time
        let skyColor = new THREE.Color();
        let sunIntensity = 1.0;
        let ambientIntensity = 0.5;

        // Solar altitude factor (-1 to +1)
        const sunElev = Math.sin(angle);

        if (sunElev > 0.2) {
            // Daytime
            skyColor.setHex(0x78A7FF);
            sunIntensity = Math.min(1.2, sunElev * 1.3);
            ambientIntensity = 0.55;
            this.stars.material.opacity = 0.0;
        } else if (sunElev > -0.15) {
            // Twilight / Sunrise / Sunset
            const t = (sunElev + 0.15) / 0.35;
            const dayColor = new THREE.Color(0x78A7FF);
            const sunsetColor = new THREE.Color(0xFFA055);
            const nightColor = new THREE.Color(0x0A0D1A);

            if (t > 0.5) {
                skyColor.lerpColors(sunsetColor, dayColor, (t - 0.5) * 2);
            } else {
                skyColor.lerpColors(nightColor, sunsetColor, t * 2);
            }

            sunIntensity = Math.max(0.1, sunElev * 1.5);
            ambientIntensity = 0.35;
            this.stars.material.opacity = (1.0 - t) * 0.8;
        } else {
            // Night
            skyColor.setHex(0x0A0D1A);
            sunIntensity = 0.08; // Dim moonlight
            ambientIntensity = 0.22;
            this.stars.material.opacity = 0.95;
        }

        // Apply background and fog
        this.renderer.setClearColor(skyColor);
        this.fog.color.copy(skyColor);
        this.ambientLight.color.copy(skyColor).lerp(new THREE.Color(0xFFFFFF), 0.5);
        this.ambientLight.intensity = ambientIntensity;
        this.sunLight.intensity = sunIntensity;

        // Drift clouds
        this.cloudGroup.children.forEach(c => {
            c.position.x += 1.5 * dt;
            if (c.position.x > 80) c.position.x = -80;
        });
    }

    setTimeOfDay(t) {
        this.timeOfDay = Math.max(0, Math.min(1, t));
    }

    getTimeFormatted() {
        const hours = Math.floor(this.timeOfDay * 24);
        const mins = Math.floor((this.timeOfDay * 24 - hours) * 60);
        return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
    }
}
