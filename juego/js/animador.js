(function () {
'use strict';
var BL = window.BL = window.BL || {};

var W = 800, H = 520, CX = 400, PIE = 450;
var sprites = {};   // id -> Image de la pose única (respaldo)
var atlas = {};     // id -> Image de la hoja de poses

/* Punta del puño o pie dibujado, en px de atlas desde el punto entre los pies (medido en los PNG).
   En librero.golpe es la punta del sable. */
var PUNTAS = {
  alex: { golpe: [203, -277], patada: [226, -320], golpePrep: [101, -147], bloqueo: [110, -250] },
  gianna: { golpe: [176, -270], patada: [210, -315], golpePrep: [107, -206], bloqueo: [105, -200] },
  amigable: { golpe: [186, -257], patada: [204, -277], golpePrep: [123, -225], bloqueo: [110, -230] },
  lucho: { golpe: [195, -263], patada: [220, -291], golpePrep: [129, -224], bloqueo: [105, -238] },
  sofia: { golpe: [196, -266], patada: [214, -281], golpePrep: [127, -233], bloqueo: [110, -250] },
  librero: { golpe: [284, -311], patada: [199, -290], golpePrep: [114, -200], bloqueo: [110, -250] },
  francisco: { golpe: [215, -245], patada: [183, -307], golpePrep: [109, -216], bloqueo: [107, -242] },
  matt: { golpe: [211, -255], patada: [223, -309], golpePrep: [112, -200], bloqueo: [115, -238] },
  /* jefes: golpe, golpePrep (detrás del cuerpo) y bloqueo = espejo / boca del megáfono; patada = suela */
  merlin: { golpe: [243, -269], patada: [180, -288], golpePrep: [-125, -237], bloqueo: [92, -285] },
  kevin: { golpe: [236, -266], patada: [198, -292], golpePrep: [-160, -215], bloqueo: [126, -274] },
  /* pitucos: medidas por herramientas/extraer_poses.py */
  cinesmero: { golpePrep: [133, -207], golpe: [235, -222], patada: [172, -233], bloqueo: [122, -235], esp1: [102, -215], esp2: [137, -305] },
  porro: { golpePrep: [127, -203], golpe: [211, -258], patada: [171, -226], bloqueo: [118, -236], esp1: [131, -163], esp2: [115, -206] },
  abogado: { golpePrep: [130, -204], golpe: [224, -272], patada: [176, -228], bloqueo: [119, -237], esp1: [116, -266], esp2: [142, -245] }
};
/* sin medidas propias todavía (atlas pendiente o recién generado) */
var PUNTA_BASE = { golpe: [200, -265], patada: [210, -300], golpePrep: [115, -215], bloqueo: [110, -245] };
/* cuadros extra de las hojas 4x4: si el atlas no los tiene, se usa uno de los 12 */
var SUSTITUTO = { esp1: 'golpePrep', esp2: 'golpe', victoria: 'golpePrep', saludo: 'guardia' };
/* cuadros "caido" dibujados con la cabeza hacia delante: se voltean para que caiga de espaldas */
var CAIDO_VOLTEADO = { alex: true, sofia: true, francisco: true };

/* cuadros por especial: preparación, suelta, recuperación */
var ESPECIALES = {
  tirapiedra: ['golpePrep', 'golpe', 'guardia'],
  lluvia: ['bloqueo', 'golpePrep', 'guardia'],
  latigo: ['golpePrep', 'golpe', 'golpePrep'],
  funa: ['bloqueo', 'golpe', 'guardia'],
  lazo: ['golpePrep', 'golpe', 'golpePrep'],
  rayo: ['bloqueo', 'golpe', 'golpePrep'],
  chamanismo: ['golpePrep', 'agachado', 'agachado'],
  exorcismo: ['golpePrep', 'bloqueo', 'guardia'],
  espejo: ['golpePrep', 'bloqueo', 'guardia'],
  eco: ['golpePrep', 'golpe', 'golpePrep'],
  teoria: ['esp1', 'esp2', 'guardia'],
  ladrido: ['esp1', 'esp2', 'guardia'],
  rasta: ['esp1', 'esp2', 'esp2'] // el disfraz se mantiene hasta terminar
};

function lienzo(w, h) {
  var c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function datosAtlas(id) { return atlas[id] && BL.poses && BL.poses[id] ? BL.poses[id] : null; }
function tiene(id, k) { return !!(BL.poses && BL.poses[id] && BL.poses[id].frames[k]); }
function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }

/* punto local (mirando a la derecha, origen en los pies) tras la transformación de la pose */
function mover(o, x, y) {
  x *= o.sx; y *= o.sy;
  var dx = x - o.px, dy = y - o.py, c = Math.cos(o.rot), s = Math.sin(o.rot);
  return { x: o.px + dx * c - dy * s + o.x, y: o.py + dx * s + dy * c + o.y };
}

/* gira alrededor de (px,py) y desplaza para que la punta caiga en (tx,ty); ty null = sin ajuste vertical */
function apuntar(o, punta, esc, tx, ty, minX, maxX) {
  var q = mover(o, punta[0] * esc, punta[1] * esc);
  o.x += limitar(tx - q.x, minX, maxX);
  if (ty !== null) o.y += ty - q.y;
}

/* qué cuadro y con qué transformación leve */
function pose(l, t) {
  var o = { k: 'guardia', x: 0, y: 0, rot: 0, px: 0, py: 0, sx: 1, sy: 1, compuesto: false, recorte: false, voltear: false };
  var e = l.estado, f = l.f, p = l.p, a = l.ataque ? l.ataqueDe(l.ataque) : null, P = PUNTAS[l.id] || PUNTA_BASE;
  var s = p.alturaPx / (BL.poses && BL.poses[l.id] ? BL.poses[l.id].altoGuardia : 360);
  var suelo = BL.datos.SUELO;
  function squash(x, y) { o.sx = x; o.sy = y; }
  function caido() { o.k = 'caido'; o.voltear = !!CAIDO_VOLTEADO[l.id]; }

  var presentando = e === 'quieto' && BL.combateActual && BL.combateActual.fase === 'intro';
  if (presentando && f < 70 && tiene(l.id, 'saludo')) {
    o.k = 'saludo';
  } else if (e === 'quieto' || e === 'intro') {
    squash(1, 1 + .012 * Math.sin((t + l.id.length * 7) / 8));
  } else if (e === 'andar' || e === 'retroceder') {
    var cada = Math.max(5, Math.round(38 / p.vel)), ciclo = ['andar1', 'guardia', 'andar2', 'guardia'];
    var paso = Math.floor(t / cada) % 4;
    o.k = ciclo[e === 'andar' ? paso : 3 - paso];
    o.y = -Math.abs(Math.sin(t / cada * Math.PI / 2)) * 3;
    o.rot = e === 'andar' ? .025 : -.025;
  } else if (e === 'agachado') {
    if (f < 3) squash(1.04, .9); else o.k = 'agachado';
  } else if (e === 'presalto') {
    squash(1.05, .92);
  } else if (e === 'aire') {
    o.k = 'salto'; o.rot = limitar(l.vx * l.mira * .008, -.07, .07);
  } else if (e === 'aterriza') {
    if (f <= 2) { o.k = 'agachado'; } else squash(1.06, .93);
  } else if (e === 'ataque' || e === 'ataqueAire' || e === 'agarre') {
    ataque(o, l, a, P, s);
  } else if (e === 'agarrando') {
    var esc = BL.datos.ataques.agarre.escape;
    o.k = f <= esc ? 'golpePrep' : 'golpe'; o.rot = f <= esc ? -.08 : .1;
  } else if (e === 'agarrado') {
    o.k = 'golpeado'; o.rot = -.12; o.y = -10;
  } else if (e === 'especial') {
    var esp = l.esp || {}, fase = esp.pose || 'prep', tabla = ESPECIALES[p.especial.id];
    o.k = !tabla ? 'guardia' : fase === 'prep' || fase === 'carga' ? tabla[0] : fase === 'recupera' ? tabla[2] : tabla[1];
    if (fase === 'carga') { o.x = t % 4 < 2 ? 1.5 : -1.5; squash(1.03, .97); }
    if (fase === 'suelta') o.rot = .04;
    if (fase === 'guardia') { o.y = -4 - Math.sin(t * .3) * 3; }
  } else if (e === 'super') {
    if (BL.super) BL.super.pose(o, l, t);
  } else if (e === 'golpeado') {
    o.k = 'golpeado'; o.rot = -.08 * (1 - Math.min(1, f / Math.max(8, l.stun)));
  } else if (e === 'bloqueando') {
    if (l.agachado) o.k = 'agachado'; else o.k = 'bloqueo';
    o.x = -Math.max(0, 6 - f);
  } else if (e === 'derribado') {
    if (l.y < suelo || f < 7) { o.k = 'golpeado'; o.rot = -.12 - .5 * Math.min(1, f / 14); o.py = -p.alturaPx * .4; }
    else caido();
  } else if (e === 'levantarse') {
    if (f <= 6) caido(); else if (f <= 13) o.k = 'agachado'; else squash(1.02, .96);
  } else if (e === 'ko') {
    if (f < 7) { o.k = 'golpeado'; o.rot = -.45; o.py = -p.alturaPx * .4; } else caido();
  } else if (e === 'victoria') {
    var b = Math.abs(Math.sin(f / 11));
    if (tiene(l.id, 'victoria')) { o.k = 'victoria'; b *= .4; }
    else o.k = Math.floor(f / 35) % 2 ? 'guardia' : 'golpePrep';
    o.y = -b * 18; squash(1.02 - .03 * b, .98 + .03 * b);
  }
  if (SUSTITUTO[o.k] && !tiene(l.id, o.k)) o.k = SUSTITUTO[o.k];
  return o;
}

function ataque(o, l, a, P, s) {
  var id = l.ataque, f = l.f;
  var prep = f <= a.P, activo = f > a.P && f <= a.P + a.A;
  var avance = Math.min(1, (f - a.P - a.A) / Math.max(1, a.R || 1));
  var esPatada = id === 'patada' || id === 'barrido' || id === 'patadaAire';
  var bajo = id === 'golpeBajo' || id === 'barrido';
  var altura = l.p.alturaPx;

  /* el ajuste horizontal del cuadro activo se reparte entre la preparación y la recuperación */
  var ajuste = 0;
  if (!activo) {
    l.f = a.P + 1;
    ajuste = pose(l, 0).x;
    l.f = f;
    ajuste *= prep ? f / a.P : 1 - avance;
  }

  if (a.aire) {
    if (prep) { o.k = esPatada ? 'patadaPrep' : 'golpePrep'; o.x = ajuste; return; }
    if (!activo && f > a.P + a.A + 6) { o.k = 'salto'; return; }
    o.k = esPatada ? 'patada' : 'golpe'; o.sinSombra = true;
    o.py = -altura * .5;
    o.rot = esPatada ? .55 : .5;
    var ya = -(BL.datos.TORSO - a.y);
    apuntar(o, P[o.k], s, a.ancho, ya, -20, 40);
    return;
  }
  if (bajo) {
    if (prep || (!activo && avance > .45)) { o.k = 'agachado'; o.x = ajuste; return; }
    if (id === 'golpeBajo') {
      o.k = 'golpe'; o.compuesto = true; o.y = altura * .36; o.rot = .03;
      apuntar(o, P.golpe, s, a.ancho, null, -20, 40);
    } else {
      /* barrido: la patada girada hasta quedar a ras de suelo; lo que baja del suelo se recorta */
      o.k = 'patada'; o.recorte = true; o.px = 0; o.py = -altura * .47;
      var tip = P.patada;
      o.rot = Math.atan2(o.py - tip[1] * s, tip[0] * s);
      apuntar(o, tip, s, a.ancho, -a.y - 4, -20, 60);
    }
    return;
  }
  var recupera = !prep && !activo;
  if (id === 'agarre') {
    o.k = activo ? 'golpe' : 'golpePrep';
    if (activo) apuntar(o, P.golpe, s, a.alcance, null, -20, 30);
    else o.rot = prep ? -.05 : .03;
    return;
  }
  if (recupera && avance > (esPatada ? .8 : .6)) { o.k = 'guardia'; return; }
  o.k = activo ? (esPatada ? 'patada' : 'golpe') : (esPatada ? 'patadaPrep' : 'golpePrep');
  if (prep) { o.rot = -.05; o.x = ajuste; return; }
  if (activo) {
    if (esPatada) {
      /* patada a media altura: se inclina desde la cadera y el pie de apoyo vuelve al suelo */
      var pie = P.patada;
      o.py = -altura * .47; o.sy = .95;
      o.rot = .75 * Math.atan2(o.py - pie[1] * s, pie[0] * s);
      o.y -= mover(o, 0, 0).y;
    } else { o.rot = .03; o.sy = .93; }
    apuntar(o, P[o.k], s, a.ancho, null, -20, 40);
  } else o.x = ajuste;
}

/* punta del puño o pie dibujado, en coordenadas de mundo */
function punta(l) {
  var d = datosAtlas(l.id), a = l.ataque ? l.ataqueDe(l.ataque) : null, o, q, pt;
  if (d) {
    o = pose(l, 0);
    pt = (PUNTAS[l.id] || PUNTA_BASE)[o.k];
    if (pt) {
      q = mover(o, pt[0] * l.p.alturaPx / d.altoGuardia, pt[1] * l.p.alturaPx / d.altoGuardia);
      /* el cuadro compuesto baja el torso entero, así que la fórmula ya lo incluye */
      return { x: l.x + l.mira * q.x, y: l.y + q.y };
    }
  }
  var alcance = a && a.ancho ? a.ancho : 60;
  return { x: l.x + l.mira * alcance, y: l.y - (a && a.y && !a.aire ? a.y : l.p.alturaPx * .65) };
}

/* franja horizontal de un cuadro; izq/der la estrechan (px de atlas a cada lado del ancla) */
function pintar(g, img, fr, s, desde, hasta, extraY, izq, der) {
  var y0 = fr.h * desde, h = fr.h * (hasta - desde);
  var x0 = izq ? Math.max(0, fr.ax - izq) : 0, x1 = der ? Math.min(fr.w, fr.ax + der) : fr.w;
  g.drawImage(img, fr.x + x0, fr.y + y0, x1 - x0, h, (x0 - fr.ax) * s, (y0 - fr.ay) * s + (extraY || 0), (x1 - x0) * s, h * s);
}

/* dibuja el cuadro en el canvas auxiliar del luchador, mirando a la derecha del atlas */
function componer(l, t) {
  if (!l.aux) l.aux = lienzo(W, H);
  var g = l.aux.getContext('2d'), p = l.p, o = pose(l, t), d = datosAtlas(l.id), img = sprites[l.id];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  g.imageSmoothingEnabled = true;
  g.save();
  if (o.recorte) { g.beginPath(); g.rect(0, 0, W, PIE + 3); g.clip(); }
  g.translate(CX + o.x + o.px, PIE + o.y + o.py);
  g.rotate(o.rot);
  g.translate(-o.px, -o.py);
  g.scale(o.sx, o.sy);
  if (d) {
    var fr = d.frames[o.k], s = p.alturaPx / d.altoGuardia;
    if (o.voltear) {
      g.scale(-1, 1);
      g.drawImage(atlas[l.id], fr.x, fr.y, fr.w, fr.h, -fr.w * s / 2, -fr.ay * s, fr.w * s, fr.h * s);
    } else if (o.compuesto) {
      /* piernas agachadas + torso del golpe: o.y baja el conjunto, las piernas se compensan */
      var ag = d.frames.agachado;
      /* arriba las piernas van estrechas para que el corte no asome por los lados del torso */
      pintar(g, atlas[l.id], ag, s, .74, .8, -o.y, 45, 55);
      pintar(g, atlas[l.id], ag, s, .8, .86, -o.y, 68, 78);
      pintar(g, atlas[l.id], ag, s, .86, 1, -o.y);
      pintar(g, atlas[l.id], fr, s, 0, .56);
    } else pintar(g, atlas[l.id], fr, s, 0, o.sinSombra ? .975 : 1); // en el aire, sin la sombra dibujada
  } else {
    /* respaldo sin atlas: la imagen original entera, solo inclinada o tumbada */
    var r = p.recorte, e = p.alturaPx / r.h, w = r.w * e, h = p.alturaPx;
    if (o.k === 'caido') { g.translate(0, -w / 2); g.rotate(-Math.PI / 2); g.translate(0, h / 2); }
    if (o.k === 'agachado') g.scale(1.05, .65);
    g.scale(p.miraBase, 1);
    if (img) g.drawImage(img, r.x, r.y, r.w, r.h, -w / 2, -h, w, h);
    else { g.fillStyle = p.color; g.fillRect(-w / 2, -h, w, h); }
  }
  g.restore();

  /* destello de golpe y tinte del jugador 2 */
  var tinte = null, alfa = 0;
  if (l.destello > 0 && !BL.efectos.reducido()) { tinte = '#ffffff'; alfa = .6; }
  else if (l.funado > 0 && (t % 30) < 12) { tinte = '#7a5cff'; alfa = .3; }
  else if (l.tinte) { tinte = l.tinte; alfa = .25; }
  if (tinte) {
    g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = alfa; g.fillStyle = tinte; g.fillRect(0, 0, W, H); g.restore();
  }
  l.poseActual = o;
  return o;
}

function copiar(ctx, l, x, y, alfa) {
  ctx.save();
  ctx.globalAlpha = alfa;
  ctx.translate(x, y);
  if (l.mira < 0) ctx.scale(-1, 1);
  ctx.drawImage(l.aux, -CX, -PIE);
  ctx.restore();
}

/* camX va en l.camX (lo fija combate); x,y del luchador = punto entre los pies */
function dibujar(ctx, l, t) {
  var camX = l.camX || 0;
  var x = l.x - camX, y = l.y;
  var altura = Math.max(0, BL.datos.SUELO - l.y), k = Math.max(.4, 1 - altura / 320);
  ctx.save();
  /* sombra de contacto: halo suave y núcleo oscuro pegado a los pies */
  ctx.fillStyle = '#000';
  ctx.globalAlpha = .35 * k;
  ctx.beginPath(); ctx.ellipse(x, BL.datos.SUELO + 2, 74 * k, 14 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = .45 * k;
  ctx.beginPath(); ctx.ellipse(x, BL.datos.SUELO, 52 * k, 7 * k, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  var o = componer(l, t);
  if (l.estado === 'golpeado' && l.hitstopActivo) x += (t % 2 ? 3 : -3);
  var conEstela = l.estado === 'super' || l.estado === 'especial' || l.estado === 'aire' || l.estado === 'ataqueAire';
  if (conEstela && l.rastro.length) {
    [[9, .1], [6, .2], [3, .35]].forEach(function (c) {
      var q = l.rastro[l.rastro.length - 1 - c[0]];
      if (q && (Math.abs(q.x - l.x) + Math.abs(q.y - l.y)) > 4) copiar(ctx, l, q.x - camX, q.y, c[1]);
    });
  }
  copiar(ctx, l, x, y, 1);

  /* estela de movimiento del golpe, saliendo de la punta dibujada */
  var a = l.ataque ? l.ataqueDe(l.ataque) : null;
  if ((l.estado === 'ataque' || l.estado === 'ataqueAire') && a && l.f > a.P && l.f <= a.P + a.A) {
    var q = punta(l);
    ctx.save();
    ctx.globalAlpha = .7; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (var i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(q.x - camX - l.mira * 26, q.y + i * 10);
      ctx.lineTo(q.x - camX - l.mira * (58 - Math.abs(i) * 12), q.y + i * 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  var j, g;
  if (l.estado === 'bloqueando') {
    ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 7; ctx.globalAlpha = .75;
    var cy = y - (l.agachado ? 80 : l.p.alturaPx * .55);
    ctx.beginPath();
    if (l.mira > 0) ctx.arc(x + 14, cy, l.agachado ? 66 : 90, -1.1, 1.1);
    else ctx.arc(x - 14, cy, l.agachado ? 66 : 90, Math.PI - 1.1, Math.PI + 1.1);
    ctx.stroke();
  }
  if (l.estado === 'ko' && o.k === 'caido') {
    for (j = 0; j < 4; j++) {
      g = t / 14 + j * Math.PI / 2;
      BL.efectos.escribir(ctx, '★', x - l.mira * 100 + Math.cos(g) * 45, BL.datos.SUELO - 100 + Math.sin(g) * 14, 24, '#ffd93d');
    }
  }
  ctx.restore();
}

BL.animador = { dibujar: dibujar, pose: pose, punta: punta, componer: componer, mover: mover, PUNTAS: PUNTAS,
  registrarImagen: function (id, img) { sprites[id] = img; },
  registrarAtlas: function (id, img) { atlas[id] = img; },
  atlas: function (id) { return datosAtlas(id) ? atlas[id] : null; } };
})();
