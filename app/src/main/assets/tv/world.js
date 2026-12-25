// Construction du décor d'un circuit. Lumière et ombres précalculées : fluide même en 4 vues.
function versSoleil(azDeg, elDeg) {
  var a = azDeg * Math.PI / 180, e = elDeg * Math.PI / 180;
  return [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)];
}
var THEMES = {
  corniche: { // la Riviera : glaces, parasols et bouées géantes
    soleil: { dir: versSoleil(48, 44), teinte: '#fff3b0', halo: 0.95, serre: 60 }, lum: [0.44, 0.4, 0.3], amb: [0.74, 0.75, 0.82],
    ciel: { zenith: '#119fd0', milieu: '#4fd0e0', horizon: '#fff0c4', nuage: '#ffffff', ombre: '#c9e4f7', astre: 34, rayons: 0.42, nuages: 15, reliefs: [{ teinte: '#8fc4e8', clair: '#b8e0f5', freq: 1.6, haut: 80 }, { teinte: '#ff9f86', clair: '#ffc7a8', freq: 2.4, haut: 58 }] },
    brume: { teinte: '#fff0c4', pres: 160, loin: 1100 }, route: { base: '#6c6f9c', marque: '#ffffff', axe: '#ffd23a', gravier: '#ffd98a' },
    sol: { type: 'herbe', tons: ['#7fd05a', '#a4de62', '#ffe07a'] }, roche: ['#ff9d7c', '#ffb98f', '#f5836c', '#ffcfa0'], arbres: 'cote', vib: ['#ff4f9a', '#19c0c9'], muret: ['#ff4f9a', '#fffaf0', '#19c0c9', '#fffaf0'], ombre: 0.72
  },
  foret: { // la forêt en délire : arbres bonbons et champignons
    soleil: { dir: versSoleil(200, 32), teinte: '#fff0a0', halo: 1, serre: 26 }, lum: [0.46, 0.38, 0.26], amb: [0.74, 0.71, 0.78],
    ciel: { zenith: '#1aa5b8', milieu: '#5fd8c8', horizon: '#ffeaa0', nuage: '#fffaf0', ombre: '#ffd9b8', astre: 28, rayons: 0.46, nuages: 14, reliefs: [{ teinte: '#ff9f5a', clair: '#ffc27a', freq: 1.8, haut: 64 }, { teinte: '#e8607a', clair: '#ff8f9a', freq: 3.2, haut: 46 }] },
    brume: { teinte: '#ffdf9a', pres: 90, loin: 760 }, route: { base: '#75608f', marque: '#fff6dc', axe: '#ffb02e', gravier: '#d9803a' },
    sol: { type: 'feuilles', tons: ['#f2a03c', '#ffb950', '#b8cf4a'] }, roche: ['#a08ac8', '#b8a2dc', '#8a74b4', '#cbb6e8'], arbres: 'automne', vib: ['#ff7a1c', '#8f4fe0'], muret: ['#ff7a1c', '#fff6dc', '#8f4fe0', '#fff6dc'], ombre: 0.68
  },
  canyon: { // le far-west disco : cactus à lunettes et totems
    soleil: { dir: versSoleil(-125, 34), teinte: '#ffe58a', halo: 1, serre: 34 }, lum: [0.5, 0.38, 0.3], amb: [0.74, 0.66, 0.8],
    ciel: { zenith: '#6a35b8', milieu: '#ff5f8f', horizon: '#ffd06a', nuage: '#ffe3c4', ombre: '#ff9fa0', astre: 20, rayons: 0.5, nuages: 9, reliefs: [{ teinte: '#c0508f', clair: '#e87aa8', freq: 2.2, haut: 84, table: true }, { teinte: '#f0704a', clair: '#ff9a6a', freq: 3.4, haut: 62, table: true }] },
    brume: { teinte: '#ffc070', pres: 160, loin: 1100 }, route: { base: '#6e4a86', marque: '#fff0c0', axe: '#ffd23a', gravier: '#ffb05a' },
    sol: { type: 'sable', tons: ['#f58f45', '#ffa857', '#e87848'] }, roche: ['#f0603f', '#ff8a4f', '#c8407a', '#ffb060', '#e04f5f'], arbres: 'desert', vib: ['#ffc21f', '#8f3fd0'], muret: ['#ffc21f', '#8f3fd0'], ombre: 0.66
  },
  neige: { // le col en fête : guirlandes, sucres d'orge et bonshommes casqués
    soleil: { dir: versSoleil(70, 36), teinte: '#fff6c8', halo: 0.9, serre: 80 }, lum: [0.3, 0.28, 0.24], amb: [0.78, 0.8, 0.9],
    ciel: { zenith: '#2f6fe0', milieu: '#6fcdf5', horizon: '#ffe0f0', nuage: '#ffffff', ombre: '#cfdcfa', astre: 30, rayons: 0.4, nuages: 13, reliefs: [{ teinte: '#a9b8f0', clair: '#ffffff', freq: 2.2, haut: 92, crete: true }, { teinte: '#8f9ae0', clair: '#ffffff', freq: 3.6, haut: 58, crete: true }] },
    brume: { teinte: '#ffe6f4', pres: 130, loin: 900 }, route: { base: '#5f6da6', marque: '#ffffff', axe: '#ff6fb1', gravier: '#ffffff' },
    sol: { type: 'neige', tons: ['#e4ecff', '#ffffff', '#f3f7ff'] }, roche: ['#8f86dc', '#a79df0', '#7a70c8', '#bcb4fa'], neige: true, arbres: 'neige', vib: ['#ff3f55', '#ffffff'], muret: ['#ff3f55', '#ffffff'], ombre: 0.78
  },
  nuit: { // Neon City : boules à facettes et soleil synthwave
    soleil: { dir: versSoleil(0, 38), teinte: '#ff9ad0', halo: 0.85, serre: 900 }, lum: [0.14, 0.12, 0.26], amb: [0.62, 0.5, 0.86],
    ciel: { zenith: '#1a0a4a', milieu: '#8a2a9a', horizon: '#ff7a70', nuage: '#b04ab8', ombre: '#7a2f9a', astre: 15, rayons: 0.3, nuages: 6, reliefs: [], ville: true },
    brume: { teinte: '#8f3f9f', pres: 90, loin: 760 }, route: { base: '#7d72c8', marque: '#ffffff', axe: '#5fe8ff', gravier: '#a45fd0' },
    sol: { type: 'dalles', tons: ['#9a7fe0', '#c07fdc', '#5a3aa8'] }, roche: ['#444', '#555', '#333', '#4a4a4a'], arbres: 'ville', nuit: true, vib: ['#ff3fa8', '#46e8ff'], muret: ['#ff3fa8', '#46e8ff', '#ffd23a', '#7dffb0'], ombre: 1,
    lumiereObjets: 0.97, teinteObjets: [1, 0.9, 1.05], reflet: '#ff5fb0'
  }
};

var NB_BLOCS = 24; // recalculé pour chaque circuit : des blocs d'environ 90 m, dessinés seulement s'ils sont à portée de vue
var PORTEE = [0, 520, 330, 215, 215]; // distance de vue en mètres selon le nombre de joueurs ; la brume la termine en douceur

// Mouvement : balancement, rebond sur la musique, et panneaux toujours tournés vers le pilote
var ANIM = { uT: { value: 0 }, uP: { value: 0 } };
function animer(mat, face) {
  mat.onBeforeCompile = function (sh) { ambiance(sh);
    sh.uniforms.uT = ANIM.uT; sh.uniforms.uP = ANIM.uP;
    sh.vertexShader = 'attribute vec4 danse; uniform float uT; uniform float uP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
      (face ? 'vec3 dr = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0])); float rb = 1.0 + danse.z * uP * 0.12; float pn = danse.z * sin(uT * 2.6 + danse.w) * 0.09; transformed += dr * (danse.x * (2.0 - rb) + danse.y * pn) + vec3(0.0, danse.y * rb, 0.0);'
        : 'float bp = danse.z; float py = danse.x > 0.5 ? 0.0 : position.y; float vt = danse.x > 0.5 ? 0.35 : 1.0; transformed.x += bp * (sin(uT * 3.3 * vt + danse.w + py * 0.45) * 1.15 + sin(uT * 7.1 * vt + danse.w * 2.0 + py) * 0.3); transformed.z += bp * cos(uT * 2.7 * vt + danse.w * 1.7 + py * 0.4) * 0.8; transformed.y += bp * uP * (danse.x > 0.5 ? 0.9 : 0.55);'));
  };
  mat.customProgramCacheKey = function () { return face ? 'face' : 'danse'; };
  return mat;
}

