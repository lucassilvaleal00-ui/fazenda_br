// ===== Fazenda Br — árvores, cultivos, itens e jogador =====

// copa de árvore feita de vários tufos sombreados
function canopy(ctx, cx, cy, rx, ry, pal, n, seed) {
  const rnd = makeRng(seed);
  const blobs = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    blobs.push([cx + Math.cos(a) * r * (rx - 5), cy + Math.sin(a) * r * (ry - 5), 4 + rnd() * 4]);
  }
  blobs.sort((a, b) => a[1] - b[1]);
  E(ctx, cx, cy + 1, rx, ry, pal.dark);
  for (const [x, y, r] of blobs) {
    E(ctx, x + 1, y + 1.5, r, r * .85, pal.dark);
    E(ctx, x, y, r, r * .85, pal.base);
    E(ctx, x - r * .3, y - r * .35, r * .55, r * .4, pal.light);
  }
  return blobs;
}
function trunk(ctx, x, y0, y1, w, c = '#7a5235', cL = '#9b6b45', cD = '#57381f') {
  R(ctx, x, y0, w, y1 - y0, c);
  R(ctx, x + 1, y0, 1, y1 - y0, cL);
  R(ctx, x + w - 1, y0, 1, y1 - y0, cD);
  R(ctx, x - 2, y1 - 2, 3, 2, c); R(ctx, x + w - 1, y1 - 2, 3, 2, c); // raízes
}

const TREE_PAL = {
  ipe: { base: '#f0c23a', light: '#fde27e', dark: '#c48d25' },
  jequitiba: { base: '#4f9a3a', light: '#76ba50', dark: '#336f29' },
  araucaria: { base: '#2f7040', light: '#4f9455', dark: '#1d4d2b' },
  jabuticabeira: { base: '#3f8a3a', light: '#62a94d', dark: '#285e28' },
  cajueiro: { base: '#5aa03c', light: '#80bf55', dark: '#3a742b' }
};

