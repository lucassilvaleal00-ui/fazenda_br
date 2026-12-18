// ===================== v22: colmeias, abelhas, mel e roupa de apicultor =====================
const V22 = {};
function carregarV22() {
  const t = [];
  const vai = (obj, k) => {
    const v = obj[k];
    if (typeof v === 'string') t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); obj[k] = c; ok(); }; im.onerror = () => { obj[k] = null; ok(); }; im.src = v; }));
    else if (v && typeof v === 'object') for (const kk in v) vai(v, kk);
  };
  const copia = JSON.parse(JSON.stringify(V22_PNG));
  for (const k in copia) { V22[k] = copia[k]; vai(V22, k); }
  return Promise.all(t);
}
function aplicarV22() {
  if (V22.mel) SPR.icon.mel = V22.mel;
  if (V22.beija_flor && V22.beija_flor[0] && AVE) AVE.beija_flor = V22.beija_flor; // asa batendo (2 quadros)
  // roupa de apicultor: não veio imagem, então o ícone é desenhado aqui
  SPR.icon.roupa_apicultor = sprite(16, 16, c => {
    R(c, 4, 1, 8, 2, '#f4f1ea'); R(c, 2, 3, 12, 1, '#e3ddd0');                 // chapéu
    R(c, 4, 4, 8, 4, 'rgba(60,60,60,.55)'); for (let x = 4; x < 12; x += 2) R(c, x, 4, 1, 4, '#3a3a3a'); // véu
    R(c, 3, 8, 10, 5, '#f4f1ea'); R(c, 3, 8, 2, 5, '#ffffff'); R(c, 11, 8, 2, 5, '#d8d2c4');      // macacão
    R(c, 1, 9, 2, 4, '#e3ddd0'); R(c, 13, 9, 2, 4, '#d8d2c4'); R(c, 1, 12, 2, 2, '#f2c43a'); R(c, 13, 12, 2, 2, '#f2c43a'); // luvas
    R(c, 4, 13, 3, 2, '#e3ddd0'); R(c, 9, 13, 3, 2, '#d8d2c4');
  });
  // o jogador vestido de apicultor: a roupa e o chapéu ficam brancos e o rosto ganha o véu
  const pele = (r, g, b) => r > 190 && g > 130 && g < 215 && b > 100 && b < 190 && r - b > 40;
  const contorno = (r, g, b) => r + g + b < 140;
  SPR.playerApi = {};
  for (const dir of ['down', 'up', 'right', 'left']) {
    SPR.playerApi[dir] = SPR.player[dir].map(src => {
      const [c, x] = makeCanvas(src.width, src.height); x.drawImage(src, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        if (p[i + 3] < 100) continue;
        const r = p[i], g = p[i + 1], b = p[i + 2];
        if (contorno(r, g, b)) continue;
        const y = (i / 4 / c.width) | 0;
        if (pele(r, g, b)) { if (y > 8 && y < 17) { if (((i / 4) % c.width + y) % 2 === 0) { p[i] = 70; p[i + 1] = 70; p[i + 2] = 70; } } continue; }
        const L = (r + g + b) / 3, v = Math.round(200 + L * 0.22);
        p[i] = v; p[i + 1] = v - 3; p[i + 2] = v - 10;
      }
      x.putImageData(d, 0, 0);
      return c;
    });
  }
}
function vestido() { return !!S.apicultor && contaItem('roupa_apicultor') > 0; }
function vestirApicultor() {
  if (!contaItem('roupa_apicultor')) return;
  S.apicultor = !S.apicultor; SFX.ui();
  UI.toast(S.apicultor ? 'Você vestiu a roupa de apicultor. As abelhas não te ferem.' : 'Você tirou a roupa de apicultor.');
}

