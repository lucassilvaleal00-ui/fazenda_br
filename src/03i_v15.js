// ===================== v15 =====================
// Comércio com abas, Habilidades (cercas, portões e caixote), caixote que se carrega,
// suporte de leite largo na porteira, varanda e oficina andáveis, cadeira, estoque de lenha
// e ferramentas prata. Desenhos novos (suporte, latão, caixote, arame) são originais.
const V15 = {};
const CADEIRA = { x: 131, y: 9 };
const LENHA = [[125, 8], [126, 8]];
const CAIXOTE_MAX = 20, LENHA_MAX = 999;
// quadrados da casa onde dá para andar: oficina (à esquerda), varanda e escada da frente
// v17: na oficina só o piso da frente (sem atravessar a parede que divide da lenha)
const CASA_ANDA = new Set(['123,10', '124,10',
  '125,9', '126,9', '127,9', '128,9', '129,9', '130,9', '131,9', '132,9', '129,10', '130,10', '131,10']);
function casaBloqueia(tx, ty) { return inHouse(tx, ty) && !CASA_ANDA.has(tx + ',' + ty); }
function ehLenha(tx, ty) { return LENHA.some(([x, y]) => x === tx && y === ty); }

function carregarV15() {
  const t = [];
  for (const k in V15_PNG) t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); V15[k] = c; ok(); }; im.onerror = () => ok(); im.src = V15_PNG[k]; }));
  return Promise.all(t);
}

