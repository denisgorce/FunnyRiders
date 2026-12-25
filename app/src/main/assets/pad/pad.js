// Manette : gyroscope, pédales, bonus. Un seul fichier, aucune donnée hors du réseau local.
(function () {
  var $ = function (i) { return document.getElementById(i); }, B = document.body, id = '', ws = null, mode = '', essais = 0, lance = false;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var gaz = 0, frein = 0, cabre = 0, angle = 0, tangage = 45, neutre = 45, haut = [0, 0, 1], capteur = false, maintien = 90, envoi = '', tEnvoi = 0, elan = 0, leveT = 0, tMouv = 0, hote = false, ecran = 'menu', tCal = 0, tacDir = 0, tacCab = 0, file = [], verrou = null, demandeV = false, filet = null, aide = false, wsOk = false, tenue = 'h', finVib = 0, prioVib = 0, voixT = null, sono = null, ouverte = false, suite = false, avatar = '', pris = {}, rouvrir = false, fin30 = 0;
  var PHRASES = {"leo": "Le roi de la route... c'est moi. Inclinez-vous !", "lupo": "Ahouuu ! Ce soir ! La route ! Elle est à la meute !", "raptor": "Attachez vos ceintures ! Moi... je décolle !", "tigrou": "Tranquiiille... Je gagne la course sans éclater ma bulle.", "kong": "Qui... a touché... à mes bananes ? Personne... ne bouge.", "croc": "J'ai les crocsss... Et ce midi, je mange du bitume.", "barnabe": "Moi, j'gagne d'abord, j'goûte après ! Quoique... Nan ! J'goûte d'abord !", "reynard": "Trop tard, je suis déjà devant ! Tu m'as même pas vu passer, hein ?", "rambo": "Tête baissée ! Gaz à fond ! Qui veut goûter à mes cornes ?!"}; // mêmes textes que dans tv/voix.js
  var POUVOIRS = { // mêmes noms et mêmes effets que dans tv/sim.js
    leo: ['Rugissement', 'Les pilotes devant toi tremblent et la route se dégage.'], lupo: ['Hurlement', 'Un long turbo, et tous les pièges subis sont effacés.'], raptor: ['Grand vol', 'Ses ailes te portent par-dessus la piste.'],
    tigrou: ['Bulle géante', 'Intouchable : les autres rebondissent sur toi.'], kong: ['Bananes', 'Quatre peaux de banane glissent derrière toi.'], croc: ['Mâchoires', 'Croque le bonus du pilote le plus proche.'],
    barnabe: ['Burger géant', 'Énorme, tu écrases tout sur ton passage.'], reynard: ['Ruse', 'Tu disparais et réapparais 55 m plus loin.'], rambo: ['Charge', 'Tu fonces tête baissée et fais voler les autres.']
  };
  var PILOTES = [['leo', 'Léo', '#ffdf4d', '#fba92b'], ['lupo', 'Lupo', '#4cc4ee', '#3f86c4'], ['raptor', 'Raptor', '#6fa0ea', '#5a55b4'], ['tigrou', 'Tigrou', '#ffa24a', '#f4662c'], ['kong', 'Kong', '#c98cf0', '#8443bd'], ['croc', 'Croc', '#a4e06a', '#46a35c'], ['barnabe', 'Barnabé', '#5cb8ee', '#3f83c0'], ['reynard', 'Reynard', '#ff9a45', '#ef5a2a'], ['rambo', 'Rambo', '#ffd84a', '#f8a92c']];

  function lire(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  id = lire('ra_id');
  if (!/^[a-z0-9]{16}$/.test(id)) { id = ''; while (id.length < 16) id += Math.random().toString(36).slice(2, 3) || 'a'; ecrire('ra_id', id); }
  $('nom').value = lire('ra_nom'); tenue = lire('ra_tenue') === 'v' ? 'v' : 'h';

  // ---------- Capteurs ----------
  function orienter() {
    var a = screen.orientation && typeof screen.orientation.angle === 'number' ? screen.orientation.angle : window.orientation || 0; a = ((a % 360) + 360) % 360;
    var l = innerWidth, h = innerHeight, portrait = h > l, p = $('pad'), voulu = tenue === 'v', nat = portrait === (a % 180 === 0); // nat : appareil naturellement en hauteur
    if (portrait === voulu) maintien = a; else if ((maintien % 180 === 0) !== (voulu === nat)) maintien = voulu === nat ? 0 : 90;
    // Si le navigateur tourne la page malgré tout, la manette est redessinée dans le sens choisi
    var r = ((maintien - a) % 360 + 360) % 360, q = r % 180 !== 0, L = q ? h : l, H = q ? l : h;
    p.style.width = L + 'px'; p.style.height = H + 'px'; p.style.marginLeft = -L / 2 + 'px'; p.style.marginTop = -H / 2 + 'px';
    p.style.transform = r ? 'rotate(' + (r === 270 ? -90 : r) + 'deg)' : 'none';
    B.classList.toggle('vert', voulu);
  }
  function tenir(t) {
    tenue = t; ecrire('ra_tenue', t); [].forEach.call(document.querySelectorAll('[data-t]'), function (n) { n.setAttribute('aria-pressed', n.getAttribute('data-t') === t); });
    $('note').textContent = t === 'v' ? "Tenez ensuite le téléphone droit, à deux mains, et penchez-le à gauche ou à droite." : "Tenez ensuite le téléphone à l'horizontale, comme un guidon.";
    $('tenir').lastChild.textContent = t === 'v' ? 'Vertical' : 'Horizontal'; if (lance) { verrouiller(); tCal = performance.now() + 1500; } orienter();
  }
  function surOrientation(e) {
    if (e.beta === null || e.gamma === null) return;
    capteur = true;
    var b = e.beta * Math.PI / 180, g = e.gamma * Math.PI / 180, x = -Math.cos(b) * Math.sin(g), y = Math.sin(b), z = Math.cos(b) * Math.cos(g), a = maintien * Math.PI / 180;
    haut = [x, y, z];
    var sx = x * Math.cos(a) - y * Math.sin(a), sy = x * Math.sin(a) + y * Math.cos(a);
    angle = Math.asin(Math.max(-1, Math.min(1, -sx))) * 180 / Math.PI;       // penché à droite : positif
    var t = Math.atan2(sy, z) * 180 / Math.PI; if (t < -120) t += 360;       // 0 à plat, 90 debout
    tangage = t;
    var d = t - neutre;
    if (performance.now() < tCal) neutre += (t - neutre) * 0.2;               // calage pendant le compte à rebours
    else if (!cabre && Math.abs(d) < 11) neutre += d * 0.003;                 // suit la position naturelle des mains
    maj();
  }
  function surMouvement(e) { // téléphone soulevé d'un geste vif, même sans l'incliner
    var a = e.acceleration, n = performance.now(), dt = Math.min(0.05, (n - tMouv) / 1000); tMouv = n;
    if (!a || a.x === null || !dt) return;
    var v = (a.x * haut[0] + a.y * haut[1] + a.z * haut[2]) * (ios ? -1 : 1);
    elan = elan * Math.pow(0.03, dt) + v * dt; if (elan > 0.72) { leveT = n + 950; elan = 0; maj(); }
  }
  function maj() {
    var d = tangage - neutre, n = performance.now(), c = cabre; cabre = capteur ? (d > (cabre ? 9 : 16) || n < leveT ? 1 : 0) : tacCab;
    if (!capteur) angle = tacDir * 26;
    if (c !== cabre) { $('niveau').classList.toggle('cabre', !!cabre); emettre(true); }
  }
  setInterval(function () { if (lance && !document.hidden) { maj(); emettre(false); if (ecran === 'course') $('aiguille').style.transform = 'translateX(' + Math.max(-1, Math.min(1, angle / 32)) * $('niveau').offsetWidth * 0.46 + 'px)'; } }, 25);

  // ---------- Liaison ----------
  function dire(o) { var m = typeof o === 'string' ? o : JSON.stringify(o); if (mode === 'ws' && ws && ws.readyState === 1) ws.send(m); else if (mode === 'post' && file.length < 30 && m.charAt(0) !== 'i') file.push(m); }
  function emettre(force) {
    var m = 'i,' + angle.toFixed(1) + ',' + cabre + ',' + gaz + ',' + frein, t = performance.now();
    if (!force && m === envoi && t - tEnvoi < 400) return; if (mode !== 'ws') return;
    envoi = m; tEnvoi = t; dire(m);
  }
  function salut() { dire({ t: 'salut', nom: $('nom').value.trim() }); }
  function connecter() {
    var w = new WebSocket('wss://' + location.host + '/ws/pad?id=' + id), ouvert = false, t = setTimeout(function () { if (!ouvert) { w.close(); } }, 3000);
    w.onopen = function () { ouvert = wsOk = true; clearTimeout(t); ws = w; mode = 'ws'; essais = 0; alerter(''); salut(); };
    w.onmessage = function (e) { recevoir(e.data); };
    w.onclose = function () {
      clearTimeout(t); if (ws !== w && ouvert) return; ws = null; if (mode === 'ws') { mode = ''; alerter('Connexion perdue, nouvelle tentative…'); }
      if (!ouvert && ++essais > 8) alerter('TV introuvable. Relancez le jeu sur la TV, puis rescannez le QR code.');
      if (!ouvert && !wsOk && essais >= 2 && !document.hidden) { mode = 'post'; file = []; salut(); boucle(); return; } // certains iPhone refusent le WebSocket local
      setTimeout(connecter, 700);
    };
  }
  function boucle() {
    if (mode !== 'post') return; if (document.hidden) { setTimeout(boucle, 300); return; }
    var t0 = performance.now(); file.push('i,' + angle.toFixed(1) + ',' + cabre + ',' + gaz + ',' + frein); var c = file.join('\n'); file = [];
    fetch('/io?id=' + id, { method: 'POST', body: c, cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (x) { alerter(''); x.split('\n').forEach(function (m) { if (m) recevoir(m); }); setTimeout(boucle, Math.max(4, 30 - (performance.now() - t0))); })
      .catch(function () { alerter('Connexion perdue, nouvelle tentative…'); setTimeout(function () { salut(); boucle(); }, 900); });
  }
  function recevoir(m) {
    var o; try { o = JSON.parse(m); } catch (e) { return; }
    if (o.t === 'bienvenue') { document.documentElement.style.setProperty('--c', o.couleur); hote = o.hote; if (o.avatar !== avatar) rouvrir = false; avatar = o.avatar; $('qui').textContent = o.nom; visage($('tetevisage'), avatar); B.classList.toggle('hote', hote); if (!ecran) ecran = 'menu'; peindre(); }
    else if (o.t === 'ecran') { if (o.e !== 'course') $('bossp').hidden = true; if (ecran !== o.e) { ecran = o.e; if (o.e === 'course') { tCal = performance.now() + 2500; } if (o.e !== 'course') { lacher(); } peindre(); } }
    else if (o.t === 'calibrer') tCal = performance.now() + (Math.abs(tangage - neutre) > 14 ? 1600 : 900);
    else if (o.t === 'fx') ressentir(o.k, o.o, o.p);
    else if (o.t === 'musique') { sono = o; morceaux(); }
    else if (o.t === 'photo') { if (!o.i) cliches = []; cliches[o.i] = o.d; if (cliches.filter(Boolean).length === o.n) montrerPhoto('data:image/jpeg;base64,' + cliches.join('')); }
    else if (o.t === 'hud') { var q = $('pouvoir'); q.style.setProperty('--w', (o.w || 0) + '%'); q.classList.toggle('pret', o.w >= 100 && !o.fini); q.lastChild.textContent = o.w >= 100 ? o.wn || 'Pouvoir' : ''; $('place').textContent = o.p + (o.p === 1 ? 'er' : 'e'); $('tour').textContent = o.fini ? 'Arrivé' : o.txt ? o.txt + (o.b ? ', bouclier' : '') : 'Tour ' + o.tour + '/' + o.tours + (o.b ? ', bouclier' : ''); var b = $('bonus'); b.disabled = !o.o; b.classList.toggle('pret', !!o.o); b.firstChild.textContent = o.o ? o.nomo : 'Pas de bonus'; fin30 = o.o ? o.r : 0; b.style.setProperty('--t', o.o ? (o.r / 30 * 100) + '%' : '0%'); b.classList.toggle('presse', !!o.o && o.r <= 8); $('reste').textContent = o.o ? o.r + ' s' : ''; }
    else if (o.t === 'boss') { $('bossp').hidden = !!o.fin; if (!o.fin) { $('nomboss').textContent = o.nom; vibrer([90, 60, 90, 60, 320], 3); } }
    else if (o.t === 'fin') $('texte').textContent = 'Terminé : ' + o.p + (o.p === 1 ? 'er' : 'e');
    else if (o.t === 'avatars') { pris = o.pris || {}; if (o.refus) ressentir('refus'); galerie(); }
    else if (o.t === 'plein') alerter('Les 4 places sont prises. Attendez la prochaine partie.');
  }
  function peindre() {
    var gal = (!avatar || rouvrir) && ecran !== 'course' && ecran !== 'pause' && ecran !== 'charge'; if (ecran === 'course' || !hote) ouverte = false;
    var ph = B.classList.contains('photo') && ecran !== 'course' && ecran !== 'charge'; B.className = (ph ? 'photo ' : '') + ecran + (tenue === 'v' ? ' vert' : '') + (hote ? ' hote' : '') + (capteur ? '' : ' sanscapteur') + (gal ? ' galerie' : ouverte ? ' sonotheque' : ''); if (gal) galerie();
    var T = { menu: hote ? 'Vous pilotez le menu' : 'Prêt. Le menu se pilote avec la télécommande ou le premier téléphone.', charge: 'Préparation du circuit. Prenez votre position de conduite.', attente: 'Course en cours. Vous jouerez à la prochaine.', pause: 'Pause' };
    if (T[ecran]) $('texte').textContent = T[ecran] + (aide && ecran === 'menu' ? " Allongez le délai de mise en veille dans les réglages du téléphone." : '');
  }
  function visage(n, id) { var i = PILOTES.map(function (p) { return p[0]; }).indexOf(id); n.hidden = i < 0; if (i >= 0) n.style.backgroundPosition = i % 3 * 50 + '% ' + Math.floor(i / 3) * 50 + '%'; }
  function galerie() {
    [].forEach.call($('cartes').children, function (n) { var a = n.getAttribute('data-a'), q = pris[a], moi = a === avatar; n.classList.toggle('pris', !!q && !moi); n.classList.toggle('moi', moi); n.lastChild.textContent = moi ? 'Moi' : q || 'Voir'; }); if (fiche && pris[fiche] && fiche !== avatar) voir('');
  }
  $('cartes').innerHTML = PILOTES.map(function (p) { return '<button type="button" class="perso" data-a="' + p[0] + '" style="background-image:linear-gradient(135deg,' + p[2] + ',' + p[3] + ')"><img src="/lib/avatars/' + p[0] + '.webp?v=2" alt=""><b>' + p[1] + '</b><em>' + POUVOIRS[p[0]][0] + '</em><span>Voir</span></button>'; }).join('');
  // Toucher une carte montre le pilote et son super pouvoir ; le choix se confirme ensuite
  var fiche = ''; function voir(a) { fiche = a; var i = PILOTES.map(function (p) { return p[0]; }).indexOf(a), p = PILOTES[i]; $('fiche').classList.toggle('on', i >= 0); dire({ t: 'apercu', a: a }); if (i < 0) return; var w = POUVOIRS[a]; $('portrait').src = '/lib/avatars/' + a + '.webp?v=2'; $('nomp').textContent = p[1]; $('pouv').textContent = w[0]; $('effet').textContent = w[1]; $('dit').textContent = PHRASES[a]; $('dit').classList.remove('pop'); void $('dit').offsetWidth; $('dit').classList.add('pop'); $('carton').style.backgroundImage = 'linear-gradient(135deg,' + p[2] + ',' + p[3] + ')'; $('prendre').textContent = a === avatar ? 'Je le garde' : 'Je le prends !'; }
  [].forEach.call($('cartes').children, function (n) { appui(n, function () { var a = n.getAttribute('data-a'); if (pris[a] && a !== avatar) return; voir(a); }); });
  appui($('autre'), function () { voir(''); });
  appui($('prendre'), function () { var a = fiche; if (!a) return; voir(''); if (a === avatar) { rouvrir = false; peindre(); return; } dire({ t: 'avatar', a: a }); });
  appui($('passer'), function () { dire({ t: 'passer' }); });
  appui($('changer'), function () { rouvrir = true; peindre(); });
  function alerter(t) { $('alerte').hidden = !t; $('alerte').textContent = t; }

  // ---------- Pédales et boutons (plusieurs doigts à la fois) ----------
  function lacher() { gaz = frein = 0; $('gaz').classList.remove('on'); $('frein').classList.remove('on'); emettre(true); }
  function pedale(e, f) {
    var doigts = {}, n = $(e);
    function etat() { var on = Object.keys(doigts).length > 0 ? 1 : 0; f(on); n.classList.toggle('on', !!on); emettre(true); if (on) vibrer([18], 0); }
    n.addEventListener('pointerdown', function (v) { v.preventDefault(); try { n.setPointerCapture(v.pointerId); } catch (x) {} doigts[v.pointerId] = 1; etat(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { n.addEventListener(t, function (v) { if (doigts[v.pointerId]) { delete doigts[v.pointerId]; etat(); } }); });
  }
  pedale('gaz', function (v) { gaz = v; }); pedale('frein', function (v) { frein = v; });
  function appui(n, f) { n.addEventListener('pointerdown', function (e) { e.preventDefault(); vibrer([25], 0); f(); }); }
  appui($('klaxon'), function () { dire({ t: 'klaxon' }); });
  appui($('pouvoir'), function () { if ($('pouvoir').classList.contains('pret')) dire({ t: 'pouvoir' }); });
  // ---------- Photo souvenir envoyée par la TV ----------
  var cliches = [], photoURL = '', photoBlob = null;
  function montrerPhoto(u) {
    photoURL = u; var b = atob(u.split(',')[1]), t = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) t[i] = b.charCodeAt(i); photoBlob = new Blob([t], { type: 'image/jpeg' }); if (window.__url) URL.revokeObjectURL(window.__url); window.__url = URL.createObjectURL(photoBlob);
    $('cliche').src = window.__url; var l = $('garder'); l.href = window.__url; l.download = 'funny-riders-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.jpg'; var f = null; try { f = new File([photoBlob], l.download, { type: 'image/jpeg' }); } catch (e) {} $('partager').hidden = !(f && navigator.canShare && navigator.canShare({ files: [f] })); $('partager').onclick = function () { navigator.share({ files: [f], title: 'Funny Riders' }).catch(function () {}); };
    $('conseil').hidden = !ios; B.classList.add('photo'); $('revoir').hidden = false; vibrer([60, 60, 160], 3);
  }
  $('finphoto').onclick = function () { B.classList.remove('photo'); }; $('revoir').onclick = function () { B.classList.add('photo'); };
  // ---------- Musique, réservée au joueur 1 : morceau suivant en course, liste complète au menu et en pause ----------
  function morceaux() {
    if (!sono) return; var L = [['radio', 'Radio Plein Gaz', 'Coco choisit et commente'], ['alea', 'Surprise', 'Au hasard']].concat(sono.liste, [['aucune', 'Sans musique', '']]);
    $('morceaux').innerHTML = L.map(function (m) { var p = m[0] === 'alea' || m[0] === 'aucune' || m[0] === 'radio'; return '<button type="button" data-m="' + m[0] + '" aria-pressed="' + (sono.choix === m[0]) + '">' + (p ? '<i>' + (m[0] === 'alea' ? '?' : m[0] === 'radio' ? 'FM' : '') + '</i>' : '<img src="/lib/musique/' + m[0] + '.webp" alt="">') + '<span><b>' + m[1] + '</b><small>' + (sono.joue === m[0] ? 'En cours' : m[2]) + '</small></span></button>'; }).join('');
    if (suite) { suite = false; var c = sono.liste.filter(function (m) { return m[0] === sono.joue; })[0]; if (c) { var t = $('titre'); t.textContent = c[1]; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); } }
  }
  appui($('sono'), function () { if (ecran === 'course') { suite = true; dire({ t: 'musique', suivant: true }); } else { ouverte = true; peindre(); morceaux(); } });
  appui($('fermer'), function () { ouverte = false; peindre(); });
  $('morceaux').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (!b) return; vibrer([25], 0); dire({ t: 'musique', id: b.getAttribute('data-m') }); });
  appui($('bonus'), function () { dire({ t: 'bonus' }); }); appui($('pause'), function () { dire({ t: 'pause' }); });
  [].forEach.call(document.querySelectorAll('[data-k]'), function (b) { appui(b, function () { dire({ t: 'touche', k: b.getAttribute('data-k') }); }); });
  [].forEach.call(document.querySelectorAll('#tactile button'), function (b) {
    function m(on) { b.classList.toggle('on', on); if (b.hasAttribute('data-c')) tacCab = on ? 1 : 0; else tacDir = on ? +b.getAttribute('data-d') : 0; maj(); emettre(true); }
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} m(true); }); ['pointerup', 'pointercancel'].forEach(function (t) { b.addEventListener(t, function () { m(false); }); });
  });
  document.addEventListener('contextmenu', function (e) { if (!e.target.closest || !e.target.closest('#photo')) e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { if (lance && !(e.target.closest && e.target.closest('#morceaux'))) e.preventDefault(); }, { passive: false });

  // ---------- Sensations : vibration, éclair de couleur, et ronflement si l'appareil ne vibre pas ----------
  // [priorité, couleur, motif en ms : vibre, pause, vibre...]
  var SENS = {
    'bonus': [3, '#ffcf2e', [70, 50, 70, 50, 190]], 'bonus:bouclier': [3, '#46c8ff', [70, 50, 320]], 'bonus:echange': [4, '#ff5fa2', [50, 40, 50, 40, 50, 40, 50, 40, 420]],
    'turbo': [4, '#ff9a24', [420, 30, 260, 30, 200, 40, 150, 50, 110, 60, 80, 70, 60, 80, 50]], 'huile': [3, '#a96af0', [70, 60, 70, 60, 70]], 'frein': [3, '#6fdc4f', [100, 40, 220]], 'boue': [3, '#b0713f', [160, 60, 80]],
    'echange': [5, '#ff5fa2', [40, 40, 60, 40, 90, 40, 130, 40, 180, 40, 420]], 'bouclierUse': [5, '#46c8ff', [260, 60, 90, 60, 60]], 'expire': [3, '#c9c4d4', [80, 140, 80]], 'refus': [1, '', [45, 45, 45, 45, 45]],
    'glisse': [5, '#a96af0', [90, 45, 90, 45, 90, 45, 90, 45, 90, 45, 90, 45, 90, 45, 90, 45, 90]], 'freinSubi': [5, '#6fdc4f', [380, 240, 380, 240, 380, 240, 380, 240, 300]], 'boueSubie': [5, '#b0713f', [340, 60, 70, 60, 70, 60, 70]], 'echangeSubi': [5, '#8f4fe0', [420, 40, 180, 40, 130, 40, 90, 40, 60]],
    'bonus:gomme': [3, '#ff8fd0', [70, 50, 70, 50, 190]], 'bonus:fumee': [3, '#c9c4d8', [70, 50, 70, 50, 190]], 'gomme': [3, '#ff8fd0', [60, 50, 60, 50, 140]], 'fumee': [3, '#c9c4d8', [260]], 'gommeSubi': [5, '#ff8fd0', [300, 170, 300, 170, 300, 170, 300, 170, 300, 170, 200]], 'fumeeSubie': [5, '#a9a2bd', [420, 90, 160, 90, 160]],
    'bonus:missile': [3, '#ff5a3a', [60, 40, 60, 40, 60, 40, 220]], 'bonus:delta': [3, '#46e0e8', [60, 60, 110, 60, 190]], 'missile': [4, '#ff5a3a', [320, 40, 90, 40, 60]], 'missileAlerte': [5, '#ff3f55', [90, 150, 90, 130, 90, 110, 90, 90, 90, 70, 90, 50, 90, 40, 90, 30, 90]], 'missileTouche': [6, '#ff7a1c', [700, 60, 240, 60, 160, 60, 90]], 'missileOk': [5, '#ffcf2e', [80, 50, 80, 50, 260]], 'missileRate': [6, '#46e0e8', [60, 60, 60]], 'missileBoum': [3, '', [140]], 'delta': [4, '#46e0e8', [60, 40, 90, 40, 130, 40, 180, 40, 240]], 'deltaFin': [3, '', [90, 60, 60]],
    'pouvoirPret': [3, '#ffcf2e', [50, 50, 50, 50, 50]], 'pouvoir': [5, '#ffcf2e', [120, 30, 160, 30, 220, 30, 320]], 'pouvoirFin': [2, '', [80, 60, 40]], 'peur': [5, '#8f4fe0', [40, 30, 40, 30, 40, 30, 40, 30, 40, 30, 40, 30, 40, 30, 40, 30, 40, 30, 40, 30, 200]], 'croque': [5, '#3fb83f', [180, 60, 180]], 'bouscule': [5, '#ffffff', [380, 60, 160]], 'ecrase': [4, '', [140, 40, 60]],
    'ballon': [6, '#ff3f55', [60, 30, 420, 60, 160]], 'elimine': [6, '#8f4fe0', [600, 80, 300, 80, 150]], 'revit': [6, '#6fdc4f', [80, 50, 80, 50, 80, 50, 300]], 'retrecit': [4, '#ff9a24', [200, 120, 200, 120, 200]],
    'departParfait': [5, '#ffcf2e', [60, 40, 60, 40, 300]], 'cale': [5, '#ff3f55', [160, 90, 120, 90, 80, 90, 50]], 'derape': [2, '', [40, 30, 40, 30, 40, 30, 40]], 'etincelles': [3, '#46e0e8', [90]], 'derapeOk': [4, '#ff9a24', [180, 30, 90]], 'aspiration': [4, '#46e0e8', [60, 30, 100, 30, 200]],
    'bande': [3, '#2ff0ff', [90, 30, 60]], 'looping': [4, '#ff3f9f', [60, 40, 80, 40, 100, 40, 130, 40, 160, 40, 190, 40, 220]], 'loopingFin': [3, '', [240]],
    'raccourci': [4, '#5fe06a', [220, 40, 60, 40, 60, 40, 60]], 'mare': [2, '', [70, 30, 40]], 'boss': [6, '#ff3f55', [420, 120, 420, 120, 420, 120, 800]], 'bossImpact': [4, '#ff9a24', [260, 40, 90]], 'bossTouche': [6, '#ff3f55', [700, 60, 240, 60, 160]], 'bossBlesse': [5, '#ffcf2e', [120, 50, 120, 50, 200]], 'bossKo': [6, '#ffcf2e', [100, 60, 100, 60, 100, 60, 500]],
    'obstacle': [5, '#ff3f55', [460, 60, 160]], 'saut': [4, '', [120]], 'acrobatie': [4, '#ffcf2e', [30, 45, 40, 45, 50, 45, 60, 45, 70, 45, 80, 45, 90, 45, 100]], 'figure': [5, '#ffcf2e', [260, 60, 100, 50, 100, 50, 260]], 'atterrir': [4, '', [230]],
    'choc': [4, '#ffffff', [200, 40, 70]], 'sortie': [6, '#ff3f55', [650, 90, 260, 90, 120]], 'retombe': [2, '', [110]], 'feu': [1, '', [70]], 'go': [4, '#6fdc4f', [380]], 'arrivee': [6, '#ffcf2e', [120, 60, 120, 60, 120, 60, 450]], 'essai': [6, '#ffcf2e', [180, 80, 280]]
  };
  function vibrer(m, prio) { // un petit effet ne coupe pas un plus fort
    var n = performance.now(), d = 0, ok = false, i; if (n < finVib && prio < prioVib) return; for (i = 0; i < m.length; i++) d += m[i];
    finVib = n + d; prioVib = prio; window.__vib = m; if (navigator.vibrate) try { ok = navigator.vibrate(m); } catch (e) {}
    if (!ok && prio > 0) ronfler(m);
  }
  function ronfler(m) { // iPhone : le haut-parleur remplace le vibreur
    if (!voixT || voixT.state !== 'running') return; var T = voixT.currentTime + 0.01, g = voixT.createGain(), f = voixT.createBiquadFilter(), o = voixT.createOscillator(), q = voixT.createOscillator(), i; f.type = 'lowpass'; f.frequency.value = 900; o.type = 'square'; o.frequency.value = 118; q.type = 'sawtooth'; q.frequency.value = 163; g.gain.value = 0;
    o.connect(f); q.connect(f); f.connect(g); g.connect(voixT.destination); o.start(T); q.start(T); for (i = 0; i < m.length; i++) { var d = m[i] / 1000; if (i % 2 === 0) { g.gain.setTargetAtTime(0.5, T, 0.006); g.gain.setTargetAtTime(0, T + d, 0.012); } T += d; } o.stop(T + 0.1); q.stop(T + 0.1);
  }
  function ressentir(k, plus, p) {
    if (k === 'bord') { var b = [], d = 0; p = p || 60; while (d < 430) { b.push(Math.round(p * 0.58), Math.round(p * 0.42)); d += p; } vibrer(b, 3); return; } // bandes rugueuses, plus serrées à grande vitesse
    var S = SENS[k + ':' + plus] || SENS[k]; if (!S) return; vibrer(S[2], S[0]);
    if (S[1]) { var e = $('eclat'); e.style.background = S[1]; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  }

  // ---------- Écran toujours allumé ----------
  function veille() { // verrou officiel, redemandé tant qu'il manque ; sinon une vidéo noire et muette tient l'écran allumé
    if (!lance || document.hidden) return; if (verrou && !verrou.released) return;
    if (!navigator.wakeLock) { tenirVideo(); return; } if (demandeV) return; demandeV = true;
    navigator.wakeLock.request('screen').then(function (v) { demandeV = false; verrou = v; if (filet) { filet.pause(); } if (aide) { aide = false; peindre(); } v.addEventListener('release', function () { if (verrou === v) verrou = null; setTimeout(veille, 250); }); }, function () { demandeV = false; tenirVideo(); });
  }
  var EVEIL = 'data:video/mp4;base64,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';
  function tenirVideo() {
    if (!filet) { filet = document.createElement('video'); filet.setAttribute('playsinline', ''); filet.loop = true; filet.src = EVEIL; filet.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none'; B.appendChild(filet); }
    if (filet.paused) { var p = filet.play(); if (p && p.then) p.then(function () { if (aide) { aide = false; peindre(); } }, function () { if (!aide) { aide = true; peindre(); } }); }
  }
  setInterval(veille, 4000); document.addEventListener('pointerdown', function () { veille(); if (voixT && voixT.state === 'suspended') voixT.resume(); }, true);

  // ---------- Démarrage : un geste est exigé pour les capteurs et le plein écran ----------
  function verrouiller() { if (screen.orientation && screen.orientation.lock && document.fullscreenElement) { var p = screen.orientation.lock(tenue === 'v' ? 'portrait-primary' : 'landscape-primary'); if (p && p.then) p.then(orienter, orienter); } }
  function pleinEcran() {
    var d = document.documentElement, f = d.requestFullscreen; if (!f || ios) return;
    f.call(d, { navigationUI: 'hide' }).then(function () { verrouiller(); veille(); }).catch(function () {});
  }
  appui($('tenir'), function () { tenir(tenue === 'v' ? 'h' : 'v'); });
  [].forEach.call(document.querySelectorAll('[data-t]'), function (n) { n.addEventListener('click', function () { tenir(n.getAttribute('data-t')); }); }); tenir(tenue);
  $('entree').addEventListener('submit', function (e) {
    e.preventDefault(); $('nom').blur(); ecrire('ra_nom', $('nom').value.trim());
    var dem = [], D = window.DeviceOrientationEvent, M = window.DeviceMotionEvent;
    if (D && D.requestPermission) dem.push(D.requestPermission()); if (M && M.requestPermission) dem.push(M.requestPermission());
    pleinEcran(); try { voixT = new (window.AudioContext || window.webkitAudioContext)(); voixT.resume(); } catch (x) {}
    Promise.all(dem).then(function (r) { if (r.indexOf('denied') >= 0) $('note').textContent = "Accès aux capteurs refusé : fermez l'onglet, rescannez le QR code et autorisez le mouvement."; }).catch(function () {}).then(function () {
      addEventListener('deviceorientation', surOrientation); addEventListener('devicemotion', surMouvement);
      lance = true; $('entree').hidden = true; $('pad').hidden = false; orienter(); peindre(); veille(); ressentir('essai'); connecter();
      setTimeout(peindre, 1500);
    });
  });
  addEventListener('resize', orienter); addEventListener('orientationchange', function () { setTimeout(orienter, 120); });
  document.addEventListener('visibilitychange', function () { if (!lance) return; if (document.hidden) lacher(); else { veille(); if (!ios && !document.fullscreenElement) document.addEventListener('pointerup', function f() { document.removeEventListener('pointerup', f); pleinEcran(); }); } });
  window.__etat = function () { return { angle: angle, tangage: tangage, neutre: neutre, cabre: cabre, gaz: gaz, frein: frein, mode: mode, ecran: ecran, capteur: capteur, maintien: maintien, hote: hote, tenue: tenue, eveil: verrou && !verrou.released ? 'verrou' : filet && !filet.paused ? 'video' : 'non' }; };
})();
