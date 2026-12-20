// ===================== v21: aves =====================
// Passarinhos, beija-flor, tucano, araras, pica-pau e garça (folhas enviadas pelo usuário) e libélulas.
// Voam, pousam e fazem suas coisas ao acaso; fogem quando o jogador chega perto.
// A garça só pousa no lago e pesca; o pica-pau pousa no tronco das árvores e bica;
// a libélula fica na beira dos rios e lagos. Tudo para às 18h30 e volta às 6h.
const AVE = {};
function carregarV21() {
  const t = [];
  const vai = (obj, k) => {
    const v = obj[k];
    if (typeof v === 'string') t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); obj[k] = c; ok(); }; im.onerror = () => { obj[k] = null; ok(); }; im.src = v; }));
    else if (v && typeof v === 'object') for (const kk in v) vai(v, kk);
  };
  const copia = JSON.parse(JSON.stringify(AVES_PNG));
  for (const k in copia) { AVE[k] = copia[k]; vai(AVE, k); }
  return Promise.all(t);
}
const _espelho = new WeakMap();
function espelhado(c) {
  if (!c) return c;
  if (!_espelho.has(c)) { const [e, x] = makeCanvas(c.width, c.height); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); _espelho.set(c, e); }
  return _espelho.get(c);
}
// libélula: não veio folha para ela, então é desenhada aqui (pequena, 2 quadros de asa)
function libelulaSprite(q) {
  return sprite(9, 5, c => {
    R(c, 0, 2, 7, 1, '#1f8fb8'); P(c, 7, 2, '#123c52'); P(c, 8, 2, '#123c52'); P(c, 1, 2, '#46c1e0');
    const asa = q ? 'rgba(220,240,255,.85)' : 'rgba(200,225,245,.6)';
    if (q) { R(c, 4, 0, 3, 1, asa); R(c, 4, 4, 3, 1, asa); R(c, 2, 1, 2, 1, asa); R(c, 2, 3, 2, 1, asa); }
    else { R(c, 3, 1, 4, 1, asa); R(c, 3, 3, 4, 1, asa); }
  }, null);
}
function aplicarV21() { AVE.libelula = [libelulaSprite(0), libelulaSprite(1)]; }

const AVES_HORA = { de: 6 * 60, ate: 18.5 * 60 };
function avesAtivas() { return S.time >= AVES_HORA.de && S.time < AVES_HORA.ate; }
const AVE_INFO = {
  passarinho: { vel: 70, foge: 40, n: 5 },
  tucano: { vel: 55, foge: 56, n: 1 },
  arara_vermelha: { vel: 60, foge: 56, n: 1 },
  arara_caninde: { vel: 60, foge: 56, n: 1 },
  pica_pau: { vel: 60, foge: 44, n: 1 },
  garca: { vel: 48, foge: 60, n: 1 },
  beija_flor: { vel: 34, foge: 26, n: 2 },
  libelula: { vel: 60, foge: 22, n: 3 },
};

