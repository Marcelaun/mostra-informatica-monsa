// js/sky.js - Realistic Atmospheric Scattering Sky Dome, Glowing Sun Halo, Soft Volumetric Clouds, Dust/Fireflies & Weather
import * as THREE from '../libs/three.module.js';

export class SkyManager {
  constructor(scene) {
    this.scene = scene;

    // Time of day: 0.0 to 1.0 (0.25 = Noon, 0.5 = Sunset, 0.75 = Midnight, 1.0/0.0 = Sunrise)
    this.timeOfDay = 0.22; // Crisp bright morning-to-noon sun with dramatic angled shadows!
    this.daySpeed = 0.0035;

    // Weather & dimension states
    this.isRaining = false;
    this.isNether = false;
    this.isUnderwater = false;
    this.lightningFlash = 0;
    this.thunderTimer = 6;

    // Shared uniforms for Water Shader reflections
    this.sunDir = new THREE.Vector3(0.4, 0.85, -0.3).normalize();
    this.currentSkyColor = new THREE.Color(0x6fb7ff);
    this.currentSunColor = new THREE.Color(0xfff6dc);

    this.initLights();
    this.initAtmosphericSkyDome();
    this.initStars();
    this.initVolumetricClouds();
    this.initAtmosphereParticles();
    this.initRain();

    // Realistic exponential-feel linear haze fog
    this.fog = new THREE.Fog(0x9ed3ff, 52, 165);
    this.scene.fog = this.fog;
  }

  initLights() {
    this.ambientLight = new THREE.AmbientLight(0xdceeff, 0.42);
    this.scene.add(this.ambientLight);

    // Balanced Fast Shadow Sun Light (1024x1024 = 4x faster on laptop GPUs!)
    this.sunLight = new THREE.DirectionalLight(0xfff6e0, 1.55);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 200;
    const d = 52;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.sunLight.shadow.normalBias = 0.03;
    this.scene.add(this.sunLight);

    // Rich Sky/Ground Hemisphere bounce light
    this.hemiLight = new THREE.HemisphereLight(0x88c8ff, 0x4e3c28, 0.65);
    this.scene.add(this.hemiLight);
  }