// ---------- desenhos ----------
// latão de leite cinza (w x h), luz do alto à esquerda
function desenhaLatao(c, x0, y0, w, h) {
  const M = RP.metal, cx = x0 + (w >> 1);
  const col = x => { const f = (x - x0) / (w - 1); return f < 0.18 ? M.l : f < 0.34 ? M.ll : f < 0.7 ? M.base : f < 0.86 ? M.d : M.dd; };
  const linha = (y, a, b) => { for (let x = a; x <= b; x++) P(c, x, y, col(x)); };
  const corpo0 = y0 + Math.round(h * 0.36), base = y0 + h - 1;
  R(c, cx - 1, y0, 3, 1, M.d); P(c, cx - 1, y0, M.base);                       // pegador da tampa
  linha(y0 + 1, x0 + 1, x0 + w - 2); R(c, x0 + 1, y0 + 2, w - 2, 1, M.d);      // tampa
  for (let y = y0 + 3; y < corpo0 - 1; y++) linha(y, x0 + 2, x0 + w - 3);       // pescoço
  linha(corpo0 - 1, x0 + 1, x0 + w - 2);                                       // ombro
  for (let y = corpo0; y < base; y++) linha(y, x0, x0 + w - 1);                // corpo
  for (const y of [corpo0 + 1, base - 2]) { R(c, x0, y, w, 1, M.d); P(c, x0 + 1, y, M.base); } // aros
  R(c, x0, base, w, 1, M.dd);
  P(c, x0 - 1 < 0 ? x0 : x0 - 1, corpo0, M.d); P(c, x0 + w, corpo0, M.dd);     // alças
}
function desenhaCaixote(c, x0, y0, w, h) {
  const Wd = RP.wood, tampa = Math.max(3, Math.round(h * 0.3));
  // tampa vista de cima
  R(c, x0, y0, w, tampa, Wd.l); R(c, x0, y0, w, 1, Wd.ll);
  for (let x = x0 + 4; x < x0 + w - 1; x += 5) R(c, x, y0, 1, tampa, Wd.base);
  R(c, x0, y0 + tampa - 1, w, 1, Wd.d);
  // frente com tábuas deitadas e cantoneiras
  const f0 = y0 + tampa, fh = h - tampa;
  R(c, x0, f0, w, fh, Wd.base);
  for (let y = f0 + 2; y < f0 + fh - 1; y += 3) R(c, x0, y, w, 1, Wd.d);
  R(c, x0, f0, 2, fh, Wd.d); R(c, x0 + w - 2, f0, 2, fh, Wd.dd); R(c, x0 + 2, f0, 1, fh, Wd.l);
  R(c, x0, f0 + fh - 1, w, 1, Wd.dd);
  for (const x of [x0 + 1, x0 + w - 2]) for (const y of [f0 + 1, f0 + fh - 2]) P(c, x, y, '#c9c4b8');
  // tábua em diagonal
  L(c, x0 + 3, f0 + fh - 2, x0 + w - 4, f0 + 1, Wd.l); L(c, x0 + 3, f0 + fh - 1, x0 + w - 4, f0 + 2, Wd.d);
}
function aplicarV15() {
  if (V15.casa) SPR.house = V15.casa;
  if (V15.cadeira) SPR.cadeira = V15.cadeira;
  for (const k of ['picareta', 'machado', 'enxada']) if (V15[k]) SPR.icon[k] = V15[k];
  if (typeof iconCache !== 'undefined') for (const k in iconCache) delete iconCache[k];
  // v16: latão, caixote e suporte vêm da folha de itens que o usuário mandou (desenho próprio só se faltar a imagem)
  SPR.lataLeite = V15.latao || sprite(9, 14, c => desenhaLatao(c, 1, 0, 7, 13));
  SPR.icon.galao_leite = V15.latao_ico || sprite(16, 16, c => desenhaLatao(c, 4, 1, 8, 14));
  // suporte largo de madeira para 5 latões, com plaquinha
  const Wd = RP.wood;
  SPR.suporte5base = sprite(48, 32, c => {
    for (const x of [1, 45]) { R(c, x, 6, 2, 17, Wd.d); P(c, x, 6, Wd.base); }            // mourões de trás
    R(c, 1, 9, 46, 2, Wd.base); R(c, 1, 9, 46, 1, Wd.l); R(c, 1, 11, 46, 1, Wd.dd);       // travessa de trás
    R(c, 15, 1, 18, 7, '#f2efe8'); R(c, 15, 1, 18, 1, '#ffffff'); R(c, 15, 7, 18, 1, '#cfc7b6'); // plaquinha
    R(c, 18, 3, 12, 1, '#2e6fb5'); R(c, 19, 5, 10, 1, '#2e6fb5');
    R(c, 23, 8, 2, 2, Wd.d);
    R(c, 0, 20, 48, 4, Wd.l); for (let x = 0; x < 48; x += 8) R(c, x + 7, 20, 1, 4, Wd.base);   // tampo de tábuas
    R(c, 0, 20, 48, 1, Wd.ll);
    R(c, 0, 24, 48, 3, Wd.base); R(c, 0, 26, 48, 1, Wd.d);                                // frente do estrado
    for (const x of [1, 22, 44]) { R(c, x, 27, 3, 5, Wd.d); P(c, x, 27, Wd.base); }        // pés
  });
  SPR.suporte5 = [];
  for (let n = 0; n <= 5; n++) {
    const [c, x] = makeCanvas(48, 34);
    // v17: só a tábua de baixo; os latões ficam em pé nela, entre os mourões
    if (V15.suporte) { const y0 = 34 - V15.suporte.height; x.drawImage(V15.suporte, 0, y0); for (let i = 0; i < n; i++) x.drawImage(SPR.lataLeite, 3 + Math.round(i * 8.25), y0 + 18 - SPR.lataLeite.height); }
    else { x.drawImage(SPR.suporte5base, 0, 2); for (let i = 0; i < n; i++) x.drawImage(SPR.lataLeite, 1 + i * 9, 11); }
    SPR.suporte5.push(c);
  }
  // caixote fechado
  SPR.caixote = V15.caixote || sprite(16, 16, c => desenhaCaixote(c, 1, 2, 14, 13));
  SPR.icon.caixote = V15.caixote_ico || sprite(16, 16, c => desenhaCaixote(c, 2, 3, 12, 11));
  // linha de arame liso: rolo de arame cinza (referência: foto do rolo)
  SPR.icon.arame = sprite(16, 16, c => {
    const M = RP.metal;
    for (let i = 0; i < 4; i++) {
      const cx = 7 + i * 0.6, cy = 8 + i * 0.3;
      for (let a = 0; a < 64; a++) { const t = a / 64 * Math.PI * 2; const x = Math.round(cx + Math.cos(t) * 5.6), y = Math.round(cy + Math.sin(t) * 4.6); P(c, x, y, Math.sin(t) < -0.3 ? M.ll : Math.cos(t) > 0.4 ? M.d : M.base); }
    }
    P(c, 13, 3, M.d); P(c, 14, 2, M.base);
  });
  // ícones de cerca e portão
  const cercaIco = (ferro) => sprite(16, 16, c => {
    for (const x of [2, 12]) { R(c, x, 3, 3, 11, Wd.base); R(c, x, 3, 1, 11, Wd.l); R(c, x + 2, 3, 1, 11, Wd.d); R(c, x, 3, 3, 1, Wd.ll); }
    if (ferro) { for (const y of [5, 8, 11]) { R(c, 5, y, 7, 1, RP.metal.base); P(c, 6, y, RP.metal.ll); P(c, 9, y + 1, RP.metal.d); } }
    else for (const y of [5, 10]) { R(c, 5, y, 7, 2, Wd.l); R(c, 5, y + 1, 7, 1, Wd.d); }
  });
  SPR.icon.cerca_madeira = cercaIco(false); SPR.icon.cerca_arame = cercaIco(true);
  SPR.icon.portao_madeira = sprite(16, 16, c => {
    R(c, 1, 2, 2, 13, Wd.d); R(c, 13, 2, 2, 13, Wd.d);
    R(c, 3, 3, 10, 11, Wd.base); for (let x = 5; x < 13; x += 3) R(c, x, 3, 1, 11, Wd.d);
    R(c, 3, 3, 10, 1, Wd.l); R(c, 3, 13, 10, 1, Wd.dd); L(c, 4, 12, 11, 4, Wd.l);
    P(c, 3, 5, '#6b6f77'); P(c, 3, 11, '#6b6f77');
  });
  SPR.icon.portao_ferro = sprite(16, 16, c => {
    const M = RP.metal;
    R(c, 1, 2, 2, 13, Wd.d); R(c, 13, 2, 2, 13, Wd.d);
    R(c, 3, 3, 10, 1, M.ll); R(c, 3, 13, 10, 1, M.d); R(c, 3, 8, 10, 1, M.base);
    for (let x = 4; x < 13; x += 2) R(c, x, 4, 1, 9, x < 7 ? M.l : M.base);
  });
  // botões do painel: comércio (barraquinha) e habilidades (martelo e serrote)
  SPR.icon._loja = sprite(16, 16, c => {
    for (let x = 1; x < 15; x++) R(c, x, 2, 1, 4, ((x >> 1) & 1) ? '#f2efe8' : '#d8262a');
    R(c, 1, 6, 14, 1, '#8f1820');
    R(c, 2, 7, 1, 7, Wd.d); R(c, 13, 7, 1, 7, Wd.d);
    R(c, 1, 10, 14, 4, Wd.base); R(c, 1, 10, 14, 1, Wd.l); R(c, 1, 13, 14, 1, Wd.dd);
    E(c, 5, 8.5, 1.5, 1.2, '#e0303a'); E(c, 9, 8.5, 1.5, 1.2, '#f0c23a'); E(c, 11.5, 8.7, 1.2, 1, '#7cc458');
  });
  SPR.icon._habilidades = sprite(16, 16, c => {
    const M = RP.metal;
    L(c, 3, 13, 9, 7, Wd.base); L(c, 4, 13, 10, 7, Wd.d);                    // cabo do martelo
    R(c, 8, 3, 6, 3, M.base); R(c, 8, 3, 6, 1, M.ll); R(c, 13, 3, 1, 3, M.d); R(c, 7, 4, 1, 1, M.d);
    R(c, 10, 6, 2, 2, Wd.d);
    L(c, 2, 2, 6, 6, M.l); L(c, 2, 3, 6, 7, M.d);                            // serrote
    R(c, 1, 1, 2, 2, '#c4552e');
  });
  // lixeira da mochila (v17)
  SPR.icon._lixo = sprite(16, 16, c => {
    const M = RP.metal;
    R(c, 6, 1, 4, 2, M.d); R(c, 2, 3, 12, 2, M.base); R(c, 2, 3, 12, 1, M.ll);
    R(c, 3, 6, 10, 9, M.base); R(c, 3, 6, 2, 9, M.l); R(c, 11, 6, 2, 9, M.d);
    for (const x of [6, 8, 10]) R(c, x, 7, 1, 7, M.dd);
    R(c, 3, 14, 10, 1, M.dd);
  });
  // lâmpada (habilidades, v21)
  SPR.icon._lampada = sprite(16, 16, c => {
    E(c, 8, 6, 4.6, 4.8, '#ffd23a'); E(c, 8, 6, 3.4, 3.6, '#ffe680'); R(c, 6, 3, 2, 2, '#fff8d0'); P(c, 5, 5, '#fff8d0');
    R(c, 6, 10, 4, 1, '#f0b020'); R(c, 6, 11, 4, 1, '#9aa3ad'); R(c, 6, 12, 4, 1, '#6d7680'); R(c, 6, 13, 4, 1, '#9aa3ad'); R(c, 7, 14, 2, 1, '#3f464e');
    P(c, 8, 7, '#e09a10'); P(c, 7, 8, '#e09a10'); P(c, 9, 8, '#e09a10');
    for (const [x, y] of [[1, 6], [14, 6], [3, 1], [13, 1], [8, 0]]) P(c, x, y, '#ffd23a');
  });
  // setinha amarela de "dá para usar"
  SPR.setinha = sprite(9, 7, c => { R(c, 1, 1, 7, 2, '#ffd23a'); R(c, 2, 3, 5, 1, '#ffd23a'); R(c, 3, 4, 3, 1, '#f0b020'); P(c, 4, 5, '#e09a10'); R(c, 1, 1, 7, 1, '#fff3a0'); });
}