// ---------- lugares ----------
let _avesCache = { t: -99 };
function lugaresAves() {
  const agora = animT;
  if (agora - _avesCache.t < 4 && _avesCache.px !== undefined && Math.hypot(_avesCache.px - P1.x, _avesCache.py - P1.y) < 160) return _avesCache;
  const ptx = Math.floor(P1.x / 16), pty = Math.floor(P1.y / 16), R_ = 22;
  const arvores = [], flores = [], beira = [], lago = [];
  for (let y = Math.max(1, pty - R_); y < Math.min(MH - 1, pty + R_); y++) for (let x = Math.max(1, ptx - R_); x < Math.min(MW - 1, ptx + R_); x++) {
    const o = S.objs.get(key(x, y)), g = W.get(x, y);
    if (o && o.t === 'tree' && o.stage >= 4 && WILD_TREES[o.kind]) arvores.push([x, y, o]);
    else if (o && o.t === 'flor') flores.push([x, y]);
    if (g === G.WATER) {
      const terra = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const h = W.get(x + a, y + b); return h !== G.WATER && h !== G.BRIDGE; });
      if (terra) { beira.push([x, y]); if (y < RIVER.y0 - 3) lago.push([x, y]); }
    }
  }
  _avesCache = { t: agora, px: P1.x, py: P1.y, arvores, flores, beira, lago };
  return _avesCache;
}
const sorteia = a => a.length ? a[(Math.random() * a.length) | 0] : null;
function chaoAves(cx, cy, r) {
  for (let i = 0; i < 20; i++) {
    const x = Math.floor(cx / 16 + (Math.random() * 2 - 1) * r), y = Math.floor(cy / 16 + (Math.random() * 2 - 1) * r);
    const g = W.get(x, y);
    if ((g === G.GRASS || g === G.DIRT || g === G.YARD || g === G.PATH) && !blocked(x, y) && Math.hypot(x * 16 + 8 - P1.x, y * 16 + 8 - P1.y) > 70) return [x * 16 + 4 + Math.random() * 8, y * 16 + 10 + Math.random() * 4];
  }
  return null;
}
function copaPonto([x, y, o]) {
  const im = treeImg(o.kind, x, y); if (!im) return null;
  return [x * 16 + 8 + (Math.random() - 0.5) * im.width * 0.5, y * 16 + 16 - im.height * (0.55 + Math.random() * 0.2), 'copa'];
}
// v23: araras (e tucano) pousam no meio da copa; o bando fica lado a lado
function meioCopa([x, y, o], i = 0, n = 1) {
  const im = treeImg(o.kind, x, y); if (!im || !im.getContext) return null;
  const c = corteArvore(im), X = x * 16 + 8 - (im.width >> 1), Y = y * 16 + 16 - im.height;
  const passo = Math.min(9, (im.width * 0.5) / Math.max(1, n));
  return [X + c.tc + (i - (n - 1) / 2) * passo, Y + c.copaBaixo * 0.82 + (i % 2) * 3, 'copa'];
}
function moverBando(b, fora) {
  const membros = W.aves.filter(a => a.bando === b); if (!membros.length) return;
  const L = lugaresAves(), arv = fora ? null : sorteia(L.arvores);
  const saida = fora || !arv ? foraDaTela(membros[0]) : null;
  membros.forEach((a, i) => {
    a.st = 'voa'; a.t = 0;
    a.alvo = saida ? [saida[0] + i * 10, saida[1] + (i % 2) * 8, 'fora'] : meioCopa(arv, i, membros.length) || foraDaTela(a);
    a.dur = i === 0 ? 8 + Math.random() * 10 : 999;
  });
  if (membros[0]) cantar(membros[0]);
}
function troncoPonto([x, y, o]) {
  const im = treeImg(o.kind, x, y); if (!im || !im.getContext) return null;
  const c = corteArvore(im), X = x * 16 + 8 - (im.width >> 1), Y = y * 16 + 16 - im.height;
  return [X + c.tc - 3, Y + c.cut + 8, 'tronco', y * 16 + 16];
}
// escolhe para onde a ave vai
function alvoAve(a) {
  const L = lugaresAves();
  switch (a.sp) {
    case 'garca': { const t = sorteia(L.lago); return t ? [t[0] * 16 + 8, t[1] * 16 + 12, 'lago'] : null; }
    case 'pica_pau': { const t = sorteia(L.arvores); return t ? troncoPonto(t) : null; }
    case 'tucano': case 'arara_vermelha': case 'arara_caninde': { const t = sorteia(L.arvores); return t ? meioCopa(t) : null; }
    case 'beija_flor': {
      // v22: só voos curtos, de flor em flor ali perto
      const perto = L.flores.filter(([x, y]) => Math.hypot(x * 16 + 8 - a.x, y * 16 - a.y) < (a.x ? 64 : 140));
      const t = sorteia(perto.length ? perto : L.flores.filter(([x, y]) => Math.hypot(x * 16 + 8 - P1.x, y * 16 - P1.y) < 140));
      return t ? [t[0] * 16 + 8 + (Math.random() - 0.5) * 6, t[1] * 16 - 2, 'flor'] : null;
    }
    case 'libelula': { const t = sorteia(L.beira); return t ? [t[0] * 16 + 2 + Math.random() * 12, t[1] * 16 + 2 + Math.random() * 10, 'agua'] : null; }
    default: {
      if (Math.random() < 0.3 && L.arvores.length) return copaPonto(sorteia(L.arvores));
      const p = chaoAves(a.x, a.y, 7); return p ? [p[0], p[1], 'chao'] : null;
    }
  }
}
function foraDaTela(a) {
  const ang = Math.random() * Math.PI * 2;
  return [P1.x + Math.cos(ang) * 420, P1.y + Math.sin(ang) * 320 - 120, 'fora'];
}
function novaAve(sp) {
  const a = { sp, v: sp === 'passarinho' ? (Math.random() * (AVE.passarinho || [1]).length) | 0 : 0, x: 0, y: 0, st: 'voa', t: 0, f: Math.random() * 10, dir: 1, alvo: null };
  const alvo = alvoAve(a); if (!alvo) return null;
  if (sp === 'beija_flor') { a.x = alvo[0] + (Math.random() - 0.5) * 24; a.y = alvo[1] - 6 - Math.random() * 10; }
  else if (sp === 'libelula') { a.x = alvo[0] + (Math.random() - 0.5) * 60; a.y = alvo[1] - 20 - Math.random() * 30; }
  else { const ang = Math.random() * Math.PI * 2; a.x = P1.x + Math.cos(ang) * 300; a.y = P1.y + Math.sin(ang) * 230 - 60; }
  a.alvo = alvo; return a;
}

