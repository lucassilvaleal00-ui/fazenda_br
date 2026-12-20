// ===== Fazenda Br — regras do jogo =====
const SAVE_KEY = 'fazendabr_save_v1';
const MAX_ENERGY = 270, MAX_WATER = 40, INV_SIZE = 36, HOTBAR = 12;
const MIN_PER_REAL_SEC = 1 / 0.7; // 10 minutos do jogo a cada 7 segundos
const DAY_START = 360, PASS_OUT = 26 * 60;
const SPAWN = { x: HOUSE.doorX * 16 + 8, y: (HOUSE.doorY + 1) * 16 + 12 };
const TOOL_COST = { hoe: 2, can: 2, axe: 2, pick: 2, scythe: 0 };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

let W; // mundo
let S = null; // estado salvo

const key = (x, y) => x + ',' + y;
const unkey = k => k.split(',').map(Number);

// ---------- a floresta cresce sozinha (regras do Stardew Valley) ----------
function livreParaNascer(x, y) {
  if (x < 1 || y < 1 || x >= MW - 1 || y >= MH - 1) return false;
  const k = key(x, y);
  const o = S.objs.get(k);
  if (!tillable(x, y) || inHouse(x, y) || (o && o.t !== 'tuft' && o.t !== 'flor') || S.soil.has(k)) return false;
  if (x === HOUSE.doorX && Math.abs(y - HOUSE.doorY) <= 2) return false;
  return W.decorSet ? !W.decorSet.has(k) : !W.decor.some(d => d.x === x && d.y === y);
}
function florestaCresce() {
  const novos = [];
  // árvores adultas: 15% de chance por noite de plantar uma semente a até 3 quadrados de distância
  const adultas = [];
  for (const [k, o] of S.objs) if (o.t === 'tree' && o.stage >= 4) { const [x, y] = unkey(k); adultas.push([x, y, o.kind]); }
  for (const d of W.decor) if (!d.bush && WILD_TREES[d.kind]) adultas.push([d.x, d.y, d.kind]);
  for (const [x, y, kind] of adultas) {
    if (Math.random() >= 0.15) continue;
    // o coqueiro só espalha se tiver coco no pé (o coco que cai vira a semente)
    const mae = S.objs.get(key(x, y));
    if (kind === 'palmeira' && mae) { if (!(mae.cocos > 0)) continue; mae.cocos--; }
    // a semente cai a 2 ou 3 quadrados da árvore mãe, para ter espaço de crescer
    const ang = Math.random() * Math.PI * 2, r = 2 + Math.random() * 1.4;
    const nx = Math.round(x + Math.cos(ang) * r), ny = Math.round(y + Math.sin(ang) * r);
    if (livreParaNascer(nx, ny) && !novos.some(n => n[0] === nx && n[1] === ny)) novos.push([nx, ny, { t: 'tree', kind, stage: 0, hp: 10, d: 0 }]);
  }
  // arbustos adultos (plantados ou da mata): 10% de chance por noite de nascer um broto a até 2 quadrados
  const arbustos = [];
  for (const [k, o] of S.objs) if (o.t === 'arbusto' && o.stage >= 4) { const [x, y] = unkey(k); arbustos.push([x, y, o.esp]); }
  for (const d of W.decor) if (d.bush) arbustos.push([d.x, d.y, 'verde']);
  for (const [x, y, esp] of arbustos) {
    if (Math.random() >= 0.10) continue;
    const nx = x + ((Math.random() * 5) | 0) - 2, ny = y + ((Math.random() * 5) | 0) - 2;
    if (livreParaNascer(nx, ny) && !novos.some(n => n[0] === nx && n[1] === ny))
      novos.push([nx, ny, { t: 'arbusto', stage: 1, v: (Math.random() * (SPR.bushVar ? SPR.bushVar.length : 1)) | 0, esp: esp || especieArbusto(nx, ny), frutos: 0 }]);
  }
  // grama alta e flores (v10, mais rápido que no Stardew): 85% de chance por noite de crescer;
  // a moita cheia (4 tufos) espalha para os lados vazios. Não ocupam lugar de árvore nem de arbusto.
  const ocupados = new Set(novos.map(n => key(n[0], n[1])));
  const mato = [];
  for (const [k, o] of S.objs) {
    if ((o.t !== 'tuft' && o.t !== 'flor') || Math.random() >= 0.85) continue;
    o.n = o.n || 4;
    if (o.n < 4) { o.n = Math.min(4, o.n + 1 + ((Math.random() * 2) | 0)); continue; }
    const [x, y] = unkey(k);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, nk = key(nx, ny);
      if (Math.random() < (o.t === 'flor' ? 0.35 : 0.45) && !S.objs.has(nk) && !ocupados.has(nk) && livreParaNascer(nx, ny)) {
        ocupados.add(nk);
        // de vez em quando o capim abre flor, e a flor solta capim
        const vira = Math.random() < 0.06;
        const t = (o.t === 'flor') !== vira ? 'flor' : 'tuft';
        mato.push([nx, ny, t === 'flor' ? { t, c: o.t === 'flor' ? o.c : (Math.random() * 4) | 0, n: 1 + ((Math.random() * 2) | 0) } : { t, v: (Math.random() * 3) | 0, n: 1 + ((Math.random() * 2) | 0) }]);
      }
    }
  }
  for (const [x, y, o] of novos) S.objs.set(key(x, y), o);
  for (const [x, y, o] of mato) S.objs.set(key(x, y), o);
}

function arvoreAdultaPerto(k) {
  const [x, y] = unkey(k);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const o = S.objs.get(key(x + dx, y + dy));
    if (o && ((o.t === 'tree' && o.stage >= 4) || (o.t === 'ftree' && o.age >= 28))) return true;
    if (W && W.decorArv ? W.decorArv.has(key(x + dx, y + dy)) : W && W.decor && W.decor.some(d => !d.bush && d.x === x + dx && d.y === y + dy)) return true;
  }
  return false;
}

