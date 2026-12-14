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

// ---------- interface ----------
const iconCache = {};
function iconURL(id) {
  if (!iconCache[id]) iconCache[id] = SPR.icon[id] ? SPR.icon[id].toDataURL() : '';
  return iconCache[id];
}
const UI = {
  started: false, paused: false, modal: null, invPick: -1,
  modalOpen() { return !!this.modal; },
  init() {
    // ícones pequenos da interface
    SPR.icon._sol = sprite(16, 16, c => { E(c, 8, 8, 4, 4, '#ffd23f'); for (let a = 0; a < 8; a++) P(c, 8 + Math.cos(a * Math.PI / 4) * 6.5, 8 + Math.sin(a * Math.PI / 4) * 6.5, '#ffb627'); E(c, 7, 7, 2, 2, '#fff0a0'); });
    SPR.icon._chuva = sprite(16, 16, c => { E(c, 6, 6, 4, 3, '#c9d6e3'); E(c, 10, 6, 4, 3.5, '#c9d6e3'); R(c, 3, 6, 11, 3, '#c9d6e3'); [[4, 11], [8, 12], [12, 11], [6, 14], [10, 14]].forEach(([x, y]) => R(c, x, y, 1, 2, '#4f9fe8')); });
    SPR.icon._moeda = sprite(16, 16, c => { E(c, 8, 8, 5, 5, '#f1c232'); E(c, 8, 8, 3, 3, '#ffd966'); R(c, 7, 6, 2, 4, '#c99a1a'); });
    SPR.icon._flor = sprite(16, 16, c => { for (let a = 0; a < 5; a++) E(c, 8 + Math.cos(a * 1.257) * 3.5, 8 + Math.sin(a * 1.257) * 3.5, 2.2, 2.2, '#f48fb1'); E(c, 8, 8, 2, 2, '#ffd23f'); });
    // barra de atalhos
    const hb = $('hotbar');
    for (let i = 0; i < HOTBAR; i++) {
      const d = document.createElement('div'); d.className = 'slot'; d.dataset.i = i;
      d.innerHTML = `<span class="key">${i < 9 ? i + 1 : i === 9 ? 0 : i === 10 ? '-' : '='}</span><img alt=""><span class="n"></span>`;
      d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); S.sel = i; SFX.ui(); UI.refreshHotbar(); });
      hb.appendChild(d);
    }
    const grid = $('invgrid');
    for (let i = 0; i < INV_SIZE; i++) {
      const d = document.createElement('div'); d.className = 'slot'; d.dataset.i = i;
      d.innerHTML = `<img alt=""><span class="n"></span>`;
      d.addEventListener('pointerdown', e => { e.preventDefault(); UI.invClick(i); });
      d.addEventListener('pointerenter', () => UI.invInfo(i));
      grid.appendChild(d);
    }
    $('btn-menu').addEventListener('click', () => UI.openMenu());
    $('btn-mute').addEventListener('click', () => { muted = !muted; try { localStorage.setItem('fazendabr_mudo', muted ? '1' : '0'); } catch (e) { } UI.refreshMute(); });
    $('inv-close').addEventListener('click', () => UI.closeInv());
    $('inv-sort').addEventListener('click', () => UI.sortInv());
    $('ico-sun').src = iconURL('_sol'); $('ico-coin').src = iconURL('_moeda');
    this.refreshMute();
  },
  refreshMute() { $('btn-mute').textContent = muted ? '🔇' : '🔊'; },
  refreshHotbar() {
    const slots = $('hotbar').children;
    for (let i = 0; i < HOTBAR; i++) {
      const s = S.inv[i], el = slots[i];
      el.classList.toggle('sel', i === S.sel);
      const img = el.querySelector('img'); img.src = s ? iconURL(s.id) : ''; img.style.visibility = s ? 'visible' : 'hidden';
      el.querySelector('.n').textContent = s && s.n > 1 ? s.n : '';
      el.title = s ? ITEMS[s.id].name : '';
    }
    const it = selItem();
    $('selname').textContent = it ? it.name : '';
    if (this.modal === 'inv') this.drawInv();
  },
  refreshStatus() {
    const wd = DAYS_PT[(S.day - 1) % 7];
    $('c-day').textContent = `${wd} ${S.day}`;
    $('c-season').textContent = 'Primavera';
    $('ico-sun').src = iconURL(S.weather === 'chuva' ? '_chuva' : '_sol');
    const t = Math.floor(S.time / 10) * 10, h = Math.floor(t / 60) % 24, m = t % 60;
    $('c-time').textContent = `${h}:${String(m).padStart(2, '0')}`;
    $('c-money').textContent = S.money.toLocaleString('pt-BR');
    const e = clamp(S.energy / MAX_ENERGY, 0, 1);
    $('energy-fill').style.height = (e * 100) + '%';
    $('energy-fill').style.background = e > .5 ? '#5fc23c' : e > .2 ? '#f2b53a' : '#e2483b';
    $('water-fill').style.height = (S.water / MAX_WATER * 100) + '%';
    $('energy').title = `Energia ${Math.max(0, Math.round(S.energy))}/${MAX_ENERGY}`;
    $('water').title = `Água no regador ${S.water}/${MAX_WATER}`;
  },
  toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    const box = $('toasts'); box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3100);
  },
  dialog(html, buttons) {
    this.modal = 'dialog';
    $('dlg-text').innerHTML = html;
    const b = $('dlg-btns'); b.innerHTML = '';
    for (const [label, fn, cls] of buttons) {
      const btn = document.createElement('button'); btn.textContent = label; if (cls) btn.className = cls;
      btn.addEventListener('click', () => { SFX.ui(); UI.closeDialog(); fn && fn(); });
      b.appendChild(btn);
    }
    $('dialog').classList.add('show');
    setTimeout(() => { const f = b.querySelector('button'); f && f.focus(); }, 30);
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
    let msg = `<div class="big">${wd} ${S.day} · Primavera${S.year > 1 ? ' · Ano ' + S.year : ''}</div>`;
    msg += S.weather === 'chuva' ? 'Está chovendo: a plantação já amanheceu regada.' : 'Dia de sol na Fazenda Br.';
    if (passedOut) msg += `<br><br>Você desmaiou de cansaço às 2h e foi levado para casa.${lost ? `<br>Perdeu ${lost} g.` : ''}`;
    msg += `<br><small>${ok ? 'Jogo salvo.' : 'Não foi possível salvar neste navegador.'}</small>`;
    this.dialog(msg, [['Bom dia!']]);
  },
  openMenu() {
    if (!this.started) return;
    if (this.modal === 'inv') this.closeInv();
    this.dialog('<div class="big">Pausado</div>O tempo fica parado enquanto este menu está aberto.', [
      ['Continuar'], ['Controles', () => UI.help()], ['Voltar ao início', () => UI.confirmTitle(), 'sec']]);
  },
  confirmTitle() {
    this.dialog('Voltar à tela inicial?<br><small>O que você fez hoje só fica salvo quando você dorme.</small>', [
      ['Voltar', () => location.reload(), 'sec'], ['Cancelar']]);
  },
  help() {
    const pc = `<table class="help">
      <tr><td>Andar</td><td>W A S D ou setas</td></tr>
      <tr><td>Usar ferramenta</td><td>Clique esquerdo, C ou Espaço</td></tr>
      <tr><td>Colher, plantar, falar</td><td>Clique direito, X ou Enter</td></tr>
      <tr><td>Escolher item</td><td>1 a 0, - e =, ou rodinha do mouse</td></tr>
      <tr><td>Mochila</td><td>E, I ou Tab</td></tr>
      <tr><td>Menu</td><td>Esc</td></tr></table>`;
    const tc = `<table class="help">
      <tr><td>Andar</td><td>Controle do lado esquerdo</td></tr>
      <tr><td>Usar</td><td>Botão verde, ou toque no quadrado ao lado do personagem</td></tr>
      <tr><td>Ação</td><td>Botão amarelo: colher, plantar, falar</td></tr>
      <tr><td>Mochila</td><td>Botão da mochila</td></tr></table>`;
    this.dialog(`<div class="big">Controles</div>${IS_TOUCH ? tc : pc}<small>Dica: a enxada prepara a terra, a semente vai com o botão de ação, e o regador enche no lago.</small>`, [['Entendi']]);
  },
  // ----- mochila -----
  openInv() {
    if (!this.started || this.modal) return;
    this.modal = 'inv'; this.invPick = -1; SFX.ui();
    $('inv').classList.add('show'); this.drawInv(); this.invInfo(S.sel);
  },
  closeInv() { $('inv').classList.remove('show'); this.modal = null; this.invPick = -1; this.refreshHotbar(); },
  drawInv() {
    const cells = $('invgrid').children;
    for (let i = 0; i < INV_SIZE; i++) {
      const s = S.inv[i], el = cells[i];
      el.classList.toggle('pick', i === this.invPick);
      el.classList.toggle('sel', i === S.sel);
      const img = el.querySelector('img'); img.src = s ? iconURL(s.id) : ''; img.style.visibility = s ? 'visible' : 'hidden';
      el.querySelector('.n').textContent = s && s.n > 1 ? s.n : '';
    }
  },
  invClick(i) {
    SFX.ui();
    if (this.invPick < 0) { if (S.inv[i]) this.invPick = i; }
    else {
      if (i !== this.invPick) {
        const a = S.inv[this.invPick], b = S.inv[i];
        if (a && b && a.id === b.id) { const mv = Math.min(a.n, 999 - b.n); b.n += mv; a.n -= mv; if (!a.n) S.inv[this.invPick] = null; }
        else { S.inv[this.invPick] = b; S.inv[i] = a; }
      }
      this.invPick = -1;
    }
    this.drawInv(); this.invInfo(i);
  },
  invInfo(i) {
    const s = S.inv[i];
    if (!s) { $('inv-info').innerHTML = '<span class="muted">Toque num item para ver. Toque em outro espaço para trocar de lugar.</span>'; return; }
    const it = ITEMS[s.id];
    const cat = { ferramenta: 'Ferramenta', semente: 'Semente', cultivo: 'Colheita', flor: 'Flor', fruta: 'Fruta', muda: 'Muda de árvore', semente_arvore: 'Semente de árvore', material: 'Material' }[it.cat];
    $('inv-info').innerHTML = `<img src="${iconURL(s.id)}"><div><b>${it.name}</b> <span class="muted">· ${cat}${s.n > 1 ? ' · ' + s.n + ' unidades' : ''}</span><br>${it.desc}${it.price ? `<br><span class="muted">Vale ${it.price} g cada</span>` : ''}${it.energy ? `<span class="muted"> · +${it.energy} energia</span>` : ''}</div>`;
  },
  sortInv() {
    const order = ['ferramenta', 'semente', 'muda', 'semente_arvore', 'cultivo', 'fruta', 'flor', 'material'];
    const tools = S.inv.filter(s => s && ITEMS[s.id].cat === 'ferramenta');
    const rest = S.inv.filter(s => s && ITEMS[s.id].cat !== 'ferramenta').sort((a, b) => order.indexOf(ITEMS[a.id].cat) - order.indexOf(ITEMS[b.id].cat) || ITEMS[a.id].name.localeCompare(ITEMS[b.id].name));
    const all = [...tools, ...rest];
    S.inv = Array.from({ length: INV_SIZE }, (_, i) => all[i] || null);
    SFX.ui(); this.drawInv(); this.refreshHotbar();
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
  init() {
    const hotkeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
    window.addEventListener('keydown', e => {
      audio();
      const k = e.key.toLowerCase();
      if (!UI.started) return;
      if (UI.modal === 'dialog') { if (k === 'escape') UI.closeDialog(); return; }
      if (UI.modal === 'inv') { if (['e', 'i', 'tab', 'escape'].includes(k)) { e.preventDefault(); UI.closeInv(); } return; }
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { this.keys.add(k); lastInput = 'keys'; }
      if (k === 'c' || k === ' ') { lastInput = 'keys'; useTool(); }
      if (k === 'x' || k === 'enter') { lastInput = 'keys'; interact(); }
      if (k === 'e' || k === 'i' || k === 'tab') UI.openInv();
      if (k === 'escape') UI.openMenu();
      const hi = hotkeys.indexOf(e.key);
      if (hi >= 0) { S.sel = hi; UI.refreshHotbar(); }
    });
    window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());
    // mouse
    const toTile = (cx, cy) => {
      const wx = cam.x + cx / zoom, wy = cam.y + cy / zoom;
      return [Math.floor(wx / 16), Math.floor(wy / 16)];
    };
    canvas.addEventListener('mousemove', e => { if (IS_TOUCH && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return; mouseTile = toTile(e.clientX, e.clientY); lastInput = 'mouse'; });
    canvas.addEventListener('mousedown', e => {
      audio(); if (!UI.started || UI.modal) return;
      mouseTile = toTile(e.clientX, e.clientY); lastInput = 'mouse';
      if (e.button === 0) useTool(); else if (e.button === 2) interact();
    });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => {
      if (!UI.started || UI.modal) return;
      e.preventDefault(); S.sel = (S.sel + (e.deltaY > 0 ? 1 : HOTBAR - 1)) % HOTBAR; UI.refreshHotbar();
    }, { passive: false });
    // toque na tela: age no quadrado tocado se estiver ao lado do personagem
    canvas.addEventListener('touchstart', e => {
      audio(); if (!UI.started || UI.modal) return;
      const t = e.changedTouches[0];
      const tile = toTile(t.clientX, t.clientY);
      const [px, py] = playerTile();
      if (Math.abs(tile[0] - px) <= 1 && Math.abs(tile[1] - py) <= 1 && !(tile[0] === px && tile[1] === py)) {
        e.preventDefault();
        mouseTile = tile; lastInput = 'mouse';
        const s = S.soil.get(key(...tile)), o = S.objs.get(key(...tile)), it = selItem();
        const ready = s && s.crop && s.crop.days >= CROPS[s.crop.id].total;
        const special = (tile[0] === HOUSE.doorX && tile[1] === HOUSE.doorY) || (o && (o.t === 'sign' || (o.t === 'ftree' && o.fruit > 0)));
        if (ready || special || (it && it.cat !== 'ferramenta')) interact(); else useTool();
        setTimeout(() => { lastInput = 'keys'; }, 400);
      }
    }, { passive: false });
    if (IS_TOUCH) this.initTouch();
  },
  initTouch() {
    document.body.classList.add('touch');
    const joy = $('joy'), knob = $('knob');
    let id = null, ox = 0, oy = 0;
    const R = 46;
    const move = (x, y) => {
      let dx = x - ox, dy = y - oy; const d = Math.hypot(dx, dy);
      if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      const n = Math.hypot(dx, dy) / R;
      this.joy = n < 0.25 ? [0, 0] : [dx / R, dy / R];
    };
    joy.addEventListener('touchstart', e => {
      e.preventDefault(); audio(); const t = e.changedTouches[0]; id = t.identifier;
      const r = joy.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; move(t.clientX, t.clientY); lastInput = 'keys';
    }, { passive: false });
    joy.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === id) move(t.clientX, t.clientY); }, { passive: false });
    const end = e => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; this.joy = [0, 0]; knob.style.transform = ''; } };
    joy.addEventListener('touchend', end); joy.addEventListener('touchcancel', end);
    const btn = (el, fn) => el.addEventListener('touchstart', e => { e.preventDefault(); audio(); if (UI.started && !UI.modal) { lastInput = 'keys'; fn(); } }, { passive: false });
    btn($('b-use'), useTool); btn($('b-act'), () => interact()); btn($('b-inv'), () => UI.openInv());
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
  if (state.day === 1 && state.time === DAY_START && !state.seenHelp) {
    state.seenHelp = true;
    UI.dialog(`<div class="big">Bem-vindo à Fazenda Br!</div>A fazenda do seu avô está tomada pelo mato. Limpe um pedaço de terra, prepare com a <b>enxada</b>, plante as sementes e regue todo dia.<br><br>A casa fica no alto, à direita: entre pela porta para dormir e salvar.`, [['Vamos lá!'], ['Ver controles', () => UI.help(), 'sec']]);
  }
}
function showTitle() {
  // fundo: a fazenda vista de cima
  startWorld(newGameState()); buildGroundCanvas();
  P1.x = 46 * 16; P1.y = 30 * 16;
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

window.addEventListener('load', () => {
  buildAllSprites();
  initCanvas();
  UI.init();
  INPUT.init();
  showTitle();
  requestAnimationFrame(loop);
});
