// ===== Fazenda Br — desenho na tela =====
let canvas, ctx, zoom = 3, dpr = 1, viewW = 0, viewH = 0;
// zoom: quantos quadrados cabem no lado menor da tela (de 5 = bem perto até 22 = bem longe)
const ZOOM_TILES = [5, 6, 8, 10, 12, 15, 18, 22];
let zoomLevel = 3;
try { const z = parseInt(localStorage.getItem('fazendabr_zoom2')); if (z >= 0 && z < ZOOM_TILES.length) zoomLevel = z; } catch (e) { }
function setZoomAbs(i) {
  i = clamp(i, 0, ZOOM_TILES.length - 1); if (i === zoomLevel) return;
  zoomLevel = i; try { localStorage.setItem('fazendabr_zoom2', zoomLevel); } catch (e) { } resize();
  if (typeof UI !== 'undefined' && UI.refreshZoom) UI.refreshZoom();
}
function setZoom(d) { setZoomAbs(zoomLevel + d); }
const cam = { x: 0, y: 0 };
let groundCanvas = null, animT = 0;

function initCanvas() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  resize();
  window.addEventListener('resize', resize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
}
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = window.innerWidth, h = window.innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
  // escala inteira em pixels reais; o zoom escolhe quantos blocos cabem no lado menor da tela
  const tiles = ZOOM_TILES[zoomLevel];
  zoom = Math.max(2, Math.floor(Math.min(w, h) * dpr / (16 * tiles))) / dpr;
  viewW = canvas.width / (zoom * dpr); viewH = canvas.height / (zoom * dpr);
}

function groundSprite(x, y) {
  const g = W.get(x, y), v = (hash2(x, y, 1) * 4) | 0;
  switch (g) {
    case G.DIRT: return SPR.dirt[v];
    case G.GRASS: {
      const notG = (a, b) => { const n = W.get(a, b); return n !== G.GRASS && n !== G.YARD && n !== G.PLAT && n !== G.FOREST; };
      const m = (notG(x, y - 1) ? 1 : 0) | (notG(x + 1, y) ? 2 : 0) | (notG(x, y + 1) ? 4 : 0) | (notG(x - 1, y) ? 8 : 0);
      return m ? SPR.grassEdge[m][v & 1] : (hash2(x, y, 5) < .06 ? SPR.grassFlower[v & 1] : SPR.grass[v]);
    }
    case G.YARD: return hash2(x, y, 6) < .08 ? SPR.grassFlower[v & 1] : SPR.grass[v];
    case G.PATH: return SPR.path[v];
    case G.COBBLE: return SPR.cobble[v & 1];
    case G.PLAT: return SPR.plat[v];
    case G.FOREST: return SPR.forest[v];
    case G.CLIFF: return W.get(x, y - 1) === G.CLIFF ? SPR.cliffMid[v & 1] : SPR.cliffTop[v & 1];
    case G.WATER: return null;
    case G.ROAD: return (x === ROAD.x0 + 1 || x === ROAD.x1 - 1) ? SPR.roadTrack : SPR.road[v];
    case G.BRIDGE: return x === ROAD.x0 ? SPR.bridge.l : x === ROAD.x1 ? SPR.bridge.r : SPR.bridge.m;
  }
  return SPR.dirt[0];
}
function buildGroundCanvas() {
  const [c, g] = makeCanvas(MW * 16, MH * 16);
  if (SPR.tex) { // v9: chão das imagens do usuário
    const [tmp, tx] = makeCanvas(16, 16);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) drawGroundV9(g, tmp, tx, x, y);
    if (typeof manchasChao === 'function') manchasChao(g);
    groundCanvas = c; return;
  }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const s = groundSprite(x, y);
    if (s) g.drawImage(s, x * 16, y * 16);
    else g.drawImage(SPR.dirt[0], x * 16, y * 16);
    // lateral do planalto
    if (W.get(x, y) === G.PLAT) {
      const r = W.get(x + 1, y), l = W.get(x - 1, y);
      if (r !== G.PLAT && r !== G.FOREST && r !== G.CLIFF) g.drawImage(SPR.cliffSide, x * 16 + 12, y * 16);
      if (l !== G.PLAT && l !== G.FOREST && l !== G.CLIFF) g.drawImage(SPR.cliffSide, x * 16, y * 16);
    }
  }
  groundCanvas = c;
}
function waterMask(x, y) {
  const n = (a, b) => W.get(a, b) !== G.WATER;
  return (n(x, y - 1) ? 1 : 0) | (n(x + 1, y) ? 2 : 0) | (n(x, y + 1) ? 4 : 0) | (n(x - 1, y) ? 8 : 0);
}
function soilMask(x, y) {
  const s = (a, b) => S.soil.has(key(a, b));
  return (s(x, y - 1) ? 1 : 0) | (s(x + 1, y) ? 2 : 0) | (s(x, y + 1) ? 4 : 0) | (s(x - 1, y) ? 8 : 0);
}