// portão de 1 quadrado feito pelo jogador (madeira ou ferro), na direção da cerca
function portinhaSprite(o, tx, ty) {
  const n = (a, b) => S.objs.get(key(a, b));
  const w = ehCerca(n(tx - 1, ty)), e = ehCerca(n(tx + 1, ty));
  const vert = !w && !e && (ehCerca(n(tx, ty - 1)) || ehCerca(n(tx, ty + 1)));
  const px = P1.x / 16, py = (P1.y - 3) / 16;
  const aberto = UI.started && px > tx - 1.1 && px < tx + 2.1 && py > ty - 1.3 && py < ty + 2.3;
  const m = o.m || 'madeira', k = 'pt' + m + w + e + vert + aberto;
  if (_cercaCache[k]) return _cercaCache[k];
  const s = _tira(m), h = s.height, y0 = 31 - h;
  const Wd = RP.wood, M = RP.metal, ferro = m === 'ferro';
  return (_cercaCache[k] = sprite(16, 32, c => {
    if (vert) {
      if (aberto) { R(c, 7, 25, 3, 6, Wd.d); R(c, 7, 25, 1, 6, Wd.base); return; }
      R(c, 6, 10, 4, 21, ferro ? M.base : Wd.base); R(c, 6, 10, 1, 21, ferro ? M.ll : Wd.l); R(c, 9, 10, 1, 21, ferro ? M.d : Wd.d);
      for (let y = 13; y < 30; y += 4) R(c, 6, y, 4, 1, ferro ? M.d : Wd.d);
      return;
    }
    if (w) c.drawImage(s, 4, 0, 4, h, 0, y0, 4, h);
    if (e) c.drawImage(s, 0, 0, 4, h, 12, y0, 4, h);
    R(c, 3, y0 - 1, 2, h + 1, Wd.d); R(c, 3, y0 - 1, 1, h + 1, Wd.base);          // batentes
    R(c, 11, y0 - 1, 2, h + 1, Wd.d); R(c, 12, y0 - 1, 1, h + 1, Wd.dd);
    if (aberto) { R(c, 5, y0 + 1, 2, h - 2, ferro ? M.d : Wd.base); return; }     // folha aberta, encostada
    if (ferro) {
      R(c, 5, y0, 6, 1, M.ll); R(c, 5, 30, 6, 1, M.d); R(c, 5, y0 + (h >> 1), 6, 1, M.base);
      for (let x = 5; x < 11; x += 2) R(c, x, y0 + 1, 1, h - 2, x < 7 ? M.l : M.base);
    } else {
      R(c, 5, y0, 6, h, Wd.base); for (let x = 7; x < 11; x += 2) R(c, x, y0, 1, h, Wd.d);
      R(c, 5, y0, 6, 1, Wd.l); R(c, 5, 30, 6, 1, Wd.dd); L(c, 5, 29, 10, y0 + 1, Wd.l);
      P(c, 5, y0 + 2, '#6b6f77'); P(c, 5, 28, '#6b6f77');
    }
  }, null));
}

