// ===== Fazenda Br v13 =====
// faróis e lanternas dos carros à noite, amoras nos arbustos (vermelha e roxa), poço novo em pixel art
// (feito a partir da imagem enviada pelo usuário) e o fim das sementes de plantio.

const POCO_PNG = 'data:image/png;base64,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';
const BAGA_CORES = {
  vermelha: ['#4a0a16', '#8e1428', '#c8263a', '#f0503e', '#ff9a6a'],
  roxa: ['#120f2c', '#261f5c', '#3b3392', '#5a62c0', '#8ea2e8']
};
let POCO_IMG = null;
function carregarV13() {
  return new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); POCO_IMG = c; ok(); }; im.onerror = () => ok(); im.src = POCO_PNG; });
}

function aplicarV13() {
  if (POCO_IMG) SPR.poco = POCO_IMG;
  // arbustos: só os verdes, sem fruto nem flor (as amoras são desenhadas por cima)
  if (EXTRA_IMG.arbusto && EXTRA_IMG.arbusto.length >= 9) SPR.bushVar = [0, 4, 5, 7, 8].map(i => limparArbusto(EXTRA_IMG.arbusto[i]));
  // lugares das amoras em cada arbusto (pontos da copa, espalhados)
  SPR.bushBagas = SPR.bushVar.map((c, vi) => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, rnd = makeRng(500 + vi), pts = [];
    for (let t = 0; t < 400 && pts.length < 6; t++) {
      const x = 4 + ((rnd() * (c.width - 9)) | 0), y = 3 + ((rnd() * (c.height * 0.62)) | 0);
      if (d[(y * c.width + x) * 4 + 3] && d[((y + 4) * c.width + x + 3) * 4 + 3] && pts.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) > 7)) pts.push([x, y]);
    }
    return pts;
  });
  // cacho de amora no arbusto (5x6) e ícones (16x16), desenho original no estilo da referência
  SPR.baga = {}; 
  for (const k in BAGA_CORES) {
    const c = BAGA_CORES[k];
    // cacho pequeno e redondo: 4x5 bolinhas com brilho e um cabinho verde
    SPR.baga[k] = sprite(6, 7, x => {
      R(x, 2, 2, 2, 1, c[1]); R(x, 1, 3, 4, 2, c[2]); R(x, 2, 5, 2, 1, c[1]);
      P(x, 2, 3, c[1]); P(x, 4, 4, c[1]); P(x, 1, 3, c[4]); P(x, 2, 2, c[3]); P(x, 3, 4, c[3]);
      P(x, 3, 1, '#5fa83a');
    }, c[0]);
    SPR.icon[k === 'vermelha' ? 'amora' : 'amora_roxa'] = sprite(16, 16, x => {
      // cacho de bolinhas com brilho e folhas em cima
      const bolas = [[5, 7], [8, 6], [11, 7], [4, 10], [7, 9], [10, 9], [13, 10], [6, 12], [9, 12], [12, 12], [8, 14]];
      for (const [bx, by] of bolas) { R(x, bx - 1, by - 1, 3, 3, c[1]); P(x, bx, by, c[2]); P(x, bx - 1, by - 1, c[3]); }
      P(x, 4, 6, c[4]); P(x, 7, 5, c[4]);
      R(x, 5, 3, 7, 2, '#2f6a24'); R(x, 7, 2, 3, 1, '#7cc43a'); P(x, 4, 4, '#4f9a2e'); P(x, 12, 4, '#4f9a2e'); R(x, 8, 1, 1, 2, '#2a4a18');
    });
  }
}
function bagasNoArbusto(ctx, d) {
  const o = d.o; if (!o || o.t !== 'arbusto' || o.stage < 4 || !o.frutos || !SPR.baga) return;
  const esp = o.esp === 'roxa' ? 'roxa' : 'vermelha', pts = SPR.bushBagas[(o.v || 0) % SPR.bushBagas.length] || [];
  for (let i = 0; i < Math.min(o.frutos, pts.length); i++) ctx.drawImage(SPR.baga[esp], d.x + pts[i][0] - 2, d.y + pts[i][1] - 2);
}
// espécie do arbusto: verde (sem fruto), amora vermelha ou amora roxa
function especieArbusto(x, y) { const h = hash2(x, y, 77); return h < 0.45 ? 'verde' : h < 0.78 ? 'vermelha' : 'roxa'; }
function colherAmoras(o, tx, ty) {
  const id = o.esp === 'roxa' ? 'amora_roxa' : 'amora', n = o.frutos || 0;
  if (!n) { UI.toast(o.esp === 'verde' ? 'Esse arbusto não dá fruto.' : 'Ainda não tem amora madura. Volte em uns dias.'); return; }
  if (!canAdd(id, n)) { UI.toast('A mochila está cheia!'); return; }
  o.frutos = 0; W.shakes.set(key(tx, ty), 0.35); SFX.harvest(); gain(id, n, tx, ty);
}

// ---------- faróis e lanternas ----------
function luzesCarros(ctx, forca) {
  if (forca < 0.1 || !W.vehicles || !W.vehicles.length) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const v of W.vehicles) {
    const w = v.img.width, h = v.img.height, desce = v.vy > 0 || (v.vy === 0 && v.desce);
    const fy = desce ? v.y + h - 3 : v.y + 3, ry = desce ? v.y + 4 : v.y + h - 4, dir = desce ? 1 : -1;
    // facho dos faróis: um cone que clareia o chão na frente e some aos poucos
    const g = ctx.createLinearGradient(0, fy, 0, fy + dir * 46);
    g.addColorStop(0, `rgba(255,240,190,${0.42 * forca})`); g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(v.x + w * 0.18, fy); ctx.lineTo(v.x + w * 0.82, fy); ctx.lineTo(v.x + w + 6, fy + dir * 46); ctx.lineTo(v.x - 6, fy + dir * 46); ctx.closePath(); ctx.fill();
    for (const fx of [v.x + w * 0.24, v.x + w * 0.76]) {
      const gg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 7);
      gg.addColorStop(0, `rgba(255,250,220,${0.9 * forca})`); gg.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = gg; ctx.fillRect(fx - 7, fy - 7, 14, 14);
    }
    for (const tx of [v.x + w * 0.2, v.x + w * 0.8]) {
      const g = ctx.createRadialGradient(tx, ry, 0, tx, ry, 8);
      g.addColorStop(0, `rgba(255,40,30,${0.8 * forca})`); g.addColorStop(1, 'rgba(255,40,30,0)');
      ctx.fillStyle = g; ctx.fillRect(tx - 8, ry - 8, 16, 16);
      ctx.fillStyle = `rgba(255,70,50,${forca})`; ctx.fillRect(tx - 2, ry - 1, 4, 2);
    }
  }
  ctx.restore();
}
