// ===== Fazenda Br — árvores, cultivos, ícones e jogador (v2, skill pixel-art-jogo-fazenda) =====
const RP2 = {
  barkIpe: rp('#3a2f28', '#5a4a3e', '#7d6a5a', '#9c8875', '#b8a690'),
  barkJabu: rp('#4a3e34', '#66574a', '#8f7a68', '#b39f8b', '#cdbba6'),
  leafDark: rp('#14361b', '#1f4f26', '#2f6b33', '#4a8f45', '#6fb062'),
  leafCaju: rp('#2a5a22', '#3a742b', '#5aa03c', '#80bf55', '#a8d878'),
  can: rp('#163a26', '#245c3b', '#3d8a5a', '#62b07e', '#9fd3b0'),
  paper: rp('#a88a5a', '#d3c094', '#efe0bc', '#fbf2dc', '#ffffff'),
  bean: rp('#1a0f0a', '#2a1810', '#3a2418', '#6b4a3a', '#8a6a5a'),
  pod: rp('#4f7a1f', '#7aa82e', '#a7d84a', '#d6f58b', '#f0ffc0'),
  root: rp('#4f2f18', '#6a4326', '#9a6a42', '#b8875a', '#f2e7cf'),
  caju: rp('#8f1a12', '#c22e1e', '#e8432f', '#ff8a4a', '#ffd166'),
  nut: rp('#4f463c', '#6b6054', '#8a7a6a', '#b0a08e', '#d0c4b4'),
  straw: rp('#9a7428', '#c3963f', '#e9c86f', '#f8e3a3', '#fff6d6'),
  ipeRoxo: rp('#4f1a46', '#7d2a6c', '#b04a98', '#d87abc', '#f4b6dc'),
  barkJatoba: rp('#3e3730', '#5f554a', '#857868', '#a69684', '#c2b4a0'),
  leafJatoba: rp('#102a15', '#183f1d', '#245728', '#357233', '#538f48'),
  barkPaineira: rp('#33402e', '#4c5c42', '#6b7d58', '#8a9c72', '#aebd92'),
  flor: rp('#7a1f40', '#b03a63', '#e06a92', '#f59ab8', '#ffd0e0'),
  barkPalm: rp('#4a3a28', '#6b553a', '#8c7350', '#a98f68', '#c4ab84'),
  palm: rp('#1d4a1c', '#2c6a27', '#3f8a33', '#5fac4a', '#8ccc6a'),
  barkPau: rp('#2e0f0c', '#4a1a14', '#6e2c22', '#8f4232', '#ad5a46'),
  leafPau: rp('#163a17', '#21521f', '#307029', '#4a8f3b', '#6dae55')
};

function trunk(ctx, x, y0, y1, w, r) {
  R(ctx, x, y0, w, y1 - y0, r.base);
  R(ctx, x, y0, 1, y1 - y0, r.l);
  R(ctx, x + w - 2, y0, 2, y1 - y0, r.d);
  for (let y = y0 + 3; y < y1 - 3; y += 5) { P(ctx, x + 2, y, r.d); P(ctx, x + 2, y + 1, r.d); if (w > 6) P(ctx, x + w - 3, y + 2, r.dd); }
  R(ctx, x, y0, w, 3, r.d); // sombra da copa
  R(ctx, x - 2, y1 - 3, 2, 3, r.base); P(ctx, x - 2, y1 - 3, r.l); // raízes
  R(ctx, x + w, y1 - 3, 2, 3, r.d);
}
function branch(ctx, x0, y0, x1, y1, r) { L(ctx, x0, y0, x1, y1, r.base); L(ctx, x0 + 1, y0, x1 + 1, y1, r.d); }

