/* SÚPER ATAQUE: abajo, abajo, golpe; congelación cinemática, daño y animación propia de cada personaje. */
(function () {
'use strict';
var BL = window.BL = window.BL || {};

var W = 960, H = 540, TAU = Math.PI * 2;
/* estados desde los que se puede lanzar (la patada del propio código se cancela) */
var DESDE = { quieto: 1, andar: 1, retroceder: 1, agachado: 1, presalto: 1, ataque: 1, agarre: 1, aterriza: 1 };
var BOTONES = ['arr', 'aba', 'izq', 'der', 'patada', 'golpe'];

/* ---------- activación ---------- */
/* se llama cada paso (también en hitstop): sigue la secuencia por flancos */
function registrar(l, entrada) {
  var Q = BL.datos.super, sec = Q.secuencia, p = entrada.pulsado || {};
  l.konT++;
  if (l.kon && l.konT > Q.hueco) l.kon = 0;
  var hubo = BOTONES.filter(function (b) { return p[b]; });
  if (!hubo.length) return;
  l.konT = 0;
  if (hubo.indexOf(sec[l.kon]) >= 0) l.kon++;
  else if (hubo.indexOf(sec[0]) >= 0) l.kon = 2; // abajo de más: sigue valiendo
  else l.kon = 0;
  if (l.kon < sec.length) return;
  l.kon = 0;
  if (l.energia < 100) return;
  pedir(l);
}

/* deja el súper en espera y quita del buffer los botones del código (que no salga agarre ni otro golpe) */
function pedir(l) {
  l.superEspera = BL.datos.super.espera;
  var b = l.buffer;
  b.golpe = b.patada = b.especial = b.arr = 0;
}

function intentar(l, rival, c) {
  if (c.sup || c.fase !== 'pelea' || l.energia < 100 || !DESDE[l.estado] || l.y < BL.datos.SUELO || l.vy < 0) return false;
  if (rival.estado === 'ko' || rival.vida <= 0 || l.vida <= 0) return false;
  var Q = BL.datos.super;
  l.superEspera = 0;
  l.energia = 0;
  l.cambiarEstado('super');
  l.ataque = null; l.agachado = false; l.presa = null; l.tiron = null;
  l.vx = l.vy = l.empujeX = 0;
  if (rival.x !== l.x) l.mira = rival.x > l.x ? 1 : -1;
  l.superInv = true;
  l.buffer.golpe = l.buffer.patada = l.buffer.especial = l.buffer.arr = 0;
  c.entidades.forEach(function (e) { e.muerta = true; e.golpe = null; });
  c.sup = { l: l, v: rival, cong: Q.congelacion, t: 0, i: 0, atrapado: false, final: false, dmg: 0, cache: {} };
  c.hitstop = 0;
  l.hitstopActivo = rival.hitstopActivo = false;
  if (c.registroSupers) c.registroSupers[l.id] = (c.registroSupers[l.id] || 0) + 1;
  BL.efectos.limpiar();
  BL.efectos.sfx('super', l.x, c.camX);
  return true;
}

function cancelar(c) {
  var s = c.sup;
  if (!s) return;
  c.sup = null;
  s.l.superInv = false;
  if (s.l.estado === 'super') s.l.cambiarEstado('quieto');
}

/* ---------- golpes ---------- */
var SONIDO = { alex: 'piedra', gianna: 'lluvia', amigable: 'latigo', lucho: 'notificacion', sofia: 'lazo',
  librero: 'trampa', francisco: 'rayo', matt: 'exorcismo' };
/* capa a pantalla completa (sobre partículas y marcador) y remate que deja al rival ya en el suelo */
var CINES = {}, AL_SUELO = {};

function golpear(c, s, final) {
  var Q = BL.datos.super, a = s.l, v = s.v, ef = BL.efectos;
  if (final) s.final = true;
  var caido = v.estado === 'derribado' || v.estado === 'levantarse';
  if (v.estado === 'ko' || v.estado === 'victoria' || v.vida <= 0 || (caido && !s.atrapado)) {
    if (CINES[a.id]) ef.sfx(SONIDO[a.id], v.x, c.camX); // con la pantalla tapada los golpes se oyen igual
    return;
  }
  var alejar = a.x <= v.x ? 1 : -1;
  var atras = alejar > 0 ? v.ent.der : v.ent.izq; // atrás = lejos del atacante
  var bloquea = !s.atrapado && atras && !v.enAire() && (v.libre() || v.estado === 'bloqueando');
  var base = final ? Q.danioFinal : Q.danio, x = v.x, y = v.y - 130 - (final ? 20 : (s.i % 3) * 25);
  if (bloquea) {
    var chip = Math.max(0, Math.min(Math.round(base * Q.bloqueo), v.vida - 1));
    v.vida -= chip; a.danioTotal += chip; s.dmg += chip;
    v.mira = -alejar;
    v.agachado = !!v.ent.aba;
    v.cambiarEstado('bloqueando');
    v.stun = 16;
    v.empujeX = alejar * (final ? 9 : 2);
    ef.chispa(x - alejar * 30, y, '#9be7ff', final);
    ef.sfx('bloqueo', x, c.camX);
  } else {
    /* sin escalado; antes del golpe final no mata, para que la animación termine */
    var d = Math.min(base, final ? v.vida : v.vida - 1);
    v.vida -= d; a.danioTotal += d; s.dmg += d;
    s.atrapado = true;
    if (s.i === 0 || s.i === 3 || final) v.destello = 4; // menos de 3 destellos por segundo
    v.energia = Math.min(100, v.energia + 2);
    v.presa = null; v.tiron = null;
    c.romperTrampa(v);
    v.combo = s.i + 1; v.comboVisto = v.combo; v.comboT = 60;
    if (final) {
      v.cambiarEstado('derribado');
      v.vy = -11; v.vx = alejar * 4; v.empujeX = alejar * 6;
      if (AL_SUELO[a.id]) { v.y = BL.datos.SUELO; v.vy = v.vx = 0; v.f = 7; } // al volver la imagen ya está tendido
      ef.sfx('impacto_fuerte', x, c.camX);
    } else {
      var combo = v.combo;
      v.cambiarEstado('golpeado');
      v.combo = combo;
      v.stun = 40; v.vx = 0; v.empujeX = 0;
      v.vy = -3.2;
      ef.sfx('impacto', x, c.camX);
    }
    ef.chispa(x, y, a.p.color2, true);
    if (final) ef.texto(x, y - 80, '¡SÚPER!', '#ffd23f', 44);
  }
  if (final) { ef.temblor(6); ef.destello(); c.pausaGolpe(14); }
  else ef.temblor(3);
  ef.sfx(SONIDO[a.id], x, c.camX);
}

/* un paso de la animación (después de la congelación) */
function avanzar(c) {
  var s = c.sup, Q = BL.datos.super;
  if (!s) return;
  if (s.l.estado !== 'super') { s.l.superInv = false; c.sup = null; return; } // interrumpido
  s.t++;
  if (c.fase === 'pelea') {
    if (s.i < Q.golpes.length && s.t >= Q.golpes[s.i]) { golpear(c, s, false); s.i++; s.l.superInv = false; }
    if (!s.final && s.t >= Q.final) golpear(c, s, true);
  }
  if (s.t >= Q.duracion) cancelar(c);
}

/* pose del lanzador (la usa animador.js) */
function pose(o, l, t) {
  var f = l.f, fin = BL.datos.super.final;
  if (f < 5) o.k = 'golpePrep';
  else if (f < fin - 12) o.k = Math.floor(f / 10) % 2 ? 'golpePrep' : (l.id === 'lucho' || l.id === 'gianna' || l.id === 'matt' ? 'bloqueo' : 'golpe');
  else if (f < fin - 2) { o.k = 'golpePrep'; o.x = t % 4 < 2 ? 1.5 : -1.5; o.sx = 1.04; o.sy = .96; }
  else { o.k = l.id === 'sofia' || l.id === 'alex' ? 'patada' : 'golpe'; o.rot = .04; }
  /* hojas de 16 cuadros: el lanzador usa sus poses de especial */
  var hoja = BL.poses && BL.poses[l.id], cuadros = hoja && hoja.frames;
  if (cuadros && cuadros.esp2) {
    if (f < 5 || (f >= fin - 12 && f < fin - 2)) o.k = cuadros.esp1 ? 'esp1' : o.k;
    else o.k = 'esp2';
    if (AL_SUELO[l.id] && f >= fin + 4 && cuadros.saludo) { o.k = 'saludo'; o.rot = 0; } // se acomoda la corbata
  }
  if (l.id === 'francisco' || l.id === 'matt') o.y = -10 - Math.sin(t * .15) * 5;
  return o;
}

/* ---------- utilidades de dibujo ---------- */
function azar(i, k) { var v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); }
function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function mezcla(a, b, k) { return a + (b - a) * k; }
function degr(ctx, s, clave, colores, x0, y0, x1, y1) {
  var g = s.cache[clave];
  if (!g) {
    g = s.cache[clave] = ctx.createLinearGradient(x0, y0, x1, y1);
    colores.forEach(function (col, i) { g.addColorStop(i / (colores.length - 1), col); });
  }
  return g;
}
function cielo(ctx, s, colores, alfa) {
  ctx.globalAlpha = alfa;
  ctx.fillStyle = degr(ctx, s, 'cielo', colores, 0, 0, 0, H);
  ctx.fillRect(-10, -10, W + 20, H + 20);
  ctx.globalAlpha = 1;
}
function circulo(ctx, x, y, r, relleno, borde, grosor) {
  ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU);
  if (relleno) { ctx.fillStyle = relleno; ctx.fill(); }
  if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = grosor || 3; ctx.stroke(); }
}
function poli(ctx, pts, relleno, borde, grosor) {
  ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
  for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
  if (relleno) { ctx.fillStyle = relleno; ctx.fill(); }
  if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = grosor || 3; ctx.stroke(); }
}
function corazon(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .7, y - r * 1.3, x, y - r * .35);
  ctx.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.7, y - r * .1, x, y + r);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}
