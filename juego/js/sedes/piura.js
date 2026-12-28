// Sede: Piura — Playa de Máncora al ocaso (ver DISENO_SEDES.md §2.3)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var MAD = '#46311f', MAD_L = '#6a4a30', MAD_D = '#2a1c14';
  var HOJA = '#1e3a2a', HOJA_L = '#34603a';

  // Bote de pesca: casco curvo, franja, bancas, mástil corto
  function bote(c, x, w, casco, franja) {
    var i;
    px(c, x + 2, 221, w - 4, 3, 'rgba(40,20,30,.4)');
    for (i = 0; i < w; i++) {
      var f = Math.abs((i - (w - 1) / 2) / ((w - 1) / 2));
      var arriba = 208 - Math.round(f * f * f * 9);
      var abajo = 222 - Math.round(f * f * f * f * 9);
      px(c, x + i, arriba, 1, abajo - arriba, casco);
      px(c, x + i, arriba, 1, 2, '#b09a7a');
      px(c, x + i, arriba + 4, 1, 3, franja);
      px(c, x + i, abajo - 3, 1, 3, MAD_D);
    }
    var m = x + Math.round(w * .42);
    px(c, m, 186, 2, 22, MAD);
    px(c, m - 9, 190, 20, 1, MAD);
    u.linea(c, m, 187, x + 3, 201, MAD_D);
    u.linea(c, m + 1, 187, x + w - 4, 201, MAD_D);
    px(c, m + 2, 186, 7, 4, franja);
    px(c, x + w - 20, 202, 10, 6, MAD_L);
  }

  function ramada(c) {
    var i, x;
    // postes traseros y delanteros
    [30, 106].forEach(function (p) { px(c, p, 158, 3, 66, MAD_D); });
    [22, 114].forEach(function (p) { px(c, p, 158, 4, 72, MAD); px(c, p, 158, 1, 72, MAD_L); });
    px(c, 20, 162, 100, 3, MAD_L);
    px(c, 20, 165, 100, 1, MAD_D);
    u.linea(c, 26, 176, 40, 163, MAD, 2);
    u.linea(c, 112, 176, 98, 163, MAD, 2);
    // techo de hoja seca
    u.trapecio(c, 36, 66, 143, 16, 106, 162, '#7a6238');
    for (i = 0; i < 150; i++) {
      var yy = 145 + (u.hash01(i * 3) * 15 | 0);
      var mitad = 33 + (yy - 143) * 1.05;
      x = 69 + ((u.hash01(i * 5) - .5) * 2 * mitad | 0);
      px(c, x, yy, 2, 4, i % 3 === 0 ? '#9a7e48' : i % 3 === 1 ? '#5e4a2a' : '#86703e');
    }
    for (x = 16; x < 122; x += 4) px(c, x, 161, 2, 3 + (u.hash01(x) * 5 | 0), '#6a542e');
    px(c, 36, 142, 66, 3, MAD);
  }

  function tabla(c, x, alto, col, raya) {
    for (var i = 0; i < alto; i++) {
      var f = i / alto;
      var w = f < .25 ? Math.round(2 + f * 16) : f > .85 ? 4 : 6;
      px(c, x + 3 - (w >> 1), 228 - alto + i, w, 1, col);
      px(c, x + 3, 228 - alto + i, 1, 1, raya);
    }
    px(c, x - 1, 227, 8, 3, '#6a5238');
  }

  function construir(far, mid, near) {
    u.cielo(far, u.FAR_W, 0, 140, ['#1f4f7a', '#2f6788', '#3f7f96', '#8a7686', '#d9786a', '#f39a5c', '#ffb868', '#ffd27a']);
    u.nube(far, 46, 46, 104, 13, '#d9786a', '#8a5a78', '#3f4a70');
    u.nube(far, 196, 72, 76, 11, '#f39a5c', '#b86a6a', '#6a5274');
    u.nube(far, 342, 36, 92, 12, '#c8727a', '#7a5878', '#35507a');
    u.nube(far, 84, 100, 66, 11, '#ffc070', '#e0805e', '#a86468');
    // sol grande con cortes horizontales
    for (var sy = -24; sy <= 22; sy++) {
      if (sy > 2 && sy % 5 === 0) continue;
      if (sy > 13 && sy % 5 === 4) continue;
      var m = Math.round(Math.sqrt(24 * 24 - sy * sy));
      px(far, 300 - m, 118 + sy, m * 2, 1, sy < -8 ? '#fff0b0' : sy < 9 ? '#ffc85e' : '#f08a4c');
    }
    // mar en bandas
    u.cielo(far, u.FAR_W, 140, 215, ['#1c5570', '#23647c', '#2a7486', '#39848e', '#4a9494']);
    px(far, 0, 139, u.FAR_W, 2, '#e8a070');
    var i;
    for (i = 0; i < 160; i++) {
      var oy = 143 + (u.hash01(i * 3) * 68 | 0);
      px(far, u.hash01(i * 7) * 540 | 0, oy, 3 + (oy - 140) / 8, 1, i % 2 ? '#14465e' : '#5aa0a0');
    }
    // reflejo vertical del sol
    for (var ry = 142; ry < 214; ry += 3) {
      var an = 24 - (ry - 142) * .18 + u.hash01(ry) * 16;
      px(far, Math.round(300 - an / 2 + (u.hash01(ry * 5) - .5) * 10), ry, an, 1, ry < 170 ? '#ffc85e' : '#f08a4c');
    }
    // punta con acantilado ocre
    for (var x = 400; x < 544; x++) {
      var f = Math.min(1, (x - 400) / 52);
      var top = Math.round(145 - f * 41 + (f >= 1 ? u.hash01((x >> 3) * 9) * 5 : u.hash01(x >> 2) * 3));
      if (x >= 444 && x <= 466) top = 104;
      px(far, x, top, 1, 147 - top, '#7a5a44');
      px(far, x, top, 1, 3, '#a07c54');
      if ((x >> 2) % 4 === 0) px(far, x, top + 6, 1, 141 - top, '#5c4436');
      if (top < 126) px(far, x, 128 + (x & 8 ? 1 : 0), 1, 2, '#96704e');
    }
    px(far, 398, 146, 146, 2, '#e8c8a0');
    // faro genérico blanco y liso
    u.trapecio(far, 449, 7, 74, 447, 11, 104, '#d8d0c4');
    px(far, 454, 74, 3, 30, '#a89c98');
    px(far, 446, 73, 13, 2, '#8a7c78');
    px(far, 449, 68, 7, 5, '#ffd884');
    px(far, 449, 68, 1, 5, '#6a5a5a'); px(far, 455, 68, 1, 5, '#6a5a5a');
    u.trapecio(far, 452, 1, 64, 448, 9, 68, '#a8503e');
    // arena
    px(far, 0, 213, u.FAR_W, 57, '#8a6e4c');
    px(far, 0, 213, u.FAR_W, 2, '#d8bc90');

    // MID: orilla
    for (var ox = 0; ox < u.MID_W; ox += 4) {
      var yo = 207 + Math.round(Math.sin(ox * .034) * 2 + Math.sin(ox * .011) * 1);
      px(mid, ox, yo, 4, u.SUELO_VY - yo, '#8a6e4c');
      px(mid, ox, yo, 4, 2, '#e4d0ac');
      px(mid, ox, yo + 2, 4, 6, '#765c44');
    }
    for (i = 0; i < 220; i++) {
      px(mid, u.hash01(i * 11) * 606 | 0, 217 + (u.hash01(i * 13) * 17 | 0), 2 + (i % 3), 1, i % 2 ? '#7d6344' : '#9a7c56');
    }
    // palmeras
    u.palmera(mid, 128, 226, 140, 16, '#4a3626', '#7a5838', HOJA, HOJA_L);
    u.palmera(mid, 505, 226, 128, -14, '#4a3626', '#7a5838', HOJA, HOJA_L);
    u.palmera(mid, 560, 230, 150, 6, '#4a3626', '#7a5838', HOJA, HOJA_L);
    [[144, 87], [492, 99], [566, 77]].forEach(function (cc) {
      u.elipse(mid, cc[0] - 3, cc[1], 2, 3, '#5a3c1e');
      u.elipse(mid, cc[0] + 3, cc[1] + 1, 2, 3, '#6e4c24');
    });

    bote(mid, 150, 66, '#4e6470', '#8a4438');
    bote(mid, 330, 56, '#7a4a3a', '#b0986a');
    bote(mid, 420, 51, '#4a6252', '#a8763e');
    ramada(mid);
    tabla(mid, 92, 50, '#3f7480', '#d8c498');
    tabla(mid, 102, 56, '#b0623e', '#e0c890');
    tabla(mid, 112, 46, '#8a8a5a', '#46311f');
    // cerca baja de palos
    for (var cx = 480; cx <= 600; cx += 10) {
      var h = 14 + (u.hash01(cx) * 6 | 0);
      px(mid, cx, 232 - h, 3, h, MAD);
      px(mid, cx, 232 - h, 1, h, MAD_L);
    }
    u.linea(mid, 480, 222, 540, 224, MAD_L, 2);
    u.linea(mid, 540, 224, 602, 221, MAD_L, 2);

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#8a6e4c', alt: '#7d6344', linea: '#836849', borde: '#9a7c56', luz: '#9a7c56',
      estilo: 'totora', filas: 7, pasoX: 36, semilla: 63
    });
    // huellas
    for (i = 0; i < 14; i++) {
      var hx = 190 + i * 24, hy = 248 + (i % 2) * 5 + Math.round(Math.sin(i * .7) * 3);
      px(near, hx, hy, 6, 3, '#6c543c');
      px(near, hx + 7, hy, 3, 2, '#6c543c');
      px(near, hx, hy + 3, 7, 1, '#a48660');
    }
    // conchas
    for (i = 0; i < 24; i++) {
      var sx = i % 2 ? 6 + (u.hash01(i * 17) * 130 | 0) : 580 + (u.hash01(i * 19) * 132 | 0);
      var yy = 242 + (u.hash01(i * 23) * 25 | 0);
      px(near, sx, yy, 4, 2, i % 3 ? '#c8a890' : '#b87c68');
      px(near, sx + 1, yy - 1, 2, 1, '#e0c8a8');
    }
    // algas en los extremos
    [[22, 256], [70, 244], [640, 250], [696, 261]].forEach(function (a, k) {
      for (var j = 0; j < 26; j++) {
        px(near, a[0] + (u.hash01(k * 50 + j) * 30 | 0) - 15, a[1] + (u.hash01(k * 90 + j) * 7 | 0) - 3, 5, 2, j % 2 ? HOJA : '#4a4a28');
      }
    });
  }

  function lejos(ctx, t, cam, inten, x) {
    var i, k;
    // reflejo del sol titilando
    var sx = x.far + 600;
    for (i = 0; i < 22; i++) {
      var s = Math.sin(t * .09 + i * 2.7);
      if (s < 0) continue;
      var y = 284 + i * 6;
      var w = Math.round(10 + s * 26 + i * .8);
      ctx.fillStyle = 'rgba(255,226,140,' + (.25 + s * .4).toFixed(2) + ')';
      ctx.fillRect(Math.round(sx - w / 2 + Math.sin(t * .04 + i * 1.3) * 14), y, w, 2);
    }
    // olas con espuma que avanzan y se retiran
    for (k = 0; k < 3; k++) {
      var fase = (t * .0042 + k / 3) % 1;
      var oy = 326 + fase * 80;
      var alfa = Math.sin(fase * Math.PI) * .72;
      for (i = 0; i < 18; i++) {
        var ox = i * 64 + u.hash01(i * 7 + k * 31) * 30 - 20;
        var yy = Math.round(oy + Math.sin(i * .9 + k * 2 + t * .02) * 4);
        var an = Math.round(20 + u.hash01(i + k * 40) * 34);
        ctx.fillStyle = 'rgba(232,226,210,' + alfa.toFixed(2) + ')';
        ctx.fillRect(Math.round(ox), yy, an, 3);
        ctx.fillStyle = 'rgba(20,62,84,' + (alfa * .7).toFixed(2) + ')';
        ctx.fillRect(Math.round(ox), yy + 3, an, 3);
      }
    }
    // lengua de agua en la orilla
    var marea = Math.round(Math.sin(t * .026) * 7);
    ctx.fillStyle = 'rgba(236,226,206,.6)';
    ctx.fillRect(0, 408 + marea, 960, 3);
    ctx.fillStyle = 'rgba(74,148,148,.5)';
    ctx.fillRect(0, 411 + marea, 960, 10);
    // destello del faro
    var f = Math.sin(t * .035);
    if (f > 0) {
      ctx.fillStyle = 'rgba(255,230,150,' + (f * .35).toFixed(2) + ')';
      ctx.fillRect(x.far + 892, 132, 24, 18);
    }
  }

  function animar(ctx, t, cam, inten, x) {
    var i;
    // pelícanos en fila
    var vuelo = (t * .8) % 1600 - 260;
    for (i = 0; i < 5; i++) {
      var px0 = Math.round(vuelo - i * 46);
      var py0 = Math.round(128 + i * 6 + Math.sin(t * .045 - i * .7) * 9);
      var ala = Math.sin(t * .11 - i * .8);
      var dy = ala > .35 ? -6 : ala < -.35 ? 4 : -1;
      ctx.fillStyle = 'rgba(40,24,36,.85)';
      ctx.fillRect(px0, py0, 14, 5);       // cuerpo
      ctx.fillRect(px0 + 12, py0 - 3, 6, 5); // cabeza
      ctx.fillRect(px0 + 17, py0, 9, 3);     // pico
      ctx.fillRect(px0 - 4, py0 + 1, 4, 3);
      ctx.fillRect(px0 + 2, py0 + dy, 8, 3);
      ctx.fillRect(px0 - 4, py0 + dy * 2, 8, 3);
    }
    // hamaca meciéndose entre los postes de la ramada
    var x0 = x.mid + 52, x1 = x.mid + 228;
    var vaiven = Math.sin(t * .035);
    var n = 22;
    for (i = 0; i <= n; i++) {
      var f = i / n;
      var curva = Math.sin(f * Math.PI);
      var hx = Math.round(x0 + (x1 - x0) * f + vaiven * 9 * curva);
      var hy = Math.round(376 + curva * (44 - Math.abs(vaiven) * 5));
      var tela = f > .18 && f < .82;
      ctx.fillStyle = tela ? (i % 3 === 0 ? '#c8a468' : '#9a4a3e') : '#2a1c14';
      ctx.fillRect(hx - 4, hy, 9, tela ? Math.round(5 + curva * 7) : 2);
      if (tela && i % 2 === 0) {
        ctx.fillStyle = '#c8a468';
        ctx.fillRect(hx - 1, hy + Math.round(5 + curva * 7), 2, 4);
      }
    }
  }

  function frente(ctx, t) {
    // granos de arena que lleva la brisa
    ctx.fillStyle = 'rgba(232,200,150,.4)';
    for (var i = 0; i < 14; i++) {
      var dx = Math.round((u.hash01(i * 37) * 1040 + t * (1.4 + (i % 3) * .5)) % 1040 - 40);
      ctx.fillRect(dx, 506 + (u.hash01(i * 39) * 26 | 0), 4, 2);
    }
    ctx.fillStyle = 'rgba(48,30,30,.26)';
    ctx.fillRect(0, 530, 960, 10);
  }

  BL.escenarios.registrar('piura', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#1c1a2a', alfa: .2 } });
})();
