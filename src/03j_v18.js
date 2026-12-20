// ===================== v18 =====================
// Árvore cortada: o tronco parte no meio e cai; o toco com as raízes fica no lugar.
// Galhos e sementes se espalham pelo chão para o jogador catar.
// Semente que cai sozinha da árvore já nasce como muda (sprite da folha da floresta).
// Rolo de arame com a imagem enviada. A seiva saiu do jogo.
const V18 = {};
function carregarV18() {
  const t = [];
  for (const k in V18_PNG) t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); V18[k] = c; ok(); }; im.onerror = () => ok(); im.src = V18_PNG[k]; }));
  return Promise.all(t);
}
const V19 = {};
function carregarV19() {
  const t = [];
  for (const k in V19_PNG) t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); V19[k] = c; ok(); }; im.onerror = () => ok(); im.src = V19_PNG[k]; }));
  return Promise.all(t);
}
// v20: as 4 fases da muda vêm das peças da imagem enviada (folhinha, broto, arbusto e arvorezinha), iguais para todas as espécies;
// o galho do mato é só o galho da esquerda da imagem, no tamanho original; o galho do corte é o graveto
function aplicarV19() {
  const fases = [V19.est0, V19.est1, V19.est2, V19.est3];
  if (fases.every(Boolean)) for (const kind in SPR.treeYoung) {
    if (!SPR.treeYoung[kind]) continue;
    for (let i = 0; i < 4; i++) { if (kind === 'palmeira' && i >= 2) continue; SPR.treeYoung[kind][i] = fases[i]; }
  }
  if (V19.galho_chao) { SPR.twigVar = [V19.galho_chao]; SPR.twig = V19.galho_chao; }
  if (V19.graveto) { SPR.graveto = V19.graveto; const [c, x] = makeCanvas(V19.graveto.width, V19.graveto.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(V19.graveto, 0, 0); SPR.gravetoEsp = c; }
}
function aplicarV18() {
  if (V18.arame) SPR.icon.arame = V18.arame;
  // fases 0 e 1 de todas as espécies = a mesma muda (a espécie só se descobre com a enxada ou quando cresce)
  if (V18.muda) for (const kind in SPR.treeYoung) {
    if (!SPR.treeYoung[kind]) continue;
    SPR.treeYoung[kind][0] = sprite(16, 32, c => c.drawImage(V18.muda, 8 - (V18.muda.width >> 1), 31 - V18.muda.height), null);
    SPR.treeYoung[kind][1] = SPR.treeYoung[kind][0]; // a fase 1 também é a mesma muda: a espécie só aparece depois
  }
  if (typeof iconCache !== 'undefined') for (const k in iconCache) delete iconCache[k];
  SPR.chaoIco = {};
}

// ---------- corte do tronco: acha o meio do tronco de cada desenho de árvore ----------
const _corte = new WeakMap();
function corteArvore(im) {
  if (_corte.has(im)) return _corte.get(im);
  const w = im.width, h = im.height;
  const d = im.getContext('2d').getImageData(0, 0, w, h).data;
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 100;
  let base = h - 1; while (base > 0 && ![...Array(w).keys()].some(x => op(x, base))) base--;
  // centro do tronco: média das colunas cheias perto do pé
  let sx = 0, n = 0;
  for (let y = base - 8; y <= base - 3; y++) for (let x = 0; x < w; x++) if (op(x, y)) { sx += x; n++; }
  const tc = n ? Math.round(sx / n) : w >> 1;
  // largura de cada linha perto do tronco (até 12 px para cada lado)
  const larg = y => { let c = 0; for (let x = tc - 12; x <= tc + 12; x++) if (op(x, y)) c++; return c; };
  let minL = 99, minY = base;
  for (let y = base - 2; y > base - 40 && y > 4; y--) { const l = larg(y); if (l && l < minL) { minL = l; minY = y; } }
  // a copa começa quando a linha fica bem mais larga que o tronco
  let copa = minY;
  while (copa > 4 && larg(copa - 1) <= minL * 2 + 3) copa--;
  let raiz = minY;
  while (raiz < base - 2 && larg(raiz + 1) <= minL + 3) raiz++;
  let cut = Math.round((copa + raiz) / 2);
  if (!(cut > 6 && cut < base - 4)) cut = base - 12;
  // toco: o pedaço ligado ao tronco, da linha do corte para baixo
  const vis = new Uint8Array(w * h), fila = [];
  for (let x = tc - 3; x <= tc + 3; x++) if (op(x, cut + 1)) { fila.push([x, cut + 1]); vis[(cut + 1) * w + x] = 1; }
  let x0 = w, x1 = 0, y1 = cut;
  while (fila.length) {
    const [x, y] = fila.pop(); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (b > cut && op(a, b) && !vis[b * w + a]) { vis[b * w + a] = 1; fila.push([a, b]); }
  }
  let toco = null;
  if (x1 >= x0) {
    const [c, cx] = makeCanvas(x1 - x0 + 1, y1 - cut);
    const id = cx.createImageData(c.width, c.height);
    for (let y = cut + 1; y <= y1; y++) for (let x = x0; x <= x1; x++) if (vis[y * w + x]) { const s = (y * w + x) * 4, t = ((y - cut - 1) * c.width + (x - x0)) * 4; for (let i = 0; i < 4; i++) id.data[t + i] = d[s + i]; }
    cx.putImageData(id, 0, 0);
    // tampo do corte: uma linha clara de madeira por cima
    for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) { const t = (y * c.width + x) * 4; if (id.data[t + 3] > 100) { cx.fillStyle = '#d8b07a'; cx.fillRect(x, y, 1, 1); break; } }
    toco = { img: c, ox: x0, oy: cut + 1 };
  }
  // v22: parte de baixo da copa (para pendurar a colmeia): última linha bem larga, de cima para baixo
  let maxW = 0; const rowW = [];
  for (let y = 0; y < h; y++) { let a = -1, b = -1; for (let x = 0; x < w; x++) if (op(x, y)) { if (a < 0) a = x; b = x; } rowW[y] = a < 0 ? 0 : b - a + 1; maxW = Math.max(maxW, rowW[y]); }
  let copaBaixo = Math.round(h * 0.55);
  for (let y = 0; y < base - 6; y++) if (rowW[y] >= maxW * 0.55) copaBaixo = y;
  const r = { cut, tc, toco, copa, copaBaixo };
  _corte.set(im, r);
  return r;
}
// toco da árvore cortada (o pé e as raízes da própria árvore)
function tocoDaArvore(o, tx, ty) {
  if (!o.kind || !WILD_TREES[o.kind]) return null;
  const im = treeImg(o.kind, tx, ty); if (!im || !im.getContext) return null;
  const c = corteArvore(im); if (!c.toco) return null;
  return [c.toco.img, tx * 16 + 8 - (im.width >> 1) + c.toco.ox, ty * 16 + 16 - im.height + c.toco.oy];
}
// desenho da árvore caindo: só a parte de cima do corte, girando no ponto do corte
function desenharQueda(ctx, f) {
  const im = treeImg(f.kind, f.x, f.y);
  const c = corteArvore(im);
  const p = Math.min(1, f.t / 0.8);
  const px = f.x * 16 + 8 - (im.width >> 1) + c.tc, py = f.y * 16 + 16 - im.height + c.cut;
  ctx.save(); ctx.globalAlpha = 1 - Math.max(0, (f.t - 0.7) / 0.4);
  ctx.translate(px, py); ctx.rotate(f.dir * p * p * 1.5);
  ctx.drawImage(im, 0, 0, im.width, c.cut + 1, -c.tc, -c.cut, im.width, c.cut + 1);
  ctx.restore();
}

