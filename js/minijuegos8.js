'use strict';
/* Más minijuegos:
   - Aviones de papel: barra de fuerza que sube y baja, y pulsar muy rápido para que planee.
   - El misterio de las huellas (enigma): ¿quién ha sido? Huellas y sonidos como pistas.
   - La casa del árbol: soltar las piezas que cuelgan de la polea para construirla. */

/* =====================================================================
   AVIONES DE PAPEL
   ===================================================================== */
var AV_PX = 22;          /* píxeles por metro */
var AV_SUELO = 640;      /* línea del suelo en pantalla */
var AV_X0 = 250;         /* dónde está quien lanza */
var AV_H0 = 5.5;         /* altura del avión al lanzarlo (en metros del juego) */

function drawAvion(c, x, y, s, ang, col, aleteo) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  var a = aleteo || 0;
  /* ala de atrás (más oscura) */
  c.fillStyle = hexMix(col, '#000000', 0.25);
  c.beginPath(); c.moveTo(46, 0); c.lineTo(-34, -6 - a * 4); c.lineTo(-22, 4); c.closePath(); c.fill(); outline(c, 2);
  /* cuerpo */
  c.fillStyle = hexMix(col, '#000000', 0.12);
  c.beginPath(); c.moveTo(46, 0); c.lineTo(-30, 4); c.lineTo(-24, 14); c.closePath(); c.fill(); outline(c, 2);
  /* ala de delante */
  c.fillStyle = col;
  c.beginPath(); c.moveTo(46, 0); c.lineTo(-38, 2); c.lineTo(-26, 22 + a * 5); c.closePath(); c.fill(); outline(c, 2);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(40, 1); c.lineTo(-30, 10 + a * 2); c.stroke();
  c.restore();
}

function AvionGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.fBarra = [0.42, 0.72, 0.9, 1.08][L];      /* subidas y bajadas de la barra por segundo */
  this.rondas = [2, 3, 3, 3][L];                  /* banderas que hay que pasar */
  this.metas = [[16, 22], [24, 31, 38], [24, 30, 36], [28, 34, 40]][L];
  this.maxVidas = [5, 4, 3, 3][L];
  this.ritmo = [2.6, 4.6, 5.6, 6.6][L];           /* pulsaciones por segundo para que planee del todo */
  this.caida = [1.5, 2.5, 2.9, 3.3][L];
  this.desliza = [0.16, 0.14, 0.07, 0.04][L];     /* lo que se libra de frenar al planear (menos, cuanto mayor) */           /* lo que baja por segundo si no se pulsa */
  this.viento = L >= 2;                           /* rachas que lo empujan hacia abajo */
  this.tri = L >= 1;                              /* la barra va a velocidad constante (más difícil acertar arriba) */
  this.col = CHARS[player.id] ? CHARS[player.id].color : '#e74c3c';
  this.reset();
}
miniDefine(AvionGame, {
  titulo: 'Aviones de papel',
  intro: ['¡Lanza el avión de papel lo más lejos que puedas! Tiene que pasar la bandera.',
    'La barra de fuerza sube y baja: pulsa cuando esté arriba del todo. Después, mientras vuela, pulsa muy rápido para que planee y llegue más lejos.'],
  falloT: '¡Se acabaron los aviones!', falloM: function () { return 'Pulsa con la barra bien arriba y, en el aire, ¡pulsa rapidísimo!'; },
  finT: '¡Piloto de primera!', finM: function (g) { return 'Tu avión ha pasado todas las banderas. ¡Ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate!' : ' huevos de chocolate!'); }
});
AvionGame.frases = ['¡Pulsa cuando la barra esté arriba del todo!', '¡Ahora pulsa muy rápido para que planee!', '¡Qué lanzamiento!',
  '¡Ha pasado la bandera!', '¡Uy, no ha llegado!', '¡Una racha de viento!', 'La bandera está más lejos. ¡Otra vez!'];
