// ===== Fazenda Br — sprites do cenário (desenhos originais) =====
const SPR = {};

const COL = {
  dirt: '#c97a42', dirtL: '#dc9156', dirtD: '#a9612f', dirtDD: '#8c4f27', dirtP: '#e8ae72',
  grass: '#5ca63d', grassL: '#7cc251', grassD: '#418a30', grassDD: '#2f6b26',
  path: '#d7ad74', pathL: '#e6c48f', pathD: '#b98d58',
  cob: '#9b9a92', cobL: '#bdbcb2', cobD: '#74736c',
  plat: '#4f9637', platL: '#68ad46', platD: '#3b7a2b',
  forest: '#2e6427', forestL: '#3c7a30', forestD: '#22501e',
  water: '#3b8fd2', waterL: '#62b1ec', waterD: '#2a6fb3', waterDD: '#1f5a96', foam: '#d8f2ff',
  rock: '#8d7258', rockL: '#ab8d6c', rockD: '#6b5542', rockDD: '#4f3e31',
  tilled: '#82492a', tilledL: '#96583a', tilledD: '#673820',
  wet: '#4e2c1a', wetL: '#5e3622', wetD: '#3c2113',
  wood: '#9a6236', woodL: '#bd7f4a', woodD: '#6f4425',
  ol: '#2a1a12'
};

function noiseTile(base, specks, seed, density = 0.18) {
  return sprite(16, 16, (ctx) => {
    R(ctx, 0, 0, 16, 16, base);
    const rnd = makeRng(seed);
    for (let i = 0; i < 256 * density; i++) {
      const x = (rnd() * 16) | 0, y = (rnd() * 16) | 0;
      const c = specks[(rnd() * specks.length) | 0];
      P(ctx, x, y, c);
      if (rnd() < 0.35) P(ctx, x + 1, y, c);
    }
  }, null);
}

