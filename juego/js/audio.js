(function () {
  'use strict';
  window.BL = window.BL || {};

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, comp = null, masterGain = null, musGain = null, sfxGain = null, noiseBuf = null;
  var silenciado = false, pausado = false, volMus = 0.7, volSfx = 0.85;
  var musPendiente = null, musActual = null, musBus = null, timer = null;
  var stepIdx = 0, nextTime = 0, voces = [];

  function fMidi(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function crearRuido() {
    if (!ctx || noiseBuf) return;
    var len = ctx.sampleRate;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }

  function actGanancias() {
    if (!ctx) return;
    var t = ctx.currentTime;
    masterGain.gain.setTargetAtTime(silenciado ? 0 : 1, t, 0.015);
    musGain.gain.setTargetAtTime(pausado ? 0 : volMus, t, 0.02);
    sfxGain.gain.setTargetAtTime(volSfx, t, 0.02);
  }

  function limpiarVoces() {
    if (!ctx) return;
    var now = ctx.currentTime;
    for (var i = voces.length - 1; i >= 0; i--) {
      if (voces[i].end <= now) {
        try { voces[i].out.disconnect(); } catch (e) {}
        voces.splice(i, 1);
      }
    }
  }

  function regVoz(out, end) {
    limpiarVoces();
    if (voces.length >= 16) {
      var v = voces.shift();
      try { v.out.disconnect(); } catch (e) {}
    }
    var item = { out: out, end: end };
    voces.push(item);
    return item;
  }

  function destPan(pan, destino, end) {
    var p = Math.max(-1, Math.min(1, Number(pan) || 0));
    var g = ctx.createGain();
    if (ctx.createStereoPanner) {
      var sp = ctx.createStereoPanner();
      sp.pan.setValueAtTime(p, ctx.currentTime);
      g.connect(sp);
      sp.connect(destino);
      regVoz(sp, end);
    } else {
      g.connect(destino);
      regVoz(g, end);
    }
    return g;
  }

  function oscNota(dest, tipo, f0, f1, t0, dur, vol, ataque) {
    if (!ctx || f0 <= 0) return;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    var a = ataque || 0.006;
    o.type = tipo;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + dur + 0.01);
    o.onended = function () { try { o.disconnect(); g.disconnect(); } catch (e) {} };
  }

  function ruidoNota(dest, t0, dur, vol, freq, tipoFiltro, q) {
    if (!ctx || !noiseBuf) return;
    var s = ctx.createBufferSource();
    var f = ctx.createBiquadFilter();
    var g = ctx.createGain();
    s.buffer = noiseBuf;
    s.loop = true;
    f.type = tipoFiltro || 'bandpass';
    f.frequency.setValueAtTime(freq || 1200, t0);
    if (q) f.Q.setValueAtTime(q, t0);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f);
    f.connect(g);
    g.connect(dest);
    s.start(t0);
    s.stop(t0 + dur + 0.01);
    s.onended = function () { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch (e) {} };
  }

  // ---------- Utilidades para pistas externas (js/musica/<id>.js); ver DISENO_SEDES.md ----------

  // Voz sostenida con filtro, vibrato y deslizamiento. o = {tipo,f,t,dur,vol,a,r,s,lp,lp2,q,vib,vibHz,desde}
  function voz(dest, o) {
    if (!ctx || !(o.f > 0) || !(o.dur > 0)) return;
    var osc = ctx.createOscillator(), fil = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = null, lg = null;
    var t = o.t, a = Math.min(o.a || 0.008, o.dur * 0.5), r = o.r || 0.04, fin = t + Math.max(o.dur, a + 0.01);
    var s = o.s === undefined ? 0.8 : o.s;
    osc.type = o.tipo || 'triangle';
    if (o.desde) {
      osc.frequency.setValueAtTime(o.f * Math.pow(2, o.desde / 12), t);
      osc.frequency.exponentialRampToValueAtTime(o.f, t + Math.min(0.07, o.dur * 0.4));
    } else osc.frequency.setValueAtTime(o.f, t);
    fil.type = 'lowpass';
    fil.Q.setValueAtTime(o.q || 0.7, t);
    fil.frequency.setValueAtTime(o.lp || 4000, t);
    if (o.lp2) fil.frequency.exponentialRampToValueAtTime(o.lp2, fin);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(o.vol, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol * s), fin);
    g.gain.exponentialRampToValueAtTime(0.0001, fin + r);
    osc.connect(fil); fil.connect(g); g.connect(dest);
    if (o.vib && o.dur > 0.16) {
      lfo = ctx.createOscillator(); lg = ctx.createGain();
      lfo.frequency.setValueAtTime(o.vibHz || 5.5, t);
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(o.vib, t + Math.min(0.2, o.dur * 0.6)); // cents
      lfo.connect(lg); lg.connect(osc.detune);
      lfo.start(t); lfo.stop(fin + r + 0.01);
    }
    osc.start(t); osc.stop(fin + r + 0.01);
    osc.onended = function () {
      try { osc.disconnect(); fil.disconnect(); g.disconnect(); if (lfo) { lfo.disconnect(); lg.disconnect(); } } catch (e) {}
    };
  }

  var SEMIS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function notaMidi(txt) { // 'A4' -> 69; admite # y b
    var m = /^([A-G])([#b]?)(-?\d)$/.exec(txt);
    if (!m) { console.warn('[BL.audio] nota no válida:', txt); return -1; }
    return SEMIS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) + 1) * 12;
  }
  var CALIDADES = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], dim: [0, 3, 6], '5': [0, 7, 12] };
  function acorde(txt, octava) { // 'Am', 'E7', 'F#m' -> notas midi desde la fundamental
    var m = /^([A-G][#b]?)(.*)$/.exec(txt), c = m && CALIDADES[m[2]];
    if (!c) { console.warn('[BL.audio] acorde no válido:', txt); return [57, 60, 64]; }
    var r = notaMidi(m[1] + (octava === undefined ? 3 : octava));
    return c.map(function (n) { return r + n; });
  }
  // 'A4:4 -:2 C5+E5:2 | ...' -> {n: pasos totales, ev: [por paso: null | {ms:[midi], n: pasos}]}
  function linea(txt, pasosCompas) {
    var ev = [], n = 0;
    String(txt).split('|').forEach(function (cmp, i) {
      var ini = n, fichas = cmp.trim().split(/\s+/).filter(Boolean);
      if (!fichas.length) return;
      fichas.forEach(function (f) {
        var p = f.split(':'), dur = p.length > 1 ? parseInt(p[1], 10) : 1, k;
        if (!(dur > 0)) { console.warn('[BL.audio] duración no válida:', f); dur = 1; }
        ev[n] = p[0] === '-' ? null : { ms: p[0].split('+').map(notaMidi).filter(function (x) { return x >= 0; }), n: dur };
        for (k = 1; k < dur; k++) ev[n + k] = null;
        n += dur;
      });
      if (pasosCompas && n - ini !== pasosCompas) console.warn('[BL.audio] compás ' + (i + 1) + ' suma ' + (n - ini) + ' pasos, no ' + pasosCompas + ': ' + cmp.trim());
    });
    return { n: n, ev: ev };
  }
  function tocar(l, s, d, fn) { // llama fn(midi, segundos) por cada nota que empieza en el paso s
    var e = l.n ? l.ev[s % l.n] : null;
    if (e) for (var i = 0; i < e.ms.length; i++) fn(e.ms[i], e.n * d);
  }
  function golpe(patron, s) { // 'X' = 1, 'x' = .6, 'o' = .3, resto = 0
    var c = patron.charAt(s % patron.length);
    return c === 'X' ? 1 : c === 'x' ? 0.6 : c === 'o' ? 0.3 : 0;
  }
  function eco(instr, bus, t, m, dur, vol, sep, n, caida) {
    for (var i = 0; i <= (n || 2); i++) instr(bus, t + i * sep, m, dur, vol * Math.pow(caida || 0.4, i));
  }
  function pulsada(tipo, brillo, cola, octava) { // cuerdas pulsadas
    return function (bus, t, m, dur, vol) {
      var f = fMidi(m);
      voz(bus, { tipo: tipo, f: f, t: t, dur: Math.max(0.08, Math.min(dur * 1.3, cola)), vol: vol, a: 0.004, s: 0.04, lp: Math.min(9000, f * brillo), lp2: f * 1.5 });
      if (octava) oscNota(bus, 'triangle', f * 2, 0, t, Math.min(dur, cola * 0.5), vol * octava, 0.003);
    };
  }

  // Melódicos: (bus, t, midi, durSegundos, vol)
  var INSTR = {
    guitarra: pulsada('sawtooth', 7, 0.7, 0.2),
    bajo: function (bus, t, m, dur, vol) {
      voz(bus, { tipo: 'triangle', f: fMidi(m), t: t, dur: dur * 0.92, vol: vol, a: 0.006, s: 0.35, lp: 1100 });
    },
    charango: pulsada('sawtooth', 9, 0.32, 0.4),
    arpa: pulsada('triangle', 10, 1.1, 0.3),
    electrica: function (bus, t, m, dur, vol) { // guitarra limpia de cumbia
      voz(bus, { tipo: 'square', f: fMidi(m), t: t, dur: dur, vol: vol, a: 0.004, s: 0.2, lp: 3800, lp2: 1200, q: 2, vib: 14, vibHz: 6.5 });
    },
    organo: function (bus, t, m, dur, vol) {
      voz(bus, { tipo: 'square', f: fMidi(m), t: t, dur: dur * 0.9, vol: vol * 0.7, a: 0.008, s: 0.9, lp: 2600, vib: 18, vibHz: 6.2 });
      voz(bus, { tipo: 'sine', f: fMidi(m + 12), t: t, dur: dur * 0.9, vol: vol * 0.4, a: 0.008, s: 0.9 });
    },
    quena: function (bus, t, m, dur, vol) {
      voz(bus, { tipo: 'triangle', f: fMidi(m), t: t, dur: dur * 0.95, vol: vol, a: 0.03, s: 0.85, lp: 3600, vib: 22, vibHz: 5.2, desde: -0.6 });
      ruidoNota(bus, t, 0.05, vol * 0.25, 3200, 'bandpass', 1.5);
    },
    zampona: function (bus, t, m, dur, vol) { // siku: soplo marcado, cuerpo en quintas opcional
      voz(bus, { tipo: 'triangle', f: fMidi(m), t: t, dur: dur * 0.85, vol: vol, a: 0.02, s: 0.6, lp: 2800 });
      ruidoNota(bus, t, Math.min(0.12, dur), vol * 0.5, fMidi(m) * 2, 'bandpass', 3);
    },
    saxo: function (bus, t, m, dur, vol) {
      voz(bus, { tipo: 'sawtooth', f: fMidi(m), t: t, dur: dur * 0.92, vol: vol, a: 0.02, s: 0.8, lp: 2300, lp2: 1500, q: 1.6, vib: 20, vibHz: 5.6, desde: -0.5 });
    },
    clarinete: function (bus, t, m, dur, vol) {
      voz(bus, { tipo: 'square', f: fMidi(m), t: t, dur: dur * 0.93, vol: vol * 0.8, a: 0.018, s: 0.85, lp: 2100, vib: 10 });
    },
    violin: function (bus, t, m, dur, vol) {
      voz(bus, { tipo: 'sawtooth', f: fMidi(m), t: t, dur: dur * 0.97, vol: vol * 0.8, a: 0.035, s: 0.9, lp: 3400, q: 1.2, vib: 24, vibHz: 6 });
    },
    metal: function (bus, t, m, dur, vol) { // trompeta / banda
      voz(bus, { tipo: 'sawtooth', f: fMidi(m), t: t, dur: dur * 0.9, vol: vol, a: 0.015, s: 0.75, lp: 3200, lp2: 1800, q: 1 });
    }
  };

  // Percusión: (bus, t, vol) con vol 0..1 relativo (ya equilibrada entre sí)
  var PERC = {
    cajonGrave: function (bus, t, v) { oscNota(bus, 'sine', 120, 55, t, 0.13, 0.30 * v, 0.003); ruidoNota(bus, t, 0.03, 0.10 * v, 500, 'lowpass'); },
    cajonAgudo: function (bus, t, v) { ruidoNota(bus, t, 0.05, 0.20 * v, 2400, 'bandpass', 1.4); oscNota(bus, 'triangle', 310, 200, t, 0.04, 0.09 * v, 0.002); },
    bombo: function (bus, t, v) { oscNota(bus, 'sine', 95, 42, t, 0.22, 0.36 * v, 0.004); ruidoNota(bus, t, 0.04, 0.08 * v, 300, 'lowpass'); },
    tarola: function (bus, t, v) { ruidoNota(bus, t, 0.09, 0.15 * v, 3000, 'highpass'); oscNota(bus, 'triangle', 220, 160, t, 0.05, 0.10 * v, 0.002); },
    platillo: function (bus, t, v) { ruidoNota(bus, t, 0.35, 0.09 * v, 7000, 'highpass'); },
    chajchas: function (bus, t, v) { ruidoNota(bus, t, 0.05, 0.20 * v, 5600, 'bandpass', 2); },
    guiro: function (bus, t, v, largo) { ruidoNota(bus, t, largo ? 0.12 : 0.035, 0.26 * v, 4800, 'bandpass', 4); },
    conga: function (bus, t, v, aguda) { var f = aguda ? 330 : 210; oscNota(bus, 'sine', f, f * 0.8, t, 0.12, 0.22 * v, 0.003); },
    timbal: function (bus, t, v) { oscNota(bus, 'triangle', 420, 300, t, 0.10, 0.16 * v, 0.002); ruidoNota(bus, t, 0.04, 0.06 * v, 3500, 'highpass'); },
    cencerro: function (bus, t, v) { oscNota(bus, 'square', 560, 0, t, 0.06, 0.05 * v, 0.002); oscNota(bus, 'square', 845, 0, t, 0.05, 0.04 * v, 0.002); },
    palmas: function (bus, t, v) { ruidoNota(bus, t, 0.02, 0.28 * v, 1500, 'bandpass', 1.5); ruidoNota(bus, t + 0.012, 0.06, 0.32 * v, 1700, 'bandpass', 1.5); },
    quijada: function (bus, t, v) { for (var i = 0; i < 5; i++) ruidoNota(bus, t + i * 0.022, 0.02, 0.45 * v * (1 - i * 0.16), 3600, 'bandpass', 5); }
  };

  var UTIL = { fMidi: fMidi, oscNota: oscNota, ruidoNota: ruidoNota, voz: voz, nota: notaMidi, acorde: acorde, linea: linea, tocar: tocar, golpe: golpe, eco: eco };
  Object.keys(INSTR).forEach(function (k) { UTIL[k] = INSTR[k]; });
  Object.keys(PERC).forEach(function (k) { UTIL[k] = PERC[k]; });

  // Generadores compactos para las 9 pistas originales (2 pulsos + triángulo + ruido)
  var PISTAS = {
    titulo: {
      bpm: 124, loop: true, steps: 64,
      fn: function (s, t, d, bus) {
        var prog = [60, 65, 67, 65], r = prog[(s >> 4) & 3];
        var mel = [12, -1, 16, 19, 17, -1, 16, 12, 14, -1, 17, 21, 19, -1, 16, 14];
        var m = mel[s & 15];
        if (m >= 0) oscNota(bus, 'square', fMidi(r + m), 0, t, d * 1.6, 0.13);
        if ((s & 1) === 0) oscNota(bus, 'square', fMidi(r + [4, 7, 12, 7][(s >> 1) & 3]), 0, t, d * 0.9, 0.07);
        if ((s & 3) === 0) oscNota(bus, 'triangle', fMidi(r - 12 + ((s & 4) ? 7 : 0)), 0, t, d * 3.2, 0.20);
        if ((s & 3) === 0) ruidoNota(bus, t, 0.05, 0.10, 140, 'lowpass');
        else if ((s & 3) === 2) ruidoNota(bus, t, 0.04, 0.06, 4500, 'highpass');
      }
    },
    seleccion: {
      bpm: 132, loop: true, steps: 64,
      fn: function (s, t, d, bus) {
        var prog = [57, 60, 62, 64], r = prog[(s >> 4) & 3];
        var arp = [0, 3, 7, 12, 7, 3, 10, 7];
        oscNota(bus, 'square', fMidi(r + 12 + arp[s & 7]), 0, t, d * 0.85, 0.11);
        if ((s & 3) === 1) oscNota(bus, 'square', fMidi(r + 7), 0, t, d * 1.5, 0.07);
        if ((s & 1) === 0) oscNota(bus, 'triangle', fMidi(r - 12 + ((s & 2) ? 7 : 0)), 0, t, d * 1.7, 0.18);
        ruidoNota(bus, t, 0.025, (s & 3) === 2 ? 0.09 : 0.03, (s & 3) === 2 ? 2400 : 6000, 'bandpass', 2);
      }
    },
    vs: {
      bpm: 150, loop: false, steps: 24, // 2.4 s (<= 5 s, sin bucle)
      fn: function (s, t, d, bus) {
        var fan = [60, 63, 67, 72, -1, 70, 72, 75, -1, -1, 67, 72, 75, 79, -1, -1, 84, -1, -1, -1, -1, -1, -1, -1];
        if (fan[s] > 0) {
          var dur = s === 16 ? d * 6 : d * 1.3;
          oscNota(bus, 'square', fMidi(fan[s]), 0, t, dur, 0.16);
          oscNota(bus, 'square', fMidi(fan[s] - 5), 0, t, dur, 0.10);
          oscNota(bus, 'triangle', fMidi(fan[s] - 12), 0, t, dur, 0.22);
        }
        if (s < 17 && (s % 2 === 0 || s === 16)) ruidoNota(bus, t, s === 16 ? 0.22 : 0.06, 0.14, 1800, 'bandpass', 1.5);
      }
    },
    combate_costa: { // Color cajón/criollo sincopado, 32 compases (512 semicorcheas), 144 bpm
      bpm: 144, loop: true, steps: 512,
      fn: function (s, t, d, bus) {
        var bar = s >> 4, st = s & 15, sec = bar >> 3; // 4 secciones de 8 compases = 32
        var progs = [[57, 62, 64, 57], [60, 67, 64, 57], [62, 65, 64, 57], [57, 65, 62, 64]];
        var r = progs[sec][bar & 3];
        var esc = [0, 2, 3, 5, 7, 8, 11, 12, 14, 15, 19];
        var pat = [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0];
        if (pat[st]) {
          var idx = (st * 3 + bar * 2 + sec * 5) % esc.length;
          if (sec === 2 && (st & 3) === 0) idx = (idx + 3) % esc.length;
          oscNota(bus, 'square', fMidi(r + 12 + esc[idx]), 0, t, d * 1.4, 0.13);
        }
        // Pulso 2: rasgueo criollo sincopado (3-3-2)
        if (st === 0 || st === 3 || st === 6 || st === 8 || st === 11 || st === 14) {
          oscNota(bus, 'square', fMidi(r + ((st & 1) ? 7 : 3) + (sec === 1 ? 12 : 0)), 0, t, d * 0.9, 0.07);
        }
        // Triángulo: bordoneo de bajo criollo
        if (st === 0 || st === 6 || st === 10 || st === 12) {
          var bOff = st === 0 ? 0 : (st === 6 ? 4 : (st === 10 ? 7 : -2));
          oscNota(bus, 'triangle', fMidi(r - 12 + bOff), 0, t, d * 2.4, 0.22);
        }
        // Ruido: cajón grave (0, 6, 8) y galleta aguda (3, 11, 14)
        if (st === 0 || st === 6 || st === 8) {
          oscNota(bus, 'triangle', 105, 48, t, 0.07, 0.18);
          ruidoNota(bus, t, 0.05, 0.10, 320, 'lowpass');
        } else if (st === 3 || st === 11 || st === 14 || (bar % 4 === 3 && st === 15)) {
          ruidoNota(bus, t, 0.045, 0.12, 3200, 'bandpass', 2.2);
        }
      }
    },
    combate_sierra: { // Color huayno pentatónico festivo, 32 compases, 138 bpm
      bpm: 138, loop: true, steps: 512,
      fn: function (s, t, d, bus) {
        var bar = s >> 4, st = s & 15, sec = bar >> 3;
        var progs = [[62, 65, 69, 62], [65, 69, 67, 62], [69, 67, 65, 62], [62, 67, 69, 62]];
        var r = progs[sec][bar & 3];
        var pent = [0, 3, 5, 7, 10, 12, 15, 17, 19];
        // Pulso 1: melodía pentatónica andina (corchea + dos semicorcheas)
        if (st % 4 !== 1) {
          var n = pent[(st + bar * 2 + sec * 3) % pent.length];
          if (sec === 3 && st === 0) n = 19;
          oscNota(bus, 'square', fMidi(r + 12 + n), 0, t, d * (st % 4 === 0 ? 1.8 : 0.85), 0.13);
        }
        // Pulso 2: trémolo tipo charango/arpa en terceras
        if ((st & 1) === 1 || sec === 2) {
          var h = pent[(st + bar) % 6];
          oscNota(bus, 'square', fMidi(r + h + 12), 0, t, d * 0.7, 0.065);
        }
        // Triángulo: trote de huayno
        if (st % 4 === 0 || st % 4 === 2) {
          oscNota(bus, 'triangle', fMidi(r - 12 + (st % 8 === 4 ? 7 : 0)), 0, t, d * 1.7, 0.22);
        }
        // Ruido: bombo andino y chajchas
        if (st % 4 === 0) {
          oscNota(bus, 'triangle', 95, 45, t, 0.08, 0.16);
          ruidoNota(bus, t, 0.05, 0.08, 260, 'lowpass');
        } else if (st % 4 === 2 || st % 4 === 3) {
          ruidoNota(bus, t, 0.03, 0.07, 5200, 'highpass');
        }
      }
    },
    combate_selva: { // Color cumbia amazónica psicodélica, 32 compases, 152 bpm
      bpm: 152, loop: true, steps: 512,
      fn: function (s, t, d, bus) {
        var bar = s >> 4, st = s & 15, sec = bar >> 3;
        var progs = [[55, 62, 60, 62], [55, 58, 60, 62], [63, 62, 60, 55], [55, 60, 62, 55]];
        var r = progs[sec][bar & 3];
        var surf = [0, 3, 5, 7, 10, 12, 14, 15, 19];
        // Pulso 1: punteo amazónico reverberante (eco simulado con 2da nota débil)
        if (st === 0 || st === 2 || st === 5 || st === 7 || st === 10 || st === 12 || (sec & 1 && st === 14)) {
          var v = surf[(st * 2 + bar * 3 + sec) % surf.length];
          oscNota(bus, 'square', fMidi(r + 12 + v), 0, t, d * 1.1, 0.13);
        } else if (st === 3 || st === 8 || st === 13) {
          var ve = surf[((st - 1) * 2 + bar * 3 + sec) % surf.length];
          oscNota(bus, 'square', fMidi(r + 12 + ve), 0, t, d * 0.8, 0.05);
        }
        // Pulso 2: contratiempo tropical (skank en 2 y 6 de cada medio compás)
        if (st % 4 === 2) {
          oscNota(bus, 'square', fMidi(r + 7), 0, t, d * 0.8, 0.08);
          oscNota(bus, 'square', fMidi(r + 10), 0, t, d * 0.8, 0.06);
        }
        // Triángulo: tumbao de bajo (1, 4-y, 7 -> pasos 0, 3, 6, 8, 11, 14)
        if (st === 0 || st === 3 || st === 6 || st === 8 || st === 11 || st === 14) {
          var tb = (st === 0 || st === 8) ? 0 : ((st === 3 || st === 11) ? 3 : 7);
          oscNota(bus, 'triangle', fMidi(r - 12 + tb), 0, t, d * 1.8, 0.23);
        }
        // Ruido: güiro chaca-chaca + timbal en cierres
        var gVol = (st % 4 === 2) ? 0.10 : ((st & 1) ? 0.045 : 0.025);
        ruidoNota(bus, t, 0.028, gVol, 6500, 'highpass');
        if (st % 4 === 0) oscNota(bus, 'triangle', 100, 50, t, 0.06, 0.15);
        if (bar % 4 === 3 && st >= 12) oscNota(bus, 'square', 290 - (st - 12) * 35, 160, t, 0.05, 0.10);
      }
    },
    victoria: {
      bpm: 148, loop: false, steps: 28, // ~2.8 s (<= 5 s, sin bucle)
      fn: function (s, t, d, bus) {
        var m = [60, 64, 67, 72, 67, 72, 76, -1, 74, 76, 77, 79, -1, 76, 79, 84, -1, -1, -1, -1];
        if (s < m.length && m[s] > 0) {
          var fin = s === 15 ? d * 8 : d * 1.2;
          oscNota(bus, 'square', fMidi(m[s]), 0, t, fin, 0.15);
          oscNota(bus, 'square', fMidi(m[s] - 4), 0, t, fin, 0.09);
          oscNota(bus, 'triangle', fMidi(m[s] - 12), 0, t, fin, 0.20);
        }
        if (s <= 15 && (s % 2 === 0 || s === 15)) ruidoNota(bus, t, 0.06, 0.11, 2800, 'bandpass', 1.8);
      }
    },
    continuar: {
      bpm: 112, loop: true, steps: 32,
      fn: function (s, t, d, bus) {
        var r = [57, 56, 55, 54][(s >> 3) & 3];
        if ((s & 1) === 0) oscNota(bus, 'square', fMidi(r + 12 + ((s & 2) ? 3 : 0)), 0, t, d * 1.2, 0.11);
        if ((s & 3) === 2) oscNota(bus, 'square', fMidi(r + 6), 0, t, d * 1.5, 0.07);
        if ((s & 3) === 0) oscNota(bus, 'triangle', fMidi(r - 12), 0, t, d * 3.5, 0.21);
        if ((s & 3) === 0) ruidoNota(bus, t, 0.04, 0.08, 1200, 'bandpass', 3);
      }
    },
    final: {
      bpm: 116, loop: true, steps: 64,
      fn: function (s, t, d, bus) {
        var prog = [60, 67, 69, 65], r = prog[(s >> 4) & 3];
        var mel = [12, -1, 14, 16, 19, -1, 16, -1, 17, -1, 16, 14, 12, -1, 14, -1];
        var n = mel[s & 15];
        if (n >= 0) oscNota(bus, 'square', fMidi(r + n), 0, t, d * 2.0, 0.12);
        oscNota(bus, 'square', fMidi(r + [0, 4, 7, 12][s & 3]), 0, t, d * 0.85, 0.055);
        if ((s & 3) === 0) oscNota(bus, 'triangle', fMidi(r - 12), 0, t, d * 3.6, 0.20);
        if ((s & 7) === 4) ruidoNota(bus, t, 0.04, 0.05, 4800, 'highpass');
      }
    }
  };

  // ---------- Pistas por sede (js/musica/<id>.js) ----------
  // Si falta o falla la pista de una sede suena la genérica de su zona.
  var ALTERNAS = {
    sede_lima: 'combate_costa', sede_trujillo: 'combate_costa', sede_piura: 'combate_costa',
    sede_cusco: 'combate_sierra', sede_arequipa: 'combate_sierra', sede_puno: 'combate_sierra', sede_huancayo: 'combate_sierra',
    sede_iquitos: 'combate_selva',
    sede_biblioteca: 'combate_costa', sede_dudas: 'combate_costa', sede_pitucorp: 'combate_costa'
  };
  function resolverPista(id) { return PISTAS[id] ? id : (ALTERNAS[id] || id); }
  function registrarPista(id, p) {
    if (!ALTERNAS[id] || !p || typeof p.fn !== 'function' || !(p.bpm > 0) || !(p.steps > 0)) {
      console.warn('[BL.audio] Pista no válida:', id);
      return false;
    }
    PISTAS[id] = { bpm: p.bpm, pulso: p.pulso || 4, loop: p.loop !== false, steps: p.steps, fn: p.fn };
    return true;
  }

  function tickPlanificador() {
    if (!ctx || pausado || !musActual || !musBus) return;
    var p = PISTAS[musActual];
    if (!p) return;
    var stepDur = 60 / p.bpm / (p.pulso || 4);
    var now = ctx.currentTime;
    if (nextTime < now - 0.05) nextTime = now + 0.01;
    while (nextTime < now + 0.12) {
      if (!p.loop && stepIdx >= p.steps) {
        musActual = null;
        return;
      }
      var idx = p.loop ? (stepIdx % p.steps) : stepIdx;
      try { p.fn(idx, nextTime, stepDur, musBus); }
      catch (e) {
        if (!ALTERNAS[musActual]) throw e;
        console.warn('[BL.audio] Falla la pista ' + musActual + ', se usa la genérica:', e);
        delete PISTAS[musActual];
        musActual = ALTERNAS[musActual];
        stepIdx = 0;
        return;
      }
      nextTime += stepDur;
      stepIdx++;
    }
  }

  function arrancarTimer() {
    if (!timer) timer = setInterval(tickPlanificador, 25);
  }

  function fundirFueraBus(bus) {
    if (!ctx || !bus) return;
    var t = ctx.currentTime;
    try {
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), t);
      bus.gain.linearRampToValueAtTime(0.0001, t + 0.15);
      setTimeout(function () { try { bus.disconnect(); } catch (e) {} }, 220);
    } catch (e) {}
  }

  var SFX = {
    mover: function (o, t, k) { oscNota(o, 'square', 520 * k, 640 * k, t, 0.045, 0.16); },
    elegir: function (o, t, k) {
      oscNota(o, 'square', 587 * k, 0, t, 0.06, 0.18);
      oscNota(o, 'square', 880 * k, 0, t + 0.055, 0.11, 0.18);
    },
    atras: function (o, t, k) { oscNota(o, 'square', 520 * k, 280 * k, t, 0.09, 0.17); },
    golpe: function (o, t, k) {
      ruidoNota(o, t, 0.07, 0.18, 2200 * k, 'bandpass', 1.5);
      oscNota(o, 'triangle', 260 * k, 110 * k, t, 0.06, 0.16);
    },
    patada: function (o, t, k) {
      ruidoNota(o, t, 0.10, 0.20, 1300 * k, 'bandpass', 1.2);
      oscNota(o, 'triangle', 190 * k, 70 * k, t, 0.09, 0.22);
    },
    impacto: function (o, t, k) {
      oscNota(o, 'square', 220 * k, 65 * k, t, 0.09, 0.26);
      ruidoNota(o, t, 0.08, 0.24, 1600 * k, 'lowpass');
    },
    impacto_fuerte: function (o, t, k) {
      oscNota(o, 'sawtooth', 180 * k, 42 * k, t, 0.16, 0.30);
      ruidoNota(o, t, 0.15, 0.28, 1100 * k, 'lowpass');
    },
    bloqueo: function (o, t, k) {
      oscNota(o, 'square', 920 * k, 460 * k, t, 0.07, 0.20);
      ruidoNota(o, t, 0.05, 0.14, 3400 * k, 'bandpass', 4);
    },
    salto: function (o, t, k) { oscNota(o, 'triangle', 190 * k, 560 * k, t, 0.12, 0.22); },
    caida: function (o, t, k) {
      oscNota(o, 'triangle', 130 * k, 45 * k, t, 0.11, 0.25);
      ruidoNota(o, t, 0.09, 0.18, 420 * k, 'lowpass');
    },
    agarre: function (o, t, k) {
      oscNota(o, 'square', 240 * k, 380 * k, t, 0.06, 0.20);
      oscNota(o, 'triangle', 160 * k, 75 * k, t + 0.06, 0.10, 0.24);
    },
    energia_llena: function (o, t, k) {
      var n = [523, 659, 784, 1046];
      for (var i = 0; i < 4; i++) oscNota(o, 'square', n[i] * k, 0, t + i * 0.04, 0.09, 0.16);
    },
    sin_energia: function (o, t, k) {
      oscNota(o, 'sawtooth', 150 * k, 130 * k, t, 0.07, 0.18);
      oscNota(o, 'sawtooth', 135 * k, 110 * k, t + 0.08, 0.09, 0.18);
    },
    ko: function (o, t, k) {
      oscNota(o, 'sawtooth', 440 * k, 55 * k, t, 0.45, 0.28);
      ruidoNota(o, t, 0.35, 0.25, 900 * k, 'lowpass');
    },
    round: function (o, t, k) {
      oscNota(o, 'square', 440 * k, 0, t, 0.10, 0.18);
      oscNota(o, 'square', 554 * k, 0, t + 0.10, 0.16, 0.18);
    },
    pelea: function (o, t, k) {
      oscNota(o, 'square', 587 * k, 880 * k, t, 0.22, 0.22);
      oscNota(o, 'sawtooth', 293 * k, 440 * k, t, 0.22, 0.16);
    },
    tic: function (o, t, k) { oscNota(o, 'square', 1320 * k, 980 * k, t, 0.045, 0.22); },
    piedra: function (o, t, k) {
      oscNota(o, 'triangle', 340 * k, 140 * k, t, 0.11, 0.22);
      ruidoNota(o, t, 0.06, 0.14, 1500 * k, 'bandpass', 2);
    },
    lluvia: function (o, t, k) {
      var n = [988, 1175, 1480];
      for (var i = 0; i < 3; i++) oscNota(o, 'triangle', n[i] * k, n[i] * 0.85 * k, t + i * 0.045, 0.10, 0.18);
    },
    latigo: function (o, t, k) {
      ruidoNota(o, t, 0.09, 0.28, 3800 * k, 'bandpass', 1.4);
      oscNota(o, 'sawtooth', 900 * k, 220 * k, t + 0.02, 0.07, 0.20);
    },
    notificacion: function (o, t, k) {
      oscNota(o, 'square', 784 * k, 0, t, 0.07, 0.18);
      oscNota(o, 'square', 1046 * k, 0, t + 0.075, 0.13, 0.18);
    },
    lazo: function (o, t, k) {
      oscNota(o, 'sine', 300 * k, 760 * k, t, 0.15, 0.22);
      ruidoNota(o, t, 0.14, 0.12, 2400 * k, 'bandpass', 2.5);
    },
    carga: function (o, t, k) { oscNota(o, 'sawtooth', 220 * k, 660 * k, t, 0.22, 0.16); },
    rayo: function (o, t, k) {
      oscNota(o, 'sawtooth', 720 * k, 140 * k, t, 0.26, 0.26);
      ruidoNota(o, t, 0.24, 0.22, 2600 * k, 'bandpass', 1.2);
    },
    rayo_critico: function (o, t, k) {
      oscNota(o, 'sawtooth', 1040 * k, 110 * k, t, 0.36, 0.30);
      oscNota(o, 'square', 520 * k, 880 * k, t, 0.18, 0.22);
      ruidoNota(o, t, 0.34, 0.26, 3000 * k, 'bandpass', 1.0);
    },
    trampa: function (o, t, k) {
      oscNota(o, 'square', 330 * k, 660 * k, t, 0.12, 0.18);
      oscNota(o, 'triangle', 660 * k, 440 * k, t + 0.08, 0.10, 0.16);
    },
    descarga: function (o, t, k) {
      for (var i = 0; i < 4; i++) oscNota(o, 'square', (900 - i * 150) * k, 180 * k, t + i * 0.04, 0.06, 0.22);
      ruidoNota(o, t, 0.20, 0.24, 2800 * k, 'highpass');
    },
    contra: function (o, t, k) {
      oscNota(o, 'triangle', 880 * k, 1320 * k, t, 0.12, 0.24);
      oscNota(o, 'square', 440 * k, 880 * k, t + 0.03, 0.14, 0.18);
    },
    super: function (o, t, k) {
      var n = [262, 330, 392, 523, 659, 784, 1046];
      for (var i = 0; i < 7; i++) oscNota(o, 'square', n[i] * k, 0, t + i * 0.05, 0.11, 0.17);
      oscNota(o, 'sawtooth', 110 * k, 880 * k, t, 0.5, 0.2);
      ruidoNota(o, t + 0.36, 0.45, 0.24, 900 * k, 'lowpass');
      oscNota(o, 'triangle', 1046 * k, 1568 * k, t + 0.4, 0.4, 0.22);
    },
    exorcismo: function (o, t, k) {
      var f = [523, 659, 587, 784, 698, 988];
      for (var i = 0; i < 6; i++) oscNota(o, 'sine', f[i] * k, f[i] * 1.06 * k, t + i * 0.045, 0.09, 0.20);
    }
  };

  function lanzarMusica(id) {
    if (!ctx) { musPendiente = id; return; }
    if (musActual === id && musBus) return;
    if (musBus) fundirFueraBus(musBus);
    musActual = id;
    musPendiente = null;
    musBus = ctx.createGain();
    var t = ctx.currentTime;
    musBus.gain.setValueAtTime(0.0001, t);
    musBus.gain.linearRampToValueAtTime(1, t + 0.15);
    musBus.connect(musGain);
    stepIdx = 0;
    nextTime = t + 0.02;
    arrancarTimer();
    tickPlanificador();
  }

  BL.audio = {
    iniciar: function () {
      if (!AC) return;
      try {
        if (!ctx) {
          ctx = new AC();
          comp = ctx.createDynamicsCompressor();
          comp.threshold.setValueAtTime(-16, ctx.currentTime);
          comp.knee.setValueAtTime(18, ctx.currentTime);
          comp.ratio.setValueAtTime(6, ctx.currentTime);
          comp.attack.setValueAtTime(0.003, ctx.currentTime);
          comp.release.setValueAtTime(0.2, ctx.currentTime);

          masterGain = ctx.createGain();
          musGain = ctx.createGain();
          sfxGain = ctx.createGain();

          musGain.connect(masterGain);
          sfxGain.connect(masterGain);
          masterGain.connect(comp);
          comp.connect(ctx.destination);

          crearRuido();
          actGanancias();
        }
        if (ctx.state !== 'running') ctx.resume(); // iOS usa 'interrupted'
        if (musPendiente) lanzarMusica(musPendiente);
      } catch (e) {}
    },
    util: UTIL,
    registrarPista: registrarPista,
    pistas: function () { return Object.keys(PISTAS); },
    musica: function (id) {
      id = resolverPista(id);
      if (!PISTAS[id]) { console.warn('[BL.audio] Música desconocida:', id); return; }
      lanzarMusica(id);
    },
    pararMusica: function () {
      musPendiente = null;
      musActual = null;
      if (musBus) { fundirFueraBus(musBus); musBus = null; }
    },
    sfx: function (id, opts) {
      if (!SFX[id]) { console.warn('[BL.audio] SFX desconocido:', id); return; }
      if (!ctx || silenciado) return;
      try {
        var o = opts || {};
        var k = Math.max(0.25, Math.min(4, Number(o.tono) || 1));
        var t = ctx.currentTime + 0.002;
        var out = destPan(o.pan, sfxGain, t + 0.6);
        SFX[id](out, t, k);
      } catch (e) {}
    },
    silenciar: function (bool) {
      silenciado = !!bool;
      actGanancias();
    },
    estaSilenciado: function () { return silenciado; },
    volumen: function (m, s) {
      if (typeof m === 'number' && !isNaN(m)) volMus = Math.max(0, Math.min(1, m));
      if (typeof s === 'number' && !isNaN(s)) volSfx = Math.max(0, Math.min(1, s));
      actGanancias();
    },
    pausar: function (bool) {
      // Solo la música: los sfx (menú de pausa) siguen sonando
      var antes = pausado;
      pausado = !!bool;
      if (!ctx) return;
      try {
        if (antes && !pausado) nextTime = Math.max(nextTime, ctx.currentTime + 0.02);
        actGanancias();
      } catch (e) {}
    }
  };
})();
