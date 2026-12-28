(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 12; // 6/8: 12 pasos por compás

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (Re menor <-> Fa mayor)
  var ACORDES = (
    'Dm Dm A7 A7 Dm Dm A7 Dm ' +
    'F F C7 C7 F F A7 Dm ' +
    'Bb F A7 Dm Bb F A7 Dm ' +
    'Dm C7 F A7 Dm C7 A7 A7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A: glosa en Re menor (guitarra sola con bordón y cajón suave)
  var MEL_A = a.linea(
    'D5:2 C#5:2 D5:2 F5:4 D5:2 | A4:6 D5:4 -:2 | C#5:2 E5:2 G5:2 F5:4 E5:2 | E5:2 C#5:4 A4:6 | ' +
    'D5:2 E5:2 F5:2 A5:4 F5:2 | G5:2 F5:2 E5:2 D5:4 A4:2 | E5:2 G5:2 F5:2 E5:4 C#5:2 | D5:6 -:2 A4:2 C5:2',
    C
  );

  // B: dulce en Fa mayor con vuelta a Re menor
  var MEL_B = a.linea(
    'F5:4 A5:2 G5:4 F5:2 | C5:4 F5:2 A5:6 | G5:2 Bb5:2 A5:2 G5:4 E5:2 | E5:4 G5:2 C5:6 | ' +
    'A4:2 C5:2 F5:2 A5:4 G5:2 | F5:4 D5:2 C5:4 A4:2 | C#5:2 E5:2 G5:2 F5:4 E5:2 | D5:6 -:2 D5:2 F5:2',
    C
  );

  // C: vaivén Bb - F - A7 - Dm
  var MEL_C = a.linea(
    'Bb5:2 A5:2 G5:2 F5:4 D5:2 | C5:2 F5:2 A5:2 G5:4 F5:2 | E5:2 G5:2 F5:2 E5:4 C#5:2 | D5:4 F5:2 A5:4 -:2 | ' +
    'D5:2 F5:2 Bb5:2 A5:4 G5:2 | A5:2 G5:2 F5:2 C5:4 F5:2 | G5:2 F5:2 E5:2 C#5:4 E5:2 | D5:6 -:6',
    C
  );

  // D: fuga, notas cortas y repetidas, violín doblando y palmas a tope
  var MEL_D = a.linea(
    'D5:2 D5:2 F5:2 D5:2 D5:2 A4:2 | E5:2 E5:2 G5:2 E5:2 C5:2 E5:2 | F5:2 F5:2 A5:2 F5:2 F5:2 C5:2 | E5:2 G5:2 E5:2 C#5:2 E5:2 A4:2 | ' +
    'F5:2 F5:2 D5:2 A5:2 A5:2 F5:2 | G5:2 G5:2 E5:2 Bb5:2 A5:2 G5:2 | A5:2 G5:2 F5:2 E5:2 D5:2 C#5:2 | E5:2 E5:2 C#5:2 A4:2 C#5:2 E5:2',
    C
  );

  var MELS = [MEL_A, MEL_B, MEL_C, MEL_D];

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sSec = s % (8 * C), v;

    // Melodía principal en guitarra (doblada por violín en fuga D)
    a.tocar(MELS[sec], sSec, d, function (m, dur) {
      a.guitarra(bus, t, m, dur, sec === 0 ? .17 : (sec === 3 ? .125 : .14));
      if (sec === 3) a.violin(bus, t, m, dur, .08);
    });

    // Bordón de guitarra grave (seña del tondero)
    if ((v = a.golpe('X..x..x.x...', st))) {
      var bNota = st === 0 ? ac[0] : (st === 3 ? ac[1] : (st === 6 ? ac[2] : ac[0]));
      a.guitarra(bus, t, bajoMidi(bNota) + (sec === 0 ? 0 : 12), d * 2.2, (sec === 0 ? .12 : .045) * v);
    }

    // Arpa en B (dulce)
    if (sec === 1 && st % 2 === 0) {
      var idx = (st >> 1) % 3;
      a.arpa(bus, t, ac[idx] + (st >= 6 ? 12 : 0), d * 2.4, .048);
    }

    // Bajo en B, C y D (en A suena la guitarra sola con su bordón)
    if (sec > 0) {
      if (st === 0) a.bajo(bus, t, bajoMidi(ac[0]), d * 3.5, .19);
      if (st === 6) a.bajo(bus, t, bajoMidi(ac[2]), d * 3.0, .16);
      if (sec === 3 && st === 9) a.bajo(bus, t, bajoMidi(ac[1]), d * 2.0, .15);
    }

    // Percusión: cajón grave y agudo, calabaza (conga grave) y palmas en B y D
    var escalaCaj = sec === 0 ? .8 : (sec === 3 ? 1 : .85);
    if ((v = a.golpe('X.....X..x..', st))) a.cajonGrave(bus, t, v * escalaCaj);
    if ((v = a.golpe('..xx..x...xx', st))) a.cajonAgudo(bus, t, v * escalaCaj);

    if (sec > 0 && (st === 0 || st === 8)) {
      a.conga(bus, t, st === 0 ? .7 : .5, false);
    }
    if ((sec === 1 || sec === 3) && (v = a.golpe('X..x..X..x..', st))) {
      a.palmas(bus, t, v * (sec === 3 ? .95 : .65));
    }
  }

  BL.audio.registrarPista('sede_piura', { bpm: 124, pulso: 6, steps: 32 * C, loop: true, fn: fn });
})();
