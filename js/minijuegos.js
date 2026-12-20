'use strict';
/* Minijuegos de un solo botón (tocar la pantalla, ESPACIO, ENTER u OK del mando).
   Cada uno recibe (jugador, alTerminar) y llama a alTerminar(gemasConseguidas, superado).
   Hay 3 intentos: si se fallan los tres, superado es false y en el tablero se retrocede. */

var MAX_INTENTOS = 3;
function miniLives(c, max, used) {
  for (var i = 0; i < max; i++) drawHeart(c, 1190 - (max - 1 - i) * 34, 40, 13, i < max - used ? '#ff4d6d' : 'rgba(255,255,255,0.35)');
}
function miniTries(c, g) {
  if (g.reto) { text(c, '¡Reto para todos!', 20, 96, 22, '#ffd23f', { align: 'left', stroke: '#000', strokeW: 5 }); return; }
  text(c, 'Intento ' + g.tries + ' de ' + MAX_INTENTOS, 20, 96, 22, '#fff', { align: 'left', stroke: '#000', strokeW: 5 });
}
function miniFail(g) { g.state = 'fallo'; g.st = 0; Sound.bad(); }
/* Al pulsar tras fallar: otro intento o, si no quedan, volver al tablero. */
function miniFailPress(g, gems) {
  if (g.st <= 1) return;
  if (g.reto) { g.onDone(gems, false); return; }
  if (g.tries >= MAX_INTENTOS) { g.onDone(gems, false); return; }
  g.tries++; g.reset(); g.state = 'play'; g.st = 0;
  if (g.onRetry) g.onRetry();
}
function miniFailPanel(c, g, title, why) {
  if (g.reto) {
    miniPanel(c, '¡Fin del reto!', [why, '¡Buen intento! Veremos quién llega más lejos.'], g.st > 1 ? 'Pulsa para continuar' : '', g.t);
    return;
  }
  var last = g.tries >= MAX_INTENTOS, left = MAX_INTENTOS - g.tries;
  miniPanel(c, last ? '¡Sin intentos!' : title,
    last ? [why, 'Has usado los ' + MAX_INTENTOS + ' intentos: en el tablero retrocederás ' + retrocesoDe(g.p) + (retrocesoDe(g.p) === 1 ? ' casilla.' : ' casillas.')]
      : [why, '¡No pasa nada! Te ' + (left === 1 ? 'queda 1 intento.' : 'quedan ' + left + ' intentos.')],
    g.st > 1 ? (last ? 'Pulsa para volver al tablero' : 'Pulsa para intentarlo otra vez') : '', g.t);
}

function nivelDe(p) { return NIVEL_NUM[CHARS[p.id].level]; }

