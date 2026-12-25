// Mode bataille : un anneau court et large, trois ballons par moto, on crève ceux des autres. Trois manches.
// Règles testables avec node ; l'affichage (ballons, murs qui avancent, fantômes) est en fin de fichier.
var BATAILLE = {
  ballons: 3, max: 5, manches: 3, duree: 120, points: [3, 2, 1, 0],
  grace: 3,                                   // secondes intouchable après un ballon perdu
  retrecit: 60, fermeture: 22, etroit: 0.5,   // la dernière minute, la piste se referme en 22 s jusqu'à la moitié de sa largeur
  choc: 5, elan: 3, retour: 3.5,                                    // écart de vitesse (m/s) à partir duquel un choc par l'arrière crève un ballon, et le même en plein turbo ; retour : un bonus revient après 3,5 s
  portee: 190, flaque: 20, pause: 6,
  poids: { missile: 42, huile: 26, turbo: 18, bouclier: 8, gomme: 6 }
};
(function () {
  var C = Course.prototype;
  C.ecart = function (a, b) { var L = this.piste.L; return ((b.dist - a.dist) % L + L * 1.5) % L - L / 2; }; // mètres de a à b par le chemin le plus court
  C.preparerBataille = function () {
    var P = this.piste, L = P.L, D = P.demi, self = this; this.bataille = { manche: 0, t: 0, etat: 'jeu', reste: 0, annonce: false, sortis: 0 }; this.tours = 1e9; this.pouce = 0; this.boss.etat = 'fini'; this.obstacles = []; this.rampes = []; this.mares = []; this.bonus = [];
    [0.14, 0.39, 0.64, 0.89].forEach(function (f, g) { [-0.62, 0, 0.62].forEach(function (d, k) { if (g % 2 && k === 1) return; self.bonus.push({ s: L * f, d: (g % 2 ? d * 0.62 : d) * D, actif: true, t: 0, groupe: g }); }); });
    this.bandes = [{ s: L * 0.26, d: 0.32 * D, i: 0 }, { s: L * 0.76, d: -0.32 * D, i: 1 }];
    this.motos.forEach(function (m) { m.points = m.gagnees = m.creves = 0; }); this.nouvelleManche();
  };
  C.nouvelleManche = function () {
    var B = this.bataille, L = this.piste.L, n = this.motos.length, self = this; B.manche++; B.t = 0; B.etat = 'jeu'; B.annonce = false; B.sortis = 0; this.phase = 'attente'; this.flaques = []; this.missiles = []; this.bonus.forEach(function (b) { b.actif = true; b.t = 0; });
    this.motos.forEach(function (m, i) { // réparties tout autour de l'anneau : chacun a une cible devant et un poursuivant derrière
      var o = self.creerMoto(m.pilote, i, n); ['pilote', 'humain', 'num', 'points', 'gagnees', 'creves', 'pouv', 'absent', 'cmd', 'ia'].forEach(function (k) { delete o[k]; }); Object.assign(m, o, { dist: L * ((i + (B.manche - 1)) % n) / n + 4, d: 0, ballons: BATAILLE.ballons, spectre: false, protegeT: 0, rangSortie: 0, bouclier: false, treve: 6 });
    }); this.classer();
  };
  C.largeurArene = function () { // moitié de largeur praticable
    var B = this.bataille, A = BATAILLE, u = borner((B.t - A.duree + A.retrecit) / A.fermeture, 0, 1); return this.piste.demi * (1 - (1 - A.etroit) * u * u * (3 - 2 * u));
  };
  // m perd un ballon par la faute de qui. Renvoie vrai si un ballon éclate
  C.crever = function (m, qui, cause) {
    var B = this.bataille; if (!B || B.etat !== 'jeu' || this.phase !== 'course' || m.spectre || m.ballons <= 0 || m.protegeT > 0) return false;
    if (m.bouclier) { m.bouclier = false; m.flashT = 0.4; m.protegeT = 1; this.evt('bouclierUse', m, cause); return false; }
    m.ballons--; m.protegeT = BATAILLE.grace; m.treve = 5; this.evt('ballon', m, { qui: qui && qui !== m ? qui : null, cause: cause });
    if (qui && qui !== m) { if (qui.spectre) { qui.spectre = false; qui.ballons = 1; qui.protegeT = BATAILLE.grace; qui.objet = null; qui.objetT = 0; this.evt('revit', qui, m); } else qui.creves++; }
    if (!m.ballons) { m.spectre = true; m.rangSortie = ++B.sortis; m.objet = null; m.objetT = 0; m.bouclier = false; m.powT = 0; m.deltaT = Math.min(m.deltaT, 0.6); this.evt('elimine', m, qui); }
    return true;
  };
  C.voler1 = function (m, c) { if (this.crever(c, m, 'croc')) m.ballons = Math.min(BATAILLE.max, m.ballons + 1); };
  C.classerBataille = function () {
    var B = this.bataille; this.ordre = this.motos.slice().sort(function (a, b) {
      if (B.etat === 'fini') return b.points - a.points || b.gagnees - a.gagnees || b.creves - a.creves || a.num - b.num;
      if (a.spectre !== b.spectre) return a.spectre ? 1 : -1; if (a.spectre) return b.rangSortie - a.rangSortie; return b.ballons - a.ballons || b.creves - a.creves || a.num - b.num;
    }); this.ordre.forEach(function (m, i) { m.place = i + 1; });
  };
  C.animerBataille = function (dt) {
    var B = this.bataille, A = BATAILLE; this.motos.forEach(function (m) { if (m.protegeT > 0) m.protegeT = Math.max(0, m.protegeT - dt); });
    if (B.etat === 'jeu') {
      B.t += dt; if (!B.annonce && B.t > A.duree - A.retrecit) { B.annonce = true; this.evt('retrecit', this.motos[0]); }
      var V = this.motos.filter(function (m) { return !m.spectre; }); if (V.length > 1 && B.t < A.duree) return;
      this.classerBataille(); var g = this.ordre[0]; this.ordre.forEach(function (m, i) { m.gain = A.points[i] || 0; m.points += m.gain; }); g.gagnees++; B.etat = 'pause'; B.reste = A.pause; this.flaques = []; this.missiles = []; this.evt('finManche', g, B.manche); return;
    }
    if (B.etat !== 'pause' || (B.reste -= dt) > 0) return;
    if (B.manche < A.manches) { this.nouvelleManche(); this.evt('nouvelleManche', null, B.manche); return; }
    B.etat = 'fini'; this.classerBataille(); this.phase = 'finie'; this.evt('fin', null);
  };
  C.tirerBataille = function (m) { if (m.spectre) return 'huile'; var P = this.bataille.t > BATAILLE.duree - BATAILLE.retrecit + BATAILLE.fermeture ? { missile: 60, huile: 25, turbo: 15 } : BATAILLE.poids, tot = 0, k, r; for (k in P) tot += P[k]; r = this.alea() * tot; for (k in P) if ((r -= P[k]) <= 0) return k; return 'missile'; };
  // Adversaires : ils ramassent, visent, posent derrière eux et foncent dans les motos plus lentes
  C.piloterBataille = function (m, dt) {
    var P = this.piste, L = P.L, ia = m.ia, c = m.cmd, v = Math.max(m.v, 4), G = this.grip, self = this, lim = this.largeurArene() - 1.4, S = m.dist, i, e, pro = null, pe = 1e9, der = 1e9; c.cabre = false;
    ia.voieT -= dt; if (ia.voieT <= 0) { ia.voie = (this.alea() - 0.5) * 1.5; ia.voieT = 2.5 + this.alea() * 3; } var cible = ia.voie * lim;
    this.motos.forEach(function (x) { if (x === m || x.spectre) return; e = self.ecart(m, x); if (e > 3 && e < pe) { pe = e; pro = x; } if (e < 0 && -e < der) der = -e; });
    if (pro && pe < 38 && !m.spectre && pro.v < m.v + 1) cible = pro.d; // percuter, ou profiter du sillage
    if (!m.objet) for (i = 0; i < this.bonus.length; i++) { var b = this.bonus[i]; e = ((b.s - S) % L + L) % L; if (b.actif && e < 80 && Math.abs(b.d) < lim && Math.abs(b.d - m.d) < 2 + e * 0.12) { cible = b.d; break; } }
    for (i = 0; i < this.flaques.length; i++) { var f = this.flaques[i]; e = ((f.dist - S) % L + L) % L; if (e < 34 && e > 1 && Math.abs(f.d - cible) < 1.9 && ia.talent > 0.925 - this.niveau * 0.02) cible = f.d + (f.d > 0 ? -2.6 : 2.6); }
    cible = borner(cible, -lim, lim); var phiV = borner((cible - m.d) * 0.05, -0.24, 0.24), lacet = P.val(P.courbure, S + v * 0.08) * v / Math.max(0.5, 1 - P.val(P.courbure, S) * m.d) + (phiV - m.phi) * 3.2; c.dir = borner(lacet / Math.min(REGLES.virageMax, G / v), -1, 1);
    var va = 90; for (i = 0; i < 60; i += 8) { var k = Math.abs(P.val(P.courbure, S + i)), r = Math.max(8, 1 / Math.max(k, 5e-4) - (P.val(P.courbure, S + i) > 0 ? m.d : -m.d)); va = Math.min(va, Math.sqrt(r * G * 0.72 * ia.talent * this.niveau + 26 * Math.max(0, i - 4))); } c.gaz = m.v < va ? 1 : 0; c.frein = m.v > va + 1.5 ? 1 : 0;
    if (m.objet) { ia.objT -= dt; if (ia.objT <= 0) { var o = m.objet; if (o === 'missile' ? pro && pe < 90 : o === 'huile' ? der < 45 : true) { this.utiliser(m); ia.objT = 1.2 + this.alea() * 2; } } } else ia.objT = 0.7 + this.alea() * 2.4 / this.niveau;
    if (m.pouv >= 1 && !m.spectre) { ia.powT = (ia.powT === undefined ? 3 + this.alea() * 9 : ia.powT) - dt; if (ia.powT <= 0) { this.pouvoir(m); ia.powT = undefined; } }
  };
})();
if (typeof module !== 'undefined') module.exports = { BATAILLE: BATAILLE };

