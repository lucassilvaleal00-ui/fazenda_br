// ===== Fazenda Br — mapa da fazenda (160 x 124: o dobro da largura e da altura da fazenda padrão) =====
// Desenho do usuário: casa no alto à direita, suporte de leite ao lado, estradinha na frente da casa,
// estrada principal à direita (vai do norte ao sul), rio grande embaixo com ponte de madeira,
// lago à esquerda e mata fechando as bordas.
const MW = 160, MH = 124;
const MAP_V = 5; // v12: casa maior sem cerca, árvores no quintal, camionete quebrada
const MAP_V_BASE = 2; // v9 só mexe nas cercas, portões, poço e vasos: o mapa da v8 é ajustado sem apagar nada
const POCO = { x: 117, y: 7 }; // v13: poço novo, maior, um pouco mais longe da casa          // poço ao lado da casa (2x2)
const FARM_GATE = { x: 143, y: 13 };    // portão da fazenda na estrada (2 quadrados em pé)
const YARD_GATE = { x: 130, y: 12 };    // portão de ferro do quintal (2 quadrados)
const G = { DIRT: 0, GRASS: 1, PATH: 2, WATER: 3, CLIFF: 4, PLAT: 5, FOREST: 6, YARD: 7, COBBLE: 8, ROAD: 9, BRIDGE: 10 };
const BLOCK_GROUND = new Set([G.WATER, G.CLIFF, G.PLAT, G.FOREST]);

const ROAD = { x0: 144, x1: 149 };          // estrada principal (6 quadrados de largura)
const RIVER = { y0: 104, y1: 110 };         // rio grande
const HOUSE = { x: 121, y: 2, w: 13, h: 9, doorX: 130, doorY: 10 }; // v12: casa 1,3x maior (13x9), porta no mesmo lugar
const MILK = { x: 136, y: 9 };              // suporte de galões (2 quadrados de largura)
const LANE_Y = 13;                          // estradinha na frente da casa (y 13 e 14)

function smoothNoise(x, y, scale, seed) {
  const fx = x / scale, fy = y / scale;
  const x0 = Math.floor(fx), y0 = Math.floor(fy);
  const tx = fx - x0, ty = fy - y0;
  const s = t => t * t * (3 - 2 * t);
  const a = hash2(x0, y0, seed), b = hash2(x0 + 1, y0, seed), c = hash2(x0, y0 + 1, seed), d = hash2(x0 + 1, y0 + 1, seed);
  return (a + (b - a) * s(tx)) + ((c + (d - c) * s(tx)) - (a + (b - a) * s(tx))) * s(ty);
}

