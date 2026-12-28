(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 12; // 6/8 contra 3/4 (hemiola)

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (Do mayor con giros a La menor)
  var ACORDES = (
    'C G7 G7 C C G7 G7 C ' +
    'F C G7 C E7 Am E7 Am ' +
    'C G7 G7 C C G7 G7 C ' +
    'F C E7 Am F C G7 G7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A y C: primera y segunda (metal en terceras)
  var MEL_A = a.linea(
    'G4:2 C5:2 E5:2 G5:4 E5:2 | F5:4 D5:4 B4:4 | D5:2 F5:2 D5:2 B4:4 G4:2 | C5:6 E5:4 -:2 | ' +
    'E5:2 G5:2 A5:2 G5:4 E5:2 | F5:4 E5:4 D5:4 | B4:2 D5:2 F5:2 A5:4 F5:2 | E5:4 C5:4 -:4',
    C
  );
  var HARM_A = a.linea(
    'E4:2 G4:2 C5:2 E5:4 C5:2 | D5:4 B4:4 G4:4 | B4:2 D5:2 B4:2 G4:4 F4:2 | G4:6 C5:4 -:2 | ' +
    'C5:2 E5:2 F5:2 E5:4 C5:2 | D5:4 B4:4 B4:4 | G4:2 B4:2 D5:2 F5:4 D5:2 | C5:4 G4:4 -:4',
    C
  );

  // B: giro a subdominante y relativo menor
  var MEL_B = a.linea(
    'A5:2 G5:2 F5:2 A5:4 F5:2 | G5:4 E5:4 C5:4 | D5:2 E5:2 F5:2 G5:4 F5:2 | E5:4 C5:4 G4:4 | ' +
    'B4:2 E5:2 G#5:2 B5:4 G#5:2 | A5:4 E5:4 C5:4 | D5:2 C5:2 B4:2 E5:4 G#4:2 | A4:6 -:2 E4:2 G4:2',
    C
  );
  var HARM_B = a.linea(
    'F5:2 E5:2 C5:2 F5:4 C5:2 | E5:4 C5:4 G4:4 | B4:2 C5:2 D5:2 F5:4 D5:2 | C5:4 G4:4 E4:4 | ' +
    'G#4:2 B4:2 E5:2 G#5:4 E5:2 | E5:4 C5:4 A4:4 | B4:2 A4:2 G#4:2 B4:4 E4:2 | E4:6 -:6',
    C
  );

  // C: contracanto brillante de clarinete sobre A
  var CONTRA_C = a.linea(
    '-:4 C6:2 B5:2 A5:2 G5:2 | A5:2 G5:2 F5:2 E5:2 D5:2 G5:2 | -:2 B5:2 A5:2 G5:2 F5:2 D5:2 | E5:2 G5:2 C6:2 -:2 G5:2 E5:2 | ' +
    '-:4 C6:2 B5:2 C6:2 G5:2 | A5:2 G5:2 E5:2 D5:2 B4:2 D5:2 | G5:2 F5:2 D5:2 B4:2 D5:2 G5:2 | C6:2 G5:2 E5:2 C5:4 -:2',
    C
  );

  // D: fuga con todo el conjunto y zapateo de tarola
  var MEL_D = a.linea(
    'A5:2 F5:2 A5:2 C6:4 A5:2 | G5:4 E5:4 G5:4 | B5:2 G#5:2 E5:2 G#5:4 B5:2 | A5:4 E5:4 C5:4 | ' +
    'F5:2 A5:2 C6:2 A5:2 F5:2 A5:2 | G5:4 E5:4 C5:4 | D5:2 F5:2 G5:2 B5:2 G5:2 F5:2 | D5:2 B4:2 D5:2 G5:4 F5:2',
    C
  );
  var HARM_D = a.linea(
    'F5:2 C5:2 F5:2 A5:4 F5:2 | E5:4 C5:4 E5:4 | G#5:2 E5:2 B4:2 E5:4 G#5:2 | E5:4 C5:4 A4:4 | ' +
    'C5:2 F5:2 A5:2 F5:2 C5:2 F5:2 | E5:4 C5:4 G4:4 | B4:2 D5:2 F5:2 G5:2 F5:2 D5:2 | B4:2 G4:2 B4:2 D5:4 D5:2',
    C
  );
  var CONTRA_D = a.linea(
    '-:6 F5:2 A5:2 C6:2 | -:2 G5:2 C6:2 -:2 G5:2 E5:2 | -:6 E5:2 G#5:2 B5:2 | -:2 A5:2 E5:2 -:2 C5:2 E5:2 | ' +
    'A5:2 C6:2 A5:2 F5:2 A5:2 C6:2 | C6:2 G5:2 E5:2 G5:2 E5:2 C5:2 | G5:2 A5:2 B5:2 G5:2 F5:2 D5:2 | G5:2 F5:2 D5:2 B4:4 -:2',
    C
  );

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), esPar = (cmp % 2 === 1), cierre = (cmp % 8 === 7), v;

    // Metal a dos voces en terceras
    var mel = sec === 1 ? MEL_B : (sec === 3 ? MEL_D : MEL_A);
    var harm = sec === 1 ? HARM_B : (sec === 3 ? HARM_D : HARM_A);
    a.tocar(mel, sSec, d, function (m, dur) {
      a.metal(bus, t, m, dur, sec >= 2 ? .115 : .105);
    });
    a.tocar(harm, sSec, d, function (m, dur) {
      a.metal(bus, t, m, dur, sec >= 2 ? .065 : .055);
    });

    // Clarinete en contracanto (C y D)
    if (sec === 2) {
      a.tocar(CONTRA_C, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .075);
      });
    } else if (sec === 3) {
      a.tocar(CONTRA_D, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .075);
      });
    }

    // Guitarra en rasgueo
    if (a.golpe('..x.x...x.x.', st)) {
      a.guitarra(bus, t, ac[0] + 12, d * 1.4, .038);
      a.guitarra(bus, t + .008, ac[1] + 12, d * 1.4, .036);
    }

    // Bajo en hemiola: impares en 6/8 (0, 6), pares en 3/4 (0, 4, 8)
    if (esPar) {
      if (st === 0) a.bajo(bus, t, bajoMidi(ac[0]), d * 3.2, .20);
      if (st === 4) a.bajo(bus, t, bajoMidi(ac[1]), d * 3.0, .17);
      if (st === 8) a.bajo(bus, t, bajoMidi(ac[2]), d * 3.0, .18);
    } else {
      if (st === 0) a.bajo(bus, t, bajoMidi(ac[0]), d * 4.5, .21);
      if (st === 6) a.bajo(bus, t, bajoMidi(ac[2]), d * 4.2, .17);
    }

    // Percusión de banda: tarola, bombo, platillo y cajón agudo
    if ((v = a.golpe('X.....x.....', st))) a.bombo(bus, t, v * (sec === 3 ? .95 : .8));
    if (st === 6) a.platillo(bus, t, sec >= 2 ? .65 : .45);

    if (cierre && st >= 6) {
      // Redoble de tarola en compases 8, 16, 24 y 32
      a.tarola(bus, t, .42 + (st - 6) * .09);
      if (st === 11) a.platillo(bus, t, .6);
    } else {
      if ((v = a.golpe('X.xx.xX.x.x.', st))) a.tarola(bus, t, v * (sec === 3 ? .95 : .7));
      if (sec === 3 && (v = a.golpe('..x.x.x.x.xx', st))) a.cajonAgudo(bus, t, v * .7);
      else if (sec !== 0 && (v = a.golpe('..x.....x...', st))) a.cajonAgudo(bus, t, v * .45);
    }
  }

  BL.audio.registrarPista('sede_trujillo', { bpm: 108, pulso: 6, steps: 32 * C, loop: true, fn: fn });
})();