function buildTerrain() {
  SPR.dirt = [0, 1, 2, 3].map(i => sprite(16, 16, ctx => {
    R(ctx, 0, 0, 16, 16, COL.dirt);
    const rnd = makeRng(100 + i);
    for (let k = 0; k < 40; k++) {
      const x = (rnd() * 16) | 0, y = (rnd() * 16) | 0;
      P(ctx, x, y, rnd() < 0.5 ? COL.dirtD : COL.dirtL);
    }
    for (let k = 0; k < 3; k++) { // pedrinhas
      const x = 1 + (rnd() * 13) | 0, y = 1 + (rnd() * 13) | 0;
      P(ctx, x, y, COL.dirtP); P(ctx, x + 1, y, COL.dirtL); P(ctx, x, y + 1, COL.dirtDD);
    }
  }, null));

  // grama com folhinhas
  const grassBase = (ctx, seed, base = COL.grass, L1 = COL.grassL, D1 = COL.grassD) => {
    R(ctx, 0, 0, 16, 16, base);
    const rnd = makeRng(seed);
    for (let k = 0; k < 14; k++) {
      const x = (rnd() * 15) | 0, y = 1 + (rnd() * 14) | 0;
      P(ctx, x, y, D1); P(ctx, x, y - 1, D1);
      if (rnd() < 0.6) { P(ctx, x + 1, y - 1, L1); }
    }
    for (let k = 0; k < 10; k++) P(ctx, (rnd() * 16) | 0, (rnd() * 16) | 0, L1);
  };
  SPR.grass = [0, 1, 2, 3].map(i => sprite(16, 16, ctx => grassBase(ctx, 200 + i), null));
  SPR.plat = [0, 1, 2, 3].map(i => sprite(16, 16, ctx => grassBase(ctx, 300 + i, COL.plat, COL.platL, COL.platD), null));
  SPR.forest = [0, 1, 2, 3].map(i => sprite(16, 16, ctx => grassBase(ctx, 400 + i, COL.forest, COL.forestL, COL.forestD), null));
  // flores no gramado (variante)
  SPR.grassFlower = [0, 1].map(i => sprite(16, 16, ctx => {
    grassBase(ctx, 500 + i);
    const rnd = makeRng(510 + i);
    for (let k = 0; k < 3; k++) {
      const x = 2 + (rnd() * 11) | 0, y = 2 + (rnd() * 11) | 0;
      const c = ['#f4e04d', '#ffffff', '#e86fa4'][(rnd() * 3) | 0];
      P(ctx, x, y - 1, c); P(ctx, x - 1, y, c); P(ctx, x + 1, y, c); P(ctx, x, y + 1, c); P(ctx, x, y, '#f7a531');
    }
  }, null));

  SPR.path = [0, 1, 2, 3].map(i => sprite(16, 16, ctx => {
    R(ctx, 0, 0, 16, 16, COL.path);
    const rnd = makeRng(600 + i);
    for (let k = 0; k < 30; k++) P(ctx, (rnd() * 16) | 0, (rnd() * 16) | 0, rnd() < .5 ? COL.pathD : COL.pathL);
  }, null));

  SPR.cobble = [0, 1].map(i => sprite(16, 16, ctx => {
    R(ctx, 0, 0, 16, 16, COL.cobD);
    const stones = [[1, 1, 6, 4], [8, 1, 7, 4], [1, 6, 4, 4], [6, 6, 5, 4], [12, 6, 3, 4], [1, 11, 7, 4], [9, 11, 6, 4]];
    stones.forEach(([x, y, w, h], k) => {
      const ox = i && k % 2 ? 1 : 0;
      R(ctx, x + ox, y, w - ox, h, COL.cob);
      R(ctx, x + ox, y, w - ox, 1, COL.cobL);
    });
  }, null));

  // grama sobre terra: máscara de bordas (1=N 2=L 4=S 8=O sem grama)
  SPR.grassEdge = [];
  for (let m = 0; m < 16; m++) {
    SPR.grassEdge[m] = [0, 1].map(v => sprite(16, 16, ctx => {
      ctx.drawImage(SPR.dirt[v], 0, 0);
      const [gc, gx] = makeCanvas(16, 16);
      grassBase(gx, 700 + v);
      const rnd = makeRng(800 + m * 7 + v);
      const cut = (x, y) => gx.clearRect(x, y, 1, 1);
      for (let k = 0; k < 16; k++) {
        const a = 1 + ((rnd() * 2.2) | 0);
        if (m & 1) for (let y = 0; y < a; y++) cut(k, y);
        if (m & 4) for (let y = 0; y < a; y++) cut(k, 15 - y);
        if (m & 8) for (let x = 0; x < a; x++) cut(x, k);
        if (m & 2) for (let x = 0; x < a; x++) cut(15 - x, k);
      }
      // linha escura na borda da grama
      const img = gx.getImageData(0, 0, 16, 16).data;
      const solid = (x, y) => x < 0 || y < 0 || x > 15 || y > 15 ? true : img[(y * 16 + x) * 4 + 3] > 0;
      ctx.drawImage(gc, 0, 0);
      for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
        if (!solid(x, y)) continue;
        if (!solid(x, y + 1)) P(ctx, x, y, COL.grassDD);
        else if (!solid(x - 1, y) || !solid(x + 1, y)) P(ctx, x, y, COL.grassD);
        else if (!solid(x, y - 1)) P(ctx, x, y, COL.grassL);
      }
    }, null));
  }

  // terra arada: máscara 1=N 2=L 4=S 8=O ligado a outra arada
  SPR.tilled = { dry: [], wet: [] };
  for (const kind of ['dry', 'wet']) {
    const base = kind === 'dry' ? COL.tilled : COL.wet, Lc = kind === 'dry' ? COL.tilledL : COL.wetL, Dc = kind === 'dry' ? COL.tilledD : COL.wetD;
    for (let m = 0; m < 16; m++) {
      SPR.tilled[kind][m] = sprite(16, 16, ctx => {
        R(ctx, 0, 0, 16, 16, base);
        // sulcos
        for (let y = 2; y < 16; y += 4) { R(ctx, 0, y, 16, 1, Dc); R(ctx, 0, y + 1, 16, 1, Lc); }
        const rnd = makeRng(900 + m);
        for (let k = 0; k < 10; k++) P(ctx, (rnd() * 16) | 0, (rnd() * 16) | 0, Dc);
        // bordas onde não liga
        if (!(m & 1)) { R(ctx, 0, 0, 16, 1, Dc); R(ctx, 0, 1, 16, 1, Lc); }
        if (!(m & 4)) { R(ctx, 0, 15, 16, 1, Dc); R(ctx, 0, 14, 16, 1, base); }
        if (!(m & 8)) R(ctx, 0, 0, 1, 16, Dc);
        if (!(m & 2)) R(ctx, 15, 0, 1, 16, Dc);
        if (!(m & 1) && !(m & 8)) P(ctx, 0, 0, 'rgba(0,0,0,0)');
      }, null);
    }
  }

  // água animada com margens (máscara: lado sem água)
  SPR.water = [];
  for (let f = 0; f < 4; f++) {
    SPR.water[f] = [];
    for (let m = 0; m < 16; m++) {
      SPR.water[f][m] = sprite(16, 16, ctx => {
        R(ctx, 0, 0, 16, 16, COL.water);
        const rnd = makeRng(1000 + f * 31);
        for (let k = 0; k < 5; k++) {
          const x = (rnd() * 14) | 0, y = (rnd() * 15) | 0, w = 2 + ((rnd() * 3) | 0);
          R(ctx, x, y, w, 1, COL.waterL);
          if (rnd() < .4) P(ctx, x + 1, y - 1, COL.foam);
        }
        for (let k = 0; k < 6; k++) P(ctx, (rnd() * 16) | 0, (rnd() * 16) | 0, COL.waterD);
        // margem: barranco de terra + espuma
        if (m & 1) { R(ctx, 0, 0, 16, 3, COL.dirtD); R(ctx, 0, 0, 16, 1, COL.grassD); R(ctx, 0, 3, 16, 1, COL.waterDD); R(ctx, 0, 4, 16, 1, COL.foam); }
        if (m & 8) { R(ctx, 0, 0, 2, 16, COL.dirtD); R(ctx, 2, 0, 1, 16, COL.waterDD); R(ctx, 3, 0, 1, 16, COL.foam); }
        if (m & 2) { R(ctx, 14, 0, 2, 16, COL.dirtD); R(ctx, 13, 0, 1, 16, COL.waterDD); R(ctx, 12, 0, 1, 16, COL.foam); }
        if (m & 4) { R(ctx, 0, 15, 16, 1, COL.dirtD); R(ctx, 0, 14, 16, 1, COL.foam); }
        if ((m & 1) && (m & 8)) R(ctx, 0, 0, 4, 5, COL.dirtD);
        if ((m & 1) && (m & 2)) R(ctx, 12, 0, 4, 5, COL.dirtD);
      }, null);
    }
  }

  // penhasco (face) — topo com grama pendendo
  SPR.cliffTop = [0, 1].map(v => sprite(16, 16, ctx => {
    R(ctx, 0, 0, 16, 16, COL.rock);
    const rnd = makeRng(1100 + v);
    for (let y = 5; y < 16; y += 4) R(ctx, 0, y, 16, 1, COL.rockD);
    for (let k = 0; k < 8; k++) { const x = (rnd() * 15) | 0, y = 4 + (rnd() * 11) | 0; R(ctx, x, y, 2, 1, COL.rockL); }
    R(ctx, 0, 0, 16, 3, COL.plat);
    for (let x = 0; x < 16; x++) { const d = 3 + ((rnd() * 3) | 0); R(ctx, x, 2, 1, d - 2, COL.platD); }
    R(ctx, 0, 0, 16, 1, COL.platL);
  }, null));
  SPR.cliffMid = [0, 1].map(v => sprite(16, 16, ctx => {
    R(ctx, 0, 0, 16, 16, COL.rock);
    const rnd = makeRng(1200 + v);
    for (let y = 1; y < 16; y += 4) R(ctx, 0, y, 16, 1, COL.rockD);
    for (let k = 0; k < 9; k++) { const x = (rnd() * 15) | 0, y = (rnd() * 15) | 0; R(ctx, x, y, 2, 1, COL.rockL); P(ctx, x, y + 1, COL.rockDD); }
    R(ctx, 0, 14, 16, 2, COL.rockDD);
  }, null));
  SPR.cliffSide = sprite(4, 16, ctx => { R(ctx, 0, 0, 4, 16, COL.rockD); R(ctx, 1, 0, 1, 16, COL.rock); R(ctx, 3, 0, 1, 16, COL.rockDD); }, null);
}

