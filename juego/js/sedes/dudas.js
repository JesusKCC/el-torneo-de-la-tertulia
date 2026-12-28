// Sede: Dudas Eternas — Set del pódcast en un cine antiguo (función de medianoche)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var SALA_D = '#120d1c', SALA = '#1d1530', SALA_L = '#2a1e3e';
  var PANT = '#b9ae90', PANT_D = '#8d8570';
  var TEL = '#6b1626', TEL_L = '#8c2032', TEL_D = '#4a0f1c';
  var ORO = '#b8862f', ORO_L = '#e0b658';
  var NEON_C = '#3ee6e0', NEON_R = '#ff6f61';
  var MAD = '#4a3024', MAD_D = '#38241c', MAD_S = '#20140f';
  var MET = '#4a4f5e', MET_D = '#2b2e3a';
  var FOCOS = [200, 305, 410];
  var MICS = [262, 305, 348];

  function palco(c, x0, x1) {
    // Palcos laterales con dos arcos (y 60..150)
    var w = x1 - x0;
    px(c, x0, 56, w, 98, SALA);
    px(c, x0 - 2, 54, w + 4, 4, ORO);
    var arcoW = Math.floor((w - 18) / 2);
    for (var i = 0; i < 2; i++) {
      var ax = x0 + 6 + i * (arcoW + 6);
      u.vano(c, ax, 64, arcoW, 134, TEL_D, SALA_L);
      // Cortinita interior del palco
      px(c, ax + 1, 80, 4, 54, TEL);
      px(c, ax + arcoW - 5, 80, 4, 54, TEL);
    }
    // Antepecho del palco
    px(c, x0 - 2, 134, w + 4, 18, SALA_L);
    px(c, x0 - 2, 134, w + 4, 3, ORO);
    px(c, x0, 148, w, 4, SALA_D);
  }

  function telon(c, izq) {
    // Telón rojo recogido a ambos lados: x 0..120 (izq) y x 490..610 (der), y 0..235
    var y, xBorde, xIni, ancho, f;
    for (y = 0; y < u.SUELO_VY; y++) {
      // Recogido suave hacia el amarre en y 154
      if (y < 154) {
        f = y / 154;
        ancho = Math.round(120 - 44 * f * f);
      } else {
        f = (y - 154) / (u.SUELO_VY - 154);
        ancho = Math.round(76 + 26 * f);
      }
      xIni = izq ? 0 : u.MID_W - ancho;
      px(c, xIni, y, ancho, 1, TEL);
      // Pliegues verticales
      for (var p = 8; p < ancho - 6; p += 14) {
        var pxp = izq ? p : u.MID_W - p - 4;
        px(c, pxp, y, 4, 1, TEL_D);
        px(c, pxp + 4, y, 3, 1, TEL_L);
      }
      // Borde dorado en la caída interior
      xBorde = izq ? ancho - 3 : xIni;
      px(c, xBorde, y, 3, 1, y < 100 ? ORO_L : ORO);
    }
    // Cordón dorado del recogido en y 152..157
    if (izq) {
      px(c, 0, 152, 78, 4, ORO);
      px(c, 74, 154, 4, 10, ORO);
    } else {
      px(c, u.MID_W - 78, 152, 78, 4, ORO);
      px(c, u.MID_W - 78, 154, 4, 10, ORO);
    }
  }

  function neonGrande(c) {
    // Gran ? de neón turquesa sobre bastidor en x 150..196, y 58..128 (tubo de 5)
    // Cables y bastidor metálico
    px(c, 158, 0, 1, 58, MET_D);
    px(c, 188, 0, 1, 58, MET_D);
    px(c, 150, 58, 46, 70, MET_D);
    px(c, 152, 60, 42, 66, '#181426');
    px(c, 150, 58, 46, 2, MET);
    px(c, 150, 126, 46, 2, MET);
    // Tubo de 5 px del signo ?
    px(c, 160, 64, 26, 5, NEON_C);
    px(c, 160, 69, 5, 10, NEON_C);
    px(c, 181, 69, 5, 20, NEON_C);
    px(c, 170, 86, 16, 5, NEON_C);
    px(c, 170, 91, 5, 16, NEON_C);
    px(c, 170, 114, 5, 7, NEON_C);
    // Alma brillante solo sobre y 100
    px(c, 162, 66, 22, 1, '#b8faf6');
    px(c, 183, 70, 1, 17, '#b8faf6');
    px(c, 172, 88, 11, 1, '#b8faf6');
  }

  function neonMenor(c) {
    // ? menor coral sobre bastidor en x 420..450, y 70..118
    px(c, 426, 0, 1, 70, MET_D);
    px(c, 444, 0, 1, 70, MET_D);
    px(c, 420, 70, 30, 48, MET_D);
    px(c, 422, 72, 26, 44, '#1a1426');
    px(c, 420, 70, 30, 2, MET);
    px(c, 420, 116, 30, 2, MET);
    // Signo ? en coral (tubo de 4)
    px(c, 426, 75, 18, 4, NEON_R);
    px(c, 426, 79, 4, 6, NEON_R);
    px(c, 440, 79, 4, 13, NEON_R);
    px(c, 433, 90, 11, 4, NEON_R);
    px(c, 433, 94, 4, 10, NEON_R);
    px(c, 433, 109, 4, 5, NEON_R);
    px(c, 428, 76, 14, 1, '#ffc2b8');
  }

  function mesaPodcast(c) {
    // Tres sillas vacías detrás (para los tres conductores)
    for (var i = 0; i < MICS.length; i++) {
      var sx = MICS[i];
      px(c, sx - 11, 178, 22, 20, MET_D);
      px(c, sx - 9, 180, 18, 16, '#383d4c');
      px(c, sx - 8, 181, 16, 2, MET);
    }
    // Mesa en x 235..375, y 196..235
    px(c, 235, 196, 140, 5, MAD);
    px(c, 235, 196, 140, 2, '#624030');
    px(c, 238, 201, 134, 34, MAD_S);
    px(c, 242, 205, 126, 24, MAD_D);
    px(c, 246, 209, 118, 16, MET_D);
    px(c, 246, 209, 118, 1, ORO);
    px(c, 246, 224, 118, 1, ORO);
    // Patas / zócalo
    px(c, 237, 231, 136, 4, '#140c0a');
    // Tres micrófonos de brazo en x 262, 305 y 348 (y 170..196) y tazas
    var tazaCol = ['#8c2032', '#4a4f5e', '#b8862f'];
    for (var m = 0; m < MICS.length; m++) {
      var mx = MICS[m];
      px(c, mx - 2, 193, 5, 3, MET);
      u.linea(c, mx, 193, mx + 6, 182, MET, 2);
      u.linea(c, mx + 6, 182, mx + 1, 174, MET, 2);
      // Cápsula del micrófono y filtro antipop
      px(c, mx - 3, 170, 7, 5, MET_D);
      px(c, mx - 2, 171, 5, 3, '#686e82');
      px(c, mx - 5, 171, 2, 4, MET);
      // Taza al lado del micrófono
      px(c, mx - 13, 190, 6, 6, tazaCol[m]);
      px(c, mx - 7, 191, 2, 4, tazaCol[m]);
      px(c, mx - 12, 190, 4, 1, PANT);
    }
  }

  function proyector(c) {
    // Proyector de carretes sobre trípode en x 462, y 150..235
    u.linea(c, 462, 186, 448, 235, MET_D, 2);
    u.linea(c, 462, 186, 476, 235, MET_D, 2);
    px(c, 461, 186, 3, 49, MET);
    // Cuerpo y lente apuntando hacia la pantalla
    px(c, 452, 168, 22, 18, MET_D);
    px(c, 454, 170, 18, 14, MET);
    px(c, 444, 172, 8, 7, MET_D);
    px(c, 443, 173, 2, 5, PANT);
    // Brazos y aros de los dos carretes superiores (animados en animar)
    px(c, 456, 158, 2, 10, MET);
    px(c, 468, 156, 2, 12, MET);
    u.elipse(c, 456, 157, 7, 7, MET_D);
    u.elipse(c, 456, 157, 5, 5, MET);
    u.elipse(c, 468, 155, 7, 7, MET_D);
    u.elipse(c, 468, 155, 5, 5, MET);
  }

  function latasYPergaminos(c, x, der) {
    // Latas de película apiladas y rollos de pergamino (bajos <= 20 vpx sobre SUELO_VY)
    var lx = der ? x + 26 : x + 4;
    for (var i = 0; i < 3; i++) {
      var yy = 239 - i * 5;
      px(c, lx, yy, 24, 5, MET_D);
      px(c, lx + 1, yy + 1, 22, 2, MET);
      px(c, lx + 2, yy, 20, 1, '#6c7286');
    }
    var rx = der ? x + 2 : x + 36;
    px(c, rx, 238, 26, 6, PANT_D);
    px(c, rx + 2, 239, 22, 2, PANT);
    px(c, rx + 11, 238, 4, 6, TEL);
    px(c, rx + 4, 233, 22, 5, PANT_D);
    px(c, rx + 6, 234, 18, 2, PANT);
    px(c, rx + 13, 233, 4, 5, ORO);
  }

  function construir(far, mid, near) {
    // FAR: sala oscura, pantalla de cine, palcos laterales y butacas
    px(far, 0, 0, u.FAR_W, u.VH, SALA_D);
    px(far, 0, 0, u.FAR_W, 30, SALA);
    px(far, 0, 28, u.FAR_W, 3, ORO);
    for (var colX = 160; colX <= 384; colX += 224) {
      px(far, colX - 4, 30, 8, 136, SALA_L);
      px(far, colX - 2, 30, 2, 136, SALA);
    }
    // Pantalla de cine en x 172..372, y 34..142 (marco negro + crema apagado)
    px(far, 170, 32, 204, 112, ORO);
    px(far, 172, 34, 200, 108, '#0b0812');
    px(far, 176, 38, 192, 100, PANT_D);
    px(far, 178, 40, 188, 96, PANT);
    // Palcos laterales en x 20..150 y x 394..524, y 60..150
    palco(far, 20, 150);
    palco(far, 394, 524);
    // Hileras de butacas en silueta en y 165..200
    var filas = [166, 178, 190];
    var fCols = ['#241934', '#1b132b', '#140d20'];
    for (var fi = 0; fi < filas.length; fi++) {
      var by = filas[fi];
      px(far, 0, by + 6, u.FAR_W, 10, fCols[fi]);
      for (var bx = 4 + fi * 6; bx < u.FAR_W - 8; bx += 16) {
        px(far, bx, by, 12, 10, fCols[fi]);
        px(far, bx + 2, by - 1, 8, 2, TEL_D);
      }
    }
    px(far, 0, 202, u.FAR_W, 68, SALA_D);

    // MID: telón rojo recogido, cenefa superior, neones ?, mesa de pódcast, proyector, focos
    // Cenefa superior del telón
    px(mid, 0, 0, u.MID_W, 14, TEL_D);
    px(mid, 0, 14, u.MID_W, 3, ORO_L);
    telon(mid, true);
    telon(mid, false);
    neonGrande(mid);
    neonMenor(mid);
    // Focos colgados en x 200, 305 y 410, y 60..72
    px(mid, 180, 54, 250, 2, MET_D);
    for (var f = 0; f < FOCOS.length; f++) {
      var fx = FOCOS[f];
      px(mid, fx, 14, 2, 46, MET_D);
      px(mid, fx - 5, 60, 12, 9, MET_D);
      px(mid, fx - 4, 61, 10, 6, MET);
      px(mid, fx - 3, 69, 8, 3, ORO_L);
    }
    // Soporte de la luz roja "al aire" sin texto en x 305, y 150
    px(mid, 304, 142, 3, 6, MET_D);
    px(mid, 299, 147, 13, 7, MET_D);
    px(mid, 301, 148, 9, 5, '#4a141c');

    mesaPodcast(mid);
    proyector(mid);

    // NEAR: escenario de tablas, candilejas cada 60, latas y pergaminos
    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: MAD, alt: MAD_D, linea: MAD_S, borde: '#684434', luz: '#58392c',
      estilo: 'tablas', filas: 8, pasoX: 28, semilla: 404
    });
    // Candilejas cada 60 en el borde superior del escenario
    for (var cx = 30; cx < u.NEAR_W; cx += 60) {
      px(near, cx - 5, 232, 10, 4, MET_D);
      px(near, cx - 4, 233, 8, 2, MET);
      px(near, cx - 3, 235, 6, 2, ORO_L);
    }
    // Latas de película y rollos de pergamino en extremos
    latasYPergaminos(near, 20, false);
    latasYPergaminos(near, 634, true);
  }

  function lejos(ctx, t, cam, inten, x) {
    // 1. Pantalla de cine proyectando bucle abstracto de 600 f con grano leve
    var sx = x.far + 178 * 2, sy = 40 * 2, sw = 188 * 2, sh = 96 * 2;
    var ciclo = t % 600;
    var fase = Math.floor(ciclo / 200);
    var f = ciclo % 200;
    var cx = sx + (sw >> 1), cy = sy + (sh >> 1);

    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();

    // Cada escena entra y sale con fundido
    ctx.globalAlpha = Math.min(1, f / 14, (200 - f) / 14);

    // Fondo de proyección ligeramente cálido
    var pul = 0.06 + 0.02 * Math.sin(t * 0.08);
    ctx.fillStyle = 'rgba(24,18,34,' + pul.toFixed(3) + ')';
    ctx.fillRect(sx, sy, sw, sh);

    if (fase === 0) {
      // Cuenta circular (aros y barrido angular, sin texto)
      ctx.fillStyle = 'rgba(42,30,52,0.34)';
      ctx.fillRect(cx - 56, cy - 56, 112, 4);
      ctx.fillRect(cx - 56, cy + 52, 112, 4);
      ctx.fillRect(cx - 56, cy - 52, 4, 104);
      ctx.fillRect(cx + 52, cy - 52, 4, 104);
      ctx.fillRect(cx - 34, cy - 34, 68, 3);
      ctx.fillRect(cx - 34, cy + 31, 68, 3);
      ctx.fillRect(cx - 34, cy - 31, 3, 62);
      ctx.fillRect(cx + 31, cy - 31, 3, 62);
      // Cruz central
      ctx.fillRect(sx, cy - 1, sw, 2);
      ctx.fillRect(cx - 1, sy, 2, sh);
      // Barrido radial en pasos de píxel
      var ang = (f % 60) / 60 * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = 'rgba(42,30,52,0.52)';
      for (var r = 6; r <= 50; r += 6) {
        ctx.fillRect(Math.round(cx + Math.cos(ang) * r) - 2, Math.round(cy + Math.sin(ang) * r) - 2, 4, 4);
      }
      // Indicador visual por etapa (3 -> 2 -> 1 bloques)
      var nBloq = f < 66 ? 3 : f < 133 ? 2 : 1;
      for (var b = 0; b < nBloq; b++) {
        ctx.fillRect(cx - (nBloq * 10 - 4) + b * 20, cy - 10, 12, 20);
      }
    } else if (fase === 1) {
      // Paisaje de cerros que se desplaza
      ctx.fillStyle = 'rgba(92,82,66,0.45)';
      ctx.fillRect(sx, sy + 120, sw, 72);
      ctx.fillStyle = 'rgba(54,46,58,0.48)';
      var off = Math.round(f * 1.4);
      for (var c = 0; c < 6; c++) {
        var hx = sx + ((c * 90 - off) % 540 + 540) % 540 - 90;
        var hh = 46 + (c % 3) * 18;
        ctx.fillRect(hx, sy + 132 - hh, 74, hh + 60);
        ctx.fillRect(hx + 16, sy + 118 - hh, 42, 16);
      }
      // Sol/luna en la proyección
      ctx.fillStyle = 'rgba(255,244,208,0.45)';
      ctx.fillRect(sx + 270, sy + 28, 22, 22);
    } else {
      // Libro que se abre
      var ap = Math.sin(Math.min(1, f / 100) * Math.PI * 0.5);
      var lw = Math.round(18 + ap * 66);
      ctx.fillStyle = 'rgba(42,32,46,0.46)';
      ctx.fillRect(cx - lw - 4, cy + 20, (lw + 4) * 2, 10);
      ctx.fillStyle = 'rgba(248,240,214,0.62)';
      ctx.fillRect(cx - lw, cy - 20, lw - 2, 40);
      ctx.fillRect(cx + 2, cy - 20, lw - 2, 40);
      // Hojas elevándose
      for (var h = 0; h < 4; h++) {
        var hf = ((f * 0.015 + h * 0.25) % 1);
        var hx2 = Math.round(cx + Math.cos(hf * Math.PI) * (lw - 8));
        var hy2 = Math.round(cy - 16 - Math.sin(hf * Math.PI) * 34);
        ctx.fillStyle = 'rgba(66,52,68,' + (0.45 * (1 - Math.abs(hf - 0.5) * 1.4)).toFixed(2) + ')';
        ctx.fillRect(hx2 - 6, hy2, 12, 6);
      }
    }

    ctx.globalAlpha = 1;
    // Grano leve de celuloide
    var tick = Math.floor(t / 3);
    ctx.fillStyle = 'rgba(30,22,36,0.16)';
    for (var g = 0; g < 10; g++) {
      var gx = sx + Math.floor(u.hash01(tick * 19 + g * 7) * sw);
      var gy = sy + Math.floor(u.hash01(tick * 31 + g * 11) * sh);
      ctx.fillRect(gx, gy, g % 4 === 0 ? 2 : 3, g % 4 === 0 ? 28 : 2);
    }
    ctx.restore();
  }

  function animar(ctx, t, cam, inten, x) {
    // 2. Haz del proyector en trapecio, alfa <= 0.14, con polvo
    var lx = x.mid + 444 * 2, ly = 175 * 2;
    var aHaz = 0.085 + 0.025 * Math.sin(t * 0.04) + 0.02 * inten;
    ctx.fillStyle = 'rgba(230,220,188,' + Math.min(0.14, aHaz).toFixed(3) + ')';
    for (var i = 0; i < 12; i++) {
      var frac = i / 12;
      var bx = Math.round(lx - (i + 1) * 34);
      var bh = Math.round(18 + frac * 150);
      var by = Math.round(ly - 8 - frac * 140);
      ctx.fillRect(bx, by, 34, bh);
    }
    // Motas de polvo dentro del haz
    ctx.fillStyle = 'rgba(246,238,210,0.42)';
    for (var d = 0; d < 10; d++) {
      var pf = (u.hash01(d * 17 + 3) + t * (0.002 + (d % 3) * 0.0008)) % 1;
      var pxp = Math.round(lx - 20 - pf * 360);
      var pyp = Math.round(ly - pf * 95 + (u.hash01(d * 23) - 0.5) * (20 + pf * 120) + Math.sin(t * 0.05 + d) * 6);
      ctx.fillRect(pxp, pyp, 3, 2);
    }

    // 3. Neones que respiran suavemente (sin parpadeo rápido)
    var respC = 0.10 + 0.06 * Math.sin(t * 0.035);
    var nx1 = x.mid + 150 * 2, ny1 = 58 * 2;
    ctx.fillStyle = 'rgba(62,230,224,' + respC.toFixed(3) + ')';
    ctx.fillRect(nx1 - 10, ny1 - 8, 112, 156);
    ctx.fillStyle = 'rgba(62,230,224,' + (respC * 1.3).toFixed(3) + ')';
    ctx.fillRect(nx1 + 12, ny1 + 8, 68, 120);

    var respR = 0.10 + 0.06 * Math.sin(t * 0.035 + 2.1);
    var nx2 = x.mid + 420 * 2, ny2 = 70 * 2;
    ctx.fillStyle = 'rgba(255,111,97,' + respR.toFixed(3) + ')';
    ctx.fillRect(nx2 - 8, ny2 - 6, 76, 108);
    ctx.fillStyle = 'rgba(255,111,97,' + (respR * 1.3).toFixed(3) + ')';
    ctx.fillRect(nx2 + 6, ny2 + 6, 48, 84);

    // 4. Carretes del proyector que giran
    var ang = t * 0.12;
    var carretes = [[456, 157], [468, 155]];
    for (var k = 0; k < 2; k++) {
      var rcx = x.mid + carretes[k][0] * 2;
      var rcy = carretes[k][1] * 2;
      ctx.fillStyle = '#d6cca8';
      for (var sp = 0; sp < 4; sp++) {
        var sa = ang + sp * (Math.PI / 2) + k * 0.7;
        ctx.fillRect(Math.round(rcx + Math.cos(sa) * 7) - 1, Math.round(rcy + Math.sin(sa) * 7) - 1, 3, 3);
      }
    }

    // 5. Luz roja "al aire" sin texto en x 305, y 150 que late cada 60 f
    var lat = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 60);
    var ax = x.mid + 305 * 2, ay = 150 * 2;
    ctx.fillStyle = 'rgba(255,72,72,' + (0.08 + 0.16 * lat).toFixed(3) + ')';
    ctx.fillRect(ax - 18, ay - 12, 36, 24);
    ctx.fillStyle = 'rgba(255,90,82,' + (0.35 + 0.55 * lat).toFixed(3) + ')';
    ctx.fillRect(ax - 7, ay - 3, 14, 6);

    // 6. Candilejas que suben con inten
    var aCan = 0.08 + 0.16 * inten;
    var hCan = Math.round(14 + 14 * inten);
    ctx.fillStyle = 'rgba(224,182,88,' + aCan.toFixed(3) + ')';
    for (var cx = 30; cx < u.NEAR_W; cx += 60) {
      var sx2 = x.near + cx * 2;
      if (sx2 < -30 || sx2 > 990) continue;
      ctx.fillRect(sx2 - 14, 466 - hCan, 28, hCan);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    // Sombra de boca de escenario y reflejo tenue de candilejas (y > 500, alfa <= 0.4)
    ctx.globalAlpha = 0.36;
    ctx.fillStyle = '#100a18';
    ctx.fillRect(0, 526, 960, 14);
    ctx.globalAlpha = 0.12 + 0.1 * inten;
    ctx.fillStyle = ORO_L;
    for (var cx = 30; cx < u.NEAR_W; cx += 120) {
      var fx = x.near + cx * 2;
      if (fx < -40 || fx > 1000) continue;
      ctx.fillRect(fx - 18, 514, 36, 3);
    }
  }

  BL.escenarios.registrar('dudas', {
    construir: construir,
    lejos: lejos,
    animar: animar,
    frente: frente,
    velo: { color: '#140e1e', alfa: 0.22 }
  });
})();