function buildTrees() {
  SPR.tree = {};
  // ---- adultas 48x80 ----
  SPR.tree.ipe = sprite(48, 80, ctx => {
    trunk(ctx, 20, 44, 78, 7, '#7d6a5a', '#9c8875', '#5a4a3e');
    L(ctx, 23, 50, 12, 38, '#7d6a5a'); L(ctx, 24, 48, 36, 36, '#7d6a5a');
    canopy(ctx, 24, 32, 23, 26, TREE_PAL.ipe, 18, 11);
    const rnd = makeRng(12);
    for (let k = 0; k < 12; k++) E(ctx, 6 + rnd() * 36, 14 + rnd() * 34, 1.5, 1, '#5d9a3a');
  });
  SPR.tree.jequitiba = sprite(48, 80, ctx => {
    trunk(ctx, 20, 46, 78, 8);
    canopy(ctx, 24, 32, 23, 27, TREE_PAL.jequitiba, 20, 21);
  });
  SPR.tree.araucaria = sprite(48, 80, ctx => {
    trunk(ctx, 22, 14, 78, 4, '#8a5a3a', '#a8714b', '#603d25');
    const pal = TREE_PAL.araucaria;
    const tier = (y, span, up) => {
      for (const s of [-1, 1]) {
        L(ctx, 24, y + 4, 24 + s * span, y - up, '#6b4a30');
        E(ctx, 24 + s * span, y - up, 5, 2.6, pal.dark);
        E(ctx, 24 + s * (span - 1), y - up - 1, 4, 1.8, pal.base);
        E(ctx, 24 + s * (span - 6), y - up + 2, 4, 2, pal.base);
        P(ctx, 24 + s * (span - 1), y - up - 2, pal.light);
      }
    };
    tier(46, 12, 6); tier(34, 16, 8); tier(22, 19, 8);
    // copa em formato de taça
    E(ctx, 24, 12, 22, 6, pal.dark);
    E(ctx, 24, 10, 21, 4.5, pal.base);
    for (let x = 5; x < 44; x += 4) E(ctx, x, 8, 2.5, 2, pal.light);
  });
  // frutíferas adultas
  SPR.tree.jabuticabeira = sprite(48, 80, ctx => {
    trunk(ctx, 19, 34, 78, 10, '#8f7a68', '#b39f8b', '#66574a');
    L(ctx, 22, 44, 10, 30, '#8f7a68'); L(ctx, 26, 42, 38, 30, '#8f7a68');
    L(ctx, 23, 44, 11, 31, '#8f7a68'); L(ctx, 27, 42, 39, 31, '#8f7a68');
    canopy(ctx, 24, 24, 23, 19, TREE_PAL.jabuticabeira, 16, 31);
  });
  SPR.tree.cajueiro = sprite(48, 80, ctx => {
    trunk(ctx, 20, 42, 78, 7);
    L(ctx, 22, 50, 8, 40, '#7a5235'); L(ctx, 25, 48, 40, 38, '#7a5235');
    canopy(ctx, 24, 31, 23, 24, TREE_PAL.cajueiro, 18, 41);
  });
  // frutos sobre a árvore (camada)
  SPR.treeFruit = {};
  SPR.treeFruit.jabuticabeira = [1, 2, 3].map(n => sprite(48, 80, ctx => {
    const rnd = makeRng(50 + n);
    const spots = [];
    for (let k = 0; k < 10 * n; k++) spots.push(rnd() < .55 ? [20 + rnd() * 9, 40 + rnd() * 34] : [8 + rnd() * 32, 30 + rnd() * 10]);
    for (const [x, y] of spots) { E(ctx, x, y, 1.4, 1.4, '#2b1838'); P(ctx, x - .5, y - .8, '#8a6aa8'); }
  }, null));
  SPR.treeFruit.cajueiro = [1, 2, 3].map(n => sprite(48, 80, ctx => {
    const pos = [[10, 40], [36, 42], [22, 44], [30, 36], [15, 34], [40, 33]].slice(0, n * 2);
    for (const [x, y] of pos) {
      E(ctx, x, y, 2.2, 3, '#e8432f'); P(ctx, x - 1, y - 2, '#ffd166');
      R(ctx, x - 1, y + 3, 3, 2, '#8a7a6a');
    }
  }, null));

  SPR.bush = sprite(32, 32, ctx => canopy(ctx, 16, 19, 15, 12, TREE_PAL.jequitiba, 8, 99));
  // ---- estágios jovens (16x32) ----
  const leafy = (pal, h, r) => sprite(16, 32, ctx => {
    R(ctx, 7, 31 - h, 2, h, '#7a5235');
    canopy(ctx, 8, 31 - h, r, r * .9, pal, 5, h * 7 + r);
  });
  SPR.treeYoung = {};
  for (const t of ['ipe', 'jequitiba', 'araucaria', 'jabuticabeira', 'cajueiro']) {
    const pal = t === 'ipe' ? TREE_PAL.jequitiba : TREE_PAL[t];
    SPR.treeYoung[t] = [
      sprite(16, 32, ctx => { E(ctx, 8, 28, 3, 1.5, '#7a5235'); P(ctx, 7, 27, '#a8714b'); }), // semente
      sprite(16, 32, ctx => { R(ctx, 7, 25, 2, 5, '#4f8a33'); E(ctx, 5.5, 25, 2.2, 1.3, pal.base); E(ctx, 10.5, 24, 2.2, 1.3, pal.light); }),
      leafy(pal, 14, 5),
      leafy(pal, 20, 7)
    ];
  }
}

// ---------- cultivos (16x32, ancorados embaixo) ----------
const CROP_ART = {};
function seedsStage(ctx) { P(ctx, 5, 27, '#3a2414'); P(ctx, 9, 26, '#3a2414'); P(ctx, 11, 28, '#3a2414'); P(ctx, 7, 29, '#3a2414'); P(ctx, 6, 27, '#a87a4f'); P(ctx, 10, 26, '#a87a4f'); }
function sproutStage(ctx, c1 = '#6cbf4a', c2 = '#4d9a35') { R(ctx, 7, 26, 2, 4, c2); E(ctx, 5.5, 25.5, 2, 1.2, c1); E(ctx, 10.5, 25, 2, 1.2, c1); }
function leafAt(ctx, x, y, rx, ry, c, cl) { E(ctx, x, y, rx, ry, c); if (cl) E(ctx, x - rx * .3, y - ry * .3, rx * .5, ry * .45, cl); }

