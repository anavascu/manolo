'use strict';
/* Personajes dibujados con código (no se usan fotos). Estilo caricatura de cómic: tinta marcada,
   sombras de corte duro con trama de puntos y expresiones exageradas.
   Las alturas (cm) marcan el tamaño real de cada uno; ratio = cuántas cabezas mide
   (menos cabezas = cabeza más grande). Para retocar a alguien, cambia sus datos aquí
   o su función en STYLE. */

var CHARS = {
  adelyn: { id: 'adelyn', name: 'Adelyn', title: 'Exploradora de tesoros', level: 'mayor', cm: 128, ratio: 3.3, h: 1,
    skin: '#f6d5c0', hair: '#8f5e3a', hairHi: '#b9875a', eyes: '#5b3b23', color: '#e2558f', lashes: true },
  ewan: { id: 'ewan', name: 'Ewan', title: 'Cavernícola de los dinosaurios', level: 'medio', cm: 124, ratio: 3.1, h: 1,
    skin: '#f1c9a9', hair: '#634329', hairHi: '#85603f', eyes: '#3d2a1b', color: '#e0892b' },
  ander: { id: 'ander', name: 'Ander', title: 'Jefe de la patrulla de cachorros', level: 'peque', cm: 94, ratio: 2.9, h: 1,
    skin: '#f8d9c4', hair: '#bf8a50', hairHi: '#e2b47c', eyes: '#4b3726', color: '#2f7fd8' },
  mami: { id: 'mami', name: 'Mami', title: 'Esquiadora de las cumbres', level: 'adulto', cm: 165, ratio: 4.0, h: 1,
    skin: '#f6d2bd', hair: '#5b3a26', hairHi: '#a47450', eyes: '#3f2a1a', color: '#9b59b6', lashes: true, faceH: 1.05 },
  papi: { id: 'papi', name: 'Papi', title: 'Nadador de los océanos', level: 'adulto', cm: 175, ratio: 4.2, h: 1,
    skin: '#eebf98', hair: '#3a2e26', hairSide: '#5e554e', hairHi: '#54463b', eyes: '#3a2818', color: '#139aa8', faceH: 1.1 }
};
var CHAR_ORDER = ['adelyn', 'ewan', 'ander', 'mami', 'papi'];
var OUT = '#1b130e';      /* color de la tinta del contorno */
var PX_CM = 1.17;         /* píxeles por centímetro a escala 1 */

/* Esqueleto: alturas de cadera, hombros y cabeza según la altura real. */
function skel(ch) {
  if (ch._sk) return ch._sk;
  var adult = ch.level === 'adulto';
  var Ht = ch.cm * PX_CM, hd = Ht / ch.ratio, r = hd / 2;
  var below = Ht - hd - (adult ? 0.12 : -0.06) * hd;
  var sk = {
    H: Ht, r: r, head: -(Ht - r), sh: -below, hip: -below * (adult ? 0.56 : 0.5),
    tw: r * (ch.id === 'papi' ? 2.05 : (adult ? 1.75 : 1.45)), k: r / 31, adult: adult
  };
  ch._sk = sk;
  return sk;
}
function charHeight(id, s) { return skel(CHARS[id]).H * s; }
/* Convierte una altura del cuerpo a unidades de la cabeza (dibujada con radio 31). */
function toHead(sk, yBody) { return (yBody - sk.head) / sk.k; }
function inHead(c, sk, fn) {
  c.save(); c.translate(0, sk.head); c.scale(sk.k, sk.k); c.translate(0, -sk.head);
  fn(sk.head);
  c.restore();
}
function outline(c, w) { c.lineWidth = (w || 2.4) * 1.3; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); }
/* Trama de puntos de cómic para las sombras. */
var HALFTONE = null;
function halftone(c) {
  if (!HALFTONE) {
    var cv = document.createElement('canvas'); cv.width = 6; cv.height = 6;
    var x = cv.getContext('2d');
    x.fillStyle = 'rgba(20,10,30,0.32)';
    x.beginPath(); x.arc(1.5, 1.5, 1.1, 0, Math.PI * 2); x.fill();
    x.beginPath(); x.arc(4.5, 4.5, 1.1, 0, Math.PI * 2); x.fill();
    HALFTONE = c.createPattern(cv, 'repeat');
  }
  return HALFTONE;
}
/* Sombra de corte duro con trama, dentro del trazado actual (pathFn) y a la derecha de xCut. */
function celShade(c, pathFn, xCut, y0, h, wd) {
  c.save(); pathFn(); c.clip();
  c.fillStyle = 'rgba(40,20,60,0.2)'; c.fillRect(xCut, y0, wd, h);
  c.fillStyle = halftone(c); c.fillRect(xCut, y0, wd, h);
  c.restore();
}
/* Brillos de cómic en el pelo (unidades de cabeza). */
function hairShine(c, hy) {
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.beginPath(); c.moveTo(-22, hy - 20); c.quadraticCurveTo(-16, hy - 30, -6, hy - 31); c.quadraticCurveTo(-15, hy - 27, -19, hy - 18); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-26, hy - 12); c.quadraticCurveTo(-25, hy - 15, -23, hy - 16); c.quadraticCurveTo(-24, hy - 13, -24.5, hy - 10); c.closePath(); c.fill();
}
function limbO(c, x1, y1, x2, y2, w, color) {
  limb(c, x1, y1, x2, y2, w + 6, OUT);
  limb(c, x1, y1, x2, y2, w, color);
}

/* ---------- Partes del cuerpo ---------- */
function drawLegs(c, sk, ph, pose, pants, shoe, o) {
  o = o || {};
  var w = o.w || (sk.adult ? 14 : 12), sp = sk.adult ? 9 : 7, legs;
  if (pose === 'jump') legs = [[-sp, -sp - 8, -16], [sp, sp + 5, -8]];
  else if (pose === 'run') legs = [[-sp, -sp + ph * 15, -Math.max(0, -ph) * 12], [sp, sp - ph * 15, -Math.max(0, ph) * 12]];
  else if (pose === 'ski') legs = [[-sp - 1, -sp - 5, 0], [sp + 1, sp + 5, 0]];
  else legs = [[-sp, -sp - 1, 0], [sp, sp + 1, 0]];
  for (var i = 0; i < 2; i++) {
    var hx = legs[i][0], fx = legs[i][1], fy = legs[i][2], dx = fx < 0 ? -1 : 1;
    limbO(c, hx, sk.hip, fx, fy - 6, w, pants);
    if (o.shorts) limbO(c, hx, sk.hip, lerp(hx, fx, 0.3), lerp(sk.hip, fy, 0.3), w + 3, o.shorts);
    c.fillStyle = shoe;
    if (o.boots) {
      rr(c, fx - 8, fy - 22, 16, 18, 4); c.fill(); outline(c, 2);
      if (o.fur) {
        c.fillStyle = o.furTop || '#a57a50';
        for (var k = 0; k < 4; k++) { ellipse(c, fx - 6 + k * 4, fy - 22, 3.4, 3.4); c.fill(); }
        c.fillStyle = shoe;
      }
    }
    ellipse(c, fx + dx * 3, fy - 4, 10.5, 6); c.fill(); outline(c, 2);
    if (o.sole) { c.fillStyle = o.sole; c.fillRect(fx + dx * 3 - 9, fy - 2, 18, 2.5); }
    if (o.toes) {
      c.strokeStyle = 'rgba(27,19,14,0.6)'; c.lineWidth = 1.3; c.lineCap = 'round';
      for (var tt = 0; tt < 3; tt++) {
        var tx = fx + dx * (6 + tt * 2.6);
        c.beginPath(); c.moveTo(tx, fy - 6.5 + tt * 0.6); c.lineTo(tx + dx * 0.6, fy - 3.5); c.stroke();
      }
    }
  }
}
function drawNeck(c, sk, ch) {
  var w = sk.r * 0.42, y0 = sk.head + sk.r * 0.6, y1 = sk.sh + 6;
  if (y1 <= y0) return;
  c.fillStyle = ch.skin; rr(c, -w / 2, y0, w, y1 - y0, 4); c.fill(); outline(c, 2);
  c.fillStyle = 'rgba(120,60,30,0.15)'; c.fillRect(-w / 2 + 1, y0, w - 2, Math.min(8, y1 - y0));
}
function torsoPath(c, sk) {
  var top = sk.sh - 4, bot = sk.hip + 8, w = sk.tw / 2, wb = w * (sk.adult ? 0.84 : 0.94), r = Math.min(12, w * 0.6);
  c.beginPath();
  c.moveTo(-w + r, top);
  c.lineTo(w - r, top);
  c.quadraticCurveTo(w, top, w, top + r);
  c.quadraticCurveTo(w * 0.98, (top + bot) / 2, wb, bot - 4);
  c.quadraticCurveTo(wb, bot, wb - 4, bot);
  c.lineTo(-wb + 4, bot);
  c.quadraticCurveTo(-wb, bot, -wb, bot - 4);
  c.quadraticCurveTo(-w * 0.98, (top + bot) / 2, -w, top + r);
  c.quadraticCurveTo(-w, top, -w + r, top);
  c.closePath();
}
function drawTorso(c, sk, col) {
  c.fillStyle = col; torsoPath(c, sk); c.fill();
  celShade(c, function () { torsoPath(c, sk); }, sk.tw * 0.2, sk.sh - 10, sk.hip - sk.sh + 30, sk.tw);
  torsoPath(c, sk); outline(c);
}
function bentLimb(c, x1, y1, x2, y2, w, color, bend) {
  var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
  var ex = mx - dy / L * bend, ey = my + dx / L * bend;
  for (var k = 0; k < 2; k++) {
    c.strokeStyle = k ? color : OUT; c.lineWidth = k ? w : w + 6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(ex, ey); c.lineTo(x2, y2); c.stroke();
  }
  return [ex, ey];
}
function drawArms(c, sk, ph, pose, t, sleeve, skin, o) {
  o = o || {};
  var sx = sk.tw / 2 - 4, sy = sk.sh + 7, w = o.w || (sk.adult ? 12 : 11), hands;
  var low = sk.hip + 2;
  if (pose === 'run') hands = [[-sx - 8 + ph * 10, low - 4 - Math.max(0, ph) * 10], [sx + 8 - ph * 10, low - 4 - Math.max(0, -ph) * 10]];
  else if (pose === 'jump') hands = [[-sx - 18, sk.sh - 22], [sx + 18, sk.sh - 22]];
  else if (pose === 'up') hands = [[-sx - 6, sk.head - sk.r - 4], [sx + 6, sk.head - sk.r - 4]];
  else if (pose === 'wave') hands = [[-sx - 7, low], [sx + 22 + Math.sin(t * 9) * 5, sk.sh - 26]];
  else if (pose === 'ski') hands = [[-sx - 16, low], [sx + 16, low]];
  else hands = [[-sx - 6, low + Math.sin(t * 2)], [sx + 6, low + Math.sin(t * 2 + 1)]];
  for (var i = 0; i < 2; i++) {
    var side = i ? 1 : -1, hx = hands[i][0], hy = hands[i][1];
    var bend = (pose === 'idle' || pose === 'ski' || pose === 'wave' && !i) ? -side * 5 : (pose === 'run' ? side * 4 : 0);
    var el = bentLimb(c, side * sx, sy, hx, hy, w, o.short ? skin : sleeve, bend);
    if (o.short) limb(c, side * sx, sy, lerp(side * sx, el[0], 0.6), lerp(sy, el[1], 0.6), w + 2, sleeve);
    c.fillStyle = o.glove || skin; ellipse(c, hx, hy, w * 0.62, w * 0.62); c.fill(); outline(c, 2);
  }
  return hands;
}