function miniPanel(c, title, lines, foot, t) {
  c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, W, H);
  drawParchment(c, 220, 140, 840, 440);
  text(c, title, 640, 215, fitSize(c, title, 760, 54, true), '#7a3b10', { title: true });
  textParrafos(c, lines, 640, 262, 488, 740, 30, '#4a2a10');
  if (window.Voz) Voz.panel(title, lines, foot === '¡Pulsa para empezar!');
  if (foot) {
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
    text(c, foot, 640, 520, 32, '#b4521a');
    c.globalAlpha = 1;
  }
}
/* Última frase del panel final: en un reto para todos no hay pregunta de Manolo. */
function lineaFin(g) { return g.reto ? '¡Reto completado! Veremos quién gana.' : '¡Ahora, a buscar a ' + GUIA.nombre + ' para la pregunta final!'; }
function miniHUD(c, frac, label, gems, p, t) {
  if (Game.scene && Game.scene.p === p) Game.scene.ultimoFrac = clamp(frac, 0, 1);
  /* barra de progreso de cristal */
  c.save(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
  c.fillStyle = 'rgba(255,255,255,0.72)'; rr(c, 300, 16, 680, 44, 22); c.fill();
  c.restore();
  var bw = Math.max(32, 668 * clamp(frac, 0, 1));
  var pg = c.createLinearGradient(0, 22, 0, 54);
  pg.addColorStop(0, '#ffe680'); pg.addColorStop(1, '#f5a623');
  c.fillStyle = pg; rr(c, 306, 22, bw, 32, 16); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)'; rr(c, 312, 25, Math.max(20, bw - 12), 10, 5); c.fill();
  text(c, label, 640, 39, 22, '#3a2208', { stroke: 'rgba(255,255,255,0.7)', strokeW: 4 });
  /* retrato con aro blanco y contador de huevos */
  c.save(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 10; c.shadowOffsetY = 3;
  c.fillStyle = '#fff'; ellipse(c, 50, 42, 34, 34); c.fill(); c.restore();
  drawPortrait(c, p.id, 50, 42, 30, t);
  c.fillStyle = 'rgba(0,0,0,0.28)'; rr(c, 90, 22, 92, 40, 20); c.fill();
  drawGem(c, 110, 42, 16, '#2ee6c9');
  text(c, '× ' + gems, 134, 42, 30, '#fff', { align: 'left', stroke: '#000', strokeW: 5 });
}

/* =====================================================================
   1) HUIDA DEL T-REX: corre y salta obstáculos hasta la cueva.
   ===================================================================== */
function RunnerGame(player, onDone) {
  this.p = player; this.onDone = onDone;
  var L = this.L = nivelDe(player);
  this.speed = [250, 370, 410, 460][L];
  this.duration = [15, 21, 24, 27][L];
  this.maxHits = [5, 4, 3, 3][L];
  this.ground = 610;
  this.px = 470;
  this.charS = 0.85;
  this.bodyH = charHeight(player.id, this.charS) * 0.8;
  this.t = 0; this.st = 0; this.scroll = 0;
  this.state = 'intro'; this.tries = 1;
  this.reset();
}
RunnerGame.prototype.onRetry = function () { Sound.roar(); };
/* Tema de la carrera (la de Halloween cambia estas piezas). */
RunnerGame.prototype.txt = {
  titulo: '¡Pesadilla Jurásica!',
  intro: ['Un T-Rex te persigue por la jungla. Salta los troncos y las rocas para llegar a la cueva. Tienes 3 intentos.',
    'Toca la pantalla o pulsa ESPACIO / OK para saltar.'],
  hud: '¡Corre hasta la cueva!', falloT: '¡Te ha pillado!', falloM: 'El T-Rex te ha alcanzado.', finT: '¡A salvo en la cueva!'
};
RunnerGame.prototype.obsKinds = function (L) { return L >= 2 ? ['tronco', 'roca', 'tocon'] : ['tronco', 'roca']; };
RunnerGame.prototype.obsDims = { tronco: [66, 34], roca: [50, 42], tocon: [40, 54] };
RunnerGame.prototype.drawObs = function (c, o, ground) { drawObstacle(c, o, ground); };
/* Dónde va el perseguidor: al principio (sin golpes) y cuánto se queda detrás del personaje con el último golpe. */
RunnerGame.prototype.chaserX0 = 120;
RunnerGame.prototype.chaserGap = 190;
RunnerGame.prototype.drawChaser = function (c, x, y, run, caught) {
  drawTRex3D(c, x, y, 0.9, this.t, { run: run, jaw: caught ? 0.45 : undefined });
};
/* T-Rex con volumen: se dibuja aparte y se le pone luz del atardecer por arriba y por delante,
   sombra por abajo, una sombra en el suelo y polvo al pisar. */
var TREX_LIENZO = null, TREX_SILUETA = null;
function drawTRex3D(c, x, y, s, t, o) {
  if (LIGERO) { drawTRex(c, x, y, s, t, { run: o.run, jaw: o.jaw }); return; }
  var ox = Math.ceil(225 * s), oy = Math.ceil(280 * s), w = Math.ceil(435 * s), h = Math.ceil(300 * s);
  if (!TREX_LIENZO) TREX_LIENZO = document.createElement('canvas');
  var cv = TREX_LIENZO;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  var k = cv.getContext('2d');
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h);
  drawTRex(k, ox, oy, s, t, { run: o.run, jaw: o.jaw, sinSombra: true });
  k.globalCompositeOperation = 'source-atop';
  var g = k.createLinearGradient(0, oy - 266 * s, 0, oy);
  g.addColorStop(0, 'rgba(255,225,170,0.32)'); g.addColorStop(0.45, 'rgba(255,225,170,0)');
  g.addColorStop(0.7, 'rgba(50,0,0,0.12)'); g.addColorStop(1, 'rgba(40,0,0,0.45)');
  k.fillStyle = g; k.fillRect(0, 0, w, h);
  var g2 = k.createLinearGradient(ox - 215 * s, 0, ox + 200 * s, 0);
  g2.addColorStop(0, 'rgba(40,0,0,0.3)'); g2.addColorStop(0.55, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(255,205,130,0.3)');
  k.fillStyle = g2; k.fillRect(0, 0, w, h);
  var g3 = k.createRadialGradient(ox - 20 * s, oy - 190 * s, 4, ox - 20 * s, oy - 190 * s, 120 * s);
  g3.addColorStop(0, 'rgba(255,240,215,0.3)'); g3.addColorStop(1, 'rgba(255,240,215,0)');
  k.fillStyle = g3; k.fillRect(0, 0, w, h);
  k.globalCompositeOperation = 'source-over';
  /* silueta oscura alrededor (contorno), para que destaque sobre la selva */
  if (!TREX_SILUETA) TREX_SILUETA = document.createElement('canvas');
  var sv = TREX_SILUETA;
  if (sv.width !== w || sv.height !== h) { sv.width = w; sv.height = h; }
  var q = sv.getContext('2d');
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.drawImage(cv, 0, 0);
  q.globalCompositeOperation = 'source-in'; q.fillStyle = '#3a0d06'; q.fillRect(0, 0, w, h);
  q.globalCompositeOperation = 'source-over';
  sombraBlanda(c, x + 10 * s, y - 4, 200 * s, 16, 0);
  for (var a = 0; a < 4; a++) c.drawImage(sv, x - ox + Math.round(Math.cos(a * Math.PI / 2 + 0.785) * 3.5), y - oy + Math.round(Math.sin(a * Math.PI / 2 + 0.785) * 3.5));
  c.drawImage(cv, x - ox, y - oy);
  if (o && o.run !== false) {
    for (var d = 0; d < 4; d++) {
      var f = (t * 1.6 + d / 4) % 1;
      c.fillStyle = 'rgba(214,180,130,' + (0.45 * (1 - f)) + ')';
      ellipse(c, x - 30 * s - f * 90, y - 10 - f * 26, 10 + f * 16, 7 + f * 10); c.fill();
    }
  }
}
RunnerGame.prototype.drawGoal = function (c, cx, ground) {
  var g = c.createLinearGradient(cx - 40, ground - 300, cx + 420, ground);
  g.addColorStop(0, '#a89a84'); g.addColorStop(0.5, '#7a6d5b'); g.addColorStop(1, '#4a4034');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(cx - 40, ground + 10); c.quadraticCurveTo(cx + 40, ground - 300, cx + 360, ground - 240);
  c.lineTo(cx + 420, ground + 10); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(40,30,20,0.35)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx + 230, ground - 220); c.lineTo(cx + 260, ground - 120); c.lineTo(cx + 320, ground - 80); c.moveTo(cx + 20, ground - 150); c.lineTo(cx + 60, ground - 190); c.stroke();
  var cg = c.createRadialGradient(cx + 120, ground - 40, 10, cx + 120, ground - 60, 150);
  cg.addColorStop(0, '#000'); cg.addColorStop(1, '#2a221a');
  c.fillStyle = cg;
  c.beginPath(); c.moveTo(cx + 40, ground + 10); c.quadraticCurveTo(cx + 110, ground - 210, cx + 200, ground + 10); c.closePath(); c.fill();
  /* hiedra colgando y una antorcha que invita a entrar */
  c.strokeStyle = '#3d7a1f'; c.lineWidth = 3;
  for (var i = 0; i < 5; i++) { c.beginPath(); c.moveTo(cx + 60 + i * 26, ground - 150 - (i % 2) * 20); c.quadraticCurveTo(cx + 66 + i * 26, ground - 110, cx + 58 + i * 26, ground - 80 + (i % 3) * 14); c.stroke(); }
  var fl = 0.7 + 0.3 * Math.sin(this.t * 13);
  var tg = c.createRadialGradient(cx + 230, ground - 110, 2, cx + 230, ground - 110, 90);
  tg.addColorStop(0, 'rgba(255,200,90,' + (0.55 * fl) + ')'); tg.addColorStop(1, 'rgba(255,200,90,0)');
  c.fillStyle = tg; c.fillRect(cx + 140, ground - 200, 180, 180);
  c.fillStyle = '#5a3416'; rr(c, cx + 226, ground - 104, 8, 40, 3); c.fill();
  c.fillStyle = '#ffb347'; ellipse(c, cx + 230, ground - 114, 7, 12 * fl); c.fill();
  c.fillStyle = '#fff2b0'; ellipse(c, cx + 230, ground - 110, 3, 6 * fl); c.fill();
};
RunnerGame.prototype.reset = function () {
  this.h = 0; this.vh = 0; this.onGround = true;
  this.obs = []; this.gems = []; this.time = 0; this.dist = 0; this.nextObs = 420;
  this.hits = 0; this.inv = 0; this.trexX = this.chaserX0; this.lunge = 0; this.got = 0; this.caveX = null; this.shake = 0;
};
RunnerGame.prototype.onPress = function () {
  if (this.state === 'intro') { this.state = 'play'; this.st = 0; Sound.roar(); return; }
  if ((this.state === 'play' || this.state === 'meta') && this.onGround) {
    this.vh = 870; this.onGround = false; Sound.jump(); return;
  }
  if (this.state === 'fallo') { miniFailPress(this, this.got); return; }
  if (this.state === 'fin' && this.st > 0.8) this.onDone(this.got, true);
};
RunnerGame.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  this.shake = Math.max(0, this.shake - dt * 2);
  if (this.state !== 'play' && this.state !== 'meta') {
    if (this.state === 'fin') this.trexX -= 120 * dt;
    return;
  }
  var L = this.L, v = this.speed;
  this.time += dt;
  this.scroll += v * dt;
  this.dist += v * dt;
  if (!this.onGround) {
    this.h += this.vh * dt; this.vh -= 2400 * dt;
    if (this.h <= 0) { this.h = 0; this.vh = 0; this.onGround = true; }
  }
  if (this.inv > 0) this.inv -= dt;
  if (this.lunge > 0) this.lunge = Math.max(0, this.lunge - dt);
  if (this.state === 'play') {
    if (this.dist >= this.nextObs) {
      var k = pick(this.obsKinds(L)), dims = this.obsDims[k];
      this.obs.push({ x: W + 60, w: dims[0], h: dims[1], k: k, hit: false });
      if (Math.random() < 0.55) this.gems.push({ x: W + 60 + dims[0] / 2, y: 120 + rand(0, 20), got: false });
      var minG = [1.6, 1.25, 1.05, 0.92][L], maxG = [2.6, 2.05, 1.75, 1.55][L];
      this.nextObs = this.dist + v * rand(minG, maxG);
    }
    if (this.time >= this.duration) { this.state = 'meta'; this.caveX = W + 260; }
  }
  for (var i = this.obs.length - 1; i >= 0; i--) {
    var o = this.obs[i];
    o.x -= v * dt;
    if (o.x < -120) { this.obs.splice(i, 1); continue; }
    if (!o.hit && this.inv <= 0 && this.px + 15 > o.x + 6 && this.px - 15 < o.x + o.w - 6 && this.h < o.h - 4) {
      o.hit = true; this.hits++; this.inv = 1.0; this.shake = 1; this.lunge = 0.6; Sound.hit(); if (this.hits < this.maxHits) Sound.roar();
      if (this.hits >= this.maxHits) { miniFail(this); Sound.roar(); return; }
    }
  }
  for (var j = this.gems.length - 1; j >= 0; j--) {
    var g = this.gems[j];
    g.x -= v * dt;
    if (g.x < -40) { this.gems.splice(j, 1); continue; }
    if (!g.got && Math.abs(g.x - this.px) < 30 && g.y > this.h && g.y < this.h + this.bodyH + 20) {
      g.got = true; this.got++; Sound.gem(); Particles.burst(g.x, this.ground - g.y, '#7ff7e6', 10);
      this.gems.splice(j, 1);
    }
  }
  var target = this.chaserX0 + (this.hits / this.maxHits) * (this.px - this.chaserGap - this.chaserX0);
  this.trexX += (target - this.trexX) * Math.min(1, dt * 3);
  if (this.state === 'meta') {
    this.caveX -= v * dt;
    if (this.caveX <= this.px + 30) { this.state = 'fin'; this.st = 0; Sound.ok(); Particles.confetti(this.px, 300, 50); }
  }
};
/* Fondo con profundidad: cielo de atardecer, volcanes con bruma, colinas, selva y un suelo que se aleja.
   Lo que se juega (suelo, obstáculos y saltos) está en el mismo sitio de siempre. */
