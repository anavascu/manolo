'use strict';
/* Motor básico: lienzo escalado, entrada (táctil, ratón, teclado y mando de TV),
   sonido sintetizado, partículas y utilidades de dibujo. */

var W = 1280, H = 720;
var canvas = document.getElementById('juego');
var ctx = canvas.getContext('2d');
var view = { scale: 1, ox: 0, oy: 0, dpr: 1 };

function resize() {
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var w = window.innerWidth, h = window.innerHeight;
  /* en modo ligero se dibuja a 1280x720 como mucho y el navegador lo amplía (mucho menos trabajo) */
  if (window.LIGERO) dpr = Math.min(dpr, 1 / Math.max(0.01, Math.min(w / W, h / H)));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
  view.dpr = dpr;
  view.scale = Math.min(w / W, h / H);
  view.ox = (w - W * view.scale) / 2;
  view.oy = (h - H * view.scale) / 2;
}
window.addEventListener('resize', resize);
resize();

/* ---------- Utilidades ---------- */
function rand(a, b) { return a + Math.random() * (b - a); }
function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function shuffle(arr) {
  for (var i = arr.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOut(t) { return 1 - Math.pow(1 - clamp(t, 0, 1), 3); }

/* ---------- Formas ---------- */
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ellipse(c, x, y, rx, ry, rot) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2);
}
function limb(c, x1, y1, x2, y2, w, color) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

/* ---------- Texto ---------- */
var FONT = '"Trebuchet MS", "Segoe UI", "Helvetica Neue", Arial, sans-serif';
var FONT_TITLE = 'Georgia, "Times New Roman", serif';
function setFont(c, size, bold, title) {
  c.font = (bold === false ? '' : 'bold ') + size + 'px ' + (title ? FONT_TITLE : FONT);
}
function text(c, str, x, y, size, color, o) {
  o = o || {};
  setFont(c, size, o.bold, o.title);
  c.textAlign = o.align || 'center';
  c.textBaseline = o.base || 'middle';
  if (o.stroke) {
    c.lineJoin = 'round';
    c.lineWidth = o.strokeW || Math.max(3, size / 6);
    c.strokeStyle = o.stroke;
    c.strokeText(str, x, y);
  }
  c.fillStyle = color;
  c.fillText(str, x, y);
}
function wrapLines(c, str, maxW) {
  var parts = String(str).split('\n'), lines = [];
  for (var p = 0; p < parts.length; p++) {
    var words = parts[p].split(' '), line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (c.measureText(test).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = test;
    }
    lines.push(line);
  }
  return lines;
}
/* Texto en varias líneas, centrado verticalmente en y. Reduce el tamaño si no cabe. */
function textBlock(c, str, x, y, maxW, size, color, o) {
  o = o || {};
  var maxLines = o.maxLines || 4, lines;
  for (;;) {
    setFont(c, size, o.bold, o.title);
    lines = wrapLines(c, str, maxW);
    if (lines.length <= maxLines || size <= 14) break;
    size -= 2;
  }
  var lh = size * 1.22, y0 = y - (lines.length - 1) * lh / 2;
  for (var i = 0; i < lines.length; i++) {
    text(c, lines[i], x, y0 + i * lh, size, color, o);
  }
}
/* Varios párrafos, uno debajo de otro, dentro de la franja y0–y1 (sin pisarse).
   Si no caben, reduce el tamaño de letra. */
function textParrafos(c, paras, x, y0, y1, maxW, size, color, o) {
  o = o || {};
  var all, lh, gap, total;
  for (;;) {
    setFont(c, size, o.bold, o.title);
    all = []; lh = size * 1.22; gap = size * 0.55; total = 0;
    for (var i = 0; i < paras.length; i++) {
      if (!paras[i]) continue;
      var ls = wrapLines(c, paras[i], maxW);
      all.push(ls); total += ls.length * lh;
    }
    total += Math.max(0, all.length - 1) * gap;
    if (total <= y1 - y0 || size <= 14) break;
    size -= 2;
  }
  var y = y0 + (y1 - y0 - total) / 2 + lh / 2;
  for (var p = 0; p < all.length; p++) {
    for (var l = 0; l < all[p].length; l++) { text(c, all[p][l], x, y, size, color, o); y += lh; }
    y += gap;
  }
}
/* Ajusta el tamaño para que una línea quepa en maxW. */
function fitSize(c, str, maxW, size, title) {
  setFont(c, size, true, title);
  while (c.measureText(str).width > maxW && size > 16) { size -= 2; setFont(c, size, true, title); }
  return size;
}

/* ---------- Escenas y bucle ---------- */
var Game = { scene: null, t: 0 };
function setScene(s) {
  Game.scene = s;
  Particles.list.length = 0;
  if (s.enter) s.enter();
  if (window.Musica) Musica.escena(s);
  if (window.Voz) Voz.nuevaEscena();
}

