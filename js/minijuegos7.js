'use strict';
/* =====================================================================
   BARBACOA EN CASA DE CARLOS Y SARA
   En el jardín de los vecinos: Carlos (gafas, pelo con raya, camisa blanca), Sara (de azul con
   vaqueros, pelo castaño con coleta y ojos azules) y su hija Zoe (coleta y gafas, un poco más
   grande que Adelyn). Hay una cama elástica grande, un tobogán pequeño y una casita de juguete,
   y el resto de la familia está jugando o charlando por el jardín.
   El jugador aviva el fuego con un abanico: cada pulsación sube el calor, que baja solo.
   La comida solo se hace con el calor en la zona verde: si se apaga o se pasa, ¡se pierde un corazón!
   ===================================================================== */

/* ---------- Los vecinos (no son jugadores: no están en CHARS) ---------- */
var VECINOS = {
  carlos: { id: 'carlos', name: 'Carlos', level: 'adulto', cm: 180, ratio: 4.2,
    skin: '#f0c6a4', hair: '#4a3628', hairHi: '#6f5443', eyes: '#3a2a1c', faceH: 1.1 },
  sara: { id: 'sara', name: 'Sara', level: 'adulto', cm: 166, ratio: 4.0,
    skin: '#f6d4c0', hair: '#7a4a2a', hairHi: '#ad7a4f', eyes: '#3d84cf', lashes: true, faceH: 1.05 },
  zoe: { id: 'zoe', name: 'Zoe', level: 'mayor', cm: 136, ratio: 3.4,
    skin: '#f7d8c4', hair: '#7a4a2a', hairHi: '#ad7a4f', eyes: '#4f7fb0', lashes: true }
};

/* Gafas (en unidades de la cabeza, dentro de inHead). */
function gafasVecino(c, hy, col, gruesa) {
  var w = gruesa ? 4 : 3;
  c.fillStyle = 'rgba(220,240,255,0.22)';
  rr(c, -20, hy - 6, 19, 16, 5); c.fill(); rr(c, 1, hy - 6, 19, 16, 5); c.fill();
  c.strokeStyle = OUT; c.lineWidth = w + 2.4;
  rr(c, -20, hy - 6, 19, 16, 5); c.stroke(); rr(c, 1, hy - 6, 19, 16, 5); c.stroke();
  c.strokeStyle = col; c.lineWidth = w;
  rr(c, -20, hy - 6, 19, 16, 5); c.stroke(); rr(c, 1, hy - 6, 19, 16, 5); c.stroke();
  limb(c, -1, hy - 1, 1, hy - 1, w, col);
  limb(c, -20, hy - 2, -30, hy - 4, w, col);
  limb(c, 20, hy - 2, 30, hy - 4, w, col);
  c.fillStyle = 'rgba(255,255,255,0.7)';
  c.beginPath(); c.moveTo(-16, hy - 3); c.lineTo(-11, hy - 3); c.lineTo(-15, hy + 4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(5, hy - 3); c.lineTo(10, hy - 3); c.lineTo(6, hy + 4); c.closePath(); c.fill();
}
/* Pelo recogido con coleta: la coleta (detrás, se balancea) y el pelo de delante pegado a la cabeza. */
function colaVecino(c, ch, hy, t, alta) {
  var sw = Math.sin(t * 3.2) * 5, y0 = alta ? hy - 30 : hy - 14;
  c.fillStyle = ch.hair;
  c.beginPath();
  c.moveTo(18, y0 - 4);
  c.bezierCurveTo(52 + sw * 0.4, y0 - 6, 54 + sw, y0 + 34, 40 + sw * 1.4, y0 + 66);
  c.quadraticCurveTo(36 + sw, y0 + 40, 22, y0 + 12);
  c.closePath(); c.fill(); outline(c, 2.6);
  c.strokeStyle = ch.hairHi; c.lineWidth = 2.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(30, y0 + 2); c.quadraticCurveTo(44 + sw * 0.5, y0 + 26, 40 + sw, y0 + 50); c.stroke();
  c.fillStyle = '#e74c6f'; ellipse(c, 23, y0 + 1, 6, 7); c.fill(); outline(c, 1.8);
}
function peloRecogido(c, ch, hy) {
  c.fillStyle = ch.hair;
  c.beginPath();
  c.moveTo(-33, hy + 6);
  c.arc(0, hy - 1, 34, Math.PI * 0.97, Math.PI * 2.03);
  c.lineTo(33, hy + 6);
  c.quadraticCurveTo(30, hy - 14, 4, hy - 22);
  c.lineTo(-2, hy - 21);
  c.quadraticCurveTo(-28, hy - 16, -33, hy + 6);
  c.closePath(); c.fill(); outline(c, 2.8);
  c.strokeStyle = ch.hairHi; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-6, hy - 29); c.quadraticCurveTo(-22, hy - 24, -29, hy - 6); c.stroke();
  c.beginPath(); c.moveTo(8, hy - 29); c.quadraticCurveTo(22, hy - 24, 29, hy - 6); c.stroke();
  hairShine(c, hy);
}
/* Pelo corto con raya a un lado (Carlos). */
function peloRaya(c, ch, hy) {
  var capa = function () {
    c.beginPath();
    c.moveTo(-33, hy + 4);
    c.arc(0, hy - 1, 34, Math.PI * 0.98, Math.PI * 2.02);
    c.lineTo(33, hy + 3);
    c.lineTo(31, hy - 9);
    c.quadraticCurveTo(18, hy - 22, -8, hy - 20);
    c.lineTo(-13, hy - 25);
    c.quadraticCurveTo(-27, hy - 18, -31, hy - 6);
    c.closePath();
  };
  c.fillStyle = ch.hair; capa(); c.fill(); capa(); outline(c, 2.8);
  c.strokeStyle = shade(ch.hair, -0.4); c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-13, hy - 25); c.quadraticCurveTo(-12, hy - 31, -9, hy - 34); c.stroke();
  c.strokeStyle = ch.hairHi; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-6, hy - 30); c.quadraticCurveTo(12, hy - 30, 27, hy - 14); c.stroke();
  c.beginPath(); c.moveTo(-18, hy - 26); c.quadraticCurveTo(-26, hy - 20, -29, hy - 10); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.55)';
  c.beginPath(); c.moveTo(2, hy - 27); c.quadraticCurveTo(14, hy - 28, 20, hy - 20); c.quadraticCurveTo(12, hy - 25, 2, hy - 24); c.closePath(); c.fill();
}
function zapatillas(c, sk, ph, pose, pants, col, o) { drawLegs(c, sk, ph, pose, pants, col, o || { sole: '#ffffff' }); }

