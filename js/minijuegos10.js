'use strict';
/* Minijuegos de Ginebra y de casa:
   - La tirolina de los Bains des Pâquis: mantener pulsado para frenar y llegar suave a la plataforma.
   - La fondue de queso: meter el pan cuando haya hueco y sacarlo cuando tenga el queso justo.
   - Las mouettes del lago: mantener pulsado para que el barquito avance, esquivando veleros y cisnes.
   - Construye con Lego (enigma): elegir la pieza que va en cada paso, mirando las instrucciones. */

/* =====================================================================
   LA TIROLINA DE LOS BAINS DES PÂQUIS
   ===================================================================== */
var TI_LX = 3000;          /* largo del cable */
var TI_Y0 = 120;           /* altura del cable arriba de la torre */
var TI_LAGO = 700;         /* superficie del lago */
var TI_CUELGA = 150;       /* de la polea a los pies */
/* el cable cuelga: baja mucho al principio y al final casi no baja (al final sube un poquito) */
function tiY(x) { return TI_Y0 + 0.28 * x - 0.155 / TI_LX * x * x; }
function tiPend(x) { return 0.28 - 0.31 / TI_LX * x; }

function TirolinaGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.rondas = [2, 3, 3, 3][L];
  this.maxVidas = [5, 4, 3, 3][L];
  this.vSeguro = [300, 230, 200, 175][L];          /* velocidad máxima para llegar bien */
  this.vHuevo = [430, 360, 330, 300][L];           /* hay que pasar así de despacio para coger un huevo */
  this.freno = [650, 700, 720, 750][L];
  this.reset();
}
miniDefine(TirolinaGame, {
  titulo: 'La tirolina de los Bains des Pâquis',
  intro: ['¡Tírate por la tirolina sobre el lago!',
    'Mantén pulsado para frenar y suelta para ir más rápido. Pasa despacio junto a los globos para coger los huevos, y llega suave a la plataforma: si llegas muy rápido, ¡al agua! Si frenas demasiado, te quedas colgado y tendrás que llegar a pulso.'],
  falloT: '¡Demasiados chapuzones!', falloM: function () { return 'Frena antes de llegar a la plataforma.'; },
  finT: '¡Qué viaje!', finM: function (g) { return 'Has cogido ' + g.huevos + (g.huevos === 1 ? ' huevo' : ' huevos') + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
TirolinaGame.frases = ['¡Llegada perfecta!', '¡Al agua!', '¡Más despacio para cogerlo!', '¡Te has quedado colgado! Pulsa muy rápido para llegar a pulso.', '¡Frena, frena!', '¡Otra vez!'];
TirolinaGame.prototype.reset = function () {
  this.ronda = 0; this.vidas = 0; this.huevos = 0; this.msg = ''; this.msgT = 0; this.camX = -300; this.camY = TI_Y0 - 260;
  this.salpica = []; this.nueva();
};
TirolinaGame.prototype.nueva = function () {
  this.x = 0; this.v = 0; this.fase = 'listo'; this.aprieta = false; this.quieto = 0; this.avisado = false; this.caeY = 0; this.tF = 0;
  this.globos = [];
  var xs = shuffle([500, 900, 1300, 1700, 2100]).slice(0, 3).sort(function (a, b) { return a - b; });
  for (var i = 0; i < xs.length; i++) this.globos.push({ x: xs[i] + rand(-80, 80), cogido: false, fallado: false, col: pick(['#e74c3c', '#3498db', '#f1c40f', '#9b59b6', '#2ecc71']) });
};
TirolinaGame.prototype.start = function () { this.fase = 'baja'; Sound.swish(); };
TirolinaGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.6; Voz.decir([m]); };
TirolinaGame.prototype.gems = function () { return Math.max(1, Math.min(5, Math.round(this.huevos / (this.rondas * 3) * 5))); };
TirolinaGame.prototype.label = function () { return 'Viajes: ' + this.ronda + ' de ' + this.rondas + ' · Huevos: ' + this.huevos; };
TirolinaGame.prototype.frac = function () { return (this.ronda + clamp(this.x / TI_LX, 0, 1) * 0.95) / this.rondas; };
TirolinaGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
TirolinaGame.prototype.tap = function () {
  if (this.fase === 'pulso') { this.x = Math.min(TI_LX, this.x + 34); Sound.step(); return; }
  if (this.fase !== 'baja') return;
  if (this.aprieta) { this.aprieta = false; return; }      /* por si el mando no avisa al soltar */
  this.aprieta = true;
};
TirolinaGame.prototype.onRelease = function () { this.aprieta = false; };
TirolinaGame.prototype.step = function (dt) {
  var i;
  if (this.fase === 'baja') {
    var k = tiPend(this.x), a = 900 * k / Math.sqrt(1 + k * k) - 0.1 * this.v - 0.00015 * this.v * Math.abs(this.v);
    if (this.aprieta) {
      var f = this.freno * dt;
      if (Math.abs(this.v) <= f) this.v = 0; else this.v -= f * (this.v > 0 ? 1 : -1);
      if (this.v > 40 && Math.random() < dt * 30) Sound.tone(rand(1800, 2400), 0.03, 'sawtooth', 0.012);
    }
    this.v += a * dt; this.x += this.v * dt;
    if (this.x < 0) { this.x = 0; this.v = 0; }
    /* globos con huevos */
    for (i = 0; i < this.globos.length; i++) {
      var gl = this.globos[i];
      if (!gl.cogido && !gl.fallado && Math.abs(this.x - gl.x) < 30) {
        if (Math.abs(this.v) <= this.vHuevo) { gl.cogido = true; this.huevos++; Sound.gem(); Particles.burst(gl.x - this.camX, tiY(gl.x) + 100 - this.camY, '#ffd23f', 16); }
        else { gl.fallado = true; if (this.msgT <= 0) this.say('¡Más despacio para cogerlo!'); }
      }
    }
    if (!this.avisado && this.x > TI_LX - 700 && this.v > this.vSeguro * 1.6 && this.L <= 1) { this.avisado = true; this.say('¡Frena, frena!'); }
    /* parado antes de llegar: hay que ir a pulso */
    if (Math.abs(this.v) < 18 && this.x > TI_LX * 0.6 && this.x < TI_LX - 25 && !this.aprieta) {
      this.quieto += dt;
      if (this.quieto > 0.8 || tiPend(this.x) < 0 && this.v <= 0) { this.fase = 'pulso'; this.v = 0; this.say('¡Te has quedado colgado! Pulsa muy rápido para llegar a pulso.'); }
    } else this.quieto = 0;
    if (this.x >= TI_LX - 20) this.llegar(this.v);
  } else if (this.fase === 'pulso') {
    this.x = Math.max(TI_LX * 0.6, this.x - 8 * dt);
    if (this.x >= TI_LX - 20) this.llegar(0);
  } else if (this.fase === 'llegado' || this.fase === 'cae') {
    this.tF += dt;
    if (this.fase === 'cae') { this.caeY += (300 + this.tF * 900) * dt; this.x += this.vCae * dt; this.vCae *= 0.98; }
    if (this.tF > 2.2) {
      if (this.vidas >= this.maxVidas) { this.lose(); return; }
      if (this.ronda >= this.rondas) { this.win(); return; }
      this.nueva(); this.fase = 'baja'; this.say('¡Otra vez!');
    }
  }
  /* cámara */
  var ox = clamp(this.x - 420, -300, TI_LX - 700), oy = tiY(this.x) - 260;
  this.camX += (ox - this.camX) * Math.min(1, dt * 4); this.camY += (oy - this.camY) * Math.min(1, dt * 3);
  for (i = this.salpica.length - 1; i >= 0; i--) { var s = this.salpica[i]; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > TI_LAGO + 20) this.salpica.splice(i, 1); }
};
TirolinaGame.prototype.llegar = function (v) {
  this.x = Math.min(this.x, TI_LX - 20); this.tF = 0;
  if (v <= this.vSeguro) {
    this.ronda++; this.fase = 'llegado'; Sound.ok(); this.say('¡Llegada perfecta!');
    Particles.confetti(this.x - this.camX + 60, tiY(this.x) + 120 - this.camY, 30);
  } else {
    this.vidas++; this.fase = 'cae'; this.caeY = 0; this.vCae = v * 0.6; this.shake = 0.4; Sound.hit(); this.say('¡Al agua!');
    var self = this;
    setTimeout(function () {
      for (var i = 0; i < 24; i++) self.salpica.push({ x: self.x + 60 + rand(-30, 30), y: TI_LAGO, vx: rand(-160, 160), vy: rand(-520, -200) });
      Sound.swish();
    }, 280);
  }
};
TirolinaGame.prototype.world = function (c) {
  var t = this.t, cx = this.camX, cy = this.camY, i, yl = TI_LAGO - cy;
  cielo3D(c, '#5aaef0', '#e2f3ff', Math.max(80, yl), { x: 1040, y: 110 - cy * 0.1, r: 210 }, t);
  for (i = 0; i < 4; i++) nube3D(c, ((i * 430 - cx * 0.1 + t * 8) % 1700 + 1700) % 1700 - 200, 70 + (i % 2) * 60 - cy * 0.1, 0.6 + (i % 2) * 0.2);
  /* el Salève y la ciudad al otro lado del lago */
  var yh = yl - 40 - cy * 0.02;
  c.fillStyle = '#9fb3c8'; c.beginPath(); c.moveTo(-50, yh); c.lineTo(200 - cx * 0.05, yh - 150); c.lineTo(820 - cx * 0.05, yh - 170); c.lineTo(1100 - cx * 0.05, yh - 60); c.lineTo(1400, yh); c.closePath(); c.fill();
  c.fillStyle = '#7c8fa6';
  for (i = 0; i < 26; i++) { var bx = ((i * 64 - cx * 0.15) % 1700 + 1700) % 1700 - 200, bh = 20 + (i * 37) % 50; c.fillRect(bx, yh - bh, 52, bh + 4); }
  /* el Jet d'eau, a lo lejos */
  var jx = ((1500 - cx * 0.12) % 2600 + 2600) % 2600 - 400, jt = yh - 300;
  var gj = c.createLinearGradient(0, jt, 0, yh); gj.addColorStop(0, 'rgba(255,255,255,0.2)'); gj.addColorStop(1, 'rgba(255,255,255,0.95)');
  c.fillStyle = gj; c.beginPath(); c.moveTo(jx - 3, yh); c.lineTo(jx - 1, jt); c.quadraticCurveTo(jx + 14, jt - 10 + Math.sin(t * 3) * 3, jx + 30, jt + 36); c.lineTo(jx + 3, yh); c.closePath(); c.fill();
  /* lago */
  var gl = c.createLinearGradient(0, yl - 40, 0, H); gl.addColorStop(0, '#5fa8d8'); gl.addColorStop(1, '#1f5f8b');
  c.fillStyle = gl; c.fillRect(0, yl - 40, W, H - yl + 40);
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
  for (i = 0; i < 24; i++) { var wx = ((i * 113 - cx * 0.9 + Math.sin(t + i) * 10) % 1400 + 1400) % 1400 - 60, wy = yl - 20 + (i * 29) % 160; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 15, wy - 5, wx + 30, wy); c.stroke(); }
  /* torre de salida */
  var tx = -cx, ty = tiY(0) - cy;
  c.fillStyle = '#8a5a2b';
  c.fillRect(tx - 120, ty + 170, 150, 14);
  for (i = 0; i < 2; i++) c.fillRect(tx - 110 + i * 120, ty - 20, 14, yl - ty + 40);
  c.strokeStyle = '#6b4423'; c.lineWidth = 6; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(tx - 104, ty + 200 + i * 80); c.lineTo(tx + 16, ty + 250 + i * 80); c.stroke(); }
  c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(tx - 130, ty - 10); c.lineTo(tx - 45, ty - 60); c.lineTo(tx + 40, ty - 10); c.closePath(); c.fill(); outline(c, 2);
  /* plataforma de llegada en el muelle, con el faro */
  var ex = TI_LX - cx, ey = tiY(TI_LX) + TI_CUELGA + 10 - cy;
  c.fillStyle = '#9b6b3a'; c.fillRect(ex - 40, ey, 420, 18); outline(c, 2);
  for (i = 0; i < 5; i++) { c.fillStyle = '#6b4423'; c.fillRect(ex - 30 + i * 95, ey + 18, 14, yl - ey); }
  c.fillStyle = '#2ecc71'; c.fillRect(ex - 40, ey - 6, 120, 6);
  c.fillStyle = '#fff'; rr(c, ex + 240, ey - 220, 46, 220, 6); c.fill(); outline(c, 2);
  c.fillStyle = '#2e7d32'; rr(c, ex + 232, ey - 250, 62, 34, 8); c.fill(); outline(c, 2);
  c.fillStyle = '#ffe680'; ellipse(c, ex + 263, ey - 233, 10, 10); c.fill();
  c.fillStyle = '#7a5a3a'; c.fillRect(ex + 110, ey - 160, 10, 160);   /* poste del cable */
  /* cable */
  c.strokeStyle = '#4a4a4a'; c.lineWidth = 3; c.beginPath();
  var x0 = Math.max(0, cx - 50), x1 = Math.min(TI_LX, cx + W + 50);
  for (var xx = x0; xx <= x1; xx += 20) { if (xx === x0) c.moveTo(xx - cx, tiY(xx) - cy); else c.lineTo(xx - cx, tiY(xx) - cy); }
  c.stroke();
  /* globos con huevos */
  for (i = 0; i < this.globos.length; i++) {
    var g = this.globos[i];
    if (g.cogido) continue;
    var gx = g.x - cx, gy = tiY(g.x) + 110 - cy + Math.sin(t * 2 + i) * 5;
    if (gx < -60 || gx > W + 60) continue;
    c.strokeStyle = 'rgba(80,80,80,0.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(gx + 26, gy + 20); c.lineTo(gx + 30, yl); c.stroke();
    c.fillStyle = g.col; ellipse(c, gx + 26, gy - 30, 20, 24); c.fill(); outline(c, 1.5);
    var lento = this.fase === 'baja' && Math.abs(this.v) <= this.vHuevo;
    if (!g.fallado) { c.fillStyle = lento ? 'rgba(46,204,113,0.35)' : 'rgba(255,255,255,0.15)'; ellipse(c, gx, gy, 30, 30); c.fill(); }
    c.globalAlpha = g.fallado ? 0.4 : 1; drawGem(c, gx, gy, 22, '#2ee6c9'); c.globalAlpha = 1;
  }
  /* quien se tira */
  var rx = this.x - cx, ry = tiY(this.x) - cy;
  c.fillStyle = '#555'; rr(c, rx - 14, ry - 8, 28, 16, 4); c.fill(); outline(c, 1.5);
  c.strokeStyle = '#333'; c.lineWidth = 3; c.beginPath(); c.moveTo(rx, ry + 8); c.lineTo(rx, ry + 30); c.stroke();
  c.strokeStyle = '#333'; c.lineWidth = 5; c.beginPath(); c.moveTo(rx - 22, ry + 30); c.lineTo(rx + 22, ry + 30); c.stroke();
  c.save();
  var yp = ry + TI_CUELGA + this.caeY, inc = this.fase === 'baja' ? clamp(-this.v / 1600, -0.35, 0.15) : 0;
  if (this.fase === 'cae') { yp = Math.min(yp, yl + 40); }
  if (this.fase === 'cae') rx += 60;
  c.translate(rx, ry + 30); c.rotate(inc); c.translate(-rx, -(ry + 30));
  if (!(this.fase === 'cae' && this.caeY > yl - ry)) drawCharacter(c, this.p.id, rx, yp, 0.78, { t: t, pose: this.fase === 'llegado' ? 'wave' : 'up', noProp: true, noShadow: true });
  c.restore();
  if (this.aprieta && this.fase === 'baja' && Math.abs(this.v) > 30) { c.fillStyle = '#ffd23f'; for (i = 0; i < 3; i++) { ellipse(c, rx + rand(-10, 10), ry + rand(-8, 4), 2.5, 2.5); c.fill(); } }
  for (i = 0; i < this.salpica.length; i++) { var sp = this.salpica[i]; c.fillStyle = 'rgba(220,240,255,0.9)'; ellipse(c, sp.x - cx, sp.y - cy, 6, 6); c.fill(); }
  if (this.msgT > 0) { this.msgT -= 1 / 60; text(c, this.msg, 640, 160, this.msg.length > 30 ? 34 : 50, '#fff', { title: true, stroke: '#0b3d5c', strokeW: 8 }); }
};
/* Velocímetro a la derecha: zona verde = llegas bien. */
TirolinaGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play') return;
  var x = 1190, y0 = 140, h = 380, vmax = 800, v = clamp(Math.abs(this.v), 0, vmax);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, x - 26, y0 - 10, 52, h + 20, 16); c.fill();
  var hv = h * this.vSeguro / vmax;
  c.fillStyle = 'rgba(46,204,113,0.8)'; c.fillRect(x - 16, y0 + h - hv, 32, hv);
  c.fillStyle = 'rgba(231,76,60,0.6)'; c.fillRect(x - 16, y0, 32, h - hv);
  c.fillStyle = '#fff'; c.fillRect(x - 22, y0 + h - h * v / vmax - 3, 44, 6); outline(c, 1.5);
  text(c, 'VELOCIDAD', x, y0 + h + 24, 15, '#fff', { stroke: '#000', strokeW: 3 });
  if (this.fase === 'baja') text(c, this.aprieta ? 'FRENANDO' : '¡PULSA PARA FRENAR!', x - 40, y0 - 26, 16, this.aprieta ? '#ffd23f' : '#fff', { stroke: '#000', strokeW: 3 });
  if (this.fase === 'pulso') text(c, '¡PULSA RÁPIDO!', 640, 600, 40, '#ffd23f', { title: true, stroke: '#3a1e08', strokeW: 7 });
};

