/* PODERES DE LOS JEFES: especiales (espejo, eco), fase 2 y arte de sus súper. Ver DISENO_JEFES.md §2. */
(function () {
'use strict';
var BL = window.BL = window.BL || {};
var E = BL.especiales;

var TAU = Math.PI * 2;
var AMBAR = '#ffb703', ROJO = '#ff5a4d', ORO = '#e6b84a';
/* estados del lanzador que quiebran el espejo antes de que ataque */
var QUIEBRA = { golpeado: 1, derribado: 1, agarrado: 1, ko: 1 };

function fx() { return BL.efectos; }
function suelo() { return BL.datos.SUELO; }
function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function mezcla(a, b, k) { return a + (b - a) * k; }
function ruido(i, k) { var v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); }
function golpeDe(q, danio, altura) {
  return { danio: danio, hitstun: q.hitstun, blockstun: q.blockstun, empuje: q.empuje, altura: altura,
    especial: true, fuerte: true, esProyectil: true };
}
function estrella(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (var i = 0; i < 8; i++) {
    var a = i * TAU / 8, d = i % 2 ? r * .28 : r;
    if (i) ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); else ctx.moveTo(x + d, y);
  }
  ctx.closePath(); ctx.fill();
}

/* ================= MERLÍN: ESPEJO DEL PASADO ================= */
/* contorno de espejo de pie con remate ovalado; base en (x, y) */
function marco(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w / 2, y - h + w / 2);
  ctx.ellipse(x, y - h + w / 2, w / 2, w / 2, 0, Math.PI, TAU);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
}

/* el reflejo del rival: un luchador aparte que solo se dibuja (nunca entra en c.l) */
function reflejo(c, id) {
  c.reflejos = c.reflejos || {};
  if (!c.reflejos[id]) c.reflejos[id] = new BL.Luchador(id, 1);
  return c.reflejos[id];
}

function pintarReflejo(ctx, c, id, t, q, x, y, g, alfa) {
  var fant = reflejo(c, id), a = fant.ataqueDe('patada');
  fant.tinte = '#7fd8ff';
  if (t <= q.aviso - 12) { fant.estado = 'quieto'; fant.ataque = null; fant.f = t; }
  else {
    fant.estado = 'ataque'; fant.ataque = 'patada';
    if (t <= q.aviso) fant.f = Math.max(1, Math.min(a.P, t - (q.aviso - a.P)));
    else if (t <= q.aviso + q.A) fant.f = a.P + 1;
    else fant.f = Math.min(a.P + a.A + a.R, a.P + a.A + (t - q.aviso - q.A));
  }
  BL.animador.componer(fant, t);
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.translate(x, y); ctx.scale(g, 1);
  ctx.drawImage(fant.aux, -400, -450);
  ctx.restore();
}