function buildTrees() {
  SPR.tree = {};
  // ----- árvores de enfeite (v3): não dão fruto -----
  const ipeTree = (flor, seed) => sprite(48, 80, c => {
    trunk(c, 21, 44, 79, 6, RP2.barkIpe);
    branch(c, 23, 50, 11, 33, RP2.barkIpe); branch(c, 25, 48, 37, 31, RP2.barkIpe); branch(c, 24, 46, 23, 24, RP2.barkIpe);
    branch(c, 14, 38, 8, 30, RP2.barkIpe); branch(c, 34, 36, 41, 29, RP2.barkIpe);
    // ipê floresce sem folhas: cachos de flor nas pontas dos galhos
    canopy(c, 12, 29, 11, 9, flor, 9, seed);
    canopy(c, 36, 27, 11, 9, flor, 9, seed + 1);
    canopy(c, 24, 19, 13, 10, flor, 11, seed + 2);
    const rnd = makeRng(seed + 7);
    for (let k = 0; k < 6; k++) blob(c, 8 + rnd() * 32, 16 + rnd() * 22, 1.5, 1.2, RP.leaf, false);
    for (let k = 0; k < 7; k++) { const x = 6 + rnd() * 36, y = 70 + rnd() * 8; P(c, x, y, flor.base); P(c, x + 1, y, flor.l); } // flores caídas no chão
  });
  SPR.tree.ipe = ipeTree(RP.yellow, 12);
  SPR.tree.ipe_roxo = ipeTree(RP2.ipeRoxo, 22);
  SPR.tree.jatoba = sprite(48, 80, c => {
    trunk(c, 19, 46, 79, 10, RP2.barkJatoba);
    branch(c, 21, 52, 10, 40, RP2.barkJatoba); branch(c, 27, 50, 38, 40, RP2.barkJatoba);
    canopy(c, 24, 30, 23, 26, RP2.leafJatoba, 24, 33);
  });
  SPR.tree.paineira = sprite(48, 80, c => {
    // tronco em forma de garrafa, verde-acinzentado, com espinhos
    const r = RP2.barkPaineira;
    for (let y = 34; y < 80; y++) {
      const t = (y - 34) / 45, half = Math.round(3 + 5 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (t < .9 ? 1 : .8));
      R(c, 24 - half, y, half * 2, 1, r.base); P(c, 24 - half, y, r.l); P(c, 25 - half, y, r.l);
      R(c, 24 + half - 3, y, 3, 1, r.d);
    }
    const rnd = makeRng(71);
    for (let k = 0; k < 16; k++) { const y = 40 + rnd() * 36, x = 19 + rnd() * 10; P(c, x, y, r.dd); P(c, x, y - 1, r.ll); }
    R(c, 14, 77, 20, 3, r.base); R(c, 30, 77, 4, 3, r.d);
    branch(c, 22, 38, 10, 26, r); branch(c, 26, 37, 38, 25, r);
    canopy(c, 24, 24, 24, 15, RP.leaf, 18, 61);
    for (let k = 0; k < 14; k++) blob(c, 5 + rnd() * 38, 13 + rnd() * 20, 2, 1.6, RP2.flor);
  });
  SPR.tree.palmeira = sprite(48, 80, c => {
    const r = RP2.barkPalm;
    // tronco fino e anelado, levemente curvado
    for (let y = 22; y < 80; y++) {
      const x = Math.round(22 + 3 * Math.pow((80 - y) / 58, 2));
      R(c, x, y, 5, 1, r.base); P(c, x, y, r.l); R(c, x + 3, y, 2, 1, r.d);
      if (y % 4 === 0) R(c, x, y, 5, 1, r.d);
    }
    R(c, 19, 77, 11, 3, r.base); P(c, 19, 77, r.l);
    // folhas em leque a partir da coroa
    const cx = 27, cy = 21, f = RP2.palm;
    const fronds = [[-3.0, 17], [-2.5, 16], [-1.95, 15], [-1.25, 14], [-0.65, 16], [-0.15, 17]];
    for (const [a, len] of fronds) leaf(c, cx, cy, a, len, 2.8, f, true);
    // folhas que caem nas pontas
    for (const [a, len, x0, y0] of [[2.6, 13, 13, 19], [0.6, 13, 41, 19], [2.9, 9, 11, 13], [0.25, 9, 43, 14]]) leaf(c, x0, y0, a, len, 2.2, f, true);
    for (const [a, len] of [[2.75, 15], [0.4, 15]]) leaf(c, cx, cy + 1, a, len, 2.4, f, true);
    blob(c, cx, cy, 3, 2.2, r, false);
  });
  SPR.tree.pau_brasil = sprite(48, 80, c => {
    const r = RP2.barkPau;
    for (let y = 40; y < 80; y++) { const off = Math.round(Math.sin((y - 40) / 8) * 1.5); R(c, 21 + off, y, 6, 1, r.base); P(c, 21 + off, y, r.l); R(c, 25 + off, y, 2, 1, r.d); }
    R(c, 18, 77, 11, 3, r.base);
    branch(c, 22, 46, 9, 36, r); branch(c, 25, 44, 39, 34, r); branch(c, 23, 42, 22, 22, r);
    // copa em camadas de folhinhas
    canopy(c, 24, 38, 22, 8, RP2.leafPau, 14, 81);
    canopy(c, 24, 27, 19, 8, RP2.leafPau, 12, 82);
    canopy(c, 24, 16, 13, 7, RP2.leafPau, 9, 83);
    const rnd = makeRng(84);
    for (let k = 0; k < 18; k++) { const x = 6 + rnd() * 36, y = 10 + rnd() * 34; const i = c.getImageData(x | 0, y | 0, 1, 1).data; if (i[3]) { P(c, x, y, RP.yellow.l); } }
  });
  SPR.tree.jabuticabeira = sprite(48, 80, c => {
    trunk(c, 19, 36, 79, 10, RP2.barkJabu);
    const rnd = makeRng(5);
    for (let k = 0; k < 14; k++) { const x = 20 + rnd() * 7, y = 40 + rnd() * 34; P(c, x, y, RP2.barkJabu.ll); P(c, x + 1, y, RP2.barkJabu.l); } // casca manchada
    branch(c, 22, 46, 9, 30, RP2.barkJabu); branch(c, 26, 44, 39, 29, RP2.barkJabu); branch(c, 24, 44, 24, 30, RP2.barkJabu);
    canopy(c, 24, 25, 23, 20, RP2.leafDark, 20, 31);
  });
  SPR.tree.cajueiro = sprite(48, 80, c => {
    // tronco torto
    for (let y = 44; y < 80; y++) { const off = Math.round(Math.sin((y - 44) / 9) * 2); R(c, 20 + off, y, 7, 1, RP.bark.base); P(c, 20 + off, y, RP.bark.l); R(c, 25 + off, y, 2, 1, RP.bark.d); }
    R(c, 18, 77, 11, 3, RP.bark.base);
    branch(c, 22, 50, 8, 40, RP.bark); branch(c, 25, 48, 40, 38, RP.bark);
    canopy(c, 24, 31, 23, 24, RP2.leafCaju, 20, 41);
  });
  // frutos sobre a árvore (camada)
  SPR.treeFruit = {};
  SPR.treeFruit.jabuticabeira = [1, 2, 3].map(n => sprite(48, 80, c => {
    const rnd = makeRng(50 + n);
    for (let k = 0; k < 9 * n; k++) {
      const onTrunk = rnd() < .6;
      const x = onTrunk ? 20 + rnd() * 8 : 8 + rnd() * 32, y = onTrunk ? 40 + rnd() * 34 : 30 + rnd() * 8;
      E(c, x, y, 1.5, 1.5, RP.jabu.base); P(c, x - .6, y - .6, RP.jabu.ll);
    }
  }, null));
  SPR.treeFruit.cajueiro = [1, 2, 3].map(n => sprite(48, 80, c => {
    const pos = [[10, 42], [36, 44], [22, 47], [30, 37], [15, 35], [40, 34]].slice(0, n * 2);
    for (const [x, y] of pos) {
      blob(c, x, y, 2.2, 3, RP2.caju); R(c, x - 1, y + 3, 3, 2, RP2.nut.base); P(c, x + 1, y + 4, RP2.nut.d);
    }
  }));
  SPR.bush = sprite(32, 32, c => canopy(c, 16, 19, 15, 12, RP.leaf, 9, 99));

  // estágios jovens 16x32
  const young = (r, kind) => [
    sprite(16, 32, c => { E(c, 8, 28.5, 3.5, 1.6, RP.dirt.d); blob(c, 8, 27.5, 1.8, 1.3, RP.wood, false); }),
    sprite(16, 32, c => { R(c, 7, 24, 2, 6, RP.grass.d); leaf(c, 8, 25, -2.6, 4, 1.4, r); leaf(c, 8, 24, -0.5, 4, 1.4, r); }),
    sprite(16, 32, c => {
      if (kind === 'palmeira') { R(c, 7, 22, 2, 8, RP2.barkPalm.base); for (const a of [-2.8, -2.1, -1.5, -0.9, -0.3]) leaf(c, 8, 22, a, 7, 1.6, r, true); return; }
      R(c, 7, 17, 2, 13, RP.bark.base); P(c, 7, 17, RP.bark.l);
      leaf(c, 8, 20, -2.5, 5, 1.8, r); leaf(c, 8, 19, -0.6, 5, 1.8, r); leaf(c, 8, 16, -1.6, 5, 1.8, r); leaf(c, 8, 24, -2.9, 4, 1.4, r);
    }),
    sprite(16, 32, c => {
      if (kind === 'palmeira') {
        for (let y = 14; y < 31; y++) { R(c, 7, y, 2, 1, RP2.barkPalm.base); if (y % 3 === 0) P(c, 7, y, RP2.barkPalm.d); }
        for (const a of [-3.0, -2.4, -1.8, -1.3, -0.7, -0.15, 0.4, 2.7]) leaf(c, 8, 13, a, 8, 1.8, r, true); return;
      }
      R(c, 7, 16, 2, 15, RP.bark.base); P(c, 7, 16, RP.bark.l); R(c, 8, 16, 1, 15, RP.bark.d);
      canopy(c, 8, 12, 7, 7, r, 5, 7 + kind.length);
    })
  ];
  SPR.treeYoung = {
    ipe: young(RP.leaf, 'ipe'), ipe_roxo: young(RP.leaf, 'ipe_roxo'), jatoba: young(RP2.leafJatoba, 'jatoba'),
    paineira: young(RP.leaf, 'paineira'), palmeira: young(RP2.palm, 'palmeira'), pau_brasil: young(RP2.leafPau, 'pau_brasil'),
    pinheiro: young(RP2.leafJatoba, 'pinheiro'),
    jabuticabeira: young(RP2.leafDark, 'jabuticabeira'), cajueiro: young(RP2.leafCaju, 'cajueiro')
  };
}