// ---------- atualização ----------
let _avesSpawn = 0, _cantoT = 3;
function atualizarAves(dt) {
  if (!W || !UI.started || !AVE.passarinho) return;
  W.aves = W.aves || [];
  const ativas = avesAtivas();
  if (ativas && (_avesSpawn -= dt) <= 0) {
    _avesSpawn = 1.2;
    const L = lugaresAves();
    for (const sp in AVE_INFO) {
      let quer = AVE_INFO[sp].n;
      if (sp === 'garca' && !L.lago.length) quer = 0;
      if ((sp === 'pica_pau' || sp === 'tucano' || sp.startsWith('arara')) && L.arvores.length < 2) quer = 0;
      if (sp === 'beija_flor' && !L.flores.length) quer = 0;
      if (sp === 'libelula' && !L.beira.length) quer = 0;
      // v22: pica-pau, tucano e araras são raros (uma arara de cada vez)
      const raro = sp === 'pica_pau' || sp === 'tucano' || sp.startsWith('arara');
      if (raro && Math.random() > 0.025) continue;
      if (sp.startsWith('arara') && W.aves.some(b => b.sp.startsWith('arara'))) continue;
      if (sp.startsWith('arara')) quer = Math.max(quer, 1);
      if (chuvaForca() > 0 && sp !== 'garca') quer = Math.min(quer, 1);
      const tem = W.aves.filter(a => a.sp === sp).length;
      if (sp.startsWith('arara')) { // v23: araras sempre em bando de 3 ou 4
        if (tem === 0) { const n = 3 + (Math.random() < 0.5 ? 1 : 0), b = 'b' + Math.random(), ang = Math.random() * Math.PI * 2;
          for (let i = 0; i < n; i++) W.aves.push({ sp, v: 0, x: P1.x + Math.cos(ang) * 300 + i * 12, y: P1.y + Math.sin(ang) * 230 - 60 + (i % 2) * 9, st: 'voa', t: 0, f: Math.random() * 2, dir: 1, alvo: null, bando: b });
          moverBando(b, false); }
        continue;
      }
      if (tem < quer && Math.random() < 0.5) { const a = novaAve(sp); if (a) W.aves.push(a); }
    }
  }
  for (const a of W.aves) atualizarAve(a, dt, ativas);
  W.aves = W.aves.filter(a => !a.morta && Math.hypot(a.x - P1.x, a.y - P1.y) < 560);
  // cantos
  if (ativas && (_cantoT -= dt) <= 0) { _cantoT = 3 + Math.random() * 6; cantarAlguma(); }
}
function atualizarAve(a, dt, ativas) {
  const inf = AVE_INFO[a.sp];
  a.f += dt; a.t += dt;
  const dp = Math.hypot(P1.x - a.x, P1.y - a.y);
  if (!ativas && a.alvo && a.alvo[2] !== 'fora') { if (a.bando) { moverBando(a.bando, true); return; } a.alvo = foraDaTela(a); a.st = 'voa'; }
  // foge do jogador
  if (a.bando && a.st !== 'voa' && dp < inf.foge) { moverBando(a.bando, Math.random() < 0.5 || !ativas); return; }
  if (a.st !== 'voa' && dp < inf.foge) {
    a.st = 'voa'; a.t = 0;
    a.alvo = a.sp === 'beija_flor' && ativas ? (alvoAve(a) || foraDaTela(a)) : Math.random() < 0.4 || !ativas ? foraDaTela(a) : (alvoAve(a) || foraDaTela(a));
    if (a.sp !== 'libelula' && a.sp !== 'beija_flor') somDecolar(a);
  }
  if (a.st === 'voa') {
    if (!a.alvo) a.alvo = alvoAve(a) || foraDaTela(a);
    const dx = a.alvo[0] - a.x, dy = a.alvo[1] - a.y, d = Math.hypot(dx, dy);
    const vel = inf.vel * (a.sp === 'libelula' ? 1.6 : 1);
    if (Math.abs(dx) > 2) a.dir = dx > 0 ? 1 : -1;
    if (d < 3) {
      if (a.alvo[2] === 'fora') { a.morta = true; return; }
      a.x = a.alvo[0]; a.y = a.alvo[1]; a.st = (a.sp === 'libelula' || a.sp === 'beija_flor') ? 'paira' : 'pousa'; a.t = 0;
      a.dur = a.sp === 'libelula' ? 0.8 + Math.random() * 1.5 : a.sp === 'beija_flor' ? 3 + Math.random() * 4 : 5 + Math.random() * 10;
      return;
    }
    const passo = Math.min(d, vel * dt);
    a.x += dx / d * passo; a.y += dy / d * passo + (a.sp === 'passarinho' ? Math.sin(a.f * 9) * 8 * dt : 0);
    return;
  }
  if (a.st === 'pousa') {
    if (a.t > 0.45) { a.st = a.alvo[2] === 'tronco' || a.alvo[2] === 'lago' ? 'acao' : 'parado'; a.t = 0; if (a.sp === 'pica_pau') a.dir = 1; }
    return;
  }
  if (a.st === 'paira') {
    // beija-flor e libélula ficam no ar mexendo um pouco e trocam de ponto
    a.x += Math.sin(a.f * 3.1) * 6 * dt; a.y += Math.cos(a.f * 4.3) * 4 * dt;
    if (a.t > a.dur) { a.st = 'voa'; a.t = 0; const L = lugaresAves(); a.alvo = alvoAve(a) || foraDaTela(a); if (a.sp === 'libelula' && L.beira.length && Math.random() < 0.7) { a.alvo = [a.x + (Math.random() - 0.5) * 50, a.y + (Math.random() - 0.5) * 30, 'agua']; } }
    return;
  }
  // parado / acao
  if (a.sp === 'passarinho' && a.alvo[2] === 'chao') {
    // pulinhos no chão e vira para os lados
    if (Math.random() < dt * 0.8) a.dir = -a.dir;
    if (Math.random() < dt * 0.6) { const nx = a.x + a.dir * 4; if (!blocked(Math.floor(nx / 16), Math.floor(a.y / 16))) a.x = nx; }
  }
  if (a.sp === 'pica_pau' && a.st === 'acao' && Math.floor(a.t * 1.2) !== a._bat) { a._bat = Math.floor(a.t * 1.2); if (a._bat % 2 === 0 && Math.hypot(a.x - P1.x, a.y - P1.y) < 260) somBicada(a); }
  if (a.bando && a.t > (a.dur || 8)) { moverBando(a.bando, Math.random() < 0.5); return; }
  if (a.bando && a.st === 'parado' && Math.random() < dt * 0.08) cantar(a); // araras pousadas gritam de vez em quando
  if (a.t > (a.dur || 8)) {
    a.t = 0;
    const raro = a.sp === 'pica_pau' || a.sp === 'tucano' || a.sp.startsWith('arara');
    if (Math.random() < (raro ? 0.7 : 0.25)) a.alvo = foraDaTela(a); else a.alvo = alvoAve(a) || foraDaTela(a);
    a.st = 'voa'; somDecolar(a);
  }
}