function dibujarEspejo(ctx, cb, e) {
  var q = e.q, x = e.mx - cb.camX, y = suelo(), t = e.t;
  var w = 122, h = e.altoMarco, i, a, r;
  if (e.roto) {
    var k = e.roto / 16;
    ctx.save();
    ctx.globalAlpha = 1 - k;
    for (i = 0; i < 18; i++) {
      var px = x + (ruido(i, 1) - .5) * w * (1 + k * 2.2), py = y - ruido(i, 2) * h + k * k * 190;
      ctx.save(); ctx.translate(px, Math.min(py, y)); ctx.rotate(ruido(i, 3) * 6 + k * (i % 2 ? 5 : -5));
      r = 9 + ruido(i, 4) * 17;
      ctx.fillStyle = i % 3 ? '#9fd4ff' : ORO;
      ctx.beginPath(); ctx.moveTo(-r, r * .4); ctx.lineTo(0, -r); ctx.lineTo(r * .7, r * .6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }
  var crece = lim(t / 12), carga = lim(t / q.aviso);
  var desvanece = t > q.aviso + q.A ? 1 - lim((t - q.aviso - q.A) / 14) : 1;
  var ataca = t > q.aviso;
  ctx.save();
  /* sombra y zona de peligro en el suelo: se llena mientras el espejo carga */
  ctx.globalAlpha = .4 * desvanece; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(x, y + 3, 66 * crece, 11 * crece, 0, 0, TAU); ctx.fill();
  if (!ataca) {
    ctx.globalAlpha = .3 + .35 * carga; ctx.fillStyle = ORO;
    ctx.fillRect(Math.min(x, x + e.g * q.alcance), y + 4, q.alcance, 5);
    ctx.globalAlpha = .9; ctx.fillStyle = '#fff3c4';
    ctx.fillRect(Math.min(x, x + e.g * q.alcance * carga), y + 4, q.alcance * carga, 5);
    for (i = 0; i < 3; i++) {
      var cx = x + e.g * (46 + i * 34 + (t * 2) % 34);
      ctx.globalAlpha = .7 * carga;
      ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx - e.g * 8, y - 8); ctx.lineTo(cx, y); ctx.lineTo(cx - e.g * 8, y + 8); ctx.stroke();
    }
  }
  /* halo que late cada vez más rápido */
  ctx.globalAlpha = (.14 + .18 * carga + .06 * Math.sin(t * (.25 + carga * .35))) * desvanece;
  ctx.fillStyle = '#ffdf80';
  ctx.beginPath(); ctx.ellipse(x, y - h * crece / 2, w * .82 * crece, h * .6 * crece, 0, 0, TAU); ctx.fill();
  /* cristal */
  ctx.globalAlpha = .62 * desvanece;
  marco(ctx, x, y, w * crece, h * crece);
  ctx.fillStyle = '#27407a'; ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = .28 * desvanece; ctx.fillStyle = '#cfe9ff';
  var br = x - w + (t * 5) % (w * 2);
  ctx.beginPath(); ctx.moveTo(br, y); ctx.lineTo(br + 26, y); ctx.lineTo(br + 96, y - h); ctx.lineTo(br + 70, y - h); ctx.closePath(); ctx.fill();
  if (!ataca && crece >= 1) pintarReflejo(ctx, cb, e.rid, t, q, x, y - 6, e.g, .3 + .45 * carga);
  ctx.restore();
  /* marco dorado y remate */
  ctx.globalAlpha = desvanece;
  marco(ctx, x, y, w * crece, h * crece);
  ctx.strokeStyle = '#5c3f10'; ctx.lineWidth = 13; ctx.stroke();
  ctx.strokeStyle = ORO; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = '#fff1b8'; ctx.lineWidth = 2; ctx.stroke();
  estrella(ctx, x, y - h * crece - 8, 16 * crece, '#fff1b8');
  ctx.fillStyle = '#8f6a28';
  ctx.fillRect(x - w * crece / 2 - 10, y - 7, 24, 9); ctx.fillRect(x + w * crece / 2 - 14, y - 7, 24, 9);
  for (i = 0; i < 6; i++) {
    a = t * .08 + i * TAU / 6;
    estrella(ctx, x + Math.cos(a) * w * .68 * crece, y - h * crece / 2 + Math.sin(a) * h * .5 * crece, 4 + 4 * carga, '#ffe9a8');
  }
  ctx.restore();
  /* el reflejo sale del espejo y patea */
  if (ataca) {
    var sale = lim((t - q.aviso) / q.A);
    pintarReflejo(ctx, cb, e.rid, t, q, x + e.g * 14 * sale, y, e.g, .75 * desvanece);
    if (t <= q.aviso + q.A + 4) {
      ctx.save();
      ctx.globalAlpha = .8 * desvanece; ctx.strokeStyle = '#bfe8ff'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(x + e.g * q.alcance * .45, y - q.y, q.alcance * .5, e.g > 0 ? -.9 : Math.PI - .9, e.g > 0 ? .9 : Math.PI + .9);
      ctx.stroke();
      ctx.restore();
    }
  }
}

/* lado: +1 / -1 respecto del rival; si el espejo cae fuera del mundo, pasa al otro lado */
function crearEspejo(l, c, lado, danio, primero) {
  var q = l.p.especial.params, rival = c.rivalDe(l), W = BL.datos.MUNDO;
  var mx = rival.x + lado * q.distancia;
  if (mx < 60 || mx > W - 60) { lado = -lado; mx = rival.x + lado * q.distancia; }
  mx = Math.max(60, Math.min(W - 60, mx));
  var g = rival.x >= mx ? 1 : -1;
  fx().sfx('contra', mx, c.camX);
  c.entidades.push({
    tipo: 'espejo', unica: true, duenio: l, q: q, lado: lado, mx: mx, g: g, rid: rival.id,
    altoMarco: rival.p.alturaPx + 34,
    x: mx, y: suelo() - q.y, vx: 0, vy: 0, w: q.alcance, h: q.alto, t: 0, roto: 0, hecho: false, muerta: false, golpe: null,
    actualizar: function (cb) {
      this.t++;
      var d = this.duenio;
      if (this.roto) { if (++this.roto > 16) this.muerta = true; return; }
      if (this.t <= q.aviso + 1 && QUIEBRA[d.estado]) {
        this.roto = 1; this.golpe = null;
        fx().texto(this.mx, suelo() - 250, '¡CRASH!', '#ffe9a8', 32);
        fx().chispa(this.mx, suelo() - 190, ORO, true);
        fx().chispa(this.mx, suelo() - 90, '#fff1b8');
        fx().sfx('impacto_fuerte', this.mx, cb.camX);
        return;
      }
      /* fase 2: el segundo espejo nace al lado contrario */
      if (primero && d.fase2 && this.t === q.segundo + 1) crearEspejo(d, cb, -this.lado, q.danioSegundo, false);
      if (this.t === q.aviso + 1) { fx().sfx('patada', this.mx, cb.camX); fx().polvo(this.mx, suelo()); }
      if (this.t > q.aviso && this.t <= q.aviso + q.A && !this.hecho) {
        this.x = this.mx + this.g * (q.alcance / 2 + 5);
        this.golpe = golpeDe(q, danio, 'medio');
      } else { this.x = this.mx; this.golpe = null; }
      if (this.t > q.aviso + q.A + 14) this.muerta = true;
    },
    alGolpear: function () { this.hecho = true; this.golpe = null; },
    dibujar: function (ctx, cb) { dibujarEspejo(ctx, cb, this); }
  });
}

E.espejo = {
  iniciar: function (l, c) { fx().sfx('carga', l.x, c.camX); },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) {
      l.esp.pose = 'suelta';
      var lado = rival.x > l.x ? 1 : rival.x < l.x ? -1 : l.mira;
      crearEspejo(l, c, lado, q.danio, true);
    }
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    if (l.f > q.P + q.R) l.liberar(rival, c);
  },
  /* destello en el espejo de mano: el aviso del lanzador */
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params;
    if (l.f > q.P + 8) return;
    var m = BL.animador.punta(l), x = m.x - c.camX, y = m.y, k = lim(l.f / q.P), i;
    ctx.save();
    ctx.globalAlpha = .3 * k; ctx.fillStyle = '#ffdf80';
    ctx.beginPath(); ctx.arc(x, y, 18 + 20 * k, 0, TAU); ctx.fill();
    ctx.globalAlpha = .95;
    estrella(ctx, x, y, 10 + 22 * k + Math.sin(l.f) * 3, '#fff6d0');
    for (i = 0; i < 6; i++) {
      var a = l.f * .25 + i * TAU / 6, d = 56 * (1 - k) + 16;
      estrella(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 6, ORO);
    }
    ctx.restore();
  }
};

