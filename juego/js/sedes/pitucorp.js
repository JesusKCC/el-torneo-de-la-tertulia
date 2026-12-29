// Sede: Pitucorp — Set de grabación nocturno de Pitucos Marrones
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.escenarios || !BL.escenarios.registrar) return;
  var u = BL.escenarios.util, px = u.px;

  var PAR_D = '#1f1a24', PAR = '#2d2530', PAR_L = '#3b303a';
  var ORO = '#c9973a', ORO_L = '#f0cf74', ORO_D = '#8f6a28';
  var TUR = '#1f6f70', TUR_L = '#2f9490', TUR_D = '#154b4d';
  var MAD = '#5a3a28', MAD_D = '#3e281c', MAD_S = '#261811';
  var MET = '#8c8f98', MET_M = '#585b66', MET_D = '#2d2f38';
  var SUE = '#33252a', SUE_D = '#281d22';

  var FOCOS = [172, 240, 370, 438];
  var MICS = [258, 305, 352];

  // Edificios de la ciudad nocturna en el ventanal (x 200..350, y 34..140)
  var EDIF = [
    { x: 204, w: 18, y: 84, col: '#181726', win: 2 },
    { x: 221, w: 24, y: 66, col: '#1e1c30', win: 3, ant: 233 },
    { x: 244, w: 16, y: 92, col: '#161524', win: 2 },
    { x: 259, w: 28, y: 58, col: '#221f36', win: 3, ant: 273 },
    { x: 286, w: 20, y: 78, col: '#1a182b', win: 2 },
    { x: 305, w: 26, y: 62, col: '#211e34', win: 3 },
    { x: 330, w: 18, y: 82, col: '#171625', win: 2 }
  ];

  // Mapa de segmentos para dígitos 0..9 (a,b,c,d,e,f,g)
  var DIGITOS = [
    [1, 1, 1, 1, 1, 1, 0], // 0
    [0, 1, 1, 0, 0, 0, 0], // 1
    [1, 1, 0, 1, 1, 0, 1], // 2
    [1, 1, 1, 1, 0, 0, 1], // 3
    [0, 1, 1, 0, 0, 1, 1], // 4
    [1, 0, 1, 1, 0, 1, 1], // 5
    [1, 0, 1, 1, 1, 1, 1], // 6
    [1, 1, 1, 0, 0, 0, 0], // 7
    [1, 1, 1, 1, 1, 1, 1], // 8
    [1, 1, 1, 1, 0, 1, 1]  // 9
  ];

  function romboAcustico(c, cx, cy) {
    // Panel acústico en rombo (radio 11 vpx), sombreado en dos planos
    for (var dy = -10; dy <= 10; dy++) {
      var hw = 10 - Math.abs(dy);
      if (hw < 0) continue;
      px(c, cx - hw, cy + dy, hw + 1, 1, dy < 0 ? PAR_L : PAR);
      px(c, cx + 1, cy + dy, hw, 1, dy < 0 ? PAR : PAR_D);
    }
    px(c, cx - 1, cy - 1, 2, 2, PAR_D);
  }

  function panelesAcusticos(c, x0, x1) {
    // Cuadrícula de paneles acústicos en rombos en los muros laterales de far
    px(c, x0, 26, x1 - x0, 156, '#231d29');
    px(c, x0, 26, x1 - x0, 2, PAR_L);
    px(c, x0, 180, x1 - x0, 3, PAR_D);
    for (var row = 0; row < 6; row++) {
      var cy = 40 + row * 24;
      var off = (row % 2) * 13;
      for (var cx = x0 + 14 + off; cx <= x1 - 14; cx += 26) {
        romboAcustico(c, cx, cy);
      }
    }
  }

  function ventanalCiudad(c) {
    // Marco exterior en x 200..350, y 34..140
    px(c, 196, 30, 158, 114, MAD_D);
    px(c, 198, 32, 154, 110, MET_D);
    // Cielo nocturno en bandas con tramado píxel dentro de 200..350
    px(c, 200, 34, 150, 26, '#10101e');
    px(c, 200, 60, 150, 26, '#161529');
    px(c, 200, 86, 150, 26, '#1e1b33');
    px(c, 200, 112, 150, 28, '#262039');
    for (var dx = 200; dx < 350; dx += 4) {
      px(c, dx, 59, 2, 1, '#161529');
      px(c, dx + 2, 60, 2, 1, '#10101e');
      px(c, dx, 85, 2, 1, '#1e1b33');
      px(c, dx + 2, 86, 2, 1, '#161529');
    }
    // Estrellas discretas en la franja superior
    var est = [[212, 42], [229, 50], [250, 40], [278, 46], [298, 39], [318, 48], [338, 43], [264, 52]];
    for (var i = 0; i < est.length; i++) {
      px(c, est[i][0], est[i][1], 1, 1, i % 3 === 0 ? ORO_L : '#b8bed4');
    }
    // Luna discreta arriba a la izquierda del ventanal
    u.elipse(c, 214, 48, 5, 5, '#e8dfb8');
    u.elipse(c, 216, 47, 4, 4, '#10101e');

    // Horizonte de edificios lejanos
    px(c, 200, 102, 150, 38, '#141220');
    for (var b = 0; b < EDIF.length; b++) {
      var e = EDIF[b];
      px(c, e.x, e.y, e.w, 140 - e.y, e.col);
      px(c, e.x, e.y, e.w, 1, '#312c46');
      if (e.ant) {
        px(c, e.ant, e.y - 11, 1, 11, MET_M);
      }
      // Rejilla base de ventanas apagadas
      for (var wy = e.y + 5; wy < 134; wy += 7) {
        for (var wi = 0; wi < e.win; wi++) {
          var wx = e.x + 3 + wi * 6;
          if (wx + 3 < e.x + e.w) {
            px(c, wx, wy, 3, 4, '#2a263c');
          }
        }
      }
    }
    // Parteluces metálicos del ventanal
    px(c, 249, 34, 2, 106, MET_D);
    px(c, 299, 34, 2, 106, MET_D);
    px(c, 200, 96, 150, 2, MET_D);
    // Repisa interior del ventanal
    px(c, 195, 140, 160, 4, MAD);
    px(c, 195, 144, 160, 2, MAD_S);
  }

  function cuyRampante(c, cx, cy, dir) {
    // Cuy dorado rampante en píxel art: dir = 1 mira a la derecha, -1 a la izquierda
    // Base/patas traseras (abajo), panza gordita, cabecita y patitas delanteras alzadas
    var bloques = [
      // [dx desde centro del cuy, dy, w, h, color]
      [-7, 10, 9, 4, ORO_D],    // patitas traseras
      [-6, 13, 8, 2, ORO],      // apoyo
      [-8, -1, 12, 12, ORO],    // cuerpo/lomo regordete
      [-6, 0, 8, 9, ORO_L],     // brillo lomo/panza
      [-9, 3, 4, 7, ORO_D],     // sombra trasera
      [-3, -10, 11, 10, ORO],   // cabeza grande y tierna
      [-1, -9, 7, 6, ORO_L],    // brillo mejilla y frente
      [5, -7, 4, 5, ORO],       // hocico romo
      [7, -6, 2, 2, ORO_D],     // naricita
      [-4, -12, 4, 3, ORO_D],   // oreja redondeada
      [-3, -11, 2, 2, ORO_L],   // interior oreja
      [4, -8, 1, 2, '#3a2410'], // ojo
      [3, 0, 6, 3, ORO_L],      // patita delantera superior alzada
      [3, 4, 5, 3, ORO],        // patita delantera inferior
      [-1, 5, 5, 5, ORO_D]      // sombra cadera
    ];
    for (var i = 0; i < bloques.length; i++) {
      var b = bloques[i];
      var bx = dir === 1 ? cx + b[0] : cx - b[0] - b[2];
      // Atenuar el dorado claro por debajo de y=100 para legibilidad
      var col = b[4];
      if (cy + b[1] > 100 && col === ORO_L) col = ORO;
      px(c, bx, cy + b[1], b[2], b[3], col);
    }
  }

  function estandarteCuyes(c) {
    // Estandarte con dos cuyes dorados rampantes, x 262..348, y 58..150, sin letras
    // Cuerdas al techo y barra dorada
    px(c, 272, 0, 1, 58, MET_D);
    px(c, 338, 0, 1, 58, MET_D);
    px(c, 258, 56, 94, 4, ORO_D);
    px(c, 259, 57, 92, 2, ORO_L);
    px(c, 256, 55, 4, 6, ORO);
    px(c, 350, 55, 4, 6, ORO);

    // Paño principal (x 262..348, y 60..136) + remate heráldico en punta hasta y 150
    px(c, 262, 60, 86, 76, TUR_D);
    px(c, 265, 62, 80, 72, TUR);
    u.trapecio(c, 262, 86, 136, 305, 0, 150, TUR_D);
    u.trapecio(c, 266, 78, 135, 305, 0, 147, TUR);

    // Doble ribete dorado (sin letras)
    px(c, 262, 60, 86, 2, ORO_L);
    px(c, 262, 60, 2, 76, ORO);
    px(c, 346, 60, 2, 76, ORO);
    px(c, 266, 64, 78, 1, ORO_D);
    px(c, 266, 132, 78, 1, ORO_D);
    u.linea(c, 262, 136, 305, 150, ORO, 2);
    u.linea(c, 348, 136, 305, 150, ORO, 2);

    // Escudo oscuro central detrás de los cuyes para contraste nítido
    px(c, 271, 68, 68, 58, '#1a1522');
    px(c, 273, 70, 64, 54, '#241c2d');
    px(c, 271, 68, 68, 1, ORO_D);
    px(c, 271, 125, 68, 1, ORO_D);

    // Coronita heráldica diminuta entre los dos cuyes (y 73..81)
    px(c, 299, 78, 12, 4, ORO);
    px(c, 299, 75, 2, 3, ORO_L);
    px(c, 304, 73, 2, 5, ORO_L);
    px(c, 309, 75, 2, 3, ORO_L);
    px(c, 300, 80, 10, 1, ORO_D);

    // Dos cuyes dorados rampantes mirándose (izq y der del escudo)
    cuyRampante(c, 287, 98, 1);
    cuyRampante(c, 323, 98, -1);

    // Pedestal heráldico bajo los cuyes
    px(c, 277, 114, 56, 3, ORO);
    px(c, 284, 117, 42, 3, ORO_D);
    px(c, 301, 112, 8, 5, ORO_D);
    // Borla dorada inferior
    px(c, 304, 148, 2, 5, ORO);
  }

  function repisaYClaquetas(c) {
    // Repisa de madera con claquetas en x 22..118, y 96..235
    px(c, 22, 96, 96, 139, MAD_S);
    px(c, 25, 99, 90, 132, '#20161c');
    // Baldas de madera
    var baldas = [96, 130, 164, 198, 231];
    for (var i = 0; i < baldas.length; i++) {
      px(c, 22, baldas[i], 96, 4, MAD);
      px(c, 22, baldas[i] + 3, 96, 1, MAD_D);
    }
    // Laterales
    px(c, 22, 96, 4, 139, MAD);
    px(c, 114, 96, 4, 139, MAD);

    // Claquetas de cine en las baldas (rayas diagonales en la barra superior, sin letras)
    var claq = [
      { x: 32, y: 108, w: 24, h: 22, abierta: true },
      { x: 64, y: 111, w: 22, h: 19, abierta: false },
      { x: 92, y: 106, w: 16, h: 24, abierta: false },
      { x: 30, y: 142, w: 26, h: 22, abierta: false },
      { x: 82, y: 144, w: 24, h: 20, abierta: true },
      { x: 36, y: 176, w: 22, h: 22, abierta: false }
    ];
    for (var k = 0; k < claq.length; k++) {
      var q = claq[k];
      px(c, q.x, q.y + 4, q.w, q.h - 4, '#24252e');
      px(c, q.x + 1, q.y + 5, q.w - 2, q.h - 6, '#323440');
      // Líneas horizontales de pizarra (sin texto)
      px(c, q.x + 3, q.y + 10, q.w - 6, 1, MET_M);
      px(c, q.x + 3, q.y + 14, q.w - 8, 1, MET_M);
      // Barra superior a rayas
      px(c, q.x, q.y, q.w, 4, '#1b1c24');
      for (var sx = 2; sx < q.w - 2; sx += 6) {
        px(c, q.x + sx, q.y, 3, 4, '#a2a5b0');
      }
      if (q.abierta) {
        u.linea(c, q.x, q.y, q.x + q.w - 2, q.y - 6, '#1b1c24', 3);
        u.linea(c, q.x + 4, q.y - 1, q.x + 8, q.y - 3, '#a2a5b0', 2);
        u.linea(c, q.x + 13, q.y - 4, q.x + 17, q.y - 5, '#a2a5b0', 2);
      }
    }
    // Latas de rollo y cajas de archivo en baldas bajas
    px(c, 62, 150, 14, 14, ORO_D);
    px(c, 64, 152, 10, 10, ORO);
    px(c, 66, 178, 40, 20, TUR_D);
    px(c, 68, 180, 36, 16, TUR);
    px(c, 74, 186, 24, 3, ORO_D);
    px(c, 30, 208, 34, 23, MAD_D);
    px(c, 70, 212, 38, 19, MET_D);
    px(c, 72, 214, 34, 3, MET_M);
  }

  function maquinaTurnos(c) {
    // Máquina de turnos en x 134..184, y 116..235 (visible en todas las cámaras)
    // Poste y base
    px(c, 142, 229, 34, 6, MET_D);
    px(c, 145, 227, 28, 3, MET_M);
    px(c, 156, 174, 6, 54, MET_D);
    px(c, 157, 174, 2, 54, MET);

    // Dispensador en caracol ("separa turno") en y 152..176
    u.elipse(c, 159, 163, 13, 12, '#7d2834');
    u.elipse(c, 159, 163, 10, 9, '#9a3642');
    u.elipse(c, 159, 163, 4, 4, MET_D);
    px(c, 152, 172, 14, 5, MET_D);
    // Boletito asomando abajo
    px(c, 155, 176, 8, 7, '#c8c4b4');
    px(c, 156, 179, 6, 1, '#7d2834');

    // Mástil al tablero digital superior (sin letras)
    px(c, 158, 142, 3, 10, MET_D);
    // Caja del visor de turno en x 138..180, y 116..144
    px(c, 138, 116, 42, 28, MET_D);
    px(c, 139, 117, 40, 2, MET_M);
    px(c, 141, 120, 36, 20, '#140f16');
    px(c, 141, 120, 36, 1, ORO_D);
    px(c, 141, 139, 36, 1, ORO_D);
  }

  function jaulaOficina(c, xCentro, esCuy) {
    // Jaula-oficina miniatura en x 205 (cuy) y x 400 (hámster), y 174..235
    var x0 = xCentro - 13;
    // Pedestal de madera oscura
    px(c, x0, 204, 26, 31, MAD_S);
    px(c, x0 + 2, 206, 22, 27, MAD_D);
    px(c, x0 - 1, 202, 28, 3, MAD);
    // Plaquita dorada en el pedestal (cuy más dorada, hámster turquesa)
    px(c, x0 + 6, 212, 14, 5, esCuy ? ORO_D : TUR_D);
    px(c, x0 + 7, 213, 12, 3, esCuy ? ORO : TUR_L);

    // Cubículo de la jaula-oficina (y 174..202)
    px(c, x0, 174, 26, 28, MET_D);
    px(c, x0 + 2, 176, 22, 24, '#241e2a');
    // Piso con viruta cálida apagada
    px(c, x0 + 2, 195, 22, 5, '#6b5538');
    px(c, x0 + 3, 196, 20, 2, '#7d6542');

    if (esCuy) {
      // Mini escritorio gerencial y mini monitor dentro de la jaula del cuy
      px(c, x0 + 5, 190, 12, 6, MAD);
      px(c, x0 + 6, 191, 10, 4, MAD_D);
      px(c, x0 + 14, 185, 5, 5, MET_D);
      px(c, x0 + 15, 186, 3, 3, TUR_L);
      // Bebedero colgado
      px(c, x0 + 20, 180, 3, 9, '#5e8896');
      px(c, x0 + 20, 189, 2, 3, MET);
    } else {
      // Rueda de hámster y mini archivador en la jaula derecha
      u.elipse(c, xCentro - 3, 188, 6, 6, MET_M);
      u.elipse(c, xCentro - 3, 188, 4, 4, '#241e2a');
      px(c, xCentro - 4, 187, 2, 2, ORO);
      px(c, x0 + 16, 187, 6, 9, TUR_D);
      px(c, x0 + 17, 189, 4, 1, ORO_D);
      px(c, x0 + 17, 192, 4, 1, ORO_D);
    }

    // Barrotes verticales finos y techo dorado/metálico
    for (var bx = x0 + 5; bx < x0 + 24; bx += 5) {
      px(c, bx, 176, 1, 24, MET_M);
    }
    px(c, x0 - 1, 172, 28, 3, esCuy ? ORO_D : MET_M);
    px(c, x0 + 1, 173, 24, 1, esCuy ? ORO : MET);
  }

  function mesaPodcast(c) {
    // Tres sillas detrás de la mesa (x 258, 305, 352)
    for (var i = 0; i < MICS.length; i++) {
      var sx = MICS[i];
      px(c, sx - 11, 177, 22, 21, MET_D);
      px(c, sx - 9, 179, 18, 17, '#342c3c');
      px(c, sx - 8, 180, 16, 2, TUR_D);
    }

    // Mesa de pódcast x 225..385, y 196..235
    px(c, 225, 196, 160, 5, MAD);
    px(c, 225, 196, 160, 2, '#6e4934');
    px(c, 228, 201, 154, 34, MAD_S);
    px(c, 232, 205, 146, 25, MAD_D);
    // Panel frontal turquesa con marco dorado (estilo corporativo Pitucorp, sin texto)
    px(c, 240, 209, 130, 17, TUR_D);
    px(c, 242, 211, 126, 13, TUR);
    px(c, 240, 209, 130, 1, ORO_D);
    px(c, 240, 225, 130, 1, ORO_D);
    // Emblema geométrico central dorado (rombo pequeño)
    px(c, 301, 215, 8, 5, ORO_D);
    px(c, 303, 216, 4, 3, ORO);
    // Zócalo oscuro
    px(c, 227, 231, 156, 4, '#18100d');

    // Tres micrófonos de brazo en x 258, 305 y 352
    var tazaCol = [TUR_L, ORO_D, '#6e4934'];
    for (var m = 0; m < MICS.length; m++) {
      var mx = MICS[m];
      px(c, mx - 2, 193, 5, 3, MET_D);
      u.linea(c, mx, 193, mx + 7, 182, MET_M, 2);
      u.linea(c, mx + 7, 182, mx + 1, 174, MET, 2);
      // Cápsula y antipop
      px(c, mx - 4, 170, 8, 5, MET_D);
      px(c, mx - 3, 171, 6, 3, MET);
      px(c, mx - 6, 171, 2, 4, MET_M);
      // Taza/vaso sobre la mesa
      px(c, mx - 14, 190, 5, 6, tazaCol[m]);
      px(c, mx - 9, 191, 2, 4, tazaCol[m]);
    }
    // Pequeños audífonos apoyados en el borde izquierdo de la mesa
    px(c, 231, 191, 7, 5, MET_D);
    px(c, 232, 190, 5, 2, ORO_D);
  }

  function consolaAudio(c) {
    // Consola de audio en x 424..496, y 144..235
    // Patas y bastidor
    px(c, 428, 192, 6, 43, MET_D);
    px(c, 486, 192, 6, 43, MET_D);
    px(c, 434, 212, 52, 4, MET_D);
    // Cuerpo de la mesa mezcladora
    u.trapecio(c, 426, 68, 172, 424, 72, 194, MET_D);
    u.trapecio(c, 429, 62, 174, 427, 66, 191, '#393b46');
    // Canaletas y faders
    for (var fx = 433; fx <= 485; fx += 7) {
      px(c, fx, 177, 1, 12, '#1d1e26');
      var fy = 179 + ((fx * 3) % 7);
      px(c, fx - 1, fy, 3, 2, MET);
      px(c, fx, 175, 2, 1, fx % 14 === 0 ? TUR_L : ORO_D);
    }
    // Puente superior de medidores
    px(c, 428, 162, 64, 11, MET_D);
    px(c, 431, 164, 58, 7, '#16141d');
    // Dos parlantes monitores de estudio a los lados del puente
    var monX = [427, 479];
    for (var m = 0; m < 2; m++) {
      var mx = monX[m];
      px(c, mx, 144, 14, 18, MET_D);
      px(c, mx + 2, 146, 10, 14, '#363844');
      u.elipse(c, mx + 7, 155, 4, 4, '#1b1c24');
      u.elipse(c, mx + 7, 155, 2, 2, ORO_D);
      px(c, mx + 6, 148, 2, 2, MET);
    }
  }

  function estanteLibros(c) {
    // Estante con libros en x 504..590, y 90..235
    px(c, 504, 90, 86, 145, MAD_S);
    px(c, 507, 93, 80, 138, '#1e161d');
    var baldas = [90, 124, 158, 192, 231];
    for (var i = 0; i < baldas.length; i++) {
      px(c, 504, baldas[i], 86, 4, MAD);
      px(c, 504, baldas[i] + 3, 86, 1, MAD_D);
    }
    px(c, 504, 90, 4, 145, MAD);
    px(c, 586, 90, 4, 145, MAD);

    // Trofeo de cuy dorado miniatura sobre el techo del estante (y 74..90)
    px(c, 538, 86, 14, 4, MAD_D);
    px(c, 541, 83, 8, 3, ORO_D);
    px(c, 542, 76, 7, 7, ORO);
    px(c, 543, 77, 4, 4, ORO_L);

    // Libros de colores sobrios en cada balda
    var cols = [TUR_D, '#6e323c', ORO_D, '#39465e', '#4c5e42', '#5a3a28', TUR];
    var rng = u.crearRng(771);
    for (var row = 0; row < 4; row++) {
      var yBase = baldas[row + 1];
      var lx = 510;
      while (lx < 580) {
        var bw = 4 + Math.floor(rng() * 5);
        var bh = 16 + Math.floor(rng() * 11);
        if (lx + bw > 583) break;
        var col = cols[Math.floor(rng() * cols.length)];
        px(c, lx, yBase - bh, bw, bh, col);
        px(c, lx, yBase - bh, bw, 1, PAR_L);
        px(c, lx + 1, yBase - bh + 4, bw - 2, 1, ORO_D);
        lx += bw + 1;
      }
    }
  }

  function cajaLucesYCables(c, x0, der) {
    // Objetos bajos <= 20 vpx sobre SUELO_VY en x<110 o x>610
    var bx = der ? x0 + 36 : x0 + 10;
    // Caja de luces de suelo (par-can / barra LED)
    px(c, bx, 224, 34, 15, MET_D);
    px(c, bx + 2, 226, 30, 10, '#3a3d4a');
    px(c, bx + 4, 222, 26, 3, MET_M);
    // Lentes superiores apagadas/tenues
    px(c, bx + 6, 223, 5, 2, TUR_L);
    px(c, bx + 15, 223, 5, 2, ORO);
    px(c, bx + 24, 223, 5, 2, TUR_L);
    // Cables enrollados y cinta de escenario
    var cx = der ? x0 + 6 : x0 + 50;
    u.elipse(c, cx + 12, 238, 12, 4, '#18151d');
    u.elipse(c, cx + 12, 238, 8, 2, '#2d2834');
    u.linea(c, bx + (der ? 0 : 34), 237, cx + 12, 240, '#16131b', 2);
    px(c, cx + 8, 236, 4, 3, ORO_D);
  }

  function construir(far, mid, near) {
    // FAR: pared del estudio nocturno, paneles acústicos en rombos y ventanal con ciudad
    px(far, 0, 0, u.FAR_W, u.VH, PAR_D);
    px(far, 0, 0, u.FAR_W, 24, PAR);
    px(far, 0, 23, u.FAR_W, 2, ORO_D);
    // Zócalo inferior de madera oscura en la pared del fondo
    px(far, 0, 184, u.FAR_W, 86, '#1a1520');
    px(far, 0, 184, u.FAR_W, 3, MAD_D);

    panelesAcusticos(far, 4, 190);
    panelesAcusticos(far, 358, 540);
    ventanalCiudad(far);

    // MID: parrilla de focos, estandarte de cuyes, luz al aire, repisa, turnos, jaulas, mesa, consola, estante
    // Parrilla metálica superior de luces
    px(mid, 140, 42, 330, 3, MET_D);
    px(mid, 140, 44, 330, 1, MET_M);
    for (var f = 0; f < FOCOS.length; f++) {
      var fx = FOCOS[f];
      px(mid, fx, 0, 2, 46, MET_D);
      px(mid, fx - 5, 45, 12, 8, MET_D);
      px(mid, fx - 4, 46, 10, 5, MET_M);
      px(mid, fx - 3, 53, 8, 2, ORO_L);
    }

    estandarteCuyes(mid);

    // Caja de luz roja "al aire" sin texto bajo el estandarte (x 305, y 157)
    px(mid, 297, 153, 16, 8, MET_D);
    px(mid, 299, 155, 12, 4, '#4e1520');

    repisaYClaquetas(mid);
    maquinaTurnos(mid);
    jaulaOficina(mid, 205, true);
    jaulaOficina(mid, 400, false);
    mesaPodcast(mid);
    consolaAudio(mid);
    estanteLibros(mid);

    // NEAR: suelo de tablas oscuras con alfombra turquesa, cables y cajas de luces en extremos
    u.suelo(near, u.NEAR_W, u.SUELO_VY, u.VH, u.NEAR_W >> 1, {
      base: SUE, alt: SUE_D, linea: '#1a1216', borde: '#4a373f', luz: '#3c2c33',
      estilo: 'tablas', filas: 8, pasoX: 28, semilla: 512
    });
    // Alfombra turquesa en perspectiva sobre las tablas
    u.trapecio(near, 158, 404, 238, 120, 480, 268, TUR_D);
    u.trapecio(near, 164, 392, 240, 128, 464, 266, TUR);
    // Cenefa dorada y líneas sutiles de tejido en la alfombra
    px(near, 160, 238, 400, 1, ORO_D);
    px(near, 122, 267, 476, 1, ORO_D);
    u.linea(near, 161, 239, 124, 267, ORO_D, 1);
    u.linea(near, 559, 239, 596, 267, ORO_D, 1);
    for (var ry = 244; ry <= 262; ry += 6) {
      var fr = (ry - 238) / 30;
      var rx0 = Math.round(168 - fr * 34);
      var rw = Math.round(384 + fr * 68);
      px(near, rx0, ry, rw, 1, TUR_L);
    }

    // Cables y cajas de luces bajas en x<110 y x>610
    cajaLucesYCables(near, 14, false);
    cajaLucesYCables(near, 622, true);
  }

  function pintarDigito(ctx, dx, dy, num, col) {
    // Dibuja un dígito 7 segmentos en píxeles de pantalla (14×22 px)
    var seg = DIGITOS[num % 10];
    ctx.fillStyle = col;
    if (seg[0]) ctx.fillRect(dx + 2, dy, 10, 2);      // a
    if (seg[1]) ctx.fillRect(dx + 12, dy + 2, 2, 8);  // b
    if (seg[2]) ctx.fillRect(dx + 12, dy + 12, 2, 8); // c
    if (seg[3]) ctx.fillRect(dx + 2, dy + 20, 10, 2); // d
    if (seg[4]) ctx.fillRect(dx, dy + 12, 2, 8);      // e
    if (seg[5]) ctx.fillRect(dx, dy + 2, 2, 8);       // f
    if (seg[6]) ctx.fillRect(dx + 2, dy + 10, 10, 2); // g
  }

  function lejos(ctx, t, cam, inten, x) {
    // 4. Ventanas de la ciudad nocturna que se encienden y apagan lentamente
    var baseX = x.far;
    var ciclo = Math.floor(t / 75);
    for (var b = 0; b < EDIF.length; b++) {
      var e = EDIF[b];
      var idx = 0;
      for (var wy = e.y + 5; wy < 130; wy += 14) {
        for (var wi = 0; wi < e.win; wi++) {
          var wx = e.x + 3 + wi * 6;
          if (wx + 3 >= e.x + e.w) continue;
          var seed = b * 31 + idx * 13 + 7;
          var fase = Math.floor((t + u.hash01(seed) * 480) / 140);
          var on = u.hash01(seed + fase * 17) > 0.56;
          if (on) {
            var calida = u.hash01(seed * 3) > 0.28;
            // Tono más sobrio por debajo de y 100 para no competir con los luchadores
            var alfa = wy > 100 ? 0.34 : 0.62;
            ctx.fillStyle = calida
              ? 'rgba(240,207,116,' + alfa + ')'
              : 'rgba(130,210,206,' + (alfa * 0.85).toFixed(2) + ')';
            ctx.fillRect(baseX + wx * 2, wy * 2, 6, 8);
          }
          idx++;
        }
      }
      // Balizas rojas lentas en antenas (periodo 90 f)
      if (e.ant) {
        var bal = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 0.07 + b * 2));
        ctx.fillStyle = 'rgba(255,90,90,' + bal.toFixed(2) + ')';
        ctx.fillRect(baseX + e.ant * 2 - 1, (e.y - 12) * 2, 4, 4);
      }
    }
    // Destello leve de estrellas en el ventanal
    var stIdx = ciclo % 4;
    var estX = [212, 250, 298, 338][stIdx];
    var estY = [42, 40, 39, 43][stIdx];
    ctx.fillStyle = 'rgba(240,207,116,0.45)';
    ctx.fillRect(baseX + estX * 2 - 1, estY * 2 - 1, 4, 4);
    // Parteluces del ventanal siempre por delante de las luces urbanas
    ctx.fillStyle = MET_D;
    ctx.fillRect(baseX + 249 * 2, 34 * 2, 4, 106 * 2);
    ctx.fillRect(baseX + 299 * 2, 34 * 2, 4, 106 * 2);
    ctx.fillRect(baseX + 200 * 2, 96 * 2, 150 * 2, 4);
  }

  function animar(ctx, t, cam, inten, x) {
    // 1. Brillo diagonal que recorre los cuyes dorados del estandarte
    var brT = t % 240;
    if (brT < 56) {
      var sx = x.mid + 272 * 2, sy = 70 * 2, sw = 66 * 2, sh = 54 * 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, sw, sh);
      ctx.clip();
      var prog = brT / 56;
      var bx = sx - 36 + prog * (sw + 72);
      ctx.fillStyle = 'rgba(240,207,116,0.34)';
      for (var k = 0; k < 10; k++) {
        ctx.fillRect(Math.round(bx - k * 5), sy + k * 11, 14, 11);
      }
      ctx.fillStyle = 'rgba(255,244,196,0.28)';
      for (var k2 = 0; k2 < 5; k2++) {
        ctx.fillRect(Math.round(bx + 3 - k2 * 10), sy + k2 * 22, 6, 12);
      }
      ctx.restore();
    }

    // 2. Número de la máquina de turnos que avanza (01..99)
    var numTurno = 1 + (Math.floor(t / 90) % 99);
    var tx = x.mid + 146 * 2, ty = 124 * 2;
    var flash = (t % 90) < 10;
    ctx.fillStyle = flash ? 'rgba(255,140,90,0.16)' : 'rgba(220,86,70,0.08)';
    ctx.fillRect(tx - 6, ty - 4, 52, 32);
    var colDig = flash ? '#f0cf74' : '#d96b52';
    pintarDigito(ctx, tx, ty, Math.floor(numTurno / 10), colDig);
    pintarDigito(ctx, tx + 22, ty, numTurno % 10, colDig);

    // 3. Luz roja "al aire" que late suavemente (sin texto)
    var lat = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 72);
    var ax = x.mid + 305 * 2, ay = 157 * 2;
    ctx.fillStyle = 'rgba(235,64,72,' + (0.07 + 0.14 * lat).toFixed(3) + ')';
    ctx.fillRect(ax - 22, ay - 10, 44, 20);
    ctx.fillStyle = 'rgba(255,96,92,' + (0.32 + 0.52 * lat).toFixed(3) + ')';
    ctx.fillRect(ax - 10, ay - 3, 20, 6);

    // 5. Un cuy que asoma cada 600 f desde la jaula-oficina izquierda (x 205)
    var cyc = t % 600;
    if (cyc < 130) {
      var asoma;
      if (cyc < 22) asoma = cyc / 22;
      else if (cyc > 106) asoma = (130 - cyc) / 24;
      else asoma = 1;
      var cxC = x.mid + 205 * 2;
      var cyC = Math.round(189 * 2 - asoma * 14);
      var guino = (cyc >= 54 && cyc <= 62);
      ctx.save();
      ctx.beginPath();
      ctx.rect(cxC - 20, 175 * 2, 40, 16 * 2);
      ctx.clip();
      // Cabeza, orejitas y patitas del cuy asomando sobre el mini escritorio
      ctx.fillStyle = '#c9973a';
      ctx.fillRect(cxC - 9, cyC, 18, 13);
      ctx.fillStyle = '#e2be6c';
      ctx.fillRect(cxC - 6, cyC + 2, 12, 8);
      // Orejas redondeadas con ligero movimiento
      var ear = Math.round(Math.sin(t * 0.25));
      ctx.fillStyle = '#8f6a28';
      ctx.fillRect(cxC - 11, cyC - 2 + ear, 4, 4);
      ctx.fillRect(cxC + 7, cyC - 2 - ear, 4, 4);
      // Ojos y naricita
      ctx.fillStyle = '#241812';
      if (!guino) {
        ctx.fillRect(cxC - 5, cyC + 4, 2, 2);
        ctx.fillRect(cxC + 3, cyC + 4, 2, 2);
      } else {
        ctx.fillRect(cxC - 5, cyC + 5, 2, 1);
        ctx.fillRect(cxC + 3, cyC + 5, 2, 1);
      }
      ctx.fillStyle = '#d48686';
      ctx.fillRect(cxC - 1, cyC + 7, 3, 2);
      // Patitas apoyadas
      ctx.fillStyle = '#d8b05c';
      ctx.fillRect(cxC - 7, cyC + 11, 4, 3);
      ctx.fillRect(cxC + 3, cyC + 11, 4, 3);
      ctx.restore();
    }

    // Rueda de la jaula-oficina del hámster (x 400) girando a intervalos
    var wrX = x.mid + 397 * 2, wrY = 188 * 2;
    var wAng = (t % 360 < 140) ? t * 0.2 : 0;
    ctx.fillStyle = 'rgba(201,151,58,0.55)';
    for (var sp = 0; sp < 4; sp++) {
      var sa = wAng + sp * (Math.PI / 2);
      ctx.fillRect(Math.round(wrX + Math.cos(sa) * 7) - 1, Math.round(wrY + Math.sin(sa) * 7) - 1, 2, 2);
    }

    // Vúmetros sutiles en la consola de audio (x 434..486, y 167)
    var conX = x.mid + 434 * 2, conY = 167 * 2;
    for (var vu = 0; vu < 6; vu++) {
      var nivel = Math.round(3 + (2 + 4 * inten) * (0.5 + 0.5 * Math.sin(t * 0.14 + vu * 1.4)));
      ctx.fillStyle = vu % 2 === 0 ? 'rgba(47,148,144,0.55)' : 'rgba(201,151,58,0.55)';
      ctx.fillRect(conX + vu * 18, conY + 8 - nivel, 10, nivel);
    }

    // 6. Focos superiores según inten (haces sobrios y cálidos/turquesa)
    var aFoco = 0.045 + 0.075 * inten;
    for (var f = 0; f < FOCOS.length; f++) {
      var fx = x.mid + FOCOS[f] * 2;
      var esTur = (f === 0 || f === 3);
      ctx.fillStyle = esTur
        ? 'rgba(47,148,144,' + aFoco.toFixed(3) + ')'
        : 'rgba(240,207,116,' + aFoco.toFixed(3) + ')';
      for (var sl = 0; sl < 5; sl++) {
        var sw2 = 16 + sl * 18;
        var sy2 = 55 * 2 + sl * 24;
        ctx.fillRect(Math.round(fx - sw2 * 0.5), sy2, sw2, 24);
      }
    }

    // Resplandor bajo de las cajas de luces de near según inten
    var aCaja = 0.07 + 0.14 * inten;
    var cPos = [41, 675];
    for (var c2 = 0; c2 < 2; c2++) {
      var cx2 = x.near + cPos[c2] * 2;
      if (cx2 < -40 || cx2 > 1000) continue;
      ctx.fillStyle = 'rgba(47,148,144,' + aCaja.toFixed(3) + ')';
      ctx.fillRect(cx2 - 22, 424, 44, 24);
    }

    // Motas discretas flotando bajo los focos superiores
    ctx.fillStyle = 'rgba(240,207,116,0.34)';
    for (var p = 0; p < 6; p++) {
      var pxp = x.mid + 300 + ((u.hash01(p * 19) * 620 + t * (0.25 + (p % 3) * 0.12)) % 620);
      var pyp = 104 + u.hash01(p * 29) * 110 + Math.sin(t * 0.04 + p) * 6;
      ctx.fillRect(Math.round(pxp), Math.round(pyp), 3, 2);
    }
  }

  function frente(ctx, t, cam, inten, x) {
    // Sombra de boca de set y brillo tenue de piso (y > 500, alfa <= 0.4)
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#120e18';
    ctx.fillRect(0, 526, 960, 14);
    ctx.globalAlpha = 0.08 + 0.08 * inten;
    ctx.fillStyle = TUR_L;
    ctx.fillRect(140, 518, 680, 3);
    ctx.restore();
  }

  BL.escenarios.registrar('pitucorp', {
    construir: construir,
    lejos: lejos,
    animar: animar,
    frente: frente,
    velo: { color: '#15111a', alfa: 0.24 }
  });
})();
