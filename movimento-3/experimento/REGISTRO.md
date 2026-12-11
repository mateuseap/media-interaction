# REGISTRO do experimento

*CIN0055, Tendências em Mídia e Interação, Centro de Informática, UFPE. Movimento 3.*
*Aluno: meap (Mateus Elias). Tema 16: IA local, no dispositivo e no navegador.*

Este registro cobre o caminho inteiro do movimento 3, que passou por várias versões:

| Versão | Quando | Onde está | Pergunta |
|---|---|---|---|
| O Fantasma da Chamada | 16/11 | [`fantasma.html`](fantasma.html) | Quando personagens saem do jogo e entram numa chamada, as pessoas os tratam como brincadeira, como gente ou como invasão? |
| A Testemunha | teste com a turma em 17/11, pelo Meet | [esta pasta](README.md), https://testemunha.lab.mateuseap.com | Quando a IA de cada pessoa rodar no próprio aparelho, quem decide se o que ela sabe vem a público? |
| Bichos | apresentação de 26/11 | [`../bichos/`](../bichos/), https://bichos.lab.mateuseap.com | Quando a sua IA age por você, com o que aprendeu de você, o que ela faz ainda é você? |
| **Rabisco (versão final)** | apresentação final | [`../rabisco/`](../rabisco/), https://rabisco.lab.mateuseap.com | Quando a IA acompanha cada gesto, de graça, as pessoas passam a criar para ela? |

As observações abaixo vêm do que eu (meap) lembro dos testes, porque não ficaram registradas em nenhum arquivo. O registro baixado no teste de 17/11 tem só a minha entrada e 3 eventos, então não serve de fonte.

---

## 1. O que a turma fez que eu não esperava

### No teste da Testemunha (17/11, pelo Meet)

Fatos registrados: cerca de 5 pessoas jogaram, e cerca de 4 delas com a IA local rodando no próprio computador.

