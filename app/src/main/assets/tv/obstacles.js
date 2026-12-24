// Formes des obstacles (2 par circuit) et des rampes ; repère local : +x à droite, +y en haut, -z vers l'avant
var OBSTACLES = (function () {
  function C(h, f) { return TEX.hex(h).map(function (v) { return v / 255 * (f || 1); }); }
  var BLANC = C('#fff8ea'), NOIR = C('#26202c'), ROUGE = C('#f0353c'), ROSE = C('#ff5fa2'), JAUNE = C('#ffd22e'), ORANGE = C('#ff8a1c'), TURQ = C('#19c0c9'), VIOLET = C('#8f4fe0'), VERT = C('#4fbf4a'), BRUN = C('#8a5630');
  var T;
  function sph(x, y, z, a, b, c, col, o) { T.ajout(new THREE.SphereGeometry(1, 16, 10), col, Object.assign({ x: x, y: y, z: z, e: [a, b, c] }, o)); }
  function cyl(x, y, z, r1, r2, h, col, o) { T.ajout(new THREE.CylinderGeometry(r1, r2, h, 16), col, Object.assign({ x: x, y: y, z: z }, o)); }
  function yeux(y, z, e, r) { [-1, 1].forEach(function (s) { sph(s * e, y, z, r, r * 1.2, r * 0.7, BLANC); sph(s * e, y, z + r * 0.62, r * 0.45, r * 0.6, r * 0.3, NOIR); }); }
  function lunettes(y, z, e, r) { [-1, 1].forEach(function (s) { sph(s * e, y, z, r * 1.15, r, r * 0.4, NOIR); }); T.barre([-e, y, z], [e, y, z], r * 0.22, NOIR, r * 0.22, 6); }
  var F = {
    corniche: [function () { // canard de bain
      sph(0, 0.46, 0, 0.6, 0.44, 0.62, JAUNE); sph(0, 1.02, 0.14, 0.37, 0.35, 0.36, JAUNE); sph(0, 0.62, -0.58, 0.2, 0.16, 0.2, JAUNE, { rx: 0.7 }); [-1, 1].forEach(function (s) { sph(s * 0.52, 0.52, -0.02, 0.14, 0.24, 0.36, C('#ffbe1c')); }); sph(0, 0.95, 0.52, 0.2, 0.08, 0.17, ORANGE); lunettes(1.12, 0.45, 0.16, 0.12);
    }, function () { // ballon de plage
      for (var i = 0; i < 6; i++) T.ajout(new THREE.SphereGeometry(0.64, 4, 14, i * Math.PI / 3, Math.PI / 3), i % 2 ? BLANC : [ROSE, TURQ, JAUNE][i / 2], { y: 0.62, rx: 0.5, rz: 0.3 });
    }],
    foret: [function () { // champignon qui a peur
      cyl(0, 0.36, 0, 0.27, 0.36, 0.72, BLANC); T.ajout(new THREE.SphereGeometry(1, 20, 9, 0, 6.2832, 0, 1.6), ROUGE, { y: 0.68, e: [0.72, 0.56, 0.72] }); [[0, 1.2, 0.1], [0.4, 0.98, 0.34], [-0.42, 0.96, 0.32], [0.15, 0.92, 0.58], [-0.3, 1.06, -0.32], [0.42, 1, -0.3]].forEach(function (p) { sph(p[0], p[1], p[2], 0.13, 0.1, 0.13, BLANC); }); yeux(0.46, 0.28, 0.12, 0.09); sph(0, 0.27, 0.32, 0.05, 0.06, 0.03, NOIR);
    }, function () { // hérisson
      sph(0, 0.42, 0, 0.55, 0.42, 0.6, BRUN); for (var i = 0; i < 26; i++) { var a = i * 2.4, u = 0.25 + (i / 26) * 1.15, x = Math.cos(a) * Math.sin(u), z = Math.sin(a) * Math.sin(u), y = Math.cos(u); if (z > 0.45) continue; T.barre([x * 0.46, 0.42 + y * 0.36, z * 0.5], [x * 0.78, 0.44 + y * 0.72, z * 0.84 - 0.08], 0.09, i % 2 ? C('#5a3420') : C('#7a4a28'), 0.002, 6); }
      sph(0, 0.36, 0.5, 0.3, 0.26, 0.26, C('#f2c896')); sph(0, 0.38, 0.77, 0.07, 0.06, 0.06, NOIR); yeux(0.52, 0.66, 0.13, 0.08);
    }],
    canyon: [function () { // cactus à lunettes
      T.membre([0, 0.2, 0], [0, 1.12, 0], 0.27, VERT); [-1, 1].forEach(function (s) { T.membre([s * 0.25, 0.55 + s * 0.08, 0], [s * 0.54, 0.6 + s * 0.08, 0], 0.12, VERT); T.membre([s * 0.55, 0.62 + s * 0.08, 0], [s * 0.55, 0.92 + s * 0.08, 0], 0.12, VERT); }); for (var i = 0; i < 9; i++) sph(Math.sin(i * 2.1) * 0.25, 0.3 + i * 0.1, 0.12 + Math.cos(i * 2.1) * 0.13, 0.03, 0.05, 0.03, BLANC);
      lunettes(1.06, 0.24, 0.13, 0.12); [0, 1, 2, 3, 4].forEach(function (k) { sph(Math.cos(k * 1.257) * 0.12, 1.42, Math.sin(k * 1.257) * 0.12, 0.09, 0.06, 0.09, ROSE); }); sph(0, 1.45, 0, 0.07, 0.06, 0.07, JAUNE);
    }, function () { // tonneau rayé
      [ROUGE, BLANC, ROUGE, BLANC, ROUGE].forEach(function (c, i) { cyl(0, 0.13 + i * 0.22, 0, 0.42 + 0.06 * Math.sin((i + 1) * 0.6), 0.42 + 0.06 * Math.sin((i + 0.4) * 0.6), 0.23, c); }); cyl(0, 1.15, 0, 0.36, 0.4, 0.06, NOIR); T.barre([0.1, 1.15, 0], [0.22, 1.4, 0.05], 0.03, C('#c9a06a'), 0.03, 6); sph(0.23, 1.43, 0.05, 0.1, 0.12, 0.1, JAUNE);
    }],
    neige: [function () { // bonhomme de neige casqué
      sph(0, 0.42, 0, 0.5, 0.44, 0.5, BLANC); sph(0, 1.02, 0, 0.34, 0.32, 0.34, BLANC); T.ajout(new THREE.SphereGeometry(1, 16, 8, 0, 6.2832, 0, 1.4), ROUGE, { y: 1.08, e: [0.38, 0.36, 0.38] }); T.barre([0, 1, 0.3], [0.03, 0.96, 0.68], 0.075, ORANGE, 0.004, 8); [-1, 1].forEach(function (s) { sph(s * 0.13, 1.1, 0.33, 0.045, 0.055, 0.03, NOIR); T.barre([s * 0.4, 0.55, 0], [s * 0.86, 0.86, 0.05], 0.035, BRUN, 0.02, 6); }); [0.34, 0.54].forEach(function (y) { sph(0, y, 0.49, 0.05, 0.05, 0.03, NOIR); }); T.ajout(new THREE.TorusGeometry(0.3, 0.08, 7, 16), TURQ, { y: 0.78, rx: 1.5708 });
    }, function () { // cadeau
      T.ajout(new THREE.BoxGeometry(0.98, 0.86, 0.98), VIOLET, { y: 0.43 }); T.ajout(new THREE.BoxGeometry(1.06, 0.2, 1.06), C('#a56af0'), { y: 0.88 }); T.ajout(new THREE.BoxGeometry(0.2, 1, 1.08), JAUNE, { y: 0.5 }); T.ajout(new THREE.BoxGeometry(1.08, 1, 0.2), JAUNE, { y: 0.5 }); [-1, 1].forEach(function (s) { sph(s * 0.2, 1.13, 0, 0.22, 0.13, 0.11, JAUNE, { rz: s * 0.5 }); });
    }],
    nuit: [function () { // donut debout
      T.ajout(new THREE.TorusGeometry(0.42, 0.24, 12, 26), C('#f0a850'), { y: 0.66 }); T.ajout(new THREE.TorusGeometry(0.42, 0.235, 12, 26), ROSE, { y: 0.66, z: 0.055 }); for (var i = 0; i < 16; i++) { var a = i * 0.95, r = 0.34 + (i % 3) * 0.08; T.ajout(new THREE.CapsuleGeometry(0.025, 0.07, 2, 6), [JAUNE, TURQ, BLANC, VIOLET][i % 4], { x: Math.cos(a) * r, y: 0.66 + Math.sin(a) * r, z: 0.285, rz: i * 1.7 }); }
    }, function () { // cône de chantier surpris
      T.ajout(new THREE.BoxGeometry(0.98, 0.1, 0.98), ORANGE, { y: 0.05 }); [[0.38, 0.3, 0.3, 0.25, ORANGE], [0.3, 0.235, 0.24, 0.52, BLANC], [0.235, 0.165, 0.26, 0.77, ORANGE], [0.165, 0.11, 0.2, 1, BLANC], [0.11, 0.06, 0.18, 1.19, ORANGE]].forEach(function (c) { cyl(0, c[3], 0, c[1], c[0], c[2], c[4]); }); yeux(0.55, 0.28, 0.12, 0.1); sph(0, 0.36, 0.36, 0.06, 0.07, 0.03, NOIR);
    }]
  };
  function forme(th, k) { T = new MOTO.Atelier(); F[th][k](); var g = T.fin(); return { corps: g, encre: MOTO.contour(g, 0.028) }; }

  // Rampe : tremplin incurvé, bordé de deux mâts à boules
  function rampe(th) {
    var K = C(th.vib[0]), K2 = C(th.vib[1]), s = new THREE.Shape(), i, n = 12, w = RAMPE.w; T = new MOTO.Atelier(); s.moveTo(0, -0.3); for (i = 0; i <= n; i++) s.lineTo(RAMPE.l * i / n, hauteurRampe(RAMPE.l * i / n)); s.lineTo(RAMPE.l, -0.3); s.closePath();
    var g = new THREE.ExtrudeGeometry(s, { depth: w * 2, bevelEnabled: false, curveSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(-w, 0, 0); T.ajout(g, K);
    [-1, 1].forEach(function (c) { T.barre([c * w, 0, -RAMPE.l + 0.1], [c * w, RAMPE.h + 1, -RAMPE.l + 0.1], 0.07, BLANC, 0.07, 8); sph(c * w, RAMPE.h + 1.12, -RAMPE.l + 0.1, 0.2, 0.2, 0.2, K2); for (i = 1; i < 6; i++) sph(c * w, hauteurRampe(i * 1.25) + 0.03, -i * 1.25, 0.11, 0.11, 0.11, i % 2 ? JAUNE : K2); });
    var corps = T.fin(), P = [], U = [], I = [], z;
    function bande(u0, u1, n, h, r) { for (i = 0; i <= n; i++) { var u = u0 + (u1 - u0) * i / n, b = P.length / 3; P.push(-(w - 0.14), h(u), -u, w - 0.14, h(u), -u); U.push(0, (u - u0) / r, 1, (u - u0) / r); if (i < n) I.push(b, b + 1, b + 3, b, b + 3, b + 2); } }
    bande(0.05, RAMPE.l, n, function (u) { return hauteurRampe(u) + 0.035; }, 3.75); bande(-17, -1, 4, function () { return 0.05; }, 8);
    z = new THREE.BufferGeometry(); z.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); z.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); z.setIndex(I); z.computeBoundingSphere();
    return { corps: corps, encre: MOTO.contour(corps, 0.045), dessus: z };
  }
  function chevrons(th) { // flèche montante, répétée sur la rampe et peinte au sol avant elle
    var c = TEX.toile(128, 128), g = c.getContext('2d'); g.fillStyle = '#ffcf2e'; g.fillRect(0, 0, 128, 128); g.lineJoin = 'miter'; [[7, TEX.ENCRE], [0, '#ff4f9a']].forEach(function (s) { g.fillStyle = s[1]; [-128, 0, 128].forEach(function (y) { var e = s[0]; g.beginPath(); g.moveTo(8 - e, y + 118 + e); g.lineTo(64, y + 14 - e * 2); g.lineTo(120 + e, y + 118 + e); g.lineTo(82 - e, y + 118 + e); g.lineTo(64, y + 84 + e); g.lineTo(46 + e, y + 118 + e); g.closePath(); g.fill(); }); }); g.fillStyle = TEX.ENCRE; g.fillRect(0, 0, 5, 128); g.fillRect(123, 0, 5, 128); return TEX.texture(c, true, true);
  }
  return { forme: forme, rampe: rampe, chevrons: chevrons };
})();
