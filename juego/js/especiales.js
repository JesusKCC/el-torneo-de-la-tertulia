(function () {
'use strict';
var BL = window.BL = window.BL || {};
var E = BL.especiales = {};

function fx() { return BL.efectos; }
function suelo() { return BL.datos.SUELO; }
function golpeDe(q, extra) {
  var g = { danio: q.danio, hitstun: q.hitstun, blockstun: q.blockstun, empuje: q.empuje, altura: 'medio',
    especial: true, fuerte: true };
  for (var k in extra) g[k] = extra[k];
  return g;
}
function fin(l, c, rival, total) {
  if (l.f > total) l.liberar(rival, c);
}
function corazon(ctx, x, y, r, color) {
  ctx.fillStyle = color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.7, y - r * .1, x - r * .7, y - r * 1.3, x, y - r * .35);
  ctx.bezierCurveTo(x + r * .7, y - r * 1.3, x + r * 1.7, y - r * .1, x, y + r);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

/* ---------- ÁLEX: piedra en arco con un rebote ---------- */
E.tirapiedra = {
  iniciar: function () {},
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) {
      var adelante = l.mira > 0 ? ent.der : ent.izq, atras = l.mira > 0 ? ent.izq : ent.der;
      var vx = (adelante ? q.vxAdelante : atras ? q.vxAtras : q.vx) * l.mira;
      l.esp.pose = 'suelta';
      fx().sfx('piedra', l.x, c.camX);
      c.entidades.push({
        tipo: 'piedra', unica: true, duenio: l, x: l.x + l.mira * 40, y: suelo() - q.alto, vx: vx, vy: q.vy,
        w: q.tam, h: q.tam, rebotes: 0, t: 0, muerta: false,
        golpe: golpeDe(q, { esProyectil: true }),
        actualizar: function () {
          this.t++; this.x += this.vx; this.y += this.vy; this.vy += q.g;
          if (this.y + this.h / 2 >= suelo()) {
            if (this.rebotes >= 1) { this.muerta = true; fx().polvo(this.x, suelo()); return; }
            this.rebotes++; this.y = suelo() - this.h / 2; this.vy = -Math.abs(this.vy) * .6;
            this.golpe = golpeDe(q, { esProyectil: true, danio: q.danioRebote });
            fx().polvo(this.x, suelo());
          }
          if (this.x < -60 || this.x > BL.datos.MUNDO + 60) this.muerta = true;
        },
        alGolpear: function () { this.muerta = true; },
        dibujar: function (ctx, cb) {
          var x = this.x - cb.camX;
          ctx.save(); ctx.translate(x, this.y); ctx.rotate(this.t * .25 * (this.vx > 0 ? 1 : -1));
          ctx.fillStyle = '#8d8478'; ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-15, -4); ctx.lineTo(-6, -15); ctx.lineTo(9, -12); ctx.lineTo(16, 2); ctx.lineTo(6, 14); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#b8b0a2'; ctx.fillRect(-6, -9, 8, 6);
          ctx.restore();
        }
      });
    }
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    fin(l, c, rival, q.P + q.R);
  }
};

/* ---------- GIANNA: lluvia de corazones sobre donde estaba el rival ---------- */
E.lluvia = {
  iniciar: function (l, c) {
    var q = l.p.especial.params, rival = c.rivalDe(l);
    var grupo = { impactos: 0 };
    var colores = ['#ff4d6d', '#ffb703', '#06d6a0', '#4cc9f0', '#c77dff'];
    fx().sfx('lluvia', rival.x, c.camX);
    q.desfases.forEach(function (dx, i) {
      var sale = q.P + i * q.cada;
      c.entidades.push({
        tipo: 'corazon', unica: true, duenio: l, x: rival.x + dx, y: -30, vx: 0, vy: 0, w: q.ancho, h: q.ancho,
        t: 0, muerta: false, golpe: null, grupo: grupo,
        actualizar: function () {
          this.t++;
          if (this.t < q.P && l.estado !== 'especial') { this.muerta = true; return; }
          if (this.t <= sale) return;
          this.golpe = grupo.impactos < q.maxImpactos ? golpeDe(q, { esProyectil: true, fuerte: false }) : null;
          this.y += q.vel;
          if (this.y > suelo()) { this.muerta = true; fx().polvo(this.x, suelo()); }
        },
        alGolpear: function () { grupo.impactos++; this.muerta = true; },
        dibujar: function (ctx, cb) {
          var x = this.x - cb.camX;
          ctx.save();
          ctx.globalAlpha = .45; ctx.fillStyle = colores[i];
          ctx.beginPath(); ctx.ellipse(x, suelo() + 4, q.ancho / 2 + Math.sin(this.t / 4) * 3, 8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
          if (this.t > sale) corazon(ctx, x, this.y, q.ancho / 2, colores[i]);
          ctx.restore();
        }
      });
    });
  },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) l.esp.pose = 'suelta';
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    fin(l, c, rival, q.P + q.R);
  }
};