/* ================= KEVIN: ECO HISTÉRICO ================= */
/* onda alta: arcos ámbar; baja: cresta roja dentada a ras de suelo con polvo */
function dibujarOnda(ctx, cb, o) {
  var x = o.x - cb.camX, y = o.y, d = o.vx > 0 ? 1 : -1, i, r, px;
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!o.baja) {
    var cerca = d > 0 ? 0 : Math.PI;
    for (i = 0; i < 4; i++) {
      r = o.h / 2 - i * 3 + Math.sin(o.t * .6 - i) * 2;
      px = x - d * i * 17;
      ctx.globalAlpha = 1 - i * .22;
      ctx.strokeStyle = '#5a3200'; ctx.lineWidth = 11 - i;
      ctx.beginPath(); ctx.arc(px - d * 12, y, r, cerca - 1.15, cerca + 1.15); ctx.stroke();
      ctx.strokeStyle = i ? AMBAR : '#ffe9a8'; ctx.lineWidth = 7 - i;
      ctx.beginPath(); ctx.arc(px - d * 12, y, r, cerca - 1.15, cerca + 1.15); ctx.stroke();
    }
  } else {
    var piso = suelo(), alto = o.h;
    ctx.globalAlpha = .7; ctx.fillStyle = '#d9c3a5';
    for (i = 0; i < 6; i++) {
      var k = ((o.t * 2 + i * 9) % 36) / 36;
      ctx.globalAlpha = .65 * (1 - k);
      ctx.beginPath(); ctx.arc(x - d * (20 + k * 80), piso - 4 - k * 22 - (i % 3) * 4, 5 + k * 11, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    [[ROJO, 1], ['#ffd0a8', .5]].forEach(function (capa, n) {
      ctx.fillStyle = capa[0]; ctx.strokeStyle = '#5a0f0a'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + d * 24, piso + 2);
      for (var j = 0; j < 4; j++) {
        var h = alto * capa[1] * (1 - j * .2) * (1 + .14 * Math.sin(o.t * .8 + j * 2));
        ctx.lineTo(x + d * (16 - j * 19), piso - h);
        ctx.lineTo(x + d * (6 - j * 19), piso - h * .4);
      }
      ctx.lineTo(x - d * 66, piso + 2);
      ctx.closePath(); ctx.fill();
      if (!n) ctx.stroke();
    });
  }
  ctx.restore();
}

/* orden alterna: la primera según el jugador (abajo pulsado = baja primero) */
function esBaja(primeraBaja, i) { return i % 2 ? !primeraBaja : primeraBaja; }

function lanzarOnda(l, c, baja) {
  var q = l.p.especial.params, x = l.x + l.mira * 70;
  fx().sfx(baja ? 'latigo' : 'notificacion', l.x, c.camX);
  fx().temblor(2);
  if (baja) fx().polvo(x, suelo());
  c.entidades.push({
    tipo: 'onda', unica: true, duenio: l, baja: baja, x: x, x0: x, y: suelo() - (baja ? q.yBaja : q.yAlta),
    vx: l.mira * q.vel, vy: 0, w: q.ancho, h: baja ? q.altoBaja : q.altoAlta, t: 0, muerta: false,
    golpe: golpeDe(q, q.danio, baja ? 'bajo' : 'alto'),
    actualizar: function () {
      this.t++; this.x += this.vx;
      if (Math.abs(this.x - this.x0) >= q.recorrido || this.x < -40 || this.x > BL.datos.MUNDO + 40) this.muerta = true;
    },
    alGolpear: function () { this.muerta = true; this.golpe = null; },
    dibujar: function (ctx, cb) { dibujarOnda(ctx, cb, this); }
  });
}