CROP_ART.alface = [seedsStage, c => sproutStage(c),
  c => { leafAt(c, 6, 27, 3, 2.2, '#5fb03f', '#8bd164'); leafAt(c, 10, 27, 3, 2.2, '#5fb03f', '#8bd164'); },
  c => { leafAt(c, 8, 26, 5.5, 3.8, '#4f9e36', '#7cc458'); leafAt(c, 8, 25, 3, 2.2, '#8bd164'); },
  c => { leafAt(c, 8, 25, 7, 5, '#4f9e36', '#7cc458'); leafAt(c, 5, 25, 3, 3, '#6dbb4a'); leafAt(c, 11, 25, 3, 3, '#6dbb4a'); leafAt(c, 8, 23.5, 3.5, 3, '#c5ee8f', '#e4ffbd'); }];
CROP_ART.cenoura = [seedsStage, c => sproutStage(c, '#5fae3f'),
  c => { for (const dx of [-3, 0, 3]) L(c, 8, 29, 8 + dx, 22, '#4f9e36'); },
  c => { for (const dx of [-4, -2, 0, 2, 4]) { L(c, 8, 29, 8 + dx, 19, '#4f9e36'); P(c, 8 + dx, 19, '#7cc458'); } },
  c => { for (const dx of [-5, -3, -1, 1, 3, 5]) { L(c, 8, 28, 8 + dx, 18, '#4f9e36'); E(c, 8 + dx, 18, 1.4, 1, '#7cc458'); } E(c, 8, 29, 3, 2, '#ee8a2c'); R(c, 6, 28, 4, 1, '#ffb35a'); }];
CROP_ART.batatadoce = [seedsStage, c => sproutStage(c),
  c => { leafAt(c, 5, 27, 2.6, 2, '#5aa63a', '#82c45a'); leafAt(c, 11, 26, 2.6, 2, '#5aa63a', '#82c45a'); L(c, 5, 27, 11, 26, '#3f7f2c'); },
  c => { L(c, 2, 28, 14, 27, '#3f7f2c'); [[3, 26], [7, 25], [11, 26], [13, 28], [6, 29]].forEach(([x, y]) => leafAt(c, x, y, 2.5, 2, '#5aa63a', '#82c45a')); },
  c => { L(c, 1, 28, 15, 27, '#3f7f2c'); [[3, 25], [7, 24], [11, 25], [14, 27], [5, 28], [10, 28]].forEach(([x, y]) => leafAt(c, x, y, 2.6, 2.1, '#5aa63a', '#82c45a')); E(c, 8, 29.5, 3.5, 1.6, '#a3405d'); P(c, 7, 29, '#d06a86'); }];
CROP_ART.couve = [seedsStage, c => sproutStage(c, '#5d9e6a', '#3f7a52'),
  c => { R(c, 7, 24, 2, 6, '#5a8a52'); leafAt(c, 5, 24, 3, 2.3, '#3f8a5a', '#66b07c'); leafAt(c, 11, 23, 3, 2.3, '#3f8a5a', '#66b07c'); },
  c => { R(c, 7, 19, 2, 11, '#5a8a52'); leafAt(c, 4, 22, 4, 2.8, '#3f8a5a', '#66b07c'); leafAt(c, 12, 20, 4, 2.8, '#3f8a5a', '#66b07c'); leafAt(c, 8, 17, 3, 2.5, '#4f9a68'); },
  c => { R(c, 7, 16, 2, 14, '#5a8a52'); [[4, 25, 4.5], [12, 23, 4.5], [4, 19, 4], [12, 17, 4], [8, 14, 3.5]].forEach(([x, y, r]) => { leafAt(c, x, y, r, r * .7, '#2f7a4d', '#5aa676'); L(c, 8, y, x, y, '#9fd3b0'); }); }];
CROP_ART.mandioca = [seedsStage, c => { R(c, 7, 24, 2, 6, '#8a5a3a'); leafAt(c, 8, 23, 2.4, 1.4, '#5aa63a'); },
  c => { R(c, 7, 18, 2, 12, '#8a5a3a'); for (const a of [-1, 0, 1]) leafAt(c, 8 + a * 3, 17 + Math.abs(a), 1.5, 2.6, '#4f9e36', '#7cc458'); },
  c => { R(c, 7, 10, 2, 20, '#8a5a3a'); for (const [y, s] of [[12, 1], [19, 1.2]]) for (const a of [-2, -1, 0, 1, 2]) leafAt(c, 8 + a * 2.6 * s, y + Math.abs(a) * 1.2, 1.3, 2.8, '#3f8f34', '#6db54c'); },
  c => { R(c, 7, 6, 2, 24, '#8a5a3a'); R(c, 4, 14, 1, 10, '#8a5a3a'); for (const [y, s] of [[7, 1], [14, 1.25], [21, 1]]) for (const a of [-2, -1, 0, 1, 2]) leafAt(c, 8 + a * 2.6 * s, y + Math.abs(a) * 1.2, 1.3, 2.9, '#3f8f34', '#6db54c'); E(c, 5, 29.5, 3, 1.3, '#9a6a42'); E(c, 11, 29.5, 3, 1.3, '#9a6a42'); P(c, 3, 29, '#f2e7cf'); P(c, 13, 29, '#f2e7cf'); }];