AvionGame.prototype.reset = function () {
  this.ronda = 0; this.pasadas = 0; this.fallos = 0; this.mejor = 0; this.msg = ''; this.msgT = 0; this.primero = true;
  this.nuevoLanz();
};
AvionGame.prototype.nuevoLanz = function () {
  this.fase = 'carga'; this.tb = 0; this.pw = 0; this.aire = 0; this.planeo = 0; this.aleteo = 0;
  this.av = { x: 0, h: AV_H0, vx: 0, vy: 0, ang: -0.2 };
  this.cam = 0; this.estela = [];   /* cada lanzamiento empieza con la cámara como al principio */ this.tEst = 0; this.tFin = 0; this.racha = 0; this.tRacha = rand(1.5, 3);
  this.meta = this.metas[this.ronda];
};
AvionGame.prototype.start = function () { this.say('¡Pulsa cuando la barra esté arriba del todo!'); };
AvionGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.6; Voz.decir([m]); };
AvionGame.prototype.barra = function () {
  var u = this.tb * this.fBarra;
  if (this.tri) { var f = u % 1; return f < 0.5 ? f * 2 : 2 - f * 2; }
  return 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
};
AvionGame.prototype.gems = function () { return this.pasadas; };
AvionGame.prototype.label = function () {
  return 'Banderas: ' + this.pasadas + ' de ' + this.rondas + (this.fase === 'carga' ? '' : ' · ' + Math.round(this.av.x) + ' m');
};
AvionGame.prototype.frac = function () {
  var parte = this.fase === 'carga' ? 0 : Math.min(0.99, this.av.x / this.meta);
  return Math.min(1, (this.pasadas + parte) / this.rondas);
};
AvionGame.prototype.lives = function () { return [this.maxVidas, this.fallos]; };
AvionGame.prototype.tap = function () {
  if (this.fase === 'carga') {
    var p = this.pw = this.barra(), v0 = 2 + 9 * p, a = 0.8;
    this.av.vx = v0 * Math.cos(a); this.av.vy = v0 * Math.sin(a);
    this.fase = 'vuelo'; Sound.swish();
    if (this.primero) { this.primero = false; this.say('¡Ahora pulsa muy rápido para que planee!'); }
    else if (p > 0.9) this.say('¡Qué lanzamiento!');
    return;
  }
  if (this.fase === 'vuelo') {
    this.aire += 1; this.aleteo = 1;
    Sound.tone(520 + this.planeo * 300, 0.04, 'triangle', 0.035, 700);
  }
};
AvionGame.prototype.anim = function (dt) {
  this.msgT -= dt; this.aleteo = Math.max(0, this.aleteo - dt * 6);
  if (this.state === 'intro') this.tb += dt;
};
AvionGame.prototype.step = function (dt) {
  var av = this.av;
  if (this.fase === 'carga') { this.tb += dt; return; }
  if (this.fase === 'vuelo') {
    /* las pulsaciones recientes: cuanto más rápido, más planea */
    this.aire -= this.aire * dt * 2;
    this.planeo = clamp(this.aire / (this.ritmo * 0.5), 0, 1);
    /* planeando con fuerza (y con velocidad) llega a subir un poco; sin pulsar, cae */
    var objetivo = -this.caida + this.planeo * this.caida * 1.4 * Math.min(1.2, av.vx / 3.5);
    if (av.h > 15) objetivo = Math.min(objetivo, -0.3);
    if (this.viento) {
      this.tRacha -= dt;
      if (this.tRacha <= 0 && this.racha <= 0) { this.racha = rand(0.8, 1.3); this.tRacha = rand(2.5, 4); if (this.msgT <= 0) this.say('¡Una racha de viento!'); }
      if (this.racha > 0) { this.racha -= dt; objetivo -= 1.6; }
    }
    av.vy += (objetivo - av.vy) * Math.min(1, dt * 2.4);
    av.vx -= (av.vx * (0.24 - this.desliza * this.planeo) + Math.max(0, av.vy) * 0.05) * dt;   /* subir cuesta velocidad */
    av.x += av.vx * dt; av.h += av.vy * dt;
    av.ang += (Math.atan2(-av.vy, av.vx) * 0.8 - av.ang) * Math.min(1, dt * 6);
    this.tEst -= dt;
    if (this.tEst <= 0) { this.tEst = 0.05; this.estela.push({ x: av.x, h: av.h }); if (this.estela.length > 60) this.estela.shift(); }
    if (av.h <= 0) this.aterriza();
  } else if (this.fase === 'suelo') {
    this.tFin += dt;
    if (this.tFin > 2.3) {
      if (this.fallos >= this.maxVidas) { this.lose(); return; }
      if (this.pasadas >= this.rondas) { this.win(); return; }
      if (this.ultimaOk) { this.ronda++; this.say('La bandera está más lejos. ¡Otra vez!'); }
      this.nuevoLanz();
    }
  }
  var objCam = Math.max(0, AV_X0 + av.x * AV_PX - 520);
  if (this.fase === 'carga') objCam = 0;
  this.cam += (objCam - this.cam) * Math.min(1, dt * (this.fase === 'carga' ? 3 : 5));
};
AvionGame.prototype.aterriza = function () {
  var av = this.av;
  av.h = 0; av.ang = 0.12; this.fase = 'suelo'; this.tFin = 0;
  this.mejor = Math.max(this.mejor, av.x);
  this.ultimaOk = av.x >= this.meta;
  var sx = AV_X0 + av.x * AV_PX - this.cam;
  if (this.ultimaOk) {
    this.pasadas++; Sound.ok(); this.say('¡Ha pasado la bandera!');
    Particles.confetti(sx, AV_SUELO - 60, 30);
  } else {
    this.fallos++; Sound.bad(); this.say('¡Uy, no ha llegado!'); this.shake = 0.3;
    Particles.burst(sx, AV_SUELO, '#a5d66f', 10);
  }
};
AvionGame.prototype.world = function (c) {
  var t = this.t, cam = this.cam, i, av = this.av;
  cielo3D(c, '#5aa9ea', '#d6eefc', AV_SUELO, { x: 1060, y: 90, r: 220 }, t);
  for (i = 0; i < 5; i++) nube3D(c, ((i * 380 - cam * 0.15 + t * 8) % 1900 + 1900) % 1900 - 250, 70 + (i % 3) * 45, 0.55 + (i % 2) * 0.2);
  montes3D(c, [
    { y: AV_SUELO - 60, alto: 120, col1: '#a9d3b0', col2: '#8cc097', f: 0.004, v: 0.12 },
    { y: AV_SUELO - 30, alto: 70, col1: '#86c66e', col2: '#68ad55', f: 0.008, v: 0.3 }], cam, '220,240,255');
  /* árboles del parque, más despacio que el suelo */
  for (i = -1; i < 6; i++) {
    var tx = i * 330 - ((cam * 0.6) % 330) + 160;
    drawArbolParque(c, tx, AV_SUELO - 52, 0.42, (i + Math.floor(cam * 0.6 / 330)) % 2 ? 1 : 0);
  }
  /* césped con franjas */
  var g = c.createLinearGradient(0, AV_SUELO - 60, 0, H);
  g.addColorStop(0, '#7cc75a'); g.addColorStop(1, '#4f9a37');
  c.fillStyle = g; c.fillRect(0, AV_SUELO - 60, W, H - AV_SUELO + 60);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (i = -1; i < 12; i++) { var fx = i * 160 - (cam % 160); c.beginPath(); c.moveTo(fx, AV_SUELO - 60); c.lineTo(fx + 80, AV_SUELO - 60); c.lineTo(fx + 140, H); c.lineTo(fx + 40, H); c.closePath(); c.fill(); }
  /* marcas de distancia cada 5 metros */
  for (var m = 5; m <= 70; m += 5) {
    var mx = AV_X0 + m * AV_PX - cam;
    if (mx < -40 || mx > W + 40) continue;
    c.fillStyle = '#fff'; rr(c, mx - 3, AV_SUELO - 30, 6, 34, 3); c.fill(); outline(c, 1.5);
    c.fillStyle = 'rgba(255,255,255,0.9)'; rr(c, mx - 24, AV_SUELO + 8, 48, 26, 8); c.fill(); outline(c, 1.5);
    text(c, m + ' m', mx, AV_SUELO + 21, 17, '#2d5a1e', { bold: true });
  }
  /* la mejor marca */
  if (this.mejor > 0) {
    var bx = AV_X0 + this.mejor * AV_PX - cam;
    c.fillStyle = 'rgba(255,215,64,0.9)'; c.beginPath(); c.moveTo(bx, AV_SUELO - 6); c.lineTo(bx - 10, AV_SUELO - 22); c.lineTo(bx + 10, AV_SUELO - 22); c.closePath(); c.fill(); outline(c, 1.5);
  }
  /* bandera de la meta */
  var gx = AV_X0 + this.meta * AV_PX - cam;
  if (gx > -60 && gx < W + 60) {
    c.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(c, gx, AV_SUELO + 2, 22, 6); c.fill();
    c.fillStyle = '#7a4a22'; rr(c, gx - 4, AV_SUELO - 150, 8, 152, 3); c.fill(); outline(c, 1.8);
    var ond = Math.sin(t * 5) * 6;
    c.fillStyle = '#e74c3c';
    c.beginPath(); c.moveTo(gx + 4, AV_SUELO - 148); c.quadraticCurveTo(gx + 40, AV_SUELO - 150 + ond, gx + 76, AV_SUELO - 136); c.quadraticCurveTo(gx + 40, AV_SUELO - 116 - ond, gx + 4, AV_SUELO - 108); c.closePath(); c.fill(); outline(c, 2);
    text(c, this.meta + ' m', gx + 38, AV_SUELO - 129, 18, '#fff', { bold: true, stroke: '#7a1f12', strokeW: 3 });
  } else if (gx >= W + 60) {
    c.fillStyle = 'rgba(231,76,60,0.9)'; rr(c, W - 170, AV_SUELO - 170, 150, 44, 14); c.fill(); outline(c, 2);
    text(c, 'Meta: ' + this.meta + ' m ▶', W - 95, AV_SUELO - 148, 20, '#fff', { bold: true });
  }
  /* quien lanza */
  var px = AV_X0 - 40 - cam;
  if (px > -120) drawCharacter(c, this.p.id, px, AV_SUELO + 40, 0.82, { t: t, pose: this.fase === 'carga' ? 'idle' : 'wave', noProp: true });
  /* estela */
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (i = 0; i < this.estela.length; i += 2) {
    var e = this.estela[i];
    ellipse(c, AV_X0 + e.x * AV_PX - cam, AV_SUELO - e.h * AV_PX, 2.5, 2.5); c.fill();
  }
  /* el avión y su sombra */
  var ax = AV_X0 + av.x * AV_PX - cam, ay = AV_SUELO - av.h * AV_PX;
  if (this.fase === 'carga') { ax = px + 58; ay = AV_SUELO - 62 + Math.sin(t * 3) * 3; }
  c.fillStyle = 'rgba(0,0,0,' + clamp(0.3 - av.h * 0.015, 0.06, 0.3) + ')';
  ellipse(c, ax, AV_SUELO + 4, 30 - Math.min(18, av.h * 1.5), 5); c.fill();
  drawAvion(c, ax, ay, 1.1, this.fase === 'carga' ? -0.25 : av.ang, this.col, this.aleteo);
  if (this.fase === 'vuelo' && this.racha > 0) {
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.lineCap = 'round';
    for (var w = 0; w < 4; w++) { var wx = ax - 60 + w * 40, wy = ay - 90 + ((t * 260 + w * 37) % 70); c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx - 6, wy + 22); c.stroke(); }
  }
  if (this.msgT > 0) text(c, this.msg, 640, 200, fitSize(c, this.msg, 1000, 46, true), '#fff', { title: true, stroke: '#1d3a5c', strokeW: 8 });
  if (this.fase === 'suelo') {
    var ok = this.ultimaOk;
    c.fillStyle = ok ? 'rgba(46,204,113,0.92)' : 'rgba(255,248,225,0.95)'; rr(c, 470, 250, 340, 70, 20); c.fill(); outline(c, 2.5);
    text(c, String(Math.round(av.x * 10) / 10).replace('.', ',') + ' metros', 640, 286, 38, ok ? '#fff' : '#7a3b10', { title: true });
  }
};
/* Barra de fuerza (al cargar) y de planeo (en el aire), a la derecha. */
AvionGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play' && this.state !== 'intro') return;
  var x = 1196, y0 = 160, y1 = 560, w = 46, t = this.t, carga = this.fase === 'carga' || this.state === 'intro';
  var v = carga ? this.barra() : (this.fase === 'vuelo' ? this.planeo : this.pw);
  c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 12;
  c.fillStyle = 'rgba(255,255,255,0.88)'; rr(c, x - w / 2 - 8, y0 - 12, w + 16, y1 - y0 + 24, 18); c.fill();
  c.restore();
  var g = c.createLinearGradient(0, y1, 0, y0);
  if (carga) { g.addColorStop(0, '#e74c3c'); g.addColorStop(0.55, '#f1c40f'); g.addColorStop(1, '#2ecc71'); }
  else { g.addColorStop(0, '#9ec9f0'); g.addColorStop(1, '#2f7fd8'); }
  c.fillStyle = 'rgba(0,0,0,0.12)'; rr(c, x - w / 2, y0, w, y1 - y0, 8); c.fill();
  c.fillStyle = g; rr(c, x - w / 2, y1 - (y1 - y0) * v, w, (y1 - y0) * v, 8); c.fill();
  c.strokeStyle = OUT; c.lineWidth = 3; rr(c, x - w / 2, y0, w, y1 - y0, 8); c.stroke();
  if (carga) {
    /* zona buena arriba */
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(x - w / 2, y0 + (y1 - y0) * 0.1); c.lineTo(x + w / 2, y0 + (y1 - y0) * 0.1); c.stroke(); c.setLineDash([]);
    var my = y1 - (y1 - y0) * v;
    c.fillStyle = v > 0.9 ? '#ffd23f' : '#fff';
    c.beginPath(); c.moveTo(x - w / 2 - 6, my); c.lineTo(x - w / 2 - 28, my - 14); c.lineTo(x - w / 2 - 28, my + 14); c.closePath(); c.fill(); outline(c, 2.2);
    text(c, 'FUERZA', x, y1 + 36, 18, '#fff', { bold: true, stroke: '#1d3a5c', strokeW: 4 });
  } else {
    drawAvion(c, x, y0 - 34, 0.55, -0.15, this.col, 0);
    text(c, '¡PULSA!', x, y1 + 36, 18, '#fff', { bold: true, stroke: '#1d3a5c', strokeW: 4 });
    if (this.fase === 'vuelo' && this.planeo < 0.6) {
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 12);
      text(c, '¡Más rápido!', x - 10, y0 - 70, 20, '#ffd23f', { bold: true, stroke: '#1d3a5c', strokeW: 4 });
      c.globalAlpha = 1;
    }
  }
};

