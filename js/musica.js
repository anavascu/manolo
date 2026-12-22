'use strict';
/* Cambia este número si se cambian los archivos de música (para que la tele no use los viejos). */
var MUSICA_VERSION = 2;
/* Música de fondo: canciones de verdad (carpeta musica/, de dominio público CC0: ver README).
   Algunas partes (el ballet, que va al compás, y el loro) siguen usando sintonías compuestas aquí con notas
   y generada con WebAudio (sin archivos de sonido). Suena en bucle, baja el volumen
   cuando Manolo habla y se calla con el botón del altavoz.

   Cómo se escribe una canción:
   - mel, bas, acc: notas separadas por espacios, una por paso (semicorchea).
     'C5' = do de la 5.ª octava, 'F#4' sostenido, 'Bb3' bemol, 'C4+E4+G4' acorde,
     '_' alarga la nota anterior, '-' silencio. Las barras '|' solo ayudan a leer.
   - k (bombo), s (caja), h (charles), b (cascabeles): una letra por paso, '.' = nada.
   Cada pista se repite por su cuenta, así que una pista corta vale para toda la canción. */

function rep(s, n) { var r = []; for (var i = 0; i < n; i++) r.push(s); return r.join(' '); }
function ochos(nota, n) { return rep(nota + ' _ _ _', n / 2); }