// ---------- cultivos (16x32, terra nos 16 px de baixo; base da planta na linha 28) ----------
const BASE = 28;
function seeds(c) { for (const [x, y] of [[5, 26], [9, 25], [11, 28], [7, 29]]) { P(c, x, y, RP.wood.dd); P(c, x + 1, y, RP.wood.l); } }
function sprout(c, r = RP.lettuce) { R(c, 7, BASE - 3, 2, 4, RP.grass.d); leaf(c, 8, BASE - 3, -2.7, 4, 1.4, r); leaf(c, 8, BASE - 3, -0.45, 4, 1.4, r); }
function trellis(c) {
  const b = RP.path;
  for (const x of [3, 12]) { R(c, x, 3, 1, 28, b.base); P(c, x, 3, b.l); }
  L(c, 3, 9, 12, 16, b.d); L(c, 12, 9, 3, 16, b.d); L(c, 3, 19, 12, 25, b.d); L(c, 12, 19, 3, 25, b.d);
}
function vineLeaves(c, pts) { for (const [x, y, a] of pts) leaf(c, x, y, a, 4, 1.9, RP.grass); }

const CROP_ART = {
  alface: [seeds, c => sprout(c),
    c => { for (const a of [-2.8, -2.0, -1.1, -0.3]) leaf(c, 8, BASE, a, 5, 2, RP.lettuce); },
    c => { for (const a of [-3.0, -2.4, -1.8, -1.3, -0.7, -0.1]) leaf(c, 8, BASE, a, 6.5, 2.4, RP.lettuce); blob(c, 8, BASE - 3, 3, 2.4, RP.lettuce); },
    c => { for (const a of [-3.1, -2.5, -1.9, -1.2, -0.6, 0]) leaf(c, 8, BASE, a, 7.5, 2.8, RP.lettuce, true); blob(c, 8, BASE - 3.5, 4.5, 3.6, RP.lettuce); blob(c, 7.5, BASE - 4.5, 2.6, 2, rp('#7cc458', '#a8dc6e', '#c5ee8f', '#e4ffbd', '#ffffff')); }],
  cenoura: [seeds, c => sprout(c, RP.grass),
    c => { for (const a of [-2.2, -1.57, -0.9]) leaf(c, 8, BASE, a, 6, 1.2, RP.grass); },
    c => { for (const a of [-2.5, -2.0, -1.57, -1.1, -0.6]) leaf(c, 8, BASE, a, 9, 1.4, RP.grass); },
    c => { for (const a of [-2.6, -2.1, -1.57, -1.0, -0.5]) leaf(c, 8, BASE - 1, a, 10, 1.6, RP.grass, true); blob(c, 8, BASE + 0.5, 3, 1.8, RP.orange); }],
  batatadoce: [seeds, c => sprout(c, RP.grass),
    c => { L(c, 4, BASE, 12, BASE - 1, RP.grass.d); for (const [x, a] of [[5, -2.2], [11, -0.9]]) leaf(c, x, BASE, a, 4.5, 2.4, RP.grass); },
    c => { L(c, 1, BASE, 15, BASE - 1, RP.grass.d); for (const [x, y, a] of [[3, BASE, -2.3], [7, BASE - 1, -1.8], [10, BASE, -1.0], [13, BASE, -0.5], [6, BASE + 1, -2.9]]) leaf(c, x, y, a, 5, 2.5, RP.grass); },
    c => { L(c, 1, BASE, 15, BASE - 1, RP.grass.d); for (const [x, y, a] of [[3, BASE - 1, -2.3], [7, BASE - 2, -1.8], [10, BASE - 1, -1.0], [13, BASE, -0.5], [5, BASE + 1, -2.9]]) leaf(c, x, y, a, 5.5, 2.7, RP.grass); blob(c, 8, BASE + 1.5, 3.5, 1.6, RP.purple); }],
  couve: [seeds, c => sprout(c, RP.kale),
    c => { R(c, 7, BASE - 6, 2, 7, RP.kale.l); leaf(c, 8, BASE - 3, -2.6, 5, 2.4, RP.kale, true); leaf(c, 8, BASE - 4, -0.5, 5, 2.4, RP.kale, true); },
    c => { R(c, 7, BASE - 11, 2, 12, RP.kale.l); for (const [y, a] of [[BASE - 3, -2.7], [BASE - 5, -0.4], [BASE - 8, -2.3], [BASE - 10, -0.9]]) leaf(c, 8, y, a, 6, 2.8, RP.kale, true); },
    c => { R(c, 7, BASE - 15, 2, 16, RP.kale.l); for (const [y, a, l] of [[BASE - 2, -2.9, 7], [BASE - 4, -0.25, 7], [BASE - 8, -2.5, 7], [BASE - 10, -0.6, 7], [BASE - 14, -1.57, 6]]) leaf(c, 8, y, a, l, 3, RP.kale, true); }],
  mandioca: [seeds,
    c => { R(c, 7, BASE - 4, 2, 5, RP2.root.l); leaf(c, 8, BASE - 4, -1.57, 3.5, 1.2, RP.grass); },
    c => { R(c, 7, BASE - 11, 2, 12, RP2.root.l); for (const a of [-2.6, -2.1, -1.57, -1.0, -0.5]) leaf(c, 8, BASE - 11, a, 5, 1.1, RP.grass); },
    c => { R(c, 7, BASE - 17, 2, 18, RP2.root.l); R(c, 8, BASE - 17, 1, 18, RP2.root.base); for (const y of [BASE - 17, BASE - 9]) for (const a of [-2.8, -2.2, -1.57, -0.9, -0.3]) leaf(c, 8, y, a, 6, 1.2, RP.leaf); },
    c => { R(c, 7, BASE - 23, 2, 24, RP2.root.l); R(c, 8, BASE - 23, 1, 24, RP2.root.base); for (const y of [BASE - 23, BASE - 15, BASE - 8]) for (const a of [-2.8, -2.2, -1.57, -0.9, -0.3]) leaf(c, 8, y, a, 6.5, 1.3, RP.leaf); blob(c, 5, BASE + 1.5, 2.6, 1.3, RP2.root, false); blob(c, 11, BASE + 1.5, 2.6, 1.3, RP2.root, false); }],
  feijao: [seeds, c => { trellis(c); sprout(c, RP.grass); },
    c => { trellis(c); L(c, 4, BASE, 4, BASE - 10, RP.grass.d); L(c, 11, BASE, 11, BASE - 8, RP.grass.d); vineLeaves(c, [[4, BASE - 4, -2.6], [11, BASE - 3, -0.5], [4, BASE - 9, -2.2]]); },
    c => { trellis(c); L(c, 4, BASE, 4, 6, RP.grass.d); L(c, 11, BASE, 11, 7, RP.grass.d); vineLeaves(c, [[4, BASE - 4, -2.6], [11, BASE - 2, -0.5], [4, BASE - 12, -2.4], [11, BASE - 10, -0.7], [4, 9, -2.2], [11, 10, -0.9], [8, 14, -1.57]]); P(c, 6, 19, RP.petal.base); P(c, 10, 13, RP.petal.base); },
    c => { trellis(c); L(c, 4, BASE, 4, 6, RP.grass.d); L(c, 11, BASE, 11, 7, RP.grass.d); vineLeaves(c, [[4, BASE - 4, -2.6], [11, BASE - 2, -0.5], [4, BASE - 12, -2.4], [11, BASE - 10, -0.7], [4, 9, -2.2], [11, 10, -0.9], [8, 14, -1.57]]); for (const [x, y] of [[6, 18], [9, 12], [6, 10], [9, 22]]) { R(c, x, y, 2, 5, RP2.pod.base); R(c, x, y, 1, 5, RP2.pod.l); P(c, x + 1, y + 4, RP2.pod.d); } }],
  morango: [seeds, c => sprout(c, RP.grass),
    c => { for (const a of [-2.7, -1.57, -0.45]) leaf(c, 8, BASE, a, 4.5, 2.3, RP.grass); },
    c => { for (const a of [-3.0, -2.3, -1.57, -0.85, -0.15]) leaf(c, 8, BASE, a, 5.5, 2.5, RP.grass, true); for (const [x, y] of [[4, BASE - 5], [12, BASE - 4]]) { blob(c, x, y, 1.6, 1.6, RP.petal, false); P(c, x, y, RP.yellow.base); } },
    c => { for (const a of [-3.0, -2.3, -1.57, -0.85, -0.15]) leaf(c, 8, BASE, a, 5.5, 2.5, RP.grass, true); for (const [x, y] of [[4, BASE + 1], [9, BASE], [12, BASE + 1], [7, BASE - 6]]) { blob(c, x, y, 1.7, 2, RP.red); P(c, x, y + 1, RP.yellow.l); } }],
  margarida: [seeds, c => sprout(c, RP.grass),
    c => { R(c, 7, BASE - 6, 2, 7, RP.grass.d); leaf(c, 8, BASE - 2, -2.7, 4, 1.4, RP.grass); leaf(c, 8, BASE - 4, -0.4, 4, 1.4, RP.grass); },
    c => { R(c, 7, BASE - 12, 2, 13, RP.grass.d); leaf(c, 8, BASE - 2, -2.7, 4.5, 1.5, RP.grass); leaf(c, 8, BASE - 6, -0.4, 4.5, 1.5, RP.grass); blob(c, 8, BASE - 13, 2, 2.2, RP.grass, false); },
    c => { R(c, 7, BASE - 12, 2, 13, RP.grass.d); leaf(c, 8, BASE - 2, -2.7, 4.5, 1.5, RP.grass); leaf(c, 8, BASE - 6, -0.4, 4.5, 1.5, RP.grass); for (let a = 0; a < 8; a++) leaf(c, 8, BASE - 15, a * Math.PI / 4, 4.2, 1.3, RP.petal); blob(c, 8, BASE - 15, 1.8, 1.8, RP.core); }]
};
function buildCrops() {
  SPR.crop = {};
  for (const k in CROP_ART) SPR.crop[k] = CROP_ART[k].map(fn => sprite(16, 32, c => fn(c)));
}

