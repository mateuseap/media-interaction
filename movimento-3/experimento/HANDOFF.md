# HANDOFF: para outra IA continuar o projeto

Você vai continuar este projeto sem poder falar com o autor. Leia este arquivo inteiro antes de mudar qualquer coisa. O que estiver marcado **a confirmar** não foi verificado.

## 1. O que é o projeto

É o experimento do movimento 3 da disciplina CIN0055, Tendências em Mídia e Interação (CIn/UFPE, 2026.2), feito pelo aluno meap (Mateus Elias). O tema dele é o 16: **IA local, no dispositivo e no navegador**.

A versão final é o **Rabisco**, um jogo de sala. O telão sorteia uma palavra e todo mundo desenha no celular. Uma rede neural pequena, que roda no próprio celular, adivinha o desenho cinco vezes por segundo, e quem for reconhecido primeiro pontua mais.

**A pergunta sobre o futuro:** quando a IA acompanha cada gesto, de graça e sem rede, as pessoas passam a criar para ela? No jogo, isso vira uma medida: o tempo até a IA reconhecer, rodada a rodada, e o número de traços de cada desenho.

No ar:
- jogo: https://rabisco.lab.mateuseap.com
- telão: https://rabisco.lab.mateuseap.com/?telao
- slides: https://rabisco.lab.mateuseap.com/slides/

## 2. O mapa do repositório

O repositório é `github.com/mateuseap/media-interaction`, branch `master`, e não usa `develop`. O link entregue no site da disciplina aponta para `movimento-3/experimento/`.

| Caminho | O que é |
|---|---|
| `movimento-3/experimento/` | **Pasta da entrega.** A Testemunha (versão testada com a turma em 17/11) e os arquivos da entrega final: `README.md`, `REGISTRO.md`, `PROCESSO.md`, `RELATORIO-COMPLETO.md`, este `HANDOFF.md`, `conversas/`, `apresentacao/` e `divulgacao/`. |
| `movimento-3/experimento/index.html`, `app.js`, `src/` | O jogo da Testemunha (Phaser, WebLLM, MQTT). `fantasma.html` é a versão anterior, o Fantasma da Chamada. |
| `movimento-3/rabisco/` | **Versão final do experimento.** |
| `movimento-3/rabisco/src/main.ts` | Rede da sala (MQTT), anfitrião (`Anfitriao`: relógio, conferência, placar, troca de anfitrião), quadro de desenho, telas do celular e telão. |
| `movimento-3/rabisco/src/som.ts` | Sons sintetizados com Web Audio. |
| `movimento-3/rabisco/src/modelo.ts` | A inferência da rede, escrita à mão: três blocos de convolução 3×3 com max-pool e duas camadas densas. |
| `movimento-3/rabisco/src/raster.ts` | Transforma traços na imagem de 28×28 que a rede lê. É o mesmo código no treino e no celular. |
| `movimento-3/rabisco/src/regras.ts` | Palavras em português, simplificação dos traços, validação, pontos e resumo da rodada. |
| `movimento-3/rabisco/pesos.bin`, `pesos.json` | Os pesos treinados (float32, na ordem das camadas) e a lista das 40 categorias. |
| `movimento-3/rabisco/treino/` | Download dos dados do Quick, Draw! e o script de treino. |
| `movimento-3/rabisco/test/e2e.mjs` | Teste ponta a ponta: telão e três jogadores simulados. |
| `movimento-3/rabisco/slides/` | Slides de 10/12 e `roteiro.md`, o guia do apresentador. |
| `movimento-3/bichos/`, `movimento-3/sosia/` | Versões anteriores ou descartadas (ver o `REGISTRO.md`). O Bichos continua no ar; o Sósia nunca foi publicado. |
| `movimento-3/faz-ai/`, `movimento-3/forja-mundo/` | Explorações de 26/11, descartadas. |
| `movimento-3/ideias.md`, `PLAN.md`, `TAREFA-1.md` | As ideias de outubro e os planos de trabalho. |
| `activity-03/` | O mapa de tendência do movimento 2 (`tendencia-ia-local.md`) e a skill. As referências e3, e3.1 e e6 vêm daqui. |
| `docs/sdd/ia-local-2031/progress.md` | Notas de progresso até 26/11. |

## 3. Premissas e decisões que não se deve desfazer