/* Cara, en unidades de cabeza (radio 31). Llamar dentro de inHead. */
function drawFace(c, sk, ch, t, o) {
  o = o || {};
  var hy = sk.head, r = 31, fh = ch.faceH || 1;
  c.fillStyle = ch.skin;
  ellipse(c, -r + 1, hy + 4, 6, 8); c.fill(); outline(c, 2.5);
  ellipse(c, r - 1, hy + 4, 6, 8); c.fill(); outline(c, 2.5);
  ellipse(c, 0, hy + (fh - 1) * r * 0.5, r, r * fh); c.fill();
  c.save(); ellipse(c, 0, hy + (fh - 1) * r * 0.5, r, r * fh); c.clip();
  c.beginPath(); c.moveTo(14, hy - r * 1.2); c.quadraticCurveTo(30, hy + 4, 6, hy + r * fh + 4); c.lineTo(r + 4, hy + r * 1.3); c.lineTo(r + 4, hy - r * 1.2); c.closePath();
  c.fillStyle = 'rgba(170,70,50,0.17)'; c.fill();
  c.restore();
  ellipse(c, 0, hy + (fh - 1) * r * 0.5, r, r * fh); outline(c, 2.8);
  c.fillStyle = 'rgba(240,100,110,0.35)';
  ellipse(c, -17, hy + 12, 7, 4.2); c.fill();
  ellipse(c, 17, hy + 12, 7, 4.2); c.fill();
  c.strokeStyle = 'rgba(200,60,70,0.7)'; c.lineWidth = 1.4; c.lineCap = 'round';
  for (var bl = 0; bl < 3; bl++) {
    c.beginPath(); c.moveTo(-21 + bl * 3.5, hy + 14); c.lineTo(-19 + bl * 3.5, hy + 10); c.stroke();
    c.beginPath(); c.moveTo(13 + bl * 3.5, hy + 14); c.lineTo(15 + bl * 3.5, hy + 10); c.stroke();
  }
  var blink = ((t + (o.seed || 0)) % 3.6) < 0.12;
  if (blink) {
    limb(c, -16, hy + 3, -5, hy + 3, 2.8, '#2b1d14');
    limb(c, 5, hy + 3, 16, hy + 3, 2.8, '#2b1d14');
  } else {
    for (var e = -1; e <= 1; e += 2) {
      var ex = e * 10.5;
      c.fillStyle = '#fff'; ellipse(c, ex, hy + 2, 7, 8.2); c.fill(); outline(c, 2);
      c.fillStyle = ch.eyes; ellipse(c, ex + 1, hy + 3.5, 4.8, 5.6); c.fill();
      c.fillStyle = '#140d08'; ellipse(c, ex + 1, hy + 4, 2.6, 3.1); c.fill();
      c.fillStyle = '#fff'; ellipse(c, ex + 2.6, hy + 1.4, 2, 2); c.fill();
      ellipse(c, ex - 0.8, hy + 5.6, 0.9, 0.9); c.fill();
      c.strokeStyle = OUT; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(ex, hy + 2.5, 7.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      if (ch.lashes) {
        limb(c, ex + e * 5.5, hy - 4.5, ex + e * 9, hy - 7.5, 2, '#2b1d14');
        limb(c, ex + e * 3, hy - 6, ex + e * 5, hy - 9.5, 2, '#2b1d14');
      }
    }
  }
  c.fillStyle = o.brow || hexMix(ch.hair, '#000000', 0.25);
  for (var bs = -1; bs <= 1; bs += 2) {
    c.beginPath();
    c.moveTo(bs * 4, hy - 13);
    c.quadraticCurveTo(bs * 11, hy - 19.5, bs * 19, hy - 12);
    c.quadraticCurveTo(bs * 11, hy - 15, bs * 4, hy - 10.5);
    c.closePath(); c.fill();
  }
  c.strokeStyle = 'rgba(150,80,60,0.6)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(-1, hy + 4); c.quadraticCurveTo(-4, hy + 10, 1, hy + 11); c.stroke();
  var m = o.mouth || 'smile', my = hy + 15;
  if (m === 'smile') {
    c.strokeStyle = '#8e3a30'; c.lineWidth = 2.8;
    c.lineWidth = 3.2; c.beginPath(); c.arc(0, my - 4, 10, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.moveTo(-11.5, my - 3); c.lineTo(-9, my - 1); c.moveTo(11.5, my - 3); c.lineTo(9, my - 1); c.stroke();
  } else {
    c.fillStyle = '#7d2a25';
    c.beginPath(); c.moveTo(-12, my - 1); c.quadraticCurveTo(0, my + 16, 12, my - 1); c.closePath(); c.fill(); outline(c, 2);
    if (m === 'teeth') {
      c.fillStyle = '#fff';
      c.beginPath(); c.moveTo(-11, my - 0.2); c.lineTo(11, my - 0.2); c.lineTo(9, my + 4); c.lineTo(-9, my + 4); c.closePath(); c.fill();
    } else { c.fillStyle = '#e07a7a'; ellipse(c, 0, my + 8, 4.5, 2.4); c.fill(); }
  }
}

/* ---------- Pelo ---------- */
/* Pelo de detrás (en el espacio del cuerpo). bottom = altura donde acaba. */
function hairBack(c, sk, ch, bottom, wavy) {
  var hy = sk.head, r = sk.r, w = r * 1.07, wb = r * 1.0, n = 6;
  c.fillStyle = ch.hair;
  c.beginPath();
  c.moveTo(-w, hy - r * 0.06);
  c.bezierCurveTo(-r * 1.24, hy + r, -r * 1.2, Math.max(bottom - r, hy + r), -wb, bottom);
  for (var i = 1; i <= n; i++) {
    var x = -wb + 2 * wb * i / n, y = bottom + ((i % 2) ? (wavy ? 5 : 3) : 0);
    c.quadraticCurveTo(x - wb / n, y + (wavy ? 6 : 3), x, y);
  }
  c.bezierCurveTo(r * 1.2, Math.max(bottom - r, hy + r), r * 1.24, hy + r, w, hy - r * 0.06);
  c.arc(0, hy - r * 0.06, w, 0, Math.PI, true);
  c.closePath(); c.fill(); outline(c);
}
function hairFrontParted(c, sk, ch, sideLen) {
  var hy = sk.head;
  c.fillStyle = ch.hair;
  c.beginPath();
  c.moveTo(-32, hy + 8);
  c.arc(0, hy, 33.5, Math.PI * 0.96, Math.PI * 2.04);
  c.lineTo(32, hy + 8);
  c.quadraticCurveTo(26, hy - 16, 2, hy - 24);
  c.lineTo(-2, hy - 24);
  c.quadraticCurveTo(-26, hy - 16, -32, hy + 8);
  c.closePath(); c.fill(); outline(c, 2.8);
  for (var sd = -1; sd <= 1; sd += 2) {
    c.beginPath();
    c.moveTo(sd * 34, hy - 6);
    c.bezierCurveTo(sd * 40, hy + 26, sd * 35, hy + sideLen * 0.7, sd * 32, hy + sideLen);
    c.lineTo(sd * 21, hy + sideLen - 6);
    c.bezierCurveTo(sd * 26, hy + 36, sd * 28, hy + 18, sd * 27, hy - 4);
    c.closePath(); c.fill(); outline(c, 2.8);
  }
  c.strokeStyle = ch.hairHi; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-8, hy - 27); c.quadraticCurveTo(-20, hy - 23, -27, hy - 8); c.stroke();
  c.beginPath(); c.moveTo(8, hy - 27); c.quadraticCurveTo(20, hy - 23, 27, hy - 8); c.stroke();
  c.beginPath(); c.moveTo(-33, hy + 8); c.quadraticCurveTo(-35, hy + sideLen * 0.5, -29, hy + sideLen - 8); c.stroke();
  c.beginPath(); c.moveTo(33, hy + 8); c.quadraticCurveTo(35, hy + sideLen * 0.5, 29, hy + sideLen - 8); c.stroke();
  hairShine(c, hy);
}
function hairShort(c, sk, ch) {
  var hy = sk.head;
  c.fillStyle = ch.hair;
  c.beginPath();
  c.moveTo(-33, hy + 2);
  c.arc(0, hy - 1, 34, Math.PI * 0.98, Math.PI * 2.02);
  c.lineTo(33, hy + 2);
  c.lineTo(30, hy - 8);
  c.quadraticCurveTo(26, hy - 12, 22, hy - 10);
  c.lineTo(18, hy - 16); c.lineTo(10, hy - 9); c.lineTo(4, hy - 17); c.lineTo(-4, hy - 10);
  c.lineTo(-11, hy - 18); c.lineTo(-19, hy - 11); c.lineTo(-26, hy - 14); c.lineTo(-30, hy - 6);
  c.closePath(); c.fill(); outline(c, 2.8);
  c.beginPath(); c.moveTo(-8, hy - 32); c.quadraticCurveTo(0, hy - 48, 12, hy - 33); c.closePath(); c.fill(); outline(c, 2.5);
  c.strokeStyle = ch.hairHi; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-18, hy - 26); c.quadraticCurveTo(-4, hy - 32, 10, hy - 27); c.stroke();
  hairShine(c, hy);
}
function hairWavyFront(c, sk, ch) {
  var hy = sk.head;
  c.fillStyle = ch.hair;
  c.beginPath();
  c.moveTo(-34, hy + 10);
  c.arc(0, hy, 34.5, Math.PI * 0.94, Math.PI * 2.06);
  c.lineTo(34, hy + 10);
  c.quadraticCurveTo(32, hy - 4, 24, hy - 6);
  c.quadraticCurveTo(20, hy - 16, 12, hy - 9);
  c.quadraticCurveTo(6, hy - 20, -2, hy - 11);
  c.quadraticCurveTo(-10, hy - 20, -16, hy - 9);
  c.quadraticCurveTo(-24, hy - 16, -27, hy - 4);
  c.quadraticCurveTo(-32, hy - 2, -34, hy + 10);
  c.closePath(); c.fill(); outline(c, 2.8);
  for (var sd = -1; sd <= 1; sd += 2) {
    c.beginPath();
    c.moveTo(sd * 35, hy - 4);
    c.quadraticCurveTo(sd * 43, hy + 12, sd * 36, hy + 20);
    c.quadraticCurveTo(sd * 41, hy + 30, sd * 33, hy + 39);
    c.lineTo(sd * 24, hy + 31);
    c.quadraticCurveTo(sd * 29, hy + 20, sd * 25, hy + 10);
    c.quadraticCurveTo(sd * 28, hy + 2, sd * 26, hy - 4);
    c.closePath(); c.fill(); outline(c, 2.8);
  }
  c.strokeStyle = ch.hairHi; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-20, hy - 24); c.quadraticCurveTo(-8, hy - 33, 6, hy - 28); c.quadraticCurveTo(16, hy - 26, 24, hy - 18); c.stroke();
  hairShine(c, hy);
}

