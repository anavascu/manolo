'use strict';
/* Casillas de ENIGMA: pruebas para pensar, observar y recordar (no de reflejos).
   - Los tres cocos: seguir con la vista el coco que esconde el huevo de oro.
   - Las adivinanzas de Manolo: escuchar una adivinanza y elegir el dibujo.
   - ¿Quién se llevó el huevo de oro?: escuchar las pistas y señalar al ladrón.
   - El loro repite: repetir la secuencia de tambores de Manolo.
   - ¿Qué ha cambiado?: mirar una escena y descubrir qué ha cambiado.
   Para elegir: tocar la respuesta (o hacer clic con el puntero), o mover el marco con las flechas y
   pulsar OK. El marco no se mueve solo (daba lugar a errores al pulsar). */

/* ---------- Marco que elige ---------- */
function Selector() { this.n = 0; this.i = 0; this.prev = 0; this.on = false; this.manual = false; this.mov = -9; this.acc = 0; this.periodo = 1.5; }
Selector.prototype.empezar = function (n, periodo) {
  this.n = n; this.i = 0; this.prev = 0; this.on = true; this.acc = 0; this.periodo = periodo; this.mov = -9;
};
/* El marco solo se mueve con las flechas (no avanza solo). */
Selector.prototype.update = function (dt, t, pausa) {};
Selector.prototype.mover = function (d) { this.manual = true; this.i = (this.i + d + this.n) % this.n; Sound.click(); };
Selector.prototype.elegido = function (t) { return this.i; };

function drawCursor(c, r, t) {
  var a = 0.65 + 0.35 * Math.sin(t * 7);
  c.save();
  c.strokeStyle = 'rgba(255,215,64,' + a + ')'; c.lineWidth = 9;
  rr(c, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 22); c.stroke();
  c.strokeStyle = '#fff'; c.lineWidth = 3;
  rr(c, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 22); c.stroke();
  /* flechita que bota */
  var bx = r.x + r.w / 2, by = r.y - 30 + Math.sin(t * 6) * 6;
  c.fillStyle = '#ffd740';
  c.beginPath(); c.moveTo(bx - 18, by - 14); c.lineTo(bx + 18, by - 14); c.lineTo(bx, by + 8); c.closePath(); c.fill();
  outline(c, 3);
  c.restore();
}
function enRect(r, x, y) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
/* Cajas en filas, centradas en el área (x0..x1, y0..y1). */
function rejilla(n, cols, x0, x1, y0, y1, w, h) {
  var filas = Math.ceil(n / cols), out = [], gy = (y1 - y0 - filas * h) / (filas + 1);
  for (var i = 0; i < n; i++) {
    var f = Math.floor(i / cols), enFila = f < filas - 1 ? cols : n - cols * (filas - 1), k = i - f * cols;
    var gx = (x1 - x0 - enFila * w) / (enFila + 1);
    out.push({ x: x0 + gx + k * (w + gx), y: y0 + gy + f * (h + gy), w: w, h: h });
  }
  return out;
}

/* ---------- Voz y subtítulo ---------- */
function enigmaDecir(g, partes, texto) {
  if (typeof partes === 'string') partes = [partes];
  texto = texto || partes.join(' ');
  g.msg = texto;
  g.vozOk = window.Voz ? Voz.decir(partes, texto) : false;
  g.vozIni = g.t; g.vozMin = g.vozOk ? 0.5 : 1 + texto.length * 0.05;
}
function enigmaCallado(g) { return g.t - (g.vozIni || 0) > (g.vozMin || 0) && !(g.vozOk && Voz.hablando()); }
function drawSubtitulo(c, msg, y) {
  if (!msg) return;
  setFont(c, 28, true);
  var ls = wrapLines(c, msg, 1000), h = ls.length * 34 + 22;
  c.fillStyle = 'rgba(255,248,225,0.94)'; rr(c, 120, y, 1040, h, 18); c.fill();
  c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, 120, y, 1040, h, 18); c.stroke();
  for (var i = 0; i < ls.length; i++) text(c, ls[i], 640, y + 28 + i * 34, 28, '#3a1e08', { bold: true });
}
function fondoEnigma(c, t, col) {
  drawJungleBg(c, t);
  c.fillStyle = col || 'rgba(40,10,60,0.35)'; c.fillRect(0, 0, W, H);
}

/* Lo que tienen en común: flechas, OK y toques para elegir. */
function enigmaMix(C) {
  var P = C.prototype;
  P.tap = function () {
    if (this.fase === 'elegir') this.elegir(this.sel.elegido(this.t));
  };
  P.onKey = function (k) {
    if (this.state !== 'play') return false;
    var izq = k === 'ArrowLeft' || k === 'ArrowUp', der = k === 'ArrowRight' || k === 'ArrowDown';
    if (!izq && !der) return false;
    if (this.flecha) return this.flecha(k);
    if (this.fase === 'elegir') this.sel.mover(izq ? -1 : 1);
    return true;
  };
  P.onTap = function (x, y) {
    if (this.state !== 'play') return false;
    if (this.tocar && this.tocar(x, y)) return true;
    if (this.fase !== 'elegir') return true;
    var r = this.opciones();
    for (var i = 0; i < r.length; i++) if (enRect(r[i], x, y)) { this.sel.i = i; this.elegir(i); return true; }
    return true;
  };
  P.anim = function (dt) {
    this.sel.update(dt, this.t, this.vozOk && Voz.hablando());
    if (this.state === 'play' && this.espera > 0) {
      this.espera -= dt;
      if (this.espera <= 0 && this.luego) { var f = this.luego; this.luego = null; f.call(this); }
    }
    if (this.anim2) this.anim2(dt);
  };
  P.step = function () {};
  P.despues = function (seg, f) { this.espera = seg; this.luego = f; };
  P.gems = function () { return this.ok; };
  P.frac = function () { return this.ok / this.target; };
  P.label = function () { return 'Aciertos: ' + this.ok + ' de ' + this.target; };
  P.acierto = function () {
    this.ok++; Sound.gem(); Particles.burst(640, 360, '#ffd23f', 24);
    enigmaDecir(this, [FRASES.correcto]);
  };
  P.error = function (why) {
    Sound.bad(); this.fase = 'error'; this.shake = 0.6;
    enigmaDecir(this, [FRASES.ohNo]);
    this.despues(2.2, function () { this.lose(why); });
  };
  P.siguiente = function () {
    if (this.ok >= this.target) { this.win(); return; }
    this.ronda();
  };
}

/* ---------- Dibujos para adivinanzas y para «¿Qué ha cambiado?» ----------
   Cada dibujo cabe en un cuadrado de unos 100 × 100 centrado en (x, y) cuando s = 1. */
function dibElefante(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s * 0.9, s * 0.9);
  c.fillStyle = '#9aa5b1';
  for (var p = 0; p < 4; p++) { rr(c, -34 + p * 16, 10, 12, 30, 5); c.fill(); outline(c, 2); }
  ellipse(c, -4, 0, 40, 28); c.fill(); outline(c, 2.5);
  ellipse(c, 30, -14, 22, 20); c.fill(); outline(c, 2.5);
  c.fillStyle = '#b8c2cc'; ellipse(c, 20, -12, 14, 20); c.fill(); outline(c, 2);
  c.strokeStyle = '#9aa5b1'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(46, -8); c.quadraticCurveTo(56, 18, 46, 34); c.stroke();
  c.strokeStyle = OUT; c.lineWidth = 2;
  c.fillStyle = '#111'; ellipse(c, 36, -20, 3, 3.5); c.fill();
  c.strokeStyle = '#9aa5b1'; c.lineWidth = 4; c.beginPath(); c.moveTo(-44, -4); c.lineTo(-52, 8); c.stroke();
  c.restore();
}
function dibSol(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#ffb300'; c.lineWidth = 6; c.lineCap = 'round';
  for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineTo(Math.cos(a) * 48, Math.sin(a) * 48); c.stroke(); }
  c.fillStyle = '#ffd740'; ellipse(c, 0, 0, 30, 30); c.fill(); outline(c, 2.5);
  c.fillStyle = '#5a3a08'; ellipse(c, -10, -6, 3, 4); c.fill(); ellipse(c, 10, -6, 3, 4); c.fill();
  c.strokeStyle = '#5a3a08'; c.lineWidth = 3; c.beginPath(); c.arc(0, 4, 12, 0.3, Math.PI - 0.3); c.stroke();
  c.restore();
}
function dibLuna(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#fff3b0';
  c.beginPath(); c.arc(0, 0, 40, Math.PI * 0.35, Math.PI * 1.65); c.quadraticCurveTo(-6, 0, 13, 38); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#e8d77c'; ellipse(c, -20, -10, 6, 6); c.fill(); ellipse(c, -12, 16, 4, 4); c.fill();
  c.fillStyle = '#fff'; drawStar(c, 32, -30, 8, '#fff'); drawStar(c, 36, 20, 6, '#fff');
  c.restore();
}
function dibPera(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#9ccc65';
  c.beginPath(); c.moveTo(0, -36); c.bezierCurveTo(16, -36, 12, -6, 30, 12); c.bezierCurveTo(44, 30, 26, 46, 0, 46);
  c.bezierCurveTo(-26, 46, -44, 30, -30, 12); c.bezierCurveTo(-12, -6, -16, -36, 0, -36); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(c, -14, 16, 6, 12, 0.3); c.fill();
  c.strokeStyle = '#6d4c41'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -36); c.lineTo(4, -48); c.stroke();
  c.fillStyle = '#43a047'; ellipse(c, 14, -44, 11, 5, -0.4); c.fill(); outline(c, 1.5);
  c.restore();
}
function dibReloj(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#e53935'; ellipse(c, -26, -36, 11, 11); c.fill(); outline(c, 2); ellipse(c, 26, -36, 11, 11); c.fill(); outline(c, 2);
  c.fillStyle = '#e53935'; ellipse(c, 0, 4, 40, 40); c.fill(); outline(c, 2.5);
  c.fillStyle = '#fffdf5'; ellipse(c, 0, 4, 32, 32); c.fill(); outline(c, 1.5);
  c.fillStyle = '#3a2a1a';
  for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; ellipse(c, Math.cos(a) * 26, 4 + Math.sin(a) * 26, i % 3 ? 1.6 : 3, i % 3 ? 1.6 : 3); c.fill(); }
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -16); c.stroke();
  c.beginPath(); c.moveTo(0, 4); c.lineTo(14, 10); c.stroke();
  c.restore();
}
function dibLibro(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#1e63c7'; rr(c, -40, -34, 80, 70, 6); c.fill(); outline(c, 2.5);
  c.fillStyle = '#fffdf5'; c.fillRect(-36, 28, 74, 6);
  c.fillStyle = '#0d3f86'; c.fillRect(-40, -34, 12, 70);
  c.fillStyle = '#ffd740'; drawStar(c, 6, -2, 16, '#ffd740');
  c.restore();
}
function dibParaguas(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#5d4037'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 34); c.arc(-9, 34, 9, 0, Math.PI); c.stroke();
  var cols = ['#e53935', '#fdd835', '#1e88e5', '#43a047'];
  for (var i = 0; i < 4; i++) {
    c.fillStyle = cols[i];
    c.beginPath(); c.moveTo(0, -38);
    c.arc(0, -4, 46, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4); c.closePath(); c.fill();
  }
  c.beginPath(); c.arc(0, -4, 46, Math.PI, 0); c.closePath(); outline(c, 2.5);
  c.fillStyle = '#5d4037'; ellipse(c, 0, -42, 4, 4); c.fill();
  c.restore();
}
function dibCaracol(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#c5a880';
  c.beginPath(); c.moveTo(-46, 30); c.quadraticCurveTo(-10, 22, 30, 26); c.quadraticCurveTo(44, 20, 44, 0); c.quadraticCurveTo(50, -6, 52, 10);
  c.quadraticCurveTo(52, 36, 20, 36); c.lineTo(-46, 36); c.closePath(); c.fill(); outline(c, 2);
  c.strokeStyle = '#c5a880'; c.lineWidth = 3; c.beginPath(); c.moveTo(42, -2); c.lineTo(38, -22); c.moveTo(48, 0); c.lineTo(56, -18); c.stroke();
  c.fillStyle = '#111'; ellipse(c, 38, -24, 3, 3); c.fill(); ellipse(c, 56, -20, 3, 3); c.fill();
  c.fillStyle = '#e67e22'; ellipse(c, -6, -2, 32, 30); c.fill(); outline(c, 2.5);
  drawSwirl(c, -6, -2, 30, '#a04000');
  c.restore();
}
function dibArana(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -50); c.lineTo(0, -10); c.stroke();
  c.strokeStyle = '#2b2b2b'; c.lineWidth = 4; c.lineCap = 'round';
  for (var i = 0; i < 4; i++) for (var sd = -1; sd <= 1; sd += 2) {
    var yy = -6 + i * 7;
    c.beginPath(); c.moveTo(sd * 10, yy); c.lineTo(sd * 30, yy - 14 + i * 3); c.lineTo(sd * 42, yy + 8 + i * 6); c.stroke();
  }
  c.fillStyle = '#3d3d3d'; ellipse(c, 0, 10, 18, 20); c.fill(); outline(c, 2);
  ellipse(c, 0, -12, 12, 11); c.fill(); outline(c, 2);
  c.fillStyle = '#fff'; ellipse(c, -5, -13, 4, 5); c.fill(); ellipse(c, 5, -13, 4, 5); c.fill();
  c.fillStyle = '#111'; ellipse(c, -4, -12, 2, 2.5); c.fill(); ellipse(c, 6, -12, 2, 2.5); c.fill();
  c.restore();
}
function dibCoco(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#7b4a26'; ellipse(c, 0, 0, 38, 40); c.fill(); outline(c, 2.5);
  c.strokeStyle = 'rgba(40,20,5,0.45)'; c.lineWidth = 2;
  for (var i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-30 + i * 7, -26 + (i % 3) * 6); c.lineTo(-26 + i * 7, -14 + (i % 3) * 6); c.stroke(); }
  c.fillStyle = '#2b160a'; ellipse(c, -9, -16, 5, 6); c.fill(); ellipse(c, 9, -16, 5, 6); c.fill(); ellipse(c, 0, -4, 5, 6); c.fill();
  c.restore();
}
function dibMurcielago(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var f = Math.sin((t || 0) * 8) * 6;
  c.fillStyle = '#4a3b5c';
  for (var sd = -1; sd <= 1; sd += 2) {
    c.beginPath(); c.moveTo(sd * 8, -6); c.quadraticCurveTo(sd * 30, -30 - f, sd * 52, -18 - f);
    c.quadraticCurveTo(sd * 44, -4, sd * 46, 6); c.quadraticCurveTo(sd * 36, 0, sd * 32, 10);
    c.quadraticCurveTo(sd * 22, 4, sd * 18, 14); c.quadraticCurveTo(sd * 12, 6, sd * 6, 10); c.closePath(); c.fill(); outline(c, 2);
  }
  ellipse(c, 0, 2, 14, 18); c.fill(); outline(c, 2);
  c.beginPath(); c.moveTo(-10, -10); c.lineTo(-7, -26); c.lineTo(-2, -12); c.moveTo(10, -10); c.lineTo(7, -26); c.lineTo(2, -12); c.fill();
  c.fillStyle = '#ffeb3b'; ellipse(c, -5, -4, 3.5, 3.5); c.fill(); ellipse(c, 5, -4, 3.5, 3.5); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-4, 6); c.lineTo(-2, 11); c.lineTo(0, 6); c.moveTo(4, 6); c.lineTo(2, 11); c.lineTo(0, 6); c.fill();
  c.restore();
}

