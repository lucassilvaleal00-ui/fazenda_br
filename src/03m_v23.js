// ===================== v23 =====================
// Mudas das árvores da fazenda (vendidas no Comércio, plantar, regar, informações),
// Catálogo (árvores e arbustos da fazenda), abelha rainha e caixa de abelhas.
const V23 = {};
function carregarV23() {
  const t = [];
  for (const k in V23_PNG) t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); V23[k] = c; ok(); }; im.onerror = () => ok(); im.src = V23_PNG[k]; }));
  return Promise.all(t);
}
function iconeDe(img) {
  // cabe a imagem inteira num ícone 16x16 (sem distorcer)
  const s = Math.min(16 / img.width, 16 / img.height, 1);
  const [c, x] = makeCanvas(16, 16); x.imageSmoothingEnabled = false;
  const w = Math.round(img.width * s), h = Math.round(img.height * s);
  x.drawImage(img, (16 - w) >> 1, (16 - h) >> 1, w, h); return c;
}
// v24: tira a borda escura de 1 pixel em volta de um desenho
function semBorda(src) {
  if (!src || !src.getContext) return src;
  const [c, x] = makeCanvas(src.width, src.height); x.drawImage(src, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data, W_ = c.width, H_ = c.height;
  const a = (i, j) => i >= 0 && j >= 0 && i < W_ && j < H_ && p[(j * W_ + i) * 4 + 3] > 40;
  const tirar = [];
  for (let j = 0; j < H_; j++) for (let i = 0; i < W_; i++) {
    const k = (j * W_ + i) * 4; if (p[k + 3] <= 40) continue;
    const borda = !a(i - 1, j) || !a(i + 1, j) || !a(i, j - 1) || !a(i, j + 1);
    if (borda && p[k] + p[k + 1] + p[k + 2] < 200) tirar.push(k);
  }
  for (const k of tirar) p[k + 3] = 0;
  x.putImageData(d, 0, 0); return c;
}
function aplicarV23() {
  if (V23.muda) {
    // v24: a muda enviada é só o ícone da mochila e do Comércio; no chão continuam as fases de antes
    for (const kind in WILD_TREES) SPR.icon['muda_' + kind] = V23.muda;
  }
  if (V23.mel_pote) SPR.icon.mel = V23.mel_pote;
  // ícone do Catálogo (livro): não veio imagem para ele
  SPR.icon._catalogo = sprite(16, 16, c => {
    R(c, 2, 2, 12, 12, '#2f6b26'); R(c, 2, 2, 12, 1, '#4f9a3a'); R(c, 2, 2, 2, 12, '#1f4d1a');
    R(c, 4, 13, 10, 2, '#f2ead2'); R(c, 4, 14, 10, 1, '#d8ccaa');
    R(c, 7, 5, 4, 3, '#8fd16a'); R(c, 8, 8, 2, 3, '#7a5030'); P(c, 9, 4, '#8fd16a'); P(c, 6, 6, '#62b23e');
    R(c, 5, 11, 7, 1, '#d8b86a');
  });
  if (V23.rainha) SPR.icon.abelha_rainha = V23.rainha;
  if (V23.caixa_abelhas) { V23.caixa_abelhas = semBorda(V23.caixa_abelhas); SPR.icon.caixa_abelhas = iconeDe(V23.caixa_abelhas); }
  if (SPR.poco) SPR.poco = semBorda(SPR.poco); // v24: sem a borda preta
  if (typeof iconCache !== 'undefined') for (const k in iconCache) delete iconCache[k];
  SPR.chaoIco = {};
}

// ---------- mudas ----------
const FASES_ARVORE = ['Semente brotando', 'Muda', 'Arbusto', 'Arvorezinha', 'Árvore adulta'];
function regadaHoje(o) { return o.regada === S.day || S.weather === 'chuva'; }
// dias que faltam, em média, para virar adulta (com e sem regar todo dia)
function diasParaAdulta(o) {
  const p = (WILD_TREES[o.kind] && WILD_TREES[o.kind].cresce) || 0.2;
  let seco = 0, molhado = 0;
  for (let s = o.stage; s < 4; s++) {
    const m = [2, 1, 1, 2][s];
    seco += Math.max(m, 1) + (1 - p) / p;
    const p2 = Math.min(1, p * 1.5);
    molhado += Math.max(Math.ceil(m / 2), 1) + (1 - p2) / p2;
  }
  return [Math.round(seco), Math.round(molhado)];
}
function plantarMuda(tx, ty, it) {
  const k = key(tx, ty), oo = S.objs.get(k);
  if (!tillable(tx, ty) || (oo && oo.t !== 'tuft' && oo.t !== 'flor') || S.soil.has(k) || inHouse(tx, ty) || !lugarLivre(tx, ty)) { UI.toast('Não dá para plantar aqui.'); return; }
  S.objs.set(k, { t: 'tree', kind: it.tree, stage: 1, hp: 10, d: 0, planta: true });
  removeSel(1); SFX.plant(); burst(tx * 16 + 8, ty * 16 + 12, COL.tilledL, 5);
  UI.toast(`Muda de ${WILD_TREES[it.tree].name} plantada. Regue todo dia para crescer mais rápido.`);
}
function regarMuda(o, tx, ty) {
  if (regadaHoje(o)) { infoMuda(o, tx, ty); return; }
  if (S.water <= 0) { UI.toast('O regador está vazio. Encha no poço ou na água do lago.'); SFX.thud(); return; }
  S.water--; o.regada = S.day; splash(tx * 16 + 8, ty * 16 + 10, 6); SFX.water(); UI.refreshStatus();
  UI.toast('Muda regada! Hoje ela cresce mais rápido.');
}
function infoMuda(o, tx, ty) {
  const conhecida = o.planta || o.stage >= 4;
  const nome = conhecida ? WILD_TREES[o.kind].name : 'espécie desconhecida';
  const [seco, molhado] = diasParaAdulta(o);
  const c = CATALOGO_ARVORES[o.kind] || {};
  UI.dialog(`<div class="big">Muda — ${nome}</div>
    <b>Fase:</b> ${FASES_ARVORE[o.stage]} (${o.stage + 1} de 5)<br>
    <b>Regada hoje:</b> ${regadaHoje(o) ? (S.weather === 'chuva' ? 'sim (choveu)' : 'sim') : 'não'}<br>
    <b>Para virar árvore adulta:</b> uns ${seco} dias sem regar, ou uns ${molhado} dias regando todo dia.<br>
    ${conhecida && c.cresce ? `<b>Crescimento:</b> ${c.cresce}<br>` : ''}
    ${conhecida && c.da ? `<b>Quando adulta dá:</b> ${c.da}<br>` : ''}
    <span class="muted">Não cresce colada em outra árvore adulta. A enxada arranca a muda e ela vai para a mochila${o.planta ? '' : ' (aí você descobre a espécie)'}.</span>`, [['Fechar']]);
}
function cavarMuda(o, tx, ty) {
  const id = o.stage >= 1 ? 'muda_' + o.kind : WILD_TREES[o.kind].seed; // v24: semente na fase 1 do jogador (0 aqui); muda da fase 2 em diante
  if (!canAdd(id, 1)) { UI.toast('A mochila está cheia!'); return; }
  S.objs.delete(key(tx, ty)); burst(tx * 16 + 8, ty * 16 + 10, COL.tilledL, 7); SFX.dig(); gain(id, 1, tx, ty);
}
// toque numa muda (fases 1 a 3): enxada desenterra, regador (ou troca automática) rega, o resto mostra as informações
function mudaToque(o, tx, ty, it) {
  if (it && it.tool === 'hoe') { cavarMuda(o, tx, ty); return true; }
  const temRegador = S.inv.findIndex(sl => sl && ITEMS[sl.id].tool === 'can');
  if (it && it.tool === 'can') { regarMuda(o, tx, ty); return true; }
  if (S.autoTool && !regadaHoje(o) && temRegador >= 0 && it && it.cat === 'ferramenta') { S.sel = temRegador; UI.refreshHotbar(); regarMuda(o, tx, ty); return true; }
  infoMuda(o, tx, ty); return true;
}

// ---------- catálogo ----------
const CATALOGO_ARVORES = {
  brauna: { sci: 'Melanoxylon brauna', txt: 'Árvore da Mata Atlântica de madeira escura e muito dura, usada em postes e vigas.', cresce: 'devagar', da: '40 madeiras e sementes' },
  angico: { sci: 'Anadenanthera colubrina', txt: 'Comum no Cerrado e na Caatinga. Cresce rápido e tem casca rica em tanino.', cresce: 'rápido', da: '40 madeiras e sementes' },
  craibeira: { sci: 'Tabebuia aurea', txt: 'Ipê-amarelo da Caatinga, de flores amarelas. Gosta de beira de rio.', cresce: 'médio', da: '40 madeiras e sementes' },
  jurema: { sci: 'Mimosa tenuiflora', txt: 'Jurema-preta, árvore resistente da Caatinga. Uma das que crescem mais rápido.', cresce: 'muito rápido', da: '40 madeiras e sementes' },
  mogno: { sci: 'Swietenia macrophylla', txt: 'Mogno-brasileiro, madeira nobre da Amazônia. É a que mais demora para crescer.', cresce: 'muito devagar', da: '40 madeiras e sementes' },
  seringueira: { sci: 'Hevea brasiliensis', txt: 'Árvore da Amazônia de onde se tira o látex da borracha.', cresce: 'médio', da: '40 madeiras e sementes' },
  palmeira: { sci: 'Cocos nucifera', txt: 'Coqueiro. Dá até 4 cocos de cada vez; toque no pé para colher.', cresce: 'médio', da: 'cocos, 40 madeiras' },
};
const CATALOGO_ARBUSTOS = {
  verde: { nome: 'Arbusto verde', txt: 'Arbusto da mata. Não dá fruto; o machado tira 5 madeiras e a foice corta quando ainda é pequeno.', fruto: null },
  vermelha: { nome: 'Amora vermelha', txt: 'Dá amoras vermelhas que amadurecem aos poucos (até 5). Toque no arbusto para colher.', fruto: 'amora' },
  roxa: { nome: 'Amora roxa', txt: 'Dá amoras roxas que amadurecem aos poucos (até 5). Toque no arbusto para colher.', fruto: 'amora_roxa' },
};
const _thumb = {};
function thumbURL(chave, fn) {
  if (_thumb[chave]) return _thumb[chave];
  try { const c = fn(); if (c) _thumb[chave] = c.toDataURL(); } catch (e) { }
  return _thumb[chave] || '';
}
function contarFazenda() {
  const arv = {}, arb = {};
  for (const [k, o] of S.objs) {
    if (o.t === 'tree' && WILD_TREES[o.kind]) {
      const a = arv[o.kind] || (arv[o.kind] = { adultas: 0, jovens: 0, plantadas: 0, colmeias: 0 });
      if (o.stage >= 4) a.adultas++; else if (o.stage >= 1 || o.planta) a.jovens++;
      if (o.planta) a.plantadas++;
      if (o.colmeia) a.colmeias++;
    } else if (o.t === 'arbusto') {
      const [x, y] = k.split(',').map(Number), e = o.esp || especieArbusto(x, y);
      const b = arb[e] || (arb[e] = { grandes: 0, novos: 0 });
      if (o.stage >= 4) b.grandes++; else b.novos++;
    }
  }
  return { arv, arb };
}
V15UI.catAba = 'Árvores';
V15UI.catalogo = function () {
  const { arv, arb } = contarFazenda();
  const abas = ['Árvores', 'Arbustos'].map(a => `<button class="v15-aba${a === this.catAba ? ' on' : ''}" data-cat="${a}">${a}</button>`).join('');
  let corpo = '';
  if (this.catAba === 'Árvores') {
    const tem = Object.keys(WILD_TREES).filter(k => arv[k]);
    corpo = tem.map(k => {
      const a = arv[k], c = CATALOGO_ARVORES[k] || {}, W_ = WILD_TREES[k];
      const img = thumbURL('arv_' + k, () => treeImg(k, 3, 5));
      const [seco, molhado] = diasParaAdulta({ kind: k, stage: 1 });
      return `<div class="v23-cat"><div class="v23-thumb"><img src="${img}" alt=""></div><div class="v23-ctx"><b>${W_.name}</b> <i class="muted">${c.sci || ''}</i><br>${c.txt || ''}<br>
        <span class="v23-num">Na fazenda: <b>${a.adultas}</b> adulta${a.adultas === 1 ? '' : 's'}, <b>${a.jovens}</b> muda${a.jovens === 1 ? '' : 's'}${a.plantadas ? ` (${a.plantadas} plantada${a.plantadas === 1 ? '' : 's'} por você)` : ''}${a.colmeias ? `, ${a.colmeias} com colmeia` : ''}</span><br>
        <small>Cresce ${c.cresce || ''}: da muda à árvore em uns ${seco} dias (regando todo dia, uns ${molhado}). Dá ${c.da || '40 madeiras'}. Semente: ${ITEMS[W_.seed] ? ITEMS[W_.seed].name : W_.seed}.</small></div></div>`;
    }).join('') || '<span class="muted">Nenhuma árvore na fazenda ainda.</span>';
    const faltam = Object.keys(WILD_TREES).length - tem.length;
    if (faltam > 0) corpo += `<div class="muted v15-sub">Ainda faltam ${faltam} espécie${faltam === 1 ? '' : 's'} na fazenda. Plante e ela aparece aqui.</div>`;
  } else {
    const tem = Object.keys(CATALOGO_ARBUSTOS).filter(k => arb[k]);
    corpo = tem.map(k => {
      const b = arb[k], c = CATALOGO_ARBUSTOS[k];
      const img = thumbURL('arb_' + k, () => bushImg(0, 0, 0));
      return `<div class="v23-cat"><div class="v23-thumb"><img src="${img}" alt="">${c.fruto ? `<img class="v23-fruto" src="${iconURL(c.fruto)}" alt="">` : ''}</div><div class="v23-ctx"><b>${c.nome}</b><br>${c.txt}<br>
        <span class="v23-num">Na fazenda: <b>${b.grandes}</b> grande${b.grandes === 1 ? '' : 's'}, <b>${b.novos}</b> crescendo</span></div></div>`;
    }).join('') || '<span class="muted">Nenhum arbusto na fazenda ainda.</span>';
  }
  const html = `<div class="v15-abas">${abas}</div><div class="v23-lista">${corpo}</div>`;
  if (UI.modal === 'v15') $('v15-corpo').innerHTML = html; else if (!this.abrir('Catálogo', html)) return;
  this.tela = 'catalogo';
  $('v15-corpo').querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { SFX.ui(); this.catAba = b.dataset.cat; this.catalogo(); });
};

