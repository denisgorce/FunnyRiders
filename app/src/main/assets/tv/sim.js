// Règles du jeu : physique, sorties de piste, cabrage, bonus, adversaires (aucune dépendance, testable avec node)
var REGLES = {
  vmax: 61,            // m/s, soit 220 km/h
  accel: 13.5, frein: 19,
  roueLibre: 2.0,      // décélération quand on lâche l'accélérateur
  trainee: 0.04,
  grip: 15.5,          // accélération latérale maximale
  virageMax: 1.9,      // rotation maximale à basse vitesse (rad/s)
  marge: 1.3,          // tolérance au-delà du bord de la chaussée (m)
  cabreAngle: 0.52, cabreMax: 2.8, cabreRepos: 0.7, cabreVmin: 7,
  resetDuree: 1.3, fantome: 2.2,
  bonusRetour: 5,
  bonusDuree: 30,      // un bonus attrapé, bouclier compris, doit servir dans les 30 s
  gravite: 15, volMax: 8.6, volMin: 4.6, // envol sur les rampes
  bordMini: 15,        // vitesse gardée le long du bord, au niveau très facile
  obstaclePerte: 0.4, obstaclePerteFacile: 0.66, obstacleRetour: 8
};
var RAMPE = { l: 7.5, h: 1.5, w: 1.9 };
function hauteurRampe(u) { u = u < 0 ? 0 : u > RAMPE.l ? RAMPE.l : u; return RAMPE.h * Math.pow(u / RAMPE.l, 1.5); }
var FIGURES = { salto: 'Salto arrière', vrilleD: 'Vrille à droite', vrilleG: 'Vrille à gauche' };
var AIDES = {
  tresfacile: { suivi: 0.84, redresse: 2.1, freinAuto: 0.94, bords: true }, // impossible de sortir de la route
  forte: { suivi: 0.72, redresse: 1.7, freinAuto: 0.92 },
  normale: { suivi: 0.42, redresse: 0.9, freinAuto: 0 },
  aucune: { suivi: 0.12, redresse: 0.25, freinAuto: 0 }
};
// Poids de tirage selon la place : [premier, dernier]
var BONUS = {
  turbo: { nom: 'Turbo', poids: [34, 30] },
  bouclier: { nom: 'Bouclier', poids: [30, 16] },
  huile: { nom: "Tache d'huile", poids: [22, 9] },
  frein: { nom: 'Ralentisseur', poids: [0, 15] },      // motos de devant
  boue: { nom: 'Boue', poids: [0, 14] },               // motos de devant
  gomme: { nom: 'Chewing-gum', poids: [16, 12] },      // tous les autres, au ralenti
  fumee: { nom: 'Fumée', poids: [15, 12] },            // tous les autres, vue cachée
  echange: { nom: 'Échange', poids: [0, 3] }
};
var POINTS = [10, 8, 6, 5, 4, 3, 2];

function borner(v, a, b) { return v < a ? a : v > b ? b : v; }

function Course(piste, pilotes, opt) {
  this.piste = piste;
  this.tours = opt.tours;
  this.aide = AIDES[opt.aide] || AIDES.normale;
  this.niveau = opt.niveau || 1;
  this.alea = opt.alea || Math.random;
  this.t = 0;
  this.depart = 0;          // temps écoulé depuis le feu vert
  this.phase = 'attente';   // attente | course | finie
  this.evts = [];
  this.flaques = [];
  this.finHumain = 0;
  var self = this;
  this.motos = pilotes.map(function (p, i) { return self.creerMoto(p, i, pilotes.length); });
  this.placerBonus();
  this.placerRampes();
  this.placerObstacles();
  this.classer();
}