function panuelo(ctx, x, y, r, color, giro) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(giro);
  poli(ctx, [-r, -r * .5, r, -r * .5, 0, r * .8], color, '#fff', 2);
  poli(ctx, [-r, -r * .5, -r * 1.5, r * .1, -r * .8, -r * .1], color);
  ctx.restore();
}
function escribir() { BL.efectos.escribir.apply(null, arguments); }

var ARCOIRIS = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#06d6a0', '#4cc9f0', '#4361ee', '#c77dff'];

/* e = {t, n (pasos), A (lanzador en pantalla), T (rival), dir, suelo, alfa, s} */
var FONDOS = {
  alex: function (ctx, e) {
    cielo(ctx, e.s, ['#14082e', '#3b1d63', '#7a3b1f'], .93 * e.alfa);
    ctx.globalAlpha = .16 * e.alfa;
    for (var i = 0; i < 5; i++) {
      var x = 100 + i * 190, m = Math.sin(e.t / 22 + i * 2) * 140;
      poli(ctx, [x - 12, -10, x + 12, -10, x + m + 90, e.suelo, x + m - 90, e.suelo], ARCOIRIS[(i * 2) % 7]);
    }
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 7; i++) {
      var r = (e.t * 9 + i * 110) % 770;
      ctx.globalAlpha = .55 * e.alfa * (1 - r / 770);
      circulo(ctx, e.A.x, e.A.y - 140, r, null, '#ffd23f', 8);
    }
    ctx.globalAlpha = .8 * e.alfa;
    ctx.fillStyle = '#ffd23f';
    for (i = 0; i < 40; i++) {
      var h = 14 + Math.abs(Math.sin(e.t / 6 + i * 1.7)) * 60 * azar(i, 3) + 8;
      ctx.fillRect(i * 24 + 3, H - h, 16, h);
    }
  },
  gianna: function (ctx, e) {
    cielo(ctx, e.s, ['#3a1150', '#b0357a', '#ff9a8b'], .9 * e.alfa);
    ctx.lineCap = 'round';
    for (var i = 0; i < 7; i++) {
      ctx.globalAlpha = .6 * e.alfa;
      ctx.strokeStyle = ARCOIRIS[i]; ctx.lineWidth = 27;
      ctx.beginPath(); ctx.arc(480, 640, 600 - i * 27, Math.PI, Math.PI + Math.PI * lim(e.t / 22)); ctx.stroke();
    }
    for (i = 0; i < 24; i++) {
      var y = H - ((azar(i, 1) * H + e.t * (2 + azar(i, 2) * 3)) % (H + 60));
      ctx.globalAlpha = .7 * e.alfa;
      corazon(ctx, azar(i, 4) * W, y, 6 + azar(i, 5) * 10, ARCOIRIS[i % 7]);
    }
  },
  amigable: function (ctx, e) {
    cielo(ctx, e.s, ['#08122e', '#12306b', '#4a0d16'], .93 * e.alfa);
    ctx.globalAlpha = .25 * e.alfa;
    for (var i = 0; i < 9; i++) circulo(ctx, 480, 260, 60 + i * 60, null, '#6fa8ff', 2);
    for (i = 0; i < 12; i++) {
      var a = i * TAU / 12;
      ctx.beginPath(); ctx.moveTo(480, 260); ctx.lineTo(480 + Math.cos(a) * 640, 260 + Math.sin(a) * 640); ctx.stroke();
    }
    ctx.globalAlpha = .9 * e.alfa;
    [[56, 1, '#c1121f'], [e.suelo + 4, -1, '#c1121f']].forEach(function (b) {
      ctx.fillStyle = b[2]; ctx.fillRect(0, b[0] - 22, W, 40);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, b[0] + 18, W, 5);
      for (var k = -1; k < 5; k++) escribir(ctx, 'ÚLTIMA HORA  •  EN VIVO', k * 330 + ((e.t * 5 * b[1]) % 330 + 330) % 330, b[0], 22, '#fff');
    });
  },
  lucho: function (ctx, e) {
    cielo(ctx, e.s, ['#050b1f', '#132b4f', '#1d4e6e'], .93 * e.alfa);
    ctx.globalAlpha = .22 * e.alfa; ctx.fillStyle = '#4cc9f0';
    for (var i = 0; i < 16; i++) ctx.fillRect(i * 64, 0, 2, H);
    for (i = 0; i < 10; i++) ctx.fillRect(0, (i * 64 + e.t * 3) % 640 - 40, W, 2);
    ctx.globalAlpha = .35 * e.alfa;
    for (i = 0; i < 14; i++) {
      escribir(ctx, ['@', '#', '!?', '99+'][i % 4], azar(i, 1) * W, (azar(i, 2) * H + e.t * (3 + i % 4)) % H, 40, '#7fd8ff');
    }
  },
  sofia: function (ctx, e) {
    cielo(ctx, e.s, ['#1e0b36', '#5b2a86', '#1f6f4a'], .93 * e.alfa);
    for (var i = 0; i < 8; i++) {
      ctx.globalAlpha = .35 * e.alfa;
      ctx.strokeStyle = i % 2 ? '#2ecc71' : '#a855f7'; ctx.lineWidth = 34;
      ctx.beginPath();
      for (var x = -40; x <= W + 40; x += 40) {
        var y = 40 + i * 68 + Math.sin(x / 130 + e.t / 9 + i) * 38;
        if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
  librero: function (ctx, e) {
    cielo(ctx, e.s, ['#1a0f0a', '#3d2316', '#5a3b22'], .94 * e.alfa);
    var col = ['#8d3b4a', '#355c7d', '#6c8c5a', '#c08a3e', '#5f4b8b'];
    ctx.globalAlpha = .7 * e.alfa;
    for (var f = 0; f < 4; f++) {
      var y = 130 + f * 118;
      ctx.fillStyle = '#2a170d'; ctx.fillRect(0, y, W, 10);
      for (var i = 0; i < 34; i++) {
        var h = 50 + azar(i, f) * 46;
        ctx.fillStyle = col[(i + f * 2) % 5]; ctx.fillRect(i * 29 + 2, y - h, 22, h);
        ctx.fillStyle = '#e9d8a6'; ctx.fillRect(i * 29 + 2, y - h + 10, 22, 3);
      }
    }
    ctx.globalAlpha = .35 * e.alfa; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  },
  francisco: function (ctx, e) {
    cielo(ctx, e.s, ['#030617', '#0d1b4a', '#1c3b6e'], .95 * e.alfa);
    ctx.globalAlpha = e.alfa; ctx.fillStyle = '#fff';
    for (var i = 0; i < 40; i++) ctx.fillRect(azar(i, 1) * W, azar(i, 2) * 220, 2, 2);
    circulo(ctx, 820, 90, 34, '#f4f1d0');
    poli(ctx, [-20, 420, 110, 210, 210, 330, 340, 170, 470, 340, 600, 200, 730, 340, 850, 180, 990, 420], '#2b4573');
    poli(ctx, [300, 223, 340, 170, 380, 223, 355, 210, 340, 232, 322, 208], '#dfe9ff');
    poli(ctx, [563, 250, 600, 200, 640, 248, 618, 238, 600, 260, 585, 236], '#dfe9ff');
    /* la laguna, con ondas */
    ctx.fillStyle = '#123a63'; ctx.fillRect(0, 420, W, H - 420);
    ctx.strokeStyle = '#8fd3ff'; ctx.lineWidth = 2;
    for (i = 0; i < 6; i++) {
      var r = (e.t * 3 + i * 70) % 420;
      ctx.globalAlpha = .6 * e.alfa * (1 - r / 420);
      ctx.beginPath(); ctx.ellipse(e.T.x, e.suelo, r, r * .16, 0, 0, TAU); ctx.stroke();
    }
    /* círculo ritual andino (cruz escalonada) bajo el rival */
    ctx.globalAlpha = .9 * e.alfa;
    ctx.save(); ctx.translate(e.T.x, e.suelo); ctx.scale(1, .26); ctx.rotate(e.t * .035);
    circulo(ctx, 0, 0, 170, null, '#ffd23f', 7);
    circulo(ctx, 0, 0, 140, null, '#ff7b39', 4);
    poli(ctx, [-40, -120, 40, -120, 40, -80, 80, -80, 80, -40, 120, -40, 120, 40, 80, 40, 80, 80, 40, 80, 40, 120,
      -40, 120, -40, 80, -80, 80, -80, 40, -120, 40, -120, -40, -80, -40, -80, -80, -40, -80], null, '#ffd23f', 6);
    circulo(ctx, 0, 0, 32, null, '#ffd23f', 6);
    ctx.restore();
  },
  matt: function (ctx, e) {
    cielo(ctx, e.s, ['#05030d', '#1b0f33', '#2d1b4e'], .95 * e.alfa);
    ctx.globalAlpha = .5 * e.alfa;
    for (var i = 0; i < 30; i++) circulo(ctx, (azar(i, 1) * W + e.t * (i % 3 - 1)) % W, azar(i, 2) * H, 2 + azar(i, 3) * 3, '#8affc1');
    ctx.globalAlpha = e.alfa;
    ctx.save(); ctx.translate(e.T.x, e.suelo); ctx.scale(1, .25);
    circulo(ctx, 0, 0, 190, null, '#ffb703', 6);
    ctx.rotate(-e.t * .02);
    poli(ctx, [0, -185, 160, 92, -160, 92], null, '#c77dff', 5);
    poli(ctx, [0, 185, 160, -92, -160, -92], null, '#c77dff', 5);
    ctx.restore();
  }
};

/* velas: las de atrás van detrás del rival y las de delante, delante */
function velas(ctx, e, delante) {
  var n = 14, ver = Math.min(n, 2 + e.t);
  ctx.globalAlpha = e.alfa;
  for (var i = 0; i < ver; i++) {
    var a = i * TAU / n + .2, s = Math.sin(a);
    if ((s > 0) !== delante) continue;
    var x = e.T.x + Math.cos(a) * 190, y = e.suelo + s * 40;
    ctx.fillStyle = '#f1e9d2'; ctx.fillRect(x - 5, y - 30, 10, 30);
    var f = 10 + Math.sin(e.t * .5 + i * 2) * 3;
    ctx.globalAlpha = .3 * e.alfa; circulo(ctx, x, y - 40, f * 1.8, '#ffb703');
    ctx.globalAlpha = e.alfa;
    poli(ctx, [x - 5, y - 34, x, y - 34 - f * 1.6, x + 5, y - 34, x, y - 30], '#ffd23f', '#ff7b00', 2);
  }
}

var FRENTES = {
  /* avalancha de rocas, notas musicales y ondas de sonido */
  alex: function (ctx, e) {
    var i, x, y, k;
    ctx.lineCap = 'round';
    for (i = 0; i < 5; i++) {
      k = ((e.t + i * 9) % 45) / 45;
      ctx.globalAlpha = e.alfa * (1 - k * .6);
      ctx.strokeStyle = i % 2 ? '#3ee6e0' : '#fff'; ctx.lineWidth = 6;
      x = mezcla(e.A.x + e.dir * 60, e.T.x, k);
      ctx.beginPath(); ctx.arc(x, mezcla(e.A.y - 160, e.T.y, k), 30 + k * 90, e.dir > 0 ? -1 : Math.PI - 1, e.dir > 0 ? 1 : Math.PI + 1); ctx.stroke();
    }
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 34; i++) {
      var sale = azar(i, 1) * 78;
      k = (e.t - sale) / 20;
      if (k < 0 || k > 1.5) continue;
      var x0 = e.T.x - e.dir * (220 + azar(i, 2) * 420), r = 14 + azar(i, 3) * 26;
      var tx = e.T.x + (azar(i, 4) - .5) * 180;
      x = mezcla(x0, tx, k); y = mezcla(-60, e.suelo - 20 - azar(i, 5) * 150, k * k);
      ctx.save(); ctx.translate(x, y); ctx.rotate(k * 7 + i);
      poli(ctx, [-r, -r * .2, -r * .4, -r, r * .6, -r * .8, r, r * .15, r * .35, r, -r * .65, r * .75], i % 3 ? '#8d8478' : '#a49a89', '#2b2620', 3);
      ctx.fillStyle = '#c9c1b0'; ctx.fillRect(-r * .4, -r * .6, r * .5, r * .35);
      ctx.restore();
    }
    for (i = 0; i < 22; i++) {
      k = ((e.t * (1 + azar(i, 2)) + i * 23) % 80) / 80;
      x = azar(i, 7) * W + Math.sin(e.t / 8 + i) * 26; y = e.suelo - k * 500;
      ctx.globalAlpha = e.alfa * (1 - k * .5);
      escribir(ctx, i % 2 ? '♪' : '♫', x, y, 30 + (i % 4) * 9, ARCOIRIS[i % 7]);
    }
    ctx.globalAlpha = e.alfa;
    /* el pedrusco final */
    k = lim((e.t - 66) / 18);
    if (k > 0) {
      var rr = 130 * (e.t > e.fin ? 1 - lim((e.t - e.fin) / 16) * .5 : 1);
      y = mezcla(-160, e.suelo - 110, k * k);
      ctx.save(); ctx.translate(e.T.x, y); ctx.rotate(k * 1.4);
      poli(ctx, [-rr, -rr * .25, -rr * .45, -rr, rr * .55, -rr * .85, rr, rr * .1, rr * .4, rr * .95, -rr * .6, rr * .8], '#766d61', '#231f1a', 7);
      poli(ctx, [-rr * .5, -rr * .5, 0, -rr * .7, rr * .2, -rr * .25, -rr * .25, -rr * .1], '#a49a89');
      ctx.restore();
      if (k >= 1) escribir(ctx, '¡CRACK!', e.T.x, e.suelo - 370, 54, '#ffd23f');
    }
  },
  /* ola arcoíris, corazones y pañuelos */
  gianna: function (ctx, e) {
    var i, j, x, y;
    var frente = mezcla(e.A.x - e.dir * 120, e.T.x + e.dir * 260, lim((e.t - 2) / 70));
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (j = 0; j < 7; j++) {
      ctx.globalAlpha = .78 * e.alfa;
      ctx.strokeStyle = ARCOIRIS[j]; ctx.lineWidth = 24;
      ctx.beginPath();
      for (i = 0; i <= 14; i++) {
        var u = i / 14;
        x = frente - e.dir * (1 - u) * 900;
        y = e.suelo - 40 - j * 21 - Math.sin(u * 9 - e.t * .35) * 28 - u * u * 130;
        if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.quadraticCurveTo(frente + e.dir * (90 - j * 8), y + 10, frente + e.dir * (30 - j * 10), e.suelo - j * 8);
      ctx.stroke();
    }
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 30; i++) {
      var k = ((e.t * 1.6 + i * 31) % 60) / 60, a = i * 2.4 + e.t * .09;
      x = e.T.x + Math.cos(a) * (220 * (1 - k) + 30); y = e.T.y + Math.sin(a) * (170 * (1 - k) + 20);
      if (i % 3) corazon(ctx, x, y, 10 + (i % 4) * 4, ARCOIRIS[i % 7]);
      else panuelo(ctx, x, y, 18, ARCOIRIS[i % 7], a);
    }
    var g = lim((e.t - 64) / 20);
    if (g > 0) {
      var sale = lim((e.t - e.fin) / 16);
      ctx.globalAlpha = e.alfa * (1 - sale * .8);
      corazon(ctx, e.T.x, e.T.y - 40, 40 + g * 100 + sale * 120, '#ff4d8d');
      for (i = 0; i < 14 && sale > 0; i++) {
        a = i * TAU / 14;
        corazon(ctx, e.T.x + Math.cos(a) * sale * 360, e.T.y + Math.sin(a) * sale * 260, 26, ARCOIRIS[i % 7]);
      }
    }
  },
  /* cintillos de noticiero y tormenta de latigazos desde la izquierda */
  amigable: function (ctx, e) {
    var i, k;
    ctx.lineCap = 'round';
    function latigazo(y0, tx, ty, k, grueso, curva) {
      var av = lim(k * 1.6), x1 = mezcla(-40, tx, av), y1 = mezcla(y0, ty, av);
      ctx.globalAlpha = e.alfa * (k > .7 ? 1 - (k - .7) / .3 : 1);
      [['#1a0d06', grueso + 6], ['#8a4b1f', grueso], ['#e8b06a', grueso * .25]].forEach(function (c) {
        ctx.strokeStyle = c[0]; ctx.lineWidth = c[1];
        ctx.beginPath(); ctx.moveTo(-40, y0);
        ctx.bezierCurveTo(x1 * .3, y0 - curva, x1 * .7, y1 + curva, x1, y1);
        ctx.stroke();
      });
      if (av >= 1 && k < .85) {
        var s = grueso * 2.4;
        poli(ctx, [x1 - s, y1, x1 - s * .3, y1 - s * .3, x1, y1 - s, x1 + s * .3, y1 - s * .3, x1 + s, y1,
          x1 + s * .3, y1 + s * .3, x1, y1 + s, x1 - s * .3, y1 + s * .3], '#fff3a0', '#ff7b00', 3);
      }
    }
    for (i = 0; i < 20; i++) {
      k = (e.t - i * 3.9) / 17;
      if (k < 0 || k > 1) continue;
      latigazo(60 + azar(i, 1) * 420, e.T.x + (azar(i, 2) - .5) * 130, e.T.y + (azar(i, 3) - .5) * 190, k, 9, (i % 2 ? 1 : -1) * (90 + azar(i, 4) * 130));
    }
    k = (e.t - (e.fin - 10)) / 24;
    if (k > 0 && k <= 1) latigazo(40, e.T.x, e.T.y, k, 30, 260);
    ctx.globalAlpha = e.alfa;
    /* cintillo que entra */
    var x = mezcla(-620, 40, lim(e.t / 12));
    ctx.fillStyle = '#c1121f'; ctx.fillRect(x, 196, 420, 46);
    ctx.fillStyle = '#fff'; ctx.fillRect(x, 242, 560, 34);
    escribir(ctx, 'ÚLTIMA HORA', x + 210, 220, 34, '#fff');
    escribir(ctx, e.t < e.fin ? 'LLUEVEN LATIGAZOS' : '¡PRIMICIA CONFIRMADA!', x + 280, 260, 22, '#ffd23f', 'center', 520);
    if (e.t % 40 < 28) circulo(ctx, x + 450, 219, 9, '#ff3b30', '#fff', 2);
  },
  /* enjambre de notificaciones y un globo gigante que aplasta */
  lucho: function (ctx, e) {
    var i, k, x, y;
    var iconos = ['!', '@', '#', '¿?', '99+', '>:('];
    var tonos = ['#ff4d6d', '#4cc9f0', '#ffd23f', '#c77dff', '#06d6a0'];
    function globo(x, y, w, h, color, txt, tam) {
      var r = h * .42;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + r, y - h / 2);
      ctx.arcTo(x + w / 2, y - h / 2, x + w / 2, y + h / 2, r);
      ctx.arcTo(x + w / 2, y + h / 2, x - w / 2, y + h / 2, r);
      ctx.lineTo(x - w * .12, y + h / 2); ctx.lineTo(x - w * .3, y + h * .85); ctx.lineTo(x - w * .3, y + h / 2);
      ctx.arcTo(x - w / 2, y + h / 2, x - w / 2, y - h / 2, r);
      ctx.arcTo(x - w / 2, y - h / 2, x + w / 2, y - h / 2, r);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      escribir(ctx, txt, x, y, tam, '#fff', 'center', w - 14);
    }
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 44; i++) {
      var sale = azar(i, 1) * 68;
      k = (e.t - sale) / 18;
      if (k < 0) continue;
      var lado = i % 4;
      var x0 = lado === 0 ? -60 : lado === 1 ? W + 60 : azar(i, 2) * W, y0 = lado > 1 ? (lado === 2 ? -50 : H + 50) : azar(i, 3) * H;
      var a = i * 2.1 + e.t * .14, rx = e.T.x + Math.cos(a) * (60 + azar(i, 4) * 90), ry = e.T.y + Math.sin(a) * (50 + azar(i, 5) * 110);
      k = lim(k);
      x = mezcla(x0, rx, k); y = mezcla(y0, ry, k);
      globo(x, y, 62 + (i % 3) * 14, 40 + (i % 3) * 5, tonos[i % 5], iconos[i % 6], 22);
    }
    var g = lim((e.t - 64) / 20);
    if (g > 0) {
      var ap = lim((e.t - e.fin) / 7);
      var alto = 210 * (1 - ap * .45), ancho = 360 * (1 + ap * .35);
      y = mezcla(-190, e.T.y - 100, g * g) + ap * 130;
      globo(e.T.x, y, ancho, alto, '#e63946', '¡FUNA!', 88);
      circulo(ctx, e.T.x + ancho / 2 - 14, y - alto / 2 + 8, 34, '#ff0a3c', '#fff', 5);
      escribir(ctx, '999+', e.T.x + ancho / 2 - 14, y - alto / 2 + 8, 24, '#fff');
    }
  },
  /* marea de cintas y pañuelos verdes y violetas que envuelve y lanza */
  sofia: function (ctx, e) {
    var i, j, x, y;
    var tonos = ['#2ecc71', '#a855f7', '#1f9d55', '#7e22ce', '#c4f5d9', '#e2c6ff'];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    var marea = lim(e.t / 22);
    for (i = 0; i < 9; i++) {
      ctx.globalAlpha = .85 * e.alfa;
      ctx.strokeStyle = tonos[i % 4]; ctx.lineWidth = 10 + (i % 3) * 6;
      ctx.beginPath();
      var x0 = e.dir > 0 ? -60 : W + 60;
      for (j = 0; j <= 16; j++) {
        var u = j / 16 * marea;
        x = mezcla(x0, e.T.x, u) + Math.sin(u * 11 + i - e.t * .25) * 20;
        y = mezcla(70 + i * 55, e.T.y + (i - 4) * 24, u * u) + Math.sin(u * 8 + i * 2 - e.t * .3) * 46 * (1 - u * .6);
        if (!j) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    /* espiral que envuelve */
    var w = lim((e.t - 24) / 20), sube = lim((e.t - e.fin + 6) / 20);
    for (i = 0; i < 11 && w > 0; i++) {
      var yy = e.suelo - i * 30 * w - sube * i * 18;
      ctx.globalAlpha = .9 * e.alfa;
      ctx.strokeStyle = tonos[i % 2]; ctx.lineWidth = 12;
      var a = e.t * .28 + i * .9;
      ctx.beginPath(); ctx.ellipse(e.T.x + Math.sin(a) * 10, yy, 70 + i * 6 + sube * i * 9, 18 + i, 0, a, a + 4.2); ctx.stroke();
    }
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 26; i++) {
      var k = ((e.t * (1.2 + azar(i, 1)) + i * 29) % 70) / 70;
      panuelo(ctx, e.T.x + Math.cos(i * 2.4 + e.t * .1) * (60 + k * 300), e.suelo - k * 470, 17 + (i % 3) * 5, tonos[i % 4], e.t * .15 + i);
    }
  },
  /* libros volando, libro gigante, rayo enorme y sello 10/10 */
  librero: function (ctx, e) {
    var i, k, x, y;
    var col = ['#c1394d', '#3b7fc4', '#5fae58', '#e0a53a', '#8a5fd1'];
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 26; i++) {
      var sale = azar(i, 1) * 62;
      k = (e.t - sale) / 24;
      if (k < 0 || k > 1.15) continue;
      var x0 = i % 2 ? -60 : W + 60;
      x = mezcla(x0, e.T.x + (azar(i, 2) - .5) * 90, k);
      y = mezcla(60 + azar(i, 3) * 400, e.T.y + (azar(i, 4) - .5) * 150, k) - Math.sin(k * Math.PI) * 120;
      ctx.save(); ctx.translate(x, y); ctx.rotate(e.t * .2 * (i % 2 ? 1 : -1) + i);
      ctx.fillStyle = col[i % 5]; ctx.fillRect(-26, -18, 52, 36);
      ctx.fillStyle = '#fdf6e3'; ctx.fillRect(-22, -13, 46, 26);
      ctx.fillStyle = col[i % 5]; ctx.fillRect(-26, -18, 8, 36);
      ctx.strokeStyle = '#241408'; ctx.lineWidth = 3; ctx.strokeRect(-26, -18, 52, 36);
      ctx.restore();
    }
    var abre = lim((e.t - 30) / 26), bx = 480, by = 118 + Math.sin(e.t / 9) * 6;
    if (abre > 0) {
      var rayo = lim((e.t - 62) / 8) * (1 - lim((e.t - 94) / 6));
      if (rayo > 0) {
        var an = (90 + Math.sin(e.t * .9) * 12) * rayo;
        [['#ff9f1c', 1.5, .55], ['#ffe066', 1, .85], ['#fff', .42, 1]].forEach(function (c) {
          ctx.globalAlpha = e.alfa * c[2];
          poli(ctx, [bx - an * c[1] * .35, by + 20, bx + an * c[1] * .35, by + 20,
            e.T.x + an * c[1], e.suelo, e.T.x - an * c[1], e.suelo], c[0]);
          ctx.beginPath(); ctx.ellipse(e.T.x, e.suelo, an * c[1] * 1.4, an * c[1] * .35, 0, 0, TAU); ctx.fillStyle = c[0]; ctx.fill();
        });
      }
      ctx.globalAlpha = e.alfa;
      var w = 40 + 200 * abre;
      poli(ctx, [bx - w - 14, by - 62, bx, by - 30, bx + w + 14, by - 62, bx + w + 14, by + 56, bx, by + 92, bx - w - 14, by + 56], '#6b2137', '#ffd23f', 5);
      poli(ctx, [bx - w, by - 70, bx - 4, by - 38, bx - 4, by + 76, bx - w, by + 44], '#fdf6e3', '#c9b98d', 3);
      poli(ctx, [bx + w, by - 70, bx + 4, by - 38, bx + 4, by + 76, bx + w, by + 44], '#fdf6e3', '#c9b98d', 3);
      ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 3;
      for (i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(bx - w + 22, by - 40 + i * 20); ctx.lineTo(bx - 26, by - 16 + i * 20); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + 26, by - 16 + i * 20); ctx.lineTo(bx + w - 22, by - 40 + i * 20); ctx.stroke();
      }
    }
    if (e.t >= e.fin - 2) {
      k = lim((e.t - e.fin + 2) / 6);
      var esc = 2.4 - 1.4 * k;
      ctx.save(); ctx.translate(e.T.x + (e.T.x > 480 ? -190 : 190), e.T.y - 40); ctx.rotate(-.24); ctx.scale(esc, esc);
      ctx.globalAlpha = e.alfa * k;
      circulo(ctx, 0, 0, 84, '#fff4e6', '#d00000', 10);
      circulo(ctx, 0, 0, 68, null, '#d00000', 3);
      escribir(ctx, '10/10', 0, -6, 48, '#d00000');
      escribir(ctx, 'RESEÑADO', 0, 36, 16, '#d00000');
      ctx.restore();
    }
  },
  /* columnas de rayos del cielo */
  francisco: function (ctx, e) {
    var Q = BL.datos.super, i;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function rayo(x, grueso, alfa, semilla) {
      var pts = [], n = 10, j;
      for (j = 0; j <= n; j++) pts.push(x + (j === n ? 0 : (azar(j, semilla + Math.floor(e.t / 3)) - .5) * 90), -20 + (e.suelo + 20) * j / n);
      [['#3a6bff', grueso * 2.6, .35], ['#8fe3ff', grueso, .95], ['#fff', grueso * .35, 1]].forEach(function (c) {
        ctx.globalAlpha = e.alfa * alfa * c[2]; ctx.strokeStyle = c[0]; ctx.lineWidth = c[1];
        ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
        for (j = 2; j < pts.length; j += 2) ctx.lineTo(pts[j], pts[j + 1]);
        ctx.stroke();
      });
      ctx.globalAlpha = e.alfa * alfa;
      ctx.beginPath(); ctx.ellipse(x, e.suelo, grueso * 4, grueso, 0, 0, TAU); ctx.fillStyle = '#bff2ff'; ctx.fill();
    }
    Q.golpes.forEach(function (g, i) {
      var k = (e.t - g + 3) / 14;
      if (k < 0 || k > 1) return;
      rayo(e.T.x + (i % 3 - 1) * 55, 13, .6 * (1 - k * .7), i * 7);
      rayo(60 + azar(i, 9) * 840, 6, .35 * (1 - k), i * 13 + 2);
    });
    var f = (e.t - e.fin + 6) / 22;
    if (f > 0 && f <= 1) {
      var a = 1 - lim((f - .55) / .45);
      ctx.globalAlpha = .4 * e.alfa * a; ctx.fillStyle = '#8fe3ff'; ctx.fillRect(e.T.x - 95, 0, 190, e.suelo);
      ctx.fillStyle = '#fff'; ctx.fillRect(e.T.x - 40, 0, 80, e.suelo);
      for (i = 0; i < 4; i++) rayo(e.T.x + (i - 1.5) * 70, 18, a, 100 + i);
    }
    /* chispas que suben de la laguna */
    ctx.globalAlpha = e.alfa;
    for (i = 0; i < 24; i++) {
      var k = ((e.t * (1 + azar(i, 1)) + i * 17) % 50) / 50;
      ctx.fillStyle = i % 2 ? '#8fe3ff' : '#ffd23f';
      ctx.fillRect(e.T.x + (azar(i, 2) - .5) * 340, e.suelo - k * 260, 4, 12 * (1 - k) + 2);
    }
  },
  /* fantasma cómico gigante y destello de luz */
  matt: function (ctx, e) {
    var i;
    velas(ctx, e, true);
    var sube = lim((e.t - 8) / 30), se = lim((e.t - e.fin) / 14);
    if (sube > 0) {
      var r = 60 + sube * 100 + (e.t > 60 ? lim((e.t - 60) / 20) * 40 : 0);
      var gx = e.T.x + Math.sin(e.t / 11) * 40;
      var gy = mezcla(e.suelo + 80, e.T.y - 90, sube) + Math.sin(e.t / 7) * 12 - se * 180;
      ctx.globalAlpha = e.alfa * .74 * (1 - se);
      ctx.beginPath();
      ctx.arc(gx, gy, r, Math.PI, 0);
      ctx.lineTo(gx + r, gy + r * 1.1);
      for (i = 0; i < 5; i++) {
        var x1 = gx + r - (i + 1) * r * .4;
        ctx.quadraticCurveTo(x1 + r * .2, gy + r * (1.55 + Math.sin(e.t / 5 + i) * .15), x1, gy + r * 1.1);
      }
      ctx.closePath();
      ctx.fillStyle = '#eafff6'; ctx.fill(); ctx.strokeStyle = '#8affc1'; ctx.lineWidth = 6; ctx.stroke();
      /* brazos, ojos saltones y lengua */
      circulo(ctx, gx - r * 1.12, gy + r * .25 + Math.sin(e.t / 4) * 14, r * .24, '#eafff6', '#8affc1', 5);
      circulo(ctx, gx + r * 1.12, gy + r * .25 - Math.sin(e.t / 4) * 14, r * .24, '#eafff6', '#8affc1', 5);
      circulo(ctx, gx - r * .36, gy - r * .2, r * .26, '#fff', '#1b0f33', 4);
      circulo(ctx, gx + r * .36, gy - r * .2, r * .2, '#fff', '#1b0f33', 4);
      circulo(ctx, gx - r * .32, gy - r * .16, r * .11, '#1b0f33');
      circulo(ctx, gx + r * .32, gy - r * .18, r * .08, '#1b0f33');
      ctx.beginPath(); ctx.ellipse(gx, gy + r * .36, r * .3, r * (.18 + .08 * Math.abs(Math.sin(e.t / 6))), 0, 0, TAU);
      ctx.fillStyle = '#1b0f33'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(gx + r * .06, gy + r * .48, r * .15, r * .14, 0, 0, TAU);
      ctx.fillStyle = '#ff7aa2'; ctx.fill();
      escribir(ctx, '¡BUUU!', gx, gy - r - 26, 38, '#8affc1');
    }
    var d = (e.t - e.fin + 4) / 20;
    if (d > 0 && d <= 1) {
      ctx.globalAlpha = e.alfa * (1 - d);
      for (i = 0; i < 16; i++) {
        var a = i * TAU / 16, R = 80 + d * 620;
        poli(ctx, [e.T.x, e.T.y, e.T.x + Math.cos(a - .07) * R, e.T.y + Math.sin(a - .07) * R,
          e.T.x + Math.cos(a + .07) * R, e.T.y + Math.sin(a + .07) * R], '#fff6c2');
      }
      circulo(ctx, e.T.x, e.T.y, 60 + d * 130, '#fff');
    }
  }
};

