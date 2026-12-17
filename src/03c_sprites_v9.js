// ===== Fazenda Br v9 — chão, cercas, portões, poço e veículos =====
// Chão, grama, água, galhos, cercas e veículos vêm das imagens do usuário (00_sprites_v9.js).
// O poço é desenho original feito com a skill (poço caipira de tijolo com telhado de barro).

function flipV9(src) { const [c, x] = makeCanvas(src.width, src.height); x.translate(0, src.height); x.scale(1, -1); x.drawImage(src, 0, 0); return c; }
function tingir(src, cor, a) { const [c, x] = makeCanvas(src.width, src.height); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = cor; x.fillRect(0, 0, c.width, c.height); return c; }
// cor mais escura e mais clara de uma textura (para as bordas)
function extremos(src) {
  const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
  let lo = null, hi = null, lv = 1e9, hv = -1;
  for (let i = 0; i < d.length; i += 4) { const v = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; if (v < lv) { lv = v; lo = [d[i], d[i + 1], d[i + 2]]; } if (v > hv) { hv = v; hi = [d[i], d[i + 1], d[i + 2]]; } }
  const h = a => '#' + a.map(n => n.toString(16).padStart(2, '0')).join('');
  return { lo: h(lo), hi: h(hi) };
}

function aplicarV9() {
  if (!V9.grama || !V9.terra) return; // sem os desenhos: fica o chão antigo
  SPR.tex = { grama: V9.grama, terra: V9.terra, areia: V9.areia, cascalho: V9.cascalho, mata: tingir(V9.grama, '#173a12', .32) };
  SPR.texCor = { grama: extremos(V9.grama), mata: extremos(SPR.tex.mata), terra: extremos(V9.terra) };
  SPR.decorGrama = [...(V9.tufo || []), ...(V9.trevo || []), ...(V9.broto || [])];
  SPR.decorTerra = V9.pedrinha || [];
  SPR.passo = V9.passo || [];
  SPR.vitoria = V9.vitoria || [];
  if (V9.galho && V9.galho.length) SPR.twigVar = V9.galho.map(g => { const [c, x] = makeCanvas(16, 16); x.drawImage(g, 8 - (g.width >> 1), 14 - g.height); return c; });
  buildAguaV9();
  buildCercasV9();
  buildVeiculosV9();
  buildPoco();
}

// ---------- água: textura da imagem, mexendo de leve, com margem de terra e espuma ----------
function buildAguaV9() {
  if (!V9.agua) return;
  const t = V9.agua, e = extremos(t), terra = SPR.texCor.terra;
  const foam = '#d8f2f6', foam2 = '#9fd6e6';
  SPR.water = [];
  for (let f = 0; f < 4; f++) {
    SPR.water[f] = [];
    for (let m = 0; m < 16; m++) SPR.water[f][m] = sprite(16, 16, c => {
      const o = f * 4; c.drawImage(t, -o, 0); c.drawImage(t, 16 - o, 0);
      if (m & 1) { R(c, 0, 0, 16, 2, terra.lo); R(c, 0, 2, 16, 1, e.lo); for (let x = (f & 1); x < 16; x += 3) R(c, x, 3, 2, 1, foam); }
      if (m & 8) { R(c, 0, 0, 1, 16, terra.lo); for (let y = (f & 1); y < 16; y += 3) R(c, 1, y, 1, 2, foam); }
      if (m & 2) { R(c, 15, 0, 1, 16, terra.lo); for (let y = (f & 1) + 1; y < 16; y += 3) R(c, 14, y, 1, 2, foam); }
      if (m & 4) { R(c, 0, 15, 16, 1, foam2); for (let x = (f & 1) * 2; x < 16; x += 4) R(c, x, 14, 2, 1, foam); }
    }, null);
  }
}

