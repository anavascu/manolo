'use strict';
/* Dibujo del tablero con aspecto 3D: el tablero es un diorama visto en perspectiva (losas con volumen,
   palmeras, arbustos y rocas, pedestal con el huevo de oro), con paneles claros a los lados.
   Las casillas siguen teniendo sus coordenadas planas (CAMINO); P3 las pasa a la pantalla. */

var PHI = 52 * Math.PI / 180, CPH = Math.cos(PHI), SPH = Math.sin(PHI);
var CAM3 = { D: 1500, f: 1290, cx: 640, cy: 380 };
/* Punto del tablero (x, y planos) a una altura h, en la pantalla. k = escala a esa distancia. */
function P3(x, y, h) {
  var X = x - 640, Z = y - 360, d = CAM3.D - Z * CPH - (h || 0) * SPH;
  var k = CAM3.f / d;
  return { x: CAM3.cx + X * k, y: CAM3.cy + (Z * SPH - (h || 0) * CPH) * k, k: k };
}
function poly(c, pts) { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i].x, pts[i].y); c.closePath(); }
/* Borde del diorama (coordenadas planas) y zona de la pantalla entre los dos paneles. */
var WX0 = 290, WX1 = 990, WY0 = 4, WY1 = 716;
var VX0 = 276, VX1 = 1004;
var ALTO_LOSA = 13;

/* Panel claro y translúcido con sombra suave. */
function panelVidrio(c, x, y, w, h, r) {
  r = r || 22;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  var g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.86)'); g.addColorStop(1, 'rgba(236,246,236,0.78)');
  c.fillStyle = g; rr(c, x, y, w, h, r); c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 2; rr(c, x + 1, y + 1, w - 2, h - 2, r - 1); c.stroke();
}

/* Palmeras, arbustos y rocas, lejos del camino y del río. */
function boardDeco(g) {
  var props = [];
  for (var i = 0; i < 400 && props.length < 45; i++) {
    var x = rand(WX0 + 12, WX1 - 12), y = rand(WY0 + 12, WY1 - 12);
    if (nearPath(g.path, x, y, 62)) continue;
    var dRio = 1e9; for (var r = 0; r < RIO.length; r++) dRio = Math.min(dRio, Math.hypot(RIO[r][0] - x, RIO[r][1] - y));
    if (dRio < 36) continue;
    var borde = x < WX0 + 40 || y < WY0 + 80;
    var tipo = borde && y < WY1 - 120 && Math.random() < 0.7 ? 'palmera' : (Math.random() < 0.6 ? 'arbusto' : 'roca');
    props.push({ x: x, y: y, tipo: tipo, s: rand(0.8, 1.2), v: Math.random() });
  }
  /* fila de palmeras y arbustos al fondo, para cerrar el diorama */
  for (var e = WX0 + 20; e < WX1; e += 55) props.push({ x: e + rand(-10, 10), y: WY0 + rand(6, 20), tipo: Math.random() < 0.6 ? 'palmera' : 'arbusto', s: rand(0.9, 1.3), v: Math.random() });
  return { props: props };
}