function dibManzana(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#e53935';
  c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(30, -46, 54, -10, 36, 22); c.bezierCurveTo(26, 44, 8, 44, 0, 38);
  c.bezierCurveTo(-8, 44, -26, 44, -36, 22); c.bezierCurveTo(-54, -10, -30, -46, 0, -26); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = 'rgba(255,255,255,0.4)'; ellipse(c, -18, -8, 6, 12, 0.3); c.fill();
  c.strokeStyle = '#6d4c41'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -26); c.lineTo(3, -42); c.stroke();
  c.fillStyle = '#43a047'; ellipse(c, 16, -40, 12, 6, -0.5); c.fill(); outline(c, 1.5);
  c.restore();
}
function dibZanahoria(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.5);
  c.fillStyle = '#ff8f00';
  c.beginPath(); c.moveTo(-16, -26); c.quadraticCurveTo(0, -32, 16, -26); c.lineTo(2, 46); c.quadraticCurveTo(0, 50, -2, 46); c.closePath(); c.fill(); outline(c, 2.5);
  c.strokeStyle = 'rgba(120,60,0,0.5)'; c.lineWidth = 2;
  for (var i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-10 + i * 2, -10 + i * 13); c.lineTo(-2 + i * 2, -8 + i * 13); c.stroke(); }
  c.fillStyle = '#43a047';
  for (var h = -1; h <= 1; h++) { ellipse(c, h * 9, -40, 6, 16, h * 0.4); c.fill(); outline(c, 1.5); }
  c.restore();
}
function dibGato(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var col = '#ffa726';
  c.strokeStyle = col; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(24, 30); c.quadraticCurveTo(52, 20, 44, -8 + Math.sin((t || 0) * 3) * 4); c.stroke();
  c.fillStyle = col; ellipse(c, 6, 22, 30, 22); c.fill(); outline(c, 2.5);
  c.beginPath(); c.moveTo(-34, -22); c.lineTo(-28, -48); c.lineTo(-12, -30); c.moveTo(4, -30); c.lineTo(18, -48); c.lineTo(20, -20); c.fill();
  ellipse(c, -8, -14, 26, 22); c.fill(); outline(c, 2.5);
  c.fillStyle = '#fff3e0'; ellipse(c, -8, -6, 14, 10); c.fill();
  c.fillStyle = '#2e7d32'; ellipse(c, -17, -18, 4, 5); c.fill(); ellipse(c, 1, -18, 4, 5); c.fill();
  c.fillStyle = '#111'; ellipse(c, -17, -18, 1.5, 4); c.fill(); ellipse(c, 1, -18, 1.5, 4); c.fill();
  c.fillStyle = '#e91e63'; ellipse(c, -8, -9, 3, 2); c.fill();
  c.strokeStyle = '#5d4037'; c.lineWidth = 1.5;
  for (var b = -1; b <= 1; b += 2) for (var k = 0; k < 2; k++) { c.beginPath(); c.moveTo(-8 + b * 6, -6 + k * 4); c.lineTo(-8 + b * 26, -10 + k * 8); c.stroke(); }
  c.restore();
}
function dibRana(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#4caf50';
  ellipse(c, -30, 30, 18, 9); c.fill(); outline(c, 2); ellipse(c, 30, 30, 18, 9); c.fill(); outline(c, 2);
  ellipse(c, 0, 10, 40, 28); c.fill(); outline(c, 2.5);
  ellipse(c, -18, -18, 14, 14); c.fill(); outline(c, 2); ellipse(c, 18, -18, 14, 14); c.fill(); outline(c, 2);
  c.fillStyle = '#fff'; ellipse(c, -18, -18, 9, 9); c.fill(); ellipse(c, 18, -18, 9, 9); c.fill();
  c.fillStyle = '#111'; ellipse(c, -17, -17, 4.5, 4.5); c.fill(); ellipse(c, 17, -17, 4.5, 4.5); c.fill();
  c.fillStyle = '#c5e1a5'; ellipse(c, 0, 18, 24, 14); c.fill();
  c.strokeStyle = '#1b5e20'; c.lineWidth = 3; c.beginPath(); c.arc(0, 2, 18, 0.25, Math.PI - 0.25); c.stroke();
  c.restore();
}
function dibMariposa(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var f = 0.75 + 0.25 * Math.cos((t || 0) * 6);
  for (var sd = -1; sd <= 1; sd += 2) {
    c.save(); c.scale(sd * f, 1);
    c.fillStyle = '#ab47bc'; ellipse(c, 22, -14, 24, 22, -0.4); c.fill(); outline(c, 2);
    c.fillStyle = '#ffca28'; ellipse(c, 20, 20, 16, 14, 0.4); c.fill(); outline(c, 2);
    c.fillStyle = '#fff'; ellipse(c, 26, -16, 7, 7); c.fill();
    c.restore();
  }
  c.fillStyle = '#4e342e'; ellipse(c, 0, 4, 5, 26); c.fill();
  c.strokeStyle = '#4e342e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -20); c.quadraticCurveTo(-10, -36, -16, -38); c.moveTo(2, -20); c.quadraticCurveTo(10, -36, 16, -38); c.stroke();
  c.restore();
}
function dibTortuga(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#8bc34a';
  ellipse(c, 44, 6, 14, 11); c.fill(); outline(c, 2);
  for (var p = 0; p < 2; p++) { rr(c, -30 + p * 40, 12, 16, 18, 6); c.fill(); outline(c, 2); }
  c.fillStyle = '#111'; ellipse(c, 49, 2, 2.5, 2.5); c.fill();
  c.fillStyle = '#6d4c41';
  c.beginPath(); c.moveTo(-44, 18); c.bezierCurveTo(-44, -40, 36, -40, 36, 18); c.closePath(); c.fill(); outline(c, 2.5);
  c.strokeStyle = '#a1887f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-20, 16); c.lineTo(-14, -8); c.lineTo(6, -8); c.lineTo(12, 16); c.moveTo(-14, -8); c.lineTo(-4, -24); c.lineTo(6, -8); c.stroke();
  c.restore();
}
function dibNube(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#42a5f5'; c.lineWidth = 4; c.lineCap = 'round';
  for (var g = 0; g < 4; g++) { c.beginPath(); c.moveTo(-24 + g * 16, 22); c.lineTo(-30 + g * 16, 40); c.stroke(); }
  c.fillStyle = '#eceff1';
  ellipse(c, -22, 4, 22, 18); c.fill(); ellipse(c, 2, -10, 26, 24); c.fill(); ellipse(c, 26, 4, 22, 18); c.fill();
  c.fillRect(-22, 4, 48, 18);
  c.beginPath(); c.arc(-22, 4, 22, Math.PI * 0.5, Math.PI * 1.5); c.arc(2, -10, 26, Math.PI * 1.1, Math.PI * 1.9); c.arc(26, 4, 22, Math.PI * 1.5, Math.PI * 0.5); c.closePath(); outline(c, 2.5);
  c.restore();
}
function dibFlor(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#388e3c'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 46); c.stroke();
  c.fillStyle = '#4caf50'; ellipse(c, 12, 30, 12, 5, -0.5); c.fill();
  c.fillStyle = '#ec407a';
  for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; ellipse(c, Math.cos(a) * 18, -10 + Math.sin(a) * 18, 13, 13); c.fill(); outline(c, 1.5); }
  c.fillStyle = '#ffd54f'; ellipse(c, 0, -10, 12, 12); c.fill(); outline(c, 2);
  c.restore();
}
function dibAbeja(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var f = Math.sin((t || 0) * 30) * 4;
  c.fillStyle = 'rgba(220,240,255,0.85)'; ellipse(c, -6, -22 - f, 14, 20, -0.4); c.fill(); outline(c, 1.5); ellipse(c, 10, -22 - f, 14, 20, 0.4); c.fill(); outline(c, 1.5);
  c.fillStyle = '#ffca28'; ellipse(c, 0, 4, 34, 22); c.fill(); outline(c, 2.5);
  c.save(); ellipse(c, 0, 4, 34, 22); c.clip(); c.fillStyle = '#3e2723'; c.fillRect(-14, -20, 9, 50); c.fillRect(4, -20, 9, 50); c.restore();
  c.fillStyle = '#3e2723'; c.beginPath(); c.moveTo(-34, 4); c.lineTo(-46, 8); c.lineTo(-33, 10); c.fill();
  c.fillStyle = '#ffca28'; ellipse(c, 34, 0, 13, 13); c.fill(); outline(c, 2);
  c.fillStyle = '#111'; ellipse(c, 38, -3, 3, 3.5); c.fill();
  c.restore();
}
function dibSerpiente(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineCap = 'round';
  c.strokeStyle = OUT; c.lineWidth = 17;
  c.beginPath(); c.moveTo(-46, 30); c.bezierCurveTo(-20, 50, -10, 0, 10, 20); c.bezierCurveTo(30, 40, 40, 10, 30, -14); c.stroke();
  c.strokeStyle = '#7cb342'; c.lineWidth = 12; c.stroke();
  c.strokeStyle = '#fdd835'; c.lineWidth = 3; c.setLineDash && c.setLineDash([6, 10]); c.stroke(); c.setLineDash && c.setLineDash([]);
  c.fillStyle = '#7cb342'; ellipse(c, 30, -22, 15, 12); c.fill(); outline(c, 2.5);
  c.fillStyle = '#111'; ellipse(c, 25, -26, 2.5, 3); c.fill(); ellipse(c, 36, -26, 2.5, 3); c.fill();
  c.strokeStyle = '#e53935'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(30, -10); c.lineTo(30, 0); c.lineTo(26, 5); c.moveTo(30, 0); c.lineTo(34, 5); c.stroke();
  c.restore();
}
function dibPina(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#43a047';
  for (var h = -2; h <= 2; h++) { c.beginPath(); c.moveTo(h * 5, -20); c.lineTo(h * 12, -50 + Math.abs(h) * 6); c.lineTo(h * 5 + 6, -20); c.fill(); outline(c, 1.5); }
  c.fillStyle = '#f9a825'; ellipse(c, 0, 12, 26, 36); c.fill(); outline(c, 2.5);
  c.save(); ellipse(c, 0, 12, 26, 36); c.clip();
  c.strokeStyle = '#a66b00'; c.lineWidth = 2.5;
  for (var d = -5; d <= 5; d++) { c.beginPath(); c.moveTo(-30, -24 + d * 14); c.lineTo(30, 6 + d * 14); c.stroke(); c.beginPath(); c.moveTo(30, -24 + d * 14); c.lineTo(-30, 6 + d * 14); c.stroke(); }
  c.restore();
  c.restore();
}
function dibBalon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#fff'; ellipse(c, 0, 0, 40, 40); c.fill(); outline(c, 2.5);
  c.fillStyle = '#222';
  function pent(px, py, r) { c.beginPath(); for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + i * 2 * Math.PI / 5; c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } c.closePath(); c.fill(); }
  pent(0, 0, 12);
  c.save(); ellipse(c, 0, 0, 40, 40); c.clip();
  for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / 5; pent(Math.cos(a) * 34, Math.sin(a) * 34, 11); }
  c.restore();
  c.restore();
}
function dibSandia(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.beginPath(); c.moveTo(-48, -12); c.arc(0, -12, 48, 0, Math.PI); c.closePath();
  c.fillStyle = '#2e7d32'; c.fill(); outline(c, 2.5);
  c.beginPath(); c.moveTo(-42, -12); c.arc(0, -12, 42, 0, Math.PI); c.closePath(); c.fillStyle = '#f1f8e9'; c.fill();
  c.beginPath(); c.moveTo(-38, -12); c.arc(0, -12, 38, 0, Math.PI); c.closePath(); c.fillStyle = '#ef5350'; c.fill();
  c.fillStyle = '#212121';
  var pip = [[-20, 0], [0, 6], [20, 0], [-10, 16], [10, 16], [0, -4]];
  for (var i = 0; i < pip.length; i++) { ellipse(c, pip[i][0], pip[i][1], 2.5, 4); c.fill(); }
  c.restore();
}
function dibCebolla(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#ce93d8';
  c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(8, -24, 40, -14, 38, 12); c.bezierCurveTo(36, 36, 16, 42, 0, 42);
  c.bezierCurveTo(-16, 42, -36, 36, -38, 12); c.bezierCurveTo(-40, -14, -8, -24, 0, -42); c.closePath(); c.fill(); outline(c, 2.5);
  c.strokeStyle = 'rgba(106,27,154,0.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(-20, 0, -6, 40); c.moveTo(0, -36); c.quadraticCurveTo(20, 0, 6, 40); c.stroke();
  c.strokeStyle = '#8d6e63'; c.lineWidth = 2; for (var r = -2; r <= 2; r++) { c.beginPath(); c.moveTo(r * 4, 42); c.lineTo(r * 6, 50); c.stroke(); }
  c.restore();
}
function dibSilla(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#a1662f';
  rr(c, -30, -48, 8, 96, 3); c.fill(); outline(c, 2); rr(c, 22, -48, 8, 96, 3); c.fill(); outline(c, 2);
  c.fillStyle = '#c58a4a'; rr(c, -30, -46, 60, 12, 4); c.fill(); outline(c, 2);
  rr(c, -30, -26, 60, 8, 3); c.fill(); outline(c, 2);
  c.fillStyle = '#d7a063'; rr(c, -36, 2, 72, 14, 5); c.fill(); outline(c, 2.5);
  c.fillStyle = '#a1662f'; rr(c, -34, 16, 8, 32, 3); c.fill(); outline(c, 2); rr(c, 26, 16, 8, 32, 3); c.fill(); outline(c, 2);
  c.restore();
}
function dibCampana(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#fbc02d';
  c.beginPath(); c.moveTo(-6, -36); c.bezierCurveTo(-30, -34, -26, 10, -40, 26); c.lineTo(40, 26); c.bezierCurveTo(26, 10, 30, -34, 6, -36); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#f9a825'; rr(c, -44, 22, 88, 10, 5); c.fill(); outline(c, 2);
  c.fillStyle = '#6d4c41'; ellipse(c, 0, 38, 8, 8); c.fill(); outline(c, 2);
  c.strokeStyle = '#6d4c41'; c.lineWidth = 4; c.beginPath(); c.arc(0, -40, 7, Math.PI, 0); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(c, -12, -6, 4, 14, 0.2); c.fill();
  c.restore();
}

