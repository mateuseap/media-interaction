// Rabisco: everyone draws the same word on their phone while a small neural network, running on
// that phone, tries to guess it stroke by stroke. Each room has a host: the projector (?telao) in
// class, or the phone of whoever created the room. The host keeps the clock, checks every win by
// running the same model again, and sends each round's results and the ranking to every phone.
import mqtt from 'mqtt';
import QRCode from 'qrcode';
import { carregar, prever, top, type Modelo } from './modelo';
import { rasterizar, type Traco } from './raster';
import { classificar, codigoSala, corDe, escolherPalavras, normalizarSala, pontos, pt, reconheceu, resumo, sanear, simplificar } from './regras';
import * as som from './som';

const $ = <T extends HTMLElement = HTMLElement>(x: string) => document.getElementById(x) as T;
const PARAMS = new URLSearchParams(location.search);
const TELAO = PARAMS.has('telao');
const faixa = (v: unknown, def: number, a: number, b: number) => { const n = Number(v); return v != null && v !== '' && Number.isFinite(n) ? Math.max(a, Math.min(b, Math.round(n))) : def; };
const CFG = { seg: faixa(PARAMS.get('seg'), TELAO ? 25 : 30, 10, 90), rodadas: faixa(PARAMS.get('rodadas'), TELAO ? 6 : 5, 1, 15) };
const GALERIA_MS = 10000, ATIVO_MS = 10000, SEM_HOST_MS = 9000;
let SALA = normalizarSala(PARAMS.get('sala')) || (TELAO ? 'aula' : '');
const ID = (() => { try { const v = localStorage.getItem('rabisco_id') || crypto.randomUUID().slice(0, 8); localStorage.setItem('rabisco_id', v); return v; } catch { return crypto.randomUUID().slice(0, 8); } })();
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const limpa = (x: unknown, n: number) => String(x ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const tela = (id: string) => { for (const s of document.querySelectorAll<HTMLElement>('[data-tela]')) s.hidden = s.id !== id; };
const pctTxt = (p: number) => `${Math.round(p * 100)}%`;
const seg1 = (ms: number) => `${(ms / 1000).toFixed(1)}s`;
const linkSala = () => `${location.origin}${location.pathname}?sala=${SALA}`;
const avatar = (id: string, nome: string) => `<span class="av" style="--c:${corDe(id)}" aria-hidden="true">${esc(nome.slice(0, 1).toUpperCase() || '?')}</span>`;

type Fase = 'lobby' | 'desenhar' | 'galeria' | 'fim';
type Rodada = { n: number; total: number; palavra: string; fase: Fase; inicio: number; fim: number };
type Placar = Record<string, { nome: string; pontos: number; acertos: number }>;
type Palpite = { c: string; p: number } | null;
type Sala = { host: string; hostNome: string; telao: boolean; cfg: typeof CFG; jogadores: { id: string; nome: string }[] };
type Linha = { id: string; nome: string; ok: boolean; ms: number | null; pontos: number; ordem: number | null; g: Palpite; tracos: Traco[] };
type Resultado = { n: number; palavra: string; lista: Linha[] };
const LOBBY: Rodada = { n: 0, total: 0, palavra: '', fase: 'lobby', inicio: 0, fim: 0 };

// ---------- room network (public MQTT broker, one topic tree per room) ----------
let cliente: mqtt.MqttClient | undefined;
let aoMsg: (sub: string, d: any, retido: boolean) => void = () => {};
const topico = () => `rabisco-v2/${SALA}/`;
const pub = (s: string, x: unknown, retain = false) => cliente?.publish(topico() + s, JSON.stringify(x), { retain, qos: 0 });
function conectar() {
  const base = topico();
  cliente = mqtt.connect('wss://broker.emqx.io:8084/mqtt', { clientId: `rabisco-${ID}-${Math.random().toString(16).slice(2, 6)}`, reconnectPeriod: 1500 });
  cliente.on('connect', () => { cliente!.subscribe(`${base}#`); document.body.dataset.rede = 'on'; });
  cliente.on('offline', () => { document.body.dataset.rede = 'off'; });
  cliente.on('message', (t, b, pk) => { if (!t.startsWith(base)) return; let d: any; try { d = JSON.parse(b.toString()); } catch { return; } aoMsg(t.slice(base.length), d, !!pk.retain); });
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

// ---------- host: the clock, the checks and the score of a room ----------
type Pessoa = { id: string; nome: string; t: number; tracos: Traco[]; g: Palpite; feito: null | { ms: number; ok: boolean; pontos: number; ordem: number } };
class Anfitriao {
  gente = new Map<string, Pessoa>(); placar: Placar = {}; registro: any[] = []; palavras: string[] = [];
  historico: { n: number; palavra: string; total: number; reconhecidos: number; mediana: number | null }[] = [];
  R: Rodada = { ...LOBBY }; cfg = { ...CFG };
  private timer?: ReturnType<typeof setTimeout>; private beat?: ReturnType<typeof setInterval>;
  constructor(readonly telao: boolean, readonly nome: string, readonly mudou: (o: 'rodada' | 'gente' | 'placar', p?: Pessoa) => void = () => {}) {}

  // `antes` is what this phone knew when it took over from a host that left.
  ligar(antes?: { R: Rodada; placar: Placar; sala: Sala | null }) {
    if (antes?.sala) { this.cfg = { ...antes.sala.cfg }; for (const j of antes.sala.jogadores) this.pessoa(j.id, j.nome); }
    this.placar = antes?.placar ?? {}; pub('placar', { lista: this.placar }, true);
    this.beat = setInterval(() => this.anunciar(), 2000); this.anunciar();
    const R = antes?.R;
    if (R && (R.fase === 'desenhar' || R.fase === 'galeria') && modelo && R.n < R.total) {
      // The old host's word list left with it, so the remaining rounds get fresh words.
      this.palavras = [...Array(R.n).fill(R.palavra), ...escolherPalavras(modelo.classes.filter((c) => c !== R.palavra), R.total - R.n)];
      this.R = { ...R, fase: 'galeria', fim: Date.now() + 3000 }; this.publicar();
      this.timer = setTimeout(() => this.rodada(R.n + 1), 3000);
    } else { this.R = R && R.fase !== 'lobby' ? { ...R, fase: 'fim', fim: 0 } : { ...LOBBY }; this.publicar(); }
  }
  desligar() { clearInterval(this.beat); clearTimeout(this.timer); }
  ativos() { return [...this.gente.values()].filter((g) => Date.now() - g.t < ATIVO_MS); }
  pessoa(id: string, nome: unknown) {
    let g = this.gente.get(id); if (!g) { g = { id, nome: limpa(nome, 16) || '?', t: Date.now(), tracos: [], g: null, feito: null }; this.gente.set(id, g); }
    g.t = Date.now(); if (nome) g.nome = limpa(nome, 16) || g.nome; return g;
  }
  // Retained heartbeat: who hosts, the host clock (phones sync their countdown to it) and who is in.
  anunciar(para?: Pessoa) {
    const host = para ?? { id: ID, nome: this.nome };
    pub('sala', { host: host.id, hostNome: host.nome, telao: this.telao && !para, agora: Date.now(), cfg: this.cfg, jogadores: this.ativos().map(({ id, nome }) => ({ id, nome })) }, true);
  }
  publicar() { pub('rodada', this.R, true); this.mudou('rodada'); }
  comecar(cfg = this.cfg) {
    if (!modelo) return; this.cfg = cfg; this.palavras = escolherPalavras(modelo.classes, cfg.rodadas); this.historico = [];
    this.placar = {}; pub('placar', { lista: {} }, true); this.mudou('placar'); this.anunciar(); this.rodada(1);
  }
  rodada(n: number) {
    clearTimeout(this.timer);
    if (n > this.palavras.length) { this.R = { ...this.R, fase: 'fim', fim: 0 }; this.publicar(); return; }
    for (const g of this.gente.values()) { g.tracos = []; g.g = null; g.feito = null; }
    const agora = Date.now(); this.R = { n, total: this.palavras.length, palavra: this.palavras[n - 1], fase: 'desenhar', inicio: agora, fim: agora + this.cfg.seg * 1000 };
    this.publicar(); this.timer = setTimeout(() => this.acabar(), this.cfg.seg * 1000 + 300);
  }
  acabar() {
    if (this.R.fase !== 'desenhar') return; clearTimeout(this.timer);
    const todos = [...new Set([...this.ativos(), ...[...this.gente.values()].filter((g) => g.feito)])];
    this.historico.push({ n: this.R.n, palavra: this.R.palavra, ...resumo(todos.map((g) => ({ ms: g.feito?.ok ? g.feito.ms : null }))) });
    for (const g of todos) if (!g.feito) this.registro.push({ n: this.R.n, palavra: this.R.palavra, nome: g.nome, reconhecido: false, nTracos: g.tracos.length, ultimoPalpite: g.g });
    const lista: Linha[] = todos.map((g) => ({ id: g.id, nome: g.nome, ok: !!g.feito?.ok, ms: g.feito?.ok ? g.feito.ms : null, pontos: g.feito?.pontos ?? 0, ordem: g.feito?.ok ? g.feito.ordem : null, g: g.g, tracos: g.tracos }))
      .sort((a, b) => (a.ordem ?? 1e9) - (b.ordem ?? 1e9) || a.nome.localeCompare(b.nome));
    pub('resultado', { n: this.R.n, palavra: this.R.palavra, lista }, true);
    this.R = { ...this.R, fase: 'galeria', fim: Date.now() + GALERIA_MS }; this.publicar();
    this.timer = setTimeout(() => this.rodada(this.R.n + 1), GALERIA_MS);
  }
  pular() { if (this.R.fase === 'desenhar') this.acabar(); else if (this.R.fase === 'galeria') this.rodada(this.R.n + 1); }
  encerrar() { clearTimeout(this.timer); this.R = { ...this.R, fase: 'fim', fim: 0 }; this.publicar(); }
  voltarAoLobby() { clearTimeout(this.timer); this.R = { ...LOBBY }; this.publicar(); }
  aoMsg(sub: string, d: any) {
    const R = this.R;
    if (sub === 'oi' && d?.id) { const novo = !this.ativos().some((g) => g.id === d.id); this.pessoa(limpa(d.id, 12), d.nome); if (novo) this.anunciar(); this.mudou('gente'); }
    else if (sub === 'sai' && d?.id) { this.gente.delete(d.id); this.anunciar(); this.mudou('gente'); }
    else if (sub === 'traco' && d?.id && d.n === R.n && R.fase === 'desenhar') {
      const g = this.pessoa(limpa(d.id, 12), d.nome); if (g.feito) return;
      g.tracos = sanear(d.tracos); g.g = d.g && typeof d.g.c === 'string' ? { c: limpa(d.g.c, 20), p: Math.max(0, Math.min(1, Number(d.g.p) || 0)) } : null; this.mudou('gente', g);
    } else if (sub === 'feito' && d?.id && d.n === R.n && R.fase === 'desenhar') {
      const g = this.pessoa(limpa(d.id, 12), d.nome); if (g.feito) return;
      // Trust, but verify: the host runs the same model on the strokes it received, and times the
      // win with its own clock, so nobody can publish a fake or faster win through the broker.
      const tr = sanear(d.tracos), palpite = adivinhar(tr)[0], ok = reconheceu(palpite, R.palavra);
      const ms = Math.max(0, Math.min(this.cfg.seg * 1000, Date.now() - R.inicio)), ordem = [...this.gente.values()].filter((x) => x.feito?.ok).length + 1, primeiro = ok && ordem === 1;
      const pts = ok ? pontos(ms, this.cfg.seg * 1000, primeiro) : 0;
      g.tracos = tr; g.g = palpite ? { c: palpite.c, p: palpite.p } : null; g.feito = { ms, ok, pontos: pts, ordem };
      const pl = (this.placar[g.id] ??= { nome: g.nome, pontos: 0, acertos: 0 }); pl.nome = g.nome; if (ok) { pl.pontos += pts; pl.acertos++; }
      pub('placar', { lista: this.placar }, true); pub('confere', { n: R.n, id: g.id, nome: g.nome, ok, pontos: pts, primeiro, ordem: ok ? ordem : null, ms });
      this.registro.push({ n: R.n, palavra: R.palavra, nome: g.nome, reconhecido: true, confirmado: ok, ms, nTracos: tr.length, trajetoria: Array.isArray(d.trajetoria) ? d.trajetoria.slice(0, 40).map((x: any) => ({ t: Number(x?.t) || 0, c: limpa(x?.c, 20), p: Number(x?.p) || 0 })) : [] });
      this.mudou('gente', g); this.mudou('placar');
      if (this.ativos().every((x) => x.feito)) this.acabar();
    }
  }
}
let anf: Anfitriao | null = null;

// ---------- shared round state, as every phone (and the projector) sees it ----------
let R: Rodada = { ...LOBBY }, placar: Placar = {}, resultado: Resultado | null = null, sala: Sala | null = null;
let salaVista = 0, off = 0, entrou = false, entrouEm = 0, ultimoS = -1;
const agoraHost = () => Date.now() + off;
function somDaTransicao(antes: Rodada) {
  if (R.fase === 'desenhar' && (antes.fase !== 'desenhar' || antes.n !== R.n)) som.comeca();
  else if (R.fase === 'galeria' && antes.fase === 'desenhar') { if (feitoN !== R.n) som.fimRodada(); }
  else if (R.fase === 'fim' && antes.fase !== 'fim') som.vitoria();
}
// One clock for every countdown on the page, synced to the host clock.
setInterval(() => {
  const resta = Math.max(0, R.fim - agoraHost()), s = Math.ceil(resta / 1000), contando = R.fase === 'desenhar' || R.fase === 'galeria';
  for (const el of document.querySelectorAll('[data-relogio]')) el.textContent = contando ? `${s}s` : '';
  const barra = document.getElementById('barra'); if (barra) barra.style.width = R.fase === 'desenhar' ? `${(resta / Math.max(1, R.fim - R.inicio)) * 100}%` : '0%';
  document.body.classList.toggle('urgente', R.fase === 'desenhar' && s <= 5 && s > 0);
  if ((entrou || TELAO) && R.fase === 'desenhar' && s !== ultimoS && s <= 5 && s > 0 && feitoN !== R.n) som.tique(s === 1);
  ultimoS = s; semHost();
}, 250);

// ---------- player ----------
let nome = '', tracos: Traco[] = [], atual: [number[], number[]] | null = null, sujo = false, enviado = false, feitoN = -1, quadroN = -1, livre = false;
let trajetoria: { t: number; c: string; p: number }[] = [], ultimoEnvio = 0, acertaram: { id: string; nome: string }[] = [];
const cv = () => $<HTMLCanvasElement>('quadro');
function todos(): Traco[] { return atual ? [...tracos, simplificar(atual)] : tracos; }
function ajustarQuadro() { const c = cv(), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); redesenhar(); }
function redesenhar() {
  const c = cv(), x = c.getContext('2d')!; x.clearRect(0, 0, c.width, c.height);
  const k = Math.max(c.width, c.height) / 255;
  x.strokeStyle = '#14101f'; x.lineWidth = Math.max(4, c.width / 70); x.lineCap = 'round'; x.lineJoin = 'round';
  for (const [xs, ys] of [...tracos, ...(atual ? [atual] : [])]) { x.beginPath(); xs.forEach((px, i) => { const a = px * k, b = ys[i] * k; if (i) x.lineTo(a, b); else { x.moveTo(a, b); x.lineTo(a + 0.1, b); } }); x.stroke(); }
}
function prepararQuadro() {
  const c = cv(), pos = (e: PointerEvent) => { const r = c.getBoundingClientRect(), s = 255 / Math.max(r.width, r.height); return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; };
  c.addEventListener('pointerdown', (e) => { if (enviado && R.fase === 'desenhar' && !livre) return; e.preventDefault(); c.setPointerCapture(e.pointerId); const [x, y] = pos(e); atual = [[x], [y]]; sujo = true; redesenhar(); });
  c.addEventListener('pointermove', (e) => { if (!atual) return; e.preventDefault(); const [x, y] = pos(e); const n = atual[0].length - 1; if (Math.hypot(x - atual[0][n], y - atual[1][n]) < 1.2) return; atual[0].push(x); atual[1].push(y); sujo = true; redesenhar(); });
  const fim = () => { if (!atual) return; tracos.push(simplificar(atual)); atual = null; sujo = true; redesenhar(); };
  c.addEventListener('pointerup', fim); c.addEventListener('pointercancel', fim);
  addEventListener('resize', ajustarQuadro);
  $('limpar').onclick = () => { tracos = []; atual = null; sujo = true; redesenhar(); };
  $('desfazer').onclick = () => { tracos.pop(); sujo = true; redesenhar(); };
}
function limparQuadro() { tracos = []; atual = null; trajetoria = []; sujo = true; requestAnimationFrame(ajustarQuadro); }
// The local model looks at the drawing about five times a second. Free, offline, instant.
setInterval(() => {
  if (TELAO || !sujo || !modelo || $('desenho').hidden) return; sujo = false;
  const tr = todos(), g = adivinhar(tr), alvo = R.fase === 'desenhar' && !livre ? R.palavra : '';
  const balao = $('palpite');
  if (!g.length) { balao.innerHTML = alvo ? 'Comece a desenhar…' : 'Desenhe qualquer coisa: a IA deste aparelho tenta adivinhar.'; }
  else { const [a, b] = g; balao.innerHTML = `🧠 ${a.p > 0.75 ? 'É' : a.p > 0.4 ? 'Acho que é' : 'Hmm… parece'} <b>${esc(pt(a.c))}</b> <span>${pctTxt(a.p)}</span>${b && b.p > 0.12 ? ` <small>ou ${esc(pt(b.c))}?</small>` : ''}`; }
  balao.classList.toggle('certo', !!alvo && g[0]?.c === alvo);
  if (!alvo || enviado || feitoN === R.n) return;
  if (g[0] && (trajetoria.at(-1)?.c !== g[0].c)) trajetoria.push({ t: agoraHost() - R.inicio, c: g[0].c, p: +g[0].p.toFixed(2) });
  if (reconheceu(g[0], alvo)) {
    enviado = true; feitoN = R.n; const ms = Math.max(0, agoraHost() - R.inicio);
    pub('feito', { n: R.n, id: ID, nome, tracos: tr, nTracos: tr.length, trajetoria });
    $('feito-titulo').textContent = `A IA reconheceu ${pt(alvo)}! ✨`; $('feito-texto').textContent = `Em ${seg1(ms)}, com ${tr.length} traço${tr.length === 1 ? '' : 's'}. Conferindo…`;
    tela('feito'); pintar($<HTMLCanvasElement>('meu-desenho'), tr, '#14101f', 9); desenharAcertaram(); som.acerto(); navigator.vibrate?.(80);
  } else if (Date.now() - ultimoEnvio > 700) { ultimoEnvio = Date.now(); pub('traco', { n: R.n, id: ID, nome, tracos: tr, g: g[0] ? { c: g[0].c, p: +g[0].p.toFixed(2) } : null }); }
}, 200);

// Everything that arrives from the broker is untrusted: clamp numbers, clean strings, escape on render.
const lerRodada = (d: any): Rodada => ({ n: faixa(d.n, 0, 0, 99), total: faixa(d.total, 0, 0, 99), palavra: limpa(d.palavra, 20), fase: (['lobby', 'desenhar', 'galeria', 'fim'] as const).includes(d.fase) ? d.fase : 'lobby', inicio: Number(d.inicio) || 0, fim: Number(d.fim) || 0 });
const lerPlacar = (d: any): Placar => { const o: Placar = {}; if (d && typeof d === 'object') for (const [id, p] of Object.entries<any>(d).slice(0, 100)) o[limpa(id, 12)] = { nome: limpa(p?.nome, 16) || '?', pontos: faixa(p?.pontos, 0, 0, 1e5), acertos: faixa(p?.acertos, 0, 0, 99) }; return o; };
const lerPalpite = (g: any): Palpite => (g && typeof g.c === 'string' ? { c: limpa(g.c, 20), p: Math.max(0, Math.min(1, Number(g.p) || 0)) } : null);
function aoMsgJogador(sub: string, d: any, retido: boolean) {
  if (sub === 'sala' && d?.host) {
    if (anf && retido) return; // a host trusts its own state over an old retained heartbeat
    const antes = sala?.jogadores.length ?? 0;
    sala = { host: limpa(d.host, 12), hostNome: limpa(d.hostNome, 16) || 'O anfitrião', telao: !!d.telao, cfg: { seg: faixa(d.cfg?.seg, 30, 10, 90), rodadas: faixa(d.cfg?.rodadas, 5, 1, 15) },
      jogadores: Array.isArray(d.jogadores) ? d.jogadores.slice(0, 60).map((j: any) => ({ id: limpa(j?.id, 12), nome: limpa(j?.nome, 16) || '?' })).filter((j: { id: string }) => j.id) : [] };
    salaVista = Date.now(); if (!retido && Number.isFinite(Number(d.agora))) off = Number(d.agora) - Date.now();
    if (sala.host === ID && !anf) assumir(true);
    else if (anf && sala.host !== ID && sala.host < ID) { anf.desligar(); anf = null; } // two hosts: the lower id keeps the room
    if (!retido && sala.jogadores.length > antes && antes) som.chegou();
    if (R.fase === 'lobby' && !livre) desenharSala();
  } else if (sub === 'rodada' && d?.fase) {
    const antes = R; R = lerRodada(d);
    if (R.n !== antes.n || R.fase !== antes.fase) {
      if (R.fase === 'desenhar' && (antes.fase !== 'desenhar' || antes.n !== R.n)) { acertaram = []; livre = false; }
      if (!retido) somDaTransicao(antes);
      mostrar();
    }
  } else if (sub === 'placar' && d?.lista) {
    placar = lerPlacar(d.lista); $('meus-pontos').textContent = `${placar[ID]?.pontos ?? 0} pontos`;
    if (R.fase === 'galeria') desenharRanking($('res-ranking'), resultadoAtual()); else if (R.fase === 'fim') desenharFim();
  } else if (sub === 'resultado' && Array.isArray(d?.lista)) {
    resultado = { n: faixa(d.n, 0, 0, 99), palavra: limpa(d.palavra, 20), lista: d.lista.slice(0, 60).map((l: any) => ({ id: limpa(l?.id, 12), nome: limpa(l?.nome, 16) || '?', ok: !!l?.ok, ms: l?.ok ? faixa(l.ms, 0, 0, 1e6) : null, pontos: faixa(l?.pontos, 0, 0, 1000), ordem: l?.ok ? faixa(l.ordem, 1, 1, 99) : null, g: lerPalpite(l?.g), tracos: sanear(l?.tracos) })) };
    if (R.fase === 'galeria') desenharResultado();
  } else if (sub === 'confere' && d?.n === R.n && d?.id && !retido) {
    if (d.id === ID) {
      $('feito-texto').textContent = d.ok ? `Conferido ✓ +${faixa(d.pontos, 0, 0, 1000)} pontos${d.primeiro ? ', o primeiro da sala!' : ''} (${seg1(faixa(d.ms, 0, 0, 1e6))})` : 'A conferência não confirmou o reconhecimento. Sem pontos nesta.';
      if (!d.ok) som.erro();
    } else if (d.ok) { toast(`${limpa(d.nome, 16)} acertou!`); som.outro(); }
    if (d.ok && !acertaram.some((a) => a.id === d.id)) { acertaram.push({ id: limpa(d.id, 12), nome: limpa(d.nome, 16) || '?' }); desenharAcertaram(); }
  }
}
const resultadoAtual = () => (resultado && resultado.n === R.n ? resultado : null);

function mostrar() {
  if (R.fase === 'desenhar') {
    if (feitoN === R.n) { tela('feito'); desenharAcertaram(); return; }
    enviado = false; tela('desenho'); const q = $('desenho'); q.dataset.modo = 'jogo';
    $('alvo').textContent = pt(R.palavra); $('rodada-n').textContent = `Rodada ${R.n} de ${R.total}`;
    if (quadroN !== R.n) { quadroN = R.n; limparQuadro(); }
    desenharAcertaram();
  } else if (R.fase === 'galeria') { tela('resultado'); desenharResultado(); }
  else if (R.fase === 'fim') { tela('fim'); desenharFim(); }
  else if (livre) { tela('desenho'); $('desenho').dataset.modo = 'livre'; $('alvo').textContent = 'Aquecimento'; $('rodada-n').textContent = 'Desenhe qualquer coisa'; requestAnimationFrame(ajustarQuadro); }
  else { tela('sala'); desenharSala(); }
}
function toast(msg: string) {
  const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; $('toasts').append(el);
  setTimeout(() => el.remove(), 2600);
}
function desenharAcertaram() {
  const html = acertaram.map((a) => `<span class="chip">${avatar(a.id, a.nome)}${esc(a.nome)}${a.id === ID ? ' (você)' : ''}</span>`).join('');
  $('acertaram').innerHTML = html ? `<span class="rot">Já acertaram</span>${html}` : '';
  $('feito-lista').innerHTML = html ? `<span class="rot">Já acertaram</span>${html}` : '';
}
let qrFeito = false;
function desenharSala() {
  $('codigo-grande').textContent = SALA.toUpperCase();
  if (!qrFeito && SALA) { qrFeito = true; void QRCode.toCanvas($<HTMLCanvasElement>('qr-sala'), linkSala(), { width: 132, margin: 1 }); }
  const js = sala?.jogadores ?? [];
  $('n-jogadores').textContent = js.length === 1 ? '1 jogador na sala' : `${js.length} jogadores na sala`;
  $('jogadores').innerHTML = js.map((j) => `<li>${avatar(j.id, j.nome)}<span class="nm">${esc(j.nome)}${j.id === ID ? ' <small>(você)</small>' : ''}</span>${j.id === sala?.host ? '<span class="coroa" title="Anfitrião">👑</span>' : ''}</li>`).join('') || '<li class="vazio">Conectando…</li>';
  $('ctrl-host').hidden = !anf;
  $('espera').textContent = anf ? (js.length < 2 ? 'Chame a galera pelo link, ou comece sozinho para treinar.' : 'Todo mundo dentro? É só começar.')
    : sala?.telao ? 'Olhe o telão: a partida começa por lá.' : sala ? `Esperando ${sala.hostNome} começar a partida…` : 'Conectando à sala…';
}
function desenharRanking(el: HTMLElement, r: Resultado | null) {
  const pl: Placar = { ...placar };
  for (const l of r?.lista ?? []) pl[l.id] ??= { nome: l.nome, pontos: 0, acertos: 0 };
  for (const j of sala?.jogadores ?? []) pl[j.id] ??= { nome: j.nome, pontos: 0, acertos: 0 };
  const ganho = new Map((r?.lista ?? []).map((l) => [l.id, l.pontos]));
  el.innerHTML = classificar(pl).map((p, i) => `<li class="${p.id === ID ? 'eu' : ''}"><span class="pos">${i + 1}º</span>${avatar(p.id, p.nome)}<span class="nm">${esc(p.nome)}</span>${ganho.get(p.id) ? `<span class="mais">+${ganho.get(p.id)}</span>` : ''}<b>${p.pontos}</b></li>`).join('') || '<li class="vazio">Ninguém pontuou ainda.</li>';
}
function desenharResultado() {
  const r = resultadoAtual();
  $('res-kick').textContent = `Rodada ${R.n} de ${R.total} · a palavra era`;
  $('res-palavra').textContent = pt(r?.palavra || R.palavra);
  const voce = $('res-voce'), eu = r?.lista.find((l) => l.id === ID);
  voce.hidden = !eu;
  if (eu) { voce.className = `voce ${eu.ok ? 'ok' : 'nao'}`; voce.innerHTML = eu.ok ? `Você fez <b>+${eu.pontos}</b>: ${eu.ordem}º a ser reconhecido, em ${seg1(eu.ms ?? 0)}.` : `A IA não reconheceu o seu${eu.g ? `: achou que era <b>${esc(pt(eu.g.c))}</b> (${pctTxt(eu.g.p)})` : ''}.`; }
  if (!r) { $('res-resumo').textContent = 'A rodada foi interrompida. Contando os pontos…'; $('res-grade').innerHTML = ''; }
  else {
    const ok = r.lista.filter((l) => l.ok).length;
    $('res-resumo').textContent = `${ok} de ${r.lista.length} ${r.lista.length === 1 ? 'desenho reconhecido' : 'desenhos reconhecidos'}`;
    $('res-grade').innerHTML = r.lista.map((l) => `<figure class="tile" data-estado="${l.ok ? 'ok' : 'nao'}"><canvas width="240" height="240"></canvas><figcaption><span class="quem">${avatar(l.id, l.nome)}${esc(l.nome)}</span><span class="viu">${l.ok ? `✓ ${seg1(l.ms ?? 0)} · +${l.pontos}` : l.g ? `🧠 ${esc(pt(l.g.c))}?` : 'sem desenho'}</span></figcaption></figure>`).join('');
    $('res-grade').querySelectorAll('canvas').forEach((c, i) => pintar(c, r.lista[i].tracos, '#14101f', 6));
  }
  desenharRanking($('res-ranking'), r);
  const ultima = R.n >= R.total;
  $('prox-rot').textContent = ultima ? 'Resultado final em' : 'Próxima rodada em';
  $('proxima').textContent = ultima ? 'Ver o pódio' : 'Próxima agora';
  $('proxima').hidden = !anf;
}
function desenharFim() {
  const pl: Placar = { ...placar }; for (const j of sala?.jogadores ?? []) pl[j.id] ??= { nome: j.nome, pontos: 0, acertos: 0 };
  const l = classificar(pl), pos = l.findIndex((p) => p.id === ID);
  $('fim-voce').textContent = pos < 0 ? '' : pos === 0 && l[0].pontos > 0 ? 'Você venceu! 🎉' : `Você ficou em ${pos + 1}º lugar.`;
  $('fim-podio').innerHTML = l.slice(0, 3).map((p, i) => `<div class="p${i + 1}"><span class="medalha">${['🥇', '🥈', '🥉'][i]}</span>${avatar(p.id, p.nome)}<b>${esc(p.nome)}</b><small>${p.pontos} pts · ${p.acertos} acerto${p.acertos === 1 ? '' : 's'}</small></div>`).join('');
  $('fim-resto').innerHTML = l.slice(3).map((p, i) => `<li class="${p.id === ID ? 'eu' : ''}"><span class="pos">${i + 4}º</span>${avatar(p.id, p.nome)}<span class="nm">${esc(p.nome)}</span><b>${p.pontos}</b></li>`).join('');
  $('de-novo').hidden = !anf;
  $('fim-espera').textContent = anf ? '' : sala?.telao ? 'Olhe o pódio no telão.' : `Esperando ${sala?.hostNome ?? 'o anfitrião'} decidir se tem revanche…`;
}
// The host phone left without passing the room on: anyone can take over and keep playing.
function semHost() {
  const el = $('sem-host'); if (!el) return;
  const mostra = entrou && !anf && !TELAO && Date.now() - entrouEm > 4000 && (!sala || Date.now() - salaVista > SEM_HOST_MS);
  el.hidden = !mostra;
  if (mostra) $('sem-host-txt').textContent = sala ? `${sala.hostNome} saiu da sala.` : 'Ninguém está comandando esta sala.';
}
function assumir(restaurar: boolean) {
  if (anf) return;
  anf = new Anfitriao(false, nome); anf.ligar(restaurar ? { R, placar, sala } : undefined);
  semHost(); if (R.fase === 'lobby' && !livre) desenharSala();
}
function prepararSelects() {
  const opc = (id: string, vals: number[], atual: number, rot: (v: number) => string) => {
    $(id).innerHTML = [...new Set([...vals, atual])].sort((a, b) => a - b).map((v) => `<option value="${v}"${v === atual ? ' selected' : ''}>${rot(v)}</option>`).join('');
  };
  opc('cfg-rodadas', [3, 5, 8, 10], CFG.rodadas, (v) => `${v} rodada${v === 1 ? '' : 's'}`);
  opc('cfg-seg', [20, 30, 45, 60], CFG.seg, (v) => `${v} segundos`);
}
function entrar(criar: boolean) {
  nome = limpa($<HTMLInputElement>('nome').value, 16); if (!nome) { $('aviso').textContent = 'Escreva seu nome.'; $('nome').focus(); return; }
  try { localStorage.setItem('rabisco_nome', nome); } catch { /* */ }
  history.replaceState(null, '', `?sala=${SALA}`);
  entrou = true; entrouEm = Date.now(); som.destravar(); som.entrar();
  aoMsg = (sub, d, ret) => { if (anf && !ret) anf.aoMsg(sub, d); aoMsgJogador(sub, d, ret); };
  conectar(); const oi = () => pub('oi', { id: ID, nome }); oi(); setInterval(oi, 3000);
  if (criar) assumir(false);
  $('eu').textContent = nome; $('cod-topo').textContent = SALA.toUpperCase(); $('cod-topo').hidden = false;
  mostrar();
}
function jogador() {
  try { nome = localStorage.getItem('rabisco_nome') || ''; } catch { /* */ }
  $<HTMLInputElement>('nome').value = nome;
  const comSala = (sim: boolean) => { $('com-sala').hidden = !sim; $('sem-sala').hidden = sim; };
  comSala(!!SALA); $('sala-cod').textContent = SALA.toUpperCase();
  tela('entrada'); prepararQuadro(); prepararSelects();
  const botoes = ['entrar', 'criar', 'entrar-cod'].map((id) => $<HTMLButtonElement>(id));
  pronto.then(() => { $('carregando').textContent = '🧠 IA pronta neste aparelho (400 KB, roda offline)'; for (const b of botoes) b.disabled = false; })
    .catch(() => { $('carregando').textContent = 'Não consegui carregar a IA. Recarregue a página.'; });
  $('entrar').onclick = () => entrar(false);
  $('criar').onclick = () => { SALA = codigoSala(); entrar(true); };
  $('entrar-cod').onclick = () => { const c = normalizarSala($<HTMLInputElement>('codigo').value); if (!c) { $('aviso').textContent = 'Digite o código da sala.'; return; } SALA = c; entrar(false); };
  $('outra-sala').onclick = () => comSala(false);
  $('codigo').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('entrar-cod').click(); });
  $('nome').addEventListener('keydown', (e) => { if (e.key === 'Enter') (SALA ? $('entrar') : $('criar')).click(); });
  $('convidar').onclick = async () => {
    const url = linkSala();
    try { if (navigator.share) { await navigator.share({ title: 'Rabisco', text: `Bora desenhar contra a IA? Sala ${SALA.toUpperCase()}`, url }); return; } } catch { return; }
    try { await navigator.clipboard.writeText(url); toast('Link copiado'); } catch { toast(url); }
  };
  $('comecar').onclick = () => anf?.comecar({ rodadas: +$<HTMLSelectElement>('cfg-rodadas').value, seg: +$<HTMLSelectElement>('cfg-seg').value });
  $('aquecer').onclick = () => { livre = true; quadroN = -1; limparQuadro(); mostrar(); };
  $('voltar-sala').onclick = () => { livre = false; mostrar(); };
  $('proxima').onclick = () => anf?.pular();
  $('de-novo').onclick = () => anf?.voltarAoLobby();
  $('sair').onclick = () => { pub('sai', { id: ID }); entrou = false; location.href = location.pathname; };
  $('assumir').onclick = () => assumir(true);
  addEventListener('pagehide', () => {
    if (!entrou) return;
    // A leaving host hands the room to the next player, so the game does not stall.
    if (anf) { const outro = anf.ativos().filter((g) => g.id !== ID).sort((a, b) => (a.id < b.id ? -1 : 1))[0]; if (outro) anf.anunciar(outro); }
    pub('sai', { id: ID });
  });
}

