// Minimal static server for local play: serves this folder. usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const raiz = new URL('..', import.meta.url).pathname, porta = +(process.argv[2] || process.env.PORT || 8080);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.bin': 'application/octet-stream', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.md': 'text/markdown; charset=utf-8' };
createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const arquivo = normalize(join(raiz, p));
  if (!arquivo.startsWith(raiz) || /(^|\/)(node_modules|treino\/data)(\/|$)/.test(arquivo.slice(raiz.length))) { res.writeHead(404).end(); return; }
  try { const corpo = await readFile(arquivo); res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] || 'application/octet-stream' }).end(corpo); }
  catch { res.writeHead(404).end('não encontrado'); }
}).listen(porta, () => console.log(`Rabisco em http://localhost:${porta}  ·  telão em http://localhost:${porta}/?telao`));
