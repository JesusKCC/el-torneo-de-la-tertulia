/* PODERES DE LOS PITUCOS MARRONES: especiales (teoria, ladrido, rasta) y arte de sus súper. Ver DISENO_PITUCOS.md §2 y §3. */
(function () {
'use strict';
var BL = window.BL = window.BL || {};
var E = BL.especiales;

var TAU = Math.PI * 2;
var ORO = '#ffcf5a', AMBAR = '#e8b64c', TINTA = '#120d1f';

function fx() { return BL.efectos; }
function suelo() { return BL.datos.SUELO; }
function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
function ruido(i, k) { var v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); }
function toca(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function circ(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill();
}
/* claqueta centrada en (x, y); abre = ángulo de la tapa */
function claqueta(ctx, x, y, w, abre) {
  var h = w * .68, i;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#1b1a22'; ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = 3;
  ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = '#f4f0e6';
  ctx.fillRect(-w * .4, -h * .1, w * .8, 3); ctx.fillRect(-w * .4, h * .18, w * .55, 3);
  ctx.translate(-w / 2, -h / 2); ctx.rotate(-abre);
  ctx.fillStyle = '#1b1a22'; ctx.fillRect(0, -h * .24, w, h * .24);
  ctx.fillStyle = '#f4f0e6';
  for (i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(w * (i * .25 + .02), -h * .24); ctx.lineTo(w * (i * .25 + .14), -h * .24);
    ctx.lineTo(w * (i * .25 + .22), 0); ctx.lineTo(w * (i * .25 + .10), 0);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

/* ================= CINESMERO: TEORÍA CONFIRMADA ================= */
var ROTULO = { ataca: 'ATACA', salta: 'SALTA', retrocede: 'RETROCEDE' };
var ACCION = { ataque: 1, ataqueAire: 1, agarre: 1, especial: 1 };

function icono(ctx, pred, x, y, dir) {
  ctx.save();
  ctx.fillStyle = TINTA; ctx.strokeStyle = TINTA; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (pred === 'ataca') { /* puño */
    ctx.fillRect(x - 13, y - 9, 24, 20);
    for (var i = 0; i < 4; i++) circ(ctx, x - 10 + i * 6.5, y - 10, 4.5, TINTA);
    ctx.fillRect(x + 7, y - 2, 9, 9);
  } else {
    if (pred === 'salta') { ctx.translate(x, y); }
    else { ctx.translate(x, y); ctx.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2); } /* hacia atrás del rival */
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(15, 0); ctx.lineTo(5, 0); ctx.lineTo(5, 15);
    ctx.lineTo(-5, 15); ctx.lineTo(-5, 0); ctx.lineTo(-15, 0); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function crearCartel(l, c, prediccion) {
  var q = l.p.especial.params, rival = c.rivalDe(l);
  c.entidades.push({
    tipo: 'teoria', prediccion: prediccion, unica: true, trampa: true, duenio: l, estalla: 0,
    x: rival.x, y: suelo() - q.alto / 2, vx: 0, vy: 0, w: q.ancho, h: q.alto, t: 0, andado: 0,
    base: rival.cambios, caer: 0, muerta: false, golpe: null, pegado: false,
    cumple: function (v) {
      if (v.cambios <= this.base) return false; // solo lo iniciado después de colgar el cartel
      if (prediccion === 'ataca') return !!ACCION[v.estado];
      if (prediccion === 'salta') return v.estado === 'presalto';
      if (v.estado === 'retroceder') this.andado++;
      return this.andado >= q.retrocesoF;
    },
    actualizar: function (cb) {
      var v = cb.rivalDe(this.duenio);
      this.t++;
      if (!this.estalla) {
        this.x = v.x;
        if (this.cumple(v)) {
          this.estalla = 1; this.caer = 0;
          fx().texto(v.x, suelo() - 290, '¡TEORÍA!', ORO, 28);
          fx().sfx('tic', v.x, cb.camX);
        } else if (this.t >= q.dura) this.muerta = true;
        return;
      }
      this.caer++;
      if (this.caer <= q.aviso) {
        this.x = v.x;
        if (this.caer === q.aviso) {
          var g = { danio: prediccion === 'retrocede' ? q.danioRetrocede : q.danio, hitstun: q.hitstun,
            blockstun: q.blockstun, empuje: q.empuje, altura: 'medio', especial: true, fuerte: true,
            esProyectil: true, imbloqueable: prediccion === 'retrocede' };
          if (!this.pegado) this.golpe = g;
          fx().sfx('impacto_fuerte', this.x, cb.camX);
          fx().polvo(this.x, suelo());
          fx().temblor(4);
        }
        return;
      }
      if (this.caer > q.aviso + 5) this.golpe = null;
      if (this.caer > q.aviso + 18) this.muerta = true;
    },
    alGolpear: function () { this.golpe = null; this.pegado = true; },
    dibujar: function (ctx, cb) {
      var v = cb.rivalDe(this.duenio), x = this.x - cb.camX;
      ctx.save();
      if (!this.estalla) {
        var y = Math.max(92, v.y - v.p.alturaPx - 34) + Math.sin(this.t / 8) * 3;
        var queda = 1 - this.t / q.dura;
        ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x, y - 56); ctx.lineTo(x, y - 30); ctx.stroke();
        ctx.fillStyle = '#fff6dc'; ctx.fillRect(x - 50, y - 30, 100, 62);
        ctx.strokeStyle = ORO; ctx.lineWidth = 4; ctx.strokeRect(x - 50, y - 30, 100, 62);
        icono(ctx, this.prediccion, x, y - 6, v.mira);
        fx().escribir(ctx, ROTULO[this.prediccion], x, y + 20, 15, ORO, 'center', 92);
        ctx.fillStyle = ORO; ctx.fillRect(x - 50, y + 36, 100 * queda, 4);
      } else {
        var k = lim(this.caer / q.aviso), alto = suelo() - 90;
        ctx.globalAlpha = .35; ctx.fillStyle = ORO;
        ctx.fillRect(x - q.ancho / 2, suelo() - 4, q.ancho, 6);
        ctx.globalAlpha = this.caer > q.aviso + 8 ? 1 - lim((this.caer - q.aviso - 8) / 10) : 1;
        claqueta(ctx, x, -60 + (alto + 60) * k * k, 96, this.caer < q.aviso ? .6 : 0);
      }
      ctx.restore();
    }
  });
}

E.teoria = {
  iniciar: function (l, c) { l.esp.pose = 'prep'; fx().sfx('carga', l.x, c.camX); },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) {
      var adelante = l.mira > 0 ? ent.der : ent.izq;
      l.esp.pose = 'suelta';
      fx().sfx('tic', l.x, c.camX);
      crearCartel(l, c, ent.aba ? 'retrocede' : adelante ? 'salta' : 'ataca');
    }
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    if (l.f > q.P + q.R) l.liberar(rival, c);
  }
};

/* ================= PORRO QUE LADRA: LADRIDO A COMPÁS ================= */
E.ladrido = {
  iniciar: function (l) { l.esp.pose = 'prep'; l.esp.n = 1; l.esp.t0 = 1; l.esp.roto = false; },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params, s = l.esp;
    l.golpeActivo = null;
    var k = l.f - s.t0;
    if (ent.pulsado.especial && !s.roto && s.n < q.max) {
      l.buffer.especial = 0;
      if (k >= q.ventanaDesde && k <= q.ventanaHasta) {
        s.n++; s.t0 = l.f; k = 0;
        l.yaImpacto = false;
      } else {
        s.roto = true;
        fx().texto(l.x, l.y - 265, '¡FUERA DE COMPÁS!', '#ff8a7a', 24);
        fx().sfx('sin_energia', l.x, c.camX);
      }
    }
    var alcance = q.alcances[s.n - 1];
    if (k === q.P) {
      fx().sfx('contra', l.x, c.camX);
      fx().texto(l.x + l.mira * 80, l.y - 235, s.n === q.max ? '¡¡GUAU!!' : '¡GUAU!', AMBAR, 24 + s.n * 6);
      if (s.n === q.max) fx().temblor(4);
    }
    if (k >= q.P && k < q.P + q.A && !l.yaImpacto) {
      var x1 = l.x + l.mira * alcance;
      l.golpeActivo = {
        caja: { x: Math.min(l.x, x1), y: suelo() - q.yMax, w: alcance, h: q.yMax - q.yMin },
        golpe: { danio: q.danios[s.n - 1], hitstun: q.hitstun, blockstun: q.blockstun, empuje: q.empuje, altura: 'medio',
          especial: true, fuerte: true, lejano: true, derriba: s.n === q.max }
      };
    }
    s.pose = k < q.P ? 'prep' : k < q.P + q.A + 8 ? 'suelta' : 'recupera';
    if (k >= q.P + q.A + q.R) l.liberar(rival, c);
  },
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params, s = l.esp, k = l.f - s.t0;
    var alcance = q.alcances[s.n - 1], x = l.x - c.camX, y = l.y - l.p.alturaPx * .76, i;
    var dir = l.mira > 0 ? 0 : Math.PI;
    ctx.save();
    ctx.lineCap = 'round';
    if (k >= q.P && k <= q.P + q.A + 6) {
      var sale = lim((k - q.P + 2) / q.A), alfa = k <= q.P + q.A ? 1 : 1 - (k - q.P - q.A) / 7;
      for (i = 0; i < 3; i++) {
        var R = alcance * sale - i * 34;
        if (R <= 30) continue;
        ctx.globalAlpha = alfa * (1 - i * .25);
        ctx.strokeStyle = i ? '#fff6dc' : AMBAR; ctx.lineWidth = 9 - i * 2;
        var a = Math.min(.75, 70 / R);
        ctx.beginPath(); ctx.arc(x, (l.y - (q.yMin + q.yMax) / 2), R, dir - a, dir + a); ctx.stroke();
      }
    }
    /* medidor de compás: se pulsa cuando el punto entra en la zona */
    ctx.globalAlpha = 1;
    if (!s.roto && s.n < q.max) {
      var w = 70, total = q.ventanaHasta + 6, x0 = x - w / 2, yy = y - 92;
      ctx.fillStyle = TINTA; ctx.fillRect(x0 - 2, yy - 2, w + 4, 10);
      ctx.fillStyle = '#3ee6e0'; ctx.fillRect(x0 + w * q.ventanaDesde / total, yy, w * (q.ventanaHasta - q.ventanaDesde + 1) / total, 6);
      circ(ctx, x0 + w * lim(k / total), yy + 3, 5, '#fff');
    }
    ctx.restore();
  }
};

