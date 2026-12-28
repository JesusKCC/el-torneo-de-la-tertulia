(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 8; // 2/4: 8 semicorcheas por compás

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (La menor con paso al relativo Do mayor)
  var ACORDES = (
    'Am Am C C E7 E7 Am Am ' +
    'F F C C E7 E7 Am Am ' +
    'C G7 C C Dm E7 Am Am ' +
    'F C E7 Am F C E7 E7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A: aire de yaraví, notas largas (dos guitarras en terceras/sextas)
  var MEL_A = a.linea(
    'E5:6 D5:1 C5:1 | B4:2 C5:2 A4:4 | G4:2 C5:2 E5:3 D5:1 | C5:8 | ' +
    'B4:4 E5:3 D5:1 | C5:2 B4:2 G#4:4 | A4:3 B4:1 C5:2 E5:2 | A4:6 -:2',
    C
  );
  var VOZ_A = a.linea(
    'C5:6 B4:1 A4:1 | E4:2 A4:2 E4:4 | E4:2 G4:2 C5:3 B4:1 | G4:8 | ' +
    'G#4:4 B4:3 B4:1 | A4:2 G#4:2 E4:4 | E4:3 G#4:1 A4:2 C5:2 | E4:6 -:2',
    C
  );

  // B: despierta el pulso de pampeña
  var MEL_B = a.linea(
    'F5:4 E5:2 D5:2 | C5:2 A4:2 C5:4 | E5:2 D5:1 C5:1 G5:2 E5:2 | D5:2 C5:6 | ' +
    'B4:2 D5:1 F5:1 E5:2 D5:2 | C5:2 B4:2 G#4:4 | A4:2 C5:1 D5:1 E5:2 C5:2 | A4:4 -:2 G4:2',
    C
  );
  var VOZ_B = a.linea(
    'A4:4 C5:2 A4:2 | A4:2 F4:2 A4:4 | C5:2 B4:1 A4:1 E5:2 C5:2 | G4:2 E4:6 | ' +
    'G#4:2 B4:1 D5:1 B4:2 B4:2 | A4:2 G#4:2 E4:4 | E4:2 A4:1 B4:1 C5:2 A4:2 | E4:4 -:4',
    C
  );

  // C: baile pleno con quena y guitarras
  var MEL_C = a.linea(
    'C5:2 E5:1 G5:1 E5:2 C5:2 | D5:1 E5:1 F5:1 D5:1 B4:4 | E5:2 G5:1 A5:1 G5:2 E5:2 | D5:1 E5:1 C5:2 C5:4 | ' +
    'F5:2 E5:1 D5:1 A5:2 F5:2 | E5:1 F5:1 E5:1 D5:1 B4:4 | C5:2 D5:1 E5:1 C5:2 A4:2 | B4:1 C5:1 A4:4 -:2',
    C
  );
  var VOZ_C = a.linea(
    'G4:2 C5:1 E5:1 C5:2 G4:2 | B4:1 C5:1 D5:1 B4:1 G4:4 | C5:2 E5:1 F5:1 E5:2 C5:2 | B4:1 C5:1 G4:2 G4:4 | ' +
    'D5:2 C5:1 A4:1 F5:2 D5:2 | B4:1 D5:1 B4:1 B4:1 G#4:4 | A4:2 B4:1 C5:1 A4:2 E4:2 | G#4:1 A4:1 E4:4 -:2',
    C
  );

  // D: fuga con dos guitarras y metal suave (.07)
  var MEL_D = a.linea(
    'A5:2 F5:1 A5:1 C6:2 A5:2 | G5:1 A5:1 G5:1 E5:1 C5:4 | B5:2 G#5:1 E5:1 D5:2 B4:2 | C5:1 D5:1 E5:2 A4:4 | ' +
    'F5:2 A5:1 G5:1 F5:2 C5:2 | E5:1 G5:1 E5:1 D5:1 C5:4 | B4:2 D5:1 F5:1 E5:2 D5:2 | B4:1 D5:1 G#4:2 B4:2 E5:2',
    C
  );
  var VOZ_D = a.linea(
    'F5:2 C5:1 F5:1 A5:2 F5:2 | E5:1 F5:1 E5:1 C5:1 G4:4 | G#5:2 E5:1 B4:1 B4:2 G#4:2 | A4:1 B4:1 C5:2 E4:4 | ' +
    'C5:2 F5:1 E5:1 C5:2 A4:2 | C5:1 E5:1 C5:1 B4:1 G4:4 | G#4:2 B4:1 D5:1 B4:2 B4:2 | G#4:1 B4:1 E4:2 G#4:2 B4:2',
    C
  );

  var MELS = [MEL_A, MEL_B, MEL_C, MEL_D];
  var VOCES = [VOZ_A, VOZ_B, VOZ_C, VOZ_D];

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sig = ACORDES[(cmp + 1) % 32], sSec = s % (8 * C), v;

    // Dos guitarras en terceras o sextas + quena en C + metal suave en D
    a.tocar(MELS[sec], sSec, d, function (m, dur) {
      a.guitarra(bus, t, m, dur, sec === 0 ? .125 : .11);
      if (sec === 2) a.quena(bus, t, m, dur, .105);
      if (sec === 3) a.metal(bus, t, m, dur, .07);
    });
    a.tocar(VOCES[sec], sSec, d, function (m, dur) {
      a.guitarra(bus, t, m, dur, .07);
    });

    // Bajo caminado (pasos 0, 2, 4, 6)
    if (st === 0 || st === 2 || st === 4 || st === 6) {
      var bNota = st === 0 ? ac[0] : (st === 2 ? ac[1] : (st === 4 ? ac[2] : (cmp % 8 === 7 ? sig[0] - 1 : ac[1])));
      a.bajo(bus, t, bajoMidi(bNota), d * 1.9, sec === 0 ? .16 : .19);
    }

    // Rasgueo de guitarra y charango en ..x...xx
    if (a.golpe('..x...xx', st)) {
      a.guitarra(bus, t, ac[0] + 12, d * 1.3, sec === 0 ? .035 : .042);
      if (sec > 0) {
        a.charango(bus, t, ac[1] + 12, d * 1.1, .04);
        a.charango(bus, t + .007, ac[2] + 12, d * 1.1, .038);
      }
    }

    // Percusión: en A solo bombo en 0; en B bombo en 0 y 4; en C y D baile pleno
    if (sec === 0) {
      if (st === 0) a.bombo(bus, t, .55);
    } else if (sec === 1) {
      if (st === 0) a.bombo(bus, t, .75);
      if (st === 4) a.bombo(bus, t, .5);
    } else {
      if ((v = a.golpe('X..xX...', st))) a.bombo(bus, t, v * (sec === 3 ? .95 : .85));
      if ((v = a.golpe('..x.x.xx', st))) a.tarola(bus, t, v * (sec === 3 ? .85 : .65));
      if (cmp === 31 && st >= 4) a.tarola(bus, t, .45 + (st - 4) * .12);
    }
  }

  BL.audio.registrarPista('sede_arequipa', { bpm: 100, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
