'use strict';
/* Escenas: portada, número de jugadores, elección de personaje, pregunta y victoria. */

/* ---------- Entrada (al abrir el juego) ----------
   En la TV, recién abierta la página, el mando no manda las flechas al juego hasta la primera pulsación.
   Esta pantalla pide pulsar OK (o tocar): con eso la TV da el mando al juego y se desbloquea el sonido. */
var ENTRADA_FRASE = '¡Hey, piltrafillas! ¿Queréis empezar la aventura de Manolo?';
function EntradaScene() { this.t = 0; this.dicho = false; this.ido = false; }
EntradaScene.prototype.update = function (dt) {
  this.t += dt;
  if (!this.dicho && this.t > 1.0) { this.dicho = true; Voz.decir([ENTRADA_FRASE]); }
};
EntradaScene.prototype.draw = function (c) {
  var t = this.t;
  drawJungleBg(c, t);
  drawWood(c, 250, 40, 780, 150, 28);
  text(c, 'MANOLO\'S ADVENTURE', 640, 116, fitSize(c, 'MANOLO\'S ADVENTURE', 720, 84, true), '#ffd36b', { title: true, stroke: '#3a1e08', strokeW: 12 });
  drawGuia(c, 640, 335, 1.0, t, {});
  drawParchment(c, 240, 420, 800, 130);
  text(c, '¡Hey, piltrafillas!', 640, 460, 42, '#b4521a', { title: true });
  text(c, '¿Queréis empezar la aventura de Manolo?', 640, 512, fitSize(c, '¿Queréis empezar la aventura de Manolo?', 740, 38, true), '#7a3b10', { title: true });
  this.btn = this.btn || { x: 470, y: 572, w: 340, h: 84, color: '#27ae60' };
  drawBtn(c, this.btn, true, t);
  text(c, '¡Sí! Pulsa OK', 640, 614, 38, '#fff', { stroke: 'rgba(10,50,20,0.85)', strokeW: 5 });
};
EntradaScene.prototype.seguir = function () {
  if (this.ido) return;
  this.ido = true; Sound.unlock(); Sound.drum(); Voz.parar();
  setScene(new TitleScene());
};
EntradaScene.prototype.onPress = function () { this.seguir(); };
EntradaScene.prototype.onKey = function () { this.seguir(); return true; };
EntradaScene.prototype.onTap = function () { this.seguir(); return true; };