/* ---------- AMIGABLE SUJETO: látigo con punta dulce ---------- */
E.latigo = {
  iniciar: function () {},
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    l.golpeActivo = null;
    if (l.f === q.P) fx().sfx('latigo', l.x + l.mira * q.hasta, c.camX);
    if (l.f > q.P && l.f <= q.P + q.A) {
      l.esp.pose = 'suelta';
      if (!l.yaImpacto) {
        var d = Math.abs(rival.x - l.x), punta = d >= q.punta;
        var x0 = l.x + l.mira * q.desde, x1 = l.x + l.mira * q.hasta;
        l.golpeActivo = {
          caja: { x: Math.min(x0, x1), y: suelo() - q.yMax, w: Math.abs(x1 - x0), h: q.yMax - q.yMin },
          golpe: golpeDe(q, { danio: punta ? q.danioPunta : q.danio, punta: punta, lejano: true })
        };
      }
    } else if (l.f > q.P + q.A) l.esp.pose = 'recupera';
    fin(l, c, rival, q.P + q.A + q.R);
  },
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params;
    if (l.f <= q.P - 4 || l.f > q.P + q.A + 8) return;
    var k = Math.min(1, (l.f - q.P + 4) / 5);
    var mano = BL.animador.punta(l);
    var x0 = mano.x - c.camX, x1 = l.x - c.camX + l.mira * (40 + (q.hasta - 40) * k), y = l.y - (q.yMin + q.yMax) / 2;
    ctx.save();
    ctx.strokeStyle = '#2b1a0f'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, mano.y); ctx.bezierCurveTo(x0 + (x1 - x0) * .3, y - 60 * (1 - k) - 20, x0 + (x1 - x0) * .65, y + 30, x1, y); ctx.stroke();
    ctx.strokeStyle = l.p.color2; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(x1, y, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
};

/* ---------- LUCHO: globo teledirigido que deja FUNADO ---------- */
E.funa = {
  iniciar: function () {},
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) {
      l.esp.pose = 'suelta';
      fx().sfx('notificacion', l.x, c.camX);
      c.entidades.push({
        tipo: 'funa', unica: true, rompible: true, duenio: l, x: l.x + l.mira * 60, y: suelo() - q.alto,
        vx: l.mira * q.vel, vy: 0, ang: l.mira > 0 ? 0 : Math.PI, w: q.tam, h: q.tam, t: 0, vida: q.vida, muerta: false,
        golpe: golpeDe(q, { esProyectil: true, funa: true }),
        actualizar: function (cb) {
          var v = cb.rivalDe(this.duenio), caja = v.cajaDanio();
          var quiero = Math.atan2(caja.y + caja.h * .45 - this.y, v.x - this.x);
          var dif = Math.atan2(Math.sin(quiero - this.ang), Math.cos(quiero - this.ang));
          var giro = q.giro * Math.PI / 180;
          this.ang += Math.max(-giro, Math.min(giro, dif));
          this.vx = Math.cos(this.ang) * q.vel; this.vy = Math.sin(this.ang) * q.vel;
          this.x += this.vx; this.y += this.vy; this.t++;
          if (this.y > suelo() - this.h / 2) this.y = suelo() - this.h / 2;
          if (--this.vida <= 0) this.muerta = true;
        },
        alGolpear: function (victima, res) {
          this.muerta = true;
          if (res === 'golpe' && victima.vida > 0) {
            victima.funado = q.funado;
            fx().texto(victima.x, suelo() - 260, '¡FUNADO!', '#b9a5ff', 30);
          }
        },
        dibujar: function (ctx, cb) {
          var x = this.x - cb.camX, y = this.y + Math.sin(this.t / 7) * 3;
          ctx.save();
          ctx.fillStyle = '#fff'; ctx.strokeStyle = '#b3202e'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(x, y, 26, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 8, y + 19); ctx.lineTo(x - 18, y + 34); ctx.lineTo(x + 6, y + 21); ctx.fill(); ctx.stroke();
          fx().escribir(ctx, '!', x, y + 1, 32, '#ff3b3b');
          ctx.restore();
        }
      });
    }
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    fin(l, c, rival, q.P + q.R);
  }
};

