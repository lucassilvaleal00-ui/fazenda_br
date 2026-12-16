// ===== Fazenda Br v11 =====
// sementes que caem das árvores, coqueiro com cocos, bordas arredondadas na grama e na água,
// plantas dentro da água, marcas de pneu, manchas na grama e árvores balançando com o vento.

const COCO_POS = [[26, 61], [27, 55], [30, 54]]; // topo do tronco em cada desenho de coqueiro (48x80)

function aplicarV11() {
  // coco: no pé, no chão (semente) e na mochila
  const rc = rp('#2c2a10', '#46441a', '#5f6024', '#7c7f34', '#a4a84e');
  SPR.coco = sprite(6, 6, c => { blob(c, 3, 3, 2.4, 2.4, rc, false); P(c, 2, 2, rc.ll); }, '#1e1c0a');
  SPR.icon.coco = sprite(16, 16, c => {
    blob(c, 8, 9, 5.2, 5, rc, false); R(c, 5, 6, 2, 1, rc.ll); P(c, 6, 5, rc.ll);
    R(c, 7, 3, 2, 2, '#6b4a2a'); P(c, 8, 2, '#4a3018');
  });
  if (SPR.treeYoung.palmeira) {
    SPR.treeYoung.palmeira[0] = sprite(16, 32, c => { E(c, 8, 29, 4.5, 1.6, RP.dirt.d); blob(c, 8, 26.5, 3.4, 3, rc, false); P(c, 7, 25, rc.ll); R(c, 8, 22, 1, 2, '#5a8a2a'); });
    // coqueiro médio: o próprio coqueiro em tamanho menor
    const pal = SPR.treeVar && SPR.treeVar.palmeira && SPR.treeVar.palmeira[0];
    if (pal) { const [c, x] = makeCanvas(30, 50); x.imageSmoothingEnabled = false; x.drawImage(pal, 0, 0, pal.width, pal.height, 0, 0, 30, 50); SPR.treeYoung.palmeira[3] = c; }
  }
}

// ---------- árvores: balanço do vento e cocos ----------
function balancoArvore(d) { return Math.sin(animT * 1.15 + (d.x * 0.071 + d.y * 0.043)) * 0.022 + Math.sin(animT * 2.3 + d.x * 0.13) * 0.006; }
function cocosNoPe(ctx, o, tx, ty, ox, oy) {
  if (!o || o.kind !== 'palmeira' || !o.cocos || !SPR.coco) return;
  const v = SPR.treeVar && SPR.treeVar.palmeira ? ((Math.imul(tx | 0, 73856093) ^ Math.imul(ty | 0, 19349663)) >>> 0) % SPR.treeVar.palmeira.length : 0;
  const [bx, by] = COCO_POS[v] || COCO_POS[0];
  const pos = [[-4, -5], [1, -6], [-2, -2], [3, -3]];
  for (let i = 0; i < Math.min(4, o.cocos); i++) ctx.drawImage(SPR.coco, ox + bx + pos[i][0] - 3, oy + by + pos[i][1] - 3);
}

