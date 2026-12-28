// Sede: Trujillo — Chan Chan, palacio Nik An, media tarde (ver DISENO_SEDES.md §2.2)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var CLARO = '#b58f5c', ADOBE = '#8c6b43', ADOBE_M = '#75583a', ADOBE_D = '#5a432e';
  var HUECO = '#33261d', RELIEVE = '#9c7a4e';

  // Coronación erosionada y redondeada de un paño de muro
  function corona(c, x, w, y, semilla) {
    for (var i = 0; i < w; i += 4) {
      var borde = Math.min(i, w - 4 - i);
      var h = Math.round(Math.sin((i + semilla * 13) * .045) * 1.6 + u.hash01(semilla + i) * 2.4);
      if (borde < 8) h -= borde < 4 ? 3 : 1;
      px(c, x + i, y - 4 - h, Math.min(4, w - i), 6 + h, CLARO);
      px(c, x + i, y - 4 - h, Math.min(4, w - i), 1, '#c9a672');
    }
    px(c, x, y + 2, w, 3, ADOBE_M);
  }

  function paramento(c, x, y, w, h, semilla) {
    px(c, x, y, w, h, ADOBE);
    var n = (w * h) / 110 | 0;
    for (var i = 0; i < n; i++) {
      px(c, x + (u.hash01(semilla + i * 3) * (w - 5) | 0), y + (u.hash01(semilla + i * 5) * (h - 2) | 0),
        2 + (i % 4), 1 + (i % 2), i % 3 ? '#846440' : '#937249');
    }
  }

  // Frisos de olas en zigzag y peces
  function olas(c, x, w) {
    px(c, x, 124, w, 2, ADOBE_D);
    px(c, x, 126, w, 17, ADOBE_M);
    for (var i = x; i + 16 <= x + w; i += 16) {
      for (var k = 0; k < 8; k++) {
        px(c, i + k, 134 - k, 2, 3, RELIEVE);
        px(c, i + 8 + k, 127 + k, 2, 3, RELIEVE);
      }
      // pez bajo cada cresta
      px(c, i + 5, 137, 6, 3, RELIEVE);
      px(c, i + 3, 136, 2, 5, RELIEVE);
      px(c, i + 9, 138, 1, 1, HUECO);
    }
    px(c, x, 143, w, 2, ADOBE_D);
  }

  // Animalito de cola alzada (ardilla/nutria), mira según dir (1 derecha, -1 izquierda)
  function animalito(c, x, y, dir, col) {
    function r(ax, ay, aw, ah) { px(c, dir > 0 ? x + ax : x + 12 - ax - aw, y + ay, aw, ah, col); }
    r(0, 0, 4, 2);   // punta de la cola enroscada
    r(0, 1, 2, 6);
    r(2, 5, 2, 2);
    r(3, 4, 6, 4);   // cuerpo
    r(8, 2, 4, 4);   // cabeza
    r(9, 1, 1, 1);
    r(4, 8, 2, 2);
    r(8, 7, 2, 3);
  }

  function zocalo(c, x, w, dir) {
    px(c, x, 194, w, 30, ADOBE_M);
    px(c, x, 194, w, 3, RELIEVE); px(c, x, 197, w, 2, HUECO);
    px(c, x, 219, w, 3, RELIEVE); px(c, x, 222, w, 2, HUECO);
    var n = Math.floor(w / 18), m = (w - n * 18) >> 1;
    for (var i = 0; i < n; i++) {
      animalito(c, x + m + i * 18 + 4, 207, dir, HUECO);
      animalito(c, x + m + i * 18 + 3, 206, dir, '#b08c5a');
    }
  }

  // Paño alto con red de rombos calada
  function redRombos(c, x, w) {
    paramento(c, x, 92, w, 100, x + 7);
    corona(c, x, w, 92, x);
    var fila, col, k;
    px(c, x + 4, 99, w - 8, 24, ADOBE_M);
    px(c, x + 4, 147, w - 8, 44, ADOBE_M);
    function rombo(cx, cy) {
      for (k = -5; k <= 5; k++) {
        var m = 5 - Math.abs(k);
        px(c, cx - m - 1, cy + k, m * 2 + 3, 1, RELIEVE);
      }
      for (k = -3; k <= 3; k++) {
        var n = 3 - Math.abs(k);
        px(c, cx - n, cy + k, n * 2 + 1, 1, HUECO);
      }
    }
    for (fila = 0; fila < 4; fila++) {
      var off = (fila & 1) * 6;
      for (col = x + 11 + off; col < x + w - 9; col += 12) {
        if (fila < 2) rombo(col, 105 + fila * 12);
        rombo(col, 153 + fila * 11);
      }
    }
    px(c, x, 92, 4, 143, ADOBE_M); px(c, x, 92, 1, 143, CLARO);
    px(c, x + w - 4, 92, 4, 143, ADOBE_D);
  }

  function guardian(c, x) {
    px(c, x - 3, 199, 16, 36, HUECO);           // hornacina
    px(c, x - 4, 197, 18, 2, RELIEVE);
    var M = '#6b4426', L = '#8a5c34', D = '#43291a';
    px(c, x + 1, 205, 8, 8, M);                  // cabeza
    px(c, x, 203, 10, 3, L);                     // tocado
    px(c, x + 2, 208, 2, 1, D); px(c, x + 6, 208, 2, 1, D); px(c, x + 3, 211, 4, 1, D);
    px(c, x + 1, 213, 8, 14, M);                 // torso
    px(c, x, 214, 2, 10, L); px(c, x + 8, 214, 2, 10, D);
    px(c, x + 4, 212, 2, 22, L);                 // bastón
    px(c, x + 2, 227, 3, 8, M); px(c, x + 6, 227, 3, 8, D);
  }

  // Caballito de totora parado a secar, proa curvada
  function caballito(c, x) {
    var T = '#8f8350', L = '#ada064', D = '#665c36';
    for (var y = 181; y < 235; y++) {
      var f = (y - 181) / 54;
      var w = Math.max(2, Math.min(8, Math.round(2 + f * 11)));
      var dx = f < .35 ? Math.round((.35 - f) * (.35 - f) * 58) : 0;
      px(c, x + dx + ((8 - w) >> 1), y, w, 1, T);
      px(c, x + dx + ((8 - w) >> 1), y, 2, 1, L);
      px(c, x + dx + ((8 - w) >> 1) + w - 1, y, 1, 1, D);
    }
    [197, 210, 223].forEach(function (yy) { px(c, x, yy, 8, 2, D); });
  }

  function cantaro(c, x, y, rx, ry) {
    u.elipse(c, x, y, rx, ry, '#211a1a');
    px(c, x - 2, y - ry - 6, 5, 7, '#211a1a');
    px(c, x - 4, y - ry - 8, 9, 2, '#342a28');
    px(c, x - rx + 2, y - 3, 2, 5, '#5a4c46');
    px(c, x - rx + 1, y + 1, rx * 2 - 1, 1, '#463830');
  }

  function construir(far, mid, near) {
    u.cielo(far, u.FAR_W, 0, 150, ['#3f86b5', '#5998bd', '#74aac6', '#91bbc9', '#aecbcb', '#cbd2b8', '#e8d6a8']);
    // sol pálido
    u.elipse(far, 420, 60, 19, 19, '#d8dcc0');
    u.elipse(far, 420, 60, 13, 13, '#f4ecc8');
    u.nube(far, 70, 40, 92, 12, '#d8e0d8', '#b4cacc', '#93b6c4');
    u.nube(far, 262, 78, 66, 11, '#dcded0', '#c0ccc4', '#a4bcc0');
    // cerros áridos
    u.cordillera(far, u.FAR_W, 142, 31, 40, 46, '#b89c74', '#a2866a', '#8a7060', null);
    u.cordillera(far, u.FAR_W, 156, 8, 22, 34, '#a8865a', '#927250', '#7c6044', null);
    px(far, 0, 155, u.FAR_W, 30, '#927250');
    // franja de mar a la izquierda, asomando sobre las murallas
    px(far, 0, 97, 236, 22, '#3d7488');
    px(far, 0, 97, 236, 1, '#a8ccc8');
    for (var i = 0; i < 60; i++) {
      px(far, u.hash01(i * 3) * 228 | 0, 100 + (u.hash01(i * 7) * 17 | 0), 3 + (i % 5), 1, i % 3 ? '#5a94a2' : '#8cbcbe');
    }
    px(far, 0, 119, 250, 4, '#d8c696');
    px(far, 0, 123, 250, 34, '#a88c64');
    // cerro que cierra la bahía
    u.trapecio(far, 222, 26, 92, 168, 130, 123, '#a2866a');
    u.trapecio(far, 222, 9, 92, 168, 52, 123, '#b89c74');
    u.trapecio(far, 244, 40, 104, 214, 110, 123, '#8a7060');
    // murallas lejanas de adobe erosionado
    for (var x = 0; x < u.FAR_W; x += 6) {
      var h = 164 + Math.round(Math.sin(x * .031) * 4 + u.hash01(x * 5) * 5);
      if (x < 196) h = Math.max(h, 168);
      px(far, x, h, 6, 186 - h, '#96764c');
      px(far, x, h, 6, 2, '#bc9a66');
    }
    px(far, 0, 185, u.FAR_W, 85, '#7a5c3c');
    for (var k = 8; k < u.FAR_W; k += 22) px(far, k, 172, 3, 13, '#7c5e3c');
    px(far, 0, 185, u.FAR_W, 3, ADOBE_D);

    // MURALLA de la plaza ceremonial
    paramento(mid, 0, 118, 282, 117, 101);
    paramento(mid, 328, 118, 282, 117, 503);
    corona(mid, 0, 282, 118, 3);
    corona(mid, 328, 282, 118, 9);
    olas(mid, 0, 282);
    olas(mid, 328, 282);
    // paño intermedio: hiladas y grietas
    for (var y = 160; y < 192; y += 14) {
      px(mid, 0, y, 282, 1, ADOBE_M);
      px(mid, 328, y, 282, 1, ADOBE_M);
    }
    [[140, 150], [236, 170], [372, 148], [462, 172]].forEach(function (g) {
      u.linea(mid, g[0], g[1], g[0] + 5, g[1] + 12, ADOBE_D);
      u.linea(mid, g[0] + 5, g[1] + 12, g[0] + 2, g[1] + 22, ADOBE_D);
    });
    zocalo(mid, 0, 264, 1);
    zocalo(mid, 346, 264, -1);
    redRombos(mid, 20, 110);
    redRombos(mid, 480, 110);
    zocalo(mid, 24, 102, 1);
    zocalo(mid, 484, 102, -1);
    // vano de acceso: jambas y rampa
    px(mid, 275, 114, 7, 121, ADOBE_M); px(mid, 275, 112, 7, 3, CLARO);
    px(mid, 328, 114, 7, 121, ADOBE_D); px(mid, 328, 112, 7, 3, CLARO);
    px(mid, 281, 118, 1, 117, HUECO); px(mid, 328, 118, 1, 117, HUECO);
    px(mid, 282, 190, 46, 45, ADOBE_D);
    u.trapecio(mid, 293, 24, 190, 282, 46, 235, '#6e5436');
    for (var r = 196; r < 235; r += 7) px(mid, 292 - ((r - 190) >> 2), r, 26 + ((r - 190) >> 1), 1, HUECO);
    px(mid, 282, 190, 46, 2, CLARO);
    guardian(mid, 260);
    guardian(mid, 340);

    caballito(mid, 148);
    caballito(mid, 166);
    px(mid, 144, 232, 36, 3, HUECO);
    cantaro(mid, 447, 224, 9, 10);
    cantaro(mid, 464, 227, 7, 7);
    cantaro(mid, 434, 228, 6, 6);

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#8a6c48', alt: '#7a5f40', linea: '#80633f', borde: '#665036', luz: '#96774f',
      estilo: 'totora', filas: 7, pasoX: 34, semilla: 47
    });
    // montículos de adobe en los extremos
    function monticulo(x, rx, alto) {
      for (var i = 0; i < alto; i++) {
        var m = Math.round(rx * Math.sqrt((i + 1) / alto));
        px(near, x - m, 244 - alto + i, m * 2, 1, i < 3 ? '#a58458' : i > alto - 4 ? ADOBE_D : ADOBE_M);
      }
      px(near, x - rx - 6, 243, rx * 2 + 12, 3, '#665036');
    }
    monticulo(34, 30, 17); monticulo(82, 16, 9);
    monticulo(648, 18, 10); monticulo(692, 30, 18);
    for (var p = 0; p < 40; p++) {
      px(near, u.hash01(p * 11) * u.NEAR_W | 0, 241 + (u.hash01(p * 13) * 27 | 0), 2 + (p % 3), 2, p % 2 ? '#665036' : '#9c7e56');
    }
  }

  function lejos(ctx, t, cam, inten, x) {
    // destellos del mar
    for (var i = 0; i < 14; i++) {
      var s = Math.sin(t * .07 + i * 2.3);
      if (s < .45) continue;
      var w = s > .85 ? 10 : 5;
      ctx.fillStyle = 'rgba(236,244,224,' + (s * .6).toFixed(2) + ')';
      ctx.fillRect(x.far + Math.round(u.hash01(i * 19) * 450), 199 + (u.hash01(i * 29) * 34 | 0), w, 2);
    }
  }

  // franja de sombra sobre la muralla, respetando el vano abierto
  function sombra(ctx, x0, x1, hueco0, hueco1) {
    var a = Math.min(x1, hueco0), b = Math.max(x0, hueco1);
    if (a > x0) ctx.fillRect(x0, 232, a - x0, 238);
    if (x1 > b) ctx.fillRect(b, 232, x1 - b, 238);
  }

  function animar(ctx, t, cam, inten, x) {
    var i;
    // sombra de nube que barre la muralla
    var sx = Math.round((t * .7) % 1900 - 500);
    ctx.fillStyle = 'rgba(36,26,40,.06)';
    var h0 = x.mid + 564, h1 = x.mid + 656;
    sombra(ctx, sx, sx + 340, h0, h1);
    sombra(ctx, sx + 50, sx + 280, h0, h1);
    // gallinazos planeando en círculos
    for (i = 0; i < 4; i++) {
      var ang = t * (.008 + i * .0015) + i * 1.9;
      var gx = Math.round(x.far + 300 + i * 190 + Math.cos(ang) * (52 + i * 9));
      var gy = Math.round(92 + i * 26 + Math.sin(ang) * 20);
      var al = Math.sin(t * .05 + i * 2) > .6 ? -2 : 0;
      ctx.fillStyle = 'rgba(30,24,28,.82)';
      ctx.fillRect(gx - 2, gy, 6, 4);
      ctx.fillRect(gx - 10, gy - 1 + al, 8, 3);
      ctx.fillRect(gx + 4, gy - 1 + al, 8, 3);
      ctx.fillRect(gx - 14, gy - 3 + al * 2, 5, 2);
      ctx.fillRect(gx + 11, gy - 3 + al * 2, 5, 2);
    }
    // polvo y arena a ras de suelo hacia la derecha
    var n = 34 + Math.round((inten || 0) * 20);
    for (i = 0; i < n; i++) {
      var v = 1.1 + u.hash01(i * 31) * 1.8;
      var dx = Math.round((u.hash01(i * 7) * 1040 + t * v) % 1040 - 40);
      var dy = Math.round(478 - u.hash01(i * 13) * u.hash01(i * 17) * 56 + Math.sin(t * .06 + i) * 3);
      ctx.fillStyle = 'rgba(214,184,132,' + (.22 + u.hash01(i) * .34).toFixed(2) + ')';
      ctx.fillRect(dx, dy, 3 + (i % 3), 2);
    }
  }

  function frente(ctx, t) {
    for (var i = 0; i < 10; i++) {
      var dx = Math.round((u.hash01(i * 41) * 1100 + t * (2.4 + (i % 3))) % 1100 - 70);
      ctx.fillStyle = 'rgba(206,172,120,.22)';
      ctx.fillRect(dx, 508 + (u.hash01(i * 43) * 26 | 0), 30 + (i % 4) * 8, 3);
    }
    ctx.fillStyle = 'rgba(52,38,26,.28)';
    ctx.fillRect(0, 530, 960, 10);
  }

  BL.escenarios.registrar('trujillo', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#241a18', alfa: .24 } });
})();