/* ================= THE STONERS LAWYER: MODO RASTA ================= */
function crearNube(l, c) {
  var q = l.p.especial.params;
  c.entidades.push({
    tipo: 'humo', unica: true, trampa: true, duenio: l, estalla: 0,
    x: l.x + l.mira * q.nace, y: suelo() - q.alto / 2, vx: l.mira * q.vel, vy: 0, w: q.ancho, h: q.alto,
    t: 0, espera: 0, tics: 0, muerta: false, golpe: null,
    actualizar: function (cb) {
      this.t++;
      this.x += this.vx;
      if (this.t >= q.dura) { this.muerta = true; this.golpe = null; return; }
      var v = cb.rivalDe(this.duenio);
      if (toca({ x: this.x - this.w / 2, y: this.y - this.h / 2, w: this.w, h: this.h }, v.cajaDanio())) v.sinSalto = true;
      if (this.espera > 0) this.espera--;
      this.golpe = !this.espera && this.tics < q.maxTics ? {
        danio: q.danio, hitstun: q.hitstun, blockstun: q.blockstun, empuje: q.empuje, altura: 'medio',
        especial: true, fuerte: false, esProyectil: true, sinEscala: true
      } : null;
    },
    alGolpear: function (victima, res) {
      this.golpe = null;
      if (res === 'contra') { this.muerta = true; return; }
      this.tics++; this.espera = q.cada;
    },
    dibujar: function (ctx, cb) {
      var x = this.x - cb.camX, i;
      var crece = lim(.25 + this.t / 16), se = lim((q.dura - this.t) / 18);
      ctx.save();
      for (i = 0; i < 34; i++) {
        var px = (ruido(i, 1) - .5) * (q.ancho - 70) + Math.sin(this.t / 14 + i) * 8;
        var py = (ruido(i, 2) - .5) * (q.alto - 64) + Math.cos(this.t / 17 + i * 2) * 6;
        ctx.globalAlpha = .34 * se;
        circ(ctx, x + px * crece, this.y + py * crece, (30 + ruido(i, 3) * 26) * crece, i % 3 ? '#c9c5cf' : '#e9e6ee');
      }
      ctx.restore();
    }
  });
}

