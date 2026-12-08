// js/gif_recorder.js - Ultra-Fast Zero-Dependency Real GIF89a Recorder (Instant Preview & Download!)
export class GifRecorder {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.width = options.width || 320;
    this.height = options.height || 180;
    this.fps = options.fps || 8;
    this.maxSeconds = options.maxSeconds || 4.5;
    this.fileName = options.fileName || 'minicraft_do_paulo.gif';
    this.onStatusChange = options.onStatusChange || (() => {});

    this.isRecording = false;
    this.frames = [];
    this.captureTimer = 0;
    this.elapsed = 0;

    // Offscreen capture canvas
    this.capCanvas = document.createElement('canvas');
    this.capCanvas.width = this.width;
    this.capCanvas.height = this.height;
    this.capCtx = this.capCanvas.getContext('2d', { willReadFrequently: true });

    // Prebuild 256-color palette (216 RGB 6x6x6 cube + 40 grayscale)
    this.palette = new Uint8Array(256 * 3);
    let p = 0;
    for (let r = 0; r < 6; r++) {
      for (let g = 0; g < 6; g++) {
        for (let b = 0; b < 6; b++) {
          this.palette[p++] = Math.round((r * 255) / 5);
          this.palette[p++] = Math.round((g * 255) / 5);
          this.palette[p++] = Math.round((b * 255) / 5);
        }
      }
    }
    for (let i = 0; i < 40; i++) {
      const v = Math.round((i * 255) / 39);
      this.palette[p++] = v;
      this.palette[p++] = v;
      this.palette[p++] = v;
    }