E.eco = {
  iniciar: function (l, c) {
    l.esp.n = l.fase2 ? 3 : 2;
    l.esp.primeraBaja = !!l.ent.aba;
    fx().sfx('carga', l.x, c.camX);
  },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params, s = l.esp, ultima = q.P + q.cada * (s.n - 1);
    if (l.f < q.P) s.primeraBaja = !!(ent && ent.aba);
    if (l.f === q.P) { s.primeraBaja = !!(ent && ent.aba); s.pose = 'suelta'; }
    for (var i = 0; i < s.n; i++) if (l.f === q.P + i * q.cada) lanzarOnda(l, c, esBaja(s.primeraBaja, i));
    if (l.f > ultima + 8) s.pose = 'recupera';
    if (l.f > ultima + q.R) l.liberar(rival, c);
  },
  /* el megáfono carga con el color y a la altura de la onda que viene */
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params, s = l.esp, m = BL.animador.punta(l), x = m.x - c.camX, y = m.y, i, k;
    ctx.save();
    ctx.lineCap = 'round';
    for (i = 0; i < s.n; i++) {
      var sale = q.P + i * q.cada, baja = esBaja(s.primeraBaja, i), color = baja ? ROJO : AMBAR;
      var antes = sale - l.f;
      if (antes > 0 && antes <= 16) {
        k = 1 - antes / 16;
        ctx.globalAlpha = .4 + .6 * k; ctx.strokeStyle = color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(x, y, 12 + 40 * (1 - k), 0, TAU); ctx.stroke();
        /* marcador de altura delante de Kevin */
        var my = l.y - (baja ? q.yBaja : q.yAlta), mx = l.x - c.camX + l.mira * 110;
        for (var j = 0; j < 3; j++) {
          var cx = mx + l.mira * j * 30;
          ctx.globalAlpha = k * (1 - j * .28);
          ctx.beginPath(); ctx.moveTo(cx - l.mira * 8, my - 12); ctx.lineTo(cx + l.mira * 4, my); ctx.lineTo(cx - l.mira * 8, my + 12); ctx.stroke();
        }
      } else if (antes <= 0 && antes > -10) {
        k = -antes / 10;
        ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fff6d0';
        ctx.beginPath(); ctx.arc(x, y, 10 + 16 * k, 0, TAU); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 5;
        for (var n = 0; n < 7; n++) {
          var a = (l.mira > 0 ? 0 : Math.PI) + (n - 3) * .34;
          ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (18 + 30 * k), y + Math.sin(a) * (18 + 30 * k));
          ctx.lineTo(x + Math.cos(a) * (32 + 46 * k), y + Math.sin(a) * (32 + 46 * k)); ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
};

/* ================= FASE 2 ================= */
function paso(c) {
  if (c.fase !== 'pelea' || c.sup) return;
  c.l.forEach(function (l) {
    var f2 = l.p.fase2;
    if (!f2 || l.fase2 || l.vida <= 0 || l.vida > f2.umbral * l.p.vida || !l.libre()) return;
    l.fase2 = true;
    l.energia = Math.min(100, l.energia + f2.energia);
    var rival = c.rivalDe(l);
    fx().texto(l.x, suelo() - 280, f2.texto, l.p.color2, 30);
    fx().chispa(l.x, suelo() - 130, l.p.color2, true);
    fx().sfx('carga', l.x, c.camX);
    fx().temblor(4);
    if (Math.abs(rival.x - l.x) < 220 && rival.libre()) {
      rival.empujeX = (rival.x > l.x ? 1 : rival.x < l.x ? -1 : l.mira) * 14;
    }
  });
}

var AURAS = {
  merlin: function (ctx, x, y, t) {
    var i, a, px, py, r;
    ctx.globalAlpha = .14 + .05 * Math.sin(t / 11); ctx.fillStyle = ORO;
    ctx.beginPath(); ctx.ellipse(x, y, 78, 142, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = .5;
    for (i = 0; i < 6; i++) {
      a = t * .03 + i * TAU / 6;
      px = x + Math.cos(a) * 92; py = y + Math.sin(a) * 118; r = 13 + (i % 3) * 4;
      ctx.fillStyle = i % 2 ? '#9fd4ff' : ORO;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a * 2);
      ctx.beginPath(); ctx.moveTo(-r * .6, r * .5); ctx.lineTo(0, -r); ctx.lineTo(r * .5, r * .7); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    for (i = 0; i < 8; i++) {
      var k = ((t * 1.2 + i * 23) % 90) / 90;
      ctx.globalAlpha = .5 * (1 - k);
      estrella(ctx, x + Math.sin(i * 2.3 + t / 30) * 75, y + 120 - k * 260, 6 + (i % 3) * 2, '#fff1b8');
    }
  },
  kevin: function (ctx, x, y, t) {
    var i, j, k;
    ctx.globalAlpha = .12 + .05 * Math.sin(t / 11); ctx.fillStyle = ROJO;
    ctx.beginPath(); ctx.ellipse(x, y, 80, 146, 0, 0, TAU); ctx.fill();
    for (i = -1; i <= 1; i += 2) {
      ctx.save(); ctx.translate(x + i * 84, y); ctx.rotate(i * .14);
      ctx.globalAlpha = .45; ctx.fillStyle = '#15121c'; ctx.fillRect(-15, -130, 30, 260);
      ctx.fillStyle = '#f4ead2';
      ctx.beginPath();
      for (j = 0; j < 9; j++) {
        var hy = -130 + ((j * 29 + t * (i > 0 ? 1.4 : -1.4)) % 260 + 260) % 260;
        ctx.rect(-11, hy, 5, 8); ctx.rect(6, hy, 5, 8);
      }
      ctx.fill();
      ctx.restore();
    }
    for (i = 0; i < 6; i++) {
      k = ((t + i * 19) % 110) / 110;
      ctx.globalAlpha = .5 * (1 - k);
      fx().escribir(ctx, '?', x + Math.sin(i * 2.7 + t / 26) * 82, y + 100 - k * 250, 22 + (i % 3) * 6, i % 2 ? '#3ee6e0' : AMBAR);
    }
  }
};

function dibujarDetras(ctx, c) {
  c.l.forEach(function (l) {
    if (!l.fase2 || l.vida <= 0 || !AURAS[l.id]) return;
    ctx.save();
    AURAS[l.id](ctx, l.x - c.camX, l.y - l.p.alturaPx * .5, c.t);
    ctx.restore();
  });
}

BL.jefes = { paso: paso, dibujarDetras: dibujarDetras };

/* ================= ARTE DE LOS SÚPER ================= */
if (!BL.super || !BL.super.registrarArte) return;
var U = BL.super.util;

/* ---------- MERLÍN: LA HISTORIA SE REPITE ---------- */
/* siluetas de épocas, centradas en (0,0), ~90 px */
var EPOCAS = [
  function chasqui(ctx) {
    U.circulo(ctx, 6, -34, 11, ctx.fillStyle);
    U.poli(ctx, [-8, -22, 14, -20, 2, 14, -16, 10], ctx.fillStyle);
    ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(-30, 28); ctx.lineTo(-44, 24); ctx.moveTo(-2, 10); ctx.lineTo(18, 22); ctx.lineTo(14, 44);
    ctx.moveTo(-2, -14); ctx.lineTo(24, -4); ctx.lineTo(36, -18); ctx.stroke();
    ctx.fillRect(-30, -26, 20, 14);
  },
  function quipu(ctx) {
    ctx.beginPath(); ctx.moveTo(-46, -34); ctx.quadraticCurveTo(0, -16, 46, -34); ctx.stroke();
    ctx.beginPath();
    for (var i = -2; i <= 2; i++) { ctx.moveTo(i * 18, -26 + i * i * -2); ctx.lineTo(i * 20, 34 - Math.abs(i) * 6); }
    ctx.stroke();
    ctx.beginPath();
    for (i = -2; i <= 2; i++) { ctx.rect(i * 19 - 5, -4 + i * 4, 10, 8); ctx.rect(i * 20 - 4, 18 - Math.abs(i) * 4, 8, 7); }
    ctx.fill();
  },
  function carabela(ctx) {
    U.poli(ctx, [-46, 8, 46, 4, 30, 34, -30, 34], ctx.fillStyle);
    ctx.fillRect(-3, -48, 6, 58);
    U.poli(ctx, [3, -46, 40, -34, 36, -6, 3, -6], ctx.fillStyle);
    U.poli(ctx, [-3, -38, -34, -12, -3, -8], ctx.fillStyle);
  },
  function tren(ctx) {
    ctx.fillRect(-46, -14, 56, 32); ctx.fillRect(10, -38, 34, 56); ctx.fillRect(-36, -34, 12, 20);
    U.poli(ctx, [-46, 4, -62, 24, -46, 24], ctx.fillStyle);
    ctx.beginPath();
    [-30, -4, 28].forEach(function (x) { ctx.moveTo(x + 11, 26); ctx.arc(x, 26, 11, 0, U.TAU); });
    ctx.fill();
    ctx.beginPath(); ctx.arc(-36, -48, 8, 0, U.TAU); ctx.arc(-50, -58, 11, 0, U.TAU); ctx.fill();
  },
  function vapor(ctx) {
    U.poli(ctx, [-52, 6, 52, 6, 36, 32, -38, 32], ctx.fillStyle);
    ctx.fillRect(-28, -12, 56, 18); ctx.fillRect(-18, -38, 13, 28); ctx.fillRect(6, -38, 13, 28);
    ctx.beginPath(); ctx.arc(-20, -48, 8, 0, U.TAU); ctx.arc(-36, -54, 10, 0, U.TAU); ctx.arc(2, -50, 7, 0, U.TAU); ctx.fill();
  },
  function maquina(ctx) {
    ctx.fillRect(-22, -48, 44, 32);
    U.poli(ctx, [-40, -16, 40, -16, 48, 30, -48, 30], ctx.fillStyle);
    ctx.fillRect(-46, -24, 92, 9);
    ctx.save(); ctx.fillStyle = '#0f1f52'; ctx.beginPath();
    for (var i = 0; i < 12; i++) ctx.rect(-32 + (i % 6) * 11, i < 6 ? 0 : 13, 7, 7);
    ctx.fill(); ctx.restore();
  },
  function camara(ctx) {
    ctx.fillRect(-40, -22, 80, 50); ctx.fillRect(-18, -34, 30, 13); ctx.fillRect(22, -30, 12, 9);
    U.circulo(ctx, 0, 3, 19, '#0f1f52', ctx.strokeStyle, 5);
    U.circulo(ctx, -6, -3, 4, '#fff1b8');
  }
];

function espejito(ctx, x, y, esc, encendido, alfa) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(esc, esc);
  if (encendido) {
    ctx.globalAlpha = .35 * alfa;
    ctx.fillStyle = '#ffdf80'; ctx.beginPath(); ctx.ellipse(0, 0, 48, 64, 0, 0, U.TAU); ctx.fill();
  }
  ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.ellipse(0, 0, 30, 46, 0, 0, U.TAU);
  ctx.fillStyle = encendido ? '#bfe4ff' : '#2f4a80'; ctx.fill();
  ctx.strokeStyle = ORO; ctx.lineWidth = 7; ctx.stroke();
  estrella(ctx, 0, -50, 11, '#fff1b8');
  ctx.restore();
}

function fondoMerlin(ctx, e) {
  var i, f, lado, k;
  U.cielo(ctx, e.s, ['#030820', '#0f1f52', '#223a7a'], .94 * e.alfa);
  /* estanterías curvas a ambos lados */
  var col = ['#6b2f3a', '#2f4f6b', '#4f6240', '#7a5a2c', '#493c6b'];
  ctx.globalAlpha = .85 * e.alfa;
  for (f = 0; f < 4; f++) {
    var y = 120 + f * 115;
    for (lado = -1; lado <= 1; lado += 2) {
      var borde = lado < 0 ? 0 : U.W;
      ctx.strokeStyle = '#5d3a2a'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(borde, y - 34); ctx.quadraticCurveTo(borde - lado * 130, y + 22, borde - lado * 270, y + 8); ctx.stroke();
      for (i = 0; i < 7; i++) {
        k = (i + .5) / 7.4;
        var bx = borde - lado * k * 260, by = (1 - k) * (1 - k) * (y - 34) + 2 * k * (1 - k) * (y + 22) + k * k * (y + 8);
        var h = 34 + ruido(i, f + lado) * 28;
        ctx.fillStyle = col[(i + f * 2 + (lado > 0 ? 1 : 0)) % 5];
        ctx.fillRect(bx - 9, by - h - 5, 18, h);
      }
    }
  }
  /* anillos de reloj girando hacia atrás */
  ctx.strokeStyle = ORO;
  [[250, -.012, 24], [185, -.022, 12], [115, -.036, 12]].forEach(function (a, n) {
    ctx.globalAlpha = (.55 - n * .08) * e.alfa;
    U.circulo(ctx, 480, 270, a[0], null, ORO, 4 - n);
    ctx.lineWidth = 6;
    ctx.beginPath();
    for (var j = 0; j < a[2]; j++) {
      var g = e.t * a[1] + j * U.TAU / a[2];
      ctx.moveTo(480 + Math.cos(g) * (a[0] - 16), 270 + Math.sin(g) * (a[0] - 16));
      ctx.lineTo(480 + Math.cos(g) * (a[0] - 3), 270 + Math.sin(g) * (a[0] - 3));
    }
    ctx.stroke();
  });
  ctx.globalAlpha = .55 * e.alfa; ctx.lineCap = 'round';
  [[-.16, 160, 7], [-.03, 105, 11]].forEach(function (m) {
    ctx.lineWidth = m[2];
    ctx.beginPath(); ctx.moveTo(480, 270); ctx.lineTo(480 + Math.cos(e.t * m[0]) * m[1], 270 + Math.sin(e.t * m[0]) * m[1]); ctx.stroke();
  });
}

function frenteMerlin(ctx, e) {
  var golpes = BL.datos.super.golpes, i, k;
  var pos = [];
  var abre = U.lim(e.t / 14);
  for (i = 0; i < 7; i++) {
    var a = i * U.TAU / 7 + e.t * .022 - Math.PI / 2;
    pos.push({ x: e.T.x + Math.cos(a) * 240 * abre, y: Math.max(70, e.T.y + Math.sin(a) * 185 * abre) });
    var luz = e.t >= golpes[i] - 4 && e.t < golpes[i] + 8;
    espejito(ctx, pos[i].x, pos[i].y, .5 + .5 * abre + (luz ? .15 : 0), e.t >= golpes[i] - 4, e.alfa * (1 - U.lim((e.t - e.fin) / 8)));
  }
  /* cada espejo lanza la silueta de una época */
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (i = 0; i < golpes.length && i < 7; i++) {
    k = (e.t - golpes[i] + 8) / 9;
    if (k < 0 || k > 1.7) continue;
    var u = U.lim(k);
    ctx.save();
    ctx.translate(U.mezcla(pos[i].x, e.T.x, u * u), U.mezcla(pos[i].y, e.T.y + (i % 3 - 1) * 30, u * u));
    var esc = .5 + u * .75;
    ctx.scale(pos[i].x > e.T.x ? -esc : esc, esc);
    ctx.globalAlpha = e.alfa * (k > 1 ? 1 - (k - 1) / .7 : 1);
    ctx.fillStyle = '#ffe49a'; ctx.strokeStyle = '#ffe49a'; ctx.lineWidth = 8;
    EPOCAS[i](ctx);
    ctx.restore();
    if (k > 1) {
      ctx.globalAlpha = e.alfa * (1 - (k - 1) / .7);
      U.circulo(ctx, e.T.x, e.T.y + (i % 3 - 1) * 30, 20 + (k - 1) * 110, null, '#fff1b8', 6);
    }
  }
  /* el gran espejo cae y estalla */
  var cae = (e.t - e.fin + 16) / 16;
  if (cae > 0 && e.t < e.fin) {
    var my = U.mezcla(-260, e.T.y - 10, cae * cae);
    ctx.save(); ctx.translate(e.T.x, my); ctx.rotate((1 - cae) * .25);
    ctx.globalAlpha = .9 * e.alfa;
    ctx.beginPath(); ctx.ellipse(0, 0, 105, 150, 0, 0, U.TAU);
    ctx.fillStyle = '#9fd4ff'; ctx.fill(); ctx.strokeStyle = ORO; ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = '#fff1b8'; ctx.lineWidth = 4; ctx.stroke();
    U.poli(ctx, [-60, 40, -20, -100, 10, -100, -40, 66], '#e6f5ff');
    estrella(ctx, 0, -162, 30, '#fff1b8');
    ctx.restore();
  }
  if (e.t >= e.fin) {
    k = (e.t - e.fin) / 16;
    ctx.globalAlpha = e.alfa * (1 - U.lim(k) * .6);
    U.circulo(ctx, e.T.x, e.T.y, 60 + k * 300, null, ORO, 9);
    for (i = 0; i < 30; i++) {
      var g = i * 2.4, d = 40 + k * (180 + ruido(i, 6) * 300), r = 12 + ruido(i, 7) * 26;
      ctx.save(); ctx.translate(e.T.x + Math.cos(g) * d, e.T.y + Math.sin(g) * d * .8 + k * k * 90); ctx.rotate(g + k * 6);
      U.poli(ctx, [-r * .6, r * .5, 0, -r, r * .6, r * .6], i % 3 ? '#bfe4ff' : ORO, '#fff', 2);
      ctx.restore();
    }
    ctx.globalAlpha = e.alfa;
    U.escribir(ctx, 'CONTINUARÁ…', Math.max(230, Math.min(730, e.T.x)), Math.max(170, e.T.y - 190),
      44 + Math.max(0, 1 - k * 3) * 18, '#ffe9a8', 'center', 420);
  }
}

/* ---------- KEVIN: FUNCIÓN ETERNA ---------- */
function fondoKevin(ctx, e) {
  var i;
  U.cielo(ctx, e.s, ['#04030a', '#150a18', '#2e0f16'], .95 * e.alfa);
  /* haz del proyector desde arriba, del lado de Kevin */
  var px = e.dir > 0 ? 30 : U.W - 30;
  ctx.globalAlpha = (.14 + .02 * Math.sin(e.t / 5)) * e.alfa;
  U.poli(ctx, [px, 30, e.T.x + e.dir * 190, 40, e.T.x + e.dir * 190, e.suelo, e.T.x - e.dir * 190, e.suelo], '#fff3cf');
  ctx.globalAlpha = .5 * e.alfa;
  for (i = 0; i < 20; i++) {
    var k = (ruido(i, 1) + e.t * .006) % 1;
    U.circulo(ctx, U.mezcla(px, e.T.x, k) + (ruido(i, 2) - .5) * 200 * k, U.mezcla(30, e.suelo - 100, k) + (ruido(i, 3) - .5) * 180 * k, 1.5 + ruido(i, 4) * 2, '#fff3cf');
  }
  /* cuenta regresiva de cine 3-2-1 */
  if (e.t < 60) {
    var n = 3 - Math.floor(e.t / 20), fr = (e.t % 20) / 20;
    ctx.globalAlpha = .8 * e.alfa;
    U.circulo(ctx, 480, 215, 130, 'rgba(230,220,190,.16)', '#efe6c8', 5);
    U.circulo(ctx, 480, 215, 104, null, '#efe6c8', 2);
    ctx.fillStyle = 'rgba(239,230,200,.25)';
    ctx.beginPath(); ctx.moveTo(480, 215); ctx.arc(480, 215, 130, -Math.PI / 2, -Math.PI / 2 + U.TAU * fr); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#efe6c8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(320, 215); ctx.lineTo(640, 215); ctx.moveTo(480, 60); ctx.lineTo(480, 370); ctx.stroke();
    U.escribir(ctx, String(n), 480, 220, 130, '#fff6dc');
  }
  /* butacas en silueta */
  ctx.globalAlpha = e.alfa;
  for (i = 0; i < 17; i++) {
    U.circulo(ctx, i * 60 + 10, 522, 30, '#070409');
    U.circulo(ctx, i * 60 + 40, 548, 34, '#000');
  }
}

/* tira de película enrollada alrededor del rival */
function tira(ctx, e, fase, sentido) {
  var w = U.lim((e.t - 3) / 22), i;
  for (i = 0; i < 5; i++) {
    if (i / 5 >= w) break;
    var y = e.suelo - 30 - i * 48 - (fase ? 24 : 0);
    var rx = 98 + Math.sin(i * 1.7 + fase) * 16, a = e.t * .2 * sentido + i * 1.3 + fase;
    ctx.save(); ctx.translate(e.T.x, y); ctx.rotate(.14 * sentido);
    ctx.strokeStyle = '#16121c'; ctx.lineWidth = 24;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, 24, 0, a, a + 4.4); ctx.stroke();
    ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 15; ctx.setLineDash([5, 9]);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, 24, 0, a, a + 4.4); ctx.stroke();
    ctx.strokeStyle = '#3b3346'; ctx.lineWidth = 8; ctx.setLineDash([]);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, 24, 0, a, a + 4.4); ctx.stroke();
    ctx.restore();
  }
}