/* ---------- SOFÍA: lazo que atrae ---------- */
E.lazo = {
  iniciar: function (l) { l.esp.largo = 0; l.esp.fin = 0; l.esp.atrapo = false; },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params, s = l.esp;
    l.golpeActivo = null;
    if (l.f === q.P) fx().sfx('lazo', l.x, c.camX);
    if (l.f > q.P && !s.fin) {
      s.pose = 'suelta';
      s.largo = Math.min(q.largo, s.largo + q.vel);
      var x1 = l.x + l.mira * s.largo;
      l.golpeActivo = {
        caja: { x: Math.min(l.x, x1), y: suelo() - q.yMax, w: s.largo, h: q.yMax - q.yMin },
        golpe: { danio: q.danio, hitstun: q.Rimpacto + q.ventaja, blockstun: 0, empuje: 0, altura: 'medio',
          especial: true, fuerte: true, imbloqueable: true, esAgarre: true, lazo: true, derriba: false }
      };
      if (s.largo >= q.largo) s.fin = l.f + q.R;
    }
    if (s.fin && l.f > s.fin - q.R + 6) s.pose = 'recupera';
    if (s.fin && l.f > s.fin) l.liberar(rival, c);
  },
  alGolpear: function (l, victima, res) {
    var q = l.p.especial.params, s = l.esp;
    if (!s || res !== 'golpe') return;
    s.atrapo = true; s.fin = l.f + q.Rimpacto; s.victima = victima;
    victima.tiron = Math.max(40, Math.min(BL.datos.MUNDO - 40, l.x + l.mira * q.deja));
    victima.empujeX = 0;
  },
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params, s = l.esp;
    if (l.f <= q.P) return;
    var largo = s.atrapo && s.victima ? Math.abs(s.victima.x - l.x) : s.fin ? s.largo * Math.max(0, (s.fin - l.f) / q.R) : s.largo;
    var mano = BL.animador.punta(l);
    var x0 = mano.x - c.camX, x1 = l.x - c.camX + l.mira * Math.max(40, largo), y = l.y - (q.yMin + q.yMax) / 2;
    ctx.save(); ctx.lineCap = 'round';
    [['#8e44ad', 7, 0], ['#2ecc71', 4, Math.PI]].forEach(function (h) {
      ctx.strokeStyle = h[0]; ctx.lineWidth = h[1]; ctx.beginPath();
      for (var i = 0; i <= 16; i++) {
        var px = x0 + (x1 - x0) * i / 16, py = mano.y + (y - mano.y) * Math.min(1, i / 8) + Math.sin(i * 1.2 + l.f * .5 + h[2]) * 5;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x1, y, 24, 17, 0, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
  }
};

/* ---------- LIBRERO: carga y rayo con ventana crítica ---------- */
E.rayo = {
  iniciar: function (l, c) { l.esp.pose = 'carga'; l.esp.disparo = 0; fx().sfx('carga', l.x, c.camX); },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params, s = l.esp;
    l.golpeActivo = null;
    if (!s.disparo) {
      if (l.f === q.critDesde) { fx().sfx('tic', l.x, c.camX); fx().chispa(l.x + l.mira * 45, l.y - 170, '#ffffff'); }
      if (l.f % 8 === 0) fx().chispa(l.x + l.mira * 45, l.y - (q.yMin + q.yMax) / 2, '#4cc9f0');
      if (!ent.especial) s.soltado = true;
      if ((s.soltado && l.f >= q.P) || l.f >= q.tope) {
        var t = l.f;
        s.disparo = t; s.pose = 'suelta';
        s.critico = t >= q.critDesde && t <= q.critHasta;
        s.danio = s.critico ? q.danioCritico : t < q.carga2 ? q.danio : q.danioMedio;
        fx().sfx(s.critico ? 'rayo_critico' : 'rayo', l.x, c.camX);
        fx().temblor(s.critico ? 6 : 3);
        if (s.critico) { fx().texto(l.x, l.y - 265, '¡CRÍTICO!', '#ffe25a', 34); fx().destello(); }
      }
      return;
    }
    var k = l.f - s.disparo;
    if (k > 0 && k <= q.A && !l.yaImpacto) {
      var x1 = l.x + l.mira * q.largo;
      l.golpeActivo = {
        caja: { x: Math.min(l.x, x1), y: suelo() - q.yMax, w: q.largo, h: q.yMax - q.yMin },
        golpe: golpeDe(q, { danio: s.danio, derriba: s.critico, lejano: true })
      };
    }
    if (k > q.A) s.pose = 'recupera';
    if (k >= q.A + q.R) l.liberar(rival, c);
  },
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params, s = l.esp, mano = BL.animador.punta(l), x = mano.x - c.camX, y = l.y - (q.yMin + q.yMax) / 2;
    ctx.save();
    if (!s.disparo) {
      var crit = l.f >= q.critDesde && l.f <= q.critHasta;
      var r = 6 + Math.min(l.f, q.tope) * .22 + Math.sin(l.f * .8) * 2;
      ctx.globalAlpha = .85; ctx.fillStyle = crit ? '#fff3a0' : '#4cc9f0';
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * .45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#120d1f'; ctx.fillRect(x - 41, y - 58, 82, 10);
      ctx.fillStyle = crit ? '#ffe25a' : '#4cc9f0'; ctx.fillRect(x - 40, y - 57, 80 * l.f / q.tope, 8);
      ctx.fillStyle = '#ff5d8f'; ctx.fillRect(x - 40 + 80 * q.critDesde / q.tope, y - 60, 80 * (q.critHasta - q.critDesde) / q.tope, 3);
    } else {
      var k = l.f - s.disparo;
      if (k <= q.A + 6) {
        var alto = (s.critico ? 26 : 17) * (k <= q.A ? 1 : 1 - (k - q.A) / 6);
        var fin2 = x + l.mira * q.largo;
        ctx.lineCap = 'round';
        [[s.critico ? '#ffb703' : '#2a6fdb', alto * 2], ['#86f3ff', alto], ['#fff', alto * .4]].forEach(function (h) {
          ctx.strokeStyle = h[0]; ctx.lineWidth = Math.max(1, h[1]);
          ctx.beginPath(); ctx.moveTo(x, y);
          for (var i = 1; i <= 12; i++) ctx.lineTo(x + (fin2 - x) * i / 12, y + Math.sin(i * 2.1 + l.f) * 5);
          ctx.stroke();
        });
      }
    }
    ctx.restore();
  }
};

