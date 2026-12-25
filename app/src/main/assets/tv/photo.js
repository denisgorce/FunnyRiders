// Ralenti de l'arrivée filmé en trois plans, photo-finish et photo du podium envoyée sur les téléphones
var PHOTO = (function () {
  var CH = ['d', 'z', 'lean', 'phi', 'cabre', 'assiette', 'figT', 'v', 'dir', 'deltaT', 'powT', 'derA'], film = [], acc = 0, marque = -1, suite = 0, rejoue = null, cliche = null, gagnant = null;
  function vider() { film = []; acc = 0; marque = -1; suite = 0; rejoue = null; cliche = null; gagnant = null; }
  function prendre() { return course.motos.map(function (m) { var o = { s: lieuDe(m), dist: m.dist, figure: m.figure, figD: m.figD, powK: m.powK, ailes: m.ailes, resetT: m.resetT, fini: m.fini }; CH.forEach(function (k) { o[k] = m[k]; }); return o; }); }
  function filmer(dt) { // 30 images par seconde, 2,4 s avant l'arrivée du premier et 2,2 s après
    if (marque >= 0 && suite <= 0) return; acc += dt; if (acc < 1 / 30) return; acc = acc % (1 / 30); film.push(prendre()); if (marque < 0) { if (film.length > 72) film.shift(); } else { suite--; }
  }
  function arrivee(m) { if (marque >= 0) return; gagnant = m; film.push(prendre()); marque = film.length - 1; suite = 66; }
  function complet() { return marque < 0 || suite <= 0; }
  function pret() { return marque >= 12 && film.length > marque + 4; }
  function lancer(fin) { // plein écran, au bord de la ligne
    var d = $('hud'); d.style.display = 'none'; var O = course.motos.filter(function (m) { return m !== gagnant && m.fini && m.temps >= gagnant.temps; }).sort(function (a, b) { return a.temps - b.temps; }), x2 = O[0] ? (O[0].temps - gagnant.temps) * 30 : 99, a = film[marque][course.motos.indexOf(gagnant)].d; rejoue = { ligne: gagnant.dist - gagnant.dist % course.piste.L, t: 0, i: Math.max(0, marque - 52), fin: fin, eclair: false, plan: -1, vit: 0.7, tp: 0, pou: [], conf: 0, cote: a >= 0 ? 1 : -1, duel: x2 < 15, second: O[0] ? course.motos.indexOf(O[0]) : 0, sortie: x2 < 15 ? Math.max(4, x2 + 2.5) : 4 }; var e = document.createElement('div'); e.id = 'cine'; e.innerHTML = '<i></i><i></i><b>Ralenti</b><p></p><u></u>'; document.body.appendChild(e); SON.effet('ralenti'); RADIO.dire('photo', 3, 3); corps.forEach(function (c) { c.sp.visible = false; });
  }
  function terminer() { if (!rejoue) return; var f = rejoue.fin, e = $('cine'); if (e) e.parentNode.removeChild(e); $('hud').style.display = ''; rejoue = null; f(); }
  function lisse(a, b, c, d, t) { return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
  function instant(x, k) { // moto k à l'image x du film, entre deux prises : courbe douce, même à 20 fois moins vite
    var n = film.length - 1, i = Math.max(0, Math.min(n, Math.floor(x))), f = Math.min(1, x - i), A = film[i][k], B = film[Math.min(n, i + 1)][k], Z = film[Math.max(0, i - 1)][k], Y = film[Math.min(n, i + 2)][k], o = {}, q; for (q in A) o[q] = A[q]; if (Math.abs(B.s - A.s) > 9) return o;
    CH.concat('s', 'dist').forEach(function (c) { o[c] = Math.abs(Z.s - A.s) > 9 || Math.abs(Y.s - B.s) > 9 ? A[c] + (B[c] - A[c]) * f : lisse(Z[c], A[c], B[c], Y[c], f); }); return o;
  }
  // Trois plans, la caméra ne quitte jamais le vainqueur : elle file devant lui, l'attend sur la ligne au grand ralenti, puis l'accompagne dans les confettis
  function image(dt) { // renvoie false quand le ralenti est fini
    var R = rejoue, P = course.piste, W = RENDU.domElement.width, H = RENDU.domElement.height, D = P.demi; if (!R) return false; R.t += dt; var x = R.i - marque, V = course.motos.indexOf(gagnant), plan = x < -15 ? 0 : x < R.sortie ? 1 : 2;
    var but = plan === 0 ? 0.68 : plan === 2 ? 0.6 : x > -1.6 && x < 1 ? 0.06 : x < 0 ? 0.2 : 0.24; R.vit = plan !== R.plan ? but : R.vit + (but - R.vit) * Math.min(1, dt * 9); if (plan !== R.plan) { R.plan = plan; R.tp = 0; } R.tp += dt; R.i += dt * 30 * R.vit;
    if (R.i >= Math.min(film.length - 1.01, marque + R.sortie + 40) || R.t > 14) { terminer(); return false; }
    var g = instant(R.i, V), h = dt * R.vit, u = R.tp, c = R.cote, cs, cd, ch, vh = 1, vs = g.s, vd = g.d, haut = 4.4, e;
    if (!R.eclair && R.i >= marque) { R.eclair = true; $('cine').classList.add('flash'); SON.effet('declic'); $('cine').querySelector('b').textContent = R.duel ? 'Photo-finish !' : 'Victoire !'; ecart(); [-1, 1].forEach(function (k) { EFX.jet({ dist: R.ligne + 1, d: k * (D + 0.6), v: 0 }, { n: 70, f: 'confetti', c: ['#ff4f9a', '#ffc21f', '#19c0c9', '#8f4fe0', '#5fc94a', '#fff6dc'], t: [0.16, 0.13], v: 2.6, haut: 2.6, flou: 0.9, disp: 5, saut: 7, g: 6, frot: 0.5 }); }); }
    if (plan === 2) g.cabre = Math.max(g.cabre, 0.42 * Math.min(1, u * 1.6)); // il cabre pour saluer
    corps.forEach(function (k, j) { var o = j === V ? g : instant(R.i, j); poserCorps(k, o, 0); k.g.visible = o.resetT <= 0; k.me.visible = true; var pr = Math.abs(o.s - g.s) < 26; k.pres.visible = pr; k.mi.visible = !pr; k.loin.visible = k.sp.visible = false; k.ombre.visible = true; if (k.ecusson) k.ecusson.visible = true;
      if (pr && o.z < 0.2) { R.pou[j] = (R.pou[j] || 0) + h * 13; while (R.pou[j] > 1) { R.pou[j]--; EFX.jet(o, { n: 1, f: 'bouffee', c: ['#fff6dc', monde.th.route.gravier], t: [0.12, 0.52], v: 0.55, av: -0.75, haut: 0.12, flou: 0.12, suit: 0.45, disp: 1, saut: 1, op: 0.8 }); } } });
    if (plan === 2) { R.conf += h * 26; while (R.conf > 1) { R.conf--; EFX.jet(g, { n: 1, f: 'confetti', c: [['#ff4f9a', '#ffc21f', '#19c0c9', '#8f4fe0', '#5fc94a', '#fff6dc'][Math.floor(Math.random() * 6)]], t: [0.12, 0.1], v: 1.3, av: 1.5, haut: 3.2, flou: 2.2, suit: 0.8, disp: 1.5, saut: 0.6, g: 3 }); } }
    if (plan === 0) { cs = g.s + 5.4 + u * 1.1; cd = g.d - c * (2.5 + u * 0.35); ch = 0.75 + u * 0.12; haut = 3.6; vh = 0.95; }
    else if (plan === 1) { cs = 6.2 - Math.min(1, u / 5) * 3.4; cd = c * (D + 0.4); ch = 0.7 + u * 0.12; cs += R.ligne; if (R.duel && x > 0.6) { var s2 = instant(R.i, R.second); e = Math.min(1, (x - 0.6) / 1.6); e = e * e * (3 - 2 * e); vs += (Math.min(R.ligne + 2.6, Math.max(R.ligne - 7, s2.s)) - vs) * e; vd += (s2.d - vd) * e; haut += 1.4 * e; } }
    else { cs = g.s + 5.2 - u * 0.5; cd = g.d + c * -(2.3 - u * 0.5); ch = 1.1 + u * 0.28; haut = 4; vh = 1.25; }
    cd = borner(cd, -D - 0.4, D + 0.4); var p = P.point(cs, cd, ch), q = P.point(vs, vd, vh), l = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); cam.fov = borner(2 * Math.atan(haut / 2 / Math.max(l, 1.5)) * 57.296, 15, 56); cam.aspect = W / H; cam.updateProjectionMatrix(); cam.position.set(p.x, p.y, p.z); cam.lookAt(q.x, q.y, q.z); cam.rotation.z += plan === 1 ? 0.03 * c : -0.05 * c;
    EFX.maj(h); monde.dome.position.copy(cam.position); monde.voir(cam.position, 1); monde.maj(h); if (monde.pluie) monde.pluie.visible = true;
    monde.scene.updateMatrixWorld(); RENDU.setScissorTest(false); RENDU.setViewport(0, 0, W, H); RENDU.clear(); RENDU.render(monde.scene, cam);
    if (R.eclair && !cliche) { cliche = TEX.toile(640, 360); cliche.getContext('2d').drawImage(RENDU.domElement, 0, 0, 640, 360); } return true;
  }
  function ecart() { var O = course.ordre, a = O[0], b = O[1], t = a ? a.pilote.nom + ' gagne' : ''; if (b && b.fini) t += ' avec ' + (b.temps - a.temps).toFixed(2).replace('.', ',') + ' s d\'avance sur ' + b.pilote.nom; $('cine').querySelector('p').textContent = t; }
  // Photo souvenir : podium, noms, points et vignette du photo-finish
  function souvenir(L, titre, sous, chic, envoyer) {
    var W = 900, H = 1125, c = TEX.toile(W, H), g = c.getContext('2d'), i, r = hasard(31), a = g.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#2fd0d4'); a.addColorStop(1, '#1b7fb8'); g.fillStyle = a; g.fillRect(0, 0, W, H); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.save(); g.translate(W / 2, 640); for (i = 0; i < 18; i++) { g.rotate(0.349); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1000); g.lineTo(90, -1000); g.fill(); } g.restore();
    for (i = 0; i < 130; i++) { g.save(); g.translate(r() * W, 130 + r() * 860); g.rotate(r() * 6); g.fillStyle = ['#ff4f9a', '#ffc21f', '#ff7a1c', '#8f4fe0', '#5fc94a', '#fff6dc'][i % 6]; g.fillRect(-7, -4, 14, 8); g.restore(); }
    function ecrit(t, x, y, px, coul, max, bord) { g.font = '400 ' + px + 'px ' + TEX.TITRE; var w = g.measureText(t).width; g.save(); g.translate(x, y); if (w > max) g.scale(max / w, max / w); g.strokeStyle = TEX.ENCRE; g.lineWidth = bord || px * 0.22; g.strokeText(t, 0, 0); g.fillStyle = coul; g.fillText(t, 0, 0); g.restore(); }
    ecrit('FUNNY RIDERS', W / 2, 118, 108, '#ffcf3f', W - 70); ecrit(titre.toUpperCase(), W / 2, 186, 50, '#ffffff', W - 90);
    var haut = [300, 245, 212], X = [W / 2, W / 2 - 276, W / 2 + 276], base = 985; [1, 2, 0].forEach(function (k) { var q = L[k]; if (!q) return; var y = base - haut[k], im = IMAGES.perso[q.perso]; g.fillStyle = TEX.ENCRE; TEX.arrondi(g, X[k] - 138, y - 6, 276, haut[k] + 12, 22); g.fill(); g.fillStyle = q.c; TEX.arrondi(g, X[k] - 131, y + 1, 262, haut[k] - 2, 17); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(X[k] - 131, y + 14, 262, 16); if (im) { var e = Math.min((k ? 350 : 460) / im.width, (k ? 330 : 430) / im.height); g.drawImage(im, X[k] - im.width * e / 2, y + 6 - im.height * e, im.width * e, im.height * e); } ecrit(String(k + 1), X[k], y + 108, 86, '#ffcf3f', 200); ecrit(q.nom, X[k], y + 156, 42, '#ffffff', 236); if (q.info) ecrit(q.info, X[k], y + 196, 30, '#fff6dc', 236); });
    if (cliche) { g.save(); g.translate(W - 172, 318); g.rotate(0.09); g.scale(0.88, 0.88); g.fillStyle = TEX.ENCRE; g.fillRect(-168, -106, 336, 228); g.fillStyle = '#fffaf0'; g.fillRect(-162, -100, 324, 216); g.drawImage(cliche, -150, -88, 300, 169); g.font = '400 24px ' + TEX.TITRE; g.fillStyle = TEX.ENCRE; g.fillText('PHOTO-FINISH', 0, 107); g.restore(); }
    ecrit(sous, W / 2, chic ? 1052 : 1078, 36, '#ffffff', W - 80, 9); if (chic) ecrit(chic, W / 2, 1100, 38, '#ffcf3f', W - 80, 9); if (envoyer !== false) diffuser(c.toDataURL('image/jpeg', 0.82)); return c;
  }
  function diffuser(u) { var d = u.split(',')[1], n = Math.ceil(d.length / 30000), i = 0; (function suite() { if (i >= n) return; NET.tous({ t: 'photo', i: i, n: n, d: d.substr(i * 30000, 30000) }); i++; setTimeout(suite, 120); })(); } // en morceaux : le relais de la TV limite la taille d'un message
  function jour() { return new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  return { vider: vider, filmer: filmer, arrivee: arrivee, pret: pret, complet: complet, lancer: lancer, image: image, passer: terminer, enCours: function () { return !!rejoue; }, souvenir: souvenir, jour: jour, cliche: function () { return cliche; }, etat: function () { return [film.length, marque, suite]; } };
})();
