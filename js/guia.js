'use strict';
/* Manolo, el guía del tablero: un loro explorador con salacot.
   Al terminar cada minijuego, el jugador llega hasta él y Manolo le hace la pregunta.
   Para cambiar de guía (otro animal, un explorador…), basta con cambiar GUIA y drawGuia. */

var GUIA = { nombre: 'Manolo', quien: 'el loro explorador' };

function drawManolo(c, x, y, s, t, o) {
  o = o || {};
  var flap = o.flap ? Math.sin(t * 18) * 0.7 : Math.sin(t * 2) * 0.05;
  var bob = Math.sin(t * 2.4) * 2;
  c.save(); c.translate(x, y); c.scale(s * (o.facing || -1), s);
  /* cola */
  var tails = [['#1e63c7', 6], ['#e53935', 0], ['#fdd835', -6]];
  for (var i = 0; i < tails.length; i++) {
    c.fillStyle = tails[i][0];
    c.beginPath(); c.moveTo(-4 + tails[i][1], -36); c.lineTo(14 + tails[i][1] * 1.5, 46); c.lineTo(26 + tails[i][1], 42); c.lineTo(10, -36); c.closePath();
    c.fill(); outline(c, 1.8);
  }
  c.translate(0, bob);
  /* patas */
  c.fillStyle = '#8d8d8d';
  for (var p = -1; p <= 1; p += 2) { ellipse(c, p * 8 - 2, -2, 7, 4); c.fill(); outline(c, 1.5); }
  /* cuerpo */
  var cg = c.createRadialGradient(-6, -66, 4, 0, -52, 44);
  cg.addColorStop(0, '#ff6a5c'); cg.addColorStop(0.6, '#e53935'); cg.addColorStop(1, '#b71c1c');
  c.fillStyle = cg; ellipse(c, 0, -52, 28, 40); c.fill(); outline(c, 2.4);
  c.fillStyle = '#ff7043'; ellipse(c, -8, -46, 14, 26); c.fill();
  /* ala */
  c.save(); c.translate(8, -78); c.rotate(-0.25 - flap);
  c.fillStyle = '#fdd835'; ellipse(c, 6, 24, 16, 30); c.fill(); outline(c, 2);
  c.save(); ellipse(c, 6, 24, 16, 30); c.clip();
  c.fillStyle = '#43a047'; c.fillRect(-12, 30, 40, 10);
  c.fillStyle = '#1e63c7'; c.fillRect(-12, 40, 40, 30);
  c.restore();
  ellipse(c, 6, 24, 16, 30); outline(c, 2);
  c.restore();
  /* cabeza */
  var hy = -104;
  var hg = c.createRadialGradient(-10, hy - 10, 3, -4, hy, 30);
  hg.addColorStop(0, '#ff6a5c'); hg.addColorStop(0.6, '#e53935'); hg.addColorStop(1, '#b71c1c');
  c.fillStyle = hg; ellipse(c, -4, hy, 25, 24); c.fill(); outline(c, 2.4);
  c.fillStyle = '#fff4ea'; ellipse(c, -14, hy - 1, 11, 10); c.fill();
  c.strokeStyle = 'rgba(120,60,40,0.5)'; c.lineWidth = 1;
  for (var l = 0; l < 3; l++) { c.beginPath(); c.moveTo(-22, hy + 2 + l * 3); c.lineTo(-10, hy + 4 + l * 3); c.stroke(); }
  var blink = (t % 3.2) < 0.12;
  if (blink) { limb(c, -19, hy - 3, -11, hy - 3, 2.4, OUT); }
  else {
    c.fillStyle = '#111'; ellipse(c, -15, hy - 3, 4, 4.4); c.fill();
    c.fillStyle = '#fff'; ellipse(c, -16.3, hy - 4.5, 1.5, 1.5); c.fill();
  }
  /* pico */
  var open = o.talk ? Math.abs(Math.sin(t * 14)) * 5 : 0;
  c.fillStyle = '#3a3a3a';
  c.beginPath(); c.moveTo(-24, hy + 6 + open); c.quadraticCurveTo(-34, hy + 12 + open, -30, hy + 16 + open); c.quadraticCurveTo(-22, hy + 14 + open, -20, hy + 8); c.closePath(); c.fill(); outline(c, 1.6);
  c.fillStyle = '#f5ecd7';
  c.beginPath(); c.moveTo(-22, hy - 6); c.quadraticCurveTo(-48, hy - 6, -42, hy + 16); c.quadraticCurveTo(-38, hy + 8, -24, hy + 6); c.closePath(); c.fill(); outline(c, 2);
  /* salacot de explorador */
  c.fillStyle = '#c8a96a'; ellipse(c, -4, hy - 18, 34, 7); c.fill(); outline(c, 2);
  c.beginPath(); c.moveTo(-26, hy - 20); c.quadraticCurveTo(-24, hy - 46, -4, hy - 46); c.quadraticCurveTo(16, hy - 46, 18, hy - 20); c.closePath();
  c.fillStyle = '#d9bd80'; c.fill(); outline(c, 2);
  c.fillStyle = '#6b4426'; c.fillRect(-25, hy - 26, 42, 5);
  c.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(c, -12, hy - 38, 6, 3, -0.4); c.fill();
  c.restore();
}
function drawGuia(c, x, y, s, t, o) { drawManolo(c, x, y, s, t, o); }

