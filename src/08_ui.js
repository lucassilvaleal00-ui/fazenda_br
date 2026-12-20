// ===== Fazenda Br — interface, controles, sons e laço principal =====
const $ = id => document.getElementById(id);
const IS_TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

// ---------- sons simples (sintetizados) ----------
let AC = null, muted = false;
try { muted = localStorage.getItem('fazendabr_mudo') === '1'; } catch (e) { }
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type = 'square', vol = 0.05, slide = 0, delay = 0) {
  if (muted) return; const a = audio(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol = 0.08, freq = 800, type = 'lowpass', delay = 0) {
  if (muted) return; const a = audio(); if (!a) return;
  const t = a.currentTime + delay, len = Math.floor(a.sampleRate * dur);
  const b = a.createBuffer(1, len, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = type; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f).connect(g).connect(a.destination); s.start(t);
}
const SFX = {
  dig: () => { noise(.12, .12, 500); tone(90, .1, 'triangle', .06, -30); },
  water: () => noise(.25, .07, 2500, 'bandpass'),
  chop: () => { tone(180, .07, 'square', .04, -80); noise(.06, .08, 1200); },
  pick: () => { tone(900, .08, 'triangle', .05, -200); noise(.05, .06, 3000, 'highpass'); },
  cut: () => noise(.12, .07, 3500, 'highpass'),
  swish: () => noise(.1, .03, 2500, 'bandpass'),
  thud: () => tone(70, .08, 'triangle', .05),
  harvest: () => { tone(520, .07, 'square', .04); tone(780, .09, 'square', .04, 0, .06); },
  plant: () => { noise(.06, .06, 600); tone(300, .06, 'triangle', .04, 120); },
  fall: () => { noise(.6, .12, 400); tone(80, .5, 'sawtooth', .04, -40, .2); },
  rustle: () => noise(.25, .05, 1800, 'bandpass'),
  eat: () => { tone(300, .05, 'square', .04); tone(260, .05, 'square', .04, 0, .08); tone(320, .06, 'square', .04, 0, .16); },
  ui: () => tone(660, .04, 'square', .03),
  sleep: () => { [392, 330, 262].forEach((f, i) => tone(f, .25, 'triangle', .05, 0, i * .18)); }
};

// ---------- interface (pensada para celular) ----------
const iconCache = {};
function iconURL(id) {
  if (!iconCache[id]) iconCache[id] = SPR.icon[id] ? SPR.icon[id].toDataURL() : '';
  return iconCache[id];
}
function makeSlot(i, onTap) {
  const d = document.createElement('div'); d.className = 'slot'; d.dataset.i = i;
  d.innerHTML = '<img alt=""><span class="n"></span>';
  // toque curto seleciona; arrastar a barra para o lado não seleciona
  let sx = 0, sy = 0, moved = false;
  d.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; moved = false; });
  d.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) moved = true; });
  d.addEventListener('pointerup', e => { if (!moved) { e.preventDefault(); onTap(i); } });
  return d;
}
function paintSlot(el, s) {
  const img = el.querySelector('img'); img.src = s ? iconURL(s.id) : ''; img.style.visibility = s ? 'visible' : 'hidden';
  el.querySelector('.n').textContent = s && s.n > 1 ? s.n : '';
}
const UI = {
  started: false, paused: false, modal: null, invPick: -1,
  modalOpen() { return !!this.modal; },
  init() {
    SPR.icon._sol = sprite(16, 16, c => { blob(c, 8, 8, 4, 4, RP.yellow); for (let a = 0; a < 8; a++) P(c, 8 + Math.cos(a * Math.PI / 4) * 6.5, 8 + Math.sin(a * Math.PI / 4) * 6.5, RP.orange.base); });
    SPR.icon._chuva = sprite(16, 16, c => { blob(c, 6, 6, 4, 3, RP.cobble, false); blob(c, 10, 6, 4, 3.5, RP.cobble); [[4, 11], [8, 12], [12, 11], [6, 14], [10, 14]].forEach(([x, y]) => R(c, x, y, 1, 2, RP.water.l)); });
    SPR.icon._moeda = sprite(16, 16, c => { blob(c, 8, 8, 5, 5, RP.yellow); R(c, 7, 6, 2, 4, RP.yellow.d); });
    SPR.icon._mochila = sprite(16, 16, c => {
      const b = RP.wood; R(c, 3, 5, 10, 10, b.base); R(c, 3, 5, 2, 10, b.l); R(c, 11, 5, 2, 10, b.d);
      R(c, 4, 3, 8, 3, b.d); R(c, 6, 1, 4, 3, b.dd); R(c, 7, 2, 2, 1, b.l);
      R(c, 4, 9, 8, 4, RP.terracota.base); R(c, 4, 9, 8, 1, RP.terracota.l); R(c, 7, 10, 2, 2, RP.yellow.base);
    });
    const hb = $('hotbar');
    for (let i = 0; i < INV_SIZE; i++) hb.appendChild(makeSlot(i, i => { S.sel = i; SFX.ui(); buzz(8); UI.refreshHotbar(); })); // v21: a barra mostra todos os itens da mochila
    // v14: um espaço extra na barra mostra o item escolhido na mochila quando ele não está entre os 12 primeiros
    { const ex = makeSlot(-1, () => {}); ex.id = 'hot-extra'; ex.style.display = 'none'; hb.appendChild(ex); }
    $('btn-menu').addEventListener('click', () => UI.openMenu());
    $('btn-bag').addEventListener('click', () => UI.openInv());
    $('inv-close').addEventListener('click', () => UI.closeInv());
    $('btn-loja').addEventListener('click', () => { SFX.ui(); V15UI.loja(); });
    $('btn-hab').addEventListener('click', () => { SFX.ui(); V15UI.habilidades(); });
    $('btn-cat').addEventListener('click', () => { SFX.ui(); V15UI.catalogo(); });
    $('v15-close').addEventListener('click', () => { SFX.ui(); V15UI.fechar(); });
    $('inv-sort').addEventListener('click', () => UI.sortInv());
    $('inv-lixo').addEventListener('click', () => UI.lixo());
    $('m-continue').addEventListener('click', () => UI.closeMenu());
    $('m-zin').addEventListener('click', () => { setZoom(-1); SFX.ui(); });
    $('m-zout').addEventListener('click', () => { setZoom(1); SFX.ui(); });
    $('clock').addEventListener('click', () => { SFX.ui(); abrirCalendario(); });
    $('z-in').addEventListener('click', () => { setZoom(-1); SFX.ui(); });
    $('z-out').addEventListener('click', () => { setZoom(1); SFX.ui(); });
    this.refreshZoom();
    $('m-auto').addEventListener('click', () => { S.autoTool = !S.autoTool; SFX.ui(); UI.refreshMenu(); });
    $('m-mute').addEventListener('click', () => { muted = !muted; try { localStorage.setItem('fazendabr_mudo', muted ? '1' : '0'); } catch (e) { } UI.refreshMenu(); SFX.ui(); });
    $('m-full').addEventListener('click', () => {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement).catch(() => UI.toast('Este navegador não deixa usar tela cheia.'));
      } catch (e) { UI.toast('Este navegador não deixa usar tela cheia.'); }
      setTimeout(() => UI.refreshMenu(), 300);
    });
    $('m-help').addEventListener('click', () => { UI.closeMenu(); UI.help(); });
    $('m-title').addEventListener('click', () => { UI.closeMenu(); UI.confirmTitle(); });
    $('ico-sun').src = iconURL('_sol'); $('ico-coin').src = iconURL('_moeda'); $('ico-bag').src = iconURL('_mochila');
    $('ico-loja').src = iconURL('_loja'); $('ico-hab').src = iconURL('_lampada'); $('ico-cat').src = iconURL('_catalogo'); $('ico-lixo').src = iconURL('_lixo');
  },
  refreshHotbar() {
    const slots = $('hotbar').children;
    for (let i = 0; i < INV_SIZE; i++) { paintSlot(slots[i], S.inv[i]); slots[i].classList.toggle('sel', i === S.sel); slots[i].style.display = S.inv[i] ? '' : 'none'; }
    { const ex = $('hot-extra'); if (ex) ex.style.display = 'none'; }
    const it = selItem();
    $('selname').textContent = it ? it.name : '';
    const sel = slots[S.sel]; if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (this.modal === 'inv') this.drawInv();
  },
  refreshStatus() {
    const wd = DAYS_PT[(S.day - 1) % 7];
    $('c-day').textContent = `${wd} ${S.day}`;
    $('c-season').textContent = MESES[S.mes || 0] + (S.year > 1 ? ` · Ano ${S.year}` : '');
    $('ico-sun').src = iconURL(S.weather === 'chuva' ? '_chuva' : '_sol');
    const t = Math.floor(S.time / 10) * 10, h = Math.floor(t / 60) % 24, m = t % 60;
    $('c-time').textContent = `${h}:${String(m).padStart(2, '0')}`;
    $('c-money').textContent = S.money.toLocaleString('pt-BR');
    const e = clamp(S.energy / MAX_ENERGY, 0, 1);
    $('energy-fill').style.width = (e * 100) + '%';
    $('energy-fill').style.background = e > .5 ? '#5fc23c' : e > .2 ? '#f2b53a' : '#e2483b';
    $('water-fill').style.width = (S.water / MAX_WATER * 100) + '%';
  },
  toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    const box = $('toasts'); box.appendChild(t);
    while (box.children.length > 2) box.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
  },
  dialog(html, buttons) {
    this.modal = 'dialog'; HOLD.on = false;
    $('dlg-text').innerHTML = html;
    const b = $('dlg-btns'); b.innerHTML = '';
    for (const [label, fn, cls] of buttons) {
      const btn = document.createElement('button'); btn.textContent = label; if (cls) btn.className = cls;
      btn.addEventListener('click', () => { SFX.ui(); UI.closeDialog(); fn && fn(); });
      b.appendChild(btn);
    }
    $('dialog').classList.add('show');
  },
  closeDialog() { $('dialog').classList.remove('show'); if (this.modal === 'dialog') this.modal = null; },
  message(text) { this.dialog(text.replace(/\n/g, '<br>'), [['OK']]); },
  askSleep() {
    this.dialog('Entrar em casa e <b>dormir</b> até amanhã?<br><small>O jogo é salvo quando você dorme.</small>', [
      ['Dormir', () => { SFX.sleep(); fadeThen(() => sleep()); }], ['Ainda não', null, 'sec']]);
  },
  askEat(it) { this.dialog(`Comer <b>${it.name}</b>?<br><small>+${it.energy} de energia</small>`, [['Comer', () => eat(it)], ['Não', null, 'sec']]); },
  morning(passedOut, lost, ok) {
    this.refreshStatus(); this.refreshHotbar();
    const wd = DAYS_PT[(S.day - 1) % 7];
    let msg = `<div class="big">${wd} ${S.day} · ${MESES[S.mes || 0]}${S.year > 1 ? ' · Ano ' + S.year : ''}</div>`;
    msg += S.weather === 'chuva' ? 'O céu está fechando: hoje vai chover e a chuva rega a plantação.' : 'Dia de sol na Fazenda Br. Lembre de regar a plantação.';
    if (passedOut) msg += `<br><br>Você desmaiou de cansaço às 2h e foi levado para casa.${lost ? `<br>Perdeu ${lost} g.` : ''}`;
    msg += `<br><small>${ok ? 'Jogo salvo.' : 'Não foi possível salvar neste navegador.'}</small>`;
    this.dialog(msg, [['Bom dia!']]);
  },
  // ----- menu -----
  openMenu() {
    if (!this.started || this.modal) return;
    this.modal = 'menu'; HOLD.on = false; SFX.ui();
    this.refreshMenu(); $('menu').classList.add('show');
  },
  closeMenu() { $('menu').classList.remove('show'); if (this.modal === 'menu') this.modal = null; },
  refreshMenu() {
    $('m-auto').textContent = S.autoTool ? 'Ligado' : 'Desligado';
    $('m-mute').textContent = muted ? 'Desligado' : 'Ligado';
    $('m-full').textContent = document.fullscreenElement ? 'Sair' : 'Ativar';
    this.refreshZoom();
  },
  refreshZoom() {
    for (const [a, b] of [['m-zin', 'z-in'], ['m-zout', 'z-out']]) {
      const lim = a === 'm-zin' ? zoomLevel === 0 : zoomLevel === ZOOM_TILES.length - 1;
      if ($(a)) $(a).disabled = lim; if ($(b)) $(b).disabled = lim;
    }
  },
  confirmTitle() {
    this.dialog('Voltar à tela inicial?<br><small>O jogo fica salvo do jeito que está agora.</small>', [
      ['Voltar', () => { saveGame(); location.reload(); }, 'sec'], ['Cancelar']]);
  },
  help() {
    const tc = `<table class="help">
      <tr><td>Andar</td><td>Toque num lugar do mapa, ou use o controle redondo</td></tr>
      <tr><td>Zoom</td><td>Botões + e − embaixo do menu, ou pinça com dois dedos</td></tr>
      <tr><td>Usar</td><td>Toque no quadrado ao lado do personagem, ou no botão verde. Segure para repetir.</td></tr>
      <tr><td>Ação</td><td>Botão amarelo: colher, plantar, entrar em casa, ler placas</td></tr>
      <tr><td>Itens</td><td>Toque na barra de baixo; arraste para o lado para ver mais</td></tr>
      <tr><td>Mochila</td><td>Botão Mochila, ao lado da barra</td></tr></table>`;
    const pc = `<table class="help">
      <tr><td>Andar</td><td>W A S D, setas, ou clique no mapa</td></tr>
      <tr><td>Usar</td><td>Clique no quadrado ao lado, C ou Espaço</td></tr>
      <tr><td>Ação</td><td>Clique direito, X ou Enter</td></tr>
      <tr><td>Itens</td><td>1 a 0, - e =, ou rodinha do mouse</td></tr>
      <tr><td>Mochila e menu</td><td>E ou Tab; Esc</td></tr></table>`;
    this.dialog(`<div class="big">Como jogar</div>${IS_TOUCH ? tc : pc}<small>Com "trocar ferramenta sozinho" ligado, o jogo pega a foice para o mato, a picareta para as pedras, o machado para galhos e o regador para a terra seca.</small>`, [['Entendi']]);
  },
  // ----- mochila -----
  openInv() {
    if (!this.started || this.modal) return;
    this.modal = 'inv'; this.invPick = -1; HOLD.on = false; SFX.ui();
    $('inv').classList.add('show'); this.drawInv(); this.invInfo(S.sel);
  },
  closeInv() { $('inv').classList.remove('show'); this.modal = null; this.invPick = -1; this.refreshHotbar(); },
  // v14: mochila em duas partes (ferramentas e outros itens); tocar escolhe o item e mostra o que é, sem mudar a ordem
  drawInv() {
    const fer = $('gridFer'), its = $('gridItens'); fer.innerHTML = ''; its.innerHTML = '';
    const ehFer = s => s && ITEMS[s.id] && ITEMS[s.id].cat === 'ferramenta';
    const cel = i => { const el = makeSlot(i, j => UI.invClick(j)); paintSlot(el, S.inv[i]); el.classList.toggle('sel', i === S.sel); return el; };
    S.inv.forEach((s, i) => { if (ehFer(s)) fer.appendChild(cel(i)); });
    S.inv.forEach((s, i) => { if (s && !ehFer(s)) its.appendChild(cel(i)); });
    S.inv.forEach((s, i) => { if (!s) its.appendChild(cel(i)); });
  },
  invClick(i) {
    SFX.ui(); buzz(8);
    if (S.inv[i]) { S.sel = i; this.refreshHotbar(); }
    this.drawInv(); this.invInfo(i);
  },
  invInfo(i) {
    const s = S.inv[i], box = $('inv-info');
    if (!s) { box.innerHTML = '<span class="muted">Toque num item para escolher e ver o que é. O item escolhido fica na sua mão.</span>'; return; }
    const it = ITEMS[s.id];
    const cat = { ferramenta: 'Ferramenta', semente: 'Semente', cultivo: 'Colheita', flor: 'Flor', fruta: 'Fruta', muda: 'Muda de árvore', semente_arvore: 'Semente de árvore', material: 'Material', cogumelo: 'Cogumelo' }[it.cat];
    box.innerHTML = `<img src="${iconURL(s.id)}"><div><b>${it.name}</b> <span class="muted">· ${cat || ''}${s.n > 1 ? ' · ' + s.n : ''}</span><br>${it.desc}${it.price ? `<br><span class="muted">Vale ${it.price} g cada</span>` : ''}${it.energy ? `<span class="muted"> · +${it.energy} energia</span>` : ''}${it.energy ? '<br><button id="inv-eat">Comer</button>' : ''}</div>`;
    const eb = $('inv-eat');
    if (eb) eb.addEventListener('click', () => { S.sel = i; UI.closeInv(); eat(it); });
  },
  // v17: lixeira — apaga o item escolhido (pergunta antes)
  lixo() {
    SFX.ui();
    const i = S.sel, s = S.inv[i], box = $('inv-info');
    if (!s) { box.innerHTML = '<span class="muted">Lixeira: primeiro toque no item que quer jogar fora, depois toque na lixeira.</span>'; return; }
    const it = ITEMS[s.id];
    box.innerHTML = `<img src="${iconURL(s.id)}"><div><b>Jogar no lixo: ${it.name}${s.n > 1 ? ' (' + s.n + ')' : ''}?</b><br><span class="muted">O item some para sempre.${it.cat === 'ferramenta' ? ' É uma ferramenta: dá para comprar outra no Comércio.' : ''}</span><br>${s.n > 1 ? '<button id="lx-1" class="perigo">Apagar 1</button> ' : ''}<button id="lx-t" class="perigo">${s.n > 1 ? 'Apagar todos' : 'Apagar'}</button> <button id="lx-n" class="sec">Cancelar</button></div>`;
    const apaga = n => { const sl = S.inv[i]; if (!sl) return; sl.n -= n; if (sl.n <= 0) S.inv[i] = null; SFX.thud(); buzz(15); UI.toast(`${it.name} foi para o lixo.`); this.refreshHotbar(); this.drawInv(); this.invInfo(i); };
    if ($('lx-1')) $('lx-1').addEventListener('click', () => apaga(1));
    $('lx-t').addEventListener('click', () => apaga(s.n));
    $('lx-n').addEventListener('click', () => { SFX.ui(); this.invInfo(i); });
  },
  sortInv() {
    const order = ['ferramenta', 'semente', 'muda', 'semente_arvore', 'cultivo', 'fruta', 'cogumelo', 'flor', 'material'];
    const tools = S.inv.filter(s => s && ITEMS[s.id].cat === 'ferramenta');
    const rest = S.inv.filter(s => s && ITEMS[s.id].cat !== 'ferramenta').sort((a, b) => order.indexOf(ITEMS[a.id].cat) - order.indexOf(ITEMS[b.id].cat) || ITEMS[a.id].name.localeCompare(ITEMS[b.id].name));
    const all = [...tools, ...rest];
    S.inv = Array.from({ length: INV_SIZE }, (_, i) => all[i] || null);
    this.invPick = -1; SFX.ui(); this.drawInv(); this.refreshHotbar(); this.invInfo(S.sel);
  }
};
function fadeThen(fn) {
  const f = $('fade'); f.classList.add('on');
  setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 150); }, 650);
}

