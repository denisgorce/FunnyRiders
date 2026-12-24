// Tracés des 5 circuits et géométrie de la route (aucune dépendance, testable avec node)
// Repère : s = distance le long de la route, d = écart latéral (positif à droite), angle positif à droite.
var CIRCUITS = [
  {
    id: 'corniche', nom: 'Riviera Gelato', borne: 'D 41', cap: '#f2b705', difficulte: 1,
    resume: 'Glaces géantes et canards en bord de mer',
    largeur: 12.5, theme: 'corniche', depart: 420, graine: 11,
    // [x, z, altitude]
    pts: [[-330, 150, 21], [-200, 172, 17], [-70, 150, 15], [40, 172, 18], [170, 188, 22], [300, 150, 24],
      [352, 45, 27], [285, -48, 32], [165, -40, 36], [85, -98, 40], [-10, -160, 44], [-130, -150, 42],
      [-205, -70, 37], [-318, -58, 31], [-398, 30, 26]]
  },
  {
    id: 'sousbois', nom: 'Forêt Bonbon', borne: 'D 17', cap: '#f2b705', difficulte: 2,
    resume: 'Virages rapides entre les champignons',
    largeur: 11.5, theme: 'foret', depart: 1620, graine: 23,
    pts: [[-260, 60, 6], [-190, 140, 9], [-90, 150, 14], [-20, 95, 11], [50, 62, 6], [130, 100, 9],
      [190, 170, 14], [290, 160, 17], [330, 70, 12], [280, -10, 7], [190, -40, 4], [130, -110, 8],
      [40, -150, 13], [-50, -110, 9], [-120, -60, 5], [-200, -90, 8], [-290, -60, 10]]
  },
  {
    id: 'canyon', nom: 'Canyon Disco', borne: 'N 113', cap: '#d8322a', difficulte: 3,
    resume: 'Lignes droites, épingles et cactus à lunettes',
    largeur: 12.5, theme: 'canyon', depart: 200, graine: 37,
    pts: [[-380, -120, 8], [-230, -128, 7], [-80, -122, 9], [70, -130, 12], [205, -124, 15], [290, -90, 16],
      [292, -20, 17], [215, 8, 18], [120, -20, 17], [40, 0, 14], [30, 70, 12], [100, 110, 13],
      [210, 118, 17], [262, 180, 20], [205, 240, 21], [80, 236, 17], [-60, 228, 12], [-200, 222, 9],
      [-290, 180, 8], [-268, 105, 9], [-180, 72, 10], [-190, 5, 9], [-300, -10, 7], [-410, -40, 7]]
  },
  {
    id: 'col', nom: 'Col en Fête', borne: 'D 902', cap: '#f2b705', difficulte: 4,
    resume: "Lacets enneigés, sapins et sucres d'orge",
    largeur: 11, theme: 'neige', depart: 80, graine: 41,
    pts: [[-250, 190, 10], [-120, 200, 12], [10, 192, 16], [130, 200, 21], [205, 165, 25], [190, 105, 28],
      [90, 92, 33], [-30, 100, 38], [-95, 62, 41], [-60, 8, 44], [50, 0, 49], [160, 8, 54],
      [222, -40, 57], [180, -98, 59], [60, -108, 58], [-70, -92, 53], [-190, -112, 46], [-290, -80, 38],
      [-302, 0, 31], [-248, 62, 24], [-262, 122, 17], [-345, 140, 13], [-350, 186, 11]]
  },
  {
    id: 'nuit', nom: 'Neon City', borne: 'N 7', cap: '#d8322a', difficulte: 5,
    resume: 'Angles droits sous les boules à facettes',
    largeur: 12.5, theme: 'nuit', depart: 130, graine: 53,
    pts: [[-300, 160, 4], [-150, 162, 4], [0, 160, 4], [80, 150, 4], [104, 95, 4], [150, 62, 4],
      [260, 58, 5], [312, 20, 6], [310, -70, 7], [270, -120, 7], [170, -124, 6], [120, -90, 5],
      [105, -30, 4], [55, 0, 4], [-40, 2, 4], [-86, -34, 4], [-95, -110, 5], [-140, -152, 5],
      [-260, -150, 5], [-322, -120, 5], [-330, -40, 4], [-292, 0, 4], [-222, 14, 4], [-208, 62, 4], [-262, 84, 4], [-350, 82, 4], [-388, 118, 4], [-360, 156, 4]]
  }
];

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
}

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
  var u = this.idx(s), i = Math.floor(u), f = u - i, N = this.N;
  i %= N;
  return T[i] + (T[(i + 1) % N] - T[i]) * f;
};
Piste.prototype.cap = function (s) {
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

if (typeof module !== 'undefined') module.exports = { CIRCUITS: CIRCUITS, Piste: Piste, hasard: hasard, lisser: lisser };
