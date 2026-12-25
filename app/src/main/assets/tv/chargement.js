// Chargement par petites étapes : l'écran reste vivant et le circuit suivant se prépare pendant les menus
var CHG = { i: -1, meteo: '', fini: null, vite: false, x: 0, pannes: [], duree: null, prevu: null, cle: '', depuis: 0, repete: false, arreter: null };
var chargement = 0;

function essayer(f) { // une étape ratée n'arrête jamais le chargement
  try { return f(); } catch (e) { CHG.pannes.push((e && e.message) || String(e)); if (window.console) console.error('chargement : ' + ((e && e.stack) || e)); }
}
// o : jeton, vite() vrai quand des joueurs attendent, pas(n, total), fini(). Une étape peut renvoyer une fonction "prête ?" à attendre, ou ajouter des étapes à E.
function enchainer(E, o) {
  var n = 0, peint = performance.now();
  function suite() {
    if (o.jeton !== chargement) { if (o.abandon) o.abandon(); return; }
    if (n >= E.length) { o.fini(); return; }
    var a = essayer(E[n++]); if (o.pas) o.pas(n, E.length);
    if (typeof a !== 'function') { souffler(); return; }
    var t0 = performance.now(); (function voir() { if (o.jeton !== chargement || essayer(a) !== false || performance.now() - t0 > 5000) souffler(); else setTimeout(voir, 12); })();
  }
  function souffler() { // laisse passer une image dès que l'écran n'a pas été rafraîchi depuis un moment
    if (o.vite && !o.vite()) { setTimeout(suite, 60); return; }
    if (performance.now() - peint < 50) { setTimeout(suite, 0); return; }
    var fait = false, f = function () { if (!fait) { fait = true; peint = performance.now(); setTimeout(suite, 0); } }; requestAnimationFrame(f); setTimeout(f, 120);
  }
  suite();
}
function avancer(x, texte) { CHG.x = Math.max(CHG.x, Math.min(1, x)); var b = $('barre'), t = $('etape'); if (b) b.style.transform = 'translateX(' + (CHG.x * 100 - 100).toFixed(1) + '%)'; if (t && texte) t.textContent = texte; }

function vider() {
  if (CHG.arreter) CHG.arreter(); guidons.forEach(function (g) { scG.remove(g.g); g.liberer(); }); guidons = []; corps = []; jeter(jetCourse);
  if (monde) monde.liberer(); jeter(jetables); monde = null; circuitCharge = -1;
}
function jeter(L) { L.splice(0).forEach(function (x) { x.dispose(); }); }

// Décor d'un circuit. Déjà prêt : utilisé tel quel. En préparation : on termine plus vite. Sinon : construit.
function charger(i, meteo, fini, vite) {
  meteo = meteo || 'beau'; if (!enCharge && monde && circuitCharge === i && monde.meteo === meteo) { if (fini) fini(); return; }
  if (enCharge && CHG.i === i && CHG.meteo === meteo) { CHG.fini = fini || CHG.fini; CHG.vite = CHG.vite || !!vite; return; }
  enCharge = true; vider(); CHG.i = i; CHG.meteo = meteo; CHG.fini = fini || null; CHG.vite = !!vite;
  var M = new Monde(TRACES[i], meteo), jeton = ++chargement;
  enchainer(M.etapes(), {
    jeton: jeton, vite: function () { return CHG.vite; }, abandon: function () { M.liberer(); }, pas: function (n, t) { avancer(n / t * 0.55); },
    fini: function () { monde = M; circuitCharge = i; mats = MOTO.materiaux(M.th, jetables, M.texCiel, TEXV); enCharge = false; dernier = 0; var f = CHG.fini; CHG.fini = null; if (f) f(); else setTimeout(repeter, 400); }
  });
}
function tirer(i) { var p = CHG.prevu; if (!p || p.i !== i || p.choix !== reglage.meteo) p = CHG.prevu = { i: i, choix: reglage.meteo, met: meteoDe(reglage.meteo, CIRCUITS[i].theme, Math.random) }; return p.met; }

// Pendant les menus : le circuit visé se construit en arrière-plan, avec sa météo
function anticiper() {
  if (!RENDU || etat === 'charge' || etat === 'course') { CHG.cle = ''; return; }
  var c = etat === 'unique' ? reglage.circuit : etat === 'bataille' ? NB_COURSES + reglage.arene : etat === 'champ' ? COUPES[reglage.coupe].c[0] : etat === 'resultats' ? (!camp ? reglage.enCours : camp.etape < 4 ? COUPES[camp.coupe].c[camp.etape + 1] : -1) : -1, k = etat + c + reglage.meteo, t = performance.now();
  if (k !== CHG.cle) { CHG.cle = k; CHG.depuis = t; return; }
  if (c >= 0 && t - CHG.depuis > (etat === 'resultats' ? 2500 : 900)) charger(c, tirer(c));
}

