(function () {
'use strict';
var BL = window.BL = window.BL || {};
var PASO = 1000 / 60;

function arrancar() {
  var lienzo = document.getElementById('lienzo'), ctx = lienzo.getContext('2d');
  var P = BL.pantallas, est = P.estado;
  var acum = 0, antes = null, parado = false;

  BL.imagenes = {}; BL.caras = {}; BL.atlas = {};
  var lista = [['mapa', 'img/mapa.png', BL.imagenes], ['fondo_titulo', 'img/fondo_titulo.jpg', BL.imagenes]];
  BL.datos.orden.concat(BL.datos.jefes, BL.datos.pitucos).forEach(function (id) {
    var p = BL.datos.personajes[id];
    lista.push([id, p.sprite, BL.imagenes, true]);
    lista.push([id, p.cara, BL.caras]);
    if (BL.poses && BL.poses[id]) lista.push([id, BL.poses[id].img, BL.atlas, 'atlas']);
  });
  est.total = lista.length;
  lista.forEach(function (it) {
    var img = new Image();
    img.onload = function () {
      it[2][it[0]] = img;
      if (it[3] === 'atlas') BL.animador.registrarAtlas(it[0], img);
      else if (it[3]) BL.animador.registrarImagen(it[0], img);
      est.cargadas++;
    };
    img.onerror = function () { console.warn('No se pudo cargar ' + it[1]); est.cargadas++; };
    img.src = it[1];
  });

  BL.entrada.conectar(window);
  var silencio = false;
  BL.entrada.alPulsar(function (codigo, repetida) {
    if (repetida) return;
    if (codigo === 'KeyM') {
      silencio = !silencio;
      BL.efectos.audio('silenciar', silencio);
    }
    if (codigo === 'F2') est.cajas = !est.cajas;
  });
  window.addEventListener('blur', function () {
    est.sinFoco = true;
    BL.entrada.soltarTodo();
    P.pausar();
    BL.efectos.audio('pausar', true);
  });
  window.addEventListener('focus', function () {
    est.sinFoco = false;
    if (!est.pausa) BL.efectos.audio('pausar', false);
  });

  function cuadro(ahora) {
    window.requestAnimationFrame(cuadro);
    if (antes === null) antes = ahora;
    var dt = ahora - antes;
    antes = ahora;
    if (!parado && !est.sinFoco) {
      acum += Math.min(dt, PASO * 5);
      var n = 0;
      while (acum >= PASO && n < 5) { P.paso(); acum -= PASO; n++; }
      if (n === 5) acum = 0;
    }
    P.dibujar(ctx);
  }
  window.requestAnimationFrame(cuadro);

  if (/[?&]debug=1\b/.test(window.location.search)) {
    BL.prueba = {
      irA: function (pantalla, o) {
        o = o || {};
        if (o.p1) est.p1 = o.p1;
        if (o.p2) est.p2 = o.p2;
        if (o.modo) est.modo = o.modo;
        if (o.nivel) est.nivel = o.nivel;
        est.sede = o.sede || BL.datos.personajes[est.p2].sede;
        est.arcade = null;
        BL.entrada.soltarTodo();
        if (pantalla === 'combate') {
          P.crearCombate();
          P.ir('combate');
        } else if (pantalla === 'seleccion') P.abrirSeleccion();
        else if (pantalla === 'vs' && est.modo === 'arcade') P.iniciarArcade(est.p1);
        else {
          if (pantalla === 'resultado') {
            est.resultado = { id: est.p1, lado: 0, perdedor: est.p2, frase: BL.textoLore(est.p1, 'frasesVictoria')[0] };
          }
          P.ir(pantalla);
        }
      },
      /* arcade desde el combate i (0..8; 7 y 8 son los jefes) */
      arcade: function (id, i) {
        est.modo = 'arcade';
        BL.entrada.soltarTodo();
        P.iniciarArcade(id, i);
      },
      avanzar: function (n) {
        for (var i = 0; i < (n || 1); i++) P.paso();
        P.dibujar(ctx);
      },
      estado: function () {
        var c = est.combate;
        return {
          pantalla: est.pantalla, pausa: est.pausa,
          fase: c ? c.fase : null, round: c ? c.round : 0, tiempo: c ? Math.ceil(c.tiempo / 60) : 0,
          victorias: c ? c.victorias.slice() : [0, 0],
          l: c ? c.l.map(function (l) {
            return { id: l.id, x: l.x, y: l.y, vida: l.vida, energia: l.energia, estado: l.estado, f: l.f, mira: l.mira,
              estados: { funado: l.funado, protAgarre: l.protAgarre, combo: l.combo, ataque: l.ataque } };
          }) : [],
          entidades: c ? c.entidades.map(function (e) { return { tipo: e.tipo, x: e.x, y: e.y, duenio: e.duenio.lado }; }) : []
        };
      },
      fijar: function (jug, o) {
        var c = est.combate;
        if (!c) return;
        var l = c.l[jug - 1];
        if (o.vida !== undefined) { l.vida = o.vida; l.vidaRastro = o.vida; }
        if (o.energia !== undefined) l.energia = o.energia;
        if (o.x !== undefined) l.x = o.x;
      },
      entrada: function (jug, o) { BL.entrada.fijarVirtual(jug, o); },
      /* llena la barra y lanza el súper del jugador 1 o 2 (avanzar() para verlo) */
      super: function (jug) {
        var c = est.combate;
        if (!c || c.fase !== 'pelea') return false;
        var l = c.l[(jug || 1) - 1];
        l.energia = 100;
        BL.super.pedir(l);
        return true;
      },
      pausarBucle: function (v) { parado = !!v; acum = 0; }
    };
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
BL.arrancar = arrancar;
})();
