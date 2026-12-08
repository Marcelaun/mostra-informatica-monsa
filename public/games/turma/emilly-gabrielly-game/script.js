// ===================================================
// JOGO DE COLORIR DA EMILLY GABRIELLY - LÓGICA PRINCIPAL
// ===================================================

document.addEventListener('DOMContentLoaded', () => {
  // Estado da Aplicação
  const state = {
    currentDrawingId: 'unicorn',
    currentTool: 'bucket', // 'bucket' | 'brush' | 'rainbow' | 'glitter' | 'eraser' | 'stamp'
    currentColor: '#ff4081',
    brushSize: 14,
    currentStamp: '⭐',
    rainbowHue: 0,
    isDrawing: false,
    lastX: 0,
    lastY: 0,
    history: [],
    historyIndex: -1,
    maxHistory: 30
  };

  // Paleta de Cores Encantada
  const PALETTE_COLORS = [
    // Rosas e Roxos
    '#ff4081', '#ff1493', '#f43f5e', '#f472b6', '#fbcfe8',
    '#8b5cf6', '#a855f7', '#c084fc', '#ede9fe', '#6366f1',
    // Azuis e Cianos
    '#0ea5e9', '#38bdf8', '#7dd3fc', '#e0f2fe', '#06b6d4',
    // Verdes e Menta
    '#10b981', '#34d399', '#6ee7b7', '#22c55e', '#84cc16',
    // Amarelos e Laranjas
    '#eab308', '#facc15', '#fef08a', '#fb923c', '#f97316',
    // Tons de Pele e Terra
    '#fecdd3', '#fed7aa', '#d4a373', '#8d6e63', '#78350f',
    // Neutros
    '#ffffff', '#cbd5e1', '#64748b', '#1e293b'
  ];

  // Elementos do DOM
  const svgLayer = document.getElementById('svg-layer');
  const paintCanvas = document.getElementById('paint-canvas');
  const layersContainer = document.getElementById('layers-container');
  const ctx = paintCanvas.getContext('2d');
  
  const paletteScroll = document.getElementById('palette-scroll');
  const activeColorCircle = document.getElementById('active-color-circle');
  const customColorPicker = document.getElementById('custom-color-picker');
  
  const drawingTitle = document.getElementById('current-drawing-name');
  const toolButtons = document.querySelectorAll('.tool-btn');
  const brushSizePanel = document.getElementById('brush-size-panel');
  const sizeButtons = document.querySelectorAll('.size-btn');
  const stampsPanel = document.getElementById('stamps-panel');
  const stampOptions = document.querySelectorAll('.stamp-option');
  
  const btnUndo = document.getElementById('btn-undo');
  const btnClear = document.getElementById('btn-clear');
  const btnCelebrate = document.getElementById('btn-celebrate');
  const btnSave = document.getElementById('btn-save');
  const btnPrint = document.getElementById('btn-print');
  const btnChangeDrawing = document.getElementById('btn-change-drawing');
  const btnSound = document.getElementById('btn-sound');
  const btnMusic = document.getElementById('btn-music');
  
  const templatesModal = document.getElementById('templates-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const templatesGrid = document.getElementById('templates-grid');

  const playerNameEl = document.getElementById('player-name');
  const editableTag = document.getElementById('editable-tag');

  // ===================================================
  // 1. INICIALIZAÇÃO DO CANVAS E REDIMENSIONAMENTO
  // ===================================================
  function initCanvas() {
    const rect = layersContainer.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    
    // Configura resolução real do canvas para nitidez em telas retina/mobile
    const size = 600; // Resolução fixa alinhada ao viewBox do SVG (600x600)
    paintCanvas.width = size;
    paintCanvas.height = size;
  }

  // ===================================================
  // 2. PALETA DE CORES
  // ===================================================
  function initPalette() {
    paletteScroll.innerHTML = '';
    PALETTE_COLORS.forEach((color, idx) => {
      const swatch = document.createElement('div');
      swatch.className = `color-swatch ${idx === 0 ? 'active' : ''}`;
      swatch.style.backgroundColor = color;
      swatch.dataset.color = color;
      swatch.title = `Cor: ${color}`;
      
      swatch.addEventListener('click', () => {
        selectColor(color);
        if (window.sounds) window.sounds.playPop();
      });

      paletteScroll.appendChild(swatch);
    });

    customColorPicker.addEventListener('input', (e) => {
      selectColor(e.target.value);
    });
  }

  function selectColor(color) {
    state.currentColor = color;
    activeColorCircle.style.backgroundColor = color;
    customColorPicker.value = color;

    document.querySelectorAll('.color-swatch').forEach(sw => {
      sw.classList.toggle('active', sw.dataset.color.toLowerCase() === color.toLowerCase());
    });
  }

  // ===================================================
  // 3. FERRAMENTAS E MUDANÇA DE MODO
  // ===================================================
  function initTools() {
    toolButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool;
        setTool(tool);
        if (window.sounds) window.sounds.playPop();
      });
    });

    sizeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        sizeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.brushSize = parseInt(btn.dataset.size, 10);
        if (window.sounds) window.sounds.playPop();
      });
    });

    stampOptions.forEach(btn => {
      btn.addEventListener('click', () => {
        stampOptions.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.currentStamp = btn.dataset.stamp;
        if (window.sounds) window.sounds.playStamp();
      });
    });

    // Classe no body para controle de cursor
    setTool('bucket');
  }

  function setTool(tool) {
    state.currentTool = tool;

    toolButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tool === tool);
    });

    // Remove classes anteriores
    document.body.className = document.body.className
      .replace(/mode-\w+/g, '')
      .trim();
    document.body.classList.add(`mode-${tool}`);

    // Exibe ou oculta painel de carimbos
    if (tool === 'stamp') {
      stampsPanel.classList.remove('hidden');
    } else {
      stampsPanel.classList.add('hidden');
    }

    // Exibe ou oculta painel de tamanho de pincel
    if (['brush', 'rainbow', 'glitter', 'eraser'].includes(tool)) {
      brushSizePanel.style.display = 'flex';
    } else {
      brushSizePanel.style.display = 'none';
    }

    // Ajusta ponteiro de eventos
    if (tool === 'bucket') {
      paintCanvas.style.pointerEvents = 'none';
      svgLayer.style.pointerEvents = 'auto';
    } else {
      paintCanvas.style.pointerEvents = 'auto';
      svgLayer.style.pointerEvents = 'none';
    }
  }

  // ===================================================
  // 4. CARREGAMENTO DO DESENHO ATUAL
  // ===================================================
  function loadDrawing(templateId) {
    const template = DRAWING_TEMPLATES.find(t => t.id === templateId) || DRAWING_TEMPLATES[0];
    state.currentDrawingId = template.id;
    drawingTitle.textContent = template.title;

    // Renderiza SVG
    svgLayer.innerHTML = `
      <svg width="600" height="600" viewBox="${template.viewBox}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
        ${template.svg}
      </svg>
    `;

    // Limpa tela do canvas
    ctx.clearRect(0, 0, paintCanvas.width, paintCanvas.height);

    // Reinicia Histórico
    state.history = [];
    state.historyIndex = -1;
    saveState();

    // Atribui evento de preenchimento (balde) em todas as áreas coloríveis
    attachColorableEvents();
  }

  function attachColorableEvents() {
    const colorables = svgLayer.querySelectorAll('.colorable');
    colorables.forEach(el => {
      el.addEventListener('click', (e) => {
        if (state.currentTool === 'bucket') {
          e.stopPropagation();
          fillElement(el);
        }
      });
    });
  }

  function fillElement(el) {
    const prevFill = el.getAttribute('fill') || '#ffffff';
    const newColor = state.currentColor;

    if (prevFill.toLowerCase() === newColor.toLowerCase()) return;

    el.setAttribute('fill', newColor);
    if (window.sounds) window.sounds.playPaint();

    // Animação de pulso no elemento
    el.style.transformOrigin = 'center';
    el.style.transition = 'transform 0.15s ease';
    el.style.transform = 'scale(1.02)';
    setTimeout(() => {
      el.style.transform = 'scale(1)';
    }, 150);

    saveState();
  }

  // ===================================================
  // 5. SISTEMA DE HISTÓRICO (DESFAZER / REFAZER)
  // ===================================================
  function saveState() {
    // Guarda o SVG snapshot e os pixels do Canvas
    const svgState = {};
    svgLayer.querySelectorAll('.colorable').forEach((el, index) => {
      svgState[index] = el.getAttribute('fill') || '#ffffff';
    });

    const canvasData = paintCanvas.toDataURL();

    // Trunca histórico futuro se estiver no meio da pilha
    if (state.historyIndex < state.history.length - 1) {
      state.history = state.history.slice(0, state.historyIndex + 1);
    }

    state.history.push({ svgState, canvasData });

    if (state.history.length > state.maxHistory) {
      state.history.shift();
    } else {
      state.historyIndex++;
    }
  }

  function undo() {
    if (state.historyIndex <= 0) return;

    state.historyIndex--;
    const snapshot = state.history[state.historyIndex];

    // Restaura SVG
    svgLayer.querySelectorAll('.colorable').forEach((el, index) => {
      if (snapshot.svgState[index]) {
        el.setAttribute('fill', snapshot.svgState[index]);
      }
    });

    // Restaura Canvas
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, paintCanvas.width, paintCanvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = snapshot.canvasData;

    if (window.sounds) window.sounds.playPop();
  }

  function clearAll() {
    if (confirm('Deseja recomeçar a pintura deste desenho?')) {
      loadDrawing(state.currentDrawingId);
      if (window.sounds) window.sounds.playEraser();
    }
  }

  // ===================================================
  // 6. MOTOR DE PINTURA LIVRE (CANVAS ENGINE)
  // ===================================================
  function getCanvasCoords(e) {
    const rect = paintCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    // Escala para a resolução interna de 600x600
    const scaleX = paintCanvas.width / rect.width;
    const scaleY = paintCanvas.height / rect.height;

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function startDrawing(e) {
    if (state.currentTool === 'bucket') return;

    const coords = getCanvasCoords(e);
    state.isDrawing = true;
    state.lastX = coords.x;
    state.lastY = coords.y;

    if (state.currentTool === 'stamp') {
      applyStamp(coords.x, coords.y);
      state.isDrawing = false;
      return;
    }

    if (state.currentTool === 'glitter') {
      drawGlitter(coords.x, coords.y);
    }
  }

  function draw(e) {
    if (!state.isDrawing) return;
    e.preventDefault();

    const coords = getCanvasCoords(e);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (state.currentTool === 'brush') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = state.currentColor;
      ctx.lineWidth = state.brushSize;

      ctx.beginPath();
      ctx.moveTo(state.lastX, state.lastY);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();

    } else if (state.currentTool === 'rainbow') {
      ctx.globalCompositeOperation = 'source-over';
      state.rainbowHue = (state.rainbowHue + 8) % 360;
      ctx.strokeStyle = `hsl(${state.rainbowHue}, 100%, 60%)`;
      ctx.lineWidth = state.brushSize;

      ctx.beginPath();
      ctx.moveTo(state.lastX, state.lastY);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();

    } else if (state.currentTool === 'glitter') {
      ctx.globalCompositeOperation = 'source-over';
      drawGlitter(coords.x, coords.y);

    } else if (state.currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = state.brushSize * 1.5;

      ctx.beginPath();
      ctx.moveTo(state.lastX, state.lastY);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }

    state.lastX = coords.x;
    state.lastY = coords.y;
  }

  function stopDrawing() {
    if (state.isDrawing) {
      state.isDrawing = false;
      saveState();
    }
  }

  // Glitter Cintilante
  function drawGlitter(x, y) {
    const count = 4;
    const colors = ['#ffd700', '#ff69b4', '#00ffff', '#ffffff', '#ff1493', '#7cfc00'];

    for (let i = 0; i < count; i++) {
      const offsetX = (Math.random() - 0.5) * state.brushSize * 2.2;
      const offsetY = (Math.random() - 0.5) * state.brushSize * 2.2;
      const starX = x + offsetX;
      const starY = y + offsetY;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const radius = Math.random() * 5 + 3;

      drawStar(ctx, starX, starY, 4, radius, radius / 2, color);
    }
    if (window.sounds && Math.random() < 0.25) window.sounds.playSparkle();
  }

  function drawStar(context, cx, cy, spikes, outerRadius, innerRadius, color) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    context.beginPath();
    context.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      context.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      context.lineTo(x, y);
      rot += step;
    }
    context.lineTo(cx, cy - outerRadius);
    context.closePath();
    context.fillStyle = color;
    context.shadowColor = color;
    context.shadowBlur = 8;
    context.fill();
    context.shadowBlur = 0;
  }

  // Carimbo / Adesivo
  function applyStamp(x, y) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = '46px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.save();
    ctx.translate(x, y);
    // Leve rotação natural
    const angle = (Math.random() - 0.5) * 0.4;
    ctx.rotate(angle);
    ctx.fillText(state.currentStamp, 0, 0);
    ctx.restore();

    if (window.sounds) window.sounds.playStamp();
    saveState();
  }

  // Eventos de Mouse e Touch no Canvas
  paintCanvas.addEventListener('mousedown', startDrawing);
  paintCanvas.addEventListener('mousemove', draw);
  paintCanvas.addEventListener('mouseup', stopDrawing);
  paintCanvas.addEventListener('mouseleave', stopDrawing);

  paintCanvas.addEventListener('touchstart', (e) => {
    startDrawing(e);
  }, { passive: false });
  paintCanvas.addEventListener('touchmove', (e) => {
    draw(e);
  }, { passive: false });
  paintCanvas.addEventListener('touchend', stopDrawing);

  // ===================================================
  // 7. MODAL DE ESCOLHA DE DESENHOS
  // ===================================================
  function initTemplatesModal() {
    templatesGrid.innerHTML = '';
    DRAWING_TEMPLATES.forEach(template => {
      const card = document.createElement('div');
      card.className = `template-card ${template.id === state.currentDrawingId ? 'active' : ''}`;
      card.dataset.id = template.id;

      card.innerHTML = `
        <div class="template-preview">
          <svg viewBox="${template.viewBox}" xmlns="http://www.w3.org/2000/svg">
            ${template.svg}
          </svg>
        </div>
        <div class="template-name">${template.icon} ${template.title}</div>
      `;

      card.addEventListener('click', () => {
        loadDrawing(template.id);
        templatesModal.classList.add('hidden');
        if (window.sounds) window.sounds.playPop();
      });

      templatesGrid.appendChild(card);
    });

    btnChangeDrawing.addEventListener('click', () => {
      // Atualiza card ativo
      document.querySelectorAll('.template-card').forEach(c => {
        c.classList.toggle('active', c.dataset.id === state.currentDrawingId);
      });
      templatesModal.classList.remove('hidden');
      if (window.sounds) window.sounds.playPop();
    });

    modalCloseBtn.addEventListener('click', () => {
      templatesModal.classList.add('hidden');
    });

    templatesModal.addEventListener('click', (e) => {
      if (e.target === templatesModal) {
        templatesModal.classList.add('hidden');
      }
    });
  }

  // ===================================================
  // 8. CELEBRAÇÃO, SALVAR E IMPRIMIR
  // ===================================================
  function celebrate() {
    if (window.sounds) window.sounds.playFanfare();

    // Dispara Confetes
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        confetti({
          particleCount: 80,
          angle: 60,
          spread: 60,
          origin: { x: 0 }
        });
        confetti({
          particleCount: 80,
          angle: 120,
          spread: 60,
          origin: { x: 1 }
        });
      }, 250);
    }
  }

  function saveImage() {
    // Mescla o SVG e o Canvas em uma imagem PNG final de alta qualidade
    const mergeCanvas = document.createElement('canvas');
    mergeCanvas.width = 1200;
    mergeCanvas.height = 1200;
    const mCtx = mergeCanvas.getContext('2d');

    // Fundo Branco
    mCtx.fillStyle = '#ffffff';
    mCtx.fillRect(0, 0, 1200, 1200);

    // Converte o SVG atual em imagem
    const svgEl = svgLayer.querySelector('svg');
    const svgString = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const URL = window.URL || window.webkitURL || window;
    const blobURL = URL.createObjectURL(svgBlob);

    const svgImg = new Image();
    svgImg.onload = () => {
      // Desenha o SVG base
      mCtx.drawImage(svgImg, 0, 0, 1200, 1200);
      URL.revokeObjectURL(blobURL);

      // Desenha o Canvas de pintura livre por cima
      mCtx.drawImage(paintCanvas, 0, 0, 1200, 1200);

      // Adiciona Marca d'água carinhosa com nome do artista
      mCtx.font = 'bold 24px "Fredoka", sans-serif';
      mCtx.fillStyle = 'rgba(76, 29, 149, 0.7)';
      mCtx.textAlign = 'right';
      const name = playerNameEl.textContent || 'Emilly Gabrielly';
      mCtx.fillText(`Colorido com amor por ${name} 💖`, 1170, 1170);

      // Baixa arquivo
      const link = document.createElement('a');
      link.download = `desenho_${state.currentDrawingId}_${name.toLowerCase().replace(/\s+/g, '_')}.png`;
      link.href = mergeCanvas.toDataURL('image/png');
      link.click();

      celebrate();
    };
    svgImg.src = blobURL;
  }

  function printDrawing() {
    if (window.sounds) window.sounds.playPop();
    window.print();
  }

  // ===================================================
  // 9. CONTROLES DE ÁUDIO E NOME DO JOGADOR
  // ===================================================
  function initAudioControls() {
    btnSound.addEventListener('click', () => {
      if (window.sounds) {
        const isMuted = window.sounds.toggleMute();
        btnSound.classList.toggle('active', !isMuted);
        document.getElementById('sound-icon').textContent = isMuted ? '🔇' : '🔊';
      }
    });

    btnMusic.addEventListener('click', () => {
      if (window.sounds) {
        const isPlaying = window.sounds.toggleBgm();
        btnMusic.classList.toggle('active', isPlaying);
      }
    });
  }

  function initPlayerName() {
    const savedName = localStorage.getItem('emilly_coloring_player_name');
    if (savedName) {
      playerNameEl.textContent = savedName;
    }

    editableTag.addEventListener('click', () => {
      const current = playerNameEl.textContent;
      const newName = prompt('Qual o nome de quem está pintando?', current);
      if (newName && newName.trim()) {
        const cleanName = newName.trim();
        playerNameEl.textContent = cleanName;
        localStorage.setItem('emilly_coloring_player_name', cleanName);
        if (window.sounds) window.sounds.playPop();
      }
    });
  }

  // ===================================================
  // 10. ATALHOS DE TECLADO E EVENTOS GERAIS
  // ===================================================
  btnUndo.addEventListener('click', undo);
  btnClear.addEventListener('click', clearAll);
  btnCelebrate.addEventListener('click', celebrate);
  btnSave.addEventListener('click', saveImage);
  btnPrint.addEventListener('click', printDrawing);

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undo();
    }
  });

  // Inicialização Geral
  initCanvas();
  initPalette();
  initTools();
  initTemplatesModal();
  initAudioControls();
  initPlayerName();
  loadDrawing('unicorn');

  // Ajusta redimensionamento da janela
  window.addEventListener('resize', () => {
    // Mantém aspecto 1:1 proporcional
  });
});