RunnerGame.prototype.drawBg = function (c) {
  var gr = this.ground, sc = this.scroll, t = this.t, k;
  /* cielo y sol (fijos) */
  var cielo = tira('trex_cielo', W, 0, 560, function (c) {
    var g = c.createLinearGradient(0, 0, 0, 560);
    g.addColorStop(0, '#f08a5d'); g.addColorStop(0.45, '#ffb878'); g.addColorStop(1, '#ffe9c2');
    c.fillStyle = g; c.fillRect(0, 0, W, 560);
    var sg = c.createRadialGradient(1040, 150, 20, 1040, 150, 320);
    sg.addColorStop(0, 'rgba(255,250,225,1)'); sg.addColorStop(0.18, 'rgba(255,236,180,0.85)'); sg.addColorStop(1, 'rgba(255,220,160,0)');
    c.fillStyle = sg; c.fillRect(700, 0, 580, 480);
  });
  c.drawImage(cielo.cv, 0, 0, cielo.cv.width, cielo.cv.height, 0, 0, W + cielo.extra, 560);
  /* rayos de sol que se mueven despacio */
  if (!LIGERO) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (var ry = 0; ry < 7; ry++) {
      var ang = 1.75 + ry * 0.2 + Math.sin(t * 0.3 + ry) * 0.03, al = 0.05 + 0.03 * Math.sin(t * 0.7 + ry * 2);
      c.fillStyle = 'rgba(255,230,170,' + al + ')';
      c.beginPath(); c.moveTo(1040, 150);
      c.lineTo(1040 + Math.cos(ang - 0.045) * 1100, 150 + Math.sin(ang - 0.045) * 1100);
      c.lineTo(1040 + Math.cos(ang + 0.045) * 1100, 150 + Math.sin(ang + 0.045) * 1100); c.closePath(); c.fill();
    }
    c.restore();
  }
  /* volcanes lejanos con la bruma de la distancia (en imagen); el humo se mueve */
  tiraDibujar(c, tira('trex_volcan', 1400, 200, 300, function (c) {
    var vx = 900;
    var vg = c.createLinearGradient(vx - 200, 0, vx + 200, 0);
    vg.addColorStop(0, '#b07c7e'); vg.addColorStop(0.5, '#8a5f6e'); vg.addColorStop(1, '#5e4152');
    c.fillStyle = vg;
    c.beginPath(); c.moveTo(vx - 280, 480); c.quadraticCurveTo(vx - 120, 300, vx - 50, 220); c.lineTo(vx + 50, 220); c.quadraticCurveTo(vx + 120, 300, vx + 280, 480); c.closePath(); c.fill();
    var lg = c.createLinearGradient(0, 214, 0, 330);
    lg.addColorStop(0, '#ff6b35'); lg.addColorStop(1, 'rgba(255,107,53,0)');
    c.fillStyle = lg; c.beginPath(); c.moveTo(vx - 50, 220); c.lineTo(vx + 50, 220); c.lineTo(vx + 20, 330); c.lineTo(vx - 30, 300); c.closePath(); c.fill();
    c.fillStyle = '#ffb347'; rr(c, vx - 50, 214, 100, 12, 6); c.fill();
  }), sc * 0.05);
  var o1 = (sc * 0.05) % 1400;
  for (k = 0; k < 2; k++) {
    var vx2 = 900 - o1 + k * 1400;
    if (vx2 < -150 || vx2 > W + 150) continue;
    for (var p = 0; p < 4; p++) {
      var f = ((t * 0.22 + p / 4) % 1), hx = vx2 + Math.sin(f * 4 + p) * 20, hy = 200 - f * 170, hr = 30 + f * 40;
      c.fillStyle = 'rgba(120,100,110,' + (0.32 * (1 - f)) + ')';
      ellipse(c, hx, hy, hr * 0.8, hr * 0.7); c.fill();
    }
  }
  var bz = c.createLinearGradient(0, 360, 0, 500);
  bz.addColorStop(0, 'rgba(255,225,190,0)'); bz.addColorStop(1, 'rgba(255,225,190,0.55)');
  c.fillStyle = bz; c.fillRect(0, 360, W, 140);
  /* colinas */
  tiraDibujar(c, tira('trex_colinas', 420, 336, 192, function (c) {
    var cg = c.createLinearGradient(0, 380, 420, 520);
    cg.addColorStop(0, '#9ab868'); cg.addColorStop(1, '#6a8a45');
    c.fillStyle = cg; c.beginPath(); c.moveTo(0, 525); c.quadraticCurveTo(210, 340, 420, 525); c.closePath(); c.fill();
  }), sc * 0.15);
  /* copas de la selva, al fondo del suelo */
  tiraDibujar(c, tira('trex_copas', 240, 466, 110, function (c) {
    for (var q = 0; q < 2; q++) {
      var tx = q * 120, ty = 520 + q * 8;
      var tg = c.createRadialGradient(tx - 14, ty - 22, 4, tx, ty, 70);
      tg.addColorStop(0, '#6fae4a'); tg.addColorStop(1, '#2f5f26');
      c.fillStyle = tg; ellipse(c, tx, ty, 72, 50); c.fill();
    }
  }), sc * 0.3);
  /* suelo que se aleja: hierba con franjas que pasan más despacio a lo lejos */
  var top = 540;
  var fg = c.createLinearGradient(0, top, 0, gr);
  fg.addColorStop(0, '#5f8f34'); fg.addColorStop(1, '#7cb342');
  c.fillStyle = fg; c.fillRect(0, top, W, gr - top);
  for (var r = 0; r < 6; r++) {
    var u = r / 5, y = top + 6 + Math.pow(u, 1.4) * (gr - top - 14), vel = 0.55 + 0.45 * u, tam = 0.5 + 0.6 * u;
    var paso = 70 + 50 * u, off = (sc * vel) % paso;
    c.fillStyle = r % 2 ? 'rgba(40,80,20,0.45)' : 'rgba(150,200,90,0.5)';
    c.beginPath();
    for (var x = -paso; x < W + paso; x += paso) {
      var xx = x - off + (r * 37) % paso;
      c.moveTo(xx, y); c.lineTo(xx + 4 * tam, y - 10 * tam); c.lineTo(xx + 8 * tam, y); c.closePath();
    }
    c.fill();
  }
  /* palmeras en el borde del fondo, y árboles grandes más cerca (pasan más deprisa) */
  tiraDibujar(c, tira('trex_palmeras', 560, 250, 320, function (c) {
    drawPalmeraLado(c, 60, top + 6, 1.25, 0, 0); drawPalmeraLado(c, 340, top + 6, 1.45, 0, 0.37);
  }), sc * 0.45);
  tiraDibujar(c, tira('trex_arboles', 1360, 230, gr - 230, function (c) {
    arbolSelvaLado(c, 260, gr - 30, 0.78, 0, 0); arbolSelvaLado(c, 940, gr - 30, 0.9, 0, 1);
  }), sc * 0.62);
  /* camino de tierra visto un poco desde arriba */
  var cy0 = gr - 34;
  var pg0 = c.createLinearGradient(0, cy0, 0, gr + 10);
  pg0.addColorStop(0, '#9c7446'); pg0.addColorStop(0.5, '#c79a63'); pg0.addColorStop(1, '#d9ae74');
  c.fillStyle = pg0; c.fillRect(0, cy0, W, gr + 10 - cy0);
  tiraDibujar(c, tira('trex_matas', 46, cy0 - 6, 14, function (c) {
    c.fillStyle = 'rgba(60,90,30,0.55)'; ellipse(c, 0, cy0 + 1, 20, 5); c.fill();
  }), sc * 0.8);
  /* surcos y piedrecitas del camino: los de delante pasan más rápido (perspectiva) */
  for (var fila = 0; fila < 4; fila++) {
    var uu = fila / 3, yy2 = cy0 + 8 + uu * 30, v2 = 0.82 + 0.18 * uu, pas = 64 + 40 * uu, tm = 0.6 + 0.6 * uu;
    (function (fila, yy2, pas, tm) {
      tiraDibujar(c, tira('trex_piedras' + fila, pas, yy2 - 10, 16, function (c) {
        var qx = (fila * 29) % pas;
        c.fillStyle = 'rgba(90,58,26,0.35)'; ellipse(c, qx, yy2, 14 * tm, 2.6 * tm); c.fill();
        var pgr = c.createRadialGradient(qx + 22 * tm - 1.5, yy2 - 3 * tm, 0.5, qx + 22 * tm, yy2 - 2 * tm, 5 * tm);
        pgr.addColorStop(0, '#efe0c8'); pgr.addColorStop(1, '#8a7258');
        c.fillStyle = pgr; ellipse(c, qx + 22 * tm, yy2 - 2 * tm, 5 * tm, 3.4 * tm); c.fill();
      }), sc * v2);
    })(fila, yy2, pas, tm);
  }
  /* canto del suelo: borde de hierba, tierra con capas, raíces, piedras y matas (todo a la misma velocidad) */
  tiraDibujar(c, tira('trex_canto', 2070, gr - 24, H - gr + 24, function (c) {
    var dg = c.createLinearGradient(0, gr, 0, H);
    dg.addColorStop(0, '#8a5d36'); dg.addColorStop(1, '#4e321b');
    c.fillStyle = dg; c.fillRect(0, gr + 10, 2070, H - gr);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, gr + 46, 2070, 4); c.fillRect(0, gr + 82, 2070, 3);
    var ao = c.createLinearGradient(0, gr + 10, 0, gr + 40);
    ao.addColorStop(0, 'rgba(30,15,5,0.55)'); ao.addColorStop(1, 'rgba(30,15,5,0)');
    c.fillStyle = ao; c.fillRect(0, gr + 10, 2070, 30);
    c.strokeStyle = '#3e2712'; c.lineCap = 'round';
    for (var rz = 0; rz < 9; rz++) {
      var rx0 = rz * 230 + 120;
      c.lineWidth = 4; c.beginPath(); c.moveTo(rx0, gr + 12); c.quadraticCurveTo(rx0 + 10, gr + 40, rx0 - 4, gr + 62 + (rz & 1) * 14); c.stroke();
      c.lineWidth = 2.5; c.beginPath(); c.moveTo(rx0 + 4, gr + 30); c.quadraticCurveTo(rx0 + 20, gr + 40, rx0 + 22, gr + 52); c.stroke();
    }
    for (var s = 0; s < 23; s++) {
      var px = s * 90 + 30, py = gr + 50 + (s % 3) * 18;
      var pg = c.createRadialGradient(px - 3, py - 2, 1, px, py, 11);
      pg.addColorStop(0, '#b89878'); pg.addColorStop(1, '#5e4630');
      c.fillStyle = pg; ellipse(c, px, py, 11, 6); c.fill();
    }
    var gl = c.createLinearGradient(0, gr - 6, 0, gr + 16);
    gl.addColorStop(0, '#e0b67c'); gl.addColorStop(0.35, '#b8864f'); gl.addColorStop(1, '#6e4724');
    c.fillStyle = gl; c.fillRect(0, gr + 6, 2070, 12);
    c.fillStyle = 'rgba(255,240,210,0.5)'; c.fillRect(0, gr + 6, 2070, 2);
    for (var gg = 0; gg < 14; gg++) {
      var gx = gg * 150 + 40;
      for (var hj = 0; hj < 5; hj++) {
        c.fillStyle = hj % 2 ? '#4c7a1f' : '#6aa336';
        c.beginPath(); c.moveTo(gx + hj * 5, gr + 10); c.lineTo(gx + hj * 5 + (hj - 2) * 3 + 3, gr - 6 - (hj % 3) * 5); c.lineTo(gx + hj * 5 + 6, gr + 10); c.closePath(); c.fill();
      }
    }
  }), sc);
};
/* Sombra suave en el suelo (más pequeña y clara cuanto más alto está lo que la proyecta). */
function sombraBlanda(c, x, y, rx, ry, alto) {
  var k = 1 / (1 + (alto || 0) / 160);
  var g = c.createRadialGradient(x, y, 1, x, y, rx * k);
  g.addColorStop(0, 'rgba(0,0,0,' + (0.42 * k) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y);
  ellipse(c, x, y, rx * k, rx * k); c.fill(); c.restore();
}
function drawPalm(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#6b4a2a'; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-12, -90, 10, -170); c.stroke();
  c.strokeStyle = '#5a3d22'; c.lineWidth = 2;
  for (var i = 1; i < 8; i++) { var yy = -i * 21; c.beginPath(); c.moveTo(-8, yy); c.lineTo(8, yy - 3); c.stroke(); }
  for (var k = 0; k < 6; k++) drawLeaf(c, 10, -170, 80, -Math.PI / 2 + (k - 2.5) * 0.62, k % 2 ? '#2f6b2a' : '#3f8a32');
  c.restore();
}
RunnerGame.prototype.draw = function (c) {
  c.save();
  if (this.shake > 0) c.translate(rand(-8, 8) * this.shake, rand(-5, 5) * this.shake);
  this.drawBg(c);
  if (this.caveX !== null) this.drawGoal(c, this.caveX, this.ground);
  /* sombras en el suelo */
  for (var s = 0; s < this.obs.length; s++) sombraBlanda(c, this.obs[s].x + this.obs[s].w / 2 + 6, this.ground + 2, this.obs[s].w * 0.7, 9, 0);
  if (this.state !== 'fin') sombraBlanda(c, this.px, this.ground + 2, 40, 10, this.h);
  for (var i = 0; i < this.obs.length; i++) this.drawObs(c, this.obs[i], this.ground);
  for (var e2 = 0; e2 < this.gems.length; e2++) sombraBlanda(c, this.gems[e2].x, this.ground + 2, 16, 5, this.gems[e2].y);
  if (this.onGround && (this.state === 'play' || this.state === 'meta')) {
    /* polvo que levantan los pies al correr */
    for (var d = 0; d < 5; d++) {
      var f = (this.t * 2.2 + d / 5) % 1;
      c.fillStyle = 'rgba(214,180,130,' + (0.5 * (1 - f)) + ')';
      ellipse(c, this.px - 18 - f * 70, this.ground - 6 - f * 18 - (d % 2) * 6, 7 + f * 12, 5 + f * 8); c.fill();
    }
  }
  for (var j = 0; j < this.gems.length; j++) {
    var g = this.gems[j];
    drawGem(c, g.x, this.ground - g.y + Math.sin(this.t * 4 + g.x * 0.01) * 5, 16, '#2ee6c9');
  }
  var pose = this.onGround ? 'run' : 'jump';
  if (this.state === 'intro' || this.state === 'fallo') pose = 'idle';
  var showP = this.inv <= 0 || Math.floor(this.t * 12) % 2 === 0;
  if (this.state !== 'fin' && showP) drawCharacter(c, this.p.id, this.px, this.ground - this.h, this.charS, { t: this.t, pose: pose, noProp: true });
  /* en cada fallo da un mordisco hacia delante y vuelve a su sitio (un poco más cerca) */
  var muerde = this.lunge > 0 ? Math.sin((1 - this.lunge / 0.6) * Math.PI) : 0;
  var trexX = this.state === 'fallo' ? this.px - 150 : this.trexX + muerde * 70;
  this.drawChaser(c, trexX, this.ground + 6, this.state !== 'intro', this.state === 'fallo' || muerde > 0.15);
  if (this.drawFrente) this.drawFrente(c);
  /* luz cálida del atardecer y bordes un poco más oscuros */
  if (!LIGERO) {
    var vg = c.createRadialGradient(640, 360, 320, 640, 380, 820);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,10,0,0.35)');
    c.fillStyle = vg; c.fillRect(-20, -20, W + 40, H + 40);
  }
  c.restore();
  var frac = this.state === 'meta' || this.state === 'fin' ? 1 : this.time / this.duration;
  var tx = this.txt;
  miniHUD(c, frac, tx.hud, this.got, this.p, this.t);
  miniLives(c, this.maxHits, this.hits);
  miniTries(c, this);
  if (this.state === 'intro') {
    miniPanel(c, tx.titulo, tx.intro, '¡Pulsa para empezar!', this.t);
  } else if (this.state === 'fallo') {
    miniFailPanel(c, this, tx.falloT, tx.falloM);
  } else if (this.state === 'fin') {
    miniPanel(c, tx.finT, ['Has conseguido ' + this.got + (this.got === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'),
      lineaFin(this)], this.st > 0.8 ? 'Pulsa para continuar' : '', this.t);
  }
};
/* Relleno con borde oscuro y un halo claro alrededor, para que se vea sobre cualquier fondo. */
function destaca(c, forma, relleno) {
  c.lineJoin = 'round';
  forma(); c.strokeStyle = 'rgba(255,248,215,0.95)'; c.lineWidth = 11; c.stroke();
  forma(); c.fillStyle = relleno; c.fill();
  c.strokeStyle = OUT; c.lineWidth = 4; c.stroke();
}
function drawObstacle(c, o, ground) {
  var x = o.x, y = ground, g;
  c.save();
  if (o.hit) { c.globalAlpha = 0.5; }
  if (o.k === 'tronco') {
    /* tronco tumbado: cilindro con la corteza iluminada por arriba y el corte con anillos */
    var rx = o.h * 0.3, cx2 = x + o.w - rx;
    destaca(c, function () { c.beginPath(); rr(c, x, y - o.h, o.w - rx, o.h, o.h / 2); }, '#9a5a24');
    g = c.createLinearGradient(0, y - o.h, 0, y);
    g.addColorStop(0, '#c98a4c'); g.addColorStop(0.35, '#9a5a24'); g.addColorStop(1, '#5a3014');
    c.fillStyle = g; rr(c, x + 3, y - o.h + 3, o.w - rx - 3, o.h - 6, o.h / 2 - 3); c.fill();
    c.strokeStyle = 'rgba(40,20,5,0.45)'; c.lineWidth = 2;
    for (var b = 0; b < 4; b++) {
      var by = y - o.h * (0.25 + b * 0.18);
      c.beginPath(); c.moveTo(x + 10 + b * 6, by); c.quadraticCurveTo(x + o.w * 0.35, by - 2, x + o.w * 0.62 - b * 5, by + 1); c.stroke();
    }
    c.fillStyle = 'rgba(255,235,200,0.35)'; rr(c, x + 12, y - o.h + 5, o.w * 0.5, 4, 2); c.fill();
    /* corte del tronco (visto un poco de lado) */
    g = c.createRadialGradient(cx2 - 3, y - o.h / 2 - 4, 1, cx2, y - o.h / 2, o.h / 2);
    g.addColorStop(0, '#fbe2b4'); g.addColorStop(1, '#d9a866');
    c.fillStyle = g; ellipse(c, cx2, y - o.h / 2, rx, o.h / 2 - 1); c.fill();
    c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(140,85,35,0.7)'; c.lineWidth = 1.6;
    for (var a = 1; a <= 3; a++) { ellipse(c, cx2, y - o.h / 2, rx * a / 4, (o.h / 2) * a / 4); c.stroke(); }
    /* musgo y una ramita */
    c.fillStyle = '#5fb33a'; ellipse(c, x + o.w * 0.3, y - o.h + 2, 12, 4); c.fill(); ellipse(c, x + o.w * 0.46, y - o.h + 3, 7, 3); c.fill();
    c.strokeStyle = '#6b3d18'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + o.w * 0.22, y - o.h + 4); c.lineTo(x + o.w * 0.16, y - o.h - 10); c.stroke();
    c.fillStyle = '#6aa336'; ellipse(c, x + o.w * 0.14, y - o.h - 13, 6, 3.5, -0.5); c.fill();
  } else if (o.k === 'roca') {
    /* roca con caras: la de la izquierda iluminada y la de la derecha en sombra */
    var P = [[x, y], [x + 6, y - o.h * 0.6], [x + o.w * 0.4, y - o.h], [x + o.w * 0.8, y - o.h * 0.8], [x + o.w, y]];
    destaca(c, function () {
      c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath();
    }, '#8f949c');
    var mx = x + o.w * 0.48, my = y - o.h * 0.45;
    c.fillStyle = '#c3c7cd'; c.beginPath(); c.moveTo(P[1][0] + 2, P[1][1]); c.lineTo(P[2][0], P[2][1] + 3); c.lineTo(mx, my); c.lineTo(x + 4, y - 2); c.closePath(); c.fill();
    c.fillStyle = '#6b7079'; c.beginPath(); c.moveTo(P[3][0] - 1, P[3][1] + 2); c.lineTo(P[4][0] - 3, y - 2); c.lineTo(mx, y - 2); c.lineTo(mx, my); c.closePath(); c.fill();
    c.fillStyle = '#e8ebef'; c.beginPath(); c.moveTo(x + 8, y - o.h * 0.6); c.lineTo(x + o.w * 0.4, y - o.h + 3); c.lineTo(x + o.w * 0.43, y - o.h * 0.62); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,40,50,0.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(P[2][0], P[2][1] + 3); c.lineTo(mx, my); c.lineTo(P[3][0] - 1, P[3][1] + 2); c.moveTo(mx, my); c.lineTo(mx - 3, y - 3); c.stroke();
    c.fillStyle = 'rgba(95,179,58,0.9)'; ellipse(c, x + o.w * 0.42, y - o.h + 3, 9, 3.5, 0.3); c.fill();
    /* piedrecitas al lado */
    c.fillStyle = '#9aa0a8'; ellipse(c, x + o.w + 7, y - 3, 6, 4); c.fill(); c.strokeStyle = OUT; c.lineWidth = 2; c.stroke();
  } else {
    /* tocón: cilindro de pie con la tapa de anillos, raíces y una seta */
    destaca(c, function () { c.beginPath(); rr(c, x, y - o.h, o.w, o.h, 6); }, '#8a5226');
    g = c.createLinearGradient(x, 0, x + o.w, 0);
    g.addColorStop(0, '#b4743a'); g.addColorStop(0.45, '#8a5226'); g.addColorStop(1, '#4e2a10');
    c.fillStyle = g; rr(c, x + 3, y - o.h + 3, o.w - 6, o.h - 6, 4); c.fill();
    c.strokeStyle = 'rgba(40,20,5,0.4)'; c.lineWidth = 2;
    for (var v = 1; v < 4; v++) { c.beginPath(); c.moveTo(x + v * o.w / 4, y - o.h + 8); c.lineTo(x + v * o.w / 4 + (v - 2) * 2, y - 4); c.stroke(); }
    c.fillStyle = '#6b3d18';
    c.beginPath(); c.moveTo(x - 10, y); c.quadraticCurveTo(x - 2, y - 14, x + 6, y - 12); c.lineTo(x + 8, y); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + o.w + 10, y); c.quadraticCurveTo(x + o.w + 2, y - 12, x + o.w - 6, y - 10); c.lineTo(x + o.w - 8, y); c.closePath(); c.fill();
    g = c.createRadialGradient(x + o.w / 2 - 4, y - o.h - 2, 1, x + o.w / 2, y - o.h, o.w / 2);
    g.addColorStop(0, '#fbe2b4'); g.addColorStop(1, '#d9a866');
    c.fillStyle = g; ellipse(c, x + o.w / 2, y - o.h, o.w / 2, 7); c.fill(); c.strokeStyle = OUT; c.lineWidth = 3; c.stroke();
    c.strokeStyle = 'rgba(140,85,35,0.7)'; c.lineWidth = 1.4; ellipse(c, x + o.w / 2, y - o.h, o.w / 4, 3.5); c.stroke();
    c.fillStyle = '#5fb33a'; ellipse(c, x + 6, y - o.h + 16, 8, 5); c.fill();
    c.fillStyle = '#f4efe4'; rr(c, x + o.w - 2, y - 14, 4, 12, 2); c.fill();
    c.fillStyle = '#e23b2e'; ellipse(c, x + o.w, y - 15, 8, 5); c.fill(); c.strokeStyle = OUT; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#fff'; ellipse(c, x + o.w - 3, y - 16, 1.6, 1.2); c.fill(); ellipse(c, x + o.w + 3, y - 17, 1.4, 1); c.fill();
  }
  c.restore();
}
/* Árbol de la selva visto de lado, con tronco iluminado y copa con volumen. */
function arbolSelvaLado(c, x, y, k, t, v) {
  c.save(); c.translate(x, y); c.scale(k, k);
  var g = c.createLinearGradient(-26, 0, 26, 0);
  g.addColorStop(0, '#8a6440'); g.addColorStop(0.5, '#5e4128'); g.addColorStop(1, '#3a2614');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-34, 0); c.quadraticCurveTo(-18, -8, -18, -60); c.lineTo(-14, -230); c.lineTo(14, -230); c.lineTo(18, -60); c.quadraticCurveTo(18, -8, 34, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(30,18,8,0.4)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(-6, -20); c.lineTo(-4, -200); c.moveTo(7, -40); c.lineTo(8, -180); c.stroke();
  c.strokeStyle = '#3d7a1f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-40, -230); c.quadraticCurveTo(-48 + Math.sin(t * 1.3 + v) * 4, -150, -40, -90); c.stroke();
  var bolas = [[-60, -250, 62], [55, -258, 66], [0, -300, 74], [-24, -220, 48], [34, -214, 44]];
  for (var b = 0; b < bolas.length; b++) {
    var bb = bolas[b], bg = c.createRadialGradient(bb[0] - 20, bb[1] - 22, 6, bb[0], bb[1], bb[2]);
    bg.addColorStop(0, '#9bd66b'); bg.addColorStop(0.6, '#4a9233'); bg.addColorStop(1, '#245019');
    c.fillStyle = bg; ellipse(c, bb[0] + Math.sin(t * 0.9 + b + v) * 1.5, bb[1], bb[2], bb[2] * 0.8); c.fill();
  }
  c.restore();
}
/* Plantas en primer plano que pasan muy deprisa por debajo: dan sensación de profundidad. */
RunnerGame.prototype.drawFrente = function (c) {
  var o = (this.scroll * 1.7) % 640;
  for (var i = -1; i < 3; i++) {
    var x = i * 640 - o + 140;
    c.save(); c.translate(x, H + 8);
    for (var f = 0; f < 7; f++) {
      var a = -Math.PI / 2 + (f - 3) * 0.32 + Math.sin(this.t * 1.6 + f + i) * 0.03, L2 = 70 + (f % 3) * 18;
      c.save(); c.rotate(a);
      var g = c.createLinearGradient(0, 0, L2, 0); g.addColorStop(0, '#16300f'); g.addColorStop(1, '#2f5a1c');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L2 * 0.5, -16, L2, 2); c.quadraticCurveTo(L2 * 0.5, 12, 0, 0); c.fill();
      c.restore();
    }
    c.restore();
  }
};
function drawHeart(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x, y + r * 0.9);
  c.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
  c.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.4, y - r * 0.1, x, y + r * 0.9);
  c.fill();
}