/* ---------- Entrada ---------- */
var KEYCODES = { 13: 'Enter', 32: ' ', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown',
  27: 'Escape', 8: 'Back', 10009: 'Back', 461: 'Back', 77: 'm' };
function keyName(e) {
  if (KEYCODES[e.keyCode]) return KEYCODES[e.keyCode];
  var k = e.key || '';
  if (k === 'Spacebar') return ' ';
  if (k === 'Left' || k === 'Right' || k === 'Up' || k === 'Down') return 'Arrow' + k;
  return k;
}
/* Teclas que están pulsadas ahora mismo (para moverse mientras se mantienen). */
var Keys = {};
window.addEventListener('keyup', function (e) {
  var k = keyName(e);
  /* Algunos navegadores de TV (recién cargada la página) se quedan el keydown de las flechas
     y solo llega el keyup: entonces se trata aquí como una pulsación. */
  if (k.indexOf('Arrow') === 0 && !Keys[k] && !Visto[k]) { e.preventDefault(); pulsarTecla(k); }
  Visto[k] = false;
  Keys[k] = false;
  if ((k === ' ' || k === 'Enter') && Game.scene && Game.scene.onRelease) Game.scene.onRelease();
});
/* Soltar el botón (para los juegos de mantener pulsado). */
function onRelease() { if (Game.scene && Game.scene.onRelease) Game.scene.onRelease(); }
window.addEventListener('blur', function () { Keys = {}; Puntero.abajo = false; });
var Visto = {};
function pulsarTecla(k) {
  var s = Game.scene;
  if (!s) return;
  if (s.onKey && s.onKey(k)) return;
  if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { if (s.onPress) s.onPress(); }
}
window.addEventListener('keydown', function (e) {
  var k = keyName(e);
  Keys[k] = true; Visto[k] = true; Entrada.tecla = true;
  Sound.unlock();
  if (k === 'm' || k === 'M') { Sound.toggle(); return; }
  if (k.indexOf('Arrow') === 0 || k === ' ' || k === 'Enter' || k === 'Back') e.preventDefault();
  if (e.repeat) return;
  pulsarTecla(k);
}, true);
/* Que el juego tenga el foco del teclado (mando) nada más abrirse, también al recargar. */
/* Si ha llegado alguna tecla o algún toque (para el aviso de la portada). */
var Entrada = { tecla: false, toque: false };
function enfocar() {
  try {
    window.focus(); canvas.focus();
    var a = document.activeElement;
    if (a !== canvas) { var f = document.getElementById('foco'); if (f) f.focus(); }
  } catch (e) { /* nada */ }
}
window.addEventListener('load', enfocar);
window.addEventListener('pageshow', enfocar);
document.addEventListener('visibilitychange', function () { if (!document.hidden) enfocar(); });
canvas.addEventListener('blur', function () {
  setTimeout(function () { var a = document.activeElement; if (!a || a === document.body) enfocar(); }, 0);
});

var MUTE = { x: 1238, y: 38 };
/* Dónde se está tocando la pantalla (para conducir manteniendo el dedo a un lado). */
var Puntero = { abajo: false, x: 0, y: 0 };
function moverPuntero(cx, cy) { Puntero.x = (cx - view.ox) / view.scale; Puntero.y = (cy - view.oy) / view.scale; }
/* -1 izquierda, 1 derecha, 0 recto: flechas (teclado o mando) o dedo en una mitad de la pantalla. */
function direccion() {
  var d = 0;
  if (Keys.ArrowLeft) d -= 1;
  if (Keys.ArrowRight) d += 1;
  if (!d && Puntero.abajo) d = Puntero.x < W / 2 ? -1 : 1;
  return d;
}
function onPointer(cx, cy) {
  Sound.unlock(); Entrada.toque = true;
  try { canvas.focus(); } catch (e) { /* nada */ }
  moverPuntero(cx, cy); Puntero.abajo = true;
  var p = { x: (cx - view.ox) / view.scale, y: (cy - view.oy) / view.scale };
  if (Math.abs(p.x - MUTE.x) < 34 && Math.abs(p.y - MUTE.y) < 34) { Sound.toggle(); return; }
  var s = Game.scene;
  if (!s) return;
  if (s.onTap && s.onTap(p.x, p.y)) return;
  if (s.onPress) s.onPress();
}
if (window.PointerEvent) {
  canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); onPointer(e.clientX, e.clientY); });
  window.addEventListener('pointermove', function (e) { if (Puntero.abajo) moverPuntero(e.clientX, e.clientY); });
  window.addEventListener('pointerup', function () { Puntero.abajo = false; onRelease(); });
  window.addEventListener('pointercancel', function () { Puntero.abajo = false; onRelease(); });
} else {
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault(); var t = e.changedTouches[0]; onPointer(t.clientX, t.clientY);
  }, { passive: false });
  canvas.addEventListener('mousedown', function (e) { onPointer(e.clientX, e.clientY); });
  canvas.addEventListener('touchmove', function (e) { var t = e.changedTouches[0]; moverPuntero(t.clientX, t.clientY); }, { passive: true });
  window.addEventListener('touchend', function () { Puntero.abajo = false; onRelease(); });
  window.addEventListener('mouseup', function () { Puntero.abajo = false; onRelease(); });
}

