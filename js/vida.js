'use strict';
/* Vida del tablero: mariposas, un tucán que cruza volando, un mono que se columpia en una liana,
   brillos en el río y una luz que pasa del día al atardecer (con luciérnagas) según avanza la partida. */

function drawMonito(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var fur = '#7b4a26', cara = '#f1c79b';
  c.strokeStyle = fur; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 4); c.lineTo(0, -26); c.stroke();
  c.beginPath(); c.moveTo(8, 34); c.bezierCurveTo(34, 40, 30, 10, 22, 14 + Math.sin(t * 3) * 4); c.stroke();
  c.beginPath(); c.moveTo(-8, 30); c.lineTo(-14, 48); c.moveTo(8, 30); c.lineTo(12, 48); c.stroke();
  c.fillStyle = fur; ellipse(c, 0, 20, 14, 18); c.fill(); outline(c, 2);
  ellipse(c, -13, 0, 6, 6); c.fill(); outline(c, 1.5); ellipse(c, 13, 0, 6, 6); c.fill(); outline(c, 1.5);
  ellipse(c, 0, 0, 13, 12); c.fill(); outline(c, 2);
  c.fillStyle = cara; ellipse(c, 0, 3, 9, 8); c.fill();
  c.fillStyle = '#111'; ellipse(c, -3.5, 0, 1.8, 2.2); c.fill(); ellipse(c, 3.5, 0, 1.8, 2.2); c.fill();
  c.strokeStyle = '#5a3a1a'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 5, 3.5, 0.2, Math.PI - 0.2); c.stroke();
  c.restore();
}
function drawTucan(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, Math.abs(s));
  var a = Math.sin(t * 12) * 0.8;
  c.fillStyle = '#1b1b1b';
  c.save(); c.rotate(-0.3 - a * 0.5); ellipse(c, -4, -10, 10, 22, 0.4); c.fill(); c.restore();
  ellipse(c, 0, 0, 22, 12); c.fill(); outline(c, 1.5);
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(-34, -4); c.lineTo(-34, 6); c.closePath(); c.fill();
  c.fillStyle = '#fff3c4'; ellipse(c, 14, 2, 8, 7); c.fill();
  c.fillStyle = '#ff9f1c';
  c.beginPath(); c.moveTo(18, -6); c.quadraticCurveTo(44, -8, 48, 2); c.quadraticCurveTo(36, 8, 18, 4); c.closePath(); c.fill(); outline(c, 1.5);
  c.fillStyle = '#e53935'; c.beginPath(); c.moveTo(44, -2); c.lineTo(48, 2); c.lineTo(42, 4); c.fill();
  c.fillStyle = '#fff'; ellipse(c, 16, -4, 3, 3); c.fill(); c.fillStyle = '#111'; ellipse(c, 17, -4, 1.5, 1.5); c.fill();
  c.restore();
}
function drawMariposita(c, x, y, s, t, col) {
  var f = 0.35 + 0.65 * Math.abs(Math.sin(t * 9));
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col;
  c.save(); c.scale(f, 1); ellipse(c, -7, -4, 7, 6); c.fill(); ellipse(c, 7, -4, 7, 6); c.fill(); ellipse(c, -5, 5, 5, 4); c.fill(); ellipse(c, 5, 5, 5, 4); c.fill(); c.restore();
  c.fillStyle = '#3e2723'; ellipse(c, 0, 0, 1.6, 7); c.fill();
  c.restore();
}

