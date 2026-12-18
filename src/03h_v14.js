// ===== Fazenda Br v14 =====
// borboletas (imagens enviadas pelo usuário), cogumelos (desenho original da skill, colhidos com a mão ou a enxada),
// sementes que caem enterradas (só a enxada desenterra) e a mochila separada em ferramentas e itens.

const BORBOLETAS_PNG = [["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAAICAYAAAAvOAWIAAAA1UlEQVR4XmOMUNf+7yjBxcApLMjw/e17xvelcgwVPmsZOrYEM4CA1LzP/7+/fc+w/8U3BiaQQh0bPgY+ib8guf8gSZABIFqw+9F/kDhIHgSYrri6MN69zgzmQE0Hs0GmgfggAJIXjfVjZJpc0w4WEOVkBdMwAFMIEwepYwJJnjYyZrx7/x+KaTDTQeIgeRAfTIDA0Wrn/ww/WBkYOH4zvH7PwCAKcQEYWLfuBasDm5zbUgkR5fgNpl5e/YTiJJg8WDEIgEwDm/yDlRHkaRAN4oPFoQYCAN4EVZSqdpThAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAsAAAAICAYAAAAvOAWIAAAAnklEQVR4XmNkQAJNVpb/X3aUM8KExCs6/9cdOw7nsyArlpdnYJCf3vn/4UMGRnl5hv+8WhwMDMcQKpiQFSuISMK4/0EMYU5BZGlUxatC4xh5uTnACkA0iI+sGsVko7N7GT5//QGWB9GheWW4TdYKtgWbaG8sCabr2P1xKy4PPQ1254M3z8F052pT3IpBkm+/v2eQv/6WEURfW3sYRTEAwi4vXMGPabIAAAAASUVORK5CYII="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA30lEQVR4XmNUVvf972hpwMjHL8XQNzGToW7PNIYlH/kZ7gVHMxTlT2f49PEZw/7jF/4zmgSWMbyQUvr/V1yaQYONjUH5xhEGELirYcNw49cvBuaXTxk8vj5lZDHgZ2fYwcDAwKn9ieEhAwPD7cfSYIVsqm8YOBkYGH69ZGAA2cYIEnTs2PkfpBsEQCaAAMgGEADZsr/CnZEJxLE1ucsoff4w2FRkABIDKQKJgRU2uWSB5b9f5WMIY/nPCMIoOmAKQeD9tetgU3l8/zNs3LENbBqvuTOGBjAABQcMILNBAAAqTkrvtr9VbQAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAkUlEQVR4XmNggIKHt4IZtBK6wfT0uUsZLMzs/4PYMMAIY1iY2TN80vL5zy0nCxb6+ugxw7UF6xgZGI6D+UwwhSdOHWT4JiEKNwHChihCUQgCAvJqDK9//QBjAXk1uG0YCtPZ7sMl09nuw03DUHiKdRbYVBAGsZEBCzLH7Hcaw5Xnj8BC13egqMMEoCBBDhYYAABORy+LXMtZxQAAAABJRU5ErkJggg=="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAHCAYAAAAxrNxjAAAA4UlEQVR4XmP0MAz7b8Dyl8HYyYzRPuM+Q10eEwMINE36x3BwhiLD2X2n/l/4w8zABFIUICbBwPbm9/++sNf/GRgYwBjEBomB5EBqWMQlRRjuPHvLoMLAANaw4cULsIkgNsOL5wx3Xr5lYGBkYGCR0VRifMJw7z/Ds7dgBToMrGAarICBgeG1FD9D0URGRkYwj4GBAeRWd1lBhpfP3zDo/GcFK9j5+D3DjvOrwGrALs/wzQK7w/IvC4OlniEDu7MhmA3S+Op+BtggsEKQD0E+O878h2H6uUsg3zOC2CATYaEAAK7vV97VWGFkAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAHCAYAAAAxrNxjAAAAqklEQVR4XmNkgIIY5U4GHuVH/1NcvRlZeXkYpq9b+b96ykdGWbUlYBWMMIWPb8UwvJ1s8P/YqZNgISszcwZGbTNG/Qw7MJ8FpvB88k8GBoaTDDJsEJFHF04yrNr2FybNwARj+R1ezfBdSI7hyS8GMAaxl9wtx1QItq77Jdwpm6+IwdkobgSBizMOMfy/euo/iP1HTovRpNQLbiLcjSDw+/MXBgY5LRSTYAAAJZUzNL9AjqkAAAAASUVORK5CYII="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAJCAYAAAALpr0TAAABCUlEQVR4XmMMTw36f+PyfQYDEy3GC2euMVw8cZ4BBPQtDEFi/0FihsJ6DEwgRSo2HAz3H9//D5IAq2JgACv6wnEPLHeP5TYDY4J3/P/PmrfAkq9vMzIoyioyCqt+YTiz7/V/EydRhoePXzGwfJRkYPou9ZnxzpEfYIWiqv/BJoMUgdggRSA5aZ2/jEwCEiwM0ydOYwSZBgIfX36H2Q62ASQXYlHBwHjs5HGGiXO6/z9/9QJsIsgEfnFOMBsEQNaunL2OkWninG4GkIdA7hHhlAUr0tSTASuSlxUDy4EA3MQ//M/BVh3aeIwRFDT84pxgd4JMzE8phbgLZH18TvR/EA3jw8SKJvqDxQA3XINYNUNVmQAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAJCAYAAAALpr0TAAAAqElEQVR4XmNggILt+7cz2Ida/f///z9DRJEnnA0DTDDGrAVTwMwdB3YwxPvmMQiKssAVgQAjjAcyKTDb/j8HBzdYiIX1P0O0Rz6jp6MnmA83kZERoufHj69g/PUFMwNMEYpCENBWM2Z4//oPGGsZqqFYDTcRBB4+vw6XRGaDnYKs7c9vRgZZJT6w0JfP33CbqCynwSAvqQlWAPMUVqCuoQ4KP7AciI0MAPGONlYHA6q4AAAAAElFTkSuQmCC"], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA/UlEQVR4XmOsSZv5/+TJzQzm5r4MDAwMjK2z8kA0GPRWTmXYvm3D/9zOYEZGV32f//4sDxhYeIQZnqhHMZgFsTGeWvcLRP9/VN0LFl/7gZeBxZCDm8H03ycGhm+fGP6cncxwR7jgP0ixeG09gzgTA1j8HoclA+OeQE+GXc/4/sv9ucpgyvSJ4fQ/PrC1IDYIrGWyZLBp9GBkOiAawCDh5AoWhCmCARDfptGDwd8jg4GRkYGdYbKx6n+YCegmnudSZMg8eIKRCeSzjX8U4CZu/KPAyMIjzAjTcO+HBMggBqbi9mxQ0DCC3PLLrQCsIfPgCTAbJMam78SYe/Y2AwC+E1vc9PZJogAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAqUlEQVR4XmNkgAJ31gYQ67+txXHGGHNfhvSJb/4zMDAw7vwNFmdggikMM9nGYGtxnAGkyD7JAMzesu0MTJqBEcaSv3aEYWJS0v+3jAIMFvxfYcKM2juuopr4UMuGAaQIBG5/+M1w4iM3A0wRitUgADMJpMHZOg5uLQiwIPNApgj//wAW+nplOm6FIKAqwAq3HhnAfQ0CztZxjGrFiozcOpmM3s1qcI+CAAD2HzCjDiBA0wAAAABJRU5ErkJggg=="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA/klEQVR4XmPMjQj4//jmbQadkGCGluomRgYoqGmtA7H+X1mzlkFWXZWBBaQIBPZt28KwaedmMPvUmdMMZiamDM1zZjGYcfxnAKlhBJl44u9fBkk5ebAiPSEhho+XLzE8lJYB858/eshgwczMwPLv4S1GViaO/8+hVn7ctAbM+v1YiuG3lDQD67OnDJdePWNkmnr8GkNFXSMjSACkEwaMZeXATCcvH4aDt18wsIA4HU31/8W+/QRL6IgIgWmQc8ye3GXY9+wpmM8EIkC63395y/Dv4S0G94ZOMAYpevqDEW4y2MSzjx8xGhtb/IdaCw4iQZ+Q/0yXLzFMXrEBzAcAJcJiMxnqVxUAAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAiklEQVR4XmNggAL2PW0MSW5W/2+dOsIAwiD2FpgkMkhys2JwUJUDS4IwiA3SAAOMMAZIsi3a57+Eqj7Di9sXwcJnE60Yf7pUgdlMMIU+UMab4wcYWN68B/NgilAUggDINBhAZoMAC7I7BY7tZxCACRzbj+IHFIUgoML/FZtfUYGDqhw4aKDBgyIJAKStLQe7Q061AAAAAElFTkSuQmCC"], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA5klEQVR4XmP4dmQ7g6ee9v9ZaXH/GdAASAwkB1LDCGJYM34GKxEzd2BkYGAAa5AREmA8t30DmH30Py8DC4ihzwMx7OLJA/9fcPCA2a9+fPkPEz/6mYGByVaEjXHnH16Gy+wiYA13vzMyMLz9BNcMkgu0MGYEWcUAckNwVgnYCS++/mO4y8XPoPztI9jkrgWzGblsPBnACtucDP/r/nwDlgCZAALuLBB3g2yq2neekQnEEVHRBQuAcFdvL6OXowvDxS9gMxgMzGzBDLBn1p84yxhoYQwPnnPbNzCKmTv8fw6SfPcBrAEAOEJYOj5cEw8AAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAoklEQVR4XmNggIJ1s6YzJNlb/Wd49YihWlsJzAaJwQATjCG7YzGD5JsXDIUllf+/GVv+B7EPHzkCV8gCYz38IcAgxf2S4dnZ42AhKW5GhjtwZQwIE7d9/QAXBikCAVsbG7gYRAQK1nh5/T//8AaYZyivwRCybRtcHm41CMhzfGB4CTUNxEYGKApBwExGHOxeBgZUhShgpjQvAyh4QMECZiMBAKqKMu5OO/SbAAAAAElFTkSuQmCC"], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAABAklEQVR4XmN4sVuDwdUg7//86rP/GdAASAwkB1LDCGJwc8syeJkpMrByKTIePf+ewdpQkOHo+ff/pUU/M1y8c4fh69fHDCxW+o4MLz/fBCliOHl9938WDgaGk9cZGN58ZGawNnQCy4nzOjIwZcZUMt6994zhwZNHDOK86gz7zmwAYwnxv2CHvHjJzABSwyLheoPhxW4GxthSBrATYACkYNm9hQyLu3cxgtSwgCQyGpL/W+mrMCjIyDF83foYrNbfwQnkToaMBtn/DAyljGCF+ioqYEeDcJR3PNgZGw/sA2sAyW04ygAxcfn+TsZIx/L/IBMTW40ZQWKgoAFpOHZxP5gPAHWWbQbjIpeJAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAApElEQVR4XmNkgAI5uRAGJ4WA/zf6jzEqV3IxsP4w+L/vwQbGR4/WgFUwwRSafHEHM9e92sqgLBnC8JvjAkOZbSBMGqGQ0+Qmg4ksI0Pz7M7/j+7f+W8pasiwb/s3uEJGOIuBgSEzaMX/T1/OgIX4eEwYpq+LgMvDrQYBUV4FuD5kNgiwIJsIMwkbQDERBr6/+YNVMRwECc1meLZdHozr4k+gKAYAmEUukwgQ83YAAAAASUVORK5CYII="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA/UlEQVR4XmOYs2MOw9yykv9Pps37P7eshAEGnLS8GaBi/0FiLIz7bvx3/sLG8OfKHYb/fhr/P2deZ/y4/TjDuRcX/oPEnBnYGMrj/P8zuStoMZ56/RxsEOO+Gwz+3iX/46as/f/6BxtYDCSXa+HPyCSTlcTwWVEYLAgy2dSEBYxBbBYdFQYOTV6GHUr/GJhACsIykxmnf7kKVmz8XQiMQWDyiY0MjomZjCkeKQyM5XH+ILH/mTzaYEmYBhh/L88vhqVbrjMy1TR2MKhJqMLdc/rMH0aQm2DuFuX4xbBxaw8DI0jFk2nzGI7tP/zfytGWEeRmEIDZBNK479pWBgBg42vtyNolYwAAAABJRU5ErkJggg==", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAmElEQVR4XmNggAJeXmmG2X3t/0H0q0f3wGyYHAgwwjiz+9oZ1G49+W9so8r47t4fhvvP7v+/pSbDmFpUCVbCBFPoHxIOZi47e/X/jvc3wabBxFAUiskpMShKKTKIPf4BxmC2nBLcdriJhAALsoId728yqIvwgYV28vxG0YtiooegOthKEHD/woqiEMXEbvdX4FBov62K4RIAz+gubZLG6NUAAAAASUVORK5CYII="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA70lEQVR4XmP4+eo5g4uO+v/mWDcGZADiL88OAsuB1DCCGGqyvGA1BlysjMeefWKYuXEPw7rG7P+H7z1ikBQRYjh4/iFEIUgRTPG3D98Znnz+A+ffevyZQYaXhYFF/MsnRg1b3f8qfDxgU+cevAqmbZXkwLSkyBeGst6FjExLHzxnsDA0Zdx57iYDyCoYALFBYiA5djFJBsYsTxOGj9ef/tew1WUAmbpl63GwWh9vS4Y7n76A3cfAwMDIFOjqzvCSh4/h7p2nDJ9fPGdIyEtisDdWALNBYiCQbK8NsQgpiMBBEa0gCQqa/wmW2mCPggAAhNhnjSDlnSEAAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAoklEQVR4XmNggAIHPU0GDyvz/+eWLYOzQWIwwAhnMTAw1HkY/ldXUgGL3bx353/TjvNweRSFDnqa/zX5mMB6r3/6B6IYD1y6DuZDRKEg1UaHQUmQHYwr/K0ZYIpAgAVZIQjce/8TTEu9/YhiG4rCI5euMYjysDHwsjKC3QiyGmYQitUgAFIEAq+//EKxDMVEf0dLRjFNJ7ACZwYGhulHouCKAVG0LDV2X05cAAAAAElFTkSuQmCC"], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAA7UlEQVR4XmNkYGBgME1O+M+rr8/w78FzxgN9XSAhBoeiMoYQTxOGhSu2/X9x8wYjE0wRCIiZ6vw3TU4As0GK1l1/CjZAQl3jP+OU3avAAq4SvAw7T9xi+PrxFVghCAS52zDsfvGZwVWCl5Fp3fWnICvBAmKmOgwvbt4AY0UXJ7AYSE7f/TMD0768QpA1jJ8vXmR4dfoK3DQQGyQGkvPiL2Rg2faxn6G+aNt/kDXn/7LBrQaZbsj8C+wZWRsLRqZ075VgU0CKQKbonnnM2Ninzwhig8RAoLy+CGJTkr4zOIjCli+CWw2yCSQGokEAAMNsdFJOf5BuAAAAAElFTkSuQmCC", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAsklEQVR4XmNkgALPpCQQ6//nW7cYedXUGJgU5P5/3LWH8ciRI2AVTDCFGsbKDJ+FBBhSly5liKivBwvftrODSTMwwlgLHz5kuLBlyf/T99+ChUwVhRlOL9+OaWK8vDzD+b8CYEX8fHxgNsxaFKtBQFNBmoH33QeGfw8egdhw20CABe4IBgaGRxcugDwBFrr+4Ol/BiSnoSgEATkDA5hCZDMQvoYqYrTQNwRZyZjo74NiNQAH3zXQts5gYAAAAABJRU5ErkJggg=="], ["data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAABDUlEQVR4XmM4fS6fwdci5/+E9P0MDAzcKBgkBpIDqWEM0oj/z/P/PwMIGDkkMlqnb2BoyvrL4Kwf/P/cgfkMIr//MNwWE2JgAatgYGCQ4FJgOHRwwX8GhgRGZ32G/4cOLmBQ4VJgePHtAQMfAycDI8j4cwfmg40E6T7x9ytYowUzN8MbVhaG94J8DHXTmBmZTl/cBrKS4c6PjwwP2FhhFoAVgcSc9YMZloe8hpgIslKFU57hz8c7KCay8Ksw3Pn+kMHOPoER7EZOATGGF+8fMDCwsjCEuRYwgsROX9z2n/n9AwZOQXEGkAcZQUESbZEFkvtfMO0Xo6nRHLD1p8+lMEzIYvv/ieE74+YT8xkA7RNlp72o3ycAAAAASUVORK5CYII=", "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAICAYAAADA+m62AAAAsElEQVR4XmNkgIJ04RSG78ai/2/eusIozf2VQUnU6f+91/sY113dB1bBBFOYUDSH4cvTkwwTUjcz3K7QY/j88TVDaRREEQiwwFkMDAyiL5QY1u52+m/I9pWBgeEbg4aWPgMDw0VUEy2rGRgY5LgZPl9+ADYZBAQDIYpQrAYBXn5Rhgu8L+FsZAB3IwiA3AXyCIyNDFDcCDKRl8EJRQFWz1Tnr2YESdh9cWRwnyuCogEAnJQ0oRsJK/IAAAAASUVORK5CYII="]];
const BORB = [];
function carregarV14() {
  const t = [];
  BORBOLETAS_PNG.forEach((par, i) => { BORB[i] = []; par.forEach((u, j) => t.push(new Promise(ok => { const im = new Image(); im.onload = () => { const [c, x] = makeCanvas(im.width, im.height); x.drawImage(im, 0, 0); BORB[i][j] = c; ok(); }; im.onerror = () => ok(); im.src = u; }))); });
  return Promise.all(t);
}

function aplicarV14() {
  // semente enterrada: montinho de terra (o coco aparece um pouquinho)
  for (const kind in SPR.treeYoung) {
    if (!SPR.treeYoung[kind]) continue;
    SPR.treeYoung[kind][0] = sprite(16, 32, c => {
      E(c, 8, 28.5, 5.5, 2, RP.dirt.dd); R(c, 3, 27, 10, 2, RP.dirt.d); R(c, 4, 26, 8, 1, RP.dirt.base); R(c, 5, 25, 6, 1, RP.dirt.l);
      P(c, 6, 26, RP.dirt.dd); P(c, 9, 27, RP.dirt.dd); P(c, 7, 25, RP.dirt.ll);
      if (kind === 'palmeira') { R(c, 7, 23, 3, 2, '#5f6024'); P(c, 7, 23, '#a4a84e'); }
    }, null);
  }
  // cogumelos: cacho de champignon branco e cacho marrom (desenho original, pixel por pixel)
  const MAPA = [
    '...oooo.....',
    '..owwhwo....',
    '.owhwwwwo...',
    '.owwwwwwo...',
    '.oggggggo...',
    '..oosdoo.oo.',
    '...osdo.owho',
    '...osdo.owwo',
    '...osdo.oggo',
    '..ossddo.sdo',
    '..oooooo.ooo'];
  const cog = cores => sprite(12, 11, c => { MAPA.forEach((lin, y) => [...lin].forEach((ch, x) => { if (cores[ch]) P(c, x, y, cores[ch]); })); }, null);
  SPR.cogumelo = [
    cog({ o: '#3a2a20', w: '#efe8dc', h: '#ffffff', g: '#b8ab98', s: '#ece4d4', d: '#b4a68e' }),
    cog({ o: '#2e1a10', w: '#9a5e34', h: '#d09060', g: '#5e3418', s: '#e6d6bc', d: '#a8967a' })
  ];
  SPR.icon.cogumelo = sprite(16, 16, c => c.drawImage(SPR.cogumelo[0], 1, 2));
  SPR.icon.cogumelo_marrom = sprite(16, 16, c => c.drawImage(SPR.cogumelo[1], 1, 2));
}

// ---------- cogumelos ----------
function colherCogumelo(o, tx, ty) {
  const id = o.c ? 'cogumelo_marrom' : 'cogumelo';
  if (!canAdd(id, 1)) { UI.toast('A mochila está cheia!'); return; }
  S.objs.delete(key(tx, ty)); burst(tx * 16 + 8, ty * 16 + 10, o.c ? '#9a5e34' : '#efe8dc', 5); SFX.harvest(); gain(id, 1, tx, ty);
}
// nascem na sombra, perto das árvores; depois da chuva nascem mais
function nascerCogumelos(n) {
  const arv = [];
  for (const [k, o] of S.objs) if (o.t === 'tree' && o.stage >= 4) arv.push(unkey(k));
  for (const d of W.decor) if (!d.bush) arv.push([d.x, d.y]);
  if (!arv.length) return;
  let total = 0; for (const o of S.objs.values()) if (o.t === 'cogumelo') total++;
  for (let t = 0; t < n * 8 && n > 0 && total < 70; t++) {
    const [ax, ay] = arv[(Math.random() * arv.length) | 0];
    const x = ax + ((Math.random() * 5) | 0) - 2, y = ay + ((Math.random() * 3) | 0);
    const k = key(x, y), g = W.get(x, y);
    if ((g !== G.GRASS && g !== G.DIRT) || S.objs.has(k) || S.soil.has(k) || inHouse(x, y)) continue;
    S.objs.set(k, { t: 'cogumelo', c: Math.random() < 0.4 ? 1 : 0 }); n--; total++;
  }
}

// ---------- borboletas ----------
function atualizarBorboletas(dt) {
  if (!BORB.length || !W) return;
  W.borb = W.borb || [];
  const dia = S.time >= 7 * 60 && S.time < 18.5 * 60 && chuvaForca() === 0; // v21: tudo para às 18h30
  if (!dia) { W.borb = W.borb.filter(b => (b.y -= 30 * dt, b.x += 10 * dt, (b.fora = (b.fora || 0) + dt) < 3)); return; }
  while (W.borb.length < 7) {
    const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 120;
    W.borb.push({ x: P1.x + Math.cos(a) * r, y: P1.y + Math.sin(a) * r, vx: 0, vy: 0, i: (Math.random() * BORB.length) | 0, f: Math.random() * 6, pouso: 0, alvo: null, ang: Math.random() * 6 });
  }
  for (const b of W.borb) {
    b.f += dt * (b.pouso > 0 ? 2.5 : 11);
    if (b.pouso > 0) { b.pouso -= dt; if (Math.hypot(P1.x - b.x, P1.y - b.y) < 22) b.pouso = 0; continue; }
    // às vezes procura uma flor para pousar
    if (!b.alvo && Math.random() < dt * 0.15) {
      const tx = Math.floor(b.x / 16), ty = Math.floor(b.y / 16);
      for (let t = 0; t < 12; t++) { const x = tx + ((Math.random() * 9) | 0) - 4, y = ty + ((Math.random() * 9) | 0) - 4, o = S.objs.get(key(x, y)); if (o && o.t === 'flor') { b.alvo = [x * 16 + 8, y * 16 + 4]; break; } }
    }
    b.ang += (Math.random() - 0.5) * dt * 6;
    let ax = Math.cos(b.ang) * 26, ay = Math.sin(b.ang) * 18;
    if (b.alvo) { const dx = b.alvo[0] - b.x, dy = b.alvo[1] - b.y, d = Math.hypot(dx, dy); if (d < 3) { b.pouso = 2 + Math.random() * 4; b.alvo = null; continue; } ax = dx / d * 30; ay = dy / d * 30; }
    const dp = Math.hypot(P1.x - b.x, P1.y - b.y);
    if (dp < 26) { ax += (b.x - P1.x) / dp * 60; ay += (b.y - P1.y) / dp * 60; b.alvo = null; }  // foge do jogador
    if (dp > 260) { ax += (P1.x - b.x) / dp * 30; ay += (P1.y - b.y) / dp * 30; }        // não se afasta demais
    b.vx += (ax - b.vx) * dt * 2; b.vy += (ay - b.vy) * dt * 2;
    b.x += b.vx * dt; b.y += (b.vy + Math.sin(b.f * 0.9) * 12) * dt;
  }
  W.borb = W.borb.filter(b => Math.hypot(P1.x - b.x, P1.y - b.y) < 420);
}
function desenharBorboletas(ctx) {
  for (const b of W.borb || []) {
    const par = BORB[b.i]; if (!par || !par[0]) continue;
    const im = Math.sin(b.f) > 0 ? par[0] : par[1] || par[0];
    const alt = b.pouso > 0 ? 0 : 10 + Math.sin(b.f * 0.4) * 2;
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(Math.round(b.x - 2), Math.round(b.y + alt * 0.2), 4, 1);
    ctx.drawImage(im, Math.round(b.x - im.width / 2), Math.round(b.y - alt - im.height / 2));
  }
}