/* =====================================================================
   EL MISTERIO DE LAS HUELLAS (enigma)
   Algo ha pasado en el jardín: el culpable ha dejado huellas hasta el arbusto y, a veces, se le oye.
   ===================================================================== */
/* grupo: huellas parecidas (en los niveles altos se dibujan iguales y hay que fijarse en el sonido). */
var SOSPECHOSOS = {
  perro: { g: 'patas', son: '¡Guau, guau!' },
  gato: { g: 'patas', son: '¡Miau, miau!' },
  trex: { g: 'tres', son: '¡Grrrooooar!' },
  pinguino: { g: 'tres', son: '¡Cua, cua!' },
  loro: { g: 'tres', son: '¡Hola, piltrafillas!' },
  caracol: { g: 'raya', son: null },
  serpiente: { g: 'raya', son: '¡Sssssss!' },
  elefante: { g: 'redondas', son: '¡Fuuuuuu!' },
  tortuga: { g: 'redondas', son: null },
  cangrejo: { g: 'puntos', son: '¡Clac, clac!' },
  arana: { g: 'puntos', son: null },
  rana: { g: 'rana', son: '¡Croac, croac!' }
};
var MISTERIOS = [
  { t: '¡Alguien se ha comido la tarta de la merienda!', o: 'tarta' },
  { t: '¡Alguien ha mordisqueado las flores del jardín!', o: 'flores' },
  { t: '¡Alguien ha volcado la regadera!', o: 'regadera' },
  { t: '¡Alguien se ha llevado las galletas de la mesa!', o: 'galletas' }
];
var MIS_HUELLAS = '¡Mira qué huellas ha dejado!', MIS_OYE = 'Detrás del arbusto se oye:', MIS_NADA = 'Detrás del arbusto no se oye nada de nada.',
  MIS_QUIEN = '¿Quién ha sido?';
function misHaSido(k) { return '¡Ha sido ' + DIBUJOS[k].n + '!'; }

