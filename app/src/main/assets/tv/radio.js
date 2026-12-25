// Radio Plein Gaz : Coco Décibel choisit les morceaux et commente la course (répliques enregistrées, voir voix.js)
var COCO = '<svg viewBox="0 0 120 120" aria-hidden="true"><g stroke="#2a1233" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M60 18c-6-14 4-20 8-10 4-12 16-6 8 6" fill="#ffcf2e"/><path d="M22 116c-4-34 4-52 38-52s42 18 38 52z" fill="#19c0c9"/><path d="M40 116c0-24 8-34 20-34s20 10 20 34z" fill="#ffcf2e"/><circle cx="60" cy="48" r="33" fill="#ff5fa2"/><path d="M36 46a13 13 0 1 1 25-4 13 13 0 1 1 25 4c0 12-10 16-25 16s-25-4-25-16z" fill="#fffaf0"/><circle class="oe" cx="50" cy="43" r="4.5" fill="#2a1233"/><circle class="oe" cx="73" cy="43" r="4.5" fill="#2a1233"/><path d="M28 52C24 10 96 10 92 52" fill="none" stroke-width="9"/><path d="M28 52C24 10 96 10 92 52" fill="none" stroke="#8f4fe0" stroke-width="4"/><rect x="17" y="42" width="16" height="26" rx="7" fill="#8f4fe0"/><rect x="87" y="42" width="16" height="26" rx="7" fill="#8f4fe0"/><g class="bas"><path d="M50 62c4 12 18 12 22 0z" fill="#e06a10"/></g><path d="M46 56c2-10 28-10 30 0 0 8-8 12-10 20-4-10-20-10-20-20z" fill="#ff9a24"/><path d="M98 104 78 84" stroke-width="7"/><circle cx="75" cy="81" r="8" fill="#c9d2dc"/></g></svg>';
var RADIO = (function () {
  var GOUTS = { corniche: ['sable', 'brise', 'gaz'], foret: ['hairpin', 'hijinks', 'banane'], canyon: ['fuego', 'bone', 'gaz'], neige: ['guirlandes', 'acier'], nuit: ['winner', 'banane', 'hijinks'], ferme: ['gaz', 'hijinks', 'brise'], jungle: ['banane', 'sable', 'fuego'], falaises: ['acier', 'brise', 'gaz'], volcan: ['bone', 'fuego', 'acier'], espace: ['winner', 'banane', 'hijinks'] };
  var octets = null, octets2 = null, demande = false, file = [], parle = null, muet = 0, vus = {}, passes = [], tete = 99, theme = '', prochaine = 30, premier = true, fini = 0, tFini = 0, connus = {};
  function active() { return reglage.musique === 'radio'; }
  function ouvrir() { if (demande) return; demande = true; fetch('/lib/radio/voix.bin').then(function (r) { return r.arrayBuffer(); }).then(function (b) { octets = b; }).catch(function () { demande = false; }); fetch('/lib/radio/bataille.bin').then(function (r) { return r.arrayBuffer(); }).then(function (b) { octets2 = b; }).catch(function () {}); }
  function titre() { // morceau choisi selon le circuit, sans repasser les quatre derniers
    var G = Math.random() < 0.72 ? GOUTS[theme] || [] : [], L = MORCEAUX.map(function (m) { return m.id; }).filter(function (i) { return passes.indexOf(i) < 0; }), Q = L.filter(function (i) { return G.indexOf(i) >= 0; }), id = (Q.length ? Q : L)[Math.floor(Math.random() * (Q.length || L.length))]; passes.push(id); if (passes.length > 4) passes.shift(); dire('titre:' + id, 2, 25, etat === 'charge' || etat === 'course' ? 7 : 2.5); return id;
  }
  function dire(cle, prio, limite, delai) { // prio : 0 blague, 1 ordinaire, 2 important, 3 tout de suite
    if (!active() || !VOIX[cle]) return; ouvrir(); if (prio === 3) file = file.filter(function (x) { return x.p === 3 || /^titre/.test(x.k); }); file = file.filter(function (x) { return x.k !== cle; }); file.push({ k: cle, p: prio, t: limite || 4, d: delai || 0 });
  }
  function jouer(x) {
    var V = VOIX[x.k], i = Math.floor(Math.random() * V.length); if (V.length > 1 && vus[x.k] === i) i = (i + 1) % V.length; vus[x.k] = i; var v = V[i]; parle = { reste: v[2] / 1000 + 0.15, p: x.p }; muet = 0; montrer(v[3]);
    var o = v[4] ? octets2 : octets; if (o) SON.parler(o.slice(v[0], v[0] + v[1]), v[2] / 1000);
  }
  function calques() { // corps, bec du bas, bec du haut : chaque calque bouge sans être redessiné
    var i = COCO.indexOf('<g class="bas">'), j = COCO.indexOf('</g>', i) + 4, d = COCO.slice(0, COCO.indexOf('>', COCO.indexOf('<g ')) + 1), f = '</g></svg>'; return COCO.slice(0, i) + f + d.replace('<svg ', '<svg class="bas" ') + COCO.slice(i, j).replace(' class="bas"', '') + f + d + COCO.slice(j);
  }
  function montrer(t) { var d = $('radio'); if (!d.firstChild) d.innerHTML = '<div class="coco">' + calques() + '</div><div class="onde"><small>Radio Plein Gaz</small><p></p></div>'; d.querySelector('p').textContent = t; d.classList.add('on'); }
  function cacher() { $('radio').classList.remove('on'); }
  function maj(dt) {
    if (!active()) { if (parle || file.length) taire(); return; } muet += dt; tete += dt; if (fini) tFini += dt;
    if (parle && (parle.reste -= dt) <= 0) { parle = null; muet = 0; cacher(); }
    file.forEach(function (x) { if (x.d > 0) x.d -= dt; else x.t -= dt; }); file = file.filter(function (x) { return x.t > 0; });
    var P = file.filter(function (x) { return x.d <= 0; }).sort(function (a, b) { return b.p - a.p; })[0];
    if (P && (!parle || (P.p === 3 && parle.p < 3)) && (P.p >= 3 || muet > (etat !== 'course' ? P.p === 2 ? 0.9 : 4.5 : P.p === 2 ? 7 : 15))) { if (parle) SON.taireVoix(); file.splice(file.indexOf(P), 1); jouer(P); prochaine = 30 + Math.random() * 20; }
    else if (!parle && !file.length && etat === 'course' && course && course.phase === 'course' && !fini && muet > prochaine) { var q = Math.random(), d = course.ordre[course.ordre.length - 1]; prochaine = 30 + Math.random() * 20; dire(q < 0.7 ? 'blague' : q < 0.85 || course.ordre.length < 3 ? 'betes' : 'queue:' + d.pilote.perso.id, 1, 3); }
  }
  function taire() { file = []; parle = null; cacher(); SON.taireVoix(); }
  function ceder(d) { if (parle) cacher(); parle = null; muet = -d - 1; } // Coco laisse parler un pilote
  // Avant le départ : accueil, circuit, météo
  function preparer(c, meteo, bataille) { theme = c.theme; file = []; fini = 0; tFini = 0; tete = 0; vuGeste = {}; if (bataille) { dire('bataille', 3, 10); premier = false; return; } if (premier || Math.random() < 0.4) dire('accueil', 3, 6); premier = false; dire('lieu:' + theme, 2, 14, 0.5); if (meteo !== 'beau' || Math.random() < 0.4) dire('meteo:' + meteo, 2, 22, 1); }
  var vuGeste = {}; function geste(k, m, p) { if (m.humain && !vuGeste[k] && Math.random() < p) { vuGeste[k] = 1; dire(k, 1, 2.5); } } // une fois par course au plus
  function chance(m, p) { return Math.random() < (m && m.humain ? p : p * 0.3); }
  function evenement(e) {
    if (!active() || !e.moto) return; var m = e.moto, id = m.pilote.perso.id;
    switch (e.type) {
      case 'ballon': if (chance(m, 0.4)) dire('ballon', 1, 2); break; case 'elimine': dire('elimine', 2, 3); break; case 'revit': dire('revit', 2, 3); break; case 'retrecit': dire('retrecit', 3, 4); break;
      case 'departParfait': if (chance(m, 0.5)) dire('depart', 2, 2, 2.2); break; case 'cale': if (m.humain) dire('cale', 2, 2, 1.2); break;
      case 'aspiration': geste('aspiration', m, 0.4); break; case 'derapeOk': if (e.plus > 1) geste('derapage', m, 0.4); break; case 'style': if (e.plus.x >= 4 && e.plus.p >= 300) geste('style', m, 0.6); break;
      case 'depasse': if (m.place === 1 && tete > 15 && !fini) { tete = 0; dire('tete:' + id, 2, 3); } break;
      case 'missileTouche': if (chance(m, 0.85)) dire('missile:' + id, 2, 3); break;
      case 'sortie': if (chance(m, 0.5)) dire('chute:' + id, 1, 2.5); break;
      case 'figure': if (chance(m, 0.35)) dire('figure:' + id, 1, 2.5); break;
      case 'pouvoir': if (!connus[id] || chance(m, 0.6)) { connus[id] = 1; dire('pouvoir:' + id, 2, 3); } break;
      case 'raccourci': if (chance(m, 0.8)) dire('raccourci', 2, 4); break;
      case 'boss': dire('boss:' + theme, 3, 5); break; case 'bossKo': dire('bossko', 3, 5); break; case 'bossTouche': if (chance(m, 0.6)) dire('bosstouche', 2, 3); break;
      case 'delta': if (!m.ailes && chance(m, 0.3)) dire('delta', 1, 3); break; case 'echange': dire('echange', 2, 4); break;
      case 'fumee': case 'gomme': case 'boue': if (chance(m, 0.6)) dire(e.type, 1, 3); break;
      case 'choc': if (chance(m, 0.07)) dire('choc', 1, 2); break; case 'obstacle': if (chance(m, 0.16)) dire(e.plus && e.plus.vivant ? 'betes' : 'obstacle', 1, 2.5); break;
      case 'tour': if (m.tour + 1 === course.tours && m.place === 1) dire('dernier', 3, 5); break;
      case 'arrivee': if (!fini) { fini = 1; tFini = 0; dire('gagne:' + id, 3, 5); } else if (fini === 1 && tFini < 0.7) { fini = 2; dire('serre', 2, 8); } break;
    }
  }
  return { ceder: ceder, active: active, ouvrir: ouvrir, titre: titre, dire: dire, maj: maj, taire: taire, preparer: preparer, evenement: evenement, depart: function () { dire('go', 3, 5); }, parle: function () { return parle ? $('radio').querySelector('p').textContent : ''; }, passes: passes };
})();