var DIBUJOS = {
  elefante: { n: 'el elefante', d: dibElefante },
  sol: { n: 'el sol', d: dibSol },
  platano: { n: 'el plátano', d: function (c, x, y, s) { drawBanana(c, x - 8 * s, y + 6 * s, 60 * s); } },
  pez: { n: 'el pez', d: function (c, x, y, s, t) { drawFish(c, x + 6 * s, y, 1, 1.7 * s, '#ff9f1c', t); } },
  cangrejo: { n: 'el cangrejo', d: function (c, x, y, s, t) { drawCrab(c, x, y + 30 * s, 1.2 * s, false, t); } },
  muneco: { n: 'el muñeco de nieve', d: function (c, x, y, s, t) { drawSnowman(c, x, y + 46 * s, 1.45 * s, t); } },
  calabaza: { n: 'la calabaza', d: function (c, x, y, s) { drawPumpkin(c, x, y + 30 * s, 1.85 * s, true); } },
  loro: { n: 'el loro', d: function (c, x, y, s, t) { drawManolo(c, x + 4 * s, y + 44 * s, 0.56 * s, t); } },
  perro: { n: 'el perro', d: function (c, x, y, s, t) { drawPuppy(c, x - 6 * s, y + 42 * s, 1.6 * s, { t: t, noShadow: true }); } },
  estrella: { n: 'la estrella', d: function (c, x, y, s) { drawStar(c, x, y + 4 * s, 46 * s, '#ffd23f'); outline(c, 2.5); } },
  trex: { n: 'el T-Rex', d: function (c, x, y, s, t) { drawTRex(c, x - 2 * s, y + 40 * s, 0.26 * s, t, { run: false }); } },
  pinguino: { n: 'el pingüino', d: function (c, x, y, s, t) { drawPenguin(c, x, y + 44 * s, 1.75 * s, t); } },
  pera: { n: 'la pera', d: dibPera },
  reloj: { n: 'el reloj', d: dibReloj },
  libro: { n: 'el libro', d: dibLibro },
  paraguas: { n: 'el paraguas', d: dibParaguas },
  caracol: { n: 'el caracol', d: dibCaracol },
  arana: { n: 'la araña', d: dibArana },
  huevo: { n: 'el huevo', d: function (c, x, y, s) { drawEgg(c, x, y, 40 * s); } },
  luna: { n: 'la luna', d: dibLuna },
  coco: { n: 'el coco', d: dibCoco },
  murcielago: { n: 'el murciélago', d: dibMurcielago },
  regalo: { n: 'el regalo', d: function (c, x, y, s) { drawGift(c, x, y + 46 * s, 2.5 * s, '#e53935', '#ffd23f'); } },
  medusa: { n: 'la medusa', d: function (c, x, y, s, t) { drawJelly(c, x, y - 14 * s, 1.25 * s, t, '#f78fb3'); } },
  gema: { n: 'el huevo de chocolate', d: function (c, x, y, s) { drawGem(c, x, y, 40 * s, '#2ee6c9'); } },
  hueso: { n: 'el hueso', d: function (c, x, y, s) { drawBone(c, x, y, 40 * s); } },
  manzana: { n: 'la manzana', d: dibManzana },
  zanahoria: { n: 'la zanahoria', d: dibZanahoria },
  gato: { n: 'el gato', d: dibGato },
  rana: { n: 'la rana', d: dibRana },
  mariposa: { n: 'la mariposa', d: dibMariposa },
  tortuga: { n: 'la tortuga', d: dibTortuga },
  nube: { n: 'la nube', d: dibNube },
  flor: { n: 'la flor', d: dibFlor },
  abeja: { n: 'la abeja', d: dibAbeja },
  serpiente: { n: 'la serpiente', d: dibSerpiente },
  pina: { n: 'la piña', d: dibPina },
  balon: { n: 'el balón', d: dibBalon },
  sandia: { n: 'la sandía', d: dibSandia },
  cebolla: { n: 'la cebolla', d: dibCebolla },
  silla: { n: 'la silla', d: dibSilla },
  campana: { n: 'la campana', d: dibCampana }
};
function dibujar(c, k, x, y, s, t) { c.save(); DIBUJOS[k].d(c, x, y, s, t || 0); c.restore(); }
function nombreDib(k) { var n = DIBUJOS[k].n; n = n.substring(n.indexOf(' ') + 1); return n.charAt(0).toUpperCase() + n.substring(1); }

/* =====================================================================
   LOS TRES COCOS
   ===================================================================== */
function TrileroGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.n = [3, 3, 3, 4][L]; this.cambios = [3, 7, 9, 12][L]; this.dur = [0.95, 0.6, 0.44, 0.32][L];
  this.target = [2, 3, 3, 4][L]; this.periodo = [1.7, 1.4, 1.2, 1.1][L];
  this.sel = new Selector();
  this.reset();
}
miniDefine(TrileroGame, {
  titulo: 'Los tres cocos',
  intro: ['Manolo esconde el huevo de oro debajo de un coco y luego los mezcla.',
    '¡No le quites el ojo de encima! Cuando paren, elige el coco donde está el huevo de oro.'],
  falloT: '¡Se escapó el huevo de oro!', falloM: function (g) { return g.why || 'El huevo de oro estaba en otro coco.'; },
  finT: '¡Qué buena vista!', finM: function (g) { return 'Has encontrado el huevo de oro ' + g.ok + ' veces y ganas ' + g.ok + (g.ok === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
enigmaMix(TrileroGame);
TrileroGame.frases = ['¡Mira bien dónde escondo el huevo de oro!', '¿Dónde está el huevo de oro?', '¡Allá vamos!'];
TrileroGame.prototype.reset = function () {
  this.ok = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false;
  this.cocos = []; for (var i = 0; i < this.n; i++) this.cocos.push({ slot: i, lift: 0, up: false });
  this.conGema = 0; this.mov = null;
};
TrileroGame.prototype.start = function () { this.ronda(); };
TrileroGame.prototype.slotX = function (i) { var sep = this.n === 4 ? 240 : 270; return 640 + (i - (this.n - 1) / 2) * sep; };
TrileroGame.prototype.ronda = function () {
  for (var i = 0; i < this.n; i++) { this.cocos[i].up = false; this.cocos[i].slot = i; }
  this.conGema = randInt(0, this.n - 1);
  this.cocos[this.conGema].up = true;
  this.fase = 'mostrar'; this.sel.on = false; this.mov = null;
  enigmaDecir(this, '¡Mira bien dónde escondo el huevo de oro!');
  this.despues(2.6, function () {
    this.cocos[this.conGema].up = false;
    this.despues(0.8, function () { this.fase = 'mezclar'; this.quedan = this.cambios; this.nuevoCambio(); enigmaDecir(this, '¡Allá vamos!'); });
  });
};
TrileroGame.prototype.nuevoCambio = function () {
  var a = randInt(0, this.n - 1), b = randInt(0, this.n - 2);
  if (b >= a) b++;
  this.mov = { a: a, b: b, k: 0 };
  Sound.swish();
};
TrileroGame.prototype.step = function (dt) {
  if (this.fase !== 'mezclar' || !this.mov) return;
  this.mov.k += dt / this.dur;
  if (this.mov.k >= 1) {
    for (var i = 0; i < this.n; i++) {
      var co = this.cocos[i];
      if (co.slot === this.mov.a) co.slot = this.mov.b; else if (co.slot === this.mov.b) co.slot = this.mov.a;
    }
    this.quedan--;
    if (this.quedan > 0) this.nuevoCambio();
    else {
      this.mov = null; this.fase = 'elegir';
      this.sel.empezar(this.n, this.periodo);
      enigmaDecir(this, '¿Dónde está el huevo de oro?');
    }
  }
};
TrileroGame.prototype.anim2 = function (dt) {
  for (var i = 0; i < this.n; i++) { var co = this.cocos[i]; co.lift = clamp(co.lift + (co.up ? dt : -dt) * 4, 0, 1); }
};
TrileroGame.prototype.opciones = function () {
  var r = [];
  for (var i = 0; i < this.n; i++) r.push({ x: this.slotX(i) - 105, y: 330, w: 210, h: 250 });
  return r;
};
TrileroGame.prototype.cocoEn = function (slot) { for (var i = 0; i < this.n; i++) if (this.cocos[i].slot === slot) return i; return 0; };
TrileroGame.prototype.elegir = function (slot) {
  if (this.fase !== 'elegir') return;
  this.fase = 'revelar'; this.sel.on = false;
  var i = this.cocoEn(slot);
  this.cocos[i].up = true;
  if (i === this.conGema) {
    this.acierto();
    this.despues(2, this.siguiente);
  } else {
    var self = this;
    this.error('El huevo de oro estaba en otro coco.');
    setTimeout(function () { self.cocos[self.conGema].up = true; }, 700);
  }
};
function drawCocoMitad(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 0, 4, 84, 14); c.fill();
  c.beginPath(); c.moveTo(-80, 0); c.bezierCurveTo(-80, -120, 80, -120, 80, 0); c.closePath();
  var g = c.createLinearGradient(-80, -100, 80, 0); g.addColorStop(0, '#9a6136'); g.addColorStop(1, '#5d3418');
  c.fillStyle = g; c.fill(); outline(c, 3);
  c.strokeStyle = 'rgba(30,15,5,0.4)'; c.lineWidth = 2.5;
  for (var i = 0; i < 14; i++) { var px = -60 + i * 9, py = -30 - Math.sin((i / 13) * Math.PI) * 50; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 5, py + 16); c.stroke(); }
  c.fillStyle = '#2b160a'; ellipse(c, -14, -66, 7, 8); c.fill(); ellipse(c, 14, -66, 7, 8); c.fill(); ellipse(c, 0, -52, 7, 8); c.fill();
  c.fillStyle = '#fff6e0'; c.fillRect(-80, -6, 160, 7);
  c.restore();
}
TrileroGame.prototype.world = function (c) {
  fondoEnigma(c, this.t, 'rgba(30,10,40,0.25)');
  drawWood(c, 120, 560, 1040, 120, 20);
  drawManolo(c, 1200, 575, 1.2, this.t, { talk: this.vozOk && Voz.hablando(), facing: 1, flap: this.fase === 'mezclar' });
  var orden = [];
  for (var i = 0; i < this.n; i++) orden.push(i);
  var m = this.mov, self = this;
  /* el que pasa por detrás se dibuja primero */
  if (m) orden.sort(function (a, b) { return (self.cocos[a].slot === m.b ? 0 : 1) - (self.cocos[b].slot === m.b ? 0 : 1); });
  var base = 580;
  /* huevo de oro */
  var cg = this.cocos[this.conGema], gx = this.slotX(cg.slot);
  if (cg.lift > 0.05 || this.fase === 'revelar' || this.fase === 'error') drawHuevoOro(c, gx, base - 40, 30, this.t);
  for (var q = 0; q < orden.length; q++) {
    var co = this.cocos[orden[q]], x = this.slotX(co.slot), y = base;
    if (m && (co.slot === m.a || co.slot === m.b)) {
      var e = 0.5 - 0.5 * Math.cos(Math.PI * clamp(m.k, 0, 1)), dest = co.slot === m.a ? m.b : m.a;
      x = lerp(this.slotX(co.slot), this.slotX(dest), e);
      y = base + (co.slot === m.a ? -1 : 0.4) * Math.sin(Math.PI * e) * 70;
    }
    drawCocoMitad(c, x, y - co.lift * 150, 1);
  }
  if (this.fase === 'elegir') drawCursor(c, this.opciones()[this.sel.i], this.t);
  if (this.msg && this.fase !== 'mezclar') drawSubtitulo(c, this.msg, 120);
};

/* =====================================================================
   LAS ADIVINANZAS DE MANOLO
   ===================================================================== */
var ADIVINANZAS = [
  { t: 'Tengo una trompa muy larga, unas orejas enormes y soy grande y gris. ¿Quién soy?', r: 'elefante', f: 0 },
  { t: 'Salgo por el día, me escondo por la noche, y doy luz y calor. ¿Quién soy?', r: 'sol', f: 0 },
  { t: 'Soy amarillo, tengo forma de luna y a los monos les encanto. ¿Qué soy?', r: 'platano', f: 0 },
  { t: 'Vivo en el agua, tengo aletas y escamas, y nado sin parar. ¿Quién soy?', r: 'pez', f: 0 },
  { t: 'Camino de lado, tengo dos pinzas y vivo en la playa. ¿Quién soy?', r: 'cangrejo', f: 0 },
  { t: 'Soy blanco y frío, tengo nariz de zanahoria y con el sol me derrito. ¿Quién soy?', r: 'muneco', f: 0 },
  { t: 'Soy redonda y naranja, y en Halloween me ponen una cara. ¿Qué soy?', r: 'calabaza', f: 0 },
  { t: 'Tengo plumas de colores, sé hablar y repito todo lo que dices. ¿Quién soy?', r: 'loro', f: 0 },
  { t: 'Ladro, muevo la cola y me encanta jugar con los niños. ¿Quién soy?', r: 'perro', f: 0 },
  { t: 'Brillo de noche en el cielo y tengo cinco puntas. ¿Qué soy?', r: 'estrella', f: 0 },
  { t: 'Soy un dinosaurio enorme, con los brazos cortitos y unos dientes muy grandes. ¿Quién soy?', r: 'trex', f: 0 },
  { t: 'Soy un pájaro blanco y negro: no sé volar, pero nado muy bien entre el hielo. ¿Quién soy?', r: 'pinguino', f: 0 },
  { t: 'Soy una caja con un lazo, y en tu cumpleaños te pongo muy contento. ¿Qué soy?', r: 'regalo', f: 0 },
  { t: 'Oro parece, plata no es. ¿Qué es?', r: 'platano', f: 1 },
  { t: 'Blanca por dentro, verde por fuera; si quieres que te lo diga, espera.', r: 'pera', f: 1 },
  { t: 'Tiene agujas y no sabe coser; tiene números y no sabe leer.', r: 'reloj', f: 1 },
  { t: 'Tiene hojas y no es árbol; tiene lomo y no es caballo.', r: 'libro', f: 1 },
  { t: 'Me abro cuando llueve y me cierro cuando sale el sol.', r: 'paraguas', f: 1 },
  { t: 'Lleva su casa a cuestas, camina sin tener patas y deja un rastro de plata.', r: 'caracol', f: 1 },
  { t: 'En lo alto vive, en lo alto mora, en lo alto teje la tejedora.', r: 'arana', f: 1 },
  { t: 'Una cajita blanca como la cal: todos la saben abrir, nadie la sabe cerrar.', r: 'huevo', f: 1 },
  { t: 'Salgo de noche, redonda como un queso; unas veces estoy entera y otras, a medias.', r: 'luna', f: 1 },
  { t: 'Tiene ojos y no ve, tiene agua y no la bebe, tiene carne y no la come.', r: 'coco', f: 1 },
  { t: 'Vuelo de noche, duermo de día, y nunca verás plumas en el ala mía.', r: 'murcielago', f: 1 },
  /* más fáciles */
  { t: 'Soy roja y redonda, crezco en un árbol y a Blancanieves le sentó fatal comerme. ¿Qué soy?', r: 'manzana', f: 0 },
  { t: 'Soy naranja y alargada, crezco debajo de la tierra y a los conejos les encanto. ¿Qué soy?', r: 'zanahoria', f: 0 },
  { t: 'Digo miau, tengo bigotes y me encanta dormir al sol. ¿Quién soy?', r: 'gato', f: 0 },
  { t: 'Soy verde, salto muy alto y vivo en la charca diciendo croac. ¿Quién soy?', r: 'rana', f: 0 },
  { t: 'Antes era una oruga y ahora tengo alas de colores. ¿Quién soy?', r: 'mariposa', f: 0 },
  { t: 'Camino muy despacito y llevo mi casa en la espalda: un caparazón muy duro. ¿Quién soy?', r: 'tortuga', f: 0 },
  { t: 'Floto en el cielo, soy blanca o gris, y cuando lloro, cae la lluvia. ¿Qué soy?', r: 'nube', f: 0 },
  { t: 'Tengo pétalos de colores, huelo muy bien y crezco en el jardín. ¿Qué soy?', r: 'flor', f: 0 },
  { t: 'Hago bzzz, vuelo de flor en flor y fabrico miel. ¿Quién soy?', r: 'abeja', f: 0 },
  { t: 'No tengo patas, soy muy larga y hago sssss. ¿Quién soy?', r: 'serpiente', f: 0 },
  { t: 'Vivo en el mar, soy blandita y transparente y, si me tocas, ¡pico! ¿Quién soy?', r: 'medusa', f: 0 },
  { t: 'A los perros les encanto: soy blanco y duro, y me esconden enterrado en el jardín. ¿Qué soy?', r: 'hueso', f: 0 },
  { t: 'Por fuera llevo papel de colores y por dentro soy de chocolate. ¿Qué soy?', r: 'gema', f: 0 },
  { t: 'Hago tic tac, tic tac, y te digo la hora. ¿Qué soy?', r: 'reloj', f: 0 },
  { t: 'Tengo páginas llenas de cuentos y de dibujos. ¿Qué soy?', r: 'libro', f: 0 },
  { t: 'Las gallinas me ponen y de mí sale un pollito. ¿Qué soy?', r: 'huevo', f: 0 },
  { t: 'Tengo ocho patas y tejo telarañas. ¿Quién soy?', r: 'arana', f: 0 },
  { t: 'Duermo colgado boca abajo y salgo a volar por la noche. ¿Quién soy?', r: 'murcielago', f: 0 },
  { t: 'Salgo por la noche, cuando el sol se va a dormir. ¿Quién soy?', r: 'luna', f: 0 },
  { t: 'Soy redondo, salto y bota que bota, y con los pies me dan patadas. ¿Qué soy?', r: 'balon', f: 0 },
  { t: 'Por fuera soy verde y por dentro roja, con pepitas negras, y en verano estoy fresquita. ¿Qué soy?', r: 'sandia', f: 0 },
  { t: 'Tengo cuatro patas, pero no ando, y en mí te sientas para comer. ¿Qué soy?', r: 'silla', f: 0 },
  { t: 'Hago din don, din don, y estoy colgada en lo alto de la torre. ¿Qué soy?', r: 'campana', f: 0 },
  { t: 'Me abro si llueve para que no te mojes. ¿Qué soy?', r: 'paraguas', f: 0 },
  { t: 'Soy un animal que dice guau guau y mueve la cola cuando está contento. ¿Quién soy?', r: 'perro', f: 0 },
  { t: 'Llevo mi casita a cuestas y saco los cuernos cuando llueve. ¿Quién soy?', r: 'caracol', f: 0 },
  /* más difíciles */
  { t: 'Tengo corona y no soy rey; tengo escamas y no soy pez.', r: 'pina', f: 1 },
  { t: 'En el campo me crié, atada con verdes lazos; y aquel que llora por mí me está partiendo en pedazos.', r: 'cebolla', f: 1 },
  { t: 'Verde por fuera, roja por dentro, y con bailarines negros en el centro.', r: 'sandia', f: 1 },
  { t: 'Tengo cuatro patas y no puedo andar; tengo respaldo y no me puedo acostar.', r: 'silla', f: 1 },
  { t: 'Una vieja con un diente que llama a toda la gente.', r: 'campana', f: 1 },
  { t: 'Tiene alas y no es pájaro; vuela de flor en flor y es la más hermosa del jardín.', r: 'mariposa', f: 1 },
  { t: 'Mi madre es tartamuda, mi padre es buen cantor; tengo blanco mi vestido y amarillo el corazón.', r: 'huevo', f: 1 },
  { t: 'Salta y salta por la charca, y si una princesa le da un beso, quizá se convierta en príncipe.', r: 'rana', f: 1 },
  { t: 'Anda muy despacio, lleva escudo y no es soldado, y vive más años que nadie.', r: 'tortuga', f: 1 },
  { t: 'Soy de muchos colores, nazco en primavera y las abejas me visitan sin parar.', r: 'flor', f: 1 },
  { t: 'Agua soy, en el cielo vivo; cuando me pongo triste, lloro sobre vosotros.', r: 'nube', f: 1 },
  { t: 'Vuela, vuela, zumba, zumba; con las flores hace un dulce que te untas en el pan.', r: 'abeja', f: 1 },
  { t: 'Tengo bigotes y no soy señor; ando de puntillas y cazo ratones.', r: 'gato', f: 1 },
  { t: 'Me patean y no me quejo; cuando entro en la portería, todos gritan de alegría.', r: 'balon', f: 1 },
  { t: 'Soy redonda y brillante, y cuando me muerdes haces crac; dicen que, si comes una al día, no vas al médico.', r: 'manzana', f: 1 },
  { t: 'Me arrastro sin tener patas, cambio de piel como de vestido y saco la lengua sin ser maleducada.', r: 'serpiente', f: 1 },
  { t: 'Por fuera soy naranja, por dentro también; los conejos me adoran y dicen que ayudo a ver bien.', r: 'zanahoria', f: 1 },
  { t: 'Era el rey de los dinosaurios: de dientes afilados y brazos cortitos, vivió hace millones de años.', r: 'trex', f: 1 },
  { t: 'Viste de frac, no va a ninguna fiesta, y vive donde hace mucho, mucho frío.', r: 'pinguino', f: 1 },
  { t: 'Tengo trompa y no soy músico; tengo colmillos y no soy vampiro.', r: 'elefante', f: 1 },
  /* más, para que no se repitan tanto */
  { t: 'Soy duro y marrón por fuera, blanco por dentro, tengo agua para beber y caigo de las palmeras. ¿Qué soy?', r: 'coco', f: 0 },
  { t: 'Soy una fruta verde o amarilla, con forma de gota grande, y muy jugosa. ¿Qué soy?', r: 'pera', f: 0 },
  { t: 'Soy una fruta con corona de hojas y la piel llena de pinchitos. ¿Qué soy?', r: 'pina', f: 0 },
  { t: 'Cuando me cortan en la cocina, ¡te hago llorar! ¿Qué soy?', r: 'cebolla', f: 0 },
  { t: 'Soy un pájaro de muchos colores, como Manolo, y me encanta hablar. ¿Quién soy?', r: 'loro', f: 0 },
  { t: 'Me tienes que pelar antes de comerme, soy alargado y amarillo. ¿Qué soy?', r: 'platano', f: 0 },
  { t: 'Puedo ser roja, verde o amarilla, y hago crac cuando me muerdes. ¿Qué soy?', r: 'manzana', f: 0 },
  { t: 'Si me sacas del agua no puedo respirar, y dentro del agua hago burbujas. ¿Quién soy?', r: 'pez', f: 0 },
  { t: 'Por la mañana salgo, te despierto con mi luz y por la tarde me escondo. ¿Quién soy?', r: 'sol', f: 0 },
  { t: 'Por la noche estoy en el cielo con mis amigas y brillo, brillo, brillo. ¿Qué soy?', r: 'estrella', f: 0 },
  { t: 'Me dan en Navidad y en los cumpleaños, y dentro tengo una sorpresa. ¿Qué soy?', r: 'regalo', f: 0 },
  { t: 'Soy un dinosaurio que hace ¡grrroar!, muy grande y con los dientes afilados. ¿Quién soy?', r: 'trex', f: 0 },
  { t: 'Por fuera soy blanco o marrón, por dentro tengo la yema amarilla, y las gallinas me ponen en el nido. ¿Qué soy?', r: 'huevo', f: 0 },
  { t: 'Soy redondo, amarillo y muy caliente; si me miras, te deslumbro, y cuando me voy, se hace de noche.', r: 'sol', f: 1 },
  { t: 'En el cielo soy chiquita y brillo como una lucecita; de día me escondo y de noche me asomo.', r: 'estrella', f: 1 },
  { t: 'Tengo escamas y no soy dragón; vivo en el agua y no me ahogo, y si me sacas, me muero.', r: 'pez', f: 1 },
  { t: 'Llevo dos tenazas y no soy herrero; camino de lado y vivo en la arena.', r: 'cangrejo', f: 1 },
  { t: 'En invierno me hacen con bolas blancas; en primavera lloro hasta desaparecer.', r: 'muneco', f: 1 },
  { t: 'Grande, gorda y anaranjada; una noche de otoño me iluminan por dentro.', r: 'calabaza', f: 1 },
  { t: 'Visto de rojo, verde y amarillo, y hablo sin haber ido nunca al colegio.', r: 'loro', f: 1 },
  { t: 'Dicen que soy el mejor amigo de las personas: no hablo, pero con la cola te digo que te quiero.', r: 'perro', f: 1 },
  { t: 'Me envuelven con papel y me cierran con un lazo; quien me abre sonríe, y quien me da, también.', r: 'regalo', f: 1 },
  { t: 'Parezco un paraguas transparente que flota en el mar, pero mejor no me toques.', r: 'medusa', f: 1 },
  { t: 'Estoy dentro de ti y no me ves; sin mí no podrías estar de pie, y a los perros les encanto.', r: 'hueso', f: 1 },
  { t: 'Por fuera papel brillante, por dentro chocolate; en Pascua me esconden y todos me buscan.', r: 'gema', f: 1 },
  { t: 'Tengo cara y no tengo boca; tengo manos y no tengo dedos, y nunca me paro.', r: 'reloj', f: 1 },
  { t: 'Hilo y más hilo, y no soy costurera; hago mi casa en un rincón y espero a las moscas.', r: 'arana', f: 1 },
  { t: 'Algodón en el cielo que el viento pasea; si se pone oscura, mejor coge el paraguas.', r: 'nube', f: 1 },
  /* pistas menos directas (f: 2): hay que pensar un poco */
  { t: 'Cuando tengo sed, uso la nariz como si fuera una manguera, y aunque peso muchísimo, ando sin hacer ruido. ¿Quién soy?', r: 'elefante', f: 2 },
  { t: 'Nadie me puede mirar a la cara, y cuando me voy, todo el mundo se pone el pijama. ¿Quién soy?', r: 'sol', f: 2 },
  { t: 'Pinto el cielo de naranja cuando me voy, y sin mí las plantas no podrían crecer. ¿Quién soy?', r: 'sol', f: 2 },
  { t: 'Crezco en racimos, colgando de una planta enorme, y los monos me pelan con mucho cuidado. ¿Qué soy?', r: 'platano', f: 2 },
  { t: 'Llevo un abrigo que me quitas antes de comerme, y si lo tiras al suelo, alguien puede resbalar. ¿Qué soy?', r: 'platano', f: 2 },
  { t: 'Vivo en una casa de cristal llena de agua, y aunque abro y cierro la boca, nunca digo nada. ¿Quién soy?', r: 'pez', f: 2 },
  { t: 'Duermo con los ojos abiertos y, en vez de pulmones, respiro por unas rendijas en la cabeza. ¿Quién soy?', r: 'pez', f: 2 },
  { t: 'Tengo tijeras, pero no corto papel, y cuando voy a algún sitio, nunca voy recto. ¿Quién soy?', r: 'cangrejo', f: 2 },
  { t: 'Me hacen los niños cuando nieva; llevo bufanda y un sombrero viejo, y no me gusta nada la primavera. ¿Quién soy?', r: 'muneco', f: 2 },
  { t: 'En un cuento me convirtieron en carroza para llevar a una princesa al baile. ¿Qué soy?', r: 'calabaza', f: 2 },
  { t: 'Me agarro a las ramas con el pico como si fuera una mano más, y si me enseñas, te digo hola. ¿Quién soy?', r: 'loro', f: 2 },
  { t: 'Puedo vivir más años que tu abuelo y, si me enseñas, te doy los buenos días. ¿Quién soy?', r: 'loro', f: 2 },
  { t: 'Te espero en la puerta cuando llegas, cuido la casa y me pongo contentísimo si me tiras un palo. ¿Quién soy?', r: 'perro', f: 2 },
  { t: 'Mi nariz siempre está fría y mojada, y si me rascas la barriga, muevo la pata sin querer. ¿Quién soy?', r: 'perro', f: 2 },
  { t: 'De día estoy, pero no me ves; de noche parpadeo, muy lejos, muy lejos. ¿Qué soy?', r: 'estrella', f: 2 },
  { t: 'Si me ves cruzar el cielo corriendo, cierra los ojos y pide un deseo. ¿Qué soy?', r: 'estrella', f: 2 },
  { t: 'Hace muchísimos años que nadie me ve vivo, pero mis huesos están en los museos, y era el rey de mi época. ¿Quién soy?', r: 'trex', f: 2 },
  { t: 'Era tan grande como una casa, pero con mis bracitos no me llegaba ni a la boca. ¿Quién soy?', r: 'trex', f: 2 },
  { t: 'Siempre voy vestido de traje, como para una fiesta, y aunque tengo alas, me paso el día buceando. ¿Quién soy?', r: 'pinguino', f: 2 },
  { t: 'Antes de abrirme nadie sabe lo que soy, y cuando me abren, mi ropa va directa a la basura. ¿Qué soy?', r: 'regalo', f: 2 },
  { t: 'Me esconden en el armario para que no me veas, hasta que llega el día de tu fiesta. ¿Qué soy?', r: 'regalo', f: 2 },
  { t: 'Una bruja me envenenó en un cuento, y mis semillas, si me cortas de lado, forman una estrella. ¿Qué soy?', r: 'manzana', f: 2 },
  { t: 'Dicen que si me comes cada día, no tendrás que ir al médico. ¿Qué soy?', r: 'manzana', f: 2 },
  { t: 'Crezco escondida bajo tierra y solo asoma mi pelo verde; los muñecos de nieve me usan de nariz. ¿Qué soy?', r: 'zanahoria', f: 2 },
  { t: 'Dicen que tengo siete vidas, veo en la oscuridad y, cuando estoy feliz, hago un ruidito como un motor. ¿Quién soy?', r: 'gato', f: 2 },
  { t: 'De pequeña tenía cola y nadaba como un pez, y ahora atrapo moscas con la lengua. ¿Quién soy?', r: 'rana', f: 2 },
  { t: 'Me fui a dormir dentro de un saquito que me hice yo misma, y me desperté con alas. ¿Quién soy?', r: 'mariposa', f: 2 },
  { t: 'Cuando tengo miedo, escondo la cabeza en mi casa, y en un cuento famoso le gané una carrera a una liebre. ¿Quién soy?', r: 'tortuga', f: 2 },
  { t: 'Cuando hace mucho frío, en vez de agua suelto copos blancos, y a veces tapo al sol para jugar al escondite. ¿Qué soy?', r: 'nube', f: 2 },
  { t: 'Las abejas me visitan sin pedir permiso, y si me regalan, me ponen en un jarrón con agua. ¿Qué soy?', r: 'flor', f: 2 },
  { t: 'Llevo un traje de rayas, vivo con miles de hermanas y todas trabajamos para una reina. ¿Quién soy?', r: 'abeja', f: 2 },
  { t: 'Me cambio la piel entera, como quien se quita un calcetín, y saco la lengua para oler. ¿Quién soy?', r: 'serpiente', f: 2 },
  { t: 'No tengo cerebro ni huesos, casi todo mi cuerpo es agua, y bailo con las olas. ¿Quién soy?', r: 'medusa', f: 2 },
  { t: 'Cuando te rompes uno, te ponen una escayola, y los perros los esconden en el jardín. ¿Qué soy?', r: 'hueso', f: 2 },
  { t: 'Tengo forma de huevo, pero ninguna gallina me ha puesto: soy dulce, y los ganas en este juego. ¿Qué soy?', r: 'gema', f: 2 },
  { t: 'Me llevas en la muñeca o me cuelgan en la pared, y por mucho que corro, siempre vuelvo al mismo sitio. ¿Qué soy?', r: 'reloj', f: 2 },
  { t: 'Tengo hojas, pero no soy un árbol, y tengo lomo, pero no soy un animal. ¿Qué soy?', r: 'libro', f: 2 },
  { t: 'Si me caigo, me rompo, y si me cuidan calentito, de mí sale alguien que pía. ¿Qué soy?', r: 'huevo', f: 2 },
  { t: 'Me puedes comer frito, cocido o en tortilla, y por dentro guardo un sol pequeñito. ¿Qué soy?', r: 'huevo', f: 2 },
  { t: 'Fabrico mi casa con un hilo que sale de mi propio cuerpo, y allí espero a que caiga la comida. ¿Quién soy?', r: 'arana', f: 2 },
  { t: 'Veo con las orejas, porque grito y escucho el eco, y de día duermo cabeza abajo. ¿Quién soy?', r: 'murcielago', f: 2 },
  { t: 'Unas noches estoy redonda y otras parezco una sonrisa, y los astronautas han caminado sobre mí. ¿Quién soy?', r: 'luna', f: 2 },
  { t: 'Me dan patadas y no me enfado; y cuando me meten en la portería, todos gritan. ¿Qué soy?', r: 'balon', f: 2 },
  { t: 'Soy grande y pesada como una pelota, y en verano escupes mis semillas negras. ¿Qué soy?', r: 'sandia', f: 2 },
  { t: 'Tengo respaldo, pero no espalda, y tengo patas, pero no puedo caminar. ¿Qué soy?', r: 'silla', f: 2 },
  { t: 'No tengo boca, pero hablo si me mueven, y llamo a la gente desde lo alto de la iglesia. ¿Qué soy?', r: 'campana', f: 2 },
  { t: 'Cuando hace bueno me quedo en un rincón, y cuando el cielo llora, me abro como una flor sobre tu cabeza. ¿Qué soy?', r: 'paraguas', f: 2 },
  { t: 'Voy dejando un caminito brillante por donde paso, y nunca me ha hecho falta buscar casa. ¿Quién soy?', r: 'caracol', f: 2 },
  { t: 'Tengo pelos, pero no soy un animal, y si consigues abrirme, dentro hay leche. ¿Qué soy?', r: 'coco', f: 2 },
  { t: 'Parezco una bombilla verde, pero no doy luz: doy zumo. ¿Qué soy?', r: 'pera', f: 2 },
  { t: 'Aunque llevo corona, no soy reina, y mi piel pincha como un erizo. ¿Qué soy?', r: 'pina', f: 2 },
  { t: 'Tengo muchas capas, una encima de otra, y quien me corta acaba con los ojos mojados. ¿Qué soy?', r: 'cebolla', f: 2 }
];
/* Respuestas que se parecen: nunca salen juntas como opciones. */
var PARECIDOS = [['luna', 'estrella', 'murcielago'], ['abeja', 'mariposa'], ['caracol', 'tortuga'], ['platano', 'pina'], ['pez', 'medusa']];
function parecidos(a, b) {
  for (var i = 0; i < PARECIDOS.length; i++) if (PARECIDOS[i].indexOf(a) >= 0 && PARECIDOS[i].indexOf(b) >= 0) return true;
  return false;
}
/* Familias de dibujos: para que las opciones se parezcan y haya que escuchar bien. */
var FAMILIAS_DIB = [
  ['elefante', 'pez', 'cangrejo', 'loro', 'perro', 'trex', 'pinguino', 'caracol', 'arana', 'murcielago', 'gato', 'rana', 'mariposa', 'tortuga', 'abeja', 'serpiente', 'medusa'],
  ['platano', 'pera', 'coco', 'manzana', 'zanahoria', 'sandia', 'pina', 'cebolla', 'calabaza', 'huevo', 'hueso'],
  ['sol', 'luna', 'estrella', 'nube', 'flor'],
  ['regalo', 'reloj', 'libro', 'paraguas', 'gema', 'balon', 'silla', 'campana', 'muneco']];
function familiaDib(k) {
  for (var i = 0; i < FAMILIAS_DIB.length; i++) if (FAMILIAS_DIB[i].indexOf(k) >= 0) return FAMILIAS_DIB[i];
  return [];
}
/* Mazo de adivinanzas: no se repite ninguna hasta que hayan salido todas (se recuerda aunque se recargue). */
var MazoAdiv = {
  /* f: 0 fáciles, 1 clásicas, 2 con pistas menos directas */
  sacar: function (f) {
    var clave = 'manolo_adiv_' + f, vistas = {};
    try { var g = JSON.parse(localStorage.getItem(clave) || '[]'); for (var i = 0; i < g.length; i++) vistas[g[i]] = 1; } catch (e) { /* sin almacenamiento */ }
    var libres = [], rec = [];
    try { rec = JSON.parse(localStorage.getItem('manolo_adiv_rec') || '[]'); } catch (e3) { rec = []; }
    for (var k = 0; k < ADIVINANZAS.length; k++) if (ADIVINANZAS[k].f === f && !vistas[k] && !this.ahora[k]) libres.push(k);
    if (!libres.length) {
      vistas = {};
      for (var j = 0; j < ADIVINANZAS.length; j++) if (ADIVINANZAS[j].f === f && !this.ahora[j]) libres.push(j);
    }
    /* que no salga una respuesta de las últimas (aunque la adivinanza sea otra) */
    var nuevas = [];
    for (var q = 0; q < libres.length; q++) if (rec.indexOf(ADIVINANZAS[libres[q]].r) < 0) nuevas.push(libres[q]);
    var n = pick(nuevas.length ? nuevas : libres);
    rec.push(ADIVINANZAS[n].r); if (rec.length > 12) rec = rec.slice(rec.length - 12);
    try { localStorage.setItem('manolo_adiv_rec', JSON.stringify(rec)); } catch (e4) { /* sin almacenamiento */ }
    vistas[n] = 1; this.ahora[n] = 1;
    var lista = []; for (var v in vistas) lista.push(+v);
    try { localStorage.setItem(clave, JSON.stringify(lista)); } catch (e2) { /* sin almacenamiento */ }
    return ADIVINANZAS[n];
  },
  ahora: {},
  /* dibujos que han salido hace poco como opciones (para variar) */
  vistosOp: [],
  /* n opciones falsas; las primeras «parientes», de la misma familia que la respuesta (animales, frutas…) */
  distractores: function (r, n, parientes) {
    var nuevos = [], viejos = [], fam = [], self = this, fr = familiaDib(r), out = [];
    for (var k in DIBUJOS) {
      if (k === r || parecidos(k, r)) continue;
      if (fr.indexOf(k) >= 0) fam.push(k);
      else (this.vistosOp.indexOf(k) < 0 ? nuevos : viejos).push(k);
    }
    out = shuffle(fam).slice(0, parientes || 0);
    out = out.concat(shuffle(nuevos).concat(shuffle(viejos)).slice(0, n - out.length));
    for (var i = 0; i < out.length; i++) self.vistosOp.push(out[i]);
    if (this.vistosOp.length > 18) this.vistosOp = this.vistosOp.slice(this.vistosOp.length - 18);
    return out;
  }
};
function AdivinanzasGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nOp = [3, 5, 6, 6][L]; this.target = [2, 3, 4, 4][L]; this.periodo = [1.8, 1.5, 1.3, 1.2][L];
  this.parientes = [1, 3, 5, 5][L];   /* opciones que se parecen a la respuesta (misma familia) */
  /* qué parte de cada tipo: [fáciles, clásicas, pistas menos directas] */
  this.mezcla = [[0.5, 0, 0.5], [0, 0.25, 0.75], [0, 0.5, 0.5], [0, 0.6, 0.4]][L];
  this.sel = new Selector();
  MazoAdiv.ahora = {};
  this.reset();
}
miniDefine(AdivinanzasGame, {
  titulo: 'Las adivinanzas de Manolo',
  intro: ['Manolo te dirá una adivinanza. ¡Escucha con atención!',
    'Después, elige el dibujo con la respuesta. Si quieres oírla otra vez, toca a Manolo.'],
  falloT: '¡Uy, esa no era!', falloM: function (g) { return g.why || 'Esa no era la respuesta.'; },
  finT: '¡Eres un genio!', finM: function (g) { return 'Has acertado ' + g.ok + ' adivinanzas y ganas ' + g.ok + ' huevos de chocolate.'; }
});
enigmaMix(AdivinanzasGame);
AdivinanzasGame.frases = (function () { var f = []; for (var i = 0; i < ADIVINANZAS.length; i++) f.push(ADIVINANZAS[i].t); return f; })();
AdivinanzasGame.prototype.reset = function () {
  this.ok = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false; this.adiv = null; this.ops = [];
};
AdivinanzasGame.prototype.start = function () { this.ronda(); };
AdivinanzasGame.prototype.ronda = function () {
  var u = Math.random(), m = this.mezcla, a = MazoAdiv.sacar(u < m[0] ? 0 : (u < m[0] + m[1] ? 1 : 2));
  this.adiv = a; this.ops = shuffle([a.r].concat(MazoAdiv.distractores(a.r, this.nOp - 1, this.parientes)));
  this.fase = 'elegir'; this.elegida = -1;
  this.sel.empezar(this.nOp, this.periodo);
  enigmaDecir(this, a.t);
};
AdivinanzasGame.prototype.opciones = function () {
  var w = [0, 0, 0, 230, 200, 172, 150][this.nOp];
  return rejilla(this.nOp, this.nOp, 40, 1070, 330, 680, w, 250);
};
AdivinanzasGame.prototype.tocar = function (x, y) {
  if (Math.abs(x - 1160) < 90 && y > 300 && y < 560 && this.adiv && this.fase === 'elegir') { enigmaDecir(this, this.adiv.t); return true; }
  return false;
};
AdivinanzasGame.prototype.elegir = function (i) {
  if (this.fase !== 'elegir') return;
  this.fase = 'revelar'; this.elegida = i; this.sel.on = false;
  if (this.ops[i] === this.adiv.r) { this.acierto(); this.despues(2, this.siguiente); }
  else this.error('Era ' + DIBUJOS[this.adiv.r].n + '.');
};
AdivinanzasGame.prototype.world = function (c) {
  fondoEnigma(c, this.t);
  var habla = this.vozOk && Voz.hablando();
  drawManolo(c, 1160, 540, 1.5, this.t, { talk: habla, facing: 1 });
  if (this.fase === 'elegir') text(c, 'Tócame para oírla otra vez', 1160, 580, 17, '#fff', { stroke: '#000', strokeW: 4 });
  if (this.adiv) drawSubtitulo(c, this.adiv.t, 112);
  var r = this.opciones();
  for (var i = 0; i < this.ops.length; i++) {
    var b = r[i], bueno = this.ops[i] === this.adiv.r, fin = this.fase === 'revelar' || this.fase === 'error';
    c.fillStyle = fin && bueno ? '#c8f7c5' : (fin && i === this.elegida ? '#ffc9c9' : 'rgba(255,248,225,0.95)');
    rr(c, b.x, b.y, b.w, b.h, 20); c.fill();
    c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, b.x, b.y, b.w, b.h, 20); c.stroke();
    dibujar(c, this.ops[i], b.x + b.w / 2, b.y + 105, Math.min(1.3, b.w / 165), this.t);
    text(c, nombreDib(this.ops[i]), b.x + b.w / 2, b.y + b.h - 28, fitSize(c, nombreDib(this.ops[i]), b.w - 14, 26), '#3a1e08', { bold: true });
  }
  if (this.fase === 'elegir') drawCursor(c, r[this.sel.i], this.t);
};

