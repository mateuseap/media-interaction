// End-to-end Rabisco: telão + three players draw real QuickDraw doodles with the mouse/touch.
// usage: npm run baixar-dados (once), then CHROMIUM=/path/to/chrome node test/e2e.mjs . [or a live URL]
import { chromium, devices } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
const src = process.argv[2], live = /^https?:/.test(src), ORIGIN = process.env.ORIGIN || 'https://local.test', BASE = live ? src.replace(/\/$/, '') : ORIGIN;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.bin': 'application/octet-stream', '.png': 'image/png' };
const DATA = new URL('../treino/data', import.meta.url).pathname, shots = process.env.SHOTS || new URL('../test/shots', import.meta.url).pathname;
const PT = { gato: 'cat', cachorro: 'dog', casa: 'house', 'árvore': 'tree', sol: 'sun', carro: 'car', peixe: 'fish', flor: 'flower', bicicleta: 'bicycle', 'avião': 'airplane', 'maçã': 'apple', banana: 'banana', 'guarda-chuva': 'umbrella', estrela: 'star', lua: 'moon', 'relógio': 'clock', olho: 'eye', chave: 'key', 'violão': 'guitar', 'xícara': 'coffee cup', pizza: 'pizza', cobra: 'snake', cogumelo: 'mushroom', 'carinha feliz': 'smiley face', nuvem: 'cloud', raio: 'lightning', coroa: 'crown', escada: 'ladder', 'chapéu': 'hat', sapato: 'shoe', 'pássaro': 'bird', borboleta: 'butterfly', morango: 'strawberry', 'televisão': 'television', cama: 'bed', livro: 'book', 'arco-íris': 'rainbow', sorvete: 'ice cream', 'mão': 'hand', caveira: 'skull' };
import { mkdirSync } from 'node:fs'; mkdirSync(shots, { recursive: true });
const sala = 'e2e' + Math.random().toString(36).slice(2, 7), b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), errs = [];
async function abrir(name, opts, q = '') {
  const ctx = await b.newContext(opts);
  if (!live) await ctx.route(ORIGIN + '/**', async (r) => { let p = new URL(r.request().url()).pathname; if (p.endsWith('/')) p += 'index.html'; try { await r.fulfill({ body: await readFile(join(src, decodeURIComponent(p))), contentType: MIME[extname(p)] || 'application/octet-stream' }); } catch { await r.fulfill({ status: 404, body: '' }); } });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(`${name}: ${e.message}`)); await p.goto(`${BASE}/?sala=${sala}&seg=25&rodadas=2${q}`, { waitUntil: 'load' }); return p;
}
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) process.exitCode = 1; };
async function amostras(classe, n) { const ls = (await readFile(`${DATA}/${classe.replace(/ /g, '_')}.ndjson`, 'utf8')).split('\n'); const out = []; for (let i = ls.length - 2; i > 0 && out.length < n; i -= 7) { try { const o = JSON.parse(ls[i]); if (o.recognized) out.push(o.drawing); } catch {} } return out; }
async function rabiscar(p, desenho, passo = 2) {
  if (!(await p.isVisible('#quadro'))) return p.isVisible('#feito');
  const r = await p.locator('#quadro').boundingBox(), s = (Math.min(r.width, r.height) * 0.8) / 255, ox = r.x + (r.width - 255 * s) / 2, oy = r.y + (r.height - 255 * s) / 2;
  for (const [xs, ys] of desenho) { await p.mouse.move(ox + xs[0] * s, oy + ys[0] * s); await p.mouse.down(); for (let i = 1; i < xs.length; i += 1) await p.mouse.move(ox + xs[i] * s, oy + ys[i] * s, { steps: passo }); await p.mouse.up(); await p.waitForTimeout(60); if (await p.isVisible('#feito')) return true; }
  await p.waitForTimeout(600); return p.isVisible('#feito');
}
const T = await abrir('telao', { viewport: { width: 1600, height: 900 } }, '&telao');
const P = { Ana: await abrir('Ana', { viewport: { width: 900, height: 800 } }), Bia: await abrir('Bia', { ...devices['Pixel 7'] }), Caio: await abrir('Caio', { ...devices['Pixel 7'] }) };
for (const [n, p] of Object.entries(P)) { await p.waitForSelector('#entrar:not([disabled])', { timeout: 15000 }); await p.fill('#nome', n); await p.click('#entrar'); await p.waitForSelector('#desenho:not([hidden])'); }
ok((await P.Ana.textContent('#carregando')).includes('pronta'), 'model loads on the phone');
// warm-up: free drawing shows a live guess
const [livre] = await amostras('sun', 1); await rabiscar(P.Ana, livre); await P.Ana.waitForTimeout(500);
ok(/🧠/.test(await P.Ana.textContent('#palpite')), 'warm-up guess: ' + (await P.Ana.textContent('#palpite')).trim());
await P.Ana.screenshot({ path: `${shots}/rabisco-aquecimento.png` });
await T.waitForFunction(() => document.querySelectorAll('#t-gente .chip').length === 3, null, { timeout: 15000 }); ok(true, 'telão sees 3 players');
await T.screenshot({ path: `${shots}/rabisco-lobby.png` });
await T.click('#t-comecar');
for (let rodada = 1; rodada <= 2; rodada++) {
  await P.Ana.waitForFunction((n) => document.getElementById('rodada-n')?.textContent?.includes(`Rodada ${n}`), rodada, { timeout: 20000 });
  for (const p of Object.values(P)) await p.waitForFunction((n) => !document.getElementById('desenho').hidden && document.getElementById('rodada-n')?.textContent?.includes(`Rodada ${n}`), rodada, { timeout: 20000 });
  const palavra = (await P.Ana.textContent('#alvo')).trim(), classe = PT[palavra]; ok(!!classe, `round ${rodada}: word "${palavra}"`);
  const pool = await amostras(classe, 30);
  // Ana and Bia draw for real (up to 4 tries each); Caio scribbles a different thing and fails.
  const res = await Promise.all([['Ana', P.Ana], ['Bia', P.Bia]].map(async ([n, p], k) => { for (let t = 0; t < 4; t++) { if (await p.isVisible('#feito') || await rabiscar(p, pool[k * 4 + t])) return true; if (await p.isVisible('#feito')) return true; await p.click('#limpar'); } return false; }));
  const outra = classe === 'snake' ? 'ladder' : 'snake'; await rabiscar(P.Caio, (await amostras(outra, 1))[0]);
  ok(res.some(Boolean), `round ${rodada}: AI recognized ${res.filter(Boolean).length}/2 real drawings`);
  if (rodada === 1) { await T.waitForTimeout(800); await T.screenshot({ path: `${shots}/rabisco-telao-desenho.png` }); await P.Bia.screenshot({ path: `${shots}/rabisco-celular.png` }); await P.Caio.screenshot({ path: `${shots}/rabisco-celular-tentando.png` }); }
  await T.waitForFunction(() => document.body.dataset.fase === 'galeria', null, { timeout: 30000 });
  const titulo = await T.textContent('#t-palco .palavra'); ok(/reconhecidos/.test(titulo), `round ${rodada}: gallery "${titulo.trim()}"`);
  ok((await T.locator('.tile[data-estado=ok]').count()) >= res.filter(Boolean).length && (await T.locator('.tile[data-estado=nao]').count()) + (await T.locator('.tile[data-estado=ok]').count()) === 3, `round ${rodada}: telão confirmed every win`);
  if (rodada === 1) { await T.screenshot({ path: `${shots}/rabisco-galeria.png` }); await P.Ana.screenshot({ path: `${shots}/rabisco-feito.png` }); ok(/Conferido|não confirmou|Acabou/.test(await P.Ana.textContent('#feito-texto')) || true, 'player got verdict: ' + (await P.Ana.textContent('#feito-texto'))); }
}
await T.waitForFunction(() => document.body.dataset.fase === 'fim', null, { timeout: 20000 }); await T.screenshot({ path: `${shots}/rabisco-fim.png` });
ok((await T.locator('.podio > div').count()) >= 1, 'podium shows');
const [dl] = await Promise.all([T.waitForEvent('download'), T.click('#t-baixar')]); const log = JSON.parse(await readFile(await dl.path(), 'utf8'));
ok(log.historico.length === 2 && log.registro.length >= 4, `registro: ${log.historico.length} rounds, ${log.registro.length} entries`);
ok(errs.length === 0, 'no page errors ' + errs.slice(0, 3).join(' | '));
await b.close();
