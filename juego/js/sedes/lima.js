// Sede: Lima — Plaza Mayor al atardecer, con garúa alta (ver DISENO_SEDES.md §2.1)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var PIEDRA = '#8f7d66', PIEDRA_D = '#6e5f50', PIEDRA_L = '#b09a7c';
  var PIZ = '#4a4f5e', PIZ_L = '#666c7e', PIZ_D = '#333746';
  var CEDRO = '#4a2c1e', CEDRO_L = '#6b432c', CEDRO_D = '#2e1a12';
  var OCRE = '#96702f', OCRE_D = '#6d5024', OCRE_L = '#b08a44';
  var CREMA = '#9a8a70', CREMA_D = '#7a6c58', CREMA_L = '#bcab8c';
  var BRONCE = '#3c5148', BRONCE_L = '#587264', BRONCE_D = '#263530';
  var HUECO = '#2a1e22', LUZ = '#e8a84e';

  // ventanas encendidas y faroles (coordenadas de la capa mid)
  var VENTANAS = [[84, 214, 7, 9], [168, 214, 7, 9], [219, 140, 7, 10], [393, 140, 7, 10],
    [306, 126, 9, 8], [462, 150, 8, 10], [526, 150, 8, 10], [590, 150, 8, 10]];
  var FAROLES = [130, 484];

  // Balcón de cajón limeño: caja de cedro volada, con celosía
  function balcon(c, x, y, w, h) {
    px(c, x + 2, y + h, w - 4, 4, 'rgba(20,10,12,.45)');
    px(c, x - 2, y - 4, w + 4, 4, CEDRO_D);
    px(c, x - 1, y - 5, w + 2, 2, CEDRO_L);
    px(c, x, y, w, h, CEDRO);
    var i, m = y + Math.round(h * .55);
    for (i = x + 3; i < x + w - 2; i += 4) px(c, i, y + 3, 1, m - y - 4, CEDRO_D);
    for (i = y + 6; i < m - 1; i += 4) px(c, x + 2, i, w - 4, 1, CEDRO_L);
    px(c, x, m, w, 2, CEDRO_L);
    for (i = x + 3; i < x + w - 9; i += 12) {
      px(c, i, m + 4, 9, y + h - m - 7, CEDRO_D);
      px(c, i + 1, m + 5, 7, 1, CEDRO_L);
    }
    px(c, x, y, 2, h, CEDRO_L);
    px(c, x + (w >> 1) - 1, y, 2, h, CEDRO_D);
    px(c, x - 1, y + h - 1, w + 2, 2, CEDRO_D);
    for (i = x + 4; i < x + w - 3; i += 14) { px(c, i, y + h + 1, 4, 3, CEDRO_D); px(c, i + 1, y + h + 4, 2, 2, CEDRO_D); }
  }

  function hornacina(c, x, y, w, h) {
    u.vano(c, x, y, w, y + h, HUECO, PIEDRA_L);
    px(c, x + (w >> 1) - 1, y + 5, 3, h - 7, PIEDRA_D);
    px(c, x + (w >> 1) - 1, y + 4, 2, 2, PIEDRA);
    px(c, x - 2, y + h, w + 4, 2, PIEDRA_L);
  }

  function torre(c, x) {
    // fuste hasta el suelo, con sillería
    px(c, x, 112, 38, 123, PIEDRA);
    var y;
    for (y = 120; y < 232; y += 9) px(c, x, y, 38, 1, '#83725d');
    px(c, x, 112, 3, 123, PIEDRA_L);
    px(c, x + 33, 112, 5, 123, PIEDRA_D);
    hornacina(c, x + 13, 164, 12, 26);
    u.vano(c, x + 13, 204, 12, 235, HUECO, PIEDRA_L);
    // cuerpo de campanas
    px(c, x + 1, 58, 36, 54, PIEDRA);
    px(c, x + 1, 58, 3, 54, PIEDRA_L);
    px(c, x + 32, 58, 5, 54, PIEDRA_D);
    u.vano(c, x + 12, 68, 14, 102, HUECO, PIEDRA_L);
    px(c, x + 15, 80, 8, 8, BRONCE);          // campana
    px(c, x + 14, 87, 10, 2, BRONCE_L);
    px(c, x + 12, 77, 14, 2, CEDRO);
    px(c, x + 5, 66, 3, 36, PIEDRA_D); px(c, x + 30, 66, 3, 36, PIEDRA_D);
    px(c, x - 3, 108, 44, 4, PIEDRA_L); px(c, x - 1, 112, 40, 2, PIEDRA_D);
    px(c, x - 3, 56, 44, 4, PIEDRA_L); px(c, x - 1, 60, 40, 2, PIEDRA_D);
    // chapitel de pizarra
    u.trapecio(c, x + 16, 6, 34, x + 3, 32, 56, PIZ);
    u.trapecio(c, x + 16, 2, 34, x + 3, 12, 56, PIZ_L);
    for (y = 40; y < 56; y += 5) px(c, x + 19 - ((y - 34) * 13 / 22 | 0), y, 6 + ((y - 34) * 26 / 22 | 0), 1, PIZ_D);
    px(c, x + 16, 31, 6, 4, PIEDRA_L);
    px(c, x + 18, 24, 2, 8, PIZ_D); px(c, x + 16, 26, 6, 2, PIZ_D);
    // pináculos
    px(c, x, 50, 4, 6, PIEDRA_L); px(c, x + 1, 46, 2, 4, PIEDRA);
    px(c, x + 34, 50, 4, 6, PIEDRA_D); px(c, x + 35, 46, 2, 4, PIEDRA_D);
  }

  function catedral(c) {
    // cuerpo de la nave
    px(c, 236, 112, 148, 123, PIEDRA);
    var x, y;
    for (y = 120; y < 232; y += 9) px(c, 236, y, 148, 1, '#83725d');
    px(c, 236, 108, 148, 5, PIEDRA_L);
    px(c, 236, 113, 148, 2, PIEDRA_D);
    for (x = 244; x < 278; x += 12) { px(c, x, 100, 4, 8, PIEDRA_D); px(c, x + 1, 97, 2, 3, PIEDRA_L); }
    for (x = 346; x < 378; x += 12) { px(c, x, 100, 4, 8, PIEDRA_D); px(c, x + 1, 97, 2, 3, PIEDRA_L); }
    // puertas laterales y hornacinas
    u.vano(c, 250, 196, 18, 235, HUECO, PIEDRA_L);
    u.vano(c, 352, 196, 18, 235, HUECO, PIEDRA_L);
    px(c, 258, 205, 1, 30, CEDRO); px(c, 360, 205, 1, 30, CEDRO);
    hornacina(c, 253, 130, 12, 30);
    hornacina(c, 355, 130, 12, 30);
    px(c, 246, 170, 28, 3, PIEDRA_L); px(c, 346, 170, 28, 3, PIEDRA_L);
    // portada central en tres calles
    px(c, 278, 104, 64, 131, PIEDRA_L);
    px(c, 280, 106, 60, 129, '#9c886d');
    [280, 293, 324, 337].forEach(function (cx) {
      px(c, cx, 118, 3, 117, PIEDRA_L); px(c, cx + 2, 118, 1, 117, PIEDRA_D);
    });
    hornacina(c, 284, 126, 8, 24); hornacina(c, 328, 126, 8, 24);
    hornacina(c, 284, 172, 8, 26); hornacina(c, 328, 172, 8, 26);
    hornacina(c, 304, 138, 12, 24);
    u.vano(c, 305, 116, 10, 134, HUECO, PIEDRA_L);
    px(c, 276, 164, 68, 4, PIEDRA_L); px(c, 278, 168, 64, 2, PIEDRA_D);
    u.vano(c, 298, 178, 24, 235, CEDRO_D, PIEDRA);
    px(c, 309, 190, 2, 45, CEDRO_L);
    for (y = 196; y < 232; y += 8) { px(c, 301, y, 6, 1, CEDRO); px(c, 313, y, 6, 1, CEDRO); }
    // frontón
    u.trapecio(c, 306, 8, 88, 276, 68, 106, PIEDRA_L);
    u.trapecio(c, 307, 6, 93, 285, 50, 104, PIEDRA);
    u.elipse(c, 310, 99, 4, 4, HUECO);
    px(c, 309, 79, 2, 10, PIEDRA_D); px(c, 306, 82, 8, 2, PIEDRA_D);
    torre(c, 204);
    torre(c, 378);
    px(c, 200, 230, 220, 5, PIEDRA_D);
  }

  function palacio(c) {
    px(c, 60, 122, 136, 113, CREMA);
    px(c, 60, 118, 136, 5, CREMA_L);
    px(c, 60, 123, 136, 2, CREMA_D);
    var x;
    for (x = 62; x < 194; x += 10) px(c, x, 112, 4, 6, CREMA_D);
    px(c, 60, 186, 136, 2, CREMA_D);
    px(c, 60, 230, 136, 5, PIEDRA_D);
    px(c, 60, 122, 3, 113, CREMA_L);
    // ventanas altas
    for (x = 70; x < 192; x += 22) { px(c, x, 127, 8, 9, HUECO); px(c, x - 1, 126, 10, 1, CREMA_L); }
    // portada central de piedra
    px(c, 113, 188, 30, 47, PIEDRA);
    px(c, 111, 186, 34, 4, PIEDRA_L);
    u.vano(c, 118, 196, 20, 235, CEDRO_D, PIEDRA_L);
    px(c, 127, 204, 2, 31, CEDRO);
    u.trapecio(c, 126, 4, 176, 115, 26, 186, PIEDRA_L);
    // ventanas bajas con reja
    [70, 88, 154, 172].forEach(function (wx) {
      px(c, wx, 200, 13, 22, HUECO);
      for (var i = 2; i < 13; i += 4) px(c, wx + i, 200, 1, 22, CREMA_D);
      px(c, wx - 1, 198, 15, 2, CREMA_L); px(c, wx - 1, 222, 15, 2, CREMA_L);
    });
    balcon(c, 68, 142, 52, 40);
    balcon(c, 136, 142, 52, 40);
  }

  function portales(c) {
    px(c, 430, 126, 180, 109, OCRE);
    px(c, 430, 121, 180, 6, OCRE_L);
    px(c, 430, 127, 180, 2, OCRE_D);
    var x;
    for (x = 434; x < 608; x += 8) px(c, x, 115, 3, 6, OCRE_D);
    px(c, 430, 186, 180, 4, OCRE_L);
    px(c, 430, 190, 180, 2, OCRE_D);
    // portales: galería en sombra con arcos
    for (x = 437; x < 600; x += 32) {
      u.vano(c, x, 198, 22, 235, HUECO, OCRE_L);
      px(c, x + 8, 214, 6, 21, '#3a2822');
      px(c, x - 6, 208, 5, 27, OCRE_D);
      px(c, x - 7, 206, 7, 2, OCRE_L);
    }
    px(c, 430, 230, 4, 5, OCRE_D);
    // ventanas y balcones de cajón
    for (x = 436; x < 600; x += 16) { px(c, x, 132, 6, 8, HUECO); px(c, x - 1, 131, 8, 1, OCRE_L); }
    balcon(c, 438, 146, 46, 34);
    balcon(c, 502, 146, 46, 34);
    balcon(c, 566, 146, 40, 34);
    px(c, 430, 126, 3, 109, OCRE_L);
  }

  function taza(c, y, rx) {
    u.trapecio(c, 305 - rx, rx * 2, y, 305 - (rx >> 1), rx, y + 6, BRONCE);
    px(c, 305 - rx - 1, y - 2, rx * 2 + 3, 2, BRONCE_L);
    px(c, 305 - (rx >> 1), y + 5, rx, 1, BRONCE_D);
  }

  function pileta(c) {
    // fuente de piedra con el juego de tazas de bronce
    u.trapecio(c, 273, 65, 224, 277, 57, 235, BRONCE);
    px(c, 270, 222, 71, 3, BRONCE_L);
    px(c, 276, 229, 59, 1, BRONCE_D);
    px(c, 301, 206, 9, 17, BRONCE_D);
    px(c, 303, 206, 2, 17, BRONCE_L);
    taza(c, 205, 22);
    px(c, 302, 190, 7, 14, BRONCE); px(c, 303, 190, 2, 14, BRONCE_L);
    taza(c, 188, 13);
    px(c, 303, 174, 5, 13, BRONCE); px(c, 303, 174, 1, 13, BRONCE_L);
    u.elipse(c, 305, 172, 3, 3, BRONCE_L);
    px(c, 305, 167, 1, 3, BRONCE_L);
  }

  function construir(far, mid, near) {
    u.cielo(far, u.FAR_W, 0, 175, ['#2a1d4a', '#402660', '#5a2f62', '#803c61', '#a34c5e', '#c36356', '#dd7c50', '#ea9a58', '#f3b765']);
    u.nube(far, 210, 58, 90, 13, '#c36a62', '#8c4660', '#5a2f62');
    u.nube(far, 368, 40, 76, 12, '#b35a66', '#7c3c62', '#4c2a5c');
    u.nube(far, 444, 92, 70, 12, '#f0a866', '#c8705a', '#924a5c');
    // cerro San Cristóbal, con sus casitas y la cruz
    u.trapecio(far, 124, 22, 76, 40, 196, 186, '#5a3454');
    u.trapecio(far, 135, 11, 76, 140, 96, 186, '#472a48');
    px(far, 133, 63, 3, 14, '#e8c4a0');
    px(far, 129, 67, 11, 3, '#e8c4a0');
    var i;
    for (i = 0; i < 130; i++) {
      var yy = 88 + (u.hash01(i * 3) * 86 | 0);
      var ancho = 11 + (yy - 76) * .79;
      var xx = 135 + ((u.hash01(i * 7) - .5) * 2 * ancho * .9 | 0);
      px(far, xx, yy, 4, 3, i % 3 ? '#7a4858' : '#684058');
      if (i % 4 === 0) px(far, xx + 1, yy + 1, 1, 1, '#ffd884');
    }
    // techos lejanos planos
    px(far, 0, 180, u.FAR_W, 90, '#33203a');
    for (var x = 0; x < u.FAR_W; x += 26) {
      var h = 165 + (u.hash01(x + 5) * 20 | 0);
      px(far, x, h, 24 + (x % 3) * 2, 190 - h, x % 52 ? '#4a2c46' : '#553248');
      px(far, x, h, 24, 2, '#6e4254');
      px(far, x + 6, h + 6, 2, 3, '#c98a50');
    }
    px(far, 0, 196, u.FAR_W, 74, '#231828');

    palacio(mid);
    catedral(mid);
    portales(mid);
    u.palmera(mid, 176, 235, 130, -7, '#4a342a', '#6e503a', '#22382a', '#3c5c38');
    u.palmera(mid, 446, 235, 130, 7, '#4a342a', '#6e503a', '#22382a', '#3c5c38');
    pileta(mid);
    FAROLES.forEach(function (fx) { u.farol(mid, fx, 186, 235, '#241c22', '#f4b858', '#f0a040'); });

    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#6f6258', alt: '#5d524b', linea: '#3b332f', borde: '#94836e', luz: '#776a5f',
      estilo: 'mosaico', filas: 7, pasoX: 30, semilla: 21
    });
    // bancas bajas de mármol
    [30, 650].forEach(function (bx) {
      px(near, bx - 2, 246, 46, 3, 'rgba(20,12,16,.4)');
      px(near, bx + 3, 232, 6, 15, '#877d78'); px(near, bx + 33, 232, 6, 15, '#877d78');
      px(near, bx, 228, 42, 6, '#a89c94'); px(near, bx, 228, 42, 2, '#c4b8ac');
      px(near, bx + 10, 231, 12, 1, '#7c726e');
    });
  }

  function lejos(ctx, t, cam, inten, x) {
    // garúa alta: velos a la deriva por delante del cerro
    for (var i = 0; i < 4; i++) {
      var gx = x.far + (u.hash01(i * 11) * 1200 + t * (.12 + i * .03)) % 1300 - 200;
      var gy = 120 + i * 52;
      ctx.fillStyle = 'rgba(226,200,210,.10)';
      ctx.fillRect(Math.round(gx), gy, 240, 10);
      ctx.fillRect(Math.round(gx) + 40, gy - 6, 130, 6);
    }
  }

  function animar(ctx, t, cam, inten, x) {
    var i, k, f;
    var cx = x.mid + 611;
    // ventanas que laten
    for (i = 0; i < VENTANAS.length; i++) {
      var v = VENTANAS[i];
      ctx.fillStyle = 'rgba(232,168,78,' + (.34 + .14 * Math.sin(t * .045 + i * 1.9)).toFixed(2) + ')';
      ctx.fillRect(x.mid + v[0] * 2, v[1] * 2, v[2] * 2, v[3] * 2);
    }
    // halos de faroles
    for (i = 0; i < FAROLES.length; i++) {
      var a = .10 + .04 * Math.sin(t * .09 + i * 2.4);
      var hx = x.mid + FAROLES[i] * 2 + 1;
      ctx.fillStyle = 'rgba(255,190,100,' + a.toFixed(2) + ')';
      ctx.fillRect(hx - 14, 354, 28, 24);
      ctx.fillRect(hx - 8, 348, 16, 36);
    }
    // pileta: surtidor, dos arcos por lado y gotas
    ctx.fillStyle = 'rgba(190,214,222,.55)';
    for (i = 0; i < 5; i++) {
      f = (t * .03 + i / 5) % 1;
      ctx.fillRect(cx - 1 + Math.round(Math.sin(i * 2.6) * 5 * f), Math.round(336 - Math.sin(f * Math.PI) * 14), 2, 4);
    }
    for (k = -1; k <= 1; k += 2) {
      for (i = 0; i < 6; i++) {
        f = (t * .022 + i / 6) % 1;
        ctx.fillRect(Math.round(cx + k * (8 + f * 22)), Math.round(348 - Math.sin(f * 2.4) * 12 + f * f * 52), 3, 4);
        ctx.fillRect(Math.round(cx + k * (24 + f * 20)), Math.round(406 - Math.sin(f * 2.4) * 8 + f * f * 40), 2, 4);
      }
    }
    for (i = 0; i < 7; i++) {
      var s = Math.sin(t * .12 + i * 2.2);
      if (s > .2) ctx.fillRect(Math.round(cx - 62 + i * 20 + s * 3), 446, 5, 2);
    }
    // bandada de palomas que cruza las torres
    var vuelo = (t * .9) % 1500 - 200;
    ctx.fillStyle = 'rgba(30,20,36,.8)';
    for (i = 0; i < 9; i++) {
      var bx = Math.round(x.mid + vuelo + u.hash01(i * 5) * 130);
      var by = Math.round(96 + u.hash01(i * 9) * 80 + Math.sin(t * .04 + i) * 7);
      var ala = Math.sin(t * .28 + i * 1.7) > 0 ? -3 : 2;
      ctx.fillRect(bx, by, 5, 3);
      ctx.fillRect(bx - 4, by + ala, 4, 2);
      ctx.fillRect(bx + 5, by + ala, 4, 2);
    }
    u.espectador(ctx, x.mid + 150 * 2, 444, '#5c3a44', '#241816', '#b08a5a', t * .06, '');
    u.espectador(ctx, x.mid + 470 * 2, 444, '#3a4a5c', '#1c1414', '#a08868', t * .06 + 2.3, 'sombrero');
  }

  function frente(ctx, t) {
    // reflejos de la losa húmeda por la garúa
    ctx.fillStyle = 'rgba(243,183,101,.14)';
    for (var i = 0; i < 16; i++) {
      var a = Math.sin(t * .03 + i * 2.1);
      ctx.fillRect(Math.round(u.hash01(i * 17) * 940), 504 + (u.hash01(i * 23) * 32 | 0), 14 + Math.round(a * 6), 2);
    }
    ctx.fillStyle = 'rgba(28,18,28,.3)';
    ctx.fillRect(0, 530, 960, 10);
  }

  BL.escenarios.registrar('lima', { construir: construir, lejos: lejos, animar: animar, frente: frente,
    velo: { color: '#1e1524', alfa: .26 } });
})();