/* Una huella (mirando hacia la derecha). tipo: un sospechoso o 'g_' + grupo (huella sin detalles). */
function drawHuella(c, tipo, x, y, s, lado, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = col || 'rgba(70,42,18,0.78)'; c.strokeStyle = col || 'rgba(70,42,18,0.78)'; c.lineCap = 'round';
  var i;
  if (tipo === 'perro' || tipo === 'gato' || tipo === 'g_patas') {
    var k = tipo === 'gato' ? 0.72 : (tipo === 'perro' ? 1.05 : 0.9);
    c.scale(k, k);
    ellipse(c, -6, 0, 11, 13); c.fill();
    for (i = 0; i < 4; i++) {
      var a = -0.95 + i * 0.63, tx = 8 + Math.cos(a) * 15, ty = Math.sin(a) * 17;
      ellipse(c, tx, ty, tipo === 'gato' ? 5 : 4.5, tipo === 'gato' ? 5 : 6); c.fill();
      if (tipo === 'perro') { c.beginPath(); c.moveTo(tx + 4, ty - 2); c.lineTo(tx + 11, ty); c.lineTo(tx + 4, ty + 2); c.closePath(); c.fill(); }
    }
  } else if (tipo === 'trex' || tipo === 'pinguino' || tipo === 'g_tres') {
    var e = tipo === 'trex' ? 1.7 : (tipo === 'pinguino' ? 0.85 : 1.05);
    c.scale(e, e);
    if (tipo === 'pinguino') {
      c.beginPath(); c.moveTo(-6, 0); c.lineTo(14, -14); c.quadraticCurveTo(12, 0, 16, 0); c.quadraticCurveTo(12, 0, 14, 14); c.closePath(); c.fill();
      c.lineWidth = 3; for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(14, i * 12); c.lineTo(20, i * 13); c.stroke(); }
    } else {
      c.lineWidth = tipo === 'trex' ? 6 : 4;
      for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-4, 0); c.lineTo(16, i * 11); c.stroke(); }
      c.lineWidth = 4; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-10, 0); c.stroke();
      if (tipo === 'trex') for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(16, i * 11 - 3); c.lineTo(23, i * 12); c.lineTo(16, i * 11 + 3); c.closePath(); c.fill(); }
    }
  } else if (tipo === 'loro') {
    c.lineWidth = 3.5;
    var dd = [[12, -7], [12, 7], [-10, -6], [-10, 6]];
    for (i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(dd[i][0], dd[i][1]); c.stroke(); }
  } else if (tipo === 'elefante' || tipo === 'tortuga' || tipo === 'g_redondas') {
    var r = tipo === 'elefante' ? 24 : (tipo === 'tortuga' ? 9 : 15);
    ellipse(c, 0, 0, r, r * 0.9); c.fill();
    if (tipo === 'elefante') { c.fillStyle = col ? '#ddd' : 'rgba(40,24,8,0.85)'; for (i = -1; i <= 1; i++) { ellipse(c, r * 0.85, i * 9, 4, 3.5); c.fill(); } }
    if (tipo === 'tortuga') { c.lineWidth = 2.5; for (i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(r - 2, i * 4); c.lineTo(r + 7, i * 6); c.stroke(); } }
  } else if (tipo === 'cangrejo' || tipo === 'arana' || tipo === 'g_puntos') {
    var n = tipo === 'arana' ? 4 : 3, rp = tipo === 'arana' ? 2.2 : (tipo === 'cangrejo' ? 4.5 : 3.3);
    for (i = 0; i < n; i++) { ellipse(c, -8 + i * 8, -9, rp, rp); c.fill(); ellipse(c, -8 + i * 8, 9, rp, rp); c.fill(); }
    if (tipo === 'cangrejo') { c.lineWidth = 3; c.beginPath(); c.moveTo(14, -12); c.lineTo(20, -16); c.moveTo(14, 12); c.lineTo(20, 16); c.stroke(); }
  } else if (tipo === 'rana') {
    c.lineWidth = 3;
    for (i = 0; i < 4; i++) { var ar = -0.9 + i * 0.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(ar) * 20, Math.sin(ar) * 20); c.stroke(); ellipse(c, Math.cos(ar) * 21, Math.sin(ar) * 21, 3.5, 3.5); c.fill(); }
    ellipse(c, -3, 0, 6, 5); c.fill();
  }
  c.restore();
}
/* Rastro continuo (caracol, serpiente o el de sin detalles) hasta la fracción u del camino. */
function drawRastro(c, tipo, x0, x1, y, u) {
  var xe = x0 + (x1 - x0) * u;
  c.save(); c.lineCap = 'round';
  c.beginPath();
  for (var x = x0; x <= xe; x += 6) {
    var yy = tipo === 'serpiente' ? y + Math.sin((x - x0) / 26) * 22 : (tipo === 'caracol' ? y + Math.sin((x - x0) / 90) * 8 : y + Math.sin((x - x0) / 40) * 14);
    if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy);
  }
  if (tipo === 'caracol') {
    c.strokeStyle = 'rgba(200,235,255,0.75)'; c.lineWidth = 16; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4; c.stroke();
  } else if (tipo === 'serpiente') {
    c.strokeStyle = 'rgba(70,42,18,0.75)'; c.lineWidth = 11; c.stroke();
  } else { c.strokeStyle = 'rgba(70,42,18,0.6)'; c.lineWidth = 9; c.stroke(); }
  c.restore();
}
function drawEscenaCrimen(c, o, x, y, t) {
  c.save(); c.translate(x, y);
  if (o === 'tarta' || o === 'galletas') {
    c.fillStyle = '#ffffff'; ellipse(c, 0, 18, 58, 14); c.fill(); outline(c, 2);
    if (o === 'tarta') {
      c.fillStyle = '#f8c8dc'; c.beginPath(); c.moveTo(-34, 12); c.lineTo(-34, -14); c.lineTo(8, -14); c.lineTo(8, 12); c.closePath(); c.fill(); outline(c, 2);
      c.fillStyle = '#8d5a3b'; c.fillRect(-34, -2, 42, 6);
      c.fillStyle = '#e74c3c'; ellipse(c, -14, -20, 6, 6); c.fill(); outline(c, 1.5);
    }
    c.fillStyle = '#c98a4b';
    for (var i = 0; i < 7; i++) { ellipse(c, 16 + (i * 13) % 34, 10 + (i * 7) % 12, 2.5, 2); c.fill(); }
  } else if (o === 'flores') {
    for (var f = 0; f < 3; f++) {
      c.strokeStyle = '#3f8f2f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-30 + f * 30, 30); c.lineTo(-30 + f * 30, -10 + (f % 2) * 14); c.stroke();
      c.fillStyle = ['#ff6f91', '#ffd23f', '#b388eb'][f];
      for (var pt = 0; pt < 5; pt++) if (pt !== f + 1) { ellipse(c, -30 + f * 30 + Math.cos(pt * 1.26) * 9, -14 + (f % 2) * 14 + Math.sin(pt * 1.26) * 9, 7, 7); c.fill(); }
    }
  } else if (o === 'regadera') {
    c.rotate(1.3);
    c.fillStyle = '#4aa3df'; rr(c, -24, -26, 48, 44, 8); c.fill(); outline(c, 2);
    c.strokeStyle = '#4aa3df'; c.lineWidth = 7; c.beginPath(); c.moveTo(20, -10); c.lineTo(48, -30); c.stroke();
    c.rotate(-1.3);
    c.fillStyle = 'rgba(120,180,230,0.55)'; ellipse(c, 30, 30, 50, 10); c.fill();
  }
  c.restore();
}
function drawArbusto(c, x, y, t, mueve) {
  var m = mueve ? Math.sin(t * 18) * 4 : Math.sin(t * 1.5) * 1.5;
  var bolas = [[-60, 0, 46], [-20, -30, 52], [30, -24, 50], [62, 4, 40], [0, 10, 52]];
  for (var i = 0; i < bolas.length; i++) {
    var b = bolas[i], g = c.createRadialGradient(x + b[0] - 14 + m, y + b[1] - 18, 4, x + b[0] + m, y + b[1], b[2]);
    g.addColorStop(0, '#7ccf5a'); g.addColorStop(1, '#2f7d3a');
    c.fillStyle = g; ellipse(c, x + b[0] + m * (i % 2 ? 1 : -1), y + b[1], b[2], b[2] * 0.85); c.fill();
  }
}

function MisterioGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nOp = [3, 4, 5, 6][L]; this.target = [2, 3, 3, 4][L];
  this.detalle = L <= 1;          /* huellas con todos sus detalles */
  this.oir = L !== 1;             /* pista del sonido (Ewan solo tiene las huellas, con detalle) */
  this.parecido = L >= 1;         /* entre las opciones hay sospechosos con huellas parecidas */
  this.sel = new Selector();
  this.reset();
}
miniDefine(MisterioGame, {
  titulo: 'El misterio de las huellas',
  intro: ['¡Algo ha pasado en el jardín! El culpable ha dejado sus huellas hasta el arbusto.',
    'Mira bien las huellas y escucha lo que se oye detrás del arbusto. Después, señala quién ha sido.'],
  falloT: '¡El culpable se escapa!', falloM: function (g) { return g.why || 'No era ese.'; },
  finT: '¡Detective de primera!', finM: function (g) { return 'Has resuelto ' + g.ok + ' misterios y ganas ' + g.ok + ' huevos de chocolate.'; }
});
enigmaMix(MisterioGame);
MisterioGame.frases = (function () {
  var f = [MIS_HUELLAS, MIS_OYE, MIS_NADA, MIS_QUIEN], k;
  for (k = 0; k < MISTERIOS.length; k++) f.push(MISTERIOS[k].t);
  for (k in SOSPECHOSOS) { f.push(misHaSido(k)); if (SOSPECHOSOS[k].son) f.push(SOSPECHOSOS[k].son); }
  return f;
})();
MisterioGame.prototype.reset = function () {
  this.ok = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false;
  this.cul = null; this.ops = []; this.mis = null; this.pasos = []; this.huT = -1; this.sonT = -1; this.elegida = -1; this.ultimos = this.ultimos || [];
};
MisterioGame.prototype.start = function () { this.ronda(); };
MisterioGame.prototype.ronda = function () {
  var todos = [], k;
  for (k in SOSPECHOSOS) if (this.ultimos.indexOf(k) < 0) todos.push(k);
  var cul = pick(todos), g = SOSPECHOSOS[cul].g;
  this.ultimos.push(cul); if (this.ultimos.length > 4) this.ultimos.shift();
  var mismos = [], otros = [], grupos = {};
  for (k in SOSPECHOSOS) {
    if (k === cul) continue;
    if (SOSPECHOSOS[k].g === g) mismos.push(k); else otros.push(k);
  }
  var ops = [cul];
  if (this.parecido) ops = ops.concat(shuffle(mismos).slice(0, this.L >= 2 ? 2 : 1));
  grupos[g] = 1;
  otros = shuffle(otros);
  for (var i = 0; i < otros.length && ops.length < this.nOp; i++) {
    /* en los fáciles, los demás tienen huellas bien distintas */
    if (!this.parecido && grupos[SOSPECHOSOS[otros[i]].g]) continue;
    grupos[SOSPECHOSOS[otros[i]].g] = 1; ops.push(otros[i]);
  }
  for (i = 0; i < otros.length && ops.length < this.nOp; i++) if (ops.indexOf(otros[i]) < 0) ops.push(otros[i]);
  this.cul = cul; this.ops = shuffle(ops);
  this.mis = pick(MISTERIOS);
  this.fase = 'pistas'; this.elegida = -1; this.huT = -1; this.sonT = -1; this.sel.on = false;
  var self = this;
  this.pasos = [
    function () { enigmaDecir(self, [self.mis.t]); },
    function () { self.huT = self.t; enigmaDecir(self, [MIS_HUELLAS]); }
  ];
  if (this.oir) this.pasos.push(function () { self.sonT = self.t; self.decirSonido(); });
  this.pasos.push(function () {
    enigmaDecir(self, [MIS_QUIEN]); self.fase = 'elegir'; self.sel.empezar(self.ops.length, 1.5);
  });
  this.pasoT = -9;
};
MisterioGame.prototype.decirSonido = function () {
  var son = SOSPECHOSOS[this.cul].son;
  if (son) enigmaDecir(this, [MIS_OYE, son]); else enigmaDecir(this, [MIS_NADA]);
};
MisterioGame.prototype.anim2 = function () {
  if (this.state !== 'play' || this.fase !== 'pistas' || !this.pasos.length) return;
  if (this.t - this.pasoT > 0.7 && enigmaCallado(this)) { this.pasoT = this.t; this.pasos.shift()(); }
};
MisterioGame.prototype.opciones = function () {
  var n = this.ops.length, w = n <= 3 ? 220 : (n === 4 ? 200 : (n === 5 ? 172 : 146));
  return rejilla(n, n, 60, 1060, 440, 700, w, 230);
};
MisterioGame.prototype.tocar = function (x, y) {
  if (Math.abs(x - 1160) < 90 && y > 300 && y < 560 && this.fase === 'elegir') {
    if (this.oir) this.decirSonido(); else enigmaDecir(this, [MIS_HUELLAS]);
    return true;
  }
  return false;
};
MisterioGame.prototype.elegir = function (i) {
  if (this.fase !== 'elegir') return;
  this.fase = 'revelar'; this.elegida = i; this.sel.on = false; this.revT = this.t;
  if (this.ops[i] === this.cul) {
    this.ok++; Sound.gem(); Particles.burst(960, 300, '#ffd23f', 24);
    enigmaDecir(this, [misHaSido(this.cul)]);
    this.despues(2.6, this.siguiente);
  } else this.error(misHaSido(this.cul));
};
MisterioGame.prototype.world = function (c) {
  var t = this.t, i;
  fondoEnigma(c, t, 'rgba(30,20,60,0.3)');
  var habla = this.vozOk && Voz.hablando();
  drawManolo(c, 1160, 540, 1.5, t, { talk: habla, facing: 1 });
  if (this.fase === 'elegir') text(c, 'Tócame para oírlo otra vez', 1160, 580, 17, '#fff', { stroke: '#000', strokeW: 4 });
  if (this.msg) drawSubtitulo(c, this.msg, 112);
  if (!this.mis) return;
  /* el jardín con el camino de tierra */
  var X0 = 60, X1 = 1060, Y0 = 200, Y1 = 420, yc = 330;
  c.save(); rr(c, X0, Y0, X1 - X0, Y1 - Y0, 22); c.clip();
  var gg = c.createLinearGradient(0, Y0, 0, Y1); gg.addColorStop(0, '#8fd46a'); gg.addColorStop(1, '#5fae45');
  c.fillStyle = gg; c.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  c.fillStyle = '#d9b07a'; c.beginPath(); c.moveTo(X0, yc - 46); c.bezierCurveTo(400, yc - 70, 700, yc - 30, X1, yc - 50); c.lineTo(X1, yc + 50); c.bezierCurveTo(700, yc + 34, 400, yc + 70, X0, yc + 46); c.closePath(); c.fill();
  c.restore();
  c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, X0, Y0, X1 - X0, Y1 - Y0, 22); c.stroke();
  drawEscenaCrimen(c, this.mis.o, 140, yc - 10, t);
  /* las huellas van apareciendo */
  var tipo = this.detalle ? this.cul : 'g_' + SOSPECHOSOS[this.cul].g;
  if (this.huT >= 0) {
    var u = clamp((t - this.huT) / 1.8, 0, 1), xa = 220, xb = 860;
    var g = SOSPECHOSOS[this.cul].g;
    if (g === 'raya' || (this.cul === 'tortuga' && this.detalle)) drawRastro(c, this.detalle ? this.cul : 'g', xa, xb, yc, u);
    if (g !== 'raya') {
      var paso = this.cul === 'elefante' ? 80 : (g === 'tres' && this.cul === 'trex' ? 90 : 56), n = Math.floor((xb - xa) / paso);
      for (i = 0; i <= n * u; i++) {
        var lado = i % 2 ? 1 : -1, hx = xa + i * paso, hy = yc + lado * (g === 'puntos' ? 6 : 17);
        drawHuella(c, tipo, hx, hy, 1.15, lado);
      }
    }
    /* lupa sobre una huella, para verla bien */
    if (u >= 1 && g !== 'raya') {
      var lx = 520, ly = 262;
      c.fillStyle = 'rgba(255,255,255,0.92)'; ellipse(c, lx, ly, 46, 46); c.fill();
      drawHuella(c, tipo, lx - 4, ly, 2.1, 1);
      c.strokeStyle = '#5b3a1a'; c.lineWidth = 7; ellipse(c, lx, ly, 46, 46); c.stroke();
      c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx + 34, ly + 34); c.lineTo(lx + 62, ly + 62); c.stroke();
    }
  }
  /* el arbusto y lo que se oye detrás */
  var rev = this.fase === 'revelar' || this.fase === 'error';
  if (rev) {
    var sube = clamp((t - this.revT) * 3, 0, 1);
    dibujar(c, this.cul, 960, 300 - sube * 40, 0.95, t);
  }
  drawArbusto(c, 960, 360, t, this.sonT >= 0 && t - this.sonT < 2.5 && !!SOSPECHOSOS[this.cul].son);
  if (this.sonT >= 0 && !rev) {
    var son = SOSPECHOSOS[this.cul].son || '…';
    setFont(c, 26, true);
    var bw = Math.max(110, c.measureText(son).width + 40);
    c.fillStyle = 'rgba(255,255,255,0.95)'; rr(c, 960 - bw / 2, 212, bw, 50, 18); c.fill(); outline(c, 2.5);
    c.beginPath(); c.moveTo(950, 262); c.lineTo(966, 262); c.lineTo(958, 280); c.closePath(); c.fill();
    text(c, son, 960, 238, 26, '#3a1e08', { bold: true });
  }
  /* sospechosos */
  var r = this.opciones();
  for (i = 0; i < this.ops.length; i++) {
    var b = r[i], bueno = this.ops[i] === this.cul;
    c.fillStyle = rev && bueno ? '#c8f7c5' : (rev && i === this.elegida ? '#ffc9c9' : 'rgba(255,248,225,0.95)');
    rr(c, b.x, b.y, b.w, b.h, 20); c.fill();
    c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, b.x, b.y, b.w, b.h, 20); c.stroke();
    dibujar(c, this.ops[i], b.x + b.w / 2, b.y + 100, b.w < 170 ? 1.05 : 1.25, t);
    text(c, nombreDib(this.ops[i]), b.x + b.w / 2, b.y + b.h - 28, fitSize(c, nombreDib(this.ops[i]), b.w - 16, 26), '#3a1e08', { bold: true });
  }
  if (this.fase === 'elegir') drawCursor(c, r[this.sel.i], t);
};