/* ---------- Portada ---------- */
/* MODO_SIMPLE: jugar a un solo minijuego elegido (sin tablero). */
var MODO_SIMPLE = false;
function TitleScene() {
  this.t = 0; MODO_SIMPLE = false;
  this.partida = Guardado.leer();
  /* focos: 2 continuar, 0 nueva, 3 un minijuego, 1 cómo se juega (en ese orden en pantalla) */
  this.ayuda = { x: 40, y: 545, w: 290, h: 62, color: '#2f7fd8' };
  this.simple = { x: 40, y: 470, w: 290, h: 62, color: '#8e44ad' };
  this.nueva = { x: 40, y: 395, w: 290, h: 62, color: '#d9822b' };
  this.orden = [0, 3, 1];
  if (this.partida) {
    this.seguir = { x: 40, y: 320, w: 290, h: 62, color: '#27ae60' };
    this.orden = [2, 0, 3, 1];
  }
  this.focus = this.orden[0];
}
TitleScene.prototype.update = function (dt) { this.t += dt; };
TitleScene.prototype.draw = function (c) {
  var t = this.t;
  drawJungleBg(c, t);
  drawWood(c, 250, 50, 780, 200, 28);
  text(c, 'MANOLO\'S ADVENTURE', 640, 140, fitSize(c, 'MANOLO\'S ADVENTURE', 720, 92, true), '#ffd36b', { title: true, stroke: '#3a1e08', strokeW: 12 });
  text(c, '¿Quién llegará al centro?', 640, 218, 30, '#ffe9b0', { stroke: '#3a1e08', strokeW: 6 });
  var ids = ['papi', 'adelyn', 'ander', 'ewan', 'mami'], xs = [430, 565, 680, 880, 1030];
  for (var i = 0; i < ids.length; i++) {
    var hop = Math.max(0, Math.sin(t * 3 + i * 1.3)) * 12;
    drawCharacter(c, ids[i], xs[i], 610 - hop, 1.2, { t: t + i, pose: i % 2 ? 'wave' : 'idle' });
  }
  drawPuppy(c, 765, 612, 1.0, { t: t, collar: '#2f7fd8' });
  c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
  /* En algunas TV, recién abierta la página, las flechas no llegan hasta tocar una vez con el puntero. */
  var aviso = t > 3 && !Entrada.tecla && !Entrada.toque;
  text(c, aviso ? '¿No van las flechas? Toca la pantalla una vez con el puntero del mando' : 'Elige con las flechas y pulsa OK, o toca un botón',
    640, 672, aviso ? 27 : 30, '#fff', { stroke: '#1b2a12', strokeW: 6 });
  c.globalAlpha = 1;
  if (this.partida) {
    drawBtn(c, this.seguir, this.focus === 2, t);
    text(c, 'Continuar partida', this.seguir.x + this.seguir.w / 2, this.seguir.y + this.seguir.h / 2, 26, '#fff', { stroke: 'rgba(10,50,20,0.8)', strokeW: 4 });
    var ps = this.partida.players;
    for (var j = 0; j < ps.length; j++) drawPortrait(c, ps[j].id, this.seguir.x + 30 + j * 46, this.seguir.y - 28, 20, t);
  }
  drawBtn(c, this.nueva, this.focus === 0, t);
  text(c, 'Nueva partida', this.nueva.x + this.nueva.w / 2, this.nueva.y + this.nueva.h / 2, 26, '#fff', { stroke: 'rgba(60,30,10,0.8)', strokeW: 4 });
  drawBtn(c, this.simple, this.focus === 3, t);
  text(c, 'Jugar un minijuego', this.simple.x + this.simple.w / 2, this.simple.y + this.simple.h / 2, 26, '#fff', { stroke: 'rgba(40,10,60,0.8)', strokeW: 4 });
  drawBtn(c, this.ayuda, this.focus === 1, t);
  text(c, '¿Cómo se juega?', this.ayuda.x + this.ayuda.w / 2, this.ayuda.y + this.ayuda.h / 2, 26, '#fff', { stroke: 'rgba(10,30,60,0.8)', strokeW: 4 });
  drawGuia(c, 1180, 200, 0.9, t, { facing: -1 });
};
TitleScene.prototype.onPress = function () {
  Sound.drum();
  if (this.partida && this.focus === 2) {
    var g = Guardado.cargar();
    if (g) { INTRO_VISTA = true; setScene(new BoardScene(g)); return; }
  }
  if (this.focus === 3) { MODO_SIMPLE = true; setScene(new NumPlayersScene()); return; }
  /* La presentación sale cada vez que se abre el juego (no al volver a jugar). */
  if (INTRO_VISTA && this.focus !== 1) setScene(new NumPlayersScene());
  else setScene(new IntroScene(function () { setScene(new NumPlayersScene()); }));
};
TitleScene.prototype.onKey = function (k) {
  if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight') {
    var n = this.orden.length, i = this.orden.indexOf(this.focus), d = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : -1;
    this.focus = this.orden[(i + d + n) % n];
    Sound.click(); return true;
  }
  return false;
};
TitleScene.prototype.onTap = function (x, y) {
  if (hitBtn(this.ayuda, x, y)) { this.focus = 1; this.onPress(); return true; }
  if (hitBtn(this.simple, x, y)) { this.focus = 3; this.onPress(); return true; }
  if (this.partida && hitBtn(this.seguir, x, y)) { this.focus = 2; this.onPress(); return true; }
  /* tocar fuera de los botones no hace nada (sirve para que la TV dé las flechas al juego) */
  if (hitBtn(this.nueva, x, y)) { this.focus = 0; this.onPress(); }
  return true;
};

