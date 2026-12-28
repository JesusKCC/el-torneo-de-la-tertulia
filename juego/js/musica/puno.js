(function () {
  'use strict';
  var BL = window.BL = window.BL || {};
  if (!BL.audio || !BL.audio.registrarPista) return;
  var a = BL.audio.util, C = 8; // 2/4: 8 semicorcheas por compás

  // Centros por compás (bajo leve en E2..G3): A y D -> A A C C G G A A; B y C -> C C G G D E A A
  var CENTROS = (
    'A2 A2 C3 C3 G2 G2 A2 A2 ' +
    'C3 C3 G2 G2 D3 E3 A2 A2 ' +
    'C3 C3 G2 G2 D3 E3 A2 A2 ' +
    'A2 A2 C3 C3 G2 G2 A2 A2'
  ).split(' ').map(function (n) { return a.nota(n); });

  // A y D: motivo grave en La menor pentatónica (A C D E G)
  var MEL_A = a.linea(
    'A4:2 C5:2 D5:2 C5:2 | E5:4 D5:2 C5:2 | A4:2 G4:2 A4:2 C5:2 | A4:6 -:2 | ' +
    'G4:2 A4:2 C5:2 D5:2 | D5:2 C5:2 A4:2 G4:2 | A4:2 C5:2 E5:2 D5:2 | C5:2 A4:4 -:2',
    C
  );

  // B: sube una quinta (registro agudo del siku)
  var MEL_B = a.linea(
    'E5:2 G5:2 A5:2 G5:2 | C6:4 A5:2 G5:2 | G5:2 E5:2 D5:2 G5:2 | D5:6 -:2 | ' +
    'D5:2 E5:2 G5:2 A5:2 | G5:2 E5:2 D5:2 E5:2 | E5:2 D5:2 C5:2 D5:2 | A4:6 -:2',
    C
  );

  // C: pregunta-respuesta marcada
  var MEL_C = a.linea(
    'E5:1 G5:1 A5:2 G5:2 E5:2 | C5:2 D5:2 E5:4 | G5:1 A5:1 G5:2 E5:2 D5:2 | G4:2 A4:2 D5:4 | ' +
    'A5:2 G5:2 E5:2 D5:2 | E5:2 D5:2 C5:2 E5:2 | E5:1 G5:1 E5:1 D5:1 C5:2 D5:2 | A4:4 E4:2 -:2',
    C
  );

  // Precomputa paridad ira/arca por nota (sin estado en fn)
  function marcarIraArca(l) {
    var par = [], idx = 0;
    for (var i = 0; i < l.n; i++) {
      if (l.ev[i]) { par[i] = idx & 1; idx++; }
      else par[i] = 0;
    }
    return par;
  }

  var PAR_A = marcarIraArca(MEL_A);
  var PAR_B = marcarIraArca(MEL_B);
  var PAR_C = marcarIraArca(MEL_C);

  var MELS = [MEL_A, MEL_B, MEL_C, MEL_A];
  var PARES = [PAR_A, PAR_B, PAR_C, PAR_A];

  function fn(s, t, d, bus) {
    var cmp = Math.floor(s / C), st = s % C, sec = cmp >> 3;
    var sSec = s % (8 * C), centro = CENTROS[cmp], v;
    var esArca = PARES[sec][sSec] === 1;

    // Masa de sikus en diálogo ira/arca con octavas y quintas paralelas
    a.tocar(MELS[sec], sSec, d, function (m, dur) {
      if (esArca) {
        a.zampona(bus, t, m, dur, .09);
        a.oscNota(bus, 'sine', a.fMidi(m + 7), 0, t, dur * .82, .03, .012);
      } else {
        a.zampona(bus, t, m, dur, .12);
      }
      // Octava grave (zanka) en todas las secciones
      a.zampona(bus, t, m - 12, dur, sec === 0 ? .06 : .065);
      // Quinta paralela suave en B y C; tercer registro agudo (chuli/octava) en D
      if (sec === 1 || sec === 2) {
        if (m + 7 <= 84) a.zampona(bus, t, m + 7, dur, .035);
      } else if (sec === 3) {
        a.zampona(bus, t, m <= 72 ? m + 12 : m + 7, dur, .055);
      }
    });

    // Bajo muy leve (.08) marcando el centro modal
    if (st === 0) a.bajo(bus, t, centro, d * 3.6, .08);
    if (st === 4) a.bajo(bus, t, centro + (centro <= 48 ? 7 : -5), d * 3.2, .065);

    // Bombos de paso marcial, tarola, platillo y chajchas
    if ((v = a.golpe('X...X.x.', st))) a.bombo(bus, t, v * (sec >= 2 ? .95 : .85));
    if (sec >= 2 && (v = a.golpe('....x...', st))) a.bombo(bus, t + .012, v * .8);
    if (sec >= 2 && (v = a.golpe('x.xxx.xx', st))) a.tarola(bus, t, v * (sec === 3 ? .85 : .65));
    if (sec >= 2 && cmp % 2 === 0 && st === 0) a.platillo(bus, t, sec === 3 ? .75 : .55);
    if (sec > 0 && (v = a.golpe('..x...x.', st))) a.chajchas(bus, t, v * .65);
  }

  BL.audio.registrarPista('sede_puno', { bpm: 104, pulso: 4, steps: 32 * C, loop: true, fn: fn });
})();