/* =====================================================================
   LA CASA DEL ÁRBOL
   La pieza cuelga de la polea y se balancea: hay que soltarla justo encima de la anterior.
   ===================================================================== */
var CASA_PIEZAS = {
  suelo: { w: 300, h: 34, n: 'el suelo' },
  paredes: { w: 236, h: 82, n: 'las paredes' },
  puerta: { w: 236, h: 82, n: 'la puerta' },
  ventana: { w: 236, h: 82, n: 'la ventana' },
  balcon: { w: 290, h: 40, n: 'el balcón' },
  tejado: { w: 290, h: 104, n: 'el tejado' },
  bandera: { w: 70, h: 96, n: 'la bandera' }
};
var CASA_BASE = 470;     /* donde está la horquilla del árbol (y del mundo) */
var CASA_SUELO = 700;    /* el suelo del jardín */
function casaAhora(tipo) { return '¡Ahora, ' + CASA_PIEZAS[tipo].n + '!'; }

function drawPiezaCasa(c, tipo, x, yb, t) {
  var P = CASA_PIEZAS[tipo], w = P.w, h = P.h, x0 = x - w / 2, y0 = yb - h, i;
  c.save();
  if (tipo === 'suelo' || tipo === 'balcon') {
    c.fillStyle = '#b9814a'; rr(c, x0, y0 + (tipo === 'balcon' ? 18 : 0), w, tipo === 'balcon' ? 22 : h, 6); c.fill(); outline(c, 2.5);
    c.strokeStyle = 'rgba(90,50,20,0.5)'; c.lineWidth = 2;
    for (i = 1; i < 8; i++) { var px = x0 + i * w / 8; c.beginPath(); c.moveTo(px, y0 + (tipo === 'balcon' ? 20 : 3)); c.lineTo(px, yb - 3); c.stroke(); }
    if (tipo === 'balcon') {
      c.fillStyle = '#8a5a2b';
      rr(c, x0 + 4, y0 - 4, w - 8, 7, 3); c.fill(); outline(c, 1.8);
      for (i = 0; i <= 10; i++) { rr(c, x0 + 6 + i * (w - 16) / 10, y0, 5, 20, 2); c.fill(); }
    }
  } else if (tipo === 'paredes' || tipo === 'puerta' || tipo === 'ventana') {
    var g = c.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#d49a5c'); g.addColorStop(1, '#b97c40');
    c.fillStyle = g; rr(c, x0, y0, w, h, 5); c.fill(); outline(c, 2.5);
    c.strokeStyle = 'rgba(90,50,20,0.45)'; c.lineWidth = 2;
    for (i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x0 + 3, y0 + i * h / 4); c.lineTo(x0 + w - 3, y0 + i * h / 4); c.stroke(); }
    if (tipo === 'puerta') {
      c.fillStyle = '#7a4a22'; rr(c, x - 26, y0 + 12, 52, h - 12, 14); c.fill(); outline(c, 2);
      c.fillStyle = '#ffd23f'; ellipse(c, x + 14, y0 + 48, 4, 4); c.fill();
    }
    if (tipo === 'ventana') {
      c.fillStyle = '#bfe6ff'; ellipse(c, x - 52, y0 + h / 2, 22, 22); c.fill(); outline(c, 2.5);
      c.fillStyle = '#bfe6ff'; rr(c, x + 26, y0 + 18, 50, 44, 6); c.fill(); outline(c, 2.5);
      c.strokeStyle = '#7a4a22'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - 74, y0 + h / 2); c.lineTo(x - 30, y0 + h / 2); c.moveTo(x - 52, y0 + h / 2 - 22); c.lineTo(x - 52, y0 + h / 2 + 22);
      c.moveTo(x + 51, y0 + 18); c.lineTo(x + 51, y0 + 62); c.stroke();
      c.fillStyle = '#ff6f91'; for (i = 0; i < 4; i++) { ellipse(c, x + 32 + i * 13, y0 + 66, 6, 5); c.fill(); }
    }
    if (tipo === 'paredes') {
      c.fillStyle = '#bfe6ff'; rr(c, x - 22, y0 + 18, 44, 40, 6); c.fill(); outline(c, 2.5);
      c.strokeStyle = '#7a4a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y0 + 18); c.lineTo(x, y0 + 58); c.moveTo(x - 22, y0 + 38); c.lineTo(x + 22, y0 + 38); c.stroke();
    }
  } else if (tipo === 'tejado') {
    c.fillStyle = '#d9462f';
    c.beginPath(); c.moveTo(x0, yb); c.lineTo(x, y0); c.lineTo(x0 + w, yb); c.closePath(); c.fill(); outline(c, 2.5);
    c.strokeStyle = 'rgba(120,20,10,0.4)'; c.lineWidth = 2;
    for (i = 1; i < 4; i++) { var k = i / 4; c.beginPath(); c.moveTo(x - w / 2 * k, y0 + h * k); c.lineTo(x + w / 2 * k, y0 + h * k); c.stroke(); }
    c.fillStyle = '#fff3c4'; ellipse(c, x, yb - 36, 13, 13); c.fill(); outline(c, 2);
  } else if (tipo === 'bandera') {
    c.fillStyle = '#7a4a22'; rr(c, x - 4, y0, 8, h, 3); c.fill(); outline(c, 1.8);
    var o = Math.sin(t * 6) * 5;
    c.fillStyle = '#2f7fd8';
    c.beginPath(); c.moveTo(x + 4, y0 + 4); c.quadraticCurveTo(x + 30, y0 + o, x + 58, y0 + 14); c.quadraticCurveTo(x + 30, y0 + 34 - o, x + 4, y0 + 36); c.closePath(); c.fill(); outline(c, 2);
    drawStar(c, x + 28, y0 + 19, 8, '#ffd23f');
  }
  c.restore();
}
function drawArbolCasa(c, t, cam, parte) {
  if (parte === 'copa') {
    var copas = [[640, 150, 260], [430, 230, 170], [850, 230, 175], [520, 60, 170], [770, 70, 165], [640, -80, 190], [460, -60, 120], [830, -50, 125], [520, -230, 150], [770, -240, 150], [640, -330, 190], [640, -480, 170]];
    for (var i = 0; i < copas.length; i++) {
      var q = copas[i], y = q[1] + cam, g = c.createRadialGradient(q[0] - q[2] * 0.3, y - q[2] * 0.35, 10, q[0], y, q[2]);
      g.addColorStop(0, '#7ccf5a'); g.addColorStop(1, '#2f7d3a');
      c.fillStyle = g; ellipse(c, q[0] + Math.sin(t * 0.8 + i) * 3, y, q[2], q[2] * 0.82); c.fill();
    }
    return;
  }
  /* tronco y ramas que sujetan la casa */
  var tg = c.createLinearGradient(580, 0, 700, 0); tg.addColorStop(0, '#6b4626'); tg.addColorStop(0.5, '#8a5a32'); tg.addColorStop(1, '#5a3a1e');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(560, CASA_SUELO + cam + 10); c.quadraticCurveTo(600, 560 + cam, 596, -330 + cam); c.lineTo(684, -330 + cam); c.quadraticCurveTo(680, 560 + cam, 724, CASA_SUELO + cam + 10); c.closePath(); c.fill(); outline(c, 2.5);
  c.lineWidth = 26; c.lineCap = 'round'; c.strokeStyle = '#6b4626';
  c.beginPath(); c.moveTo(620, CASA_BASE + 70 + cam); c.quadraticCurveTo(560, CASA_BASE + 10 + cam, 470, CASA_BASE - 10 + cam); c.stroke();
  c.beginPath(); c.moveTo(660, CASA_BASE + 70 + cam); c.quadraticCurveTo(720, CASA_BASE + 10 + cam, 810, CASA_BASE - 10 + cam); c.stroke();
  c.strokeStyle = 'rgba(40,20,5,0.35)'; c.lineWidth = 3;
  for (var v = 0; v < 6; v++) { c.beginPath(); c.moveTo(615 + v * 10, CASA_SUELO + cam); c.quadraticCurveTo(620 + v * 9, 560 + cam, 618 + v * 8, 300 + cam); c.stroke(); }
}

function CasaArbolGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.orden = [['suelo', 'paredes', 'tejado', 'bandera'],
    ['suelo', 'paredes', 'ventana', 'balcon', 'tejado', 'bandera'],
    ['suelo', 'puerta', 'ventana', 'balcon', 'paredes', 'tejado', 'bandera'],
    ['suelo', 'puerta', 'ventana', 'balcon', 'paredes', 'ventana', 'tejado', 'bandera']][L];
  this.frec = [0.25, 0.4, 0.42, 0.48][L];          /* balanceos por segundo */
  this.amp = [140, 210, 210, 220][L];            /* cuánto se aleja hacia los lados */
  this.tol = [72, 52, 50, 47][L];                /* píxeles de error que se perdonan */
  this.altura = [70, 100, 125, 145][L];          /* desde dónde cae */
  this.acelera = [0, 0.04, 0.05, 0.06][L];       /* cada pieza se balancea algo más deprisa */
  this.maxVidas = [5, 4, 3, 3][L];
  this.reset();
}
miniDefine(CasaArbolGame, {
  titulo: 'La casa del árbol',
  intro: ['¡Vamos a construir una casa en el árbol del jardín! Las piezas cuelgan de la polea y se balancean.',
    'Pulsa para soltar cada pieza justo encima de la anterior. Si cae muy torcida, ¡se cae al suelo!'],
  falloT: '¡Se han caído demasiadas piezas!', falloM: function () { return 'Suelta la pieza cuando esté justo encima de la casa.'; },
  finT: '¡Qué casa más chula!', finM: function (g) { return 'La casa del árbol está terminada, con ' + g.perfectos + (g.perfectos === 1 ? ' pieza perfecta' : ' piezas perfectas') + '. Ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
CasaArbolGame.frases = (function () {
  var f = ['¡Perfecto!', '¡Bien colocada!', '¡Se ha caído!'];
  for (var k in CASA_PIEZAS) f.push(casaAhora(k));
  return f;
})();
CasaArbolGame.prototype.reset = function () {
  this.pila = []; this.n = 0; this.vidas = 0; this.perfectos = 0; this.msg = ''; this.msgT = 0;
  this.zoom = 1; this.oy = 0; this.caidas = []; this.fase = 'cuelga'; this.fase0 = 0; this.pieza = null; this.tb = rand(0, 1);
  this.nueva(true);
};
CasaArbolGame.prototype.start = function () { this.anunciar(); };
CasaArbolGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.4; Voz.decir([m]); };
CasaArbolGame.prototype.anunciar = function () { this.say(casaAhora(this.orden[this.n])); };
CasaArbolGame.prototype.arriba = function () { return this.pila.length ? this.pila[this.pila.length - 1].top : CASA_BASE; };
CasaArbolGame.prototype.centro = function () { return this.pila.length ? this.pila[this.pila.length - 1].x : 640; };
CasaArbolGame.prototype.nueva = function () {
  var tipo = this.orden[this.n];
  this.fase = 'cuelga'; this.tb = Math.random() < 0.5 ? 0 : 0.5 / this.frecAhora();
  this.pieza = { tipo: tipo, x: 640, yb: 0, vy: 0 };
};
CasaArbolGame.prototype.frecAhora = function () { return this.frec * (1 + this.acelera * this.n); };
CasaArbolGame.prototype.polea = function () { return this.arriba() - this.altura - 180; };
CasaArbolGame.prototype.gems = function () { return Math.min(5, Math.ceil(this.n / 2) + (this.perfectos >= 3 ? 1 : 0)); };
CasaArbolGame.prototype.label = function () { return 'Piezas: ' + this.n + ' de ' + this.orden.length; };
CasaArbolGame.prototype.frac = function () { return this.n / this.orden.length; };
CasaArbolGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
CasaArbolGame.prototype.tap = function () {
  if (this.fase !== 'cuelga') return;
  this.fase = 'cae'; this.pieza.vy = 0; Sound.swish();
};
CasaArbolGame.prototype.anim = function (dt) {
  this.msgT -= dt;
  for (var i = this.caidas.length - 1; i >= 0; i--) {
    var p = this.caidas[i]; p.vy += 1800 * dt; p.yb += p.vy * dt; p.x += p.vx * dt; p.rot += p.vr * dt;
    if (p.yb > CASA_SUELO + 400) this.caidas.splice(i, 1);
  }
  if (this.state === 'intro') this.tb += dt;
};
CasaArbolGame.prototype.step = function (dt) {
  var P = this.pieza, top = this.arriba();
  if (this.fase === 'cuelga') {
    this.tb += dt;
    P.x = 640 + this.amp * Math.sin(this.tb * this.frecAhora() * Math.PI * 2);
    P.yb = top - this.altura;
  } else if (this.fase === 'cae') {
    P.vy += 2200 * dt; P.yb += P.vy * dt;
    if (P.yb >= top) this.aterriza();
  } else if (this.fase === 'espera') {
    this.esperaT -= dt;
    if (this.esperaT <= 0) {
      if (this.n >= this.orden.length) { this.win(); return; }
      this.nueva(); this.anunciar();
    }
  }
  /* la cámara sube con la casa y, cuando ya no cabe, se aleja un poco:
     siempre se ve la casa entera, desde la base hasta la polea */
  var Tt = this.polea() - 70, Bb = CASA_BASE + 60, z = Math.max(0.5, Math.min(1, 570 / (Bb - Tt)));
  var oy = z >= 1 ? Math.max(0, 70 - Tt) : 70 - Tt * z, k = Math.min(1, dt * 3);
  this.zoom += (z - this.zoom) * k; this.oy += (oy - this.oy) * k;
};
CasaArbolGame.prototype.aterriza = function () {
  var P = this.pieza, top = this.arriba(), cx = this.centro(), dx = P.x - cx;
  var tol = this.tol * (P.tipo === 'bandera' ? 0.8 : 1);
  if (Math.abs(dx) <= tol) {
    var perfecto = Math.abs(dx) <= tol * 0.35;
    var x = perfecto ? cx : P.x;
    this.pila.push({ tipo: P.tipo, x: x, yb: top, top: top - CASA_PIEZAS[P.tipo].h + (P.tipo === 'tejado' ? 0 : 0) });
    this.n++; this.shake = 0.15;
    Sound.drum();
    if (perfecto) { this.perfectos++; Sound.gem(); this.say('¡Perfecto!'); Particles.burst((x - 640) * this.zoom + 640, top * this.zoom + this.oy, '#ffd23f', 18); }
    else this.say('¡Bien colocada!');
    if (this.n >= this.orden.length) Particles.confetti(640, 300, 70);
    this.fase = 'espera'; this.esperaT = this.n >= this.orden.length ? 1.6 : 1.1; this.pieza = null;
  } else {
    /* se cae dando vueltas hacia el lado por el que se pasó */
    var lado = dx > 0 ? 1 : -1;
    this.caidas.push({ tipo: P.tipo, x: P.x, yb: P.yb, vx: lado * 160, vy: -120, rot: 0, vr: lado * 3 });
    this.vidas++; this.shake = 0.5; Sound.hit(); this.say('¡Se ha caído!');
    if (this.vidas >= this.maxVidas) { this.pieza = null; this.lose(); return; }
    this.fase = 'espera'; this.esperaT = 1.2; this.pieza = null;
  }
};
CasaArbolGame.prototype.world = function (c) {
  var t = this.t, cam = this.oy, z = this.zoom, i;
  cielo3D(c, '#5fb0ee', '#dff2ff', H, { x: 1080, y: 100 + cam * 0.2, r: 220 }, t);
  for (i = 0; i < 4; i++) nube3D(c, ((i * 420 + t * 10) % 1700) - 200, 90 + (i % 2) * 70 + cam * 0.3, 0.6 + (i % 2) * 0.2);
  montes3D(c, [
    { y: 520 + cam * 0.5, alto: 120, col1: '#a9d3b0', col2: '#8cc097', f: 0.005, v: 0 },
    { y: 600 + cam * 0.7, alto: 70, col1: '#86c66e', col2: '#68ad55', f: 0.009, v: 0 }], 0, '220,240,255');
  /* a partir de aquí, el mundo con la cámara (altura y zoom) */
  c.save(); c.translate(640, cam); c.scale(z, z); c.translate(-640, 0); cam = 0;
  /* jardín: césped y valla */
  var yS = CASA_SUELO;
  var g = c.createLinearGradient(0, yS - 60, 0, yS + 40); g.addColorStop(0, '#7cc75a'); g.addColorStop(1, '#4f9a37');
  c.fillStyle = g; c.fillRect(-1000, yS - 60, W + 2000, 1200);
  c.fillStyle = '#f1e3c6';
  for (i = -20; i < 46; i++) { rr(c, i * 50 + 6, yS - 110, 20, 60, 6); c.fill(); outline(c, 1.5); }
  rr(c, -1000, yS - 96, W + 2000, 10, 4); c.fill(); outline(c, 1.5);
  c.fillStyle = '#7cc75a'; c.fillRect(-1000, yS - 54, W + 2000, 60);
  drawArbolCasa(c, t, cam, 'copa');
  drawArbolCasa(c, t, cam, 'tronco');
  /* la casa que ya está hecha */
  for (i = 0; i < this.pila.length; i++) { var q = this.pila[i]; drawPiezaCasa(c, q.tipo, q.x, q.yb + cam, t); }
  /* polea en una rama y la cuerda */
  var py = this.polea() + cam;
  c.strokeStyle = '#6b4626'; c.lineWidth = 18; c.lineCap = 'round';
  c.beginPath(); c.moveTo(640, py - 40); c.quadraticCurveTo(700, py - 30, 760, py - 60); c.stroke();
  c.fillStyle = '#9aa5b1'; ellipse(c, 640, py - 12, 16, 16); c.fill(); outline(c, 2.5);
  c.fillStyle = '#5a6570'; ellipse(c, 640, py - 12, 5, 5); c.fill();
  var P = this.pieza;
  if (P) {
    var ph = CASA_PIEZAS[P.tipo].h, ytop = P.yb + cam - ph;
    if (this.fase === 'cuelga') {
      c.strokeStyle = '#c9a66b'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(640, py - 4); c.lineTo(P.x, ytop - 14); c.stroke();
      c.fillStyle = '#5a6570'; ellipse(c, P.x, ytop - 10, 7, 7); c.fill();
    }
    /* ayuda: sombra y guía de dónde caería */
    var cx = this.centro(), top = this.arriba() + cam, ok = Math.abs(P.x - cx) <= this.tol;
    if (this.L <= 1 && this.fase === 'cuelga') {
      c.strokeStyle = ok ? 'rgba(46,204,113,0.9)' : 'rgba(255,255,255,0.55)'; c.lineWidth = 3; c.setLineDash([8, 8]);
      c.beginPath(); c.moveTo(P.x, P.yb + cam); c.lineTo(P.x, top); c.stroke(); c.setLineDash([]);
    }
    drawPiezaCasa(c, P.tipo, P.x, P.yb + cam, t);
  }
  for (i = 0; i < this.caidas.length; i++) {
    var d = this.caidas[i];
    c.save(); c.translate(d.x, d.yb + cam - CASA_PIEZAS[d.tipo].h / 2); c.rotate(d.rot);
    drawPiezaCasa(c, d.tipo, 0, CASA_PIEZAS[d.tipo].h / 2, t); c.restore();
  }
  c.restore();
  /* quien construye, en una rama baja a la izquierda */
  c.strokeStyle = '#6b4626'; c.lineWidth = 22; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-20, 640); c.quadraticCurveTo(140, 612, 300, 640); c.stroke();
  drawCharacter(c, this.p.id, 150, 622, 0.62, { t: t, pose: this.fase === 'espera' && this.pila.length && this.msg !== '¡Se ha caído!' ? 'wave' : 'idle', noProp: true, noShadow: true });
  if (this.msgT > 0) text(c, this.msg, 640, 150, 48, '#fff', { title: true, stroke: '#3a1e08', strokeW: 8 });
};
/* Lo que falta por construir, a la derecha. */
CasaArbolGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play' && this.state !== 'intro') return;
  var n = this.orden.length, x = 1196, y0 = 120, h = Math.min(62, 470 / n);
  c.save(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 10;
  c.fillStyle = 'rgba(255,255,255,0.85)'; rr(c, x - 48, y0 - 10, 96, h * n + 20, 18); c.fill(); c.restore();
  for (var i = 0; i < n; i++) {
    var tipo = this.orden[n - 1 - i], k = n - 1 - i, y = y0 + i * h + h / 2, P = CASA_PIEZAS[tipo];
    var s = Math.min(70 / P.w, (h - 10) / P.h);
    c.save(); c.globalAlpha = k < this.n ? 1 : (k === this.n ? 0.9 : 0.35);
    c.translate(x, y + P.h * s / 2); c.scale(s, s); drawPiezaCasa(c, tipo, 0, 0, this.t); c.restore();
    if (k < this.n) { c.fillStyle = '#2ecc71'; ellipse(c, x + 36, y - h / 2 + 12, 9, 9); c.fill(); outline(c, 1.5); }
    if (k === this.n) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3; rr(c, x - 42, y - h / 2 + 2, 84, h - 4, 10); c.stroke(); }
  }
};

(function () {
  MINIJUEGOS.aviones = AvionGame;
  MINIJUEGOS.misterio = MisterioGame;
  MINIJUEGOS.casaarbol = CasaArbolGame;
})();