    this.ensureUI();
  }

  ensureUI() {
    // 1. Top Floating Live Recording Banner (impossible to miss!)
    if (!document.getElementById('gif-rec-banner')) {
      const banner = document.createElement('div');
      banner.id = 'gif-rec-banner';
      banner.style.cssText =
        'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:10001;display:none;' +
        'align-items:center;gap:12px;background:rgba(190,10,30,0.95);border:2px solid #ffeb3b;' +
        'color:#fff;padding:8px 18px;border-radius:30px;font-family:Outfit,sans-serif;font-weight:800;' +
        'font-size:14px;box-shadow:0 4px 24px rgba(255,0,40,0.6);';
      banner.innerHTML = `
        <span id="gif-rec-label">🔴 GRAVANDO GIF... 4.5s</span>
        <button id="gif-rec-stop-btn" style="background:#ffeb3b;color:#000;border:none;border-radius:16px;padding:5px 12px;font-weight:900;cursor:pointer;font-size:12px;">⏹️ PARAR E SALVAR</button>
      `;
      document.body.appendChild(banner);
    }

    // 2. Preview & Download Modal
    if (!document.getElementById('gif-preview-modal')) {
      const modal = document.createElement('div');
      modal.id = 'gif-preview-modal';
      modal.style.cssText =
        'position:fixed;inset:0;z-index:10002;display:none;align-items:center;justify-content:center;' +
        'background:rgba(5,10,22,0.88);backdrop-filter:blur(6px);font-family:Outfit,sans-serif;color:#fff;';
      modal.innerHTML = `
        <div style="background:#141d30;border:3px solid #00e5ff;border-radius:16px;padding:22px;max-width:520px;width:92vw;text-align:center;box-shadow:0 0 36px rgba(0,229,255,0.4);">
          <h2 style="color:#ffd700;margin:0 0 8px;font-size:21px;">🎬 SEU GIF FOI GRAVADO!</h2>
          <p id="gif-preview-info" style="color:#b0bec5;font-size:13px;margin:0 0 12px;">Veja o GIF abaixo e clique no botão verde para baixar!</p>
          <img id="gif-preview-img" alt="GIF Gravado" style="width:100%;border-radius:10px;border:2px solid #263859;background:#000;margin-bottom:16px;image-rendering:auto;" />
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
            <a id="gif-download-link" download="minicraft_do_paulo.gif" style="background:#00e676;color:#000;font-weight:900;text-decoration:none;padding:11px 20px;border-radius:10px;font-size:14px;cursor:pointer;">⬇️ BAIXAR GIF (.gif)</a>
            <button id="gif-close-btn" style="background:#37474f;color:#fff;font-weight:800;border:none;padding:11px 18px;border-radius:10px;font-size:14px;cursor:pointer;">❌ Fechar</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);
      modal.querySelector('#gif-close-btn').addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }

    // Bind stop button cleanly to the active recorder instance
    const stopBtn = document.getElementById('gif-rec-stop-btn');
    if (stopBtn) {
      stopBtn.onclick = () => {
        if (GifRecorder.activeInstance) GifRecorder.activeInstance.stop();
      };
    }
  }

  toggle() {
    if (this.isRecording) this.stop();
    else this.start();
  }

  start() {
    if (this.isRecording) return;
    GifRecorder.activeInstance = this;
    this.frames = [];
    this.captureTimer = 0;
    this.elapsed = 0;
    this.isRecording = true;

    // Immediately capture frame 0 so even short clicks produce a valid GIF!
    this.captureFrame();

    const banner = document.getElementById('gif-rec-banner');
    const label = document.getElementById('gif-rec-label');
    if (banner) banner.style.display = 'flex';
    if (label) label.textContent = `🔴 GRAVANDO GIF... ${this.maxSeconds.toFixed(1)}s`;
    this.onStatusChange(true, 0, this.maxSeconds, false);
  }

  captureIfNeeded(delta) {
    if (!this.isRecording) return;
    const safeDt = Math.min(0.1, Math.max(0.001, delta || 0.016));
    this.elapsed += safeDt;
    this.captureTimer += safeDt;

    const interval = 1 / this.fps;
    if (this.captureTimer >= interval) {
      this.captureTimer -= interval;
      this.captureFrame();
      const left = Math.max(0, this.maxSeconds - this.elapsed).toFixed(1);
      const label = document.getElementById('gif-rec-label');
      if (label) label.textContent = `🔴 GRAVANDO GIF... ${left}s (${this.frames.length} quadros)`;
      this.onStatusChange(true, this.elapsed, this.maxSeconds, false);
    }

    if (this.elapsed >= this.maxSeconds || this.frames.length >= Math.ceil(this.fps * this.maxSeconds)) {
      this.stop();
    }
  }

  captureFrame() {
    if (!this.canvas || this.canvas.width === 0 || this.canvas.height === 0) return;
    try {
      this.capCtx.drawImage(this.canvas, 0, 0, this.width, this.height);
      const imgData = this.capCtx.getImageData(0, 0, this.width, this.height).data;
      const pixels = new Uint8Array(this.width * this.height);

      for (let i = 0, j = 0; i < imgData.length; i += 4, j++) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        const max = r > g ? (r > b ? r : b) : (g > b ? g : b);
        const min = r < g ? (r < b ? r : b) : (g < b ? g : b);
        if (max - min < 10) {
          pixels[j] = 216 + (((r + g + b) * 13) >> 8);
        } else {
          const ri = (r * 5 + 127) / 255 | 0;
          const gi = (g * 5 + 127) / 255 | 0;
          const bi = (b * 5 + 127) / 255 | 0;
          pixels[j] = ri * 36 + gi * 6 + bi;
        }
      }
      this.frames.push(pixels);
    } catch (e) {
      console.error('captureFrame error:', e);
    }
  }

  stop() {
    if (!this.isRecording) return;
    this.isRecording = false;

    const label = document.getElementById('gif-rec-label');
    if (label) label.textContent = '⏳ GERANDO ARQUIVO .GIF...';
    this.onStatusChange(false, this.elapsed, this.maxSeconds, true);

    if (this.frames.length < 2) this.captureFrame();
    const framesToEncode = this.frames.slice();
    this.frames = [];

    setTimeout(() => {
      try {
        const bytes = this.encodeGIF89a(framesToEncode, this.width, this.height, this.fps);
        const blob = new Blob([bytes], { type: 'image/gif' });
        const url = URL.createObjectURL(blob);
        const kb = Math.round(bytes.length / 1024);

        const banner = document.getElementById('gif-rec-banner');
        if (banner) banner.style.display = 'none';

        if (document.pointerLockElement) document.exitPointerLock();

        const modal = document.getElementById('gif-preview-modal');
        const img = document.getElementById('gif-preview-img');
        const link = document.getElementById('gif-download-link');
        const info = document.getElementById('gif-preview-info');
        if (modal && img && link) {
          img.src = url;
          link.href = url;
          link.download = this.fileName;
          if (info) info.textContent = `Pronto! ${framesToEncode.length} quadros (${kb} KB). Clique em BAIXAR GIF!`;
          modal.style.display = 'flex';
        }

        // Also trigger automatic download
        const a = document.createElement('a');
        a.href = url;
        a.download = this.fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();

        this.onStatusChange(false, 0, this.maxSeconds, false);
      } catch (err) {
        console.error('GIF encode error:', err);
        const banner = document.getElementById('gif-rec-banner');
        if (banner) banner.style.display = 'none';
        alert('Erro ao gerar o GIF: ' + err.message);
        this.onStatusChange(false, 0, this.maxSeconds, false);
      }
    }, 40);
  }

  // Fast TypedArray-backed GIF89a LZW Encoder
  encodeGIF89a(frames, width, height, fps) {
    // Dynamic growing Uint8Array writer (10x faster than JS number Array!)
    let buf = new Uint8Array(Math.max(65536, frames.length * width * height));
    let pos = 0;
    const ensure = (n) => {
      if (pos + n <= buf.length) return;
      const next = new Uint8Array(Math.max(buf.length * 2, pos + n + 65536));
      next.set(buf);
      buf = next;
    };
    const writeByte = (b) => { ensure(1); buf[pos++] = b & 0xff; };
    const writeU16 = (v) => { ensure(2); buf[pos++] = v & 0xff; buf[pos++] = (v >> 8) & 0xff; };
    const writeStr = (s) => { ensure(s.length); for (let i = 0; i < s.length; i++) buf[pos++] = s.charCodeAt(i); };

    // 1. Header
    writeStr('GIF89a');
    // 2. Logical Screen Descriptor
    writeU16(width);
    writeU16(height);
    writeByte(0xf7);
    writeByte(0);
    writeByte(0);
    // 3. Global Color Table (768 bytes)
    ensure(this.palette.length);
    buf.set(this.palette, pos);
    pos += this.palette.length;
    // 4. Netscape 2.0 Loop Extension
    writeByte(0x21); writeByte(0xff); writeByte(0x0b);
    writeStr('NETSCAPE2.0');
    writeByte(0x03); writeByte(0x01); writeU16(0); writeByte(0x00);

    const delayCs = Math.max(2, Math.round(100 / fps));

    // Reusable hash table for ultra-fast LZW (size 8192)
    const HSIZE = 8192;
    const hKeys = new Int32Array(HSIZE);
    const hVals = new Int16Array(HSIZE);
    const subBlock = new Uint8Array(255);

    for (const pixels of frames) {
      // Graphic Control Extension
      writeByte(0x21); writeByte(0xf9); writeByte(0x04);
      writeByte(0x00);
      writeU16(delayCs);
      writeByte(0x00);
      writeByte(0x00);

      // Image Descriptor
      writeByte(0x2c);
      writeU16(0); writeU16(0);
      writeU16(width); writeU16(height);
      writeByte(0x00);

      // LZW Data (minCodeSize = 8)
      writeByte(8);

      const CLEAR = 256;
      const EOI = 257;
      let codeSize = 9;
      let nextCode = 258;
      hKeys.fill(-1);

      let subLen = 0;
      let bitBuf = 0;
      let bitCount = 0;

      const flushSub = () => {
        if (subLen > 0) {
          ensure(subLen + 1);
          buf[pos++] = subLen;
          for (let s = 0; s < subLen; s++) buf[pos++] = subBlock[s];
          subLen = 0;
        }
      };

      const emitCode = (code) => {
        bitBuf |= (code << bitCount);
        bitCount += codeSize;
        while (bitCount >= 8) {
          subBlock[subLen++] = bitBuf & 0xff;
          if (subLen === 255) flushSub();
          bitBuf >>= 8;
          bitCount -= 8;
        }
      };

      emitCode(CLEAR);
      let prefix = pixels[0];

      for (let i = 1; i < pixels.length; i++) {
        const k = pixels[i];
        const key = (prefix << 8) | k;
        let slot = ((prefix << 5) ^ k) & (HSIZE - 1);
        let found = -1;
        while (hKeys[slot] !== -1) {
          if (hKeys[slot] === key) { found = hVals[slot]; break; }
          slot = (slot + 1) & (HSIZE - 1);
        }

        if (found !== -1) {
          prefix = found;
        } else {
          emitCode(prefix);
          if (nextCode < 4096) {
            hKeys[slot] = key;
            hVals[slot] = nextCode++;
            if (nextCode > (1 << codeSize) && codeSize < 12) {
              codeSize++;
            }
          } else {
            emitCode(CLEAR);
            hKeys.fill(-1);
            codeSize = 9;
            nextCode = 258;
          }
          prefix = k;
        }
      }

      emitCode(prefix);
      emitCode(EOI);
      if (bitCount > 0) subBlock[subLen++] = bitBuf & 0xff;
      flushSub();
      writeByte(0x00); // Block terminator
    }

    // 6. GIF Trailer
    writeByte(0x3b);
    return buf.subarray(0, pos);
  }
}
GifRecorder.activeInstance = null;