const trellis = c => { R(c, 3, 4, 1, 27, '#c9a061'); R(c, 12, 4, 1, 27, '#c9a061'); L(c, 3, 8, 12, 16, '#b58b4c'); L(c, 12, 8, 3, 16, '#b58b4c'); L(c, 3, 18, 12, 26, '#b58b4c'); L(c, 12, 18, 3, 26, '#b58b4c'); };
CROP_ART.feijao = [seedsStage, c => { trellis(c); sproutStage(c); },
  c => { trellis(c); L(c, 4, 29, 4, 18, '#4f9e36'); L(c, 11, 29, 11, 20, '#4f9e36'); [[4, 22], [11, 24], [4, 18]].forEach(([x, y]) => leafAt(c, x, y, 2.4, 1.8, '#5aa63a', '#82c45a')); },
  c => { trellis(c); L(c, 4, 29, 4, 7, '#4f9e36'); L(c, 11, 29, 11, 8, '#4f9e36'); [[4, 24], [11, 26], [4, 16], [11, 18], [4, 9], [11, 10], [8, 13]].forEach(([x, y]) => leafAt(c, x, y, 2.6, 2, '#5aa63a', '#82c45a')); P(c, 6, 20, '#f3f0ff'); P(c, 10, 14, '#f3f0ff'); },
  c => { trellis(c); L(c, 4, 29, 4, 6, '#4f9e36'); L(c, 11, 29, 11, 7, '#4f9e36'); [[4, 24], [11, 26], [4, 16], [11, 18], [4, 9], [11, 10], [8, 13]].forEach(([x, y]) => leafAt(c, x, y, 2.6, 2, '#5aa63a', '#82c45a')); [[6, 20], [9, 15], [6, 11], [9, 24]].forEach(([x, y]) => { R(c, x, y, 1, 5, '#a7d84a'); P(c, x, y + 1, '#d6f58b'); }); }];
CROP_ART.morango = [seedsStage, c => sproutStage(c),
  c => { [[5, 27], [11, 27], [8, 25]].forEach(([x, y]) => leafAt(c, x, y, 2.5, 2, '#3f8f34', '#6db54c')); },
  c => { [[4, 27], [12, 27], [8, 24], [6, 25], [10, 25]].forEach(([x, y]) => leafAt(c, x, y, 2.8, 2.1, '#3f8f34', '#6db54c')); [[5, 23], [11, 24]].forEach(([x, y]) => { E(c, x, y, 1.3, 1.3, '#ffffff'); P(c, x, y, '#f4d03f'); }); },
  c => { [[4, 27], [12, 27], [8, 24], [6, 25], [10, 25]].forEach(([x, y]) => leafAt(c, x, y, 2.8, 2.1, '#3f8f34', '#6db54c')); [[4, 29], [9, 28], [12, 29], [7, 22]].forEach(([x, y]) => { E(c, x, y, 1.6, 2, '#e0303a'); P(c, x - 1, y - 1, '#ff8a8a'); P(c, x, y + 1, '#ffd166'); }); }];