// ---------- sementes e cocos caindo ----------
// como no Stardew: a semente cai perto da árvore mãe (2 a 3 quadrados, para ter espaço de crescer),
// fica um tempo no chão, vira muda, árvore média e por fim árvore adulta
function lugarParaSemente(x, y) {
  for (let t = 0; t < 8; t++) {
    const ang = Math.random() * Math.PI * 2, r = 2 + Math.random() * 1.4;
    const nx = Math.round(x + Math.cos(ang) * r), ny = Math.round(y + Math.sin(ang) * r);
    if (livreParaNascer(nx, ny) && !(W.caindo || []).some(c => c.tx === nx && c.ty === ny)) return [nx, ny];
  }
  return null;
}
function soltarSemente(x, y, kind, img, alto) {
  const alvo = lugarParaSemente(x, y); if (!alvo) return false;
  W.caindo = W.caindo || [];
  W.caindo.push({ kind, img, x0: x * 16 + 8 + (Math.random() - .5) * 14, y0: y * 16 - (alto || 34), tx: alvo[0], ty: alvo[1], t: 0, dur: 0.9 + Math.random() * 0.3 });
  return true;
}
// a cada minuto do jogo, algumas árvores perto do jogador soltam semente (as outras soltam à noite)
function sementesMinuto() {
  if (!W || !S || S.time < DAY_START || S.time > 21 * 60) return;
  const [px, py] = playerTile();
  for (let y = py - 9; y <= py + 9; y++) for (let x = px - 7; x <= px + 7; x++) {
    const o = S.objs.get(key(x, y));
    if (!o || o.t !== 'tree' || o.stage < 4) continue;
    if (o.kind === 'palmeira') { if (o.cocos > 0 && Math.random() < 0.0006 && soltarSemente(x, y, 'palmeira', SPR.coco, 30)) o.cocos--; }
    else if (Math.random() < 0.00035) soltarSemente(x, y, o.kind, SPR.icon[WILD_TREES[o.kind].seed], 36);
  }
}
function atualizarCaindo(dt) {
  if (!W.caindo || !W.caindo.length) return;
  for (const c of W.caindo) {
    c.t += dt;
    if (c.t >= c.dur && !c.feito) {
      c.feito = true;
      if (c.colher) continue;
      if (livreParaNascer(c.tx, c.ty)) { S.objs.set(key(c.tx, c.ty), { t: 'tree', kind: c.kind, stage: 0, hp: 10, d: 0 }); burst(c.tx * 16 + 8, c.ty * 16 + 12, '#b08a5a', 3); }
    }
  }
  W.caindo = W.caindo.filter(c => c.t < c.dur + 0.15);
}
function desenharCaindo(ctx) {
  for (const c of W.caindo || []) {
    const p = Math.min(1, c.t / c.dur), x1 = c.tx * 16 + 8, y1 = c.ty * 16 + 11;
    const x = c.x0 + (x1 - c.x0) * p, y = c.y0 + (y1 - c.y0) * p * p - Math.sin(p * Math.PI) * 6;
    const s = c.img === SPR.coco ? 1 : 0.5, w = c.img.width * s, h = c.img.height * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(p * 6 * (c.x0 < x1 ? 1 : -1)); ctx.drawImage(c.img, -w / 2, -h / 2, w, h); ctx.restore();
  }
}
// tocar no coqueiro: os cocos caem e o jogador pega
function colherCocos(o, tx, ty) {
  const n = o.cocos || 0;
  if (!n) { UI.toast('O coqueiro ainda não tem cocos. Eles aparecem com o passar dos dias.'); return; }
  if (!canAdd('coco', n)) { UI.toast('A mochila está cheia!'); return; }
  W.caindo = W.caindo || [];
  for (let i = 0; i < n; i++) W.caindo.push({ colher: true, img: SPR.coco, x0: tx * 16 + 8 + (i - 1.5) * 4, y0: ty * 16 - 30, tx: Math.round((P1.x - 8) / 16), ty: Math.floor((P1.y - 2) / 16), t: -i * 0.12, dur: 0.6 });
  o.cocos = 0;
  setTimeout(() => gain('coco', n, tx, ty), 650);
}

