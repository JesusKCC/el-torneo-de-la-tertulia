// Sede Arequipa: Plaza de Armas, Catedral de sillar y volcán Misti (ver DISENO_SEDES.md)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var SILLAR = ['#8f8a94', '#757080', '#5c5868'];
  var VANO = '#2a2838';
  // La torre derecha va en 458 para que la cima del Misti quede libre con cam 440
  var TORRES = [150, 458];
  var PIL_X = 305;

  function misti(c) {
    var cx = 372, y0 = 40, y1 = 170;
    for (var y = y0; y < y1; y++) {
      var p = (y - y0) / (y1 - y0), k = Math.pow(p, 1.25);
      var xl = Math.round(cx - (8 + k * 134)), xr = Math.round(cx + (8 + k * 140));
      var eje = Math.round(cx + 2 + p * 16 + Math.sin(y * .21) * 3);
      px(c, xl, y, eje - xl, 1, '#7f7688');
      px(c, eje, y, xr - eje, 1, '#5a546c');
      // quebradas
      if (y > 70) {
        px(c, Math.round(cx - (xr - cx) * .46), y, 3, 1, '#6d6479');
        px(c, Math.round(cx - (xr - cx) * .14 + Math.sin(y * .3) * 2), y, 2, 1, '#8d8494');
        px(c, Math.round(cx + (xr - cx) * .42), y, 4, 1, '#46425a');
        px(c, Math.round(cx + (xr - cx) * .68), y, 3, 1, '#46425a');
      }
      // nieve solo en la cumbre, con borde irregular
      if (y < 56) {
        px(c, xl + 1, y, eje - xl, 1, '#f2f6fb');
        px(c, eje, y, xr - eje - 1, 1, '#bccadf');
      }
    }
    // lenguas de nieve
    var L = [[-16, 9, 5], [-8, 6, 3], [-1, 13, 4], [8, 7, 3], [15, 11, 3], [-23, 4, 3], [22, 5, 3]];
    for (var i = 0; i < L.length; i++) {
      var col = L[i][0] < 8 ? '#f2f6fb' : '#bccadf';
      for (var j = 0; j < L[i][1]; j++) {
        var w = Math.max(1, L[i][2] - ((j * L[i][2] / L[i][1]) | 0));
        px(c, cx + L[i][0] + Math.round(L[i][0] * j * .05), 56 + j, w, 1, col);
      }
    }
    px(c, cx - 3, 40, 7, 1, '#bccadf');
  }

  function chachani(c) {
    var pts = [[0, 122], [24, 104], [40, 110], [62, 86], [76, 96], [90, 90], [108, 84], [122, 100], [140, 92], [158, 100], [180, 122], [210, 142], [240, 170]];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], sube = b[1] < a[1];
      for (var x = a[0]; x < b[0]; x++) {
        var y = Math.round(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]));
        px(c, x, y, 1, 170 - y, sube ? '#7f7688' : '#5a546c');
        if (y < 112) px(c, x, y, 1, Math.min(112 - y, 3 + ((x * 7) % 9)), sube ? '#f2f6fb' : '#bccadf');
      }
    }
  }

  function torre(c, x) {
    var cx = x + 17;
    // fuste y campanario
    px(c, x, 62, 34, 66, '#ded8cf');
    px(c, x + 27, 62, 7, 66, '#c4bdb6');
    px(c, x - 2, 90, 38, 3, '#ded8cf');
    px(c, x - 2, 93, 38, 2, '#8f8a94');
    u.vano(c, x + 5, 68, 10, 89, VANO, '#c4bdb6');
    u.vano(c, x + 19, 68, 10, 89, VANO, '#c4bdb6');
    u.vano(c, x + 11, 99, 12, 118, VANO, '#c4bdb6');
    px(c, x + 2, 62, 2, 58, '#c4bdb6');
    px(c, x + 31, 62, 2, 58, '#8f8a94');
    // aguja escalonada
    px(c, x - 2, 59, 38, 3, '#ded8cf');
    px(c, x + 3, 54, 28, 5, '#c4bdb6');
    px(c, x + 6, 50, 22, 4, '#ded8cf');
    u.trapecio(c, cx - 8, 17, 43, cx - 10, 21, 50, '#c4bdb6');
    u.trapecio(c, cx - 2, 5, 40, cx - 6, 13, 45, '#ded8cf');
    px(c, x, 56, 3, 3, '#ded8cf'); px(c, x + 31, 56, 3, 3, '#ded8cf');
    px(c, cx, 36, 1, 4, VANO); px(c, cx - 1, 37, 3, 1, VANO);
  }

  function portales(c, x0) {
    px(c, x0, 130, 66, 105, SILLAR[1]);
    px(c, x0, 126, 66, 5, '#8f8a94');
    px(c, x0, 131, 66, 2, SILLAR[2]);
    for (var i = 0; i < 3; i++) {
      var x = x0 + 2 + i * 21;
      u.vano(c, x, 140, 20 - 2, 170, VANO, SILLAR[0]);
      u.vano(c, x, 186, 20 - 2, 235, VANO, SILLAR[0]);
      // baranda del segundo piso
      px(c, x, 162, 18, 1, SILLAR[0]);
      for (var b = x + 2; b < x + 18; b += 4) px(c, b, 162, 1, 8, SILLAR[0]);
    }
    px(c, x0, 174, 66, 4, SILLAR[0]);
    px(c, x0, 178, 66, 2, SILLAR[2]);
  }

  function construir(far, mid, near) {
    u.cielo(far, u.FAR_W, 0, 170, ['#17509c', '#2f74bd', '#5b9ad2', '#a3cbe6', '#dbe6ec']);
    px(far, 0, 170, u.FAR_W, u.VH - 170, '#5a546c');
    chachani(far);
    misti(far);
    u.cordillera(far, u.FAR_W, 190, 23, 24, 34, '#6d6479', '#5a546c', '#46425a', null);

    // Catedral: cuerpo largo y bajo de sillar
    u.muro(mid, 70, 128, 470, 107, { tonos: ['#8f8a94', '#888391', '#85808a'], junta: SILLAR[1], alto: 7, ancho: 13, semilla: 31 });
    // balaustrada clara y cornisa
    px(mid, 66, 119, 478, 3, '#ded8cf');
    for (var b = 70; b < 540; b += 6) px(mid, b, 122, 3, 5, '#c4bdb6');
    px(mid, 66, 127, 478, 3, '#ded8cf');
    px(mid, 70, 130, 470, 3, SILLAR[2]);
    // pilastras cada 34
    for (var p = 70; p < 540; p += 34) {
      px(mid, p, 133, 7, 102, SILLAR[0]);
      px(mid, p, 133, 1, 102, '#a39da6');
      px(mid, p + 6, 133, 1, 102, SILLAR[2]);
      px(mid, p - 1, 137, 9, 3, '#a39da6');
      px(mid, p - 1, 226, 9, 9, SILLAR[2]);
      px(mid, p + 2, 114, 3, 5, '#ded8cf');
    }
    px(mid, 70, 180, 470, 3, SILLAR[2]);
    px(mid, 70, 178, 470, 2, '#a39da6');
    // ventanas altas entre pilastras
    for (var v = 82; v < 530; v += 34) u.vano(mid, v, 148, 16, 172, VANO, SILLAR[0]);
    // tres portadas
    var portadas = [[104, 26, 194], [291, 28, 184], [478, 26, 194]];
    for (var i = 0; i < 3; i++) {
      var q = portadas[i];
      px(mid, q[0] - 12, q[2] - 8, q[1] + 24, 243 - q[2] - 8, SILLAR[0]);
      u.trapecio(mid, q[0] + q[1] / 2 - 2, 4, q[2] - 22, q[0] - 14, q[1] + 28, q[2] - 8, SILLAR[0]);
      px(mid, q[0] - 14, q[2] - 9, q[1] + 28, 2, '#a39da6');
      px(mid, q[0] - 9, q[2], 3, 235 - q[2], '#a39da6');
      px(mid, q[0] + q[1] + 6, q[2], 3, 235 - q[2], '#a39da6');
      u.vano(mid, q[0], q[2], q[1], 235, VANO, '#a39da6');
      px(mid, q[0] + q[1] / 2, q[2] + 8, 1, 227 - q[2], '#1c1a28');
    }
    torre(mid, TORRES[0]);
    torre(mid, TORRES[1]);
    portales(mid, 0);
    portales(mid, 544);

    // palmeras y faroles
    u.palmera(mid, 112, 235, 110, 8, '#4a3a34', '#6a5448', '#1f3a2c', '#35603e');
    u.palmera(mid, 498, 235, 110, -8, '#4a3a34', '#6a5448', '#1f3a2c', '#35603e');
    u.farol(mid, 200, 168, 235, '#24222e', '#c9b98a', '#c9b98a');
    u.farol(mid, 410, 168, 235, '#24222e', '#c9b98a', '#c9b98a');

    // pileta de tres tazas
    var x = PIL_X;
    u.elipse(mid, x, 231, 38, 4, '#4c4858');
    px(mid, x - 38, 222, 77, 9, '#757080');
    px(mid, x - 40, 220, 81, 3, '#8f8a94');
    px(mid, x - 34, 223, 69, 2, '#3f6276');
    px(mid, x - 4, 184, 9, 38, '#5c5868');
    var tazas = [[212, 26], [199, 17], [188, 10]];
    for (var z = 0; z < 3; z++) {
      var ty = tazas[z][0], r = tazas[z][1];
      u.trapecio(mid, x - r, r * 2 + 1, ty, x - (r >> 1), r + 1, ty + 5, '#757080');
      px(mid, x - r - 1, ty - 1, r * 2 + 3, 2, '#8f8a94');
      px(mid, x - r + 2, ty, r * 2 - 3, 1, '#4f7d94');
    }
    // figurita del duende trompetero
    px(mid, x - 2, 181, 4, 7, '#34443c'); px(mid, x - 1, 178, 3, 3, '#4a6054');
    px(mid, x + 2, 179, 5, 1, '#7c6c40'); px(mid, x + 6, 178, 2, 3, '#7c6c40');

    // jardineras con geranios
    var mac = [86, 232, 262, 348, 378, 524];
    for (var m = 0; m < mac.length; m++) {
      px(mid, mac[m] - 9, 227, 18, 8, '#6a4438');
      u.follaje(mid, mac[m], 222, 11, 6, 70 + m, '#1f3428', '#31503a', '#b0404a');
      px(mid, mac[m] - 5, 218, 3, 2, '#b0404a'); px(mid, mac[m] + 3, 220, 3, 2, '#b0404a');
    }

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#6a6572', alt: '#4c4858', linea: '#322f3d', borde: '#8f8a94', luz: '#757080',
      estilo: 'sillar', filas: 7, pasoX: 30, semilla: 505
    });
  }

  function lejos(ctx, t, cam, inten, x) {
    // nube lenticular que roza la cumbre
    var cx = x.far + 744 + Math.round(Math.sin(t * .004) * 90), cy = 90 + Math.round(Math.sin(t * .011) * 3);
    ctx.fillStyle = 'rgba(242,246,251,.55)';
    ctx.fillRect(cx - 26, cy - 6, 56, 4);
    ctx.fillRect(cx - 48, cy - 2, 100, 6);
    ctx.fillStyle = 'rgba(188,202,223,.55)';
    ctx.fillRect(cx - 34, cy + 4, 74, 4);
    // nubecitas altas a la deriva
    for (var i = 0; i < 3; i++) {
      var nx = x.far + Math.round((t * (.09 + i * .03) + i * 390) % 1200) - 80;
      ctx.fillStyle = 'rgba(242,246,251,.4)';
      ctx.fillRect(nx, 116 + i * 22, 46, 4);
      ctx.fillRect(nx + 10, 112 + i * 22, 22, 4);
    }
  }

  function animar(ctx, t, cam, inten, x) {
    var i, mx = x.mid + PIL_X * 2;
    // agua de la pileta: chorro y arcos
    ctx.fillStyle = 'rgba(190,226,242,.65)';
    ctx.fillRect(mx - 1, 346 - Math.round(Math.abs(Math.sin(t * .09)) * 5), 4, 12);
    for (i = 0; i < 24; i++) {
      var f = (t * .016 + i / 24 * 3) % 1, lado = i & 1 ? 1 : -1, niv = i % 3;
      var dx = lado * (8 + niv * 14 + f * 18), y = 372 + niv * 24 - Math.sin(f * Math.PI) * 14 + f * f * 22;
      ctx.fillRect(Math.round(mx + dx), Math.round(y), 2, 4);
    }
    // campanas que oscilan cada 600 cuadros
    var k = t % 600, sw = k < 180 ? Math.round(Math.sin(k * .14) * 5 * (1 - k / 180)) : 0;
    for (i = 0; i < 2; i++) {
      var bx = x.mid + (TORRES[i] + 17) * 2;
      ctx.fillStyle = '#8a6c36';
      ctx.fillRect(bx - 3 + (sw >> 1), 204, 8, 6);
      ctx.fillRect(bx - 5 + sw, 210, 12, 8);
      ctx.fillStyle = '#b09250';
      ctx.fillRect(bx - 7 + sw, 218, 16, 2);
    }
    // palomas que alzan vuelo desde la plaza
    for (i = 0; i < 7; i++) {
      var p = (t + i * 9) % 720, casa = x.mid + 440 + i * 46, ala;
      if (p < 420) {
        var pic = Math.sin(t * .1 + i * 3) > .5 ? 2 : 0;
        ctx.fillStyle = '#bfc3d0';
        ctx.fillRect(casa, 462, 8, 4);
        ctx.fillRect(casa + (i & 1 ? 6 : -2), 458 + pic, 4, 4);
      } else {
        var q = (p - 420) / 300;
        var px_ = casa + (i & 1 ? 1 : -1) * q * (180 + i * 20), py = 462 - Math.sin(q * Math.PI) * (250 + i * 14);
        ala = Math.sin(t * .45 + i) > 0 ? -4 : 2;
        ctx.fillStyle = 'rgba(206,210,224,.7)';
        ctx.fillRect(Math.round(px_), Math.round(py), 6, 4);
        ctx.fillRect(Math.round(px_) - 4, Math.round(py) + ala, 4, 2);
        ctx.fillRect(Math.round(px_) + 6, Math.round(py) + ala, 4, 2);
      }
    }
    // pétalos de geranio en la brisa
    ctx.fillStyle = 'rgba(206,74,86,.65)';
    for (i = 0; i < 10; i++) {
      var gx = (u.hash01(i * 11) * 1000 + t * (.6 + (i % 3) * .25)) % 1000 - 20;
      var gy = 250 + (u.hash01(i * 29) * 190 + t * .35) % 210 + Math.sin(t * .06 + i) * 6;
      ctx.fillRect(Math.round(gx), Math.round(gy), 4, 2);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    ctx.globalAlpha = .34;
    ctx.fillStyle = '#1a182c';
    ctx.fillRect(0, 528, 960, 12);
    ctx.globalAlpha = .55;
    ctx.fillStyle = '#b0404a';
    for (var i = 0; i < 6; i++) {
      var gx = (i * 223 + t * 1.1) % 980 - 10;
      ctx.fillRect(Math.round(gx), 508 + (i * 19) % 22 + Math.round(Math.sin(t * .08 + i) * 4), 6, 2);
    }
  }

  BL.escenarios.registrar('arequipa', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#1a182c', alfa: .28 } });
})();