CROP_ART.margarida = [seedsStage, c => sproutStage(c),
  c => { R(c, 7, 22, 2, 8, '#4f9e36'); leafAt(c, 5, 26, 2.4, 1.3, '#5aa63a'); leafAt(c, 11, 25, 2.4, 1.3, '#5aa63a'); },
  c => { R(c, 7, 17, 2, 13, '#4f9e36'); leafAt(c, 5, 25, 2.6, 1.4, '#5aa63a'); leafAt(c, 11, 22, 2.6, 1.4, '#5aa63a'); E(c, 8, 16, 2, 2, '#cfe8b0'); },
  c => { R(c, 7, 17, 2, 13, '#4f9e36'); leafAt(c, 5, 25, 2.6, 1.4, '#5aa63a'); leafAt(c, 11, 22, 2.6, 1.4, '#5aa63a'); for (let a = 0; a < 8; a++) E(c, 8 + Math.cos(a * Math.PI / 4) * 3.4, 14 + Math.sin(a * Math.PI / 4) * 3.4, 1.6, 1.6, '#ffffff'); E(c, 8, 14, 2, 2, '#f4c430'); P(c, 7, 13, '#ffe07a'); }];

function buildCrops() {
  SPR.crop = {};
  for (const k in CROP_ART) SPR.crop[k] = CROP_ART[k].map(fn => sprite(16, 32, ctx => fn(ctx)));
}

