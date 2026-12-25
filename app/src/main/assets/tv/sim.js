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
var FIGURES = { toupie: 'Toupie', salto: 'Salto arrière', vrilleD: 'Vrille à droite', vrilleG: 'Vrille à gauche' };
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
  missile: { nom: 'Missile', poids: [6, 14] },         // vise la moto juste devant
  delta: { nom: 'Delta-plane', poids: [11, 12] },
  echange: { nom: 'Échange', poids: [0, 3] }
};
var DELTA = { duree: 6.5, bas: 3.1, haut: 7.6, marge: 3 }; // altitudes en mètres ; marge : débord permis de chaque côté de la route
// Un pouvoir par pilote : la jauge se remplit en roulant, plus vite avec les figures, les missiles réussis et les raccourcis
var POUVOIRS = {
  leo: { nom: 'Rugissement', texte: 'Les pilotes devant tremblent, la route se dégage' },
  lupo: { nom: 'Hurlement', texte: 'Long turbo, tous les pièges effacés' },
  raptor: { nom: 'Grand vol', texte: 'Ses ailes le portent par-dessus la piste' },
  tigrou: { nom: 'Bulle géante', texte: 'Intouchable, il fait rebondir les autres' },
  kong: { nom: 'Bananes', texte: 'Quatre peaux de banane derrière lui' },
  croc: { nom: 'Mâchoires', texte: 'Croque le bonus du pilote le plus proche' },
  barnabe: { nom: 'Burger géant', texte: 'Énorme, il écrase tout sur son passage' },
  reynard: { nom: 'Ruse', texte: 'Disparaît et réapparaît 55 m plus loin' },
  rambo: { nom: 'Charge', texte: 'Fonce tête baissée et fait voler les autres' }
};
var POUVOIR = { plein: 70, pleinIA: 130, figure: 0.16, missile: 0.14, raccourci: 0.3, bonus: 0.05, bulle: 6, geant: 6, charge: 3.4, vol: 4.2, peur: 2.2, portee: 95 };
// Météo : precip = tombe du ciel selon le décor (pluie, neige, braises, étoiles filantes)
var METEO = { grip: 0.86, sortes: { neige: 'neige', volcan: 'cendres', espace: 'etoiles' } };
function meteoDe(choix, theme, alea) { // réglage -> météo du jour
  if (choix === 'surprise') { var q = alea(); choix = q < 0.34 ? 'beau' : q < 0.62 ? 'pluie' : q < 0.78 ? 'brouillard' : 'nuit'; } if (choix === 'nuit' && theme === 'nuit') choix = 'pluie'; return choix === 'pluie' ? METEO.sortes[theme] || 'pluie' : choix;
}
var BANDE = { l: 14, w: 1.9, t: 1.3 };            // bande d'accélération : longueur, demi-largeur, durée de l'élan
var LOOPING = { v: 42, vise: 45, elan: 1 };      // vitesse gardée dans l'anneau, vers laquelle chacun est ramené, élan à la sortie
var ASPI = { min: 3.5, max: 26, large: 1.6, charge: 1.1, elan: 1.3, repos: 3.5, vmin: 20 }; // aspiration : distances derrière la moto, secondes pour charger, durée de l'élan
var POUCE = { non: 0, leger: 0.07, fort: 0.13, debut: 45, plein: 320 };                     // coup de pouce : chemin gagné en plus par un joueur loin derrière le premier joueur ; la conduite et les virages ne changent pas
var DEPART = { avant: 0.25, apres: 0.38, trop: 0.95, elan: 0.6, cale: 0.8 };                // départ : fenêtre du départ parfait autour du feu vert, moteur calé si les gaz sont tenus trop tôt
var DERAPE = { dir: 0.42, vmin: 14, frein: 5, tour: 1.3, n1: 0.55, n2: 1.25, e1: 0.55, e2: 1 }; // dérapage : inclinaison et vitesse minimales, durées des deux niveaux et des mini turbos
var STYLE = { fenetre: 7, max: 4, pts: { figure: 100, double: 260, derape1: 40, derape2: 90, looping: 60, raccourci: 60, aspiration: 40, depart: 50, bande: 15, roue: 40, esquive: 40, boss: 150 } };
var BOSS = { portee: 125, vise: 1.5, rayon: 2.15, cadence: 1.9, vie: 2, ko: 7 };
var TREVE = 14; // secondes de tranquillité accordées à un joueur qui vient de subir un piège : les adversaires de l'ordinateur ne le visent plus
function epargne(de, x) { return !!de.ia && !de.humain && x.humain && x.treve > 0; }
// Position à l'écran d'une moto : sur la route, sur le raccourci ou dans le looping
function lieuDe(m) { return m.boucle ? BOUCLE + m.bu : m.racc ? RACC + m.ru : m.dist; }
if (typeof RACC === 'undefined' && typeof require !== 'undefined') { global.RACC = 1e6; global.BOUCLE = 2e6; }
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
  this.missiles = [];
  this.gravite = REGLES.gravite * (piste.def.gravite || 1); // la Lune fait sauter plus loin
  this.finHumain = 0; this.meteo = opt.meteo || 'beau'; this.glisse = /pluie|neige|cendres|etoiles/.test(this.meteo); this.grip = REGLES.grip * (this.glisse ? METEO.grip : 1); this.pouce = POUCE[opt.pouce] || 0;
  var self = this;
  this.motos = pilotes.map(function (p, i) { return self.creerMoto(p, i, pilotes.length); });
  this.rythme = opt.rythme || 'peu'; this.placerBoss(); this.placer();
  if (opt.bataille) this.preparerBataille(); this.classer();
}

Course.prototype.creerMoto = function (p, i) {
  var rang = Math.floor(i / 2);
  return {
    pilote: p, humain: !!p.humain, num: i,
    dist: -7 - rang * 7 - (i % 2) * 2.5, d: (i % 2 ? 1 : -1) * this.piste.demi * 0.42,
    phi: 0, v: 0, dir: 0, lean: 0, cabre: 0, cabreT: 0, cabreRepos: 0, dejaCabre: false,
    objet: null, objetT: 0, turboT: 0, bouclier: false, bouclierT: 0, avantP: i + 1, depT: 0, huileT: 0, freinT: 0, boueT: 0, gommeT: 0, fumeeT: 0, resetT: 0,
    deltaT: 0, projete: false, alerteT: 0, racc: null, ru: 0, base: 0, boucle: false, bu: 0, bandeE: -9, asp: 0, aspR: 0, aide: 0, gazT: 0, depF: 0, caleT: 0, der: 0, derT: 0, derN: 0, derA: 0, style: 0, combo: 1, styT: -99, styK: '', roueT: 0, cabAv: false, figN: 0, retard: 0, pouv: 0.25, powT: 0, powK: '', ailes: false, peurT: 0, mareE: -9, raccs: 0,
    treve: 8, mini: false, z: 0, vz: 0, vol: false, volT: 0, volD: 1, rampe: null, assiette: 0, figure: null, figT: 0, figD: 1, figures: 0, obsT: 0, bordE: -9, bordC: 0, bordT: 0, bordS: 0, fantomeT: 0, flashT: 0,
    cmd: { dir: 0, gaz: 0, frein: 0, cabre: false },
    fini: false, temps: 0, tour: 0, tourT0: 0, meilleur: 0, place: i + 1, sorties: 0, accel: 0, phase: Math.random() * 9,
    ia: p.humain ? null : { talent: 0.9 + 0.08 * this.alea(), voie: 0, voieT: 0, objT: 0, cabreIci: -1 }
  };
};

