# Rabisco

*CIN0055, Tendências em Mídia e Interação, CIn/UFPE. meap (Mateus Elias), tema 16: IA local no dispositivo e no navegador.*

**Para jogar:** https://rabisco.lab.mateuseap.com (qualquer celular ou computador com navegador recente).
**Telão:** https://rabisco.lab.mateuseap.com/?telao (`&seg=25` muda o tempo da rodada, `&rodadas=6` o número de rodadas, `?sala=nome` cria uma sala separada).
**Slides:** https://rabisco.lab.mateuseap.com/slides/

## O que é

O telão sorteia uma palavra e todo mundo desenha ao mesmo tempo no celular. Uma rede neural pequena, que roda no próprio celular, olha o desenho cinco vezes por segundo e diz o que acha que é. Quando ela reconhece a palavra, a pessoa pontua; quem for reconhecido mais rápido ganha mais. O telão mostra todos os desenhos ao vivo, com o palpite de cada IA, e confere cada vitória rodando a mesma rede de novo.

## A pergunta sobre o futuro

**Quando a IA roda no aparelho, de graça e sem rede, ela pode acompanhar cada gesto enquanto a gente cria. As pessoas passam a criar para a máquina?**

No jogo, isso vira uma medida: o tempo até a IA reconhecer, rodada a rodada, e o número de traços. Se o tempo cai e os desenhos ficam mais simples, a turma aprendeu a desenhar para a máquina.

## Tecnologia emergente, e por que não dá com tecnologia madura

- Um classificador convolucional de 102 mil pesos (400 KB), treinado em 144 mil desenhos de 40 categorias do [Quick, Draw!](https://github.com/googlecreativelab/quickdraw-dataset) (Google, CC BY 4.0). Acerta 89,8% de 12 mil desenhos de validação que não viu no treino.
- A inferência foi escrita à mão em TypeScript (`src/modelo.ts`), sem biblioteca: roda em qualquer celular, sem WebGPU e sem internet depois de carregar. Cada palpite leva cerca de 7 ms num notebook. A saída bate com o TensorFlow.js com diferença máxima de 0,0000002.
- Com uma API de nuvem, 30 pessoas pedindo 5 palpites por segundo durante 25 segundos dariam 3.750 chamadas por rodada, com latência de rede em cada uma e cada traço registrado num servidor. Acompanhar o gesto em tempo real só é viável quando o modelo mora no aparelho.

## Como usar

1. Abra o telão no projetor: `/?telao`.
2. A turma entra pelo QR code e escreve o nome. Enquanto espera, cada um pode desenhar livre para ver a IA chutando.
3. No telão, clique em **Começar**. Cada rodada tem 25 s; acaba antes se todo mundo for reconhecido.
4. Entre as rodadas, o telão mostra a galeria e o gráfico de tempo por rodada. No fim, o pódio e a comparação entre o começo e o fim do jogo.
5. Clique em **Baixar registro** antes de fechar.

## O que eu espero que aconteça

Escrito antes de a turma jogar:

- **H1.** O tempo mediano até o reconhecimento cai da primeira para a segunda metade do jogo.
- **H2.** O número de traços por desenho cai: as pessoas tiram detalhes que a IA não usa.
- **H3.** Quando a IA erra de um jeito engraçado, a turma tenta enganá-la de propósito.
- Se o tempo e os traços não mudarem, a pergunta não se sustenta neste formato.

## O que é coletado

No registro do telão, por pessoa e rodada: a palavra, se foi reconhecido, se o telão confirmou, o tempo, o número de traços e a sequência de palpites da IA. Os traços vão do celular para o telão para montar a galeria. Não há conta, câmera, microfone nem localização. A sala usa um broker MQTT público (`broker.emqx.io`), então nomes, traços e palpites passam por ele em texto aberto.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `index.html`, `app.js` | O jogo (celular e telão) e o bundle compilado |
| `pesos.bin`, `pesos.json` | Os pesos da rede e a lista de categorias |
| `src/main.ts` | Rede da sala, quadro de desenho, telão |
| `src/modelo.ts` | A inferência da rede, escrita à mão |
| `src/raster.ts` | Traços para imagem de 28×28, igual no treino e no celular |
| `src/regras.ts` | Palavras, simplificação dos traços, pontos (com teste em `src/regras.test.ts`) |
| `treino/` | Como baixar os dados e treinar de novo; `log-do-treino.txt` é a saída do último treino |
| `test/e2e.mjs` | Teste ponta a ponta: telão e três jogadores simulados |
| `scripts/serve.mjs`, `scripts/analisar-registro.mjs` | Servidor local sem dependências, e os números do registro baixado no telão |
| `package.json` | Dependências e comandos (`npm test`, `build`, `serve`, `e2e`, `treinar`) |
| `slides/` | Slides da apresentação |

## Como rodar numa máquina nova

Precisa de Node.js 20 ou mais novo. Nada mais é obrigatório: o jogo é um site estático.

```
cd movimento-3/rabisco
npm ci --omit=optional        # versões do package-lock.json: mqtt, qrcode, esbuild, tsx, playwright-core
npm test                      # regras do jogo
npm run build                 # gera app.js a partir de src/main.ts
npm run serve                 # servidor próprio em http://localhost:8080 (telão em /?telao)
```

O `app.js`, os pesos da rede (`pesos.bin`, `pesos.json`) e o `index.html` já estão no repositório, então `npm run serve` funciona mesmo sem compilar. Os celulares precisam alcançar o mesmo endereço. Na rede local, troque `localhost` pelo IP do computador. Para a turma, use o site publicado.

**Teste ponta a ponta** (telão e três jogadores simulados, que desenham traços reais do Quick, Draw!):

```
npm run baixar-dados          # ~4 MB por categoria, ~150 MB no total, em treino/data/
CHROMIUM=/caminho/do/chrome npm run e2e
```

## Como treinar de novo

```
npm install                   # inclui @tensorflow/tfjs-node (opcional, ~660 MB instalado)
npm run baixar-dados
npm run treinar               # ~14 min em 12 núcleos; grava pesos.bin, pesos.json e ref.json
```

O `ref.json` guarda saídas de referência do TensorFlow.js para conferir `src/modelo.ts`. No último treino, a diferença máxima foi de 0,0000002.

Não há senha, chave de API ou conta: o broker MQTT (`broker.emqx.io`) é público e não pede login.
