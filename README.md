# Fazenda Br

Jogo de fazenda em pixel art com tema brasileiro, feito para rodar no navegador (PC e celular).

**Jogar:** https://lucassilvaleal00-ui.github.io/fazenda_br/

## Etapa 1 — Primavera
- Mapa da fazenda (80 × 65 blocos) com casa, lagos, penhascos, estufa abandonada e terreno cheio de mato, pedras, galhos, tocos e árvores
- Jogador com animação nas 4 direções
- Controles de teclado, mouse e toque (controle virtual no celular)
- Ciclo do dia: das 6h às 2h, noite escurece, chuva rega a plantação, dormir salva o jogo
- Mochila com 36 espaços e barra de atalhos com 12
- Ferramentas: enxada, regador, machado, picareta e foice
- Cultivos da primavera: alface, cenoura, batata-doce, couve, mandioca, feijão, morango e margarida
- Árvores: ipê-amarelo, jequitibá e araucária (nascem de sementes) e as frutíferas jabuticabeira e cajueiro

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
- Desenhos, sons e código: originais, feitos para a Fazenda Br.
- Fonte VT323 (The VT323 Project Authors), licença SIL Open Font License 1.1 — veja `FONT-LICENSE.txt`.
- Inspirado no ritmo de jogos de fazenda como Stardew Valley; não usa arte, dados nem código desse jogo.
