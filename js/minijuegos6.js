'use strict';
/* =====================================================================
   LAS CIRUELAS DE BAMBINA
   En el jardín de la casa de al lado, Bambina (una viejecita bajita y encorvada, de pelo corto
   y gafas de pasta) necesita ayuda para coger las ciruelas de su árbol.
   Estás subido a la escalera con el cogeciruelas (un palo largo con una cestita en la punta),
   que se mueve solo de un lado a otro como un péndulo. Al pulsar, el palo se estira en esa dirección:
   si llega a una ciruela morada, la coge y se la lleva a la cesta de Bambina.
   Las verdes aún no se pueden coger (maduran con el tiempo), las muy maduras se caen solas
   y las avispas pican. A veces hay un huevo de chocolate escondido entre las ramas.
   ===================================================================== */

var CIR_FY = 566;                 /* altura de los pies del personaje en la escalera */
var CIR_REF = { x: 640, y: 420 }; /* punto de referencia para colocar las cosas del árbol */

/* Número pseudoaleatorio fijo (para que las piedras de la casa no cambien en cada fotograma). */
function semilla(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

/* ---------- Bambina ---------- */
function drawBambina(c, x, y, s, t, o) {
  o = o || {};
  var bob = Math.sin(t * 2) * 1.5, alza = o.alza || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  sombraBlanda(c, 0, 0, 52, 9, 0);
  /* piernas con medias gordas y zapatillas */
  c.fillStyle = '#c9a98a';
  rr(c, -15, -46, 11, 44, 5); c.fill(); outline(c, 2);
  rr(c, 5, -46, 11, 44, 5); c.fill(); outline(c, 2);
  c.fillStyle = '#3b2f2f';
  rr(c, -22, -9, 20, 10, 5); c.fill(); outline(c, 2);
  rr(c, 3, -9, 20, 10, 5); c.fill(); outline(c, 2);
  c.translate(0, bob);
  /* cuerpo encorvado: falda, rebeca y joroba */
  c.save(); c.rotate(-0.16);
  var fg = c.createLinearGradient(-36, 0, 36, 0);
  fg.addColorStop(0, '#5c4a6e'); fg.addColorStop(1, '#3a2e48');
  c.fillStyle = fg;
  c.beginPath(); c.moveTo(-30, -44); c.lineTo(30, -44); c.lineTo(36, -100); c.lineTo(-34, -100); c.closePath(); c.fill(); outline(c, 2.4);
  var rg = c.createLinearGradient(-40, -150, 40, -100);
  rg.addColorStop(0, '#8a7a62'); rg.addColorStop(1, '#5e5242');
  c.fillStyle = rg;
  c.beginPath(); c.moveTo(-34, -96); c.quadraticCurveTo(-44, -150, -6, -166); c.quadraticCurveTo(34, -170, 40, -140);
  c.quadraticCurveTo(44, -118, 36, -96); c.closePath(); c.fill(); outline(c, 2.4);
  /* delantal de flores */
  c.fillStyle = '#f1e6d2';
  c.beginPath(); c.moveTo(-22, -128); c.lineTo(22, -128); c.lineTo(26, -50); c.lineTo(-24, -50); c.closePath(); c.fill(); outline(c, 2);
  var flores = [[-12, -112], [8, -104], [-6, -86], [12, -76], [-14, -64], [4, -58]];
  for (var f = 0; f < flores.length; f++) {
    c.fillStyle = f % 2 ? '#e86a8a' : '#5b8fd1'; ellipse(c, flores[f][0], flores[f][1], 3.2, 3.2); c.fill();
    c.fillStyle = '#ffd23f'; ellipse(c, flores[f][0], flores[f][1], 1.2, 1.2); c.fill();
  }
  c.fillStyle = '#e7d9bf'; rr(c, -12, -82, 24, 14, 3); c.fill(); outline(c, 1.5);
  c.restore();
  /* cabeza adelantada (por la joroba) */
  var hx = -22, hy = -176;
  c.fillStyle = '#f2c9a5'; ellipse(c, hx + 6, hy + 30, 10, 10); c.fill(); outline(c, 2);
  var cg = c.createRadialGradient(hx - 8, hy - 8, 4, hx, hy, 34);
  cg.addColorStop(0, '#ffe0c4'); cg.addColorStop(1, '#e8b893');
  c.fillStyle = cg; ellipse(c, hx, hy, 30, 31); c.fill(); outline(c, 2.4);
  /* pelo corto, blanco y rizado */
  c.fillStyle = '#e9e9ee';
  var riz = [[-26, -12], [-18, -26], [-4, -32], [10, -30], [22, -22], [28, -8], [-30, 2], [28, 6]];
  for (var r = 0; r < riz.length; r++) { ellipse(c, hx + riz[r][0], hy + riz[r][1], 11, 10); c.fill(); }
  c.strokeStyle = OUT; c.lineWidth = 2;
  c.beginPath(); c.arc(hx, hy - 4, 35, Math.PI * 1.02, Math.PI * 1.98); c.stroke();
  c.fillStyle = 'rgba(180,180,195,0.6)'; ellipse(c, hx - 6, hy - 24, 6, 3); c.fill(); ellipse(c, hx + 12, hy - 22, 5, 3); c.fill();
  /* gafas de pasta, gordas y oscuras */
  c.lineWidth = 4.5; c.strokeStyle = '#2a1e18';
  rr(c, hx - 22, hy - 4, 18, 14, 5); c.stroke();
  rr(c, hx + 2, hy - 4, 18, 14, 5); c.stroke();
  c.beginPath(); c.moveTo(hx - 4, hy + 2); c.lineTo(hx + 2, hy + 2); c.stroke();
  c.fillStyle = 'rgba(200,230,255,0.35)'; rr(c, hx - 21, hy - 3, 16, 12, 4); c.fill(); rr(c, hx + 3, hy - 3, 16, 12, 4); c.fill();
  var parp = (t % 3.3) < 0.12;
  c.fillStyle = '#2a1e18';
  if (parp) { c.fillRect(hx - 16, hy + 3, 8, 2); c.fillRect(hx + 8, hy + 3, 8, 2); }
  else { ellipse(c, hx - 12, hy + 3, 2.6, 3); c.fill(); ellipse(c, hx + 12, hy + 3, 2.6, 3); c.fill(); }
  /* nariz, mofletes y sonrisa */
  c.fillStyle = '#e3a582'; ellipse(c, hx, hy + 13, 5, 4); c.fill();
  c.fillStyle = 'rgba(240,120,120,0.45)'; ellipse(c, hx - 18, hy + 15, 6, 4); c.fill(); ellipse(c, hx + 18, hy + 15, 6, 4); c.fill();
  c.strokeStyle = '#7a3b2e'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(hx, hy + 16, 8, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke();
  /* brazos sujetando la cesta delante */
  var by = -96 - alza;
  c.strokeStyle = OUT; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-30, -150); c.quadraticCurveTo(-52, -118, -44, by + 4); c.moveTo(26, -148); c.quadraticCurveTo(30, -118, 18, by + 4); c.stroke();
  c.strokeStyle = '#7a6a52'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(-30, -150); c.quadraticCurveTo(-52, -118, -44, by + 4); c.moveTo(26, -148); c.quadraticCurveTo(30, -118, 18, by + 4); c.stroke();
  drawCestaMimbre(c, -14, by + 22, 1, o.ciruelas || 0);
  c.fillStyle = '#f2c9a5'; ellipse(c, -44, by + 4, 7, 7); c.fill(); outline(c, 1.6); ellipse(c, 18, by + 4, 7, 7); c.fill(); outline(c, 1.6);
  c.restore();
}
/* Cesta de mimbre con las ciruelas que lleva. */
function drawCestaMimbre(c, x, y, s, n) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.strokeStyle = '#6b4a22'; c.lineWidth = 5;
  c.beginPath(); c.ellipse ? c.ellipse(0, -26, 40, 34, 0, Math.PI, 0) : c.arc(0, -26, 38, Math.PI, 0); c.stroke();
  var k = Math.min(n, 14);
  for (var i = 0; i < k; i++) {
    var px = -30 + (i % 5) * 15 + (Math.floor(i / 5) % 2) * 7, py = -24 - Math.floor(i / 5) * 9;
    drawCiruela(c, px, py, 8, 1, 0, true);
  }
  var g = c.createLinearGradient(0, -28, 0, 6);
  g.addColorStop(0, '#d7a25c'); g.addColorStop(1, '#8a5a26');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-42, -26); c.lineTo(42, -26); c.lineTo(32, 6); c.lineTo(-32, 6); c.closePath(); c.fill(); outline(c, 2.4);
  c.strokeStyle = 'rgba(90,55,20,0.55)'; c.lineWidth = 1.6;
  for (var j = 0; j < 4; j++) { c.beginPath(); c.moveTo(-40 + j * 1.5, -20 + j * 7); c.lineTo(40 - j * 1.5, -20 + j * 7); c.stroke(); }
  for (var v = -3; v <= 3; v++) { c.beginPath(); c.moveTo(v * 12, -26); c.lineTo(v * 9.5, 6); c.stroke(); }
  c.restore();
}
/* Ciruela: verde cuando no está madura y morada cuando lo está, con su rabito y una hojita. */
function drawCiruela(c, x, y, r, mad, t, simple) {
  var verde = [118, 186, 40], morada = [92, 40, 112], k = mad >= 1 ? 1 : Math.pow(clamp(mad, 0, 1), 3) * 0.3;
  var rgb = [Math.round(lerp(verde[0], morada[0], k)), Math.round(lerp(verde[1], morada[1], k)), Math.round(lerp(verde[2], morada[2], k))];
  var col = 'rgb(' + rgb.join(',') + ')', borde = 'rgb(' + Math.round(rgb[0] * 0.35) + ',' + Math.round(rgb[1] * 0.35) + ',' + Math.round(rgb[2] * 0.35) + ')';
  var claro = 'rgb(' + Math.round(lerp(205, 170, k)) + ',' + Math.round(lerp(230, 110, k)) + ',' + Math.round(lerp(140, 190, k)) + ')';
  if (!simple) {
    c.strokeStyle = '#5a3d1e'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y - r * 0.9); c.quadraticCurveTo(x + 2, y - r * 1.6, x - 2, y - r * 2.1); c.stroke();
    c.fillStyle = '#4f9a32'; ellipse(c, x + r * 0.55, y - r * 1.7, r * 0.6, r * 0.28, -0.5); c.fill();
  }
  var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, claro); g.addColorStop(0.6, col); g.addColorStop(1, borde);
  c.fillStyle = g; ellipse(c, x, y, r * 0.92, r); c.fill();
  c.strokeStyle = OUT; c.lineWidth = simple ? 1.2 : 2; c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(x + r * 0.1, y - r * 0.85); c.quadraticCurveTo(x + r * 0.35, y, x + r * 0.1, y + r * 0.85); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.55)'; ellipse(c, x - r * 0.38, y - r * 0.38, r * 0.22, r * 0.14, -0.6); c.fill();
}
function drawAvispa(c, x, y, s, t, dir) {
  c.save(); c.translate(x, y); c.scale(s * (dir || 1), s);
  var al = Math.sin(t * 60) * 0.5;
  c.fillStyle = 'rgba(230,245,255,0.75)';
  c.save(); c.rotate(-0.6 + al); ellipse(c, -2, -14, 7, 14); c.fill(); outline(c, 1.2); c.restore();
  c.save(); c.rotate(0.4 - al); ellipse(c, 6, -13, 6, 12); c.fill(); outline(c, 1.2); c.restore();
  var g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#ffe066'); g.addColorStop(1, '#e0a800');
  c.fillStyle = g; ellipse(c, -6, 0, 13, 9); c.fill(); outline(c, 2);
  c.fillStyle = '#1e1a14'; c.fillRect(-10, -8, 4, 16); c.fillRect(-2, -8, 4, 16);
  c.beginPath(); c.moveTo(-19, 0); c.lineTo(-26, 2); c.lineTo(-19, 4); c.fill();
  c.fillStyle = '#2a241c'; ellipse(c, 10, -1, 7, 7); c.fill();
  c.fillStyle = '#fff'; ellipse(c, 12, -3, 2.2, 2.2); c.fill();
  c.restore();
}

