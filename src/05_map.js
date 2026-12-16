// ===== Fazenda Br — mapa da fazenda (80 x 65) =====
const MW = 80, MH = 65;
const G = { DIRT: 0, GRASS: 1, PATH: 2, WATER: 3, CLIFF: 4, PLAT: 5, FOREST: 6, YARD: 7, COBBLE: 8 };
const BLOCK_GROUND = new Set([G.WATER, G.CLIFF, G.PLAT, G.FOREST]);

const HOUSE = { x: 62, y: 4, w: 7, h: 6, doorX: 65, doorY: 9 };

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

  // borda de mata irregular
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const n = smoothNoise(x, y, 5, 7) * 2.5;
    if (x < 2 + n || x > MW - 3 - n || y < 2 + n * 0.6 || y > MH - 3 - n) set(x, y, G.FOREST);
  }
  // planalto no alto (penhasco ao norte) e bloco a noroeste
  for (let x = 2; x < 52; x++) {
    const depth = 6 + Math.round(smoothNoise(x, 0, 6, 3) * 2);
    for (let y = 2; y < depth; y++) set(x, y, G.PLAT);
    set(x, depth, G.CLIFF); set(x, depth + 1, G.CLIFF);
  }
  for (let y = 2; y < 30; y++) {
    const w = 9 + Math.round(smoothNoise(0, y, 5, 4) * 2);
    for (let x = 2; x < w; x++) set(x, y, G.PLAT);
  }
  for (let x = 2; x < 11; x++) { set(x, 30, G.CLIFF); set(x, 31, G.CLIFF); }
  // trilha norte
  for (let y = 0; y < 11; y++) for (let x = 38; x <= 40; x++) set(x, y, G.PATH);

  // quintal da casa
  for (let y = 3; y < 15; y++) for (let x = 54; x < 77; x++) set(x, y, G.YARD);
  for (let y = 10; y < 14; y++) set(65, y, G.COBBLE);
  for (let x = 55; x < 80; x++) { set(x, 13, G.PATH); set(x, 14, G.PATH); }
  for (let y = 14; y < 18; y++) for (let x = 64; x <= 66; x++) set(x, y, G.PATH);
  // saída sudoeste
  for (let y = 56; y < MH; y++) for (let x = 5; x <= 7; x++) set(x, y, G.PATH);

  // lagos
  const pond = (cx, cy, rx, ry, seed) => {
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
      const a = Math.atan2(y - cy, x - cx);
      const r = 1 + 0.13 * Math.sin(3 * a + seed) + 0.08 * Math.sin(5 * a + seed * 2);
      const dx = (x - cx) / (rx * r), dy = (y - cy) / (ry * r);
      if (dx * dx + dy * dy <= 1) set(x, y, G.WATER);
    }
  };
  pond(70, 37, 3.6, 2.6, 11);
  pond(40, 54, 7.5, 4.5, 12);

  // manchas de grama sobre a terra
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    if (get(x, y) === G.DIRT && smoothNoise(x, y, 7, 21) > 0.6) set(x, y, G.GRASS);
  }

  // ---------- objetos ----------
  const objs = new Map();
  const decor = []; // árvores da mata (só enfeite)
  const k = (x, y) => x + ',' + y;
  const rnd = makeRng(2026);
  const reserved = new Set();
  const reserve = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) reserved.add(k(x, y)); };
  reserve(36, 8, 7, 4); // chegada da trilha norte

  // cercas do quintal
  for (let x = 54; x < 77; x++) if (x < 63 || x > 67) objs.set(k(x, 15), { t: 'fence', d: 'h' });
  for (let y = 3; y < 13; y++) objs.set(k(54, y), { t: 'fence', d: 'v' });
  objs.set(k(54, 15), { t: 'fence', d: 'p' });
  objs.set(k(61, 9), { t: 'pot' }); objs.set(k(69, 9), { t: 'pot' });
  objs.set(k(41, 9), { t: 'sign', text: 'norte' });
  objs.set(k(76, 12), { t: 'sign', text: 'leste' });
  objs.set(k(8, 57), { t: 'sign', text: 'sul' });

  const pick = (rnd, list) => { let t = rnd() * list.reduce((a, b) => a + b[1], 0); for (const [k2, w] of list) { if ((t -= w) < 0) return k2; } return list[0][0]; };
  const nearTree = (x, y) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const o = objs.get(k(x + dx, y + dy)); if (o && (o.t === 'tree')) return true;
    }
    return false;
  };
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const g = get(x, y);
    if (g === G.FOREST) {
      if (rnd() < 0.42 && !decor.some(d => Math.abs(d.x - x) < 2 && Math.abs(d.y - y) < 2)) decor.push({ x, y, kind: pick(rnd, [['jatoba', 4], ['pau_brasil', 3], ['pinheiro', 3], ['paineira', 1], ['ipe', 1.2], ['ipe_roxo', 1.2]]), bush: rnd() < 0.3 });
      continue;
    }
    if (g === G.PLAT) {
      if (rnd() < 0.14 && !decor.some(d => Math.abs(d.x - x) < 2 && Math.abs(d.y - y) < 2)) decor.push({ x, y, kind: pick(rnd, [['palmeira', 3], ['pinheiro', 2], ['ipe', 1], ['ipe_roxo', 1], ['paineira', 1]]) });
      continue;
    }
    if (g !== G.DIRT && g !== G.GRASS) continue;
    const key = k(x, y);
    if (reserved.has(key) || objs.has(key)) continue;
    // perto da água não nasce árvore
    let nearWater = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (get(x + dx, y + dy) === G.WATER) nearWater = true;
    const forestN = smoothNoise(x, y, 9, 31);
    const nearHome = x > 46 && y < 28;
    const treeChance = nearHome ? 0 : forestN > 0.7 ? 0.4 : forestN > 0.58 ? 0.08 : 0.01;
    if (!nearWater && rnd() < treeChance && !nearTree(x, y) && get(x, y - 1) !== G.CLIFF) {
      const kind = pick(rnd, [['jatoba', 3], ['pinheiro', 2], ['ipe', 2], ['ipe_roxo', 2], ['paineira', 1], ['pau_brasil', 2], ['palmeira', 1.5]]);
      objs.set(key, { t: 'tree', kind, stage: 4, hp: 10 });
      continue;
    }
    const debrisChance = nearHome ? 0.12 : 0.3;
    const r = rnd();
    if (r < debrisChance) {
      const q = rnd();
      let o;
      if (q < 0.4) o = { t: 'weed', v: (rnd() * 3) | 0 };
      else if (q < 0.65) o = { t: 'stone', v: (rnd() * 6) | 0 };
      else if (q < 0.86) o = { t: 'twig' };
      else if (q < 0.94) o = { t: 'stump', hp: 5 };
      else o = { t: 'boulder', hp: 5 };
      objs.set(key, o);
    } else if (r < debrisChance + 0.06) {
      objs.set(key, { t: 'tuft', v: (rnd() * 3) | 0, n: 2 + ((rnd() * 3) | 0) });
    }
  }
  decor.sort((a, b) => a.y - b.y);
  return { ground, objs, decor, get };
}
