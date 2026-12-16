# Fazenda Br

Jogo de fazenda em pixel art com tema brasileiro, feito para jogar no navegador do celular (também funciona no PC).

**Jogar:** https://lucassilvaleal00-ui.github.io/fazenda_br/

## Etapa 1 — Primavera
- Mapa da fazenda (80 × 65 blocos) com casa, lagos, penhascos e terreno cheio de mato, pedras, galhos, tocos e árvores
- Jogador com animação nas 4 direções
- Feito para celular: toque para andar e agir, ferramenta escolhida sozinha, segurar para repetir, zoom, tela cheia e salvamento ao sair do app
- Ciclo do dia: das 6h às 2h, noite escurece, chuva rega a plantação, dormir salva o jogo
- Mochila com 36 espaços e barra de atalhos com 12
- Ferramentas: enxada, regador, machado, picareta e foice
- Cultivos da primavera: alface, cenoura, batata-doce, couve, mandioca, feijão, morango e margarida
- Árvores de enfeite (não dão fruto): ipê-amarelo, ipê-roxo, jatobá, paineira, palmeira, pau-brasil e pinheiro, com várias versões de cada. Cortadas, dão madeira e às vezes a semente
- Crescimento como no Stardew: semente, broto, muda, arbusto e árvore; 20% de chance por dia de passar de fase; não vira árvore adulta colada em outra árvore adulta
- A floresta cresce sozinha (regras do Stardew): cada árvore adulta tem 15% de chance por noite de plantar uma semente a até 3 quadrados; árvore adulta pode ter semente para cair ao sacudir (5% por dia); cortada, dá 0 a 2 sementes
- Capim (1 a 4 tufos): 65% de chance por noite de crescer; o capim cheio espalha para os 4 lados (25% em cada)
- Desenhos das árvores e mudas: imagem enviada pelo dono do projeto, reduzida para o tamanho do jogo (src/00_arvores_png.js)
- Árvores frutíferas: jabuticabeira e cajueiro
- Terra arada: clara quando seca, bem escura quando molhada. Terra regada não some; terra vazia e seca há mais de 2 dias tem 50% de chance de sumir a cada noite

## Controles no celular
| Ação | Como |
|---|---|
| Andar | Toque num lugar do mapa, ou use o controle redondo |
| Usar ferramenta | Toque no quadrado ao lado do personagem, ou no botão verde Usar (segure para repetir) |
| Colher, plantar, dormir, ler | Botão amarelo Ação, ou toque na coisa ao lado |
| Escolher item | Toque na barra de baixo; arraste para o lado para ver mais |
| Mochila | Botão Mochila |
| Zoom, som, tela cheia | Menu ☰ |

Dica: no navegador do celular, use "Adicionar à tela inicial" para abrir o jogo como um app.

## Controles (PC)
| Ação | Tecla |
|---|---|
| Andar | W A S D ou setas |
| Usar ferramenta | Clique esquerdo, C ou Espaço |
| Colher, plantar, ler | Clique direito, X ou Enter |
| Escolher item | 1 a 0, - e =, ou rodinha do mouse |
| Mochila | E, I ou Tab |
| Menu | Esc |

## Como o código está organizado
O jogo publicado é um único arquivo, `index.html`. Ele é montado a partir da pasta `src/`:

- `01_util.js` — funções de apoio e desenho de pixels
- `02_sprites_world.js` — desenhos do cenário (terra, água, casa, cercas)
- `03_sprites_life.js` — árvores, cultivos, ícones e o jogador
- `04_data.js` — itens, cultivos, árvores e itens iniciais
- `05_map.js` — montagem do mapa
- `06_game.js` — regras (ferramentas, plantio, dias, salvamento)
- `07_render.js` — desenho na tela
- `08_ui.js` — interface, controles, sons e tela inicial
- `template.html` — estilo e estrutura da página

Depois de mudar algo em `src/`, rode `python3 build.py` para gerar o `index.html` de novo.

## Créditos
- Desenhos, sons e código: originais, feitos para a Fazenda Br (sprites desenhados com a skill pixel-art-jogo-fazenda).
- Fonte VT323 (The VT323 Project Authors), licença SIL Open Font License 1.1 — veja `FONT-LICENSE.txt`.
- Inspirado no ritmo de jogos de fazenda como Stardew Valley; não usa arte, dados nem código desse jogo.
