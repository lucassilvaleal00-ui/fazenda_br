// ===== Fazenda Br — utilidades =====
'use strict';
const TILE = 16;

// Gerador aleatório com semente (mesmo mapa sempre)
function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return function () {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return (s >>> 0) / 4294967296;
  };
}
function hash2(x, y, seed = 0) {
  let h = (x * 374761393 + y * 668265263 + seed * 982451653) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

// ---------- cores ----------
function hexToRgb(h) {
  h = h.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
}
function shadeHex(h, f) { // f<1 escurece, f>1 clareia
  const [r, g, b] = hexToRgb(h);
  if (f < 1) return rgbToHex(r * f, g * f * 0.97, b * f * 1.02);
  return rgbToHex(r + (255 - r) * (f - 1), g + (255 - g) * (f - 1), b + (255 - b) * (f - 1));
}

// ---------- canvas de sprites ----------
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}
function P(ctx, x, y, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); }
function R(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
// elipse preenchida em pixels
function E(ctx, cx, cy, rx, ry, c) {
  ctx.fillStyle = c;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) ctx.fillRect(x, y, 1, 1);
    }
  }
}
// linha de pixels
function L(ctx, x0, y0, x1, y1, c) {
  ctx.fillStyle = c;
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}
// desenha mapa de caracteres
function M(ctx, ox, oy, rows, pal) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const c = pal[ch];
      if (c) P(ctx, ox + x, oy + y, c);
    }
  }
}
// contorno automático: pinta de escuro os pixels vazios vizinhos a pixels cheios
function outline(canvas, color = '#2a1a12', diag = false) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 40;
  const add = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (solid(x, y)) continue;
    if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1) ||
      (diag && (solid(x - 1, y - 1) || solid(x + 1, y - 1) || solid(x - 1, y + 1) || solid(x + 1, y + 1)))) add.push([x, y]);
  }
  const [r, g, b] = hexToRgb(color);
  for (const [x, y] of add) { const i = (y * w + x) * 4; d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
// espelha horizontalmente
function flipH(src) {
  const [c, ctx] = makeCanvas(src.width, src.height);
  ctx.translate(src.width, 0); ctx.scale(-1, 1); ctx.drawImage(src, 0, 0);
  return c;
}
function sprite(w, h, fn, ol = '#2a1a12', diag = false) {
  const [c, ctx] = makeCanvas(w, h);
  fn(ctx, c);
  if (ol) outline(c, ol, diag);
  return c;
}

// ---------- ajudantes da skill pixel-art-jogo-fazenda ----------
// rampa: { dd, d, base, l, ll } (sombra profunda → brilho)
function rp(dd, d, base, l, ll) { return { dd, d, base, l, ll: ll || l }; }
// volume arredondado: sombra embaixo à direita, luz em cima à esquerda
function blob(ctx, cx, cy, rx, ry, r, spark = true) {
  E(ctx, cx, cy, rx, ry, r.d);
  E(ctx, cx - rx * 0.12, cy - ry * 0.14, rx * 0.86, ry * 0.82, r.base);
  E(ctx, cx - rx * 0.36, cy - ry * 0.38, rx * 0.42, ry * 0.36, r.l);
  if (spark) P(ctx, Math.round(cx - rx * 0.5), Math.round(cy - ry * 0.5), r.ll);
}
// folha em forma de lente, sombreada pelo lado que fica longe da luz
function leaf(ctx, x0, y0, ang, len, wid, r, rib = false) {
  const dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx;
  const darkSide = (px + py) > 0 ? 1 : -1; // lado voltado para baixo/direita
  const m = Math.ceil(len + wid + 1);
  for (let y = Math.floor(y0 - m); y <= y0 + m; y++) for (let x = Math.floor(x0 - m); x <= x0 + m; x++) {
    const ox = x + 0.5 - x0, oy = y + 0.5 - y0;
    const u = ox * dx + oy * dy, v = ox * px + oy * py;
    if (u < 0 || u > len) continue;
    const w = wid * Math.pow(Math.sin(Math.PI * u / len), 0.75);
    if (Math.abs(v) > w) continue;
    let c = r.base;
    if (v * darkSide > w * 0.25) c = r.d;
    else if (v * darkSide < -w * 0.35 && u < len * 0.75) c = r.l;
    if (rib && Math.abs(v) < 0.5 && u > 1.5 && u < len - 1.5) c = r.d;
    P(ctx, x, y, c);
  }
}
// copa de árvore com tufos sombreados e textura de folhas
function canopy(ctx, cx, cy, rx, ry, r, n, seed) {
  const rnd = makeRng(seed);
  const blobs = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + rnd() * 0.6, d = Math.sqrt((i + 0.5) / n) * (0.85 + rnd() * 0.15); // espiral: cobre a copa por igual
    const sz = Math.min(5 + rnd() * 3.5, Math.max(1.6, Math.min(rx, ry) * 0.8));
    blobs.push([cx + Math.cos(a) * d * Math.max(0, rx - sz), cy + Math.sin(a) * d * Math.max(0, ry - sz), sz]);
  }
  blobs.sort((a, b) => a[1] - b[1]);
  E(ctx, cx + 0.5, cy + 1, Math.max(1, rx - 3), Math.max(1, ry - 3), r.dd);
  for (const [x, y, s] of blobs) {
    E(ctx, x + 1, y + 1.5, s, s * .85, r.d);
    E(ctx, x, y, s * .92, s * .78, r.base);
    E(ctx, x - s * .32, y - s * .34, s * .5, s * .36, r.l);
    P(ctx, Math.round(x - s * .5), Math.round(y - s * .5), r.ll);
  }
  // marquinhas de folha (pares de pixels) sobre o tom base
  const img = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height), dd = img.data;
  const [br, bg, bb] = hexToRgb(r.base);
  for (let k = 0; k < n * 6; k++) {
    const x = Math.round(cx + (rnd() * 2 - 1) * rx), y = Math.round(cy + (rnd() * 2 - 1) * ry);
    const i = (y * ctx.canvas.width + x) * 4;
    if (x < 0 || y < 0 || x >= ctx.canvas.width || y >= ctx.canvas.height) continue;
    if (dd[i] === br && dd[i + 1] === bg && dd[i + 2] === bb) { P(ctx, x, y, r.d); P(ctx, x + 1, y - 1, r.d); }
  }
  return blobs;
}