var VSTYLE = {
  /* Carlos: camisa blanca remangada, pantalón gris, gafas y pelo con raya. Puede llevar las pinzas. */
  carlos: function (c, sk, ph, pose, t, ch, o) {
    zapatillas(c, sk, ph, pose, '#56606e', '#6b4426', { w: 15 });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, '#f8f8f4');
    c.strokeStyle = 'rgba(120,130,150,0.55)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, sk.sh + 2); c.lineTo(0, sk.hip + 6); c.stroke();
    c.fillStyle = '#c9cfd8';
    for (var b = 0; b < 4; b++) { ellipse(c, 3, sk.sh + 12 + b * (sk.hip - sk.sh) / 4.2, 1.8, 1.8); c.fill(); }
    c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(-14, sk.sh - 5); c.lineTo(0, sk.sh + 6); c.lineTo(-4, sk.sh - 6); c.closePath(); c.fill(); outline(c, 1.6);
    c.beginPath(); c.moveTo(14, sk.sh - 5); c.lineTo(0, sk.sh + 6); c.lineTo(4, sk.sh - 6); c.closePath(); c.fill(); outline(c, 1.6);
    c.fillStyle = '#5a4030'; c.fillRect(-sk.tw * 0.42, sk.hip + 2, sk.tw * 0.84, 5);
    var hands = drawArms(c, sk, ph, pose, t, '#f8f8f4', ch.skin, { w: 14, short: true });
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'teeth', seed: 0.4 });
      peloRaya(c, ch, hy);
      gafasVecino(c, hy + 2, '#2b2b33', false);
    });
    if (o.pinzas) {
      var h = hands[0];
      limb(c, h[0], h[1], h[0] - 30, h[1] - 26, 5, OUT); limb(c, h[0], h[1], h[0] - 30, h[1] - 26, 3, '#b8c0c8');
      limb(c, h[0], h[1], h[0] - 36, h[1] - 18, 5, OUT); limb(c, h[0], h[1], h[0] - 36, h[1] - 18, 3, '#d5dbe1');
      c.fillStyle = ch.skin; ellipse(c, h[0], h[1], 8, 8); c.fill(); outline(c, 2);
    }
    if (o.plato) {
      var hp = hands[1];
      c.fillStyle = '#ffffff'; ellipse(c, hp[0] + 8, hp[1] - 6, 26, 7); c.fill(); outline(c, 2);
      c.fillStyle = '#e6e9ee'; ellipse(c, hp[0] + 8, hp[1] - 7, 17, 4); c.fill();
      c.fillStyle = ch.skin; ellipse(c, hp[0], hp[1], 8, 8); c.fill(); outline(c, 2);
    }
  },
  /* Sara: blusa azul, vaqueros, coleta castaña y ojos azules. Puede llevar un vaso. */
  sara: function (c, sk, ph, pose, t, ch, o) {
    inHead(c, sk, function (hy) { colaVecino(c, ch, hy, t, false); });
    zapatillas(c, sk, ph, pose, '#4a6fa5', '#ffffff', { w: 15, sole: '#d6dbe2' });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, '#2f78c8');
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, sk.sh - 4, 13, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    c.fillStyle = '#3e5f94'; c.fillRect(-sk.tw * 0.42, sk.hip + 2, sk.tw * 0.84, 5);
    var hands = drawArms(c, sk, ph, pose, t, '#2f78c8', ch.skin, { w: 13 });
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'teeth', seed: 2.6 });
      peloRecogido(c, ch, hy);
    });
    if (o.vaso) {
      var h = hands[1];
      c.fillStyle = 'rgba(230,245,255,0.75)'; rr(c, h[0] - 5, h[1] - 26, 14, 24, 3); c.fill(); outline(c, 1.6);
      c.fillStyle = '#f39c12'; rr(c, h[0] - 3, h[1] - 18, 10, 14, 2); c.fill();
      c.fillStyle = ch.skin; ellipse(c, h[0], h[1], 7, 7); c.fill(); outline(c, 2);
    }
  },
  /* Zoe: camiseta turquesa, pantalón corto vaquero, coleta y gafas. */
  zoe: function (c, sk, ph, pose, t, ch, o) {
    inHead(c, sk, function (hy) { colaVecino(c, ch, hy, t, true); });
    zapatillas(c, sk, ph, pose, ch.skin, '#ff6fa8', { sole: '#ffffff', shorts: '#4a6fa5' });
    drawNeck(c, sk, ch);
    drawTorso(c, sk, '#24b3a3');
    c.fillStyle = '#ffd23f';
    c.beginPath();
    var sy = sk.sh + (sk.hip - sk.sh) * 0.45;
    for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * Math.PI * 2 / 5; c.lineTo(Math.cos(a) * 9, sy + Math.sin(a) * 9); a += Math.PI / 5; c.lineTo(Math.cos(a) * 4, sy + Math.sin(a) * 4); }
    c.closePath(); c.fill(); outline(c, 1.4);
    drawArms(c, sk, ph, pose, t, '#24b3a3', ch.skin, { short: true });
    inHead(c, sk, function (hy) {
      drawFace(c, sk, ch, t, { mouth: 'open', seed: 1.9 });
      peloRecogido(c, ch, hy);
      gafasVecino(c, hy + 2, '#8e44ad', true);
    });
  }
};
function drawVecino(c, id, x, y, s, o) {
  o = o || {};
  var ch = VECINOS[id], sk = skel(ch), t = o.t || 0, pose = o.pose || 'idle';
  var ph = pose === 'run' ? Math.sin(t * 15) : 0;
  c.save(); c.translate(x, y);
  if (!o.noShadow) sombraBlanda(c, 0, 0, (sk.tw * 0.7 + 14) * s, 7 * s, o.alto || 0);
  c.translate(0, -(o.alto || 0));
  c.scale(s * (o.facing || 1), s);
  var bob = pose === 'run' ? -Math.abs(ph) * 4 : ((pose === 'idle' || pose === 'wave') ? Math.sin(t * 2.2) * 1.2 : 0);
  c.translate(0, bob);
  VSTYLE[id](c, sk, ph, pose, t, ch, o);
  c.restore();
}

/* ---------- Comida de la barbacoa ---------- */
var BBQ_COMIDA = ['salchicha', 'hamburguesa', 'mazorca', 'pinchito'];
function drawComida(c, x, y, tipo, coc, giro, quema, s) {
  s = s || 1;
  var k = clamp(coc, 0, 1), q = clamp(quema || 0, 0, 1);
  c.save(); c.translate(x, y); c.scale(s, s * (giro > 0 ? Math.abs(Math.cos(giro * Math.PI)) * 0.8 + 0.2 : 1));
  var col;
  if (tipo === 'salchicha') {
    col = hexMix('#f0a7a0', '#9a4a24', k);
    c.fillStyle = col; rr(c, -26, -8, 52, 16, 8); c.fill(); outline(c, 2);
    c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, -20, -6, 36, 4, 2); c.fill();
  } else if (tipo === 'hamburguesa') {
    col = hexMix('#c9706c', '#6b3a20', k);
    c.fillStyle = col; ellipse(c, 0, 0, 24, 12); c.fill(); outline(c, 2);
    c.fillStyle = 'rgba(255,255,255,0.2)'; ellipse(c, -6, -4, 10, 3); c.fill();
  } else if (tipo === 'mazorca') {
    col = hexMix('#ffe066', '#e0a020', k);
    c.fillStyle = '#7fb24a';
    c.beginPath(); c.moveTo(22, 0); c.lineTo(36, -9); c.lineTo(34, 8); c.closePath(); c.fill(); outline(c, 1.6);
    c.fillStyle = col; ellipse(c, 0, 0, 26, 10); c.fill(); outline(c, 2);
    c.fillStyle = 'rgba(160,100,20,' + (0.25 + k * 0.4) + ')';
    for (var g = -3; g <= 3; g++) { ellipse(c, g * 7, -3, 2, 2); c.fill(); ellipse(c, g * 7 + 3, 3, 2, 2); c.fill(); }
  } else {
    limb(c, -32, 0, 32, 0, 3, '#c9a46a');
    var cs = ['#e74c3c', '#c97a5a', '#4caf50', '#c97a5a'];
    for (var p = 0; p < 4; p++) {
      c.fillStyle = hexMix(cs[p], p % 2 ? '#6b3a20' : shade(cs[p], -0.35), k * (p % 2 ? 1 : 0.5));
      rr(c, -24 + p * 12, -8, 11, 16, 3); c.fill(); outline(c, 1.6);
    }
  }
  /* marcas de la parrilla cuando ya está hecha por un lado */
  if (k > 0.45) {
    c.strokeStyle = 'rgba(50,25,10,' + Math.min(0.7, (k - 0.45) * 2) + ')'; c.lineWidth = 3;
    for (var m = -1; m <= 1; m++) { c.beginPath(); c.moveTo(m * 12 - 4, -6); c.lineTo(m * 12 + 4, 6); c.stroke(); }
  }
  if (q > 0) { c.globalAlpha = q * 0.85; c.fillStyle = '#1e140e'; ellipse(c, 0, 0, 26, 11); c.fill(); c.globalAlpha = 1; }
  c.restore();
}