E.rasta = {
  iniciar: function (l, c) { l.esp.pose = 'prep'; fx().sfx('carga', l.x, c.camX); },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) {
      l.esp.pose = 'suelta';
      fx().sfx('trampa', l.x, c.camX);
      crearNube(l, c);
    }
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    if (l.f > q.P + q.R) l.liberar(rival, c);
  }
};

/* ================= ARTE DE LOS SÚPER ================= */
if (!BL.super || !BL.super.registrarArte) return;
var U = BL.super.util;

/* ---------- CINESMERO: EL BARBAS LO CONFIRMA ---------- */
function fondoCine(ctx, e) {
  var i;
  U.cielo(ctx, e.s, ['#0b0a12', '#22150f', '#3a1d22'], .94 * e.alfa);
  /* pizarra de hilos rojos */
  ctx.globalAlpha = .75 * e.alfa;
  ctx.fillStyle = '#6b4a2c'; ctx.fillRect(250, 66, 460, 250);
  ctx.strokeStyle = '#2d1c10'; ctx.lineWidth = 8; ctx.strokeRect(250, 66, 460, 250);
  ctx.strokeStyle = '#d8232a'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (i = 0; i < 9; i++) {
    var x = 285 + U.azar(i, 1) * 390, y = 95 + U.azar(i, 2) * 190;
    if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  for (i = 0; i < 9; i++) {
    x = 285 + U.azar(i, 1) * 390; y = 95 + U.azar(i, 2) * 190;
    ctx.fillStyle = '#efe6c8'; ctx.fillRect(x - 17, y - 13, 34, 26);
    U.circulo(ctx, x, y - 13, 4, '#d8232a');
  }
  /* haz del proyector */
  var px = e.dir > 0 ? 20 : U.W - 20;
  ctx.globalAlpha = (.15 + .02 * Math.sin(e.t / 5)) * e.alfa;
  U.poli(ctx, [px, 34, e.T.x + e.dir * 180, 30, e.T.x + e.dir * 180, e.suelo, e.T.x - e.dir * 180, e.suelo], '#fff3cf');
  ctx.globalAlpha = e.alfa;
  for (i = 0; i < 16; i++) U.circulo(ctx, i * 64 + 14, 528, 32, '#060408');
}

/* siluetas de los fotogramas, en una ventana de 56×44 centrada en (0,0) */
var FOTOGRAMAS = [
  function tren(ctx) { ctx.fillRect(-24, -8, 30, 18); ctx.fillRect(6, -18, 16, 28); ctx.fillRect(-20, -18, 8, 10);
    U.circulo(ctx, -15, 13, 5, ctx.fillStyle); U.circulo(ctx, 0, 13, 5, ctx.fillStyle); U.circulo(ctx, 15, 13, 5, ctx.fillStyle); },
  function isla(ctx) { U.poli(ctx, [-26, 16, -8, 4, 12, 5, 26, 16], ctx.fillStyle); ctx.fillRect(0, -10, 4, 16);
    U.poli(ctx, [2, -10, -18, -8, -6, -18], ctx.fillStyle); U.poli(ctx, [2, -10, 22, -6, 12, -19], ctx.fillStyle); },
  function robot(ctx) { ctx.fillRect(-10, -12, 20, 16); ctx.fillRect(-14, 6, 28, 13); ctx.fillRect(-2, -20, 4, 8);
    U.circulo(ctx, -4, -5, 3, '#efe6c8'); U.circulo(ctx, 5, -5, 3, '#efe6c8'); },
  function luna(ctx) { var f = ctx.fillStyle; U.circulo(ctx, -2, 0, 17, f); U.circulo(ctx, 7, -6, 15, '#efe6c8'); ctx.fillStyle = f; },
  function puerta(ctx) { ctx.fillRect(-13, -19, 26, 38); U.circulo(ctx, 7, 2, 2.5, '#efe6c8'); },
  function sombrero(ctx) { ctx.fillRect(-24, 6, 48, 6); U.poli(ctx, [-13, 6, -10, -13, 0, -8, 10, -13, 13, 6], ctx.fillStyle); },
  function duda(ctx) { U.escribir(ctx, '?', 0, 0, 38, '#2b1a22'); }
];
function hueco(e, i) {
  var a = -Math.PI / 2 + (i - 3) * .72;
  return { x: Math.max(60, Math.min(U.W - 60, e.T.x + Math.cos(a) * 190)),
    y: Math.max(160, Math.min(e.suelo - 40, e.T.y + Math.sin(a) * 150 + 20)) };
}

function frenteCine(ctx, e) {
  var Q = BL.datos.super, i, puestos = [];
  for (i = 0; i < Q.golpes.length; i++) if (e.t >= Q.golpes[i] - 4) puestos.push(i);
  ctx.globalAlpha = e.alfa;
  ctx.strokeStyle = '#d8232a'; ctx.lineWidth = 3;
  ctx.beginPath();
  puestos.forEach(function (n, j) { var p = hueco(e, n); if (j) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
  ctx.stroke();
  puestos.forEach(function (n) {
    var p = hueco(e, n), k = U.lim((e.t - Q.golpes[n] + 4) / 4);
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate((U.azar(n, 4) - .5) * .35); ctx.scale(2 - k, 2 - k);
    ctx.fillStyle = '#16121c'; ctx.fillRect(-36, -30, 72, 60);
    ctx.fillStyle = '#efe6c8'; ctx.fillRect(-29, -23, 58, 46);
    ctx.fillStyle = '#2b1a22'; FOTOGRAMAS[n](ctx);
    U.circulo(ctx, 0, -28, 5, '#d8232a');
    ctx.restore();
  });
  if (e.t >= e.fin - 12) {
    var k = U.lim((e.t - e.fin + 12) / 12);
    claqueta(ctx, e.T.x, -150 + (e.T.y + 150) * k * k, 230, .6 * (1 - U.lim((e.t - e.fin + 2) / 3)));
  }
  if (e.t >= e.fin) {
    var z = 2 - U.lim((e.t - e.fin) / 5);
    ctx.save();
    ctx.translate(Math.max(190, Math.min(770, e.T.x)), Math.max(150, e.T.y - 150)); ctx.rotate(-.14); ctx.scale(z, z);
    ctx.fillStyle = '#fff4e6'; ctx.fillRect(-160, -34, 320, 68);
    ctx.strokeStyle = '#d00000'; ctx.lineWidth = 7; ctx.strokeRect(-160, -34, 320, 68);
    U.escribir(ctx, '¡CONFIRMADO!', 0, 0, 40, '#d00000', 'center', 300);
    ctx.restore();
  }
}

/* ---------- PORRO QUE LADRA: SEPARA TURNO ---------- */
function fondoTurno(ctx, e) {
  var i;
  U.cielo(ctx, e.s, ['#0c0814', '#2b1633', '#5a3312'], .94 * e.alfa);
  ctx.globalAlpha = .2 * e.alfa;
  for (i = 0; i < 5; i++) {
    var x = 90 + i * 195, m = Math.sin(e.t / 18 + i * 1.8) * 130;
    U.poli(ctx, [x - 10, -10, x + 10, -10, x + m + 80, e.suelo, x + m - 80, e.suelo], AMBAR);
  }
  ctx.globalAlpha = e.alfa;
  for (i = 0; i < 5; i++) U.circulo(ctx, 90 + i * 195, 4, 16, '#ffe7a8');
  /* público en silueta */
  for (i = 0; i < 18; i++) {
    var y = 518 + Math.abs(Math.sin(e.t / 7 + i * 1.9)) * -12;
    U.circulo(ctx, i * 56 + 8, y, 22, '#08050c');
    ctx.fillStyle = '#08050c'; ctx.fillRect(i * 56 - 18, y + 16, 52, 40);
  }
}

function boleto(ctx, x, y, n, giro) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(giro);
  ctx.fillStyle = '#fff1c9'; ctx.fillRect(-30, -20, 60, 40);
  ctx.strokeStyle = '#b3541e'; ctx.lineWidth = 3; ctx.strokeRect(-30, -20, 60, 40);
  U.escribir(ctx, String(n), 0, 2, 28, '#b3202e');
  ctx.restore();
}

function frenteTurno(ctx, e) {
  var Q = BL.datos.super, i;
  var mx = Math.max(70, Math.min(U.W - 70, e.A.x - e.dir * 120)), my = e.suelo - 150;
  ctx.globalAlpha = e.alfa;
  /* máquina de turnos */
  ctx.fillStyle = '#c8303a'; ctx.fillRect(mx - 36, my, 72, 74);
  ctx.strokeStyle = TINTA; ctx.lineWidth = 4; ctx.strokeRect(mx - 36, my, 72, 74);
  ctx.fillStyle = '#8c8f98'; ctx.fillRect(mx - 7, my + 74, 14, e.suelo - my - 74);
  ctx.fillStyle = TINTA; ctx.fillRect(mx - 24, my + 12, 48, 26);
  var n = 0;
  for (i = 0; i < Q.golpes.length; i++) if (e.t >= Q.golpes[i] - 10) n = i + 1;
  U.escribir(ctx, String(Math.max(1, n)), mx, my + 26, 22, '#ff5a4d');
  U.escribir(ctx, 'TURNO', mx, my + 56, 14, '#fff');
  /* boletos 1-7, cada uno llega con su golpe */
  for (i = 0; i < Q.golpes.length; i++) {
    var k = (e.t - Q.golpes[i] + 10) / 10;
    if (k < 0 || k > 2.2) continue;
    var tx = e.T.x, ty = e.T.y + (i % 3 - 1) * 45, x, y;
    if (k <= 1) { x = U.mezcla(mx, tx, k); y = U.mezcla(my, ty, k) - Math.sin(k * Math.PI) * 90; }
    else { x = tx + e.dir * (k - 1) * 110 * (i % 2 ? 1 : .5); y = ty - (k - 1) * 100 + (k - 1) * (k - 1) * 90; }
    ctx.globalAlpha = e.alfa * U.lim((2.2 - k) * 2);
    boleto(ctx, x, y, i + 1, k * 4 + i);
  }
  ctx.globalAlpha = e.alfa;
  for (i = 0; i < 12; i++) {
    var s = ((e.t * (1 + U.azar(i, 1)) + i * 17) % 60) / 60;
    ctx.globalAlpha = e.alfa * (1 - s);
    U.escribir(ctx, i % 2 ? '♪' : '♫', e.A.x + e.dir * (40 + s * 220), e.A.y - 190 + Math.sin(i * 2 + e.t / 8) * 45 - s * 60,
      24 + (i % 3) * 8, i % 2 ? AMBAR : '#fff6dc');
  }
  /* marciano de guayaba gigante */
  var cae = U.lim((e.t - e.fin + 18) / 18);
  if (cae > 0) {
    var cx = e.T.x, cy = U.mezcla(-210, e.T.y - 10, cae * cae);
    ctx.globalAlpha = e.alfa;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(.12 * Math.sin(e.t / 4) * (1 - cae));
    U.poli(ctx, [-52, -90, 52, -90, 58, 70, 30, 112, -30, 112, -58, 70], '#ff7f9f', '#fff', 6);
    U.poli(ctx, [-52, -90, 52, -90, 14, -112, 26, -132, -26, -132, -14, -112], '#ffd3de', '#fff', 4);
    ctx.fillStyle = '#c94a6e'; ctx.fillRect(-18, -116, 36, 8);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(-36, -70, 13, 120);
    U.circulo(ctx, 12, -20, 5, '#d0526f'); U.circulo(ctx, 26, 30, 4, '#d0526f'); U.circulo(ctx, -4, 62, 5, '#d0526f');
    ctx.restore();
  }
  if (e.t >= e.fin) {
    ctx.globalAlpha = e.alfa;
    U.escribir(ctx, '¡SU TURNO!', Math.max(200, Math.min(760, e.T.x)), Math.max(150, e.T.y - 190),
      70 - U.lim((e.t - e.fin) / 5) * 16, '#ffd23f', 'center', 420);
  }
}

/* ---------- THE STONERS LAWYER: RELAXO-O-VISION (capa a pantalla completa) ---------- */
var LETRAS = 'RELAXO-O-VISION';
var COLORES = ['#ff4d6d', '#ff9f1c', '#ffd60a', '#06d6a0', '#4cc9f0', '#7b8cff', '#c77dff'];

function cineRelaxo(ctx, e) {
  var Q = BL.datos.super, i;
  var alfa = 1 - U.lim((e.t - (e.fin + 4)) / 6); // la imagen vuelve poco después del octavo golpe
  if (alfa <= 0) return;
  ctx.globalAlpha = alfa;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, U.W, U.H);
  /* cada golpe sacude un poco el rótulo */
  var golpeT = 99;
  for (i = 0; i < Q.golpes.length; i++) if (e.t >= Q.golpes[i]) golpeT = e.t - Q.golpes[i];
  if (e.t >= e.fin) golpeT = e.t - e.fin;
  var sacude = !BL.efectos.reducido() && golpeT < 5 ? (5 - golpeT) * (e.t >= e.fin ? 2 : 1) : 0;
  ctx.font = 'bold 82px "Arial Rounded MT Bold", "Varela Round", "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (i = 0; i < LETRAS.length; i++) {
    var x = U.W / 2 + (i - (LETRAS.length - 1) / 2) * 58;
    var y = 250 + Math.sin(e.t / 9 + i * .7) * 9 + (i % 2 ? sacude : -sacude);
    ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.strokeText(LETRAS.charAt(i), x, y);
    ctx.fillStyle = COLORES[i % 7]; ctx.fillText(LETRAS.charAt(i), x, y);
  }
  /* globitos apagados, uno por golpe */
  for (i = 0; i < Q.golpes.length; i++) {
    var d = e.t - Q.golpes[i];
    if (d < 0 || d > 9) continue;
    ctx.globalAlpha = .38 * alfa * (1 - d / 12);
    U.escribir(ctx, i % 2 ? '¡ZAS!' : '¡PUM!', 130 + U.azar(i, 3) * 700, i % 2 ? 400 + U.azar(i, 4) * 60 : 90 + U.azar(i, 4) * 50,
      34, '#b9b4c8');
  }
  if (e.t >= e.fin && e.t < e.fin + 10) {
    ctx.globalAlpha = .55 * alfa;
    U.escribir(ctx, '¡PUUUM!', U.W / 2, 420, 62, '#d8d2e8');
  }
}

BL.super.registrarArte('cinesmero', { fondo: fondoCine, frente: frenteCine, sonido: 'contra' });
BL.super.registrarArte('porro', { fondo: fondoTurno, frente: frenteTurno, sonido: 'notificacion' });
BL.super.registrarArte('abogado', { cine: cineRelaxo, sonido: 'impacto', alSuelo: true });
})();
