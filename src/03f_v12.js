// ===== Fazenda Br v12 =====
// casa maior sem cerca, árvores e camionete quebrada no quintal, arbustos com sombra (sem o roxo),
// chuva que começa no meio do dia com relâmpago, pôr do sol às 18h e calendário de 4 meses.

const MESES = ['Primavera I', 'Primavera II', 'Verão I', 'Verão II'];
const QUEBRADA = { x: 134, y: 6 }; // camionete quebrada ao lado da casa (2x3)

function aplicarV12() {
  // arbustos: tira o roxo e a borda clara que ficou embaixo (a sombra agora é desenhada no chão)
  const limpa = limparArbusto;
  const _naoUsado = src => {
    const [c, x] = makeCanvas(src.width, src.height); x.drawImage(src, 0, 0);
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let py = Math.floor(c.height * 0.55); py < c.height; py++) for (let px = 0; px < c.width; px++) {
      const i = (py * c.width + px) * 4; if (!d[i + 3]) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx > 80 && (mx - mn) / mx < 0.28) d[i + 3] = 0;
    }
    x.putImageData(im, 0, 0); return c;
  };
  const roxo = src => {
    const d = src.getContext('2d').getImageData(0, 0, src.width, src.height).data; let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    return n && r / n > g / n && b / n > g / n;
  };
  if (SPR.bushVar) { const v = SPR.bushVar.filter(c => !roxo(c)).map(limpa); if (v.length) SPR.bushVar = v; }
  if (SPR.bushStage) SPR.bushStage = SPR.bushStage.map(limpa);
  // camionete quebrada: a enferrujada, um pouco inclinada (pneu murcho)
  const cam = V9.camionete_velha && V9.camionete_velha[0];
  if (cam) {
    const [c, x] = makeCanvas(cam.width + 6, cam.height + 4); x.imageSmoothingEnabled = false;
    x.translate(c.width / 2, c.height / 2); x.rotate(0.06); x.drawImage(cam, -cam.width / 2, -cam.height / 2);
    SPR.quebrada = c;
  }
}
function limparArbusto(src) {
  const [c, x] = makeCanvas(src.width, src.height); x.drawImage(src, 0, 0);
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let py = Math.floor(c.height * 0.55); py < c.height; py++) for (let px = 0; px < c.width; px++) {
    const i = (py * c.width + px) * 4; if (!d[i + 3]) continue;
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx > 80 && (mx - mn) / mx < 0.28) d[i + 3] = 0;
  }
  x.putImageData(im, 0, 0); return c;
}
function sombraArbusto(ctx, d) {
  ctx.fillStyle = 'rgba(20,30,10,0.24)'; ctx.beginPath();
  ctx.ellipse(d.x + d.img.width / 2, d.y + d.img.height - 2, d.img.width * 0.38, 3, 0, 0, Math.PI * 2); ctx.fill();
}

// ---------- quintal sem cerca: árvores em volta da casa e a camionete quebrada ----------
const ARVORES_CASA = [[118, 4, 'brauna'], [118, 11, 'craibeira'], [139, 4, 'mogno'], [140, 8, 'seringueira'], [137, 11, 'palmeira']];
function quintalV12(objs, soil) {
  const k = (x, y) => x + ',' + y;
  // a cerca de ferro e o portão do quintal saem (guardados para usar depois)
  for (const [kk, o] of [...objs]) {
    if ((o.t === 'fence' && o.m === 'ferro') || (o.t === 'portao' && o.m === 'ferro')) objs.delete(kk);
    if (o.t === 'parte' && o.ay === YARD_GATE.y && o.ax === YARD_GATE.x) objs.delete(kk);
  }
  // lugar da casa maior fica livre
  for (let y = HOUSE.y; y < HOUSE.y + HOUSE.h; y++) for (let x = HOUSE.x; x < HOUSE.x + HOUSE.w; x++) {
    const o = objs.get(k(x, y));
    if (o && o.t === 'parte') { const a = objs.get(k(o.ax, o.ay)); if (a && a.t !== 'leite' && a.t !== 'poco') for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) objs.delete(k(o.ax + dx, o.ay + dy)); }
    if (o && o.t !== 'leite' && o.t !== 'poco' && !(o.t === 'parte' && objs.get(k(o.ax, o.ay)) && ['leite', 'poco'].includes(objs.get(k(o.ax, o.ay)).t))) objs.delete(k(x, y));
    if (soil) soil.delete(k(x, y));
  }
  const livre = (x, y) => { const o = objs.get(k(x, y)); return !o || o.t === 'tuft' || o.t === 'flor' || o.t === 'weed'; };
  // camionete quebrada
  const cel = []; for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 2; dx++) cel.push([QUEBRADA.x + dx, QUEBRADA.y + dy]);
  if (cel.every(([x, y]) => livre(x, y))) {
    cel.forEach(([x, y], i) => { objs.set(k(x, y), i ? { t: 'parte', ax: QUEBRADA.x, ay: QUEBRADA.y } : { t: 'quebrada' }); if (soil) soil.delete(k(x, y)); });
  }
  // árvores perto da casa
  for (const [x, y, kind] of ARVORES_CASA) if (livre(x, y)) { objs.set(k(x, y), { t: 'tree', kind, stage: 4, hp: 10, cocos: kind === 'palmeira' ? 2 : undefined }); if (soil) soil.delete(k(x, y)); }
}