function buildMap() {
  const ground = new Uint8Array(MW * MH);
  const idx = (x, y) => y * MW + x;
  const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < MW && y < MH) ground[idx(x, y)] = v; };
  const get = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? G.FOREST : ground[idx(x, y)];

  // mata fechando as bordas: em cima, à esquerda, depois da estrada e depois do rio
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const n = smoothNoise(x, y, 5, 7) * 2.5;
    if (x < 3 + n || y < 3 + n * 0.6 || x > ROAD.x1 + 1 || y > RIVER.y1 + 1 + n * 0.5) set(x, y, G.FOREST);
  }
  // faixa de grama entre a fazenda e a estrada
  for (let y = 0; y <= RIVER.y1 + 1; y++) for (let x = ROAD.x0 - 3; x < ROAD.x0; x++) set(x, y, G.GRASS);
  // rio grande (margem um pouco irregular)
  for (let x = 0; x < MW; x++) {
    const top = RIVER.y0 + Math.round(smoothNoise(x, 0, 6, 41) * 1.6 - 0.8), bot = RIVER.y1 + Math.round(smoothNoise(x, 9, 6, 42) * 1.6 - 0.8);
    for (let y = top; y <= bot; y++) set(x, y, G.WATER);
  }
  // estrada principal, de cima a baixo, com ponte sobre o rio
  for (let y = 0; y < MH; y++) for (let x = ROAD.x0; x <= ROAD.x1; x++) set(x, y, get(x, y) === G.WATER ? G.BRIDGE : G.ROAD);
  // quintal da casa e estradinha da frente
  for (let y = 3; y < LANE_Y; y++) for (let x = 118; x < ROAD.x0 - 3; x++) set(x, y, G.YARD);
  for (let y = HOUSE.y; y < 3; y++) for (let x = HOUSE.x; x < HOUSE.x + HOUSE.w; x++) set(x, y, G.YARD);
  for (let y = HOUSE.doorY + 1; y < LANE_Y; y++) set(HOUSE.doorX, y, G.COBBLE);
  for (let x = 112; x < ROAD.x0; x++) { set(x, LANE_Y, G.PATH); set(x, LANE_Y + 1, G.PATH); }
  // lago à esquerda, no alto
  const pond = (cx, cy, rx, ry, seed) => {
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const a = Math.atan2(y - cy, x - cx);
      const r = 1 + 0.13 * Math.sin(3 * a + seed) + 0.08 * Math.sin(5 * a + seed * 2);
      const dx = (x - cx) / (rx * r), dy = (y - cy) / (ry * r);
      if (dx * dx + dy * dy <= 1) set(x, y, G.WATER);
    }
  };
  pond(36, 30, 12, 9, 12);
  // manchas de grama sobre a terra
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (get(x, y) === G.DIRT && smoothNoise(x, y, 7, 21) > 0.55) set(x, y, G.GRASS);
  }

  // ---------- objetos ----------
  const objs = new Map();
  const decor = []; // árvores e arbustos da mata (só enfeite)
  const beira = []; // taboas e gramíneas na beira da água (só enfeite)
  const k = (x, y) => x + ',' + y;
  const rnd = makeRng(2026);
  const pick = (list) => { let t = rnd() * list.reduce((a, b) => a + b[1], 0); for (const [k2, w] of list) { if ((t -= w) < 0) return k2; } return list[0][0]; };
  const ARV = [['brauna', 3], ['angico', 3], ['craibeira', 2.5], ['jurema', 1.5], ['mogno', 1.2], ['seringueira', 1.5], ['palmeira', 0.8]];

  // cercas, portões, poço, suporte de leite e placa (v9)
  cercasEPoco(objs, get);
  quintalV12(objs, null);
  objs.set(k(MILK.x, MILK.y), { t: 'leite', n: 0 }); objs.set(k(MILK.x + 1, MILK.y), { t: 'parte', ax: MILK.x, ay: MILK.y });

  // mata das bordas
  const ocup = new Set();
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (get(x, y) !== G.FOREST) continue;
    // v12: mata bem fechada, árvore quase colada em árvore
    if (x >= HOUSE.x - 1 && x <= HOUSE.x + HOUSE.w && y >= HOUSE.y - 1 && y < HOUSE.y + HOUSE.h) continue;
    if (rnd() < 0.85 && !ocup.has((x - 1) + ',' + y) && !ocup.has(x + ',' + (y - 1))) { decor.push({ x, y, kind: pick(ARV), bush: rnd() < 0.22 }); ocup.add(x + ',' + y); }
  }

  // a fazenda toda tomada pela natureza, como no começo do Stardew
  const livre = (x, y) => { const g = get(x, y); return (g === G.DIRT || g === G.GRASS) && !objs.has(k(x, y)); };
  const perto = (x, y, r, fn) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (fn(get(x + dx, y + dy), objs.get(k(x + dx, y + dy)))) return true; return false; };
  const nearHome = (x, y) => x > 108 && y < 22;
  const grande = (x, y, t, extra) => {
    if (![[0, 0], [1, 0], [0, 1], [1, 1]].every(([dx, dy]) => livre(x + dx, y + dy))) return false;
    objs.set(k(x, y), Object.assign({ t, hp: 10 }, extra));
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) objs.set(k(x + dx, y + dy), { t: 'parte', ax: x, ay: y });
    return true;
  };
  for (let y = 3; y < RIVER.y0; y++) for (let x = 3; x < ROAD.x0 - 3; x++) {
    if (!livre(x, y)) continue;
    const agua = perto(x, y, 1, g => g === G.WATER);
    const casa = nearHome(x, y);
    const mata = smoothNoise(x, y, 9, 31);
    // árvores em bosques
    const pArv = casa ? 0 : mata > 0.68 ? 0.38 : mata > 0.55 ? 0.1 : 0.02;
    if (!agua && rnd() < pArv && !perto(x, y, 1, (g, o) => o && (o.t === 'tree' || o.t === 'parte' || o.t === 'tocao' || o.t === 'tora' || o.t === 'pedrao'))) {
      objs.set(k(x, y), { t: 'tree', kind: pick(ARV), stage: 4, hp: 10 });
      continue;
    }
    // perto da água fica mais limpo (as taboas e gramíneas ficam dentro d'água, na beirada)
    if (agua && rnd() < 0.5) continue;
    const r = rnd();
    // peças grandes de 2x2: toco grande, tora caída e pedra grande
    if (!casa && r < 0.012) { const q = rnd(); if (q < 0.35) grande(x, y, 'tocao'); else if (q < 0.6) grande(x, y, 'tora'); else grande(x, y, 'pedrao', { v: (rnd() * 6) | 0 }); continue; }
    const dens = casa ? 0.12 : 0.42;
    if (r < dens) {
      const q = rnd(); let o;
      if (q < 0.2) o = { t: 'weed', v: (rnd() * 3) | 0 };
      else if (q < 0.42) o = { t: 'tuft', v: (rnd() * 3) | 0, n: 2 + ((rnd() * 3) | 0) };
      else if (q < 0.52) o = { t: 'flor', c: (smoothNoise(x, y, 7, 77) * 4) | 0, n: 2 + ((rnd() * 3) | 0) };
      else if (q < 0.68) o = { t: 'stone', v: (rnd() * 11) | 0 };
      else if (q < 0.74) o = { t: 'twig' };
      else if (q < 0.87) { const st = rnd() < 0.6 ? 4 : 1 + ((rnd() * 3) | 0), esp = especieArbusto(x, y); o = { t: 'arbusto', stage: st, v: (rnd() * 9) | 0, esp, frutos: st === 4 && esp !== 'verde' ? (rnd() * 4) | 0 : 0 }; }
      else if (q < 0.93) o = { t: 'stump', hp: 5 };
      else o = { t: 'stone', v: (rnd() * 11) | 0 };
      objs.set(k(x, y), o);
    }
  }
  decor.sort((a, b) => a.y - b.y);
  // v11: taboas e gramíneas dentro da água, na beirada (encostadas na margem)
  for (let y = 1; y < MH - 1; y++) for (let x = 1; x < MW - 1; x++) {
    if (get(x, y) !== G.WATER) continue;
    const terra = (a, b) => { const g = get(a, b); return g !== G.WATER && g !== G.BRIDGE && g !== G.ROAD; };
    const lados = [[0, -1], [1, 0], [0, 1], [-1, 0]].filter(([dx, dy]) => terra(x + dx, y + dy));
    if (!lados.length || hash2(x, y, 41) >= 0.42) continue;
    const [dx, dy] = lados[(hash2(x, y, 42) * lados.length) | 0];
    beira.push({ x, y, v: (hash2(x, y, 43) * 4) | 0, dx, dy });
  }
  return { ground, objs, decor, get, beira };
}

