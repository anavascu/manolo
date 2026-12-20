'use strict';
/* Reto para todos: cada dos rondas, todos juegan el mismo minijuego (cada uno en su nivel), con un
   solo intento. Quien llegue más lejos gana 3 huevos de chocolate (si hay empate, todos los empatados). */

var RETO_FRASES = {
  titulo: '¡Reto para todos!',
  explica: 'Cada uno juega una vez. ¡Quien llegue más lejos gana 3 huevos de chocolate!',
  gana: function (n) { return '¡' + n + ' gana el reto!'; },
  empate: '¡Empate! Los ganadores se llevan 3 huevos de chocolate.'
};

function RetoScene(game, onEnd, opts) {
  opts = opts || {};
  this.g = game; this.onEnd = onEnd; this.t = 0; this.st = 0;
  /* modo simple: un minijuego elegido, sin huevos de premio y sin presentación del reto */
  this.simple = !!opts.simple;
  this.tipo = opts.tipo || pick(PRUEBAS);
  this.i = 0; this.puntos = []; this.ganadores = [];
  this.state = this.simple ? 'turno' : 'intro'; this.dicho = false;
}
RetoScene.prototype.musica = 'aventura';
RetoScene.prototype.enter = function () { this.st = 0; this.dicho = false; };
RetoScene.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  if (!this.dicho && this.st > 0.3) {
    this.dicho = true;
    if (this.state === 'intro') { Sound.mystic(); Voz.decir([RETO_FRASES.titulo, TIPOS[this.tipo].nombre, RETO_FRASES.explica]); }
    else if (this.state === 'turno') {
      var n = this.g.players[this.i].name;
      Voz.decir(this.simple && this.i === 0 ? [TIPOS[this.tipo].nombre, FRASES.turno(n)] : [FRASES.turno(n)]);
    } else if (this.state === 'resultado') {
      Sound.win(); Particles.confetti(640, 300, 80);
      var ps = this.g.players;
      if (this.simple && ps.length === 1) Voz.decir([this.puntos[0] >= 0.999 ? FRASES.muyBien(ps[0].name) : FRASES.bien(ps[0].name)]);
      else if (this.simple && this.ganadores.length > 1) Voz.decir(['¡Empate!']);
      else Voz.decir(this.ganadores.length === 1 ? [RETO_FRASES.gana(this.ganadores[0].name)] : [RETO_FRASES.empate]);
    }
  }
  /* el resultado vuelve solo al tablero cuando Manolo termina de hablar (en modo simple, al pulsar) */
  if (!this.simple && this.state === 'resultado' && this.dicho && !this.ido && this.st > 3 && !Voz.hablando()) { this.ido = true; this.onEnd(); }
};
RetoScene.prototype.onPress = function () {
  if (this.st < 0.8) return;
  Voz.parar();
  if (this.state === 'intro') { this.state = 'turno'; this.st = 0; this.dicho = false; Sound.drum(); return; }
  if (this.state === 'turno') { this.jugar(); return; }
  if (this.state === 'resultado' && !this.ido) { this.ido = true; this.onEnd(); }
};
RetoScene.prototype.jugar = function () {
  var self = this, p = this.g.players[this.i];
  var G = new MINIJUEGOS[this.tipo](p, function (gems, passed) {
    if (!self.simple) p.gems += gems || 0;
    self.puntos[self.i] = passed ? 1 : (G.ultimoFrac || 0);
    self.i++;
    if (self.i >= self.g.players.length) self.terminar();
    else { self.state = 'turno'; }
    setScene(self);
  });
  G.reto = true;
  setScene(G);
  /* en el modo simple, las instrucciones solo se explican antes del primer jugador */
  if (this.simple && this.i > 0 && G.state === 'intro' && G.onPress) { Voz.parar(); G.onPress(); }
};
RetoScene.prototype.terminar = function () {
  var max = 0, i;
  for (i = 0; i < this.puntos.length; i++) max = Math.max(max, this.puntos[i]);
  this.ganadores = [];
  for (i = 0; i < this.puntos.length; i++) {
    if (this.puntos[i] >= max - 0.001) { this.ganadores.push(this.g.players[i]); if (!this.simple) this.g.players[i].gems += 3; }
  }
  this.state = 'resultado';
};
RetoScene.prototype.draw = function (c) {
  var t = this.t, ps = this.g.players;
  drawJungleBg(c, t);
  c.fillStyle = 'rgba(255,210,63,' + (0.08 + 0.05 * Math.sin(t * 3)) + ')'; c.fillRect(0, 0, W, H);
  drawWood(c, 240, 24, 800, 120, 26);
  text(c, this.simple ? TIPOS[this.tipo].nombre : RETO_FRASES.titulo, 640, 70, this.simple ? fitSize(c, TIPOS[this.tipo].nombre, 740, 50, true) : 54, '#ffd36b', { title: true, stroke: '#3a1e08', strokeW: 9 });
  text(c, this.simple ? 'Un minijuego' : TIPOS[this.tipo].nombre, 640, 118, 28, '#ffe9b0', { stroke: '#3a1e08', strokeW: 5 });
  drawParchment(c, 180, 170, 920, 450);
  var pie = '';
  if (this.state === 'intro') {
    drawTile(c, this.tipo, 640, 270, 110, 0);
    textParrafos(c, [RETO_FRASES.explica, 'Si llegas al final del minijuego, ¡mejor que mejor!'], 640, 350, 560, 760, 32, '#3a1e08');
    pie = 'Pulsa para empezar el reto';
  } else if (this.state === 'turno') {
    var p = ps[this.i];
    drawCharacter(c, p.id, 640, 520, 1.25, { t: t, pose: 'wave' });
    text(c, '¡Le toca a ' + p.name + '!', 640, 240, 48, '#7a3b10', { title: true });
    pie = 'Pulsa para jugar';
  } else {
    var orden = [];
    for (var i = 0; i < ps.length; i++) orden.push(i);
    var self = this;
    orden.sort(function (a, b) { return self.puntos[b] - self.puntos[a]; });
    var h = Math.min(80, 360 / ps.length);
    for (var k = 0; k < orden.length; k++) {
      var j = orden[k], y = 215 + k * h, gana = this.ganadores.indexOf(ps[j]) >= 0, pt = this.puntos[j];
      drawPortrait(c, ps[j].id, 270, y + h / 2, Math.min(30, h * 0.4), t);
      text(c, ps[j].name, 320, y + h / 2, 28, '#3a1e08', { align: 'left', bold: true });
      c.fillStyle = 'rgba(122,59,16,0.18)'; rr(c, 470, y + h / 2 - 16, 440, 32, 16); c.fill();
      c.fillStyle = gana ? '#f1c40f' : '#7fb8e0'; rr(c, 470, y + h / 2 - 16, Math.max(32, 440 * pt), 32, 16); c.fill();
      text(c, Math.round(pt * 100) + ' %', 690, y + h / 2, 22, '#3a1e08', { bold: true });
      if (gana && this.simple) { drawStar(c, 950, y + h / 2, 22, '#ffd23f'); outline(c, 2); }
      if (gana && !this.simple) { drawStar(c, 950, y + h / 2, 22, '#ffd23f'); outline(c, 2); text(c, '+3', 1000, y + h / 2, 26, '#7a3b10', { title: true }); drawGem(c, 1040, y + h / 2, 12, '#2ee6c9'); }
    }
    var fin = this.simple && ps.length === 1 ? (this.puntos[0] >= 0.999 ? FRASES.muyBien(ps[0].name) : FRASES.bien(ps[0].name)) :
      (this.ganadores.length === 1 ? RETO_FRASES.gana(this.ganadores[0].name) : '¡Empate!');
    text(c, fin, 640, 590, 36, '#b4521a', { title: true });
    pie = this.simple ? 'Pulsa para elegir otro minijuego' : 'Pulsa para volver al tablero';
  }
  if (this.st > 0.8) {
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
    text(c, pie, 640, 672, 30, '#fff', { stroke: '#1b2a12', strokeW: 6 });
    c.globalAlpha = 1;
  }
};