/* ---------- Accesorios ---------- */
function drawClub(c, x, y) {
  c.save(); c.translate(x, y); c.rotate(-0.45);
  c.fillStyle = '#8b5a2b';
  c.beginPath(); c.moveTo(-4, 8); c.lineTo(4, 8); c.lineTo(11, -38); c.quadraticCurveTo(0, -58, -11, -38); c.closePath(); c.fill(); outline(c, 2.2);
  c.fillStyle = '#6b4220';
  ellipse(c, -3, -36, 2.5, 2.5); c.fill(); ellipse(c, 4, -26, 2, 2); c.fill(); ellipse(c, -1, -16, 1.8, 1.8); c.fill();
  c.restore();
}
function drawBasket(c, x, y, w) {
  c.fillStyle = '#c98b3a';
  c.beginPath(); c.moveTo(x - w / 2, y - 18); c.lineTo(x + w / 2, y - 18); c.lineTo(x + w / 2 - 10, y + 10); c.lineTo(x - w / 2 + 10, y + 10); c.closePath(); c.fill(); outline(c, 2.4);
  c.strokeStyle = '#8a5a22'; c.lineWidth = 2.5;
  for (var i = 1; i < 5; i++) { var xx = x - w / 2 + w * i / 5; c.beginPath(); c.moveTo(xx, y - 18); c.lineTo(xx - (xx - x) * 0.2, y + 10); c.stroke(); }
  c.beginPath(); c.moveTo(x - w / 2 + 4, y - 4); c.lineTo(x + w / 2 - 4, y - 4); c.stroke();
  c.fillStyle = '#e8a64f'; rr(c, x - w / 2 - 4, y - 23, w + 8, 8, 4); c.fill(); outline(c, 2.2);
}

/* ---------- Estilo de cada personaje ---------- */
var STYLE = {
  adelyn: function (c, sk, ph, pose, t, ch, o) {
    hairBack(c, sk, ch, sk.hip + 4, false);
    c.fillStyle = '#8b5e34'; rr(c, -sk.tw * 0.6, sk.sh + 4, sk.tw * 1.2, (sk.hip - sk.sh) * 0.6, 8); c.fill(); outline(c);
    drawLegs(c, sk, ph, pose, '#23232b', '#6b4426', { boots: true });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, '#d3d3d6');
    c.fillStyle = '#c94b4b';
    c.fillRect(-sk.tw / 2 + 1, sk.hip - 1, sk.tw - 2, 3);
    c.fillRect(-sk.tw / 2 + 1, sk.hip + 4, sk.tw - 2, 3);
    var vw = sk.tw * 0.36, vh = sk.hip - sk.sh - 4;
    c.fillStyle = '#b79655';
    rr(c, -sk.tw / 2, sk.sh - 3, vw, vh, 5); c.fill(); outline(c, 2);
    rr(c, sk.tw / 2 - vw, sk.sh - 3, vw, vh, 5); c.fill(); outline(c, 2);
    c.fillStyle = '#9c7d42';
    rr(c, -sk.tw / 2 + 2, sk.sh + vh * 0.45, vw - 4, 8, 2); c.fill();
    rr(c, sk.tw / 2 - vw + 2, sk.sh + vh * 0.45, vw - 4, 8, 2); c.fill();
    c.fillStyle = '#6b4426'; c.fillRect(-sk.tw / 2, sk.hip - 8, sk.tw, 5);
    c.fillStyle = '#ff4fa3'; ellipse(c, 0, sk.hip - 5.5, 3, 3); c.fill();
    var hands = drawArms(c, sk, ph, pose, t, '#d3d3d6', ch.skin);
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'teeth', seed: 0.3 });
      hairFrontParted(c, sk, ch, toHead(sk, sk.sh + 26));
      c.strokeStyle = OUT; c.lineWidth = 8; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-32, hy - 8); c.quadraticCurveTo(0, hy - 28, 32, hy - 8); c.stroke();
      c.strokeStyle = '#2a9d8f'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(-32, hy - 8); c.quadraticCurveTo(0, hy - 28, 32, hy - 8); c.stroke();
      c.fillStyle = '#4a4a4a'; rr(c, -9, hy - 31, 18, 12, 4); c.fill(); outline(c, 2);
      c.fillStyle = '#ffe066'; ellipse(c, 0, hy - 25, 4.5, 4.5); c.fill();
      c.fillStyle = 'rgba(255,240,150,0.35)'; ellipse(c, 0, hy - 25, 9, 9); c.fill();
    });
    if (!o.noProp && pose !== 'up' && pose !== 'ski') {
      var hh = hands[1];
      c.fillStyle = 'rgba(255,120,200,0.3)'; ellipse(c, hh[0] + 4, hh[1] - 9, 15 + Math.sin(t * 5) * 2, 15 + Math.sin(t * 5) * 2); c.fill();
      drawGem(c, hh[0] + 4, hh[1] - 9, 10, '#ff4fa3');
    }
  },

  ewan: function (c, sk, ph, pose, t, ch, o) {
    drawLegs(c, sk, ph, pose, ch.skin, '#7a5230', { boots: true, fur: true });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, ch.skin);
    c.fillStyle = '#d8923a';
    c.beginPath();
    c.moveTo(-sk.tw / 2, sk.sh + 14);
    c.lineTo(sk.tw / 2 - 12, sk.sh - 3);
    c.lineTo(sk.tw / 2, sk.sh + 1);
    c.lineTo(sk.tw / 2 + 2, sk.hip + 8);
    for (var i = 1; i <= 6; i++) {
      var x = sk.tw / 2 + 2 - i * (sk.tw + 4) / 6;
      c.lineTo(x, sk.hip + (i % 2 ? 16 : 8));
    }
    c.closePath(); c.fill(); outline(c);
    c.fillStyle = '#8a4f1c';
    var spots = [[-8, -10], [6, -24], [10, -6], [-4, -28], [-14, -2], [2, 2]];
    for (var s = 0; s < spots.length; s++) { ellipse(c, spots[s][0], sk.hip + spots[s][1], 3.5, 2.6); c.fill(); }
    limb(c, -sk.tw / 2, sk.hip - 3, sk.tw / 2, sk.hip - 3, 3, '#6b3f1a');
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(0, sk.sh - 6, 12, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
    c.fillStyle = '#fffaf0';
    for (var k = -2; k <= 2; k++) {
      var a = Math.PI / 2 + k * 0.28, tx = Math.cos(a) * 12, ty = sk.sh - 6 + Math.sin(a) * 12;
      c.beginPath(); c.moveTo(tx - 2.2, ty); c.lineTo(tx + 2.2, ty); c.lineTo(tx, ty + 6); c.closePath(); c.fill();
    }
    var hands = drawArms(c, sk, ph, pose, t, ch.skin, ch.skin);
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'smile', seed: 1.1 });
      hairShort(c, sk, ch);
      c.save(); c.translate(22, hy - 26); c.rotate(0.5); drawBone(c, 0, 0, 11); c.restore();
    });
    if (!o.noProp && pose !== 'up' && pose !== 'ski') {
      drawClub(c, hands[1][0], hands[1][1]);
      c.fillStyle = ch.skin; ellipse(c, hands[1][0], hands[1][1], 6.5, 6.5); c.fill(); outline(c, 2);
    }
  },

  ander: function (c, sk, ph, pose, t, ch, o) {
    hairBack(c, sk, ch, sk.sh + 4, true);
    drawLegs(c, sk, ph, pose, '#cfa52f', '#9cc6e6', { sole: '#ffffff' });
    drawNeck(c, sk, ch);
    c.fillStyle = '#24355c'; ellipse(c, 0, sk.sh - 2, sk.tw * 0.55, 9); c.fill(); outline(c, 2);
    drawTorso(c, sk, '#2d4170');
    limb(c, 0, sk.sh + 2, 0, sk.hip + 4, 2, '#8fa3c9');
    var vw = sk.tw * 0.36;
    c.fillStyle = '#f4a018';
    rr(c, -sk.tw / 2, sk.sh - 2, vw, sk.hip - sk.sh + 4, 5); c.fill(); outline(c, 2);
    rr(c, sk.tw / 2 - vw, sk.sh - 2, vw, sk.hip - sk.sh + 4, 5); c.fill(); outline(c, 2);
    c.fillStyle = '#e8eef2';
    var sy = sk.sh + (sk.hip - sk.sh) * 0.55;
    c.fillRect(-sk.tw / 2 + 1, sy, vw - 2, 4); c.fillRect(sk.tw / 2 - vw + 1, sy, vw - 2, 4);
    c.fillStyle = '#2f7fd8'; ellipse(c, -sk.tw / 2 + vw / 2, sk.sh + 10, 5.5, 5.5); c.fill(); outline(c, 1.5);
    drawPaw(c, -sk.tw / 2 + vw / 2, sk.sh + 10, 4.5, '#fff');
    var hands = drawArms(c, sk, ph, pose, t, '#2d4170', ch.skin);
    inHead(c, sk, function () {
      drawFace(c, sk, ch, t, { mouth: 'open', seed: 2.2 });
      hairWavyFront(c, sk, ch);
    });
    if (!o.noProp && pose !== 'up' && pose !== 'ski') {
      var hh = hands[1];
      c.fillStyle = '#3a3a3a'; rr(c, hh[0] - 2, hh[1] - 22, 10, 20, 3); c.fill(); outline(c, 1.5);
      c.fillStyle = '#7fd1ff'; rr(c, hh[0], hh[1] - 19, 6, 7, 1); c.fill();
      limb(c, hh[0] + 6, hh[1] - 22, hh[0] + 6, hh[1] - 30, 2, '#3a3a3a');
      c.fillStyle = ch.skin; ellipse(c, hh[0], hh[1], 6.5, 6.5); c.fill(); outline(c, 2);
    }
  },

  /* Mami: esquiadora. Pelo castaño muy largo con raya al medio y puntas claras, gafas verdes en la cabeza. */
  mami: function (c, sk, ph, pose, t, ch, o) {
    hairBack(c, sk, ch, sk.hip - 4, false);
    c.strokeStyle = ch.hairHi; c.lineWidth = 4; c.lineCap = 'round';
    for (var s = -1; s <= 1; s += 2) {
      for (var k = 0; k < 3; k++) {
        var x = s * (sk.r * 0.55 + k * 6);
        c.beginPath(); c.moveTo(x, sk.sh + 20); c.quadraticCurveTo(x + s * 4, sk.sh + 45, x + s * 2, sk.hip - 6); c.stroke();
      }
    }
    drawLegs(c, sk, ph, pose, '#2c3e50', '#f2f4f5', { w: 16, boots: true });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, '#d63a5c');
    var by = sk.sh + (sk.hip - sk.sh) * 0.4;
    c.fillStyle = '#ffffff'; c.fillRect(-sk.tw / 2 + 1, by, sk.tw - 2, 6);
    c.fillStyle = '#2c3e50'; c.fillRect(-sk.tw / 2 + 1, by + 6, sk.tw - 2, 3);
    limb(c, 0, sk.sh, 0, sk.hip + 6, 2, '#8c2038');
    c.fillStyle = '#b02a48'; rr(c, -sk.r * 0.6, sk.sh - 10, sk.r * 1.2, 13, 6); c.fill(); outline(c, 2);
    drawArms(c, sk, ph, pose, t, '#d63a5c', ch.skin, { w: 13, glove: '#2c3e50' });
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'teeth', seed: 0.7 });
      hairFrontParted(c, sk, ch, toHead(sk, sk.hip - 14));
      c.strokeStyle = OUT; c.lineWidth = 6;
      rr(c, -20, hy - 38, 16, 11, 4); c.stroke(); rr(c, 4, hy - 38, 16, 11, 4); c.stroke();
      c.strokeStyle = '#1f8f4e'; c.lineWidth = 3.5;
      rr(c, -20, hy - 38, 16, 11, 4); c.stroke(); rr(c, 4, hy - 38, 16, 11, 4); c.stroke();
      limb(c, -4, hy - 33, 4, hy - 33, 3, '#1f8f4e');
      c.fillStyle = 'rgba(40,90,60,0.4)';
      rr(c, -18.5, hy - 36.5, 13, 8, 3); c.fill(); rr(c, 5.5, hy - 36.5, 13, 8, 3); c.fill();
    });
  },

  /* Papi: nadador. Pelo corto oscuro con un toque canoso en las sienes y barba de pocos días. */
  papi: function (c, sk, ph, pose, t, ch, o) {
    drawLegs(c, sk, ph, pose, ch.skin, ch.skin, { w: 15, toes: true });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, ch.skin);
    var ty = sk.sh + (sk.hip - sk.sh) * 0.32;
    c.strokeStyle = 'rgba(150,90,60,0.4)'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-sk.tw * 0.32, ty); c.quadraticCurveTo(-sk.tw * 0.12, ty + 7, -1, ty); c.stroke();
    c.beginPath(); c.moveTo(sk.tw * 0.32, ty); c.quadraticCurveTo(sk.tw * 0.12, ty + 7, 1, ty); c.stroke();
    c.fillStyle = '#1f3a68'; rr(c, -sk.tw / 2 - 1, sk.hip - 12, sk.tw + 2, 26, 7); c.fill(); outline(c);
    c.fillStyle = '#4fc3f7'; c.fillRect(-sk.tw / 2 + 1, sk.hip - 6, 5, 18); c.fillRect(sk.tw / 2 - 6, sk.hip - 6, 5, 18);
    limb(c, -sk.tw * 0.3, sk.sh - 2, 0, ty + 14, 4, '#e74c3c');
    limb(c, sk.tw * 0.3, sk.sh - 2, 0, ty + 14, 4, '#2f7fd8');
    c.fillStyle = '#f1c40f'; ellipse(c, 0, ty + 20, 8, 8); c.fill(); outline(c, 2);
    c.strokeStyle = '#c99a06'; c.lineWidth = 2; ellipse(c, 0, ty + 20, 5, 5); c.stroke();
    drawArms(c, sk, ph, pose, t, ch.skin, ch.skin, { w: 14 });
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'teeth', seed: 1.6 });
      c.fillStyle = 'rgba(70,52,40,0.2)';
      c.beginPath(); c.moveTo(-29, hy + 8); c.quadraticCurveTo(-26, hy + 36, 0, hy + 37); c.quadraticCurveTo(26, hy + 36, 29, hy + 8);
      c.quadraticCurveTo(19, hy + 31, 0, hy + 32); c.quadraticCurveTo(-19, hy + 31, -29, hy + 8); c.fill();
      c.fillStyle = 'rgba(60,44,34,0.55)';
      c.beginPath(); c.moveTo(-12, hy + 15); c.quadraticCurveTo(0, hy + 9, 12, hy + 15); c.quadraticCurveTo(0, hy + 12.5, -12, hy + 15); c.fill();
      var capa = function () {
        c.beginPath();
        c.moveTo(-33, hy + 2);
        c.arc(0, hy - 2, 34, Math.PI * 0.98, Math.PI * 2.02);
        c.lineTo(33, hy + 2);
        c.lineTo(29, hy - 12);
        c.quadraticCurveTo(22, hy - 22, 8, hy - 21);
        c.lineTo(2, hy - 16);
        c.quadraticCurveTo(-18, hy - 22, -29, hy - 12);
        c.closePath();
      };
      c.fillStyle = ch.hairSide; capa(); c.fill();
      c.save(); c.beginPath(); c.rect(-40, hy - 60, 80, 52); c.clip();
      c.fillStyle = ch.hair; capa(); c.fill();
      c.restore();
      capa(); outline(c, 2.8);
      c.strokeStyle = ch.hairHi; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-14, hy - 28); c.quadraticCurveTo(0, hy - 33, 14, hy - 28); c.stroke();
      hairShine(c, hy + 4);
      limb(c, -33, hy - 25, 33, hy - 25, 7, OUT);
      limb(c, -33, hy - 25, 33, hy - 25, 4, '#1f3a68');
      c.fillStyle = '#4fc3f7';
      rr(c, -22, hy - 35, 17, 12, 6); c.fill(); outline(c, 2.5);
      rr(c, 5, hy - 35, 17, 12, 6); c.fill(); outline(c, 2.5);
      c.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(c, -17, hy - 31, 3, 2); c.fill(); ellipse(c, 10, hy - 31, 3, 2); c.fill();
    });
  }
};