/* =====================================================================
   2) RESCATE DE CACHORROS: atrapa con la cesta a los perritos que caen.
   El personaje camina solo; al pulsar, cambia de dirección.
   ===================================================================== */
function RescueGame(player, onDone) {
  this.p = player; this.onDone = onDone;
  var L = this.L = nivelDe(player);
  this.target = [5, 8, 11, 13][L];
  this.fall = [70, 125, 145, 175][L];
  this.speed = [240, 345, 380, 425][L];
  this.every = [2.1, 1.45, 1.2, 1.0][L];
  this.ground = 650;
  this.px = 700; this.dir = 1;
  this.charS = 0.95;
  var ch = CHARS[player.id], sk = skel(ch);
  this.basketDy = (sk.head - sk.r - 16) * this.charS * ch.h;
  this.maxMiss = [5, 4, 3, 3][L];
  this.t = 0; this.st = 0; this.state = 'intro'; this.tries = 1;
  this.reset();
  this.rain = [];
  for (var i = 0; i < 110; i++) this.rain.push({ x: rand(0, W), y: rand(0, H), v: rand(500, 800) });
}
RescueGame.prototype.reset = function () {
  this.pups = []; this.inTruck = []; this.saved = 0; this.missed = 0; this.spawnT = 0.6; this.px = 700; this.dir = 1;
  this.auto = true; this.tx = null; this.moving = true;
};
/* Flechas ← →: andar mientras se mantienen pulsadas. */
RescueGame.prototype.onKey = function (k) {
  if (this.state !== 'play') return false;
  if (k === 'ArrowLeft' || k === 'ArrowRight') { this.auto = false; this.tx = null; return true; }
  return false;
};
/* Tocar o hacer clic con el puntero: ir hasta ese sitio. */
RescueGame.prototype.onTap = function (x, y) {
  if (this.state !== 'play') return false;
  this.auto = false; this.tx = clamp(x, 300, 1200); Sound.click();
  return true;
};
RescueGame.prototype.onRetry = function () { Sound.bark(); };
RescueGame.prototype.onPress = function () {
  if (this.state === 'intro') { this.state = 'play'; this.st = 0; Sound.bark(); return; }
  if (this.state === 'play') { this.dir = this.auto ? -this.dir : this.dir; this.auto = true; this.tx = null; Sound.click(); return; }
  if (this.state === 'fallo') { miniFailPress(this, Math.floor(this.saved / 2)); return; }
  if (this.state === 'fin' && this.st > 0.8) this.onDone(Math.floor(this.saved / 2), true);
};
RescueGame.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  for (var r = 0; r < this.rain.length; r++) {
    var d = this.rain[r]; d.y += d.v * dt; d.x -= d.v * 0.15 * dt;
    if (d.y > H) { d.y = -20; d.x = rand(0, W + 100); }
  }
  for (var i = this.pups.length - 1; i >= 0; i--) {
    var p = this.pups[i];
    if (p.state === 'cae' && this.state === 'play') {
      p.y += this.fall * dt;
      p.x += Math.sin(this.t * 2 + p.seed) * 25 * dt;
      var by = this.ground + this.basketDy;
      if (p.y >= by - 12 && p.y <= by + 26 && Math.abs(p.x - this.px) < 66) {
        p.state = 'salvado'; p.k = 0; p.x0 = p.x; p.y0 = p.y;
        this.saved++; Sound.gem(); Sound.bark(); Particles.burst(p.x, p.y - 20, '#ffd23f', 12);
        if (this.saved >= this.target) { this.state = 'fin'; this.st = 0; Sound.ok(); Particles.confetti(640, 300, 70); }
      } else if (p.y >= this.ground) {
        p.y = this.ground; p.state = 'suelo'; p.k = 0; Sound.click();
        this.missed++;
        if (this.missed >= this.maxMiss) miniFail(this);
      }
    } else if (p.state === 'salvado') {
      p.k += dt / 0.7;
      if (p.k >= 1) { this.inTruck.push(p); this.pups.splice(i, 1); }
    } else if (p.state === 'suelo') {
      p.k += dt;
      if (p.k > 1.6) this.pups.splice(i, 1);
    }
  }
  if (this.state !== 'play') return;
  var izq = Keys.ArrowLeft, der = Keys.ArrowRight;
  this.moving = false;
  if (izq || der) {
    this.auto = false; this.tx = null;
    if (izq !== der) { this.dir = izq ? -1 : 1; this.moving = true; this.px += this.dir * this.speed * dt; }
  } else if (this.tx !== null) {
    var d = this.tx - this.px;
    if (Math.abs(d) < 6) this.tx = null;
    else { this.dir = d > 0 ? 1 : -1; this.moving = true; this.px += this.dir * Math.min(Math.abs(d), this.speed * dt); }
  } else if (this.auto) { this.moving = true; this.px += this.dir * this.speed * dt; }
  if (this.px > 1200) { this.px = 1200; if (this.auto) this.dir = -1; }
  if (this.px < 300) { this.px = 300; if (this.auto) this.dir = 1; }
  this.spawnT -= dt;
  var cayendo = 0;
  for (var j = 0; j < this.pups.length; j++) if (this.pups[j].state === 'cae') cayendo++;
  if (this.spawnT <= 0 && cayendo < 3) {
    var reach = this.speed * ((this.ground + this.basketDy + 60) / this.fall) * 0.7;
    var x = clamp(this.px + rand(-reach, reach), 320, 1180);
    var col = pick(PUP_COLORS);
    this.pups.push({ x: x, y: -60, state: 'cae', seed: rand(0, 6), col: col, collar: pick(['#e74c3c', '#3498db', '#2ecc71', '#f39c12', '#9b59b6']),
      umb: pick(['#ff4f81', '#3ec1d3', '#ffd23f', '#7bd389', '#ff9f1c']) });
    this.spawnT = this.every * rand(0.8, 1.2);
  }
};
RescueGame.prototype.draw = function (c) {
  VOLUMEN = true;
  cielo3D(c, '#3c4d68', '#a9bccf', H, null, this.t);
  /* colinas con niebla de lluvia entre ellas */
  montes3D(c, [{ y: 440, alto: 120, col1: '#7f95a3', col2: '#93a8b4', f: 0.004 }, { y: 480, alto: 90, col1: '#6a8670', col2: '#7f9a80', f: 0.007 },
    { y: this.ground - 4, alto: 70, col1: '#55764a', col2: '#668a55', f: 0.011 }], 0, '170,185,200');
  /* casitas del pueblo a lo lejos */
  for (var cs = 0; cs < 5; cs++) {
    var hx = 520 + cs * 150, hy = 470 + (cs % 2) * 10;
    c.fillStyle = 'rgba(90,100,115,0.75)'; c.fillRect(hx, hy - 30, 44, 30);
    c.fillStyle = 'rgba(110,70,70,0.75)'; c.beginPath(); c.moveTo(hx - 6, hy - 30); c.lineTo(hx + 22, hy - 50); c.lineTo(hx + 50, hy - 30); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,220,120,0.8)'; c.fillRect(hx + 8, hy - 22, 8, 8); c.fillRect(hx + 26, hy - 22, 8, 8);
  }
  for (var k = 0; k < 7; k++) {
    var cx = ((k * 220 + this.t * 15) % 1500) - 100;
    nube3D(c, cx, 62, 1.3, 'rgba(92,104,128,0.95)', 'rgba(50,58,78,0.95)');
  }
  if (Math.sin(this.t * 0.9) > 0.985) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(0, 0, W, H); }
  suelo3D(c, this.ground - 6, H, '#4a7333', '#5f8f3d', 0, { filas: 5 });
  /* charcos que reflejan el cielo y en los que salpica la lluvia */
  var charcos = [[420, this.ground + 30, 70], [860, this.ground + 70, 90], [1150, this.ground + 24, 50]];
  for (var ch = 0; ch < charcos.length; ch++) {
    var pg = c.createLinearGradient(0, charcos[ch][1] - 10, 0, charcos[ch][1] + 10);
    pg.addColorStop(0, 'rgba(160,180,200,0.75)'); pg.addColorStop(1, 'rgba(90,110,135,0.75)');
    c.fillStyle = pg; ellipse(c, charcos[ch][0], charcos[ch][1], charcos[ch][2], charcos[ch][2] * 0.16); c.fill();
    var fr = (this.t * 1.7 + ch * 0.37) % 1;
    c.strokeStyle = 'rgba(230,240,255,' + (0.6 * (1 - fr)) + ')'; c.lineWidth = 1.5;
    ellipse(c, charcos[ch][0] + (ch - 1) * 18, charcos[ch][1], 4 + fr * 22, (4 + fr * 22) * 0.3); c.stroke();
  }
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 150, this.ground + 6, 130, 12); c.fill();
  conVolumen(c, 30, this.ground + 2, -10, -160, 260, 30, function (k) { drawTruck(k, 0, 0, this.inTruck, this.t); }.bind(this));
  c.strokeStyle = 'rgba(220,230,255,0.45)'; c.lineWidth = 2;
  c.beginPath();
  for (var r = 0; r < this.rain.length; r++) { var d = this.rain[r]; c.moveTo(d.x, d.y); c.lineTo(d.x - 4, d.y + 16); }
  c.stroke();
  for (var i = 0; i < this.pups.length; i++) {
    var p = this.pups[i];
    if (p.state === 'cae') {
      c.strokeStyle = '#555'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(p.x - 30, p.y - 92); c.lineTo(p.x - 4, p.y - 40); c.moveTo(p.x + 30, p.y - 92); c.lineTo(p.x + 8, p.y - 40); c.stroke();
      c.fillStyle = p.umb;
      c.beginPath(); c.moveTo(p.x - 38, p.y - 88); c.quadraticCurveTo(p.x, p.y - 140, p.x + 38, p.y - 88); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.beginPath(); c.moveTo(p.x - 12, p.y - 88); c.quadraticCurveTo(p.x, p.y - 140, p.x + 12, p.y - 88); c.closePath(); c.fill();
      drawPuppy(c, p.x, p.y, 0.95, { t: this.t, color: p.col.color, light: p.col.light, ear: p.col.ear, collar: p.collar, noShadow: true });
    } else if (p.state === 'salvado') {
      var tx = 120, ty = this.ground - 90, e = easeOut(p.k);
      var x = lerp(p.x0, tx, e), y = lerp(p.y0, ty, e) - Math.sin(p.k * Math.PI) * 120;
      drawPuppy(c, x, y, 0.9, { t: this.t, color: p.col.color, light: p.col.light, ear: p.col.ear, collar: p.collar, noShadow: true });
    } else {
      c.globalAlpha = clamp(1.6 - p.k, 0, 1);
      drawPuppy(c, p.x, p.y, 0.9, { t: this.t, color: p.col.color, light: p.col.light, ear: p.col.ear, collar: p.collar, facing: p.x > 640 ? 1 : -1 });
      c.globalAlpha = 1;
    }
  }
  var pose = this.state === 'play' ? 'up' : 'up';
  sombraBlanda(c, this.px, this.ground + 2, 46, 10, 0);
  drawCharacter(c, this.p.id, this.px, this.ground, this.charS, { t: this.t, pose: pose, facing: this.dir, noProp: true });
  drawBasket(c, this.px, this.ground + this.basketDy + 6, 104);
  if (this.p.id === 'ander') drawPuppy(c, this.px - this.dir * 60, this.ground, 0.8, { t: this.t, facing: this.dir, collar: '#2f7fd8' });
  frente3D(c, 0, this.t, '#1d3318', '#2e4a26', 640);
  luz3D(c, '10,20,40', 0.38);
  VOLUMEN = false;
  miniHUD(c, this.saved / this.target, 'Cachorros a salvo: ' + this.saved + ' de ' + this.target, Math.floor(this.saved / 2), this.p, this.t);
  miniLives(c, this.maxMiss, this.missed);
  miniTries(c, this);
  if (this.state === 'intro') {
    miniPanel(c, '¡Al rescate!', ['Los cachorros caen con sus paraguas. ¡Atrápalos con la cesta! Si se te caen ' + this.maxMiss + ', pierdes el intento.',
      'Muévete con las flechas ← → del mando, o toca la pantalla (o haz clic con el puntero) donde quieras ir.'], '¡Pulsa para empezar!', this.t);
  } else if (this.state === 'fallo') {
    miniFailPanel(c, this, '¡Se han escapado!', 'Se te han caído ' + this.missed + ' cachorros al suelo.');
  } else if (this.state === 'fin') {
    miniPanel(c, '¡Todos a salvo!', ['Has rescatado ' + this.saved + ' cachorros. ¡Ganas ' + Math.floor(this.saved / 2) + ' huevos de chocolate!',
      lineaFin(this)], this.st > 0.8 ? 'Pulsa para continuar' : '', this.t);
  }
};
function drawTruck(c, x, y, pups, t) {
  c.fillStyle = '#2b2b2b'; ellipse(c, x + 50, y - 14, 20, 20); c.fill(); ellipse(c, x + 190, y - 14, 20, 20); c.fill();
  c.fillStyle = '#bbb'; ellipse(c, x + 50, y - 14, 8, 8); c.fill(); ellipse(c, x + 190, y - 14, 8, 8); c.fill();
  c.fillStyle = '#f08a24'; rr(c, x, y - 80, 240, 56, 10); c.fill();
  c.fillStyle = '#f08a24'; rr(c, x + 160, y - 130, 80, 60, 10); c.fill();
  c.fillStyle = '#bfe6ff'; rr(c, x + 175, y - 122, 50, 32, 6); c.fill();
  c.fillStyle = Math.floor(t * 4) % 2 ? '#ff3b3b' : '#3b8bff'; rr(c, x + 180, y - 142, 40, 12, 5); c.fill();
  c.fillStyle = '#fff'; rr(c, x + 6, y - 62, 148, 14, 7); c.fill();
  text(c, 'RESCATE', x + 80, y - 55, 13, '#f08a24');
  for (var i = 0; i < pups.length; i++) {
    var p = pups[i], col = i % 4, row = Math.floor(i / 4);
    drawPuppy(c, x + 22 + col * 36, y - 80 - row * 26, 0.62, { t: t + i, color: p.col.color, light: p.col.light, ear: p.col.ear, collar: p.collar, noShadow: true });
  }
}