/* Bocadillo de cómic con su piquito apuntando a (tx, ty). */
function drawBubble(c, x, y, w, h, tx, ty, msg, size) {
  c.fillStyle = 'rgba(0,0,0,0.25)'; rr(c, x + 5, y + 7, w, h, 22); c.fill();
  c.fillStyle = '#fffdf5';
  c.beginPath(); c.moveTo(clamp(tx, x + 40, x + w - 40) - 18, y + h - 2); c.lineTo(tx, ty); c.lineTo(clamp(tx, x + 40, x + w - 40) + 18, y + h - 2); c.closePath(); c.fill();
  c.lineWidth = 4; c.strokeStyle = OUT; c.stroke();
  rr(c, x, y, w, h, 22); c.fill(); c.stroke();
  c.fillStyle = '#fffdf5'; c.fillRect(clamp(tx, x + 40, x + w - 40) - 16, y + h - 6, 32, 8);
  textBlock(c, msg, x + w / 2, y + h / 2, w - 50, size || 28, '#3a1e08', { maxLines: 4 });
}

/* Escena corta entre el minijuego y la pregunta: el jugador llega hasta Manolo. */
function LlegadaScene(player, tipo, onGo) {
  this.p = player; this.tipo = tipo; this.onGo = onGo;
  this.t = 0; this.st = 0; this.walk = 1.8; this.said = false;
  this.d = new Dialogo();
}
LlegadaScene.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  if (!this.said && this.st >= this.walk) { this.said = true; Sound.mystic(); Particles.burst(930, 300, '#ffd23f', 16); this.d.decir(this.partes().join(' '), this.partes()); }
  if (this.said) this.d.update(dt);
  if (this.said && this.d.terminado() && !this.d.habla() && this.st > this.walk + 1) {
    this.espera = (this.espera || 0) + dt;
    if (this.espera > 1.2 && !this.ido) { this.ido = true; this.onGo(); }
  }
};
LlegadaScene.prototype.partes = function () {
  return [FRASES.bien(this.p.name), FRASES.superado(this.tipo), FRASES.sabras];
};
LlegadaScene.prototype.onPress = function () {
  if (this.st < this.walk) { this.st = this.walk; return; }
  if (this.said && !this.d.terminado()) { this.d.completar(); return; }
  if (this.st > this.walk + 0.5 && !this.ido) { this.ido = true; Voz.parar(); this.onGo(); }
};
LlegadaScene.prototype.draw = function (c) {
  var t = this.t, k = clamp(this.st / this.walk, 0, 1), arrived = k >= 1;
  drawJungleBg(c, t);
  c.fillStyle = '#4d7a2a'; c.fillRect(0, 640, W, 80);
  c.fillStyle = '#6b4a2a'; c.fillRect(0, 660, W, 60);
  /* rama donde está Manolo */
  c.strokeStyle = OUT; c.lineWidth = 26; c.lineCap = 'round';
  c.beginPath(); c.moveTo(W + 20, 380); c.quadraticCurveTo(1060, 400, 860, 420); c.stroke();
  c.strokeStyle = '#7a4a22'; c.lineWidth = 19; c.stroke();
  drawLeaf(c, 880, 420, 60, 2.6, '#3d8a2c'); drawLeaf(c, 1000, 400, 70, -2.4, '#2f6b22');
  drawGuia(c, 940, 410, 1.25, t, { flap: arrived && this.st < this.walk + 0.8, talk: arrived && this.d.habla() });
  /* el jugador llega andando */
  var px = lerp(-80, 620, easeOut(k));
  drawCharacter(c, this.p.id, px, 650, 1.05, { t: t, pose: arrived ? 'wave' : 'run', noProp: true });
  if (arrived) {
    drawBubble(c, 250, 50, 640, 190, 860, 280, ' ', 28);
    textBlock(c, this.d.texto() || ' ', 570, 145, 590, 30, '#3a1e08', { maxLines: 4 });
    if (this.st > this.walk + 0.5 && this.d.terminado()) {
      c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
      text(c, 'Pulsa para ver la pregunta', 640, 700, 26, '#fff', { stroke: '#1b2a12', strokeW: 5 });
      c.globalAlpha = 1;
    }
  }
};

