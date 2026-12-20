'use strict';
/* Minijuegos de conducir, vistos desde detrás y en 3D (carretera en perspectiva):
   - Buggy teledirigido: por el jardín, con rampas, saltos y obstáculos.
   - Gran Premio de motos: carrera en un circuito contra otros pilotos.
   El vehículo avanza solo: se conduce con las flechas izquierda y derecha
   (o manteniendo el dedo en la mitad izquierda o derecha de la pantalla). */

/* =====================================================================
   Motor de carretera en perspectiva (pseudo 3D)
   ===================================================================== */
var SEG = 200;              /* largo de cada tramo */
var ANCHO = 1000;           /* medio ancho de la carretera */
var CAM_H = 1000;           /* altura de la cámara */
var CAM_D = 0.84;           /* profundidad de la cámara (campo de visión) */
var HORIZONTE = 300;        /* altura de la línea del horizonte en pantalla */
var VISTA = 120;            /* tramos que se dibujan */

function Pista() { this.segs = []; }
Pista.prototype.tramo = function (curva, y) {
  var n = this.segs.length, yAnt = n ? this.segs[n - 1].p2.y : 0;
  this.segs.push({ i: n, curva: curva, p1: { y: yAnt, z: n * SEG }, p2: { y: y === undefined ? yAnt : y, z: (n + 1) * SEG },
    cosas: [], franja: Math.floor(n / 3) % 2 });
};
/* Añade tramos: entrada, mantenida y salida de una curva (y una cuesta opcional). */
Pista.prototype.trozo = function (entra, dura, sale, curva, alto) {
  var y0 = this.segs.length ? this.segs[this.segs.length - 1].p2.y : 0, tot = entra + dura + sale, i, k = 0;
  alto = alto || 0;
  function y(k) { return y0 + alto * (0.5 - 0.5 * Math.cos(Math.PI * k / tot)); }
  for (i = 0; i < entra; i++) this.tramo(curva * (i / entra) * (i / entra), y(++k));
  for (i = 0; i < dura; i++) this.tramo(curva, y(++k));
  for (i = 0; i < sale; i++) this.tramo(curva * (1 - i / sale) * (1 - i / sale), y(++k));
};
Pista.prototype.largo = function () { return this.segs.length * SEG; };
Pista.prototype.en = function (z) { var n = this.segs.length; return this.segs[((Math.floor(z / SEG) % n) + n) % n]; };
Pista.prototype.poner = function (n, x, tipo, extra) {
  var s = this.segs[n];
  if (!s) return null;
  var o = { x: x, tipo: tipo, z: n * SEG + SEG / 2 };
  if (extra) for (var k in extra) o[k] = extra[k];
  s.cosas.push(o);
  return o;
};
function proyectar(p, camX, camY, camZ, ancho) {
  var cz = p.z - camZ;
  if (cz < 1) cz = 1;
  var esc = CAM_D / cz;
  p.sx = W / 2 + esc * (p.wx - camX) * W / 2;
  p.sy = HORIZONTE - esc * (p.y - camY) * W / 2;
  p.sw = esc * ancho * W / 2;
  p.esc = esc; p.cz = cz;
}
/* Dibuja la carretera y devuelve la lista de cosas visibles (de lejos a cerca) con su posición en pantalla.
   pinta(c, seg, p1, p2, n) dibuja un tramo; camX en unidades de mundo. */
