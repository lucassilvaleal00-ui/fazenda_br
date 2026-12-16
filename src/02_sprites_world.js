// ===== Fazenda Br — sprites do cenário (v2, feitos com a skill pixel-art-jogo-fazenda) =====
const SPR = {};

// rampas (references/paletas.md)
const RP = {
  grass: rp('#2f6b26', '#418a30', '#5ca63d', '#7cc251', '#a8dc6e'),
  leaf: rp('#22502a', '#336f29', '#4f9a3a', '#76ba50', '#a2d672'),
  pine: rp('#163b22', '#1d4d2b', '#2f7040', '#4f9455', '#7cb877'),
  yellow: rp('#9a6a1c', '#c48d25', '#f0c23a', '#fde27e', '#fff3bf'),
  dirt: rp('#7a4224', '#a9612f', '#c97a42', '#dc9156', '#e8ae72'),
  tilled: rp('#5a3620', '#7a4e2e', '#9a6a42', '#b4845a', '#cba074'),
  wet: rp('#170c07', '#24140b', '#331d11', '#43281a', '#5a3a28'),
  path: rp('#9a7346', '#b98d58', '#d7ad74', '#e6c48f', '#f2dcae'),
  water: rp('#1f5a96', '#2a6fb3', '#3b8fd2', '#62b1ec', '#d8f2ff'),
  stone: rp('#4e4d49', '#6c6c66', '#8f8f88', '#adada4', '#cfcfc6'),
  rock: rp('#4f3e31', '#6b5542', '#8d7258', '#ab8d6c', '#c4a684'),
  wood: rp('#4a2c17', '#6f4425', '#9a6236', '#bd7f4a', '#d8a465'),
  bark: rp('#3e281a', '#57381f', '#7a5235', '#9b6b45', '#b58358'),
  roof: rp('#73301a', '#953d20', '#c4552e', '#de7246', '#f0946a'),
  wall: rp('#bfae8c', '#d9cbac', '#f3ead6', '#fffaf0', '#ffffff'),
  blue: rp('#16396a', '#1f4f88', '#2f6fb7', '#4f8fd6', '#8fbdea'),
  glass: rp('#4f8fb0', '#7fc3ea', '#b4e1f6', '#e8f8ff', '#ffffff'),
  cobble: rp('#5c5b55', '#74736c', '#9b9a92', '#bdbcb2', '#d6d5cc'),
  plat: rp('#2a5f22', '#3b7a2b', '#4f9637', '#68ad46', '#8cc663'),
  forest: rp('#183d17', '#22501e', '#2e6427', '#3c7a30', '#55923f'),
  red: rp('#7a1520', '#a01f28', '#e0303a', '#ff7a7a', '#ffd0d0'),
  orange: rp('#8f4512', '#c9681c', '#ee8a2c', '#ffb35a', '#ffd9a0'),
  purple: rp('#4f1c2c', '#7a2c43', '#a3405d', '#c75b7a', '#e89ab0'),
  lettuce: rp('#2f6b22', '#4f9e36', '#7cc458', '#c5ee8f', '#e4ffbd'),
  kale: rp('#123d26', '#1f5a38', '#2f7a4d', '#5aa676', '#9fd3b0'),
  petal: rp('#a9b3c4', '#cfd6e3', '#ffffff', '#ffffff', '#ffffff'),
  core: rp('#8f6a10', '#c9961a', '#f4c430', '#ffe07a', '#fff3bf'),
  jabu: rp('#0d0612', '#160b1e', '#2b1838', '#5a3d78', '#8a6aa8'),
  metal: rp('#3f464e', '#6d7680', '#9aa3ad', '#d5dde4', '#ffffff'),
  terracota: rp('#6e2a14', '#8f3d22', '#b75a35', '#cf7046', '#e08a5e')
};
const COL = { tilledL: RP.tilled.l, dirtL: RP.dirt.l, grassL: RP.grass.l, woodL: RP.wood.l, foam: RP.water.ll, waterL: RP.water.l };

