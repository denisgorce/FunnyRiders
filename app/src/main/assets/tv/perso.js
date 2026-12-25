// Les 9 pilotes : couleurs, cris, silhouette 3D (reconnaissables surtout de dos, c'est ce que voient les autres)
var PERSOS = [
  { id: 'leo', klaxon: 'TA-TA-DAAA !', nom: 'Léo', couleur: '#ffc21f', cri: 'ROAAAR !', poil: '#d98a2b', manche: '#26242b', fond: ['#ffdf4d', '#fba92b'], voix: 'lion' },
  { id: 'lupo', klaxon: 'AOUGAAA !', nom: 'Lupo', couleur: '#2f8fe8', cri: 'AOUUUH !', poil: '#7d7f8a', manche: '#3f75a8', fond: ['#4cc4ee', '#3f86c4'], voix: 'loup' },
  { id: 'raptor', klaxon: 'BIP BIP !', nom: 'Raptor', couleur: '#5b55d6', cri: 'KRIIIII !', poil: '#ffb21f', manche: '#26242b', fond: ['#6fa0ea', '#5a55b4'], voix: 'aigle' },
  { id: 'tigrou', klaxon: 'POUET POUET !', nom: 'Tigrou', couleur: '#ff7a1c', cri: 'POP !', poil: '#ff8c2a', manche: '#2a2730', fond: ['#ffa24a', '#f4662c'], voix: 'bulle' },
  { id: 'kong', klaxon: 'TUUUUUT !', nom: 'Kong', couleur: '#a83fe0', cri: 'BOUM BOUM !', poil: '#4a4550', manche: '#34303a', fond: ['#c98cf0', '#8443bd'], voix: 'gorille' },
  { id: 'croc', klaxon: 'TA-TA-TA-TAAA !', nom: 'Croc', couleur: '#3fb83f', cri: 'CLAC CLAC !', poil: '#5fae3a', manche: '#2a2a2e', fond: ['#a4e06a', '#46a35c'], voix: 'croco' },
  { id: 'barnabe', klaxon: 'POOOOOM !', nom: 'Barnabé', couleur: '#17c3c9', cri: 'MIAM !', poil: '#8a5630', manche: '#6e3f22', fond: ['#5cb8ee', '#3f83c0'], voix: 'ours' },
  { id: 'reynard', klaxon: 'TUTUTULUT !', nom: 'Reynard', couleur: '#e8352c', cri: 'YIP YIP !', poil: '#f2701e', manche: '#e9541c', fond: ['#ff9a45', '#ef5a2a'], voix: 'renard' },
  { id: 'rambo', klaxon: 'DRING DRING !', nom: 'Rambo', couleur: '#ff6fb1', cri: 'BÊÊÊÊ !', poil: '#e9d9bd', manche: '#26242b', fond: ['#ffd84a', '#f8a92c'], voix: 'belier' }
];
function persoDe(id) { for (var i = 0; i < PERSOS.length; i++) if (PERSOS[i].id === id) return PERSOS[i]; return null; }
function uvVisage(id) { var i = PERSOS.indexOf(persoDe(id)); return [i % 3 / 3, 1 - (Math.floor(i / 3) + 1) / 3, (i % 3 + 1) / 3, 1 - Math.floor(i / 3) / 3]; }

