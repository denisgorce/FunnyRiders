// Tracés des 10 circuits et géométrie de la route (aucune dépendance, testable avec node)
// Repère : s = distance le long de la route, d = écart latéral (positif à droite), angle positif à droite.
var CIRCUITS = [
  {
    id: 'corniche', nom: 'Riviera Gelato', borne: 'D 41', cap: '#f2b705', difficulte: 1,
    resume: 'Glaces géantes et canards en bord de mer',
    largeur: 12.5, raccourci: { a: 1932, b: 2286, c: -1, f: 0.8, nom: 'Grotte aux Glaces' }, theme: 'corniche', depart: 420, graine: 11, vivants: [0],
    // [x, z, altitude]
    pts: [[-330, 150, 21], [-200, 172, 17], [-70, 150, 15], [40, 172, 18], [170, 188, 22], [300, 150, 24], [352, 45, 27],
      [404, 6, 28], [434, -39, 29], [427, -80, 30], [391, -99, 31], [338, -85, 31], [285, -48, 32], [165, -40, 36],
      [120, 6, 38], [66, 18, 41], [42, 51, 40], [8, 67, 39], [-29, 55, 38], [-53, 25, 39], [-51, -13, 41],
      [-29, -47, 43], [-37, -101, 44], [-10, -160, 44], [-4, -236, 42], [-31, -294, 40], [-83, -312, 39], [-132, -286, 39],
      [-149, -224, 40], [-130, -150, 42], [-205, -70, 37], [-318, -58, 31], [-398, 30, 26]]
  },
  {
    id: 'sousbois', nom: 'Forêt Bonbon', borne: 'D 17', cap: '#f2b705', difficulte: 2,
    resume: 'Virages rapides entre les champignons',
    largeur: 11.5, raccourci: { a: 482, b: 812, c: -1, f: 0.8, nom: 'Tronc Creux' }, theme: 'foret', depart: 2280, graine: 23, vivants: [1],
    pts: [[-260, 60, 6], [-190, 140, 9], [-90, 150, 14], [-20, 95, 11], [50, 62, 6], [130, 100, 9], [190, 170, 14],
      [290, 160, 17], [330, 70, 12], [280, -10, 7], [190, -40, 4], [130, -110, 8], [124, -169, 8], [129, -220, 7],
      [99, -250, 7], [49, -249, 7], [-3, -257, 7], [-38, -231, 8], [-40, -176, 8], [-1, -139, 8], [35, -113, 7],
      [36, -78, 7], [8, -49, 6], [-13, -16, 6], [-46, -11, 6], [-78, -37, 5], [-120, -60, 5], [-130, -129, 7],
      [-130, -187, 8], [-164, -215, 10], [-213, -206, 10], [-260, -207, 11], [-289, -176, 11], [-285, -122, 11], [-290, -60, 10]]
  },
  {
    id: 'canyon', nom: 'Canyon Disco', borne: 'N 113', cap: '#d8322a', difficulte: 3,
    resume: 'Lignes droites, cactus à lunettes et looping',
    largeur: 12.5, looping: 2083, raccourci: { a: 1656, b: 1925, c: 1, f: 1.4, nom: 'Mine Abandonnée' }, theme: 'canyon', depart: 200, graine: 37,
    pts: [[-380, -120, 8], [-230, -128, 7], [-80, -122, 9], [70, -130, 12], [116, -163, 15], [191, -168, 16], [224, -222, 15],
      [253, -271, 14], [293, -280, 13], [328, -252, 13], [370, -231, 13], [376, -189, 14], [337, -144, 15], [290, -90, 16],
      [292, -20, 17], [215, 8, 18], [120, -20, 17], [40, 0, 14], [-8, -25, 13], [-51, -41, 11], [-80, -24, 10],
      [-84, 12, 10], [-97, 47, 10], [-78, 75, 10], [-29, 76, 11], [30, 70, 12], [100, 110, 13], [210, 118, 17],
      [262, 180, 20], [205, 240, 21], [80, 236, 17], [-60, 228, 12], [-200, 222, 9], [-223, 295, 11], [-261, 329, 12],
      [-297, 313, 12], [-333, 295, 11], [-332, 244, 10], [-290, 180, 8], [-268, 105, 9], [-180, 72, 10], [-190, 5, 9],
      [-300, -10, 7], [-354, 25, 8], [-397, 58, 8], [-435, 49, 9], [-455, 9, 9], [-480, -24, 9], [-471, -61, 9],
      [-427, -87, 9]]
  },
  {
    id: 'col', nom: 'Col en Fête', borne: 'D 902', cap: '#f2b705', difficulte: 4,
    resume: "Lacets enneigés, sapins et sucres d'orge",
    largeur: 11, raccourci: { a: 1410, b: 1668, c: -1, f: 1.4, nom: 'Grotte de Glace' }, theme: 'neige', depart: 80, graine: 41,
    pts: [[-250, 190, 10], [-120, 200, 12], [10, 192, 16], [130, 200, 21], [205, 165, 25], [270, 166, 25], [322, 159, 24],
      [340, 130, 24], [324, 97, 25], [316, 63, 25], [284, 51, 26], [239, 73, 27], [190, 105, 28], [90, 92, 33],
      [-30, 100, 38], [-54, 132, 40], [-92, 131, 42], [-111, 98, 42], [-95, 62, 41], [-60, 8, 44], [50, 0, 49],
      [160, 8, 54], [222, -40, 57], [180, -98, 59], [60, -108, 58], [-70, -92, 53], [-190, -112, 46], [-222, -161, 42],
      [-265, -174, 39], [-292, -138, 38], [-341, -134, 38], [-372, -112, 38], [-430, -141, 37], [-480, -155, 36], [-506, -125, 35],
      [-503, -77, 35], [-507, -32, 35], [-482, -4, 35], [-434, -14, 35], [-378, -38, 36], [-349, -11, 34], [-302, 0, 31],
      [-252, -40, 27], [-205, -30, 24], [-202, 18, 23], [-248, 62, 24], [-262, 122, 17], [-345, 140, 13], [-350, 186, 11]]
  },
  {
    id: 'nuit', nom: 'Neon City', borne: 'N 7', cap: '#d8322a', difficulte: 5,
    resume: 'Angles droits sous les boules à facettes',
    largeur: 12.5, raccourci: { a: 2014, b: 2381, c: -1, f: 0.8, nom: 'Tunnel du Métro' }, theme: 'nuit', depart: 130, graine: 53,
    pts: [[-300, 160, 4], [-150, 162, 4], [0, 160, 4], [49, 225, 2], [86, 283, 2], [123, 297, 2], [148, 269, 2],
      [177, 253, 2], [175, 211, 2], [139, 159, 2], [104, 95, 4], [150, 62, 4], [260, 58, 5], [312, 20, 6],
      [358, 21, 6], [399, 25, 7], [421, 7, 7], [420, -22, 7], [426, -53, 7], [406, -73, 7], [362, -71, 7],
      [310, -70, 7], [270, -120, 7], [253, -176, 7], [247, -225, 7], [217, -249, 6], [176, -240, 6], [131, -239, 6],
      [106, -208, 6], [116, -155, 5], [120, -90, 5], [105, -30, 4], [55, 0, 4], [45, 46, 5], [9, 69, 6],
      [-28, 48, 5], [-40, 2, 4], [-86, -34, 4], [-95, -110, 5], [-140, -152, 5], [-260, -150, 5], [-322, -120, 5],
      [-330, -40, 4], [-292, 0, 4], [-222, 14, 4], [-208, 62, 4], [-262, 84, 4], [-350, 82, 4], [-388, 118, 4],
      [-360, 156, 4]]
  },
  {
    id: 'ferme', nom: 'Ferme en Folie', borne: 'C 12', cap: '#ffffff', difficulte: 2,
    resume: 'Poules, vaches et ponts de bois',
    largeur: 12.5, raccourci: { a: 410, b: 692, c: -1, f: 0.8, nom: 'Grange Mystère' }, theme: 'ferme', depart: 1006, graine: 67, delta: true, vivants: [1, 2], nbObst: 3,
    ponts: [[1064, 72], [1338, 92]], // [milieu, longueur] en mètres
    pts: [[-340, 110, 10], [-377, 184, 12], [-380, 253, 14], [-344, 291, 15], [-309, 317, 15], [-265, 311, 15], [-199, 326, 16],
      [-148, 339, 17], [-119, 311, 17], [-130, 268, 17], [-182, 247, 15], [-249, 231, 13], [-261, 178, 15], [-281, 146, 16],
      [-262, 108, 17], [-217, 88, 17], [-175, 104, 17], [-120, 120, 16], [-20, 150, 20], [90, 190, 18], [210, 180, 14],
      [310, 130, 10], [330, 20, 8], [250, -50, 10], [150, -20, 14], [60, -60, 18], [70, -150, 22], [-30, -200, 20],
      [-150, -170, 15], [-190, -70, 12], [-270, -40, 10], [-370, 10, 9]]
  },
  {
    id: 'jungle', nom: 'Jungle Tamtam', borne: 'Piste 9', cap: '#ffd23a', difficulte: 3,
    resume: 'Temples, grenouilles et ponts de lianes',
    largeur: 11.5, raccourci: { a: 2170, b: 2428, c: 1, f: 1.1, nom: 'Temple Oublié' }, theme: 'jungle', depart: 2642, graine: 71, delta: true, vivants: [1, 2], nbObst: 3,
    ponts: [[492, 92], [1738, 88]], // [milieu, longueur] en mètres
    pts: [[-320, 40, 14], [-360, 136, 16], [-342, 214, 17], [-353, 278, 19], [-338, 314, 21], [-305, 315, 22], [-270, 312, 23],
      [-232, 267, 23], [-184, 270, 24], [-156, 230, 24], [-170, 180, 22], [-90, 110, 26], [-94, 73, 24], [-80, 42, 22],
      [-48, 28, 21], [-14, 35, 21], [6, 63, 22], [10, 100, 24], [70, 180, 20], [180, 205, 18], [290, 150, 22],
      [325, 96, 25], [355, 56, 27], [347, 5, 29], [312, -25, 30], [271, -11, 31], [210, -10, 32], [120, 30, 30],
      [30, -20, 26], [70, -110, 22], [190, -120, 18], [234, -98, 20], [274, -106, 21], [329, -96, 20], [376, -92, 19],
      [399, -120, 19], [392, -161, 18], [392, -205, 17], [364, -229, 17], [316, -215, 16], [260, -190, 16], [170, -260, 18],
      [20, -240, 22], [-100, -190, 26], [-130, -90, 22], [-230, -70, 16]]
  },
  {
    id: 'falaises', nom: 'Falaises Pirates', borne: 'D 13', cap: '#e2342b', difficulte: 3,
    resume: 'Ponts suspendus au-dessus des pieuvres',
    largeur: 12, raccourci: { a: 474, b: 768, c: 1, f: 1.1, nom: 'Cale du Galion' }, theme: 'falaises', depart: 960, graine: 79, delta: true, vivants: [1],
    ponts: [[270, 96], [960, 130], [1474, 130], [3308, 130]], // [milieu, longueur] en mètres
    pts: [[-229, -162, 24], [-138, -241, 28], [-9, -230, 32], [120, -247, 36], [204, -152, 40], [293, -60, 42], [258, 46, 40],
      [241, 166, 36], [106, 207, 33], [-14, 267, 30], [-129, 213, 28], [-235, 212, 27], [-324, 156, 26], [-304, 61, 27],
      [-198, 48, 30], [-74, 110, 34], [64, 97, 38], [126, 63, 35], [179, 47, 37], [196, 16, 38], [208, -15, 38],
      [183, -45, 37], [126, -63, 34], [64, -97, 36], [-74, -110, 31], [-198, -48, 28], [-304, -61, 25], [-353, -11, 25],
      [-392, 28, 25], [-433, 27, 25], [-449, -8, 26], [-425, -55, 26], [-403, -118, 27], [-460, -190, 28], [-455, -252, 28],
      [-398, -275, 27], [-364, -351, 27], [-309, -370, 27], [-283, -318, 26], [-312, -240, 26], [-325, -196, 23], [-311, -158, 22],
      [-271, -146, 22]]
  },
  {
    id: 'volcan', nom: 'Volcan Chamallow', borne: 'N 666', cap: '#ff5f2a', difficulte: 4,
    resume: 'Rivières de lave, dragons et guimauves',
    largeur: 12, raccourci: { a: 2575, b: 2845, c: 1, f: 0.8, nom: 'Tube de Lave' }, theme: 'volcan', depart: 2423, graine: 83, delta: true, vivants: [1],
    ponts: [[420, 112], [2225, 84], [2487, 112]], // [milieu, longueur] en mètres
    pts: [[346, 0, 20], [382, -60, 21], [434, -79, 21], [479, -52, 21], [494, -2, 21], [463, 43, 20], [395, 63, 19],
      [388, 104, 19], [374, 142, 20], [326, 137, 21], [259, 82, 24], [215, 100, 24], [179, 111, 25], [160, 149, 26],
      [168, 184, 28], [197, 194, 30], [233, 222, 32], [216, 299, 33], [265, 345, 32], [298, 389, 30], [283, 426, 30],
      [239, 441, 29], [200, 463, 29], [163, 449, 30], [151, 399, 31], [146, 337, 32], [66, 326, 30], [-51, 254, 26],
      [-108, 163, 30], [-193, 142, 38], [-340, 109, 44], [-391, 0, 40], [-296, -94, 34], [-171, -125, 30], [-105, -159, 24],
      [-48, -237, 18], [65, -322, 14], [195, -296, 16], [241, -177, 18], [286, -91, 19], [257, -57, 22], [264, -11, 23],
      [303, 13, 22]]
  },
  {
    id: 'espace', nom: 'Lune Party', borne: 'Orbite 7', cap: '#46e8ff', difficulte: 5,
    resume: 'Faible gravité : des sauts géants',
    largeur: 13, raccourci: { a: 668, b: 962, c: 1, f: 0.8, nom: 'Trou de Ver' }, theme: 'espace', depart: 476, graine: 97, delta: true, vivants: [1, 2], nbObst: 3, gravite: 0.62,
    ponts: [[178, 120], [1206, 160], [2938, 150]], // [milieu, longueur] en mètres
    pts: [[-390, 20, 16], [-330, 130, 20], [-200, 165, 26], [-60, 150, 32], [60, 190, 36], [200, 200, 32], [330, 150, 26],
      [366, 113, 26], [396, 102, 27], [403, 51, 26], [383, -6, 26], [346, -27, 25], [300, -60, 24], [170, -50, 30],
      [80, -110, 34], [130, -210, 30], [40, -280, 24], [-110, -260, 20], [-190, -170, 24], [-234, -144, 25], [-238, -93, 26],
      [-199, -58, 27], [-150, -70, 28], [-134, -118, 27], [-98, -126, 26], [-58, -94, 26], [-38, -47, 26], [-54, -13, 26],
      [-105, -11, 26], [-130, 30, 25], [-171, 55, 24], [-209, 47, 23], [-230, 10, 22], [-300, -60, 16], [-319, -102, 17],
      [-359, -113, 17], [-391, -158, 17], [-418, -194, 17], [-453, -192, 17], [-479, -160, 17], [-508, -134, 17], [-509, -101, 17],
      [-474, -75, 17], [-435, -45, 17], [-428, -4, 17]]
  }
];
// Arènes du mode bataille : anneaux courts et larges, rangés à la suite des circuits
var NB_COURSES = CIRCUITS.length;
CIRCUITS.push(
  { id: 'arene1', arene: true, nom: 'Arène Bonbon', borne: 'A 1', cap: '#ff4f9a', difficulte: 1, resume: 'Un grand ovale sucré, idéal pour débuter', largeur: 23, theme: 'foret', depart: 0, graine: 131, pts: [[0, -52, 8], [44, -45, 8], [74, -20, 8], [78, 14, 8], [52, 42, 8], [8, 52, 8], [-40, 46, 8], [-74, 24, 8], [-80, -10, 8], [-50, -42, 8]] },
  { id: 'arene2', arene: true, nom: 'Arène Néon', borne: 'A 2', cap: '#46e8ff', difficulte: 3, resume: 'Quatre lignes droites et quatre coins', largeur: 23, theme: 'nuit', depart: 0, graine: 137, pts: [[0, -56, 4], [38, -56, 4], [66, -40, 4], [72, -4, 4], [66, 36, 4], [38, 56, 4], [0, 56, 4], [-38, 56, 4], [-66, 40, 4], [-72, 4, 4], [-66, -36, 4], [-38, -56, 4]] },
  { id: 'arene3', arene: true, nom: 'Arène Lunaire', borne: 'A 3', cap: '#ff5fe0', difficulte: 2, resume: 'Un grand triangle sous les planètes', largeur: 23, theme: 'espace', depart: 0, graine: 149, pts: [[0, -62, 12], [42, -46, 12], [66, -8, 12], [84, 30, 12], [58, 58, 12], [0, 56, 12], [-58, 58, 12], [-84, 30, 12], [-66, -8, 12], [-42, -46, 12]] }
);
// Deux coupes de 5 courses
var COUPES = [{ nom: 'Coupe Gelato', c: [0, 1, 2, 3, 4] }, { nom: 'Coupe Volcan', c: [5, 6, 7, 8, 9] }];