// ---------- ícones de itens (16x16) ----------
const ICON_ART = {
  enxada: c => { L(c, 3, 13, 11, 5, '#8a5a3a'); L(c, 4, 13, 12, 5, '#a8714b'); R(c, 9, 2, 5, 3, '#9aa3ad'); R(c, 9, 2, 5, 1, '#d5dde4'); R(c, 11, 5, 2, 1, '#6d7680'); },
  regador: c => { E(c, 7, 10, 5, 4, '#3d8a5a'); R(c, 2, 7, 10, 7, '#3d8a5a'); R(c, 3, 8, 3, 4, '#62b07e'); L(c, 12, 9, 15, 5, '#2f6e47'); R(c, 14, 4, 2, 2, '#9aa3ad'); L(c, 3, 6, 9, 4, '#2f6e47'); L(c, 9, 4, 11, 7, '#2f6e47'); },
  machado: c => { L(c, 4, 14, 10, 3, '#8a5a3a'); L(c, 5, 14, 11, 3, '#a8714b'); E(c, 11, 4, 3.5, 3, '#9aa3ad'); R(c, 8, 2, 3, 5, '#9aa3ad'); P(c, 13, 3, '#d5dde4'); P(c, 13, 4, '#d5dde4'); },
  picareta: c => { L(c, 4, 14, 9, 4, '#8a5a3a'); L(c, 5, 14, 10, 4, '#a8714b'); L(c, 3, 4, 8, 1, '#9aa3ad'); L(c, 8, 1, 14, 6, '#9aa3ad'); L(c, 4, 5, 8, 2, '#d5dde4'); },
  foice: c => { L(c, 3, 14, 7, 6, '#8a5a3a'); L(c, 4, 14, 8, 6, '#a8714b'); for (let a = 0; a < 9; a++) { const t = a / 8; P(c, 7 + Math.sin(t * 2.2) * 6, 6 - Math.cos(t * 2.2) * 4 + 1, '#cfd6de'); P(c, 7 + Math.sin(t * 2.2) * 6, 7 - Math.cos(t * 2.2) * 4 + 1, '#9aa3ad'); } },
  alface: c => { E(c, 8, 9, 6, 5, '#4f9e36'); E(c, 8, 8, 4, 3.5, '#7cc458'); E(c, 8, 7, 2, 1.8, '#c5ee8f'); E(c, 4, 10, 2, 2, '#6dbb4a'); E(c, 12, 10, 2, 2, '#6dbb4a'); },
  cenoura: c => { for (let y = 5; y < 15; y++) { const w = Math.max(1, Math.round((15 - y) / 3)); R(c, 8 - (w >> 1), y, w, 1, y % 3 ? '#ee8a2c' : '#c9681c'); } R(c, 7, 5, 1, 7, '#ffb35a'); L(c, 8, 5, 5, 1, '#4f9e36'); L(c, 8, 5, 11, 1, '#4f9e36'); L(c, 8, 5, 8, 0, '#7cc458'); },
  batatadoce: c => { E(c, 8, 9, 6, 3.6, '#a3405d'); E(c, 7, 8, 4, 2, '#c75b7a'); P(c, 5, 8, '#e89ab0'); P(c, 10, 10, '#7a2c43'); P(c, 12, 8, '#7a2c43'); },
  couve: c => { R(c, 7, 9, 2, 6, '#9fd3b0'); E(c, 8, 7, 6, 5, '#2f7a4d'); E(c, 7, 6, 4, 3, '#5aa676'); L(c, 8, 3, 8, 11, '#9fd3b0'); L(c, 8, 7, 4, 5, '#9fd3b0'); L(c, 8, 8, 12, 6, '#9fd3b0'); },
  mandioca: c => { L(c, 2, 12, 13, 5, '#7a4f2e'); L(c, 2, 11, 13, 4, '#9a6a42'); L(c, 3, 13, 13, 6, '#6a4326'); L(c, 3, 10, 12, 4, '#9a6a42'); E(c, 13, 5, 1.8, 1.8, '#f2e7cf'); P(c, 13, 5, '#d9c9a4'); },
  feijao: c => { [[4, 9], [8, 7], [11, 10], [6, 12], [10, 13]].forEach(([x, y]) => { E(c, x, y, 2.2, 1.6, '#3a2418'); P(c, x - 1, y - 1, '#6b4a3a'); }); },
  morango: c => { E(c, 8, 9, 5, 5, '#e0303a'); for (let y = 10; y < 15; y++) R(c, 8 - (15 - y) * 0.9, y, (15 - y) * 1.8, 1, '#e0303a'); E(c, 6, 7, 2, 1.6, '#ff7a7a'); [[6, 10], [9, 9], [8, 12], [10, 11], [5, 12]].forEach(([x, y]) => P(c, x, y, '#ffd166')); E(c, 8, 4, 4, 1.5, '#3f8f34'); R(c, 8, 1, 1, 3, '#3f8f34'); },
  margarida: c => { R(c, 7, 10, 2, 6, '#4f9e36'); for (let a = 0; a < 8; a++) E(c, 8 + Math.cos(a * Math.PI / 4) * 4, 6 + Math.sin(a * Math.PI / 4) * 4, 2, 2, '#ffffff'); E(c, 8, 6, 2.4, 2.4, '#f4c430'); },
  jabuticaba: c => { [[5, 9], [10, 8], [8, 12], [11, 12], [6, 5]].forEach(([x, y]) => { E(c, x, y, 2.6, 2.6, '#2b1838'); P(c, x - 1, y - 1, '#8a6aa8'); }); },
  caju: c => { E(c, 8, 7, 4.5, 5.5, '#e8432f'); E(c, 7, 5, 2.4, 3, '#ff8a4a'); P(c, 6, 4, '#ffd166'); E(c, 8, 13.5, 2.6, 1.8, '#8a7a6a'); P(c, 7, 13, '#b0a08e'); },
  madeira: c => { R(c, 2, 5, 12, 4, '#9a6236'); R(c, 2, 5, 12, 1, '#bd7f4a'); R(c, 3, 10, 12, 4, '#8a5530'); R(c, 3, 10, 12, 1, '#a86a3d'); E(c, 2, 7, 1.6, 2, '#d8a465'); E(c, 14, 12, 1.6, 2, '#d8a465'); },
  pedra: c => { E(c, 8, 9, 6, 4.5, '#8f8f88'); E(c, 7, 8, 4, 2.6, '#adada4'); P(c, 5, 7, '#cfcfc6'); },
  fibra: c => { for (let k = 0; k < 6; k++) L(c, 3 + k, 14, 6 + k * 1.2, 2, k % 2 ? '#7cc458' : '#4f9e36'); R(c, 4, 9, 8, 2, '#c9a061'); },
  seiva: c => { E(c, 8, 10, 4, 4, '#d8913a'); E(c, 8, 6, 2, 3, '#d8913a'); E(c, 7, 9, 1.6, 2, '#f4c06e'); }
};
// saquinho de sementes com desenho
function seedPacket(art, col) {
  return sprite(16, 16, c => {
    R(c, 3, 2, 10, 13, '#efe0bc'); R(c, 3, 2, 10, 2, col); R(c, 3, 13, 10, 2, col);
    R(c, 12, 4, 1, 9, '#d3c094');
    const [ic, ictx] = makeCanvas(16, 16); art(ictx);
    c.drawImage(ic, 0, 0, 16, 16, 4, 4, 8, 8);
  });
}
// muda de árvore em saquinho
function sapling(pal) {
  return sprite(16, 16, c => {
    R(c, 5, 10, 6, 5, '#2b2b2b'); R(c, 5, 10, 6, 1, '#4a4a4a');
    R(c, 7, 5, 2, 5, '#7a5235');
    E(c, 8, 5, 4, 3, pal.base); E(c, 7, 4, 2, 1.5, pal.light);
  });
}
function treeSeed(kind) {
  return sprite(16, 16, c => {
    if (kind === 'pinhao') { for (const [x, y, a] of [[6, 9, -0.4], [10, 8, 0.3]]) { E(c, x, y, 1.8, 4, '#9a5a32'); P(c, x - 0.5, y - 2, '#c98a5a'); } }
    else if (kind === 'ipe') { E(c, 8, 8, 6, 2.5, '#e8d9a8'); E(c, 8, 8, 2.5, 2, '#8a6a42'); }
    else { E(c, 8, 9, 3.5, 4.5, '#7a5235'); R(c, 7, 4, 2, 2, '#57381f'); P(c, 7, 7, '#a8714b'); }
  });
}

