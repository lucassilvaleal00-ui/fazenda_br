// ===== Fazenda Br v10 — chão e água novos, grama alta, flores, pedras, tocos, galhos, casa e sementes =====
// Usa os "Tiles_novos" e a casa do Gemini (00_sprites_v10.js). As flores da grama alta e os ícones das
// sementes são desenhos originais da skill, nas cores da imagem de referência.

function espelhar(src) { const [c, x] = makeCanvas(src.width, src.height); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c; }
// tira o reflexo azul da água que vinha embaixo das gramíneas da imagem
function semAzul(src) {
  const [c, x] = makeCanvas(src.width, src.height); x.drawImage(src, 0, 0);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i + 1] * 0.8 && d[i + 2] > d[i] + 40) d[i + 3] = 0;
  x.putImageData(im, 0, 0); return c;
}

// cores das flores (inspiradas na imagem de referência): pétala escura, pétala clara, miolo
const FLOR_CORES = [
  ['#c8407a', '#f47aa8', '#ffe27a'],   // rosa
  ['#7a2f9e', '#b86ad0', '#f2d6ff'],   // roxa
  ['#9d95c8', '#f1eeff', '#ffd95a'],   // branca
  ['#3a62c4', '#86aaf4', '#fff3a8']    // azul
];

function aplicarV10() {
  if (!V10.grama || !V10.terra || !SPR.tex) return;
  // --- chão: grama e terra novas (a areia da estrada continua) ---
  SPR.tex.grama = V10.grama; SPR.tex.terra = V10.terra; SPR.tex.mata = tingir(V10.grama, '#173a12', .32);
  for (const k in _padroes) delete _padroes[k];
  SPR.texCor = { grama: extremos(V10.grama), mata: extremos(SPR.tex.mata), terra: extremos(V10.terra) };
  SPR.decorGrama = [...(V10.florzinha || []), ...(V10.florzinha || []), ...(V9.tufo || []), ...(V9.trevo || [])];
  if (V10.pedra) SPR.decorTerra = [...(V9.pedrinha || []), V10.pedra[3]];
  // --- água nova com margem de barranco ---
  buildAguaV10();
  SPR.vitoria = V10.vitoria || SPR.vitoria;
  SPR.pedraAgua = V10.pedra_agua || [];
  // --- pedras, rochedos, tocos, tora oca e galhos grandes ---
  if (V10.pedra) SPR.stone = [...SPR.stone, ...V10.pedra];
  if (V10.rochedo) SPR.pedrao = [...(SPR.pedrao || []), ...V10.rochedo];
  SPR.toraVar = [SPR.tora, V10.tora_oca].filter(Boolean);
  SPR.tocoGrande = V10.toco_grande; SPR.tocoPequeno = V10.toco_pequeno;
  if (V10.galho) SPR.twigVar = V10.galho;
  // --- casa nova ---
  if (V10.casa) { SPR.house = V10.casa; SPR.houseGlow = V10.casa_luz; }
  // --- grama alta e flores ---
  const g = (V10.graminea || []).map(semAzul);
  SPR.capimAlto = g.flatMap(c => [c, espelhar(c)]);
  SPR.florAlta = FLOR_CORES.map((cor, ci) => g.flatMap((base, bi) => { const f = comFlores(base, cor, 31 + ci * 7 + bi); return [f, espelhar(f)]; }));
  SPR.beira = [...(V10.taboa || []), ...g];
  // --- mudas e sementes de cada espécie ---
  for (const kind in WILD_TREES) {
    if (!SPR.treeYoung[kind]) SPR.treeYoung[kind] = SPR.treeYoung.jatoba.slice();
    if (MUDAS_IMG[kind]) MUDAS_IMG[kind].forEach((c, i) => { if (c) SPR.treeYoung[kind][i + 1] = c; });
    SPR.icon[WILD_TREES[kind].seed] = sementeIcone(kind);
  }
}

function comFlores(base, cor, seed) {
  const [c, x] = makeCanvas(base.width, base.height + 3); x.drawImage(base, 0, 3);
  const d = x.getImageData(0, 0, c.width, c.height).data;
  const topo = col => { for (let y = 0; y < c.height; y++) if (d[(y * c.width + col) * 4 + 3] > 0) return y; return -1; };
  const rnd = makeRng(seed);
  const cols = []; for (let col = 2; col < c.width - 2; col += 3) { const t = topo(col); if (t >= 0) cols.push([col, t]); }
  cols.sort((a, b) => a[1] - b[1]);
  const usar = cols.slice(0, 7).filter(() => rnd() < 0.75).slice(0, 4);
  for (const [cx, ty] of usar) {
    const y = Math.max(1, ty + ((rnd() * 2) | 0));
    P(x, cx, y - 1, cor[1]); P(x, cx - 1, y, cor[1]); P(x, cx + 1, y, cor[0]); P(x, cx, y + 1, cor[0]);
    P(x, cx, y, cor[2]);
  }
  return c;
}