// textura agrupada: pares/trios de pixels, sem chuvisco
function clumps(ctx, rnd, n, cols, w = 16, h = 16) {
  for (let i = 0; i < n; i++) {
    const x = (rnd() * w) | 0, y = (rnd() * h) | 0, c = cols[(rnd() * cols.length) | 0];
    P(ctx, x, y, c);
    const t = rnd();
    if (t < .45) P(ctx, x + 1, y, c); else if (t < .8) P(ctx, x, y + 1, c); else { P(ctx, x + 1, y, c); P(ctx, x, y + 1, c); }
  }
}
// folhinha de grama em "v": pixel escuro embaixo, claro em cima à direita
function blade(ctx, x, y, r) { P(ctx, x, y, r.d); P(ctx, x, y - 1, r.d); P(ctx, x + 1, y - 1, r.l); P(ctx, x - 1, y - 1, r.d); }

function grassTile(ctx, seed, r = RP.grass) {
  R(ctx, 0, 0, 16, 16, r.base);
  const rnd = makeRng(seed);
  for (let k = 0; k < 9; k++) blade(ctx, 1 + (rnd() * 14) | 0, 2 + (rnd() * 13) | 0, r);
  clumps(ctx, rnd, 6, [r.l]);
  if (rnd() < .5) { const x = 2 + (rnd() * 11) | 0, y = 2 + (rnd() * 11) | 0; P(ctx, x, y, r.ll); }
}
function dirtTile(ctx, seed) {
  const r = RP.dirt;
  R(ctx, 0, 0, 16, 16, r.base);
  const rnd = makeRng(seed);
  clumps(ctx, rnd, 10, [r.d, r.l]);
  for (let k = 0; k < 2; k++) { // pedrinhas: luz em cima, sombra embaixo
    const x = 1 + (rnd() * 13) | 0, y = 1 + (rnd() * 13) | 0;
    P(ctx, x, y, r.ll); P(ctx, x + 1, y, r.l); P(ctx, x, y + 1, r.dd); P(ctx, x + 1, y + 1, r.d);
  }
}

