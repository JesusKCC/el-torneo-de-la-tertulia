// Música: Dudas Eternas — rock de cine a medianoche en Mi menor (4/4, 164 bpm)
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

  // 32 compases = 4 secciones de 8 (Mi menor, garaje sesentero + suspenso)
  var ACORDES = (
    'Em Em G A Em Em C B7 ' +
    'C G D Em C G B7 B7 ' +
    'Em Edim Em Edim Am Am B7 B7 ' +
    'Em G D A C G B7 B7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A (1-8): riff de guitarra eléctrica desde la semilla
  var MEL_A = a.linea(
    'E4:2 G4:2 A4:2 Bb4:1 B4:3 A4:2 G4:2 E4:2 | D4:2 E4:6 -:2 G4:2 A4:2 B4:2 | ' +
    'D5:4 B4:2 A4:2 G4:4 B4:4 | A4:2 C#5:2 E5:4 D5:2 C#5:2 A4:4 | ' +
    'E4:2 G4:2 A4:2 Bb4:1 B4:3 A4:2 G4:2 E4:2 | G4:2 B4:4 E5:4 D5:2 B4:2 G4:2 | ' +
    'C5:4 G4:2 E4:2 G4:2 C5:2 E5:4 | D#5:2 B4:2 F#4:2 B4:2 D#5:4 B4:2 -:2',
    C
  );

  // B (9-16): órgano canta, guitarra eléctrica contesta con eco (3 pasos, 2 rep., .3)
  var MEL_B_ORG = a.linea(
    'E5:4 G5:4 E5:4 C5:4 | D5:6 B4:2 G4:4 -:4 | ' +
    'F#5:4 D5:4 A4:4 D5:4 | E5:6 B4:2 G4:4 -:4 | ' +
    'G5:4 E5:4 C5:4 E5:4 | B5:6 G5:2 D5:4 -:4 | ' +
    'F#5:4 D#5:4 B4:4 F#5:4 | D#5:6 B4:2 F#5:4 -:4',
    C
  );
  var MEL_B_GUIT = a.linea(
    '-:12 E4:2 G4:2 | -:8 B4:2 A4:2 G4:4 | ' +
    '-:12 A4:2 D5:2 | -:8 G4:2 Bb4:2 B4:4 | ' +
    '-:12 G4:2 C5:2 | -:8 D5:2 B4:2 G4:4 | ' +
    '-:12 B4:2 D#5:2 | -:8 F#5:2 D#5:2 B4:4',
    C
  );

  // C (17-24, suspenso): órgano tenso con pausas, bajo ostinato, tarola crece en 23-24
  var MEL_C_ORG = a.linea(
    'E5:2 -:2 G5:2 -:2 B5:4 -:4 | Bb5:2 -:2 G5:2 -:2 E5:4 -:4 | ' +
    'E5:2 G5:2 B5:2 G5:2 E5:4 -:4 | Bb5:2 G5:2 E5:2 Bb4:2 G4:4 -:4 | ' +
    'A4:2 C5:2 E5:2 A5:2 G5:4 E5:4 | C5:2 E5:2 A5:2 C6:2 B5:4 -:4 | ' +
    'B4:2 D#5:2 F#5:2 A5:2 B5:2 A5:2 F#5:2 D#5:2 | B5:2 F#5:2 D#5:2 B4:2 F#5:2 B5:2 -:4',
    C
  );

  // D (25-32): riff y órgano en octavas; corte seco en el paso 12 del compás 32
  var MEL_D = a.linea(
    'E4:2 G4:2 A4:2 Bb4:1 B4:3 A4:2 G4:2 E4:2 | D5:4 B4:2 A4:2 G4:2 A4:2 B4:4 | ' +
    'A4:2 D5:2 F#5:4 E5:2 D5:2 A4:4 | A4:2 C#5:2 E5:4 D5:2 C#5:2 A4:4 | ' +
    'C5:2 E5:2 G5:4 E5:2 D5:2 C5:4 | B4:2 D5:2 G5:4 D5:2 B4:2 G4:4 | ' +
    'F#4:2 B4:2 D#5:2 F#5:2 A5:4 F#5:4 | B5:4 F#5:4 D#5:4 B4:1 -:3',
    C
  );

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), v;
    var silencioFin = (cmp === 31 && st > 12);
    var corteSeco = (cmp === 31 && st === 12);

    if (silencioFin) return;

    // Melodía principal según sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) {
        a.electrica(bus, t, m, dur, .125);
      });
    } else if (sec === 1) {
      a.tocar(MEL_B_ORG, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur, .115);
      });
      a.tocar(MEL_B_GUIT, sSec, d, function (m, dur) {
        a.eco(a.electrica, bus, t, m, dur, .105, d * 3, 2, .3);
      });
    } else if (sec === 2) {
      a.tocar(MEL_C_ORG, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur, .105);
      });
      // Trémolo de órgano en suspenso (con pausas en los compases 17-20)
      if ((st % 2 === 0) && (cmp >= 20 || st < 12)) {
        a.organo(bus, t, ac[(st >> 1) & 1] + 12, d * 1.1, .038);
      }
    } else {
      a.tocar(MEL_D, sSec, d, function (m, dur) {
        var durEf = corteSeco ? d * 0.9 : dur;
        a.electrica(bus, t, m, durEf, .115);
        a.organo(bus, t, m <= 72 ? m + 12 : m - 12, durEf, .085);
      });
      // Metal en acentos (sección D)
      if (corteSeco) {
        a.metal(bus, t, ac[0] + 12, d * 0.95, .09);
        a.metal(bus, t, ac[2] + 12, d * 0.95, .075);
      } else if (st === 0 || (cmp % 2 === 0 && st === 6) || (cmp % 2 === 1 && st === 12)) {
        a.metal(bus, t, ac[0] + 12, d * 2.2, .072);
        a.metal(bus, t, ac[2] + 12, d * 2.2, .058);
      }
    }

    // Órgano rítmico discreto en A
    if (sec === 0 && (st === 4 || st === 12)) {
      a.organo(bus, t, ac[0] + 12, d * 1.5, .038);
      a.organo(bus, t, ac[2] + 12, d * 1.5, .035);
    }

    // Bajo en corcheas: fundamental, quinta en 6 y octava en 14 (ostinato con pausas en C)
    if (corteSeco) {
      a.bajo(bus, t, bajoMidi(ac[0]), d * 0.9, .22);
    } else if (st % 2 === 0) {
      var rBaj = bajoMidi(ac[0]);
      if (sec === 2) {
        // Ostinato de suspenso: pausas al final de 17-20, empuje continuo en 21-24
        if (cmp >= 20 || st < 12) {
          var nSus = st === 6 ? bajoMidi(ac[2]) : (st === 10 ? bajoMidi(ac[1]) : rBaj);
          a.bajo(bus, t, nSus, d * 1.5, .185);
        }
      } else {
        var nBaj = rBaj;
        if (st === 6) nBaj = bajoMidi(ac[2]);
        else if (st === 14) nBaj = rBaj + 12 <= 55 ? rBaj + 12 : bajoMidi(ac[2]);
        a.bajo(bus, t, nBaj, d * 1.7, st === 0 || st === 8 ? .21 : .175);
      }
    }

    // Percusión
    if (corteSeco) {
      a.bombo(bus, t, 1);
      a.tarola(bus, t, 1);
      a.palmas(bus, t, .95);
    } else if (sec === 2) {
      // Suspenso: baja densidad; tarola crece en compases 23 y 24 (cmp 22 y 23)
      if (st === 0 && cmp < 22) a.bombo(bus, t, .68);
      if (cmp < 22 && (v = a.golpe('x...x...x...x...', st))) a.chajchas(bus, t, v * .45);
      if (cmp === 22 && (st % 2 === 0)) {
        a.tarola(bus, t, .25 + (st / 16) * .4);
        if (st === 0 || st === 8) a.bombo(bus, t, .75);
      } else if (cmp === 23) {
        a.tarola(bus, t, .55 + (st / 15) * .45);
        if (st === 0 || st === 4 || st === 8 || st === 12) a.bombo(bus, t, .85);
      }
    } else {
      if ((v = a.golpe('X.....x.X.......', st))) a.bombo(bus, t, v * .95);
      if ((v = a.golpe('....X.......X..x', st))) a.tarola(bus, t, v * .92);
      if ((v = a.golpe('x.x.x.x.x.x.x.x.', st))) a.chajchas(bus, t, v * .72);
      if (sec === 3 && (v = a.golpe('....x.......x...', st))) a.palmas(bus, t, v * .88);
    }

    // Platillo en 0 de cada sección
    if (cmp % 8 === 0 && st === 0) {
      a.platillo(bus, t, sec === 2 ? .55 : .88);
    }
  }

  BL.audio.registrarPista('sede_dudas', { bpm: 164, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
