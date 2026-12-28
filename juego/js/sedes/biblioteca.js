// Sede: Biblioteca — Salón de los Espejos (noche de luna, interior con velas)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var MURO = '#1c2140', MURO_L = '#262c52', MURO_D = '#131730';
  var MAD_D = '#2e1c18', MAD = '#452a20', MAD_L = '#5d3a2a';
  var ORO = '#c9973a', ORO_D = '#8f6a28', ORO_L = '#f0cf74';
  var CRIS = '#33507a', CRIS_L = '#456a94', CRIS_D = '#223656';
  var LOMOS = ['#6b2f3a', '#2f4f6b', '#4f6240', '#7a5a2c', '#493c6b'];
  var COLUMNAS = [60, 130, 410, 480];
  var CANDELABROS = [150, 460];

  function ventanal(c) {
    // Ventanal de medio punto en x 212..332, y 40..160 (centro cx=272, r=60)
    var cx = 272, cy = 100, r = 60, y, half, x0, w;
    // Marco exterior dorado / piedra oscura
    for (y = 36; y <= 162; y++) {
      var dy = y < cy ? cy - y : 0;
      var re = r + 4;
      if (dy <= re) {
        half = y < cy ? Math.round(Math.sqrt(re * re - dy * dy)) : re;
        px(c, cx - half, y, half * 2, 1, y < 100 ? ORO : ORO_D);
      }
      var rm = r + 2;
      if (dy <= rm) {
        half = y < cy ? Math.round(Math.sqrt(rm * rm - dy * dy)) : rm;
        px(c, cx - half, y, half * 2, 1, ORO_D);
      }
    }
    // Cielo nocturno en bandas dentro del arco
    for (y = 40; y < 160; y++) {
      var d = y < cy ? cy - y : 0;
      half = y < cy ? Math.round(Math.sqrt(Math.max(0, r * r - d * d))) : r;
      x0 = cx - half;
      w = half * 2;
      var col = y < 78 ? '#0b1230' : y < 118 ? '#16224f' : '#24356f';
      px(c, x0, y, w, 1, col);
      // Tramado suave entre bandas
      if (y === 76 || y === 77 || y === 116 || y === 117) {
        var sig = y < 80 ? '#16224f' : '#24356f';
        for (var dx = (y & 1); dx < w; dx += 2) px(c, x0 + dx, y, 1, 1, sig);
      }
    }
    // Estrellas dentro del ventanal
    for (var s = 0; s < 26; s++) {
      var sy = 46 + ((u.hash01(s * 11 + 3) * 68) | 0);
      var sd = sy < cy ? cy - sy : 0;
      var maxH = sy < cy ? Math.floor(Math.sqrt(Math.max(0, (r - 4) * (r - 4) - sd * sd))) : r - 4;
      if (maxH <= 2) continue;
      var sx = cx + Math.floor((u.hash01(s * 17 + 7) * 2 - 1) * maxH);
      px(c, sx, sy, 1, 1, s % 3 === 0 ? '#f3ecc8' : '#9fb4e0');
    }
    // Luna en x 300, y 62
    u.elipse(c, 300, 62, 10, 10, '#f3ecc8');
    u.elipse(c, 297, 60, 2, 2, '#ded5ae');
    px(c, 303, 64, 3, 2, '#ded5ae');
    px(c, 301, 56, 2, 1, '#ded5ae');
    // Silueta del Arco Parabólico de Tacna (x 242..302, y 78..160, un solo color)
    var sil = '#0f1632';
    for (y = 78; y <= 160; y++) {
      var fOut = (y - 78) / 82;
      var outH = Math.round(3 + 27 * Math.sqrt(fOut));
      if (y < 88) {
        px(c, cx - outH, y, outH * 2, 1, sil);
      } else {
        var fIn = (y - 88) / 72;
        var inH = Math.round(1 + 20 * Math.sqrt(fIn));
        var pata = Math.max(3, outH - inH);
        px(c, cx - outH, y, pata, 1, sil);
        px(c, cx + inH, y, pata, 1, sil);
      }
    }
    // Basamento bajo de la plaza en la base del ventanal
    px(c, 212, 156, 120, 4, sil);
    // Parteluces sutiles y alféizar
    px(c, 212, 118, 120, 1, MURO_D);
    px(c, 208, 160, 128, 4, ORO_D);
    px(c, 206, 163, 132, 2, MAD_D);
  }

  function columna(c, x) {
    px(c, x - 9, 0, 18, 166, MURO_L);
    px(c, x - 9, 0, 2, 166, '#303866');
    px(c, x + 6, 0, 3, 166, MURO_D);
    // Estrías verticales
    px(c, x - 4, 32, 1, 128, MURO_D);
    px(c, x, 32, 1, 128, MURO_D);
    px(c, x + 4, 32, 1, 128, MURO_D);
    // Capitel dorado (sobre y 100)
    px(c, x - 12, 24, 24, 5, ORO);
    px(c, x - 12, 24, 24, 2, ORO_L);
    px(c, x - 10, 29, 20, 3, ORO_D);
    // Base sobre el zócalo
    px(c, x - 11, 160, 22, 6, ORO_D);
  }

  function estanteria(c, x0, x1, sem) {
    var w = x1 - x0, rng = u.crearRng(sem);
    // Fondo y marco
    px(c, x0, 30, w, u.SUELO_VY - 30, '#1c1110');
    px(c, x0, 30, 5, u.SUELO_VY - 30, MAD);
    px(c, x1 - 5, 30, 5, u.SUELO_VY - 30, MAD_D);
    // Moldura dorada superior (y 22..33, claro solo sobre y 100)
    px(c, x0 - 2, 22, w + 4, 4, ORO);
    px(c, x0 - 2, 22, w + 4, 2, ORO_L);
    px(c, x0, 26, w, 4, MAD_L);
    px(c, x0, 30, w, 3, ORO_D);
    // Montantes verticales internos
    var div = Math.floor(w / 2);
    px(c, x0 + div - 2, 33, 4, u.SUELO_VY - 33, MAD);
    px(c, x0 + div + 1, 33, 1, u.SUELO_VY - 33, MAD_D);
    // Baldas cada 24 vpx con lomos de ancho 4..9
    for (var y = 54; y <= 222; y += 24) {
      px(c, x0 + 4, y, w - 8, 3, MAD_L);
      px(c, x0 + 4, y + 3, w - 8, 2, MAD_D);
      var bx = x0 + 6;
      while (bx < x1 - 10) {
        if (bx + 8 >= x0 + div - 2 && bx <= x0 + div + 2) {
          bx = x0 + div + 3;
          continue;
        }
        if (rng() < 0.1) { bx += 5; continue; } // pequeño hueco
        var bw = 4 + ((rng() * 6) | 0); // 4..9
        if (bx + bw > x1 - 6) bw = x1 - 6 - bx;
        if (bx < x0 + div - 2 && bx + bw > x0 + div - 2) bw = x0 + div - 2 - bx;
        if (bw < 4) { bx += 4; continue; }
        var bh = 14 + ((rng() * 7) | 0);
        var col = LOMOS[(rng() * LOMOS.length) | 0];
        var by = y - bh;
        px(c, bx, by, bw, bh, col);
        px(c, bx, by, 1, bh, MAD_D);
        // Nervios dorados discretos (claro solo sobre y 100)
        var banda = by < 96 ? ORO : ORO_D;
        px(c, bx + 1, by + 3, bw - 2, 1, banda);
        if (bh > 16) px(c, bx + 1, y - 4, bw - 2, 1, banda);
        bx += bw + 1;
      }
    }
    // Zócalo inferior de la estantería
    px(c, x0, 224, w, 11, MAD);
    px(c, x0, 224, w, 2, MAD_L);
    px(c, x0, 233, w, 2, MAD_D);
  }

  function escalera(c, x) {
    // Riel dorado en la estantería izquierda
    px(c, 4, 42, 168, 2, ORO);
    px(c, 4, 42, 168, 1, ORO_L);
    // Largueros y peldaños en x 120
    px(c, x - 7, 42, 2, 193, MAD_L);
    px(c, x - 5, 42, 1, 193, MAD_D);
    px(c, x + 5, 42, 2, 193, MAD_L);
    px(c, x + 7, 42, 1, 193, MAD_D);
    // Ganchos de latón
    px(c, x - 8, 40, 4, 4, ORO_L);
    px(c, x + 4, 40, 4, 4, ORO_L);
    for (var ry = 56; ry < 230; ry += 14) {
      px(c, x - 5, ry, 10, 2, MAD_L);
      px(c, x - 5, ry + 2, 10, 1, MAD_D);
    }
  }

  function espejoPie(c, x0) {
    // Marco dorado x0..x0+52, y 58..200; interior cristal x0+6..x0+46, y 66..190
    var cx = x0 + 26;
    // Remate ovalado superior (sobre y 100)
    u.elipse(c, cx, 54, 15, 9, ORO);
    u.elipse(c, cx, 53, 12, 6, ORO_L);
    u.elipse(c, cx, 55, 7, 4, ORO_D);
    px(c, cx - 2, 42, 5, 4, ORO_L);
    // Marco principal
    px(c, x0, 58, 52, 142, ORO_D);
    px(c, x0 + 1, 59, 50, 42, ORO);
    px(c, x0 + 2, 60, 48, 36, ORO_L);
    px(c, x0 + 2, 100, 48, 98, ORO);
    px(c, x0 + 4, 62, 44, 134, ORO_D);
    // Sombra interior del bisel
    px(c, x0 + 5, 65, 42, 127, CRIS_D);
    // Cristal azul grisáceo (interior exacto: x0+6..x0+46, y 66..190)
    px(c, x0 + 6, 66, 40, 124, CRIS);
    // Reflejos diagonales tenues en el cristal
    for (var i = 0; i < 36; i++) {
      px(c, x0 + 8 + i, 74 + i, 2, 8, CRIS_L);
      if (i < 24) px(c, x0 + 18 + i, 128 + i, 1, 6, CRIS_L);
    }
    // Pie tallado y soportes hasta y 235
    px(c, x0 + 3, 200, 5, 35, MAD);
    px(c, x0 + 44, 200, 5, 35, MAD);
    px(c, x0 + 4, 200, 2, 35, ORO_D);
    px(c, x0 + 45, 200, 2, 35, ORO_D);
    px(c, x0 - 2, 229, 14, 6, MAD_D);
    px(c, x0 + 40, 229, 14, 6, MAD_D);
    px(c, x0 + 8, 214, 36, 3, ORO_D);
    px(c, cx - 5, 211, 10, 8, ORO_D);
  }

  function candelabro(c, x) {
    // Base y fuste hasta la luz en y 96
    px(c, x - 8, 231, 17, 4, ORO_D);
    px(c, x - 5, 226, 11, 5, ORO);
    px(c, x - 2, 114, 5, 112, ORO_D);
    px(c, x - 1, 114, 2, 112, ORO);
    px(c, x - 4, 152, 9, 3, ORO_D);
    px(c, x - 4, 188, 9, 3, ORO_D);
    // Brazos del candelabro (3 velas)
    px(c, x - 12, 110, 25, 3, ORO_D);
    px(c, x - 12, 106, 3, 6, ORO_D);
    px(c, x + 10, 106, 3, 6, ORO_D);
    px(c, x - 1, 104, 3, 10, ORO);
    // Platillos
    px(c, x - 14, 105, 7, 2, ORO);
    px(c, x - 3, 103, 7, 2, ORO);
    px(c, x + 8, 105, 7, 2, ORO);
    // Velas (punta en y 96..98)
    px(c, x - 12, 99, 3, 6, '#c2b696');
    px(c, x - 1, 97, 3, 6, '#d6caa6');
    px(c, x + 10, 99, 3, 6, '#c2b696');
  }

  function pilaLibros(c, x, yBase, sem) {
    var rng = u.crearRng(sem), y = yBase;
    for (var i = 0; i < 4; i++) {
      var w = 18 - i * 2 + ((rng() * 4) | 0);
      var h = 4 + (i % 2);
      var ox = x + ((rng() * 5) | 0);
      y -= h;
      px(c, ox, y, w, h, LOMOS[(sem + i) % LOMOS.length]);
      px(c, ox + 2, y + 1, w - 4, h - 2, '#9c9078');
      px(c, ox, y, 2, h, MAD_D);
    }
  }

  function construir(far, mid, near) {
    // FAR: muro azul noche 0..270, columnas, ventanal con Arco Parabólico, zócalo madera
    px(far, 0, 0, u.FAR_W, 165, MURO);
    // Molduras del muro
    px(far, 0, 0, u.FAR_W, 24, MURO_D);
    px(far, 0, 24, u.FAR_W, 3, ORO_D);
    for (var mx = 10; mx < u.FAR_W; mx += 70) {
      if (mx > 195 && mx < 345) continue;
      px(far, mx, 42, 42, 106, MURO_L);
      px(far, mx + 3, 45, 36, 100, MURO);
    }
    ventanal(far);
    for (var ci = 0; ci < COLUMNAS.length; ci++) columna(far, COLUMNAS[ci]);
    // Zócalo de madera desde y 165
    px(far, 0, 165, u.FAR_W, u.VH - 165, MAD_D);
    px(far, 0, 165, u.FAR_W, 4, MAD_L);
    px(far, 0, 169, u.FAR_W, 2, ORO_D);
    for (var zx = 8; zx < u.FAR_W; zx += 34) {
      px(far, zx, 176, 26, 48, MAD);
      px(far, zx + 2, 178, 22, 44, MAD_D);
    }
    px(far, 0, 232, u.FAR_W, 38, '#1a1010');

    // MID: dos estanterías monumentales, escalera, dos espejos de pie, centro abierto + balaustrada
    estanteria(mid, 0, 176, 71);
    estanteria(mid, 434, 610, 93);
    escalera(mid, 120);
    espejoPie(mid, 184);
    espejoPie(mid, 374);
    // Balaustrada baja en x 240..370, y 205..235 (centro transparente hasta y 205)
    px(mid, 240, 205, 130, 4, MAD_L);
    px(mid, 240, 209, 130, 2, MAD_D);
    for (var bx = 244; bx < 368; bx += 10) {
      px(mid, bx, 211, 4, 17, MAD);
      px(mid, bx, 211, 1, 17, MAD_L);
      px(mid, bx + 3, 211, 1, 17, MAD_D);
    }
    px(mid, 240, 228, 130, 7, MAD_D);
    px(mid, 240, 228, 130, 2, MAD);

    // Atril con libro abierto en x 262 (y 192..235)
    px(mid, 256, 231, 14, 4, MAD_D);
    px(mid, 261, 204, 4, 28, MAD);
    px(mid, 262, 204, 1, 28, MAD_L);
    px(mid, 253, 198, 20, 6, MAD);
    px(mid, 254, 194, 9, 5, '#b6aa90');
    px(mid, 263, 194, 9, 5, '#a2967c');
    px(mid, 262, 194, 1, 5, MAD_D);

    // Globo terráqueo en x 346 (y 196..235)
    px(mid, 339, 231, 15, 4, MAD_D);
    px(mid, 345, 220, 3, 12, MAD);
    px(mid, 341, 219, 11, 2, ORO_D);
    u.elipse(mid, 346, 207, 11, 11, ORO_D);
    u.elipse(mid, 346, 207, 9, 9, CRIS);
    px(mid, 341, 203, 5, 4, '#4f6240');
    px(mid, 348, 206, 5, 5, '#4f6240');
    px(mid, 343, 210, 4, 3, '#7a5a2c');
    px(mid, 345, 196, 3, 2, ORO);

    // Candelabros en x 150 y x 460
    candelabro(mid, CANDELABROS[0]);
    candelabro(mid, CANDELABROS[1]);

    // NEAR: parqué oscuro con brillo
    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#3a2822', alt: '#30211d', linea: '#1c1412', borde: '#5d3a2a', luz: '#4b332a',
      estilo: 'tablas', filas: 8, pasoX: 26, semilla: 314
    });
    // Brillo sutil del parqué
    near.save();
    near.globalAlpha = 0.22;
    px(near, 180, 240, 360, 4, '#6b4a3a');
    px(near, 240, 248, 240, 3, '#5d3a2a');
    near.restore();

    // Alfombra azul con ribete dorado en x 230..490, y 240..264
    u.trapecio(near, 236, 248, 240, 224, 272, 264, ORO_D);
    u.trapecio(near, 240, 240, 242, 230, 260, 262, '#1d2d56');
    u.trapecio(near, 244, 232, 244, 236, 248, 260, '#24356f');
    px(near, 244, 243, 232, 1, ORO);
    px(near, 236, 260, 248, 1, ORO);
    for (var rx = 256; rx < 464; rx += 26) {
      px(near, rx, 250, 8, 4, ORO_D);
      px(near, rx + 2, 251, 4, 2, '#16224f');
    }

    // Pilas de libros en extremos (x 20..100 y x 625..700, bajas <= 20 vpx sobre SUELO_VY)
    pilaLibros(near, 22, 244, 11);
    pilaLibros(near, 48, 242, 19);
    pilaLibros(near, 74, 245, 27);
    pilaLibros(near, 628, 243, 35);
    pilaLibros(near, 654, 245, 43);
    pilaLibros(near, 678, 242, 51);
  }

  function escenaEspejo(ctx, mx, my, mw, mh, t, offset) {
    var ciclo = (t + offset) % 480;
    var esc = Math.floor(ciclo / 160);
    var f = ciclo % 160;
    var fade = f < 24 ? f / 24 : f > 136 ? (160 - f) / 24 : 1;
    var alfa = 0.42 * fade;
    if (alfa <= 0.01) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(mx, my, mw, mh);
    ctx.clip();

    // Tinte suave de la visión en el cristal
    ctx.fillStyle = 'rgba(20,34,62,' + (alfa * 0.55).toFixed(3) + ')';
    ctx.fillRect(mx, my, mw, mh);

    var sil = 'rgba(208,226,248,' + alfa.toFixed(3) + ')';
    var silOsc = 'rgba(14,24,46,' + (alfa * 0.9).toFixed(3) + ')';
    var p = f / 160;

    if (esc === 0) {
      // Mar con velero
      var marY = my + 162;
      ctx.fillStyle = silOsc;
      ctx.fillRect(mx, marY, mw, mh - 162);
      ctx.fillStyle = sil;
      for (var w = 0; w < 4; w++) {
        var wx = mx + ((w * 24 + Math.round(f * 0.4)) % (mw + 16)) - 12;
        ctx.fillRect(wx, marY + 12 + w * 14, 18, 2);
      }
      var bx = Math.round(mx - 24 + p * (mw + 48));
      var by = marY - 4 + Math.round(Math.sin(f * 0.1) * 3);
      ctx.fillRect(bx, by, 34, 8);
      ctx.fillRect(bx + 6, by + 8, 22, 4);
      ctx.fillRect(bx + 15, by - 36, 2, 36);
      ctx.fillRect(bx + 17, by - 32, 12, 24);
      ctx.fillRect(bx + 4, by - 24, 10, 18);
    } else if (esc === 1) {
      // Tren entre cerros
      ctx.fillStyle = silOsc;
      ctx.fillRect(mx, my + 122, 34, 60);
      ctx.fillRect(mx + 22, my + 106, 36, 76);
      ctx.fillRect(mx + 48, my + 128, 36, 54);
      ctx.fillRect(mx, my + 174, mw, 74);
      var tx = Math.round(mx + mw + 16 - p * (mw + 96));
      var ty = my + 156;
      ctx.fillStyle = sil;
      ctx.fillRect(tx, ty + 4, 24, 12);
      ctx.fillRect(tx + 4, ty - 6, 5, 10);
      ctx.fillRect(tx + 14, ty - 2, 10, 6);
      ctx.fillRect(tx + 28, ty + 4, 22, 12);
      ctx.fillRect(tx + 54, ty + 4, 22, 12);
      // Humo del tren
      var hy = Math.round((f % 24) * 0.7);
      ctx.fillRect(tx + 6 + (hy >> 1), ty - 12 - hy, 6, 4);
      ctx.fillRect(tx + 14 + (hy >> 1), ty - 20 - hy, 8, 4);
    } else {
      // Chasqui corriendo
      ctx.fillStyle = silOsc;
      ctx.fillRect(mx, my + 184, mw, 64);
      ctx.fillRect(mx, my + 168, 36, 16);
      ctx.fillRect(mx + 48, my + 172, 32, 12);
      var cx = Math.round(mx - 14 + p * (mw + 28));
      var paso = Math.sin(f * 0.32);
      var cy = my + 144 + Math.round(Math.abs(paso) * -4);
      ctx.fillStyle = sil;
      ctx.fillRect(cx + 6, cy, 8, 8);          // cabeza
      ctx.fillRect(cx + 2, cy - 4, 6, 3);      // pluma / vincha
      ctx.fillRect(cx + 4, cy + 8, 10, 16);    // torso
      ctx.fillRect(cx + 14, cy + 10, 8, 3);    // brazo con pututu
      ctx.fillRect(cx - 2, cy + 12, 6, 3);
      var p1 = Math.round(paso * 8);
      ctx.fillRect(cx + 6 + p1, cy + 24, 4, 14);
      ctx.fillRect(cx + 6 - p1, cy + 24, 4, 14);
    }

    // Destello diagonal lento sobre el vidrio
    var brilloY = my + ((t * 1.1 + offset) % (mh + 80)) - 40;
    ctx.fillStyle = 'rgba(240,224,170,0.09)';
    ctx.fillRect(mx, Math.round(brilloY), mw, 8);

    ctx.restore();
  }

  function lejos(ctx, t, cam, inten, x) {
    // Rayo de luna suave entrando desde el ventanal
    var pulso = 0.045 + 0.015 * Math.sin(t * 0.025);
    ctx.fillStyle = 'rgba(243,236,200,' + pulso.toFixed(3) + ')';
    var baseX = x.far + 286 * 2;
    for (var i = 0; i < 12; i++) {
      var ry = 130 + i * 24;
      var rx = baseX - 50 - i * 16;
      var rw = 90 + i * 14;
      ctx.fillRect(Math.round(rx), ry, rw, 22);
    }
    // Destello de 4 estrellas dentro del ventanal
    for (var s = 0; s < 4; s++) {
      var a = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.05 + s * 1.7));
      ctx.fillStyle = 'rgba(243,236,200,' + a.toFixed(2) + ')';
      ctx.fillRect(x.far + (234 + s * 24) * 2, (56 + (s % 2) * 18) * 2, 2, 2);
    }
  }

  function animar(ctx, t, cam, inten, x) {
    // 1. Escenas en silueta dentro de ambos espejos (desfasadas 240 f, ciclo 480 f)
    escenaEspejo(ctx, x.mid + 190 * 2, 66 * 2, 40 * 2, 124 * 2, t, 0);
    escenaEspejo(ctx, x.mid + 380 * 2, 66 * 2, 40 * 2, 124 * 2, t, 240);

    // 2. Llamas y halos que laten en los candelabros (x 150 y x 460, luz en y 96)
    for (var c = 0; c < CANDELABROS.length; c++) {
      var cx = x.mid + CANDELABROS[c] * 2;
      var cy = 96 * 2;
      var lat = 0.8 + 0.2 * Math.sin(t * 0.11 + c * 2.5);
      var aHalo = (0.11 + 0.04 * inten) * lat;
      ctx.fillStyle = 'rgba(240,207,116,' + aHalo.toFixed(3) + ')';
      ctx.fillRect(cx - 34, cy - 22, 68, 44);
      ctx.fillStyle = 'rgba(255,214,120,' + (aHalo * 1.4).toFixed(3) + ')';
      ctx.fillRect(cx - 20, cy - 14, 40, 28);
      // 3 llamas (centro + brazos)
      var offs = [-22, 0, 22];
      for (var k = 0; k < 3; k++) {
        var sway = Math.round(Math.sin(t * 0.18 + c * 3 + k * 1.9));
        var fy = cy + (k === 1 ? -4 : 0);
        ctx.fillStyle = '#f0a848';
        ctx.fillRect(cx + offs[k] - 2 + sway, fy - 4, 4, 8);
        ctx.fillStyle = '#fff0b8';
        ctx.fillRect(cx + offs[k] - 1 + sway, fy - 2, 2, 4);
      }
    }

    // 3. Libro que flota y pasa página en x 305, y 80..92
    var lx = x.mid + 305 * 2;
    var ly = Math.round(172 + Math.sin(t * 0.05) * 10);
    var pf = (t % 90) / 90;
    ctx.fillStyle = 'rgba(240,207,116,0.16)';
    ctx.fillRect(lx - 26, ly - 10, 52, 24);
    // Tapas y hojas abiertas
    ctx.fillStyle = '#452a20';
    ctx.fillRect(lx - 18, ly + 4, 36, 4);
    ctx.fillStyle = '#d4c8a6';
    ctx.fillRect(lx - 16, ly, 15, 5);
    ctx.fillRect(lx + 1, ly, 15, 5);
    ctx.fillStyle = '#8f6a28';
    ctx.fillRect(lx - 1, ly + 1, 2, 6);
    // Página pasando de derecha a izquierda
    var pxPag = Math.round(lx + 14 - pf * 28);
    var pyPag = Math.round(ly - Math.sin(pf * Math.PI) * 12);
    ctx.fillStyle = '#f3ecc8';
    ctx.fillRect(pxPag - 2, pyPag, 4, 8);

    // 4. Motas doradas flotando
    ctx.fillStyle = 'rgba(240,207,116,0.48)';
    for (var m = 0; m < 12; m++) {
      var mx = ((u.hash01(m * 13 + 5) * 1000 + t * (0.28 + (m % 3) * 0.14)) % 1000) - 20;
      var my = 150 + u.hash01(m * 29 + 3) * 280 + Math.sin(t * 0.04 + m * 1.4) * 10;
      ctx.fillRect(Math.round(mx), Math.round(my), 3, 2);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    // Sombra inferior y borde de alfombra (alfa <= 0.4, recortado a y > 500)
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#0e0a16';
    ctx.fillRect(0, 526, 960, 14);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#8f6a28';
    ctx.fillRect(x.near + 224 * 2, 522, 272 * 2, 4);
  }

  BL.escenarios.registrar('biblioteca', {
    construir: construir,
    lejos: lejos,
    animar: animar,
    frente: frente,
    velo: { color: '#0e1022', alfa: 0.22 }
  });
})();