// Accumulateur de triangles, découpé en blocs le long du circuit pour ne dessiner que le visible
function Lot(materiau, lightmap) {
  this.mat = materiau; this.lm = lightmap; this.blocs = {};
}
Lot.prototype.bloc = function (b) {
  return this.blocs[b] || (this.blocs[b] = { p: [], u: [], c: [], l: [], i: [], n: 0 });
};
Lot.prototype.som = function (b, p, u, v, c, lu, lv) {
  var B = this.bloc(b);
  B.p.push(p.x, p.y, p.z); B.u.push(u, v); B.c.push(c[0], c[1], c[2]);
  if (this.anim) (B.d || (B.d = [])).push(this.dx || 0, this.dy || 0, this.poids || 0, this.phase || 0);
  if (this.lm) B.l.push(lu, lv);
  return B.n++;
};
Lot.prototype.quad = function (b, A, B, C, D, uv, c, c2) { // A bas gauche, B bas droite, C haut droite, D haut gauche
  var o = this.bloc(b), a = this.som(b, A, uv[0], uv[1], c), q = this.som(b, B, uv[2], uv[1], c), r = this.som(b, C, uv[2], uv[3], c2 || c), s = this.som(b, D, uv[0], uv[3], c2 || c);
  o.i.push(a, q, r, a, r, s);
};
Lot.prototype.boite = function (b, o, ax, ay, az, uvs, coul) { // o = coin bas, ax/ay/az vecteurs d'arêtes ; uvs = [côtés, dessus]
  function P(i, j, k) { return { x: o.x + ax.x * i + ay.x * j + az.x * k, y: o.y + ax.y * i + ay.y * j + az.y * k, z: o.z + ax.z * i + ay.z * j + az.z * k }; }
  var c = coul;
  this.quad(b, P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0), uvs[0], c[0]);
  this.quad(b, P(1, 0, 1), P(0, 0, 1), P(0, 1, 1), P(1, 1, 1), uvs[0], c[1]);
  this.quad(b, P(1, 0, 0), P(1, 0, 1), P(1, 1, 1), P(1, 1, 0), uvs[1] || uvs[0], c[2]);
  this.quad(b, P(0, 0, 1), P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), uvs[1] || uvs[0], c[3]);
  if (uvs[2]) this.quad(b, P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1), uvs[2], c[4] || c[0]);
};
// Panneau tourné vers la caméra : pied au point p, demi-largeur w, hauteur h
Lot.prototype.face = function (b, p, w, h, uv, c, c2, poids, phase) {
  var B = this.bloc(b), k = [], self = this; this.poids = poids || 0; this.phase = phase || 0;
  [[-w, 0, uv[0], uv[1], c], [w, 0, uv[2], uv[1], c], [w, h, uv[2], uv[3], c2 || c], [-w, h, uv[0], uv[3], c2 || c]].forEach(function (q) { self.dx = q[0]; self.dy = q[1]; k.push(self.som(b, p, q[2], q[3], q[4])); });
  B.i.push(k[0], k[1], k[2], k[0], k[2], k[3]);
};
// Volume quelconque, éclairé en aplats ; coul = couleur ou fonction(x, y, z) sur la forme d'origine
Lot.prototype.volume = function (b, geo, coul, o, monde, poids, phase) {
  var m = new THREE.Matrix4().compose(new THREE.Vector3(o.x, o.y, o.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')), new THREE.Vector3().fromArray(o.e || [1, 1, 1]));
  if (o.plat && geo.index) geo = geo.toNonIndexed();
  var P0 = geo.attributes.position.array, N0 = geo.attributes.normal.array, I = geo.index ? geo.index.array : null, B = this.bloc(b), base = B.n, i, n = P0.length / 3, d = monde.th.soleil.dir, nuit = monde.th.nuit, E = m.elements, fr = Math.fround;
  var sx = E[0] * E[0] + E[1] * E[1] + E[2] * E[2], sy = E[4] * E[4] + E[5] * E[5] + E[6] * E[6], sz = E[8] * E[8] + E[9] * E[9] + E[10] * E[10], fonc = typeof coul === 'function', fp = typeof poids === 'function', po = fp ? 0 : poids || 0, ph = phase || 0, ri = o.rigide ? 1 : 0, D = this.anim ? B.d || (B.d = []) : null;
  for (i = 0; i < n; i++) {
    var a = i * 3, x0 = P0[a], y0 = P0[a + 1], z0 = P0[a + 2], x = fr(E[0] * x0 + E[4] * y0 + E[8] * z0 + E[12]), y = fr(E[1] * x0 + E[5] * y0 + E[9] * z0 + E[13]), z = fr(E[2] * x0 + E[6] * y0 + E[10] * z0 + E[14]);
    var u = N0[a] / sx, w = N0[a + 1] / sy, q = N0[a + 2] / sz, X = E[0] * u + E[4] * w + E[8] * q, Y = E[1] * u + E[5] * w + E[9] * q, Z = E[2] * u + E[6] * w + E[10] * q, l = (X * d[0] + Y * d[1] + Z * d[2]) / (Math.sqrt(X * X + Y * Y + Z * Z) || 1), v = l > 0.55 ? 1.12 : l > 0.05 ? 1 : 0.76, c = coul;
    if (fonc) { if (o.plat) { var j = a - a % 9; c = coul((P0[j] + P0[j + 3] + P0[j + 6]) / 3, (P0[j + 1] + P0[j + 4] + P0[j + 7]) / 3, (P0[j + 2] + P0[j + 5] + P0[j + 8]) / 3, i); } else c = coul(x0, y0, z0, i); }
    if (nuit) v = 0.8 + l * 0.2;
    B.p.push(x, y, z); B.u.push(0, 0); B.c.push(c[0] * v, c[1] * v, c[2] * (v < 0.9 ? v * 1.12 : v)); if (D) D.push(ri, 0, fp ? poids(y) : po, ph);
  }
  B.n += n; if (I) for (i = 0; i < I.length; i++) B.i.push(base + I[i]); else for (i = 0; i < n; i++) B.i.push(base + i);
  geo.dispose();
};
Lot.prototype.finir = function (scene, ordre) {
  var k, self = this, F = [];
  for (k in this.blocs) {
    var B = this.blocs[k], g = new THREE.BufferGeometry();
    if (!B.n) continue;
    g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
    if (this.lm) g.setAttribute('uv1', new THREE.Float32BufferAttribute(B.l, 2));
    if (this.anim) g.setAttribute('danse', new THREE.Float32BufferAttribute(B.d, 4));
    g.setIndex(B.i);
    g.computeBoundingSphere(); if (this.anim) g.boundingSphere.radius += 14;
    var m = new THREE.Mesh(g, self.mat);
    m.matrixAutoUpdate = false; m.renderOrder = ordre || 0;
    scene.add(m); F.push(m);
  }
  this.blocs = {}; return F;
};

// Décor immobile : mêmes triangles que le lot animé, sans mouvement. Tout part ensuite en un seul envoi par tronçon.
function immobile(D) { var V = Object.create(D); V.poids = V.phase = V.dx = V.dy = 0; return V; }

function Monde(piste, meteo) {
  this.piste = piste;
  this.th = Object.assign({ borne: piste.def.borne, cap: '#ff4f9a' }, THEMES[piste.def.theme]);
  if (meteo) this.regler(meteo);
  this.scene = new THREE.Scene();
  this.t = 0;
  this.jetables = []; this.loins = []; this.paravents = []; NB_BLOCS = borner(Math.round(piste.L / 92), 6, 42);
}
Monde.prototype.lointain = function (m) { var b = m.geometry.boundingSphere; this.loins.push([m, b.center, b.radius]); };

// Étapes successives, pour afficher la progression sur une TV lente
Monde.prototype.etapes = function () {
  var self = this;
  return [function () { self.terrain(); }].concat([0, 1, 2].map(function (k) { return function () { self.bande(k / 3, (k + 1) / 3); }; }), this.textures(), [
    function () { self.ciel(); self.voiler(); self.averse(); }, function () { self.lots(); self.decor(); }, function () { self.suite[0](); }, function () { self.suite[1](); }, function () { self.suite[2](); },
    function () { self.eclairageSol(); }, function () { self.routes(); }, function () { self.solGeneral(); }, function () { self.finition(); }, function () { self.looping(); self.creerBoss(self.matV, self.matN); self.allumer(); self.scene.updateMatrixWorld(true); self.base = self.jetables.length; }
  ]);
};

Monde.prototype.garder = function (x) { this.jetables.push(x); return x; };

Monde.prototype.liberer = function () {
  this.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
  this.jetables.forEach(function (x) { x.dispose(); });
  this.jetables = [];
};

Monde.prototype.couleurFace = function (nx, ny, nz, force) {
  var t = this.th, d = t.soleil.dir, l = Math.max(0, nx * d[0] + ny * d[1] + nz * d[2]) * (force === undefined ? 1 : force), h = 0.72 + 0.28 * ny;
  return [t.amb[0] * h + t.lum[0] * l * 0.72, t.amb[1] * h + t.lum[1] * l * 0.72, t.amb[2] * h + t.lum[2] * l * 0.72];
};

// Relief : proche de la route il suit la chaussée, au loin il dépend du thème
Monde.prototype.terrain = function () {
  var P = this.piste, def = P.def, bruit = TEX.Bruit(def.graine), i, j, k;
  var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (i = 0; i < P.N; i++) { x0 = Math.min(x0, P.x[i]); x1 = Math.max(x1, P.x[i]); z0 = Math.min(z0, P.z[i]); z1 = Math.max(z1, P.z[i]); }
  var marge = 260; x0 -= marge; x1 += marge; z0 -= marge; z1 += marge;
  var pas = 10, nx = Math.ceil((x1 - x0) / pas) + 1, nz = Math.ceil((z1 - z0) / pas) + 1;
  var H = new Float32Array(nx * nz), D = new Float32Array(nx * nz), th = def.theme, E = [];
  for (i = 0; i < P.N; i += 4) E.push([P.x[i], P.z[i], P.y[i], P.angle[i]]);
  this.grille = { x0: x0, z0: z0, pas: pas, nx: nx, nz: nz, H: H, D: D, R: new Float32Array(nx * nz) };
  E.forEach(function (e, i) { e.push(P.surPont(i * 4 * P.pas) > 0); }); var fond = THEMES[th].mer ? -7 : -34;
  var nE = E.length, EX = new Float64Array(nE), EZ = new Float64Array(nE), EY = new Float64Array(nE), EP = new Uint8Array(nE); E.forEach(function (e, i) { EX[i] = e[0]; EZ[i] = e[1]; EY[i] = e[2]; EP[i] = e[4] ? 1 : 0; });
  var rr = P.racc, rx0 = 1e9, rx1 = -1e9, rz0 = 1e9, rz1 = -1e9; if (rr) for (k = 0; k < rr.N; k += 2) { rx0 = Math.min(rx0, rr.x[k] - 26); rx1 = Math.max(rx1, rr.x[k] + 26); rz0 = Math.min(rz0, rr.z[k] - 26); rz1 = Math.max(rz1, rr.z[k] + 26); }
  var ponts = P.ponts.map(function (b) { var s = (b.s0 + b.s1) / 2, p = P.point(s, 0, 0), a = P.cap(s); return { x: p.x, z: p.z, c: Math.cos(a), s: Math.sin(a), l: b.l }; });
  var self = this; this.bande = function (u0, u1) { for (j = Math.round(nz * u0); j < Math.round(nz * u1); j++) for (i = 0; i < nx; i++) { // relief calculé en trois fois
    var x = x0 + i * pas, z = z0 + j * pas, w = 0, y = 0, dm = 1e9, prox = 0, dh = 1e9;
    for (k = 0; k < nE; k++) {
      var dx = EX[k] - x, dz = EZ[k] - z, d2 = dx * dx + dz * dz;
      if (d2 < dm) { dm = d2; prox = k; }
      if (d2 < dh && !EP[k]) dh = d2;
      var q = 1 / (d2 * d2 + 200); w += q; y += EY[k] * q;
    }
    y /= w; var d = Math.sqrt(dm); D[j * nx + i] = d;
    var loin = borner((d - 18) / 60, 0, 1), n1 = bruit.fbm(x / 130 + 50, z / 130 + 50, 4, 0), n2 = bruit.fbm(x / 34 + 9, z / 34 + 9, 3, 0), h = y;
    if (th === 'corniche') {
      // côté mer : à droite de la route, sur toute la partie sud du tracé
      var kp = E[prox], cote = (x - kp[0]) * -Math.sin(kp[3]) + (z - kp[1]) * Math.cos(kp[3]), mer = borner((kp[1] - 60) / 60, 0, 1) * borner(cote / 5, 0, 1);
      h = y + loin * ((n1 - 0.42) * 70 + (n2 - 0.5) * 10) + borner((-z - 175) / 160, 0, 1) * loin * 60;
      if (mer > 0) h = h + (-16 - h) * mer * borner((d - 10) / 26 + (n2 - 0.5) * 0.5 * borner((d - 14) / 6, 0, 1), 0, 1);
    } else if (th === 'foret') h = y + loin * ((n1 - 0.4) * 46 + (n2 - 0.5) * 8);
    else if (th === 'canyon') { var me = borner((n1 - 0.47) * 9, 0, 1); h = y + loin * (n2 - 0.5) * 7 + borner((d - 34) / 14, 0, 1) * me * (34 + n2 * 26); }
    else if (th === 'neige') h = y + loin * ((n1 - 0.36) * 110 + (n2 - 0.5) * 18) + borner((d - 60) / 150, 0, 1) * 60;
    else if (RELIEF[th]) { kp = E[prox]; h = RELIEF[th]({ x: x, z: z, y: y, d: d, loin: loin, n1: n1, n2: n2, bruit: bruit, cote: (x - kp[0]) * -Math.sin(kp[3]) + (z - kp[1]) * Math.cos(kp[3]) }); }
    else h = y - 0.02 * borner(d / 50, 0, 1);
    var rv = 0; for (k = 0; k < ponts.length; k++) { // ravin sous chaque pont, qui s'arrête avant les autres portions de route
      var bp = ponts[k], u = (x - bp.x) * bp.c + (z - bp.z) * bp.s, v = -(x - bp.x) * bp.s + (z - bp.z) * bp.c; u += (bruit.fbm(v / 40 + 20, k * 7 + 3, 2, 0) - 0.5) * 30 * borner(Math.abs(v) / 40 - 0.4, 0, 1);
      rv = Math.max(rv, borner((bp.l / 2 + 6 - Math.abs(u)) / 12, 0, 1) * borner((190 - Math.abs(v)) / 50, 0, 1) * borner((Math.sqrt(dh) - 7) / 13, 0, 1));
    }
    if (rv) { rv = rv * rv * (3 - 2 * rv); self.grille.R[j * nx + i] = rv; h += Math.min(0, fond - h) * rv; }
    if (rr && x > rx0 && x < rx1 && z > rz0 && z < rz1) { // terrain aplani le long du raccourci
      var mr = 1e9, kr = 0; for (k = 0; k < rr.N; k += 2) { dx = rr.x[k] - x; dz = rr.z[k] - z; d2 = dx * dx + dz * dz; if (d2 < mr) { mr = d2; kr = k; } } mr = Math.sqrt(mr); if (mr < 26) { var tr = borner((mr - 9) / 15, 0, 1); tr *= tr * (3 - 2 * tr); h = rr.y[kr] + (h - rr.y[kr]) * tr - 1.4 * borner((13 - mr) / 5, 0, 1) * borner((d - P.demi - 8) / 5, 0, 1); self.grille.R[j * nx + i] *= tr; } }
    H[j * nx + i] = h - 1.6 * borner((P.demi + 8 - d) / 5, 0, 1);
  } };
};
Monde.prototype.hauteur = function (x, z) {
  var g = this.grille, u = (x - g.x0) / g.pas, v = (z - g.z0) / g.pas, i = borner(Math.floor(u), 0, g.nx - 2), j = borner(Math.floor(v), 0, g.nz - 2), f = u - i, h = v - j, H = g.H, k = j * g.nx + i;
  // même découpe en triangles que le maillage
  if (f + h <= 1) return H[k] + (H[k + 1] - H[k]) * f + (H[k + g.nx] - H[k]) * h;
  return H[k + g.nx + 1] + (H[k + g.nx] - H[k + g.nx + 1]) * (1 - f) + (H[k + 1] - H[k + g.nx + 1]) * (1 - h);
};
// Écart avec les autres portions du circuit (évite un décor posé sur la route)
Monde.prototype.degage = function (x, z, mini) {
  var P = this.piste; mini *= mini;
  for (var i = 0; i < P.N; i += 3) { var a = P.x[i] - x, b = P.z[i] - z; if (a * a + b * b < mini) return false; }
  return this.pretRacc(x, z) > 12;
};
Monde.prototype.poser = function (s, d) {
  var P = this.piste, p = P.point(s, d, 0), a = Math.abs(d) - P.demi;
  if (a > 0) {
    var ext = P.point(s, d > 0 ? P.demi + 11 : -P.demi - 11, 0), t = borner((a - 3.6) / 7.4, 0, 1), y = this.hauteur(p.x, p.z);
    if (a >= 11) p.y = y; else p.y = p.y + (this.hauteur(ext.x, ext.z) - 0.1 - P.val(P.y, s)) * t * t;
  }
  return p;
};

Monde.prototype.textures = function () {
  var t = this.th, g = this.piste.def.graine, self = this, F = { route: 'route', sol: 'sol', roche: 'roche', arbres: 'arbres', planche: 'planche', halo: 'halo' };
  this.tex = {};
  if (t.nuit) F.facades = 'facades';
  if (this.piste.def.theme === 'corniche') F.mer = 'mer'; else if (t.mer) F.mer = t.mer.tex || 'mer';
  return Object.keys(F).map(function (k) { return function () { self.tex[k] = self.garder(k === 'facades' || k === 'mer' ? TEX[F[k]](g) : k === 'planche' ? TEX.planche(t, g, IMAGES) : TEX[F[k]](t, g)); }; });
};

Monde.prototype.ciel = function () {
  var t = this.th, tx = this.texCiel = this.garder(TEX.ciel(t, this.piste.def.graine)), R = 1400, el = [-14, -8, 0, 6, 14, 26, 42, 60, 90], n = 48, p = [], u = [], ix = [];
  this.scene.fog = new THREE.Fog(t.brume.teinte, t.brume.pres, t.brume.loin);
  for (var j = 0; j < el.length; j++) for (var i = 0; i <= n; i++) {
    var e = el[j] * Math.PI / 180, a = i / n * Math.PI * 2;
    p.push(Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R); u.push(i / n, borner((el[j] + 8) / 68, 0.004, 0.996));
    if (j && i < n) { var k = j * (n + 1) + i; ix.push(k, k + 1, k - n - 1, k + 1, k - n, k - n - 1); }
  }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
  this.dome = new THREE.Mesh(g, this.garder(new THREE.MeshBasicMaterial({ map: tx, fog: false, depthWrite: false, depthTest: false, side: THREE.DoubleSide })));
  this.dome.renderOrder = -10; this.dome.frustumCulled = false; this.scene.add(this.dome);
};

Monde.prototype.lots = function () {
  var T = this.tex, self = this;
  function mat(o) { return self.garder(new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true }, o))); }
  this.L = {
    roche: new Lot(mat({ map: T.roche, side: THREE.DoubleSide })),
    objets: new Lot(mat({ map: T.planche, side: THREE.DoubleSide })),
    arbres: new Lot(animer(mat({ map: T.arbres, side: THREE.DoubleSide, alphaTest: 0.5, alphaToCoverage: true }), true)),
    danse: new Lot(animer(mat({ side: THREE.DoubleSide }), false)),
    decal: new Lot(mat({ map: T.planche, transparent: true, alphaTest: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide })),
    grand: new Lot(mat({ side: THREE.DoubleSide })), sol: new Lot(mat({ map: T.sol, side: THREE.DoubleSide })),
    lueur: new Lot(mat({ map: T.halo, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }))
  };
  if (T.facades) this.L.facades = new Lot(mat({ map: T.facades, side: THREE.DoubleSide }));
  this.L.arbres.anim = this.L.danse.anim = true; this.L.vol = immobile(this.L.danse);
  this.ombres = [];  // {s, d, r, a} taches d'ombre sur le sol
  this.lampes = [];  // {s, d, r, c} flaques de lumière
  this.murs = [{}, {}]; // tronçons bordés d'une paroi, à gauche et à droite
};
Monde.prototype.blocDe = function (s) { var L = this.piste.L, R = this.piste.racc; if (s > RACC / 2) s = R.a + (s - RACC) * R.k; return Math.floor((((s % L) + L) % L) / L * NB_BLOCS) % NB_BLOCS; };

