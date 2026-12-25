// Écrans, menus, boucle de jeu et affichage partagé
var RENDU = null, cam = null, camG = null, scG = null, monde = null, course = null, guidons = [], corps = [], vues = [], jetables = [];
var etat = 'accueil', pile = 0, focus = 0, dernier = 0, reste = 0, demoS = 0, camp = null, feux = 0, pause = false, enCharge = false, circuitCharge = -1;
var reglage = { tours: 3, ordi: 3, niveau: 'facile', aide: 'normale', qualite: 'auto', sens: 'normale', volume: 80, volMusique: 70, musique: 'radio', circuit: 0, coupe: 0, meteo: 'surprise', boss: 'oui', volRadio: 90, rythme: 'peu', pouce: 'leger', arene: 0 };
var NIVEAUX = { facile: 0.8, moyen: 0.91, fort: 1 }, SENS = { douce: 40, normale: 31, vive: 23 };
var LIBELLES = {
  tours: { nom: 'Nombre de tours', vals: [1, 2, 3, 5] },
  ordi: { nom: 'Adversaires', vals: [0, 1, 2, 3], txt: { 0: 'Aucun' } },
  niveau: { nom: 'Force adverse', vals: ['facile', 'moyen', 'fort'], txt: { facile: 'Facile', moyen: 'Moyen', fort: 'Fort' } },
  aide: { nom: 'Niveau de jeu', vals: ['tresfacile', 'forte', 'normale', 'aucune'], txt: { tresfacile: 'Très facile', forte: 'Facile', normale: 'Normal', aucune: 'Expert' } }, // très facile : sortie de route impossible
  qualite: { nom: "Qualité d'image", vals: ['auto', 'haute', 'fluide'], txt: { auto: 'Automatique', haute: 'Haute', fluide: 'Fluide' } },
  sens: { nom: 'Sensibilité du guidon', vals: ['douce', 'normale', 'vive'], txt: { douce: 'Douce', normale: 'Normale', vive: 'Vive' } },
  volume: { nom: 'Volume des effets', vals: [0, 20, 40, 60, 80, 100], txt: { 0: 'Coupé' } },
  volMusique: { nom: 'Volume de la musique', vals: [0, 20, 40, 55, 70, 85, 100], txt: { 0: 'Coupé' } },
  volRadio: { nom: "Volume de l'animateur", vals: [0, 30, 50, 70, 90, 110], txt: { 0: 'Coupé' } },
  meteo: { nom: 'Météo', vals: ['surprise', 'beau', 'pluie', 'brouillard', 'nuit'], txt: { surprise: 'Surprise', beau: 'Beau', pluie: 'Pluie', brouillard: 'Brouillard', nuit: 'Nuit' } },
  rythme: { nom: 'Obstacles et bonus', vals: ['peu', 'moyen', 'beaucoup'], txt: { peu: 'Espacés', moyen: 'Moyens', beaucoup: 'Nombreux' } },
  pouce: { nom: 'Coup de pouce aux derniers', vals: ['non', 'leger', 'fort'], txt: { non: 'Non', leger: 'Léger', fort: 'Fort' } },
  boss: { nom: 'Boss', vals: ['oui', 'non'], txt: { oui: 'Oui', non: 'Non' } },
  musique: { nom: 'Bande son', vals: ['radio', 'alea'].concat(MORCEAUX.map(function (m) { return m.id; }), 'aucune'), txt: { radio: 'Radio Plein Gaz', alea: 'Surprise', aucune: 'Sans musique' } }
};
var TEMPS = { beau: 'Grand beau temps', pluie: 'Pluie, route glissante', neige: 'Tempête de neige', cendres: 'Pluie de braises', etoiles: 'Étoiles filantes', brouillard: 'Brouillard épais', nuit: 'Course de nuit' };
var NOMS_BOSS = { corniche: 'Canard Colosse', foret: 'Roi Champignon', canyon: 'Scorpion Disco', neige: 'Yéti Givré', nuit: 'Robot Survolté', ferme: 'Coq Géant', jungle: 'Serpent du Temple', falaises: 'Capitaine Pieuvre', volcan: 'Dragon Chamallow', espace: 'Soucoupe Mère' };
function posDe(m) { return m.s !== undefined ? m.s : lieuDe(m); } // sert aussi aux images du ralenti
MORCEAUX.forEach(function (m) { LIBELLES.musique.txt[m.id] = m.titre; });
var IMAGES = { perso: {}, visages: null }, TEXV = null;
var $ = function (id) { return document.getElementById(id); };