function VidaTablero(g) {
  this.g = g; this.t = 0;
  this.mariposas = [];
  var cols = ['#ff7aa2', '#ffd23f', '#7fd8ff', '#c39bff', '#ffffff'];
  for (var i = 0; i < 5; i++) this.mariposas.push({ cx: rand(BX + 60, BX + BW - 60), cy: rand(BY + 60, BY + BH - 60), r: rand(30, 70), f: rand(0.3, 0.7), ph: rand(0, 6), col: cols[i] });
  this.tucan = null; this.proxTucan = rand(3, 7);
  this.luci = [];
  for (var j = 0; j < 16; j++) this.luci.push({ x: rand(BX + 20, BX + BW - 20), y: rand(BY + 20, BY + BH - 20), ph: rand(0, 6) });
  this.luz = 0;
}
VidaTablero.prototype.progreso = function () {
  var m = 0;
  for (var i = 0; i < this.g.players.length; i++) m = Math.max(m, this.g.players[i].pos);
  return clamp(m / NUM_CASILLAS, 0, 1);
};
VidaTablero.prototype.update = function (dt) {
  this.t += dt;
  this.luz += (this.progreso() - this.luz) * Math.min(1, dt * 0.8);
  this.proxTucan -= dt;
  if (!this.tucan && this.proxTucan <= 0) {
    var izq = Math.random() < 0.5;
    this.tucan = { x: izq ? BX - 60 : BX + BW + 60, y: rand(BY + 50, BY + 240), v: izq ? 150 : -150 };
  }
  if (this.tucan) {
    this.tucan.x += this.tucan.v * dt;
    if (this.tucan.x < BX - 80 || this.tucan.x > BX + BW + 80) { this.tucan = null; this.proxTucan = rand(10, 18); }
  }
};
/* Debajo de las fichas: brillos del agua del río. */
VidaTablero.prototype.drawFondo = function (c, t) {
  var R = RIO;
  c.fillStyle = 'rgba(255,255,255,0.7)';
  for (var k = 0; k < 10; k++) {
    var u = ((t * 0.12 + k / 10) % 1) * (R.length - 1), i = Math.floor(u), f = u - i;
    var x = lerp(R[i][0], R[i + 1][0], f), y = lerp(R[i][1], R[i + 1][1], f);
    var q = P3(x + Math.sin(k * 7) * 4, y + Math.cos(k * 5) * 3, 0);
    ellipse(c, q.x, q.y, 4 * q.k, 1.6 * q.k); c.fill();
  }
};
/* Encima de las fichas: animales. */
VidaTablero.prototype.drawFrente = function (c, t) {
  /* mono colgado de una liana, arriba a la derecha */
  var ax = 905, ay = BY, ang = Math.sin(t * 1.3) * 0.35, L = 120;
  var mx = ax + Math.sin(ang) * L, my = ay + Math.cos(ang) * L;
  c.strokeStyle = '#3d7a1f'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ax + Math.sin(ang) * L * 0.5 + 6, ay + L * 0.5, mx, my - 26); c.stroke();
  drawLeaf(c, ax + Math.sin(ang) * 40, ay + 40, 22, 0.6 + ang, '#4f9f35');
  c.save(); c.translate(mx, my - 26); c.rotate(-ang); drawMonito(c, 0, 26, 0.85, t); c.restore();
  /* mariposas */
  for (var i = 0; i < this.mariposas.length; i++) {
    var m = this.mariposas[i], a = t * m.f + m.ph;
    drawMariposita(c, m.cx + Math.cos(a) * m.r, m.cy + Math.sin(a * 1.7) * m.r * 0.6, 1, t + i, m.col);
  }
  if (this.tucan) drawTucan(c, this.tucan.x, this.tucan.y + Math.sin(t * 4) * 6, this.tucan.v > 0 ? 0.9 : -0.9, t);
  /* luciérnagas al atardecer */
  var noche = clamp((this.luz - 0.45) / 0.4, 0, 1);
  if (noche > 0) {
    for (var j = 0; j < this.luci.length; j++) {
      var q = this.luci[j], b = 0.5 + 0.5 * Math.sin(t * 3 + q.ph);
      c.fillStyle = 'rgba(255,245,140,' + (noche * b * 0.9) + ')';
      ellipse(c, q.x + Math.sin(t * 0.5 + q.ph) * 20, q.y + Math.cos(t * 0.4 + q.ph) * 14, 3.5, 3.5); c.fill();
    }
  }
};
/* Luz del cielo: de día al principio, atardecer cuando alguien se acerca al centro. */
VidaTablero.prototype.drawLuz = function (c) {
  var k = this.luz;
  if (k < 0.05) return;
  c.save(); c.beginPath(); c.rect(VX0, 0, VX1 - VX0, H); c.clip();
  c.fillStyle = 'rgba(255,130,50,' + (0.16 * k) + ')'; c.fillRect(VX0, 0, VX1 - VX0, H);
  var noche = clamp((k - 0.5) / 0.5, 0, 1);
  if (noche > 0) {
    var g = c.createRadialGradient(BOARD_C.x, BOARD_C.y, 120, BOARD_C.x, BOARD_C.y, 520);
    g.addColorStop(0, 'rgba(20,10,60,0)'); g.addColorStop(1, 'rgba(20,10,60,' + (0.35 * noche) + ')');
    c.fillStyle = g; c.fillRect(VX0, 0, VX1 - VX0, H);
  }
  c.restore();
};
