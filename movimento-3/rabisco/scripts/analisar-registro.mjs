// Reads the JSON from "Baixar registro" on the telão and prints the numbers the REGISTRO.md asks for.
// usage: node scripts/analisar-registro.mjs rabisco-<sala>-<data>.json
import { readFileSync } from 'node:fs';
const r = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const mediana = (v) => { const a = [...v].sort((x, y) => x - y); if (!a.length) return null; const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };
const media = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
const f = (x, d = 1) => (x == null ? '–' : x.toFixed(d));
const hist = r.historico || [], reg = r.registro || [], n = hist.length, meio = Math.ceil(n / 2);
console.log(`Sala ${r.sala}, ${n} rodadas de ${r.segundos} s, ${new Set(reg.map((e) => e.nome)).size} jogadores\n`);
console.log('Rodada | palavra | reconhecidos | mediana (s) | traços (média)');
for (const h of hist) {
  const e = reg.filter((x) => x.n === h.n);
  console.log(`${h.n} | ${h.palavra} | ${h.reconhecidos}/${h.total} | ${f(h.mediana == null ? null : h.mediana / 1000)} | ${f(media(e.map((x) => x.nTracos).filter(Number.isFinite)))}`);
}
const metade = (a, b) => {
  const hs = hist.filter((h) => h.n > a && h.n <= b), ids = new Set(hs.map((h) => h.n)), es = reg.filter((x) => ids.has(x.n));
  const ok = es.filter((x) => x.reconhecido && x.confirmado !== false);
  return { rodadas: hs.length, mediana: mediana(ok.map((x) => x.ms / 1000)), tracosOk: media(ok.map((x) => x.nTracos)), tracos: media(es.map((x) => x.nTracos).filter(Number.isFinite)), taxa: es.length ? ok.length / es.length : null };
};
const A = metade(0, meio), B = metade(meio, n);
console.log(`\nPrimeira metade (rodadas 1 a ${meio}): mediana ${f(A.mediana)} s, ${f(A.tracos)} traços por desenho (${f(A.tracosOk)} nos reconhecidos), ${f(A.taxa == null ? null : A.taxa * 100, 0)}% reconhecidos`);
console.log(`Segunda metade (rodadas ${meio + 1} a ${n}): mediana ${f(B.mediana)} s, ${f(B.tracos)} traços por desenho (${f(B.tracosOk)} nos reconhecidos), ${f(B.taxa == null ? null : B.taxa * 100, 0)}% reconhecidos`);
const nao = reg.filter((x) => x.reconhecido && x.confirmado === false);
console.log(`\nVitórias do celular que o telão não confirmou: ${nao.length}${nao.length ? ' (' + nao.map((x) => `${x.nome} na rodada ${x.n}`).join(', ') + ')' : ''}`);
console.log('\nAtenção: a comparação entre metades mistura o efeito das pessoas com o das palavras sorteadas, que mudam a cada rodada.');
