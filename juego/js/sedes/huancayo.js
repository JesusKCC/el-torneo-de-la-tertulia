// Sede Huancayo: Parque de la Identidad Huanca (ver DISENO_SEDES.md)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var PIEDRA = { tonos: ['#7f7466', '#6a6055', '#564d45'], junta: '#38322d', luz: '#968a78', alto: 7, ancho: 9, semilla: 41 };
  var MX = 305, MY = 142, RX = 44, RY = 40;
  var INK = '#3a2210';
  var TORRES = [60, 220, 390, 560];

  function semi(y) { return Math.round(RX * Math.sqrt(Math.max(0, 1 - (y - MY) * (y - MY) / (RY * RY)))); }

  // Franja horizontal que respeta la curva de la calabaza
  function franja(c, y, h, col) {
    for (var i = y; i < y + h; i++) px(c, MX - semi(i), i, semi(i) * 2 + 1, 1, col);
  }

  function nevado(c) {
    var pts = [[118, 172], [150, 134], [176, 108], [204, 78], [220, 90], [236, 94], [272, 66], [296, 86], [314, 98], [356, 84], [378, 100], [420, 132], [456, 172]];
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], sube = b[1] < a[1];
      for (var x = a[0]; x < b[0]; x++) {
        var y = Math.round(a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]));
        px(c, x, y, 1, 180 - y, '#6d86a0');
        // glaciar: lenguas en punta, más largas cerca de cada cumbre
        var len = Math.abs(((x + (u.hash01(x >> 5) * 5 | 0)) % 17) - 8);
        var nh = Math.max(0, Math.round((118 - y) * .62) - len * 2 + (x & 1));
        if (nh) {
          px(c, x, y, 1, nh, sube ? '#eef4f8' : '#a9bfd4');
          if (x % 11 === 0) px(c, x, y + 8, 1, nh >> 1, '#a9bfd4');
        }
      }
    }
  }

  function eucalipto(c, x, base, h) {
    px(c, x, base - h, 1, h, '#4a4234');
    u.elipse(c, x, base - h + 6, 3, 8, '#2f4a3c');
    u.elipse(c, x, base - h + 3, 2, 5, '#44624a');
  }

  function torrecilla(c, x) {
    u.muro(c, x - 13, 152, 27, 83, PIEDRA);
    px(c, x + 6, 152, 8, 83, 'rgba(30,24,20,.35)');
    px(c, x - 13, 152, 3, 83, 'rgba(255,240,210,.14)');
    px(c, x - 16, 149, 33, 4, '#968a78');
    u.trapecio(c, x - 1, 3, 122, x - 18, 37, 149, '#6a6055');
    for (var y = 128; y < 149; y += 5) {
      var w = Math.round(1 + (y - 122) * .65);
      px(c, x - w, y, w * 2 + 1, 1, '#38322d');
      px(c, x - w, y + 1, w, 1, '#968a78');
    }
    px(c, x - 1, 118, 3, 5, '#564d45');
    u.vano(c, x - 5, 166, 11, 188, '#2a2420', '#968a78');
    u.vano(c, x - 6, 204, 13, 235, '#2a2420', '#968a78');
  }

  function arqueria(c, x0) {
    u.muro(c, x0, 172, 210, 63, PIEDRA);
    px(c, x0, 168, 210, 5, '#968a78');
    px(c, x0, 173, 210, 2, '#38322d');
    for (var a = x0 + 10; a < x0 + 196; a += 32) u.vano(c, a, 184, 22, 235, '#2a2420', '#968a78');
    for (var m = x0 + 2; m < x0 + 206; m += 12) px(c, m, 165, 7, 4, '#7f7466');
  }

  function mate(c) {
    var i, a, x, y;
    // pedestal
    u.muro(c, MX - 38, 184, 77, 51, PIEDRA);
    px(c, MX - 42, 181, 85, 5, '#968a78');
    px(c, MX - 45, 227, 91, 8, '#6a6055');
    // cuello y pezón
    u.trapecio(c, MX - 8, 17, 93, MX - 14, 29, 108, '#b0793a');
    px(c, MX + 4, 95, 5, 12, '#8c5a2a');
    px(c, MX - 10, 92, 21, 3, '#5a3518');
    px(c, MX - 2, 87, 5, 5, '#5a3518');
    px(c, MX - 9, 99, 19, 1, INK); px(c, MX - 11, 103, 23, 1, INK);
    // cuerpo: miel arriba, tonos tostados hacia abajo
    u.elipse(c, MX, MY, RX + 1, RY + 1, INK);
    u.elipse(c, MX, MY, RX, RY, '#8c5a2a');
    franja(c, 103, 16, '#b0793a');
    for (y = MY - RY + 2; y < MY + RY - 2; y++) {
      x = semi(y);
      px(c, MX + x - 9, y, 9, 1, '#5a3518');
      if (y < 160) px(c, MX - x + 4, y, 3, 1, '#c08c48');
    }
    // líneas divisorias de las bandas
    var div = [112, 119, 134, 138, 155, 159, 171];
    for (i = 0; i < div.length; i++) franja(c, div[i], 1, INK);
    // banda 1: zigzag
    for (x = -30; x < 30; x += 6) {
      u.linea(c, MX + x, 117, MX + x + 3, 114, INK);
      u.linea(c, MX + x + 3, 114, MX + x + 6, 117, INK);
    }
    // banda 2: flores y espirales
    for (i = -1; i <= 1; i++) {
      x = MX + i * 27;
      for (a = 0; a < 8; a++) {
        var an = a * Math.PI / 4;
        px(c, Math.round(x + Math.cos(an) * 5), Math.round(126 + Math.sin(an) * 5), 2, 2, '#4a2a12');
      }
      px(c, x - 1, 125, 3, 3, '#e0b060');
    }
    for (i = -1; i <= 1; i += 2) {
      x = MX + i * 13;
      px(c, x - 4, 122, 9, 1, INK); px(c, x + 4, 122, 1, 9, INK); px(c, x - 4, 130, 9, 1, INK);
      px(c, x - 4, 125, 1, 6, INK); px(c, x - 4, 125, 6, 1, INK); px(c, x + 1, 125, 1, 3, INK); px(c, x - 1, 127, 3, 1, INK);
    }
    franja(c, 136, 1, '#e0b060');
    // banda 3: pueblo burilado (casitas y arbolitos)
    for (i = -2; i <= 2; i++) {
      x = MX + i * 16;
      px(c, x - 5, 147, 10, 8, '#c08c48');
      u.trapecio(c, x - 1, 2, 141, x - 7, 14, 147, INK);
      px(c, x - 1, 150, 3, 5, INK);
      if (i < 2) { px(c, x + 8, 149, 1, 6, INK); u.elipse(c, x + 8, 147, 2, 3, '#4a2a12'); }
    }
    // banda 4: grecas
    for (x = -34; x < 32; x += 11) {
      px(c, MX + x, 162, 8, 1, INK); px(c, MX + x, 162, 1, 7, INK); px(c, MX + x, 168, 11, 1, INK);
      px(c, MX + x + 7, 162, 1, 4, INK); px(c, MX + x + 3, 165, 5, 1, INK);
    }
    // borde inferior punteado
    for (x = -22; x <= 22; x += 5) px(c, MX + x, 175, 2, 2, '#e0b060');
  }

  function cantuta(c, x, y) {
    px(c, x, y, 3, 3, '#a8385c');
    px(c, x - 1, y + 3, 5, 3, '#c04c6c');
    px(c, x + 1, y + 6, 1, 2, '#d8a838');
  }

  function construir(far, mid, near) {
    u.cielo(far, u.FAR_W, 0, 150, ['#2f7cb8', '#62a6d0', '#a6d0de', '#ecdfb8']);
    u.nube(far, 40, 52, 80, 18, '#eef4f8', '#d6e4ee', '#a9bfd4');
    u.nube(far, 410, 44, 100, 20, '#eef4f8', '#d6e4ee', '#a9bfd4');
    px(far, 0, 150, u.FAR_W, u.VH - 150, '#56703e');
    nevado(far);
    u.cordillera(far, u.FAR_W, 176, 72, 30, 40, '#8f9a50', '#6f8a48', '#56703e', null);
    u.cordillera(far, u.FAR_W, 194, 73, 22, 30, '#a39250', '#8f9a50', '#6f8a48', null);
    // chacras en parches
    var cols = ['#b89a32', '#6f8a48', '#8f9a50', '#8a6a44', '#56703e'];
    for (var i = 0; i < 70; i++) {
      var cx = (u.hash01(i * 3 + 1) * u.FAR_W) | 0, cy = 181 + ((u.hash01(i * 5 + 2) * 40) | 0);
      var cw = 14 + ((u.hash01(i * 7) * 22) | 0), ch = 4 + ((u.hash01(i * 11) * 5) | 0);
      px(far, cx, cy, cw, ch, cols[i % 5]);
      for (var s = 2; s < ch; s += 2) px(far, cx, cy + s, cw, 1, '#56703e');
    }
    for (var e = 4; e < u.FAR_W; e += 9) {
      if (u.hash01(e) > .28) eucalipto(far, e, 190, 16 + ((u.hash01(e * 3) * 14) | 0));
    }

    arqueria(mid, 30);
    arqueria(mid, 380);
    // pérgola de troncos
    var p;
    for (p = 102; p < 204; p += 32) {
      px(mid, p, 143, 4, 30, '#5c3c24'); px(mid, p, 143, 1, 30, '#80582e');
    }
    px(mid, 94, 141, 114, 4, '#6a4628'); px(mid, 94, 141, 114, 1, '#96703e');
    for (p = 98; p < 206; p += 10) px(mid, p, 137, 4, 6, '#5c3c24');
    u.follaje(mid, 118, 141, 18, 6, 5, '#26402a', '#3e5c34', '#b89a32');
    u.follaje(mid, 184, 140, 14, 5, 6, '#26402a', '#3e5c34', '#a8385c');

    for (var q = 0; q < TORRES.length; q++) torrecilla(mid, TORRES[q]);
    mate(mid);

    // espejo de agua y puentecito
    px(mid, 414, 215, 112, 16, '#968a78');
    px(mid, 418, 217, 104, 12, '#2f6888');
    px(mid, 418, 217, 104, 2, '#24506c');
    for (p = 446; p <= 494; p++) {
      var d = (p - 470) / 24, top = Math.round(207 + d * d * 12);
      px(mid, p, top, 1, 6, '#7f7466'); px(mid, p, top, 1, 1, '#968a78');
      if (p % 8 === 0) px(mid, p, top - 8, 2, 8, '#5c3c24');
      px(mid, p, top - 9, 1, 2, '#80582e');
    }

    // queñuales en los extremos
    var qn = [20, 598];
    for (var k = 0; k < 2; k++) {
      var x = qn[k];
      u.linea(mid, x - 2, 232, x + 2, 196, '#7a3c28', 5);
      u.linea(mid, x + 2, 200, x - 10, 172, '#8c4830', 3);
      u.linea(mid, x + 2, 196, x + 12, 166, '#7a3c28', 3);
      u.follaje(mid, x - 8, 166, 17, 13, 90 + k, '#1f3a2a', '#35563a', '#5c7a44');
      u.follaje(mid, x + 9, 156, 16, 14, 93 + k, '#1f3a2a', '#35563a', '#5c7a44');
    }
    // retama amarilla y cantutas
    var matas = [28, 90, 160, 252, 358, 404, 540, 588];
    for (var m = 0; m < matas.length; m++) {
      u.follaje(mid, matas[m], 228, 15, 8, 100 + m, '#2c4428', '#47602f', m % 2 ? '#6f8a48' : '#b89a32');
      if (m % 2) { cantuta(mid, matas[m] - 6, 221); cantuta(mid, matas[m] + 5, 224); }
      else for (var f = 0; f < 9; f++) px(mid, matas[m] - 12 + f * 3, 221 + ((u.hash01(m * 9 + f) * 9) | 0), 2, 2, '#b89a32');
    }

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#75695c', alt: '#645a4f', linea: '#433c35', borde: '#968a78', luz: '#7f7466',
      estilo: 'mosaico', filas: 7, pasoX: 24, semilla: 707
    });
    // cantos rodados formando rombos (dibujos del empedrado)
    for (var mx = 40; mx < u.NEAR_W; mx += 80) {
      for (var a = 0; a < 16; a++) {
        var t = a / 16 * 4, lado = t | 0, fr = t - lado;
        var dx = [fr, 1 - fr, -fr, fr - 1][lado], dy = [fr - 1, fr, 1 - fr, -fr][lado];
        px(near, Math.round(mx + dx * 24), Math.round(251 + dy * 11), 4, 2, a % 2 ? '#968a78' : '#433c35');
      }
      px(near, mx - 3, 249, 7, 4, '#968a78'); px(near, mx - 1, 250, 3, 2, '#433c35');
    }
    px(near, 30, 224, 34, 11, '#6a6055'); px(near, 30, 222, 34, 3, '#968a78');
    px(near, 650, 224, 34, 11, '#6a6055'); px(near, 650, 222, 34, 3, '#968a78');
  }

  function lejos(ctx, t, cam, inten, x) {
    // nubes a la deriva con su sombra sobre el nevado
    for (var i = 0; i < 3; i++) {
      var nx = x.far + Math.round((t * (.14 + i * .04) + i * 400) % 1200) - 100;
      var ny = 112 + i * 20;
      ctx.fillStyle = 'rgba(238,244,248,.7)';
      ctx.fillRect(nx + 18, ny - 8, 40, 8);
      ctx.fillRect(nx, ny, 88, 10);
      ctx.fillStyle = 'rgba(169,191,212,.7)';
      ctx.fillRect(nx + 8, ny + 10, 70, 4);
      if (nx > x.far + 300 && nx < x.far + 800) {
        ctx.fillStyle = 'rgba(48,78,110,.18)';
        ctx.fillRect(nx - 8, ny + 46, 70, 10);
        ctx.fillRect(nx + 8, ny + 56, 40, 6);
      }
    }
  }

  function animar(ctx, t, cam, inten, x) {
    var i, j;
    // guirnaldas de banderines entre torrecillas
    var cols = ['#c04c54', '#c8a038', '#3c7ca8', '#4c8c58', '#a85880'];
    for (j = 0; j < 3; j += 2) {
      var x1 = x.mid + TORRES[j] * 2, x2 = x.mid + TORRES[j + 1] * 2;
      for (i = 0; i <= 14; i++) {
        var f = i / 14, gx = Math.round(x1 + (x2 - x1) * f);
        var gy = Math.round(226 + Math.sin(f * Math.PI) * 28 + Math.sin(t * .05 + i * .7 + j) * 2);
        ctx.fillStyle = '#38322d';
        ctx.fillRect(gx, gy - 2, 6, 2);
        ctx.fillStyle = cols[(i + j) % 5];
        ctx.fillRect(gx, gy, 8, 6);
        ctx.fillRect(gx + 2 + Math.round(Math.sin(t * .1 + i)), gy + 6, 4, 4);
      }
    }
    // ondas y brillo del espejo de agua
    for (i = 0; i < 10; i++) {
      var f2 = (t * .012 + u.hash01(i * 5)) % 1;
      var wx = x.mid + 842 + i * 19, w = 4 + Math.round(f2 * 14);
      ctx.fillStyle = 'rgba(190,226,236,' + (.6 * (1 - f2)).toFixed(2) + ')';
      ctx.fillRect(wx - (w >> 1), 440 + (i % 3) * 6, w, 2);
    }
    // figurantes
    u.espectador(ctx, x.mid + 280, 412, '#8c3a44', '#1c1620', '#b89a32', t * .06, 'sombrero');
    u.espectador(ctx, x.mid + 790, 414, '#33586c', '#201a1c', '#a85c38', t * .06 + 2.4, 'sombrero');
    // mariposas
    for (i = 0; i < 4; i++) {
      var mx = x.mid + 250 + i * 260 + Math.round(Math.sin(t * .013 + i * 2) * 90);
      var my = 330 + Math.round(Math.sin(t * .031 + i * 3) * 50 + Math.sin(t * .11 + i) * 6);
      var ab = Math.sin(t * .35 + i) > 0 ? 4 : 2;
      ctx.fillStyle = i % 2 ? 'rgba(232,150,60,.7)' : 'rgba(226,208,90,.7)';
      ctx.fillRect(mx - ab, my, ab, 4);
      ctx.fillRect(mx + 2, my, ab, 4);
      ctx.fillStyle = '#38322d';
      ctx.fillRect(mx, my, 2, 6);
    }
    // pétalos de retama
    ctx.fillStyle = 'rgba(214,180,60,.65)';
    for (i = 0; i < 12; i++) {
      var px_ = (u.hash01(i * 17) * 1000 + t * (.5 + (i % 3) * .2)) % 1000 - 20;
      var py = 230 + (u.hash01(i * 23) * 210 + t * .4) % 220 + Math.sin(t * .05 + i) * 7;
      ctx.fillRect(Math.round(px_), Math.round(py), 4, 2);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    ctx.globalAlpha = .34;
    ctx.fillStyle = '#1f1c1c';
    ctx.fillRect(0, 528, 960, 12);
    ctx.globalAlpha = .55;
    for (var i = 0; i < 16; i++) {
      var gx = x.near + 30 + i * 92;
      if (gx < -20 || gx > 970) continue;
      var sw = Math.round(Math.sin(t * .05 + i) * 3);
      ctx.fillStyle = '#2c4428';
      ctx.fillRect(gx + sw, 518, 4, 22);
      ctx.fillRect(gx + 8 - sw, 526, 4, 14);
      ctx.fillStyle = '#b89a32';
      ctx.fillRect(gx + sw - 1, 514, 6, 4);
    }
  }

  BL.escenarios.registrar('huancayo', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#1f1c1c', alfa: .24 } });
})();
