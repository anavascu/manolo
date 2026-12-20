'use strict';
/* =====================================================================
   EFECTO 3D COMÚN DE LOS MINIJUEGOS
   - Volumen: los personajes y los animales se dibujan aparte y se les pone luz por arriba a la
     derecha y sombra por abajo a la izquierda (como el T-Rex).
   - Piezas de escenario con profundidad: cielo con rayos de sol, montes con bruma, nubes con
     volumen, suelo que se aleja y plantas en primer plano.
   No cambia nada de cómo se juega: solo cómo se ve.
   ===================================================================== */

var VOLUMEN = false;               /* solo mientras se dibuja un minijuego */
var VOL_LIENZOS = [], VOL_N = 0;
function resVolumen() { return clamp(view.dpr * view.scale, 1, 2); }
/* Dibuja algo con volumen. (x0,y0)-(x1,y1) es la caja que ocupa, relativa a (x, y). */
function conVolumen(c, x, y, x0, y0, x1, y1, dibuja, o) {
  o = o || {};
  if (LIGERO) { c.save(); c.translate(x, y); dibuja(c); c.restore(); return; }
  var R = resVolumen(), w = Math.ceil((x1 - x0) * R), h = Math.ceil((y1 - y0) * R);
  if (w < 2 || h < 2 || w > 2400 || h > 2400) { c.save(); c.translate(x, y); dibuja(c); c.restore(); return; }
  var i = VOL_N++ % 8, cv = VOL_LIENZOS[i];
  if (!cv) cv = VOL_LIENZOS[i] = document.createElement('canvas');
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  var k = cv.getContext('2d');
  k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1;
  k.clearRect(0, 0, w + 2, h + 2);
  k.setTransform(R, 0, 0, R, -x0 * R, -y0 * R);
  dibuja(k);
  k.setTransform(1, 0, 0, 1, 0, 0);
  k.globalCompositeOperation = 'source-atop';
  /* luz por arriba a la derecha y sombra abajo; y los lados, el izquierdo más oscuro (parece redondo) */
  var cx = (-x0) * R, cy = (-y0) * R, ah = (y1 - y0) * R;
  var g = k.createLinearGradient(cx + w * 0.12, cy - ah * 0.78, cx - w * 0.08, cy);
  g.addColorStop(0, 'rgba(255,244,215,' + (o.luz === undefined ? 0.34 : o.luz) + ')'); g.addColorStop(0.4, 'rgba(255,244,215,0)');
  g.addColorStop(0.55, 'rgba(25,12,35,0)'); g.addColorStop(1, 'rgba(25,12,35,' + (o.sombra === undefined ? 0.42 : o.sombra) + ')');
  k.fillStyle = g; k.fillRect(0, 0, w, h);
  var g2 = k.createLinearGradient(cx - w * 0.16, 0, cx + w * 0.16, 0);
  g2.addColorStop(0, 'rgba(25,12,35,0.28)'); g2.addColorStop(0.45, 'rgba(25,12,35,0)'); g2.addColorStop(0.7, 'rgba(255,244,215,0)'); g2.addColorStop(1, 'rgba(255,244,215,0.16)');
  k.fillStyle = g2; k.fillRect(0, 0, w, h);
  k.globalCompositeOperation = 'source-over';
  c.drawImage(cv, 0, 0, w, h, x + x0, y + y0, w / R, h / R);
}
/* Envuelve una función de dibujo global para que, dentro de los minijuegos, salga con volumen. */
function darVolumen(nombre, caja, siempre) {
  var plano = window[nombre];
  if (!plano || plano.conVolumen) return;
  var nueva = function () {
    var a = arguments, c = a[0];
    if (!(VOLUMEN || siempre) || c !== ctx) return plano.apply(this, a);
    var b = caja.apply(null, a), self = this;
    var args = Array.prototype.slice.call(a);
    conVolumen(c, b[0], b[1], b[2], b[3], b[4], b[5], function (k) {
      args[0] = k; args[b[6]] = 0; args[b[7]] = 0; plano.apply(self, args);
    }, b[8]);
  };
  nueva.conVolumen = true; nueva.plano = plano;
  window[nombre] = nueva;
}
/* Cajas: [x, y, x0, y0, x1, y1, índice del argumento x, índice del argumento y]. */
darVolumen('drawCharacter', function (c, id, x, y, s) { return [x, y, -125 * s, -265 * s, 125 * s, 40 * s, 2, 3]; });
darVolumen('drawVecino', function (c, id, x, y, s) { return [x, y, -125 * s, -265 * s, 125 * s, 40 * s, 2, 3]; });
/* Manolo sale con volumen en todas partes (tablero, preguntas, adivinanzas…), no solo en los minijuegos. */
darVolumen('drawManolo', function (c, x, y, s) { return [x, y, -62 * s, -165 * s, 62 * s, 54 * s, 1, 2, { luz: 0.3, sombra: 0.26 }]; }, true);
darVolumen('drawPuppy', function (c, x, y, s) { return [x, y, -60 * s, -75 * s, 60 * s, 16 * s, 1, 2]; });
darVolumen('drawCrab', function (c, x, y, s) { return [x, y, -64 * s, -64 * s, 64 * s, 14 * s, 1, 2]; });
darVolumen('drawPenguin', function (c, x, y, s) { return [x, y, -34 * s, -70 * s, 34 * s, 12 * s, 1, 2]; });
darVolumen('drawSnowman', function (c, x, y, s) { return [x, y, -40 * s, -95 * s, 40 * s, 10 * s, 1, 2]; });
darVolumen('drawFish', function (c, x, y, dir, s) { return [x, y, -50 * s, -30 * s, 50 * s, 30 * s, 1, 2]; });
darVolumen('drawLizard', function (c, x, y, ang, s) { return [x, y, -90 * s, -90 * s, 90 * s, 90 * s, 1, 2]; });
darVolumen('drawPine', function (c, x, y, s) { return [x, y, -80 * s, -200 * s, 80 * s, 20 * s, 1, 2]; });
darVolumen('drawJelly', function (c, x, y, s) { return [x, y, -55 * s, -65 * s, 55 * s, 85 * s, 1, 2]; });
darVolumen('drawConstantina', function (c, x, y, s) { return [x, y, -110 * s, -290 * s, 110 * s, 30 * s, 1, 2]; });
darVolumen('drawWerewolf', function (c, x, y, s) { return [x, y, -160 * s, -330 * s, 160 * s, 30 * s, 1, 2]; });
darVolumen('drawSkeleton', function (c, x, y, s) { return [x, y, -150 * s, -320 * s, 150 * s, 30 * s, 1, 2]; });
darVolumen('drawCroc', function (c, x, y) { return [x, y, -150, -70, 150, 45, 1, 2]; });
darVolumen('drawPumpkin', function (c, x, y, s) { return [x, y, -40 * s, -50 * s, 40 * s, 10 * s, 1, 2]; });

