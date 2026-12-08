/**
 * Perlin / Simplex Noise Generator para geração procedural de terreno
 * 100% autônomo, sem dependências externas.
 */
class PerlinNoise {
  constructor(seed = 1337) {
    this.seed = seed;
    this.p = new Uint8Array(512);
    this.permutation = new Uint8Array(256);
    this.init(seed);
  }

  // Linear congruential generator para permutação determinística
  init(seed) {
    let s = seed;
    for (let i = 0; i < 256; i++) {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      this.permutation[i] = i;
    }
    // Shuffle Fisher-Yates com seed
    for (let i = 255; i > 0; i--) {
      s = (s * 1664525 + 1013904223) & 0xffffffff;
      const j = (s >>> 16) % (i + 1);
      const tmp = this.permutation[i];
      this.permutation[i] = this.permutation[j];
      this.permutation[j] = tmp;
    }
    for (let i = 0; i < 512; i++) {
      this.p[i] = this.permutation[i & 255];
    }
  }

  fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  lerp(t, a, b) {
    return a + t * (b - a);
  }

  grad2d(hash, x, y) {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  noise2D(x, y) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);

    const u = this.fade(xf);
    const v = this.fade(yf);

    const aa = this.p[this.p[X] + Y];
    const ab = this.p[this.p[X] + Y + 1];
    const ba = this.p[this.p[X + 1] + Y];
    const bb = this.p[this.p[X + 1] + Y + 1];

    const x1 = this.lerp(u, this.grad2d(aa, xf, yf), this.grad2d(ba, xf - 1, yf));
    const x2 = this.lerp(u, this.grad2d(ab, xf, yf - 1), this.grad2d(bb, xf - 1, yf - 1));

    return this.lerp(v, x1, x2);
  }

  grad3d(hash, x, y, z) {
    const h = hash & 15;
    const u = h < 8 ? x : y;
    const v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  noise3D(x, y, z) {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;
    const Z = Math.floor(z) & 255;

    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);
    const zf = z - Math.floor(z);

    const u = this.fade(xf);
    const v = this.fade(yf);
    const w = this.fade(zf);

    const A = this.p[X] + Y;
    const AA = this.p[A] + Z;
    const AB = this.p[A + 1] + Z;
    const B = this.p[X + 1] + Y;
    const BA = this.p[B] + Z;
    const BB = this.p[B + 1] + Z;

    return this.lerp(w,
      this.lerp(v,
        this.lerp(u, this.grad3d(this.p[AA], xf, yf, zf), this.grad3d(this.p[BA], xf - 1, yf, zf)),
        this.lerp(u, this.grad3d(this.p[AB], xf, yf - 1, zf), this.grad3d(this.p[BB], xf - 1, yf - 1, zf))
      ),
      this.lerp(v,
        this.lerp(u, this.grad3d(this.p[AA + 1], xf, yf, zf - 1), this.grad3d(this.p[BA + 1], xf - 1, yf, zf - 1)),
        this.lerp(u, this.grad3d(this.p[AB + 1], xf, yf - 1, zf - 1), this.grad3d(this.p[BB + 1], xf - 1, yf - 1, zf - 1))
      )
    );
  }

  // Fractal Brownian Motion (múltiplas oitavas para relevo detalhado)
  fbm2D(x, y, octaves = 4, persistence = 0.5, lacunarity = 2.0) {
    let total = 0;
    let frequency = 1;
    let amplitude = 1;
    let maxValue = 0;

    for (let i = 0; i < octaves; i++) {
      total += this.noise2D(x * frequency, y * frequency) * amplitude;
      maxValue += amplitude;
      amplitude *= persistence;
      frequency *= lacunarity;
    }

    return total / maxValue;
  }
}

window.PerlinNoise = PerlinNoise;