1. **A IA roda no aparelho de quem joga.** É o tema 16 e a régua da disciplina ("tecnologia emergente"). Nada de API de nuvem para adivinhar os desenhos.
2. **O experimento observa pessoas, não mede a máquina.** O professor cortou as ideias que mediam velocidade ou qualidade do modelo, porque esses números mudam com o hardware (`movimento-3/ideias.md`, topo). O Rabisco mede o tempo até o reconhecimento para ver se as pessoas mudam o jeito de desenhar.
3. **Rede pequena, treinada para uma tarefa, sem biblioteca no navegador.** As versões com LLM (1 GB, WebGPU) não rodavam para todos e podiam ser trocadas por regras sem mudar o jogo. Não troque `src/modelo.ts` por TensorFlow.js ou ONNX no navegador sem motivo: o bundle ficaria muito maior e passaria a depender de WebGL ou WASM.
4. **`src/raster.ts` é o mesmo no treino e no celular.** Se mudar como os traços viram imagem, é preciso treinar de novo. Senão a rede passa a ver imagens diferentes das do treino e erra.
5. **O anfitrião confere cada vitória** rodando a mesma rede nos traços recebidos, e mede o tempo com o próprio relógio. O anfitrião é o telão na aula, ou o celular de quem criou a sala. Não remova essa conferência: sem ela, qualquer um publica uma vitória falsa pelo broker.
6. **Não trocar o link entregue no site da disciplina.** O site grava a data do envio, e uma troca faria a entrega parecer atrasada. As novidades entram nesta pasta ou são apontadas a partir dela.
7. **Não enviar nada ao site da disciplina** sem a confirmação explícita do aluno.
8. **Documentos em português**, sem números ou fontes inventadas. Quando não souber, escreva "não encontrei" ou "a confirmar".

## 4. Como instalar e rodar do zero

Requisitos: Node.js 20 ou mais novo e git. O Chrome ou o Chromium só são necessários para o teste ponta a ponta.

**Todos os comandos abaixo rodam em `movimento-3/rabisco/`**, a pasta do jogo, e não nesta pasta (`movimento-3/experimento/`), onde está este arquivo.

```
git clone https://github.com/mateuseap/media-interaction
cd media-interaction/movimento-3/rabisco
npm ci --omit=optional          # versões travadas no package-lock.json; sem o TensorFlow, que só serve para treinar
npm test                        # regras: imprime "regras ok"
npm run build                   # recompila app.js
npm run serve                   # servidor próprio, sem dependências: http://localhost:8080 e /?telao
```

Com o `package-lock.json`, `npm run build` reproduz o `app.js` do repositório byte a byte. Se o `git status` mostrar o `app.js` modificado sem você ter mudado `src/`, as versões instaladas não são as do lock: rode `npm ci` de novo. O `npm audit` não aponta vulnerabilidades com essas versões.

Para jogar: abra o telão numa aba e o jogo em outra (ou noutro aparelho), escreva um nome e clique em **Começar** no telão. Parâmetros do telão: `?sala=nome` (sala separada), `&seg=25` (segundos por rodada), `&rodadas=6`.

Teste ponta a ponta:

```
npm run baixar-dados            # cerca de 4 MB por categoria, 40 categorias: ~150 MB em treino/data/
CHROMIUM=$(command -v chromium || command -v chromium-browser || command -v google-chrome) npm run e2e
```

O teste precisa de `treino/data/`: os jogadores simulados desenham traços reais do Quick, Draw!, lidos dali. Ele usa o `playwright-core`, que não baixa navegador, por isso a variável `CHROMIUM` aponta para um Chrome ou Chromium já instalado (no macOS, `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`). O teste deve imprimir só linhas `ok` e terminar em "no page errors". Ele usa o broker MQTT público, então precisa de internet, e grava prints em `test/shots/`.

Treinar de novo: `npm install` (inclui `@tensorflow/tfjs-node`), `npm run baixar-dados` e `npm run treinar`. O treino leva cerca de 14 minutos em 12 núcleos e grava `pesos.bin`, `pesos.json` e `ref.json`.

## 5. Estado atual

**Funciona** (testado em 11/12 numa instalação limpa e contra o site publicado):
- o jogo no celular e no computador, o telão, o QR code, as rodadas, o pódio, o gráfico e o "Baixar registro";
- a rede, com 89,8% em 12 mil desenhos de validação.

**Pela metade:**
- **Não há dados da sessão com a turma.** O Rabisco foi apresentado na apresentação final (10/12), mas o registro do telão não foi baixado. As hipóteses H1 a H3 não foram testadas.

**Não verificado:**
- o toque num celular de verdade (só houve emulação do Chromium);
- o Safari e o iPhone.

**Salas sem telão** (14/12): qualquer pessoa cria uma sala no celular e vira anfitriã. Os resultados de cada rodada e o placar aparecem em todos os celulares. O protocolo passou a usar o prefixo de tópicos `rabisco-v2/`. Mensagens: `sala` (anfitrião, relógio e jogadores, retida), `rodada`, `placar` e `resultado` (retidas), `oi`, `sai`, `traco`, `feito` e `confere`. O registro para pesquisa continua só no telão.

**Quebrado:** nada conhecido.

## 6. Próximos passos, em ordem