function buildTerrain() {
  SPR.dirt = [0, 1, 2, 3].map(i => sprite(16, 16, c => dirtTile(c, 100 + i), null));
  SPR.grass = [0, 1, 2, 3].map(i => sprite(16, 16, c => grassTile(c, 200 + i), null));
  SPR.plat = [0, 1, 2, 3].map(i => sprite(16, 16, c => grassTile(c, 300 + i, RP.plat), null));
  SPR.forest = [0, 1, 2, 3].map(i => sprite(16, 16, c => grassTile(c, 400 + i, RP.forest), null));
  SPR.grassFlower = [0, 1].map(i => sprite(16, 16, c => {
    grassTile(c, 500 + i);
    const rnd = makeRng(510 + i);
    for (let k = 0; k < 2; k++) {
      const x = 3 + (rnd() * 9) | 0, y = 3 + (rnd() * 9) | 0;
      const p = k ? RP.petal : RP.yellow;
      P(c, x, y - 1, p.base); P(c, x - 1, y, p.base); P(c, x + 1, y, p.d); P(c, x, y + 1, p.d); P(c, x, y, RP.orange.base);
    }
  }, null));
  SPR.path = [0, 1, 2, 3].map(i => sprite(16, 16, c => {
    const r = RP.path; R(c, 0, 0, 16, 16, r.base);
    const rnd = makeRng(600 + i); clumps(c, rnd, 9, [r.d, r.l]);
    const x = 2 + (rnd() * 11) | 0, y = 2 + (rnd() * 11) | 0;
    P(c, x, y, r.ll); P(c, x + 1, y, r.l); P(c, x, y + 1, r.dd);
  }, null));
  SPR.cobble = [0, 1].map(i => sprite(16, 16, c => {
    const r = RP.cobble; R(c, 0, 0, 16, 16, r.dd);
    const rows = i ? [[0, 0, 7], [7, 0, 9], [0, 5, 5], [5, 5, 6], [11, 5, 5], [0, 10, 8], [8, 10, 8]] : [[0, 0, 9], [9, 0, 7], [0, 5, 6], [6, 5, 6], [12, 5, 4], [0, 10, 5], [5, 10, 11]];
    for (const [x, y, w] of rows) {
      R(c, x + 1, y + 1, w - 1, 4, r.base); R(c, x + 1, y + 1, w - 1, 1, r.l); R(c, x + 1, y + 1, 1, 4, r.l);
      R(c, x + 1, y + 4, w - 1, 1, r.d); P(c, x + 2, y + 2, r.ll);
    }
  }, null));

  // grama sobre terra: máscara 1=N 2=L 4=S 8=O (lado sem grama)
  SPR.grassEdge = [];
  for (let m = 0; m < 16; m++) SPR.grassEdge[m] = [0, 1].map(v => sprite(16, 16, ctx => {
    dirtTile(ctx, 100 + v);
    const [gc, gx] = makeCanvas(16, 16); grassTile(gx, 700 + v);
    const rnd = makeRng(800 + m * 7 + v);
    for (let k = 0; k < 16; k++) {
      const a = 1 + ((rnd() * 2.3) | 0);
      if (m & 1) gx.clearRect(k, 0, 1, a);
      if (m & 4) gx.clearRect(k, 16 - a, 1, a);
      if (m & 8) gx.clearRect(0, k, a, 1);
      if (m & 2) gx.clearRect(16 - a, k, a, 1);
    }
    const d = gx.getImageData(0, 0, 16, 16).data;
    const solid = (x, y) => x < 0 || y < 0 || x > 15 || y > 15 || d[(y * 16 + x) * 4 + 3] > 0;
    ctx.drawImage(gc, 0, 0);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (!solid(x, y)) { if (solid(x, y - 1) && y > 0) P(ctx, x, y, RP.dirt.d); continue; } // sombra da grama na terra
      if (!solid(x, y + 1)) P(ctx, x, y, RP.grass.d);
      else if (!solid(x, y - 1)) P(ctx, x, y, RP.grass.l);
      else if (!solid(x - 1, y) || !solid(x + 1, y)) P(ctx, x, y, RP.grass.d);
    }
  }, null));

  // terra arada (máscara: bit ligado = vizinho também arado)
  SPR.tilled = { dry: [], wet: [] };
  for (const kind of ['dry', 'wet']) {
    const r = kind === 'dry' ? RP.tilled : RP.wet;
    for (let m = 0; m < 16; m++) SPR.tilled[kind][m] = sprite(16, 16, c => {
      R(c, 0, 0, 16, 16, r.base);
      // sulcos da enxada: crista clara em cima, sombra embaixo
      const rnd = makeRng(900 + m);
      for (let y = 1; y < 16; y += 4) {
        // sulco irregular: pedaços de crista com falhas e degraus de 1 px
        let x = 0;
        while (x < 16) {
          const len = 3 + ((rnd() * 5) | 0), dy = rnd() < .3 ? 1 : 0;
          R(c, x, y + dy, len, 1, r.l); R(c, x, y + 2 + dy, len, 1, r.d);
          if (rnd() < .5) P(c, x + 1, y + dy, r.ll);
          x += len + (rnd() < .6 ? 1 : 2);
        }
      }
      // torrões em pares
      for (let k = 0; k < 5; k++) { const x = 1 + ((rnd() * 13) | 0), y = 1 + ((rnd() * 13) | 0); P(c, x, y, r.ll); P(c, x + 1, y, r.l); P(c, x + 1, y + 1, r.dd); }
      // terra molhada: brilho de umidade
      if (kind === 'wet') for (let k = 0; k < 3; k++) { const x = 2 + ((rnd() * 11) | 0), y = 2 + ((rnd() * 11) | 0); P(c, x, y, '#6a4a36'); }
      // bordas arredondadas onde não liga
      if (!(m & 1)) { R(c, 0, 0, 16, 1, r.dd); R(c, 0, 1, 16, 1, r.ll); }
      if (!(m & 4)) { R(c, 0, 15, 16, 1, r.dd); R(c, 0, 14, 16, 1, r.d); }
      if (!(m & 8)) { R(c, 0, 0, 1, 16, r.dd); R(c, 1, 1, 1, 14, r.l); }
      if (!(m & 2)) { R(c, 15, 0, 1, 16, r.dd); R(c, 14, 1, 1, 14, r.d); }
      const cut = (x, y) => c.clearRect(x, y, 1, 1);
      if (!(m & 1) && !(m & 8)) cut(0, 0);
      if (!(m & 1) && !(m & 2)) cut(15, 0);
      if (!(m & 4) && !(m & 8)) cut(0, 15);
      if (!(m & 4) && !(m & 2)) cut(15, 15);
    }, null);
  }

  // água: 4 quadros, margem por máscara (lado sem água)
  SPR.water = [];
  for (let f = 0; f < 4; f++) {
    SPR.water[f] = [];
    for (let m = 0; m < 16; m++) SPR.water[f][m] = sprite(16, 16, c => {
      const r = RP.water; R(c, 0, 0, 16, 16, r.base);
      const rnd = makeRng(1000 + f * 31);
      for (let k = 0; k < 3; k++) { const x = (rnd() * 12) | 0, y = 2 + (rnd() * 12) | 0; R(c, x, y, 3, 1, r.l); P(c, x + 1, y - 1, r.ll); }
      clumps(c, rnd, 3, [r.d]);
      const bank = RP.dirt;
      if (m & 1) { R(c, 0, 0, 16, 2, bank.d); R(c, 0, 2, 16, 1, bank.dd); R(c, 0, 3, 16, 2, r.dd); for (let x = (f & 1); x < 16; x += 3) R(c, x, 5, 2, 1, r.ll); }
      if (m & 8) { R(c, 0, 0, 2, 16, bank.d); R(c, 2, 0, 1, 16, r.dd); for (let y = (f & 1); y < 16; y += 3) P(c, 3, y, r.ll); }
      if (m & 2) { R(c, 14, 0, 2, 16, bank.dd); R(c, 13, 0, 1, 16, r.dd); for (let y = (f & 1) + 1; y < 16; y += 3) P(c, 12, y, r.ll); }
      if (m & 4) { R(c, 0, 15, 16, 1, bank.l); R(c, 0, 14, 16, 1, r.ll); }
      if ((m & 1) && (m & 8)) { R(c, 0, 0, 4, 6, bank.d); P(c, 4, 5, r.dd); }
      if ((m & 1) && (m & 2)) { R(c, 12, 0, 4, 6, bank.dd); P(c, 11, 5, r.dd); }
    }, null);
  }

  // penhasco: topo com grama pendente e face de rocha em camadas
  const rockFace = (c, seed) => {
    const r = RP.rock; R(c, 0, 0, 16, 16, r.base);
    const rnd = makeRng(seed);
    for (let y = 2; y < 16; y += 5) { R(c, 0, y, 16, 1, r.d); R(c, 0, y + 1, 16, 1, r.l); }
    for (let k = 0; k < 4; k++) { const x = (rnd() * 13) | 0, y = (rnd() * 13) | 0; R(c, x, y, 3, 1, r.ll); R(c, x + 1, y + 1, 2, 1, r.dd); }
  };
  SPR.cliffTop = [0, 1].map(v => sprite(16, 16, c => {
    rockFace(c, 1100 + v);
    const g = RP.plat, rnd = makeRng(1150 + v);
    R(c, 0, 0, 16, 3, g.base); R(c, 0, 0, 16, 1, g.l);
    for (let x = 0; x < 16; x++) { const d = 3 + ((rnd() * 3) | 0); R(c, x, 3, 1, d - 3, g.d); P(c, x, d, RP.rock.dd); }
  }, null));
  SPR.cliffMid = [0, 1].map(v => sprite(16, 16, c => { rockFace(c, 1200 + v); R(c, 0, 14, 16, 2, RP.rock.dd); }, null));
  SPR.cliffSide = sprite(4, 16, c => { R(c, 0, 0, 4, 16, RP.rock.d); R(c, 1, 0, 1, 16, RP.rock.base); R(c, 3, 0, 1, 16, RP.rock.dd); }, null);
}