Pista.prototype.dibujar = function (c, pos, camX, alturaCam, pinta) {
  var n = this.segs.length, Lp = this.largo();
  pos = ((pos % Lp) + Lp) % Lp;
  var base = this.en(pos), frac = (pos % SEG) / SEG;
  var baseY = base.p1.y + (base.p2.y - base.p1.y) * frac, camY = baseY + alturaCam;
  var dx = -(base.curva * frac), x = 0, maxy = H, visibles = [], A = this.ancho || ANCHO;
  for (var k = 0; k < VISTA; k++) {
    var s = this.segs[(base.i + k) % n], vuelta = s.i < base.i ? Lp : 0;
    var p1 = { y: s.p1.y, z: s.p1.z + vuelta, wx: -x }, p2 = { y: s.p2.y, z: s.p2.z + vuelta, wx: -x - dx };
    proyectar(p1, camX, camY, pos, A); proyectar(p2, camX, camY, pos, A);
    x += dx; dx += s.curva;
    s.v1 = p1; s.v2 = p2; s.clip = maxy;
    if (p1.cz <= CAM_D || p2.sy >= p1.sy || p2.sy >= maxy) { s.oculto = true; continue; }
    s.oculto = false;
    pinta(c, s, p1, p2, k);
    maxy = p2.sy;
    visibles.push(s);
  }
  /* las cosas, de lejos a cerca */
  var lista = [];
  for (var j = visibles.length - 1; j >= 0; j--) {
    var sg = visibles[j];
    for (var q = 0; q < sg.cosas.length; q++) {
      var o = sg.cosas[q];
      lista.push({ o: o, x: sg.v1.sx + sg.v1.sw * o.x, y: sg.v1.sy, esc: sg.v1.esc * W / 2, clip: sg.clip });
    }
  }
  return lista;
};
function pintarTramo(c, p1, p2, colSuelo, colArcen, colCarretera, colLinea, anchoArcen) {
  c.fillStyle = colSuelo; c.fillRect(0, p2.sy, W, p1.sy - p2.sy + 1);
  function trap(x1, w1, x2, w2, col) {
    c.fillStyle = col; c.beginPath();
    c.moveTo(x1 - w1, p1.sy + 0.5); c.lineTo(x1 + w1, p1.sy + 0.5); c.lineTo(x2 + w2, p2.sy); c.lineTo(x2 - w2, p2.sy); c.closePath(); c.fill();
  }
  var a = anchoArcen || 1.12;
  if (colArcen) trap(p1.sx, p1.sw * a, p2.sx, p2.sw * a, colArcen);
  trap(p1.sx, p1.sw, p2.sx, p2.sw, colCarretera);
  if (colLinea) trap(p1.sx, p1.sw * 0.03, p2.sx, p2.sw * 0.03, colLinea);
}
/* Fondo con capas que se desplazan con las curvas (parallax). */
function fondoLejano(c, despl, cielo1, cielo2, capas) {
  var g = c.createLinearGradient(0, 0, 0, HORIZONTE);
  g.addColorStop(0, cielo1); g.addColorStop(1, cielo2);
  c.fillStyle = g; c.fillRect(0, 0, W, HORIZONTE + 2);
  for (var i = 0; i < capas.length; i++) {
    var L = capas[i], off = ((despl * L.v) % 1280 + 1280) % 1280;
    c.fillStyle = L.col; c.beginPath(); c.moveTo(0, HORIZONTE + 2);
    for (var x = 0; x <= W + 20; x += 16) {
      var u = (x + off) / 1280 * Math.PI * 2;
      c.lineTo(x, HORIZONTE - L.alto * (0.55 + 0.25 * Math.sin(u * L.f1 + i) + 0.2 * Math.sin(u * L.f2 + i * 2)));
    }
    c.lineTo(W, HORIZONTE + 2); c.closePath(); c.fill();
  }
}
/* Fondo de circuito de carreras: gradas con público, torre de control, carteles y banderas a cuadros. */
function fondoCircuito(c, despl, t) {
  var Y = HORIZONTE, MOD = 760, off = ((despl * 0.5) % MOD + MOD) % MOD, i, j;
  var pc = ['#e8352a', '#2f8ff0', '#f7c31a', '#ffffff', '#7bd389', '#ff9f1c', '#9b59b6'];
  var marcas = ['MANOLO GP', '¡VAMOS!', 'GP SELVA', 'TURBO', '¡RÁPIDO!'];
  for (var m = -1; m < 3; m++) {
    var x0 = m * MOD - off;
    /* grada: tejado, gradas con público y muro */
    c.fillStyle = '#3d4654'; c.beginPath(); c.moveTo(x0 - 10, Y - 128); c.lineTo(x0 + 520, Y - 128); c.lineTo(x0 + 530, Y - 112); c.lineTo(x0 - 20, Y - 112); c.closePath(); c.fill();
    c.fillStyle = '#8a95a5'; for (i = 0; i < 5; i++) c.fillRect(x0 + 10 + i * 122, Y - 112, 6, 20);
    var gg = c.createLinearGradient(0, Y - 112, 0, Y - 30); gg.addColorStop(0, '#4b5563'); gg.addColorStop(1, '#7b8696');
    c.fillStyle = gg; c.fillRect(x0 - 10, Y - 112, 540, 84);
    for (i = 0; i < 4; i++) for (j = 0; j < 26; j++) {
      var hx = x0 + 6 + j * 20 + (i % 2) * 10, hy = Y - 96 + i * 18 - (Math.sin(t * 6 + j * 1.7 + i) > 0.85 ? 3 : 0);
      c.fillStyle = pc[(j * 3 + i * 5 + m * 7 + 70) % pc.length]; ellipse(c, hx, hy + 5, 7, 6); c.fill();
      c.fillStyle = '#f5cba7'; ellipse(c, hx, hy - 3, 4.5, 4.5); c.fill();
    }
    /* torre de control con pantalla */
    var tx = x0 + 560;
    c.fillStyle = '#d9dee5'; c.fillRect(tx, Y - 190, 120, 166);
    c.fillStyle = '#2c3e50'; c.fillRect(tx - 10, Y - 206, 140, 22);
    text(c, 'GP', tx + 60, Y - 195, 18, '#ffd23f', { title: true });
    c.fillStyle = '#5dade2'; for (i = 0; i < 3; i++) c.fillRect(tx + 10, Y - 176 + i * 34, 100, 22);
    c.fillStyle = 'rgba(255,255,255,0.45)'; for (i = 0; i < 3; i++) c.fillRect(tx + 14, Y - 174 + i * 34, 30, 6);
    /* mástil con bandera a cuadros que ondea */
    var fx = tx + 165;
    c.fillStyle = '#bfc5cc'; c.fillRect(fx, Y - 200, 5, 176);
    for (i = 0; i < 6; i++) for (j = 0; j < 4; j++) {
      var ox = fx + 5 + i * 10, ond = Math.sin(t * 5 - i * 0.8) * 3 * (i / 5);
      c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(ox, Y - 200 + j * 9 + ond, 10, 9);
    }
    /* muro con carteles de patrocinadores */
    for (i = 0; i < 4; i++) {
      var bx = x0 + i * 190;
      c.fillStyle = ['#e8352a', '#2f8ff0', '#f7c31a', '#9b59b6', '#16a085'][(i + m * 4 + 20) % 5]; c.fillRect(bx, Y - 30, 190, 30);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(bx + 188, Y - 30, 2, 30);
      text(c, marcas[(i + m * 4 + 21) % marcas.length], bx + 95, Y - 15, 18, '#fff', { title: true, stroke: 'rgba(0,0,0,0.4)', strokeW: 3 });
    }
  }
  c.fillStyle = '#ffffff'; c.fillRect(0, Y - 2, W, 3);
}
/* Nubes que se desplazan con las curvas */
function nubes(c, despl, t) {
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (var i = 0; i < 6; i++) {
    var x = ((i * 260 + despl * 0.25 + t * 8) % 1500 + 1500) % 1500 - 110, y = 60 + (i % 3) * 45;
    ellipse(c, x, y, 60, 20); c.fill(); ellipse(c, x + 40, y - 10, 42, 22); c.fill(); ellipse(c, x - 38, y + 2, 36, 15); c.fill();
  }
}
/* Sombra suave en el suelo */
function sombraSuelo(c, x, y, w, h, a) {
  var g = c.createRadialGradient(x, y, 1, x, y, w);
  g.addColorStop(0, 'rgba(0,0,0,' + (a || 0.45) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.save(); c.translate(x, y); c.scale(1, h / w); c.beginPath(); c.arc(0, 0, w, 0, Math.PI * 2); c.fill(); c.restore();
}

/* =====================================================================
   Dibujos: el buggy (visto desde atrás), la moto y las cosas del camino
   ===================================================================== */
/* Rueda de tacos vista de frente/detrás */
function ruedaTacos(c, x, y, w, h, giro) {
  c.fillStyle = '#16161a'; rr(c, x - w / 2, y - h / 2, w, h, w * 0.3); c.fill();
  c.fillStyle = '#2b2b31';
  var n = 7;
  for (var i = 0; i < n; i++) {
    var yy = y - h / 2 + ((i + (giro || 0)) % n) / n * h + h / n * 0.2;
    if (yy > y + h / 2 - h / n * 0.6) continue;
    rr(c, x - w / 2 - w * 0.06, yy, w * 1.12, h / n * 0.55, 3); c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,0.12)'; rr(c, x - w / 2 + w * 0.12, y - h / 2 + 3, w * 0.18, h - 6, 3); c.fill();
}
/* Buggy de radiocontrol visto desde atrás. s = escala (1 = unos 300 px de ancho). */
function drawBuggyAtras(c, x, y, s, o) {
  o = o || {};
  var giro = o.giro || 0, bote = o.bote || 0, inc = o.inclina || 0, t = o.t || 0, rueda = o.rueda || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  sombraSuelo(c, 0, 4 + (o.alto || 0), 175, 26, 0.5);
  c.translate(0, -(o.alto || 0));
  c.rotate(inc);
  /* ruedas traseras gordas */
  ruedaTacos(c, -118, -48 + bote * 0.3, 62, 96, rueda);
  ruedaTacos(c, 118, -48 + bote * 0.3, 62, 96, rueda);
  /* amortiguadores */
  c.strokeStyle = '#c9ccd2'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-90, -70); c.lineTo(-55, -110 - bote); c.moveTo(90, -70); c.lineTo(55, -110 - bote); c.stroke();
  c.strokeStyle = '#e8462f'; c.lineWidth = 3;
  for (var sp = 0; sp < 4; sp++) { c.beginPath(); c.moveTo(-84 + sp * 7, -78 - sp * 8); c.lineTo(-74 + sp * 7, -80 - sp * 8); c.stroke(); c.beginPath(); c.moveTo(84 - sp * 7, -78 - sp * 8); c.lineTo(74 - sp * 7, -80 - sp * 8); c.stroke(); }
  c.translate(0, -bote);
  /* chasis y carrocería con decoración de colores */
  c.fillStyle = '#1b1b20'; rr(c, -95, -98, 190, 44, 10); c.fill();
  c.save(); rr(c, -88, -150, 176, 70, 14); c.clip();
  c.fillStyle = '#20202a'; c.fillRect(-90, -152, 180, 74);
  var manchas = [['#2f8ff0', -70, -130, 34], ['#f7c31a', -20, -118, 30], ['#e8352a', 30, -140, 26], ['#2f8ff0', 62, -110, 28], ['#f7c31a', 74, -145, 20], ['#e8352a', -60, -98, 18]];
  for (var m = 0; m < manchas.length; m++) { c.fillStyle = manchas[m][0]; ellipse(c, manchas[m][1], manchas[m][2], manchas[m][3], manchas[m][3] * 0.7, m); c.fill(); }
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-60, -120); c.lineTo(-30, -135); c.lineTo(-10, -112); c.moveTo(20, -100); c.lineTo(45, -128); c.stroke();
  c.restore();
  c.strokeStyle = '#0c0c10'; c.lineWidth = 3; rr(c, -88, -150, 176, 70, 14); c.stroke();
  /* pilotos traseros */
  c.fillStyle = '#ff3b30'; rr(c, -84, -96, 24, 12, 4); c.fill(); rr(c, 60, -96, 24, 12, 4); c.fill();
  /* jaula de tubos */
  c.strokeStyle = '#111116'; c.lineWidth = 9; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-82, -150); c.lineTo(-62, -222); c.lineTo(62, -222); c.lineTo(82, -150);
  c.moveTo(-62, -222); c.lineTo(-30, -160); c.moveTo(62, -222); c.lineTo(30, -160); c.stroke();
  c.strokeStyle = '#3a3a44'; c.lineWidth = 3; c.stroke();
  /* barra de 4 focos en el techo */
  c.fillStyle = '#111116'; rr(c, -66, -240, 132, 16, 5); c.fill();
  for (var f = 0; f < 4; f++) { c.fillStyle = '#2a2a2a'; ellipse(c, -45 + f * 30, -246, 12, 11); c.fill(); c.fillStyle = 'rgba(255,250,210,0.9)'; ellipse(c, -45 + f * 30, -246, 6, 5); c.fill(); }
  /* rueda de repuesto atrás */
  c.save(); c.translate(0, -168);
  c.fillStyle = '#16161a'; ellipse(c, 0, 0, 52, 52); c.fill();
  c.fillStyle = '#2b2b31';
  for (var a = 0; a < 14; a++) { var an = a / 14 * Math.PI * 2 + rueda * 0.2; c.save(); c.rotate(an); rr(c, -7, -58, 14, 12, 3); c.fill(); c.restore(); }
  c.fillStyle = '#26262c'; ellipse(c, 0, 0, 28, 28); c.fill();
  c.fillStyle = '#3c3c44'; for (var r = 0; r < 5; r++) { var ra = r / 5 * Math.PI * 2; ellipse(c, Math.cos(ra) * 15, Math.sin(ra) * 15, 5, 5); c.fill(); }
  c.fillStyle = '#9aa0aa'; ellipse(c, 0, 0, 7, 7); c.fill();
  c.restore();
  /* número 03 */
  c.fillStyle = '#2f8ff0'; rr(c, 70, -205, 36, 30, 5); c.fill();
  text(c, '03', 88, -190, 20, '#e8352a', { bold: true, stroke: '#fff', strokeW: 3 });
  /* antena */
  c.strokeStyle = '#1b1b20'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-74, -150); c.quadraticCurveTo(-90 - giro * 20, -230, -82 - giro * 40, -275); c.stroke();
  c.fillStyle = '#e8352a'; ellipse(c, -82 - giro * 40, -277, 4, 4); c.fill();
  /* polvo */
  if (o.polvo) {
    for (var d = 0; d < 6; d++) {
      var dx = Math.sin(t * 9 + d * 2) * 30 + (d % 2 ? -1 : 1) * (130 + d * 6), dy = -10 - ((t * 120 + d * 23) % 70);
      c.fillStyle = 'rgba(190,160,110,' + (0.35 - ((t * 120 + d * 23) % 70) / 230) + ')'; ellipse(c, dx, dy, 22 + d * 2, 15 + d); c.fill();
    }
  }
  c.restore();
}
/* Moto de carreras vista desde atrás, con el piloto inclinado. */
/* Moto vista desde atrás. Con o.id, va subido el propio personaje, de espaldas (drawEspalda);
   sin id, un piloto con casco. */