/* Navegación por menús con flechas. Devuelve el nuevo índice o -1. */
function navIndex(i, n, k, disabled) {
  var d = (k === 'ArrowRight' || k === 'ArrowDown') ? 1 : ((k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 0);
  if (!d) return -1;
  var j = i;
  for (var s = 0; s < n; s++) {
    j = (j + d + n) % n;
    if (!disabled || !disabled(j)) return j;
  }
  return i;
}

/* ---------- Sonido (sintetizado, sin archivos) ---------- */
var Sound = {
  ac: null, master: null, muted: false,
  unlock: function () {
    if (!this.ac) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ac = new AC();
        this.master = this.ac.createGain();
        this.master.gain.value = 0.7;
        this.master.connect(this.ac.destination);
      } catch (e) { this.ac = null; return; }
    }
    if (this.ac.state === 'suspended') this.ac.resume();
  },
  toggle: function () {
    this.muted = !this.muted;
    if (this.muted && window.Voz) Voz.parar();
    try { localStorage.setItem('selva_silencio', this.muted ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
  },
  tone: function (f, d, type, vol, f2, delay) {
    if (!this.ac || this.muted) return;
    var t = this.ac.currentTime + (delay || 0);
    var o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + d + 0.05);
  },
  noise: function (d, vol, freq, delay) {
    if (!this.ac || this.muted) return;
    var t = this.ac.currentTime + (delay || 0);
    var len = Math.floor(this.ac.sampleRate * d);
    var buf = this.ac.createBuffer(1, len, this.ac.sampleRate), data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    var src = this.ac.createBufferSource(); src.buffer = buf;
    var f = this.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 800;
    var g = this.ac.createGain();
    g.gain.setValueAtTime(vol || 0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + d + 0.05);
  },
  jump: function () { this.tone(330, 0.18, 'square', 0.07, 660); },
  gem: function () { this.tone(988, 0.09, 'triangle', 0.16); this.tone(1319, 0.16, 'triangle', 0.16, null, 0.08); },
  hit: function () { this.noise(0.25, 0.35, 500); this.tone(180, 0.25, 'sawtooth', 0.09, 70); },
  roar: function () { this.noise(0.9, 0.45, 300); this.tone(120, 0.9, 'sawtooth', 0.12, 50); this.tone(90, 0.9, 'square', 0.05, 45); },
  drum: function () { this.tone(140, 0.16, 'sine', 0.5, 55); this.noise(0.05, 0.12, 1200); },
  step: function () { this.tone(520, 0.07, 'triangle', 0.1, 620); },
  click: function () { this.tone(700, 0.05, 'triangle', 0.1); },
  swish: function () { this.noise(0.18, 0.12, 2500); },
  bark: function () { this.tone(620, 0.08, 'square', 0.06, 360); this.tone(660, 0.08, 'square', 0.06, 380, 0.12); },
  ok: function () { var n = [523, 659, 784, 1047]; for (var i = 0; i < 4; i++) this.tone(n[i], 0.2, 'triangle', 0.16, null, i * 0.09); },
  bad: function () { this.tone(330, 0.22, 'square', 0.07, 220); this.tone(247, 0.3, 'square', 0.07, 165, 0.2); },
  mystic: function () { var n = [392, 466, 587, 698, 784]; for (var i = 0; i < n.length; i++) this.tone(n[i], 0.6, 'sine', 0.09, null, i * 0.11); },
  win: function () {
    var n = [523, 523, 659, 784, 659, 784, 1047], d = [0, 0.15, 0.3, 0.45, 0.65, 0.8, 1.0];
    for (var i = 0; i < n.length; i++) this.tone(n[i], 0.3, 'triangle', 0.17, null, d[i]);
  }
};
try { Sound.muted = localStorage.getItem('selva_silencio') === '1'; } catch (e) { /* sin almacenamiento */ }

function drawMute(c) {
  var x = MUTE.x, y = MUTE.y;
  c.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(c, x, y, 24, 24); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.moveTo(x - 12, y - 5); c.lineTo(x - 6, y - 5); c.lineTo(x + 2, y - 12); c.lineTo(x + 2, y + 12);
  c.lineTo(x - 6, y + 5); c.lineTo(x - 12, y + 5); c.closePath(); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.lineCap = 'round';
  if (Sound.muted) {
    c.beginPath(); c.moveTo(x + 7, y - 6); c.lineTo(x + 15, y + 6); c.moveTo(x + 15, y - 6); c.lineTo(x + 7, y + 6); c.stroke();
  } else {
    c.beginPath(); c.arc(x + 4, y, 7, -0.9, 0.9); c.stroke();
    c.beginPath(); c.arc(x + 4, y, 12, -0.9, 0.9); c.stroke();
  }
}

