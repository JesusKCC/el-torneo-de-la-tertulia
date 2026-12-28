// Sede Puno: islas flotantes de los Uros, lago Titicaca (ver DISENO_SEDES.md)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var T = ['#a08a4c', '#857140', '#665632'], TL = '#b8a262', OSC = '#2a2418';
  var BX = 318, BY = 136; // esquina del lienzo de la balsa, en vpx de mid
  var balsa = null;

  // Cabeza de puma geométrica; dir = -1 mira a la izquierda, 1 a la derecha
  function puma(c, cx, y, dir) {
    function r(dx, dy, w, h, col) { px(c, dir > 0 ? cx + dx : cx - dx - w, y + dy, w, h, col); }
    r(-9, 2, 17, 17, T[0]);
    r(-8, 0, 5, 5, T[0]); r(2, 0, 5, 5, T[0]);       // orejas
    r(-7, 1, 2, 3, '#8c3550'); r(3, 1, 2, 3, '#8c3550');
    r(8, 9, 6, 9, TL);                                // hocico
    r(12, 9, 3, 3, OSC);
    r(-6, 3, 12, 1, TL);
    r(0, 6, 5, 4, '#e8dcb0'); r(2, 7, 2, 3, OSC);     // ojo
    r(-1, 5, 7, 1, OSC);
    r(3, 15, 11, 2, OSC);                             // fauces
    r(5, 17, 2, 2, '#e8dcb0'); r(10, 17, 2, 2, '#e8dcb0');
    r(-8, 10, 6, 2, T[2]); r(-8, 14, 8, 2, T[2]);
    r(-9, 19, 16, 3, '#8c3550');
  }

  function hacerBalsa() {
    var cv = document.createElement('canvas');
    cv.width = 176; cv.height = 84;
    var c = cv.getContext('2d');
    c.translate(-BX, -BY);
    var x, i;
    // casco de doble flotador: proas curvadas hacia arriba
    for (x = 334; x < 477; x++) {
      var e = Math.abs(x - 405) / 71, k = Math.pow(e, 3.4);
      var yTop = Math.round(192 - k * 32), yBot = Math.round(214 - Math.pow(e, 3) * 24);
      px(c, x, yTop, 1, yBot - yTop, T[0]);
      px(c, x, yTop, 1, 3, TL);
      px(c, x, yTop + 9, 1, 2, T[2]);
      px(c, x, yBot - 7, 1, 7, T[1]);
      px(c, x, yBot - 1, 1, 1, T[2]);
      if (x % 9 === 0) px(c, x, yTop + 1, 2, yBot - yTop - 2, T[2]); // amarres
    }
    puma(c, 340, 140, -1);
    puma(c, 470, 140, 1);
    // toldillo central
    px(c, 376, 166, 4, 28, T[2]); px(c, 432, 166, 4, 28, T[2]);
    px(c, 380, 172, 52, 21, '#453a22');
    u.trapecio(c, 388, 36, 154, 368, 76, 170, T[1]);
    for (i = 372; i < 440; i += 5) px(c, i, 162 + (i % 2), 1, 8, T[2]);
    px(c, 388, 154, 36, 2, TL);
    px(c, 368, 170, 76, 3, '#8c3550');
    // barandilla
    px(c, 362, 184, 88, 2, TL);
    for (i = 364; i < 450; i += 8) px(c, i, 184, 2, 9, T[1]);
    // pasajeros: fardos textiles
    px(c, 390, 182, 12, 11, '#33607c'); px(c, 406, 185, 14, 8, '#a0632e');
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = .14;
    c.fillStyle = '#14202c';
    c.fillRect(BX, BY, 176, 84);
    return cv;
  }

  function casa(c, x, w, puerta) {
    var i, m = x + (w >> 1);
    u.muro(c, x, 180, w, 36, { tonos: [T[0], T[1]], junta: T[2], alto: 40, ancho: 3, semilla: x });
    px(c, x + w - 8, 180, 8, 36, T[2]);
    u.trapecio(c, m - 4, 8, 150, x - 6, w + 12, 182, T[1]);
    for (i = 0; i <= w + 8; i += 6) u.linea(c, m, 151, x - 4 + i, 180, T[2]);
    u.linea(c, m - 4, 150, x - 6, 181, TL, 2);
    px(c, x - 6, 180, w + 12, 3, T[2]);
    px(c, m - 5, 147, 10, 4, T[2]);
    px(c, x + puerta - 2, 190, 17, 26, TL);
    px(c, x + puerta, 192, 13, 24, OSC);
    px(c, x, 196, w, 2, T[2]);
  }

  function construir(far, mid, near) {
    balsa = hacerBalsa();
    u.cielo(far, u.FAR_W, 0, 134, ['#0f3f8c', '#1f5fae', '#4a8fcb', '#a4cfe4']);
    u.nube(far, 30, 46, 96, 20, '#f0f5fa', '#d4e4f0', '#9cbcd8');
    u.nube(far, 176, 68, 64, 14, '#f0f5fa', '#d4e4f0', '#9cbcd8');
    u.nube(far, 300, 56, 118, 24, '#f0f5fa', '#d4e4f0', '#9cbcd8');
    u.nube(far, 446, 76, 76, 15, '#f0f5fa', '#d4e4f0', '#9cbcd8');
    px(far, 0, 134, u.FAR_W, 8, '#4f6f94');
    u.cordillera(far, u.FAR_W, 142, 61, 34, 28, '#7d93b8', '#5b7399', '#48608a', 122);
    u.cielo(far, u.FAR_W, 140, 240, ['#174a7c', '#1f5e92', '#2f78a4', '#4b93b2']);
    px(far, 0, 140, u.FAR_W, 1, '#8fc0d8');
    px(far, 0, 240, u.FAR_W, u.VH - 240, '#174a7c');
    // totorales lejanos
    var manchas = [[8, 80], [118, 44], [212, 26], [292, 62], [418, 34], [482, 62]];
    for (var m = 0; m < manchas.length; m++) {
      var mx = manchas[m][0], mw = manchas[m][1];
      px(far, mx, 155, mw, 4, '#3c5430');
      for (var j = 0; j < mw; j += 2) {
        var h = 3 + ((u.hash01(mx + j) * 6) | 0);
        px(far, mx + j, 156 - h, 1, h, j % 4 ? '#4f6b3a' : '#6a7c40');
      }
      px(far, mx + 4, 160, mw - 8, 1, '#2a4a5c');
    }

    // plataforma de totora de la isla (borde irregular)
    var x;
    for (x = 0; x < u.MID_W; x += 3) {
      var y = 205 + ((u.hash01(x) * 4) | 0);
      px(mid, x, y, 3, 235 - y, T[1]);
      px(mid, x, y, 3, 2, TL);
      px(mid, x, y + 2 + (x % 7), 2, 1, T[2]);
    }
    for (var n = 0; n < 420; n++) {
      var nx = (u.hash01(n * 3) * u.MID_W) | 0, ny = 210 + ((u.hash01(n * 7 + 1) * 24) | 0);
      px(mid, nx, ny, 7, 1, [T[0], T[2], TL][n % 3]);
    }

    // arco de totora
    var ax = 270;
    for (var a = 0; a <= 40; a++) {
      var an = Math.PI * a / 40;
      var qx = Math.round(ax - Math.cos(an) * 25), qy = Math.round(182 - Math.sin(an) * 30);
      px(mid, qx - 3, qy - 3, 7, 7, a % 4 < 2 ? T[0] : T[1]);
    }
    px(mid, ax - 29, 182, 8, 30, T[1]); px(mid, ax + 21, 182, 8, 30, T[1]);
    px(mid, ax - 29, 190, 8, 3, '#8c3550'); px(mid, ax + 21, 190, 8, 3, '#8c3550');
    px(mid, ax - 29, 200, 8, 3, '#33607c'); px(mid, ax + 21, 200, 8, 3, '#33607c');

    casa(mid, 40, 60, 24);
    casa(mid, 112, 53, 10);
    casa(mid, 520, 65, 34);

    // mirador de troncos y totora
    px(mid, 207, 112, 4, 100, '#4c3a22'); px(mid, 230, 112, 4, 100, '#4c3a22');
    u.linea(mid, 209, 142, 230, 172, '#5c482a', 2);
    u.linea(mid, 230, 142, 209, 172, '#5c482a', 2);
    u.linea(mid, 209, 174, 230, 204, '#5c482a', 2);
    for (var p = 144; p < 208; p += 8) px(mid, 215, p, 11, 2, '#6c5630');
    px(mid, 214, 140, 2, 68, '#6c5630'); px(mid, 225, 140, 2, 68, '#6c5630');
    px(mid, 202, 134, 37, 7, T[1]); px(mid, 202, 134, 37, 2, TL);
    px(mid, 203, 121, 35, 2, T[0]);
    for (var b = 204; b < 238; b += 8) px(mid, b, 121, 2, 13, T[2]);
    u.trapecio(mid, 218, 5, 96, 199, 43, 113, T[1]);
    px(mid, 199, 112, 43, 3, T[2]);
    u.linea(mid, 218, 96, 200, 111, TL);
    px(mid, 220, 90, 1, 6, OSC);

    // cordel de textiles (la tela ondea en animar)
    px(mid, 180, 172, 2, 40, '#4c3a22'); px(mid, 259, 172, 2, 40, '#4c3a22');
    px(mid, 180, 172, 81, 1, '#d8c890');

    // juncos verdes en los bordes
    for (var j2 = 0; j2 < 56; j2++) {
      var jx = j2 < 28 ? j2 * 3 + 2 : u.MID_W - 86 + (j2 - 28) * 3;
      if (jx > 36 && jx < 588) continue;
      var jh = 20 + ((u.hash01(j2 * 13) * 30) | 0);
      px(mid, jx, 230 - jh, 2, jh, j2 & 1 ? '#4f6b3a' : '#3c5430');
      px(mid, jx, 230 - jh, 2, 5, '#665632');
    }

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#8f7a45', alt: '#7d6a3c', linea: '#6b5a34', borde: '#a08a4c', luz: '#a08a4c',
      estilo: 'totora', filas: 8, pasoX: 26, semilla: 606
    });
    // rollos de totora en los extremos
    px(near, 24, 222, 44, 13, T[1]); px(near, 24, 222, 44, 3, TL);
    px(near, 34, 222, 3, 13, T[2]); px(near, 54, 222, 3, 13, T[2]);
    px(near, 646, 224, 40, 11, T[1]); px(near, 646, 224, 40, 3, TL);
    px(near, 656, 224, 3, 11, T[2]); px(near, 674, 224, 3, 11, T[2]);
  }

  function lejos(ctx, t, cam, inten, x) {
    var i;
    // destellos y ondas del lago
    for (i = 0; i < 36; i++) {
      var f = i % 6;
      var lx = x.far + (i * 67) % 1060 + Math.round(Math.sin(t * .03 + i) * 10);
      var a = .2 + .4 * Math.abs(Math.sin(t * .05 + i * 1.7));
      ctx.fillStyle = 'rgba(190,228,245,' + a.toFixed(2) + ')';
      ctx.fillRect(lx, 292 + f * 20 + (i % 4) * 4, 8 + f * 3, 2);
    }
    if (!balsa) return;
    var bob = Math.round(Math.sin(t * .04)) * 2;
    var bx = x.mid + BX * 2;
    // ondas bajo la balsa
    ctx.fillStyle = 'rgba(12,44,76,.5)';
    ctx.fillRect(bx + 56, 404, 240, 8);
    ctx.fillStyle = 'rgba(164,207,228,.45)';
    for (i = 0; i < 7; i++) {
      ctx.fillRect(bx + 24 + i * 46 + Math.round(Math.sin(t * .05 + i) * 6), 398 + (i & 1) * 8, 26, 2);
    }
    ctx.drawImage(balsa, bx, BY * 2 + bob, 352, 168);
  }

  function animar(ctx, t, cam, inten, x) {
    var i, j;
    // humito de cocina de la segunda casa
    for (i = 0; i < 7; i++) {
      var f = (t * .006 + i / 7) % 1, tam = 4 + Math.round(f * 2);
      ctx.fillStyle = 'rgba(225,232,238,' + (.55 * (1 - f)).toFixed(2) + ')';
      ctx.fillRect(Math.round(x.mid + 210 + f * 34 + Math.sin(t * .03 + i * 2) * 5), Math.round(292 - f * 90), tam, tam);
    }
    // textiles que ondean
    var cols = ['#8c3550', '#33607c', '#a0632e', '#4f6b3a', '#8c3550', '#33607c'];
    for (i = 0; i < cols.length; i++) {
      var tx = x.mid + (185 + i * 12) * 2;
      for (j = 0; j < 4; j++) {
        var on = Math.round(Math.sin(t * .07 + i * .9 - j * .8) * j * .9);
        ctx.fillStyle = j === 2 ? '#b8a262' : cols[i];
        ctx.fillRect(tx + on, 346 + j * 8, 18, 8);
      }
    }
    // banderín del mirador
    var mx = x.mid + 441;
    ctx.fillStyle = '#8c3550';
    for (i = 0; i < 4; i++) ctx.fillRect(mx + i * 6, 180 + Math.round(Math.sin(t * .14 - i) * 2), 6, 8 - i);
    // aves del lago en bandada
    for (i = 0; i < 6; i++) {
      var bx = x.far + (t * .55 + i * 26) % 1180 - 50;
      var by = 150 + (i % 3) * 12 + Math.round(Math.sin(t * .05 + i) * 6);
      var ala = Math.sin(t * .2 + i * 1.3) > 0 ? -4 : 2;
      ctx.fillStyle = '#e8eef4';
      ctx.fillRect(Math.round(bx), by, 6, 2);
      ctx.fillStyle = '#2a3444';
      ctx.fillRect(Math.round(bx) - 4, by + ala, 4, 2);
      ctx.fillRect(Math.round(bx) + 6, by + ala, 4, 2);
    }
    // patos nadando delante de los totorales lejanos
    for (i = 0; i < 2; i++) {
      var px_ = x.mid + 600 + i * 34 + Math.round(Math.sin(t * .008) * 40);
      var py = 378 + Math.round(Math.sin(t * .06 + i * 2));
      ctx.fillStyle = '#2c2a26';
      ctx.fillRect(px_, py, 12, 6);
      ctx.fillRect(px_ + 10, py - 4, 6, 4);
      ctx.fillStyle = '#c89a30';
      ctx.fillRect(px_ + 16, py - 2, 3, 2);
      ctx.fillStyle = 'rgba(190,228,245,.4)';
      ctx.fillRect(px_ - 6, py + 6, 24, 2);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    ctx.globalAlpha = .55;
    for (var i = 0; i < 22; i++) {
      var tx = x.near + 14 + i * 66;
      if (tx < -20 || tx > 970) continue;
      var sw = Math.round(Math.sin(t * .05 + i * .9) * 3);
      ctx.fillStyle = i & 1 ? '#3c5430' : '#665632';
      ctx.fillRect(tx + sw, 516 + (i % 3) * 4, 4, 24);
      ctx.fillRect(tx + 8 - sw, 524, 4, 16);
    }
  }

  BL.escenarios.registrar('puno', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#14202c', alfa: .2 } });
})();