// Hasard reproductible : chaque circuit garde toujours le même décor
function hasard(graine) {
  var a = graine >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function catmull(p0, p1, p2, p3, t) {
  var t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function Piste(def) {
  this.def = def;
  this.demi = def.largeur / 2;
  var P = def.pts, n = P.length, brut = [], i, j, k;
  for (i = 0; i < n; i++) {
    var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], e = P[(i + 2) % n];
    for (j = 0; j < 40; j++) {
      var t = j / 40;
      brut.push([catmull(a[0], b[0], c[0], e[0], t), catmull(a[2], b[2], c[2], e[2], t), catmull(a[1], b[1], c[1], e[1], t)]);
    }
  }
  // Rééchantillonnage à pas constant (environ 2 m)
  var cum = [0], m = brut.length;
  for (i = 0; i < m; i++) {
    var u = brut[i], w = brut[(i + 1) % m];
    cum.push(cum[i] + Math.hypot(w[0] - u[0], w[2] - u[2]));
  }
  var L = cum[m], N = Math.round(L / 2);
  this.L = L; this.N = N; this.pas = L / N;
  var X = this.x = new Float32Array(N), Y = this.y = new Float32Array(N), Z = this.z = new Float32Array(N);
  for (i = 0, k = 0; i < N; i++) {
    var s = (i * this.pas + def.depart) % L;
    if (s < cum[k]) k = 0;
    while (cum[k + 1] < s) k++;
    var f = (s - cum[k]) / (cum[k + 1] - cum[k]), p = brut[k % m], q = brut[(k + 1) % m];
    X[i] = p[0] + (q[0] - p[0]) * f; Y[i] = p[1] + (q[1] - p[1]) * f; Z[i] = p[2] + (q[2] - p[2]) * f;
  }
  lisser(X, 5, 2); lisser(Z, 5, 2); lisser(Y, 10, 3);
  var A = this.angle = new Float32Array(N), K = this.courbure = new Float32Array(N), S = this.pente = new Float32Array(N);
  var prev = 0;
  for (i = 0; i < N; i++) {
    var i0 = (i + N - 1) % N, i1 = (i + 1) % N;
    var an = Math.atan2(Z[i1] - Z[i0], X[i1] - X[i0]);
    if (i > 0) { while (an - prev > Math.PI) an -= 2 * Math.PI; while (an - prev < -Math.PI) an += 2 * Math.PI; }
    A[i] = an; prev = an;
    S[i] = (Y[i1] - Y[i0]) / (2 * this.pas);
  }
  this.tour = Math.round((A[N - 1] - A[0]) / (2 * Math.PI)) * 2 * Math.PI;
  for (i = 0; i < N; i++) {
    var d = A[(i + 1) % N] - A[(i + N - 1) % N];
    while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    K[i] = d / (2 * this.pas);
  }
  lisser(K, 4, 2);
  var B = this.devers = new Float32Array(N);
  for (i = 0; i < N; i++) B[i] = Math.max(-0.09, Math.min(0.09, K[i] * 3.2));
  lisser(B, 8, 2);
  // Ponts : recalés sur la portion la plus droite, à 60 m près
  var self = this; this.ponts = (def.ponts || []).map(function (b) {
    var s, u, mieux = b[0], note = 9; for (s = b[0] - 60; s <= b[0] + 60; s += 4) { var k = 0; for (u = -b[1] / 2; u <= b[1] / 2; u += 6) k = Math.max(k, Math.abs(self.val(K, s + u))); if (k < note - 1e-5) { note = k; mieux = s; } }
    return { s0: mieux - b[1] / 2, s1: mieux + b[1] / 2, l: b[1] };
  });
  this.racc = def.raccourci ? this.creerRaccourci(def.raccourci) : null;
  this.boucle = def.looping ? this.creerBoucle(def.looping) : null;
}
// Looping : au mètre s, la voie de gauche monte dans un anneau de rayon R et redescend sur la voie de droite.
// av et ap : longueur de l'entonnoir avant et après ; k : largeur d'une voie par rapport à la route entière.
// L'anneau se parcourt avec des positions décalées de BOUCLE, de 0 à L mètres : point(), cap(), val() et pos() les comprennent.
var BOUCLE = 2e6, VRILLE = 1.5e6;
Piste.prototype.creerBoucle = function (s) { return { s: s, R: 13, L: 2 * Math.PI * 13, av: 62, ap: 52, k: (this.demi / 2 - 0.45) / this.demi, pente: Math.atan(this.val(this.pente, s)) }; };
Piste.prototype.horsBoucle = function (s) { var B = this.boucle, w = s - BOUCLE; return w < 0 ? B.s + w : w > B.L ? B.s + w - B.L : B.s; }; // position correspondante sur la route
Piste.prototype.depuisBoucle = function (s) { var L = this.L; return s > VRILLE ? 0 : ((s - this.boucle.s) % L + L * 1.5) % L - L / 2; }; // mètres depuis l'entrée du looping, négatif avant
// Voie praticable : c = décalage du milieu, k = largeur restante (1 = toute la route)
Piste.prototype.voie = function (s) {
  var B = this.boucle, q = this.demi / 2, w, e; if (!B || s > RACC / 2 && s < VRILLE) return { c: 0, k: 1 };
  if (s > VRILLE) { w = s - BOUCLE; if (w >= 0 && w <= B.L) return { c: -q * Math.cos(Math.PI * w / B.L), k: B.k }; w = w < 0 ? w : w - B.L; } else w = this.depuisBoucle(s);
  e = w < 0 ? 1 + w / B.av : 1 - w / B.ap; if (e <= 0) return { c: 0, k: 1 }; e = e * e * (3 - 2 * e); return { c: (w < 0 ? -q : q) * e, k: 1 - (1 - B.k) * e };
};
Piste.prototype.derive = function (s, d) { if (!this.boucle || s < VRILLE && Math.abs(this.depuisBoucle(s)) < 1.2) return 0; var a = this.voie(s - 1), b = this.voie(s + 1); return Math.atan((b.c + b.k * d - a.c - a.k * d) / 2); }; // angle de la voie avec l'axe de la route
// Inclinaison avant-arrière, en regardant av mètres plus loin ; un tour complet dans l'anneau
Piste.prototype.tangage = function (s, av) {
  var B = this.boucle, w; av = av || 0; if (B) { w = s > VRILLE ? s - BOUCLE : this.depuisBoucle(s); if (s > VRILLE ? w <= B.L : w < 0 && w > -av) return B.pente + Math.min(6.283185, Math.max(0, w + av) / B.R); } return Math.atan(this.val(this.pente, s + av));
};
// Position d'une moto ou d'un objet posé par elle : comme point(), en suivant les voies du looping
Piste.prototype.pos = function (s, d, h, out) {
  var B = this.boucle; if (!B) return this.point(s, d, h, out); var V = this.voie(s), l = V.c + V.k * d; if (s < VRILLE) return this.point(s, l, h, out);
  var w = s - BOUCLE; if (w < 0 || w > B.L) return this.point(this.horsBoucle(s), l, h, out);
  out = this.point(B.s, l, 0, out); var t = w / B.R, a = this.cap(B.s), f = B.R * Math.sin(t) - (h || 0) * Math.sin(t), u = B.R * (1 - Math.cos(t)) + (h || 0) * Math.cos(t), cp = Math.cos(B.pente), sp = Math.sin(B.pente), g = f * cp - u * sp;
  out.x += Math.cos(a) * g; out.z += Math.sin(a) * g; out.y += f * sp + u * cp; return out;
};
// Raccourci secret : bretelle à part, du mètre a au mètre b, côté c (1 = droite), tirée en courbe entre deux bords de route.
// Elle se parcourt avec des positions décalées de RACC : point(), cap() et val() les comprennent.
var RACC = 1e6;
Piste.prototype.creerRaccourci = function (r) {
  var self = this, D = this.demi - 1.4, A = this.point(r.a, r.c * D, 0), B = this.point(r.b, r.c * D, 0), ca = this.cap(r.a), cb = this.cap(r.b), e = Math.hypot(B.x - A.x, B.z - A.z), f = e * (r.f || 1.1), i, n = 400, X = [], Y = [], Z = [], cum = [0];
  for (i = 0; i <= n; i++) { var t = i / n, h0 = 2 * t * t * t - 3 * t * t + 1, h1 = t * t * t - 2 * t * t + t, h2 = -2 * t * t * t + 3 * t * t, h3 = t * t * t - t * t, y = t * t * (3 - 2 * t);
    X.push(h0 * A.x + h1 * Math.cos(ca) * f + h2 * B.x + h3 * Math.cos(cb) * f); Z.push(h0 * A.z + h1 * Math.sin(ca) * f + h2 * B.z + h3 * Math.sin(cb) * f); Y.push(A.y + (B.y - A.y) * y); if (i) cum.push(cum[i - 1] + Math.hypot(X[i] - X[i - 1], Z[i] - Z[i - 1])); }
  var L = cum[n], N = Math.round(L / 2) + 1, p = L / (N - 1), R = { a: r.a, b: r.b, c: r.c, L: L, N: N, pas: p, demi: 3.5, k: (r.b - r.a) / L, nom: r.nom }, k = 0, T = {}; ['x', 'y', 'z', 'angle', 'courbure', 'pente', 'devers'].forEach(function (q) { T[q] = new Float32Array(N); });
  for (i = 0; i < N; i++) { var s = Math.min(L, i * p); while (k < n - 1 && cum[k + 1] < s) k++; var g = (s - cum[k]) / (cum[k + 1] - cum[k] || 1); T.x[i] = X[k] + (X[k + 1] - X[k]) * g; T.y[i] = Y[k] + (Y[k + 1] - Y[k]) * g; T.z[i] = Z[k] + (Z[k + 1] - Z[k]) * g; }
  for (i = 0; i < N; i++) { var i0 = Math.max(0, i - 1), i1 = Math.min(N - 1, i + 1), an = i === 0 ? ca : i === N - 1 ? cb : Math.atan2(T.z[i1] - T.z[i0], T.x[i1] - T.x[i0]); if (i) { while (an - T.angle[i - 1] > Math.PI) an -= 2 * Math.PI; while (an - T.angle[i - 1] < -Math.PI) an += 2 * Math.PI; } T.angle[i] = an; T.pente[i] = (T.y[i1] - T.y[i0]) / ((i1 - i0) * p); }
  for (i = 0; i < N; i++) { i0 = Math.max(0, i - 1); i1 = Math.min(N - 1, i + 1); T.courbure[i] = (T.angle[i1] - T.angle[i0]) / ((i1 - i0) * p); }
  T.devers[0] = this.val(this.devers, r.a); T.devers[N - 1] = this.val(this.devers, r.b); for (i = 1; i < N - 1; i++) T.devers[i] = i * p < 16 ? T.devers[0] * (1 - i * p / 16) : L - i * p < 16 ? T.devers[N - 1] * (1 - (L - i * p) / 16) : 0;
  Object.keys(T).forEach(function (q) { R[q] = T[q]; self[q].r = T[q]; }); return R;
};
// Position sur le raccourci d'un point du monde, cherchée entre u0 et u1 mètres
Piste.prototype.surRaccourci = function (x, z, u0, u1) {
  var R = this.racc, i, m = 1e9, k = 0; for (i = Math.max(0, Math.floor(u0 / R.pas)); i <= Math.min(R.N - 1, Math.ceil(u1 / R.pas)); i++) { var q = (R.x[i] - x) * (R.x[i] - x) + (R.z[i] - z) * (R.z[i] - z); if (q < m) { m = q; k = i; } }
  var a = R.angle[k], dx = x - R.x[k], dz = z - R.z[k]; return { u: k * R.pas + dx * Math.cos(a) + dz * Math.sin(a), d: -dx * Math.sin(a) + dz * Math.cos(a), cap: a };
};
// Part de pont à la position s : 0 = terre ferme, 1 = en plein vide
Piste.prototype.surPont = function (s, bord) {
  if (s > RACC / 2) return 0; s = ((s % this.L) + this.L) % this.L; bord = bord || 0;
  for (var i = 0; i < this.ponts.length; i++) { var b = this.ponts[i]; if (s > b.s0 - bord && s < b.s1 + bord) return Math.min(1, Math.max(0.001, Math.min(s - b.s0, b.s1 - s) / 14)); }
  return 0;
};

function lisser(T, r, passes) {
  var N = T.length;
  for (var p = 0; p < passes; p++) {
    var C = Float32Array.from(T), som = 0, i;
    for (i = -r; i <= r; i++) som += C[(i + N) % N];
    for (i = 0; i < N; i++) {
      T[i] = som / (2 * r + 1);
      som += C[(i + r + 1) % N] - C[(i - r + N) % N];
    }
  }
}

Piste.prototype.idx = function (s) {
  var L = this.L; s = s % L; if (s < 0) s += L;
  return s / this.pas;
};
Piste.prototype.val = function (T, s) {
  if (s > VRILLE) s = this.horsBoucle(s);
  if (s > RACC / 2) { var R = this.racc, w = s - RACC; if (w < -1e-3) s = R.a + w; else if (w > R.L + 1e-3) s = R.b + w - R.L; else { w /= R.pas; var j = Math.max(0, Math.min(R.N - 2, Math.floor(w))); return T.r[j] + (T.r[j + 1] - T.r[j]) * (w - j); } }
  var u = this.idx(s), i = Math.floor(u), f = u - i, N = this.N;
  i %= N;
  return T[i] + (T[(i + 1) % N] - T[i]) * f;
};
Piste.prototype.cap = function (s) {
  if (s > VRILLE) s = this.horsBoucle(s);
  if (s > RACC / 2) { var R = this.racc, w = s - RACC; if (w >= -1e-3 && w <= R.L + 1e-3) return this.val(this.angle, s); s = w < 0 ? R.a + w : R.b + w - R.L; }
  var u = this.idx(s), i = Math.floor(u) % this.N, f = u - Math.floor(u), A = this.angle;
  var a = A[i], b = i + 1 < this.N ? A[i + 1] : A[0] + this.tour;
  return a + (b - a) * f;
};
// Point 3D de la chaussée ; h = hauteur au-dessus du sol
Piste.prototype.point = function (s, d, h, out) {
  var x = this.val(this.x, s), y = this.val(this.y, s), z = this.val(this.z, s), a = this.cap(s), b = this.val(this.devers, s);
  out = out || {};
  out.x = x - Math.sin(a) * d; out.z = z + Math.cos(a) * d; out.y = y - d * b + (h || 0);
  return out;
};
// Vitesse de passage dans une courbe
Piste.prototype.vitesseMax = function (s, grip) {
  var k = Math.abs(this.val(this.courbure, s));
  return Math.min(90, Math.sqrt(grip / Math.max(k, 0.0005)));
};

if (typeof module !== 'undefined') module.exports = { NB_COURSES: NB_COURSES, RACC: RACC, BOUCLE: BOUCLE, COUPES: COUPES, CIRCUITS: CIRCUITS, Piste: Piste, hasard: hasard, lisser: lisser };
