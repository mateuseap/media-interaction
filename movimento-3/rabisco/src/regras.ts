// Pure rules of Rabisco: words, stroke simplification, recognition, points and round summaries.
import type { Traco } from './raster';
export const PALAVRAS: Record<string, string> = {
  cat: 'gato', dog: 'cachorro', house: 'casa', tree: 'árvore', sun: 'sol', car: 'carro', fish: 'peixe', flower: 'flor', bicycle: 'bicicleta', airplane: 'avião',
  apple: 'maçã', banana: 'banana', umbrella: 'guarda-chuva', star: 'estrela', moon: 'lua', clock: 'relógio', eye: 'olho', key: 'chave', guitar: 'violão', 'coffee cup': 'xícara',
  pizza: 'pizza', snake: 'cobra', mushroom: 'cogumelo', 'smiley face': 'carinha feliz', cloud: 'nuvem', lightning: 'raio', crown: 'coroa', ladder: 'escada', hat: 'chapéu', shoe: 'sapato',
  bird: 'pássaro', butterfly: 'borboleta', strawberry: 'morango', television: 'televisão', bed: 'cama', book: 'livro', rainbow: 'arco-íris', 'ice cream': 'sorvete', hand: 'mão', skull: 'caveira',
};
export const pt = (c: string) => PALAVRAS[c] ?? c;
export const CONFIANCA = 0.5;

// Ramer–Douglas–Peucker, as in QuickDraw's "simplified" set (epsilon 2 on a 0-255 canvas).
export function simplificar(t: Traco, eps = 2): Traco {
  const [xs, ys] = t; if (xs.length < 3) return [xs.map(Math.round), ys.map(Math.round)];
  const manter = new Uint8Array(xs.length); manter[0] = manter[xs.length - 1] = 1;
  const pilha: [number, number][] = [[0, xs.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop()!; let dm = 0, im = -1;
    const dx = xs[b] - xs[a], dy = ys[b] - ys[a], len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * xs[i] - dx * ys[i] + xs[b] * ys[a] - ys[b] * xs[a]) / len; if (d > dm) { dm = d; im = i; } }
    if (dm > eps && im > 0) { manter[im] = 1; pilha.push([a, im], [im, b]); }
  }
  const ox: number[] = [], oy: number[] = []; for (let i = 0; i < xs.length; i++) if (manter[i]) { ox.push(Math.round(xs[i])); oy.push(Math.round(ys[i])); }
  return [ox, oy];
}
// Keep network messages small and the input clean: at most 60 strokes and 1500 points, values 0-255.
export function sanear(bruto: unknown): Traco[] {
  if (!Array.isArray(bruto)) return [];
  const out: Traco[] = []; let n = 0;
  for (const t of bruto.slice(0, 60)) {
    if (!Array.isArray(t) || !Array.isArray(t[0]) || !Array.isArray(t[1])) continue;
    const m = Math.min(t[0].length, t[1].length, 1500 - n); if (m <= 0) break;
    const c = (v: unknown) => Math.max(0, Math.min(255, Math.round(Number(v) || 0)));
    out.push([t[0].slice(0, m).map(c), t[1].slice(0, m).map(c)]); n += m;
  }
  return out;
}
export const reconheceu = (palpite: { c: string; p: number } | undefined, alvo: string) => !!palpite && palpite.c === alvo && palpite.p >= CONFIANCA;
// Faster recognition scores more. Being first in the room adds a bonus.
export const pontos = (ms: number, totalMs: number, primeiro: boolean) => Math.max(10, Math.round(100 * (1 - ms / totalMs))) + (primeiro ? 20 : 0);
export function escolherPalavras(classes: string[], n: number, rnd = Math.random) {
  const a = [...classes]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n);
}
// Per round: how many the AI recognized, and the median time until it did.
export function resumo(feitos: { ms: number | null }[]) {
  const ok = feitos.filter((f) => f.ms !== null).map((f) => f.ms as number).sort((a, b) => a - b);
  const mediana = ok.length ? (ok.length % 2 ? ok[(ok.length - 1) / 2] : (ok[ok.length / 2 - 1] + ok[ok.length / 2]) / 2) : null;
  return { total: feitos.length, reconhecidos: ok.length, mediana };
}

// Room codes: 5 characters without look-alikes (no i, l, o, 0, 1), about 28 million codes.
const LETRAS = 'abcdefghjkmnpqrstuvwxyz23456789';
export const codigoSala = (rnd = Math.random) => Array.from({ length: 5 }, () => LETRAS[Math.floor(rnd() * LETRAS.length)]).join('');
export const normalizarSala = (x: unknown) => String(x ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24);
// A stable color per player, so the same person keeps the same avatar on every phone.
export const CORES = ['#ff5d8f', '#3a86ff', '#06d6a0', '#ffd23f', '#9b5de5', '#fb5607', '#00bbf9', '#8ac926'];
export function corDe(id: string) { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return CORES[h % CORES.length]; }
// Ranking: points, then hits, then name, so ties always come out in the same order on every phone.
export function classificar(placar: Record<string, { nome: string; pontos: number; acertos: number }>) {
  return Object.entries(placar).map(([id, p]) => ({ id, ...p })).sort((a, b) => b.pontos - a.pontos || b.acertos - a.acertos || a.nome.localeCompare(b.nome));
}