Monde.prototype.arbre = function (s, d, h, variante, l, buisson) {
  var p = this.poser(s, d), b = this.blocDe(s), th = this.th, r = this.r, w = h * (l || 0.27), uv = [variante / 5 + 0.002, 0.004, (variante + 1) / 5 - 0.002, buisson ? 0.36 : 0.996], k;
  if (Math.abs(d) > this.piste.demi + 12 && (Math.abs(this.hauteur(p.x + 4, p.z) - this.hauteur(p.x - 4, p.z)) > 6 || Math.abs(this.hauteur(p.x, p.z + 4) - this.hauteur(p.x, p.z - 4)) > 6)) return; // trop pentu
  var v = 0.96 + r() * 0.1, c = [v, v, v], bas = [v * 0.92, v * 0.88, v * 0.98]; if (r() < 0.5) uv = [uv[2], uv[1], uv[0], uv[3]];
  this.L.arbres.face(b, { x: p.x, y: p.y - 0.2, z: p.z }, w, h, uv, bas, c, buisson || h > 12 ? 0.15 : 0.5, r() * 6.28);
  if (!buisson && !th.nuit && r() < 0.75) this.touffe(s + (r() - 0.5) * 1.6, d - (d > 0 ? 0.5 : -0.5), Math.min(3.2, w * (0.55 + r() * 0.3)), true); // pied noyé dans la végétation
  // Ombre portée selon le soleil
  var S = th.soleil.dir, P = this.piste, cap = P.cap(s), tx = Math.cos(cap), tz = Math.sin(cap), q = h * 0.55 / S[1], ox = -S[0] * q, oz = -S[2] * q;
  if (!th.nuit && Math.abs(d) < 46) for (k = 0; k < 5; k++) {
    var f = 0.35 + k * 0.28; this.ombres.push({ s: s + (ox * tx + oz * tz) * f + (r() - 0.5) * w, d: d + (-ox * tz + oz * tx) * f + (r() - 0.5) * w, r: w * (0.5 + r() * 0.45), a: 0.75 });
  }
  this.ombres.push({ s: s, d: d, r: w * 0.7, a: 0.55 });
};

// Sous-bois : touffe d'herbe ou monticule fleuri, dans les tons du sol
Monde.prototype.touffe = function (s, d, w, rond) {
  if (this.th.nuit) return; var p = this.poser(s, d), r = this.r, v = 0.92 + r() * 0.12, c = [v, v, v], bas = [v * 0.9, v * 0.9, v * 0.94], g = r() < 0.5, u = [0.802, 0.998]; if (g) u.reverse();
  this.L.arbres.face(this.blocDe(s), { x: p.x, y: p.y - 0.16, z: p.z }, w, w * (rond ? 0.85 : 1.28), rond ? [u[0], 0.006, u[1], 0.219] : [u[0], 0.51, u[1], 0.826], bas, c, rond ? 0 : 0.35, r() * 6.28);
};
// Flèches « on cabre » peintes avant chaque rangée de bonus, un seul maillage par course
Monde.prototype.poserFleches = function (bonus) {
  var P = this.piste, p = [], u = [], c = [], ix = [], uv = TEX.uvPlanche(384, 896, 128, 128); if (!bonus.length) return null;
  bonus.forEach(function (b) { [30, 24].forEach(function (av) { var s = b.s - av, n = p.length / 3; [[s, -1, uv[0], uv[1]], [s, 1, uv[2], uv[1]], [s + 4, 1, uv[2], uv[3]], [s + 4, -1, uv[0], uv[3]]].forEach(function (q) { var w = P.point(q[0], b.d + q[1], 0.05); p.push(w.x, w.y, w.z); u.push(q[2], q[3]); c.push(1, 1, 1); }); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }); });
  var g = this.garder(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); var m = new THREE.Mesh(g, this.L.decal.mat); m.frustumCulled = false; m.renderOrder = 3; this.scene.add(m); return m;
};

// Panneau plan face à la route ; uv dans la planche
Monde.prototype.panneau = function (s, d, bas, larg, haut, uv, pivot, poteaux, lum) {
  var P = this.piste, p = this.poser(s, d), a = P.cap(s) + Math.PI / 2 + (pivot || 0), cx = Math.cos(a) * larg / 2, cz = Math.sin(a) * larg / 2, b = this.blocDe(s);
  var n = this.couleurFace(-Math.cos(P.cap(s)), 0.2, -Math.sin(P.cap(s))); if (lum) n = [lum, lum, lum];
  this.L.objets.quad(b, { x: p.x - cx, y: p.y + bas, z: p.z - cz }, { x: p.x + cx, y: p.y + bas, z: p.z + cz }, { x: p.x + cx, y: p.y + bas + haut, z: p.z + cz }, { x: p.x - cx, y: p.y + bas + haut, z: p.z - cz }, uv, n);
  if (poteaux) for (var k = -1; k <= 1; k += 2) this.poteau(b, p.x + cx * 0.7 * k + Math.sin(a) * 0.16, p.y - 0.4, p.z + cz * 0.7 * k - Math.cos(a) * 0.16, 0.09, bas + haut * 0.9 + 0.4, 0);
  return p;
};
Monde.prototype.poteau = function (b, x, y, z, e, h, teinte) {
  var uv = TEX.uvPlanche(128 + (teinte || 0) * 32 + 6, 902, 20, 20), c = this.couleurFace(0.5, 0.3, 0.5), o = this.couleurFace(-0.5, 0.1, -0.5, 0.3);
  this.L.objets.boite(b, { x: x - e, y: y, z: z - e }, { x: 2 * e, y: 0, z: 0 }, { x: 0, y: h, z: 0 }, { x: 0, y: 0, z: 2 * e }, [uv, uv], [o, c, c, o]);
};

// Ruban vertical ou incliné le long de la route : glissières, murets, parois
// Même bande, au profil arrondi et à la lumière continue : ni arête ni facette
Monde.prototype.rubanDoux = function (lot, s0, s1, profil, metreU, uvY) {
  var P = this.piste, n = Math.max(1, Math.round((s1 - s0) / 4)), G = [], N = [], i, j, k, self = this, m;
  for (i = 0; i <= n; i++) { var s = s0 + (s1 - s0) * i / n, p = profil(s, i / n), q = [p[0]]; if (p.length > 2) { for (j = 0; j < p.length - 1; j++) { var a = p[j], b = p[j + 1]; if (j) q.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25, z: a.z * 0.75 + b.z * 0.25 }); if (j < p.length - 2) q.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75, z: a.z * 0.25 + b.z * 0.75 }); } q.push(p[p.length - 1]); } else q = p; q.vr = p[0].versRoute; G.push(q); N.push(q.map(function () { return [0, 0, 0]; })); }
  m = G[0].length; for (i = 1; i <= n; i++) for (j = 0; j < m - 1; j++) {
    var A = G[i - 1][j], B = G[i][j], D = G[i - 1][j + 1], ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = D.x - A.x, vy = D.y - A.y, vz = D.z - A.z, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    if (G[i].vr) { var pr = P.point(s0 + (s1 - s0) * i / n, 0, 0), lp = Math.hypot(pr.x - A.x, pr.z - A.z) || 1; if (((pr.x - A.x) * nx + (pr.z - A.z) * nz) / lp + ny * 0.8 < 0) l = -l; } else if (ny < 0) l = -l;
    [[i - 1, j], [i, j], [i, j + 1], [i - 1, j + 1]].forEach(function (q) { var t = N[q[0]][q[1]]; t[0] += nx / l; t[1] += ny / l; t[2] += nz / l; });
  }
  var K = N.map(function (R) { return R.map(function (t, j) { var l = Math.hypot(t[0], t[1], t[2]) || 1, c = self.couleurFace(t[0] / l, t[1] / l, t[2] / l), f = self.pied ? Math.max(0, 1 - j / (m - 1) * 2.2) : 0; return f ? c.map(function (v, q) { return v * (1 + (self.pied[q] - 1) * f); }) : c; }); }); // la base prend la couleur du sol
  for (i = 1; i <= n; i++) { var bl = this.blocDe(s0 + (s1 - s0) * (i - 0.5) / n), e0 = s0 + (s1 - s0) * (i - 1) / n, e1 = s0 + (s1 - s0) * i / n, u0 = metreU[1] ? metreU[1] + (e0 - s0) / metreU[0] * metreU[2] : e0 / metreU[0], u1 = metreU[1] ? metreU[1] + (e1 - s0) / metreU[0] * metreU[2] : e1 / metreU[0], o = lot.bloc(bl), I0 = o.n; for (j = 0; j < m; j++) { var v = uvY[0] + (uvY[1] - uvY[0]) * j / (m - 1); lot.som(bl, G[i - 1][j], u0, v, K[i - 1][j]); lot.som(bl, G[i][j], u1, v, K[i][j]); } for (j = 0; j < m - 1; j++) { k = I0 + j * 2; o.i.push(k, k + 1, k + 3, k, k + 3, k + 2); } }
};
Monde.prototype.ruban = function (lot, s0, s1, profil, metreU, uvY, coul) {
  if (!coul) return this.rubanDoux(lot, s0, s1, profil, metreU, uvY); var P = this.piste, pas = 4, n = Math.max(1, Math.round((s1 - s0) / pas)), prev = null;
  for (var i = 0; i <= n; i++) {
    var s = s0 + (s1 - s0) * i / n, b = this.blocDe(s0 + (s1 - s0) * Math.max(0, i - 0.5) / n), pts = profil(s, i / n), cur = [];
    for (var j = 0; j < pts.length; j++) cur.push(pts[j]);
    if (prev) for (j = 0; j < pts.length - 1; j++) {
      var A = prev[j], B = cur[j], C = cur[j + 1], D = prev[j + 1];
      var ux = B.x - A.x, uy = B.y - A.y, uz = B.z - A.z, vx = D.x - A.x, vy = D.y - A.y, vz = D.z - A.z, nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
      if (A.versRoute) { var pr = P.point(s, 0, 0), lp = Math.hypot(pr.x - A.x, pr.z - A.z) || 1; if (((pr.x - A.x) * nx + (pr.z - A.z) * nz) / lp + ny * 0.8 < 0) l = -l; } else if (ny < 0) l = -l;
      var c = coul || this.couleurFace(nx / l, ny / l, nz / l), v0 = uvY[0] + (uvY[1] - uvY[0]) * j / (pts.length - 1), v1 = uvY[0] + (uvY[1] - uvY[0]) * (j + 1) / (pts.length - 1);
      var u0 = (s0 + (s1 - s0) * (i - 1) / n) / metreU[0], u1 = s / metreU[0];
      if (metreU[1]) { u0 = metreU[1] + (s1 - s0) * (i - 1) / n / metreU[0] * metreU[2]; u1 = metreU[1] + (s - s0) / metreU[0] * metreU[2]; }
      if (this.pied && j < 2) { var pf = this.pied, f0 = j ? 0.45 : 1, f1 = j ? 0 : 0.45; lot.quad(b, A, B, C, D, [u0, v0, u1, v1], c.map(function (v, q) { return v * (1 + (pf[q] - 1) * f0); }), c.map(function (v, q) { return v * (1 + (pf[q] - 1) * f1); })); } // la base prend la couleur du sol
      else lot.quad(b, A, B, C, D, [u0, v0, u1, v1], c);
    }
    prev = cur;
  }
};