// ---------- caixa de abelhas ----------
const CAIXA = { formar: 3, ciclo: 4 }; // 3 dias para formar a colmeia; mel a cada 4 dias (como a casa de abelhas do Stardew), o ano todo
function caixaSprite(o, tx, ty) {
  const im = V23.caixa_abelhas; if (!im) return null;
  if (o.ativa) { W._colmVis = W._colmVis || []; W._colmVis.push([tx * 16 + 8, ty * 16 + 16 - im.height + 8, tx, ty]); }
  return [im, tx * 16 + 8 - (im.width >> 1), ty * 16 + 16 - im.height];
}
function caixaPronta(o) { return o.ativa && o.mel; }
function interactCaixa(o, tx, ty) {
  const sl = S.inv[S.sel];
  if (!o.rainha) {
    if (sl && sl.id === 'abelha_rainha') {
      sl.n--; if (sl.n <= 0) S.inv[S.sel] = null; o.rainha = true; o.dias = 0; UI.refreshHotbar(); SFX.ui();
      UI.toast(`A abelha rainha entrou na caixa! Em ${CAIXA.formar} dias a colmeia fica pronta.`); return;
    }
    UI.message('Caixa de abelhas vazia.\nColoque uma abelha rainha: selecione a rainha e toque na caixa.\nA rainha vem das colmeias das árvores, quando você derruba uma.'); return;
  }
  if (!o.ativa) { UI.toast(`A colmeia está se formando: falta${CAIXA.formar - o.dias === 1 ? '' : 'm'} ${CAIXA.formar - o.dias} dia${CAIXA.formar - o.dias === 1 ? '' : 's'}.`); return; }
  if (!o.mel) { const f = CAIXA.ciclo - (o.ciclo || 0); UI.toast(`As abelhas estão fazendo mel: pronto em ${f} dia${f === 1 ? '' : 's'}.`); return; }
  if (!canAdd('mel', 1)) { UI.toast('A mochila está cheia!'); return; }
  o.mel = false; o.ciclo = 0; gain('mel', 1, tx, ty); SFX.harvest();
  // colher sem a roupa: as abelhas atacam
  W.enxame = { t: 2.6, x: tx * 16 + 8, y: ty * 16 - 8 };
  noise(0.6, 0.03, 300, 'bandpass');
  if (!vestido()) { const dano = 15; S.energy = Math.max(-15, S.energy - dano); _ataqueT = 1; buzz([40, 30, 40]); tone(420, 0.12, 'square', 0.04, -200); UI.toast(`Ai! As abelhas te picaram! (-${dano} de energia) Use a roupa de apicultor.`); UI.refreshStatus(); }
}
function caixasNoite() {
  for (const o of S.objs.values()) {
    if (o.t !== 'caixa_abelhas' || !o.rainha) continue;
    if (!o.ativa) { o.dias = (o.dias || 0) + 1; if (o.dias >= CAIXA.formar) { o.ativa = true; o.ciclo = 0; } continue; }
    if (!o.mel) { o.ciclo = (o.ciclo || 0) + 1; if (o.ciclo >= CAIXA.ciclo) o.mel = true; }
  }
}
// potinho de mel balançando em cima da caixa pronta
function desenharMelPronto(ctx) {
  if (!V23.mel_pote) return;
  const t = animT;
  for (const [k, o] of S.objs) {
    if (o.t !== 'caixa_abelhas' || !caixaPronta(o)) continue;
    const [x, y] = k.split(',').map(Number);
    if (Math.abs(x * 16 - P1.x) > 420 || Math.abs(y * 16 - P1.y) > 420) continue;
    // v24: o mel aparece dentro de um balão (folha de balões enviada)
    const im = V23.balao_mel || V23.mel_pote;
    const by = y * 16 + 16 - (V23.caixa_abelhas ? V23.caixa_abelhas.height : 32) - im.height - 1 + Math.round(Math.sin(t * 3) * 1.5);
    ctx.drawImage(im, x * 16 + 8 - (im.width >> 1), by);
  }
}