/* ---------- FRANCISCO: orbe trampa ---------- */
E.chamanismo = {
  iniciar: function () {},
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) {
      l.esp.pose = 'suelta';
      fx().sfx('trampa', l.x, c.camX);
      c.entidades.push({
        tipo: 'trampa', unica: true, trampa: true, duenio: l,
        x: Math.max(40, Math.min(BL.datos.MUNDO - 40, l.x + l.mira * q.distancia)), y: suelo() - 18, vx: 0, vy: 0,
        w: q.radio * 2, h: 36, t: 0, estalla: 0, muerta: false, golpe: null,
        detonar: function (cb) {
          if (this.estalla || this.t < q.armado) return;
          this.estalla = 1;
          this.h = q.yMax; this.y = suelo() - q.yMax / 2;
          this.golpe = golpeDe(q, { esProyectil: true });
          fx().sfx('descarga', this.x, cb.camX);
          fx().chispa(this.x, suelo() - 40, '#86f3ff', true);
          fx().temblor(4);
        },
        actualizar: function (cb) {
          this.t++;
          if (this.estalla) { if (++this.estalla > 8) this.muerta = true; if (this.estalla > 4) this.golpe = null; return; }
          if (this.t >= q.dura) { this.muerta = true; return; }
          var v = cb.rivalDe(this.duenio), e = v.estado;
          if (this.t >= q.armado && Math.abs(v.x - this.x) <= q.radio && v.y > suelo() - 40 &&
              e !== 'derribado' && e !== 'levantarse' && e !== 'ko') this.detonar(cb);
        },
        alGolpear: function () { this.golpe = null; },
        dibujar: function (ctx, cb) {
          var x = this.x - cb.camX, lista = this.t >= q.armado, i, a;
          ctx.save();
          if (this.estalla) {
            ctx.strokeStyle = '#86f3ff'; ctx.lineWidth = 4;
            for (i = 0; i < 9; i++) {
              a = -Math.PI + i * Math.PI / 8;
              ctx.beginPath(); ctx.moveTo(x, suelo() - 8);
              ctx.lineTo(x + Math.cos(a) * 45 + (i % 2 ? 12 : -12), suelo() + Math.sin(a) * 60);
              ctx.lineTo(x + Math.cos(a) * q.radio, suelo() + Math.sin(a) * q.yMax);
              ctx.stroke();
            }
          } else {
            ctx.globalAlpha = lista ? .9 : .45;
            ctx.strokeStyle = '#86f3ff'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(x, suelo() + 2, q.radio, 11, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = lista ? '#86f3ff' : '#4a7a8a';
            ctx.beginPath(); ctx.arc(x, suelo() - 18 + Math.sin(this.t / 8) * 3, 13, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.arc(x, suelo() - 18 + Math.sin(this.t / 8) * 3, 5, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
      });
    }
    if (l.f > q.P + 8) l.esp.pose = 'recupera';
    fin(l, c, rival, q.P + q.R);
  }
};

/* ---------- MATT: contraataque con fantasmita ---------- */
function fantasma(l, destino, c) {
  c.entidades.push({
    tipo: 'fantasma', duenio: l, x: l.x, y: l.y - 190, w: 40, h: 40, t: 0, muerta: false, golpe: null, dx: destino, x0: l.x,
    actualizar: function () {
      this.t++;
      var k = this.t < 18 ? this.t / 18 : Math.max(0, 1 - (this.t - 18) / 18);
      this.x = l.x + (this.dx - this.x0) * k;
      this.y = l.y - 190 - Math.sin(k * Math.PI) * 50;
      if (this.t > 36) this.muerta = true;
    },
    dibujar: function (ctx, cb) {
      var x = this.x - cb.camX, y = this.y, i;
      ctx.save(); ctx.globalAlpha = .9;
      ctx.fillStyle = '#f4f0ff'; ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 20, Math.PI, 0); ctx.lineTo(x + 20, y + 22);
      for (i = 1; i <= 4; i++) ctx.lineTo(x + 20 - i * 10, y + 22 - (i % 2 ? 8 : 0));
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2b2350';
      ctx.beginPath(); ctx.arc(x - 7, y - 3, 3.5, 0, Math.PI * 2); ctx.arc(x + 7, y - 3, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y + 8, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  });
}

E.exorcismo = {
  iniciar: function (l, c) { l.esp.pose = 'prep'; fx().sfx('contra', l.x, c.camX); },
  actualizar: function (l, c, ent, rival) {
    var q = l.p.especial.params;
    if (l.f === q.P) l.esp.pose = 'guardia';
    if (l.f === q.P + q.A + 1) l.esp.pose = 'recupera';
    fin(l, c, rival, q.P + q.A + q.R);
  },
  /* golpe absorbido: melé cercano devuelve daño; proyectil/zona/trampa se anula */
  contra: function (l, atacante, golpe, c) {
    var q = l.p.especial.params;
    var mele = !golpe.esProyectil && !(golpe.lejano && Math.abs(atacante.x - l.x) > q.cerca);
    fx().sfx('exorcismo', l.x, c.camX);
    if (mele) {
      fantasma(l, atacante.x, c);
      atacante.recibir({ danio: q.danio, derriba: true, empuje: 10, contraGolpe: true, especial: true, hitstun: 20 }, l, c);
      fx().texto(l.x, l.y - 265, '¡FUERA, ESPÍRITU!', '#e0c3ff', 24);
      fx().chispa(atacante.x, atacante.y - 150, '#c77dff', true);
      l.f = Math.max(l.f, q.P + q.A);
    } else if (!l.esp.anulado) {
      l.esp.anulado = true;
      l.energia = Math.min(100, l.energia + q.energiaAnula);
      fantasma(l, l.x + l.mira * 80, c);
      fx().texto(l.x, l.y - 265, '¡ANULADO!', '#e0c3ff', 24);
    }
  },
  dibujar: function (ctx, l, c) {
    var q = l.p.especial.params;
    if (l.f <= q.P || l.f > q.P + q.A) return;
    ctx.save();
    ctx.globalAlpha = .6; ctx.strokeStyle = '#c77dff'; ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]); ctx.lineDashOffset = -l.f * 2;
    ctx.beginPath(); ctx.ellipse(l.x - c.camX, l.y - 120, 85, 130, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
};
})();