// ---------- ícones 16x16 (desenho de ~12x12) ----------
function handle(c, x0, y0, x1, y1) { L(c, x0, y0, x1, y1, RP.wood.d); L(c, x0, y0 - 1, x1, y1 - 1, RP.wood.base); L(c, x0, y0 - 1, (x0 + x1) / 2, (y0 + y1) / 2 - 1, RP.wood.l); }
const ICON_ART = {
  enxada: c => { handle(c, 3, 14, 11, 6); const m = RP.metal; R(c, 8, 2, 7, 3, m.base); R(c, 8, 2, 7, 1, m.l); R(c, 13, 3, 2, 2, m.d); R(c, 10, 5, 2, 2, m.d); },
  regador: c => {
    const g = RP2.can; E(c, 7, 10, 5, 4, g.d); R(c, 2, 7, 10, 7, g.base); R(c, 2, 7, 10, 1, g.l); R(c, 2, 7, 2, 7, g.l); R(c, 10, 7, 2, 7, g.d);
    L(c, 12, 10, 14, 5, g.d); L(c, 12, 9, 14, 4, g.base); R(c, 13, 3, 3, 2, RP.metal.base);
    L(c, 4, 6, 7, 3, g.d); L(c, 7, 3, 10, 6, g.d);
  },
  machado: c => { handle(c, 4, 14, 10, 4); const m = RP.metal; E(c, 11.5, 4.5, 3.5, 3.2, m.base); R(c, 8, 2, 3, 6, m.d); P(c, 13, 3, m.ll); P(c, 13, 4, m.l); P(c, 14, 5, m.l); },
  picareta: c => { handle(c, 4, 14, 10, 4); const m = RP.metal; L(c, 3, 5, 8, 2, m.base); L(c, 8, 2, 14, 7, m.base); L(c, 3, 4, 8, 1, m.l); L(c, 9, 2, 14, 6, m.d); R(c, 8, 1, 2, 3, m.d); },
  foice: c => { handle(c, 3, 14, 7, 5); const m = RP.metal; for (let i = 0; i <= 10; i++) { const t = i / 10, x = 7 + Math.sin(t * 2.3) * 6, y = 5 - Math.cos(t * 2.3) * 3.5; P(c, x, y, m.l); P(c, x, y + 1, m.base); P(c, x, y + 2, m.d); } },
  alface: c => { for (const a of [-3.0, -2.2, -1.2, -0.3]) leaf(c, 8, 13, a, 6.5, 2.6, RP.lettuce); blob(c, 8, 9, 4.5, 3.6, RP.lettuce); blob(c, 7.5, 8, 2.5, 2, rp('#7cc458', '#a8dc6e', '#c5ee8f', '#e4ffbd', '#ffffff')); },
  cenoura: c => { for (let y = 6; y < 15; y++) { const w = Math.max(1, Math.round((15 - y) / 2.2)); R(c, 8 - (w >> 1), y, w, 1, RP.orange.base); P(c, 8 - (w >> 1), y, RP.orange.l); if (w > 2) P(c, 8 - (w >> 1) + w - 1, y, RP.orange.d); if (y % 3 === 0) P(c, 8, y, RP.orange.d); } for (const a of [-2.1, -1.57, -1.0]) leaf(c, 8, 6, a, 5, 1.3, RP.grass); },
  batatadoce: c => { blob(c, 8, 9, 6, 3.6, RP.purple); P(c, 11, 10, RP.purple.dd); P(c, 5, 10, RP.purple.dd); P(c, 13, 8, RP.purple.dd); },
  couve: c => { R(c, 7, 10, 2, 5, RP.kale.ll); leaf(c, 8, 12, -1.57, 10, 5, RP.kale, true); },
  mandioca: c => { for (const [dy, r] of [[0, RP2.root], [2, rp('#3f2410', '#5a3a20', '#8a5a36', '#a8774c', '#e8dcc0')]]) { L(c, 2, 12 + dy, 12, 5 + dy, r.d); L(c, 2, 11 + dy, 12, 4 + dy, r.base); L(c, 3, 11 + dy, 7, 8 + dy, r.l); } blob(c, 13, 4.5, 1.8, 1.8, rp('#c9b994', '#e3d6b6', '#f2e7cf', '#fffaf0', '#ffffff'), false); },
  feijao: c => { for (const [x, y] of [[5, 9], [9, 7], [11, 11], [6, 12], [9, 11]]) blob(c, x, y, 2.3, 1.7, RP2.bean); },
  morango: c => { blob(c, 8, 9.5, 5, 4.5, RP.red); for (let y = 11; y < 15; y++) R(c, 8 - (15 - y), y, (15 - y) * 2, 1, y > 12 ? RP.red.d : RP.red.base); for (const [x, y] of [[6, 9], [9, 8], [8, 11], [10, 11], [5, 11]]) P(c, x, y, RP.yellow.l); for (const a of [-2.6, -1.57, -0.5]) leaf(c, 8, 5, a, 3.5, 1.4, RP.grass); },
  margarida: c => { R(c, 7, 10, 2, 5, RP.grass.d); for (let a = 0; a < 8; a++) leaf(c, 8, 7, a * Math.PI / 4, 5, 1.6, RP.petal); blob(c, 8, 7, 2.2, 2.2, RP.core); },
  jabuticaba: c => { for (const [x, y] of [[6, 5], [5, 9], [10, 8], [8, 12], [11, 12]]) blob(c, x, y, 2.6, 2.6, RP.jabu); },
  caju: c => { blob(c, 8, 7, 4.5, 5.2, RP2.caju); blob(c, 8, 13.5, 2.8, 1.8, RP2.nut); },
  madeira: c => { const w = RP.wood; for (const [x, y] of [[2, 4], [3, 9]]) { R(c, x, y, 11, 4, w.base); R(c, x, y, 11, 1, w.l); R(c, x, y + 3, 11, 1, w.d); E(c, x + 11, y + 2, 1.6, 2, w.ll); P(c, x + 11, y + 2, w.l); } },
  pedra: c => blob(c, 8, 9, 6, 4.5, RP.stone),
  fibra: c => { for (let k = 0; k < 6; k++) L(c, 3 + k, 14, 6 + k * 1.2, 2, [RP.grass.d, RP.grass.base, RP.grass.l][k % 3]); R(c, 4, 9, 8, 2, RP.path.base); R(c, 4, 10, 8, 1, RP.path.d); },
  seiva: c => { blob(c, 8, 10, 4, 4, RP.orange); blob(c, 8, 6, 2, 3, RP.orange, false); }
};
function seedPacket(art, col) {
  return sprite(16, 16, c => {
    const p = RP2.paper;
    R(c, 3, 2, 10, 13, p.base); R(c, 3, 2, 1, 13, p.l); R(c, 12, 2, 1, 13, p.d);
    R(c, 3, 2, 10, 2, col); R(c, 3, 13, 10, 2, col); R(c, 3, 3, 10, 1, shadeHex(col, 0.75));
    const [ic, ictx] = makeCanvas(16, 16); art(ictx);
    c.drawImage(ic, 0, 0, 16, 16, 4, 4, 8, 8);
  });
}
function sapling(r) {
  return sprite(16, 16, c => {
    R(c, 5, 10, 6, 5, '#2b2b2b'); R(c, 5, 10, 6, 1, '#4a4a4a'); R(c, 5, 11, 1, 4, '#3d3d3d');
    R(c, 7, 5, 2, 5, RP.bark.base);
    canopy(c, 8, 5, 4.5, 3.5, r, 3, 9);
  });
}
function treeSeed(kind) {
  return sprite(16, 16, c => {
    if (kind === 'ipe' || kind === 'ipe_roxo') { leaf(c, 2, 8, 0, 12, 2.6, RP2.paper); blob(c, 8, 8, 2.2, 1.8, kind === 'ipe' ? RP.wood : RP2.ipeRoxo, false); }
    else if (kind === 'jatoba') { blob(c, 8, 8, 5.5, 3, RP2.barkPau); P(c, 5, 7, RP2.barkPau.ll); }
    else if (kind === 'paineira') { blob(c, 8, 9, 4.5, 3.8, RP.petal); blob(c, 8, 10, 1.6, 1.4, RP.wood, false); }
    else if (kind === 'pinheiro') { for (let k = 0; k < 4; k++) R(c, 6 - k / 2, 4 + k * 2, 4 + k, 2, k % 2 ? RP.wood.d : RP.wood.base); P(c, 7, 4, RP.wood.l); }
    else if (kind === 'palmeira') { blob(c, 8, 9, 3.6, 4, RP2.barkPalm); P(c, 7, 6, RP2.barkPalm.dd); }
    else { leaf(c, 3, 11, -0.6, 11, 2.2, RP2.barkPau); P(c, 7, 8, RP2.barkPau.dd); P(c, 9, 7, RP2.barkPau.dd); }
  });
}
function buildIcons() {
  SPR.icon = {};
  for (const k in ICON_ART) SPR.icon[k] = sprite(16, 16, c => ICON_ART[k](c));
  const pk = { alface: '#7cc458', cenoura: '#ee8a2c', batatadoce: '#a3405d', couve: '#2f7a4d', mandioca: '#9a6a42', feijao: '#3a2418', morango: '#e0303a', margarida: '#f4c430' };
  for (const k in pk) SPR.icon['sem_' + k] = seedPacket(ICON_ART[k], pk[k]);
  SPR.icon.muda_jabuticabeira = sapling(RP2.leafDark);
  SPR.icon.muda_cajueiro = sapling(RP2.leafCaju);
  for (const k in WILD_TREES) SPR.icon[WILD_TREES[k].seed] = treeSeed(k);
}

