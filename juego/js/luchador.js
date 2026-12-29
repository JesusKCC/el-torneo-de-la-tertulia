(function () {
'use strict';
var BL = window.BL = window.BL || {};

var LIBRES = { quieto: 1, andar: 1, retroceder: 1, agachado: 1 };
var ESCALA = [1, .8, .65, .5, .4];
var BUFFER = 6;

function Luchador(id, lado) {
  this.p = BL.datos.personajes[id];
  this.id = id;
  this.lado = lado;
  this.tinte = null;
  this.danioTotal = 0;
  this.camX = 0;
  this.reiniciar();
}

Luchador.prototype.reiniciar = function () {
  this.x = this.lado === 1 ? 540 : 860;
  this.y = BL.datos.SUELO;
  this.vx = 0; this.vy = 0; this.empujeX = 0;
  this.mira = this.lado === 1 ? 1 : -1;
  this.vida = this.p.vida;
  this.vidaRastro = this.p.vida;
  this.energia = 40;
  this.estado = 'quieto'; this.f = 0; this.stun = 0;
  this.ent = { pulsado: {} };
  this.buffer = { golpe: 0, patada: 0, especial: 0, arr: 0 };
  this.ataque = null; this.yaImpacto = false; this.impactoF = -99;
  this.esp = null; this.golpeActivo = null;
  this.funado = 0; this.protAgarre = 0; this.combo = 0; this.comboVisto = 0; this.comboT = 0;
  this.agachado = false; this.presa = null; this.tiron = null;
  this.regen = 0; this.airUsado = false; this.llena = false;
  this.rastro = [];
  this.lag = 0; this.destello = 0;
  this.kon = 0; this.konT = 0; this.superEspera = 0; this.superInv = false;
  this.fase2 = false;
  this.sinSalto = false; this.cambios = 0;
};

Luchador.prototype.cambiarEstado = function (nuevo) {
  this.estado = nuevo;
  this.f = 0;
  this.cambios++; // permite saber si una acción empezó después de cierto momento
  this.golpeActivo = null;
  if (nuevo !== 'especial') this.esp = null;
  if (LIBRES[nuevo]) { this.combo = 0; this.ataque = null; }
};

Luchador.prototype.libre = function () { return !!LIBRES[this.estado]; };
Luchador.prototype.enAire = function () { return this.y < BL.datos.SUELO - .5 || this.estado === 'aire' || this.estado === 'ataqueAire'; };

Luchador.prototype.cajaDanio = function () {
  var h, w;
  if (this.enAire()) { w = 84; h = this.p.alturaPx * .7; }
  else if (this.estado === 'agachado' || this.agachado ||
    (this.estado === 'ataque' && (this.ataque === 'golpeBajo' || this.ataque === 'barrido'))) { w = 96; h = 145; }
  else { w = 90; h = Math.min(this.p.alturaPx * .88, BL.datos.CAJA_MAX); }
  return { x: this.x - w / 2, y: this.y - h, w: w, h: h };
};
Luchador.prototype.cajaCuerpo = function () {
  var c = this.cajaDanio();
  return { x: this.x - 35, y: c.y, w: 70, h: c.h };
};

/* datos del ataque, con los ajustes propios del personaje */
Luchador.prototype.ataqueDe = function (id) {
  var base = BL.datos.ataques[id], propio = this.p.ataques && this.p.ataques[id];
  return propio ? Object.assign({}, base, propio) : base;
};

/* cajas de ataque activas este paso */
Luchador.prototype.cajaActiva = function () {
  if (this.golpeActivo) return this.golpeActivo;
  if (this.estado !== 'ataque' && this.estado !== 'ataqueAire') return null;
  var a = this.ataqueDe(this.ataque);
  if (!a || this.f <= a.P || this.f > a.P + a.A) return null;
  var cy = a.aire ? this.y - (BL.datos.TORSO - a.y) : this.y - a.y;
  return {
    caja: { x: this.mira > 0 ? this.x : this.x - a.ancho, y: cy - a.alto / 2, w: a.ancho, h: a.alto },
    golpe: { danio: a.danio, hitstun: a.hitstun, blockstun: a.blockstun, empuje: a.empuje, altura: a.altura,
      derriba: !!a.derriba, fuerte: a.fuerte, tipo: this.ataque },
    normal: true
  };
};

/* guarda entradas en el buffer (también durante el hitstop) */
Luchador.prototype.registrar = function (entrada) {
  this.ent = entrada;
  var b = this.buffer;
  if (entrada.pulsado.golpe) b.golpe = BUFFER;
  if (entrada.pulsado.patada) b.patada = BUFFER;
  if (entrada.pulsado.especial) b.especial = BUFFER;
  if (entrada.pulsado.arr) b.arr = BUFFER;
  if (BL.super) BL.super.registrar(this, entrada);
};

Luchador.prototype.puedeAgarrar = function (rival) {
  return Math.abs(rival.x - this.x) <= BL.datos.ataques.agarre.alcance && !rival.enAire() && !this.enAire();
};

Luchador.prototype.iniciarAtaque = function (id, c) {
  this.cambiarEstado(BL.datos.ataques[id].aire ? 'ataqueAire' : id === 'agarre' ? 'agarre' : 'ataque');
  this.ataque = id; this.f = 1; this.yaImpacto = false; this.impactoF = -99;
  BL.efectos.sfx(id === 'agarre' ? 'agarre' : (id.indexOf('patada') === 0 || id === 'barrido') ? 'patada' : 'golpe', this.x, c.camX);
};

Luchador.prototype.intentarEspecial = function (c) {
  var self = this, esp = this.p.especial;
  this.buffer.especial = 0;
  var propia = c.entidades.filter(function (e) { return e.duenio === self && e.unica && !e.muerta; })[0];
  if (propia) {
    if (propia.detonar) propia.detonar(c);
    return false;
  }
  if (this.funado > 0) { BL.efectos.sfx('sin_energia', this.x, c.camX); BL.efectos.texto(this.x, this.y - 250, '¡FUNADO!', '#b9a5ff', 22); return false; }
  if (!BL.especiales[esp.id]) return false; // sin su módulo de poderes no se gasta energía
  if (this.energia < esp.costo) { BL.efectos.sfx('sin_energia', this.x, c.camX); return false; }
  this.energia -= esp.costo;
  this.agachado = false;
  this.cambiarEstado('especial');
  this.f = 1;
  this.esp = { pose: 'prep' };
  this.yaImpacto = false;
  if (c.registroEspeciales) c.registroEspeciales[this.id] = (c.registroEspeciales[this.id] || 0) + 1;
  BL.especiales[esp.id].iniciar(this, c);
  return true;
};

/* decisiones cuando el luchador está libre */
Luchador.prototype.decidir = function (rival, c) {
  var e = this.ent, b = this.buffer;
  if (rival.x !== this.x) this.mira = rival.x > this.x ? 1 : -1;
  var adelante = this.mira > 0 ? e.der : e.izq, atras = this.mira > 0 ? e.izq : e.der;
  if (b.especial && this.intentarEspecial(c)) return;
  if (b.golpe && b.patada && this.puedeAgarrar(rival)) { b.golpe = b.patada = 0; this.agachado = false; this.iniciarAtaque('agarre', c); return; }
  if (b.patada) { b.patada = 0; this.agachado = !!e.aba; this.iniciarAtaque(e.aba ? 'barrido' : 'patada', c); return; }
  if (b.golpe) { b.golpe = 0; this.agachado = !!e.aba; this.iniciarAtaque(e.aba ? 'golpeBajo' : 'golpe', c); return; }
  this.agachado = false;
  if (b.arr || e.arr) {
    b.arr = 0;
    if (!this.sinSalto) { this.cambiarEstado('presalto'); return; }
  }
  if (e.aba) { if (this.estado !== 'agachado') this.cambiarEstado('agachado'); return; }
  var factor = this.funado > 0 ? BL.datos.personajes.lucho.especial.params.velFunado : 1;
  if (adelante) {
    if (this.estado !== 'andar') this.cambiarEstado('andar');
    this.x += this.mira * this.p.vel * factor;
  } else if (atras) {
    if (this.estado !== 'retroceder') this.cambiarEstado('retroceder');
    this.x -= this.mira * this.p.retroceso * factor;
  } else if (this.estado !== 'quieto') this.cambiarEstado('quieto');
};

Luchador.prototype.liberar = function (rival, c) {
  this.cambiarEstado('quieto');
  this.decidir(rival, c);
};

Luchador.prototype.aterrizar = function () {
  this.lag = this.estado === 'ataqueAire' ? this.ataqueDe(this.ataque).R : 0;
  this.cambiarEstado('aterriza');
  this.vx = 0;
  BL.efectos.polvo(this.x, BL.datos.SUELO);
};

Luchador.prototype.actualizar = function (entrada, rival, c) {
  var e = this.ent = entrada || this.ent, b = this.buffer, S = BL.datos.SUELO, a;
  this.f++;
  if (this.funado > 0) this.funado--;
  if (this.protAgarre > 0) this.protAgarre--;
  if (this.comboT > 0) this.comboT--;
  if (++this.regen >= 60) { this.regen = 0; this.energia = Math.min(100, this.energia + 1); }
  if (this.energia >= 100 && !this.llena && c.modo !== 'entrenamiento') BL.efectos.sfx('energia_llena', this.x, c.camX);
  this.llena = this.energia >= 100;

  /* súper pedido: espera a poder lanzarlo (p. ej. a tocar el suelo) */
  if (this.superEspera > 0 && BL.super) {
    if (BL.super.intentar(this, rival, c)) { this.sinSalto = false; return; }
    this.superEspera--;
  }

  switch (this.estado) {
    case 'quieto': case 'andar': case 'retroceder': case 'agachado':
      this.decidir(rival, c); break;
    case 'presalto':
      if (this.sinSalto) { this.cambiarEstado('quieto'); break; }
      if (this.f > 4) {
        this.cambiarEstado('aire');
        this.vy = -this.p.salto;
        this.vx = e.der ? 6 : e.izq ? -6 : 0;
        this.airUsado = false;
        BL.efectos.sfx('salto', this.x, c.camX);
      }
      break;
    case 'aire':
      if (!this.airUsado && (b.golpe || b.patada)) {
        var id = b.patada ? 'patadaAire' : 'golpeAire';
        b.golpe = b.patada = 0; this.airUsado = true;
        this.iniciarAtaque(id, c);
      }
      break;
    case 'aterriza':
      if (this.f > 4 + this.lag) this.liberar(rival, c);
      break;
    case 'ataque': case 'agarre':
      a = this.ataqueDe(this.ataque);
      if ((this.ataque === 'golpe' || this.ataque === 'patada' || this.ataque === 'golpeBajo' || this.ataque === 'barrido') &&
          !this.yaImpacto && this.f <= 4 && b[this.ataque === 'patada' || this.ataque === 'barrido' ? 'golpe' : 'patada'] && this.puedeAgarrar(rival)) {
        b.golpe = b.patada = 0; this.agachado = false; this.iniciarAtaque('agarre', c); break;
      }
      if (this.estado === 'ataque' && this.yaImpacto && this.f - this.impactoF <= 8 && b.especial) {
        if (this.intentarEspecial(c)) break;
      }
      if (this.f > a.P + a.A + a.R) this.liberar(rival, c);
      break;
    case 'agarrando':
      this.sostener(rival, c);
      break;
    case 'agarrado':
      if (this.f > 30) this.liberar(rival, c); // seguro
      break;
    case 'super':
      if (!c.sup || c.sup.l !== this) this.liberar(rival, c);
      break;
    case 'especial':
      BL.especiales[this.p.especial.id].actualizar(this, c, e, rival);
      break;
    case 'golpeado':
      if (this.f > this.stun && !this.enAire()) this.liberar(rival, c);
      break;
    case 'bloqueando':
      this.agachado = !!e.aba;
      if (this.f > this.stun) this.liberar(rival, c);
      break;
    case 'derribado':
      if (this.f >= 30 && this.y >= S && this.vida > 0) this.cambiarEstado('levantarse');
      break;
    case 'levantarse':
      if (this.f >= 18) { this.protAgarre = 8; this.liberar(rival, c); }
      break;
  }

  /* barrido de movimiento en la punta del puño o pie dibujado */
  if ((this.estado === 'ataque' || this.estado === 'ataqueAire') && this.f === BL.datos.ataques[this.ataque].P + 1) {
    var tip = BL.animador.punta(this);
    BL.efectos.arco(tip.x - this.mira * 40, tip.y, 40, -1, 1, this.p.color2, this.mira);
  }

  /* física */
  if (this.y < S || this.vy < 0) {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += BL.datos.GRAVEDAD;
    if (this.y >= S) {
      this.y = S; this.vy = 0;
      if (this.estado === 'aire' || this.estado === 'ataqueAire') this.aterrizar();
      else this.vx = 0;
    }
  }
  if (this.empujeX) {
    this.x += this.empujeX;
    this.empujeX *= .85;
    if (Math.abs(this.empujeX) < .2) this.empujeX = 0;
  }
  if (this.tiron !== null) {
    var d = this.tiron - this.x;
    if (Math.abs(d) <= 40) { this.x = this.tiron; this.tiron = null; }
    else this.x += d > 0 ? 40 : -40;
  }
  if (b.golpe) b.golpe--;
  if (b.patada) b.patada--;
  if (b.especial) b.especial--;
  if (b.arr) b.arr--;
  this.sinSalto = false; // las entidades (se actualizan después) lo vuelven a marcar en cada paso
};

/* el atacante sostiene la presa: 8 f para escapar */
Luchador.prototype.sostener = function (rival, c) {
  var a = BL.datos.ataques.agarre, v = this.presa;
  if (!v || v.estado !== 'agarrado') { this.presa = null; this.liberar(rival, c); return; }
  if (this.f <= a.escape) {
    if (v.buffer.golpe && v.buffer.patada) {
      v.buffer.golpe = v.buffer.patada = 0; this.presa = null;
      this.empujeX = -this.mira * 8; v.empujeX = this.mira * 8;
      v.cambiarEstado('quieto'); this.cambiarEstado('quieto');
      BL.efectos.texto((this.x + v.x) / 2, this.y - 230, '¡ZAFADO!', '#9be7ff', 24);
    }
    return;
  }
  if (!v.lanzado) {
    v.lanzado = true;
    v.herir({ danio: a.danio, derriba: true, empuje: a.empuje, fuerte: true, tipo: 'agarre' }, this, c);
    this.energia = Math.min(100, this.energia + 8);
    c.pausaGolpe(9);
  }
  if (this.f > a.escape + a.R) { this.presa = null; this.liberar(rival, c); }
};

Luchador.prototype.guardiaContra = function () {
  if (this.estado !== 'especial' || this.p.especial.id !== 'exorcismo') return false;
  var q = this.p.especial.params;
  return this.f > q.P && this.f <= q.P + q.A;
};

/* clasifica el impacto sin aplicar daño */
Luchador.prototype.evaluar = function (golpe) {
  var e = this.estado;
  if (e === 'derribado' || e === 'levantarse' || e === 'ko' || e === 'victoria' || e === 'agarrado') return 'nada';
  if (e === 'super' && this.superInv) return 'nada';
  if (golpe.esAgarre && (this.enAire() || e === 'golpeado' || e === 'bloqueando' || this.protAgarre > 0)) return 'nada';
  if (golpe.contraGolpe) return 'golpe';
  if (!golpe.esAgarre && this.guardiaContra()) return 'contra';
  if (!golpe.imbloqueable && !golpe.esAgarre && !this.enAire() && (LIBRES[e] || e === 'bloqueando')) {
    var atras = this.mira > 0 ? this.ent.izq : this.ent.der, abajo = !!this.ent.aba;
    if (atras && !(golpe.altura === 'alto' && abajo) && !(golpe.altura === 'bajo' && !abajo)) return 'bloqueo';
  }
  return 'golpe';
};

/* aplica daño y reacción (ya decidido que golpea) */
Luchador.prototype.herir = function (golpe, atacante, c) {
  var escala = golpe.sinEscala ? 1 : ESCALA[Math.min(this.combo, ESCALA.length - 1)];
  var dano = Math.round(golpe.danio * escala);
  var habiaAire = this.enAire();
  this.combo++;
  this.destello = 4;
  if (this.combo >= 2) { this.comboVisto = this.combo; this.comboT = 60; }
  dano = Math.min(dano, this.vida);
  this.vida -= dano;
  atacante.danioTotal += dano;
  this.energia = Math.min(100, this.energia + 6);
  this.tiron = null; this.presa = null;
  if (c) c.romperTrampa(this);
  var combo = this.combo, alejar = atacante.x <= this.x ? 1 : -1;
  if (atacante.x === this.x) alejar = atacante.mira;
  this.empujeX = alejar * (golpe.empuje || 0);
  var bajo = this.agachado || this.estado === 'agachado';
  if (this.vida <= 0 || golpe.derriba || habiaAire) {
    this.cambiarEstado('derribado');
    this.agachado = false;
    this.vy = habiaAire ? -5 : -8; this.vx = alejar * 3;
    BL.efectos.sfx('caida', this.x, c && c.camX);
  } else {
    this.cambiarEstado('golpeado');
    this.agachado = bajo && false;
    this.stun = golpe.hitstun;
    this.vx = 0;
  }
  this.combo = combo;
  return dano;
};

/* 'golpe' | 'bloqueo' | 'contra' | 'nada' */
Luchador.prototype.recibir = function (golpe, atacante, c) {
  c = c || BL.combateActual;
  var r = this.evaluar(golpe);
  if (r === 'nada' || r === 'contra') return r;
  if (r === 'bloqueo') {
    var chip = golpe.especial ? Math.round(golpe.danio * .1) : 0;
    chip = Math.max(0, Math.min(chip, this.vida - 1));
    this.vida -= chip;
    atacante.danioTotal += chip;
    atacante.energia = Math.min(100, atacante.energia + 4);
    this.agachado = !!this.ent.aba;
    this.cambiarEstado('bloqueando');
    this.stun = golpe.blockstun;
    this.empujeX = (atacante.x <= this.x ? 1 : -1) * (golpe.empuje || 0);
    return r;
  }
  this.herir(golpe, atacante, c);
  if (!golpe.contraGolpe) atacante.energia = Math.min(100, atacante.energia + 8);
  return r;
};

BL.Luchador = Luchador;
})();