function buildIcons() {
  SPR.icon = {};
  for (const k in ICON_ART) SPR.icon[k] = sprite(16, 16, c => ICON_ART[k](c));
  const pk = { alface: '#7cc458', cenoura: '#ee8a2c', batatadoce: '#a3405d', couve: '#2f7a4d', mandioca: '#9a6a42', feijao: '#3a2418', morango: '#e0303a', margarida: '#f4c430' };
  for (const k in pk) SPR.icon['sem_' + k] = seedPacket(ICON_ART[k === 'feijao' ? 'feijao' : k], pk[k]);
  SPR.icon.muda_jabuticabeira = sapling(TREE_PAL.jabuticabeira);
  SPR.icon.muda_cajueiro = sapling(TREE_PAL.cajueiro);
  SPR.icon.pinhao = treeSeed('pinhao');
  SPR.icon.sem_ipe = treeSeed('ipe');
  SPR.icon.sem_jequitiba = treeSeed('jeq');
}

// ---------- jogador 16x32 (chapéu de palha, camisa xadrez, calça jeans) ----------
const PC = {
  hat: '#e9c86f', hatL: '#f8e3a3', hatD: '#c3963f', band: '#b6382f',
  skin: '#f0bd94', skinD: '#d39a72', blush: '#ec9c8e',
  hair: '#4a2c1a', hairL: '#6b4429',
  shirt: '#cf4b3c', shirtD: '#9c3329', plaid: '#f0cfa0',
  jeans: '#3d63a8', jeansD: '#2c4a80', boot: '#5b3920', belt: '#4a2e1a', eye: '#2a1a12'
};
function drawPlayerFrame(ctx, dir, f) {
  const step = f === 1 ? 1 : f === 3 ? -1 : 0; // -1/0/1
  const bob = step !== 0 ? 1 : 0;
  const side = dir === 'right';
  // pernas
  if (!side) {
    const lUp = step === 1 ? 2 : 0, rUp = step === -1 ? 2 : 0;
    R(ctx, 5, 23, 3, 6 - lUp, PC.jeans); R(ctx, 8, 23, 3, 6 - rUp, PC.jeans);
    R(ctx, 7, 24, 1, 5, PC.jeansD); R(ctx, 8, 24, 1, 5, PC.jeansD);
    R(ctx, 5, 29 - lUp, 3, 2, PC.boot); R(ctx, 8, 29 - rUp, 3, 2, PC.boot);
  } else {
    if (step === 0) { R(ctx, 6, 23, 4, 6, PC.jeans); R(ctx, 6, 24, 1, 5, PC.jeansD); R(ctx, 6, 29, 5, 2, PC.boot); }
    else {
      R(ctx, 4, 23, 3, 5, PC.jeansD); R(ctx, 3, 28, 4, 2, '#45291a'); // perna de trás
      R(ctx, 8, 23, 3, 6, PC.jeans); R(ctx, 8, 29, 4, 2, PC.boot);
    }
  }
  const y0 = bob;
  // tronco
  if (!side) {
    R(ctx, 4, 15 + y0, 8, 8, PC.shirt);
    for (let x = 5; x < 12; x += 3) R(ctx, x, 15 + y0, 1, 8, PC.shirtD);
    for (let y = 17; y < 23; y += 3) R(ctx, 4, y + y0, 8, 1, PC.plaid);
    R(ctx, 4, 22 + y0, 8, 1, PC.belt);
    if (dir === 'down') { R(ctx, 7, 15 + y0, 2, 2, PC.skin); P(ctx, 7, 16 + y0, PC.skinD); }
    // braços
    const la = step === 1 ? 1 : step === -1 ? -1 : 0;
    R(ctx, 2, 15 + y0, 2, 5 + la, PC.shirtD); R(ctx, 2, 20 + y0 + la, 2, 2, PC.skin);
    R(ctx, 12, 15 + y0, 2, 5 - la, PC.shirtD); R(ctx, 12, 20 + y0 - la, 2, 2, PC.skin);
  } else {
    R(ctx, 5, 15 + y0, 6, 8, PC.shirt);
    R(ctx, 7, 15 + y0, 1, 8, PC.shirtD); R(ctx, 10, 15 + y0, 1, 8, PC.shirtD);
    for (let y = 17; y < 23; y += 3) R(ctx, 5, y + y0, 6, 1, PC.plaid);
    R(ctx, 5, 22 + y0, 6, 1, PC.belt);
    const sw = step * 2;
    R(ctx, 7, 15 + y0, 2, 5, PC.shirtD); R(ctx, 7 + sw, 20 + y0, 2, 2, PC.skin);
    if (sw) R(ctx, 7 + (sw > 0 ? 1 : -1), 19 + y0, 2, 1, PC.shirtD);
  }
  // cabeça
  if (dir === 'down') {
    R(ctx, 4, 8 + y0, 8, 7, PC.skin);
    R(ctx, 4, 8 + y0, 8, 2, PC.skinD);
    R(ctx, 3, 9 + y0, 1, 3, PC.hair); R(ctx, 12, 9 + y0, 1, 3, PC.hair);
    R(ctx, 6, 11 + y0, 1, 2, PC.eye); R(ctx, 9, 11 + y0, 1, 2, PC.eye);
    P(ctx, 5, 13 + y0, PC.blush); P(ctx, 10, 13 + y0, PC.blush);
    R(ctx, 7, 14 + y0, 2, 1, PC.skinD);
  } else if (dir === 'up') {
    R(ctx, 4, 8 + y0, 8, 7, PC.hair);
    R(ctx, 5, 9 + y0, 2, 4, PC.hairL); R(ctx, 3, 9 + y0, 1, 3, PC.hair); R(ctx, 12, 9 + y0, 1, 3, PC.hair);
    R(ctx, 6, 14 + y0, 4, 1, PC.skinD);
  } else {
    R(ctx, 5, 8 + y0, 7, 7, PC.skin);
    R(ctx, 5, 8 + y0, 7, 2, PC.skinD);
    R(ctx, 4, 9 + y0, 3, 5, PC.hair); R(ctx, 5, 9 + y0, 1, 2, PC.hairL);
    P(ctx, 7, 11 + y0, PC.skinD); // orelha
    R(ctx, 10, 11 + y0, 1, 2, PC.eye);
    P(ctx, 12, 12 + y0, PC.skin); P(ctx, 9, 13 + y0, PC.blush);
  }
  // chapéu de palha
  const hx = side ? 1 : 0;
  R(ctx, 5 + hx, 3 + y0, 6, 4, PC.hat); R(ctx, 5 + hx, 3 + y0, 6, 1, PC.hatL);
  R(ctx, 6 + hx, 4 + y0, 1, 2, PC.hatL); R(ctx, 9 + hx, 4 + y0, 1, 2, PC.hatD);
  R(ctx, 5 + hx, 6 + y0, 6, 1, PC.band);
  if (side) { R(ctx, 2, 7 + y0, 13, 1, PC.hat); R(ctx, 3, 8 + y0, 12, 1, PC.hatD); R(ctx, 3, 7 + y0, 4, 1, PC.hatL); }
  else { R(ctx, 1, 7 + y0, 14, 1, PC.hat); R(ctx, 2, 8 + y0, 12, 1, PC.hatD); R(ctx, 2, 7 + y0, 5, 1, PC.hatL); }
}
function buildPlayer() {
  SPR.player = {};
  for (const dir of ['down', 'up', 'right']) {
    SPR.player[dir] = [0, 1, 2, 3].map(f => sprite(16, 32, ctx => drawPlayerFrame(ctx, dir, f)));
  }
  SPR.player.left = SPR.player.right.map(flipH);
}

function buildAllSprites() {
  buildTerrain(); buildDebris(); buildHouse(); buildTrees(); buildCrops(); buildIcons(); buildPlayer();
}