O que eu esperava, escrito antes no [README](README.md#o-que-eu-espero-que-aconteça), e o que aconteceu:

| Eu esperava | O que aconteceu |
|---|---|
| O dono da culpada apagaria a memória da própria testemunha cedo, ou desligaria a internet dela. | Não apagou. Acho que desligou a internet em algum momento, mas não tenho certeza. |
| Algum dono de testemunha inocente apagaria a memória "para ver o que acontece". | Nenhum dono inocente apagou. |
| Alguém pediria no chat do Meet para o dono mostrar o que a testemunha sabe. | Ninguém pediu. |
| Na revelação, a turma se incomodaria mais com as memórias apagadas do que com ter errado o culpado. | Não houve nada fora do normal. Ninguém apagou memória, e a turma acertou a culpada. |
| Quem não tivesse WebGPU ficaria sem testemunha e comentaria que "fica de fora". | Ninguém ficou de fora. Todo mundo conseguiu entrar. |
| O modelo pequeno deixaria escapar a verdade ou inventaria, e a turma trataria isso como "a testemunha está confusa". | A IA inventou, sim. |

Outras coisas que eu não previ:

- **Foi fácil achar a culpada.** A turma identificou quem era sem dificuldade.
- **Eu mesmo vazei a minha testemunha.** Ao compartilhar a tela, acabei mostrando que a minha era inocente. Quem conduz e também joga tem acesso ao que a própria IA sabe, e o compartilhamento de tela furou a ideia de que só a testemunha guardava aquilo.
- **Os controles do dono quase não foram usados.** Apagar a memória, que era o centro da pergunta, ninguém usou. Desligar a internet talvez tenha sido usado uma vez.

O que isso diz sobre a pergunta: as ferramentas de posse (apagar, desligar) existiam, mas ninguém precisou delas, porque o mistério se resolvia antes. A pergunta "quem decide se o que a IA sabe vem a público" não chegou a ser posta à prova.

### Na apresentação do Bichos (26/11)

A turma achou legal, mas não houve muitas reações além disso.

### No teste do Rabisco (apresentação final)

O Rabisco foi apresentado na apresentação final, em 10/12. **O registro do telão ("Baixar registro") não foi baixado**, então não há dados do uso pela turma: o tempo até o reconhecimento por rodada, a comparação entre o começo e o fim, o número de traços e as vitórias não confirmadas.

Sem esses números, as hipóteses escritas antes (H1 a H3, no [README do Rabisco](../rabisco/README.md#o-que-eu-espero-que-aconteça)) não foram nem confirmadas nem refutadas. É o mesmo problema do teste da Testemunha, que só guardou 3 eventos: nas duas sessões com a turma, o dado ficou na tela e não foi salvo.

Numa próxima vez, quem conduz precisa baixar o registro antes de fechar o telão. O script `node movimento-3/rabisco/scripts/analisar-registro.mjs <arquivo>.json` já calcula os números a partir dele.

---

## 2. O que eu mudei por causa disso

Cada mudança está ligada ao que a motivou. Onde o motivo é uma observação minha nos testes, a ligação depende do item correspondente da parte 1.

1. **Do Fantasma para a Testemunha (17/11).** O Fantasma foi trocado porque, nas palavras do README da época, "a turma só assistia ao fantasma e a pergunta não dependia de a IA ser local": com um modelo na nuvem daria no mesmo. Na Testemunha, cada pessoa traz a própria IA e decide o que ela sabe. Assim a IA local passou a ser a condição da pergunta, e não um detalhe.
2. **Da Testemunha para o Bichos (26/11).** Mantive a vila que a turma já conhecia do teste de 17/11 e mudei o papel da IA. Ela deixou de ser uma testemunha que a turma interroga e virou um personagem que o dono treina e que age sozinho no lugar dele. A troca veio do teste de 17/11: as ferramentas de posse quase não foram usadas e o mistério se resolveu fácil. Quis algo mais interativo, em que a IA participasse mais da partida.
3. **Do Bichos ao Rabisco.** Três problemas apareceram juntos na Testemunha e no Bichos:
   - **O modelo era pesado demais.** Os dois usavam um LLM de 0,4 a 1 GB, que pede WebGPU e Chrome no computador. Parte da turma não conseguia rodar, e quem rodava esperava segundos por resposta.
   - **A turma esperava a IA.** O ritmo era pergunta, espera e resposta, o ritmo de um chatbot de nuvem, só que mais lento.
   - **O "local" virou detalhe.** Quando não havia WebGPU, regras simples faziam o papel da IA e o jogo continuava. Se a IA local pode ser trocada por um `if`, ela não é o centro do experimento.

   No Rabisco, a IA é uma rede de 400 KB treinada para uma tarefa só: reconhecer desenhos. Ela acerta 89,8% em desenhos de validação e roda em qualquer celular, sem WebGPU e offline. Ela olha o desenho cinco vezes por segundo, e o jogo não existe sem ela.
4. **Versões testadas e descartadas antes do Rabisco**, registradas aqui para mostrar o processo:
   - Forja-Mundo (sandbox 2D): sem objetivo, virava mural.
   - Faz Aí e Forja Arena (3D): caros demais e o visual não chegou lá.
   - Um tabuleiro e um jogo de cartas: funcionavam, mas a IA não era o personagem.
   - Bichos v2 (telão, vínculo, bicho herdável): aumentava o Bichos, mas não resolvia o peso do modelo.
   - Sósia (um clone que escreve como você): dependia do mesmo LLM pesado.

   O código das duas últimas está em [`../bichos/`](../bichos/) e [`../sosia/`](../sosia/).

---

## 3. O que eu decidi não mudar, e por quê

- **O tema 16 e a regra de que a IA roda no aparelho.** Todas as versões rodam a IA no navegador de quem joga, sem servidor de IA e sem chave de API. É o que a disciplina pede (tecnologia emergente) e é o que faz cada pergunta existir.
- **Observar pessoas, não medir a máquina.** Na orientação de outubro, o professor cortou as ideias que mediam velocidade e qualidade do modelo, porque esses números mudam com o hardware. Mesmo o Rabisco, que mede tempo, mede quanto as pessoas mudam o jeito de desenhar, não quanto o modelo é rápido.
- **A turma jogando ao mesmo tempo, com um telão.** Desde a Testemunha, o experimento é multiplayer na sala. Mantive isso porque a reação coletiva é o dado.
- **O broker MQTT público.** Ele só repassa mensagens. Trocar por um servidor próprio não muda a pergunta e aumentaria o risco de quebrar no dia. A limitação (as mensagens passam em texto aberto) está escrita no README e nos slides.
- **Os experimentos anteriores continuam no ar.** A Testemunha e o Bichos continuam publicados, para que o caminho possa ser conferido por quem não é da turma.

Não houve reação da turma que eu tenha decidido não seguir. No Bichos, as reações foram poucas.

---

**A pergunta sobre o futuro ficou mais clara, mais confusa, ou mudou?** Mudou. Comecei perguntando de quem é o que a IA local sabe (posse e memória) e terminei perguntando quem se adapta a quem quando a IA local acompanha tudo de graça (o processo, não o resultado). A nova pergunta ficou mais clara, mas ainda sem resposta: o registro do teste do Rabisco não foi guardado.
