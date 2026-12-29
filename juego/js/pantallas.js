(function () {
'use strict';
var BL = window.BL = window.BL || {};

var movil = !!(BL.tactil && BL.tactil.movil);
var AVISO = 'Parodia amistosa. Frases y finales son ficción.';
var MODOS = [['arcade', 'ARCADE (1J vs CPU)'], ['versus', 'VERSUS (2J)'], ['entrenamiento', 'ENTRENAMIENTO'],
  ['controles', 'CONTROLES'], ['creditos', 'CRÉDITOS'], ['dificultad', 'DIFICULTAD']];
if (movil) {
  MODOS = MODOS.filter(function (m) { return m[0] !== 'versus'; }).map(function (m) {
    return m[0] === 'arcade' ? ['arcade', 'ARCADE'] : m;
  });
}
var NIVELES = ['facil', 'normal', 'dificil'];
var NOMBRE_NIVEL = { facil: 'FÁCIL', normal: 'NORMAL', dificil: 'DIFÍCIL' };
var PANTALLAS_TODO = { carga: 1, titulo: 1, controles: 1, creditos: 1, jefe: 1, vs: 1, final: 1 };
var PAUSA_IDS = ['continuar', 'seleccion', 'menu'];
var RES_IDS = ['revancha', 'seleccion', 'menu'];

var P = BL.pantallas = {};
var est = P.estado = {
  pantalla: 'carga', t: 0, modo: 'arcade', nivel: 'normal', cursor: 0,
  sel: [{ i: 0, listo: false }, { i: 1, listo: false }], p1: 'alex', p2: 'gianna', sede: 'lima',
  combate: null, arcade: null, pausa: false, sinFoco: false, pausaCursor: 0, cargadas: 0, total: 1, pagina: 0, cajas: false
};

/* ---------- selección: los 8, Merlín y Kevin, y los pitucos ---------- */
function tertulia() { return BL.datos.orden.concat(BL.datos.jefes); }
function roster() { return tertulia().concat(BL.datos.pitucos); }
function esPituco(id) { return BL.datos.pitucos.indexOf(id) >= 0; }
/* rejilla de selección: índices de roster() en la tertulia (dos filas) y los pitucos (tercera) */
function filas() {
  var n = tertulia().length, c = Math.ceil(n / 2), o = roster(), res = [[], [], []];
  o.forEach(function (id, i) { res[i < c ? 0 : i < n ? 1 : 2].push(i); });
  return res;
}
function mover(i, mm) {
  var f = filas(), y = 0;
  while (f[y].indexOf(i) < 0) y++;
  var x = f[y].indexOf(i), n = f[y].length;
  if (mm.izq) x = (x + n - 1) % n;
  if (mm.der) x = (x + 1) % n;
  if (mm.arr) y = (y + f.length - 1) % f.length;
  if (mm.aba) y = (y + 1) % f.length;
  return f[y][Math.min(x, f[y].length - 1)];
}

/* ---------- textos ---------- */
function generico(id, campo) {
  var p = BL.datos.personajes[id];
  var g = {
    apodo: 'El del especial ' + p.especial.nombre,
    resumen: 'Contendiente del Torneo de la Tertulia. Su especial es ' + p.especial.nombre + '.',
    fraseInicio: '¡Que empiece la tertulia!',
    frasesVictoria: ['¡Buena ronda! La próxima invito el café.', 'Capítulo cerrado, sin rencores.', 'Gran partida. ¿Otra?'],
    fraseDerrota: 'Releeré la jugada y volveré.',
    fraseJefe: 'Una pregunta más antes de cerrar la tertulia.',
    fraseLibrero: 'Una pregunta más antes de cerrar la tertulia.',
    final: ['El torneo termina y ' + p.nombre + ' recibe un marcapáginas de oro.',
      'Con él abre una biblioteca donde los libros se devuelven solos.',
      'Desde entonces, cada tertulia empieza con un brindis de chicha morada.'],
    fuentes: []
  };
  return g[campo];
}
BL.textoLore = function (id, campo) {
  var v = BL.lore && BL.lore[id] && BL.lore[id][campo];
  if (v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length)) return generico(id, campo);
  return v;
};

function esc(ctx, msg, x, y, tam, color, al, ancho) { BL.efectos.escribir(ctx, msg, x, y, tam, color, al, ancho); }
function parrafo(ctx, texto, x, y, ancho, tam, color, al, maxLineas) {
  var porLinea = Math.max(8, Math.floor(ancho / (tam * .61)));
  var lineas = [''];
  String(texto).split(/\s+/).forEach(function (w) {
    var u = lineas[lineas.length - 1];
    if (u && (u + ' ' + w).length > porLinea) lineas.push(w);
    else lineas[lineas.length - 1] = u ? u + ' ' + w : w;
  });
  if (maxLineas && lineas.length > maxLineas) {
    lineas.length = maxLineas;
    lineas[maxLineas - 1] += '…';
  }
  lineas.forEach(function (l, i) { esc(ctx, l, x, y + i * tam * 1.25, tam, color, al, ancho); });
  return y + lineas.length * tam * 1.25;
}

function degradado(ctx, a, b) {
  var g = ctx.createLinearGradient(0, 0, 0, 540);
  g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 540);
}
/* lomos de libros decorativos */
/* mismo arte del título, oscurecido para que se lean las opciones */
function fondoMenu(ctx, oscuro, respaldo) {
  var f = BL.imagenes.fondo_titulo;
  if (!f || !f.width) { degradado(ctx, '#171334', respaldo); return false; }
  ctx.drawImage(f, 0, 0, 960, 540);
  ctx.fillStyle = 'rgba(14,10,34,' + oscuro + ')'; ctx.fillRect(0, 0, 960, 540);
  return true;
}
function estante(ctx, y, t) {
  var colores = ['#8d3b4a', '#355c7d', '#6c8c5a', '#c08a3e', '#5f4b8b'];
  var x = -((t * .4) % 300), i = 0;
  ctx.save(); ctx.globalAlpha = .55;
  while (x < 1260) {
    var n = ((x + (t * .4) % 300) / 30 | 0) % 10;
    var w = 18 + (n * 7) % 16, h = 40 + (n * 13) % 34;
    ctx.fillStyle = colores[n % 5]; ctx.fillRect(x, y - h, w, h);
    ctx.fillStyle = '#e9d8a6'; ctx.fillRect(x, y - h + 8, w, 3);
    x += 30; if (++i > 60) break;
  }
  ctx.globalAlpha = 1; ctx.fillStyle = '#4a3226'; ctx.fillRect(0, y, 960, 8);
  ctx.restore();
}
function cara(ctx, id, x, y, w, h) {
  var p = BL.datos.personajes[id], img = BL.caras && BL.caras[id];
  ctx.fillStyle = p.color; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  if (img) ctx.drawImage(img, 9, 13, 57, 63, x, y, w, h);
}
function sprite(ctx, id, x, pie, alto, mira, t) {
  var p = BL.datos.personajes[id], img = BL.imagenes && BL.imagenes[id], r = p.recorte;
  var h = alto * (p.alturaPx / 270) * (1 + .012 * Math.sin(t / 8)), w = r.w * h / r.h;
  var hoja = BL.animador.atlas(id);
  ctx.save();
  ctx.translate(x, pie);
  if (hoja) {
    /* la guardia del atlas mira a la derecha */
    var fr = BL.poses[id].frames.guardia, s = h / BL.poses[id].altoGuardia;
    if (mira < 0) ctx.scale(-1, 1);
    ctx.drawImage(hoja, fr.x, fr.y, fr.w, fr.h, -fr.ax * s, -fr.ay * s, fr.w * s, fr.h * s);
    ctx.restore();
    return;
  }
  if (mira !== p.miraBase) ctx.scale(-1, 1);
  if (img) ctx.drawImage(img, r.x, r.y, r.w, r.h, -w / 2, -h, w, h);
  else { ctx.fillStyle = p.color; ctx.fillRect(-w / 2, -h, w, h); }
  ctx.restore();
}