/* ---------- Partículas ---------- */
var Particles = {
  list: [],
  confetti: function (x, y, n) {
    var cols = ['#ff4f81', '#ffd23f', '#3ec1d3', '#7bd389', '#ff9f1c', '#b388eb'];
    for (var i = 0; i < n; i++) {
      this.list.push({ x: x, y: y, vx: rand(-340, 340), vy: rand(-640, -180), g: 700, life: rand(1.6, 2.6), age: 0,
        size: rand(7, 13), col: pick(cols), rot: rand(0, 6), vr: rand(-8, 8), kind: 'rect' });
    }
  },
  burst: function (x, y, col, n) {
    for (var i = 0; i < n; i++) {
      this.list.push({ x: x, y: y, vx: rand(-220, 220), vy: rand(-220, 220), g: 0, life: rand(0.35, 0.7), age: 0,
        size: rand(3, 7), col: col, kind: 'dot' });
    }
  },
  update: function (dt) {
    for (var i = this.list.length - 1; i >= 0; i--) {
      var p = this.list[i];
      p.age += dt;
      if (p.age >= p.life) { this.list.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.99;
      if (p.vr) p.rot += p.vr * dt;
    }
  },
  draw: function (c) {
    for (var i = 0; i < this.list.length; i++) {
      var p = this.list[i], f = p.age / p.life;
      c.globalAlpha = f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1;
      c.fillStyle = p.col;
      if (p.kind === 'rect') {
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore();
      } else { ellipse(c, p.x, p.y, p.size, p.size); c.fill(); }
    }
    c.globalAlpha = 1;
  }
};

/* ---------- Iconos ---------- */
/* Huevo de chocolate (el premio del juego), medio envuelto en papel de colores.
   Se sigue llamando drawGem porque antes el premio eran gemas. */
var PAPEL_HUEVO = { '#2ee6c9': '#e8452c', '#27d3c3': '#e8452c' };
/* Huevo sorpresa de chocolate: envuelto en papel de aluminio blanco con una banda de color y lunares,
   y arriba el papel abierto, con el chocolate con leche y la capa blanca de dentro asomando.
   papel = color de la banda; oro = papel dorado (el huevo de oro del centro). */
function drawHuevoChoco(c, r, papel, oro) {
  var w = r * 0.76, h = r * 1.08;
  function huevo() { c.beginPath(); c.moveTo(0, -h); c.bezierCurveTo(w * 0.95, -h, w * 1.05, h * 0.25, w, h * 0.35);
    c.bezierCurveTo(w * 0.9, h * 0.95, -w * 0.9, h * 0.95, -w, h * 0.35); c.bezierCurveTo(-w * 1.05, h * 0.25, -w * 0.95, -h, 0, -h); c.closePath(); }
  huevo();
  /* papel de aluminio: blanco (o dorado), mate y con arrugas */
  var g = c.createLinearGradient(-w, -h, w, h);
  if (oro) { g.addColorStop(0, '#fff3b8'); g.addColorStop(0.4, '#f2c230'); g.addColorStop(1, '#a8740a'); }
  else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#eef0f3'); g.addColorStop(1, '#b9bec7'); }
  c.fillStyle = g; c.fill();
  c.save(); huevo(); c.clip();
  /* banda de color con lunares */
  c.fillStyle = papel;
  c.beginPath(); c.moveTo(-w * 1.2, h * 0.08); c.quadraticCurveTo(0, h * 0.3, w * 1.2, h * 0.08);
  c.lineTo(w * 1.2, h * 0.62); c.quadraticCurveTo(0, h * 0.84, -w * 1.2, h * 0.62); c.closePath(); c.fill();
  if (r > 7) {
    c.fillStyle = oro ? '#fff3b0' : 'rgba(255,255,255,0.9)';
    for (var d = -2; d <= 2; d++) { c.beginPath(); c.arc(d * w * 0.42, h * 0.42 + Math.abs(d) * -h * 0.06, r * 0.075, 0, Math.PI * 2); c.fill(); }
  }
  /* arrugas del papel */
  if (r > 9) {
    c.lineWidth = Math.max(0.8, r * 0.035); c.lineCap = 'round';
    var arr = [[-0.6, -0.1, -0.3, 0.05], [0.35, -0.15, 0.6, 0.0], [-0.3, 0.75, 0.0, 0.8], [0.45, 0.68, 0.7, 0.5]];
    for (var a = 0; a < arr.length; a++) {
      c.strokeStyle = 'rgba(255,255,255,0.75)';
      c.beginPath(); c.moveTo(arr[a][0] * w, arr[a][1] * h); c.lineTo(arr[a][2] * w, arr[a][3] * h); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,0.15)';
      c.beginPath(); c.moveTo(arr[a][0] * w, arr[a][1] * h + r * 0.06); c.lineTo(arr[a][2] * w, arr[a][3] * h + r * 0.06); c.stroke();
    }
  }
  /* arriba, el papel abierto: chocolate con leche con el borde de papel rasgado */
  var cy = -h * 0.42;
  c.beginPath(); c.moveTo(-w * 1.2, -h * 1.2); c.lineTo(w * 1.2, -h * 1.2); c.lineTo(w * 1.2, cy);
  for (var k = 0; k <= 7; k++) c.lineTo(w * 1.2 - k * w * 0.343, cy + (k % 2 ? h * 0.1 : -h * 0.02));
  c.closePath();
  var cg = c.createRadialGradient(-w * 0.3, -h * 0.85, r * 0.05, 0, -h * 0.5, r * 0.9);
  cg.addColorStop(0, '#b0703f'); cg.addColorStop(0.6, '#7a4320'); cg.addColorStop(1, '#4e260f');
  c.fillStyle = cg; c.fill();
  /* brillo suave del chocolate */
  c.fillStyle = 'rgba(255,225,190,0.35)';
  c.beginPath(); c.ellipse(-w * 0.3, -h * 0.75, w * 0.18, h * 0.08, -0.3, 0, Math.PI * 2); c.fill();
  c.restore();
  /* borde del papel (doblado, un poco levantado) */
  c.save(); huevo(); c.clip();
  c.strokeStyle = oro ? '#ffe9a0' : '#ffffff'; c.lineWidth = Math.max(1, r * 0.08); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(w * 1.2, cy);
  for (var q = 1; q <= 7; q++) c.lineTo(w * 1.2 - q * w * 0.343, cy + (q % 2 ? h * 0.1 : -h * 0.02));
  c.stroke();
  c.restore();
  huevo(); c.lineWidth = Math.max(1, r * 0.07); c.strokeStyle = oro ? 'rgba(110,70,5,0.8)' : 'rgba(60,35,20,0.55)'; c.stroke();
}
function drawGem(c, x, y, r, col) {
  var papel = PAPEL_HUEVO[col] || col || '#e8452c';
  c.save(); c.translate(x, y + r * 0.05);
  drawHuevoChoco(c, r, papel, false);
  c.restore();
}
/* El huevo de oro gigante del centro del tablero. */
function drawHuevoOro(c, x, y, r, t) {
  t = t || 0;
  c.save(); c.translate(x, y);
  var gl = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.2);
  gl.addColorStop(0, 'rgba(255,220,100,0.5)'); gl.addColorStop(1, 'rgba(255,220,100,0)');
  c.fillStyle = gl; c.fillRect(-r * 2.2, -r * 2.2, r * 4.4, r * 4.4);
  drawHuevoChoco(c, r, '#c8102e', true);
  for (var k = 0; k < 4; k++) {
    var a = t * 1.3 + k * 1.57; c.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + k);
    drawStar(c, Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.1, r * 0.13, '#fff');
  }
  c.globalAlpha = 1;
  c.restore();
}
function drawStar(c, x, y, r, col) {
  c.beginPath();
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  c.closePath();
  c.fillStyle = col || '#ffd23f'; c.fill();
  c.lineWidth = Math.max(1, r * 0.08); c.strokeStyle = 'rgba(120,70,0,0.6)'; c.stroke();
}
function drawBone(c, x, y, r) {
  c.save(); c.translate(x, y); c.rotate(-0.4);
  c.fillStyle = '#f4ecd8'; c.strokeStyle = '#b9a98a'; c.lineWidth = Math.max(1, r * 0.08);
  rr(c, -r * 0.8, -r * 0.22, r * 1.6, r * 0.44, r * 0.2); c.fill(); c.stroke();
  var pts = [[-0.85, -0.25], [-0.85, 0.25], [0.85, -0.25], [0.85, 0.25]];
  for (var i = 0; i < 4; i++) { ellipse(c, pts[i][0] * r, pts[i][1] * r, r * 0.28, r * 0.28); c.fill(); c.stroke(); }
  rr(c, -r * 0.75, -r * 0.18, r * 1.5, r * 0.36, r * 0.16); c.fill();
  c.restore();
}
function drawEgg(c, x, y, r) {
  c.fillStyle = '#f6efd9'; ellipse(c, x, y, r * 0.75, r); c.fill();
  c.strokeStyle = '#c8b991'; c.lineWidth = Math.max(1, r * 0.08); c.stroke();
  c.fillStyle = '#7cb342';
  ellipse(c, x - r * 0.25, y - r * 0.3, r * 0.16, r * 0.12); c.fill();
  ellipse(c, x + r * 0.28, y + r * 0.05, r * 0.2, r * 0.14); c.fill();
  ellipse(c, x - r * 0.1, y + r * 0.45, r * 0.14, r * 0.1); c.fill();
}
function drawPaw(c, x, y, r, col) {
  c.fillStyle = col || '#fff';
  ellipse(c, x, y + r * 0.25, r * 0.5, r * 0.42); c.fill();
  ellipse(c, x - r * 0.55, y - r * 0.15, r * 0.2, r * 0.26); c.fill();
  ellipse(c, x - r * 0.2, y - r * 0.5, r * 0.2, r * 0.26); c.fill();
  ellipse(c, x + r * 0.2, y - r * 0.5, r * 0.2, r * 0.26); c.fill();
  ellipse(c, x + r * 0.55, y - r * 0.15, r * 0.2, r * 0.26); c.fill();
}
function drawFootprint(c, x, y, r, col) {
  c.fillStyle = col || '#fff';
  ellipse(c, x, y + r * 0.35, r * 0.38, r * 0.45); c.fill();
  for (var i = -1; i <= 1; i++) {
    c.save(); c.translate(x + i * r * 0.42, y - r * 0.25 - (i === 0 ? r * 0.15 : 0)); c.rotate(i * 0.45);
    c.beginPath(); c.moveTo(-r * 0.16, r * 0.2); c.lineTo(0, -r * 0.55); c.lineTo(r * 0.16, r * 0.2); c.closePath(); c.fill();
    c.restore();
  }
}
function drawSnowflake(c, x, y, r, col) {
  c.strokeStyle = col || '#fff'; c.lineWidth = Math.max(2, r * 0.14); c.lineCap = 'round';
  for (var i = 0; i < 6; i++) {
    var a = i * Math.PI / 3, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r;
    c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke();
    var mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6;
    c.beginPath();
    c.moveTo(mx, my); c.lineTo(mx + Math.cos(a + 0.7) * r * 0.3, my + Math.sin(a + 0.7) * r * 0.3);
    c.moveTo(mx, my); c.lineTo(mx + Math.cos(a - 0.7) * r * 0.3, my + Math.sin(a - 0.7) * r * 0.3);
    c.stroke();
  }
}
function drawLeaf(c, x, y, len, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = col;
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.14)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.95, 0); c.stroke();
  c.restore();
}