// Ce qui attend les pilotes sur la route : jamais deux choses à la suite, et de vrais moments de conduite entre elles
// rampes et bandes : une tous les x mètres ; pas : un événement tous les x mètres en moyenne ; ecart : route libre au moins entre deux ; mare : une flaque tous les x mètres
var RYTHMES = {
  peu: { rampes: 1150, bandes: 1150, pas: 290, ecart: 104, mare: 480 },
  moyen: { rampes: 780, bandes: 850, pas: 200, ecart: 72, mare: 300 },
  beaucoup: { rampes: 580, bandes: 850, pas: 122, ecart: 44, mare: 170 }
};
Course.prototype.placer = function () {
  var P = this.piste, L = P.L, R = RYTHMES[this.rythme] || RYTHMES.peu, self = this, pris = [], i, s, u, nR = borner(Math.round(L / R.rampes), 2, 6), nB = borner(Math.round(L / R.bandes), 2, 4); this.bonus = []; this.rampes = []; this.obstacles = [];
  function virage(s, a, b, pas) { var k = 0; for (u = a; u <= b; u += pas) k = Math.max(k, Math.abs(P.val(P.courbure, s + u))); return k; }
  function libre(s, avant, apres, bon) { // distance de route libre autour de s, de l'arrivée sur l'objet jusqu'à la fin de son effet
    var m = 1e9; pris.forEach(function (q) { if (q.boss && bon) return; var e = ((q.a - s) % L + L * 1.5) % L - L / 2; m = Math.min(m, e >= 0 ? e - apres : -e - (q.b - q.a) - avant); }); return m;
  }
  function occuper(a, b) { pris.push({ a: a, b: b }); }
  occuper(-40, 60); this.boss.zones.forEach(function (z) { pris.push({ a: z.s - 40, b: z.s - 20, boss: true }); }); // le départ et le repaire du boss restent dégagés
  if (P.boucle) occuper(P.boucle.s - P.boucle.av - 26, P.boucle.s + P.boucle.ap + 12); // rien d'autre près du looping
  // Rampes : une par portion de circuit, là où la route reste droite assez longtemps pour atterrir
  for (i = 0; i < nR; i++) {
    var a = 170 + (L - 330) * i / nR, b = 170 + (L - 330) * (i + 1) / nR - 60, mieux = -1, note = 0.02;
    for (s = a; s <= b; s += 4) { var k = Math.max(virage(s, -18, 60, 6), virage(s, 66, 84, 6) * 0.6); if (libre(s, 18, 92) < R.ecart * 0.45) k += 0.006; if (libre(s, 10, 84) < 0) continue; if (P.surPont(s + 4, 9)) k += 0.009; if (k < note) { note = k; mieux = s; } }
    if (mieux > 0) { this.rampes.push({ s: mieux, d: [-0.42, 0.42, 0][i % 3] * P.demi, i: this.rampes.length }); occuper(mieux - 12, mieux + 84); }
  }
  if (P.def.delta && this.rampes.length > 1) this.rampes[1].delta = true; // tremplin bleu : départ en delta-plane pour tous
  // Bonus et obstacles en alternance, chaque fois au milieu du plus grand morceau de route encore libre
  function mieuxPlace(seuil, av, ap, hasard, bon) {
    var m = -1, n = R.ecart; for (s = 130; s < L - 60; s += 6) { var k = virage(s, av, ap, 8); if (k > seuil) continue; var e = Math.min(libre(s, 10, 12, bon), 420) * (1 - hasard * self.alea()) - k * 1500; if (e > n) { n = e; m = s; } } return m;
  }
  var reste = Math.max(4, Math.round(L / R.pas) - this.rampes.length), Bn = Math.max(2, Math.round(reste * 0.45)), nb = 0, no = 0, D = P.demi; for (i = 0; i < reste; i++) {
    var bon = nb < Bn && nb * (reste - Bn) <= no * Bn;
    if (bon) { s = mieuxPlace(0.014, -45, 30, 0, true); if (s < 0) s = mieuxPlace(0.05, -30, 20, 0, true); nb++; if (s < 0) continue; [-0.58, 0, 0.58].forEach(function (f) { this.bonus.push({ s: s, d: f * D, actif: true, t: 0, groupe: nb - 1 }); }, this); occuper(s - 4, s + 4); continue; }
    s = mieuxPlace(0.017, -34, 14, 0.35); no++; if (s < 0) continue; var q = this.alea(), c = this.alea() < 0.5 ? -1 : 1, deux = this.rythme === 'peu' ? 0.7 : 0.45;
    if (q < deux) this.poserObstacle(s, (this.alea() - 0.5) * 1.2 * D); else if (q < deux + 0.25 && this.rythme !== 'peu') { this.poserObstacle(s, c * 0.5 * D); this.poserObstacle(s + 24, -c * 0.45 * D); } else { this.poserObstacle(s, c * 0.66 * D, true); this.poserObstacle(s, c * 0.14 * D, true); }
    occuper(s - 4, s + 6);
  }
  // Bandes d'accélération : dans ce qui reste de plus dégagé, en ligne droite, d'un côté puis de l'autre
  this.bandes = P.boucle ? [{ s: P.boucle.s - 40, d: 0, i: 0 }] : []; for (i = this.bandes.length; i < nB; i++) { var m2 = -1; [[0.011, 74, 22], [0.0145, 48, 12], [0.019, 40, 5]].forEach(function (q) { if (m2 >= 0) return; var n2 = q[2]; for (s = 110; s < L - 60; s += 5) { var k = virage(s, -8, q[1], 8); if (k > q[0] || P.surPont(s + 4, 6)) continue; var e2 = Math.min(libre(s, 16, 30), 130) - k * 1200; if (e2 > n2) { n2 = e2; m2 = s; } } }); if (m2 < 0) break; this.bandes.push({ s: m2, d: [0.42, -0.42, 0][i % 3] * D, i: i }); occuper(m2 - 34, m2 + 60); }
  if (this.rythme === 'beaucoup') this.rampes.forEach(function (r) { self.poserObstacle(r.s + RAMPE.l + 3.4, r.d - 0.85, false, true); self.poserObstacle(r.s + RAMPE.l + 3.4, r.d + 0.85, false, true); }); // à sauter
  this.mares = []; if (!this.glisse) return; // flaques d'eau, plaques de verglas, braises ou poussière d'étoiles selon la météo
  for (i = 0; i < Math.round(L / R.mare); i++) { s = 130 + (L - 180) * (i + this.alea()) / Math.round(L / R.mare); if (P.surPont(s, 4) || libre(s, 12, 34) < 20) continue; this.mares.push({ s: s, d: (this.alea() - 0.5) * 1.5 * D, r: 1.3 + this.alea() * 0.7 }); }
};
// Un obstacle vivant traverse la route en va-et-vient autour de d ; jamais dans un virage serré, toujours avec un passage libre
Course.prototype.poserObstacle = function (s, d, serre, fixe) {
  var P = this.piste, L = P.L, vivants = P.def.vivants || [], k = fixe && vivants.length ? vivants.indexOf(0) < 0 ? 0 : 1 : this.obstacles.length % (P.def.nbObst || 2), o = { s: ((s % L) + L) % L, d: d, d0: d, k: k, r: 0.62, actif: true, t: 0, vol: null, vivant: !fixe && vivants.indexOf(k) >= 0, amp: 0, w: 0, ph: 0, sens: 1, fuite: 0 };
  if (o.vivant) { o.amp = serre ? 0.8 : 1.5 + this.alea() * 0.9; o.w = (1.5 + this.alea() * 0.8) / o.amp; o.ph = this.alea() * 6.28; o.d0 = borner(d, -P.demi + o.amp + 0.7, P.demi - o.amp - 0.7); }
  this.obstacles.push(o);
};

Course.prototype.evt = function (type, moto, plus) {
  this.evts.push({ type: type, moto: moto, plus: plus });
};