// ---------- chão: texturas presas ao mundo, grama com borda irregular ----------
const _padroes = {};
function padrao(g, nome) { const k = nome; if (!_padroes[k]) _padroes[k] = g.createPattern(SPR.tex[nome], 'repeat'); return _padroes[k]; }
const _bordaGrama = {};
function mascaraGrama(m, v) {
  const kk = m + '_' + v; if (_bordaGrama[kk]) return _bordaGrama[kk];
  const [c, x] = makeCanvas(16, 16); x.fillStyle = '#000'; x.fillRect(0, 0, 16, 16);
  const rnd = makeRng(800 + m * 7 + v);
  for (let k = 0; k < 16; k++) {
    const a = 1 + ((rnd() * 2.4) | 0);
    if (m & 1) x.clearRect(k, 0, 1, a);
    if (m & 4) x.clearRect(k, 16 - a, 1, a);
    if (m & 8) x.clearRect(0, k, a, 1);
    if (m & 2) x.clearRect(16 - a, k, a, 1);
  }
  return (_bordaGrama[kk] = c);
}
function ehGrama(g) { return g === G.GRASS || g === G.YARD || g === G.FOREST || g === G.COBBLE || g === G.PLAT; }
function texDoTipo(g) { return g === G.ROAD || g === G.BRIDGE ? 'areia' : 'terra'; } // v12: a estradinha usa a mesma terra da fazenda; areia só na estrada
function pintarTex(g, nome, x, y) { g.fillStyle = padrao(g, nome); g.fillRect(x * 16, y * 16, 16, 16); }

function drawGroundV9(g, tmp, tx, x, y) {
  const t = W.get(x, y);
  if (t === G.BRIDGE) { g.drawImage(x === ROAD.x0 ? SPR.bridge.l : x === ROAD.x1 ? SPR.bridge.r : SPR.bridge.m, x * 16, y * 16); return; }
  if (t === G.CLIFF) { g.drawImage(groundSprite(x, y), x * 16, y * 16); return; }
  if (!ehGrama(t)) {
    const nome = texDoTipo(t === G.WATER ? G.DIRT : t);
    pintarTex(g, nome, x, y);
    if (t === G.ROAD) marcasPneu(g, x, y); // v11: marcas de pneu onduladas e falhadas, duas por mão
    if (t === G.DIRT && SPR.decorTerra.length && hash2(x, y, 11) < 0.05) {
      const im = SPR.decorTerra[(hash2(x, y, 12) * SPR.decorTerra.length) | 0];
      g.drawImage(im, x * 16 + ((hash2(x, y, 13) * (16 - im.width)) | 0), y * 16 + ((hash2(x, y, 14) * (16 - im.height)) | 0));
    }
    return;
  }
  // grama: lados que encostam em algo que não é grama ganham borda irregular
  const nao = (a, b) => !ehGrama(W.get(a, b));
  const m = (nao(x, y - 1) ? 1 : 0) | (nao(x + 1, y) ? 2 : 0) | (nao(x, y + 1) ? 4 : 0) | (nao(x - 1, y) ? 8 : 0);
  // cantos de dentro: vizinho em diagonal não é grama, mas os dois do lado são
  const dg = (nao(x - 1, y - 1) && !(m & 1) && !(m & 8) ? 1 : 0) | (nao(x + 1, y - 1) && !(m & 1) && !(m & 2) ? 2 : 0) | (nao(x + 1, y + 1) && !(m & 4) && !(m & 2) ? 4 : 0) | (nao(x - 1, y + 1) && !(m & 4) && !(m & 8) ? 8 : 0);
  const nomeG = t === G.FOREST ? 'mata' : 'grama';
  if (!m && !dg) pintarTex(g, nomeG, x, y);
  else {
    // o que fica embaixo da borda: o chão do vizinho (estrada, caminho ou terra)
    let base = 'terra';
    for (const [a, b] of [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y], [x - 1, y - 1], [x + 1, y - 1], [x + 1, y + 1], [x - 1, y + 1]]) { const n = W.get(a, b); if (!ehGrama(n)) { base = texDoTipo(n); if (base !== 'terra') break; } }
    pintarTex(g, base, x, y);
    tx.globalCompositeOperation = 'source-over'; tx.clearRect(0, 0, 16, 16);
    tx.save(); tx.translate(-x * 16, -y * 16); tx.fillStyle = padrao(tx, nomeG); tx.fillRect(x * 16, y * 16, 16, 16); tx.restore();
    { // v11: beiradas onduladas e cantos redondos
      const mk = mascaraGramaV11(x, y, m, dg), im = tx.getImageData(0, 0, 16, 16);
      for (let i = 0; i < 256; i++) if (!mk[i]) im.data[i * 4 + 3] = 0;
      tx.putImageData(im, 0, 0);
    }
    // contorno: sombra embaixo da grama, luz em cima
    const d = tx.getImageData(0, 0, 16, 16).data, cor = SPR.texCor[nomeG];
    const solid = (a, b) => a < 0 || b < 0 || a > 15 || b > 15 || d[(b * 16 + a) * 4 + 3] > 0;
    g.drawImage(tmp, x * 16, y * 16);
    for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) {
      if (!solid(a, b)) { if (b > 0 && solid(a, b - 1)) { g.fillStyle = 'rgba(60,30,10,0.35)'; g.fillRect(x * 16 + a, y * 16 + b, 1, 1); } continue; }
      if (!solid(a, b + 1) || !solid(a - 1, b) || !solid(a + 1, b)) { g.fillStyle = cor.lo; g.fillRect(x * 16 + a, y * 16 + b, 1, 1); }
    }
  }
  if (t === G.COBBLE && SPR.passo.length) { const im = SPR.passo[(hash2(x, y, 3) * SPR.passo.length) | 0]; g.drawImage(im, x * 16 + 8 - (im.width >> 1), y * 16 + 8 - (im.height >> 1)); return; }
  if ((t === G.GRASS || t === G.YARD) && !m && SPR.decorGrama.length && hash2(x, y, 5) < (t === G.YARD ? 0.2 : 0.09)) {
    const im = SPR.decorGrama[(hash2(x, y, 6) * SPR.decorGrama.length) | 0];
    g.drawImage(im, x * 16 + ((hash2(x, y, 7) * (16 - im.width)) | 0), y * 16 + ((hash2(x, y, 8) * (16 - im.height)) | 0));
  }
}

