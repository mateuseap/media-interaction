# Legendas das imagens

Nenhuma imagem mostra pessoas reais. Os jogadores "Ana", "Bia" e "Caio" são navegadores controlados por um teste automatizado (`movimento-3/rabisco/test/e2e.mjs`). Eles desenham traços reais do conjunto Quick, Draw!, do Google (licença CC BY 4.0), e cada um entra numa sala de teste separada. Por isso os códigos QR das telas apontam para salas de teste (`?sala=e2e…`). Todos os palpites e porcentagens que aparecem nas imagens foram calculados pela rede do Rabisco, nenhum foi escrito à mão.

| Arquivo | O que mostra | De onde vem |
|---|---|---|
| `../capa.png` | Capa: o nome do jogo e seis desenhos do Quick, Draw! com o palpite real da rede (de 94% a 100%). | Montagem em HTML renderizada com Playwright e Chromium. Os desenhos ficaram fora do treino. |
| `01-telao-galeria-de-uma-rodada.png` | O telão depois de uma rodada: os três desenhos, quem a IA reconheceu, em quantos segundos e em que ordem, e o placar. | Print do telão (`/?telao`) durante o teste automatizado contra o site publicado. |
| `02-telao-durante-a-rodada.png` | O telão no meio de uma rodada: a palavra sorteada, o relógio e os desenhos aparecendo ao vivo, com o palpite de cada celular. | Print do telão durante o teste automatizado. |
| `03-computador-aquecimento.png` | A tela de um jogador antes do jogo começar: ele desenha livre e a IA já chuta ("É sol 100%"). | Print de um jogador simulado num navegador de computador. |
| `04-computador-ia-reconheceu.png` | A tela de um jogador quando a IA reconhece o desenho: os pontos, a confirmação do telão e o desenho feito. | Print de um jogador simulado num navegador de computador. |
| `05-celular-ia-ainda-tentando.png` | Um celular no meio da rodada: a palavra pedida é "nuvem", o jogador desenhou outra coisa e a IA diz "Acho que é cobra 68%". | Print de um jogador simulado com a tela de um Pixel 7 (emulação do Chromium). |
| `06-telao-podio-e-grafico.png` | O fim do jogo no telão: pódio, comparação entre o começo e o fim e gráfico com o tempo de cada rodada. | Print do telão durante o teste automatizado. |
| `07-telao-sala-de-espera.png` | O telão antes de começar: o código QR para entrar e quem já está na sala. | Print do telão durante o teste automatizado. |
| `08-esquema-como-funciona.png` | Esquema em quatro passos: o telão sorteia, você desenha, o celular adivinha e o telão confere. | Ilustração feita em HTML e renderizada com Playwright e Chromium. |
| `09-antes-e-depois-tamanho-do-modelo.png` | Antes e depois: o modelo de linguagem de cerca de 1 GB da Testemunha e do Bichos, contra a rede de 400 KB do Rabisco. | Ilustração feita em HTML e renderizada com Playwright e Chromium. |
| `10-as-40-palavras.png` | As 40 palavras do jogo, com um desenho real de cada uma. | Desenhos do Quick, Draw! (Google, CC BY 4.0), montados em HTML e renderizados com Playwright. |
| `11-doze-desenhos-de-gato.png` | Doze desenhos de gato que a rede não viu no treino, com o palpite dela embaixo de cada um. Onze foram reconhecidos e um virou "estrela 64%". | Desenhos do Quick, Draw! (Google, CC BY 4.0). Palpites calculados com `src/modelo.ts`. |
| `12-testemunha-tela-de-entrada.png` | A tela de entrada da Testemunha, o experimento testado com a turma em 17/11. | Print do site publicado (https://testemunha.lab.mateuseap.com). |
| `13-bichos-telao.png` | O telão do Bichos (versão de 09/12): a praça, o placar, a luta ao vivo e as respostas à pergunta "de quem foi?". | Print do telão do Bichos durante um teste automatizado com jogadores simulados. |
| `14-bichos-celular-depois-da-luta.png` | O Bichos num celular depois de uma luta, com a pergunta "De quem foi essa derrota?". | Print de um jogador simulado com a tela de um Pixel 7 (emulação do Chromium). |