/* ---------- Elegir minijuego (modo simple) ---------- */
var ELEGIR_FRASE = '¿A qué minijuego jugamos?';
function ElegirJuegoScene(game, foco) {
  this.g = game; this.t = 0; this.st = 0; this.dicho = false;
  /* todos mezclados (arcade y de pensar); el orden se guarda en la partida para que no cambie al volver de un juego */
  if (!game.ordenMinis) game.ordenMinis = shuffle(PRUEBAS.concat(ENIGMAS));
  this.tipos = game.ordenMinis;
  this.cols = 7;
  this.celdas = [];
  /* con más de 4 filas, las casillas son algo más bajitas para que quepan */
  var filas = Math.ceil((this.tipos.length + 1) / this.cols), alto = filas > 4 ? 100 : 122, paso = filas > 4 ? 106 : 132, y0 = filas > 4 ? 128 : 150;
  this.k = alto / 122;
  for (var i = 0; i <= this.tipos.length; i++) {
    var col = i % this.cols, fila = Math.floor(i / this.cols);
    this.celdas.push({ x: 35 + col * 175, y: y0 + fila * paso, w: 160, h: alto });
  }
  this.focus = foco || 0;
}
ElegirJuegoScene.prototype.musica = 'aventura';
ElegirJuegoScene.prototype.enter = function () { this.st = 0; this.dicho = false; };
ElegirJuegoScene.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  if (!this.dicho && this.st > 0.3) { this.dicho = true; Voz.decir([ELEGIR_FRASE]); }
};
ElegirJuegoScene.prototype.nombre = function (i) { return i < this.tipos.length ? TIPOS[this.tipos[i]].nombre : 'Volver a la portada'; };
ElegirJuegoScene.prototype.draw = function (c) {
  var t = this.t;
  drawJungleBg(c, t);
  drawWood(c, 250, 16, 780, 104, 24);
  text(c, ELEGIR_FRASE, 640, 54, 44, '#ffe9b0', { title: true, stroke: '#3a1e08', strokeW: 8 });
  var ps = this.g.players;
  for (var j = 0; j < ps.length; j++) drawPortrait(c, ps[j].id, 640 + (j - (ps.length - 1) / 2) * 50, 98, 18, t);
  for (var i = 0; i < this.celdas.length; i++) {
    var b = this.celdas[i], f = this.focus === i, cx = b.x + b.w / 2;
    c.fillStyle = f ? 'rgba(255,246,200,0.92)' : 'rgba(255,240,205,0.7)'; rr(c, b.x, b.y, b.w, b.h, 16); c.fill();
    c.lineWidth = f ? 6 : 2; c.strokeStyle = f ? '#fff' : 'rgba(60,30,10,0.6)'; rr(c, b.x, b.y, b.w, b.h, 16); c.stroke();
    if (i < this.tipos.length) {
      drawTile(c, this.tipos[i], cx, b.y + 46 * this.k, (f ? 70 : 62) * this.k, 0);
      var nom = TIPOS[this.tipos[i]].nombre;
      textBlock(c, nom, cx, b.y + b.h - 20, b.w - 12, 15, '#3a1e08', { maxLines: 2, bold: true });
    } else {
      var ky = this.k;
      c.fillStyle = '#7a3b10'; c.beginPath(); c.moveTo(cx - 30, b.y + 46 * ky); c.lineTo(cx, b.y + 20 * ky); c.lineTo(cx, b.y + 72 * ky); c.closePath(); c.fill();
      c.fillRect(cx - 2, b.y + 36 * ky, 32, 20 * ky);
      textBlock(c, 'Volver a la portada', cx, b.y + b.h - 20, b.w - 12, 15, '#3a1e08', { maxLines: 2, bold: true });
    }
  }
  if (this.focus < this.tipos.length) text(c, TIPOS[this.tipos[this.focus]].nombre, 640, 688, 28, '#fff', { stroke: '#1b2a12', strokeW: 6 });
  else text(c, 'Flechas para elegir y OK para jugar', 640, 688, 26, '#fff', { stroke: '#1b2a12', strokeW: 6 });
};
ElegirJuegoScene.prototype.mover = function (j) {
  if (j === this.focus) return;
  this.focus = j; Sound.click();
  if (j < this.tipos.length) Voz.decir([TIPOS[this.tipos[j]].nombre]); else Voz.parar();
};
ElegirJuegoScene.prototype.onKey = function (k) {
  var n = this.celdas.length, f = this.focus, cols = this.cols;
  if (k === 'ArrowRight') this.mover((f + 1) % n);
  else if (k === 'ArrowLeft') this.mover((f - 1 + n) % n);
  else if (k === 'ArrowDown') this.mover(f + cols < n ? f + cols : f % cols);
  else if (k === 'ArrowUp') {
    if (f - cols >= 0) this.mover(f - cols);
    else { var j = f; while (j + cols < n) j += cols; this.mover(j); }
  } else if (k === 'Back' || k === 'Escape') { setScene(new TitleScene()); }
  else return false;
  return true;
};
ElegirJuegoScene.prototype.onPress = function () { this.elegir(this.focus); };
ElegirJuegoScene.prototype.onTap = function (x, y) {
  for (var i = 0; i < this.celdas.length; i++) if (hitBtn(this.celdas[i], x, y)) { this.focus = i; this.elegir(i); return true; }
  return true;
};
ElegirJuegoScene.prototype.elegir = function (i) {
  if (this.st < 0.3) return;
  Sound.drum(); Voz.parar();
  if (i >= this.tipos.length) { setScene(new TitleScene()); return; }
  var self = this, tipo = this.tipos[i];
  setScene(new RetoScene(this.g, function () { setScene(new ElegirJuegoScene(self.g, i)); }, { simple: true, tipo: tipo }));
};

