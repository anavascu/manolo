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
/* Transición: al cambiar de pantalla, una cortina de hojas se abre hacia los lados. */
var Trans = {
  t: 9, dur: 0.55,
  empezar: function () { this.t = 0; },
  update: function (dt) { this.t += dt; },
  draw: function (c) {
    var k = this.t / this.dur;
    if (k >= 1) return;
    var e = easeOut(k), off = e * (W / 2 + 120);
    for (var lado = -1; lado <= 1; lado += 2) {
      c.save();
      c.translate(W / 2 + lado * off, 0);
      c.fillStyle = '#1f4a17';
      c.fillRect(lado < 0 ? -W / 2 - 40 : 40, 0, W / 2, H);
      for (var i = 0; i < 9; i++) {
        var y = i * 90 + 20;
        drawLeaf(c, lado * 40, y, 110, lado < 0 ? 0.25 * Math.sin(i) : Math.PI + 0.25 * Math.sin(i), i % 2 ? '#2f6b22' : '#3d8a2c');
        drawLeaf(c, lado * 10, y + 45, 80, lado < 0 ? -0.3 : Math.PI + 0.3, '#4f9f35');
      }
      c.restore();
    }
  }
};
function setScene(s) {
  if (Game.scene && Game.scene !== s) Trans.empezar();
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
  Keys[k] = false;
  if ((k === ' ' || k === 'Enter') && Game.scene && Game.scene.onRelease) Game.scene.onRelease();
});
/* Soltar el botón (para los juegos de mantener pulsado). */
function onRelease() { if (Game.scene && Game.scene.onRelease) Game.scene.onRelease(); }
window.addEventListener('blur', function () { Keys = {}; });
window.addEventListener('keydown', function (e) {
  var k = keyName(e);
  Keys[k] = true;
  Sound.unlock();
  if (k === 'm' || k === 'M') { Sound.toggle(); return; }
  if (k.indexOf('Arrow') === 0 || k === ' ' || k === 'Enter' || k === 'Back') e.preventDefault();
  if (e.repeat) return;
  var s = Game.scene;
  if (!s) return;
  if (s.onKey && s.onKey(k)) return;
  if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { if (s.onPress) s.onPress(); }
});

var MUTE = { x: 1238, y: 38 };
function onPointer(cx, cy) {
  Sound.unlock();
  var p = { x: (cx - view.ox) / view.scale, y: (cy - view.oy) / view.scale };
  if (Math.abs(p.x - MUTE.x) < 34 && Math.abs(p.y - MUTE.y) < 34) { Sound.toggle(); return; }
  var s = Game.scene;
  if (!s) return;
  if (s.onTap && s.onTap(p.x, p.y)) return;
  if (s.onPress) s.onPress();
}
if (window.PointerEvent) {
  canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); onPointer(e.clientX, e.clientY); });
  window.addEventListener('pointerup', onRelease);
  window.addEventListener('pointercancel', onRelease);
} else {
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault(); var t = e.changedTouches[0]; onPointer(t.clientX, t.clientY);
  }, { passive: false });
  canvas.addEventListener('mousedown', function (e) { onPointer(e.clientX, e.clientY); });
  window.addEventListener('touchend', onRelease);
  window.addEventListener('mouseup', onRelease);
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
function drawGem(c, x, y, r, col) {
  col = col || '#27d3c3';
  c.save(); c.translate(x, y);
  c.beginPath();
  c.moveTo(-r, -r * 0.3); c.lineTo(-r * 0.55, -r * 0.8); c.lineTo(r * 0.55, -r * 0.8); c.lineTo(r, -r * 0.3); c.lineTo(0, r);
  c.closePath();
  c.fillStyle = col; c.fill();
  c.lineWidth = Math.max(1, r * 0.1); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.5)';
  c.beginPath(); c.moveTo(-r * 0.55, -r * 0.8); c.lineTo(-r * 0.2, -r * 0.3); c.lineTo(-r, -r * 0.3); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)';
  c.beginPath(); c.moveTo(-r * 0.2, -r * 0.3); c.lineTo(r * 0.25, -r * 0.3); c.lineTo(0, r); c.closePath(); c.fill();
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

