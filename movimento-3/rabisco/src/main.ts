// Rabisco: everyone draws the same word on their phone while a small neural network, running on
// that phone, tries to guess it stroke by stroke. The projector shows every drawing live and
// checks each win by running the same model again.
import mqtt from 'mqtt';
import QRCode from 'qrcode';
import { carregar, prever, top, type Modelo } from './modelo';
import { rasterizar, type Traco } from './raster';
import { escolherPalavras, pontos, pt, reconheceu, resumo, sanear, simplificar } from './regras';

const $ = <T extends HTMLElement = HTMLElement>(x: string) => document.getElementById(x) as T;
const PARAMS = new URLSearchParams(location.search);
const SALA = (PARAMS.get('sala') || 'aula').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'aula';
const TELAO = PARAMS.has('telao');
const BASE = `rabisco-cin0055-v1/${SALA}`;
const SEG = Math.max(10, Math.min(60, +(PARAMS.get('seg') || 25))), RODADAS = Math.max(1, Math.min(15, +(PARAMS.get('rodadas') || 6)));
const ID = (() => { try { const v = localStorage.getItem('rabisco_id') || crypto.randomUUID().slice(0, 8); localStorage.setItem('rabisco_id', v); return v; } catch { return crypto.randomUUID().slice(0, 8); } })();
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const limpa = (x: unknown, n: number) => String(x ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const tela = (id: string) => { for (const s of document.querySelectorAll<HTMLElement>('[data-tela]')) s.hidden = s.id !== id; };
const pctTxt = (p: number) => `${Math.round(p * 100)}%`;

type Fase = 'lobby' | 'desenhar' | 'galeria' | 'fim';
type Rodada = { n: number; total: number; palavra: string; fase: Fase; inicio: number; fim: number };
let cliente: mqtt.MqttClient;
const pub = (s: string, x: unknown, retain = false) => cliente?.publish(`${BASE}/${s}`, JSON.stringify(x), { retain, qos: 0 });
function conectar(onMsg: (sub: string, d: any) => void) {
  cliente = mqtt.connect('wss://broker.emqx.io:8084/mqtt', { clientId: `rabisco-${ID}-${Math.random().toString(16).slice(2, 6)}`, reconnectPeriod: 1500 });
  cliente.on('connect', () => { cliente.subscribe(`${BASE}/#`); document.body.dataset.rede = 'on'; });
  cliente.on('offline', () => { document.body.dataset.rede = 'off'; });
  cliente.on('message', (t, b) => { let d: any; try { d = JSON.parse(b.toString()); } catch { return; } onMsg(t.slice(BASE.length + 1), d); });
}
let modelo: Modelo | null = null;
const pronto = carregar('.').then((m) => { modelo = m; return m; });
const adivinhar = (tr: Traco[]) => (modelo && tr.length ? top(modelo, prever(modelo, rasterizar(tr)), 3) : []);

// Renders strokes (0-255 space) into any canvas, fitted and centered.
function pintar(cv: HTMLCanvasElement, tr: Traco[], cor = '#14101f', larg = 0) {
  const c = cv.getContext('2d')!, W = cv.width, H = cv.height; c.clearRect(0, 0, W, H);
  const pts = tr.filter((t) => t[0].length); if (!pts.length) return;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [xs, ys] of pts) for (let i = 0; i < xs.length; i++) { x0 = Math.min(x0, xs[i]); x1 = Math.max(x1, xs[i]); y0 = Math.min(y0, ys[i]); y1 = Math.max(y1, ys[i]); }
  const s = Math.min((W * 0.84) / Math.max(1, x1 - x0), (H * 0.84) / Math.max(1, y1 - y0)), ox = (W - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2;
  c.strokeStyle = cor; c.lineWidth = larg || Math.max(2, W / 60); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [xs, ys] of pts) { c.beginPath(); xs.forEach((x, i) => { const px = ox + (x - x0) * s, py = oy + (ys[i] - y0) * s; if (i) c.lineTo(px, py); else { c.moveTo(px, py); c.lineTo(px + 0.1, py); } }); c.stroke(); }
}

