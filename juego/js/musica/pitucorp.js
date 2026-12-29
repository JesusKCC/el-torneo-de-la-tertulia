// Música: Pitucorp — chicha funk con jingle de empresa falsa en La menor (4/4, 118 bpm)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 16; // 4/4 con pulso:4 -> 16 semicorcheas por compás

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (La menor)
  var ACORDES = (
    'Am Am G G F F E7 E7 ' +
    'F G C Am F G E7 E7 ' +
    'C G Am F C G E7 E7 ' +
    'Am Am G G F F E7 E7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A (1-8): guitarra eléctrica con eco desde la semilla original
  var MEL_A = a.linea(
    'A4:2 C5:2 E5:3 D5:1 C5:2 A4:2 G4:2 A4:2 | E4:2 G4:2 A4:4 -:2 C5:2 D5:2 C5:2 | ' +
    'B4:2 D5:2 G5:3 F5:1 D5:2 B4:2 A4:2 B4:2 | G4:2 B4:2 D5:4 -:2 B4:2 C5:2 D5:2 | ' +
    'F5:3 E5:1 D5:2 C5:2 A4:4 C5:4 | A4:2 C5:2 F5:2 E5:2 D5:2 C5:2 A4:2 -:2 | ' +
    'B4:2 D5:2 E5:4 D5:2 B4:2 G#4:4 | E5:2 D5:2 B4:2 G#4:2 E4:2 G#4:2 B4:2 -:2',
    C
  );

  // B (9-16): llamada de guitarra eléctrica, responden órgano y metales
  var MEL_B_GUIT = a.linea(
    'A4:2 C5:2 F5:3 E5:1 D5:2 C5:2 A4:4 | -:16 | ' +
    'G4:2 C5:2 E5:3 D5:1 C5:2 G4:2 E4:4 | -:16 | ' +
    'C5:2 F5:2 A5:3 G5:1 F5:2 E5:2 C5:4 | -:16 | ' +
    'B4:2 E5:2 G#5:3 F#5:1 E5:2 D5:2 B4:4 | -:16',
    C
  );
  var MEL_B_RESP = a.linea(
    '-:16 | -:2 B4:2 D5:2 G5:2 -:2 F5:2 D5:2 B4:2 | ' +
    '-:16 | -:2 C5:2 E5:2 A5:2 -:2 G5:2 E5:2 C5:2 | ' +
    '-:16 | -:2 D5:2 G5:2 B5:2 -:2 A5:2 G5:2 D5:2 | ' +
    '-:16 | E5:2 D5:2 B4:2 G#4:2 B4:2 E5:2 G#5:2 -:2',
    C
  );
  var MEL_B_MET = a.linea(
    '-:16 | -:2 G4:2 B4:2 D5:2 -:2 D5:2 B4:2 G4:2 | ' +
    '-:16 | -:2 A4:2 C5:2 E5:2 -:2 E5:2 C5:2 A4:2 | ' +
    '-:16 | -:2 B4:2 D5:2 G5:2 -:2 F5:2 D5:2 B4:2 | ' +
    '-:16 | B4:2 G#4:2 E4:2 D4:2 G#4:2 B4:2 E5:2 -:2',
    C
  );

  // C (17-24, jingle de empresa falsa): solo bajo, palmas y órgano
  var MEL_C = a.linea(
    'E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C5:4 | D5:2 G5:2 B5:2 G5:2 D5:2 B4:2 G4:4 | ' +
    'C5:2 E5:2 A5:2 E5:2 C5:2 E5:2 A4:4 | A4:2 C5:2 F5:2 E5:2 D5:2 C5:2 A4:2 -:2 | ' +
    'G4:2 C5:2 E5:2 G5:2 A5:2 G5:2 E5:4 | B4:2 D5:2 G5:2 F5:2 D5:2 B4:2 G4:4 | ' +
    'B4:2 E5:2 G#5:2 E5:2 B4:2 D5:2 E5:4 | G#5:2 E5:2 D5:2 B4:2 G#4:2 B4:2 E5:2 -:2',
    C
  );

  // D (25-32): órgano en terceras sobre MEL_A, despejando el redoble del compás 32
  var ORG_D = a.linea(
    'C5:2 E5:2 A5:3 G5:1 E5:2 C5:2 B4:2 C5:2 | A4:2 B4:2 C5:4 -:2 E5:2 F5:2 E5:2 | ' +
    'D5:2 G5:2 B5:3 A5:1 G5:2 D5:2 C5:2 D5:2 | B4:2 D5:2 G5:4 -:2 D5:2 E5:2 G5:2 | ' +
    'A5:3 G5:1 F5:2 E5:2 C5:4 E5:4 | C5:2 E5:2 A5:2 G5:2 F5:2 E5:2 C5:2 -:2 | ' +
    'D5:2 F5:2 G#5:4 F5:2 D5:2 B4:4 | G#5:2 F5:2 D5:2 B4:2 -:8',
    C
  );

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), v;
    var redoble = (cmp === 31 && st >= 8);

    // Melodía principal y armonía según sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) {
        a.eco(a.electrica, bus, t, m, dur * .86, .115, d * 3, 1, .3);
      });
      if (st === 4 || st === 12) {
        a.organo(bus, t, ac[0] + 12, d * 1.15, .04);
        a.organo(bus, t, ac[2] + 12, d * 1.15, .036);
      }
    } else if (sec === 1) {
      a.tocar(MEL_B_GUIT, sSec, d, function (m, dur) {
        a.eco(a.electrica, bus, t, m, dur * .86, .112, d * 3, 1, .28);
      });
      a.tocar(MEL_B_RESP, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur * .9, .095);
        a.metal(bus, t, m, dur * .85, .072);
      });
      a.tocar(MEL_B_MET, sSec, d, function (m, dur) {
        a.metal(bus, t, m, dur * .85, .055);
      });
      if ((cmp % 2 === 0) && (st === 4 || st === 12)) {
        a.organo(bus, t, ac[0] + 12, d * 1.1, .038);
        a.organo(bus, t, ac[1] + 12, d * 1.1, .035);
      }
    } else if (sec === 2) {
      // Jingle de empresa falsa: solo bajo, palmas y órgano
      a.tocar(MEL_C, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur * .82, .118);
      });
      if (st === 4 || st === 12) {
        a.organo(bus, t, ac[0] + 12, d * 1.05, .044);
        a.organo(bus, t, ac[2] + 12, d * 1.05, .04);
      }
    } else {
      // D: A con todo + redoble en el compás 32
      if (!redoble) {
        a.tocar(MEL_A, sSec, d, function (m, dur) {
          a.eco(a.electrica, bus, t, m, dur * .86, .11, d * 3, 1, .3);
        });
      }
      a.tocar(ORG_D, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur * .88, .072);
      });
      if (cmp === 31 && st === 8) {
        a.metal(bus, t, ac[0] + 12, d * 2.2, .085);
        a.metal(bus, t, ac[2] + 12, d * 2.2, .068);
      } else if (!redoble && (st === 0 || st === 6 || (cmp % 2 === 1 && st === 12))) {
        a.metal(bus, t, ac[0] + 12, d * 1.5, .068);
        a.metal(bus, t, ac[2] + 12, d * 1.5, .054);
      }
    }

    // Bajo funk sincopado en 0, 6, 8 y 14 (dentro de E2..G3)
    var rBaj = bajoMidi(ac[0]);
    var qBaj = bajoMidi(ac[2]);
    if (redoble) {
      if (st === 8) a.bajo(bus, t, rBaj, d * 3, .21);
      if (st === 12) a.bajo(bus, t, qBaj, d * 1.8, .19);
      if (st === 14) a.bajo(bus, t, bajoMidi(ac[1]), d * 1.7, .2);
    } else {
      if (st === 0) a.bajo(bus, t, rBaj, d * 3.1, .21);
      if (st === 6) a.bajo(bus, t, qBaj, d * 1.6, .175);
      if (st === 8) a.bajo(bus, t, rBaj, d * 2.8, .195);
      if (st === 14) {
        var nPaso = (rBaj + 12 <= 55) ? rBaj + 12 : bajoMidi(ac[1]);
        a.bajo(bus, t, nPaso, d * 1.6, .18);
      }
    }

    // Percusión
    if (sec === 2) {
      // Jingle: únicamente palmas
      var patPal = (cmp % 2 === 0) ? '....X.......X...' : '....X..x....X...';
      if ((v = a.golpe(patPal, st))) a.palmas(bus, t, v * .88);
    } else if (redoble) {
      // Redoble de cierre en compás 32 (pasos 8..15)
      a.tarola(bus, t, .42 + (st - 8) * .08);
      if (st === 10 || st === 11 || st === 14 || st === 15) a.timbal(bus, t, st >= 14 ? .92 : .72);
      if (st === 8 || st === 12 || st === 15) a.bombo(bus, t, .92);
    } else {
      if ((v = a.golpe('X.xxX.xxX.xxX.xx', st))) a.guiro(bus, t, v * .72, v === 1);
      if ((v = a.golpe('....x.x.....x.xx', st))) a.conga(bus, t, v * .82, st >= 14);
      if ((v = a.golpe('X.....x.X.......', st))) a.bombo(bus, t, v * .9);
      if ((v = a.golpe('....X.......X...', st))) a.tarola(bus, t, v * .88);
      if (sec === 3 && (v = a.golpe('....x.......x...', st))) a.palmas(bus, t, v * .76);
      if (cmp % 8 === 7 && (st === 14 || st === 15)) a.tarola(bus, t, .58 + (st - 14) * .22);
      if (cmp % 8 === 0 && st === 0) a.platillo(bus, t, .75);
    }
  }

  BL.audio.registrarPista('sede_pitucorp', { bpm: 118, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
