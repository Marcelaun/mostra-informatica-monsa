window.PG2 = window.PG2 || {};

window.PG2.Textures = (function () {
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function createAsphaltTextures() {
    const w = 1024;
    const h = 1024;
    const diffC = makeCanvas(w, h);
    const diff = diffC.getContext('2d');
    const bumpC = makeCanvas(w, h);
    const bump = bumpC.getContext('2d');

    // Base dark weathered Brazilian asphalt
    diff.fillStyle = '#25272b';
    diff.fillRect(0, 0, w, h);
    bump.fillStyle = '#7f7f7f';
    bump.fillRect(0, 0, w, h);

    // Subtle longitudinal tire wear tracks across 4 lanes
    const laneCenters = [w * 0.16, w * 0.38, w * 0.62, w * 0.84];
    laneCenters.forEach(cx => {
      [-42, 42].forEach(off => {
        const g = diff.createLinearGradient(cx + off - 30, 0, cx + off + 30, 0);
        g.addColorStop(0, 'rgba(12,13,15,0)');
        g.addColorStop(0.5, 'rgba(10,11,13,0.38)');
        g.addColorStop(1, 'rgba(12,13,15,0)');
        diff.fillStyle = g;
        diff.fillRect(cx + off - 30, 0, 60, h);
      });
    });

    // Asphalt tar patches & seams
    diff.fillStyle = 'rgba(20,22,25,0.45)';
    for (let i = 0; i < 6; i++) {
      const px = Math.random() * w;
      const py = Math.random() * h;
      diff.fillRect(px, py, 40 + Math.random() * 110, 80 + Math.random() * 180);
    }

    // Fine aggregate stone speckles (both diffuse and bump)
    const imgD = diff.getImageData(0, 0, w, h);
    const imgB = bump.getImageData(0, 0, w, h);
    const dd = imgD.data;
    const bd = imgB.data;
    for (let i = 0; i < dd.length; i += 4) {
      const n = (Math.random() - 0.5) * 32;
      dd[i] = Math.max(0, Math.min(255, dd[i] + n));
      dd[i + 1] = Math.max(0, Math.min(255, dd[i + 1] + n));
      dd[i + 2] = Math.max(0, Math.min(255, dd[i + 2] + n));
      const bn = Math.max(0, Math.min(255, 128 + n * 2.6));
      bd[i] = bd[i + 1] = bd[i + 2] = bn;
    }
    diff.putImageData(imgD, 0, 0);
    bump.putImageData(imgB, 0, 0);

    // Subtle tar cracks
    diff.strokeStyle = 'rgba(10, 10, 12, 0.65)';
    diff.lineWidth = 2;
    for (let c = 0; c < 8; c++) {
      diff.beginPath();
      let x = Math.random() * w;
      let y = Math.random() * h;
      diff.moveTo(x, y);
      for (let s = 0; s < 10; s++) {
        x += (Math.random() - 0.5) * 35;
        y += 20 + Math.random() * 35;
        diff.lineTo(x, y);
      }
      diff.stroke();
    }

    // Road markings: Outer white continuous lines
    diff.fillStyle = 'rgba(232, 234, 238, 0.85)';
    diff.fillRect(26, 0, 14, h);
    diff.fillRect(w - 40, 0, 14, h);

    // Center double yellow Brazilian avenue dividing line
    diff.fillStyle = 'rgba(232, 182, 32, 0.9)';
    diff.fillRect(w * 0.5 - 16, 0, 11, h);
    diff.fillRect(w * 0.5 + 5, 0, 11, h);

    // Dashed white lane dividers (left half and right half)
    diff.fillStyle = 'rgba(226, 230, 235, 0.82)';
    const dashLen = 180;
    const gapLen = 161;
    for (let y = 40; y < h; y += dashLen + gapLen) {
      diff.fillRect(w * 0.265 - 6, y, 12, dashLen);
      diff.fillRect(w * 0.735 - 6, y, 12, dashLen);
    }

    // Subtle painted wear over markings
    for (let i = 0; i < 450; i++) {
      diff.fillStyle = 'rgba(35,37,42,0.38)';
      diff.fillRect(Math.random() * w, Math.random() * h, 5, 8);
    }

    const map = new THREE.CanvasTexture(diffC);
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(1, 2);
    map.anisotropy = 8;
    map.encoding = THREE.sRGBEncoding;

    const bumpMap = new THREE.CanvasTexture(bumpC);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(1, 2);
    bumpMap.anisotropy = 4;

    return { map, bumpMap };
  }

  function createSidewalkTexture() {
    const c = makeCanvas(256, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#8b8d90';
    ctx.fillRect(0, 0, 256, 512);

    // Concrete tile grid
    ctx.strokeStyle = 'rgba(40, 42, 46, 0.55)';
    ctx.lineWidth = 3;
    for (let y = 0; y <= 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    for (let x = 0; x <= 256; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    // Concrete grain
    for (let i = 0; i < 3200; i++) {
      const v = 105 + Math.floor(Math.random() * 60);
      ctx.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',0.25)';
      ctx.fillRect(Math.random() * 256, Math.random() * 512, 3, 3);
    }

    // Brazilian white-painted curb stripe on edge
    ctx.fillStyle = '#e5e7ea';
    ctx.fillRect(0, 0, 24, 512);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 8);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createTireTexture() {
    const c = makeCanvas(256, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1b1c1f';
    ctx.fillRect(0, 0, 256, 512);

    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 8;
    for (let y = 0; y < 512; y += 36) {
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.lineTo(24, y + 26);
      ctx.moveTo(128, y + 18);
      ctx.lineTo(232, y + 44);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 4);
    return tex;
  }

  function createMercosulPlateTexture(plateText) {
    const c = makeCanvas(256, 200);
    const ctx = c.getContext('2d');
    // White metallic base
    ctx.fillStyle = '#eff2f6';
    ctx.fillRect(0, 0, 256, 200);
    // Border
    ctx.strokeStyle = '#1d2433';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 192);
    // Mercosul blue top bar
    ctx.fillStyle = '#003399';
    ctx.fillRect(8, 8, 240, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BRASIL', 128, 36);
    // Letters & numbers
    ctx.fillStyle = '#11141a';
    ctx.font = 'bold 54px monospace';
    ctx.fillText(plateText.slice(0, 3), 128, 110);
    ctx.fillText(plateText.slice(3), 128, 170);

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createBuildingFacadeTexture(baseHex, isNight) {
    const c = makeCanvas(256, 512);
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 512);

    // Subtle concrete horizontal floor bands
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(0, y, 256, 6);
    }

    // Windows grid
    const cols = 4;
    const rows = 7;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const wx = 18 + col * 58;
        const wy = 24 + r * 66;
        const lit = Math.random() < (isNight ? 0.52 : 0.08);
        if (lit) {
          ctx.fillStyle = Math.random() < 0.7 ? '#ffdf9e' : '#d2ecff';
        } else {
          ctx.fillStyle = isNight ? '#161b26' : '#2f3d4d';
        }
        ctx.fillRect(wx, wy, 38, 42);
        // Window frame
        ctx.strokeStyle = 'rgba(20,24,30,0.7)';
        ctx.lineWidth = 3;
        ctx.strokeRect(wx, wy, 38, 42);
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createDashScreen() {
    const c = makeCanvas(256, 128);
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    function update(speedKmh, rpm, maxRpm, gear, angleDeg) {
      ctx.fillStyle = '#08121f';
      ctx.fillRect(0, 0, 256, 128);

      // RPM bar across top
      const ratio = Math.max(0, Math.min(1, rpm / maxRpm));
      const segments = 16;
      const lit = Math.round(ratio * segments);
      for (let i = 0; i < segments; i++) {
        ctx.fillStyle = i < lit
          ? (i > 12 ? '#ff3344' : i > 9 ? '#ffb020' : '#25e0ff')
          : 'rgba(255,255,255,0.12)';
        ctx.fillRect(10 + i * 14.8, 12, 11, 18);
      }

      // Digital Speed
      ctx.fillStyle = '#e8f7ff';
      ctx.font = 'bold 58px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(String(Math.round(speedKmh)).padStart(3, ' '), 14, 96);

      ctx.fillStyle = '#6da7cc';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('KM/H', 124, 94);

      // Gear
      ctx.fillStyle = '#ffb020';
      ctx.font = 'bold 52px monospace';
      ctx.textAlign = 'right';
      ctx.fillText(gear === 0 ? 'N' : String(gear), 240, 96);

      // Wheelie angle mini readout
      ctx.fillStyle = angleDeg > 52 ? '#22d36b' : '#7ba0b8';
      ctx.font = 'bold 14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('GRAU ' + Math.round(angleDeg) + '°', 16, 120);

      tex.needsUpdate = true;
    }

    update(0, 1400, 10000, 1, 0);
    return { texture: tex, update: update };
  }

  function createSoftGlowTexture(colorInner, colorOuter) {
    const c = makeCanvas(128, 128);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    g.addColorStop(0, colorInner);
    g.addColorStop(0.4, colorOuter);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  return {
    createAsphaltTextures,
    createSidewalkTexture,
    createTireTexture,
    createMercosulPlateTexture,
    createBuildingFacadeTexture,
    createDashScreen,
    createSoftGlowTexture
  };
})();