// ---------- mapa: suporte na porteira, placa, cadeira ----------
function suporteV15(objs, n = 0) {
  const k = (x, y) => x + ',' + y;
  for (let dx = 0; dx < 3; dx++) {
    const kk = k(MILK.x + dx, MILK.y), a = objs.get(kk);
    if (a && a.t === 'parte') { const ax = a.ax, ay = a.ay; for (const [kx, o2] of [...objs]) if (kx === k(ax, ay) || (o2.t === 'parte' && o2.ax === ax && o2.ay === ay)) objs.delete(kx); }
    else if (a && a.t !== 'fence' && a.t !== 'portao') { if (a.hp !== undefined && ['tocao', 'tora', 'pedrao'].includes(a.t)) { for (const [kx, o2] of [...objs]) if (o2.t === 'parte' && o2.ax === MILK.x + dx && o2.ay === MILK.y) objs.delete(kx); } objs.delete(kk); }
  }
  objs.set(k(MILK.x, MILK.y), { t: 'leite', n: Math.min(5, n) });
  objs.set(k(MILK.x + 1, MILK.y), { t: 'parte', ax: MILK.x, ay: MILK.y });
  objs.set(k(MILK.x + 2, MILK.y), { t: 'parte', ax: MILK.x, ay: MILK.y });
  objs.set(k(CADEIRA.x, CADEIRA.y), { t: 'cadeira' });
}
// v17: tira a plaquinha de madeira perto da porteira
function migrarV17(objs) { for (const [kk, o] of [...objs]) if (o.t === 'sign' && o.text === 'estrada') objs.delete(kk); }
// jogo salvo antes da v15: tira o suporte antigo (ao lado da casa) e põe o novo na porteira
function migrarV15(objs, soil) {
  let n = 0;
  const velhos = new Set();
  for (const [kk, o] of objs) if (o.t === 'leite') { n += o.n || 0; velhos.add(kk); }
  for (const [kk, o] of [...objs]) if (velhos.has(kk) || (o.t === 'parte' && velhos.has(key(o.ax, o.ay)))) objs.delete(kk);
  suporteV15(objs, n);
  for (let dx = 0; dx < 3; dx++) soil.delete(key(MILK.x + dx, MILK.y));
  soil.delete(key(CADEIRA.x, CADEIRA.y));
}

// ---------- contagem de itens ----------
function contaItem(id) { let n = 0; for (const s of S.inv) if (s && s.id === id) n += s.n; return n; }
function tiraItem(id, n) {
  for (let i = S.inv.length - 1; i >= 0 && n > 0; i--) { const s = S.inv[i]; if (s && s.id === id) { const t = Math.min(n, s.n); s.n -= t; n -= t; if (s.n <= 0) S.inv[i] = null; } }
  return n;
}
function madeiraTotal() { return contaItem('madeira') + (S.lenha || 0); }
function gastaMadeira(n) { const r = tiraItem('madeira', n); if (r > 0) S.lenha = Math.max(0, (S.lenha || 0) - r); }

// ---------- comércio ----------
const LOJA = {
  'Ferramentas': [['enxada', 200], ['regador', 200], ['machado', 300], ['picareta', 300], ['foice', 150]],
  'Sementes': [['sem_brauna', 20], ['sem_angico', 20], ['sem_craibeira', 20], ['sem_jurema', 20], ['sem_mogno', 30], ['sem_seringueira', 25]],
  'Mudas': [['muda_brauna', 60], ['muda_angico', 40], ['muda_craibeira', 50], ['muda_jurema', 35], ['muda_mogno', 90], ['muda_seringueira', 60], ['muda_palmeira', 70]],
  'Fazenda': [['rolo_arame', 250], ['roupa_apicultor', 400]],
  'Animais': [['galao_leite', 300], ['caixa_abelhas', 350]],
};
const LOJA_ESPECIAL = { rolo_arame: { name: 'Rolo de arame liso', icon: 'arame', vem: ['arame', 20], desc: 'Um rolo com 20 linhas de arame liso. Cada linha, com 1 madeira, faz 1 cerca de arame (veja em Habilidades).' } };
// ---------- habilidades: o que o fazendeiro já sabe fazer ----------
const RECEITAS = [
  { id: 'cerca_madeira', usa: [['madeira', 2]] },
  { id: 'portao_madeira', usa: [['madeira', 3]] },
  { id: 'cerca_arame', usa: [['madeira', 1], ['arame', 1]] },
  { id: 'portao_ferro', usa: [['arame', 3]] },
  { id: 'caixote', usa: [['madeira', 5]] },
];
function temPara(r, vezes = 1) { return r.usa.every(([id, q]) => (id === 'madeira' ? madeiraTotal() : contaItem(id)) >= q * vezes); }