function drawCharacter(c, id, x, y, s, o) {
  o = o || {};
  var ch = CHARS[id], sk = skel(ch), t = o.t || 0, pose = o.pose || 'idle';
  var ph = pose === 'run' ? Math.sin(t * 15) : 0;
  c.save(); c.translate(x, y);
  if (!o.noFx && (pose === 'run' || pose === 'jump')) comicFx(c, sk, s, pose, t, o.facing || 1);
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,0.22)'; ellipse(c, 0, 0, (sk.tw * 0.7 + 8) * s, 6 * s); c.fill(); }
  c.scale(s * (o.facing || 1), s);
  var bob = pose === 'run' ? -Math.abs(ph) * 4 : ((pose === 'idle' || pose === 'wave') ? Math.sin(t * 2.2) * 1.2 : 0);
  c.translate(0, bob);
  if (o.real || (REALISTA[id] && o.real !== false)) REAL_STYLE[id](c, realSkel(ch), ph, pose, t, ch, o);
  else STYLE[id](c, sk, ph, pose, t, ch, o);
  c.restore();
}

/* Líneas de movimiento de cómic. */
function comicFx(c, sk, s, pose, t, facing) {
  c.strokeStyle = 'rgba(27,19,14,0.55)'; c.lineCap = 'round'; c.lineWidth = Math.max(1, 3 * s);
  var w = (sk.tw / 2 + 14) * s;
  if (pose === 'run') {
    for (var i = 0; i < 3; i++) {
      var yy = (sk.hip - 10 + i * (sk.sh - sk.hip) * 0.6) * s, len = (26 + ((i * 7 + Math.floor(t * 10)) % 3) * 10) * s;
      c.beginPath(); c.moveTo(-facing * w, yy); c.lineTo(-facing * (w + len), yy); c.stroke();
    }
  } else {
    for (var k = -2; k <= 2; k++) {
      var a = Math.PI / 2 + k * 0.38;
      c.beginPath(); c.moveTo(Math.cos(a) * 16 * s, 2 * s + Math.sin(a) * 4 * s); c.lineTo(Math.cos(a) * 34 * s, 4 * s + Math.sin(a) * 14 * s); c.stroke();
    }
  }
}

function drawPortrait(c, id, x, y, r, t, bg) {
  var ch = CHARS[id], sk = skel(ch);
  c.save();
  ellipse(c, x, y, r, r); c.fillStyle = bg || ch.color; c.fill();
  c.clip();
  var s = (r * 0.6) / sk.r;
  var feetY = y + r * 0.12 - sk.head * s;
  drawCharacter(c, id, x, feetY, s, { t: t, noProp: true, noShadow: true, noFx: true });
  c.restore();
  c.lineWidth = Math.max(2, r * 0.08); c.strokeStyle = '#fff3d0';
  ellipse(c, x, y, r, r); c.stroke();
}

/* ---------- Cachorros ---------- */
var PUP_COLORS = [
  { color: '#c98b4b', light: '#f5e6cc', ear: '#8a5a2e' },
  { color: '#f1f1f1', light: '#ffffff', ear: '#c9b8a6' },
  { color: '#4a4a4a', light: '#d9d9d9', ear: '#262626' },
  { color: '#e0b36b', light: '#fff3d6', ear: '#b07a3a' },
  { color: '#9a9a9a', light: '#eeeeee', ear: '#5e5e5e' }
];
function drawPuppy(c, x, y, s, o) {
  o = o || {};
  var t = o.t || 0, col = o.color || '#c98b4b', light = o.light || '#f5e6cc', ear = o.ear || '#8a5a2e';
  c.save(); c.translate(x, y); c.scale(s * (o.facing || 1), s);
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,0.2)'; ellipse(c, 0, 1, 20, 4); c.fill(); }
  c.save(); c.translate(-15, -18); c.rotate(Math.sin(t * 12) * 0.5 - 0.6);
  c.fillStyle = col; rr(c, -3, -16, 6, 17, 3); c.fill(); c.restore();
  c.fillStyle = col;
  rr(c, -13, -11, 7, 11, 3); c.fill(); rr(c, 6, -11, 7, 11, 3); c.fill();
  ellipse(c, 0, -17, 17, 11); c.fill();
  c.fillStyle = light; ellipse(c, 4, -13, 9, 6); c.fill();
  c.fillStyle = col; ellipse(c, 12, -33, 13, 12); c.fill();
  c.fillStyle = ear;
  c.save(); c.translate(3, -39); c.rotate(0.5 + Math.sin(t * 6) * 0.1); ellipse(c, 0, 6, 5, 10); c.fill(); c.restore();
  c.save(); c.translate(21, -40); c.rotate(-0.4 - Math.sin(t * 6) * 0.1); ellipse(c, 0, 6, 5, 10); c.fill(); c.restore();
  c.fillStyle = light; ellipse(c, 16, -28, 7.5, 5.5); c.fill();
  c.fillStyle = '#222'; ellipse(c, 18, -30, 2.8, 2.1); c.fill();
  ellipse(c, 8, -35, 2, 2.3); c.fill(); ellipse(c, 16, -36, 2, 2.3); c.fill();
  c.fillStyle = '#fff'; ellipse(c, 8.6, -35.8, 0.7, 0.7); c.fill(); ellipse(c, 16.6, -36.8, 0.7, 0.7); c.fill();
  if (o.collar) {
    c.fillStyle = o.collar; rr(c, 4, -24, 17, 4, 2); c.fill();
    c.fillStyle = '#ffd34d'; ellipse(c, 12, -19, 2.6, 2.6); c.fill();
  }
  c.restore();
}