/* =====================================================================
   LA FONDUE DE QUESO
   ===================================================================== */
var FO_Y = 470;            /* superficie del queso */
var FO_POS = [470, 555, 640, 725, 810];
function drawTenedor(c, x0, y0, x1, y1, pan, queso, col) {
  c.lineCap = 'round';
  c.strokeStyle = col || '#2e86de'; c.lineWidth = 12; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (x1 - x0) * 0.35, y0 + (y1 - y0) * 0.35); c.stroke();
  c.strokeStyle = '#b8c2cc'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 + (x1 - x0) * 0.35, y0 + (y1 - y0) * 0.35); c.lineTo(x1, y1); c.stroke();
  if (pan) {
    var a = Math.atan2(y1 - y0, x1 - x0);
    c.save(); c.translate(x1, y1); c.rotate(a - Math.PI / 2);
    c.fillStyle = '#e8c27a'; rr(c, -17, -6, 34, 30, 6); c.fill(); outline(c, 2);
    c.fillStyle = '#c98f3a'; rr(c, -17, -6, 34, 9, 4); c.fill();
    if (queso > 0.02) {
      c.fillStyle = 'rgba(255,214,79,' + Math.min(1, 0.3 + queso) + ')'; rr(c, -19, 24 - 34 * Math.min(1, queso), 38, 34 * Math.min(1, queso) + 4, 8); c.fill();
      c.beginPath(); c.moveTo(-6, 26); c.quadraticCurveTo(-4, 26 + 14 * queso, -2, 26); c.fill();
    }
    c.restore();
  }
}
function FondueGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [4, 6, 5, 7][L];
  this.maxVidas = [5, 4, 4, 3][L];
  this.vMueve = [140, 240, 225, 290][L];
  this.nOtros = [1, 3, 3, 4][L];
  this.vQueso = [0.35, 0.58, 0.55, 0.7][L];
  this.banda = [[0.4, 0.95], [0.58, 0.84], [0.57, 0.86], [0.65, 0.83]][L];
  var ids = [], k; for (k in CHARS) if (k !== player.id) ids.push(k);
  this.ids = shuffle(ids);
  this.reset();
}
miniDefine(FondueGame, {
  titulo: 'La fondue de queso',
  intro: ['¡Fondue de queso con toda la familia!',
    'Tu tenedor va de un lado a otro: pulsa para meter el pan en el queso cuando no haya otro tenedor. Pulsa otra vez para sacarlo cuando tenga queso hasta la raya verde. Si chocas con otro tenedor o el pan se queda demasiado, ¡se cae al queso y pagas prenda!'],
  falloT: '¡Cuántas prendas!', falloM: function () { return 'Mete el pan donde no haya otro tenedor y sácalo a tiempo.'; },
  finT: '¡Qué rica la fondue!', finM: function (g) { return 'Te has comido ' + g.comidos + ' trozos de pan con queso y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
FondueGame.frases = ['¡Choque de tenedores!', '¡Se te ha caído el pan!', '¡Prenda: a cantar una canción!', '¡Qué rico!', '¡Le falta queso!'];
FondueGame.prototype.reset = function () {
  this.comidos = 0; this.vidas = 0; this.msg = ''; this.msgT = 0; this.fx = 640; this.dir = 1; this.fase = 'mueve';
  this.prof = 0; this.queso = 0; this.notas = []; this.burbujas = [];
  this.otros = [];
  for (var i = 0; i < this.nOtros; i++) this.otros.push({ id: this.ids[i], estado: 'fuera', tE: rand(0.3, 2.5), pos: 0, prof: 0, ang: i });
};
FondueGame.prototype.start = function () { this.fase = 'mueve'; };
FondueGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.6; Voz.decir([m]); };
FondueGame.prototype.gems = function () { return Math.min(5, Math.max(1, Math.round(this.comidos * 5 / this.target)) - (this.vidas >= 2 ? 1 : 0)); };
FondueGame.prototype.label = function () { return 'Pan con queso: ' + this.comidos + ' de ' + this.target; };
FondueGame.prototype.frac = function () { return this.comidos / this.target; };
FondueGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
FondueGame.prototype.ocupado = function (x, margen) {
  for (var i = 0; i < this.otros.length; i++) { var o = this.otros[i]; if (o.estado !== 'fuera' && o.prof > 0.15 && Math.abs(FO_POS[o.pos] - x) < margen) return o; }
  return null;
};
FondueGame.prototype.tap = function () {
  if (this.fase === 'mueve') {
    if (this.ocupado(this.fx, 58)) { this.prenda('¡Choque de tenedores!'); return; }
    this.fase = 'baja'; this.queso = 0; Sound.swish();
  } else if (this.fase === 'dentro') {
    this.fase = 'sube';
    if (this.queso < this.banda[0]) { this.say('¡Le falta queso!'); Sound.bad(); this.vale = false; }
    else { this.vale = true; }
  }
};
FondueGame.prototype.prenda = function (m) {
  this.vidas++; this.shake = 0.35; Sound.hit(); this.fase = 'prenda'; this.tP = 0; this.queso = 0;
  this.say(m);
  var self = this;
  setTimeout(function () { if (self.state === 'play' && self.vidas < self.maxVidas) self.say('¡Prenda: a cantar una canción!'); }, 1300);
  for (var i = 0; i < 6; i++) this.notas.push({ x: 200 + rand(-30, 30), y: 520, vy: rand(-90, -50), f: rand(0, 6), v: 0 });
};
FondueGame.prototype.anim = function (dt) {
  this.msgT -= dt;
  for (var i = this.notas.length - 1; i >= 0; i--) { var n = this.notas[i]; n.y += n.vy * dt; n.f += dt * 4; n.v += dt; if (n.v > 2.6) this.notas.splice(i, 1); }
  if (Math.random() < dt * 4) this.burbujas.push({ x: 640 + rand(-200, 200), r: 0, v: rand(8, 16) });
  for (var j = this.burbujas.length - 1; j >= 0; j--) { var b = this.burbujas[j]; b.r += b.v * dt; if (b.r > 12) this.burbujas.splice(j, 1); }
};
FondueGame.prototype.step = function (dt) {
  var i, o;
  /* los tenedores de la familia: entran, se quedan un rato y salen */
  for (i = 0; i < this.otros.length; i++) {
    o = this.otros[i]; o.tE -= dt;
    if (o.estado === 'fuera' && o.tE <= 0) {
      var libres = [];
      for (var p = 0; p < FO_POS.length; p++) {
        var usado = false;
        for (var q = 0; q < this.otros.length; q++) if (q !== i && this.otros[q].estado !== 'fuera' && this.otros[q].pos === p) usado = true;
        if ((this.fase === 'dentro' || this.fase === 'baja') && Math.abs(FO_POS[p] - this.fx) < 80) usado = true;
        if (!usado) libres.push(p);
      }
      if (libres.length) { o.pos = pick(libres); o.estado = 'entra'; } else o.tE = 0.5;
    } else if (o.estado === 'entra') { o.prof = Math.min(1, o.prof + dt * 2.2); if (o.prof >= 1) { o.estado = 'dentro'; o.tE = rand(1.4, 3.2) - this.L * 0.2; } }
    else if (o.estado === 'dentro' && o.tE <= 0) o.estado = 'sale';
    else if (o.estado === 'sale') { o.prof = Math.max(0, o.prof - dt * 2.2); if (o.prof <= 0) { o.estado = 'fuera'; o.tE = rand(0.6, 2.4) - this.L * 0.25; } }
  }
  if (this.fase === 'mueve') {
    this.fx += this.dir * this.vMueve * dt;
    if (this.fx > 830) { this.fx = 830; this.dir = -1; } else if (this.fx < 450) { this.fx = 450; this.dir = 1; }
    this.prof = Math.max(0, this.prof - dt * 3);
  } else if (this.fase === 'baja') {
    this.prof = Math.min(1, this.prof + dt * 4);
    if (this.prof >= 1) { this.fase = 'dentro'; Sound.tone(220, 0.15, 'sine', 0.05); }
  } else if (this.fase === 'dentro') {
    var antes = this.queso;
    this.queso += this.vQueso * dt;
    if (antes < this.banda[1] && this.queso >= this.banda[1] && this.L === 0) Sound.click();
    if (this.queso >= 1) this.prenda('¡Se te ha caído el pan!');
    else if (this.ocupado(this.fx, 40)) this.prenda('¡Choque de tenedores!');
  } else if (this.fase === 'sube') {
    this.prof = Math.max(0, this.prof - dt * 3);
    if (this.prof <= 0) {
      if (this.vale) {
        if (this.queso > this.banda[1]) { this.prenda('¡Se te ha caído el pan!'); return; }
        this.comidos++; Sound.gem(); this.say('¡Qué rico!'); Particles.burst(this.fx, 300, '#ffd23f', 16);
        if (this.comidos >= this.target) { this.fase = 'fin'; var s = this; setTimeout(function () { if (s.state === 'play') s.win(); }, 700); return; }
      }
      this.queso = 0; this.fase = 'mueve';
    }
  } else if (this.fase === 'prenda') {
    this.tP += dt; this.prof = Math.max(0, this.prof - dt * 3);
    if (this.tP > 2.4) { if (this.vidas >= this.maxVidas) { this.lose(); return; } this.fase = 'mueve'; }
  }
};
FondueGame.prototype.world = function (c) {
  var t = this.t, i;
  /* chalet de madera con ventana a las montañas */
  var gw = c.createLinearGradient(0, 0, 0, 400); gw.addColorStop(0, '#8a5a32'); gw.addColorStop(1, '#6e4524');
  c.fillStyle = gw; c.fillRect(0, 0, W, 420);
  c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 3; for (i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 30 + i * 46); c.lineTo(W, 30 + i * 46); c.stroke(); }
  c.fillStyle = '#cfe8ff'; rr(c, 960, 60, 260, 190, 10); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(960, 230); c.lineTo(1030, 130); c.lineTo(1080, 180); c.lineTo(1140, 100); c.lineTo(1220, 220); c.lineTo(1220, 250); c.lineTo(960, 250); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.8)'; for (i = 0; i < 14; i++) { ellipse(c, 965 + ((i * 47 + t * 20) % 250), 65 + ((i * 61 + t * 40) % 180), 2.5, 2.5); c.fill(); }
  c.strokeStyle = '#4a2c14'; c.lineWidth = 10; rr(c, 960, 60, 260, 190, 10); c.stroke(); c.beginPath(); c.moveTo(1090, 60); c.lineTo(1090, 250); c.moveTo(960, 155); c.lineTo(1220, 155); c.stroke();
  /* reloj de cuco */
  c.fillStyle = '#5a3418'; c.beginPath(); c.moveTo(80, 130); c.lineTo(150, 80); c.lineTo(220, 130); c.lineTo(210, 250); c.lineTo(90, 250); c.closePath(); c.fill(); outline(c, 2);
  c.fillStyle = '#f5e6c8'; ellipse(c, 150, 180, 38, 38); c.fill(); outline(c, 2);
  c.strokeStyle = '#3a1e08'; c.lineWidth = 3; c.beginPath(); c.moveTo(150, 180); c.lineTo(150 + Math.cos(t) * 26, 180 + Math.sin(t) * 26); c.moveTo(150, 180); c.lineTo(150, 158); c.stroke();
  /* mesa con mantel de cuadros */
  c.fillStyle = '#fff'; c.fillRect(0, 420, W, 300);
  c.fillStyle = 'rgba(214,48,49,0.85)';
  for (var mx = 0; mx < W; mx += 60) c.fillRect(mx, 420, 30, 300);
  for (var my = 420; my < H; my += 60) c.fillRect(0, my, W, 30);
  /* la familia, al otro lado de la mesa */
  var sitios = [[300, 140], [460, 105], [820, 105], [980, 140]];
  for (i = 0; i < this.otros.length; i++) drawPortrait(c, this.otros[i].id, sitios[i][0], sitios[i][1] + 230, 46, t);
  /* hornillo y caquelon */
  c.fillStyle = '#2f3237'; rr(c, 500, 600, 280, 40, 10); c.fill();
  var fl = 0.8 + 0.2 * Math.sin(t * 13);
  c.fillStyle = 'rgba(52,152,219,' + fl + ')'; for (i = 0; i < 5; i++) { ellipse(c, 560 + i * 40, 596, 8, 14 * fl); c.fill(); }
  c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(410, FO_Y); c.quadraticCurveTo(420, 600, 640, 600); c.quadraticCurveTo(860, 600, 870, FO_Y); c.closePath(); c.fill(); outline(c, 3);
  c.fillStyle = '#a93226'; rr(c, 380, FO_Y - 8, 70, 18, 8); c.fill(); outline(c, 2);
  c.fillStyle = '#fff'; for (i = 0; i < 6; i++) { ellipse(c, 470 + i * 64, 540 + Math.sin(i) * 6, 12, 6); c.fill(); }
  /* queso */
  var gq = c.createRadialGradient(620, FO_Y - 10, 20, 640, FO_Y, 240); gq.addColorStop(0, '#ffe58a'); gq.addColorStop(1, '#f2b632');
  c.fillStyle = gq; ellipse(c, 640, FO_Y, 230, 34); c.fill(); outline(c, 2.5);
  for (i = 0; i < this.burbujas.length; i++) { var b = this.burbujas[i]; c.strokeStyle = 'rgba(200,140,20,0.7)'; c.lineWidth = 2; ellipse(c, b.x, FO_Y + Math.sin(b.x) * 10, b.r, b.r * 0.4); c.stroke(); }
  /* tenedores de la familia: por delante del queso, para que se vean bien */
  for (i = 0; i < this.otros.length; i++) {
    var o = this.otros[i]; if (o.prof <= 0) continue;
    var sx = sitios[i][0], sy = sitios[i][1] + 262, px = FO_POS[o.pos], py = FO_Y - 6;
    var kk = 0.45 + 0.55 * o.prof, tx = sx + (px - sx) * kk, ty = sy + (py - sy) * kk;
    drawTenedor(c, sx, sy, tx, ty, true, o.estado === 'sale' || o.estado === 'dentro' ? 0.8 : 0, CHARS[o.id] && CHARS[o.id].color);
    /* el pan, metido en el queso */
    if (o.prof > 0.85) { c.fillStyle = '#f7c948'; ellipse(c, px, FO_Y + 8, 26, 9); c.fill(); }
  }
  /* zona libre / ocupada bajo mi tenedor */
  if (this.fase === 'mueve' && this.L === 0) {
    var oc = this.ocupado(this.fx, 58);
    c.fillStyle = oc ? 'rgba(231,76,60,0.35)' : 'rgba(46,204,113,0.35)'; ellipse(c, this.fx, FO_Y, 40, 12); c.fill();
  }
  /* mi tenedor, desde abajo */
  var mx0 = 640 + (this.fx - 640) * 0.3, my0 = 760, tipY = 330 + (FO_Y + 10 - 330) * this.prof;
  var conPan = this.fase !== 'prenda';
  drawTenedor(c, mx0, my0, this.fx, tipY, conPan, this.queso, CHARS[this.p.id] && CHARS[this.p.id].color);
  if (this.fase === 'prenda' && this.tP < 0.6) { c.fillStyle = '#e8c27a'; ellipse(c, this.fx, FO_Y + this.tP * 20, 14, 10); c.fill(); }
  /* quien juega, en primer plano */
  drawPortrait(c, this.p.id, 200, 600, 62, t);
  for (i = 0; i < this.notas.length; i++) { var n = this.notas[i]; c.globalAlpha = Math.max(0, 1 - n.v / 2.6); text(c, i % 2 ? '♪' : '♫', n.x + Math.sin(n.f) * 16, n.y, 40, '#ffd23f', { stroke: '#3a1e08', strokeW: 4 }); c.globalAlpha = 1; }
  if (this.msgT > 0) text(c, this.msg, 640, 200, this.msg.length > 26 ? 38 : 50, '#fff', { title: true, stroke: '#3a1e08', strokeW: 8 });
};
/* Medidor de queso, a la derecha, con la raya verde. */
FondueGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play') return;
  var x = 1190, y0 = 300, h = 300;
  c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, x - 28, y0 - 12, 56, h + 24, 16); c.fill();
  c.fillStyle = 'rgba(46,204,113,0.85)'; c.fillRect(x - 18, y0 + h - h * this.banda[1], 36, h * (this.banda[1] - this.banda[0]));
  c.fillStyle = 'rgba(231,76,60,0.7)'; c.fillRect(x - 18, y0, 36, h * (1 - this.banda[1]));
  c.fillStyle = '#ffd34f'; c.fillRect(x - 12, y0 + h - h * Math.min(1, this.queso), 24, h * Math.min(1, this.queso));
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(x - 18, y0, 36, h);
  text(c, 'QUESO', x, y0 + h + 30, 16, '#fff', { stroke: '#000', strokeW: 3 });
};