function newGameState(name) {
  const m = buildMap();
  colmeiasIniciais(m.objs); // v22
  const inv = new Array(INV_SIZE).fill(null);
  START_ITEMS.forEach(([id, n], i) => inv[i] = { id, n });
  return {
    v: 1, mapV: MAP_V, name: name || 'Fazenda Br', day: 1, year: 1, time: DAY_START, money: 1000,
    energy: MAX_ENERGY, water: MAX_WATER, weather: 'sol', tomorrow: 'sol', mes: 0, v13: true, v15: true, v17: true, v22: true, lenha: 0,
    inv, sel: 0, objs: m.objs, soil: new Map(),
    px: SPAWN.x, py: SPAWN.y, dir: 'down', stats: { colheitas: 0 }, autoTool: true
  };
}
function serialize() {
  return JSON.stringify({
    ...S, objs: [...S.objs.entries()], soil: [...S.soil.entries()],
    px: P1.x, py: P1.y, dir: P1.dir
  });
}
function saveGame() { try { localStorage.setItem(SAVE_KEY, serialize()); return true; } catch (e) { return false; } }
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function loadGame() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!d || d.v !== 1) return null;
    if (d.autoTool === undefined) d.autoTool = true;
    d.objs = new Map(d.objs); d.soil = new Map(d.soil);
    for (const [k, o] of d.objs) if (o.t === 'sign' && o.text === 'estufa') d.objs.delete(k); // estufa removida na v2
    // v3: árvores e sementes antigas viram as novas árvores de enfeite
    for (const o of d.objs.values()) if (o.t === 'tree' && OLD_TREES[o.kind]) o.kind = OLD_TREES[o.kind];
    for (const sl of d.inv) if (sl && OLD_ITEMS[sl.id]) sl.id = OLD_ITEMS[sl.id];
    // mapa novo (v8): a fazenda foi redesenhada; o jogo salvo mantém mochila, dinheiro e dia, com o mapa novo
    if (d.mapV === MAP_V_BASE) { // v9: troca cercas e vasos, põe portões e poço sem mexer no resto da fazenda
      cercasEPoco(d.objs, buildMap().get);
      for (const [k, o] of d.objs) if (['fence', 'portao', 'poco', 'parte', 'sign'].includes(o.t)) d.soil.delete(k);
      d.mapV = 3; d.cercasNovas = true;
    }
    if (d.mapV === 3) { // v10: casa nova, poço ao lado dela, parte do capim vira flor
      ajustarV10(d.objs, d.soil, buildMap().get);
      if (d.py < (HOUSE.y + HOUSE.h) * 16 + 4 && d.px > HOUSE.x * 16 - 8 && d.px < (HOUSE.x + HOUSE.w) * 16 + 8) { d.px = SPAWN.x; d.py = SPAWN.y; }
      d.mapV = 4; d.novidadesV10 = true;
    }
    if (!d.v13) { // v13: arbustos com espécie, sem sementes de plantio, poço novo
      for (const [k, o] of d.objs) if (o.t === 'arbusto' && !o.esp) { const [x, y] = unkey(k); o.esp = especieArbusto(x, y); o.frutos = o.stage >= 4 && o.esp !== 'verde' ? 2 : 0; }
      for (const s of d.soil.values()) if (s.crop) s.crop = null;
      { const pocos = new Set([...d.objs].filter(([k, o]) => o.t === 'poco').map(([k]) => k)); for (const [k, o] of [...d.objs]) if (pocos.has(k) || (o.t === 'parte' && pocos.has(key(o.ax, o.ay)))) d.objs.delete(k); }
      const livre = (x, y) => { const o = d.objs.get(key(x, y)); return !o || ['tuft', 'flor', 'weed', 'twig', 'stone'].includes(o.t); };
      if ([[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dy]) => livre(POCO.x + dx, POCO.y + dy))) {
        d.objs.set(key(POCO.x, POCO.y), { t: 'poco' }); for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) d.objs.set(key(POCO.x + dx, POCO.y + dy), { t: 'parte', ax: POCO.x, ay: POCO.y });
        for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) d.soil.delete(key(POCO.x + dx, POCO.y + dy));
      }
      d.v13 = true; d.novidadesV13 = true;
    }
    d.inv = d.inv.map(sl => sl && ITEMS[sl.id] ? sl : null); // itens que saíram do jogo (sementes de plantio)
    if (d.mapV === 4) { quintalV12(d.objs, d.soil); d.mapV = MAP_V; d.novidadesV12 = true; } // v12: casa maior, sem cerca no quintal
    for (const [k, o] of [...d.objs]) if (o.t === 'parte' && !d.objs.has(key(o.ax, o.ay))) d.objs.delete(k); // pedaço solto sem a peça principal
    if (!d.v17) { migrarV17(d.objs); d.v17 = true; }
    if (!d.v22) { colmeiasIniciais(d.objs); d.v22 = true; d.novidadesV22 = true; }
    for (const o of d.objs.values()) if (o.t === 'caixote' && o.itens) o.itens = o.itens.filter(s => ITEMS[s.id]); // v18: seiva saiu
    if (d.carrega && d.carrega.itens) d.carrega.itens = d.carrega.itens.filter(s => ITEMS[s.id]);
    if (d.chao) d.chao = d.chao.filter(c => ITEMS[c.id]);
    if (!d.v15) { migrarV15(d.objs, d.soil); d.v15 = true; d.novidadesV15 = true; } // v15: suporte de leite na porteira e cadeira na varanda
    if (d.mapV !== MAP_V) { d.objs = buildMap().objs; d.soil = new Map(); d.px = SPAWN.x; d.py = SPAWN.y; d.mapV = MAP_V; d.mapaNovo = true; }
    return d;
  } catch (e) { return null; }
}

// ---------- jogador ----------
const P1 = { x: 0, y: 0, dir: 'down', frame: 0, walkT: 0, moving: false, anim: null, shake: 0 };

function startWorld(state) {
  PATH = null; HOLD.on = false; HOLD.tile = null;
  const m = buildMap();
  W = { ground: m.ground, get: m.get, decor: m.decor, decorSet: new Set(m.decor.map(d => d.x + ',' + d.y)), decorArv: new Set(m.decor.filter(d => !d.bush).map(d => d.x + ',' + d.y)), beira: m.beira || [], effects: [], texts: [], falling: [], shakes: new Map(), vehicles: [] };
  S = state;
  P1.x = S.px; P1.y = S.py; P1.dir = S.dir || 'down'; P1.anim = null; P1.sentado = false;
  { const [tx, ty] = playerTile(); if (blocked(tx, ty)) { P1.x = SPAWN.x; P1.y = SPAWN.y; } }
  for (const [k, o] of [...S.objs]) if (o.t === 'cogumelo') S.objs.delete(k); // v14.1: cogumelos saíram do jogo
}

// ---------- inventário ----------
function addItem(id, n = 1) {
  for (const s of S.inv) if (s && s.id === id && n > 0) { const add = Math.min(n, 999 - s.n); s.n += add; n -= add; }
  for (let i = 0; i < INV_SIZE && n > 0; i++) if (!S.inv[i]) { S.inv[i] = { id, n: Math.min(n, 999) }; n -= Math.min(n, 999); }
  UI.refreshHotbar();
  return n; // sobra
}
function canAdd(id, n = 1) {
  let room = 0;
  for (const s of S.inv) { if (!s) room += 999; else if (s.id === id) room += 999 - s.n; }
  return room >= n;
}
function removeSel(n = 1) {
  const s = S.inv[S.sel]; if (!s) return;
  s.n -= n; if (s.n <= 0) S.inv[S.sel] = null;
  UI.refreshHotbar();
}
function selItem() { const s = S.inv[S.sel]; return s ? ITEMS[s.id] : null; }

function gain(id, n, tx, ty) {
  const left = addItem(id, n);
  if (left < n) floatText(`+${n - left} ${ITEMS[id].name}`, tx * 16 + 8, ty * 16, id);
  if (left > 0) UI.toast('A mochila está cheia!');
  return left === 0;
}

