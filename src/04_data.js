// ===== Fazenda Br — dados do jogo =====
// Valores próprios da Fazenda Br (inspirados no ritmo de jogos de fazenda)

const ITEMS = {
  // ferramentas
  enxada:   { name: 'Enxada', cat: 'ferramenta', tool: 'hoe', desc: 'Prepara a terra para o plantio.' },
  regador:  { name: 'Regador', cat: 'ferramenta', tool: 'can', desc: 'Rega a terra arada. Encha na água.' },
  machado:  { name: 'Machado', cat: 'ferramenta', tool: 'axe', desc: 'Corta galhos, tocos e árvores.' },
  picareta: { name: 'Picareta', cat: 'ferramenta', tool: 'pick', desc: 'Quebra pedras. Também desfaz terra arada.' },
  foice:    { name: 'Foice', cat: 'ferramenta', tool: 'scythe', desc: 'Corta mato e capim. Não gasta energia.' },
  // (v13) as sementes de plantio saíram do jogo: vamos recomeçar essa parte do zero
  // colheita
  alface:     { name: 'Alface', cat: 'cultivo', price: 40, energy: 10, desc: 'Folhas fresquinhas e crocantes.' },
  cenoura:    { name: 'Cenoura', cat: 'cultivo', price: 30, energy: 12, desc: 'Doce e laranjinha.' },
  batatadoce: { name: 'Batata-doce', cat: 'cultivo', price: 80, energy: 20, desc: 'Boa para assar no fogão a lenha.' },
  couve:      { name: 'Couve', cat: 'cultivo', price: 110, energy: 15, desc: 'Perfeita para acompanhar uma feijoada.' },
  mandioca:   { name: 'Mandioca', cat: 'cultivo', price: 190, energy: 25, desc: 'Também chamada de aipim ou macaxeira.' },
  feijao:     { name: 'Feijão', cat: 'cultivo', price: 40, energy: 10, desc: 'O feijão de todo dia.' },
  morango:    { name: 'Morango', cat: 'cultivo', price: 120, energy: 15, desc: 'Vermelhinho e perfumado.' },
  margarida:  { name: 'Margarida', cat: 'flor', price: 50, desc: 'Uma flor simples e alegre.' },
  // frutas e árvores
  jabuticaba: { name: 'Jabuticaba', cat: 'fruta', price: 90, energy: 15, desc: 'Nasce grudada no tronco da jabuticabeira.' },
  caju:       { name: 'Caju', cat: 'fruta', price: 80, energy: 15, desc: 'Fruta suculenta com a castanha na ponta.' },
  // árvores de enfeite: não dão fruto
  // árvores de enfeite (v10): cada espécie tem a sua semente e o seu jeito de crescer
  sem_brauna:      { name: 'Semente de Braúna', cat: 'semente_arvore', tree: 'brauna', price: 5, desc: 'Árvore de madeira escura e copa verde-escura. Cresce devagar.' },
  sem_angico:      { name: 'Semente de Angico', cat: 'semente_arvore', tree: 'angico', price: 5, desc: 'Árvore de tronco avermelhado e copa verde. Cresce rápido.' },
  sem_craibeira:   { name: 'Semente de Craibeira', cat: 'semente_arvore', tree: 'craibeira', price: 5, desc: 'Árvore de tronco claro e copa verde-amarelada. Crescimento médio.' },
  sem_jurema:      { name: 'Semente de Jurema', cat: 'semente_arvore', tree: 'jurema', price: 5, desc: 'Árvore pequena e resistente, de folhas miúdas. Cresce muito rápido.' },
  sem_mogno:       { name: 'Semente de Mogno-brasileiro', cat: 'semente_arvore', tree: 'mogno', price: 5, desc: 'Árvore grande de copa larga e tronco avermelhado. Cresce bem devagar.' },
  sem_seringueira: { name: 'Semente de Seringueira', cat: 'semente_arvore', tree: 'seringueira', price: 5, desc: 'Árvore alta de tronco cinza-claro. Crescimento médio.' },
  mel:             { name: 'Mel', cat: 'fruta', price: 120, energy: 35, desc: 'Mel da colmeia. Dá muita energia.' },
  roupa_apicultor: { name: 'Roupa de apicultor', cat: 'roupa', price: 400, desc: 'Macacão, luvas e chapéu com véu. Selecione e toque em Usar para vestir ou tirar. Com ela as abelhas não te ferem.' },
  amora:           { name: 'Amora', cat: 'fruta', price: 25, energy: 8, desc: 'Amora vermelha, colhida do arbusto de amora. Dá de novo depois de uns dias.' },
  amora_roxa:      { name: 'Amora roxa', cat: 'fruta', price: 35, energy: 10, desc: 'Amora roxa, mais doce, colhida do arbusto de amora roxa.' },
  coco:            { name: 'Coco', cat: 'fruta', tree: 'palmeira', price: 40, energy: 20, desc: 'Cai do coqueiro na primavera e no verão. Coma para ganhar energia, ou toque com ele numa terra livre para plantar um coqueiro.' },
  // materiais
  madeira: { name: 'Madeira', cat: 'material', price: 2, desc: 'Material de construção.' },
  galao_leite: { name: 'Latão de leite', cat: 'produto', price: 300, desc: 'Latão cheio de leite. Coloque no suporte da porteira (cabem 5): o caminhão do leite passa às 17h e paga 300 por latão.' },
  arame: { name: 'Linha de arame', cat: 'material', price: 10, desc: 'Arame liso. 1 linha + 1 madeira fazem 1 cerca de arame; 3 linhas fazem 1 portão de ferro (em Habilidades). Vem em rolos de 20 no Comércio.' },
  cerca_madeira: { name: 'Cerca de madeira', cat: 'construcao', place: 'cerca', m: 'madeira', price: 4, desc: 'Toque num lugar livre perto de você para colocar. As cercas se emendam sozinhas. O machado tira de volta.' },
  portao_madeira: { name: 'Portão de madeira', cat: 'construcao', place: 'portao', m: 'madeira', price: 6, desc: 'Ocupa 2 quadrados: ponha no meio de uma cerca. Abre sozinho quando você chega perto. O machado tira de volta.' },
  cerca_arame: { name: 'Cerca de arame', cat: 'construcao', place: 'cerca', m: 'ferro', price: 12, desc: 'Mourão de madeira com arame liso. Toque num lugar livre perto de você para colocar. O machado tira de volta.' },
  portao_ferro: { name: 'Portão de ferro', cat: 'construcao', place: 'portao', m: 'ferro', price: 30, desc: 'Ocupa 2 quadrados: ponha no meio de uma cerca. Abre sozinho quando você chega perto. O machado tira de volta.' },
  caixote: { name: 'Caixote de madeira', cat: 'construcao', place: 'caixote', price: 10, desc: 'Guarda até 20 itens no total, de qualquer tipo. Toque para abrir. Segure o dedo em cima para carregar; segure num lugar livre para soltar.' },
  pedra:   { name: 'Pedra', cat: 'material', price: 2, desc: 'Material de construção.' },
  fibra:   { name: 'Fibra', cat: 'material', price: 1, desc: 'Tirada do mato. Serve para trabalhos manuais.' },

};
for (const id in ITEMS) ITEMS[id].id = id;