Course.prototype.lancer = function () { // feu vert : les gaz doivent s'ouvrir pile à ce moment
  this.phase = 'course'; var self = this, D = DEPART, doux = this.aide.bords ? 1.5 : 1; this.motos.forEach(function (m) {
    if (!m.humain) { if (self.alea() < 0.3 * self.niveau) { m.turboT = 0.8; m.mini = true; } return; }
    if (m.gazT > 0 && m.gazT <= D.avant * doux) self.departParfait(m); else if (m.gazT > D.trop && !self.aide.bords) { m.caleT = D.cale; self.evt('cale', m); } else if (!m.gazT) m.depF = D.apres * doux;
  });
};
Course.prototype.departParfait = function (m) { m.depF = 0; m.turboT = Math.max(m.turboT, DEPART.elan); m.mini = true; this.evt('departParfait', m); this.marquer(m, 'depart'); };
// Points de style : chaque geste différent enchaîné en moins de 7 s augmente le multiplicateur, jusqu'à 4
Course.prototype.marquer = function (m, k) {
  if (m.fini || this.bataille) return; var suite = this.t - m.styT < STYLE.fenetre, p; m.combo = !suite ? 1 : k !== m.styK ? Math.min(STYLE.max, m.combo + 1) : m.combo; m.styT = this.t; m.styK = k; p = STYLE.pts[k] * m.combo; m.style += p; this.evt('style', m, { p: p, x: m.combo });
};
// Aspiration : rester dans le sillage d'une moto charge un élan
Course.prototype.aspirer = function (m, dt, plane) {
  var A = ASPI, L = this.piste.L, i, x, e, qui = null; if (m.aspR > 0) m.aspR -= dt;
  if (m.v > A.vmin && m.aspR <= 0 && !m.vol && !plane && !m.boucle && !m.racc && m.turboT <= 0 && !m.fini) for (i = 0; i < this.motos.length; i++) { x = this.motos[i]; if (x === m || x.v < 12 || x.racc || x.boucle || x.resetT > 0 || x.spectre) continue; e = ((x.dist - m.dist) % L + L) % L; if (e > A.min && e < A.max && Math.abs(x.d - m.d) < A.large) { qui = x; break; } }
  m.asp = borner(m.asp + (qui ? dt / A.charge : -dt * 1.3), 0, 1); if (m.asp < 1) return;
  m.asp = 0; m.aspR = A.repos; m.turboT = Math.max(m.turboT, A.elan); m.mini = true; this.evt('aspiration', m, qui); this.marquer(m, 'aspiration');
};
// Dérapage : freiner en penchant fait glisser la moto ; relâcher le frein donne un mini turbo, plus long après une longue glisse
Course.prototype.deraper = function (m, dt, sol) {
  var D = DERAPE, c = m.cmd; if (!m.der) { if (c.frein && sol && !m.racc && Math.abs(m.dir) > D.dir && m.v > D.vmin) { m.der = m.dir > 0 ? 1 : -1; m.derT = 0; m.derN = 0; this.evt('derape', m); } return; }
  if (c.frein && sol && !m.racc && m.v > 9 && m.dir * m.der > 0.12) { m.derT += dt * (0.65 + 0.35 * Math.abs(m.dir)); var n = m.derT > D.n2 ? 2 : m.derT > D.n1 ? 1 : 0; if (n > m.derN) { m.derN = n; this.evt('etincelles', m, n); } return; }
  if (sol && m.derN && m.v >= 9) { var t = m.derN > 1 ? D.e2 : D.e1; m.mini = !(m.turboT > t); m.turboT = Math.max(m.turboT, t); this.evt('derapeOk', m, m.derN); this.marquer(m, 'derape' + m.derN); } m.der = 0; m.derN = 0;
};