// ---------- tempo: pôr do sol, noite, nuvens, chuva e relâmpago ----------
const suave = t => t * t * (3 - 2 * t);
function porDoSol() { const t = S.time; if (t < 17 * 60 + 30 || t > 20 * 60) return 0; return t < 18 * 60 + 40 ? suave((t - 17 * 60 - 30) / 70) : suave(1 - (t - 18 * 60 - 40) / 80); }
function nightLevel() { return suave(clamp((S.time - 18 * 60) / 180, 0, 1)); } // escurece aos poucos das 18h às 21h
function chuvaInicio() { if (S.weather !== 'chuva') return null; if (S.chuvaIni == null) S.chuvaIni = Math.max(S.time + 60, 8 * 60); return S.chuvaIni; }
function nuvens() { const i = chuvaInicio(); return i == null ? 0 : suave(clamp((S.time - (i - 90)) / 90, 0, 1)); }
function chuvaForca() { const i = chuvaInicio(); return i == null ? 0 : clamp((S.time - i) / 25, 0, 1); }
// quando a chuva começa, a terra arada fica molhada
function chuvaMinuto() {
  if (chuvaForca() > 0 && !S.choveu) { S.choveu = true; for (const s of S.soil.values()) s.wet = true; UI.toast('Começou a chover! A plantação está sendo regada.'); }
}
const RAIO = { t: 9, prox: 6 };
function desenharClima(ctx, dt) {
  const w = canvas.width, h = canvas.height;
  const ns = nuvens(), cf = chuvaForca(), pr = porDoSol(), nt = nightLevel();
  if (pr > 0) { ctx.fillStyle = `rgba(255,120,45,${(0.26 * pr * (1 - ns * 0.7)).toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  const escuro = Math.max(nt * 0.64, ns * 0.3, pr * 0.1);
  if (escuro > 0) { ctx.fillStyle = `rgba(14,20,58,${escuro.toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  if (ns > 0) { ctx.fillStyle = `rgba(70,80,95,${(ns * 0.12).toFixed(3)})`; ctx.fillRect(0, 0, w, h); }
  return { cf, nt };
}
function desenharRaio(ctx, dt, cf) {
  if (cf < 0.6) return;
  RAIO.prox -= dt; RAIO.t += dt;
  if (RAIO.prox <= 0) {
    RAIO.t = 0; RAIO.prox = 5 + Math.random() * 12;
    const atraso = 0.5 + Math.random() * 1.6;
    if (typeof noise === 'function') { noise(2.2, 0.3, 90, 'lowpass', atraso); noise(0.5, 0.18, 400, 'lowpass', atraso); }
  }
  if (RAIO.t < 0.45) {
    const p = RAIO.t, a = p < 0.08 ? 0.75 : p < 0.14 ? 0.1 : p < 0.22 ? 0.55 : 0.55 * (1 - (p - 0.22) / 0.23);
    ctx.fillStyle = `rgba(235,240,255,${Math.max(0, a).toFixed(3)})`; ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

// ---------- calendário (toque no painel do clima) ----------
function abrirCalendario() {
  if (!UI.started || UI.modalOpen()) return;
  const mes = S.mes || 0, hoje = S.day;
  let html = `<div class="big">${MESES[mes]}${S.year > 1 ? ' · Ano ' + S.year : ''}</div><div class="cal-meses">`;
  MESES.forEach((m, i) => { html += `<span class="${i === mes ? 'on' : ''}">${m}</span>`; });
  html += '</div><div class="cal">';
  for (const d of DAYS_PT) html += `<b>${d.replace('.', '')}</b>`;
  for (let d = 1; d <= 28; d++) {
    const cls = d === hoje ? 'hoje' : d < hoje ? 'passou' : '';
    let ic = '';
    if (d === hoje) ic = `<img src="${iconURL(S.weather === 'chuva' ? '_chuva' : '_sol')}">`;
    else if (d === hoje + 1) ic = `<img src="${iconURL(S.tomorrow === 'chuva' ? '_chuva' : '_sol')}">`;
    html += `<div class="${cls}"><i>${d}</i>${ic}</div>`;
  }
  html += `</div><small>Hoje: ${S.weather === 'chuva' ? 'chuva' : 'sol'} · Amanhã: ${S.tomorrow === 'chuva' ? 'chuva' : 'sol'}<br>O ano tem 4 meses de 28 dias: 2 de primavera e 2 de verão.</small>`;
  UI.dialog(html, [['Fechar']]);
}