// fases = dias de cada etapa visual (semente → pronta)
const CROPS = {
  alface:     { name: 'Alface', phases: [1, 1, 1, 1], harvest: 'alface' },
  cenoura:    { name: 'Cenoura', phases: [1, 1, 1], harvest: 'cenoura' },
  batatadoce: { name: 'Batata-doce', phases: [1, 2, 1, 2], harvest: 'batatadoce', extra: 0.2 },
  couve:      { name: 'Couve', phases: [1, 2, 2, 1], harvest: 'couve' },
  mandioca:   { name: 'Mandioca', phases: [1, 3, 3, 3], harvest: 'mandioca', extra: 0.3 },
  feijao:     { name: 'Feijão', phases: [1, 3, 3, 3], harvest: 'feijao', regrow: 3, trellis: true, qty: [1, 3] },
  morango:    { name: 'Morango', phases: [1, 2, 2, 3], harvest: 'morango', regrow: 4, extra: 0.25 },
  margarida:  { name: 'Margarida', phases: [1, 2, 2, 1], harvest: 'margarida' }
};
for (const id in CROPS) {
  const c = CROPS[id];
  c.id = id; c.total = c.phases.reduce((a, b) => a + b, 0);
  // um cultivo com 3 fases pula uma etapa visual
  if (c.phases.length === 3) c.vis = [0, 1, 3, 4]; else c.vis = [0, 1, 2, 3, 4];
}
function cropStage(c, days) {
  const def = CROPS[c];
  if (days >= def.total) return 4;
  let acc = 0, i = 0;
  for (; i < def.phases.length; i++) { acc += def.phases[i]; if (days < acc) break; }
  return def.vis[i];
}