// ---------- Carte graphique ----------
function feuilles(s, c, L) { s.traverse(function (o) { if (o.material && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) L.push({ o: o, s: o.parent ? s : null, c: c }); }); return L; }
function garderProgrammes() { (RENDU.info.programs || []).forEach(function (p) { if (!p.garde) { p.garde = true; p.usedTimes++; } }); } // un programme compilé sert à toutes les courses suivantes
function attendreCarte() { // vrai quand la carte graphique a tout traité, sans jamais la bloquer
  var gl = RENDU.getContext(), f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  return function () { if ((RENDU.info.programs || []).some(function (p) { return p.isReady && !p.isReady(); })) return false; if (f && gl.getSyncParameter(f, gl.SYNC_STATUS) !== gl.SIGNALED) return false; if (f) gl.deleteSync(f); f = null; return true; };
}
function compiler(L, scene, par) { // étapes : au plus "par" nouveaux programmes à la fois
  var vus = {}, G = L.filter(function (f) { var a = f.o.geometry && f.o.geometry.attributes.color, k = [].concat(f.o.material).map(function (m) { return m.uuid; }).join() + f.o.type + (f.o.isInstancedMesh ? 'i' : '') + (a ? a.itemSize : 0); if (vus[k]) return false; return vus[k] = true; }), E = [], i;
  for (i = 0; i < G.length; i += par) (function (T) { E.push(function () { var av = (RENDU.info.programs || []).length; T.forEach(function (f) { RENDU.compile(f.o, f.c, scene || f.s); }); garderProgrammes(); if (RENDU.info.programs.length > av) return attendreCarte(); }); })(G.slice(i, i + par));
  return E;
}
// Tout est envoyé à la carte graphique avant le départ, par lots : plus d'arrêt quand un décor apparaît ou quand la vue se retourne
function chauffer() {
  var L = feuilles(monde.scene, cam, []), E, V = [], lots = [[]], poids = 0, total = 0; guidons.forEach(function (g) { feuilles(g.g, camG, L); if (g.calque) feuilles(g.calque, camG, L); }); L.forEach(function (f) { if (f.c === camG) f.s = scG; f.n = f.o.geometry ? f.o.geometry.attributes.position.count : 4; total += f.n; });
  E = compiler(L, null, 3); L.forEach(function (f) { if (poids > total / 9) { lots.push([]); poids = 0; } lots[lots.length - 1].push(f); poids += f.n; });
  E.push(function () { [monde.scene, scG].forEach(function (s) { s.traverse(function (o) { V.push([o, o.visible, o.frustumCulled, o.layers.mask]); o.visible = true; o.frustumCulled = false; }); }); L.forEach(function (f) { f.o.layers.mask = 2; }); EFX.chauffer(true); });
  lots.forEach(function (T) { E.push(function () {
    T.forEach(function (f) { f.o.layers.mask = 1; }); cam.position.set(0, 60, 0); cam.updateProjectionMatrix(); RENDU.setViewport(0, 0, 64, 36); RENDU.setScissor(0, 0, 64, 36); RENDU.setScissorTest(true); RENDU.render(monde.scene, cam); RENDU.render(scG, camG); T.forEach(function (f) { f.o.layers.mask = 2; }); return attendreCarte();
  }); });
  E.push(function () { EFX.chauffer(false); V.forEach(function (x) { x[0].visible = x[1]; x[0].frustumCulled = x[2]; x[0].layers.mask = x[3]; }); garderProgrammes(); });
  return E;
}

// À l'accueil, une seule fois : programmes, images d'effets et motos préparés pendant que les joueurs se connectent
function repeter() {
  if (CHG.repete || CHG.arreter || enCharge || !monde || course || window.ESSAI) return;
  var M = monde, av = M.scene.children.slice(), p = persoDe('raptor'), g = null, jete = [], jeton = chargement, jc = [], fini = false, E = [];
  function nettoyer() {
    if (fini) return; fini = true; CHG.arreter = null; M.scene.children.slice().forEach(function (o) { if (av.indexOf(o) < 0) M.scene.remove(o); }); EFX.retirer(); if (g) { scG.remove(g.g); g.liberer(); if (g.calque) { g.calque.geometry.dispose(); g.calque.material.dispose(); } } jeter(jete); jeter(jc);
  }
  CHG.arreter = function () { nettoyer(); chargement++; };
  E.push(function () {
    var o = { s: 60, d: 0, k: 0, r: 1 }, m = M.meteo, pl = M.pluie; M.poserFleches([o]); M.poserBandes([o]); [M.creerBonus, M.creerObstacle, M.creerRampe, M.creerMissile, M.creerFlaque, M.creerOmbre].forEach(function (f) { f(o); }); M.creerRampe({ s: 60, d: 0, delta: 1 }); if (M.creerPhare) M.creerPhare();
    M.poserMares([o]); if (!pl) { M.meteo = 'pluie'; M.averse(); M.meteo = m; M.pluie = pl; } EFX.installer(M);
  });
  E.push(function () { creerCorps({ nom: 'A', perso: p }, jc); }, function () { g = creerGuidon(p); g.calque = EFX.calque(); });
  E.push(function () {
    var L = feuilles(M.scene, cam, []); M.scene.children.forEach(function (o) { if (av.indexOf(o) < 0) o.traverse(function (q) { q.visible = false; }); }); feuilles(g.g, camG, []).concat(feuilles(g.calque, camG, [])).forEach(function (f) { f.s = scG; L.push(f); }); jete = M.jetables.splice(M.base);
    compiler(L, null, 1).forEach(function (f) { E.push(f); }); E.push(function () { CHG.repete = true; nettoyer(); }); PERSOS.forEach(function (q) { E.push(function () { MOTO.modele(q); }); });
  });
  enchainer(E, { jeton: jeton, vite: function () { return false; }, abandon: nettoyer, fini: nettoyer });
}