1. Fazer o telão guardar o registro sozinho, por exemplo no `localStorage` a cada rodada e com download automático no fim, para não perder os dados de novo. Depois, rodar uma sessão com pessoas e analisar o JSON com `movimento-3/rabisco/scripts/analisar-registro.mjs`.
2. Testar num celular Android e num iPhone de verdade, desenhando com o dedo.
3. A comparação que o slide 13 do Rabisco propõe para outro semestre: uma versão em que a IA comenta cada traço contra outra em que ela só julga no fim.
4. Separar o efeito da palavra do efeito da pessoa: sortear as mesmas palavras no começo e no fim do jogo, para que a queda de tempo não venha só de palavras mais fáceis.

## 7. Armadilhas conhecidas

- **Os nomes das categorias são em inglês** em `pesos.json` (`"coffee cup"`, `"smiley face"`). O português está em `src/regras.ts` (`PALAVRAS`). Ao adicionar uma categoria, mude os dois e treine de novo.
- **O `app.js` está no repositório.** Depois de mudar `src/`, rode `npm run build` e faça o commit do `app.js`, porque o servidor serve o arquivo como está.
- **O deploy fixa um commit.** O servidor baixa `movimento-3/rabisco` de um commit fixo do GitHub (`apps/rabisco/deployment.yaml`, no repositório `mateuseap/homelab`). Um push no `media-interaction` não muda o site sozinho.
- **O broker é público** e as mensagens passam em texto aberto. Não mande nada pessoal por ele. Salas com nomes fáceis podem receber gente de fora; use `?sala=` com um nome difícil numa apresentação.
- **Desenhos simplificados.** `src/regras.ts` simplifica os traços como no conjunto Quick, Draw! (tolerância 2 numa tela de 0 a 255). Mudar isso afeta a precisão.
- **O teste ponta a ponta depende do tempo.** Ele usa a rede de verdade e o broker público, e quedas de rede derrubam o teste. Rode de novo antes de concluir que há um bug.

## 8. Contas e chaves

- **Nenhuma chave de API ou senha** é necessária para rodar ou desenvolver.
- **Broker MQTT** `wss://broker.emqx.io:8084/mqtt`: público, sem conta.
- **Publicação:** o servidor do aluno (k3s com ArgoCD), via o repositório `mateuseap/homelab`. Para publicar, é preciso acesso de escrita a esse repositório. **A confirmar** com o aluno antes de mexer.
- **Site da disciplina:** login `meap`, sem senha. Não envie nada por ele sem confirmação.

## 9. Teste do handoff

**Quem testou:** um agente novo do Kiro CLI (subagente `general-task-execution`), sem nenhum contexto do projeto e sem poder falar com o autor, em 11/12. Ele recebeu só o endereço público do repositório e o pedido do enunciado: ler o `HANDOFF.md`, rodar o projeto e propor o próximo passo. Clonou o repositório numa pasta nova e não mexeu em nada fora dela.

**O que aconteceu:** todos os comandos da seção 4 passaram no clone novo:
- `npm install`, `npm test` ("regras ok") e `npm run build`;
- o servidor respondendo 200 em `/` e em `/pesos.bin`;
- o download de 153 MB de desenhos;
- o teste ponta a ponta, com 15 linhas `ok`, duas rodadas e o telão confirmando todas as vitórias.

**Onde ele se perdeu, e o que corrigi neste arquivo por causa disso:**
1. Não estava dito que os comandos rodam em `movimento-3/rabisco/` e não na pasta deste arquivo. Agora está, no começo da seção 4.
2. O `npm run build` num clone limpo deixava o `app.js` modificado, e o `npm install` criava um `package-lock.json` que não estava no repositório. Corrigi o projeto: o `package-lock.json` agora está no repositório, o `app.js` foi recompilado com essas versões e a seção 4 usa `npm ci` e explica o que fazer se o `app.js` aparecer modificado.
3. O `npm install` avisava de 6 vulnerabilidades. Todas vinham do pacote `serve`, usado só como servidor local. Troquei por um servidor de 20 linhas sem dependências (`scripts/serve.mjs`), e o `npm audit` passou a não apontar nenhuma.
4. O tamanho total do download (cerca de 150 MB), a dependência do teste em `treino/data/` e como achar o caminho do Chrome não estavam escritos. Agora estão.

**O próximo passo que ele propôs:** preencher o `REGISTRO.md` com o JSON do telão, que só o aluno tem. Enquanto isso, deixar pronta no registro a estrutura da análise (mediana de tempo e número de traços na primeira metade contra a segunda, pelos campos `historico`, `nTracos` e `confirmado`). Depois disso, sortear as mesmas palavras no começo e no fim, para separar o efeito da palavra do efeito da pessoa. É a mesma ordem da seção 6.

Depois do teste, o aluno confirmou que o JSON da sessão de 10/12 não foi baixado e não existe. Por isso, o primeiro próximo passo da seção 6 passou a ser fazer o telão guardar o registro sozinho.