/* ---------- T-Rex ---------- */
function trexLeg(c, x, ph, col) {
  c.fillStyle = col;
  ellipse(c, x, -100, 30, 40); c.fill();
  limb(c, x + 6, -78, x + ph * 26, -12, 18, col);
  ellipse(c, x + ph * 26 + 12, -7, 23, 9); c.fill();
  c.fillStyle = '#f4ecd8';
  for (var i = 0; i < 3; i++) {
    var cx = x + ph * 26 + 24 + i * 5;
    c.beginPath(); c.moveTo(cx, -10); c.lineTo(cx + 7, -4); c.lineTo(cx, -2); c.closePath(); c.fill();
  }
}
function drawTRex(c, x, y, s, t, o) {
  o = o || {};
  var run = o.run !== false, ph = run ? Math.sin(t * 10) : 0;
  var jaw = o.jaw !== undefined ? o.jaw : (0.18 + 0.14 * Math.sin(t * 5));
  var G = '#a3301c', D = '#5a120a', B = '#f4c98d';
  c.save(); c.translate(x, y); c.scale(s, s);
  if (!o.sinSombra) { c.fillStyle = 'rgba(0,0,0,0.25)'; ellipse(c, 0, 0, 120, 12); c.fill(); }
  c.fillStyle = G;
  c.beginPath(); c.moveTo(-40, -160); c.quadraticCurveTo(-150, -150 + ph * 6, -215, -118 + ph * 10);
  c.quadraticCurveTo(-140, -100, -30, -98); c.closePath(); c.fill();
  trexLeg(c, -15, -ph, D);
  c.fillStyle = G; ellipse(c, 0, -135, 88, 56, -0.25); c.fill();
  c.fillStyle = B; ellipse(c, 28, -110, 50, 26, -0.3); c.fill();
  c.fillStyle = D;
  ellipse(c, -30, -168, 9, 6); c.fill(); ellipse(c, 0, -178, 8, 5); c.fill(); ellipse(c, -60, -150, 7, 5); c.fill();
  trexLeg(c, 10, ph, G);
  c.fillStyle = G;
  c.beginPath(); c.moveTo(35, -175); c.quadraticCurveTo(70, -222, 100, -220); c.lineTo(115, -168); c.closePath(); c.fill();
  c.save(); c.translate(92, -222);
  c.save(); c.translate(0, 6); c.rotate(jaw);
  c.fillStyle = '#8b1e1e'; rr(c, -6, -4, 98, 16, 8); c.fill();
  c.fillStyle = D; rr(c, -10, 0, 102, 22, 10); c.fill();
  c.fillStyle = '#fffbea';
  for (var i = 0; i < 7; i++) { var tx = 8 + i * 12; c.beginPath(); c.moveTo(tx, 1); c.lineTo(tx + 5, -8); c.lineTo(tx + 10, 1); c.closePath(); c.fill(); }
  c.restore();
  c.fillStyle = G; rr(c, -22, -44, 128, 54, 24); c.fill();
  c.fillStyle = '#fffbea';
  for (var j = 0; j < 8; j++) { var ux = 6 + j * 12; c.beginPath(); c.moveTo(ux, 8); c.lineTo(ux + 5, 18); c.lineTo(ux + 10, 8); c.closePath(); c.fill(); }
  c.fillStyle = '#fff'; ellipse(c, 22, -22, 11, 11); c.fill();
  c.fillStyle = '#1a1a1a'; ellipse(c, 25, -21, 5.5, 6.5); c.fill();
  c.fillStyle = '#fff'; ellipse(c, 27, -23, 2, 2); c.fill();
  limb(c, 6, -38, 34, -31, 5, D);
  c.fillStyle = D; ellipse(c, 96, -28, 4, 3); c.fill();
  c.restore();
  c.strokeStyle = G; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(62, -140); c.lineTo(84, -124 + ph * 3); c.lineTo(96, -130); c.stroke();
  c.restore();
}

/* =====================================================================
   ESTILO SEMIRREALISTA (en prueba). Proporciones de persona real (cabeza
   más pequeña), cara con rasgos más naturales, luces y sombras suaves.
   Se activa por personaje con REALISTA[id] = true.
   ===================================================================== */
var REALISTA = { adelyn: false, ewan: false, ander: false, mami: false, papi: false };
var REAL_RATIO = { adelyn: 6.0, ewan: 5.6, ander: 5.0, mami: 7.2, papi: 7.4 };
var REAL_OUT = 'rgba(60,34,22,0.55)';