// v9: cerca de ferro no quintal com portão, cerca de madeira ao longo da estrada com portão na entrada,
// poço ao lado da casa e nada de vasos. Serve para mapa novo e para ajustar o mapa salvo da v8.
function cercasEPoco(objs, get) {
  const k = (x, y) => x + ',' + y;
  // limpa o que havia nesses lugares
  for (const [kk, o] of [...objs]) if (o.t === 'pot' || o.t === 'fence' || o.t === 'portao' || o.t === 'poco' || o.t === 'sign' || (o.t === 'parte' && (o.ax === POCO.x && o.ay === POCO.y || o.ax === FARM_GATE.x && o.ay === FARM_GATE.y || o.ax === YARD_GATE.x && o.ay === YARD_GATE.y))) objs.delete(kk);
  const por = (x, y, o) => { const kk = k(x, y), a = objs.get(kk); if (a && a.t === 'parte') { const b = objs.get(k(a.ax, a.ay)); if (b && b.t !== 'leite') { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) objs.delete(k(a.ax + dx, a.ay + dy)); } } else if (a && a.t !== 'leite') objs.delete(kk); objs.set(kk, o); };
  // quintal: frente (y 12) de x 118 até a cerca da estrada, lado esquerdo (x 117)
  const yq = LANE_Y - 1;
  for (let x = 118; x < ROAD.x0 - 1; x++) if (x !== YARD_GATE.x && x !== YARD_GATE.x + 1) por(x, yq, { t: 'fence', d: 'h', m: 'ferro' });
  por(YARD_GATE.x, yq, { t: 'portao', d: 'h', m: 'ferro' }); por(YARD_GATE.x + 1, yq, { t: 'parte', ax: YARD_GATE.x, ay: yq });
  for (let y = 3; y < yq; y++) por(117, y, { t: 'fence', d: 'v', m: 'ferro' });
  por(117, yq, { t: 'fence', d: 'p', m: 'ferro' });
  // estrada: cerca de madeira do alto até o rio, com portão na estradinha
  const xc = ROAD.x0 - 1;
  for (let y = 0; y < MH; y++) {
    const g = get(xc, y); if (g === G.WATER || g === G.BRIDGE) break;
    if (y === FARM_GATE.y) { por(xc, y, { t: 'portao', d: 'v', m: 'madeira' }); continue; }
    if (y === FARM_GATE.y + 1) { por(xc, y, { t: 'parte', ax: xc, ay: FARM_GATE.y }); continue; }
    por(xc, y, { t: 'fence', d: y === yq ? 'p' : 'v', m: 'madeira' });
  }
  // poço ao lado da casa
  por(POCO.x, POCO.y, { t: 'poco' });
  for (const [dx, dy] of [[1, 0], [0, 1], [1, 1]]) por(POCO.x + dx, POCO.y + dy, { t: 'parte', ax: POCO.x, ay: POCO.y });
  // placa da estrada, do lado de dentro do portão
  por(ROAD.x0 - 3, LANE_Y + 2, { t: 'sign', text: 'estrada' });
}

// v10: ajusta um mapa salvo da v9 sem apagar a fazenda: limpa o lugar da casa nova, muda o poço de lugar
// e transforma parte do capim em flores
function ajustarV10(objs, soil, get) {
  const k = (x, y) => x + ',' + y;
  for (let y = HOUSE.y; y < HOUSE.y + HOUSE.h; y++) for (let x = HOUSE.x; x < HOUSE.x + HOUSE.w; x++) {
    const o = objs.get(k(x, y));
    if (o && o.t === 'parte') { const a = objs.get(k(o.ax, o.ay)); if (a && a.t !== 'leite') for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) objs.delete(k(o.ax + dx, o.ay + dy)); }
    if (o && o.t !== 'leite') objs.delete(k(x, y));
    soil.delete(k(x, y));
  }
  cercasEPoco(objs, get);
  let i = 0;
  for (const o of objs.values()) if (o.t === 'tuft' && (i++ % 4 === 0)) { o.t = 'flor'; o.c = i % 4; }
}