// ---------- terreno e colisão ----------
function inHouse(tx, ty) { return tx >= HOUSE.x && tx < HOUSE.x + HOUSE.w && ty >= HOUSE.y && ty < HOUSE.y + HOUSE.h; }
// peças de 2x2 (toco grande, tora, pedra grande, suporte de leite): a 'parte' aponta para a peça principal
function anchorOf(tx, ty) {
  const o = S.objs.get(key(tx, ty));
  if (o && o.t === 'parte') return [o.ax, o.ay];
  return [tx, ty];
}
function objBlocks(o) {
  if (!o) return false;
  if (o.t === 'portao' || o.t === 'portinha') return false; // portão abre sozinho quando o jogador chega perto
  if (o.t === 'parte') { const a = S.objs.get(key(o.ax, o.ay)); if (a && a.t === 'portao') return false; }
  if (o.t === 'tuft' || o.t === 'flor' || o.t === 'weed' || o.t === 'cogumelo') return false; // grama alta, flores e a fibra pequena: o jogador passa por cima
  if (o.t === 'tree') return o.stage >= 2;
  if (o.t === 'arbusto') return o.stage >= 3;
  if (o.t === 'ftree') return o.age >= 7;
  return true;
}
function blocked(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true;
  if (BLOCK_GROUND.has(W.get(tx, ty))) return true;
  if (casaBloqueia(tx, ty)) return true; // v15: varanda, escada e oficina são andáveis
  if (objBlocks(S.objs.get(key(tx, ty)))) return true;
  const s = S.soil.get(key(tx, ty));
  if (s && s.crop && CROPS[s.crop.id].trellis && s.crop.days >= 1) return true;
  return false;
}
function tillable(tx, ty) { const g = W.get(tx, ty); return g === G.DIRT || g === G.GRASS; }

function playerTile() { return [Math.floor(P1.x / 16), Math.floor((P1.y - 3) / 16)]; }

let exitMsgT = 0;
function movePlayer(dx, dy, dt) {
  const sp = 78 * dt * (S.energy <= 0 ? 0.6 : 1);
  const len = Math.hypot(dx, dy); if (!len) return;
  const vx = dx / len * sp, vy = dy / len * sp;
  const box = (x, y) => [x - 5, y - 5, 10, 5];
  const free = (x, y) => {
    const [bx, by, bw, bh] = box(x, y);
    for (const [cx, cy] of [[bx, by], [bx + bw, by], [bx, by + bh], [bx + bw, by + bh]]) {
      if (blocked(Math.floor(cx / 16), Math.floor(cy / 16))) return false;
    }
    return true;
  };
  const preso = !free(P1.x, P1.y); // v21: se algo foi posto em cima do jogador, ele consegue sair
  const tryAxis = (nx, ny) => {
    if (preso || free(nx, ny)) { P1.x = nx; P1.y = ny; return true; }
    return false;
  };
  const okX = tryAxis(P1.x + vx, P1.y);
  const okY = tryAxis(P1.x, P1.y + vy);
  // desliza em quinas
  if (!okX && vx && !vy) { for (const n of [-4, 4]) if (free(P1.x + vx, P1.y + n)) { tryAxis(P1.x, P1.y + Math.sign(n) * sp); break; } }
  if (!okY && vy && !vx) { for (const n of [-4, 4]) if (free(P1.x + n, P1.y + vy)) { tryAxis(P1.x + Math.sign(n) * sp, P1.y); break; } }
  // saídas do mapa
  const [tx, ty] = playerTile();
  if ((W.get(tx, ty) === G.ROAD || W.get(tx, ty) === G.BRIDGE) && (P1.y < 20 || P1.y > MH * 16 - 6) && exitMsgT <= 0) {
    UI.toast(ty < 10 ? 'Para o norte: Vila Palmeiras — em breve.' : 'Para o sul: a cidade — em breve.'); exitMsgT = 2.5;
  }
}

// ---------- alvo ----------
let mouseTile = null, lastInput = 'keys';
function targetTile() {
  const [px, py] = playerTile();
  if (lastInput === 'mouse' && mouseTile && Math.abs(mouseTile[0] - px) <= 1 && Math.abs(mouseTile[1] - py) <= 1 && !(mouseTile[0] === px && mouseTile[1] === py)) return mouseTile;
  const [dx, dy] = DIRS[P1.dir];
  return [px + dx, py + dy];
}
function faceToward(tx, ty) {
  const [px, py] = playerTile();
  const dx = tx - px, dy = ty - py;
  if (dx === 0 && dy === 0) return;
  P1.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}