function hexMix(hex, to, f) {
  var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  var r = Math.round(((a >> 16) & 255) * (1 - f) + ((b >> 16) & 255) * f);
  var g = Math.round(((a >> 8) & 255) * (1 - f) + ((b >> 8) & 255) * f);
  var bl = Math.round((a & 255) * (1 - f) + (b & 255) * f);
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
}
function realSkel(ch) {
  if (ch._rs) return ch._rs;
  var H = ch.cm * PX_CM, hu = H / REAL_RATIO[ch.id], adult = ch.level === 'adulto', papi = ch.id === 'papi';
  var rs = { H: H, hu: hu, adult: adult, k: hu / 100 };
  rs.top = -H; rs.headC = -H + hu * 0.5; rs.chin = -H + hu;
  rs.sh = -H + hu * (adult ? 1.42 : 1.3);
  rs.hip = -H * (adult ? 0.49 : 0.46);
  rs.waist = rs.sh + (rs.hip - rs.sh) * 0.62;
  rs.knee = rs.hip * 0.55;
  rs.sw = hu * (papi ? 1.12 : adult ? 0.86 : 0.74);
  rs.hw = hu * (papi ? 0.72 : adult ? 0.84 : 0.62);
  rs.ww = hu * (papi ? 0.74 : adult ? 0.6 : 0.58);
  rs.arm = [hu * (adult ? 1.45 : 1.3), hu * (adult ? 1.22 : 1.08)];
  rs.aw = papi ? [hu * 0.4, hu * 0.32, hu * 0.22] : adult ? [hu * 0.3, hu * 0.25, hu * 0.18] : [hu * 0.3, hu * 0.25, hu * 0.19];
  rs.lw = papi ? [hu * 0.58, hu * 0.38, hu * 0.24] : adult ? [hu * 0.56, hu * 0.36, hu * 0.22] : [hu * 0.5, hu * 0.34, hu * 0.22];
  ch._rs = rs;
  return rs;
}
/* Forma de un segmento de brazo o pierna que se estrecha de w1 a w2. */
function segShape(c, x1, y1, w1, x2, y2, w2) {
  var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, a = Math.atan2(dy, dx);
  c.beginPath();
  c.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2);
  c.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
  c.arc(x2, y2, w2 / 2, a + Math.PI / 2, a - Math.PI / 2, true);
  c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  c.arc(x1, y1, w1 / 2, a - Math.PI / 2, a + Math.PI / 2, true);
  c.closePath();
}
/* Miembro de dos tramos (hombro-codo-muñeca o cadera-rodilla-tobillo). */
function realLimb(c, P, Wd, col, shade) {
  c.fillStyle = REAL_OUT;
  segShape(c, P[0][0], P[0][1], Wd[0] + 2, P[1][0], P[1][1], Wd[1] + 2); c.fill();
  segShape(c, P[1][0], P[1][1], Wd[1] + 2, P[2][0], P[2][1], Wd[2] + 2); c.fill();
  c.fillStyle = col;
  segShape(c, P[0][0], P[0][1], Wd[0], P[1][0], P[1][1], Wd[1]); c.fill();
  segShape(c, P[1][0], P[1][1], Wd[1], P[2][0], P[2][1], Wd[2]); c.fill();
  if (shade !== false) {
    c.fillStyle = 'rgba(40,20,10,0.13)';
    for (var i = 0; i < 2; i++) {
      var o1 = Wd[i] * 0.28, o2 = Wd[i + 1] * 0.28;
      segShape(c, P[i][0] + o1, P[i][1], Wd[i] * 0.42, P[i + 1][0] + o2, P[i + 1][1], Wd[i + 1] * 0.42); c.fill();
    }
  }
}
function realJoint(x, y, L, a, side) { return [x + Math.sin(a) * L * side, y + Math.cos(a) * L]; }
function realArms(rs, pose, ph, t) {
  var res = [];
  for (var i = 0; i < 2; i++) {
    var side = i ? 1 : -1, a1, a2;
    if (pose === 'run') { a1 = 0.3 + ph * side * 0.35; a2 = a1 - 1.3; }
    else if (pose === 'jump') { a1 = 2.3; a2 = 2.6; }
    else if (pose === 'up') { a1 = 2.75; a2 = 3.0; }
    else if (pose === 'wave' && i) { a1 = 2.2; a2 = 2.85 + Math.sin(t * 9) * 0.3; }
    else if (pose === 'ski') { a1 = 0.38; a2 = -0.2; }
    else { a1 = 0.13; a2 = 0.05 + Math.sin(t * 2 + i) * 0.02; }
    var s = [side * (rs.sw - rs.aw[0] * 0.45), rs.sh + rs.hu * 0.14];
    var e = realJoint(s[0], s[1], rs.arm[0], a1, side);
    var w = realJoint(e[0], e[1], rs.arm[1], a2, side);
    res.push([s, e, w]);
  }
  return res;
}
function realLegs(rs, pose, ph) {
  var res = [], L1 = rs.knee - rs.hip, L2 = -rs.hu * 0.16 - rs.knee;
  for (var i = 0; i < 2; i++) {
    var side = i ? 1 : -1, a1 = 0.05, a2 = -0.01, k1 = 1, k2 = 1;
    if (pose === 'run') { var l = Math.max(0, ph * side); k1 = 1 - 0.35 * l; k2 = 1 - 0.15 * l; a1 = 0.08 + 0.25 * l; a2 = -0.1 - 0.3 * l; }
    else if (pose === 'jump') { a1 = 0.5; a2 = -0.55; k1 = 0.82; k2 = 0.9; }
    else if (pose === 'ski') { a1 = 0.14; a2 = -0.14; k1 = 0.94; }
    var h = [side * rs.hw * 0.48, rs.hip - rs.hu * 0.1];
    var k = realJoint(h[0], h[1], L1 * k1, a1, side);
    var an = realJoint(k[0], k[1], L2 * k2, a2, side);
    res.push([h, k, an]);
  }
  return res;
}
function realHand(c, p, r, skin) {
  c.fillStyle = REAL_OUT; ellipse(c, p[0], p[1] + r * 0.3, r * 0.82 + 1, r * 1.12 + 1); c.fill();
  c.fillStyle = skin; ellipse(c, p[0], p[1] + r * 0.3, r * 0.82, r * 1.12); c.fill();
}
function realTorsoPath(c, rs, o) {
  o = o || {};
  var sw = rs.sw, ww = rs.ww * (o.loose || 1), hw = rs.hw * (o.loose || 1), sh = rs.sh, wa = rs.waist, hip = o.bottom || rs.hip, hu = rs.hu;
  c.beginPath();
  c.moveTo(-hu * 0.24, sh - hu * 0.3);
  c.bezierCurveTo(-hu * 0.4, sh - hu * 0.12, -sw * 0.8, sh - hu * 0.14, -sw, sh + hu * 0.2);
  c.bezierCurveTo(-sw * 0.98, sh + hu * 0.75, -ww * 1.05, wa - hu * 0.35, -ww, wa);
  c.quadraticCurveTo(-hw * 1.06, (wa + hip) / 2, -hw, hip);
  c.lineTo(hw, hip);
  c.quadraticCurveTo(hw * 1.06, (wa + hip) / 2, ww, wa);
  c.bezierCurveTo(ww * 1.05, wa - hu * 0.35, sw * 0.98, sh + hu * 0.75, sw, sh + hu * 0.2);
  c.bezierCurveTo(sw * 0.8, sh - hu * 0.14, hu * 0.4, sh - hu * 0.12, hu * 0.24, sh - hu * 0.3);
  c.closePath();
}
function realFill(c, col, path) {
  path(); c.fillStyle = col; c.fill();
  c.lineWidth = 1.4; c.strokeStyle = REAL_OUT; c.stroke();
}
function realShadeRight(c, rs, path, a) {
  c.save(); path(); c.clip();
  var g = c.createLinearGradient(-rs.sw, 0, rs.sw, 0);
  g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,15,5,' + (a || 0.22) + ')');
  c.fillStyle = g; c.fillRect(-rs.sw * 1.2, rs.top, rs.sw * 2.4, rs.H);
  c.restore();
}
function realNeck(c, rs, ch) {
  var w = rs.hu * (rs.adult ? 0.4 : 0.36) * (ch.id === 'papi' ? 1.15 : 1), y0 = rs.chin - rs.hu * 0.25, y1 = rs.sh + rs.hu * 0.05;
  c.fillStyle = ch.skin; c.fillRect(-w / 2, y0, w, y1 - y0);
  c.strokeStyle = REAL_OUT; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-w / 2, y0); c.lineTo(-w / 2, y1); c.moveTo(w / 2, y0); c.lineTo(w / 2, y1); c.stroke();
  c.fillStyle = 'rgba(90,40,20,0.22)'; c.fillRect(-w / 2, y0, w, rs.hu * 0.22);
}
/* Cabeza en unidades de cabeza: alto 100, centro (0,0); barbilla en y=50. */
function realHeadPath(c, o) {
  var wide = o.male ? 1 : 0.94, kid = o.kid;
  c.beginPath();
  c.moveTo(-38 * wide, -6);
  c.bezierCurveTo(-40 * wide, -48, 40 * wide, -48, 38 * wide, -6);
  if (kid) c.bezierCurveTo(38, 24, 22, 48, 0, 50);
  else if (o.male) c.bezierCurveTo(37, 24, 25, 46, 0, 50);
  else c.bezierCurveTo(35 * wide, 22, 20, 47, 0, 50);
  if (kid) c.bezierCurveTo(-22, 48, -38, 24, -38, -6);
  else if (o.male) c.bezierCurveTo(-25, 46, -37, 24, -38, -6);
  else c.bezierCurveTo(-20, 47, -35 * wide, 22, -38 * wide, -6);
  c.closePath();
}
function realFace(c, ch, t, o) {
  var skin = ch.skin, dark = hexMix(skin, '#7a3b22', 0.35);
  /* orejas */
  for (var s = -1; s <= 1; s += 2) {
    c.fillStyle = REAL_OUT; ellipse(c, s * 37, 8, 7.5, 12.5); c.fill();
    c.fillStyle = skin; ellipse(c, s * 37, 8, 6.2, 11.2); c.fill();
    c.fillStyle = dark; ellipse(c, s * 37.5, 8, 2.6, 6); c.fill();
  }
  realHeadPath(c, o);
  var g = c.createRadialGradient(-12, -10, 8, 0, 6, 62);
  g.addColorStop(0, hexMix(skin, '#ffffff', 0.18)); g.addColorStop(0.6, skin); g.addColorStop(1, hexMix(skin, '#8a4a2a', 0.25));
  c.fillStyle = g; c.fill();
  c.lineWidth = 2.2; c.strokeStyle = REAL_OUT; c.stroke();
  /* mejillas */
  c.fillStyle = 'rgba(230,110,100,' + (o.kid ? 0.22 : 0.13) + ')';
  ellipse(c, -21, 20, 8, 5); c.fill(); ellipse(c, 21, 20, 8, 5); c.fill();
  /* ojos */
  var ew = o.kid ? 9.5 : 8.6, eh = o.kid ? 5.2 : 4.4, ey = 3;
  var blink = ((t + (o.seed || 0)) % 3.8) < 0.12;
  for (var e = -1; e <= 1; e += 2) {
    var ex = e * 15.5;
    c.fillStyle = 'rgba(120,60,40,0.16)'; ellipse(c, ex, ey - 3, ew + 2, eh + 2.5); c.fill();
    if (blink) {
      c.strokeStyle = '#3a2418'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(ex - ew, ey); c.quadraticCurveTo(ex, ey + 3, ex + ew, ey); c.stroke();
      continue;
    }
    c.beginPath(); c.moveTo(ex - ew, ey);
    c.quadraticCurveTo(ex - 1, ey - eh * 1.9, ex + ew, ey - 0.5);
    c.quadraticCurveTo(ex + 1, ey + eh * 1.5, ex - ew, ey);
    c.fillStyle = '#fbf7f2'; c.fill();
    c.save(); c.clip();
    c.fillStyle = ch.eyes; ellipse(c, ex + 0.8, ey, 4.6, 4.6); c.fill();
    c.fillStyle = hexMix(ch.eyes, '#000000', 0.5); ellipse(c, ex + 0.8, ey, 2.2, 2.2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)'; ellipse(c, ex + 2.3, ey - 1.6, 1.3, 1.3); c.fill();
    c.fillStyle = 'rgba(80,40,20,0.25)'; c.fillRect(ex - ew, ey - eh * 2, ew * 2, eh * 0.9);
    c.restore();
    c.strokeStyle = '#2e1c12'; c.lineWidth = o.lashes ? 2.4 : 1.7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ex - ew, ey); c.quadraticCurveTo(ex - 1, ey - eh * 1.9, ex + ew, ey - 0.5); c.stroke();
    if (o.lashes) {
      c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(ex + e * ew * 0.95, ey - 0.8); c.lineTo(ex + e * (ew + 3), ey - 3.5); c.stroke();
      c.beginPath(); c.moveTo(ex + e * ew * 0.6, ey - eh * 0.9); c.lineTo(ex + e * (ew * 0.6 + 2), ey - eh * 0.9 - 3); c.stroke();
    }
    c.strokeStyle = 'rgba(120,60,40,0.35)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(ex - ew * 0.7, ey + eh * 0.95); c.quadraticCurveTo(ex, ey + eh * 1.3, ex + ew * 0.7, ey + eh * 0.95); c.stroke();
  }
  /* cejas */
  c.fillStyle = o.brow || hexMix(ch.hair, '#000000', 0.15);
  for (var b = -1; b <= 1; b += 2) {
    c.beginPath();
    c.moveTo(b * 7, -6.5);
    c.quadraticCurveTo(b * 15, -12.5 - (o.male ? 0 : 1.5), b * 24, -8);
    c.quadraticCurveTo(b * 15, -9.5 - (o.male ? 0 : 1.5), b * 7, -4);
    c.closePath(); c.fill();
  }
  /* nariz */
  c.strokeStyle = 'rgba(120,60,40,0.45)'; c.lineWidth = 1.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(3.5, 4); c.quadraticCurveTo(5.5, 13, 6.5, 19); c.stroke();
  c.fillStyle = 'rgba(120,60,40,0.18)'; ellipse(c, 0, 20, 7.5, 3.6); c.fill();
  c.fillStyle = 'rgba(70,30,20,0.55)'; ellipse(c, -3.6, 21, 2.1, 1.3); c.fill(); ellipse(c, 3.6, 21, 2.1, 1.3); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)'; ellipse(c, -0.5, 16, 2.2, 3); c.fill();
  /* boca */
  var my = 32, mw = o.kid ? 9.5 : 11, lip = o.lips || hexMix(skin, '#b5564f', 0.55);
  if (o.mouth === 'teeth') {
    c.beginPath(); c.moveTo(-mw, my - 1); c.quadraticCurveTo(0, my + 2, mw, my - 1); c.quadraticCurveTo(0, my + 10, -mw, my - 1);
    c.fillStyle = '#7a2e28'; c.fill();
    c.save(); c.clip(); c.fillStyle = '#fbf8f2'; c.fillRect(-mw, my - 2, mw * 2, 4.5); c.restore();
    c.strokeStyle = lip; c.lineWidth = 2; c.stroke();
  } else {
    c.strokeStyle = hexMix(lip, '#3a1a12', 0.35); c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-mw, my - 1.5); c.quadraticCurveTo(0, my + 3, mw, my - 1.5); c.stroke();
    c.fillStyle = lip; ellipse(c, 0, my + 3.5, mw * 0.55, 2.4); c.fill();
  }
  c.strokeStyle = 'rgba(120,60,40,0.25)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-mw - 2, my - 3); c.quadraticCurveTo(-mw - 3.5, my, -mw - 2, my + 2); c.stroke();
  c.beginPath(); c.moveTo(mw + 2, my - 3); c.quadraticCurveTo(mw + 3.5, my, mw + 2, my + 2); c.stroke();
}
function realInHead(c, rs, fn) {
  c.save(); c.translate(0, rs.headC); c.scale(rs.k, rs.k); fn(); c.restore();
}
function realFoot(c, p, side, rs, col, sole) {
  var fx = p[0] + side * rs.hu * 0.06, fw = rs.hu * 0.24, fh = rs.hu * 0.13;
  c.fillStyle = REAL_OUT; ellipse(c, fx, -fh + 0.5, fw + 1, fh + 1); c.fill();
  c.fillStyle = col; ellipse(c, fx, -fh + 0.5, fw, fh); c.fill();
  if (sole) { c.fillStyle = sole; c.fillRect(fx - fw, -2, fw * 2, 2); }
}