/* ---------- Fondo: la casa de Bambina, el muro de piedra y el prado ---------- */
var FONDO_BAMBINA = null;
function fondoBambina() {
  if (FONDO_BAMBINA) return FONDO_BAMBINA;
  var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  var c = cv.getContext('2d');
  var g = c.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, '#6fb6ec'); g.addColorStop(1, '#d9f0ff');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  var sg = c.createRadialGradient(1120, 110, 10, 1120, 110, 200);
  sg.addColorStop(0, 'rgba(255,252,220,1)'); sg.addColorStop(0.2, 'rgba(255,245,190,0.8)'); sg.addColorStop(1, 'rgba(255,245,190,0)');
  c.fillStyle = sg; c.fillRect(900, 0, 380, 330);
  /* montes verdes con bruma */
  var capas = [['#a9cfa0', 380, 0.004, 40], ['#86b97a', 420, 0.006, 30], ['#6aa35c', 455, 0.009, 22]];
  for (var k = 0; k < capas.length; k++) {
    c.fillStyle = capas[k][0]; c.beginPath(); c.moveTo(0, H);
    for (var x = 0; x <= W; x += 20) c.lineTo(x, capas[k][1] - capas[k][3] * (Math.sin(x * capas[k][2] + k * 2) + 0.6 * Math.sin(x * capas[k][2] * 2.3 + k)));
    c.lineTo(W, H); c.closePath(); c.fill();
  }
  /* prado con franjas que se alejan */
  var pg = c.createLinearGradient(0, 470, 0, H);
  pg.addColorStop(0, '#7fbf4f'); pg.addColorStop(1, '#4f9a32');
  c.fillStyle = pg; c.fillRect(0, 470, W, H - 470);
  for (var f = 0; f < 9; f++) {
    c.fillStyle = f % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,60,0,0.05)';
    c.beginPath(); c.moveTo(640 + (f - 4.5) * 60, 470); c.lineTo(640 + (f - 3.5) * 60, 470);
    c.lineTo(640 + (f - 3.5) * 330, H); c.lineTo(640 + (f - 4.5) * 330, H); c.closePath(); c.fill();
  }
  /* muro de piedra al fondo del jardín */
  var mg = c.createLinearGradient(0, 470, 0, 520);
  mg.addColorStop(0, '#b8b2a4'); mg.addColorStop(1, '#7d776a');
  c.fillStyle = mg; c.fillRect(380, 478, W - 380, 40);
  for (var p = 0; p < 70; p++) {
    var sx = 384 + (p % 35) * 26 + (Math.floor(p / 35) % 2) * 13, sy = 486 + Math.floor(p / 35) * 18;
    c.fillStyle = 'rgba(' + (120 + semilla(p) * 60 | 0) + ',' + (115 + semilla(p) * 55 | 0) + ',' + (100 + semilla(p) * 50 | 0) + ',0.9)';
    rr(c, sx, sy, 22, 14, 5); c.fill(); c.strokeStyle = 'rgba(60,55,45,0.6)'; c.lineWidth = 1.5; c.stroke();
  }
  c.fillStyle = '#6aa336'; c.fillRect(380, 472, W - 380, 7);
  /* casa de piedra con dos caras (frente y lado) */
  var x0 = 24, x1 = 318, top = 278, base = 556, xs = 398;
  c.fillStyle = '#8f8676';
  c.beginPath(); c.moveTo(x1, top); c.lineTo(xs, top + 14); c.lineTo(xs, base - 10); c.lineTo(x1, base); c.closePath(); c.fill();
  c.fillStyle = '#b3a993'; c.fillRect(x0, top, x1 - x0, base - top);
  for (var q = 0; q < 120; q++) {
    var qx = x0 + 4 + (q % 12) * 24 + (Math.floor(q / 12) % 2) * 12, qy = top + 6 + Math.floor(q / 12) * 27;
    if (qx > x1 - 18 || qy > base - 16) continue;
    var tono = 150 + semilla(q + 7) * 50 | 0;
    c.fillStyle = 'rgb(' + tono + ',' + (tono - 8) + ',' + (tono - 24) + ')';
    rr(c, qx, qy, 21, 22, 6); c.fill(); c.strokeStyle = 'rgba(70,62,50,0.55)'; c.lineWidth = 1.5; c.stroke();
  }
  for (var q2 = 0; q2 < 30; q2++) {
    var tx = x1 + 6 + (q2 % 3) * 25, ty = top + 22 + Math.floor(q2 / 3) * 26;
    if (ty > base - 30) continue;
    c.fillStyle = 'rgba(60,55,45,' + (0.12 + semilla(q2) * 0.12) + ')'; rr(c, tx, ty, 20, 20, 5); c.fill();
  }
  /* tejado de tejas rojas */
  var tg = c.createLinearGradient(0, 196, 0, top + 6);
  tg.addColorStop(0, '#b8452c'); tg.addColorStop(1, '#8a2e1a');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(x0 - 18, top + 6); c.lineTo(x1 + 10, top + 6); c.lineTo(x1 - 40, 196); c.lineTo(x0 + 30, 196); c.closePath(); c.fill(); outline(c, 2.4);
  c.fillStyle = '#6e2414';
  c.beginPath(); c.moveTo(x1 + 10, top + 6); c.lineTo(xs + 12, top + 20); c.lineTo(x1 - 40, 196); c.closePath(); c.fill(); outline(c, 2.4);
  c.strokeStyle = 'rgba(80,20,10,0.5)'; c.lineWidth = 2;
  for (var tr = 1; tr < 5; tr++) { var yy = 196 + tr * 18; c.beginPath(); c.moveTo(x0 + 30 - tr * 12, yy); c.lineTo(x1 - 40 + tr * 12.5, yy); c.stroke(); }
  for (var tv = 0; tv < 14; tv++) { c.beginPath(); c.moveTo(x0 + 38 + tv * 16, 198); c.lineTo(x0 - 6 + tv * 23, top + 4); c.stroke(); }
  /* chimenea */
  c.fillStyle = '#9a917f'; c.fillRect(250, 168, 30, 50); c.strokeStyle = OUT; c.lineWidth = 2.4; c.strokeRect(250, 168, 30, 50);
  c.fillStyle = '#6e6658'; c.fillRect(246, 162, 38, 9);
  /* corredor de madera (balcón) */
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x0, 392, x1 - x0, 10);
  c.fillStyle = '#8a5a2b'; c.fillRect(x0 - 6, 380, x1 - x0 + 12, 12);
  c.fillStyle = '#a7703a'; c.fillRect(x0 - 6, 334, x1 - x0 + 12, 7);
  for (var bz = 0; bz < 20; bz++) { c.fillStyle = bz % 2 ? '#9a6532' : '#b07a42'; c.fillRect(x0 + bz * 15, 341, 8, 39); }
  /* ventanas con contraventanas verdes y geranios */
  var ven = [[70, 300], [214, 300]];
  for (var v = 0; v < ven.length; v++) {
    var vx = ven[v][0], vy = ven[v][1];
    c.fillStyle = '#2b3b4a'; c.fillRect(vx, vy, 40, 30);
    c.fillStyle = '#3f8f5a'; c.fillRect(vx - 16, vy - 2, 15, 34); c.fillRect(vx + 41, vy - 2, 15, 34);
    c.strokeStyle = '#f4f1e6'; c.lineWidth = 3; c.strokeRect(vx, vy, 40, 30);
  }
  c.fillStyle = '#2b3b4a'; c.fillRect(70, 450, 44, 48); c.fillRect(220, 450, 44, 48);
  c.strokeStyle = '#f4f1e6'; c.lineWidth = 3; c.strokeRect(70, 450, 44, 48); c.strokeRect(220, 450, 44, 48);
  for (var m = 0; m < 2; m++) {
    var mx = m ? 220 : 70;
    c.fillStyle = '#b5532c'; c.fillRect(mx - 4, 497, 52, 12);
    for (var fl = 0; fl < 6; fl++) { c.fillStyle = fl % 2 ? '#e8344c' : '#ff6b81'; ellipse(c, mx + 2 + fl * 8, 494 - (fl % 2) * 5, 5, 5); c.fill(); }
  }
  /* puerta de madera */
  var dg = c.createLinearGradient(140, 0, 196, 0); dg.addColorStop(0, '#5a7f3a'); dg.addColorStop(1, '#3d5c26');
  c.fillStyle = dg; rr(c, 140, 440, 56, 116, 4); c.fill(); outline(c, 2.4);
  c.fillStyle = '#e8c55a'; ellipse(c, 186, 500, 3.5, 3.5); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x0, base - 6, xs - x0, 6);
  return (FONDO_BAMBINA = cv);
}
/* El ciruelo: tronco y copa con volumen (las ciruelas se dibujan encima). */
function drawCiruelo(c, t) {
  /* sombra de la copa en el suelo */
  var sg = c.createRadialGradient(640, 650, 10, 640, 650, 360);
  sg.addColorStop(0, 'rgba(0,40,0,0.38)'); sg.addColorStop(1, 'rgba(0,40,0,0)');
  c.save(); c.translate(640, 650); c.scale(1, 0.18); c.translate(-640, -650); c.fillStyle = sg; ellipse(c, 640, 650, 380, 380); c.fill(); c.restore();
  /* tronco */
  var g = c.createLinearGradient(560, 0, 680, 0);
  g.addColorStop(0, '#8a6440'); g.addColorStop(0.45, '#6b4a2a'); g.addColorStop(1, '#3a2614');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(560, 650); c.quadraticCurveTo(596, 600, 594, 470); c.quadraticCurveTo(590, 400, 540, 330);
  c.lineTo(590, 316); c.quadraticCurveTo(622, 360, 632, 330); c.lineTo(690, 300); c.quadraticCurveTo(652, 380, 660, 470);
  c.quadraticCurveTo(662, 600, 700, 650); c.closePath(); c.fill(); outline(c, 2.6);
  c.strokeStyle = 'rgba(30,18,8,0.35)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(612, 620); c.quadraticCurveTo(618, 520, 610, 440); c.moveTo(640, 600); c.lineTo(636, 480); c.stroke();
  /* copa: bolas de hojas con luz por arriba a la derecha (el sol) */
  var bolas = [[640, 200, 190], [430, 260, 140], [850, 250, 150], [520, 150, 130], [770, 140, 135], [340, 340, 95], [950, 340, 100],
    [560, 330, 120], [730, 320, 125], [640, 90, 110]];
  for (var b = 0; b < bolas.length; b++) {
    var bb = bolas[b], sw = Math.sin(t * 0.8 + b) * 2;
    var bg = c.createRadialGradient(bb[0] + bb[2] * 0.3, bb[1] - bb[2] * 0.4, bb[2] * 0.1, bb[0], bb[1], bb[2]);
    bg.addColorStop(0, '#8fcf5e'); bg.addColorStop(0.55, '#3f8a2c'); bg.addColorStop(1, '#1f4d18');
    c.fillStyle = bg; ellipse(c, bb[0] + sw, bb[1], bb[2], bb[2] * 0.82); c.fill();
  }
  /* hojitas sueltas por el borde */
  c.fillStyle = 'rgba(120,190,80,0.55)';
  for (var h = 0; h < 40; h++) {
    var a = semilla(h) * Math.PI * 2, d = 0.75 + semilla(h + 50) * 0.3;
    ellipse(c, 640 + Math.cos(a) * 420 * d, 230 + Math.sin(a) * 200 * d, 9, 5, a); c.fill();
  }
}
/* Escalera de madera apoyada en el árbol (más estrecha arriba: está inclinada hacia el fondo). */
function drawEscalera(c) {
  var b0 = 586, b1 = 694, by = 676, t0 = 606, t1 = 674, ty = 372;
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath(); c.moveTo(b0 - 6, by + 2); c.lineTo(b1 + 6, by + 2); c.lineTo(b1 + 40, by + 18); c.lineTo(b0 + 30, by + 18); c.closePath(); c.fill();
  var paso = 15;
  for (var i = 1; i < paso; i++) {
    var u = i / paso, y = lerp(by, ty, u), xa = lerp(b0, t0, u), xb = lerp(b1, t1, u), w2 = lerp(9, 6, u);
    c.fillStyle = '#7a5530'; rr(c, xa, y - w2 / 2 + 2, xb - xa, w2, 2); c.fill();
    c.fillStyle = '#c8955a'; rr(c, xa, y - w2 / 2, xb - xa, w2 * 0.6, 2); c.fill();
  }
  for (var k = 0; k < 2; k++) {
    var xb0 = k ? b1 : b0, xt = k ? t1 : t0;
    c.strokeStyle = OUT; c.lineWidth = 16; c.lineCap = 'round';
    c.beginPath(); c.moveTo(xb0, by); c.lineTo(xt, ty); c.stroke();
    c.strokeStyle = k ? '#8a5f34' : '#b98652'; c.lineWidth = 11;
    c.beginPath(); c.moveTo(xb0, by); c.lineTo(xt, ty); c.stroke();
    c.strokeStyle = 'rgba(255,230,190,0.5)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(xb0 - 3, by); c.lineTo(xt - 2, ty); c.stroke();
  }
}