// ---------- desenho ----------
function quadroAve(a) {
  const A = AVE[a.sp]; if (!A) return null;
  const voa = a.st === 'voa';
  let img = null;
  switch (a.sp) {
    case 'passarinho': { const fr = A[a.v] || A[0]; img = voa ? fr[Math.floor(a.f * 10) % 2] : fr[2]; break; }
    case 'beija_flor': { img = A[Math.floor(a.f * 26) % A.length] || A[0]; break; } // v22: asa batendo rápido
    case 'libelula': { img = A[Math.floor(a.f * 22) % 2]; break; }
    case 'garca':
      if (voa) img = A.voo[Math.floor(a.f * 6) % A.voo.length];
      else if (a.st === 'pousa') img = A.pouso[Math.min(2, Math.floor(a.t / 0.15))];
      else { const c = a.t % 5; img = c < 2.2 ? A.pesca[0] : A.pesca[Math.min(3, 1 + Math.floor((c - 2.2) / 0.45))]; }
      break;
    case 'pica_pau':
      if (voa) img = A.voo[Math.floor(a.f * 8) % A.voo.length];
      else if (a.st === 'pousa') img = A.pouso[Math.min(1, Math.floor(a.t / 0.22))];
      else { const c = a.t % 1.6; img = c < 0.8 ? A.tronco[1 + (Math.floor(c * 10) % 2)] : A.tronco[0]; }
      break;
    default:
      if (voa) img = A.voo[Math.floor(a.f * 8) % A.voo.length];
      else if (a.st === 'pousa') img = A.pouso[Math.min(2, Math.floor(a.t / 0.15))];
      else img = A.parado[Math.floor(a.t * 0.5) % A.parado.length];
  }
  if (!img) return null;
  const base = a.sp === 'beija_flor' ? -1 : 1; // o beija-flor da imagem olha para a esquerda
  return a.dir === base ? img : espelhado(img);
}
// aves que ficam no chão, na água ou no tronco entram na ordem de profundidade do mundo
function avesNoMundo() {
  const out = [];
  for (const a of W.aves || []) {
    if (a.st === 'voa' || a.st === 'paira') continue;
    const lugar = a.alvo && a.alvo[2];
    if (lugar !== 'chao' && lugar !== 'lago' && lugar !== 'tronco') continue;
    const img = quadroAve(a); if (!img) continue;
    const z = lugar === 'tronco' ? a.alvo[3] + 1 : a.y;
    out.push({ z, img, x: Math.round(a.x - img.width / 2), y: Math.round(a.y - img.height) });
  }
  return out;
}
// as que voam, pairam ou estão na copa ficam por cima de tudo
function desenharAves(ctx) {
  for (const a of W.aves || []) {
    const lugar = a.alvo && a.alvo[2];
    if (a.st !== 'voa' && a.st !== 'paira' && (lugar === 'chao' || lugar === 'lago' || lugar === 'tronco')) continue;
    const img = quadroAve(a); if (!img) continue;
    if (a.st === 'voa' && a.sp !== 'libelula' && a.sp !== 'beija_flor') { ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(a.x, a.y + 26, img.width * 0.3, 2, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.drawImage(img, Math.round(a.x - img.width / 2), Math.round(a.y - img.height));
  }
}

// ---------- sons ----------
function volAve(a) { const d = Math.hypot(a.x - P1.x, a.y - P1.y); return Math.max(0, 1 - d / 300); }
function cantar(a) {
  const v = a.bando ? Math.max(volAve(a), 0) * 1 : volAve(a); if (v <= 0.05) return;
  const r = Math.random;
  switch (a.sp) {
    case 'passarinho': {
      const n = 2 + ((r() * 4) | 0), f0 = 2600 + r() * 1600;
      for (let i = 0; i < n; i++) tone(f0 + (r() - 0.5) * 900, 0.06 + r() * 0.05, 'sine', 0.018 * v, (r() - 0.3) * 1400, i * (0.08 + r() * 0.05));
      break;
    }
    case 'beija_flor': for (let i = 0; i < 3; i++) tone(5200 + r() * 800, 0.03, 'sine', 0.01 * v, -900, i * 0.06); break;
    case 'tucano': for (let i = 0; i < 2; i++) tone(480 + r() * 80, 0.13, 'sawtooth', 0.01 * v, -160, i * 0.22); break;
    case 'arara_vermelha': case 'arara_caninde': { const n = 1 + ((r() * 2) | 0); for (let i = 0; i < n; i++) { const d = i * 0.28; tone(780 + r() * 260, 0.24, 'sawtooth', 0.03 * v, -460, d); tone(1550 + r() * 300, 0.2, 'square', 0.008 * v, -700, d); noise(0.2, 0.02 * v, 1700, 'bandpass', d); } break; }
    case 'garca': if (r() < 0.4) tone(260, 0.25, 'sawtooth', 0.012 * v, -90); break;
    case 'pica_pau': tone(1700, 0.05, 'square', 0.008 * v, 300); tone(1500, 0.05, 'square', 0.008 * v, 300, 0.09); break;
  }
}
function cantarAlguma() {
  const perto = (W.aves || []).filter(a => a.sp !== 'libelula' && volAve(a) > 0.1);
  const araras = perto.filter(a => a.bando);
  if (araras.length && Math.random() < 0.6) cantar(sorteia(araras));
  else if (perto.length) cantar(sorteia(perto));
  else if (Math.random() < 0.5) cantar({ sp: 'passarinho', x: P1.x + 200, y: P1.y }); // canto ao longe, na mata
}
function somBicada(a) { const v = volAve(a); for (let i = 0; i < 9; i++) noise(0.018, 0.045 * v, 1900, 'bandpass', i * 0.055); }
function somDecolar(a) { const v = volAve(a); if (v > 0.1 && a.sp !== 'libelula') noise(0.12, 0.02 * v, 900, 'bandpass'); }
