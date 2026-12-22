'use strict';
/* Dos minijuegos más:
   - El rocódromo: subir alternando izquierda y derecha, sin coger las presas que se van a caer.
   - Los fuegos artificiales de las Fêtes de Genève: pulsar al ritmo, cuando el cohete llega a la estrella. */

/* =====================================================================
   EL ROCÓDROMO
   ===================================================================== */
var RO_PASO = 74;            /* altura entre presa y presa */
var RO_X = [560, 720];       /* columna de la izquierda y de la derecha */
function drawPresa(c, x, y, col, r, tiembla, t) {
  var dx = tiembla ? Math.sin(t * 40) * 3 : 0;
  c.save(); c.translate(x + dx, y);
  c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 4, 6, r, r * 0.75); c.fill();
  c.fillStyle = col; c.beginPath();
  c.moveTo(-r, 0); c.quadraticCurveTo(-r * 0.9, -r * 0.9, 0, -r * 0.8); c.quadraticCurveTo(r * 1.1, -r * 0.7, r, 0.1 * r); c.quadraticCurveTo(r * 0.6, r * 0.8, -r * 0.2, r * 0.7); c.quadraticCurveTo(-r * 1.1, r * 0.6, -r, 0); c.closePath(); c.fill(); outline(c, 2);
  c.fillStyle = 'rgba(255,255,255,0.3)'; ellipse(c, -r * 0.3, -r * 0.35, r * 0.3, r * 0.18); c.fill();
  c.fillStyle = '#555'; ellipse(c, 0, 0, 3, 3); c.fill();
  if (tiembla) { c.strokeStyle = '#3a1e08'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.6); c.lineTo(-r * 0.1, -r * 0.1); c.lineTo(-r * 0.3, r * 0.4); c.stroke(); }
  c.restore();
}
function RocodromoGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.nPresas = [12, 18, 22, 26][L];         /* presas hasta la campana */
  this.maxVidas = [5, 4, 3, 3][L];
  this.pTiembla = [0.08, 0.18, 0.24, 0.3][L];   /* parte de presas que se van a caer */
  this.cansa = [6, 4.2, 3.6, 3.2][L];           /* segundos en una presa antes de resbalar */
  this.ayuda = L <= 1;
  var otros = [], k; for (k in CHARS) if (k !== player.id) otros.push(k);
  this.asegura = pick(otros);
  this.reset();
}
miniDefine(RocodromoGame, {
  titulo: 'El rocódromo',
  intro: ['¡A escalar hasta la campana!',
    'Pulsa izquierda y derecha, una y otra vez, para subir las manos: izquierda, derecha, izquierda… Si repites el mismo lado, ¡resbalas! Las presas rojas que tiemblan se van a caer: espera a que salga otra. Y no te quedes quieto mucho rato, que te cansas.'],
  falloT: '¡Demasiados resbalones!', falloM: function () { return 'Alterna izquierda y derecha, y espera si la presa tiembla.'; },
  finT: '¡Campana!', finM: function (g) { return 'Has llegado arriba del todo y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
RocodromoGame.frases = ['¡Resbalón!', '¡Esa presa se ha caído!', '¡Me canso!', '¡Usa las flechas: izquierda, derecha!', '¡Ya casi estás!'];
RocodromoGame.prototype.reset = function () {
  this.vidas = 0; this.idx = 1; this.y = 0; this.msg = ''; this.msgT = 0; this.quieto = 0; this.fase = 'sube'; this.tR = 0;
  this.mano = [0, 1]; this.camY = 0; this.caen = []; this.dichoCasi = false; this.ultimoLado = -1;
  this.presas = [];
  for (var i = 0; i <= this.nPresas; i++) {
    var tiembla = i > 2 && i < this.nPresas && Math.random() < this.pTiembla;
    this.presas.push({ lado: i % 2, y: -i * RO_PASO, tiembla: tiembla, tC: -1, caida: false, col: pick(['#2ecc71', '#3498db', '#f1c40f', '#9b59b6', '#ff9f1c', '#1abc9c']), dx: rand(-14, 14) });
  }
  /* presas de adorno (de otras vías) */
  this.adorno = [];
  for (var j = 0; j < this.nPresas * 4; j++) this.adorno.push({ x: rand(200, 1080), y: rand(-this.nPresas * RO_PASO - 200, 200), r: rand(8, 16), col: pick(['#e67e22', '#95a5a6', '#e84393', '#00cec9', '#6c5ce7']) });
};
RocodromoGame.prototype.start = function () {};
RocodromoGame.prototype.say = function (m, voz) { this.msg = m; this.msgT = 1.4; if (voz !== false) Voz.decir([m]); };
RocodromoGame.prototype.gems = function () { return Math.max(1, Math.min(5, 5 - this.vidas + (this.L === 0 ? 1 : 0))); };
RocodromoGame.prototype.label = function () { return 'Presas: ' + Math.max(0, this.idx - 1) + ' de ' + (this.nPresas - 1); };
RocodromoGame.prototype.frac = function () { return clamp((this.idx - 1) / (this.nPresas - 1), 0, 1); };
RocodromoGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
RocodromoGame.prototype.onKey = function (k) {
  if (this.state !== 'play') return false;
  if (k === 'ArrowLeft') { this.coger(0); return true; }
  if (k === 'ArrowRight') { this.coger(1); return true; }
  return false;
};
RocodromoGame.prototype.onTap = function (x, y) {
  if (this.state !== 'play') return false;
  this.coger(x < W / 2 ? 0 : 1); return true;
};
RocodromoGame.prototype.tap = function () { if (this.fase === 'sube' && this.msgT <= 0) this.say('¡Usa las flechas: izquierda, derecha!'); };
RocodromoGame.prototype.coger = function (lado) {
  if (this.fase !== 'sube') return;
  var sig = this.presas[this.idx + 1];
  if (!sig) return;
  if (lado !== sig.lado) { this.resbalar('¡Resbalón!'); return; }
  if (sig.tiembla && !sig.caida) {
    sig.caida = true; this.caen.push({ x: RO_X[sig.lado] + sig.dx, y: sig.y, vy: -80, col: '#e74c3c', rot: 0 });
    this.resbalar('¡Esa presa se ha caído!'); this.nuevaPresa(sig); return;
  }
  if (sig.caida && sig.tC > 0) return;          /* todavía no ha salido la nueva */
  this.idx++; this.mano[lado] = this.idx; this.quieto = 0; Sound.step();
  if (this.idx >= this.nPresas) { this.fase = 'arriba'; this.tR = 0; Sound.ok(); Sound.tone(1320, 0.8, 'sine', 0.12); Particles.confetti(640, 200, 60); return; }
  if (!this.dichoCasi && this.idx >= this.nPresas - 4) { this.dichoCasi = true; this.say('¡Ya casi estás!'); }
  var nx = this.presas[this.idx + 1];
  if (nx && nx.tiembla && nx.tC < 0) nx.tC = rand(1.0, 1.7);   /* la que tiembla se cae sola al poco */
};
RocodromoGame.prototype.nuevaPresa = function (p) { p.tiembla = false; p.tC = 0.6; p.col = pick(['#2ecc71', '#3498db', '#f1c40f']); };
RocodromoGame.prototype.resbalar = function (m) {
  this.vidas++; this.shake = 0.35; Sound.hit(); this.say(m);
  this.fase = 'resbala'; this.tR = 0; this.quieto = 0;
  this.idx = Math.max(1, this.idx - 2); this.mano = this.idx % 2 ? [this.idx - 1, this.idx] : [this.idx, this.idx - 1];
};
RocodromoGame.prototype.step = function (dt) {
  var i, sg = this.presas[this.idx + 1];
  if (sg && sg.tiembla && !sg.caida && sg.tC < 0 && this.fase === 'sube') sg.tC = rand(1.0, 1.7);   /* la que tiembla se cae sola al poco */
  for (i = 0; i < this.presas.length; i++) {
    var p = this.presas[i];
    if (p.tC > 0) {
      p.tC -= dt;
      if (p.tC <= 0) {
        if (p.tiembla && !p.caida) { p.caida = true; this.caen.push({ x: RO_X[p.lado] + p.dx, y: p.y, vy: -60, col: '#e74c3c', rot: 0 }); Sound.tone(180, 0.2, 'square', 0.05); this.nuevaPresa(p); }
        else { p.caida = false; p.tC = -1; Sound.click(); }
      }
    }
  }
  for (i = this.caen.length - 1; i >= 0; i--) { var q = this.caen[i]; q.vy += 1500 * dt; q.y += q.vy * dt; q.rot += dt * 8; if (q.y > this.camY + 900) this.caen.splice(i, 1); }
  if (this.fase === 'sube') {
    this.quieto += dt;
    if (this.quieto > this.cansa) this.resbalar('¡Me canso!');
  } else if (this.fase === 'resbala') {
    this.tR += dt; if (this.tR > 0.9) { if (this.vidas >= this.maxVidas) { this.lose(); return; } this.fase = 'sube'; }
  } else if (this.fase === 'arriba') {
    this.tR += dt; if (this.tR > 2) { this.win(); return; }
  }
  /* el cuerpo sigue a las manos */
  var obj = (this.presas[this.mano[0]].y + this.presas[this.mano[1]].y) / 2;
  this.y += (obj - this.y) * Math.min(1, dt * (this.fase === 'resbala' ? 6 : 10));
  var oc = this.y - 330;
  this.camY += (oc - this.camY) * Math.min(1, dt * 4);
};
RocodromoGame.prototype.world = function (c) {
  var t = this.t, cy = this.camY, i;
  /* nave del rocódromo */
  c.fillStyle = '#3d4a5c'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#4c5b70'; for (i = 0; i < 6; i++) c.fillRect(i * 240 - ((cy * 0.2) % 240 + 240) % 240 * 0, 0, 8, H);
  /* pared */
  var gw = c.createLinearGradient(160, 0, 1120, 0); gw.addColorStop(0, '#d9d2c3'); gw.addColorStop(0.5, '#ebe5d8'); gw.addColorStop(1, '#d4ccbb');
  c.fillStyle = gw; c.fillRect(160, 0, 960, H);
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 2;
  var off = ((-cy) % 120 + 120) % 120;
  for (i = -1; i < 8; i++) { c.beginPath(); c.moveTo(160, off + i * 120); c.lineTo(1120, off + i * 120); c.stroke(); }
  for (i = 1; i < 8; i++) { c.beginPath(); c.moveTo(160 + i * 120, 0); c.lineTo(160 + i * 120, H); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (i = 0; i < 70; i++) { var bx = 180 + (i * 137) % 920, by = ((i * 91 - cy) % 760 + 760) % 760 - 20; ellipse(c, bx, by, 2.5, 2.5); c.fill(); }
  for (i = 0; i < this.adorno.length; i++) { var a = this.adorno[i], ay = a.y - cy; if (ay < -30 || ay > H + 30) continue; c.globalAlpha = 0.35; drawPresa(c, a.x, ay, a.col, a.r * 0.8, false, t); c.globalAlpha = 1; }
  /* suelo con colchoneta y quien asegura */
  var ys = 200 - cy + 260;
  if (ys < H + 100) {
    c.fillStyle = '#2d77b8'; rr(c, 120, ys, 1040, 120, 14); c.fill(); outline(c, 2);
    drawCharacter(c, this.asegura, 330, ys + 40, 0.7, { t: t, pose: 'idle', noProp: true });
    c.strokeStyle = '#e74c3c'; c.lineWidth = 3; c.beginPath(); c.moveTo(350, ys - 40); c.lineTo(640, -this.nPresas * RO_PASO - 120 - cy); c.stroke();
  }
  /* campana arriba */
  var tY = -this.nPresas * RO_PASO - 60 - cy;
  c.fillStyle = '#7a7f87'; c.fillRect(560, tY - 110, 160, 10);
  var bamb = this.fase === 'arriba' ? Math.sin(t * 25) * 0.25 : 0;
  c.save(); c.translate(640, tY - 100); c.rotate(bamb);
  c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(-30, 50); c.quadraticCurveTo(-30, 0, 0, 0); c.quadraticCurveTo(30, 0, 30, 50); c.lineTo(38, 58); c.lineTo(-38, 58); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#b8860b'; ellipse(c, 0, 62, 8, 8); c.fill();
  c.restore();
  /* cuerda desde arriba hasta quien escala */
  c.strokeStyle = '#e74c3c'; c.lineWidth = 3; c.beginPath(); c.moveTo(640, tY - 70); c.lineTo(640, this.y - cy + 40); c.stroke();
  /* presas de la vía */
  var sig = this.presas[this.idx + 1];
  for (i = 0; i < this.presas.length; i++) {
    var p = this.presas[i], px = RO_X[p.lado] + p.dx, py = p.y - cy;
    if (py < -40 || py > H + 40) continue;
    if (p.caida && p.tC > 0) { c.globalAlpha = 1 - p.tC / 0.6; }
    var esSig = p === sig && this.fase === 'sube';
    if (esSig && this.ayuda && !p.tiembla) { c.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.25 * Math.sin(t * 6)) + ')'; ellipse(c, px, py, 34, 34); c.fill(); }
    drawPresa(c, px, py, p.tiembla ? '#e74c3c' : p.col, 22, p.tiembla && (p.tC > 0 || esSig), t);
    c.globalAlpha = 1;
  }
  for (i = 0; i < this.caen.length; i++) { var q = this.caen[i]; c.save(); c.translate(q.x, q.y - cy); c.rotate(q.rot); drawPresa(c, 0, 0, q.col, 20, false, t); c.restore(); }
  /* quien escala (de frente, con los brazos a las presas) */
  var hy = this.y - cy, cx = 640;
  var m0 = this.presas[this.mano[0]], m1 = this.presas[this.mano[1]];
  var h0 = { x: RO_X[0] + m0.dx, y: m0.y - cy }, h1 = { x: RO_X[1] + m1.dx, y: m1.y - cy };
  drawCharacter(c, this.p.id, cx, hy + 175, 0.8, { t: t, pose: 'up', noProp: true, noShadow: true });
  c.strokeStyle = CHARS[this.p.id] && CHARS[this.p.id].color || '#e67e22'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(cx - 22, hy + 40); c.lineTo(h0.x, h0.y); c.moveTo(cx + 22, hy + 40); c.lineTo(h1.x, h1.y); c.stroke();
  c.fillStyle = '#f5cba7'; ellipse(c, h0.x, h0.y, 9, 9); c.fill(); outline(c, 1.5); ellipse(c, h1.x, h1.y, 9, 9); c.fill(); outline(c, 1.5);
  /* arnés */
  c.fillStyle = '#2c3e50'; rr(c, cx - 26, hy + 92, 52, 12, 4); c.fill();
  /* flechas de ayuda */
  if (this.fase === 'sube' && sig) {
    var lado = sig.lado, esp = sig.tiembla;
    c.globalAlpha = 0.85;
    text(c, '◀', 240, 400, 80, lado === 0 && !esp && this.ayuda ? '#2ecc71' : 'rgba(255,255,255,0.5)', { stroke: '#000', strokeW: 6 });
    text(c, '▶', 1040, 400, 80, lado === 1 && !esp && this.ayuda ? '#2ecc71' : 'rgba(255,255,255,0.5)', { stroke: '#000', strokeW: 6 });
    c.globalAlpha = 1;
    if (esp && this.ayuda) text(c, '¡Espera!', 640, 160, 40, '#ff6b6b', { title: true, stroke: '#3a1e08', strokeW: 7 });
  }
  /* cansancio */
  if (this.fase === 'sube') {
    var f = clamp(this.quieto / this.cansa, 0, 1);
    c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, 1150, 160, 40, 300, 12); c.fill();
    c.fillStyle = f > 0.7 ? '#e74c3c' : '#f1c40f'; c.fillRect(1158, 160 + 292 * (1 - f) + 4, 24, 292 * f - 4 > 0 ? 292 * f - 4 : 0);
    text(c, 'CANSANCIO', 1170, 485, 14, '#fff', { stroke: '#000', strokeW: 3 });
  }
  if (this.msgT > 0) { this.msgT -= 1 / 60; text(c, this.msg, 640, 230, 50, '#fff', { title: true, stroke: '#3a1e08', strokeW: 8 }); }
};

/* =====================================================================
   FUEGOS ARTIFICIALES DE LAS FÊTES DE GENÈVE
   ===================================================================== */
var FU_BARCA = 640;
var FU_COLS = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7bff6b', '#ff7bf2', '#ffffff', '#ff9f1c'];
function FuegosGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.bpm = [72, 88, 98, 108][L];
  this.beat = 60 / this.bpm;
  this.vuelo = [4, 3, 3, 3][L] * this.beat;         /* lo que tarda un cohete en llegar */
  this.ventana = [0.2, 0.15, 0.13, 0.11][L];          /* margen para «¡Bien!» (segundos) */
  this.pDoble = [0, 0.15, 0.25, 0.3][L];
  this.pFantasma = [0, 0, 0.15, 0.2][L];
  this.cada = [2, 2, 1.5, 1.5][L];                   /* tiempos entre cohete y cohete (de media) */
  this.nCohetes = [20, 26, 30, 34][L];               /* lo que dura la canción */
  this.gana = 0.65 / ([0.6, 0.7, 0.75, 0.8][L] * this.nCohetes);   /* lo que sube la barra con un «¡Bien!» */
  this.reset();
}
miniDefine(FuegosGame, {
  titulo: 'Los fuegos artificiales de las Fêtes de Genève',
  intro: ['¡Es la noche de los fuegos artificiales sobre el lago!',
    'Los cohetes suben al ritmo de la música: pulsa justo cuando el cohete llegue a su estrella para que explote. Llena la barra de fiesta antes de que acabe la canción. ¡Cuidado con los cohetes grises: esos no se tocan!'],
  falloT: '¡Se acabó la canción!', falloM: function () { return 'Pulsa justo cuando el cohete toque la estrella.'; },
  finT: '¡Castillo final!', finM: function (g) { return 'Has hecho ' + g.perfectos + (g.perfectos === 1 ? ' explosión perfecta' : ' explosiones perfectas') + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
FuegosGame.frases = ['¡Castillo final!', '¡Ese no, que es de otra familia!'];
FuegosGame.prototype.reset = function () {
  this.cohetes = []; this.chispas = []; this.fiesta = 0.35; this.perfectos = 0; this.buenos = 0; this.fallos = 0;
  this.reloj = 0; this.tBeat = 0; this.nBeat = 0; this.lanzados = 0; this.prox = 5; this.msg = ''; this.msgT = 0; this.fase = 'canta'; this.tF = 0;
  this.estrellas = [];
};
FuegosGame.prototype.start = function () { this.reloj = 0; this.tBeat = 0; this.nBeat = 0; };
FuegosGame.prototype.say = function (m, col) { this.msg = m; this.msgT = 0.7; this.msgCol = col || '#fff'; };
FuegosGame.prototype.gems = function () { return Math.min(5, 2 + Math.floor(this.perfectos / 4)); };
FuegosGame.prototype.label = function () { return 'Barra de fiesta'; };
FuegosGame.prototype.frac = function () { return clamp(this.fiesta, 0, 1); };
/* Programa un cohete que llegará a su estrella justo en el tiempo 'en' (un golpe de la música). */
FuegosGame.prototype.programar = function (en, fantasma) {
  var x = rand(230, 1050), y = rand(150, 360);
  for (var i = 0; i < this.cohetes.length; i++) { var o = this.cohetes[i]; if (!o.hecho && Math.abs(o.x - x) < 120 && Math.abs(o.llega - en) < 1.2) x = x < 640 ? x + 260 : x - 260; }
  this.cohetes.push({ x: x, y: y, sale: en - this.vuelo, llega: en, hecho: false, fantasma: !!fantasma, col: pick(FU_COLS), x0: FU_BARCA + rand(-140, 140) });
};
FuegosGame.prototype.tap = function () {
  if (this.fase !== 'canta') return;
  /* el cohete que está más cerca de su estrella */
  var mejor = null, d = 1e9, i;
  for (i = 0; i < this.cohetes.length; i++) { var o = this.cohetes[i]; if (o.hecho || this.reloj < o.sale) continue; var e = Math.abs(this.reloj - o.llega); if (e < d) { d = e; mejor = o; } }
  if (!mejor || d > this.ventana * 1.8) { this.fiesta = Math.max(0.02, this.fiesta - 0.03); Sound.tone(160, 0.1, 'square', 0.04); this.say('¡Pfff!', '#aaa'); return; }
  if (d > this.ventana) { mejor.hecho = true; mejor.mal = true; this.fallar(mejor); return; }
  mejor.hecho = true;
  if (mejor.fantasma) { this.fiesta = Math.max(0.02, this.fiesta - 0.08); this.fallos++; Sound.bad(); this.say('¡Ese no!', '#aaa'); Voz.decir(['¡Ese no, que es de otra familia!']); this.explota(mejor, 12, '#888'); return; }
  if (d <= this.ventana * 0.4) { this.perfectos++; this.fiesta += this.gana * 1.3; this.say('¡Perfecto!', '#ffd23f'); this.explota(mejor, 70, null); Sound.gem(); }
  else { this.buenos++; this.fiesta += this.gana; this.say('¡Bien!', '#7bff6b'); this.explota(mejor, 34, mejor.col); Sound.drum(); }
  if (this.fiesta >= 1) this.castillo();
};
FuegosGame.prototype.fallar = function (o) {
  this.fallos++; this.fiesta = Math.max(0.02, this.fiesta - 0.04); this.say('¡Pfff!', '#aaa'); Sound.tone(120, 0.2, 'sawtooth', 0.04);
  for (var i = 0; i < 6; i++) this.chispas.push({ x: o.x, y: o.y, vx: rand(-40, 40), vy: rand(-20, 60), col: '#777', v: 0, dur: 0.6, r: 2 });
};
FuegosGame.prototype.explota = function (o, n, col) {
  var big = n > 50;
  for (var i = 0; i < n; i++) {
    var a = i / n * Math.PI * 2 + rand(-0.05, 0.05), sp = big ? rand(160, 300) : rand(90, 180);
    this.chispas.push({ x: o.x, y: o.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, col: col || FU_COLS[i % FU_COLS.length], v: 0, dur: big ? 1.5 : 1.0, r: big ? 3.5 : 2.8 });
  }
  this.estrellas.push({ x: o.x, y: o.y, v: 0 });
  Sound.tone(big ? 90 : 120, 0.35, 'triangle', 0.1);
};
FuegosGame.prototype.castillo = function () {
  this.fase = 'castillo'; this.tF = 0; this.fiesta = 1; Voz.decir(['¡Castillo final!']); this.say('¡Castillo final!', '#ffd23f'); this.msgT = 3;
};
FuegosGame.prototype.step = function (dt) {
  var i;
  this.reloj += dt;
  if (this.fase === 'canta') {
    /* golpes de la música: cada compás se sincroniza la canción */
    while (this.reloj >= this.tBeat) {
      if (this.nBeat % 4 === 0 && Sound.ac) Musica.sincronizar(this.beat * 4, Sound.ac.currentTime + (this.tBeat - this.reloj));
      this.tBeat += this.beat; this.nBeat++;
    }
    /* programar los cohetes con tiempo para que suban */
    while (this.lanzados < this.nCohetes && this.prox * this.beat < this.reloj + this.vuelo + 0.2) {
      var en = this.prox * this.beat, fant = Math.random() < this.pFantasma && this.lanzados > 2;
      this.programar(en, fant);
      if (!fant) this.lanzados++;
      if (!fant && Math.random() < this.pDoble && this.lanzados < this.nCohetes) { this.programar(en + this.beat / 2); this.lanzados++; this.prox += 1; }
      this.prox += this.cada === 2 ? 2 : pick([1, 2, 2]);
    }
    for (i = 0; i < this.cohetes.length; i++) {
      var o = this.cohetes[i];
      if (!o.salio && this.reloj >= o.sale) { o.salio = true; Sound.tone(600, 0.25, 'sine', 0.025, 1400); }
      if (!o.hecho && this.reloj > o.llega + this.ventana) {
        o.hecho = true;
        if (!o.fantasma) this.fallar(o);
        else { this.explota(o, 14, '#888'); }
      }
    }
    var queda = false; for (i = 0; i < this.cohetes.length; i++) if (!this.cohetes[i].hecho) queda = true;
    if (!queda && this.lanzados >= this.nCohetes) { this.lose(); return; }
  } else if (this.fase === 'castillo') {
    this.tF += dt;
    if (Math.random() < dt * 9) { var f = { x: rand(150, 1130), y: rand(110, 380) }; this.explota(f, 50, null); }
    if (this.tF > 3.2) { this.win(); return; }
  }
  for (i = this.chispas.length - 1; i >= 0; i--) { var s = this.chispas[i]; s.v += dt; s.vy += 120 * dt; s.vx *= 0.985; s.vy *= 0.985; s.x += s.vx * dt; s.y += s.vy * dt; if (s.v > s.dur) this.chispas.splice(i, 1); }
  for (i = this.estrellas.length - 1; i >= 0; i--) { this.estrellas[i].v += dt; if (this.estrellas[i].v > 0.5) this.estrellas.splice(i, 1); }
  for (i = this.cohetes.length - 1; i >= 0; i--) if (this.cohetes[i].hecho && this.reloj > this.cohetes[i].llega + 1) this.cohetes.splice(i, 1);
  this.msgT -= dt;
};
FuegosGame.prototype.world = function (c) {
  var t = this.t, i;
  var g = c.createLinearGradient(0, 0, 0, 520); g.addColorStop(0, '#060a24'); g.addColorStop(1, '#1b2457');
  c.fillStyle = g; c.fillRect(0, 0, W, 520);
  c.fillStyle = 'rgba(255,255,255,0.7)'; for (i = 0; i < 60; i++) { ellipse(c, (i * 197) % W, (i * 89) % 380, 1 + (i % 3) * 0.4, 1 + (i % 3) * 0.4); c.fill(); }
  /* la ciudad al otro lado, con luces */
  c.fillStyle = '#0c1233';
  for (i = 0; i < 30; i++) { var bx = i * 46, bh = 30 + (i * 53) % 70; c.fillRect(bx, 520 - bh, 42, bh); }
  c.fillStyle = 'rgba(255,214,120,0.8)';
  for (i = 0; i < 80; i++) { c.fillRect((i * 61) % W, 520 - ((i * 37) % 80) - 6, 3, 4); }
  /* lago con reflejos */
  var gl = c.createLinearGradient(0, 520, 0, H); gl.addColorStop(0, '#101a45'); gl.addColorStop(1, '#050816');
  c.fillStyle = gl; c.fillRect(0, 520, W, H - 520);
  /* el Jet d'eau iluminado */
  c.fillStyle = 'rgba(200,230,255,0.55)'; c.beginPath(); c.moveTo(1084, 520); c.lineTo(1088, 210); c.quadraticCurveTo(1104, 196, 1124, 240); c.lineTo(1094, 520); c.closePath(); c.fill();
  /* chispas y su reflejo */
  for (i = 0; i < this.chispas.length; i++) {
    var s = this.chispas[i], a = clamp(1 - s.v / s.dur, 0, 1);
    c.globalAlpha = a; c.fillStyle = s.col; ellipse(c, s.x, s.y, s.r, s.r); c.fill();
    if (s.y < 520) { c.globalAlpha = a * 0.25; ellipse(c, s.x, 520 + (520 - s.y) * 0.4, s.r, s.r * 0.6); c.fill(); }
  }
  c.globalAlpha = 1;
  for (i = 0; i < this.estrellas.length; i++) { var e = this.estrellas[i]; c.fillStyle = 'rgba(255,255,255,' + (1 - e.v * 2) + ')'; ellipse(c, e.x, e.y, 30 * (1 - e.v), 30 * (1 - e.v)); c.fill(); }
  /* estrellas-diana y cohetes */
  var R = 26 + this.ventana * 120;
  for (i = 0; i < this.cohetes.length; i++) {
    var o = this.cohetes[i]; if (o.hecho) continue;
    var k = clamp((this.reloj - o.sale) / (o.llega - o.sale), 0, 1.3);
    if (this.reloj < o.sale - 0.6) continue;
    /* diana */
    var cerca = Math.abs(this.reloj - o.llega) <= this.ventana;
    c.save(); c.translate(o.x, o.y); c.rotate(t * 0.6);
    c.strokeStyle = o.fantasma ? 'rgba(150,150,150,0.5)' : (cerca ? '#ffd23f' : 'rgba(255,255,255,0.6)'); c.lineWidth = cerca ? 4 : 2.5;
    c.beginPath();
    for (var p = 0; p < 10; p++) { var rr2 = p % 2 ? R * 0.45 : R, an = p * Math.PI / 5 - Math.PI / 2; if (p) c.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); else c.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
    c.closePath(); c.stroke(); c.restore();
    if (this.reloj < o.sale) continue;
    /* cohete: sube desde la barca hasta la estrella (y sigue un poco) */
    var x = o.x0 + (o.x - o.x0) * k, y = 600 + (o.y - 600) * k;
    c.strokeStyle = o.fantasma ? 'rgba(160,160,160,0.6)' : 'rgba(255,200,120,0.7)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - (o.x - o.x0) * 0.08, y + 50); c.stroke();
    c.fillStyle = o.fantasma ? '#888' : o.col; rr(c, x - 5, y - 14, 10, 22, 4); c.fill(); outline(c, 1.5);
    c.fillStyle = '#ffe680'; ellipse(c, x, y + 12 + Math.random() * 4, 4, 6); c.fill();
  }
  /* la barca de los fuegos */
  c.fillStyle = '#2c2c34'; c.beginPath(); c.moveTo(440, 600); c.lineTo(840, 600); c.lineTo(800, 636); c.lineTo(480, 636); c.closePath(); c.fill();
  c.fillStyle = '#ffd23f'; for (i = 0; i < 8; i++) { ellipse(c, 470 + i * 50, 596, 3, 3); c.fill(); }
  /* quien mira, en la orilla */
  drawCharacter(c, this.p.id, 150, 700, 0.75, { t: t, pose: this.msgT > 0 && this.msgCol === '#ffd23f' ? 'up' : 'idle', noProp: true });
  if (this.msgT > 0) text(c, this.msg, 640, 470, 44, this.msgCol || '#fff', { title: true, stroke: '#000', strokeW: 7 });
};

/* Se juntan con los demás. */
(function () {
  MINIJUEGOS.rocodromo = RocodromoGame; MINIJUEGOS.fuegos = FuegosGame;
})();