/* Los minijuegos activan el volumen mientras se dibujan. */
function activarVolumenMinijuegos() {
  for (var k in MINIJUEGOS) {
    var P = MINIJUEGOS[k].prototype;
    if (!P.hasOwnProperty('draw') || P.draw.conVolumen) continue;
    (function (P, d) {
      P.draw = function (c) { VOLUMEN = true; try { d.call(this, c); } finally { VOLUMEN = false; } };
      P.draw.conVolumen = true;
    })(P, P.draw);
  }
}

/* ---------- Piezas de escenario ---------- */
/* Cielo en degradado con el sol, su brillo y rayos que se mueven despacio. */
function cielo3D(c, arriba, abajo, alto, sol, t) {
  var g = c.createLinearGradient(0, 0, 0, alto);
  g.addColorStop(0, arriba); g.addColorStop(1, abajo);
  c.fillStyle = g; c.fillRect(0, 0, W, alto);
  if (!sol) return;
  var sg = c.createRadialGradient(sol.x, sol.y, 6, sol.x, sol.y, sol.r || 260);
  sg.addColorStop(0, 'rgba(255,252,225,1)'); sg.addColorStop(0.16, 'rgba(255,240,190,0.8)'); sg.addColorStop(1, 'rgba(255,235,180,0)');
  c.fillStyle = sg; c.fillRect(sol.x - 300, sol.y - 300, 600, 600);
  if (sol.rayos === false || LIGERO) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (var r = 0; r < 7; r++) {
    var a = (sol.ang || 1.9) + (r - 3) * 0.22 + Math.sin((t || 0) * 0.3 + r) * 0.03, al = 0.04 + 0.025 * Math.sin((t || 0) * 0.7 + r * 2);
    c.fillStyle = 'rgba(255,235,180,' + al + ')';
    c.beginPath(); c.moveTo(sol.x, sol.y);
    c.lineTo(sol.x + Math.cos(a - 0.05) * 1300, sol.y + Math.sin(a - 0.05) * 1300);
    c.lineTo(sol.x + Math.cos(a + 0.05) * 1300, sol.y + Math.sin(a + 0.05) * 1300); c.closePath(); c.fill();
  }
  c.restore();
}
/* Capas de montes/colinas. capas: [{y, alto, col1, col2, f, v}], con bruma entre ellas. despl mueve las capas (parallax). */
function montes3D(c, capas, despl, bruma) {
  for (var i = 0; i < capas.length; i++) {
    var L = capas[i], off = (despl || 0) * (L.v || 0), g = c.createLinearGradient(0, L.y - L.alto, 0, L.y + 20);
    g.addColorStop(0, L.col1); g.addColorStop(1, L.col2);
    c.fillStyle = g; c.beginPath(); c.moveTo(0, H);
    for (var x = 0; x <= W + 20; x += 16) {
      var u = (x + off) * (L.f || 0.006);
      c.lineTo(x, L.y - L.alto * (0.55 + 0.3 * Math.sin(u + i * 1.7) + 0.15 * Math.sin(u * 2.7 + i)));
    }
    c.lineTo(W, H); c.closePath(); c.fill();
    if (bruma && i < capas.length - 1) {
      var bz = c.createLinearGradient(0, L.y - L.alto * 0.5, 0, L.y + 30);
      bz.addColorStop(0, 'rgba(' + bruma + ',0)'); bz.addColorStop(1, 'rgba(' + bruma + ',0.3)');
      c.fillStyle = bz; c.fillRect(0, L.y - L.alto * 0.5, W, L.alto * 0.5 + 30);
    }
  }
}
/* Nube con volumen: parte de arriba iluminada y la de abajo en sombra. */
function nube3D(c, x, y, s, col, sombra) {
  c.save(); c.translate(x, y); c.scale(s, s);
  var bolas = [[-50, 6, 34], [-18, -14, 40], [22, -8, 36], [52, 8, 28], [0, 12, 40]];
  c.fillStyle = sombra || 'rgba(170,185,210,0.9)';
  for (var i = 0; i < bolas.length; i++) { ellipse(c, bolas[i][0] + 3, bolas[i][1] + 6, bolas[i][2], bolas[i][2] * 0.8); c.fill(); }
  c.fillStyle = col || '#ffffff';
  for (var j = 0; j < bolas.length; j++) { ellipse(c, bolas[j][0], bolas[j][1], bolas[j][2], bolas[j][2] * 0.78); c.fill(); }
  c.restore();
}
/* Suelo que se aleja: degradado y filas de matas/piedrecitas que pasan más despacio a lo lejos. */
function suelo3D(c, y0, y1, colLejos, colCerca, despl, o) {
  o = o || {};
  var g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, colLejos); g.addColorStop(1, colCerca);
  c.fillStyle = g; c.fillRect(0, y0, W, y1 - y0);
  var filas = o.filas || 6;
  for (var r = 0; r < filas; r++) {
    var u = r / (filas - 1), y = y0 + 4 + Math.pow(u, 1.5) * (y1 - y0 - 8), vel = 0.4 + 0.6 * u, tam = 0.45 + 0.8 * u;
    var paso = 70 + 60 * u, off = (((despl || 0) * vel) % paso + paso) % paso;
    c.fillStyle = r % 2 ? (o.marca1 || 'rgba(30,70,20,0.35)') : (o.marca2 || 'rgba(170,215,110,0.4)');
    for (var x = -paso; x < W + paso; x += paso) {
      var xx = x - off + (r * 37) % paso;
      if (o.tipo === 'piedra') { ellipse(c, xx, y, 9 * tam, 3.5 * tam); c.fill(); }
      else { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + 4 * tam, y - 11 * tam); c.lineTo(xx + 8 * tam, y); c.closePath(); c.fill(); }
    }
  }
}
/* Plantas oscuras en primer plano, abajo, que pasan deprisa: dan mucha sensación de profundidad. */
function frente3D(c, despl, t, col1, col2, cada) {
  cada = cada || 560;
  var o = (((despl || 0) * 1.6) % cada + cada) % cada;
  for (var i = -1; i < Math.ceil(W / cada) + 1; i++) {
    var x = i * cada - o + 120;
    c.save(); c.translate(x, H + 8);
    for (var f = 0; f < 7; f++) {
      var a = -Math.PI / 2 + (f - 3) * 0.3 + Math.sin((t || 0) * 1.6 + f + i) * 0.03, L = 60 + (f % 3) * 16;
      c.save(); c.rotate(a);
      var g = c.createLinearGradient(0, 0, L, 0); g.addColorStop(0, col1 || '#16300f'); g.addColorStop(1, col2 || '#2f5a1c');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.5, -14, L, 2); c.quadraticCurveTo(L * 0.5, 11, 0, 0); c.fill();
      c.restore();
    }
    c.restore();
  }
}
/* Luz ambiente y bordes algo más oscuros (se pone al final del dibujo del mundo). */
function luz3D(c, tono, fuerza) {
  if (LIGERO) return;
  var vg = c.createRadialGradient(640, 360, 340, 640, 380, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(' + (tono || '20,10,0') + ',' + (fuerza || 0.32) + ')');
  c.fillStyle = vg; c.fillRect(-20, -20, W + 40, H + 40);
}
/* Sombra en el suelo de algo que está a cierta altura (se aclara y encoge al subir). */
function sombra3D(c, x, y, rx, alto) { sombraBlanda(c, x, y, rx, rx * 0.25, alto || 0); }
/* Bloque con volumen: cara de arriba, de delante y lateral (para muelles, cajas, tarimas…). */
function bloque3D(c, x, y, w, h, fondo, col, colArriba, colLado) {
  c.fillStyle = colArriba || shade(col, 0.25);
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + fondo * 0.6, y - fondo * 0.5); c.lineTo(x + w + fondo * 0.6, y - fondo * 0.5); c.lineTo(x + w, y); c.closePath(); c.fill();
  c.fillStyle = colLado || shade(col, -0.3);
  c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + fondo * 0.6, y - fondo * 0.5); c.lineTo(x + w + fondo * 0.6, y + h - fondo * 0.5); c.lineTo(x + w, y + h); c.closePath(); c.fill();
  c.fillStyle = col; c.fillRect(x, y, w, h);
}

