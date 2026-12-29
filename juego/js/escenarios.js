(function () {
  'use strict';

  var BL = (window.BL = window.BL || {});

  var IDS = [
    'lima',
    'trujillo',
    'piura',
    'cusco',
    'arequipa',
    'puno',
    'huancayo',
    'iquitos'
  ];

  var IDS_MAPA = {
    lima: true,
    trujillo: true,
    piura: true,
    cusco: true,
    arequipa: true,
    puno: true,
    huancayo: true,
    iquitos: true
  };
  // Sedes de los jefes: sin fondo integrado; si falta su archivo se usa el de respaldo
  var RESPALDO = { biblioteca: 'lima', dudas: 'lima', pitucorp: 'lima' };

  // Escala de pixel arcade 90s: 1 pixel virtual = 2x2 pixeles logicos (480x270 -> 960x540)
  var S = 2;
  var W_LOG = 960;
  var H_LOG = 540;
  var VH = 270;
  var SUELO_VY = 235; // 235 * 2 = 470

  // Anchos virtuales por capa (incluyen margen de 10 vpx = 20 px a cada lado)
  var FAR_W = 544;  // 1088 px -> cubre camX 0..440 con paralaje 0.2
  var MID_W = 610;  // 1220 px -> cubre camX 0..440 con paralaje 0.5
  var NEAR_W = 720; // 1440 px -> cubre camX 0..440 con paralaje 1.0
  var MARGEN_PX = 20;

  var cache = {};

  // ---------- Utilidades deterministicas ----------

  function resolverId(id) {
    if (typeof id === 'string' && RESPALDO[id]) return REGISTRO[id] ? id : RESPALDO[id];
    return typeof id === 'string' && IDS_MAPA[id] ? id : 'lima';
  }

  function crearRng(semilla) {
    var a = semilla | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hash01(n) {
    var x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
  }

  function clamp(v, mn, mx) {
    return v < mn ? mn : v > mx ? mx : v;
  }

  function crearCapa(w, h) {
    var cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    var c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    return { cv: cv, c: c };
  }

  // ---------- Primitivas pixel art (en coordenadas virtuales) ----------

  function px(c, x, y, w, h, col) {
    if (w <= 0 || h <= 0) return;
    c.fillStyle = col;
    c.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  function ditherCielo(c, w, y0, y1, colores) {
    var n = colores.length;
    if (n === 0) return;
    var alto = y1 - y0;
    var banda = alto / n;
    for (var i = 0; i < n; i++) {
      var by0 = Math.floor(y0 + i * banda);
      var by1 = i === n - 1 ? y1 : Math.floor(y0 + (i + 1) * banda);
      px(c, 0, by0, w, by1 - by0, colores[i]);
      if (i < n - 1) {
        var cSig = colores[i + 1];
        var dY = by1 - 3;
        c.fillStyle = cSig;
        for (var x = 0; x < w; x += 2) {
          c.fillRect(x, dY + 1, 1, 1);
          c.fillRect(x + 1, dY + 2, 1, 1);
          if ((x & 2) === 0) {
            c.fillRect(x, dY, 1, 1);
          }
        }
        c.fillStyle = colores[i];
        for (var x2 = 0; x2 < w; x2 += 2) {
          c.fillRect(x2 + 1, by1, 1, 1);
          if ((x2 & 2) === 0) {
            c.fillRect(x2, by1 + 1, 1, 1);
          }
        }
      }
    }
  }

  function dibujarNube(c, x, y, w, h, cTop, cMid, cBot) {
    var ix = x | 0;
    var iy = y | 0;
    var iw = w | 0;
    var ih = h | 0;
    px(c, ix + 3, iy + ih - 3, iw - 6, 3, cBot);
    px(c, ix + 1, iy + ih - 5, iw - 2, 3, cMid);
    px(c, ix + 4, iy + ih - 7, iw - 8, 4, cMid);
    px(c, ix + Math.floor(iw * 0.15), iy + 2, Math.floor(iw * 0.35), ih - 5, cTop);
    px(c, ix + Math.floor(iw * 0.38), iy, Math.floor(iw * 0.34), ih - 4, cTop);
    px(c, ix + Math.floor(iw * 0.62), iy + 3, Math.floor(iw * 0.26), ih - 6, cTop);
    px(c, ix + 2, iy + ih - 3, iw - 4, 1, cBot);
  }

  function dibujarCordillera(c, w, baseY, semilla, amp, paso, cLit, cMid, cShad, nieveY) {
    var rng = crearRng(semilla);
    var puntos = [];
    var x;
    for (x = -paso; x <= w + paso * 2; x += paso) {
      var h = Math.floor(rng() * amp * 0.72 + amp * 0.28);
      puntos.push({ x: x, y: baseY - h });
    }
    for (var i = 0; i < puntos.length - 1; i++) {
      var p1 = puntos[i];
      var p2 = puntos[i + 1];
      var sx0 = Math.max(0, p1.x);
      var sx1 = Math.min(w, p2.x);
      var subiendo = p2.y < p1.y;
      var colSlope = subiendo ? cLit : cShad;
      for (x = sx0; x < sx1; x++) {
        var frac = (x - p1.x) / (p2.x - p1.x);
        var py = Math.floor(p1.y + (p2.y - p1.y) * frac);
        var alt = baseY - py;
        if (alt <= 0) continue;
        px(c, x, py, 1, alt, cMid);
        var anchoFacet = Math.max(2, Math.floor(alt * 0.38));
        px(c, x, py, 1, Math.min(alt, anchoFacet), colSlope);
        if (nieveY !== null && py < nieveY) {
          var nH = Math.min(alt, (nieveY - py) + ((x * 7 + i * 3) & 3));
          px(c, x, py, 1, nH, subiendo ? '#eef4fa' : '#b7c7dc');
        }
      }
    }
  }

  function dibujarFollaje(c, cx, cy, rx, ry, semilla, cDark, cMid, cLit) {
    var rng = crearRng(semilla);
    var n = Math.max(10, Math.floor((rx * ry) / 14));
    for (var i = 0; i < n; i++) {
      var ang = rng() * Math.PI * 2;
      var dist = Math.sqrt(rng());
      var ox = Math.floor(cx + Math.cos(ang) * rx * dist);
      var oy = Math.floor(cy + Math.sin(ang) * ry * dist);
      var bw = 3 + ((rng() * 5) | 0);
      var bh = 2 + ((rng() * 4) | 0);
      px(c, ox - (bw >> 1), oy - (bh >> 1), bw, bh, cDark);
    }
    for (var j = 0; j < n; j++) {
      var ang2 = rng() * Math.PI * 2;
      var dist2 = Math.sqrt(rng()) * 0.88;
      var ox2 = Math.floor(cx + Math.cos(ang2) * rx * dist2);
      var oy2 = Math.floor(cy - 1 + Math.sin(ang2) * ry * dist2);
      var bw2 = 2 + ((rng() * 4) | 0);
      var bh2 = 2 + ((rng() * 3) | 0);
      px(c, ox2 - (bw2 >> 1), oy2 - (bh2 >> 1), bw2, bh2, cMid);
    }
    for (var k = 0; k < Math.floor(n * 0.55); k++) {
      var ox3 = Math.floor(cx + (rng() - 0.55) * rx * 1.3);
      var oy3 = Math.floor(cy - ry * 0.25 + (rng() - 0.55) * ry * 0.9);
      px(c, ox3, oy3, 2 + ((rng() * 3) | 0), 2, cLit);
    }
  }

  function dibujarTejado(c, x, y, w, h, cBase, cLit, cDark) {
    px(c, x, y, w, h, cBase);
    for (var row = 0; row < h; row += 3) {
      var yy = y + row;
      px(c, x, yy + 2, w, 1, cDark);
      for (var tx = x + ((row & 1) ? 2 : 0); tx < x + w - 2; tx += 5) {
        px(c, tx, yy, 3, 1, cLit);
        px(c, tx + 3, yy + 1, 1, 1, cDark);
      }
    }
    px(c, x - 1, y + h - 1, w + 2, 2, cDark);
  }

  function dibujarPalmera(c, x, baseY, alto, curva, cTronco, cTroncoLit, cHojaDark, cHojaLit) {
    var segs = Math.max(8, Math.floor(alto / 4));
    var tx = x;
    var ty = baseY;
    for (var i = 0; i < segs; i++) {
      var t = i / segs;
      var nx = x + Math.round(Math.sin(t * 1.4) * curva);
      var ny = baseY - Math.round(t * alto);
      var gw = Math.max(2, Math.round(4 - t * 2));
      px(c, nx, ny - 4, gw, 5, cTronco);
      px(c, nx, ny - 4, 1, 4, cTroncoLit);
      if ((i & 1) === 0) px(c, nx, ny - 1, gw, 1, '#1e1612');
      tx = nx;
      ty = ny - 4;
    }
    var ramas = [
      [-18, 6], [-15, -3], [-8, -9], [2, -10],
      [11, -7], [17, -1], [19, 7], [10, 8], [-10, 9]
    ];
    for (var r = 0; r < ramas.length; r++) {
      var rx = ramas[r][0];
      var ry = ramas[r][1];
      var pasos = 7;
      for (var p = 1; p <= pasos; p++) {
        var f = p / pasos;
        var fx = Math.round(tx + rx * f);
        var fy = Math.round(ty + ry * f + f * f * 4);
        var fw = Math.max(2, 4 - Math.floor(f * 2));
        px(c, fx - 1, fy, fw, 2, cHojaDark);
        if (p < pasos) px(c, fx - 1, fy - 1, fw, 1, cHojaLit);
      }
    }
  }

  function dibujarFarol(c, x, yPosteTop, baseY, cHierro, cLuz, cHalo) {
    px(c, x - 2, baseY - 3, 5, 3, cHierro);
    px(c, x - 1, yPosteTop, 3, baseY - yPosteTop, cHierro);
    px(c, x - 4, yPosteTop + 3, 9, 1, cHierro);
    px(c, x - 3, yPosteTop - 5, 7, 6, cHierro);
    px(c, x - 2, yPosteTop - 4, 5, 4, cLuz);
    px(c, x - 1, yPosteTop - 3, 3, 2, '#fffbe0');
    px(c, x - 4, yPosteTop - 6, 9, 1, cHierro);
    px(c, x - 1, yPosteTop - 8, 3, 2, cHierro);
    c.save();
    c.globalAlpha = 0.22;
    px(c, x - 7, yPosteTop - 8, 15, 13, cHalo);
    c.globalAlpha = 0.11;
    px(c, x - 12, yPosteTop - 12, 25, 21, cHalo);
    c.restore();
  }

  function aplicarBandaLegibilidad(c, w, y0, y1, colOscuro, alfaMax) {
    c.save();
    var alto = y1 - y0;
    var pasos = 18;
    for (var i = 0; i < pasos; i++) {
      var t = i / (pasos - 1);
      // Curva suave: fuerte en el centro donde estan los luchadores, suave en bordes
      var perfil = Math.sin(t * Math.PI);
      var a = alfaMax * (0.35 + 0.65 * perfil);
      var ry0 = Math.floor(y0 + (i * alto) / pasos);
      var ry1 = Math.floor(y0 + ((i + 1) * alto) / pasos);
      c.globalAlpha = a;
      c.fillStyle = colOscuro;
      c.fillRect(0, ry0, w, ry1 - ry0);
    }
    c.restore();
  }

  function dibujarSueloPerspectiva(c, w, y0, y1, vx, opts) {
    var alto = y1 - y0;
    var cBase = opts.base;
    var cAlt = opts.alt;
    var cLinea = opts.linea;
    var cBorde = opts.borde;
    var cLuz = opts.luz || null;
    var estilo = opts.estilo || 'adoquin';
    var filas = opts.filas || 8;
    var pasoX = opts.pasoX || 24;
    var rng = crearRng(opts.semilla || 101);

    // Base del suelo
    px(c, 0, y0, w, alto, cBase);

    // Franjas horizontales con acortamiento en perspectiva
    var ys = [];
    for (var i = 0; i <= filas; i++) {
      var f = i / filas;
      var py = Math.round(y0 + alto * (f * f * 0.62 + f * 0.38));
      ys.push(py);
    }

    for (var r = 0; r < filas; r++) {
      var ry0 = ys[r];
      var ry1 = ys[r + 1];
      if (ry1 <= ry0) continue;
      if ((r & 1) === 1) {
        px(c, 0, ry0, w, ry1 - ry0, cAlt);
      }

      // Variacion de baldosas/adoquines por fila
      if (estilo === 'sillar' || estilo === 'mosaico' || estilo === 'azulejo') {
        var factor = 0.55 + (r / filas) * 0.95;
        var anchoTile = Math.max(8, Math.round(pasoX * factor));
        for (var tx = -anchoTile; tx < w + anchoTile; tx += anchoTile) {
          var colIdx = Math.floor((tx + r * (anchoTile >> 1)) / anchoTile);
          if ((colIdx & 1) === 0 && estilo === 'sillar') {
            px(c, tx, ry0, anchoTile, ry1 - ry0, cAlt);
          } else if (estilo === 'mosaico' || estilo === 'azulejo') {
            if ((colIdx & 1) === 0 && cLuz) {
              px(c, tx + 2, ry0 + 1, Math.max(2, anchoTile - 4), Math.max(1, ry1 - ry0 - 2), cLuz);
            }
          }
        }
      } else if (estilo === 'totora') {
        // Entramado de juncos de totora
        for (var jx = 0; jx < w; jx += 4) {
          var off = ((jx * 3 + r * 5) & 3);
          px(c, jx, ry0 + (off % Math.max(1, ry1 - ry0)), 3, 1, cAlt);
          if (cLuz && rng() > 0.65) {
            px(c, jx + 1, ry0, 2, 1, cLuz);
          }
        }
      } else if (estilo === 'tablas') {
        if (cLuz && (r & 1) === 0) {
          px(c, 0, ry0, w, 1, cLuz);
        }
      }
      // Linea horizontal de junta
      px(c, 0, ry0, w, 1, cLinea);
    }

    // Lineas de perspectiva convergentes hacia (vx, y0 - prof)
    var prof = 58;
    var fTop = prof / (prof + alto);
    c.fillStyle = cLinea;
    for (var bx = -240; bx <= w + 240; bx += pasoX) {
      var xTop = vx + (bx - vx) * fTop;
      var steps = alto;
      for (var s = 0; s < steps; s++) {
        var frac = s / steps;
        var lx = Math.round(xTop + (bx - xTop) * frac);
        if (lx >= 0 && lx < w) {
          c.fillRect(lx, y0 + s, 1, 1);
          if (estilo === 'tablas' && cLuz && lx + 1 < w && (s & 1) === 0) {
            c.fillStyle = cLuz;
            c.fillRect(lx + 1, y0 + s, 1, 1);
            c.fillStyle = cLinea;
          }
        }
      }
    }

    // Grano pixel sutil para textura organica arcade
    var motas = Math.floor(w * 0.45);
    for (var m = 0; m < motas; m++) {
      var mx = (rng() * w) | 0;
      var my = y0 + 2 + ((rng() * (alto - 3)) | 0);
      px(c, mx, my, 1 + ((rng() * 2) | 0), 1, rng() > 0.5 ? cLinea : (cLuz || cAlt));
    }

    // Sardinel / borde superior del suelo para anclar los pies
    px(c, 0, y0 - 2, w, 2, cBorde);
    px(c, 0, y0, w, 1, cLuz || cAlt);
    c.save();
    c.globalAlpha = 0.28;
    px(c, 0, y0 + 1, w, 3, '#08060c');
    c.restore();
  }

  // ---------- Primitivas extra para sedes externas ----------

  function elipse(c, cx, cy, rx, ry, col) {
    for (var y = -ry; y <= ry; y++) {
      var m = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry || 1))));
      px(c, cx - m, cy + y, m * 2 + 1, 1, col);
    }
  }

  // Trapecio de lados rectos; con wTop = 0 es un triángulo. xTop/xBot = borde izquierdo de cada base
  function trapecio(c, xTop, wTop, yTop, xBot, wBot, yBot, col) {
    var h = yBot - yTop;
    for (var i = 0; i < h; i++) {
      var f = h > 1 ? i / (h - 1) : 1;
      px(c, Math.round(xTop + (xBot - xTop) * f), yTop + i, Math.max(1, Math.round(wTop + (wBot - wTop) * f)), 1, col);
    }
  }

  function linea(c, x0, y0, x1, y1, col, grosor) {
    var n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0)), g = grosor || 1;
    for (var i = 0; i <= n; i++) px(c, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), g, g, col);
  }

  // Vano con arco de medio punto: relleno col y rosca opcional colBorde
  function vano(c, x, yTop, w, yBase, col, colBorde) {
    var r = w / 2;
    for (var i = -2; i < w + 2; i++) {
      var d = i + 0.5 - r, dentro = i >= 0 && i < w;
      var e = Math.sqrt(Math.max(0, (r + 2) * (r + 2) - d * d));
      if (colBorde) px(c, x + i, Math.round(yTop + r - e), 1, yBase - Math.round(yTop + r - e), colBorde);
      if (dentro) {
        var k = Math.round(yTop + r - Math.sqrt(Math.max(0, r * r - d * d)));
        px(c, x + i, k, 1, yBase - k, col);
      }
    }
  }

  // Muro de piedras irregulares. o = {tonos:[...], junta, luz, sombra, alto:10, ancho:16, semilla}
  function muro(c, x, y, w, h, o) {
    var rng = crearRng(o.semilla || 7), yy = y, am = o.alto || 10, an = o.ancho || 16;
    px(c, x, y, w, h, o.junta);
    while (yy < y + h) {
      var ah = Math.min(y + h - yy, am + ((rng() * am * 0.5) | 0)), xx = x;
      while (xx < x + w) {
        var aw = Math.min(x + w - xx, an + ((rng() * an * 0.8) | 0));
        px(c, xx + 1, yy + 1, aw - 1, ah - 1, o.tonos[(rng() * o.tonos.length) | 0]);
        if (o.luz) px(c, xx + 1, yy + 1, aw - 2, 1, o.luz);
        if (o.sombra) px(c, xx + 1, yy + ah - 1, aw - 1, 1, o.sombra);
        xx += aw;
      }
      yy += ah;
    }
  }

  // ---------- Personajes genericos de fondo (animados, sin identidad) ----------

  function dibujarEspectador(ctx, x, y, colRopa, colPelo, colAcento, fase, estilo) {
    var bob = Math.sin(fase) > 0.35 ? -2 : 0;
    var sx = Math.round(x);
    var sy = Math.round(y + bob);
    // Sombra
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(sx - 6, Math.round(y) + 22, 16, 4);
    // Piernas
    ctx.fillStyle = '#1e1c28';
    ctx.fillRect(sx - 2, sy + 14, 4, 10);
    ctx.fillRect(sx + 4, sy + 14, 4, 10);
    // Torso
    ctx.fillStyle = colRopa;
    ctx.fillRect(sx - 4, sy + 2, 14, 14);
    ctx.fillStyle = colAcento;
    ctx.fillRect(sx - 2, sy + 6, 10, 4);
    // Brazos
    var brazoUp = estilo === 'anima' && Math.sin(fase * 1.5) > 0.2 ? -4 : 0;
    ctx.fillStyle = colRopa;
    ctx.fillRect(sx - 6, sy + 4 + brazoUp, 2, 8);
    ctx.fillRect(sx + 10, sy + 4 - brazoUp, 2, 8);
    // Cabeza generica
    ctx.fillStyle = '#c89b78';
    ctx.fillRect(sx - 1, sy - 8, 8, 10);
    ctx.fillStyle = colPelo;
    ctx.fillRect(sx - 2, sy - 10, 10, 4);
    if (estilo === 'sombrero') {
      ctx.fillStyle = colAcento;
      ctx.fillRect(sx - 5, sy - 10, 16, 2);
      ctx.fillRect(sx - 2, sy - 14, 10, 4);
    } else if (estilo === 'lee') {
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(sx - 2, sy + 4, 10, 6);
    }
  }

  // ====================================================================
  // 1. LIMA — Malecon con puestos de libros al atardecer
  // ====================================================================

  function construirLima() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo atardecer pacifico + sol + Isla San Lorenzo + mar
    ditherCielo(far.c, FAR_W, 0, 142, [
      '#1a1438', '#2c1e4f', '#52295e', '#883a62', '#bc5454', '#df7f4c', '#f2b15c'
    ]);

    // Sol poniente estilo arcade con franjas horizontales
    var sunX = 272;
    var sunY = 122;
    for (var sy = -24; sy <= 24; sy++) {
      var yy = sunY + sy;
      if (yy >= 142) continue;
      if (sy > 8 && (sy & 3) === 0) continue; // cortes horizontales retro
      var half = Math.floor(Math.sqrt(Math.max(0, 24 * 24 - sy * sy)));
      var colSol = sy < -6 ? '#fff2b0' : sy < 8 ? '#ffd068' : '#f28c44';
      px(far.c, sunX - half, yy, half * 2, 1, colSol);
    }

    // Nubes bajas doradas
    dibujarNube(far.c, 42, 44, 78, 13, '#f0a668', '#a84f60', '#5a2c54');
    dibujarNube(far.c, 180, 32, 62, 11, '#f4b572', '#b85c62', '#643258');
    dibujarNube(far.c, 348, 50, 94, 14, '#eba066', '#9c4b62', '#50284e');
    dibujarNube(far.c, 456, 36, 66, 11, '#e89862', '#8a435d', '#48244a');

    // Mar Pacifico al atardecer
    ditherCielo(far.c, FAR_W, 142, 238, [
      '#613354', '#48294c', '#362344', '#281d3a', '#1e1830'
    ]);

    // Silueta Isla San Lorenzo y acantilados Costa Verde
    dibujarCordillera(far.c, 190, 145, 11, 20, 18, '#4a2b4b', '#3a2240', '#2b1a34', null);
    px(far.c, 370, 136, 174, 14, '#36223f');
    px(far.c, 408, 126, 136, 16, '#2d1c36');
    px(far.c, 448, 118, 96, 12, '#24162e');
    // Lucecitas lejanas en la bahia
    var rngL = crearRng(12);
    for (var fl = 0; fl < 34; fl++) {
      var lx = 382 + ((rngL() * 155) | 0);
      var ly = 128 + ((rngL() * 14) | 0);
      px(far.c, lx, ly, 1, 1, fl % 3 === 0 ? '#ffd884' : '#f0a060');
    }

    // MID: Baranda del malecon, puestos de libros, palmeras y faroles
    // Muro bajo y baranda mirando al mar
    px(mid.c, 0, 206, MID_W, 30, '#362b38');
    px(mid.c, 0, 204, MID_W, 3, '#5c4b58');
    px(mid.c, 0, 188, MID_W, 2, '#4d3e4b');
    for (var bx = 4; bx < MID_W; bx += 8) {
      px(mid.c, bx, 190, 2, 14, '#443646');
    }
    // Pilares del malecon
    for (var pil = 24; pil < MID_W; pil += 116) {
      px(mid.c, pil - 4, 184, 10, 52, '#4e414c');
      px(mid.c, pil - 5, 182, 12, 3, '#6c5a64');
      px(mid.c, pil + 4, 185, 2, 50, '#2d2330');
    }

    // Palmeras costeras en silueta suave
    dibujarPalmera(mid.c, 34, 212, 118, -12, '#3a2c38', '#523e4a', '#242934', '#38414b');
    dibujarPalmera(mid.c, 566, 212, 112, 14, '#3a2c38', '#523e4a', '#242934', '#38414b');

    // 4 Puestos de libros originales (colores contenidos y sombreados para legibilidad)
    var puestos = [
      { x: 64, w: 94, t1: '#6e333c', t2: '#9a7e6e', madera: '#452d26' },
      { x: 186, w: 102, t1: '#2e525c', t2: '#8e8474', madera: '#3c2a24' },
      { x: 326, w: 100, t1: '#744830', t2: '#988672', madera: '#422c24' },
      { x: 454, w: 96, t1: '#4d395e', t2: '#8c7e74', madera: '#3d2a26' }
    ];
    var rngB = crearRng(14);
    var colLibros = ['#8a4042', '#3f6270', '#8c6e3b', '#526b47', '#6c4968', '#8f593c', '#7c7666'];

    for (var pi = 0; pi < puestos.length; pi++) {
      var p = puestos[pi];
      var py = 148;
      var ph = 87;
      // Interior oscuro del puesto
      px(mid.c, p.x + 4, py + 12, p.w - 8, ph - 12, '#211924');
      // Estructura de madera
      px(mid.c, p.x + 2, py + 10, 4, ph - 10, p.madera);
      px(mid.c, p.x + p.w - 6, py + 10, 4, ph - 10, p.madera);
      px(mid.c, p.x + 2, py + 52, p.w - 4, 4, '#563a30');
      px(mid.c, p.x + 4, py + 56, p.w - 8, ph - 56, '#332222');
      // Estantes con lomos de libros
      for (var est = 0; est < 3; est++) {
        var ey = py + 22 + est * 10;
        px(mid.c, p.x + 6, ey + 8, p.w - 12, 2, '#533930');
        var lx2 = p.x + 8;
        while (lx2 < p.x + p.w - 10) {
          var bw = 2 + ((rngB() * 3) | 0);
          var bh = 5 + ((rngB() * 3) | 0);
          var lc = colLibros[(rngB() * colLibros.length) | 0];
          px(mid.c, lx2, ey + 8 - bh, bw, bh, lc);
          lx2 += bw + 1;
        }
      }
      // Pilas de libros sobre el mostrador
      for (var pil2 = 0; pil2 < 4; pil2++) {
        var px2 = p.x + 12 + pil2 * 20;
        px(mid.c, px2, py + 47, 11, 5, colLibros[(pi + pil2) % colLibros.length]);
        px(mid.c, px2 + 1, py + 44, 9, 3, '#9a8b74');
      }
      // Toldo a rayas
      for (var sx = 0; sx < p.w; sx += 8) {
        var tc = ((sx / 8) & 1) === 0 ? p.t1 : p.t2;
        px(mid.c, p.x + sx, py, Math.min(8, p.w - sx), 13, tc);
        px(mid.c, p.x + sx, py + 12, Math.min(8, p.w - sx), 3, '#1f1622');
        px(mid.c, p.x + sx + 1, py + 12, Math.max(1, Math.min(6, p.w - sx - 2)), 2, tc);
      }
      // Cartelito generico de libro abierto (sin marcas)
      px(mid.c, p.x + (p.w >> 1) - 10, py - 9, 20, 8, '#4a3228');
      px(mid.c, p.x + (p.w >> 1) - 8, py - 7, 7, 4, '#c7b89c');
      px(mid.c, p.x + (p.w >> 1) + 1, py - 7, 7, 4, '#b8a68a');
    }

    // Faroles antiguos del malecon
    dibujarFarol(mid.c, 172, 134, 235, '#251e28', '#ffcf76', '#ffa048');
    dibujarFarol(mid.c, 308, 134, 235, '#251e28', '#ffcf76', '#ffa048');
    dibujarFarol(mid.c, 440, 134, 235, '#251e28', '#ffcf76', '#ffa048');

    // Enredadera de buganvilias oscurecidas en extremos
    dibujarFollaje(mid.c, 16, 198, 22, 14, 19, '#1f2b28', '#2d3f34', '#7a334e');
    dibujarFollaje(mid.c, 594, 198, 24, 15, 20, '#1f2b28', '#2d3f34', '#7a334e');

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#1a1326', 0.24);

    // NEAR: Paseo adoquinado / mosaico del malecon
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#4c434d',
      alt: '#3e3640',
      linea: '#28222c',
      borde: '#6f616a',
      luz: '#635660',
      estilo: 'mosaico',
      filas: 8,
      pasoX: 28,
      semilla: 105
    });
    // Cajas de madera con libros en extremos fuera del centro de combate
    px(near.c, 16, SUELO_VY - 16, 22, 16, '#4b3124');
    px(near.c, 18, SUELO_VY - 14, 18, 3, '#684734');
    px(near.c, 20, SUELO_VY - 21, 14, 5, '#7e4246');
    px(near.c, NEAR_W - 42, SUELO_VY - 15, 24, 15, '#4b3124');
    px(near.c, NEAR_W - 38, SUELO_VY - 20, 16, 5, '#44606e');

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function lejosLima(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;

    // 1. Destellos del sol sobre el Pacifico
    for (var i = 0; i < 22; i++) {
      var fila = i % 7;
      var py = 290 + fila * 14;
      var ancho = 24 - fila * 2 + Math.round(Math.sin(t * 0.08 * vel + i * 1.7) * 6);
      var px0 = farOff + 544 + Math.round(Math.sin(t * 0.04 + i * 2.3) * (24 + fila * 10)) - (ancho >> 1);
      ctx.fillStyle = fila < 3 ? 'rgba(255, 222, 130, 0.72)' : 'rgba(240, 146, 86, 0.45)';
      ctx.fillRect(px0, py, ancho, 2);
    }
  }

  function animarLima(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 2. Gaviotas cruzando el cielo del atardecer
    for (var g = 0; g < 4; g++) {
      var gx = farOff + (((t * (0.45 + g * 0.08) + g * 240) % 1160) - 40);
      var gy = 76 + g * 26 + Math.round(Math.sin(t * 0.06 + g * 1.9) * 8);
      var ala = Math.sin(t * 0.22 + g * 2.1) > 0 ? -4 : 2;
      ctx.fillStyle = '#331d3a';
      ctx.fillRect(Math.round(gx), gy, 8, 2);
      ctx.fillRect(Math.round(gx) - 6, gy + ala, 6, 2);
      ctx.fillRect(Math.round(gx) + 8, gy + ala, 6, 2);
    }

    // 3. Guirnalda de foquitos calidos oscilando entre puestos + lectores genericos
    var tramos = [
      [160, 186],
      [290, 326],
      [428, 454]
    ];
    for (var tr = 0; tr < tramos.length; tr++) {
      var x1 = midOff + tramos[tr][0] * 2;
      var x2 = midOff + tramos[tr][1] * 2;
      for (var b = 1; b <= 5; b++) {
        var frac = b / 6;
        var bx = Math.round(x1 + (x2 - x1) * frac);
        var sag = Math.round(Math.sin(frac * Math.PI) * 14 + Math.sin(t * 0.07 * vel + b + tr) * 2);
        var by = 304 + sag;
        var pulso = 0.55 + 0.45 * Math.sin(t * 0.1 + b * 1.3 + tr);
        ctx.fillStyle = 'rgba(255, 212, 118, ' + (0.28 * pulso).toFixed(2) + ')';
        ctx.fillRect(bx - 4, by - 4, 10, 10);
        ctx.fillStyle = '#ffe599';
        ctx.fillRect(bx, by, 2, 2);
      }
    }

    // Lectores hojeando libros en los puestos
    dibujarEspectador(ctx, midOff + 220, 412, '#4a3d52', '#1c1824', '#8c6852', t * 0.06 * vel, 'lee');
    dibujarEspectador(ctx, midOff + 746, 414, '#3d5258', '#241b1e', '#9a7a56', t * 0.07 * vel + 2, 'lee');
    dibujarEspectador(ctx, midOff + 980, 412, '#5c3c44', '#1d1924', '#8e7c64', t * 0.05 * vel + 4, 'anima');

    // 4. Petalos de buganvilia llevados por la brisa marina
    for (var pt = 0; pt < 7; pt++) {
      var ptx = ((pt * 173 + t * (0.9 + (pt % 3) * 0.25) * vel) % 1020) - 30;
      var pty = 180 + ((pt * 67 + t * 0.4) % 270) + Math.sin(t * 0.08 + pt) * 8;
      ctx.fillStyle = pt % 2 === 0 ? 'rgba(208, 86, 126, 0.7)' : 'rgba(242, 166, 124, 0.6)';
      ctx.fillRect(Math.round(ptx), Math.round(pty), 4, 2);
    }
  }

  function frenteLima(ctx, t, camX) {
    var nearOff = Math.round(-camX) - MARGEN_PX;
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#181022';
    ctx.fillRect(0, 526, W_LOG, 14);
    ctx.globalAlpha = 0.48;
    for (var i = 0; i < 16; i++) {
      var gx = nearOff + 36 + i * 88;
      var sway = Math.round(Math.sin(t * 0.05 + i) * 3);
      ctx.fillStyle = '#241d2e';
      ctx.fillRect(gx + sway, 514, 4, 26);
      ctx.fillRect(gx + 6 - sway, 520, 4, 20);
    }
    // Petalos bajos suaves
    ctx.globalAlpha = 0.5;
    for (var p = 0; p < 5; p++) {
      var pxp = ((p * 211 + t * 1.3) % 980) - 10;
      var pyp = 508 + ((p * 17 + Math.round(Math.sin(t * 0.09 + p) * 6)) % 24);
      ctx.fillStyle = '#d4688c';
      ctx.fillRect(Math.round(pxp), pyp, 4, 2);
    }
  }

  // ====================================================================
  // 2. TRUJILLO — Plaza colonial de colores
  // ====================================================================

  function construirTrujillo() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo norteno claro + cerros costeros + torres de catedral
    ditherCielo(far.c, FAR_W, 0, 175, [
      '#2464a4', '#3882bf', '#5aa0d0', '#8ac0dc', '#c6d9d4', '#ebd9b4'
    ]);
    dibujarNube(far.c, 36, 26, 86, 15, '#fffdf4', '#e4ecf2', '#b9cce0');
    dibujarNube(far.c, 224, 18, 98, 16, '#fffdf4', '#e6eef4', '#bccfe2');
    dibujarNube(far.c, 412, 32, 78, 14, '#fffdf4', '#e0eaf0', '#b4c8dc');

    // Base de horizonte para cobertura total
    px(far.c, 0, 174, FAR_W, VH - 174, '#4c5468');
    // Cerros lejanos del valle Moche
    dibujarCordillera(far.c, FAR_W, 185, 22, 34, 30, '#8d9cb0', '#738298', '#5d6b80', null);

    // Campanarios y cupula coloniales en lejania
    var torres = [110, 146, 392];
    for (var ti = 0; ti < torres.length; ti++) {
      var tx = torres[ti];
      px(far.c, tx, 114, 18, 66, '#b89f76');
      px(far.c, tx + 13, 114, 5, 66, '#8d7656');
      px(far.c, tx + 4, 122, 10, 12, '#4c3e32');
      px(far.c, tx + 2, 104, 14, 10, '#c8ae82');
      px(far.c, tx + 6, 98, 6, 6, '#9e4c3a');
      px(far.c, tx + 8, 92, 2, 6, '#4c3e32');
    }
    // Cupula central lejana
    px(far.c, 124, 128, 24, 40, '#a8926d');
    px(far.c, 128, 120, 16, 10, '#964938');

    // MID: Casonas coloniales trujillanas de colores (sombreadas en zona de combate)
    var casonas = [
      { x: 0, w: 96, h: 126, col: '#9b6f36', dark: '#6d4b24', trim: '#c7b89c', reja: '#24262e' },
      { x: 96, w: 104, h: 118, col: '#8c423b', dark: '#5e2a26', trim: '#c9b79f', reja: '#22242c' },
      { x: 200, w: 92, h: 132, col: '#3a5c7a', dark: '#263e54', trim: '#c2c8cc', reja: '#1d222c' },
      { x: 292, w: 108, h: 116, col: '#9e7c3d', dark: '#6e5528', trim: '#cdc0a2', reja: '#25262e' },
      { x: 400, w: 102, h: 128, col: '#4a6b5c', dark: '#31483e', trim: '#c4c8ba', reja: '#20262a' },
      { x: 502, w: 108, h: 122, col: '#8a4c50', dark: '#5c3136', trim: '#cab8aa', reja: '#24222c' }
    ];

    for (var ci = 0; ci < casonas.length; ci++) {
      var ca = casonas[ci];
      var cy = SUELO_VY - ca.h;
      // Fachada principal
      px(mid.c, ca.x, cy, ca.w, ca.h, ca.col);
      // Sombra lateral y base sombreada
      px(mid.c, ca.x + ca.w - 6, cy, 6, ca.h, ca.dark);
      px(mid.c, ca.x, SUELO_VY - 16, ca.w, 16, '#483f44');
      // Cornisa superior elaborada
      px(mid.c, ca.x - 1, cy - 4, ca.w + 2, 5, ca.trim);
      px(mid.c, ca.x, cy + 1, ca.w, 2, ca.dark);
      px(mid.c, ca.x, cy + 36, ca.w, 3, ca.trim);

      // Ventanas con rejas trujillanas ornamentadas
      var nVent = ca.w > 98 ? 3 : 2;
      var esp = Math.floor(ca.w / (nVent + 1));
      for (var v = 1; v <= nVent; v++) {
        var vx = ca.x + v * esp - 8;
        // Ventana superior o balcon de cajon
        if (v === 2 && (ci & 1) === 0) {
          // Balcon de madera tallada
          px(mid.c, vx - 6, cy + 12, 28, 28, '#3b241c');
          px(mid.c, vx - 8, cy + 10, 32, 3, '#523426');
          px(mid.c, vx - 4, cy + 15, 24, 14, '#241714');
          for (var cel = 0; cel < 24; cel += 4) {
            px(mid.c, vx - 4 + cel, cy + 15, 1, 14, '#5a3a2a');
          }
          px(mid.c, vx - 7, cy + 40, 30, 3, '#2b1914');
        } else {
          px(mid.c, vx - 2, cy + 12, 20, 22, ca.trim);
          px(mid.c, vx, cy + 14, 16, 18, '#231c24');
          // Reja colonial superior
          for (var rx = 2; rx < 16; rx += 4) {
            px(mid.c, vx + rx, cy + 14, 1, 18, ca.reja);
          }
          px(mid.c, vx, cy + 22, 16, 1, ca.reja);
        }

        // Planta baja: portal arqueado o ventana grande con reja sobresaliente
        if (v === 1 && (ci % 2 === 1)) {
          // Portal colonial
          px(mid.c, vx - 3, SUELO_VY - 58, 22, 58, ca.trim);
          px(mid.c, vx, SUELO_VY - 54, 16, 54, '#24181a');
          px(mid.c, vx + 2, SUELO_VY - 50, 12, 50, '#3d2520');
          px(mid.c, vx + 7, SUELO_VY - 50, 2, 50, '#201312');
        } else {
          px(mid.c, vx - 2, SUELO_VY - 64, 20, 34, ca.trim);
          px(mid.c, vx, SUELO_VY - 62, 16, 30, '#221b22');
          for (var rx2 = 1; rx2 < 16; rx2 += 3) {
            px(mid.c, vx + rx2, SUELO_VY - 62, 1, 30, ca.reja);
          }
          px(mid.c, vx - 1, SUELO_VY - 48, 18, 2, ca.reja);
          px(mid.c, vx - 3, SUELO_VY - 32, 22, 3, ca.dark);
        }
      }
    }

    // Monumento / pileta barroca en el centro de la plaza (segundo plano)
    var mx = 305;
    px(mid.c, mx - 26, SUELO_VY - 14, 52, 14, '#5a5054');
    px(mid.c, mx - 28, SUELO_VY - 16, 56, 3, '#7e7274');
    px(mid.c, mx - 22, SUELO_VY - 13, 44, 4, '#365a70');
    px(mid.c, mx - 8, SUELO_VY - 44, 16, 30, '#6a5e5e');
    px(mid.c, mx - 12, SUELO_VY - 32, 24, 4, '#847672');
    px(mid.c, mx - 5, SUELO_VY - 64, 10, 20, '#786b68');
    px(mid.c, mx - 3, SUELO_VY - 74, 6, 10, '#4f4648');

    // Faroles de plaza
    dibujarFarol(mid.c, 150, 152, SUELO_VY, '#232028', '#ffdf88', '#ffb658');
    dibujarFarol(mid.c, 458, 152, SUELO_VY, '#232028', '#ffdf88', '#ffb658');

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#1c1828', 0.30);

    // NEAR: Losa de piedra y adoquines geometricos de plaza colonial
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#7c6d60',
      alt: '#6a5c52',
      linea: '#413734',
      borde: '#9c8b7a',
      luz: '#948374',
      estilo: 'adoquin',
      filas: 8,
      pasoX: 26,
      semilla: 204
    });

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function animarTrujillo(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 1. Nube lenta cruzando el cielo norteno
    var nx = farOff + (((t * 0.16) % 1160) - 90);
    ctx.fillStyle = 'rgba(255, 252, 240, 0.75)';
    ctx.fillRect(Math.round(nx), 96, 68, 10);
    ctx.fillRect(Math.round(nx) + 12, 88, 40, 10);

    // 2. Banderines festivos de colores ondeando en lo alto (fuera de zona luchadores)
    var coloresBand = ['#e04f4f', '#f0b838', '#3e8ed0', '#48a868', '#d8649c'];
    for (var s = 0; s < 2; s++) {
      var yBase = s === 0 ? 148 : 178;
      var xIni = midOff + (s === 0 ? 30 : 380);
      var xFin = midOff + (s === 0 ? 640 : 1140);
      for (var b = 0; b < 14; b++) {
        var frac = b / 13;
        var bx = Math.round(xIni + (xFin - xIni) * frac);
        var sag = Math.round(Math.sin(frac * Math.PI) * 26);
        var wave = Math.round(Math.sin(t * 0.11 * vel + b * 0.9 + s * 2) * 3);
        var by = yBase + sag + wave;
        ctx.fillStyle = coloresBand[(b + s * 2) % coloresBand.length];
        ctx.fillRect(bx, by, 14, 6);
        ctx.fillRect(bx + 2, by + 6, 10, 4);
        ctx.fillRect(bx + 5, by + 10, 4, 4);
      }
    }

    // 3. Agua animada en la pileta central
    var fx = midOff + 610;
    for (var a = 0; a < 8; a++) {
      var fase = ((t * 0.12 * vel + a * 0.25) % 1);
      var lado = (a & 1) === 0 ? -1 : 1;
      var ax = Math.round(fx + lado * fase * 34);
      var ay = Math.round(396 - Math.sin(fase * Math.PI) * 28 + fase * 42);
      ctx.fillStyle = 'rgba(186, 232, 248, 0.72)';
      ctx.fillRect(ax, ay, 4, 4);
    }

    // 4. Palomas blancas revoloteando sobre la plaza
    for (var p = 0; p < 5; p++) {
      var pxp = midOff + (((t * (0.8 + p * 0.14) + p * 210) % 1240) - 20);
      var pyp = 120 + p * 22 + Math.round(Math.sin(t * 0.09 + p * 1.4) * 14);
      var flap = Math.sin(t * 0.32 + p * 1.7) > 0 ? -4 : 2;
      ctx.fillStyle = '#f2f0e8';
      ctx.fillRect(Math.round(pxp), pyp, 6, 4);
      ctx.fillRect(Math.round(pxp) - 4, pyp + flap, 4, 2);
      ctx.fillRect(Math.round(pxp) + 6, pyp + flap, 4, 2);
    }

    // Vecinos paseando en el fondo
    dibujarEspectador(ctx, midOff + 340, 414, '#5a3a44', '#1f191c', '#b89456', t * 0.07 * vel, 'anima');
    dibujarEspectador(ctx, midOff + 860, 416, '#394f62', '#261d1a', '#b66858', t * 0.06 * vel + 1.5, 'sombrero');
  }

  function frenteTrujillo(ctx, t) {
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#241b1c';
    ctx.fillRect(0, 526, W_LOG, 14);
    // Motas calidas de sol
    ctx.globalAlpha = 0.45;
    for (var i = 0; i < 6; i++) {
      var mx = ((i * 193 + t * 0.6) % 960);
      var my = 508 + ((i * 11 + Math.round(Math.sin(t * 0.06 + i) * 5)) % 22);
      ctx.fillStyle = '#f8e2a6';
      ctx.fillRect(Math.round(mx), my, 4, 2);
    }
  }

  // ====================================================================
  // 3. PIURA — Playa y algarrobos
  // ====================================================================

  function construirPiura() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo tropical norteno + sol brillante + mar turquesa
    ditherCielo(far.c, FAR_W, 0, 144, [
      '#1a72b8', '#2a92cf', '#4ab2de', '#78cce4', '#b6e2e4', '#e8e8cc'
    ]);

    // Sol norteno
    px(far.c, 424, 34, 22, 22, '#fff5b8');
    px(far.c, 428, 30, 14, 30, '#fff5b8');
    px(far.c, 420, 38, 30, 14, '#fff5b8');
    px(far.c, 426, 36, 18, 18, '#ffffff');

    dibujarNube(far.c, 48, 28, 92, 15, '#ffffff', '#dff0f6', '#a8cfe0');
    dibujarNube(far.c, 212, 42, 74, 13, '#ffffff', '#e2f2f6', '#b0d4e2');
    dibujarNube(far.c, 336, 24, 68, 12, '#ffffff', '#e6f4f8', '#b8d8e6');

    // Mar norteno azul-turquesa
    ditherCielo(far.c, FAR_W, 144, 206, [
      '#195a84', '#1d6f96', '#2584a4', '#3398ad', '#48aab4'
    ]);
    // Punta costera lejana
    dibujarCordillera(far.c, 160, 146, 31, 14, 22, '#9a8c74', '#7e7464', '#635c54', null);

    // Arena lejana hasta la linea del suelo
    ditherCielo(far.c, FAR_W, 206, VH, ['#9e8962', '#8a7654', '#756448']);
    aplicarBandaLegibilidad(far.c, FAR_W, 112, SUELO_VY, '#18242c', 0.22);

    // MID: Algarrobos retorcidos, enramada de cana y dunas sombreadas
    // Duna suave en el fondo
    for (var dx = 0; dx < MID_W; dx++) {
      var dunaY = 204 + Math.round(Math.sin(dx * 0.015) * 6 + Math.cos(dx * 0.032) * 3);
      px(mid.c, dx, dunaY, 1, SUELO_VY - dunaY, '#70604a');
      px(mid.c, dx, dunaY, 1, 2, '#8e7c5e');
    }

    // Ramada de playa (techo de estera/paja y postes de algarrobo)
    var rx = 224;
    var rw = 162;
    px(mid.c, rx + 8, 164, 5, 71, '#3b291e');
    px(mid.c, rx + rw - 13, 164, 5, 71, '#3b291e');
    px(mid.c, rx + (rw >> 1) - 2, 164, 4, 71, '#33221a');
    // Sombra interior de la ramada (excelente contraste detras de luchadores)
    px(mid.c, rx + 12, 168, rw - 24, 67, '#272422');
    // Techo tejido de cana
    dibujarTejado(mid.c, rx, 148, rw, 20, '#786240', '#967c52', '#4a3b26');
    // Redes de pesca y bancos de madera dentro
    px(mid.c, rx + 20, 212, 46, 5, '#59412e');
    px(mid.c, rx + 24, 217, 4, 18, '#3f2d20');
    px(mid.c, rx + 58, 217, 4, 18, '#3f2d20');
    // Postes de muelle rustico hacia el mar
    for (var mp = 412; mp < 498; mp += 16) {
      px(mid.c, mp, 194, 4, 28, '#3e2d22');
      px(mid.c, mp + 1, 194, 1, 26, '#584232');
    }
    px(mid.c, 408, 198, 94, 3, '#4c382a');

    // Grandes algarrobos nortenos con troncos retorcidos y copas anchas
    var arboles = [
      { x: 68, y: 235, h: 98, crx: 54, cry: 28, sem: 33 },
      { x: 162, y: 235, h: 86, crx: 42, cry: 22, sem: 34 },
      { x: 528, y: 235, h: 102, crx: 58, cry: 30, sem: 35 }
    ];
    for (var ai = 0; ai < arboles.length; ai++) {
      var a = arboles[ai];
      // Tronco grueso y ramas bifurcadas
      px(mid.c, a.x - 5, a.y - a.h + 26, 11, a.h - 26, '#38281f');
      px(mid.c, a.x - 4, a.y - a.h + 28, 3, a.h - 28, '#543e30');
      px(mid.c, a.x - 16, a.y - a.h + 18, 14, 5, '#38281f');
      px(mid.c, a.x + 3, a.y - a.h + 15, 16, 5, '#38281f');
      px(mid.c, a.x - 9, a.y - 6, 20, 6, '#2d201a');
      // Copa densa de hojas de algarrobo
      dibujarFollaje(mid.c, a.x, a.y - a.h + 8, a.crx, a.cry, a.sem, '#1e3022', '#2d4730', '#48683e');
      dibujarFollaje(mid.c, a.x - 24, a.y - a.h + 18, Math.floor(a.crx * 0.55), Math.floor(a.cry * 0.6), a.sem + 7, '#1b2b1f', '#2a422c', '#3e5c38');
      dibujarFollaje(mid.c, a.x + 24, a.y - a.h + 16, Math.floor(a.crx * 0.55), Math.floor(a.cry * 0.6), a.sem + 13, '#1b2b1f', '#2a422c', '#3e5c38');
    }

    // Palmerita costera lejana
    dibujarPalmera(mid.c, 456, 214, 72, 10, '#463326', '#604836', '#243c28', '#3c5e3a');

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#1a2024', 0.25);

    // NEAR: Entablado de madera costero sobre arena tibia
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#7c6244',
      alt: '#6e563b',
      linea: '#443322',
      borde: '#9c7e58',
      luz: '#927652',
      estilo: 'tablas',
      filas: 7,
      pasoX: 30,
      semilla: 307
    });

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function lejosPiura(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;

    // 1. Olas y espuma blanca rompiendo ritmicamente en la orilla
    for (var w = 0; w < 14; w++) {
      var ciclo = (t * 0.025 * vel + w * 0.21) % 1;
      var wy = Math.round(350 + ciclo * 54);
      var wx = farOff + 30 + w * 78 + Math.round(Math.sin(t * 0.04 + w) * 12);
      var ww = 42 + Math.round(Math.sin(ciclo * Math.PI) * 26);
      var alfa = Math.sin(ciclo * Math.PI) * 0.72;
      ctx.fillStyle = 'rgba(232, 248, 252, ' + alfa.toFixed(2) + ')';
      ctx.fillRect(wx, wy, ww, 4);
      ctx.fillStyle = 'rgba(128, 210, 224, ' + (alfa * 0.55).toFixed(2) + ')';
      ctx.fillRect(wx + 4, wy + 4, ww - 8, 2);
    }

    // 2. Balsillas / veleros artesanales navegando en el horizonte
    for (var b = 0; b < 2; b++) {
      var bx = farOff + (((t * (0.28 + b * 0.14) + b * 480) % 1120) - 40);
      var by = 286 + b * 14 + Math.round(Math.sin(t * 0.08 + b * 2) * 2);
      ctx.fillStyle = '#4a3222';
      ctx.fillRect(Math.round(bx), by + 10, 22, 4);
      ctx.fillStyle = '#f6eedc';
      ctx.fillRect(Math.round(bx) + 6, by - 4, 4, 14);
      ctx.fillRect(Math.round(bx) + 10, by, 6, 10);
      ctx.fillRect(Math.round(bx) + 16, by + 4, 4, 6);
    }
  }

  function animarPiura(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 3. Hamaca tejida meciendose bajo la ramada
    var hx1 = midOff + 488;
    var hx2 = midOff + 602;
    var mec = Math.round(Math.sin(t * 0.07 * vel) * 6);
    for (var hs = 0; hs <= 10; hs++) {
      var hf = hs / 10;
      var hxx = Math.round(hx1 + (hx2 - hx1) * hf);
      var hyy = Math.round(378 + Math.sin(hf * Math.PI) * (20 + mec * 0.5));
      ctx.fillStyle = (hs & 1) === 0 ? '#b8503c' : '#d8a648';
      ctx.fillRect(hxx, hyy, 12, 6);
    }

    // 4. Pelicanos planeando en el cielo costero
    for (var pl = 0; pl < 3; pl++) {
      var plx = farOff + 1080 - (((t * (0.55 + pl * 0.06) + pl * 180) % 1180) - 40);
      var ply = 90 + pl * 18 + Math.round(Math.sin(t * 0.06 + pl) * 6);
      var wing = Math.sin(t * 0.16 + pl) > 0 ? -4 : 2;
      ctx.fillStyle = '#384654';
      ctx.fillRect(Math.round(plx), ply, 10, 4);
      ctx.fillRect(Math.round(plx) + 4, ply + wing, 8, 2);
      ctx.fillStyle = '#d4a65a';
      ctx.fillRect(Math.round(plx) - 4, ply + 2, 4, 2);
    }
  }

  function frentePiura(ctx, t, camX) {
    var nearOff = Math.round(-camX) - MARGEN_PX;
    ctx.globalAlpha = 0.44;
    for (var i = 0; i < 14; i++) {
      var gx = nearOff + 24 + i * 102;
      var sway = Math.round(Math.sin(t * 0.06 + i * 1.1) * 4);
      ctx.fillStyle = '#2d4026';
      ctx.fillRect(gx + sway, 512, 4, 28);
      ctx.fillRect(gx + 6 + sway, 518, 4, 22);
      ctx.fillRect(gx - 6 + sway, 522, 4, 18);
    }
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = '#261d14';
    ctx.fillRect(0, 530, W_LOG, 10);
  }

  // ====================================================================
  // 4. CUSCO — Calle de piedra inca y tejados de noche
  // ====================================================================

  function construirCusco() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo nocturno andino + luna llena + apus + luces de laderas
    ditherCielo(far.c, FAR_W, 0, 186, [
      '#080a1c', '#0e132c', '#161e3e', '#202b52', '#2b3962'
    ]);

    // Luna llena con halo dither
    var mx = 396;
    var my = 46;
    far.c.save();
    far.c.globalAlpha = 0.14;
    px(far.c, mx - 24, my - 24, 48, 48, '#a4c0e8');
    far.c.globalAlpha = 0.22;
    px(far.c, mx - 17, my - 17, 34, 34, '#c8ddf6');
    far.c.restore();
    for (var ly = -12; ly <= 12; ly++) {
      var half = Math.floor(Math.sqrt(144 - ly * ly));
      px(far.c, mx - half, my + ly, half * 2, 1, '#edf3fc');
    }
    // Crateres suaves de la luna
    px(far.c, mx - 5, my - 4, 4, 3, '#c8d6e8');
    px(far.c, mx + 2, my + 2, 5, 4, '#c4d2e4');
    px(far.c, mx - 2, my + 5, 3, 2, '#ccd8e8');

    // Base nocturna para cobertura total
    px(far.c, 0, 184, FAR_W, VH - 184, '#111628');
    // Cerros andinos nocturnos (Sacsayhuaman / laderas del Cusco)
    dibujarCordillera(far.c, FAR_W, 198, 41, 64, 34, '#1c2544', '#141b34', '#0e1326', null);
    dibujarCordillera(far.c, FAR_W, 214, 42, 42, 26, '#232b46', '#181f36', '#111628', null);

    // Lucecitas de casitas en la ladera
    var rngC = crearRng(43);
    for (var lc = 0; lc < 48; lc++) {
      var lx = 12 + ((rngC() * (FAR_W - 24)) | 0);
      var ly2 = 152 + ((rngC() * 44) | 0);
      px(far.c, lx, ly2, 1 + (lc % 2), 1, lc % 3 === 0 ? '#ffd884' : '#e6a85c');
    }

    // MID: Muros incas de piedra poligonal + segundo piso colonial + tejados de teja
    // Silueta de callejon cusqueno que se abre al centro
    var bloques = [
      { x: 0, w: 124, hAdobe: 58, hPiedra: 76, techo: 18 },
      { x: 124, w: 118, hAdobe: 48, hPiedra: 82, techo: 16 },
      { x: 356, w: 122, hAdobe: 52, hPiedra: 80, techo: 18 },
      { x: 478, w: 132, hAdobe: 60, hPiedra: 74, techo: 18 }
    ];

    // Fondo del callejon central con gradas y arco lejano
    px(mid.c, 242, 134, 114, 101, '#181a28');
    px(mid.c, 256, 152, 86, 83, '#252634');
    px(mid.c, 274, 174, 50, 61, '#141624');
    // Tejado lejano al fondo del callejon
    dibujarTejado(mid.c, 250, 138, 98, 16, '#5a2e28', '#743d34', '#341a18');
    // Gradas del callejon
    for (var gr = 0; gr < 5; gr++) {
      px(mid.c, 274, 212 + gr * 5, 50, 3, '#3c3b46');
      px(mid.c, 274, 212 + gr * 5, 50, 1, '#545360');
    }

    var rngP = crearRng(44);
    for (var bi = 0; bi < bloques.length; bi++) {
      var bl = bloques[bi];
      var yPiedra = SUELO_VY - bl.hPiedra;
      var yAdobe = yPiedra - bl.hAdobe;

      // Segundo piso colonial encalado en sombra nocturna
      px(mid.c, bl.x, yAdobe, bl.w, bl.hAdobe, '#4a4a58');
      px(mid.c, bl.x + bl.w - 5, yAdobe, 5, bl.hAdobe, '#323240');

      // Tejado andino con toritos de Pucara en la cumbrera
      dibujarTejado(mid.c, bl.x - 2, yAdobe - bl.techo, bl.w + 4, bl.techo + 2, '#69342c', '#864438', '#381b18');
      // Pequenos toritos de ceramica en el borde del tejado
      var toroX = bl.x + (bl.w >> 1);
      px(mid.c, toroX - 6, yAdobe - bl.techo - 4, 4, 4, '#8c5442');
      px(mid.c, toroX + 3, yAdobe - bl.techo - 4, 4, 4, '#8c5442');
      px(mid.c, toroX - 1, yAdobe - bl.techo - 6, 2, 6, '#9e8862');

      // Balcon colonial azul oscuro tallado
      var balX = bl.x + 24;
      px(mid.c, balX, yAdobe + 10, bl.w - 48, 34, '#24344c');
      px(mid.c, balX - 2, yAdobe + 8, bl.w - 44, 3, '#384c68');
      px(mid.c, balX + 4, yAdobe + 14, bl.w - 56, 18, '#141824');
      // Ventana iluminada calidamente dentro de uno de los balcones
      if (bi === 1 || bi === 2) {
        px(mid.c, balX + 8, yAdobe + 16, 14, 14, '#7c5634');
        px(mid.c, balX + 10, yAdobe + 18, 10, 10, '#c28c4c');
      }
      for (var bar = balX + 4; bar < balX + bl.w - 52; bar += 4) {
        px(mid.c, bar, yAdobe + 32, 2, 10, '#364a66');
      }

      // Muro de piedra inca poligonal (bloques ajustados con bisel)
      px(mid.c, bl.x, yPiedra, bl.w, bl.hPiedra, '#26242c');
      var curY = yPiedra;
      var filaIdx = 0;
      while (curY < SUELO_VY) {
        var altoPiedra = Math.min(SUELO_VY - curY, 10 + ((rngP() * 6) | 0));
        var curX = bl.x;
        while (curX < bl.x + bl.w) {
          var anchoPiedra = Math.min(bl.x + bl.w - curX, 14 + ((rngP() * 14) | 0));
          var tono = (rngP() * 3) | 0;
          var cPiedra = tono === 0 ? '#44414a' : tono === 1 ? '#3c3944' : '#4b4750';
          px(mid.c, curX + 1, curY + 1, Math.max(1, anchoPiedra - 1), Math.max(1, altoPiedra - 1), cPiedra);
          // Bisel iluminado por la luna
          px(mid.c, curX + 1, curY + 1, Math.max(1, anchoPiedra - 2), 1, '#5e5b68');
          px(mid.c, curX + 1, curY + 1, 1, Math.max(1, altoPiedra - 2), '#54515e');
          // Sombra inferior del sillar
          px(mid.c, curX + 1, curY + altoPiedra - 1, Math.max(1, anchoPiedra - 1), 1, '#2a2832');
          curX += anchoPiedra;
        }
        curY += altoPiedra;
        filaIdx++;
      }

      // Puerta trapezoidal inca en los extremos
      if (bi === 0 || bi === 3) {
        var pxP = bl.x + (bi === 0 ? 34 : 52);
        for (var dpy = 0; dpy < 48; dpy++) {
          var ens = Math.floor(dpy * 0.08);
          px(mid.c, pxP - ens, SUELO_VY - 48 + dpy, 22 + ens * 2, 1, '#12111a');
        }
        px(mid.c, pxP - 4, SUELO_VY - 53, 30, 5, '#585460');
      }
    }

    // Piedra destacada de multiples angulos en el muro izquierdo (guiño sutil)
    px(mid.c, 168, 190, 22, 18, '#534e58');
    px(mid.c, 172, 187, 14, 3, '#534e58');
    px(mid.c, 171, 208, 16, 2, '#282630');
    px(mid.c, 169, 190, 20, 1, '#6c6674');

    // Faroles coloniales de muro
    var farolesX = [108, 232, 366, 492];
    for (var fi = 0; fi < farolesX.length; fi++) {
      var fx = farolesX[fi];
      px(mid.c, fx - 3, 152, 6, 8, '#1a1820');
      px(mid.c, fx - 2, 153, 4, 6, '#ffc868');
      px(mid.c, fx - 1, 154, 2, 4, '#fff4c8');
    }

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#0c0e1c', 0.20);

    // NEAR: Calzada de adoquines de piedra cusquena con canaleta central
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#3b3946',
      alt: '#32303c',
      linea: '#1d1c26',
      borde: '#545262',
      luz: '#4e4d5e',
      estilo: 'adoquin',
      filas: 8,
      pasoX: 24,
      semilla: 409
    });
    // Canaleta tradicional de piedra
    px(near.c, 0, SUELO_VY + 14, NEAR_W, 3, '#232330');
    px(near.c, 0, SUELO_VY + 17, NEAR_W, 1, '#525266');

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function animarCusco(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 1. Estrellas andinas titilando (incluye Cruz del Sur)
    for (var s = 0; s < 26; s++) {
      var sx = farOff + 18 + Math.floor(hash01(s * 17 + 3) * 1040);
      var sy = 14 + Math.floor(hash01(s * 31 + 7) * 180);
      var brillo = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.04 + s * 1.9));
      ctx.fillStyle = s % 5 === 0
        ? 'rgba(255, 232, 178, ' + brillo.toFixed(2) + ')'
        : 'rgba(220, 236, 255, ' + brillo.toFixed(2) + ')';
      ctx.fillRect(sx, sy, 2, 2);
      if (brillo > 0.88 && (s % 4 === 0)) {
        ctx.fillRect(sx - 2, sy, 6, 2);
        ctx.fillRect(sx, sy - 2, 2, 6);
      }
    }

    // 2. Halos calidos parpadeantes de los faroles coloniales + polillas
    var faroles = [108, 232, 366, 492];
    for (var f = 0; f < faroles.length; f++) {
      var fx = midOff + faroles[f] * 2;
      var fy = 310;
      var parp = 0.8 + 0.2 * Math.sin(t * 0.17 * vel + f * 2.4);
      ctx.fillStyle = 'rgba(255, 186, 78, ' + (0.14 * parp).toFixed(2) + ')';
      ctx.fillRect(fx - 26, fy - 24, 52, 52);
      ctx.fillStyle = 'rgba(255, 224, 134, ' + (0.24 * parp).toFixed(2) + ')';
      ctx.fillRect(fx - 12, fy - 12, 24, 24);
      // Pequena polilla orbitando el farol
      var mx = fx + Math.round(Math.cos(t * 0.14 + f * 3) * 14);
      var my = fy + Math.round(Math.sin(t * 0.21 + f * 2) * 8);
      ctx.fillStyle = '#fff0b8';
      ctx.fillRect(mx, my, 2, 2);
    }

    // 3. Gatito pixelado en el tejado moviendo la cola
    var gx = midOff + 360;
    var gy = 182;
    ctx.fillStyle = '#181622';
    ctx.fillRect(gx, gy + 4, 12, 8);
    ctx.fillRect(gx + 2, gy, 8, 6);
    ctx.fillRect(gx + 2, gy - 2, 2, 2);
    ctx.fillRect(gx + 8, gy - 2, 2, 2);
    ctx.fillStyle = '#f4d068';
    ctx.fillRect(gx + 4, gy + 2, 2, 2);
    ctx.fillRect(gx + 8, gy + 2, 2, 2);
    var cola = Math.round(Math.sin(t * 0.08 * vel) * 4);
    ctx.fillStyle = '#181622';
    ctx.fillRect(gx + 12, gy + 4, 4, 2);
    ctx.fillRect(gx + 14 + (cola >> 1), gy - 2, 2, 6);

    // 4. Neblina nocturna suave al fondo del callejon
    var mistX = midOff + 548 + Math.round(Math.sin(t * 0.025) * 14);
    ctx.fillStyle = 'rgba(136, 162, 212, 0.14)';
    ctx.fillRect(mistX, 394, 88, 16);
    ctx.fillRect(mistX + 16, 416, 72, 12);
  }

  function frenteCusco(ctx, t) {
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#080914';
    ctx.fillRect(0, 524, W_LOG, 16);
    // Neblina baja fria de la noche andina
    ctx.globalAlpha = 0.16;
    for (var i = 0; i < 4; i++) {
      var mx = ((i * 290 + t * 0.45) % 1160) - 180;
      ctx.fillStyle = '#8fa8d4';
      ctx.fillRect(Math.round(mx), 510 + (i & 1) * 10, 170, 12);
    }
  }

  // ====================================================================
  // 5. AREQUIPA — Sillar blanco y volcan
  // ====================================================================

  function construirArequipa() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo nitido de altura + Volcan Misti nevado + cordillera
    ditherCielo(far.c, FAR_W, 0, 176, [
      '#184d96', '#286bb4', '#468cce', '#74b0df', '#acd0ea', '#d9e4ee'
    ]);

    // Base volcanica para cobertura total
    px(far.c, 0, 174, FAR_W, VH - 174, '#3c4058');
    // Cordillera lateral (Chachani / Pichupichu)
    dibujarCordillera(far.c, FAR_W, 186, 51, 56, 36, '#7a7e98', '#626884', '#4b506c', 142);

    // Majestuoso Volcan conico (inspirado en El Misti)
    var vx = 276;
    var cimaY = 48;
    var baseV = 188;
    for (var vy = cimaY; vy < baseV; vy++) {
      var prog = (vy - cimaY) / (baseV - cimaY);
      var mitad = Math.round(14 + prog * 136 + Math.pow(prog, 2.2) * 32);
      var xL = vx - mitad;
      var xR = vx + mitad;
      // Ladera izquierda iluminada y derecha en sombra volcanica
      var centro = vx + Math.round(Math.sin(vy * 0.14) * 5 - prog * 8);
      px(far.c, xL, vy, Math.max(1, centro - xL), 1, '#7e798c');
      px(far.c, centro, vy, Math.max(1, xR - centro), 1, '#4e4d66');
      // Surcos volcanicos
      if (vy > 86) {
        var surco1 = vx - Math.round(mitad * 0.45);
        var surco2 = vx + Math.round(mitad * 0.35);
        px(far.c, surco1, vy, 3, 1, '#5f5c74');
        px(far.c, surco2, vy, 4, 1, '#3d3d54');
      }
      // Casquete de nieve en la cumbre
      var limNieve = 86 + Math.round(Math.sin((vy - cimaY) * 0.3) * 4);
      if (vy < limNieve) {
        px(far.c, xL + 1, vy, Math.max(1, centro - xL), 1, '#f4f7fc');
        px(far.c, centro, vy, Math.max(1, xR - centro - 1), 1, '#bcc9de');
      } else if (vy < 104) {
        // Lenguas de nieve descendiendo por las quebradas
        var l1 = vx - Math.round(mitad * 0.55);
        var l2 = vx - Math.round(mitad * 0.15);
        var l3 = vx + Math.round(mitad * 0.25);
        px(far.c, l1, vy, 5, 1, '#e8eef8');
        px(far.c, l2, vy, 6, 1, '#eef4fc');
        px(far.c, l3, vy, 4, 1, '#b6c4dc');
      }
    }

    // MID: Claustro y portales de sillar blanco en sombra violeta-azulada
    // Muro interior oscuro tras los arcos (garantiza lectura nitida de luchadores!)
    px(mid.c, 0, 148, MID_W, SUELO_VY - 148, '#282636');
    // Patio interno lejano con muros terracota/azul (guiño colonial)
    for (var pa = 0; pa < 6; pa++) {
      var pax = 28 + pa * 98;
      px(mid.c, pax, 174, 62, 61, pa % 2 === 0 ? '#3e2932' : '#263448');
      px(mid.c, pax + 20, 192, 22, 43, '#1a1824');
    }

    // Gran arqueria de sillar blanco tallado
    var anchoArco = 98;
    var yCornisa = 132;
    // Balaustrada superior soleada (sillar brillante por encima de la zona de lucha)
    px(mid.c, 0, yCornisa - 12, MID_W, 12, '#ccc6c0');
    px(mid.c, 0, yCornisa - 14, MID_W, 3, '#eae4dc');
    px(mid.c, 0, yCornisa - 2, MID_W, 3, '#8f888c');
    for (var bal = 8; bal < MID_W; bal += 10) {
      px(mid.c, bal, yCornisa - 10, 4, 8, '#7a7582');
    }

    // Espadana / campanario de sillar a la izquierda y derecha
    var esps = [56, 514];
    for (var ei = 0; ei < esps.length; ei++) {
      var ex = esps[ei];
      px(mid.c, ex, 82, 42, 40, '#d8d2ca');
      px(mid.c, ex + 36, 82, 6, 40, '#9c9598');
      px(mid.c, ex + 8, 72, 26, 12, '#e4ded6');
      px(mid.c, ex + 16, 64, 10, 8, '#ebe6de');
      px(mid.c, ex + 12, 92, 18, 22, '#343246');
      // Campana de bronce
      px(mid.c, ex + 17, 98, 8, 8, '#7c6438');
      px(mid.c, ex + 16, 105, 10, 2, '#9a7e48');
    }

    // Pilares y arcos de medio punto en sillar sombreado
    for (var ar = 0; ar < 7; ar++) {
      var ax = ar * anchoArco - 10;
      // Pilar macizo de sillar con sillares marcados
      px(mid.c, ax, yCornisa, 28, SUELO_VY - yCornisa, '#928c96');
      px(mid.c, ax + 2, yCornisa, 4, SUELO_VY - yCornisa, '#b2acb4');
      px(mid.c, ax + 22, yCornisa, 6, SUELO_VY - yCornisa, '#656070');
      // Bloques de sillar en el pilar
      for (var sy = yCornisa + 10; sy < SUELO_VY; sy += 12) {
        px(mid.c, ax, sy, 28, 1, '#585464');
      }
      // Base y capitel del pilar
      px(mid.c, ax - 3, yCornisa + 18, 34, 4, '#b6b0b8');
      px(mid.c, ax - 3, SUELO_VY - 10, 34, 10, '#6e6878');

      // Arco de sillar entre este pilar y el siguiente
      var arcoX = ax + 28;
      var arcoW = anchoArco - 28;
      var radio = arcoW >> 1;
      var centroX = arcoX + radio;
      var centroY = yCornisa + 42;
      for (var pxa = 0; pxa < arcoW; pxa++) {
        var dx2 = pxa - radio;
        var alturaArco = Math.floor(Math.sqrt(Math.max(0, radio * radio - dx2 * dx2)));
        var yArco = centroY - alturaArco;
        if (yArco > yCornisa) {
          px(mid.c, arcoX + pxa, yCornisa, 1, yArco - yCornisa, '#9c969e');
          px(mid.c, arcoX + pxa, yArco - 3, 1, 3, '#686272');
          px(mid.c, arcoX + pxa, yArco - 5, 1, 2, '#bab4bc');
        }
      }
      // Medallon barroco sobre el centro del arco
      px(mid.c, centroX - 5, yCornisa + 4, 10, 6, '#b8b2ba');
      px(mid.c, centroX - 3, yCornisa + 5, 6, 4, '#767080');
    }

    // Macetas con geranios rojos en los pilares (acento arequipeno contenido)
    for (var m = 1; m < 6; m++) {
      var mx2 = m * anchoArco - 3;
      px(mid.c, mx2, yCornisa - 18, 14, 6, '#7c4438');
      dibujarFollaje(mid.c, mx2 + 7, yCornisa - 22, 10, 6, 55 + m, '#233b28', '#345838', '#b83c44');
    }

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#1a182c', 0.28);

    // NEAR: Patio ajedrezado de sillar y laja volcanica oscura
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#645f6e',
      alt: '#4a4656',
      linea: '#2f2c3a',
      borde: '#9c96a0',
      luz: '#827c8c',
      estilo: 'sillar',
      filas: 8,
      pasoX: 30,
      semilla: 505
    });

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function animarArequipa(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 1. Nube lenticular / penacho de neblina deslizandose en la cumbre del volcan
    for (var n = 0; n < 3; n++) {
      var nx = farOff + 520 + Math.round(((t * (0.28 + n * 0.08) + n * 70) % 210) - 70);
      var ny = 86 + n * 14 + Math.round(Math.sin(t * 0.03 + n) * 4);
      var alfa = Math.sin(clamp((nx - (farOff + 450)) / 210, 0, 1) * Math.PI) * 0.52;
      ctx.fillStyle = 'rgba(242, 248, 255, ' + alfa.toFixed(2) + ')';
      ctx.fillRect(nx, ny, 54 - n * 8, 6);
      ctx.fillRect(nx + 10, ny - 4, 34 - n * 6, 4);
    }

    // 2. Condor / aves andinas planeando en circulos altos
    for (var c = 0; c < 2; c++) {
      var cx = farOff + 320 + c * 420 + Math.round(Math.cos(t * 0.018 * vel + c * 3) * 90);
      var cy = 110 + c * 24 + Math.round(Math.sin(t * 0.025 + c * 2) * 14);
      ctx.fillStyle = '#252638';
      ctx.fillRect(cx - 10, cy, 20, 2);
      ctx.fillRect(cx - 4, cy + 2, 8, 2);
      ctx.fillStyle = '#e8ecf4';
      ctx.fillRect(cx - 2, cy, 4, 2);
    }

    // 3. Faroles colgantes bajo los arcos del claustro meciendose suavemente
    for (var l = 0; l < 5; l++) {
      var lx = midOff + (l * 98 + 52) * 2;
      var sway = Math.round(Math.sin(t * 0.055 * vel + l * 1.4) * 4);
      ctx.fillStyle = '#242230';
      ctx.fillRect(lx, 286, 2, 18);
      ctx.fillRect(lx - 4 + sway, 304, 10, 12);
      ctx.fillStyle = 'rgba(255, 214, 134, 0.22)';
      ctx.fillRect(lx - 12 + sway, 298, 26, 24);
      ctx.fillStyle = '#ffe29c';
      ctx.fillRect(lx - 2 + sway, 306, 6, 8);
    }

    // 4. Petalos rojos de geranio flotando en el aire seco de la sierra
    for (var p = 0; p < 6; p++) {
      var pxp = ((p * 181 + t * (0.7 + (p % 2) * 0.3) * vel) % 980) - 10;
      var pyp = 210 + ((p * 59 + t * 0.35) % 230) + Math.round(Math.sin(t * 0.09 + p) * 6);
      ctx.fillStyle = 'rgba(206, 70, 80, 0.72)';
      ctx.fillRect(Math.round(pxp), pyp, 4, 2);
    }
  }

  function frenteArequipa(ctx, t) {
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#1e1b2c';
    ctx.fillRect(0, 526, W_LOG, 14);
    ctx.globalAlpha = 0.48;
    for (var i = 0; i < 5; i++) {
      var pxp = ((i * 223 + t * 1.1) % 980) - 10;
      var pyp = 508 + ((i * 19 + Math.round(Math.sin(t * 0.08 + i) * 5)) % 22);
      ctx.fillStyle = '#cc4e5c';
      ctx.fillRect(Math.round(pxp), pyp, 4, 2);
    }
  }

  // ====================================================================
  // 6. PUNO — Lago y balsas de totora
  // ====================================================================

  function construirPuno() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo del altiplano + Cordillera Real nevada + Lago Titicaca
    ditherCielo(far.c, FAR_W, 0, 140, [
      '#133478', '#1d4d98', '#3070b4', '#5898c6', '#98bed0', '#e4c89e'
    ]);
    dibujarNube(far.c, 34, 24, 90, 14, '#fff9ec', '#dce6f2', '#9ab4d0');
    dibujarNube(far.c, 210, 34, 108, 15, '#fff6e4', '#d8e4f0', '#96b0cc');
    dibujarNube(far.c, 404, 22, 84, 13, '#fff9ec', '#dae4f0', '#9ab2ce');

    // Cordillera Real al otro lado del lago
    dibujarCordillera(far.c, FAR_W, 138, 61, 36, 26, '#8496b4', '#637596', '#4a5a7c', 114);

    // Inmenso Lago Titicaca (azul zafiro profundo -> oscurecido en zona de luchadores)
    ditherCielo(far.c, FAR_W, 138, 242, [
      '#225288', '#1c4476', '#173864', '#132e54', '#0f2546'
    ]);

    // MID: Islas flotantes de totora, chozas, torre mirador y totorales
    // Isla flotante izquierda
    px(mid.c, 16, 206, 174, 26, '#6e5832');
    px(mid.c, 10, 214, 186, 18, '#5a4626');
    px(mid.c, 22, 204, 162, 4, '#8c7242');
    // Choza de totora izquierda
    px(mid.c, 42, 168, 52, 38, '#584426');
    px(mid.c, 46, 162, 44, 8, '#6e5630');
    px(mid.c, 52, 156, 32, 8, '#7e6438');
    px(mid.c, 60, 182, 16, 24, '#211914');
    // Segunda choza pequena
    px(mid.c, 106, 176, 40, 30, '#4e3c22');
    px(mid.c, 110, 170, 32, 8, '#66502c');
    px(mid.c, 120, 188, 12, 18, '#1e1612');

    // Isla flotante derecha + mirador de totora y telares
    px(mid.c, 412, 204, 184, 28, '#6b5530');
    px(mid.c, 404, 212, 198, 20, '#564324');
    px(mid.c, 418, 202, 172, 4, '#886e40');
    // Choza derecha
    px(mid.c, 496, 164, 58, 40, '#5a4628');
    px(mid.c, 502, 156, 46, 10, '#725a34');
    px(mid.c, 510, 150, 30, 8, '#846a3c');
    px(mid.c, 518, 180, 14, 24, '#201812');

    // Mirador rustico de madera y totora
    px(mid.c, 442, 134, 4, 72, '#4a3520');
    px(mid.c, 468, 134, 4, 72, '#4a3520');
    px(mid.c, 438, 156, 38, 4, '#6e5430');
    px(mid.c, 440, 132, 34, 6, '#7c6236');
    for (var esc = 162; esc < 202; esc += 7) {
      px(mid.c, 446, esc, 22, 2, '#5a4228');
    }

    // Textil andino colgado en caballete (colores sobrios)
    px(mid.c, 154, 182, 2, 24, '#44301e');
    px(mid.c, 182, 182, 2, 24, '#44301e');
    px(mid.c, 154, 182, 30, 2, '#543c24');
    px(mid.c, 157, 184, 24, 16, '#7a3438');
    px(mid.c, 157, 188, 24, 3, '#a88438');
    px(mid.c, 157, 194, 24, 3, '#345e70');

    // Totorales (juncos altos) en los bordes
    var rngT = crearRng(64);
    for (var j = 0; j < 44; j++) {
      var jx = j < 22 ? (j * 4) : (MID_W - 88 + (j - 22) * 4);
      var jh = 26 + ((rngT() * 34) | 0);
      var jc = (j & 1) === 0 ? '#5c542a' : '#706634';
      px(mid.c, jx, SUELO_VY - jh, 2, jh, jc);
      px(mid.c, jx, SUELO_VY - jh, 2, 4, '#8c7e42');
    }

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#101c30', 0.24);

    // NEAR: Plataforma tejida de isla flotante de totora
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#7a6338',
      alt: '#66522e',
      linea: '#44351c',
      borde: '#9c824c',
      luz: '#947a44',
      estilo: 'totora',
      filas: 7,
      pasoX: 28,
      semilla: 606
    });
    // Estacas de amarre en los extremos
    px(near.c, 28, SUELO_VY - 14, 6, 18, '#4a3420');
    px(near.c, 26, SUELO_VY - 8, 10, 3, '#9a8254');
    px(near.c, NEAR_W - 36, SUELO_VY - 14, 6, 18, '#4a3420');
    px(near.c, NEAR_W - 38, SUELO_VY - 8, 10, 3, '#9a8254');

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function dibujarBalsaTotora(ctx, x, y, esc, conVela) {
    var sx = Math.round(x);
    var sy = Math.round(y);
    var s = esc;
    // Reflejo en el agua
    ctx.fillStyle = 'rgba(12, 26, 54, 0.45)';
    ctx.fillRect(sx - 24 * s, sy + 8 * s, 48 * s, 4 * s);
    // Casco curvo de totora dorada
    ctx.fillStyle = '#9c7e3c';
    ctx.fillRect(sx - 22 * s, sy + 2 * s, 44 * s, 6 * s);
    ctx.fillStyle = '#b8984c';
    ctx.fillRect(sx - 18 * s, sy, 36 * s, 4 * s);
    // Proa y popa alzadas (con perfil estilizado)
    ctx.fillStyle = '#b8984c';
    ctx.fillRect(sx - 26 * s, sy - 4 * s, 6 * s, 8 * s);
    ctx.fillRect(sx - 28 * s, sy - 10 * s, 4 * s, 8 * s);
    ctx.fillRect(sx + 20 * s, sy - 4 * s, 6 * s, 8 * s);
    ctx.fillRect(sx + 24 * s, sy - 9 * s, 4 * s, 7 * s);
    // Banda roja/oscura decorativa
    ctx.fillStyle = '#7c3430';
    ctx.fillRect(sx - 18 * s, sy + 4 * s, 36 * s, 2 * s);
    if (conVela) {
      ctx.fillStyle = '#4c3620';
      ctx.fillRect(sx - 2 * s, sy - 26 * s, 2 * s, 28 * s);
      ctx.fillStyle = '#c4a45a';
      ctx.fillRect(sx, sy - 24 * s, 14 * s, 18 * s);
      ctx.fillStyle = '#8e6e34';
      ctx.fillRect(sx, sy - 16 * s, 14 * s, 2 * s);
      ctx.fillRect(sx, sy - 10 * s, 14 * s, 2 * s);
    }
  }

  function lejosPuno(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 1. Destellos dorados y azules en el Lago Titicaca
    for (var i = 0; i < 20; i++) {
      var rx = farOff + 30 + ((i * 53) % 1020) + Math.round(Math.sin(t * 0.05 + i) * 8);
      var ry = 290 + (i % 6) * 24;
      var rw = 16 + ((i * 7) % 18);
      var a = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.07 * vel + i * 1.3));
      ctx.fillStyle = i % 3 === 0
        ? 'rgba(244, 214, 152, ' + a.toFixed(2) + ')'
        : 'rgba(130, 186, 232, ' + a.toFixed(2) + ')';
      ctx.fillRect(rx, ry, rw, 2);
    }

    // 2. Balsa de totora navegando lentamente por el lago + balsa amarrada meciendose
    var navX = midOff + (((t * 0.32 * vel + 420) % 1260) - 80);
    var navY = 342 + Math.round(Math.sin(t * 0.06 * vel) * 3);
    dibujarBalsaTotora(ctx, navX, navY, 1, true);

    var amarX = midOff + 590;
    var amarY = 416 + Math.round(Math.sin(t * 0.08 * vel + 1.2) * 4);
    dibujarBalsaTotora(ctx, amarX, amarY, 1.5, false);
  }

  function animarPuno(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 3. Bandada de aves del lago cruzando el cielo
    for (var b = 0; b < 5; b++) {
      var bx = farOff + (((t * 0.52 + b * 28) % 1140) - 40);
      var by = 112 + (b % 3) * 14 + Math.round(Math.sin(t * 0.08 + b) * 6);
      var ala = Math.sin(t * 0.24 + b) > 0 ? -3 : 2;
      ctx.fillStyle = '#f2e8dc';
      ctx.fillRect(Math.round(bx), by, 6, 2);
      ctx.fillRect(Math.round(bx) - 4, by + ala, 4, 2);
      ctx.fillRect(Math.round(bx) + 6, by + ala, 4, 2);
    }

    // 4. Pompones / borlas de colores ondeando en el mirador
    var mx = midOff + 910;
    var colsP = ['#d8464e', '#e8b638', '#4696c4', '#56a868'];
    for (var p = 0; p < 4; p++) {
      var sway = Math.round(Math.sin(t * 0.12 * vel + p * 1.1) * 4);
      ctx.fillStyle = colsP[p];
      ctx.fillRect(mx - 26 + p * 16 + sway, 274 + (p & 1) * 4, 6, 6);
    }
  }

  function frentePuno(ctx, t, camX) {
    var nearOff = Math.round(-camX) - MARGEN_PX;
    ctx.globalAlpha = 0.48;
    for (var i = 0; i < 22; i++) {
      var tx = nearOff + 14 + i * 64;
      var sway = Math.round(Math.sin(t * 0.06 + i * 0.9) * 4);
      ctx.fillStyle = (i & 1) === 0 ? '#5c4e24' : '#7a6834';
      ctx.fillRect(tx + sway, 510 + (i % 3) * 4, 4, 30);
      ctx.fillRect(tx + 8 + sway, 518, 4, 22);
    }
  }

  // ====================================================================
  // 7. HUANCAYO — Feria con toldos y cerros
  // ====================================================================

  function construirHuancayo() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo serrano luminoso + cerros con chacras del Valle del Mantaro
    ditherCielo(far.c, FAR_W, 0, 146, [
      '#1e56a0', '#3276be', '#569ad2', '#8ac0e2', '#c8dfea'
    ]);
    dibujarNube(far.c, 50, 22, 102, 16, '#ffffff', '#e4eef6', '#b2cbe0');
    dibujarNube(far.c, 244, 30, 86, 15, '#ffffff', '#e4eef6', '#b4cce0');
    dibujarNube(far.c, 408, 18, 92, 14, '#ffffff', '#e0ecf4', '#aec8de');

    // Base de valle para cobertura total
    px(far.c, 0, 145, FAR_W, VH - 145, '#3c4a44');
    // Cerros altos del valle
    dibujarCordillera(far.c, FAR_W, 188, 71, 66, 36, '#6a7a62', '#526252', '#3c4a44', null);
    dibujarCordillera(far.c, FAR_W, 206, 72, 42, 28, '#8a7a52', '#6a6448', '#4c4b3c', null);

    // Retazos geometricos de chacras y eucaliptos en las laderas
    var rngH = crearRng(73);
    var colsChacra = ['#6e7c44', '#8e7c48', '#566b46', '#98724c'];
    for (var ch = 0; ch < 24; ch++) {
      var cx = 14 + ((rngH() * (FAR_W - 44)) | 0);
      var cy = 158 + ((rngH() * 34) | 0);
      px(far.c, cx, cy, 18 + ((rngH() * 20) | 0), 7 + ((rngH() * 6) | 0), colsChacra[ch % colsChacra.length]);
    }
    // Casitas serranas de techo rojo en la falda
    for (var cs = 0; cs < 8; cs++) {
      var hsx = 32 + cs * 64 + ((rngH() * 16) | 0);
      var hsy = 176 + ((rngH() * 14) | 0);
      px(far.c, hsx, hsy, 10, 7, '#d4cab8');
      px(far.c, hsx - 1, hsy - 3, 12, 3, '#8e3d32');
    }

    // MID: Avenida de feria dominical con toldos rayados y puestos sombreados
    // Casitas de fondo tras los toldos (sin huecos entre edificios)
    px(mid.c, 0, 134, MID_W, SUELO_VY - 134, '#383238');
    for (var b = 0; b < 7; b++) {
      var bx = b * 88;
      px(mid.c, bx, 134, 88, 101, b % 2 === 0 ? '#685b54' : '#585358');
      px(mid.c, bx + 86, 134, 2, 101, '#3b3438');
      dibujarTejado(mid.c, bx - 1, 122, 88, 14, '#7a3e32', '#944f40', '#48231c');
      px(mid.c, bx + 16, 144, 14, 16, '#28232c');
      px(mid.c, bx + 54, 144, 14, 16, '#28232c');
    }

    // 5 Toldos de feria (colores tradicionales vivos en el techo, sombra oscura debajo)
    var toldos = [
      { x: 14, w: 108, c1: '#8e323c', c2: '#cfc0a4' },
      { x: 134, w: 112, c1: '#2e587e', c2: '#cbb47a' },
      { x: 258, w: 106, c1: '#3a6c4c', c2: '#cfc2a2' },
      { x: 376, w: 110, c1: '#8c5432', c2: '#d0c2a8' },
      { x: 498, w: 104, c1: '#643a6c', c2: '#c8b896' }
    ];
    var colArtesania = ['#8c4444', '#8e6e36', '#3d6674', '#6b486e', '#526e46', '#9a6842'];
    var rngM = crearRng(75);

    for (var ti = 0; ti < toldos.length; ti++) {
      var td = toldos[ti];
      var ty = 158;
      // Sombra profunda bajo el toldo (hace resaltar a los luchadores!)
      px(mid.c, td.x + 4, ty + 14, td.w - 8, SUELO_VY - (ty + 14), '#231d26');
      // Postes de madera
      px(mid.c, td.x + 2, ty + 12, 3, SUELO_VY - (ty + 12), '#5c412c');
      px(mid.c, td.x + td.w - 5, ty + 12, 3, SUELO_VY - (ty + 12), '#5c412c');

      // Mesas y exhibicion de mantas, mates burilados y ceramica (en sombra)
      px(mid.c, td.x + 6, 212, td.w - 12, 23, '#3c2c28');
      px(mid.c, td.x + 6, 210, td.w - 12, 3, '#62483c');
      for (var ar = 0; ar < 5; ar++) {
        var ax = td.x + 12 + ar * 18;
        var ac = colArtesania[(ti + ar) % colArtesania.length];
        if ((ti + ar) % 2 === 0) {
          // Pilas de tejidos / mantas dobladas
          px(mid.c, ax, 202, 13, 8, ac);
          px(mid.c, ax + 1, 205, 11, 2, '#9a8668');
        } else {
          // Ceramica / mates burilados
          px(mid.c, ax + 2, 201, 8, 9, '#7a5238');
          px(mid.c, ax + 4, 198, 4, 3, '#8e6244');
        }
      }
      // Telas colgadas al fondo del puesto
      for (var cl = 0; cl < 3; cl++) {
        var cx2 = td.x + 14 + cl * 30;
        px(mid.c, cx2, ty + 18, 20, 26, colArtesania[(ti * 2 + cl) % colArtesania.length]);
        px(mid.c, cx2 + 2, ty + 24, 16, 3, '#a48e68');
        px(mid.c, cx2 + 2, ty + 32, 16, 3, '#3c2c34');
      }

      // Lona del toldo a rayas con cenefa
      for (var sx = 0; sx < td.w; sx += 10) {
        var cc = ((sx / 10) & 1) === 0 ? td.c1 : td.c2;
        px(mid.c, td.x + sx, ty, Math.min(10, td.w - sx), 14, cc);
        px(mid.c, td.x + sx + 1, ty + 14, Math.max(1, Math.min(8, td.w - sx - 2)), 3, cc);
      }
      px(mid.c, td.x - 1, ty - 2, td.w + 2, 2, '#443228');
      if (rngM() > 0.5) {
        px(mid.c, td.x + 10, ty - 5, 2, 4, '#5c412c');
      }
    }

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#1a1624', 0.25);

    // NEAR: Calle empedrada de la feria
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#685b52',
      alt: '#5a4e46',
      linea: '#38302e',
      borde: '#88786c',
      luz: '#7e6f64',
      estilo: 'feria',
      filas: 8,
      pasoX: 26,
      semilla: 707
    });
    // Canastas de feria en los bordes extremos
    px(near.c, 18, SUELO_VY - 12, 18, 12, '#82643c');
    px(near.c, 20, SUELO_VY - 15, 14, 4, '#a25640');
    px(near.c, NEAR_W - 40, SUELO_VY - 12, 20, 12, '#7c603a');
    px(near.c, NEAR_W - 36, SUELO_VY - 15, 12, 4, '#8c8044');

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function animarHuancayo(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;

    // 1. Cometa de colores volando alto sobre los cerros
    var kx = farOff + 760 + Math.round(Math.sin(t * 0.03 * vel) * 34);
    var ky = 96 + Math.round(Math.cos(t * 0.045 * vel) * 16);
    ctx.fillStyle = '#e04e4e';
    ctx.fillRect(kx, ky, 10, 10);
    ctx.fillStyle = '#f2c444';
    ctx.fillRect(kx + 2, ky + 2, 6, 6);
    for (var col = 1; col <= 4; col++) {
      var cx = kx + 4 + Math.round(Math.sin(t * 0.14 + col) * 4);
      ctx.fillStyle = (col & 1) === 0 ? '#4498d4' : '#f2c444';
      ctx.fillRect(cx, ky + 10 + col * 5, 4, 2);
    }

    // 2. Cadenetas de papel festivas ondeando sobre la feria
    var colsC = ['#d84c52', '#e8b83c', '#3c8ac2', '#4ca462', '#d2689c'];
    for (var b = 0; b < 18; b++) {
      var bx = midOff + 48 + b * 64;
      var sag = Math.round(Math.sin(((b % 6) / 5) * Math.PI) * 18);
      var wave = Math.round(Math.sin(t * 0.12 * vel + b * 0.8) * 3);
      ctx.fillStyle = colsC[b % colsC.length];
      ctx.fillRect(bx, 294 + sag + wave, 10, 6);
      ctx.fillRect(bx + 2, 300 + sag + wave, 6, 4);
    }

    // 3. Feriantes y visitantes genericos animando bajo los toldos
    dibujarEspectador(ctx, midOff + 136, 412, '#6c323c', '#1e191c', '#b49448', t * 0.09 * vel, 'sombrero');
    dibujarEspectador(ctx, midOff + 382, 414, '#36506c', '#221c1c', '#c27a44', t * 0.08 * vel + 1.4, 'anima');
    dibujarEspectador(ctx, midOff + 634, 412, '#425e48', '#1d181c', '#b84c58', t * 0.10 * vel + 2.7, 'sombrero');
    dibujarEspectador(ctx, midOff + 894, 414, '#5a3a58', '#1f1a1c', '#b89a50', t * 0.08 * vel + 4.1, 'anima');

    // 4. Vaporcito subiendo de una olla tradicional de la feria
    var vx = midOff + 1068;
    for (var v = 0; v < 4; v++) {
      var vf = (t * 0.025 * vel + v * 0.25) % 1;
      var vy = Math.round(408 - vf * 44);
      var vxo = Math.round(Math.sin(vf * 6 + v) * 6);
      var va = Math.sin(vf * Math.PI) * 0.38;
      ctx.fillStyle = 'rgba(235, 232, 224, ' + va.toFixed(2) + ')';
      ctx.fillRect(vx + vxo, vy, 8, 6);
    }
  }

  function frenteHuancayo(ctx, t) {
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#221a18';
    ctx.fillRect(0, 526, W_LOG, 14);
    // Papelitos festivos bajos
    ctx.globalAlpha = 0.48;
    var cols = ['#d85458', '#e6b842', '#4c94c8'];
    for (var i = 0; i < 6; i++) {
      var pxp = ((i * 179 + t * 0.9) % 960);
      var pyp = 508 + ((i * 13 + Math.round(Math.sin(t * 0.08 + i) * 5)) % 22);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fillRect(Math.round(pxp), pyp, 4, 2);
    }
  }

  // ====================================================================
  // 8. IQUITOS — Malecon de rio y selva con lluvia fina
  // ====================================================================

  function construirIquitos() {
    var far = crearCapa(FAR_W, VH);
    var mid = crearCapa(MID_W, VH);
    var near = crearCapa(NEAR_W, VH);

    // FAR: Cielo amazonico humedo + selva lejana + Rio Amazonas
    ditherCielo(far.c, FAR_W, 0, 148, [
      '#1e303c', '#2c444e', '#3d5a60', '#547272', '#748a80', '#969c84'
    ]);
    dibujarNube(far.c, 22, 22, 118, 18, '#7e908c', '#586c6e', '#3a4c52');
    dibujarNube(far.c, 196, 14, 128, 20, '#84948e', '#5c7072', '#3c4e54');
    dibujarNube(far.c, 378, 26, 124, 18, '#7c8e8a', '#54686c', '#36484e');

    // Muralla lejana de selva amazonica (arboles lupuna y palmeras aguaje)
    var rngS = crearRng(81);
    px(far.c, 0, 134, FAR_W, 20, '#22362a');
    for (var ar = 0; ar < 46; ar++) {
      var ax = ar * 12;
      var ah = 14 + ((rngS() * 22) | 0);
      dibujarFollaje(far.c, ax, 140 - (ah >> 1), 11, ah >> 1, 800 + ar, '#17261e', '#243a2c', '#36523a');
    }
    // Copa alta de arbol lupuna sobresaliendo
    px(far.c, 166, 102, 4, 38, '#26342a');
    dibujarFollaje(far.c, 168, 100, 22, 9, 899, '#192a20', '#294230', '#3d5c40');
    px(far.c, 422, 106, 4, 34, '#26342a');
    dibujarFollaje(far.c, 424, 104, 18, 8, 900, '#192a20', '#294230', '#3d5c40');

    // Gran rio amazonico (aguas ocre-verdosas con reflejo de neblina)
    ditherCielo(far.c, FAR_W, 148, 238, [
      '#3c504c', '#354844', '#2d3f3c', '#253534', '#1e2c2c'
    ]);

    // MID: Malecon de Iquitos, baranda de hierro verde, palafitos y vegetacion
    // Palafitos / casitas ribereñas lejanas sobre pilotes a la izquierda
    var palafitos = [
      { x: 26, w: 48, col: '#4a5a5c' },
      { x: 82, w: 44, col: '#5c4c44' },
      { x: 478, w: 54, col: '#485852' }
    ];
    for (var pf = 0; pf < palafitos.length; pf++) {
      var p = palafitos[pf];
      px(mid.c, p.x + 4, 186, 2, 26, '#2d241e');
      px(mid.c, p.x + p.w - 6, 186, 2, 26, '#2d241e');
      px(mid.c, p.x + (p.w >> 1), 186, 2, 26, '#2d241e');
      px(mid.c, p.x, 160, p.w, 28, p.col);
      dibujarTejado(mid.c, p.x - 4, 148, p.w + 8, 14, '#5e4c36', '#766044', '#382c20');
      px(mid.c, p.x + 12, 168, 10, 10, '#8c6e42');
      px(mid.c, p.x + 28, 168, 10, 10, '#222628');
    }

    // Glorieta / pabellon de hierro y madera estilo amazonico en el centro-derecha
    var gx = 324;
    px(mid.c, gx + 4, 142, 4, 93, '#253a36');
    px(mid.c, gx + 102, 142, 4, 93, '#253a36');
    px(mid.c, gx + 52, 142, 4, 93, '#20322e');
    // Interior en penumbra verde-pizarra
    px(mid.c, gx + 8, 146, 94, 89, '#1b282a');
    // Techo a dos aguas con crestas ornamentales de hierro
    px(mid.c, gx - 4, 134, 118, 12, '#2d4642');
    px(mid.c, gx + 6, 124, 98, 12, '#3a5852');
    px(mid.c, gx + 22, 118, 66, 8, '#4a6b64');
    px(mid.c, gx + 54, 110, 2, 10, '#253a36');
    // Celosia de hierro bajo el alero
    for (var ce = gx + 8; ce < gx + 102; ce += 6) {
      px(mid.c, ce, 146, 2, 8, '#36544e');
    }

    // Muro y baranda verde ornamentada del malecon
    px(mid.c, 0, 210, MID_W, 25, '#323e3e');
    px(mid.c, 0, 208, MID_W, 3, '#4c5e5c');
    px(mid.c, 0, 190, MID_W, 2, '#28443e');
    for (var rb = 2; rb < MID_W; rb += 7) {
      px(mid.c, rb, 192, 2, 16, '#233c36');
    }
    for (var pi2 = 18; pi2 < MID_W; pi2 += 118) {
      px(mid.c, pi2 - 4, 186, 10, 49, '#3e4e4c');
      px(mid.c, pi2 - 5, 184, 12, 3, '#586c68');
    }

    // Palmeras tropicales y follaje exuberante en los lados
    dibujarPalmera(mid.c, 22, 212, 124, 14, '#362d26', '#4a3e34', '#183022', '#2b4f34');
    dibujarPalmera(mid.c, 586, 212, 118, -16, '#362d26', '#4a3e34', '#183022', '#2b4f34');
    dibujarFollaje(mid.c, 16, 204, 28, 20, 82, '#14261c', '#203c2a', '#345e3c');
    dibujarFollaje(mid.c, 594, 202, 30, 22, 83, '#14261c', '#203c2a', '#345e3c');

    // Faroles globo del malecon de Iquitos
    dibujarFarol(mid.c, 136, 140, SUELO_VY, '#223430', '#ffe092', '#ffbc60');
    dibujarFarol(mid.c, 254, 140, SUELO_VY, '#223430', '#ffe092', '#ffbc60');
    dibujarFarol(mid.c, 490, 140, SUELO_VY, '#223430', '#ffe092', '#ffbc60');

    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, '#101d20', 0.22);

    // NEAR: Losetas / azulejos humedos del malecon amazonico
    dibujarSueloPerspectiva(near.c, NEAR_W, SUELO_VY, VH, NEAR_W >> 1, {
      base: '#3a4648',
      alt: '#303b3e',
      linea: '#1d2528',
      borde: '#546666',
      luz: '#4d5d5e',
      estilo: 'azulejo',
      filas: 8,
      pasoX: 26,
      semilla: 808
    });

    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  function lejosIquitos(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;

    // 1. Peque-peque / lancha de madera surcando el rio Amazonas
    var lx = farOff + (((t * 0.42 * vel + 180) % 1160) - 60);
    var ly = 336 + Math.round(Math.sin(t * 0.08) * 2);
    // Estela blanca en el rio
    ctx.fillStyle = 'rgba(200, 224, 218, 0.35)';
    ctx.fillRect(Math.round(lx) - 34, ly + 12, 32, 2);
    ctx.fillRect(Math.round(lx) - 20, ly + 15, 22, 2);
    // Casco y techo de palma
    ctx.fillStyle = '#4e3628';
    ctx.fillRect(Math.round(lx), ly + 8, 36, 6);
    ctx.fillStyle = '#7c643c';
    ctx.fillRect(Math.round(lx) + 6, ly, 22, 6);
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(Math.round(lx) + 26, ly + 4, 4, 4);
  }

  function animarIquitos(ctx, t, camX, intensidad) {
    var vel = 1;
    var farOff = Math.round(-camX * 0.2) - MARGEN_PX;
    var midOff = Math.round(-camX * 0.5) - MARGEN_PX;
    var nearOff = Math.round(-camX) - MARGEN_PX;

    // 2. Reflejos calidos de los faroles sobre las losetas mojadas
    var faroles = [136, 254, 490];
    for (var fl = 0; fl < faroles.length; fl++) {
      var fx = midOff + faroles[fl] * 2;
      var pulso = 0.75 + 0.25 * Math.sin(t * 0.1 + fl * 2);
      ctx.fillStyle = 'rgba(255, 212, 128, ' + (0.14 * pulso).toFixed(2) + ')';
      ctx.fillRect(fx - 18, 274, 36, 32);
      // Reflejo en el suelo humedo
      ctx.fillStyle = 'rgba(255, 212, 128, ' + (0.12 * pulso).toFixed(2) + ')';
      ctx.fillRect(fx - 10, 474, 20, 44);
    }

    // 3. Lluvia fina diagonal tropical (determinista)
    var numGotas = 46 + Math.round(intensidad * 26);
    ctx.fillStyle = 'rgba(186, 222, 228, ' + (0.30 + intensidad * 0.14).toFixed(2) + ')';
    for (var g = 0; g < numGotas; g++) {
      var seedX = hash01(g * 29 + 5) * 1020;
      var seedY = hash01(g * 53 + 11) * 520;
      var speed = 6.5 + (g % 4) * 1.1;
      var gy = ((seedY + t * speed) % 500 + 500) % 500;
      var gx = ((seedX - t * speed * 0.22) % 1020 + 1020) % 1020 - 30;
      var ix = Math.round(gx);
      var iy = Math.round(gy);
      ctx.fillRect(ix, iy, 2, 8);
      ctx.fillRect(ix - 2, iy + 8, 2, 6);
    }

    // 4. Salpicaduras / ondas de lluvia en los charcos del suelo
    var numSalp = 8 + Math.round(intensidad * 5);
    for (var s = 0; s < numSalp; s++) {
      var ciclo = ((t * 0.09 + hash01(s * 37 + 19)) % 1 + 1) % 1;
      var sx = nearOff + 40 + Math.floor(hash01(s * 71 + 3 + Math.floor(t * 0.09 + s)) * 1340);
      var sy = 478 + Math.floor(hash01(s * 43 + 9) * 52);
      var rad = Math.round(ciclo * (10 + intensidad * 4));
      var sa = (1 - ciclo) * (0.38 + intensidad * 0.12);
      ctx.fillStyle = 'rgba(196, 232, 236, ' + sa.toFixed(2) + ')';
      ctx.fillRect(sx - rad, sy, rad * 2 + 2, 2);
    }
  }

  function frenteIquitos(ctx, t, camX) {
    var nearOff = Math.round(-camX) - MARGEN_PX;
    // Hojas bajas de helecho tropical en el borde inferior
    ctx.globalAlpha = 0.42;
    for (var i = 0; i < 12; i++) {
      var hx = nearOff + 30 + i * 116;
      var sway = Math.round(Math.sin(t * 0.07 + i) * 3);
      ctx.fillStyle = '#152c20';
      ctx.fillRect(hx + sway, 514, 16, 4);
      ctx.fillRect(hx + 4 + sway, 518, 20, 4);
      ctx.fillRect(hx + 2, 522, 18, 18);
    }
    // Lluvia fina en primer plano (estrictamente y > 500)
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#bce0e6';
    for (var g = 0; g < 14; g++) {
      var gx = ((hash01(g * 61 + 2) * 980 - t * 2.2) % 980 + 980) % 980;
      var gy = 504 + ((hash01(g * 19 + 7) * 36 + t * 4.5) % 34);
      ctx.fillRect(Math.round(gx), Math.round(gy), 2, 8);
    }
  }

  // ---------- Despachadores por escenario ----------

  var CONSTRUCTORES = {
    lima: construirLima,
    trujillo: construirTrujillo,
    piura: construirPiura,
    cusco: construirCusco,
    arequipa: construirArequipa,
    puno: construirPuno,
    huancayo: construirHuancayo,
    iquitos: construirIquitos
  };

  var ANIMADORES = {
    lima: animarLima,
    trujillo: animarTrujillo,
    piura: animarPiura,
    cusco: animarCusco,
    arequipa: animarArequipa,
    puno: animarPuno,
    huancayo: animarHuancayo,
    iquitos: animarIquitos
  };

  // Animaciones lejanas: se dibujan entre la capa far y la mid
  var LEJOS = { lima: lejosLima, piura: lejosPiura, puno: lejosPuno, iquitos: lejosIquitos };

  var FRENTES = {
    lima: frenteLima,
    trujillo: frenteTrujillo,
    piura: frentePiura,
    cusco: frenteCusco,
    arequipa: frenteArequipa,
    puno: frentePuno,
    huancayo: frenteHuancayo,
    iquitos: frenteIquitos
  };

  // ---------- Sedes externas (js/sedes/<id>.js); ver DISENO_SEDES.md ----------
  // Si falta o falla el archivo de una sede se usa el fondo integrado de arriba.
  var REGISTRO = {};

  function registrar(id, def) {
    if (!(IDS_MAPA[id] || RESPALDO[id]) || !def || typeof def.construir !== 'function') {
      console.warn('[BL.escenarios] Sede no válida:', id);
      return false;
    }
    REGISTRO[id] = def;
    delete cache[id];
    return true;
  }

  function descartar(id, e) {
    console.warn('[BL.escenarios] Falla la sede "' + id + '", se usa el fondo integrado:', e);
    delete REGISTRO[id];
    delete cache[id];
  }

  function construirRegistrada(def) {
    var far = crearCapa(FAR_W, VH), mid = crearCapa(MID_W, VH), near = crearCapa(NEAR_W, VH);
    px(far.c, 0, 0, FAR_W, VH, '#2a2a38');
    px(near.c, 0, SUELO_VY, NEAR_W, VH - SUELO_VY, '#4a4440');
    def.construir(far.c, mid.c, near.c);
    var v = def.velo || {};
    aplicarBandaLegibilidad(mid.c, MID_W, 100, SUELO_VY, v.color || '#14121f', v.alfa === undefined ? 0.24 : v.alfa);
    return { far: far.cv, mid: mid.cv, near: near.cv };
  }

  // Devuelve la función de una fase ('lejos' | 'animar' | 'frente') para la sede, o null
  function faseDe(clave, fase) {
    if (REGISTRO[clave]) return typeof REGISTRO[clave][fase] === 'function' ? REGISTRO[clave][fase] : null;
    return (fase === 'lejos' ? LEJOS : fase === 'animar' ? ANIMADORES : FRENTES)[clave] || null;
  }

  function ejecutarFase(clave, fase, ctx, t, cam, intensidad) {
    var fn = faseDe(clave, fase);
    if (!fn) return;
    var x = { far: Math.round(-cam * 0.2) - MARGEN_PX, mid: Math.round(-cam * 0.5) - MARGEN_PX, near: Math.round(-cam) - MARGEN_PX };
    ctx.save();
    try { fn(ctx, t, cam, intensidad, x); }
    catch (e) {
      if (!REGISTRO[clave]) { ctx.restore(); throw e; }
      descartar(clave, e);
    }
    ctx.restore();
  }

  function preparar(id) {
    var clave = resolverId(id);
    if (!cache[clave] && REGISTRO[clave]) {
      try { cache[clave] = construirRegistrada(REGISTRO[clave]); } catch (e) { descartar(clave, e); }
    }
    if (!cache[clave]) {
      var base = CONSTRUCTORES[clave] ? clave : RESPALDO[clave];
      if (base !== clave) return preparar(base);
      cache[clave] = CONSTRUCTORES[clave]();
    }
    return cache[clave];
  }

  function dibujarFondo(ctx, id, info) {
    if (!ctx) return;
    var clave = resolverId(id);
    var capas = preparar(clave);
    var inf = info || {};
    var t = typeof inf.t === 'number' ? inf.t : 0;
    var camX = typeof inf.camX === 'number' ? inf.camX : 0;
    var W = inf.ancho || W_LOG;
    var H = inf.alto || H_LOG;
    var intensidad = typeof inf.intensidad === 'number' ? clamp(inf.intensidad, 0, 1) : 0;
    var cam = clamp(camX, -10, 450);

    ctx.save();
    if (W !== W_LOG || H !== H_LOG) {
      ctx.scale(W / W_LOG, H / H_LOG);
    }
    ctx.imageSmoothingEnabled = false;

    var farX = Math.round(-cam * 0.2) - MARGEN_PX;
    var midX = Math.round(-cam * 0.5) - MARGEN_PX;
    var nearX = Math.round(-cam) - MARGEN_PX;

    // Capa lejana (paralaje 0.2)
    ctx.drawImage(capas.far, farX, 0, FAR_W * S, VH * S);
    ejecutarFase(clave, 'lejos', ctx, t, cam, intensidad);
    // Capa media (paralaje 0.5)
    ctx.drawImage(capas.mid, midX, 0, MID_W * S, VH * S);
    // Suelo y plano cercano (paralaje 1.0)
    ctx.drawImage(capas.near, nearX, 0, NEAR_W * S, VH * S);

    // Elementos animados propios de la sede
    ejecutarFase(clave, 'animar', ctx, t, cam, intensidad);

    ctx.restore();
  }

  function dibujarFrente(ctx, id, info) {
    if (!ctx) return;
    var clave = resolverId(id);
    var inf = info || {};
    var t = typeof inf.t === 'number' ? inf.t : 0;
    var camX = typeof inf.camX === 'number' ? inf.camX : 0;
    var W = inf.ancho || W_LOG;
    var H = inf.alto || H_LOG;
    var cam = clamp(camX, -10, 450);

    ctx.save();
    if (W !== W_LOG || H !== H_LOG) {
      ctx.scale(W / W_LOG, H / H_LOG);
    }
    ctx.imageSmoothingEnabled = false;

    // Contrato estricto: solo y > 500 y alfa <= 0.6
    ctx.beginPath();
    ctx.rect(0, 501, W_LOG, H_LOG - 501);
    ctx.clip();

    ejecutarFase(clave, 'frente', ctx, t, cam, typeof inf.intensidad === 'number' ? clamp(inf.intensidad, 0, 1) : 0);

    ctx.restore();
  }

  BL.escenarios = {
    ids: IDS.slice(),
    preparar: preparar,
    dibujarFondo: dibujarFondo,
    dibujarFrente: dibujarFrente,
    registrar: registrar,
    registradas: function () { return Object.keys(REGISTRO); },
    util: {
      FAR_W: FAR_W, MID_W: MID_W, NEAR_W: NEAR_W, VH: VH, SUELO_VY: SUELO_VY,
      px: px, elipse: elipse, trapecio: trapecio, linea: linea, vano: vano, muro: muro,
      cielo: ditherCielo, nube: dibujarNube, cordillera: dibujarCordillera, follaje: dibujarFollaje,
      tejado: dibujarTejado, palmera: dibujarPalmera, farol: dibujarFarol, velo: aplicarBandaLegibilidad,
      suelo: dibujarSueloPerspectiva, espectador: dibujarEspectador,
      crearRng: crearRng, hash01: hash01, clamp: clamp
    }
  };
})();