/* Suelo plano (hierba, río y camino de losas) en un lienzo aparte. */
function sueloPlano(g) {
  var S = 2, w = (WX1 - WX0) * S, h = (WY1 - WY0) * S, cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  var c = cv.getContext('2d'); c.scale(S, S); c.translate(-WX0, -WY0);
  var gg = c.createRadialGradient(640, 330, 40, 640, 360, 560);
  gg.addColorStop(0, '#6fae3e'); gg.addColorStop(0.6, '#4b8a2c'); gg.addColorStop(1, '#2e6520');
  c.fillStyle = gg; c.fillRect(WX0, WY0, WX1 - WX0, WY1 - WY0);
  for (var i = 0; i < 260; i++) {
    var x = rand(WX0, WX1), y = rand(WY0, WY1), r = rand(8, 40);
    var rg = c.createRadialGradient(x, y, 0, x, y, r);
    var col = pick(['rgba(120,180,70,', 'rgba(40,90,30,', 'rgba(150,200,90,', 'rgba(30,70,25,']);
    rg.addColorStop(0, col + '0.35)'); rg.addColorStop(1, col + '0)');
    c.fillStyle = rg; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (var j = 0; j < 900; j++) {
    var bx = rand(WX0, WX1), by = rand(WY0, WY1);
    c.strokeStyle = pick(['#86c45a', '#5b9a35', '#3d7a27', '#9fd36b']); c.lineWidth = 1;
    c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + rand(-2, 2), by - rand(3, 7)); c.stroke();
  }
  c.lineCap = 'round'; c.lineJoin = 'round';
  function rio(ancho, color) { c.strokeStyle = color; c.lineWidth = ancho; c.beginPath(); c.moveTo(RIO[0][0], RIO[0][1]); for (var r = 1; r < RIO.length; r++) c.lineTo(RIO[r][0], RIO[r][1]); c.stroke(); }
  rio(46, '#7a6a48'); rio(38, '#1d6b96'); rio(26, '#2f8fc2'); rio(10, '#7fd3f5');
  var d = g.path.dense;
  function camino(ancho, color, dx, dy) { c.save(); c.translate(dx || 0, dy || 0); c.strokeStyle = color; c.lineWidth = ancho; strokeDense(c, d, 0, d.length); c.restore(); }
  camino(60, 'rgba(0,0,0,0.18)', 0, 6); camino(52, 'rgba(0,0,0,0.25)', 0, 3);
  camino(46, '#9c7a3c'); camino(40, '#d9b46a'); camino(30, '#e8c784'); camino(10, 'rgba(255,240,200,0.5)', -1, -2);
  c.strokeStyle = 'rgba(110,80,30,0.6)'; c.lineWidth = 2; c.lineCap = 'butt';
  var p = g.path;
  for (var s = 16; s < p.total - 30; s += 16) {
    var a = p.at(s), nx = -Math.sin(a.ang), ny = Math.cos(a.ang);
    c.beginPath(); c.moveTo(a.x - nx * 19, a.y - ny * 19); c.lineTo(a.x + nx * 19, a.y + ny * 19); c.stroke();
  }
  var og = c.createRadialGradient(640, 360, 60, 640, 360, 130);
  og.addColorStop(0, 'rgba(0,0,0,0.35)'); og.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = og; c.fillRect(500, 220, 280, 280);
  return cv;
}
/* El diorama: un bloque de tierra con grosor y el suelo encima, en perspectiva (por franjas finas). */
function drawDiorama(c, g) {
  var A = P3(WX0, WY1, 0), B = P3(WX1, WY1, 0), A2 = P3(WX0, WY1, -46), B2 = P3(WX1, WY1, -46);
  var T = P3(WX0, WY0, 0), T2 = P3(WX0, WY0, -46), R = P3(WX1, WY0, 0), R2 = P3(WX1, WY0, -46);
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 40; c.shadowOffsetY = 20;
  var gf = c.createLinearGradient(0, A.y, 0, A2.y);
  gf.addColorStop(0, '#6b4a2a'); gf.addColorStop(0.15, '#8a6238'); gf.addColorStop(1, '#4a3019');
  c.fillStyle = gf; poly(c, [A, B, B2, A2]); c.fill();
  c.restore();
  c.fillStyle = '#5a3d22'; poly(c, [T, A, A2, T2]); c.fill();
  poly(c, [R, B, B2, R2]); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 2;
  for (var i = 1; i < 4; i++) {
    var hh = -i * 11, a = P3(WX0, WY1, hh), b = P3(WX1, WY1, hh);
    c.beginPath(); c.moveTo(a.x, a.y);
    for (var u = 0; u <= 1; u += 0.05) c.lineTo(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + Math.sin(u * 40 + i) * 2);
    c.stroke();
  }
  c.strokeStyle = '#7cc04a'; c.lineWidth = 6; c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
  var src = sueloPlano(g), S = 2, paso = 2;
  for (var y = WY0; y < WY1; y += paso) {
    var p0 = P3(WX0, y, 0), p1 = P3(WX1, y, 0), p2 = P3(WX0, y + paso, 0);
    c.drawImage(src, 0, (y - WY0) * S, (WX1 - WX0) * S, paso * S, p0.x, p0.y, p1.x - p0.x, p2.y - p0.y + 0.6);
  }
}
/* Losa con volumen: lados oscurecidos, cara de arriba con brillo, icono o número encima. */
function drawLosa(c, tipo, x, y, n, ang) {
  var tp = TIPOS[tipo], s = 27, h = ALTO_LOSA;
  var cs = [[-s, -s], [s, -s], [s, s], [-s, s]], bot = [], top = [];
  for (var i = 0; i < 4; i++) {
    var rx = cs[i][0] * Math.cos(ang) - cs[i][1] * Math.sin(ang), ry = cs[i][0] * Math.sin(ang) + cs[i][1] * Math.cos(ang);
    bot.push(P3(x + rx, y + ry, 0)); top.push(P3(x + rx, y + ry, h));
  }
  var sc = P3(x + 6, y + 8, 0);
  var sg = c.createRadialGradient(sc.x, sc.y, 5, sc.x, sc.y, 46 * sc.k);
  sg.addColorStop(0, 'rgba(0,0,0,0.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; ellipse(c, sc.x, sc.y, 46 * sc.k, 46 * sc.k * SPH); c.fill();
  for (var j = 0; j < 4; j++) {
    var q = (j + 1) % 4;
    c.fillStyle = shade(tp.color, top[q].x - top[j].x > 0 ? -0.35 : -0.5);
    poly(c, [bot[j], bot[q], top[q], top[j]]); c.fill();
  }
  var gt = c.createLinearGradient(Math.min(top[0].x, top[3].x), Math.min(top[0].y, top[1].y), Math.max(top[1].x, top[2].x), Math.max(top[2].y, top[3].y));
  gt.addColorStop(0, shade(tp.color, 0.35)); gt.addColorStop(0.5, tp.color); gt.addColorStop(1, shade(tp.color, -0.15));
  c.fillStyle = gt; poly(c, top); c.fill();
  c.strokeStyle = shade(tp.color, 0.55); c.lineWidth = 1.5; poly(c, top); c.stroke();
  var ct = P3(x, y, h);
  if (tp.normal) {
    /* casilla normal: solo un número grande, como pintado sobre la losa */
    c.save(); c.translate(ct.x, ct.y); c.scale(ct.k, ct.k * (0.55 + 0.45 * SPH));
    text(c, String(n), 0, 1, 28, '#7a4f12', { title: true, stroke: 'rgba(255,248,225,0.8)', strokeW: 4 });
    c.restore();
    return;
  }
  c.save(); c.translate(ct.x, ct.y); c.scale(ct.k, ct.k * (0.55 + 0.45 * SPH));
  c.shadowColor = 'rgba(0,0,0,0.35)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
  drawTipoIcon(c, tipo, 0, 0, 14);
  c.restore();
  var nb = P3(x + 22, y - 22, h + 16);
  c.fillStyle = 'rgba(20,20,30,0.75)'; ellipse(c, nb.x, nb.y, 11 * nb.k, 11 * nb.k); c.fill();
  text(c, String(n), nb.x, nb.y, 13 * nb.k, '#fff', { bold: true });
}
function drawPalmera3D(c, p, t) {
  var b = P3(p.x, p.y, 0), k = b.k * p.s, sw = Math.sin(t * 0.8 + p.v * 6) * 0.04;
  var sg = c.createRadialGradient(b.x + 10 * k, b.y + 4 * k, 2, b.x + 10 * k, b.y + 4 * k, 40 * k);
  sg.addColorStop(0, 'rgba(0,0,0,0.4)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = sg; ellipse(c, b.x + 10 * k, b.y + 4 * k, 44 * k, 16 * k); c.fill();
  c.save(); c.translate(b.x, b.y); c.scale(k, k); c.rotate(sw);
  var tg = c.createLinearGradient(-8, 0, 8, 0); tg.addColorStop(0, '#5a3c22'); tg.addColorStop(0.5, '#a07a4a'); tg.addColorStop(1, '#4a3019');
  c.fillStyle = tg; c.beginPath(); c.moveTo(-7, 0); c.quadraticCurveTo(-2, -60, 6, -118); c.lineTo(12, -116); c.quadraticCurveTo(6, -60, 7, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,35,15,0.5)'; c.lineWidth = 1.5;
  for (var r = 10; r < 115; r += 10) { c.beginPath(); c.moveTo(-6 + r * 0.06, -r); c.lineTo(7 + r * 0.04, -r - 2); c.stroke(); }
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
function drawArbusto3D(c, p) {
  var b = P3(p.x, p.y, 0), k = b.k * p.s;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(c, b.x + 6 * k, b.y + 3 * k, 30 * k, 10 * k); c.fill();
  var bolas = [[-14, -12, 16], [12, -14, 17], [0, -24, 18], [-4, -8, 14], [14, -6, 12]];
  for (var i = 0; i < bolas.length; i++) {
    var x = b.x + bolas[i][0] * k, y = b.y + bolas[i][1] * k, r = bolas[i][2] * k;
    var g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r);
    g.addColorStop(0, '#9fe06a'); g.addColorStop(0.6, '#4f9a33'); g.addColorStop(1, '#2a5e1e');
    c.fillStyle = g; ellipse(c, x, y, r, r); c.fill();
  }
  if (p.v > 0.6) { c.fillStyle = '#ff6f91'; ellipse(c, b.x - 4 * k, b.y - 26 * k, 3.5 * k, 3.5 * k); c.fill(); ellipse(c, b.x + 10 * k, b.y - 16 * k, 3.5 * k, 3.5 * k); c.fill(); }
}
function drawRoca3D(c, p) {
  var b = P3(p.x, p.y, 0), k = b.k * p.s * 0.8;
  c.fillStyle = 'rgba(0,0,0,0.3)'; ellipse(c, b.x + 5 * k, b.y + 2 * k, 24 * k, 8 * k); c.fill();
  var g = c.createRadialGradient(b.x - 8 * k, b.y - 18 * k, 2, b.x, b.y - 8 * k, 26 * k);
  g.addColorStop(0, '#d8d4c8'); g.addColorStop(0.5, '#9a958a'); g.addColorStop(1, '#5e5a52');
  c.fillStyle = g; c.beginPath(); c.moveTo(b.x - 22 * k, b.y); c.quadraticCurveTo(b.x - 20 * k, b.y - 26 * k, b.x, b.y - 24 * k);
  c.quadraticCurveTo(b.x + 22 * k, b.y - 22 * k, b.x + 22 * k, b.y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(110,170,70,0.7)'; ellipse(c, b.x - 4 * k, b.y - 22 * k, 10 * k, 4 * k); c.fill();
}
/* Pedestal de piedra del centro (sin el huevo, que se mueve y se dibuja cada vez). */
function drawPedestal(c) {
  var b = P3(BOARD_C.x, BOARD_C.y, 0), top = P3(BOARD_C.x, BOARD_C.y, 26), r = 78;
  c.fillStyle = 'rgba(0,0,0,0.35)'; ellipse(c, b.x + 8, b.y + 8, r * b.k + 10, (r * b.k + 10) * SPH); c.fill();
  var sg = c.createLinearGradient(b.x - r * b.k, 0, b.x + r * b.k, 0);
  sg.addColorStop(0, '#6d6a62'); sg.addColorStop(0.35, '#b9b4a6'); sg.addColorStop(1, '#4e4b45');
  c.fillStyle = sg; c.beginPath(); c.ellipse(b.x, b.y, r * b.k, r * b.k * SPH, 0, 0, Math.PI);
  c.lineTo(top.x - r * top.k, top.y); c.ellipse(top.x, top.y, r * top.k, r * top.k * SPH, 0, Math.PI, 0, true); c.closePath(); c.fill();
  var tg = c.createRadialGradient(top.x - 20, top.y - 10, 5, top.x, top.y, r * top.k);
  tg.addColorStop(0, '#e9e4d4'); tg.addColorStop(1, '#a59f8e');
  c.fillStyle = tg; ellipse(c, top.x, top.y, r * top.k, r * top.k * SPH); c.fill();
  c.strokeStyle = 'rgba(230,180,60,0.9)'; c.lineWidth = 3; ellipse(c, top.x, top.y, r * top.k * 0.8, r * top.k * 0.8 * SPH); c.stroke();
  c.save(); c.translate(top.x, top.y); c.scale(1, SPH);
  text(c, 'CENTRO', 0, r * top.k * 0.9 + 2, 15, '#5a4a2a', { bold: true });
  c.restore();
}
/* Huevo de oro flotando sobre el pedestal, con resplandor. */
function drawHuevoCentro(c, t) {
  var top = P3(BOARD_C.x, BOARD_C.y, 26), flo = 62 + Math.sin(t * 2) * 7, gp = P3(BOARD_C.x, BOARD_C.y, 26 + flo);
  var gl = c.createRadialGradient(gp.x, gp.y, 5, gp.x, gp.y, 140);
  gl.addColorStop(0, 'rgba(255,230,140,0.7)'); gl.addColorStop(0.4, 'rgba(255,200,80,0.22)'); gl.addColorStop(1, 'rgba(255,200,80,0)');
  c.fillStyle = gl; c.fillRect(gp.x - 140, gp.y - 140, 280, 280);
  c.fillStyle = 'rgba(80,50,0,0.3)'; ellipse(c, top.x, top.y, 24 - Math.sin(t * 2) * 2, 9); c.fill();
  drawHuevoOro(c, gp.x, gp.y, 34, t);
}
/* Dado visto casi desde arriba: la cara de arriba (la que ha salido) se ve grande y clara,
   y debajo asoma un poco la cara de delante para dar volumen. */
function drawDado3D(c, x, y, s, face, rot) {
  var L = s * 1.6, h = L / 2, fr = s * 0.34, r = L * 0.18;
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.fillStyle = 'rgba(0,0,0,0.28)'; ellipse(c, 0, h + fr + 6, h * 1.05, s * 0.18); c.fill();
  /* cara de delante */
  var gf = c.createLinearGradient(0, -h, 0, h + fr);
  gf.addColorStop(0, '#d8d1c3'); gf.addColorStop(1, '#b9b0a0');
  c.fillStyle = gf; rr(c, -h, -h + fr, L, L, r); c.fill();
  /* cara de arriba */
  var gt = c.createLinearGradient(-h, -h, h, h);
  gt.addColorStop(0, '#ffffff'); gt.addColorStop(1, '#ece6da');
  c.fillStyle = gt; rr(c, -h, -h, L, L, r); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 2; rr(c, -h, -h, L, L, r); c.stroke();
  var P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
    5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[face] || [[0, 0]];
  var d = L * 0.27, pr = L * (face === 1 ? 0.13 : 0.095);
  for (var i = 0; i < P.length; i++) {
    var px = P[i][0] * d, py = P[i][1] * d;
    var pg = c.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
    pg.addColorStop(0, face === 1 ? '#ff6b6b' : '#4a4a5e'); pg.addColorStop(1, face === 1 ? '#c1121f' : '#16161f');
    c.fillStyle = pg; ellipse(c, px, py, pr, pr); c.fill();
  }
  c.restore();
}

/* ---------- La escena del tablero ---------- */
BoardScene.prototype.staticLayer = function () {
  var k = Math.min(2, Math.max(1, view.dpr * view.scale));
  if (!this.cache || Math.abs(this.cacheK - k) > 0.01) {
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    var cc = cv.getContext('2d');
    cc.scale(k, k);
    drawStaticBoard(cc, this.g, this.t);
    this.cache = cv; this.cacheK = k;
  }
  return this.cache;
};
function drawStaticBoard(c, g, t) {
  if (!g.deco || !g.deco.props) g.deco = boardDeco(g);
  drawPaisaje(c);
  drawDiorama(c, g);
  var lg = c.createLinearGradient(900, 150, 500, 700);
  lg.addColorStop(0, 'rgba(255,230,160,0.2)'); lg.addColorStop(1, 'rgba(0,30,10,0.16)');
  c.fillStyle = lg; c.fillRect(0, 0, W, H);
  /* salida */
  var sal = g.path.pts[0], sp = P3(sal.x, sal.y, 0), sp2 = P3(sal.x, sal.y, 10);
  c.fillStyle = '#4a2c12'; ellipse(c, sp.x, sp.y, 36 * sp.k, 36 * sp.k * SPH); c.fill();
  c.fillRect(sp.x - 36 * sp.k, sp2.y, 72 * sp.k, sp.y - sp2.y);
  var sgr = c.createLinearGradient(sp2.x - 30, sp2.y - 20, sp2.x + 30, sp2.y + 20); sgr.addColorStop(0, '#c98a4a'); sgr.addColorStop(1, '#7a4a1e');
  c.fillStyle = sgr; ellipse(c, sp2.x, sp2.y, 36 * sp2.k, 36 * sp2.k * SPH); c.fill();
  c.save(); c.translate(sp2.x, sp2.y); c.scale(1, SPH); text(c, 'SALIDA', 0, 0, 14 * sp2.k, '#fff3d0', { bold: true }); c.restore();
  /* losas, plantas, rocas y pedestal, de lejos a cerca */
  var objs = [], props = g.deco.props, n, i;
  for (n = 1; n <= NUM_CASILLAS; n++) objs.push({ z: g.path.pts[n].y - 30, n: n });
  for (i = 0; i < props.length; i++) objs.push({ z: props[i].y, p: props[i] });
  objs.push({ z: BOARD_C.y - 40, ped: true });
  objs.sort(function (a, b) { return a.z - b.z; });
  for (i = 0; i < objs.length; i++) {
    var o = objs[i];
    if (o.n) { var pp = g.path.pts[o.n]; drawLosa(c, g.tipos[o.n], pp.x, pp.y, o.n, pp.ang); }
    else if (o.ped) drawPedestal(c);
    else if (o.p.tipo === 'palmera') drawPalmera3D(c, o.p, 0);
    else if (o.p.tipo === 'arbusto') drawArbusto3D(c, o.p);
    else drawRoca3D(c, o.p);
  }
  /* hojas desenfocadas del primer plano y viñeta */
  c.save(); c.globalAlpha = 0.9;
  var hs = [[-20, 720, -0.6, 200], [40, 740, -1.0, 170], [1300, 720, -2.5, 210], [1250, 745, -2.1, 170]];
  for (var h = 0; h < hs.length; h++) drawLeaf(c, hs[h][0], hs[h][1], hs[h][3], hs[h][2], h % 2 ? '#1f4d18' : '#2b6a22');
  c.restore();
  var vg = c.createRadialGradient(640, 380, 300, 640, 380, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,10,0,0.45)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
  /* paneles de los lados */
  panelVidrio(c, 16, 16, 262, H - 32);
  panelVidrio(c, 1002, 16, 262, H - 32);
}
/* Cámara: qué parte de la zona central se ve (se acerca al jugador que se mueve). */
BoardScene.prototype.camara = function () {
  var z = this.zoom, vw = VX1 - VX0, hw = vw / (2 * z), hh = H / (2 * z);
  var cx = clamp(this.camX, VX0 + hw, VX1 - hw), cy = clamp(this.camY, hh, H - hh);
  return { z: z, cx: cx, cy: cy };
};
BoardScene.prototype.aPantallaX = function (x) { var k = this.camara(); return (x - k.cx) * k.z + (VX0 + VX1) / 2; };
BoardScene.prototype.aPantallaY = function (y) { var k = this.camara(); return (y - k.cy) * k.z + H / 2; };
BoardScene.prototype.draw = function (c) {
  var img = this.staticLayer(), k = this.camara();
  var iw = img.width / W;
  if (k.z > 1.001) {
    /* con la cámara cerca, el centro se copia ampliado una sola vez; los lados, tal cual */
    c.drawImage(img, 0, 0, VX0 * iw, img.height, 0, 0, VX0, H);
    c.drawImage(img, VX1 * iw, 0, (W - VX1) * iw, img.height, VX1, 0, W - VX1, H);
  } else c.drawImage(img, 0, 0, W, H);
  c.save();
  c.beginPath(); c.rect(VX0, 0, VX1 - VX0, H); c.clip();
  c.translate((VX0 + VX1) / 2, H / 2); c.scale(k.z, k.z); c.translate(-k.cx, -k.cy);
  if (k.z > 1.001) c.drawImage(img, 0, 0, W, H);
  this.vida.drawFondo(c, this.t);
  this.drawOrb(c, false);
  this.drawTokens(c);
  this.vida.drawFrente(c, this.t);
  c.restore();
  this.vida.drawLuz(c);
  this.drawLeft(c);
  this.drawRight(c);
  if (this.orb > 0.03) {
    /* al cerrarse se desvanece, para no verse doble mientras la cámara se acerca */
    c.save(); c.globalAlpha = Math.min(1, this.orb * 2.5); this.drawOrb(c, true); c.restore();
  }
};
/* Posición de una ficha en la pantalla (pies), con su escala k y lo que se eleva al saltar. */
BoardScene.prototype.tokenPos = function (i) {
  var players = this.g.players, p = players[i], pts = this.g.path.pts, a = pts[p.pos];
  var x = a.x, y = a.y, lift = 0, base = a.centro ? 26 : ALTO_LOSA;
  if (i === this.g.turn && (this.state === 'moviendo' || this.state === 'retrocediendo' || this.state === 'adelantando') && this.hop > 0) {
    var dir = this.state === 'retrocediendo' ? -1 : 1, b = pts[clamp(p.pos + dir, 0, pts.length - 1)];
    x = lerp(a.x, b.x, this.hop); y = lerp(a.y, b.y, this.hop); lift = Math.sin(this.hop * Math.PI) * 34;
    base = lerp(base, b.centro ? 26 : ALTO_LOSA, this.hop);
  } else {
    var same = [];
    for (var j = 0; j < players.length; j++) if (players[j].pos === p.pos) same.push(j);
    if (same.length > 1) {
      var offs = [[-17, -8], [17, -8], [0, 12], [-30, 14], [30, 14]], k = same.indexOf(i);
      x += offs[k][0]; y += offs[k][1];
    }
  }
  if (p.pos === 0 && !lift) base = 10;
  var s = P3(x, y, base), su = P3(x, y, base + lift);
  return { x: s.x, y: s.y, lift: s.y - su.y, k: s.k, bz: y };
};
BoardScene.prototype.drawTokens = function (c) {
  var list = [];
  for (var i = 0; i < this.g.players.length; i++) { var tp = this.tokenPos(i); tp.i = i; list.push(tp); }
  list.sort(function (a, b) { return a.bz - b.bz; });
  for (var n = 0; n < list.length; n++) {
    var L = list[n], p = this.g.players[L.i], cur = L.i === this.g.turn, k = L.k;
    var sg = c.createRadialGradient(L.x, L.y, 2, L.x, L.y, 30 * k);
    sg.addColorStop(0, 'rgba(0,0,0,0.5)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg; ellipse(c, L.x, L.y, 30 * k * (1 - Math.min(0.5, L.lift / 120)), 11 * k); c.fill();
    if (cur) {
      c.strokeStyle = 'rgba(255,240,150,' + (0.6 + 0.3 * Math.sin(this.t * 4)) + ')'; c.lineWidth = 4;
      ellipse(c, L.x, L.y, 34 * k, 13 * k); c.stroke();
      var lg = c.createLinearGradient(0, L.y - 160 * k, 0, L.y);
      lg.addColorStop(0, 'rgba(255,245,190,0)'); lg.addColorStop(1, 'rgba(255,245,190,0.35)');
      c.fillStyle = lg; c.beginPath(); c.moveTo(L.x - 34 * k, L.y); c.lineTo(L.x - 18 * k, L.y - 160 * k); c.lineTo(L.x + 18 * k, L.y - 160 * k); c.lineTo(L.x + 34 * k, L.y); c.fill();
    }
    var bob = cur && this.state === 'espera' ? Math.abs(Math.sin(this.t * 4)) * 6 : 0;
    var vuela = cur && this.state === 'adelantando' && this.vuelo, alto = vuela ? 40 : 0;
    if (vuela) drawManolo(c, L.x + 6, L.y - 90 * k - L.lift - alto, 0.42, this.t, { flap: true, facing: 1 });
    drawCharacter(c, p.id, L.x, L.y - L.lift - bob - alto, 0.55 * k, { t: this.t + L.i, pose: L.lift > 0 || vuela ? 'jump' : (cur && this.state === 'espera' ? 'wave' : 'idle'), noProp: true, noShadow: true });
    if (p.skip) drawVine(c, L.x, L.y - 8 * k, 14, '#5fc13a');
  }
};
/* Jugadores a la izquierda: tarjeta de color para quien tiene el turno. */
/* Los paneles de los lados casi no cambian: se dibujan en un lienzo aparte y solo se rehacen
   cuando cambia algo (turno, casillas, huevos…). Así el tablero va más fluido. */
function panelCache(obj, nombre, clave, x, y, w, h, dibuja, c) {
  /* mientras se cargan las letras del juego no se guarda (se quedaría con otra letra) */
  if (document.fonts && document.fonts.status !== 'loaded') { dibuja(c); return; }
  var R = resVolumen(), p = obj[nombre];
  if (!p || p.clave !== clave || p.R !== R) {
    var cv = (p && p.cv) || document.createElement('canvas');
    cv.width = Math.ceil(w * R); cv.height = Math.ceil(h * R);
    var k = cv.getContext('2d');
    k.setTransform(R, 0, 0, R, -x * R, -y * R);
    dibuja(k);
    p = obj[nombre] = { cv: cv, clave: clave, R: R };
  }
  c.drawImage(p.cv, 0, 0, p.cv.width, p.cv.height, x, y, w, h);
}
BoardScene.prototype.drawLeft = function (c) {
  var self = this, ps = this.g.players, clave = this.g.turn + '|';
  for (var q = 0; q < ps.length; q++) clave += ps[q].pos + ',' + ps[q].gems + ',' + (ps[q].skip ? 1 : 0) + ';';
  panelCache(this, '_izq', clave, 16, 16, 262, H - 32, function (k) { self.drawLeftReal(k); }, c);
};
BoardScene.prototype.drawLeftReal = function (c) {
  var ps = this.g.players;
  text(c, 'MANOLO\'S', 147, 54, 32, '#2d6a2a', { title: true });
  text(c, 'ADVENTURE', 147, 88, 32, '#2d6a2a', { title: true });
  text(c, '¿Quién llegará al centro?', 147, 122, 17, '#5a6a55');
  var n = ps.length, top = 148, gap = 10, h = Math.min(170, (H - 40 - top - gap * (n - 1)) / n);
  for (var i = 0; i < n; i++) {
    var p = ps[i], ch = CHARS[p.id], y = top + i * (h + gap), cur = i === this.g.turn, col = ch.color || '#d9822b';
    if (cur) {
      c.save(); c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
      var ag = c.createLinearGradient(30, y, 266, y);
      ag.addColorStop(0, col); ag.addColorStop(1, shade(col, 0.3));
      c.fillStyle = ag; rr(c, 30, y, 234, h, 18); c.fill(); c.restore();
    } else { c.fillStyle = 'rgba(255,255,255,0.7)'; rr(c, 30, y, 234, h, 18); c.fill(); }
    var big = h > 120, pr = big ? 38 : Math.min(30, h * 0.34);
    drawPortrait(c, p.id, 34 + pr + 8, y + (big ? 52 : h / 2), pr, this.t);
    var tx = 34 + pr * 2 + 20, txtCol = cur ? '#fff' : '#2d3a2a', sub = cur ? 'rgba(255,255,255,0.92)' : '#5a6a55';
    text(c, p.name, tx, y + (big ? 34 : 22), fitSize(c, p.name, 262 - tx, big ? 28 : 24), txtCol, { align: 'left', bold: true });
    var where = p.pos === 0 ? 'En la salida' : (p.pos > NUM_CASILLAS ? '¡En el centro!' : 'Casilla ' + p.pos + ' de ' + NUM_CASILLAS);
    text(c, p.skip ? 'Pierde turno' : where, tx, y + (big ? 66 : 48), big ? 17 : 15, p.skip ? (cur ? '#fff' : '#b5341a') : sub, { align: 'left', bold: !!p.skip });
    var ey = big ? y + h - 28 : y + h - 20, ex = big ? 62 : tx + 8;
    drawGem(c, ex, ey, big ? 12 : 10, '#2ee6c9');
    text(c, String(p.gems), ex + 18, ey + 1, big ? 24 : 20, txtCol, { align: 'left', bold: true });
    if (cur) {
      c.fillStyle = 'rgba(255,255,255,0.95)'; rr(c, 176, ey - 14, 80, 28, 14); c.fill();
      text(c, '¡TURNO!', 216, ey, 15, shade(col, -0.35), { bold: true });
    }
  }
};
BoardScene.prototype.drawLeftCompact = BoardScene.prototype.drawLeft;
/* A la derecha: de quién es el turno, el dado y lo que va pasando. */
BoardScene.prototype.drawRight = function (c) {
  var t = this.t, p = this.cur(), col = CHARS[p.id].color || '#d9822b';
  text(c, 'Turno de', 1133, 50, 22, '#5a6a55');
  text(c, p.name, 1133, 86, fitSize(c, p.name, 230, 38, true), shade(col, -0.2), { title: true });
  var shake = this.state === 'tirando' ? Math.sin(t * 40) * 6 : 0;
  var salto = this.state === 'tirando' ? Math.abs(Math.sin(this.st * 9)) * 18 : 0;
  drawDado3D(c, 1133 + shake, 178 - salto, 60, this.dieFace, this.dieRot);
  if (this.state === 'espera') drawBtn(c, this.btn, true, t);
  else textBlock(c, this.info, 1133, 300, 228, 22, '#2d3a2a', { maxLines: 4 });
  /* qué hay en el tablero (no cambia: se dibuja una vez) */
  panelCache(BoardScene, '_leyenda', 'x', 1018, 388, 230, 304, drawLeyendaTablero, c);
};
function drawLeyendaTablero(c) {
  c.fillStyle = 'rgba(255,255,255,0.6)'; rr(c, 1022, 392, 222, 296, 16); c.fill();
  text(c, 'En cada casilla', 1133, 416, 18, '#2d6a2a', { bold: true });
  text(c, 'te toca una prueba:', 1133, 438, 18, '#2d6a2a', { bold: true });
  text(c, PRUEBAS.length + ' juegos y ' + ENIGMAS.length + ' enigmas', 1133, 464, 16, '#5a6a55');
  var tr = ['arenas', 'monos', 'lianas', 'sorpresa'];
  text(c, 'Cuidado con:', 1133, 500, 18, '#9b2c14', { bold: true });
  for (var j = 0; j < tr.length; j++) {
    var yy = 534 + j * 38;
    drawTile(c, tr[j], 1052, yy, 30, 0);
    text(c, TIPOS[tr[j]].corto, 1076, yy, 16, '#2d3a2a', { align: 'left' });
  }
};