/* Aclara (f > 0) u oscurece (f < 0) un color #rrggbb. */
function shade(hex, f) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  function m(v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); }
  return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
}

/* ---------- Fondos y paneles ---------- */
/* Paisaje con profundidad: cielo con sol, montañas con bruma, árboles lejanos y un prado. */
function drawPaisaje(c) {
  var g = c.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, '#5fa8d8'); g.addColorStop(0.55, '#bfe3e8'); g.addColorStop(1, '#f6e3b0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  var sg = c.createRadialGradient(1010, 70, 10, 1010, 70, 260);
  sg.addColorStop(0, 'rgba(255,250,220,1)'); sg.addColorStop(0.2, 'rgba(255,240,180,0.7)'); sg.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = sg; c.fillRect(700, 0, 580, 400);
  var capas = [['#8fb9b4', 150, 0.6], ['#6e9e86', 185, 0.8], ['#4f8463', 215, 1]];
  for (var i = 0; i < capas.length; i++) {
    c.fillStyle = capas[i][0]; c.beginPath(); c.moveTo(0, H);
    for (var x = 0; x <= W; x += 20) c.lineTo(x, capas[i][1] - 40 * capas[i][2] * (0.5 + 0.5 * Math.sin(x * 0.008 + i * 2)) - 25 * Math.sin(x * 0.021 + i));
    c.lineTo(W, H); c.closePath(); c.fill();
  }
  for (var k = 0; k < 40; k++) {
    var tx = k * 34 + (k % 3) * 7, ty = 232 + (k % 4) * 4;
    var rg = c.createRadialGradient(tx - 6, ty - 8, 2, tx, ty, 30);
    rg.addColorStop(0, '#5f9e4a'); rg.addColorStop(1, '#2f5f2a');
    c.fillStyle = rg; ellipse(c, tx, ty, 30, 24); c.fill();
  }
  var pg = c.createLinearGradient(0, 250, 0, H);
  pg.addColorStop(0, '#5f9a3a'); pg.addColorStop(0.5, '#4b8a2c'); pg.addColorStop(1, '#2e6520');
  c.fillStyle = pg; c.fillRect(0, 252, W, H - 252);
  /* manchas de hierba que se hacen más grandes al acercarse */
  for (var m = 0; m < 70; m++) {
    var u = ((m * 0.618034) % 1), y = 262 + Math.pow(u, 1.6) * 460, r = 10 + (y - 250) * 0.12, mx = ((m * 0.754878 + 0.31) % 1) * W;
    var mg = c.createRadialGradient(mx, y, 0, mx, y, r);
    var col = m % 2 ? 'rgba(150,200,90,' : 'rgba(30,70,25,';
    mg.addColorStop(0, col + '0.16)'); mg.addColorStop(1, col + '0)');
    c.fillStyle = mg; c.fillRect(mx - r, y - r, r * 2, r * 2);
  }
}
/* Palmera vista de lado, para los bordes de las pantallas. */
function drawPalmeraLado(c, x, y, k, t, v) {
  var sw = Math.sin(t * 0.8 + v * 6) * 0.04;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(c, x + 10 * k, y + 4 * k, 44 * k, 14 * k); c.fill();
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(sw);
  var tg = c.createLinearGradient(-8, 0, 8, 0); tg.addColorStop(0, '#5a3c22'); tg.addColorStop(0.5, '#a07a4a'); tg.addColorStop(1, '#4a3019');
  c.fillStyle = tg; c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-2, -60, 6, -118); c.lineTo(12, -116); c.quadraticCurveTo(6, -60, 7, 0); c.closePath(); c.fill();
  for (var i = 0; i < 7; i++) {
    var a = -Math.PI / 2 + (i - 3) * 0.55 + Math.sin(t + i) * 0.03;
    c.save(); c.translate(8, -118); c.rotate(a);
    var lg = c.createLinearGradient(0, -10, 0, 10); lg.addColorStop(0, '#7ccf4f'); lg.addColorStop(1, '#2f7a28');
    c.fillStyle = lg; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(40, -18, 80, 12); c.quadraticCurveTo(40, 4, 0, 0); c.fill();
    c.restore();
  }
  c.fillStyle = '#6b4a20'; ellipse(c, 5, -112, 6, 6); c.fill(); ellipse(c, 13, -110, 6, 6); c.fill();
  c.restore();
}
var FONDO_CACHE = null, FONDO_K = 0;
function drawJungleBg(c, t) {
  /* lo que no se mueve se pinta una vez en un lienzo aparte */
  var kk = Math.min(2, Math.max(1, view.dpr * view.scale));
  if (!FONDO_CACHE || Math.abs(FONDO_K - kk) > 0.01) {
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * kk); cv.height = Math.round(H * kk);
    var cc = cv.getContext('2d'); cc.scale(kk, kk);
    drawPaisaje(cc);
    var vg = cc.createRadialGradient(640, 380, 300, 640, 380, 820);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,0,0.4)');
    cc.fillStyle = vg; cc.fillRect(0, 0, W, H);
    FONDO_CACHE = cv; FONDO_K = kk;
  }
  c.drawImage(FONDO_CACHE, 0, 0, W, H);
  /* palmeras que se mecen a los lados */
  drawPalmeraLado(c, 60, 560, 2.2, t, 0.1); drawPalmeraLado(c, 170, 470, 1.4, t, 0.5);
  drawPalmeraLado(c, 1230, 580, 2.3, t, 0.8); drawPalmeraLado(c, 1110, 480, 1.3, t, 0.3);
  /* hojas desenfocadas en las esquinas de abajo */
  c.save(); c.globalAlpha = 0.9;
  var hs = [[-20, 720, -0.6, 200], [40, 740, -1.0, 170], [1300, 720, -2.5, 210], [1250, 745, -2.1, 170]];
  for (var h = 0; h < hs.length; h++) drawLeaf(c, hs[h][0], hs[h][1], hs[h][3], hs[h][2] + Math.sin(t * 0.8 + h) * 0.03, h % 2 ? '#1f4d18' : '#2b6a22');
  c.restore();
}
/* Tarjeta clara (cristal con un toque cálido), con sombra suave y borde dorado: instrucciones y mensajes. */
function drawParchment(c, x, y, w, h) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
  var g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,253,245,0.95)'); g.addColorStop(1, 'rgba(250,240,220,0.93)');
  c.fillStyle = g; rr(c, x, y, w, h, 26); c.fill();
  c.restore();
  var gl = c.createLinearGradient(0, y, 0, y + 70);
  gl.addColorStop(0, 'rgba(255,255,255,0.9)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gl; rr(c, x + 8, y + 6, w - 16, 64, 20); c.fill();
  var bg = c.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#ffe39a'); bg.addColorStop(0.5, '#d9a441'); bg.addColorStop(1, '#ffe39a');
  c.strokeStyle = bg; c.lineWidth = 4; rr(c, x + 2, y + 2, w - 4, h - 4, 24); c.stroke();
}
/* Placa de títulos: cristal verde oscuro con borde dorado y brillo arriba. */
function drawWood(c, x, y, w, h, r) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 26; c.shadowOffsetY = 10;
  var g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(36,92,52,0.92)'); g.addColorStop(1, 'rgba(14,52,30,0.92)');
  c.fillStyle = g; rr(c, x, y, w, h, r); c.fill();
  c.restore();
  var gl = c.createLinearGradient(0, y, 0, y + h * 0.5);
  gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gl; rr(c, x + 6, y + 5, w - 12, h * 0.5, Math.max(4, r - 6)); c.fill();
  var bg = c.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#ffe39a'); bg.addColorStop(0.5, '#c8902e'); bg.addColorStop(1, '#ffe39a');
  c.strokeStyle = bg; c.lineWidth = 4; rr(c, x + 2, y + 2, w - 4, h - 4, Math.max(4, r - 2)); c.stroke();
}
function drawBtn(c, b, focused, t) {
  /* sin animación de tamaño: en la TV se veía borroso */
  c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2);
  var base = b.disabled ? '#8a8a8a' : (b.color || '#e08a2c');
  /* canto de abajo (da volumen) y sombra suave */
  c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 16; c.shadowOffsetY = 8;
  c.fillStyle = shade(base, -0.35); rr(c, -b.w / 2, -b.h / 2 + 6, b.w, b.h, 20); c.fill();
  c.restore();
  var bg = c.createLinearGradient(0, -b.h / 2, 0, b.h / 2);
  bg.addColorStop(0, shade(base, 0.3)); bg.addColorStop(1, base);
  c.fillStyle = bg; rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 20); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)'; rr(c, -b.w / 2 + 7, -b.h / 2 + 5, b.w - 14, b.h * 0.36, 14); c.fill();
  if (!b.disabled) {
    /* destello que recorre el botón */
    var u = ((Game.t * 0.45 + (b.x + b.y) * 0.0013) % 1.6) - 0.3;
    if (u > -0.2 && u < 1.2) {
      c.save(); rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 20); c.clip();
      var sx = -b.w / 2 + u * b.w;
      var gr = c.createLinearGradient(sx - 40, 0, sx + 40, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,' + (focused ? 0.45 : 0.25) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(sx - 40, -b.h / 2); c.lineTo(sx + 10, -b.h / 2); c.lineTo(sx + 40, b.h / 2); c.lineTo(sx - 10, b.h / 2); c.closePath(); c.fill();
      c.restore();
    }
  }
  c.lineWidth = focused ? 6 : 3; c.strokeStyle = focused ? '#fff6c8' : 'rgba(60,30,10,0.8)';
  rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 20); c.stroke();
  if (b.label) {
    var size = fitSize(c, b.label, b.w - 24, b.size || 36);
    text(c, b.label, 0, 2, size, '#fff', { stroke: 'rgba(60,30,10,0.9)' });
  }
  c.restore();
}
function hitBtn(b, x, y) { return !b.disabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }

function drawDie(c, x, y, s, face, rot) {
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, -s / 2 + 5, -s / 2 + 8, s, s, s * 0.18); c.fill();
  c.fillStyle = '#fdf6e3'; rr(c, -s / 2, -s / 2, s, s, s * 0.18); c.fill();
  c.strokeStyle = '#7a4a1e'; c.lineWidth = 4; c.stroke();
  var p = s * 0.26, r = s * 0.085, pts = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]
  }[face] || [[0, 0]];
  c.fillStyle = '#3a210e';
  for (var i = 0; i < pts.length; i++) { ellipse(c, pts[i][0] * p, pts[i][1] * p, r, r); c.fill(); }
  c.restore();
}

/* ---------- Bucle principal ---------- */
var lastT = 0;
function loop(now) {
  if (!lastT) lastT = now;
  Rendimiento.medir(now - lastT);
  var dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  Game.t += dt;
  var s = Game.scene;
  try {
    if (s && s.update) s.update(dt);
    Particles.update(dt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0b1207';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    var k = view.dpr * view.scale;
    ctx.setTransform(k, 0, 0, k, view.dpr * view.ox, view.dpr * view.oy);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    Game.frames = (Game.frames || 0) + 1;
    if (s && s.draw) s.draw(ctx);
    Particles.draw(ctx);
    drawMute(ctx);
    ctx.restore();
  } catch (err) {
    if (window.console) console.error(err);
  }
  requestAnimationFrame(loop);
}
/* Modo ligero: si el aparato (por ejemplo la tele) no llega a unos 40 fotogramas por segundo,
   se quitan los efectos más costosos (volumen de los personajes, luces y rayos de sol) para que
   el juego vaya fluido. Se recuerda en ese aparato. */
var LIGERO = false;
try { LIGERO = localStorage.getItem('manolo_ligero') === '1'; } catch (e) { /* sin almacenamiento */ }
var Rendimiento = {
  media: 16.7, n: 0,
  medir: function (ms) {
    if (LIGERO || document.hidden || ms <= 0 || ms > 250) return;
    this.media += (ms - this.media) * 0.03; this.n++;
    if (this.n > 240 && this.media > 25) {
      LIGERO = true;
      try { localStorage.setItem('manolo_ligero', '1'); } catch (e) { /* nada */ }
      resize();
    }
  }
};
if (LIGERO) resize();
/* En modo ligero no se dibujan sombras difuminadas (son de lo que más cuesta). */
(function () {
  try {
    var d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
    if (!d || !d.set) return;
    Object.defineProperty(ctx, 'shadowBlur', {
      get: function () { return d.get.call(this); },
      set: function (v) { d.set.call(this, LIGERO ? 0 : v); }
    });
  } catch (e) { /* nada */ }
})();
function startLoop() { requestAnimationFrame(loop); }
