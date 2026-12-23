'use strict';
/* Más minijuegos:
   - La excavadora: mantener pulsado para coger tierra con la pala, soltar, y pulsar cuando la pala
     pase por encima del camión para echarla. Hay que llenar el camión hasta la raya, sin pasarse. */

/* =====================================================================
   LA EXCAVADORA
   ===================================================================== */
var EX_SUELO = 610;                 /* línea del suelo */
var EX_PIV = { x: 490, y: 452 };    /* donde se une el brazo a la excavadora */
var EX_L1 = 330, EX_L2 = 300;       /* largo de la pluma y del balancín */
var EX_MONTON = 205;                /* centro del montón de tierra */
var EX_ALTO = 318;                  /* altura a la que pasa la pala camino del camión */
var EX_FIN = 1110;                  /* hasta dónde llega la pala si no se pulsa */
var EX_CAJA = 125;                  /* media anchura de la caja del camión */

/* Codo del brazo (cinemática inversa con el codo hacia arriba). */
function exCodo(px, py, bx, by) {
  var dx = bx - px, dy = by - py, d = Math.sqrt(dx * dx + dy * dy), max = EX_L1 + EX_L2 - 2;
  if (d > max) { bx = px + dx / d * max; by = py + dy / d * max; dx = bx - px; dy = by - py; d = max; }
  var a = Math.atan2(dy, dx), b = Math.acos(clamp((EX_L1 * EX_L1 + d * d - EX_L2 * EX_L2) / (2 * EX_L1 * d), -1, 1));
  var e1 = { x: px + Math.cos(a - b) * EX_L1, y: py + Math.sin(a - b) * EX_L1 };
  var e2 = { x: px + Math.cos(a + b) * EX_L1, y: py + Math.sin(a + b) * EX_L1 };
  return { codo: e1.y < e2.y ? e1 : e2, bx: bx, by: by };
}
/* La pala: abierta hacia arriba (gira = 0) o volcada (gira ≈ ±2.3), con tierra dentro. */
function drawPala(c, x, y, gira, carga, t) {
  c.save(); c.translate(x, y); c.rotate(gira);
  c.fillStyle = '#e0a800'; c.strokeStyle = '#3a2a10'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-50, -18); c.quadraticCurveTo(-52, 40, 0, 44); c.quadraticCurveTo(46, 44, 52, -18); c.lineTo(40, -22); c.lineTo(-40, -22); c.closePath(); c.fill(); c.stroke();
  /* dientes */
  c.fillStyle = '#8a8f96';
  for (var i = 0; i < 4; i++) { var tx = -38 + i * 25; c.beginPath(); c.moveTo(tx, -20); c.lineTo(tx + 6, -36); c.lineTo(tx + 12, -20); c.closePath(); c.fill(); c.stroke(); }
  /* tierra dentro */
  if (carga > 0.02) {
    var h = 8 + 30 * Math.min(1, carga);
    c.fillStyle = '#8b5a2b';
    c.beginPath(); c.moveTo(-46, -16); c.quadraticCurveTo(-30, -16 - h, 0, -18 - h); c.quadraticCurveTo(30, -16 - h, 46, -16); c.closePath(); c.fill();
    c.fillStyle = '#6e4420'; ellipse(c, -14, -14 - h * 0.5, 5, 4); c.fill(); ellipse(c, 16, -12 - h * 0.4, 4, 3); c.fill();
  }
  c.restore();
}
/* Giro de la parte de arriba según dónde está la pala: C = cos del giro (-1 mirando al montón, 1 al camión),
   S = sin (cuánto mira hacia quien juega) y R = lo que se estira el brazo. */