/* ---------- Fondos y paneles ---------- */
var JUNGLE_LEAVES = null;
function drawJungleBg(c, t) {
  var g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#24451a'); g.addColorStop(0.5, '#3f6e27'); g.addColorStop(1, '#173011');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.save(); c.globalAlpha = 0.07; c.fillStyle = '#fff6c0';
  for (var i = 0; i < 5; i++) {
    var x = 220 + i * 240 + Math.sin(t * 0.3 + i) * 20;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 90, 0); c.lineTo(x - 110, H); c.lineTo(x - 260, H); c.closePath(); c.fill();
  }
  c.restore();
  if (!JUNGLE_LEAVES) {
    JUNGLE_LEAVES = [];
    var cols = ['#2c5a1e', '#3b7a26', '#1f4416', '#4f8f2e'];
    for (var k = 0; k < 52; k++) {
      var side = k % 4, lx, ly;
      if (side === 0) { lx = rand(-40, 1320); ly = rand(-40, 50); }
      else if (side === 1) { lx = rand(-40, 1320); ly = rand(670, 760); }
      else if (side === 2) { lx = rand(-50, 60); ly = rand(0, 720); }
      else { lx = rand(1220, 1330); ly = rand(0, 720); }
      JUNGLE_LEAVES.push({ x: lx, y: ly, len: rand(90, 180), ang: Math.atan2(360 - ly, 640 - lx) + rand(-0.7, 0.7), col: pick(cols), ph: rand(0, 6) });
    }
  }
  for (var j = 0; j < JUNGLE_LEAVES.length; j++) {
    var l = JUNGLE_LEAVES[j];
    drawLeaf(c, l.x, l.y, l.len, l.ang + Math.sin(t * 0.8 + l.ph) * 0.05, l.col);
  }
}
function drawParchment(c, x, y, w, h) {
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, x + 6, y + 10, w, h, 22); c.fill();
  c.fillStyle = '#7a4a1e'; rr(c, x, y, w, h, 22); c.fill();
  var g = c.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, '#fbf0d0'); g.addColorStop(1, '#e6cb92');
  c.fillStyle = g; rr(c, x + 10, y + 10, w - 20, h - 20, 16); c.fill();
}
function drawWood(c, x, y, w, h, r) {
  c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, x + 5, y + 8, w, h, r); c.fill();
  var g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#7a4a22'); g.addColorStop(1, '#4b2a12');
  c.fillStyle = g; rr(c, x, y, w, h, r); c.fill();
  c.strokeStyle = 'rgba(30,15,5,0.25)'; c.lineWidth = 2;
  for (var i = 1; i < 6; i++) {
    var yy = y + h * i / 6;
    c.beginPath(); c.moveTo(x + 12, yy); c.bezierCurveTo(x + w * 0.3, yy - 6, x + w * 0.6, yy + 6, x + w - 12, yy); c.stroke();
  }
  c.strokeStyle = '#2a170a'; c.lineWidth = 4; rr(c, x + 7, y + 7, w - 14, h - 14, Math.max(4, r - 6)); c.stroke();
  c.strokeStyle = 'rgba(255,210,150,0.25)'; c.lineWidth = 2; rr(c, x + 10, y + 10, w - 20, h - 20, Math.max(4, r - 8)); c.stroke();
}
function drawBtn(c, b, focused, t) {
  var pulse = focused ? 1 + Math.sin(t * 6) * 0.035 : 1;
  c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); c.scale(pulse, pulse);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, -b.w / 2 + 4, -b.h / 2 + 7, b.w, b.h, 20); c.fill();
  c.fillStyle = b.disabled ? '#8a8a8a' : (b.color || '#e08a2c'); rr(c, -b.w / 2, -b.h / 2, b.w, b.h, 20); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.2)'; rr(c, -b.w / 2 + 7, -b.h / 2 + 6, b.w - 14, b.h * 0.38, 14); c.fill();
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
  var dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  Game.t += dt;
  var s = Game.scene;
  try {
    if (s && s.update) s.update(dt);
    Particles.update(dt);
    Trans.update(dt);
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
    Trans.draw(ctx);
    drawMute(ctx);
    ctx.restore();
  } catch (err) {
    if (window.console) console.error(err);
  }
  requestAnimationFrame(loop);
}
function startLoop() { requestAnimationFrame(loop); }