// ---------- Affichage ----------
if (typeof Monde !== 'undefined') (function () {
  function C(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  // Trois ballons (cinq au plus) attachés derrière la selle ; chacun garde sa couleur
  var LIEU = [[0, 3.05, 1.05], [-0.62, 2.72, 1.2], [0.62, 2.72, 1.2], [-0.32, 3.5, 1.35], [0.32, 3.5, 1.35]];
  Monde.prototype.creerBallons = function (p) {
    var G = new THREE.Group(), self = this, T = [p.couleur, '#ff4f9a', '#ffcf2e', '#46e0e8', '#8f4fe0'];
    LIEU.forEach(function (q, i) {
      var A = new MOTO.Atelier(), c = C(T[i]); A.ajout(new THREE.SphereGeometry(0.34, 16, 12), c, { e: [1, 1.2, 1] }); A.ajout(new THREE.SphereGeometry(0.09, 8, 6), [1, 1, 1], { x: -0.13, y: 0.2, z: 0.22, e: [1, 1.5, 0.5] }); A.ajout(new THREE.ConeGeometry(0.07, 0.1, 8), c, { y: -0.43 }); A.barre([0, -0.45, 0], [-q[0] * 0.9, 0.95 - q[1], 0.6 - q[2]], 0.012, [1, 0.98, 0.94], 0.012, 4);
      var g = A.fin(), f = MOTO.fondre(g, { m: 0.02, arete: 0, e: 0.022, me: 0.05 }), m = new THREE.Mesh(self.garder(f), self.matV); g.dispose(); m.position.set(q[0], q[1], q[2]); m.userData.p = q; G.add(m);
    }); G.visible = false; return G;
  };
  // Mur de pneus rembourré : il borde l'anneau, puis avance vers le milieu la dernière minute
  Monde.prototype.creerMurs = function () {
    var P = this.piste, N = Math.round(P.L / 2.4), D = P.demi, p = [], n = [], c = [], v = [], ix = [], K = [C('#ff3f9f'), C('#fff6dc')], prof = [[-0.1, 0, -1, 0.2], [-0.13, 0.3, -0.96, 0.3], [-0.01, 0.56, -0.6, 0.8], [0.24, 0.66, 0, 1], [0.5, 0.56, 0.6, 0.8], [0.6, 0, 1, 0.2]], i, j;
    [-1, 1].forEach(function (s) { for (i = 0; i <= N; i++) { var S = P.L * i / N, a = P.cap(S), A = P.point(S, s * D, 0), B = P.point(S, s * D * 0.5, 0), l = D * 0.5, w = [(B.x - A.x) / l, (B.y - A.y) / l, (B.z - A.z) / l], b = p.length / 3;
      [i, i + 1].forEach(function (q) { var k = K[Math.floor(q / 2) % 2]; prof.forEach(function (z) { var x = z[0] * s; p.push(A.x - Math.sin(a) * x, A.y + z[1], A.z + Math.cos(a) * x); n.push(-Math.sin(a) * z[2] * s, z[3], Math.cos(a) * z[2] * s); c.push(k[0], k[1], k[2]); v.push(w[0], w[1], w[2]); }); });
      if (i < N) for (j = 0; j < 5; j++) { var e = b + 6 + j, f = b + 12 + j; if (s > 0) ix.push(e, f + 1, e + 1, e, f, f + 1); else ix.push(e, e + 1, f + 1, e, f + 1, f); } } });
    var g = this.garder(new THREE.BufferGeometry()); [['position', p], ['normal', n], ['color', c], ['vers', v]].forEach(function (q) { g.setAttribute(q[0], new THREE.Float32BufferAttribute(q[1], 3)); }); g.setIndex(ix); g.computeBoundingSphere(); g.boundingSphere.radius += 2;
    var u = { value: 0 }, m = this.garder(new THREE.MeshMatcapMaterial({ matcap: this.matV.matcap, vertexColors: true, side: THREE.DoubleSide })); m.onBeforeCompile = function (s) { ambiance(s); s.uniforms.uR = u; s.vertexShader = 'attribute vec3 vers; uniform float uR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += vers * uR;'); }; m.customProgramCacheKey = function () { return 'murs'; };
    var M = new THREE.Mesh(g, m); M.userData.u = u; this.scene.add(M); return M;
  };
})();