/* datos de pantalla para las capas; null mientras dura la congelación */
function escena(c) {
  var s = c.sup, Q = BL.datos.super;
  if (!s || s.cong > 0) return null;
  var P = BL.datos.PROFUNDIDAD || 0, t = s.t;
  return {
    s: s, t: t, fin: Q.final, dir: s.l.mira, suelo: BL.datos.SUELO + P,
    alfa: Math.min(1, .25 + t / 8) * lim((Q.duracion - t) / 8),
    A: { x: s.l.x - c.camX, y: s.l.y + P },
    T: { x: s.v.x - c.camX, y: s.v.y + P - 130 }
  };
}
/* detrás de los luchadores (en coordenadas de pantalla) */
function dibujarFondo(ctx, c) {
  var e = escena(c);
  if (!e) return;
  ctx.save();
  if (FONDOS[e.s.l.id]) FONDOS[e.s.l.id](ctx, e);
  if (e.s.l.id === 'matt') velas(ctx, e, false);
  ctx.restore();
}
/* delante de los luchadores */
function dibujarFrente(ctx, c) {
  var e = escena(c);
  if (!e) return;
  ctx.save();
  if (FRENTES[e.s.l.id]) FRENTES[e.s.l.id](ctx, e);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = e.alfa;
  escribir(ctx, e.s.l.p.super, 480, 512, 30, '#ffd23f', 'center', 700);
  ctx.restore();
}

