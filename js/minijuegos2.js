'use strict';
/* Más minijuegos de un solo botón (tocar, ESPACIO/ENTER u OK del mando).
   Todos tienen 3 intentos y llaman a alTerminar(huevos de chocolate, superado), como los de minijuegos.js. */

/* ---------- Base común ---------- */
function miniSetup(g, player, onDone) {
  g.p = player; g.onDone = onDone; g.L = nivelDe(player);
  g.t = 0; g.st = 0; g.state = 'intro'; g.tries = 1; g.shake = 0;
}
function miniDefine(Ctor, spec) {
  var P = Ctor.prototype;
  P.spec = spec;
  P.onPress = function () {
    if (this.state === 'intro') { this.state = 'play'; this.st = 0; if (this.start) this.start(); return; }
    if (this.state === 'play') { if (this.tap) this.tap(); return; }
    if (this.state === 'fallo') { miniFailPress(this, this.gems()); return; }
    if (this.state === 'fin' && this.st > 0.8) this.onDone(this.gems(), true);
  };
  P.onRetry = function () { if (this.start) this.start(); };
  P.update = function (dt) {
    this.t += dt; this.st += dt;
    this.shake = Math.max(0, this.shake - dt * 2);
    if (this.anim) this.anim(dt);
    if (this.state === 'play') this.step(dt);
  };
  P.win = function () {
    if (this.state !== 'play') return;
    if (this.onWin) this.onWin();
    this.state = 'fin'; this.st = 0; Sound.ok(); Particles.confetti(640, 300, 60);
  };
  P.lose = function (why) { if (this.state !== 'play') return; this.why = why; miniFail(this); };
  P.draw = function (c) {
    c.save();
    if (this.shake > 0) c.translate(rand(-8, 8) * this.shake, rand(-5, 5) * this.shake);
    this.world(c);
    if (this.luz3D) luz3D(c, this.luz3D[0], this.luz3D[1]);
    c.restore();
    var sp = this.spec;
    miniHUD(c, this.frac(), this.label(), this.gems(), this.p, this.t);
    if (this.lives) { var lv = this.lives(); miniLives(c, lv[0], lv[1]); }
    miniTries(c, this);
    if (this.extraHUD) this.extraHUD(c);
    if (this.state === 'intro') miniPanel(c, sp.titulo, sp.intro, '¡Pulsa para empezar!', this.t);
    else if (this.state === 'fallo') miniFailPanel(c, this, sp.falloT, sp.falloM(this));
    else if (this.state === 'fin') miniPanel(c, sp.finT, [sp.finM(this), lineaFin(this)],
      this.st > 0.8 ? 'Pulsa para continuar' : '', this.t);
  };
}
function skyGrad(c, a, b, h) {
  var g = c.createLinearGradient(0, 0, 0, h || H);
  g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(0, 0, W, h || H);
}