function lireStock(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v || d; } catch (e) { return d; } }
function ecrireStock(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
function duree(t) { if (!t) return '-'; var m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(2).replace('.', ','); }
function rangTxt(n) { return n === 1 ? 'er' : 'e'; }

var ICONES = {
  pouvoir: '<path d="M24 3l6 13 14 2-10 10 2 15-12-7-12 7 2-15L4 18l14-2z" fill="#ffcf2e"/>',
  turbo: '<path d="M27 4 9 27h12l-4 17 21-25H25z" fill="#ffcf2e"/>',
  bouclier: '<path d="M24 4 41 11v12c0 11-8 18-17 21C15 41 7 34 7 23V11z" fill="#46c8ff"/><path d="M24 11 34 15v8c0 7-5 11-10 13z" fill="#fff" stroke="none"/>',
  huile: '<path d="M24 4c8 11 13 17 13 25a13 13 0 0 1-26 0C11 21 16 15 24 4z" fill="#8f4fe0"/><path d="M17 29a7 7 0 0 0 6 7" stroke="#fff" fill="none"/>',
  frein: '<path d="M10 30a14 14 0 0 1 28 0z" fill="#5fc94a"/><path d="M36 27c6 0 8-9 3-11-5-1-7 5-4 11" fill="#a4e06a"/><path d="M14 30v7h6v-7M28 30v7h6v-7" fill="#a4e06a"/><circle cx="40" cy="20" r="1" fill="#2a1233"/>',
  gomme: '<path d="M7 30c-2-7 5-9 9-6 1-7 11-7 12 0 6-4 14 0 11 7 4 4 0 11-6 9-3 5-10 4-12 0-5 4-12 1-11-4-3-1-4-4-3-6z" fill="#ff8fd0"/><circle cx="31" cy="15" r="11" fill="#ffb8e2"/><path d="M25 12a7 7 0 0 1 5-4" stroke="#fff" fill="none"/>',
  fumee: '<path d="M12 38a8 8 0 0 1-2-16 9 9 0 0 1 12-10 10 10 0 0 1 17 6 8 8 0 0 1 0 16 8 8 0 0 1-9 5 8 8 0 0 1-10 1 9 9 0 0 1-8-2z" fill="#c9c4d8"/><path d="M17 25a5 5 0 0 1 8-3M27 32a5 5 0 0 0 8-2" fill="none"/>',
  boue: '<path d="M10 17c4-9 10-1 15-6s13 1 10 8 8 8 3 14-10 1-14 7-13 2-11-6-7-9-3-17z" fill="#a5663a"/><circle cx="40" cy="10" r="3.4" fill="#a5663a"/><circle cx="8" cy="39" r="3.6" fill="#a5663a"/>',
  missile: '<path d="M43 5c-12-1-20 4-26 12l-3 4 13 13 4-3c8-6 13-14 12-26z" fill="#ff5a3a"/><circle cx="31" cy="17" r="4.4" fill="#fff"/><path d="M17 17 6 19l-1 7 9-5zM31 31l-2 11-7 1 5-9z" fill="#ffcf2e"/><path d="M15 27c-6 1-9 6-10 16 10-1 15-4 16-10z" fill="#ff9a24"/>',
  delta: '<path d="M24 6 3 26c5-2 9-1 11 2 3-3 7-3 10 0 3-3 7-3 10 0 2-3 6-4 11-2z" fill="#46e0e8"/><path d="M24 6 14 28c3-3 7-3 10 0 3-3 7-3 10 0z" fill="#fff"/><path d="M24 28 17 41h14zM24 28v13" fill="none"/>',
  ballon: '<path d="M24 4c9 0 15 7 15 15 0 9-8 17-15 17S9 28 9 19C9 11 15 4 24 4z" fill="#ff4f9a"/><path d="M20 40l4-4 4 4z" fill="#ff4f9a"/><path d="M16 17a8 8 0 0 1 6-7" stroke="#fff" fill="none"/>',
  spectre: '<path d="M9 42V21a15 15 0 0 1 30 0v21l-5-4-5 4-5-4-5 4-5-4z" fill="#efe6ff"/><circle cx="18" cy="21" r="2.6" fill="#2a1233"/><circle cx="30" cy="21" r="2.6" fill="#2a1233"/><path d="M20 29q4 4 8 0" fill="none"/>',
  echange: '<path d="M5 17h21V9l15 12-15 12v-8H5z" fill="#ff5fa2" transform="translate(1 -7)"/><path d="M43 31H22v-8L7 35l15 12v-8h21z" fill="#19c0c9" transform="translate(0 0)"/>'
};
function icone(k) { return '<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#2a1233" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + ICONES[k] + '</g></svg>'; }

// ---------- Écrans ----------
var ELEMENTS = [];
function eclatSVG(t, coul, cl) { // nom dans un éclat de bande dessinée
  var d = '', k, n = 15; for (k = 0; k < n * 2; k++) { var a = k * Math.PI / n - 0.1, q = k % 2 ? 0.76 : 1 - (k % 4 ? 0 : 0.07); d += (k ? 'L' : 'M') + (100 + Math.cos(a) * 96 * q).toFixed(1) + ' ' + (50 + Math.sin(a) * 47 * q).toFixed(1); }
  return '<svg class="' + (cl || 'eclat') + '" viewBox="-4 -4 208 108" aria-hidden="true"><path d="' + d + 'Z" fill="' + coul + '" stroke="#2a1233" stroke-width="6" stroke-linejoin="round"/>' + texteSVG(t, 100, 63, Math.min(40, 230 / Math.max(4, t.length)), '#fff', 8) + '</svg>';
}
function texteSVG(t, x, y, px, coul, bord, plus) { return '<text x="' + x + '" y="' + y + '" font-family="Luckiest Guy" font-size="' + px + '" text-anchor="middle" fill="' + coul + '" stroke="#2a1233" stroke-width="' + bord + '" stroke-linejoin="round" paint-order="stroke"' + (plus || '') + '>' + esc(t) + '</text>'; }
function sticker(id, cl) { return '<img class="' + (cl || 'sticker') + '" src="/lib/avatars/' + id + '.webp?v=2" alt="">'; }
function visage(id) { var i = PERSOS.indexOf(persoDe(id)); return '<span class="visage" style="background-position:' + (i % 3 * 50) + '% ' + (Math.floor(i / 3) * 50) + '%"></span>'; }
function fondDe(p) { return 'background-image:linear-gradient(135deg,' + p.fond[0] + ',' + p.fond[1] + ')'; }
function enChoix() { return NET.presents().some(function (j) { return !j.avatar; }); }

function dessiner() { var rc = $('radio').classList; rc.toggle('droite', etat !== 'accueil' && etat !== 'course'); rc.toggle('releve', etat === 'charge');
  var gal = etat === 'accueil' && enChoix();
  document.body.className = etat === 'course' && !pause ? '' : 'menu e-' + (gal ? 'galerie' : etat);
  var h = '', E = $('ecran'); ELEMENTS = [];
  function bouton(id, t, s) { ELEMENTS.push({ id: id }); return '<div class="bouton" data-i="' + (ELEMENTS.length - 1) + '">' + t + (s ? '<small>' + s + '</small>' : '') + '</div>'; }
  function option(k) { var L = LIBELLES[k], v = reglage[k]; ELEMENTS.push({ id: 'opt', cle: k }); return '<div class="option' + (k === 'musique' ? ' large' : '') + '" data-i="' + (ELEMENTS.length - 1) + '"><span>' + L.nom + '</span><span class="val"><span>' + ((L.txt && L.txt[v]) || (/^vol/.test(k) ? v + ' %' : v)) + '</span></span></div>'; }
  if (gal) h = ecranGalerie();
  else if (etat === 'accueil') {
    h = '<div class="accueil"><div class="gauche"><svg class="titre' + (pile++ ? ' pose' : '') + '" viewBox="0 0 900 268" role="img" aria-label="Funny Riders"><defs><linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe45a"/><stop offset="1" stop-color="#ff9a24"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa8d0"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs>' +
      texteSVG('FUNNY', 300, 128, 152, 'url(#g1)', 26) + texteSVG('RIDERS', 540, 252, 152, 'url(#g2)', 26) + '</svg><div class="choix">' +
      bouton('unique', 'Course unique', 'Un circuit au choix') + bouton('champ', 'Championnat', '5 courses à la suite') + bouton('bataille', 'Bataille', 'Crevez les ballons des autres') + '<div class="duo">' + bouton('musique', 'Bande son', LIBELLES.musique.txt[reglage.musique]) + bouton('reglages', 'Réglages') + '</div></div>' + places() + '</div>' + borneQR() + '</div>';
  } else if (etat === 'unique' || etat === 'champ') {
    var ch = etat === 'champ', cp = ch ? reglage.coupe : Math.floor(reglage.circuit / 5);
    h = '<div class="tete"><h2>' + (ch ? 'Championnat' : 'Course unique') + '</h2><div class="coupes">' + COUPES.map(function (c, i) { return '<span class="coupe' + (i === cp ? ' sel' : '') + '" data-coupe="' + i + '">' + c.nom + '</span>'; }).join('') + '</div></div>';
    ELEMENTS.push({ id: ch ? 'coupe' : 'circuit' });
    h += '<div class="bornes">' + COUPES[cp].c.map(function (i, n) { return borneCircuit(CIRCUITS[i], i, ch, n); }).join('') + '</div><div class="reglages trois">' + ['tours', 'aide', 'ordi', 'niveau', 'meteo', 'boss'].map(option).join('') + '</div><div class="pied">' + bouton('go', ch ? 'Lancer le championnat' : 'Démarrer la course') + bouton('retour', 'Retour') +
      '<span class="aide">' + NET.presents().length + ' joueur' + (NET.presents().length > 1 ? 's' : '') + '</span></div>';
  } else if (etat === 'bataille') {
    h = '<div class="tete bat"><h2>Bataille</h2><p class="regle">3 ballons chacun, 3 manches. Missiles, bananes et chocs par l\'arrière les crèvent. Le dernier à en avoir gagne la manche.</p></div>'; ELEMENTS.push({ id: 'arene' });
    h += '<div class="bornes trio">' + CIRCUITS.slice(NB_COURSES).map(function (c, k) { return borneCircuit(c, NB_COURSES + k, false, 0, k === reglage.arene); }).join('') + '</div><div class="reglages ligne">' + ['ordi', 'niveau', 'meteo'].map(option).join('') + '</div><div class="pied">' + bouton('go', 'Lancer la bataille') + bouton('retour', 'Retour') + '<span class="aide">4 motos au plus, ordinateur compris</span></div>';
  } else if (etat === 'musique') h = ecranMusique(bouton);
  else if (etat === 'reglages') h = '<h2>Réglages</h2><div class="reglages un">' + ['rythme', 'pouce', 'volMusique', 'volRadio', 'volume', 'sens', 'qualite'].map(option).join('') + '</div><div class="pied">' + bouton('retour', 'Retour') + (CHG.duree ? '<span class="aide">Dernier chargement : ' + (CHG.duree[0] / 1000).toFixed(1).replace('.', ',') + ' s, dont décor ' + (CHG.duree[1] / 1000).toFixed(1).replace('.', ',') + ' s</span>' : '') + '</div>';
  else if (etat === 'charge') {
    var c = CIRCUITS[reglage.enCours]; h = '<div class="charge"><div class="equipe" style="--h:' + Math.min(14, (86 / Math.max(1, (reglage.equipe || []).length) + 2.4) / 1.36).toFixed(1) + 'rem">' + (reglage.equipe || []).map(function (p) { return sticker(p.perso.id); }).join('') + '</div><h2>' + c.nom + '</h2><p>' + (camp ? COUPES[camp.coupe].nom + ', course ' + (camp.etape + 1) + ' sur 5 : ' : '') + c.resume + '</p><p class="temps">' + (TEMPS[reglage.duJour] || '') + '</p><p class="etape"><i class="roue"></i><span id="etape">Construction du décor</span></p><div class="barre"><i id="barre"></i></div></div>';
  } else if (etat === 'course' && pause) {
    h = '<div class="pause"><h2>Pause</h2><p>' + (reglage.motif ? esc(reglage.motif) : 'La course est arrêtée pour tout le monde.') + '</p><div class="choix">' + bouton('reprendre', 'Reprendre') + option('musique') + bouton('recommencer', 'Recommencer la course') + bouton('quitter', 'Quitter vers le menu') + '</div></div><div class="petitqr">' + borneQR() + '</div>';
  } else if (etat === 'resultats') h = ecranResultats(bouton);
  else if (etat === 'podium') h = ecranPodium(bouton);
  E.innerHTML = h;
  focus = Math.min(focus, Math.max(0, ELEMENTS.length - 1)); viser();
}
function viser() { var L = $('ecran').querySelectorAll('.foc'), i; for (i = 0; i < L.length; i++) L[i].classList.remove('foc'); var f = ELEMENTS[focus]; if (!f) return; var n = f.id === 'circuit' || f.id === 'arene' ? $('ecran').querySelector('.borne.sel') : f.id === 'coupe' ? $('ecran').querySelector('.coupe.sel') : $('ecran').querySelector('[data-i="' + focus + '"]'); if (n) n.classList.add('foc'); }

function ecranGalerie() { // en direct pendant que chacun choisit sur son téléphone : le super pouvoir est écrit sur chaque carte, expliqué dès qu'un joueur la regarde
  var P = {}, R = NET.presents().filter(function (j) { return !j.avatar && persoDe(j.vise); }); NET.joueurs.forEach(function (j) { if (j && j.avatar) P[j.avatar] = j; }); var att = NET.presents().filter(function (j) { return !j.avatar; }).map(function (j) { return esc(j.nom); });
  return '<div class="galerie' + (R.length > 1 ? ' serre' : '') + '"><div><h2>Choisis ton avatar !</h2><div class="cartes">' + PERSOS.map(function (p) { var j = P[p.id]; return '<div class="perso' + (j ? ' pris' : '') + (R.some(function (x) { return x.vise === p.id; }) ? ' vise' : '') + '"><div class="fond" style="' + fondDe(p) + '"></div>' + sticker(p.id) + eclatSVG(p.nom.toUpperCase(), j ? '#ff4f6d' : '#ffb21f') + '<em class="pw">' + icone('pouvoir') + POUVOIRS[p.id].nom + '</em><span class="pastille">' + (j ? esc(j.nom) : 'Libre') + '</span></div>'; }).join('') + '</div></div><aside>' + (R.length ? R.slice(0, 2).map(function (j) { var w = POUVOIRS[j.vise]; return '<div class="regarde"><q>' + PHRASES[j.vise][3] + '</q>' + visage(j.vise) + '<span><span>' + esc(j.nom) + '</span><b>' + w.nom + '</b><span>' + w.texte + '</span></span></div>'; }).join('') : '<p class="bulle">Touchez un pilote sur le téléphone pour voir son super pouvoir</p>') + '<p class="attend">' + att.join(', ') + (att.length > 1 ? ' choisissent' : ' choisit') + '…</p>' + borneQR() + '</aside></div>';
}
function ecranMusique(bouton) {
  function carte(id, t, g, im) { ELEMENTS.push({ id: 'morceau', m: id }); return '<div class="disque' + (reglage.musique === id ? ' choisi' : '') + '" data-i="' + (ELEMENTS.length - 1) + '">' + im + '<span><b>' + t + '</b><small>' + g + '</small></span></div>'; }
  return '<h2>Bande son</h2><div class="disques">' + carte('radio', 'Radio Plein Gaz', 'Coco choisit et commente', '<div class="pochette p3">' + COCO + '</div>') + MORCEAUX.map(function (m) { return carte(m.id, m.titre, m.genre, '<img src="/lib/musique/' + m.id + '.webp" alt="">'); }).join('') + carte('alea', 'Surprise', 'Au hasard à chaque course', '<div class="pochette p1">?</div>') + carte('aucune', 'Sans musique', 'Juste les moteurs', '<div class="pochette p2"><i></i></div>') + '</div><div class="pied">' + bouton('retour', 'Retour') + '<span class="aide">OK pour garder. Le joueur 1 peut aussi changer de morceau sur son téléphone.</span></div>';
}
function places() {
  return '<div class="places">' + NET.joueurs.map(function (j, i) {
    var p = j && persoDe(j.avatar);
    return p ? '<div class="perso petit' + (j.la ? '' : ' off') + '"><div class="fond" style="' + fondDe(p) + '"></div>' + sticker(p.id) + '<span class="pastille">' + esc(j.nom) + '</span>' + (j.la ? (NET.hote() === j ? '<em>Menu</em>' : '') : '<em>Déconnecté</em>') + '</div>' : '<div class="perso petit vide"><div class="fond"></div><b>?</b><span class="pastille">Libre</span></div>';
  }).join('') + '</div>';
}
function borneQR() {
  var I = NET.info, ok = I && I.ip && I.https, url = ok ? 'http://' + I.ip + ':' + I.http + '/' : '';
  if (!ok) return '<div class="carteqr"><header>Pas de réseau</header><p style="padding:3rem 2rem">Connectez la TV au Wi-Fi, puis revenez sur cet écran.</p></div>';
  var q = QR.default(0, 'M'); q.addData(url); q.make(); var n = q.getModuleCount(), d = '', x, y;
  for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + 3) + ' ' + (y + 3) + 'h1v1h-1z';
  return '<div class="carteqr"><header>Scannez pour jouer !</header><svg viewBox="0 0 ' + (n + 6) + ' ' + (n + 6) + '" shape-rendering="crispEdges" role="img" aria-label="QR code de connexion"><path d="' + d + '" fill="#17120f"/></svg><p class="lien">' + url.replace('http://', '').replace(/\/$/, '') + '</p><p>Téléphone et TV sur le même Wi-Fi</p></div>';
}
var TRACES = CIRCUITS.map(function (c) { return new Piste(c); });
function traceSVG(P) {
  var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, i, d = ''; for (i = 0; i < P.N; i++) { x0 = Math.min(x0, P.x[i]); x1 = Math.max(x1, P.x[i]); z0 = Math.min(z0, P.z[i]); z1 = Math.max(z1, P.z[i]); }
  for (i = 0; i < P.N; i += 6) d += (i ? 'L' : 'M') + P.x[i].toFixed(0) + ' ' + P.z[i].toFixed(0);
  function t(c, l) { return '<path d="' + d + 'Z" fill="none" stroke="' + c + '" stroke-width="' + l + '" stroke-linejoin="round"/>'; }
  return '<svg viewBox="' + [x0 - 34, z0 - 34, x1 - x0 + 68, z1 - z0 + 68].map(Math.round).join(' ') + '" aria-hidden="true">' + t('#2a1233', 38) + t('#ffffff', 22) + '<circle cx="' + P.x[0].toFixed(0) + '" cy="' + P.z[0].toFixed(0) + '" r="24" fill="#ff4f6d" stroke="#2a1233" stroke-width="9"/></svg>';
}
function borneCircuit(c, i, champ, rang, choisi) {
  var P = TRACES[i], ch = '', k, T = THEMES[c.theme]; for (k = 1; k <= 5; k++) ch += '<i' + (k <= c.difficulte ? ' class="on"' : '') + '></i>';
  return '<div class="borne' + (champ || choisi || i < NB_COURSES && i === reglage.circuit ? ' sel' : '') + '" data-c="' + i + '" style="background-image:linear-gradient(180deg,' + T.ciel.zenith + ',' + T.ciel.milieu + ' 45%,' + T.sol.tons[0] + ' 46%,' + T.sol.tons[1] + ')">' + (champ ? '<span class="num">' + (rang + 1) + '</span>' : '') + '<b>' + c.nom + '</b>' + traceSVG(P) + '<span class="res">' + c.resume + '</span><div class="bas"><span>' + (P.L / 1000).toFixed(1).replace('.', ',') + ' km</span><span class="chev" role="img" aria-label="Difficulté ' + c.difficulte + ' sur 5">' + ch + '</span></div></div>';
}
function ecranResultats(bouton) {
  if (reglage.resultats[0].bataille) return '<div><h2>' + CIRCUITS[reglage.enCours].nom + '</h2><table><tr><th>Place</th><th>Pilote</th><th>Manches gagnées</th><th>Ballons crevés</th><th>Points</th></tr>' + reglage.resultats.map(function (r) { return '<tr class="' + (r.humain ? '' : 'ordi') + (r.place === 1 ? ' or' : '') + '" style="--c:' + r.c + '"><td>' + r.place + '</td><td>' + visage(r.perso) + '<span class="nm">' + esc(r.nom) + '</span></td><td>' + r.gagnees + '</td><td>' + r.creves + '</td><td>' + r.points + '</td></tr>'; }).join('') + '</table><div class="pied">' + bouton('recommencer', 'Revanche !') + bouton('bataille', 'Changer d\'arène') + bouton('quitter', 'Menu') + '</div></div>';
  var R = reglage.resultats, t = '<div class="' + (PHOTO.cliche() ? 'avecphoto' : '') + '"><h2>' + CIRCUITS[reglage.enCours].nom + '</h2>' + (PHOTO.cliche() ? '<div class="polaroid" style="background-image:' + (reglage.cliche || (reglage.cliche = EFX.url(PHOTO.cliche()))) + '"><b>Photo-finish</b></div>' : '') + '<table><tr><th>Place</th><th>Pilote</th><th>Temps</th><th>Meilleur tour</th>' + (camp ? '<th>Style</th><th>Points</th><th>Total</th>' : '<th>Sorties</th><th>Style</th>') + '</tr>';
  R.forEach(function (r) { t += '<tr class="' + (r.humain ? '' : 'ordi') + (r.place === 1 ? ' or' : '') + '" style="--c:' + r.c + '"><td>' + r.place + '</td><td>' + visage(r.perso) + '<span class="nm">' + esc(r.nom) + '</span>' + (r.record ? '<small>' + (PHOTO.cliche() ? 'record' : 'record du tour') + '</small>' : '') + '</td><td>' + (r.fini ? duree(r.temps) : 'Non classé') + '</td><td>' + duree(r.meilleur) + '</td>' + (camp ? '<td>' + r.style + (r.beau ? '<em class="beau">Plus beau pilote, +' + PRIX_STYLE + '</em>' : '') + '</td><td>+' + (r.points + (r.beau ? PRIX_STYLE : 0)) + '</td><td>' + r.total + '</td>' : '<td>' + r.sorties + '</td><td>' + r.style + (r.beau ? '<em class="beau">Plus beau pilote</em>' : '') + '</td>') + '</tr>'; });
  t += '</table><div class="pied">';
  if (camp) t += bouton('suivante', camp.etape < 4 ? 'Course suivante : ' + CIRCUITS[COUPES[camp.coupe].c[camp.etape + 1]].nom : 'Voir le podium'); else t += bouton('recommencer', 'Rejouer') + bouton('unique', 'Changer de circuit');
  return t + bouton('quitter', 'Menu') + '</div></div>';
}
function ecranPodium(bouton) {
  var C = camp.classement, h = [14, 10, 7.5], ordre = [1, 0, 2];
  return '<h2 class="centre">Podium : ' + COUPES[camp.coupe].nom + '</h2><div class="podium">' + ordre.map(function (i) { var r = C[i]; return r ? '<div class="marche m' + i + '">' + sticker(r.perso) + '<div class="socle" style="--c:' + r.c + ';height:' + h[i] + 'rem"><b>' + esc(r.nom) + '</b><span>' + r.total + ' points</span></div></div>' : ''; }).join('') + '</div><p class="chic">' + (function () { var q = C.slice().sort(function (a, b) { return b.style - a.style; })[0]; return q && q.style ? visage(q.perso) + '<span>Plus beau pilote : <b>' + esc(q.nom) + '</b>, ' + q.style + ' points de style</span>' : ''; })() + '</p><p class="suite">' + C.slice(3).map(function (r, i) { return (i + 4) + 'e ' + esc(r.nom) + ' : ' + r.total; }).join(' &nbsp; ') + '</p><div class="pied">' + bouton('champ', 'Nouveau championnat') + bouton('quitter', 'Menu') + '</div>' + confettis(70);
}
function confettis(n) { var h = '<div class="confettis">', C = ['#ff4f9a', '#ffc21f', '#19c0c9', '#ff7a1c', '#8f4fe0', '#5fc94a']; for (var i = 0; i < n; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + C[i % 6] + ';animation-delay:-' + (Math.random() * 3).toFixed(2) + 's;animation-duration:' + (2 + Math.random() * 1.8).toFixed(2) + 's"></i>'; return h + '</div>'; }
function annoncer() { // pochette du morceau en cours, au départ
  if (RADIO.active()) return; // l'animateur s'en charge
  var m = MORCEAUX.filter(function (x) { return x.id === SON.enCours(); })[0], d = $('disque'); if (!m) return; d.innerHTML = '<img src="/lib/musique/' + m.id + '.webp" alt=""><span><small>' + m.genre + '</small><b' + (/[а-я]/i.test(m.titre) ? ' class="cyr"' : '') + '>' + m.titre + '</b></span>'; d.classList.add('on'); clearTimeout(annoncer.t); annoncer.t = setTimeout(function () { d.classList.remove('on'); }, 3800);
}
var infoT = 0;
function informer(t) { var i = $('info'); i.textContent = t; i.classList.add('on'); clearTimeout(infoT); infoT = setTimeout(function () { i.classList.remove('on'); }, 3200); }
function aller(e, f) { etat = e; focus = f || 0; dessiner(); direEcran(); }

// ---------- Commandes (télécommande, clavier ou téléphone du joueur 1) ----------
function touche(k) {
  SON.init(); SON.reprendre();
  if (etat === 'charge') return; if (intro) { if (k === 'ok' || k === 'retour') passerIntro(); return; } if (PHOTO.enCours()) { if (k === 'ok' || k === 'retour') PHOTO.passer(); return; }
  if (etat === 'course' && !pause) { if (k === 'retour' || k === 'ok' || k === 'pause') mettrePause(''); return; }
  if (k === 'pause') { if (etat === 'course') agir('reprendre'); return; }
  if (etat === 'accueil' && enChoix()) { // galerie : OK attribue un pilote au hasard à ceux qui hésitent
    if (k === 'ok') NET.presents().forEach(function (j) { if (!j.avatar) NET.choisir(j, NET.libre()); }); else if (k === 'retour' && window.TV) TV.quitter(); return;
  }
  var f = ELEMENTS[focus] || {}, dim = etat === 'unique' || etat === 'bataille' || etat === 'champ' || etat === 'musique', n = ELEMENTS.length;
  if (k === 'retour') {
    if (etat === 'accueil') { if (window.TV) TV.quitter(); } else if (etat === 'course') agir('reprendre'); else agir(etat === 'resultats' || etat === 'podium' ? 'quitter' : 'retour');
    return;
  }
  SON.effet(k === 'ok' ? 'ok' : 'menu');
  if (k === 'ok') { if (f.id === 'morceau') { choisirMorceau(f.m); dessiner(); informer('Bande son : ' + LIBELLES.musique.txt[f.m]); return; } if (f.id === 'opt') changer(f.cle, 1, true); else agir(f.id === 'circuit' || f.id === 'arene' || f.id === 'coupe' ? 'go' : f.id); return; }
  if (k === 'gauche' || k === 'droite') {
    var s = k === 'droite' ? 1 : -1;
    if (f.id === 'circuit') { reglage.circuit = (reglage.circuit + s + NB_COURSES) % NB_COURSES; dessiner(); }
    else if (f.id === 'arene') { var na = CIRCUITS.length - NB_COURSES; reglage.arene = (reglage.arene + s + na) % na; dessiner(); }
    else if (f.id === 'coupe') { reglage.coupe = (reglage.coupe + s + COUPES.length) % COUPES.length; dessiner(); }
    else if (f.id === 'opt') changer(f.cle, s);
    else if (dim || etat === 'resultats' || etat === 'podium') { focus = borner(focus + s, 0, n - 1); viser(); ecouter(); }
    return;
  }
  if (etat === 'musique') { var nm = n - 1; focus = k === 'bas' ? (focus + 4 < nm ? focus + 4 : nm) : f.id !== 'morceau' ? nm - 2 : focus >= 4 ? focus - 4 : focus; } // grille de 4 colonnes
  else focus = borner(focus + (k === 'bas' ? 1 : -1), 0, n - 1);
  viser(); ecouter();
}
function ordreMorceau(id) { for (var i = 0; i < ELEMENTS.length; i++) if (ELEMENTS[i].m === id) return i; return 0; }
function ecouter() { var f = ELEMENTS[focus]; if (etat === 'musique' && f && f.id === 'morceau') SON.musique(f.m); } // écoute immédiate
function choisirMorceau(id) { var av = reglage.musique; reglage.musique = id; sauver(); if (id === 'radio' && av !== 'radio') RADIO.dire('accueil', 3, 6); SON.musique(id, AUTO.test(id)); if (id !== 'radio') RADIO.taire(); }
var AUTO = /^(alea|radio)$/;
function direMusique(j) { j = j || NET.hote(); if (j) NET.envoyer(j, { t: 'musique', choix: reglage.musique, joue: SON.enCours(), liste: MORCEAUX.map(function (m) { return [m.id, m.titre, m.genre]; }) }); } // télécommande musicale du joueur 1
function changer(k, s, boucle) {
  var V = LIBELLES[k].vals, i = V.indexOf(reglage[k]) + s; i = boucle ? (i + V.length) % V.length : borner(i, 0, V.length - 1); reglage[k] = V[i];
  if (k === 'volume') { SON.volume(reglage.volume / 100); SON.fx('prise:turbo', 0); }
  if (k === 'volMusique') SON.volumeMusique(reglage.volMusique / 100);
  if (k === 'volRadio') { SON.volumeVoix(reglage.volRadio / 100); RADIO.dire('blague', 3, 3); }
  if (k === 'musique') { if (reglage.musique === 'radio') RADIO.dire('accueil', 3, 5); SON.musique(reglage.musique, AUTO.test(reglage.musique)); if (reglage.musique !== 'aucune') setTimeout(annoncer, 900); }
  if (k === 'qualite') { ecrireStock('ra_fluide', {}); QUAL.init(); }
  sauver(); dessiner();
}
function sauver() { ecrireStock('ra_reglages', { tours: reglage.tours, ordi: reglage.ordi, niveau: reglage.niveau, aide: reglage.aide, qualite: reglage.qualite, sens: reglage.sens, volume: reglage.volume, volMusique: reglage.volMusique, musique: reglage.musique, circuit: reglage.circuit, coupe: reglage.coupe, meteo: reglage.meteo, boss: reglage.boss, volRadio: reglage.volRadio, rythme: reglage.rythme, pouce: reglage.pouce, arene: reglage.arene }); }
function agir(id) {
  if (id === 'unique' || id === 'champ' || id === 'bataille') { camp = null; if (etat !== 'accueil') RADIO.taire(); finCourse(); aller(id); }
  else if (id === 'reglages') aller('reglages');
  else if (id === 'musique') { aller('musique'); focus = ordreMorceau(reglage.musique); viser(); ecouter(); }
  else if (id === 'retour') { if (etat === 'musique') SON.musique(reglage.musique); aller('accueil'); }
  else if (id === 'go') {
    if (!NET.presents().length) { informer("Connectez d'abord un téléphone avec le QR code de l'accueil."); SON.effet('refus'); return; }
    var pil = engages(etat === 'bataille');
    if (etat === 'champ') camp = { etape: 0, coupe: reglage.coupe, points: {}, style: {}, pilotes: pil };
    sauver(); lancer(camp ? COUPES[camp.coupe].c[0] : etat === 'bataille' ? NB_COURSES + reglage.arene : reglage.circuit, pil);
  } else if (id === 'reprendre') { pause = false; reglage.motif = ''; dernier = 0; dessiner(); direEcran(); }
  else if (id === 'recommencer') { if (etat === 'course') CHG.prevu = { i: reglage.enCours, choix: reglage.meteo, met: reglage.duJour }; pause = false; reglage.motif = ''; lancer(reglage.enCours, camp ? camp.pilotes : engages(reglage.enCours >= NB_COURSES)); }
  else if (id === 'suivante') { if (camp.etape < 4) { camp.etape++; lancer(COUPES[camp.coupe].c[camp.etape], camp.pilotes); } else { classerChampionnat(); PHOTO.souvenir(camp.classement.map(function (r) { return { nom: r.nom, perso: r.perso, c: r.c, info: r.total + ' points' }; }), COUPES[camp.coupe].nom, 'Championnat, ' + PHOTO.jour(), (function () { var q = camp.classement.slice().sort(function (a, b) { return b.style - a.style; })[0]; return q && q.style ? 'Plus beau pilote : ' + q.nom : ''; })()); RADIO.dire('podium', 3, 6); SON.effet('arrivee'); aller('podium'); var ch = persoDe(camp.classement[0].perso); setTimeout(function () { SON.cri(ch.voix); }, 900); } }
  else if (id === 'quitter') { pause = false; reglage.motif = ''; camp = null; RADIO.taire(); finCourse(); aller('accueil'); }
}
function engages(bataille) { // bataille : de 2 à 4 motos
  NET.presents().forEach(function (j) { if (!j.avatar) NET.choisir(j, NET.libre()); });
  var pris = NET.avatars(), L = NET.presents().map(function (j) { var p = persoDe(j.avatar); return { cle: 'j' + j.num, nom: j.nom, c: p.couleur, perso: p, humain: true, j: j }; });
  var reste = PERSOS.filter(function (p) { return !pris[p.id]; }); var nb = bataille ? borner(reglage.ordi, L.length < 2 ? 1 : 0, 4 - L.length) : reglage.ordi; while (reste.length > nb) reste.splice(Math.floor(Math.random() * reste.length), 1); // l'ordinateur prend les pilotes restants
  reste.forEach(function (p) { L.push({ cle: 'o' + p.id, nom: p.nom, c: p.couleur, perso: p, humain: false }); });
  return L;
}
function mettrePause(motif) { if (etat !== 'course' || pause || intro || !course || course.phase === 'finie') return; pause = true; RADIO.taire(); reglage.motif = motif; focus = 0; taireMoteurs(); QUAL.calme(); dessiner(); direEcran(); }
window.touche = touche;
window.enPause = function () { mettrePause(''); taireMoteurs(); SON.veille(); };
window.auRetour = function () { SON.reprendre(); };
document.addEventListener('keydown', function (e) {
  var m = { ArrowUp: 'haut', ArrowDown: 'bas', ArrowLeft: 'gauche', ArrowRight: 'droite', Enter: 'ok', Escape: 'retour', Backspace: 'retour' }[e.key];
  if (m) { e.preventDefault(); touche(m); }
});
$('ecran').addEventListener('click', function (e) {
  var b = e.target.closest('[data-c]'), n = e.target.closest('[data-i]'), q = e.target.closest('[data-coupe]');
  if (q) { if (etat === 'champ') reglage.coupe = +q.dataset.coupe; else reglage.circuit = +q.dataset.coupe * 5; focus = 0; dessiner(); return; }
  if (b && etat === 'unique') { reglage.circuit = +b.dataset.c; focus = 0; dessiner(); } else if (b && etat === 'bataille') { reglage.arene = +b.dataset.c - NB_COURSES; focus = 0; dessiner(); } else if (n) { focus = +n.dataset.i; viser(); touche('ok'); }
});

// ---------- Téléphones ----------
function direEcran(j) {
  var e = etat === 'course' ? (pause ? 'pause' : 'course') : etat === 'charge' ? 'charge' : 'menu';
  function un(x) { var dans = course && (etat === 'course' || etat === 'charge') ? !!motoDe(x) : true; NET.envoyer(x, { t: 'ecran', e: dans ? e : 'attente' }); }
  if (j) un(j); else NET.presents().forEach(un);
}
function motoDe(j) { return course ? course.motos.filter(function (m) { return m.pilote.j === j; })[0] : null; }
NET.surChange = function (q, j) {
  if (j) {
    var m = motoDe(j);
    if (m) { m.absent = !j.la; var v = vues.filter(function (v) { return v.moto === m; })[0]; if (v) v.el.absent.classList.toggle('on', !j.la); }
    if (q === 'depart' && etat === 'course' && m && !m.fini) j.alerte = performance.now();
    if (q === 'retour' && m) j.alerte = 0;
    setTimeout(function () { direMusique(); }, 90);
    if (q !== 'depart') { setTimeout(function () { direEcran(j); }, 60); if (q === 'avatar') { SON.init(); SON.cri(persoDe(j.avatar).voix); } else if (etat !== 'course') SON.effet('ok'); }
  }
  if (etat === 'accueil' || etat === 'unique' || etat === 'champ' || etat === 'bataille') dessiner();
};
SON.surMorceau = function () { direMusique(); };
NET.surMessage = function (j, o) {
  if (o.t === 'passer') passerIntro();
  else if (o.t === 'apercu') { var id0 = persoDe(String(o.a)) ? String(o.a) : ''; if (j.vise !== id0) { j.vise = id0; if (id0 && etat !== 'course' && etat !== 'charge') PILOTE_PARLE.dire(id0); if (etat === 'accueil') dessiner(); } }
  else if (o.t === 'bonus') { var m = motoDe(j); if (m && etat === 'course' && !pause && !intro) course.utiliser(m); }
  else if (o.t === 'pouvoir') { var mp = motoDe(j); if (mp && etat === 'course' && !pause && !intro) course.pouvoir(mp); }
  else if (o.t === 'klaxon') klaxonner(j);
  else if (o.t === 'musique' && NET.hote() === j) { // joueur 1 : morceau choisi, ou suivant
    SON.init(); SON.reprendre(); var id = String(o.id || ''); if (o.suivant && reglage.musique === 'radio') { SON.musique('radio', true); return; } if (o.suivant) { var L = MORCEAUX.map(function (m) { return m.id; }); id = L[(L.indexOf(SON.enCours()) + 1) % L.length]; }
    if (LIBELLES.musique.vals.indexOf(id) < 0) return; choisirMorceau(id); if (id !== 'aucune') setTimeout(annoncer, 300); else $('disque').classList.remove('on');
    if (etat === 'accueil' || etat === 'musique' || (etat === 'course' && pause)) dessiner();
  }
  else if (o.t === 'pause') { if (etat === 'course' && !pause) mettrePause(j.nom + ' a mis la course en pause.'); else if (pause) agir('reprendre'); }
  else if (o.t === 'touche' && NET.hote() === j && !(etat === 'course' && !pause)) touche(String(o.k));
};
function ressentir(m, k, plus) { if (m.pilote.j) NET.envoyer(m.pilote.j, { t: 'fx', k: k, o: typeof plus === 'string' ? plus : '', p: k === 'bord' ? Math.round(borner(1500 / Math.max(m.v, 1), 48, 110)) : 0 }); } // vibration et éclair sur le téléphone ; p : écart des bandes rugueuses en ms
function course0() { return CIRCUITS[reglage.enCours].theme; }
function klaxonner(j) {
  var m = motoDe(j), v = m && vueDe(m), n = performance.now(); if (!v || etat !== 'course' || pause || intro || n - (j.klax || 0) < 380 || PHOTO.enCours()) return; j.klax = n;
  SON.klaxon(m.pilote.perso.id, v.pan); EFX.decor('klaxon', m); v.klax = 1;
  if (course.klaxonner(m)) { setTimeout(function () { SON.fx('bete:' + course0(), v.pan); }, 320); message(v, 'Ouste !', 'Le klaxon fait fuir les bêtes', 1.1, 0); }
}

// ---------- Rendu ----------
// Fluidité : la définition de l'image ne change jamais pendant que la course roule, cela figerait l'écran. Si la TV ne suit pas, le jeu passe aussitôt
// à 30 images par seconde bien régulières ; le palier suivant s'applique au prochain arrêt (pause, boss) ou à la course d'après, et reste mémorisé.
var PALIERS = { auto: [[720, 1], [540, 1], [720, 2], [540, 2], [432, 2]], auto4: [[648, 1], [486, 1], [648, 2], [486, 2], [400, 2]], haute: [[1080, 1], [1080, 2]], fluide: [[540, 1], [540, 2], [400, 2]] }; // [définition, 1 : 60 images/s, 2 : 30]
var QUAL = {
  h: 0, cadence: 1, n: 1, e: 0, suite: 0, T: [], tard: 0,
  liste: function () { var q = reglage.qualite; return PALIERS[q === 'auto' && this.n > 2 ? 'auto4' : q]; },
  cle: function () { return reglage.qualite + (this.n > 2 ? 4 : this.n); },
  init: function (n) { this.n = n || this.n; var M = lireStock('ra_fluide', {})[this.cle()]; this.e = this.suite = M && Date.now() - M.t < 4 * 864e5 ? borner(M.e, 0, this.liste().length - 1) : 0; this.regler(); }, // nouvel essai au bout de 4 jours
  regler: function () { var L = this.liste()[this.e], h = Math.min(Math.round(innerHeight * (window.devicePixelRatio || 1)), L[0]); this.cadence = L[1]; this.T = []; this.tard = 0; if (h !== this.h) { this.h = h; this.appliquer(); } },
  appliquer: function () { if (RENDU) RENDU.setSize(Math.round(this.h * innerWidth / innerHeight), this.h, false); },
  calme: function () { if (this.suite !== this.e) { this.e = this.suite; this.regler(); } }, // appelé quand l'image est arrêtée
  mesurer: function (ms) { // ms : temps écoulé depuis l'image précédente
    if (ms > 400) return; this.T.push(ms); if (this.T.length < 60) return;
    var but = this.cadence * 16.7, t = this.T.filter(function (x) { return x > but * 1.45; }).length / this.T.length; this.T = [];
    if (t < 0.16) { this.tard = 0; return; } if (++this.tard < 2) return; this.tard = 0;
    var L = this.liste(), k = this.cadence > 1 && L[this.suite][1] < 2 ? this.suite + 2 : this.suite + (this.cadence > 1 || this.suite === this.e ? 1 : 0); this.suite = Math.min(k, L.length - 1); this.cadence = 2;
    var M = lireStock('ra_fluide', {}); M[this.cle()] = { e: this.suite, t: Date.now() }; ecrireStock('ra_fluide', M);
  }
};
function initRendu() {
  THREE.ColorManagement.enabled = false;
  try { RENDU = new THREE.WebGLRenderer({ canvas: $('vue'), antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.ESSAI }); } catch (e) { return false; }
  RENDU.debug.checkShaderErrors = !!window.ESSAI; RENDU.outputColorSpace = THREE.LinearSRGBColorSpace; RENDU.toneMapping = THREE.NoToneMapping; RENDU.autoClear = false; RENDU.sortObjects = true;
  cam = new THREE.PerspectiveCamera(60, 1.78, 0.25, 1700); cam.rotation.order = 'YXZ'; camG = new THREE.PerspectiveCamera(60, 1.78, 0.04, 6); scG = new THREE.Scene(); QUAL.init();
  $('vue').addEventListener('webglcontextlost', function (e) { e.preventDefault(); setTimeout(function () { location.reload(); }, 400); });
  return true;
}
var mats = null, jetCourse = [];

function lancer(i, pilotes) {
  var met = tirer(i), t0 = performance.now(); CHG.prevu = null; CHG.x = 0; CHG.pannes = []; if (CHG.arreter) CHG.arreter();
  finCourse(); reglage.enCours = i; reglage.equipe = pilotes; reglage.cliche = null; reglage.duJour = met; etat = 'charge'; dessiner(); SON.init(); RADIO.ouvrir(); RADIO.preparer(CIRCUITS[i], met, i >= NB_COURSES); SON.musique(reglage.musique, AUTO.test(reglage.musique));
  pilotes.forEach(function (p) { if (p.j) p.j.enCourse = true; });
  NET.presents().forEach(function (j) { NET.envoyer(j, { t: 'ecran', e: pilotes.some(function (p) { return p.j === j; }) ? 'charge' : 'attente' }); });
  setTimeout(function () { charger(i, met, function () { preparerCourse(i, pilotes, met, t0); }, true); }, 60);
}
function preparerCourse(i, pilotes, met, t0) { // le décor est prêt : pilotes, motos, obstacles, puis carte graphique
  var t1 = performance.now(), avant = CHG.pannes.length; if (!monde.base || avant > 3) { renoncer(); return; } enCharge = true; $('hud').style.visibility = 'hidden'; avancer(0.55, 'Préparation des motos');
  var E = [function () {
    var n = pilotes.length, grille = pilotes.slice();
    if (camp && camp.etape > 0) grille.sort(function (a, b) { return (camp.points[a.cle] || 0) - (camp.points[b.cle] || 0); }); // le dernier du championnat part devant
    else for (var q = n - 1; q > 0; q--) { var z = Math.floor(Math.random() * (q + 1)), t = grille[q]; grille[q] = grille[z]; grille[z] = t; }
    course = new Course(TRACES[i], grille, { tours: reglage.tours, aide: reglage.aide, niveau: NIVEAUX[reglage.niveau], meteo: met, rythme: reglage.rythme, pouce: reglage.pouce, bataille: i >= NB_COURSES }); if (reglage.boss === 'non') course.boss.etat = 'fini'; monde.objMares = monde.poserMares(course.mares); PHOTO.vider();
    course.motos.forEach(function (m) { if (m.pilote.j && !m.pilote.j.la) m.absent = true; });
    preparerVues().concat(function () { avancer(0, 'Derniers réglages'); chauffer().forEach(function (f) { E.push(f); }); }).forEach(function (f) { E.push(f); });
  }], jeton = ++chargement;
  enchainer(E, { jeton: jeton, pas: function (n, t) { avancer(0.55 + 0.45 * n / Math.max(t, 34)); }, fini: function () {
    enCharge = false; $('hud').style.visibility = ''; if (CHG.pannes.length > avant || !vues.length) { renoncer(); return; }
    CHG.duree = [performance.now() - t0, t1 - t0]; vues.forEach(function (v) { if (v.moto.pilote.j && !v.moto.pilote.j.la) { v.moto.absent = true; v.el.absent.classList.add('on'); } });
    feux = 0; reste = 0; dernier = 0; pause = false; etat = 'course'; dessiner(); direEcran();
    NET.tous({ t: 'calibrer' }); SON.init(); SON.reprendre();
    SON.course(true); SON.ambiance(met); setTimeout(annoncer, 700);
    SON.moteurs(vues.map(function (v) { return vues.length === 1 ? 0 : v.pan; }));
    if (CHG.pannes.length) informer('Décor incomplet : ' + CHG.pannes[0]);
  } });
}
function renoncer() { var p = CHG.pannes[0] || 'erreur inconnue'; $('hud').style.visibility = ''; camp = null; finCourse(); vider(); aller('accueil'); informer('Chargement impossible : ' + p); charger(0, 'beau'); }
function taireMoteurs() { SON.moteurs([]); }
function finCourse() { fermerManche(); SON.course(false); SON.ambiance(''); if (PHOTO.enCours()) { var ci = $('cine'); if (ci) ci.parentNode.removeChild(ci); $('hud').style.display = ''; PHOTO.vider(); } if (monde) ['objMares', 'objFleches', 'objBandes', 'objMurs'].forEach(function (k) { if (monde[k]) { monde.scene.remove(monde[k]); monde[k] = null; } }); if (intro) finIntro(true); if (monde && monde.paravents) monde.paravents.forEach(function (q) { q.t = -99; q.g.visible = true; }); if (monde && monde.boss) { monde.boss.g.visible = false; monde.boss.haut = 0; monde.boss.tirs.forEach(function (t) { t[0].visible = t[1].visible = false; }); } $('disque').classList.remove('on'); if (course) course.motos.forEach(function (m) { if (m.pilote.j) m.pilote.j.enCourse = false; }); course = null; $('hud').innerHTML = ''; vues = []; taireMoteurs(); corps.forEach(function (c) { if (monde) monde.scene.remove(c.g, c.ombre); if (c.phare) monde.scene.remove(c.phare); }); corps = []; guidons.forEach(function (g) { scG.remove(g.g); g.liberer(); if (g.calque) { scG.remove(g.calque); g.calque.geometry.dispose(); g.calque.material.dispose(); } }); guidons = []; EFX.retirer(); if (monde && monde.objBonus) { monde.objBonus.concat(monde.objFlaques, monde.objObst, monde.objRampes || [], monde.objMissiles || []).forEach(function (o) { monde.scene.remove(o); }); monde.objBonus = monde.objRampes = monde.objMissiles = null; } jeter(jetCourse); if (monde && monde.base) jeter2(monde); }
function jeter2(M) { M.jetables.splice(M.base).forEach(function (x) { x.dispose(); }); } // objets propres à la course finie ; le décor reste prêt pour la suivante

function preparerVues() {
  var H = $('hud'), hum = course.motos.filter(function (m) { return m.humain; }).sort(function (a, b) { return a.pilote.j.num - b.pilote.j.num; }), n = hum.length;
  var R = { 1: [[0, 0, 1, 1, 0]], 2: [[0, 0, 1, 0.5, -0.35], [0, 0.5, 1, 0.5, 0.35]], 3: [[0, 0, 0.5, 0.5, -0.6], [0.5, 0, 0.5, 0.5, 0.6], [0, 0.5, 0.5, 0.5, -0.6]], 4: [[0, 0, 0.5, 0.5, -0.6], [0.5, 0, 0.5, 0.5, 0.6], [0, 0.5, 0.5, 0.5, -0.6], [0.5, 0.5, 0.5, 0.5, 0.6]] }[n];
  H.innerHTML = ''; H.className = 'n' + n; H.style.setProperty('--e', n === 1 ? 1.12 : n === 2 ? 0.84 : 0.8); vues = []; corps = []; QUAL.init(n); intro = null;
  var E = course.motos.map(function (m, i) { return function () { corps[i] = creerCorps(m.pilote, jetCourse); }; }); // motos vues de l'extérieur, une par étape
  E.push(function () { monde.objBonus = course.bonus.map(monde.creerBonus); if (course.bataille) { monde.objBonus.forEach(function (g) { g.userData.a.position.y = 1.45; }); monde.objMurs = monde.creerMurs(); corps.forEach(function (c, i) { c.ballons = monde.creerBallons(course.motos[i].pilote.perso); c.g.add(c.ballons); }); } else monde.objFleches = monde.poserFleches(course.bonus); monde.objBandes = monde.poserBandes(course.bandes); monde.objFlaques = []; monde.objObst = course.obstacles.map(monde.creerObstacle); }, function () { monde.objRampes = course.rampes.map(monde.creerRampe); monde.objMissiles = [0, 1, 2, 3].map(monde.creerMissile); }, function () { EFX.installer(monde); });
  hum.forEach(function (m, i) { E.push(function () { creerVue(m, i, n, R[i], H); }); });
  E.push(function () { finirVues(n, H); });
  return E;
}
function creerCorps(pil, jet) {
    var geo = MOTO.modele(pil.perso), me = new THREE.Group(), A = new THREE.Mesh(geo.pres, mats.moto), B = new THREE.Mesh(geo.mi, mats.moto), C = new THREE.Mesh(geo.loin, mats.moto), ec = null, g = new THREE.Group(), pv = new THREE.Group(), fig = new THREE.Group(), et = MOTO.etiquette(pil.nom, pil.perso, IMAGES.visages), sm = new THREE.SpriteMaterial({ map: et, transparent: true, depthWrite: false, fog: false }), sp = new THREE.Sprite(sm), id = pil.perso.id;
    me.add(A, B, C); B.visible = C.visible = false; jet.push(et, sm);
    if (id !== 'kong' && id !== 'reynard') { var eg = MOTO.ecusson(pil.perso); ec = new THREE.Mesh(eg, mats.dos); ec.position.set(0, 1.2, id === 'barnabe' ? 0.45 : 0.42); ec.rotation.x = -0.3; me.add(ec); jet.push(eg); }
    var vo = monde.creerVoile(pil.perso); vo.position.set(0, 0.1, -0.05); vo.rotation.x = 0.3; var al = null; if (id === 'raptor') { al = monde.creerAiles(pil.perso); al.position.set(0, 0.35, 0.1); fig.add(al); } fig.position.y = 0.95; pv.position.set(0, -0.95, 0.66); me.position.z = -0.66; pv.add(me); fig.add(pv, vo); g.add(fig); g.rotation.order = 'YXZ'; monde.scene.add(g); sp.renderOrder = 8; g.add(sp);
    return { g: g, pv: pv, fig: fig, me: me, voile: vo, ailes: al, pres: A, mi: B, loin: C, ecusson: ec, sp: sp, ombre: monde.creerOmbre(), phare: monde.creerPhare ? monde.creerPhare() : null };
}
function creerGuidon(perso, n) {
  var g = new MOTO.Guidon(mats, perso, n > 2), ai = monde.creerVoile(perso); ai.position.set(0, -0.36, 0.02); ai.scale.setScalar(0.62); scG.add(g.g); g.g.add(ai); g.voile = ai;
  if (perso.id === 'raptor') { g.ailes = monde.creerAiles(perso); g.ailes.position.set(0, -0.05, -0.05); g.ailes.scale.setScalar(0.62); g.g.add(g.ailes); } return g;
}
function creerVue(m, i, n, r, H) {
    var e = document.createElement('div'); e.className = 'vue'; e.style.cssText = 'left:' + r[0] * 100 + '%;top:' + r[1] * 100 + '%;width:' + r[2] * 100 + '%;height:' + r[3] * 100 + '%;--c:' + m.pilote.c;
    e.innerHTML = '<div class="alerte"><b>' + icone('missile') + '<span>Missile !</span></b></div><div class="rang"><span class="n"></span><span class="s"></span></div><div class="qui">' + visage(m.pilote.perso.id) + '<span>' + esc(m.pilote.nom) + '</span></div><div class="pouv"><i></i>' + icone('pouvoir') + '<em>' + POUVOIRS[m.pilote.perso.id].nom + '</em></div><div class="chrono"><span class="tr"></span><small class="tp"></small></div><div class="objet vide"></div><div class="boucl"></div><div class="ballons"></div><div class="style"><b></b><i></i></div><div class="leve">Cabre ! Lève le téléphone</div><div class="msg"></div><div class="noir"></div><div class="absent"><span>Téléphone déconnecté<br>Rescannez le QR code (touche Retour)</span></div>';
    H.appendChild(e); var el = {}; ['alerte', 'pouv', 'rang', 'chrono', 'objet', 'boucl', 'leve', 'style', 'ballons', 'msg', 'noir', 'absent'].forEach(function (k) { el[k] = e.querySelector('.' + k); });
    el.n = e.querySelector('.n'); el.s = e.querySelector('.s'); el.tr = e.querySelector('.tr'); el.tp = e.querySelector('.tp');
    var g = creerGuidon(m.pilote.perso, n); guidons.push(g); g.calque = EFX.calque(); scG.add(g.calque);
    vues.push({ eclats: [], voileT: 0, sonneT: 0, libre: 9, calque: g.calque, moto: m, r: r, el: el, g: g, pan: r[4], ech: n === 1 ? 1.12 : n === 2 ? 0.84 : 0.8, tangue: 0, cache: {}, msgT: 0, ralenti: 0, fov: 60, sec: 0, cpt: i * 0.03 }); if (m.absent) el.absent.classList.add('on');
}
function finirVues(n, H) {
  function trait(l, t, w, h) { var d = document.createElement('div'); d.className = 'trait'; d.style.cssText = 'left:' + l + ';top:' + t + ';width:' + w + ';height:' + h; H.appendChild(d); }
  if (n > 1) trait('0', 'calc(50% - .2rem)', '100%', '.4rem'); if (n > 2) trait('calc(50% - .2rem)', '0', '.4rem', '100%');
  // Plan du circuit
  carte = document.createElement('div'); var ta = n === 3 ? 21 : n === 4 ? 9.6 : 12; carte.className = 'carte'; carte.taille = n === 1 || n === 3 ? ta : ta - 0.7;
  var cl = null; if (n === 3) { cl = document.createElement('div'); cl.className = 'classement'; cl.style.cssText = 'left:calc(50% + .2rem);top:calc(50% + .2rem);width:calc(50% - .2rem);height:calc(50% - .2rem)'; cl.innerHTML = '<ol></ol>'; H.appendChild(cl); carte.style.position = 'relative'; cl.insertBefore(carte, cl.firstChild); }
  else { H.appendChild(carte); carte.style.cssText = n === 4 ? 'left:calc(50% - ' + ta / 2 + 'rem);top:calc(50% - ' + (ta + 0.2) + 'rem);border-radius:2rem 2rem 0 0;background:#2f1b5a;border:.35rem solid #ffcf3f;border-bottom:0' : n === 2 ? 'right:1.6rem;bottom:1rem;border-radius:2rem;background:#2f1b5a;border:.35rem solid #ffcf3f' : 'right:2rem;top:9rem'; }
  carte.style.width = carte.style.height = ta + 'rem'; carteListe = cl ? cl.querySelector('ol') : null; prepCarte();
  var f = document.createElement('div'); f.className = 'feux'; f.id = 'feux'; f.innerHTML = '<i></i><i></i><i></i><span>Gaz pile au vert !</span>'; H.appendChild(f);
  var z = document.createElement('div'); z.className = 'fin60'; z.id = 'fin60'; z.style.display = 'none'; H.appendChild(z);
}
var carte = null, carteListe = null, carteT = 0;
function prepCarte() {
  carteT = 0;
  var P = course.piste, i, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (i = 0; i < P.N; i++) { x0 = Math.min(x0, P.x[i]); x1 = Math.max(x1, P.x[i]); z0 = Math.min(z0, P.z[i]); z1 = Math.max(z1, P.z[i]); }
  var k = 178 / Math.max(x1 - x0, z1 - z0); carte.map = function (x, z) { return [120 + (x - (x0 + x1) / 2) * k, 120 + (z - (z0 + z1) / 2) * k]; };
  carte.rampes = course.rampes.map(function (r) { var q = P.point(r.s, 0, 0); return carte.map(q.x, q.z); });
  var carteFond = TEX.toile(240, 240), g = carteFond.getContext('2d'); carte.innerHTML = ''; carte.appendChild(carteFond); carte.ordre = ''; carte.pions = course.motos.map(function (m) { var d = document.createElement('i'); d.className = m.humain ? 'hum' : ''; d.style.background = m.pilote.c; carte.appendChild(d); return d; }); [[16, '#2a1233'], [8, '#ffffff']].forEach(function (s) { g.lineWidth = s[0]; g.strokeStyle = s[1]; g.lineJoin = 'round'; g.beginPath(); for (i = 0; i < P.N; i += 5) { var p = carte.map(P.x[i], P.z[i]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); g.stroke(); });
  carte.rampes.forEach(function (q) { g.fillStyle = '#2a1233'; g.fillRect(q[0] - 8, q[1] - 8, 16, 16); g.fillStyle = '#ffcf2e'; g.fillRect(q[0] - 5, q[1] - 5, 10, 10); }); majCarte();
}
function majCarte() { // le fond n'est dessiné qu'une fois, seules les pastilles glissent
  var P = course.piste, i, D = carte.pions; for (i = 0; i < course.motos.length; i++) { P.pos(posDe(course.motos[i]), 0, 0, ptC); var q = carte.map(ptC.x, ptC.z); D[i].style.transform = 'translate(' + (q[0] / 240 * carte.taille).toFixed(2) + 'rem,' + (q[1] / 240 * carte.taille).toFixed(2) + 'rem)'; }
  if (carteListe) { var k = course.ordre.map(function (m) { return m.num; }).join(); if (k !== carte.ordre) { carte.ordre = k; carteListe.innerHTML = course.ordre.map(function (m) { return '<li class="' + (m.humain ? '' : 'ordi') + '" style="--c:' + m.pilote.c + '"><i>' + m.place + '</i>' + visage(m.pilote.perso.id) + '<span>' + esc(m.pilote.nom) + '</span></li>'; }).join(''); } }
}
var ptC = {};

function poserCorps(c, m, dt) {
  var P = course.piste, S = posDe(m), anneau = S > VRILLE, p = P.pos(S, m.d, 0), cap = P.cap(S) + m.phi + P.derive(S, m.d) + (m.derA || 0) * 0.34, pente = P.tangage(S);
  c.g.position.set(p.x, p.y + m.z, p.z); var fa = angleFigure(m); c.fig.rotation.set(m.assiette + (m.figure === 'salto' ? fa : 0), m.figure === 'toupie' ? fa : 0, m.figure === 'vrilleD' ? -fa : m.figure === 'vrilleG' ? fa : 0);
  c.ail = deployer(c.ail, m, dt); var oi = c.ailes && m.ailes, vl = oi ? c.ailes : c.voile; c.voile.visible = !oi && c.ail > 0.02; if (c.ailes) c.ailes.visible = !!oi && c.ail > 0.02; if (vl.visible) vl.scale.set(c.ail, 0.6 + 0.4 * c.ail, 0.5 + 0.5 * c.ail); if (oi) battre(c.ailes);
  c.geant = (c.geant || 0) + ((m.powT > 0 && m.powK === 'barnabe' ? 1 : 0) - (c.geant || 0)) * Math.min(1, dt * 5); c.g.scale.setScalar(1 + c.geant * 1.25);
  c.g.rotation.set(pente, -cap - Math.PI / 2, -m.lean * 0.92 - P.val(P.devers, S) * (m.v < 2 ? 1 : 0.2)); if (anneau) tourner(c.g, P, S, 0, cap - P.cap(S), -m.lean * 0.92); c.pv.rotation.x = m.cabre * 1.15;
  var pb = monde ? ANIM.uP.value : 0; c.me.scale.set(1 + pb * 0.012, 1 - pb * 0.022, 1);
  c.ombre.scale.setScalar(1 / (1 + m.z * 0.22)); c.ombre.position.set(p.x, p.y + 0.05 + (m.rampe ? m.z : 0), p.z); c.ombre.rotation.y = -cap - Math.PI / 2; c.cache = anneau;
  if (c.ballons) poserBallons(c, m); c.g.visible = m.resetT <= 0 || m.resetT > 0.7; c.me.visible = !((m.fantomeT > 0 || m.protegeT > 0 && !m.spectre) && Math.floor((m.fantomeT || m.protegeT) * 9) % 2);
  if (c.phare) { var q = P.pos(S + 11, m.d + Math.sin(m.phi) * 9, 0.12); c.phare.position.set(q.x, q.y, q.z); c.phare.rotation.set(0, -P.cap(S + 11) - Math.PI / 2, 0); c.phare.visible = m.cabre < 0.2 && !anneau; }
}
// Dans l'anneau du looping : penché et tourné par rapport à la piste, et non plus par rapport au sol
var tourE = new THREE.Euler(0, 0, 0, 'YXZ'), tourA = new THREE.Quaternion(), tourB = new THREE.Quaternion();
function tourner(o, P, S, x, y, z) { tourA.setFromEuler(tourE.set(P.tangage(S), -P.cap(S) - Math.PI / 2, 0, 'YXZ')); tourB.setFromEuler(tourE.set(x, -y, z, 'YXZ')); o.quaternion.copy(tourA.multiply(tourB)); }
function poserBallons(c, m) { // ballons restants, qui se balancent ; un pilote sans ballon devient un fantôme transparent
  var n = m.spectre ? 0 : m.ballons, i, t = monde.t; c.ballons.visible = n > 0; for (i = 0; i < 5; i++) { var b = c.ballons.children[i], q = b.userData.p; b.visible = i < n; if (i < n) b.position.set(q[0] - m.lean * 0.25 + Math.sin(t * 2.3 + i * 1.7) * 0.05, q[1] + Math.sin(t * 3 + i) * 0.04, q[2] + Math.min(0.5, m.v * 0.008)); }
  if (c.spectre !== !!m.spectre) { c.spectre = !!m.spectre; if (!mats.fantome) { mats.fantome = new THREE.MeshBasicMaterial({ color: '#e6d8ff', transparent: true, opacity: 0.36, depthWrite: false }); jetables.push(mats.fantome); } [c.pres, c.mi, c.loin].forEach(function (o) { o.material = c.spectre ? mats.fantome : mats.moto; }); if (c.ecusson) c.ecusson.material = c.spectre ? mats.fantome : mats.dos; }
}
function battre(g) { var b = Math.sin(monde.t * 5) * 0.28; g.children[0].rotation.z = b; g.children[1].rotation.z = -b; } // ailes de Raptor
function deployer(a, m, dt) { a = a || 0; return borner(a + (m.deltaT > 0.25 ? 4.5 : -4) * dt, 0, 1); } // ouverture de la toile, 0 à 1
function partFigure(m) { return m.figure ? borner(m.figT / m.figD, 0, 1) : 0; }
function angleFigure(m) { var u = partFigure(m); return 6.2832 * u * u * u * (u * (6 * u - 15) + 10); } // part et s'arrête en douceur
function pres(s, d) { var L = course.piste.L, i; for (i = 0; i < vues.length; i++) { var e = ((s - vues[i].moto.dist) % L + L * 1.5) % L - L / 2; if (e < d && e > -40) return true; } return false; } // à portée de vue d'au moins un joueur
function majRoute() { // obstacles qui rebondissent sur la musique, ou s'envolent une fois percutés
  var P = course.piste, L = P.L;
  monde.objObst.forEach(function (g, i) {
    var o = course.obstacles[i], a = g.userData.a, f = o.vol; g.visible = (o.actif || (f && f.t < 1.6)) && pres(o.s, 210); if (!g.visible) return;
    if (f) { a.position.set(f.c * f.t, Math.max(0, f.h * f.t - 9 * f.t * f.t), -f.v * f.t * (1 - f.t * 0.22)); a.rotation.set(-f.t * 9, 0, f.c * f.t * 2); a.scale.setScalar(Math.max(0.01, Math.min(1, (1.6 - f.t) * 3))); g.userData.n.visible = false; }
    else if (o.vivant) { // il traverse en sautillant, tourné vers là où il va
      var vite = o.fuite > 0 ? 2.2 : 1, ph = monde.t * 7 * vite + i, but = o.sens * (o.fuite > 0 ? 1.45 : 1.05); g.userData.cap = (g.userData.cap || 0) + (but - (g.userData.cap || 0)) * 0.12; var dx = o.d - (g.userData.d0 === undefined ? (g.userData.d0 = o.d) : g.userData.d0);
      a.position.set(dx, Math.abs(Math.sin(ph)) * 0.24 * vite, 0); a.rotation.set(0, g.userData.cap, Math.sin(ph) * 0.13); a.scale.set(1.08, 1.08 + Math.sin(ph * 2) * 0.06, 1.08); g.userData.n.position.x = dx; g.userData.n.visible = true;
    }
    else { var pb = ANIM.uP.value; a.position.set(0, 0, 0); a.rotation.set(0, Math.sin(monde.t * 1.7 + i) * 0.22, 0); a.scale.set(1 + pb * 0.05, 1 + pb * 0.1, 1 + pb * 0.05); g.userData.n.visible = true; }
  });
  monde.objRampes.forEach(function (g, i) { g.visible = pres(course.rampes[i].s, 260); });
  monde.paravents.forEach(function (q) { // palissade du raccourci : enfoncée, elle revient au bout de 20 s
    q.g.visible = course.t - q.t > 20; if (q.g.visible) course.motos.forEach(function (m) { if (m.racc && q.g.visible && m.ru > q.u - 1.4 && m.ru < q.u + 5) { q.t = course.t; q.g.visible = false; EFX.decor('planches', m); } });
  });
  monde.objMissiles.forEach(function (g, i) { var x = course.missiles[i]; g.visible = !!x; if (!x) return; var p = P.pos(x.dist, x.d, x.h); g.position.set(p.x, p.y, p.z); g.rotation.set(Math.atan(P.val(P.pente, x.dist)), -P.cap(x.dist) - Math.PI / 2, 0); g.userData.f.rotation.z = Math.sin(x.T * 14) * 0.5; });
}
function rapportDe(v) { var S = [0, 12, 22, 32, 42, 52, 999], i = 1; while (v > S[i]) i++; var a = S[i - 1], b = i === 6 ? 66 : S[i]; return { n: i, r: borner(0.42 + 0.56 * (v - a) / (b - a), 0.14, 1) }; }

function detail(c, dd, n) { // niveau de détail d'une moto selon sa distance
  var a = n > 2 ? 3 : 10, b = n > 2 ? 18 : 40; c.pres.visible = dd < a; c.mi.visible = dd >= a && dd < b; c.loin.visible = dd >= b; if (c.ecusson) c.ecusson.visible = dd < 16; c.ombre.visible = dd < 60 && !c.cache;
}
function rendreVue(v, idx, dt, W, H) {
  var m = v.moto, P = course.piste, r = v.r, nv = vues.length, large = r[2] / r[3] > 1.2, x = Math.round(r[0] * W), w = Math.round(r[2] * W), h = Math.round(r[3] * H), y = H - Math.round(r[1] * H) - h, a = w / h, t = v.t = (v.t || 0) + dt;
  var base = large ? 41 : 60, tv = base + (m.v / 61) * 5 + (m.turboT > 0 ? m.mini ? 4 : 11 : 0) - (m.freinT > 0 || m.gommeT > 0 ? 3 : 0) + (m.vol ? 3 : 0) + (m.deltaT > 0 ? 6 : 0); v.fov += (tv - v.fov) * Math.min(1, dt * 3.2);
  cam.fov = v.fov; cam.aspect = a; cam.updateProjectionMatrix();
  v.geant = (v.geant || 0) + ((m.powT > 0 && m.powK === 'barnabe' ? 1 : 0) - (v.geant || 0)) * Math.min(1, dt * 5);
  var S = lieuDe(m), roulis = m.lean * 0.46 + m.derA * 0.05, anneau = S > VRILLE, p = P.pos(S, m.d + Math.sin(m.lean) * 0.4, 1.45 - Math.abs(Math.sin(m.lean)) * 0.18 + m.cabre * 0.32 + v.geant * 2.1), pente = P.tangage(S, 4);
  // Secousses en ondes régulières, amorties : jamais de tirage au hasard d'une image à l'autre
  v.sec = (v.sec || 0) * Math.pow(0.02, dt); var tr = v.sec * (Math.sin(t * 41) * 0.022 + Math.sin(t * 67) * 0.012);
  v.tangue *= Math.pow(0.012, dt); var tangue = v.tangue * Math.cos((course.t || 0) * 21) + (m.huileT > 0 ? Math.sin(m.huileT * 8) * 0.075 * Math.min(1, m.huileT) : 0) + Math.sin(t * 53) * v.sec * 0.008 + (m.peurT > 0 ? Math.sin(t * 34) * 0.014 * Math.min(1, m.peurT) : 0);
  // Figure : le guidon fait le tour complet devant le pilote, le regard accompagne à peine. L'image reste stable et lisible.
  v.tasse = (v.tasse || 0) * Math.pow(0.004, dt); var fa = angleFigure(m), pf = partFigure(m), arc = Math.sin(pf * Math.PI), arc2 = arc * arc, sal = 0, tou = 0; if (m.figure === 'salto') sal = arc2 * 0.17; else if (m.figure === 'toupie') tou = Math.sin(pf * 6.2832) * 0.2 * arc; else if (m.figure === 'vrilleD') tangue -= arc2 * 0.3; else if (m.figure === 'vrilleG') tangue += arc2 * 0.3;
  v.plane = (v.plane || 0) + ((m.deltaT > 0 ? 1 : 0) - (v.plane || 0)) * Math.min(1, dt * 3);
  v.haut = (v.haut || 0) + (m.z - (v.haut || 0)) * Math.min(1, dt * (m.z > 0.02 ? 24 : 16)); // retombée adoucie
  cam.position.set(p.x, p.y + tr + v.haut - v.tasse * 0.4, p.z);
  cam.rotation.set(pente + m.assiette * 0.55 + sal - v.tasse * 0.09 + m.cabre * 0.3 - (large ? 0.075 : 0.05) - v.plane * (0.05 + m.z * 0.012) - v.geant * 0.1, -(P.cap(S) + P.derive(S, m.d) + m.phi + m.dir * 0.05 + m.derA * 0.1) - Math.PI / 2 + tou, -roulis - P.val(P.devers, S) * 0.8 + tangue);
  if (anneau) tourner(cam, P, S, pente - P.tangage(S) - v.tasse * 0.09 - (large ? 0.075 : 0.05) - v.geant * 0.1, P.derive(S, m.d) + m.phi + m.dir * 0.05, -roulis + tangue);
  monde.dome.position.copy(cam.position); monde.dome.updateMatrixWorld();
  for (var i = 0; i < corps.length; i++) { var c = corps[i]; c.vis = c.g.visible; if (course.motos[i] === m) { c.g.visible = false; c.ombre.visible = !c.cache; continue; } var dd = c.g.position.distanceTo(cam.position); if (dd > PORTEE[nv]) c.g.visible = false; detail(c, dd, nv); c.sp.visible = dd > 7 && dd < 110; if (c.sp.visible) { var k = borner(dd / 20, 1, 4); c.sp.scale.set(2 * k, 0.625 * k, 1); c.sp.position.y = (c.ballons && c.ballons.visible ? 3.95 : 2.35) + 0.32 * k; c.sp.updateMatrixWorld(); } }
  RENDU.setViewport(x / RENDU.getPixelRatio(), y / RENDU.getPixelRatio(), w, h); RENDU.setScissor(x, y, w, h); RENDU.setScissorTest(true);
  monde.voir(cam.position, nv); RENDU.render(monde.scene, cam);
  for (i = 0; i < corps.length; i++) corps[i].g.visible = corps[i].vis;
  // Guidon, dessiné par-dessus avec sa propre caméra
  var G = v.g, vib = m.v > 0.3 || m.cmd.gaz ? Math.sin(t * 76) * 0.0005 : 0, fx = EFX.peindre(v, pause || intro ? 0 : dt, a);
  for (i = 0; i < guidons.length; i++) { guidons[i].g.visible = guidons[i] === G; guidons[i].calque.visible = guidons[i] === G && fx; }
  camG.fov = base; camG.aspect = a; camG.updateProjectionMatrix();
  v.plonge = (v.plonge || 0) + (borner(-m.accel / 19, -0.7, 1) - (v.plonge || 0)) * Math.min(1, dt * 6);
  G.g.position.set(0, (large ? -0.262 : -0.335) + m.cabre * 0.13 + arc2 * 0.07 - v.tasse * 0.05 - v.plonge * 0.016 + vib + Math.sin(t * 59) * v.sec * 0.006, (large ? -0.72 : -0.62) - arc2 * 0.24);
  var br = -m.dir * (0.05 + 0.2 * Math.max(0, 1 - m.v / 30)) + (m.huileT > 0 ? Math.sin(m.huileT * 26) * 0.09 : 0) + v.tangue * 0.8 + m.derA * 0.3, lache = Math.min(1, arc * 1.7); lache *= lache * (3 - 2 * lache);
  G.g.rotation.set(0.08 + m.cabre * 0.42 - v.plonge * 0.03, 0, -m.lean * 0.42); G.pivot.rotation.set(m.figure === 'salto' ? fa : 0, br + (m.figure === 'toupie' ? fa : 0), m.figure === 'vrilleD' ? -fa : m.figure === 'vrilleG' ? fa : 0); // les mains lâchent, le guidon tourne, les mains reviennent
  G.bras.rotation.y = br; G.bras.position.set(0, -0.3 * lache, 0.05 * lache); G.bras.visible = lache < 0.98;
  v.ail = deployer(v.ail, m, dt); var oi = G.ailes && m.ailes; G.voile.visible = !oi && v.ail > 0.02; if (G.ailes) { G.ailes.visible = !!oi && v.ail > 0.02; if (oi) { battre(G.ailes); G.ailes.scale.set(0.62 * v.ail, 0.62, 0.62); } } if (G.voile.visible) G.voile.scale.set(0.62 * v.ail, 0.62, 0.62 * (0.4 + 0.6 * v.ail));
  v.klax = Math.max(0, (v.klax || 0) - dt * 4); G.klaxon(Math.sin(v.klax * Math.PI));
  RENDU.clearDepth(); RENDU.render(scG, camG);
}

function poser(el, cl, on, v, k) { if (v.cache[k] !== on) { v.cache[k] = on; el.classList.toggle(cl, on); } }
function texte(el, t, v, k) { if (v.cache[k] !== t) { v.cache[k] = t; el.textContent = t; } }
// Peu de messages, jamais l'un sur l'autre : p = 0 seulement si l'écran est libre depuis un moment, 1 ordinaire, 2 important
function message(v, t, s, d, p) {
  p = p === undefined ? 1 : p; if (v.msgT > 0 && p < (v.msgP || 0)) return; if (p < 2 && (v.msgT > 0 || v.libre < (p ? 2.5 : 7))) return;
  v.el.msg.innerHTML = esc(t) + (s ? '<small>' + esc(s) + '</small>' : ''); v.el.msg.classList.add('on'); v.msgT = d || 1.6; v.msgP = p; v.libre = 0;
}
function vueDe(m) { for (var i = 0; i < vues.length; i++) if (vues[i].moto === m) return vues[i]; return null; }

function majHud(v, i, dt) {
  var m = v.moto, el = v.el, L = course.piste.L, j = m.pilote.j;
  texte(el.n, String(m.place), v, 'n'); texte(el.s, rangTxt(m.place) + ' / ' + course.motos.length, v, 's');
  var tour = borner(m.tour + 1, 1, course.tours), BA = course.bataille; texte(el.tr, BA ? 'Manche ' + BA.manche + ' / ' + BATAILLE.manches : 'Tour ' + tour + ' / ' + course.tours, v, 'tr');
  if (BA) { var nb = m.spectre ? -1 : m.ballons; if (v.cache.nb !== nb) { v.cache.nb = nb; el.ballons.innerHTML = nb < 0 ? icone('spectre') + '<b>Fantôme</b>' : new Array(nb + 1).join(icone('ballon')); } }
  v.cpt -= dt;
  v.libre += dt; texte(el.tp, BA ? duree(Math.max(0.01, BATAILLE.duree - BA.t)).slice(0, -3) : m.fini ? duree(m.temps) : duree(course.depart).slice(0, -3), v, 'tp');
  if (v.cpt <= 0) {
    v.cpt = 0.1; var R = rapportDe(m.v), reg = R.r; if (m.v < 1) reg = m.cmd.gaz ? 0.55 : 0.14;
    v.g.compteur(Math.round(m.v * 3.6), reg, m.v < 0.3 && !m.cmd.gaz ? 'N' : String(R.n), m.turboT > 0);
    SON.regler(i, reg, m.fini ? 0.2 : m.cmd.gaz, m.v, m.turboT > 0);
    var e = [m.place, tour, m.objet || '', m.bouclier ? 1 : 0, m.fini ? 1 : 0, Math.ceil(m.objetT), Math.floor(m.pouv * 20), BA ? BA.manche + '/' + m.ballons : ''].join(); if (j && v.cache.tel !== e) { v.cache.tel = e; NET.envoyer(j, { t: 'hud', p: m.place, n: course.motos.length, tour: tour, tours: course.tours, o: m.objet, r: Math.ceil(m.objetT), nomo: m.objet ? BONUS[m.objet].nom : '', b: m.bouclier, fini: m.fini, w: Math.floor(m.pouv * 100), wn: POUVOIRS[m.pilote.perso.id].nom, txt: BA ? m.spectre ? 'Fantôme' : m.ballons + ' ballon' + (m.ballons > 1 ? 's' : '') : '' }); }
  }
  var ct = m.objet ? Math.ceil(m.objetT) : 0;
  if (v.cache.o !== m.objet) { v.cache.o = m.objet; v.cache.ct = 0; el.objet.classList.toggle('vide', !m.objet); if (m.objet) el.objet.innerHTML = '<div class="anneau">' + icone(m.objet) + '</div><span>' + BONUS[m.objet].nom + '<b></b></span>'; }
  if (m.objet && v.cache.ct !== ct) { v.cache.ct = ct; el.objet.firstChild.style.setProperty('--t', (m.objetT / REGLES.bonusDuree * 100).toFixed(1) + '%'); el.objet.querySelector('b').textContent = ct + ' s'; el.objet.classList.toggle('presse', ct <= 8); }
  var cb = m.bouclier ? Math.ceil(m.bouclierT) : 0; if (v.cache.cb !== cb) { v.cache.cb = cb; el.boucl.innerHTML = cb ? icone('bouclier') + '<b>' + cb + ' s</b>' : ''; }
  poser(el.alerte, 'on', m.alerteT > 0, v, 'al'); poser(el.noir, 'on', m.resetT > 0 && m.resetT < 1.0, v, 'no');
  var pw = Math.round(m.pouv * 20); if (v.cache.pw !== pw) { v.cache.pw = pw; el.pouv.style.setProperty('--w', pw / 20); el.pouv.classList.toggle('plein', m.pouv >= 1); }
  // Invite à cabrer quand un bonus arrive dans l'axe
  var prox = false; if (!BA && !m.fini && !m.objet && m.v > 9) for (var q = 0; q < course.bonus.length; q++) { var b = course.bonus[q]; if (!b.actif) continue; var ds = (b.s - (m.dist % L) + 2 * L) % L; if (ds < Math.max(26, m.v * 1.15) && Math.abs(b.d - m.d) < 1.7) { prox = true; break; } }
  var tremplin = !m.fini && !m.vol && m.v > 6 && course.rampes.some(function (r) { var e = ((r.s - m.dist) % L + L) % L; return e < Math.max(22, m.v * 1.3) && Math.abs(m.d - r.d) < RAMPE.w; }) || !!m.rampe;
  var vole = m.deltaT > 1.4 && m.deltaT < DELTA.duree - 1.2, envol = tremplin && course.rampes.some(function (r) { var e = ((r.s - m.dist) % L + L) % L; return r.delta && (e < 80 || e > L - 12); });
  texte(el.leve, vole ? 'Lève le téléphone pour monter' : envol ? 'Tremplin bleu : décollage !' : tremplin ? 'Rampe ! Cabre pour la figure' : 'Cabre ! Lève le téléphone', v, 'lt'); poser(el.leve, 'on', vole ? !m.cmd.cabre && m.z < 4.5 : (prox || tremplin) && m.cabre < 0.2, v, 'l');
  if (v.msgT > 0 && (v.msgT -= dt) <= 0) el.msg.classList.remove('on');
  if (v.styT > 0 && (v.styT -= dt) <= 0) el.style.classList.remove('on');
  if (m.der && (v.crisT = (v.crisT || 0) - dt) <= 0) { v.crisT = 0.42; SON.fx('derape', v.pan); }
}

function traiter(evts) {
  evts.forEach(function (e) {
    var m = e.moto, v = m ? vueDe(m) : null, son = null;
    if (m) EFX.decor(e.type, m, e.plus); RADIO.evenement(e); if (e.type === 'arrivee') PHOTO.arrivee(m);
    if (e.type === 'nouvelleManche') { fermerManche(); feux = 0; var fe = $('feux'); if (fe) { fe.style.display = ''; for (var k = 0; k < 3; k++) fe.children[k].className = ''; } RADIO.dire('manche' + e.plus, 3, 5); vues.forEach(function (v) { v.eclats.length = 0; v.voileT = v.sonneT = v.sec = 0; v.msgT = 0; v.el.msg.classList.remove('on'); }); return; }
    if (e.type === 'finManche') { ouvrirManche(m, e.plus); return; }
    if (e.type === 'retrecit') { SON.fx('retrecit', 0); vues.forEach(function (v) { message(v, 'Ça rétrécit !', 'Rapprochez-vous du milieu', 1.8, 2); ressentir(v.moto, 'retrecit'); }); return; }
    if (e.type === 'ballon' && e.plus.qui) { var vq = vueDe(e.plus.qui); if (vq) { message(vq, 'Ballon crevé !', m.pilote.nom + ' n\'en a plus que ' + m.ballons, 1.3); SON.fx('ballonOk', vq.pan); ressentir(vq.moto, 'missileOk'); } }
    if (e.type === 'fin' && course.bataille) { var cb = course; setTimeout(function () { if (course === cb) terminer(); }, 60); return; }
    if (e.type === 'fin') { var c = course, essais = 0, suite = function () { if (course !== c) return; if (!PHOTO.complet() && essais++ < 10) setTimeout(suite, 250); else terminer(); }; setTimeout(suite, 2600); return; } // le ralenti attend que l'arrivée soit entièrement filmée
    if (!v) return;
    EFX.ecran(v, e.type, m, e.plus); SON.fx(e.type === 'bonus' ? 'prise:' + e.plus : e.type, v.pan); ressentir(m, e.type, e.plus);
    function cri(ms) { setTimeout(function () { SON.cri(m.pilote.perso.voix); }, ms); }
    if (course.bataille && /^(glisse|missileTouche|bouscule|croque)$/.test(e.type)) return; // le ballon éclaté dit déjà tout
    switch (e.type) { // dernier paramètre de message : 0 si l'écran est libre depuis longtemps, 1 ordinaire, 2 important
      case 'sortie': message(v, e.plus === 'pont' ? { volcan: 'Chaud, la lave !', espace: 'Perdu dans l\'espace !' }[course0()] || 'Plouf !' : ['Patatras !', 'Oups !', 'Badaboum !', 'Hors piste !'][m.sorties % 4], 'Retour au milieu de la route', 1.4, 2); v.sec = 1; break;
      case 'bouclierUse': message(v, 'Ouf !', 'Le bouclier vous protège', 1.2); break;
      case 'obstacle': v.sec = 0.8; break;
      case 'style': texte(v.el.style.firstChild, '+' + e.plus.p, v, 'sp'); texte(v.el.style.lastChild, e.plus.x > 1 ? '×' + e.plus.x : '', v, 'sx'); v.el.style.classList.add('on'); v.styT = 1.5; break;
      case 'ballon': message(v, 'Pof !', { missile: 'Missile de ', banane: 'Banane de ', huile: 'Tache d\'huile de ', choc: 'Percuté par ', croc: 'Ballon volé par ', pouvoir: 'Renversé par ' }[e.plus.cause] + (e.plus.qui ? e.plus.qui.pilote.nom : ''), 1.5, 2); break;
      case 'elimine': message(v, 'Fantôme !', 'Une de vos bananes touche quelqu\'un : vous revenez', 2.6, 3); break;
      case 'revit': message(v, 'De retour !', 'Avec un ballon', 1.8, 3); break;
      case 'departParfait': message(v, 'Départ parfait !', '', 1.2, 2); break;
      case 'cale': message(v, 'Moteur calé !', 'Attends le vert pour accélérer', 1.5, 2); break;
      case 'aspiration': if (!v.vuAsp) { v.vuAsp = 1; message(v, 'Aspiration !', 'Rouler derrière une moto donne de l\'élan', 1.6); } break;
      case 'derapeOk': if (!v.vuDer) { v.vuDer = 1; message(v, 'Belle glisse !', 'Frein relâché : mini turbo', 1.6); } break;
      case 'figure': message(v, (/^double/.test(e.plus) ? 'Double ' + FIGURES[e.plus.slice(7)].toLowerCase() : FIGURES[e.plus]) + ' !', '', 1); v.tasse = 0.4; cri(420); break;
      case 'pouvoirPret': message(v, 'Pouvoir prêt !', 'Bouton étoile : ' + POUVOIRS[m.pilote.perso.id].nom, 1.6); break;
      case 'pouvoir': message(v, POUVOIRS[e.plus].nom + ' !', POUVOIRS[e.plus].texte, 1.7, 2); cri(200); break;
      case 'peur': message(v, 'Brrrr !', e.plus.pilote.nom + ' vous fait trembler', 1.3, 2); break;
      case 'croque': message(v, 'Chomp !', e.plus.pilote.nom + ' a croqué votre bonus', 1.5, 2); break;
      case 'bouscule': message(v, 'Boing !', 'Bousculé par ' + e.plus.pilote.nom, 1.3); break;
      case 'looping': if (!v.vuLoop) { v.vuLoop = 1; message(v, 'Looping !', '', 1.3, 1); } break;
      case 'raccourci': message(v, 'Raccourci secret !', course.piste.racc.nom, 1.6, 2); break;
      case 'boss': presenter(); break;
      case 'bossTouche': message(v, 'Splatch !', NOMS_BOSS[course0()] + ' vous a eu', 1.4, 2); break;
      case 'bossBlesse': message(v, 'En plein dedans !', 'Encore un missile et il tombe', 1.6, 2); break;
      case 'bossKo': message(v, 'Boss K.O. !', 'Pouvoir rechargé', 2, 2); break;
      case 'mare': v.sec = Math.max(v.sec, 0.2); break;
      case 'missileTouche': message(v, 'Kaboum !', 'Missile de ' + e.plus.pilote.nom, 1.6, 2); break;
      case 'missileOk': message(v, 'Touché !', e.plus.pilote.nom + ' fait la toupie', 1.5); cri(500); break;
      case 'delta': if (!m.ailes) message(v, 'Dans les airs !', 'Penche pour virer, lève pour monter', 1.8); break;
      case 'atterrir': v.tasse = e.plus === 'projete' ? 0.8 : 0.45; if (e.plus !== 'projete' && !v.vuRampe) { v.vuRampe = 1; message(v, 'Hop !', 'Cabrez sur la rampe pour faire une figure', 1.5); } break;
      case 'bord': v.sec = Math.max(v.sec, 0.2); break;
      case 'gomme': case 'fumee': case 'frein': case 'boue': message(v, BONUS[e.type].nom + ' !', e.type === 'frein' || e.type === 'boue' ? 'Pour ceux de devant' : 'Pour tous les autres', 1.2, 0); break;
      case 'gommeSubi': message(v, 'Ça colle !', 'Chewing-gum de ' + e.plus.pilote.nom, 1.3); break;
      case 'fumeeSubie': message(v, 'On n\'y voit rien !', 'Fumée signée ' + e.plus.pilote.nom, 1.3); break;
      case 'freinSubi': message(v, 'Mode tortue !', 'Cadeau de ' + e.plus.pilote.nom, 1.3); break;
      case 'boueSubie': message(v, 'Splash !', 'Boue signée ' + e.plus.pilote.nom, 1.2); break;
      case 'bonus': message(v, BONUS[e.plus].nom + ' !', e.plus === 'bouclier' ? 'Protégé pendant 30 s' : e.plus === 'echange' ? 'Très rare : prenez la place du premier' : 'Bouton bonus, 30 s pour l\'utiliser', 1.5); break;
      case 'glisse': message(v, e.plus === 'banane' ? 'Peau de banane !' : 'Ça glisse !', '', 1.1); break;
      case 'echange': message(v, 'Abracadabra !', 'Vous prenez la place de ' + e.plus.pilote.nom, 2.1, 2); break;
      case 'echangeSubi': message(v, 'Hé, voleur !', e.plus.pilote.nom + ' prend votre place', 2.1, 2); break;
      case 'refus': son = 'refus'; break;
      case 'choc': v.sec = Math.max(v.sec, 0.35); break;
      case 'tour': message(v, m.tour + 1 === course.tours ? 'Dernier tour' : 'Tour ' + (m.tour + 1), e.plus ? duree(e.plus) : '', 1.8, 2); son = 'tour'; break;
      case 'arrivee': message(v, m.place + rangTxt(m.place), 'Arrivée en ' + duree(m.temps), 60, 3); son = 'arrivee'; cri(700); break;
    }
    if (son) SON.effet(son);
  });
}

function terminer() {
  if (etat !== 'course' || !course || PHOTO.enCours()) return; if (intro) finIntro(true);
  if (PHOTO.pret() && !reglage.vuRalenti) { reglage.vuRalenti = true; taireMoteurs(); PHOTO.lancer(terminer); return; } reglage.vuRalenti = false;
  if (course.bataille) { terminerBataille(); return; }
  var rec = lireStock('ra_records2', {}), id = CIRCUITS[reglage.enCours].id, best = null; course.classer();
  var R = course.ordre.map(function (m, i) {
    var r = { cle: m.pilote.cle, nom: m.pilote.nom, perso: m.pilote.perso.id, c: m.pilote.c, humain: m.humain, place: i + 1, temps: m.temps, fini: m.fini || !m.humain, meilleur: m.meilleur, sorties: m.sorties, points: POINTS[i] || 1, figures: m.figures, style: m.style };
    if (!m.fini && !m.humain) { r.temps = course.depart + Math.max(0, course.tours * course.piste.L - m.dist) / 38; } // estimation pour les motos encore en piste
    if (m.humain && m.meilleur && (!rec[id] || m.meilleur < rec[id].t) && (!best || m.meilleur < best.meilleur)) best = r; return r;
  });
  if (best) { best.record = true; rec[id] = { t: best.meilleur, nom: best.nom }; ecrireStock('ra_records2', rec); }
  var chic = R.slice().sort(function (a, b) { return b.style - a.style; })[0]; if (chic && chic.style > 0) chic.beau = true; // prix du plus beau pilote
  if (camp) R.forEach(function (r) { camp.style[r.cle] = (camp.style[r.cle] || 0) + r.style; camp.points[r.cle] = (camp.points[r.cle] || 0) + (r.fini ? r.points : 0) + (r.beau ? PRIX_STYLE : 0); r.total = camp.points[r.cle]; });
  reglage.resultats = R; NET.presents().forEach(function (j) { var r = R.filter(function (x) { return x.cle === 'j' + j.num; })[0]; if (r) NET.envoyer(j, { t: 'fin', p: r.place, total: r.total }); });
  if (!camp) PHOTO.souvenir(R.slice(0, 3).map(function (r) { return { nom: r.nom, perso: r.perso, c: r.c, info: r.fini && r.temps ? duree(r.temps) : '' }; }), CIRCUITS[reglage.enCours].nom, 'Course de ' + course.tours + ' tour' + (course.tours > 1 ? 's' : '') + ', ' + PHOTO.jour(), chic && chic.beau ? 'Plus beau pilote : ' + chic.nom : ''); finCourse(); aller('resultats');
}
var PRIX_STYLE = 3; // points de championnat offerts au plus beau pilote de chaque course
function classerChampionnat() { camp.classement = camp.pilotes.map(function (p) { return { nom: p.nom, c: p.c, perso: p.perso.id, total: camp.points[p.cle] || 0, style: camp.style[p.cle] || 0 }; }).sort(function (a, b) { return b.total - a.total; }); }

// Bataille : tableau entre deux manches, puis résultats
function ouvrirManche(g, n) {
  fermerManche(); SON.effet('arrivee'); setTimeout(function () { SON.cri(g.pilote.perso.voix); }, 700); var d = document.createElement('div'); d.id = 'manche'; var O = course.motos.slice().sort(function (a, b) { return b.points - a.points || a.place - b.place; });
  d.innerHTML = '<div><h2>' + (n < BATAILLE.manches ? 'Manche ' + n : 'Dernière manche') + '</h2>' + sticker(g.pilote.perso.id) + '<p><b>' + esc(g.pilote.nom) + '</b> gagne la manche !</p><ul>' + O.map(function (m) { return '<li style="--c:' + m.pilote.c + '">' + visage(m.pilote.perso.id) + '<span>' + esc(m.pilote.nom) + '</span><em>+' + m.gain + '</em><b>' + m.points + ' pt' + (m.points > 1 ? 's' : '') + '</b></li>'; }).join('') + '</ul></div>'; document.body.appendChild(d); vues.forEach(function (v) { ressentir(v.moto, v.moto === g ? 'arrivee' : 'feu'); });
}
function fermerManche() { var d = $('manche'); if (d) d.parentNode.removeChild(d); }
function terminerBataille() {
  fermerManche(); course.classer(); var R = course.ordre.map(function (m, i) { return { bataille: true, cle: m.pilote.cle, nom: m.pilote.nom, perso: m.pilote.perso.id, c: m.pilote.c, humain: m.humain, place: i + 1, points: m.points, gagnees: m.gagnees, creves: m.creves }; });
  reglage.resultats = R; NET.presents().forEach(function (j) { var r = R.filter(function (x) { return x.cle === 'j' + j.num; })[0]; if (r) NET.envoyer(j, { t: 'fin', p: r.place }); });
  PHOTO.souvenir(R.slice(0, 3).map(function (r) { return { nom: r.nom, perso: r.perso, c: r.c, info: r.creves + ' ballon' + (r.creves > 1 ? 's' : '') + ' crevé' + (r.creves > 1 ? 's' : '') }; }), CIRCUITS[reglage.enCours].nom, 'Bataille de ballons, ' + PHOTO.jour()); RADIO.dire('gagne:' + R[0].perso, 3, 6); finCourse(); aller('resultats');
}
function majFeux(dt) { // 3 feux rouges puis vert
  var av = Math.floor(feux); feux += dt * 0.95; var n = Math.floor(feux), f = $('feux'); if (!f) return;
  if (n !== av && n <= 5) {
    var I = f.children, i; for (i = 0; i < 3; i++) I[i].className = n >= 5 ? '' : n >= 4 ? 'v' : i < n ? 'r' : '';
    if (n >= 1 && n <= 3) { SON.effet('bip'); NET.tous({ t: 'fx', k: 'feu' }); if (n === 3) NET.tous({ t: 'calibrer' }); }
    if (n === 4) { SON.effet('go'); NET.tous({ t: 'fx', k: 'go' }); course.lancer(); RADIO.depart(); vues.forEach(function (v) { message(v, 'Gaaaaz !', '', 0.9, 2); }); }
    if (n === 4) f.lastChild.style.visibility = 'hidden'; if (n === 5) { f.style.display = 'none'; f.lastChild.style.visibility = ''; }
  }
}

function pas(dt) {
  var s = SENS[reglage.sens];
  course.motos.forEach(function (m) {
    var j = m.pilote.j; if (!j || m.fini) return;
    var a = j.angle, z = Math.abs(a) < 1.6 ? 0 : (Math.abs(a) - 1.6) / (s - 1.6); z = Math.min(1, z); z = 0.55 * z + 0.45 * z * z; // progressif autour du centre
    m.cmd.dir = j.la ? (a < 0 ? -z : z) : 0; m.cmd.gaz = j.la ? j.gaz : 0; m.cmd.frein = j.la ? j.frein : 0; m.cmd.cabre = j.la && j.cabre;
  });
  course.avancer(dt);
}

function image(t) {
  requestAnimationFrame(image);
  if (!dernier) { dernier = t; return; }
  if (QUAL.cadence > 1 && etat === 'course' && t - dernier < 25) return; // une image sur deux, toujours à intervalle égal
  var ms = t - dernier, dt = Math.min(0.1, ms / 1000); dernier = t; if (Math.abs(dt - lisse) < 0.006) { lisse += (dt - lisse) * 0.12; dt = lisse; } else lisse = dt; // le temps de jeu ne suit pas les petites irrégularités de l'affichage
  if (!RENDU || enCharge || !monde) { if (!pause) RADIO.maj(dt); return; }
  avancerImage(dt); if (etat === 'course' && !pause && !intro) QUAL.mesurer(ms);
}
var lisse = 1 / 60;

// ---------- Présentation du boss ----------
// Avant sa première apparition, la course s'arrête pour tout le monde : le boss en grand, comment le battre, puis 3, 2, 1 et la course reprend où elle en était
var intro = null, PRESENTE = 7;
function presenter() {
  if (intro || PHOTO.enCours()) return; var n = NOMS_BOSS[course0()], d = document.createElement('div'); d.id = 'boss';
  d.innerHTML = '<p class="al">Un boss garde la route !</p><h2>' + n + '</h2><ul><li><i class="cible"></i><span>Évitez les cibles rouges qui apparaissent sur la route</span></li><li>' + icone('missile') + '<span>Deux missiles le mettent K.O.</span></li></ul><p class="ok">OK pour reprendre la course</p>';
  intro = { t: 0, phase: 0, B: { etat: 'actif', s: course.boss.s, c: course.boss.c, tirs: [], t: 0, geste: 0 }, el: d }; document.body.appendChild(d); $('hud').style.display = 'none'; taireMoteurs(); SON.effet('ralenti'); QUAL.calme(); NET.tous({ t: 'boss', nom: n });
}
function passerIntro() { if (intro && intro.phase === 0 && intro.t > 0.8) { intro.phase = 1; intro.t = 0; intro.n = 0; $('hud').style.display = ''; intro.el.className = 'compte'; intro.el.innerHTML = '<b></b>'; NET.tous({ t: 'boss', fin: true }); vues.forEach(function (v) { v.el.msg.classList.remove('on'); v.msgT = 0; }); } }
function finIntro(vite) { if (!intro) return; if (intro.el.parentNode) intro.el.parentNode.removeChild(intro.el); $('hud').style.display = ''; if (vite) NET.tous({ t: 'boss', fin: true }); intro = null; dernier = 0; if (!vite) { SON.effet('go'); NET.tous({ t: 'fx', k: 'go' }); SON.moteurs(vues.map(function (v) { return vues.length === 1 ? 0 : v.pan; })); } }
function imageIntro(dt, W, H) { // renvoie vrai tant que le plein écran est affiché
  var I = intro, P = course.piste, B = I.B; I.t += dt; if (I.phase === 1) { var n = 3 - Math.floor(I.t / 0.8); if (n <= 0) { finIntro(); return false; } if (n !== I.n) { I.n = n; var b = I.el.firstChild; b.textContent = n; b.className = ''; void b.offsetWidth; b.className = 'on'; SON.effet('bip'); NET.tous({ t: 'fx', k: 'feu' }); if (n === 1) NET.tous({ t: 'calibrer' }); } return false; }
  if (I.t > PRESENTE) { passerIntro(); return false; }
  B.geste = Math.max(0, B.geste - dt); if (I.t > 1.6 && I.t % 1.9 < 0.05) B.geste = 0.6; monde.maj(dt); monde.majBoss(B, dt); monde.boss.tirs.forEach(function (q) { q[0].visible = q[1].visible = false; });
  corps.forEach(function (c) { c.vis = c.g.visible; c.ov = c.ombre.visible; c.g.visible = c.ombre.visible = false; });
  var u = Math.min(1, I.t / PRESENTE), av = 25 - 5 * (1 - (1 - u) * (1 - u)), p = P.point(B.s - av, -B.c * (1.5 - u * 2), 3.4 + u * 1.6), q = P.point(B.s, B.c * (P.demi + 7.5), 6.4 - Math.max(0, 1 - I.t * 0.7) * 3); cam.fov = 46; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(p.x, p.y, p.z); cam.lookAt(q.x, q.y, q.z); cam.rotation.y += 0.22; // le boss à droite, le texte à gauche
  monde.dome.position.copy(cam.position); monde.voir(cam.position, 1); monde.scene.matrixWorldAutoUpdate = false; monde.scene.updateMatrixWorld(); RENDU.setScissorTest(false); RENDU.setViewport(0, 0, W, H); RENDU.clear(); RENDU.render(monde.scene, cam);
  corps.forEach(function (c) { c.g.visible = c.vis; c.ombre.visible = c.ov; }); return true;
}

function avancerImage(dt) {
  var W = RENDU.domElement.width, H = RENDU.domElement.height; if (!pause) RADIO.maj(dt);
  if (course && etat === 'course' && PHOTO.enCours()) { PHOTO.image(dt); return; }
  if (course && etat === 'course') {
    if (intro && imageIntro(dt, W, H)) return; var fige = pause || !!intro;
    if (!fige) {
      majFeux(dt); var n = borner(Math.round(dt * 60), 1, 6), h = dt / n, i; for (i = 0; i < n; i++) { pas(h); if (course.phase !== 'attente' && !course.bataille) PHOTO.filmer(h); } // le calcul tombe toujours juste sur l'image affichée
      var ev = course.evts; course.evts = []; traiter(ev); if (!course) return;
      NET.joueurs.forEach(function (j) { if (j && j.alerte && performance.now() - j.alerte > 2500) { j.alerte = 0; mettrePause('Téléphone de ' + j.nom + ' déconnecté. Il peut rescanner le QR code, ou la course peut reprendre sans lui.'); } });
    }
    for (i = 0; i < corps.length; i++) poserCorps(corps[i], course.motos[i], dt); majRoute(); if (!intro) monde.majBoss(course.boss, pause ? 0 : dt); if (!fige) EFX.maj(dt);
    var ts = Math.sin(monde.t * 2.2) * 0.6; for (i = 0; i < monde.objBonus.length; i++) { var g = monde.objBonus[i], bo = course.bonus[i]; g.visible = bo.actif && pres(bo.s, PORTEE[vues.length]) && !(course.bataille && Math.abs(bo.d) > course.largeurArene() - 1); if (g.visible) { g.userData.a.rotation.y = ts; g.userData.a.scale.setScalar(1 + ANIM.uP.value * 0.1); } }
    while (monde.objFlaques.length < course.flaques.length) monde.objFlaques.push(monde.creerFlaque());
    if (monde.objMurs) monde.objMurs.userData.u.value = course.piste.demi - course.largeurArene();
    if (monde.objBandes) monde.objBandes.userData.t.offset.y = -(monde.t * 0.55) % 1; monde.objFlaques.forEach(function (f, i) { var q = course.flaques[i]; f.visible = !!q; if (q) { var p = course.piste.pos(q.dist, q.d, 0.06); f.position.set(p.x, p.y, p.z); f.rotation.y = -course.piste.cap(q.dist) - Math.PI / 2; f.children[0].visible = !q.banane; f.children[1].visible = !!q.banane; } });
    if (!fige) monde.maj(dt);
    monde.scene.matrixWorldAutoUpdate = false; monde.scene.updateMatrixWorld(); // une seule mise à jour pour toutes les vues
    RENDU.setScissorTest(false); if (vues.length === 3) { RENDU.setClearColor('#2f1b5a'); } RENDU.clear();
    for (i = 0; i < vues.length; i++) { rendreVue(vues[i], i, dt, W, H); if (!fige) majHud(vues[i], i, dt); }
    carteT -= dt; if (carteT <= 0) { carteT = 0.16; majCarte(); }
    var z = $('fin60'); if (z) { var c = course.finHumain && course.phase === 'course' ? Math.ceil(course.compte) : 0; if (z.reste !== c) { z.reste = c; z.style.display = c ? '' : 'none'; if (c) z.textContent = 'Fin de la course dans ' + c + ' s'; } }
  } else { // survol du circuit derrière les menus
    monde.scene.matrixWorldAutoUpdate = true;
    demoS += dt * 13; monde.maj(dt); var P = monde.piste, p = P.point(demoS, Math.sin(demoS / 60) * 2.5, 2.4); cam.fov = 58; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(p.x, p.y, p.z);
    cam.rotation.set(-0.03, -P.cap(demoS + 9) - Math.PI / 2, 0); monde.voir(cam.position, 1); monde.dome.position.copy(cam.position); RENDU.setScissorTest(false); RENDU.setViewport(0, 0, W, H); RENDU.clear(); RENDU.render(monde.scene, cam);
  }
}

// ---------- Démarrage ----------
function lireInfo() {
  fetch('/info').then(function (r) { return r.json(); }).then(function (i) { var ch = !NET.info || NET.info.ip !== i.ip || NET.info.https !== i.https; NET.info = i; if (ch && (etat === 'accueil' || pause)) dessiner(); }).catch(function () {});
}
(function () {
  var s = lireStock('ra_reglages', {}); for (var k in s) if (LIBELLES[k] ? LIBELLES[k].vals.indexOf(s[k]) >= 0 : (k === 'circuit' && s[k] >= 0 && s[k] < NB_COURSES) || (k === 'arene' && s[k] >= 0 && s[k] < CIRCUITS.length - NB_COURSES) || (k === 'coupe' && s[k] >= 0 && s[k] < COUPES.length)) reglage[k] = s[k];
  SON.volume(reglage.volume / 100); SON.volumeMusique(reglage.volMusique / 100); SON.volumeVoix(reglage.volRadio / 100); if (!window.ESSAI) { SON.init(); SON.musique(reglage.musique); setTimeout(function () { PILOTE_PARLE.ouvrir(); }, 2500); }
  dessiner(); lireInfo(); setInterval(function () { if (etat !== 'course' || pause) lireInfo(); NET.menage(); }, 3000); NET.connecter();
  var pol = ['400 40px "Luckiest Guy"', '600 40px "Baloo 2"', '800 40px "Baloo 2"'].map(function (f) { return document.fonts.load(f); });
  PERSOS.map(function (p) { return p.id; }).concat('visages').forEach(function (id) { pol.push(new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = function () { if (i.width) { if (id === 'visages') IMAGES.visages = i; else IMAGES.perso[id] = i; } ok(); }; i.src = '/lib/avatars/' + id + '.webp?v=2'; })); });
  Promise.all(pol).catch(function () {}).then(function () {
    if (!initRendu()) { informer("Cette TV ne sait pas afficher la 3D (WebGL 2). Mettez à jour Android System WebView."); return; }
    TEXV = TEX.texture(IMAGES.visages || TEX.toile(4, 4));
    if (!window.ESSAI) { charger(reglage.circuit, tirer(reglage.circuit)); requestAnimationFrame(image); setInterval(anticiper, 300); }
  });
  addEventListener('resize', function () { QUAL.regler(); });
})();