// Boss : il se réveille au dernier tour, d'abord au premier tiers du circuit puis aux trois quarts
Course.prototype.placerBoss = function () {
  var P = this.piste, L = P.L, Z = [0.36, 0.74].map(function (f) {
    var s, u, mieux = -1, note = 9, q; for (q = -190; q <= 190; q += 10) { s = L * f + q; var k = 0; for (u = -110; u <= 20; u += 10) k = Math.max(k, Math.abs(P.val(P.courbure, s + u))); if (P.surPont(s, 26)) k += 0.02; if (P.racc && s > P.racc.a - 60 && s < P.racc.b + 40) k += 0.03; k += Math.abs(q) * 1e-5; if (k < note) { note = k; mieux = s; } }
    for (u = 0, s = 0; s <= 60; s += 10) u += P.val(P.courbure, mieux + s - 40); return { s: mieux, c: u > 0 ? -1 : 1 };
  });
  this.boss = { zones: Z, z: 0, s: Z[0].s, c: Z[0].c, etat: 'dort', t: 0, tir: 1, vie: BOSS.vie, tirs: [], vu: false };
};
Course.prototype.animerBoss = function (dt) {
  var B = this.boss, L = this.piste.L, self = this, V = this.motos.filter(function (m) { return !m.fini && !m.absent; }), H = V.filter(function (m) { return m.humain; }); B.t += dt;
  function avant(m) { return ((B.s - m.dist) % L + L * 1.5) % L - L / 2; }
  B.tirs = B.tirs.filter(function (x) {
    x.t -= dt; if (x.t > 0) return true;
    self.evt('bossImpact', x.vise, x); V.forEach(function (m) {
      if (m.resetT > 0 || m.fantomeT > 0 || m.racc || m.boucle || m.z > 1.6) return; var e = ((m.dist - x.s) % L + L * 1.5) % L - L / 2; if (Math.abs(e) > BOSS.rayon + 0.9 || Math.abs(m.d - x.d) > BOSS.rayon) return;
      if (invincible(m)) return; if (m.bouclier) { m.bouclier = false; m.flashT = 0.4; m.fantomeT = 1; self.evt('bouclierUse', m, 'boss'); return; } self.projeter(m); self.evt('bossTouche', m);
    }); return false;
  });
  if (B.etat === 'fini') return;
  if (B.etat === 'ko') { if (B.t > BOSS.ko) { B.etat = 'fini'; } return; }
  var dernier = (H.length ? H : V).some(function (m) { return m.tour === self.tours - 1 && m.dist > 0 && avant(m) < 330 && avant(m) > 0; });
  if (B.etat === 'dort') { // la première fois, la course s'arrête d'abord pour le présenter
    if (!dernier) return; if (B.vu || !H.length) { B.etat = 'eveil'; B.t = 0; return; }
    B.vu = true; B.etat = 'annonce'; B.t = 0; this.evt('boss', H[0]); return;
  }
  if (B.etat === 'annonce') { if (B.t > 0.25) { B.etat = 'eveil'; B.t = 0; } return; }
  if (B.etat === 'eveil' && B.t > 1.6) B.etat = 'actif';
  if (B.etat !== 'actif') return;
  var C = V.filter(function (m) { var e = avant(m); return e > 4 && e < BOSS.portee && m.tour >= self.tours - 1 && m.v > 5 && !m.racc; }); B.tir -= dt;
  if (B.tir <= 0 && C.length) { var hum = C.filter(function (m) { return m.humain; }), m = (hum.length && this.alea() < 0.75 ? hum : C); m = m[Math.floor(this.alea() * m.length)]; B.tir = BOSS.cadence * (0.8 + this.alea() * 0.5) / Math.min(2, Math.max(1, hum.length * 0.7)); B.geste = 0.6; B.tirs.push({ s: m.dist + m.v * BOSS.vise * 0.97, d: borner(m.d + (this.alea() - 0.5) * 1.6, -this.piste.demi + 1, this.piste.demi - 1), t: BOSS.vise, T: BOSS.vise, vise: m, z0: B.s }); }
  if (B.geste > 0) B.geste -= dt;
  // Deuxième apparition une fois tous les joueurs passés
  if (B.z === 0 && !(H.length ? H : V).some(function (m) { return m.dist < (self.tours - 1) * L + B.s + 25; })) { B.z = 1; B.s = B.zones[1].s; B.c = B.zones[1].c; B.etat = 'dort'; B.tirs = []; }
};
// Raccourci : entrée en serrant le bord côté bretelle, sortie automatique au bout
Course.prototype.entrerRacc = function (m) {
  var P = this.piste, R = P.racc, L = P.L, s = ((m.dist % L) + L) % L; if (!R || s < R.a || s > R.a + 34 || m.d * R.c < P.demi - 1.25 || m.v < 3) return false;
  if (!(m.cmd.dir * R.c > 0.12 || m.phi * R.c > 0.02)) return false;
  var p = P.point(s, m.d, 0), q = P.surRaccourci(p.x, p.z, 0, 60); if (Math.abs(q.d) > R.demi + 0.9) return false;
  m.base = m.dist - s; m.phi = borner(P.cap(s) + m.phi - q.cap, -0.7, 0.7); while (m.phi > 3) m.phi -= 6.2832; m.racc = R; m.ru = borner(q.u, 0, 60); m.d = borner(q.d, -R.demi + 0.5, R.demi - 0.5); m.raccs++; this.charger(m, POUVOIR.raccourci); this.evt('raccourci', m); this.marquer(m, 'raccourci'); return true;
};
Course.prototype.rouler = function (m, ds) { // avance sur la route ou sur la bretelle
  var R = m.racc, Q = this.piste.boucle; if (m.boucle) { m.bu += ds; if (m.bu < Q.L) return; m.boucle = false; m.dist += m.bu - Q.L; m.bu = 0; m.mini = !(m.turboT > LOOPING.elan); m.turboT = Math.max(m.turboT, LOOPING.elan); m.fantomeT = Math.max(m.fantomeT, 0.2); this.charger(m, POUVOIR.figure); this.evt('loopingFin', m); this.marquer(m, 'looping'); return; }
  if (!R) { if (!Q || !this.entrerBoucle(m, ds)) m.dist += ds; return; } m.ru += ds;
  if (m.ru >= R.L) { m.racc = null; m.dist = m.base + R.b + m.ru - R.L; m.d += R.c * (this.piste.demi - 1.4); this.evt('raccourciFin', m); return; }
  m.dist = Math.max(m.dist, m.base + R.a + m.ru * R.k); var lim = R.demi - 0.5; if (Math.abs(m.d) > lim) { m.d = borner(m.d, -lim, lim); if (m.phi * m.d > 0) m.phi *= -0.2; m.v -= Math.min(6, m.v * 0.12); if (this.t - m.bordE > 0.36) { m.bordE = this.t; this.evt('bord', m, m.d > 0 ? 1 : -1); } }
};
// Looping : tout le monde y passe, par la voie de gauche, sans pouvoir en tomber
Course.prototype.entrerBoucle = function (m, ds) {
  var Q = this.piste.boucle, w = this.piste.depuisBoucle(m.dist); if (w >= 0 || w + ds < 0) return false;
  m.dist -= w; m.boucle = true; m.bu = w + ds; m.v = Math.max(m.v, LOOPING.v); m.vol = m.projete = m.ailes = false; m.z = m.vz = m.deltaT = m.cabre = m.cabreT = 0; m.rampe = m.figure = null; m.dejaCabre = false; m.assiette = 0; this.evt('looping', m); return true;
};
Course.prototype.guiderVoie = function (m, dt) { // dans l'entonnoir et l'anneau, les bords repoussent doucement
  var P = this.piste, w = m.boucle ? 0 : P.depuisBoucle(m.dist), Q = P.boucle; if (w < -Q.av || w > Q.ap) return false; var b = P.demi - 0.7;
  if (Math.abs(m.d) > b) { m.d += (borner(m.d, -b, b) - m.d) * Math.min(1, dt * 12); if (m.phi * m.d > 0) m.phi *= 1 - Math.min(1, dt * 12); if (m.humain && !m.vol && this.t - m.bordE > 0.36 && Math.abs(m.d) > b + 0.05) { m.bordE = this.t; this.evt('bord', m, m.d > 0 ? 1 : -1); } }
  if (m.deltaT > 1.2 && w < 0) m.deltaT = 1.2; return true; // l'aile se replie avant l'entrée
};
// Pouvoirs
Course.prototype.charger = function (m, q) { var a = m.pouv; if (m.fini) return; m.pouv = Math.min(1, m.pouv + q); if (a < 1 && m.pouv >= 1) this.evt('pouvoirPret', m); };
function invincible(m) { return m.powT > 0 && (m.powK === 'tigrou' || m.powK === 'barnabe' || m.powK === 'rambo'); }
Course.prototype.projeter = function (c) { // propulsé en l'air, en toupie
  c.treve = TREVE;   if (this.aide.bords && c.humain) c.v *= 0.6; else c.v *= 0.4; c.turboT = 0; c.cabre = 0; c.rampe = null; c.deltaT = 0; c.ailes = false; c.vol = true; c.projete = true; c.z = Math.max(c.z, 0.05); c.vz = 6.2; c.volT = 1; c.volD = 2 * 6.2 / this.gravite; c.figure = 'toupie'; c.figT = 0; c.figD = c.volD; c.fantomeT = 0;
};
Course.prototype.pouvoir = function (m) {
  var k = m.pilote.perso ? m.pilote.perso.id : 'lupo', self = this, P0 = this.piste, L = P0.L, Q = POUVOIR; if (m.pouv < 1 || m.fini || m.resetT > 0 || m.vol || m.boucle || this.phase !== 'course') return false;
  function devant(x) { return self.bataille ? self.ecart(m, x) : x.dist - m.dist; } var autres = this.motos.filter(function (x) { return x !== m && !x.fini && x.resetT <= 0 && !x.spectre; }); if (m.spectre) return false;
  if (k === 'raptor' && (m.racc || m.rampe || m.deltaT > 0)) return false; if (k === 'reynard' && (m.racc || m.rampe || m.deltaT > 0)) return false;
  m.pouv = 0; m.mini = false; this.evt('pouvoir', m, k);
  if (k === 'leo') { autres.forEach(function (x) { var e = devant(x); if (e > -8 && e < Q.portee && !invincible(x) && !epargne(m, x)) { x.treve = TREVE; x.peurT = Q.peur; self.evt('peur', x, m); } }); this.obstacles.forEach(function (o) { var e = ((o.s - m.dist) % L + L) % L; if (o.actif && e < Q.portee) { if (o.vivant) { o.fuite = 4; o.fuiteV = o.d >= m.d ? 1 : -1; } else { o.actif = false; o.t = REGLES.obstacleRetour; o.vol = { t: 0, v: 20, h: 8, c: (o.d >= m.d ? 1 : -1) * 6 }; } } }); }
  else if (k === 'lupo') { m.turboT = 3.8; m.freinT = m.gommeT = m.boueT = m.fumeeT = m.huileT = m.peurT = 0; }
  else if (k === 'raptor') { this.planer(m, Q.vol); m.ailes = true; }
  else if (k === 'kong') { [0, 1, 2, 3].forEach(function (i) { self.flaques.push({ dist: m.dist - 5 - i * 5, d: borner(m.d + [0, -2.1, 2.1, 0.4][i], -self.piste.demi + 0.6, self.piste.demi - 0.6), t: self.bataille ? BATAILLE.flaque : 30, de: m, banane: true }); }); }
  else if (k === 'croc') { var c = autres.filter(function (x) { return Math.abs(devant(x)) < 160 && !invincible(x) && !epargne(m, x); }).sort(function (a, b) { return (b.objet ? 1 : 0) - (a.objet ? 1 : 0) || Math.abs(devant(a)) - Math.abs(devant(b)); })[0]; m.objet = c && c.objet ? c.objet : ['turbo', 'missile', 'delta'][Math.floor(this.alea() * 3)]; m.objetT = REGLES.bonusDuree; if (c && this.bataille) this.voler1(m, c); if (c) { c.treve = TREVE; c.objet = null; c.objetT = 0; c.gommeT = Math.max(c.gommeT, 1.4); this.evt('croque', c, m); } }
  else if (k === 'reynard') { var wb = P0.boucle ? P0.depuisBoucle(m.dist) : 1; m.dist += wb < 0 ? Math.min(55, -wb - 0.5) : 55; m.d = borner(m.d, -this.piste.demi + 1, this.piste.demi - 1); m.fantomeT = 2; m.v = Math.max(m.v, 30); }
  else { m.powK = k; m.powT = k === 'rambo' ? Q.charge : k === 'barnabe' ? Q.geant : Q.bulle; if (k === 'rambo') m.turboT = Math.max(m.turboT, Q.charge); }
  return true;
};
Course.prototype.classer = function () {
  if (this.bataille) return this.classerBataille();
  var ordre = this.motos.slice().sort(function (a, b) {
    if (a.fini && b.fini) return a.temps - b.temps;
    if (a.fini !== b.fini) return a.fini ? -1 : 1;
    return b.dist - a.dist + (b.boucle ? b.bu * 1e-3 : 0) - (a.boucle ? a.bu * 1e-3 : 0);
  });
  ordre.forEach(function (m, i) { m.place = i + 1; });
  this.ordre = ordre;
};

Course.prototype.tirerObjet = function (m) {
  if (this.bataille) return this.tirerBataille(m);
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
  if (!o || m.fini || m.resetT > 0 || m.boucle || this.phase !== 'course') return false;
  if (o === 'echange') {
    var chef = this.ordre.filter(function (x) { return !x.fini; })[0];
    if (!chef || chef === m || chef.resetT > 0) { this.evt('refus', m); return false; }
    ['dist', 'd', 'phi', 'v', 'boucle', 'bu'].forEach(function (k) { var t = m[k]; m[k] = chef[k]; chef[k] = t; });
    [m, chef].forEach(function (x) { x.racc = null; x.z = x.vz = x.deltaT = 0; x.vol = x.projete = false; x.rampe = x.figure = null; });
    m.flashT = chef.flashT = 0.7;
    m.fantomeT = chef.fantomeT = 1.5;
    m.tour = Math.max(0, Math.floor(m.dist / this.piste.L)); chef.tour = Math.max(0, Math.floor(chef.dist / this.piste.L));
    m.tourT0 = chef.tourT0 = -1; // tour mixte : pas de record
    this.evt('echange', m, chef); this.evt('echangeSubi', chef, m);
    this.classer();
  } else if (o === 'turbo') {
    m.turboT = 2.4; m.mini = false; this.evt('turbo', m);
  } else if (o === 'missile') {
    this.tirer(m);
  } else if (o === 'delta') {
    this.planer(m, DELTA.duree);
  } else if (o === 'huile') {
    if (m.racc) { this.evt('refus', m); return false; }
    this.flaques.push({ dist: m.dist - 5, d: m.d, t: this.bataille ? BATAILLE.flaque : 30, de: m, banane: !!m.spectre });
    this.evt('huile', m);
  } else {
    var touches = 0, tous = o === 'gomme' || o === 'fumee';
    this.motos.forEach(function (x) {
      if (x === m || x.fini || x.spectre || (!tous && x.place >= m.place)) return;
      touches++; if (invincible(x) || epargne(m, x)) return; x.treve = TREVE;
      if (o === 'gomme') { x.gommeT = 2.5; self.evt('gommeSubi', x, m); }
      else if (o === 'fumee') { x.fumeeT = 3; self.evt('fumeeSubie', x, m); }
      else if (o === 'frein') { x.freinT = 2.5; self.evt('freinSubi', x, m); }
      else { x.boueT = 2.5; self.evt('boueSubie', x, m); }
    });
    if (!touches) { this.evt('refus', m); return false; }
    this.evt(o, m);
  }
  m.objet = null; m.objetT = 0;
  return true;
};