// ---------- player ----------
let nome = '', R: Rodada = { n: 0, total: RODADAS, palavra: '', fase: 'lobby', inicio: 0, fim: 0 };
let tracos: Traco[] = [], atual: [number[], number[]] | null = null, sujo = false, enviado = false, feitoN = -1, trajetoria: { t: number; c: string; p: number }[] = [];
let meusPontos = 0, ultimoEnvio = 0;
const cv = () => $<HTMLCanvasElement>('quadro');
function todos(): Traco[] { return atual ? [...tracos, simplificar(atual)] : tracos; }
function ajustarQuadro() { const c = cv(), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); redesenhar(); }
function redesenhar() {
  const c = cv(), x = c.getContext('2d')!, k = c.width / 256 / (Math.max(c.width, c.height) / c.width);
  void k; x.clearRect(0, 0, c.width, c.height);
  const esc2 = Math.max(c.width, c.height) / 255;
  x.strokeStyle = '#14101f'; x.lineWidth = Math.max(4, c.width / 70); x.lineCap = 'round'; x.lineJoin = 'round';
  for (const [xs, ys] of [...tracos, ...(atual ? [atual] : [])]) { x.beginPath(); xs.forEach((px, i) => { const a = px * esc2, b = ys[i] * esc2; if (i) x.lineTo(a, b); else { x.moveTo(a, b); x.lineTo(a + 0.1, b); } }); x.stroke(); }
}
function prepararQuadro() {
  const c = cv(), pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(), s = 255 / Math.max(r.width, r.height); return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; };
  c.addEventListener('pointerdown', (e) => { if (enviado && R.fase === 'desenhar') return; e.preventDefault(); c.setPointerCapture(e.pointerId); const [x, y] = pos(e); atual = [[x], [y]]; sujo = true; redesenhar(); });
  c.addEventListener('pointermove', (e) => { if (!atual) return; e.preventDefault(); const [x, y] = pos(e); const n = atual[0].length - 1; if (Math.hypot(x - atual[0][n], y - atual[1][n]) < 1.2) return; atual[0].push(x); atual[1].push(y); sujo = true; redesenhar(); });
  const fim = () => { if (!atual) return; tracos.push(simplificar(atual)); atual = null; sujo = true; redesenhar(); };
  c.addEventListener('pointerup', fim); c.addEventListener('pointercancel', fim);
  addEventListener('resize', ajustarQuadro);
  $('limpar').onclick = () => { tracos = []; atual = null; sujo = true; redesenhar(); };
  $('desfazer').onclick = () => { tracos.pop(); sujo = true; redesenhar(); };
}
// The local model looks at the drawing about five times a second. Free, offline, instant.
setInterval(() => {
  if (TELAO || !sujo || !modelo) return; sujo = false;
  const tr = todos(), g = adivinhar(tr), alvo = R.fase === 'desenhar' ? R.palavra : '';
  const balao = $('palpite');
  if (!g.length) { balao.innerHTML = alvo ? 'Comece a desenhar…' : 'Desenhe qualquer coisa: a IA deste aparelho tenta adivinhar.'; }
  else { const [a, b] = g; balao.innerHTML = `🧠 ${a.p > 0.75 ? 'É' : a.p > 0.4 ? 'Acho que é' : 'Hmm… parece'} <b>${esc(pt(a.c))}</b> <span>${pctTxt(a.p)}</span>${b && b.p > 0.12 ? ` <small>ou ${esc(pt(b.c))}?</small>` : ''}`; }
  balao.classList.toggle('certo', !!alvo && g[0]?.c === alvo);
  if (!alvo || enviado || feitoN === R.n) return;
  if (g[0] && (trajetoria.at(-1)?.c !== g[0].c)) trajetoria.push({ t: Date.now() - R.inicio, c: g[0].c, p: +g[0].p.toFixed(2) });
  if (reconheceu(g[0], alvo)) {
    enviado = true; feitoN = R.n; const ms = Date.now() - R.inicio;
    pub('feito', { n: R.n, id: ID, nome, ms, tracos: tr, nTracos: tr.length, trajetoria });
    $('feito-titulo').textContent = `A IA reconheceu ${pt(alvo)}! ✨`; $('feito-texto').textContent = `Em ${(ms / 1000).toFixed(1)} s, com ${tr.length} traço${tr.length === 1 ? '' : 's'}. O telão está conferindo…`;
    tela('feito'); pintar($<HTMLCanvasElement>('meu-desenho'), tr, '#14101f', 9); navigator.vibrate?.(80);
  } else if (Date.now() - ultimoEnvio > 700) { ultimoEnvio = Date.now(); pub('traco', { n: R.n, id: ID, nome, tracos: tr, g: g[0] ? { c: g[0].c, p: +g[0].p.toFixed(2) } : null }); }
}, 200);
function aoMsgJogador(sub: string, d: any) {
  if (sub === 'rodada' && d?.fase) { const novo = d.n !== R.n || d.fase !== R.fase; R = d; if (novo) mostrar(); }
  else if (sub === 'placar' && d?.lista) { meusPontos = d.lista[ID]?.pontos ?? 0; $('meus-pontos').textContent = `${meusPontos} pontos`; }
  else if (sub === 'confere' && d?.id === ID && d.n === R.n) { $('feito-texto').textContent = d.ok ? `Conferido no telão ✓ +${d.pontos} pontos${d.primeiro ? ' (primeiro da sala!)' : ''}` : 'O telão não confirmou o reconhecimento. Sem pontos nesta.'; }
}
let tick: ReturnType<typeof setInterval> | undefined;
function relogio() { clearInterval(tick); const f = () => { const s = Math.max(0, Math.ceil((R.fim - Date.now()) / 1000)); for (const el of document.querySelectorAll('.relogio')) el.textContent = `${s}s`; }; f(); tick = setInterval(f, 250); }
function limparQuadro() { tracos = []; atual = null; trajetoria = []; sujo = true; requestAnimationFrame(() => { ajustarQuadro(); }); }
function mostrar() {
  if (R.fase === 'desenhar') {
    if (feitoN === R.n) { tela('feito'); return; }
    enviado = false; tela('desenho'); $('alvo').textContent = pt(R.palavra); $('rodada-n').textContent = `Rodada ${R.n} de ${R.total}`; $('desenho').dataset.modo = 'jogo'; limparQuadro(); relogio();
  } else if (R.fase === 'galeria') { if (feitoN !== R.n) { tela('feito'); $('feito-titulo').textContent = `Acabou o tempo`; const g = adivinhar(todos())[0]; $('feito-texto').textContent = g ? `A IA achou que era ${pt(g.c)} (${pctTxt(g.p)}). Faltou pouco?` : 'Você não desenhou nada desta vez.'; pintar($<HTMLCanvasElement>('meu-desenho'), todos(), '#14101f', 9); } }
  else { tela('desenho'); $('desenho').dataset.modo = 'livre'; $('alvo').textContent = R.fase === 'fim' ? 'Fim de jogo!' : 'Aquecimento'; $('rodada-n').textContent = R.fase === 'fim' ? 'Olhe o pódio no telão' : 'O jogo começa pelo telão'; clearInterval(tick); for (const el of document.querySelectorAll('.relogio')) el.textContent = ''; enviado = false; limparQuadro(); }
}
function jogador() {
  try { nome = localStorage.getItem('rabisco_nome') || ''; $<HTMLInputElement>('nome').value = nome; } catch { /* */ }
  tela('entrada'); prepararQuadro();
  pronto.then(() => { $('carregando').textContent = '🧠 IA pronta neste aparelho (400 KB, roda offline)'; $<HTMLButtonElement>('entrar').disabled = false; }).catch(() => { $('carregando').textContent = 'Não consegui carregar a IA. Recarregue a página.'; });
  $('entrar').onclick = () => {
    nome = limpa($<HTMLInputElement>('nome').value, 16); if (!nome) { $('aviso').textContent = 'Escreva seu nome.'; return; }
    try { localStorage.setItem('rabisco_nome', nome); } catch { /* */ }
    conectar(aoMsgJogador); const oi = () => pub('oi', { id: ID, nome, t: Date.now() }); oi(); setInterval(oi, 3000);
    $('eu').textContent = nome; mostrar();
  };
  addEventListener('pagehide', () => pub('sai', { id: ID }));
}