// ---------- ações ----------
function toolUseful(tool, tx, ty) {
  [tx, ty] = anchorOf(tx, ty);
  const k = key(tx, ty), o = S.objs.get(k), s = S.soil.get(k);
  if (o && o.jog) return tool === 'axe' || tool === 'pick';
  if (o && o.t === 'tree' && o.stage === 0) return tool === 'hoe'; // semente enterrada: só a enxada tira
  if (o && o.t === 'tree' && o.stage === 1) return true;
  if (o && o.t === 'cogumelo') return tool === 'hoe';
  switch (tool) {
    case 'hoe': return !s && tillable(tx, ty) && !inHouse(tx, ty) && (!o || o.t === 'tuft' || o.t === 'flor');
    case 'can': return W.get(tx, ty) === G.WATER || (o && o.t === 'poco') || (s && !s.wet && S.water > 0);
    case 'axe': return !!o && ['twig', 'stump', 'treestump', 'tree', 'ftree', 'arbusto', 'tocao', 'tora'].includes(o.t);
    case 'pick': return (!!o && (o.t === 'stone' || o.t === 'boulder' || o.t === 'pedrao')) || (s && !s.crop);
    case 'scythe': return !!o && (o.t === 'weed' || o.t === 'tuft' || o.t === 'flor' || (o.t === 'arbusto' && o.stage <= 2));
  }
  return false;
}
function useTool(repeat = false) {
  if (P1.anim || UI.modalOpen()) return;
  { const s0 = selItem(); if (s0 && s0.cat === 'ferramenta') { const [ax, ay] = targetTile(); autoTool(ax, ay); } }
  const it = selItem();
  if (!it) { HOLD.on = false; return; }
  if (it.cat !== 'ferramenta') { HOLD.on = false; if (!repeat) interact(true); return; }
  if (S.carrega) { HOLD.on = false; if (!repeat) UI.toast('Solte o caixote primeiro (segure o dedo num lugar livre).'); return; }
  const tool = it.tool;
  const cost = TOOL_COST[tool];
  if (cost && S.energy <= 0) { HOLD.on = false; UI.toast('Você está exausto demais. Vá dormir!'); return; }
  const [tx, ty] = targetTile();
  if (repeat && !toolUseful(tool, tx, ty)) { HOLD.on = false; return; }
  faceToward(tx, ty);
  P1.anim = { tool: it.id, t: 0, dur: 0.32, tx, ty, done: false };
  S.energy = Math.max(-15, S.energy - cost);
  UI.refreshStatus();
}
function removeBig(tx, ty) { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.objs.delete(key(tx + dx, ty + dy)); }
function applyTool(tool, tx, ty) {
  buzz(10);
  if (tool !== 'scythe') [tx, ty] = anchorOf(tx, ty);
  const k = key(tx, ty);
  const o = S.objs.get(k);
  const soil = S.soil.get(k);
  const cx = tx * 16 + 8, cy = ty * 16 + 10;
  if (o && o.jog && (tool === 'axe' || tool === 'pick')) { desfazerV15(o, tx, ty); return; }
  if (o && o.t === 'tree' && o.colmeia && tool === 'axe') abelhasAtacam(o, tx, ty); // v22 // v15: desfaz o que o jogador construiu
  // v14: a semente cai enterrada; só a enxada desenterra (e ela vai para a mochila)
  if (o && o.t === 'tree' && o.stage === 0) {
    if (tool !== 'hoe') { SFX.thud(); return; }
    S.objs.delete(k); burst(cx, cy, COL.tilledL, 7); SFX.dig(); gain(WILD_TREES[o.kind].seed, 1, tx, ty);
    return;
  }
  // cogumelo: a enxada colhe
  if (o && o.t === 'cogumelo') {
    if (tool !== 'hoe') { SFX.thud(); return; }
    colherCogumelo(o, tx, ty); return;
  }
  // brotinho de árvore quebra com qualquer ferramenta
  if (o && o.t === 'tree' && o.stage === 1 && tool !== 'can') {
    S.objs.delete(k); burst(cx, cy, '#6cbf4a', 6); SFX.cut();
    return;
  }
  switch (tool) {
    case 'hoe': {
      if (soil) return;
      if (!tillable(tx, ty) || inHouse(tx, ty)) { SFX.thud(); return; }
      if (o && o.t !== 'tuft' && o.t !== 'flor') { SFX.thud(); return; }
      if (o) S.objs.delete(k);
      S.soil.set(k, { wet: S.weather === 'chuva', crop: null });
      burst(cx, cy, COL.tilledL, 7); SFX.dig();
      return;
    }
    case 'can': {
      if (W.get(tx, ty) === G.WATER || (o && o.t === 'poco')) { S.water = MAX_WATER; splash(cx, cy, 10); SFX.water(); UI.toast('Regador cheio!'); UI.refreshStatus(); return; }
      if (S.water <= 0) { UI.toast('O regador está vazio. Encha no poço ou na água do lago.'); SFX.thud(); return; }
      S.water--; splash(cx, cy, 6); SFX.water();
      if (soil) soil.wet = true;
      UI.refreshStatus();
      return;
    }
    case 'axe': {
      if (!o) { SFX.thud(); return; }
      if (o.t === 'twig') { // galho grande: 2 machadadas
        o.hp = (o.hp ?? 2) - 1; burst(cx, cy, COL.woodL, 6); SFX.chop(); W.shakes.set(k, 0.2);
        if (o.hp <= 0) { S.objs.delete(k); gain('madeira', 3 + ((Math.random() * 2) | 0), tx, ty); }
        return;
      }
      if (o.t === 'tocao' || o.t === 'tora') {
        o.hp = (o.hp ?? 10) - 1; burst(cx + 8, cy + 4, COL.woodL, 6); SFX.chop(); W.shakes.set(k, 0.2);
        if (o.hp <= 0) { removeBig(tx, ty); gain('madeira', 8 + ((Math.random() * 5) | 0), tx, ty); }
        return;
      }
      if (o.t === 'arbusto') { // muda, pequeno, médio e grande: o grande dá 5 madeiras
        o.hp = (o.hp ?? [1, 1, 1, 2, 3][o.stage || 1]) - 1; W.shakes.set(k, 0.25); burst(cx, cy - 4, COL.grassL, 6); SFX.chop();
        if (o.hp <= 0) {
          S.objs.delete(k); burst(cx, cy - 4, COL.woodL, 6);
          const mad = [0, 0, 1, 3, 5][o.stage || 1];
          if (mad) gain('madeira', mad, tx, ty);
          if (o.stage <= 2 || Math.random() < .5) gain('fibra', 1, tx, ty);
        }
        return;
      }
      if (o.t === 'stump' || o.t === 'treestump') {
        o.hp = (o.hp || 5) - 1; burst(cx, cy, COL.woodL, 5); SFX.chop(); W.shakes.set(k, 0.2);
        if (o.hp <= 0) { S.objs.delete(k); gain('madeira', o.t === 'stump' ? 5 : 10, tx, ty); }
        return;
      }
      if (o.t === 'tree') {
        o.hp = (o.hp ?? 10) - 1; W.shakes.set(k, 0.25); burst(cx, cy - 6, COL.woodL, 5); SFX.chop();
        if (o.stage < 4) { if (o.hp <= 7) { S.objs.delete(k); gain('madeira', o.stage === 3 ? 8 : 3, tx, ty); } return; }
        if (o.hp <= 0) {
          W.falling.push({ kind: o.kind, x: tx, y: ty, t: 0, dir: P1.x < cx ? 1 : -1 });
          S.objs.set(k, { t: 'treestump', hp: 5, kind: o.kind });
          SFX.fall();
          // v18: os galhos (40 madeiras) e as sementes caem espalhados pelo chão para o jogador catar; o toco dá mais 10
          espalharNoChao(tx, ty, P1.x < cx ? 1 : -1, o.kind, 1 + ((Math.random() * 3) | 0) + (o.cocos || 0), o.colmeia ? 2 + ((Math.random() * 3) | 0) : 0);
          if (o.colmeia) UI.toast('A colmeia caiu! Cate o mel no chão.');
        }
        return;
      }
      if (o.t === 'ftree') {
        o.hp = (o.hp ?? (o.age >= 28 ? 10 : 3)) - 1; W.shakes.set(k, 0.25); SFX.chop(); burst(cx, cy - 6, COL.woodL, 5);
        if (o.hp <= 0) { S.objs.delete(k); gain('madeira', o.age >= 28 ? 8 : 2, tx, ty); UI.toast(FRUIT_TREES[o.kind].name + ' derrubada.'); }
        return;
      }
      SFX.thud(); return;
    }
    case 'pick': {
      if (o && o.t === 'stone') { S.objs.delete(k); burst(cx, cy, '#adada4', 8); SFX.pick(); gain('pedra', 1 + (Math.random() < .4 ? 1 : 0), tx, ty); return; }
      if (o && o.t === 'pedrao') {
        o.hp = (o.hp ?? 10) - 1; burst(cx + 8, cy + 4, '#adada4', 6); SFX.pick(); W.shakes.set(k, 0.2);
        if (o.hp <= 0) { removeBig(tx, ty); gain('pedra', 12 + ((Math.random() * 8) | 0), tx, ty); }
        return;
      }
      if (o && o.t === 'boulder') {
        o.hp = (o.hp || 5) - 1; burst(cx, cy, '#adada4', 5); SFX.pick(); W.shakes.set(k, 0.2);
        if (o.hp <= 0) { S.objs.delete(k); gain('pedra', 5 + ((Math.random() * 3) | 0), tx, ty); }
        return;
      }
      if (soil && !soil.crop) { S.soil.delete(k); burst(cx, cy, COL.dirtL, 5); SFX.dig(); return; }
      SFX.thud(); return;
    }
    case 'scythe': {
      // v14: a foice corta um quadrado de 3x3 na frente do jogador (mais a fileira do lado dele)
      const [px, py] = playerTile();
      const tiles = [];
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) tiles.push([tx + ox, ty + oy]);
      for (const [ax, ay] of [[px - 1, py], [px + 1, py], [px, py - 1], [px, py + 1]]) if (!tiles.some(t => t[0] === ax && t[1] === ay)) tiles.push([ax, ay]);
      let any = false;
      for (const [x, y] of tiles) {
        const kk = key(x, y), oo = S.objs.get(kk);
        if (oo && (oo.t === 'weed' || oo.t === 'tuft' || oo.t === 'flor' || (oo.t === 'arbusto' && oo.stage <= 2))) {
          S.objs.delete(kk); any = true; burst(x * 16 + 8, y * 16 + 10, COL.grassL, 6);
          if (oo.t === 'weed' && Math.random() < .5) gain('fibra', 1, x, y);
        }
      }
      if (any) SFX.cut(); else SFX.swish();
      return;
    }
  }
}