// ---------- controles ----------
const INPUT = {
  keys: new Set(), joy: [0, 0],
  moveVec() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('a') || k.has('arrowleft')) x -= 1;
    if (k.has('d') || k.has('arrowright')) x += 1;
    if (k.has('w') || k.has('arrowup')) y -= 1;
    if (k.has('s') || k.has('arrowdown')) y += 1;
    if (!x && !y) { x = this.joy[0]; y = this.joy[1]; }
    return [x, y];
  },
  toTile(cx, cy) { return [Math.floor((cam.x + cx / zoom) / 16), Math.floor((cam.y + cy / zoom) / 16)]; },
  init() {
    const hotkeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
    window.addEventListener('keydown', e => {
      audio();
      const k = e.key.toLowerCase();
      if (!UI.started) return;
      if (UI.modal === 'dialog') { if (k === 'escape') UI.closeDialog(); return; }
      if (UI.modal === 'menu') { if (k === 'escape') UI.closeMenu(); return; }
      if (UI.modal === 'v15') { if (k === 'escape') { e.preventDefault(); V15UI.fechar(); } return; }
      if (UI.modal === 'inv') { if (['e', 'i', 'tab', 'escape'].includes(k)) { e.preventDefault(); UI.closeInv(); } return; }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { this.keys.add(k); lastInput = 'keys'; }
      if (k === 'c' || k === ' ') { lastInput = 'keys'; useTool(); }
      if (k === 'x' || k === 'enter') { lastInput = 'keys'; interact(); }
      if (k === 'e' || k === 'i' || k === 'tab') UI.openInv();
      if (k === 'escape') UI.openMenu();
      if (k === '+' || k === '=') setZoom(-1);
      if (k === '-' || k === '_') setZoom(1);
      const hi = hotkeys.indexOf(e.key);
      if (hi >= 0) { S.sel = hi; UI.refreshHotbar(); }
    });
    window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => { this.keys.clear(); HOLD.on = false; });

    // toque ou clique no mapa: anda até lá ou age no quadrado ao lado
    let downAt = null;
    // pinça com dois dedos: aproxima e afasta
    const dedos = new Map(); let pinca = null;
    const dist = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (dedos.size === 2) { pinca = { d0: Math.max(20, dist()), z0: zoomLevel }; downAt = null; HOLD.on = false; HOLD.tile = null; PATH = null; } }, true);
    canvas.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinca && dedos.size === 2) setZoomAbs(pinca.z0 - Math.round(Math.log(dist() / pinca.d0) / Math.log(1.3)));
    });
    const tira = e => { dedos.delete(e.pointerId); if (dedos.size < 2) pinca = null; };
    canvas.addEventListener('pointerup', tira); canvas.addEventListener('pointercancel', tira);
    canvas.addEventListener('pointerdown', e => {
      audio(); if (!UI.started || UI.modal) return;
      e.preventDefault();
      if (pinca) return;
      const tile = this.toTile(e.clientX, e.clientY);
      if (e.pointerType === 'mouse' && e.button === 2) { mouseTile = tile; lastInput = 'mouse'; interact(); return; }
      downAt = { id: e.pointerId, tile, x: e.clientX, y: e.clientY };
      // v15: no caixote (ou carregando um), segurar o dedo pega/solta; um toque rápido age normalmente
      if (precisaSegurarV15(tile)) {
        const d0 = downAt;
        d0.espera = setTimeout(() => { if (downAt === d0) { d0.longo = true; HOLD.on = false; PATH = null; segurarV15(tile); } }, 450);
        return;
      }
      const acted = tapTile(tile[0], tile[1]);
      // segurar o dedo no quadrado ao lado repete a ferramenta (cortar árvore, quebrar pedra)
      if (acted && selItem() && selItem().cat === 'ferramenta') setTimeout(() => { if (downAt && downAt.id === e.pointerId) { HOLD.on = true; HOLD.tile = tile; } }, 280);
    });
    const up = e => {
      if (downAt && downAt.id === e.pointerId) {
        const d0 = downAt; downAt = null; HOLD.on = false; HOLD.tile = null;
        if (d0.espera) { clearTimeout(d0.espera); if (!d0.longo && e.type === 'pointerup') tapTile(d0.tile[0], d0.tile[1]); }
      }
    };
    canvas.addEventListener('pointermove', e => { if (downAt && downAt.id === e.pointerId && downAt.espera && Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y) > 14) { clearTimeout(downAt.espera); downAt.espera = null; } });
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('mousemove', e => { if (!IS_TOUCH) { mouseTile = this.toTile(e.clientX, e.clientY); lastInput = 'mouse'; } });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => {
      if (!UI.started || UI.modal) return;
      e.preventDefault();
      if (e.ctrlKey || e.shiftKey) { setZoom(e.deltaY > 0 ? 1 : -1); return; } // Ctrl + rodinha = zoom
      { const cheios = S.inv.map((s, i) => s ? i : -1).filter(i => i >= 0); if (cheios.length) { const p = cheios.indexOf(S.sel); S.sel = cheios[((p < 0 ? 0 : p) + (e.deltaY > 0 ? 1 : cheios.length - 1)) % cheios.length]; } } UI.refreshHotbar();
    }, { passive: false });
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('gesturestart', e => e.preventDefault());
    // salva ao sair do app (celular pode fechar a aba a qualquer momento)
    document.addEventListener('visibilitychange', () => { if (document.hidden && UI.started) { saveGame(); HOLD.on = false; this.joy = [0, 0]; } });
    window.addEventListener('pagehide', () => { if (UI.started) saveGame(); });
    if (IS_TOUCH) this.initTouch();
  },
  initTouch() {
    document.body.classList.add('touch');
    const joy = $('joy'), knob = $('knob');
    let id = null, ox = 0, oy = 0;
    const RAD = 46;
    const move = (x, y) => {
      let dx = x - ox, dy = y - oy; const d = Math.hypot(dx, dy);
      if (d > RAD) { dx = dx / d * RAD; dy = dy / d * RAD; }
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      const n = Math.hypot(dx, dy) / RAD;
      this.joy = n < 0.22 ? [0, 0] : [dx / RAD, dy / RAD];
    };
    joy.addEventListener('pointerdown', e => {
      e.preventDefault(); audio(); id = e.pointerId; joy.setPointerCapture(id);
      const r = joy.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; move(e.clientX, e.clientY); lastInput = 'keys'; PATH = null;
    });
    joy.addEventListener('pointermove', e => { if (e.pointerId === id) move(e.clientX, e.clientY); });
    const end = e => { if (e.pointerId === id) { id = null; this.joy = [0, 0]; knob.style.transform = ''; } };
    joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
    const btn = (el, down, upFn) => {
      el.addEventListener('pointerdown', e => { e.preventDefault(); audio(); el.classList.add('on'); if (UI.started && !UI.modal) { lastInput = 'keys'; down(); } });
      const off = () => { el.classList.remove('on'); upFn && upFn(); };
      el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
    };
    btn($('b-use'), () => { PATH = null; HOLD.tile = null; useTool(); HOLD.on = true; }, () => { HOLD.on = false; });
    btn($('b-act'), () => { PATH = null; interact(); });
  }
};

