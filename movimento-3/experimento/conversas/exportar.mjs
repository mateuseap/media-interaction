// Turns AI sessions (Claude Code .jsonl and Kiro messages.jsonl) into readable Markdown transcripts, with
// secrets and personal data redacted. Tool outputs are cut short: they are evidence, not reading material.
// usage: node exportar.mjs <claude|kiro> <in.jsonl> <out.md> "<title>" [<from-iso> <to-iso> ...]
// The optional time windows keep only those stretches, to leave out work on other projects.
import { readFileSync, writeFileSync } from 'node:fs';

const [modo, entrada, saida, titulo, ...janelas] = process.argv.slice(2);
const LIMITE_TEXTO = 6000, LIMITE_FERRAMENTA = 500, LIMITE_RESULTADO = 400;

// Redaction: keys and tokens first, then personal data and infrastructure details.
const REGRAS = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[chave privada removida]'],
  [/\b(sk|rk|pk)-[A-Za-z0-9_-]{16,}/g, '[chave removida]'],
  [/\bsb_(publishable|secret)_[A-Za-z0-9_-]*/g, '[chave removida]'],
  [/\bgh[pousr]_[A-Za-z0-9]{20,}/g, '[token removido]'],
  [/\bgithub_pat_[A-Za-z0-9_]{20,}/g, '[token removido]'],
  [/\bAKIA[0-9A-Z]{16}\b/g, '[chave removida]'],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/g, '[token removido]'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, '[token removido]'],
  [/(Bearer\s+)[A-Za-z0-9._~+/=-]{16,}/gi, '$1[token removido]'],
  [/((?:password|passwd|senha|secret|token|api[_-]?key|apikey)\s*[:=]\s*["']?)[^\s"',;]{6,}/gi, '$1[removido]'],
  [/(KEY\s+)[A-Za-z0-9_-]{20,}/g, '$1[chave removida]'],
  [/\bsha(256|384|512)-[A-Za-z0-9+/=]{40,}/g, 'sha$1-[hash]'],
  [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[e-mail removido]'],
  [/\+?55\s?\(?\d{2}\)?\s?9?\d{4}-?\d{4}/g, '[telefone removido]'],
  [/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, '[cpf removido]'],
  [/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, (ip) => (/^(10|127|0|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(ip) ? ip : '[ip removido]')],
  [/@\d{12,}/g, '@[contato removido]'],
  [/~?\/home\/mateuseap/g, '~'],
  [/\b(mateuseap-)?jusfy\b/gi, '[trabalho]'],
  [/\bjusbank\b/gi, '[trabalho]'],
  [/boleto|R\\?\$ ?\\?\??511|511,91/gi, '[pessoal]'],
];
export const redigir = (s) => REGRAS.reduce((t, [r, v]) => t.replace(r, v), String(s ?? ''));
const cortar = (s, n) => (s.length > n ? `${s.slice(0, n)}… [${s.length - n} caracteres cortados]` : s);
const bloco = (s) => '```\n' + s.replace(/```/g, '`\u200b``') + '\n```';
const hora = (t) => (t ? new Date(t).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '');

const linhas = readFileSync(entrada, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const out = [`# ${titulo}`, '', `Exportado de \`${modo === 'kiro' ? 'Kiro CLI' : 'Claude Code'}\` com \`conversas/exportar.mjs\`. Senhas, chaves, e-mails, telefones e IPs públicos foram removidos; saídas de ferramentas foram cortadas em ${LIMITE_RESULTADO} caracteres.`, ''];
let n = 0;
const escrever = (quem, t, texto) => { const r = redigir(texto).trim(); if (!r) return; out.push(`### ${quem} · ${hora(t)}`, '', cortar(r, LIMITE_TEXTO), ''); n++; };
const ferramenta = (nome, args) => { const r = cortar(redigir(typeof args === 'string' ? args : JSON.stringify(args)), LIMITE_FERRAMENTA); out.push(`> 🔧 **${nome}**`, '', bloco(r), ''); };
const resultado = (texto) => { const r = cortar(redigir(texto).trim(), LIMITE_RESULTADO); if (r) out.push('<details><summary>resultado</summary>', '', bloco(r), '', '</details>', ''); };

const pares = []; for (let i = 0; i < janelas.length; i += 2) pares.push([janelas[i], janelas[i + 1]]);
const dentro = (t) => !pares.length || pares.some(([a, b]) => (t || '') >= a && (t || '') < b);
if (modo === 'claude') {
  for (const o of linhas) {
    if (!dentro(o.timestamp)) continue;
    if (o.type === 'user' && o.message && !o.isMeta) {
      const c = o.message.content;
      if (typeof c === 'string') { if (!/^<(command|local-command|system-reminder)/.test(c)) escrever('👤 meap', o.timestamp, c); }
      else if (Array.isArray(c)) for (const p of c) {
        if (p.type === 'text' && !/^<(system-reminder|command)/.test(p.text)) escrever('👤 meap', o.timestamp, p.text);
        else if (p.type === 'tool_result') resultado(Array.isArray(p.content) ? p.content.map((x) => x.text || '').join('\n') : String(p.content ?? ''));
      }
    } else if (o.type === 'assistant' && Array.isArray(o.message?.content)) {
      for (const p of o.message.content) {
        if (p.type === 'text') escrever(`🤖 ${o.message.model || 'assistente'}`, o.timestamp, p.text);
        else if (p.type === 'tool_use') ferramenta(p.name, p.input?.command ?? p.input?.description ?? p.input?.file_path ?? p.input);
      }
    }
  }
} else {
  for (const { timestamp: t, payload: p } of linhas) {
    if (!dentro(t)) continue;
    if (p.type === 'user' && typeof p.content === 'string' && !p.content.startsWith('[JOB NOTIFICATION]') && !p.content.startsWith('The previous response was interrupted')) escrever('👤 meap', t, p.content);
    else if (p.type === 'assistant' && typeof p.content === 'string') escrever('🤖 Kiro', t, p.content);
    else if (p.type === 'tool_call' && p.status === 'pending') ferramenta(p.toolName, p.args?.command ?? p.args?.path ?? p.args?.prompt ?? p.args);
    else if (p.type === 'tool_result') resultado(typeof p.content === 'string' ? p.content : JSON.stringify(p.content));
  }
}
writeFileSync(saida, out.join('\n'));
console.log(`${saida}: ${n} mensagens`);