const V15UI = {
  aba: 'Ferramentas', escolha: null, caixote: null,
  abrir(titulo, html) {
    if (!UI.started || (UI.modal && UI.modal !== 'v15')) return false;
    UI.modal = 'v15'; HOLD.on = false; PATH = null;
    $('v15-tit').textContent = titulo; $('v15-corpo').innerHTML = html; $('v15m').classList.add('show');
    return true;
  },
  fechar() { $('v15m').classList.remove('show'); if (UI.modal === 'v15') UI.modal = null; this.caixote = null; UI.refreshHotbar(); UI.refreshStatus(); saveGame(); },
  slotHTML(id, n, extra = '') { return `<div class="slot" ${extra}><img src="${iconURL(id)}" alt="">${n > 1 ? `<span class="n">${n}</span>` : ''}</div>`; },
  // ----- comércio -----
  loja() {
    const abas = Object.keys(LOJA).map(a => `<button class="v15-aba${a === this.aba ? ' on' : ''}" data-aba="${a}">${a}</button>`).join('');
    const itens = LOJA[this.aba].map(([id, p]) => { const esp = LOJA_ESPECIAL[id]; return `<div class="v15-card${this.escolha === id ? ' on' : ''}" data-id="${id}">${this.slotHTML(esp ? esp.icon : id, esp ? esp.vem[1] : 1)}<div><b>${esp ? esp.name : ITEMS[id].name}</b><br><span class="preco"><img src="${iconURL('_moeda')}" alt=""> ${p}</span></div></div>`; }).join('');
    let info = '<span class="muted">Toque num item para ver e comprar.</span>';
    const sel = LOJA[this.aba].find(([id]) => id === this.escolha);
    if (sel) {
      const [id, p] = sel, esp = LOJA_ESPECIAL[id];
      info = `<img src="${iconURL(esp ? esp.icon : id)}" alt=""><div><b>${esp ? esp.name : ITEMS[id].name}</b> — ${p} moedas<br>${esp ? esp.desc : ITEMS[id].desc}<br><button data-comprar="1">Comprar 1</button> <button data-comprar="5" class="sec">Comprar 5</button></div>`;
    }
    const html = `<div class="v15-abas">${abas}</div><div class="v15-lista">${itens}</div><div class="v15-info">${info}</div><div class="muted v15-din">Você tem <img src="${iconURL('_moeda')}" alt=""> ${S.money.toLocaleString('pt-BR')}</div>`;
    if (UI.modal === 'v15') $('v15-corpo').innerHTML = html; else if (!this.abrir('Comércio', html)) return;
    this.tela = 'loja';
    $('v15-corpo').querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { SFX.ui(); this.aba = b.dataset.aba; this.escolha = null; this.loja(); });
    $('v15-corpo').querySelectorAll('[data-id]').forEach(b => b.onclick = () => { SFX.ui(); this.escolha = b.dataset.id; this.loja(); });
    $('v15-corpo').querySelectorAll('[data-comprar]').forEach(b => b.onclick = () => this.comprar(+b.dataset.comprar));
  },
  comprar(q) {
    const sel = LOJA[this.aba].find(([id]) => id === this.escolha); if (!sel) return;
    const [id, p] = sel, esp = LOJA_ESPECIAL[id];
    const total = p * q, item = esp ? esp.vem[0] : id, qtd = esp ? esp.vem[1] * q : q;
    if (S.money < total) { UI.toast('Dinheiro insuficiente.'); SFX.thud && SFX.thud(); return; }
    if (!canAdd(item, qtd)) { UI.toast('A mochila está cheia!'); return; }
    S.money -= total; addItem(item, qtd); SFX.harvest && SFX.harvest();
    UI.toast(`Comprou ${q > 1 ? q + 'x ' : ''}${esp ? esp.name : ITEMS[id].name}${esp ? ` (+${qtd} ${ITEMS[item].name})` : ''}.`);
    UI.refreshStatus(); this.loja();
  },
  // ----- habilidades -----
  habilidades() {
    const nome = id => ITEMS[id].name;
    const cards = RECEITAS.map((r, i) => {
      const ok = temPara(r), ok5 = temPara(r, 5);
      const usa = r.usa.map(([id, q]) => { const tem = id === 'madeira' ? madeiraTotal() : contaItem(id); return `<span class="${tem >= q ? '' : 'falta'}"><img src="${iconURL(id)}" alt=""> ${q} ${nome(id)} <small>(tem ${tem})</small></span>`; }).join(' + ');
      return `<div class="v15-rec">${this.slotHTML(r.id, 1)}<div class="v15-rtx"><b>${nome(r.id)}</b><br>${usa}</div><div class="v15-rbt"><button data-fazer="${i}" data-q="1" ${ok ? '' : 'disabled'}>Fazer</button><button data-fazer="${i}" data-q="5" class="sec" ${ok5 ? '' : 'disabled'}>x5</button></div></div>`;
    }).join('');
    const html = `<div class="muted v15-sub">O que você já sabe fazer com a experiência que tem. Usa a madeira da mochila e, se faltar, a do estoque de lenha.</div>${cards}`;
    if (UI.modal === 'v15') $('v15-corpo').innerHTML = html; else if (!this.abrir('Habilidades', html)) return;
    this.tela = 'hab';
    $('v15-corpo').querySelectorAll('[data-fazer]').forEach(b => b.onclick = () => this.fazer(RECEITAS[+b.dataset.fazer], +b.dataset.q));
  },
  fazer(r, q) {
    if (!temPara(r, q)) { UI.toast('Falta material.'); return; }
    if (!canAdd(r.id, q)) { UI.toast('A mochila está cheia!'); return; }
    for (const [id, n] of r.usa) { if (id === 'madeira') gastaMadeira(n * q); else tiraItem(id, n * q); }
    addItem(r.id, q); SFX.chop && SFX.chop();
    UI.toast(`Você fez ${q > 1 ? q + 'x ' : ''}${ITEMS[r.id].name}. Selecione na mochila e toque perto para colocar.`);
    this.habilidades();
  },
  // ----- caixote -----
  abrirCaixote(o) {
    this.caixote = o;
    const itens = o.itens || (o.itens = []);
    const usado = itens.reduce((a, s) => a + s.n, 0);
    const cx = itens.map((s, i) => this.slotHTML(s.id, s.n, `data-cx="${i}"`)).join('') || '<span class="muted">Vazio.</span>';
    const mo = S.inv.map((s, i) => s ? this.slotHTML(s.id, s.n, `data-mo="${i}"`) : '').join('');
    const html = `<div class="lbl">No caixote: ${usado}/${CAIXOTE_MAX} itens <small class="muted">(cabem ${CAIXOTE_MAX} itens no total, de qualquer tipo)</small></div><div class="grid">${cx}</div><div class="lbl">Mochila — toque num item para guardar</div><div class="grid">${mo}</div><div class="muted v15-sub">Toque num item do caixote para pegar de volta. Para carregar o caixote, feche e segure o dedo em cima dele.</div>`;
    if (UI.modal === 'v15') $('v15-corpo').innerHTML = html; else if (!this.abrir('Caixote de madeira', html)) return;
    this.tela = 'cx';
    $('v15-corpo').querySelectorAll('[data-mo]').forEach(b => b.onclick = () => {
      const i = +b.dataset.mo, s = S.inv[i]; if (!s) return;
      const livre = CAIXOTE_MAX - itens.reduce((a, x) => a + x.n, 0);
      if (livre <= 0) { UI.toast('O caixote está cheio (20 itens).'); return; }
      const q = Math.min(livre, s.n), dest = itens.find(x => x.id === s.id);
      if (dest) dest.n += q; else itens.push({ id: s.id, n: q });
      s.n -= q; if (s.n <= 0) S.inv[i] = null; SFX.ui(); this.abrirCaixote(o);
    });
    $('v15-corpo').querySelectorAll('[data-cx]').forEach(b => b.onclick = () => {
      const s = itens[+b.dataset.cx]; if (!s) return;
      const sobra = addItem(s.id, s.n);
      if (sobra === s.n) { UI.toast('A mochila está cheia!'); return; }
      s.n = sobra; if (s.n <= 0) itens.splice(+b.dataset.cx, 1); SFX.ui(); this.abrirCaixote(o);
    });
  },
  // ----- estoque de lenha -----
  lenha() {
    const est = S.lenha || 0, mo = contaItem('madeira');
    const html = `<div class="v15-lenha"><img src="${iconURL('madeira')}" alt=""><div><b>Estoque de lenha: ${est}/${LENHA_MAX}</b><br><span class="muted">Na mochila: ${mo} madeira${mo === 1 ? '' : 's'}. Aqui só cabe madeira.</span></div></div>
      <div class="v15-bts"><button data-l="g">Guardar toda a madeira</button><button data-l="g10" class="sec">Guardar 10</button></div>
      <div class="v15-bts"><button data-l="p10" class="sec">Pegar 10</button><button data-l="p50" class="sec">Pegar 50</button><button data-l="p">Pegar tudo</button></div>`;
    if (UI.modal === 'v15') $('v15-corpo').innerHTML = html; else if (!this.abrir('Lenha da casa', html)) return;
    this.tela = 'lenha';
    $('v15-corpo').querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
      const a = b.dataset.l; let est = S.lenha || 0;
      if (a[0] === 'g') {
        const q = Math.min(a === 'g' ? contaItem('madeira') : Math.min(10, contaItem('madeira')), LENHA_MAX - est);
        if (est >= LENHA_MAX) UI.toast('O estoque está cheio (999).'); else if (q <= 0) UI.toast('Não há madeira na mochila.');
        else { tiraItem('madeira', q); S.lenha = est + q; SFX.chop && SFX.chop(); }
      } else {
        let q = a === 'p' ? est : Math.min(est, +a.slice(1));
        if (q <= 0) { UI.toast('O estoque está vazio.'); return; }
        const sobra = addItem('madeira', q); q -= sobra; S.lenha = est - q;
        if (sobra) UI.toast('A mochila está cheia!');
      }
      this.lenha();
    });
  },
};

