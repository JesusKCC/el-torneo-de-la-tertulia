// Música: Biblioteca — vals criollo nocturno en Re menor armónica (3/4, 156 bpm)
(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 12; // 3/4 con pulso:4 -> 12 semicorcheas por compás

  function bajoMidi(m) {
    while (m > 55) m -= 12;
    while (m < 40) m += 12;
    return m;
  }

  // 32 compases = 4 secciones de 8 (Re menor armónica)
  var ACORDES = (
    'Dm Dm Gm Gm A7 A7 Dm Dm ' +
    'Bb F Gm Dm Bb Gm A7 A7 ' +
    'Dm C Bb A7 Gm Dm A7 Dm ' +
    'Dm Gm C7 F Bb Gm A7 A7'
  ).split(' ').map(function (n) { return a.acorde(n, 3); });

  // A (1-8): semilla y desarrollo en guitarra; reloj de arpa acompaña
  var MEL_A = a.linea(
    'D5:4 F5:4 E5:4 | D5:6 C#5:2 D5:4 | Bb4:4 D5:4 G5:4 | F5:6 E5:2 D5:4 | ' +
    'C#5:4 E5:4 A5:4 | G5:6 F5:2 E5:4 | F5:4 E5:4 D5:4 | A4:6 C#5:2 D5:4',
    C
  );

  // B (9-16): violín largo, clarinete responde
  var MEL_B_VLN = a.linea(
    'F5:6 D5:4 F5:2 | A5:8 G5:2 F5:2 | G5:6 -:6 | F5:6 -:6 | ' +
    'D5:4 F5:4 Bb5:4 | A5:4 G5:4 D5:4 | E5:6 G5:2 F5:2 E5:2 | C#5:8 -:4',
    C
  );
  var MEL_B_CLR = a.linea(
    '-:12 | -:8 C5:2 F5:2 | -:4 Bb4:2 D5:2 G5:2 Bb5:2 | -:4 A4:2 D5:2 F5:2 A5:2 | ' +
    '-:8 D5:2 F5:2 | -:6 Bb4:2 D5:2 G5:2 | -:6 C#5:2 E5:2 G5:2 | -:4 E5:2 G5:2 A5:2 C#5:2',
    C
  );

  // C (17-24, "espejo"): exactamente las 24 notas de MEL_A en orden inverso
  var MEL_C = a.linea(
    'D5:4 C#5:2 A4:6 | D5:4 E5:4 F5:4 | E5:4 F5:2 G5:6 | A5:4 E5:4 C#5:4 | ' +
    'D5:4 E5:2 F5:6 | G5:4 D5:4 Bb4:4 | D5:4 C#5:2 D5:6 | E5:4 F5:4 D5:4',
    C
  );

  // D (25-32): todos con fuerza de jefe y redoble de cierre en el compás 32
  var MEL_D = a.linea(
    'A5:4 F5:4 D5:4 | Bb5:6 A5:2 G5:4 | G5:4 E5:4 C5:4 | A5:6 G5:2 F5:4 | ' +
    'F5:4 D5:4 Bb4:4 | G5:4 Bb5:4 A5:2 G5:2 | A5:4 G5:2 F5:2 E5:2 D5:2 | C#5:4 E5:4 A5:4',
    C
  );
  var MEL_D_CLR = a.linea(
    'F5:4 D5:4 A4:4 | G5:6 F5:2 D5:4 | E5:4 C5:4 Bb4:4 | F5:6 E5:2 C5:4 | ' +
    'D5:4 Bb4:4 F4:4 | D5:4 G5:4 F5:2 D5:2 | E5:4 C#5:4 G5:4 | A4:4 C#5:4 G5:4',
    C
  );

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var ac = ACORDES[cmp], sig = ACORDES[(cmp + 1) % 32];
    var sSec = s % (8 * C), redoble = (cmp === 31), v;

    // Melodías por sección
    if (sec === 0) {
      a.tocar(MEL_A, sSec, d, function (m, dur) {
        a.guitarra(bus, t, m, dur, .125);
      });
    } else if (sec === 1) {
      a.tocar(MEL_B_VLN, sSec, d, function (m, dur) {
        a.violin(bus, t, m, dur, .115);
      });
      a.tocar(MEL_B_CLR, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .085);
      });
    } else if (sec === 2) {
      // Sección espejo: arpa y guitarra en octavas
      a.tocar(MEL_C, sSec, d, function (m, dur) {
        a.arpa(bus, t, m, dur, .115);
        a.guitarra(bus, t, m - 12, dur, .08);
      });
    } else {
      a.tocar(MEL_D, sSec, d, function (m, dur) {
        a.violin(bus, t, m, dur, .11);
        a.guitarra(bus, t, m - 12, dur, .07);
      });
      a.tocar(MEL_D_CLR, sSec, d, function (m, dur) {
        a.clarinete(bus, t, m, dur, .065);
      });
    }

    // Arpa como mecanismo de reloj en corcheas suaves (A y D)
    if ((sec === 0 || sec === 3) && (st % 2 === 0)) {
      var reloj = [ac[0] + 12, ac[1] + 12, ac[2] + 12, ac[0] + 24, ac[2] + 12, ac[1] + 12];
      var mArp = reloj[(st >> 1) % 6];
      if (mArp > 84) mArp -= 12;
      a.arpa(bus, t, mArp, d * 1.8, sec === 0 ? .045 : .038);
    }

    // Guitarra "chin-chin" del vals: ....X...X... (pasos 4 y 8) + bordón en A
    if (a.golpe('....X...X...', st)) {
      a.guitarra(bus, t, ac[1], d * 1.4, .042);
      a.guitarra(bus, t + .008, ac[2], d * 1.4, .04);
    }
    if (sec === 0 && (cmp % 2 === 1) && st === 10) {
      a.guitarra(bus, t, bajoMidi(sig[0] - 1), d * 1.8, .065);
    }

    // Bajo en paso 0 (fundamental en E2..G3)
    if (st === 0) {
      a.bajo(bus, t, bajoMidi(ac[0]), d * 3.8, .20);
    } else if (redoble && st === 8) {
      a.bajo(bus, t, bajoMidi(ac[2]), d * 3.0, .18);
    }

    // Percusión: cajones en todo el tema; bombo y tarola en C y D; platillo en 0 de cada sección; redoble en 32
    if ((v = a.golpe('X...........', st))) a.cajonGrave(bus, t, v * .88);
    if ((v = a.golpe('....x...x.o.', st))) a.cajonAgudo(bus, t, v * .82);

    if (sec >= 2) {
      if (st === 0) a.bombo(bus, t, .85);
      if (redoble) {
        if (st === 4 || st === 6 || st >= 8) {
          a.tarola(bus, t, .42 + (st - 4) * .08);
        }
        if (st === 8) a.bombo(bus, t, .75);
      } else if ((v = a.golpe('....x...x.xx', st))) {
        a.tarola(bus, t, v * (sec === 3 ? .85 : .68));
      }
    }

    if (cmp % 8 === 0 && st === 0) {
      a.platillo(bus, t, sec === 3 ? .85 : .65);
    }
  }

  BL.audio.registrarPista('sede_biblioteca', { bpm: 156, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