/* ---------- navegación ---------- */
function musica(id) { BL.efectos.audio('musica', id); }
function ir(nombre) {
  est.pantalla = nombre; est.t = 0; est.pausa = false;
  BL.efectos.limpiar();
  if (!est.sinFoco) BL.efectos.audio('pausar', false);
  if (nombre === 'titulo' || nombre === 'modo' || nombre === 'controles' || nombre === 'creditos') musica('titulo');
  else if (nombre === 'seleccion') musica('seleccion');
  else if (nombre === 'jefe' || (nombre === 'vs' && est.arcade && esJefe(est.p2))) musica(BL.datos.sedes[est.sede].musica);
  else if (nombre === 'vs') musica('vs');
  else if (nombre === 'combate') musica(BL.datos.sedes[est.combate.sede].musica);
  else if (nombre === 'resultado') musica('victoria');
  else if (nombre === 'continuar') musica('continuar');
  else if (nombre === 'final') { musica('final'); est.pagina = 0; }
  if (nombre !== 'combate' && nombre !== 'resultado') { if (nombre !== 'continuar' && nombre !== 'vs') est.combate = null; }
  if (nombre === 'combate' && est.sinFoco) pausar();
}
function sfx(id) { BL.efectos.sfx(id); }

function nivelActual() {
  return { nombre: est.nivel, mult: est.arcade ? 1 + .05 * est.arcade.i : 1 };
}
function crearCombate(modo) {
  est.combate = new BL.Combate(est.p1, est.p2, { sede: est.sede, modo: modo || est.modo, nivel: nivelActual() });
  /* Merlín y Kevin pelean como uno más; solo como jefe del arcade conservan su vida y segunda fase */
  est.combate.l.forEach(function (l, i) {
    if (!l.p.normal || (est.arcade && i === 1)) return;
    l.p = Object.assign(Object.create(l.p), l.p.normal, { fase2: null });
    l.vida = l.vidaRastro = l.p.vida;
  });
  return est.combate;
}
function barajar(a) {
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function fijarSede() {
  var a = est.arcade;
  est.sede = (a && a.sedes && a.sedes[a.i]) || BL.datos.personajes[est.p2].sede;
  if (BL.escenarios && BL.escenarios.preparar) { try { BL.escenarios.preparar(est.sede); } catch (e) { console.warn(e); } }
}
function prepararVs() { fijarSede(); ir('vs'); }
function esJefe(id) { return BL.datos.jefes.indexOf(id) >= 0; }
/* rival que toca en el arcade: los jefes entran con su pantalla de presentación */
function siguienteRival() {
  est.p2 = est.arcade.rivales[est.arcade.i];
  if (!esJefe(est.p2)) { prepararVs(); return; }
  fijarSede();
  ir('jefe');
}
function iniciarArcade(id, desde) {
  var ultimo = id === 'librero' ? 'matt' : 'librero';
  /* 6 rivales barajados: 3 + 3 pitucos; si juegas con un pituco, 4 de la tertulia + los otros 2 */
  var otros = BL.datos.pitucos.filter(function (x) { return x !== id; });
  var deTertulia = barajar(BL.datos.orden.filter(function (x) { return x !== id && x !== ultimo; }));
  var resto = barajar(deTertulia.slice(0, 6 - otros.length).concat(otros));
  resto.push(ultimo);
  /* quien juega con un jefe no pelea contra sí mismo */
  var jefes = BL.datos.jefes.filter(function (x) { return x !== id; });
  var rivales = resto.concat(jefes);
  /* el primer pituco pelea en su sede; los demás, en la de un tertuliano que no sale, para no repetir fondo ni canción */
  var libres = barajar(BL.datos.orden.filter(function (x) { return rivales.indexOf(x) < 0; }));
  var primero = true;
  var sedes = rivales.map(function (x) {
    if (!esPituco(x) || primero) { if (esPituco(x)) primero = false; return BL.datos.personajes[x].sede; }
    return BL.datos.personajes[libres.pop()].sede;
  });
  est.arcade = { id: id, rivales: rivales, sedes: sedes, i: desde || 0 };
  est.p1 = id;
  siguienteRival();
}
function empezarCombate() { crearCombate(); ir('combate'); }

function abrirSeleccion() {
  if (movil && est.modo === 'versus') est.modo = 'arcade';
  est.arcade = null;
  est.sel = [{ i: est.sel[0].i, listo: false }, { i: est.sel[1].i, listo: false }];
  ir('seleccion');
}

function finCombate() {
  var c = est.combate;
  if (est.modo === 'arcade' && c.ganador === 1) {
    est.fraseJefeGana = null;
    if (esJefe(c.l[1].id)) {
      var burlas = BL.textoLore(c.l[1].id, 'frasesVictoria');
      est.fraseJefeGana = burlas[Math.floor(Math.random() * burlas.length)];
    }
    est.cursor = 0; ir('continuar'); return;
  }
  var g = c.l[c.ganador];
  var frases = BL.textoLore(g.id, 'frasesVictoria');
  est.resultado = { id: g.id, lado: c.ganador, frase: frases[Math.floor(Math.random() * frases.length)], perdedor: c.l[1 - c.ganador].id };
  est.cursor = 0;
  ir('resultado');
}

/* ---------- lógica por paso ---------- */
var logica = {
  carga: function (m) {
    if (est.cargadas >= est.total && (m.ok || BL.entrada.algunaNueva())) ir('titulo');
  },
  titulo: function (m) { if (m.ok) { sfx('elegir'); est.cursor = 0; ir('modo'); } },
  modo: function (m) {
    if (m.arr) { est.cursor = (est.cursor + MODOS.length - 1) % MODOS.length; sfx('mover'); }
    if (m.aba) { est.cursor = (est.cursor + 1) % MODOS.length; sfx('mover'); }
    var clave = MODOS[est.cursor][0];
    if (clave === 'dificultad' && (m.izq || m.der || m.ok)) {
      var n = NIVELES.indexOf(est.nivel) + (m.izq ? 2 : 1);
      est.nivel = NIVELES[n % 3]; sfx('mover'); return;
    }
    if (m.atras) { sfx('atras'); ir('titulo'); return; }
    if (m.ok) {
      sfx('elegir');
      if (clave === 'controles' || clave === 'creditos') { ir(clave); return; }
      est.modo = clave; abrirSeleccion();
    }
  },
  controles: function (m) { if (m.ok || m.atras) { sfx('atras'); ir('modo'); } },
  creditos: function (m) { if (est.t > 30 && (m.ok || m.atras)) { sfx('atras'); est.cursor = 0; ir(est.arcade ? 'titulo' : 'modo'); est.arcade = null; } },
  seleccion: function (m) {
    var versus = est.modo === 'versus';
    if (BL.entrada.menu().pausa) { sfx('atras'); est.cursor = 0; ir('modo'); return; }
    var lista = versus ? [BL.entrada.menu(1), BL.entrada.menu(2)] : [m];
    lista.forEach(function (mm, j) {
      var s = est.sel[j];
      if (!s.listo) {
        var i = mover(s.i, mm);
        if (i !== s.i) { s.i = i; sfx('mover'); }
        if (mm.ok) { s.listo = est.t + 1; sfx('elegir'); }
        else if (mm.atras && !mm.pausa) { sfx('atras'); est.cursor = 0; ir('modo'); }
      } else if (mm.atras) { s.listo = false; sfx('atras'); }
    });
    if (est.pantalla !== 'seleccion') return;
    var o = roster();
    if (versus) {
      var a = est.sel[0], b = est.sel[1];
      if (a.listo && b.listo && est.t - Math.max(a.listo, b.listo) > 20) { est.p1 = o[a.i]; est.p2 = o[b.i]; prepararVs(); }
    } else if (est.sel[0].listo && est.t - est.sel[0].listo > 20) {
      var id = o[est.sel[0].i];
      if (est.modo === 'arcade') iniciarArcade(id);
      else {
        /* entrenamiento: el muñeco es el siguiente de la rejilla */
        est.p1 = id; est.p2 = o[(est.sel[0].i + 1) % o.length]; prepararVs();
      }
    }
  },
  jefe: function (m) { if (est.t >= 300 || (est.t > 30 && m.ok)) { sfx('elegir'); prepararVs(); } },
  vs: function (m) { if (est.t >= 180 || (est.t > 20 && m.ok)) empezarCombate(); },
  combate: function (m) {
    var c = est.combate;
    if (est.pausa) {
      if (m.pausa) { reanudar(); return; }
      if (m.arr) { est.pausaCursor = (est.pausaCursor + 2) % 3; sfx('mover'); }
      if (m.aba) { est.pausaCursor = (est.pausaCursor + 1) % 3; sfx('mover'); }
      if (m.ok) {
        sfx('elegir');
        if (est.pausaCursor === 0) reanudar();
        else if (est.pausaCursor === 1) abrirSeleccion();
        else { est.arcade = null; est.cursor = 0; ir('modo'); }
      }
      return;
    }
    if (m.pausa) { pausar(); return; }
    c.paso();
    if (c.terminado) finCombate();
  },
  resultado: function (m) {
    if (est.t < 40) return;
    if (est.modo === 'arcade') {
      if (m.ok || est.t > 420) {
        est.arcade.i++;
        if (est.arcade.i >= est.arcade.rivales.length) ir('final');
        else siguienteRival();
      }
      return;
    }
    if (m.arr) { est.cursor = (est.cursor + 2) % 3; sfx('mover'); }
    if (m.aba) { est.cursor = (est.cursor + 1) % 3; sfx('mover'); }
    if (m.ok) {
      sfx('elegir');
      if (est.cursor === 0) prepararVs();
      else if (est.cursor === 1) abrirSeleccion();
      else { est.cursor = 0; ir('modo'); }
    }
  },
  continuar: function (m) {
    if (m.ok && est.t > 20) { sfx('elegir'); empezarCombate(); return; }
    if (est.t % 60 === 0 && est.t < 600) sfx('tic');
    if (est.t >= 600) { est.arcade = null; ir('titulo'); }
  },
  final: function (m) {
    if ((m.ok && est.t > 30) || est.t > 600) {
      est.t = 0; est.pagina++; sfx('mover');
      if (est.pagina >= BL.textoLore(est.p1, 'final').length) ir('creditos');
    }
  }
};

function pausar() {
  if (est.pantalla !== 'combate' || est.pausa) return;
  est.pausa = true; est.pausaCursor = 0;
  BL.efectos.audio('pausar', true);
}
function reanudar() { est.pausa = false; BL.entrada.soltarTodo(); BL.efectos.audio('pausar', false); }

/* ---------- zonas táctiles ---------- */
function zonas() {
  if (!movil) return [];
  var p = est.pantalla, res = [];
  if (PANTALLAS_TODO[p] || (p === 'resultado' && est.modo === 'arcade')) {
    return [{ id: 'todo', x: 0, y: 0, w: 960, h: 540 }];
  }
  if (p === 'modo') {
    res.push({ id: 'atras', x: 12, y: 12, w: 130, h: 60 });
    MODOS.forEach(function (it, i) {
      res.push({ id: it[0], x: 280, y: 130 + 72 * i - 31, w: 400, h: 62 });
    });
    return res;
  }
  if (p === 'seleccion') {
    res.push({ id: 'atras', x: 12, y: 12, w: 130, h: 60 });
    var o = roster(), ys = [80, 184, 308];
    filas().forEach(function (fila, fy) {
      var x0 = 640 - fila.length * 60;
      fila.forEach(function (idx, fx) {
        res.push({ id: o[idx], x: x0 + fx * 120, y: ys[fy] - 6, w: 120, h: 104 });
      });
    });
    res.push({ id: 'pelear', x: 640, y: 424, w: 300, h: 84 });
    return res;
  }
  if (p === 'combate') {
    if (!est.pausa) return [];
    PAUSA_IDS.forEach(function (id, i) {
      res.push({ id: id, x: 280, y: 250 + 84 * i - 35, w: 400, h: 70 });
    });
    return res;
  }
  if (p === 'resultado') {
    RES_IDS.forEach(function (id, i) {
      res.push({ id: id, x: 420, y: 380 + 62 * i - 30, w: 400, h: 60 });
    });
    return res;
  }
  if (p === 'continuar') {
    return [
      { id: 'repetir', x: 370, y: 350, w: 230, h: 70 },
      { id: 'salir', x: 620, y: 350, w: 210, h: 70 }
    ];
  }
  return [];
}

function dentro(p, z) {
  return p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h;
}

function aplicarToque(toque, m) {
  if (!toque) return;
  var p = est.pantalla;
  if (PANTALLAS_TODO[p] || (p === 'resultado' && est.modo === 'arcade')) {
    m.ok = true;
    return;
  }
  var zs = zonas(), hit = null, i;
  for (i = 0; i < zs.length; i++) {
    if (dentro(toque, zs[i])) { hit = zs[i]; break; }
  }
  if (!hit) return;
  if (p === 'modo') {
    if (hit.id === 'atras') { m.atras = true; return; }
    for (i = 0; i < MODOS.length; i++) {
      if (MODOS[i][0] === hit.id) { est.cursor = i; m.ok = true; return; }
    }
    return;
  }
  if (p === 'seleccion') {
    if (hit.id === 'atras') { m.atras = true; return; }
    if (est.sel[0].listo) return;
    if (hit.id === 'pelear') { m.ok = true; return; }
    var idx = roster().indexOf(hit.id);
    if (idx >= 0) {
      if (idx !== est.sel[0].i) { est.sel[0].i = idx; sfx('mover'); }
      else m.ok = true;
    }
    return;
  }
  if (p === 'combate' && est.pausa) {
    i = PAUSA_IDS.indexOf(hit.id);
    if (i >= 0) { est.pausaCursor = i; m.ok = true; }
    return;
  }
  if (p === 'resultado') {
    i = RES_IDS.indexOf(hit.id);
    if (i >= 0) { est.cursor = i; m.ok = true; }
    return;
  }
  if (p === 'continuar') {
    if (hit.id === 'repetir') { m.ok = true; return; }
    if (hit.id === 'salir' && est.t > 40) { /* que un toque del combate no saque del arcade */ sfx('atras'); est.arcade = null; ir('titulo'); }
  }
}

/* ---------- dibujo ---------- */
function boton(ctx, z, texto, activo, tam, borde) {
  ctx.save();
  ctx.fillStyle = activo ? 'rgba(34,24,62,.88)' : 'rgba(18,13,31,.78)';
  ctx.fillRect(z.x, z.y, z.w, z.h);
  ctx.strokeStyle = borde || (activo ? '#ffd23f' : '#3ee6e0');
  ctx.lineWidth = activo ? 3 : 2;
  ctx.strokeRect(z.x + 1, z.y + 1, z.w - 2, z.h - 2);
  esc(ctx, texto, z.x + z.w / 2, z.y + z.h / 2, tam || 24, activo ? '#ffd23f' : '#fff', 'center', z.w - 20);
  ctx.restore();
}
function opciones(ctx, lista, cursor, y, paso, tam) {
  lista.forEach(function (txt, i) {
    var sel = i === cursor;
    esc(ctx, (sel ? '▶ ' : '') + txt + (sel ? ' ◀' : ''), 480, y + i * paso, sel ? tam + 4 : tam, sel ? '#ffd23f' : '#ddd');
  });
}

var dibujo = {
  carga: function (ctx) {
    degradado(ctx, '#171334', '#3a2350');
    esc(ctx, 'EL TORNEO DE LA TERTULIA', 480, 200, 48, '#ffd23f');
    var k = est.total ? est.cargadas / est.total : 1;
    ctx.fillStyle = '#120d1f'; ctx.fillRect(280, 300, 400, 18);
    ctx.fillStyle = '#3ee6e0'; ctx.fillRect(283, 303, 394 * k, 12);
    if (k >= 1) { if (est.t % 60 < 42) esc(ctx, movil ? 'TOCA PARA EMPEZAR' : 'PULSA UNA TECLA', 480, 370, 28, '#fff'); }
    else esc(ctx, 'CARGANDO…', 480, 370, 24, '#fff');
  },
  titulo: function (ctx) {
    var t = est.t;
    var fondo = BL.imagenes.fondo_titulo;
    if (fondo && fondo.width) {
      ctx.drawImage(fondo, 0, 0, 960, 540);
      var velo = ctx.createLinearGradient(0, 0, 0, 260); // para que se lea el título
      velo.addColorStop(0, 'rgba(12,8,32,.4)'); velo.addColorStop(1, 'rgba(12,8,32,0)');
      ctx.fillStyle = velo; ctx.fillRect(0, 0, 960, 260);
      ctx.fillStyle = 'rgba(12,8,32,.28)';
      ctx.fillRect(0, 505, 960, 35);
    } else { degradado(ctx, '#171334', '#a14d5b'); estante(ctx, 500, t); }
    /* puestos sobre el piso despejado del arte (lejos de piedras, velas y muebles), en dos filas: [id, x, pies, mira] */
    [['gianna', 232, 468, 1], ['lucho', 368, 468, 1], ['librero', 656, 468, -1], ['matt', 792, 468, -1],
      ['alex', 165, 498, 1], ['amigable', 300, 498, 1], ['sofia', 588, 498, -1], ['francisco', 724, 498, -1]].forEach(function (q, i) {
      var atras = q[2] < 480;
      ctx.fillStyle = 'rgba(10,4,20,.3)'; ctx.beginPath(); ctx.ellipse(q[1], q[2] - 1, 50, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(10,4,20,.45)'; ctx.beginPath(); ctx.ellipse(q[1], q[2] - 2, 34, 5, 0, 0, Math.PI * 2); ctx.fill();
      sprite(ctx, q[0], q[1], q[2], atras ? 160 : 176, q[3], t + i * 9);
    });
    esc(ctx, 'EL TORNEO', 480, 95 + Math.sin(t / 30) * 4, 72, '#ffd23f');
    esc(ctx, 'DE LA TERTULIA', 480, 165, 36, '#fff');
    if (t % 60 < 42) esc(ctx, movil ? 'TOCA PARA EMPEZAR' : 'PULSA ENTER', 480, 300, 30, '#3ee6e0');
    esc(ctx, AVISO, 480, 522, 16, '#fff');
  },
  modo: function (ctx) {
    if (!fondoMenu(ctx, .62, '#4b2d5f')) estante(ctx, 520, est.t);
    esc(ctx, 'MODO DE JUEGO', 480, 70, 40, '#ffd23f');
    if (movil) {
      zonas().forEach(function (z, idx) {
        if (z.id === 'atras') { boton(ctx, z, 'ATRÁS', false, 20); return; }
        var i = idx - 1, m = MODOS[i];
        var txt = m[0] === 'dificultad' ? 'DIFICULTAD: ‹ ' + NOMBRE_NIVEL[est.nivel] + ' ›' : m[1];
        boton(ctx, z, txt, i === est.cursor, 24);
      });
      return;
    }
    opciones(ctx, MODOS.map(function (m) {
      return m[0] === 'dificultad' ? 'DIFICULTAD: ‹ ' + NOMBRE_NIVEL[est.nivel] + ' ›' : m[1];
    }), est.cursor, 150, 50, 26);
    esc(ctx, 'W/S o ↑/↓ para elegir · Enter para aceptar · Esc atrás', 480, 460, 16, '#bbb');
  },
  controles: function (ctx) {
    fondoMenu(ctx, .78, '#2d4a5f');
    esc(ctx, 'CONTROLES', 480, 50, 40, '#ffd23f');
    if (movil) {
      var tabla = [['ACCIÓN', 'CÓMO'], ['Moverse', 'palanca a los lados'], ['Saltar', 'palanca arriba'],
        ['Agacharse', 'palanca abajo'], ['Golpe, Patada, Especial', 'su botón'],
        ['Golpe bajo / Barrido', 'palanca abajo + GOLPE / PATADA'], ['Agarre', 'botón AGARRE, cerca del rival'],
        ['Bloquear', 'palanca hacia atrás'], ['Bloqueo bajo', 'atrás y abajo'],
        ['Súper', 'botón SÚPER con la barra al 100 %'], ['Pausa', 'botón de arriba']];
      tabla.forEach(function (f, i) {
        var y = 108 + i * 34;
        esc(ctx, f[0], 110, y, 20, i ? '#9be7ff' : '#ffd23f', 'left', 340);
        esc(ctx, f[1], 470, y, 20, i ? '#fff' : '#ffd23f', 'left', 430);
      });
      esc(ctx, 'Toca para volver', 480, 510, 16, '#bbb');
      return;
    }
    var filas = [['ACCIÓN', 'JUGADOR 1', 'JUGADOR 2'], ['Moverse', 'A / D', '← / →'], ['Saltar', 'W', '↑'], ['Agacharse', 'S', '↓'],
      ['Golpe', 'F', 'K  (Num 1)'], ['Patada', 'G', 'L  (Num 2)'], ['Especial', 'H', 'Ñ  (Num 3)'], ['Agarre (cerca)', 'F + G', 'K + L'],
      ['Bloquear', 'atrás', 'atrás'], ['Bloqueo bajo', 'atrás + S', 'atrás + ↓'],
      ['Súper (barra 100%)', 'S, S, F', '↓, ↓, K']];
    filas.forEach(function (f, i) {
      var y = 108 + i * 34;
      esc(ctx, f[0], 150, y, 20, i ? '#9be7ff' : '#ffd23f', 'left');
      esc(ctx, f[1], 540, y, 20, i ? '#fff' : '#ffd23f');
      esc(ctx, f[2], 760, y, 20, i ? '#fff' : '#ffd23f');
    });
    esc(ctx, 'Esc pausa · M silencio · F2 ver cajas', 480, 475, 18, '#ddd');
    esc(ctx, 'Enter para volver', 480, 510, 16, '#bbb');
  },
  creditos: function (ctx) {
    if (!fondoMenu(ctx, .7, '#5f2d4a')) estante(ctx, 520, est.t);
    esc(ctx, 'CRÉDITOS', 480, 70, 40, '#ffd23f');
    ['EL TORNEO DE LA TERTULIA', 'Un juego de pelea amistoso y original',
      'Gracias a la tertulia por prestar sus personajes', 'Programación, música y escenarios hechos en casa', 'GitHub: github.com/JesusKCC', AVISO
    ].forEach(function (s, i) { esc(ctx, s, 480, 160 + i * 42, i === 5 ? 20 : 22, i === 5 ? '#3ee6e0' : i === 4 ? '#ffd23f' : '#fff'); });
    esc(ctx, movil ? 'Toca para volver' : 'Enter para volver', 480, 440, 16, '#bbb');
  },
  seleccion: function (ctx) {
    var o = roster(), versus = est.modo === 'versus', t = est.t;
    fondoMenu(ctx, .68, '#33305e');
    esc(ctx, 'ELIGE TU LUCHADOR', 480, 30, 34, '#ffd23f');
    if (movil) {
      var s0 = est.sel[0], selId = o[s0.i];
      esc(ctx, 'PITUCOS MARRONES', 640, 291, 14, '#e8b64c');
      zonas().forEach(function (z) {
        if (z.id === 'atras') { boton(ctx, z, 'ATRÁS', false, 20); return; }
        if (z.id === 'pelear') { boton(ctx, z, '¡PELEAR!', true, 30); return; }
        var fx = z.x + 18, fy = z.y + 6;
        cara(ctx, z.id, fx, fy, 84, 92);
        if (z.id === selId) {
          ctx.strokeStyle = '#ffd23f';
          ctx.lineWidth = s0.listo || t % 30 < 20 ? 5 : 2;
          ctx.strokeRect(fx - 6, fy - 6, 96, 104);
          esc(ctx, '1P', fx + 16, fy + 12, 16, '#ffd23f');
        }
      });
      fichaMovil(ctx, selId, s0);
      esc(ctx, 'SEDE: ' + BL.datos.sedes[BL.datos.personajes[selId].sede].nombre, 490, 466, 18, '#fff', 'center', 280);
      return;
    }
    var cw = 52, ch = 58, sep = 66, pos = [];
    filas().forEach(function (fila, y) {
      var x0 = 480 - ((fila.length - 1) * sep + cw) / 2;
      fila.forEach(function (i, x) { pos[i] = { x: x0 + x * sep, y: [62, 126, 208][y] }; });
    });
    esc(ctx, 'PITUCOS MARRONES', 480, 197, 14, '#e8b64c');
    o.forEach(function (id, i) {
      var x = pos[i].x, y = pos[i].y;
      cara(ctx, id, x, y, cw, ch);
      [0, 1].forEach(function (j) {
        if (j === 1 && !versus) return;
        var s = est.sel[j];
        if (s.i !== i) return;
        ctx.strokeStyle = j ? '#3ee6e0' : '#ffd23f';
        ctx.lineWidth = s.listo || t % 30 < 20 ? 5 : 2;
        var m = j ? 1 : 6;
        ctx.strokeRect(x - m, y - m, cw + 2 * m, ch + 2 * m);
        esc(ctx, j ? '2P' : '1P', x + (j ? cw - 12 : 14), y + 10, 16, j ? '#3ee6e0' : '#ffd23f');
      });
    });
    ficha(ctx, o[est.sel[0].i], 0, est.sel[0]);
    if (versus) ficha(ctx, o[est.sel[1].i], 1, est.sel[1]);
    else lore(ctx, o[est.sel[0].i]);
    mapa(ctx, BL.datos.personajes[o[est.sel[0].i]].sede, versus ? BL.datos.personajes[o[est.sel[1].i]].sede : null);
    esc(ctx, versus ? 'J1: WASD + F (G deshace)   J2: flechas + K (L deshace)   Esc: volver' : 'Mover: WASD o flechas · Elegir: Enter/F · Esc: volver', 480, 525, 14, '#bbb');
  },
  jefe: function (ctx) {
    var t = est.t, id = est.p2, p = BL.datos.personajes[id];
    var finales = est.arcade.rivales.filter(esJefe), n = finales.indexOf(id);
    var fondo = false;
    if (BL.escenarios && BL.escenarios.dibujarFondo) {
      try {
        BL.escenarios.dibujarFondo(ctx, est.sede, { t: t, camX: 220, ancho: 960, alto: 540, sueloY: 470, mundo: 1400, intensidad: 0 });
        fondo = true;
      } catch (e) { console.warn(e); }
    }
    if (!fondo) degradado(ctx, '#171334', '#6b2f4f');
    ctx.fillStyle = 'rgba(8,5,20,.6)'; ctx.fillRect(0, 0, 960, 540);
    /* el jefe entra deslizándose y en sombra */
    var k = Math.min(1, t / 30);
    ctx.save();
    ctx.globalAlpha = t < 30 ? .25 : 1;
    sprite(ctx, id, 720 + 320 * (1 - k) * (1 - k), 490, 380, -1, t);
    ctx.restore();
    esc(ctx, n ? 'QUEDA UNA ÚLTIMA DUDA' : 'LA TERTULIA AÚN NO TERMINA', 300, 46, 24, '#3ee6e0', 'center', 540);
    esc(ctx, 'JEFE FINAL ' + (n + 1) + ' DE ' + finales.length, 300, 84, 20, '#fff');
    esc(ctx, p.nombre, 300, 138, 52, '#ffd23f', 'center', 540);
    parrafo(ctx, BL.textoLore(id, 'apodo'), 300, 184, 500, 18, p.color2, 'center', 2);
    parrafo(ctx, BL.textoLore(id, 'resumen'), 300, 238, 500, 18, '#fff', 'center', 6);
    parrafo(ctx, '«' + BL.textoLore(id, est.p1 === 'librero' ? 'fraseLibrero' : 'fraseJefe') + '»', 300, 398, 500, 20, '#ffe9a8', 'center', 3);
    esc(ctx, AVISO, 300, 492, 14, '#c9c2e0', 'center', 540);
    if (t > 30) esc(ctx, movil ? 'Toca para seguir' : 'Enter para seguir', 300, 520, 18, '#3ee6e0');
  },
  vs: function (ctx) {
    var t = est.t, k = Math.min(1, t / 20);
    var a = BL.datos.personajes[est.p1], b = BL.datos.personajes[est.p2];
    degradado(ctx, '#171334', '#6b2f4f');
    ctx.fillStyle = a.color; ctx.globalAlpha = .35; ctx.fillRect(0, 0, 480 * k, 540);
    ctx.fillStyle = b.color; ctx.fillRect(960 - 480 * k, 0, 480 * k, 540); ctx.globalAlpha = 1;
    sprite(ctx, est.p1, -100 + 210 * k, 430, 300, 1, t);
    sprite(ctx, est.p2, 1060 - (esJefe(est.p2) ? 188 : 210) * k, 430, 300, -1, t + 20);
    cara(ctx, est.p1, 240, 100, 128, 141);
    cara(ctx, est.p2, 592, 100, 128, 141);
    esc(ctx, 'VS', 480, 175, 80, '#ffd23f');
    esc(ctx, a.nombre, 304, 268, 26, '#fff', 'center', 300);
    esc(ctx, b.nombre, 656, 268, 26, '#fff', 'center', 300);
    parrafo(ctx, '«' + BL.textoLore(est.p1, 'fraseInicio') + '»', 310, 310, 260, 18, '#ffe9a8', 'center', 5);
    parrafo(ctx, '«' + BL.textoLore(est.p2, 'fraseInicio') + '»', 650, 310, 260, 18, '#a8f4ff', 'center', 5);
    esc(ctx, 'SEDE: ' + BL.datos.sedes[est.sede].nombre, 480, 456, 28, '#fff');
    esc(ctx, BL.datos.sedes[est.sede].lugar, 480, 485, 18, '#ffd23f', 'center', 420);
    if (est.arcade) {
      var jefes = est.arcade.rivales.filter(esJefe), j = jefes.indexOf(est.p2);
      esc(ctx, j >= 0 ? 'JEFE FINAL ' + (j + 1) + ' DE ' + jefes.length
        : 'COMBATE ' + (est.arcade.i + 1) + ' DE ' + (est.arcade.rivales.length - jefes.length), 480, 40, 24, '#3ee6e0');
    }
    esc(ctx, movil ? 'Toca para saltar' : 'Enter para saltar', 480, 515, 14, '#bbb');
  },
  combate: function (ctx) {
    est.combate.dibujar(ctx, est.cajas);
    if (est.modo === 'entrenamiento') {
      if (movil) esc(ctx, 'ENTRENAMIENTO', 480, 520, 14, '#fff');
      else esc(ctx, 'ENTRENAMIENTO · Esc para salir', 480, 520, 14, '#fff');
    }
    if (est.pausa) {
      ctx.fillStyle = 'rgba(12,9,28,.78)'; ctx.fillRect(0, 0, 960, 540);
      esc(ctx, 'PAUSA', 480, 160, 56, '#ffd23f');
      if (movil) {
        var textosPausa = ['CONTINUAR', 'SELECCIÓN', 'MENÚ'];
        zonas().forEach(function (z, i) { boton(ctx, z, textosPausa[i], i === est.pausaCursor, 26); });
      } else {
        opciones(ctx, ['CONTINUAR', 'SELECCIÓN', 'MENÚ'], est.pausaCursor, 260, 48, 26);
      }
    }
  },
  resultado: function (ctx) {
    var r = est.resultado, p = BL.datos.personajes[r.id], t = est.t;
    degradado(ctx, '#171334', '#355c4d');
    sprite(ctx, r.id, 220, 480 - Math.abs(Math.sin(t / 14)) * 16, 340, 1, t);
    cara(ctx, r.perdedor, 830, 30, 80, 88);
    esc(ctx, 'GANA', 620, 90, 30, '#9be7ff');
    esc(ctx, p.nombre, 620, 140, 46, '#ffd23f', 'center', 500);
    parrafo(ctx, '«' + r.frase + '»', 620, 205, 480, 22, '#fff', 'center', 4);
    parrafo(ctx, '«' + BL.textoLore(r.perdedor, 'fraseDerrota') + '»', 620, 310, 470, 16, '#c9c2e0', 'center', 3);
    if (est.modo === 'arcade') { if (t > 40) esc(ctx, movil ? 'Toca para seguir' : 'Enter para seguir', 620, 450, 20, '#3ee6e0'); }
    if (est.modo !== 'arcade') {
      var textosRes = ['REVANCHA', 'SELECCIÓN', 'MENÚ'];
      if (movil) {
        zonas().forEach(function (z, i) { boton(ctx, z, textosRes[i], i === est.cursor, 24); });
      } else textosRes.forEach(function (s, i) {
        var sel = i === est.cursor;
        esc(ctx, (sel ? '▶ ' : '') + s, 620, 390 + i * 40, sel ? 28 : 22, sel ? '#ffd23f' : '#ddd');
      });
    }
  },
  continuar: function (ctx) {
    var n = Math.max(0, 9 - Math.floor(est.t / 60));
    degradado(ctx, '#0d0a1f', '#2b1a3f');
    sprite(ctx, est.p1, 250, 480, 300, 1, est.t * .3);
    if (est.fraseJefeGana && esJefe(est.p2)) {
      esc(ctx, BL.datos.personajes[est.p2].nombre, 600, 34, 18, '#ffd23f', 'center', 500);
      parrafo(ctx, '«' + est.fraseJefeGana + '»', 600, 62, 500, 18, '#ffe9a8', 'center', 2);
    }
    esc(ctx, '¿CONTINUAR?', 600, 140, 52, '#ffd23f');
    esc(ctx, String(n), 600, 270, 130, '#fff');
    if (movil) {
      zonas().forEach(function (z) {
        boton(ctx, z, z.id === 'repetir' ? 'REPETIR' : 'SALIR', z.id === 'repetir', 26);
      });
    } else esc(ctx, 'Enter: repetir el combate', 600, 390, 22, '#3ee6e0');
    parrafo(ctx, '«' + BL.textoLore(est.p1, 'fraseDerrota') + '»', 600, 445, 500, 18, '#c9c2e0', 'center', 3);
  },
  final: function (ctx) {
    var paginas = BL.textoLore(est.p1, 'final'), p = BL.datos.personajes[est.p1], t = est.t;
    degradado(ctx, '#2a1b4a', '#c0785a');
    estante(ctx, 520, t);
    esc(ctx, 'EL FINAL DE ' + p.nombre, 480, 50, 34, '#ffd23f', 'center', 900);
    sprite(ctx, est.p1, 200, 450, 310, 1, t);
    ctx.fillStyle = 'rgba(18,13,31,.8)'; ctx.fillRect(380, 130, 540, 270);
    parrafo(ctx, paginas[Math.min(est.pagina, paginas.length - 1)], 650, 180, 490, 24, '#fff', 'center', 8);
    esc(ctx, (est.pagina + 1) + ' / ' + paginas.length + (movil ? '  ·  Toca' : '  ·  Enter'), 650, 430, 18, '#3ee6e0');
  }
};

function ficha(ctx, id, j, s) {
  var p = BL.datos.personajes[id], x = j ? 812 : 148;
  esc(ctx, p.nombre, x, 70, 24, j ? '#3ee6e0' : '#ffd23f', 'center', 270);
  parrafo(ctx, BL.textoLore(id, 'apodo'), x, 98, 270, 15, '#c9c2e0', 'center', 2);
  sprite(ctx, id, x, 390, 260, j ? -1 : 1, est.t);
  if (!esJefe(id)) esc(ctx, esPituco(id) ? 'EQUIPO: PITUCOS MARRONES' : 'ALTURA ' + p.ficha.altura + ' · SANGRE ' + p.ficha.sangre, x, 412, 16, '#fff', 'center', 280);
  esc(ctx, 'ESPECIAL: ' + p.especial.nombre, x, 436, 16, '#9be7ff', 'center', 280);
  if (s.listo) esc(ctx, '¡LISTO!', x, 270, 40, '#fff');
}
function fichaMovil(ctx, id, s) {
  var p = BL.datos.personajes[id], x = 170;
  esc(ctx, p.nombre, x, 96, 24, '#ffd23f', 'center', 300);
  parrafo(ctx, BL.textoLore(id, 'apodo'), x, 124, 300, 15, '#c9c2e0', 'center', 2);
  sprite(ctx, id, x, 420, 250, 1, est.t);
  if (!esJefe(id)) esc(ctx, esPituco(id) ? 'EQUIPO: PITUCOS MARRONES' : 'ALTURA ' + p.ficha.altura + ' · SANGRE ' + p.ficha.sangre, x, 446, 16, '#fff', 'center', 300);
  esc(ctx, 'ESPECIAL: ' + p.especial.nombre, x, 470, 16, '#9be7ff', 'center', 300);
  if (s.listo) esc(ctx, '¡LISTO!', x, 290, 40, '#fff');
}
function lore(ctx, id) {
  ctx.fillStyle = 'rgba(18,13,31,.7)'; ctx.fillRect(668, 62, 284, 400);
  esc(ctx, 'PERFIL', 810, 86, 22, '#ffd23f');
  parrafo(ctx, BL.textoLore(id, 'resumen'), 810, 120, 260, 16, '#fff', 'center', 9);
  parrafo(ctx, '«' + BL.textoLore(id, 'fraseInicio') + '»', 810, 330, 260, 16, '#ffe9a8', 'center', 5);
}
function mapa(ctx, sede, sede2) {
  var img = BL.imagenes && BL.imagenes.mapa;
  var w = img ? img.width : 412, h = img ? img.height : 174, e = 1;
  var x = 480 - w * e / 2, y = 282;
  w = w * 360 / Math.max(1, img ? img.width : 412); e = w / (img ? img.width : 412); h *= e; x = 480 - w / 2;
  if (img) ctx.drawImage(img, x, y, w, h);
  else { ctx.fillStyle = '#2e5c55'; ctx.fillRect(x, y, w, h); }
  [[sede, '#ffd23f'], [sede2, '#3ee6e0']].forEach(function (m) {
    if (!m[0]) return;
    var s = BL.datos.sedes[m[0]], px = x + s.mapa.x * e, py = y + s.mapa.y * e;
    ctx.strokeStyle = m[1]; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(px, py, 8 + (est.t % 30) * .4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = m[1]; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
  });
  var a = BL.datos.sedes[sede], b = sede2 && sede2 !== sede ? BL.datos.sedes[sede2] : null;
  esc(ctx, 'SEDE: ' + a.nombre + (b ? ' / ' + b.nombre : ''), 480, y + h + 20, 18, '#fff', 'center', 360);
  esc(ctx, a.lugar + (b ? ' / ' + b.lugar : ''), 480, y + h + 42, 14, '#ffd23f', 'center', 360);
}

P.paso = function () {
  var m = BL.entrada.menu();
  if (movil && BL.tactil && BL.tactil.tomarToque) aplicarToque(BL.tactil.tomarToque(), m);
  est.t++;
  logica[est.pantalla](m);
  if (est.pantalla !== 'combate') BL.efectos.actualizar();
  BL.entrada.finPaso();
};
P.dibujar = function (ctx) {
  ctx.save();
  dibujo[est.pantalla](ctx);
  ctx.restore();
};
P.ir = ir;
P.pausar = pausar;
P.abrirSeleccion = abrirSeleccion;
P.iniciarArcade = iniciarArcade;
P.crearCombate = crearCombate;
P.zonas = zonas;
P.AVISO = AVISO;
})();