// Missile : rejoint la moto juste devant, ou file droit sur le prochain obstacle s'il n'y a personne
Course.prototype.tirer = function (m) {
  var c = null, e = 1e9; var bat = this.bataille, dec = 0, self = this; this.motos.forEach(function (x) { var q = bat ? self.ecart(m, x) : x.dist - m.dist; if (x !== m && !x.fini && !x.spectre && q > (bat ? 3 : 0) && q < e && (!bat || q < BATAILLE.portee) && !epargne(m, x)) { e = q; c = x; } }); if (bat && c) dec = c.dist - m.dist - e;
  if (e > 700) c = null; var B = this.boss, L = this.piste.L, eb = ((B.s - m.dist) % L + L) % L, vb = B.etat === 'actif' && eb < 190 && eb < e + 30; if (vb) c = null;
  this.missiles.push({ dec: dec, de: m, cible: c, dist: m.dist + 2.2, d: m.d, h: m.z + 1, v: m.v + 34, reste: vb ? borner(eb / 75, 0.7, 2.2) : c ? borner(e / 42, 1.1, 3.4) : 1.8, T: 0, boss: vb });
  this.evt('missile', m, c); if (c) { c.alerteT = this.missiles[this.missiles.length - 1].reste; this.evt('missileAlerte', c, m); }
};
Course.prototype.guider = function (dt) {
  var self = this, L = this.piste.L;
  this.missiles = this.missiles.filter(function (x) {
    x.T += dt; x.reste -= dt; var c = x.cible;
    if (x.boss) { // tir sur le boss
      var bo = self.boss, eq = ((bo.s - x.dist) % L + L * 1.5) % L - L / 2, k = Math.min(1, dt / Math.max(x.reste, dt)); x.dist += eq * k; x.d += (bo.c * (self.piste.demi + 6) - x.d) * k; x.h += (4.5 - x.h) * k; if (x.reste > 0) return true;
      self.evt('missileBoum', x.de, x); if (bo.etat !== 'actif' && bo.etat !== 'eveil') return false; bo.vie--; bo.choc = 0.8; if (bo.vie <= 0) { bo.etat = 'ko'; bo.t = 0; bo.tirs = []; self.charger(x.de, 1); self.evt('bossKo', x.de); self.marquer(x.de, 'boss'); } else self.evt('bossBlesse', x.de); return false;
    }
    if (!c) { // tir droit devant : pulvérise le premier obstacle venu
      var a0 = x.dist; x.dist += (x.v + 30) * dt; x.d = borner(x.d, -self.piste.demi, self.piste.demi);
      var t = self.obstacles.filter(function (o) { if (!o.actif || Math.abs(o.d - x.d) > 1.6) return false; var q = ((o.s - a0) % L + L) % L; return q <= x.dist - a0 + 0.5; })[0];
      if (t) { t.actif = false; t.t = REGLES.obstacleRetour; t.vol = { t: 0, v: 24, h: 9, c: 3 }; self.evt('missileBoum', x.de, x); return false; }
      if (x.reste <= 0) { self.evt('missileBoum', x.de, x); return false; }
      return true;
    }
    if (c.fini || c.spectre) { self.evt('missileBoum', x.de, x); return false; }
    var r = Math.max(x.reste, dt); x.dist += c.v * dt + (c.dist - x.dec - x.dist) * Math.min(1, dt / r);
    // il anticipe la trajectoire, puis ne corrige plus à la dernière demi-seconde : un coup de guidon suffit à l'éviter
    if (x.reste > 0.5) { x.vd = x.cd === undefined ? 0 : (x.vd || 0) + ((c.d - x.cd) / dt - (x.vd || 0)) * Math.min(1, dt * 14); x.cd = c.d; x.but = c.d; } else x.but += (x.vd || 0) * dt;
    x.d += (x.but - x.d) * Math.min(1, dt * 12);
    x.h += (1 + c.z - x.h) * Math.min(1, dt * 4);
    if (x.reste > 0) return true;
    x.dist = c.dist; c.alerteT = 0;
    if (c.resetT > 0 || c.fantomeT > 0 || c.z > 1.2 || c.racc || c.boucle || invincible(c) || Math.abs(c.d - x.d) > 1.15) { self.evt('missileRate', c, x.de); if (c.humain && !c.boucle && c.z <= 1.2) self.marquer(c, 'esquive'); return false; }
    if (c.bouclier) { c.bouclier = false; c.flashT = 0.4; c.fantomeT = 1; self.evt('bouclierUse', c, 'missile'); return false; }
    if (self.bataille) { if (c.protegeT > 0) { self.evt('missileRate', c, x.de); return false; } self.projeter(c); self.crever(c, x.de, 'missile'); self.charger(x.de, POUVOIR.missile); self.evt('missileTouche', c, x.de); return false; }
    self.projeter(c);
    self.charger(x.de, POUVOIR.missile); self.evt('missileTouche', c, x.de); self.evt('missileOk', x.de, c); return false;
  });
};
Course.prototype.planer = function (m, duree) { m.deltaT = duree; m.vol = m.projete = false; m.rampe = m.figure = null; m.cabre = 0; m.turboT = 0; m.gommeT = m.freinT = 0; m.ailes = false; this.evt('delta', m); };
// Delta-plane : la moto survole la route, relever le téléphone fait monter
Course.prototype.survoler = function (m, dt) {
  var D = DELTA, cible = m.deltaT < 1.3 ? 0 : m.cmd.cabre ? D.haut : D.bas, vz = borner((cible - m.z) * 2.2, -5.5, 5); m.vz += (vz - m.vz) * Math.min(1, dt * 4); m.z = Math.max(0.05, m.z + m.vz * dt);
  var b = this.piste.demi + (m.deltaT < 1.6 ? -0.8 : D.marge); if (Math.abs(m.d) > b) { m.d += (borner(m.d, -b, b) - m.d) * Math.min(1, dt * 4); if (m.phi * m.d > 0) m.phi *= 1 - Math.min(1, dt * 5); }
  if (m.deltaT > 0) return; m.deltaT = 0; m.ailes = false; m.vol = true; m.volT = 1; m.volD = 1; m.vz = Math.min(m.vz, -1.5); this.evt('deltaFin', m);
};
// Klaxon : les obstacles vivants détalent
Course.prototype.klaxonner = function (m) {
  var L = this.piste.L, n = 0; this.obstacles.forEach(function (o) { var e = ((o.s - m.dist) % L + L) % L; if (o.vivant && o.actif && e < 75) { o.fuite = 3.2; o.fuiteV = o.d >= m.d ? 1 : -1; n++; } }); return n;
};
Course.prototype.animerObstacles = function (dt) {
  var t = this.t, D = this.piste.demi; this.obstacles.forEach(function (o) {
    if (!o.vivant || !o.actif) return; var a = o.d;
    if (o.fuite > 0) { o.fuite -= dt; o.d = borner(o.d + o.fuiteV * 7 * dt, -D - 1.6, D + 1.6); }
    else { var v = o.d0 + Math.sin(t * o.w + o.ph) * o.amp; o.d += borner(v - o.d, -3 * dt, 3 * dt); }
    if (Math.abs(o.d - a) > 1e-4) o.sens = o.d > a ? 1 : -1;
  });
};