/* ---------- El jardín de Carlos y Sara (fondo fijo, en caché) ---------- */
var FONDO_BBQ = null;
function fondoBarbacoa() {
  if (FONDO_BBQ) return FONDO_BBQ;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var c = cv.getContext('2d'), i;
  cielo3D(c, '#5fb0ec', '#d6efff', 380, { x: 1120, y: 70, r: 240, rayos: false }, 0);
  montes3D(c, [{ y: 300, alto: 80, col1: '#9cc3a0', col2: '#b9d6bb', f: 0.005 }, { y: 330, alto: 60, col1: '#7fae6a', col2: '#9cc48a', f: 0.008 }], 0, '214,239,255');
  /* la casa de los vecinos (blanca, con tejado de pizarra y una gran puerta de cristal al jardín) */
  var hx = 250, hy = 150, hw = 520, hh = 210;
  c.fillStyle = '#d9d4c8';
  c.beginPath(); c.moveTo(hx + hw, hy); c.lineTo(hx + hw + 50, hy - 24); c.lineTo(hx + hw + 50, hy + hh - 30); c.lineTo(hx + hw, hy + hh); c.closePath(); c.fill();
  var mg = c.createLinearGradient(hx, 0, hx + hw, 0);
  mg.addColorStop(0, '#fbf8f1'); mg.addColorStop(1, '#ebe5d8');
  c.fillStyle = mg; c.fillRect(hx, hy, hw, hh);
  c.fillStyle = '#4a5560';
  c.beginPath(); c.moveTo(hx - 24, hy + 4); c.lineTo(hx + 60, hy - 70); c.lineTo(hx + hw + 80, hy - 70); c.lineTo(hx + hw + 70, hy - 20); c.lineTo(hx + hw + 20, hy + 4); c.closePath(); c.fill();
  c.fillStyle = '#5d6a76';
  for (i = 0; i < 6; i++) { c.fillRect(hx - 10 + i * 6, hy - 6 - i * 11, hw + 30 - i * 2, 3); }
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(hx, hy, hw, 14);
  /* ventanas y puerta de cristal */
  var ventana = function (x, y, w, h) {
    c.fillStyle = '#3d4650'; c.fillRect(x - 5, y - 5, w + 10, h + 10);
    var vg = c.createLinearGradient(x, y, x + w, y + h);
    vg.addColorStop(0, '#bfe3f7'); vg.addColorStop(0.5, '#7fb3d6'); vg.addColorStop(1, '#4f7fa3');
    c.fillStyle = vg; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.moveTo(x + w * 0.15, y); c.lineTo(x + w * 0.4, y); c.lineTo(x + w * 0.1, y + h); c.lineTo(x - w * 0.15 + 1, y + h); c.closePath(); c.fill();
    c.fillStyle = '#3d4650'; c.fillRect(x + w / 2 - 2, y, 4, h);
  };
  ventana(hx + 40, hy + 40, 110, 90);
  ventana(hx + 380, hy + 40, 100, 90);
  ventana(hx + 200, hy + 50, 140, hh - 50);
  /* toldo a rayas sobre la puerta */
  for (i = 0; i < 8; i++) {
    c.fillStyle = i % 2 ? '#ffffff' : '#2f78c8';
    c.beginPath(); c.moveTo(hx + 180 + i * 22.5, hy + 24); c.lineTo(hx + 180 + (i + 1) * 22.5, hy + 24); c.lineTo(hx + 176 + (i + 1) * 23.5, hy + 52); c.lineTo(hx + 176 + i * 23.5, hy + 52); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(hx + 176, hy + 52, 188, 8);
  /* seto y valla de madera alrededor del jardín */
  c.fillStyle = '#b98a57'; c.fillRect(0, 300, W, 60);
  for (i = 0; i < W; i += 26) {
    c.fillStyle = i % 52 ? '#a77a48' : '#c49663';
    c.fillRect(i, 296, 22, 66);
    c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(i + 18, 296, 4, 66);
  }
  for (i = 0; i < 26; i++) {
    var sx = semilla(i + 50) * W, sr = 30 + semilla(i + 70) * 26;
    var sg = c.createRadialGradient(sx - 8, 330 - sr * 0.4, 4, sx, 340, sr);
    sg.addColorStop(0, '#5fa83f'); sg.addColorStop(1, '#2f6a24');
    if (sx > hx - 20 && sx < hx + hw + 60) continue;
    c.fillStyle = sg; ellipse(c, sx, 345, sr, sr * 0.8); c.fill();
  }
  /* el césped, que se aleja */
  suelo3D(c, 355, H, '#7cc04f', '#4e9a2c', 0, { filas: 9 });
  for (i = 0; i < 9; i++) {
    c.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.02 * (i % 2)) + ')';
    var y0 = 355 + Math.pow(i / 9, 1.4) * 365, y1 = 355 + Math.pow((i + 1) / 9, 1.4) * 365;
    if (i % 2) c.fillRect(0, y0, W, y1 - y0);
  }
  /* flores en el borde del seto */
  for (i = 0; i < 40; i++) {
    var fx = semilla(i + 90) * W, fy = 362 + semilla(i + 130) * 10;
    c.fillStyle = ['#ff6f91', '#ffd23f', '#ffffff', '#b07cff'][i % 4]; ellipse(c, fx, fy, 3.5, 3.5); c.fill();
  }
  /* la casita de juguete (al fondo a la izquierda) */
  var px = 128, py = 470;
  c.fillStyle = '#e9d9b0'; c.beginPath(); c.moveTo(px + 150, py - 96); c.lineTo(px + 180, py - 112); c.lineTo(px + 180, py - 14); c.lineTo(px + 150, py); c.closePath(); c.fill();
  var cg = c.createLinearGradient(px, 0, px + 150, 0); cg.addColorStop(0, '#fff4d6'); cg.addColorStop(1, '#f4e2b6');
  c.fillStyle = cg; c.fillRect(px, py - 96, 150, 96); c.strokeStyle = OUT; c.lineWidth = 2.5; c.strokeRect(px, py - 96, 150, 96);
  c.fillStyle = '#e8452c';
  c.beginPath(); c.moveTo(px - 14, py - 92); c.lineTo(px + 75, py - 160); c.lineTo(px + 164, py - 92); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#b83220';
  c.beginPath(); c.moveTo(px + 75, py - 160); c.lineTo(px + 110, py - 176); c.lineTo(px + 196, py - 110); c.lineTo(px + 164, py - 92); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = '#2f9e6a'; rr(c, px + 22, py - 66, 40, 66, 6); c.fill(); outline(c, 2);
  c.fillStyle = '#ffd23f'; ellipse(c, px + 54, py - 32, 3, 3); c.fill();
  c.fillStyle = '#7fc6ee'; rr(c, px + 84, py - 74, 46, 38, 4); c.fill(); outline(c, 2);
  c.fillStyle = '#3d4650'; c.fillRect(px + 105, py - 74, 4, 38); c.fillRect(px + 84, py - 57, 46, 4);
  c.fillStyle = '#ff6f91'; rr(c, px + 80, py - 38, 54, 10, 3); c.fill(); outline(c, 1.6);
  sombraBlanda(c, px + 90, py + 4, 110, 12, 0);
  return FONDO_BBQ = cv;
}

