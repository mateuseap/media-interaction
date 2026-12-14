// Sound effects synthesized with Web Audio: no audio files to download, and they work offline.
// Browsers only allow audio after a tap, so `destravar` runs on the first pointer or key press.
let ctx: AudioContext | null = null;
let mudo = (() => { try { return localStorage.getItem('rabisco_mudo') === '1'; } catch { return false; } })();
export const estaMudo = () => mudo;
export function alternar() { mudo = !mudo; try { localStorage.setItem('rabisco_mudo', mudo ? '1' : '0'); } catch { /* */ } return mudo; }
export function destravar() {
  try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume(); } catch { ctx = null; }
}

// Each note: frequency (Hz), start (s after now), duration (s).
function tocar(notas: [number, number, number?][], tipo: OscillatorType = 'triangle', vol = 0.18) {
  if (mudo || !ctx || ctx.state !== 'running') return;
  const t0 = ctx.currentTime + 0.01;
  for (const [f, ini, dur = 0.14] of notas) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + ini;
    o.type = tipo; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
}
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5;

export const entrar = () => tocar([[C5, 0], [G5, 0.09]]);
export const chegou = () => tocar([[880, 0, 0.05], [1320, 0.05, 0.07]], 'sine', 0.08);
export const comeca = () => tocar([[C5, 0], [E5, 0.1], [G5, 0.2], [C6, 0.3, 0.32]]);
export const tique = (ultimo = false) => tocar([[ultimo ? 1320 : 880, 0, 0.06]], 'square', 0.05);
export const acerto = () => tocar([[G5, 0], [C6, 0.08], [E6, 0.16, 0.4]]);
export const outro = () => tocar([[E6, 0, 0.09]], 'sine', 0.1);
export const fimRodada = () => tocar([[G5, 0], [E5, 0.12], [C5, 0.24, 0.32]]);
export const erro = () => tocar([[220, 0, 0.22], [175, 0.16, 0.3]], 'sawtooth', 0.07);
export const vitoria = () => tocar([[C5, 0], [E5, 0.12], [G5, 0.24], [C6, 0.36, 0.2], [G5, 0.6, 0.12], [C6, 0.72, 0.6]]);