// ---------- entulho e objetos pequenos ----------
function buildDebris() {
  SPR.weed = [0, 1, 2].map(v => sprite(16, 16, ctx => {
    const rnd = makeRng(1300 + v);
    const cols = [COL.grassD, COL.grass, COL.grassL];
    for (let k = 0; k < 7; k++) {
      const a = -1.2 + rnd() * 2.4, len = 5 + rnd() * 5;
      const x0 = 8 + (rnd() - .5) * 4, y0 = 14;
      const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
      L(ctx, x0, y0, x1, y1, cols[k % 3]);
      E(ctx, x1, y1, 1.6, 1.2, cols[(k + 1) % 3]);
    }
    if (v === 2) { P(ctx, 6, 5, '#f4e04d'); P(ctx, 10, 6, '#f4e04d'); }
  }));
  SPR.stone = [0, 1].map(v => sprite(16, 16, ctx => {
    const w = v ? 5 : 4.5;
    E(ctx, 8, 11, w, 3.6, '#8f8f88');
    E(ctx, 7.2, 10, w - 1.5, 2.2, '#adada4');
    P(ctx, 6, 9, '#cfcfc6'); P(ctx, 7, 9, '#cfcfc6');
    R(ctx, 5, 13, 6, 1, '#6c6c66');
  }));
  SPR.twig = sprite(16, 16, ctx => {
    L(ctx, 3, 12, 13, 8, COL.woodD); L(ctx, 3, 11, 13, 7, COL.wood);
    L(ctx, 8, 10, 11, 13, COL.wood); L(ctx, 6, 10, 5, 7, COL.woodL);
    P(ctx, 4, 11, COL.woodL); P(ctx, 10, 8, COL.woodL);
  });
  SPR.stump = sprite(16, 16, ctx => {
    R(ctx, 3, 7, 10, 7, COL.woodD);
    R(ctx, 4, 7, 2, 7, COL.wood);
    R(ctx, 9, 8, 1, 6, '#5a361d');
    R(ctx, 2, 13, 2, 2, COL.woodD); R(ctx, 12, 13, 2, 2, COL.woodD);
    E(ctx, 8, 6.5, 5, 2.4, '#d8a465');
    E(ctx, 8, 6.5, 3, 1.4, '#c38e52');
    P(ctx, 8, 6, '#a8743d');
  });
  SPR.boulder = sprite(16, 16, ctx => {
    E(ctx, 8, 9, 7, 6, '#7d7c76');
    E(ctx, 7, 8, 5.5, 4.5, '#9b9a92');
    E(ctx, 6, 6.5, 3, 2, '#b9b8af');
    L(ctx, 9, 5, 11, 9, '#66655f'); L(ctx, 4, 11, 7, 12, '#66655f');
    R(ctx, 3, 14, 10, 1, '#5d5c57');
  });
  SPR.tuft = [0, 1, 2].map(v => sprite(16, 16, ctx => {
    const rnd = makeRng(1400 + v);
    for (let k = 0; k < 9; k++) {
      const x = 2 + rnd() * 12, h = 4 + rnd() * 6, lean = (rnd() - .5) * 4;
      L(ctx, x, 15, x + lean, 15 - h, k % 2 ? COL.grassL : COL.grass);
    }
  }, COL.grassDD));
  SPR.sign = sprite(16, 32, ctx => {
    R(ctx, 7, 18, 2, 13, COL.woodD);
    R(ctx, 1, 12, 14, 8, COL.wood);
    R(ctx, 1, 12, 14, 1, COL.woodL);
    R(ctx, 3, 14, 9, 1, COL.woodD); R(ctx, 3, 16, 7, 1, COL.woodD);
    R(ctx, 1, 19, 14, 1, COL.woodD);
  });
  // cerca
  SPR.fenceH = sprite(16, 32, ctx => {
    R(ctx, 0, 21, 16, 2, COL.woodL); R(ctx, 0, 25, 16, 2, COL.wood);
    R(ctx, 6, 18, 4, 12, COL.wood); R(ctx, 6, 18, 4, 1, COL.woodL); R(ctx, 9, 19, 1, 11, COL.woodD);
  });
  SPR.fenceV = sprite(16, 32, ctx => {
    R(ctx, 6, 14, 4, 16, COL.wood); R(ctx, 6, 14, 4, 1, COL.woodL); R(ctx, 9, 15, 1, 15, COL.woodD);
    R(ctx, 7, 2, 2, 12, COL.woodD);
  });
  SPR.fencePost = sprite(16, 32, ctx => {
    R(ctx, 6, 18, 4, 12, COL.wood); R(ctx, 6, 18, 4, 1, COL.woodL); R(ctx, 9, 19, 1, 11, COL.woodD);
  });
  // vaso de flor (decoração da casa)
  SPR.pot = sprite(16, 16, ctx => {
    R(ctx, 4, 9, 8, 6, '#b75a35'); R(ctx, 3, 8, 10, 2, '#cf7046'); R(ctx, 5, 10, 1, 4, '#d98a5e');
    E(ctx, 8, 5, 4, 3.5, COL.grass); E(ctx, 7, 4, 2, 1.5, COL.grassL);
    P(ctx, 6, 4, '#e8476d'); P(ctx, 10, 5, '#e8476d'); P(ctx, 8, 3, '#f4e04d');
  });
}