/* La cama elástica grande, con red. parte: 'atras' o 'delante'. */
function drawCamaElastica(c, x, y, t, parte, hundir) {
  var rx = 175, ry = 40, alto = 230;
  if (parte === 'atras') {
    sombraBlanda(c, x, y + 92, rx + 20, 26, 0);
    /* patas */
    c.strokeStyle = '#6a7480'; c.lineWidth = 7;
    for (var p = 0; p < 4; p++) {
      var a = Math.PI * (0.15 + p * 0.25), lx = x + Math.cos(a) * rx * 0.95, ly = y + Math.sin(a) * ry;
      c.beginPath(); c.moveTo(lx, ly); c.quadraticCurveTo(lx, ly + 70, lx + (lx < x ? -10 : 10), ly + 82); c.stroke();
    }
    /* red de atrás y postes */
    c.fillStyle = 'rgba(40,50,60,0.12)';
    c.beginPath(); c.ellipse(x, y - alto, rx, ry, 0, Math.PI, Math.PI * 2); c.lineTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI, true); c.closePath(); c.fill();
    /* lona negra con el borde azul acolchado */
    c.fillStyle = '#2f78c8'; ellipse(c, x, y, rx, ry); c.fill(); outline(c, 2.5);
    var lg = c.createRadialGradient(x - 30, y - 10 + hundir * 0.3, 10, x, y + hundir * 0.4, rx * 0.86);
    lg.addColorStop(0, '#3a3f46'); lg.addColorStop(1, '#16191d');
    c.fillStyle = lg; ellipse(c, x, y + hundir * 0.3, rx * 0.84, ry * 0.78); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.25)'; c.lineWidth = 2; ellipse(c, x, y, rx * 0.92, ry * 0.88); c.stroke();
  } else {
    c.fillStyle = 'rgba(40,50,60,0.05)';
    c.beginPath(); c.ellipse(x, y - alto, rx, ry, 0, 0, Math.PI); c.lineTo(x - rx, y); c.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,50,60,0.16)'; c.lineWidth = 1;
    for (var r = 1; r < 14; r++) {
      var ax = x - rx + r * (rx * 2 / 14), f = Math.sqrt(Math.max(0, 1 - Math.pow((ax - x) / rx, 2)));
      c.beginPath(); c.moveTo(ax, y - alto + ry * f); c.lineTo(ax, y + ry * f); c.stroke();
    }
    for (var h = 1; h < 6; h++) { c.beginPath(); c.ellipse(x, y - alto * h / 6, rx, ry, 0, 0, Math.PI); c.stroke(); }
    c.strokeStyle = '#2f78c8'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(x, y - alto, rx, ry, 0, 0, Math.PI * 2); c.stroke();
    for (var q = 0; q < 6; q++) {
      var b = Math.PI * (q / 3) + 0.3, px = x + Math.cos(b) * rx, pyy = Math.sin(b) * ry;
      if (pyy < -2) continue;
      limb(c, px, y + pyy, px, y - alto + pyy, 8, OUT); limb(c, px, y + pyy, px, y - alto + pyy, 5, '#cfd6de');
      c.fillStyle = '#2f78c8'; rr(c, px - 6, y - alto + pyy - 4, 12, 40, 5); c.fill();
    }
  }
}
/* Tobogán pequeño de plástico. */
function drawTobogan(c, x, y) {
  sombraBlanda(c, x + 60, y + 6, 120, 14, 0);
  c.fillStyle = '#2f78c8';
  limb(c, x - 30, y, x - 30, y - 120, 9, OUT); limb(c, x - 30, y, x - 30, y - 120, 6, '#ffd23f');
  limb(c, x + 10, y, x + 10, y - 120, 9, OUT); limb(c, x + 10, y, x + 10, y - 120, 6, '#ffd23f');
  for (var e = 0; e < 5; e++) { limb(c, x - 30, y - 18 - e * 24, x + 10, y - 18 - e * 24, 5, '#ff8c2a'); }
  c.fillStyle = '#ffd23f'; rr(c, x - 38, y - 130, 56, 14, 4); c.fill(); outline(c, 2);
  var sg = c.createLinearGradient(0, y - 130, 0, y);
  sg.addColorStop(0, '#ff5a6e'); sg.addColorStop(1, '#d0344a');
  c.fillStyle = sg;
  c.beginPath(); c.moveTo(x + 14, y - 128); c.quadraticCurveTo(x + 70, y - 100, x + 110, y - 30); c.quadraticCurveTo(x + 130, y - 6, x + 165, y - 6);
  c.lineTo(x + 165, y + 4); c.quadraticCurveTo(x + 118, y + 4, x + 96, y - 24); c.quadraticCurveTo(x + 62, y - 88, x + 14, y - 112); c.closePath(); c.fill(); outline(c, 2.4);
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x + 22, y - 122); c.quadraticCurveTo(x + 70, y - 96, x + 104, y - 34); c.stroke();
}
/* Mesa de jardín con mantel, bebidas y la fuente donde van las cosas de la barbacoa. */
function drawMesaBBQ(c, x, y, n) {
  sombraBlanda(c, x, y + 62, 140, 14, 0);
  c.strokeStyle = OUT; c.lineWidth = 7;
  c.beginPath(); c.moveTo(x - 100, y); c.lineTo(x - 104, y + 60); c.moveTo(x + 100, y); c.lineTo(x + 104, y + 60); c.stroke();
  c.strokeStyle = '#9b6b3e'; c.lineWidth = 4; c.stroke();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(x - 130, y - 6); c.lineTo(x + 130, y - 6); c.lineTo(x + 112, y - 34); c.lineTo(x - 112, y - 34); c.closePath(); c.fill(); outline(c, 2);
  c.fillStyle = '#e74c3c';
  for (var i = 0; i < 9; i++) for (var j = 0; j < 2; j++) if ((i + j) % 2) {
    var u0 = i / 9, u1 = (i + 1) / 9, v0 = j / 2, v1 = (j + 1) / 2;
    var X = function (u, v) { return x - 130 + 18 * v + u * (260 - 36 * v); };
    c.beginPath(); c.moveTo(X(u0, 1 - v0), y - 6 - v0 * 28); c.lineTo(X(u1, 1 - v0), y - 6 - v0 * 28); c.lineTo(X(u1, 1 - v1), y - 6 - v1 * 28); c.lineTo(X(u0, 1 - v1), y - 6 - v1 * 28); c.closePath(); c.fill();
  }
  c.fillStyle = '#e74c3c'; c.fillRect(x - 130, y - 6, 260, 16);
  c.fillStyle = '#ffffff'; for (var k = 0; k < 13; k += 2) c.fillRect(x - 130 + k * 20, y - 6, 20, 16);
  c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(x - 130, y - 6, 260, 16);
  /* bebidas */
  var cols = ['#f39c12', '#e74c3c', '#2ecc71', '#f1c40f'];
  for (var b = 0; b < 4; b++) {
    var bx = x - 100 + b * 26 + (b > 1 ? 130 : 0), by = y - 18;
    c.fillStyle = 'rgba(230,245,255,0.8)'; rr(c, bx - 6, by - 22, 12, 22, 3); c.fill(); outline(c, 1.4);
    c.fillStyle = cols[b]; rr(c, bx - 4, by - 14, 8, 12, 2); c.fill();
  }
  c.fillStyle = '#2ecc71'; rr(c, x + 90, by - 50, 14, 46, 4); c.fill(); outline(c, 1.6);
  /* fuente con lo que ya está hecho */
  c.fillStyle = '#ffffff'; ellipse(c, x, y - 18, 52, 12); c.fill(); outline(c, 2);
  c.fillStyle = '#e8ecf0'; ellipse(c, x, y - 19, 36, 7); c.fill();
  for (var m = 0; m < Math.min(n, 12); m++) drawComida(c, x - 26 + (m % 4) * 17, y - 22 - Math.floor(m / 4) * 6, BBQ_COMIDA[m % 4], 1, 0, 0, 0.42);
}
/* La barbacoa: carbón, parrilla y fuego (más o menos vivo según el calor). */
function drawBarbacoa(c, x, y, calor, t, frio) {
  var k = calor / 100;
  sombraBlanda(c, x, y + 112, 200, 22, 0);
  /* patas y estante */
  c.strokeStyle = OUT; c.lineWidth = 9;
  c.beginPath(); c.moveTo(x - 130, y + 50); c.lineTo(x - 140, y + 112); c.moveTo(x + 130, y + 50); c.lineTo(x + 140, y + 112); c.stroke();
  c.strokeStyle = '#3a3f46'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#5b4632'; rr(c, x - 136, y + 84, 272, 10, 3); c.fill(); outline(c, 1.6);
  /* saco de carbón */
  c.fillStyle = '#7a6a52'; rr(c, x + 60, y + 54, 60, 32, 6); c.fill(); outline(c, 1.8);
  c.fillStyle = '#1e1e1e'; ellipse(c, x + 74, y + 56, 6, 4); c.fill(); ellipse(c, x + 86, y + 54, 7, 4); c.fill();
  /* cubeta (cara de delante con volumen) */
  var bg = c.createLinearGradient(x - 160, 0, x + 160, 0);
  bg.addColorStop(0, '#22262b'); bg.addColorStop(0.35, '#4a525c'); bg.addColorStop(1, '#16191c');
  c.fillStyle = bg;
  c.beginPath(); c.moveTo(x - 160, y); c.lineTo(x + 160, y); c.lineTo(x + 140, y + 56); c.lineTo(x - 140, y + 56); c.closePath(); c.fill(); outline(c, 2.5);
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x - 150, y + 6, 300, 4);
  /* asas y estantes laterales */
  c.fillStyle = '#8a5a2b'; rr(c, x - 230, y - 8, 66, 12, 3); c.fill(); outline(c, 1.8); rr(c, x + 164, y - 8, 66, 12, 3); c.fill(); outline(c, 1.8);
  /* interior: brasas */
  c.fillStyle = '#121212';
  c.beginPath(); c.moveTo(x - 160, y); c.lineTo(x + 160, y); c.lineTo(x + 140, y - 40); c.lineTo(x - 140, y - 40); c.closePath(); c.fill();
  for (var i = 0; i < 26; i++) {
    var bx = x - 140 + semilla(i + 3) * 280, by = y - 34 + semilla(i + 9) * 30, br = 8 + semilla(i + 21) * 6;
    var gl = clamp(k * 1.25 - 0.05 + Math.sin(t * 3 + i) * 0.08, 0, 1);
    c.fillStyle = frio ? '#5a5a5a' : hexMix('#2a2a2a', gl > 0.75 ? '#ffd27a' : '#ff5a14', gl);
    ellipse(c, bx, by, br, br * 0.6); c.fill();
  }
  if (k > 0.05) {
    var rg = c.createRadialGradient(x, y - 20, 10, x, y - 20, 200);
    rg.addColorStop(0, 'rgba(255,150,40,' + (0.55 * k) + ')'); rg.addColorStop(1, 'rgba(255,120,30,0)');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rg; c.fillRect(x - 220, y - 220, 440, 260); c.restore();
  }
  /* llamas que suben entre las barras */
  var nl = Math.round(3 + k * 10);
  for (var f = 0; f < nl; f++) {
    var fx = x - 130 + (f + 0.5) * 260 / nl + Math.sin(t * 7 + f * 2) * 4;
    var fh = (12 + k * 70) * (0.6 + 0.4 * Math.abs(Math.sin(t * 9 + f * 1.7)));
    var fg = c.createLinearGradient(0, y - 30, 0, y - 30 - fh);
    fg.addColorStop(0, 'rgba(255,220,90,0.95)'); fg.addColorStop(0.5, 'rgba(255,120,30,0.85)'); fg.addColorStop(1, 'rgba(220,40,20,0)');
    c.fillStyle = fg;
    c.beginPath(); c.moveTo(fx - 9, y - 26); c.quadraticCurveTo(fx - 10, y - 30 - fh * 0.6, fx + Math.sin(t * 11 + f) * 6, y - 30 - fh);
    c.quadraticCurveTo(fx + 10, y - 30 - fh * 0.6, fx + 9, y - 26); c.closePath(); c.fill();
  }
  /* parrilla */
  c.strokeStyle = '#9aa3ad'; c.lineWidth = 3;
  for (var g = 0; g <= 16; g++) {
    var gx0 = x - 160 + g * 20, gx1 = x - 140 + g * 17.5;
    c.beginPath(); c.moveTo(gx0, y - 2); c.lineTo(gx1, y - 40); c.stroke();
  }
  c.strokeStyle = '#c2cad2'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x - 160, y - 2); c.lineTo(x + 160, y - 2); c.lineTo(x + 140, y - 40); c.lineTo(x - 140, y - 40); c.closePath(); c.stroke();
}