// ---------- itens no chão (galhos e sementes) ----------
function espalharNoChao(tx, ty, dir, kind, sementes, mel = 0) {
  S.chao = S.chao || [];
  const agora = (typeof animT !== 'undefined' ? animT : 0) + 0.75;
  const solta = (id, n, galho) => {
    for (let tent = 0; tent < 8; tent++) {
      const dx = dir * (0.6 + Math.random() * 3.6) + (Math.random() - 0.5) * 1.2, dy = (Math.random() - 0.5) * 2.4;
      const x = (tx + 0.5 + dx) * 16, y = (ty + 0.7 + dy) * 16;
      const gx = Math.floor(x / 16), gy = Math.floor(y / 16);
      const g = W.get(gx, gy);
      if (gx < 1 || gy < 1 || gx >= MW - 1 || gy >= MH - 1 || g === G.WATER || g === G.CLIFF || g === G.FOREST || casaBloqueia(gx, gy) || (W.decorSet && W.decorSet.has(key(gx, gy)))) continue;
      S.chao.push({ id, n, x: Math.round(x), y: Math.round(y), g: galho ? ((Math.random() * 3) | 0) : -1, v: agora, r: Math.random() < .5 ? 1 : -1 });
      return;
    }
    S.chao.push({ id, n, x: tx * 16 + 8 + dir * 12, y: ty * 16 + 12, g: galho ? 0 : -1, v: agora, r: 1 });
  };
  for (let i = 0; i < 8; i++) solta('madeira', 5, true);          // 8 galhos de 5 madeiras = 40
  for (let i = 0; i < sementes; i++) solta(WILD_TREES[kind].seed, 1, false);
  for (let i = 0; i < mel; i++) solta('mel', 1, false); // v22: mel da colmeia
  if (mel > 0) solta('abelha_rainha', 1, false); // v23: a abelha rainha também cai
}
function chaoImg(d) {
  if (d.g >= 0) { if (SPR.graveto) return d.r < 0 && SPR.gravetoEsp ? SPR.gravetoEsp : SPR.graveto; const v = SPR.twigVar || [SPR.twig]; return v[d.g % v.length] || SPR.twig; }
  SPR.chaoIco = SPR.chaoIco || {};
  if (!SPR.chaoIco[d.id]) { const [c, x] = makeCanvas(11, 11); if (SPR.icon[d.id]) x.drawImage(SPR.icon[d.id], 0, 0, 11, 11); SPR.chaoIco[d.id] = c; }
  return SPR.chaoIco[d.id];
}
// o jogador cata o que está perto dos pés (os itens vêm voando até ele)
function atualizarChao(dt) {
  if (!S || !S.chao || !S.chao.length || !UI.started) return;
  const fx = P1.x, fy = P1.y - 4, t = typeof animT !== 'undefined' ? animT : 0;
  let mudou = false;
  for (const d of S.chao) {
    if (d.v > t + 2) d.v = 0; // jogo carregado: aparece já
    if (d.v > t) continue;
    const dx = fx - d.x, dy = fy - d.y, dist = Math.hypot(dx, dy);
    if (dist < 26 && canAdd(d.id, d.n)) {
      if (dist < 7) { gain(d.id, d.n, Math.floor(d.x / 16), Math.floor(d.y / 16)); d.pego = true; mudou = true; SFX.ui && SFX.ui(); continue; }
      const sp = 140 * dt; d.x += dx / dist * sp; d.y += dy / dist * sp;
    }
  }
  if (mudou) { S.chao = S.chao.filter(d => !d.pego); UI.refreshHotbar(); }
}
function itensDoChao(x0, y0, x1, y1) {
  const out = [], t = typeof animT !== 'undefined' ? animT : 0;
  for (const d of S.chao || []) {
    if (d.v > t) continue;
    if (d.x < x0 * 16 - 16 || d.x > x1 * 16 + 32 || d.y < y0 * 16 - 16 || d.y > y1 * 16 + 32) continue;
    const im = chaoImg(d); if (!im) continue;
    const pulo = Math.max(0, 0.35 - (t - d.v)) * 30; // quica ao cair
    out.push({ z: d.y - 3, img: im, x: Math.round(d.x - im.width / 2), y: Math.round(d.y - im.height - pulo) });
  }
  return out;
}