Course.prototype.sortie = function (m, ou) {
  m.racc = null;
  if (m.bouclier) {
    m.bouclier = false; m.d = 0; m.phi = 0; m.v *= 0.75; m.flashT = 0.4; m.fantomeT = 1.2;
    this.evt('bouclierUse', m);
    return;
  }
  m.sorties++;
  m.resetT = REGLES.resetDuree; m.v = 0; m.turboT = 0; m.ailes = false; m.cabre = 0; m.huileT = 0; m.z = m.vz = m.deltaT = 0; m.rampe = null;
  this.evt('sortie', m, ou);
};

// Obstacle percuté : il s'envole, la moto perd de la vitesse
Course.prototype.heurter = function (m, o) {
  var c = m.d >= o.d ? 1 : -1, doux = this.aide.bords && m.humain; o.actif = false; o.t = REGLES.obstacleRetour; o.vol = { t: 0, v: m.v * 0.9 + 6, h: 6 + m.v * 0.09, c: -c * 3.2 }; m.obsT = 0.8;
  if (m.bouclier) { m.bouclier = false; m.flashT = 0.4; m.fantomeT = 1; this.evt('bouclierUse', m, 'obstacle'); return; }
  if (invincible(m)) { m.obsT = 0; this.evt('ecrase', m, o); return; } if (m.turboT > 0) m.v *= 0.86; else { m.v *= doux ? REGLES.obstaclePerteFacile : REGLES.obstaclePerte; m.phi += c * 0.05; }
  this.evt('obstacle', m, o);
};

Course.prototype.decoller = function (m, vz) {
  m.rampe = null; m.vol = true; m.figN = 0; m.cabAv = m.cmd.cabre; m.vz = vz; m.volT = 0; m.volD = (vz + Math.sqrt(vz * vz + 2 * this.gravite * m.z)) / this.gravite; this.evt('saut', m);
};
Course.prototype.figurer = function (m) { // téléphone droit : salto ; penché : vrille de ce côté
  var d = m.ia ? (this.alea() - 0.5) * 2 : m.cmd.dir; m.figure = d > 0.3 ? 'vrilleD' : d < -0.3 ? 'vrilleG' : 'salto'; m.figT = 0; m.figD = borner((m.volD - m.volT) * 0.86, 0.42, 0.95); m.figN = 1; m.veutFig = false; this.evt('acrobatie', m, m.figure);
};
// Saut : la moto suit la route en l'air, la gravité fait le reste
Course.prototype.voler = function (m, dt) {
  m.volT += dt; m.vz -= this.gravite * dt; m.z += m.vz * dt; var front = m.cmd.cabre && !m.cabAv; m.cabAv = m.cmd.cabre;
  if (!m.figure && !m.figN && m.volT < 0.35 && m.cmd.cabre && m.volD > 0.55) this.figurer(m);
  else if (m.figure && !m.projete && m.figN === 1 && m.figT > m.figD * 0.6 && m.volD - m.volT > 0.62 && (front || m.ia && this.alea() < 0.03)) m.figN = 1.5; // deuxième figure demandée, dès la fin de la première
  if (m.figure) { m.figT += dt; if (m.figN === 1.5 && m.figT >= m.figD) { this.figurer(m); m.figN = 2; } }
  if (m.z > 0) return;
  m.z = m.vz = 0; m.vol = false; m.cabre = 0; m.dejaCabre = false; m.cabreT = 0; m.cabreRepos = 0.4;
  if (m.projete) { m.projete = false; m.figure = null; m.fantomeT = this.bataille ? 0 : 1.2; this.evt('atterrir', m, 'projete'); }
  else if (m.figure) { m.figures++; this.charger(m, POUVOIR.figure); m.mini = !(m.turboT > 1.1); m.turboT = Math.max(m.turboT, 1.1); this.evt('figure', m, (m.figN === 2 ? 'double:' : '') + m.figure); this.marquer(m, m.figN === 2 ? 'double' : 'figure'); m.figure = null; } else this.evt('atterrir', m); m.figN = 0;
};

Course.prototype.piloterIA = function (m, dt) {
  if (this.bataille) return this.piloterBataille(m, dt);
  var P = this.piste, ia = m.ia, c = m.cmd, v = Math.max(m.v, 4), G = this.grip, i;
  if (m.racc) { var S = lieuDe(m), va = 60, q; c.cabre = false; for (q = 0; q < 70; q += 7) va = Math.min(va, Math.sqrt(Math.pow(P.vitesseMax(S + q, G * 0.75), 2) + 26 * Math.max(0, q - 5))); c.dir = borner((P.val(P.courbure, S + v * 0.08) * v + (borner(-m.d * 0.07, -0.2, 0.2) - m.phi) * 3.2) / Math.min(REGLES.virageMax, G / v), -1, 1); c.gaz = m.v < va ? 1 : 0; c.frein = m.v > va + 1.5 ? 1 : 0; return; }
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
  if (m.deltaT > 0) c.cabre = m.phase % 2 < 1;
  if (!m.objet && !m.bouclier) for (i = 0; i < this.bonus.length; i++) {
    var b = this.bonus[i];
    if (!b.actif) continue;
    var eb = (b.s - (m.dist % P.L) + 2 * P.L) % P.L;
    if (eb < 90 && Math.abs(b.d - m.d) < 3.5 && Math.abs(kAv) < 0.012) {
      cible = b.d;
      if (ia.cabreIci !== b.groupe) { ia.cabreIci = b.groupe; ia.tente = this.alea() < 0.34; }
      if (ia.tente && eb < v * 0.75) c.cabre = true;
      break;
    }
  }
  for (i = 0; i < this.bandes.length; i++) { var bn = this.bandes[i], en = ((bn.s - m.dist) % P.L + P.L) % P.L; if (en < 70 && en > 1) { if (ia.bandeIci !== bn.i) { ia.bandeIci = bn.i; ia.fonce = this.alea() < 0.6; } if (ia.fonce) cible = bn.d; } }
  if (this.boss.etat === 'actif') this.boss.tirs.forEach(function (x) { var e = ((x.s - m.dist) % P.L + P.L) % P.L; if (e < v * 1.6 && Math.abs(x.d - cible) < 2.6 && ia.talent > 0.92) cible = x.d + (x.d > 0 ? -3 : 3); });
  if (P.racc) { var er2 = ((P.racc.a - m.dist) % P.L + P.L) % P.L; if (er2 < 50 && ia.raccIci !== m.tour) { ia.raccIci = m.tour; ia.coupe = this.alea() < 0.14 * this.niveau; } if (ia.coupe && ia.raccIci === m.tour && (er2 < 50 || er2 > P.L - 24)) cible = P.racc.c * (P.demi + 0.4); }
  if (m.pouv >= 1 && !m.fini) { ia.powT = (ia.powT === undefined ? 4 + this.alea() * 14 : ia.powT) - dt; if (ia.powT <= 0 && Math.abs(kAv) < 0.012) { this.pouvoir(m); ia.powT = undefined; } }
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
      if ((m.objet !== 'turbo' || Math.abs(kAv) < 0.006) && !m.vol && !m.rampe && (m.objet !== 'missile' || m.place > 1)) { this.utiliser(m); ia.objT = 3; }
    }
  } else ia.objT = 4 + this.alea() * 7;
};