/* ---------- La voz de Manolo ----------
   1) Grabaciones: frases grabadas con voz de persona (carpeta voz/, lista en js/voces.js).
      Funcionan en cualquier navegador, también en la Smart TV.
   2) Si una frase no está grabada, la voz del navegador (si tiene voz en español).
   3) Si no hay nada, Manolo «parlotea» con pitidos de loro mientras aparece el texto.
   Cada frase se pide como una lista de «partes»; cada parte es una grabación.
   Para grabar las frases nuevas: herramientas/LEEME.md */
var Voz = {
  voz: null, buscada: false, cola: [], audio: null, fuente: null, panelKey: null, panelT: 0,
  disponible: function () {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return false;
    if (!this.voz || !this.buscada) this.buscar();
    return !!this.voz;
  },
  buscar: function () {
    var vs = window.speechSynthesis.getVoices() || [], mejor = null;
    for (var i = 0; i < vs.length; i++) {
      var l = (vs[i].lang || '').toLowerCase().replace('_', '-');
      if (l.indexOf('es') !== 0) continue;
      if (!mejor) mejor = vs[i];
      if (l === 'es-es' && (mejor.lang || '').toLowerCase().replace('_', '-') !== 'es-es') mejor = vs[i];
    }
    this.voz = mejor; this.buscada = vs.length > 0;
  },
  hablando: function () {
    if (this.audio || this.cargando) return true;
    if (Sound.ac && Sound.ac.currentTime < this.finVoz) return true;
    try { return !!(window.speechSynthesis && window.speechSynthesis.speaking); } catch (e) { return false; }
  },
  /* partes: texto o lista de textos (o 'num:12' para un número). texto: lo que se lee si no hay grabación. */
  decir: function (partes, texto) {
    if (typeof partes === 'string') partes = [partes];
    if (window.VOZ_LOG) for (var r = 0; r < partes.length; r++) window.VOZ_LOG[partes[r]] = 1;
    this.parar();
    this.fuente = 'otro';
    if (Sound.muted) return false;
    var srcs = this.archivos(partes);
    if (srcs.length) {
      if (Sound.ac) this.tocarWebAudio(srcs);
      else this.tocarElementos(srcs);
      return true;
    }
    if (!this.disponible()) return false;
    try {
      if (!texto) {
        var ts = [];
        for (var j = 0; j < partes.length; j++) ts.push(partes[j].indexOf('num:') === 0 ? partes[j].substring(4) : partes[j]);
        texto = ts.join(' ');
      }
      var u = new SpeechSynthesisUtterance(texto.replace(/[«»]/g, ''));
      u.voice = this.voz; u.lang = this.voz.lang; u.pitch = 1.3; u.rate = 1.0; u.volume = 1;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  },
  archivos: function (partes) {
    var out = [];
    /* versión de las grabaciones: al volver a grabarlas, súbela para que la TV no use las viejas guardadas */
    var v = location.protocol === 'file:' ? '' : '?v=' + VOZ_VERSION;
    for (var i = 0; i < partes.length; i++) { var src = window.VOCES && VOCES[partes[i]]; if (src) out.push(src + v); }
    return out;
  },
  /* --- Reproducción con WebAudio: carga todos los trozos y los encadena sin huecos. --- */
  buffers: {}, orden: [], fuentes: [], finVoz: 0, turno: 0, cargando: false, salida: null,
  cargar: function (src, cb) {
    var self = this;
    if (this.buffers[src]) { cb(this.buffers[src]); return; }
    var x;
    try { x = new XMLHttpRequest(); x.open('GET', src, true); x.responseType = 'arraybuffer'; } catch (e) { cb(null); return; }
    x.onload = function () {
      if (x.status !== 200 && x.status !== 0 || !x.response) { cb(null); return; }
      try {
        Sound.ac.decodeAudioData(x.response, function (b) { self.guardar(src, b); cb(b); }, function () { cb(null); });
      } catch (e) { cb(null); }
    };
    x.onerror = function () { cb(null); };
    try { x.send(); } catch (e) { cb(null); }
  },
  guardar: function (src, b) {
    if (!this.buffers[src]) { this.orden.push(src); this.buffers[src] = b; }
    while (this.orden.length > 60) delete this.buffers[this.orden.shift()];
  },
  /* Carga frases por adelantado para que suenen al momento cuando toquen. */
  precargar: function (partes) {
    if (!Sound.ac) return;
    var srcs = this.archivos(typeof partes === 'string' ? [partes] : partes);
    for (var i = 0; i < srcs.length; i++) this.cargar(srcs[i], function () {});
  },
  tocarWebAudio: function (srcs) {
    var self = this, turno = ++this.turno, bufs = [], faltan = srcs.length, fallo = false;
    this.cargando = true;
    var listo = function () {
      if (turno !== self.turno) return;
      self.cargando = false;
      if (fallo) { self.tocarElementos(srcs); return; }
      var ac = Sound.ac;
      if (!self.salida) {
        /* la voz de Manolo, más fuerte; un compresor evita que se distorsione */
        self.salida = ac.createGain(); self.salida.gain.value = 2.2;
        var comp = ac.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
        self.salida.connect(comp); comp.connect(ac.destination);
      }
      var t = ac.currentTime + 0.04;
      for (var i = 0; i < bufs.length; i++) {
        var n = ac.createBufferSource(); n.buffer = bufs[i]; n.connect(self.salida); n.start(t);
        self.fuentes.push(n); t += bufs[i].duration + 0.12;
        /* las grabaciones llevan 0,25 s de silencio delante y 0,4 s detrás (para la TV):
           entre trozos seguidos se solapan esos silencios para que no haya pausas largas */
        if (i < bufs.length - 1) t -= 0.6;
      }
      self.finVoz = t;
    };
    for (var i = 0; i < srcs.length; i++) {
      (function (k) {
        self.cargar(srcs[k], function (b) {
          if (b) bufs[k] = b; else fallo = true;
          if (--faltan === 0) listo();
        });
      })(i);
    }
  },
  /* Plan B (sin WebAudio, o si no se pudo cargar): elementos <audio>, uno detrás de otro. */
  tocarElementos: function (srcs) {
    var cola = [];
    for (var i = 0; i < srcs.length; i++) { var a = new Audio(srcs[i]); a.preload = 'auto'; cola.push(a); }
    this.cola = cola; this.siguiente();
  },
  siguiente: function () {
    var a = this.cola.shift(), self = this;
    this.audio = a || null;
    if (!a) return;
    var fin = function () { if (self.audio === a) self.siguiente(); };
    a.onended = fin; a.onerror = fin;
    /* si hay otro trozo detrás, se salta el silencio final de este (ver tocarWebAudio) */
    a.ontimeupdate = function () { if (self.cola.length && a.duration && a.duration - a.currentTime < 0.3) { a.ontimeupdate = null; fin(); } };
    try {
      var pr = a.play();
      if (pr && pr.catch) pr.catch(fin);
    } catch (e) { fin(); }
  },
  parar: function () {
    this.turno++; this.cargando = false;
    for (var i = 0; i < this.fuentes.length; i++) { try { this.fuentes[i].stop(0); } catch (e) { /* ya parado */ } }
    this.fuentes = []; this.finVoz = 0;
    if (this.audio) { try { this.audio.pause(); } catch (e) { /* nada */ } }
    this.audio = null; this.cola = [];
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* sin voz */ }
  },
  /* Paneles de los minijuegos: se leen una vez al aparecer y la voz se corta al quitarlos.
     En las instrucciones se lee todo; en los de fallo y final, el título y lo que no cambia. */
  panel: function (titulo, lineas, todo) {
    this.panelT = Date.now(); this.panelF = Game.frames || 0;
    var key = titulo + '|' + lineas.join('|');
    if (key === this.panelKey) return;
    this.panelKey = key;
    this.decir([titulo].concat(todo ? lineas : lineas.slice(1)), [titulo].concat(lineas).join('. '));
    this.fuente = 'panel';
  },
  nuevaEscena: function () { this.panelKey = null; },
  /* pitido de loro para cuando no hay voz */
  parloteo: function () { Sound.tone(rand(900, 1500), 0.05, 'square', 0.035, rand(700, 1800)); }
};
if (window.speechSynthesis) {
  try { window.speechSynthesis.onvoiceschanged = function () { Voz.buscar(); }; } catch (e) { /* sin voz */ }
}
setInterval(function () {
  /* el cartel ya no se dibuja (han pulsado para seguir): se calla */
  if (Voz.fuente === 'panel' && (Game.frames || 0) - Voz.panelF > 2 && Date.now() - Voz.panelT > 120) { Voz.parar(); Voz.fuente = null; }
}, 150);