function interact(fromUse = false) {
  if (P1.anim || UI.modalOpen()) return;
  let [tx, ty] = targetTile();
  faceToward(tx, ty);
  [tx, ty] = anchorOf(tx, ty);
  const k = key(tx, ty);
  const o = S.objs.get(k);
  const soil = S.soil.get(k);
  { const i0 = selItem(); if (i0 && i0.cat === 'roupa') { vestirApicultor(); return; } } // v22
  if (interactV15(o, tx, ty)) return;
  if (o && o.t === 'leite') {
    const it = selItem(), sl = S.inv[S.sel];
    if (it && sl && sl.id === 'galao_leite') {
      const cabe = Math.min(5 - (o.n || 0), sl.n);
      if (cabe <= 0) { UI.toast('O suporte já está cheio (5 latões).'); return; }
      o.n = (o.n || 0) + cabe; sl.n -= cabe; if (sl.n <= 0) S.inv[S.sel] = null; UI.refreshHotbar();
      UI.toast(`Latões no suporte: ${o.n}/5. O caminhão passa às 17h.`); return;
    }
    UI.message(`Suporte de latões de leite: ${o.n || 0}/5.\nSegure um latão de leite e toque aqui para colocar.\nO caminhão do leite passa às 17h, leva os latões e paga ${ITEMS.galao_leite.price} moedas por latão.`);
    return;
  }
  // colher
  if (soil && soil.crop && soil.crop.days >= CROPS[soil.crop.id].total) { harvest(tx, ty, soil); return; }
  // porta de casa
  if (tx === HOUSE.doorX && ty === HOUSE.doorY) { UI.askSleep(); return; }
  if (o && o.t === 'sign') { UI.message(SIGNS[o.text]); return; }
  if (o && o.t === 'arbusto' && o.stage >= 4 && o.esp && o.esp !== 'verde') { colherAmoras(o, tx, ty); return; }
  if (o && o.t === 'cogumelo') { colherCogumelo(o, tx, ty); return; }
  if (o && o.t === 'quebrada') { UI.message('Camionete velha, quebrada.\nAinda não liga… um dia ela volta a funcionar.'); return; }
  if (o && o.t === 'poco') {
    const it = selItem();
    if (it && it.tool === 'can') { S.water = MAX_WATER; splash(tx * 16 + 16, ty * 16 + 20, 10); SFX.water(); UI.toast('Regador cheio!'); UI.refreshStatus(); return; }
    UI.message('Poço da fazenda.\nSegure o regador e toque aqui para encher.'); return;
  }
  if (o && o.t === 'ftree' && o.fruit > 0) {
    if (!canAdd(FRUIT_TREES[o.kind].fruit, o.fruit)) { UI.toast('A mochila está cheia!'); return; }
    gain(FRUIT_TREES[o.kind].fruit, o.fruit, tx, ty); o.fruit = 0; W.shakes.set(k, 0.4); SFX.harvest(); return;
  }
  if (o && o.t === 'tree' && o.stage === 4 && o.kind === 'palmeira') { W.shakes.set(k, 0.4); SFX.rustle(); colherCocos(o, tx, ty); return; }
  if (o && o.t === 'tree' && o.stage === 4) {
    W.shakes.set(k, 0.4); SFX.rustle();
    // árvore de enfeite: balança e solta folhas/flores; às vezes cai uma semente (Stardew: 5% por dia)
    burst(tx * 16 + 8, ty * 16 - 30, TREE_PETAL[o.kind] || COL.grassL, 6);
    if (o.seed) { o.seed = false; gain(WILD_TREES[o.kind].seed, 1, tx, ty); }
    else if (!o.sacudiu) UI.toast('A ' + WILD_TREES[o.kind].name + ' ainda não tem semente. Tente amanhã.');
    o.sacudiu = true;
    return;
  }
  // plantar / comer com item na mão
  const it = selItem();
  if (!it) return;
  if (it.place) return colocarV15(tx, ty, it);
  if (it.cat === 'semente') return plantCrop(tx, ty, it);
  if (it.cat === 'muda_arvore') return plantarMuda(tx, ty, it); // v23
  if (it.cat === 'semente_arvore') return plantTree(tx, ty, it);
  // coco: numa terra livre vira coqueiro; em outro lugar, é comida
  if (it.tree) { const oo = S.objs.get(key(tx, ty)); if (tillable(tx, ty) && !S.soil.has(key(tx, ty)) && !inHouse(tx, ty) && (!oo || oo.t === 'tuft' || oo.t === 'flor')) return plantTree(tx, ty, it); }
  if (it.cat === 'muda') return plantFruitTree(tx, ty, it);
  if (it.energy) return UI.askEat(it);
}

function plantCrop(tx, ty, it) {
  const soil = S.soil.get(key(tx, ty));
  if (!soil) { UI.toast('Primeiro prepare a terra com a enxada.'); return; }
  if (soil.crop) return;
  if (blockedByPlayer(tx, ty) && CROPS[it.crop].trellis) { UI.toast('Saia de cima para plantar o feijão.'); return; }
  soil.crop = { id: it.crop, days: 0 };
  removeSel(1); SFX.plant(); burst(tx * 16 + 8, ty * 16 + 10, COL.tilledL, 4);
}
function plantTree(tx, ty, it) {
  const k = key(tx, ty);
  const oo = S.objs.get(k);
  if (!tillable(tx, ty) || (oo && oo.t !== 'tuft' && oo.t !== 'flor') || S.soil.has(k) || inHouse(tx, ty)) { UI.toast('Não dá para plantar aqui.'); return; }
  S.objs.set(k, { t: 'tree', kind: it.tree, stage: 0, hp: 10, d: 0 });
  removeSel(1); SFX.plant();
}
function plantFruitTree(tx, ty, it) {
  for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) {
    const kk = key(x, y), oo = S.objs.get(kk);
    if (!tillable(x, y) || inHouse(x, y) || S.soil.has(kk) || (oo && oo.t !== 'tuft' && oo.t !== 'flor')) {
      UI.toast('A muda precisa de espaço livre em volta (3×3), sem terra arada.'); return;
    }
  }
  S.objs.set(key(tx, ty), { t: 'ftree', kind: it.fruit, age: 0, fruit: 0 });
  removeSel(1); SFX.plant(); UI.toast(`${FRUIT_TREES[it.fruit].name} plantada! Fica adulta em 28 dias.`);
}
function blockedByPlayer(tx, ty) { const [px, py] = playerTile(); return px === tx && py === ty; }