/* =====================================================================
   ¿QUIÉN SE LLEVÓ EL CRISTAL? (detective)
   ===================================================================== */
var CAMISETAS = [{ n: 'roja', c: '#e74c3c' }, { n: 'azul', c: '#2f73c4' }, { n: 'verde', c: '#2ecc71' }, { n: 'amarilla', c: '#f1c40f' }];
var RASGOS = [
  { k: 'sombrero', si: 'El ladrón lleva sombrero.', no: 'El ladrón no lleva sombrero.' },
  { k: 'gafas', si: 'El ladrón lleva gafas.', no: 'El ladrón no lleva gafas.' },
  { k: 'bufanda', si: 'El ladrón lleva bufanda.', no: 'El ladrón no lleva bufanda.' }
];
function drawSospechoso(c, x, y, s, a, t, gris) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (gris) c.globalAlpha = 0.3;
  var fur = '#8d5a3b', cara = '#f1c79b', bob = Math.sin(t * 2 + x) * 2;
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 0, 0, 44, 8); c.fill();
  /* cola */
  c.strokeStyle = fur; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(24, -30); c.bezierCurveTo(70, -30, 60, -90, 40, -80); c.stroke();
  c.translate(0, bob);
  /* piernas y cuerpo con camiseta */
  c.fillStyle = fur; rr(c, -22, -40, 16, 40, 7); c.fill(); outline(c, 2); rr(c, 6, -40, 16, 40, 7); c.fill(); outline(c, 2);
  c.fillStyle = CAMISETAS[a.color].c; rr(c, -30, -104, 60, 70, 20); c.fill(); outline(c, 2.5);
  c.fillStyle = fur; rr(c, -44, -98, 16, 50, 8); c.fill(); outline(c, 2); rr(c, 28, -98, 16, 50, 8); c.fill(); outline(c, 2);
  /* cabeza */
  var hy = -132;
  c.fillStyle = fur; ellipse(c, -32, hy, 12, 12); c.fill(); outline(c, 2); ellipse(c, 32, hy, 12, 12); c.fill(); outline(c, 2);
  ellipse(c, 0, hy, 34, 32); c.fill(); outline(c, 2.5);
  c.fillStyle = cara; ellipse(c, 0, hy + 6, 24, 22); c.fill();
  c.fillStyle = '#111'; ellipse(c, -9, hy - 2, 3.5, 4.5); c.fill(); ellipse(c, 9, hy - 2, 3.5, 4.5); c.fill();
  c.strokeStyle = '#5a3a1a'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, hy + 10, 9, 0.3, Math.PI - 0.3); c.stroke();
  if (a.gafas) {
    c.strokeStyle = '#111'; c.lineWidth = 3;
    ellipse(c, -10, hy - 2, 9, 8); c.stroke(); ellipse(c, 10, hy - 2, 9, 8); c.stroke();
    c.beginPath(); c.moveTo(-1, hy - 2); c.lineTo(1, hy - 2); c.stroke();
    c.fillStyle = 'rgba(150,210,255,0.35)'; ellipse(c, -10, hy - 2, 8, 7); c.fill(); ellipse(c, 10, hy - 2, 8, 7); c.fill();
  }
  if (a.bufanda) {
    c.fillStyle = '#8e44ad'; rr(c, -30, hy + 24, 60, 14, 7); c.fill(); outline(c, 2);
    rr(c, 10, hy + 30, 13, 36, 5); c.fill(); outline(c, 2);
    c.fillStyle = '#d2a8e8'; c.fillRect(-20, hy + 27, 6, 8); c.fillRect(0, hy + 27, 6, 8); c.fillRect(13, hy + 48, 8, 5);
  }
  if (a.sombrero) {
    c.fillStyle = '#3e2723'; ellipse(c, 0, hy - 26, 42, 8); c.fill(); outline(c, 2);
    rr(c, -24, hy - 62, 48, 38, 6); c.fill(); outline(c, 2);
    c.fillStyle = '#d32f2f'; c.fillRect(-24, hy - 34, 48, 7);
  }
  c.restore();
}
function DetectiveGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nS = [3, 5, 7, 9][L]; this.grisAuto = L <= 1; this.negativas = L >= 1; this.dificil = L >= 2;
  this.target = 2; this.periodo = [1.8, 1.6, 1.4, 1.3][L];
  this.sel = new Selector();
  this.reset();
}
miniDefine(DetectiveGame, {
  titulo: '¿Quién se llevó el huevo de oro?',
  intro: ['¡Alguien ha robado el huevo de oro! Manolo te dará unas pistas.',
    'Escúchalas bien, piensa y señala al ladrón.'],
  falloT: '¡El ladrón se escapa!', falloM: function (g) { return g.why || 'No era ese.'; },
  finT: '¡Gran detective!', finM: function (g) { return 'Has atrapado a ' + g.ok + ' ladrones y ganas ' + g.ok + ' huevos de chocolate.'; }
});
enigmaMix(DetectiveGame);
DetectiveGame.frases = (function () {
  var f = ['¡Alguien se ha llevado el huevo de oro! Escucha las pistas.', '¿Quién ha sido?', '¡Pillado!'];
  for (var i = 0; i < RASGOS.length; i++) f.push(RASGOS[i].si, RASGOS[i].no);
  for (var j = 0; j < CAMISETAS.length; j++) f.push('La camiseta del ladrón es ' + CAMISETAS[j].n + '.', 'La camiseta del ladrón no es ' + CAMISETAS[j].n + '.');
  return f;
})();
DetectiveGame.prototype.reset = function () {
  this.ok = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false;
  this.sos = []; this.pistas = []; this.dichas = 0; this.elegida = -1;
};
DetectiveGame.prototype.start = function () { this.ronda(); };
/* Todas las pistas posibles sobre el culpable, cada una con su comprobación. */
DetectiveGame.prototype.posibles = function (cu) {
  var out = [], i;
  for (i = 0; i < RASGOS.length; i++) (function (r, tiene, neg) {
    if (tiene) out.push({ t: r.si, f: function (s) { return !!s[r.k]; } });
    else if (neg) out.push({ t: r.no, f: function (s) { return !s[r.k]; } });
  })(RASGOS[i], cu[RASGOS[i].k], this.negativas);
  out.push({ t: 'La camiseta del ladrón es ' + CAMISETAS[cu.color].n + '.', f: function (s) { return s.color === cu.color; } });
  if (this.negativas) for (i = 0; i < CAMISETAS.length; i++) if (i !== cu.color) (function (col) {
    out.push({ t: 'La camiseta del ladrón no es ' + CAMISETAS[col].n + '.', f: function (s) { return s.color !== col; } });
  })(i);
  return out;
};
DetectiveGame.prototype.generar = function (tope) {
  tope = tope || 4;
  for (var intento = 0; intento < 200; intento++) {
    var vistos = {}, sos = [];
    while (sos.length < this.nS) {
      var a = { sombrero: Math.random() < 0.5, gafas: Math.random() < 0.5, bufanda: Math.random() < 0.5, color: randInt(0, 3) };
      var key = [a.sombrero, a.gafas, a.bufanda, a.color].join();
      if (!vistos[key]) { vistos[key] = 1; sos.push(a); }
    }
    var cu = randInt(0, this.nS - 1), quedan = [], pistas = [], pos = this.posibles(sos[cu]);
    for (var i = 0; i < sos.length; i++) if (i !== cu) quedan.push(sos[i]);
    while (quedan.length && pistas.length < tope) {
      var mejores = [], mejor = this.dificil ? 99 : 0;
      for (var p = 0; p < pos.length; p++) {
        var quita = 0;
        for (var q = 0; q < quedan.length; q++) if (!pos[p].f(quedan[q])) quita++;
        if (!quita) continue;
        if (this.dificil ? quita < mejor : quita > mejor) { mejor = quita; mejores = [pos[p]]; }
        else if (quita === mejor) mejores.push(pos[p]);
      }
      if (!mejores.length) break;
      var el = pick(mejores);
      pistas.push(el);
      quedan = quedan.filter(function (s) { return el.f(s); });
    }
    if (!quedan.length && pistas.length >= (this.L === 0 ? 1 : 2)) { this.sos = sos; this.culpable = cu; this.pistas = pistas; return; }
  }
  /* Casi imposible: si no sale, se permiten pistas con «no» y todas las que hagan falta. */
  this.negativas = true; this.dificil = false;
  this.generar(20);
};
DetectiveGame.prototype.ronda = function () {
  this.generar();
  this.dichas = 0; this.elegida = -1; this.fase = 'pistas'; this.sel.on = false;
  for (var i = 0; i < this.sos.length; i++) this.sos[i].gris = false;
  enigmaDecir(this, '¡Alguien se ha llevado el huevo de oro! Escucha las pistas.');
  this.despues(0.4, this.esperarPista);
};
/* Espera a que Manolo acabe de hablar y dice la siguiente pista. */
DetectiveGame.prototype.esperarPista = function () {
  if (!enigmaCallado(this)) { this.despues(0.15, this.esperarPista); return; }
  this.despues(0.5, function () {
    if (this.dichas > 0 && this.grisAuto) {
      var pi = this.pistas[this.dichas - 1];
      for (var i = 0; i < this.sos.length; i++) if (!pi.f(this.sos[i])) this.sos[i].gris = true;
    }
    if (this.dichas >= this.pistas.length) {
      this.fase = 'elegir'; this.sel.empezar(this.sos.length, this.periodo);
      enigmaDecir(this, '¿Quién ha sido?');
      return;
    }
    var p = this.pistas[this.dichas++];
    Sound.click();
    enigmaDecir(this, p.t);
    this.despues(0.3, this.esperarPista);
  });
};
DetectiveGame.prototype.opciones = function () {
  var cols = this.nS <= 4 ? this.nS : (this.nS === 6 ? 3 : 4), w = this.nS <= 4 ? 170 : 150;
  return rejilla(this.nS, cols, 480, 1270, 100, 700, w, this.nS <= 4 ? 260 : 250);
};
DetectiveGame.prototype.elegir = function (i) {
  if (this.fase !== 'elegir') return;
  this.fase = 'revelar'; this.elegida = i; this.sel.on = false;
  if (i === this.culpable) { this.acierto(); enigmaDecir(this, ['¡Pillado!']); this.despues(2.2, this.siguiente); }
  else this.error('El ladrón era otro. ¡Repasa las pistas!');
};
DetectiveGame.prototype.world = function (c) {
  fondoEnigma(c, this.t, 'rgba(10,10,40,0.45)');
  /* tablón de pistas */
  drawParchment(c, 24, 110, 440, 580);
  text(c, 'PISTAS', 244, 160, 34, '#7a3b10', { title: true });
  var y = 205;
  for (var i = 0; i < this.dichas; i++) {
    setFont(c, 24, true);
    var ls = wrapLines(c, (i + 1) + '. ' + this.pistas[i].t, 360);
    for (var l = 0; l < ls.length; l++) { text(c, ls[l], 64, y, 24, '#3a1e08', { align: 'left', bold: true }); y += 30; }
    y += 12;
  }
  drawManolo(c, 380, 680, 0.9, this.t, { talk: this.vozOk && Voz.hablando(), facing: 1 });
  c.globalAlpha = this.fase === 'revelar' ? 1 : 0.3; drawHuevoOro(c, 120, 640, 26, this.t); c.globalAlpha = 1;
  var r = this.opciones(), fin = this.fase === 'revelar' || this.fase === 'error';
  for (var k = 0; k < this.sos.length; k++) {
    var b = r[k];
    if (fin && k === this.culpable) { c.fillStyle = 'rgba(255,215,64,0.35)'; rr(c, b.x, b.y, b.w, b.h, 18); c.fill(); }
    else if (fin && k === this.elegida) { c.fillStyle = 'rgba(255,80,80,0.3)'; rr(c, b.x, b.y, b.w, b.h, 18); c.fill(); }
    drawSospechoso(c, b.x + b.w / 2, b.y + b.h - 14, this.nS <= 4 ? 1.25 : 1.05, this.sos[k], this.t, this.sos[k].gris && !fin);
    if (fin && k === this.culpable) text(c, '¡LADRÓN!', b.x + b.w / 2, b.y + 18, 24, '#ffd740', { stroke: '#000', strokeW: 5, title: true });
  }
  if (this.fase === 'elegir') drawCursor(c, r[this.sel.i], this.t);
};

