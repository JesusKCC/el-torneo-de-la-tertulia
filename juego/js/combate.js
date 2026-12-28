(function () {
'use strict';
var BL = window.BL = window.BL || {};

var T_INTRO = 90, T_FIN = 150, T_ROUND = 99 * 60;

function toca(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }

/* opts: {sede, modo:'arcade'|'versus'|'entrenamiento'|'demo', nivel:{nombre,mult}} */
function Combate(id1, id2, opts) {
  opts = opts || {};
  this.modo = opts.modo || 'versus';
  this.nivel = opts.nivel || { nombre: 'normal', mult: 1 };
  this.sede = opts.sede || BL.datos.personajes[id2].sede;
  this.l = [new BL.Luchador(id1, 1), new BL.Luchador(id2, 2)];
  if (id1 === id2) this.l[1].tinte = this.l[1].p.color2;
  this.cpu = this.modo === 'demo' ? [true, true] : this.modo === 'arcade' ? [false, true] : [false, false];
  this.victorias = [0, 0];
  this.round = 0;
  this.decisivo = false;
  this.ganador = -1;
  this.terminado = false;
  this.t = 0;
  this.registroEspeciales = {};
  this.registroSupers = {};
  BL.combateActual = this;
  this.nuevoRound();
}

Combate.prototype.nuevoRound = function () {
  this.round++;
  this.l.forEach(function (l) { l.reiniciar(); l.ia = null; });
  this.entidades = [];
  this.sup = null;
  this.tiempo = T_ROUND;
  this.fase = 'intro';
  this.faseT = 0;
  this.hitstop = 0;
  this.mensaje = '';
  this.camX = (BL.datos.MUNDO - BL.datos.ANCHO) / 2;
  BL.efectos.limpiar();
  BL.efectos.sfx('round');
};

Combate.prototype.rivalDe = function (l) { return l === this.l[0] ? this.l[1] : this.l[0]; };
Combate.prototype.pausaGolpe = function (n) { this.hitstop = Math.max(this.hitstop, n); };
Combate.prototype.romperTrampa = function (l) {
  this.entidades.forEach(function (e) { if (e.duenio === l && e.trampa && !e.estalla) e.muerta = true; });
};

var VACIA = { pulsado: {}, soltado: {} };

Combate.prototype.entradaDe = function (i) {
  var jug = i + 1;
  if (BL.entrada.hayVirtual(jug)) return BL.entrada.leer(jug);
  if (this.modo === 'entrenamiento' && i === 1) return VACIA;
  if (this.cpu[i]) return BL.ia.decidir(this.l[i], this.l[1 - i], this, this.nivel);
  return BL.entrada.leer(jug);
};

Combate.prototype.paso = function () {
  var self = this, l = this.l;
  this.t++;
  BL.combateActual = this;

  if (this.fase === 'intro') {
    this.faseT++;
    if (this.faseT === 55) BL.efectos.sfx('pelea');
    l.forEach(function (p) { p.f++; });
    if (this.faseT >= T_INTRO) { this.fase = 'pelea'; this.faseT = 0; l.forEach(function (p) { p.cambiarEstado('quieto'); }); }
    this.camara();
    BL.efectos.actualizar();
    return;
  }

  var ent = this.fase === 'pelea' ? [this.entradaDe(0), this.entradaDe(1)] : [VACIA, VACIA];
  l[0].registrar(ent[0]); l[1].registrar(ent[1]);
  l.forEach(function (p) { if (p.destello > 0) p.destello--; }); // también corre durante el hitstop

  /* congelación del súper: nada se mueve y el reloj no corre */
  if (this.sup && this.sup.cong > 0) {
    this.sup.cong--;
    l.forEach(function (p) { for (var k in p.buffer) if (k === 'golpe' || k === 'patada' || k === 'especial' || k === 'arr') p.buffer[k] = 0; }); // nada queda guardado
    BL.efectos.actualizar();
    return;
  }

  if (this.hitstop > 0) {
    this.hitstop--;
    l[0].hitstopActivo = l[1].hitstopActivo = this.hitstop > 0;
    BL.efectos.actualizar();
    return;
  }
  l[0].hitstopActivo = l[1].hitstopActivo = false;

  /* estados y movimiento */
  l[0].actualizar(ent[0], l[1], this);
  l[1].actualizar(ent[1], l[0], this);
  this.cuerpos();

  this.entidades.forEach(function (e) { if (!e.muerta) e.actualizar(self); });

  if (this.sup && this.sup.cong <= 0) BL.super.avanzar(this);
  if (BL.jefes) BL.jefes.paso(this);
  if (this.fase === 'pelea') this.impactos();
  this.entidades = this.entidades.filter(function (e) { return !e.muerta; });

  l.forEach(function (p) {
    if (p.vidaRastro > p.vida && p.estado !== 'golpeado') p.vidaRastro = Math.max(p.vida, p.vidaRastro - p.p.vida * .008);
    if (p.vidaRastro < p.vida) p.vidaRastro = p.vida;
    p.rastro.push({ x: p.x, y: p.y });
    if (p.rastro.length > 12) p.rastro.shift();
  });

  if (this.modo === 'entrenamiento') {
    l.forEach(function (p) {
      if (p.libre()) p.vida = p.p.vida;
      if (p.vida <= 0) p.vida = 1;
      if (p.estado !== 'especial' && p.estado !== 'super') p.energia = 100;
    });
  }

  this.camara();
  BL.efectos.actualizar();
  this.reglas();
};

/* solapes de cuerpo, límites del mundo y separación máxima */
Combate.prototype.cuerpos = function () {
  var a = this.l[0], b = this.l[1], MIN = 40, MAX = BL.datos.MUNDO - 40;
  a.x = limitar(a.x, MIN, MAX); b.x = limitar(b.x, MIN, MAX);
  var dx = b.x - a.x, sol = 70 - Math.abs(dx);
  if (sol > 0 && Math.abs(a.y - b.y) <= 120) {
    var s = dx > 0 ? 1 : dx < 0 ? -1 : (a.mira > 0 ? 1 : -1);
    a.x -= s * sol / 2; b.x += s * sol / 2;
    if (a.x < MIN) { b.x += MIN - a.x; a.x = MIN; }
    if (a.x > MAX) { b.x -= a.x - MAX; a.x = MAX; }
    if (b.x < MIN) { a.x += MIN - b.x; b.x = MIN; }
    if (b.x > MAX) { a.x -= b.x - MAX; b.x = MAX; }
  }
  var sep = Math.abs(b.x - a.x) - BL.datos.SEP_MAX;
  if (sep > 0) {
    var q = b.x > a.x ? 1 : -1;
    a.x += q * sep / 2; b.x -= q * sep / 2;
  }
};

Combate.prototype.camara = function () {
  this.camX = limitar((this.l[0].x + this.l[1].x) / 2 - BL.datos.ANCHO / 2, 0, BL.datos.MUNDO - BL.datos.ANCHO);
  this.l[0].camX = this.l[1].camX = this.camX;
};

/* reunir todos los impactos y aplicarlos a la vez */
Combate.prototype.impactos = function () {
  var self = this, lista = [];
  var cajas = [this.l[0].cajaActiva(), this.l[1].cajaActiva()];

  /* los ataques activos rompen el globo del rival */
  this.entidades.forEach(function (e) {
    if (!e.rompible || e.muerta) return;
    var i = e.duenio === self.l[0] ? 1 : 0, c = cajas[i];
    if (c && toca(c.caja, { x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h })) {
      e.muerta = true;
      BL.efectos.chispa(e.x, e.y, '#ff9a9a');
      BL.efectos.texto(e.x, e.y - 30, '¡POP!', '#fff', 22);
      BL.efectos.sfx('impacto', e.x, self.camX);
    }
  });

  cajas.forEach(function (c, i) {
    var at = self.l[i], v = self.l[1 - i];
    if (!c || (c.normal && at.yaImpacto) || at.estado === 'agarrando') return;
    if (toca(c.caja, v.cajaDanio())) lista.push({ at: at, v: v, golpe: c.golpe, caja: c.caja, mele: true });
  });
  /* agarre normal: distancia entre centros */
  this.l.forEach(function (at, i) {
    var v = self.l[1 - i], a = BL.datos.ataques.agarre;
    if (at.estado !== 'agarre' || at.yaImpacto || at.f <= a.P || at.f > a.P + a.A) return;
    if (Math.abs(v.x - at.x) <= a.alcance && (v.x - at.x) * at.mira >= 0 && !v.enAire())
      lista.push({ at: at, v: v, golpe: { esAgarre: true, presa: true, danio: a.danio }, mele: true });
  });
  this.entidades.forEach(function (e) {
    if (!e.golpe || e.muerta) return;
    var v = self.rivalDe(e.duenio);
    if (toca({ x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h }, v.cajaDanio()))
      lista.push({ at: e.duenio, v: v, golpe: e.golpe, ent: e });
  });

  /* golpes antes que agarres: un agarre golpeado se cancela */
  lista.sort(function (a, b) { return (a.golpe.esAgarre ? 1 : 0) - (b.golpe.esAgarre ? 1 : 0); });
  lista.forEach(function (im) { self.aplicar(im); });
};

Combate.prototype.aplicar = function (im) {
  var at = im.at, v = im.v, g = im.golpe, ef = BL.efectos;
  if (im.mele && g.esAgarre && (at.estado === 'golpeado' || at.estado === 'derribado' || at.estado === 'agarrado')) return;
  if (g.presa) {
    if (v.evaluar(g) !== 'golpe' || v.estado === 'agarre' && at.lado === 2 && v.yaImpacto) return;
    at.cambiarEstado('agarrando'); at.ataque = 'agarre'; at.yaImpacto = true; at.presa = v;
    v.cambiarEstado('agarrado'); v.lanzado = false; v.empujeX = 0; v.vx = 0; v.agachado = false;
    return;
  }
  var r = v.recibir(g, at, this);
  if (r === 'nada') return;
  if (im.mele) { at.yaImpacto = true; at.impactoF = at.f; }
  var x = (at.x + v.x) / 2, y = im.ent ? im.ent.y : im.caja.y + im.caja.h / 2;
  if (!im.mele || Math.abs(at.x - v.x) > 180) x = v.x - (v.x > at.x ? 30 : -30);
  if (im.mele && !g.lazo && !g.lejano && (at.estado === 'ataque' || at.estado === 'ataqueAire')) {
    var tip = BL.animador.punta(at);
    x = tip.x; y = tip.y;
  }
  if (im.ent && im.ent.alGolpear) im.ent.alGolpear(v, r, this);
  if (im.mele && g.lazo) BL.especiales.lazo.alGolpear(at, v, r);
  if (r === 'contra') {
    BL.especiales.exorcismo.contra(v, at, g, this);
    this.pausaGolpe(12);
    return;
  }
  if (r === 'bloqueo') {
    ef.chispa(x, y, '#9be7ff');
    ef.sfx('bloqueo', x, this.camX);
    this.pausaGolpe(g.especial ? 12 : g.fuerte ? 9 : 6);
    return;
  }
  ef.chispa(x, y, g.punta ? '#ff9ecb' : '#ffe25a', g.fuerte);
  if (g.punta) ef.texto(x, y - 50, '¡EN LA PUNTA!', '#ff9ecb', 24);
  else if (g.fuerte || Math.random() < .35) {
    var palabras = ['¡PAF!', '¡ZAS!', '¡TOMA!', '¡PUM!'];
    ef.texto(x, y - 45, palabras[(Math.random() * palabras.length) | 0], '#fff3a0', g.fuerte ? 30 : 22);
  }
  ef.sfx(g.fuerte ? 'impacto_fuerte' : 'impacto', x, this.camX);
  if (g.fuerte) ef.temblor(g.especial ? 6 : 3);
  this.pausaGolpe(v.vida <= 0 ? 20 : g.especial ? 12 : g.fuerte ? 9 : 6);
};

Combate.prototype.reglas = function () {
  var l = this.l, self = this;
  if (this.fase === 'pelea') {
    if (this.modo !== 'entrenamiento') this.tiempo--;
    var ko = [l[0].vida <= 0, l[1].vida <= 0];
    if (ko[0] || ko[1]) {
      this.pausaGolpe(20);
      BL.efectos.sfx('ko'); BL.efectos.destello();
      this.cerrarRound(ko[0] && ko[1] ? -1 : ko[0] ? 1 : 0, ko[0] && ko[1] ? '¡DOBLE K.O.!' : '¡K.O.!', ko);
    } else if (this.tiempo <= 0) {
      var a = l[0].vida / l[0].p.vida, b = l[1].vida / l[1].p.vida;
      this.cerrarRound(Math.abs(a - b) < 1e-9 ? -1 : a > b ? 0 : 1, '¡TIEMPO!', ko);
    }
    return;
  }
  if (this.fase === 'finRound') {
    this.faseT++;
    l.forEach(function (p, i) {
      if (p.vida <= 0 && p.estado === 'derribado' && p.f >= 30 && p.y >= BL.datos.SUELO) { p.cambiarEstado('ko'); p.f = 18; }
      else if ((self.ganadorRound === i) && p.libre() && self.faseT > 30) p.cambiarEstado('victoria');
      if (p.estado === 'victoria' && self.faseT % 12 === 0) BL.efectos.confeti(p.x, p.y);
    });
    if (this.faseT >= T_FIN) this.siguiente();
  }
};

/* g: 0, 1 o -1 (empate) */
Combate.prototype.cerrarRound = function (g, mensaje, ko) {
  if (g === -1 && this.decisivo) {
    g = this.l[1].danioTotal > this.l[0].danioTotal ? 1 : 0;
  }
  if (g === -1) { this.victorias[0]++; this.victorias[1]++; }
  else this.victorias[g]++;
  this.ganadorRound = g;
  this.mensaje = mensaje;
  this.fase = 'finRound';
  /* si el golpe final ya salió, la animación termina; si no, se corta */
  if (this.sup && !this.sup.final && BL.super) BL.super.cancelar(this);
  this.l.forEach(function (p) { p.superEspera = 0; });
  this.faseT = 0;
  this.l.forEach(function (p) { p.funado = 0; });
  this.entidades.forEach(function (e) { e.golpe = null; });
};

Combate.prototype.siguiente = function () {
  var v = this.victorias;
  if (v[0] >= 2 && v[1] >= 2) { v[0] = 1; v[1] = 1; this.decisivo = true; this.nuevoRound(); return; }
  if (v[0] >= 2 || v[1] >= 2) {
    this.ganador = v[0] >= 2 ? 0 : 1;
    this.terminado = true;
    this.fase = 'finCombate';
    return;
  }
  this.nuevoRound();
};

/* ---------- dibujo ---------- */
function fondo(ctx, c) {
  var info = { t: c.t, camX: c.camX, ancho: 960, alto: 540, sueloY: 470, mundo: 1400,
    intensidad: 1 - Math.min(c.l[0].vida / c.l[0].p.vida, c.l[1].vida / c.l[1].p.vida) };
  c.info = info;
  if (BL.escenarios && BL.escenarios.dibujarFondo) {
    try { ctx.save(); BL.escenarios.dibujarFondo(ctx, c.sede, info); ctx.restore(); return; }
    catch (e) { ctx.restore(); console.warn(e); }
  }
  var g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, '#2b2a5e'); g.addColorStop(1, '#c9705a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 470);
  ctx.fillStyle = '#57443a'; ctx.fillRect(0, 470, 960, 70);
  ctx.fillStyle = '#6d574a';
  for (var x = -((c.camX) % 120); x < 960; x += 120) ctx.fillRect(x, 470, 60, 6);
}

function barra(ctx, c, i) {
  var p = c.l[i], esc = BL.efectos.escribir, izq = i === 0;
  var x = izq ? 84 : 960 - 84 - 340, y = 22, w = 340;
  function parte(frac, color, yy, h) {
    var ww = w * Math.max(0, Math.min(1, frac));
    ctx.fillStyle = color;
    ctx.fillRect(izq ? x + w - ww : x, yy, ww, h);
  }
  ctx.fillStyle = '#120d1f'; ctx.fillRect(x - 3, y - 3, w + 6, 30);
  parte(1, '#5a1f2a', y, 24);
  parte(p.vidaRastro / p.p.vida, '#f4f4f4', y, 24);
  parte(p.vida / p.p.vida, p.vida / p.p.vida > .3 ? '#ffd23f' : '#ff6b35', y, 24);
  /* energía con marca en 40 */
  ctx.fillStyle = '#120d1f'; ctx.fillRect(x - 3, y + 30, w + 6, 14);
  parte(p.energia / 100, p.funado > 0 ? '#7a5cff' : p.energia >= p.p.especial.costo ? '#3ee6e0' : '#2a7f9e', y + 33, 8);
  ctx.fillStyle = '#fff'; ctx.fillRect(izq ? x + w - w * .4 - 1 : x + w * .4 - 1, y + 30, 3, 14);
  if (p.energia >= 100 && c.fase === 'pelea') {
    /* súper disponible: la barra brilla (pulso lento, fijo con movimiento reducido) */
    var pulso = BL.efectos.reducido() ? 1 : .5 + .5 * Math.sin(c.t / 7);
    ctx.save();
    ctx.globalAlpha = .45 + .55 * pulso;
    ctx.fillStyle = '#ffd23f'; ctx.fillRect(x, y + 33, w, 8);
    ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 3; ctx.strokeRect(x - 4, y + 29, w + 8, 16);
    ctx.restore();
    esc(ctx, '¡SÚPER LISTO!', izq ? x : x + w, 146, 20, pulso > .5 ? '#ffd23f' : '#fff3a0', izq ? 'left' : 'right');
  }

  var cx = izq ? 12 : 960 - 76;
  ctx.fillStyle = p.p.color; ctx.fillRect(cx - 3, 15, 70, 76);
  var cara = BL.caras && BL.caras[p.id];
  if (cara) {
    ctx.save();
    if (!izq) { ctx.translate(cx + 32, 0); ctx.scale(-1, 1); ctx.translate(-cx - 32, 0); }
    ctx.drawImage(cara, 9, 13, 57, 63, cx, 18, 64, 70);
    ctx.restore();
  }
  var tx = izq ? x : x + w, al = izq ? 'left' : 'right';
  esc(ctx, p.p.nombre, tx, 80, 20, '#fff', al);
  esc(ctx, p.p.especial.nombre, izq ? x + w : x, 80, 14, '#9be7ff', izq ? 'right' : 'left');
  for (var k = 0; k < 2; k++) {
    var px = izq ? x + w - 12 - k * 26 : x + 12 + k * 26;
    ctx.fillStyle = k < c.victorias[i] ? '#ffd23f' : '#3a3352';
    ctx.strokeStyle = '#120d1f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, 104, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (p.funado > 0) esc(ctx, 'FUNADO ' + Math.ceil(p.funado / 60) + 's', tx, 106 + 18, 18, '#b9a5ff', al);
  /* combo conectado contra el rival */
  var r = c.l[1 - i];
  if (r.comboT > 0 && r.comboVisto >= 2) esc(ctx, r.comboVisto + ' GOLPES', izq ? 40 : 920, 170, 28, '#ffe25a', al);
}

Combate.prototype.dibujar = function (ctx, cajas) {
  var self = this, l = this.l, d = BL.efectos.desplazamiento();
  ctx.save();
  ctx.translate(d.x, d.y);
  fondo(ctx, this);
  if (this.sup && BL.super) BL.super.dibujarFondo(ctx, this);
  /* la lógica mantiene el suelo en SUELO; al dibujar se baja todo para que pisen dentro del piso y no en su borde */
  ctx.save();
  ctx.translate(0, BL.datos.PROFUNDIDAD);
  /* el que ataca se dibuja delante */
  var orden = l[0].estado === 'ataque' || l[0].estado === 'especial' || l[0].estado === 'agarrando' || l[0].estado === 'super' ? [1, 0] : [0, 1];
  this.entidades.forEach(function (e) { if (e.tipo === 'trampa') e.dibujar(ctx, self); });
  if (BL.jefes) BL.jefes.dibujarDetras(ctx, this);
  orden.forEach(function (i) {
    var p = l[i];
    p.camX = self.camX;
    BL.animador.dibujar(ctx, p, self.t + i * 13);
    if (p.estado === 'especial' && p.esp) {
      var e = BL.especiales[p.p.especial.id];
      if (e.dibujar) { ctx.save(); e.dibujar(ctx, p, self); ctx.restore(); }
    }
  });
  this.entidades.forEach(function (e) { if (e.tipo !== 'trampa') e.dibujar(ctx, self); });
  if (cajas) this.dibujarCajas(ctx);
  ctx.restore();
  if (this.sup && BL.super) BL.super.dibujarFrente(ctx, this);
  ctx.save();
  ctx.translate(0, BL.datos.PROFUNDIDAD);
  BL.efectos.dibujar(ctx, this.camX);
  ctx.restore();
  if (BL.escenarios && BL.escenarios.dibujarFrente) {
    try { ctx.save(); BL.escenarios.dibujarFrente(ctx, this.sede, this.info); ctx.restore(); }
    catch (e) { ctx.restore(); console.warn(e); }
  }
  ctx.restore();

  var esc = BL.efectos.escribir;
  barra(ctx, this, 0); barra(ctx, this, 1);
  esc(ctx, this.modo === 'entrenamiento' ? '∞' : String(Math.ceil(this.tiempo / 60)), 480, 40, 44, '#fff');
  var sede = BL.datos.sedes[this.sede];
  esc(ctx, 'SEDE ' + (sede ? sede.nombre : ''), 480, 104, 14, '#ddd');
  if (this.fase === 'intro') {
    if (this.faseT < 55) esc(ctx, this.decisivo ? 'ROUND DECISIVO' : 'ROUND ' + this.round, 480, 230, 64, '#ffd23f');
    else esc(ctx, '¡A LA TERTULIA!', 480, 230, 60, '#ff5d8f');
  } else if (this.fase !== 'pelea') {
    esc(ctx, this.mensaje, 480, 220, 66, '#ffd23f');
    if (this.faseT > 60) {
      var g = this.ganadorRound;
      esc(ctx, g === -1 ? 'PUNTO PARA AMBOS' : 'GANA ' + l[g].p.nombre, 480, 285, 30, '#fff');
    }
  }
  if (this.sup && BL.super) BL.super.dibujarCine(ctx, this);
};

Combate.prototype.dibujarCajas = function (ctx) {
  var cam = this.camX;
  function caja(c, color) { ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.strokeRect(c.x - cam, c.y, c.w, c.h); }
  this.l.forEach(function (p) {
    caja(p.cajaDanio(), '#4f4'); caja(p.cajaCuerpo(), '#44f');
    var a = p.cajaActiva(); if (a) caja(a.caja, '#f33');
    BL.efectos.escribir(ctx, p.estado + ' ' + p.f, p.x - cam, 505, 14, '#fff');
  });
  this.entidades.forEach(function (e) { caja({ x: e.x - e.w / 2, y: e.y - e.h / 2, w: e.w, h: e.h }, e.golpe ? '#f33' : '#ff0'); });
};

BL.Combate = Combate;
})();
