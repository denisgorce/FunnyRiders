// Effets spéciaux des bonus et des impacts : particules dans le décor (EFX.jet) et animations par joueur (EFX.ecran)
var EFX = (function () {
  var N = 240, CEL = 128, FORMES = ['etoile', 'bouffee', 'goutte', 'flamme', 'anneau', 'eclat', 'bulle', 'eclair', 'tache', 'confetti', 'spirale', 'tortue', 'boule', 'huile', 'boulegum'];
  var COUL = { turbo: '#ffcf2e', bouclier: '#46c8ff', huile: '#a96af0', frein: '#6fdc4f', boue: '#b0713f', echange: '#ff5fa2', gomme: '#ff8fd0', fumee: '#c9c4d8', missile: '#ff5a3a', delta: '#46e0e8', pouvoir: '#ffcf2e' };
  var vifs = [], atlas = null, mesh = null, B = null, nQ = 0, monde = null, tmp = {}, tR = 0;

  // ---------- Images ----------
  function urlDe(c) { // adresse courte : l'image n'est décodée qu'une fois, au lieu d'être relue à chaque effet
    var b = atob(c.toDataURL().split(',')[1]), t = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) t[i] = b.charCodeAt(i); return "url(" + URL.createObjectURL(new Blob([t], { type: 'image/png' })) + ')';
  }
  function forme(g, k, S) { // dessin centré, contour encré, blanc à teinter
    var i, a, q, E = TEX.ENCRE; g.save(); g.translate(S / 2, S / 2); g.scale(S / 128, S / 128); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = E; g.fillStyle = '#fff'; g.lineWidth = 11; g.beginPath();
    if (k === 'etoile') { for (i = 0; i < 10; i++) { a = i * 0.6283 - 1.5708; q = i % 2 ? 24 : 54; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke(); g.fill(); }
    else if (k === 'bouffee') { [[-22, 8, 26], [20, 10, 28], [0, -18, 28], [-4, 18, 24]].forEach(function (b, j, L) { g.moveTo(b[0] + b[2], b[1]); g.arc(b[0], b[1], b[2], 0, 7); }); g.stroke(); g.fill(); g.globalAlpha = 0.2; g.fillStyle = E; g.beginPath(); g.ellipse(4, 28, 34, 13, 0, 0, 7); g.fill(); }
    else if (k === 'goutte') { g.moveTo(0, -52); g.bezierCurveTo(12, -20, 34, -2, 34, 18); g.arc(0, 18, 34, 0, Math.PI); g.bezierCurveTo(-34, -2, -12, -20, 0, -52); g.stroke(); g.fill(); g.globalAlpha = 0.9; g.lineWidth = 6; g.strokeStyle = '#fff'; }
    else if (k === 'flamme') { g.moveTo(0, -56); g.bezierCurveTo(10, -26, 40, -18, 36, 18); g.bezierCurveTo(34, 44, 14, 54, 0, 54); g.bezierCurveTo(-18, 54, -38, 40, -36, 14); g.bezierCurveTo(-34, -4, -20, -8, -18, -26); g.bezierCurveTo(-8, -20, -4, -34, 0, -56); g.lineWidth = 9; g.stroke(); g.fill(); g.fillStyle = '#ffffc8'; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(0, 28, 15, 20, 0, 0, 7); g.fill(); }
    else if (k === 'anneau') { g.lineWidth = 10; g.arc(0, 0, 54, 0, 7); g.stroke(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke(); }
    else if (k === 'eclat') { g.moveTo(-14, -46); g.lineTo(26, -8); g.lineTo(6, 46); g.lineTo(-24, 14); g.closePath(); g.stroke(); g.fill(); g.globalAlpha = 0.35; g.fillStyle = E; g.beginPath(); g.moveTo(26, -8); g.lineTo(6, 46); g.lineTo(0, 2); g.fill(); }
    else if (k === 'bulle') { var r = g.createRadialGradient(0, 0, 22, 0, 0, 56); r.addColorStop(0, 'rgba(255,255,255,.05)'); r.addColorStop(0.72, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = r; g.arc(0, 0, 56, 0, 7); g.fill(); if (S > 200) { g.restore(); return; } g.lineWidth = 9; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 41, 3.5, 4.5); g.stroke(); g.beginPath(); g.arc(0, 0, 41, 4.75, 4.9); g.stroke(); }
    else if (k === 'eclair') { g.moveTo(10, -54); g.lineTo(-30, 8); g.lineTo(-4, 8); g.lineTo(-14, 54); g.lineTo(30, -12); g.lineTo(4, -12); g.closePath(); g.stroke(); g.fill(); }
    else if (k === 'tache') { // éclaboussure ronde, avec des bras et des gouttes
      var h = hasard(5), bras = [], n = 9; for (i = 0; i < n; i++) { a = (i + h() * 0.5) / n * 6.2832; bras.push([Math.cos(a), Math.sin(a), 30 + h() * 14, 5 + h() * 6]); }
      [[TEX.ENCRE, 5], ['#fff', 0]].forEach(function (s) { g.fillStyle = g.strokeStyle = s[0]; g.beginPath(); g.ellipse(0, 0, 31 + s[1], 28 + s[1], 0.3, 0, 7); g.fill(); bras.forEach(function (b, j) { g.lineWidth = b[3] * 1.5 + s[1] * 2; g.beginPath(); g.moveTo(b[0] * 18, b[1] * 18); g.lineTo(b[0] * b[2], b[1] * b[2]); g.stroke(); g.beginPath(); g.arc(b[0] * b[2], b[1] * b[2], b[3] + s[1], 0, 7); g.fill(); if (j % 2) { g.beginPath(); g.arc(b[0] * 54, b[1] * 54, 3 + s[1] * 0.8, 0, 7); g.fill(); } }); });
      g.globalAlpha = 0.45; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-10, -12, 11, 6, -0.6, 0, 7); g.fill(); }
    else if (k === 'confetti') { g.rect(-22, -34, 44, 68); g.stroke(); g.fill(); }
    else if (k === 'spirale') { for (i = 0; i < 90; i++) { a = i * 0.17; q = 4 + i * 0.52; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.lineWidth = 16; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); }
    g.restore();
  }
  function preparer() { // tout est dessiné pendant le chargement, rien en pleine course
    if (atlas) return;
    var c = TEX.toile(CEL * 4, CEL * 4), g = c.getContext('2d'); FORMES.forEach(function (k, i) { g.save(); g.translate(i % 4 * CEL, Math.floor(i / 4) * CEL); forme(g, k, CEL); g.restore(); });
    g.save(); g.translate(CEL * 3, CEL * 3); var r = g.createRadialGradient(CEL / 2, CEL / 2, CEL * 0.3, CEL / 2, CEL / 2, CEL * 0.72); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.fillRect(0, 0, CEL, CEL); g.restore(); // case 15 : bords teintés
    atlas = TEX.texture(c);
    [['tortue', 'frein'], ['boule', 'boue'], ['huile', 'huile'], ['boulegum', 'gomme']].forEach(function (o) { var i = new Image(), n = FORMES.indexOf(o[0]); i.onload = function () { g.drawImage(i, n % 4 * CEL + 8, Math.floor(n / 4) * CEL + 8, CEL - 16, CEL - 16); atlas.needsUpdate = true; }; i.src = 'data:image/svg+xml,' + encodeURIComponent(icone(o[1]).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" ')); });
  }

  // ---------- Particules ----------
  function installer(M) {
    monde = M; vifs = []; preparer(); if (mesh) { mesh.geometry.dispose(); mesh.material.dispose(); }
    var g = new THREE.BufferGeometry(), ix = [], i; for (i = 0; i < N; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    B = {}; [['position', 3], ['coin', 2], ['color', 4], ['uv', 2]].forEach(function (a) { var t = B[a[0]] = new THREE.BufferAttribute(new Float32Array(N * 4 * a[1]), a[1]); t.setUsage(35048); g.setAttribute(a[0], t); }); g.setIndex(ix); g.setDrawRange(0, 0);
    var m = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = function (s) { s.vertexShader = 'attribute vec2 coin;\n' + s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); mvPosition.xy += coin; vColor.a *= smoothstep(1.1, 3.2, -mvPosition.z); gl_Position = projectionMatrix * mvPosition;'); };
    m.customProgramCacheKey = function () { return 'efx'; };
    mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 7; M.scene.add(mesh);
  }
  function retirer() { vifs = []; if (mesh) { if (mesh.parent) mesh.parent.remove(mesh); mesh.geometry.dispose(); mesh.material.dispose(); mesh = null; } }
  function quad(x, y, z, t, rot, f, c, a) {
    if (nQ >= N) return; var i = nQ++, p = B.position.array, k = B.coin.array, q = B.color.array, u = B.uv.array, co = Math.cos(rot) * t, si = Math.sin(rot) * t, u0 = f % 4 / 4 + 0.002, v1 = 1 - Math.floor(f / 4) / 4 - 0.002, C = [-1, -1, 1, -1, 1, 1, -1, 1], j;
    for (j = 0; j < 4; j++) { var X = C[j * 2], Y = C[j * 2 + 1], n = i * 4 + j; p[n * 3] = x; p[n * 3 + 1] = y; p[n * 3 + 2] = z; k[n * 2] = X * co - Y * si; k[n * 2 + 1] = X * si + Y * co; q[n * 4] = c[0]; q[n * 4 + 1] = c[1]; q[n * 4 + 2] = c[2]; q[n * 4 + 3] = a; u[n * 2] = u0 + (X + 1) / 2 * 0.246; u[n * 2 + 1] = v1 - (1 - Y) / 2 * 0.246; }
  }
  var teintes = {}; function rgb(h) { return teintes[h] || (teintes[h] = TEX.hex(h).map(function (v) { return v / 255; })); }
  function al(a, b) { return a + Math.random() * (b - a); }
  // o : n, f forme, c couleurs, t taille [début, fin], v vie, av / cote / haut décalage, el élan avant, disp dispersion, saut, g gravité, suit part de la vitesse de la moto
  function jet(m, o) {
    if (!mesh) return; var P = course.piste, S = posDe(m), a = P.cap(S), fx = Math.cos(a), fz = Math.sin(a), n = Math.max(1, Math.round(o.n * 0.55)), i;
    for (i = 0; i < n && vifs.length < N - 40; i++) {
      P.pos(S + (o.av || 0) + al(-1, 1) * (o.flou || 0.3), m.d + (o.cote || 0) + al(-1, 1) * (o.flou || 0.3), (o.haut || 0) + al(-1, 1) * (o.flou || 0.3) * 0.6, tmp);
      var e = m.v * (o.suit === undefined ? 0.9 : o.suit) + (o.el || 0), d = o.disp || 0, w = al(0, 6.28), r = d * Math.sqrt(Math.random());
      vifs.push({ x: tmp.x, y: tmp.y, z: tmp.z, vx: fx * e + Math.cos(w) * r, vy: (o.saut || 0) * al(0.5, 1.1), vz: fz * e + Math.sin(w) * r, g: o.g || 0, t0: o.t[0] * al(0.8, 1.2), t1: o.t[1], v: o.v * al(0.75, 1.1), a: 0, rot: o.droit ? 0 : al(0, 6.28), vr: o.droit ? 0 : al(-5, 5), f: FORMES.indexOf(o.f), c: rgb(o.c[i % o.c.length]), op: o.op || 1, frot: o.frot || 0, sol: tmp.y - (o.haut || 0) });
    }
  }
  function maj(dt) {
    if (!mesh) return; nQ = 0; tR += dt; var P = course.piste, i, k = 0;
    course.motos.forEach(function (m, j) { // effets qui durent, visibles par les autres joueurs
      function pt(av, co, h) { return P.pos(posDe(m) + av, m.d + co, h, tmp); }
      if (m.powT > 0) { m.fxP = (m.fxP || 0) + dt * 18; if (m.powK === 'tigrou') { pt(0, 0, 1.3 + m.z + Math.abs(Math.sin(tR * 6)) * 0.35); quad(tmp.x, tmp.y, tmp.z, 2.5 + Math.sin(tR * 9) * 0.12, 0, 6, rgb(m.powT < 1.5 && Math.floor(tR * 8) % 2 ? '#ffffff' : '#ff8fd0'), 0.95); } while (m.fxP > 1) { m.fxP--; jet(m, m.powK === 'rambo' ? { n: 1, f: 'flamme', c: [['#ff5a3a', '#ffcf2e', '#ff6fb1'][Math.floor(al(0, 3))]], t: [0.6, 0.1], v: 0.36, av: 0.7, haut: 0.8 + m.z, flou: 0.5, suit: 0.7, disp: 2, saut: 1.5 } : m.powK === 'barnabe' ? { n: 1, f: 'bouffee', c: ['#fff0c8', '#ffcf2e'], t: [0.3, 1.1], v: 0.5, haut: 0.2, flou: 1, suit: 0.4, disp: 2, saut: 1.4, op: 0.8 } : { n: 1, f: 'bulle', c: ['#ff8fd0', '#ffb8e2'], t: [0.2, 0.35], v: 0.8, haut: 1.4, flou: 1.2, suit: 0.8, saut: 1.4 }); } }
      if (m.peurT > 0) { m.fxF = (m.fxF || 0) + dt * 18; while (m.fxF > 1) { m.fxF--; jet(m, { n: 1, f: 'goutte', c: ['#8fe0ff', '#ffffff'], t: [0.18, 0.06], v: 0.5, haut: 1.9, flou: 0.3, suit: 0.9, disp: 3, saut: 3, g: 9, droit: 1 }); } }
      if (m.racc) { m.fxR = (m.fxR || 0) + dt * 16; while (m.fxR > 1) { m.fxR--; jet(m, { n: 1, f: 'bouffee', c: ['#e8c98a', '#c98a4a'], t: [0.2, 0.8], v: 0.5, av: -1, haut: 0.2, suit: 0.3, disp: 1.4, saut: 1, op: 0.7 }); } }
      if (m.bouclier) { pt(0, -Math.sin(m.lean) * 0.4, 1.05 + m.z); quad(tmp.x, tmp.y, tmp.z, 1.55 + Math.sin(tR * 6 + j) * 0.05, 0, 6, rgb(m.bouclierT < 6 && Math.floor(tR * 6) % 2 ? '#ffffff' : '#7fdcff'), 0.85); }
      if (m.turboT > 0) { m.fxT = (m.fxT || 0) + dt * 22; while (m.fxT > 1) { m.fxT--; jet(m, { n: 1, f: 'flamme', c: [['#ffe45a', '#ff9a24', '#ff4f3a', '#ff5fa2'][Math.floor(al(0, 4))]], t: [0.42, 0.08], v: 0.34, av: -1.15, haut: 0.55 + m.z, flou: 0.16, suit: 0.72, disp: 1.2, saut: 1, op: 0.95 }); } }
      if (m.huileT > 0 || m.boueT > 0) { m.fxS = (m.fxS || 0) + dt * 16; while (m.fxS > 1) { m.fxS--; jet(m, m.huileT > 0 ? { n: 1, f: 'bouffee', c: ['#d9c8f5', '#ffffff'], t: [0.25, 0.9], v: 0.6, av: -0.8, haut: 0.2, suit: 0.4, disp: 1.5, saut: 1.4, op: 0.8 } : { n: 1, f: 'goutte', c: ['#8a5630', '#b0713f'], t: [0.13, 0.06], v: 0.5, haut: 1.5, flou: 0.45, suit: 0.7, g: 9, droit: 1 }); } }
      if (m.fumeeT > 0 || m.gommeT > 0) { m.fxG = (m.fxG || 0) + dt * 14; while (m.fxG > 1) { m.fxG--; jet(m, m.fumeeT > 0 ? { n: 1, f: 'bouffee', c: ['#c9c4d8', '#a9a2bd'], t: [0.35, 0.95], v: 0.7, haut: 1.5, flou: 0.6, suit: 0.85, saut: 0.8, op: 0.85 } : { n: 1, f: 'goutte', c: ['#ff8fd0', '#ffb8e2'], t: [0.16, 0.05], v: 0.5, haut: 0.4, flou: 0.4, suit: 0.55, saut: 1.4, g: 8, droit: 1 }); } }
      if (m.der) { m.fxD = (m.fxD || 0) + dt * 15; while (m.fxD > 1) { m.fxD--; jet(m, m.derN && Math.random() < 0.6 ? { n: 1, f: 'eclat', c: [m.derN > 1 ? '#ff9a24' : '#46e0e8', '#ffffff'], t: [0.13, 0.04], v: 0.35, av: -0.8, cote: -m.der * 0.2, haut: 0.14, flou: 0.08, suit: 0.6, disp: 3, saut: 2.4, g: 9 } : { n: 1, f: 'bouffee', c: ['#ffffff', '#e2deec'], t: [0.2, 0.7], v: 0.5, av: -0.8, cote: -m.der * 0.25, haut: 0.12, flou: 0.1, suit: 0.35, disp: 1.2, saut: 0.8, op: 0.75 }); } }
      if (m.figure) { m.fxA = (m.fxA || 0) + dt * 12; while (m.fxA > 1) { m.fxA--; jet(m, { n: 1, f: 'etoile', c: [FETE[Math.floor(al(0, 4))]], t: [0.24, 0.05], v: 0.6, haut: m.z + 1, flou: 0.6, suit: 0.8 }); } }
      if (m.freinT > 0) { pt(0, -0.95, 1.95 + Math.abs(Math.sin(tR * 5)) * 0.18); quad(tmp.x, tmp.y, tmp.z, 0.5, Math.sin(tR * 5) * 0.15, 11, rgb('#ffffff'), 1); }
      if (m.resetT > 0) for (i = 0; i < 5; i++) { var w = tR * 5 + i * 1.2566; pt(Math.cos(w) * 0.55, Math.sin(w) * 0.55, 2.35); quad(tmp.x, tmp.y, tmp.z, 0.17, w, 0, rgb(i % 2 ? '#ff8fc4' : '#ffcf2e'), 1); }
    });
    course.missiles.forEach(function (x) { // traînée de fumée et flamme
      var q = { dist: x.dist, d: x.d, v: 0 }; x.fxT = (x.fxT || 0) + dt * 24; while (x.fxT > 1) { x.fxT--; jet(q, Math.random() < 0.55 ? { n: 1, f: 'bouffee', c: ['#ffffff', '#e2deec', '#ffd9b0'], t: [0.2, 0.75], v: 0.75, av: -0.9 - al(0, 1), haut: x.h, flou: 0.12, disp: 0.7, saut: 0.6, op: 0.92 } : { n: 1, f: 'flamme', c: ['#ffe45a', '#ff9a24', '#ff4f3a'], t: [0.4, 0.06], v: 0.2, av: -0.85, haut: x.h, flou: 0.06 }); }
    });
    for (i = 0; i < vifs.length; i++) {
      var p = vifs[i]; p.a += dt; if (p.a >= p.v) continue; vifs[k++] = p; var u = p.a / p.v, fr = p.frot ? Math.pow(p.frot, dt) : 1; p.vx *= fr; p.vz *= fr; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g && p.y < p.sol + 0.1) { p.y = p.sol + 0.1; p.vy *= -0.45; } p.rot += p.vr * dt;
      quad(p.x, p.y, p.z, p.t0 + (p.t1 - p.t0) * (1 - (1 - u) * (1 - u)), p.rot, p.f, p.c, p.op * Math.min(1, (1 - u) * 3));
    }
    vifs.length = k; mesh.geometry.setDrawRange(0, nQ * 6); mesh.visible = nQ > 0;
    for (var n in B) { B[n].clearUpdateRanges(); B[n].addUpdateRange(0, nQ * 4 * B[n].itemSize); B[n].needsUpdate = nQ > 0; }
  }
  var FETE = ['#ffcf2e', '#ff5fa2', '#46e0e8', '#ffffff'];
  // Dans le décor : visible par tous ceux qui ont la moto en vue
  function decor(type, m, plus) {
    if (!vues.some(function (v) { return Math.abs(v.moto.dist % course.piste.L - m.dist % course.piste.L) < 160; })) return;
    var c = COUL[plus] || COUL[type];
    if (type === 'bonus') { jet(m, { n: 14, f: 'etoile', c: FETE, t: [0.2, 0.05], v: 0.8, av: 3.2, haut: 2.3, disp: 5, saut: 4, g: 9 }); jet(m, { n: 8, f: 'confetti', c: [c, '#fff6dc'], t: [0.1, 0.07], v: 0.9, av: 3.2, haut: 2.3, disp: 5, saut: 4, g: 7 }); jet(m, { n: 1, f: 'anneau', c: [c], t: [0.3, 1.5], v: 0.35, av: 3.2, haut: 2.3, flou: 0.01 }); }
    else if (type === 'turbo') { jet(m, { n: 9, f: 'bouffee', c: ['#ffffff', '#ffe0b0', '#ffc27a'], t: [0.35, 1.2], v: 0.7, av: -1.2, haut: 0.4, suit: 0.35, disp: 3, saut: 1.4, op: 0.95 }); jet(m, { n: 1, f: 'anneau', c: ['#ffcf2e'], t: [0.3, 2.2], v: 0.35, av: -1, haut: 0.8, flou: 0.01, suit: 0.7 }); }
    else if (type === 'huile') { jet(m, { n: 14, f: 'goutte', c: ['#a96af0', '#6a35b8', '#46e0e8'], t: [0.2, 0.06], v: 0.8, av: -1.4, haut: 0.7, suit: 0.45, disp: 3, saut: 3.4, g: 10, droit: 1 }); }
    else if (type === 'frein' || type === 'boue') { jet(m, { n: 1, f: type === 'frein' ? 'tortue' : 'boule', c: ['#ffffff'], t: [0.55, 0.45], v: 1, av: 3, haut: 1.7, flou: 0.01, suit: 1, el: 62, saut: 7, g: 9 }); jet(m, { n: 10, f: type === 'frein' ? 'eclair' : 'tache', c: type === 'frein' ? ['#6fdc4f', '#ffe45a'] : ['#8a5630', '#b0713f'], t: [0.22, 0.05], v: 0.6, av: 3, haut: 1.6, el: 14, disp: 5, saut: 2 }); }
    else if (type === 'freinSubi') { jet(m, { n: 1, f: 'anneau', c: ['#6fdc4f'], t: [2, 0.3], v: 0.5, haut: 1.1, flou: 0.01, suit: 1 }); jet(m, { n: 10, f: 'eclair', c: ['#6fdc4f', '#ffe45a'], t: [0.26, 0.06], v: 0.7, haut: 1.8, disp: 4, saut: 3, g: 6 }); }
    else if (type === 'boueSubie') { jet(m, { n: 18, f: 'tache', c: ['#8a5630', '#b0713f', '#6a4020'], t: [0.28, 0.08], v: 0.8, haut: 1.5, disp: 6, saut: 4, g: 11 }); }
    else if (type === 'echange' || type === 'echangeSubi') { jet(m, { n: 2, f: 'spirale', c: ['#ff5fa2', '#46e0e8'], t: [2.4, 0.2], v: 0.7, haut: 1.2, flou: 0.05, suit: 1 }); jet(m, { n: 18, f: 'etoile', c: FETE, t: [0.24, 0.05], v: 0.9, haut: 1.2, disp: 6, saut: 5, g: 6, suit: 1 }); }
    else if (type === 'bouclierUse') { jet(m, { n: 14, f: 'eclat', c: ['#8fe0ff', '#ffffff', '#46c8ff'], t: [0.26, 0.08], v: 0.8, haut: 1.2, disp: 7, saut: 4, g: 9, suit: 1 }); jet(m, { n: 1, f: 'anneau', c: ['#8fe0ff'], t: [1.4, 2.8], v: 0.35, haut: 1.1, flou: 0.01, suit: 1 }); }
    else if (type === 'glisse') jet(m, { n: 12, f: 'goutte', c: ['#a96af0', '#6a35b8'], t: [0.2, 0.06], v: 0.7, haut: 0.3, disp: 5, saut: 3.4, g: 10, droit: 1 });
    else if (type === 'sortie') { jet(m, { n: 12, f: 'bouffee', c: ['#fff6dc', monde.th.route.gravier], t: [0.4, 1.5], v: 0.9, haut: 0.5, flou: 0.6, disp: 4, saut: 2, op: 0.95 }); jet(m, { n: 9, f: 'etoile', c: FETE, t: [0.26, 0.08], v: 0.9, haut: 1, disp: 5, saut: 6, g: 11 }); }
    else if (type === 'choc') { jet(m, { n: 8, f: 'etoile', c: ['#ffe45a', '#ffffff', '#ff9a24'], t: [0.2, 0.04], v: 0.5, cote: borner(plus.d - m.d, -0.6, 0.6), av: 0.9, haut: 0.9, disp: 5, saut: 3, g: 8, suit: 0.95 }); }
    else if (type === 'obstacle') { jet(m, { n: 12, f: 'etoile', c: ['#ffe45a', '#ffffff', '#ff9a24'], t: [0.26, 0.05], v: 0.7, av: 1.3, haut: 0.8, disp: 6, saut: 5, g: 9 }); jet(m, { n: 10, f: 'confetti', c: FETE, t: [0.13, 0.08], v: 0.9, av: 1.3, haut: 0.8, disp: 6, saut: 6, g: 9 }); jet(m, { n: 1, f: 'anneau', c: ['#ffffff'], t: [0.3, 1.8], v: 0.3, av: 1.3, haut: 0.8, flou: 0.01 }); }
    else if (type === 'figure' || type === 'atterrir') { jet(m, { n: 9, f: 'bouffee', c: ['#fff6dc', monde.th.route.gravier], t: [0.3, 1.2], v: 0.6, haut: 0.15, suit: 0.6, disp: 5, saut: 1, op: 0.9 }); if (type === 'figure') { jet(m, { n: 14, f: 'etoile', c: FETE, t: [0.28, 0.05], v: 1, haut: 1, disp: 6, saut: 7, g: 9, suit: 0.95 }); jet(m, { n: 1, f: 'anneau', c: ['#ffcf2e'], t: [0.4, 2.6], v: 0.4, haut: 0.9, flou: 0.01, suit: 1 }); } }
    else if (type === 'gomme') jet(m, { n: 12, f: 'boulegum', c: ['#ff8fd0', '#ffb8e2'], t: [0.3, 0.14], v: 0.9, haut: 1.5, disp: 14, saut: 6, g: 8, suit: 1 });
    else if (type === 'gommeSubi') { jet(m, { n: 14, f: 'tache', c: ['#ff8fd0', '#ffb8e2'], t: [0.26, 0.08], v: 0.7, haut: 1.1, disp: 5, saut: 4, g: 10 }); jet(m, { n: 1, f: 'bulle', c: ['#ff8fd0'], t: [0.4, 1.9], v: 0.5, haut: 1.2, flou: 0.01, suit: 1 }); }
    else if (type === 'missile') { jet(m, { n: 10, f: 'bouffee', c: ['#ffffff', '#ffe0b0', '#ffc27a'], t: [0.3, 1.3], v: 0.7, av: 1.2, haut: 1 + m.z, suit: 0.7, disp: 3, saut: 1, op: 0.95 }); jet(m, { n: 1, f: 'anneau', c: ['#ff9a24'], t: [0.2, 1.7], v: 0.3, av: 1.6, haut: 1 + m.z, flou: 0.01, suit: 1 }); }
    else if (type === 'missileTouche' || type === 'missileBoum') { // explosion de bande dessinée
      var q = type === 'missileTouche' ? m : { dist: plus.dist, d: plus.d, v: 0 }; jet(q, { n: 9, f: 'flamme', c: ['#ffe45a', '#ff9a24', '#ff4f3a'], t: [0.6, 1.5], v: 0.45, haut: 0.9, flou: 0.5, disp: 5, saut: 3, suit: 0.7 }); jet(q, { n: 13, f: 'bouffee', c: ['#ffc27a', '#8a7f9a', '#c9c4d8'], t: [0.5, 2], v: 1.1, haut: 0.8, flou: 0.5, disp: 6, saut: 3, op: 0.95, suit: 0.55 }); jet(q, { n: 12, f: 'etoile', c: FETE, t: [0.3, 0.06], v: 1, haut: 1, disp: 8, saut: 7, g: 9, suit: 0.8 }); jet(q, { n: 1, f: 'anneau', c: ['#ffe45a'], t: [0.4, 3.6], v: 0.4, haut: 1, flou: 0.01, suit: 0.8 });
    }
    else if (type === 'missileRate') jet(m, { n: 8, f: 'bouffee', c: ['#ffc27a', '#c9c4d8'], t: [0.3, 1.1], v: 0.7, av: 9, haut: 0.6, disp: 4, saut: 2, op: 0.95 });
    else if (type === 'delta') { jet(m, { n: 12, f: 'bouffee', c: ['#ffffff', '#c8f5ff'], t: [0.3, 1.1], v: 0.6, haut: 0.3 + m.z, suit: 0.5, disp: 4, saut: 1, op: 0.9 }); jet(m, { n: 12, f: 'confetti', c: FETE, t: [0.12, 0.08], v: 1, haut: 1.8 + m.z, disp: 5, saut: 4, g: 6 }); }
    else if (type === 'pouvoir') { jet(m, { n: 2, f: 'anneau', c: ['#ffcf2e', '#ffffff'], t: [0.4, plus === 'leo' ? 7 : 3.4], v: 0.55, haut: 1.1 + m.z, flou: 0.05, suit: 1 }); jet(m, { n: 20, f: 'etoile', c: FETE, t: [0.34, 0.06], v: 1, haut: 1.2 + m.z, disp: 8, saut: 6, g: 7, suit: 0.95 }); if (plus === 'reynard') jet(m, { n: 16, f: 'bouffee', c: ['#ffffff', '#ffb98a', '#ff9a45'], t: [0.5, 1.8], v: 0.8, haut: 1, flou: 0.6, disp: 4, saut: 2, suit: 0.3 }); }
    else if (type === 'bouscule' || type === 'croque') { jet(m, { n: 12, f: 'etoile', c: FETE, t: [0.3, 0.06], v: 0.9, haut: 1, disp: 7, saut: 6, g: 9, suit: 0.9 }); jet(m, { n: 1, f: 'anneau', c: ['#ffffff'], t: [0.4, 2.6], v: 0.35, haut: 1, flou: 0.01, suit: 1 }); }
    else if (type === 'ecrase') jet(m, { n: 12, f: 'eclat', c: ['#ffe0b0', '#ff9a24', '#ffffff'], t: [0.26, 0.08], v: 0.8, av: 1.6, haut: 0.8, disp: 7, saut: 6, g: 10 });
    else if (type === 'peur') jet(m, { n: 1, f: 'spirale', c: ['#ffcf2e'], t: [1.6, 0.2], v: 0.7, haut: 1.8, flou: 0.01, suit: 1 });
    else if (type === 'raccourci') { jet(m, { n: 6, f: 'bouffee', c: ['#e8c98a', '#fff6dc'], t: [0.3, 1.4], v: 0.8, haut: 0.4, disp: 4, saut: 2, suit: 0.6 }); }
    else if (type === 'ballon') { jet(m, { n: 26, f: 'confetti', c: [m.pilote.c, '#ff4f9a', '#ffcf2e', '#ffffff'], t: [0.17, 0.11], v: 1, av: -1, haut: 2.8, flou: 0.4, disp: 6, saut: 4, g: 8, suit: 0.85 }); jet(m, { n: 1, f: 'anneau', c: ['#ffffff'], t: [0.2, 1.7], v: 0.3, av: -1, haut: 2.8, flou: 0.01, suit: 1 }); }
    else if (type === 'elimine') jet(m, { n: 14, f: 'bouffee', c: ['#efe6ff', '#c9b8ff'], t: [0.4, 1.6], v: 1, haut: 1, flou: 0.6, disp: 4, saut: 3, suit: 0.7, op: 0.9 });
    else if (type === 'revit') jet(m, { n: 20, f: 'etoile', c: FETE, t: [0.32, 0.06], v: 1, haut: 1.2, disp: 7, saut: 6, g: 7, suit: 0.95 });
    else if (type === 'planches') { jet(m, { n: 26, f: 'confetti', c: ['#c98a4a', '#b5763a', '#ffcf2e', '#d89a58'], t: [0.42, 0.3], v: 1.3, av: 1.4, haut: 1.8, flou: 1.4, disp: 9, saut: 6, g: 11, suit: 0.7 }); jet(m, { n: 6, f: 'etoile', c: FETE, t: [0.3, 0.05], v: 0.8, av: 1.4, haut: 1.8, flou: 1, disp: 7, saut: 5, g: 8 }); }
    else if (type === 'mare') jet(m, { n: 14, f: 'goutte', c: { pluie: ['#cfe8ff', '#8fc4e8', '#ffffff'], neige: ['#ffffff', '#c8ecff'], cendres: ['#ffcf2e', '#ff7a2a', '#ff4f2a'], etoiles: ['#fff4a8', '#ff8fe8', '#8fe0ff'] }[plus] || ['#cfe8ff'], t: [0.2, 0.06], v: 0.6, av: 0.4, haut: 0.1, flou: 0.5, suit: 0.75, disp: 4, saut: 5, g: 13, droit: 1 });
    else if (type === 'bossImpact') { var z = { dist: plus.s, d: plus.d, v: 0 }, cb = monde.boss ? monde.boss.tir : '#ff9a24'; jet(z, { n: 12, f: 'tache', c: [cb, '#ffffff', cb], t: [0.5, 0.12], v: 0.8, haut: 0.5, disp: 7, saut: 6, g: 11 }); jet(z, { n: 9, f: 'bouffee', c: ['#fff6dc', '#e2deec'], t: [0.5, 1.9], v: 0.8, haut: 0.4, disp: 5, saut: 2 }); jet(z, { n: 1, f: 'anneau', c: ['#ffffff'], t: [0.4, 3.4], v: 0.4, haut: 0.5, flou: 0.01 }); }
    else if (type === 'bossTouche') jet(m, { n: 16, f: 'etoile', c: FETE, t: [0.32, 0.06], v: 1, haut: 1, disp: 8, saut: 7, g: 9, suit: 0.8 });
    else if (type === 'bossKo' || type === 'bossBlesse') { var bo = course.boss, y = { dist: bo.s, d: bo.c * (course.piste.demi + 8), v: 0 }; jet(y, { n: type === 'bossKo' ? 40 : 18, f: 'etoile', c: FETE, t: [0.9, 0.15], v: 1.6, haut: 9, flou: 3, disp: 12, saut: 9, g: 8 }); jet(y, { n: 14, f: 'bouffee', c: ['#ffffff', '#ffc27a', '#c9c4d8'], t: [1, 4], v: 1.2, haut: 7, flou: 3, disp: 7, saut: 3 }); }
    else if (type === 'fumee') jet(m, { n: 22, f: 'bouffee', c: ['#c9c4d8', '#a9a2bd', '#e2deec'], t: [0.4, 2], v: 1.3, av: -0.8, haut: 0.8, suit: 0.5, disp: 7, saut: 2.4, op: 0.95 });
    else if (type === 'fumeeSubie') jet(m, { n: 12, f: 'bouffee', c: ['#c9c4d8', '#a9a2bd'], t: [0.4, 1.7], v: 1, haut: 1.3, suit: 0.9, disp: 4, saut: 2, op: 0.95 });
    else if (type === 'bord') jet(m, { n: 3, f: 'bouffee', c: ['#fff6dc', monde.th.route.gravier], t: [0.16, 0.6], v: 0.45, cote: plus * 0.3, haut: 0.12, suit: 0.55, disp: 1.5, saut: 1.2, op: 0.9 });
    else if (type === 'klaxon') { jet(m, { n: 1, f: 'anneau', c: ['#ffffff'], t: [0.2, 1.9], v: 0.45, av: 0.6, haut: 1.1 + m.z, flou: 0.01, suit: 1 }); jet(m, { n: 1, f: 'anneau', c: ['#ffcf2e'], t: [0.1, 1.2], v: 0.45, av: 0.6, haut: 1.1 + m.z, flou: 0.01, suit: 1 }); }
    else if (type === 'retombe') jet(m, { n: 4, f: 'bouffee', c: ['#fff6dc'], t: [0.18, 0.6], v: 0.4, av: 0.6, haut: 0.12, suit: 0.7, disp: 2, saut: 0.8, op: 0.8 });
    else if (type === 'expire') jet(m, { n: 5, f: 'bouffee', c: ['#c9c4d4'], t: [0.12, 0.4], v: 0.7, haut: 1.8, saut: 1.6, suit: 0.95, op: 0.85 });
  }

  // ---------- Écran d'un joueur ----------
  // Un seul maillage par vue, posé sur l'image par la carte graphique : aucune page à recomposer, donc aucun à-coup.
  // Repère : y de -1 (bas) à 1 (haut), x dans la même unité ; f = case de la planche
  var NE = 72, SALE = [[-0.95, 0.35, 0.5], [0.55, 0.62, 0.42], [1.15, 0.1, 0.55], [-0.35, 0.72, 0.36], [-1.35, -0.2, 0.42], [0.1, -0.35, 0.3], [0.95, -0.5, 0.36]], NUEES = [[-0.02, 0.16, 0.42], [-0.92, 0.42, 0.42], [0.95, 0.34, 0.45], [-0.6, -0.24, 0.36], [0.62, -0.28, 0.38]], COULE = [-1.5, -1.05, -0.55, -0.12, 0.38, 0.86, 1.3, 1.62];
  function calque() { // un par joueur
    var g = new THREE.BufferGeometry(), ix = [], i; for (i = 0; i < NE; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    [['position', 3], ['uv', 2], ['color', 4]].forEach(function (a) { var t = new THREE.BufferAttribute(new Float32Array(NE * 4 * a[1]), a[1]); t.setUsage(35048); g.setAttribute(a[0], t); }); g.setIndex(ix); g.setDrawRange(0, 0);
    var m = new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = function (s) { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = vec4(0.0); gl_Position = vec4(transformed.xy, 0.0, 1.0);'); }; m.customProgramCacheKey = function () { return 'calque'; };
    var o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 30; o.visible = false; return o;
  }
  var Q = null, nE = 0, aE = 1;
  function pose(x, y, t, rot, f, c, a, tx) { // tx : largeur différente de la hauteur
    if (nE >= NE || a <= 0.01) return; var i = nE++, p = Q.position.array, u = Q.uv.array, q = Q.color.array, co = Math.cos(rot), si = Math.sin(rot), u0 = f % 4 / 4 + 0.002, v1 = 1 - Math.floor(f / 4) / 4 - 0.002, j, w = tx || t;
    for (j = 0; j < 4; j++) { var X = j === 1 || j === 2 ? 1 : -1, Y = j > 1 ? 1 : -1, n = i * 4 + j; p[n * 3] = (x + X * w * co - Y * t * si) / aE; p[n * 3 + 1] = y + X * w * si + Y * t * co; u[n * 2] = u0 + (X + 1) / 2 * 0.246; u[n * 2 + 1] = v1 - (1 - Y) / 2 * 0.246; q[n * 4] = c[0]; q[n * 4 + 1] = c[1]; q[n * 4 + 2] = c[2]; q[n * 4 + 3] = a; }
  }
  function voile(c, a) { pose(0, 0, 1, 0, 15, c, a, aE); } // bords de l'image teintés
  // Dessine l'écran d'un joueur ; renvoie vrai s'il y a quelque chose à montrer
  function peindre(v, dt, aspect) {
    var o = v.calque, m = v.moto, i, q, k = 0, t = tR; Q = o.geometry.attributes; nE = 0; aE = aspect; var L = v.eclats;
    if (m.spectre) voile(rgb('#8f4fe0'), 0.3);
    if (m.bouclier) voile(rgb('#46c8ff'), m.bouclierT < 6 && Math.floor(t * 4) % 2 ? 0.1 : 0.3); if (m.powT > 0) voile(rgb(m.pilote.c), 0.5 * Math.min(1, m.powT * 2)); if (m.freinT > 0) voile(rgb('#6fdc4f'), 0.4 * Math.min(1, m.freinT * 2));
    if (m.turboT > 0.1 && !m.mini) for (i = 0; i < 6; i++) { q = i % 2 ? 1 : -1; var e = Math.min(1, m.turboT * 2) * (0.3 + 0.07 * Math.sin(t * 13 + i * 2.1)); pose(q * (aE - e * 0.42), -0.86 + Math.floor(i / 2) * 0.42, e, q * 0.5, 3, rgb(['#ff9a24', '#ffcf2e', '#ff6a2a'][i % 3]), 0.92, e * 0.62); }
    if (m.asp > 0.15) for (i = 0; i < 6; i++) { q = i % 2 ? 1 : -1; e = (t * 2.6 + i * 0.37) % 1; pose(q * (aE * (0.62 + 0.4 * e)), -0.35 + Math.floor(i / 2) * 0.42 + e * (Math.floor(i / 2) - 1) * 0.2, 0.012 + 0.012 * e, q * (Math.floor(i / 2) - 1) * 0.25, 9, [1, 1, 1], 0.5 * m.asp * Math.sin(e * 3.14), 0.09 + 0.12 * e); } // filets d'air : l'élan se charge
    if (m.der && m.derN) for (i = 0; i < 2; i++) { e = 0.07 + 0.035 * Math.abs(Math.sin(t * 21 + i * 1.9)); pose(-m.der * (aE - 0.2 - i * 0.17), -0.88 + i * 0.05, e, t * 9 + i, 5, rgb(m.derN > 1 ? '#ff9a24' : '#46e0e8'), 0.95); } // étincelles : bleu puis orange selon le mini turbo gagné
    if (m.boueT > 0) for (i = 0; i < SALE.length; i++) { q = SALE[i]; pose(q[0] * aE / 1.6, q[1] - (2.5 - Math.min(2.5, m.boueT)) * 0.07 * (1 + i % 3), q[2], i * 1.7, 8, rgb(i % 2 ? '#8a5630' : '#6f4526'), Math.min(1, m.boueT * 1.6)); }
    if (m.gommeT > 0) for (i = 0; i < COULE.length; i++) { e = 0.24 + (i * 37 % 5) * 0.045 + Math.sin(t * 2 + i) * 0.015; pose(COULE[i] * aE / 1.7, 1.02 - e * 0.45, e, Math.PI, 2, rgb(i % 2 ? '#ff8fd0' : '#ffa8dc'), Math.min(1, m.gommeT * 2.5), e * 0.72); }
    if (m.fumeeT > 0) for (i = 0; i < NUEES.length; i++) { q = NUEES[i]; pose(q[0] * aE / 1.6 + Math.sin(t * 0.9 + i * 2) * 0.05, q[1] + Math.cos(t * 0.7 + i) * 0.03, q[2], Math.sin(t * 0.5 + i) * 0.2, 1, rgb(i % 2 ? '#cbc6da' : '#b7b1c8'), 0.93 * Math.min(1, m.fumeeT * 1.4, (3 - m.fumeeT) * 5 + 0.2), q[2] * 1.2); }
    if (v.voileT > 0) { v.voileT -= dt; voile(rgb(v.voileC), 0.85 * Math.max(0, v.voileT / v.voileD)); }
    if (v.sonneT > 0) { v.sonneT -= dt; for (i = 0; i < 4; i++) { q = t * 5 + i * 1.571; pose(Math.cos(q) * 0.42, 0.34 + Math.sin(q) * 0.1, 0.075 + Math.sin(q) * -0.02, q, 0, rgb(i % 2 ? '#ff8fc4' : '#ffcf2e'), Math.min(1, v.sonneT * 3)); } }
    for (i = 0; i < L.length; i++) { q = L[i]; q.a += dt; if (q.a >= q.v) continue; L[k++] = q; var u = q.a / q.v; q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; pose(q.x, q.y, q.t0 + (q.t1 - q.t0) * (1 - (1 - u) * (1 - u)), q.r, q.f, q.c, q.op * Math.min(1, (1 - u) * 3)); } L.length = k;
    if (!nE) return o.visible = false; o.geometry.setDrawRange(0, nE * 6); for (var n in Q) { Q[n].clearUpdateRanges(); Q[n].addUpdateRange(0, nE * 4 * Q[n].itemSize); Q[n].needsUpdate = true; } return o.visible = true;
  }
  function teinter(v, c, d) { v.voileC = c; v.voileT = v.voileD = d; }
  function eclats(v, n, f, C, o) { o = o || {}; for (var i = 0; i < n && v.eclats.length < 24; i++) { var w = al(0, 6.28), d = (o.disp || 1.3) * al(0.6, 1); v.eclats.push({ x: o.x || 0, y: o.y || 0, vx: Math.cos(w) * d, vy: Math.sin(w) * d + (o.saut || 0), g: o.g || 0, t0: o.t0 || 0.07, t1: o.t1 || 0.03, r: w, vr: o.droit ? 0 : al(-5, 5), f: FORMES.indexOf(f), c: rgb(C[i % C.length]), op: o.op || 1, v: (o.v || 0.7) * al(0.8, 1.1), a: 0 }); } }
  function anneau(v, c, t1) { eclats(v, 1, 'anneau', [c], { disp: 0, t0: 0.05, t1: t1 || 0.7, v: 0.4, droit: 1 }); }
  // Un évènement, un seul effet, court : la route reste toujours lisible
  function ecran(v, type, m, plus) {
    var k = COUL[plus] || COUL[type], OR = ['#ffcf2e', '#ff8fc4', '#ffffff'];
    if (type === 'bonus') return; // l'éclat du bonus dans le décor suffit
    if (type === 'huile' || type === 'gomme' || type === 'fumee' || type === 'delta' || type === 'missile' || type === 'frein' || type === 'boue') anneau(v, k, 0.6);
    else if (type === 'turbo') v.sec = Math.max(v.sec, 0.25);
    else if (type === 'echange' || type === 'echangeSubi') { eclats(v, 2, 'spirale', ['#ff5fa2', '#46e0e8'], { disp: 0, t0: 1.5, t1: 0.1, v: 0.9 }); teinter(v, '#ff5fa2', 0.9); }
    else if (type === 'bouclierUse') { eclats(v, 7, 'eclat', ['#8fe0ff', '#ffffff'], { t0: 0.09, disp: 1.7, g: 1.4 }); teinter(v, '#46c8ff', 0.5); }
    else if (type === 'missileTouche' || type === 'bossTouche') { teinter(v, '#ff5a3a', 0.9); v.sonneT = 1.2; v.sec = 1; anneau(v, '#ffcf2e', 1.2); }
    else if (type === 'missileOk' || type === 'bossBlesse') eclats(v, 6, 'etoile', OR, { y: 0.3 });
    else if (type === 'pouvoir') { eclats(v, 8, 'etoile', [m.pilote.c, '#ffffff', '#ffcf2e'], { disp: 1.7, t0: 0.09 }); anneau(v, m.pilote.c, 1.1); v.sec = Math.max(v.sec, 0.4); }
    else if (type === 'ballon') { teinter(v, '#ff3f55', 0.7); v.sec = Math.max(v.sec, 0.7); } else if (type === 'elimine') teinter(v, '#8f4fe0', 1.4); else if (type === 'revit') { teinter(v, '#5fe06a', 0.8); eclats(v, 8, 'etoile', OR, { y: 0.1 }); }
    else if (type === 'peur') { teinter(v, '#8f4fe0', 1.2); v.sec = 0.8; }
    else if (type === 'croque' || type === 'bouscule') { teinter(v, '#ffffff', 0.4); v.sec = 0.9; }
    else if (type === 'raccourci') teinter(v, '#5fe06a', 0.6);
    else if (type === 'bossImpact') v.sec = Math.max(v.sec, 0.35);
    else if (type === 'bossKo' || type === 'arrivee') eclats(v, 20, type === 'arrivee' ? 'confetti' : 'etoile', ['#ff4f9a', '#ffc21f', '#19c0c9', '#8f4fe0', '#5fc94a'], { y: 0.5, disp: 1.6, saut: 0.8, g: 1.5, v: 1.7, t0: 0.05, t1: 0.05 });
    else if (type === 'gommeSubi') v.sec = Math.max(v.sec, 0.3);
    else if (type === 'boueSubie') v.sec = Math.max(v.sec, 0.4);
    else if (type === 'obstacle') { teinter(v, '#ff3f55', 0.5); eclats(v, 5, 'etoile', ['#ffe45a', '#ffffff'], { y: -0.1, g: 1.6, saut: 0.6 }); v.tangue = (m.d > plus.d ? 1 : -1) * 0.1; }
    else if (type === 'figure') eclats(v, 6, 'etoile', OR, { y: -0.35, disp: 1.1, saut: 0.5, g: 1.6 });
    else if (type === 'glisse') v.sonneT = 1.1;
    else if (type === 'sortie') { teinter(v, '#ff3f55', 0.7); v.sonneT = 1.2; v.tangue = (m.d > 0 ? 1 : -1) * 0.12; }
    else if (type === 'choc') v.tangue = (plus.d > m.d ? -1 : 1) * 0.06;
  }
  function chauffer(on) { if (!mesh) return; if (on) quad(0, 0, 0, 0.01, 0, 0, [1, 1, 1], 0.01); mesh.geometry.setDrawRange(0, on ? 6 : 0); nQ = 0; }
  return { url: urlDe, preparer: preparer, chauffer: chauffer, installer: installer, retirer: retirer, maj: maj, jet: jet, decor: decor, ecran: ecran, calque: calque, peindre: peindre, nb: function () { return nQ; } };
})();