/* ---------- Dibujos de animales y objetos ---------- */
function drawFish(c, x, y, dir, s, col, t) {
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  var w = Math.sin((t || 0) * 10) * 4;
  c.fillStyle = col;
  c.beginPath(); c.moveTo(-16, 0); c.lineTo(-32, -12 + w); c.lineTo(-30, 12 + w); c.closePath(); c.fill(); outline(c, 1.8);
  ellipse(c, 0, 0, 22, 12); c.fill(); outline(c, 2);
  c.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(c, 2, 4, 14, 5); c.fill();
  c.fillStyle = '#fff'; ellipse(c, 12, -3, 4, 4); c.fill();
  c.fillStyle = '#111'; ellipse(c, 13, -3, 2, 2); c.fill();
  c.restore();
}
function drawLizard(c, x, y, ang, s, col, t, run) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  var w = Math.sin(t * (run ? 22 : 4)) * (run ? 0.5 : 0.15);
  c.lineCap = 'round';
  c.strokeStyle = OUT; c.lineWidth = 9;
  c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-36, 14 * w + 6, -60, -4 + 22 * w); c.stroke();
  c.strokeStyle = col; c.lineWidth = 5; c.stroke();
  for (var i = -1; i <= 1; i += 2) {
    for (var j = -1; j <= 1; j += 2) {
      var lx = i * 9, k = (i * j > 0 ? w : -w) * 8;
      limb(c, lx, 0, lx + 4 + k, j * 15, 5.5, OUT); limb(c, lx, 0, lx + 4 + k, j * 15, 3, col);
    }
  }
  c.fillStyle = col; ellipse(c, 0, 0, 17, 7.5); c.fill(); outline(c, 1.6);
  ellipse(c, 20, 0, 8.5, 6.5); c.fill(); outline(c, 1.6);
  c.fillStyle = '#111'; ellipse(c, 22, -3.2, 1.7, 1.7); c.fill(); ellipse(c, 22, 3.2, 1.7, 1.7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(c, 0, -2, 10, 2.5); c.fill();
  c.restore();
}
function drawCrab(c, x, y, s, angry, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var col = angry ? '#e0201f' : '#ffb21f';
  for (var i = 0; i < 3; i++) {
    for (var sd = -1; sd <= 1; sd += 2) {
      var wig = Math.sin(t * 14 + i * 2) * 3;
      limb(c, sd * 12, -10, sd * (24 + i * 6), -1 + wig, 5.5, OUT); limb(c, sd * 12, -10, sd * (24 + i * 6), -1 + wig, 3, col);
    }
  }
  var up = angry ? -34 : -16, snap = angry ? Math.abs(Math.sin(t * 12)) : 0.15;
  for (var a = -1; a <= 1; a += 2) {
    limb(c, a * 14, -18, a * 28, up, 6.5, OUT); limb(c, a * 14, -18, a * 28, up, 3.6, col);
    c.save(); c.translate(a * 30, up - 6);
    c.fillStyle = col;
    c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(a * -10, -6, a * 2, -12); c.lineTo(a * 3, -4 + snap * 3); c.closePath(); c.fill(); outline(c, 1.6);
    c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(a * 12, 0, a * 10, -8 - snap * 6); c.lineTo(a * 4, -2); c.closePath(); c.fill(); outline(c, 1.6);
    c.restore();
  }
  c.fillStyle = col; ellipse(c, 0, -16, 22, 13); c.fill(); outline(c, 2);
  c.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(c, -6, -21, 9, 3.5); c.fill();
  for (var e = -1; e <= 1; e += 2) {
    limb(c, e * 6, -26, e * 8, -36, 4, OUT); limb(c, e * 6, -26, e * 8, -36, 2, col);
    c.fillStyle = '#fff'; ellipse(c, e * 8, -38, 4.5, 4.5); c.fill(); outline(c, 1.4);
    c.fillStyle = '#111'; ellipse(c, e * 8 + 0.8, -38, 2, 2.4); c.fill();
  }
  if (angry) {
    c.strokeStyle = '#e02c2c'; c.lineWidth = 2.5;
    for (var m = -1; m <= 1; m++) { c.beginPath(); c.moveTo(m * 9, -52); c.lineTo(m * 13, -62); c.stroke(); }
  } else {
    c.strokeStyle = OUT; c.lineWidth = 1.6;
    c.beginPath(); c.arc(0, -14, 5, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
  }
  c.restore();
}
function drawJelly(c, x, y, s, t, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = col || '#e991d6'; c.lineWidth = 3; c.lineCap = 'round';
  for (var i = -2; i <= 2; i++) {
    c.beginPath(); c.moveTo(i * 7, 2);
    for (var k = 1; k <= 5; k++) c.lineTo(i * 7 + Math.sin(t * 5 + k + i) * 4, 2 + k * 9);
    c.stroke();
  }
  c.fillStyle = col || '#f3a6e3';
  c.beginPath(); c.moveTo(-24, 4); c.quadraticCurveTo(-26, -26, 0, -28); c.quadraticCurveTo(26, -26, 24, 4);
  c.quadraticCurveTo(12, 0, 0, 5); c.quadraticCurveTo(-12, 0, -24, 4); c.closePath();
  c.globalAlpha = 0.9; c.fill(); c.globalAlpha = 1; outline(c, 2);
  c.fillStyle = 'rgba(255,255,255,0.5)'; ellipse(c, -9, -16, 7, 4, -0.4); c.fill();
  c.fillStyle = '#111'; ellipse(c, -6, -8, 2, 2.6); c.fill(); ellipse(c, 6, -8, 2, 2.6); c.fill();
  c.restore();
}
function drawPumpkin(c, x, y, s, face) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#f57c00';
  ellipse(c, -10, -16, 14, 16); c.fill(); outline(c, 1.8);
  ellipse(c, 10, -16, 14, 16); c.fill(); outline(c, 1.8);
  ellipse(c, 0, -16, 13, 17); c.fill(); outline(c, 1.8);
  c.fillStyle = '#4e7a2a'; rr(c, -3, -38, 6, 8, 2); c.fill();
  if (face) {
    c.fillStyle = '#ffe066';
    c.beginPath(); c.moveTo(-12, -20); c.lineTo(-5, -20); c.lineTo(-8.5, -26); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(12, -20); c.lineTo(5, -20); c.lineTo(8.5, -26); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-11, -12); c.lineTo(11, -12); c.lineTo(6, -6); c.lineTo(0, -9); c.lineTo(-6, -6); c.closePath(); c.fill();
  }
  c.restore();
}
function drawGift(c, x, y, s, col, rib) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col; rr(c, -16, -30, 32, 30, 4); c.fill(); outline(c, 2);
  c.fillStyle = rib; c.fillRect(-3, -30, 6, 30); c.fillRect(-16, -18, 32, 6);
  ellipse(c, -6, -34, 6, 4, 0.5); c.fill(); outline(c, 1.4);
  ellipse(c, 6, -34, 6, 4, -0.5); c.fill(); outline(c, 1.4);
  c.restore();
}
function drawSnowman(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#ffffff';
  ellipse(c, 0, -18, 20, 18); c.fill(); outline(c, 2);
  ellipse(c, 0, -46, 14, 13); c.fill(); outline(c, 2);
  c.fillStyle = '#d32f2f'; rr(c, -14, -36, 28, 6, 3); c.fill();
  c.fillStyle = '#111'; ellipse(c, -5, -49, 1.8, 1.8); c.fill(); ellipse(c, 5, -49, 1.8, 1.8); c.fill();
  c.fillStyle = '#ff8f00'; c.beginPath(); c.moveTo(0, -46); c.lineTo(12, -44); c.lineTo(0, -43); c.closePath(); c.fill();
  c.fillStyle = '#222'; rr(c, -11, -60, 22, 4, 2); c.fill(); rr(c, -7, -72, 14, 13, 2); c.fill();
  c.restore();
}
function drawPenguin(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var w = Math.sin(t * 8) * 0.15;
  c.rotate(w);
  c.fillStyle = '#263238'; ellipse(c, 0, -24, 16, 24); c.fill(); outline(c, 2);
  c.fillStyle = '#fff'; ellipse(c, 0, -20, 10, 17); c.fill();
  c.fillStyle = '#fff'; ellipse(c, -5, -38, 4, 4); c.fill(); ellipse(c, 5, -38, 4, 4); c.fill();
  c.fillStyle = '#111'; ellipse(c, -5, -38, 2, 2); c.fill(); ellipse(c, 5, -38, 2, 2); c.fill();
  c.fillStyle = '#ff9800'; c.beginPath(); c.moveTo(-4, -33); c.lineTo(4, -33); c.lineTo(0, -28); c.closePath(); c.fill();
  ellipse(c, -6, 0, 6, 3); c.fill(); ellipse(c, 6, 0, 6, 3); c.fill();
  c.fillStyle = '#d32f2f'; rr(c, -12, -32, 24, 4, 2); c.fill();
  c.restore();
}
function drawWerewolf(c, x, y, s, t, run) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var ph = run ? Math.sin(t * 14) : 0, fur = '#6d5a4b', dark = '#4a3b30';
  limbO(c, -10, -80, -30 - ph * 22, -4, 15, dark);
  limbO(c, 10, -80, 18 + ph * 22, -4, 15, fur);
  c.fillStyle = dark; ellipse(c, -30 - ph * 22, -4, 13, 6); c.fill(); ellipse(c, 18 + ph * 22, -4, 13, 6); c.fill();
  var cuerpo = function () { c.beginPath(); c.moveTo(-26, -70); c.quadraticCurveTo(-34, -150, 10, -168); c.quadraticCurveTo(44, -160, 30, -70); c.closePath(); };
  c.fillStyle = fur; cuerpo(); c.fill();
  /* camisa de leñador a cuadros */
  c.save(); cuerpo(); c.clip();
  c.fillStyle = '#c62828'; c.fillRect(-45, -152, 90, 90);
  c.fillStyle = 'rgba(25,8,8,0.45)';
  for (var cx = -42; cx < 45; cx += 16) c.fillRect(cx, -152, 7, 90);
  for (var cy = -150; cy < -62; cy += 16) c.fillRect(-45, cy, 90, 7);
  c.strokeStyle = 'rgba(255,225,190,0.45)'; c.lineWidth = 1.4; c.beginPath();
  for (var lx = -35; lx < 45; lx += 16) { c.moveTo(lx, -152); c.lineTo(lx, -62); }
  for (var ly = -143; ly < -62; ly += 16) { c.moveTo(-45, ly); c.lineTo(45, ly); }
  c.stroke();
  /* pelo del pecho asomando por el cuello */
  c.fillStyle = fur; c.beginPath(); c.moveTo(-6, -156); c.lineTo(10, -126); c.lineTo(24, -156); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = OUT; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-20, -152); c.quadraticCurveTo(5, -148, 30, -152); c.moveTo(-6, -154); c.lineTo(10, -126); c.lineTo(24, -154); c.stroke();
  c.fillStyle = '#f5e6c8'; for (var bt = 0; bt < 3; bt++) { ellipse(c, 10, -114 + bt * 15, 2.6, 2.6); c.fill(); }
  cuerpo(); outline(c, 2.6);
  c.fillStyle = '#5d6d7e'; rr(c, -24, -82, 54, 22, 6); c.fill(); outline(c, 2);
  limbO(c, 16, -150, 64 + ph * 10, -120, 12, fur);
  limbO(c, 16, -150, 40 + ph * 5, -135, 14, '#c62828');
  c.strokeStyle = 'rgba(25,8,8,0.45)'; c.lineWidth = 5; c.beginPath(); c.moveTo(24, -146); c.lineTo(31 + ph * 2, -141); c.stroke();
  c.fillStyle = '#f5f0e1';
  for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(66 + ph * 10, -124 + k * 5); c.lineTo(80 + ph * 10, -128 + k * 6); c.lineTo(66 + ph * 10, -119 + k * 5); c.closePath(); c.fill(); }
  c.save(); c.translate(26, -178);
  c.fillStyle = fur;
  c.beginPath(); c.moveTo(-12, -14); c.lineTo(-6, -38); c.lineTo(4, -18); c.closePath(); c.fill(); outline(c, 2);
  c.beginPath(); c.moveTo(4, -18); c.lineTo(14, -38); c.lineTo(18, -12); c.closePath(); c.fill(); outline(c, 2);
  ellipse(c, 0, 0, 24, 20); c.fill(); outline(c, 2.4);
  c.beginPath(); c.moveTo(14, -8); c.lineTo(48, 0); c.lineTo(46, 12); c.lineTo(12, 14); c.closePath(); c.fill(); outline(c, 2.2);
  c.fillStyle = '#111'; ellipse(c, 48, 1, 4, 3.5); c.fill();
  c.fillStyle = '#ffeb3b'; ellipse(c, 10, -6, 5, 4); c.fill();
  c.fillStyle = '#111'; ellipse(c, 11, -6, 2, 3); c.fill();
  c.fillStyle = '#fff';
  for (var tt = 0; tt < 4; tt++) { c.beginPath(); c.moveTo(20 + tt * 7, 13); c.lineTo(23 + tt * 7, 20); c.lineTo(26 + tt * 7, 13); c.closePath(); c.fill(); }
  c.restore();
  c.restore();
}
function drawSkeleton(c, x, y, s, t, run) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var ph = run ? Math.sin(t * 14 + 1.5) : 0, b = '#f4f1e6';
  limbO(c, -4, -70, -20 - ph * 18, -2, 6, b);
  limbO(c, 4, -70, 16 + ph * 18, -2, 6, b);
  limbO(c, 0, -72, 0, -130, 6, b);
  for (var r = 0; r < 4; r++) { limb(c, -16 + r, -122 + r * 11, 16 - r, -122 + r * 11, 7, OUT); limb(c, -16 + r, -122 + r * 11, 16 - r, -122 + r * 11, 3.5, b); }
  limbO(c, -2, -128, 40 + ph * 8, -100, 5, b);
  limbO(c, 2, -128, -26 - ph * 8, -96, 5, b);
  c.fillStyle = b; ellipse(c, 2, -70, 16, 7); c.fill(); outline(c, 2);
  var jaw = Math.abs(Math.sin(t * 10)) * 4;
  c.fillStyle = b; ellipse(c, 6, -152, 18, 17); c.fill(); outline(c, 2.2);
  rr(c, -2, -140 + jaw, 20, 8, 3); c.fill(); outline(c, 1.6);
  c.fillStyle = '#222'; ellipse(c, 2, -154, 5, 6); c.fill(); ellipse(c, 14, -154, 5, 6); c.fill();
  c.beginPath(); c.moveTo(8, -146); c.lineTo(6, -142); c.lineTo(10, -142); c.closePath(); c.fill();
  c.restore();
}
function drawConstantina(c, x, y, s, t, o) {
  o = o || {};
  c.save(); c.translate(x, y); c.scale(s, s);
  var skin = '#f3d0bb', tap = o.tap || 0;
  /* piernas y zapatillas */
  limbO(c, -8, -70, -10, -6, 10, '#f6c6cf'); limbO(c, 8, -70, 10, -6, 10, '#f6c6cf');
  c.fillStyle = '#f48fb1'; ellipse(c, -12, -4, 10, 5); c.fill(); outline(c, 1.6); ellipse(c, 12, -4, 10, 5); c.fill(); outline(c, 1.6);
  /* bastón que marca el ritmo */
  var ang = -0.25 + tap * 0.25;
  c.save(); c.translate(38, -100); c.rotate(ang);
  limb(c, 0, 0, 0, 100, 7, OUT); limb(c, 0, 0, 0, 100, 4, '#7b4a22');
  c.fillStyle = '#d4a548'; ellipse(c, 0, 0, 6, 6); c.fill(); outline(c, 1.4);
  c.restore();
  /* falda de gasa */
  c.fillStyle = '#c39bd3';
  c.beginPath(); c.moveTo(-20, -112); c.quadraticCurveTo(-46, -70, -44, -52); c.quadraticCurveTo(0, -42, 44, -52); c.quadraticCurveTo(46, -70, 20, -112); c.closePath();
  c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1; outline(c, 2.2);
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2;
  for (var f = -2; f <= 2; f++) { c.beginPath(); c.moveTo(f * 6, -108); c.lineTo(f * 15, -54); c.stroke(); }
  /* cuerpo */
  c.fillStyle = '#2b2b3a'; rr(c, -20, -168, 40, 60, 12); c.fill(); outline(c, 2.4);
  /* brazos: uno en alto, elegante; otro sujeta el bastón */
  var wave = Math.sin(t * 2) * 6;
  limbO(c, -16, -160, -40, -196 + wave, 8, skin);
  c.fillStyle = skin; ellipse(c, -42, -200 + wave, 6, 6); c.fill(); outline(c, 1.6);
  limbO(c, 16, -160, 36, -104, 8, skin);
  c.fillStyle = skin; ellipse(c, 38, -100, 6, 6); c.fill(); outline(c, 1.6);
  /* cuello y colgante */
  c.fillStyle = skin; rr(c, -6, -186, 12, 22, 4); c.fill(); outline(c, 1.8);
  c.strokeStyle = '#d4a548'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -172, 7, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
  c.fillStyle = '#ff6fa8'; ellipse(c, 0, -164, 2.6, 2.6); c.fill();
  /* cabeza: profesora joven con coleta castaña */
  var hy = -206, pelo = '#7a4a2a', brillo = '#ad7a4f', sw = Math.sin(t * 2.4) * 3;
  /* coleta (detrás de la cabeza, se balancea) */
  c.fillStyle = pelo;
  c.beginPath(); c.moveTo(10, hy - 20);
  c.bezierCurveTo(34 + sw * 0.4, hy - 22, 36 + sw, hy + 8, 26 + sw * 1.4, hy + 34);
  c.quadraticCurveTo(22 + sw, hy + 12, 12, hy - 6); c.closePath(); c.fill(); outline(c, 2);
  c.strokeStyle = brillo; c.lineWidth = 2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(18, hy - 14); c.quadraticCurveTo(28 + sw * 0.5, hy + 2, 26 + sw, hy + 20); c.stroke();
  c.fillStyle = '#c39bd3'; ellipse(c, 13, hy - 17, 4.5, 5.5); c.fill(); outline(c, 1.4);
  c.fillStyle = skin; ellipse(c, 0, hy, 21, 23); c.fill(); outline(c, 2.4);
  /* flequillo y pelo recogido */
  c.fillStyle = pelo;
  c.beginPath(); c.moveTo(-22, hy + 2); c.quadraticCurveTo(-23, hy - 27, 0, hy - 26); c.quadraticCurveTo(23, hy - 27, 22, hy + 2);
  c.quadraticCurveTo(18, hy - 12, 4, hy - 15); c.quadraticCurveTo(-8, hy - 8, -18, hy - 10); c.quadraticCurveTo(-21, hy - 4, -22, hy + 2);
  c.closePath(); c.fill(); outline(c, 2);
  c.strokeStyle = brillo; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-12, hy - 21); c.quadraticCurveTo(0, hy - 25, 12, hy - 21); c.stroke();
  /* ojos grandes con pestañas */
  var parp = (t % 3.4) < 0.12;
  for (var e = -1; e <= 1; e += 2) {
    var ex = e * 8;
    if (parp) { limb(c, ex - 4, hy + 2, ex + 4, hy + 2, 1.8, OUT); continue; }
    c.fillStyle = '#fff'; ellipse(c, ex, hy + 1, 5, 6); c.fill(); outline(c, 1.4);
    c.fillStyle = '#5b3b23'; ellipse(c, ex + 0.6, hy + 2, 3.3, 3.9); c.fill();
    c.fillStyle = '#140d08'; ellipse(c, ex + 0.6, hy + 2.3, 1.7, 2); c.fill();
    c.fillStyle = '#fff'; ellipse(c, ex + 1.8, hy + 0.5, 1.2, 1.2); c.fill();
    limb(c, ex + e * 4, hy - 3.5, ex + e * 6.5, hy - 5.5, 1.4, OUT);
  }
  c.fillStyle = shade(pelo, -0.2);
  for (var bs = -1; bs <= 1; bs += 2) { c.beginPath(); c.moveTo(bs * 3, hy - 7); c.quadraticCurveTo(bs * 8, hy - 11, bs * 13, hy - 7); c.quadraticCurveTo(bs * 8, hy - 9, bs * 3, hy - 6); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(240,100,110,0.35)'; ellipse(c, -13, hy + 10, 4.5, 3); c.fill(); ellipse(c, 13, hy + 10, 4.5, 3); c.fill();
  c.strokeStyle = '#a8323c'; c.lineWidth = 2.4;
  c.beginPath();
  if (o.sad) c.arc(0, hy + 18, 6, 1.15 * Math.PI, 1.85 * Math.PI); else c.arc(0, hy + 10, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  c.stroke();
  c.restore();
}

/* =====================================================================
   PESCA PESCA: pescar en el estanque de Cessy.
   El anzuelo sube y baja solo; se pulsa cuando un pez pasa junto a él.
   ===================================================================== */
function PescaGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [3, 6, 7, 8][L]; this.maxMiss = [5, 4, 3, 3][L];
  this.fishV = [70, 135, 155, 180][L]; this.hookP = [3.6, 2.6, 2.2, 1.9][L];
  this.reset();
}
miniDefine(PescaGame, {
  titulo: 'Pesca Pesca',
  intro: ['En el estanque de Cessy los peces nadan de un lado a otro y el anzuelo sube y baja solo.',
    'Pulsa cuando un pez esté junto al anzuelo para pescarlo. ¡Los dorados dan 2 huevos de chocolate!'],
  falloT: '¡Se escapan los peces!', falloM: function (g) { return 'Has fallado ' + g.miss + ' veces.'; },
  finT: '¡Qué buena pesca!', finM: function (g) { return 'Has pescado ' + g.caught + ' peces y ganas ' + g.got + (g.got === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
PescaGame.prototype.reset = function () {
  this.fish = []; this.caught = 0; this.miss = 0; this.got = 0; this.hookT = 0; this.cool = 0; this.spawn = 0.3; this.reel = [];
};
PescaGame.prototype.gems = function () { return this.got; };
PescaGame.prototype.label = function () { return 'Peces: ' + this.caught + ' de ' + this.target; };
PescaGame.prototype.frac = function () { return this.caught / this.target; };
PescaGame.prototype.lives = function () { return [this.maxMiss, this.miss]; };
PescaGame.prototype.hook = function () {
  var f = 0.5 - 0.5 * Math.cos(this.hookT * 2 * Math.PI / this.hookP);
  return [700, 400 + f * 240];
};
PescaGame.prototype.step = function (dt) {
  if (this.cool > 0) this.cool -= dt; else this.hookT += dt;
  this.spawn -= dt;
  if (this.spawn <= 0 && this.fish.length < 4) {
    var dir = Math.random() < 0.5 ? 1 : -1, h = this.hook();
    var y = Math.random() < 0.6 ? clamp(h[1] + rand(-90, 90), 410, 640) : rand(410, 640);
    this.fish.push({ x: dir > 0 ? 300 : 1330, y: y, dir: dir, v: this.fishV * rand(0.8, 1.25), gold: Math.random() < 0.22, ph: rand(0, 6) });
    this.spawn = rand(0.9, 1.6);
  }
  for (var i = this.fish.length - 1; i >= 0; i--) {
    var f = this.fish[i];
    f.x += f.dir * f.v * dt; f.y += Math.sin(this.t * 2 + f.ph) * 12 * dt;
    if (f.x < 260 || f.x > 1360) this.fish.splice(i, 1);
  }
};
PescaGame.prototype.anim = function (dt) {
  for (var i = this.reel.length - 1; i >= 0; i--) { this.reel[i].k += dt / 0.7; if (this.reel[i].k >= 1) this.reel.splice(i, 1); }
};
PescaGame.prototype.tap = function () {
  if (this.cool > 0) return;
  var h = this.hook(), best = -1, bd = 1e9;
  for (var i = 0; i < this.fish.length; i++) {
    var f = this.fish[i], dx = Math.abs(f.x - h[0]), dy = Math.abs(f.y - h[1]);
    if (dx < 50 && dy < 32 && dx + dy < bd) { bd = dx + dy; best = i; }
  }
  this.cool = 0.55;
  if (best >= 0) {
    var fi = this.fish.splice(best, 1)[0];
    this.reel.push({ x: h[0], y: h[1], gold: fi.gold, k: 0 });
    this.caught++; if (fi.gold) this.got += 2;
    Sound.gem(); Particles.burst(h[0], h[1], fi.gold ? '#ffd23f' : '#bfe9ff', 14);
    if (this.caught >= this.target) this.win();
  } else {
    this.miss++; Sound.hit(); Particles.burst(h[0], h[1], '#ffffff', 10);
    if (this.miss >= this.maxMiss) this.lose();
  }
};
PescaGame.prototype.luz3D = ['0,20,30', 0.3];
PescaGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#6fbdf0', '#e6f6ff', 342, { x: 1060, y: 92, r: 230, ang: 2.25 }, t);
  nube3D(c, (t * 9) % 1500 - 120, 86, 0.9); nube3D(c, (t * 6 + 760) % 1500 - 120, 138, 0.65);
  montes3D(c, [{ y: 300, alto: 95, col1: '#a5c8bf', col2: '#c3dccf', f: 0.005 }, { y: 322, alto: 62, col1: '#78ad6e', col2: '#93c07f', f: 0.009 },
    { y: 340, alto: 40, col1: '#4f8f45', col2: '#6aa84f', f: 0.014 }], 0, '225,242,255');
  for (var tr = 0; tr < 5; tr++) {
    var tx = 420 + tr * 210, tg = c.createRadialGradient(tx + 14, 248, 6, tx, 270, 70);
    tg.addColorStop(0, '#7fbf5a'); tg.addColorStop(1, '#2f6b2a');
    c.fillStyle = 'rgba(0,30,0,0.2)'; ellipse(c, tx + 6, 336, 40, 6); c.fill();
    c.fillStyle = tg; ellipse(c, tx, 270, 46, 70); c.fill();
  }
  /* el lago: más claro y brumoso a lo lejos, profundo cerca; con el reflejo de los montes */
  var g = c.createLinearGradient(0, 340, 0, H);
  g.addColorStop(0, '#8fd0dc'); g.addColorStop(0.18, '#4fa9c2'); g.addColorStop(1, '#123f58');
  c.fillStyle = g; c.fillRect(0, 340, W, H - 340);
  c.fillStyle = 'rgba(60,120,70,0.25)';
  c.beginPath(); c.moveTo(0, 340);
  for (var rx = 0; rx <= W; rx += 20) c.lineTo(rx, 340 + 22 + 10 * Math.sin(rx * 0.014 + 1));
  c.lineTo(W, 340); c.closePath(); c.fill();
  /* reflejo del sol */
  for (var gl = 0; gl < 10; gl++) {
    var gy = 352 + gl * gl * 3.2, gw = 10 + gl * 7 + Math.sin(t * 3 + gl) * 4;
    c.fillStyle = 'rgba(255,250,220,' + (0.5 - gl * 0.04) + ')'; ellipse(c, 1060 + Math.sin(t * 2 + gl * 1.3) * 6, gy, gw, 2 + gl * 0.3); c.fill();
  }
  /* ondas: pequeñas y juntas a lo lejos, grandes y separadas cerca */
  for (var fila = 0; fila < 8; fila++) {
    var u = fila / 7, wy = 356 + Math.pow(u, 1.6) * 330, esc = 0.4 + u * 1.4, paso = 120 + u * 160;
    c.strokeStyle = 'rgba(255,255,255,' + (0.35 - u * 0.15) + ')'; c.lineWidth = 1 + u * 2;
    var off = (t * (14 + u * 30) + fila * 47) % paso;
    for (var wx = -paso; wx < W + paso; wx += paso) {
      var xx = wx + off;
      c.beginPath(); c.moveTo(xx, wy); c.quadraticCurveTo(xx + 20 * esc, wy - 5 * esc, xx + 40 * esc, wy); c.stroke();
    }
  }
  /* rayos de luz bajo el agua */
  c.save(); c.globalCompositeOperation = 'lighter';
  for (var ry = 0; ry < 5; ry++) {
    var rx0 = 500 + ry * 170 + Math.sin(t * 0.5 + ry) * 30;
    c.fillStyle = 'rgba(120,220,255,0.05)';
    c.beginPath(); c.moveTo(rx0, 360); c.lineTo(rx0 + 40, 360); c.lineTo(rx0 - 60, H); c.lineTo(rx0 - 160, H); c.closePath(); c.fill();
  }
  c.restore();
  var pads = [[930, 362], [1120, 380], [1220, 352]];
  for (var p = 0; p < pads.length; p++) {
    c.fillStyle = 'rgba(0,40,40,0.3)'; ellipse(c, pads[p][0] + 4, pads[p][1] + 4, 30, 8); c.fill();
    var pg = c.createRadialGradient(pads[p][0] - 8, pads[p][1] - 3, 2, pads[p][0], pads[p][1], 30);
    pg.addColorStop(0, '#7fcf5a'); pg.addColorStop(1, '#2f7f2a');
    c.fillStyle = pg; ellipse(c, pads[p][0], pads[p][1], 30, 9); c.fill(); outline(c, 1.4);
    if (p === 1) { c.fillStyle = '#ff8fb8'; ellipse(c, pads[p][0], pads[p][1] - 5, 7, 5); c.fill(); }
  }
  for (var i = 0; i < this.fish.length; i++) { var f = this.fish[i]; drawFish(c, f.x, f.y, f.dir, 1.1, f.gold ? '#ffc928' : '#ff8a50', t + f.ph); }
  /* orilla y embarcadero */
  var og = c.createLinearGradient(0, 300, 260, H);
  og.addColorStop(0, '#8cc35f'); og.addColorStop(1, '#3f7f2f');
  c.fillStyle = 'rgba(10,40,50,0.35)';
  c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(214, 306, 276, 386); c.quadraticCurveTo(316, 566, 266, H); c.lineTo(0, H); c.closePath(); c.fill();
  c.fillStyle = og;
  c.beginPath(); c.moveTo(0, 300); c.quadraticCurveTo(200, 300, 260, 380); c.quadraticCurveTo(300, 560, 250, H); c.lineTo(0, H); c.closePath(); c.fill();
  /* embarcadero de madera con volumen: tablas por arriba, canto por delante y postes con su reflejo */
  c.fillStyle = 'rgba(0,30,40,0.35)'; c.fillRect(268, 330, 190, 12);
  c.fillStyle = '#4a2c14'; c.fillRect(150, 312, 14, 122); c.fillRect(420, 312, 14, 122);
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(150, 312, 4, 122); c.fillRect(420, 312, 4, 122);
  c.fillStyle = 'rgba(40,25,10,0.3)'; c.fillRect(424, 434, 8, 50); c.fillRect(154, 434, 8, 30);
  c.fillStyle = '#a86f38';
  c.beginPath(); c.moveTo(120, 298); c.lineTo(132, 286); c.lineTo(462, 286); c.lineTo(450, 298); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(70,40,15,0.5)'; c.lineWidth = 1.5;
  for (var tb = 1; tb < 11; tb++) { c.beginPath(); c.moveTo(120 + tb * 33, 298); c.lineTo(132 + tb * 33, 286); c.stroke(); }
  var dg = c.createLinearGradient(0, 298, 0, 314); dg.addColorStop(0, '#8b5a2b'); dg.addColorStop(1, '#5a3618');
  c.fillStyle = dg; rr(c, 120, 296, 330, 18, 4); c.fill(); outline(c, 2);
  c.fillStyle = '#5a3618';
  c.beginPath(); c.moveTo(450, 298); c.lineTo(462, 286); c.lineTo(462, 302); c.lineTo(450, 314); c.closePath(); c.fill();
  c.strokeStyle = '#2e6b2a'; c.lineWidth = 4;
  for (var r = 0; r < 6; r++) { c.beginPath(); c.moveTo(250 + r * 8, 470 + r * 10); c.lineTo(240 + r * 10 + Math.sin(t + r) * 4, 380 + r * 8); c.stroke(); }
  /* pescador */
  var px = 330, py = 296, s = 0.95, ch = charHeight(this.p.id, s);
  drawCharacter(c, this.p.id, px, py, s, { t: t, pose: 'idle', noProp: true });
  var hand = [px + 22, py - ch * 0.38], tip = [690, 170], h = this.hook();
  c.strokeStyle = OUT; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(hand[0] - 20, hand[1] + 16); c.lineTo(tip[0], tip[1]); c.stroke();
  c.strokeStyle = '#8b5a2b'; c.lineWidth = 4; c.stroke();
  c.strokeStyle = 'rgba(40,40,40,0.8)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(h[0], h[1] - 14); c.stroke();
  c.fillStyle = '#e53935'; ellipse(c, h[0], 344, 7, 7); c.fill(); outline(c, 1.4);
  c.fillStyle = '#fff'; ellipse(c, h[0], 340, 6, 3); c.fill();
  c.strokeStyle = '#555'; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(h[0], h[1] - 14); c.lineTo(h[0], h[1] + 4); c.arc(h[0] - 6, h[1] + 4, 6, 0, Math.PI * 0.9); c.stroke();
  c.fillStyle = '#e57373'; ellipse(c, h[0] - 4, h[1] + 9, 4, 2.5); c.fill();
  if (this.state === 'play' && this.cool <= 0) {
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    ellipse(c, h[0], h[1], 50, 32); c.stroke(); c.setLineDash([]);
  }
  for (var k = 0; k < this.reel.length; k++) {
    var rl = this.reel[k], e = easeOut(rl.k);
    drawFish(c, lerp(rl.x, 190, e), lerp(rl.y, 280, e) - Math.sin(e * Math.PI) * 140, 1, 1.1, rl.gold ? '#ffc928' : '#ff8a50', t * 3);
  }
  c.fillStyle = '#90a4ae'; rr(c, 170, 262, 44, 34, 6); c.fill(); outline(c, 2);
  text(c, String(this.caught), 192, 280, 20, '#fff', { stroke: OUT, strokeW: 4 });
};

/* =====================================================================
   CAZA LAGARTIJAS: un círculo se cierra sobre la lagartija; se pulsa
   cuando el círculo está en la zona verde.
   ===================================================================== */
function LagartijasGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [4, 8, 9, 10][L]; this.tiempo = [55, 48, 42, 38][L];
  this.maxSim = [2, 3, 4, 4][L]; this.v = [95, 165, 205, 245][L];
  this.netV = [1250, 1350, 1450, 1550][L]; this.catchR = [64, 54, 48, 44][L];
  this.walkV = [150, 240, 285, 325][L]; this.pista = L <= 1;
  this.reset();
}
miniDefine(LagartijasGame, {
  titulo: 'Caza lagartijas',
  intro: ['Las lagartijas corretean por la pared y, de vez en cuando, se paran a tomar el sol. Tú vas caminando con tu red.',
    'Pulsa para lanzar la red hacia arriba. ¡Apunta un poco por delante de la lagartija! Las azules dan 2 huevos de chocolate.'],
  falloT: '¡Se acabó el tiempo!', falloM: function (g) { return 'Has atrapado ' + g.caught + ' de ' + g.target + ' lagartijas.'; },
  finT: '¡Bote lleno!', finM: function (g) { return 'Has atrapado ' + g.caught + ' lagartijas y ganas ' + g.got + (g.got === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
LagartijasGame.prototype.reset = function () {
  this.lizs = []; this.caught = 0; this.got = 0; this.wait = 0.3; this.left = this.tiempo;
  this.px = 640; this.dir = 1; this.net = null; this.volando = [];
};
LagartijasGame.prototype.gems = function () { return this.got; };
LagartijasGame.prototype.label = function () { return 'Lagartijas: ' + this.caught + ' de ' + this.target + '   ·   Tiempo: ' + Math.ceil(this.left); };
LagartijasGame.prototype.frac = function () { return this.caught / this.target; };
LagartijasGame.prototype.nueva = function () {
  var blue = Math.random() < 0.2, desde = Math.random() < 0.5 ? -1 : 1;
  this.lizs.push({ x: desde < 0 ? -60 : W + 60, y: rand(170, 500), dir: -desde, vy: rand(-40, 40),
    corre: rand(0.7, 1.6), para: 0, blue: blue, rapida: blue ? 1.45 : rand(0.85, 1.15),
    col: blue ? '#2f8fd8' : pick(['#6fa83a', '#8aa83a', '#7cb342']) });
};
LagartijasGame.prototype.step = function (dt) {
  this.left -= dt;
  if (this.left <= 0) { this.left = 0; this.lose(); return; }
  /* caminas de lado a lado */
  this.px += this.dir * this.walkV * dt;
  if (this.px > 1180) { this.px = 1180; this.dir = -1; }
  if (this.px < 100) { this.px = 100; this.dir = 1; }
  /* aparecen lagartijas */
  this.wait -= dt;
  if (this.wait <= 0 && this.lizs.length < this.maxSim) { this.nueva(); this.wait = rand(0.6, 1.6); }
  /* corren a ratos y se paran a tomar el sol */
  for (var i = this.lizs.length - 1; i >= 0; i--) {
    var z = this.lizs[i];
    if (z.para > 0) { z.para -= dt; if (z.para <= 0) { z.corre = rand(0.6, 1.5); z.vy = rand(-60, 60); } }
    else {
      z.corre -= dt;
      var v = this.v * z.rapida * (z.susto ? 1.8 : 1);
      z.x += z.dir * v * dt; z.y += z.vy * dt;
      if (z.y < 150 || z.y > 530) { z.vy = -z.vy; z.y = clamp(z.y, 150, 530); }
      if (z.corre <= 0) { z.para = rand(0.5, 1.3) * (z.blue ? 0.6 : 1); z.susto = false; }
    }
    if (z.x < -90 || z.x > W + 90) this.lizs.splice(i, 1);
  }
  /* la red sube y baja */
  var n = this.net;
  if (n) {
    if (n.up) {
      n.y -= this.netV * dt;
      for (var k = this.lizs.length - 1; k >= 0; k--) {
        var q = this.lizs[k];
        if (Math.abs(q.x - n.x) < this.catchR && Math.abs(q.y - n.y) < this.catchR * 0.8) {
          this.lizs.splice(k, 1); this.cazar(q, n); n.up = false; break;
        }
      }
      if (n.y <= 120) { n.up = false; Sound.click(); }
    } else {
      n.y += this.netV * 1.3 * dt;
      if (n.y >= 560) this.net = null;
    }
  }
};
LagartijasGame.prototype.cazar = function (z, n) {
  this.caught++; if (z.blue) this.got += 2;
  Sound.gem(); Particles.burst(z.x, z.y, '#ffd23f', 14);
  this.volando.push({ x0: z.x, y0: z.y, k: 0, col: z.col });
  /* las demás se asustan y salen corriendo */
  for (var i = 0; i < this.lizs.length; i++) {
    var o = this.lizs[i];
    if (Math.abs(o.x - z.x) < 260) { o.susto = true; o.para = 0; o.corre = 0.8; o.dir = o.x < z.x ? -1 : 1; }
  }
  if (this.caught >= this.target) this.win();
};
LagartijasGame.prototype.anim = function (dt) {
  for (var i = this.volando.length - 1; i >= 0; i--) { this.volando[i].k += dt / 0.7; if (this.volando[i].k >= 1) this.volando.splice(i, 1); }
};
LagartijasGame.prototype.tap = function () {
  if (this.net) return;
  this.net = { x: this.px + this.dir * 10, y: 560, up: true };
  Sound.swish();
};
function semillaPared(n) { var x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); }
LagartijasGame.prototype.luz3D = ['40,20,0', 0.3];
LagartijasGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#6cc0f5', '#d8f1ff', 90, null, t);
  /* pared de bloques con relieve: luz por arriba (borde claro) y sombra por abajo */
  var wg = c.createLinearGradient(0, 90, W, 610);
  wg.addColorStop(0, '#e6cfa6'); wg.addColorStop(1, '#f6e4c2');
  c.fillStyle = wg; c.fillRect(0, 90, W, 520);
  for (var row = 0; row < 13; row++) {
    var yy = 90 + row * 40;
    for (var col = -1; col < 14; col++) {
      var xx = col * 100 + (row % 2) * 50, tono = semillaPared(row * 20 + col);
      c.fillStyle = 'rgba(' + (tono > 0.5 ? '255,245,225' : '170,120,70') + ',' + (Math.abs(tono - 0.5) * 0.25) + ')'; c.fillRect(xx + 2, yy + 2, 96, 36);
      c.fillStyle = 'rgba(255,250,235,0.55)'; c.fillRect(xx + 2, yy + 2, 96, 3);
      c.fillStyle = 'rgba(120,80,40,0.28)'; c.fillRect(xx + 2, yy + 35, 96, 4); c.fillRect(xx + 95, yy + 2, 3, 37);
    }
  }
  /* sombra del alero del tejado y tejas */
  var ag = c.createLinearGradient(0, 90, 0, 170);
  ag.addColorStop(0, 'rgba(60,35,15,0.45)'); ag.addColorStop(1, 'rgba(60,35,15,0)');
  c.fillStyle = ag; c.fillRect(0, 90, W, 80);
  c.fillStyle = '#a5432a'; c.fillRect(0, 70, W, 22);
  for (var te = 0; te < 33; te++) { var tgr = c.createLinearGradient(te * 40, 0, te * 40 + 40, 0); tgr.addColorStop(0, '#d0603c'); tgr.addColorStop(1, '#8a3220'); c.fillStyle = tgr; rr(c, te * 40, 66, 38, 30, 12); c.fill(); }
  c.fillStyle = 'rgba(255,240,200,0.3)'; c.beginPath(); c.moveTo(900, 96); c.lineTo(1280, 96); c.lineTo(1280, 610); c.lineTo(600, 610); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(110,80,50,0.5)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(700, 130); c.lineTo(720, 170); c.lineTo(705, 200); c.lineTo(730, 250); c.stroke();
  c.beginPath(); c.moveTo(1060, 420); c.lineTo(1040, 460); c.lineTo(1070, 500); c.stroke();
  /* suelo de baldosas en perspectiva (las juntas se abren hacia delante) */
  var sg = c.createLinearGradient(0, 610, 0, H);
  sg.addColorStop(0, '#b8603a'); sg.addColorStop(1, '#d67a48');
  c.fillStyle = sg; c.fillRect(0, 610, W, 110);
  c.strokeStyle = 'rgba(120,55,25,0.55)'; c.lineWidth = 2;
  for (var tl = -8; tl < 22; tl++) { c.beginPath(); c.moveTo(640 + (tl * 100 - 640) * 0.75, 610); c.lineTo(640 + (tl * 100 - 640) * 1.25, H); c.stroke(); }
  var fy = [626, 648, 680];
  for (var fl = 0; fl < fy.length; fl++) { c.beginPath(); c.moveTo(0, fy[fl]); c.lineTo(W, fy[fl]); c.stroke(); }
  var ao = c.createLinearGradient(0, 590, 0, 626);
  ao.addColorStop(0, 'rgba(60,30,10,0)'); ao.addColorStop(0.5, 'rgba(60,30,10,0.35)'); ao.addColorStop(1, 'rgba(60,30,10,0)');
  c.fillStyle = ao; c.fillRect(0, 590, W, 36);
  /* maceta con volumen */
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 1172, 612, 50, 8); c.fill();
  var mg = c.createLinearGradient(1120, 0, 1200, 0); mg.addColorStop(0, '#e08050'); mg.addColorStop(0.6, '#c0663a'); mg.addColorStop(1, '#8a4224');
  c.fillStyle = mg; rr(c, 1120, 540, 80, 70, 8); c.fill(); outline(c, 2);
  c.fillStyle = '#5a3a22'; ellipse(c, 1160, 544, 36, 6); c.fill();
  for (var lf = 0; lf < 5; lf++) drawLeaf(c, 1160, 545, 60, -Math.PI / 2 + (lf - 2) * 0.45, lf % 2 ? '#3d8a2c' : '#4f9f35');
  if (this.pista && !this.net && this.state === 'play') {
    c.save(); if (c.setLineDash) c.setLineDash([10, 12]); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(this.px + this.dir * 10, 540); c.lineTo(this.px + this.dir * 10, 130); c.stroke(); c.restore();
  }
  for (var i = 0; i < this.lizs.length; i++) {
    var z = this.lizs[i], quieta = z.para > 0;
    drawLizard(c, z.x, z.y, z.dir > 0 ? Math.atan2(z.vy, 200) : Math.PI - Math.atan2(z.vy, 200), 1.25, z.col, t, !quieta);
    if (quieta) { c.fillStyle = 'rgba(255,240,120,0.5)'; ellipse(c, z.x, z.y - 30, 14, 5); c.fill(); }
  }
  for (var v = 0; v < this.volando.length; v++) {
    var f = this.volando[v], e = easeOut(f.k);
    drawLizard(c, lerp(f.x0, 255, e), lerp(f.y0, 600, e) - Math.sin(e * Math.PI) * 120, e * 6, 1.25 * (1 - e * 0.5), f.col, t, true);
  }
  /* la red */
  var nx = this.net ? this.net.x : this.px + this.dir * 10, ny = this.net ? this.net.y : 560;
  c.strokeStyle = '#7a4a1e'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(nx, Math.max(ny + 40, 560)); c.lineTo(nx, ny + 40); c.stroke();
  c.beginPath(); c.moveTo(nx, 640); c.lineTo(nx, Math.max(ny + 40, 560)); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(c, nx, ny, this.catchR * 0.75, this.catchR * 0.55); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2;
  for (var g = -2; g <= 2; g++) { c.beginPath(); c.moveTo(nx + g * this.catchR * 0.28, ny - this.catchR * 0.5); c.lineTo(nx + g * this.catchR * 0.28, ny + this.catchR * 0.5); c.stroke(); }
  c.strokeStyle = '#c0392b'; c.lineWidth = 6; ellipse(c, nx, ny, this.catchR * 0.75, this.catchR * 0.55); c.stroke();
  drawCharacter(c, this.p.id, this.px, 700, 0.85, { t: t, pose: this.state === 'play' ? 'run' : 'idle', facing: this.dir, noProp: true, noFx: true });
  c.fillStyle = 'rgba(200,235,255,0.55)'; rr(c, 220, 600, 70, 90, 14); c.fill(); outline(c, 2.4);
  c.fillStyle = '#c98b3a'; rr(c, 216, 592, 78, 14, 5); c.fill(); outline(c, 2);
  for (var j = 0; j < Math.min(this.caught, 6); j++) drawLizard(c, 240 + (j % 2) * 24, 670 - Math.floor(j / 2) * 22, j * 1.3, 0.45, '#6fa83a', 0, false);
};

/* =====================================================================
   CANGREJEROS: caminando por las rocas de la playa, se pulsa para coger
   los cangrejos que están tranquilos (si tienen las pinzas arriba, ¡pellizcan!).
   ===================================================================== */
function CangrejosGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [4, 8, 10, 12][L]; this.maxHits = [5, 4, 3, 3][L];
  this.v = [115, 200, 225, 255][L]; this.duration = [30, 30, 30, 30][L];
  this.pAngry = [0.2, 0.3, 0.35, 0.4][L]; this.zona = 100;
  this.px = 360; this.ground = 610;
  this.reset();
}
miniDefine(CangrejosGame, {
  titulo: 'Cangrejeros',
  intro: ['Camina por las rocas de la playa y llena el cubo de cangrejos.',
    'Pulsa cuando un cangrejo amarillo esté dentro del círculo (se pone verde). Los rojos enfadados pellizcan: ¡déjalos pasar!'],
  falloT: '¡Cubo medio vacío!',
  falloM: function (g) { return g.why === 'pinza' ? 'Los cangrejos te han pellizcado ' + g.hits + ' veces.' : 'Se acabó la playa antes de llenar el cubo.'; },
  finT: '¡Cubo lleno!', finM: function (g) { return 'Has cogido ' + g.caught + ' cangrejos y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
CangrejosGame.prototype.reset = function () {
  this.crabs = []; this.caught = 0; this.hits = 0; this.time = 0; this.scroll = 0; this.spawn = 0.8; this.grab = 0; this.fly = [];
};
CangrejosGame.prototype.gems = function () { return Math.ceil(this.caught / 2); };
CangrejosGame.prototype.label = function () { return 'Cangrejos: ' + this.caught + ' de ' + this.target; };
CangrejosGame.prototype.frac = function () { return this.caught / this.target; };
CangrejosGame.prototype.lives = function () { return [this.maxHits, this.hits]; };
CangrejosGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play') return;
  var left = Math.max(0, Math.ceil(this.duration - this.time));
  text(c, 'Playa: ' + left + ' s', 640, 84, 22, left <= 5 ? '#ff6b6b' : '#fff', { stroke: '#000', strokeW: 4 });
};
CangrejosGame.prototype.step = function (dt) {
  this.time += dt; this.scroll += this.v * dt; this.grab -= dt;
  this.spawn -= dt;
  if (this.spawn <= 0 && this.time < this.duration - 2.5) {
    this.crabs.push({ x: W + 40, angry: Math.random() < this.pAngry, ph: rand(0, 6) });
    this.spawn = rand(1.4, 2.1) * (160 / this.v);
  }
  for (var i = this.crabs.length - 1; i >= 0; i--) {
    var k = this.crabs[i];
    k.x -= this.v * dt;
    if (k.x < -60) this.crabs.splice(i, 1);
  }
  if (this.time >= this.duration) this.lose('playa');
};
CangrejosGame.prototype.anim = function (dt) {
  for (var i = this.fly.length - 1; i >= 0; i--) { this.fly[i].k += dt / 0.6; if (this.fly[i].k >= 1) this.fly.splice(i, 1); }
};
/* El cangrejo que hay ahora dentro del círculo (primero los tranquilos). */
CangrejosGame.prototype.enZona = function () {
  var best = -1, bd = 1e9, angry = -1, ad = 1e9;
  for (var i = 0; i < this.crabs.length; i++) {
    var d = Math.abs(this.crabs[i].x - (this.px + 80));
    if (d > this.zona) continue;
    if (!this.crabs[i].angry) { if (d < bd) { bd = d; best = i; } }
    else if (d < ad) { ad = d; angry = i; }
  }
  return best >= 0 ? best : angry;
};
CangrejosGame.prototype.tap = function () {
  this.grab = 0.3;
  var best = this.enZona();
  if (best < 0) { Sound.swish(); return; }
  var k = this.crabs[best];
  if (!k.angry) {
    this.crabs.splice(best, 1);
    this.fly.push({ x: k.x, k: 0 });
    this.caught++; Sound.gem(); Particles.burst(k.x, this.ground - 20, '#ffd23f', 12);
    if (this.caught >= this.target) this.win();
  } else {
    this.hits++; this.shake = 0.6; Sound.hit();
    Particles.burst(this.px + 40, this.ground - 60, '#ff6b6b', 10);
    if (this.hits >= this.maxHits) this.lose('pinza');
  }
};
CangrejosGame.prototype.luz3D = ['30,20,0', 0.28];
CangrejosGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#4fb0ee', '#e2f6ff', 252, { x: 1080, y: 90, r: 230, ang: 2.3 }, t);
  c.fillStyle = 'rgba(255,248,200,1)'; ellipse(c, 1080, 90, 40, 40); c.fill();
  nube3D(c, (t * 8 + 200) % 1500 - 120, 120, 0.8); nube3D(c, (t * 5 + 900) % 1500 - 120, 70, 0.6);
  /* el mar: bruma en el horizonte, olas pequeñas a lo lejos y grandes cerca, y el brillo del sol */
  var g = c.createLinearGradient(0, 250, 0, 400);
  g.addColorStop(0, '#9ad4ec'); g.addColorStop(0.12, '#2a8fcc'); g.addColorStop(1, '#4fc0e6');
  c.fillStyle = g; c.fillRect(0, 250, W, 150);
  for (var fila = 0; fila < 7; fila++) {
    var u = fila / 6, wy = 258 + Math.pow(u, 1.5) * 130, esc = 0.35 + u, paso = 90 + u * 120;
    c.strokeStyle = 'rgba(255,255,255,' + (0.25 + u * 0.25) + ')'; c.lineWidth = 1 + u * 1.6;
    var off = ((this.scroll * (0.1 + u * 0.25) + t * (10 + u * 20) + fila * 40) % paso);
    for (var wx = -paso; wx < W + paso; wx += paso) {
      var xx = wx - off;
      c.beginPath(); c.moveTo(xx, wy); c.quadraticCurveTo(xx + 18 * esc, wy - 4 * esc, xx + 36 * esc, wy); c.stroke();
    }
  }
  for (var gl = 0; gl < 9; gl++) {
    var gy = 256 + gl * gl * 1.7;
    c.fillStyle = 'rgba(255,252,225,' + (0.6 - gl * 0.05) + ')'; ellipse(c, 1080 + Math.sin(t * 2.2 + gl * 1.7) * 8, gy, 8 + gl * 6, 1.5 + gl * 0.3); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.8)';
  for (var w = 0; w < 9; w++) {
    var wx = (w * 160 - (this.scroll * 0.3 + t * 20)) % 1440; if (wx < -100) wx += 1440;
    ellipse(c, wx, 396 + Math.sin(t * 2 + w) * 4, 60, 6); c.fill();
  }
  /* arena mojada junto al agua y seca más cerca, con ondas que pasan más deprisa delante */
  suelo3D(c, 400, H, '#d9bd82', '#f4dca4', this.scroll, { tipo: 'piedra', filas: 7, marca1: 'rgba(170,130,70,0.35)', marca2: 'rgba(255,248,220,0.55)' });
  var mo = c.createLinearGradient(0, 400, 0, 430);
  mo.addColorStop(0, 'rgba(120,95,55,0.45)'); mo.addColorStop(1, 'rgba(120,95,55,0)');
  c.fillStyle = mo; c.fillRect(0, 400, W, 30);
  var o = this.scroll % 120;
  for (var s = -1; s < 12; s++) {
    var cx = s * 120 - o + 40, cy = 660 + (s % 3) * 14;
    c.fillStyle = s % 2 ? '#f7e9d7' : '#f2c9b8'; ellipse(c, cx, cy, 9, 6); c.fill();
    c.strokeStyle = 'rgba(140,100,70,0.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx - 5, cy + 3); c.lineTo(cx, cy - 5); c.lineTo(cx + 5, cy + 3); c.stroke();
  }
  var o2 = (this.scroll * 0.7) % 360;
  for (var r = -1; r < 5; r++) {
    var rx = r * 360 - o2 + 100;
    c.fillStyle = 'rgba(60,45,20,0.3)'; ellipse(c, rx + 14, 592, 96, 14); c.fill();
    var rgd = c.createRadialGradient(rx + 26, 530, 6, rx, 560, 100);
    rgd.addColorStop(0, '#d0d0cc'); rgd.addColorStop(0.55, '#8d8d8d'); rgd.addColorStop(1, '#565656');
    c.fillStyle = rgd; ellipse(c, rx, 560, 90, 40); c.fill(); outline(c, 2.4);
    c.fillStyle = 'rgba(255,255,255,0.35)'; ellipse(c, rx + 10, 536, 40, 10); c.fill();
    c.fillStyle = '#3e7a3a'; ellipse(c, rx + 40, 590, 22, 7); c.fill();
  }
  if (this.state === 'play') {
    var z = this.enZona(), zk = z >= 0 ? this.crabs[z] : null;
    var zc = !zk ? 'rgba(255,255,255,0.8)' : (zk.angry ? 'rgba(231,76,60,0.95)' : 'rgba(46,204,113,0.95)');
    if (zk) { c.fillStyle = zk.angry ? 'rgba(231,76,60,0.2)' : 'rgba(46,204,113,0.3)'; ellipse(c, this.px + 80, this.ground - 4, this.zona, 24); c.fill(); }
    c.strokeStyle = zc; c.lineWidth = zk ? 5 : 3; c.setLineDash(zk ? [] : [8, 8]);
    ellipse(c, this.px + 80, this.ground - 4, this.zona, 24); c.stroke(); c.setLineDash([]);
    if (zk && !zk.angry) text(c, '¡AHORA!', this.px + 80, this.ground - 120, 30, '#2ecc71', { stroke: '#0b3d1e', strokeW: 6 });
  }
  for (var i = 0; i < this.crabs.length; i++) {
    var k = this.crabs[i];
    drawCrab(c, k.x, this.ground + Math.sin(t * 6 + k.ph) * 2, 1.05, k.angry, t + k.ph);
  }
  var pose = this.grab > 0 ? 'ski' : (this.state === 'play' ? 'run' : 'idle');
  drawCharacter(c, this.p.id, this.px, this.ground, 0.9, { t: t, pose: pose, noProp: true, noFx: true });
  c.fillStyle = '#ff7043'; rr(c, this.px - 90, this.ground - 56, 50, 52, 8); c.fill(); outline(c, 2.4);
  c.strokeStyle = OUT; c.lineWidth = 3; c.beginPath(); c.arc(this.px - 65, this.ground - 56, 22, Math.PI, 0); c.stroke();
  text(c, String(this.caught), this.px - 65, this.ground - 30, 22, '#fff', { stroke: OUT, strokeW: 4 });
  for (var f = 0; f < this.fly.length; f++) {
    var fl = this.fly[f], e = easeOut(fl.k);
    drawCrab(c, lerp(fl.x, this.px - 65, e), lerp(this.ground, this.ground - 60, e) - Math.sin(e * Math.PI) * 120, 1.05 - e * 0.5, false, t * 2);
  }
};

/* =====================================================================
   PESADILLA EN HALLOWEEN: como la huida del T-Rex, pero de noche,
   escapando de un hombre lobo y un esqueleto hasta casa.
   ===================================================================== */
function HalloweenGame(player, onDone) {
  RunnerGame.call(this, player, onDone);
  /* desde Ewan, la pesadilla va más deprisa que el T-Rex */
  if (this.L >= 1) this.speed *= 1.12;
}
HalloweenGame.prototype = Object.create(RunnerGame.prototype);
HalloweenGame.prototype.constructor = HalloweenGame;
HalloweenGame.prototype.drawFrente = null;
HalloweenGame.prototype.chaserX0 = 40;
HalloweenGame.prototype.chaserGap = 230;
HalloweenGame.prototype.txt = {
  titulo: '¡Pesadilla en Halloween!',
  intro: ['Un hombre lobo y un esqueleto te persiguen. ¡Salta las tumbas y las calabazas hasta llegar a casa! Tienes 3 intentos.',
    'Toca la pantalla o pulsa ESPACIO / OK para saltar.'],
  hud: '¡Corre hasta casa!', falloT: '¡Te han pillado!', falloM: 'El hombre lobo y el esqueleto te han alcanzado.', finT: '¡A salvo en casa!'
};
HalloweenGame.prototype.obsKinds = function (L) { return L >= 1 ? ['tumba', 'calabaza', 'huesos'] : ['tumba', 'calabaza']; };
HalloweenGame.prototype.obsDims = { tumba: [44, 56], calabaza: [52, 40], huesos: [62, 26] };
HalloweenGame.prototype.drawObs = function (c, o, ground) {
  c.save(); if (o.hit) c.globalAlpha = 0.5;
  if (o.k === 'tumba') {
    c.fillStyle = '#8e8e9e';
    c.beginPath(); c.moveTo(o.x, ground); c.lineTo(o.x, ground - o.h + 20); c.quadraticCurveTo(o.x + o.w / 2, ground - o.h - 14, o.x + o.w, ground - o.h + 20); c.lineTo(o.x + o.w, ground); c.closePath();
    c.fill(); outline(c, 2.4);
    text(c, 'RIP', o.x + o.w / 2, ground - o.h + 24, 13, '#4a4a5a');
  } else if (o.k === 'calabaza') drawPumpkin(c, o.x + o.w / 2, ground, 1.5, true);
  else {
    limb(c, o.x, ground - 8, o.x + o.w, ground - 18, 9, OUT); limb(c, o.x, ground - 8, o.x + o.w, ground - 18, 5, '#f4f1e6');
    limb(c, o.x + 10, ground - 20, o.x + o.w - 6, ground - 4, 9, OUT); limb(c, o.x + 10, ground - 20, o.x + o.w - 6, ground - 4, 5, '#f4f1e6');
    c.fillStyle = '#f4f1e6'; ellipse(c, o.x + o.w / 2, ground - 22, 11, 10); c.fill(); outline(c, 1.8);
    c.fillStyle = '#222'; ellipse(c, o.x + o.w / 2 - 4, ground - 23, 2.5, 3); c.fill(); ellipse(c, o.x + o.w / 2 + 4, ground - 23, 2.5, 3); c.fill();
  }
  c.restore();
};
HalloweenGame.prototype.drawChaser = function (c, x, y, run, caught) {
  drawSkeleton(c, x + 35, y, 1.05, this.t, run);
  drawWerewolf(c, x + 108, y, 1.0, this.t, run);
};
HalloweenGame.prototype.drawGoal = function (c, cx, ground) {
  c.fillStyle = '#3b2a4a'; c.fillRect(cx, ground - 220, 300, 230);
  c.fillStyle = '#5a2d2d';
  c.beginPath(); c.moveTo(cx - 30, ground - 220); c.lineTo(cx + 150, ground - 330); c.lineTo(cx + 330, ground - 220); c.closePath(); c.fill(); outline(c, 3);
  c.fillStyle = '#ffd54f'; rr(c, cx + 40, ground - 180, 60, 50, 4); c.fill(); rr(c, cx + 200, ground - 180, 60, 50, 4); c.fill();
  c.fillStyle = '#ffb300'; rr(c, cx + 120, ground - 110, 60, 110, 6); c.fill(); outline(c, 3);
  drawPumpkin(c, cx + 100, ground, 1.2, true);
};
HalloweenGame.prototype.drawBg = function (c) {
  var t = this.t;
  cielo3D(c, '#0f0824', '#4a2c6b', H, null, t);
  for (var st = 0; st < 30; st++) { var sx = (st * 137) % W, sy = (st * 71) % 330; c.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + st))) + ')'; ellipse(c, sx, sy, 1.4, 1.4); c.fill(); }
  /* luna con halo y cráteres */
  var lh = c.createRadialGradient(1000, 150, 60, 1000, 150, 220); lh.addColorStop(0, 'rgba(255,245,204,0.35)'); lh.addColorStop(1, 'rgba(255,245,204,0)');
  c.fillStyle = lh; c.fillRect(780, -70, 440, 440);
  var lg = c.createRadialGradient(980, 130, 10, 1000, 150, 72); lg.addColorStop(0, '#fffbe6'); lg.addColorStop(1, '#e8dca8');
  c.fillStyle = lg; ellipse(c, 1000, 150, 70, 70); c.fill();
  c.fillStyle = 'rgba(190,175,130,0.45)'; ellipse(c, 975, 135, 14, 12); c.fill(); ellipse(c, 1022, 172, 10, 9); c.fill(); ellipse(c, 1030, 128, 7, 6); c.fill();
  /* montes con niebla morada entre ellos */
  montes3D(c, [{ y: 470, alto: 150, col1: '#3a2656', col2: '#2a1a40', f: 0.005, v: 0.06 }, { y: 520, alto: 110, col1: '#2a1a40', col2: '#1d1230', f: 0.008, v: 0.12 }], this.scroll, '120,90,160');
  /* casa encantada a lo lejos */
  var cx0 = ((700 - this.scroll * 0.15) % 1700 + 1700) % 1700 - 200;
  c.fillStyle = '#1a1024'; c.fillRect(cx0, 380, 90, 80); c.beginPath(); c.moveTo(cx0 - 10, 380); c.lineTo(cx0 + 45, 340); c.lineTo(cx0 + 100, 380); c.closePath(); c.fill();
  c.fillRect(cx0 + 60, 330, 22, 50); c.beginPath(); c.moveTo(cx0 + 56, 330); c.lineTo(cx0 + 71, 306); c.lineTo(cx0 + 86, 330); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,200,80,' + (0.7 + 0.3 * Math.sin(t * 7)) + ')'; c.fillRect(cx0 + 16, 400, 14, 14); c.fillRect(cx0 + 56, 400, 14, 14); c.fillRect(cx0 + 66, 344, 8, 10);
  var o2 = (this.scroll * 0.4) % 320;
  c.lineCap = 'round';
  for (var tr = -1; tr < 6; tr++) {
    var tx = tr * 320 - o2 + 80;
    var tg = c.createLinearGradient(tx - 8, 0, tx + 8, 0); tg.addColorStop(0, '#3a2a48'); tg.addColorStop(1, '#120a1a');
    c.strokeStyle = tg;
    c.lineWidth = 14; c.beginPath(); c.moveTo(tx, this.ground); c.lineTo(tx + 6, this.ground - 200); c.stroke();
    c.strokeStyle = '#1a1024'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(tx + 4, this.ground - 150); c.lineTo(tx - 50, this.ground - 210); c.moveTo(tx + 6, this.ground - 180); c.lineTo(tx + 60, this.ground - 240); c.moveTo(tx - 30, this.ground - 190); c.lineTo(tx - 40, this.ground - 240); c.stroke();
  }
  for (var b = 0; b < 3; b++) {
    var bx = (b * 430 + t * 60) % 1400 - 60, by = 120 + b * 50 + Math.sin(t * 3 + b) * 20, f = Math.sin(t * 16 + b) * 8;
    c.fillStyle = '#111';
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx - 18, by - 6 - f); c.lineTo(bx - 8, by + 2); c.lineTo(bx, by + 6); c.lineTo(bx + 8, by + 2); c.lineTo(bx + 18, by - 6 - f); c.closePath(); c.fill();
  }
  /* camino del cementerio con algo de relieve: la parte de arriba y el canto */
  var cg = c.createLinearGradient(0, this.ground - 30, 0, this.ground + 10); cg.addColorStop(0, '#2a3326'); cg.addColorStop(1, '#3d4a36');
  c.fillStyle = cg; c.fillRect(0, this.ground - 30, W, 40);
  c.fillStyle = 'rgba(160,150,190,0.25)';
  var op = (this.scroll * 0.9) % 60;
  for (var pq = -1; pq < 23; pq++) { ellipse(c, pq * 60 - op, this.ground - 14 + (pq % 3) * 6, 6, 2.5); c.fill(); }
  var dg = c.createLinearGradient(0, this.ground + 10, 0, H); dg.addColorStop(0, '#3a2a20'); dg.addColorStop(1, '#170f0b');
  c.fillStyle = dg; c.fillRect(0, this.ground + 10, W, H - this.ground);
  c.fillStyle = 'rgba(0,0,0,0.4)'; c.fillRect(0, this.ground + 10, W, 8);
  for (var fg = 0; fg < 5; fg++) {
    var fx = ((fg * 300 - this.scroll * 0.6) % 1500 + 1500) % 1500 - 100;
    var nf = c.createRadialGradient(fx, this.ground, 10, fx, this.ground, 200);
    nf.addColorStop(0, 'rgba(200,190,230,0.2)'); nf.addColorStop(1, 'rgba(200,190,230,0)');
    c.fillStyle = nf; ellipse(c, fx, this.ground, 220, 30); c.fill();
  }
};