// ---------- telão (host) ----------
type Pessoa = { id: string; nome: string; t: number; tracos: Traco[]; g: { c: string; p: number } | null; feito: null | { ms: number; ok: boolean; pontos: number; ordem: number } };
const gente = new Map<string, Pessoa>(); let palavras: string[] = [], timer: ReturnType<typeof setTimeout> | undefined;
const placar: Record<string, { nome: string; pontos: number; acertos: number }> = {}, registro: any[] = [], historico: { n: number; palavra: string; total: number; reconhecidos: number; mediana: number | null }[] = [];
const ativos = () => [...gente.values()].filter((g) => Date.now() - g.t < 10000);
function publicar() { pub('rodada', R, true); desenhar(); }
function comecar() { if (!modelo) return; palavras = escolherPalavras(modelo.classes, RODADAS); historico.length = 0; for (const k of Object.keys(placar)) delete placar[k]; pub('placar', { lista: placar }, true); rodada(1); }
function rodada(n: number) {
  if (n > palavras.length) { R = { ...R, fase: 'fim', fim: 0 }; publicar(); return; }
  for (const g of gente.values()) { g.tracos = []; g.g = null; g.feito = null; }
  R = { n, total: palavras.length, palavra: palavras[n - 1], fase: 'desenhar', inicio: Date.now(), fim: Date.now() + SEG * 1000 }; publicar();
  clearTimeout(timer); timer = setTimeout(acabar, SEG * 1000 + 300);
}
function acabar() {
  if (R.fase !== 'desenhar') return; clearTimeout(timer);
  const at = ativos(), feitos = at.map((g) => ({ ms: g.feito?.ok ? g.feito.ms : null }));
  const r = resumo(feitos); historico.push({ n: R.n, palavra: R.palavra, ...r });
  for (const g of at) if (!g.feito) registro.push({ n: R.n, palavra: R.palavra, nome: g.nome, reconhecido: false, nTracos: g.tracos.length, ultimoPalpite: g.g });
  R = { ...R, fase: 'galeria', fim: Date.now() + 9000 }; publicar();
  timer = setTimeout(() => rodada(R.n + 1), 9000);
}
function aoMsgTelao(sub: string, d: any) {
  const p = (id: string, nome: unknown) => { let g = gente.get(id); if (!g) { g = { id, nome: limpa(nome, 16) || '?', t: Date.now(), tracos: [], g: null, feito: null }; gente.set(id, g); } g.t = Date.now(); if (nome) g.nome = limpa(nome, 16) || g.nome; return g; };
  if (sub === 'oi' && d?.id) { p(d.id, d.nome); desenharGente(); }
  else if (sub === 'sai' && d?.id) { gente.delete(d.id); desenharGente(); }
  else if (sub === 'traco' && d?.id && d.n === R.n && R.fase === 'desenhar') { const g = p(d.id, d.nome); if (g.feito) return; g.tracos = sanear(d.tracos); g.g = d.g && typeof d.g.c === 'string' ? { c: limpa(d.g.c, 20), p: Math.max(0, Math.min(1, Number(d.g.p) || 0)) } : null; tile(g); }
  else if (sub === 'feito' && d?.id && d.n === R.n && R.fase === 'desenhar') {
    const g = p(d.id, d.nome); if (g.feito) return;
    // Trust, but verify: the projector runs the same model on the strokes it received.
    const tr = sanear(d.tracos), palpite = adivinhar(tr)[0], ok = reconheceu(palpite, R.palavra);
    const ms = Math.max(0, Math.min(SEG * 1000, Number(d.ms) || 0)), ordem = [...gente.values()].filter((x) => x.feito?.ok).length + 1, primeiro = ok && ordem === 1;
    const pts = ok ? pontos(ms, SEG * 1000, primeiro) : 0;
    g.tracos = tr; g.g = palpite ? { c: palpite.c, p: palpite.p } : null; g.feito = { ms, ok, pontos: pts, ordem };
    const pl = (placar[g.id] ??= { nome: g.nome, pontos: 0, acertos: 0 }); pl.nome = g.nome; if (ok) { pl.pontos += pts; pl.acertos++; }
    pub('placar', { lista: placar }, true); pub('confere', { n: R.n, id: g.id, ok, pontos: pts, primeiro });
    registro.push({ n: R.n, palavra: R.palavra, nome: g.nome, reconhecido: true, confirmado: ok, ms, nTracos: tr.length, trajetoria: Array.isArray(d.trajetoria) ? d.trajetoria.slice(0, 40).map((x: any) => ({ t: Number(x?.t) || 0, c: limpa(x?.c, 20), p: Number(x?.p) || 0 })) : [] });
    tile(g); desenharPlacar();
    if (ativos().every((x) => x.feito)) acabar();
  }
}
function tile(g: Pessoa) {
  let el = document.querySelector<HTMLElement>(`[data-p="${g.id}"]`);
  if (!el) { el = document.createElement('div'); el.className = 'tile'; el.dataset.p = g.id; el.innerHTML = `<canvas width="300" height="300"></canvas><div class="quem"></div><div class="viu"></div>`; $('t-grade').append(el); }
  pintar(el.querySelector('canvas')!, g.tracos, '#14101f', 7);
  el.querySelector('.quem')!.textContent = g.nome;
  const viu = el.querySelector('.viu')!;
  if (g.feito?.ok) { viu.innerHTML = `✓ ${(g.feito.ms / 1000).toFixed(1)}s · ${g.feito.ordem}º`; el.dataset.estado = 'ok'; }
  else if (g.feito) { viu.textContent = '⚠ não confirmado'; el.dataset.estado = 'nao'; }
  else { viu.innerHTML = g.g ? `🧠 ${esc(pt(g.g.c))} ${pctTxt(g.g.p)}` : R.fase === 'galeria' ? 'não reconhecido' : '…'; el.dataset.estado = R.fase === 'galeria' ? 'nao' : ''; }
}
function desenharGente() {
  const at = ativos(); $('t-n').textContent = `${at.length} na sala`;
  $('t-gente').innerHTML = at.map((g) => `<span class="chip">${esc(g.nome)}</span>`).join('') || '<span class="vazio">Ninguém ainda. Apontem a câmera para o QR.</span>';
  if (R.fase === 'desenhar' || R.fase === 'galeria') for (const g of at) tile(g);
}
function desenharPlacar() {
  const l = Object.values(placar).sort((a, b) => b.pontos - a.pontos);
  $('t-placar').innerHTML = l.slice(0, 8).map((p) => `<li>${esc(p.nome)} <b>${p.pontos}</b></li>`).join('') || '<li class="vazio">–</li>';
}
function grafico() {
  if (!historico.length) return '';
  const max = Math.max(SEG, ...historico.map((h) => (h.mediana ?? SEG * 1000) / 1000));
  return `<div class="grafico" aria-label="Segundos até a IA reconhecer, por rodada">${historico.map((h) => { const s = h.mediana === null ? null : h.mediana / 1000; return `<div class="barra"><div class="col"><i style="height:${s === null ? 100 : Math.max(4, (s / max) * 100)}%" class="${s === null ? 'nenhum' : ''}"></i></div><b>${s === null ? '–' : s.toFixed(1) + 's'}</b><span>${esc(pt(h.palavra))}</span><small>${h.reconhecidos}/${h.total}</small></div>`; }).join('')}</div>`;
}
function desenhar() {
  document.body.dataset.fase = R.fase; const palco = $('t-palco');
  if (R.fase === 'lobby') { palco.innerHTML = `<div class="lobby"><h2>Desenhe.<br>A IA do seu celular tenta adivinhar.</h2><p>Ela roda no aparelho, sem internet e sem custo, e olha cada traço enquanto você desenha.</p></div>`; $('t-grade').innerHTML = ''; }
  else if (R.fase === 'desenhar') { palco.innerHTML = `<div class="kick">Rodada ${R.n} de ${R.total} · desenhem</div><h2 class="palavra">${esc(pt(R.palavra))}</h2><div class="relogio grande"></div>`; $('t-grade').innerHTML = ''; desenharGente(); }
  else if (R.fase === 'galeria') { const h = historico.at(-1); palco.innerHTML = `<div class="kick">Rodada ${R.n} · ${esc(pt(R.palavra))}</div><h2 class="palavra peq">${h?.reconhecidos ?? 0} de ${h?.total ?? 0} reconhecidos${h?.mediana != null ? ` · mediana ${(h.mediana / 1000).toFixed(1)}s` : ''}</h2>${grafico()}`; desenharGente(); }
  else if (R.fase === 'fim') {
    const l = Object.values(placar).sort((a, b) => b.pontos - a.pontos).slice(0, 3), meio = Math.floor(historico.length / 2);
    const med = (hs: typeof historico) => { const v = hs.filter((h) => h.mediana !== null).map((h) => h.mediana! / 1000); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const a = med(historico.slice(0, meio || 1)), b = med(historico.slice(meio || 1));
    const conclusao = a !== null && b !== null ? (b < a * 0.85 ? `A turma ficou mais rápida: de ${a.toFixed(1)}s para ${b.toFixed(1)}s. Vocês aprenderam a desenhar para a máquina?` : b > a * 1.15 ? `A turma ficou mais lenta: de ${a.toFixed(1)}s para ${b.toFixed(1)}s. As palavras ficaram mais difíceis, ou vocês pararam de facilitar para a IA?` : `O tempo quase não mudou (${a.toFixed(1)}s → ${b.toFixed(1)}s).`) : 'Poucos dados para comparar o começo e o fim.';
    palco.innerHTML = `<div class="kick">Fim de jogo</div><div class="podio">${l.map((p, i) => `<div class="p${i + 1}"><span>${['🥇', '🥈', '🥉'][i]}</span><b>${esc(p.nome)}</b><small>${p.pontos} pts · ${p.acertos} acerto${p.acertos === 1 ? '' : 's'}</small></div>`).join('')}</div><p class="sub">${esc(conclusao)}</p>${grafico()}`; $('t-grade').innerHTML = '';
  }
  if (R.fase === 'desenhar') relogio(); else clearInterval(tick);
  $<HTMLButtonElement>('t-comecar').textContent = R.fase === 'lobby' || R.fase === 'fim' ? 'Começar' : 'Pular rodada';
  desenharPlacar();
}
async function telao() {
  document.body.classList.add('modo-telao'); tela('telao');
  const url = `${location.origin}${location.pathname}${SALA === 'aula' ? '' : `?sala=${SALA}`}`;
  $('t-url').textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  await QRCode.toCanvas($<HTMLCanvasElement>('t-qr'), url, { width: 260, margin: 1 });
  await pronto; conectar(aoMsgTelao); setInterval(desenharGente, 3000);
  R = { n: 0, total: RODADAS, palavra: '', fase: 'lobby', inicio: 0, fim: 0 }; publicar(); pub('placar', { lista: {} }, true);
  $('t-comecar').onclick = () => { if (R.fase === 'lobby' || R.fase === 'fim') comecar(); else if (R.fase === 'desenhar') acabar(); else { clearTimeout(timer); rodada(R.n + 1); } };
  $('t-encerrar').onclick = () => { clearTimeout(timer); R = { ...R, fase: 'fim' }; publicar(); };
  $('t-baixar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ sala: SALA, segundos: SEG, historico, placar, registro }, null, 2)], { type: 'application/json' })); a.download = `rabisco-${SALA}-${new Date().toISOString().slice(0, 16).replace(':', 'h')}.json`; a.click(); };
}

if (TELAO) void telao(); else jogador();
