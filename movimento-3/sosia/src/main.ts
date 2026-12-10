// Sósia: each player trains a clone that runs only on their own device. Every round, one player
// answers a question and so does their clone; the class guesses which answer is the human.
import mqtt from 'mqtt';
import QRCode from 'qrcode';
import { ajustar, embaralhar, estilo, limpa, PERGUNTAS, pontuar, proximoAlvo, TREINO, vaga, type Amostra, type Placar } from './regras';

const $ = <T extends HTMLElement = HTMLElement>(x: string) => document.getElementById(x) as T;
const PARAMS = new URLSearchParams(location.search);
const SALA = (PARAMS.get('sala') || 'aula').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 24) || 'aula';
const TELAO = PARAMS.has('telao');
const BASE = `sosia-cin0055-v1/${SALA}`;
const TOQUE = matchMedia('(pointer: coarse)').matches;
const MODELO = TOQUE ? 'Qwen2.5-0.5B-Instruct' : 'Qwen2.5-1.5B-Instruct';
const T_ESCREVER = 60, T_VOTAR = 25, T_REVELAR = 14;
const ID = (() => { try { const v = localStorage.getItem('sosia_id') || crypto.randomUUID().slice(0, 8); localStorage.setItem('sosia_id', v); return v; } catch { return crypto.randomUUID().slice(0, 8); } })();
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tela = (id: string) => { for (const s of document.querySelectorAll<HTMLElement>('[data-tela]')) s.hidden = s.id !== id; };

type Rodada = { n: number; alvo: string; nome: string; pergunta: string; fase: 'lobby' | 'escrever' | 'votar' | 'revelar' | 'fim'; fim: number; A?: string; B?: string; ia?: boolean; humano?: 'A' | 'B' | null; acertos?: number; votos?: number };
let cliente: mqtt.MqttClient;
const pub = (s: string, x: unknown, retain = false) => cliente?.publish(`${BASE}/${s}`, JSON.stringify(x), { retain, qos: 0 });
function conectar(onMsg: (sub: string, d: any) => void) {
  cliente = mqtt.connect('wss://broker.emqx.io:8084/mqtt', { clientId: `sosia-${ID}-${Math.random().toString(16).slice(2, 6)}`, reconnectPeriod: 1500 });
  cliente.on('connect', () => { cliente.subscribe(`${BASE}/#`); document.body.dataset.rede = 'on'; });
  cliente.on('offline', () => { document.body.dataset.rede = 'off'; });
  cliente.on('message', (t, b) => { let d: any; try { d = JSON.parse(b.toString()); } catch { return; } onMsg(t.slice(BASE.length + 1), d); });
}

// ---------- the clone: local model on this device ----------
let motor: any = null, carregando: Promise<any> | null = null, iaPronta = false, iaErro = '';
function ia() {
  if (motor) return Promise.resolve(motor);
  if (carregando) return carregando;
  carregando = (async () => {
    const gpu = (navigator as any).gpu, ad = gpu && (await gpu.requestAdapter().catch(() => null));
    if (!ad) { iaErro = 'sem WebGPU'; mente(); return null; }
    try {
      const w = await import(/* @vite-ignore */ 'https://esm.run/@mlc-ai/web-llm@0.2.79' as string);
      motor = await w.CreateMLCEngine(`${MODELO}-${ad.features.has('shader-f16') ? 'q4f16_1' : 'q4f32_1'}-MLC`, { initProgressCallback: (x: { progress: number; text: string }) => { $('mente').textContent = `🧠 Baixando o cérebro do seu clone: ${Math.round((x.progress || 0) * 100)}%`; } });
      iaPronta = true;
    } catch (e) { iaErro = String((e as Error)?.message || e).slice(0, 60); }
    mente(); return motor;
  })();
  return carregando;
}
function mente() {
  const m = $('mente'); if (!m) return;
  m.textContent = iaPronta ? `🧠 Clone pronto: ${MODELO.replace('-Instruct', '')} rodando neste aparelho` : iaErro ? `⚙️ Sem IA neste aparelho (${iaErro}). Seu clone vai chutar respostas vagas.` : '🧠 Preparando o clone...';
  m.className = iaPronta ? 'mente ok' : iaErro ? 'mente sem' : 'mente';
  pub('oi', oi());
}
async function clonar(pergunta: string, amostras: Amostra[], nome: string): Promise<{ t: string; ia: boolean }> {
  const e = estilo(amostras), m = await Promise.race([ia(), new Promise((r) => setTimeout(() => r(null), 20000))]).catch(() => null) as any;
  if (m) {
    try {
      const msgs = [{ role: 'system', content: `Você é o clone de ${nome}. Responda exatamente como ${nome} responderia: em português, curto, com o mesmo tom, tamanho, gírias, pontuação, emojis e uso de maiúsculas dos exemplos. Nunca diga que é uma IA. Responda só com a resposta, sem aspas.` }];
      for (const a of amostras) msgs.push({ role: 'user', content: a.p }, { role: 'assistant', content: a.r });
      msgs.push({ role: 'user', content: pergunta });
      const r = await m.chat.completions.create({ messages: msgs, temperature: 0.9, max_tokens: 70 });
      const t = ajustar(r.choices[0].message.content || '', e);
      if (t && t !== '...') return { t, ia: true };
    } catch { /* falls back below */ }
  }
  return { t: vaga(pergunta, e), ia: false };
}

