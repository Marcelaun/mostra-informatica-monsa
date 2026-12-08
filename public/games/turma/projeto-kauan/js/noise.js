// Perlin / Simplex 2D & 3D Noise Generator for Minecraft Terrain Generation
// Deterministic pseudo-random gradient noise with octaves

export class PerlinNoise {
    constructor(seed = 1337) {
        this.seed = seed;
        this.p = new Uint8Array(512);
        this.permutation = new Uint8Array(256);
        this._initPermutation();
    }

    _initPermutation() {
        let s = this.seed;
        // Linear congruential generator for seed shuffle
        const rnd = () => {
            s = (s * 1664525 + 1013904223) % 4294967296;
            return s / 4294967296;
        };

        for (let i = 0; i < 256; i++) {
            this.permutation[i] = i;
        }
        for (let i = 255; i > 0; i--) {
            const j = Math.floor(rnd() * (i + 1));
            const tmp = this.permutation[i];
            this.permutation[i] = this.permutation[j];
            this.permutation[j] = tmp;
        }
        for (let i = 0; i < 512; i++) {
            this.p[i] = this.permutation[i & 255];
        }
    }

    _fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    _lerp(t, a, b) {
        return a + t * (b - a);
    }

    _grad2(hash, x, y) {
        const h = hash & 7;
        const u = h < 4 ? x : y;
        const v = h < 4 ? y : x;
        return ((h & 1) ? -u : u) + ((h & 2) ? -2.0 * v : 2.0 * v);
    }

    _grad3(hash, x, y, z) {
        const h = hash & 15;
        const u = h < 8 ? x : y;
        const v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
        return ((h & 1) ? -u : u) + ((h & 2) ? -v : v);
    }

    noise2D(x, y) {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;

        x -= Math.floor(x);
        y -= Math.floor(y);

        const u = this._fade(x);
        const v = this._fade(y);

        const A = this.p[X] + Y;
        const B = this.p[X + 1] + Y;

        return this._lerp(
            v,
            this._lerp(u, this._grad2(this.p[A], x, y), this._grad2(this.p[B], x - 1, y)),
            this._lerp(u, this._grad2(this.p[A + 1], x, y - 1), this._grad2(this.p[B + 1], x - 1, y - 1))
        );
    }

    noise3D(x, y, z) {
        const X = Math.floor(x) & 255;
        const Y = Math.floor(y) & 255;
        const Z = Math.floor(z) & 255;

        x -= Math.floor(x);
        y -= Math.floor(y);
        z -= Math.floor(z);

        const u = this._fade(x);
        const v = this._fade(y);
        const w = this._fade(z);

        const A  = this.p[X] + Y;
        const AA = this.p[A] + Z;
        const AB = this.p[A + 1] + Z;
        const B  = this.p[X + 1] + Y;
        const BA = this.p[B] + Z;
        const BB = this.p[B + 1] + Z;

        return this._lerp(
            w,
            this._lerp(
                v,
                this._lerp(u, this._grad3(this.p[AA], x, y, z), this._grad3(this.p[BA], x - 1, y, z)),
                this._lerp(u, this._grad3(this.p[AB], x, y - 1, z), this._grad3(this.p[BB], x - 1, y - 1, z))
            ),
            this._lerp(
                v,
                this._lerp(u, this._grad3(this.p[AA + 1], x, y, z - 1), this._grad3(this.p[BA + 1], x - 1, y, z - 1)),
                this._lerp(u, this._grad3(this.p[AB + 1], x, y - 1, z - 1), this._grad3(this.p[BB + 1], x - 1, y - 1, z - 1))
            )
        );
    }

    // Fractal Brownian Motion (fBm) for organic terrain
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