/* ---------- ¿Cuántos jugadores? ---------- */
var NUM_MAX_JUGADORES = 5;
function NumPlayersScene() {
  this.t = 0; this.focus = 0;
  this.btns = [];
  for (var i = 0; i < NUM_MAX_JUGADORES; i++) this.btns.push({ x: 62 + i * 235, y: 250, w: 205, h: 300, n: i + 1 });
}
NumPlayersScene.prototype.update = function (dt) { this.t += dt; };
NumPlayersScene.prototype.draw = function (c) {
  drawJungleBg(c, this.t);
  drawWood(c, 290, 60, 700, 120, 24);
  text(c, '¿Cuántos vais a jugar?', 640, 122, 52, '#ffe9b0', { title: true, stroke: '#3a1e08', strokeW: 8 });
  var colors = ['#e2558f', '#e0892b', '#2f7fd8', '#8e44ad', '#16a085'];
  for (var i = 0; i < this.btns.length; i++) {
    var b = this.btns[i], f = this.focus === i;
    b.color = colors[i];
    drawBtn(c, b, f, this.t);
    text(c, String(b.n), b.x + b.w / 2, b.y + 110, 120, '#fff', { stroke: 'rgba(60,30,10,0.9)', strokeW: 10 });
    text(c, b.n === 1 ? 'jugador' : 'jugadores', b.x + b.w / 2, b.y + 200, 32, '#fff', { stroke: 'rgba(60,30,10,0.9)' });
    for (var k = 0; k < b.n; k++) drawStar(c, b.x + b.w / 2 + (k - (b.n - 1) / 2) * 36, b.y + 255, 14, '#ffd23f');
  }
  text(c, 'Usa las flechas y OK, o toca un botón', 640, 640, 26, '#fff', { stroke: '#1b2a12', strokeW: 5 });
};
NumPlayersScene.prototype.onKey = function (k) {
  var j = navIndex(this.focus, this.btns.length, k);
  if (j >= 0) { this.focus = j; Sound.click(); return true; }
  return false;
};
NumPlayersScene.prototype.onPress = function () { this.choose(this.focus); };
NumPlayersScene.prototype.onTap = function (x, y) {
  for (var i = 0; i < this.btns.length; i++) if (hitBtn(this.btns[i], x, y)) { this.choose(i); return true; }
  return true;
};
NumPlayersScene.prototype.choose = function (i) {
  Sound.drum();
  setScene(new CharSelectScene(i + 1, []));
};