Course.prototype.creerMoto = function (p, i) {
  var rang = Math.floor(i / 2);
  return {
    pilote: p, humain: !!p.humain, num: i,
    dist: -7 - rang * 7 - (i % 2) * 2.5, d: (i % 2 ? 1 : -1) * this.piste.demi * 0.42,
    phi: 0, v: 0, dir: 0, lean: 0, cabre: 0, cabreT: 0, cabreRepos: 0, dejaCabre: false,
    objet: null, objetT: 0, turboT: 0, bouclier: false, bouclierT: 0, avantP: i + 1, depT: 0, huileT: 0, freinT: 0, boueT: 0, gommeT: 0, fumeeT: 0, resetT: 0,
    z: 0, vz: 0, vol: false, volT: 0, volD: 1, rampe: null, assiette: 0, figure: null, figT: 0, figD: 1, figures: 0, obsT: 0, bordE: -9, bordC: 0, bordT: 0, bordS: 0, fantomeT: 0, flashT: 0,
    cmd: { dir: 0, gaz: 0, frein: 0, cabre: false },
    fini: false, temps: 0, tour: 0, tourT0: 0, meilleur: 0, place: i + 1, sorties: 0, accel: 0, phase: Math.random() * 9,
    ia: p.humain ? null : { talent: 0.9 + 0.08 * this.alea(), voie: 0, voieT: 0, objT: 0, cabreIci: -1 }
  };
};

Course.prototype.placerBonus = function () {
  var P = this.piste, L = P.L, cibles = Math.round(L / 330), s, i;
  this.bonus = [];
  for (i = 0; i < cibles; i++) {
    var debut = 120 + (L - 160) * i / cibles, meilleur = debut, note = 1e9;
    for (s = debut - 70; s <= debut + 70; s += 5) {
      var k = 0;
      for (var u = -45; u <= 35; u += 8) k = Math.max(k, Math.abs(P.val(P.courbure, s + u)));
      if (k < note) { note = k; meilleur = s; }
    }
    [-0.58, 0, 0.58].forEach(function (f) {
      this.bonus.push({ s: ((meilleur % L) + L) % L, d: f * P.demi, actif: true, t: 0, groupe: i });
    }, this);
  }
};

// Rampes : une par quart de circuit, là où la route reste droite assez longtemps pour atterrir
Course.prototype.placerRampes = function () {
  var P = this.piste, L = P.L, n = 4, i, s, u; this.rampes = [];
  for (i = 0; i < n; i++) {
    var a = 170 + (L - 330) * i / n, b = 170 + (L - 330) * (i + 1) / n - 60, mieux = -1, note = 0.02;
    for (s = a; s <= b; s += 4) {
      var k = 0; for (u = -18; u <= 84; u += 6) k = Math.max(k, Math.abs(P.val(P.courbure, s + u)) * (u < 0 || u > 60 ? 0.6 : 1));
      if (this.bonus.some(function (x) { return x.s > s - 34 && x.s < s + 92; })) continue;
      if (k < note) { note = k; mieux = s; }
    }
    if (mieux > 0) this.rampes.push({ s: mieux, d: [-0.42, 0.42, 0][i % 3] * P.demi, i: i });
  }
};
// Obstacles : nouveaux emplacements à chaque course, jamais dans un virage serré, toujours avec un passage libre
Course.prototype.placerObstacles = function () {
  var P = this.piste, L = P.L, n = Math.round(L / 175), i, e, self = this; this.obstacles = [];
  function pose(s, d) { self.obstacles.push({ s: ((s % L) + L) % L, d: d, k: self.obstacles.length % 2, r: 0.62, actif: true, t: 0, vol: null }); }
  this.rampes.forEach(function (r) { pose(r.s + RAMPE.l + 3.4, r.d - 0.85); pose(r.s + RAMPE.l + 3.4, r.d + 0.85); }); // à sauter
  for (i = 0; i < n; i++) for (e = 0; e < 14; e++) {
    var s = 150 + (L - 200) * (i + this.alea()) / n, k = 0, u; for (u = -34; u <= 14; u += 6) k = Math.max(k, Math.abs(P.val(P.courbure, s + u)));
    if (k > 0.017 || this.bonus.some(function (x) { return x.s > s - 20 && x.s < s + 44; }) || this.rampes.some(function (r) { return s > r.s - 46 && s < r.s + 96; }) || this.obstacles.some(function (o) { return Math.abs(o.s - s) < 58; })) continue;
    var q = this.alea(), c = this.alea() < 0.5 ? -1 : 1, D = P.demi;
    if (q < 0.45) pose(s, (this.alea() - 0.5) * 1.2 * D); else if (q < 0.75) { pose(s, c * 0.5 * D); pose(s + 19, -c * 0.45 * D); } else { pose(s, c * 0.66 * D); pose(s, c * 0.14 * D); }
    break;
  }
};