Monde.prototype.decor = function () {
  var P = this.piste, th = P.def.theme, self = this, r = this.r = hasard(P.def.graine * 7 + 3), L = P.L, dm = P.demi, s, i, k, cote;
  function K(s) { return P.val(P.courbure, s); }
  this.haltes = [0.15, 0.5, 0.64, 0.89].map(function (f) { return f * L; }); // le décor de fête est regroupé autour de ces quelques points ; le reste du circuit laisse la place au paysage
  var an = { piste: P }; Course.prototype.placerBoss.call(an); var antres = an.boss.zones.map(function (z) { return P.point(z.s, z.c * (dm + 9), 0); });
  function libre(s, d, m) { if (P.surPont(s, 9)) return false; var p = P.point(s, d, 0); if (antres.some(function (a) { return Math.hypot(a.x - p.x, a.z - p.z) < 15; })) return false; return self.degage(p.x, p.z, m); }

  // Portique de départ
  var pa = P.point(0, 0, 0), cap = P.cap(0), dx = -Math.sin(cap), dz = Math.cos(cap), W = dm + 2.4, uvG = TEX.uvPlanche(0, 256, 1024, 128), noir = TEX.uvPlanche(166, 902, 20, 20), b0 = this.blocDe(2);
  [-1, 1].forEach(function (c) { self.poteau(b0, pa.x + dx * W * c, pa.y - 0.6, pa.z + dz * W * c, 0.28, 7.4, 3); });
  var cg = [[1, 1, 1], [1, 1, 1], [0.8, 0.8, 0.8], [0.8, 0.8, 0.8], [0.7, 0.7, 0.7]];
  this.L.objets.boite(b0, { x: pa.x - dx * W - Math.cos(cap) * 0.3, y: pa.y + 5.2, z: pa.z - dz * W - Math.sin(cap) * 0.3 }, { x: dx * 2 * W, y: 0, z: dz * 2 * W }, { x: 0, y: 1.9, z: 0 }, { x: Math.cos(cap) * 0.6, y: 0, z: Math.sin(cap) * 0.6 }, [uvG, noir, noir], cg);

  // Tribunes et public au départ
  if (th !== 'neige') for (k = 0; k < 4; k++) {
    s = 16 + k * 17; cote = 1; var uvP = TEX.uvPlanche(0, 384, 512, 128);
    [-1, 1].forEach(function (c) {
      if (th === 'corniche' && c > 0) return;
      if (!libre(s, c * (dm + 13), dm + 9)) return;
      for (var g = 0; g < 2; g++) { self.panneau(s + 3 + g * 7.5, c * (dm + 7.4), 0.9, 7.4, 1.85, uvP, -c * 0.62, false, 1); self.panneau(s + 4.4 + g * 7.5, c * (dm + 8.8), 2.7, 7.4, 1.85, uvP, -c * 0.62, false, 1); }
      var uvR = TEX.uvPlanche(512, 64, 512, 64);
      self.ruban(self.L.objets, s, s + 15, function (q) { return [P.point(q, c * (dm + 4.9), -0.3), P.point(q, c * (dm + 4.9), 1.1)].map(function (p) { p.versRoute = true; return p; }); }, [15, uvR[0], uvR[2] - uvR[0]], [uvR[1], uvR[3]]);
    });
  }

  // Virages : panneaux à chevrons et protection à l'extérieur
  var uvV = TEX.uvPlanche(512, 128, 512, 64), uvM = TEX.uvPlanche(512, 64, 512, 64), uvS = TEX.uvPlanche(512, 0, 512, 64);
  for (s = 0; s < L; s += 8) {
    var kc = K(s + 4), ext = kc > 0 ? -1 : 1, fort = Math.abs(kc) > 0.011 && !P.surPont(s + 4, 5);
    if (fort && !P.bretelle(s + 4, ext)) {
      if (th !== 'neige') [-1, 1].forEach(function (c) { // vibreurs
        self.ruban(self.L.objets, s, s + 8, function (q) { return [P.point(q, c * (dm - 0.12), 0.03), P.point(q, c * (dm + 0.55), 0.1), P.point(q, c * (dm + 1.05), 0.03)]; }, [8, uvV[0], uvV[2] - uvV[0]], [uvV[1], uvV[3]]);
      });
      var prot = th === 'canyon' || th === 'nuit' ? uvM : uvS, hb = th === 'canyon' || th === 'nuit' ? [-0.3, 0.95] : [0.42, 0.86];
      self.ruban(self.L.objets, s, s + 8, function (q) { return [P.point(q, ext * (dm + 3.1), hb[0]), P.point(q, ext * (dm + 3.1), hb[1])].map(function (p) { p.versRoute = true; return p; }); }, [8, prot[0], prot[2] - prot[0]], [prot[1], prot[3]]);
      if (hb[0] > 0) { var pp = P.point(s, ext * (dm + 3.25), 0); self.poteau(self.blocDe(s), pp.x, pp.y - 0.4, pp.z, 0.07, 1.2, 0); }
    }
    if (Math.abs(kc) > 0.0145 && !P.surPont(s, 4) && Math.round(s / 8) % 2 === 0) this.panneau(s, ext * (dm + 4.4), 0.95, 1.7, 1.7, TEX.uvPlanche(kc > 0 ? 0 : 256, 0, 256, 256), 0, true);
  }
  if (th === 'corniche') for (s = 0; s < L; s += 8) { // glissière continue côté mer
    var pm = P.point(s, dm + 40, 0);
    if (Math.abs(K(s + 4)) <= 0.011 && this.hauteur(pm.x, pm.z) < P.val(P.y, s) - 7) {
      this.ruban(this.L.objets, s, s + 8, function (q) { return [P.point(q, dm + 3.1, 0.42), P.point(q, dm + 3.1, 0.86)].map(function (p) { p.versRoute = true; return p; }); }, [8, uvS[0], uvS[2] - uvS[0]], [uvS[1], uvS[3]]);
      pp = P.point(s, dm + 3.25, 0); this.poteau(this.blocDe(s), pp.x, pp.y - 0.4, pp.z, 0.07, 1.2, 0);
    }
  }

  // Bornes kilométriques et publicités
  for (s = 90, i = 0; s < L - 40; s += 300, i++) {
    cote = i % 2 ? 1 : -1; var ps = P.point(s, cote * (dm + 2.6), 0), cs = P.cap(s), uvB = TEX.uvPlanche(0, 896, 96, 128), f = this.couleurFace(-Math.cos(cs), 0.3, -Math.sin(cs));
    if (Math.abs(K(s)) < 0.01 && !P.surPont(s, 3) && !P.bretelle(s, cote)) this.L.objets.boite(this.blocDe(s), { x: ps.x - Math.sin(cs) * -0.35 - Math.cos(cs) * 0.15, y: ps.y - 0.1, z: ps.z + Math.cos(cs) * -0.35 - Math.sin(cs) * 0.15 }, { x: -Math.sin(cs) * 0.7, y: 0, z: Math.cos(cs) * 0.7 }, { x: 0, y: 1.05, z: 0 }, { x: Math.cos(cs) * 0.3, y: 0, z: Math.sin(cs) * 0.3 }, [[uvB[0], uvB[1], uvB[2], uvB[3]], TEX.uvPlanche(230, 902, 20, 20), TEX.uvPlanche(6, 902, 16, 12)], [f, f, f, f, f]);
    if (th !== 'nuit' && Math.abs(K(s + 70)) < 0.009 && libre(s + 70, -cote * (dm + 9), dm + 6) && this.poser(s + 70, -cote * (dm + 8.5)).y > P.val(P.y, s + 70) - 1) this.panneau(s + 70, -cote * (dm + 8.5), 2, 8.6, 3.23, TEX.uvPlanche((i + P.def.graine) % 9 % 3 * 341, 512 + Math.floor((i + P.def.graine) % 9 / 3) * 128, 341, 128), 0.2 * cote, true, 1);
  }

  if (th === 'falaises') for (s = 0; s < L; s += 8) { // parapet continu au bord de l'à-pic
    if (!P.surPont(s + 4, 5) && !(K(s + 4) > 0.011)) this.ruban(this.L.objets, s, s + 8, function (q) { return [P.point(q, -dm - 3.1, -0.3), P.point(q, -dm - 3.1, 0.95)].map(function (p) { p.versRoute = true; return p; }); }, [8, uvM[0], uvM[2] - uvM[0]], [uvM[1], uvM[3]]);
  }
  this.suite = [function () { if (P.ponts.length) self.ponts(); self.raccourci(); }, function () { if (th === 'nuit') self.ville(libre, K); else self.nature(libre, K); }, function () { self.fete(libre, K); }];
};