// ---------- colocar cercas, portões e caixote ----------
function lugarLivre(tx, ty, paraCaixote = false) {
  if (tx < 1 || ty < 1 || tx >= MW - 1 || ty >= MH - 1) return false;
  const g = W.get(tx, ty);
  if (g === G.WATER || g === G.ROAD || g === G.BRIDGE || g === G.CLIFF || g === G.FOREST) return false;
  if (paraCaixote ? casaBloqueia(tx, ty) : inHouse(tx, ty)) return false;
  if (W.decorSet && W.decorSet.has(key(tx, ty))) return false;
  const o = S.objs.get(key(tx, ty));
  if (o && !['tuft', 'flor', 'weed'].includes(o.t)) return false;
  const s = S.soil.get(key(tx, ty)); if (s && s.crop) return false;
  const [px, py] = playerTile(); if (px === tx && py === ty) return false;
  // v21: nem encostado no corpo do jogador (senão ele fica preso)
  if (P1.x + 6 > tx * 16 && P1.x - 6 < tx * 16 + 16 && P1.y + 1 > ty * 16 && P1.y - 6 < ty * 16 + 16) return false;
  return true;
}
function colocarV15(tx, ty, it) {
  const sl = S.inv[S.sel]; if (!sl) return;
  if (!lugarLivre(tx, ty, it.place === 'caixote')) { UI.toast('Não dá para colocar aí.'); SFX.thud && SFX.thud(); return; }
  const k = key(tx, ty);
  if (it.place !== 'portao') { S.objs.delete(k); S.soil.delete(k); }
  if (it.place === 'cerca') S.objs.set(k, { t: 'fence', d: 'p', m: it.m, jog: true });
  else if (it.place === 'portao') {
    // v16: portão da folha de cercas, com 2 quadrados (deitado na cerca reta, em pé na cerca de cima para baixo)
    const cerca = (x, y) => ehCerca(S.objs.get(key(x, y)));
    const emPe = !cerca(tx - 1, ty) && !cerca(tx + 1, ty) && (cerca(tx, ty - 1) || cerca(tx, ty + 1));
    let ax = tx, ay = ty, bx = emPe ? tx : tx + 1, by = emPe ? ty + 1 : ty;
    if (!lugarLivre(bx, by)) { const cx = emPe ? tx : tx - 1, cy = emPe ? ty - 1 : ty; if (lugarLivre(cx, cy)) { ax = cx; ay = cy; bx = tx; by = ty; } else { UI.toast('O portão precisa de 2 quadrados livres.'); SFX.thud(); return; } }
    S.objs.delete(key(ax, ay)); S.objs.delete(key(bx, by)); S.soil.delete(key(ax, ay)); S.soil.delete(key(bx, by));
    S.objs.set(key(ax, ay), { t: 'portao', d: emPe ? 'v' : 'h', m: it.m, jog: true });
    S.objs.set(key(bx, by), { t: 'parte', ax, ay });
  }
  else if (it.place === 'caixote') S.objs.set(k, { t: 'caixote', itens: [], jog: true });
  else if (it.place === 'caixa_abelhas') { S.objs.set(k, { t: 'caixa_abelhas', jog: true }); UI.toast('Caixa de abelhas no lugar. Agora coloque uma abelha rainha.'); }
  removeSel(1); SFX.dig && SFX.dig(); burst(tx * 16 + 8, ty * 16 + 12, COL.woodL, 4);
}
// machado ou picareta: desfaz o que o jogador construiu e devolve o item
function desfazerV15(o, tx, ty) {
  if (o.t === 'caixote' && o.itens && o.itens.some(s => s.n > 0)) { UI.toast('Esvazie o caixote antes de desmontar.'); SFX.thud(); return; }
  if (o.t === 'caixa_abelhas') { if (!canAdd('caixa_abelhas', 1)) { UI.toast('A mochila está cheia!'); return; } S.objs.delete(key(tx, ty)); SFX.chop(); gain('caixa_abelhas', 1, tx, ty); if (o.rainha) { gain('abelha_rainha', 1, tx, ty); UI.toast('A rainha voltou para a mochila; a colmeia vai ter que se formar de novo.'); } return; }
  const id = o.t === 'caixote' ? 'caixote' : (o.t === 'portinha' || o.t === 'portao') ? (o.m === 'ferro' ? 'portao_ferro' : 'portao_madeira') : (o.m === 'ferro' ? 'cerca_arame' : 'cerca_madeira');
  if (!canAdd(id, 1)) { UI.toast('A mochila está cheia!'); return; }
  S.objs.delete(key(tx, ty));
  if (o.t === 'portao') for (const [kk, p] of [...S.objs]) if (p.t === 'parte' && p.ax === tx && p.ay === ty) S.objs.delete(kk);
  SFX.chop(); burst(tx * 16 + 8, ty * 16 + 8, COL.woodL, 5); gain(id, 1, tx, ty);
}