// ---------- água com cantos arredondados ----------
// cada pixel da beira sabe a distância até a terra: 1-2 = barranco marrom, 3 = linha clara; a terra fica transparente
const _aguaCache = new Map();
function aguaDiag(x, y) {
  const w = (a, b) => W.get(a, b) === G.WATER || W.get(a, b) === G.BRIDGE;
  return (!w(x - 1, y - 1) ? 1 : 0) | (!w(x + 1, y - 1) ? 2 : 0) | (!w(x + 1, y + 1) ? 4 : 0) | (!w(x - 1, y + 1) ? 8 : 0);
}
function aguaTile(f, m, dg, v = 0) {
  const k = ((f * 16 + m) * 16 + dg) * 4 + v;
  let c = _aguaCache.get(k); if (c) return c;
  const R = 6.5, r = 3.6;
  // margem ondulada: a terra entra 0 a 3 px; a onda volta ao mesmo ponto nas pontas, então emenda com o vizinho
  const nOnda = 1 + (v & 1), sOnda = v & 2 ? -1 : 1;
  const onda = p => 1.4 + 1.4 * sOnda * Math.sin((p + 0.5) * Math.PI * 2 * nOnda / 16);
  const terra0 = (px, py) => {
    if (px < 0 && py < 0) return (m & 8) || (m & 1) || (dg & 1);
    if (px > 15 && py < 0) return (m & 2) || (m & 1) || (dg & 2);
    if (px > 15 && py > 15) return (m & 2) || (m & 4) || (dg & 4);
    if (px < 0 && py > 15) return (m & 8) || (m & 4) || (dg & 8);
    if (px < 0) return m & 8; if (px > 15) return m & 2; if (py < 0) return m & 1; if (py > 15) return m & 4;
    const cx = px + .5, cy = py + .5;
    if ((m & 1) && (m & 8) && cx < R && cy < R && Math.hypot(cx - R, cy - R) > R) return true;
    if ((m & 1) && (m & 2) && cx > 16 - R && cy < R && Math.hypot(cx - 16 + R, cy - R) > R) return true;
    if ((m & 4) && (m & 2) && cx > 16 - R && cy > 16 - R && Math.hypot(cx - 16 + R, cy - 16 + R) > R) return true;
    if ((m & 4) && (m & 8) && cx < R && cy > 16 - R && Math.hypot(cx - R, cy - 16 + R) > R) return true;
    if (!(m & 1) && !(m & 8) && (dg & 1) && Math.hypot(cx, cy) < r) return true;
    if (!(m & 1) && !(m & 2) && (dg & 2) && Math.hypot(cx - 16, cy) < r) return true;
    if (!(m & 4) && !(m & 2) && (dg & 4) && Math.hypot(cx - 16, cy - 16) < r) return true;
    if (!(m & 4) && !(m & 8) && (dg & 8) && Math.hypot(cx, cy - 16) < r) return true;
    return false;
  };
  const terra = (px, py) => {
    if (terra0(px, py)) return true;
    if (px < 0 || py < 0 || px > 15 || py > 15) return false;
    if ((m & 1) && py < onda(px)) return true;
    if ((m & 4) && 15 - py < onda(15 - px)) return true;
    if ((m & 8) && px < onda(py)) return true;
    if ((m & 2) && 15 - px < onda(15 - py)) return true;
    return false;
  };
  const t = V10.agua, o = f * 2;
  c = sprite(16, 16, x => {
    x.drawImage(t, -o, 0); x.drawImage(t, 32 - o, 0);
    const im = x.getImageData(0, 0, 16, 16), d = im.data;
    for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) {
      const i = (py * 16 + px) * 4;
      if (terra(px, py)) { d[i + 3] = 0; continue; }
      let dist = 9;
      for (let k = 1; k <= 3 && dist === 9; k++)
        for (let dy = -k; dy <= k && dist === 9; dy++) { const dx = k - Math.abs(dy); if (terra(px + dx, py + dy) || terra(px - dx, py + dy)) dist = k; }
      const cor = dist === 1 ? [107, 74, 46] : dist === 2 ? [140, 99, 64] : dist === 3 ? [191, 232, 244] : null;
      if (cor) { d[i] = cor[0]; d[i + 1] = cor[1]; d[i + 2] = cor[2]; }
    }
    x.putImageData(im, 0, 0);
  }, null);
  _aguaCache.set(k, c);
  return c;
}

