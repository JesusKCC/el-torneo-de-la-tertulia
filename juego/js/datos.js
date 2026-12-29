(function () {
'use strict';
var BL = window.BL = window.BL || {};

function P(id, nombre, recorte, miraBase, alturaPx, vida, vel, brazo, ficha, sede, color, color2, especial) {
  return {
    id: id, nombre: nombre, sprite: 'img/' + id + '.png', cara: 'img/cara_' + id + '.png',
    recorte: recorte, miraBase: miraBase, alturaPx: alturaPx, color: color, color2: color2, sede: sede,
    rig: { brazo: brazo, pierna: id === 'alex' ? { x: 0, y: .6, w: .5, h: .4 } : { x: .5, y: .6, w: .5, h: .4 } },
    vida: vida, vel: vel, retroceso: Math.round(vel * 0.81 * 10) / 10, salto: 19,
    especial: especial,
    ficha: { altura: ficha[0], peso: ficha[1], medidas: ficha[2], sangre: ficha[3] }
  };
}
function R(x, y, w, h) { return { x: x, y: y, w: w, h: h }; }

var personajes = {
  alex: P('alex', 'ÁLEX FEBRERO', R(0, 0, 98, 185), -1, 250, 920, 4.2, R(0, .23, .33, .24),
    ["5'10\"", '169 lbs', '44-32-33', 'B'], 'trujillo', '#e8503a', '#ffd166',
    { id: 'tirapiedra', nombre: 'TIRAPIEDRA', costo: 40, params: {
      P: 14, R: 22, alto: 170, vxAtras: 7, vx: 10, vxAdelante: 13, vy: -9, g: .6,
      danio: 130, danioRebote: 80, hitstun: 22, blockstun: 16, empuje: 9, tam: 30 } }),
  gianna: P('gianna', 'GIANNA', R(0, 0, 90, 253), 1, 238, 900, 4.7, null,
    ["5'5\"", '121 lbs', '34-26-36', 'B'], 'iquitos', '#e0338a', '#3ad1c4',
    { id: 'lluvia', nombre: 'LLUVIA LGBT', costo: 40, params: {
      P: 18, R: 20, desfases: [-80, -40, 0, 40, 80], cada: 9, vel: 14, ancho: 44,
      danio: 45, maxImpactos: 3, hitstun: 14, blockstun: 10, empuje: 2 } }),
  amigable: P('amigable', 'AMIGABLE SUJETO', R(0, 0, 121, 220), 1, 242, 900, 4.5, R(.74, .15, .26, .27),
    ["5'7\"", '148 lbs', '38-30-34', 'O'], 'arequipa', '#3a78e8', '#9be15d',
    { id: 'latigo', nombre: 'LÁTIGO ZURDO', costo: 40, params: {
      P: 12, A: 5, R: 24, desde: 15, hasta: 285, punta: 200, yMin: 120, yMax: 155,
      danio: 90, danioPunta: 150, hitstun: 22, blockstun: 14, empuje: 10 } }),
  lucho: P('lucho', 'LUCHO', R(0, 0, 123, 234), 1, 250, 870, 4.0, null,
    ["5'10\"", '350 lbs', '44-31-33', 'O'], 'huancayo', '#b3202e', '#f4a261',
    { id: 'funa', nombre: 'FUNA MORTAL', costo: 40, params: {
      P: 20, R: 22, vel: 4.5, giro: 1.5, vida: 200, alto: 170, tam: 44,
      danio: 70, hitstun: 18, blockstun: 12, empuje: 6, funado: 240, velFunado: .7 } }),
  sofia: P('sofia', 'SOFÍA', R(0, 0, 125, 230), 1, 250, 950, 4.3, R(.73, .16, .27, .27),
    ["5'10\"", '350 lbs', '44-31-33', 'O'], 'piura', '#8e44ad', '#2ecc71',
    { id: 'lazo', nombre: 'LAZO FEMINISTA', costo: 40, params: {
      P: 18, R: 34, vel: 26, largo: 400, yMin: 165, yMax: 200, danio: 110, deja: 80, Rimpacto: 18, ventaja: 4 } }),
  librero: P('librero', 'LIBRERO', R(0, 6, 163, 319), 1, 240, 1000, 4.1, null,
    ["5'6\"", '165 lbs', '42-36-40', 'B'], 'lima', '#a0522d', '#4cc9f0',
    { id: 'rayo', nombre: 'RAYO CRÍTICO', costo: 40, params: {
      P: 16, A: 10, R: 28, carga2: 30, critDesde: 60, critHasta: 66, tope: 90, yMin: 160, yMax: 190, largo: 960,
      danio: 110, danioMedio: 140, danioCritico: 200, hitstun: 26, blockstun: 18, empuje: 12 } }),
  francisco: P('francisco', 'FRANCISCO', R(0, 0, 127, 227), 1, 270, 1320, 3.8, R(.68, .07, .32, .34),
    ["6'5\"", '210 lbs', '44-33-37', 'O'], 'cusco', '#2f4858', '#86f3ff',
    { id: 'chamanismo', nombre: 'CHAMANISMO ELÉCTRICO', costo: 40, params: {
      P: 16, R: 18, distancia: 110, armado: 30, dura: 360, radio: 70, yMax: 100,
      danio: 140, hitstun: 40, blockstun: 16, empuje: 8 } }),
  matt: P('matt', 'MATT', R(0, 0, 129, 230), 1, 255, 1110, 4.1, R(.69, .07, .31, .34),
    ["6'0\"", '176 lbs', '42-32-36', 'O'], 'puno', '#27315c', '#c77dff',
    { id: 'exorcismo', nombre: 'EXORCISMO DEL ALMA', costo: 40, params: {
      P: 4, A: 26, R: 22, danio: 160, energiaAnula: 20, cerca: 160 } }),
  /* jefes finales del arcade (DISENO_JEFES.md): no están en `orden` pero sí se pueden elegir; sin ficha física */
  merlin: P('merlin', 'MERLÍN MIRROR', R(0, 0, 160, 230), 1, 244, 1350, 4.0, null,
    ['—', '—', '—', '—'], 'biblioteca', '#27408b', '#e6b84a',
    { id: 'espejo', nombre: 'ESPEJO DEL PASADO', costo: 40, params: {
      P: 18, R: 22, distancia: 120, aviso: 34, A: 4, alcance: 130, alto: 50, y: 110,
      danio: 120, hitstun: 22, blockstun: 14, empuje: 8, segundo: 24, danioSegundo: 70 } }),
  kevin: P('kevin', 'KEVIN ZAVALETA', R(0, 0, 160, 230), 1, 262, 1120, 4.4, null,
    ['—', '—', '—', '—'], 'dudas', '#3f6f9f', '#ff5a4d',
    { id: 'eco', nombre: 'ECO HISTÉRICO', costo: 40, params: {
      P: 16, R: 20, cada: 26, vel: 9, recorrido: 620, ancho: 34, yAlta: 190, altoAlta: 60, yBaja: 30, altoBaja: 50,
      danio: 40, hitstun: 18, blockstun: 12, empuje: 4 } }),
  /* PITUCOS MARRONES (DISENO_PITUCOS.md): se eligen en fila propia; sus especiales van en js/pitucos_poderes.js */
  cinesmero: P('cinesmero', 'CINESMERO', R(0, 0, 160, 230), 1, 248, 980, 4.1, null,
    ['—', '—', '—', '—'], 'pitucorp', '#4f6144', '#ffcf5a',
    { id: 'teoria', nombre: 'TEORÍA CONFIRMADA', costo: 40, params: {
      P: 16, R: 16, dura: 150, aviso: 10, ancho: 90, alto: 260, retrocesoF: 20,
      danio: 130, danioRetrocede: 100, hitstun: 24, blockstun: 14, empuje: 8 } }),
  porro: P('porro', 'PORRO QUE LADRA', R(0, 0, 160, 230), 1, 250, 940, 4.2, null,
    ['—', '—', '—', '—'], 'pitucorp', '#2b2b33', '#e8b64c',
    { id: 'ladrido', nombre: 'LADRIDO A COMPÁS', costo: 40, params: {
      P: 12, A: 4, R: 24, max: 3, ventanaDesde: 14, ventanaHasta: 24, alcances: [170, 230, 300], yMin: 90, yMax: 200,
      danios: [50, 50, 80], hitstun: 28, blockstun: 12, empuje: 4 } }),
  abogado: P('abogado', 'THE STONERS LAWYER', R(0, 0, 160, 230), 1, 252, 1030, 3.9, null,
    ['—', '—', '—', '—'], 'pitucorp', '#25304a', '#d8c08a',
    { id: 'rasta', nombre: 'MODO RASTA', costo: 40, params: {
      P: 18, R: 22, nace: 60, ancho: 150, alto: 130, vel: 1.5, dura: 150, cada: 40, maxTics: 3,
      danio: 30, hitstun: 12, blockstun: 8, empuje: 0 } })
};
/* fuerza cuando se juegan como personajes normales (CPU contra CPU cercano al 50 %) */
personajes.merlin.normal = { vida: 1400 };
personajes.kevin.normal = { vida: 1000 };
personajes.merlin.fase2 = { umbral: .4, energia: 40, texto: '¡LA HISTORIA CONTINÚA!' };
personajes.kevin.fase2 = { umbral: .4, energia: 40, texto: '¡SEGUNDA TEMPORADA!' };

/* prep / activos / recuperación; y = altura del centro de la caja sobre el suelo */
function A(p, a, r, danio, hs, bs, empuje, ancho, alto, y, altura, extra) {
  var o = { P: p, A: a, R: r, danio: danio, hitstun: hs, blockstun: bs, empuje: empuje,
    ancho: ancho, alto: alto, y: y, altura: altura };
  for (var k in extra) o[k] = extra[k];
  return o;
}
var ataques = {
  golpe: A(5, 3, 9, 45, 14, 10, 6, 115, 40, 150, 'medio', { fuerte: false }),
  patada: A(9, 4, 17, 80, 20, 14, 10, 145, 50, 110, 'medio', { fuerte: true }),
  golpeBajo: A(6, 3, 10, 40, 14, 11, 6, 110, 35, 80, 'medio', { fuerte: false }),
  barrido: A(8, 4, 20, 70, 20, 14, 6, 145, 35, 20, 'bajo', { fuerte: true, derriba: true }),
  golpeAire: A(5, 8, 0, 55, 16, 12, 6, 100, 60, 60, 'alto', { fuerte: false, aire: true }),
  patadaAire: A(7, 8, 0, 75, 18, 14, 8, 120, 50, 40, 'alto', { fuerte: true, aire: true }),
  agarre: A(5, 2, 22, 110, 0, 0, 12, 0, 0, 0, 'medio', { fuerte: true, derriba: true, alcance: 100, escape: 8 })
};

/* el sable de librero alcanza más; a cambio se recupera más lento (en el aéreo, al aterrizar) */
personajes.librero.ataques = { golpe: { ancho: 150, R: 13 }, golpeBajo: { ancho: 150, R: 14 }, golpeAire: { ancho: 150, R: 6 } };

/* súper ataque (js/super.js): energía 100 + abajo, abajo, golpe.
   Daño sin bloquear: 7 × 30 + 120 = 330; bloqueado, el 15 % y sin poder matar. */
var superAtaque = {
  secuencia: ['aba', 'aba', 'golpe'],
  hueco: 24, espera: 45, congelacion: 70, duracion: 100,
  golpes: [6, 16, 26, 36, 46, 56, 66], danio: 30, final: 84, danioFinal: 120, bloqueo: .15
};
[['alex', 'CONCIERTO DE PIEDRAS'], ['gianna', 'DILUVIO ARCOÍRIS'], ['amigable', 'ÚLTIMA HORA'], ['lucho', 'FUNA VIRAL'],
  ['sofia', 'MAREA FEMINISTA'], ['librero', 'BIBLIOTECA CRÍTICA'], ['francisco', 'TRUENO DE LAS HUARINGAS'],
  ['matt', 'EXORCISMO MAYOR'], ['merlin', 'LA HISTORIA SE REPITE'], ['kevin', 'FUNCIÓN ETERNA'],
  ['cinesmero', 'EL BARBAS LO CONFIRMA'], ['porro', 'SEPARA TURNO'], ['abogado', 'RELAXO-O-VISION']].forEach(function (s) { personajes[s[0]].super = s[1]; });

var sedes = {};
/* id, nombre, lugar emblemático (ver DISENO_SEDES.md), x e y en mapa.png; la música es 'sede_<id>' (js/musica/<id>.js) */
[['lima', 'LIMA', 'Plaza Mayor', 177, 113], ['trujillo', 'TRUJILLO', 'Chan Chan', 135, 81],
 ['piura', 'PIURA', 'Playa de Máncora', 37, 65], ['cusco', 'CUSCO', 'Machu Picchu', 274, 17],
 ['arequipa', 'AREQUIPA', 'Plaza de Armas y Misti', 233, 113], ['puno', 'PUNO', 'Islas de los Uros', 344, 113],
 ['huancayo', 'HUANCAYO', 'Parque de la Identidad Huanca', 219, 65], ['iquitos', 'IQUITOS', 'Malecón Tarapacá', 148, 32]
].forEach(function (s) {
  sedes[s[0]] = { id: s[0], nombre: s[1], lugar: s[2], musica: 'sede_' + s[0], mapa: { x: s[3], y: s[4] } };
});
/* sedes de los jefes y de los pitucos: en el mapa marcan Lima */
[['biblioteca', 'BIBLIOTECA', 'Salón de los Espejos'], ['dudas', 'DUDAS ETERNAS', 'Set del podcast'],
  ['pitucorp', 'PITUCORP', 'Set de la Pitucorp']].forEach(function (s) {
  sedes[s[0]] = { id: s[0], nombre: s[1], lugar: s[2], musica: 'sede_' + s[0], mapa: { x: 177, y: 113 } };
});

BL.datos = {
  ANCHO: 960, ALTO: 540, MUNDO: 1400, SUELO: 470, PROFUNDIDAD: 36, /* px que se baja el dibujo para pisar dentro del piso */
  GRAVEDAD: .9, SEP_MAX: 860, TORSO: 125, CAJA_MAX: 215,
  personajes: personajes,
  orden: ['alex', 'gianna', 'amigable', 'lucho', 'sofia', 'librero', 'francisco', 'matt'],
  jefes: ['merlin', 'kevin'],
  pitucos: ['cinesmero', 'porro', 'abogado'],
  ataques: ataques,
  sedes: sedes,
  super: superAtaque,
  /* CPU: retraso de lectura y probabilidad de bloqueo por dificultad */
  niveles: { facil: { retraso: 24, bloqueo: .25, acierto: .35 }, normal: { retraso: 15, bloqueo: .5, acierto: .6 },
    dificil: { retraso: 9, bloqueo: .7, acierto: .85 } },
  /* rango útil (px entre centros) y frecuencia de cada especial para la CPU;
     superProb (por paso) y ahorro (rounds en que guarda la barra) regulan su súper y equilibran CPU contra CPU */
  iaEspecial: {
    tirapiedra: { min: 220, max: 560, prob: .15, superProb: .0002, ahorro: 0 }, lluvia: { min: 150, max: 800, prob: .35, superProb: .008, ahorro: .25 },
    latigo: { min: 180, max: 320, prob: .15, superProb: .0004, ahorro: 0 }, funa: { min: 200, max: 800, prob: .4, superProb: .006, ahorro: .2 },
    lazo: { min: 130, max: 390, prob: .45, superProb: .005, ahorro: .15 }, rayo: { min: 200, max: 850, prob: .3, superProb: .003, ahorro: 0 },
    chamanismo: { min: 130, max: 450, prob: .4, superProb: .004, ahorro: .1 }, exorcismo: { min: 0, max: 400, prob: .6, cerca: 170, anticipa: .4, superProb: .0008, ahorro: 0 },
    espejo: { min: 120, max: 800, prob: .4, superProb: .004, ahorro: .1 }, eco: { min: 180, max: 620, prob: .35, superProb: .002, ahorro: .1 },
    teoria: { min: 220, max: 700, prob: .35, superProb: .003, ahorro: .1 }, ladrido: { min: 60, max: 225, prob: .4, superProb: .006, ahorro: .3 },
    rasta: { min: 130, max: 340, prob: .4, superProb: .003, ahorro: .1 }
  }
};
})();
