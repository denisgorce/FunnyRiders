// Bandes d'accélération, et looping du Canyon Disco. La trajectoire de l'anneau est dans track.js (creerBoucle, voie, pos), les règles dans sim.js.
(function () {
  function rond(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function chevron(g, x, y, l, h, e) { g.lineWidth = e; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - l, y + h); g.lineTo(x, y); g.lineTo(x + l, y + h); g.stroke(); }
  function C(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }
  function toileBande() { // tapis cyan bordé de rose, grands chevrons jaunes très étirés : au ras de la route, l'œil les voit comme des flèches
    var c = TEX.toile(128, 256), g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 128, 0); f.addColorStop(0, '#0fa8ff'); f.addColorStop(0.5, '#35f0ff'); f.addColorStop(1, '#0fa8ff'); g.fillStyle = f; g.fillRect(0, 0, 128, 256);
    g.lineJoin = 'round'; [[TEX.ENCRE, 9], ['#ffe61f', 0]].forEach(function (q) { [-256, 0, 256].forEach(function (y) { g.fillStyle = g.strokeStyle = q[0]; g.lineWidth = 8 + q[1] * 2; g.beginPath(); g.moveTo(64, y + 26); g.lineTo(106, y + 160); g.lineTo(106, y + 232); g.lineTo(64, y + 118); g.lineTo(22, y + 232); g.lineTo(22, y + 160); g.closePath(); g.fill(); g.stroke(); }); });
    g.fillStyle = '#ff3fa8'; g.fillRect(0, 0, 11, 256); g.fillRect(117, 0, 11, 256); return TEX.texture(c, true, true);
  }
  function geometrie(P, U, I, K) { var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (K) g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); return g; }

  // Toutes les bandes de la course en un seul maillage, bouts arrondis
  Monde.prototype.poserBandes = function (L) {
    if (!L || !L.length) return null; var P = this.piste, p = [], u = [], ix = [], l = BANDE.l, w = BANDE.w, r = 0.85, U = [0, 0.08, 0.25, 0.5, r, l * 0.35, l * 0.65, l - r, l - 0.5, l - 0.25, l - 0.08, l];
    L.forEach(function (b) { U.forEach(function (x, i) { var e = Math.min(x, l - x), q = e >= r ? w : w - r + Math.sqrt(r * r - (r - e) * (r - e)), n = p.length / 3, k = P.voie(b.s + x).k; [-q, q].forEach(function (y) { var z = P.pos(b.s + x, b.d + y / k, 0.055); p.push(z.x, z.y, z.z); u.push((y + w) / (2 * w), x / 14); }); if (i) ix.push(n - 2, n - 1, n + 1, n - 2, n + 1, n); }); });
    var g = this.garder(geometrie(p, u, ix)), t = this.garder(toileBande()), m = new THREE.Mesh(g, this.garder(new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }))); m.frustumCulled = false; m.renderOrder = 3; m.userData = { t: t }; this.scene.add(m); return m;
  };

  // Construit avec le décor : anneau, entonnoir d'entrée et de sortie, portique et boule à facettes
  Monde.prototype.looping = function () {
    var P = this.piste, B = P.boucle; if (!B) return; var self = this, dm = P.demi, hw = B.k * dm + 0.35, a0 = P.cap(B.s), dr = [-Math.sin(a0), Math.cos(a0)], N = 72, i, j;
    var p = [], n = [], c = [], ix = [], ROSE = C('#ff3f9f'), CREME = C('#fff6dc'), OR = C('#ffc21f'), CYAN = C('#19d3e6'), VIOLET = C('#7a35e8'), NUIT = C('#43208f');
    function pt(w, x, h) { return P.pos(BOUCLE + w, x / B.k, h); }
    // bande le long de l'anneau, de (xa, ha) à (xb, hb) dans la section, tournée vers (nx, nh)
    function rail(xa, ha, xb, hb, nx, nh, coul) {
      for (i = 0; i < N; i++) { var b = p.length / 3, k = coul(i); [i, i + 1].forEach(function (q) { var w = q / N * B.L, A = pt(w, xa, ha), D = pt(w, xb, hb), b0 = pt(w, 0, 0), b1 = pt(w, 0, 1), v = [b1.x - b0.x, b1.y - b0.y, b1.z - b0.z]; [A, D].forEach(function (z) { p.push(z.x, z.y, z.z); n.push(dr[0] * nx + v[0] * nh, v[1] * nh, dr[1] * nx + v[2] * nh); c.push(k[0], k[1], k[2]); }); }); face(b, b + 1, b + 3); face(b, b + 3, b + 2); }
    }
    function face(q, r, s) { // ordre des sommets selon la normale voulue
      var A = q * 3, D = r * 3, E = s * 3, ux = p[D] - p[A], uy = p[D + 1] - p[A + 1], uz = p[D + 2] - p[A + 2], vx = p[E] - p[A], vy = p[E + 1] - p[A + 1], vz = p[E + 2] - p[A + 2], o = (uy * vz - uz * vy) * n[A] + (uz * vx - ux * vz) * n[A + 1] + (ux * vy - uy * vx) * n[A + 2]; if (o >= 0) ix.push(q, r, s); else ix.push(q, s, r);
    }
    function raies(x, y, m) { return function (i) { return Math.floor(i / m) % 2 ? x : y; }; }
    rail(-hw - 0.3, -0.42, hw + 0.3, -0.42, 0, -1, raies(OR, ROSE, 3)); // dessous, bien visible de loin
    [-1, 1].forEach(function (s) { var x = s * hw, y = s * (hw + 0.3); rail(x, 0, x, 0.5, -s, 0, raies(ROSE, CREME, 2)); rail(x, 0.5, x + s * 0.06, 0.6, -s * 0.7, 0.7, raies(ROSE, CREME, 2)); rail(x + s * 0.06, 0.6, y - s * 0.06, 0.6, 0, 1, raies(ROSE, CREME, 2)); rail(y - s * 0.06, 0.6, y, 0.5, s * 0.7, 0.7, raies(ROSE, CREME, 2)); rail(y, 0.5, y, -0.42, s, 0, raies(ROSE, CREME, 2)); });
    function geo(g, coul, x, y, z, m) { // ajoute une forme, éventuellement transformée
      if (m) g.applyMatrix4(m); g.translate(x, y, z); var A = g.attributes.position, M = g.attributes.normal, b = p.length / 3, I = g.index, q; for (q = 0; q < A.count; q++) { p.push(A.getX(q), A.getY(q), A.getZ(q)); n.push(M.getX(q), M.getY(q), M.getZ(q)); var k = typeof coul === 'function' ? coul(q) : coul; c.push(k[0], k[1], k[2]); } for (q = 0; q < I.count; q++) ix.push(b + I.getX(q)); g.dispose();
    }
    for (i = 1; i < 20; i++) [-1, 1].forEach(function (s) { var q = pt(i / 20 * B.L, s * (hw + 0.15), 0.72); geo(new THREE.SphereGeometry(0.3, 12, 8), i % 2 ? OR : CYAN, q.x, q.y, q.z); });
    // Portique : deux mâts rayés, une poutre au sommet, un axe et sa boule à facettes au centre
    var o = P.point(B.s, 0, 0), W = dm + 2.35, H = 2 * B.R + 1.6, cote = new THREE.Matrix4().makeRotationY(-a0);
    [-1, 1].forEach(function (s) {
      var x = o.x + dr[0] * W * s, z = o.z + dr[1] * W * s, h = H / 9; for (j = 0; j < 9; j++) geo(new THREE.CylinderGeometry(0.42, 0.42, h, 14, 1, true), j % 2 ? CREME : VIOLET, x, o.y + h * (j + 0.5), z); geo(new THREE.CylinderGeometry(0.8, 1, 1.6, 16), OR, x, o.y - 0.1, z); geo(new THREE.SphereGeometry(0.85, 16, 11), ROSE, x, o.y + H + 0.3, z);
    });
    [[H - 0.35, 0.3, VIOLET], [B.R, 0.16, CREME]].forEach(function (q) { geo(new THREE.CylinderGeometry(q[1], q[1], 2 * W, 12).rotateX(Math.PI / 2), q[2], o.x, o.y + q[0], o.z, cote); });
    var F = [CREME, ROSE, CYAN, OR, C('#c9b8ff'), VIOLET], bo = new THREE.SphereGeometry(2.3, 20, 14), T = bo.toNonIndexed(), idx = [], u; for (u = 0; u < T.attributes.position.count; u++) idx.push(u); T.setIndex(idx); bo.dispose(); geo(T, function (j) { return F[(Math.floor(j / 6) * 7 + 3) % 6]; }, o.x, o.y + B.R, o.z);
    // Entonnoir : muret arrondi le long de la voie fermée, sol peint derrière lui
    var att = []; [[-B.av, -0.6, 1], [0.6, B.ap, -1]].forEach(function (z) {
      var M = Math.round((z[1] - z[0]) / 2), prof = [[0, 0, -1, 0.1], [0.04, 0.4, -0.95, 0.35], [0.16, 0.56, -0.5, 0.85], [0.34, 0.56, 0.5, 0.85], [0.46, 0.4, 0.95, 0.35], [0.5, 0, 1, 0.1]];
      for (i = 0; i <= M; i++) {
        var w = z[0] + (z[1] - z[0]) * i / M, V = P.voie(B.s + w), l = V.c + z[2] * V.k * dm, b = p.length / 3, k = Math.floor(i / 2) % 2 ? ROSE : CREME, ap = Math.floor((i + 1) / 2) % 2 ? ROSE : CREME, ex = z[2] * dm;
        [k, ap].forEach(function (k) { prof.forEach(function (q) { var x = l + z[2] * q[0]; if ((ex - x) * z[2] < 0) x = ex; var A = P.point(B.s + w, x, q[1]); p.push(A.x, A.y, A.z); n.push(dr[0] * q[2] * z[2], q[3], dr[1] * q[2] * z[2]); c.push(k[0], k[1], k[2]); }); });
        if (i < M) for (j = 0; j < 5; j++) att.push([b + 6 + j, b + 7 + j, b + 17 + j], [b + 6 + j, b + 17 + j, b + 16 + j]);
        b = p.length / 3; k = Math.floor(i / 3) % 2 ? VIOLET : NUIT; ap = Math.floor((i + 1) / 3) % 2 ? VIOLET : NUIT; [k, ap].forEach(function (k, s) { [l + z[2] * 0.3, ex].forEach(function (x) { if ((ex - x) * z[2] < 0) x = ex; var A = P.point(B.s + w, x, 0.045); p.push(A.x, A.y, A.z); n.push(0, 1, 0); c.push(k[0], k[1], k[2]); }); }); if (i < M) att.push([b + 2, b + 3, b + 17], [b + 2, b + 17, b + 16]);
      }
    });
    att.forEach(function (f) { face(f[0], f[1], f[2]); });
    var g = this.garder(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeBoundingSphere(); var corps = new THREE.Mesh(g, this.matV);
    // Piste de l'anneau : teinte qui change lentement, lignes continues, chevrons espacés (rien qui clignote)
    var ct = TEX.toile(256, 256), q = ct.getContext('2d'); q.fillStyle = '#d2d2d2'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#ffffff'; chevron(q, 128, 96, 34, 40, 20); q.fillStyle = '#fffaf0'; q.fillRect(10, 0, 9, 256); q.fillRect(237, 0, 9, 256); var tx = this.garder(TEX.texture(ct, true, true));
    var P2 = [], U2 = [], K2 = [], I2 = [], T2 = [C('#9a5cff'), C('#d44df0'), C('#ff5fb4'), C('#ff8f5a'), C('#ff6fa0'), C('#a45cff'), C('#4f8dff'), C('#6f7dff')];
    for (i = 0; i <= N; i++) { var f = i / N, y = f * 7, m0 = T2[Math.min(7, Math.floor(y))], m1 = T2[Math.min(7, Math.floor(y) + 1)]; y -= Math.floor(y); [-hw, hw].forEach(function (x, s) { var A = pt(f * B.L, x, 0.01), e = 0.86 + 0.14 * Math.cos(f * 6.2832); P2.push(A.x, A.y, A.z); U2.push(s, f * 12); K2.push((m0[0] + (m1[0] - m0[0]) * y) * e, (m0[1] + (m1[1] - m0[1]) * y) * e, (m0[2] + (m1[2] - m0[2]) * y) * e); }); if (i < N) I2.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); }
    var g2 = this.garder(geometrie(P2, U2, I2, K2)); g2.computeBoundingSphere(); var sol = new THREE.Mesh(g2, this.garder(new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, side: THREE.DoubleSide })));
    // Panneau au-dessus de la route, avant l'entonnoir
    var cp = TEX.toile(1024, 256), z = cp.getContext('2d'); z.fillStyle = TEX.ENCRE; rond(z, 4, 4, 1016, 248, 70); z.fill(); var gr = z.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, '#ff3f9f'); gr.addColorStop(1, '#7a35e8'); z.fillStyle = gr; rond(z, 18, 18, 988, 220, 58); z.fill(); z.font = '400 170px ' + TEX.TITRE; z.textBaseline = 'middle'; z.lineJoin = 'round'; z.strokeStyle = TEX.ENCRE; z.lineWidth = 26; z.strokeText('LOOPING', 300, 138); z.fillStyle = '#ffe23a'; z.fillText('LOOPING', 300, 138); z.save(); z.translate(150, 128); z.rotate(-Math.PI / 2); z.strokeStyle = TEX.ENCRE; chevron(z, 0, -52, 58, 58, 52); z.strokeStyle = '#2ff0ff'; chevron(z, 0, -52, 58, 58, 30); z.restore();
    var s1 = B.s - B.av - 14, e1 = P.point(s1, 0, 0), G = new THREE.Group(), pan = new THREE.Mesh(this.garder(new THREE.PlaneGeometry(10.4, 2.6)), this.garder(new THREE.MeshBasicMaterial({ map: this.garder(TEX.texture(cp)), transparent: true, alphaTest: 0.4 }))); pan.position.set(0, 6.4, 0); G.add(pan);
    var A = new MOTO.Atelier(); [-1, 1].forEach(function (s) { A.barre([s * (dm + 1.7), -0.5, -0.1], [s * (dm + 1.7), 7.9, -0.1], 0.16, VIOLET, 0.16, 12); A.ajout(new THREE.SphereGeometry(0.34, 14, 10), OR, { x: s * (dm + 1.7), y: 8.1, z: -0.1 }); }); A.barre([-dm - 1.7, 7.75, -0.1], [dm + 1.7, 7.75, -0.1], 0.12, VIOLET, 0.12, 10); G.add(new THREE.Mesh(this.garder(A.fin()), this.matV));
    G.position.set(e1.x, e1.y, e1.z); G.rotation.y = -P.cap(s1) - Math.PI / 2;
    [[corps, o, 66], [sol, o, 16], [G, e1, 10]].forEach(function (x) { self.scene.add(x[0]); self.loins.push([x[0], { x: x[1].x, z: x[1].z }, x[2]]); });
  };
})();
