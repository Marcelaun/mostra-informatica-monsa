// Built-in Client-Side GIF Recorder (GIF89a + Fast 5-bit Median Cut + LZW Encoder)
// Captures the Three.js WebGL canvas directly inside the render loop and encodes in a Web Worker.

(function () {
  // Pure JS GIF89a Encoder (runs inside a Blob Web Worker or on main thread as fallback)
  function encodeGifFrames(frames, width, height, delayCs, onProgress) {
    // Dynamic byte buffer
    let capacity = Math.max(65536, frames.length * width * height);
    let buffer = new Uint8Array(capacity);
    let pos = 0;

    function ensure(extra) {
      if (pos + extra > capacity) {
        while (pos + extra > capacity) capacity *= 2;
        const next = new Uint8Array(capacity);
        next.set(buffer.subarray(0, pos));
        buffer = next;
      }
    }

    function writeByte(b) {
      ensure(1);
      buffer[pos++] = b & 0xff;
    }

    function writeShort(v) {
      ensure(2);
      buffer[pos++] = v & 0xff;
      buffer[pos++] = (v >> 8) & 0xff;
    }

    function writeBytes(arr) {
      ensure(arr.length);
      buffer.set(arr, pos);
      pos += arr.length;
    }

    function writeString(s) {
      ensure(s.length);
      for (let i = 0; i < s.length; i++) {
        buffer[pos++] = s.charCodeAt(i);
      }
    }

    // 5-bit RGB histogram (32x32x32 = 32768 buckets) + Median Cut to 256 colors
    const histCounts = new Int32Array(32768);
    const histR = new Float64Array(32768);
    const histG = new Float64Array(32768);
    const histB = new Float64Array(32768);
    const colorLut = new Uint8Array(32768);

    function quantizeFrame(rgba, pixelCount) {
      histCounts.fill(0);
      histR.fill(0);
      histG.fill(0);
      histB.fill(0);

      for (let i = 0, p = 0; i < pixelCount; i++, p += 4) {
        const r = rgba[p];
        const g = rgba[p + 1];
        const b = rgba[p + 2];
        const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
        histCounts[key]++;
        histR[key] += r;
        histG[key] += g;
        histB[key] += b;
      }

      // Collect occupied buckets
      const buckets = [];
      for (let key = 0; key < 32768; key++) {
        const c = histCounts[key];
        if (c > 0) {
          buckets.push({
            key: key,
            r: (key >> 10) & 31,
            g: (key >> 5) & 31,
            b: key & 31,
            count: c
          });
        }
      }

      function makeBox(items) {
        let rMin = 31, rMax = 0;
        let gMin = 31, gMax = 0;
        let bMin = 31, bMax = 0;
        let total = 0;
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (it.r < rMin) rMin = it.r;
          if (it.r > rMax) rMax = it.r;
          if (it.g < gMin) gMin = it.g;
          if (it.g > gMax) gMax = it.g;
          if (it.b < bMin) bMin = it.b;
          if (it.b > bMax) bMax = it.b;
          total += it.count;
        }
        const dr = rMax - rMin;
        const dg = gMax - gMin;
        const db = bMax - bMin;
        const maxRange = Math.max(dr, dg, db);
        let axis = 0;
        if (dg >= dr && dg >= db) axis = 1;
        else if (db >= dr && db >= dg) axis = 2;
        return {
          items: items,
          total: total,
          axis: axis,
          maxRange: maxRange,
          score: maxRange * Math.sqrt(total)
        };
      }

      const boxes = [makeBox(buckets)];
      while (boxes.length < 256) {
        let bestIdx = -1;
        let bestScore = -1;
        for (let i = 0; i < boxes.length; i++) {
          const bx = boxes[i];
          if (bx.items.length > 1 && bx.maxRange > 0 && bx.score > bestScore) {
            bestScore = bx.score;
            bestIdx = i;
          }
        }
        if (bestIdx === -1) break;

        const box = boxes[bestIdx];
        const items = box.items;
        if (box.axis === 0) items.sort((a, b) => a.r - b.r);
        else if (box.axis === 1) items.sort((a, b) => a.g - b.g);
        else items.sort((a, b) => a.b - b.b);

        const half = box.total / 2;
        let acc = 0;
        let split = 1;
        for (let i = 0; i < items.length - 1; i++) {
          acc += items[i].count;
          if (acc >= half) {
            split = i + 1;
            break;
          }
        }

        const left = items.slice(0, split);
        const right = items.slice(split);
        boxes[bestIdx] = makeBox(left);
        boxes.push(makeBox(right));
      }

      // Build 256-entry RGB palette (768 bytes) and direct 5-bit lookup table
      const palette = new Uint8Array(768);
      for (let i = 0; i < boxes.length; i++) {
        const items = boxes[i].items;
        let sumR = 0, sumG = 0, sumB = 0, sumC = 0;
        for (let j = 0; j < items.length; j++) {
          const k = items[j].key;
          sumR += histR[k];
          sumG += histG[k];
          sumB += histB[k];
          sumC += histCounts[k];
          colorLut[k] = i;
        }
        if (sumC > 0) {
          palette[i * 3] = Math.round(sumR / sumC);
          palette[i * 3 + 1] = Math.round(sumG / sumC);
          palette[i * 3 + 2] = Math.round(sumB / sumC);
        }
      }

      // Map every pixel to palette index
      const indices = new Uint8Array(pixelCount);
      for (let i = 0, p = 0; i < pixelCount; i++, p += 4) {
        const key = ((rgba[p] >> 3) << 10) | ((rgba[p + 1] >> 3) << 5) | (rgba[p + 2] >> 3);
        indices[i] = colorLut[key];
      }

      return { palette, indices };
    }

    // LZW Encoder for 8-bit indexed pixel data (minCodeSize = 8)
    const TABLE_SIZE = 5003;
    const hashKeys = new Int32Array(TABLE_SIZE);
    const hashVals = new Int16Array(TABLE_SIZE);
    const subBlock = new Uint8Array(256);

    function writeLzwData(indices) {
      const minCodeSize = 8;
      const clearCode = 1 << minCodeSize; // 256
      const eoiCode = clearCode + 1;      // 257

      writeByte(minCodeSize);

      let subLen = 0;
      let bitBuf = 0;
      let bitCount = 0;

      function flushSubBlock() {
        if (subLen > 0) {
          ensure(1 + subLen);
          buffer[pos++] = subLen;
          buffer.set(subBlock.subarray(0, subLen), pos);
          pos += subLen;
          subLen = 0;
        }
      }

      function emitCode(code, codeSize) {
        bitBuf |= (code << bitCount);
        bitCount += codeSize;
        while (bitCount >= 8) {
          subBlock[subLen++] = bitBuf & 0xff;
          if (subLen === 255) flushSubBlock();
          bitBuf >>>= 8;
          bitCount -= 8;
        }
      }

      hashKeys.fill(-1);
      let codeSize = minCodeSize + 1; // 9
      let nextCode = eoiCode + 1;     // 258
      let maxCodeLimit = 1 << codeSize; // 512

      emitCode(clearCode, codeSize);

      let prefix = indices[0];
      const len = indices.length;

      for (let i = 1; i < len; i++) {
        const k = indices[i];
        const fcode = (prefix << 8) | k;
        let h = ((k << 4) ^ prefix) % TABLE_SIZE;
        if (h < 0) h += TABLE_SIZE;

        let found = false;
        if (hashKeys[h] === fcode) {
          prefix = hashVals[h];
          found = true;
        } else if (hashKeys[h] !== -1) {
          const disp = h === 0 ? 1 : TABLE_SIZE - h;
          while (true) {
            h -= disp;
            if (h < 0) h += TABLE_SIZE;
            if (hashKeys[h] === fcode) {
              prefix = hashVals[h];
              found = true;
              break;
            }
            if (hashKeys[h] === -1) break;
          }
        }

        if (!found) {
          emitCode(prefix, codeSize);
          prefix = k;

          if (nextCode < 4096) {
            hashKeys[h] = fcode;
            hashVals[h] = nextCode++;
            if (nextCode > maxCodeLimit && codeSize < 12) {
              codeSize++;
              maxCodeLimit = 1 << codeSize;
            }
          } else {
            emitCode(clearCode, codeSize);
            hashKeys.fill(-1);
            codeSize = minCodeSize + 1;
            nextCode = eoiCode + 1;
            maxCodeLimit = 1 << codeSize;
          }
        }
      }

      emitCode(prefix, codeSize);
      emitCode(eoiCode, codeSize);

      if (bitCount > 0) {
        subBlock[subLen++] = bitBuf & 0xff;
      }
      flushSubBlock();
      writeByte(0x00); // Block terminator
    }

    // 1. GIF89a Header
    writeString('GIF89a');

    // 2. Logical Screen Descriptor (no Global Color Table; each frame carries a 256-color LCT)
    writeShort(width);
    writeShort(height);
    writeByte(0x70); // GCT=0, ColorRes=7 (8 bits), Sort=0, GCTSize=0
    writeByte(0x00); // Background color index
    writeByte(0x00); // Pixel aspect ratio

    // 3. NETSCAPE2.0 Infinite Loop Application Extension
    writeBytes([
      0x21, 0xff, 0x0b,
      0x4e, 0x45, 0x54, 0x53, 0x43, 0x41, 0x50, 0x45, 0x32, 0x2e, 0x30,
      0x03, 0x01, 0x00, 0x00, 0x00
    ]);

    const pixelCount = width * height;

    // 4. Write all frames
    for (let f = 0; f < frames.length; f++) {
      const rgba = frames[f];
      const { palette, indices } = quantizeFrame(rgba, pixelCount);

      // Graphic Control Extension
      writeBytes([0x21, 0xf9, 0x04, 0x04]);
      writeShort(delayCs);
      writeBytes([0x00, 0x00]);

      // Image Descriptor with 256-color Local Color Table (0x87)
      writeByte(0x2c);
      writeShort(0);
      writeShort(0);
      writeShort(width);
      writeShort(height);
      writeByte(0x87);

      // Local Color Table (768 bytes)
      writeBytes(palette);

      // LZW Compressed Image Data
      writeLzwData(indices);

      if (onProgress) {
        onProgress((f + 1) / frames.length);
      }
    }

    // 5. GIF Trailer
    writeByte(0x3b);

    return buffer.subarray(0, pos);
  }

  // Expose encoder for testing if needed
  window.__encodeGifFrames = encodeGifFrames;

  const GifRecorder = {
    isRecording: false,
    isEncoding: false,
    fps: 12,
    maxDurationSec: 10,
    targetWidth: 480,
    width: 480,
    height: 270,
    frames: [],
    lastCaptureTime: 0,
    startTime: 0,
    offscreenCanvas: null,
    offscreenCtx: null,
    lastBlobUrl: null,
    lastFilename: 'masmorra_gameplay.gif',

    init() {
      this.offscreenCanvas = document.createElement('canvas');
      this.offscreenCtx = this.offscreenCanvas.getContext('2d', { willReadFrequently: true });
      this.bindUI();
    },

    bindUI() {
      const btn = document.getElementById('gif-record-btn');
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggle();
        });
      }

      const closeBtn = document.getElementById('btn-close-gif-modal');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => this.closePreview());
      }

      const downloadBtn = document.getElementById('btn-download-gif');
      if (downloadBtn) {
        downloadBtn.addEventListener('click', () => this.triggerDownload());
      }

      const recordAgainBtn = document.getElementById('btn-record-again-gif');
      if (recordAgainBtn) {
        recordAgainBtn.addEventListener('click', () => {
          this.closePreview();
          this.start();
        });
      }
    },

    toggle() {
      if (this.isEncoding) {
        if (window.ShowBanner) window.ShowBanner('⏳ Aguarde o GIF terminar de ser gerado...');
        return;
      }
      if (this.isRecording) {
        this.stop();
      } else {
        this.start();
      }
    },

    start() {
      if (this.isRecording || this.isEncoding) return;

      const gameCanvas = document.getElementById('game-canvas');
      if (!gameCanvas) return;

      const aspect = (gameCanvas.clientWidth || window.innerWidth) / Math.max(1, gameCanvas.clientHeight || window.innerHeight);
      this.width = this.targetWidth;
      this.height = Math.max(160, Math.round((this.width / aspect) / 2) * 2);

      this.offscreenCanvas.width = this.width;
      this.offscreenCanvas.height = this.height;

      this.frames = [];
      this.isRecording = true;
      this.startTime = performance.now();
      this.lastCaptureTime = 0;

      // Close pause menu if user clicked record from pause
      const pauseModal = document.getElementById('screen-pause');
      if (pauseModal && pauseModal.classList.contains('active')) {
        if (window.DungeonGameInstance) {
          window.DungeonGameInstance.resumeGame();
        }
      }

      this.updateHUDState();
      if (window.ShowBanner) {
        window.ShowBanner('🔴 Gravando GIF! Pressione [G] ou clique no botão para parar (máx. 10s)');
      }
    },

    captureFrame(webglCanvas) {
      if (!this.isRecording || !webglCanvas) return;

      const now = performance.now();
      const intervalMs = 1000 / this.fps;
      if (now - this.lastCaptureTime < intervalMs) return;
      this.lastCaptureTime = now;

      // Draw current WebGL frame into offscreen 2D canvas
      this.offscreenCtx.drawImage(webglCanvas, 0, 0, this.width, this.height);
      const imgData = this.offscreenCtx.getImageData(0, 0, this.width, this.height);
      // Copy pixel buffer so it can be transferred to the Worker safely
      this.frames.push(new Uint8Array(imgData.data.buffer.slice(0)));

      const elapsedSec = (now - this.startTime) / 1000;
      this.updateTimerDisplay(elapsedSec);

      if (elapsedSec >= this.maxDurationSec || this.frames.length >= this.fps * this.maxDurationSec) {
        this.stop();
      }
    },

    stop() {
      if (!this.isRecording) return;
      this.isRecording = false;

      if (this.frames.length < 2) {
        this.frames = [];
        this.updateHUDState();
        if (window.ShowBanner) window.ShowBanner('⚠️ Gravação muito curta para gerar GIF.');
        return;
      }

      this.isEncoding = true;
      this.updateHUDState();
      if (window.ShowBanner) {
        window.ShowBanner(`⏳ Gerando GIF com ${this.frames.length} quadros...`);
      }

      const framesToEncode = this.frames;
      this.frames = [];
      const delayCs = Math.max(4, Math.round(100 / this.fps));
      const w = this.width;
      const h = this.height;

      this.encodeInWorker(framesToEncode, w, h, delayCs);
    },

    encodeInWorker(frames, width, height, delayCs) {
      try {
        const workerSource = `
          const encodeGifFrames = ${encodeGifFrames.toString()};
          self.onmessage = function(e) {
            const { frames, width, height, delayCs } = e.data;
            const gifBytes = encodeGifFrames(frames, width, height, delayCs, function(progress) {
              self.postMessage({ type: 'progress', progress: progress });
            });
            const out = new Uint8Array(gifBytes);
            self.postMessage({ type: 'done', buffer: out.buffer }, [out.buffer]);
          };
        `;
        const workerBlob = new Blob([workerSource], { type: 'application/javascript' });
        const workerUrl = URL.createObjectURL(workerBlob);
        const worker = new Worker(workerUrl);

        worker.onmessage = (e) => {
          if (e.data.type === 'progress') {
            this.updateEncodingProgress(e.data.progress);
          } else if (e.data.type === 'done') {
            worker.terminate();
            URL.revokeObjectURL(workerUrl);
            this.onEncodeComplete(new Uint8Array(e.data.buffer), frames.length);
          }
        };

        worker.onerror = () => {
          worker.terminate();
          URL.revokeObjectURL(workerUrl);
          // Fallback to main thread
          const gifBytes = encodeGifFrames(frames, width, height, delayCs);
          this.onEncodeComplete(gifBytes, frames.length);
        };

        const transferables = frames.map(f => f.buffer);
        worker.postMessage({ frames, width, height, delayCs }, transferables);
      } catch (err) {
        // Fallback to main thread
        setTimeout(() => {
          const gifBytes = encodeGifFrames(frames, width, height, delayCs);
          this.onEncodeComplete(gifBytes, frames.length);
        }, 50);
      }
    },

    onEncodeComplete(gifBytes, frameCount) {
      this.isEncoding = false;
      this.updateHUDState();

      if (this.lastBlobUrl) {
        URL.revokeObjectURL(this.lastBlobUrl);
      }

      const blob = new Blob([gifBytes], { type: 'image/gif' });
      this.lastBlobUrl = URL.createObjectURL(blob);

      const now = new Date();
      const stamp = `${now.getHours().toString().padStart(2, '0')}h${now.getMinutes().toString().padStart(2, '0')}m${now.getSeconds().toString().padStart(2, '0')}s`;
      const floor = window.GameCurrentFloor || 1;
      this.lastFilename = `masmorra_andar${floor}_${stamp}.gif`;

      // Show preview modal & auto-download
      this.openPreview(blob.size, frameCount);
      this.triggerDownload();

      if (window.AudioSys) window.AudioSys.playVictory();
      if (window.ShowBanner) window.ShowBanner('✅ GIF pronto e baixado com sucesso!');
    },

    triggerDownload() {
      if (!this.lastBlobUrl) return;
      const a = document.createElement('a');
      a.href = this.lastBlobUrl;
      a.download = this.lastFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },

    openPreview(sizeBytes, frameCount) {
      if (document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (e) {}
      }

      const modal = document.getElementById('screen-gif-preview');
      const img = document.getElementById('gif-preview-img');
      const meta = document.getElementById('gif-preview-meta');

      if (img && this.lastBlobUrl) {
        img.src = this.lastBlobUrl;
      }
      if (meta) {
        const sizeKb = (sizeBytes / 1024).toFixed(0);
        const sizeLabel = sizeBytes >= 1024 * 1024
          ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`
          : `${sizeKb} KB`;
        const secs = (frameCount / this.fps).toFixed(1);
        meta.innerText = `🎬 ${frameCount} quadros (${secs}s) • 📐 ${this.width}x${this.height} • 📦 ${sizeLabel}`;
      }
      if (modal) {
        modal.classList.add('active');
        modal.style.display = 'flex';
        modal.style.opacity = '1';
        modal.style.pointerEvents = 'auto';
      }
    },

    closePreview() {
      const modal = document.getElementById('screen-gif-preview');
      if (modal) {
        modal.classList.remove('active');
        modal.style.display = 'none';
        modal.style.opacity = '0';
        modal.style.pointerEvents = 'none';
      }
      const canvas = document.getElementById('game-canvas');
      if (
        canvas &&
        window.GameActive &&
        !document.getElementById('screen-settings').classList.contains('active') &&
        !document.getElementById('screen-pause').classList.contains('active') &&
        !document.getElementById('screen-start').classList.contains('active') &&
        (!window.InventorySys || !window.InventorySys.isOpen)
      ) {
        try { canvas.requestPointerLock(); } catch (e) {}
      }
    },

    updateTimerDisplay(elapsedSec) {
      const secStr = Math.min(this.maxDurationSec, elapsedSec).toFixed(1);
      const btn = document.getElementById('gif-record-btn');
      if (btn && this.isRecording) {
        btn.innerHTML = `⏹️ Parar GIF (${secStr}s)`;
      }
      const indicator = document.getElementById('gif-rec-indicator');
      if (indicator) {
        indicator.innerHTML = `<span class="rec-dot"></span> GRAVANDO GIF • ${secStr}s / ${this.maxDurationSec}s <small>[G para parar]</small>`;
      }
    },

    updateEncodingProgress(progress) {
      const pct = Math.round(progress * 100);
      const btn = document.getElementById('gif-record-btn');
      if (btn && this.isEncoding) {
        btn.innerHTML = `⏳ Gerando GIF... ${pct}%`;
      }
      const indicator = document.getElementById('gif-rec-indicator');
      if (indicator) {
        indicator.innerHTML = `⏳ PROCESSANDO GIF... ${pct}%`;
      }
    },

    updateHUDState() {
      const btn = document.getElementById('gif-record-btn');
      const indicator = document.getElementById('gif-rec-indicator');

      if (btn) {
        btn.classList.remove('recording', 'encoding');
        if (this.isRecording) {
          btn.classList.add('recording');
          btn.innerHTML = '⏹️ Parar GIF (0.0s)';
        } else if (this.isEncoding) {
          btn.classList.add('encoding');
          btn.innerHTML = '⏳ Gerando GIF... 0%';
        } else {
          btn.innerHTML = '🎬 Gravar GIF [G]';
        }
      }

      if (indicator) {
        indicator.classList.remove('show', 'encoding');
        if (this.isRecording) {
          indicator.classList.add('show');
          indicator.innerHTML = `<span class="rec-dot"></span> GRAVANDO GIF • 0.0s / ${this.maxDurationSec}s <small>[G para parar]</small>`;
        } else if (this.isEncoding) {
          indicator.classList.add('show', 'encoding');
          indicator.innerHTML = '⏳ PROCESSANDO GIF... 0%';
        }
      }
    }
  };

  window.GifRecorder = GifRecorder;

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => GifRecorder.init());
  } else {
    GifRecorder.init();
  }
})();