// ---------- cercas: madeira (estrada) e ferro com mourão de madeira (quintal) ----------
// tira de 16 px da imagem: colunas 0-7 = vão (estacas/grades), 8-15 = mourão
const _cercaCache = {};
function buildCercasV9() {
  SPR.cercaOk = !!(V9.cerca_madeira && V9.cerca_ferro && V9.vara_v && V9.vara_vf);
}
function _tira(m) { return m === 'ferro' ? V9.cerca_ferro : V9.cerca_madeira; }
// peça horizontal: mourão no meio, metade do vão para cada lado ligado
function cercaH(m, w, e) {
  const k = 'h' + m + w + e; if (_cercaCache[k]) return _cercaCache[k];
  const s = _tira(m), h = s.height, y0 = 31 - h;
  return (_cercaCache[k] = sprite(16, 32, c => {
    if (w) c.drawImage(s, 4, 0, 4, h, 0, y0, 4, h);
    if (e) c.drawImage(s, 0, 0, 4, h, 12, y0, 4, h);
    c.drawImage(s, 8, 0, 8, h, 4, y0, 8, h);
  }, null));
}
// peça vertical: vara de pé (vista de cima) e, de vez em quando, um mourão
function cercaV(m, poste, w, e, cima) {
  const k = 'v' + m + poste + w + e + cima; if (_cercaCache[k]) return _cercaCache[k];
  const v = m === 'ferro' ? V9.vara_vf : V9.vara_v, s = _tira(m), h = s.height, y0 = 31 - h;
  return (_cercaCache[k] = sprite(16, 32, c => {
    c.drawImage(v, 8 - (v.width >> 1), 8);
    if (w) c.drawImage(s, 4, 0, 4, h, 0, y0, 4, h);
    if (e) c.drawImage(s, 0, 0, 4, h, 12, y0, 4, h);
    if (poste || w || e) c.drawImage(s, 8, 0, 8, h, 4, y0, 8, h);
  }, null));
}
function ehCerca(o) { return o && (o.t === 'fence' || o.t === 'portao' || o.t === 'portinha' || (o.t === 'parte' && S.objs.get(key(o.ax, o.ay)) && S.objs.get(key(o.ax, o.ay)).t === 'portao')); }
function cercaSprite(o, tx, ty) {
  if (!SPR.cercaOk) return o.d === 'h' ? SPR.fenceH : o.d === 'v' ? SPR.fenceV : SPR.fencePost;
  const n = (a, b) => S.objs.get(key(a, b));
  const w = ehCerca(n(tx - 1, ty)) && n(tx - 1, ty).d !== 'v', e = ehCerca(n(tx + 1, ty)) && n(tx + 1, ty).d !== 'v';
  const cimaO = n(tx, ty - 1), baixoO = n(tx, ty + 1);
  const cima = ehCerca(cimaO) && (cimaO.d === 'v' || cimaO.d === 'p' || cimaO.t !== 'fence');
  const baixo = ehCerca(baixoO) && (baixoO.d === 'v' || baixoO.d === 'p' || baixoO.t !== 'fence');
  const m = o.m || 'madeira';
  if (o.d === 'h') return cercaH(m, w, e);
  if (o.d === 'v' || o.d === 'p') {
    const poste = o.d === 'p' || !cima || !baixo || ty % 3 === 0 || (baixoO && baixoO.t !== 'fence') || (cimaO && cimaO.t !== 'fence');
    if (o.d === 'p' && !cima && !baixo) return cercaH(m, w, e);
    return cercaV(m, poste, w, e, cima);
  }
  return cercaH(m, w, e);
}