Monde.prototype.nature = function (libre, K) {
  var P = this.piste, th = P.def.theme, self = this, r = this.r, L = P.L, dm = P.demi, s, k, br = TEX.Bruit(P.def.graine + 5);
  // Parois rocheuses
  var solT = TEX.hex(this.th.sol.tons[1]), rocT = [0, 1, 2].map(function (q) { return self.th.roche.reduce(function (z, h) { return z + (TEX.hex(h)[q] || 60); }, 0) / self.th.roche.length; }), pied = solT.map(function (v, q) { return borner(v / rocT[q], 0.55, 1.6); });
  var tb = this.th, seuil = tb.paroi ? tb.paroi[0] : { corniche: 0.52, foret: 0.67, canyon: 0.44, neige: 0.47 }[th], hMax = tb.paroi ? tb.paroi[1] : { corniche: 13, foret: 6, canyon: 24, neige: 17 }[th];
  [-1, 1].forEach(function (c) {
    var debut = -1;
    for (var s = 0; s <= L; s += 12) {
      var p = P.point(s, c * (dm + 30), 0), haut = self.hauteur(p.x, p.z) - P.val(P.y, s), ok = s > 95 && s < L - 70 && br.fbm(s / 90 + 20 * c + 60, 3.3, 2, 0) + borner(haut / 60, -0.25, 0.14) > seuil && libre(s, c * (dm + 17), dm + 13) && libre(s, c * (dm + 28), dm + 13);
      if (ok && debut < 0) debut = s;
      if ((!ok || s + 12 > L) && debut >= 0) {
        if (s - debut >= 36) (function (a, b) {
          self.pied = pied; self.ruban(self.L.roche, a, b, function (q, t) {
            var env = Math.pow(Math.sin(Math.PI * t), 0.55), H = hMax * env * (0.6 + br.fbm(q / 22, c * 7 + 40, 3, 0) * 0.8), o = [], pr = [[8.2, -0.4], [9.4, 0.3], [10.6, 0.62], [13, 0.9], [17, 1], [24, 0.8], [30, -0.25]];
            for (var i = 0; i < pr.length; i++) {
              var e = pr[i][0] + (br.fbm(q / 9 + i * 9, c * 5 + 20, 3, 0) - 0.5) * 4.6 * (i ? 1 : 0.4) + (1 - env) * 5, w = P.point(q, c * (dm + e), 0);
              w.y += i ? H * (pr[i][1] + (br(q / 7 + i * 3, 11) - 0.5) * 0.14) : -1.2; w.versRoute = i < 4; o.push(w);
            }
            return o;
          }, [30], [0, 1.1]); self.pied = null;
          for (var z = a + 4; z < b - 4; z += 4.5) if (r() < 0.8) self.touffe(z, c * (dm + 7.3 + r() * 1.4), 1 + r() * 1.1, r() < 0.5);
          for (var q = a; q < b; q += 5) for (var f = 0; f < 4; f++) self.ombreMur(q, c, hMax * 0.75, dm + 10);
        })(debut, s);
        for (var q = debut - 6; q < s + 6; q += 6) self.murs[c > 0 ? 1 : 0][Math.floor((((q % L) + L) % L) / 6)] = 1;
        debut = -1;
      }
    }
  });
  function mur(s, c) { return self.murs[c > 0 ? 1 : 0][Math.floor((((s % L) + L) % L) / 6)]; }

  // Végétation, plus dense en forêt
  var dens = tb.dens || { corniche: 5.5, foret: 2.6, canyon: 7, neige: 3.6 }[th], sommeF = 0; if (tb.flore) tb.flore.forEach(function (f) { sommeF += f[3]; });
  function flore() { var q = r() * sommeF, i = 0; while (i < tb.flore.length - 1 && (q -= tb.flore[i][3]) > 0) i++; return tb.flore[i]; }
  dens *= 0.72; for (s = 0; s < L; s += dens) for (k = -1; k <= 1; k += 2) { // bosquets et clairières plutôt qu'un semis régulier
    var S = s + r() * dens, bois = br.fbm(S / 46 + k * 23 + 70, 9.1, 2, 0); if (bois < 0.47 && r() > 0.12) continue;
    var d = dm + 7.6 + Math.pow(r(), 1.4) * (th === 'foret' ? 40 : 58);
    if (S < 90 && d < dm + 14) d += 12;
    if (mur(S, k) && d < dm + 26) continue;
    if (!libre(S, k * d, dm + 5.5)) continue;
    var p = P.point(S, k * d, 0); if (th === 'corniche' && this.hauteur(p.x, p.z) < 5) continue;
    var v = Math.floor(r() * 4), h = 8;
    if (tb.flore) { if (this.hauteur(p.x, p.z) < (tb.mer ? 1.5 : P.val(P.y, S) - 16)) continue; var f = flore(); v = f[0]; h = f[1] + r() * (f[2] - f[1]); }
    else if (th === 'foret') { v = [0, 1, 2, 0, 1, 2, 2, 3][Math.floor(r() * 8)]; h = v === 3 ? 4 + r() * 5 : 10 + r() * 8; }
    else if (th === 'neige') { v = [0, 1, 0, 1, 0, 1, 0, 2, 3][Math.floor(r() * 9)]; h = v > 1 ? 4.2 + r() * 1.6 : 9 + r() * 10; }
    else if (th === 'corniche') { v = [0, 0, 0, 1, 1, 1, 2, 3, 3][Math.floor(r() * 9)]; h = [11, 10, 6.5, 4.6][v] * (0.85 + r() * 0.4); }
    else { v = [0, 1, 1, 2, 2, 3][Math.floor(r() * 6)]; h = [8, 2.4, 6, 2.6][v] * (0.8 + r() * 0.5); }
    var bu = th === 'canyon' && v % 2 === 1; this.arbre(S, k * d, h, v, bu ? 0.7 : 0.27, bu);
  }
  for (s = 0; s < L; s += 6.5) for (k = -1; k <= 1; k += 2) { // herbes et monticules : la route se fond dans le paysage
    var S2 = s + r() * 6, d2 = dm + 3.7 + r() * r() * 9; if (br.fbm(S2 / 24 + k * 31 + 11, 4.4, 2, 0) < 0.42 || !libre(S2, k * d2, dm + 3.2) || P.bretelle(S2, k, 9)) continue; var q2 = this.poser(S2, k * d2); if (tb.mer && q2.y < 1.2 || q2.y < P.val(P.y, S2) - 4) continue; this.touffe(S2, k * d2, 0.8 + r() * 1.3, r() < 0.45);
  }
  if (tb.lisiere) for (s = 0; s < L; s += 8) for (k = -1; k <= 1; k += 2) { D = dm + 44 + r() * 24; if (libre(s, k * D, dm + 14)) this.arbre(s, k * D, 14 + r() * 9, Math.floor(r() * 2), 0.33); }
  if (th === 'foret' || th === 'neige') for (s = 0; s < L; s += 9) for (k = -1; k <= 1; k += 2) { // lisière dense en arrière-plan
    var D = dm + 46 + r() * 22; if (libre(s, k * D, dm + 14)) this.arbre(s, k * D, (th === 'foret' ? 15 : 14) + r() * 8, Math.floor(r() * (th === 'foret' ? 3 : 2)), 0.33);
  }
  // Murets de neige
  if (th === 'neige') [-1, 1].forEach(function (c) {
    for (var s = 0; s < L; s += 10) if (!P.bretelle(s + 5, c, 5)) self.ruban(self.L.sol, s, Math.min(L, s + 10), function (q) {
      var h = 0.55 + br.fbm(q / 6, c * 9 + 50, 2, 0) * 0.75;
      return [P.point(q, c * (dm + 1.35), -0.1), P.point(q, c * (dm + 1.7), h * 0.8), P.point(q, c * (dm + 2.3), h), P.point(q, c * (dm + 3.6), h * 0.4 - 0.1)];
    }, [9], [0, 0.3], null);
  });
};
// Ambiance de fête : pilotes géants, danseurs gonflables, fanions, montgolfières et accessoires du thème
Monde.prototype.fete = function (libre, K) {
  var P = this.piste, th = P.def.theme, self = this, r = this.r, L = P.L, dm = P.demi, V = this.L.vol, D = this.L.danse, s, i, k, C = function (h, f) { return TEX.hex(h).map(function (v) { return v / 255 * (f || 1); }); };
  var POP = ['#ff4f9a', '#ffc21f', '#19c0c9', '#ff7a1c', '#8f4fe0', '#5fc94a'].map(function (h) { return C(h); }), BLANC = C('#fffaf0'), ENCRE = C('#2a1233');
  function sph(R, a, b) { return new THREE.SphereGeometry(R, Math.max(a || 16, R > 0.6 ? 13 : 9), Math.max(b || 11, R > 0.6 ? 8 : 6)); }

  // Danseurs gonflables
  function danseur(s, d, h, a, b) {
    var p = self.poser(s, d), bl = self.blocDe(s), ph = r() * 6.28, R = 0.42, g = new THREE.CylinderGeometry(R * 0.8, R, h, 9, 12, true), f = function (y) { return Math.pow(Math.max(0, (y - p.y) / h), 1.6); };
    D.volume(bl, g, function (x, y) { return Math.floor((y / h + 0.5) * 12) % 4 < 2 ? a : b; }, { x: p.x, y: p.y + h / 2, z: p.z }, self, f, ph);
    D.volume(bl, sph(R * 0.8, 9, 6), a, { x: p.x, y: p.y + h, z: p.z }, self, f, ph); var cap = P.cap(s);
    [-1, 1].forEach(function (q) {
      var rx = -Math.sin(cap) * q, rz = Math.cos(cap) * q; D.volume(bl, new THREE.ConeGeometry(0.2, 2.2, 6), b, { x: p.x + rx * 1.2, y: p.y + h * 0.7 + 0.8, z: p.z + rz * 1.2, ry: -cap, rx: 0.95 * q }, self, f, ph);
      D.volume(bl, sph(0.17, 7, 5), BLANC, { x: p.x + rx * 0.16 - Math.cos(cap) * R * 0.8, y: p.y + h * 0.93, z: p.z + rz * 0.16 - Math.sin(cap) * R * 0.8 }, self, f, ph); D.volume(bl, sph(0.08, 6, 4), ENCRE, { x: p.x + rx * 0.16 - Math.cos(cap) * (R * 0.8 + 0.14), y: p.y + h * 0.93, z: p.z + rz * 0.16 - Math.sin(cap) * (R * 0.8 + 0.14) }, self, f, ph);
    });
    for (var q = 0; q < 5; q++) D.volume(bl, new THREE.ConeGeometry(0.09, 1.1, 4), POP[(q + 1) % 6], { x: p.x + Math.cos(q * 1.257) * 0.25, y: p.y + h + 0.5, z: p.z + Math.sin(q * 1.257) * 0.25, rx: 0.5 * Math.sin(q), rz: 0.5 * Math.cos(q) }, self, f, ph);
  }
  [-10, 9].concat(this.haltes[1]).forEach(function (s, i) { [-1, 1].forEach(function (c) { if (libre(s, c * (dm + 4.4), dm + 3.4) && !(th === 'corniche' && c > 0)) danseur(s, c * (dm + 4.4), 6.4 + (i % 2), POP[(i * 2 + (c > 0 ? 1 : 0)) % 6], POP[(i * 2 + 3) % 6]); }); });
  // Guirlandes de fanions au-dessus de la route
  [62].concat(this.haltes).forEach(function (s, i) {
    if (!libre(s, dm + 2.8, dm + 2) || !libre(s, -dm - 2.8, dm + 2)) return; var A = P.point(s, -dm - 2.8, 0), B = P.point(s, dm + 2.8, 0), b = self.blocDe(s), n = 15, k;
    [A, B].forEach(function (q, z) { V.volume(b, new THREE.CylinderGeometry(0.1, 0.13, 7.4, 7), function (x, y) { return Math.floor((y + 4) * 1.4) % 2 ? BLANC : POP[(i + z) % 6]; }, { x: q.x, y: q.y + 3.4, z: q.z }, self); V.volume(b, sph(0.24, 8, 6), POP[(i + 3) % 6], { x: q.x, y: q.y + 7.2, z: q.z }, self); });
    for (k = 0; k < n; k++) { var t0 = k / n, t1 = (k + 1) / n, y0 = 6.9 - Math.sin(t0 * 3.14) * 1.3, y1 = 6.9 - Math.sin(t1 * 3.14) * 1.3, f = function (t, y) { return { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t + y, z: A.z + (B.z - A.z) * t }; }, co = POP[(k + i) % 6], a0 = f(t0 + 0.006, y0), a1 = f(t1 - 0.006, y1), a2 = f((t0 + t1) / 2, (y0 + y1) / 2 - 0.95), bl2 = D.bloc(b); D.phase = k * 0.7; D.poids = 0; D.dx = D.dy = 0; var i0 = D.som(b, a0, 0, 0, co), i1 = D.som(b, a1, 0, 0, co); D.poids = 0.22; var i2 = D.som(b, a2, 0, 0, co.map(function (v) { return v * 0.86; })); bl2.i.push(i0, i1, i2); } D.poids = D.phase = 0;
  });

  // Montgolfières
  if (th !== 'nuit' && !this.th.sansBallons) for (var b, i = 0; i < 3; i++) {
    s = (i + 0.5) / 3 * L; k = i % 2 ? 1 : -1; var pm = P.point(s, k * (70 + r() * 90), 0), y = P.val(P.y, s) + 38 + r() * 26, R = 8 + r() * 4, c1 = POP[i % 6], c2 = i % 3 ? BLANC : POP[(i + 2) % 6], ph = r() * 6; b = this.blocDe(s);
    D.volume(b, sph(R, 20, 12), function (x, yy, z) { return Math.floor((Math.atan2(z, x) + 3.1416) / 6.2832 * 10) % 2 ? c1 : c2; }, { x: pm.x, y: y, z: pm.z, e: [1, 1.12, 1], plat: 1, rigide: 1 }, this, 1.4, ph);
    D.volume(b, new THREE.ConeGeometry(R * 0.72, R * 0.9, 20, 1, true), c1, { x: pm.x, y: y - R * 1.06, z: pm.z, rx: Math.PI, rigide: 1 }, this, 1.4, ph); D.volume(b, new Cube(2.4, 1.8, 2.4), C('#a5561f'), { x: pm.x, y: y - R * 1.75, z: pm.z, rigide: 1 }, this, 1.4, ph);
  }

  // Accessoires propres à chaque circuit
  function semer(pas, dist, f, mer) { // petits objets : en grappes autour des haltes ; grands bâtiments : espacés sur tout le tour
    var petit = pas < 130 && !mer, i = 0; pas *= mer ? 2.2 : petit ? 0.5 : 1.4; for (var s = 110 + r() * pas; s < L - 40; s += pas * (0.7 + r() * 0.6), i++) for (var k = -1; k <= 1; k += 2) { if (petit && !self.haltes.some(function (h) { return Math.abs(s - h) < 46; })) continue; var d = dist[0] + r() * (dist[1] - dist[0]); if (mer ? k < 0 : self.murs[k > 0 ? 1 : 0][Math.floor(s / 6)] || r() < (petit ? 0.3 : 0.4)) continue; if (!libre(s, k * d, dm + 4.5)) continue; var p = self.poser(s, k * d); if (mer ? p.y > -1 : p.y < P.val(P.y, s) - 2.5) continue; f(p, self.blocDe(s), i, P.cap(s), k); if (mer) continue; self.ombres.push({ s: s, d: k * d, r: petit ? 2.6 : 7, a: 0.55 }); for (var z = 0; z < (petit ? 3 : 7); z++) { var e = petit ? 2 : 6.5; self.touffe(s + (r() - 0.5) * 2 * e, k * (d - e * (0.35 + r() * 0.5)), 0.8 + r() * (petit ? 0.7 : 1.6), r() < 0.5); } } }
  if (FETES[th]) FETES[th]({ m: this, P: P, V: V, D: D, C: C, POP: POP, BLANC: BLANC, ENCRE: ENCRE, sph: sph, semer: semer, r: r, libre: libre, L: L, dm: dm, K: K });
  else if (th === 'corniche') {
    semer(34, [dm + 34, dm + 120], function (p, b, i, cap) {
      var ph = r() * 6, z = { x: p.x, y: 0.9, z: p.z };
      if (i % 3 === 2) { // canard géant
        var J = C('#ffd92e'), e = 1 + r() * 0.7; [[0, 1.2, 0, 3, 2, 2.3, J], [2.1, 4, 0, 1.6, 1.55, 1.5, J], [-2.7, 2.3, 0, 1.1, 0.9, 1, J], [3.7, 3.8, 0, 0.9, 0.35, 0.75, C('#ff7a1c')], [2.7, 4.6, 0.95, 0.3, 0.38, 0.25, ENCRE], [2.7, 4.6, -0.95, 0.3, 0.38, 0.25, ENCRE]].forEach(function (q) { var a = ph; D.volume(b, sph(1, 14, 9), q[6], { x: z.x + (q[0] * Math.cos(a) - q[2] * Math.sin(a)) * e, y: q[1] * e, z: z.z + (q[0] * Math.sin(a) + q[2] * Math.cos(a)) * e, ry: -a, e: [q[3] * e, q[4] * e, q[5] * e], rigide: 1 }, self, 0.35, ph); });
      } else { var a = POP[i % 6]; D.volume(b, new THREE.TorusGeometry(3.2, 1.25, 9, 24), i % 3 ? function (x, y) { return Math.floor((Math.atan2(y, x) + 3.1416) / 6.2832 * 8) % 2 ? BLANC : a; } : function (x, y, zz) { return zz > 0.15 ? C('#ff8fc4') : C('#e8a13c'); }, { x: z.x, y: z.y, z: z.z, rx: -1.5708, plat: 1, rigide: 1 }, self, 0.35, ph); }
    }, true);
    semer(120, [dm + 9, dm + 20], function (p, b, i) { var R = 1.6 + r(), a = POP[i % 6]; V.volume(b, sph(R, 18, 12), function (x, y, z) { return y > R * 0.86 ? BLANC : Math.floor((Math.atan2(z, x) + 3.1416) / 6.2832 * 6) % 2 ? BLANC : a; }, { x: p.x, y: p.y + R * 0.9, z: p.z, rx: 0.5, plat: 1 }, self); });
  } else if (th === 'foret') semer(52, [dm + 7, dm + 20], function (p, b, i) { // champignons en volume
    var e = 1.3 + r() * 1.7, a = [C('#f0353c'), C('#ff8fc4'), C('#8f4fe0')][i % 3]; V.volume(b, new THREE.CylinderGeometry(0.42 * e, 0.6 * e, 2 * e, 10), C('#fff3dc'), { x: p.x, y: p.y + e * 0.9, z: p.z }, self); V.volume(b, new THREE.SphereGeometry(1.75 * e, 18, 8, 0, 6.2832, 0, 1.6), a, { x: p.x, y: p.y + 1.7 * e, z: p.z, e: [1, 0.8, 1] }, self);
    for (var q = 0; q < 9; q++) { var t = q * 0.7, u = 0.35 + (q % 3) * 0.38; V.volume(b, sph(0.3 * e, 8, 5), BLANC, { x: p.x + Math.cos(t) * Math.sin(u) * 1.7 * e, y: p.y + 1.7 * e + Math.cos(u) * 1.36 * e, z: p.z + Math.sin(t) * Math.sin(u) * 1.7 * e, e: [1, 0.7, 1] }, self); }
  });
  else if (th === 'canyon') semer(88, [dm + 7, dm + 16], function (p, b, i, cap) { // totems
    var y = p.y; for (var q = 0; q < 4; q++) { var h = 1.5, a = POP[(i + q) % 6]; V.volume(b, new THREE.CylinderGeometry(0.95, 0.95, h, 12), a, { x: p.x, y: y + h / 2, z: p.z }, self); V.volume(b, new THREE.CylinderGeometry(1.02, 1.02, 0.16, 12), ENCRE, { x: p.x, y: y + h, z: p.z }, self); [-1, 1].forEach(function (c) { var ox = -Math.cos(cap) * 0.86 - Math.sin(cap) * 0.38 * c, oz = -Math.sin(cap) * 0.86 + Math.cos(cap) * 0.38 * c; V.volume(b, sph(0.27, 8, 6), BLANC, { x: p.x + ox, y: y + h * 0.62, z: p.z + oz }, self); V.volume(b, sph(0.12, 6, 5), ENCRE, { x: p.x + ox * 1.25, y: y + h * 0.62, z: p.z + oz * 1.25 }, self); if (q === 3) V.volume(b, new Cube(0.2, 0.7, 2.2), POP[(i + 4) % 6], { x: p.x - Math.sin(cap) * 1.7 * c, y: y + h * 0.6, z: p.z + Math.cos(cap) * 1.7 * c, ry: -cap }, self); }); V.volume(b, new THREE.ConeGeometry(0.24, 0.7, 6), C('#ffb21f'), { x: p.x - Math.cos(cap) * 1.15, y: y + h * 0.32, z: p.z - Math.sin(cap) * 1.15, ry: -cap, rz: 1.5708 }, self); y += h; }
  });
  else if (th === 'neige') semer(40, [dm + 5.5, dm + 14], function (p, b, i, cap, k) {
    if (i % 3 === 0) { // sucre d'orge
      var pts = [], q, e = 1 + r() * 0.4; for (q = 0; q <= 8; q++) pts.push([0, q * 0.62]); for (q = 1; q <= 7; q++) pts.push([-0.8 + Math.cos(q * 0.45) * 0.8, 4.96 + Math.sin(q * 0.45) * 0.8]); for (q = 0; q < pts.length - 1; q++) { var a = pts[q], c = pts[q + 1], l = Math.hypot(c[0] - a[0], c[1] - a[1]), ax = (a[0] + c[0]) / 2 * k, ang = Math.atan2((c[0] - a[0]) * k, c[1] - a[1]); V.volume(b, new THREE.CylinderGeometry(0.24, 0.24, l * 1.12, 8), q % 2 ? BLANC : C('#ff3f55'), { x: p.x - Math.sin(cap) * ax * e, y: p.y + (a[1] + c[1]) / 2 * e, z: p.z + Math.cos(cap) * ax * e, ry: -cap, rx: ang, e: [e, e, e] }, self); }
    } else { var t = 1.1 + r() * 0.9, col = POP[i % 6], ru = POP[(i + 1) % 6], an = r() * 1.5; V.volume(b, new Cube(t, t, t), col, { x: p.x, y: p.y + t / 2, z: p.z, ry: an }, self); V.volume(b, new Cube(t * 1.03, t * 1.03, t * 0.2), ru, { x: p.x, y: p.y + t / 2, z: p.z, ry: an }, self); V.volume(b, new Cube(t * 0.2, t * 1.03, t * 1.03), ru, { x: p.x, y: p.y + t / 2, z: p.z, ry: an }, self); [-1, 1].forEach(function (c) { V.volume(b, sph(0.24 * t, 8, 6), ru, { x: p.x + Math.cos(an) * 0.2 * t * c, y: p.y + t * 1.12, z: p.z - Math.sin(an) * 0.2 * t * c, e: [1.2, 0.8, 0.7], ry: an }, self); }); }
  });
  else for (s = 118, i = 0; s < L - 20; s += 236, i++) { // boules à facettes suspendues
    var z = P.point(s, 0, 0), R2 = 1.25, bb = this.blocDe(s), F = [BLANC, C('#ff8fd8'), C('#7fe8ff'), C('#c9b8ff'), C('#ffe27a'), C('#8f7af0')], gb = new THREE.SphereGeometry(R2, 14, 10).toNonIndexed(); V.volume(bb, gb, function (x, y, zz, n) { return F[(Math.floor(n / 6) * 7 + 3) % 6]; }, { x: z.x, y: z.y + 7.7, z: z.z }, this); V.volume(bb, new THREE.CylinderGeometry(0.05, 0.05, 6, 5), C('#5fe8ff'), { x: z.x, y: z.y + 11.8, z: z.z }, this);
    this.lampes.push({ s: s, d: 0, r: 7, c: [1, 0.9, 1], f: 0.7 }); for (k = 0; k < 10; k++) this.lampes.push({ s: s + (r() - 0.5) * 34, d: (r() - 0.5) * 16, r: 1.1, c: F[k % 6], f: 1.1 });
  }
};
Monde.prototype.ombreMur = function (s, c, h, d) {
  var S = this.th.soleil.dir, cap = this.piste.cap(s), lat = -(-S[0] * Math.sin(cap) + S[2] * Math.cos(cap)) * h / S[1]; // déplacement latéral de l'ombre
  if (lat * c < 0) for (var k = 0; k <= 6; k++) this.ombres.push({ s: s, d: c * d + lat * k / 6, r: 5, a: 0.6 });
};