/* ---------- Elegir personaje ---------- */
function CharSelectScene(total, chosen) {
  this.total = total; this.chosen = chosen; this.t = 0;
  this.cards = [];
  for (var i = 0; i < CHAR_ORDER.length; i++) this.cards.push({ x: 40 + i * 244, y: 150, w: 224, h: 460, id: CHAR_ORDER[i] });
  this.focus = 0;
  while (this.isTaken(this.focus)) this.focus++;
}
CharSelectScene.prototype.isTaken = function (i) { return this.chosen.indexOf(CHAR_ORDER[i]) >= 0; };
CharSelectScene.prototype.update = function (dt) { this.t += dt; };
CharSelectScene.prototype.draw = function (c) {
  var t = this.t;
  drawJungleBg(c, t);
  drawWood(c, 190, 24, 900, 104, 24);
  var n = this.chosen.length + 1;
  text(c, (this.total > 1 ? 'Jugador ' + n + ': ' : '') + '¡elige tu personaje!', 640, 77, 46, '#ffe9b0', { title: true, stroke: '#3a1e08', strokeW: 8 });
  for (var i = 0; i < this.cards.length; i++) {
    var cd = this.cards[i], ch = CHARS[cd.id], f = this.focus === i, taken = this.isTaken(i);
    c.save();
    c.translate(cd.x, cd.y);
    c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, 5, 9, cd.w, cd.h, 22); c.fill();
    c.fillStyle = taken ? '#6d6d6d' : ch.color; rr(c, 0, 0, cd.w, cd.h, 22); c.fill();
    var g = c.createLinearGradient(0, 0, 0, cd.h);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0.05)');
    c.fillStyle = g; rr(c, 8, 8, cd.w - 16, cd.h - 120, 16); c.fill();
    c.lineWidth = f ? 7 : 3; c.strokeStyle = f ? '#fff6c8' : 'rgba(40,20,5,0.7)'; rr(c, 0, 0, cd.w, cd.h, 22); c.stroke();
    var s = 1.3;
    if (taken) c.globalAlpha = 0.45;
    drawCharacter(c, cd.id, cd.w / 2, cd.h - 140, s, { t: t + i, pose: f && !taken ? 'wave' : 'idle' });
    if (cd.id === 'ander') drawPuppy(c, cd.w / 2 + 62, cd.h - 140, 0.85, { t: t, collar: '#2f7fd8' });
    c.globalAlpha = 1;
    text(c, ch.name, cd.w / 2, cd.h - 92, 40, '#fff', { stroke: 'rgba(40,20,5,0.9)', strokeW: 7 });
    textBlock(c, ch.title, cd.w / 2, cd.h - 44, cd.w - 24, 21, '#fff', { stroke: 'rgba(40,20,5,0.8)', strokeW: 4, maxLines: 2 });
    if (taken) {
      var who = this.chosen.indexOf(cd.id) + 1;
      c.fillStyle = 'rgba(0,0,0,0.55)'; rr(c, 20, 150, cd.w - 40, 60, 14); c.fill();
      text(c, 'Jugador ' + who, cd.w / 2, 180, 28, '#ffd23f');
    }
    c.restore();
  }
  text(c, 'Flechas para elegir, OK para confirmar (o toca un personaje)', 640, 672, 24, '#fff', { stroke: '#1b2a12', strokeW: 5 });
};
CharSelectScene.prototype.onKey = function (k) {
  var self = this;
  var j = navIndex(this.focus, this.cards.length, k, function (i) { return self.isTaken(i); });
  if (j >= 0) { this.focus = j; Sound.click(); return true; }
  return false;
};
CharSelectScene.prototype.onPress = function () { this.choose(this.focus); };
CharSelectScene.prototype.onTap = function (x, y) {
  for (var i = 0; i < this.cards.length; i++) {
    if (hitBtn(this.cards[i], x, y) && !this.isTaken(i)) { this.focus = i; this.choose(i); return true; }
  }
  return true;
};
CharSelectScene.prototype.choose = function (i) {
  if (this.isTaken(i)) return;
  Sound.drum();
  var chosen = this.chosen.concat([CHAR_ORDER[i]]);
  if (chosen.length < this.total) setScene(new CharSelectScene(this.total, chosen));
  else if (MODO_SIMPLE) setScene(new ElegirJuegoScene(createGame(chosen)));
  else setScene(new BoardScene(createGame(chosen)));
};