function harvest(tx, ty, soil) {
  const def = CROPS[soil.crop.id];
  let n = 1;
  if (def.qty) n = def.qty[0] + ((Math.random() * (def.qty[1] - def.qty[0] + 1)) | 0);
  if (def.extra && Math.random() < def.extra) n++;
  if (!canAdd(def.harvest, n)) { UI.toast('A mochila está cheia!'); return; }
  gain(def.harvest, n, tx, ty); buzz(25);
  S.stats.colheitas += n;
  if (def.regrow) soil.crop.days = def.total - def.regrow; else soil.crop = null;
  burst(tx * 16 + 8, ty * 16 + 6, COL.grassL, 8); SFX.harvest();
  P1.anim = { tool: null, t: 0, dur: 0.2, tx, ty, done: true };
}
function eat(it) {
  S.energy = Math.min(MAX_ENERGY, S.energy + it.energy);
  removeSel(1); SFX.eat(); UI.refreshStatus();
  UI.toast(`Você comeu: ${it.name} (+${it.energy} de energia)`);
}

// ---------- tempo ----------
let minAcc = 0;
function tickTime(dt) {
  minAcc += dt * MIN_PER_REAL_SEC;
  while (minAcc >= 1) {
    minAcc--; S.time++;
    trafegoMinuto();
    if (typeof chuvaMinuto === 'function') chuvaMinuto();
    if (typeof sementesMinuto === 'function') sementesMinuto();
    if (S.time % 10 === 0) UI.refreshStatus();
    if (S.time === 24 * 60) UI.toast('Já é meia-noite. Melhor ir dormir…');
    if (S.time >= PASS_OUT) { passOut(); return; }
  }
}
function passOut() {
  const lost = Math.min(1000, Math.floor(S.money * 0.1));
  S.money -= lost;
  sleep(true, lost);
}
function sleep(passedOut = false, lost = 0) {
  const late = S.time >= 24 * 60;
  newDay();
  S.energy = passedOut ? Math.floor(MAX_ENERGY * .5) : late ? Math.floor(MAX_ENERGY * .75) : MAX_ENERGY;
  P1.x = SPAWN.x; P1.y = SPAWN.y; P1.dir = 'down'; P1.anim = null;
  const ok = saveGame();
  UI.morning(passedOut, lost, ok);
}
function newDay() {
  const rainToday = S.tomorrow === 'chuva';
  // cultivos
  for (const [k, s] of S.soil) {
    if (s.crop && s.wet) s.crop.days++;
    // terra regada não some; terra vazia e seca há 2 dias ou mais tem 50% de chance de sumir à noite
    if (s.wet) s.dry = 0;
    else {
      s.dry = (s.dry || 0) + 1;
      if (!s.crop && s.dry > 2 && Math.random() < 0.5) { S.soil.delete(k); continue; }
    }
    s.wet = false; // a chuva molha a terra quando começa a cair
  }
  // árvores
  for (const [k, o] of S.objs) {
    if (o.t === 'tree') {
      o.shaken = false; o.sacudiu = false;
      // como no Stardew: 20% de chance por dia de passar de fase; não vira árvore adulta colada em outra árvore adulta
      // cada espécie cresce no seu ritmo; não vira árvore adulta colada em outra árvore adulta
      const cresce = (WILD_TREES[o.kind] && WILD_TREES[o.kind].cresce) || 0.2;
      // a semente fica pelo menos 2 noites no chão; a árvore média, pelo menos 2 noites antes de virar adulta
      const reg = o.stage < 4 && regadaHoje(o); // v23: muda regada cresce mais rápido
      o.d = (o.d || 0) + (reg ? 2 : 1);
      const minimo = [2, 1, 1, 2][o.stage] || 0;
      if (o.stage < 4 && o.d >= minimo && Math.random() < cresce * (reg ? 1.5 : 1) && !(o.stage === 3 && arvoreAdultaPerto(k))) { o.stage++; o.d = 0; if (o.stage === 4) { o.hp = 10; if (o.kind !== 'palmeira' && Math.random() < 0.05) o.colmeia = true; } }
      else if (o.stage === 4 && o.kind === 'palmeira') { if ((o.cocos || 0) < 4 && Math.random() < 0.6) o.cocos = (o.cocos || 0) + 1; } // primavera e verão: até 4 cocos
      else if (o.stage === 4 && !o.seed && Math.random() < 0.5) o.seed = true; // sacudir a árvore dá a semente
    } else if (o.t === 'arbusto') {
      if (o.stage < 4 && Math.random() < 0.2) o.stage++;
      else if (o.stage === 4 && o.esp && o.esp !== 'verde' && (o.frutos || 0) < 5 && Math.random() < 0.55) o.frutos = (o.frutos || 0) + 1; // amoras amadurecem aos poucos
    } else if (o.t === 'ftree') {
      o.age++;
      if (o.age >= 28 && o.fruit < 3) o.fruit++;
    }
  }
  florestaCresce();
  caixasNoite(); // v23
  // o mato volta a nascer aos poucos
  for (let i = 0; i < 8; i++) {
    const x = 3 + ((Math.random() * (MW - 6)) | 0), y = 8 + ((Math.random() * (MH - 12)) | 0);
    const k = key(x, y);
    if (tillable(x, y) && !S.objs.has(k) && !S.soil.has(k) && !inHouse(x, y) && !(x > 52 && y < 18)) S.objs.set(k, { t: 'weed', v: (Math.random() * 3) | 0 });
  }
  S.day++;
  if (S.day > 28) { S.day = 1; S.mes = (S.mes || 0) + 1; if (S.mes > 3) { S.mes = 0; S.year++; } } // ano de 4 meses: 2 de primavera e 2 de verão
  S.weather = S.tomorrow;
  S.tomorrow = Math.random() < 0.2 ? 'chuva' : 'sol';
  // dia de chuva: o céu fecha aos poucos e a chuva começa entre 8h e 15h
  S.chuvaIni = S.weather === 'chuva' ? 8 * 60 + ((Math.random() * 7 * 60) | 0) : null; S.choveu = false;
  S.time = DAY_START; minAcc = 0;
}

// ---------- efeitos ----------
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) W.effects.push({ x, y, vx: (Math.random() - .5) * 60, vy: -20 - Math.random() * 50, life: .45 + Math.random() * .3, t: 0, c: color, s: Math.random() < .5 ? 1 : 2 });
}
function splash(x, y, n) {
  for (let i = 0; i < n; i++) W.effects.push({ x: x + (Math.random() - .5) * 10, y, vx: (Math.random() - .5) * 30, vy: -30 - Math.random() * 40, life: .4 + Math.random() * .2, t: 0, c: Math.random() < .5 ? COL.foam : COL.waterL, s: 1 });
}
function floatText(text, x, y, icon) { W.texts.push({ text, x, y, t: 0, icon }); }

