# PROCESSO: como o movimento 3 foi feito

*CIN0055, Tendências em Mídia e Interação, CIn/UFPE. meap (Mateus Elias), tema 16: IA local, no dispositivo e no navegador.*

Este arquivo conta o caminho do começo ao fim, etapa por etapa. Cada afirmação aponta para a prova: um commit (os hashes são do repositório [`mateuseap/media-interaction`](https://github.com/mateuseap/media-interaction)), um arquivo, ou uma conversa da pasta [`conversas/`](conversas/README.md). As citações de conversa estão entre aspas, do jeito que eu escrevi.

O modo de trabalho foi o mesmo do começo ao fim: eu definia o que queria, um agente de IA (Claude Code até 26/11, Kiro CLI em dezembro) escrevia o código, os textos e fazia o deploy, e eu testava, recusava ou pedia mudanças. Quase todo o código e os textos foram gerados pela IA. O que foi meu: a direção, as recusas, os testes com a turma e as observações deles.

Onde a versão final mora: o link entregue no site aponta para esta pasta (`movimento-3/experimento/`, onde estão a Testemunha, o `REGISTRO.md` e esta entrega). A versão final do experimento, o Rabisco, está em [`../rabisco/`](../rabisco/) e no ar em https://rabisco.lab.mateuseap.com.

---

## Etapa 1. As ideias (14/10)

1. **O que eu queria:** entregar três ideias de experimento para o tema 16, a partir do meu mapa de tendência.
2. **O que pedi e a quem:** ao Claude Code, a partir de um plano com o enunciado e as minhas regras ([`../PLAN.md`](../PLAN.md), [`../TAREFA-1.md`](../TAREFA-1.md), commits `09af186` e `35e6dba`). As regras incluíam "nenhum número ou fonte inventada; 'não encontrei' > inventar" e "nada no site sem minha confirmação".
3. **O que ela produziu:** [`../ideias.md`](../ideias.md), versão 1 (commit `a800ec6`): um teste cego de texto local contra nuvem, uma bancada de velocidade e uma comparação de recusas do modelo.
4. **O que aceitei:** a estrutura (brainstorm, filtros, três ideias com pergunta e tecnologia), porque seguia o enunciado.
5. **O que mudei:** pedi para incluir os feedbacks da aula de 08/10, consultando o banco do site (commit `d046f55`; conversa 01: "se você consultar o DB do site da disciplina, deve ver feedbacks").
6. **Como conferi:** comparei com o enunciado do movimento 3 e com o meu mapa (`activity-03/tendencia-ia-local.md`).
7. **Onde travei:** em nada nessa etapa. O problema apareceu na orientação seguinte.

## Etapa 2. Refazer as ideias depois da orientação (19/10)

1. **O que eu queria:** seguir a direção do professor, "um jogo que roda com e sem modelo local".
2. **O que pedi:** ao Claude Code: "Please, re-do these steps. The teacher has directed me to the following scenario: a game that runs with/without a local model" (conversa 01), e depois uma apresentação do antes e depois.
3. **O que ela produziu:** `ideias.md` versão 2 (commit `d9b19ca`) e os slides do antes e depois (commit `3e33131`, [`apresentacao/2026-10-19-ideias.pdf`](apresentacao/2026-10-19-ideias.pdf)).
4. **O que aceitei:** a correção de rota descrita no topo do `ideias.md` v2. As ideias v1 mediam a máquina (velocidade, qualidade), e esse número muda com o hardware. A v2 observa as pessoas.
5. **O que recusei:** as três ideias da v1 inteiras.
6. **Como conferi:** contra a fala do professor na orientação, registrada no próprio `ideias.md`.
7. **Onde travei:** a ideia ainda era abstrata. Só ficou concreta no experimento.

## Etapa 3. O Fantasma da Chamada (16/11)

1. **O que eu queria:** um experimento que a turma conseguisse usar sozinha no teste pelo Meet.
2. **O que pedi:** ao Claude Code, que analisasse os experimentos dos colegas no site e propusesse algo. Recusei várias propostas: "Cara, achei uma merda. O que mais gostaram foi o de BVGA"; "gostei do interrogatório, mas qual a visão de futuro?"; "achei uma merda, com jogo tava legal, mas vc ta muito preso a ia no celular" (conversa 01).
3. **O que ela produziu:** o Fantasma da Chamada, um personagem com IA local que entra numa chamada do Meet (commit `78120fd`), depois em três fases e com voz local Piper (commit `2c47278`). Publicado no meu servidor (homelab).
4. **O que aceitei:** o uso do meu servidor com subdomínio `.lab.mateuseap.com` ("mas minha preferencia eh hostear no homelab"), e a correção para o fantasma reagir a grosseria e não inventar pistas (commit `7324dbc`).
5. **O que recusei ou mudei:** a primeira versão, na noite de 16/11: "segue, mas eu quero melhorar, achei esse mto fraco, e n tem q ter 3 fases?", o que gerou as três fases (`2c47278`). Depois, a versão inteira, na madrugada de 17/11: "cara, achei uma bela de uma merda, só chat, se bonecos" (conversa 02).
6. **Como conferi:** testando eu mesmo no navegador. Por exemplo, avisei que "não ouço nada saindo da aba" (conversa 02).
7. **Onde travei:** a turma só ia assistir ao fantasma, e a pergunta não dependia de a IA ser local. Saí trocando de experimento (etapa 4).

## Etapa 4. A Testemunha e o teste com a turma (17/11)

1. **O que eu queria:** algo colaborativo, em que cada pessoa trouxesse a própria IA local.
2. **O que pedi:** "Pode mudar a ideia cara, quero algo realmente legal e que seja bom e colaborativo"; usar o meu projeto PixelHub como base para os bonecos e o mapa (conversa 02).
3. **O que ela produziu:** a Testemunha, uma vila em pixel art onde cada pessoa traz uma testemunha que roda no próprio computador (Qwen2.5 1.5B via WebLLM e WebGPU), com um segredo que só ela guarda (commits `64bf07f`, `7644bd5` e `99ca242`). Também os slides do teste ([`apresentacao/2026-11-17-teste-testemunha.pdf`](apresentacao/2026-11-17-teste-testemunha.pdf)).
4. **O que aceitei:** a base do PixelHub (`src/pixelhub/`, MIT, projeto meu) e a pergunta do README: "quem decide se o que ela sabe vem a público?".
5. **O que recusei ou mudei:**
   - "não gosteiii de como ficou a UI, a do pixel hub os bonecos eram mais fluidos" e "Você não fez absolutamente nada em relação ao mapa", o que levou a uma vila nova (`99ca242`);
   - pedi sprites femininos e a escolha de aparência (`0a837e6`);
   - "diminui o tempo do teste, 25 minutos investigando eh mto": virou um relógio de 10 minutos (`56ba66e`);
   - a mais importante: **a IA inventava.** "perguntei onde o cabo estava e ele respondeu CHEIO DE PÂo". A correção foi tirar os fatos do modelo. O código passou a sortear os fatos de cada testemunha e garantir que o fato certo é dito, e o modelo só dá o jeito de falar (commit `bebff53`, "fatos fixos por testemunha").
6. **Como conferi:** jogando eu mesmo antes do teste, e o teste com a turma em 17/11, pelo Meet, com cerca de 5 pessoas.
7. **Onde travei:** o registro baixado no teste ficou com só 3 eventos, então o que aconteceu depende do que eu lembro (ver [`REGISTRO.md`](REGISTRO.md)).

## Etapa 5. A madrugada das explorações e o Bichos (26/11)

1. **O que eu queria:** um projeto para a primeira apresentação, às 8h de 26/11.
2. **O que pedi:** "faz algum jogo legal, com interações com IA que geram itens"; depois algo em 3D, "tipo um krunker.io", "nivel cs2"; depois um jogo de cartas "tipo yugioh" (conversa 03).
3. **O que ela produziu:** Forja-Mundo (sandbox 2D, commit `703b4a0`), Faz Aí (3D com física, `1ce66f6`), um FPS em 3D, o Juízo, um tabuleiro (Atalho Impossível), um jogo de cartas (Invoca) e, por fim, o Bichos (`211e3a2`, `2a3a9dd` e `2aeb049`). Também propôs uma sinuca, que não chegou a ser feita.
4. **O que aceitei:** o Bichos, a partir da minha ideia: "a do bichinho é legal, algo tipo pokemon, imagina cada um com um pet na vila e da pra batalhar". E a tela de batalha com HP (`2aeb049`).
5. **O que recusei:** quase tudo o que veio antes. "cara isso é uma merda, de verdade"; "que juizo caralho, achei a ideia uma merda"; "esperei yu gi oh, recebi um negócio trash, parecendo um site de cartomante"; "cara que ideia merda essa da sinuca"; "Não entendi, por que você meteu um testemunha? Era pra ser algo separado" (conversa 03). Os motivos estão no README do Bichos: o 3D ficou caro e feio no prazo, e sem a IA local como personagem a pergunta se perdia.
6. **Como conferi:** jogando com dois navegadores, sem erros de JavaScript. **Não conferi a IA de verdade:** os testes rodaram sem WebGPU, com as regras simples no lugar do modelo (`docs/sdd/ia-local-2031/progress.md`, "NÃO verificado: IA local de verdade").
7. **Onde travei:** no tempo e no cansaço ("vai caralho, quero dormir"). Saí reaproveitando a vila da Testemunha.

## Etapa 6. Bichos v2 e Sósia, recusados (09/12)

1. **O que eu queria:** "algo legal" para a apresentação de 10/12, presencial, com a turma usando ao vivo.
2. **O que pedi:** ao Kiro CLI, que lesse o site da disciplina e o repositório e fizesse algo "na linha do projeto" (conversa 04).
3. **O que ela produziu:**
   - Bichos v2 (commit `566a398`): telão com QR code, a pergunta "de quem foi?" depois de cada luta, vínculo que decide a obediência e o bicho exportado como arquivo;
   - Sósia (`341474b`): um clone de IA que escreve como você, e a turma tenta descobrir qual resposta é humana.
4. **O que aceitei:** nada dos dois, como experimento. O telão com QR e o registro baixável passaram para o Rabisco.
5. **O que recusei:** "cara, n curti", "Não curti muito o testemunha e nem o bichos, quero algo legal" e, sobre o Sósia, "essa é merda também" (conversa 04).
6. **Como conferi:** testes automatizados com navegadores simulados, os dois verdes antes da recusa.
7. **Onde travei:** a IA estava acertando o código e errando o que eu queria. Saí escolhendo entre três ideias novas, descritas em uma linha cada.

## Etapa 7. O Rabisco (09/12 a 10/12)

1. **O que eu queria:** o jogo de desenho contra a IA do celular, que escolhi entre as três ideias: "o primeiro achei legal".
2. **O que pedi:** ao Kiro CLI, construir, publicar no homelab e fazer os slides. Depois: "as quatro perguntas do professor no slide foi foda, quero que junte com o resto", "as quarto perguntas era mais pra eu me guiar", e "não tem QR code que abre o site", "quero vender o porque isso faz sentido, na visão de futuro" (conversa 04).
3. **O que ela produziu:**
   - uma rede neural pequena, treinada no meu computador com 144 mil desenhos de 40 categorias do Quick, Draw! (Google), que acerta 89,8% dos desenhos de validação;
   - a inferência escrita à mão em TypeScript, sem biblioteca, conferida contra o TensorFlow.js (diferença máxima de 0,0000002);
   - o jogo, o telão e o teste automatizado;
   - o deploy e os slides (commits `e9f70f8` e `dc364dc`).
4. **O que aceitei:** a troca de um modelo de linguagem de cerca de 1 GB por uma rede de 400 KB treinada para uma tarefa só. Foi o que resolveu o problema das etapas 4 a 6: o modelo pesado não rodava para todos e podia ser trocado por regras.
5. **O que recusei ou mudei:**
   - os primeiros slides, que punham as quatro perguntas do professor no centro; viraram um roteiro só meu ([`../rabisco/slides/roteiro.md`](../rabisco/slides/roteiro.md));
   - a falta de QR code nos slides;
   - usar um modelo pronto de terceiros: a IA não achou um publicado (as URLs que tentou deram 404, conversa 04) e treinou o próprio.
6. **Como conferi:**
   - o teste automatizado (`../rabisco/test/e2e.mjs`): telão e três jogadores desenhando traços reais, duas rodadas, contra o site publicado;
   - os testes das regras (`npm test`);
   - a conferência da inferência contra o TensorFlow.js;
   - nesta entrega, uma instalação do zero numa pasta limpa: `npm install`, testes, build e o teste ponta a ponta verdes.
7. **Onde travei:** o certificado do site novo demorou a sair, e o primeiro teste contra o site publicado falhou por isso. Saí esperando a emissão terminar.

## Etapa 8. O REGISTRO e esta entrega (10/12 a 13/12)

1. **O que eu queria:** fechar o `REGISTRO.md` e a entrega final sem trocar o link do site, porque a troca mudaria a data de entrega registrada.
2. **O que pedi:** ao Kiro CLI: "Mete bala, faz o que precisa. Não troca o link". Depois, contei de memória o que aconteceu no teste da Testemunha e no Bichos (conversa 04).
3. **O que ela produziu:** o [`REGISTRO.md`](REGISTRO.md), primeiro com marcas **[preencher]** onde só eu sabia a resposta, depois preenchido com o que eu contei, este arquivo, as conversas exportadas, os PDFs, a divulgação, o relatório e o handoff (conversa 05).
4. **O que aceitei:** a estrutura do registro e a recusa da IA de inventar observações. Ela deixou 16 marcas em vez de chutar o que a turma fez.
5. **O que recusei ou corrigi:** na capa da divulgação, a primeira versão mostrava porcentagens de acerto escritas à mão ("É sol 98%"). Foram trocadas pelas porcentagens que a rede calcula de verdade para cada desenho (conversa 05).
6. **Como conferi:** cada link e arquivo citado aqui foi aberto. Os PDFs foram gerados dos commits indicados. O handoff foi testado por outro agente sem contexto (ver o fim do [`HANDOFF.md`](HANDOFF.md)).
7. **Onde travei:** as conversas tinham trabalho de outros projetos, dados pessoais e o IP do meu servidor misturados. Saí com um exportador que recorta por horário e apaga esses dados ([`conversas/exportar.mjs`](conversas/exportar.mjs)).

---

## Ferramentas e custo

| Ferramenta | Para quê | Custo registrado |
|---|---|---|
| **Claude Code** (modelos `claude-opus-5-5` e `claude-sonnet-5`, segundo as sessões) | Etapas 1 a 5: ideias, Fantasma, Testemunha, explorações, Bichos | Coberto por assinaturas, sem cobrança por uso. Eu não medi o gasto. Tenho duas assinaturas de US$ 20, mais o OpenCode Go e o ChatGPT de US$ 20. As três sessões registram um custo equivalente de API de **US$ 105,26, US$ 114,21 e US$ 76,13** (US$ 295,60), no campo `totalCostUSD` dos arquivos de sessão: é o que custaria pagando por uso, e não o que paguei. |
| **Modelos `gpt-5.6-terra` e `gpt-5.6-sol`** dentro do Claude Code | Parte das respostas das sessões 01 (131 mensagens) e 03 (464 mensagens) | Indica que a cota do Claude acabou em alguns momentos e o 9Router, um gateway de IA no meu servidor, desviou para outro provedor, coberto pelas mesmas assinaturas. Não medi quando nem quanto. |
| **Kiro CLI** (modelo "Auto") | Etapas 6 a 8 | Créditos do Kiro. Não medi quanto foi gasto. |
| **WebLLM** com Qwen2.5 1.5B e 0.5B | A mente das testemunhas e dos bichos, no navegador | Grátis. |
| **TensorFlow.js para Node** | Treinar a rede do Rabisco, no meu computador (cerca de 14 minutos) | Grátis. |
| **Quick, Draw! dataset** (Google, CC BY 4.0) | Os desenhos de treino | Grátis. |
| **Broker MQTT público** (`broker.emqx.io`) | A rede da sala | Grátis. |
| **Meu servidor (homelab)**, k3s e ArgoCD | Publicar todos os experimentos | Já existia antes da disciplina e serve outros projetos; não separei o custo. |

## O que não foi para a IA

- **Senhas:** nenhuma. O login do site da disciplina é só `meap`, sem senha, e eu disse isso à IA ("nao tem senha cara, so botar meap", conversa 01).
- **Chave SSH do servidor:** a IA usou a chave que está no meu computador para publicar no homelab, mas o conteúdo da chave não aparece nas conversas.
- **Mandei e não devia, ou fica o registro:**
  - a chave pública de leitura do banco do site da disciplina estava no guia que colei na conversa 01 e num arquivo do repositório (`apresentacao/guia-opus.txt`); foi apagada do repositório nesta entrega, mas continua no histórico de commits;
  - a IA leu, pelo banco do site, os feedbacks que os colegas deram nas aulas, para usar nas ideias (etapa 1);
  - numa mesma sessão do Kiro, colei um comprovante bancário pessoal, sem relação com o projeto. Esse trecho não foi exportado.
- **Dados da turma:** nomes e falas dos colegas no teste de 17/11 não foram para a IA, além do que eu contei de memória para o `REGISTRO.md`, sem nomes.

## Desafios

- **O mais difícil foi fazer a IA local ser o centro do experimento.** Nas primeiras versões, o modelo de linguagem era grande demais para o computador de todo mundo. Quando ele falhava, regras simples faziam o papel dele e o jogo continuava, sinal de que a pergunta não dependia da IA local. O Rabisco resolveu isso trocando o tipo de IA, e não o jogo.
- **A IA inventava fatos** (Testemunha). Resolvemos tirando os fatos do modelo e deixando só a forma de falar com ele.
- **Pivotar várias vezes de madrugada** (26/11 e 09/12) gerou experimentos que funcionavam e que eu não queria. Faria diferente: escolher a ideia em uma linha antes de deixar a IA construir, como no fim de 09/12.
- **Registrar o teste.** O registro baixado de 17/11 saiu quase vazio, e o do Rabisco, em 10/12, não foi baixado. Nas duas vezes, o dado ficou na tela. Faria diferente: baixar o registro antes de fechar o telão, ou fazer o telão salvar sozinho.

## O que eu ainda não sei

- **Se a IA local da Testemunha e do Bichos rodou bem para a turma.** Eu não testei num computador com WebGPU antes de 26/11, e o registro de 17/11 tem 3 eventos.
- **O resultado do Rabisco com a turma.** Ele foi apresentado na apresentação final (10/12), mas o registro do telão não foi baixado. Não tenho os números, e as hipóteses não foram testadas.
- **Se o tempo até o reconhecimento cai porque as pessoas aprendem a desenhar para a máquina, ou só porque as palavras sorteadas eram mais fáceis.** O jogo não separa as duas coisas. Com uma turma pequena, eu confio pouco numa resposta à pergunta sobre o futuro: serve para ver padrão, não para provar.
- **Os detalhes de como a rede foi treinada.** Entendo o que ela faz, mas não escrevi o código do treino nem da inferência: ele foi gerado pela IA e conferido por testes.