// ---------- grama com beiradas onduladas e cantos redondos ----------
function mascaraGramaV11(x, y, m, dg) {
  const a = new Uint8Array(256), R = 6, r = 3.2;
  const onda = (w, s) => 1.6 + Math.sin(w * 0.29 + s) * 0.9 + Math.sin(w * 0.71 + s * 2.3) * 0.5;
  for (let py = 0; py < 16; py++) for (let px = 0; px < 16; px++) {
    const wx = x * 16 + px, wy = y * 16 + py, cx = px + .5, cy = py + .5;
    let ok = true;
    if ((m & 1) && py < onda(wx, y * 1.7)) ok = false;
    if ((m & 4) && 15 - py < onda(wx, y * 1.7 + 4)) ok = false;
    if ((m & 8) && px < onda(wy, x * 1.3)) ok = false;
    if ((m & 2) && 15 - px < onda(wy, x * 1.3 + 4)) ok = false;
    if ((m & 1) && (m & 8) && cx < R && cy < R && Math.hypot(cx - R, cy - R) > R - 1) ok = false;
    if ((m & 1) && (m & 2) && cx > 16 - R && cy < R && Math.hypot(cx - 16 + R, cy - R) > R - 1) ok = false;
    if ((m & 4) && (m & 2) && cx > 16 - R && cy > 16 - R && Math.hypot(cx - 16 + R, cy - 16 + R) > R - 1) ok = false;
    if ((m & 4) && (m & 8) && cx < R && cy > 16 - R && Math.hypot(cx - R, cy - 16 + R) > R - 1) ok = false;
    if (!(m & 1) && !(m & 8) && (dg & 1) && Math.hypot(cx, cy) < r) ok = false;
    if (!(m & 1) && !(m & 2) && (dg & 2) && Math.hypot(cx - 16, cy) < r) ok = false;
    if (!(m & 4) && !(m & 2) && (dg & 4) && Math.hypot(cx - 16, cy - 16) < r) ok = false;
    if (!(m & 4) && !(m & 8) && (dg & 8) && Math.hypot(cx, cy - 16) < r) ok = false;
    a[py * 16 + px] = ok ? 1 : 0;
  }
  return a;
}

// ---------- marcas de pneu na estrada de terra ----------
function marcasPneu(g, x, y) {
  const faixas = [];
  for (const c of [(ROAD.x0 + 1.5) * 16, (ROAD.x1 - 1.5) * 16]) faixas.push(c - 10, c + 10);
  for (let py = 0; py < 16; py++) {
    const wy = y * 16 + py;
    for (let fi = 0; fi < faixas.length; fi++) {
      const cx = Math.round(faixas[fi] + Math.sin(wy / 29 + fi * 1.7) * 1.3 + Math.sin(wy / 9 + fi) * 0.4);
      for (let dx = -2; dx <= 2; dx++) {
        const wx = cx + dx; if (wx < x * 16 || wx >= x * 16 + 16) continue;
        const h = hash2(wx, wy, 61);
        if (Math.abs(dx) === 2) { if (h < 0.35) { g.fillStyle = 'rgba(255,236,196,0.16)'; g.fillRect(wx, wy, 1, 1); } continue; }
        if (h < 0.82) { g.fillStyle = `rgba(92,60,30,${(0.12 + hash2(wx, wy, 62) * 0.14).toFixed(2)})`; g.fillRect(wx, wy, 1, 1); }
        else if (h > 0.96) { g.fillStyle = 'rgba(255,240,210,0.35)'; g.fillRect(wx, wy, 1, 1); }
      }
    }
  }
}

// ---------- manchas suaves na grama e na terra (quebra a repetição da textura) ----------
function manchasChao(g) {
  const [nc, nx] = makeCanvas(MW, MH);
  const im = nx.createImageData(MW, MH), d = im.data;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const n = smoothNoise(x, y, 4, 91) * 0.65 + smoothNoise(x, y, 11, 93) * 0.35;
    // só na grama: a terra fica com a cor uniforme
    const v = ehGrama(W.get(x, y)) ? 128 + Math.round((n - 0.5) * 70) : 128, i = (y * MW + x) * 4;
    d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
  }
  nx.putImageData(im, 0, 0);
  g.save(); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.45;
  g.drawImage(nc, 0, 0, MW * 16, MH * 16); g.restore();
}