// ---------- jogador 16x32: chapéu de palha, camisa xadrez, jeans ----------
const PR = {
  skin: rp('#b87a55', '#d39a72', '#f0bd94', '#f9d6b6', '#fff0e0'),
  hair: rp('#1f1008', '#2e1a0f', '#4a2c1a', '#6b4429', '#8a5a38'),
  shirt: rp('#6e1f19', '#9c3329', '#cf4b3c', '#e8735f', '#f6a890'),
  jeans: rp('#1c3058', '#2c4a80', '#3d63a8', '#5a82c4', '#86a6dc'),
  boot: rp('#2a190c', '#3d2614', '#5b3920', '#7a5030', '#9a6a44'),
  cream: '#f0dcb0', belt: '#3d2614', buckle: '#e9c86f', eye: '#2a1a12', blush: '#ec9c8e'
};
function drawHat(c, side, y0) {
  const h = RP2.straw, x = side ? 6 : 5;
  R(c, x, 4 + y0, 6, 4, h.base); R(c, x, 4 + y0, 6, 1, h.l); R(c, x, 4 + y0, 1, 4, h.l); R(c, x + 5, 5 + y0, 1, 3, h.d);
  P(c, x + 2, 5 + y0, h.d); P(c, x + 4, 6 + y0, h.d); P(c, x + 1, 6 + y0, h.ll); // trançado
  R(c, x, 7 + y0, 6, 1, '#b6382f'); P(c, x, 7 + y0, '#d6584a');
  const b0 = side ? 2 : 1, bw = side ? 13 : 14;
  R(c, b0, 8 + y0, bw, 1, h.base); R(c, b0, 8 + y0, 4, 1, h.l); R(c, b0 + bw - 3, 8 + y0, 3, 1, h.d);
  R(c, b0 + 1, 9 + y0, bw - 2, 1, h.d); P(c, b0 + 3, 8 + y0, h.ll);
}
function drawPlayerFrame(c, dir, f) {
  const step = f === 1 ? 1 : f === 3 ? -1 : 0;
  const y0 = step ? 1 : 0;
  const sk = PR.skin, sh = PR.shirt, jn = PR.jeans, bt = PR.boot, hr = PR.hair;
  if (dir !== 'right') {
    // pernas
    const lUp = step === 1 ? 2 : 0, rUp = step === -1 ? 2 : 0;
    R(c, 5, 23, 3, 7 - lUp, jn.base); P(c, 5, 23, jn.l); R(c, 5, 23, 1, 7 - lUp, jn.l); R(c, 7, 23, 1, 7 - lUp, jn.d);
    R(c, 8, 23, 3, 7 - rUp, jn.base); R(c, 10, 23, 1, 7 - rUp, jn.d);
    R(c, 5, 30 - lUp, 3, 2, bt.base); P(c, 5, 30 - lUp, bt.l); R(c, 8, 30 - rUp, 3, 2, bt.base); P(c, 10, 31 - rUp, bt.d);
    // tronco
    R(c, 4, 16 + y0, 8, 7, sh.base); R(c, 4, 16 + y0, 1, 7, sh.l); R(c, 11, 16 + y0, 1, 7, sh.d);
    for (const x of [6, 9]) R(c, x, 16 + y0, 1, 6, sh.d);
    for (const y of [18, 21]) R(c, 4, y + y0, 8, 1, PR.cream);
    for (const x of [6, 9]) for (const y of [18, 21]) P(c, x, y + y0, sh.l);
    if (dir === 'down') { P(c, 7, 16 + y0, sk.base); P(c, 8, 16 + y0, sk.d); P(c, 6, 16 + y0, PR.cream); P(c, 9, 16 + y0, PR.cream); }
    R(c, 4, 22 + y0, 8, 1, PR.belt); if (dir === 'down') R(c, 7, 22 + y0, 2, 1, PR.buckle);
    // braços (balanço oposto)
    const la = step, ra = -step;
    R(c, 2, 16 + y0, 2, 5 + la, sh.d); P(c, 2, 16 + y0, sh.base); R(c, 2, 21 + y0 + la, 2, 2, sk.base); P(c, 3, 22 + y0 + la, sk.d);
    R(c, 12, 16 + y0, 2, 5 + ra, sh.d); R(c, 12, 21 + y0 + ra, 2, 2, sk.d);
    // cabeça
    if (dir === 'down') {
      R(c, 4, 10 + y0, 8, 6, sk.base); R(c, 5, 15 + y0, 6, 1, sk.d);
      R(c, 4, 10 + y0, 8, 1, sk.d); // sombra da aba
      R(c, 3, 9 + y0, 1, 4, hr.base); R(c, 12, 9 + y0, 1, 4, hr.d); P(c, 4, 10 + y0, hr.base); P(c, 11, 10 + y0, hr.d);
      R(c, 6, 12 + y0, 1, 2, PR.eye); R(c, 9, 12 + y0, 1, 2, PR.eye);
      P(c, 5, 14 + y0, PR.blush); P(c, 10, 14 + y0, PR.blush);
      P(c, 4, 12 + y0, sk.l); P(c, 11, 13 + y0, sk.d);
    } else {
      R(c, 4, 9 + y0, 8, 6, hr.base); R(c, 4, 9 + y0, 1, 6, hr.l); R(c, 11, 9 + y0, 1, 6, hr.d);
      R(c, 5, 10 + y0, 2, 3, hr.l); P(c, 8, 12 + y0, hr.d); P(c, 9, 13 + y0, hr.d);
      R(c, 3, 9 + y0, 1, 3, hr.base); R(c, 12, 9 + y0, 1, 3, hr.d);
      R(c, 6, 15 + y0, 4, 1, sk.d);
    }
  } else {
    // pernas de lado
    if (!step) { R(c, 6, 23, 4, 7, jn.base); R(c, 6, 23, 1, 7, jn.l); R(c, 9, 23, 1, 7, jn.d); R(c, 6, 30, 5, 2, bt.base); P(c, 10, 30, bt.l); }
    else {
      R(c, 4, 23, 3, 6, jn.d); R(c, 3, 29, 4, 2, bt.d);
      R(c, 8, 23, 3, 7, jn.base); R(c, 8, 23, 1, 7, jn.l); R(c, 8, 30, 4, 2, bt.base); P(c, 11, 30, bt.l);
    }
    R(c, 5, 16 + y0, 6, 7, sh.base); R(c, 5, 16 + y0, 1, 7, sh.l); R(c, 10, 16 + y0, 1, 7, sh.d);
    for (const y of [18, 21]) R(c, 5, y + y0, 6, 1, PR.cream);
    R(c, 5, 22 + y0, 6, 1, PR.belt);
    const sw = step * 2;
    R(c, 7, 16 + y0, 2, 5, sh.d); P(c, 7, 16 + y0, sh.base);
    R(c, 7 + sw, 21 + y0, 2, 2, sk.base); P(c, 8 + sw, 22 + y0, sk.d);
    if (sw) R(c, 7 + Math.sign(sw), 20 + y0, 2, 1, sh.d);
    // cabeça de perfil
    R(c, 5, 10 + y0, 7, 6, sk.base); R(c, 5, 10 + y0, 7, 1, sk.d); R(c, 6, 15 + y0, 5, 1, sk.d);
    R(c, 4, 9 + y0, 4, 6, hr.base); R(c, 4, 10 + y0, 1, 4, hr.l); P(c, 7, 14 + y0, hr.d);
    P(c, 7, 12 + y0, sk.d); // orelha
    R(c, 10, 12 + y0, 1, 2, PR.eye);
    P(c, 12, 13 + y0, sk.base); P(c, 9, 14 + y0, PR.blush);
  }
  drawHat(c, dir === 'right', y0);
}
function buildPlayer() {
  SPR.player = {};
  for (const dir of ['down', 'up', 'right']) SPR.player[dir] = [0, 1, 2, 3].map(f => sprite(16, 32, c => drawPlayerFrame(c, dir, f)));
  SPR.player.left = SPR.player.right.map(flipH);
}