// ---------- estrada: carros, caminhonetes e o caminhão do leite ----------
// mão de direção: quem desce vai pela metade de cá (oeste), quem sobe pela de lá (leste)
function novoVeiculo(desce, img, leite) {
  const centro = desce ? (ROAD.x0 + 1.5) * 16 : (ROAD.x1 - 1.5) * 16;
  W.vehicles.push({ x: Math.round(centro - img.width / 2), y: desce ? -img.height - 8 : MH * 16 + 8, vy: desce ? 95 : -95, img, leite, parou: 0, desce });
}
function sortearVeiculo() {
  const L = SPR.trafego;
  if (!L) { const i = (Math.random() * SPR.cars.length) | 0; return [SPR.cars[i], SPR.carsUp[i]]; }
  let t = Math.random() * L.reduce((a, v) => a + v.peso, 0);
  for (const v of L) { if ((t -= v.peso) < 0) return [v.img, v.up]; }
  return [L[0].img, L[0].up];
}
function trafegoMinuto() {
  if (S.time === 17 * 60) novoVeiculo(true, SPR.caminhaoLeite ? SPR.caminhaoLeite[(S.day || 0) % SPR.caminhaoLeite.length] : SPR.milkTruck, true);
  else if (S.time > DAY_START && S.time < 22 * 60 && Math.random() < 0.025) {
    const desce = Math.random() < 0.5, [a, b] = sortearVeiculo();
    novoVeiculo(desce, desce ? a : b);
  }
}
function recolherLeite() {
  const o = S.objs.get(key(MILK.x, MILK.y));
  if (!o || !o.n) { if (Math.abs(P1.y / 16 - MILK.y) < 25) UI.toast('O caminhão do leite passou. O suporte estava vazio.'); return; }
  const ganho = o.n * ITEMS.galao_leite.price;
  S.money += ganho; UI.toast(`O caminhão do leite levou ${o.n} ${o.n > 1 ? 'latões' : 'latão'}: +${ganho} moedas`);
  o.n = 0; UI.refreshStatus(); SFX.harvest && SFX.harvest();
}
function atualizarVeiculos(dt) {
  W.poeira = W.poeira || [];
  for (const v of W.vehicles) {
    const parada = (LANE_Y + 1) * 16 - (v.img.height >> 1);
    if (v.leite && !v.feito && v.y >= parada) {
      if (!v.parou) { v.parou = 2.5; recolherLeite(); }
      v.parou -= dt; if (v.parou > 0) continue; v.feito = true;
    }
    v.y += v.vy * dt;
    // poeira da estrada de terra saindo dos pneus de trás
    if (W.get(Math.floor((v.x + v.img.width / 2) / 16), Math.floor((v.y + v.img.height / 2) / 16)) === G.ROAD) {
      v.po = (v.po || 0) + dt * 26;
      while (v.po >= 1) {
        v.po--;
        const traseira = v.vy > 0 ? v.y + 6 : v.y + v.img.height - 6;
        const lado = Math.random() < .5 ? v.x + 3 : v.x + v.img.width - 3;
        W.poeira.push({ x: lado + (Math.random() - .5) * 3, y: traseira, vx: (lado < v.x + v.img.width / 2 ? -1 : 1) * (4 + Math.random() * 10), vy: -v.vy * 0.12 + (Math.random() - .5) * 6, r: 1.2, t: 0, life: 0.8 + Math.random() * 0.6 });
      }
    }
  }
  for (const p of W.poeira) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.r += dt * 4.5; }
  W.poeira = W.poeira.filter(p => p.t < p.life);
  W.vehicles = W.vehicles.filter(v => v.y > -v.img.height - 40 && v.y < MH * 16 + 40);
}

function update(dt) {
  if (W && W.vehicles) atualizarVeiculos(dt);
  if (W && typeof atualizarCaindo === 'function') atualizarCaindo(dt);
  if (W) atualizarChao(dt);
  if (W) atualizarAves(dt);
  if (W) atualizarAbelhas(dt);
  if (W && typeof atualizarBorboletas === 'function') atualizarBorboletas(dt);
  if (exitMsgT > 0) exitMsgT -= dt;
  // animação de ferramenta
  if (P1.anim) {
    P1.anim.t += dt;
    if (!P1.anim.done && P1.anim.t >= P1.anim.dur * 0.55) {
      P1.anim.done = true;
      const it = ITEMS[P1.anim.tool];
      if (it) applyTool(it.tool, P1.anim.tx, P1.anim.ty);
    }
    if (P1.anim.t >= P1.anim.dur) P1.anim = null;
  }
  // segurar o botão Usar ou o dedo no quadrado repete a ferramenta
  if (!P1.anim && !UI.modalOpen() && HOLD.on) {
    if (HOLD.tile) smartAct(HOLD.tile[0], HOLD.tile[1], true); else useTool(true);
  }
  // movimento: joystick/teclado têm prioridade sobre o caminho tocado
  let [mx, my] = INPUT.moveVec();
  if (P1.sentado && (mx || my)) levantarV15();
  if (mx || my) PATH = null;
  else if (PATH && !P1.anim && !UI.modalOpen()) [mx, my] = followPath(dt);
  P1.moving = !P1.anim && (mx || my) && !UI.modalOpen();
  if (P1.moving) {
    if (Math.abs(mx) > Math.abs(my)) P1.dir = mx > 0 ? 'right' : 'left'; else P1.dir = my > 0 ? 'down' : 'up';
    movePlayer(mx, my, dt);
    P1.walkT += dt;
    P1.frame = Math.floor(P1.walkT * 7) % 4;
  } else { P1.walkT = 0; P1.frame = 0; }
  if (P1.moving) { // grama alta, flores e taboas balançam quando o jogador passa por dentro
    const tx = Math.floor(P1.x / 16), ty = Math.floor((P1.y - 2) / 16), k = key(tx, ty), o = S.objs.get(k);
    if (o && (o.t === 'tuft' || o.t === 'flor') && !(W.shakes.get(k) > 0.35)) { W.shakes.set(k, 0.7); if (Math.random() < 0.3) SFX.rustle && SFX.rustle(); }
    const kb = 'b' + tx + ',' + ty; if (W.beira && !(W.shakes.get(kb) > 0.35) && W.beira.some(b => b.x === tx && b.y === ty)) W.shakes.set(kb, 0.7);
  }
  if (!UI.modalOpen() && !UI.paused) tickTime(dt);
  // efeitos
  for (const e of W.effects) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 160 * dt; }
  W.effects = W.effects.filter(e => e.t < e.life);
  for (const t of W.texts) t.t += dt;
  W.texts = W.texts.filter(t => t.t < 1.3);
  for (const f of W.falling) f.t += dt;
  W.falling = W.falling.filter(f => f.t < 1.1);
  for (const [k, v] of W.shakes) { if (v - dt <= 0) W.shakes.delete(k); else W.shakes.set(k, v - dt); }
}

