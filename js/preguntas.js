'use strict';
/* Preguntas de matemáticas y de francés, adaptadas al nivel de cada personaje.
   Niveles: peque (Ander), medio (Ewan), mayor (Adelyn), adulto (Mami y Papi). */

var NIVEL_NUM = { peque: 0, medio: 1, mayor: 2, adulto: 3 };

function armar(lista, idxCorrecta) {
  var correcta = lista[idxCorrecta];
  var mezcla = shuffle(lista.slice());
  return { opciones: mezcla, correcta: mezcla.indexOf(correcta) };
}
function opcionesNum(res, deltas) {
  var set = [res], ds = shuffle(deltas.slice());
  for (var i = 0; i < ds.length && set.length < 3; i++) {
    var v = res + ds[i];
    if ((v > 0 || (v === 0 && res === 0)) && set.indexOf(v) < 0) set.push(v);
  }
  while (set.length < 3) {
    var v2 = res + randInt(2, 12);
    if (set.indexOf(v2) < 0) set.push(v2);
  }
  return armar(set.map(String), 0);
}
function conOpciones(q, o) { q.opciones = o.opciones; q.correcta = o.correcta; return q; }

/* ---------- Ander: contar con dibujos ---------- */
var ICONOS = [
  { tipo: 'gema', pl: 'huevos de chocolate', f: false },
  { tipo: 'estrella', pl: 'estrellas', f: true },
  { tipo: 'hueso', pl: 'huesos', f: false },
  { tipo: 'huevo', pl: 'huevos de dinosaurio', f: false },
  { tipo: 'cachorro', pl: 'cachorros', f: false }
];
function preguntaPeque() {
  var ic = pick(ICONOS), cuantos = ic.f ? '¿Cuántas ' : '¿Cuántos ', q;
  if (Math.random() < 0.6) {
    var n = randInt(2, 10);
    q = { materia: 'Matemáticas', enunciado: cuantos + ic.pl + ' hay?', grande: '',
      iconos: { tipo: ic.tipo, a: n }, clave: 'c' + ic.tipo + n };
    conOpciones(q, opcionesNum(n, [1, -1, 2, -2]));
  } else {
    var a = randInt(1, 5), b = randInt(1, 4);
    q = { materia: 'Matemáticas', enunciado: cuantos + ic.pl + ' hay en total?', grande: a + ' + ' + b + ' = ?',
      iconos: { tipo: ic.tipo, a: a, b: b }, clave: 's' + a + '+' + b };
    conOpciones(q, opcionesNum(a + b, [1, -1, 2]));
  }
  q.ayuda = '¡Puedes pedir ayuda a tus hermanos!';
  return q;
}

/* ---------- Sumas y restas (dos cifras ± una cifra) ---------- */
function cuenta(a, op, b, deltas) {
  var res = op === '+' ? a + b : a - b;
  var q = { materia: 'Matemáticas', enunciado: '¿Cuánto es?', grande: a + ' ' + op + ' ' + b + ' = ?', clave: a + op + b };
  return conOpciones(q, opcionesNum(res, deltas || [1, -1, 10, -10, 2, -2]));
}
/* Ewan: números más pequeños y sin "llevadas". */
function mathMedio() {
  var a, b, u;
  if (Math.random() < 0.6) {
    a = randInt(10, 38); u = a % 10;
    if (u === 9) { a -= 1; u = 8; }
    b = randInt(1, 9 - u);
    return cuenta(a, '+', b);
  }
  a = randInt(11, 49); u = a % 10;
  if (u === 0) { a += randInt(1, 8); u = a % 10; }
  b = randInt(1, u);
  return cuenta(a, '-', b);
}
/* Adelyn: dos cifras ± una cifra, con llevadas. */
function mathMayor() {
  if (Math.random() < 0.5) return cuenta(randInt(10, 89), '+', randInt(2, 9));
  return cuenta(randInt(12, 99), '-', randInt(2, 9));
}
/* Mami y Papi. */
function mathAdulto() {
  var r = Math.random(), q, a, b, c;
  if (r < 0.25) {
    a = randInt(12, 49); b = randInt(3, 9);
    q = { materia: 'Matemáticas', enunciado: '¿Cuánto es?', grande: a + ' × ' + b + ' = ?', clave: a + 'x' + b };
    return conOpciones(q, opcionesNum(a * b, [b, -b, 10, -10, 2, -2]));
  }
  if (r < 0.45) {
    b = randInt(3, 9); c = randInt(12, 60); a = b * c;
    q = { materia: 'Matemáticas', enunciado: '¿Cuánto es?', grande: a + ' ÷ ' + b + ' = ?', clave: a + '/' + b };
    return conOpciones(q, opcionesNum(c, [1, -1, 2, -2, 10]));
  }
  if (r < 0.65) {
    var pares = [[10, 70], [15, 80], [20, 45], [25, 120], [30, 90], [40, 65], [75, 60], [15, 140], [35, 80], [60, 45]];
    var p = pick(pares), res = p[0] * p[1] / 100;
    q = { materia: 'Matemáticas', enunciado: '¿Cuánto es?', grande: p[0] + ' % de ' + p[1] + ' = ?', clave: p[0] + '%' + p[1] };
    return conOpciones(q, opcionesNum(res, [1, -1, 2, -2, 5, -5]));
  }
  if (r < 0.85) {
    a = randInt(2, 20); b = randInt(2, 9); c = randInt(2, 9);
    q = { materia: 'Matemáticas', enunciado: '¿Cuánto es? (¡ojo con el orden!)', grande: a + ' + ' + b + ' × ' + c + ' = ?', clave: a + '+' + b + 'x' + c };
    var bien = a + b * c, mal = (a + b) * c, set = [bien, mal];
    var extra = bien + pick([1, -1, 2, 10]);
    if (set.indexOf(extra) >= 0) extra = bien + 3;
    set.push(extra);
    return conOpciones(q, armar(set.map(String), 0));
  }
  a = randInt(11, 19);
  q = { materia: 'Matemáticas', enunciado: '¿Cuánto es?', grande: a + '² = ?', clave: 'sq' + a };
  return conOpciones(q, opcionesNum(a * a, [a, -a, 10, -10, 1, -1]));
}

