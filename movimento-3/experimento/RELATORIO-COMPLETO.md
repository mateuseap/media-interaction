# RELATÓRIO COMPLETO do movimento 3

*CIN0055, Tendências em Mídia e Interação, CIn/UFPE, 2026.2. Aluno: meap (Mateus Elias). Tema 16: IA local, no dispositivo e no navegador.*

Este relatório foi escrito pelo Kiro CLI, o agente de IA que acompanhou a última fase do projeto (09/12 a 13/12), a partir do repositório, do histórico de commits, do `README.md`, do `REGISTRO.md` e das conversas exportadas em `conversas/`. As fases anteriores foram feitas com o Claude Code, e o que está dito sobre elas vem das conversas 01 a 03 e dos commits. O texto foi escrito para outro agente que não acompanhou nada.

Convenções: **[comprovado]** marca o que tem prova no repositório ou nas conversas, com a referência ao lado. **[suposição]** marca o que é inferência. **[não sei]** marca o que não foi possível apurar. Os hashes de commit são do repositório `github.com/mateuseap/media-interaction`.

---

## 1. O experimento, o tema, a tendência e a pergunta

**O tema.** O tema 16 da disciplina é "IA local: no dispositivo e no navegador": a inteligência sai da nuvem e passa a rodar no celular, no laptop e na aba do navegador, sem chave de API, sem custo por chamada e sem enviar dado para fora (resumo do enunciado do tema, como está nos slides do Rabisco). No movimento 2, o aluno fez um mapa de futuro desse tema (`activity-03/tendencia-ia-local.md`). O `ideias.md` usa os efeitos e3, e3.1, e4, e6, e6.1 e e1.1. Os citados nas versões finais são três:
- e3: tarefas passam a funcionar na web sem servidor de IA;
- e3.1: o custo por uso cai perto de zero;
- e6: agentes pessoais no aparelho agem em nome do dono (usado no Bichos; o Rabisco usa e3 e e3.1).

Do mapa do professor veio a raiz "a inferência vira recurso local não medido", como registra `movimento-3/ideias.md`. [comprovado]

**A tendência explorada pelo experimento final.** Quando o modelo roda no aparelho, "olhar" deixa de custar uma chamada de rede. A máquina pode então acompanhar um gesto continuamente, em vez de julgar só o resultado final.

**O experimento final, o Rabisco.** Um jogo de sala:
- o telão sorteia uma palavra e todo mundo desenha no celular;
- uma rede neural convolucional pequena (102.312 pesos, 400 KB), que roda no próprio celular, dá um palpite cerca de cinco vezes por segundo;
- quando a rede reconhece a palavra com confiança de 50% ou mais, a pessoa pontua, e mais rápido vale mais;
- o telão recebe os traços, mostra a galeria ao vivo e confere cada vitória rodando a mesma rede.

[comprovado: `movimento-3/rabisco/src/main.ts`, `src/regras.ts` (`CONFIANCA = 0.5`), `pesos.json`]

**A pergunta sobre o futuro** (README do Rabisco): "Quando a IA roda no aparelho, de graça e sem rede, ela pode acompanhar cada gesto enquanto a gente cria. As pessoas passam a criar para a máquina?". A medida é o tempo até o reconhecimento e o número de traços, rodada a rodada. [comprovado]

**As perguntas das versões anteriores:**
- Fantasma: "quando personagens saem do jogo e entram nos espaços reais (uma chamada), as pessoas os tratam como brincadeira, como gente ou como invasão?" (`PLAN.md`);
- Testemunha: "Quando a IA de cada pessoa rodar no próprio aparelho, e não no servidor de uma empresa, quem decide se o que ela sabe vem a público?" (`experimento/README.md`);
- Bichos: "Quando a sua IA age por você, com o que aprendeu de você, o que ela faz ainda é você?" (`bichos/README.md`).

[comprovado]

## 2. Cronologia

As datas dos commits estão no fuso de Recife (UTC−3). O repositório tem 74 commits até 10/12, mais os desta entrega (77 no total ao fechar este relatório).