// ---------- portões: abrem sozinhos quando o jogador chega perto ----------
function portaoAberto(o, tx, ty) {
  const w = o.d === 'v' ? 1 : 2, h = o.d === 'v' ? 2 : 1;
  const px = P1.x / 16, py = (P1.y - 3) / 16;
  return UI.started && px > tx - 1.6 && px < tx + w + 1.6 && py > ty - 1.8 && py < ty + h + 1.8;
}
function portaoSprite(o, tx, ty) {
  const aberto = portaoAberto(o, tx, ty);
  const k = 'portao' + o.d + (o.m || '') + aberto;
  if (_cercaCache[k]) return _cercaCache[k];
  let spr;
  if (o.d === 'v') {
    // portão da estrada (cerca em pé): fechado = duas tábuas em pé com dobradiças; aberto = folhas viradas para dentro da fazenda
    const fer = o.m === 'ferro', v = fer ? V9.vara_vf : V9.vara_v, s = fer ? V9.cerca_ferro : V9.cerca_madeira, f = (fer ? V9.folha_ferro : V9.folha_mad)[1], hh = s.height;
    spr = sprite(32, 80, c => {
      if (!aberto) {
        for (let y = 0; y < 2; y++) { c.drawImage(v, 16 + 5 - (v.width >> 1), 24 + y * 16); c.drawImage(v, 16 + 11 - (v.width >> 1), 24 + y * 16); }
        R(c, 16 + 4, 26, 8, 2, '#5a5f66'); R(c, 16 + 4, 54, 8, 2, '#5a5f66');
      } else {
        // folha de cima encostada no mourão de cima, folha de baixo no mourão de baixo (vistas de frente)
        const folha = (yb) => { c.drawImage(s, 0, 0, 8, hh, 24 - 8 - f.width, yb - hh, 8, hh); c.drawImage(f, 24 - f.width, yb - f.height); };
        folha(31); folha(79);
      }
    }, null);
  } else {
    // portão de 2 quadrados de largura: de ferro (quintal) ou de madeira (v16, da folha de cercas)
    const mad = o.m === 'madeira' && typeof V15 !== 'undefined' && V15.portao_mad;
    const p = mad ? V15.portao_mad : V9.portao_ferro, s = mad ? V9.cerca_madeira : V9.cerca_ferro, fl = mad ? V9.folha_mad : V9.folha_ferro, hh = s.height;
    spr = sprite(32, 32, c => {
      const yb = 31;
      if (!aberto) { c.drawImage(s, 0, 0, 4, hh, 0, yb - hh, 4, hh); c.drawImage(s, 4, 0, 4, hh, 28, yb - hh, 4, hh); c.drawImage(p, 16 - (p.width >> 1), yb - p.height); }
      else { c.drawImage(fl[0], 0, yb - fl[0].height); c.drawImage(fl[1], 32 - fl[1].width, yb - fl[1].height); }
    }, null);
  }
  return (_cercaCache[k] = spr);
}

