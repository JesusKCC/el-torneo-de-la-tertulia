// Sede Iquitos: Malecón Tarapacá, ex Hotel Palace, río y casas de Belén (ver DISENO_SEDES.md)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var HIERRO = '#1c2428', LUZ = '#ffd98a';
  var AZ = ['#2f5f8c', '#b8b89a', '#a88436'];
  var FAROLES = [300, 400, 500];

  function casaBelen(c, x, y, w, h, i) {
    var base = y + h, k;
    // pilotes o balsa de troncos y su reflejo
    for (k = x + 2; k < x + w; k += 8) px(c, k, base, 2, 8, '#2a2028');
    px(c, x - 2, base + 7, w + 4, 3, '#3a2a28');
    px(c, x, base, w, 2, '#2a2028');
    px(c, x, y, w, h, ['#4a3a3c', '#3c4248', '#54403a'][i % 3]);
    for (k = x + 3; k < x + w; k += 4) px(c, k, y, 1, h, '#2e262c');
    if (i % 2) {
      u.trapecio(c, x + 4, w - 8, y - 8, x - 3, w + 6, y, '#35404c');
      px(c, x - 3, y - 1, w + 6, 1, '#5a6470');
    } else {
      u.trapecio(c, x + (w >> 1) - 2, 4, y - 11, x - 4, w + 8, y, '#4c3a28');
      for (k = x - 1; k < x + w + 1; k += 3) px(c, k, y - 2, 1, 3, '#2e241c');
    }
    for (k = x + 4; k < x + w - 6; k += 11) {
      px(c, k, y + 4, 5, 6, (k + i) % 3 ? LUZ : '#241c24');
      px(c, k + 2, y + 4, 1, 6, '#3a2a28');
      if ((k + i) % 3) {
        px(c, k + 1, base + 13, 3, 6, '#b07c50');
        px(c, k, base + 24, 5, 1, '#8c6448');
        px(c, k + 1, base + 34, 3, 1, '#8c6448');
      }
    }
  }

  function azulejos(c, x0, w, y) {
    for (var x = x0; x < x0 + w; x += 4) {
      for (var f = 0; f < 2; f++) {
        var col = AZ[((x >> 2) + f) % 2 ? 0 : (((x >> 2) % 4) < 2 ? 1 : 2)];
        px(c, x, y + f * 4, 4, 4, col);
        px(c, x + 1, y + f * 4 + 1, 2, 2, col === AZ[0] ? AZ[1] : AZ[0]);
      }
    }
  }

  function balcon(c, x0, w, y) {
    px(c, x0, y, w, 4, '#8f9a86');
    px(c, x0, y + 4, w, 2, '#2e403c');
    px(c, x0, y - 12, w, 2, HIERRO);
    for (var x = x0 + 1; x < x0 + w; x += 5) {
      px(c, x, y - 10, 1, 10, HIERRO);
      px(c, x + 2, y - 7, 1, 4, HIERRO);
      px(c, x + 1, y - 8, 1, 1, HIERRO); px(c, x + 3, y - 8, 1, 1, HIERRO);
      px(c, x + 1, y - 3, 1, 1, HIERRO); px(c, x + 3, y - 3, 1, 1, HIERRO);
    }
  }

  function arco(c, x, yTop, w, yBase, encendido) {
    u.vano(c, x, yTop, w, yBase, encendido ? '#b88c50' : '#1e2a30', '#8f9a86');
    px(c, x + (w >> 1), yTop + 2, 1, yBase - yTop - 2, '#3a2c28');
    px(c, x, yTop + (w >> 1), w, 1, '#3a2c28');
    px(c, x + (w >> 1) - 1, yTop - 4, 3, 4, AZ[2]);
  }

  function hotel(c) {
    var x, i;
    // cuerpo recto
    px(c, 0, 70, 215, 165, '#5f7f74');
    // esquina redondeada: tonos por columnas para dar volumen
    for (x = 215; x < 266; x++) {
      var f = (x - 215) / 50;
      var top = 70 + (x > 254 ? Math.round((x - 254) * (x - 254) / 24) : 0);
      px(c, x, top, 1, 235 - top, f < .42 ? '#6e8d80' : f < .74 ? '#5f7f74' : '#4c675f');
    }
    // pretil y cornisa (tono claro solo arriba)
    px(c, 0, 66, 260, 6, '#8f9a86');
    px(c, 0, 72, 263, 3, '#4c675f');
    for (x = 4; x < 258; x += 8) px(c, x, 60, 3, 6, '#8f9a86');
    px(c, 0, 58, 258, 2, '#8f9a86');
    // franjas de azulejo entre pisos
    azulejos(c, 0, 264, 119);
    azulejos(c, 0, 264, 176);
    // pilastras
    for (x = 0; x <= 210; x += 42) {
      px(c, x, 75, 6, 160, '#4c675f');
      px(c, x, 75, 1, 160, '#8f9a86');
    }
    // vanos de arco: dos pisos altos y planta baja
    for (i = 0; i < 5; i++) {
      x = 14 + i * 42;
      arco(c, x, 84, 20, 116, i === 1 || i === 3);
      arco(c, x, 138, 20, 170, i === 0 || i === 4);
      arco(c, x - 2, 192, 24, 235, i === 2);
    }
    arco(c, 221, 84, 16, 116, true);
    arco(c, 242, 84, 13, 116, false);
    arco(c, 221, 138, 16, 170, false);
    arco(c, 242, 138, 13, 170, true);
    arco(c, 222, 192, 26, 235, true);
    balcon(c, 0, 267, 115);
    balcon(c, 0, 267, 171);
    // ménsulas de los balcones
    for (x = 4; x < 264; x += 21) {
      px(c, x, 121, 2, 5, HIERRO); px(c, x, 177, 2, 5, HIERRO);
    }
    // cupulín sobre la esquina
    px(c, 224, 56, 34, 12, '#8f9a86');
    for (x = 227; x < 256; x += 9) u.vano(c, x, 58, 5, 66, '#1e2a30');
    px(c, 222, 54, 38, 3, '#8f9a86');
    for (i = 0; i < 9; i++) {
      var r = Math.round(17 * Math.sqrt(Math.max(0, 1 - (8 - i) * (8 - i) / 90)));
      px(c, 241 - r, 46 + i, r * 2, 1, '#2f5f8c');
      px(c, 241 - r + 2, 46 + i, 3, 1, '#6c94b4');
    }
    px(c, 238, 43, 6, 4, '#8f9a86');
    px(c, 240, 40, 2, 4, AZ[2]);
  }

  function globo(c, x) {
    px(c, x - 3, 231, 7, 4, HIERRO);
    px(c, x - 1, 136, 3, 96, HIERRO);
    px(c, x - 3, 198, 7, 2, HIERRO);
    px(c, x - 3, 136, 7, 2, HIERRO);
    u.elipse(c, x, 130, 5, 5, LUZ);
    px(c, x - 2, 127, 3, 2, '#fff0c8');
    px(c, x - 2, 123, 5, 2, HIERRO); px(c, x, 121, 1, 2, HIERRO);
  }

  function construir(far, mid, near) {
    u.cielo(far, u.FAR_W, 0, 140, ['#141a3c', '#2a2c5a', '#5a3f66', '#b0604e', '#e59a58']);
    u.nube(far, 18, 30, 140, 28, '#3c3a60', '#2e2c52', '#20203e');
    u.nube(far, 190, 56, 110, 22, '#54446a', '#3e345a', '#2c2848');
    u.nube(far, 330, 20, 170, 30, '#3c3a60', '#2e2c52', '#20203e');
    u.nube(far, 420, 76, 96, 16, '#8c5a6c', '#6c4866', '#4c385a');
    u.nube(far, 90, 92, 86, 13, '#8c5a6c', '#6c4866', '#4c385a');
    // banda de selva
    px(far, 0, 140, u.FAR_W, 12, '#14281f');
    for (var s = 0; s < 60; s++) {
      var sx = s * 9 + ((u.hash01(s) * 6) | 0), ry = 5 + ((u.hash01(s * 3 + 1) * 8) | 0);
      u.follaje(far, sx, 142 - (ry >> 1), 9, ry, 800 + s, '#14281f', '#1f3b2a', '#2d5236');
    }
    var palmas = [48, 152, 262, 318, 506];
    for (var p = 0; p < palmas.length; p++) u.palmera(far, palmas[p], 146, 24 + (p % 3) * 4, p % 2 ? 4 : -4, '#14281f', '#1f3b2a', '#14281f', '#2d5236');
    // río
    u.cielo(far, u.FAR_W, 150, 235, ['#6e564f', '#544858', '#3f3a4c']);
    px(far, 0, 235, u.FAR_W, u.VH - 235, '#3f3a4c');
    px(far, 0, 150, u.FAR_W, 2, '#14281f');
    for (var r = 0; r < 150; r++) {
      var rx = (u.hash01(r * 7 + 2) * u.FAR_W) | 0, rr = 154 + ((u.hash01(r * 11 + 5) * 78) | 0);
      px(far, rx, rr, 4 + (r % 9), 1, r % 4 === 0 ? '#b0604e' : r % 4 === 1 ? '#8c6458' : '#353246');
    }
    // barrio de Belén: casas flotantes y palafitos
    var casas = [[332, 152, 34, 18], [372, 148, 28, 20], [406, 154, 36, 17], [450, 147, 30, 21], [488, 153, 40, 18]];
    for (var i = 0; i < casas.length; i++) casaBelen(far, casas[i][0], casas[i][1], casas[i][2], casas[i][3], i);

    // Malecón: palmeras detrás de la balaustrada
    u.palmera(mid, 455, 235, 108, 10, '#2c2420', '#4a3a30', '#14281f', '#2d5236');
    u.palmera(mid, 575, 235, 122, -12, '#2c2420', '#4a3a30', '#14281f', '#2d5236');
    hotel(mid);
    // balaustrada
    px(mid, 265, 198, 345, 5, '#8f9a86');
    px(mid, 265, 203, 345, 2, '#4c675f');
    for (var b = 270; b < 610; b += 8) {
      px(mid, b + 1, 205, 2, 6, '#5f7f74');
      px(mid, b, 211, 4, 10, '#5f7f74');
      px(mid, b, 211, 1, 10, '#8f9a86');
      px(mid, b + 1, 221, 2, 5, '#4c675f');
    }
    px(mid, 265, 226, 345, 9, '#4c675f');
    px(mid, 265, 226, 345, 1, '#8f9a86');
    for (var q = 266; q < 610; q += 58) {
      px(mid, q, 196, 10, 39, '#5f7f74');
      px(mid, q - 1, 193, 12, 4, '#8f9a86');
      px(mid, q + 8, 197, 2, 38, '#2e403c');
    }
    for (var f = 0; f < FAROLES.length; f++) globo(mid, FAROLES[f]);
    // banca
    px(mid, 345, 212, 38, 4, '#6a4a34'); px(mid, 345, 218, 38, 3, '#6a4a34');
    px(mid, 343, 224, 42, 4, '#7c5a40');
    px(mid, 345, 210, 2, 25, HIERRO); px(mid, 381, 210, 2, 25, HIERRO);
    // macetas con plantas al pie del hotel
    u.follaje(mid, 12, 224, 16, 11, 31, '#14281f', '#1f3b2a', '#2d5236');
    u.follaje(mid, 600, 222, 16, 13, 32, '#14281f', '#1f3b2a', '#2d5236');

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#38444a', alt: '#2f3a40', linea: '#1c2429', borde: '#54646a', luz: '#414f55',
      estilo: 'azulejo', filas: 7, pasoX: 26, semilla: 808
    });
    // reflejos verticales cálidos bajo los faroles (cortados, sobre loseta mojada)
    var ref = [70, 190, 360, 460, 560, 660];
    near.save();
    for (var g = 0; g < ref.length; g++) {
      for (var y = 238; y < 268; y += 3) {
        var w = 4 + ((u.hash01(g * 40 + y) * 14) | 0);
        near.globalAlpha = .32 * (1 - (y - 238) / 40);
        px(near, ref[g] - (w >> 1), y, w, 2, '#e59a58');
      }
    }
    near.restore();
  }

  function lejos(ctx, t, cam, inten, x) {
    var i;
    // relámpago lejano muy tenue, con subida y bajada suaves
    var k = (t + 500) % 900;
    if (k < 70) {
      ctx.fillStyle = 'rgba(214,206,255,' + (.11 * Math.sin(k / 70 * Math.PI)).toFixed(3) + ')';
      ctx.fillRect(0, 0, 960, 256);
    }
    // reflejos que titilan en el río
    for (i = 0; i < 30; i++) {
      var rx = x.far + (i * 71) % 1060 + Math.round(Math.sin(t * .04 + i) * 8);
      var a = .2 + .35 * Math.abs(Math.sin(t * .05 + i * 1.7));
      ctx.fillStyle = 'rgba(229,154,88,' + a.toFixed(2) + ')';
      ctx.fillRect(rx, 344 + (i % 8) * 15, 10 + (i % 4) * 4, 2);
    }
    // peque-peque cruzando el río
    var lx = Math.round(x.far + (t * .5 + 500) % 1300 - 120), ly = 374 + Math.round(Math.sin(t * .07) * 2);
    ctx.fillStyle = 'rgba(200,200,220,.3)';
    ctx.fillRect(lx - 40, ly + 16, 34, 2);
    ctx.fillRect(lx - 66, ly + 20, 30, 2);
    ctx.fillStyle = '#1c1820';
    ctx.fillRect(lx, ly + 8, 64, 8);
    ctx.fillRect(lx + 6, ly + 16, 50, 4);
    ctx.fillRect(lx + 62, ly + 4, 12, 6);
    ctx.fillRect(lx - 14, ly + 14, 16, 2);       // eje largo del motor
    ctx.fillStyle = '#5c4a30';
    ctx.fillRect(lx + 12, ly - 8, 36, 6);        // techo de palma
    ctx.fillStyle = '#1c1820';
    ctx.fillRect(lx + 14, ly - 2, 2, 10);
    ctx.fillRect(lx + 44, ly - 2, 2, 10);
    ctx.fillRect(lx + 4, ly - 4, 6, 12);         // motorista
    ctx.fillStyle = LUZ;
    ctx.fillRect(lx + 50, ly + 2, 4, 4);
    // bocanadas del motor
    for (i = 0; i < 3; i++) {
      var f = (t * .02 + i / 3) % 1;
      ctx.fillStyle = 'rgba(190,190,205,' + (.4 * (1 - f)).toFixed(2) + ')';
      ctx.fillRect(Math.round(lx - f * 36), Math.round(ly + 2 - f * 14), 6, 4);
    }
  }

  function animar(ctx, t, cam, inten, x) {
    var i, fx;
    // halos de los faroles y su reflejo en el suelo mojado
    for (i = 0; i < 3; i++) {
      fx = x.mid + FAROLES[i] * 2;
      var p = .85 + .15 * Math.sin(t * .07 + i * 2);
      ctx.fillStyle = 'rgba(255,217,138,' + (.09 * p).toFixed(3) + ')';
      ctx.fillRect(fx - 24, 248, 48, 24);
      ctx.fillRect(fx - 12, 236, 24, 48);
      ctx.fillStyle = 'rgba(255,217,138,' + (.14 * p).toFixed(3) + ')';
      ctx.fillRect(fx - 14, 248, 28, 24);
      ctx.fillStyle = 'rgba(255,205,120,' + (.2 * p).toFixed(3) + ')';
      for (var j = 0; j < 6; j++) {
        var w = 24 - j * 3 + Math.round(Math.sin(t * .08 + j * 2 + i) * 5);
        ctx.fillRect(fx - (w >> 1), 476 + j * 10, w, 4);
      }
    }
    // ondas en los charcos
    var n = 9 + Math.round(5 * inten);
    for (i = 0; i < n; i++) {
      var f = t * .025 + u.hash01(i * 37), ciclo = f % 1, v = Math.floor(f);
      var sx = x.near + 40 + Math.floor(u.hash01(i * 71 + v * 13) * 1340);
      var sy = 484 + Math.floor(u.hash01(i * 43 + v * 7) * 46);
      var r = 2 + Math.round(ciclo * 14);
      ctx.fillStyle = 'rgba(184,208,222,' + (.5 * (1 - ciclo)).toFixed(2) + ')';
      ctx.fillRect(sx - r, sy, 6, 2);
      ctx.fillRect(sx + r - 4, sy, 6, 2);
      ctx.fillRect(sx - (r >> 1), sy - 2, r, 2);
    }
    // lluvia fina diagonal
    var gotas = 40 + Math.round(25 * inten);
    ctx.fillStyle = 'rgba(176,200,224,.32)';
    for (i = 0; i < gotas; i++) {
      var vel = 7 + (i % 4);
      var gy = (u.hash01(i * 53 + 11) * 500 + t * vel) % 500;
      var gx = ((u.hash01(i * 29 + 5) * 1040 - t * vel * .22) % 1040 + 1040) % 1040 - 40;
      ctx.fillRect(Math.round(gx), Math.round(gy), 2, 6);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    // helechos en los bordes bajos
    ctx.globalAlpha = .55;
    for (var i = 0; i < 8; i++) {
      var hx = x.near + 30 + i * 196;
      if (hx < -60 || hx > 1000) continue;
      var sw = Math.round(Math.sin(t * .04 + i) * 3);
      ctx.fillStyle = '#14281f';
      ctx.fillRect(hx, 522, 4, 18);
      for (var h = 0; h < 4; h++) {
        ctx.fillRect(hx - 24 + h * 5 + sw, 510 + h * 7, 24 - h * 5, 4);
        ctx.fillRect(hx + 4 + sw, 512 + h * 7, 24 - h * 5, 4);
      }
    }
  }

  BL.escenarios.registrar('iquitos', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#101a22', alfa: .22 } });
})();
