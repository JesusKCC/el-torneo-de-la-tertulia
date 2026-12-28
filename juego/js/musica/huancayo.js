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

  // 32 compases = 4 secciones de 8 (Re menor pentatónica con relativo Fa)
  var ACORDES = (
    'Dm Dm F F C F Dm Dm ' +
    'F F C C F A7 Dm Dm ' +
    'Dm F Dm F C F A7 Dm ' +
    'F C F Dm F C A7 Dm'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A: dos saxos en terceras (desarrollo veloz de la semilla)
  var MEL_A = a.linea(
    'A4:1 C5:1 D5:2 F5:2 D5:2 | C5:1 D5:1 C5:1 A4:1 G4:2 A4:2 | F4:1 G4:1 A4:2 C5:2 A4:2 | G4:1 A4:1 F4:2 D4:4 | ' +
    'G4:1 A4:1 C5:2 D5:2 C5:2 | A4:1 C5:1 D5:2 C5:2 A4:2 | F4:1 G4:1 A4:2 G4:2 F4:2 | D4:2 F4:2 D4:4',
    C
  );
  var SAX2_A = a.linea(
    'F4:1 A4:1 A4:2 D5:2 A4:2 | A4:1 A4:1 A4:1 F4:1 D4:2 F4:2 | C4:1 D4:1 F4:2 A4:2 F4:2 | D4:1 F4:1 C4:2 F4:4 | ' +
    'E4:1 G4:1 G4:2 A4:2 G4:2 | F4:1 A4:1 A4:2 A4:2 F4:2 | D4:1 D4:1 F4:2 D4:2 D4:2 | F4:2 A4:2 F4:4',
    C
  );

  // B: saxos y violín en registro luminoso sobre Fa mayor
  var MEL_B = a.linea(
    'C5:1 D5:1 F5:2 A5:2 F5:2 | G5:1 A5:1 G5:1 F5:1 C5:4 | G5:1 A5:1 G5:2 C5:2 G5:2 | F5:1 G5:1 D5:2 C5:4 | ' +
    'A4:1 C5:1 D5:2 F5:2 A5:2 | G5:1 A5:1 G5:1 F5:1 A4:4 | D5:1 F5:1 G5:2 A5:2 F5:2 | G5:1 F5:1 D5:4 -:2',
    C
  );
  var SAX2_B = a.linea(
    'A4:1 A4:1 C5:2 F5:2 C5:2 | D5:1 F5:1 D5:1 C5:1 A4:4 | E5:1 G5:1 E5:2 G4:2 E5:2 | C5:1 D5:1 A4:2 G4:4 | ' +
    'F4:1 A4:1 A4:2 C5:2 F5:2 | E5:1 G5:1 E5:1 C#5:1 E4:4 | A4:1 D5:1 D5:2 F5:2 D5:2 | D5:1 C5:1 A4:4 -:2',
    C
  );

  // C: zapateo — 4 compases casi solo percusión y frases cortas de clarinete agudo, luego entran saxos
  var CLAR_C = a.linea(
    '-:4 D5:1 F5:1 A5:2 | -:4 C6:2 A5:2 | -:4 G5:1 A5:1 F5:2 | -:4 A5:1 G5:1 F5:2 | ' +
    'G5:1 A5:1 C6:2 G5:2 C6:2 | A5:1 G5:1 F5:2 A5:2 F5:2 | G5:1 A5:1 G5:1 F5:1 E5:2 G5:2 | F5:1 G5:1 D5:4 -:2',
    C
  );
  var SAX_C = a.linea(
    '-:8 | -:8 | -:8 | -:8 | ' +
    'C5:2 G4:2 C5:2 G4:2 | F5:2 C5:2 F5:2 C5:2 | E5:2 C#5:2 A4:2 C#5:2 | D5:2 F5:2 D5:4',
    C
  );

  // D: fuga festiva con toda la orquesta típica huanca
  var MEL_D = a.linea(
    'A5:1 G5:1 F5:2 A5:2 C6:2 | G5:1 A5:1 G5:2 C5:2 G5:2 | F5:1 G5:1 A5:2 C6:2 A5:2 | G5:1 A5:1 F5:2 D5:4 | ' +
    'C5:1 D5:1 F5:2 A5:2 F5:2 | G5:1 A5:1 G5:2 D5:2 C5:2 | A5:1 G5:1 F5:1 D5:1 C5:2 A4:2 | D5:1 F5:1 A5:2 D5:2 -:2',
    C
  );
  var SAX2_D = a.linea(
    'F5:1 D5:1 C5:2 F5:2 A5:2 | E5:1 G5:1 E5:2 G4:2 E5:2 | C5:1 D5:1 F5:2 A5:2 F5:2 | D5:1 F5:1 D5:2 A4:4 | ' +
    'A4:1 A4:1 C5:2 F5:2 C5:2 | E5:1 G5:1 E5:2 B4:2 G4:2 | E5:1 E5:1 C#5:1 A4:1 A4:2 E4:2 | A4:1 D5:1 F5:2 A4:2 -:2',
    C
  );

  function clarMordente(bus, t, m, dur, d, vol) {
    if (dur >= d * 1.9 && m + 2 <= 84) {
      a.clarinete(bus, t, m + 2, .032, vol * .65);
      a.clarinete(bus, t + .032, m, Math.max(.05, dur - .032), vol);
    } else {
      a.clarinete(bus, t, m, dur, vol);
    }
  }

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), soloZap = (sec === 2 && cmp < 20), v;

    // Melodía y voces según sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) { a.saxo(bus, t, m, dur, .115); });
      a.tocar(SAX2_A, sSec, d, function (m, dur) { a.saxo(bus, t, m, dur, .065); });
    } else if (sec === 1) {
      a.tocar(MEL_B, sSec, d, function (m, dur) {
        a.saxo(bus, t, m, dur, .11);
        a.violin(bus, t, m, dur, .075);
      });
      a.tocar(SAX2_B, sSec, d, function (m, dur) { a.saxo(bus, t, m, dur, .06); });
    } else if (sec === 2) {
      a.tocar(CLAR_C, sSec, d, function (m, dur) {
        clarMordente(bus, t, m, dur, d, .115);
      });
      a.tocar(SAX_C, sSec, d, function (m, dur) {
        a.saxo(bus, t, m, dur, .085);
      });
    } else {
      a.tocar(MEL_D, sSec, d, function (m, dur) {
        a.saxo(bus, t, m, dur, .115);
        if (st % 2 === 0) clarMordente(bus, t, m, dur, d, .065);
      });
      a.tocar(SAX2_D, sSec, d, function (m, dur) { a.saxo(bus, t, m, dur, .065); });
    }

    // Arpa a contratiempo ..x...x. (silencio en los 4 compases de zapateo puro)
    if (!soloZap && a.golpe('..x...x.', st)) {
      a.arpa(bus, t, ac[0] + 12, d * 1.4, .048);
      a.arpa(bus, t + .007, ac[2] + 12, d * 1.4, .042);
    }

    // Bajo en 0 y 4
    if (st === 0) a.bajo(bus, t, bajoMidi(ac[0]), d * 3.0, soloZap ? .16 : .20);
    if (st === 4) a.bajo(bus, t, bajoMidi(ac[2]), d * 3.0, soloZap ? .14 : .17);

    // Percusión huanca: bombo en 0 y 4, zapateo de tarola y palmas X.xxX.x., platillo al inicio de cada sección
    if ((v = a.golpe('X...X...', st))) a.bombo(bus, t, v * .9);
    if ((v = a.golpe('X.xxX.x.', st))) {
      a.tarola(bus, t, v * (sec >= 2 ? .95 : .7));
      if (sec >= 2 || st === 0 || st === 4) a.palmas(bus, t, v * (sec === 2 ? .95 : .75));
    }
    if (cmp % 8 === 0 && st === 0) a.platillo(bus, t, .75);
  }

  BL.audio.registrarPista('sede_huancayo', { bpm: 138, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