function frenteKevin(ctx, e) {
  var i, k, x, y;
  ctx.lineCap = 'butt';
  ctx.globalAlpha = .92 * e.alfa;
  tira(ctx, e, 0, 1);
  tira(ctx, e, 2.6, -1);
  /* el pergamino se desenrolla detrás del rival (lado contrario a Kevin) */
  var abre = U.lim((e.t - 18) / 26);
  if (abre > 0) {
    var sx = Math.max(100, Math.min(U.W - 100, e.T.x + e.dir * 215)), top = 130, alto = 250 * abre;
    ctx.globalAlpha = e.alfa;
    ctx.fillStyle = '#f1e2bb'; ctx.fillRect(sx - 68, top, 136, alto);
    ctx.fillStyle = '#7a5a2c';
    ctx.beginPath();
    for (i = 0; i < 10 && 22 + i * 22 < alto - 8; i++) ctx.rect(sx - 52, top + 22 + i * 22, 104 - (i % 3) * 22, 5);
    ctx.fill();
    ctx.fillStyle = '#b8862f';
    ctx.fillRect(sx - 80, top - 9, 160, 18); ctx.fillRect(sx - 80, top + alto - 9, 160, 18);
  }
  /* signos de pregunta y palomitas */
  for (i = 0; i < 16; i++) {
    k = ((e.t * (1 + ruido(i, 1)) + i * 19) % 60) / 60;
    var a = i * 2.4 + e.t * .07;
    ctx.globalAlpha = e.alfa * (1 - k * .5);
    U.escribir(ctx, i % 4 ? '?' : '¿?', e.T.x + Math.cos(a) * (50 + k * 250), e.T.y + Math.sin(a) * (40 + k * 180),
      24 + (i % 3) * 10, [AMBAR, '#3ee6e0', ROJO, '#fff6dc'][i % 4]);
  }
  ctx.globalAlpha = e.alfa;
  for (i = 0; i < 14; i++) {
    k = (e.t - ruido(i, 5) * 55) / 34;
    if (k < 0 || k > 1) continue;
    x = e.T.x + (ruido(i, 6) - .5) * 460 * k;
    y = e.suelo - 40 - Math.sin(k * Math.PI) * (180 + ruido(i, 7) * 200);
    U.circulo(ctx, x - 6, y + 2, 8, '#fff3cf');
    U.circulo(ctx, x + 6, y + 1, 9, '#ffe49a');
    U.circulo(ctx, x, y - 6, 8, '#fffaf0');
  }
  /* onda gigante desde la boca del megáfono dibujado (Kevin lo apunta en fin - 2) */
  var onda = (e.t - e.fin + 2) / 14;
  if (onda > 0) {
    var bx = e.A.x + e.dir * 179, by = e.A.y - 182;
    var dist = Math.abs(e.T.x - bx), centro = e.dir > 0 ? 0 : Math.PI;
    ctx.lineCap = 'round';
    for (i = 0; i < 6; i++) {
      k = onda * 1.5 - i * .1;
      if (k <= 0 || k > 1.4) continue;
      var R = 20 + k * Math.max(220, dist + 90);
      ctx.globalAlpha = e.alfa * Math.min(1, 1.4 - k);
      ctx.strokeStyle = i % 2 ? AMBAR : ROJO; ctx.lineWidth = 10 + k * 16;
      ctx.beginPath(); ctx.arc(bx, by, R, centro - .66, centro + .66); ctx.stroke();
    }
  }
  if (e.t >= e.fin) {
    k = U.lim((e.t - e.fin) / 5);
    ctx.globalAlpha = e.alfa;
    U.escribir(ctx, '¿FIN?', Math.max(200, Math.min(760, e.T.x)), Math.max(160, e.T.y - 190), 96 - k * 30, '#fff6dc', 'center', 400);
  }
}

BL.super.registrarArte('merlin', { fondo: fondoMerlin, frente: frenteMerlin, sonido: 'contra' });
BL.super.registrarArte('kevin', { fondo: fondoKevin, frente: frenteKevin, sonido: 'notificacion' });
})();