/* Frases que dice Manolo y que dependen de datos del juego (nombres, pruebas…). */
var VOZ_VERSION = 2;
var FRASES = {
  turno: function (n) { return '¡Turno de ' + n + '!'; },
  bien: function (n) { return '¡Bien hecho, ' + n + '!'; },
  superado: function (tipo) { return 'Has superado «' + (TIPOS[tipo] ? TIPOS[tipo].nombre : 'la prueba') + '».'; },
  sabras: '¿Sabrás responder a mi pregunta?',
  muyBien: function (n) { return '¡Muy bien, ' + n + '!'; },
  correcto: '¡Correcto!', casi: '¡Casi! La respuesta era',
  ganas3: 'Ganas 3 huevos de chocolate.', superada: '¡Prueba superada!', ohNo: '¡Oh, no!', sinIntentos: '¡Sin intentos!',
  centro: '¡Centro de la selva!',
  ruleta: '¿Qué prueba te tocará?',
  llegado: function (n) { return '¡' + n + ' ha llegado al centro!'; },
  grito: '¡Gritad todos juntos: «¡MANOLO\'S ADVENTURE!»',
  trampa: function (tipo) { return '¡Trampa! ' + TIPOS[tipo].nombre; },
  sigueEnredado: function (n) { return n + ' sigue ' + (n === 'Mami' || n === 'Adelyn' ? 'atrapada' : 'atrapado') + ' en las lianas y pierde este turno.'; },
  monosNada: 'Los monos buscan huevos de chocolate en tu mochila… ¡pero no tienes ninguno! Esta vez te libras.',
  ops: { '+': 'más', '-': 'menos', '−': 'menos', '×': 'por', '÷': 'entre' }
};
/* Lee una operación como «12 + 5 = ?» con grabaciones de números (hasta 100). */
function partesOperacion(str) {
  var m = /^(\d+) ([+\-−×÷]) (\d+) = \?$/.exec(str || '');
  if (!m || +m[1] > 100 || +m[3] > 100) return [];
  return ['num:' + m[1], FRASES.ops[m[2]], 'num:' + m[3]];
}
/* Todas las frases fijas (para grabarlas). Las de los minijuegos se recogen jugando. */
function frasesVoz() {
  var f = [], i, k, t;
  for (i = 0; i < INTRO_PAGINAS.length; i++) f.push(INTRO_PAGINAS[i].msg);
  for (k in CHARS) {
    var n = CHARS[k].name;
    f.push(FRASES.turno(n), FRASES.bien(n), FRASES.muyBien(n), FRASES.llegado(n), FRASES.sigueEnredado(n));
  }
  for (t in TIPOS) {
    if (TIPOS[t].normal) continue;
    if (TIPOS[t].trampa) f.push(FRASES.trampa(t)); else { f.push(TIPOS[t].nombre, FRASES.superado(t)); }
  }
  for (t in RIMAS) for (i = 0; i < RIMAS[t].length; i++) f.push(RIMAS[t][i]);
  f.push(FRASES.sabras, FRASES.correcto, FRASES.casi, FRASES.ganas3, FRASES.superada, FRASES.ohNo,
    FRASES.sinIntentos, FRASES.centro, FRASES.ruleta, '¡Enredado!', FRASES.grito, FRASES.monosNada, 'más', 'menos', 'por', 'entre');
  for (i = 0; i < ICONOS.length; i++) {
    var ic = ICONOS[i], cu = ic.f ? '¿Cuántas ' : '¿Cuántos ';
    f.push(cu + ic.pl + ' hay?', cu + ic.pl + ' hay en total?');
  }
  f.push('¡Preparados!', '¡Listos!', '¡Ya!');
  f.push('¿Cuánto es?', '¿Cuánto es? (¡ojo con el orden!)', 'Elige la palabra que falta:', '¡Puedes pedir ayuda a tus hermanos!');
  for (i = 0; i <= 100; i++) f.push('num:' + i);
  for (k in MINIJUEGOS) if (MINIJUEGOS[k].frases) f = f.concat(MINIJUEGOS[k].frases);
  if (window.SORPRESAS) for (k in SORPRESAS) f.push(SORPRESAS[k].m);
  if (window.RETO_FRASES) {
    f.push(RETO_FRASES.titulo, RETO_FRASES.explica, RETO_FRASES.empate, '¡Fin del reto!', '¡Buen intento! Veremos quién llega más lejos.', '¡Reto completado! Veremos quién gana.');
    for (k in CHARS) f.push(RETO_FRASES.gana(CHARS[k].name));
    f.push('¡Empate!');
  }
  if (window.ELEGIR_FRASE) f.push(ELEGIR_FRASE);
  if (window.ENTRADA_FRASE) f.push(ENTRADA_FRASE);
  return f;
}