/* ---------- Pregunta ---------- */
function QuizScene(player, onAnswer) {
  this.p = player; this.onAnswer = onAnswer; this.q = nuevaPregunta(player);
  this.t = 0; this.st = 0; this.state = 'pregunta'; this.focus = 0; this.chosen = -1;
  var n = this.q.opciones.length, bw = n === 2 ? 340 : 300, gap = 50, total = n * bw + (n - 1) * gap;
  this.btns = [];
  for (var i = 0; i < n; i++) this.btns.push({ x: 640 - total / 2 + i * (bw + gap), y: 500, w: bw, h: 120, label: this.q.opciones[i], size: 52, color: '#e08a2c' });
  var q = this.q, partes = [q.enunciado].concat(partesOperacion(q.grande));
  if (q.ayuda) partes.push(q.ayuda);
  Voz.decir(partes, q.enunciado + ' ' + (q.materia === 'Francés' ? '' : (q.grande || '')));
}
/* Lee en voz alta un número de las respuestas (para quien aún no lee). */
QuizScene.prototype.leerOpcion = function (i) {
  var v = String(this.q.opciones[i]);
  if (/^\d+$/.test(v) && +v <= 100) Voz.decir(['num:' + v]);
};
QuizScene.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  /* tras responder, vuelve solo al tablero cuando Manolo termina de hablar */
  if (this.state === 'respuesta' && !this.ido && this.st > 2 && !Voz.hablando()) {
    this.espera = (this.espera || 0) + dt;
    if (this.espera > 1.8) { this.ido = true; this.onAnswer(this.chosen === this.q.correcta); }
  }
};
QuizScene.prototype.draw = function (c) {
  var t = this.t, q = this.q, ch = CHARS[this.p.id];
  drawJungleBg(c, t);
  drawParchment(c, 70, 40, 1140, 640);
  drawPortrait(c, this.p.id, 170, 130, 62, t);
  var subj = q.materia === 'Francés' ? 'Francés' : 'Matemáticas';
  text(c, 'Pregunta de ' + subj, 260, 105, 40, '#7a3b10', { align: 'left', title: true });
  text(c, 'para ' + ch.name, 262, 152, 30, '#9a5a20', { align: 'left' });
  drawGuia(c, 900, 200, 0.62, t, { talk: this.state === 'pregunta', flap: this.state === 'respuesta' && this.st < 0.8 });
  var badgeCol = q.materia === 'Francés' ? '#2f5fb3' : '#2e8b57';
  c.fillStyle = badgeCol; rr(c, 1000, 82, 170, 56, 28); c.fill();
  text(c, q.materia === 'Francés' ? 'FR' : '+ −', 1085, 111, 30, '#fff');
  textBlock(c, q.enunciado, 640, 225, 1000, 34, '#4a2a10', { maxLines: 2 });
  if (q.iconos) this.drawIcons(c, q.iconos);
  if (q.grande) {
    var gy = q.iconos ? 445 : 345;
    var size = fitSize(c, q.grande, 1040, q.iconos ? 54 : 70);
    text(c, q.grande, 640, gy, size, '#3a1e08');
  }
  if (q.ayuda && this.state === 'pregunta') text(c, q.ayuda, 640, 650, 24, '#9a5a20');
  for (var i = 0; i < this.btns.length; i++) {
    var b = this.btns[i];
    if (this.state === 'respuesta') {
      b.color = i === q.correcta ? '#2ecc71' : (i === this.chosen ? '#e74c3c' : '#b8a27a');
    }
    drawBtn(c, b, this.state === 'pregunta' && this.focus === i, t);
  }
  if (this.state === 'respuesta') {
    var ok = this.chosen === q.correcta;
    c.fillStyle = 'rgba(0,0,0,0.0)';
    text(c, ok ? '¡Correcto! ¡Muy bien, ' + ch.name + '!' : '¡Casi! La respuesta era «' + q.opciones[q.correcta] + '»', 640, 650,
      34, ok ? '#1e8a4c' : '#c0392b', { stroke: '#fff7e0', strokeW: 6 });
    if (this.st > 1) {
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
      text(c, 'Pulsa para seguir', 1080, 650, 22, '#7a3b10');
      c.globalAlpha = 1;
    }
  }
};
QuizScene.prototype.drawIcons = function (c, ic) {
  var y = 340, size = 30;
  var drawOne = function (x, yy) {
    if (ic.tipo === 'gema') drawGem(c, x, yy, size, '#2ee6c9');
    else if (ic.tipo === 'estrella') drawStar(c, x, yy, size, '#ffd23f');
    else if (ic.tipo === 'hueso') drawBone(c, x, yy, size);
    else if (ic.tipo === 'huevo') drawEgg(c, x, yy, size);
    else drawPuppy(c, x - 10, yy + 26, 1.25, { t: 0, collar: '#e74c3c', noShadow: true });
  };
  var groups = ic.b ? [ic.a, ic.b] : [ic.a];
  if (groups.length === 1) {
    var n = ic.a, perRow = n > 5 ? Math.ceil(n / 2) : n, rows = n > 5 ? 2 : 1, sp = 88;
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / perRow), col = i % perRow, inRow = r === rows - 1 ? n - perRow * (rows - 1) : perRow;
      drawOne(640 + (col - (inRow - 1) / 2) * sp, y + (rows === 1 ? 20 : r * 78 - 18));
    }
  } else {
    var sp2 = 78, gapX = 170;
    var wA = (groups[0] - 1) * sp2, wB = (groups[1] - 1) * sp2, totalW = wA + wB + gapX * 2;
    var x0 = 640 - totalW / 2;
    for (var a = 0; a < groups[0]; a++) drawOne(x0 + a * sp2, y + 10);
    text(c, '+', x0 + wA + gapX, y + 10, 70, '#3a1e08');
    for (var b = 0; b < groups[1]; b++) drawOne(x0 + wA + gapX * 2 + b * sp2, y + 10);
  }
};
QuizScene.prototype.onKey = function (k) {
  if (this.state !== 'pregunta') return false;
  var j = navIndex(this.focus, this.btns.length, k);
  if (j >= 0) { this.focus = j; Sound.click(); this.leerOpcion(j); return true; }
  return false;
};
QuizScene.prototype.onPress = function () {
  if (this.state === 'pregunta') this.answer(this.focus);
  else if (this.st > 1 && !this.ido) { this.ido = true; this.onAnswer(this.chosen === this.q.correcta); }
};
QuizScene.prototype.onTap = function (x, y) {
  if (this.state === 'pregunta') {
    for (var i = 0; i < this.btns.length; i++) if (hitBtn(this.btns[i], x, y)) { this.focus = i; this.answer(i); return true; }
    return true;
  }
  return false;
};
QuizScene.prototype.answer = function (i) {
  this.chosen = i; this.state = 'respuesta'; this.st = 0;
  var q = this.q, ok = i === q.correcta, sol = String(q.opciones[q.correcta]);
  if (ok) { Sound.ok(); Particles.confetti(640, 420, 70); Voz.decir([FRASES.correcto, FRASES.muyBien(this.p.name)]); }
  else {
    Sound.bad();
    var num = /^\d+$/.test(sol) && +sol <= 100;
    Voz.decir(num ? [FRASES.casi, 'num:' + sol] : [FRASES.casi], FRASES.casi + ' ' + sol);
  }
};