// ---------- veículos: carro, camionete, caminhão e caminhão de leite em vermelho, branco e preto ----------
function buildVeiculosV9() {
  if (!V9.carro || !V9.caminhao_leite) return;
  const lista = [];
  // v11: quem sobe a estrada mostra a traseira (Carros_parte_traseira); sem a imagem, usa a frente virada
  const T = typeof V11 !== 'undefined' ? V11 : {};
  const add = (imgs, peso, tras) => imgs.forEach((im, i) => lista.push({ img: im, up: tras && tras[i] ? tras[i] : flipV9(im), peso }));
  add(V9.carro, 3, T.tras_carro); add(V9.camionete, 3, T.tras_camionete); add(V9.caminhao, 1.2, T.tras_caminhao);
  if (V9.carro_velho) add([V9.carro_velho[0], V9.carro_velho[2]], 0.6, T.tras_carro_velho && [T.tras_carro_velho[0], T.tras_carro_velho[2]]);
  if (V9.camionete_velha) add([V9.camionete_velha[0], V9.camionete_velha[2]], 0.6, T.tras_camionete_velha && [T.tras_camionete_velha[0], T.tras_camionete_velha[2]]);
  SPR.trafego = lista;
  SPR.caminhaoLeite = V9.caminhao_leite;
  SPR.cars = lista.map(v => v.img); SPR.carsUp = lista.map(v => v.up);
  SPR.milkTruck = V9.caminhao_leite[0];
}

// ---------- poço caipira (desenho original da skill): tijolo, telhado de barro, sarilho e balde ----------
function buildPoco() {
  const r5 = h => rp(shadeHex(h, .55), shadeHex(h, .75), h, shadeHex(h, 1.25), shadeHex(h, 1.45));
  const tij = r5('#b8583a'), arg = r5('#d9cdb4'), mad = RP.wood, telha = r5('#c8602e'), agua = RP.water;
  SPR.poco = sprite(32, 48, c => {
    // boca redonda de tijolo (vista de cima e um pouco de frente)
    E(c, 16, 37, 13, 8, tij.d);
    R(c, 3, 33, 26, 9, tij.base);
    E(c, 16, 41, 13, 4, tij.base);
    for (let y = 34; y < 44; y += 3) R(c, 3, y, 26, 1, arg.d);
    for (let y = 34, r = 0; y < 44; y += 3, r++) for (let x = 5 + (r & 1) * 3; x < 28; x += 6) R(c, x, y + 1, 1, 2, arg.d);
    R(c, 3, 33, 4, 9, tij.l); R(c, 25, 33, 4, 10, tij.dd);
    E(c, 16, 32, 13, 4.5, tij.l); E(c, 16, 32, 10, 3, '#1c3640'); E(c, 16, 32.6, 8, 2, agua.d); R(c, 12, 32, 5, 1, agua.l);
    // dois esteios de madeira
    for (const x of [4, 26]) { R(c, x, 8, 3, 27, mad.base); R(c, x, 8, 1, 27, mad.l); R(c, x + 2, 8, 1, 27, mad.d); }
    // sarilho (rolo) com corda e manivela
    R(c, 6, 16, 20, 3, mad.d); R(c, 6, 16, 20, 1, mad.l); for (let x = 9; x < 24; x += 3) P(c, x, 17, mad.dd);
    R(c, 27, 15, 2, 6, '#6b6f77'); R(c, 29, 20, 2, 2, mad.l);
    R(c, 15, 19, 1, 9, '#d8c08a');
    // balde pendurado
    R(c, 13, 26, 5, 5, '#8a8f98'); R(c, 13, 26, 5, 1, '#c3c8cf'); R(c, 17, 27, 1, 4, '#5a5f66'); R(c, 13, 30, 5, 1, '#5a5f66');
    // telhado de duas águas com telha de barro
    for (let y = 0; y < 10; y++) {
      const w = 6 + y * 2.4, x0 = Math.round(16 - w / 2);
      R(c, x0, y + 1, Math.round(w), 1, y % 3 === 2 ? telha.d : telha.base);
      P(c, x0, y + 1, telha.l);
    }
    for (let x = 5; x < 28; x += 3) for (let y = 4; y < 11; y += 3) if (Math.abs(x - 16) < (y - 1) * 1.2 + 2) P(c, x, y, telha.l);
    R(c, 2, 11, 28, 2, telha.dd); R(c, 3, 11, 26, 1, telha.d);
    R(c, 15, 0, 2, 2, telha.dd);
  });
}