/* =====================================================================
   LAS MOUETTES DEL LAGO (barquitos amarillos de Ginebra), vistos desde arriba
   ===================================================================== */
var MO_ARR = 118, MO_ABA = 602;     /* muelles de arriba y de abajo */
var MO_CARRIL = [180, 265, 350, 435, 520];
function drawMouette(c, x, y, dir, t) {
  c.save(); c.translate(x, y); if (dir > 0) c.rotate(Math.PI); c.scale(0.82, 0.82);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.moveTo(-20, 50); c.lineTo(-34, 90); c.lineTo(34, 90); c.lineTo(20, 50); c.closePath(); c.fill();
  c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, -58); c.quadraticCurveTo(30, -30, 28, 30); c.lineTo(24, 52); c.lineTo(-24, 52); c.lineTo(-28, 30); c.quadraticCurveTo(-30, -30, 0, -58); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#fff'; rr(c, -18, -24, 36, 58, 8); c.fill(); outline(c, 2);
  c.fillStyle = '#2e86de'; for (var i = 0; i < 3; i++) { ellipse(c, -8, -12 + i * 18, 4, 4); c.fill(); ellipse(c, 8, -12 + i * 18, 4, 4); c.fill(); }
  c.fillStyle = '#c0392b'; ellipse(c, 0, -44, 4, 4); c.fill();
  c.restore();
}
function drawVelero(c, x, y, dir, t) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(-70, -10); c.lineTo(-110, 0); c.lineTo(-70, 10); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(70, 0); c.quadraticCurveTo(30, -26, -70, -20); c.lineTo(-70, 20); c.quadraticCurveTo(30, 26, 70, 0); c.closePath(); c.fill(); outline(c, 2);
  c.fillStyle = '#8b5a2b'; c.fillRect(-55, -14, 40, 28);
  c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 0); c.lineTo(-60, 4 + Math.sin(t * 2) * 6); c.stroke();
  c.fillStyle = 'rgba(240,240,240,0.9)'; c.beginPath(); c.moveTo(10, 0); c.lineTo(-60, 4 + Math.sin(t * 2) * 6); c.lineTo(-30, 30); c.closePath(); c.fill(); outline(c, 1.5);
  c.restore();
}
function drawCisne(c, x, y, dir, t) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2; c.beginPath(); c.arc(-10, 0, 30 + (t * 20) % 12, 2.2, 4.1); c.stroke();
  c.fillStyle = '#fff'; ellipse(c, -6, 0, 28, 18); c.fill(); outline(c, 2);
  c.beginPath(); c.moveTo(14, -4); c.quadraticCurveTo(28, -14, 26, 0); c.lineTo(20, 4); c.closePath(); c.fill(); outline(c, 1.5);
  c.fillStyle = '#ff7f11'; c.beginPath(); c.moveTo(26, -2); c.lineTo(36, 0); c.lineTo(26, 3); c.closePath(); c.fill();
  c.fillStyle = '#111'; ellipse(c, 24, -4, 2, 2); c.fill();
  c.restore();
}
function drawPedalo(c, x, y, dir, t) {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = '#3498db'; rr(c, -40, -26, 80, 52, 18); c.fill(); outline(c, 2);
  c.fillStyle = '#fff'; rr(c, -20, -16, 40, 32, 8); c.fill(); outline(c, 1.5);
  c.fillStyle = '#e74c3c'; ellipse(c, -6, 0, 8, 8); c.fill(); ellipse(c, 10, 0, 8, 8); c.fill();
  c.restore();
}
var MO_COSAS = { velero: { w: 150, h: 40, d: drawVelero }, cisne: { w: 64, h: 36, d: drawCisne }, pedalo: { w: 84, h: 54, d: drawPedalo } };

function MouettesGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.target = [2, 3, 3, 4][L];
  this.maxVidas = [5, 4, 4, 3][L];
  this.vCarril = [55, 85, 90, 125][L];
  this.hueco = [360, 300, 320, 260][L];
  this.vMax = [150, 165, 175, 190][L];
  this.carriles = [3, 4, 4, 5][L];
  this.reset();
}
miniDefine(MouettesGame, {
  titulo: 'Las mouettes del lago',
  intro: ['¡Lleva la mouette, el barquito amarillo, de una orilla del lago a la otra!',
    'Mantén pulsado para que avance; si sueltas, el barco sigue un poco y se va parando poco a poco. ¡Cuidado con los veleros, los cisnes y los patines de pedales!'],
  falloT: '¡Demasiados golpes!', falloM: function () { return 'Espera a que haya hueco y acuérdate de que el barco tarda en pararse.'; },
  finT: '¡Capitán de las mouettes!', finM: function (g) { return 'Has hecho ' + g.viajes + (g.viajes === 1 ? ' viaje' : ' viajes') + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
MouettesGame.frases = ['¡Pasajeros al muelle!', '¡Cuidado!', '¡Ahora, a la otra orilla!'];
MouettesGame.prototype.reset = function () {
  this.viajes = 0; this.vidas = 0; this.msg = ''; this.msgT = 0; this.dir = -1; this.y = MO_ABA; this.v = 0; this.x = 640;
  this.aprieta = false; this.inv = 0; this.fase = 'navega'; this.tP = 0;
  /* carriles: los que hay, con su sentido y velocidad */
  var usados = shuffle([0, 1, 2, 3, 4]).slice(0, this.carriles).sort();
  this.lanes = [];
  for (var i = 0; i < 5; i++) {
    var on = usados.indexOf(i) >= 0, sent = i % 2 ? 1 : -1, v = this.vCarril * rand(0.8, 1.25);
    var lane = { y: MO_CARRIL[i], on: on, s: sent, v: v, cosas: [] };
    if (on) { var x = rand(-200, 100); while (x < W + 200) { lane.cosas.push(this.cosa(x, i)); x += this.hueco * rand(0.8, 1.6) + 150; } }
    this.lanes.push(lane);
  }
};
MouettesGame.prototype.cosa = function (x, i) {
  var tipo = i === 0 || i === 4 ? pick(['cisne', 'pedalo', 'cisne']) : pick(['velero', 'velero', 'pedalo', 'cisne']);
  return { tipo: tipo, x: x };
};
MouettesGame.prototype.start = function () {};
MouettesGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.5; Voz.decir([m]); };
MouettesGame.prototype.gems = function () { return Math.min(5, this.viajes + (this.vidas === 0 ? 1 : 0)); };
MouettesGame.prototype.label = function () { return 'Viajes: ' + this.viajes + ' de ' + this.target; };
MouettesGame.prototype.frac = function () { var p = this.dir < 0 ? (MO_ABA - this.y) / (MO_ABA - MO_ARR) : (this.y - MO_ARR) / (MO_ABA - MO_ARR); return (this.viajes + clamp(p, 0, 1) * 0.95) / this.target; };
MouettesGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
MouettesGame.prototype.tap = function () { if (this.fase !== 'navega') return; this.aprieta = !this.aprieta; };
MouettesGame.prototype.onRelease = function () { this.aprieta = false; };
MouettesGame.prototype.step = function (dt) {
  var i, j;
  for (i = 0; i < this.lanes.length; i++) {
    var ln = this.lanes[i]; if (!ln.on) continue;
    for (j = 0; j < ln.cosas.length; j++) ln.cosas[j].x += ln.s * ln.v * dt * (ln.cosas[j].tipo === 'cisne' ? 0.7 : 1);
    /* lo que sale por un lado vuelve a entrar por el otro, dejando hueco */
    for (j = 0; j < ln.cosas.length; j++) {
      var q = ln.cosas[j];
      if (ln.s > 0 && q.x > W + 200) { var mn = 1e9; for (var a = 0; a < ln.cosas.length; a++) mn = Math.min(mn, ln.cosas[a].x); q.x = Math.min(-200, mn - this.hueco * rand(0.8, 1.6) - 150); q.tipo = this.cosa(0, i).tipo; }
      if (ln.s < 0 && q.x < -200) { var mx = -1e9; for (var b = 0; b < ln.cosas.length; b++) mx = Math.max(mx, ln.cosas[b].x); q.x = Math.max(W + 200, mx + this.hueco * rand(0.8, 1.6) + 150); q.tipo = this.cosa(0, i).tipo; }
    }
  }
  this.inv = Math.max(0, this.inv - dt);
  if (this.fase === 'navega') {
    if (this.aprieta) this.v = Math.min(this.vMax, this.v + 200 * dt);
    else this.v = Math.max(0, this.v - 150 * dt);   /* sin motor, se va parando */
    this.y += this.dir * this.v * dt;
    /* choques */
    if (this.inv <= 0) {
      for (i = 0; i < this.lanes.length; i++) {
        var l2 = this.lanes[i]; if (!l2.on || Math.abs(l2.y - this.y) > 70) continue;
        for (j = 0; j < l2.cosas.length; j++) {
          var k = l2.cosas[j], C = MO_COSAS[k.tipo];
          if (Math.abs(k.x - this.x) < C.w / 2 + 14 && Math.abs(l2.y - this.y) < C.h / 2 + 34) { this.choque(); break; }
        }
        if (this.fase !== 'navega') break;
      }
    }
    if ((this.dir < 0 && this.y <= MO_ARR) || (this.dir > 0 && this.y >= MO_ABA)) {
      this.y = this.dir < 0 ? MO_ARR : MO_ABA; this.v = 0; this.aprieta = false;
      this.viajes++; this.fase = 'muelle'; this.tP = 0; Sound.ok(); this.say('¡Pasajeros al muelle!');
      Particles.burst(this.x, this.y + this.dir * 40, '#ffd23f', 18);
    }
  } else if (this.fase === 'golpe') {
    this.tP += dt; this.y -= this.dir * 90 * dt * Math.max(0, 1 - this.tP * 2);
    if (this.tP > 0.9) { if (this.vidas >= this.maxVidas) { this.lose(); return; } this.fase = 'navega'; this.inv = 1.2; }
  } else if (this.fase === 'muelle') {
    this.tP += dt;
    if (this.tP > 1.6) {
      if (this.viajes >= this.target) { this.win(); return; }
      this.dir = -this.dir; this.fase = 'navega'; this.x = pick([520, 640, 760]); this.say('¡Ahora, a la otra orilla!');
    }
  }
};
MouettesGame.prototype.choque = function () {
  this.vidas++; this.v = 0; this.aprieta = false; this.fase = 'golpe'; this.tP = 0; this.shake = 0.4; Sound.hit(); this.say('¡Cuidado!');
};
MouettesGame.prototype.world = function (c) {
  var t = this.t, i, j;
  var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f86c4'); g.addColorStop(1, '#3fa0d8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 2;
  for (i = 0; i < 40; i++) { var wx = (i * 151 + t * 14) % 1400 - 60, wy = 90 + (i * 83) % 540; c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 12, wy - 5, wx + 24, wy); c.stroke(); }
  /* el Jet d'eau visto desde arriba */
  c.fillStyle = 'rgba(255,255,255,0.55)'; ellipse(c, 1180, 330, 46 + Math.sin(t * 4) * 4, 46); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(c, 1180, 330, 16, 16); c.fill();
  text(c, 'Jet d\'eau', 1180, 395, 15, '#fff', { stroke: '#1f5f8b', strokeW: 3 });
  /* orillas */
  for (var o = 0; o < 2; o++) {
    var y0 = o ? MO_ABA + 60 : 0, y1 = o ? H : MO_ARR - 60;
    c.fillStyle = '#b9a98a'; c.fillRect(0, y0, W, y1 - y0);
    c.fillStyle = '#7fb069'; c.fillRect(0, o ? y0 + 24 : y0, W, y1 - y0 - 24);
    for (i = 0; i < 9; i++) { c.fillStyle = '#4f8a3c'; ellipse(c, 60 + i * 150, o ? y0 + 50 : y1 - 30, 26, 22); c.fill(); }
    /* muelle */
    c.fillStyle = '#9b6b3a'; c.fillRect(440, o ? MO_ABA + 50 : 0, 400, o ? 20 : MO_ARR - 50);
    c.fillStyle = '#6b4423'; for (i = 0; i < 5; i++) c.fillRect(450 + i * 92, o ? MO_ABA + 50 : MO_ARR - 70, 10, 20);
  }
  text(c, 'Eaux-Vives', 1130, 86, 20, '#fff', { stroke: '#2d5a1e', strokeW: 4 });
  text(c, 'Pâquis', 1130, H - 24, 20, '#fff', { stroke: '#2d5a1e', strokeW: 4 });
  /* gente esperando en el muelle de destino */
  var yd = this.dir < 0 ? 26 : H - 40;
  for (i = 0; i < 4; i++) { c.fillStyle = ['#e74c3c', '#3498db', '#f1c40f', '#9b59b6'][i]; ellipse(c, 520 + i * 60, yd, 12, 12); c.fill(); c.fillStyle = '#f5cba7'; ellipse(c, 520 + i * 60, yd - 4, 6, 6); c.fill(); }
  /* carriles */
  for (i = 0; i < this.lanes.length; i++) {
    var ln = this.lanes[i]; if (!ln.on) continue;
    for (j = 0; j < ln.cosas.length; j++) { var q = ln.cosas[j]; MO_COSAS[q.tipo].d(c, q.x, ln.y, ln.s, t + j); }
  }
  if (!(this.inv > 0 && Math.floor(t * 10) % 2)) drawMouette(c, this.x, this.y, this.dir, t);
  if (this.aprieta && this.fase === 'navega') { c.fillStyle = 'rgba(255,255,255,0.7)'; for (i = 0; i < 3; i++) { ellipse(c, this.x + rand(-14, 14), this.y - this.dir * 50 + rand(-6, 6), 5, 5); c.fill(); } }
  if (this.msgT > 0) { this.msgT -= 1 / 60; text(c, this.msg, 640, 360, 50, '#fff', { title: true, stroke: '#0b3d5c', strokeW: 8 }); }
  if (this.state === 'play' && this.fase === 'navega' && this.v < 5 && !this.aprieta && this.viajes === 0 && Math.abs(this.y - MO_ABA) < 5) text(c, '¡Mantén pulsado para avanzar!', 640, 650, 30, '#fff', { title: true, stroke: '#0b3d5c', strokeW: 6 });
};

/* =====================================================================
   CONSTRUYE CON LEGO (enigma): elegir la pieza que va en cada paso
   ===================================================================== */
var LE_COLS = { rojo: '#e3242b', azul: '#1e63c4', amarillo: '#f5c400', verde: '#2e9e44', blanco: '#f4f4f4', naranja: '#ff7f11' };
var LE_NOM = { rojo: 'roja', azul: 'azul', amarillo: 'amarilla', verde: 'verde', blanco: 'blanca', naranja: 'naranja' };
var LE_ANCHO = 8;          /* tetones de la base */
function drawLadrillo(c, x, y, w, col, u, alfa) {
  /* x, y: esquina de abajo a la izquierda; w: tetones; u: tamaño de un tetón */
  var h = u * 0.9;
  c.save(); if (alfa !== undefined) c.globalAlpha = alfa;
  c.fillStyle = LE_COLS[col]; rr(c, x, y - h, w * u, h, u * 0.12); c.fill(); outline(c, Math.max(1, u * 0.05));
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x + 2, y - h + 2, w * u - 4, h * 0.25);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 2, y - h * 0.25, w * u - 4, h * 0.22);
  for (var i = 0; i < w; i++) { c.fillStyle = LE_COLS[col]; rr(c, x + i * u + u * 0.2, y - h - u * 0.22, u * 0.6, u * 0.26, u * 0.06); c.fill(); outline(c, Math.max(1, u * 0.04)); }
  c.restore();
}
function LegoGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nPiezas = [3, 5, 5, 8][L];
  this.target = 2;                              /* modelos que hay que construir */
  this.nOp = [3, 4, 4, 5][L];
  this.memoria = L >= 2;                        /* las instrucciones se cierran al poco */
  this.verSeg = [0, 0, 10, 8][L];
  this.sel = new Selector();
  this.reset();
}
miniDefine(LegoGame, {
  titulo: 'Construye con Lego',
  intro: ['¡Vamos a construir con piezas de Lego!',
    'Mira las instrucciones y elige la pieza que va en el sitio que parpadea: fíjate en el color y en lo larga que es. Muévete con las flechas y pulsa OK, o toca la pieza.'],
  falloT: '¡Esa pieza no era!', falloM: function (g) { return g.why || 'Mira bien el color y el tamaño.'; },
  finT: '¡Gran constructor!', finM: function (g) { return 'Has construido ' + g.ok + (g.ok === 1 ? ' modelo' : ' modelos') + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
enigmaMix(LegoGame);
LegoGame.frases = ['¡Ahora, de memoria!', '¡Mira bien las instrucciones!', '¡Modelo terminado!'];
LegoGame.prototype.reset = function () {
  this.ok = 0; this.puestas = 0; this.fase = 'espera'; this.msg = ''; this.espera = 0; this.luego = null; this.sel.on = false;
  this.modelo = []; this.paso = 0; this.ops = []; this.vuela = null;
};
LegoGame.prototype.gems = function () { return Math.min(5, Math.max(this.ok > 0 ? 1 : 0, Math.round(this.puestas * 5 / (this.nPiezas * this.target)))); };
LegoGame.prototype.label = function () { return 'Modelos: ' + this.ok + ' de ' + this.target + ' · Pieza ' + Math.min(this.paso + 1, this.nPiezas) + ' de ' + this.nPiezas; };
LegoGame.prototype.frac = function () { return (this.ok + this.paso / this.nPiezas) / this.target; };
LegoGame.prototype.start = function () { this.ronda(); };
LegoGame.prototype.ronda = function () {
  /* un modelo nuevo: se van dejando caer piezas sobre la base */
  var alto = [], i, cols = Object.keys(LE_COLS);
  for (i = 0; i < LE_ANCHO; i++) alto.push(0);
  this.modelo = [];
  var antes = null;
  for (var n = 0; n < this.nPiezas; n++) {
    var w = pick([2, 2, 3, 4]), x = randInt(0, LE_ANCHO - w), base = 0;
    if (n > 0 && Math.random() < 0.7) { var ult = this.modelo[n - 1]; x = clamp(ult.x + randInt(-w + 1, ult.w - 1), 0, LE_ANCHO - w); }
    for (i = x; i < x + w; i++) base = Math.max(base, alto[i]);
    if (base >= 5) { x = randInt(0, LE_ANCHO - w); base = 0; for (i = x; i < x + w; i++) base = Math.max(base, alto[i]); }
    var col = pick(cols); if (antes && col === antes) col = pick(cols);
    for (i = x; i < x + w; i++) alto[i] = base + 1;
    this.modelo.push({ x: x, y: base, w: w, col: col }); antes = col;
  }
  this.paso = 0; this.verT = this.verSeg;
  this.abierto = true;
  if (this.memoria) { enigmaDecir(this, '¡Mira bien las instrucciones!'); this.fase = 'mirar'; }
  else this.pedir();
};
LegoGame.prototype.anim2 = function (dt) {
  if (this.state !== 'play') return;
  if (this.fase === 'mirar') {
    this.verT -= dt;
    if (this.verT <= 0) { this.abierto = false; enigmaDecir(this, '¡Ahora, de memoria!'); this.pedir(); }
  }
  if (this.vuela) { this.vuela.k = Math.min(1, this.vuela.k + dt * 2.5); if (this.vuela.k >= 1) this.vuela = null; }
};
LegoGame.prototype.pedir = function () {
  var P = this.modelo[this.paso], cols = Object.keys(LE_COLS), ops = [{ w: P.w, col: P.col }], tries = 0;
  while (ops.length < this.nOp && tries < 200) {
    tries++;
    var o;
    if (this.L === 0) o = { w: pick([2, 3, 4]), col: pick(cols) };
    else if (Math.random() < 0.5) o = { w: P.w, col: pick(cols) };       /* mismo tamaño, otro color */
    else o = { w: pick([2, 3, 4]), col: Math.random() < 0.6 ? P.col : pick(cols) };   /* mismo color, otro tamaño */
    var rep = false; for (var k = 0; k < ops.length; k++) if (ops[k].w === o.w && ops[k].col === o.col) rep = true;
    if (this.L === 0 && o.col === P.col) rep = true;
    if (!rep) ops.push(o);
  }
  this.ops = shuffle(ops);
  this.fase = 'elegir'; this.sel.empezar(this.ops.length, 1.5);
};
LegoGame.prototype.opciones = function () {
  var n = this.ops.length, w = Math.min(200, (1180 - 20 * n) / n), out = [], x0 = 640 - (n * w + (n - 1) * 20) / 2;
  for (var i = 0; i < n; i++) out.push({ x: x0 + i * (w + 20), y: 572, w: w, h: 118 });
  return out;
};
LegoGame.prototype.elegir = function (i) {
  if (this.fase !== 'elegir') return;
  var P = this.modelo[this.paso], o = this.ops[i];
  if (o.w === P.w && o.col === P.col) {
    Sound.drum(); this.puestas++;
    this.vuela = { k: 0, de: this.opciones()[i], P: P };
    this.paso++;
    if (this.paso >= this.modelo.length) {
      this.fase = 'hecho'; this.ok++; Sound.gem(); Particles.confetti(880, 300, 50);
      enigmaDecir(this, '¡Modelo terminado!');
      this.despues(2.2, this.siguiente);
    } else this.pedir();
  } else {
    this.sel.on = false;
    this.why = 'Hacía falta la pieza ' + LE_NOM[P.col] + ' de ' + P.w + ' tetones.';
    this.error(this.why);
  }
};
LegoGame.prototype.world = function (c) {
  var t = this.t, i;
  /* habitación: suelo de madera y alfombra */
  c.fillStyle = '#f3e4c8'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#d9b98a'; c.fillRect(0, 470, W, H - 470);
  c.strokeStyle = 'rgba(120,80,40,0.25)'; c.lineWidth = 2; for (i = 0; i < 12; i++) { c.beginPath(); c.moveTo(0, 480 + i * 22); c.lineTo(W, 480 + i * 22); c.stroke(); }
  c.fillStyle = '#9ad1d4'; rr(c, 1040, 90, 180, 130, 10); c.fill(); outline(c, 3); /* ventana */
  c.fillStyle = '#ffe680'; ellipse(c, 1180, 120, 18, 18); c.fill();
  /* instrucciones (libro) */
  var u1 = 30, bx = 80, by = 440;
  c.save(); c.shadowColor = 'rgba(0,0,0,0.3)'; c.shadowBlur = 14;
  c.fillStyle = '#fff'; rr(c, 50, 120, 330, 390, 14); c.fill(); c.restore();
  c.strokeStyle = '#1e63c4'; c.lineWidth = 6; rr(c, 50, 120, 330, 390, 14); c.stroke();
  text(c, 'INSTRUCCIONES', 215, 150, 20, '#1e63c4', { bold: true });
  if (this.abierto || this.fase === 'hecho') {
    c.fillStyle = '#2e9e44'; c.fillRect(bx - 6, by, LE_ANCHO * u1 + 12, 12);
    for (i = 0; i < this.modelo.length; i++) { var m = this.modelo[i]; drawLadrillo(c, bx + m.x * u1, by - m.y * u1 * 0.9, m.w, m.col, u1); }
    if (this.fase === 'mirar') text(c, Math.ceil(this.verT) + '', 215, 480, 34, '#e3242b', { title: true });
  } else {
    c.fillStyle = '#1e63c4'; rr(c, 70, 170, 290, 320, 12); c.fill();
    text(c, '?', 215, 330, 120, '#ffd23f', { title: true, stroke: '#0b2f66', strokeW: 8 });
    text(c, '¡De memoria!', 215, 440, 26, '#fff', { bold: true });
  }
  /* la construcción */
  var u = 52, px = 440, py = 520;
  c.fillStyle = '#2e9e44'; rr(c, px - 10, py, LE_ANCHO * u + 20, 22, 6); c.fill(); outline(c, 2);
  for (i = 0; i < LE_ANCHO; i++) { c.fillStyle = '#3cb455'; rr(c, px + i * u + u * 0.2, py - 6, u * 0.6, 8, 3); c.fill(); }
  var hasta = this.vuela ? this.paso - 1 : this.paso;
  for (i = 0; i < hasta && i < this.modelo.length; i++) { var q = this.modelo[i]; drawLadrillo(c, px + q.x * u, py - q.y * u * 0.9, q.w, q.col, u); }
  if (this.vuela) {
    var V = this.vuela, k = 1 - Math.pow(1 - V.k, 3), fx = V.de.x + 10, fy = V.de.y + 90;
    var tx = px + V.P.x * u, ty = py - V.P.y * u * 0.9;
    drawLadrillo(c, fx + (tx - fx) * k, fy + (ty - fy) * k - Math.sin(k * Math.PI) * 80, V.P.w, V.P.col, 34 + (u - 34) * k);
  }
  /* dónde va la siguiente */
  if (this.fase === 'elegir' && this.paso < this.modelo.length) {
    var N = this.modelo[this.paso], nx = px + N.x * u, ny = py - N.y * u * 0.9, a = 0.5 + 0.5 * Math.sin(t * 6);
    c.save(); c.setLineDash([8, 6]); c.strokeStyle = 'rgba(255,90,0,' + (0.5 + a * 0.5) + ')'; c.lineWidth = 4;
    if (this.L <= 2) { rr(c, nx, ny - u * 0.9, N.w * u, u * 0.9, 6); c.stroke(); }
    else { c.beginPath(); c.arc(nx + u / 2, ny - u * 0.45, 18, 0, Math.PI * 2); c.stroke(); }
    c.restore();
  }
  /* piezas para elegir */
  if (this.fase === 'elegir' || this.fase === 'error') {
    var r = this.opciones();
    for (i = 0; i < this.ops.length; i++) {
      var b = r[i], o = this.ops[i], uu = Math.min(38, (b.w - 20) / 4);
      c.fillStyle = 'rgba(255,255,255,0.92)'; rr(c, b.x, b.y, b.w, b.h, 16); c.fill(); outline(c, 2.5);
      drawLadrillo(c, b.x + b.w / 2 - o.w * uu / 2, b.y + 78, o.w, o.col, uu);
      text(c, o.w + ' tetones', b.x + b.w / 2, b.y + 100, 16, '#3a1e08', { bold: true });
    }
    if (this.fase === 'elegir') drawCursor(c, r[this.sel.i], t);
  }
  if (this.fase === 'mirar') text(c, 'Mira bien cómo es...', 880, 140, 30, '#3a1e08', { title: true });
};

/* Se juntan con los demás. */
(function () {
  var mas = { tirolina: TirolinaGame, fondue: FondueGame, mouettes: MouettesGame, lego: LegoGame };
  for (var k in mas) MINIJUEGOS[k] = mas[k];
})();