// ---------- telão (projector host) ----------
function tile(g: Pessoa) {
  let el = document.querySelector<HTMLElement>(`[data-p="${g.id}"]`);
  if (!el) { el = document.createElement('div'); el.className = 'tile'; el.dataset.p = g.id; el.innerHTML = `<canvas width="300" height="300"></canvas><div class="quem"></div><div class="viu"></div>`; $('t-grade').append(el); }
  pintar(el.querySelector('canvas')!, g.tracos, '#14101f', 7);
  el.querySelector('.quem')!.textContent = g.nome;
  const viu = el.querySelector('.viu')!;
  if (g.feito?.ok) { viu.innerHTML = `✓ ${seg1(g.feito.ms)} · ${g.feito.ordem}º`; el.dataset.estado = 'ok'; }
  else if (g.feito) { viu.textContent = '⚠ não confirmado'; el.dataset.estado = 'nao'; }
  else { viu.innerHTML = g.g ? `🧠 ${esc(pt(g.g.c))} ${pctTxt(g.g.p)}` : R.fase === 'galeria' ? 'não reconhecido' : '…'; el.dataset.estado = R.fase === 'galeria' ? 'nao' : ''; }
}
function desenharGente() {
  if (!anf) return; const at = anf.ativos(); $('t-n').textContent = `${at.length} na sala`;
  $('t-gente').innerHTML = at.map((g) => `<span class="chip">${avatar(g.id, g.nome)}${esc(g.nome)}</span>`).join('') || '<span class="vazio">Ninguém ainda. Apontem a câmera para o QR.</span>';
  if (R.fase === 'desenhar' || R.fase === 'galeria') for (const g of at) tile(g);
}
function desenharPlacar() {
  const l = classificar(anf?.placar ?? {});
  $('t-placar').innerHTML = l.slice(0, 8).map((p) => `<li>${esc(p.nome)} <b>${p.pontos}</b></li>`).join('') || '<li class="vazio">–</li>';
}
function grafico() {
  const historico = anf?.historico ?? []; if (!historico.length) return '';
  const SEG = anf!.cfg.seg, max = Math.max(SEG, ...historico.map((h) => (h.mediana ?? SEG * 1000) / 1000));
  return `<div class="grafico" aria-label="Segundos até a IA reconhecer, por rodada">${historico.map((h) => { const s = h.mediana === null ? null : h.mediana / 1000; return `<div class="barra"><div class="col"><i style="height:${s === null ? 100 : Math.max(4, (s / max) * 100)}%" class="${s === null ? 'nenhum' : ''}"></i></div><b>${s === null ? '–' : s.toFixed(1) + 's'}</b><span>${esc(pt(h.palavra))}</span><small>${h.reconhecidos}/${h.total}</small></div>`; }).join('')}</div>`;
}
function desenharTelao() {
  const historico = anf?.historico ?? [], palco = $('t-palco'); document.body.dataset.fase = R.fase;
  if (R.fase === 'lobby') { palco.innerHTML = `<div class="lobby"><h2>Desenhe.<br>A IA do seu celular tenta adivinhar.</h2><p>Ela roda no aparelho, sem internet e sem custo, e olha cada traço enquanto você desenha.</p></div>`; $('t-grade').innerHTML = ''; }
  else if (R.fase === 'desenhar') { palco.innerHTML = `<div class="kick">Rodada ${R.n} de ${R.total} · desenhem</div><h2 class="palavra">${esc(pt(R.palavra))}</h2><div class="relogio grande" data-relogio></div>`; $('t-grade').innerHTML = ''; desenharGente(); }
  else if (R.fase === 'galeria') { const h = historico.at(-1); palco.innerHTML = `<div class="kick">Rodada ${R.n} · ${esc(pt(R.palavra))}</div><h2 class="palavra peq">${h?.reconhecidos ?? 0} de ${h?.total ?? 0} reconhecidos${h?.mediana != null ? ` · mediana ${seg1(h.mediana)}` : ''}</h2>${grafico()}`; desenharGente(); }
  else if (R.fase === 'fim') {
    const l = classificar(anf?.placar ?? {}).slice(0, 3), meio = Math.floor(historico.length / 2);
    const med = (hs: typeof historico) => { const v = hs.filter((h) => h.mediana !== null).map((h) => h.mediana! / 1000); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const a = med(historico.slice(0, meio || 1)), b = med(historico.slice(meio || 1));
    const conclusao = a !== null && b !== null ? (b < a * 0.85 ? `A turma ficou mais rápida: de ${a.toFixed(1)}s para ${b.toFixed(1)}s. Vocês aprenderam a desenhar para a máquina?` : b > a * 1.15 ? `A turma ficou mais lenta: de ${a.toFixed(1)}s para ${b.toFixed(1)}s. As palavras ficaram mais difíceis, ou vocês pararam de facilitar para a IA?` : `O tempo quase não mudou (${a.toFixed(1)}s → ${b.toFixed(1)}s).`) : 'Poucos dados para comparar o começo e o fim.';
    palco.innerHTML = `<div class="kick">Fim de jogo</div><div class="podio">${l.map((p, i) => `<div class="p${i + 1}"><span>${['🥇', '🥈', '🥉'][i]}</span><b>${esc(p.nome)}</b><small>${p.pontos} pts · ${p.acertos} acerto${p.acertos === 1 ? '' : 's'}</small></div>`).join('')}</div><p class="sub">${esc(conclusao)}</p>${grafico()}`; $('t-grade').innerHTML = '';
  }
  $<HTMLButtonElement>('t-comecar').textContent = R.fase === 'lobby' || R.fase === 'fim' ? 'Começar' : 'Pular rodada';
  desenharPlacar();
}
async function telao() {
  document.body.classList.add('modo-telao'); tela('telao');
  $('t-url').textContent = linkSala().replace(/^https?:\/\//, '');
  await QRCode.toCanvas($<HTMLCanvasElement>('t-qr'), linkSala(), { width: 260, margin: 1 });
  await pronto; conectar();
  anf = new Anfitriao(true, 'telão', (o, p) => {
    if (o === 'rodada') { const antes = R; R = { ...anf!.R }; if (antes.fase !== R.fase || antes.n !== R.n) somDaTransicao(antes); desenharTelao(); }
    else if (o === 'gente') { if (p) tile(p); else desenharGente(); }
    else desenharPlacar();
  });
  aoMsg = (sub, d, ret) => { if (ret) return; anf!.aoMsg(sub, d); if (sub === 'confere' && d?.ok) som.outro(); };
  anf.ligar(); setInterval(desenharGente, 3000);
  $('t-comecar').onclick = () => { som.destravar(); if (R.fase === 'lobby' || R.fase === 'fim') anf!.comecar(); else anf!.pular(); };
  $('t-encerrar').onclick = () => anf!.encerrar();
  $('t-baixar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ sala: SALA, segundos: anf!.cfg.seg, historico: anf!.historico, placar: anf!.placar, registro: anf!.registro }, null, 2)], { type: 'application/json' })); a.download = `rabisco-${SALA}-${new Date().toISOString().slice(0, 16).replace(':', 'h')}.json`; a.click(); };
}

// Sound toggle (every page) and the browser's audio unlock on the first tap.
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, som.destravar);
const marcarSom = () => { for (const b of document.querySelectorAll<HTMLButtonElement>('.som-btn')) { b.textContent = som.estaMudo() ? '🔇' : '🔊'; b.setAttribute('aria-label', som.estaMudo() ? 'Ligar o som' : 'Desligar o som'); b.setAttribute('aria-pressed', String(!som.estaMudo())); } };
for (const b of document.querySelectorAll<HTMLButtonElement>('.som-btn')) b.onclick = () => { som.alternar(); marcarSom(); };
marcarSom();

if (TELAO) void telao(); else jogador();