/* ---------- El minijuego ---------- */
function CiruelasGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.meta = [7, 11, 13, 15][L];
  this.maxVidas = [5, 4, 3, 3][L];
  this.vGiro = [1.15, 1.7, 1.95, 2.25][L];     /* velocidad del péndulo */
  this.vSale = [560, 640, 740, 820][L];        /* velocidad del palo al estirarse */
  this.nAvispas = [1, 2, 2, 3][L];
  this.vAvispa = [0.5, 0.85, 1.05, 1.25][L];
  this.pochaT = [11, 9, 7.5, 6.5][L];          /* segundos que aguanta una ciruela madura antes de caerse */
  this.verdeQuita = L >= 1;                    /* a Ander no le quita corazón coger una verde */
  this.S = 0.8;
  this.piv = { x: 640, y: CIR_FY - charHeight(player.id, this.S) - 8 };
  this.reset();
}
miniDefine(CiruelasGame, {
  titulo: 'Las ciruelas de Bambina',
  intro: ['¡Vamos a ayudar a Bambina, la vecina de al lado, a coger las ciruelas de su árbol! Desde la escalera, el palo de coger ciruelas se mueve solo de un lado a otro.',
    'Pulsa cuando apunte a una ciruela morada y el palo se estirará para cogerla. ¡Las verdes todavía no, y cuidado con las avispas!'],
  falloT: '¡Se acabaron los corazones!', falloM: function () { return 'Cuidado con las avispas y con las ciruelas verdes.'; },
  finT: '¡Cesta llena!', finM: function (g) { return 'Bambina está muy contenta con sus ciruelas. Has cogido ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
CiruelasGame.frases = ['¡Esa está verde!', '¡Cuidado, una avispa!', '¡Gracias!'];
CiruelasGame.prototype.reset = function () {
  this.cosas = [];           /* ciruelas y huevos del árbol */
  this.cayendo = [];         /* ciruelas que se caen solas */
  this.suelo = [];           /* ciruelas caídas en la hierba */
  this.vuelan = [];          /* ciruelas que van hacia la cesta de Bambina */
  this.avispas = [];
  this.fase = Math.PI / 2 * 0.3; this.modo = 'gira'; this.len = 70; this.lleva = null;
  this.cesta = 0; this.huevos = 0; this.vidas = 0; this.msg = ''; this.msgT = 0;
  this.tNueva = 0; this.tHuevo = rand(4, 7); this.alza = 0; this.choque = 0;
  for (var i = 0; i < 9; i++) this.nuevaCiruela(i < 5);
  for (var a = 0; a < this.nAvispas; a++)
    this.avispas.push({ cx: rand(470, 810), cy: rand(170, 300), ax: rand(110, 200), ay: rand(40, 80), w1: rand(0.7, 1.1), w2: rand(1.2, 1.8), p: rand(0, 6), fuera: 0, x: 0, y: 0 });
};
/* Un sitio libre en la copa, al alcance del palo. */
CiruelasGame.prototype.sitioLibre = function () {
  for (var intento = 0; intento < 40; intento++) {
    var a = rand(-1.2, 1.2), d = rand(130, 300) * (1 - Math.abs(a) * 0.12);
    var x = CIR_REF.x + Math.sin(a) * d, y = CIR_REF.y - Math.cos(a) * d;
    if (y < 92) continue;
    var ok = true;
    for (var i = 0; i < this.cosas.length; i++) if (Math.abs(this.cosas[i].x - x) < 58 && Math.abs(this.cosas[i].y - y) < 58) { ok = false; break; }
    if (ok) return { x: x, y: y };
  }
  return null;
};
CiruelasGame.prototype.nuevaCiruela = function (madura) {
  var s = this.sitioLibre();
  if (!s) return;
  this.cosas.push({ tipo: 'ciruela', x: s.x, y: s.y, mad: madura ? 1 : rand(0.1, 0.6), vel: rand(0.07, 0.13),
    tMad: madura ? rand(0, this.pochaT * 0.4) : 0, crece: madura ? 1 : 0 });
};
CiruelasGame.prototype.gems = function () { return this.huevos; };
CiruelasGame.prototype.label = function () { return 'Ciruelas: ' + this.cesta + ' de ' + this.meta; };
CiruelasGame.prototype.frac = function () { return this.cesta / this.meta; };
CiruelasGame.prototype.lives = function () { return [this.maxVidas, this.vidas]; };
CiruelasGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.2; Voz.decir([m]); };
CiruelasGame.prototype.tap = function () {
  if (this.modo !== 'gira') return;
  this.modo = 'sale'; Sound.tone(520, 0.12, 'triangle', 0.08, 780);
};
CiruelasGame.prototype.angulo = function () { return 1.22 * Math.sin(this.fase); };
CiruelasGame.prototype.punta = function () {
  var a = this.angulo();
  return { x: this.piv.x + Math.sin(a) * this.len, y: this.piv.y - Math.cos(a) * this.len };
};
CiruelasGame.prototype.anim = function (dt) {
  this.msgT -= dt; this.alza = Math.max(0, this.alza - dt * 40);
  if (this.state === 'intro') this.fase += dt * this.vGiro * 0.6;
  var t = this.t;
  for (var a = 0; a < this.avispas.length; a++) {
    var w = this.avispas[a], v = this.vAvispa;
    if (w.fuera > 0) { w.fuera -= dt; w.y -= 160 * dt; w.x += 60 * dt; continue; }
    w.x = w.cx + w.ax * Math.sin(t * w.w1 * v + w.p);
    w.y = w.cy + w.ay * Math.sin(t * w.w2 * v + w.p * 1.7);
    w.dir = Math.cos(t * w.w1 * v + w.p) >= 0 ? 1 : -1;
  }
};
CiruelasGame.prototype.step = function (dt) {
  var i, o;
  /* el péndulo y el palo */
  if (this.modo === 'gira') this.fase += dt * this.vGiro;
  else if (this.modo === 'sale') {
    var pasos = 3;
    for (var p = 0; p < pasos && this.modo === 'sale'; p++) {
      this.len += this.vSale * dt / pasos;
      var pt = this.punta();
      for (var a = 0; a < this.avispas.length; a++) {
        var w = this.avispas[a];
        if (w.fuera <= 0 && Math.abs(w.x - pt.x) < 26 && Math.abs(w.y - pt.y) < 24) {
          this.vidas++; this.shake = 0.6; this.choque = 0.5; w.fuera = 3.2; Sound.hit();
          this.say('¡Cuidado, una avispa!'); this.modo = 'vuelve';
          if (this.vidas >= this.maxVidas) { this.lose(); return; }
          break;
        }
      }
      if (this.modo !== 'sale') break;
      for (i = 0; i < this.cosas.length; i++) {
        o = this.cosas[i];
        /* las maduras y los huevos se cogen con margen; las verdes solo si se apunta casi justo a ellas */
        var mg = (o.tipo === 'huevo' || o.mad >= 1) ? 28 : 13;
        if (o.crece < 0.8 || Math.abs(o.x - pt.x) > mg || Math.abs(o.y - pt.y) > mg) continue;
        if (o.tipo === 'ciruela' && o.mad < 1) {
          this.say('¡Esa está verde!'); Sound.tone(220, 0.2, 'square', 0.06, 160);
          this.modo = 'vuelve'; this.choque = 0.4;
          if (this.verdeQuita) { this.vidas++; this.shake = 0.3; if (this.vidas >= this.maxVidas) { this.lose(); return; } }
        } else {
          this.lleva = o; this.cosas.splice(i, 1); this.modo = 'vuelve'; Sound.tone(880, 0.08, 'triangle', 0.1);
        }
        break;
      }
      if (this.modo === 'sale' && this.len >= 330) this.modo = 'vuelve';
    }
  } else if (this.modo === 'vuelve') {
    this.len -= 900 * dt;
    if (this.len <= 70) {
      this.len = 70; this.modo = 'gira';
      if (this.lleva) {
        var pt2 = this.punta();
        if (this.lleva.tipo === 'huevo') { this.huevos++; Sound.gem(); Particles.burst(pt2.x, pt2.y, '#f4c430', 14); }
        else this.vuelan.push({ x0: pt2.x, y0: pt2.y, u: 0 });
        this.lleva = null;
      }
    }
  }
  /* las ciruelas maduran, y las muy maduras se caen */
  for (i = this.cosas.length - 1; i >= 0; i--) {
    o = this.cosas[i];
    o.crece = Math.min(1, o.crece + dt * 1.5);
    if (o.tipo === 'huevo') { o.vida -= dt; if (o.vida <= 0) this.cosas.splice(i, 1); continue; }
    if (o.mad < 1) { o.mad = Math.min(1, o.mad + o.vel * dt); continue; }
    o.tMad += dt;
    if (o.tMad > this.pochaT) { this.cosas.splice(i, 1); this.cayendo.push({ x: o.x, y: o.y, vy: 0, giro: 0 }); }
  }
  for (i = this.cayendo.length - 1; i >= 0; i--) {
    var cz = this.cayendo[i];
    cz.vy += 1400 * dt; cz.y += cz.vy * dt; cz.giro += dt * 6;
    var sueloY = 600 + (cz.x % 7) * 9;
    if (cz.y >= sueloY) { this.cayendo.splice(i, 1); this.suelo.push({ x: cz.x, y: sueloY }); if (this.suelo.length > 14) this.suelo.shift(); Sound.tone(150, 0.08, 'sine', 0.08); }
  }
  /* crecen ciruelas nuevas y, de vez en cuando, aparece un huevo de chocolate escondido */
  this.tNueva -= dt;
  var nCir = 0;
  for (i = 0; i < this.cosas.length; i++) if (this.cosas[i].tipo === 'ciruela') nCir++;
  if (nCir < 9 && this.tNueva <= 0) { this.nuevaCiruela(Math.random() < 0.3); this.tNueva = rand(1, 2); }
  this.tHuevo -= dt;
  if (this.tHuevo <= 0) {
    var s = this.sitioLibre();
    if (s) this.cosas.push({ tipo: 'huevo', x: s.x, y: s.y, vida: 6, crece: 0, col: randInt(0, 3) });
    this.tHuevo = rand(8, 12);
  }
  /* las ciruelas vuelan hasta la cesta de Bambina */
  for (i = this.vuelan.length - 1; i >= 0; i--) {
    var f = this.vuelan[i];
    f.u += dt * 1.6;
    if (f.u >= 1) {
      this.vuelan.splice(i, 1); this.cesta++; this.alza = 10; Sound.gem();
      if (this.cesta >= this.meta) { Voz.decir(['¡Gracias!']); this.win(); return; }
    }
  }
};
CiruelasGame.prototype.posCesta = function () { return { x: 861, y: 584 - this.alza * 0.8 }; };
CiruelasGame.prototype.world = function (c) {
  var t = this.t, i;
  c.drawImage(fondoBambina(), 0, 0);
  /* humo de la chimenea */
  for (var p = 0; p < 5; p++) {
    var f = (t * 0.18 + p / 5) % 1, hx = 265 + Math.sin(f * 5 + p) * 14 + f * 40, hy = 158 - f * 140;
    var hg = c.createRadialGradient(hx, hy, 2, hx, hy, 14 + f * 30);
    hg.addColorStop(0, 'rgba(240,240,245,' + (0.6 * (1 - f)) + ')'); hg.addColorStop(1, 'rgba(240,240,245,0)');
    c.fillStyle = hg; c.fillRect(hx - 50, hy - 50, 100, 100);
  }
  /* nubes */
  for (var n = 0; n < 3; n++) {
    var nx = ((t * 8 + n * 470) % 1600) - 160, ny = 60 + n * 38;
    c.fillStyle = 'rgba(255,255,255,0.85)';
    ellipse(c, nx, ny, 60, 20); c.fill(); ellipse(c, nx + 40, ny - 12, 40, 22); c.fill(); ellipse(c, nx - 36, ny - 6, 34, 16); c.fill();
  }
  drawCiruelo(c, t);
  /* ciruelas caídas en la hierba */
  for (i = 0; i < this.suelo.length; i++) { sombraBlanda(c, this.suelo[i].x, this.suelo[i].y + 8, 14, 4, 0); drawCiruela(c, this.suelo[i].x, this.suelo[i].y, 11, 1, t, true); }
  /* lo que hay en el árbol */
  for (i = 0; i < this.cosas.length; i++) {
    var o = this.cosas[i], k = o.crece;
    if (o.tipo === 'huevo') {
      var gl = c.createRadialGradient(o.x, o.y, 4, o.x, o.y, 46);
      gl.addColorStop(0, 'rgba(255,235,150,' + (0.55 + 0.25 * Math.sin(t * 6)) + ')'); gl.addColorStop(1, 'rgba(255,235,150,0)');
      c.fillStyle = gl; c.fillRect(o.x - 46, o.y - 46, 92, 92);
      drawGem(c, o.x, o.y, 22 * k, ['#e8452c', '#ff6fa8', '#ffd23f', '#5ef2d0'][o.col]);
      continue;
    }
    var temb = (o.mad >= 1 && o.tMad > this.pochaT - 2) ? Math.sin(t * 30) * 2 : 0;
    drawCiruela(c, o.x + temb, o.y + Math.sin(t * 1.5 + o.x) * 1.5, 19 * k, o.mad, t);
  }
  for (i = 0; i < this.cayendo.length; i++) drawCiruela(c, this.cayendo[i].x, this.cayendo[i].y, 19, 1, t);
  /* algunas hojas por delante de las ciruelas, para que parezcan dentro de la copa */
  c.fillStyle = 'rgba(63,138,44,0.92)';
  for (var h = 0; h < 14; h++) {
    var hx2 = 330 + semilla(h + 300) * 640, hy2 = 120 + semilla(h + 400) * 260;
    ellipse(c, hx2 + Math.sin(t + h) * 2, hy2, 16, 7, semilla(h) * 3); c.fill();
  }
  drawEscalera(c);
  /* el personaje subido a la escalera, sujetando el palo */
  drawCharacter(c, this.p.id, 640, CIR_FY, this.S, { t: t, pose: 'up', noProp: true });
  this.drawPalo(c);
  /* las avispas */
  for (var a = 0; a < this.avispas.length; a++) {
    var w = this.avispas[a];
    if (this.state === 'intro') { w.x = w.cx + w.ax * Math.sin(t * w.w1 * 0.5 + w.p); w.y = w.cy + w.ay * Math.sin(t * w.w2 * 0.5 + w.p); }
    if (w.y < -40) continue;
    c.strokeStyle = 'rgba(60,50,30,0.25)'; c.lineWidth = 1.5; c.setLineDash([3, 5]);
    c.beginPath(); c.moveTo(w.x - (w.dir || 1) * 26, w.y + 4); c.lineTo(w.x - (w.dir || 1) * 12, w.y + 2); c.stroke(); c.setLineDash([]);
    drawAvispa(c, w.x, w.y, 1.15, t, w.dir || 1);
  }
  /* Bambina con su cesta */
  drawBambina(c, 872, 664, 0.8, t, { alza: this.alza, ciruelas: this.cesta });
  for (i = 0; i < this.vuelan.length; i++) {
    var f = this.vuelan[i], pc = this.posCesta(), u = f.u;
    var fx = lerp(f.x0, pc.x, u), fy = lerp(f.y0, pc.y, u) - Math.sin(u * Math.PI) * 120;
    drawCiruela(c, fx, fy, 17 - u * 6, 1, t);
  }
  /* hierba en primer plano */
  for (var g = 0; g < 18; g++) {
    var gx = g * 74 + 10, gh = 26 + (g % 3) * 10;
    for (var b = 0; b < 4; b++) {
      c.fillStyle = b % 2 ? '#3f7f22' : '#5a9e33';
      c.beginPath(); c.moveTo(gx + b * 6, H + 2); c.lineTo(gx + b * 6 + (b - 1.5) * 4 + Math.sin(t * 2 + g) * 2, H - gh - (b % 2) * 8); c.lineTo(gx + b * 6 + 7, H + 2); c.closePath(); c.fill();
    }
  }
  if (this.msgT > 0) text(c, this.msg, 640, 120, 54, '#fff', { title: true, stroke: '#3a1e08', strokeW: 9 });
  var vg = c.createRadialGradient(640, 360, 360, 640, 380, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,20,0,0.3)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
};
/* El palo de coger ciruelas con su cestita de alambre en la punta. */
CiruelasGame.prototype.drawPalo = function (c) {
  var a = this.angulo(), pv = this.piv, pt = this.punta();
  /* guía: por dónde saldrá el palo (ayuda a apuntar) */
  if (this.modo === 'gira' && this.state === 'play') {
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 3; c.setLineDash([8, 10]);
    c.beginPath(); c.moveTo(pt.x, pt.y); c.lineTo(pv.x + Math.sin(a) * 330, pv.y - Math.cos(a) * 330); c.stroke(); c.setLineDash([]);
  }
  c.lineCap = 'round';
  c.strokeStyle = OUT; c.lineWidth = 10;
  c.beginPath(); c.moveTo(pv.x - Math.sin(a) * 40, pv.y + Math.cos(a) * 40); c.lineTo(pt.x, pt.y); c.stroke();
  c.strokeStyle = '#c99a5b'; c.lineWidth = 6; c.stroke();
  c.save(); c.translate(pt.x, pt.y); c.rotate(a);
  if (this.lleva) {
    if (this.lleva.tipo === 'huevo') drawGem(c, 0, -14, 18, ['#e8452c', '#ff6fa8', '#ffd23f', '#5ef2d0'][this.lleva.col]);
    else drawCiruela(c, 0, -12, 15, 1, this.t, true);
  }
  c.strokeStyle = '#7d8a96'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-18, -30); c.lineTo(-16, 0); c.quadraticCurveTo(0, 10, 16, 0); c.lineTo(18, -30); c.stroke();
  for (var d = -2; d <= 2; d++) { c.beginPath(); c.moveTo(d * 8, 4); c.lineTo(d * 9, -36); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-14, -6); c.quadraticCurveTo(0, 4, 14, -6); c.stroke();
  c.restore();
  if (this.choque > 0) { this.choque -= 1 / 60; c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.beginPath(); c.arc(pt.x, pt.y, 26 + (0.5 - this.choque) * 40, 0, Math.PI * 2); c.stroke(); }
};

(function () {
  MINIJUEGOS.ciruelas = CiruelasGame;
})();