Course.prototype.avancer = function (dt) {
  var P = this.piste, R = REGLES, L = P.L, i, j, m, self = this;
  this.t += dt;
  if (this.phase === 'attente') { this.motos.forEach(function (m) { m.gazT = m.cmd.gaz > 0.1 ? m.gazT + dt : 0; }); return; }
  this.tete = 0; this.motos.forEach(function (m) { if (m.humain && !m.absent && m.dist > self.tete) self.tete = m.dist; });
  this.depart += dt;
  for (i = 0; i < this.motos.length; i++) {
    m = this.motos[i];
    var c = m.cmd, avant = m.dist;
    if (m.ia || m.fini) {
      if (!m.ia) m.ia = { talent: 0.9, voie: 0, voieT: 0, objT: 0, cabreIci: -1 };
      this.piloterIA(m, dt);
    }
    if (!m.fini) this.charger(m, dt / (m.ia ? POUVOIR.pleinIA : POUVOIR.plein) * (this.bataille ? m.spectre ? 0 : 1.6 : 1)); if (m.powT > 0 && m.powT <= dt) this.evt('pouvoirFin', m, m.powK);
    ['powT', 'peurT', 'deltaT', 'alerteT', 'turboT', 'huileT', 'freinT', 'boueT', 'gommeT', 'fumeeT', 'obsT', 'fantomeT', 'flashT', 'cabreRepos', 'treve'].forEach(function (k) { if (m[k] > 0) m[k] = Math.max(0, m[k] - dt); });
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
    var plane = m.deltaT > 0 || m.z > 0 && !m.vol && !m.rampe; // sous le delta-plane, jusqu'au repli de l'aile
    var veut = c.cabre && m.v > R.cabreVmin && m.cabreRepos <= 0 && !m.fini && !m.vol && !plane && !m.boucle;
    if (veut && m.cabreT < R.cabreMax) {
      if (!m.dejaCabre) { m.dejaCabre = true; this.evt('cabre', m); }
      m.cabreT += dt;
      m.cabre += (R.cabreAngle - m.cabre) * Math.min(1, dt * 7);
    } else {
      if (m.dejaCabre) { m.dejaCabre = false; m.cabreRepos = R.cabreRepos; m.cabreT = 0; }
      if (m.cabre > 0) { m.cabre -= dt * 1.9; if (m.cabre <= 0) { m.cabre = 0; if (m.v > 5 && !m.vol && !m.rampe) this.evt('retombe', m); } }
    }
    // Vitesse
    var vmax = R.vmax, acc = R.accel, sol = !m.vol && !plane && !m.rampe && !m.boucle && m.cabre < 0.1 && m.huileT <= 0;
    if (m.depF > 0) { m.depF -= dt; if (c.gaz > 0.1) this.departParfait(m); }
    m.retard = m.humain && !m.fini && this.pouce ? borner((this.tete - m.dist - POUCE.debut) / (POUCE.plein - POUCE.debut), 0, 1) : 0; 
    this.aspirer(m, dt, plane); if (m.humain && !m.fini) this.deraper(m, dt, sol); else m.der = 0; var gripM = this.grip * (m.der ? DERAPE.tour : 1);
    if (m.dejaCabre && m.cabreT > 1.5 && !m.roueT) { m.roueT = 1; this.marquer(m, 'roue'); } else if (!m.dejaCabre) m.roueT = 0;
    if (m.turboT > 0) { vmax *= 1.3; acc += 17; }
    if (m.freinT > 0) vmax *= 0.5; else if (m.gommeT > 0) vmax *= 0.56;
    if (plane) { vmax *= 1.12; acc += 9; } if (m.peurT > 0) vmax *= 0.55; if (m.powT > 0 && m.powK === 'barnabe') { vmax *= 1.08; acc += 5; } var S = lieuDe(m);
    var gaz = (m.turboT > 0 || plane) && !c.frein ? 1 : c.gaz, v0 = m.v; if (m.caleT > 0) { m.caleT -= dt; gaz = 0; m.turboT = 0; m.v *= 1 - Math.min(1, dt * 6); }
    if (!m.ia && this.aide.freinAuto && !m.fini && !plane) {
      var lim = 200;
      for (var a = 0; a < 70; a += 10) {
        var vc = P.vitesseMax(S + a, gripM * this.aide.freinAuto);
        lim = Math.min(lim, Math.sqrt(vc * vc + 2 * 15 * a));
      }
      if (m.v > lim) { gaz = 0; m.v -= 12 * dt; }
    }
    if (m.der) { var vg = Math.min(P.vitesseMax(S + 6, this.grip * 1.12), R.vmax); m.v += (m.v > vg * 1.15 ? -R.frein * 0.85 : m.v > vg ? -DERAPE.frein : c.gaz > 0.1 ? 2 : -2) * dt; } // la glisse garde la vitesse du virage, et ne freine fort que si l'on arrive bien trop vite
    else if (c.frein) m.v -= R.frein * dt;
    else if (gaz > 0 && m.v < vmax) m.v += acc * gaz * (1 - Math.pow(m.v / vmax, 2.2)) * dt;
    else m.v -= (R.roueLibre + R.trainee * m.v) * dt;
    if (m.v > vmax) m.v -= (m.v - vmax) * Math.min(1, 2.2 * dt);
    if (m.boucle) m.v = Math.max(LOOPING.v, m.v + (LOOPING.vise - m.v) * Math.min(1, dt * 4)); if (!plane) m.v -= P.val(P.pente, S) * 4 * dt; if (m.vol) m.v = Math.max(m.v, v0 - 2 * dt);
    if (m.huileT > 0) m.v -= m.v * 0.22 * dt;
    if (m.v < 0.15 && gaz <= 0) m.v = 0;
    m.v = Math.max(0, m.v);
    m.accel += ((m.v - v0) / dt - m.accel) * Math.min(1, dt * 8);
    // Direction
    var consigne = c.dir;
    if (m.huileT > 0) consigne = consigne * 0.35 + Math.sin(m.huileT * 11 + m.phase) * 0.55 * Math.min(1, m.huileT); if (m.peurT > 0) consigne += Math.sin(this.t * 31 + m.phase) * 0.16;
    m.dir += (consigne - m.dir) * Math.min(1, dt * 7.5);
    var omega = m.v < 0.5 ? 0 : Math.min(R.virageMax * Math.min(1, m.v / 5), gripM / Math.max(m.v, 1));
    var autorite = 1 - 0.5 * (m.cabre / R.cabreAngle);
    var k = P.val(P.courbure, S), lacet = m.dir * omega * autorite;
    if (!m.ia) {
      var suivi = k * m.v * this.aide.suivi;
      lacet = borner(lacet + suivi, -omega * 1.12, omega * 1.12);
      m.phi -= m.phi * this.aide.redresse * dt;
    }
    var ds = m.v * Math.cos(m.phi) / Math.max(0.4, 1 - k * m.d);
    if (m.vol) { lacet = k * ds + m.dir * 0.16; m.phi -= m.phi * 1.6 * dt; }
    else if (plane) { lacet = k * ds + m.dir * 0.5; m.phi -= m.phi * 1.5 * dt; m.phi = borner(m.phi, -0.24, 0.24); }
    m.phi = borner(m.phi + (lacet - k * ds) * dt, -0.9, 0.9);
    m.d += m.v * Math.sin(m.phi) * dt;
    this.rouler(m, ds * dt * (1 + this.pouce * m.retard)); var tenu = P.boucle && !m.racc && this.guiderVoie(m, dt); if (m.boucle) { m.lean += (borner(m.dir * 0.4, -0.4, 0.4) - m.lean) * Math.min(1, dt * 9); continue; } if (m.racc) { m.lean += (borner(Math.atan(lacet * m.v / 9.81), -0.88, 0.88) - m.lean) * Math.min(1, dt * 9); m.assiette *= 1 - Math.min(1, dt * 9); continue; }
    if (P.racc && !m.vol && !plane && !m.rampe && !m.fini && this.entrerRacc(m)) continue;
    // Rampes et sauts
    var pas = m.dist - avant, cibleA = 0;
    if (plane) this.survoler(m, dt);
    else if (m.vol) { this.voler(m, dt); m.d = borner(m.d, -P.demi + 0.4, P.demi - 0.4); }
    else if (m.rampe) {
      var u = m.dist - m.rampeS, bord = Math.abs(m.d - m.rampe.d) > RAMPE.w + 0.25;
      if (u > RAMPE.l && m.rampe.delta) { m.z = hauteurRampe(u); m.vz = 5; this.planer(m, DELTA.duree * 0.8); }
      else if (u > RAMPE.l || bord) { m.z = hauteurRampe(u); this.decoller(m, bord ? 1.5 : borner(m.v * 0.215, R.volMin, R.volMax)); if (!bord && (c.cabre || m.cabre > 0.15) && !m.fini) this.figurer(m); }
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
    if ((this.aide.bords && m.humain || this.bataille) && !m.fini && !m.vol && !plane) {
      var lim = (this.bataille ? this.largeurArene() - 0.6 : P.demi) - 0.5, cote = m.d < 0 ? -1 : 1; m.bordC = 0;
      if (Math.abs(m.d) >= lim) {
        m.d = cote * lim; if (m.phi * cote > 0) m.phi = -cote * 0.015; m.bordT = 0.16; m.bordS = cote;
      }
      if (m.bordT > 0) {
        m.bordT -= dt; m.bordC = m.bordS;
        if (m.v > R.bordMini) m.v = Math.max(R.bordMini, m.v - (this.bataille ? 10 : 23) * dt);
        if (this.t - m.bordE > 0.36 && m.v > 2) { m.bordE = this.t; this.evt('bord', m, m.bordS); }
      }
    }
    var angle = m.vol ? 0 : plane ? m.dir * 0.62 : Math.atan(lacet * m.v / 9.81); if (plane) m.assiette += (borner(m.vz * 0.05, -0.25, 0.25) - m.assiette) * Math.min(1, dt * 5);
    m.lean += (borner(angle, -0.88, 0.88) - m.lean) * Math.min(1, dt * 9); m.derA += (m.der * Math.min(1, 0.45 + m.derT) - m.derA) * Math.min(1, dt * 7);
    // Tours
    var tour = Math.floor(m.dist / L); if (this.bataille) m.tour = tour;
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
      if (m.z < 0.3 && this.t - m.bandeE > 1) for (j = 0; j < this.bandes.length; j++) { var bd = this.bandes[j], es = ((m.dist - bd.s) % L + L) % L; if (es < BANDE.l && Math.abs(bd.d - m.d) * P.voie(m.dist).k < BANDE.w + 0.3) { m.bandeE = this.t; m.mini = !(m.turboT > BANDE.t); m.turboT = Math.max(m.turboT, BANDE.t); this.evt('bande', m); this.marquer(m, 'bande'); break; } }
      for (j = 0; j < this.bonus.length; j++) {
        var b = this.bonus[j];
        if (!b.actif) continue;
        var e = b.s - sA; if (e < 0) e += L;
        if (e <= av + 1.2 && Math.abs(b.d - m.d) < 1.55 && (m.cabre > 0.22 || m.z > 0.7 || this.bataille && m.z < 1.5 && Math.abs(b.d) < this.largeurArene() && !m.objet) && m.z < 4.4) {
          b.actif = false; b.t = this.bataille ? BATAILLE.retour : R.bonusRetour;
          var o = this.tirerObjet(m);
          if (o === 'bouclier') { if (m.bouclier) o = 'turbo'; else { m.bouclier = true; m.bouclierT = R.bonusDuree; } }
          this.charger(m, POUVOIR.bonus); if (o !== 'bouclier') { m.objet = o; m.objetT = R.bonusDuree; }
          this.evt('bonus', m, o);
        }
      }
      if (this.glisse && m.z < 0.4 && this.t - m.mareE > 0.7) for (j = 0; j < this.mares.length; j++) { var ma = this.mares[j], em = ma.s - sA; if (em < -L / 2) em += L; if (em > -ma.r && em <= av + ma.r && Math.abs(ma.d - m.d) < ma.r + 0.2) { m.mareE = this.t; if (this.meteo === 'etoiles') this.charger(m, 0.04); else { m.v *= 0.955; if (!invincible(m)) m.phi += (this.alea() - 0.5) * 0.09; } this.evt('mare', m, this.meteo); break; } }
      if (m.z < 0.95 && m.obsT <= 0 && m.fantomeT <= 0) for (j = 0; j < this.obstacles.length; j++) {
        var ob = this.obstacles[j]; if (!ob.actif) continue;
        var eo = ob.s - sA; if (eo < -L / 2) eo += L;
        if (eo > -0.9 && eo <= av + 0.9 && Math.abs(ob.d - m.d) < ob.r + 0.34) { this.heurter(m, ob); break; }
      }
      if (m.z < 0.5 && !m.spectre && !(m.protegeT > 0)) for (j = 0; j < this.flaques.length; j++) {
        var f = this.flaques[j];
        if (f.t <= 0 || (f.de === m && (this.bataille ? true : f.t > 28.5)) || m.fantomeT > 0) continue;
        var ef = ((f.dist - m.dist) % L + L) % L; if (ef > L / 2) ef -= L;
        if (Math.abs(ef) < 1.6 && Math.abs(f.d - m.d) < 1.25) { f.t = 0; if (invincible(m)) continue; m.huileT = 1.5; this.evt('glisse', m, f.banane ? 'banane' : ''); if (this.bataille) this.crever(m, f.de, f.banane ? 'banane' : 'huile'); }
      }
    }
    if (Math.abs(m.d) > P.demi + 0.15 && !plane && !tenu) { // sur un pont, pas de marge : on passe par-dessus la rambarde
      var pont = P.surPont(m.dist) > 0; if (!pont && Math.abs(m.d) <= P.demi + R.marge) continue;
      if (m.ia && m.fini) { m.d = 0; m.phi = 0; } else this.sortie(m, pont ? 'pont' : '');
    }
  }
  this.guider(dt); if (this.bataille) this.animerBataille(dt); this.animerObstacles(dt); this.animerBoss(dt); if (this.phase === 'attente') return;
  // Contacts entre motos
  for (i = 0; i < this.motos.length; i++) for (j = i + 1; j < this.motos.length; j++) {
    var A = this.motos[i], B = this.motos[j];
    if (A.resetT > 0 || B.resetT > 0 || A.fantomeT > 0 || B.fantomeT > 0 || Math.abs(A.z - B.z) > 0.9 || A.racc !== B.racc || A.boucle !== B.boucle || A.spectre || B.spectre || A.protegeT > 0 || B.protegeT > 0) continue;
    var ds2 = A.boucle ? A.bu - B.bu : ((A.dist - B.dist) % L + L) % L; if (ds2 > L / 2) ds2 -= L;
    var kv = P.boucle ? P.voie(lieuDe(A)).k : 1, dd = (A.d - B.d) * kv;
    var gA = invincible(A), gB = invincible(B), large = (A.powT > 0 && A.powK === 'barnabe') || (B.powT > 0 && B.powK === 'barnabe') ? 0.9 : gA || gB ? 0.45 : 0;
    if (gA !== gB && !A.boucle && Math.abs(ds2) < 2 + large && Math.abs(dd) < 0.95 + large) { var vi = gA ? B : A, po = gA ? A : B; if (!vi.vol) { this.projeter(vi); if (this.bataille && po.powK !== 'tigrou') this.crever(vi, po, 'pouvoir'); vi.d = borner(vi.d + (vi.d >= po.d ? 1 : -1) * 0.6, -P.demi + 0.6, P.demi - 0.6); this.evt('bouscule', vi, po); } continue; }
    if (Math.abs(ds2) < 2 && Math.abs(dd) < 0.95) {
      var pousse = (0.95 - Math.abs(dd)) * 0.5 * (dd >= 0 ? 1 : -1);
      A.d += pousse / kv; B.d -= pousse / kv;
      if (Math.abs(ds2) > 1.1 && Math.abs(A.v - B.v) > 1) {
        var arr = ds2 < 0 ? A : B, dev = ds2 < 0 ? B : A;
        if (this.bataille && arr.v - dev.v > (arr.turboT > 0 ? BATAILLE.elan : BATAILLE.choc)) this.crever(dev, arr, 'choc'); if (arr.v > dev.v) { var q = (arr.v - dev.v) * 0.5; arr.v -= q; dev.v += q * 0.5; }
      }
      if (!(A.choc > this.t - 1.6)) { A.choc = B.choc = this.t; this.evt('choc', A, B); this.evt('choc', B, A); }
    }
  }
  this.bonus.forEach(function (b) { if (!b.actif && (b.t -= dt) <= 0) b.actif = true; });
  this.obstacles.forEach(function (o) { if (o.vol) o.vol.t += dt; if (!o.actif && (o.t -= dt) <= 0) { o.actif = true; o.vol = null; } });
  this.flaques = this.flaques.filter(function (f) { return (f.t -= dt) > 0; });
  this.classer();
  this.motos.forEach(function (m) { // dépassement, pour les provocations
    if (m.place < m.avantP && self.depart > 8 && self.t - m.depT > 22 && !m.fini) { m.depT = self.t; self.evt('depasse', m, self.ordre[m.place]); }
    m.avantP = m.place;
  });
  // Fin : tous les joueurs arrivés, ou 60 s après le premier
  var restent = this.motos.filter(function (m) { return m.humain && !m.fini && !m.absent; }).length;
  if (this.phase === 'course' && this.motos.some(function (m) { return m.humain; })) {
    this.compte = this.finHumain ? Math.max(0, 60 - (this.depart - this.finHumain)) : 0;
    if (!restent || (this.finHumain && this.compte <= 0)) { this.phase = 'finie'; self.evt('fin', null); }
  }
};

if (typeof module !== 'undefined') module.exports = { ASPI: ASPI, POUCE: POUCE, DEPART: DEPART, DERAPE: DERAPE, STYLE: STYLE, RYTHMES: RYTHMES, BANDE: BANDE, LOOPING: LOOPING, lieuDe: lieuDe, invincible: invincible, POUVOIRS: POUVOIRS, POUVOIR: POUVOIR, METEO: METEO, meteoDe: meteoDe, BOSS: BOSS, DELTA: DELTA, RAMPE: RAMPE, hauteurRampe: hauteurRampe, Course: Course, REGLES: REGLES, BONUS: BONUS, POINTS: POINTS, borner: borner, AIDES: AIDES };