function drawMotoAtras(c, x, y, s, o) {
  o = o || {};
  var inc = o.inclina || 0, col = o.color || '#e8352a', casco = o.casco || col, t = o.t || 0;
  c.save(); c.translate(x, y); c.scale(s, s);
  sombraSuelo(c, 0, 2, 80, 16, 0.5);
  c.rotate(inc);
  /* rueda trasera */
  c.fillStyle = '#111'; rr(c, -20, -78, 40, 80, 16); c.fill();
  c.fillStyle = '#333'; rr(c, -12, -72, 8, 66, 4); c.fill();
  /* escape */
  c.fillStyle = '#8a8f99'; rr(c, 18, -92, 16, 34, 6); c.fill();
  c.fillStyle = '#2a2a2a'; ellipse(c, 26, -60, 7, 5); c.fill();
  if (o.id) {
    /* el personaje sentado: la cadera a la altura del asiento; piernas tapadas por la moto */
    var sk = skel(CHARS[o.id]), ref = skel(CHARS.ewan);
    var cs = 118 / (ref.H + ref.hip), asiento = -112;
    var pies = asiento - sk.hip * cs;
    /* manillar y puños a los lados */
    c.fillStyle = '#2a2a33'; rr(c, -70, -150, 140, 10, 5); c.fill();
    c.save(); c.beginPath(); c.rect(-200, -400, 400, 400 + asiento + 4); c.clip();
    drawEspalda(c, o.id, 0, pies + Math.sin(t * 14) * 1.2, cs, { t: t });
    c.restore();
    /* rodillas a los lados de la moto */
    c.fillStyle = shade(col, -0.45); rr(c, -60, asiento - 4, 22, 34, 10); c.fill(); rr(c, 38, asiento - 4, 22, 34, 10); c.fill();
    /* depósito, asiento y carenado delante de las piernas */
    var cg = c.createLinearGradient(-50, 0, 50, 0);
    cg.addColorStop(0, shade(col, -0.3)); cg.addColorStop(0.45, shade(col, 0.15)); cg.addColorStop(1, shade(col, -0.4));
    c.fillStyle = cg; c.beginPath(); c.moveTo(-52, -84); c.lineTo(52, -84); c.lineTo(44, asiento - 6); c.quadraticCurveTo(0, asiento - 20, -44, asiento - 6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)'; rr(c, -36, asiento + 2, 72, 6, 3); c.fill();
    c.fillStyle = '#ff3b30'; rr(c, -16, -100, 32, 9, 4); c.fill();
    c.fillStyle = '#1d1d24'; ellipse(c, -58, -96, 14, 10); c.fill(); ellipse(c, 58, -96, 14, 10); c.fill();
    c.restore();
    return;
  }
  /* colín */
  c.fillStyle = col; c.beginPath(); c.moveTo(-34, -96); c.lineTo(34, -96); c.lineTo(22, -132); c.lineTo(-22, -132); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-26, -128, 52, 6);
  c.fillStyle = '#ff3b30'; rr(c, -14, -104, 28, 8, 3); c.fill();
  /* piloto con casco: piernas, espalda, brazos y casco */
  c.fillStyle = '#1d1d24'; rr(c, -48, -128, 22, 46, 10); c.fill(); rr(c, 26, -128, 22, 46, 10); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(-40, -132); c.quadraticCurveTo(-48, -196, 0, -206); c.quadraticCurveTo(48, -196, 40, -132); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.fillRect(-6, -200, 12, 64);
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.moveTo(-40, -132); c.quadraticCurveTo(-44, -170, -30, -196); c.lineTo(-24, -136); c.closePath(); c.fill();
  c.fillStyle = col; rr(c, -62, -190, 20, 40, 9); c.fill(); rr(c, 42, -190, 20, 40, 9); c.fill();
  c.fillStyle = '#1d1d24'; ellipse(c, -54, -150, 10, 9); c.fill(); ellipse(c, 54, -150, 10, 9); c.fill();
  c.fillStyle = casco; ellipse(c, 0, -222, 30, 28); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)'; ellipse(c, -10, -232, 10, 7, -0.5); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2; ellipse(c, 0, -222, 30, 28); c.stroke();
  c.fillStyle = '#fff'; c.fillRect(-30, -220, 60, 5);
  c.restore();
}
function drawArbolParque(c, x, y, s, tipo) {
  c.save(); c.translate(x, y); c.scale(s, s);
  sombraSuelo(c, 0, 0, 120, 26, 0.35);
  c.fillStyle = '#6b4626'; rr(c, -16, -150, 32, 150, 8); c.fill();
  var cop = tipo === 1 ? [['#3f8f2f', 0, -250, 120], ['#56aa3c', -50, -210, 80], ['#4c9c35', 55, -205, 85], ['#6cc14c', -15, -290, 70]]
    : [['#2f7d3a', 0, -230, 105], ['#3e9448', -40, -190, 75], ['#47a352', 45, -195, 72], ['#5db866', 10, -275, 60]];
  for (var i = 0; i < cop.length; i++) {
    var g = c.createRadialGradient(cop[i][1] - cop[i][3] * 0.35, cop[i][2] - cop[i][3] * 0.4, 5, cop[i][1], cop[i][2], cop[i][3]);
    g.addColorStop(0, cop[i][0] === '#6cc14c' || cop[i][0] === '#5db866' ? '#a6e27a' : '#7ccf5a'); g.addColorStop(1, cop[i][0]);
    c.fillStyle = g; ellipse(c, cop[i][1], cop[i][2], cop[i][3], cop[i][3] * 0.9); c.fill();
  }
  c.restore();
}
function drawCosaJardin(c, o, x, y, s, t) {
  var k = o.tipo;
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === 'rampa') {
    sombraSuelo(c, 0, 0, 210, 30, 0.35);
    c.fillStyle = '#8a5a2b'; c.beginPath(); c.moveTo(-190, 0); c.lineTo(190, 0); c.lineTo(150, -90); c.lineTo(-150, -90); c.closePath(); c.fill();
    c.fillStyle = '#c48a4a'; c.beginPath(); c.moveTo(-150, -90); c.lineTo(150, -90); c.lineTo(165, -60); c.lineTo(-165, -60); c.closePath(); c.fill();
    c.strokeStyle = '#6b4220'; c.lineWidth = 4;
    for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 70, 0); c.lineTo(i * 56, -90); c.stroke(); }
    c.fillStyle = '#f7c31a'; for (var j = -1; j <= 1; j += 2) { c.beginPath(); c.moveTo(j * 60 - 20, -40); c.lineTo(j * 60 + 20, -40); c.lineTo(j * 60, -70); c.closePath(); c.fill(); }
  } else if (k === 'roca') {
    sombraSuelo(c, 0, 0, 130, 22, 0.4);
    var g = c.createRadialGradient(-40, -90, 10, 0, -50, 140);
    g.addColorStop(0, '#d9d5ca'); g.addColorStop(0.6, '#8f8a7f'); g.addColorStop(1, '#5a564e');
    c.fillStyle = g; c.beginPath(); c.moveTo(-120, 0); c.quadraticCurveTo(-120, -110, -20, -120); c.quadraticCurveTo(110, -120, 120, 0); c.closePath(); c.fill();
    c.fillStyle = 'rgba(110,170,70,0.8)'; ellipse(c, -30, -112, 40, 12); c.fill();
  } else if (k === 'gnomo') {
    sombraSuelo(c, 0, 0, 70, 16, 0.4);
    c.fillStyle = '#2f6fd0'; rr(c, -40, -90, 80, 90, 20); c.fill();
    c.fillStyle = '#f2c9a0'; ellipse(c, 0, -110, 30, 28); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-32, -104); c.quadraticCurveTo(0, -40, 32, -104); c.closePath(); c.fill();
    c.fillStyle = '#e8352a'; c.beginPath(); c.moveTo(-34, -125); c.lineTo(34, -125); c.lineTo(8, -220); c.closePath(); c.fill();
    c.fillStyle = '#c0392b'; ellipse(c, 0, -104, 8, 7); c.fill();
  } else if (k === 'cubo') {
    sombraSuelo(c, 0, 0, 80, 16, 0.4);
    c.fillStyle = '#f7c31a'; c.beginPath(); c.moveTo(-60, -100); c.lineTo(60, -100); c.lineTo(45, 0); c.lineTo(-45, 0); c.closePath(); c.fill();
    c.fillStyle = '#d9a40f'; ellipse(c, 0, -100, 60, 14); c.fill();
    c.fillStyle = '#8a5a2b'; ellipse(c, 0, -100, 50, 10); c.fill();
    c.strokeStyle = '#c48a10'; c.lineWidth = 5; c.beginPath(); c.arc(0, -100, 55, Math.PI, 0); c.stroke();
  } else if (k === 'balon') {
    sombraSuelo(c, 0, 0, 60, 12, 0.4);
    var bo = Math.abs(Math.sin(t * 5)) * 30;
    c.fillStyle = '#fff'; ellipse(c, 0, -55 - bo, 52, 52); c.fill();
    c.fillStyle = '#222';
    var pent = [[0, -55], [-30, -80], [30, -80], [-34, -30], [34, -30]];
    for (var q = 0; q < pent.length; q++) { ellipse(c, pent[q][0], pent[q][1] - bo, q ? 11 : 14, q ? 11 : 14); c.fill(); }
    c.strokeStyle = '#333'; c.lineWidth = 2; ellipse(c, 0, -55 - bo, 52, 52); c.stroke();
  } else if (k === 'cono') {
    sombraSuelo(c, 0, 0, 70, 14, 0.4);
    c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(10, -140); c.lineTo(-10, -140); c.closePath(); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-32, -50); c.lineTo(32, -50); c.lineTo(24, -80); c.lineTo(-24, -80); c.closePath(); c.fill();
    c.fillStyle = '#e8661a'; rr(c, -60, -10, 120, 12, 3); c.fill();
  } else if (k === 'charco') {
    c.fillStyle = 'rgba(70,120,170,0.75)'; ellipse(c, 0, -4, 170, 26); c.fill();
    c.fillStyle = 'rgba(200,230,255,0.6)'; ellipse(c, -40, -8, 50, 6); c.fill();
  } else if (k === 'huevo') {
    var fl = Math.sin(t * 4 + o.z) * 12;
    sombraSuelo(c, 0, 0, 40, 10, 0.3);
    drawGem(c, 0, -60 - (o.alto || 0) - fl, 34, ['#e8423f', '#3a8fe0', '#f4c430', '#9b59b6'][o.col || 0]);
  } else if (k === 'arbol') drawArbolParque(c, 0, 0, 1, o.v);
  else if (k === 'seto') {
    sombraSuelo(c, 0, 0, 180, 22, 0.3);
    var gs = c.createLinearGradient(0, -110, 0, 0); gs.addColorStop(0, '#6cc14c'); gs.addColorStop(1, '#2f7d3a');
    c.fillStyle = gs; rr(c, -170, -110, 340, 110, 40); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.15)'; for (var h = 0; h < 6; h++) { ellipse(c, -130 + h * 52, -90, 22, 14); c.fill(); }
  } else if (k === 'flores') {
    var cols = ['#ff6f91', '#ffd23f', '#ffffff', '#b388eb', '#ff9f1c'];
    for (var f = 0; f < 9; f++) {
      var fx = -150 + f * 38, fy = -10 - (f % 3) * 16;
      c.strokeStyle = '#3f8f2f'; c.lineWidth = 4; c.beginPath(); c.moveTo(fx, 0); c.lineTo(fx, fy); c.stroke();
      c.fillStyle = cols[f % cols.length]; for (var pt = 0; pt < 5; pt++) { ellipse(c, fx + Math.cos(pt * 1.26) * 9, fy + Math.sin(pt * 1.26) * 9, 8, 8); c.fill(); }
      c.fillStyle = '#ffe066'; ellipse(c, fx, fy, 6, 6); c.fill();
    }
  } else if (k === 'banco') {
    sombraSuelo(c, 0, 0, 150, 18, 0.3);
    c.fillStyle = '#4a3a2a'; c.fillRect(-120, -60, 10, 60); c.fillRect(110, -60, 10, 60);
    c.fillStyle = '#b0703a'; for (var b = 0; b < 3; b++) rr(c, -140, -70 - b * 28, 280, 18, 5), c.fill();
  } else if (k === 'columpio') {
    c.strokeStyle = '#d14d3a'; c.lineWidth = 12;
    c.beginPath(); c.moveTo(-180, 0); c.lineTo(-130, -260); c.lineTo(130, -260); c.lineTo(180, 0); c.stroke();
    var sw = Math.sin(t * 2) * 0.3;
    for (var cs = -1; cs <= 1; cs += 2) {
      c.save(); c.translate(cs * 60, -255); c.rotate(sw * cs);
      c.strokeStyle = '#555'; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 0); c.lineTo(-22, 170); c.moveTo(22, 0); c.lineTo(22, 170); c.stroke();
      c.fillStyle = '#2f8ff0'; rr(c, -30, 168, 60, 12, 4); c.fill(); c.restore();
    }
  } else if (k === 'meta') {
    c.fillStyle = '#eee'; c.fillRect(-1150, -380, 30, 380); c.fillRect(1120, -380, 30, 380);
    for (var mi = 0; mi < 20; mi++) for (var mj = 0; mj < 2; mj++) { c.fillStyle = (mi + mj) % 2 ? '#111' : '#fff'; c.fillRect(-1120 + mi * 112, -380 + mj * 40, 112, 40); }
    text(c, 'META', 0, -415, 80, '#ffd23f', { title: true, stroke: '#3a1e08', strokeW: 10 });
  } else if (k === 'grada') {
    sombraSuelo(c, 0, 0, 320, 30, 0.3);
    c.fillStyle = '#6d7480'; c.beginPath(); c.moveTo(-300, 0); c.lineTo(300, 0); c.lineTo(300, -60); c.lineTo(-300, -220); c.closePath(); c.fill();
    var pc = ['#e8352a', '#2f8ff0', '#f7c31a', '#fff', '#7bd389', '#ff9f1c'];
    for (var g1 = 0; g1 < 5; g1++) for (var g2 = 0; g2 < 14; g2++) {
      var gx = -280 + g2 * 40 + (g1 % 2) * 20, gy = -40 - g1 * 34 + (g2 / 14) * g1 * 0;
      if (gy < -60 - (300 - gx) / 600 * 160) continue;
      c.fillStyle = pc[(g1 * 3 + g2) % pc.length]; ellipse(c, gx, gy - Math.abs(Math.sin(t * 6 + g2 + g1)) * 6, 12, 12); c.fill();
    }
    c.fillStyle = '#c9ced8'; c.fillRect(-310, -240, 620, 16);
  } else if (k === 'ruedas') {
    /* pila de neumáticos, como en los circuitos */
    sombraSuelo(c, 0, 0, 150, 22, 0.3);
    for (var nr = 0; nr < 2; nr++) for (var nh = 0; nh < 3; nh++) {
      var ny = -nh * 44 - 24, nx = (nr - 0.5) * 120;
      c.fillStyle = '#1e1e22'; ellipse(c, nx, ny, 58, 24); c.fill();
      c.fillStyle = (nh + nr) % 2 ? '#e8352a' : '#ffffff'; c.fillRect(nx - 58, ny - 6, 116, 12);
      c.fillStyle = '#0d0d10'; ellipse(c, nx, ny - 14, 26, 8); c.fill();
    }
  } else if (k === 'banderin') {
    /* mástil con bandera a cuadros */
    c.fillStyle = '#bfc5cc'; c.fillRect(-6, -330, 12, 330);
    for (var bi = 0; bi < 6; bi++) for (var bj = 0; bj < 4; bj++) {
      c.fillStyle = (bi + bj) % 2 ? '#111' : '#fff';
      c.fillRect(6 + bi * 26, -330 + bj * 26 + Math.sin(t * 5 - bi * 0.8) * 8 * (bi / 5), 26, 26);
    }
  } else if (k === 'cartel') {
    c.fillStyle = '#555'; c.fillRect(-140, -100, 12, 100); c.fillRect(128, -100, 12, 100);
    c.fillStyle = o.col || '#2f8ff0'; rr(c, -170, -230, 340, 140, 10); c.fill();
    text(c, o.txt || '¡VAMOS!', 0, -160, 48, '#fff', { title: true, stroke: 'rgba(0,0,0,0.35)', strokeW: 5 });
  } else if (k === 'palmera') {
    c.fillStyle = '#7a5a3a'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(10, -200, 30, -360); c.lineTo(44, -356); c.quadraticCurveTo(26, -200, 14, 0); c.closePath(); c.fill();
    for (var pl = 0; pl < 7; pl++) {
      c.save(); c.translate(36, -358); c.rotate(-Math.PI / 2 + (pl - 3) * 0.55);
      c.fillStyle = pl % 2 ? '#3f9b4f' : '#56b860'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(80, -30, 150, 20); c.quadraticCurveTo(80, 8, 0, 0); c.fill(); c.restore();
    }
  }
  c.restore();
}
/* Dibuja una lista de cosas visibles, recortando lo que tapa la carretera más cercana. */
function dibujarCosas(c, lista, t, dibujaUna) {
  for (var i = 0; i < lista.length; i++) {
    var v = lista[i];
    if (v.esc <= 0 || v.y > H + 400) continue;
    c.save();
    c.beginPath(); c.rect(0, 0, W, v.clip); c.clip();
    dibujaUna(c, v.o, v.x, v.y, v.esc, t);
    c.restore();
  }
}

