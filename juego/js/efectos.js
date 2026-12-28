(function () {
'use strict';
var BL = window.BL = window.BL || {};

var FUENTE = '"Courier New", monospace';
var lista = [];
var sacudida = 0, sacudidaT = 0, destelloT = 0, ultimoDestello = -999, reloj = 0;
var mudo = false; // para pruebas masivas

function reducido() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}
function meter(p) { if (mudo) return; lista.push(p); if (lista.length > 260) lista.splice(0, lista.length - 260); }
function azar(a, b) { return a + Math.random() * (b - a); }

function chispa(x, y, color, fuerte) {
  meter({ t: 'anillo', x: x, y: y, color: color || '#fff3a0', vida: 14, max: 14, r: fuerte ? 56 : 36 });
  var n = fuerte ? 14 : 8;
  for (var i = 0; i < n; i++) {
    var a = azar(0, Math.PI * 2), v = azar(3, fuerte ? 11 : 7);
    meter({ t: 'chispa', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: color || '#ffe25a', vida: 16, max: 16 });
  }
}
function estela(x, y, mira, color) {
  meter({ t: 'linea', x: x, y: y, mira: mira, color: color || '#ffffff', vida: 10, max: 10 });
}
function arco(x, y, r, a0, a1, color, mira) {
  meter({ t: 'arco', x: x, y: y, r: r, a0: a0, a1: a1, color: color, mira: mira, vida: 9, max: 9 });
}
function texto(x, y, msg, color, tam) {
  meter({ t: 'texto', x: x, y: y, msg: msg, color: color || '#fff', tam: tam || 30, vida: 42, max: 42 });
}
function polvo(x, y) {
  for (var i = 0; i < 6; i++) meter({ t: 'polvo', x: x + azar(-30, 30), y: y - 3, vx: azar(-2, 2), vy: azar(-1.5, -.2), vida: 20, max: 20 });
}
function confeti(x, y) {
  var c = ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff'];
  for (var i = 0; i < 4; i++) meter({ t: 'confeti', x: x + azar(-60, 60), y: y - azar(200, 300), vx: azar(-1, 1), vy: azar(1, 3), color: c[(Math.random() * 5) | 0], vida: 70, max: 70 });
}
function temblor(n) { if (reducido() || mudo) return; sacudida = Math.min(6, Math.max(sacudida, n)); sacudidaT = 12; }
function destello() {
  if (reducido() || mudo || reloj - ultimoDestello < 24) return;
  ultimoDestello = reloj; destelloT = 6;
}
function desplazamiento() {
  if (sacudidaT <= 0) return { x: 0, y: 0 };
  var k = sacudida * sacudidaT / 12;
  return { x: (reloj % 2 ? k : -k), y: (reloj % 3 ? k * .5 : -k * .5) };
}

function actualizar() {
  reloj++;
  if (sacudidaT > 0) { sacudidaT--; if (!sacudidaT) sacudida = 0; }
  if (destelloT > 0) destelloT--;
  for (var i = lista.length - 1; i >= 0; i--) {
    var p = lista[i];
    p.vida--;
    if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; }
    if (p.t === 'chispa') p.vy += .3;
    if (p.t === 'texto') p.y -= .8;
    if (p.vida <= 0) lista.splice(i, 1);
  }
}

function escribir(ctx, msg, x, y, tam, color, alinear, ancho) {
  ctx.font = 'bold ' + Math.max(14, tam | 0) + 'px ' + FUENTE;
  ctx.textAlign = alinear || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(3, tam / 6);
  ctx.strokeStyle = '#120d1f';
  ctx.strokeText(msg, x, y, ancho);
  ctx.fillStyle = color || '#fff';
  ctx.fillText(msg, x, y, ancho);
}

function dibujar(ctx, camX) {
  camX = camX || 0;
  lista.forEach(function (p) {
    var k = p.vida / p.max, x = p.x - camX;
    ctx.save();
    ctx.globalAlpha = Math.min(1, k * 1.6);
    if (p.t === 'anillo') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 6 * k + 1;
      ctx.beginPath(); ctx.arc(x, p.y, p.r * (1 - k) + 8, 0, Math.PI * 2); ctx.stroke();
    } else if (p.t === 'chispa') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, p.y); ctx.lineTo(x - p.vx * 2, p.y - p.vy * 2); ctx.stroke();
    } else if (p.t === 'linea') {
      ctx.strokeStyle = p.color; ctx.lineWidth = 3;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(x - p.mira * 20, p.y + i * 16); ctx.lineTo(x - p.mira * (70 + i * i * -12), p.y + i * 16); ctx.stroke();
      }
    } else if (p.t === 'arco') {
      ctx.translate(x, p.y); ctx.scale(p.mira, 1);
      ctx.strokeStyle = p.color; ctx.lineWidth = 12 * k + 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, p.r, p.a0, p.a1); ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3 * k + 1;
      ctx.beginPath(); ctx.arc(0, 0, p.r, p.a0, p.a1); ctx.stroke();
    } else if (p.t === 'texto') {
      escribir(ctx, p.msg, x, p.y, p.tam * (1 + Math.max(0, k - .8)), p.color);
    } else if (p.t === 'polvo') {
      ctx.fillStyle = '#e6d8bd'; ctx.globalAlpha = k * .7;
      ctx.beginPath(); ctx.arc(x, p.y, 4 + 8 * (1 - k), 0, Math.PI * 2); ctx.fill();
    } else if (p.t === 'confeti') {
      ctx.fillStyle = p.color; ctx.fillRect(x, p.y, 6, 9 * Math.abs(Math.sin(p.vida / 6)) + 2);
    }
    ctx.restore();
  });
  if (destelloT > 0) {
    ctx.save(); ctx.globalAlpha = destelloT / 14; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 960, 540); ctx.restore();
  }
}

function limpiar() { lista.length = 0; sacudida = 0; sacudidaT = 0; destelloT = 0; }

function sfx(id, x, camX) {
  var a = BL.audio;
  if (mudo || !a || !a.sfx) return;
  var pan = x === undefined ? 0 : Math.max(-1, Math.min(1, ((x - (camX || 0)) - 480) / 480));
  try { a.sfx(id, { pan: pan, tono: 1 }); } catch (e) { console.warn(e); }
}
function audio(metodo, arg) {
  var a = BL.audio;
  if (!a || !a[metodo]) return undefined;
  try { return a[metodo](arg); } catch (e) { console.warn(e); return undefined; }
}

BL.efectos = { chispa: chispa, estela: estela, arco: arco, texto: texto, polvo: polvo, confeti: confeti, temblor: temblor,
  destello: destello, desplazamiento: desplazamiento, actualizar: actualizar, dibujar: dibujar, limpiar: limpiar,
  escribir: escribir, sfx: sfx, audio: audio, reducido: reducido, FUENTE: FUENTE,
  cantidad: function () { return lista.length; }, silenciarEfectos: function (v) { mudo = !!v; } };
})();
