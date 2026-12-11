# Conversas com IA

As conversas que fizeram o movimento 3, exportadas para Markdown com [`exportar.mjs`](exportar.mjs). Cada arquivo mostra, em ordem, o que eu (meap) pedi, o que a IA respondeu e os comandos que ela rodou.

| Arquivo | Ferramenta | Período (UTC) | Do que trata |
|---|---|---|---|
| [`01-claude-code-2026-10-07-a-11-16.md`](01-claude-code-2026-10-07-a-11-16.md) | Claude Code | 07/10 a 16/11 | Mapa de tendência e deck da aula de 08/10 (movimento 2), ideias do movimento 3 (14/10 e 19/10), slides do antes e depois, escolha do experimento e primeira versão do Fantasma da Chamada. |
| [`02-claude-code-2026-11-16-a-11-26.md`](02-claude-code-2026-11-16-a-11-26.md) | Claude Code | 16/11 a 20/11 e 26/11 | O Fantasma em três fases, a troca para a Testemunha, as correções feitas na madrugada do teste de 17/11 e a remoção do host antigo. |
| [`03-claude-code-2026-11-26.md`](03-claude-code-2026-11-26.md) | Claude Code | 26/11 | As explorações da madrugada (Forja-Mundo, Faz Aí, FPS 3D, cartas, tabuleiro), recusadas uma a uma, até o Bichos e os slides de 26/11. |
| [`04-kiro-2026-12-09-a-12-10.md`](04-kiro-2026-12-09-a-12-10.md) | Kiro CLI | 10/12, 00:39 a 03:43 (21:39 a 00:43 de 09/12 em Recife) | Bichos v2 e Sósia, recusados, e o Rabisco: treino da rede, jogo, deploy, slides, `REGISTRO.md`. |
| [`05-kiro-2026-12-11-entrega-final.md`](05-kiro-2026-12-11-entrega-final.md) | Kiro CLI | a partir de 11/12, 03:59 | Esta entrega final: exportação das conversas, PDFs, divulgação, `PROCESSO.md`, relatório e handoff. |

## O que foi removido, e por quê

- **Senhas, chaves e tokens:** padrões de chaves de API, tokens do GitHub, JWTs, chaves privadas e campos `password=` ou `token=` viraram `[removido]`. A chave pública de leitura do banco do site da disciplina também foi retirada.
- **Dados pessoais:** e-mails, telefones (inclusive os que aparecem nas mensagens de WhatsApp coladas na conversa), CPFs e IPs públicos, como o do meu servidor e o da rede de onde eu acessava.
- **Trabalho de outros projetos:** as sessões também tinham pedidos que não são da disciplina. A sessão 02 tinha a criação de um site de simulados, e a sessão do Kiro tinha o redesign dos meus sites, ajustes no design system Halora, a atualização de um serviço do servidor e uma conversa pessoal sobre um estorno bancário. Esses trechos ficaram de fora pelos recortes de horário passados ao `exportar.mjs`. O nome da empresa onde trabalho virou `[trabalho]`.
- **Saídas longas:** a saída de cada comando foi cortada em 400 caracteres, e cada mensagem em 6.000. O raciocínio interno dos modelos não foi exportado.

## O que não tem conversa guardada

- **O começo do semestre (atividades 01 e 03, até 06/10):** não achei sessões dessa época neste computador. Elas não são do movimento 3.
- **As sub-tarefas (subagentes) do Claude Code de outubro:** estão nos arquivos originais em `~/.claude/projects/` e não foram exportadas, porque repetem o que a sessão principal conta.
- **A confirmar por meap:** se alguma parte do movimento 3 teve ajuda de ChatGPT, Gemini ou Claude no navegador, os links de compartilhamento vão em `LINKS.md`, nesta pasta.

## Como exportar de novo

```
node exportar.mjs claude ~/.claude/projects/<pasta>/<sessão>.jsonl saida.md "Título" [início fim ...]
node exportar.mjs kiro ~/.kiro/sessions/<…>/messages.jsonl saida.md "Título" início fim [início fim ...]
```

Os horários são ISO em UTC e marcam os trechos que entram. O primeiro comando, sem horários, exporta a sessão inteira.