Monde.prototype.ville = function (libre, K) {
  var P = this.piste, self = this, r = this.r, L = P.L, dm = P.demi, s, k, i, uvT = TEX.uvPlanche(166, 902, 20, 20);
  [-1, 1].forEach(function (c) {
    s = 4;
    while (s < L - 6) {
      var lg = 14 + r() * 12, prof = 13, m = s + lg / 2, d = dm + 7.5 + r() * 2.5, ok = Math.abs(K(m)) < 0.02;
      for (i = 0; i <= 2 && ok; i++) ok = libre(s + lg * i / 2, c * (d + prof), dm + 7) && libre(s + lg * i / 2, c * (d + 6), dm + 5.5);
      if (s < 84 && s > -10) ok = false;
      if (ok) {
        var A = P.point(s, c * d, -0.5), B = P.point(s + lg - 0.6, c * d, -0.5), hx = B.x - A.x, hz = B.z - A.z, l = Math.hypot(hx, hz), nx = -hz / l * c, nz = hx / l * c, et = 3 + Math.floor(r() * r() * 11), h = et * 3.4, f = Math.floor(r() * 4), nf = Math.max(1, Math.round(l / 12)) , u0 = f / 4;
        A.y = B.y = Math.min(A.y, B.y);
        for (var q = 0; q < nf; q++) { // une tuile de façade par tranche de 12 m
          var a1 = q / nf, a2 = (q + 1) / nf, lum = 0.95 + r() * 0.25, cb = [lum * 1.12, lum, lum * 1.12], ch = [lum * 0.92, lum * 0.86, lum * 1.05];
          var X = { x: A.x + hx * a1, y: A.y, z: A.z + hz * a1 }, Y = { x: A.x + hx * a2, y: A.y, z: A.z + hz * a2 };
          for (var e = 0; e < h; e += 13.6) { var h2 = Math.min(h, e + 13.6); self.L.facades.quad(self.blocDe(s), { x: X.x, y: X.y + e, z: X.z }, { x: Y.x, y: Y.y + e, z: Y.z }, { x: Y.x, y: Y.y + h2, z: Y.z }, { x: X.x, y: X.y + h2, z: X.z }, [u0 + 0.001, 0, u0 + 0.249, (h2 - e) / 13.6], e ? ch : cb, ch); }
        }
        // Angles arrondis, puis murs de côté et toit bombé
        var ry = 1.5, tx = hx / l, tz = hz / l, bl0 = self.blocDe(s), toit = [], ap = function (x, z, y, n0, n1) { return { x: x, y: A.y + y, z: z, n: [n0, n1] }; }, tour = [];
        [[A, -1], [B, 1]].forEach(function (z) { var Q = z[0], sg = z[1], cx = Q.x + nx * ry, cz = Q.z + nz * ry, L2 = []; for (var w = 0; w <= 4; w++) { var an = w / 4 * 1.5708, n0 = -nx * Math.cos(an) + tx * sg * Math.sin(an), n1 = -nz * Math.cos(an) + tz * sg * Math.sin(an); L2.push([cx + n0 * ry, cz + n1 * ry, n0, n1, an / 1.5708]); } L2.push([Q.x + tx * sg * ry + nx * prof, Q.z + tz * sg * ry + nz * prof, tx * sg, tz * sg, 1]);
          for (w = 1; w < L2.length; w++) for (var e = 0; e < h; e += 13.6) { var h2 = Math.min(h, e + 13.6), g0 = L2[w - 1], g1 = L2[w], mur = w === 5, k0 = 1 - g0[4] * 0.3, k1 = 1 - g1[4] * 0.3, i0, F = self.L.facades, c0 = [k0 * 1.02, k0 * 0.94, k0 * 1.08], c1 = [k1 * 1.02, k1 * 0.94, k1 * 1.08], U0 = mur ? u0 + 0.001 : u0 + 0.004, U1 = mur ? u0 + 0.249 : u0 + 0.01; i0 = F.som(bl0, { x: g0[0], y: A.y + e, z: g0[1] }, U0, 0, c0); F.som(bl0, { x: g1[0], y: A.y + e, z: g1[1] }, U1, 0, c1); F.som(bl0, { x: g1[0], y: A.y + h2, z: g1[1] }, U1, (h2 - e) / 13.6, c1); F.som(bl0, { x: g0[0], y: A.y + h2, z: g0[1] }, U0, (h2 - e) / 13.6, c0); F.bloc(bl0).i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); }
          tour = sg < 0 ? L2.slice().reverse().concat(tour) : tour.concat(L2); });
        var O = self.L.objets, lb = 0.62 + 0.3 * r(), j0 = -1; tour.forEach(function (q, w) { var i1 = O.som(bl0, { x: q[0], y: A.y + h, z: q[1] }, uvT[0], uvT[1], [lb * 1.1, lb, lb * 1.4]); O.som(bl0, { x: q[0] - q[2] * 0.75, y: A.y + h + 0.7, z: q[1] - q[3] * 0.75 }, uvT[2], uvT[3], [lb * 1.5, lb * 1.35, lb * 1.8]); if (w) O.bloc(bl0).i.push(i1 - 2, i1, i1 + 1, i1 - 2, i1 + 1, i1 - 1); if (!w) j0 = i1 + 1; else if (w > 1) O.bloc(bl0).i.push(j0, i1 - 1, i1 + 1); });
        if (r() < 0.42) { // enseigne lumineuse
          var ne = Math.floor(r() * 4), uvE = TEX.uvPlanche(512 + (ne % 2) * 256, 384 + Math.floor(ne / 2) * 64, 256, 64), me = 0.3 + r() * 0.4, ex = A.x + hx * me - nx * 0.25, ez = A.z + hz * me - nz * 0.25, ux = -nz * 3.2, uz = nx * 3.2;
          self.L.objets.quad(self.blocDe(s), { x: ex - ux, y: A.y + 4.6, z: ez - uz }, { x: ex + ux, y: A.y + 4.6, z: ez + uz }, { x: ex + ux, y: A.y + 6.2, z: ez + uz }, { x: ex - ux, y: A.y + 6.2, z: ez - uz }, uvE, [1.1, 1.1, 1.1]);
          var tc = [[1, 0.8, 0.25], [0.4, 1, 0.6], [1, 0.35, 0.75], [0.3, 0.85, 1]][ne]; self.lampes.push({ s: s + lg * me, d: c * (dm + 3), r: 9, c: tc, f: 0.42 });
        }
      }
      s += lg + (r() < 0.2 ? 6 : 0);
    }
  });
  // Lampadaires alternés
  for (s = 6, i = 0; s < L; s += 27, i++) {
    k = i % 2 ? 1 : -1; if (P.bretelle(s, k)) k = -k; var p = P.point(s, k * (dm + 2.6), 0), t = P.point(s, k * (dm - 1.2), 0), b = this.blocDe(s), uv = TEX.uvPlanche(166, 902, 20, 20), g = [0.5, 0.5, 0.6];
    this.poteau(b, p.x, p.y - 0.3, p.z, 0.09, 8.3, 1);
    this.L.objets.quad(b, { x: p.x, y: p.y + 7.9, z: p.z }, { x: t.x, y: p.y + 8.2, z: t.z }, { x: t.x, y: p.y + 8.35, z: t.z }, { x: p.x, y: p.y + 8.1, z: p.z }, uv, g);
    for (var q = 0; q < 2; q++) { var a = q * 1.57 + P.cap(s) + 0.78, w = 1.5, cx = Math.cos(a) * w, cz = Math.sin(a) * w; this.L.lueur.quad(b, { x: t.x - cx, y: p.y + 6.7, z: t.z - cz }, { x: t.x + cx, y: p.y + 6.7, z: t.z + cz }, { x: t.x + cx, y: p.y + 9.7, z: t.z + cz }, { x: t.x - cx, y: p.y + 9.7, z: t.z - cz }, [0, 0, 1, 1], [[1, 0.45, 0.8], [0.45, 0.9, 1], [1, 0.8, 0.45]][i % 3]); }
    this.lampes.push({ s: s, d: k * (dm - 3), r: 14, c: [[1, 0.3, 0.72], [0.25, 0.8, 1], [1, 0.75, 0.3]][i % 3], f: 0.8 });
  }
  // Arbres d'alignement
  for (s = 100; s < L; s += 19) for (k = -1; k <= 1; k += 2) if (r() < 0.45 && Math.abs(K(s)) < 0.012 && libre(s, k * (dm + 4.6), dm + 3.5)) this.arbre(s, k * (dm + 4.6), 5.5 + r() * 2, [0, 1, 3, 2, 0, 1][Math.floor(r() * 6)], 0.27);
};