function exGiro(bx) {
  var d = bx - EX_PIV.x, a = 167.5, b = 452.5, C, R;
  var disc = b * b + 4 * a * d;
  C = disc > 0 ? (-b + Math.sqrt(disc)) / (2 * a) : -1;
  if (C <= -1) { C = -1; R = Math.max(1, -d); } else if (C >= 1) { C = 1; R = Math.max(1, d); } else R = b + a * C;
  return { C: C, S: Math.sqrt(Math.max(0, 1 - C * C)), R: R };
}
/* La excavadora entera: las orugas se quedan quietas y la parte de arriba (cuerpo, cabina y brazo) gira. */
function drawExcavadora(c, bx, by, gira, carga, id, t, vibra) {
  var px = EX_PIV.x, py = EX_PIV.y, sh = vibra ? Math.sin(t * 60) * 1.5 : 0;
  var G = exGiro(bx), C = G.C, S = G.S, sg = C >= 0 ? 1 : -1, y0 = EX_SUELO - 64 + sh;
  /* orugas */
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 490, EX_SUELO + 4, 150, 12); c.fill();
  c.fillStyle = '#2f3237'; rr(c, 360, EX_SUELO - 58, 260, 58, 29); c.fill(); outline(c, 2.5);
  c.fillStyle = '#5b6068';
  for (var i = 0; i < 5; i++) { ellipse(c, 392 + i * 49, EX_SUELO - 29, 17, 17); c.fill(); outline(c, 1.5); }
  c.strokeStyle = '#1b1d20'; c.lineWidth = 2;
  for (var k = 0; k < 18; k++) { var sx = 368 + k * 14; c.beginPath(); c.moveTo(sx, EX_SUELO - 58); c.lineTo(sx, EX_SUELO - 52); c.stroke(); }
  /* corona de giro */
  c.fillStyle = '#7a7f87'; ellipse(c, 490, y0 + 2, 96, 9); c.fill(); outline(c, 1.5);
  var aC = Math.abs(C);
  /* cara de delante (la del brazo), cuando mira hacia quien juega */
  if (S > 0.02) {
    c.save(); c.translate(490 + 110 * C, y0); c.scale(S, 1);
    c.fillStyle = '#e0a400'; rr(c, -60, -88, 120, 84, 10); c.fill(); outline(c, 2.5 / Math.max(S, 0.3));
    c.fillStyle = '#c48a00'; rr(c, -60, -40, 120, 36, 8); c.fill();
    c.restore();
    /* frente de la cabina, con su cristal */
    c.save(); c.translate(490 - 22 * C, y0); c.scale(S, 1);
    c.fillStyle = '#e0a400'; rr(c, -50, -172, 100, 92, 12); c.fill(); outline(c, 2.5 / Math.max(S, 0.3));
    c.fillStyle = '#9fd8f5'; rr(c, -38, -162, 76, 60, 8); c.fill(); outline(c, 2 / Math.max(S, 0.3));
    c.restore();
  }
  /* costado (se ve el de un lado o el del otro según hacia dónde mira) */
  if (aC > 0.02) {
    c.save(); c.translate(490 - sg * 60 * S, y0); c.scale(C, 1);
    c.fillStyle = '#f5b700'; rr(c, -120, -88, 230, 84, 12); c.fill(); outline(c, 2.5 / Math.max(aC, 0.3));
    c.fillStyle = '#d99a00'; rr(c, -120, -40, 230, 36, 10); c.fill();
    c.fillStyle = '#3a3d42'; c.fillRect(70, -118, 12, 32);
    c.restore();
    c.save(); c.translate(490 - sg * 50 * S, y0); c.scale(C, 1);
    c.fillStyle = '#f5b700'; rr(c, -118, -172, 96, 92, 12); c.fill(); outline(c, 2.5 / Math.max(aC, 0.3));
    c.fillStyle = '#9fd8f5'; rr(c, -104, -162, 72, 60, 8); c.fill(); outline(c, 2 / Math.max(aC, 0.3));
    c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-50, -158, 12, 52);
    c.restore();
  } else {
    c.fillStyle = '#3a3d42'; c.fillRect(490 + 76 * C - 6, y0 - 118, 12, 32);
  }
  /* quien la conduce, en la cabina */
  drawPortrait(c, id, 490 - 66 * C, EX_SUELO - 196 + sh, 22 + 2 * Math.max(aC, S), t);
  for (var h = 0; h < 3; h++) {
    var f = (t * 0.8 + h / 3) % 1;
    c.fillStyle = 'rgba(80,80,80,' + (0.35 * (1 - f)) + ')'; ellipse(c, 490 + 76 * C - sg * 30 * S + f * 20, EX_SUELO - 186 - f * 80 + sh, 8 + f * 16, 8 + f * 16); c.fill();
  }
  /* brazo: se calcula de lado y se ve más o menos estirado según el giro */
  var ik = exCodo(0, py + sh, G.R, by), e = { x: px + ik.codo.x * C, y: ik.codo.y };
  bx = px + ik.bx * C; by = ik.by;
  var gr = 1 + 0.2 * S;   /* cuando viene hacia ti, el brazo se ve algo más gordo */
  c.lineCap = 'round';
  c.strokeStyle = '#3a2a10'; c.lineWidth = 34 * gr; c.beginPath(); c.moveTo(px, py + sh); c.lineTo(e.x, e.y); c.stroke();
  c.strokeStyle = '#f5b700'; c.lineWidth = 28 * gr; c.beginPath(); c.moveTo(px, py + sh); c.lineTo(e.x, e.y); c.stroke();
  c.strokeStyle = '#3a2a10'; c.lineWidth = 26 * gr; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(bx, by - 24); c.stroke();
  c.strokeStyle = '#e6aa00'; c.lineWidth = 20 * gr; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(bx, by - 24); c.stroke();
  /* pistón hidráulico */
  var mx = px + (e.x - px) * 0.55, my = py + (e.y - py) * 0.55;
  c.strokeStyle = '#c9ced4'; c.lineWidth = 8; c.beginPath(); c.moveTo(px + 60 * C, py + 44 + sh); c.lineTo(mx, my + 14); c.stroke();
  c.fillStyle = '#5b6068'; ellipse(c, e.x, e.y, 13, 13); c.fill(); outline(c, 2);
  ellipse(c, px, py + sh, 15, 15); c.fill(); outline(c, 2);
  /* la pala también gira (un poco más estrecha de lado, más ancha de frente) */
  c.save(); c.translate(bx, by); c.scale(Math.max(0.55, aC + S * 0.9) * gr * 0.95, gr * 0.95);
  drawPala(c, 0, 0, gira, carga, t);
  c.restore();
  c.fillStyle = '#5b6068'; ellipse(c, bx, by - 24, 9, 9); c.fill(); outline(c, 1.5);
}
/* El camión: caja con la tierra, rayas de «mínimo» y «máximo». x = centro de la caja. */
function drawCamion(c, x, carga, lo, hi, cap, ayuda, prev, t, mov) {   /* carga: lo que se ve (va llegando poco a poco) */
  var y0 = EX_SUELO - 172, y1 = EX_SUELO - 70, hIn = y1 - y0 - 8;   /* caja por dentro */
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, x + 40, EX_SUELO + 4, 200, 12); c.fill();
  /* chasis y cabina (a la derecha) */
  c.fillStyle = '#3a3d42'; c.fillRect(x - EX_CAJA, y1, EX_CAJA * 2 + 110, 22);
  c.fillStyle = '#2e86de'; rr(c, x + EX_CAJA + 12, y1 - 92, 100, 114, 14); c.fill(); outline(c, 2.5);
  c.fillStyle = '#bfe6ff'; rr(c, x + EX_CAJA + 50, y1 - 80, 52, 44, 8); c.fill(); outline(c, 2);
  c.fillStyle = '#ffd23f'; rr(c, x + EX_CAJA + 100, y1 - 14, 14, 12, 3); c.fill();
  /* la caja, vista en corte para que se vea la tierra de dentro */
  c.fillStyle = '#f0a07e'; c.fillRect(x - EX_CAJA, y0, EX_CAJA * 2, y1 - y0);   /* la caja vista por dentro */
  c.strokeStyle = '#3a1e08'; c.lineWidth = 3; c.strokeRect(x - EX_CAJA, y0, EX_CAJA * 2, y1 - y0);
  c.fillStyle = '#c4441d'; c.fillRect(x - EX_CAJA - 6, y0 - 6, EX_CAJA * 2 + 12, 10);
  for (var r = 0; r < 4; r++) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x - EX_CAJA + 30 + r * 64, y0 + 6, 6, y1 - y0 - 12); }
  /* tierra dentro de la caja */
  var nivel = Math.min(1.12, carga / cap);
  if (nivel > 0.01) {
    var yt = y1 - 4 - hIn * nivel;
    c.fillStyle = '#8b5a2b';
    c.beginPath(); c.moveTo(x - EX_CAJA + 6, y1 - 4); c.lineTo(x - EX_CAJA + 6, yt + 10);
    c.quadraticCurveTo(x, yt - 16, x + EX_CAJA - 6, yt + 10); c.lineTo(x + EX_CAJA - 6, y1 - 4); c.closePath(); c.fill();
    c.fillStyle = '#6e4420'; for (var p = 0; p < 6; p++) { ellipse(c, x - 90 + p * 36, yt + 14 + (p % 2) * 10, 5, 4); c.fill(); }
  }
  c.strokeStyle = '#3a1e08'; c.lineWidth = 3; c.strokeRect(x - EX_CAJA, y0, EX_CAJA * 2, y1 - y0);
  c.fillStyle = '#e8572a'; c.fillRect(x - EX_CAJA - 8, y0 - 6, 14, y1 - y0 + 6); c.fillRect(x + EX_CAJA - 6, y0 - 6, 14, y1 - y0 + 6); c.fillRect(x - EX_CAJA - 8, y1 - 8, EX_CAJA * 2 + 16, 12);
  /* rayas: zona verde entre lo justo y lo máximo */
  var yLo = y1 - 4 - hIn * lo / cap, yHi = y1 - 4 - hIn * hi / cap;
  c.fillStyle = 'rgba(46,204,113,0.45)'; c.fillRect(x - EX_CAJA - 14, yHi, EX_CAJA * 2 + 28, yLo - yHi);
  c.strokeStyle = '#1e8449'; c.lineWidth = 4; c.setLineDash([12, 8]);
  c.beginPath(); c.moveTo(x - EX_CAJA - 14, yLo); c.lineTo(x + EX_CAJA + 14, yLo); c.stroke();
  c.strokeStyle = '#c0392b';
  c.beginPath(); c.moveTo(x - EX_CAJA - 14, yHi); c.lineTo(x + EX_CAJA + 14, yHi); c.stroke(); c.setLineDash([]);
  /* ayuda: dónde llegaría la tierra de la pala */
  if (ayuda && prev > 0.02) {
    var yP = y1 - 4 - hIn * Math.min(1.15, (carga + prev) / cap), bien = carga + prev >= lo && carga + prev <= hi, pasa = carga + prev > hi;
    c.strokeStyle = pasa ? '#ff4d4d' : (bien ? '#2ecc71' : '#ffffff'); c.lineWidth = 5;
    c.beginPath(); c.moveTo(x - EX_CAJA + 8, yP); c.lineTo(x + EX_CAJA - 8, yP); c.stroke();
  }
  /* ruedas */
  var gw = mov || 0;
  for (var w = 0; w < 3; w++) {
    var wx = [x - EX_CAJA + 50, x + EX_CAJA - 40, x + EX_CAJA + 70][w];
    c.fillStyle = '#1e1f22'; ellipse(c, wx, EX_SUELO - 28, 28, 28); c.fill();
    c.fillStyle = '#9aa0a6'; ellipse(c, wx, EX_SUELO - 28, 11, 11); c.fill();
    c.strokeStyle = '#1e1f22'; c.lineWidth = 3; c.beginPath(); c.moveTo(wx, EX_SUELO - 28); c.lineTo(wx + Math.cos(gw) * 11, EX_SUELO - 28 + Math.sin(gw) * 11); c.stroke();
  }
}
function drawMontonTierra(c, x, alto, t) {
  var g = c.createLinearGradient(0, EX_SUELO - alto, 0, EX_SUELO);
  g.addColorStop(0, '#a56b35'); g.addColorStop(1, '#7a4a22');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(x - 200, EX_SUELO + 2);
  c.bezierCurveTo(x - 140, EX_SUELO - alto * 0.7, x - 70, EX_SUELO - alto, x, EX_SUELO - alto);
  c.bezierCurveTo(x + 70, EX_SUELO - alto, x + 130, EX_SUELO - alto * 0.6, x + 175, EX_SUELO + 2); c.closePath(); c.fill(); outline(c, 2);
  c.fillStyle = '#6e4420';
  for (var i = 0; i < 14; i++) { var rx = x - 140 + (i * 37) % 290, ry = EX_SUELO - 10 - (i * 23) % Math.max(20, alto - 30); ellipse(c, rx, ry, 6, 4); c.fill(); }
  c.fillStyle = '#9aa0a6'; ellipse(c, x - 90, EX_SUELO - 12, 14, 9); c.fill(); outline(c, 1.5); ellipse(c, x + 100, EX_SUELO - 8, 10, 7); c.fill(); outline(c, 1.5);
}
function drawCono(c, x, y) {
  c.fillStyle = '#ff7f11'; c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x, y - 46); c.lineTo(x + 16, y); c.closePath(); c.fill(); outline(c, 1.5);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - 10, y - 16); c.lineTo(x - 6, y - 28); c.lineTo(x + 6, y - 28); c.lineTo(x + 10, y - 16); c.closePath(); c.fill();
  c.fillStyle = '#ff7f11'; c.fillRect(x - 22, y - 4, 44, 6);
}

function ExcavadoraGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [2, 3, 3, 4][L];                  /* camiones que hay que llenar */
  this.maxVidas = [5, 4, 3, 3][L];
  this.vCarga = [0.42, 0.55, 0.65, 0.75][L];      /* palas de tierra por segundo mientras se mantiene */
  this.vGiro = [260, 380, 440, 500][L];           /* velocidad de la pala camino del camión */
  this.margen = [5, 35, 50, 60][L];                /* lo que tiene que estar la pala dentro de la caja */
  this.banda = [0.8, 0.45, 0.35, 0.28][L];          /* palas de margen entre la raya verde y la roja */
  this.ayuda = L === 0;                            /* se ve hasta dónde llegaría la tierra */
  this.mueve = L >= 1;                            /* el camión no aparca siempre en el mismo sitio */
  this.reset();
}
miniDefine(ExcavadoraGame, {
  titulo: 'La excavadora',
  intro: ['¡Llena los camiones de tierra con la excavadora!',
    'Mantén pulsado para coger tierra con la pala: cuanto más tiempo, más tierra. Suelta, y cuando la pala pase por encima del camión, pulsa para echarla. ¡Llénalo hasta la raya verde, sin pasar de la roja!'],
  falloT: '¡Cuánta tierra por el suelo!', falloM: function () { return 'Echa la tierra justo encima del camión, y no pases de la raya roja.'; },
  finT: '¡Obra terminada!', finM: function (g) { return 'Has llenado ' + g.hechos + (g.hechos === 1 ? ' camión' : ' camiones') + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
ExcavadoraGame.frases = ['¡Fuera del camión!', '¡Se ha desbordado!', '¡Camión lleno!', '¡Un poco más!', '¡Ahí viene otro camión!'];
ExcavadoraGame.prototype.reset = function () {
  this.hechos = 0; this.vidas = 0; this.msg = ''; this.msgT = 0; this.monton = 150; this.montones = [];
  this.terrones = []; this.aprieta = false; this.carga = 0; this.bx = EX_MONTON; this.by = 400; this.gira = 0;
  this.vibra = false; this.nCamion = 0; this.nuevoCamion(true);
};
ExcavadoraGame.prototype.nuevoCamion = function (primero) {
  var lo = this.L === 0 ? rand(1.0, 1.6) : rand(1.3, 2.4);
  var x = this.mueve ? rand(830, 990) : 900;
  this.cam = { x: primero ? x : 1560, x0: x, carga: 0, vis: 0, lo: lo, hi: lo + this.banda, cap: (lo + this.banda) * 1.25, rueda: 0 };
  this.fase = primero ? 'cavar' : 'llega';
  this.nCamion++;
};
ExcavadoraGame.prototype.start = function () { this.fase = 'cavar'; };
ExcavadoraGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.5; Voz.decir([m]); };
ExcavadoraGame.prototype.gems = function () { return Math.min(5, this.hechos + (this.vidas === 0 && this.hechos >= this.target ? 1 : 0) + (this.L === 0 && this.hechos >= this.target ? 1 : 0)); };
ExcavadoraGame.prototype.label = function () { return 'Camiones: ' + this.hechos + ' de ' + this.target; };
ExcavadoraGame.prototype.frac = function () { return (this.hechos + Math.min(0.95, this.cam.carga / this.cam.lo) * 0.9) / this.target; };
ExcavadoraGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
/* Pulsar: en el montón empieza a cavar (o deja de cavar, si el mando no avisa al soltar);
   cuando la pala va hacia el camión, la vacía. */
ExcavadoraGame.prototype.tap = function () {
  if (this.fase === 'cavar') {
    if (this.aprieta) { this.soltarBoton(); return; }
    this.aprieta = true; Sound.click();
  } else if (this.fase === 'gira') this.vaciar();
};
ExcavadoraGame.prototype.onRelease = function () { if (this.state === 'play' && this.aprieta) this.soltarBoton(); };
ExcavadoraGame.prototype.soltarBoton = function () {
  this.aprieta = false;
  if (this.carga > 0.06) { this.fase = 'sube'; Sound.swish(); }
};
ExcavadoraGame.prototype.vaciar = function () {
  var dx = this.bx - this.cam.x, dentro = Math.abs(dx) <= EX_CAJA - this.margen;
  this.fase = 'vierte'; this.vT = 0; this.dentro = dentro;
  this.gira = (this.bx > EX_PIV.x ? 1 : -1) * 2.3;
  for (var i = 0; i < 16; i++) this.terrones.push({ x: this.bx + rand(-30, 30), y: this.by + rand(-10, 10), vx: rand(-40, 40) + (dentro ? -dx * 0.3 : 0), vy: rand(0, 80), r: rand(4, 9), dentro: dentro });
  Sound.swish();
  if (dentro) {
    var C = this.cam; C.carga += this.carga; this.carga = 0;
    if (C.carga > C.hi) {
      this.vidas++; this.shake = 0.4; Sound.hit(); this.say('¡Se ha desbordado!');
      for (var j = 0; j < 14; j++) this.terrones.push({ x: C.x + pick([-1, 1]) * (EX_CAJA + 4), y: EX_SUELO - 180, vx: rand(-90, 90), vy: rand(-120, 0), r: rand(4, 8), dentro: false });
      this.tras = 'mal';
    } else if (C.carga >= C.lo) {
      this.hechos++; Sound.gem(); this.say('¡Camión lleno!'); Particles.burst(C.x, EX_SUELO - 190, '#ffd23f', 20);
      this.tras = 'bien';
    } else { Sound.drum(); this.say('¡Un poco más!'); this.tras = 'sigue'; }
  } else {
    this.vidas++; this.shake = 0.35; Sound.hit(); this.say('¡Fuera del camión!');
    this.montones.push({ x: this.bx + rand(-10, 10), h: 10 + 16 * Math.min(1, this.carga) });
    this.carga = 0; this.tras = 'sigue';
  }
};
ExcavadoraGame.prototype.anim = function (dt) {
  this.msgT -= dt;
  if (this.cam) this.cam.vis += (this.cam.carga - this.cam.vis) * Math.min(1, dt * (this.fase === 'vierte' && this.vT < 0.25 ? 0 : 5));
  for (var i = this.terrones.length - 1; i >= 0; i--) {
    var p = this.terrones[i]; p.vy += 1400 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    var suelo = p.dentro && this.cam ? EX_SUELO - 90 - 100 * Math.min(1, this.cam.carga / this.cam.cap) : EX_SUELO - 4;
    if (p.y > suelo) this.terrones.splice(i, 1);
  }
};
ExcavadoraGame.prototype.mover = function (x, y, v, dt) {
  var dx = x - this.bx, dy = y - this.by, d = Math.sqrt(dx * dx + dy * dy), paso = v * dt;
  if (d <= paso) { this.bx = x; this.by = y; return true; }
  this.bx += dx / d * paso; this.by += dy / d * paso; return false;
};
ExcavadoraGame.prototype.step = function (dt) {
  var C = this.cam;
  C.rueda += (C.x !== C.x0 ? dt * 8 : 0);
  this.vibra = this.aprieta;
  this.gira += ((this.fase === 'vierte' ? this.gira : 0) - this.gira) * Math.min(1, dt * 8);
  if (this.fase === 'llega') {
    C.x = Math.max(C.x0, C.x - 700 * dt);
    this.mover(EX_MONTON, 400, 500, dt);
    if (C.x === C.x0) this.fase = 'cavar';
  } else if (this.fase === 'cavar') {
    var abajo = EX_SUELO - this.monton + 40;
    if (this.aprieta) {
      this.mover(EX_MONTON + 10, abajo, 260, dt);
      if (this.by > abajo - 40) {
        var antes = this.carga;
        this.carga = Math.min(1, this.carga + this.vCarga * dt);
        if (Math.floor(antes * 8) !== Math.floor(this.carga * 8)) Sound.tone(90 + this.carga * 40, 0.06, 'sawtooth', 0.03);
        if (this.carga >= 1) this.soltarBoton();
      }
    } else this.mover(EX_MONTON, 400, 300, dt);
  } else if (this.fase === 'sube') {
    if (this.mover(EX_MONTON + 20, EX_ALTO, 520, dt)) { this.fase = 'gira'; this.monton = Math.max(110, this.monton - 3); }
  } else if (this.fase === 'gira') {
    var v = this.vGiro * (1 + (this.L >= 2 ? 0.06 * (this.nCamion - 1) : 0));
    this.bx += v * dt; this.by = EX_ALTO - Math.sin(clamp((this.bx - EX_MONTON) / (EX_FIN - EX_MONTON), 0, 1) * Math.PI) * 60;
    if (this.bx >= EX_FIN) { this.bx = EX_FIN; this.vaciar(); }
  } else if (this.fase === 'vierte') {
    this.vT += dt;
    if (this.vT > 0.8) {
      if (this.vidas >= this.maxVidas) { this.lose(); return; }
      if (this.tras === 'sigue') this.fase = 'vuelve';
      else { this.fase = 'seva'; this.tSeva = 0; }
    }
  } else if (this.fase === 'vuelve') {
    if (this.mover(EX_MONTON, 400, 700, dt)) this.fase = 'cavar';
  } else if (this.fase === 'seva') {
    this.tSeva += dt;
    this.mover(EX_MONTON, 400, 700, dt);
    if (this.tSeva > 0.5) { C.x += 650 * dt; C.x0 = -1; }
    if (C.x > 1560) {
      if (this.hechos >= this.target) { Particles.confetti(640, 260, 60); this.win(); return; }
      this.nuevoCamion(false); this.say('¡Ahí viene otro camión!');
    }
  }
};
ExcavadoraGame.prototype.world = function (c) {
  var t = this.t, i;
  cielo3D(c, '#6db8ee', '#e3f3ff', EX_SUELO - 60, { x: 1120, y: 90, r: 200 }, t);
  for (i = 0; i < 3; i++) nube3D(c, ((i * 470 + t * 12) % 1700) - 200, 80 + (i % 2) * 60, 0.6 + (i % 2) * 0.2);
  montes3D(c, [
    { y: EX_SUELO - 120, alto: 110, col1: '#b9c9a8', col2: '#9db58f', f: 0.004, v: 0 },
    { y: EX_SUELO - 70, alto: 60, col1: '#c9a46a', col2: '#b08850', f: 0.01, v: 0 }], 0, '230,235,240');
  /* grúa de obra al fondo */
  c.strokeStyle = '#e0a800'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(760, EX_SUELO - 90); c.lineTo(760, 120); c.lineTo(1080, 120); c.moveTo(700, 120); c.lineTo(760, 120); c.moveTo(760, 160); c.lineTo(1080, 120); c.stroke();
  c.strokeStyle = 'rgba(80,80,80,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(980, 120); c.lineTo(980, 200); c.stroke();
  c.fillStyle = '#7a7f87'; c.fillRect(968, 200, 24, 16);
  /* suelo de la obra */
  var g = c.createLinearGradient(0, EX_SUELO - 30, 0, H); g.addColorStop(0, '#c49a62'); g.addColorStop(1, '#9c7444');
  c.fillStyle = g; c.fillRect(0, EX_SUELO - 2, W, H - EX_SUELO + 2);
  c.fillStyle = 'rgba(90,60,30,0.25)'; for (i = 0; i < 30; i++) { ellipse(c, (i * 97) % W, EX_SUELO + 20 + (i * 31) % 90, 12, 3); c.fill(); }
  /* valla de obra */
  for (i = 0; i < 2; i++) {
    var vx = [40, 1180][i];
    c.fillStyle = '#ffffff'; c.fillRect(vx, EX_SUELO - 70, 90, 14); c.fillStyle = '#e74c3c';
    for (var s = 0; s < 3; s++) c.fillRect(vx + 8 + s * 30, EX_SUELO - 70, 14, 14);
    c.fillStyle = '#555'; c.fillRect(vx + 6, EX_SUELO - 56, 6, 56); c.fillRect(vx + 78, EX_SUELO - 56, 6, 56);
  }
  drawCono(c, 660, EX_SUELO + 6); drawCono(c, 1240, EX_SUELO + 40);
  /* tierra que se ha caído fuera */
  for (i = 0; i < this.montones.length; i++) { var m = this.montones[i]; c.fillStyle = '#8b5a2b'; c.beginPath(); c.ellipse(m.x, EX_SUELO, 36, m.h, 0, Math.PI, 0); c.fill(); outline(c, 1.5); }
  drawMontonTierra(c, EX_MONTON, this.monton, t);
  var C = this.cam, prev = this.fase === 'cavar' || this.fase === 'sube' || this.fase === 'gira' ? this.carga : 0;
  drawCamion(c, C.x, C.vis, C.lo, C.hi, C.cap, this.ayuda, prev, t, C.rueda);
  /* guía de ayuda: la pala está encima del camión */
  if (this.fase === 'gira' && this.ayuda && Math.abs(this.bx - C.x) <= EX_CAJA - this.margen) {
    c.strokeStyle = 'rgba(46,204,113,0.9)'; c.lineWidth = 3; c.setLineDash([8, 8]);
    c.beginPath(); c.moveTo(this.bx, this.by + 40); c.lineTo(this.bx, EX_SUELO - 180); c.stroke(); c.setLineDash([]);
  }
  drawExcavadora(c, this.bx, this.by, this.gira, this.carga, this.p.id, t, this.vibra);
  for (i = 0; i < this.terrones.length; i++) { var p = this.terrones[i]; c.fillStyle = i % 3 ? '#8b5a2b' : '#6e4420'; ellipse(c, p.x, p.y, p.r, p.r * 0.8); c.fill(); }
  if (this.fase === 'cavar' && !this.aprieta && this.carga < 0.05 && this.state === 'play') {
    var a = 0.6 + 0.4 * Math.sin(t * 5);
    c.globalAlpha = a; text(c, '¡Mantén pulsado!', EX_MONTON, 300, 32, '#fff', { title: true, stroke: '#3a1e08', strokeW: 6 }); c.globalAlpha = 1;
  }
  if (this.msgT > 0) text(c, this.msg, 640, 170, 50, '#fff', { title: true, stroke: '#3a1e08', strokeW: 8 });
};

/* Se juntan con los demás. */
(function () {
  MINIJUEGOS.excavadora = ExcavadoraGame;
})();
