// Ralenti de l'arrivée, photo-finish et photo du podium envoyée sur les téléphones
var PHOTO = (function () {
  var CH = ['d', 'z', 'lean', 'phi', 'cabre', 'assiette', 'figT', 'v', 'dir', 'deltaT', 'powT'], film = [], acc = 0, marque = -1, suite = 0, rejoue = null, cliche = null, gagnant = null;
  function vider() { film = []; acc = 0; marque = -1; suite = 0; rejoue = null; cliche = null; gagnant = null; }
  function prendre() { return course.motos.map(function (m) { var o = { s: lieuDe(m), dist: m.dist, figure: m.figure, figD: m.figD, powK: m.powK, ailes: m.ailes, resetT: m.resetT, fini: m.fini }; CH.forEach(function (k) { o[k] = m[k]; }); return o; }); }
  function filmer(dt) { // 30 images par seconde, 2,4 s avant l'arrivée du premier et 1,5 s après
    if (marque >= 0 && suite <= 0) return; acc += dt; if (acc < 1 / 30) return; acc = acc % (1 / 30); film.push(prendre()); if (marque < 0) { if (film.length > 72) film.shift(); } else { suite--; }
  }
  function arrivee(m) { if (marque >= 0) return; gagnant = m; film.push(prendre()); marque = film.length - 1; suite = 45; }
  function pret() { return marque >= 12 && film.length > marque + 4; }
  function lancer(fin) { // plein écran, au bord de la ligne
    var d = $('hud'); d.style.display = 'none'; rejoue = { t: 0, i: 0, fin: fin, pose: 0, eclair: false }; var e = document.createElement('div'); e.id = 'cine'; e.innerHTML = '<i></i><i></i><b>Ralenti</b><p></p><u></u>'; document.body.appendChild(e); SON.effet('ralenti'); RADIO.dire('photo', 3, 3); corps.forEach(function (c) { c.sp.visible = false; });
  }
  function terminer() { if (!rejoue) return; var f = rejoue.fin, e = $('cine'); if (e) e.parentNode.removeChild(e); $('hud').style.display = ''; rejoue = null; f(); }
  function interp(a, b, f) { var o = Object.create(null), k; for (k in a) o[k] = a[k]; CH.concat('dist').forEach(function (k) { o[k] = a[k] + (b[k] - a[k]) * f; }); o.s = Math.abs(b.s - a.s) < 9 ? a.s + (b.s - a.s) * f : a.s; return o; }
  function image(dt) { // renvoie false quand le ralenti est fini
    var R = rejoue, P = course.piste, W = RENDU.domElement.width, H = RENDU.domElement.height; if (!R) return false; R.t += dt; var x = R.i - marque, vit = x < -26 ? 0.8 : x < -9 ? 0.45 : x < 0 ? 0.2 : 0.34;
    if (R.pose > 0) { R.pose -= dt; } else { R.i += dt * 30 * vit; if (!R.eclair && R.i >= marque) { R.i = marque; R.pose = 1.5; R.eclair = true; $('cine').classList.add('flash'); SON.effet('declic'); $('cine').querySelector('b').textContent = 'Photo-finish !'; ecart(); } }
    if (R.i >= film.length - 1 || R.t > 13) { terminer(); return false; }
    var i = Math.floor(R.i), f = R.i - i, A = film[i], B = film[Math.min(film.length - 1, i + 1)];
    corps.forEach(function (c, k) { var o = interp(A[k], B[k], f); poserCorps(c, o, 0); c.g.visible = true; c.me.visible = true; c.encre.visible = true; c.sp.visible = false; });
    var u = R.t * 0.12, cap = P.cap(0), p = P.point(3.2 + u, P.demi + 1.6, 0.75 + u * 0.25), v = P.point(-4.5 + Math.min(4.5, Math.max(0, (R.i - marque + 40) / 40) * 4.5), 0.4, 1.05); cam.fov = 52; cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(p.x, p.y, p.z); cam.lookAt(v.x, v.y, v.z); cam.rotation.z -= 0.05; monde.dome.position.copy(cam.position); monde.voir(cam.position, 900); monde.maj(dt * vit); if (monde.pluie) monde.pluie.visible = true;
    monde.scene.updateMatrixWorld(); RENDU.setScissorTest(false); RENDU.setViewport(0, 0, W, H); RENDU.clear(); RENDU.render(monde.scene, cam);
    if (R.eclair && !cliche) { cliche = TEX.toile(640, 360); cliche.getContext('2d').drawImage(RENDU.domElement, 0, 0, 640, 360); } return true;
  }
  function ecart() { var O = course.ordre, a = O[0], b = O[1], t = a ? a.pilote.nom + ' gagne' : ''; if (b && b.fini) t += ' avec ' + (b.temps - a.temps).toFixed(2).replace('.', ',') + ' s d\'avance sur ' + b.pilote.nom; $('cine').querySelector('p').textContent = t; }
  // Photo souvenir : podium, noms, points et vignette du photo-finish
  function souvenir(L, titre, sous, envoyer) {
    var W = 900, H = 1125, c = TEX.toile(W, H), g = c.getContext('2d'), i, r = hasard(31), a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#2fd0d4'); a.addColorStop(1, '#1b7fb8'); g.fillStyle = a; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.save(); g.translate(W / 2, 640); for (i = 0; i < 18; i++) { g.rotate(0.349); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1000); g.lineTo(90, -1000); g.fill(); } g.restore();
    for (i = 0; i < 130; i++) { g.save(); g.translate(r() * W, 130 + r() * 860); g.rotate(r() * 6); g.fillStyle = ['#ff4f9a', '#ffc21f', '#ff7a1c', '#8f4fe0', '#5fc94a', '#fff6dc'][i % 6]; g.fillRect(-7, -4, 14, 8); g.restore(); }
    function ecrit(t, x, y, px, coul, max, bord) { g.font = '400 ' + px + 'px ' + TEX.TITRE; var w = g.measureText(t).width; g.save(); g.translate(x, y); if (w > max) g.scale(max / w, max / w); g.strokeStyle = TEX.ENCRE; g.lineWidth = bord || px * 0.22; g.strokeText(t, 0, 0); g.fillStyle = coul; g.fillText(t, 0, 0); g.restore(); }
    ecrit('FUNNY RIDERS !', W / 2, 118, 108, '#ffcf3f', W - 70); ecrit(titre.toUpperCase(), W / 2, 186, 50, '#ffffff', W - 90);
    var haut = [300, 245, 212], X = [W / 2, W / 2 - 276, W / 2 + 276], base = 985; [1, 2, 0].forEach(function (k) { var q = L[k]; if (!q) return; var y = base - haut[k], im = IMAGES.perso[q.perso]; g.fillStyle = TEX.ENCRE; TEX.arrondi(g, X[k] - 138, y - 6, 276, haut[k] + 12, 22); g.fill(); g.fillStyle = q.c; TEX.arrondi(g, X[k] - 131, y + 1, 262, haut[k] - 2, 17); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(X[k] - 131, y + 14, 262, 16); if (im) { var e = Math.min((k ? 350 : 460) / im.width, (k ? 330 : 430) / im.height); g.drawImage(im, X[k] - im.width * e / 2, y + 6 - im.height * e, im.width * e, im.height * e); } ecrit(String(k + 1), X[k], y + 108, 86, '#ffcf3f', 200); ecrit(q.nom, X[k], y + 156, 42, '#ffffff', 236); if (q.info) ecrit(q.info, X[k], y + 196, 30, '#fff6dc', 236); });
    if (cliche) { g.save(); g.translate(W - 172, 318); g.rotate(0.09); g.scale(0.88, 0.88); g.fillStyle = TEX.ENCRE; g.fillRect(-168, -106, 336, 228); g.fillStyle = '#fffaf0'; g.fillRect(-162, -100, 324, 216); g.drawImage(cliche, -150, -88, 300, 169); g.font = '400 24px ' + TEX.TITRE; g.fillStyle = TEX.ENCRE; g.fillText('PHOTO-FINISH', 0, 107); g.restore(); }
    ecrit(sous, W / 2, 1078, 36, '#ffffff', W - 80, 9); if (envoyer !== false) diffuser(c.toDataURL('image/jpeg', 0.82)); return c;
  }
  function diffuser(u) { var d = u.split(',')[1], n = Math.ceil(d.length / 30000), i = 0; (function suite() { if (i >= n) return; NET.tous({ t: 'photo', i: i, n: n, d: d.substr(i * 30000, 30000) }); i++; setTimeout(suite, 120); })(); } // en morceaux : le relais de la TV limite la taille d'un message
  function jour() { return new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  return { vider: vider, filmer: filmer, arrivee: arrivee, pret: pret, lancer: lancer, image: image, passer: terminer, enCours: function () { return !!rejoue; }, souvenir: souvenir, jour: jour, cliche: function () { return cliche; }, etat: function () { return [film.length, marque, suite]; } };
})();
