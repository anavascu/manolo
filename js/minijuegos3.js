'use strict';
/* Cuatro minijuegos más, de un solo botón:
   - Guerra de Bolas de Nieve: mantener pulsado para cargar y soltar para lanzar.
   - George de la jungla: columpiarse en lianas y soltar en el momento justo.
   - ¡Torpedos a babor!: el cañón gira solo; pulsar para disparar a los barcos pirata.
   - Ready, set, go!: pulsar muy rápido para correr los 100 metros antes de que se acabe la barra. */

/* =====================================================================
   GUERRA DE BOLAS DE NIEVE
   ===================================================================== */
function BolasGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [3, 5, 6, 6][L]; this.maxMiss = [5, 4, 4, 5][L];
  this.tol = [62, 50, 46, 44][L]; this.carga = [1.3, 1.1, 1.0, 0.9][L];
  this.mueve = [0, 45, 95, 135][L]; this.pista = L <= 1;
  this.ground = 600; this.px = 190;
  this.reset();
}
miniDefine(BolasGame, {
  titulo: 'Guerra de Bolas de Nieve',
  intro: ['¡Derriba al muñeco de nieve a bolazos!',
    'Mantén pulsado para cargar la fuerza y suelta para lanzar. Cuanto más cargues, más lejos llega la bola.'],
  falloT: '¡El muñeco resiste!', falloM: function (g) { return 'Han fallado ' + g.miss + ' bolas.'; },
  finT: '¡Muñeco derribado!', finM: function (g) { return 'Le has dado ' + g.hits + ' bolazos y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
BolasGame.prototype.reset = function () {
  this.hits = 0; this.miss = 0; this.cargando = false; this.pow = 0; this.potT = 0; this.ball = null;
  this.splats = []; this.wob = 0; this.sx0 = this.nuevoSitio(); this.flakes = [];
  for (var i = 0; i < 60; i++) this.flakes.push({ x: rand(0, W), y: rand(0, H), v: rand(30, 70), r: rand(1.5, 4) });
};
BolasGame.prototype.nuevoSitio = function () { return rand(600, 1080); };
BolasGame.prototype.snowX = function () { return this.sx0 + Math.sin(this.t * 0.9) * this.mueve; };
BolasGame.prototype.gems = function () { return Math.ceil(this.hits / 2) + (this.miss === 0 && this.hits >= this.target ? 1 : 0); };
BolasGame.prototype.label = function () { return 'Bolazos: ' + this.hits + ' de ' + this.target; };
BolasGame.prototype.frac = function () { return this.hits / this.target; };
BolasGame.prototype.lives = function () { return [this.maxMiss, this.miss]; };
BolasGame.prototype.alcance = function (p) { return this.px + 60 + lerp(120, 1000, p); };
/* Pulsar: empezar a cargar (o, si ya cargaba, lanzar: por si el mando no avisa al soltar). */
BolasGame.prototype.tap = function () {
  if (this.ball) return;
  if (this.cargando) { this.lanzar(); return; }
  this.cargando = true; this.potT = 0; this.pow = 0; Sound.click();
};
BolasGame.prototype.onRelease = function () { if (this.state === 'play' && this.cargando) this.lanzar(); };
BolasGame.prototype.lanzar = function () {
  this.cargando = false;
  var x1 = this.alcance(this.pow);
  this.ball = { x0: this.px + 40, y0: this.ground - 150, x1: x1, y1: this.ground - 80, k: 0, dur: 0.55 + this.pow * 0.45, alto: 120 + this.pow * 160 };
  Sound.swish();
};
BolasGame.prototype.step = function (dt) {
  if (this.cargando) {
    this.potT += dt / this.carga;
    var f = this.potT % 2;
    this.pow = f < 1 ? f : 2 - f;
  }
  var b = this.ball;
  if (b) {
    b.k += dt / b.dur;
    if (b.k >= 1) {
      this.ball = null;
      var sx = this.snowX();
      if (Math.abs(b.x1 - sx) < this.tol) {
        this.hits++; this.wob = 1; Sound.hit(); Sound.gem();
        this.splats.push({ x: sx + rand(-16, 16), y: this.ground - rand(60, 140), k: 0, on: true });
        Particles.burst(sx, this.ground - 100, '#ffffff', 16);
        if (this.hits >= this.target) { this.win(); return; }
        this.sx0 = this.nuevoSitio();
      } else {
        this.miss++; Sound.swish();
        this.splats.push({ x: b.x1, y: this.ground - 4, k: 0, on: false });
        Particles.burst(b.x1, this.ground - 6, '#ffffff', 8);
        if (this.miss >= this.maxMiss) { this.lose(); return; }
      }
    }
  }
};
BolasGame.prototype.anim = function (dt) {
  this.wob = Math.max(0, this.wob - dt * 2);
  for (var i = this.splats.length - 1; i >= 0; i--) { this.splats[i].k += dt; if (this.splats[i].k > 1.2) this.splats.splice(i, 1); }
  for (var j = 0; j < this.flakes.length; j++) {
    var fl = this.flakes[j]; fl.y += fl.v * dt; fl.x += Math.sin(this.t + j) * 10 * dt;
    if (fl.y > H) { fl.y = -5; fl.x = rand(0, W); }
  }
};
BolasGame.prototype.luz3D = ['20,40,80', 0.26];
BolasGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#7fb6e6', '#eef6ff', this.ground, { x: 1080, y: 100, r: 220, ang: 2.2 }, t);
  /* montañas nevadas: cara iluminada a la derecha y en sombra a la izquierda */
  var picos = [[180, 330, 200], [520, 300, 240], [980, 320, 220]];
  for (var pk = 0; pk < picos.length; pk++) {
    var px = picos[pk][0], py = picos[pk][1], an = picos[pk][2];
    c.fillStyle = '#b9cde3'; c.beginPath(); c.moveTo(px - an, 480); c.lineTo(px, py); c.lineTo(px, 480); c.closePath(); c.fill();
    c.fillStyle = '#e4eef9'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + an, 480); c.lineTo(px, 480); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(px - an * 0.3, py + 50); c.lineTo(px, py); c.lineTo(px + an * 0.3, py + 50); c.lineTo(px + an * 0.1, py + 40); c.lineTo(px - 6, py + 56); c.closePath(); c.fill();
  }
  var bz = c.createLinearGradient(0, 380, 0, 500); bz.addColorStop(0, 'rgba(235,245,255,0)'); bz.addColorStop(1, 'rgba(235,245,255,0.8)');
  c.fillStyle = bz; c.fillRect(0, 380, W, 120);
  montes3D(c, [{ y: this.ground, alto: 70, col1: '#e9f2fb', col2: '#d4e3f2', f: 0.006 }], 0, null);
  for (var p = 0; p < 4; p++) { var tx = 380 + p * 260; drawPine(c, tx, this.ground - 28, 0.7); }
  suelo3D(c, this.ground, H, '#e6f0fa', '#ffffff', 0, { tipo: 'piedra', filas: 5, marca1: 'rgba(150,180,215,0.4)', marca2: 'rgba(255,255,255,0.9)' });
  /* muñeco de nieve grande */
  var sx = this.snowX(), w = Math.sin(this.t * 20) * this.wob * 0.12;
  if (this.pista && this.cargando) {
    var ax = this.alcance(this.pow), cerca = Math.abs(ax - sx) < this.tol;
    c.fillStyle = cerca ? 'rgba(46,204,113,0.5)' : 'rgba(30,60,110,0.25)';
    ellipse(c, ax, this.ground + 6, 34, 9); c.fill();
  }
  c.save(); c.translate(sx, this.ground + 6); c.rotate(w);
  var caido = this.state === 'fin';
  if (caido) { c.rotate(Math.min(1.4, this.st * 3)); }
  drawSnowman(c, 0, 0, 2.7, t);
  c.restore();
  for (var i = 0; i < this.splats.length; i++) {
    var sp = this.splats[i]; c.globalAlpha = clamp(1.2 - sp.k, 0, 1);
    c.fillStyle = '#ffffff'; ellipse(c, sp.x, sp.y, 16 + sp.k * 10, 10 + sp.k * 5); c.fill(); outline(c, 1.5);
    c.globalAlpha = 1;
  }
  /* jugador y barra de fuerza */
  drawCharacter(c, this.p.id, this.px, this.ground, 0.95, { t: t, pose: this.cargando ? 'up' : (this.ball ? 'wave' : 'idle'), noProp: true, noFx: true });
  var bx = this.px - 110, by = this.ground - 230, bh = 200;
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, bx - 4, by - 4, 34, bh + 8, 12); c.fill();
  var g = c.createLinearGradient(0, by + bh, 0, by);
  g.addColorStop(0, '#2ecc71'); g.addColorStop(0.6, '#f1c40f'); g.addColorStop(1, '#e74c3c');
  c.fillStyle = g; rr(c, bx, by + bh * (1 - this.pow), 26, bh * this.pow + 0.01, 9); c.fill();
  c.strokeStyle = OUT; c.lineWidth = 3; rr(c, bx - 4, by - 4, 34, bh + 8, 12); c.stroke();
  text(c, 'FUERZA', bx + 13, by + bh + 26, 16, '#1b3b5a');
  var b = this.ball;
  if (b) {
    var x = lerp(b.x0, b.x1, b.k), y = lerp(b.y0, b.y1, b.k) - Math.sin(b.k * Math.PI) * b.alto;
    c.fillStyle = '#ffffff'; ellipse(c, x, y, 15, 15); c.fill(); outline(c, 2.2);
  }
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (var j = 0; j < this.flakes.length; j++) { var fl = this.flakes[j]; ellipse(c, fl.x, fl.y, fl.r, fl.r); c.fill(); }
};