// árvores de enfeite (não dão fruto; cortadas, dão madeira e às vezes a semente)
// cresce = chance por noite de a muda passar de fase (o Stardew usa 20%)
const WILD_TREES = {
  brauna:      { name: 'Braúna', seed: 'sem_brauna', cresce: 0.16 },
  angico:      { name: 'Angico', seed: 'sem_angico', cresce: 0.28 },
  craibeira:   { name: 'Craibeira', seed: 'sem_craibeira', cresce: 0.22 },
  jurema:      { name: 'Jurema', seed: 'sem_jurema', cresce: 0.34 },
  mogno:       { name: 'Mogno-brasileiro', seed: 'sem_mogno', cresce: 0.13 },
  seringueira: { name: 'Seringueira', seed: 'sem_seringueira', cresce: 0.20 },
  palmeira:    { name: 'Coqueiro', seed: 'coco', cresce: 0.20 }
};
const TREE_PETAL = { brauna: '#2a632c', angico: '#52922c', craibeira: '#97ba3c', jurema: '#52763c', mogno: '#327a34', seringueira: '#348846', palmeira: '#5fac4a' };
// nomes antigos (saves anteriores): as árvores coloridas viraram as três espécies verdes
const OLD_TREES = { jequitiba: 'brauna', araucaria: 'brauna', pinheiro: 'brauna', jatoba: 'brauna', paineira: 'brauna', pau_brasil: 'angico', ipe_roxo: 'angico', ipe: 'craibeira' };
const OLD_ITEMS = { pinhao: 'sem_brauna', sem_jequitiba: 'sem_brauna', sem_pinheiro: 'sem_brauna', sem_jatoba: 'sem_brauna', sem_paineira: 'sem_brauna', sem_pau_brasil: 'sem_angico', sem_ipe_roxo: 'sem_angico', sem_ipe: 'sem_craibeira', sem_palmeira: 'coco' };
const FRUIT_TREES = {
  jabuticabeira: { name: 'Jabuticabeira', fruit: 'jabuticaba' },
  cajueiro:      { name: 'Cajueiro', fruit: 'caju' }
};

// v23: mudas das árvores da fazenda, abelha rainha e caixa de abelhas
for (const k in WILD_TREES) ITEMS['muda_' + k] = { name: 'Muda de ' + WILD_TREES[k].name, cat: 'muda_arvore', tree: k, price: 40, desc: 'Plante num lugar livre e regue todo dia para crescer mais rápido. Toque na muda plantada para ver quanto falta.' };
ITEMS.abelha_rainha = { name: 'Abelha rainha', cat: 'animal', price: 200, desc: 'Vem da colmeia de uma árvore derrubada. Coloque numa caixa de abelhas: em 3 dias a colmeia se forma e dá mel a cada 4 dias, o ano todo.' };
ITEMS.caixa_abelhas = { name: 'Caixa de abelhas', cat: 'construcao', place: 'caixa_abelhas', price: 60, desc: 'Ponha num lugar livre e coloque uma abelha rainha. Colher o mel sem a roupa de apicultor dá picada.' };
const START_ITEMS = [
  ['enxada', 1], ['regador', 1], ['machado', 1], ['picareta', 1], ['foice', 1],
  ['muda_angico', 1], ['muda_craibeira', 1],
  ['sem_brauna', 2], ['sem_angico', 2], ['sem_craibeira', 2], ['sem_jurema', 2], ['sem_mogno', 2], ['sem_seringueira', 2], ['coco', 2]
];

const DAYS_PT = ['Seg.', 'Ter.', 'Qua.', 'Qui.', 'Sex.', 'Sáb.', 'Dom.'];
const SIGNS = {
  estrada: 'Estrada da Vila Palmeiras.\nO caminhão do leite passa todo dia às 17h e leva os galões do suporte ao lado da casa.',
  norte: 'Trilha do Morro — em breve.',
  leste: 'Vila Palmeiras — em breve.\n(Ali vai ficar o mercadinho de sementes.)',
  sul: 'Mata do Riacho — em breve.'
};