// ---------- carregar o caixote ----------
function andarEFazer(tx, ty, fn) {
  const [px, py] = playerTile();
  if (Math.abs(tx - px) <= 1 && Math.abs(ty - py) <= 1) { faceToward(tx, ty); fn(); return; }
  const goals = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [tx + a, ty + b]).filter(([x, y]) => walkable(x, y));
  const path = goals.length ? findPath(goals) : null;
  if (!path) { UI.toast('Não dá para chegar aí.'); return; }
  PATH = { steps: path, i: 0, act: null, fn: () => { faceToward(tx, ty); fn(); }, stuck: 0, lastD: 1e9 };
}
function segurarV15(tile) {
  let [tx, ty] = tile;
  if (P1.sentado) levantarV15();
  if (S.carrega) {
    const [px, py] = playerTile();
    if (tx === px && ty === py) { const [dx, dy] = DIRS[P1.dir]; tx += dx; ty += dy; }
    andarEFazer(tx, ty, () => {
      if (!lugarLivre(tx, ty, true)) { UI.toast('Não dá para soltar o caixote aí.'); return; }
      S.objs.delete(key(tx, ty)); S.objs.set(key(tx, ty), S.carrega); S.carrega = null; SFX.dig && SFX.dig(); buzz(20);
    });
    return true;
  }
  const o = S.objs.get(key(tx, ty));
  if (o && o.t === 'tree' && o.stage >= 1 && o.stage <= 3) { infoMuda(o, tx, ty); return true; } // v23: segurar na muda mostra as informações
  if (o && o.t === 'caixote') {
    andarEFazer(tx, ty, () => { const o2 = S.objs.get(key(tx, ty)); if (!o2 || o2.t !== 'caixote' || S.carrega) return; S.objs.delete(key(tx, ty)); S.carrega = o2; SFX.ui(); buzz(20); UI.toast('Carregando o caixote. Segure o dedo num lugar livre para soltar.'); });
    return true;
  }
  return false;
}
function precisaSegurarV15(tile) { const o = S.objs.get(key(tile[0], tile[1])); return !!S.carrega || (o && (o.t === 'caixote' || (o.t === 'tree' && o.stage >= 1 && o.stage <= 3))); }