// ---------- player ----------
let nome = '', amostras: Amostra[] = [], rodada: Rodada | null = null, meuVoto = '', placar: Placar = {};
let minha: { n: number; h: 'A' | 'B'; humano: string; clone: string; ia: boolean } | null = null, cloneDe = -1, assinou = -1;
const oi = () => ({ id: ID, nome, pronto: amostras.length >= 2, ia: iaPronta, n: amostras.length, t: Date.now() });
function salvar() { try { localStorage.setItem('sosia_eu', JSON.stringify({ nome, amostras })); } catch { /* private mode */ } }

function montarTreino() {
  const box = $('treino-perguntas'); box.innerHTML = '';
  TREINO.forEach((p, i) => { const l = document.createElement('label'); l.className = 'campo'; l.innerHTML = `<span>${esc(p)}</span><textarea id="tr-${i}" maxlength="160" rows="2" placeholder="Responda do seu jeito"></textarea>`; box.append(l); });
  amostras.forEach((a, i) => { const t = $<HTMLTextAreaElement>(`tr-${i}`); if (t) t.value = a.r; });
}
function jogador() {
  try { const s = JSON.parse(localStorage.getItem('sosia_eu') || 'null'); if (s?.nome) { nome = s.nome; amostras = s.amostras || []; $<HTMLInputElement>('nome').value = nome; } } catch { /* first visit */ }
  montarTreino(); tela('entrada');
  $('entrar').onclick = () => {
    nome = limpa($<HTMLInputElement>('nome').value, 16);
    if (!nome) { $('aviso-entrada').textContent = 'Escreva seu nome.'; return; }
    salvar(); tela('treino'); $('treino-nome').textContent = nome;
    if ($<HTMLInputElement>('usar-ia').checked) void ia(); else { iaErro = 'desligada'; }
  };
  $('treinar').onclick = () => {
    amostras = TREINO.map((p, i) => ({ p, r: limpa($<HTMLTextAreaElement>(`tr-${i}`).value, 160) })).filter((a) => a.r);
    if (amostras.length < 2) { $('aviso-treino').textContent = 'Responda pelo menos duas. É com elas que o clone aprende o seu jeito.'; return; }
    salvar(); $("mente").hidden = false; conectar(aoMsgJogador); setInterval(() => pub('oi', oi()), 3000); pub('oi', oi()); mente(); esperar();
  };
  $('apagar').onclick = () => { if (!confirm('Apagar o seu clone? As respostas de treino só existem neste aparelho.')) return; try { localStorage.removeItem('sosia_eu'); } catch { /* */ } location.reload(); };
  $('enviar').onclick = () => void enviar();
  $('minha').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void enviar(); } });
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-voto]')) b.onclick = () => votar(b.dataset.voto!);
  for (const b of document.querySelectorAll<HTMLButtonElement>('[data-assina]')) b.onclick = () => { if (!rodada) return; assinou = rodada.n; pub('assina', { n: rodada.n, id: ID, nome, sim: b.dataset.assina === 'sim', ia: minha?.ia ?? false }); $('assina').hidden = true; $('assina-ok').hidden = false; };
  addEventListener('pagehide', () => pub('sai', { id: ID }));
}
function esperar() { tela('espera'); $('espera-nome').textContent = nome; pontos(); }
function pontos() { const p = placar[ID]; $('meus-pontos').textContent = p ? `${p.detetive} acerto${p.detetive === 1 ? '' : 's'} como detetive · seu clone enganou ${p.sosia} vez${p.sosia === 1 ? '' : 'es'}` : 'Ainda sem pontos.'; }
function aoMsgJogador(sub: string, d: any) {
  if (sub === 'rodada' && d?.n !== undefined) { rodada = d; mostrarRodada(); }
  else if (sub === 'placar' && d?.lista) { placar = d.lista; pontos(); }
  else if (sub === 'pede-revela' && minha && d?.n === minha.n) pub('revela', { n: minha.n, humano: minha.h, ia: minha.ia, de: ID });
}
function mostrarRodada() {
  const r = rodada!; const sou = r.alvo === ID;
  if (r.fase === 'lobby' || r.fase === 'fim') return esperar();
  if (r.fase === 'escrever') {
    if (sou) {
      if (minha?.n === r.n) { tela('enviado'); return; }
      tela('vez'); $('vez-pergunta').textContent = r.pergunta; $<HTMLTextAreaElement>('minha').value = ''; $<HTMLButtonElement>('enviar').disabled = false; $('clone-status').textContent = '🧠 Seu clone também está escrevendo, neste aparelho...';
      if (cloneDe !== r.n) { cloneDe = r.n; pendente = clonar(r.pergunta, amostras, nome); void pendente.then(() => { if (rodada?.n === r.n) $('clone-status').textContent = '🧠 Seu clone já respondeu. Agora é você.'; }); }
      setTimeout(() => $('minha').focus(), 50);
    } else { tela('aguarda'); $('aguarda-texto').textContent = `${r.nome} está escrevendo. O clone dele(a) também, no aparelho dele(a).`; $('aguarda-pergunta').textContent = r.pergunta; }
    relogio(r);
  } else if (r.fase === 'votar') {
    if (sou) { tela('aguarda'); $('aguarda-texto').textContent = 'A turma está tentando descobrir qual é você. Fica na sua.'; $('aguarda-pergunta').textContent = r.pergunta; return; }
    if (meuVoto === `${r.n}`) { tela('votou'); return; }
    tela('votar'); $('votar-quem').textContent = `Qual é ${r.nome} de verdade?`; $('votar-pergunta').textContent = r.pergunta; $('op-A').textContent = r.A || ''; $('op-B').textContent = r.B || ''; votoEm = Date.now(); relogio(r);
  } else if (r.fase === 'revelar') {
    tela('revelado');
    if (!r.humano) { $('rev-titulo').textContent = 'Sem revelação'; $('rev-texto').textContent = `O aparelho de ${r.nome} não respondeu.`; $('assina').hidden = true; $('assina-ok').hidden = true; return; }
    if (sou) {
      $('rev-titulo').textContent = `${r.acertos} de ${r.votos} acertaram você`; $('rev-texto').textContent = `Seu clone escreveu: "${minha?.clone ?? (r.humano === 'A' ? r.B : r.A)}"`;
      $('assina').hidden = assinou === r.n; $('assina-ok').hidden = assinou !== r.n;
    } else {
      const ok = meuEscolha === r.humano && meuVoto === `${r.n}`;
      $('rev-titulo').textContent = meuVoto !== `${r.n}` ? 'Você não votou' : ok ? 'Acertou! 🕵️' : `O clone de ${r.nome} te enganou 🤖`;
      $('rev-texto').textContent = `A resposta humana era a ${r.humano}: "${r.humano === 'A' ? r.A : r.B}"`; $('assina').hidden = true; $('assina-ok').hidden = true;
    }
  }
}
let pendente: Promise<{ t: string; ia: boolean }> | null = null, votoEm = 0, meuEscolha = '';
async function enviar() {
  const r = rodada, txt = limpa($<HTMLTextAreaElement>('minha').value, 160); if (!r || r.fase !== 'escrever' || !txt) return;
  $<HTMLButtonElement>('enviar').disabled = true; $('clone-status').textContent = '🧠 Esperando o seu clone terminar...';
  const c = await (pendente ?? clonar(r.pergunta, amostras, nome));
  const s = embaralhar(txt, c.t); minha = { n: r.n, h: s.h, humano: txt, clone: c.t, ia: c.ia };
  pub('opcoes', { n: r.n, A: s.A, B: s.B, ia: c.ia, de: ID }); tela('enviado');
}
function votar(e: string) { const r = rodada; if (!r || r.fase !== 'votar' || r.alvo === ID) return; meuVoto = `${r.n}`; meuEscolha = e; pub('voto', { n: r.n, id: ID, nome, e, ms: Date.now() - votoEm }); tela('votou'); }
let tick: ReturnType<typeof setInterval> | undefined;
function relogio(r: Rodada) { clearInterval(tick); const f = () => { const s = Math.max(0, Math.ceil((r.fim - Date.now()) / 1000)); for (const el of document.querySelectorAll('.relogio')) el.textContent = `${s}s`; }; f(); tick = setInterval(f, 250); }