/* =====================================================================
   GRAN TRAVESÍA A NADO: cada pulsación es una brazada hacia arriba;
   si no pulsas, te hundes poco a poco. Esquiva las medusas hasta la boya.
   ===================================================================== */
function NadoGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.grav = [170, 210, 235, 260][L]; this.imp = [140, 160, 172, 185][L]; this.v = [170, 250, 275, 305][L];
  this.duration = [16, 21, 24, 27][L]; this.maxHits = [5, 4, 3, 3][L]; this.gap = [2.2, 1.65, 1.4, 1.2][L];
  this.px = 330; this.top = 175; this.bot = 640; this.s = 0.62;
  this.len = charHeight(player.id, this.s);
  this.reset();
}
miniDefine(NadoGame, {
  titulo: 'Gran Travesía a Nado',
  intro: ['Nada por el mar hasta la boya esquivando las medusas.',
    'Cada vez que pulses darás una brazada hacia arriba. ¡Si no pulsas, te hundes poco a poco!'],
  falloT: '¡Ay, las medusas!', falloM: function (g) { return 'Te han picado ' + g.hits + ' medusas.'; },
  finT: '¡Has llegado a la boya!', finM: function (g) { return 'Has conseguido ' + g.got + (g.got === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
NadoGame.prototype.reset = function () {
  this.py = 380; this.vy = 0; this.jelly = []; this.pick = []; this.time = 0; this.scroll = 0; this.hits = 0; this.inv = 0;
  this.got = 0; this.next = 1.0; this.buoyX = null; this.stroke = 0;
};
NadoGame.prototype.gems = function () { return this.got; };
NadoGame.prototype.label = function () { return '¡Nada hasta la boya!'; };
NadoGame.prototype.frac = function () { return this.buoyX !== null ? 1 : this.time / this.duration; };
NadoGame.prototype.lives = function () { return [this.maxHits, this.hits]; };
NadoGame.prototype.start = function () { this.vy = -this.imp * 0.6; };
NadoGame.prototype.tap = function () { this.vy = -this.imp; this.stroke = 0.35; Sound.swish(); };
NadoGame.prototype.step = function (dt) {
  this.time += dt; this.scroll += this.v * dt; this.inv -= dt; this.stroke -= dt;
  this.vy = Math.min(this.vy + this.grav * dt, 190);
  this.py += this.vy * dt;
  if (this.py < this.top) { this.py = this.top; this.vy = 0; }
  if (this.py > this.bot) { this.py = this.bot; this.vy = 0; }
  this.next -= dt;
  if (this.next <= 0 && this.buoyX === null) {
    var jy = rand(this.top + 60, this.bot - 20);
    this.jelly.push({ x: W + 60, y0: jy, y: jy, amp: rand(25, 60), ph: rand(0, 6) });
    if (Math.random() < 0.7) {
      var gy = jy > 400 ? rand(this.top + 20, jy - 140) : rand(jy + 140, this.bot);
      this.pick.push({ x: W + 60 + this.v * this.gap * 0.5, y: clamp(gy, this.top + 10, this.bot) });
    }
    this.next = this.gap * rand(0.85, 1.2);
  }
  var hx = this.px + this.len * 0.35, hy = this.py;
  for (var i = this.jelly.length - 1; i >= 0; i--) {
    var j = this.jelly[i];
    j.x -= this.v * dt; j.y = j.y0 + Math.sin(this.t * 2 + j.ph) * j.amp;
    if (j.x < -60) { this.jelly.splice(i, 1); continue; }
    if (this.inv <= 0 && Math.abs(j.x - hx) < this.len * 0.45 + 18 && Math.abs(j.y - hy) < 34) {
      this.hits++; this.inv = 1.2; this.shake = 0.6; Sound.hit();
      if (this.hits >= this.maxHits) { this.lose(); return; }
    }
  }
  for (var k = this.pick.length - 1; k >= 0; k--) {
    var p = this.pick[k];
    p.x -= this.v * dt;
    if (p.x < -40) { this.pick.splice(k, 1); continue; }
    if (Math.abs(p.x - hx) < this.len * 0.45 + 16 && Math.abs(p.y - hy) < 40) {
      this.got++; Sound.gem(); Particles.burst(p.x, p.y, '#7ff7e6', 10); this.pick.splice(k, 1);
    }
  }
  if (this.time >= this.duration && this.buoyX === null) this.buoyX = W + 100;
  if (this.buoyX !== null) {
    this.buoyX -= this.v * dt;
    if (this.buoyX <= this.px + this.len) this.win();
  }
};
NadoGame.prototype.luz3D = ['0,20,50', 0.32];
NadoGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#5fb8f0', '#e4f6ff', 152, { x: 1100, y: 70, r: 200, rayos: false }, t);
  c.fillStyle = 'rgba(255,248,200,1)'; ellipse(c, 1100, 70, 36, 36); c.fill();
  /* costa lejana con bruma */
  montes3D(c, [{ y: 150, alto: 40, col1: '#93b9a6', col2: '#b7d3c4', f: 0.008, v: 0.05 }], this.scroll, null);
  c.fillStyle = 'rgba(230,245,255,0.5)'; c.fillRect(0, 128, W, 24);
  /* el agua: clara arriba y cada vez más oscura y azul en lo profundo */
  var g = c.createLinearGradient(0, 150, 0, H);
  g.addColorStop(0, '#5fd0f5'); g.addColorStop(0.35, '#1e8bc3'); g.addColorStop(1, '#023e6e');
  c.fillStyle = g; c.fillRect(0, 150, W, H - 150);
  /* rocas y algas del fondo, lejos (azuladas) y que pasan despacio */
  var o0 = (this.scroll * 0.25) % 420;
  for (var fr = -1; fr < 5; fr++) {
    var fx = fr * 420 - o0;
    c.fillStyle = 'rgba(20,80,120,0.55)';
    c.beginPath(); c.moveTo(fx, 690); c.quadraticCurveTo(fx + 60, 560, fx + 150, 620); c.quadraticCurveTo(fx + 220, 540, fx + 300, 690); c.closePath(); c.fill();
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (var r = 0; r < 5; r++) {
    var rx = (r * 300 - this.scroll * 0.2) % 1500; if (rx < -200) rx += 1500;
    c.fillStyle = 'rgba(160,230,255,0.07)';
    c.beginPath(); c.moveTo(rx, 150); c.lineTo(rx + 80, 150); c.lineTo(rx - 60, H); c.lineTo(rx - 160, H); c.closePath(); c.fill();
  }
  c.restore();
  /* arena del fondo con luz que baila */
  var ag = c.createLinearGradient(0, 676, 0, H); ag.addColorStop(0, '#cdb27a'); ag.addColorStop(1, '#a88c56');
  c.fillStyle = ag; c.fillRect(0, 676, W, 44);
  c.strokeStyle = 'rgba(255,250,200,0.35)'; c.lineWidth = 2;
  for (var cs = 0; cs < 14; cs++) { var cx = (cs * 97 - this.scroll * 0.6) % 1400; if (cx < -60) cx += 1400; c.beginPath(); c.moveTo(cx, 690 + (cs % 3) * 8); c.quadraticCurveTo(cx + 15, 684 + Math.sin(t * 2 + cs) * 3, cx + 30, 692 + (cs % 2) * 6); c.stroke(); }
  for (var sw = 0; sw < 8; sw++) {
    var sx = (sw * 180 - this.scroll * 0.6) % 1440; if (sx < -60) sx += 1440;
    c.strokeStyle = '#1f5e24'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(sx, 690); c.quadraticCurveTo(sx + Math.sin(t * 2 + sw) * 14, 640, sx + 4, 600 + (sw % 3) * 20); c.stroke();
    c.strokeStyle = '#3f9a44'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(sx + 1, 690); c.quadraticCurveTo(sx + 1 + Math.sin(t * 2 + sw) * 14, 640, sx + 5, 600 + (sw % 3) * 20); c.stroke();
  }
  /* burbujas que suben */
  for (var bu = 0; bu < 12; bu++) {
    var bf = (t * 0.25 + bu / 12) % 1, bxx = ((bu * 113 - this.scroll * 0.4) % 1400 + 1400) % 1400 - 60, byy = 680 - bf * 520;
    c.strokeStyle = 'rgba(255,255,255,' + (0.5 * (1 - bf)) + ')'; c.lineWidth = 1.5; ellipse(c, bxx + Math.sin(t * 3 + bu) * 6, byy, 3 + bu % 3, 3 + bu % 3); c.stroke();
  }
  c.strokeStyle = '#ffffff'; c.lineWidth = 4;
  c.beginPath();
  for (var wx = 0; wx <= W; wx += 20) { var wy = 152 + Math.sin(wx * 0.03 + t * 3) * 4; if (!wx) c.moveTo(wx, wy); else c.lineTo(wx, wy); }
  c.stroke();
  if (this.buoyX !== null) {
    var bx = this.buoyX, by = 150 + Math.sin(t * 3) * 4;
    c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by + 30); c.lineTo(bx, 690); c.stroke();
    c.fillStyle = '#e53935'; ellipse(c, bx, by + 10, 34, 26); c.fill(); outline(c, 2.4);
    c.fillStyle = '#fff'; c.fillRect(bx - 34, by + 4, 68, 10);
    limb(c, bx, by - 14, bx, by - 70, 4, '#555');
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(bx, by - 70); c.lineTo(bx + 46, by - 58); c.lineTo(bx, by - 46); c.closePath(); c.fill(); outline(c, 1.6);
    text(c, 'META', bx + 18, by - 58, 12, '#3a1e08');
  }
  for (var i = 0; i < this.jelly.length; i++) drawJelly(c, this.jelly[i].x, this.jelly[i].y, 1.1, t + this.jelly[i].ph);
  for (var k = 0; k < this.pick.length; k++) {
    var p = this.pick[k];
    c.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(c, p.x, p.y, 22, 22); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; ellipse(c, p.x, p.y, 22, 22); c.stroke();
    drawGem(c, p.x, p.y, 12, '#2ee6c9');
  }
  var show = this.inv <= 0 || Math.floor(this.t * 12) % 2 === 0;
  if (show) {
    c.save(); c.translate(this.px - this.len * 0.15, this.py); c.rotate(Math.PI / 2 + clamp(this.vy * 0.0012, -0.35, 0.35));
    drawCharacter(c, this.p.id, 0, 0, this.s, { t: t * 2, pose: this.stroke > 0 ? 'jump' : 'up', noProp: true, noShadow: true, noFx: true });
    c.restore();
  }
  c.fillStyle = 'rgba(255,255,255,0.6)';
  for (var bb = 0; bb < 4; bb++) {
    var f = (t * 1.5 + bb / 4) % 1;
    ellipse(c, this.px - this.len * 0.2 - f * 80, this.py - 6 - f * 30 + bb * 3, 3 + f * 3, 3 + f * 3); c.fill();
  }
};

/* =====================================================================
   BICI LOCA EN EL PUMPTRACK: la bici avanza sola por las olas de tierra;
   pulsando en las bajadas («¡AHORA!») se coge impulso.
   ===================================================================== */
function BiciGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.D = [3000, 3750, 4150, 4600][L]; this.limit = [24, 22, 21, 20][L];
  this.drag = [8, 11, 13, 15][L]; this.boost = [60, 55, 55, 55][L];
  this.lam = 520; this.A = [45, 52, 58, 62][L]; this.G = 120;
  this.px = 420; this.base = 530;
  /* saltos: rampas cada pocas olas; en el aire, mantener pulsado = voltereta */
  this.giroV = [4.2, 5.4, 6, 6.5][L];          /* lo rápido que gira la voltereta */
  this.tolera = [0.9, 0.7, 0.6, 0.5][L];        /* lo torcido que se puede aterrizar */
  this.cadaRampa = 2;
  this.reset();
}
miniDefine(BiciGame, {
  titulo: 'Bici Loca en el Pumptrack',
  intro: ['Recorre el pumptrack en bici y llega a la meta antes de que se acabe el tiempo.',
    'Pulsa en las bajadas (cuando salga «¡AHORA!») para coger impulso. ¡Si pulsas en las subidas, frenas!',
    'En las rampas saltarás: mantén pulsado en el aire para dar una voltereta y suelta antes de aterrizar, ¡o te caerás!'],
  falloT: '¡Se acabó el tiempo!', falloM: function () { return 'No has llegado a la meta a tiempo.'; },
  finT: '¡Qué velocidad!', finM: function (g) { return 'Has llegado a la meta y ganas ' + g.got + (g.got === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
BiciGame.prototype.reset = function () {
  this.s = 0; this.v = 230; this.time = 0; this.got = 0; this.flash = 0; this.flashOk = false; this.lastSeg = -99; this.taken = {};
  this.aire = false; this.ay = 0; this.avy = 0; this.rot = 0; this.giroMax = 0; this.aprieta = false; this.caido = 0; this.msg = ''; this.msgT = 0;
};
BiciGame.frases = ['¡Voltereta!', '¡Doble voltereta!', '¡Te has caído!', '¡Suelta!'];
/* Rampas: en la cresta de algunas olas. */
BiciGame.prototype.esRampa = function (n) { return n > 1 && n % this.cadaRampa === 0 && n * this.lam + this.lam / 4 < this.D - 400; };
BiciGame.prototype.rampa = function (x) {
  var n = Math.round((x - this.lam / 4) / this.lam), cx = n * this.lam + this.lam / 4, d = x - cx;
  if (!this.esRampa(n) || d > 0 || d < -170) return 0;
  var k = (d + 170) / 170; return 75 * k * k;
};
BiciGame.prototype.say = function (m, voz) { this.msg = m; this.msgT = 1.2; if (voz) Voz.decir([m]); };
BiciGame.prototype.onRelease = function () { this.aprieta = false; };
BiciGame.prototype.gems = function () { return this.got; };
BiciGame.prototype.label = function () { return '¡Bombea en las bajadas!'; };
BiciGame.prototype.frac = function () { return this.s / this.D; };
BiciGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play') return;
  var left = Math.max(0, Math.ceil(this.limit - this.time));
  text(c, 'Tiempo: ' + left + ' s', 1140, 40, 26, left <= 5 ? '#ff6b6b' : '#fff', { stroke: '#000', strokeW: 5 });
};
BiciGame.prototype.yOla = function (x) { return this.base - this.A * Math.sin(2 * Math.PI * x / this.lam); };
BiciGame.prototype.y = function (x) { return this.yOla(x) - this.rampa(x); };
BiciGame.prototype.slope = function (x) { return -this.A * 2 * Math.PI / this.lam * Math.cos(2 * Math.PI * x / this.lam); };
BiciGame.prototype.lift = function () { if (this.rampa(this.s) > 0 || this.rampa(this.s + 40) > 0) return 0; return clamp((this.v - 250) * 0.3, 0, 60) * Math.max(0, Math.sin(2 * Math.PI * this.s / this.lam)); };
BiciGame.prototype.step = function (dt) {
  this.time += dt; this.flash -= dt; this.msgT -= dt;
  if (this.caido > 0) {   /* en el suelo tras una caída: se pierde tiempo */
    this.caido -= dt; this.rot = 0;
    if (this.caido <= 0) { this.v = 160; }
    if (this.time >= this.limit) this.lose();
    return;
  }
  if (this.aire) {
    this.s += this.v * dt;
    this.avy += 820 * dt; this.ay += this.avy * dt;
    if (this.aprieta) { this.rot += this.giroV * dt; this.giroMax = Math.max(this.giroMax, this.rot); }
    else {   /* al soltar, la bici se endereza por el camino más corto */
      var obj = Math.round(this.rot / (2 * Math.PI)) * 2 * Math.PI, dd = obj - this.rot, pp = 11 * dt;
      this.rot = Math.abs(dd) <= pp ? obj : this.rot + (dd > 0 ? pp : -pp);
    }
    if (this.L <= 1 && this.aprieta && this.avy > 0 && this.ay > this.y(this.s) - 90 && !this.dichoSuelta) { this.dichoSuelta = true; this.say('¡Suelta!', true); }
    if (this.avy > 0 && this.ay >= this.y(this.s)) this.aterrizar();
    if (this.s >= this.D) this.win(); else if (this.time >= this.limit) this.lose();
    return;
  }
  this.v += (this.slope(this.s) * this.G - this.drag) * dt;
  this.v = clamp(this.v, 110, 420);
  var antes = this.s;
  this.s += this.v * dt;
  /* ¿hemos pasado el borde de una rampa? ¡a volar! */
  var n = Math.round((this.s - this.lam / 4) / this.lam), cx = n * this.lam + this.lam / 4;
  if (this.esRampa(n) && antes < cx && this.s >= cx) {
    this.aire = true; this.vSalto = this.v; this.ay = this.y(cx - 1); this.avy = -(230 + 0.75 * this.v); this.rot = 0; this.giroMax = 0; this.aprieta = false; this.dichoSuelta = false;
    Sound.jump(); return;
  }
  var gi = Math.round((this.s - this.lam / 4) / this.lam);
  var gx = gi * this.lam + this.lam / 4;
  if (gi > 0 && !this.esRampa(gi) && !this.taken[gi] && Math.abs(this.s - gx) < 30 && this.lift() > 18) {
    this.taken[gi] = true; this.got++; Sound.gem(); Particles.burst(this.px, this.y(this.s) - 120, '#7ff7e6', 10);
  }
  if (this.s >= this.D) this.win();
  else if (this.time >= this.limit) this.lose();
};
BiciGame.prototype.aterrizar = function () {
  this.aire = false;
  var err = Math.abs(this.rot - Math.round(this.rot / (2 * Math.PI)) * 2 * Math.PI);
  if (err > this.tolera || (this.aprieta && err > 0.25)) {
    this.caido = 1.3; this.v = 0; this.shake = 0.5; Sound.hit(); this.say('¡Te has caído!', true);
    Particles.burst(this.px, this.y(this.s) - 20, '#c8a06a', 16); this.aprieta = false; return;
  }
  var vueltas = Math.round(this.rot / (2 * Math.PI));
  this.v = Math.min(420, this.vSalto + this.boost + 25);   /* buen aterrizaje: no se pierde el impulso de la bajada que has saltado */
  this.lastSeg = Math.floor((this.s - this.lam / 4) / this.lam);
  if (vueltas >= 2) { this.got += 4; this.say('¡Doble voltereta!', true); Particles.confetti(this.px, this.y(this.s) - 120, 40); Sound.win(); }
  else if (vueltas >= 1 || this.giroMax >= Math.PI) { this.got += vueltas >= 1 ? 2 : 1; this.say('¡Voltereta!', true); Particles.burst(this.px, this.y(this.s) - 100, '#ffd23f', 18); Sound.gem(); }
  else Sound.step();
  this.rot = 0; this.aprieta = false;
};
BiciGame.prototype.onWin = function () { this.got += Math.max(0, Math.floor((this.limit - this.time) / 3)); };
BiciGame.prototype.tap = function () {
  if (this.caido > 0) return;
  if (this.aire) { this.aprieta = !this.aprieta; if (this.aprieta) Sound.swish(); return; }   /* otro toque también suelta (por si el mando no avisa) */
  var sl = this.slope(this.s), seg = Math.floor((this.s - this.lam / 4) / this.lam);
  if (sl > 0.12 && seg !== this.lastSeg) {
    this.lastSeg = seg; this.v += this.boost; this.flash = 0.4; this.flashOk = true; Sound.swish();
    Particles.burst(this.px - 30, this.y(this.s), '#c8a06a', 8);
  } else if (sl < -0.12) {
    this.v -= 20; this.flash = 0.4; this.flashOk = false; Sound.click();
  }
};
BiciGame.prototype.luz3D = ['20,10,0', 0.28];
BiciGame.prototype.world = function (c) {
  var t = this.t, off = this.s - this.px;
  cielo3D(c, '#64b8f0', '#e6f6ff', 420, { x: 1060, y: 96, r: 230, ang: 2.2 }, t);
  nube3D(c, ((-this.s * 0.05 + 300) % 1500 + 1500) % 1500 - 120, 90, 0.8); nube3D(c, ((-this.s * 0.04 + 1000) % 1500 + 1500) % 1500 - 120, 150, 0.6);
  montes3D(c, [{ y: 330, alto: 110, col1: '#a9c9b6', col2: '#c4dccd', f: 0.004, v: 0.08 }, { y: 400, alto: 90, col1: '#a6d06a', col2: '#86b84f', f: 0.006, v: 0.2 }], this.s, '225,242,255');
  var o2 = (this.s * 0.5) % 260;
  for (var tr = -1; tr < 7; tr++) {
    var tx = tr * 260 - o2 + 60;
    c.fillStyle = 'rgba(0,40,0,0.25)'; ellipse(c, tx - 10, 410, 34, 6); c.fill();
    var tk = c.createLinearGradient(tx - 6, 0, tx + 6, 0); tk.addColorStop(0, '#8a6440'); tk.addColorStop(1, '#4a3019');
    c.fillStyle = tk; c.fillRect(tx - 6, 340, 12, 70);
    var tg = c.createRadialGradient(tx + 12, 302, 5, tx, 320, 52);
    tg.addColorStop(0, '#8fd36a'); tg.addColorStop(0.6, '#4caf50'); tg.addColorStop(1, '#2a6e2e');
    c.fillStyle = tg; ellipse(c, tx, 320, 40, 50); c.fill(); outline(c, 2);
  }
  /* pista */
  /* pista con grosor: primero la parte de arriba (se ve un poco desde arriba), luego el canto */
  c.beginPath(); c.moveTo(0, H);
  for (var xb = 0; xb <= W; xb += 10) c.lineTo(xb + 14, this.y(xb + off) - 16);
  c.lineTo(W, H); c.closePath();
  c.fillStyle = '#c99060'; c.fill();
  c.strokeStyle = 'rgba(255,235,200,0.5)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); c.moveTo(0, H);
  for (var x = 0; x <= W; x += 10) c.lineTo(x, this.y(x + off));
  c.lineTo(W, H); c.closePath();
  var pg = c.createLinearGradient(0, 380, 0, H); pg.addColorStop(0, '#a0683f'); pg.addColorStop(1, '#6e4426');
  c.fillStyle = pg; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 4; c.stroke();
  c.fillStyle = 'rgba(70,40,20,0.35)';
  for (var pd = 0; pd < 26; pd++) { var pxx = ((pd * 97 - off) % 1300 + 1300) % 1300 - 10; ellipse(c, pxx, this.y(pxx + off) + 40 + (pd % 4) * 30, 6, 3); c.fill(); }
  c.strokeStyle = '#c98e5a'; c.lineWidth = 10;
  c.beginPath(); for (var x2 = 0; x2 <= W; x2 += 10) { var yy = this.y(x2 + off) + 8; if (!x2) c.moveTo(x2, yy); else c.lineTo(x2, yy); } c.stroke();
  c.fillStyle = '#6b8e23'; c.fillRect(0, 690, W, 30);
  /* meta */
  var fx = this.D - off;
  if (fx < W + 60) {
    var fy = this.y(this.D);
    limb(c, fx - 60, fy, fx - 60, fy - 160, 6, '#555'); limb(c, fx + 60, fy, fx + 60, fy - 160, 6, '#555');
    c.fillStyle = '#fff'; c.fillRect(fx - 60, fy - 170, 120, 36);
    c.fillStyle = '#111';
    for (var q = 0; q < 6; q++) for (var q2 = 0; q2 < 2; q2++) if ((q + q2) % 2) c.fillRect(fx - 60 + q * 20, fy - 170 + q2 * 18, 20, 18);
    text(c, 'META', fx, fy - 186, 22, '#fff', { stroke: OUT, strokeW: 5 });
  }
  /* huevos de chocolate en el aire sobre las crestas */
  var first = Math.ceil((off - this.lam / 4) / this.lam);
  for (var gi = Math.max(1, first); gi * this.lam + this.lam / 4 - off < W + 40; gi++) {
    if (this.taken[gi] || this.esRampa(gi)) continue;
    var gxx = gi * this.lam + this.lam / 4 - off;
    drawGem(c, gxx, this.y(gi * this.lam + this.lam / 4) - 130 + Math.sin(t * 4 + gi) * 5, 14, '#2ee6c9');
  }
  /* bici y ciclista */
  var b1 = this.s - 30, b2 = this.s + 30, y1 = this.y(b1), y2 = this.y(b2), lift = this.lift();
  var ang = Math.atan2(y2 - y1, 60), by = (y1 + y2) / 2 - lift;
  if (this.aire) { by = this.ay; ang = Math.atan2(this.avy, this.v) * 0.35; }
  if (this.caido > 0) ang = 1.3;
  c.save(); c.translate(this.px, by); c.rotate(ang);
  if (this.rot) { c.translate(0, -40); c.rotate(-this.rot); c.translate(0, 40); }
  var spin = this.s / 22;
  for (var w = -1; w <= 1; w += 2) {
    c.fillStyle = '#222'; ellipse(c, w * 30, -22, 22, 22); c.fill();
    c.fillStyle = '#cfd8dc'; ellipse(c, w * 30, -22, 15, 15); c.fill();
    c.strokeStyle = '#777'; c.lineWidth = 1.5;
    for (var sp = 0; sp < 3; sp++) { var a = spin + sp * Math.PI / 3; c.beginPath(); c.moveTo(w * 30 + Math.cos(a) * 15, -22 + Math.sin(a) * 15); c.lineTo(w * 30 - Math.cos(a) * 15, -22 - Math.sin(a) * 15); c.stroke(); }
  }
  limb(c, -30, -22, 0, -24, 7, OUT); limb(c, 0, -24, 30, -22, 7, OUT); limb(c, -8, -46, 0, -24, 7, OUT); limb(c, -8, -46, 24, -46, 7, OUT); limb(c, 24, -46, 30, -22, 7, OUT);
  limb(c, -30, -22, 0, -24, 4, '#e53935'); limb(c, 0, -24, 30, -22, 4, '#e53935'); limb(c, -8, -46, 0, -24, 4, '#e53935'); limb(c, -8, -46, 24, -46, 4, '#e53935'); limb(c, 24, -46, 30, -22, 4, '#e53935');
  limb(c, 24, -46, 26, -58, 4, '#333'); limb(c, 20, -58, 32, -58, 4, '#333');
  drawCharacter(c, this.p.id, -4, -30, 0.5, { t: t, pose: 'ski', noProp: true, noShadow: true, noFx: true, facing: 1 });
  c.restore();
  /* indicador */
  if (this.msgT > 0) text(c, this.msg, this.px + 40, 200, 44, '#ffd23f', { title: true, stroke: OUT, strokeW: 7 });
  if (this.state === 'play' && this.aire) {
    if (this.L <= 1 || !this.aprieta) text(c, this.aprieta ? '¡Suelta antes de caer!' : '¡Mantén pulsado!', this.px, by - charHeight(this.p.id, 0.5) - 90, 24, '#fff', { stroke: OUT, strokeW: 5 });
  } else if (this.state === 'play' && this.caido <= 0) {
    var down = this.slope(this.s) > 0.12;
    var iy = by - charHeight(this.p.id, 0.5) - 70;
    if (down) {
      c.fillStyle = '#2ecc71'; rr(c, this.px - 62, iy - 22, 124, 40, 20); c.fill(); outline(c, 2.4);
      text(c, '¡AHORA!', this.px, iy - 1, 24, '#fff', { stroke: OUT, strokeW: 4 });
    } else {
      c.globalAlpha = 0.7; text(c, 'espera…', this.px, iy, 20, '#fff', { stroke: OUT, strokeW: 4 }); c.globalAlpha = 1;
    }
    if (this.flash > 0) text(c, this.flashOk ? '¡Impulso!' : '¡Frenazo!', this.px + 120, by - 90, 26, this.flashOk ? '#ffd23f' : '#ff6b6b', { stroke: OUT, strokeW: 5 });
  }
};

/* =====================================================================
   PATINES EN NOCHEBUENA: se patina en círculo por la pista de hielo;
   al pulsar se cambia de carril para coger regalos y esquivar obstáculos.
   ===================================================================== */
function PatinajeGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [4, 9, 11, 12][L]; this.maxHits = [5, 3, 3, 3][L]; this.w = [0.5, 0.95, 1.05, 1.15][L];
  this.pRegalo = [0.55, 0.45, 0.42, 0.4][L]; this.hueco = [[0.55, 0.9], [0.4, 0.68], [0.37, 0.62], [0.35, 0.58]][L];
  this.pPareja = [0, 0.4, 0.5, 0.55][L]; /* regalo con un obstáculo justo al lado, en el otro carril */
  this.cx = 640; this.cy = 455; this.rx = 470; this.ry = 190; this.lanes = [1.0, 0.68];
  this.reset();
}
miniDefine(PatinajeGame, {
  titulo: 'Patines en Nochebuena',
  intro: ['Patina por la pista de hielo de Navidad y recoge los regalos.',
    'Pulsa para cambiar de carril. ¡Esquiva los muñecos de nieve y los pingüinos!'],
  falloT: '¡Patinazo!', falloM: function (g) { return 'Te has chocado ' + g.hits + ' veces.'; },
  finT: '¡Feliz Navidad!', finM: function (g) { return 'Has recogido ' + g.gifts + ' regalos y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
PatinajeGame.prototype.reset = function () {
  this.th = Math.PI / 2; this.lane = 0; this.laneR = 1; this.items = []; this.gifts = 0; this.hits = 0; this.inv = 0;
  this.nextTh = this.th + 1.4;
};
PatinajeGame.prototype.gems = function () { return Math.ceil(this.gifts / 2); };
PatinajeGame.prototype.label = function () { return 'Regalos: ' + this.gifts + ' de ' + this.target; };
PatinajeGame.prototype.frac = function () { return this.gifts / this.target; };
PatinajeGame.prototype.lives = function () { return [this.maxHits, this.hits]; };
PatinajeGame.prototype.pos = function (th, r) { return [this.cx + Math.cos(th) * this.rx * r, this.cy + Math.sin(th) * this.ry * r]; };
PatinajeGame.prototype.tap = function () { this.lane = 1 - this.lane; Sound.swish(); };
PatinajeGame.prototype.step = function (dt) {
  this.th += this.w * dt; this.inv -= dt;
  var target = this.lanes[this.lane];
  this.laneR += clamp(target - this.laneR, -3 * dt, 3 * dt);
  while (this.nextTh < this.th + 3.2) {
    var gift = Math.random() < this.pRegalo, lane = randInt(0, 1);
    this.items.push({ th: this.nextTh, lane: lane, k: gift ? 'regalo' : pick(['muneco', 'pinguino']),
      col: pick(['#e53935', '#43a047', '#1e88e5', '#8e24aa']), rib: pick(['#ffd23f', '#ffffff']) });
    if (gift && Math.random() < this.pPareja) this.items.push({ th: this.nextTh, lane: 1 - lane, k: pick(['muneco', 'pinguino']) });
    this.nextTh += rand(this.hueco[0], this.hueco[1]);
  }
  for (var i = this.items.length - 1; i >= 0; i--) {
    var it = this.items[i], d = it.th - this.th;
    if (d < -0.6) { this.items.splice(i, 1); continue; }
    if (it.done || Math.abs(d) > 0.07 || Math.abs(this.laneR - this.lanes[it.lane]) > 0.13) continue;
    var p = this.pos(it.th, this.lanes[it.lane]);
    if (it.k === 'regalo') {
      it.done = true; this.gifts++; Sound.gem(); Particles.burst(p[0], p[1] - 20, '#ffd23f', 12);
      if (this.gifts >= this.target) { this.win(); return; }
    } else if (this.inv <= 0) {
      it.done = true; this.hits++; this.inv = 1; this.shake = 0.6; Sound.hit();
      if (this.hits >= this.maxHits) { this.lose(); return; }
    }
  }
};
PatinajeGame.prototype.luz3D = ['5,10,40', 0.4];
PatinajeGame.prototype.world = function (c) {
  var t = this.t;
  cielo3D(c, '#081333', '#2c3e70', 260, null, t);
  for (var st = 0; st < 40; st++) { var sx = (st * 97) % W, sy = (st * 53) % 200; c.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(t * 2 + st)) + ')'; ellipse(c, sx, sy, 1.3, 1.3); c.fill(); }
  var lg = c.createRadialGradient(1120, 70, 4, 1120, 70, 120); lg.addColorStop(0, 'rgba(255,255,230,0.9)'); lg.addColorStop(0.2, 'rgba(255,255,230,0.3)'); lg.addColorStop(1, 'rgba(255,255,230,0)');
  c.fillStyle = lg; c.fillRect(1000, 0, 240, 200); c.fillStyle = '#fffbe6'; ellipse(c, 1120, 70, 26, 26); c.fill();
  /* casas con volumen: fachada, lado en sombra, tejado con nieve y ventanas que brillan */
  for (var hs = 0; hs < 9; hs++) {
    var hx = hs * 150 - 20, hh = 80 + (hs % 3) * 30, top = 250 - hh;
    c.fillStyle = '#121d3a'; c.beginPath(); c.moveTo(hx + 120, top); c.lineTo(hx + 140, top + 8); c.lineTo(hx + 140, 250); c.lineTo(hx + 120, 250); c.closePath(); c.fill();
    var fg = c.createLinearGradient(0, top, 0, 250); fg.addColorStop(0, '#2a3b66'); fg.addColorStop(1, '#1b2a4e');
    c.fillStyle = fg; c.fillRect(hx, top, 120, hh);
    c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(hx - 8, top + 2); c.lineTo(hx + 60, top - 30); c.lineTo(hx + 128, top + 2); c.lineTo(hx + 120, top + 8); c.lineTo(hx, top + 8); c.closePath(); c.fill();
    for (var wi = 0; wi < 3; wi++) {
      var wg = c.createRadialGradient(hx + 23 + wi * 35, top + 27, 1, hx + 23 + wi * 35, top + 27, 26);
      wg.addColorStop(0, 'rgba(255,213,79,0.45)'); wg.addColorStop(1, 'rgba(255,213,79,0)');
      c.fillStyle = wg; c.fillRect(hx + wi * 35 - 3, top + 1, 52, 52);
      c.fillStyle = '#ffd54f'; c.fillRect(hx + 15 + wi * 35, top + 20, 16, 14);
    }
  }
  /* plaza nevada que se aleja */
  var ng = c.createLinearGradient(0, 250, 0, H); ng.addColorStop(0, '#b9c9e2'); ng.addColorStop(1, '#f3f8ff');
  c.fillStyle = ng; c.fillRect(0, 250, W, H - 250);
  /* la pista: borde con grosor (pared roja) y hielo que refleja las luces */
  c.fillStyle = '#5a1220'; ellipse(c, this.cx, this.cy + 16, this.rx * 1.18, this.ry * 1.3); c.fill();
  c.fillStyle = '#8b1e2d'; ellipse(c, this.cx, this.cy, this.rx * 1.18, this.ry * 1.3); c.fill(); outline(c, 3);
  var ice = c.createRadialGradient(this.cx - 120, this.cy - 60, 30, this.cx, this.cy, this.rx * 1.1);
  ice.addColorStop(0, '#ffffff'); ice.addColorStop(1, '#bfe3f7');
  c.fillStyle = ice; ellipse(c, this.cx, this.cy, this.rx * 1.12, this.ry * 1.22); c.fill();
  for (var lt = 0; lt < 28; lt++) {
    var a = lt / 28 * Math.PI * 2, lx = this.cx + Math.cos(a) * this.rx * 1.15, ly = this.cy + Math.sin(a) * this.ry * 1.26;
    c.fillStyle = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'][(lt + Math.floor(t * 3)) % 4]; ellipse(c, lx, ly, 4, 4); c.fill();
  }
  c.save(); c.beginPath(); ellipse(c, this.cx, this.cy, this.rx * 1.12, this.ry * 1.22); c.clip();
  for (var rf = 0; rf < 9; rf++) {
    var rfx = this.cx - this.rx + rf * this.rx * 0.25, rg = c.createLinearGradient(0, this.cy - this.ry, 0, this.cy + this.ry);
    rg.addColorStop(0, 'rgba(255,240,170,0.25)'); rg.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = rg; c.fillRect(rfx - 6, this.cy - this.ry * 1.2, 12, this.ry * 2.4);
  }
  c.restore();
  c.strokeStyle = 'rgba(120,170,210,0.5)'; c.lineWidth = 2; c.setLineDash([10, 10]);
  for (var ln = 0; ln < 2; ln++) { ellipse(c, this.cx, this.cy, this.rx * this.lanes[ln], this.ry * this.lanes[ln]); c.stroke(); }
  c.setLineDash([]);
  var list = [];
  for (var i = 0; i < this.items.length; i++) {
    var it = this.items[i]; if (it.done) continue;
    var p = this.pos(it.th, this.lanes[it.lane]); list.push({ y: p[1], f: 'it', it: it, p: p });
  }
  var me = this.pos(this.th, this.laneR); list.push({ y: me[1], f: 'me', p: me });
  list.push({ y: this.cy + 5, f: 'tree' });
  list.sort(function (a, b) { return a.y - b.y; });
  for (var k = 0; k < list.length; k++) {
    var L = list[k];
    if (L.f === 'tree') this.drawTree(c);
    else {
      var dep = 0.62 + 0.22 * ((L.p[1] - this.cy) / this.ry);
      if (L.f === 'me') {
        var show = this.inv <= 0 || Math.floor(t * 12) % 2 === 0;
        if (show) drawCharacter(c, this.p.id, L.p[0], L.p[1], dep * 0.85, { t: t, pose: 'ski', facing: -Math.sin(this.th) >= 0 ? 1 : -1, noProp: true });
      } else if (L.it.k === 'regalo') drawGift(c, L.p[0], L.p[1], dep * 1.3, L.it.col, L.it.rib);
      else if (L.it.k === 'muneco') drawSnowman(c, L.p[0], L.p[1], dep * 1.25, t);
      else drawPenguin(c, L.p[0], L.p[1], dep * 1.3, t);
    }
  }
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (var sn = 0; sn < 50; sn++) {
    var fx = (sn * 131 + Math.sin(t + sn) * 30) % W, fy = (sn * 67 + t * (30 + sn % 20)) % H;
    ellipse(c, fx, fy, 2 + (sn % 3), 2 + (sn % 3)); c.fill();
  }
};
PatinajeGame.prototype.drawTree = function (c) {
  var x = this.cx, y = this.cy + 10, t = this.t;
  c.fillStyle = '#6d4c2f'; c.fillRect(x - 10, y - 30, 20, 30);
  var lv = [[90, -30, -110], [70, -90, -170], [50, -150, -220]];
  for (var i = 0; i < lv.length; i++) {
    c.fillStyle = '#2e7d32';
    c.beginPath(); c.moveTo(x - lv[i][0], y + lv[i][1]); c.lineTo(x + lv[i][0], y + lv[i][1]); c.lineTo(x, y + lv[i][2]); c.closePath(); c.fill(); outline(c, 2.4);
  }
  var balls = [[-40, -50], [30, -60], [-20, -110], [25, -125], [0, -170], [-50, -40], [55, -42]];
  for (var b = 0; b < balls.length; b++) {
    c.fillStyle = ['#ff5252', '#ffd740', '#40c4ff'][b % 3]; ellipse(c, x + balls[b][0], y + balls[b][1], 6, 6); c.fill();
  }
  drawStar(c, x, y - 228, 18 + Math.sin(t * 4) * 2, '#ffd23f');
};

/* =====================================================================
   BALLET CON CONSTANTINA: juego de ritmo. Las estrellas viajan hasta el
   círculo y se pulsa justo cuando llegan para hacer un paso de baile.
   ===================================================================== */
function BalletGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [6, 9, 11, 13][L]; this.maxMiss = [5, 4, 3, 3][L];
  this.beat = [1.5, 1.05, 0.92, 0.82][L]; this.ventana = [70, 54, 45, 38][L];
  this.tx = 300; this.ny = 175; this.startX = 1180; this.travel = 2.2;
  this.reset();
}
miniDefine(BalletGame, {
  titulo: 'Ballet con Constantina',
  intro: ['La profesora Constantina marca el ritmo con su bastón. Las estrellas viajan hacia el círculo.',
    'Pulsa justo cuando una estrella llegue al círculo para hacer un paso de baile.'],
  falloT: '¡Uy, se perdió el ritmo!', falloM: function (g) { return 'Has fallado ' + g.miss + ' pasos.'; },
  finT: '¡Bravo, bravísimo!', finM: function (g) { return 'Constantina está encantada: ' + g.perf + ' pasos perfectos y ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
BalletGame.prototype.reset = function () {
  this.notes = []; this.hits = 0; this.miss = 0; this.perf = 0; this.nextB = 0.6; this.spin = 0; this.move = 0;
  this.msg = '¡Y un, dos, tres!'; this.msgT = 0; this.sad = 0; this.tap0 = 0;
};
BalletGame.prototype.gems = function () { return Math.ceil(this.perf / 2); };
BalletGame.prototype.label = function () { return 'Pasos: ' + this.hits + ' de ' + this.target; };
BalletGame.prototype.frac = function () { return this.hits / this.target; };
BalletGame.prototype.lives = function () { return [this.maxMiss, this.miss]; };
BalletGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.2; };
BalletGame.prototype.step = function (dt) {
  this.nextB -= dt;
  if (this.nextB <= 0) { this.notes.push({ x: this.startX, done: false }); this.nextB = this.beat; this.tap0 = 0.25;
    if (Sound.ac) Musica.sincronizar(this.beat, Sound.ac.currentTime + this.travel); else Sound.drum(); }
  var v = (this.startX - this.tx) / this.travel;
  for (var i = this.notes.length - 1; i >= 0; i--) {
    var n = this.notes[i];
    n.x -= v * dt;
    if (!n.done && n.x < this.tx - this.ventana) { n.done = true; this.missStep('¡Se escapó la estrella!'); if (this.state !== 'play') return; }
    if (n.x < -40) this.notes.splice(i, 1);
  }
};
BalletGame.prototype.anim = function (dt) {
  this.spin = Math.max(0, this.spin - dt / 0.6); this.msgT -= dt; this.sad -= dt; this.tap0 -= dt;
};
BalletGame.prototype.missStep = function (m) {
  this.miss++; this.sad = 0.8; this.say(m); Sound.hit();
  if (this.miss >= this.maxMiss) this.lose();
};
BalletGame.prototype.tap = function () {
  var best = null, bd = 1e9;
  for (var i = 0; i < this.notes.length; i++) {
    var n = this.notes[i]; if (n.done) continue;
    var d = Math.abs(n.x - this.tx); if (d < bd) { bd = d; best = n; }
  }
  if (best && bd <= this.ventana) {
    best.done = true; best.hit = true; this.hits++; this.spin = 1; this.move = (this.move + 1) % 3;
    if (bd < this.ventana * 0.4) { this.perf++; this.say('¡Perfecto!'); } else this.say('¡Bien!');
    Sound.gem(); Particles.burst(this.tx, this.ny, '#ff8fc8', 14);
    if (this.hits >= this.target) this.win();
  } else this.missStep('¡Uy, a destiempo!');
};
BalletGame.prototype.luz3D = ['40,10,30', 0.28];
BalletGame.prototype.world = function (c) {
  var t = this.t;
  /* sala de ballet con fondo: pared del fondo, paredes laterales en perspectiva y suelo de tarima */
  var pw = c.createLinearGradient(0, 0, 0, 520); pw.addColorStop(0, '#f3c6d8'); pw.addColorStop(1, '#fbe3ec');
  c.fillStyle = pw; c.fillRect(0, 0, W, 520);
  c.fillStyle = '#e6a9c1'; c.beginPath(); c.moveTo(0, 0); c.lineTo(70, 40); c.lineTo(70, 520); c.lineTo(0, 560); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(W, 0); c.lineTo(W - 70, 40); c.lineTo(W - 70, 520); c.lineTo(W, 560); c.closePath(); c.fill();
  c.fillStyle = '#e9b8cb'; c.fillRect(70, 470, W - 140, 50);
  c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(70, 468, W - 140, 4);
  /* ventanas altas con rayos de luz que caen hacia el suelo */
  for (var v = 0; v < 3; v++) {
    var vx = 230 + v * 360;
    c.fillStyle = '#cfe8ff'; rr(c, vx, 50, 90, 160, 45); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; rr(c, vx, 50, 90, 160, 45); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,240,220,0.09)';
    c.beginPath(); c.moveTo(vx, 120); c.lineTo(vx + 90, 120); c.lineTo(vx + 210, H); c.lineTo(vx + 40, H); c.closePath(); c.fill();
    c.restore();
  }
  /* espejo grande con marco de madera y brillo */
  c.fillStyle = 'rgba(0,0,0,0.12)'; rr(c, 126, 268, 1040, 230, 8); c.fill();
  var mg = c.createLinearGradient(120, 260, 1160, 490); mg.addColorStop(0, '#e6f2fa'); mg.addColorStop(0.5, '#c9e0ef'); mg.addColorStop(1, '#e2eef7');
  c.fillStyle = mg; rr(c, 120, 260, 1040, 230, 8); c.fill();
  c.strokeStyle = '#b0896a'; c.lineWidth = 10; rr(c, 120, 260, 1040, 230, 8); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.45)';
  c.beginPath(); c.moveTo(220, 270); c.lineTo(300, 270); c.lineTo(200, 480); c.lineTo(130, 480); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(340, 270); c.lineTo(370, 270); c.lineTo(270, 480); c.lineTo(240, 480); c.closePath(); c.fill();
  /* barra con su sombra en el espejo */
  c.strokeStyle = 'rgba(60,40,30,0.25)'; c.lineWidth = 8; c.beginPath(); c.moveTo(80, 436); c.lineTo(1200, 436); c.stroke();
  limb(c, 80, 420, 1200, 420, 12, OUT); limb(c, 80, 420, 1200, 420, 8, '#c49a6c');
  c.strokeStyle = 'rgba(255,240,220,0.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(82, 417); c.lineTo(1198, 417); c.stroke();
  /* tarima: las tablas se abren hacia delante (perspectiva) */
  var fl = c.createLinearGradient(0, 520, 0, H);
  fl.addColorStop(0, '#b47a48'); fl.addColorStop(1, '#d69a62');
  c.fillStyle = fl; c.fillRect(0, 520, W, 200);
  c.strokeStyle = 'rgba(80,40,20,0.35)'; c.lineWidth = 2;
  for (var b = -10; b < 24; b++) { c.beginPath(); c.moveTo(640 + (b * 60 - 640) * 0.8, 520); c.lineTo(640 + (b * 60 - 640) * 1.6, H); c.stroke(); }
  c.fillStyle = 'rgba(255,240,220,0.18)'; ellipse(c, 640, 600, 420, 50); c.fill();
  var ao = c.createLinearGradient(0, 516, 0, 545); ao.addColorStop(0, 'rgba(60,20,10,0.35)'); ao.addColorStop(1, 'rgba(60,20,10,0)');
  c.fillStyle = ao; c.fillRect(0, 516, W, 30);
  /* carril de las estrellas */
  c.fillStyle = 'rgba(255,255,255,0.75)'; rr(c, 150, this.ny - 46, 1070, 92, 46); c.fill(); outline(c, 3);
  c.fillStyle = 'rgba(46,204,113,0.3)'; rr(c, this.tx - this.ventana, this.ny - 40, this.ventana * 2, 80, 30); c.fill();
  var pulse = this.tap0 > 0 ? 1.15 : 1;
  c.strokeStyle = OUT; c.lineWidth = 8; ellipse(c, this.tx, this.ny, 34 * pulse, 34 * pulse); c.stroke();
  c.strokeStyle = '#ff6fae'; c.lineWidth = 5; ellipse(c, this.tx, this.ny, 34 * pulse, 34 * pulse); c.stroke();
  for (var i = 0; i < this.notes.length; i++) {
    var n = this.notes[i];
    if (n.hit) continue;
    c.globalAlpha = n.done ? 0.35 : 1;
    drawStar(c, n.x, this.ny, 24, '#ffd23f');
    c.globalAlpha = 1;
  }
  /* bailarín/a */
  var poses = ['up', 'wave', 'jump'];
  var pose = this.spin > 0 ? poses[this.move] : (this.sad > 0 ? 'idle' : 'idle');
  c.save(); c.translate(600, 660);
  if (this.spin > 0) c.scale(Math.cos(this.spin * Math.PI * 2), 1);
  drawCharacter(c, this.p.id, 0, -(this.spin > 0 ? Math.sin(this.spin * Math.PI) * 30 : 0), 1.0, { t: t, pose: pose, noProp: true, noFx: true });
  c.restore();
  /* Constantina */
  drawConstantina(c, 1010, 680, 0.8, t, { tap: this.tap0 > 0 ? 1 : 0, sad: this.sad > 0 });
  text(c, 'Constantina', 1010, 706, 20, '#5a2a40', { stroke: '#fff', strokeW: 4 });
  var m = this.state === 'play' && this.msgT > 0 ? this.msg : '¡Y un, dos, tres!';
  drawBubble(c, 760, 250, 300, 80, 990, 380, m, 26);
};

var MAS_MINIJUEGOS = {
  pesca: PescaGame, lagartijas: LagartijasGame, cangrejos: CangrejosGame, halloween: HalloweenGame,
  natacion: NadoGame, bici: BiciGame, patinaje: PatinajeGame, ballet: BalletGame
};
for (var mk in MAS_MINIJUEGOS) if (MAS_MINIJUEGOS.hasOwnProperty(mk)) MINIJUEGOS[mk] = MAS_MINIJUEGOS[mk];