  // Real GLSL Atmospheric Rayleigh + Mie Scattering Sky Dome with Sun Disc & Halo
  initAtmosphericSkyDome() {
    const skyGeo = new THREE.SphereGeometry(240, 28, 18);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color(0x1f66cc) },
        uHorizonColor: { value: new THREE.Color(0xbce3ff) },
        uGroundColor: { value: new THREE.Color(0x3a4859) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.8, -0.4).normalize() },
        uSunColor: { value: new THREE.Color(0xfff4cc) },
        uSunStrength: { value: 1.0 }
      },
      vertexShader: `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenithColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGroundColor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uSunStrength;
        varying vec3 vLocalPos;
        void main() {
          vec3 dir = normalize(vLocalPos);
          float h = dir.y;

          // Smooth realistic atmospheric gradient
          vec3 col = h >= 0.0
            ? mix(uHorizonColor, uZenithColor, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(uHorizonColor, uGroundColor, clamp(-h * 3.0, 0.0, 1.0));

          // Sun disc + warm Mie atmospheric glare halo
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float sunHalo = pow(sunDot, 10.0) * 0.42 * uSunStrength;
          float sunGlow = pow(sunDot, 80.0) * 0.75 * uSunStrength;
          float sunDisc = smoothstep(0.9965, 0.9985, sunDot) * 2.2 * uSunStrength;

          // Moon disc opposite the sun
          float moonDot = max(dot(dir, -normalize(uSunDir)), 0.0);
          float moonDisc = smoothstep(0.997, 0.9988, moonDot) * (1.0 - uSunStrength) * 1.3;
          float moonHalo = pow(moonDot, 24.0) * (1.0 - uSunStrength) * 0.22;

          col += uSunColor * (sunHalo + sunGlow + sunDisc);
          col += vec3(0.75, 0.86, 1.0) * (moonDisc + moonHalo);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyDome = new THREE.Mesh(skyGeo, this.skyMat);
    this.skyDome.frustumCulled = false;
    this.scene.add(this.skyDome);
  }

  initStars() {
    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 210;
      starPositions[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 15;
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    this.starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 2.2,
      transparent: true,
      opacity: 0.0,
      fog: false
    });
    this.starPoints = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.starPoints);
  }

  // Soft layered puffy clouds instead of flat boxes
  initVolumetricClouds() {
    this.cloudsGroup = new THREE.Group();
    this.scene.add(this.cloudsGroup);

    this.cloudMat = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72
    });
    const puffGeo = new THREE.BoxGeometry(10, 2.2, 10);
    const topPuffGeo = new THREE.BoxGeometry(6.5, 1.8, 6.5);

    for (let x = -85; x <= 85; x += 22) {
      for (let z = -85; z <= 85; z += 22) {
        if (Math.sin(x * 0.11 + z * 0.16) > -0.15) {
          const cx = x + (Math.random() - 0.5) * 8;
          const cz = z + (Math.random() - 0.5) * 8;
          const cy = 44 + (Math.random() - 0.5) * 3;
          const base = new THREE.Mesh(puffGeo, this.cloudMat);
          base.position.set(cx, cy, cz);
          this.cloudsGroup.add(base);

          const crown = new THREE.Mesh(topPuffGeo, this.cloudMat);
          crown.position.set(cx + (Math.random() - 0.5) * 2.5, cy + 1.6, cz + (Math.random() - 0.5) * 2.5);
          this.cloudsGroup.add(crown);
        }
      }
    }
  }

  // Floating sunlit dust motes (day) & glowing fireflies (night)
  initAtmosphereParticles() {
    this.moteCount = 90;
    this.moteOffsets = new Float32Array(this.moteCount * 3);
    const pos = new Float32Array(this.moteCount * 3);
    for (let i = 0; i < this.moteCount; i++) {
      this.moteOffsets[i * 3 + 0] = (Math.random() - 0.5) * 36;
      this.moteOffsets[i * 3 + 1] = Math.random() * 12 - 2;
      this.moteOffsets[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.moteMat = new THREE.PointsMaterial({
      color: 0xfff3b0,
      size: 0.22,
      transparent: true,
      opacity: 0.65
    });
    this.motePoints = new THREE.Points(geo, this.moteMat);
    this.motePoints.frustumCulled = false;
    this.scene.add(this.motePoints);
  }

  initRain() {
    this.rainCount = 340;
    this.rainOffsets = new Float32Array(this.rainCount * 3);
    const positions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      this.rainOffsets[i * 3 + 0] = (Math.random() - 0.5) * 44;
      this.rainOffsets[i * 3 + 1] = Math.random() * 26;
      this.rainOffsets[i * 3 + 2] = (Math.random() - 0.5) * 44;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0xb3e5fc,
      transparent: true,
      opacity: 0.55
    });

    this.rainLines = new THREE.LineSegments(geo, mat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);
  }

  toggleRain(forceState) {
    this.isRaining = typeof forceState === 'boolean' ? forceState : !this.isRaining;
    this.rainLines.visible = this.isRaining && !this.isNether;
    return this.isRaining;
  }

  toggleNether(forceState) {
    this.isNether = typeof forceState === 'boolean' ? forceState : !this.isNether;
    this.cloudsGroup.visible = !this.isNether;
    this.rainLines.visible = this.isRaining && !this.isNether;
    return this.isNether;
  }

  setUnderwater(isUnder) {
    this.isUnderwater = isUnder;
  }

  update(delta, playerPos) {
    this.timeOfDay = (this.timeOfDay + this.daySpeed * delta) % 1.0;
    const nowSec = performance.now() * 0.001;

    // Keep sky dome & stars centered on player
    this.skyDome.position.copy(playerPos);
    this.starPoints.position.copy(playerPos);

    // Update floating dust motes / fireflies
    const mAttr = this.motePoints.geometry.attributes.position;
    for (let i = 0; i < this.moteCount; i++) {
      const ox = this.moteOffsets[i * 3 + 0] + Math.sin(nowSec * 0.7 + i) * 0.6;
      const oy = this.moteOffsets[i * 3 + 1] + Math.cos(nowSec * 0.9 + i * 1.3) * 0.4;
      const oz = this.moteOffsets[i * 3 + 2] + Math.sin(nowSec * 0.5 + i * 2.1) * 0.6;
      mAttr.array[i * 3 + 0] = playerPos.x + ox;
      mAttr.array[i * 3 + 1] = playerPos.y + oy + 1.5;
      mAttr.array[i * 3 + 2] = playerPos.z + oz;
    }
    mAttr.needsUpdate = true;

    // Rain update
    if (this.isRaining && !this.isNether) {
      const posAttr = this.rainLines.geometry.attributes.position;
      const arr = posAttr.array;
      const fallSpeed = 28 * delta;
      for (let i = 0; i < this.rainCount; i++) {
        this.rainOffsets[i * 3 + 1] -= fallSpeed;
        if (this.rainOffsets[i * 3 + 1] < -4) {
          this.rainOffsets[i * 3 + 1] = 22 + Math.random() * 4;
          this.rainOffsets[i * 3 + 0] = (Math.random() - 0.5) * 44;
          this.rainOffsets[i * 3 + 2] = (Math.random() - 0.5) * 44;
        }
        const rx = playerPos.x + this.rainOffsets[i * 3 + 0];
        const ry = playerPos.y + this.rainOffsets[i * 3 + 1];
        const rz = playerPos.z + this.rainOffsets[i * 3 + 2];
        arr[i * 6 + 0] = rx;
        arr[i * 6 + 1] = ry;
        arr[i * 6 + 2] = rz;
        arr[i * 6 + 3] = rx - 0.16;
        arr[i * 6 + 4] = ry - 1.15;
        arr[i * 6 + 5] = rz;
      }
      posAttr.needsUpdate = true;

      this.thunderTimer -= delta;
      if (this.thunderTimer <= 0) {
        this.thunderTimer = 8 + Math.random() * 14;
        this.lightningFlash = 1.0;
      }
    }
    if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - delta * 4.5);

    // Nether Mode
    if (this.isNether) {
      this.skyMat.uniforms.uZenithColor.value.setHex(0x2d0404);
      this.skyMat.uniforms.uHorizonColor.value.setHex(0x881808);
      this.skyMat.uniforms.uGroundColor.value.setHex(0x1f0303);
      this.skyMat.uniforms.uSunStrength.value = 0.2;
      this.fog.color.setHex(0x6e1409);
      this.fog.near = 16;
      this.fog.far = 88;
      this.ambientLight.intensity = 0.55;
      this.ambientLight.color.setHex(0xff8a65);
      this.sunLight.intensity = 1.1;
      this.sunLight.color.setHex(0xff6e40);
      this.hemiLight.color.setHex(0xff7043);
      this.hemiLight.groundColor.setHex(0x3e0d0d);
      this.moteMat.color.setHex(0xff9100);
      this.starMat.opacity = 0;
      this.currentSkyColor.setHex(0x881808);
      this.currentSunColor.setHex(0xff6e40);
      return;
    }

    // Overworld Sun Orbit (slightly angled X for richer 3D shadows on all block faces!)
    const sunAngle = (this.timeOfDay - 0.25) * Math.PI * 2;
    const sunY = -Math.sin(sunAngle);
    const sunZ = -Math.cos(sunAngle);
    const sunX = 0.35;
    this.sunDir.set(sunX, sunY, sunZ).normalize();
    this.skyMat.uniforms.uSunDir.value.copy(this.sunDir);

    // Position directional shadow light tracking player smoothly
    const lightDir = sunY > -0.05 ? this.sunDir : this.sunDir.clone().negate();
    this.sunLight.position.set(
      playerPos.x + lightDir.x * 75,
      playerPos.y + Math.max(18, lightDir.y * 75),
      playerPos.z + lightDir.z * 75
    );
    this.sunLight.target.position.copy(playerPos);
    this.sunLight.target.updateMatrixWorld();

    // Realistic Atmospheric Sky Palette Interpolation
    const zenithDay = new THREE.Color(this.isRaining ? 0x3b4a59 : 0x1a63c7);
    const horizonDay = new THREE.Color(this.isRaining ? 0x738596 : 0xbde4ff);
    const zenithSunset = new THREE.Color(0x2c2863);
    const horizonSunset = new THREE.Color(0xff7e3b);
    const zenithNight = new THREE.Color(0x05091a);
    const horizonNight = new THREE.Color(0x162242);

    const zCol = new THREE.Color();
    const hCol = new THREE.Color();
    let ambientIntensity = 0.45;
    let starOpacity = 0.0;

    if (sunY > 0.22) {
      zCol.copy(zenithDay);
      hCol.copy(horizonDay);
      ambientIntensity = this.isRaining ? 0.36 : 0.46;
      this.sunLight.intensity = this.isRaining ? 0.65 : 1.7;
      this.currentSunColor.setHex(0xfff7e0);
      this.hemiLight.color.setHex(this.isRaining ? 0x78909c : 0x8cc9ff);
      this.hemiLight.groundColor.setHex(0x4f3e2c);
      this.skyMat.uniforms.uSunStrength.value = this.isRaining ? 0.25 : 1.0;
      this.cloudMat.color.setHex(this.isRaining ? 0x607d8b : 0xffffff);
      this.moteMat.color.setHex(0xfff5c0);
      this.moteMat.opacity = this.isRaining ? 0.0 : 0.5;
      starOpacity = 0.0;
    } else if (sunY > -0.1) {
      const t = (sunY + 0.1) / 0.32;
      zCol.lerpColors(zenithSunset, zenithDay, t);
      hCol.lerpColors(horizonSunset, horizonDay, t);
      ambientIntensity = 0.32 + 0.14 * t;
      this.sunLight.intensity = 0.75 + 0.95 * t;
      this.currentSunColor.setHex(0xff9b4a); // Rich golden hour sunlight!
      this.hemiLight.color.setHex(0xffa463);
      this.hemiLight.groundColor.setHex(0x452b22);
      this.skyMat.uniforms.uSunStrength.value = 0.4 + 0.6 * t;
      this.cloudMat.color.setHex(0xffc99e);
      this.moteMat.color.setHex(0xffc060);
      this.moteMat.opacity = 0.75;
      starOpacity = this.isRaining ? 0 : (1.0 - t) * 0.45;
    } else {
      const t = Math.min(1.0, (-sunY - 0.1) / 0.28);
      zCol.lerpColors(zenithSunset, zenithNight, t);
      hCol.lerpColors(horizonSunset, horizonNight, t);
      ambientIntensity = 0.36;
      this.sunLight.intensity = 0.52;
      this.currentSunColor.setHex(0x8faeff); // Atmospheric moonlight
      this.hemiLight.color.setHex(0x3a4f9e);
      this.hemiLight.groundColor.setHex(0x1b2236);
      this.skyMat.uniforms.uSunStrength.value = 0.0;
      this.cloudMat.color.setHex(0x384666);
      this.moteMat.color.setHex(0xa6ff4d); // Glowing green-gold fireflies at night!
      this.moteMat.opacity = 0.85;
      starOpacity = this.isRaining ? 0 : 0.95;
    }

    if (this.lightningFlash > 0) {
      hCol.lerp(new THREE.Color(0xeef7ff), this.lightningFlash * 0.8);
      zCol.lerp(new THREE.Color(0xbbe0ff), this.lightningFlash * 0.6);
      ambientIntensity += this.lightningFlash * 1.2;
    }

    this.skyMat.uniforms.uZenithColor.value.copy(zCol);
    this.skyMat.uniforms.uHorizonColor.value.copy(hCol);
    this.skyMat.uniforms.uSunColor.value.copy(this.currentSunColor);
    this.sunLight.color.copy(this.currentSunColor);
    this.currentSkyColor.copy(hCol);

    if (this.isUnderwater) {
      const waterCol = new THREE.Color(0x0a5e8c);
      this.fog.color.copy(waterCol);
      this.fog.near = 2;
      this.fog.far = 20;
    } else {
      this.fog.color.copy(hCol);
      this.fog.near = this.isRaining ? 28 : 54;
      this.fog.far = this.isRaining ? 105 : 165;
    }

    this.ambientLight.color.setHex(0xdceeff);
    this.ambientLight.intensity = ambientIntensity;
    this.starMat.opacity = starOpacity;

    this.cloudsGroup.position.x = (this.cloudsGroup.position.x + delta * (this.isRaining ? 3.5 : 1.4)) % 88;
    this.cloudsGroup.position.z = playerPos.z * 0.1;
  }
}
