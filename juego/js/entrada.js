(function () {
'use strict';
var BL = window.BL = window.BL || {};

var MAPAS = [
  { izq: ['KeyA'], der: ['KeyD'], arr: ['KeyW'], aba: ['KeyS'], golpe: ['KeyF'], patada: ['KeyG'], especial: ['KeyH'] },
  { izq: ['ArrowLeft'], der: ['ArrowRight'], arr: ['ArrowUp'], aba: ['ArrowDown'],
    golpe: ['KeyK', 'Numpad1'], patada: ['KeyL', 'Numpad2'], especial: ['Semicolon', 'Numpad3'] }
];
var TECLAS_JUEGO = {};
MAPAS.forEach(function (m) { Object.keys(m).forEach(function (k) { m[k].forEach(function (c) { TECLAS_JUEGO[c] = 1; }); }); });
['Enter', 'NumpadEnter', 'Escape', 'KeyM', 'F2', 'Space'].forEach(function (c) { TECLAS_JUEGO[c] = 1; });

var BOTONES = ['izq', 'der', 'arr', 'aba', 'golpe', 'patada', 'especial'];
var pulsadas = {};      // teclas mantenidas
var nuevas = {};        // flancos desde el último paso
var virtual = [null, null];
var previo = [{}, {}];
var actual = [null, null];

function alguna(tabla, codigos) { return codigos.some(function (c) { return !!tabla[c]; }); }

function crudo(i) {
  var o = {}, v = virtual[i], m = MAPAS[i];
  BOTONES.forEach(function (b) {
    o[b] = v ? !!v[b] : (alguna(pulsadas, m[b]) || alguna(nuevas, m[b]));
  });
  return o;
}

/* Lee una vez por paso; las llamadas repetidas dentro del mismo paso devuelven lo mismo */
function leer(jug) {
  var i = jug - 1;
  if (actual[i]) return actual[i];
  var o = crudo(i), v = virtual[i], m = MAPAS[i], p = previo[i];
  o.pulsado = {}; o.soltado = {};
  BOTONES.forEach(function (b) {
    var flanco = o[b] && !p[b];
    if (!v && alguna(nuevas, m[b])) flanco = true;
    if (v && v.pulsado && v.pulsado[b]) flanco = true;
    o.pulsado[b] = flanco;
    o.soltado[b] = !o[b] && !!p[b];
    p[b] = o[b];
  });
  if (o.izq && o.der) { o.izq = false; o.der = false; }
  if (v) v.pulsado = null;
  actual[i] = o;
  return o;
}

function menu(jug) {
  function f(lista) { return alguna(nuevas, lista); }
  var r = { izq: false, der: false, arr: false, aba: false, ok: false, atras: false, pausa: false };
  [0, 1].forEach(function (i) {
    if (jug && jug - 1 !== i) return;
    var m = MAPAS[i];
    ['izq', 'der', 'arr', 'aba'].forEach(function (k) { if (f(m[k])) r[k] = true; });
    if (f(i === 0 ? ['KeyF'] : ['KeyK', 'Numpad1'])) r.ok = true;
    if (f(i === 0 ? ['KeyG'] : ['KeyL', 'Numpad2'])) r.atras = true;
  });
  if ((!jug || jug === 1) && f(['Enter', 'NumpadEnter', 'Space'])) r.ok = true;
  if (f(['Escape'])) { r.atras = true; r.pausa = true; }
  return r;
}

function finPaso() { nuevas = {}; actual = [null, null]; }

function fijarVirtual(jug, obj) {
  virtual[jug - 1] = obj ? Object.assign({}, obj) : null;
  actual[jug - 1] = null;
}

function soltarTodo() { pulsadas = {}; nuevas = {}; actual = [null, null]; previo = [{}, {}]; }

var oyentes = [];

/* Controles táctiles (tactil.js): como una tecla, pero sin evento de teclado */
function pulsarCodigo(c) { nuevas[c] = true; pulsadas[c] = true; oyentes.forEach(function (fn) { fn(c, false); }); }
function soltarCodigo(c) { delete pulsadas[c]; }   // NO borra nuevas: un toque muy corto conserva su flanco

function conectar(ventana) {
  ventana.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey) return;
    if (TECLAS_JUEGO[e.code]) e.preventDefault();
    if (BL.audio && BL.audio.iniciar) { try { BL.audio.iniciar(); } catch (err) { console.warn(err); } }
    if (!e.repeat) { nuevas[e.code] = true; }
    pulsadas[e.code] = true;
    oyentes.forEach(function (fn) { fn(e.code, e.repeat); });
  });
  ventana.addEventListener('keyup', function (e) {
    delete pulsadas[e.code];
    if (TECLAS_JUEGO[e.code]) e.preventDefault();
  });
}

BL.entrada = { leer: leer, menu: menu, finPaso: finPaso, fijarVirtual: fijarVirtual, soltarTodo: soltarTodo,
  conectar: conectar, pulsarCodigo: pulsarCodigo, soltarCodigo: soltarCodigo, alPulsar: function (fn) { oyentes.push(fn); },
  hayVirtual: function (jug) { return !!virtual[jug - 1]; },
  algunaNueva: function () { return Object.keys(nuevas).length > 0; } };
})();
