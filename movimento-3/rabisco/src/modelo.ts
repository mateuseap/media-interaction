// The doodle classifier's forward pass, written by hand: three 3x3 conv + max-pool blocks and two
// dense layers. About 100k weights and a few million multiply-adds, so it runs on any phone without
// WebGPU or a deep-learning library.
export type Modelo = { classes: string[]; camadas: Float32Array[]; shapes: number[][] };

export function criar(classes: string[], shapes: number[][], bruto: ArrayBuffer): Modelo {
  const tudo = new Float32Array(bruto), camadas: Float32Array[] = []; let o = 0;
  for (const s of shapes) { const n = s.reduce((a, b) => a * b, 1); camadas.push(tudo.subarray(o, o + n)); o += n; }
  if (o !== tudo.length) throw new Error('pesos com tamanho inesperado');
  return { classes, camadas, shapes };
}
export async function carregar(base: string): Promise<Modelo> {
  const [meta, bin] = await Promise.all([fetch(`${base}/pesos.json`).then((r) => r.json()), fetch(`${base}/pesos.bin`).then((r) => r.arrayBuffer())]);
  return criar(meta.classes, meta.shapes, bin);
}

// "same" 3x3 convolution + ReLU, channels-last (HWC), kernel [kh][kw][cin][cout] like TF.js.
function conv(x: Float32Array, h: number, w: number, ci: number, k: Float32Array, b: Float32Array, co: number) {
  const y = new Float32Array(h * w * co);
  for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) {
    const yo = (i * w + j) * co;
    for (let c = 0; c < co; c++) y[yo + c] = b[c];
    for (let di = 0; di < 3; di++) { const ii = i + di - 1; if (ii < 0 || ii >= h) continue;
      for (let dj = 0; dj < 3; dj++) { const jj = j + dj - 1; if (jj < 0 || jj >= w) continue;
        const xo = (ii * w + jj) * ci, ko = (di * 3 + dj) * ci * co;
        for (let a = 0; a < ci; a++) { const v = x[xo + a]; if (v === 0) continue; const kk = ko + a * co; for (let c = 0; c < co; c++) y[yo + c] += v * k[kk + c]; } } }
    for (let c = 0; c < co; c++) if (y[yo + c] < 0) y[yo + c] = 0;
  }
  return y;
}
function pool(x: Float32Array, h: number, w: number, c: number) {
  const ho = Math.floor(h / 2), wo = Math.floor(w / 2), y = new Float32Array(ho * wo * c);
  for (let i = 0; i < ho; i++) for (let j = 0; j < wo; j++) for (let a = 0; a < c; a++) {
    const p = (r: number, s: number) => x[((2 * i + r) * w + 2 * j + s) * c + a];
    y[(i * wo + j) * c + a] = Math.max(p(0, 0), p(0, 1), p(1, 0), p(1, 1));
  }
  return [y, ho, wo] as const;
}
function densa(x: Float32Array, k: Float32Array, b: Float32Array, n: number, relu: boolean) {
  const y = Float32Array.from(b), m = x.length;
  for (let i = 0; i < m; i++) { const v = x[i]; if (v === 0) continue; const o = i * n; for (let j = 0; j < n; j++) y[j] += v * k[o + j]; }
  if (relu) for (let j = 0; j < n; j++) if (y[j] < 0) y[j] = 0;
  return y;
}
export function prever(m: Modelo, img: Float32Array): Float32Array {
  const L = m.camadas, S = m.shapes; let x: Float32Array = img, h = 28, w = 28, c = 1;
  for (let bloco = 0; bloco < 3; bloco++) { const co = S[bloco * 2][3]; x = conv(x, h, w, c, L[bloco * 2], L[bloco * 2 + 1], co); c = co; [x, h, w] = pool(x, h, w, c); }
  x = densa(x, L[6], L[7], S[6][1], true);
  const z = densa(x, L[8], L[9], S[8][1], false), mx = Math.max(...z); let soma = 0;
  for (let j = 0; j < z.length; j++) { z[j] = Math.exp(z[j] - mx); soma += z[j]; }
  for (let j = 0; j < z.length; j++) z[j] /= soma;
  return z;
}
export function top(m: Modelo, p: Float32Array, n = 3) {
  return [...p].map((v, i) => ({ c: m.classes[i], p: v })).sort((a, b) => b.p - a.p).slice(0, n);
}
