'use strict';
/* Tablero: un camino de losas amarillas que serpentea por la selva hasta el cristal mágico del centro,
   con dos pergaminos a los lados (jugadores a la izquierda, reglas y dado a la derecha). */

var NUM_CASILLAS = 24;
var BOARD_C = { x: 640, y: 360 };
var RETROCESO_FALLO = 3;
/* Los niños solo retroceden 1 casilla al fallar (un minijuego o la pregunta); Mami y Papi, más. */
function esAdulto(p) { return nivelDe(p) >= 3; }
function retrocesoDe(p) { return esAdulto(p) ? RETROCESO_FALLO : 1; }
var TIPOS = {
  trex: { nombre: 'Pesadilla Jurásica', color: '#5f8f2f', borde: '#2f5214' },
  cachorros: { nombre: '¡Al rescate!', color: '#2f73c4', borde: '#163e70' },
  esqui: { nombre: 'Pista roja en Crozet', color: '#8fc0e6', borde: '#3f6f96' },
  pesca: { nombre: 'Pesca Pesca', color: '#1fa59a', borde: '#0e5a54' },
  lagartijas: { nombre: 'Caza lagartijas', color: '#a7c43a', borde: '#5c6e14' },
  cangrejos: { nombre: 'Cangrejeros', color: '#f0a04b', borde: '#8a5318' },
  halloween: { nombre: 'Pesadilla en Halloween', color: '#6a3d9a', borde: '#331a52' },
  natacion: { nombre: 'Gran Travesía a Nado', color: '#29b6f6', borde: '#0b5f8a' },
  bici: { nombre: 'Bici Loca en el Pumptrack', color: '#57606f', borde: '#2f3542' },
  patinaje: { nombre: 'Patines en Nochebuena', color: '#f1f6ff', borde: '#7f8fa6' },
  ballet: { nombre: 'Ballet con Constantina', color: '#f78fb3', borde: '#a83f6b' },
  bolas: { nombre: 'Guerra de Bolas de Nieve', color: '#cfe6fb', borde: '#4a78a8' },
  jungla: { nombre: 'George de la jungla', color: '#3f9b4f', borde: '#1f5a2a' },
  piratas: { nombre: '¡Torpedos a babor!', color: '#2c3e50', borde: '#0e151c' },
  carrera: { nombre: 'Ready, set, go!', color: '#f2b632', borde: '#8a6510' },
  trilero: { nombre: 'Los tres cocos', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  adivinanzas: { nombre: 'Las adivinanzas de Manolo', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  detective: { nombre: '¿Quién se llevó el cristal?', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  loro: { nombre: 'El loro repite', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  cambio: { nombre: '¿Qué ha cambiado?', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  sorpresa: { nombre: '¡Sorpresa!', corto: 'Puede pasar de todo', color: '#f1c40f', borde: '#9a7d0a', sorpresa: true },
  arenas: { nombre: 'Arenas movedizas', corto: 'Retrocedes 3', color: '#c0392b', borde: '#6e1a12', trampa: true },
  monos: { nombre: 'Monos traviesos', corto: 'Pierdes 2 gemas', color: '#c0392b', borde: '#6e1a12', trampa: true },
  lianas: { nombre: 'Lianas enredadas', corto: 'Pierdes un turno', color: '#c0392b', borde: '#6e1a12', trampa: true }
};
var RIMAS = {
  trex: [
    'Tiembla el suelo, cruje el pino: ¡un T-Rex hambriento viene en tu camino!',
    'Un rugido en la espesura: ¡corre y salta con bravura!',
    'Dientes grandes, pasos de gigante: ¡salta los troncos y sigue adelante!'
  ],
  cachorros: [
    'La tormenta sopla sin parar: ¡a los cachorros tienes que salvar!',
    'Del cielo caen perritos con paraguas de colores: ¡atrápalos, rescatadores!',
    'Ladridos se oyen en la montaña: ¡rescátalos con valor y maña!'
  ],
  esqui: [
    'Nieve blanca, viento helado: ¡baja la montaña con cuidado!',
    'Pinos verdes por aquí y por allá: ¡esquívalos y la meta llegará!',
    'Copos que bailan al compás: ¡esquía rápido y no mires atrás!'
  ],
  pesca: ['En el estanque de Cessy algo se mueve: ¡saca la caña y pesca lo que se pueda!',
    'Peces de plata, peces de oro: ¡pesca deprisa y llena el tesoro!'],
  lagartijas: ['Al sol de la pared, lagartijas a montones: ¡atrápalas con reflejos de campeones!',
    'Corre la lagartija, rápida y lista: ¡no la pierdas de vista!'],
  cangrejos: ['Entre las rocas de la playa, cangrejos van y vienen: ¡cógelos cuando se detienen!',
    'Pinzas arriba, pinzas abajo: ¡llenar el cubo es tu trabajo!'],
  halloween: ['Aúlla el lobo, cruje el hueso: ¡corre a casa y no pierdas el seso!',
    'Noche de calabazas y de miedo: ¡huye del esqueleto con el corazón en un dedo!'],
  natacion: ['Olas azules, medusas al pasar: ¡brazada a brazada tienes que nadar!',
    'Agua salada, la boya a lo lejos: ¡nada sin miedo y esquiva los reflejos!'],
  bici: ['Sube y baja, baja y sube: ¡pedalea por el pumptrack hasta la nube!',
    'Ruedas que vuelan sobre la tierra: ¡bombea en las bajadas y gana la carrera!'],
  patinaje: ['Nieve y luces en Nochebuena: ¡patina sobre el hielo y recoge la cena!',
    'Campanas suenan, el hielo brilla: ¡recoge regalos sin perder la silla!'],
  ballet: ['Constantina da una palmada: ¡a bailar sin perder la pisada!',
    'Un, dos, tres, y una pirueta: ¡sigue el ritmo como una cometa!'],
  bolas: ['Nieve blanda, nieve fría: ¡derriba al muñeco con puntería!',
    'Aprieta fuerte, suelta ya: ¡la bola de nieve volando va!'],
  jungla: ['Liana va y liana viene: ¡suelta a tiempo, que el río te tiene!',
    'Cocodrilos en el río, mucho ojo, ¡qué lío!: ¡vuela de liana en liana con mucho brío!'],
  piratas: ['Banderas negras en el mar: ¡con tus torpedos los vas a hundir sin dudar!',
    '¡Piratas a la vista, capitán!: apunta bien y a pique se irán.'],
  carrera: ['Preparados, listos… ¡ya!: ¡pulsa rápido y la medalla llegará!',
    'Cien metros, pista roja: ¡corre veloz y que nadie te coja!'],
  trilero: ['Tres cocos y un cristal escondido: ¡no lo pierdas de vista, que se ha movido!',
    'Gira que gira, mezcla que mezcla: ¡mira bien dónde se esconde la gema!'],
  adivinanzas: ['Adivina, adivinanza: ¡piensa bien y avanza!',
    'Manolo tiene una pregunta curiosa: ¡adivina qué es la cosa!'],
  detective: ['¡Alguien se ha llevado el cristal! Escucha las pistas, detective, y atrapa al ladrón.',
    'Sombreros, gafas y bufandas: ¡descubre al ladrón entre la banda!'],
  loro: ['El loro toca y tú repites: ¡mira y escucha, y no te despistes!',
    'Pom, pom, pom, suenan los tambores: ¡repite la canción de los colores!'],
  cambio: ['Mira, mira con atención: ¡algo cambiará en un rincón!',
    'Ojos abiertos, memoria despierta: ¡descubre qué ha cambiado y acierta!'],
  arenas: ['El suelo se hunde, la arena te traga: ¡retrocede 3 casillas deprisa!',
    'Arena que traga, arena que hunde: ¡retrocede 3 casillas y no te hundas!'],
  monos: ['Monos traviesos bajan de la palmera: ¡se llevan 2 gemas a la carrera!',
    '¡Uh, uh, ah, ah! Los monos saltan sin parar… ¡y 2 gemas te van a quitar!'],
  lianas: ['Las lianas se enredan en tus pies: ¡pierdes el próximo turno, ya lo ves!',
    'Una liana verde te ata sin piedad: un turno quieto te vas a quedar.'],
  fallo: ['La selva hoy ha podido más: ¡retrocede 3 casillas y vuelve a intentarlo después!',
    'Tres intentos y no pudo ser: 3 casillas atrás… ¡la próxima vas a vencer!'],
  falloPeque: ['La selva hoy ha podido más: ¡una casilla atrás, y a intentarlo después!',
    'Tres intentos y no pudo ser: una casilla atrás… ¡la próxima vas a vencer!'],
  malPeque: ['¡Casi, casi! Un pasito atrás, ¡y a la próxima lo conseguirás!',
    'No pasa nada, aventurero: una casilla atrás y sigue el sendero.'],
  mal: [
    'La selva no te deja pasar: a tu casilla debes regresar.',
    'Esta vez no ha podido ser: ¡vuelve atrás y a intentarlo otra vez!'
  ]
};

/* Camino: curva suave (Catmull-Rom) que pasa por estos puntos y termina en el centro. */
var CAMINO = [
  [372, 652], [368, 540], [404, 472], [366, 392], [378, 262], [420, 140], [516, 84], [604, 142],
  [694, 84], [792, 96], [868, 156], [914, 246], [862, 326], [914, 414], [904, 540], [842, 636],
  [734, 644], [642, 598], [546, 640], [466, 584], [492, 490], [528, 410], [490, 304], [550, 214],
  [662, 198], [764, 250], [794, 362], [742, 466], [640, 474], [640, 360]
];
var RIO = [[290, 470], [330, 460], [356, 430], [400, 430], [440, 418], [470, 380], [520, 350], [548, 320]];
function catmull(p0, p1, p2, p3, t) {
  var t2 = t * t, t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}
function buildPath(n) {
  var P = CAMINO, dense = [], acc = [0], seg = 40;
  for (var i = 0; i < P.length - 1; i++) {
    var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (var s = 0; s < seg; s++) dense.push(catmull(p0, p1, p2, p3, s / seg));
  }
  dense.push(P[P.length - 1]);
  for (var j = 1; j < dense.length; j++) acc.push(acc[j - 1] + Math.hypot(dense[j][0] - dense[j - 1][0], dense[j][1] - dense[j - 1][1]));
  var total = acc[acc.length - 1];
  function at(d) {
    var k = 0;
    while (k < dense.length - 2 && acc[k + 1] < d) k++;
    var a = (d - acc[k]) / ((acc[k + 1] - acc[k]) || 1);
    return { x: lerp(dense[k][0], dense[k + 1][0], a), y: lerp(dense[k][1], dense[k + 1][1], a),
      ang: Math.atan2(dense[k + 1][1] - dense[k][1], dense[k + 1][0] - dense[k][0]) };
  }
  var pts = [];
  for (var q = 0; q <= n; q++) pts.push(at(total * q / (n + 1.15)));
  pts.push({ x: BOARD_C.x, y: BOARD_C.y, ang: 0, centro: true });
  return { pts: pts, dense: dense, acc: acc, total: total, at: at };
}

var PRUEBAS = ['trex', 'cachorros', 'esqui', 'pesca', 'lagartijas', 'cangrejos', 'halloween', 'natacion', 'bici', 'patinaje', 'ballet',
  'bolas', 'jungla', 'piratas', 'carrera'];
/* Casillas de enigma (moradas): pruebas para pensar. Una de cada tres pruebas del camino es un enigma. */
var ENIGMAS = ['trilero', 'adivinanzas', 'detective', 'loro', 'cambio'];
/* ---------- Partida guardada (en el propio aparato: tele, móvil u ordenador) ---------- */
var Guardado = {
  clave: 'manolo_partida',
  guardar: function (g, turno) {
    var ps = [];
    for (var i = 0; i < g.players.length; i++) {
      var p = g.players[i];
      ps.push({ id: p.id, name: p.name, pos: p.pos, gems: p.gems, recent: p.recent, skip: !!p.skip });
    }
    var d = { v: 1, fecha: Date.now(), turn: turno === undefined ? g.turn : turno, tipos: g.tipos, players: ps, rondas: g.rondas || 0 };
    try { localStorage.setItem(this.clave, JSON.stringify(d)); } catch (e) { /* sin almacenamiento */ }
  },
  leer: function () {
    try {
      var d = JSON.parse(localStorage.getItem(this.clave) || 'null');
      if (!d || d.v !== 1 || !d.players || !d.players.length || !d.tipos) return null;
      for (var i = 0; i < d.players.length; i++) if (!CHARS[d.players[i].id]) return null;
      return d;
    } catch (e) { return null; }
  },
  borrar: function () { try { localStorage.removeItem(this.clave); } catch (e) { /* nada */ } },
  cargar: function () {
    var d = this.leer();
    if (!d) return null;
    for (var i = 0; i < d.players.length; i++) if (!d.players[i].recent) d.players[i].recent = [];
    return { players: d.players, turn: d.turn % d.players.length, path: buildPath(NUM_CASILLAS), tipos: d.tipos, rondas: d.rondas || 0 };
  }
};

function createGame(ids) {
  var players = ids.map(function (id) { return { id: id, name: CHARS[id].name, pos: 0, gems: 0, recent: [], skip: false }; });
  /* Casillas trampa: 5, separadas entre sí, nunca en la primera ni en la última. */
  var cand = [], traps = {}, chosen = [];
  for (var c = 3; c <= NUM_CASILLAS - 1; c++) cand.push(c);
  cand = shuffle(cand);
  for (var i = 0; i < cand.length && chosen.length < 5; i++) {
    var ok = true;
    for (var j = 0; j < chosen.length; j++) if (Math.abs(chosen[j] - cand[i]) < 3) ok = false;
    if (ok) chosen.push(cand[i]);
  }
  var trapKinds = shuffle(['arenas', 'monos', 'lianas']).concat(shuffle(['arenas', 'monos', 'lianas']));
  for (var k = 0; k < chosen.length; k++) traps[chosen[k]] = trapKinds[k];
  /* Casillas sorpresa (doradas): 3, lejos de las trampas */
  var sorp = 0;
  for (var z = 0; z < cand.length && sorp < 3; z++) {
    var c2 = cand[cand.length - 1 - z], lejos = !traps[c2] && c2 >= 2 && c2 <= NUM_CASILLAS - 2;
    for (var y = -1; y <= 1; y++) if (traps[c2 + y]) lejos = false;
    if (lejos) { traps[c2] = 'sorpresa'; sorp++; }
  }
  var tipos = [null], bolsa = [], bolsaE = [], prev = null, ci = randInt(0, 2);
  for (var n = 1; n <= NUM_CASILLAS; n++) {
    if (traps[n]) { tipos.push(traps[n]); continue; }
    var enig = ci++ % 3 === 2, b = enig ? bolsaE : bolsa;
    if (!b.length) { var nueva = shuffle((enig ? ENIGMAS : PRUEBAS).slice()); for (var q = 0; q < nueva.length; q++) b.push(nueva[q]); }
    var kk = b.shift();
    if (kk === prev && b.length) { b.push(kk); kk = b.shift(); }
    tipos.push(kk); prev = kk;
  }
  return { players: players, turn: 0, path: buildPath(NUM_CASILLAS), tipos: tipos };
}

/* ---------- Iconos de las casillas ---------- */
function drawSwirl(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = s * 0.16; c.lineCap = 'round';
  c.beginPath();
  for (var a = 0; a < 13; a += 0.25) {
    var r = s * 0.08 + a * s * 0.065, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8;
    if (a === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
}
function drawBanana(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.rotate(-0.5);
  c.fillStyle = col || '#ffd84a';
  c.beginPath();
  c.arc(0, -s * 0.6, s * 1.05, Math.PI * 0.28, Math.PI * 0.72);
  c.arc(0, -s * 1.1, s * 1.25, Math.PI * 0.67, Math.PI * 0.33, true);
  c.closePath(); c.fill();
  c.strokeStyle = '#6b4a12'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#6b4a12'; rr(c, s * 0.62, -s * 0.18, s * 0.22, s * 0.3, 2); c.fill();
  c.restore();
}
function drawVine(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = s * 0.16; c.lineCap = 'round';
  c.beginPath();
  for (var i = 0; i <= 20; i++) {
    var f = i / 20, px = x - s + f * 2 * s, py = y + Math.sin(f * Math.PI * 3) * s * 0.45;
    if (!i) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.stroke();
  drawLeaf(c, x - s * 0.5, y - s * 0.2, s * 0.6, -1.9, col);
  drawLeaf(c, x + s * 0.2, y + s * 0.3, s * 0.6, 1.3, col);
  drawLeaf(c, x + s * 0.8, y - s * 0.3, s * 0.55, -1.2, col);
}
function drawWaves(c, x, y, s) {
  c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.18; c.lineCap = 'round';
  for (var k = -1; k <= 1; k++) {
    c.beginPath();
    for (var i = 0; i <= 12; i++) { var f = i / 12, px = x - s + f * 2 * s, py = y + k * s * 0.55 + Math.sin(f * Math.PI * 2) * s * 0.18; if (!i) c.moveTo(px, py); else c.lineTo(px, py); }
    c.stroke();
  }
}
function drawBikeIcon(c, x, y, s) {
  c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.15; c.lineCap = 'round';
  ellipse(c, x - s * 0.62, y + s * 0.3, s * 0.42, s * 0.42); c.stroke();
  ellipse(c, x + s * 0.62, y + s * 0.3, s * 0.42, s * 0.42); c.stroke();
  c.beginPath(); c.moveTo(x - s * 0.62, y + s * 0.3); c.lineTo(x - s * 0.1, y - s * 0.3); c.lineTo(x + s * 0.4, y - s * 0.3); c.lineTo(x + s * 0.62, y + s * 0.3);
  c.moveTo(x - s * 0.1, y - s * 0.3); c.lineTo(x, y + s * 0.3); c.lineTo(x + s * 0.4, y - s * 0.3); c.moveTo(x + s * 0.4, y - s * 0.3); c.lineTo(x + s * 0.35, y - s * 0.6); c.stroke();
}
function drawTreeIcon(c, x, y, s) {
  c.fillStyle = '#2e7d32';
  c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.75, y + s * 0.6); c.lineTo(x - s * 0.75, y + s * 0.6); c.closePath(); c.fill();
  c.fillStyle = '#6d4c2f'; c.fillRect(x - s * 0.12, y + s * 0.6, s * 0.24, s * 0.3);
  c.fillStyle = '#e53935'; ellipse(c, x - s * 0.25, y + s * 0.2, s * 0.1, s * 0.1); c.fill();
  c.fillStyle = '#ffd23f'; ellipse(c, x + s * 0.2, y - s * 0.15, s * 0.1, s * 0.1); c.fill(); ellipse(c, x, y - s, s * 0.14, s * 0.14); c.fill();
}
function drawTutu(c, x, y, s) {
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(x - s, y + s * 0.15);
  for (var i = 0; i <= 6; i++) c.lineTo(x - s + i * s / 3, y + s * 0.15 + (i % 2 ? s * 0.35 : 0));
  c.lineTo(x + s * 0.35, y - s * 0.15); c.lineTo(x - s * 0.35, y - s * 0.15); c.closePath(); c.fill();
  c.fillRect(x - s * 0.3, y - s * 0.85, s * 0.6, s * 0.72);
  c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.12;
  c.beginPath(); c.moveTo(x - s * 0.25, y - s * 0.85); c.lineTo(x - s * 0.35, y - s * 1.1); c.moveTo(x + s * 0.25, y - s * 0.85); c.lineTo(x + s * 0.35, y - s * 1.1); c.stroke();
}
function drawSwingIcon(c, x, y, s) {
  c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s * 0.7, y - s); c.lineTo(x + s * 0.2, y + s * 0.3); c.stroke();
  c.fillStyle = '#ffffff'; ellipse(c, x + s * 0.3, y + s * 0.45, s * 0.22, s * 0.22); c.fill();
  c.lineWidth = s * 0.08; c.setLineDash([s * 0.15, s * 0.15]);
  c.beginPath(); c.arc(x - s * 0.7, y - s, s * 1.75, 0.35, 1.25); c.stroke(); c.setLineDash([]);
}
function drawSkullIcon(c, x, y, s) {
  c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - s * 0.8, y + s * 0.2); c.lineTo(x + s * 0.8, y + s * 0.9); c.moveTo(x + s * 0.8, y + s * 0.2); c.lineTo(x - s * 0.8, y + s * 0.9); c.stroke();
  c.fillStyle = '#ffffff'; ellipse(c, x, y - s * 0.25, s * 0.6, s * 0.55); c.fill();
  c.fillRect(x - s * 0.3, y, s * 0.6, s * 0.4);
  c.fillStyle = '#2c3e50'; ellipse(c, x - s * 0.22, y - s * 0.25, s * 0.15, s * 0.17); c.fill(); ellipse(c, x + s * 0.22, y - s * 0.25, s * 0.15, s * 0.17); c.fill();
}
function drawMedalIcon(c, x, y, s) {
  c.fillStyle = '#e74c3c';
  c.beginPath(); c.moveTo(x - s * 0.6, y - s); c.lineTo(x - s * 0.15, y - s); c.lineTo(x + s * 0.15, y); c.lineTo(x - s * 0.25, y); c.closePath(); c.fill();
  c.fillStyle = '#2f73c4';
  c.beginPath(); c.moveTo(x + s * 0.6, y - s); c.lineTo(x + s * 0.15, y - s); c.lineTo(x - s * 0.15, y); c.lineTo(x + s * 0.25, y); c.closePath(); c.fill();
  c.fillStyle = '#ffd23f'; ellipse(c, x, y + s * 0.35, s * 0.55, s * 0.55); c.fill();
  c.strokeStyle = '#8a6510'; c.lineWidth = s * 0.1; c.stroke();
  c.fillStyle = '#8a6510'; setFont(c, s * 0.6, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1', x, y + s * 0.38);
}
function drawCocoIcon(c, x, y, s) {
  c.fillStyle = '#8a5a2e';
  c.beginPath(); c.moveTo(x - s, y + s * 0.6); c.bezierCurveTo(x - s, y - s * 1.1, x + s, y - s * 1.1, x + s, y + s * 0.6); c.closePath(); c.fill();
  c.fillStyle = '#fff6e0'; c.fillRect(x - s, y + s * 0.5, s * 2, s * 0.18);
  c.fillStyle = '#2b160a'; ellipse(c, x - s * 0.25, y - s * 0.35, s * 0.12, s * 0.14); c.fill(); ellipse(c, x + s * 0.25, y - s * 0.35, s * 0.12, s * 0.14); c.fill();
}
function drawLupa(c, x, y, s) {
  c.strokeStyle = '#5d3418'; c.lineWidth = s * 0.32; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + s * 0.3, y + s * 0.3); c.lineTo(x + s * 0.9, y + s * 0.9); c.stroke();
  c.fillStyle = 'rgba(190,230,255,0.85)'; ellipse(c, x - s * 0.15, y - s * 0.15, s * 0.6, s * 0.6); c.fill();
  c.strokeStyle = '#ffe680'; c.lineWidth = s * 0.2; c.stroke();
}
function drawTamboresIcon(c, x, y, s) {
  var cols = ['#e74c3c', '#2f73c4', '#2ecc71', '#f1c40f'], pos = [[0, -0.55], [0.55, 0], [0, 0.55], [-0.55, 0]];
  for (var i = 0; i < 4; i++) { c.fillStyle = cols[i]; ellipse(c, x + pos[i][0] * s, y + pos[i][1] * s, s * 0.36, s * 0.36); c.fill(); }
}
function drawOjo(c, x, y, s) {
  c.fillStyle = '#fff';
  c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x, y - s * 0.95, x + s, y); c.quadraticCurveTo(x, y + s * 0.95, x - s, y); c.closePath(); c.fill();
  c.fillStyle = '#2f73c4'; ellipse(c, x, y, s * 0.4, s * 0.4); c.fill();
  c.fillStyle = '#111'; ellipse(c, x, y, s * 0.2, s * 0.2); c.fill();
}
function drawTipoIcon(c, tipo, x, y, s) {
  if (tipo === 'trex') drawFootprint(c, x, y, s, 'rgba(255,255,255,0.95)');
  else if (tipo === 'cachorros') drawPaw(c, x, y, s, 'rgba(255,255,255,0.95)');
  else if (tipo === 'esqui') drawSnowflake(c, x, y, s * 0.95, '#2f5f8a');
  else if (tipo === 'pesca') drawFish(c, x + s * 0.2, y, 1, s * 0.055, '#ffffff', 0);
  else if (tipo === 'lagartijas') drawLizard(c, x + s * 0.3, y, -0.6, s * 0.05, '#3f6e14', 0, false);
  else if (tipo === 'cangrejos') drawCrab(c, x, y + s * 0.9, s * 0.042, false, 0);
  else if (tipo === 'halloween') drawPumpkin(c, x, y + s * 0.9, s * 0.05, true);
  else if (tipo === 'natacion') drawWaves(c, x, y, s);
  else if (tipo === 'bici') drawBikeIcon(c, x, y, s);
  else if (tipo === 'patinaje') drawTreeIcon(c, x, y, s);
  else if (tipo === 'ballet') drawTutu(c, x, y, s);
  else if (tipo === 'bolas') drawSnowman(c, x, y + s * 1.05, s * 0.028, 0);
  else if (tipo === 'jungla') drawSwingIcon(c, x, y, s);
  else if (tipo === 'piratas') drawSkullIcon(c, x, y, s);
  else if (tipo === 'carrera') drawMedalIcon(c, x, y, s);
  else if (tipo === 'trilero') drawCocoIcon(c, x, y, s);
  else if (tipo === 'adivinanzas') { setFont(c, s * 2.3, true, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffe680'; c.fillText('?', x, y + s * 0.15); }
  else if (tipo === 'detective') drawLupa(c, x, y, s);
  else if (tipo === 'loro') drawTamboresIcon(c, x, y, s);
  else if (tipo === 'cambio') drawOjo(c, x, y, s);
  else if (tipo === 'sorpresa') { drawStar(c, x, y, s * 0.95, '#fff6c8'); setFont(c, s * 1.1, true, true); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9a7d0a'; c.fillText('!', x, y + s * 0.08); }
  else if (tipo === 'arenas') drawSwirl(c, x, y, s, '#ffe2a8');
  else if (tipo === 'monos') drawBanana(c, x - s * 0.1, y + s * 0.9, s * 1.5);
  else if (tipo === 'lianas') drawVine(c, x, y, s * 0.9, '#c4ff8f');
}
function drawTile(c, tipo, x, y, size, ang) {
  var tp = TIPOS[tipo], h = size / 2;
  c.save(); c.translate(x, y); c.rotate(ang || 0);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rr(c, -h + 2, -h + 5, size, size, size * 0.2); c.fill();
  c.fillStyle = tp.color; rr(c, -h, -h, size, size, size * 0.2); c.fill();
  c.strokeStyle = tp.borde; c.lineWidth = tp.enigma ? 5 : 3.5; rr(c, -h, -h, size, size, size * 0.2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.2)'; rr(c, -h + 5, -h + 4, size - 10, size * 0.3, 8); c.fill();
  c.restore();
  drawTipoIcon(c, tipo, x, y, size * 0.26);
}

/* ---------- Capa fija del tablero (se dibuja una vez en un lienzo aparte) ---------- */
var BX = 300, BY = 14, BW = 680, BH = 692;
function boardDeco() {
  var d = { leaves: [], flowers: [], rocks: [] };
  var cols = ['#1d4a17', '#2a6120', '#367a28', '#245419'];
  for (var i = 0; i < 150; i++) d.leaves.push({ x: rand(BX, BX + BW), y: rand(BY, BY + BH), len: rand(26, 60), ang: rand(0, 6.3), col: pick(cols) });
  for (var f = 0; f < 22; f++) d.flowers.push({ x: rand(BX + 30, BX + BW - 30), y: rand(BY + 30, BY + BH - 30), col: pick(['#ff7aa2', '#ffb347', '#ff5e5e', '#f7f0ff']) });
  return d;
}
function nearPath(path, x, y, dist) {
  var d = path.dense;
  for (var i = 0; i < d.length; i += 3) if (Math.abs(d[i][0] - x) < dist && Math.abs(d[i][1] - y) < dist) return true;
  return Math.hypot(x - BOARD_C.x, y - BOARD_C.y) < 95;
}
function strokeDense(c, d, from, to) {
  c.beginPath(); c.moveTo(d[from][0], d[from][1]);
  for (var i = from + 2; i < to; i += 2) c.lineTo(d[i][0], d[i][1]);
  c.lineTo(d[to - 1][0], d[to - 1][1]);
  c.stroke();
}
function drawStaticBoard(c, g) {
  var path = g.path, d = path.dense;
  /* Marco exterior de madera que une las tres partes, como un tablero desplegado. */
  drawJungleBg(c, 0);
  drawWood(c, 6, 4, W - 12, H - 8, 26);
  /* Pergaminos laterales */
  drawScroll(c, 22, 20, 266, H - 40);
  drawScroll(c, 992, 20, 266, H - 40);
  /* Selva del centro */
  c.fillStyle = '#1a0e05'; rr(c, BX - 6, BY - 6, BW + 12, BH + 12, 16); c.fill();
  c.save(); rr(c, BX, BY, BW, BH, 12); c.clip();
  var gg = c.createRadialGradient(640, 360, 40, 640, 360, 520);
  gg.addColorStop(0, '#3f7a2a'); gg.addColorStop(1, '#173a12');
  c.fillStyle = gg; c.fillRect(BX, BY, BW, BH);
  if (!g.deco) g.deco = boardDeco();
  var dc = g.deco;
  for (var i = 0; i < dc.leaves.length; i++) { var l = dc.leaves[i]; drawLeaf(c, l.x, l.y, l.len, l.ang, l.col); }
  /* Río con cascada que baja por la izquierda y cruza bajo el camino */
  c.strokeStyle = '#2a6f9e'; c.lineWidth = 30; c.lineCap = 'round'; c.lineJoin = 'round';
  var rio = RIO;
  c.beginPath(); c.moveTo(rio[0][0], rio[0][1]);
  for (var r = 1; r < rio.length; r++) c.lineTo(rio[r][0], rio[r][1]);
  c.stroke();
  c.strokeStyle = '#4fb3e0'; c.lineWidth = 18; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2; c.setLineDash([10, 14]); c.stroke(); c.setLineDash([]);
  /* Flores y rocas lejos del camino */
  for (var f = 0; f < dc.flowers.length; f++) {
    var fl = dc.flowers[f];
    if (nearPath(path, fl.x, fl.y, 34)) continue;
    for (var pt = 0; pt < 5; pt++) { c.fillStyle = fl.col; ellipse(c, fl.x + Math.cos(pt * 1.256) * 6, fl.y + Math.sin(pt * 1.256) * 6, 5, 5); c.fill(); }
    c.fillStyle = '#ffe066'; ellipse(c, fl.x, fl.y, 3.5, 3.5); c.fill();
  }
  /* Grandes hojas en las esquinas */
  var cs = [[BX, BY, 0.8], [BX + BW, BY, 2.4], [BX, BY + BH, -0.8], [BX + BW, BY + BH, -2.4]];
  for (var q = 0; q < 4; q++) for (var m = -2; m <= 2; m++) drawLeaf(c, cs[q][0], cs[q][1], 96 - Math.abs(m) * 12, cs[q][2] + m * 0.3, m % 2 ? '#2f6b22' : '#3d8a2c');
  /* Camino de losas amarillas */
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 46;
  c.save(); c.translate(3, 5); strokeDense(c, d, 0, d.length); c.restore();
  c.strokeStyle = '#6b4a10'; c.lineWidth = 44; strokeDense(c, d, 0, d.length);
  c.strokeStyle = '#e8b93c'; c.lineWidth = 36; strokeDense(c, d, 0, d.length);
  c.strokeStyle = '#f6d46a'; c.lineWidth = 14; c.save(); c.translate(-2, -3); strokeDense(c, d, 0, d.length); c.restore();
  /* Juntas entre losas */
  c.strokeStyle = '#8a6418'; c.lineWidth = 2.5; c.lineCap = 'butt';
  var step = 19;
  for (var s = step; s < path.total - 40; s += step) {
    var a = path.at(s), nx = -Math.sin(a.ang), ny = Math.cos(a.ang);
    c.beginPath(); c.moveTo(a.x - nx * 17, a.y - ny * 17); c.lineTo(a.x + nx * 17, a.y + ny * 17); c.stroke();
  }
  /* Casillas */
  var pts = path.pts, s0 = pts[0];
  c.fillStyle = '#7a4a1e'; ellipse(c, s0.x, s0.y - 6, 34, 34); c.fill();
  c.strokeStyle = '#ffe08a'; c.lineWidth = 3; ellipse(c, s0.x, s0.y - 6, 34, 34); c.stroke();
  text(c, 'SALIDA', s0.x, s0.y - 6, 13, '#ffe9b0');
  for (var k = 1; k <= NUM_CASILLAS; k++) {
    var p = pts[k];
    drawTile(c, g.tipos[k], p.x, p.y, 52, p.ang);
    c.fillStyle = 'rgba(40,20,5,0.8)'; ellipse(c, p.x + 21, p.y - 21, 11, 11); c.fill();
    text(c, String(k), p.x + 21, p.y - 21, 13, '#fff');
  }
  c.restore();
  c.strokeStyle = '#d4a548'; c.lineWidth = 3; rr(c, BX - 2, BY - 2, BW + 4, BH + 4, 13); c.stroke();
}
function drawScroll(c, x, y, w, h) {
  c.fillStyle = 'rgba(0,0,0,0.4)'; rr(c, x + 4, y + 8, w, h, 10); c.fill();
  var g = c.createRadialGradient(x + w / 2, y + h / 2, 20, x + w / 2, y + h / 2, h * 0.7);
  g.addColorStop(0, '#f7e8c2'); g.addColorStop(1, '#d9b97a');
  c.fillStyle = g; rr(c, x, y, w, h, 10); c.fill();
  c.strokeStyle = '#7a3b10'; c.lineWidth = 3; rr(c, x + 8, y + 8, w - 16, h - 16, 6); c.stroke();
  c.lineWidth = 1.5; rr(c, x + 14, y + 14, w - 28, h - 28, 4); c.stroke();
  var cs = [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]];
  for (var i = 0; i < 4; i++) {
    c.save(); c.translate(cs[i][0], cs[i][1]); c.rotate(Math.PI / 4);
    c.fillStyle = '#7a3b10'; c.fillRect(-9, -9, 18, 18);
    c.fillStyle = '#d4a548'; c.fillRect(-4, -4, 8, 8);
    c.restore();
  }
  c.fillStyle = 'rgba(120,70,20,0.08)';
  for (var m = 0; m < 14; m++) { ellipse(c, x + 30 + (m * 97) % (w - 60), y + 40 + (m * 151) % (h - 80), 18 + (m % 3) * 8, 12); c.fill(); }
}

/* ---------- Escena ---------- */
function BoardScene(game) {
  this.g = game; this.t = 0; this.st = 0;
  this.dieFace = 1; this.dieRot = 0; this.final = 1;
  this.orb = 0; this.orbTarget = 0; this.orbTitle = ''; this.orbMsg = '';
  this.hop = 0; this.steps = 0; this.prevPos = 0; this.backTo = 0; this.needBack = false;
  this.btn = { x: 1025, y: 474, w: 200, h: 76, label: 'TIRAR', color: '#d9822b', size: 38 };
  this.cache = null; this.cacheK = 0;
  this.zoom = 1; this.camX = BOARD_C.x; this.camY = BOARD_C.y; this.fwdTo = 0; this.needFwd = false;
  this.vida = new VidaTablero(this.g);
  this.startTurn();
}
BoardScene.prototype.cur = function () { return this.g.players[this.g.turn]; };
BoardScene.prototype.startTurn = function () {
  this.state = 'espera'; this.st = 0; this.orbTarget = 0;
  Guardado.guardar(this.g);
  this.info = '¡Turno de ' + this.cur().name + '! Pulsa para tirar el dado.';
  Voz.decir([FRASES.turno(this.cur().name)]);
};
BoardScene.prototype.onPress = function () {
  var p = this.cur();
  if (this.state === 'espera') {
    this.state = 'tirando'; this.st = 0; this.final = randInt(1, 6); this.faceT = 0;
    this.info = '¡Rodando…!';
  } else if (this.state === 'acertijo' && this.st > 0.8) {
    var self = this, tipo = this.g.tipos[p.pos], Mini = MINIJUEGOS[tipo];
    setScene(new Mini(p, function (gems, passed) {
      if (passed === false) { self.afterFail(gems); return; }
      setScene(new LlegadaScene(p, tipo, function () {
        setScene(new QuizScene(p, function (ok) { self.afterChallenge(ok, gems); }));
      }));
    }));
  } else if (this.state === 'resultado' && this.st > 0.6) {
    if (this.needBack) { this.needBack = false; this.orbTarget = 0; this.state = 'retrocediendo'; this.hop = 0; this.st = 0; }
    else if (this.needFwd) { this.needFwd = false; this.orbTarget = 0; this.state = 'adelantando'; this.hop = 0; this.st = 0; }
    else this.nextTurn();
  } else if (this.state === 'final' && this.st > 1.2) {
    Guardado.borrar();
    setScene(new WinScene(this.g, this.g.turn));
  }
};
BoardScene.prototype.showResult = function (title, msg, info) {
  this.st = 0; this.orbTarget = 1; this.state = 'resultado';
  this.orbTitle = title; this.orbMsg = msg; this.info = info; this.autoT = 0;
};
BoardScene.prototype.afterChallenge = function (ok, gems) {
  var p = this.cur();
  setScene(this);
  p.gems += gems;
  if (ok) {
    p.gems += 3;
    this.needBack = false;
    this.showResult(FRASES.superada, '¡Muy bien, ' + p.name + '! Ganas 3 gemas' + (gems ? ' (y ' + gems + ' del minijuego)' : '') + '.',
      '¡' + p.name + ' se queda en la casilla ' + p.pos + '!');
    Voz.decir([FRASES.superada, FRASES.muyBien(p.name), FRASES.ganas3]);
    Particles.confetti(640, 360, 50);
  } else {
    this.backTo = esAdulto(p) ? this.prevPos : Math.max(0, p.pos - 1);
    this.needBack = p.pos > this.backTo;
    var rimaMal = pick(esAdulto(p) ? RIMAS.mal : RIMAS.malPeque);
    this.showResult(FRASES.ohNo, rimaMal + (gems ? ' (Te llevas ' + gems + ' gemas del minijuego.)' : ''),
      p.name + ' vuelve a ' + (this.backTo ? 'la casilla ' + this.backTo : 'la salida') + '.');
    Voz.decir([FRASES.ohNo, rimaMal]);
  }
};
BoardScene.prototype.afterFail = function (gems) {
  var p = this.cur();
  setScene(this);
  p.gems += gems || 0;
  this.backTo = Math.max(0, p.pos - retrocesoDe(p));
  this.needBack = p.pos > this.backTo;
  var rimaFallo = pick(esAdulto(p) ? RIMAS.fallo : RIMAS.falloPeque);
  this.showResult(FRASES.sinIntentos, rimaFallo,
    p.name + ' retrocede a ' + (this.backTo ? 'la casilla ' + this.backTo : 'la salida') + '.');
  Voz.decir([FRASES.sinIntentos, rimaFallo]);
  Sound.bad();
};
BoardScene.prototype.nextTurn = function () {
  this.g.turn = (this.g.turn + 1) % this.g.players.length;
  /* cada dos rondas completas, un reto para todos */
  if (this.g.turn === 0 && this.g.players.length > 1) {
    this.g.rondas = (this.g.rondas || 0) + 1;
    if (this.g.rondas % 2 === 0 && window.RetoScene) {
      var self = this;
      Guardado.guardar(this.g);
      setScene(new RetoScene(this.g, function () { setScene(self); self.seguirTurno(); }));
      return;
    }
  }
  this.seguirTurno();
};
BoardScene.prototype.seguirTurno = function () {
  var p = this.cur();
  if (p.skip) {
    p.skip = false; this.needBack = false;
    /* si se cierra ahora, al continuar le toca al siguiente */
    Guardado.guardar(this.g, (this.g.turn + 1) % this.g.players.length);
    this.showResult('¡Enredado!', FRASES.sigueEnredado(p.name), p.name + ' no juega este turno.');
    Voz.decir(['¡Enredado!', FRASES.sigueEnredado(p.name)]);
    Sound.bad();
    return;
  }
  this.startTurn();
};
BoardScene.prototype.update = function (dt) {
  this.t += dt; this.st += dt;
  this.orb += (this.orbTarget - this.orb) * Math.min(1, dt * 6);
  var p = this.cur();
  if (this.state === 'tirando') {
    this.faceT -= dt; this.dieRot = Math.sin(this.st * 30) * 0.4;
    if (this.faceT <= 0) { this.dieFace = randInt(1, 6); this.faceT = 0.06 + this.st * 0.14; Sound.drum(); }
    if (this.st > 1.3) {
      this.dieFace = this.final; this.dieRot = 0;
      this.state = 'moviendo'; this.st = 0; this.steps = this.final; this.prevPos = p.pos; this.hop = 0;
      this.info = p.name + ' avanza ' + this.final + (this.final === 1 ? ' casilla.' : ' casillas.');
    }
  } else if (this.state === 'moviendo') {
    if (this.st < 0.8) return;   /* deja ver el número del dado antes de mover */
    this.hop += dt / 0.4;
    if (this.hop > 0.5 && !this.polvo) { this.polvo = true; var tp0 = this.tokenPos(this.g.turn); this.estela(tp0.x, tp0.y - tp0.lift); }
    if (this.hop >= 1) {
      this.hop = 0; this.polvo = false; p.pos++; this.steps--; Sound.step();
      if (p.pos >= NUM_CASILLAS + 1) { p.pos = NUM_CASILLAS + 1; this.steps = 0; this.toFinal(); return; }
      if (this.steps <= 0) this.toRiddle();
    }
  } else if (this.state === 'adelantando') {
    if (this.st < 0.5) return;
    this.hop += dt / 0.4;
    if (this.hop >= 1) {
      this.hop = 0; p.pos++; Sound.step();
      var tp1 = this.tokenPos(this.g.turn); this.estela(tp1.x, tp1.y);
      if (p.pos >= this.fwdTo) { p.pos = this.fwdTo; this.state = 'pausa'; this.st = 0; this.vuelo = false; }
    }
  } else if (this.state === 'retrocediendo') {
    if (this.st < 0.5) return;
    this.hop += dt / 0.32;
    if (this.hop >= 1) {
      this.hop = 0; p.pos--; Sound.step();
      if (p.pos <= this.backTo) { p.pos = this.backTo; this.state = 'pausa'; this.st = 0; }
    }
  } else if (this.state === 'pausa') {
    if (this.st > 0.8) this.nextTurn();
  } else if (this.state === 'resultado' || this.state === 'acertijo') {
    /* sigue solo cuando Manolo termina de hablar (o antes, si se pulsa) */
    if (this.st > 1.6 && !Voz.hablando()) { this.autoT = (this.autoT || 0) + dt; if (this.autoT > 1.4) { this.autoT = 0; this.onPress(); } }
    else this.autoT = 0;
  }
  /* cámara: se acerca al jugador que se mueve */
  var mov = this.state === 'moviendo' || this.state === 'retrocediendo' || this.state === 'adelantando' || this.state === 'tirando';
  var tp = this.tokenPos(this.g.turn);
  this.zoom += ((mov ? 1.35 : 1) - this.zoom) * Math.min(1, dt * 2.5);
  this.camX += (tp.x - this.camX) * Math.min(1, dt * 4); this.camY += (tp.y - this.camY) * Math.min(1, dt * 4);
  this.vida.update(dt);
};
BoardScene.prototype.estela = function (x, y) {
  var col = CHARS[this.cur().id].color || '#ffd23f';
  for (var i = 0; i < 6; i++) Particles.list.push({ x: this.aPantallaX(x), y: this.aPantallaY(y + 10), vx: rand(-60, 60), vy: rand(-90, -20), g: 120,
    life: rand(0.3, 0.6), age: 0, size: rand(3, 6), col: i % 2 ? col : '#fff6c8', kind: 'dot' });
};
BoardScene.prototype.toRiddle = function () {
  var p = this.cur(), tipo = this.g.tipos[p.pos];
  if (TIPOS[tipo].sorpresa) { this.toSorpresa(); return; }
  if (TIPOS[tipo].trampa) { this.toTrap(tipo); return; }
  this.state = 'acertijo'; this.st = 0; this.orbTarget = 1;
  this.orbTitle = TIPOS[tipo].nombre;
  this.orbMsg = pick(RIMAS[tipo]);
  this.info = 'Pulsa para empezar la prueba.';
  Voz.decir([TIPOS[tipo].nombre, this.orbMsg]);
  Voz.precargar([FRASES.bien(p.name), FRASES.superado(tipo), FRASES.sabras]);
  Sound.mystic();
};
BoardScene.prototype.toTrap = function (tipo) {
  var p = this.cur(), title = FRASES.trampa(tipo);
  this.needBack = false;
  if (tipo === 'arenas') {
    this.backTo = Math.max(0, p.pos - 3);
    this.needBack = true;
    this.showResult(title, pick(RIMAS.arenas), p.name + ' retrocede a ' + (this.backTo ? 'la casilla ' + this.backTo : 'la salida') + '.');
  } else if (tipo === 'monos') {
    var lost = Math.min(2, p.gems);
    p.gems -= lost;
    this.showResult(title, lost ? pick(RIMAS.monos) : FRASES.monosNada,
      lost ? p.name + ' pierde ' + lost + (lost === 1 ? ' gema.' : ' gemas.') : '¡' + p.name + ' se libra de los monos!');
  } else {
    p.skip = true;
    this.showResult(title, pick(RIMAS.lianas), p.name + ' pierde el próximo turno.');
  }
  Voz.decir([title, this.orbMsg]);
  Sound.bad();
};
var SORPRESAS = {
  cofre: { t: '¡Un cofre del tesoro!', m: '¡Un cofre del tesoro! Ganas 3 gemas.' },
  liana: { t: '¡Liana mágica!', m: '¡Una liana mágica te columpia hacia delante! Avanzas 2 casillas.' },
  vuelo: { t: '¡Manolo al rescate!', m: '¡Manolo te lleva volando! Avanzas 3 casillas.' },
  tormenta: { t: '¡Tormenta en la selva!', m: '¡Tormenta en la selva! Los demás retroceden una casilla.' }
};
BoardScene.prototype.toSorpresa = function () {
  var p = this.cur(), ops = ['cofre', 'cofre', 'liana', 'vuelo'];
  if (this.g.players.length > 1) ops.push('tormenta');
  var k = pick(ops), sp = SORPRESAS[k];
  this.needBack = false; this.needFwd = false;
  var info = '';
  if (k === 'cofre') { p.gems += 3; info = p.name + ' gana 3 gemas.'; Particles.confetti(640, 360, 60); }
  else if (k === 'tormenta') {
    for (var i = 0; i < this.g.players.length; i++) { var o = this.g.players[i]; if (o !== p && o.pos > 0) o.pos--; }
    info = '¡Los demás retroceden una casilla!';
  } else {
    this.fwdTo = Math.min(NUM_CASILLAS, p.pos + (k === 'liana' ? 2 : 3));
    this.needFwd = this.fwdTo > p.pos; this.vuelo = k === 'vuelo';
    info = p.name + ' avanza hasta la casilla ' + this.fwdTo + '.';
  }
  this.showResult(sp.t, sp.m, info);
  Voz.decir([sp.m]);
  Sound.mystic(); Sound.gem();
};
BoardScene.prototype.toFinal = function () {
  var p = this.cur();
  this.state = 'final'; this.st = 0; this.orbTarget = 1;
  this.orbTitle = FRASES.centro;
  Voz.decir([FRASES.centro, FRASES.llegado(p.name), FRASES.grito]);
  this.orbMsg = p.name + ' ha llegado al centro. ¡Gritad todos juntos: «¡MANOLO\'S ADVENTURE!»';
  this.info = '¡' + p.name + ' ha ganado!';
  Sound.win(); Particles.confetti(640, 360, 90);
};

/* ---------- Dibujo ---------- */
BoardScene.prototype.staticLayer = function () {
  var k = Math.min(2, Math.max(1, view.dpr * view.scale));
  if (!this.cache || Math.abs(this.cacheK - k) > 0.01) {
    var cv = document.createElement('canvas');
    cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    var cc = cv.getContext('2d');
    cc.scale(k, k);
    drawStaticBoard(cc, this.g);
    this.cache = cv; this.cacheK = k;
  }
  return this.cache;
};
/* Cámara del tablero: qué parte del tablero se ve (zoom alrededor del jugador que se mueve). */
BoardScene.prototype.camara = function () {
  var z = this.zoom, hw = BW / (2 * z), hh = BH / (2 * z);
  var cx = clamp(this.camX, BX + hw, BX + BW - hw), cy = clamp(this.camY, BY + hh, BY + BH - hh);
  return { z: z, cx: cx, cy: cy };
};
BoardScene.prototype.aPantallaX = function (x) { var k = this.camara(); return (x - k.cx) * k.z + BX + BW / 2; };
BoardScene.prototype.aPantallaY = function (y) { var k = this.camara(); return (y - k.cy) * k.z + BY + BH / 2; };
BoardScene.prototype.draw = function (c) {
  var img = this.staticLayer(), k = this.camara();
  c.drawImage(img, 0, 0, W, H);
  c.save();
  c.beginPath(); c.rect(BX, BY, BW, BH); c.clip();
  c.translate(BX + BW / 2, BY + BH / 2); c.scale(k.z, k.z); c.translate(-k.cx, -k.cy);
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
BoardScene.prototype.tokenPos = function (i) {
  var players = this.g.players, p = players[i], pts = this.g.path.pts, a = pts[p.pos];
  var x = a.x, y = a.y, lift = 0;
  if (i === this.g.turn && (this.state === 'moviendo' || this.state === 'retrocediendo' || this.state === 'adelantando') && this.hop > 0) {
    var dir = this.state === 'retrocediendo' ? -1 : 1, b = pts[clamp(p.pos + dir, 0, pts.length - 1)];
    x = lerp(a.x, b.x, this.hop); y = lerp(a.y, b.y, this.hop); lift = Math.sin(this.hop * Math.PI) * 26;
  } else {
    var same = [];
    for (var j = 0; j < players.length; j++) if (players[j].pos === p.pos) same.push(j);
    if (same.length > 1) {
      var offs = [[-15, -6], [15, -6], [0, 10], [-26, 12], [26, 12]], k = same.indexOf(i);
      x += offs[k][0]; y += offs[k][1];
    }
  }
  return { x: x, y: y, lift: lift };
};
BoardScene.prototype.drawTokens = function (c) {
  var list = [];
  for (var i = 0; i < this.g.players.length; i++) { var tp = this.tokenPos(i); tp.i = i; list.push(tp); }
  list.sort(function (a, b) { return a.y - b.y; });
  for (var k = 0; k < list.length; k++) {
    var L = list[k], p = this.g.players[L.i], cur = L.i === this.g.turn;
    if (cur) {
      c.fillStyle = 'rgba(255,240,150,' + (0.5 + 0.25 * Math.sin(this.t * 5)) + ')';
      ellipse(c, L.x, L.y + 14, 26, 9); c.fill();
    }
    var bob = cur && this.state === 'espera' ? Math.abs(Math.sin(this.t * 4)) * 6 : 0;
    var vuela = cur && this.state === 'adelantando' && this.vuelo, alto = vuela ? 40 : 0;
    if (vuela) drawManolo(c, L.x + 6, L.y - 62 - L.lift - alto, 0.42, this.t, { flap: true, facing: 1 });
    drawCharacter(c, p.id, L.x, L.y + 14 - L.lift - bob - alto, 0.38, { t: this.t + L.i, pose: L.lift > 0 || vuela ? 'jump' : 'idle', noProp: true });
    if (p.skip) drawVine(c, L.x, L.y + 6, 14, '#5fc13a');
  }
};
BoardScene.prototype.drawOrb = function (c, big) {
  var k = big ? this.orb : 0;
  var cx = BOARD_C.x, cy = BOARD_C.y, r = lerp(74, 255, easeOut(k)), t = this.t;
  if (big) { c.fillStyle = 'rgba(0,0,0,' + (0.6 * k) + ')'; c.fillRect(0, 0, W, H); }
  c.fillStyle = '#5a3a12'; ellipse(c, cx, cy, r + 16, r + 16); c.fill();
  c.strokeStyle = '#e9c46a'; c.lineWidth = 4; ellipse(c, cx, cy, r + 10, r + 10); c.stroke();
  for (var n = 0; n < 16; n++) {
    var a = n * Math.PI / 8;
    c.fillStyle = '#e9c46a'; ellipse(c, cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10), 4, 4); c.fill();
  }
  var g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.05, cx, cy, r);
  g.addColorStop(0, '#6fe09a'); g.addColorStop(0.5, '#1a6b3a'); g.addColorStop(1, '#03160a');
  c.fillStyle = g; ellipse(c, cx, cy, r, r); c.fill();
  c.save(); ellipse(c, cx, cy, r, r); c.clip();
  c.lineCap = 'round';
  for (var i = 0; i < 4; i++) {
    c.strokeStyle = 'rgba(160,255,200,' + (0.12 + 0.05 * i) + ')'; c.lineWidth = r * 0.06;
    var st = t * (0.6 + i * 0.25) + i * 1.7;
    c.beginPath(); c.arc(cx, cy, r * (0.25 + i * 0.17), st, st + 2.4); c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,0.22)'; ellipse(c, cx - r * 0.35, cy - r * 0.45, r * 0.35, r * 0.18, -0.5); c.fill();
  c.restore();
  if (!big) {
    if (this.cur().pos === NUM_CASILLAS + 1) return;
    text(c, 'CENTRO', cx, cy - 10, 18, '#d8ffe6', { stroke: '#041a0c', strokeW: 4 });
    drawGem(c, cx, cy + 20, 14 + Math.sin(t * 3) * 2, '#7ff7e6');
    return;
  }
  if (k > 0.6) {
    var al = clamp((k - 0.6) / 0.35, 0, 1);
    c.globalAlpha = al;
    text(c, this.orbTitle, cx, cy - r * 0.5, fitSize(c, this.orbTitle, r * 1.5, 34, true), '#ffe8a3', { title: true, stroke: '#041a0c', strokeW: 6 });
    textBlock(c, this.orbMsg, cx, cy + 8, r * 1.55, 30, '#eafff0', { stroke: '#041a0c', strokeW: 5, maxLines: 5 });
    var canGo = (this.state === 'acertijo' && this.st > 0.8) || (this.state === 'resultado' && this.st > 0.6) || (this.state === 'final' && this.st > 1.2);
    if (canGo) {
      c.globalAlpha = al * (0.6 + 0.4 * Math.sin(t * 5));
      text(c, 'Pulsa para continuar', cx, cy + r * 0.66, 22, '#ffe8a3', { stroke: '#041a0c', strokeW: 4 });
    }
    c.globalAlpha = 1;
    if (this.state === 'final') drawCharacter(c, this.cur().id, cx, cy + r + 40, 0.9, { t: t, pose: 'wave' });
  }
};
BoardScene.prototype.drawLeft = function (c) {
  var ps = this.g.players;
  text(c, 'MANOLO\'S', 155, 62, 34, '#9b2c14', { title: true });
  text(c, 'ADVENTURE', 155, 98, 34, '#9b2c14', { title: true });
  text(c, 'Un juego para valientes que', 155, 134, 16, '#5a3a18', { bold: false });
  text(c, 'quieren llegar al centro', 155, 154, 16, '#5a3a18', { bold: false });
  if (ps.length > 3) { this.drawLeftCompact(c); return; }
  for (var i = 0; i < ps.length; i++) {
    var p = ps[i], ch = CHARS[p.id], y = 182 + i * 168, cur = i === this.g.turn;
    c.fillStyle = cur ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.18)'; rr(c, 34, y, 242, 152, 16); c.fill();
    c.lineWidth = cur ? 5 : 2; c.strokeStyle = cur ? ch.color : 'rgba(122,59,16,0.5)'; rr(c, 34, y, 242, 152, 16); c.stroke();
    drawPortrait(c, p.id, 84, y + 58, 40, this.t);
    text(c, p.name, 134, y + 36, 28, '#3a1e08', { align: 'left' });
    var where = p.pos === 0 ? 'En la salida' : (p.pos > NUM_CASILLAS ? '¡En el centro!' : 'Casilla ' + p.pos + ' de ' + NUM_CASILLAS);
    text(c, where, 134, y + 70, 17, '#5a3a18', { align: 'left', bold: false });
    drawGem(c, 66, y + 124, 12, '#2ee6c9');
    text(c, String(p.gems), 84, y + 125, 24, '#3a1e08', { align: 'left' });
    if (p.skip) text(c, 'Pierde turno', 134, y + 96, 16, '#9b2c14', { align: 'left' });
    if (cur) {
      c.fillStyle = ch.color; rr(c, 166, y + 110, 98, 30, 15); c.fill();
      text(c, '¡TURNO!', 215, y + 125, 16, '#fff');
    }
  }
};
/* Con 4 o 5 jugadores, fichas más bajitas para que quepan todas. */
BoardScene.prototype.drawLeftCompact = function (c) {
  var ps = this.g.players, h = ps.length > 4 ? 96 : 120, gap = 8;
  for (var i = 0; i < ps.length; i++) {
    var p = ps[i], ch = CHARS[p.id], y = 176 + i * (h + gap), cur = i === this.g.turn;
    c.fillStyle = cur ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.18)'; rr(c, 34, y, 242, h, 14); c.fill();
    c.lineWidth = cur ? 5 : 2; c.strokeStyle = cur ? ch.color : 'rgba(122,59,16,0.5)'; rr(c, 34, y, 242, h, 14); c.stroke();
    drawPortrait(c, p.id, 74, y + h / 2, 30, this.t);
    text(c, p.name, 114, y + 24, 24, '#3a1e08', { align: 'left' });
    var where = p.pos === 0 ? 'En la salida' : (p.pos > NUM_CASILLAS ? '¡En el centro!' : 'Casilla ' + p.pos + ' de ' + NUM_CASILLAS);
    text(c, p.skip ? 'Pierde turno' : where, 114, y + 50, 15, p.skip ? '#9b2c14' : '#5a3a18', { align: 'left', bold: !!p.skip });
    drawGem(c, 122, y + h - 22, 10, '#2ee6c9');
    text(c, String(p.gems), 138, y + h - 21, 20, '#3a1e08', { align: 'left' });
    if (cur) {
      c.fillStyle = ch.color; rr(c, 180, y + h - 36, 86, 26, 13); c.fill();
      text(c, '¡TURNO!', 223, y + h - 23, 14, '#fff');
    }
  }
};
BoardScene.prototype.drawRight = function (c) {
  var t = this.t;
  text(c, '¡CUIDADO,', 1125, 52, 28, '#9b2c14', { title: true });
  text(c, 'AVENTUREROS!', 1125, 84, 28, '#9b2c14', { title: true });
  text(c, PRUEBAS.length + ' pruebas y ' + ENIGMAS.length + ' enigmas', 1125, 118, 19, '#5a3a18');
  var todas = PRUEBAS.concat(ENIGMAS), porFila = 5;
  for (var i = 0; i < todas.length; i++) {
    var filas = Math.ceil(todas.length / porFila), col = i % porFila, row = Math.floor(i / porFila);
    var inRow = row < filas - 1 ? porFila : todas.length - porFila * (filas - 1);
    drawTile(c, todas[i], 1125 + (col - (inRow - 1) / 2) * 44, 148 + row * 42, 34, 0);
  }
  text(c, 'Trampas y sorpresas', 1125, 312, 19, '#9b2c14');
  var tr = ['arenas', 'monos', 'lianas', 'sorpresa'];
  for (var j = 0; j < tr.length; j++) {
    var yy = 340 + j * 31;
    drawTile(c, tr[j], 1036, yy, 28, 0);
    text(c, TIPOS[tr[j]].corto, 1058, yy, 16, '#3a1e08', { align: 'left' });
  }
  var shake = this.state === 'tirando' ? Math.sin(t * 40) * 6 : 0;
  if (this.state === 'espera') drawBtn(c, this.btn, true, t);
  else drawDie(c, 1125 + shake, 512, 84, this.dieFace, this.dieRot);
  textBlock(c, this.info, 1125, 622, 228, 21, '#3a1e08', { maxLines: 4 });
};
