// ===== Fazenda Br — estrada, ponte, carros, caminhão do leite e suporte de galões (desenhos próprios) =====
function buildEstrada() {
  const W8 = RP.wood, M = RP.metal;
  // ponte de madeira (a estrada é vertical, as tábuas são horizontais)
  const plank = (c, rail) => {
    R(c, 0, 0, 16, 16, W8.base);
    for (let y = 0; y < 16; y += 4) { R(c, 0, y, 16, 1, W8.l); R(c, 0, y + 3, 16, 1, W8.d); }
    const rnd = makeRng(77);
    for (let k = 0; k < 5; k++) { const x = (rnd() * 15) | 0, y = ((rnd() * 4) | 0) * 4 + 1; P(c, x, y, W8.dd); P(c, x + 1, y, W8.d); }
    if (rail === 'l') { R(c, 0, 0, 3, 16, W8.d); R(c, 0, 0, 1, 16, W8.dd); R(c, 1, 0, 1, 16, W8.l); for (let y = 0; y < 16; y += 8) R(c, 0, y, 3, 2, W8.dd); }
    if (rail === 'r') { R(c, 13, 0, 3, 16, W8.d); R(c, 15, 0, 1, 16, W8.dd); R(c, 14, 0, 1, 16, W8.l); for (let y = 0; y < 16; y += 8) R(c, 13, y, 3, 2, W8.dd); }
  };
  SPR.bridge = { l: sprite(16, 16, c => plank(c, 'l'), null), m: sprite(16, 16, c => plank(c, ''), null), r: sprite(16, 16, c => plank(c, 'r'), null) };

  // estrada de terra batida, com marcas de pneu
  SPR.road = [0, 1, 2, 3].map(i => sprite(16, 16, c => {
    const r = RP.path; R(c, 0, 0, 16, 16, r.d);
    const rnd = makeRng(500 + i);
    for (let k = 0; k < 10; k++) { const x = (rnd() * 15) | 0, y = (rnd() * 15) | 0; P(c, x, y, r.base); P(c, x + 1, y, r.base); }
    for (let k = 0; k < 4; k++) { const x = (rnd() * 15) | 0, y = (rnd() * 15) | 0; P(c, x, y, r.dd); }
  }, null));
  SPR.roadTrack = sprite(16, 16, c => { const r = RP.path; R(c, 0, 0, 16, 16, r.d); R(c, 3, 0, 3, 16, r.dd); R(c, 10, 0, 3, 16, r.dd); R(c, 4, 0, 1, 16, shadeHex(r.dd, .85)); R(c, 11, 0, 1, 16, shadeHex(r.dd, .85)); }, null);

  // carro visto de cima (frente para baixo)
  const car = (cor, pickup) => sprite(16, 28, c => {
    const b = rp(shadeHex(cor, .45), shadeHex(cor, .7), cor, shadeHex(cor, 1.25), shadeHex(cor, 1.5));
    R(c, 1, 4, 2, 5, '#1c1c1c'); R(c, 13, 4, 2, 5, '#1c1c1c'); R(c, 1, 18, 2, 5, '#1c1c1c'); R(c, 13, 18, 2, 5, '#1c1c1c');
    R(c, 2, 1, 12, 25, b.base); R(c, 3, 0, 10, 1, b.base); R(c, 3, 26, 10, 1, b.base);
    R(c, 2, 1, 1, 25, b.l); R(c, 13, 1, 1, 25, b.d);
    if (pickup) {
      R(c, 3, 2, 10, 10, b.d); R(c, 4, 3, 8, 8, '#6b4a2a'); R(c, 4, 3, 8, 1, '#8a6238'); // caçamba
      R(c, 3, 13, 10, 3, '#2b3f55'); R(c, 4, 13, 8, 1, '#5a7a99'); R(c, 3, 16, 10, 5, b.l); R(c, 3, 21, 10, 2, '#2b3f55');
    } else {
      R(c, 3, 3, 10, 3, '#2b3f55'); R(c, 4, 3, 8, 1, '#5a7a99'); R(c, 3, 7, 10, 10, b.l); R(c, 4, 8, 8, 8, b.base); R(c, 3, 18, 10, 4, '#2b3f55'); R(c, 4, 18, 8, 1, '#5a7a99');
    }
    P(c, 3, 26, '#ffe066'); P(c, 12, 26, '#ffe066'); P(c, 3, 0, '#c0392b'); P(c, 12, 0, '#c0392b');
  });
  SPR.cars = [car('#c0392b'), car('#2e6fb5'), car('#e8e2d6'), car('#3f8a4a', true), car('#d9a52b', true)];
  // caminhão do leite: cabine na frente (embaixo), tanque prateado
  SPR.milkTruck = sprite(16, 40, c => {
    for (const y of [4, 15, 30]) { R(c, 0, y, 2, 5, '#1c1c1c'); R(c, 14, y, 2, 5, '#1c1c1c'); }
    R(c, 1, 1, 14, 26, M.base); R(c, 1, 1, 14, 2, M.l); R(c, 1, 1, 2, 26, M.l); R(c, 13, 1, 2, 26, M.d);
    for (let y = 6; y < 26; y += 7) R(c, 1, y, 14, 1, M.d);
    R(c, 2, 11, 12, 4, '#2e6fb5'); R(c, 4, 12, 2, 2, '#ffffff'); R(c, 7, 12, 2, 2, '#ffffff'); R(c, 10, 12, 2, 2, '#ffffff'); // faixa "LEITE"
    R(c, 2, 28, 12, 11, '#f2efe8'); R(c, 2, 28, 12, 1, '#ffffff'); R(c, 13, 28, 1, 11, '#c9c3b6');
    R(c, 3, 30, 10, 4, '#2b3f55'); R(c, 4, 30, 8, 1, '#5a7a99'); R(c, 2, 36, 12, 2, '#2e6fb5');
    P(c, 3, 38, '#ffe066'); P(c, 12, 38, '#ffe066');
  });
  // galão de leite (lata de alumínio)
  const lata = (c, x, y) => {
    R(c, x + 1, y + 2, 5, 7, M.l); R(c, x + 1, y + 2, 1, 7, M.ll); R(c, x + 5, y + 2, 1, 7, M.base);
    R(c, x + 2, y, 3, 2, M.base); R(c, x + 2, y, 3, 1, M.l); R(c, x + 1, y + 4, 5, 1, M.base);
  };
  SPR.lataLeite = sprite(8, 10, c => lata(c, 0, 0));
  SPR.icon = SPR.icon || {};
  SPR.icon.galao_leite = sprite(16, 16, c => {
    R(c, 4, 4, 8, 10, M.l); R(c, 4, 4, 2, 10, M.ll); R(c, 10, 4, 2, 10, M.base); R(c, 6, 1, 4, 3, M.base); R(c, 6, 1, 4, 1, M.l);
    R(c, 4, 7, 8, 1, M.base); R(c, 5, 9, 6, 3, '#2e6fb5'); R(c, 6, 10, 4, 1, '#ffffff');
  });
  // suporte de galões (estrado de madeira para 6 latas), 2 quadrados de largura; SPR.suporteN[n] mostra n latas
  SPR.suporteLeite = sprite(32, 24, c => {
    R(c, 1, 16, 30, 4, W8.base); R(c, 1, 16, 30, 1, W8.l); R(c, 1, 19, 30, 1, W8.d);
    for (const x of [2, 15, 28]) { R(c, x, 20, 2, 4, W8.d); P(c, x, 20, W8.base); }
    R(c, 1, 6, 2, 10, W8.d); R(c, 29, 6, 2, 10, W8.d); R(c, 1, 5, 30, 2, W8.base); R(c, 1, 5, 30, 1, W8.l);
    R(c, 9, 0, 14, 5, '#f2efe8'); R(c, 9, 0, 14, 1, '#ffffff'); R(c, 11, 2, 10, 1, '#2e6fb5'); // plaquinha "LEITE"
  });
  SPR.suporteN = [];
  for (let n = 0; n <= 6; n++) {
    const [c, x] = makeCanvas(32, 24); x.drawImage(SPR.suporteLeite, 0, 0);
    for (let i = 3; i < n; i++) x.drawImage(SPR.lataLeite, 7 + (i - 3) * 8, 2);   // fileira de trás
    for (let i = 0; i < Math.min(n, 3); i++) x.drawImage(SPR.lataLeite, 3 + i * 9, 7); // fileira da frente
    SPR.suporteN.push(c);
  }
  const flipV = img => { const [c, x] = makeCanvas(img.width, img.height); x.translate(0, img.height); x.scale(1, -1); x.drawImage(img, 0, 0); return c; };
  SPR.carsUp = SPR.cars.map(flipV);
}