var CANCIONES = {
  /* Portada, menús y presentación de Manolo: aventura en la selva */
  aventura: { bpm: 90, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.2,
    mel: 'A4 _ C5 _ E5 _ _ D5 C5 _ B4 _ A4 _ _ _ | F4 _ A4 _ C5 _ _ B4 A4 _ G4 _ F4 _ _ _ |' +
         'E4 _ G4 _ C5 _ _ D5 E5 _ D5 _ C5 _ _ _ | D5 _ _ C5 B4 _ G4 _ B4 _ D5 _ E5 _ _ _',
    bas: 'A2 _ - A2 - - E2 - A2 _ - - E2 - A2 - | F2 _ - F2 - - C3 - F2 _ - - C3 - F2 - |' +
         'C3 _ - C3 - - G2 - C3 _ - - G2 - C3 - | G2 _ - G2 - - D3 - E2 _ - - B2 - E2 -',
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* Tablero: tranquila, tipo marimba */
  tablero: { bpm: 80, mw: 'triangle', mv: 0.13, pluck: true, bw: 'triangle', bv: 0.2, aw: 'sine', av: 0.035,
    mel: 'E5 - G5 - E5 - C5 - D5 - E5 - D5 _ _ - | D5 - G5 - D5 - B4 - C5 - D5 - B4 _ _ - |' +
         'C5 - E5 - C5 - A4 - B4 - C5 - A4 _ _ - | A4 - C5 - F5 - E5 - D5 _ C5 _ D5 _ _ -',
    bas: 'C3 _ - - G2 _ - - C3 _ - - G2 _ - - | G2 _ - - D3 _ - - G2 _ - - D3 _ - - |' +
         'A2 _ - - E3 _ - - A2 _ - - E3 _ - - | F2 _ - - C3 _ - - G2 _ - - D3 _ - -',
    acc: 'C4+E4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | B3+D4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ |' +
         'A3+C4+E4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | A3+C4+F4 _ _ _ _ _ _ _ B3+D4+G4 _ _ _ _ _ _ _',
    k: 'k.......k.......', h: '....h.......h...' },

  /* Pesadilla Jurásica: huida a toda prisa */
  tension: { bpm: 104, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.18,
    mel: 'E5 - E5 - G5 - E5 - D5 - B4 - D5 - E5 - | E5 - E5 - G5 - A5 - B5 _ A5 - G5 - E5 - |' +
         'C5 - C5 - E5 - C5 - B4 - G4 - B4 - D5 - | E5 _ - - B4 _ - - E5 _ D5 _ B4 _ - -',
    bas: ochos('E2', 8) + ' ' + ochos('E2', 8) + ' ' + ochos('C2', 8) + ' ' + ochos('B1', 8),
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* ¡Al rescate!: heroica y alegre */
  patrulla: { bpm: 100, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.2,
    mel: 'C5 - C5 - G4 - C5 - E5 _ - - D5 - C5 - | D5 - D5 - G4 - D5 - F5 _ - - E5 - D5 - |' +
         'E5 - E5 - C5 - E5 - G5 _ - - A5 - G5 - | F5 - E5 - D5 - B4 - C5 _ _ _ - - - -',
    bas: 'C3 - G2 - C3 - G2 - C3 - G2 - C3 - E3 - | G2 - D3 - G2 - D3 - G2 - D3 - G2 - B2 - |' +
         'C3 - G2 - C3 - G2 - C3 - G2 - C3 - E3 - | G2 - G2 - D3 - G2 - C3 - - - C3 - - -',
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* Pista roja en Crozet: brillante y rápida */
  nieve: { bpm: 100, mw: 'triangle', mv: 0.12, bw: 'triangle', bv: 0.18, aw: 'sine', av: 0.03,
    mel: 'D5 _ F#5 _ A5 _ F#5 _ B5 _ A5 _ F#5 _ E5 _ | D5 _ F#5 _ A5 _ D6 _ C#6 _ A5 _ E5 _ _ _ |' +
         'G5 _ B5 _ G5 _ E5 _ F#5 _ A5 _ F#5 _ D5 _ | E5 _ _ _ A4 _ C#5 _ E5 _ A5 _ D5 _ _ _',
    bas: 'D2 _ - - A2 _ - - D2 _ - - A2 _ - - | D2 _ - - A2 _ - - A2 _ - - E2 _ - - |' +
         'G2 _ - - D3 _ - - D2 _ - - A2 _ - - | A2 _ - - E2 _ - - D2 _ - - A2 _ - -',
    acc: 'D4+F#4+A4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | D4+F#4+A4 _ _ _ _ _ _ _ C#4+E4+A4 _ _ _ _ _ _ _ |' +
         'D4+G4+B4 _ _ _ _ _ _ _ D4+F#4+A4 _ _ _ _ _ _ _ | C#4+E4+A4 _ _ _ _ _ _ _ D4+F#4+A4 _ _ _ _ _ _ _',
    k: 'k.......k.......', s: '............s...', b: 'b.......b.......' },

  /* Pesca Pesca: relajada, junto al estanque */
  estanque: { bpm: 84, mw: 'triangle', mv: 0.14, pluck: true, bw: 'triangle', bv: 0.18,
    mel: 'B4 - D5 - G5 _ _ - F#5 - E5 - D5 _ _ - | C5 - E5 - A5 _ _ - G5 - F#5 - E5 _ _ - |' +
         'B4 - D5 - G5 _ _ - A5 - B5 - G5 _ _ - | A5 - G5 - F#5 - E5 - D5 _ _ _ - - - -',
    bas: 'G2 - - - D3 - - - G2 - - - D3 - - - | C3 - - - G2 - - - A2 - - - E2 - - - |' +
         'G2 - - - D3 - - - E2 - - - B2 - - - | D3 - - - A2 - - - D3 - - - F#2 - - -',
    k: 'k.......k.......', h: '....h.......h...' },

  /* Caza lagartijas: sigilosa, de puntillas */
  verano: { bpm: 92, mw: 'triangle', mv: 0.1, pluck: true, bw: 'triangle', bv: 0.2,
    mel: 'D5 - - A4 - - D5 - F5 - E5 - D5 - - - | C5 - - G4 - - C5 - E5 - D5 - C5 - - - |' +
         'Bb4 - - F4 - - Bb4 - D5 - C5 - Bb4 - - - | A4 - C#5 - E5 - A5 - G5 - E5 - C#5 - - -',
    bas: 'D3 - - - A2 - - - D3 - - - A2 - - - | C3 - - - G2 - - - C3 - - - G2 - - - |' +
         'Bb2 - - - F2 - - - Bb2 - - - F2 - - - | A2 - - - E2 - - - A2 - - - E2 - - -',
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* Cangrejeros: calipso de playa */
  playa: { bpm: 94, mw: 'triangle', mv: 0.14, pluck: true, bw: 'triangle', bv: 0.2,
    mel: 'E5 - - G5 - - E5 - C5 - D5 - E5 - - - | F5 - - A5 - - F5 - D5 - E5 - F5 - - - |' +
         'G5 - - E5 - - C5 - G4 - A4 - B4 - - - | C5 - E5 - D5 - B4 - C5 _ _ _ - - - -',
    bas: 'C3 - - C3 - - G2 - C3 - - C3 - - G2 - | F2 - - F2 - - C3 - D3 - - D3 - - A2 - |' +
         'C3 - - C3 - - G2 - E2 - - E2 - - G2 - | G2 - - G2 - - D3 - C3 - - C3 - - G2 -',
    k: 'k.......k.......', h: '........h.......' },

  /* Pesadilla en Halloween: de miedo */
  miedo: { bpm: 92, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.18,
    mel: 'A4 - C5 - E5 - D#5 - E5 - - - C5 - - - | A4 - C5 - E5 - F5 - E5 - - - B4 - - - |' +
         'A4 - C5 - E5 - G5 - F5 - E5 - D5 - C5 - | B4 - - - G#4 - - - A4 _ _ _ - - - -',
    bas: ochos('A2', 8) + ' ' + ochos('A2', 8) + ' ' + ochos('F2', 8) + ' ' + ochos('E2', 8),
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* Gran Travesía a Nado: arpegios como olas */
  agua: { bpm: 84, mw: 'sine', mv: 0.1, pluck: true, bw: 'triangle', bv: 0.2,
    mel: rep('F4 A4 C5 F5 A5 F5 C5 A4', 2) + ' ' + rep('D4 F4 A4 D5 F5 D5 A4 F4', 2) + ' ' +
         rep('Bb3 D4 F4 Bb4 D5 Bb4 F4 D4', 2) + ' ' + rep('C4 E4 G4 C5 E5 C5 G4 E4', 2),
    bas: 'F2 _ _ _ - - - - F2 _ _ _ - - - - | D2 _ _ _ - - - - D2 _ _ _ - - - - |' +
         'Bb1 _ _ _ - - - - Bb1 _ _ _ - - - - | C2 _ _ _ - - - - C2 _ _ _ - - - -',
    k: 'k.......k.......', h: '........h.......' },

  /* Bici Loca en el Pumptrack: rock */
  rock: { bpm: 108, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.18,
    mel: 'E5 - E5 G5 - E5 A5 - E5 - B5 - A5 - G5 - | E5 - E5 G5 - E5 A5 - G5 - E5 - D5 - E5 - |' +
         'E5 - E5 G5 - E5 A5 - E5 - B5 - A5 - G5 - | G5 - G5 A5 - G5 B5 - D6 - B5 - A5 - G5 -',
    bas: ochos('E2', 8) + ' ' + ochos('E2', 8) + ' ' + ochos('E2', 8) + ' ' + ochos('G2', 4) + ' ' + ochos('A2', 4),
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* Patines en Nochebuena: villancico popular con cascabeles */
  navidad: { bpm: 100, mw: 'triangle', mv: 0.14, bw: 'triangle', bv: 0.18,
    mel: 'D5 - G5 - G5 A5 G5 F#5 E5 - E5 - E5 - - - | A5 - A5 B5 A5 G5 F#5 - D5 - D5 - - - - - |' +
         'B5 - B5 C6 B5 A5 G5 - E5 - E5 - D5 - D5 - | E5 - A5 - F#5 - G5 _ _ _ - - - - - -',
    bas: 'G2 - - - D3 - - - C3 - - - G2 - - - | A2 - - - E3 - - - D3 - - - A2 - - - |' +
         'B2 - - - F#2 - - - E2 - - - B2 - - - | C3 - - - D3 - - - G2 - - - D2 - - -',
    k: 'k.......k.......', b: 'b.......b.......' },

  /* Ballet con Constantina: vals (3 tiempos). El juego lo sincroniza con las estrellas. */
  vals: { bpm: 120, paso: 12, mw: 'sine', mv: 0.12, bw: 'triangle', bv: 0.2, aw: 'triangle', av: 0.035, pluck: true,
    mel: 'F#5 _ _ _ A5 _ _ _ A5 _ _ _ | G5 _ _ _ E5 _ _ _ E5 _ _ _ |' +
         'E5 _ _ _ G5 _ _ _ C#6 _ B5 _ | A5 _ _ _ F#5 _ _ _ D5 _ _ _',
    bas: 'D2 _ _ _ - - - - - - - - | A1 _ _ _ - - - - - - - - | A1 _ _ _ - - - - - - - - | D2 _ _ _ - - - - - - - -',
    acc: '- - - - F#4+A4+D5 - - - F#4+A4+D5 - - - | - - - - E4+G4+C#5 - - - E4+G4+C#5 - - - |' +
         '- - - - E4+G4+C#5 - - - E4+G4+C#5 - - - | - - - - F#4+A4+D5 - - - F#4+A4+D5 - - -',
    k: 'k...........', h: '....h...h...' },

  /* ¡Torpedos a babor!: canción de piratas (6/8) */
  piratas: { bpm: 100, paso: 12, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.2, aw: 'triangle', av: 0.035, pluck: true,
    mel: 'D5 _ _ _ A4 _ D5 _ F5 _ E5 _ | D5 _ _ _ C5 _ A4 _ _ _ - - |' +
         'Bb4 _ _ _ D5 _ F5 _ _ _ A5 _ | G5 _ F5 _ E5 _ D5 _ _ _ - -',
    bas: 'D2 _ _ - - - A2 _ _ - - - | C3 _ _ - - - A2 _ _ - - - | Bb2 _ _ - - - F2 _ _ - - - | A2 _ _ - - - D2 _ _ - - -',
    acc: '- - - D4+F4+A4 - - - - - D4+F4+A4 - - | - - - C4+E4+G4 - - - - - C4+E4+G4 - - |' +
         '- - - Bb3+D4+F4 - - - - - Bb3+D4+F4 - - | - - - A3+C#4+E4 - - - - - D4+F4+A4 - -',
    k: 'k.....k.....', h: '...h.....h..' },

  /* Ready, set, go!: olímpica */
  olimpica: { bpm: 112, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.2,
    mel: 'G4 - C5 - E5 - G5 _ _ - E5 - G5 _ _ - | A5 - G5 - F5 - E5 - D5 _ _ - - - - - |' +
         'F4 - B4 - D5 - F5 _ _ - D5 - F5 _ _ - | G5 - F5 - E5 - D5 - C5 _ _ - - - - -',
    bas: ochos('C3', 8) + ' ' + ochos('F2', 8) + ' ' + ochos('G2', 8) + ' ' + ochos('C3', 8),
    k: 'k.......k.......', s: '............s...', h: '........h.......' },

  /* Llegada a Manolo y pregunta: para pensar */
  pensar: { bpm: 72, mw: 'sine', mv: 0.1, pluck: true, bw: 'triangle', bv: 0.16, aw: 'sine', av: 0.03,
    mel: 'C5 - - - E5 - - - G5 - - - E5 - - - | D5 - - - F5 - - - A5 - - - F5 - - - |' +
         'E5 - - - G5 - - - C6 - - - G5 - - - | F5 - - - D5 - - - B4 - - - G4 - - -',
    bas: 'C3 _ _ _ _ _ _ _ G2 _ _ _ _ _ _ _ | D3 _ _ _ _ _ _ _ A2 _ _ _ _ _ _ _ |' +
         'C3 _ _ _ _ _ _ _ E3 _ _ _ _ _ _ _ | G2 _ _ _ _ _ _ _ G2 _ _ _ _ _ _ _',
    acc: 'C4+E4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | D4+F4+A4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ |' +
         'C4+E4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | B3+D4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _',
    h: '........h.......' },

  /* Enigmas: curiosa y tranquila, para pensar sin prisa */
  enigma: { bpm: 76, mw: 'sine', mv: 0.1, pluck: true, bw: 'triangle', bv: 0.14, aw: 'sine', av: 0.03,
    mel: 'E5 - - - G5 - - - B5 - - - A5 - - - | G5 - - - E5 - - - D5 - - - - - - - |' +
         'C5 - - - E5 - - - A5 - - - G5 - - - | F#5 - - - D5 - - - E5 - - - - - - -',
    bas: 'E3 _ _ _ _ _ _ _ B2 _ _ _ _ _ _ _ | C3 _ _ _ _ _ _ _ G2 _ _ _ _ _ _ _ |' +
         'A2 _ _ _ _ _ _ _ E3 _ _ _ _ _ _ _ | D3 _ _ _ _ _ _ _ B2 _ _ _ _ _ _ _',
    acc: 'E4+G4+B4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | C4+E4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ |' +
         'A3+C4+E4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | D4+F#4+A4 _ _ _ _ _ _ _ B3+D#4+F#4 _ _ _ _ _ _ _' },

  /* ¿Quién se llevó el huevo de oro?: de detectives, de puntillas */
  misterio: { bpm: 72, mw: 'triangle', mv: 0.09, pluck: true, bw: 'triangle', bv: 0.16,
    mel: 'A4 - - C5 - - E5 - - - D#5 - E5 - - - | - - - - C5 - - - B4 - - - A4 - - - |' +
         'F4 - - A4 - - C5 - - - B4 - A4 - - - | G#4 - - - B4 - - - E4 - - - - - - -',
    bas: 'A2 - - - E2 - - - A2 - - - E2 - - - | A2 - - - E2 - - - A2 - - - C3 - - - |' +
         'F2 - - - C3 - - - F2 - - - C3 - - - | E2 - - - B2 - - - E2 - - - G#2 - - -',
    k: 'k...............' },

  /* El loro repite: solo un fondo suave, para oír bien los tambores */
  calma: { bpm: 70, bw: 'sine', bv: 0.12, aw: 'sine', av: 0.025,
    bas: 'C3 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | A2 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ |' +
         'F2 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | G2 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _',
    acc: 'C4+E4+G4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | A3+C4+E4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ |' +
         'F3+A3+C4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _ | G3+B3+D4 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _' },

  /* Victoria: fanfarria */
  victoria: { bpm: 104, mw: 'triangle', mv: 0.1, bw: 'triangle', bv: 0.2,
    mel: 'C5 - C5 - C5 - G5 _ _ _ E5 - G5 - C6 _ | _ _ - - A5 - G5 - E5 - F5 - G5 _ _ _ |' +
         'C5 - C5 - C5 - G5 _ _ _ E5 - G5 - C6 _ | _ _ - - D6 - B5 - C6 _ _ _ - - - -',
    bas: 'C3 - - - G2 - - - C3 - - - G2 - - - | F2 - - - F2 - - - C3 - - - C3 - - - |' +
         'C3 - - - G2 - - - C3 - - - G2 - - - | G2 - - - G2 - - - C3 - - - - - - -',
    k: 'k.......k.......', s: '............s...', h: '........h.......' }
};

/* Canciones grabadas (archivo en musica/). Si un nombre está aquí, suena la canción y no las notas. */
var PISTAS = { jungla: 1, bosque: 1, pradera: 1, playa: 1, nieve: 1, navidad: 1, carrera: 1, enigma: 1, enigma2: 1,
  portada: 1, aventura: 1, ciudad: 1, victoria: 1, montana: 1, miedo: 1, piratas: 1 };

/* Qué suena en cada minijuego (se completa en Musica.asignar). */
var MUSICA_MINI = { trex: 'montana', cachorros: 'ciudad', esqui: 'nieve', pesca: 'playa',
  lagartijas: 'pradera', cangrejos: 'playa', halloween: 'miedo', natacion: 'playa', bici: 'carrera',
  patinaje: 'navidad', ballet: 'vals', bolas: 'nieve', jungla: 'jungla', piratas: 'piratas', carrera: 'carrera',
  buggy: 'aventura', motos: 'carrera', ciruelas: 'pradera', barbacoa: 'playa',
  aviones: 'pradera', casaarbol: 'aventura', excavadora: 'ciudad', tirolina: 'playa', fondue: 'navidad', mouettes: 'playa', lego: 'enigma', rocodromo: 'aventura', fuegos: 'verano', misterio: 'enigma2',
  trilero: 'enigma', adivinanzas: 'enigma', detective: 'enigma2', loro: 'calma', cambio: 'enigma' };

var NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function notaHz(n) {
  var m = /^([A-G])(#|b)?(\d)$/.exec(n);
  if (!m) return 0;
  var midi = 12 * (parseInt(m[3], 10) + 1) + NOTAS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}
/* Convierte una pista de notas en una lista de pasos: null o { f: [frecuencias], len: pasos } */
function pistaNotas(str) {
  if (!str) return null;
  var tk = str.split(/\s+/), out = [], i, j;
  for (i = 0; i < tk.length; i++) if (tk[i] && tk[i] !== '|') out.push(tk[i]);
  var pasos = [];
  for (i = 0; i < out.length; i++) {
    var t = out[i];
    if (t === '-' || t === '_') { pasos.push(null); continue; }
    var len = 1;
    for (j = i + 1; j < out.length && out[j] === '_'; j++) len++;
    var fs = t.split('+'), hz = [];
    for (j = 0; j < fs.length; j++) { var f = notaHz(fs[j]); if (f) hz.push(f); }
    pasos.push({ f: hz, len: len });
  }
  return pasos;
}
function pistaGolpes(str) { return str ? str.replace(/[\s|]/g, '') : null; }

var Musica = {
  gain: null, ruido: null, actual: null, cancion: null, paso: 0, siguiente: 0, timer: null,
  durPaso: 0.1, vol: 0.08, filtro: null,

  preparar: function () {
    for (var k in CANCIONES) {
      var c = CANCIONES[k];
      c.pMel = pistaNotas(c.mel); c.pBas = pistaNotas(c.bas); c.pAcc = pistaNotas(c.acc);
      c.gK = pistaGolpes(c.k); c.gS = pistaGolpes(c.s); c.gH = pistaGolpes(c.h); c.gB = pistaGolpes(c.b);
    }
    var self = this;
    this.timer = setInterval(function () { self.programar(); }, 30);
  },
  asignar: function () {
    var esc = { jungla: ['EntradaScene', 'TitleScene', 'NumPlayersScene', 'CharSelectScene', 'IntroScene'],
      bosque: ['BoardScene'], enigma2: ['LlegadaScene', 'QuizScene'], victoria: ['WinScene'] };
    for (var m in esc) for (var i = 0; i < esc[m].length; i++) {
      var C = window[esc[m][i]];
      if (C) C.prototype.musica = m;
    }
    for (var k in MUSICA_MINI) if (MINIJUEGOS[k]) MINIJUEGOS[k].prototype.musica = MUSICA_MINI[k];
  },
  escena: function (s) { if (s && s.musica) this.tocar(s.musica); },

  tocar: function (nombre) {
    if (this.actual === nombre) return;
    if (PISTAS[nombre]) { this.actual = nombre; this.cancion = null; this.ponerPista(nombre); return; }
    if (!CANCIONES[nombre]) return;
    this.ponerPista(null);
    this.actual = nombre; this.cancion = CANCIONES[nombre];
    this.durPaso = 60 / this.cancion.bpm / 4;
    this.paso = 0;
    this.siguiente = Sound.ac ? Sound.ac.currentTime + 0.08 : 0;
  },
  /* Cambia el tempo para que cada compás dure 'compas' segundos y empiece en 'tiempo'. */
  sincronizar: function (compas, tiempo) {
    var c = this.cancion, ac = Sound.ac;
    if (!c || !ac) return;
    var pc = c.paso || 16, d = compas / pc;
    var ahora = this.siguiente;
    /* ¿coincide ya un inicio de compás con 'tiempo'? */
    var fase = (this.paso % pc) * d;
    var desfase = ((tiempo - (ahora - fase)) % compas + compas) % compas;
    if (Math.abs(this.durPaso - d) < 0.001 && (desfase < 0.04 || compas - desfase < 0.04)) return;
    this.durPaso = d;
    var n = Math.ceil((tiempo - ac.currentTime - 0.05) / compas);
    var inicio = tiempo - n * compas;
    var pasos = Math.ceil((ac.currentTime + 0.05 - inicio) / d);
    this.siguiente = inicio + pasos * d;
    this.paso = ((pasos % pc) + pc) % pc;
  },

  asegurarNodos: function () {
    var ac = Sound.ac;
    if (!ac || this.gain) return !!ac;
    /* Un filtro quita los agudos chillones: la música suena más suave y redonda. */
    this.filtro = ac.createBiquadFilter(); this.filtro.type = 'lowpass'; this.filtro.frequency.value = 2400; this.filtro.Q.value = 0.5;
    this.filtro.connect(Sound.master);
    this.gain = ac.createGain(); this.gain.gain.value = 0; this.gain.connect(this.filtro);
    var len = ac.sampleRate, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.ruido = buf;
    this.siguiente = ac.currentTime + 0.1;
    return true;
  },
  volumenObjetivo: function () {
    if (Sound.muted) return 0;
    var s = Game.scene;
    var habla = Voz.hablando() || (s && s.d && s.d.habla && s.d.habla());
    return habla ? this.vol * 0.3 : this.vol;
  },
  /* ---- Canciones grabadas: un elemento <audio> en bucle, con fundido al cambiar ---- */
  audio: null, saliendo: [],
  ponerPista: function (nombre) {
    if (this.audio) { this.audio.v = this.audioVol; this.saliendo.push(this.audio); this.audio = null; }
    if (!nombre) return;
    var a;
    try { a = new Audio('musica/' + nombre + '.mp3?v=' + MUSICA_VERSION); } catch (e) { return; }
    a.loop = true; a.volume = 0; a.preload = 'auto';
    this.audio = a; this.audioVol = 0;
    /* Si se puede, la canción pasa por WebAudio con su propio volumen: así se puede bajar también
       en iPhone/iPad (allí el volumen del <audio> no se puede cambiar). */
    a.nodo = null; a.probado = false;
    this.conectar(a);
  },
  conectar: function (a) {
    if (a.probado || !Sound.ac || location.protocol === 'file:') return;
    a.probado = true;
    try {
      var g = Sound.ac.createGain(); g.gain.value = Math.max(0, Math.min(1, a.volume));
      Sound.ac.createMediaElementSource(a).connect(g); g.connect(Sound.ac.destination);
      a.nodo = g; a.volume = 1;
    } catch (e) { a.nodo = null; }
  },
  pistas: function () {
    var dt = 0.03, i, a;
    for (i = this.saliendo.length - 1; i >= 0; i--) {
      a = this.saliendo[i];
      a.v = Math.max(0, (a.v || 0) - dt * 0.5);
      this.ponerVol(a, a.v);
      if (a.v <= 0.005) { try { a.pause(); a.src = ''; } catch (e) { /* nada */ } this.saliendo.splice(i, 1); }
    }
    a = this.audio;
    if (!a) return;
    this.conectar(a);
    /* Las canciones ya están grabadas muy bajitas en el archivo (unos 20 dB por debajo de la voz),
       porque algunas teles no hacen caso al volumen que pone el juego. Aquí solo se bajan más
       mientras habla Manolo, en los aparatos que sí lo permiten. */
    var obj = this.vol > 0 ? this.volumenObjetivo() / this.vol : 0;
    if (obj > 0 && a.paused && !this.intentando && Sound.ac) {
      var self = this; this.intentando = true;
      try {
        var pr = a.play();
        if (pr && pr.then) pr.then(function () { self.intentando = false; }, function () { self.intentando = false; });
        else this.intentando = false;
      } catch (e) { this.intentando = false; }
    }
    this.audioVol += (obj - this.audioVol) * Math.min(1, dt * 3);
    this.ponerVol(a, this.audioVol);
    if (obj === 0 && this.audioVol < 0.01 && !a.paused) { try { a.pause(); } catch (e) { /* nada */ } }
  },

  ponerVol: function (a, v) {
    v = Math.max(0, Math.min(1, v));
    if (a.nodo) { try { a.nodo.gain.value = v; } catch (e) { /* nada */ } return; }
    try { a.volume = v; } catch (e) { /* nada */ }
  },
  programar: function () {
    this.pistas();
    if (!this.cancion || !this.asegurarNodos()) return;
    var ac = Sound.ac;
    this.gain.gain.setTargetAtTime(this.volumenObjetivo(), ac.currentTime, 0.15);
    if (this.siguiente < ac.currentTime - 0.3) this.siguiente = ac.currentTime + 0.05;
    while (this.siguiente < ac.currentTime + 0.15) {
      if (!Sound.muted) this.tocarPaso(this.cancion, this.paso, this.siguiente);
      this.siguiente += this.durPaso; this.paso++;
    }
  },
  tocarPaso: function (c, p, t) {
    var d = this.durPaso;
    this.nota(c.pMel, p, t, d, c.mw || 'square', c.mv || 0.05, c.pluck);
    this.nota(c.pBas, p, t, d, c.bw || 'triangle', c.bv || 0.2, false);
    this.nota(c.pAcc, p, t, d, c.aw || 'triangle', c.av || 0.04, c.aw ? false : true);
    if (c.gK && c.gK.charAt(p % c.gK.length) === 'k') this.bombo(t);
    if (c.gS && c.gS.charAt(p % c.gS.length) === 's') this.golpe(t, 0.1, 1500, 'bandpass', 0.08);
    if (c.gH && c.gH.charAt(p % c.gH.length) === 'h') this.golpe(t, 0.04, 6000, 'highpass', 0.025);
    if (c.gB && c.gB.charAt(p % c.gB.length) === 'b') { this.golpe(t, 0.07, 7000, 'highpass', 0.03); this.osc(2200 + Math.random() * 300, t, 0.05, 'sine', 0.008, true); }
  },
  nota: function (pista, p, t, d, wave, vol, pluck) {
    if (!pista) return;
    var e = pista[p % pista.length];
    if (!e) return;
    for (var i = 0; i < e.f.length; i++) this.osc(e.f[i], t, e.len * d, wave, vol, pluck);
  },
  osc: function (f, t, dur, wave, vol, pluck) {
    var ac = Sound.ac, o = ac.createOscillator(), g = ac.createGain();
    o.type = wave; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + (pluck ? 0.015 : 0.04));
    if (pluck) g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.6) + 0.15);
    else { g.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.04)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04); }
    o.connect(g); g.connect(this.gain);
    o.start(t); o.stop(t + dur + 0.2);
  },
  bombo: function (t) {
    var ac = Sound.ac, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.14);
    g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + 0.22);
  },
  golpe: function (t, dur, freq, tipo, vol) {
    var ac = Sound.ac, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = this.ruido; f.type = tipo; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.gain);
    src.start(t, Math.random() * 0.8); src.stop(t + dur + 0.02);
  }
};
Musica.preparar();