/* =====================================================================
   3) BAJADA EN ESQUÍ: el esquiador baja en zigzag; al pulsar, cambia de lado.
   ===================================================================== */
function SkiGame(player, onDone) {
  this.p = player; this.onDone = onDone;
  var L = this.L = nivelDe(player);
  this.v = [170, 270, 305, 345][L];
  this.lat = [180, 270, 305, 345][L];
  this.duration = [15, 21, 24, 27][L];
  this.spacing = [210, 150, 128, 110][L];
  this.maxHits = [5, 4, 3, 3][L];
  this.t = 0; this.st = 0; this.state = 'intro'; this.tries = 1;
  this.reset();
}
SkiGame.prototype.reset = function () {
  this.px = 640; this.py = 230; this.dir = 1;
  this.objs = []; this.trail = []; this.time = 0; this.crash = 0; this.got = 0;
  this.dist = 0; this.nextSpawn = 0; this.finishY = null; this.hits = 0;
  for (var y = 380; y < H + 60; y += this.spacing) this.spawnRow(y);
};
SkiGame.prototype.onRetry = function () { Sound.swish(); };
SkiGame.prototype.spawnRow = function (y) {
  var n = Math.random() < 0.45 ? 2 : 1, used = [];
  for (var i = 0; i < n; i++) {
    var x, tries = 0;
    do { x = rand(130, 1150); tries++; } while (tries < 10 && used.some(function (u) { return Math.abs(u - x) < 260; }));
    used.push(x);
    this.objs.push({ x: x, y: y + rand(-30, 30), k: Math.random() < 0.75 ? 'pino' : 'roca', hit: false });
  }
  if (Math.random() < 0.6) {
    var gx, tries2 = 0;
    do { gx = rand(150, 1130); tries2++; } while (tries2 < 10 && used.some(function (u) { return Math.abs(u - gx) < 120; }));
    this.objs.push({ x: gx, y: y + this.spacing / 2, k: 'gema' });
  }
};
SkiGame.prototype.onPress = function () {
  if (this.state === 'intro') { this.state = 'play'; this.st = 0; Sound.swish(); return; }
  if (this.state === 'play' && this.crash <= 0) { this.dir *= -1; Sound.swish(); return; }
  if (this.state === 'fallo') { miniFailPress(this, this.got); return; }
  if (this.state === 'fin' && this.st > 0.8) this.onDone(this.got, true);
};
SkiGame.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  if (this.state !== 'play') return;
  this.time += dt;
  if (this.crash > 0) this.crash -= dt;
  var v = this.crash > 0 ? this.v * 0.15 : this.v;
  this.dist += v * dt;
  if (this.crash <= 0) {
    this.px += this.dir * this.lat * dt;
    if (this.px > 1150) { this.px = 1150; this.dir = -1; }
    if (this.px < 130) { this.px = 130; this.dir = 1; }
  }
  for (var i = this.objs.length - 1; i >= 0; i--) {
    var o = this.objs[i];
    o.y -= v * dt;
    if (o.y < -120) { this.objs.splice(i, 1); continue; }
    var dx = o.x - this.px, dy = o.y - this.py;
    if (o.k === 'gema') {
      if (Math.abs(dx) < 42 && Math.abs(dy + 20) < 46) { this.got++; Sound.gem(); Particles.burst(o.x, o.y, '#7ff7e6', 10); this.objs.splice(i, 1); }
    } else if (!o.hit && this.crash <= 0 && Math.abs(dx) < (o.k === 'pino' ? 28 : 32) && Math.abs(dy) < 22) {
      o.hit = true; this.crash = 0.9; this.hits++; Sound.hit(); Particles.burst(this.px, this.py - 20, '#ffffff', 16);
      if (this.hits >= this.maxHits) { miniFail(this); return; }
    }
  }
  for (var j = this.trail.length - 1; j >= 0; j--) { this.trail[j].y -= v * dt; if (this.trail[j].y < -20) this.trail.splice(j, 1); }
  if (this.crash <= 0) this.trail.push({ x: this.px, y: this.py });
  if (this.trail.length > 260) this.trail.shift();
  if (this.finishY === null) {
    if (this.dist >= this.nextSpawn) { this.spawnRow(H + 60); this.nextSpawn = this.dist + this.spacing * rand(0.85, 1.15); }
    if (this.time >= this.duration) this.finishY = H + 80;
  } else {
    this.finishY -= v * dt;
    if (this.finishY <= this.py) { this.state = 'fin'; this.st = 0; Sound.ok(); Particles.confetti(640, 260, 60); }
  }
};
function drawPine(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(80,110,160,0.28)';
  c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(-60, 10, -90, 18); c.lineTo(-70, 26); c.quadraticCurveTo(-20, 14, 30, 4); c.closePath(); c.fill();
  c.fillStyle = '#6b4a2a'; c.fillRect(-6, -18, 12, 20);
  var lv = [[-42, -18, -70], [-34, -50, -100], [-24, -80, -128]];
  for (var i = 0; i < lv.length; i++) {
    c.fillStyle = '#245a30';
    c.beginPath(); c.moveTo(lv[i][0], lv[i][1]); c.lineTo(0, lv[i][1] + 4); c.lineTo(0, lv[i][2]); c.closePath(); c.fill();
    c.fillStyle = '#3a8048';
    c.beginPath(); c.moveTo(0, lv[i][1] + 4); c.lineTo(-lv[i][0], lv[i][1]); c.lineTo(0, lv[i][2]); c.closePath(); c.fill();
    c.fillStyle = '#f7fbff';
    c.beginPath(); c.moveTo(lv[i][0] * 0.45, lv[i][2] + (lv[i][1] - lv[i][2]) * 0.45); c.lineTo(-lv[i][0] * 0.45, lv[i][2] + (lv[i][1] - lv[i][2]) * 0.45);
    c.lineTo(0, lv[i][2]); c.closePath(); c.fill();
  }
  c.restore();
}
SkiGame.prototype.draw = function (c) {
  VOLUMEN = true;
  var g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#dde9f6');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  /* bañeras de nieve (bultos) con su lado en sombra azulada: dan relieve a la pista */
  var off = this.dist % 240;
  for (var k = -1; k < 5; k++) {
    for (var b = 0; b < 4; b++) {
      var mx = ((b * 347 + k * 191) % 1180) + 50, my = k * 240 - off + (b % 2) * 120;
      var mg = c.createRadialGradient(mx + 26, my - 18, 4, mx, my, 90);
      mg.addColorStop(0, 'rgba(255,255,255,0.9)'); mg.addColorStop(0.55, 'rgba(200,218,240,0.35)'); mg.addColorStop(1, 'rgba(160,185,220,0)');
      c.fillStyle = mg; ellipse(c, mx, my, 100, 46); c.fill();
    }
  }
  c.strokeStyle = 'rgba(150,180,215,0.35)'; c.lineWidth = 3;
  var off2 = this.dist % 160;
  for (var k2 = 0; k2 < 7; k2++) {
    var yy = k2 * 160 - off2;
    c.beginPath(); c.moveTo(0, yy); c.bezierCurveTo(300, yy - 40, 900, yy + 40, W, yy); c.stroke();
  }
  /* brillos de la nieve */
  for (var bri = 0; bri < 24; bri++) {
    var bx = (bri * 211) % W, by = ((bri * 137 - this.dist) % H + H) % H, al = 0.5 + 0.5 * Math.sin(this.t * 6 + bri);
    c.fillStyle = 'rgba(255,255,255,' + al + ')'; c.fillRect(bx - 1, by - 4, 2, 8); c.fillRect(bx - 4, by - 1, 8, 2);
  }
  c.strokeStyle = 'rgba(140,165,200,0.6)'; c.lineWidth = 3;
  for (var side = -1; side <= 1; side += 2) {
    c.beginPath();
    for (var i = 0; i < this.trail.length; i++) {
      var tp = this.trail[i];
      if (i === 0) c.moveTo(tp.x + side * 8, tp.y); else c.lineTo(tp.x + side * 8, tp.y);
    }
    c.stroke();
  }
  if (this.finishY !== null) {
    var fy = this.finishY;
    c.fillStyle = '#c0392b'; c.fillRect(150, fy - 110, 10, 110); c.fillRect(1120, fy - 110, 10, 110);
    for (var q = 0; q < 24; q++) {
      c.fillStyle = q % 2 ? '#222' : '#fff'; c.fillRect(160 + q * 40, fy - 110, 40, 20);
      c.fillStyle = q % 2 ? '#fff' : '#222'; c.fillRect(160 + q * 40, fy - 90, 40, 20);
    }
    text(c, 'META', 640, fy - 130, 40, '#c0392b', { stroke: '#fff' });
  }
  var list = this.objs.slice().sort(function (a, b) { return a.y - b.y; });
  var drawn = false;
  for (var j = 0; j < list.length; j++) {
    var o = list[j];
    if (!drawn && o.y > this.py) { this.drawSkier(c); drawn = true; }
    if (o.k === 'pino') drawPine(c, o.x, o.y, 0.9);
    else if (o.k === 'roca') {
      c.fillStyle = 'rgba(80,110,160,0.3)'; ellipse(c, o.x - 14, o.y + 2, 40, 9); c.fill();
      var rg = c.createRadialGradient(o.x + 8, o.y - 22, 3, o.x, o.y - 12, 34);
      rg.addColorStop(0, '#c3ccd6'); rg.addColorStop(1, '#5d6a78');
      c.fillStyle = rg; ellipse(c, o.x, o.y - 12, 30, 18); c.fill();
      c.fillStyle = '#f7fbff'; ellipse(c, o.x - 4, o.y - 24, 20, 8); c.fill();
    } else drawGem(c, o.x, o.y - 20 + Math.sin(this.t * 4 + o.x) * 4, 16, '#ff4fa3');
  }
  if (!drawn) this.drawSkier(c);
  /* bordes de la pista con bosque nevado y luz fría */
  var bl = c.createLinearGradient(0, 0, 90, 0); bl.addColorStop(0, 'rgba(40,70,60,0.55)'); bl.addColorStop(1, 'rgba(40,70,60,0)');
  c.fillStyle = bl; c.fillRect(0, 0, 90, H);
  var br = c.createLinearGradient(W, 0, W - 90, 0); br.addColorStop(0, 'rgba(40,70,60,0.55)'); br.addColorStop(1, 'rgba(40,70,60,0)');
  c.fillStyle = br; c.fillRect(W - 90, 0, 90, H);
  luz3D(c, '20,40,80', 0.3);
  VOLUMEN = false;
  miniHUD(c, this.finishY !== null ? 1 : this.time / this.duration, '¡Baja hasta la meta!', this.got, this.p, this.t);
  miniLives(c, this.maxHits, this.hits);
  miniTries(c, this);
  if (this.state === 'intro') {
    miniPanel(c, 'Pista roja en Crozet', ['Baja la pista roja de Crozet. Esquiva los pinos y las rocas, y recoge huevos de chocolate. Si te chocas ' + this.maxHits + ' veces, pierdes el intento.',
      'Toca la pantalla o pulsa ESPACIO / OK para girar al otro lado.'], '¡Pulsa para empezar!', this.t);
  } else if (this.state === 'fallo') {
    miniFailPanel(c, this, '¡Qué trompazo!', 'Te has chocado ' + this.hits + ' veces.');
  } else if (this.state === 'fin') {
    miniPanel(c, '¡Has llegado a la meta!', ['Has conseguido ' + this.got + (this.got === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'),
      lineaFin(this)], this.st > 0.8 ? 'Pulsa para continuar' : '', this.t);
  }
};
SkiGame.prototype.drawSkier = function (c) {
  var x = this.px, y = this.py;
  if (this.crash > 0) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(this.crash * 14) * 0.5);
    drawCharacter(c, this.p.id, 0, 0, 0.75, { t: this.t, pose: 'jump', noProp: true });
    c.restore();
    for (var s = 0; s < 3; s++) {
      var a = this.t * 5 + s * 2.1;
      drawStar(c, x + Math.cos(a) * 34, y - charHeight(this.p.id, 0.75) - 8 + Math.sin(a) * 10, 8, '#ffd23f');
    }
    return;
  }
  c.fillStyle = 'rgba(80,110,160,0.3)'; ellipse(c, x - 16, y + 4, 34, 8); c.fill();
  var ang = Math.atan2(this.v, this.dir * this.lat);
  c.save(); c.translate(x, y); c.rotate(ang - Math.PI / 2);
  c.fillStyle = '#d63031';
  rr(c, -14, -26, 7, 56, 3); c.fill(); rr(c, 7, -26, 7, 56, 3); c.fill();
  c.restore();
  drawCharacter(c, this.p.id, x, y, 0.75, { t: this.t, pose: 'ski', facing: this.dir, noProp: true });
  c.strokeStyle = '#555'; c.lineWidth = 2.5;
  var hx = 30 * 0.75;
  c.beginPath(); c.moveTo(x - hx, y - 40); c.lineTo(x - hx - this.dir * 6, y + 6); c.moveTo(x + hx, y - 40); c.lineTo(x + hx - this.dir * 6, y + 6); c.stroke();
  c.fillStyle = '#e74c3c'; rr(c, x - 16, y - charHeight(this.p.id, 0.75) * 0.62, 32, 7, 3); c.fill();
};

var MINIJUEGOS = { trex: RunnerGame, cachorros: RescueGame, esqui: SkiGame };
