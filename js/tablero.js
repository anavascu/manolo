'use strict';
/* Tablero: un camino de losas amarillas que serpentea por la selva hasta el huevo de oro del centro,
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
  buggy: { nombre: 'Buggy loco en el jardín', color: '#a86b32', borde: '#5c3714' },
  motos: { nombre: 'Gran Premio de motos', color: '#fd9644', borde: '#9c4f12' },
  ciruelas: { nombre: 'Las ciruelas de Bambina', color: '#8e44ad', borde: '#4a1d5c' },
  barbacoa: { nombre: 'Barbacoa con Carlos y Sara', color: '#e67e22', borde: '#7a3e0c' },
  aviones: { nombre: 'Aviones de papel', color: '#5dade2', borde: '#1f5f8b' },
  casaarbol: { nombre: 'La casa del árbol', color: '#6ab04c', borde: '#2d5a1e' },
  excavadora: { nombre: 'La excavadora', color: '#f5b700', borde: '#7a5200' },
  tirolina: { nombre: 'La tirolina de los Bains des Pâquis', color: '#48a9e6', borde: '#1f5f8b' },
  fondue: { nombre: 'La fondue de queso', color: '#c0392b', borde: '#f2b632' },
  mouettes: { nombre: 'Las mouettes del lago', color: '#f5c400', borde: '#1f5f8b' },
  rocodromo: { nombre: 'El rocódromo', color: '#e67e22', borde: '#7a3b10' },
  fuegos: { nombre: 'Los fuegos artificiales', color: '#1b2457', borde: '#ffd23f' },
  lego: { nombre: 'Construye con Lego', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  trilero: { nombre: 'Los tres cocos', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  adivinanzas: { nombre: 'Las adivinanzas de Manolo', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  detective: { nombre: '¿Quién se llevó el huevo de oro?', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  loro: { nombre: 'El loro repite', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  cambio: { nombre: '¿Qué ha cambiado?', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  misterio: { nombre: 'El misterio de las huellas', color: '#7d3c98', borde: '#f4d03f', enigma: true },
  normal: { nombre: 'Casilla', color: '#f3e2b3', borde: '#a07a2c', normal: true },
  sorpresa: { nombre: '¡Sorpresa!', corto: 'Puede pasar de todo', color: '#f1c40f', borde: '#9a7d0a', sorpresa: true },
  arenas: { nombre: 'Arenas movedizas', corto: 'Retrocedes 3', color: '#c0392b', borde: '#6e1a12', trampa: true },
  monos: { nombre: 'Monos traviesos', corto: 'Pierdes 2 huevos', color: '#c0392b', borde: '#6e1a12', trampa: true },
  lianas: { nombre: 'Lianas enredadas', corto: 'Pierdes un turno', color: '#c0392b', borde: '#6e1a12', trampa: true }
};
var RIMAS = {
  barbacoa: ['Abanico en la mano y el fuego a punto: ¡salchichas para todos, y a comer todos juntos!',
    'Ni muy flojito ni demasiado fuerte: ¡la barbacoa en su punto, qué buena suerte!'],
  ciruelas: ['Sube a la escalera, que el árbol está lleno: ¡ciruelas moradas para Bambina, qué rico y qué bueno!',
    'Moradas sí, las verdes no: ¡y si viene una avispa, la esquivo yo!'],
  buggy: ['Rampas, gnomos y un cubo de colores: ¡conduce el buggy entre las flores!',
    'Ruedas gordas y motor a tope: ¡salta las rampas al galope!'],
  motos: ['Casco puesto y motor rugiendo: ¡adelanta a todos, que vas corriendo!',
    'Curva a la izquierda, curva a la derecha: ¡al podio llega quien mejor la estrecha!'],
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
  trilero: ['Tres cocos y un huevo de oro escondido: ¡no lo pierdas de vista, que se ha movido!',
    'Gira que gira, mezcla que mezcla: ¡mira bien dónde se esconde el huevo!'],
  adivinanzas: ['Adivina, adivinanza: ¡piensa bien y avanza!',
    'Manolo tiene una pregunta curiosa: ¡adivina qué es la cosa!'],
  detective: ['¡Alguien se ha llevado el huevo de oro! Escucha las pistas, detective, y atrapa al ladrón.',
    'Sombreros, gafas y bufandas: ¡descubre al ladrón entre la banda!'],
  loro: ['El loro toca y tú repites: ¡mira y escucha, y no te despistes!',
    'Pom, pom, pom, suenan los tambores: ¡repite la canción de los colores!'],
  aviones: ['Dobla, dobla tu avión de papel: ¡lánzalo fuerte y que vuele como un cohete!',
    'Arriba la fuerza y pulsa sin parar: ¡tu avión de papel lejos va a llegar!'],
  casaarbol: ['Tabla a tabla y pieza a pieza: ¡una casa en el árbol, qué maravilla!',
    'La polea sube, la pieza se mece: ¡suéltala justo y la casa crece!'],
  excavadora: ['¡Brum, brum, la excavadora! Coge tierra y échala al camión, ¡sin que se caiga ni un montón!',
    'Pala arriba, pala abajo: ¡llena el camión hasta la raya, buen trabajo!'],
  tirolina: ['¡Sujétate fuerte y tírate al lago volando! Frena a tiempo, ¡que no acabes nadando!',
    'Por el cable de la tirolina, sobre el agua cristalina: ¡frena justo y llegarás a la orilla!'],
  fondue: ['¡Fondue de queso, qué rico está! Mete el pan, que no se caiga, ¡o una canción tocará!',
    'Tenedor largo, queso fundido: ¡saca el pan a tiempo y no pagues prenda, querido!'],
  mouettes: ['¡La mouette amarilla cruza el lago! Esquiva cisnes y veleros, ¡que no haya estrago!',
    'Barquito amarillo de orilla a orilla: ¡cuidado con los cisnes, que el agua brilla!'],
  rocodromo: ['Izquierda, derecha, mano tras mano: ¡sube a la campana, que no es en vano!',
    'Presas de colores en la pared: ¡si una tiembla, espera, y arriba la tocarás después!'],
  fuegos: ['¡Pum, pam, pum! Fuegos en el lago: ¡pulsa al ritmo y verás qué estallido tan guapo!',
    'Cohetes que suben hasta la estrella: ¡pulsa a tiempo y la noche será bella!'],
  lego: ['Pieza a pieza, tetón a tetón: ¡mira las instrucciones y construye un montón!',
    'Rojas, azules, largas y cortas: ¡elige bien las piezas, que todas importan!'],
  misterio: ['Huellas en el barro, ruidos en el jardín: ¡descubre quién ha sido, detective, por fin!',
    '¿Quién se ha comido la merienda? ¡Sigue las huellas y resuelve la leyenda!'],
  cambio: ['Mira, mira con atención: ¡algo cambiará en un rincón!',
    'Ojos abiertos, memoria despierta: ¡descubre qué ha cambiado y acierta!'],
  arenas: ['El suelo se hunde, la arena te traga: ¡retrocede 3 casillas deprisa!',
    'Arena que traga, arena que hunde: ¡retrocede 3 casillas y no te hundas!'],
  monos: ['Monos traviesos bajan de la palmera: ¡se llevan 2 huevos a la carrera!',
    '¡Uh, uh, ah, ah! Los monos saltan sin parar… ¡y 2 huevos te van a quitar!'],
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
  'bolas', 'jungla', 'piratas', 'carrera', 'buggy', 'motos', 'ciruelas', 'barbacoa', 'aviones', 'casaarbol',
  'excavadora', 'tirolina', 'fondue', 'mouettes',
  'rocodromo', 'fuegos'];
/* Casillas de enigma (moradas): pruebas para pensar. Una de cada tres pruebas del camino es un enigma. */
var ENIGMAS = ['trilero', 'adivinanzas', 'detective', 'loro', 'cambio', 'misterio', 'lego'];
/* ---------- Partida guardada (en el propio aparato: tele, móvil u ordenador) ---------- */
var Guardado = {
  clave: 'manolo_partida',
  guardar: function (g, turno) {
    var ps = [];
    for (var i = 0; i < g.players.length; i++) {
      var p = g.players[i];
      ps.push({ id: p.id, name: p.name, pos: p.pos, gems: p.gems, recent: p.recent, skip: !!p.skip });
    }
    var d = { v: 1, fecha: Date.now(), turn: turno === undefined ? g.turn : turno, tipos: g.tipos, players: ps, rondas: g.rondas || 0,
      bolsa: g.bolsa || [], bolsaE: g.bolsaE || [], ultimos: g.ultimos || [], sinEnigma: g.sinEnigma || 0 };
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
    return { players: d.players, turn: d.turn % d.players.length, path: buildPath(NUM_CASILLAS), tipos: d.tipos, rondas: d.rondas || 0,
      bolsa: d.bolsa || [], bolsaE: d.bolsaE || [], ultimos: d.ultimos || [], sinEnigma: d.sinEnigma || 0 };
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
  /* El resto son casillas normales (solo número): el minijuego se sortea al caer en ellas. */
  var tipos = [null];
  for (var n = 1; n <= NUM_CASILLAS; n++) tipos.push(traps[n] || 'normal');
  return { players: players, turn: 0, path: buildPath(NUM_CASILLAS), tipos: tipos, bolsa: [], bolsaE: [], ultimos: [], sinEnigma: 0 };
}
/* Sortea el minijuego de una casilla normal: saca de una bolsa barajada (no se repite hasta
   que salen todos) y evita los últimos que han salido. Más o menos 1 de cada 3 es un enigma. */
function elegirMinijuego(g) {
  if (!g.ultimos) g.ultimos = [];
  var sinE = g.sinEnigma || 0;
  var enig = sinE >= 3 || (sinE >= 1 && Math.random() < 0.3);
  var clave = enig ? 'bolsaE' : 'bolsa', lista = enig ? ENIGMAS : PRUEBAS;
  if (!g[clave] || !g[clave].length) g[clave] = shuffle(lista.slice());
  var b = g[clave], i = 0;
  while (i < b.length && g.ultimos.indexOf(b[i]) >= 0) i++;
  var k = i < b.length ? b.splice(i, 1)[0] : b.shift();
  g.ultimos.push(k);
  if (g.ultimos.length > 8) g.ultimos.shift();
  g.sinEnigma = enig ? 0 : sinE + 1;
  return k;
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
  else if (tipo === 'buggy') drawBuggyIcon(c, x, y, s);
  else if (tipo === 'motos') drawBanderaIcon(c, x, y, s);
  else if (tipo === 'ciruelas') drawCiruela(c, x, y + s * 0.25, s * 0.85, 1, 0);
  else if (tipo === 'barbacoa') { c.save(); c.translate(x, y); c.rotate(-0.5); drawComida(c, 0, 0, 'salchicha', 0.8, 0, 0, s * 0.045); c.restore(); }
  else if (tipo === 'aviones') drawAvion(c, x, y, s / 34, -0.3, '#ffffff', 0);
  else if (tipo === 'casaarbol') { c.save(); c.translate(x, y + s * 1.05); c.scale(s / 105, s / 105); drawPiezaCasa(c, 'paredes', 0, 0, 0); drawPiezaCasa(c, 'tejado', 0, -82, 0); c.restore(); }
  else if (tipo === 'excavadora') { c.save(); c.translate(x, y); c.scale(s / 52, s / 52); drawPala(c, 0, 4, 0, 1, 0); c.restore(); }
  else if (tipo === 'tirolina') {
    c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.08; c.beginPath(); c.moveTo(x - s * 0.9, y - s * 0.7); c.lineTo(x + s * 0.9, y - s * 0.1); c.stroke();
    c.fillStyle = '#ffffff'; ellipse(c, x, y - s * 0.05, s * 0.22, s * 0.22); c.fill(); c.fillRect(x - s * 0.12, y + s * 0.15, s * 0.24, s * 0.45);
    c.strokeStyle = '#ffffff'; c.beginPath(); c.moveTo(x - s * 0.1, y + s * 0.2); c.lineTo(x - s * 0.05, y - s * 0.38); c.moveTo(x + s * 0.1, y + s * 0.2); c.lineTo(x + s * 0.12, y - s * 0.38); c.stroke();
  }
  else if (tipo === 'fondue') {
    c.fillStyle = '#ffd34f'; ellipse(c, x, y - s * 0.05, s * 0.75, s * 0.18); c.fill();
    c.fillStyle = '#7b241c'; c.beginPath(); c.moveTo(x - s * 0.75, y); c.quadraticCurveTo(x - s * 0.7, y + s * 0.7, x, y + s * 0.7); c.quadraticCurveTo(x + s * 0.7, y + s * 0.7, x + s * 0.75, y); c.closePath(); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = s * 0.08; c.beginPath(); c.moveTo(x + s * 0.8, y - s * 0.9); c.lineTo(x + s * 0.1, y - s * 0.15); c.stroke();
    c.fillStyle = '#e8c27a'; ellipse(c, x + s * 0.12, y - s * 0.12, s * 0.16, s * 0.14); c.fill();
  }
  else if (tipo === 'mouettes') { c.save(); c.translate(x, y); c.rotate(Math.PI / 2); c.scale(s / 70, s / 70); drawMouette(c, 0, 0, -1, 0); c.restore(); }
  else if (tipo === 'rocodromo') { drawPresa(c, x - s * 0.35, y + s * 0.35, '#2ecc71', s * 0.32, false, 0); drawPresa(c, x + s * 0.35, y - s * 0.05, '#f1c40f', s * 0.32, false, 0); drawPresa(c, x - s * 0.25, y - s * 0.5, '#3498db', s * 0.28, false, 0); }
  else if (tipo === 'fuegos') {
    for (var fi = 0; fi < 12; fi++) { var fa = fi * Math.PI / 6; c.strokeStyle = ['#ff4d4d', '#ffd23f', '#4dd2ff', '#7bff6b'][fi % 4]; c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(x + Math.cos(fa) * s * 0.2, y - s * 0.15 + Math.sin(fa) * s * 0.2); c.lineTo(x + Math.cos(fa) * s * 0.7, y - s * 0.15 + Math.sin(fa) * s * 0.7); c.stroke(); }
  }
  else if (tipo === 'lego') { var u = s / 2.3; drawLadrillo(c, x - 2 * u, y + u * 0.75, 4, 'rojo', u); drawLadrillo(c, x - u, y - u * 0.15, 2, 'amarillo', u); }
  else if (tipo === 'misterio') { drawHuella(c, 'perro', x - s * 0.45, y + s * 0.4, s / 34, 1, '#ffffff'); drawHuella(c, 'perro', x + s * 0.3, y - s * 0.4, s / 34, 1, '#ffffff'); }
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
function drawBuggyIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 20, s / 20);
  c.fillStyle = '#2f8ff0'; c.beginPath(); c.moveTo(-18, 2); c.lineTo(-12, -8); c.lineTo(12, -8); c.lineTo(20, 2); c.closePath(); c.fill();
  c.strokeStyle = '#111'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-10, -8); c.lineTo(-6, -17); c.lineTo(8, -17); c.lineTo(12, -8); c.stroke();
  c.fillStyle = '#f7c31a'; c.fillRect(-4, -6, 8, 6);
  c.fillStyle = '#111'; ellipse(c, -12, 6, 8, 8); c.fill(); ellipse(c, 13, 6, 8, 8); c.fill();
  c.fillStyle = '#777'; ellipse(c, -12, 6, 3, 3); c.fill(); ellipse(c, 13, 6, 3, 3); c.fill();
  c.restore();
}
function drawBanderaIcon(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s / 20, s / 20);
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-14, 18); c.lineTo(-14, -18); c.stroke();
  for (var i = 0; i < 4; i++) for (var j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(-13 + i * 7, -18 + j * 7, 7, 7); }
  c.restore();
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
/* ---------- Escena ---------- */
function BoardScene(game) {
  this.g = game; this.t = 0; this.st = 0;
  this.dieFace = 1; this.dieRot = 0; this.final = 1;
  this.orb = 0; this.orbTarget = 0; this.orbTitle = ''; this.orbMsg = '';
  this.hop = 0; this.steps = 0; this.prevPos = 0; this.backTo = 0; this.needBack = false;
  this.btn = { x: 1033, y: 262, w: 200, h: 72, label: 'TIRAR', color: '#ff8a2a', size: 36 };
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
  } else if (this.state === 'ruleta' && this.st > 1.5) {
    this.ruletaI = this.ruleta.length - 1; this.empezarPrueba(this.tipoAct);
  } else if (this.state === 'acertijo' && this.st > 0.8) {
    var self = this, tipo = this.tipoAct || this.g.tipos[p.pos], Mini = MINIJUEGOS[tipo];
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
    this.showResult(FRASES.superada, '¡Muy bien, ' + p.name + '! Ganas 3 huevos de chocolate' + (gems ? ' (y ' + gems + ' del minijuego)' : '') + '.',
      '¡' + p.name + ' se queda en la casilla ' + p.pos + '!');
    Voz.decir([FRASES.superada, FRASES.muyBien(p.name), FRASES.ganas3]);
    Particles.confetti(640, 360, 50);
  } else {
    this.backTo = esAdulto(p) ? this.prevPos : Math.max(0, p.pos - 1);
    this.needBack = p.pos > this.backTo;
    var rimaMal = pick(esAdulto(p) ? RIMAS.mal : RIMAS.malPeque);
    this.showResult(FRASES.ohNo, rimaMal + (gems ? ' (Te llevas ' + gems + ' huevos de chocolate del minijuego.)' : ''),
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
  } else if (this.state === 'ruleta') {
    var nR = this.ruleta.length, fr = clamp(this.st / 2.4, 0, 1);
    var idx = Math.min(nR - 1, Math.floor((1 - Math.pow(1 - fr, 2.2)) * nR));
    if (idx !== this.ruletaI) { this.ruletaI = idx; Sound.click(); if (idx === nR - 1) { Sound.gem(); Particles.confetti(640, 300, 40); } }
    if (this.st > 3.3) this.empezarPrueba(this.tipoAct);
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
  if (TIPOS[tipo].normal) {
    /* Ruleta: pasan los minijuegos cada vez más despacio hasta pararse en el que toca */
    var elegido = elegirMinijuego(this.g), todos = PRUEBAS.concat(ENIGMAS), sec = [];
    for (var i = 0; i < 15; i++) { var o = pick(todos); if (o === elegido || o === sec[sec.length - 1]) o = pick(todos); sec.push(o); }
    sec.push(elegido);
    this.ruleta = sec; this.ruletaI = -1; this.tipoAct = elegido;
    this.state = 'ruleta'; this.st = 0; this.orbTarget = 1;
    this.orbTitle = FRASES.ruleta; this.orbMsg = ''; this.info = '¿Qué prueba te tocará?';
    Voz.decir([FRASES.ruleta]);
    Voz.precargar([TIPOS[elegido].nombre]);
    return;
  }
  this.empezarPrueba(tipo);
};
BoardScene.prototype.empezarPrueba = function (tipo) {
  var p = this.cur();
  this.tipoAct = tipo;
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
      lost ? p.name + ' pierde ' + lost + (lost === 1 ? ' huevo de chocolate.' : ' huevos de chocolate.') : '¡' + p.name + ' se libra de los monos!');
  } else {
    p.skip = true;
    this.showResult(title, pick(RIMAS.lianas), p.name + ' pierde el próximo turno.');
  }
  Voz.decir([title, this.orbMsg]);
  Sound.bad();
};
var SORPRESAS = {
  cofre: { t: '¡Un cofre del tesoro!', m: '¡Un cofre del tesoro! Ganas 3 huevos de chocolate.' },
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
  if (k === 'cofre') { p.gems += 3; info = p.name + ' gana 3 huevos de chocolate.'; Particles.confetti(640, 360, 60); }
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
BoardScene.prototype.drawOrb = function (c, big) {
  var t = this.t;
  if (!big) {
    /* en el tablero, el huevo de oro flota sobre su pedestal (ver tablero3d.js) */
    if (this.cur().pos !== NUM_CASILLAS + 1) drawHuevoCentro(c, t);
    return;
  }
  var k = this.orb;
  var cx = BOARD_C.x, cy = BOARD_C.y, r = lerp(74, 255, easeOut(k));
  c.fillStyle = 'rgba(0,0,0,' + (0.6 * k) + ')'; c.fillRect(0, 0, W, H);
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
  if (k > 0.6 && this.state === 'ruleta') {
    var alr = clamp((k - 0.6) / 0.35, 0, 1), tr = this.ruleta[Math.max(0, this.ruletaI)], fin = this.ruletaI === this.ruleta.length - 1;
    c.globalAlpha = alr;
    text(c, this.orbTitle, cx, cy - r * 0.55, fitSize(c, this.orbTitle, r * 1.5, 34, true), '#ffe8a3', { title: true, stroke: '#041a0c', strokeW: 6 });
    var tam = 130 * (fin ? 1 + 0.08 * Math.sin(this.st * 10) : 1);
    if (fin) { c.fillStyle = 'rgba(255,230,120,0.35)'; ellipse(c, cx, cy, 120, 120); c.fill(); }
    drawTile(c, tr, cx, cy + 5, tam, 0);
    text(c, TIPOS[tr].nombre, cx, cy + r * 0.62, fitSize(c, TIPOS[tr].nombre, r * 1.6, 30, true), fin ? '#ffe066' : '#eafff0', { title: true, stroke: '#041a0c', strokeW: 5 });
    c.globalAlpha = 1;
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