// ---------- casa da fazenda (estilo casa de fazenda brasileira) ----------
function buildHouse() {
  // 7 x 6 tiles = 112 x 96
  SPR.house = sprite(112, 96, ctx => {
    const wall = '#f3ead6', wallD = '#d9cbac', wallDD = '#bfae8c';
    const roof = '#c4552e', roofL = '#de7246', roofD = '#953d20', roofDD = '#73301a';
    const blue = '#2f6fb7', blueL = '#4f8fd6', blueD = '#1f4f88';
    // barrado (rodapé) azul
    R(ctx, 6, 50, 100, 42, wall);
    for (let y = 52; y < 90; y += 6) R(ctx, 6, y, 100, 1, wallD); // textura de reboco
    R(ctx, 6, 50, 100, 3, wallDD);
    R(ctx, 6, 84, 100, 8, blue); R(ctx, 6, 84, 100, 1, blueL);
    // telhado colonial
    for (let y = 8; y < 52; y++) {
      const inset = Math.max(0, Math.round((52 - y) * 0.12));
      R(ctx, 2 + inset, y, 108 - inset * 2, 1, roof);
    }
    for (let y = 10; y < 52; y += 5) {
      const inset = Math.max(0, Math.round((52 - y) * 0.12));
      R(ctx, 2 + inset, y, 108 - inset * 2, 1, roofD);
      for (let x = 2 + inset + ((y / 5) % 2 ? 4 : 0); x < 108 - inset; x += 8) {
        R(ctx, x, y - 4, 1, 4, roofD);
        R(ctx, x + 1, y - 4, 3, 1, roofL);
      }
    }
    R(ctx, 8, 6, 96, 3, roofDD); R(ctx, 8, 6, 96, 1, roofL); // cumeeira
    R(ctx, 0, 50, 112, 3, roofDD); // beiral
    // chaminé do fogão a lenha
    R(ctx, 82, 0, 10, 16, '#e7dcc4'); R(ctx, 80, 0, 14, 3, '#9b9a92'); R(ctx, 91, 3, 1, 13, wallDD);
    // varanda: colunas de madeira
    R(ctx, 2, 53, 108, 3, COL.woodD);
    [8, 40, 70, 102].forEach(x => { R(ctx, x, 55, 3, 37, COL.wood); R(ctx, x, 55, 1, 37, COL.woodL); });
    // janelas com batentes azuis
    const win = (x, y) => {
      R(ctx, x - 6, y - 1, 5, 16, blue); R(ctx, x + 13, y - 1, 5, 16, blue); // venezianas
      for (let k = 1; k < 15; k += 2) { R(ctx, x - 6, y - 1 + k, 5, 1, blueD); R(ctx, x + 13, y - 1 + k, 5, 1, blueD); }
      R(ctx, x - 1, y - 2, 14, 18, blueD);
      R(ctx, x, y, 12, 14, '#7fc3ea'); R(ctx, x, y, 12, 5, '#b4e1f6');
      R(ctx, x + 5, y, 2, 14, blueD); R(ctx, x, y + 6, 12, 1, blueD);
      R(ctx, x - 2, y + 14, 16, 2, wallDD);
    };
    win(20, 62); win(82, 62);
    // porta
    R(ctx, 49, 60, 16, 32, '#6b3f22'); R(ctx, 50, 61, 14, 31, '#8a5530');
    R(ctx, 50, 61, 14, 2, '#a86a3d'); R(ctx, 56, 61, 2, 31, '#6b3f22');
    R(ctx, 52, 66, 3, 8, '#a86a3d'); R(ctx, 59, 66, 3, 8, '#a86a3d');
    R(ctx, 60, 77, 2, 2, '#f1c94b');
    R(ctx, 46, 92, 22, 4, '#9b9a92'); // degrau
    R(ctx, 46, 92, 22, 1, '#bdbcb2');
  });
  SPR.houseGlow = sprite(112, 96, ctx => {
    [[20, 62], [82, 62]].forEach(([x, y]) => R(ctx, x, y, 12, 14, '#ffd36b'));
  }, null);

  // estufa abandonada 6 x 5 tiles
  SPR.ruin = sprite(96, 80, ctx => {
    const glass = '#a9d6dc', glassD = '#7fb3bd';
    R(ctx, 4, 60, 88, 18, '#8f8e87');
    for (let x = 4; x < 92; x += 8) R(ctx, x, 60, 1, 18, '#6c6b66');
    R(ctx, 4, 60, 88, 2, '#b2b1a8'); R(ctx, 4, 70, 88, 1, '#6c6b66');
    // armação
    for (let x = 6; x <= 90; x += 14) R(ctx, x, 18, 3, 42, '#7b6a55');
    R(ctx, 6, 16, 87, 3, '#7b6a55');
    for (let y = 22; y < 60; y++) for (let x = 9; x < 90; x++) {
      const broken = hash2(x >> 2, y >> 2, 3) < 0.45 || (x > 50 && y < 40);
      if (!broken && (x - 6) % 14 > 2) P(ctx, x, y, (x + y) % 9 === 0 ? '#e4f6f6' : glass);
    }
    for (let y = 30; y < 60; y += 10) R(ctx, 9, y, 81, 1, glassD);
    // trepadeiras
    const rnd = makeRng(1500);
    for (let k = 0; k < 40; k++) {
      const x = 4 + rnd() * 88, y = 30 + rnd() * 46;
      E(ctx, x, y, 2, 1.5, k % 3 ? COL.grassD : COL.grass);
    }
  });
}