/* Texto que va apareciendo letra a letra, con voz o parloteo. */
function Dialogo() { this.msg = ''; this.st = 0; this.conVoz = false; this.ult = 0; }
Dialogo.prototype.decir = function (msg, partes) {
  this.msg = msg; this.st = 0; this.ult = 0;
  this.conVoz = Voz.decir(partes || [msg], msg);
};
Dialogo.prototype.update = function (dt) {
  this.st += dt;
  var n = this.letras();
  if (!this.conVoz && n < this.msg.length && n - this.ult >= 3) { this.ult = n; Voz.parloteo(); }
};
Dialogo.prototype.letras = function () { return Math.min(this.msg.length, Math.floor(this.st * 32)); };
Dialogo.prototype.terminado = function () { return this.letras() >= this.msg.length; };
Dialogo.prototype.completar = function () { this.st = this.msg.length / 32 + 0.01; };
Dialogo.prototype.texto = function () { return this.msg.substring(0, this.letras()); };
Dialogo.prototype.habla = function () { return !this.terminado() || (this.conVoz && Voz.hablando()); };

/* ---------- Presentación de Manolo al empezar la partida ---------- */
var INTRO_VISTA = false;
var INTRO_PAGINAS = [
  { msg: '¡Hola, aventureros! Soy Manolo, el loro explorador. ¡Bienvenidos a mi selva mágica!', dibujo: 'hola' },
  { msg: 'Para ganar hay que llegar al huevo de oro del centro del tablero. Jugáis por turnos: cada uno tira el dado y avanza.', dibujo: 'dado' },
  { msg: 'Cada casilla es un minijuego diferente: dinosaurios, cangrejos, esquí, ballet… ¡Y en las casillas moradas, enigmas para pensar!', dibujo: 'casillas' },
  { msg: 'Solo necesitáis un botón: tocar la pantalla, la barra espaciadora o el OK del mando de la tele.', dibujo: 'boton' },
  { msg: 'En cada minijuego tenéis tres intentos. Si fallas los tres, retrocedes: los niños, una casilla; Mami y Papi, tres.', dibujo: 'intentos' },
  { msg: 'Cuando superéis una prueba, venid a buscarme: os haré una pregunta de mates o de francés. ¡Con los huevos de chocolate que ganéis tendréis un buen tesoro!', dibujo: 'pregunta' },
  { msg: '¡Y cuidado con las casillas rojas! Son trampas: arenas movedizas, monos traviesos y lianas enredadas.', dibujo: 'trampas' },
  { msg: '¿Preparados? ¡Que empiece la aventura!', dibujo: 'fin' }
];