// ícones das sementes: cada espécie com a sua
function sementeIcone(kind) {
  return sprite(16, 16, c => {
    const casca = rp('#2a1a12', '#4a2e1c', '#6b4429', '#8e5f3a', '#b07e52');
    if (kind === 'brauna') { leaf(c, 2, 11, -0.55, 12, 2.6, rp('#1a1210', '#2b1d16', '#3c2a1f', '#56402f', '#6f5541')); P(c, 6, 9, '#6f5541'); P(c, 9, 7, '#6f5541'); }
    else if (kind === 'angico') { for (let i = 0; i < 4; i++) blob(c, 4 + i * 2.6, 11 - i * 2, 1.9, 1.6, rp('#3a1a10', '#5a2a18', '#7a3c22', '#9a5230', '#b8683e'), false); R(c, 3, 12, 2, 1, '#5a2a18'); }
    else if (kind === 'craibeira') { leaf(c, 2, 8, 0, 12, 3, rp('#8a8068', '#b0a688', '#d6ceb0', '#ece6cc', '#faf6e6')); blob(c, 8, 8, 1.8, 1.4, casca, false); }
    else if (kind === 'jurema') { for (const [x, y] of [[5, 6], [9, 5], [7, 9], [11, 9], [6, 12]]) blob(c, x, y, 1.6, 1.4, rp('#1a120c', '#2e2016', '#463020', '#5e4430', '#7a5a42'), false); }
    else if (kind === 'mogno') { leaf(c, 4, 13, -1.0, 11, 3.2, rp('#4a1c10', '#6e2c18', '#924024', '#b25a34', '#cc7a4c')); blob(c, 5, 12, 2.2, 1.8, casca, false); }
    else if (kind === 'seringueira') { blob(c, 8, 8, 4.6, 3.4, rp('#5a5650', '#7a756c', '#9c968a', '#bab4a6', '#d4cfc2')); for (const [x, y] of [[6, 7], [9, 6], [10, 9], [7, 10]]) P(c, x, y, '#4a3020'); }
    else { blob(c, 8, 9, 3.6, 4, RP2.barkPalm); P(c, 7, 6, RP2.barkPalm.dd); }
  });
}

// água: textura nova, brilhos que correm devagar, margem de barranco marrom e linha clara como nos tiles
function buildAguaV10() {
  if (!V10.agua) return;
  const t = V10.agua, rim = '#6b4a2e', rim2 = '#8c6340', linha = '#bfe8f4', sombra = '#3f7aa6';
  SPR.water = [];
  for (let f = 0; f < 4; f++) {
    SPR.water[f] = [];
    for (let m = 0; m < 16; m++) SPR.water[f][m] = sprite(16, 16, c => {
      const o = f * 2; c.drawImage(t, -o, 0); c.drawImage(t, 32 - o, 0);
      if (m & 1) { R(c, 0, 0, 16, 2, rim); R(c, 0, 2, 16, 1, rim2); R(c, 0, 3, 16, 1, sombra); R(c, 0, 4, 16, 1, linha); }
      if (m & 8) { R(c, 0, 0, 2, 16, rim); R(c, 2, 0, 1, 16, linha); }
      if (m & 2) { R(c, 14, 0, 2, 16, rim); R(c, 13, 0, 1, 16, linha); }
      if (m & 4) { R(c, 0, 13, 16, 1, linha); R(c, 0, 14, 16, 2, rim); }
    }, null);
  }
}

// ---------- grama alta e flores: tufos desenhados um a um pela profundidade ----------
// o jogador passa por dentro: os tufos que ficam à frente dos pés dele são desenhados por cima
const MATO_POS = { 1: [[8, 12]], 2: [[5, 8], [11, 14]], 3: [[4, 6], [12, 9], [7, 15]], 4: [[4, 5], [12, 7], [5, 12], [11, 15]] };
function matoItens(o, tx, ty, k) {
  const n = Math.max(1, Math.min(4, o.n || 4)), out = [];
  const lista = o.t === 'flor' ? SPR.florAlta[(o.c || 0) % SPR.florAlta.length] : SPR.capimAlto;
  if (!lista || !lista.length) return out;
  MATO_POS[n].forEach(([px, py], i) => {
    const h = hashTile(tx * 4 + i, ty * 3 + i);
    const im = lista[h % lista.length];
    out.push({ z: ty * 16 + py, img: im, x: tx * 16 + px - (im.width >> 1), y: ty * 16 + py + 2 - im.height, k, mato: true, ph: (h % 628) / 100 });
  });
  return out;
}
// taboas e gramíneas na beira da água (enfeite que o jogador atravessa)
function beiraItens(b) {
  const im = SPR.beira[b.v % SPR.beira.length];
  // dentro da água, puxada para o lado da margem
  const ox = (b.dx || 0) * 4, oy = (b.dy || 0) * 3;
  return { z: b.y * 16 + 13 + oy, img: im, x: b.x * 16 + 8 + ox - (im.width >> 1), y: b.y * 16 + 15 + oy - im.height, k: 'b' + b.x + ',' + b.y, mato: true, ph: (b.x * 7 + b.y) % 6 };
}

// ---------- portão da estrada aberto: cada folha na sua profundidade (não cobre o jogador) ----------
function portaoItens(o, tx, ty, k) {
  if (o.d === 'v' && portaoAberto(o, tx, ty)) {
    const fer = o.m === 'ferro', s = fer ? V9.cerca_ferro : V9.cerca_madeira, f = (fer ? V9.folha_ferro : V9.folha_mad)[1], hh = s.height;
    const folha = sprite(8 + f.width, hh, c => { c.drawImage(s, 0, 0, 8, hh, 0, 0, 8, hh); c.drawImage(f, 8, hh - f.height); }, null);
    const xr = tx * 16 + 8 - folha.width;
    return [
      { z: ty * 16 - 1, img: folha, x: xr, y: ty * 16 - hh, k },
      { z: (ty + 3) * 16 - 1, img: folha, x: xr, y: (ty + 3) * 16 - hh, k }
    ];
  }
  const im = portaoSprite(o, tx, ty);
  return o.d === 'v' ? [{ z: (ty + 1) * 16 + 15, img: im, x: tx * 16 - 16, y: ty * 16 - 32, k }] : [{ z: ty * 16 + 15, img: im, x: tx * 16, y: ty * 16 - 16, k }];
}