/* =====================================================================
   EL LORO REPITE
   ===================================================================== */
var TAMBORES = [
  { col: '#e74c3c', luz: '#ff9e94', f: 392, x: 760, y: 235, tecla: 'ArrowUp' },
  { col: '#2f73c4', luz: '#8fc3ff', f: 523, x: 960, y: 420, tecla: 'ArrowRight' },
  { col: '#2ecc71', luz: '#a8f5c8', f: 659, x: 760, y: 605, tecla: 'ArrowDown' },
  { col: '#f1c40f', luz: '#fff09a', f: 784, x: 560, y: 420, tecla: 'ArrowLeft' }
];
function LoroGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.ini = [2, 3, 4, 4][L]; this.meta = [4, 6, 7, 9][L]; this.vel = [0.85, 0.6, 0.48, 0.4][L];
  this.periodo = [1.4, 1.2, 1.0, 0.9][L];
  this.target = this.meta - this.ini + 1;
  this.sel = new Selector();
  this.reset();
}
miniDefine(LoroGame, {
  titulo: 'El loro repite',
  intro: ['Manolo tocará los tambores de colores. ¡Mira y escucha bien!',
    'Luego te toca a ti: toca los mismos tambores, en el mismo orden. Con las flechas del mando, cada flecha es un tambor.'],
  falloT: '¡Ese tambor no era!', falloM: function (g) { return g.why || 'Te has equivocado de tambor.'; },
  finT: '¡Memoria de loro!', finM: function (g) { return 'Has repetido ' + g.ok + ' canciones y ganas ' + g.ok + ' huevos de chocolate.'; }
});
enigmaMix(LoroGame);
LoroGame.frases = ['¡Escucha y mira!', '¡Ahora tú!', '¡Muy bien!'];
LoroGame.prototype.label = function () { return 'Canciones: ' + this.ok + ' de ' + this.target; };
LoroGame.prototype.reset = function () {
  this.ok = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false;
  this.seq = []; this.pos = 0; this.luz = [0, 0, 0, 0];
};
LoroGame.prototype.start = function () { this.ronda(); };
LoroGame.prototype.ronda = function () {
  var largo = this.ini + this.ok;
  if (!this.seq.length || this.seq.length > largo) { this.seq = []; for (var i = 0; i < largo; i++) this.seq.push(randInt(0, 3)); }
  while (this.seq.length < largo) this.seq.push(randInt(0, 3));
  this.fase = 'escucha'; this.sel.on = false; this.pos = 0;
  enigmaDecir(this, '¡Escucha y mira!');
  this.despues(0.3, this.esperarYTocar);
};
LoroGame.prototype.esperarYTocar = function () {
  if (!enigmaCallado(this)) { this.despues(0.15, this.esperarYTocar); return; }
  this.despues(0.4, this.tocarSiguiente);
};
LoroGame.prototype.tocarSiguiente = function () {
  if (this.pos >= this.seq.length) {
    this.fase = 'elegir'; this.pos = 0;
    this.sel.empezar(4, this.periodo);
    enigmaDecir(this, '¡Ahora tú!');
    return;
  }
  this.golpe(this.seq[this.pos++]);
  this.despues(this.vel, this.tocarSiguiente);
};
LoroGame.prototype.golpe = function (i) {
  this.luz[i] = 1;
  Sound.tone(TAMBORES[i].f, 0.4, 'triangle', 0.2); Sound.tone(TAMBORES[i].f / 2, 0.25, 'sine', 0.25);
};
LoroGame.prototype.anim2 = function (dt) { for (var i = 0; i < 4; i++) this.luz[i] = Math.max(0, this.luz[i] - dt * 3); };
LoroGame.prototype.opciones = function () {
  var r = [];
  for (var i = 0; i < 4; i++) r.push({ x: TAMBORES[i].x - 85, y: TAMBORES[i].y - 80, w: 170, h: 160 });
  return r;
};
/* Cada flecha toca su tambor directamente. */
LoroGame.prototype.flecha = function (k) {
  if (this.fase !== 'elegir') return true;
  for (var i = 0; i < 4; i++) if (TAMBORES[i].tecla === k) { this.sel.manual = true; this.sel.i = i; this.elegir(i); }
  return true;
};
LoroGame.prototype.elegir = function (i) {
  if (this.fase !== 'elegir') return;
  this.golpe(i);
  if (i !== this.seq[this.pos]) { this.sel.on = false; this.error('Te has equivocado de tambor.'); return; }
  this.pos++;
  if (this.pos >= this.seq.length) {
    this.fase = 'bien'; this.sel.on = false;
    var self = this;
    this.despues(0.5, function () {
      self.ok++; Sound.ok(); Particles.burst(760, 420, '#ffd23f', 24);
      if (self.ok >= self.target) { self.despues(0.8, self.siguiente); return; }
      enigmaDecir(self, '¡Muy bien!');
      self.despues(1.4, self.siguiente);
    });
  }
};
LoroGame.prototype.world = function (c) {
  fondoEnigma(c, this.t, 'rgba(20,10,40,0.35)');
  drawManolo(c, 220, 560, 1.7, this.t, { talk: this.vozOk && Voz.hablando(), facing: 1, flap: this.fase === 'escucha' && this.pos > 0 });
  for (var i = 0; i < 4; i++) {
    var d = TAMBORES[i], l = this.luz[i], s = 1 + l * 0.08;
    c.save(); c.translate(d.x, d.y); c.scale(s, s);
    if (l > 0) { c.fillStyle = 'rgba(255,255,200,' + l * 0.5 + ')'; ellipse(c, 0, -10, 110, 80); c.fill(); }
    c.fillStyle = '#6d4c41'; rr(c, -70, -20, 140, 80, 14); c.fill(); outline(c, 3);
    c.strokeStyle = '#ffd740'; c.lineWidth = 4;
    for (var z = 0; z < 6; z++) { c.beginPath(); c.moveTo(-60 + z * 24, -16); c.lineTo(-48 + z * 24, 54); c.stroke(); }
    c.fillStyle = l > 0.2 ? d.luz : d.col; ellipse(c, 0, -20, 72, 30); c.fill(); outline(c, 3);
    c.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(c, -20, -28, 26, 8); c.fill();
    c.restore();
  }
  text(c, '↑', 880, 235, 34, '#fff', { stroke: '#000', strokeW: 5 });
  text(c, '↓', 880, 605, 34, '#fff', { stroke: '#000', strokeW: 5 });
  text(c, '←', 455, 420, 34, '#fff', { stroke: '#000', strokeW: 5 });
  text(c, '→', 1065, 420, 34, '#fff', { stroke: '#000', strokeW: 5 });
  if (this.fase === 'elegir') {
    for (var p = 0; p < this.seq.length; p++) {
      c.fillStyle = p < this.pos ? '#ffd740' : 'rgba(255,255,255,0.35)';
      ellipse(c, 760 - (this.seq.length - 1) * 16 + p * 32, 700, 10, 10); c.fill();
    }
    if (!this.sel.manual) drawCursor(c, this.opciones()[this.sel.i], this.t);
  }
  if (this.msg) text(c, this.msg, 1090, 130, 34, '#fff', { stroke: '#000', strokeW: 6, title: true });
};