var REAL_STYLE = {
  papi: function (c, rs, ph, pose, t, ch, o) {
    var skin = ch.skin, legs = realLegs(rs, pose, ph), arms = realArms(rs, pose, ph, t);
    for (var i = 0; i < 2; i++) {
      realLimb(c, legs[i], rs.lw, skin);
      var side = i ? 1 : -1, an = legs[i][2];
      realFoot(c, an, side, rs, skin);
      c.fillStyle = '#2f86d0'; c.fillRect(an[0] + side * rs.hu * 0.06 - rs.hu * 0.26, -2.2, rs.hu * 0.52, 2.2);
      c.strokeStyle = '#2f86d0'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(an[0] + side * rs.hu * 0.06 - rs.hu * 0.16, -rs.hu * 0.05); c.lineTo(an[0] + side * rs.hu * 0.12, -rs.hu * 0.17);
      c.lineTo(an[0] + side * rs.hu * 0.06 + rs.hu * 0.16, -rs.hu * 0.05); c.stroke();
    }
    realNeck(c, rs, ch);
    var torso = function () { realTorsoPath(c, rs); };
    realFill(c, skin, torso);
    realShadeRight(c, rs, torso, 0.26);
    /* músculos suaves */
    var hu = rs.hu, py = rs.sh + hu * 0.62;
    c.strokeStyle = 'rgba(110,55,30,0.3)'; c.lineWidth = 1.3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-rs.sw * 0.78, rs.sh + hu * 0.25); c.quadraticCurveTo(-rs.sw * 0.6, py + hu * 0.12, -hu * 0.05, py); c.stroke();
    c.beginPath(); c.moveTo(rs.sw * 0.78, rs.sh + hu * 0.25); c.quadraticCurveTo(rs.sw * 0.6, py + hu * 0.12, hu * 0.05, py); c.stroke();
    c.beginPath(); c.moveTo(0, py + hu * 0.1); c.lineTo(0, rs.waist + hu * 0.25); c.stroke();
    for (var a = 0; a < 2; a++) {
      var ay = py + hu * (0.38 + a * 0.32);
      c.beginPath(); c.moveTo(-hu * 0.3, ay); c.quadraticCurveTo(-hu * 0.12, ay + hu * 0.05, -hu * 0.03, ay); c.stroke();
      c.beginPath(); c.moveTo(hu * 0.3, ay); c.quadraticCurveTo(hu * 0.12, ay + hu * 0.05, hu * 0.03, ay); c.stroke();
    }
    c.fillStyle = 'rgba(110,55,30,0.4)'; ellipse(c, 0, rs.waist + hu * 0.38, 1.2, 1.8); c.fill();
    /* bañador */
    var trunks = function () {
      c.beginPath();
      c.moveTo(-rs.hw * 1.02, rs.hip - hu * 0.62);
      c.lineTo(rs.hw * 1.02, rs.hip - hu * 0.62);
      c.lineTo(rs.hw * 1.12, rs.hip + hu * 0.55);
      c.lineTo(hu * 0.06, rs.hip + hu * 0.5);
      c.lineTo(0, rs.hip + hu * 0.05);
      c.lineTo(-hu * 0.06, rs.hip + hu * 0.5);
      c.lineTo(-rs.hw * 1.12, rs.hip + hu * 0.55);
      c.closePath();
    };
    realFill(c, '#1f3a68', trunks);
    c.save(); trunks(); c.clip();
    c.fillStyle = '#4fc3f7'; c.fillRect(-rs.hw * 1.2, rs.hip - hu * 0.62, hu * 0.14, hu * 1.3); c.fillRect(rs.hw * 1.2 - hu * 0.14, rs.hip - hu * 0.62, hu * 0.14, hu * 1.3);
    c.fillStyle = 'rgba(255,255,255,0.1)'; c.fillRect(-rs.hw * 1.2, rs.hip - hu * 0.62, rs.hw * 2.4, hu * 0.12);
    c.restore();
    realShadeRight(c, rs, trunks, 0.3);
    /* medalla */
    var my = rs.sh + hu * 0.95;
    limb(c, -hu * 0.42, rs.sh - hu * 0.08, 0, my - hu * 0.1, hu * 0.08, '#e74c3c');
    limb(c, hu * 0.42, rs.sh - hu * 0.08, 0, my - hu * 0.1, hu * 0.08, '#2f7fd8');
    c.fillStyle = '#e8b923'; ellipse(c, 0, my, hu * 0.17, hu * 0.17); c.fill();
    c.strokeStyle = '#a77d0a'; c.lineWidth = 1; ellipse(c, 0, my, hu * 0.11, hu * 0.11); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.6)'; ellipse(c, -hu * 0.05, my - hu * 0.06, hu * 0.04, hu * 0.03); c.fill();
    realInHead(c, rs, function () {
      realFace(c, ch, t, { male: true, mouth: 'teeth', seed: 1.6 });
      /* barba de pocos días */
      c.save(); realHeadPath(c, { male: true }); c.clip();
      c.fillStyle = 'rgba(60,40,30,0.16)';
      c.beginPath(); c.moveTo(-38, 14); c.bezierCurveTo(-34, 60, 34, 60, 38, 14); c.lineTo(30, 14);
      c.quadraticCurveTo(22, 26, 12, 25); c.quadraticCurveTo(0, 22, -12, 25); c.quadraticCurveTo(-22, 26, -30, 14); c.closePath(); c.fill();
      c.restore();
      /* pelo corto con sienes algo canosas */
      var cap = function () {
        c.beginPath();
        c.moveTo(-39, 2);
        c.bezierCurveTo(-44, -30, -28, -52, 0, -52);
        c.bezierCurveTo(28, -52, 44, -30, 39, 2);
        c.lineTo(36, 4); c.quadraticCurveTo(34, -10, 33, -18);
        c.quadraticCurveTo(22, -26, 10, -27);
        c.quadraticCurveTo(-2, -30, -14, -27);
        c.quadraticCurveTo(-28, -25, -33, -18);
        c.quadraticCurveTo(-34, -10, -36, 4);
        c.closePath();
      };
      cap();
      var hg = c.createLinearGradient(0, -52, 0, 4);
      hg.addColorStop(0, ch.hair); hg.addColorStop(0.62, ch.hair); hg.addColorStop(1, ch.hairSide);
      c.fillStyle = hg; c.fill();
      c.lineWidth = 2; c.strokeStyle = REAL_OUT; c.stroke();
      c.save(); cap(); c.clip();
      c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1.5;
      for (var h = 0; h < 9; h++) {
        var hx = -28 + h * 7;
        c.beginPath(); c.moveTo(hx, -28 + Math.abs(hx) * 0.1); c.quadraticCurveTo(hx + 6, -44, hx + 12, -46); c.stroke();
      }
      c.restore();
      /* gafas de natación en la frente */
      c.strokeStyle = '#1f3a68'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(-40, -22); c.quadraticCurveTo(0, -34, 40, -22); c.stroke();
      for (var gg = -1; gg <= 1; gg += 2) {
        c.fillStyle = REAL_OUT; ellipse(c, gg * 12, -30, 10.5, 7); c.fill();
        c.fillStyle = '#3ab4e8'; ellipse(c, gg * 12, -30, 9, 5.6); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.55)'; ellipse(c, gg * 12 - 3, -32, 3, 1.6); c.fill();
      }
    });
    for (var j = 0; j < 2; j++) {
      realLimb(c, arms[j], rs.aw, skin);
      realHand(c, arms[j][2], rs.aw[2] * 0.75, skin);
    }
  },

  adelyn: function (c, rs, ph, pose, t, ch, o) {
    var skin = ch.skin, hu = rs.hu, legs = realLegs(rs, pose, ph), arms = realArms(rs, pose, ph, t);
    var hairLen = (rs.waist - rs.headC) / rs.k;
    /* melena larga por detrás */
    realInHead(c, rs, function () {
      var hb = function () {
        c.beginPath();
        c.moveTo(-40, -8);
        c.bezierCurveTo(-46, -54, 46, -54, 40, -8);
        c.bezierCurveTo(46, 30, 58, hairLen * 0.6, 50, hairLen);
        c.quadraticCurveTo(25, hairLen + 10, 0, hairLen + 4);
        c.quadraticCurveTo(-25, hairLen + 10, -50, hairLen);
        c.bezierCurveTo(-58, hairLen * 0.6, -46, 30, -40, -8);
        c.closePath();
      };
      hb();
      var g = c.createLinearGradient(-50, 0, 50, 0);
      g.addColorStop(0, ch.hairHi); g.addColorStop(0.35, ch.hair); g.addColorStop(1, hexMix(ch.hair, '#000000', 0.25));
      c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = REAL_OUT; c.stroke();
    });
    for (var i = 0; i < 2; i++) {
      var side = i ? 1 : -1;
      realLimb(c, legs[i], rs.lw, '#2a2a33');
      /* bota */
      var k = legs[i][1], an = legs[i][2], bt = [lerp(k[0], an[0], 0.45), lerp(k[1], an[1], 0.45)];
      c.fillStyle = REAL_OUT; segShape(c, bt[0], bt[1], rs.lw[1] * 1.1 + 2, an[0], an[1], rs.lw[2] * 1.3 + 2); c.fill();
      c.fillStyle = '#6b4426'; segShape(c, bt[0], bt[1], rs.lw[1] * 1.1, an[0], an[1], rs.lw[2] * 1.3); c.fill();
      c.fillStyle = '#8a5c36'; c.fillRect(bt[0] - rs.lw[1] * 0.55, bt[1] - 1, rs.lw[1] * 1.1, 2.4);
      realFoot(c, an, side, rs, '#6b4426', '#3a2414');
    }
    /* camiseta gris de manga larga */
    realNeck(c, rs, ch);
    var torso = function () { realTorsoPath(c, rs, { loose: 1.06, bottom: rs.hip + hu * 0.12 }); };
    realFill(c, '#cfd2d8', torso);
    c.save(); torso(); c.clip();
    c.fillStyle = '#c94b4b'; c.fillRect(-rs.sw, rs.hip - hu * 0.12, rs.sw * 2, hu * 0.06); c.fillRect(-rs.sw, rs.hip - hu * 0.02, rs.sw * 2, hu * 0.06);
    c.restore();
    realShadeRight(c, rs, torso);
    /* chaleco de exploradora */
    for (var v = -1; v <= 1; v += 2) {
      var vest = function () {
        c.beginPath();
        c.moveTo(v * hu * 0.2, rs.sh - hu * 0.12);
        c.quadraticCurveTo(v * rs.sw * 0.85, rs.sh - hu * 0.1, v * rs.sw * 0.98, rs.sh + hu * 0.2);
        c.bezierCurveTo(v * rs.sw * 0.95, rs.sh + hu * 0.75, v * rs.ww * 1.12, rs.waist - hu * 0.3, v * rs.ww * 1.08, rs.waist);
        c.quadraticCurveTo(v * rs.hw * 1.12, (rs.waist + rs.hip) / 2, v * rs.hw * 1.1, rs.hip - hu * 0.05);
        c.lineTo(v * hu * 0.12, rs.hip - hu * 0.05);
        c.lineTo(v * hu * 0.1, rs.sh + hu * 0.4);
        c.closePath();
      };
      realFill(c, '#b79655', vest);
      c.fillStyle = '#9c7d42'; rr(c, v * hu * 0.55 - hu * 0.2, rs.sh + hu * 0.75, hu * 0.4, hu * 0.3, 2); c.fill();
      c.strokeStyle = REAL_OUT; c.lineWidth = 0.9; c.stroke();
      rr(c, v * hu * 0.5 - hu * 0.22, rs.waist + hu * 0.08, hu * 0.44, hu * 0.36, 2); c.fill(); c.stroke();
    }
    c.fillStyle = '#6b4426'; c.fillRect(-rs.hw * 1.1, rs.hip - hu * 0.3, rs.hw * 2.2, hu * 0.14);
    c.fillStyle = '#d9a441'; rr(c, -hu * 0.1, rs.hip - hu * 0.31, hu * 0.2, hu * 0.16, 2); c.fill();
    realInHead(c, rs, function () {
      realFace(c, ch, t, { kid: true, lashes: true, mouth: 'teeth', seed: 0.3 });
      /* pelo de delante con raya al medio y mechones a los lados */
      var front = function () {
        c.beginPath();
        c.moveTo(-41, 14);
        c.bezierCurveTo(-46, -40, -20, -54, 0, -52);
        c.bezierCurveTo(20, -54, 46, -40, 41, 14);
        c.lineTo(36, 30); c.quadraticCurveTo(33, -6, 24, -24);
        c.quadraticCurveTo(12, -36, 1, -40);
        c.lineTo(-1, -40);
        c.quadraticCurveTo(-12, -36, -24, -24);
        c.quadraticCurveTo(-33, -6, -36, 30);
        c.closePath();
      };
      front();
      var g = c.createLinearGradient(-40, -50, 40, 10);
      g.addColorStop(0, ch.hairHi); g.addColorStop(0.5, ch.hair); g.addColorStop(1, hexMix(ch.hair, '#000000', 0.2));
      c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = REAL_OUT; c.stroke();
      /* mechones que caen por delante de los hombros */
      for (var s2 = -1; s2 <= 1; s2 += 2) {
        c.beginPath();
        c.moveTo(s2 * 41, 10);
        c.bezierCurveTo(s2 * 46, 60, s2 * 44, hairLen * 0.55, s2 * 42, hairLen * 0.8);
        c.lineTo(s2 * 30, hairLen * 0.78);
        c.bezierCurveTo(s2 * 33, hairLen * 0.5, s2 * 34, 50, s2 * 34, 24);
        c.closePath();
        c.fillStyle = s2 < 0 ? ch.hairHi : ch.hair; c.fill(); c.stroke();
      }
      c.strokeStyle = 'rgba(255,230,190,0.3)'; c.lineWidth = 1.5;
      for (var h = 0; h < 5; h++) {
        c.beginPath(); c.moveTo(-4 - h * 5, -42 + h * 2); c.quadraticCurveTo(-22 - h * 3, -30 + h * 3, -34 - h, 8 + h * 6); c.stroke();
        c.beginPath(); c.moveTo(4 + h * 5, -42 + h * 2); c.quadraticCurveTo(22 + h * 3, -30 + h * 3, 34 + h, 8 + h * 6); c.stroke();
      }
      /* cinta y linterna */
      c.strokeStyle = REAL_OUT; c.lineWidth = 7;
      c.beginPath(); c.moveTo(-41, -16); c.quadraticCurveTo(0, -40, 41, -16); c.stroke();
      c.strokeStyle = '#2a9d8f'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#4a4a4a'; rr(c, -8, -40, 16, 11, 3); c.fill(); c.lineWidth = 1.5; c.strokeStyle = REAL_OUT; c.stroke();
      c.fillStyle = '#ffe066'; ellipse(c, 0, -34.5, 4, 4); c.fill();
      c.fillStyle = 'rgba(255,240,150,0.35)'; ellipse(c, 0, -34.5, 8, 8); c.fill();
    });
    for (var j = 0; j < 2; j++) {
      realLimb(c, arms[j], rs.aw, '#cfd2d8');
      realHand(c, arms[j][2], rs.aw[2] * 0.72, skin);
    }
    if (!o.noProp && pose !== 'up' && pose !== 'ski') {
      var hh = arms[1][2];
      c.fillStyle = 'rgba(255,120,200,0.3)'; ellipse(c, hh[0] + 3, hh[1] - hu * 0.2, hu * 0.3, hu * 0.3); c.fill();
      drawGem(c, hh[0] + 3, hh[1] - hu * 0.2, hu * 0.2, '#ff4fa3');
    }
  }
};

