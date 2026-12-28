(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 12; // 6/8: 12 semicorcheas por compás

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (La menor armónica)
  var ACORDES = (
    'Am Am E7 E7 E7 E7 Am Am ' +
    'Dm Dm Am Am E7 E7 Am A7 ' +
    'F G C C E7 E7 Am Am ' +
    'Dm Dm Am Am E7 E7 Am E7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A: guitarra melódica sobre la semilla
  var MEL_A = a.linea(
    'E5:2 E5:2 D5:2 C5:4 A4:2 | -:2 C5:2 B4:2 A4:6 | G#4:2 B4:2 D5:2 E5:4 D5:2 | B4:4 G#4:2 E4:6 | ' +
    'G#4:2 B4:2 E5:2 F5:4 E5:2 | D5:2 C5:2 B4:2 G#4:4 B4:2 | C5:2 E5:2 D5:2 C5:2 B4:2 A4:2 | A4:4 -:2 A4:2 B4:2 C#5:2',
    C
  );

  // B: llamada (guitarra) y respuesta (clarinete como coro)
  var MEL_B_LLAM = a.linea(
    'D5:2 F5:2 E5:2 D5:4 A4:2 | -:12 | C5:2 E5:2 D5:2 C5:4 A4:2 | -:12 | ' +
    'B4:2 D5:2 F5:2 E5:4 D5:2 | -:12 | A4:2 C5:2 E5:2 A5:4 E5:2 | G5:4 E5:2 C#5:4 A4:2',
    C
  );
  var MEL_B_RESP = a.linea(
    '-:12 | F5:2 E5:2 D5:2 F5:4 D5:2 | -:12 | E5:2 D5:2 C5:2 E5:4 C5:2 | ' +
    '-:12 | G#4:2 B4:2 D5:2 B4:4 G#4:2 | -:6 C5:4 A4:2 | -:6 E5:2 G5:2 A5:2',
    C
  );

  // C: 4 compases de percusión y bajo, luego entra melodía y segunda voz
  var MEL_C = a.linea(
    '-:12 | -:12 | -:12 | -:12 | ' +
    'E5:2 G#5:2 B5:2 A5:2 G#5:2 E5:2 | F5:2 E5:2 D5:2 B4:4 G#4:2 | A4:2 C5:2 E5:2 D5:2 C5:2 B4:2 | A4:6 -:2 A4:2 C#5:2',
    C
  );
  var MEL_C_VOZ = a.linea(
    '-:12 | -:12 | -:12 | -:12 | ' +
    'B4:2 E5:2 G#5:2 F5:2 E5:2 B4:2 | D5:2 C5:2 B4:2 G#4:4 E4:2 | E4:2 A4:2 C5:2 B4:2 A4:2 G#4:2 | E4:6 -:6',
    C
  );

  // D: igual a B con octavas y corte en E7 en el compás 32
  var MEL_D_LLAM = a.linea(
    'D5:2 F5:2 E5:2 D5:4 A4:2 | -:12 | C5:2 E5:2 D5:2 C5:4 A4:2 | -:12 | ' +
    'B4:2 D5:2 F5:2 E5:4 D5:2 | -:12 | A4:2 C5:2 E5:2 A5:4 E5:2 | E5:2 -:2 D5:2 B4:2 -:2 G#4:2',
    C
  );
  var MEL_D_RESP = a.linea(
    '-:12 | F5:2 E5:2 D5:2 F5:4 D5:2 | -:12 | E5:2 D5:2 C5:2 E5:4 C5:2 | ' +
    '-:12 | G#4:2 B4:2 D5:2 B4:4 G#4:2 | -:6 C5:4 A4:2 | B5:2 -:2 G#5:2 E5:2 -:2 D5:2',
    C
  );

  function octDoble(m) {
    return m >= 72 ? m - 12 : m + 12;
  }

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sig = ACORDES[(cmp + 1) % 32];
    var sSec = s % (8 * C), soloPerc = (sec === 2 && cmp < 20), corte = (cmp === 31), v;

    // Melodía y voces según sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) {
        a.guitarra(bus, t, m, dur, .125);
      });
    } else if (sec === 1) {
      a.tocar(MEL_B_LLAM, sSec, d, function (m, dur) {
        a.guitarra(bus, t, m, dur, .125);
      });
      a.tocar(MEL_B_RESP, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .105);
      });
    } else if (sec === 2) {
      a.tocar(MEL_C, sSec, d, function (m, dur) {
        a.guitarra(bus, t, m, dur, .125);
      });
      a.tocar(MEL_C_VOZ, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .075);
      });
    } else {
      a.tocar(MEL_D_LLAM, sSec, d, function (m, dur) {
        a.guitarra(bus, t, m, dur, .12);
        a.guitarra(bus, t, octDoble(m), dur, .06);
      });
      a.tocar(MEL_D_RESP, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .105);
        a.clarinete(bus, t, octDoble(m), dur, .055);
      });
    }

    // Guitarra con bordón / acompañamiento sincopado (silencio en los 4 compases de percusión de C)
    if (!soloPerc && !corte && a.golpe('..x.x...x.x.', st)) {
      if (sec === 0) {
        a.guitarra(bus, t, ac[0], d * 1.4, .048);
        a.guitarra(bus, t + .01, ac[1], d * 1.4, .042);
      } else {
        a.guitarra(bus, t, ac[1], d * 1.2, .04);
        a.guitarra(bus, t + .008, ac[2], d * 1.2, .04);
      }
    }
    if (corte && (st === 0 || st === 4 || st === 6 || st === 10)) {
      a.guitarra(bus, t, ac[0], d * 1.2, .055);
      a.guitarra(bus, t, ac[1], d * 1.2, .05);
      a.guitarra(bus, t, ac[2], d * 1.2, .05);
    }

    // Bajo: 0 fundamental, 6 quinta, 10 sensible hacia el compás siguiente
    if (corte) {
      if (st === 0 || st === 6 || st === 10) {
        a.bajo(bus, t, bajoMidi(st === 10 ? sig[0] - 1 : ac[0]), d * 1.8, .20);
      }
    } else {
      if (st === 0) a.bajo(bus, t, bajoMidi(ac[0]), d * 3.2, .20);
      if (st === 6) a.bajo(bus, t, bajoMidi(ac[2]), d * 2.6, .17);
      if (st === 10) a.bajo(bus, t, bajoMidi(sig[0] - 1), d * 1.6, .16);
    }

    // Percusión afroperuana: cajón, quijada, cencerro y palmas
    if (corte) {
      if (st === 0 || st === 4 || st === 6 || st === 10) a.cajonGrave(bus, t, .95);
      if (st === 2 || st === 6 || st === 10 || st === 11) a.cajonAgudo(bus, t, .8);
      if (st === 0) a.quijada(bus, t, .85);
      if (st === 6 || st === 10) a.palmas(bus, t, .9);
    } else {
      if ((v = a.golpe('X.....x.x...', st))) a.cajonGrave(bus, t, v * (soloPerc ? 1 : .9));
      if ((v = a.golpe('..x.x..x..xo', st))) a.cajonAgudo(bus, t, v * (soloPerc ? 1 : .85));
      if (cmp % 2 === 0 && st === 0) a.quijada(bus, t, soloPerc ? .85 : .65);
      if (!soloPerc && (v = a.golpe('x..x..x..x..', st))) a.cencerro(bus, t, v * (sec === 3 ? .7 : .55));
      if ((v = a.golpe('......X.....', st))) a.palmas(bus, t, v * (sec === 0 ? .65 : .9));
    }
  }

  BL.audio.registrarPista('sede_lima', { bpm: 120, pulso: 6, steps: 32 * C, loop: true, fn: fn });
})();