var SILHOUETTE = (function () {
  function C(h, f) { var v = parseInt(h.slice(1), 16); f = f || 1; return [(v >> 16) / 255 * f, ((v >> 8) & 255) / 255 * f, (v & 255) / 255 * f]; }
  var NOIR = C('#26242b'), BLANC = C('#fff8ea'), GRIS = C('#8a8d98'), CHROME = C('#c9d2dc'), CUIR = C('#6e3f22'), VERRE = C('#a9e0f5'), DENT = C('#ffffff');
  var T; // atelier en cours
  function sph(x, y, z, a, b, c, col, rx, ry, rz, d) { T.ajout(new THREE.SphereGeometry(1, d || (Math.max(a, b, c) > 0.12 ? 18 : 11), d ? d * 0.7 | 0 : Math.max(a, b, c) > 0.12 ? 12 : 7), col, { x: x, y: y, z: z, e: [a, b, c], rx: rx, ry: ry, rz: rz }); }
  function demi(x, y, z, a, b, c, col, rx, ouv) { T.ajout(new THREE.SphereGeometry(1, 22, 11, 0, 6.2832, 0, ouv || 1.62), col, { x: x, y: y, z: z, e: [a, b, c], rx: rx }); }
  function cone(p, q, r, col, n) { T.barre(p, q, r, col, 0.001, n || 7); } // pointe vers q
  function membre(p, q, r, col) { T.membre(p, q, r, col); }
  function tube(pts, r, col, n, c) { T.tube(pts, r, col, n || 10, c || 6); }
  function anneau(x, y, z, R, r, col, rx, ry, rz, arc, ex) { T.ajout(new THREE.TorusGeometry(R, r, 6, 18, arc || 6.2832), col, { x: x, y: y, z: z, rx: rx, ry: ry, rz: rz, e: ex }); }
  var H = [0, 1.72, 0.0]; // centre de la tête

  function piques(col) { [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) cone([s * (0.17 + i * 0.045), 1.42 - i * 0.03, 0.16 - i * 0.02], [s * (0.2 + i * 0.075), 1.53 - i * 0.03, 0.2 - i * 0.01], 0.026, col || CHROME, 6); }); }
  function lunettes(verre, cadre, y, larg) { [-1, 1].forEach(function (s) { sph(s * 0.1, H[1] + (y || 0.03), -0.225, larg || 0.082, 0.068, 0.05, cadre); sph(s * 0.1, H[1] + (y || 0.03), -0.255, 0.064, 0.05, 0.036, verre); }); anneau(0, H[1] + (y || 0.03), 0, 0.262, 0.02, cadre, 1.5708, 0, 0, 0, [1, 1, 1.6]); }
  function casque(col, bande, r) { r = r || 0.285; demi(0, H[1] + 0.045, 0.02, r, r * 1.02, r * 1.06, col, 0.1, 1.72); if (bande) demi(0, H[1] + 0.05, 0.02, r * 0.34, r * 1.045, r * 1.085, bande, 0.1, 1.7); anneau(0, H[1] + 0.03, 0.02, r * 1.0, 0.018, NOIR, 1.67, 0, 0, 0, [1, 1.06, 1]); }

  function base(o) { // buste, bras, jambes ; posture café racer
    var L = o.large || 1, V = o.veste, M = o.manche || V, J = o.jean, P = o.patte;
    sph(0, 1.2, 0.18, 0.215 * L, 0.27, 0.17 * L, V, 0.3); sph(0, 0.96, 0.32, 0.2 * L, 0.15, 0.19, J);
    sph(0, 1.38, 0.09, 0.235 * L, 0.1, 0.13, V);
    [-1, 1].forEach(function (s) {
      membre([s * 0.225 * L, 1.36, 0.08], [s * 0.39 * L, 1.2, -0.08], 0.072 * L, M); membre([s * 0.39 * L, 1.2, -0.08], [s * 0.345, 1.12, -0.32], 0.06 * L, M);
      sph(s * 0.345, 1.115, -0.375, 0.07, 0.065, 0.075, P);
      membre([s * 0.14, 0.93, 0.28], [s * 0.27, 0.8, -0.1], 0.092 * L, J); membre([s * 0.27, 0.79, -0.1], [s * 0.24, 0.46, 0.1], 0.07, J);
      sph(s * 0.24, 0.38, 0.04, 0.072, 0.065, 0.14, o.botte || NOIR); T.ajout(new THREE.CylinderGeometry(0.076, 0.08, 0.05, 12), o.revers || BLANC, { x: s * 0.24, y: 0.47, z: 0.09 });
    });
  }
  function tete(col, r) { r = r || 0.245; sph(H[0], H[1], H[2], r, r * 0.98, r, col, 0, 0, 0, 16); sph(0, 1.5, 0.05, 0.1, 0.1, 0.1, col); }
  function oreille(s, col, dedans, l, ec) { var b = [s * (ec || 0.15), H[1] + 0.13, 0.03], h = [s * ((ec || 0.15) + 0.08), H[1] + 0.13 + l, 0.05]; T.barre(b, h, 0.1, col, 0.004, 9); T.barre([b[0] + s * 0.005, b[1] + 0.02, b[2] - 0.045], [h[0] - s * 0.012, h[1] - l * 0.24, h[2] - 0.02], 0.055, dedans, 0.002, 7); }
  function bandana(col, noeud, pois) {
    anneau(0, H[1] + 0.1, 0.005, 0.232, 0.052, col, 1.45, 0, 0, 0, [1, 1, 1.15]);
    if (noeud) { sph(0, H[1] + 0.09, 0.275, 0.045, 0.045, 0.04, col); [-1, 1].forEach(function (s) { T.ajout(new THREE.SphereGeometry(1, 10, 7), col, { x: s * 0.1, y: H[1] + 0.03, z: 0.34, e: [0.1, 0.045, 0.02], rz: s * -0.55, ry: s * -0.4 }); }); }
    if (pois) for (var i = 0; i < 13; i++) { var a = i * 0.483; sph(Math.cos(a) * 0.272, H[1] + 0.1 + (i % 2 ? 0.022 : -0.016) + Math.sin(a) * 0.028, Math.sin(a) * 0.272, 0.018, 0.018, 0.018, BLANC, 0, 0, 0, 7); }
  }
  function queueTouffue(col, bout, dress) { // grosse queue relevée
    var y = dress || 0; tube([[0, 0.95, 0.46], [0.08, 0.88, 0.64], [0.24, 0.98 + y, 0.8], [0.3, 1.2 + y, 0.84]], 0.05, col, 10, 7);
    sph(0.24, 1.02 + y, 0.79, 0.1, 0.17, 0.11, col, 0.5, 0, -0.35); sph(0.3, 1.21 + y, 0.85, 0.125, 0.2, 0.125, col, 0.2, 0, -0.15); if (bout) { sph(0.325, 1.39 + y, 0.87, 0.095, 0.12, 0.095, bout, 0.05); cone([0.33, 1.43 + y, 0.87], [0.35, 1.58 + y, 0.9], 0.075, bout, 8); }
  }

  var FAIRE = {
    leo: function () {
      var P = C('#e8a23a'), Q = C('#9c4d17'), Q2 = C('#c06a22'), i, j;
      base({ veste: NOIR, jean: C('#3a6ea8'), patte: P }); tete(P);
      sph(0, H[1] - 0.02, 0.1, 0.335, 0.335, 0.26, Q); // crinière
      for (i = 0; i < 13; i++) { var a = i * 0.4833 + 0.1; cone([Math.cos(a) * 0.22, H[1] - 0.05 + Math.sin(a) * 0.22, 0.04], [Math.cos(a + 0.16) * 0.44, H[1] - 0.07 + Math.sin(a + 0.16) * 0.43, 0.16], 0.145, i % 2 ? Q : Q2, 8); }
      for (j = 0; j < 3; j++) for (i = 0; i < 5; i++) { var bx = (i - 2) * 0.115 * (1 - j * 0.12), by = H[1] + 0.12 - j * 0.15; cone([bx, by, 0.27 - Math.abs(bx) * 0.35], [bx * 1.25, by - 0.27, 0.4 - Math.abs(bx) * 0.3], 0.105, (i + j) % 2 ? Q2 : Q, 7); }
      sph(0, H[1] - 0.08, -0.22, 0.12, 0.085, 0.09, C('#ffe0a6')); sph(0, H[1] - 0.035, -0.305, 0.04, 0.03, 0.03, C('#5a2a1a')); lunettes(C('#3a3f4c'), CHROME, 0.04, 0.086);
      [-1, 1].forEach(function (s) { sph(s * 0.25, H[1] + 0.17, 0.0, 0.07, 0.07, 0.04, P); });
      demi(0.0, H[1] + 0.19, 0.03, 0.2, 0.2, 0.22, C('#e2342b'), 0.12, 1.65); demi(0.0, H[1] + 0.195, 0.03, 0.07, 0.205, 0.226, BLANC, 0.12, 1.62);
      tube([[0, 0.93, 0.48], [-0.1, 0.8, 0.72], [-0.22, 0.95, 0.9], [-0.2, 1.16, 0.98]], 0.028, P, 14, 7); sph(-0.19, 1.24, 1.0, 0.09, 0.12, 0.09, Q); cone([-0.19, 1.3, 1.0], [-0.17, 1.46, 1.02], 0.07, Q);
    },
    lupo: function () {
      var P = C('#8b8e9a'), Q = C('#5f6270'), R = C('#e2342b');
      base({ veste: C('#3f75a8'), manche: C('#3a6a98'), jean: C('#2b3a52'), patte: Q }); tete(P); piques();
      sph(0, H[1] - 0.06, -0.24, 0.1, 0.075, 0.17, C('#d5d7de')); sph(0, H[1] - 0.03, -0.41, 0.045, 0.038, 0.035, NOIR); T.ajout(new THREE.SphereGeometry(1, 10, 7), C('#ff6f7f'), { x: 0.05, y: H[1] - 0.19, z: -0.3, e: [0.045, 0.1, 0.02], rx: 0.2 });
      oreille(-1, Q, C('#d9a6a8'), 0.27); oreille(1, Q, C('#d9a6a8'), 0.27); lunettes(VERRE, CUIR, -0.005); bandana(R, true, true);
      sph(0, H[1] - 0.12, 0.17, 0.2, 0.15, 0.12, P); queueTouffue(P, C('#e6e7ec'));
    },
    raptor: function () {
      var B = C('#6b4326'), B2 = C('#8d5c34'), O = C('#ff8a1c'), J = C('#ffd23a'), i, a;
      base({ veste: NOIR, manche: NOIR, jean: C('#57402e'), patte: C('#ffb21f'), botte: C('#ffb21f'), revers: B }); tete(BLANC);
      for (i = 0; i < 12; i++) { a = i * 0.5236; cone([Math.cos(a) * 0.12, 1.53, 0.05 + Math.sin(a) * 0.12], [Math.cos(a) * 0.26, 1.36, 0.06 + Math.sin(a) * 0.26], 0.075, BLANC, 6); }
      [-1, 1].forEach(function (s) { for (i = 0; i < 5; i++) cone([s * 0.2, 1.42, 0.02 + i * 0.05], [s * (0.42 - i * 0.02), 1.3 + (i % 2) * 0.05, 0.06 + i * 0.07], 0.07, i % 2 ? B : B2, 6); });
      tube([[0, H[1] - 0.02, -0.2], [0, H[1] - 0.02, -0.33], [0, H[1] - 0.09, -0.41], [0, H[1] - 0.17, -0.4]], 0.052, C('#ffb21f'), 10, 8); lunettes(C('#d7ecf2'), CUIR, 0.02);
      casque(C('#2a2529')); // casque à flammes
      function surCasque(az, el, k) { return [Math.cos(az) * Math.cos(el) * 0.285 * k, H[1] + 0.045 + Math.sin(el) * 0.29 * k, 0.02 + Math.sin(az) * Math.cos(el) * 0.302 * k]; }
      for (i = 0; i < 11; i++) { a = 0.25 + i * 0.571; var f = i % 2 ? 0.75 : 1.1; cone(surCasque(a, 0.02, 0.985), surCasque(a + 0.22, f, 1.03), 0.082, O, 7); cone(surCasque(a + 0.02, 0.02, 1.02), surCasque(a + 0.17, f * 0.62, 1.05), 0.05, J, 6); }
      for (i = -2; i <= 2; i++) T.ajout(new THREE.SphereGeometry(1, 9, 6), i % 2 ? BLANC : B, { x: i * 0.075, y: 0.92, z: 0.68 - Math.abs(i) * 0.03, e: [0.055, 0.022, 0.24], ry: i * 0.2, rx: 0.28 });
    },
    tigrou: function () {
      var O = C('#ff8c2a'), N = NOIR, i;
      base({ veste: C('#2f2b36'), manche: C('#f0591c'), jean: C('#2f2b36'), patte: O, revers: C('#ffc21f') });
      [[1.32, 0.225, '#fff3df'], [1.25, 0.236, '#ffb21f'], [1.18, 0.236, '#f0591c'], [1.11, 0.228, '#fff3df']].forEach(function (q) { anneau(0, q[0], 0.17, q[1] - 0.02, 0.03, C(q[2]), 1.27, 0, 0, 0, [1, 0.82, 1]); });
      tete(O, 0.26); sph(0, H[1] - 0.09, -0.19, 0.16, 0.1, 0.1, BLANC); sph(0, H[1] - 0.045, -0.29, 0.04, 0.03, 0.03, C('#ff8a9a')); [-1, 1].forEach(function (s) { sph(s * 0.2, H[1] - 0.1, -0.02, 0.1, 0.12, 0.13, BLANC); sph(s * 0.2, H[1] + 0.2, 0.0, 0.075, 0.08, 0.04, N); sph(s * 0.2, H[1] + 0.19, -0.02, 0.045, 0.05, 0.035, BLANC); });
      for (i = 0; i < 4; i++) anneau(0, H[1] - 0.12 + i * 0.075, 0.015, Math.sqrt(0.0676 - Math.pow(-0.12 + i * 0.075, 2)) - 0.004, 0.017, N, 1.5708, 0, 0.45, 2.24);
      [-1, 1].forEach(function (s) { var e = new THREE.Shape(), k; for (k = 0; k < 10; k++) { var r = k % 2 ? 0.045 : 0.1, a = k * 0.6283 + 0.314; e[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } T.ajout(new THREE.ExtrudeGeometry(e, { depth: 0.02, bevelEnabled: false }), C('#ffcf2e'), { x: s * 0.115, y: H[1] + 0.045, z: -0.29 }); sph(s * 0.115, H[1] + 0.045, -0.292, 0.043, 0.043, 0.012, N); });
      demi(0, H[1] + 0.085, 0.03, 0.262, 0.23, 0.265, N, 0.16, 1.6); demi(0, H[1] + 0.09, 0.03, 0.1, 0.235, 0.27, C('#f0591c'), 0.16, 1.55); // casquette à l'envers
      T.ajout(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 18, 1, false, -1.4, 2.8), C('#2f6fd0'), { x: 0, y: H[1] + 0.06, z: 0.27, rx: 0.32, e: [1.15, 1, 1.25] });
      sph(0.13, H[1] - 0.13, -0.42, 0.135, 0.135, 0.135, C('#ff8fc4')); sph(0.09, H[1] - 0.07, -0.53, 0.03, 0.03, 0.03, BLANC, 0, 0, 0, 7); // bulle de chewing-gum
      for (i = 0; i < 8; i++) { var t = i / 8, u = (i + 1) / 8, f = function (v) { return [0.16 * Math.sin(v * 3.6), 0.9 + v * v * 0.62, 0.48 + 0.5 * Math.sin(v * 1.6)]; }; membre(f(t), f(u), 0.042, i % 2 ? N : i === 7 ? BLANC : O); }
    },
    kong: function () {
      var P = C('#4b4652'), Q = C('#8c7f84'), V = C('#c6ea1c'), J = C('#ffd92e');
      base({ large: 1.42, veste: C('#2f2c38'), manche: P, jean: C('#3b5f94'), patte: C('#6d6268') });
      [-1, 1].forEach(function (s) { sph(s * 0.36, 1.38, 0.08, 0.14, 0.13, 0.14, P); }); tete(P, 0.255);
      sph(0, H[1] - 0.09, -0.2, 0.15, 0.105, 0.1, Q); sph(0, H[1] - 0.05, -0.285, 0.065, 0.035, 0.03, C('#5b5157')); sph(0, H[1] - 0.12, -0.29, 0.1, 0.03, 0.025, DENT); [-1, 1].forEach(function (s) { sph(s * 0.075, H[1] + 0.035, -0.235, 0.036, 0.034, 0.03, DENT); sph(s * 0.07, H[1] + 0.033, -0.26, 0.016, 0.018, 0.014, NOIR); });
      casque(V, null, 0.3); [-1, 1].forEach(function (s) { sph(s * 0.255, H[1] - 0.02, 0.04, 0.06, 0.12, 0.12, V); });
      tube([[-0.13, 1.26, 0.405], [-0.07, 1.14, 0.44], [0.06, 1.11, 0.44], [0.15, 1.2, 0.4]], 0.045, J, 12, 8); sph(-0.135, 1.275, 0.4, 0.022, 0.03, 0.022, C('#6b4326')); sph(0.155, 1.21, 0.395, 0.02, 0.02, 0.02, C('#6b4326')); // banane géante dans le dos
    },
    croc: function () {
      var P = C('#5fae3a'), Q = C('#3f8a34'), B = C('#d9e08a'), J = C('#ffc21f'), i;
      base({ veste: NOIR, manche: P, jean: C('#6a5a3a'), patte: P }); tete(P, 0.235); piques();
      T.ajout(new THREE.CapsuleGeometry(0.095, 0.3, 4, 10), P, { x: 0, y: H[1] - 0.02, z: -0.32, rx: 1.5, e: [1, 1, 0.62] }); T.ajout(new THREE.CapsuleGeometry(0.08, 0.24, 4, 10), B, { x: 0, y: H[1] - 0.14, z: -0.26, rx: 1.26, e: [1, 1, 0.5] });
      [-1, 1].forEach(function (s) { sph(s * 0.045, H[1] + 0.05, -0.5, 0.035, 0.035, 0.035, P); for (i = 0; i < 5; i++) cone([s * 0.08, H[1] - 0.05, -0.24 - i * 0.06], [s * 0.085, H[1] - 0.115, -0.24 - i * 0.06], 0.02, DENT, 5); });
      lunettes(C('#ff4a52'), CHROME, 0.06); casque(C('#3f9a48'), BLANC, 0.27);
      anneau(0, 1.49, 0.06, 0.14, 0.055, J, 1.45); [[0.3, 1.63, 0.38, 0.55], [0.32, 1.5, 0.44, 0.05]].forEach(function (q) { T.ajout(new THREE.SphereGeometry(1, 12, 7), J, { x: q[0], y: q[1], z: q[2], e: [0.25, 0.062, 0.03], rz: q[3], ry: -0.75 }); }); sph(0.09, 1.52, 0.2, 0.07, 0.06, 0.06, J); // écharpe au vent
      tube([[0, 0.92, 0.4], [0, 0.8, 0.66], [0.06, 0.74, 0.92], [0.2, 0.82, 1.14], [0.3, 1.0, 1.22]], 0.1, P, 16, 9); sph(0.31, 1.05, 1.23, 0.07, 0.1, 0.07, P); cone([0.31, 1.08, 1.23], [0.3, 1.26, 1.2], 0.06, P);
      [[0, 1.03, 0.5], [0, 0.93, 0.68], [0.04, 0.86, 0.86], [0.12, 0.9, 1.02], [0.22, 1.0, 1.12]].forEach(function (q) { cone([q[0], q[1] - 0.07, q[2]], [q[0] - 0.02, q[1] + 0.09, q[2] + 0.05], 0.055, Q, 5); });
    },
    barnabe: function () {
      var P = C('#8a5630'), V = C('#7a431f'), K = C('#a5672f');
      base({ large: 1.22, veste: V, manche: V, jean: C('#35598a'), patte: P, revers: C('#e8cf9d') }); tete(P, 0.265); anneau(0, 1.46, 0.1, 0.15, 0.05, C('#e8cf9d'), 1.35);
      sph(0, H[1] - 0.08, -0.22, 0.13, 0.1, 0.11, C('#c08a55')); sph(0, H[1] - 0.03, -0.325, 0.048, 0.035, 0.032, NOIR);
      casque(K, BLANC, 0.3); [-1, 1].forEach(function (s) { sph(s * 0.25, H[1] + 0.24, 0.03, 0.095, 0.095, 0.055, P); sph(s * 0.25, H[1] + 0.24, -0.005, 0.055, 0.055, 0.035, C('#d9a878')); sph(s * 0.27, H[1] - 0.05, 0.03, 0.05, 0.12, 0.1, K); sph(s * 0.09, H[1] + 0.19, -0.235, 0.078, 0.062, 0.045, C('#4a3226')); sph(s * 0.09, H[1] + 0.195, -0.262, 0.058, 0.045, 0.034, VERRE); });
      anneau(0, H[1] + 0.17, 0.02, 0.275, 0.024, C('#4a3226'), 1.45); sph(0, 0.98, 0.52, 0.075, 0.075, 0.075, P);
      demi(0, 1.0, 0.78, 0.2, 0.13, 0.2, C('#e9a24a'), 0, 1.6); T.ajout(new THREE.CylinderGeometry(0.215, 0.215, 0.03, 14), C('#59b843'), { y: 0.985, z: 0.78 }); T.ajout(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 14), C('#7a3b1e'), { y: 0.945, z: 0.78 }); T.ajout(new THREE.CylinderGeometry(0.2, 0.17, 0.06, 14), C('#e9a24a'), { y: 0.89, z: 0.78 }); // burger sur le porte-bagages
      for (var i = 0; i < 7; i++) sph(Math.cos(i * 0.9) * 0.1, 1.105 - (i % 2) * 0.02, 0.78 + Math.sin(i * 0.9) * 0.1, 0.018, 0.01, 0.012, BLANC, 0, 0, 0, 6);
    },
    reynard: function () {
      var P = C('#f2701e'), N = C('#33252a'), B = C('#2f6fd0'), i, j;
      base({ veste: P, manche: NOIR, jean: C('#2f2b36'), patte: N, botte: BLANC, revers: P }); tete(P);
      for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) T.ajout(new THREE.BoxGeometry(0.062, 0.062, 0.02), (i + j) % 2 ? NOIR : BLANC, { x: -0.093 + i * 0.062, y: 1.29 - j * 0.062, z: 0.325 + j * 0.022, rx: -0.3 }); // damier dans le dos
      sph(0, H[1] - 0.07, -0.24, 0.09, 0.065, 0.16, P); sph(0, H[1] - 0.1, -0.24, 0.08, 0.05, 0.14, BLANC); sph(0, H[1] - 0.05, -0.4, 0.036, 0.03, 0.03, NOIR); [-1, 1].forEach(function (s) { sph(s * 0.18, H[1] - 0.09, -0.03, 0.1, 0.1, 0.14, BLANC); });
      oreille(-1, P, C('#ffe6cf'), 0.32); oreille(1, P, C('#ffe6cf'), 0.32); [-1, 1].forEach(function (s) { cone([s * 0.2, H[1] + 0.32, 0.04], [s * 0.232, H[1] + 0.46, 0.05], 0.05, N, 8); });
      lunettes(C('#ffb46a'), CHROME, 0.0, 0.1); bandana(B, true); anneau(0, H[1] + 0.105, 0.005, 0.24, 0.018, BLANC, 1.45, 0, 0, 0, [1.03, 1.03, 1.2]); queueTouffue(P, BLANC, 0.06);
    },
    rambo: function () {
      var P = C('#f1e4cc'), K = C('#cda06a'), K2 = C('#a5784a'), i;
      base({ veste: NOIR, jean: C('#4a4652'), patte: P }); tete(P, 0.235); piques();
      for (i = 0; i < 10; i++) { var a = i * 0.628; sph(Math.cos(a) * 0.15, H[1] + 0.15 + Math.sin(i * 2.1) * 0.03, 0.05 + Math.sin(a) * 0.15, 0.085, 0.08, 0.085, P, 0, 0, 0, 8); } sph(0, H[1] - 0.06, 0.18, 0.18, 0.16, 0.12, P);
      T.ajout(new THREE.CapsuleGeometry(0.09, 0.16, 4, 10), P, { x: 0, y: H[1] - 0.09, z: -0.23, rx: 1.15 }); sph(0, H[1] - 0.13, -0.38, 0.06, 0.04, 0.03, C('#e2a49a')); cone([0, H[1] - 0.2, -0.27], [0, H[1] - 0.36, -0.25], 0.05, BLANC);
      [-1, 1].forEach(function (s) {
        sph(s * 0.12, H[1] + 0.05, -0.215, 0.07, 0.07, 0.06, DENT); sph(s * 0.12, H[1] + 0.05, -0.27, 0.022, 0.022, 0.015, NOIR);
        var pt = []; for (i = 0; i <= 13; i++) { var t = i / 13, g = t * 6.6, r = 0.21 * (1 - t * 0.62); pt.push([s * (0.2 + t * 0.2), H[1] + 0.06 + Math.cos(g) * r, 0.12 + Math.sin(g) * r * 1.05]); }
        for (i = 0; i < 13; i++) { var e = 0.082 * (1 - i / 17); T.barre(pt[i], pt[i + 1], e, i % 2 ? K : K2, e * 0.94, 9); } sph(pt[0][0], pt[0][1], pt[0][2], 0.085, 0.085, 0.085, K); // cornes enroulées
      });
      bandana(C('#2d2a33'), true); sph(0, 1.0, 0.52, 0.09, 0.08, 0.08, P);
    }
  };
  return { ajouter: function (atelier, id) { T = atelier; FAIRE[id](); }, C: C };
})();
