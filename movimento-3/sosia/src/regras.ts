// Pure rules of Sósia: the owner's writing style, the clone's post-processing, rounds and points.
export const TREINO = [
  'Como foi seu fim de semana?',
  'Indique um filme ou série e diga por quê.',
  'O que você acha de acordar cedo?',
  'Avise no grupo da turma que você vai atrasar.',
];
export const PERGUNTAS = [
  'Qual a primeira coisa que você faz quando acorda?',
  'Descreva o RU em uma frase.',
  'O que você levaria para uma ilha deserta?',
  'Qual o pior conselho que você já recebeu?',
  'Se o CIn fosse um animal, qual seria?',
  'O que você faria com um milhão de reais amanhã?',
  'Uma comida superestimada.',
  'Como você se descreveria num app de namoro?',
  'Qual a sua desculpa para chegar atrasado?',
  'Um talento inútil que você tem.',
  'O que te irrita no ônibus?',
  'Que música está tocando na sua cabeça agora?',
  'Qual app você apagaria do mundo?',
  'Conte um mico em uma frase.',
  'O que você diria para você mesmo no primeiro período?',
  'Qual a melhor desculpa para não ir na aula?',
];

export type Amostra = { p: string; r: string };
export type Estilo = { minusculas: boolean; semPonto: boolean; risada: string; emoji: string; tamanho: number };

const limpa = (x: unknown, n: number) => String(x ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
export { limpa };
const EMOJI = /\p{Extended_Pictographic}/u;

// What the clone copies besides the words: case, final period, laugh, emoji and length.
export function estilo(amostras: Amostra[]): Estilo {
  const rs = amostras.map((a) => a.r.trim()).filter(Boolean);
  if (!rs.length) return { minusculas: false, semPonto: false, risada: '', emoji: '', tamanho: 60 };
  const letras = (s: string) => s.replace(/[^\p{L}]/gu, '');
  const minusculas = rs.filter((r) => letras(r) && letras(r) === letras(r).toLowerCase()).length / rs.length > 0.5;
  const semPonto = rs.filter((r) => !/[.!?]$/.test(r.replace(/\p{Extended_Pictographic}|\s/gu, ''))).length / rs.length > 0.5;
  const risada = rs.join(' ').match(/\b(k{3,}|(?:ha){2,}h?|(?:rs){1,}|hue+)\b/i)?.[0] ?? '';
  const emoji = rs.join(' ').match(/\p{Extended_Pictographic}/u)?.[0] ?? '';
  const tamanho = Math.round(rs.reduce((a, r) => a + r.length, 0) / rs.length);
  return { minusculas, semPonto, risada, emoji, tamanho };
}

// The small model rambles and writes too properly. Bring its answer back to the owner's style.
export function ajustar(texto: string, e: Estilo): string {
  let t = limpa(texto, 400).replace(/^["'“”«»\s]+|["'“”«»\s]+$/g, '').replace(/^(resposta|r)\s*:\s*/i, '');
  t = t.split(/\n/)[0];
  const max = Math.max(30, Math.round(e.tamanho * 1.4));
  if (t.length > max) { const corte = t.slice(0, max); const fim = Math.max(corte.lastIndexOf('. '), corte.lastIndexOf('! '), corte.lastIndexOf('? ')); t = fim > max * 0.5 ? corte.slice(0, fim + 1) : corte.replace(/\s+\S*$/, ''); }
  if (e.minusculas) t = t.toLowerCase();
  if (e.semPonto) t = t.replace(/\.$/, '');
  if (e.risada && !/k{3,}|haha|rs/i.test(t) && t.length % 3 === 0) t += ' ' + e.risada;
  if (e.emoji && !EMOJI.test(t) && t.length % 2 === 0) t += ' ' + e.emoji;
  return t.trim() || '...';
}

// Without local AI, the clone falls back to vague answers in the owner's style. It is meant to lose.
const VAGAS = ['depende muito do dia', 'nem sei, mas acho que a segunda opção', 'com certeza alguma coisa com café', 'sinceramente, prefiro não comentar', 'isso é muito pessoal', 'acho que dormir resolve', 'a resposta é sempre o RU', 'pergunta difícil, passo'];
export function vaga(pergunta: string, e: Estilo, rnd = Math.random): string {
  return ajustar(VAGAS[Math.floor(rnd() * VAGAS.length) % VAGAS.length], e) || pergunta.slice(0, 10);
}

// The owner's device shuffles; only it knows which letter is the human until the reveal.
export function embaralhar(humano: string, clone: string, rnd = Math.random) {
  const h = rnd() < 0.5 ? 'A' : 'B';
  return { h: h as 'A' | 'B', A: h === 'A' ? humano : clone, B: h === 'A' ? clone : humano };
}

export type Placar = Record<string, { nome: string; detetive: number; sosia: number }>;
export function pontuar(placar: Placar, alvo: { id: string; nome: string }, votos: { id: string; nome: string; e: string }[], humano: 'A' | 'B'): Placar {
  const p: Placar = JSON.parse(JSON.stringify(placar));
  const linha = (id: string, nome: string) => (p[id] ??= { nome, detetive: 0, sosia: 0 });
  linha(alvo.id, alvo.nome);
  for (const v of votos) { if (v.id === alvo.id) continue; if (v.e === humano) linha(v.id, v.nome).detetive++; else { linha(v.id, v.nome); p[alvo.id].sosia++; } }
  return p;
}

// Next target: someone ready who was picked the fewest times; ties keep join order.
export function proximoAlvo(prontos: { id: string; nome: string }[], vezes: Record<string, number>, ultimo = '') {
  const c = prontos.filter((x) => x.id !== ultimo || prontos.length === 1);
  return c.sort((a, b) => (vezes[a.id] ?? 0) - (vezes[b.id] ?? 0))[0] ?? null;
}