function objSprite(o, tx, ty) {
  const X = tx * 16, Y = ty * 16;
  switch (o.t) {
    case 'weed': return [SPR.weed[(o.v || 0) % SPR.weed.length], X, Y];
    case 'stone': { const im = SPR.stone[(o.v || 0) % SPR.stone.length]; return [im, X + 8 - (im.width >> 1), Y + 16 - im.height]; }
    case 'twig': { const im = SPR.twigVar ? SPR.twigVar[hashTile(tx, ty) % SPR.twigVar.length] : SPR.twig; return [im, X + 8 - (im.width >> 1), Y + 16 - im.height]; }
    case 'stump': case 'treestump': {
      if (o.t === 'treestump') { const t = tocoDaArvore(o, tx, ty); if (t) return t; }
      // tocos dos tiles novos: o toco grande fica onde a árvore foi cortada; no mato, grande ou pequeno
      const im = SPR.tocoGrande ? (o.t === 'treestump' || hashTile(tx, ty) % 3 === 0 ? SPR.tocoGrande : SPR.tocoPequeno) : stumpImg(o, X / 16, Y / 16);
      return [im, X + 8 - (im.width >> 1), Y + 17 - im.height];
    }
    case 'boulder': return [SPR.boulder, X, Y];
    case 'tuft': { const im = SPR.tuftN[Math.min(4, o.n || 4)][o.v || 0]; return [im, X + 8 - (im.width >> 1), Y + 16 - im.height]; }
    case 'arbusto': { const im = o.stage >= 4 ? bushImg(0, 0, o.v) : SPR.bushStage ? SPR.bushStage[o.stage - 1] : SPR.bush; return [im, X + 8 - (im.width >> 1), Y + 16 - im.height]; }
    case 'cogumelo': { const im = SPR.cogumelo ? SPR.cogumelo[o.c ? 1 : 0] : SPR.stump; return [im, X + 8 - (im.width >> 1), Y + 15 - im.height]; }
    case 'quebrada': { const im = SPR.quebrada || SPR.stump; return [im, X + 16 - (im.width >> 1), Y + 48 - im.height]; }
    case 'pot': return null;
    case 'poco': return [SPR.poco, X + 16 - (SPR.poco.width >> 1), Y + 33 - SPR.poco.height];
    case 'portao': { const im = portaoSprite(o, tx, ty); return o.d === 'v' ? [im, X - 16, Y - 32] : [im, X, Y - 16]; }
    case 'parte': return null;
    case 'tocao': return [SPR.tocao || SPR.stump, X, Y];
    case 'tora': { const im = SPR.toraVar ? SPR.toraVar[hashTile(tx, ty) % SPR.toraVar.length] : SPR.tora || SPR.stump; return [im, X + 16 - (im.width >> 1), Y + 32 - im.height]; }
    case 'pedrao': { const im = SPR.pedrao ? SPR.pedrao[(o.v || 0) % SPR.pedrao.length] : SPR.boulder; return [im, X + 16 - (im.width >> 1), Y + 32 - im.height]; }
    case 'leite': return SPR.suporte5 ? [SPR.suporte5[Math.min(5, o.n || 0)], X, Y + 16 - 34] : [SPR.suporteN[Math.min(6, o.n || 0)], X, Y + 16 - 24];
    case 'cadeira': return SPR.cadeira ? [SPR.cadeira, X + 1, Y - 10] : null;
    case 'caixa_abelhas': return caixaSprite(o, tx, ty);
    case 'caixote': return [SPR.caixote, X + 8 - (SPR.caixote.width >> 1), Y + 16 - SPR.caixote.height];
    case 'portinha': return [portinhaSprite(o, tx, ty), X, Y - 16];
    case 'sign': return [SPR.sign, X, Y - 16];
    case 'fence': return [cercaSprite(o, tx, ty), X, Y - 16];
    case 'tree': { if (o.stage < 4) { const im = (SPR.treeYoung[o.kind] || SPR.treeYoung.jatoba)[o.stage]; return [im, X + 8 - (im.width >> 1), Y + 16 - im.height, o.stage === 3 && im.height > 40]; } const im = treeImg(o.kind, X / 16, Y / 16); return [im, X + 8 - (im.width >> 1), Y + 16 - im.height, true]; }
    case 'ftree': {
      if (o.age >= 28) return [SPR.tree[o.kind], X - 16, Y + 16 - 80, true];
      const st = o.age < 7 ? 1 : o.age < 14 ? 2 : 3;
      return [SPR.treeYoung[o.kind][st], X, Y - 16];
    }
  }
  return null;
}

