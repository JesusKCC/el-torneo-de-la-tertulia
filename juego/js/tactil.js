/* Controles táctiles para celular. Ver DISENO_MOVIL.md (§1-§4).
   En PC solo publica el contrato BL.tactil y no toca nada más. */
(function () {
'use strict';
var BL = window.BL = window.BL || {};

function detectar() {
  var forzado = /[?&]movil=([01])\b/.exec(window.location.search);
  if (forzado) return forzado[1] === '1';
  var nav = window.navigator, ua = nav.userAgent || '', dedos = nav.maxTouchPoints || 0;
  if (/Android|iPhone|iPad|iPod|Mobi/.test(ua)) return true;
  if (/Macintosh/.test(ua) && dedos > 1) return true; // iPad que se hace pasar por Mac
  /* un portátil con pantalla táctil sigue siendo PC */
  return dedos > 0 && !!window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

var movil = detectar();
var toque = null; // último toque de menú sin consumir

BL.tactil = {
  movil: movil,
  tomarToque: function () { var t = toque; toque = null; return t; }
};
if (!movil) return;

document.documentElement.classList.add('movil');

/* botones de combate: centro medido en u desde la esquina inferior derecha; diámetro en u */
var BOTONES = [
  { id: 'golpe', texto: 'GOLPE', der: 1.90, aba: 0.75, d: 1, codigos: ['KeyF'], desliza: true },
  { id: 'patada', texto: 'PATADA', der: 0.75, aba: 1.00, d: 1, codigos: ['KeyG'], desliza: true },
  { id: 'especial', texto: 'ESPECIAL', der: 1.75, aba: 1.95, d: 1, codigos: ['KeyH'], desliza: true },
  { id: 'agarre', texto: 'AGARRE', der: 3.05, aba: 0.70, d: 0.85, codigos: ['KeyF', 'KeyG'], desliza: true },
  { id: 'super', texto: 'SÚPER', der: 0.70, aba: 2.30, d: 1.1, codigos: [], desliza: false },
  { id: 'pausa', texto: 'II', codigos: ['Escape'], desliza: false }
];

/* sectores de la palanca: ángulo central (0 = derecha, 90 = arriba), media apertura y teclas */
var SECTORES = [
  { a: 0, m: 30, codigos: ['KeyD'] },
  { a: 47.5, m: 17.5, codigos: ['KeyD', 'KeyW'] },
  { a: 90, m: 25, codigos: ['KeyW'] },
  { a: 132.5, m: 17.5, codigos: ['KeyA', 'KeyW'] },
  { a: 180, m: 30, codigos: ['KeyA'] },
  { a: 227.5, m: 17.5, codigos: ['KeyA', 'KeyS'] },
  { a: 270, m: 25, codigos: ['KeyS'] },
  { a: 312.5, m: 17.5, codigos: ['KeyD', 'KeyS'] }
];

var caja, base, pomo, aviso, lienzo;
var dedos = {};          // pointerId -> {tipo: 'palanca'|'boton'|'toque'|'nada', ...}
var cuenta = {};         // dedos que mantienen cada código
var u = 60, R = 63;      // unidad y radio de la palanca, en px
var visible = false, girar = false, aceptaVertical = false, medida = '';

function nada() {}
function estado() { return BL.pantallas && BL.pantallas.estado; }

/* ---------- Códigos ---------- */

function pulsar(codigos) {
  codigos.forEach(function (c) {
    cuenta[c] = (cuenta[c] || 0) + 1;
    BL.entrada.pulsarCodigo(c);
  });
}

function soltar(codigos) {
  codigos.forEach(function (c) {
    if (!cuenta[c]) return;
    cuenta[c]--;
    if (!cuenta[c]) BL.entrada.soltarCodigo(c);
  });
}

function soltarDedos() {
  Object.keys(cuenta).forEach(function (c) { if (cuenta[c]) BL.entrada.soltarCodigo(c); });
  cuenta = {};
  dedos = {};
  if (caja) { reposarPalanca(); pintarBotones(); }
}

/* ---------- Palanca ---------- */

function reposarPalanca() {
  base.style.left = base.style.top = base.style.bottom = ''; // vuelve a la posición del CSS
  pomo.style.transform = '';
  base.classList.remove('pulsado');
}

function dibujarPalanca(d, x, y) {
  var dx = x - d.cx, dy = y - d.cy, r = Math.sqrt(dx * dx + dy * dy), k = r > R ? R / r : 1;
  base.style.left = (d.cx - R) + 'px';
  base.style.top = (d.cy - R) + 'px';
  base.style.bottom = 'auto';
  pomo.style.transform = 'translate(' + (dx * k) + 'px,' + (dy * k) + 'px)';
}

function distanciaAngular(a, b) {
  var d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function sectorDe(actual, dx, dy, r) {
  if (r < R * (actual ? 0.22 : 0.28)) return null; // zona muerta
  var ang = (Math.atan2(-dy, dx) * 180 / Math.PI + 360) % 360, i;
  if (actual && distanciaAngular(ang, actual.a) <= actual.m + 6) return actual; // histéresis
  for (i = 0; i < SECTORES.length; i++) {
    if (distanciaAngular(ang, SECTORES[i].a) <= SECTORES[i].m) return SECTORES[i];
  }
  return actual;
}

function moverPalanca(d, x, y) {
  var dx = x - d.cx, dy = y - d.cy, r = Math.sqrt(dx * dx + dy * dy), max = R * 1.25;
  if (r > max) { // la base sigue al dedo
    d.cx = x - dx * max / r;
    d.cy = y - dy * max / r;
    dx = x - d.cx; dy = y - d.cy; r = max;
  }
  var nuevo = sectorDe(d.sector, dx, dy, r);
  if (nuevo !== d.sector) {
    var antes = d.sector ? d.sector.codigos : [], ahora = nuevo ? nuevo.codigos : [];
    soltar(antes.filter(function (c) { return ahora.indexOf(c) < 0; }));
    pulsar(ahora.filter(function (c) { return antes.indexOf(c) < 0; }));
    d.sector = nuevo;
  }
  dibujarPalanca(d, x, y);
}

/* ---------- Botones ---------- */

/* el botón de centro más cercano a menos de 0.62 diámetros, o null */
function botonEn(x, y, soloDeslizables) {
  var mejor = null, min = Infinity;
  BOTONES.forEach(function (b) {
    if (soloDeslizables && !b.desliza) return;
    var q = b.el.getBoundingClientRect();
    var dx = x - (q.left + q.width / 2), dy = y - (q.top + q.height / 2);
    var r = Math.sqrt(dx * dx + dy * dy);
    if (r < 0.62 * q.width && r < min) { mejor = b; min = r; }
  });
  return mejor;
}

function pintarBotones() {
  BOTONES.forEach(function (b) {
    var apretado = Object.keys(dedos).some(function (id) { return dedos[id].boton === b; });
    b.el.classList.toggle('pulsado', apretado);
  });
}

function superListo() {
  var est = estado(), c = est && est.combate;
  return !!(c && c.fase === 'pelea' && !c.sup && c.l[0].energia >= 100 && c.l[0].vida > 0);
}

/* ---------- Dedos ---------- */

function enAviso(nodo) { return !!(aviso && nodo && aviso.contains(nodo)); }

function alBajar(e) {
  if (enAviso(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return;
  var est = estado();
  if (!est) return;
  actualizar();
  if (girar) return;
  if (est.sinFoco && !document.hidden) window.dispatchEvent(new Event('focus'));

  var x = e.clientX, y = e.clientY, d = null, boton;
  if (dedos[e.pointerId]) alCancelar(e); // id reutilizado sin haber soltado
  if (visible) {
    boton = botonEn(x, y, false);
    if (boton) {
      d = { tipo: 'boton', boton: boton, desliza: boton.desliza };
      dedos[e.pointerId] = d;
      if (boton.id === 'super') {
        if (superListo()) BL.super.pedir(est.combate.l[0]);
      } else pulsar(boton.codigos);
      pintarBotones();
      return;
    }
    if (x < window.innerWidth * 0.45 && y > window.innerHeight * 0.30) {
      var ocupada = Object.keys(dedos).some(function (id) { return dedos[id].tipo === 'palanca'; });
      d = ocupada ? { tipo: 'nada' } : { tipo: 'palanca', cx: x, cy: y, sector: null };
      dedos[e.pointerId] = d;
      if (!ocupada) { base.classList.add('pulsado'); dibujarPalanca(d, x, y); }
      return;
    }
  }
  dedos[e.pointerId] = { tipo: 'toque', x: x, y: y, movido: false };
}

function alMover(e) {
  var d = dedos[e.pointerId];
  if (!d) return;
  var x = e.clientX, y = e.clientY;
  if (d.tipo === 'palanca') moverPalanca(d, x, y);
  else if (d.tipo === 'toque') {
    if (Math.sqrt((x - d.x) * (x - d.x) + (y - d.y) * (y - d.y)) >= 24) d.movido = true;
  } else if (d.tipo === 'boton' && d.desliza) {
    var nuevo = botonEn(x, y, true);
    if (nuevo !== d.boton) {
      if (d.boton) soltar(d.boton.codigos);
      d.boton = nuevo;
      if (nuevo) pulsar(nuevo.codigos);
      pintarBotones();
    }
  }
}

function quitarDedo(id) {
  var d = dedos[id];
  if (!d) return null;
  delete dedos[id];
  if (d.tipo === 'palanca') {
    if (d.sector) soltar(d.sector.codigos);
    reposarPalanca();
  } else if (d.tipo === 'boton') {
    if (d.boton) soltar(d.boton.codigos);
    pintarBotones();
  }
  return d;
}

function iniciarAudio() {
  if (BL.audio && BL.audio.iniciar) { try { BL.audio.iniciar(); } catch (err) { console.warn(err); } }
}

function alSubir(e) {
  iniciarAudio(); // en iOS pointerdown no cuenta como gesto del usuario
  alMover(e);
  var d = quitarDedo(e.pointerId);
  if (!d || d.tipo !== 'toque' || d.movido) return;
  var q = lienzo.getBoundingClientRect(), est = estado();
  if (!q.width || !q.height) return;
  toque = { x: (e.clientX - q.left) * lienzo.width / q.width, y: (e.clientY - q.top) * lienzo.height / q.height };
  if (est && (est.pantalla === 'carga' || est.pantalla === 'titulo')) pantallaCompleta();
}

function alCancelar(e) { quitarDedo(e.pointerId); }

/* ---------- Pantalla completa ---------- */

function bloquearGiro() {
  try {
    var p = window.screen.orientation.lock('landscape');
    if (p && p.catch) p.catch(nada);
  } catch (e) {}
}

function pantallaCompleta() {
  var raiz = document.documentElement;
  var pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  if (!pedir || document.fullscreenElement || document.webkitFullscreenElement) return;
  try {
    var p = pedir.call(raiz, { navigationUI: 'hide' });
    if (p && p.then) p.then(bloquearGiro, nada);
    else bloquearGiro();
  } catch (e) {}
}

/* ---------- Cada cuadro ---------- */

function colocar() {
  var w = window.innerWidth, h = window.innerHeight, q = lienzo.getBoundingClientRect();
  var firma = [w, h, q.top, q.height, aceptaVertical].join(',');
  if (firma === medida) return;
  medida = firma;
  u = Math.max(50, Math.min(84, 0.17 * Math.min(w, h)));
  R = 1.05 * u;
  BOTONES.forEach(function (b) {
    var s = b.el.style, lado = b.id === 'pausa' ? 44 : b.d * u;
    s.width = s.height = s.lineHeight = lado + 'px';
    if (b.id === 'pausa') {
      s.left = (w / 2 - lado / 2) + 'px';
      /* bajo el nombre de la sede (acaba en y = 113 de 540); en vertical, fuera del canvas */
      s.top = (aceptaVertical && h > w ? q.bottom + 10 : q.top + 0.215 * q.height) + 'px';
      s.fontSize = '18px';
    } else {
      s.right = ((b.der - b.d / 2) * u) + 'px';
      s.bottom = ((b.aba - b.d / 2) * u) + 'px';
      s.fontSize = Math.max(9, u * b.d * 0.18) + 'px';
    }
  });
  base.style.width = base.style.height = (2 * R) + 'px';
  pomo.style.width = pomo.style.height = u + 'px';
  pomo.style.margin = (-u / 2) + 'px 0 0 ' + (-u / 2) + 'px';
}

function poner(el, clase, si) {
  if (el.classList.contains(clase) !== si) el.classList.toggle(clase, si);
}

function actualizar() {
  var est = estado();
  if (!est || !caja) return;
  var g = !aceptaVertical && window.innerHeight > window.innerWidth;
  if (g !== girar) {
    girar = g;
    aviso.style.display = g ? 'flex' : 'none';
    if (g) toque = null;
  }
  var v = est.pantalla === 'combate' && !est.pausa && !girar && !document.hidden;
  if (v !== visible) {
    visible = v;
    if (!v) soltarDedos();
    caja.style.display = v ? 'block' : 'none';
  }
  if (!visible) return;
  colocar();
  var c = est.combate, listo = superListo();
  BOTONES.forEach(function (b) {
    if (b.id === 'super') {
      poner(b.el, 'listo', listo);
      poner(b.el, 'tenue', !listo);
    } else if (b.id === 'especial' && c) {
      poner(b.el, 'tenue', c.l[0].energia < c.l[0].p.especial.costo);
    }
  });
}

/* main.js no avanza con est.sinFoco: se reutilizan sus escuchas de blur y focus */
function cuadro() {
  window.requestAnimationFrame(cuadro);
  var est = estado();
  if (!est) return;
  actualizar();
  if (girar || document.hidden) {
    if (!est.sinFoco) window.dispatchEvent(new Event('blur'));
  } else if (est.sinFoco && document.hasFocus()) {
    window.dispatchEvent(new Event('focus'));
  }
}

/* ---------- Arranque ---------- */

function crear(padre, etiqueta, id, clase, texto) {
  var el = document.createElement(etiqueta);
  if (id) el.id = id;
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  padre.appendChild(el);
  return el;
}

function montar() {
  lienzo = document.getElementById('lienzo');

  caja = crear(document.body, 'div', 'tactil');
  base = crear(caja, 'div', 'palanca');
  pomo = crear(base, 'div', 'pomo');
  var esquina = crear(caja, 'div', 'esquina');
  BOTONES.forEach(function (b) {
    b.el = crear(b.id === 'pausa' ? caja : esquina, 'div', 'boton-' + b.id, 'boton', b.texto);
  });

  aviso = crear(document.body, 'div', 'giro');
  crear(aviso, 'p', '', '', 'GIRA TU TELÉFONO');
  var raiz = document.documentElement;
  if (raiz.requestFullscreen || raiz.webkitRequestFullscreen) {
    crear(aviso, 'button', '', '', 'PANTALLA COMPLETA').addEventListener('click', function () {
      if (document.fullscreenElement || document.webkitFullscreenElement) bloquearGiro();
      else pantallaCompleta();
    });
  }
  crear(aviso, 'button', '', '', 'Jugar en vertical').addEventListener('click', function () {
    aceptaVertical = true;
    raiz.classList.add('vertical');
    actualizar();
  });

  window.addEventListener('pointerdown', alBajar);
  window.addEventListener('pointermove', alMover);
  window.addEventListener('pointerup', alSubir);
  window.addEventListener('pointercancel', alCancelar);
  window.addEventListener('touchend', iniciarAudio);
  window.addEventListener('blur', function () { soltarDedos(); toque = null; });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) window.dispatchEvent(new Event('blur'));
  });
  /* sin scroll, zoom, selección ni menú contextual (salvo en el aviso, que usa click) */
  ['touchstart', 'touchmove', 'gesturestart', 'dblclick', 'contextmenu'].forEach(function (tipo) {
    document.addEventListener(tipo, function (e) {
      if (!enAviso(e.target)) e.preventDefault();
    }, { passive: false });
  });
  window.requestAnimationFrame(cuadro);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
else montar();
})();