// ---------- telão (host) ----------
const gente = new Map<string, { id: string; nome: string; pronto: boolean; ia: boolean; n: number; t: number }>();
const vezes: Record<string, number> = {}; let R: Rodada = { n: 0, alvo: '', nome: '', pergunta: '', fase: 'lobby', fim: 0 };
let votos = new Map<string, { id: string; nome: string; e: string; ms: number }>(), placarH: Placar = {}, ultimo = '', baralho: string[] = [], timer: ReturnType<typeof setTimeout> | undefined;
const registro: any[] = [], assinaturas: { sim: number; nao: number } = { sim: 0, nao: 0 }, acerto = { c: 0, t: 0, cIa: 0, tIa: 0 };
const ativos = () => [...gente.values()].filter((g) => Date.now() - g.t < 10000);
function publicarRodada() { pub('rodada', R, true); desenhar(); }
function fase(f: Rodada['fase'], seg: number) { R = { ...R, fase: f, fim: Date.now() + seg * 1000 }; publicarRodada(); clearTimeout(timer); timer = setTimeout(passou, seg * 1000 + 300); }
function novaRodada() {
  const alvo = proximoAlvo(ativos().filter((g) => g.pronto), vezes, ultimo);
  if (!alvo) { R = { ...R, fase: 'lobby' }; publicarRodada(); $('t-aviso').textContent = 'Ninguém treinou o clone ainda. Entrem pelo QR.'; return; }
  if (!baralho.length) baralho = [...PERGUNTAS].sort(() => Math.random() - 0.5);
  vezes[alvo.id] = (vezes[alvo.id] ?? 0) + 1; ultimo = alvo.id; votos = new Map();
  R = { n: R.n + 1, alvo: alvo.id, nome: alvo.nome, pergunta: baralho.pop()!, fase: 'escrever', fim: 0 }; fase('escrever', T_ESCREVER);
}
function passou() {
  if (R.fase === 'escrever') { registro.push({ n: R.n, alvo: R.nome, pergunta: R.pergunta, resultado: 'sem resposta' }); feed(`${R.nome} não respondeu a tempo.`); novaRodada(); }
  else if (R.fase === 'votar') { pub('pede-revela', { n: R.n }); R = { ...R, fase: 'revelar', humano: null, fim: Date.now() + T_REVELAR * 1000 }; publicarRodada(); clearTimeout(timer); timer = setTimeout(() => { if (R.fase === 'revelar' && !R.humano) { publicarRodada(); timer = setTimeout(passou, T_REVELAR * 1000); } }, 5000); }
  else if (R.fase === 'revelar') { if ($<HTMLInputElement>('t-auto').checked) novaRodada(); }
}
function revelar(d: any) {
  if (R.fase !== 'revelar' || d.n !== R.n || d.de !== R.alvo || R.humano || (d.humano !== 'A' && d.humano !== 'B')) return;
  const vs = [...votos.values()], certos = vs.filter((v) => v.e === d.humano).length;
  placarH = pontuar(placarH, { id: R.alvo, nome: R.nome }, vs, d.humano); pub('placar', { lista: placarH }, true);
  acerto.c += certos; acerto.t += vs.length; if (R.ia) { acerto.cIa += certos; acerto.tIa += vs.length; }
  const alvoInfo = gente.get(R.alvo);
  registro.push({ n: R.n, alvo: R.nome, pergunta: R.pergunta, humano: d.humano === 'A' ? R.A : R.B, clone: d.humano === 'A' ? R.B : R.A, ia: !!R.ia, amostras: alvoInfo?.n ?? null, votos: vs.map((v) => ({ nome: v.nome, acertou: v.e === d.humano, ms: v.ms })) });
  R = { ...R, humano: d.humano, acertos: certos, votos: vs.length, fim: Date.now() + T_REVELAR * 1000 }; publicarRodada();
  feed(`${R.nome}: ${certos} de ${vs.length} acertaram. ${R.ia ? 'Clone com IA local.' : 'Clone sem IA.'}`);
  clearTimeout(timer); timer = setTimeout(passou, T_REVELAR * 1000);
}
function aoMsgTelao(sub: string, d: any) {
  if (sub === 'oi' && d?.id) { gente.set(d.id, { id: d.id, nome: limpa(d.nome, 16) || '?', pronto: !!d.pronto, ia: !!d.ia, n: Number(d.n) || 0, t: Date.now() }); desenhar(); }
  else if (sub === 'sai' && d?.id) { gente.delete(d.id); desenhar(); }
  else if (sub === 'opcoes' && R.fase === 'escrever' && d?.n === R.n && d.de === R.alvo) { R = { ...R, A: limpa(d.A, 200), B: limpa(d.B, 200), ia: !!d.ia }; fase('votar', T_VOTAR); }
  else if (sub === 'voto' && R.fase === 'votar' && d?.n === R.n && d.id !== R.alvo && (d.e === 'A' || d.e === 'B')) {
    votos.set(d.id, { id: d.id, nome: limpa(d.nome, 16), e: d.e, ms: Number(d.ms) || 0 }); desenhar();
    const eleitores = ativos().filter((g) => g.id !== R.alvo).length; if (votos.size >= eleitores && eleitores > 0) { clearTimeout(timer); passou(); }
  } else if (sub === 'revela') revelar(d);
  else if (sub === 'assina' && d?.n !== undefined) { if (d.sim) assinaturas.sim++; else assinaturas.nao++; registro.push({ n: d.n, tipo: 'assina', nome: limpa(d.nome, 16), sim: !!d.sim, ia: !!d.ia }); feed(`${limpa(d.nome, 16)} ${d.sim ? 'assinaria' : 'não assinaria'} a resposta do próprio clone.`); desenhar(); }
}
function feed(t: string) { const p = document.createElement('p'); p.textContent = t; $('t-feed').prepend(p); while ($('t-feed').children.length > 8) $('t-feed').lastChild?.remove(); }
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : '–');
function desenhar() {
  const at = ativos();
  $('t-gente').innerHTML = at.map((g) => `<span class="chip ${g.pronto ? 'pronto' : ''}">${g.ia ? '🧠' : g.pronto ? '⚙️' : '⏳'} ${esc(g.nome)}</span>`).join('') || '<span class="vazio">Ninguém ainda. Apontem a câmera para o QR.</span>';
  $('t-n').textContent = `${at.length} na sala · ${at.filter((g) => g.ia).length} com IA local`;
  const lista = Object.values(placarH);
  $('t-detetives').innerHTML = [...lista].sort((a, b) => b.detetive - a.detetive).slice(0, 5).map((p) => `<li>${esc(p.nome)} <b>${p.detetive}</b></li>`).join('');
  $('t-sosias').innerHTML = [...lista].sort((a, b) => b.sosia - a.sosia).slice(0, 5).map((p) => `<li>${esc(p.nome)} <b>${p.sosia}</b></li>`).join('');
  $('t-acerto').textContent = pct(acerto.c, acerto.t); $('t-acerto-ia').textContent = `com IA local: ${pct(acerto.cIa, acerto.tIa)} · acaso: 50%`;
  $('t-assina').textContent = assinaturas.sim + assinaturas.nao ? `${assinaturas.sim} sim · ${assinaturas.nao} não` : '–';
  const palco = $('t-palco'), f = R.fase;
  document.body.dataset.fase = f;
  if (f === 'lobby' || f === 'fim') palco.innerHTML = `<div class="lobby"><h2>Treine o seu clone.<br>Depois tente desmascarar o dos outros.</h2><p>Cada clone é uma IA que roda só no aparelho do dono e aprendeu só com ele.</p></div>`;
  else if (f === 'escrever') palco.innerHTML = `<div class="kick">Rodada ${R.n} · vez de <b>${esc(R.nome)}</b></div><h2 class="pergunta">${esc(R.pergunta)}</h2><p class="sub">${esc(R.nome)} está escrevendo a resposta. O clone dele(a) também, no aparelho dele(a).</p><div class="relogio grande"></div>`;
  else if (f === 'votar' || f === 'revelar') {
    const h = R.humano, card = (k: 'A' | 'B') => `<div class="op ${h ? (h === k ? 'humano' : 'clone') : ''}"><div class="letra">${k}</div><p>${esc(k === 'A' ? R.A : R.B)}</p>${h ? `<div class="selo">${h === k ? '🙋 humano' : `🤖 clone · ${R.ia ? 'IA local no aparelho de ' + esc(R.nome) : 'sem IA'}`}</div>` : ''}</div>`;
    palco.innerHTML = `<div class="kick">Rodada ${R.n} · ${f === 'votar' ? `qual é <b>${esc(R.nome)}</b> de verdade?` : h ? `${R.acertos} de ${R.votos} acertaram` : 'esperando o aparelho de ' + esc(R.nome) + ' revelar...'}</div><h2 class="pergunta peq">${esc(R.pergunta)}</h2><div class="ops">${card('A')}${card('B')}</div>${f === 'votar' ? `<p class="sub">${votos.size} voto${votos.size === 1 ? '' : 's'} · <span class="relogio"></span></p>` : ''}`;
  }
  if (f === 'escrever' || f === 'votar') relogio(R); else clearInterval(tick);
  $<HTMLButtonElement>('t-comecar').textContent = f === 'lobby' || f === 'fim' ? 'Começar' : 'Próxima rodada';
}
async function telao() {
  document.body.classList.add('modo-telao'); tela('telao');
  const url = `${location.origin}${location.pathname}${SALA === 'aula' ? '' : `?sala=${SALA}`}`;
  $('t-url').textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  await QRCode.toCanvas($<HTMLCanvasElement>('t-qr'), url, { width: 260, margin: 1 });
  conectar(aoMsgTelao); setInterval(desenhar, 3000);
  pub('rodada', R, true); pub('placar', { lista: {} }, true); desenhar();
  $('t-comecar').onclick = () => novaRodada();
  $('t-encerrar').onclick = () => { clearTimeout(timer); R = { ...R, fase: 'fim' }; publicarRodada(); };
  $('t-baixar').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ sala: SALA, acerto, assinaturas, placar: placarH, registro }, null, 2)], { type: 'application/json' })); a.download = `sosia-${SALA}-${new Date().toISOString().slice(0, 16).replace(':', 'h')}.json`; a.click(); };
}

if (TELAO) void telao(); else jogador();