// ---------- cadeira ----------
function sentarV15() {
  if (S.carrega) { UI.toast('Solte o caixote antes de sentar.'); return; }
  P1.sentado = true; P1.dir = 'down'; PATH = null;
  P1.x = CADEIRA.x * 16 + 12; P1.y = CADEIRA.y * 16 + 12; SFX.ui();
}
function levantarV15() { if (!P1.sentado) return; P1.sentado = false; P1.x = CADEIRA.x * 16 - 8; P1.y = CADEIRA.y * 16 + 11; }

// ---------- interações da v15 (chamada no começo de interact) ----------
function interactV15(o, tx, ty) {
  if (o && o.t === 'cadeira') { sentarV15(); return true; }
  if (ehLenha(tx, ty)) { V15UI.lenha(); return true; }
  if (o && o.t === 'caixote') { V15UI.abrirCaixote(o); return true; }
  if (o && o.t === 'caixa_abelhas') { interactCaixa(o, tx, ty); return true; }
  return false;
}
function especialV15(o, tx, ty) { return ehLenha(tx, ty) || (o && (o.t === 'cadeira' || o.t === 'caixote' || o.t === 'caixa_abelhas')); }

// ---------- desenho: jogador sentado, caixote nas mãos, setinhas ----------
function desenharSentado(ctx) {
  // senta: o corpo vai até os joelhos e a frente do assento e os pés da cadeira ficam na frente
  const img = (vestido() && SPR.playerApi ? SPR.playerApi : SPR.player).down[0], cx = CADEIRA.x * 16 + 1, cy = CADEIRA.y * 16 - 10;
  // v16: tronco no assento e as canelas com os pés pendurados na frente (joelhos dobrados)
  ctx.drawImage(img, 0, 0, 16, 22, cx + 3, cy - 8, 16, 22);
  ctx.drawImage(img, 0, 25, 16, 7, cx + 3, cy + 13, 16, 7);
}
function desenharCarga(ctx, depois) {
  if (!S.carrega || !SPR.caixote) return;
  const cima = P1.dir === 'up';
  if (depois === cima) return;
  const bob = P1.moving ? (Math.floor(P1.walkT * 7) % 2) : 0;
  ctx.drawImage(SPR.caixote, Math.round(P1.x - 7), Math.round(P1.y - (cima ? 31 : 21)) + bob, 13, 15);
}
function desenharSetinhas(ctx) {
  if (!SPR.setinha || !UI.started || P1.sentado) return;
  const px = P1.x / 16, py = (P1.y - 3) / 16;
  const perto = (x, y) => Math.abs(px - (x + 0.5)) < 2 && Math.abs(py - (y + 0.5)) < 2;
  const b = Math.round(Math.sin(animT * 6) * 1.5);
  const alvos = [];
  if (perto(CADEIRA.x, CADEIRA.y)) alvos.push([CADEIRA.x * 16 + 8, CADEIRA.y * 16 - 16]);
  if (LENHA.some(([x, y]) => perto(x, y))) alvos.push([LENHA[0][0] * 16 + 16, LENHA[0][1] * 16 - 24]);
  for (const [x, y] of alvos) ctx.drawImage(SPR.setinha, x - 4, y + b);
}