// ---------- tela inicial e laço ----------
function startPlaying(state) {
  startWorld(state);
  buildGroundCanvas();
  UI.started = true;
  $('title').classList.remove('show');
  document.body.classList.add('playing');
  UI.refreshHotbar(); UI.refreshStatus();
  if (state.cercasNovas) { state.cercasNovas = false; setTimeout(() => UI.toast('Novidades: cercas novas, portões que abrem sozinhos e um poço ao lado da casa.'), 600); }
  if (state.novidadesV22) { state.novidadesV22 = false; setTimeout(() => UI.toast('Novidade: colmeias em algumas árvores! Cuidado com as abelhas.'), 1500); }
  if (state.novidadesV15) { state.novidadesV15 = false; setTimeout(() => UI.dialog('<div class="big">Novidades na fazenda!</div>Comércio e Habilidades (botões embaixo do relógio): compre arame e faça cercas, portões e caixotes. O suporte de leite foi para a porteira e agora leva 5 latões. Dá para andar na varanda e na oficina, sentar na cadeira e guardar até 999 madeiras na lenha ao lado da casa.', [['Vamos lá!']]), 800); }
  if (state.novidadesV13) { state.novidadesV13 = false; setTimeout(() => UI.toast('Novidades: amoras nos arbustos (toque para colher), poço novo, carros maiores com faróis à noite. As sementes de plantio saíram do jogo.'), 1400); }
  if (state.novidadesV12) { state.novidadesV12 = false; setTimeout(() => UI.toast('Novidades: casa maior, quintal com árvores, chuva com relâmpago e calendário (toque no painel do clima).'), 900); }
  if (state.novidadesV10) { state.novidadesV10 = false; setTimeout(() => UI.dialog('<div class="big">Novidades na fazenda!</div>Casa nova, grama alta e flores que você atravessa, seis espécies de árvore (Braúna, Angico, Craibeira, Jurema, Mogno-brasileiro e Seringueira), cada uma com a sua semente. As árvores antigas viraram as novas espécies e o poço foi para o lado da casa.', [['Vamos lá!']]), 700); }
  if (state.mapaNovo) { state.mapaNovo = false; UI.dialog('<div class="big">Fazenda nova!</div>O mapa da fazenda foi redesenhado e ficou muito maior: casa perto da estrada, suporte de leite, lago, rio grande e mata em volta. Sua mochila, o dinheiro e o dia continuam os mesmos; a terra arada e as plantações do mapa antigo ficaram para trás.', [['Vamos lá!']]); }
  if (state.day === 1 && state.time === DAY_START && !state.seenHelp) {
    state.seenHelp = true;
    UI.dialog(`<div class="big">Bem-vindo à Fazenda Br!</div>A fazenda do seu avô está tomada pelo mato. ${IS_TOUCH ? 'Toque no mapa para andar e toque nas coisas ao lado do personagem para usar a ferramenta.' : 'Clique no mapa para andar e clique ao lado do personagem para usar a ferramenta.'}<br><br>Prepare a terra com a <b>enxada</b>, plante as sementes e regue todo dia. A porta da casa serve para dormir.`, [['Vamos lá!'], ['Como jogar', () => UI.help(), 'sec']]);
  }
}
function showTitle() {
  startWorld(newGameState()); buildGroundCanvas();
  $('t-continue').style.display = hasSave() ? '' : 'none';
  $('title').classList.add('show');
  $('t-continue').onclick = () => { SFX.ui(); const d = loadGame(); if (d) fadeThen(() => startPlaying(d)); else UI.toast('Não achei um jogo salvo.'); };
  $('t-new').onclick = () => {
    SFX.ui();
    const go = () => fadeThen(() => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } startPlaying(newGameState()); });
    if (hasSave()) UI.dialog('Começar um <b>jogo novo</b>?<br><small>O jogo salvo atual será apagado.</small>', [['Começar', go, 'sec'], ['Cancelar']]);
    else go();
  };
}

let last = 0, titlePan = 0;
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (UI.started) update(dt);
  else { titlePan += dt; P1.x = 40 * 16 + Math.sin(titlePan * 0.08) * 200; P1.y = 30 * 16 + Math.cos(titlePan * 0.06) * 120; }
  render(dt);
  requestAnimationFrame(loop);
}

window.addEventListener('load', async () => {
  await Promise.all([carregarArvoresPNG(), carregarExtras(), carregarV9(), carregarV10(), carregarV11(), carregarV13(), carregarV14(), carregarV15(), carregarV18(), carregarV19(), carregarV21(), carregarV22(), carregarV23()]);
  buildAllSprites();
  initCanvas();
  UI.init();
  INPUT.init();
  showTitle();
  requestAnimationFrame(loop);
});