function tocoDaArvore(tree) {
  const H = 14, W = tree.width, y0 = tree.height - H;
  const img = tree.getContext('2d').getImageData(0, y0, W, H), d = img.data;
  const verde = i => d[i + 1] > d[i] + 8; // folhas: fora do toco
  // largura do tronco no meio do toco (acima das raízes)
  const span = row => { let a = W, b = -1; for (let x = 0; x < W; x++) { const i = (row * W + x) * 4; if (d[i + 3] && !verde(i)) { a = Math.min(a, x); b = Math.max(b, x); } } return [a, b]; };
  const [tMin, tMax] = span(5);
  if (tMax < 0) return SPR.stump;
  // apaga folhas e galhos fora do tronco nas linhas de cima
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (verde(i) || (y < 6 && (x < tMin - 1 || x > tMax + 1))) d[i + 3] = 0;
  }
  let minX = W, maxX = -1, clara = null, lum = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (!d[i + 3]) continue;
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    const l = d[i] + d[i + 1] + d[i + 2]; if (y < 6 && l > lum) { lum = l; clara = [d[i], d[i + 1], d[i + 2]]; }
  }
  const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').putImageData(img, 0, 0);
  const [c, x] = makeCanvas(16, 16);
  const w = maxX - minX + 1, dx = Math.round(8 - (minX + w / 2)), dy = 16 - H;
  x.drawImage(tmp, minX, 0, w, H, minX + dx, dy, w, H);
  if (clara) {
    const cx = (tMin + tMax) / 2 + dx, rx = Math.max(2, (tMax - tMin) / 2);
    x.fillStyle = `rgb(${Math.min(255, clara[0] + 40)},${Math.min(255, clara[1] + 30)},${Math.min(255, clara[2] + 20)})`;
    x.beginPath(); x.ellipse(cx + 0.5, dy + 1, rx, 1.6, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = `rgb(${clara[0]},${clara[1]},${clara[2]})`; x.fillRect(Math.round(cx - 1), dy, 2, 1);
  }
  return c;
}