| Data | O que aconteceu | Commits |
|---|---|---|
| 08/09 a 10/09 | Atividade 03 (a skill de futurização) e o teste da skill de uma colega. Fora do movimento 3. | `bd592bc` a `6cbb8e1` |
| 06/10 a 08/10 | Movimento 2: o mapa `tendencia-ia-local.md`, o deck da aula de 08/10 e o roteiro. O deck foi refeito várias vezes. | `995f0d9` a `d3b145f` (PRs #1 a #10) |
| 14/10 | Plano do movimento 3, ideias v1 e feedbacks da aula incluídos. | `09af186`, `35e6dba`, `a800ec6`, `d046f55` |
| 19/10 | Ideias v2, depois da orientação ("um jogo que roda com e sem modelo local"), e os slides do antes e depois. | `d9b19ca`, `3e33131` |
| 16/11 | O Fantasma da Chamada, depois em três fases com voz local Piper. | `78120fd`, `7324dbc`, `ca11554`, `2c47278`, `3b8ee8a` |
| 17/11 (madrugada) | A vila nos computadores, depois a Testemunha, com vila noturna nova, sprites femininos, relógio de 10 minutos e fatos fixos por testemunha. | `64bf07f` a `bebff53` |
| 17/11 (manhã) | Teste da Testemunha com a turma, pelo Meet, com cerca de 5 pessoas. | (sem commit; `progress.md`) |
| 20/11 | Remoção do host antigo `fantasma.lab` do servidor. | `f1cf829` |
| 26/11 (madrugada) | Forja-Mundo, Faz Aí e explorações só locais, depois o Bichos, a tela de batalha e os slides. | `703b4a0` a `6ca8b18` |
| 26/11 (8h) | Primeira apresentação do projeto, com o Bichos. | (slides `056fd26`, `6ca8b18`) |
| 08/12 | Data combinada para a apresentação final, que foi feriado (segundo `apresentacao/README.md`). | — |
| 09/12 (noite) | Bichos v2 e Sósia, ambos recusados, e o Rabisco: treino e jogo. O deploy veio depois do commit, pelos PRs #333 e #334 do homelab. | `566a398`, `341474b`, `e9f70f8` (10/12, 00:12) |
| 10/12 (madrugada) | Slides do Rabisco reescritos como narrativa, com QR codes; `REGISTRO.md`. | `dc364dc`, `e9526a2`, `2f0494d` |
| 10/12 | **Apresentação final**, com os slides do Rabisco (confirmado por meap). O registro do telão não foi baixado. [não sei: o horário e como a turma reagiu] | — |
| 11/12 | Esta entrega: conversas, PDFs, divulgação, processo, handoff, este relatório, `package.json` e teste ponta a ponta do Rabisco. | `f87dacb` em diante |

[comprovado: `git log`; `docs/sdd/ia-local-2031/progress.md`; conversas]

## 3. Arquitetura

### 3.1 A pasta da entrega: `movimento-3/experimento/`

É a pasta do link entregue no site da disciplina, em 16/11.

| Arquivo | Para que serve |
|---|---|
| `index.html`, `app.js`, `src/main.ts`, `src/vila.ts`, `src/pixelhub/` | A Testemunha: Phaser 3, WebLLM e MQTT. `src/pixelhub/` são os bonecos e o movimento do PixelHub, outro projeto do aluno (MIT). |
| `fantasma.html` | O Fantasma da Chamada, a versão anterior. |
| `slides/` | Slides do teste de 17/11. |
| `README.md` | O README da Testemunha, com um aviso no topo que aponta para o Rabisco. |
| `REGISTRO.md`, `PROCESSO.md`, `RELATORIO-COMPLETO.md`, `HANDOFF.md`, `AGENTS.md` | Os documentos da entrega final. |
| `conversas/` | As conversas exportadas e o `exportar.mjs`. |
| `apresentacao/` | PDFs das apresentações. |
| `divulgacao/` | Texto para o público, capa e 14 imagens com legendas. |

### 3.2 A versão final: `movimento-3/rabisco/`

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página única do jogo, para o celular e o telão. CSS embutido; fontes do Google Fonts. |
| `app.js` | O bundle gerado de `src/main.ts` (esbuild, ESM, minificado). Está no repositório porque o servidor serve a pasta como está. |
| `src/main.ts` | Rede da sala, quadro de desenho, laço de palpites (a cada 200 ms) e telão (rodadas, galeria, placar, pódio, gráfico, registro). |
| `src/modelo.ts` | A inferência: convolução 3×3 "same" com ReLU (16, 32 e 64 filtros), cada uma seguida de max-pool 2×2, depois densa de 128 com ReLU e densa de 40 com softmax. Lê os pesos em float32 na ordem do TensorFlow.js. |
| `src/raster.ts` | Traços no espaço 0–255 viram uma imagem de 28×28, com margem de 2,5 pixels, traço desenhado numa grade 4 vezes maior e reduzido pela média, normalizado para o máximo 1. O mesmo código roda no treino e no celular. |
| `src/regras.ts` | As 40 palavras em português, a simplificação de traços (Ramer-Douglas-Peucker, tolerância 2), a validação do que chega pela rede, o limiar de confiança, os pontos e o resumo da rodada. |
| `src/regras.test.ts` | Testes das regras e do rasterizador. |
| `pesos.bin`, `pesos.json` | 409.248 bytes de pesos, e a lista de classes e formatos. |
| `treino/baixar.sh`, `treino/classes.txt`, `treino/treinar.mjs` | Baixam cerca de 4 MB de cada categoria do Quick, Draw! e treinam com TensorFlow.js para Node. |
| `test/e2e.mjs` | Teste ponta a ponta com Playwright: telão e três jogadores simulados, que desenham traços reais. |
| `slides/` | Slides de 10/12 (`index.html`), imagens, QR code em SVG e `roteiro.md`. |
| `package.json` | Dependências e comandos (`test`, `build`, `serve`, `e2e`, `baixar-dados`, `treinar`). |

**Rede da sala** (`src/main.ts`): MQTT por WebSocket em `wss://broker.emqx.io:8084/mqtt`, tópicos `rabisco-cin0055-v1/<sala>/…`:
- `oi`: presença, a cada 3 s;
- `sai`: saída;
- `rodada`: estado da rodada, retido no broker;
- `traco`: traços e palpite atual, a cada 700 ms no máximo;
- `feito`: o celular reconheceu, com os traços e a sequência de palpites;
- `confere`: o veredito do telão;
- `placar`: retido no broker.

O telão é quem manda nas rodadas. Ele sanitiza os traços (no máximo 60 traços e 1.500 pontos, valores de 0 a 255), roda a rede de novo e só então dá os pontos. [comprovado]

**Pontos:** `max(10, round(100 × (1 − ms/total)))`, mais 20 para o primeiro da sala. [comprovado: `src/regras.ts`]

**Publicação:** no servidor do aluno (k3s com ArgoCD), pelo repositório `mateuseap/homelab`:
- `apps/rabisco/`: um init container baixa o tarball do GitHub num commit fixo e extrai `movimento-3/rabisco`;
- um nginx sem privilégios serve a pasta;
- TLS com cert-manager e Let's Encrypt.

PRs do homelab: #333 e #334 (publicação) e #335 e #336 (slides novos). [comprovado: conversa 04]

### 3.3 As outras pastas do movimento 3

- `bichos/`: Bichos (26/11) e Bichos v2 (09/12, no mesmo lugar). Phaser, WebLLM e MQTT, com a vila da Testemunha de dia.
- `sosia/`: Sósia (09/12), nunca publicado.
- `faz-ai/`, `forja-mundo/`: explorações de 26/11.
- `apresentacao/`, `apresentacao-teste/`: slides de 19/10 e uma cópia dos slides do teste de 17/11.
- `ideias.md`, `PLAN.md`, `TAREFA-1.md`.

## 4. Tecnologias, modelos e serviços

| Tecnologia | Onde | Por quê | Alternativas consideradas e descartadas |
|---|---|---|---|
| **WebLLM** com **Qwen2.5** (q4f16 ou q4f32), via WebGPU | Fantasma: 3B por padrão, 1.5B como opção leve (`fantasma.html`). Testemunha, Bichos e Sósia: 1.5B no computador (a Testemunha oferece o 3B como "mente melhor") | Um modelo de linguagem inteiro no navegador, sem servidor nem chave | A Prompt API do Chrome (ideia 3 de outubro): não construída, mantida no `ideias.md` como extensão opcional, com a limitação de só funcionar no Chrome de computador com muito disco e memória |
| **Qwen2.5 0.5B Instruct** | Bichos v2 e Sósia, no celular | Mais leve para telefone | — |
| **Piper** em WebAssembly (vits-web), voz `pt_BR-faber-medium` | Fantasma | Voz gerada no próprio computador | — |
| **Phaser 3** | Testemunha e Bichos | Jogo 2D em pixel art com o PixelHub | Three.js para 3D (Faz Aí, Forja Arena), descartado por ficar "caro e feio no prazo" (`progress.md`) |
| **MQTT** pelo broker público `broker.emqx.io` | Todos os multiplayer | Rede da sala sem servidor próprio | Um servidor próprio, considerado e não adotado (`REGISTRO.md`, parte 3) |
| **Rede convolucional própria**, treinada com **TensorFlow.js para Node**, inferência escrita à mão | Rabisco | 400 KB, sem WebGPU, cerca de 7 ms por palpite medidos num notebook. Deve rodar em celulares comuns, mas só foi testada em emulação do Chromium | Um modelo do Quick, Draw! já publicado por terceiros: a IA não achou um pronto (as URLs que tentou, de um repositório de terceiros, deram 404, conversa 04) e treinou um próprio. TensorFlow.js ou ONNX no navegador: não usados [suposição sobre o motivo: manter o bundle pequeno, sem WebGL ou WASM] |
| **Quick, Draw! dataset** (Google, CC BY 4.0), formato "simplified" | Rabisco | Milhões de desenhos rotulados, abertos | — |
| **esbuild**, **tsx**, **Playwright** | Build, testes e teste ponta a ponta | Rápidos, sem configuração | — |
| **k3s com ArgoCD**, no servidor do aluno | Publicação de tudo | O aluno pediu: "mas minha preferencia eh hostear no homelab, quero o subdomain .lab.mateuseap.com" (conversa 01) | GitHub Pages, citado em `ideias.md` como plano inicial |

**O treino do Rabisco** [comprovado: `treino/treinar.mjs` e `treino/log-do-treino.txt`, a saída do treino, que a exportação da conversa 04 corta]:
- 40 categorias e 3.600 desenhos reconhecidos de cada uma para treino (144 mil), mais 300 por categoria para validação (12 mil);
- aumento de dados: rotação de até ±10°, escala de 0,85 a 1,15 em cada eixo e, em 30% dos casos, só os primeiros traços, porque o jogo adivinha enquanto a pessoa ainda desenha;
- Adam com taxa de 0,002, que cai para 0,0005 nas duas últimas épocas; 7 épocas; lote de 128;
- acerto na validação por época: 0,828, 0,860, 0,873, 0,880, 0,881, 0,897 e 0,898;
- cerca de 14 minutos (de 116 a 123 s por época) em 12 núcleos de CPU.

A inferência escrita à mão foi conferida contra o TensorFlow.js em 20 desenhos de referência, com diferença máxima de 2,09 × 10⁻⁷. Nesta entrega, 560 desenhos que não entraram no treino foram reclassificados para gerar as imagens de divulgação, e a rede acertou 491 (87,7%). [comprovado: sessão do Kiro de 11/12, `conversas/05-…`]

## 5. Como foi feito, etapa por etapa

O `PROCESSO.md` tem a versão de cada etapa no formato do enunciado. Este resumo destaca o que a IA produziu e o que foi aceito, recusado ou corrigido.

1. **Ideias (14/10 e 19/10).** O Claude Code produziu as três ideias da v1 a partir de um plano com regras do aluno. O professor cortou a v1 por medir a máquina. A v2 foi pedida com a direção do professor. **Aceito:** a estrutura e a correção de rota. **Recusado:** as três ideias da v1.
2. **Fantasma (16/11).** O Claude Code propôs vários experimentos, recusados pelo aluno ("Cara, achei uma merda. O que mais gostaram foi o de BVGA"), até o Fantasma. **Corrigido:** o fantasma reagia mal a grosseria e inventava pistas (`7324dbc`). Na noite de 16/11, o aluno pediu mais: "segue, mas eu quero melhorar, achei esse mto fraco, e n tem q ter 3 fases?", e o fantasma ganhou três fases e voz local (`2c47278`). **Recusado no fim**, na madrugada de 17/11: "cara, achei uma bela de uma merda, só chat, se bonecos" (conversa 02).
3. **Testemunha (17/11).** **Aceito:** a ideia de cada pessoa trazer a própria IA local e a base do PixelHub. **Recusados ou corrigidos:**
   - a interface ("não gosteiii de como ficou a UI");
   - o mapa ("Você não fez absolutamente nada em relação ao mapa");
   - o tempo de 25 minutos, que virou 10;
   - as alucinações do modelo ("perguntei onde o cabo estava e ele respondeu CHEIO DE PÂo"). Os fatos de cada testemunha passaram a ser sorteados e garantidos pelo código, e o modelo só dá o tom (`bebff53`).
4. **Explorações e Bichos (26/11).** O Claude Code construiu, nesta ordem: Forja-Mundo (sandbox 2D), Faz Aí (sandbox 3D), um FPS 3D, o Juízo (construído e recusado: "que juizo caralho, achei a ideia uma merda"), um tabuleiro (Atalho Impossível) e um jogo de cartas (Invoca), e propôs uma sinuca, que não chegou a ser feita. O aluno recusou cada um ("cara isso é uma merda, de verdade"; "parecendo um site de cartomante"). **Aceito:** o Bichos, a partir da ideia do aluno ("a do bichinho é legal, algo tipo pokemon"), e a tela de batalha. **Não verificado na época:** a IA local de verdade, porque os testes rodaram sem WebGPU (`progress.md`).
5. **Bichos v2 e Sósia (09/12).** O Kiro CLI construiu as duas versões e as testou com jogadores simulados. **Recusados** pelo aluno: "cara, n curti", "essa é merda também".
6. **Rabisco (09/12 e 10/12).** O aluno escolheu entre três ideias de uma linha: "o primeiro achei legal". O Kiro treinou a rede, escreveu a inferência, o jogo, o telão e o teste, publicou o site e fez os slides. **Corrigido a pedido do aluno:**
   - as quatro perguntas do professor saíram dos slides para um roteiro;
   - os slides viraram uma história, de "o que fiz" a "por que cheguei aqui";
   - entrou um QR code;
   - a visão de futuro ganhou mais espaço.
7. **REGISTRO e entrega final (10/12 a 13/12).** O Kiro escreveu o `REGISTRO.md` com marcas **[preencher]** em vez de inventar observações. O aluno contou de memória o que aconteceu na Testemunha e no Bichos. **Corrigido pela própria IA nesta entrega:** a capa da divulgação tinha porcentagens escritas à mão, trocadas pelas calculadas pela rede (conversa 05).

## 6. Problemas, erros e becos sem saída

- **O modelo de linguagem era pesado demais para a sala.** Ele tinha de 0,4 a 1 GB de download na primeira vez (cerca de 1,8 GB no Fantasma, com o modelo 3B e a voz), pedia WebGPU e Chrome ou Edge num computador, e levava segundos por resposta. Foi a causa de fundo das trocas. **Resolvido** no Rabisco, com uma rede de 400 KB.
- **Alucinações** na Testemunha. **Resolvido em parte:** os fatos passaram a vir do código, mas a IA ainda inventava detalhes no teste, segundo o aluno ("A IA acabou inventando coisas, só isso que dá pra registrar", conversa 04).
- **As regras substituíam a IA.** Sem WebGPU, regras simples faziam o papel do modelo no Bichos, e o jogo continuava igual. É um indício de que a IA local não era essencial ao jogo. **Resolvido** no Rabisco, que não existe sem a rede.
- **O 3D no prazo de uma madrugada:** sem saída. Abandonado (26/11).
- **O registro do teste de 17/11** saiu com só 3 eventos. Não dá para reconstruir o que a turma fez a partir dele. **Não resolvido.** O `REGISTRO.md` depende da memória do aluno.
- **Não havia modelo pronto** para o Rabisco: as URLs de terceiros que a IA tentou deram 404. **Contornado** com um treino próprio.
- **O certificado TLS** do site novo levou cerca de um minuto para sair, e o primeiro teste contra o site falhou com um erro de certificado. **Resolvido** esperando a emissão (conversa 04, onde a mensagem de erro aparece cortada).
- **O teste ponta a ponta teve falsas falhas.** Em 10/12, ele esperava exatamente duas vitórias por rodada, mas a rede reconheceu como "pássaro" a cobra que o terceiro jogador desenhava de propósito errado (conversa 04). O teste passou a aceitar vitórias a mais. Em 11/12, falhou de novo por tempo: um jogador ainda via a tela da rodada anterior quando o teste começou a desenhar. O teste passou a esperar a rodada nova em todos os jogadores (sessão de 11/12).
- **As conversas tinham dados pessoais e outros projetos misturados.** **Resolvido** com o `conversas/exportar.mjs`, que recorta por horário e apaga chaves, e-mails, telefones e IPs.

## 7. Como foi testado

**Pelos agentes, antes de cada entrega:**
- **Testemunha:** verificada com três navegadores antes do teste (`progress.md` no commit `f1cf829`). O mesmo arquivo registra um defeito não retestado: uma testemunha inocente às vezes não revelava a pista dela.
- **Bichos:** jogado com dois navegadores, sem erros de JavaScript, mas **sem WebGPU**, com as regras no lugar do modelo (`progress.md` atual).
- **Bichos v2, Sósia e Rabisco:** testes ponta a ponta com navegadores simulados (Playwright e Chromium), um deles emulando celulares Pixel 7. No Rabisco, o teste cobre:
  - carregamento da rede no celular e palpite no aquecimento;
  - telão vendo os três jogadores e duas rodadas;
  - dois jogadores desenhando traços reais da palavra pedida e um desenhando outra coisa (que às vezes a rede também reconhece);
  - telão confirmando cada vitória, pódio e registro com 2 rodadas;
  - nenhum erro na página.

  Ele passou contra a cópia local, contra o site publicado e, nesta entrega, numa instalação limpa (`npm install`, testes, build e e2e). [comprovado: conversas 04 e 05]
- **A rede:** acerto de validação de 89,8% e conferência da inferência contra o TensorFlow.js.

**Com a turma:**
- **Testemunha, 17/11, pelo Meet:** cerca de 5 pessoas, cerca de 4 com a IA local rodando (`progress.md`). Segundo o aluno:
  - a turma identificou a culpada com facilidade;
  - o aluno revelou sem querer que a sua testemunha era inocente, ao compartilhar a tela;
  - ninguém apagou memórias, e o dono da culpada talvez tenha desligado a internet dela;
  - ninguém ficou de fora;
  - a IA inventou.

  Mudou por causa disso: a troca para um experimento em que a IA participa mais (Bichos). Não mudou: a IA rodando no aparelho, a vila e a sala multiplayer (`REGISTRO.md`).
- **Bichos, 26/11:** "a turma achou legal", com poucas reações (`REGISTRO.md`).
- **Rabisco, 10/12 (apresentação final):** sem dados. Segundo meap, o registro do telão não foi baixado, e não há observações escritas da sessão (`REGISTRO.md`).

## 8. Resultados e o que se aprendeu

- **Sobre a tecnologia:** o que o aparelho faz bem hoje não é rodar um modelo de linguagem grande, e sim uma tarefa estreita, rápida e contínua. Uma rede de 400 KB faz em cerca de 7 ms, num notebook, o que um modelo de 1 GB não faria no celular de todo mundo. É a principal lição do caminho, e está nos slides 4 e 5 do Rabisco. [comprovado como medição; a generalização é **suposição**]
- **Sobre a pergunta da Testemunha:** ela não chegou a ser testada. As ferramentas de posse (apagar e desligar) quase não foram usadas, porque o mistério se resolveu antes (`REGISTRO.md`). [comprovado pelo relato do aluno]
- **Sobre a pergunta do Rabisco:** sem resposta. O registro da sessão de 10/12 não foi guardado, então as hipóteses escritas antes, no README do Rabisco, não foram testadas:
  - H1: o tempo mediano até o reconhecimento cai;
  - H2: o número de traços cai;
  - H3: a turma tenta enganar a IA.
- **Sobre a pergunta do semestre:** segundo o `REGISTRO.md`, ela mudou. Começou em posse e memória ("de quem é o que a IA local sabe") e terminou em adaptação ("quem se adapta a quem quando a IA acompanha tudo de graça"). A linha está marcada para revisão depois do teste do Rabisco.

## 9. Limitações, riscos e o que não funciona

- **Privacidade:** o broker MQTT é público e as mensagens passam em texto aberto: nomes, traços, palpites e, no Bichos e na Testemunha, falas do chat. Qualquer um que saiba o nome da sala pode ler e publicar. O telão confere cada vitória (`feito`) antes de dar os pontos, mas as mensagens `placar` e `rodada` não são autenticadas: qualquer cliente na sala pode publicá-las e mudar o placar e a rodada mostrados nos celulares. A presença e a galeria também não são protegidas. [comprovado: `src/main.ts`, `aoMsgJogador`]
- **Segurança:** a entrada da rede é sanitizada (`sanear` e `limpa` em `src/regras.ts` e `src/main.ts`). Os nomes são escapados antes de entrar no HTML do telão. [comprovado]
- **Viés:** o Quick, Draw! foi desenhado por pessoas do mundo todo, e a rede reconhece melhor o desenho "típico". Por isso H1 e H2 podem confirmar só que a turma aprendeu o desenho típico, e não algo sobre o futuro. A rede conhece só 40 palavras, com nomes em inglês por baixo. [suposição sobre o efeito; o resto está comprovado]
- **Amostra:** turma pequena, uma sessão. Serve para ver padrão, não para provar.
- **Confusão de causas:** o jogo não separa "a pessoa aprendeu a desenhar para a máquina" de "as palavras sorteadas no fim eram mais fáceis". [suposição; o comprovado é que cada rodada tem uma palavra diferente, sorteada sem repetição em `escolherPalavras`]
- **Não testado:** toque num celular de verdade, Safari e iPhone. A IA local da Testemunha e do Bichos num computador com WebGPU, antes do teste com a turma.
- **Dependências externas:** o broker público, o Google Fonts e o CDN do WebLLM (`esm.run`), este nas versões antigas.

## 10. Custos

- **Dinheiro:**
  - as três sessões do Claude Code registram um custo equivalente de API de US$ 105,26, US$ 114,21 e US$ 76,13 (US$ 295,60), no campo `totalCostUSD` dos arquivos de sessão. Segundo meap, nada disso foi cobrado por uso: foi coberto por assinaturas (duas de US$ 20, mais o OpenCode Go e o ChatGPT de US$ 20), e o gasto real não foi medido;
  - Kiro CLI: créditos, não medidos;
  - O resto é grátis: WebLLM, Qwen, TensorFlow.js, Quick, Draw!, broker público. O servidor já existia.
- **Cotas:** as sessões 01 e 03 têm respostas de modelos `gpt-5.6-terra` (131) e `gpt-5.6-sol` (464), além dos Claude. [suposição: a cota do Claude acabou em alguns momentos e o gateway 9Router, no servidor do aluno, desviou para outro provedor, dentro das assinaturas citadas]
- **Tempo:**
  - as sessões registram, no campo `totalDuration`, 91.101.194 ms, 26.646.007 ms e 31.666.128 ms (cerca de 25 h, 7,4 h e 8,8 h de tempo ativo; as duas primeiras se estendem por semanas no calendário);
  - o trabalho concentrou-se em madrugadas (16 e 17/11, 26/11, 09 e 10/12);
  - o treino do Rabisco levou cerca de 14 minutos.

## 11. O que ficou por fazer

1. Uma sessão com pessoas em que o registro do telão seja guardado. Melhor ainda: fazer o telão guardar o registro sozinho, porque nas duas sessões com a turma o dado se perdeu.
2. Um teste com celulares de verdade.
3. As ideias do slide 13 do Rabisco para outro semestre:
   - comparar uma IA que comenta cada traço com uma que só julga no fim;
   - ajustar a rede no aparelho, com os desenhos de cada pessoa.

---

## O que corrigi neste relatório

**Revisão automática.** Em 11/12, um segundo agente do Kiro CLI, sem o contexto do primeiro, conferiu cerca de 260 afirmações deste relatório contra o repositório, o histórico e as conversas, e apontou 20 problemas. Todos foram corrigidos no texto acima:

1. A ordem das explorações de 26/11 estava errada e faltava o Juízo, construído e recusado.
2. Vários dados citavam as conversas 04 e 05, mas não aparecem nos arquivos exportados, que cortam as saídas longas. Exemplos: as notas por época do treino e o erro de certificado. A saída do treino agora está em `rabisco/treino/log-do-treino.txt`, e as outras citações foram reescritas.
3. A falha do teste ponta a ponta de 10/12 teve outra causa: a rede reconheceu a cobra do terceiro jogador como "pássaro". O relatório também dizia, sem base, que o terceiro jogador nunca é reconhecido.
4. Uma frase atribuída "ao site" entre aspas não está no site: é um resumo dos slides. Tirei as aspas.
5. Os efeitos do mapa: o `ideias.md` usa seis, e não três.
6. "Feriado municipal segundo o plano da disciplina" não tinha fonte no repositório.
7. O horário da apresentação de 10/12 era dedução.
8. Uma citação de conversa estava com outras palavras.
9. "achei esse mto fraco" foi o pedido que gerou as três fases do Fantasma, e não a recusa final.
10. O modelo do Fantasma era o 3B, e não o 1.5B.
11. O tamanho do download estava exagerado: de 0,4 a 1 GB, e 1,8 GB só no Fantasma.
12. O "modelo de terceiros fora do ar" eram URLs que deram 404. O motivo "para não depender de terceiros" foi inventado.
13. A Prompt API não foi "descartada": ficou como extensão opcional.
14. As ideias para outro semestre estão nos slides, e não no README.
15. "Roda em qualquer celular" não foi testado em celular de verdade.
16. Os testes da Testemunha e do Bichos estavam misturados, e faltava um defeito registrado e não retestado.
17. "O telão protege os pontos" era exagero: `placar` e `rodada` não são autenticados.
18. A confusão entre aprender e sortear palavras fáceis estava marcada como comprovada, mas é suposição.
19. A duração das sessões é tempo ativo, e não tempo corrido.
20. O commit `e9f70f8` não inclui o deploy.

A revisão também encontrou um número errado fora deste relatório: `README.md` do Rabisco e `PROCESSO.md` diziam 0,0000003 de diferença contra o TensorFlow.js, e o log mostra 2,09 × 10⁻⁷. Os dois foram corrigidos.

**Revisão final.** meap pediu ao Kiro para fazer esta revisão por ele, em 11/12, depois de responder às perguntas que a IA deixou abertas. O que mudou nessa revisão:

1. **A apresentação final.** O relatório dizia "não sei se foi a de 5 ou a de 30 minutos". Segundo meap, a apresentação final foi em 10/12, com os slides do Rabisco. A cronologia e a seção 7 foram corrigidas.
2. **Os resultados do Rabisco.** O relatório tratava os números da sessão com a turma como "a preencher", esperando um registro. Segundo meap, o registro não foi baixado e não existe. As seções 7, 8 e 11 passaram a dizer que não há dados e que as hipóteses não foram testadas, em vez de prometer números.
3. **Os custos.** O relatório deixava em aberto se os US$ 295,60 foram cobrados. Segundo meap, foram cobertos por assinaturas, e o gasto real e os créditos do Kiro não foram medidos. Agora a seção 10 diz isso, e o valor aparece só como equivalente de API.
4. **Outras conversas.** Não há chats de navegador neste computador, como registra `conversas/README.md`.
5. **O que ficou por fazer:** a lista foi refeita sem os itens que dependiam dessas respostas.

O resto do texto foi relido contra o repositório depois da revisão automática, e não achei outros erros. Ficam como limites declarados, e não como erros: os marcadores [suposição] e [não sei] que sobraram, como o horário e a reação da turma em 10/12 e os motivos não escritos de algumas escolhas técnicas.