Course.prototype.evt = function (type, moto, plus) {
  this.evts.push({ type: type, moto: moto, plus: plus });
};

Course.prototype.lancer = function () { this.phase = 'course'; };

Course.prototype.classer = function () {
  var ordre = this.motos.slice().sort(function (a, b) {
    if (a.fini && b.fini) return a.temps - b.temps;
    if (a.fini !== b.fini) return a.fini ? -1 : 1;
    return b.dist - a.dist;
  });
  ordre.forEach(function (m, i) { m.place = i + 1; });
  this.ordre = ordre;
};

Course.prototype.tirerObjet = function (m) {
  var n = this.motos.length, f = n > 1 ? (m.place - 1) / (n - 1) : 0, tot = 0, cles = Object.keys(BONUS), i;
  var poids = cles.map(function (k) {
    var p = BONUS[k].poids, w = m.place === 1 ? p[0] : p[0] + (p[1] - p[0]) * Math.max(0.35, f);
    if (m.place > 1 && k === 'echange') w = 3;
    tot += w; return w;
  });
  var r = this.alea() * tot;
  for (i = 0; i < cles.length; i++) { r -= poids[i]; if (r <= 0) return cles[i]; }
  return 'turbo';
};

Course.prototype.utiliser = function (m) {
  var o = m.objet, self = this;
  if (!o || m.fini || m.resetT > 0 || this.phase !== 'course') return false;
  if (o === 'echange') {
    var chef = this.ordre.filter(function (x) { return !x.fini; })[0];
    if (!chef || chef === m || chef.resetT > 0) { this.evt('refus', m); return false; }
    ['dist', 'd', 'phi', 'v'].forEach(function (k) { var t = m[k]; m[k] = chef[k]; chef[k] = t; });
    [m, chef].forEach(function (x) { x.z = x.vz = 0; x.vol = false; x.rampe = x.figure = null; });
    m.flashT = chef.flashT = 0.7;
    m.fantomeT = chef.fantomeT = 1.5;
    m.tour = Math.max(0, Math.floor(m.dist / this.piste.L)); chef.tour = Math.max(0, Math.floor(chef.dist / this.piste.L));
    m.tourT0 = chef.tourT0 = -1; // tour mixte : pas de record
    this.evt('echange', m, chef); this.evt('echangeSubi', chef, m);
    this.classer();
  } else if (o === 'turbo') {
    m.turboT = 2.4; this.evt('turbo', m);
  } else if (o === 'huile') {
    this.flaques.push({ dist: m.dist - 5, d: m.d, t: 30, de: m });
    this.evt('huile', m);
  } else {
    var touches = 0, tous = o === 'gomme' || o === 'fumee';
    this.motos.forEach(function (x) {
      if (x === m || x.fini || (!tous && x.place >= m.place)) return;
      touches++;
      if (o === 'gomme') { x.gommeT = 3.5; self.evt('gommeSubi', x, m); }
      else if (o === 'fumee') { x.fumeeT = 5; self.evt('fumeeSubie', x, m); }
      else if (o === 'frein') { x.freinT = 3; self.evt('freinSubi', x, m); }
      else { x.boueT = 4; self.evt('boueSubie', x, m); }
    });
    if (!touches) { this.evt('refus', m); return false; }
    this.evt(o, m);
  }
  m.objet = null; m.objetT = 0;
  return true;
};

Course.prototype.sortie = function (m) {
  if (m.bouclier) {
    m.bouclier = false; m.d = 0; m.phi = 0; m.v *= 0.75; m.flashT = 0.4; m.fantomeT = 1.2;
    this.evt('bouclierUse', m);
    return;
  }
  m.sorties++;
  m.resetT = REGLES.resetDuree; m.v = 0; m.turboT = 0; m.cabre = 0; m.huileT = 0; m.z = m.vz = 0; m.rampe = null;
  this.evt('sortie', m);
};