function buildAllSprites() {
  buildTerrain(); buildDebris(); buildHouse(); buildTrees(); buildCrops(); buildIcons(); buildPlayer(); buildEstrada();
  // árvores de enfeite: usa os PNGs quando carregaram
  SPR.tree.pinheiro = SPR.tree.pinheiro || SPR.tree.jatoba;
  SPR.treeVar = {};
  for (const kind in ARVORES_IMG) {
    const v = ARVORES_IMG[kind].filter(Boolean);
    if (v.length) { SPR.treeVar[kind] = v; SPR.tree[kind] = v[0]; }
  }
  for (const kind in MUDAS_IMG) MUDAS_IMG[kind].forEach((c, i) => { if (c && SPR.treeYoung[kind]) SPR.treeYoung[kind][i + 1] = c; });
  // tocos: a base do tronco de cada árvore (mesmo desenho), com o corte por cima
  aplicarExtras();
  aplicarV9();
  aplicarV10();
  aplicarV11();
  aplicarV12();
  aplicarV13();
  aplicarV14(); aplicarV15(); aplicarV18(); aplicarV19(); aplicarV21(); aplicarV22(); aplicarV23();
  SPR.stumpVar = {};
  for (const kind in SPR.treeVar) SPR.stumpVar[kind] = SPR.treeVar[kind].map(tocoDaArvore);
}