/* ---------- Francés ---------- */
function frances(frase, bien, mal1, mal2) {
  var lista = [bien, mal1];
  if (mal2) lista.push(mal2);
  var q = { materia: 'Francés', enunciado: 'Elige la palabra que falta:', grande: frase, clave: frase };
  return conOpciones(q, armar(lista, 0));
}
/* Ewan: artículos, masculino/femenino y plural. */
var FR_NOMBRES = [['chat', 'm'], ['chien', 'm'], ['maison', 'f'], ['pomme', 'f'], ['soleil', 'm'], ['lune', 'f'],
  ['vélo', 'm'], ['fleur', 'f'], ['livre', 'm'], ['table', 'f'], ['dinosaure', 'm'], ['voiture', 'f'],
  ['ballon', 'm'], ['porte', 'f'], ['lapin', 'm'], ['poule', 'f'], ['crayon', 'm'], ['chaise', 'f'],
  ['bateau', 'm'], ['banane', 'f'], ['train', 'm'], ['souris', 'f']];
var FR_PLURAL_S = ['chat', 'chien', 'pomme', 'fleur', 'livre', 'table', 'voiture', 'ballon', 'lapin', 'crayon',
  'chaise', 'banane', 'train', 'porte', 'lune', 'dinosaure', 'poule', 'maison', 'vélo'];