// Obstacle percuté : il s'envole, la moto perd de la vitesse
Course.prototype.heurter = function (m, o) {
  var c = m.d >= o.d ? 1 : -1, doux = this.aide.bords && m.humain; o.actif = false; o.t = REGLES.obstacleRetour; o.vol = { t: 0, v: m.v * 0.9 + 6, h: 6 + m.v * 0.09, c: -c * 3.2 }; m.obsT = 0.8;
  if (m.bouclier) { m.bouclier = false; m.flashT = 0.4; m.fantomeT = 1; this.evt('bouclierUse', m, 'obstacle'); return; }
  if (m.turboT > 0) m.v *= 0.86; else { m.v *= doux ? REGLES.obstaclePerteFacile : REGLES.obstaclePerte; m.phi += c * 0.05; }
  this.evt('obstacle', m, o);
};

Course.prototype.decoller = function (m, vz) {
  m.rampe = null; m.vol = true; m.vz = vz; m.volT = 0; m.volD = (vz + Math.sqrt(vz * vz + 2 * REGLES.gravite * m.z)) / REGLES.gravite; this.evt('saut', m);
};
Course.prototype.figurer = function (m) { // téléphone droit : salto ; penché : vrille de ce côté
  var d = m.ia ? (this.alea() - 0.5) * 2 : m.cmd.dir; m.figure = d > 0.3 ? 'vrilleD' : d < -0.3 ? 'vrilleG' : 'salto'; m.figT = 0; m.figD = Math.max(0.42, (m.volD - m.volT) * 0.86); m.veutFig = false; this.evt('acrobatie', m, m.figure);
};
// Saut : la moto suit la route en l'air, la gravité fait le reste
Course.prototype.voler = function (m, dt) {
  m.volT += dt; m.vz -= REGLES.gravite * dt; m.z += m.vz * dt;
  if (!m.figure && m.volT < 0.35 && m.cmd.cabre && m.volD > 0.55) this.figurer(m);
  if (m.figure) m.figT += dt;
  if (m.z > 0) return;
  m.z = m.vz = 0; m.vol = false; m.cabre = 0; m.dejaCabre = false; m.cabreT = 0; m.cabreRepos = 0.4;
  if (m.figure) { m.figures++; m.turboT = Math.max(m.turboT, 1.1); this.evt('figure', m, m.figure); m.figure = null; } else this.evt('atterrir', m);
};