function IntroScene(onDone) {
  this.onDone = onDone; this.t = 0; this.pag = 0; this.pst = 0;
  this.d = new Dialogo();
  this.skip = { x: 1040, y: 640, w: 200, h: 56, color: '#7a5a3a' };
  this.empezar();
}
IntroScene.prototype.empezar = function () {
  this.pst = 0;
  this.d.decir(INTRO_PAGINAS[this.pag].msg);
  if (INTRO_PAGINAS[this.pag + 1]) Voz.precargar(INTRO_PAGINAS[this.pag + 1].msg);
  Sound.swish();
};
IntroScene.prototype.update = function (dt) { this.t += dt; this.pst += dt; this.d.update(dt); };
IntroScene.prototype.terminar = function () {
  Voz.parar();
  INTRO_VISTA = true;
  Sound.drum();
  this.onDone();
};
IntroScene.prototype.onPress = function () {
  if (!this.d.terminado()) { this.d.completar(); return; }
  if (this.pst < 0.4) return;
  if (this.pag >= INTRO_PAGINAS.length - 1) { this.terminar(); return; }
  this.pag++; Sound.click(); this.empezar();
};
IntroScene.prototype.onTap = function (x, y) {
  if (hitBtn(this.skip, x, y)) { this.terminar(); return true; }
  this.onPress(); return true;
};
IntroScene.prototype.onKey = function (k) {
  if (k === 'Escape' || k === 'Back' || k === 'Backspace') { this.terminar(); return true; }
  return false;
};
IntroScene.prototype.draw = function (c) {
  var t = this.t, pg = INTRO_PAGINAS[this.pag];
  drawJungleBg(c, t);
  c.fillStyle = 'rgba(10,25,8,0.25)'; c.fillRect(0, 0, W, H);
  /* rama y Manolo grande */
  c.strokeStyle = OUT; c.lineWidth = 34; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-30, 520); c.quadraticCurveTo(200, 540, 420, 500); c.stroke();
  c.strokeStyle = '#7a4a22'; c.lineWidth = 25; c.stroke();
  drawLeaf(c, 400, 500, 80, -0.6, '#3d8a2c'); drawLeaf(c, 60, 520, 90, 2.4, '#2f6b22');
  drawGuia(c, 250, 520, 2.3, t, { talk: this.d.habla(), flap: this.pst < 0.6 || pg.dibujo === 'hola' && this.d.habla(), facing: -1 });
  /* bocadillo con el texto que va apareciendo */
  drawBubble(c, 470, 40, 770, 250, 420, 300, ' ', 30);
  textBlock(c, this.d.texto() || ' ', 855, 165, 700, 32, '#3a1e08', { maxLines: 5 });
  /* dibujo de la página */
  this.drawDibujo(c, pg.dibujo, 855, 455, t);
  /* puntos de página */
  for (var i = 0; i < INTRO_PAGINAS.length; i++) {
    c.fillStyle = i === this.pag ? '#ffd23f' : 'rgba(255,255,255,0.45)';
    ellipse(c, 640 - (INTRO_PAGINAS.length - 1) * 14 + i * 28, 668, i === this.pag ? 9 : 6, i === this.pag ? 9 : 6); c.fill();
  }
  if (this.d.terminado() && this.pst > 0.4) {
    c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5);
    text(c, this.pag >= INTRO_PAGINAS.length - 1 ? '¡Pulsa para empezar!' : 'Pulsa para seguir', 640, 628, 28, '#fff', { stroke: '#1b2a12', strokeW: 6 });
    c.globalAlpha = 1;
  }
  drawBtn(c, this.skip, false, t);
  text(c, 'Saltar ▶', this.skip.x + this.skip.w / 2, this.skip.y + this.skip.h / 2, 24, '#fff', { stroke: 'rgba(40,20,5,0.8)', strokeW: 4 });
};
IntroScene.prototype.drawDibujo = function (c, cual, x, y, t) {
  c.save(); c.translate(x, y);
  var i;
  if (cual === 'hola') {
    var ids = ['adelyn', 'ewan', 'ander', 'mami', 'papi'];
    for (i = 0; i < ids.length; i++) drawCharacter(c, ids[i], (i - 2) * 120, 150 - Math.max(0, Math.sin(t * 3 + i)) * 10, 0.75, { t: t + i, pose: 'wave', noFx: true });
  } else if (cual === 'dado') {
    drawDie(c, -120, 20, 110, 1 + Math.floor(t * 2) % 6, Math.sin(t * 3) * 0.2);
    c.fillStyle = '#123d1a'; ellipse(c, 120, 20, 70, 70); c.fill();
    c.strokeStyle = '#c9a24a'; c.lineWidth = 8; c.stroke();
    drawGem(c, 120, 20, 34 + Math.sin(t * 4) * 4, '#5ef2d0');
  } else if (cual === 'casillas') {
    var tp = ['trex', 'cangrejos', 'esqui', 'ballet', 'pesca', 'halloween'];
    for (i = 0; i < tp.length; i++) drawTile(c, tp[i], (i - 2.5) * 88, Math.sin(t * 3 + i) * 8, 72, Math.sin(t + i) * 0.1);
  } else if (cual === 'boton') {
    var p = (t % 1) < 0.25;
    c.fillStyle = '#3a1e08'; rr(c, -110, -40 + 10, 220, 90, 26); c.fill();
    c.fillStyle = p ? '#e0892b' : '#ffb347'; rr(c, -100, p ? -26 : -40, 200, 80, 22); c.fill();
    c.lineWidth = 5; c.strokeStyle = OUT; c.stroke();
    text(c, 'OK', 0, p ? 14 : 0, 44, '#fff', { stroke: '#7a3a08', strokeW: 6 });
  } else if (cual === 'intentos') {
    for (i = 0; i < 3; i++) {
      var on = i < 3 - Math.floor(t % 4);
      c.fillStyle = on ? '#e53950' : 'rgba(255,255,255,0.35)';
      c.save(); c.translate((i - 1) * 110, 0); c.scale(2.4, 2.4);
      c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-26, -4, -12, -24, 0, -10); c.bezierCurveTo(12, -24, 26, -4, 0, 12); c.fill();
      c.lineWidth = 1.6; c.strokeStyle = OUT; c.stroke(); c.restore();
    }
  } else if (cual === 'pregunta') {
    drawParchment(c, -200, -70, 400, 150);
    text(c, '12 + 5 = ?', 0, -20, 44, '#3a1e08', { bold: true });
    text(c, 'Le pluriel de « cheval » ?', 0, 35, 26, '#7a4a22');
    for (i = 0; i < 3; i++) drawGem(c, 240 + i * 0, -40 + i * 45, 18, ['#5ef2d0', '#ff6fa8', '#ffd23f'][i]);
  } else if (cual === 'trampas') {
    var tr = ['arenas', 'monos', 'lianas'];
    for (i = 0; i < tr.length; i++) drawTile(c, tr[i], (i - 1) * 120, Math.sin(t * 4 + i) * 6, 90, 0);
  } else if (cual === 'fin') {
    for (i = 0; i < 5; i++) drawStar(c, (i - 2) * 90, Math.sin(t * 4 + i) * 14, 26, '#ffd23f');
  }
  c.restore();
};