/* =====================================================================
   ¿QUÉ HA CAMBIADO?
   ===================================================================== */
function CambioGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nO = [4, 7, 9, 10][L]; this.mirar = [7, 6, 5, 4.5][L]; this.target = [2, 3, 3, 4][L];
  this.periodo = [1.6, 1.4, 1.3, 1.2][L];
  this.tipos = [['quita'], ['quita', 'cambia'], ['quita', 'cambia', 'cambia'], ['cambia', 'cambia', 'quita']][L];
  this.sel = new Selector();
  this.reset();
}
miniDefine(CambioGame, {
  titulo: '¿Qué ha cambiado?',
  intro: ['Mira bien todas las cosas que hay. Luego Manolo las tapará con sus alas…',
    '…¡y algo cambiará! Señala dónde ha cambiado algo.'],
  falloT: '¡Uy, no era ahí!', falloM: function (g) { return g.why || 'El cambio estaba en otro sitio.'; },
  finT: '¡Ojo de halcón!', finM: function (g) { return 'Has descubierto ' + g.ok + ' cambios y ganas ' + g.ok + ' huevos de chocolate.'; }
});
enigmaMix(CambioGame);
CambioGame.frases = ['¡Mira bien todo lo que hay!', '¿Qué ha cambiado?'];
CambioGame.prototype.reset = function () {
  this.ok = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false;
  this.cosas = []; this.antes = null; this.cambio = -1; this.tapa = 0; this.reloj = 0; this.elegida = -1;
};
CambioGame.prototype.start = function () { this.ronda(); };
CambioGame.prototype.ronda = function () {
  var ks = shuffle(Object.keys(DIBUJOS));
  this.cosas = ks.slice(0, this.nO); this.libres = ks.slice(this.nO);
  this.antes = null; this.cambio = -1; this.elegida = -1;
  this.fase = 'mirar'; this.sel.on = false; this.reloj = this.mirar;
  enigmaDecir(this, '¡Mira bien todo lo que hay!');
};
CambioGame.prototype.step = function (dt) {
  if (this.fase === 'mirar') {
    this.reloj -= dt;
    if (this.reloj <= 0) { this.fase = 'tapar'; this.tapa = 0; Sound.swish(); }
  } else if (this.fase === 'tapar') {
    this.tapa += dt;
    if (this.tapa >= 0.7 && this.cambio < 0) {
      this.antes = this.cosas.slice();
      this.cambio = randInt(0, this.nO - 1);
      this.que = pick(this.tipos);
      this.cosas[this.cambio] = this.que === 'quita' ? null : this.libres[0];
    }
    if (this.tapa >= 1.6) {
      this.fase = 'elegir'; this.sel.empezar(this.nO, this.periodo);
      enigmaDecir(this, '¿Qué ha cambiado?');
    }
  }
};
CambioGame.prototype.opciones = function () {
  var cols = [2, 3, 4, 3][this.L], sz = [190, 170, 160, 140][this.L];
  return rejilla(this.nO, cols, 300, 1260, 90, 710, sz, sz);
};
/* Tocar la pantalla mientras miras: ya lo has visto, se tapa antes. */
CambioGame.prototype.tocar = function (x, y) {
  if (this.fase === 'mirar' && this.reloj < this.mirar - 2) this.reloj = 0;
  return false;
};
CambioGame.prototype.tap = function () {
  if (this.fase === 'mirar' && this.reloj < this.mirar - 2) { this.reloj = 0; return; }
  if (this.fase === 'elegir') this.elegir(this.sel.elegido(this.t));
};
CambioGame.prototype.elegir = function (i) {
  if (this.fase !== 'elegir') return;
  this.fase = 'revelar'; this.elegida = i; this.sel.on = false;
  if (i === this.cambio) { this.acierto(); this.despues(2.4, this.siguiente); }
  else this.error(this.que === 'quita' ? 'Había desaparecido ' + DIBUJOS[this.antes[this.cambio]].n + '.'
    : DIBUJOS[this.antes[this.cambio]].n.charAt(0).toUpperCase() + DIBUJOS[this.antes[this.cambio]].n.substring(1) + ' se había convertido en ' + DIBUJOS[this.cosas[this.cambio]].n + '.');
};
CambioGame.prototype.world = function (c) {
  fondoEnigma(c, this.t, 'rgba(10,30,20,0.35)');
  var habla = this.vozOk && Voz.hablando();
  drawManolo(c, 150, 600, 1.5, this.t, { talk: habla, facing: 1, flap: this.fase === 'tapar' });
  var r = this.opciones(), fin = this.fase === 'revelar' || this.fase === 'error';
  for (var i = 0; i < this.nO; i++) {
    var b = r[i];
    c.fillStyle = fin && i === this.cambio ? '#c8f7c5' : (fin && i === this.elegida ? '#ffc9c9' : 'rgba(255,248,225,0.92)');
    rr(c, b.x, b.y, b.w, b.h, 18); c.fill();
    c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, b.x, b.y, b.w, b.h, 18); c.stroke();
    var k = this.cosas[i];
    if (fin && i === this.cambio && this.antes) {
      c.globalAlpha = 0.35; dibujar(c, this.antes[i], b.x + b.w * 0.3, b.y + b.h * 0.35, b.w / 260, this.t); c.globalAlpha = 1;
      if (k) dibujar(c, k, b.x + b.w * 0.62, b.y + b.h * 0.6, b.w / 210, this.t);
    } else if (k) dibujar(c, k, b.x + b.w / 2, b.y + b.h / 2, b.w / 150, this.t);
  }
  if (this.fase === 'mirar') {
    c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, 340, 690, 880, 16, 8); c.fill();
    c.fillStyle = '#ffd740'; rr(c, 340, 690, 880 * clamp(this.reloj / this.mirar, 0, 1), 16, 8); c.fill();
  }
  if (this.fase === 'tapar') {
    /* las alas de Manolo (hojas) tapan todo */
    var k2 = Math.sin(Math.PI * clamp(this.tapa / 1.6, 0, 1));
    c.save(); c.globalAlpha = Math.min(1, k2 * 1.6);
    c.fillStyle = '#1e63c7'; c.fillRect(290, 80, 980, 640);
    for (var f = 0; f < 14; f++) {
      c.fillStyle = ['#fdd835', '#43a047', '#e53935'][f % 3];
      ellipse(c, 320 + f * 70, 400 + Math.sin(f * 1.7 + this.t * 6) * 40, 60, 300, 0.2); c.fill();
    }
    c.restore();
  }
  if (this.fase === 'elegir') drawCursor(c, r[this.sel.i], this.t);
  if (this.msg && (this.fase === 'mirar' || this.fase === 'elegir')) {
    c.fillStyle = 'rgba(255,248,225,0.94)'; rr(c, 20, 250, 270, 120, 18); c.fill();
    c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, 20, 250, 270, 120, 18); c.stroke();
    textBlock(c, this.msg, 155, 310, 240, 28, '#3a1e08', { bold: true });
  }
};

(function () {
  var mas = { trilero: TrileroGame, adivinanzas: AdivinanzasGame, detective: DetectiveGame, loro: LoroGame, cambio: CambioGame };
  for (var k in mas) MINIJUEGOS[k] = mas[k];
})();