/* =====================================================================
   BUGGY TELEDIRIGIDO EN EL JARDÍN
   ===================================================================== */
/* Pista del buggy más ancha que la de las motos (más sitio para esquivar); los objetos no crecen. */
var BUGGY_ANCHO = 1450;
/* El buggy se ve unos 7 tramos por delante de la cámara: ahí es donde choca, salta y coge huevos. */
var BUGGY_Z = 1450;
/* Medio ancho de cada cosa (sin escalar) y del buggy en pantalla, para los choques. Para chocar hace falta
   tocar de verdad (un poco menos que lo dibujado); para coger huevos y rampas hay algo más de margen. */
var BUGGY_MEDIO = { roca: 95, gnomo: 36, cubo: 48, balon: 46, cono: 38, rampa: 170, charco: 140, huevo: 45, buggy: 112, coger: 140 };
function BuggyGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.vel = [4300, 5900, 6800, 7600][L];
  this.giroV = [2.4, 2.6, 2.8, 3.0][L];
  this.maxGolpes = [5, 4, 4, 4][L];
  this.tramos = [420, 600, 700, 780][L];
  this.densidad = [0.35, 0.6, 0.7, 0.8][L];
  this.reset();
}
miniDefine(BuggyGame, {
  titulo: 'Buggy loco en el jardín',
  intro: ['¡Conduce el buggy teledirigido por el jardín hasta la meta! Va solo: tú solo lo giras.',
    'Usa las flechas izquierda y derecha (o toca a un lado de la pantalla). Esquiva rocas, gnomos y cubos, ¡y salta por las rampas para coger huevos de chocolate en el aire!'],
  falloT: '¡Buggy averiado!', falloM: function (g) { return 'Te has chocado ' + g.maxGolpes + ' veces.'; },
  finT: '¡Has llegado a la meta!', finM: function (g) { return 'Has cogido ' + g.huevos + (g.huevos === 1 ? ' huevo' : ' huevos') + ' por el camino y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
BuggyGame.frases = ['¡Cuidado!', '¡Qué salto!'];
BuggyGame.prototype.reset = function () {
  this.pista = this.crearPista();
  this.pista.ancho = BUGGY_ANCHO;
  this.pos = 0; this.x = 0; this.golpes = 0; this.huevos = 0; this.alto = 0; this.valto = 0; this.choque = 0;
  this.despl = 0; this.inclina = 0; this.rueda = 0; this.msg = ''; this.msgT = 0; this.v = 0;
};
BuggyGame.prototype.crearPista = function () {
  var P = new Pista(), n = this.tramos, L = this.L;
  P.trozo(10, 30, 10, 0, 0);
  while (P.segs.length < n) {
    var curva = pick([-1, 1]) * rand(0.5, [1.6, 2.2, 2.8, 3.4][L]) * (Math.random() < 0.25 ? 0 : 1);
    P.trozo(randInt(15, 30), randInt(20, 50), randInt(15, 30), curva, rand(-1, 1) < 0 ? rand(-600, 0) : rand(0, 900));
  }
  P.trozo(10, 150, 10, 0, 0);
  var segs = P.segs.length;
  /* decoración a los lados */
  for (var i = 6; i < segs; i += randInt(3, 6)) {
    var lado = pick([-1, 1]), tipo = pick(['arbol', 'arbol', 'seto', 'flores', 'flores', 'banco', 'columpio']);
    P.poner(i, lado * rand(1.6, 3.2), tipo, { v: randInt(0, 1), deco: true });
    if (Math.random() < 0.5) P.poner(i, -lado * rand(1.5, 2.6), pick(['flores', 'seto', 'arbol']), { v: randInt(0, 1), deco: true });
  }
  /* obstáculos, rampas y huevos en el camino */
  var z = 50, fin = segs - 175;
  while (z < fin) {
    var r = Math.random();
    if (r < 0.22) {
      /* rampa: huevos en el aire detrás, y a veces un charco que hay que saltar */
      var rx = rand(-0.5, 0.5);
      P.poner(z, rx, 'rampa', { w: 0.42 });
      for (var h = 0; h < 3; h++) P.poner(z + 5 + h * 3, rx, 'huevo', { w: 0.2, alto: 240, col: h % 4 });
      if (Math.random() < 0.6) P.poner(z + 8, rx, 'charco', { w: 0.5, salta: true });
      z += randInt(26, 36);
    } else if (r < 0.22 + this.densidad * 0.6) {
      var tipoO = pick(['roca', 'gnomo', 'cubo', 'balon', 'cono']), ox = rand(-0.75, 0.75);
      P.poner(z, ox, tipoO, { w: tipoO === 'roca' ? 0.3 : 0.2, obst: true });
      if (L >= 2 && Math.random() < 0.25) P.poner(z, ox + (ox > 0 ? -0.7 : 0.7), pick(['cono', 'cubo']), { w: 0.2, obst: true });
      z += randInt(Math.round(14 / this.densidad), Math.round(24 / this.densidad));
    } else {
      var hx = rand(-0.7, 0.7);
      for (var e = 0; e < 3; e++) P.poner(z + e * 3, hx, 'huevo', { w: 0.2, alto: 0, col: (e + z) % 4 });
      z += randInt(14, 22);
    }
  }
  P.poner(segs - 150, 0, 'meta', { deco: true });
  this.metaZ = (segs - 150) * SEG;
  return P;
};
BuggyGame.prototype.gems = function () { return Math.min(5, Math.floor(this.huevos / 3) + (this.state === 'fin' ? 1 : 0)); };
BuggyGame.prototype.label = function () { return 'Huevos cogidos: ' + this.huevos; };
BuggyGame.prototype.frac = function () { return Math.min(1, (this.pos + BUGGY_Z) / this.metaZ); };
BuggyGame.prototype.lives = function () { return [this.maxGolpes, this.golpes]; };
BuggyGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.1; };
BuggyGame.prototype.anim = function (dt) {
  this.msgT -= dt;
  if (this.state !== 'play') { this.rueda += dt * 2; }
};
BuggyGame.prototype.step = function (dt) {
  var P = this.pista, seg = P.en(this.pos);
  /* acelera hasta su velocidad (más despacio tras un choque) */
  this.choque = Math.max(0, this.choque - dt);
  var objetivo = this.vel * (this.choque > 0 ? 0.45 : 1) * (Math.abs(this.x) > 1.05 && this.alto <= 0 ? 0.6 : 1);
  this.v += (objetivo - this.v) * Math.min(1, dt * 1.6);
  var antes = this.pos;
  this.pos += this.v * dt;
  /* dirección */
  var d = direccion(), aire = this.alto > 0;
  this.x += d * this.giroV * dt * (aire ? 0.5 : 1) * (0.55 + 0.45 * this.v / this.vel);
  /* las curvas empujan hacia fuera */
  this.x -= seg.curva * 0.0018 * (this.v / 1000) * dt * 1.5 * (aire ? 0.5 : 1);
  this.x = clamp(this.x, -1.8, 1.8);
  this.inclina += ((d * 0.08 - seg.curva * 0.01) - this.inclina) * Math.min(1, dt * 6);
  /* el fondo gira con las curvas, pero despacio (si va rápido, marea) */
  this.despl += seg.curva * this.v * dt * 0.00003;
  this.rueda += this.v * dt / 160;
  /* salto */
  if (aire || this.valto > 0) {
    this.valto -= 2600 * dt; this.alto += this.valto * dt;
    if (this.alto <= 0) { this.alto = 0; this.valto = 0; if (aire) { Sound.drum(); this.shake = 0.25; } }
  }
  /* choques y recogidas en los tramos que acabamos de cruzar */
  var bz0 = antes + BUGGY_Z, bz1 = this.pos + BUGGY_Z, kx = ANCHO / BUGGY_ANCHO;
  var s0 = Math.floor(bz0 / SEG), s1 = Math.floor(bz1 / SEG);
  for (var sn = s0; sn <= s1; sn++) {
    var sg = P.segs[sn];
    if (!sg) continue;
    for (var i = 0; i < sg.cosas.length; i++) {
      var o = sg.cosas[i];
      if (o.deco || o.hecho) continue;
      /* las cosas se dibujan al principio de su tramo */
      var oz = o.z - SEG / 2;
      if (oz < bz0 || oz > bz1 + 1) continue;
      /* se mira en la pantalla: dónde se ha dibujado la cosa (también en las curvas) y lo ancha que se ve */
      var cerca;
      if (sg.v1 && !sg.oculto) {
        var ex = sg.v1.esc * W / 2 * 2.2, ox = sg.v1.sx + sg.v1.sw * o.x;
        cerca = Math.abs(ox - 640) < (BUGGY_MEDIO[o.tipo] || 40) * ex + (o.obst ? BUGGY_MEDIO.buggy : BUGGY_MEDIO.coger);
      } else cerca = Math.abs(this.x - o.x) < ((o.w || 0.2) + 0.22) * kx;
      if (!cerca) continue;
      if (o.tipo === 'huevo') {
        var enAlto = (o.alto || 0) > 0;
        if (enAlto ? this.alto > 120 : this.alto < 120) {
          o.hecho = true; this.huevos++; Sound.gem();
          Particles.burst(640, 520 - this.alto * 0.4, '#f4c430', 10);
        }
      } else if (o.tipo === 'rampa') {
        if (this.alto <= 0) { this.valto = 1300; this.alto = 1; Sound.jump(); this.say('¡Qué salto!'); }
        o.hecho = true;
      } else if (o.tipo === 'charco') {
        if (this.alto <= 0) { this.choque = 0.6; this.say('¡Splash!'); Particles.burst(640, 600, '#7fb8e0', 14); }
        o.hecho = true;
      } else if (o.obst && this.alto < 80) {
        o.hecho = true; this.golpes++; this.choque = 1.0; this.shake = 0.6; Sound.bad();
        this.say('¡Cuidado!'); Voz.decir(['¡Cuidado!']);
        Particles.burst(640, 560, '#ffffff', 12);
        if (this.golpes >= this.maxGolpes) { this.lose(); return; }
      }
    }
  }
  if (this.pos + BUGGY_Z >= this.metaZ) this.win();
};
BuggyGame.prototype.world = function (c) {
  var t = this.t, P = this.pista;
  fondoLejano(c, this.despl * 600, '#5fb2ec', '#d6f0ff', [
    { col: '#9fd3a7', alto: 110, v: 0.2, f1: 2, f2: 5 },
    { col: '#6fbf73', alto: 70, v: 0.45, f1: 3, f2: 7 }]);
  nubes(c, this.despl * 300, t);
  /* casitas lejanas */
  var off = ((this.despl * 600 * 0.6) % 1280 + 1280) % 1280;
  for (var h = 0; h < 5; h++) {
    var hx = (h * 290 - off + 1500) % 1500 - 100, hy = HORIZONTE - 22;
    c.fillStyle = ['#f3d9b1', '#fbe7c6', '#e9c9a0'][h % 3]; c.fillRect(hx - 30, hy - 30, 60, 32);
    c.fillStyle = '#c0533a'; c.beginPath(); c.moveTo(hx - 38, hy - 28); c.lineTo(hx, hy - 58); c.lineTo(hx + 38, hy - 28); c.closePath(); c.fill();
  }
  var self = this;
  c.fillStyle = "#6fbf4a"; c.fillRect(0, HORIZONTE, W, H - HORIZONTE);
  var lista = P.dibujar(c, this.pos, this.x * BUGGY_ANCHO, CAM_H, function (c, s, p1, p2) {
    var claro = s.franja;
    pintarTramo(c, p1, p2, claro ? '#7fcf5a' : '#74c552', claro ? '#c9a66b' : '#b9965c', claro ? '#b98d55' : '#ad834e', null, 1.15);
    /* huellas de ruedas */
    c.fillStyle = 'rgba(120,85,45,0.35)';
    for (var j = -1; j <= 1; j += 2) {
      c.beginPath(); c.moveTo(p1.sx + j * p1.sw * 0.45 - p1.sw * 0.06, p1.sy); c.lineTo(p1.sx + j * p1.sw * 0.45 + p1.sw * 0.06, p1.sy);
      c.lineTo(p2.sx + j * p2.sw * 0.45 + p2.sw * 0.06, p2.sy); c.lineTo(p2.sx + j * p2.sw * 0.45 - p2.sw * 0.06, p2.sy); c.closePath(); c.fill();
    }
  });
  dibujarCosas(c, lista, t, function (c, o, x, y, esc, t) {
    if (o.hecho && (o.tipo === 'huevo')) return;
    drawCosaJardin(c, o, x, y, o.tipo === 'meta' ? esc : esc * 2.2, t);
  });
  /* el buggy */
  var bote = this.alto > 0 ? 0 : Math.sin(t * 22) * 2 * (this.v / this.vel) + (Math.random() < 0.05 ? 3 : 0);
  var esc = 0.9 + this.alto / 2200;
  drawBuggyAtras(c, 640, 690, esc, { giro: direccion(), bote: bote, inclina: this.inclina + (this.choque > 0 ? Math.sin(t * 40) * 0.05 : 0),
    t: t, rueda: this.rueda, alto: this.alto * 0.25, polvo: this.state === 'play' && this.alto <= 0 });
  if (this.msgT > 0) text(c, this.msg, 640, 200, 52, '#fff', { title: true, stroke: '#3a1e08', strokeW: 8 });
  /* ayuda para los peques: flechas a los lados */
  if (this.state === 'play' && this.L <= 1) {
    c.globalAlpha = 0.35;
    text(c, '◀', 60, 560, 70, '#fff', { stroke: '#000', strokeW: 6 }); text(c, '▶', 1220, 560, 70, '#fff', { stroke: '#000', strokeW: 6 });
    c.globalAlpha = 1;
  }
};

/* =====================================================================
   GRAN PREMIO DE MOTOS: carrera en un circuito contra otros pilotos
   ===================================================================== */
function MotosGame(player, onDone) {
  miniSetup(this, player, onDone);
  var L = this.L;
  this.vmax = [7600, 9300, 10300, 11300][L];
  this.vRival = [0.74, 0.94, 0.99, 1.02][L];     /* velocidad de los rivales (fracción de la nuestra) */
  this.vueltas = [1, 2, 2, 2][L];
  this.giroV = [2.6, 2.8, 3.0, 3.2][L];
  this.empuje = [2, 4.5, 6, 7][L];        /* cuánto empujan las curvas hacia fuera */
  this.reset();
}
miniDefine(MotosGame, {
  titulo: 'Gran Premio de motos',
  intro: ['¡Carrera de motos en el circuito! La moto acelera sola: tú solo giras con las flechas (o tocando a un lado de la pantalla).',
    'En las curvas, la moto se va hacia fuera: ¡gira hacia dentro para no salirte a la hierba! Adelanta a los demás y llega entre los tres primeros.'],
  falloT: '¡Fuera del podio!', falloM: function (g) { return 'Has llegado en el puesto ' + g.puesto + '. Hay que llegar entre los tres primeros.'; },
  finT: '¡Al podio!', finM: function (g) { return 'Has llegado ' + ['primero', 'segundo', 'tercero'][g.puesto - 1] + ' y ganas ' + g.gems() + (g.gems() === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.'); }
});
MotosGame.frases = ['¡Última vuelta!', '¡Adelantamiento!'];
MotosGame.prototype.crearPista = function () {
  var P = new Pista(), L = this.L, k = [0.7, 0.85, 1, 1.1][L];
  P.trozo(5, 40, 5, 0, 0);
  P.trozo(20, 40, 20, 2.6 * k, 0);
  P.trozo(10, 50, 10, 0, 500);
  P.trozo(20, 30, 20, -3.2 * k, 0);
  P.trozo(15, 25, 15, 2.2 * k, -500);
  P.trozo(10, 60, 10, 0, 0);
  P.trozo(20, 45, 20, 3.4 * k, 300);
  P.trozo(15, 20, 15, -2.4 * k, -300);
  P.trozo(10, 40, 10, 0, 0);
  P.trozo(25, 50, 25, 2.8 * k, 0);
  P.trozo(10, 50, 10, 0, 0);
  var n = P.segs.length;
  for (var i = 8; i < n; i += randInt(4, 8)) {
    var lado = pick([-1, 1]);
    P.poner(i, lado * rand(1.5, 2.4), pick(['ruedas', 'cartel', 'ruedas', 'banderin']), { deco: true, v: randInt(0, 1),
      col: pick(['#2f8ff0', '#e8352a', '#16a085', '#8e44ad']), txt: pick(['¡VAMOS!', 'MANOLO', 'GP SELVA', '¡RÁPIDO!']) });
  }
  for (var g = 0; g < 10; g++) P.poner(n - 30 + g * 3, -2.0, 'grada', { deco: true });
  for (var g2 = 0; g2 < 6; g2++) P.poner(20 + g2 * 4, 2.1, 'grada', { deco: true });
  P.poner(2, 0, 'meta', { deco: true });
  return P;
};
MotosGame.prototype.reset = function () {
  this.pista = this.crearPista();
  this.vuelta = 1; this.pos = 2 * SEG + 10; this.x = 0; this.v = 0; this.despl = 0; this.inclina = 0;
  this.puesto = 5; this.puestoDicho = 5; this.tPend = 0; this.cuenta = 3.4; this.choque = 0; this.msg = ''; this.msgT = 0; this.acabado = false;
  /* rivales en la parrilla, delante de nosotros */
  var otros = [], k;
  for (k in CHARS) if (k !== this.p.id) otros.push(k);
  otros = shuffle(otros);
  var cols = ['#2f8ff0', '#16a085', '#f39c12', '#8e44ad', '#2c3e50'];
  this.rivales = [];
  for (var i = 0; i < otros.length; i++) {
    var id = otros[i % otros.length];
    this.rivales.push({ id: id, nombre: CHARS[id].name, col: CHARS[id].color || cols[i], z: this.pos + 220 + i * 240, x: [-0.5, 0.5][i % 2],
      v: 0, vmax: this.vmax * this.vRival * rand(0.94, 1.06), fase: rand(0, 6) });
  }
};
MotosGame.prototype.start = function () { this.cuenta = 3.4; };
MotosGame.prototype.onRetry = function () { this.start(); };
MotosGame.prototype.gems = function () { return this.state === 'fin' ? [5, 3, 2][this.puesto - 1] : 0; };
MotosGame.prototype.largoCarrera = function () { return this.vueltas * this.pista.largo(); };
MotosGame.prototype.label = function () {
  if (this.cuenta > 0) return '¡Atento a la salida!';
  return 'Vuelta ' + Math.min(this.vuelta, this.vueltas) + ' de ' + this.vueltas + ' · Puesto ' + this.puesto + 'º de ' + (this.rivales.length + 1);
};
MotosGame.prototype.frac = function () { return clamp((this.pos - 2 * SEG) / this.largoCarrera(), 0, 1); };
MotosGame.prototype.say = function (m) { this.msg = m; this.msgT = 1.1; };
MotosGame.prototype.anim = function (dt) { this.msgT -= dt; };
MotosGame.prototype.extraHUD = function (c) {
  if (this.state !== 'play') return;
  if (this.cuenta > 0) {
    var n = Math.ceil(this.cuenta - 0.4);
    text(c, n > 0 ? String(n) : '¡YA!', 640, 250, 120, n > 0 ? '#ffd23f' : '#7bd389', { title: true, stroke: '#1b1b1b', strokeW: 10 });
  }
  /* puesto grande */
  c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, 1080, 70, 180, 80, 16); c.fill();
  text(c, this.puesto + 'º', 1150, 110, 56, this.puesto <= 3 ? '#ffd23f' : '#fff', { title: true, stroke: '#000', strokeW: 6 });
};
MotosGame.prototype.step = function (dt) {
  var P = this.pista, Lp = P.largo();
  if (this.cuenta > 0) {
    var antes = Math.ceil(this.cuenta - 0.4);
    this.cuenta -= dt;
    var ahora = Math.ceil(this.cuenta - 0.4);
    if (ahora !== antes) { if (ahora > 0) Sound.drum(); else Sound.ok(); }
    return;
  }
  var seg = P.en(this.pos), fuera = Math.abs(this.x) > 1.05;
  this.choque = Math.max(0, this.choque - dt);
  var obj = this.vmax * (fuera ? 0.45 : 1) * (this.choque > 0 ? 0.6 : 1);
  this.v += (obj - this.v) * Math.min(1, dt * (this.v < obj ? 0.7 : 2.5));
  this.pos += this.v * dt;
  var d = direccion(), vf = this.v / this.vmax;
  this.x += d * this.giroV * dt * (0.4 + 0.6 * vf);
  this.x -= seg.curva * 0.0016 * (this.v / 1000) * dt * this.empuje;
  this.x = clamp(this.x, -2.0, 2.0);
  this.inclina += ((d * 0.32 + seg.curva * 0.06 * vf) - this.inclina) * Math.min(1, dt * 5);
  /* el fondo gira con las curvas, pero despacio (si va rápido, marea) */
  this.despl += seg.curva * this.v * dt * 0.00003;
  if (fuera && Math.random() < dt * 10) Particles.burst(rand(560, 720), 690, '#7cbf4a', 3);
  /* rivales: siguen su línea y frenan un poco en las curvas */
  var delante = 0, i, r;
  for (i = 0; i < this.rivales.length; i++) {
    r = this.rivales[i];
    var rs = P.en(r.z), rObj = r.vmax * (1 - Math.min(0.25, Math.abs(rs.curva) * 0.05));
    r.v += (rObj - r.v) * Math.min(1, dt * 0.8);
    r.z += r.v * dt;
    var lineaObj = clamp(-rs.curva * 0.12, -0.6, 0.6) + Math.sin(this.t * 0.4 + r.fase) * 0.25;
    r.x += (lineaObj - r.x) * Math.min(1, dt * 0.8);
    /* choque con un rival que tenemos justo delante */
    var dz = r.z - this.pos;
    if (dz > 0 && dz < 160 && Math.abs(r.x - this.x) < 0.28 && this.choque <= 0) {
      this.choque = 0.8; this.v *= 0.7; this.shake = 0.4; Sound.bad(); this.x += this.x < r.x ? -0.25 : 0.25;
    }
    if (r.z > this.pos) delante++;
  }
  var nuevo = 1 + delante;
  /* solo se celebra un adelantamiento que dura (no los que se pierden enseguida) */
  if (nuevo < this.puestoDicho) {
    this.tPend += dt;
    if (this.tPend > 0.8) { Sound.gem(); this.say('¡Adelantamiento!'); this.puestoDicho = nuevo; this.tPend = 0; }
  } else { this.tPend = 0; if (nuevo > this.puestoDicho) this.puestoDicho = nuevo; }
  this.puesto = nuevo;
  /* vueltas */
  var v = Math.floor((this.pos - 2 * SEG) / Lp) + 1;
  if (v !== this.vuelta) {
    this.vuelta = v;
    if (v === this.vueltas && v > 1) { this.say('¡Última vuelta!'); Voz.decir(['¡Última vuelta!']); }
  }
  if (this.pos - 2 * SEG >= this.largoCarrera()) {
    if (this.puesto <= 3) this.win(); else this.lose();
  }
};
MotosGame.prototype.world = function (c) {
  var t = this.t, P = this.pista;
  fondoLejano(c, this.despl * 600, '#3f8fe0', '#bfe3ff', [
    { col: '#a9bdd0', alto: 200, v: 0.15, f1: 2, f2: 3 }]);
  nubes(c, this.despl * 300, t);
  fondoCircuito(c, this.despl * 600, t);
  c.fillStyle = "#55a338"; c.fillRect(0, HORIZONTE, W, H - HORIZONTE);
  var lista = P.dibujar(c, this.pos, this.x * ANCHO, CAM_H * 0.8, function (c, s, p1, p2) {
    var claro = s.franja;
    pintarTramo(c, p1, p2, claro ? '#5aa83c' : '#51a036', claro ? '#e8352a' : '#ffffff', claro ? '#6b6f78' : '#676b74', claro ? '#ffffff' : null, 1.1);
  });
  /* rivales: se dibujan con las cosas, a su distancia */
  var Lp = P.largo();
  for (var i = 0; i < this.rivales.length; i++) {
    var r = this.rivales[i], dz = r.z - this.pos;
    if (dz <= 60 || dz > VISTA * SEG) continue;
    var sg = P.en(r.z);
    if (sg.oculto || !sg.v1) continue;
    var frac = (r.z % SEG) / SEG, sx = sg.v1.sx + (sg.v2.sx - sg.v1.sx) * frac, sy = sg.v1.sy + (sg.v2.sy - sg.v1.sy) * frac;
    var sw = sg.v1.sw + (sg.v2.sw - sg.v1.sw) * frac, esc = (sg.v1.esc + (sg.v2.esc - sg.v1.esc) * frac) * W / 2;
    lista.push({ o: { tipo: 'rival', r: r }, x: sx + sw * r.x, y: sy, esc: esc, clip: sg.clip, dz: dz });
  }
  lista.sort(function (a, b) { return (a.y || 0) - (b.y || 0); });
  dibujarCosas(c, lista, t, function (c, o, x, y, esc, t) {
    if (o.tipo === 'rival') drawMotoAtras(c, x, y, esc * 2.4, { id: o.r.id, color: o.r.col, t: t + o.r.fase, inclina: Math.sin(t * 2 + o.r.fase) * 0.05 });
    else drawCosaJardin(c, o, x, y, o.tipo === 'meta' ? esc : esc * 2.2, t);
  });
  drawMotoAtras(c, 640, 700, 1.25, { id: this.p.id, color: CHARS[this.p.id].color || '#e8352a', inclina: this.inclina, t: t });
  if (this.msgT > 0) text(c, this.msg, 640, 210, 52, '#fff', { title: true, stroke: '#1b1b1b', strokeW: 8 });
  if (this.state === 'play' && this.L <= 1) {
    c.globalAlpha = 0.35;
    text(c, '◀', 60, 560, 70, '#fff', { stroke: '#000', strokeW: 6 }); text(c, '▶', 1220, 560, 70, '#fff', { stroke: '#000', strokeW: 6 });
    c.globalAlpha = 1;
  }
};

/* Se juntan con los demás. */
(function () {
  var mas = { buggy: BuggyGame, motos: MotosGame };
  for (var k in mas) MINIJUEGOS[k] = mas[k];
})();