// ---------- entulho e objetos pequenos (16x16 / 16x32) ----------
function buildDebris() {
  // mato: rosetas de folhas sombreadas
  SPR.weed = [0, 1, 2].map(v => sprite(16, 16, c => {
    const rnd = makeRng(1300 + v);
    const angs = [-2.7, -2.2, -1.6, -1.0, -0.45];
    E(c, 8, 13, 5, 1.6, RP.grass.dd);
    for (const a of angs) leaf(c, 8 + (rnd() - .5) * 2, 13, a + (rnd() - .5) * .3, 6 + rnd() * 3, 1.8, RP.grass);
    leaf(c, 8, 13, -1.57, 4, 1.4, RP.leaf);
    if (v === 2) { blob(c, 5, 6, 1.4, 1.4, RP.yellow, false); blob(c, 11, 7, 1.4, 1.4, RP.yellow, false); }
  }));
  SPR.stone = [0, 1].map(v => sprite(16, 16, c => {
    const w = v ? 5.5 : 4.5;
    blob(c, 8, 11, w, 3.6, RP.stone);
    if (v) { L(c, 9, 9, 10, 11, RP.stone.d); }
  }));
  SPR.twig = sprite(16, 16, c => {
    L(c, 3, 12, 13, 8, RP.wood.d); L(c, 3, 11, 13, 7, RP.wood.base); L(c, 4, 11, 9, 9, RP.wood.l);
    L(c, 8, 10, 11, 13, RP.wood.d); L(c, 8, 9, 11, 12, RP.wood.base);
    leaf(c, 12, 7, -0.9, 3.5, 1.3, RP.grass);
  });
  SPR.stump = sprite(16, 16, c => {
    const b = RP.bark;
    R(c, 3, 7, 10, 7, b.base); R(c, 3, 7, 2, 7, b.l); R(c, 10, 7, 3, 7, b.d);
    R(c, 6, 9, 1, 4, b.d); R(c, 9, 8, 1, 5, b.dd);
    R(c, 1, 12, 3, 2, b.base); R(c, 12, 12, 3, 2, b.d); // raízes
    E(c, 8, 6.5, 5, 2.4, RP.wood.ll); E(c, 8.3, 6.8, 3.4, 1.5, RP.wood.l); E(c, 8.3, 6.8, 1.6, .8, RP.wood.base);
  });
  SPR.boulder = sprite(16, 16, c => {
    blob(c, 8, 9.5, 7, 5.5, RP.stone);
    L(c, 10, 6, 11, 10, RP.stone.d); L(c, 4, 11, 7, 12, RP.stone.d); P(c, 11, 11, RP.stone.dd);
  });
  SPR.tuft = [0, 1, 2].map(v => sprite(16, 16, c => {
    const rnd = makeRng(1400 + v);
    for (let k = 0; k < 8; k++) {
      const x = 3 + rnd() * 10, h = 5 + rnd() * 6, lean = (rnd() - .5) * 4;
      L(c, x, 15, x + lean, 15 - h, k % 3 === 0 ? RP.grass.d : k % 3 === 1 ? RP.grass.base : RP.grass.l);
    }
  }, RP.grass.dd));
  // capim em 4 tamanhos (1 a 4 tufos), como no Stardew
  SPR.tuftN = [null];
  for (let n = 1; n <= 4; n++) SPR.tuftN.push([0, 1, 2].map(v => n === 4 ? SPR.tuft[v] : sprite(16, 16, c => {
    const rnd = makeRng(1400 + v);
    const blades = 2 + n * 2, spread = 3 + n * 2.2;
    for (let k = 0; k < blades; k++) {
      const x = 8 - spread / 2 + rnd() * spread, h = 3 + n + rnd() * (2 + n), lean = (rnd() - .5) * 3;
      L(c, x, 15, x + lean, 15 - h, k % 3 === 0 ? RP.grass.d : k % 3 === 1 ? RP.grass.base : RP.grass.l);
    }
  }, RP.grass.dd)));
  SPR.sign = sprite(16, 32, c => {
    const w = RP.wood;
    R(c, 7, 19, 2, 12, w.d); P(c, 7, 19, w.base);
    R(c, 2, 12, 12, 8, w.base); R(c, 2, 12, 12, 1, w.l); R(c, 2, 12, 1, 8, w.l); R(c, 2, 19, 12, 1, w.d); R(c, 13, 12, 1, 8, w.d);
    R(c, 4, 14, 8, 1, w.dd); R(c, 4, 16, 6, 1, w.dd);
  });
  const post = (c, x = 6, y = 18, h = 12) => { const w = RP.wood; R(c, x, y, 4, h, w.base); R(c, x, y, 1, h, w.l); R(c, x + 3, y, 1, h, w.d); R(c, x, y, 4, 1, w.ll); };
  SPR.fenceH = sprite(16, 32, c => {
    const w = RP.wood;
    R(c, 0, 21, 16, 2, w.base); R(c, 0, 21, 16, 1, w.l); R(c, 0, 25, 16, 2, w.base); R(c, 0, 26, 16, 1, w.d);
    post(c);
  });
  SPR.fenceV = sprite(16, 32, c => { const w = RP.wood; R(c, 7, 2, 2, 14, w.d); R(c, 7, 2, 1, 14, w.base); post(c, 6, 14, 16); });
  SPR.fencePost = sprite(16, 32, c => post(c));
  SPR.pot = sprite(16, 16, c => {
    const t = RP.terracota;
    R(c, 4, 9, 8, 6, t.base); R(c, 4, 9, 2, 6, t.l); R(c, 10, 9, 2, 6, t.d); R(c, 3, 8, 10, 2, t.l); R(c, 3, 9, 10, 1, t.d);
    for (const a of [-2.4, -1.9, -1.2, -0.7]) leaf(c, 8, 8, a, 5, 1.6, RP.leaf);
    blob(c, 6, 4, 1.4, 1.4, RP.red, false); blob(c, 10, 5, 1.4, 1.4, RP.red, false); P(c, 8, 3, RP.yellow.base);
  });
}

