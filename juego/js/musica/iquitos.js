(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 16; // 4/4: 16 semicorcheas por compás

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (Sol menor con cromatismos de paso)
  var ACORDES = (
    'Gm Gm F F Eb Eb D7 Gm ' +
    'Bb Bb F F Gm Gm D7 Gm ' +
    'Cm Gm Cm Gm Eb F D7 D7 ' +
    'Gm Gm F F Eb Eb D7 Gm'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A y D: guitarra eléctrica con eco (desarrollo de la semilla amazónica)
  var MEL_A = a.linea(
    'G4:2 Bb4:2 D5:3 C5:1 Bb4:2 C5:2 A4:2 Bb4:2 | G4:6 -:2 D5:2 C#5:1 C5:1 Bb4:4 | ' +
    'A4:2 C5:2 F5:3 Eb5:1 D5:2 C5:2 A4:4 | C5:2 A4:2 F4:8 -:4 | ' +
    'G4:2 Bb4:2 Eb5:3 D5:1 C5:2 Bb4:2 G4:4 | Bb4:2 G4:2 Eb4:4 -:2 G4:2 Bb4:2 C5:2 | ' +
    'D5:2 C#5:1 D5:1 F#5:3 E5:1 D5:2 C5:2 A4:4 | Bb4:2 A4:2 G4:8 -:4',
    C
  );

  // B: llamada de guitarra y respuesta del órgano
  var MEL_B_GUIT = a.linea(
    'Bb4:2 D5:2 F5:3 Eb5:1 D5:2 C5:2 Bb4:4 | -:16 | ' +
    'A4:2 C5:2 F5:3 Eb5:1 D5:2 C5:2 A4:4 | -:16 | ' +
    'G4:2 Bb4:2 D5:3 C#5:1 D5:2 F5:2 D5:4 | -:16 | ' +
    'A4:2 C5:2 D5:2 F#5:2 E5:2 D5:2 C5:4 | Bb4:2 A4:2 G4:6 -:6',
    C
  );
  var MEL_B_ORG = a.linea(
    '-:16 | F5:2 Eb5:2 D5:2 F5:2 D5:4 Bb4:4 | ' +
    '-:16 | C5:2 D5:2 F5:2 E5:1 Eb5:1 D5:2 C5:2 A4:4 | ' +
    '-:16 | G5:2 F5:2 D5:2 C5:2 Bb4:4 G4:4 | ' +
    '-:8 A5:2 G5:2 F#5:4 | -:4 D5:2 Bb4:2 G4:4 -:4',
    C
  );

  // C: solo de guitarra eléctrica con trémolo en semicorcheas
  var MEL_C = a.linea(
    'C5:1 C5:1 Eb5:1 Eb5:1 G5:1 G5:1 F5:1 Eb5:1 D5:1 D5:1 C5:1 C5:1 G4:2 C5:2 | ' +
    'D5:1 D5:1 C#5:1 D5:1 F5:1 F5:1 D5:1 C5:1 Bb4:1 Bb4:1 A4:1 Bb4:1 G4:4 | ' +
    'Eb5:1 Eb5:1 G5:1 G5:1 Bb5:1 Bb5:1 A5:1 G5:1 F5:1 F5:1 Eb5:1 D5:1 C5:4 | ' +
    'G5:1 G5:1 F5:1 F5:1 D5:1 D5:1 C#5:1 C5:1 Bb4:1 Bb4:1 A4:1 G4:1 D5:4 | ' +
    'Eb5:1 Eb5:1 G5:1 G5:1 Bb5:1 Bb5:1 G5:1 G5:1 F5:1 Eb5:1 D5:1 Eb5:1 G5:4 | ' +
    'F5:1 F5:1 A5:1 A5:1 C6:1 C6:1 A5:1 A5:1 G5:1 F5:1 E5:1 F5:1 A5:4 | ' +
    'F#5:1 F#5:1 A5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 C5:1 C5:1 A4:1 A4:1 F#4:4 | ' +
    'D5:1 D5:1 F#5:1 F#5:1 A5:1 A5:1 C6:1 A5:1 F#5:2 D5:2 A4:2 D5:2',
    C
  );

  // D: órgano en terceras sobre MEL_A, despejando el corte de timbal en el compás 32
  var ORG_D = a.linea(
    'Bb4:2 D5:2 F5:3 Eb5:1 D5:2 Eb5:2 C5:2 D5:2 | Bb4:6 -:2 F5:2 E5:1 Eb5:1 D5:4 | ' +
    'C5:2 F5:2 A5:3 G5:1 F5:2 E5:2 C5:4 | F5:2 C5:2 A4:8 -:4 | ' +
    'Bb4:2 Eb5:2 G5:3 F5:1 Eb5:2 D5:2 Bb4:4 | Eb5:2 Bb4:2 G4:4 -:2 Bb4:2 Eb5:2 F5:2 | ' +
    'F#5:2 F5:1 F#5:1 A5:3 G5:1 F#5:2 E5:2 C5:4 | D5:2 C5:2 Bb4:4 -:8',
    C
  );

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), corte = (cmp === 31 && st >= 8), v;

    // Melodía principal según sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) {
        a.eco(a.electrica, bus, t, m, dur, .11, d * 3, 2, .35);
      });
    } else if (sec === 1) {
      a.tocar(MEL_B_GUIT, sSec, d, function (m, dur) {
        a.eco(a.electrica, bus, t, m, dur, .11, d * 3, 2, .35);
      });
      a.tocar(MEL_B_ORG, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur, .105);
      });
    } else if (sec === 2) {
      a.tocar(MEL_C, sSec, d, function (m, dur) {
        a.eco(a.electrica, bus, t, m, dur * 1.1, .095, d * 3, 1, .28);
      });
    } else {
      if (!corte) {
        a.tocar(MEL_A, sSec, d, function (m, dur) {
          a.eco(a.electrica, bus, t, m, dur, .105, d * 3, 2, .35);
        });
      }
      a.tocar(ORG_D, sSec, d, function (m, dur) {
        a.organo(bus, t, m, dur, .075);
      });
    }

    // Órgano a contratiempo en 4 y 12 (acorde corto de cumbia)
    if (!corte && (st === 4 || st === 12)) {
      a.organo(bus, t, ac[0] + 12, d * 1.3, .038);
      a.organo(bus, t, ac[1] + 12, d * 1.3, .036);
      a.organo(bus, t, ac[2] + 12, d * 1.3, .036);
    }

    // Bajo de cumbia: 0 fundamental, 8 quinta, 12 octava (dentro de E2..G3)
    if (!corte) {
      var rBaj = bajoMidi(ac[0]);
      if (st === 0) a.bajo(bus, t, rBaj, d * 4.5, .21);
      if (st === 8) a.bajo(bus, t, bajoMidi(ac[2]), d * 3.4, .18);
      if (st === 12) a.bajo(bus, t, rBaj + 12 <= 55 ? rBaj + 12 : bajoMidi(ac[1]), d * 3.2, .18);
    } else if (st === 8 || st === 12) {
      a.bajo(bus, t, bajoMidi(st === 8 ? ac[0] : a.nota('D3')), d * 2.2, .19);
    }

    // Percusión amazónica: güiro, conga, bombo, cencerro en C/D y corte de timbal en compás 32
    if (corte) {
      if (st === 8 || st === 9 || st === 10 || st === 12 || st === 13 || st === 14 || st === 15) {
        a.timbal(bus, t, st === 12 || st === 15 ? 1 : .75);
      }
      if (st === 8 || st === 12) a.cencerro(bus, t, .8);
      if (st === 8) a.bombo(bus, t, .9);
    } else {
      if ((v = a.golpe('X.xxX.xxX.xxX.xx', st))) a.guiro(bus, t, v * .8, v === 1);
      if ((v = a.golpe('....x...x.....xx', st))) a.conga(bus, t, v * .85, st >= 14);
      if (st === 0 || st === 8) a.bombo(bus, t, st === 0 ? .85 : .7);
      if (sec >= 2 && (v = a.golpe('x...x...x...x...', st))) a.cencerro(bus, t, v * .65);
      if (cmp % 8 === 7 && (st === 12 || st === 14 || st === 15)) a.timbal(bus, t, .65);
    }
  }

  BL.audio.registrarPista('sede_iquitos', { bpm: 104, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
