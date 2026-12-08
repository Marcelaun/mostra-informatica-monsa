window.Parkour = window.Parkour || {};

window.Parkour.Textures = (() => {
  function makeCanvas(w, h, drawFn) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 8;
    return tex;
  }

  function createConcrete(baseColor = '#e2e8f0', lineColor = '#cbd5e1') {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural concrete noise
      for (let i = 0; i < 650; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const a = Math.random() * 0.05;
        ctx.fillStyle = `rgba(15, 23, 42, ${a})`;
        ctx.fillRect(x, y, 2, 2);
      }

      // Tile grid
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    });
  }

  function createWallRun() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);

      // Glowing cyan chevron stripes
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      for (let x = -64; x < w + 64; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, h * 0.2);
        ctx.lineTo(x + 36, h * 0.5);
        ctx.lineTo(x, h * 0.8);
        ctx.stroke();
      }

      // Top & bottom trim
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(0, 0, w, 10);
      ctx.fillRect(0, h - 10, w, 10);
    });
  }

  function createHazard() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#ff3b30';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = '#1e293b';
      for (let i = -w; i < w * 2; i += 48) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 24, 0);
        ctx.lineTo(i + 24 - h, h);
        ctx.lineTo(i - h, h);
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  function createBoostPad() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#140b24';
      ctx.fillRect(0, 0, w, h);

      const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 120);
      grad.addColorStop(0, '#00f5d4');
      grad.addColorStop(0.55, '#7b2cbf');
      grad.addColorStop(1, 'rgba(123, 44, 191, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 6;
      ctx.strokeRect(12, 12, w - 24, h - 24);
    });
  }

  function createIce() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#d8f3ff';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      for (let i = 0; i < 18; i++) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.moveTo(x, y);
        ctx.lineTo(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 60);
        ctx.stroke();
      }
    });
  }

  function createWater() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      for (let y = 24; y < h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.33, y - 10, w * 0.66, y + 10, w, y);
        ctx.stroke();
      }
    });
  }

  function createForest() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#2d6a4f';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(82, 183, 136, 0.25)' : 'rgba(27, 67, 50, 0.25)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 4, 4);
      }
      ctx.strokeStyle = '#52b788';
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    });
  }

  function createCloud() {
    return makeCanvas(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.65)';
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 18 + Math.random() * 24, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
    });
  }

  return {
    createConcrete,
    createWallRun,
    createHazard,
    createBoostPad,
    createIce,
    createWater,
    createForest,
    createCloud,
  };
})();

