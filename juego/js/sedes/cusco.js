(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;
  var TONOS = ['#77756c', '#625f58', '#4c4a46'];

  function piedra(c, x, y, w, h, alto, ancho, semilla) {
    u.muro(c, x, y, w, h, {
      tonos: TONOS, junta: '#33322f', luz: '#918e82', sombra: '#33322f',
      alto: alto, ancho: ancho, semilla: semilla
    });
  }

  function recintoHastial(c, x, yBase, w, hMuro, hTecho) {
    px(c, x + 2, yBase - hMuro, w - 4, hMuro, '#3b3935');
    piedra(c, x, yBase - hMuro, w, hMuro, 6, 9, x + yBase);
    u.trapecio(c, x + (w >> 1) - 3, 6, yBase - hMuro - hTecho, x, w, yBase - hMuro, '#625f58');
    u.trapecio(c, x + (w >> 1) - 2, 4, yBase - hMuro - hTecho + 2, x + 2, w - 4, yBase - hMuro, '#77756c');
    u.linea(c, x, yBase - hMuro, x + (w >> 1) - 2, yBase - hMuro - hTecho, '#918e82', 1);
    u.linea(c, x + (w >> 1) + 2, yBase - hMuro - hTecho, x + w, yBase - hMuro, '#33322f', 1);
    u.trapecio(c, x + 8, 5, yBase - hMuro + 6, x + 6, 9, yBase - hMuro + 16, '#232220');
    u.trapecio(c, x + w - 13, 5, yBase - hMuro + 6, x + w - 15, 9, yBase - hMuro + 16, '#232220');
    u.trapecio(c, x + (w >> 1) - 4, 8, yBase - hMuro + 10, x + (w >> 1) - 6, 12, yBase, '#1e1d1b');
    px(c, x + (w >> 1) - 6, yBase - hMuro + 8, 12, 2, '#918e82');
  }

  function construir(far, mid, near) {
    // FAR: amanecer, cordillera y Huayna Picchu
    u.cielo(far, u.FAR_W, 0, 170, ['#24406e', '#4a6f9c', '#8fa8bc', '#e2b9a0', '#f6d9a0']);
    px(far, 0, 170, u.FAR_W, u.VH - 170, '#2f4a48');

    u.nube(far, 40, 50, 76, 14, '#f6d9a0', '#e2b9a0', '#8fa8bc');
    u.nube(far, 420, 54, 84, 15, '#f6d9a0', '#e2b9a0', '#8fa8bc');
    u.nube(far, 170, 56, 56, 12, '#f6d9a0', '#c8a998', '#8fa8bc');

    for (var r = 0; r < 5; r++) {
      var rx = -20 + r * 58;
      u.trapecio(far, rx, 14 + (r % 2) * 8, 0, rx + 115, 36 + (r % 2) * 10, 195,
        r % 2 === 0 ? 'rgba(246,217,160,0.09)' : 'rgba(226,185,160,0.06)');
    }

    u.cordillera(far, u.FAR_W, 170, 42, 60, 28, '#6f87a0', '#5b7390', '#485d78', null);
    u.cordillera(far, u.FAR_W, 184, 77, 36, 22, '#536c7a', '#3f5f58', '#2f4a48', null);

    // Huchuy Picchu
    u.trapecio(far, 236, 10, 112, 206, 62, 190, '#3f5f58');
    u.trapecio(far, 236, 5, 112, 206, 30, 190, '#5d7f66');
    u.trapecio(far, 241, 5, 112, 236, 32, 190, '#2f4a48');

    // Huayna Picchu
    u.trapecio(far, 314, 30, 46, 272, 114, 96, '#3f5f58');
    u.trapecio(far, 272, 114, 96, 235, 195, 190, '#3f5f58');
    u.elipse(far, 330, 50, 18, 9, '#5d7f66');
    u.trapecio(far, 314, 14, 46, 272, 54, 96, '#5d7f66');
    u.trapecio(far, 272, 54, 96, 235, 92, 190, '#5d7f66');
    u.trapecio(far, 328, 16, 46, 326, 60, 96, '#2f4a48');
    u.trapecio(far, 326, 60, 96, 327, 103, 190, '#2f4a48');
    var rng = u.crearRng(1911);
    for (var m = 0; m < 18; m++) {
      var my = 62 + Math.floor(rng() * 110);
      var spread = 18 + Math.floor((my - 46) * 0.6);
      var mx = 330 + Math.floor((rng() * 2 - 1) * spread);
      var mw = 8 + Math.floor(rng() * 14);
      var mh = 4 + Math.floor(rng() * 8);
      px(far, mx, my, mw, mh, mx < 328 ? '#4d6a3a' : '#263d3a');
    }
    px(far, 316, 54, 16, 2, '#77756c');
    px(far, 320, 58, 18, 2, '#625f58');
    px(far, 324, 62, 14, 2, '#4c4a46');

    // Laderas laterales
    u.trapecio(far, 0, 120, 130, 0, 210, 235, '#2f4a48');
    u.trapecio(far, 430, 114, 136, 380, 164, 235, '#2f4a48');
    u.follaje(far, 60, 188, 70, 26, 12, '#2f4a48', '#3f5832', '#4d6a3a');
    u.follaje(far, 480, 190, 74, 28, 24, '#2f4a48', '#3f5832', '#4d6a3a');

    // MID izquierda: andenes
    for (var i = 0; i < 6; i++) {
      var ay = 235 - (i + 1) * 14;
      var aw = 235 - i * 18;
      piedra(mid, 0, ay + 4, aw, 10, 5, 8, 300 + i * 17);
      px(mid, 0, ay, aw, 4, '#4d6a3a');
      px(mid, 0, ay, aw, 1, '#5f7d44');
      px(mid, 0, ay + 3, aw, 1, '#3f5832');
      px(mid, aw - 2, ay + 4, 2, 10, '#33322f');
    }

    recintoHastial(mid, 52, 165, 42, 24, 18);
    recintoHastial(mid, 122, 179, 44, 26, 18);

    // Casa con techo de paja
    piedra(mid, 168, 194, 42, 27, 6, 8, 512);
    u.trapecio(mid, 185, 8, 199, 183, 12, 221, '#1e1d1b');
    u.tejado(mid, 164, 178, 50, 18, '#7d6a40', '#968150', '#5a4a2c');

    u.follaje(mid, 24, 152, 18, 10, 41, '#3f5832', '#4d6a3a', '#5f7d44');
    u.follaje(mid, 108, 168, 12, 7, 43, '#3f5832', '#4d6a3a', '#5f7d44');

    // MID centro: plaza y muro bajo
    px(mid, 235, 200, 165, 35, '#4d6a3a');
    px(mid, 235, 200, 165, 4, '#5f7d44');
    px(mid, 235, 212, 165, 23, '#3f5832');
    piedra(mid, 235, 192, 165, 10, 5, 10, 605);
    px(mid, 235, 191, 165, 2, '#918e82');

    // MID derecha: Templo de las Tres Ventanas
    piedra(mid, 400, 205, 210, 30, 7, 11, 710);
    px(mid, 400, 202, 210, 4, '#4d6a3a');
    px(mid, 400, 202, 210, 1, '#5f7d44');

    piedra(mid, 424, 166, 102, 39, 7, 10, 820);
    px(mid, 424, 165, 102, 2, '#918e82');
    var vx = [436, 466, 496];
    for (var v = 0; v < 3; v++) {
      u.trapecio(mid, vx[v] + 2, 12, 174, vx[v], 16, 196, '#1c1b18');
      px(mid, vx[v], 172, 16, 2, '#918e82');
      px(mid, vx[v] - 1, 196, 18, 2, '#4c4a46');
    }

    piedra(mid, 446, 146, 164, 22, 6, 9, 840);
    px(mid, 446, 142, 164, 4, '#4d6a3a');
    recintoHastial(mid, 476, 142, 42, 22, 16);

    // Intihuatana
    piedra(mid, 530, 128, 70, 20, 5, 8, 910);
    px(mid, 530, 125, 70, 3, '#4d6a3a');
    px(mid, 548, 118, 26, 7, '#4c4a46');
    px(mid, 550, 116, 22, 2, '#625f58');
    px(mid, 556, 108, 8, 8, '#4c4a46');
    px(mid, 556, 108, 3, 8, '#77756c');
    px(mid, 555, 107, 10, 2, '#918e82');

    u.follaje(mid, 412, 198, 14, 8, 53, '#3f5832', '#4d6a3a', '#5f7d44');
    u.follaje(mid, 534, 186, 18, 10, 57, '#3f5832', '#4d6a3a', '#5f7d44');

    // NEAR: terraza de hierba con borde de piedra
    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: '#4d6a3a', alt: '#3f5832', linea: '#344928',
      borde: '#77756c', luz: '#5f7d44',
      estilo: 'totora', filas: 8, pasoX: 26, semilla: 14
    });
    px(near, 0, u.SUELO_VY, u.NEAR_W, 3, '#77756c');
    px(near, 0, u.SUELO_VY, u.NEAR_W, 1, '#918e82');
    for (var s = 0; s < u.NEAR_W; s += 16) {
      px(near, s, u.SUELO_VY, 1, 3, '#33322f');
    }
    var ichuX = [18, 44, 72, 94, 628, 654, 682, 704];
    for (var k = 0; k < ichuX.length; k++) {
      u.follaje(near, ichuX[k], u.SUELO_VY - 3, 9 + (k % 3) * 2, 5 + (k % 2) * 2, 700 + k,
        '#3f5832', '#5d7f66', '#7d6a40');
    }
  }

  function dibujarLlama(ctx, sx, sy, t, seed, mirarDer) {
    var d = mirarDer ? 1 : -1;
    var cab = Math.round(Math.sin(t * 0.04 + seed) * 2);
    var oreja = Math.sin(t * 0.09 + seed * 2) > 0.3 ? -2 : 0;

    ctx.fillStyle = '#4c4a46';
    ctx.fillRect(sx - 6, sy, 3, 12);
    ctx.fillRect(sx + 4, sy, 3, 12);
    ctx.fillStyle = '#918e82';
    ctx.fillRect(sx - 4, sy + 1, 3, 11);
    ctx.fillRect(sx + 6, sy + 1, 3, 11);

    ctx.fillStyle = '#c8c0b0';
    ctx.fillRect(sx - 9, sy - 8, 18, 10);
    ctx.fillStyle = '#b0a694';
    ctx.fillRect(sx - 9, sy - 2, 18, 4);

    var nx = sx + d * 7;
    ctx.fillStyle = '#c8c0b0';
    ctx.fillRect(nx - 2, sy - 20 + cab, 5, 14);
    ctx.fillRect(nx + (d > 0 ? -2 : -6), sy - 24 + cab, 9, 5);
    ctx.fillRect(nx - 1, sy - 28 + cab + oreja, 2, 4);
    ctx.fillRect(nx + 2, sy - 27 + cab, 2, 3);
    ctx.fillStyle = '#33322f';
    ctx.fillRect(nx + (d > 0 ? 5 : -6), sy - 22 + cab, 2, 2);
  }

  function lejos(ctx, t, cam, inten, x) {
    // Neblina
    for (var i = 0; i < 6; i++) {
      var vel = 0.25 + (i % 3) * 0.12;
      var w = 130 + (i % 3) * 55;
      var h = 10 + (i % 2) * 6;
      var nx = (u.hash01(i * 19 + 5) * 1200 + t * vel) % 1260 - 160;
      var ny = 150 + i * 24 + Math.sin(t * 0.015 + i) * 6;
      var alfa = 0.16 + 0.03 * (i % 5);
      ctx.fillStyle = 'rgba(226,232,238,' + alfa.toFixed(2) + ')';
      ctx.fillRect(Math.round(nx), Math.round(ny), w, h);
      ctx.fillRect(Math.round(nx + 18), Math.round(ny - 4), w - 36, 4);
    }

    // Cóndor
    var ang = t * 0.012;
    var cx = Math.round(x.far + 330 * 2 + Math.cos(ang) * 120);
    var cy = Math.round(135 + Math.sin(ang) * 28);
    var aleteo = Math.round(Math.sin(t * 0.08) * 2);
    ctx.fillStyle = '#1e2226';
    ctx.fillRect(cx - 4, cy, 8, 2);
    ctx.fillRect(cx - 12, cy - 2 + aleteo, 8, 2);
    ctx.fillRect(cx + 4, cy - 2 + aleteo, 8, 2);
    ctx.fillStyle = '#d8d4cc';
    ctx.fillRect(cx - 13, cy - 2 + aleteo, 2, 2);
    ctx.fillRect(cx + 11, cy - 2 + aleteo, 2, 2);
  }

  function animar(ctx, t, cam, inten, x) {
    dibujarLlama(ctx, Math.round(x.mid + 90 * 2), 176 * 2 - 12, t, 1.2, true);
    dibujarLlama(ctx, Math.round(x.mid + 470 * 2), 214 * 2 - 12, t, 4.7, false);

    ctx.fillStyle = 'rgba(246,217,160,0.45)';
    for (var i = 0; i < 8; i++) {
      var mx = (u.hash01(i * 11) * 980 + t * (0.4 + (i % 3) * 0.15)) % 980 - 10;
      var my = 200 + u.hash01(i * 17) * 220 + Math.sin(t * 0.04 + i) * 6;
      ctx.fillRect(Math.round(mx), Math.round(my), 4, 2);
    }
  }

  function frente(ctx, t) {
    ctx.fillStyle = 'rgba(95,125,68,0.52)';
    for (var i = 0; i < 16; i++) {
      var bx = (i * 64 + Math.round(u.hash01(i * 23) * 20)) % 960;
      var lean = Math.round(Math.sin(t * 0.06 + i * 0.7) * 4);
      var h = 10 + (i % 3) * 6;
      ctx.fillRect(bx, 540 - h, 2, h);
      ctx.fillRect(bx + lean, 540 - h - 4, 2, 6);
    }
  }

  BL.escenarios.registrar('cusco', {
    construir: construir,
    lejos: lejos,
    animar: animar,
    frente: frente,
    velo: { color: '#141c22', alfa: 0.22 }
  });
})();