/* =====================================================================
   GEORGE DE LA JUNGLA: columpiarse de liana en liana sobre el río.
   ===================================================================== */
function JunglaGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nLianas = [5, 8, 9, 10][L]; this.maxMiss = [5, 4, 3, 3][L];
  this.sep = [300, 330, 355, 375][L]; this.catchR = [58, 46, 42, 38][L]; this.pista = L <= 1;
  this.R = 250; this.amp = 1.0; this.g = 1400; this.ay = 70; this.agua = 640;
  var ch = CHARS[player.id], sk = skel(ch);
  this.cs = 0.75; this.manoDy = (sk.head - sk.r - 4) * this.cs * ch.h;
  this.reset();
}
miniDefine(JunglaGame, {
  titulo: 'George de la jungla',
  intro: ['Cruza el río de los cocodrilos columpiándote de liana en liana.',
    'Pulsa para soltarte cuando vayas hacia delante y vuela hasta la siguiente liana.'],
  falloT: '¡Al agua!', falloM: function (g) { return 'Te has caído al río ' + g.miss + ' veces.'; },
  finT: '¡Qué salto!', finM: function (g) { return 'Has cruzado el río y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
JunglaGame.prototype.reset = function () {
  this.lianas = [];
  for (var i = 0; i <= this.nLianas; i++) this.lianas.push(220 + i * this.sep);
  this.meta = this.lianas[this.nLianas] + this.sep - 80;
  this.cur = 0; this.miss = 0; this.llegadas = 0;
  this.th = -this.amp; this.w = 0; this.vuela = false; this.cae = 0; this.camX = 0;
  this.x = 0; this.y = 0; this.vx = 0; this.vy = 0;
};
JunglaGame.prototype.gems = function () { return Math.ceil(this.llegadas / 2) + (this.state === 'fin' && this.miss === 0 ? 1 : 0); };
JunglaGame.prototype.label = function () { return 'Lianas: ' + this.llegadas + ' de ' + this.nLianas; };
JunglaGame.prototype.frac = function () { return this.llegadas / this.nLianas; };
JunglaGame.prototype.lives = function () { return [this.maxMiss, this.miss]; };
JunglaGame.prototype.mano = function () {
  var ax = this.lianas[this.cur];
  return [ax + Math.sin(this.th) * this.R, this.ay + Math.cos(this.th) * this.R];
};
JunglaGame.prototype.tap = function () {
  if (this.vuela || this.cae > 0) return;
  var m = this.mano();
  this.x = m[0]; this.y = m[1];
  this.vx = this.R * this.w * Math.cos(this.th); this.vy = -this.R * this.w * Math.sin(this.th);
  this.vuela = true; Sound.jump();
};
/* ¿Llegaría a la siguiente liana (o a la meta) si se suelta ahora? Para la pista de los peques. */
JunglaGame.prototype.prevision = function () {
  var m = this.mano(), x = m[0], y = m[1];
  var vx = this.R * this.w * Math.cos(this.th), vy = -this.R * this.w * Math.sin(this.th);
  for (var i = 0; i < 150; i++) {
    x += vx / 60; vy += this.g / 60; y += vy / 60;
    if (this.agarra(x, y) >= 0) return true;
    if (y > this.agua) return false;
  }
  return false;
};
/* Devuelve el índice de la liana que se agarra en (x, y), nLianas+1 si es la meta, o -1. */
JunglaGame.prototype.agarra = function (x, y) {
  var sig = this.cur + 1;
  if (sig <= this.nLianas) {
    var lx = this.lianas[sig] + Math.sin(this.t * 1.3 + sig) * 6;
    if (Math.abs(x - lx) < this.catchR && y > this.ay + 50 && y < this.ay + this.R + 30) return sig;
  } else { var pies = y - this.manoDy; if (x > this.meta - 40 && pies > 490 && pies < 590) return this.nLianas + 1; }
  return -1;
};
JunglaGame.prototype.step = function (dt) {
  if (this.cae > 0) {
    this.cae -= dt;
    if (this.cae <= 0) { this.th = -this.amp; this.w = 0; }
    return;
  }
  if (!this.vuela) {
    this.w += -(this.g / this.R) * Math.sin(this.th) * dt;
    this.th += this.w * dt;
  } else {
    this.x += this.vx * dt; this.vy += this.g * dt; this.y += this.vy * dt;
    var k = this.agarra(this.x, this.y);
    if (k > this.nLianas) {
      this.vuela = false; this.llegadas = this.nLianas; this.enMeta = true; Sound.ok(); this.win(); return;
    }
    if (k >= 0) {
      this.cur = k; this.vuela = false; this.llegadas = k; Sound.step(); Sound.gem();
      var ax = this.lianas[k];
      this.th = clamp(Math.atan2(this.x - ax, this.y - this.ay), -this.amp, this.amp);
      this.w = Math.sqrt(Math.max(0, 2 * this.g / this.R * (Math.cos(this.th) - Math.cos(this.amp))));
      Particles.burst(this.x, this.y, '#7bd389', 8);
    } else if (this.y > this.agua) {
      this.vuela = false; this.miss++; Sound.hit(); this.shake = 0.6;
      Particles.burst(this.x, this.agua, '#9fe1ff', 18);
      if (this.miss >= this.maxMiss) { this.lose(); return; }
      this.cae = 1.0;
    }
  }
};
JunglaGame.prototype.anim = function (dt) {
  var px = this.vuela ? this.x : this.mano()[0];
  if (this.enMeta) px = this.meta;
  this.camX += (clamp(px - 420, 0, this.meta - 900) - this.camX) * Math.min(1, dt * 4);
};
JunglaGame.prototype.luz3D = ['10,30,10', 0.3];
JunglaGame.prototype.world = function (c) {
  var t = this.t, cx = this.camX;
  cielo3D(c, '#6cbf9c', '#e2f5cc', 500, { x: 980, y: 80, r: 240, ang: 2.0 }, t);
  montes3D(c, [{ y: 400, alto: 130, col1: '#8fbf96', col2: '#a9d2a4', f: 0.004, v: 0.1 }, { y: 460, alto: 120, col1: '#5a9a4e', col2: '#6fae5a', f: 0.007, v: 0.2 }], cx, '220,245,215');
  for (var h = 0; h < 8; h++) {
    var hx = ((h * 260 - cx * 0.3) % 2080 + 2080) % 2080 - 200;
    var hg = c.createRadialGradient(hx + 50, 400, 20, hx, 470, 190);
    hg.addColorStop(0, '#6fae4a'); hg.addColorStop(1, '#2a5f28');
    c.fillStyle = hg; ellipse(c, hx, 470, 180, 110); c.fill();
  }
  /* río con cocodrilos: brillante a lo lejos y oscuro y profundo cerca */
  var g = c.createLinearGradient(0, this.agua - 30, 0, H);
  g.addColorStop(0, '#7cc6d8'); g.addColorStop(0.25, '#2c8fb3'); g.addColorStop(1, '#0f4a62');
  c.fillStyle = g; c.fillRect(0, this.agua - 30, W, H);
  c.fillStyle = 'rgba(30,80,40,0.3)'; c.fillRect(0, this.agua - 30, W, 10);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  for (var wv = 0; wv < 10; wv++) { var wx = ((wv * 170 - cx - t * 30) % 1700 + 1700) % 1700 - 100; ellipse(c, wx, this.agua - 18 + (wv % 2) * 26, 50, 4); c.fill(); }
  for (var cc = 0; cc < 5; cc++) {
    var kx = 340 + cc * 520 - cx + Math.sin(t * 0.7 + cc) * 40;
    if (kx < -100 || kx > W + 100) continue;
    drawCroc(c, kx, this.agua - 18, t + cc);
  }
  c.save(); c.translate(-cx, 0);
  /* árbol de salida y de meta */
  var tk = c.createLinearGradient(-60, 0, 60, 0); tk.addColorStop(0, '#8a5a34'); tk.addColorStop(0.6, '#6b4226'); tk.addColorStop(1, '#3a2212');
  c.fillStyle = tk; c.fillRect(-60, 0, 120, 560);
  var cg0 = c.createRadialGradient(40, 0, 10, 0, 40, 180); cg0.addColorStop(0, '#5fa84a'); cg0.addColorStop(1, '#1f4d1c');
  c.fillStyle = cg0; ellipse(c, 0, 40, 170, 90); c.fill();
  var tk2 = c.createLinearGradient(this.meta - 10, 0, this.meta + 190, 0); tk2.addColorStop(0, '#8a5a34'); tk2.addColorStop(0.6, '#6b4226'); tk2.addColorStop(1, '#3a2212');
  c.fillStyle = tk2; c.fillRect(this.meta - 10, 0, 200, 560);
  c.fillStyle = '#8d5a33'; rr(c, this.meta - 70, 540, 300, 30, 10); c.fill(); outline(c, 3);
  c.fillStyle = '#2e6b2a'; ellipse(c, this.meta + 90, 40, 220, 100); c.fill();
  text(c, 'META', this.meta + 60, 600, 30, '#ffe066', { stroke: '#2a1a08', strokeW: 6 });
  /* rama de arriba */
  c.fillStyle = '#5a3a1e'; c.fillRect(-60, this.ay - 26, this.meta + 120, 22);
  for (var lf = 0; lf < (this.meta + 200) / 90; lf++) drawLeaf(c, lf * 90 - 40, this.ay - 18 + (lf % 2) * 10, 46, (lf % 2 ? 2.6 : 0.4), lf % 2 ? '#3d8a2c' : '#2f6b22');
  /* lianas */
  for (var i = 0; i <= this.nLianas; i++) {
    var ax = this.lianas[i], agarrada = i === this.cur && !this.vuela && this.cae <= 0;
    var ex, ey;
    if (agarrada) { var m = this.mano(); ex = m[0]; ey = m[1]; }
    else { ex = ax + Math.sin(t * 1.3 + i) * 6; ey = this.ay + this.R; }
    c.strokeStyle = OUT; c.lineWidth = 9; c.beginPath(); c.moveTo(ax, this.ay); c.lineTo(ex, ey); c.stroke();
    c.strokeStyle = i <= this.llegadas ? '#58a23a' : '#7bc84f'; c.lineWidth = 5; c.stroke();
    drawLeaf(c, lerp(ax, ex, 0.5) + 6, lerp(this.ay, ey, 0.5), 22, 0.5, '#4f9a32');
    if (i === this.cur + 1 && i <= this.nLianas) { c.strokeStyle = 'rgba(255,240,120,0.8)'; c.lineWidth = 3; ellipse(c, ex, ey - 40, this.catchR, 60); c.stroke(); }
  }
  /* jugador */
  var px, py, ang = 0;
  if (this.cae > 0) { px = this.x; py = this.agua + 20; }
  else if (this.vuela || this.enMeta) { px = this.enMeta ? this.meta + 60 : this.x; py = this.enMeta ? 540 : this.y; ang = this.enMeta ? 0 : clamp(this.vx / 900, -0.5, 0.5); }
  else { var mm = this.mano(); px = mm[0]; py = mm[1]; ang = -this.th; }
  if (this.cae <= 0) {
    c.save(); c.translate(px, py); c.rotate(ang);
    drawCharacter(c, this.p.id, 0, this.enMeta ? this.manoDy * 0 : -this.manoDy, this.cs, { t: t, pose: this.enMeta ? 'wave' : (this.vuela ? 'jump' : 'up'), noProp: true, noFx: true });
    c.restore();
  } else {
    c.fillStyle = 'rgba(255,255,255,0.8)'; ellipse(c, px, this.agua - 10, 60 * this.cae, 14); c.fill();
  }
  if (this.pista && !this.vuela && this.cae <= 0 && this.state === 'play' && this.w > 0 && this.prevision()) {
    var m2 = this.mano();
    text(c, '¡SUELTA!', m2[0], m2[1] - 170, 34, '#2ecc71', { stroke: '#0b3d1e', strokeW: 7 });
  }
  c.restore();
};
function drawCroc(c, x, y, t) {
  var jaw = Math.max(0, Math.sin(t * 1.7)) * 0.35;
  c.save(); c.translate(x, y);
  c.fillStyle = '#4c8a2e';
  ellipse(c, 0, 0, 70, 14); c.fill(); outline(c, 2.5);
  c.save(); c.translate(-56, -2); c.rotate(-jaw);
  rr(c, -60, -10, 62, 14, 6); c.fill(); outline(c, 2);
  c.restore();
  c.fillStyle = '#fff'; for (var i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-110 + i * 11, 2); c.lineTo(-105 + i * 11, 8); c.lineTo(-100 + i * 11, 2); c.fill(); }
  c.fillStyle = '#4c8a2e'; ellipse(c, -40, -12, 9, 8); c.fill(); outline(c, 2);
  c.fillStyle = '#ffeb3b'; ellipse(c, -40, -13, 5, 5); c.fill();
  c.fillStyle = '#111'; ellipse(c, -40, -13, 1.6, 4); c.fill();
  c.fillStyle = '#3b6e22'; for (var b = 0; b < 5; b++) { ellipse(c, -10 + b * 14, -11, 5, 4); c.fill(); }
  c.restore();
}

/* =====================================================================
   ¡TORPEDOS A BABOR!: el tubo del submarino gira solo; pulsa para disparar.
   ===================================================================== */
function PiratasGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [4, 7, 8, 9][L]; this.maxMiss = [6, 5, 4, 3][L];
  this.giro = [1.1, 1.65, 1.95, 2.25][L]; this.vBarco = [[60, 100], [100, 160], [120, 190], [140, 220]][L];
  this.sea = 300; this.pivX = 640; this.pivY = 640; this.vT = 620;
  this.reset();
}
miniDefine(PiratasGame, {
  titulo: '¡Torpedos a babor!',
  intro: ['Los piratas navegan por encima de tu submarino. El tubo lanzatorpedos gira solo.',
    'Pulsa para disparar cuando apunte bien. ¡Ojo: el barco se mueve mientras el torpedo sube!'],
  falloT: '¡Se escapan los piratas!', falloM: function (g) { return 'Han fallado ' + g.miss + ' torpedos.'; },
  finT: '¡Piratas a pique!', finM: function (g) { return 'Has hundido ' + g.hits + ' barcos pirata y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
PiratasGame.prototype.reset = function () {
  this.ships = []; this.torp = null; this.hits = 0; this.miss = 0; this.cool = 0; this.spawnT = 0; this.ph = 0;
  this.bubbles = [];
};
PiratasGame.prototype.gems = function () { return Math.ceil(this.hits / 2) + (this.miss === 0 && this.hits >= this.target ? 1 : 0); };
PiratasGame.prototype.label = function () { return 'Barcos hundidos: ' + this.hits + ' de ' + this.target; };
PiratasGame.prototype.frac = function () { return this.hits / this.target; };
PiratasGame.prototype.lives = function () { return [this.maxMiss, this.miss]; };
PiratasGame.prototype.angulo = function () { return Math.sin(this.ph) * 1.0; };
PiratasGame.prototype.tap = function () {
  if (this.torp || this.cool > 0) return;
  var a = this.angulo();
  this.torp = { x: this.pivX + Math.sin(a) * 70, y: this.pivY - Math.cos(a) * 70, vx: Math.sin(a) * this.vT, vy: -Math.cos(a) * this.vT, a: a };
  Sound.drum(); Sound.swish();
};
PiratasGame.prototype.step = function (dt) {
  this.ph += this.giro * dt; this.cool -= dt;
  this.spawnT -= dt;
  var vivos = 0;
  for (var i = 0; i < this.ships.length; i++) if (!this.ships[i].hundido) vivos++;
  if (this.spawnT <= 0 && vivos < 3) {
    var dir = Math.random() < 0.5 ? 1 : -1;
    this.ships.push({ x: dir > 0 ? -120 : W + 120, dir: dir, v: rand(this.vBarco[0], this.vBarco[1]), hundido: false, k: 0, bob: rand(0, 6), w: 150 });
    this.spawnT = rand(1.4, 2.4);
  }
  for (var j = this.ships.length - 1; j >= 0; j--) {
    var s = this.ships[j];
    if (s.hundido) { s.k += dt; if (s.k > 1.6) this.ships.splice(j, 1); continue; }
    s.x += s.dir * s.v * dt;
    if (s.x < -200 || s.x > W + 200) this.ships.splice(j, 1);
  }
  var tp = this.torp;
  if (tp) {
    tp.x += tp.vx * dt; tp.y += tp.vy * dt;
    if (Math.random() < 0.6) this.bubbles.push({ x: tp.x, y: tp.y, k: 0 });
    if (tp.y <= this.sea + 6) {
      this.torp = null; this.cool = 0.25;
      var hit = null;
      for (var k = 0; k < this.ships.length; k++) {
        var sh = this.ships[k];
        if (!sh.hundido && Math.abs(sh.x - tp.x) < sh.w / 2) { hit = sh; break; }
      }
      if (hit) {
        hit.hundido = true; hit.k = 0; this.hits++; Sound.hit(); Sound.gem(); this.shake = 0.5;
        Particles.burst(tp.x, this.sea - 30, '#ff9f1c', 22); Particles.burst(tp.x, this.sea - 10, '#ffffff', 14);
        if (this.hits >= this.target) { this.win(); return; }
      } else {
        this.miss++; Sound.swish(); Particles.burst(tp.x, this.sea, '#bfe9ff', 14);
        if (this.miss >= this.maxMiss) { this.lose(); return; }
      }
    } else if (tp.x < -40 || tp.x > W + 40) {
      this.torp = null; this.miss++;
      if (this.miss >= this.maxMiss) { this.lose(); return; }
    }
  }
};
PiratasGame.prototype.anim = function (dt) {
  for (var i = this.bubbles.length - 1; i >= 0; i--) { var b = this.bubbles[i]; b.k += dt; b.y -= 40 * dt; if (b.k > 0.8) this.bubbles.splice(i, 1); }
};
PiratasGame.prototype.luz3D = ['0,20,40', 0.32];
PiratasGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#4aa6e2', '#e0f4ff', this.sea, { x: 300, y: 80, r: 220, ang: 1.0 }, t);
  for (var n = 0; n < 4; n++) { var nx = ((n * 360 + t * 12) % 1600) - 160; nube3D(c, nx + 20, 86 + (n % 2) * 40, 0.85); }
  /* isla con su sombra y palmera */
  c.fillStyle = 'rgba(10,60,90,0.35)'; ellipse(c, 1150, this.sea + 10, 150, 14); c.fill();
  var ig = c.createLinearGradient(0, this.sea - 26, 0, this.sea + 10); ig.addColorStop(0, '#ecd08a'); ig.addColorStop(1, '#b8924a');
  c.fillStyle = ig; ellipse(c, 1150, this.sea + 4, 140, 30); c.fill();
  c.fillStyle = '#5fa84a'; ellipse(c, 1110, this.sea - 16, 40, 12); c.fill();
  c.fillStyle = '#7a5230'; c.fillRect(1146, this.sea - 120, 8, 120); drawLeaf(c, 1150, this.sea - 120, 60, -2.5, '#2f8a3a'); drawLeaf(c, 1150, this.sea - 120, 60, -0.6, '#3d9a42'); drawLeaf(c, 1150, this.sea - 120, 55, -1.6, '#4caf50');
  /* mar: brillo del sol, olas que se agrandan hacia delante y luz bajo el agua */
  var g = c.createLinearGradient(0, this.sea, 0, H);
  g.addColorStop(0, '#5bb8e0'); g.addColorStop(0.15, '#1f8fc4'); g.addColorStop(1, '#06273d');
  c.fillStyle = g; c.fillRect(0, this.sea, W, H - this.sea);
  for (var gl = 0; gl < 8; gl++) { c.fillStyle = 'rgba(255,250,220,' + (0.5 - gl * 0.05) + ')'; ellipse(c, 300 + Math.sin(t * 2 + gl * 1.4) * 8, this.sea + 4 + gl * gl * 1.4, 10 + gl * 6, 1.5 + gl * 0.3); c.fill(); }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (var r = 0; r < 6; r++) { var rx = 100 + r * 220 + Math.sin(t * 0.4 + r) * 20; c.fillStyle = 'rgba(120,210,255,0.07)'; c.beginPath(); c.moveTo(rx, this.sea); c.lineTo(rx + 40, this.sea); c.lineTo(rx - 20, H); c.lineTo(rx - 90, H); c.closePath(); c.fill(); }
  c.restore();
  /* barcos */
  for (var i = 0; i < this.ships.length; i++) {
    var s = this.ships[i], hund = s.hundido ? s.k : 0;
    drawPirateShip(c, s.x, this.sea + Math.sin(t * 2 + s.bob) * 3 + hund * 70, s.dir, hund * 0.6 * s.dir, 1 - hund / 1.6);
  }
  c.fillStyle = 'rgba(255,255,255,0.7)';
  for (var w = 0; w < 12; w++) { var wx = ((w * 120 - t * 40) % 1440 + 1440) % 1440 - 80; ellipse(c, wx, this.sea + 2, 34, 4); c.fill(); }
  /* línea de puntería */
  if (this.state === 'play' && !this.torp) {
    var a = this.angulo(), dist = (this.pivY - this.sea) / Math.cos(a);
    c.strokeStyle = 'rgba(255,240,120,0.85)'; c.lineWidth = 4; c.setLineDash([12, 12]);
    c.beginPath(); c.moveTo(this.pivX + Math.sin(a) * 80, this.pivY - Math.cos(a) * 80); c.lineTo(this.pivX + Math.sin(a) * dist, this.sea); c.stroke(); c.setLineDash([]);
    c.strokeStyle = 'rgba(255,240,120,0.9)'; c.lineWidth = 3; ellipse(c, this.pivX + Math.sin(a) * dist, this.sea, 22, 7); c.stroke();
  }
  for (var b = 0; b < this.bubbles.length; b++) { var bb = this.bubbles[b]; c.strokeStyle = 'rgba(255,255,255,' + (0.8 - bb.k) + ')'; c.lineWidth = 2; ellipse(c, bb.x, bb.y, 4, 4); c.stroke(); }
  var tp = this.torp;
  if (tp) {
    c.save(); c.translate(tp.x, tp.y); c.rotate(tp.a);
    c.fillStyle = '#5b6770'; rr(c, -7, -26, 14, 52, 7); c.fill(); outline(c, 2);
    c.fillStyle = '#e74c3c'; ellipse(c, 0, -24, 7, 7); c.fill();
    c.restore();
  }
  drawSubmarine(c, this.pivX, this.pivY, this.angulo(), this.p, t);
};
function drawPirateShip(c, x, y, dir, rot, alpha) {
  c.save(); c.globalAlpha = clamp(alpha, 0, 1); c.translate(x, y); c.rotate(rot); c.scale(dir, 1);
  c.fillStyle = '#6d4022';
  c.beginPath(); c.moveTo(-80, -30); c.lineTo(80, -30); c.lineTo(62, 6); c.lineTo(-64, 6); c.closePath(); c.fill(); outline(c, 3);
  c.fillStyle = '#8a5530'; c.fillRect(-76, -28, 152, 8);
  c.fillStyle = '#3a2412'; c.fillRect(-4, -150, 8, 122);
  c.fillStyle = '#1d1d1d';
  c.beginPath(); c.moveTo(-50, -140); c.quadraticCurveTo(0, -125, 50, -140); c.lineTo(46, -50); c.quadraticCurveTo(0, -38, -46, -50); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#fff'; ellipse(c, 0, -102, 12, 11); c.fill();
  c.fillStyle = '#1d1d1d'; ellipse(c, -4, -104, 3, 3); c.fill(); ellipse(c, 4, -104, 3, 3); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(-16, -80); c.lineTo(16, -66); c.moveTo(16, -80); c.lineTo(-16, -66); c.stroke();
  c.fillStyle = '#1d1d1d'; c.beginPath(); c.moveTo(4, -150); c.lineTo(30, -158); c.lineTo(4, -166); c.closePath(); c.fill();
  c.fillStyle = '#111'; for (var i = 0; i < 3; i++) { ellipse(c, -40 + i * 40, -14, 6, 6); c.fill(); }
  c.restore();
}
function drawSubmarine(c, x, y, a, p, t) {
  c.save(); c.translate(x, y);
  c.save(); c.rotate(a);
  c.fillStyle = '#ffcf33'; rr(c, -16, -86, 32, 80, 10); c.fill(); outline(c, 3);
  c.fillStyle = '#3a3a3a'; ellipse(c, 0, -86, 16, 6); c.fill();
  c.restore();
  c.fillStyle = '#ffcf33'; ellipse(c, 0, 30, 150, 54); c.fill(); outline(c, 3.5);
  c.fillStyle = '#f2b705'; rr(c, -40, -20, 80, 40, 14); c.fill(); outline(c, 3);
  for (var i = -1; i <= 1; i++) {
    c.fillStyle = '#9fd8ff'; ellipse(c, i * 70, 32, 20, 20); c.fill(); outline(c, 3);
  }
  c.save(); c.beginPath(); ellipse(c, 0, 32, 20, 20); c.clip();
  drawPortrait(c, p.id, 0, 34, 22, t);
  c.restore();
  c.restore();
}

/* =====================================================================
   READY, SET, GO!: 100 metros lisos pulsando muy rápido.
   ===================================================================== */
function CarreraGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.limite = [17, 15, 14, 13][L];
  this.ritmo = [2.6, 3.4, 4.1, 5.9][L];            /* pulsaciones por segundo para llegar justo (más suave para Ewan y Adelyn) */
  this.frena = 1.5; this.dv = (100 / (this.limite - 2.2)) * this.frena / this.ritmo;
  var otros = [], k;
  for (k in CHARS) if (k !== player.id) otros.push(k);
  this.rivales = shuffle(otros);   /* corren todos los demás */
  this.reset();
}
miniDefine(CarreraGame, {
  titulo: 'Ready, set, go!',
  intro: ['¡Los 100 metros lisos de los Juegos Olímpicos! Llega a la meta antes de que se acabe la barra de tiempo.',
    'Cuando oigas «¡Ya!», pulsa muy, muy rápido: cada pulsación es una zancada.'],
  falloT: '¡Se acabó el tiempo!', falloM: function (g) { return 'Te faltaron ' + Math.ceil(100 - g.dist) + ' metros.'; },
  finT: '¡Medalla!', finM: function (g) { return 'Has llegado ' + ['primero', 'segundo', 'tercero', 'cuarto', 'quinto', 'sexto'][g.puesto - 1] + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
CarreraGame.prototype.reset = function () {
  this.dist = 0; this.v = 0; this.reloj = 0; this.cuenta = 0; this.fase = -1; this.puesto = 1; this.paso = 0;
  this.rv = [];
  /* dos rivales rápidos (como antes) y el resto más lentos, para que las medallas cuesten lo mismo */
  for (var i = 0; i < this.rivales.length; i++) this.rv.push({ d: 0, v: 100 / (this.limite * (i < 2 ? rand(0.72, 0.92) : rand(0.95, 1.12))), paso: rand(0, 3), fin: 0 });
  this.rv = shuffle(this.rv);
  this.llegada = 0;
};
CarreraGame.prototype.start = function () { this.cuenta = 0; this.fase = -1; };
CarreraGame.prototype.onRetry = function () { this.start(); };
CarreraGame.prototype.gems = function () { return this.state === 'fin' ? [3, 2, 1][Math.min(2, this.puesto - 1)] : 0; };
CarreraGame.prototype.label = function () { return this.fase < 3 ? '¡Atento a la salida!' : 'Metros: ' + Math.floor(this.dist) + ' de 100'; };
CarreraGame.prototype.frac = function () { return this.dist / 100; };
CarreraGame.prototype.tap = function () {
  if (this.fase < 3) return;
  this.v = Math.min(12, this.v + this.dv); Sound.step();
};
CarreraGame.prototype.step = function (dt) {
  if (this.fase < 3) {
    this.cuenta += dt;
    var f = this.cuenta < 0.6 ? -1 : (this.cuenta < 1.6 ? 0 : (this.cuenta < 2.6 ? 1 : 3));
    if (f !== this.fase) {
      this.fase = f;
      if (f === 0) { Voz.decir(['¡Preparados!']); Sound.click(); }
      else if (f === 1) { Voz.decir(['¡Listos!']); Sound.click(); }
      else if (f === 3) { Voz.decir(['¡Ya!']); Sound.drum(); Sound.tone(880, 0.3, 'square', 0.12); }
    }
    return;
  }
  this.reloj += dt;
  this.v = Math.max(0, this.v - this.v * this.frena * dt);
  this.dist += this.v * dt; this.paso += this.v * dt * 0.9;
  for (var i = 0; i < this.rv.length; i++) {
    var r = this.rv[i];
    if (r.d < 100) { r.d = Math.min(100, r.d + r.v * dt); r.paso += r.v * dt * 0.9; if (r.d >= 100) r.fin = this.reloj; }
  }
  if (this.dist >= 100) {
    this.dist = 100; this.puesto = 1;
    for (var j = 0; j < this.rv.length; j++) if (this.rv[j].d >= 100) this.puesto++;
    Particles.confetti(640, 200, 60); this.win(); return;
  }
  if (this.reloj >= this.limite) this.lose('tiempo');
};
CarreraGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play') return;
  var rest = clamp(1 - this.reloj / this.limite, 0, 1);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, 340, 70, 600, 26, 13); c.fill();
  c.fillStyle = rest > 0.3 ? '#4fc3f7' : '#ff6b6b'; rr(c, 344, 74, Math.max(18, 592 * rest), 18, 9); c.fill();
  text(c, 'TIEMPO', 640, 83, 15, '#fff', { stroke: '#000', strokeW: 3 });
  if (this.fase < 3 && this.fase >= 0) {
    var msg = this.fase === 0 ? '¡Preparados!' : '¡Listos!';
    text(c, msg, 640, 250, 80, '#ffd23f', { title: true, stroke: '#3a1e08', strokeW: 10 });
  } else if (this.fase === 3 && this.reloj < 0.8) {
    text(c, '¡YA!', 640, 250, 110, '#2ecc71', { title: true, stroke: '#0b3d1e', strokeW: 12 });
  }
};
CarreraGame.prototype.luz3D = ['20,10,0', 0.26];
CarreraGame.prototype.world = function (c) {
  var t = this.t, PXM = 64, camX = this.dist * PXM - 380;
  cielo3D(c, '#4fb0f0', '#e0f4ff', 260, { x: 1100, y: 40, r: 200, ang: 2.4 }, t);
  /* tejado del estadio con focos */
  c.fillStyle = '#3a4656'; c.beginPath(); c.moveTo(0, 60); c.lineTo(W, 60); c.lineTo(W, 96); c.lineTo(0, 120); c.closePath(); c.fill();
  for (var fo = 0; fo < 6; fo++) { var fx = 110 + fo * 215; c.fillStyle = '#fffbe0'; rr(c, fx - 18, 74, 36, 12, 4); c.fill(); var fg2 = c.createRadialGradient(fx, 84, 2, fx, 84, 60); fg2.addColorStop(0, 'rgba(255,250,210,0.6)'); fg2.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = fg2; c.fillRect(fx - 60, 30, 120, 110); }
  /* grada con público (en sombra arriba, bajo el tejado) */
  var gg = c.createLinearGradient(0, 120, 0, 290); gg.addColorStop(0, '#3e4a5a'); gg.addColorStop(1, '#6a7a8e');
  c.fillStyle = gg; c.fillRect(0, 120, W, 170);
  c.fillStyle = 'rgba(255,255,255,0.08)'; for (var es = 0; es < 4; es++) c.fillRect(0, 160 + es * 36, W, 3);
  var cols = ['#e74c3c', '#f1c40f', '#3498db', '#2ecc71', '#9b59b6', '#e67e22', '#ecf0f1'];
  for (var row = 0; row < 4; row++) {
    for (var i = 0; i < 34; i++) {
      var sx = ((i * 40 + row * 20 - camX * 0.25) % 1360 + 1360) % 1360 - 40;
      var jump = (this.v > 6 ? Math.abs(Math.sin(t * 8 + i + row)) * 5 : 0);
      c.fillStyle = cols[(i * 3 + row * 5) % cols.length]; ellipse(c, sx, 150 + row * 36 - jump, 12, 14); c.fill();
      c.fillStyle = '#f5cba7'; ellipse(c, sx, 138 + row * 36 - jump, 7, 7); c.fill();
    }
  }
  c.fillStyle = '#2f3b48'; c.fillRect(0, 285, W, 12);
  /* pista */
  var sb = c.createLinearGradient(0, 120, 0, 300); sb.addColorStop(0, 'rgba(0,0,0,0.35)'); sb.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sb; c.fillRect(0, 120, W, 180);
  c.fillStyle = '#3f9a43'; c.fillRect(0, 297, W, 40);
  /* tartán: más claro a lo lejos y más oscuro cerca, con textura */
  var tg = c.createLinearGradient(0, 337, 0, 667); tg.addColorStop(0, '#d0503c'); tg.addColorStop(1, '#a52f22');
  c.fillStyle = tg; c.fillRect(0, 337, W, 330);
  c.fillStyle = 'rgba(80,10,5,0.18)';
  for (var tx2 = 0; tx2 < 60; tx2++) { var ttx = ((tx2 * 89 - camX * 0.9) % 1360 + 1360) % 1360 - 40; ellipse(c, ttx, 350 + (tx2 * 53) % 310, 10, 2); c.fill(); }
  var cg = c.createLinearGradient(0, 667, 0, H); cg.addColorStop(0, '#4caf50'); cg.addColorStop(1, '#2f7f33');
  c.fillStyle = cg; c.fillRect(0, 667, W, 60);
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4;
  var nC = this.rivales.length + 1, aC = 324 / nC;
  for (var l = 0; l <= nC; l++) { c.beginPath(); c.moveTo(0, 340 + l * aC); c.lineTo(W, 340 + l * aC); c.stroke(); }
  for (var m = 0; m <= 100; m += 10) {
    var mx = m * PXM - camX + 120;
    if (mx < -60 || mx > W + 60) continue;
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(mx, 340); c.lineTo(mx, 664); c.stroke();
    text(c, m + ' m', mx, 318, 20, '#fff', { stroke: '#1b5e20', strokeW: 4 });
  }
  var fx = 100 * PXM - camX + 120;
  if (fx > -40 && fx < W + 40) {
    for (var q = 0; q < 18; q++) { c.fillStyle = q % 2 ? '#111' : '#fff'; c.fillRect(fx - 8, 340 + q * 18, 16, 18); }
    text(c, 'META', fx, 290, 34, '#ffd23f', { title: true, stroke: '#3a1e08', strokeW: 6 });
  }
  /* corredores: rivales arriba y abajo, el jugador en medio */
  /* todos en fila, cada uno en su calle; el jugador en la del medio */
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 340 + Math.floor(nC / 2) * aC, W, aC);
  var yo = Math.floor(nC / 2), ri = 0, esc = Math.min(0.85, aC / 88);
  for (var k = 0; k < nC; k++) {
    var esYo = k === yo, R = esYo ? null : this.rv[ri], id = esYo ? this.p.id : this.rivales[ri];
    if (!esYo) ri++;
    var d = esYo ? this.dist : R.d, ph = esYo ? this.paso : R.paso, yC = 340 + (k + 1) * aC - 6;
    var x = d * PXM - camX + 120, corre = this.fase === 3 && (esYo ? this.v > 0.4 : d < 100);
    if (x < -80 || x > W + 80) continue;
    drawCharacter(c, id, x, yC, esYo ? esc : esc * 0.88, { t: corre ? ph : t, pose: corre ? 'run' : 'idle', noProp: true, noFx: !esYo || this.v < 5 });
    if (esYo) text(c, this.p.name, x, yC + 14, 17, '#fff', { stroke: '#000', strokeW: 4 });
  }
};

/* Se juntan con los demás. */
(function () {
  var mas = { bolas: BolasGame, jungla: JunglaGame, piratas: PiratasGame, carrera: CarreraGame };
  for (var k in mas) MINIJUEGOS[k] = mas[k];
})();
