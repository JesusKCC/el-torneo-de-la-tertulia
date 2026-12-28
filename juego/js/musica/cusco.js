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

  // 32 compases = 4 secciones de 8 (Mi menor pentatónica)
  var ACORDES = (
    'Em Em G G D G Em Em ' +
    'G G D D G Bm Em Em ' +
    'C G D G C G Bm Em ' +
    'Em G D Em Em G Bm Em'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A: quena sola, arpa y bombo (desarrollo de la semilla)
  var MEL_A = a.linea(
    'B4:2 D5:1 E5:1 G5:2 E5:2 | D5:1 E5:1 D5:1 B4:1 A4:4 | G4:2 A4:1 B4:1 D5:2 B4:2 | A4:1 B4:1 G4:2 E4:4 | ' +
    'A4:2 B4:1 D5:1 E5:2 D5:2 | B4:1 D5:1 B4:1 A4:1 G4:4 | E4:2 G4:1 A4:1 B4:2 G4:2 | A4:1 G4:1 E4:4 -:2',
    C
  );

  // B: quena y violín en terceras
  var MEL_B = a.linea(
    'D5:2 E5:1 G5:1 A5:2 G5:2 | E5:1 G5:1 E5:1 D5:1 B4:4 | A4:2 B4:1 D5:1 E5:2 D5:2 | B4:1 D5:1 A4:2 A4:4 | ' +
    'G5:2 E5:1 D5:1 B4:2 D5:2 | D5:1 E5:1 D5:1 B4:1 B4:4 | G4:2 A4:1 B4:1 D5:2 B4:2 | A4:1 G4:1 E4:4 -:2',
    C
  );
  var VIOL_B = a.linea(
    'B4:2 D5:1 E5:1 G5:2 E5:2 | D5:1 E5:1 B4:1 B4:1 G4:4 | F#4:2 G4:1 A4:1 B4:2 A4:2 | G4:1 A4:1 F#4:2 F#4:4 | ' +
    'E5:2 B4:1 B4:1 G4:2 B4:2 | B4:1 D5:1 B4:1 F#4:1 F#4:4 | E4:2 G4:1 G4:1 B4:2 G4:2 | G4:1 E4:1 E4:4 -:2',
    C
  );

  // C: charango en trémolo lleva la melodía
  var MEL_C = a.linea(
    'E5:1 E5:1 G5:1 G5:1 E5:1 D5:1 E5:1 G5:1 | B5:1 B5:1 A5:1 G5:1 D5:1 D5:1 B4:1 D5:1 | ' +
    'A4:1 A4:1 B4:1 D5:1 E5:1 E5:1 D5:1 B4:1 | G4:1 G4:1 B4:1 D5:1 G5:1 G5:1 D5:1 B4:1 | ' +
    'E5:1 E5:1 G5:1 E5:1 D5:1 D5:1 B4:1 D5:1 | B4:1 B4:1 D5:1 E5:1 G5:1 G5:1 E5:1 D5:1 | ' +
    'D5:1 D5:1 B4:1 A4:1 B4:1 B4:1 A4:1 G4:1 | E4:1 E4:1 G4:1 A4:1 B4:2 -:2',
    C
  );

  // D: fuga, todos una octava arriba (registro alto E5..B5)
  var MEL_D = a.linea(
    'E5:2 G5:1 A5:1 B5:2 A5:2 | G5:1 A5:1 G5:1 E5:1 D5:4 | A5:2 G5:1 E5:1 D5:2 E5:2 | G5:1 A5:1 G5:1 E5:1 E5:4 | ' +
    'B5:2 A5:1 G5:1 E5:2 G5:2 | A5:1 B5:1 A5:1 G5:1 D5:4 | D5:2 E5:1 G5:1 B5:2 A5:2 | G5:1 E5:1 D5:1 B4:1 E5:2 -:2',
    C
  );

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), v;

    // Melodía principal según sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) {
        a.eco(a.quena, bus, t, m, dur, .12, d * 3, 1, .3);
      });
    } else if (sec === 1) {
      a.tocar(MEL_B, sSec, d, function (m, dur) {
        a.eco(a.quena, bus, t, m, dur, .115, d * 3, 1, .3);
      });
      a.tocar(VIOL_B, sSec, d, function (m, dur) {
        a.violin(bus, t, m, dur, .075);
      });
    } else if (sec === 2) {
      a.tocar(MEL_C, sSec, d, function (m, dur) {
        a.charango(bus, t, m, dur * 1.4, (st & 1) ? .095 : .12);
      });
    } else {
      a.tocar(MEL_D, sSec, d, function (m, dur) {
        a.eco(a.quena, bus, t, m, dur, .12, d * 3, 1, .3);
        a.violin(bus, t, m - 12, dur, .07);
      });
    }

    // Arpa: bajo en 0 y 4 + bordado en célula de huayno X.xxX.xx
    if (st === 0) a.arpa(bus, t, bajoMidi(ac[0]), d * 3.5, .075);
    if (st === 4) a.arpa(bus, t, bajoMidi(ac[2]), d * 3.5, .065);
    if (a.golpe('X.xxX.xx', st)) {
      var idxArp = st === 0 ? 0 : (st === 2 ? 1 : (st === 3 ? 2 : (st === 4 ? 0 : (st === 6 ? 2 : 1))));
      a.arpa(bus, t, ac[idxArp] + 12, d * 1.8, sec === 0 ? .048 : .042);
    }

    // Bajo de refuerzo en B, C y D
    if (sec > 0) {
      if (st === 0) a.bajo(bus, t, bajoMidi(ac[0]), d * 3.2, .19);
      if (st === 4) a.bajo(bus, t, bajoMidi(ac[2]), d * 3.2, .16);
    }

    // Charango a contratiempo ..xx..xx (excepto en A y en C donde lleva la melodía)
    if ((sec === 1 || sec === 3) && a.golpe('..xx..xx', st)) {
      a.charango(bus, t, ac[0] + 12, d * 1.2, .042);
      a.charango(bus, t + .007, ac[2] + 12, d * 1.2, .038);
    }

    // Percusión andina: bombo y chajchas
    if ((v = a.golpe('X...x...', st))) a.bombo(bus, t, v * (sec === 0 ? .7 : .9));
    if (sec > 0 && (v = a.golpe('..x...x.', st))) a.chajchas(bus, t, v * (sec === 3 ? .9 : .75));
  }

  BL.audio.registrarPista('sede_cusco', { bpm: 112, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