/* ---------- Victoria ---------- */
function WinScene(game, winner) {
  this.g = game; this.w = winner; this.t = 0; this.next = 0.2; this.cohetes = []; this.chispas = [];
  var ps = game.players, w = winner, resto = [];
  for (var k = 0; k < ps.length; k++) if (k !== w) resto.push(k);
  resto.sort(function (a, b) { return (ps[b].pos - ps[a].pos) || (ps[b].gems - ps[a].gems); });
  this.orden = [w].concat(resto);
}
WinScene.prototype.enter = function () { Sound.win(); };
var FUEGOS_COL = ['#ff4f81', '#ffd23f', '#3ec1d3', '#7bd389', '#ff9f1c', '#b388eb', '#ffffff'];
WinScene.prototype.update = function (dt) {
  this.t += dt; this.next -= dt;
  if (this.next <= 0) {
    this.cohetes.push({ x: rand(160, 1120), y: 720, vy: rand(-760, -620), col: pick(FUEGOS_COL), vida: rand(0.75, 1.05) });
    this.next = this.t < 6 ? rand(0.3, 0.6) : rand(0.6, 1.1);
    if (Math.random() < 0.3) Particles.confetti(rand(200, 1080), -10, 14);
  }
  var i, f;
  for (i = this.cohetes.length - 1; i >= 0; i--) {
    f = this.cohetes[i]; f.vida -= dt; f.vy += 420 * dt; f.y += f.vy * dt;
    if (Math.random() < 0.7) this.chispas.push({ x: f.x + rand(-2, 2), y: f.y, vx: rand(-20, 20), vy: rand(20, 60), age: 0, life: 0.4, col: '#ffe9b0', r: 2.5, g: 0 });
    if (f.vida <= 0) {
      var n = 46, dos = pick(FUEGOS_COL);
      for (var k = 0; k < n; k++) {
        var a = k / n * Math.PI * 2, v = rand(170, 260);
        this.chispas.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rand(1.0, 1.5),
          col: k % 3 === 0 ? dos : f.col, r: rand(3, 5), g: 160 });
      }
      this.cohetes.splice(i, 1);
    }
  }
  for (i = this.chispas.length - 1; i >= 0; i--) {
    f = this.chispas[i]; f.age += dt;
    if (f.age >= f.life) { this.chispas.splice(i, 1); continue; }
    f.vx *= 0.97; f.vy = f.vy * 0.97 + f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt;
  }
};
WinScene.prototype.draw = function (c) {
  var t = this.t, ps = this.g.players, win = ps[this.w], i;
  drawJungleBg(c, t);
  /* cielo nocturno para que luzcan los fuegos */
  c.fillStyle = 'rgba(15,10,45,0.55)'; c.fillRect(0, 0, 1280, 720);
  for (i = 0; i < 40; i++) {
    c.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + i * 1.7);
    c.fillStyle = '#fff'; ellipse(c, (i * 197) % 1280, (i * 83) % 330, 1.8, 1.8); c.fill();
  }
  c.globalAlpha = 1;
  /* fuegos artificiales */
  for (i = 0; i < this.cohetes.length; i++) {
    var f = this.cohetes[i];
    c.fillStyle = '#fff6d0'; ellipse(c, f.x, f.y, 4, 7); c.fill();
  }
  for (i = 0; i < this.chispas.length; i++) {
    var p = this.chispas[i], fr = p.age / p.life;
    c.globalAlpha = 1 - fr; c.fillStyle = p.col;
    ellipse(c, p.x, p.y, p.r * (1 - fr * 0.5), p.r * (1 - fr * 0.5)); c.fill();
  }
  c.globalAlpha = 1;
  /* foco sobre el podio */
  var g = c.createRadialGradient(640, 560, 40, 640, 560, 420);
  g.addColorStop(0, 'rgba(255,230,150,0.45)'); g.addColorStop(1, 'rgba(255,230,150,0)');
  c.fillStyle = g; c.fillRect(200, 180, 880, 540);
  /* podio: 1º en el centro, 2º a la izquierda, 3º a la derecha, el resto en el suelo */
  var sitios = [{ x: 640, top: 525, w: 210, col: '#f1c40f', n: '1' }, { x: 420, top: 578, w: 190, col: '#bdc3c7', n: '2' },
    { x: 860, top: 612, w: 190, col: '#d68a4c', n: '3' }, { x: 205, top: 678, w: 0 }, { x: 1075, top: 678, w: 0 }];
  var entra = Math.min(1, t / 0.9);
  for (i = 0; i < 3 && i < this.orden.length; i++) {
    var st = sitios[i], top = 720 - (720 - st.top) * entra;
    c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(st.x - st.w / 2 + 6, top + 6, st.w, 720 - top);
    c.fillStyle = st.col; c.fillRect(st.x - st.w / 2, top, st.w, 720 - top);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(st.x - st.w / 2, top, st.w, 8);
    c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(st.x + st.w / 2 - 18, top, 18, 720 - top);
    text(c, st.n, st.x, top + 50, 46, '#fff', { title: true, stroke: '#5a3a08', strokeW: 6 });
  }
  for (i = this.orden.length - 1; i >= 0; i--) {
    var idx = this.orden[i], pl = ps[idx], s2 = sitios[i], y0 = 720 - (720 - s2.top) * entra;
    var gana = i === 0, sal = gana ? Math.abs(Math.sin(t * 4.2)) * 55 : Math.abs(Math.sin(t * 3 + i)) * 12;
    var esc = gana ? 1.05 : (i < 3 ? 0.85 : 0.75);
    if (gana && t > 0.9) {
      /* corona de estrellas */
      for (var e = 0; e < 5; e++) {
        var a = t * 1.6 + e * Math.PI * 2 / 5;
        drawStar(c, s2.x + Math.cos(a) * 95, y0 - 120 - sal + Math.sin(a) * 26, 11, '#ffe066');
      }
    }
    drawCharacter(c, pl.id, s2.x, y0 - sal, esc, { t: t + i, pose: gana ? (sal > 25 ? 'up' : 'wave') : 'wave' });
    var ly = i < 3 ? y0 + 88 : 702;
    drawGem(c, s2.x - 22, ly, 12, '#2ee6c9');
    text(c, String(pl.gems), s2.x + 2, ly, 26, '#fff', { align: 'left', stroke: '#1b2a12', strokeW: 5 });
  }
  /* Manolo baila encima */
  var mx = 640 + Math.sin(t * 1.3) * 330, my = 300 + Math.sin(t * 2.6) * 30;
  c.save(); c.translate(mx, my); c.rotate(Math.sin(t * 5) * 0.25);
  drawManolo(c, 0, 0, 0.9, t, { flap: true, facing: Math.cos(t * 1.3) > 0 ? 1 : -1, talk: true });
  c.restore();
  /* cartel */
  c.save();
  drawWood(c, 190, 24, 900, 150, 26);
  var tt = '¡' + win.name + ' ha llegado al centro!';
  text(c, tt, 640, 80, fitSize(c, tt, 840, 50, true), '#ffd36b', { title: true, stroke: '#3a1e08', strokeW: 8 });
  text(c, '¡Gritad todos juntos: «¡MANOLO\'S ADVENTURE!»', 640, 138, 34, '#ffe9b0', { stroke: '#3a1e08', strokeW: 6 });
  c.restore();
  if (t > 2) {
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 4);
    text(c, 'Pulsa para jugar otra vez', 640, 200, 26, '#fff', { stroke: '#1b2a12', strokeW: 5 });
    c.globalAlpha = 1;
  }
};
WinScene.prototype.onPress = function () { if (this.t > 2) setScene(new TitleScene()); };