function render(dt) {
  animT += dt;
  const sc = zoom * dpr;
  // câmera segue o jogador
  cam.x = clamp(P1.x - viewW / 2, 0, MW * 16 - viewW);
  const uiOff = UI.started ? 36 / zoom : 0; // a barra de itens cobre um pedaço de baixo da tela
  cam.y = clamp(P1.y - 16 + uiOff - viewH / 2, 0, MH * 16 - viewH);
  if (MW * 16 < viewW) cam.x = (MW * 16 - viewW) / 2;
  const cx = Math.round(cam.x * sc) / sc, cy = Math.round(cam.y * sc) / sc;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#22501e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(sc, 0, 0, sc, -cx * sc, -cy * sc);
  ctx.imageSmoothingEnabled = false;

  const x0 = Math.max(0, Math.floor(cam.x / 16) - 1), y0 = Math.max(0, Math.floor(cam.y / 16) - 1);
  const x1 = Math.min(MW - 1, Math.ceil((cam.x + viewW) / 16) + 1), y1 = Math.min(MH - 1, Math.ceil((cam.y + viewH) / 16) + 6);

  // chão
  ctx.drawImage(groundCanvas, x0 * 16, y0 * 16, (x1 - x0 + 1) * 16, (y1 - y0 + 1) * 16, x0 * 16, y0 * 16, (x1 - x0 + 1) * 16, (y1 - y0 + 1) * 16);
  const wf = Math.floor(animT * 2.2) % 4;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (W.get(x, y) === G.WATER) {
      const wm = waterMask(x, y);
      ctx.drawImage(V10.agua ? aguaTile((wf + ((x + y) & 1)) % 4, wm, aguaDiag(x, y), hashTile(x, y) & 3) : SPR.water[(wf + ((x + y) & 1)) % 4][wm], x * 16, y * 16);
      if (SPR.pedraAgua && SPR.pedraAgua.length && hash2(x, y, 25) < 0.025) { const im = SPR.pedraAgua[(hash2(x, y, 26) * SPR.pedraAgua.length) | 0]; ctx.drawImage(im, x * 16 + 8 - (im.width >> 1), y * 16 + 10 - (im.height >> 1)); }
      else if (SPR.vitoria && SPR.vitoria.length && hash2(x, y, 21) < (wm ? 0.09 : 0.04)) { const im = SPR.vitoria[(hash2(x, y, 22) * SPR.vitoria.length) | 0]; ctx.drawImage(im, x * 16 + 2 + ((hash2(x, y, 23) * 6) | 0), y * 16 + 2 + ((hash2(x, y, 24) * 6) | 0)); }
    }
    const s = S.soil.get(key(x, y));
    if (s) ctx.drawImage(SPR.tilled[s.wet ? 'wet' : 'dry'][soilMask(x, y)], x * 16, y * 16);
  }

  // alvo
  if (!UI.modalOpen() && UI.started) {
    const [tx, ty] = targetTile();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1;
    ctx.strokeRect(tx * 16 + .5, ty * 16 + .5, 15, 15);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(tx * 16, ty * 16, 16, 16);
  }

  // marca do toque
  if (W.tapMark) {
    W.tapMark.t += dt;
    const m = W.tapMark, a = Math.max(0, 1 - m.t / 0.6);
    if (a <= 0) W.tapMark = null;
    else { ctx.strokeStyle = `rgba(255,246,216,${a})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(m.x * 16 + 8, m.y * 16 + 9, 5 + m.t * 6, 3 + m.t * 3, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  // caminho sendo seguido
  if (PATH) {
    ctx.fillStyle = 'rgba(255,246,216,0.5)';
    for (let i = PATH.i; i < PATH.steps.length; i++) { const [sx, sy] = PATH.steps[i]; ctx.fillRect(sx * 16 + 7, sy * 16 + 8, 2, 2); }
  }

  // lista de coisas para desenhar em ordem de profundidade
  const list = [];
  for (let y = y0 - 1; y <= y1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    const k = key(x, y);
    const o = S.objs.get(k);
    if (o) {
      if ((o.t === 'tuft' || o.t === 'flor') && SPR.capimAlto) { list.push(...matoItens(o, x, y, k)); continue; }
      if (o.t === 'portao' && SPR.cercaOk) { list.push(...portaoItens(o, x, y, k)); continue; }
      const sp = objSprite(o, x, y);
      if (o.colmeia && o.t === 'tree' && o.stage >= 4) { const h = colmeiaSprite(o, x, y); if (h) list.push({ z: y * 16 + 15.5, img: h[0], x: h[1], y: h[2] }); } // v22
      if (sp) list.push({ z: y * 16 + 15 + (o.t === 'tuft' ? -8 : 0) + (o.t === 'tocao' || o.t === 'tora' || o.t === 'pedrao' || o.t === 'poco' ? 16 : o.t === 'quebrada' ? 32 : 0) + 0, img: sp[0], x: sp[1], y: sp[2], big: sp[3], k, o, tx: x, ty: y });
    }
    const s = S.soil.get(k);
    if (s && s.crop) list.push({ z: y * 16 + 14, img: SPR.crop[s.crop.id][cropStage(s.crop.id, s.crop.days)], x: x * 16, y: y * 16 - 16, k });
  }
  for (const d of W.decor) {
    if (d.x < x0 - 2 || d.x > x1 + 2 || d.y < y0 || d.y > y1 + 4) continue;
    if (d.bush) { const im = bushImg(d.x, d.y); list.push({ z: d.y * 16 + 15, img: im, x: d.x * 16 + 8 - (im.width >> 1), y: d.y * 16 + 18 - im.height, bush: true }); }
    else { const im = treeImg(d.kind, d.x, d.y); list.push({ z: d.y * 16 + 15, img: im, x: d.x * 16 + 8 - (im.width >> 1), y: d.y * 16 + 16 - im.height, big: true }); }
  }
  // taboas e gramíneas na beira da água
  if (W.beira && SPR.beira) for (const b of W.beira) {
    if (b.x < x0 - 1 || b.x > x1 + 1 || b.y < y0 || b.y > y1 + 2) continue;
    const kb = key(b.x, b.y); if (S.objs.has(kb) || S.soil.has(kb)) continue;
    list.push(beiraItens(b));
  }
  list.push({ z: (HOUSE.y + 7) * 16, img: SPR.house, x: HOUSE.x * 16, y: HOUSE.y * 16, house: true });
  for (const v of W.vehicles || []) list.push({ z: v.y + v.img.height, img: v.img, x: v.x, y: v.y });
  if (S.chao && S.chao.length) list.push(...itensDoChao(x0, y0, x1, y1));
  if (W.aves && W.aves.length) list.push(...avesNoMundo());
  if (UI.started) list.push({ z: P1.sentado ? CADEIRA.y * 16 + 16 : P1.y, player: true });
  list.sort((a, b) => a.z - b.z);

  const pr = { x: P1.x - 8, y: P1.y - 31, w: 16, h: 32 };
  for (const d of list) {
    if (d.player) { drawPlayer(); continue; }
    let ox = 0, rot = 0;
    const sh = d.k && W.shakes.get(d.k);
    if (d.mato) { if (sh) rot = Math.sin(animT * 18 + d.ph) * Math.min(1, sh) * 0.35; else ox = Math.round(Math.sin(animT * 1.3 + d.ph) * 0.7); } // balança ao passar; brisa leve
    else if (sh) { rot = Math.sin(animT * 40) * sh * (d.big ? 0.12 : 0.2); }
    let alpha = 1;
    if (d.big && d.z > P1.y && pr.x + pr.w > d.x + 6 && pr.x < d.x + d.img.width - 6 && pr.y < d.y + d.img.height - 22 && pr.y + pr.h > d.y + 4) alpha = 0.45;
    if ((d.o && d.o.t === 'arbusto') || d.bush) sombraArbusto(ctx, d);
    if (d.big) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(d.x + d.img.width / 2, d.y + d.img.height - 2, 13, 3.5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = alpha;
    if (rot) {
      ctx.save(); ctx.translate(d.x + d.img.width / 2, d.y + d.img.height); ctx.rotate(rot);
      ctx.drawImage(d.img, -d.img.width / 2, -d.img.height);
      if (d.o && d.o.cocos) cocosNoPe(ctx, d.o, d.tx, d.ty, -d.img.width / 2, -d.img.height);
      ctx.restore();
    } else if (d.big && typeof balancoArvore === 'function') { // v11: árvores balançam com o vento (a base fica parada)
      ctx.save(); ctx.translate(d.x + d.img.width / 2, d.y + d.img.height); ctx.transform(1, 0, balancoArvore(d), 1, 0, 0);
      ctx.drawImage(d.img, -d.img.width / 2, -d.img.height);
      if (d.o && d.o.cocos) cocosNoPe(ctx, d.o, d.tx, d.ty, -d.img.width / 2, -d.img.height);
      ctx.restore();
    } else { ctx.drawImage(d.img, d.x + ox, d.y); if (d.o && d.o.t === 'arbusto' && d.o.frutos) bagasNoArbusto(ctx, d); }
    if (d.o && d.o.t === 'ftree' && d.o.age >= 28 && d.o.fruit > 0) ctx.drawImage(SPR.treeFruit[d.o.kind][d.o.fruit - 1], d.x, d.y);
    ctx.globalAlpha = 1;
  }
  // árvores caindo
  for (const f of W.falling) {
    if (!f.ftree && WILD_TREES[f.kind]) { desenharQueda(ctx, f); continue; } // v18: cai do meio do tronco, o toco fica
    const p = Math.min(1, f.t / 0.8);
    ctx.save(); ctx.globalAlpha = 1 - Math.max(0, (f.t - 0.7) / 0.4);
    ctx.translate(f.x * 16 + 8, f.y * 16 + 14); ctx.rotate(f.dir * p * p * 1.5);
    { const im = f.ftree ? SPR.tree[f.kind] : treeImg(f.kind, f.x, f.y); ctx.drawImage(im, -im.width / 2, -im.height + 4); } ctx.restore();
  }
  // borboletas
  if (typeof desenharBorboletas === 'function') desenharBorboletas(ctx);
  desenharAves(ctx);
  desenharAbelhas(ctx);
  desenharMelPronto(ctx);
  desenharSetinhas(ctx);
  // sementes e cocos caindo
  if (typeof desenharCaindo === 'function') desenharCaindo(ctx);
  // poeira levantada pelos pneus
  for (const p of W.poeira || []) { const a = 0.5 * (1 - p.t / p.life); ctx.fillStyle = `rgba(232,208,160,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
  // partículas
  for (const e of W.effects) { ctx.fillStyle = e.c; ctx.fillRect(Math.round(e.x), Math.round(e.y), e.s, e.s); }

  // pôr do sol, noite, nuvens e chuva (v12)
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const clima = desenharClima(ctx, dt);
  const night = clima.nt, rain = clima.cf > 0;
  { // faróis e lanternas dos carros quando escurece
    const luz = Math.max(night, nuvens() * 0.7);
    if (luz > 0.1) { ctx.setTransform(sc, 0, 0, sc, -cx * sc, -cy * sc); luzesCarros(ctx, Math.min(1, luz * 1.3)); ctx.setTransform(1, 0, 0, 1, 0, 0); }
  }
  if (night > 0.2) { // janelas acesas
    ctx.setTransform(sc, 0, 0, sc, -cx * sc, -cy * sc);
    ctx.globalAlpha = Math.min(1, night * 1.2);
    ctx.drawImage(SPR.houseGlow, HOUSE.x * 16, HOUSE.y * 16);
    const gx = (HOUSE.doorX - HOUSE.x) * 16 + HOUSE.x * 16 + 8, gy = HOUSE.y * 16 + HOUSE.h * 16 - 36;
    const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, 80);
    g.addColorStop(0, 'rgba(255,200,110,0.28)'); g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.fillRect(gx - 90, gy - 90, 180, 180);
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (rain) { drawRain(clima.cf); desenharRaio(ctx, dt, clima.cf); }
  // textos flutuantes
  ctx.setTransform(sc, 0, 0, sc, -cx * sc, -cy * sc);
  for (const t of W.texts) {
    const y = t.y - 12 - t.t * 14;
    ctx.globalAlpha = Math.min(1, (1.3 - t.t) * 2);
    if (t.icon && SPR.icon[t.icon]) ctx.drawImage(SPR.icon[t.icon], t.x - 8, y - 14);
    ctx.font = '8px VT323, monospace'; ctx.textAlign = 'center';
    ctx.fillStyle = '#2a1a12'; ctx.fillText(t.text, t.x + .5, y + 9.5);
    ctx.fillStyle = '#fff6d8'; ctx.fillText(t.text, t.x, y + 9);
  }
  ctx.globalAlpha = 1;
}


const rainDrops = Array.from({ length: 260 }, () => [Math.random(), Math.random(), .6 + Math.random() * .4]);
function drawRain(forca = 1) {
  ctx.strokeStyle = 'rgba(190,215,255,0.55)'; ctx.lineWidth = Math.max(1, dpr);
  ctx.beginPath();
  const w = canvas.width, h = canvas.height, len = 14 * dpr;
  const n = Math.round(rainDrops.length * forca);
  for (let i = 0; i < n; i++) {
    const d = rainDrops[i];
    const y = ((d[1] + animT * 1.3 * d[2]) % 1) * (h + len) - len;
    const x = ((d[0] - animT * 0.25 * d[2]) % 1 + 1) % 1 * w;
    ctx.moveTo(x, y); ctx.lineTo(x - len * .35, y + len);
  }
  ctx.stroke();
}

function drawPlayer() {
  const a = P1.anim;
  if (P1.sentado) { desenharSentado(ctx); return; }
  // sombra
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.ellipse(P1.x, P1.y - 1, 5, 2, 0, 0, Math.PI * 2); ctx.fill();
  const frame = a ? (a.t < a.dur * .5 ? 1 : 0) : P1.frame;
  const img = (vestido() && SPR.playerApi ? SPR.playerApi : SPR.player)[P1.dir][frame];
  const px = Math.round(P1.x - 8), py = Math.round(P1.y - 31);
  const toolBehind = a && a.tool && P1.dir === 'up';
  if (toolBehind) drawToolSwing(a);
  desenharCarga(ctx, false);
  ctx.drawImage(img, px, py);
  desenharCarga(ctx, true);
  if (a && a.tool && !toolBehind) drawToolSwing(a);
}
function drawToolSwing(a) {
  const icon = SPR.icon[a.tool]; if (!icon) return;
  const p = Math.min(1, a.t / (a.dur * 0.6));
  const hx = P1.x, hy = P1.y - 14;
  ctx.save();
  if (ITEMS[a.tool].tool === 'can') {
    const off = { down: [0, 6], up: [0, -8], left: [-9, 0], right: [9, 0] }[P1.dir];
    ctx.translate(hx + off[0], hy + off[1]);
    ctx.rotate((P1.dir === 'left' ? -1 : 1) * 0.5 * p);
    if (P1.dir === 'left') ctx.scale(-1, 1);
    ctx.drawImage(icon, -8, -8);
  } else {
    const base = { down: Math.PI * 0.75, up: -Math.PI * 0.25, left: Math.PI * 1.25, right: Math.PI * 0.25 }[P1.dir];
    const swing = -1.6 + p * 2.2;
    const flip = P1.dir === 'left' ? -1 : 1;
    ctx.translate(hx, hy);
    ctx.rotate(base - Math.PI * 0.25 + swing * flip);
    ctx.drawImage(icon, -2, -15);
  }
  ctx.restore();
}