// ---------- casa da fazenda (7x6 tiles = 112x96) ----------
function buildHouse() {
  const roof = RP.roof, wall = RP.wall, blue = RP.blue, glass = RP.glass, w = RP.wood;
  SPR.house = sprite(112, 96, c => {
    // parede caiada com barrado azul
    R(c, 6, 50, 100, 42, wall.base);
    const rnd = makeRng(77);
    for (let k = 0; k < 45; k++) { const x = 7 + (rnd() * 97) | 0, y = 55 + (rnd() * 26) | 0; P(c, x, y, wall.d); P(c, x + 1, y, wall.d); } // reboco
    R(c, 6, 50, 100, 4, wall.dd); // sombra do beiral
    R(c, 6, 82, 100, 10, blue.base); R(c, 6, 82, 100, 1, blue.l); R(c, 6, 91, 100, 1, blue.d);
    // telhado colonial: telhas curvas (luz à esquerda, sombra à direita)
    for (let y = 8; y < 50; y++) {
      const inset = Math.max(0, Math.round((50 - y) * 0.13));
      R(c, 2 + inset, y, 108 - inset * 2, 1, roof.base);
    }
    for (let row = 0, y = 9; y < 50; y += 5, row++) {
      const inset = Math.max(0, Math.round((50 - y) * 0.13));
      for (let x = 2 + inset + (row % 2 ? 4 : 0); x < 110 - inset - 1; x += 8) {
        R(c, x, y, 2, 4, roof.l); R(c, x + 2, y, 3, 4, roof.base); R(c, x + 5, y, 2, 4, roof.d); R(c, x + 7, y, 1, 4, roof.dd);
        P(c, x, y, roof.ll);
      }
      R(c, 2 + inset, y + 4, 108 - inset * 2, 1, roof.dd);
    }
    R(c, 9, 5, 94, 4, roof.d); R(c, 9, 5, 94, 1, roof.l); // cumeeira
    R(c, 0, 48, 112, 3, roof.dd); R(c, 0, 48, 112, 1, roof.d); // beiral
    // chaminé do fogão a lenha
    R(c, 82, 0, 10, 14, wall.base); R(c, 82, 0, 2, 14, wall.ll); R(c, 90, 0, 2, 14, wall.d); R(c, 80, 0, 14, 3, RP.cobble.base); R(c, 80, 0, 14, 1, RP.cobble.l);
    // varanda: viga e colunas
    R(c, 2, 51, 108, 3, w.d); R(c, 2, 51, 108, 1, w.base);
    for (const x of [8, 40, 70, 102]) { R(c, x, 54, 3, 38, w.base); R(c, x, 54, 1, 38, w.l); R(c, x + 2, 54, 1, 38, w.d); }
    // janelas com venezianas azuis
    const win = (x, y) => {
      for (const sx of [x - 7, x + 13]) {
        R(c, sx, y - 1, 6, 17, blue.base); R(c, sx, y - 1, 1, 17, blue.l); R(c, sx + 5, y - 1, 1, 17, blue.d);
        for (let k = 1; k < 16; k += 2) R(c, sx + 1, y - 1 + k, 4, 1, blue.d);
      }
      R(c, x - 1, y - 2, 14, 18, blue.d);
      R(c, x, y, 12, 14, glass.d); R(c, x, y, 12, 6, glass.base); R(c, x + 1, y + 1, 3, 2, glass.l); P(c, x + 1, y + 1, glass.ll);
      R(c, x + 5, y, 2, 14, blue.dd); R(c, x, y + 6, 12, 1, blue.dd);
      R(c, x - 2, y + 14, 16, 2, wall.dd); R(c, x - 2, y + 14, 16, 1, wall.ll);
    };
    win(20, 61); win(80, 61);
    // porta de madeira com almofadas
    R(c, 48, 59, 17, 33, w.dd); R(c, 49, 60, 15, 32, w.base); R(c, 49, 60, 1, 32, w.l); R(c, 63, 60, 1, 32, w.d);
    R(c, 56, 60, 1, 32, w.dd);
    for (const [x, y] of [[51, 63], [58, 63], [51, 76], [58, 76]]) { R(c, x, y, 4, 10, w.d); R(c, x, y, 4, 1, w.dd); R(c, x, y + 9, 4, 1, w.l); }
    R(c, 59, 74, 2, 2, RP.yellow.base); P(c, 59, 74, RP.yellow.ll);
    R(c, 45, 92, 23, 4, RP.cobble.base); R(c, 45, 92, 23, 1, RP.cobble.l); R(c, 45, 95, 23, 1, RP.cobble.d);
  });
  SPR.houseGlow = sprite(112, 96, c => {
    for (const x of [20, 80]) { R(c, x, 61, 12, 14, '#ffd36b'); R(c, x, 61, 12, 5, '#ffe9a8'); R(c, x + 5, 61, 2, 14, '#c98a2a'); R(c, x, 67, 12, 1, '#c98a2a'); }
  }, null);
}