// Carte d'éclairage du sol, dépliée le long de la route : ombres le jour, lampadaires la nuit
Monde.prototype.eclairageSol = function () {
  var W = 2048, H = 64, P = this.piste, L = P.L, demi = P.demi + 11, c = TEX.toile(W, H), g = c.getContext('2d'), th = this.th;
  g.fillStyle = th.nuit ? 'rgb(104,84,150)' : '#ffffff'; g.fillRect(0, 0, W, H);
  this.demiCarte = demi;
  var taches = {}; function pastille(coul) { // un seul dégradé par couleur, recopié ensuite
    if (taches[coul]) return taches[coul]; var t = TEX.toile(64, 64), h = t.getContext('2d'), a = h.createRadialGradient(32, 32, 0, 32, 32, 32); a.addColorStop(0, 'rgba(' + coul + ',1)'); a.addColorStop(0.55, 'rgba(' + coul + ',.72)'); a.addColorStop(1, 'rgba(' + coul + ',0)'); h.fillStyle = a; h.fillRect(0, 0, 64, 64); return taches[coul] = t;
  }
  function tache(s, d, r, coul, op) {
    var x = ((s % L) + L) % L / L * W, y = (d + demi) / (2 * demi) * H, rx = r / L * W, ry = r / (2 * demi) * H;
    if (y + ry < 0 || y - ry > H) return;
    [-W, 0, W].forEach(function (o) {
      if (x + o + rx < 0 || x + o - rx > W) return;
      g.globalAlpha = Math.min(1, op); g.drawImage(pastille(coul), x + o - rx, y - ry, rx * 2, ry * 2);
    }); g.globalAlpha = 1;
  }
  if (th.nuit) {
    g.globalCompositeOperation = 'lighter';
    this.lampes.forEach(function (l) { tache(l.s, l.d, l.r, l.c.map(function (v) { return Math.round(v * 255); }).join(','), 0.62 * l.f); });
  } else {
    var o = th.ombre, t = [Math.round(o * 225), Math.round(o * 196), Math.round(o * 255)].join(',');
    this.ombres.forEach(function (q) { tache(q.s, q.d, q.r * 1.15, t, q.a); });
    // trouées de soleil entre les feuilles
    var r = hasard(P.def.graine + 9), nb = Math.round(L * (P.def.theme === 'foret' ? 2.6 : 0.5));
    for (var q = 0; q < nb; q++) tache(r() * L, (r() * 2 - 1) * demi, 0.7 + r() * 1.9, '255,250,235', 0.55 + r() * 0.35);
  }
  this.lum = this.garder(TEX.texture(c, true, false, { net: true })); this.lum.channel = 1; this.lum.flipY = false;
};

Monde.prototype.routes = function () {
  var P = this.piste, T = this.tex, self = this, dm = P.demi, N = P.N, L = P.L, i, j, th = this.th, fact = Math.PI * (th.nuit ? 1.75 : 1), D = this.demiCarte;
  function mat(o) { return self.garder(new THREE.MeshBasicMaterial(Object.assign({ vertexColors: true, lightMap: self.lum, lightMapIntensity: fact }, o))); }
  var route = new Lot(mat({ map: T.route }), true), sol = new Lot(mat({ map: T.sol }), true), gr = TEX.hex(th.route.gravier), sm = [0, 1, 2].map(function (q) { return th.sol.tons.reduce(function (z, h) { return z + TEX.hex(h)[q]; }, 0) / th.sol.tons.length; }), bordure = gr.map(function (v, q) { return borner(v / Math.max(30, sm[q]), 0.45, 1.9); }); // gravier au ras de la route, qui se fond dans le sol
  var br = TEX.Bruit(P.def.graine + 77), profR = [-1, -0.5, 0, 0.5, 1], jour = th.nuit ? [1, 1, 1] : null;
  function bande(lot, ds, f, terre) {
    var prev = null, pb = -1;
    for (i = 0; i <= N; i++) {
      var s = i * P.pas, b = Math.min(NB_BLOCS - 1, Math.floor(Math.min(i, N - 1) / N * NB_BLOCS)), cur = []; if (terre && P.surPont(s)) { prev = null; continue; }
      if (prev && b !== pb) { prev = []; for (j = 0; j < ds.length; j++) prev.push(f(lot, pb = b, (i - 1) * P.pas, ds[j], j)); }
      for (j = 0; j < ds.length; j++) cur.push(f(lot, b, s, ds[j], j));
      if (prev) for (j = 0; j < ds.length - 1; j++) lot.bloc(b).i.push(prev[j], cur[j + 1], cur[j], prev[j], prev[j + 1], cur[j + 1]);
      prev = cur; pb = b;
    }
  }
  var tuile = L / Math.round(L / 12.5);
  bande(route, profR, function (lot, b, s, f) {
    var p = P.point(s, f * dm, 0.02), v = 0.9 + br.fbm(s / 40, f + 5, 2, 0) * 0.24, c = jour || self.couleurFace(0, 1, 0); return lot.som(b, p, (f + 1) / 2, s / tuile, [c[0] * v, c[1] * v, c[2] * v], s / L, (f * dm + D) / (2 * D));
  });
  [-1, 1].forEach(function (k) {
    var off = [0, 1.2, 2.6, 6, 11]; if (k < 0) off = off.slice().reverse();
    bande(sol, off, function (lot, b, s, e) {
      var d = k * (dm + e), p = self.poser(s, d); if (e === 0) p = P.point(s, d - k * 0.05, 0); else if (e === 11) p.y = self.hauteur(p.x, p.z) - 0.12; if (e && P.bretelle(s, k, 8)) { var pr = self.pretRacc(p.x, p.z); if (pr < 8) p.y = Math.min(p.y, self.yRacc - 0.1 + borner((pr - 4.5) / 3.5, 0, 1) * 0.3); }
      var v = 0.84 + br.fbm(p.x / 26 + 90, p.z / 26 + 90, 3, 0) * 0.34, c = jour || self.couleurFace(0, 1, 0), g = e === 0 ? 1 : e === 1.2 ? 0.85 : e === 2.6 ? 0.25 : 0; return lot.som(b, p, p.x / 9, p.z / 9, [0, 1, 2].map(function (q) { return c[q] * v * (1 + (bordure[q] - 1) * g); }), s / L, (d + D) / (2 * D));
    }, true);
  });
  sol.finir(this.scene, 0).concat(route.finir(this.scene, 1)).forEach(this.lointain, this);
  // Ligne de départ en damier
  var dam = new Lot(this.L.objets.mat), uv = TEX.uvPlanche(512, 192, 512, 64), c0 = th.nuit ? [1.1, 0.9, 0.7] : [1, 1, 1];
  dam.quad(0, P.point(0, -dm + 0.4, 0.05), P.point(0, dm - 0.4, 0.05), P.point(2.2, dm - 0.4, 0.05), P.point(2.2, -dm + 0.4, 0.05), uv, c0); dam.finir(this.scene, 3);
};