// ---------- toque: andar até o quadrado e agir ----------
let PATH = null;
const HOLD = { on: false, tile: null };
function walkable(x, y) { return !blocked(x, y); }
// busca em largura (4 direções) até um dos quadrados de destino
function findPath(goals) {
  const [sx, sy] = playerTile();
  const goalSet = new Set(goals.map(([x, y]) => key(x, y)));
  if (goalSet.has(key(sx, sy))) return [];
  const prev = new Map([[key(sx, sy), null]]);
  const q = [[sx, sy]];
  for (let qi = 0; qi < q.length && qi < 6000; qi++) {
    const [x, y] = q[qi];
    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (prev.has(k) || !walkable(nx, ny)) continue;
      prev.set(k, key(x, y));
      if (goalSet.has(k)) {
        const path = []; let c = k;
        while (c && c !== key(sx, sy)) { path.unshift(unkey(c)); c = prev.get(c); }
        return path;
      }
      q.push([nx, ny]);
    }
  }
  return null;
}
function hasAction(tx, ty) {
  const k = key(tx, ty);
  return S.objs.has(k) || S.soil.has(k) || W.get(tx, ty) === G.WATER || (tx === HOUSE.doorX && ty === HOUSE.doorY) || ehLenha(tx, ty);
}
// toque num quadrado: perto = age; longe = anda até lá (e age se houver algo)
function tapTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return;
  if (P1.sentado) levantarV15();
  // toque na copa de uma árvore adulta (acima do tronco) vale como toque na árvore
  if (!S.objs.has(key(tx, ty))) for (let dy = 1; dy <= 3; dy++) { const o = S.objs.get(key(tx, ty + dy)); if (o && o.t === 'tree' && o.stage === 4) { ty += dy; break; } if (o) break; }
  const [px, py] = playerTile();
  const near = Math.abs(tx - px) <= 1 && Math.abs(ty - py) <= 1 && !(tx === px && ty === py);
  W.tapMark = { x: tx, y: ty, t: 0 };
  const it = selItem();
  const useHere = hasAction(tx, ty) || (it && (it.cat !== 'ferramenta' || it.tool === 'hoe'));
  if (near && useHere) { PATH = null; smartAct(tx, ty); return true; }
  const act = (hasAction(tx, ty) || (it && it.place)) && !(tx === px && ty === py);
  let goals;
  if (walkable(tx, ty) && !act) goals = [[tx, ty]];
  else {
    goals = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [tx + a, ty + b]).filter(([x, y]) => walkable(x, y));
  }
  const path = goals.length ? findPath(goals) : null;
  if (!path) { UI.toast('Não dá para chegar aí.'); return false; }
  PATH = { steps: path, i: 0, act: act ? [tx, ty] : null, stuck: 0, lastD: 1e9 };
  if (!path.length && act) { PATH = null; smartAct(tx, ty); }
  return false;
}
function followPath(dt) {
  const p = PATH;
  if (p.i >= p.steps.length) {
    const act = p.act, fn = p.fn; PATH = null;
    if (fn) fn(); else if (act) smartAct(act[0], act[1]);
    return [0, 0];
  }
  const [nx, ny] = p.steps[p.i];
  const gx = nx * 16 + 8, gy = ny * 16 + 11;
  const dx = gx - P1.x, dy = gy - P1.y, d = Math.hypot(dx, dy);
  if (d < 2.5) { p.i++; p.lastD = 1e9; p.stuck = 0; return followPath(dt); }
  if (d >= p.lastD - 0.05) { p.stuck += dt; if (p.stuck > 0.6) { PATH = null; return [0, 0]; } } else p.stuck = 0;
  p.lastD = d;
  return [dx / d, dy / d];
}
// escolhe a ferramenta certa para o que está no quadrado
function autoTool(tx, ty) {
  if (!S.autoTool) return;
  const it = selItem();
  if (it && it.cat !== 'ferramenta') return;
  [tx, ty] = anchorOf(tx, ty);
  const k = key(tx, ty), o = S.objs.get(k), s = S.soil.get(k);
  let want = null;
  if (o) {
    if (o.t === 'weed' || o.t === 'tuft' || o.t === 'flor') want = 'scythe';
    else if (o.t === 'stone' || o.t === 'boulder' || o.t === 'pedrao') want = 'pick';
    else if ((o.t === 'tree' && o.stage === 0) || o.t === 'cogumelo') want = 'hoe';
    else if (o.t === 'tocao' || o.t === 'tora') want = 'axe';
    else if (o.t === 'twig' || o.t === 'stump' || o.t === 'treestump' || o.t === 'tree' || o.t === 'arbusto') want = 'axe';
    else if (o.t === 'poco') want = 'can';
  } else if (W.get(tx, ty) === G.WATER) want = 'can';
  else if (s) { if (!s.wet && (s.crop || (it && it.tool === 'hoe'))) want = 'can'; }
  if (!want || (it && it.tool === want)) return;
  const idx = S.inv.findIndex((sl, i) => sl && ITEMS[sl.id].tool === want);
  if (idx >= 0) { S.sel = idx; UI.refreshHotbar(); }
}
// ação inteligente: colhe, abre, planta ou usa a ferramenta certa
function smartAct(tx, ty, repeat = false) {
  if (P1.anim || UI.modalOpen()) return;
  mouseTile = [tx, ty]; lastInput = 'mouse';
  const k = key(tx, ty), s = S.soil.get(k), o = S.objs.get(k);
  let it = selItem();
  const ready = s && s.crop && s.crop.days >= CROPS[s.crop.id].total;
  const special = (tx === HOUSE.doorX && ty === HOUSE.doorY) || (o && (o.t === 'sign' || (o.t === 'ftree' && o.fruit > 0) || (o.t === 'tree' && o.stage === 4 && o.kind === 'palmeira' && o.cocos > 0) || o.t === 'quebrada' || o.t === 'cogumelo' || (o.t === 'arbusto' && o.stage >= 4 && o.frutos > 0) || (o.t === 'parte' && S.objs.get(key(o.ax, o.ay)) && S.objs.get(key(o.ax, o.ay)).t === 'quebrada'))) || especialV15(o, tx, ty);
  if (!repeat && (ready || special)) { interact(); HOLD.on = false; return; }
  // v23: muda (fases 1 a 3): regar, desenterrar com a enxada ou ver as informações — nunca corta sem querer
  if (o && o.t === 'tree' && o.stage >= 1 && o.stage <= 3) { HOLD.on = false; if (!repeat) mudaToque(o, tx, ty, it); return; }
  // árvore adulta: com ferramenta na mão, troca para o machado e corta; sem ferramenta, sacode
  if (!repeat && o && o.t === 'tree' && o.stage === 4 && !(it && it.cat === 'ferramenta' && S.autoTool) && !(it && it.tool === 'axe')) { interact(); return; }
  if (it && it.cat !== 'ferramenta') {
    if (repeat) return;
    // semente em terra ainda não arada: troca para a enxada
    if (it.cat === 'semente' && !s && S.autoTool && tillable(tx, ty) && !o) { const h = S.inv.findIndex((sl, i) => i < HOTBAR && sl && sl.id === 'enxada'); if (h >= 0) { UI.toast('Primeiro prepare a terra com a enxada.'); } }
    interact(); return;
  }
  if (S.carrega) { if (!repeat) UI.toast('Você está carregando o caixote. Segure o dedo num lugar livre para soltar.'); HOLD.on = false; return; }
  if (!repeat) autoTool(tx, ty);
  useTool(repeat);
}
function buzz(ms = 12) { try { if (S && S.vibrate !== false && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } }
