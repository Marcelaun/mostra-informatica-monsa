/* ==========================================================================
   Fazendinha 3D - In-Game GIF89a Recorder
   Pure JS Median-Cut 256-color quantizer + LZW GIF89a encoder (no dependencies)
   ========================================================================== */

class FarmGifRecorder {
    constructor(options = {}) {
        this.fps = options.fps || 15;
        this.maxDuration = options.maxDuration || 10; // seconds
        this.maxWidth = options.maxWidth || 640;
        this.recording = false;
        this.frames = [];
        this.lastCapture = 0;
        this.startTime = 0;

        this.offCanvas = document.createElement('canvas');
        this.offCtx = this.offCanvas.getContext('2d', { willReadFrequently: true });
    }

    start(sourceCanvas) {
        if (this.recording) return;
        const aspect = sourceCanvas.height / (sourceCanvas.width || 1);
        this.width = Math.min(this.maxWidth, sourceCanvas.width || this.maxWidth);
        this.height = Math.max(2, Math.round(this.width * aspect));
        this.offCanvas.width = this.width;
        this.offCanvas.height = this.height;

        this.frames = [];
        this.recording = true;
        this.startTime = performance.now();
        this.lastCapture = 0;
    }

    captureIfDue(sourceCanvas) {
        if (!this.recording) return false;
        const now = performance.now();
        const elapsedSec = (now - this.startTime) / 1000;
        if (elapsedSec >= this.maxDuration) {
            return 'limit';
        }
        const interval = 1000 / this.fps;
        if (this.lastCapture === 0 || (now - this.lastCapture) >= interval) {
            this.lastCapture = now;
            this.offCtx.drawImage(sourceCanvas, 0, 0, this.width, this.height);
            const img = this.offCtx.getImageData(0, 0, this.width, this.height);
            this.frames.push(img.data);
        }
        return true;
    }

    getElapsedSeconds() {
        if (!this.recording) return 0;
        return Math.min(this.maxDuration, (performance.now() - this.startTime) / 1000);
    }

    stopAndExport() {
        this.recording = false;
        if (!this.frames.length) return null;

        const w = this.width;
        const h = this.height;
        const delayCs = Math.max(2, Math.round(100 / this.fps)); // centiseconds
        const palette = this._buildMedianCutPalette(this.frames, 256);
        const bytes = this._encodeGIF(this.frames, w, h, palette, delayCs);
        this.frames = [];
        return new Blob([bytes], { type: 'image/gif' });
    }

    // ------------------------------------------------------------------
    // Median-Cut Quantization (256 colors across all frames)
    // ------------------------------------------------------------------
    _buildMedianCutPalette(frames, maxColors) {
        const samples = [];
        const targetSamples = 30000;
        const totalPixels = frames.length * this.width * this.height;
        const stride = Math.max(1, Math.floor(totalPixels / targetSamples));

        const step = Math.max(4, stride * 4);
        for (let f = 0; f < frames.length; f++) {
            const data = frames[f];
            for (let i = (f * 4) % step; i < data.length; i += step) {
                samples.push([data[i], data[i + 1], data[i + 2]]);
            }
        }
        if (!samples.length) samples.push([0, 0, 0]);

        const boxes = [samples];
        while (boxes.length < maxColors) {
            let bestIdx = -1;
            let bestRange = -1;
            let bestChannel = 0;

            for (let i = 0; i < boxes.length; i++) {
                const box = boxes[i];
                if (box.length < 2) continue;
                let rMin = 255, rMax = 0, gMin = 255, gMax = 0, bMin = 255, bMax = 0;
                for (let j = 0; j < box.length; j++) {
                    const p = box[j];
                    if (p[0] < rMin) rMin = p[0]; if (p[0] > rMax) rMax = p[0];
                    if (p[1] < gMin) gMin = p[1]; if (p[1] > gMax) gMax = p[1];
                    if (p[2] < bMin) bMin = p[2]; if (p[2] > bMax) bMax = p[2];
                }
                const rr = rMax - rMin, gr = gMax - gMin, br = bMax - bMin;
                const range = Math.max(rr, gr, br);
                if (range > bestRange) {
                    bestRange = range;
                    bestIdx = i;
                    bestChannel = range === rr ? 0 : (range === gr ? 1 : 2);
                }
            }

            if (bestIdx === -1 || bestRange <= 1) break;
            const target = boxes.splice(bestIdx, 1)[0];
            target.sort((a, b) => a[bestChannel] - b[bestChannel]);
            const mid = target.length >> 1;
            boxes.push(target.slice(0, mid), target.slice(mid));
        }

        const palette = new Uint8Array(256 * 3);
        for (let i = 0; i < boxes.length && i < 256; i++) {
            const box = boxes[i];
            let sr = 0, sg = 0, sb = 0;
            for (let j = 0; j < box.length; j++) {
                sr += box[j][0]; sg += box[j][1]; sb += box[j][2];
            }
            const len = box.length || 1;
            palette[i * 3] = Math.round(sr / len);
            palette[i * 3 + 1] = Math.round(sg / len);
            palette[i * 3 + 2] = Math.round(sb / len);
        }
        return palette;
    }