/* congelación cinemática: pantalla oscurecida, retrato grande, líneas de velocidad y nombre */
function dibujarCine(ctx, c) {
  var s = c.sup, Q = BL.datos.super;
  if (!s) return;
  if (s.cong <= 0) {
    if (CINES[s.l.id]) { ctx.save(); CINES[s.l.id](ctx, escena(c)); ctx.restore(); }
    return;
  }
  var l = s.l, p = l.p, t = Q.congelacion - s.cong, quieto = BL.efectos.reducido();
  var izq = l.lado === 1, entra = quieto ? 1 : lim(t / 14), k = 1 - (1 - entra) * (1 - entra);
  var i;
  ctx.save();
  ctx.globalAlpha = .86 * lim(t / 6);
  ctx.fillStyle = '#08050f'; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = lim(t / 6);
  poli(ctx, [0, 130, W, 70, W, 430, 0, 490], p.color);
  poli(ctx, [0, 122, W, 62, W, 74, 0, 134], p.color2);
  poli(ctx, [0, 486, W, 426, W, 438, 0, 498], p.color2);
  /* líneas de velocidad */
  ctx.strokeStyle = '#fff';
  var mov = quieto ? 0 : t;
  for (i = 0; i < 46; i++) {
    var y = 70 + azar(i, 1) * 410, largo = 80 + azar(i, 2) * 220;
    var x = (azar(i, 3) * 1400 + mov * (24 + azar(i, 4) * 22)) % (W + 400) - 200;
    if (!izq) x = W - x;
    ctx.globalAlpha = .12 + azar(i, 5) * .3; ctx.lineWidth = 1 + azar(i, 6) * 4;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (izq ? largo : -largo), y - largo * .06); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  /* retrato: medio cuerpo en grande */
  var img = BL.animador.atlas(l.id);
  var cx = mezcla(izq ? -260 : W + 260, izq ? 230 : W - 230, k);
  ctx.save();
  ctx.translate(cx, 0);
  if (!izq) ctx.scale(-1, 1);
  if (img) {
    var fr = BL.poses[l.id].frames.golpePrep, corte = .6, alto = 455, esc = alto / (fr.h * corte);
    ctx.drawImage(img, fr.x, fr.y, fr.w, fr.h * corte, -fr.ax * esc, H - alto, fr.w * esc, alto);
  } else if (BL.caras && BL.caras[l.id]) ctx.drawImage(BL.caras[l.id], -190, 90, 380, 420);
  ctx.restore();
  var tx = mezcla(izq ? W + 300 : -300, izq ? 660 : 300, k);
  escribir(ctx, p.nombre, tx, 196, 30, '#fff', 'center', 540);
  var pal = p.super.split(' '), corteN = Math.ceil(pal.length / 2);
  var l1 = pal.slice(0, corteN).join(' '), l2 = pal.slice(corteN).join(' ');
  var zoom = 1 + (quieto ? 0 : Math.max(0, 1 - t / 16) * .5);
  escribir(ctx, l1, tx, 262, 66 * zoom, '#ffd23f', 'center', 560);
  if (l2) escribir(ctx, l2, tx, 336, 66 * zoom, '#ffd23f', 'center', 560);
  escribir(ctx, '★ SÚPER ATAQUE ★', tx, 400, 26, '#3ee6e0', 'center', 540);
  ctx.restore();
}

/* arte propio de otros módulos (jefes) */
function registrarArte(id, arte) {
  if (arte.fondo) FONDOS[id] = arte.fondo;
  if (arte.frente) FRENTES[id] = arte.frente;
  if (arte.sonido) SONIDO[id] = arte.sonido;
  if (arte.cine) CINES[id] = arte.cine;
  if (arte.alSuelo) AL_SUELO[id] = true;
}

BL.super = { registrarArte: registrarArte,
  util: { W: W, H: H, TAU: TAU, azar: azar, lim: lim, mezcla: mezcla, cielo: cielo, circulo: circulo, poli: poli, escribir: escribir },
  registrar: registrar, pedir: pedir, intentar: intentar, avanzar: avanzar, cancelar: cancelar, pose: pose,
  dibujarFondo: dibujarFondo, dibujarFrente: dibujarFrente, dibujarCine: dibujarCine };
})();
