// ===== Fazenda Br — dados do jogo =====
// Valores próprios da Fazenda Br (inspirados no ritmo de jogos de fazenda)

const ITEMS = {
  // ferramentas
  enxada:   { name: 'Enxada', cat: 'ferramenta', tool: 'hoe', desc: 'Prepara a terra para o plantio.' },
  regador:  { name: 'Regador', cat: 'ferramenta', tool: 'can', desc: 'Rega a terra arada. Encha na água.' },
  machado:  { name: 'Machado', cat: 'ferramenta', tool: 'axe', desc: 'Corta galhos, tocos e árvores.' },
  picareta: { name: 'Picareta', cat: 'ferramenta', tool: 'pick', desc: 'Quebra pedras. Também desfaz terra arada.' },
  foice:    { name: 'Foice', cat: 'ferramenta', tool: 'scythe', desc: 'Corta mato e capim. Não gasta energia.' },
  // sementes de cultivos da primavera
  sem_alface:     { name: 'Sementes de Alface', cat: 'semente', crop: 'alface', price: 10, desc: 'Primavera. Pronta em 4 dias.' },
  sem_cenoura:    { name: 'Sementes de Cenoura', cat: 'semente', crop: 'cenoura', price: 8, desc: 'Primavera. Pronta em 3 dias.' },
  sem_batatadoce: { name: 'Ramas de Batata-doce', cat: 'semente', crop: 'batatadoce', price: 25, desc: 'Primavera. Pronta em 6 dias.' },
  sem_couve:      { name: 'Sementes de Couve', cat: 'semente', crop: 'couve', price: 35, desc: 'Primavera. Pronta em 6 dias.' },
  sem_mandioca:   { name: 'Manivas de Mandioca', cat: 'semente', crop: 'mandioca', price: 50, desc: 'Primavera. Pronta em 10 dias.' },
  sem_feijao:     { name: 'Sementes de Feijão', cat: 'semente', crop: 'feijao', price: 30, desc: 'Primavera. 10 dias, depois produz a cada 3 dias. Cresce em estaca: não dá para passar por cima.' },
  sem_morango:    { name: 'Mudas de Morango', cat: 'semente', crop: 'morango', price: 50, desc: 'Primavera. 8 dias, depois produz a cada 4 dias.' },
  sem_margarida:  { name: 'Sementes de Margarida', cat: 'semente', crop: 'margarida', price: 15, desc: 'Primavera. Flor pronta em 6 dias.' },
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
  muda_jabuticabeira: { name: 'Muda de Jabuticabeira', cat: 'muda', fruit: 'jabuticabeira', price: 300, desc: 'Árvore frutífera. Precisa de espaço livre ao redor. Adulta em 28 dias; dá frutos na primavera.' },
  muda_cajueiro:      { name: 'Muda de Cajueiro', cat: 'muda', fruit: 'cajueiro', price: 300, desc: 'Árvore frutífera. Precisa de espaço livre ao redor. Adulta em 28 dias; dá frutos na primavera.' },
  pinhao:        { name: 'Pinhão', cat: 'semente_arvore', tree: 'araucaria', price: 15, desc: 'Semente da araucária. Plante para nascer uma árvore.' },
  sem_ipe:       { name: 'Semente de Ipê', cat: 'semente_arvore', tree: 'ipe', price: 5, desc: 'Plante para nascer um ipê-amarelo.' },
  sem_jequitiba: { name: 'Semente de Jequitibá', cat: 'semente_arvore', tree: 'jequitiba', price: 5, desc: 'Plante para nascer um jequitibá.' },
  // materiais
  madeira: { name: 'Madeira', cat: 'material', price: 2, desc: 'Material de construção.' },
  pedra:   { name: 'Pedra', cat: 'material', price: 2, desc: 'Material de construção.' },
  fibra:   { name: 'Fibra', cat: 'material', price: 1, desc: 'Tirada do mato. Serve para trabalhos manuais.' },
  seiva:   { name: 'Seiva', cat: 'material', price: 2, desc: 'Líquido grudento das árvores.' }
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

const WILD_TREES = {
  ipe:       { name: 'Ipê-amarelo', seed: 'sem_ipe' },
  jequitiba: { name: 'Jequitibá', seed: 'sem_jequitiba' },
  araucaria: { name: 'Araucária', seed: 'pinhao' }
};
const FRUIT_TREES = {
  jabuticabeira: { name: 'Jabuticabeira', fruit: 'jabuticaba' },
  cajueiro:      { name: 'Cajueiro', fruit: 'caju' }
};

const START_ITEMS = [
  ['enxada', 1], ['regador', 1], ['machado', 1], ['picareta', 1], ['foice', 1],
  ['sem_alface', 15], ['sem_cenoura', 10], ['sem_couve', 5], ['sem_batatadoce', 5],
  ['sem_mandioca', 5], ['sem_feijao', 5], ['sem_morango', 5], ['sem_margarida', 5],
  ['muda_jabuticabeira', 1], ['muda_cajueiro', 1], ['pinhao', 2]
];

const DAYS_PT = ['Seg.', 'Ter.', 'Qua.', 'Qui.', 'Sex.', 'Sáb.', 'Dom.'];
const SIGNS = {
  norte: 'Trilha do Morro — em breve.',
  leste: 'Vila Palmeiras — em breve.\n(Ali vai ficar o mercadinho de sementes.)',
  sul: 'Mata do Riacho — em breve.',
  estufa: 'Uma estufa abandonada. Quem sabe um dia ela volta a funcionar…'
};