Course.prototype.piloterIA = function (m, dt) {
  var P = this.piste, ia = m.ia, c = m.cmd, v = Math.max(m.v, 4), G = REGLES.grip, i;
  // Place visée : trajectoire intérieure + évitement
  var kAv = P.val(P.courbure, m.dist + v * 0.9);
  ia.voieT -= dt;
  if (ia.voieT <= 0) { ia.voie = (this.alea() - 0.5) * P.demi * 1.0; ia.voieT = 2 + this.alea() * 3; }
  var cible = borner(ia.voie * 0.5 + kAv * 160, -P.demi * 0.62, P.demi * 0.62);
  for (i = 0; i < this.motos.length; i++) {
    var o = this.motos[i], e = o.dist - m.dist;
    if (o !== m && e > 0 && e < 14 && Math.abs(o.d - cible) < 1.5 && o.v < m.v + 2) cible = o.d + (o.d > 0 ? -2.2 : 2.2);
  }
  for (i = 0; i < this.flaques.length; i++) {
    var f = this.flaques[i], ef = f.dist - m.dist;
    if (ef > 0 && ef < 30 && Math.abs(f.d - cible) < 1.6 && ia.talent > 0.94) cible = f.d + (f.d > 0 ? -2.4 : 2.4);
  }
  for (i = 0; i < this.obstacles.length; i++) {
    var ob = this.obstacles[i], eo = ((ob.s - m.dist) % P.L + P.L) % P.L;
    if (ob.actif && eo < v * 1.5 + 8 && Math.abs(ob.d - cible) < 1.9 && !m.vol && !m.rampe && ia.talent > 0.915) { cible = ob.d + (ob.d > m.d ? -2.3 : 2.3); if (Math.abs(cible) > P.demi - 0.7) cible = ob.d - (cible - ob.d); }
  }
  // Bonus en vue : se placer et cabrer
  c.cabre = false;
  for (i = 0; i < this.rampes.length; i++) {
    var ra = this.rampes[i], er = ((ra.s - m.dist) % P.L + P.L) % P.L;
    if (er < 95 && er > 0.5) { if (ia.rampeIci !== ra.i) { ia.rampeIci = ra.i; ia.saute = this.alea() < 0.5; ia.figure = this.alea() < 0.6; } if (ia.saute) cible = ra.d; else if (Math.abs(cible - ra.d) < RAMPE.w + 0.8) cible = ra.d + (ra.d > 0 ? -1 : 1) * (RAMPE.w + 1); }
  }
  if (m.rampe && ia.figure) c.cabre = true;
  if (!m.objet && !m.bouclier) for (i = 0; i < this.bonus.length; i++) {
    var b = this.bonus[i];
    if (!b.actif) continue;
    var eb = (b.s - (m.dist % P.L) + 2 * P.L) % P.L;
    if (eb < 90 && Math.abs(b.d - m.d) < 3.5 && Math.abs(kAv) < 0.012) {
      cible = b.d;
      if (ia.cabreIci !== b.groupe) { ia.cabreIci = b.groupe; ia.tente = this.alea() < 0.55; }
      if (ia.tente && eb < v * 0.75) c.cabre = true;
      break;
    }
  }
  var phiV = borner((cible - m.d) * 0.055, -0.2, 0.2);
  var lacet = P.val(P.courbure, m.dist + v * 0.08) * v + (phiV - m.phi) * 3.2;
  c.dir = borner(lacet / Math.min(REGLES.virageMax, G / v), -1, 1);
  // Vitesse : anticiper le freinage
  var autorise = 200;
  for (var a = 0; a < 110; a += 7) {
    var vc = P.vitesseMax(m.dist + a, G * 0.8 * ia.talent * ia.talent * this.niveau);
    autorise = Math.min(autorise, Math.sqrt(vc * vc + 2 * 13 * Math.max(0, a - 6)));
  }
  // Écart limité avec les joueurs pour garder du suspense
  var ref = 0, nb = 0;
  this.motos.forEach(function (x) { if (x.humain && !x.fini) { ref += x.dist; nb++; } });
  var elan = nb ? borner((ref / nb - m.dist) / 260, -0.13, 0.05) : 0;
  autorise = Math.min(autorise, REGLES.vmax * (0.93 + elan) * ia.talent * this.niveau);
  if (m.boueT > 0) autorise *= 0.8; if (m.fumeeT > 0) autorise *= 0.8;
  if (m.fini) autorise = Math.min(autorise, 16);
  c.gaz = m.v < autorise ? 1 : 0;
  c.frein = m.v > autorise + 1.5 ? 1 : 0;
  if (m.objet && !m.fini) {
    ia.objT -= dt;
    if (ia.objT <= 0) {
      if (m.objet !== 'turbo' || Math.abs(kAv) < 0.006) { this.utiliser(m); ia.objT = 1.5; }
    }
  } else ia.objT = 1.5 + this.alea() * 3;
};