/* ---------- El minijuego ---------- */
var BBQ_X = 640, BBQ_Y = 560, BBQ_ZOOM = 1.28;
/* Las partículas se dibujan en la pantalla, sin el zoom de la cámara. */
function bbqBurst(x, y, col, n) { Particles.burst(640 + (x - 640) * BBQ_ZOOM, 700 + (y - 700) * BBQ_ZOOM, col, n); }
function BarbacoaGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.meta = [6, 10, 12, 14][L];
  this.maxVidas = [5, 4, 3, 3][L];
  this.zona = [[22, 101], [35, 78], [42, 74], [46, 71]][L];   /* Ander no puede quemar nada */   /* zona verde de calor */
  this.baja = [8, 20, 24, 28][L];        /* calor que se pierde cada segundo */
  this.sube = [10, 6, 5.5, 5][L];        /* calor de cada pulsación con el abanico */
  this.tCoc = [5, 5.5, 6, 6.5][L];         /* segundos de fuego bueno para hacer una pieza */
  this.tQuema = [3, 2.2, 1.5, 1.2][L];   /* segundos aguantando demasiado fuego antes de quemar algo */
  this.llamas = L >= 1;                   /* llamaradas por la grasa que gotea */
  this.fLlama = [0, 15, 18, 22][L];
  this.viento = [0, 0.35, 0.5, 0.65][L];  /* rachas: a ratos el fuego baja más deprisa o más despacio */
  this.S = 0.95;
  this.reset();
}
miniDefine(BarbacoaGame, {
  titulo: 'Barbacoa con Carlos y Sara',
  intro: ['¡Barbacoa en el jardín de Carlos y Sara! Zoe y los demás juegan en la cama elástica, el tobogán y la casita. Tú eres quien cuida el fuego.',
    'Pulsa para darle aire con el abanico. Si no soplas, el fuego se apaga, y si soplas demasiado, ¡se quema la comida! Mantén el fuego en la zona verde.'],
  falloT: '¡Se acabaron los corazones!', falloM: function () { return 'Ni muy poquito ni demasiado: el fuego tiene que estar en la zona verde.'; },
  finT: '¡A comer!', finM: function (g) { return 'Todos tienen su plato y la barbacoa ha salido riquísima. Has ganado ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
BarbacoaGame.frases = ['¡Más aire, que se apaga!', '¡Para, que se quema!', '¡Se ha apagado el fuego!', '¡Se ha quemado!', '¡Qué rico!', '¡Una llamarada!'];
BarbacoaGame.prototype.reset = function () {
  var z = this.zona;
  this.calor = (z[0] + z[1]) / 2; this.caliente = 0; this.gracia = 0;
  this.vidas = 0; this.servidos = 0; this.msg = ''; this.msgT = 0; this.avisoT = 0;
  this.abanico = 0; this.chispas = [];
  this.vuelan = []; this.humo = [];
  this.tLlama = rand(6, 9); this.llamarada = 0; this.carlosT = 0;
  this.huecos = [];
  for (var i = 0; i < 3; i++) this.huecos.push(this.nuevaPieza(i, [0.3, 0.15, 0][i]));
};
BarbacoaGame.prototype.nuevaPieza = function (i, coc) {
  return { x: BBQ_X - 90 + i * 90, y: BBQ_Y - 20, tipo: BBQ_COMIDA[randInt(0, 3)], coc: coc || 0, giro: 0, girada: false, quema: 0, espera: 0 };
};
BarbacoaGame.prototype.gems = function () { return Math.floor(this.servidos / 2); };
BarbacoaGame.prototype.label = function () { return 'Comida lista: ' + this.servidos + ' de ' + this.meta; };
BarbacoaGame.prototype.frac = function () { return this.servidos / this.meta; };
BarbacoaGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
BarbacoaGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.3; Voz.decir([m]); };
BarbacoaGame.prototype.enZona = function () { return this.calor >= this.zona[0] && this.calor <= this.zona[1]; };
BarbacoaGame.prototype.tap = function () {
  this.calor = Math.min(100, this.calor + this.sube);
  this.abanico = 0.25;
  Sound.tone(300 + this.calor * 3, 0.07, 'triangle', 0.05, 200);
  for (var i = 0; i < 4; i++) this.chispas.push({ x: BBQ_X + rand(-120, 120), y: BBQ_Y - 30, vx: rand(-30, 30), vy: rand(-220, -120), v: rand(0.5, 0.9) });
};
BarbacoaGame.prototype.perder = function (m) {
  this.vidas++; this.shake = 0.5; Sound.hit(); this.say(m);
  if (this.vidas >= this.maxVidas) { this.lose(); return true; }
  return false;
};
BarbacoaGame.prototype.anim = function (dt) {
  this.msgT -= dt; this.abanico = Math.max(0, this.abanico - dt); this.avisoT -= dt;
  this.llamarada = Math.max(0, this.llamarada - dt); this.carlosT = Math.max(0, this.carlosT - dt);
  var i;
  for (i = this.chispas.length - 1; i >= 0; i--) {
    var s = this.chispas[i]; s.v -= dt; s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.v <= 0) this.chispas.splice(i, 1);
  }
  /* humo: blanco si va bien, gris oscuro si se está quemando */
  if (Math.random() < dt * (4 + this.calor / 10)) this.humo.push({ x: BBQ_X + rand(-110, 110), y: BBQ_Y - 40, u: 0, negro: this.caliente > 0.2 });
  for (i = this.humo.length - 1; i >= 0; i--) { this.humo[i].u += dt * 0.45; if (this.humo[i].u >= 1) this.humo.splice(i, 1); }
};
BarbacoaGame.prototype.step = function (dt) {
  var z = this.zona, i, p;
  /* el fuego se va apagando solo */
  if (this.gracia > 0) this.gracia -= dt;
  else this.calor -= this.baja * dt * (0.8 + this.calor / 250) * (1 + this.viento * Math.sin(this.t * 0.9) * Math.sin(this.t * 0.37 + 1));
  /* llamaradas de grasa */
  if (this.llamas) {
    this.tLlama -= dt;
    if (this.tLlama <= 0) {
      this.calor = Math.min(100, this.calor + this.fLlama); this.llamarada = 0.8; this.tLlama = rand(7, 11);
      Sound.tone(140, 0.3, 'sawtooth', 0.06, 320);
      if (this.msgT <= 0) this.say('¡Una llamarada!');
    }
  }
  /* ¿se apaga? */
  if (this.calor <= 0) {
    this.calor = z[0] + 10; this.gracia = 1.2; this.carlosT = 1.2;
    if (this.perder('¡Se ha apagado el fuego!')) return;
  } else if (this.calor < z[0] + 4 && this.avisoT <= 0) { this.say('¡Más aire, que se apaga!'); this.avisoT = 4; }
  /* ¿demasiado fuego? */
  if (this.calor > z[1]) {
    this.caliente += dt;
    if (this.avisoT <= 0) { this.say('¡Para, que se quema!'); this.avisoT = 4; }
    if (this.caliente >= this.tQuema) {
      var peor = null;
      for (i = 0; i < this.huecos.length; i++) if (this.huecos[i].espera <= 0 && (!peor || this.huecos[i].coc > peor.coc)) peor = this.huecos[i];
      if (peor) {
        var k = this.huecos.indexOf(peor);
        for (var h = 0; h < 10; h++) bbqBurst(peor.x, peor.y - 10, '#2a2a2a', 2);
        this.huecos[k] = this.nuevaPieza(k, 0); this.huecos[k].espera = 0.8;
      }
      this.caliente = 0; this.calor = z[1] - 12; this.carlosT = 1.2;
      if (this.perder('¡Se ha quemado!')) return;
    }
  } else this.caliente = Math.max(0, this.caliente - dt * 2);
  /* la comida se hace solo con el fuego en la zona verde */
  var bien = this.enZona();
  for (i = 0; i < this.huecos.length; i++) {
    p = this.huecos[i];
    if (p.espera > 0) { p.espera -= dt; continue; }
    p.quema = this.caliente / this.tQuema;
    if (p.giro > 0) p.giro = Math.max(0, p.giro - dt * 3);
    if (!bien) continue;
    p.coc += dt / this.tCoc;
    if (!p.girada && p.coc >= 0.5) { p.girada = true; p.giro = 1; Sound.tone(600, 0.06, 'square', 0.04); }
    if (p.coc >= 1) {
      this.vuelan.push({ x0: p.x, y0: p.y, tipo: p.tipo, u: 0 });
      this.huecos[i] = this.nuevaPieza(i, 0); this.huecos[i].espera = 0.5;
      Sound.tone(880, 0.1, 'triangle', 0.08);
    }
  }
  /* las piezas hechas vuelan a la fuente de la mesa */
  for (i = this.vuelan.length - 1; i >= 0; i--) {
    var f = this.vuelan[i];
    f.u += dt * 1.4;
    if (f.u >= 1) {
      this.vuelan.splice(i, 1); this.servidos++; Sound.gem();
      bbqBurst(560, 448, '#ffd23f', 8);
      if (this.servidos >= this.meta) { Voz.decir(['¡Qué rico!']); this.win(); return; }
      if (this.msgT <= 0 && this.servidos % 3 === 0) this.say('¡Qué rico!');
    }
  }
};
/* Dónde está cada uno de la familia (los que no juegan ahora). */
BarbacoaGame.prototype.sitios = function () {
  if (this._sitios) return this._sitios;
  var ninos = [], mayores = [], k;
  for (k = 0; k < CHAR_ORDER.length; k++) {
    var id = CHAR_ORDER[k];
    if (id === this.p.id) continue;
    if (CHARS[id].level === 'adulto') mayores.push(id); else ninos.push(id);
  }
  return this._sitios = { cama: ninos[0], tobogan: ninos[1], casita: ninos[2], mesa: mayores };
};
BarbacoaGame.prototype.world = function (c) {
  var t = this.t, i, st = this.sitios();
  /* cámara más cerca: se amplía la escena hacia la barbacoa (el marcador no se amplía) */
  c.save(); c.translate(640, 700); c.scale(BBQ_ZOOM, BBQ_ZOOM); c.translate(-640, -700);
  c.drawImage(fondoBarbacoa(), 0, 0);
  for (var n = 0; n < 3; n++) nube3D(c, ((t * 6 + n * 480) % 1600) - 200, 60 + n * 30, 0.5 + n * 0.1);
  /* casita: alguien se asoma por la puerta y saluda */
  if (st.casita) drawCharacter(c, st.casita, 172, 474, 0.46, { t: t, pose: 'wave', noProp: true });
  /* cama elástica: Zoe y otro niño saltando */
  var cx = 945, cy = 462;
  var b1 = Math.abs(Math.sin(t * 2.6)), b2 = Math.abs(Math.sin(t * 2.6 + 1.6));
  drawCamaElastica(c, cx, cy, t, 'atras', (1 - Math.min(b1, b2)) * 10);
  sombraBlanda(c, cx - 70, cy + 14, 40, 8, b1 * 70);
  drawVecino(c, 'zoe', cx - 70, cy + 14, 0.72, { t: t, pose: b1 > 0.25 ? 'jump' : 'idle', alto: b1 * 70, noShadow: true });
  if (st.cama) {
    sombraBlanda(c, cx + 50, cy + 8, 30, 6, b2 * 80);
    drawCharacter(c, st.cama, cx + 50, cy + 8 - b2 * 80, 0.56, { t: t, pose: b2 > 0.25 ? 'jump' : 'idle', noProp: true, noShadow: true, noFx: true });
  }
  drawCamaElastica(c, cx, cy, t, 'delante', 0);
  /* tobogán: sube por la escalera, se sienta y se tira */
  drawTobogan(c, 250, 560);
  if (st.tobogan) {
    var ciclo = (t * 0.22) % 1, tx, ty, pose = 'idle', fac = 1;
    if (ciclo < 0.3) { var u = ciclo / 0.3; tx = 232; ty = 560 - u * 118; pose = 'up'; }
    else if (ciclo < 0.4) { tx = 240; ty = 442; pose = 'wave'; }
    else if (ciclo < 0.6) { var v = (ciclo - 0.4) / 0.2; tx = lerp(265, 410, v); ty = 442 + Math.pow(v, 0.9) * 112 - Math.sin(v * Math.PI) * 10; pose = 'jump'; }
    else { var w = (ciclo - 0.6) / 0.4; tx = lerp(420, 232, w); ty = 560; pose = 'run'; fac = -1; }
    drawCharacter(c, st.tobogan, tx, ty, 0.56, { t: t, pose: pose, noProp: true, facing: fac, noFx: true, noShadow: ty < 550 });
  }
  /* mesa con Sara y los mayores de la familia */
  var mx = 560, my = 470;
  drawVecino(c, 'sara', mx - 160, my + 54, 0.62, { t: t, vaso: true, facing: 1 });
  for (i = 0; i < st.mesa.length; i++) drawCharacter(c, st.mesa[i], mx + 150 + i * 80, my + 56, 0.62, { t: t + i, pose: i ? 'idle' : 'wave', noProp: true, facing: -1 });
  drawMesaBBQ(c, mx, my, this.servidos);
  /* humo de la barbacoa */
  for (i = 0; i < this.humo.length; i++) {
    var h = this.humo[i], hx = h.x + Math.sin(h.u * 6 + i) * 20 + h.u * 60, hy = h.y - h.u * 260, r = 14 + h.u * 50;
    var col = h.negro ? '70,60,55' : '245,245,245';
    var hg = c.createRadialGradient(hx, hy, 2, hx, hy, r);
    hg.addColorStop(0, 'rgba(' + col + ',' + (0.5 * (1 - h.u)) + ')'); hg.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = hg; c.fillRect(hx - r, hy - r, r * 2, r * 2);
  }
  /* la barbacoa con la comida */
  drawBarbacoa(c, BBQ_X, BBQ_Y, Math.max(0, this.calor), t, this.calor < 4);
  for (i = 0; i < this.huecos.length; i++) {
    var p = this.huecos[i];
    if (p.espera > 0) continue;
    drawComida(c, p.x, p.y + (p.giro > 0 ? -Math.sin(p.giro * Math.PI) * 26 : 0), p.tipo, p.coc, p.giro, p.quema, 1.25);
    if (p.coc > 0) {
      c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, p.x - 30, p.y + 22, 60, 9, 4); c.fill();
      c.fillStyle = p.quema > 0.3 ? '#e74c3c' : '#ffd23f'; rr(c, p.x - 28, p.y + 24, 56 * Math.min(1, p.coc), 5, 2.5); c.fill();
    }
  }
  if (this.llamarada > 0) {
    var lk = this.llamarada / 0.8;
    var lg = c.createRadialGradient(BBQ_X, BBQ_Y - 70, 10, BBQ_X, BBQ_Y - 70, 160);
    lg.addColorStop(0, 'rgba(255,200,80,' + (0.8 * lk) + ')'); lg.addColorStop(1, 'rgba(255,80,20,0)');
    c.fillStyle = lg; c.fillRect(BBQ_X - 170, BBQ_Y - 240, 340, 240);
  }
  for (i = 0; i < this.chispas.length; i++) { var s = this.chispas[i]; c.fillStyle = 'rgba(255,' + (150 + s.v * 100 | 0) + ',60,' + Math.min(1, s.v * 2) + ')'; ellipse(c, s.x, s.y, 2.5, 2.5); c.fill(); }
  /* Carlos a la derecha, con las pinzas */
  drawVecino(c, 'carlos', 915, 694, 0.9, { t: t, pinzas: true, pose: this.carlosT > 0 ? 'wave' : 'idle', facing: 1 });
  /* el jugador a la izquierda, con el abanico */
  this.drawJugador(c);
  /* lo que vuela a la mesa */
  for (i = 0; i < this.vuelan.length; i++) {
    var f = this.vuelan[i], u2 = f.u;
    drawComida(c, lerp(f.x0, mx, u2), lerp(f.y0, my - 22, u2) - Math.sin(u2 * Math.PI) * 150, f.tipo, 1, 0, 0, 1.2 - u2 * 0.7);
  }
  c.restore();
  if (this.msgT > 0) text(c, this.msg, 640, 130, 54, '#fff', { title: true, stroke: '#4a1a08', strokeW: 9 });
};
BarbacoaGame.prototype.drawJugador = function (c) {
  var id = this.p.id, sk = skel(CHARS[id]), s = this.S, x = 372, y = 694, t = this.t;
  var aire = this.abanico > 0;
  drawCharacter(c, id, x, y, s, { t: t, pose: aire ? 'wave' : 'idle', noProp: true });
  /* el abanico en la mano derecha (la que da a la barbacoa) */
  var hx, hy;
  if (aire) { hx = sk.tw / 2 - 4 + 22 + Math.sin(t * 9) * 5; hy = sk.sh - 26; }
  else { hx = sk.tw / 2 - 4 + 6; hy = sk.hip + 2 + Math.sin(t * 2 + 1); }
  var bob = Math.sin(t * 2.2) * 1.2;
  var ax = x + hx * s, ay = y + (hy + bob) * s, ang = aire ? 0.75 + Math.sin(this.abanico * 40) * 0.45 : 0.3;
  var fk = s * clamp(sk.H / 190, 0.62, 1);
  c.save(); c.translate(ax, ay); c.rotate(ang); c.scale(fk, fk);
  limb(c, 0, 0, 0, -22, 7, OUT); limb(c, 0, 0, 0, -22, 4, '#8a5a2b');
  c.fillStyle = '#ff6f91';
  c.beginPath(); c.moveTo(0, -18); c.arc(0, -18, 44, -Math.PI * 0.8, -Math.PI * 0.2); c.closePath(); c.fill(); outline(c, 2.2);
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2;
  for (var r = 0; r < 6; r++) { var a = -Math.PI * 0.8 + r * Math.PI * 0.6 / 5; c.beginPath(); c.moveTo(0, -18); c.lineTo(Math.cos(a) * 42, -18 + Math.sin(a) * 42); c.stroke(); }
  c.restore();
  if (aire) {
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (var w = 0; w < 3; w++) {
      var wy = ay - 10 + w * 18, off = (this.abanico * 300) % 30;
      c.beginPath(); c.moveTo(ax + 40 + off, wy); c.quadraticCurveTo(ax + 70 + off, wy - 8, ax + 100 + off, wy); c.stroke();
    }
  }
};
/* Termómetro del fuego a la derecha: azul (se apaga), verde (bien) y rojo (se quema). */
BarbacoaGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play' && this.state !== 'intro') return;
  var x = 1196, y0 = 150, y1 = 560, w = 44, z = [this.zona[0], Math.min(100, this.zona[1])], t = this.t;
  var Y = function (v) { return y1 - (y1 - y0) * v / 100; };
  c.save(); c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 12;
  c.fillStyle = 'rgba(255,255,255,0.85)'; rr(c, x - w / 2 - 8, y0 - 12, w + 16, y1 - y0 + 24, 18); c.fill();
  c.restore();
  c.fillStyle = '#5dade2'; rr(c, x - w / 2, Y(z[0]), w, y1 - Y(z[0]), 6); c.fill();
  c.fillStyle = '#2ecc71'; c.fillRect(x - w / 2, Y(z[1]), w, Y(z[0]) - Y(z[1]));
  c.fillStyle = '#e74c3c'; rr(c, x - w / 2, y0, w, Y(z[1]) - y0, 6); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x - w / 2 + 5, y0 + 4, 7, y1 - y0 - 8);
  c.strokeStyle = OUT; c.lineWidth = 3; rr(c, x - w / 2, y0, w, y1 - y0, 6); c.stroke();
  /* marca del calor */
  var my = Y(clamp(this.calor, 0, 100)), ok = this.enZona();
  var pul = ok ? 1 : 1 + 0.15 * Math.sin(t * 14);
  c.save(); c.translate(x - w / 2 - 6, my); c.scale(pul, pul);
  c.fillStyle = ok ? '#ffffff' : '#ffd23f';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -14); c.lineTo(-22, 14); c.closePath(); c.fill(); outline(c, 2.2);
  c.restore();
  c.fillStyle = '#ffffff'; rr(c, x - w / 2 - 4, my - 4, w + 8, 8, 4); c.fill(); outline(c, 1.8);
  /* iconos: llama arriba, copo abajo */
  c.fillStyle = '#ff7a1a';
  c.beginPath(); c.moveTo(x, y0 - 50); c.quadraticCurveTo(x + 20, y0 - 30, x + 12, y0 - 18); c.quadraticCurveTo(x, y0 - 12, x - 12, y0 - 18); c.quadraticCurveTo(x - 20, y0 - 30, x, y0 - 50); c.fill(); outline(c, 2);
  c.fillStyle = '#ffd23f'; ellipse(c, x, y0 - 24, 5, 7); c.fill();
  c.strokeStyle = '#5dade2'; c.lineWidth = 4; c.lineCap = 'round';
  for (var a = 0; a < 3; a++) { var an = a * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(an) * 14, y1 + 34 - Math.sin(an) * 14); c.lineTo(x + Math.cos(an) * 14, y1 + 34 + Math.sin(an) * 14); c.stroke(); }
};

(function () {
  MINIJUEGOS.barbacoa = BarbacoaGame;
})();