// ---------- colmeias nas árvores ----------
function colmeiasIniciais(objs) {
  for (const o of objs.values()) if (o.t === 'tree' && o.stage >= 4 && WILD_TREES[o.kind] && o.kind !== "palmeira" && Math.random() < 0.04) o.colmeia = true;
}
function colmeiaSprite(o, tx, ty) {
  if (!V22.colmeia) return null;
  const im = treeImg(o.kind, tx, ty); if (!im || !im.getContext) return null;
  const c = corteArvore(im), X = tx * 16 + 8 - (im.width >> 1), Y = ty * 16 + 16 - im.height;
  const lado = hashTile(tx, ty) % 2 ? 1 : -1;
  const hx = X + c.tc + lado * 6 - (V22.colmeia.width >> 1), hy = Y + c.copaBaixo - 4;
  W._colmVis = W._colmVis || []; W._colmVis.push([hx + (V22.colmeia.width >> 1), hy + (V22.colmeia.height >> 1), tx, ty]);
  return [V22.colmeia, hx, hy];
}
// ---------- abelhas ----------
let _zumbido = 0, _ataqueT = 0;
function desenharAbelhas(ctx) {
  const vis = W._colmVis || []; W._colmVis = [];
  const t = animT, dia = avesAtivas();
  for (const [cx, cy, tx, ty] of vis) {
    const n = dia ? 6 : 1;
    for (let i = 0; i < n; i++) {
      const s = hash2(tx * 7 + i, ty, 99), r = 5 + s * 9;
      const a = t * (1.6 + s * 2.2) * (i % 2 ? 1 : -1) + i * 2.1;
      const x = Math.round(cx + Math.cos(a) * r + Math.sin(t * 7 + i) * 1.5), y = Math.round(cy + Math.sin(a * 1.3) * r * 0.7);
      ctx.fillStyle = '#f7d13a'; ctx.fillRect(x, y, 1, 1); ctx.fillStyle = '#2a1a12'; ctx.fillRect(x + 1, y, 1, 1);
    }
    if (dia && Math.hypot(cx - P1.x, cy - P1.y) < 70 && (_zumbido -= 1 / 60) <= 0) { _zumbido = 1.4 + Math.random(); noise(0.5, 0.012, 260, 'bandpass'); }
  }
  // enxame atrás do jogador depois de bater na árvore
  if (W.enxame && W.enxame.t > 0) {
    const e = W.enxame;
    for (let i = 0; i < 14; i++) {
      const k = Math.min(1, (2.6 - e.t) / 0.6), a = t * (5 + i % 3) + i;
      const bx = e.x + (P1.x - e.x) * k + Math.cos(a) * (6 + i % 5), by = e.y + (P1.y - 18 - e.y) * k + Math.sin(a * 1.4) * (8 + i % 4);
      ctx.fillStyle = '#f7d13a'; ctx.fillRect(Math.round(bx), Math.round(by), 1, 1); ctx.fillStyle = '#2a1a12'; ctx.fillRect(Math.round(bx) + 1, Math.round(by), 1, 1);
    }
  }
  if (_ataqueT > 0) { ctx.fillStyle = `rgba(220,30,30,${_ataqueT * 0.35})`; ctx.fillRect(P1.x - 600, P1.y - 600, 1200, 1200); }
}
function atualizarAbelhas(dt) {
  if (W.enxame) { W.enxame.t -= dt; if (W.enxame.t <= 0) W.enxame = null; }
  if (_ataqueT > 0) _ataqueT = Math.max(0, _ataqueT - dt * 2);
}
// machado numa árvore com colmeia: as abelhas atacam (menos com a roupa de apicultor)
function abelhasAtacam(o, tx, ty) {
  const im = treeImg(o.kind, tx, ty), c = corteArvore(im);
  const ex = tx * 16 + 8 + (hashTile(tx, ty) % 2 ? 6 : -6), ey = ty * 16 + 16 - im.height + c.copaBaixo + 4;
  W.enxame = { t: 2.6, x: ex, y: ey };
  noise(0.6, 0.03, 300, 'bandpass');
  if (vestido()) { if (Math.random() < 0.5) UI.toast('As abelhas zumbem, mas a roupa de apicultor te protege.'); return; }
  const dano = 15;
  S.energy = Math.max(-15, S.energy - dano); _ataqueT = 1;
  buzz && buzz([40, 30, 40]); tone(420, 0.12, 'square', 0.04, -200);
  UI.toast(`Ai! As abelhas te picaram! (-${dano} de energia)`); UI.refreshStatus();
}