/* ---------- Personajes vistos de espaldas (por ejemplo, subidos en la moto) ----------
   Solo de cintura para arriba: cuello, espalda, brazos hacia delante y la parte de atrás de la cabeza. */
var ESPALDA = {
  adelyn: { ropa: '#d3d3d6', manga: '#d3d3d6', melena: 1.0,
    extra: function (c, sk, ch) {
      c.fillStyle = '#b79655'; rr(c, -sk.tw / 2, sk.sh - 3, sk.tw, (sk.hip - sk.sh) * 0.85, 6); c.fill(); outline(c, 2);
      c.fillStyle = '#c94b4b'; c.fillRect(-sk.tw / 2 + 1, sk.hip - 1, sk.tw - 2, 3);
    },
    cabeza: function (c, sk, ch) {
      var hy = sk.head, r = sk.r;
      limb(c, -r * 1.02, hy - r * 0.25, r * 1.02, hy - r * 0.25, r * 0.2, OUT);
      limb(c, -r * 1.02, hy - r * 0.25, r * 1.02, hy - r * 0.25, r * 0.12, '#2a9d8f');
      c.fillStyle = '#4a4a4a'; rr(c, -r * 0.18, hy - r * 0.34, r * 0.36, r * 0.18, 3); c.fill();
    } },
  ewan: { ropa: null, manga: null,
    extra: function (c, sk, ch) {
      c.fillStyle = '#d8923a';
      c.beginPath(); c.moveTo(sk.tw / 2, sk.sh + 14); c.lineTo(-sk.tw / 2 + 12, sk.sh - 3); c.lineTo(-sk.tw / 2, sk.sh + 1);
      c.lineTo(-sk.tw / 2 - 2, sk.hip + 8); c.lineTo(sk.tw / 2 + 2, sk.hip + 8); c.closePath(); c.fill(); outline(c);
      c.fillStyle = '#8a4f1c'; var sp = [[-8, -10], [6, -24], [10, -6], [-4, -28], [-14, -2]];
      for (var s = 0; s < sp.length; s++) { ellipse(c, sp[s][0], sk.hip + sp[s][1], 3.5, 2.6); c.fill(); }
    },
    cabeza: function (c, sk, ch) {
      c.save(); c.translate(-sk.r * 0.6, sk.head - sk.r * 0.75); c.rotate(-0.5); c.scale(sk.k, sk.k); drawBone(c, 0, 0, 11); c.restore();
    } },
  ander: { ropa: '#2d4170', manga: '#2d4170',
    extra: function (c, sk, ch) {
      var vw = sk.tw * 0.3;
      c.fillStyle = '#f4a018'; rr(c, -sk.tw / 2, sk.sh - 2, vw, sk.hip - sk.sh + 4, 5); c.fill(); outline(c, 2);
      rr(c, sk.tw / 2 - vw, sk.sh - 2, vw, sk.hip - sk.sh + 4, 5); c.fill(); outline(c, 2);
      c.fillStyle = '#2f7fd8'; ellipse(c, 0, (sk.sh + sk.hip) / 2, sk.tw * 0.2, sk.tw * 0.2); c.fill(); outline(c, 1.5);
      drawPaw(c, 0, (sk.sh + sk.hip) / 2, sk.tw * 0.15, '#fff');
    } },
  mami: { ropa: '#d63a5c', manga: '#d63a5c', melena: 1.25, guantes: '#2c3e50',
    extra: function (c, sk, ch) {
      var by = sk.sh + (sk.hip - sk.sh) * 0.4;
      c.fillStyle = '#ffffff'; c.fillRect(-sk.tw / 2 + 1, by, sk.tw - 2, 6);
      c.fillStyle = '#2c3e50'; c.fillRect(-sk.tw / 2 + 1, by + 6, sk.tw - 2, 3);
      c.fillStyle = '#b02a48'; rr(c, -sk.r * 0.6, sk.sh - 10, sk.r * 1.2, 13, 6); c.fill(); outline(c, 2);
    },
    cabeza: function (c, sk, ch) {
      var hy = sk.head, r = sk.r;
      limb(c, -r * 1.02, hy - r * 0.55, r * 1.02, hy - r * 0.55, r * 0.17, OUT);
      limb(c, -r * 1.02, hy - r * 0.55, r * 1.02, hy - r * 0.55, r * 0.1, '#1f8f4e');
    } },
  papi: { ropa: null, manga: null,
    extra: function (c, sk, ch) {
      c.strokeStyle = 'rgba(150,90,60,0.35)'; c.lineWidth = 2; c.lineCap = 'round';
      var ty = sk.sh + (sk.hip - sk.sh) * 0.3;
      c.beginPath(); c.moveTo(-sk.tw * 0.32, ty - 6); c.quadraticCurveTo(-sk.tw * 0.18, ty + 8, -4, ty + 2); c.stroke();
      c.beginPath(); c.moveTo(sk.tw * 0.32, ty - 6); c.quadraticCurveTo(sk.tw * 0.18, ty + 8, 4, ty + 2); c.stroke();
      c.beginPath(); c.moveTo(0, sk.sh + 6); c.lineTo(0, sk.hip - 6); c.stroke();
      /* cinta de la medalla por detrás del cuello */
      limb(c, -sk.r * 0.35, sk.sh - 2, 0, sk.sh + 4, 4, '#e74c3c'); limb(c, sk.r * 0.35, sk.sh - 2, 0, sk.sh + 4, 4, '#2f7fd8');
    },
    cabeza: function (c, sk, ch) {
      var hy = sk.head, r = sk.r;
      c.save(); ellipse(c, 0, hy, r * 1.04, r * 1.04); c.clip();
      c.fillStyle = ch.hairSide; c.fillRect(-r * 1.2, hy + r * 0.15, r * 2.4, r);
      c.restore();
      limb(c, -r * 1.04, hy - r * 0.45, r * 1.04, hy - r * 0.45, r * 0.22, OUT);
      limb(c, -r * 1.04, hy - r * 0.45, r * 1.04, hy - r * 0.45, r * 0.13, '#1f3a68');
    } }
};
function drawEspalda(c, id, x, y, s, o) {
  o = o || {};
  var ch = CHARS[id], sk = skel(ch), e = ESPALDA[id], t = o.t || 0, hy = sk.head, r = sk.r;
  c.save(); c.translate(x, y); c.scale(s, s);
  drawArms(c, sk, 0, 'ski', t, e.manga || ch.skin, ch.skin, { w: sk.adult ? 13 : 11, glove: e.guantes });
  drawNeck(c, sk, ch);
  drawTorso(c, sk, e.ropa || ch.skin);
  if (e.extra) e.extra(c, sk, ch);
  /* orejas y la parte de atrás de la cabeza, toda de pelo */
  c.fillStyle = ch.skin;
  ellipse(c, -r * 0.98, hy + r * 0.12, r * 0.2, r * 0.26); c.fill(); outline(c, 2);
  ellipse(c, r * 0.98, hy + r * 0.12, r * 0.2, r * 0.26); c.fill(); outline(c, 2);
  if (e.melena) {
    /* melena larga que cae por la espalda y se mueve con el viento */
    var largo = hy + (sk.hip - hy) * 0.8 * e.melena, ond = Math.sin(t * 8) * r * 0.08;
    c.fillStyle = ch.hair;
    c.beginPath(); c.moveTo(-r * 1.02, hy);
    c.quadraticCurveTo(-r * 1.12, (hy + largo) / 2, -r * 0.8 + ond, largo);
    for (var i = 1; i <= 6; i++) c.lineTo(-r * 0.8 + ond + i * r * 1.6 / 6, largo + (i % 2 ? r * 0.18 : 0));
    c.quadraticCurveTo(r * 1.12, (hy + largo) / 2, r * 1.02, hy); c.closePath(); c.fill(); outline(c, 2.4);
    c.strokeStyle = ch.hairHi; c.lineWidth = 2.5; c.lineCap = 'round';
    for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * r * 0.4, hy + r * 0.4); c.quadraticCurveTo(k * r * 0.5 + ond, (hy + largo) / 2, k * r * 0.45 + ond, largo - r * 0.2); c.stroke(); }
  }
  c.fillStyle = ch.hair; ellipse(c, 0, hy, r * 1.04, r * 1.04); c.fill();
  if (e.cabeza) e.cabeza(c, sk, ch);
  ellipse(c, 0, hy, r * 1.04, r * 1.04); outline(c, 2.8);
  c.strokeStyle = ch.hairHi; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.arc(0, hy + r * 0.1, r * 0.7, Math.PI * 1.15, Math.PI * 1.55); c.stroke();
  c.beginPath(); c.arc(0, hy + r * 0.1, r * 0.5, Math.PI * 1.6, Math.PI * 1.85); c.stroke();
  c.restore();
}
