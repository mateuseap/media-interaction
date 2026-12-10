// Trains the doodle classifier on QuickDraw samples and exports raw weights for the in-browser forward pass.
import tf from '@tensorflow/tfjs-node';
import { readFileSync, writeFileSync } from 'node:fs';
import { rasterizar } from '../src/raster.ts';
const CLASSES = readFileSync(new URL('./classes.txt', import.meta.url), 'utf8').trim().split('\n');
const POR = +(process.env.POR || 3600), VAL = 300, EPOCAS = +(process.env.EPOCAS || 7);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// Small random rotation/scale/shear, and sometimes only the first strokes (the game guesses while you draw).
function variar(d, forte) {
  let tr = d; if (forte && d.length > 2 && rnd() < 0.3) tr = d.slice(0, Math.max(2, Math.ceil(d.length * (0.55 + rnd() * 0.4))));
  if (!forte) return tr;
  const a = (rnd() - 0.5) * 0.35, sx = 0.85 + rnd() * 0.3, sy = 0.85 + rnd() * 0.3, c = Math.cos(a), s = Math.sin(a);
  return tr.map(([xs, ys]) => [xs.map((x, i) => (x * c - ys[i] * s) * sx), xs.map((x, i) => (x * s + ys[i] * c) * sy)]);
}
const tr = [], va = [];
CLASSES.forEach((c, k) => {
  const linhas = readFileSync(`${new URL('./data/', import.meta.url).pathname}${c.replace(/ /g, '_')}.ndjson`, 'utf8').split('\n').filter(Boolean);
  let n = 0; for (const l of linhas) { let o; try { o = JSON.parse(l); } catch { continue; } if (!o.recognized) continue; (n < VAL ? va : tr).push([o.drawing, k]); if (++n >= POR + VAL) break; }
  process.stdout.write(`${c}:${n} `);
});
console.log(`\ntrain ${tr.length} val ${va.length}`);
const embaralha = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function lote(itens, forte) {
  const x = new Float32Array(itens.length * 784), y = new Float32Array(itens.length * CLASSES.length);
  itens.forEach(([d, k], i) => { x.set(rasterizar(variar(d, forte)), i * 784); y[i * CLASSES.length + k] = 1; });
  return [tf.tensor4d(x, [itens.length, 28, 28, 1]), tf.tensor2d(y, [itens.length, CLASSES.length])];
}
const m = tf.sequential();
m.add(tf.layers.conv2d({ inputShape: [28, 28, 1], filters: 16, kernelSize: 3, padding: 'same', activation: 'relu' }));
m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
m.add(tf.layers.conv2d({ filters: 32, kernelSize: 3, padding: 'same', activation: 'relu' }));
m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
m.add(tf.layers.conv2d({ filters: 64, kernelSize: 3, padding: 'same', activation: 'relu' }));
m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
m.add(tf.layers.flatten());
m.add(tf.layers.dense({ units: 128, activation: 'relu' }));
m.add(tf.layers.dropout({ rate: 0.3 }));
m.add(tf.layers.dense({ units: CLASSES.length, activation: 'softmax' }));
m.compile({ optimizer: tf.train.adam(0.002), loss: 'categoricalCrossentropy', metrics: ['accuracy'] });
const [xv, yv] = lote(va, false);
for (let e = 0; e < EPOCAS; e++) {
  if (e === EPOCAS - 2) m.compile({ optimizer: tf.train.adam(0.0005), loss: 'categoricalCrossentropy', metrics: ['accuracy'] });
  embaralha(tr); const t0 = Date.now();
  for (let i = 0; i < tr.length; i += 8192) { const [x, y] = lote(tr.slice(i, i + 8192), true); await m.fit(x, y, { batchSize: 128, epochs: 1, verbose: 0 }); x.dispose(); y.dispose(); }
  const [, acc] = m.evaluate(xv, yv, { batchSize: 512 }); console.log(`epoca ${e + 1} val_acc ${(await acc.data())[0].toFixed(3)} (${Math.round((Date.now() - t0) / 1000)}s)`);
}
// Raw float32 weights, in layer order, for src/modelo.ts.
const ws = m.getWeights(), shapes = ws.map((w) => w.shape), total = ws.reduce((a, w) => a + w.size, 0), buf = new Float32Array(total);
let o = 0; for (const w of ws) { buf.set(w.dataSync(), o); o += w.size; }
writeFileSync('pesos.bin', Buffer.from(buf.buffer)); writeFileSync('pesos.json', JSON.stringify({ classes: CLASSES, shapes }));
// Reference outputs to check the hand-written forward pass.
const ref = va.slice(0, 20).map(([d, k]) => ({ k, tracos: d, p: Array.from(m.predict(tf.tensor4d(rasterizar(d), [1, 28, 28, 1])).dataSync()) }));
writeFileSync('ref.json', JSON.stringify(ref)); console.log('params', total);
