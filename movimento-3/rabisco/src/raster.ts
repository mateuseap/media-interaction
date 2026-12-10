// Turns strokes into the 28x28 image the model reads. The same code runs in training (Node) and
// on the phone, so the model sees the same kind of picture in both places.
export type Traco = [number[], number[]]; // [xs, ys], like the QuickDraw "simplified" format
export const LADO = 28;
const SUPER = 4, G = LADO * SUPER, RAIO = 1.35 * SUPER, MARGEM = 2.5;

export function rasterizar(tracos: Traco[]): Float32Array {
  const out = new Float32Array(LADO * LADO);
  const pts = tracos.filter((t) => t[0].length);
  if (!pts.length) return out;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [xs, ys] of pts) for (let i = 0; i < xs.length; i++) { x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); y0 = Math.min(y0, ys[i]); y1 = Math.max(y1, ys[i]); }
  const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), s = ((LADO - 2 * MARGEM) * SUPER) / Math.max(w, h);
  const ox = (G - w * s) / 2, oy = (G - h * s) / 2;
  const grade = new Uint8Array(G * G);
  const ponto = (cx: number, cy: number) => {
    const r = RAIO, r2 = r * r;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(G - 1, Math.ceil(cy + r)); y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(G - 1, Math.ceil(cx + r)); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) grade[y * G + x] = 1;
  };
  for (const [xs, ys] of pts) {
    for (let i = 0; i < xs.length; i++) {
      const ax = ox + (xs[i] - x0) * s, ay = oy + (ys[i] - y0) * s;
      if (i === 0) { ponto(ax, ay); continue; }
      const bx = ox + (xs[i - 1] - x0) * s, by = oy + (ys[i - 1] - y0) * s, n = Math.max(1, Math.ceil(Math.hypot(ax - bx, ay - by) / (RAIO * 0.5)));
      for (let k = 0; k <= n; k++) ponto(bx + ((ax - bx) * k) / n, by + ((ay - by) * k) / n);
    }
  }
  let max = 0;
  for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
    let soma = 0; for (let dy = 0; dy < SUPER; dy++) for (let dx = 0; dx < SUPER; dx++) soma += grade[(y * SUPER + dy) * G + x * SUPER + dx];
    const v = soma / (SUPER * SUPER); out[y * LADO + x] = v; if (v > max) max = v;
  }
  if (max > 0) for (let i = 0; i < out.length; i++) out[i] /= max;
  return out;
}