/* ---------- Fondos que se repiten, guardados como imagen (para que vayan fluidos en la tele) ----------
   Una "tira" es un trozo de fondo que se repite cada P píxeles. Se dibuja una sola vez en un lienzo
   aparte y luego, en cada fotograma, solo se copia desplazada (mucho más rápido que redibujarla). */
function tiraNueva(P0, y0, h, dibuja) {
  /* las tiras estrechas se hacen más anchas (varias repeticiones) para copiar menos veces */
  var veces = Math.max(1, Math.ceil(420 / P0)), P = P0 * veces;
  var R = resVolumen(), cv = document.createElement('canvas'), extra = 4;
  cv.width = Math.ceil((P + extra) * R); cv.height = Math.ceil(h * R);
  var k = cv.getContext('2d');
  k.setTransform(R, 0, 0, R, 0, -y0 * R);
  /* se dibuja el contenido varias veces, desplazado un periodo, para que los bordes empalmen */
  for (var m = -1; m <= veces; m++) { k.save(); k.translate(m * P0, 0); dibuja(k); k.restore(); }
  return { cv: cv, P: P, y0: y0, h: h, R: R, extra: extra };
}
function tiraDibujar(c, tira, despl) {
  var P = tira.P, o = ((despl % P) + P) % P;
  for (var x = -o; x < W; x += P) c.drawImage(tira.cv, 0, 0, tira.cv.width, tira.cv.height, x, tira.y0, P + tira.extra, tira.h);
}
/* Caché de tiras por nombre; se rehace si cambia la resolución de la pantalla. */
var TIRAS = {};
function tira(nombre, P, y0, h, dibuja) {
  var t = TIRAS[nombre];
  if (!t || t.R !== resVolumen()) t = TIRAS[nombre] = tiraNueva(P, y0, h, dibuja);
  return t;
}

activarVolumenMinijuegos();