Monde.prototype.solGeneral = function () {
  var G = this.grille, H = G.H, nx = G.nx, nz = G.nz, i, j, self = this, th = this.th, br = TEX.Bruit(this.piste.def.graine + 77), roc = TEX.hex(th.roche[1]), solM = TEX.hex(th.sol.tons[0]);
  var B = 4, mat = this.garder(new THREE.MeshBasicMaterial({ map: this.tex.sol, vertexColors: true })), abrupt = th.paroi ? new Lot(this.L.roche.mat) : null;
  function raide(k, a, b, c) { return abrupt && Math.max(Math.abs(H[a] - H[b]), Math.abs(H[a] - H[c]), Math.abs(H[b] - H[c])) > (G.R[a] + G.R[b] + G.R[c] ? 5 : 8) && Math.min(G.D[a], G.D[b], G.D[c]) > (G.R[a] + G.R[b] + G.R[c] ? 0 : 14); }
  for (var bj = 0; bj < B; bj++) for (var bi = 0; bi < B; bi++) {
    var i0 = Math.floor(bi * (nx - 1) / B), i1 = Math.floor((bi + 1) * (nx - 1) / B), j0 = Math.floor(bj * (nz - 1) / B), j1 = Math.floor((bj + 1) * (nz - 1) / B), w = i1 - i0 + 1, p = [], u = [], c = [], ix = [];
    for (j = j0; j <= j1; j++) for (i = i0; i <= i1; i++) {
      var k = j * nx + i, x = G.x0 + i * G.pas, z = G.z0 + j * G.pas, hx = H[k + (i < nx - 1 ? 1 : 0)] - H[k - (i ? 1 : 0)], hz = H[k + (j < nz - 1 ? nx : 0)] - H[k - (j ? nx : 0)], n = Math.hypot(hx, 2 * G.pas, hz);
      var rv = G.R[k]; if (G.D[k] < 26 && rv < 0.01) { hx *= 0.2; hz *= 0.2; n = Math.hypot(hx, 2 * G.pas, hz); }
      var v = 0.84 + br.fbm(x / 26 + 90, z / 26 + 90, 3, 0) * 0.34, l = th.nuit ? [0.62, 0.5, 0.92] : this.couleurFace(-hx / n, 2 * G.pas / n, -hz / n), pente = borner((Math.hypot(hx, hz) / (2 * G.pas) - 0.55) * 1.8, 0, 1);
      p.push(x, H[k], z); u.push(x / 9, z / 9);
      var tc = th.teinteSol && th.teinteSol(x, z, H[k], v); for (var q = 0; q < 3; q++) c.push(tc ? tc[q] * v * 255 / Math.max(30, solM[q]) : l[q] * v * (1 + (roc[q] / Math.max(30, solM[q]) - 1) * pente * 0.85));
      if (i < i1 && j < j1) { var a = (j - j0) * w + i - i0; [[a, a + w, a + 1, k, k + nx, k + 1], [a + 1, a + w, a + w + 1, k + 1, k + nx, k + nx + 1]].forEach(function (t) { // les pentes raides passent en roche
        if (!raide(0, t[3], t[4], t[5]) || (th.teinteSol && !G.R[t[3]] && th.teinteSol(x, z, H[k], v))) { ix.push(t[0], t[1], t[2]); return; }
        var A = [0, 1, 2].map(function (q) { var n = t[3 + q]; return { x: G.x0 + (n % nx) * G.pas, y: H[n], z: G.z0 + Math.floor(n / nx) * G.pas }; }), ux = A[1].x - A[0].x, uy = A[1].y - A[0].y, uz = A[1].z - A[0].z, vx = A[2].x - A[0].x, vy = A[2].y - A[0].y, vz = A[2].z - A[0].z, X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, N = Math.hypot(X, Y, Z) || 1, cf = self.couleurFace(X / N, Math.abs(Y / N) * 0.6 + 0.4, Z / N).map(function (v) { return v * 1.2; }), bb = (bi >> 1) + (bj >> 1) * 2, o = abrupt.bloc(bb);
        A.forEach(function (p) { o.i.push(abrupt.som(bb, p, (p.x * 0.8 + p.z * 0.6) / 26, p.y / 19 + (p.x - p.z) / 300, cf)); });
      }); }
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeBoundingSphere();
    var m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; this.scene.add(m); this.lointain(m);
  }
  if (abrupt) abrupt.finir(this.scene, 0).forEach(this.lointain, this);
  if (this.tex.mer) {
    var gm = new THREE.PlaneGeometry(3200, 3200, 1, 1); gm.rotateX(-Math.PI / 2); var uvm = gm.attributes.uv; for (i = 0; i < 4; i++) uvm.setXY(i, uvm.getX(i) * 110, uvm.getY(i) * 110);
    this.mer = new THREE.Mesh(gm, this.garder(new THREE.MeshBasicMaterial({ map: this.tex.mer, color: (th.mer && th.mer.teinte) || '#ffffff' }))); this.mer.position.y = 0; this.scene.add(this.mer);
  }
};

Monde.prototype.finition = function () {
  var self = this;
  for (var k in this.L) { if (k === 'vol') continue; var mk = this.L[k].finir(this.scene, k === 'lueur' ? 6 : k === 'decal' ? 3 : 1); if (k !== 'grand') mk.forEach(this.lointain, this); }
  (this.petits || []).forEach(function (o) { self.loins.push([o, o.position, 20]); });
  // Bonus : éclat de bande dessinée suspendu, à hauteur de roue levée
  var th = this.th, se = new THREE.Shape(), k2, bdM = this.garder(TEX.matcap('bd', th));
  for (k2 = 0; k2 < 24; k2++) { var ae = k2 * Math.PI / 12, re = k2 % 2 ? 0.56 : 0.86; se[k2 ? 'lineTo' : 'moveTo'](Math.cos(ae) * re, Math.sin(ae) * re); }
  var at = new MOTO.Atelier(); at.ajout(new THREE.ExtrudeGeometry(se, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 1 }).translate(0, 0, -0.1), [1, 0.81, 0.18]); at = at.fin(); var geoA = this.garder(MOTO.fondre(at, { m: 0.03, e: 0.055, me: 0.03 })); at.dispose();
  var cq = TEX.toile(128, 128), gq = cq.getContext('2d'); gq.font = '400 112px ' + TEX.TITRE; gq.textAlign = 'center'; gq.textBaseline = 'middle'; gq.lineJoin = 'round'; gq.strokeStyle = TEX.ENCRE; gq.lineWidth = 20; gq.strokeText('?', 64, 72); gq.fillStyle = '#ff4f9a'; gq.fillText('?', 64, 72);
  var matQ = this.garder(new THREE.MeshBasicMaterial({ map: this.garder(TEX.texture(cq)), transparent: true, alphaTest: 0.3 })), geoQ = this.garder(MOTO.assembler([new THREE.PlaneGeometry(1, 1).translate(0, 0, 0.22), new THREE.PlaneGeometry(1, 1).rotateY(Math.PI).translate(0, 0, -0.22)]));
  this.creerBonus = function (b) {
    var g = new THREE.Group(), p = self.piste.point(b.s, b.d, 0), a = new THREE.Group();
    a.add(new THREE.Mesh(geoA, matV), new THREE.Mesh(geoQ, matQ)); a.position.y = 2.6; g.add(a); g.position.set(p.x, p.y, p.z); g.rotation.y = -self.piste.cap(b.s) - Math.PI / 2; g.userData = { a: a }; self.scene.add(g); return g;
  };
  // Flaque d'huile
  var c = TEX.toile(128, 128), x = c.getContext('2d'), r = hasard(4), i; x.fillStyle = '#2a1233';
  for (i = 0; i < 16; i++) { x.beginPath(); x.ellipse(64 + (r() - 0.5) * 56, 64 + (r() - 0.5) * 56, 12 + r() * 18, 10 + r() * 16, r() * 3, 0, 7); x.fill(); }
  x.globalCompositeOperation = 'source-atop'; var gr = x.createLinearGradient(20, 20, 108, 108); gr.addColorStop(0.2, 'rgba(90,60,160,0.0)'); gr.addColorStop(0.4, 'rgba(110,70,190,0.55)'); gr.addColorStop(0.52, 'rgba(60,170,170,0.5)'); gr.addColorStop(0.64, 'rgba(200,160,70,0.45)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  var matF = this.garder(new THREE.MeshBasicMaterial({ map: this.garder(TEX.texture(c)), transparent: true, depthWrite: false })), geoF = this.garder(new THREE.PlaneGeometry(2.7, 3)); geoF.rotateX(-Math.PI / 2);
  var geoP = null; this.creerFlaque = function () { if (!geoP) { geoP = OBSTACLES.banane(); self.garder(geoP.corps); } var g = new THREE.Group(), m = new THREE.Mesh(geoF, matF), b = new THREE.Group(); m.renderOrder = 4; b.add(new THREE.Mesh(geoP.corps, matV)); g.add(m, b); self.scene.add(g); return g; };
  // Obstacles et rampes, dans les couleurs du circuit
  var matV = this.garder(new THREE.MeshMatcapMaterial({ matcap: bdM, vertexColors: true })), modeles = OBSTACLES.liste(this.piste.def.theme).map(function (f, k) { var f = OBSTACLES.forme(self.piste.def.theme, k); self.garder(f.corps); return f; }), rp = OBSTACLES.rampe(th), matR = this.garder(new THREE.MeshBasicMaterial({ map: this.garder(OBSTACLES.chevrons(th)), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  this.garder(rp.corps); this.garder(rp.dessus);
  function orienter(g, s, d) { var p = self.piste.point(s, d, 0); g.position.set(p.x, p.y, p.z); g.rotation.order = 'YXZ'; g.rotation.set(Math.atan(self.piste.val(self.piste.pente, s)), -self.piste.cap(s) - Math.PI / 2, -self.piste.val(self.piste.devers, s)); self.scene.add(g); return g; }
  this.creerObstacle = function (o) { var g = new THREE.Group(), a = new THREE.Group(), f = modeles[o.k], n = new THREE.Mesh(geoO, matO); a.add(new THREE.Mesh(f.corps, matV)); n.position.y = 0.05; n.scale.set(1.1, 1, 0.55); n.renderOrder = 4; g.add(a, n); g.userData = { a: a, n: n }; return orienter(g, o.s, o.d); };
  var rpD = null, matD = null;
  this.creerRampe = function (r) { var g = new THREE.Group(); if (r.delta) { if (!rpD) { rpD = OBSTACLES.rampe(th, true); [rpD.corps, rpD.dessus].forEach(function (q) { self.garder(q); }); matD = self.garder(new THREE.MeshBasicMaterial({ map: self.garder(OBSTACLES.chevrons(th, true)), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); } g.add(new THREE.Mesh(rpD.corps, matV), new THREE.Mesh(rpD.dessus, matD)); return orienter(g, r.s, r.d); } g.add(new THREE.Mesh(rp.corps, matV), new THREE.Mesh(rp.dessus, matR)); return orienter(g, r.s, r.d); };
  this.matV = matV; this.matN = this.garder(new THREE.MeshBasicMaterial({ color: '#2a1233', side: THREE.BackSide }));
  // Missiles et delta-planes
  var geoM = OBSTACLES.missile(), matT = this.garder(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.garder(geoM.corps);
  this.creerMissile = function () { var g = new THREE.Group(), f = new THREE.Group(); f.add(new THREE.Mesh(geoM.corps, matV)); f.scale.setScalar(1.25); g.add(f); g.rotation.order = 'YXZ'; g.userData = { f: f }; g.visible = false; self.scene.add(g); return g; };
  this.creerVoile = function (p) { var v = OBSTACLES.voile(p.couleur, '#fff6dc'), g = new THREE.Group(); self.garder(v.toile); self.garder(v.mat); g.add(new THREE.Mesh(v.toile, matT), new THREE.Mesh(v.mat, matV)); g.visible = false; return g; };
  this.creerAiles = function (p) { var v = OBSTACLES.ailes(p.couleur, p.poil), g = new THREE.Group(); [1, -1].forEach(function (s) { var z = new THREE.Group(); z.add(new THREE.Mesh(v, matT)); z.scale.x = s; g.add(z); }); self.garder(v); g.visible = false; return g; };
  // Ombre douce sous les motos
  var matO = this.garder(new THREE.MeshBasicMaterial({ map: this.tex.halo, color: '#000000', transparent: true, opacity: 0.62, depthWrite: false })), geoO = this.garder(new THREE.PlaneGeometry(1.5, 2.9)); geoO.rotateX(-Math.PI / 2);
  this.creerOmbre = function () { var m = new THREE.Mesh(geoO, matO); m.renderOrder = 4; self.scene.add(m); return m; };
  if (th.nuit || th.phares) { // faisceau des phares au sol
    var matP = this.garder(new THREE.MeshBasicMaterial({ map: this.tex.halo, color: '#fff0cf', transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending })), geoL = this.garder(new THREE.PlaneGeometry(5.4, 15)); geoL.rotateX(-Math.PI / 2);
    this.creerPhare = function () { var m = new THREE.Mesh(geoL, matP); m.renderOrder = 5; self.scene.add(m); return m; };
  }
  this.scene.updateMatrixWorld(true);
};

// En écran partagé, le petit décor lointain n'est pas dessiné : invisible à cette taille, et la TV respire
Monde.prototype.voir = function (c, n) {
  var limite = PORTEE[n], F = this.scene.fog, B = this.th.brume; F.far = Math.min(B.loin, limite); F.near = Math.min(B.pres, limite * 0.32);
  for (var i = 0; i < this.loins.length; i++) { var q = this.loins[i], x = q[1].x - c.x, z = q[1].z - c.z; q[0].visible = Math.sqrt(x * x + z * z) - q[2] < limite; }
};

Monde.prototype.maj = function (dt) {
  this.t += dt; ANIM.uT.value = this.t; ANIM.uP.value = SON.pouls();
  if (this.mer) this.tex.mer.offset.set(this.t * 0.012, this.t * 0.006);
  if (this.rotors) for (var i = 0; i < this.rotors.length; i++) { var q = this.rotors[i]; q.o.rotation.z = this.t * q.v; q.o.updateMatrix(); }
};