function generoDe(palabra) {
  for (var i = 0; i < FR_NOMBRES.length; i++) if (FR_NOMBRES[i][0] === palabra) return FR_NOMBRES[i][1];
  return 'm';
}
function preguntaFrancesMedio() {
  var r = Math.random(), n, w;
  if (r < 0.35) {
    n = pick(FR_NOMBRES);
    return frances('___ ' + n[0], n[1] === 'm' ? 'le' : 'la', n[1] === 'm' ? 'la' : 'le', 'les');
  }
  if (r < 0.65) {
    n = pick(FR_NOMBRES);
    return frances('___ ' + n[0], n[1] === 'm' ? 'un' : 'une', n[1] === 'm' ? 'une' : 'un');
  }
  if (r < 0.85) {
    w = pick(FR_PLURAL_S);
    return frances('___ ' + w + 's', 'les', 'le', 'la');
  }
  w = pick(FR_PLURAL_S);
  return frances((generoDe(w) === 'm' ? 'un ' : 'une ') + w + ', deux ___', w + 's', w);
}
/* Adelyn: homófonos, conjugación sencilla, concordancia y plurales. */
var FR_MAYOR = [
  ['Il ___ un vélo rouge.', 'a', 'à', 'as'],
  ['Je vais ___ l\'école.', 'à', 'a', 'as'],
  ['Marie ___ huit ans.', 'a', 'à', 'as'],
  ['Nous allons ___ la plage.', 'à', 'a', 'et'],
  ['Le ciel ___ bleu.', 'est', 'et', 'es'],
  ['J\'aime les chats ___ les chiens.', 'et', 'est', 'es'],
  ['Mon frère ___ très grand.', 'est', 'et', 'ai'],
  ['Ils ___ dans le jardin.', 'sont', 'son', 'sommes'],
  ['Elle cherche ___ ballon.', 'son', 'sont', 'sa'],
  ['Où ___ mes chaussures ?', 'sont', 'son', 'est'],
  ['Nous ___ en classe.', 'sommes', 'sont', 'êtes'],
  ['Tu ___ un chien.', 'as', 'a', 'ai'],
  ['Vous ___ au parc.', 'allez', 'allons', 'vont'],
  ['Les filles ___ au ballon.', 'jouent', 'joue', 'joues'],
  ['Tu ___ très vite.', 'cours', 'court', 'courent'],
  ['Je ___ content.', 'suis', 'es', 'est'],
  ['Ils ___ des bonbons.', 'ont', 'on', 'a'],
  ['___ mange une pomme.', 'On', 'Ont', 'Son'],
  ['C\'est une ___ fleur.', 'belle', 'beau', 'beaux'],
  ['Un cheval, deux ___.', 'chevaux', 'chevals', 'chevales'],
  ['Un gâteau, deux ___.', 'gâteaux', 'gâteaus', 'gâteau'],
  ['Les chats sont ___.', 'petits', 'petit', 'petite'],
  ['Ma sœur est ___.', 'grande', 'grand', 'grands'],
  ['Hier, j\'___ mangé une glace.', 'ai', 'est', 'es'],
  ['Demain, nous ___ au cinéma.', 'irons', 'iront', 'irez']
];
/* Mami y Papi. */
var FR_ADULTO = [
  ['Les fleurs que j\'ai ___ sont belles.', 'cueillies', 'cueilli', 'cueillis'],
  ['Elles se sont ___ les mains.', 'lavé', 'lavées', 'lavés'],
  ['Les enfants se sont bien ___.', 'amusés', 'amusé', 'amusées'],
  ['C\'est la plus belle maison que j\'aie jamais ___.', 'vue', 'vu', 'vues'],
  ['Il faut que tu ___ à l\'heure.', 'sois', 'es', 'soit'],
  ['Bien qu\'il ___ tard, nous sortons.', 'soit', 'est', 'sera'],
  ['Je doute qu\'il ___ raison.', 'ait', 'a', 'aie'],
  ['Il ___ trompé de chemin.', 's\'est', 'c\'est', 'ses'],
  ['___ belle journée !', 'Quelle', 'Qu\'elle', 'Quel'],
  ['Je pense ___ viendra demain.', 'qu\'elle', 'quelle', 'quel'],
  ['Si j\'___ le temps, je viendrais.', 'avais', 'aurais', 'aurai'],
  ['Je ___ ai donné des bonbons.', 'leur', 'leurs', 'l\'heure'],
  ['___ tu fasses, je t\'aime.', 'Quoi que', 'Quoique', 'Quoi qu\''],
  ['Elles sont ___ contentes.', 'toutes', 'tout', 'toute'],
  ['Ils ___ la porte et sortirent.', 'ouvrirent', 'ouvrèrent', 'ouvraient'],
  ['Quand il ___ fini, il partira.', 'aura', 'avait', 'aurait'],
  ['Les efforts qu\'il a ___ ont payé.', 'fournis', 'fourni', 'fournies'],
  ['La lettre que je t\'ai ___ est arrivée.', 'écrite', 'écrit', 'écrites'],
  ['Elle s\'est ___ compte de son erreur.', 'rendu', 'rendue', 'rendus'],
  ['Nous ___ partis avant la pluie.', 'étions', 'avions', 'aurions'],
  ['C\'est moi qui ___ raison.', 'ai', 'a', 'as'],
  ['Je me souviens ___ ce jour.', 'de', 'à', 'que']
];
function preguntaBanco(banco) {
  var it = pick(banco);
  return frances(it[0], it[1], it[2], it[3]);
}

/* ---------- Elegir pregunta según el jugador ---------- */
function nuevaPregunta(jugador) {
  var nivel = CHARS[jugador.id].level, q, intentos = 0;
  do {
    var mates = Math.random() < 0.5;
    if (nivel === 'peque') q = preguntaPeque();
    else if (nivel === 'medio') q = mates ? mathMedio() : preguntaFrancesMedio();
    else if (nivel === 'mayor') q = mates ? mathMayor() : preguntaBanco(FR_MAYOR);
    else q = mates ? mathAdulto() : preguntaBanco(FR_ADULTO);
    intentos++;
  } while (jugador.recent.indexOf(q.clave) >= 0 && intentos < 25);
  jugador.recent.push(q.clave);
  if (jugador.recent.length > 12) jugador.recent.shift();
  return q;
}