    // ------------------------------------------------------------------
    // GIF89a + LZW Binary Encoder
    // ------------------------------------------------------------------
    _encodeGIF(frames, width, height, palette, delayCs) {
        const out = [];
        const writeByte = b => out.push(b & 0xFF);
        const writeShort = v => { out.push(v & 0xFF, (v >> 8) & 0xFF); };
        const writeStr = s => { for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i)); };

        // Header
        writeStr('GIF89a');

        // Logical Screen Descriptor (256-color Global Color Table)
        writeShort(width);
        writeShort(height);
        writeByte(0xF7); // GCT=1, 8-bit color, 256 entries (2^(7+1))
        writeByte(0);    // Background color index
        writeByte(0);    // Pixel aspect ratio

        // Global Color Table (768 bytes)
        for (let i = 0; i < 768; i++) writeByte(palette[i]);

        // Netscape 2.0 Infinite Loop Extension
        writeByte(0x21); writeByte(0xFF); writeByte(0x0B);
        writeStr('NETSCAPE2.0');
        writeByte(0x03); writeByte(0x01); writeShort(0); writeByte(0x00);

        // 18-bit RGB (6 bits/channel) -> Palette Index Lookup Cache
        const colorCache = new Int16Array(262144).fill(-1);
        const mapColor = (r, g, b) => {
            const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
            let idx = colorCache[key];
            if (idx !== -1) return idx;
            let best = 0, bestD = Infinity;
            for (let i = 0; i < 256; i++) {
                const dr = r - palette[i * 3];
                const dg = g - palette[i * 3 + 1];
                const db = b - palette[i * 3 + 2];
                const d = dr * dr + dg * dg + db * db;
                if (d < bestD) { bestD = d; best = i; if (d === 0) break; }
            }
            colorCache[key] = best;
            return best;
        };

        const pixelCount = width * height;
        const indexed = new Uint8Array(pixelCount);
        const lzwTable = new Int32Array(1 << 20).fill(-1);
        const usedKeys = [];
        const subBlock = new Uint8Array(255);

        for (let f = 0; f < frames.length; f++) {
            const rgba = frames[f];
            for (let p = 0; p < pixelCount; p++) {
                const off = p * 4;
                indexed[p] = mapColor(rgba[off], rgba[off + 1], rgba[off + 2]);
            }

            // Graphic Control Extension
            writeByte(0x21); writeByte(0xF9); writeByte(0x04);
            writeByte(0x04); // Disposal method 1 (do not dispose)
            writeShort(delayCs);
            writeByte(0x00); // Transparent index
            writeByte(0x00); // Block terminator

            // Image Descriptor
            writeByte(0x2C);
            writeShort(0); writeShort(0);
            writeShort(width); writeShort(height);
            writeByte(0x00); // Use GCT, not interlaced

            // LZW Image Data
            const minCodeSize = 8;
            writeByte(minCodeSize);
            const clearCode = 256;
            const eoiCode = 257;
            let nextCode = 258;
            let codeSize = 9;
            let bitBuf = 0;
            let bitCount = 0;
            let subLen = 0;

            const flushSub = () => {
                if (subLen > 0) {
                    writeByte(subLen);
                    for (let i = 0; i < subLen; i++) writeByte(subBlock[i]);
                    subLen = 0;
                }
            };

            const emit = code => {
                bitBuf |= (code << bitCount);
                bitCount += codeSize;
                while (bitCount >= 8) {
                    subBlock[subLen++] = bitBuf & 0xFF;
                    bitBuf >>>= 8;
                    bitCount -= 8;
                    if (subLen === 255) flushSub();
                }
            };

            const resetTable = () => {
                for (let k = 0; k < usedKeys.length; k++) lzwTable[usedKeys[k]] = -1;
                usedKeys.length = 0;
                nextCode = eoiCode + 1;
                codeSize = minCodeSize + 1;
            };

            emit(clearCode);
            let ent = indexed[0];

            for (let p = 1; p < pixelCount; p++) {
                const c = indexed[p];
                const key = (ent << 8) | c;
                const val = lzwTable[key];
                if (val !== -1) {
                    ent = val;
                } else {
                    emit(ent);
                    if (nextCode < 4096) {
                        lzwTable[key] = nextCode++;
                        usedKeys.push(key);
                        if (nextCode > (1 << codeSize) && codeSize < 12) {
                            codeSize++;
                        }
                    } else {
                        emit(clearCode);
                        resetTable();
                    }
                    ent = c;
                }
            }

            emit(ent);
            emit(eoiCode);
            if (bitCount > 0) {
                subBlock[subLen++] = bitBuf & 0xFF;
            }
            flushSub();
            writeByte(0x00); // Image data block terminator
            resetTable();
        }

        // GIF Trailer
        writeByte(0x3B);
        return new Uint8Array(out);
    }
}

window.FarmGifRecorder = FarmGifRecorder;
