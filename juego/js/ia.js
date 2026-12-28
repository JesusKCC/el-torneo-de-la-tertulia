(function () {
'use strict';
var BL = window.BL = window.BL || {};
var BOTONES = ['izq', 'der', 'arr', 'aba', 'golpe', 'patada', 'especial'];

var VE_ONDA = 330; // px a los que la CPU empieza a responder a una onda

function azar() { return Math.random(); }
function entre(a, b) { return a + Math.floor(azar() * (b - a + 1)); }

/* foto de lo que se ve en pantalla: estados y objetos, nunca botones del rival */
function foto(yo, rival, combate) {
  var cosas = [];
  combate.entidades.forEach(function (e) {
    if (e.duenio !== yo && !e.muerta) cosas.push({ tipo: e.tipo, x: e.x, y: e.y, vx: e.vx || 0 });
  });
  return { x: rival.x, y: rival.y, estado: rival.estado, ataque: rival.ataque, f: rival.f,
    esp: rival.estado === 'especial' ? rival.p.especial.id : null, cosas: cosas };
}

function parametros(nivel) {
  var nombre = typeof nivel === 'string' ? nivel : (nivel && nivel.nombre) || 'normal';
  var mult = (nivel && nivel.mult) || 1;
  var b = BL.datos.niveles[nombre] || BL.datos.niveles.normal;
  return { retraso: Math.max(5, Math.round(b.retraso / mult)), bloqueo: Math.min(.85, b.bloqueo * mult), acierto: Math.min(.95, b.acierto * mult) };
}

/* plan = {t: frames, dir: 'ade'|'atr'|null, aba, pulsos: [[frame, boton, duracion]]} */
function plan(t, dir, aba, pulsos) { return { t: t, i: 0, dir: dir || null, aba: !!aba, pulsos: pulsos || [] }; }

function vieneOnda(yo, v) {
  return v.cosas.some(function (o) { return o.tipo === 'onda' && (o.x - yo.x) * o.vx < 0 && Math.abs(o.x - yo.x) < VE_ONDA; });
}

/* respuestas a lo que el rival está haciendo (con retraso) */
function reaccion(yo, v, d, n) {
  var i, o, haciaMi;
  for (i = 0; i < v.cosas.length; i++) {
    o = v.cosas[i];
    var dx = Math.abs(o.x - yo.x);
    haciaMi = (o.x - yo.x) * o.vx < 0;
    if (o.tipo === 'onda' && haciaMi && dx < VE_ONDA) {
      /* lo que falta para que llegue, descontando lo que avanzó desde que se vio */
      var llega = Math.max(1, Math.round((dx - 60) / Math.abs(o.vx)) - n.retraso);
      if (o.y < 360) return plan(llega + 16, azar() < n.bloqueo ? 'atr' : null, true); // alta: agacharse
      if (llega < 30 && azar() < .2) return plan(llega + 10, null, false, [[Math.max(1, llega - 8), 'arr']]); // baja: saltarla justo
      return plan(llega + 16, 'atr', true);
    }
    if (o.tipo === 'espejo' && dx < 190) return azar() < .5 ? plan(22, 'ade') : plan(26, 'atr');
    if (o.tipo === 'corazon' && dx < 60) return plan(entre(16, 26), o.x > yo.x ? (yo.mira > 0 ? 'atr' : 'ade') : (yo.mira > 0 ? 'ade' : 'atr'));
    if (o.tipo === 'piedra' && haciaMi && dx < 200) return azar() < .6 ? plan(18, 'atr') : plan(20, 'ade');
    if (o.tipo === 'funa' && dx < 190) return azar() < .65 ? plan(16, null, false, [[dx > 130 ? 6 : 1, 'patada']]) : plan(20, 'atr');
    if (o.tipo === 'trampa' && dx < 170 && (o.x - yo.x) * yo.mira > 0 && d > dx - 20) return plan(30, 'ade', false, [[1, 'arr']]);
  }
  if (v.esp === 'rayo') {
    if (d > 190) return plan(entre(14, 26), null, true);
    return plan(20, 'ade', false, [[d < 110 ? 2 : 8, 'patada']]);
  }
  if (v.esp === 'latigo' && d < 340) return plan(22, 'atr');
  if (v.esp === 'lazo' && d < 420) return azar() < .7 ? plan(30, null, true) : plan(30, 'ade', false, [[1, 'arr']]);
  if (v.esp === 'exorcismo') {
    if (d < 110) return plan(14, null, false, [[4, 'golpe'], [4, 'patada']]);
    return plan(entre(20, 30), d > 200 ? 'ade' : null);
  }
  /* de cerca la onda no da tiempo a verla: se responde al gesto del megáfono */
  if (v.esp === 'eco' && d < 420) return plan(entre(22, 30), 'atr', true);
  if (v.esp === 'funa' && d < 180) return plan(20, null, false, [[1, 'patada']]);
  return null;
}

function decidirPlan(yo, v, d, n) {
  var esp = yo.p.especial, per = BL.datos.iaEspecial[esp.id];
  var atacando = (v.estado === 'ataque' || v.estado === 'ataqueAire') && d < 210;
  var r = azar();
  if (atacando && r < n.bloqueo) {
    var bajo = v.ataque === 'barrido';
    return plan(entre(14, 22), 'atr', bajo || (v.estado === 'ataque' && azar() < .25));
  }
  if (azar() < .7 * n.acierto + .25) {
    var re = reaccion(yo, v, d, n);
    if (re) return re;
  }
  var listo = yo.energia >= esp.costo && !yo.ia.ahorra && yo.funado <= 0 && d >= per.min && d <= per.max;
  if (esp.id === 'exorcismo') listo = listo && (atacando || (v.esp && v.esp !== 'exorcismo') ||
    (d < per.cerca && (v.estado === 'andar' || v.estado === 'aire') && azar() < per.anticipa));
  if (listo && azar() < per.prob) {
    if (esp.id === 'rayo') {
      var suelta = azar() < n.acierto * .5 ? entre(60, 66) : d < 400 ? entre(16, 40) : entre(28, 75);
      return plan(suelta + 6, null, false, [[1, 'especial', suelta]]);
    }
    /* agachado al disparar, el eco invierte el orden de las ondas */
    if (esp.id === 'eco') return plan(22, null, azar() < .5, [[1, 'especial', 18]]);
    if (esp.id === 'tirapiedra') return plan(24, d > 420 ? 'ade' : d < 300 ? 'atr' : null, false, [[1, 'especial']]);
    return plan(22, null, false, [[1, 'especial']]);
  }
  /* con la trampa puesta, esperar detrás de ella */
  if (esp.id === 'chamanismo' && d > 90) {
    var orbe = yo.combateIA.entidades.filter(function (e) { return e.duenio === yo && e.trampa && !e.estalla; })[0];
    if (orbe && (v.x - orbe.x) * (orbe.x - yo.x) > 0 && azar() < .75) {
      if (Math.abs(orbe.x - yo.x) < 100) return plan(entre(10, 16), 'atr');
      return plan(entre(10, 18));
    }
  }
  r = azar();
  var espera = v.estado === 'derribado' || v.estado === 'levantarse';
  if (espera && d < 250) return plan(entre(8, 16), r < .5 ? 'atr' : null);
  if (d > 330) {
    if (r < .7) return plan(entre(12, 20), 'ade');
    if (r < .82) return plan(34, 'ade', false, [[1, 'arr']]);
    return plan(entre(8, 14));
  }
  if (d > 155) {
    if (r < .34) return plan(entre(10, 18), 'ade');
    if (d < yo.ataqueDe('golpe').ancho + 40 && r > .34 && r < .6) return plan(20, null, false, [[1, 'golpe']]); // alcance largo (sable)
    if (d < 205 && r < .5) return plan(20, null, false, [[1, 'patada']]);
    if (d < 200 && r < .62) return plan(24, null, true, [[2, 'patada']]);
    if (r < .76) return plan(36, 'ade', false, [[1, 'arr'], [entre(20, 28), azar() < .5 ? 'patada' : 'golpe']]);
    if (r < .88) return plan(entre(10, 16), 'atr');
    return plan(entre(8, 14));
  }
  var cancelar = !yo.ia.ahorra && yo.energia >= esp.costo && (esp.id === 'latigo' || esp.id === 'rayo' || esp.id === 'tirapiedra') && azar() < .12;
  if (r < .27) return plan(20, null, false, cancelar ? [[1, 'golpe'], [10, 'especial', 20]] : [[1, 'golpe']]);
  if (r < .46) return plan(30, null, false, [[1, 'patada']]);
  if (r < .56) return plan(18, null, true, [[2, 'golpe']]);
  if (r < .66) return plan(34, null, true, [[2, 'patada']]);
  if (r < .78 && d <= BL.datos.ataques.agarre.alcance) return plan(30, null, false, [[1, 'golpe'], [1, 'patada']]);
  if (r < .9) return plan(entre(12, 20), 'atr', azar() < .4);
  return plan(entre(10, 16), 'ade');
}

function decidir(yo, rival, combate, nivel) {
  var n = parametros(nivel);
  var m = yo.ia;
  yo.combateIA = combate;
  var per0 = BL.datos.iaEspecial[yo.p.especial.id];
  var fuerte = !(nivel === 'facil' || (nivel && nivel.nombre === 'facil'));
  /* en normal y difícil, algunos rounds guarda la barra para el súper */
  if (!m) m = yo.ia = { hist: [], plan: null, previo: {}, ahorra: fuerte && azar() < (per0.ahorro || 0) };
  m.hist.push(foto(yo, rival, combate));
  if (m.hist.length > 30) m.hist.shift();
  var v = m.hist[Math.max(0, m.hist.length - 1 - n.retraso)];
  var d = Math.abs(v.x - yo.x);

  /* amenazas nuevas cortan un plan largo de movimiento */
  var urgente = false;
  if (m.plan && !m.plan.pulsos.length && m.plan.i > 6) {
    urgente = (v.esp === 'rayo' || v.esp === 'lazo' || v.esp === 'eco' || vieneOnda(yo, v)) && !m.plan.aba && azar() < .2;
  }
  if (!m.plan || m.plan.i >= m.plan.t || urgente) {
    m.plan = (yo.libre() || yo.estado === 'bloqueando') ? decidirPlan(yo, v, d, n) : plan(4);
  }
  /* súper: usarlo de vez en cuando; contra el del rival, cubrirse */
  if (fuerte && yo.energia >= 100 && !combate.sup && yo.superEspera <= 0 && rival.estado !== 'derribado' &&
      rival.estado !== 'levantarse' && azar() < (per0.superProb === undefined ? .003 : per0.superProb)) { BL.super.pedir(yo); }
  if (combate.sup && combate.sup.l === rival) {
    if (m.superVisto !== combate.sup) {
      m.superVisto = combate.sup;
      m.plan = azar() < n.bloqueo * .7 ? plan(BL.datos.super.congelacion + BL.datos.super.duracion + 5, 'atr') : plan(12);
    }
  }
  var p = m.plan;
  p.i++;
  var o = { izq: false, der: false, arr: false, aba: p.aba, golpe: false, patada: false, especial: false };
  var mira = v.x >= yo.x ? 1 : -1;
  if (p.dir === 'ade') { o[mira > 0 ? 'der' : 'izq'] = true; }
  else if (p.dir === 'atr') { o[mira > 0 ? 'izq' : 'der'] = true; }
  p.pulsos.forEach(function (q) {
    var dur = q[2] || 2;
    if (p.i >= q[0] && p.i < q[0] + dur) o[q[1]] = true;
  });
  /* trampa propia armada con el rival encima: detonar */
  if (yo.p.especial.id === 'chamanismo' && yo.libre()) {
    for (var i = 0; i < combate.entidades.length; i++) {
      var e = combate.entidades[i];
      if (e.duenio === yo && e.trampa && !e.estalla && e.t > 30 && Math.abs(v.x - e.x) < 80 && azar() < .15) o.especial = true;
    }
  }
  o.pulsado = {}; o.soltado = {};
  BOTONES.forEach(function (b) {
    o.pulsado[b] = o[b] && !m.previo[b];
    o.soltado[b] = !o[b] && !!m.previo[b];
    m.previo[b] = o[b];
  });
  return o;
}

BL.ia = { decidir: decidir };
})();
