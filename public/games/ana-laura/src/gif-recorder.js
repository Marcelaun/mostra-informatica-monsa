window.Parkour = window.Parkour || {};

window.Parkour.GifRecorder = (() => {
  // Build 256-color RGB palette (6x7x6 color cube = 252 + 4 grays)
  const PALETTE = new Uint8Array(256 * 3);
  (() => {
    let idx = 0;
    for (let r = 0; r < 6; r++) {
      for (let g = 0; g < 7; g++) {
        for (let b = 0; b < 6; b++) {
          PALETTE[idx * 3] = Math.round((r * 255) / 5);
          PALETTE[idx * 3 + 1] = Math.round((g * 255) / 6);
          PALETTE[idx * 3 + 2] = Math.round((b * 255) / 5);
          idx++;
        }
      }
    }
    const grays = [40, 96, 160, 220];
    for (const v of grays) {
      PALETTE[idx * 3] = v;
      PALETTE[idx * 3 + 1] = v;
      PALETTE[idx * 3 + 2] = v;
      idx++;
    }
  })();

  const BAYER2 = [
    [-0.375, 0.125],
    [0.375, -0.125],
  ];

  function quantizeRGBA(rgba, width, height) {
    const out = new Uint8Array(width * height);
    let p = 0;
    for (let y = 0; y < height; y++) {
      const bRow = BAYER2[y & 1];
      for (let x = 0; x < width; x++) {
        const d = bRow[x & 1] * 32;
        const r = Math.max(0, Math.min(255, rgba[p] + d));
        const g = Math.max(0, Math.min(255, rgba[p + 1] + d));
        const b = Math.max(0, Math.min(255, rgba[p + 2] + d));
        const ri = Math.round((r * 5) / 255);
        const gi = Math.round((g * 6) / 255);
        const bi = Math.round((b * 5) / 255);
        out[y * width + x] = ri * 42 + gi * 6 + bi;
        p += 4;
      }
    }
    return out;
  }

  function lzwEncode(indices) {
    const minCodeSize = 8;
    const clearCode = 1 << minCodeSize; // 256
    const eoiCode = clearCode + 1;      // 257

    const HASH_SIZE = 8192;
    const hashKeys = new Int32Array(HASH_SIZE).fill(-1);
    const hashVals = new Int16Array(HASH_SIZE);

    const out = [];
    let subBlock = [];
    let bitBuf = 0;
    let bitCount = 0;

    function flushSubBlock() {
      if (subBlock.length > 0) {
        out.push(subBlock.length);
        for (let i = 0; i < subBlock.length; i++) out.push(subBlock[i]);
        subBlock = [];
      }
    }

    function emit(code, size) {
      bitBuf |= code << bitCount;
      bitCount += size;
      while (bitCount >= 8) {
        subBlock.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitCount -= 8;
        if (subBlock.length === 255) flushSubBlock();
      }
    }

    let codeSize = minCodeSize + 1;
    let nextCode = eoiCode + 1;

    emit(clearCode, codeSize);

    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      let slot = ((key * 2654435761) >>> 19) & (HASH_SIZE - 1);
      let found = -1;

      while (hashKeys[slot] !== -1) {
        if (hashKeys[slot] === key) {
          found = hashVals[slot];
          break;
        }
        slot = (slot + 1) & (HASH_SIZE - 1);
      }

      if (found !== -1) {
        prefix = found;
      } else {
        emit(prefix, codeSize);
        if (nextCode < 4096) {
          hashKeys[slot] = key;
          hashVals[slot] = nextCode;
          nextCode++;
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          emit(clearCode, codeSize);
          hashKeys.fill(-1);
          nextCode = eoiCode + 1;
          codeSize = minCodeSize + 1;
        }
        prefix = k;
      }
    }

    emit(prefix, codeSize);
    emit(eoiCode, codeSize);
    if (bitCount > 0) {
      subBlock.push(bitBuf & 0xff);
    }
    flushSubBlock();
    out.push(0x00); // Block terminator
    return out;
  }

  function encodeGIF(frames, width, height, delayCs = 8) {
    const bytes = [];
    const pushStr = (s) => { for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i)); };
    const pushU16 = (v) => { bytes.push(v & 0xff, (v >> 8) & 0xff); };

    // Header
    pushStr('GIF89a');

    // Logical Screen Descriptor
    pushU16(width);
    pushU16(height);
    bytes.push(0xf7, 0x00, 0x00); // Global color table (256 colors)

    // Global Color Table
    for (let i = 0; i < PALETTE.length; i++) bytes.push(PALETTE[i]);

    // Netscape looping extension
    bytes.push(0x21, 0xff, 0x0b);
    pushStr('NETSCAPE2.0');
    bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

    // Frames
    for (const frameIndices of frames) {
      // Graphic Control Extension
      bytes.push(0x21, 0xf9, 0x04, 0x00);
      pushU16(delayCs);
      bytes.push(0x00, 0x00);

      // Image Descriptor
      bytes.push(0x2c);
      pushU16(0);
      pushU16(0);
      pushU16(width);
      pushU16(height);
      bytes.push(0x00);

      // LZW Minimum Code Size + Data
      bytes.push(8);
      const lzw = lzwEncode(frameIndices);
      for (let i = 0; i < lzw.length; i++) bytes.push(lzw[i]);
    }

    // Trailer
    bytes.push(0x3b);
    return new Uint8Array(bytes);
  }

  class Recorder {
    constructor(onStatusChange) {
      this.onStatusChange = onStatusChange;
      this.recording = false;
      this.frames = [];
      this.elapsed = 0;
      this.accum = 0;
      this.fps = 12;
      this.maxDuration = 12; // seconds
      this.width = 480;
      this.height = 270;

      this.offCanvas = document.createElement('canvas');
      this.offCtx = this.offCanvas.getContext('2d', { willReadFrequently: true });
    }

    toggle(sourceCanvas) {
      if (this.recording) {
        this.stopAndDownload();
      } else {
        this.start(sourceCanvas);
      }
    }

    start(sourceCanvas) {
      const aspect = sourceCanvas.width / Math.max(1, sourceCanvas.height);
      this.width = 480;
      this.height = Math.max(180, Math.round(this.width / aspect));
      this.offCanvas.width = this.width;
      this.offCanvas.height = this.height;

      this.frames = [];
      this.elapsed = 0;
      this.accum = 1 / this.fps; // capture first frame immediately
      this.recording = true;
      if (this.onStatusChange) this.onStatusChange('recording', 0);
    }

    captureIfDue(sourceCanvas, dt) {
      if (!this.recording) return;
      this.elapsed += dt;
      this.accum += dt;

      const interval = 1 / this.fps;
      if (this.accum >= interval) {
        this.accum -= interval;
        this.offCtx.drawImage(sourceCanvas, 0, 0, this.width, this.height);
        const imgData = this.offCtx.getImageData(0, 0, this.width, this.height);
        this.frames.push(quantizeRGBA(imgData.data, this.width, this.height));
        if (this.onStatusChange) this.onStatusChange('recording', this.elapsed);
      }

      if (this.elapsed >= this.maxDuration) {
        this.stopAndDownload();
      }
    }

    stopAndDownload() {
      if (!this.recording) return;
      this.recording = false;
      if (this.frames.length === 0) {
        if (this.onStatusChange) this.onStatusChange('idle', 0);
        return;
      }

      if (this.onStatusChange) this.onStatusChange('encoding', this.elapsed);

      // Defer encoding 1 tick so HUD updates cleanly
      setTimeout(() => {
        const delayCs = Math.round(100 / this.fps);
        const gifBytes = encodeGIF(this.frames, this.width, this.height, delayCs);
        const blob = new Blob([gifBytes], { type: 'image/gif' });
        const url = URL.createObjectURL(blob);

        const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stride-parkour-${ts}.gif`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);

        this.frames = [];
        if (this.onStatusChange) this.onStatusChange('saved', 0);
      }, 30);
    }
  }

  return { Recorder };
})();
