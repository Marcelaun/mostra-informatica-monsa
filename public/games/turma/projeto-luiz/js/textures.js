import * as THREE from "../libs/three.module.js";

export function createGrassTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  // Base grass stripes
  const stripeCount = 16;
  const stripeHeight = canvas.height / stripeCount;

  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#257a2c" : "#1e6924";
    ctx.fillRect(0, i * stripeHeight, canvas.width, stripeHeight);
  }

  // Add micro-noise and grass blade flecks
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imgData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 28;
    data[i] = Math.min(255, Math.max(0, data[i] + noise));
    data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 1.2));
    data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.8));
  }
  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  return texture;
}

export function createBallTexture(skin = "classic") {
  return createBallSkinTexture(skin);
}

export function createBallSkinTexture(skin = "classic") {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  const pentagonPositions = [
    [150, 130], [380, 110], [620, 140], [860, 120],
    [250, 260], [500, 256], [750, 260], [980, 256],
    [130, 390], [370, 390], [630, 380], [870, 400]
  ];

  const drawPentagon = (cx, cy, radius, fill, stroke, strokeWidth = 3) => {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const x = cx + radius * Math.cos(angle);
      const y = cy + radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
    }
    ctx.restore();
  };

  if (skin === "cyberpunk") {
    // Cyberpunk Neon Style
    ctx.fillStyle = "#0c0d14";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines
    ctx.strokeStyle = "rgba(0, 229, 255, 0.2)";
    ctx.lineWidth = 2;
    for (let x = 0; x < canvas.width; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    pentagonPositions.forEach(([x, y]) => {
      drawPentagon(x, y, 46, "#141829", "#00e5ff", 4);
    });

    // Glowing neon trails
    ctx.strokeStyle = "#ff007f";
    ctx.shadowColor = "#ff007f";
    ctx.shadowBlur = 15;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(320, 220, 160, 0, Math.PI * 0.9);
    ctx.stroke();

    ctx.strokeStyle = "#00ff88";
    ctx.shadowColor = "#00ff88";
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(720, 290, 160, Math.PI, Math.PI * 1.9);
    ctx.stroke();

  } else if (skin === "brazil") {
    // Brazilian Canarinho Style
    ctx.fillStyle = "#feca57"; // Vivid yellow
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Green bands
    ctx.fillStyle = "#10ac84"; // Rich green
    pentagonPositions.forEach(([x, y]) => {
      drawPentagon(x, y, 48, "#10ac84", "#1dd1a1", 4);
    });

    // Blue globe ribbons
    ctx.strokeStyle = "#2e86de"; // Blue
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(280, 240, 170, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(740, 270, 170, Math.PI, Math.PI * 2);
    ctx.stroke();

    // White stars
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 18; i++) {
      const sx = (i * 57 + 30) % canvas.width;
      const sy = ((i * 37) % 300) + 100;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

  } else if (skin === "gold") {
    // Golden Trophy Ball
    const goldGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    goldGrad.addColorStop(0, "#ffd700");
    goldGrad.addColorStop(0.3, "#fff2a3");
    goldGrad.addColorStop(0.6, "#e6a100");
    goldGrad.addColorStop(0.85, "#ffd700");
    goldGrad.addColorStop(1, "#b37400");
    ctx.fillStyle = goldGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    pentagonPositions.forEach(([x, y]) => {
      drawPentagon(x, y, 46, "rgba(70, 45, 0, 0.4)", "#ffffff", 3);
    });

    // Metallic sheen lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(50, 450); ctx.lineTo(450, 50); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(550, 450); ctx.lineTo(950, 50); ctx.stroke();

  } else {
    // Classic Telstar Style
    ctx.fillStyle = "#f5f6fa";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    pentagonPositions.forEach(([x, y]) => {
      drawPentagon(x, y, 46, "#15181c", "#00ff88", 3);
    });

    // Modern swoosh lines
    ctx.strokeStyle = "rgba(0, 229, 255, 0.75)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(300, 200, 180, 0, Math.PI * 0.8);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(750, 300, 180, Math.PI, Math.PI * 1.8);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createNetTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(255, 255, 255, 0)";
  ctx.fillRect(0, 0, 64, 64);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 60, 60);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(24, 12);
  return texture;
}

export function createAdBoardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, "#081b29");
  grad.addColorStop(0.25, "#0b2b40");
  grad.addColorStop(0.5, "#081b29");
  grad.addColorStop(0.75, "#0b2b40");
  grad.addColorStop(1, "#081b29");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Border glow
  ctx.strokeStyle = "#00ff88";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);

  // Neon texts
  ctx.font = "bold 44px 'Russo One', sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const ads = [
    { text: "⚽ COBRANÇA ROYALE 3D", x: 260, color: "#00ff88" },
    { text: "🔥 CHUTA NO ÂNGULO!", x: 770, color: "#ffd700" },
    { text: "⚡ SUPER STRIKE 3D", x: 1280, color: "#00e5ff" },
    { text: "🏆 VAI PRA CIMA, BRASIL!", x: 1790, color: "#00ff88" }
  ];

  ads.forEach(ad => {
    ctx.shadowColor = ad.color;
    ctx.shadowBlur = 15;
    ctx.fillStyle = ad.color;
    ctx.fillText(ad.text, ad.x, 64);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createCrowdTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  // Dark stands background
  ctx.fillStyle = "#0c1520";
  ctx.fillRect(0, 0, 512, 256);

  // Stadium tiers
  const rows = 16;
  const rowHeight = 256 / rows;

  const jerseyColors = ["#ffd700", "#00ff88", "#00e5ff", "#ffffff", "#ff3860", "#304ffe"];

  for (let r = 0; r < rows; r++) {
    const y = r * rowHeight;
    ctx.fillStyle = r % 2 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.3)";
    ctx.fillRect(0, y, 512, rowHeight);

    // Fans heads & shoulders
    const fans = 40;
    for (let f = 0; f < fans; f++) {
      const x = (f / fans) * 512 + (Math.random() - 0.5) * 4;
      const color = jerseyColors[Math.floor(Math.random() * jerseyColors.length)];
      
      // Fan body
      ctx.fillStyle = color;
      ctx.fillRect(x, y + 4, 8, rowHeight - 4);

      // Fan head
      ctx.fillStyle = "#ffdbac";
      ctx.beginPath();
      ctx.arc(x + 4, y + 3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 2);
  return texture;
}

export function createTargetTexture(points = "500") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 256, 256);

  // Outer neon ring
  ctx.beginPath();
  ctx.arc(128, 128, 110, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd700";
  ctx.lineWidth = 14;
  ctx.shadowColor = "#ffd700";
  ctx.shadowBlur = 20;
  ctx.stroke();

  // Inner ring
  ctx.beginPath();
  ctx.arc(128, 128, 70, 0, Math.PI * 2);
  ctx.strokeStyle = "#ff3860";
  ctx.lineWidth = 10;
  ctx.shadowColor = "#ff3860";
  ctx.shadowBlur = 15;
  ctx.stroke();

  // Bullseye center
  ctx.beginPath();
  ctx.arc(128, 128, 30, 0, Math.PI * 2);
  ctx.fillStyle = "#00ff88";
  ctx.shadowColor = "#00ff88";
  ctx.shadowBlur = 15;
  ctx.fill();

  // Points text
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 26px 'Russo One', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(points, 128, 128);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}