Course.prototype.avancer = function (dt) {
  var P = this.piste, R = REGLES, L = P.L, i, j, m, self = this;
  this.t += dt;
  if (this.phase === 'attente') return;
  this.depart += dt;
  for (i = 0; i < this.motos.length; i++) {
    m = this.motos[i];
    var c = m.cmd, avant = m.dist;
    if (m.ia || m.fini) {
      if (!m.ia) m.ia = { talent: 0.9, voie: 0, voieT: 0, objT: 0, cabreIci: -1 };
      this.piloterIA(m, dt);
    }
    ['turboT', 'huileT', 'freinT', 'boueT', 'gommeT', 'fumeeT', 'obsT', 'fantomeT', 'flashT', 'cabreRepos'].forEach(function (k) { if (m[k] > 0) m[k] = Math.max(0, m[k] - dt); });
    if (m.objet && !m.fini && (m.objetT -= dt) <= 0) { this.evt('expire', m, m.objet); m.objet = null; m.objetT = 0; }
    if (m.bouclier && !m.fini && (m.bouclierT -= dt) <= 0) { m.bouclier = false; m.bouclierT = 0; this.evt('expire', m, 'bouclier'); }
    if (m.resetT > 0) {
      m.resetT -= dt;
      if (m.resetT < R.resetDuree * 0.55) { m.d = 0; m.phi = 0; m.lean = 0; m.dir = 0; }
      if (m.resetT <= 0) { m.resetT = 0; m.fantomeT = R.fantome; this.evt('reprise', m); }
      m.v = 0; m.accel = 0;
      continue;
    }
    // Cabrage
    var veut = c.cabre && m.v > R.cabreVmin && m.cabreRepos <= 0 && !m.fini && !m.vol;
    if (veut && m.cabreT < R.cabreMax) {
      if (!m.dejaCabre) { m.dejaCabre = true; this.evt('cabre', m); }
      m.cabreT += dt;
      m.cabre += (R.cabreAngle - m.cabre) * Math.min(1, dt * 7);
    } else {
      if (m.dejaCabre) { m.dejaCabre = false; m.cabreRepos = R.cabreRepos; m.cabreT = 0; }
      if (m.cabre > 0) { m.cabre -= dt * 1.9; if (m.cabre <= 0) { m.cabre = 0; if (m.v > 5 && !m.vol && !m.rampe) this.evt('retombe', m); } }
    }
    // Vitesse
    var vmax = R.vmax, acc = R.accel;
    if (m.turboT > 0) { vmax *= 1.3; acc += 17; }
    if (m.freinT > 0) vmax *= 0.5; else if (m.gommeT > 0) vmax *= 0.56;
    var gaz = m.turboT > 0 && !c.frein ? 1 : c.gaz, v0 = m.v;
    if (!m.ia && this.aide.freinAuto && !m.fini) {
      var lim = 200;
      for (var a = 0; a < 70; a += 10) {
        var vc = P.vitesseMax(m.dist + a, R.grip * this.aide.freinAuto);
        lim = Math.min(lim, Math.sqrt(vc * vc + 2 * 15 * a));
      }
      if (m.v > lim) { gaz = 0; m.v -= 12 * dt; }
    }
    if (c.frein) m.v -= R.frein * dt;
    else if (gaz > 0 && m.v < vmax) m.v += acc * gaz * (1 - Math.pow(m.v / vmax, 2.2)) * dt;
    else m.v -= (R.roueLibre + R.trainee * m.v) * dt;
    if (m.v > vmax) m.v -= (m.v - vmax) * Math.min(1, 2.2 * dt);
    m.v -= P.val(P.pente, m.dist) * 4 * dt; if (m.vol) m.v = Math.max(m.v, v0 - 2 * dt);
    if (m.huileT > 0) m.v -= m.v * 0.22 * dt;
    if (m.v < 0.15 && gaz <= 0) m.v = 0;
    m.v = Math.max(0, m.v);
    m.accel += ((m.v - v0) / dt - m.accel) * Math.min(1, dt * 8);
    // Direction
    var consigne = c.dir;
    if (m.huileT > 0) consigne = consigne * 0.35 + Math.sin(m.huileT * 11 + m.phase) * 0.55 * Math.min(1, m.huileT);
    m.dir += (consigne - m.dir) * Math.min(1, dt * 7.5);
    var omega = m.v < 0.5 ? 0 : Math.min(R.virageMax * Math.min(1, m.v / 5), R.grip / Math.max(m.v, 1));
    var autorite = 1 - 0.5 * (m.cabre / R.cabreAngle);
    var k = P.val(P.courbure, m.dist), lacet = m.dir * omega * autorite;
    if (!m.ia) {
      var suivi = k * m.v * this.aide.suivi;
      lacet = borner(lacet + suivi, -omega * 1.12, omega * 1.12);
      m.phi -= m.phi * this.aide.redresse * dt;
    }
    var ds = m.v * Math.cos(m.phi) / Math.max(0.4, 1 - k * m.d);
    if (m.vol) { lacet = k * ds + m.dir * 0.16; m.phi -= m.phi * 1.6 * dt; }
    m.phi = borner(m.phi + (lacet - k * ds) * dt, -0.9, 0.9);
    m.d += m.v * Math.sin(m.phi) * dt;
    m.dist += ds * dt;
    // Rampes et sauts
    var pas = m.dist - avant, cibleA = 0;
    if (m.vol) { this.voler(m, dt); m.d = borner(m.d, -P.demi + 0.4, P.demi - 0.4); }
    else if (m.rampe) {
      var u = m.dist - m.rampeS, bord = Math.abs(m.d - m.rampe.d) > RAMPE.w + 0.25;
      if (u > RAMPE.l || bord) { m.z = hauteurRampe(u); this.decoller(m, bord ? 1.5 : borner(m.v * 0.215, R.volMin, R.volMax)); if (!bord && (c.cabre || m.cabre > 0.15) && !m.fini) this.figurer(m); }
      else { m.z = hauteurRampe(u); cibleA = Math.atan(RAMPE.h / RAMPE.l * 1.5 * Math.sqrt(u / RAMPE.l)); }
    } else for (j = 0; j < this.rampes.length; j++) {
      var ra = this.rampes[j], re = ((m.dist - ra.s) % L + L) % L, lat = m.d - ra.d;
      if (re > RAMPE.l) continue;
      if (re <= pas + 0.05 && Math.abs(lat) < RAMPE.w + 0.25 && m.v > 3) { m.rampe = ra; m.rampeS = m.dist - re; if (!m.fini) this.evt('rampe', m); }
      else if (Math.abs(lat) < RAMPE.w + 0.4) m.d = ra.d + (lat < 0 ? -1 : 1) * (RAMPE.w + 0.4);
    }
    if (m.vol) cibleA = Math.atan2(m.vz, Math.max(14, m.v)) * 0.8;
    m.assiette += (cibleA - m.assiette) * Math.min(1, dt * 9);
    // Niveau très facile : le bord freine et fait vibrer, sans jamais laisser sortir
    if (this.aide.bords && m.humain && !m.fini && !m.vol) {
      var lim = P.demi - 0.5, cote = m.d < 0 ? -1 : 1; m.bordC = 0;
      if (Math.abs(m.d) >= lim) {
        m.d = cote * lim; if (m.phi * cote > 0) m.phi = -cote * 0.015; m.bordT = 0.16; m.bordS = cote;
      }
      if (m.bordT > 0) {
        m.bordT -= dt; m.bordC = m.bordS;
        if (m.v > R.bordMini) m.v = Math.max(R.bordMini, m.v - 23 * dt);
        if (this.t - m.bordE > 0.36 && m.v > 2) { m.bordE = this.t; this.evt('bord', m, m.bordS); }
      }
    }
    var angle = m.vol ? 0 : Math.atan(lacet * m.v / 9.81);
    m.lean += (borner(angle, -0.88, 0.88) - m.lean) * Math.min(1, dt * 9);
    // Tours
    var tour = Math.floor(m.dist / L);
    if (!m.fini && tour > m.tour || (tour === 0 && avant < 0 && m.dist >= 0)) {
      if (tour > 0) {
        var tp = m.tourT0 >= 0 ? this.depart - m.tourT0 : 0;
        if (tp > 0 && (!m.meilleur || tp < m.meilleur)) m.meilleur = tp;
        if (tour >= this.tours) {
          m.fini = true; m.temps = this.depart;
          this.classer();
          this.evt('arrivee', m);
          if (m.humain && !this.finHumain) this.finHumain = this.depart;
        } else this.evt('tour', m, tp);
      }
      m.tour = tour; m.tourT0 = this.depart;
    }
    // Bonus attrapés roue levée
    if (!m.fini) {
      var sA = ((avant % L) + L) % L, av = m.dist - avant;
      for (j = 0; j < this.bonus.length; j++) {
        var b = this.bonus[j];
        if (!b.actif) continue;
        var e = b.s - sA; if (e < 0) e += L;
        if (e <= av + 1.2 && Math.abs(b.d - m.d) < 1.55 && (m.cabre > 0.22 || m.z > 0.7)) {
          b.actif = false; b.t = R.bonusRetour;
          var o = this.tirerObjet(m);
          if (o === 'bouclier') { if (m.bouclier) o = 'turbo'; else { m.bouclier = true; m.bouclierT = R.bonusDuree; } }
          if (o !== 'bouclier') { m.objet = o; m.objetT = R.bonusDuree; }
          this.evt('bonus', m, o);
        }
      }
      if (m.z < 0.95 && m.obsT <= 0 && m.fantomeT <= 0) for (j = 0; j < this.obstacles.length; j++) {
        var ob = this.obstacles[j]; if (!ob.actif) continue;
        var eo = ob.s - sA; if (eo < -L / 2) eo += L;
        if (eo > -0.9 && eo <= av + 0.9 && Math.abs(ob.d - m.d) < ob.r + 0.34) { this.heurter(m, ob); break; }
      }
      if (m.z < 0.5) for (j = 0; j < this.flaques.length; j++) {
        var f = this.flaques[j];
        if (f.t <= 0 || (f.de === m && f.t > 28.5) || m.fantomeT > 0) continue;
        var ef = ((f.dist - m.dist) % L + L) % L; if (ef > L / 2) ef -= L;
        if (Math.abs(ef) < 1.6 && Math.abs(f.d - m.d) < 1.25) { f.t = 0; m.huileT = 1.5; this.evt('glisse', m); }
      }
    }
    if (Math.abs(m.d) > P.demi + R.marge) {
      if (m.ia && m.fini) { m.d = 0; m.phi = 0; } else this.sortie(m);
    }
  }
  // Contacts entre motos
  for (i = 0; i < this.motos.length; i++) for (j = i + 1; j < this.motos.length; j++) {
    var A = this.motos[i], B = this.motos[j];
    if (A.resetT > 0 || B.resetT > 0 || A.fantomeT > 0 || B.fantomeT > 0 || Math.abs(A.z - B.z) > 0.9) continue;
    var ds2 = ((A.dist - B.dist) % L + L) % L; if (ds2 > L / 2) ds2 -= L;
    var dd = A.d - B.d;
    if (Math.abs(ds2) < 2 && Math.abs(dd) < 0.95) {
      var pousse = (0.95 - Math.abs(dd)) * 0.5 * (dd >= 0 ? 1 : -1);
      A.d += pousse; B.d -= pousse;
      if (Math.abs(ds2) > 1.1 && Math.abs(A.v - B.v) > 1) {
        var arr = ds2 < 0 ? A : B, dev = ds2 < 0 ? B : A;
        if (arr.v > dev.v) { var q = (arr.v - dev.v) * 0.5; arr.v -= q; dev.v += q * 0.5; }
      }
      if (!(A.choc > this.t - 0.6)) { A.choc = B.choc = this.t; this.evt('choc', A, B); this.evt('choc', B, A); }
    }
  }
  this.bonus.forEach(function (b) { if (!b.actif && (b.t -= dt) <= 0) b.actif = true; });
  this.obstacles.forEach(function (o) { if (o.vol) o.vol.t += dt; if (!o.actif && (o.t -= dt) <= 0) { o.actif = true; o.vol = null; } });
  this.flaques = this.flaques.filter(function (f) { return (f.t -= dt) > 0; });
  this.classer();
  this.motos.forEach(function (m) { // dépassement, pour les provocations
    if (m.place < m.avantP && self.depart > 5 && self.t - m.depT > 9 && !m.fini) { m.depT = self.t; self.evt('depasse', m, self.ordre[m.place]); }
    m.avantP = m.place;
  });
  // Fin : tous les joueurs arrivés, ou 60 s après le premier
  var restent = this.motos.filter(function (m) { return m.humain && !m.fini && !m.absent; }).length;
  if (this.phase === 'course' && this.motos.some(function (m) { return m.humain; })) {
    this.compte = this.finHumain ? Math.max(0, 60 - (this.depart - this.finHumain)) : 0;
    if (!restent || (this.finHumain && this.compte <= 0)) { this.phase = 'finie'; self.evt('fin', null); }
  }
};

if (typeof module !== 'undefined') module.exports = { RAMPE: RAMPE, hauteurRampe: hauteurRampe, Course: Course, REGLES: REGLES, BONUS: BONUS, POINTS: POINTS, borner: borner, AIDES: AIDES };
