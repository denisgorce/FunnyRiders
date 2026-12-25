// Moto vue par le pilote (guidon) et motos des autres concurrents
var MOTO = (function () {
  // Fusionne des primitives en une géométrie unique avec couleurs par sommet
  function Atelier() { this.p = []; this.n = []; this.c = []; }
  Atelier.prototype.ajout = function (geo, coul, o) {
    o = o || {};
    var m = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, o.ordre || 'XYZ')), e = o.e || [1, 1, 1];
    m.compose(new THREE.Vector3(o.x || 0, o.y || 0, o.z || 0), q, new THREE.Vector3(e[0], e[1], e[2]));
    var P = geo.attributes.position.array, N = geo.attributes.normal.array, I = geo.index ? geo.index.array : null, n = I ? I.length : P.length / 3, i, k = coul, E = m.elements, sx = e[0] * e[0], sy = e[1] * e[1], sz = e[2] * e[2];
    for (i = 0; i < n; i++) {
      var a = (I ? I[i] : i) * 3, x = P[a], y = P[a + 1], z = P[a + 2], u = N[a] / sx, v = N[a + 1] / sy, w = N[a + 2] / sz, X = E[0] * u + E[4] * v + E[8] * w, Y = E[1] * u + E[5] * v + E[9] * w, Z = E[2] * u + E[6] * v + E[10] * w, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1;
      this.p.push(E[0] * x + E[4] * y + E[8] * z + E[12], E[1] * x + E[5] * y + E[9] * z + E[13], E[2] * x + E[6] * y + E[10] * z + E[14]); this.n.push(X / l, Y / l, Z / l); this.c.push(k[0], k[1], k[2]);
    }
    geo.dispose();
    return this;
  };
  // Cylindre entre deux points
  Atelier.prototype.barre = function (a, b, r, coul, r2, seg) {
    var A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), l = d.length();
    var g = new THREE.CylinderGeometry(r2 === undefined ? r : r2, r, l, seg || 10, 1), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
    return this.ajout(g, coul);
  };
  Atelier.prototype.membre = function (a, b, r, coul) {
    var A = new THREE.Vector3(a[0], a[1], a[2]), B = new THREE.Vector3(b[0], b[1], b[2]), d = B.clone().sub(A), l = d.length();
    var g = new THREE.CapsuleGeometry(r, l, 3, 9), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.applyMatrix4(new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
    return this.ajout(g, coul);
  };
  Atelier.prototype.tube = function (pts, r, coul, seg, cotes) {
    var c = new THREE.CatmullRomCurve3(pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); }), false, 'centripetal');
    return this.ajout(new THREE.TubeGeometry(c, seg || 24, r, cotes || 10, false), coul);
  };
  Atelier.prototype.fin = function () {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere(); return g;
  };

  // Contour encré : même volume, légèrement gonflé, faces arrière en noir
  function contour(geo, e) {
    var P = geo.attributes.position.array, N = geo.attributes.normal.array, n = P.length / 3, i, Q = new Float32Array(P.length), T = 1; while (T < n * 2) T *= 2; // sommets confondus retrouvés par une table de hachage
    var A = new Int32Array(T).fill(-1), K = new Int32Array(n * 3), id = new Int32Array(n), S = new Float64Array(n * 3);
    for (i = 0; i < n; i++) {
      var a = Math.round(P[i * 3] * 5000), b = Math.round(P[i * 3 + 1] * 5000), c = Math.round(P[i * 3 + 2] * 5000), h = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & (T - 1), q;
      while ((q = A[h]) >= 0 && (K[q * 3] !== a || K[q * 3 + 1] !== b || K[q * 3 + 2] !== c)) h = (h + 1) & (T - 1);
      if (q < 0) { q = A[h] = i; K[i * 3] = a; K[i * 3 + 1] = b; K[i * 3 + 2] = c; } id[i] = q; S[q * 3] += N[i * 3]; S[q * 3 + 1] += N[i * 3 + 1]; S[q * 3 + 2] += N[i * 3 + 2];
    }
    for (i = 0; i < n; i++) { q = id[i] * 3; var l = Math.sqrt(S[q] * S[q] + S[q + 1] * S[q + 1] + S[q + 2] * S[q + 2]) || 1; Q[i * 3] = P[i * 3] + S[q] / l * e; Q[i * 3 + 1] = P[i * 3 + 1] + S[q + 1] / l * e; Q[i * 3 + 2] = P[i * 3 + 2] + S[q + 2] / l * e; }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Q, 3)); g.boundingSphere = geo.boundingSphere; return g;
  }

  // Allègement : sommets proches fusionnés sur une grille de pas "m", contour encré "e" compris dans la même géométrie (un seul envoi à la carte graphique)
  function fondre(geo, o) {
    var P = geo.attributes.position.array, N = geo.attributes.normal.array, C = geo.attributes.color.array, n = P.length / 3, p = [], q = [], c = [], ix = [], i, k;
    function grouper(m, fin) { // fin : garde les arêtes et les changements de couleur
      var T = 1; while (T < n * 2) T *= 2; var A = new Int32Array(T).fill(-1), K = new Int32Array(n * 4), id = new Int32Array(n), nb = 0, S = new Float64Array(n * 6), Q = new Uint32Array(n), prem = new Int32Array(n);
      for (i = 0; i < n; i++) {
        var j = i * 3, x = Math.round(P[j] / m), y = Math.round(P[j + 1] / m), z = Math.round(P[j + 2] / m), w = fin ? ((Math.round(C[j] * 9) * 32 + Math.round(C[j + 1] * 9)) * 32 + Math.round(C[j + 2] * 9)) * 64 + (o.arete === 0 ? 0 : (Math.round(N[j] * 1.1) + 1) * 9 + (Math.round(N[j + 1] * 1.1) + 1) * 3 + Math.round(N[j + 2] * 1.1) + 1) : 0;
        var h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ Math.imul(w, 2654435761)) & (T - 1), g;
        while ((g = A[h]) >= 0 && (K[g * 4] !== x || K[g * 4 + 1] !== y || K[g * 4 + 2] !== z || K[g * 4 + 3] !== w)) h = (h + 1) & (T - 1);
        if (g < 0) { g = A[h] = nb++; K[g * 4] = x; K[g * 4 + 1] = y; K[g * 4 + 2] = z; K[g * 4 + 3] = w; prem[g] = j; } id[i] = g; Q[g]++; for (k = 0; k < 3; k++) { S[g * 6 + k] += P[j + k]; S[g * 6 + 3 + k] += N[j + k]; }
      }
      return { id: id, nb: nb, S: S, Q: Q, prem: prem };
    }
    function mince(G, i) { var t = i * 6 + 3; return Math.hypot(G.S[t], G.S[t + 1], G.S[t + 2]) < G.Q[i] * 0.2; } // feuille à deux faces : pas de contour, il se confondrait avec elle
    function triangles(G, base, envers) { var vus = new Set(); for (i = 0; i < n; i += 3) { var a = G.id[i], b = G.id[i + 1], d = G.id[i + 2]; if (a === b || b === d || a === d) continue; if (envers && (mince(G, a) || mince(G, b) || mince(G, d))) continue; var x = Math.min(a, b, d), v = ((x === a ? a * G.nb + b : x === b ? b * G.nb + d : d * G.nb + a)) * G.nb + (x === a ? d : x === b ? a : b); if (vus.has(v)) continue; vus.add(v); ix.push(base + a, base + (envers ? d : b), base + (envers ? b : d)); } }
    var G = grouper(o.m, true), CC = new Float32Array(G.nb * 3); for (i = 0; i < n; i++) for (k = 0; k < 3; k++) CC[G.id[i] * 3 + k] = C[i * 3 + k];
    for (i = 0; i < G.nb; i++) { var t = i * 6; if (mince(G, i)) for (k = 0; k < 3; k++) G.S[t + 3 + k] = N[G.prem[i] + k]; var l = Math.sqrt(G.S[t + 3] * G.S[t + 3] + G.S[t + 4] * G.S[t + 4] + G.S[t + 5] * G.S[t + 5]) || 1; for (k = 0; k < 3; k++) { p.push(G.S[t + k] / G.Q[i]); q.push(G.S[t + 3 + k] / l); c.push(CC[i * 3 + k]); } }
    triangles(G, 0);
    if (o.e) {
      var E = grouper(o.me || o.m * 1.6, false), base = G.nb; for (i = 0; i < E.nb; i++) { t = i * 6; l = Math.sqrt(E.S[t + 3] * E.S[t + 3] + E.S[t + 4] * E.S[t + 4] + E.S[t + 5] * E.S[t + 5]) || 1; for (k = 0; k < 3; k++) { p.push(E.S[t + k] / E.Q[i] + E.S[t + 3 + k] / l * o.e); q.push(E.S[t + 3 + k] / l); c.push([0.085, 0.065, 0.06][k]); } }
      triangles(E, base, true);
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeBoundingSphere(); return g;
  }

  function rond(w, h, r) {
    var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  function bloc(w, h, p, r, b, cs) { b = b === undefined ? 0.004 : b; return new THREE.ExtrudeGeometry(rond(w - 2 * b, h - 2 * b, r), { depth: p - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: cs ? 3 : 2, curveSegments: cs || 4 }).translate(0, 0, -p / 2 + b); }

  function teinter(A, f) { // même atelier, couleurs assombries : le caoutchouc partage le maillage de la peinture
    function T() {} T.prototype = Atelier.prototype; var t = new T(); t.p = A.p; t.n = A.n; t.c = A.c; t.ajout = function (g, c, o) { return Atelier.prototype.ajout.call(this, g, [c[0] * f, c[1] * f * 0.95, c[2] * f * 1.1], o); }; return t;
  }
  function assembler(L) { // plans texturés réunis en un seul maillage
    var g = new THREE.BufferGeometry(), P = [], U = [], I = [], n = 0; L.forEach(function (q) { var p = q.attributes.position, u = q.attributes.uv, i; for (i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); U.push(u.getX(i), u.getY(i)); } for (i = 0; i < q.index.count; i++) I.push(n + q.index.getX(i)); n += p.count; q.dispose(); });
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
  }
  function lin(h) { return TEX.hex(h).map(function (v) { return v / 255; }); }

  var NOIR = [1, 1, 1], ALU = [0.9, 0.92, 0.95], SOMBRE = [0.34, 0.35, 0.38], OR = [1.12, 0.86, 0.42];

  // ---------- Guidon ----------
  function Guidon(mats, perso, petit) { // petit : écran partagé en 3 ou 4, moins de facettes
    var couleur = perso.couleur, k = lin(couleur), metal = new Atelier(), mat = new Atelier(), peint = mat, noir = teinter(mat, 0.17), miroirs = [];
    this.g = new THREE.Group(); this.pivot = new THREE.Group(); this.g.add(this.pivot);
    // Té de fourche supérieur
    var te = new THREE.Shape(); te.moveTo(-0.14, 0.02); te.quadraticCurveTo(-0.145, 0.05, -0.105, 0.052); te.quadraticCurveTo(-0.05, 0.05, 0, 0.075); te.quadraticCurveTo(0.05, 0.05, 0.105, 0.052); te.quadraticCurveTo(0.145, 0.05, 0.14, 0.02);
    te.quadraticCurveTo(0.13, -0.03, 0.09, -0.03); te.quadraticCurveTo(0, -0.055, -0.09, -0.03); te.quadraticCurveTo(-0.13, -0.03, -0.14, 0.02);
    [-0.045, 0.045].forEach(function (x) { var t = new THREE.Path(); t.absellipse(x, 0.02, 0.022, 0.014, 0, 6.2832); te.holes.push(t); });
    metal.ajout(new THREE.ExtrudeGeometry(te, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 10 }), SOMBRE, { rx: Math.PI / 2, y: 0.012 });
    metal.ajout(new THREE.CylinderGeometry(0.024, 0.026, 0.026, 6), ALU, { y: 0.022, z: -0.01 });
    [-1, 1].forEach(function (s) {
      metal.ajout(new THREE.CylinderGeometry(0.029, 0.029, 0.03, 24), OR, { x: s * 0.105, y: 0.02, z: 0.005 });
      metal.ajout(new THREE.CylinderGeometry(0.02, 0.022, 0.012, 24), [0.42, 0.6, 1.1], { x: s * 0.105, y: 0.041, z: 0.005 });
      metal.ajout(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 6), ALU, { x: s * 0.105, y: 0.05, z: 0.005 });
      metal.barre([s * 0.105, 0, 0.005], [s * 0.105, -0.32, -0.14], 0.027, OR, 0.027, 18);
      // pontets
      metal.ajout(bloc(0.036, 0.052, 0.042, 0.008), SOMBRE, { x: s * 0.052, y: 0.042, z: 0.034 });
      metal.ajout(new THREE.CylinderGeometry(0.005, 0.005, 0.01, 8), ALU, { x: s * 0.052, y: 0.071, z: 0.022 }); metal.ajout(new THREE.CylinderGeometry(0.005, 0.005, 0.01, 8), ALU, { x: s * 0.052, y: 0.071, z: 0.046 });
    });
    // Tube du guidon
    metal.tube([[-0.385, 0.093, 0.128], [-0.3, 0.1, 0.1], [-0.2, 0.108, 0.064], [-0.125, 0.076, 0.042], [-0.07, 0.056, 0.034], [0, 0.055, 0.034], [0.07, 0.056, 0.034], [0.125, 0.076, 0.042], [0.2, 0.108, 0.064], [0.3, 0.1, 0.1], [0.385, 0.093, 0.128]], 0.0125, [0.5, 0.51, 0.54], 60, 12);
    [-1, 1].forEach(function (s) {
      var c, A = [s * 0.262, 0.1035, 0.086], B = [s * 0.388, 0.0925, 0.129], i, v = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
      noir.barre(A, B, 0.0175, NOIR, 0.0178, 20);
      for (i = 0; i < 15; i++) { var t = 0.05 + i * 0.062; noir.barre([A[0] + v[0] * t, A[1] + v[1] * t, A[2] + v[2] * t], [A[0] + v[0] * (t + 0.03), A[1] + v[1] * (t + 0.03), A[2] + v[2] * (t + 0.03)], 0.0195, [0.82, 0.82, 0.82], 0.0195, 11); }
      noir.barre([A[0] - v[0] * 0.03, A[1] - v[1] * 0.03, A[2] - v[2] * 0.03], [A[0] + v[0] * 0.03, A[1] + v[1] * 0.03, A[2] + v[2] * 0.03], 0.026, NOIR, 0.026, 20);
      metal.barre(B, [B[0] + v[0] * 0.2, B[1] + v[1] * 0.2, B[2] + v[2] * 0.2], 0.0185, [0.6, 0.62, 0.66], 0.015, 18);
      // commodo et boutons
      noir.ajout(bloc(0.05, 0.05, 0.056, 0.016, 0.008, 6), [0.9, 0.9, 0.92], { x: s * 0.225, y: 0.106, z: 0.076, ry: -s * 0.32 });
      peint.ajout(bloc(0.02, 0.013, 0.01, 0.003, 0.002), s > 0 ? [0.85, 0.08, 0.06] : [0.95, 0.72, 0.1], { x: s * 0.218, y: 0.116, z: 0.107, ry: -s * 0.32 });
      peint.ajout(bloc(0.014, 0.01, 0.01, 0.003, 0.002), s > 0 ? [0.12, 0.13, 0.15] : [0.1, 0.45, 0.85], { x: s * 0.222, y: 0.095, z: 0.107, ry: -s * 0.32 });
      // levier et maître-cylindre
      metal.tube([[s * 0.176, 0.1, 0.028], [s * 0.215, 0.099, 0.024], [s * 0.26, 0.096, 0.03], [s * 0.32, 0.09, 0.05], [s * 0.385, 0.084, 0.078]], 0.0068, [0.72, 0.74, 0.78], 26, 8);
      metal.ajout(new THREE.SphereGeometry(0.0105, 12, 8), [0.72, 0.74, 0.78], { x: s * 0.387, y: 0.084, z: 0.079 });
      noir.ajout(bloc(0.05, 0.028, 0.034, 0.006), NOIR, { x: s * 0.178, y: 0.104, z: 0.034, ry: -s * 0.3 });
      // rétroviseur
      noir.tube([[s * 0.185, 0.115, 0.05], [s * 0.21, 0.165, 0.03], [s * 0.262, 0.212, 0.0], [s * 0.3, 0.232, -0.012]], 0.0062, NOIR, 18, 8);
      noir.ajout(bloc(0.128, 0.07, 0.024, 0.0305, 0.009, 10), NOIR, { x: s * 0.338, y: 0.242, z: -0.012, ry: -s * 0.24, rz: s * 0.1 });
      if (mats.miroir) { // reflet du ciel dans le rétroviseur
        c = new THREE.ShapeGeometry(rond(0.112, 0.054, 0.024), 8); var pu = c.attributes.position, uu = c.attributes.uv, iu; for (iu = 0; iu < pu.count; iu++) uu.setXY(iu, 0.3 + s * 0.12 - pu.getX(iu) * 1.1, 0.13 + pu.getY(iu) * 3.4);
        c.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(s * 0.3373, 0.242, 0.0024), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -s * 0.24, s * 0.1, 'YXZ')), new THREE.Vector3(1, 1, 1))); miroirs.push(c);
      }
      // câbles
      noir.tube([[s * 0.19, 0.096, 0.03], [s * 0.17, 0.1, -0.04], [s * 0.12, 0.05, -0.09], [s * 0.07, -0.05, -0.1], [s * 0.05, -0.2, -0.1]], 0.0046, NOIR, 26, 7);
      noir.tube([[s * 0.205, 0.088, 0.05], [s * 0.15, 0.03, 0.045], [s * 0.08, -0.02, 0.0], [s * 0.05, -0.12, -0.06]], 0.0038, [0.8, 0.8, 0.85], 22, 7);
    }, this);
    // Pattes et manches du pilote, à part : il lâche le guidon pendant une figure
    var bras = new Atelier();
    var poil = lin(perso.poil), man = lin(perso.manche), serre = perso.id === 'raptor', griffe = perso.id === 'leo' || perso.id === 'tigrou' || perso.id === 'barnabe' || perso.id === 'croc' || serre;
    [-1, 1].forEach(function (s) {
      var i, x = s * 0.33, y = 0.098, z = 0.109;
      bras.ajout(new THREE.SphereGeometry(1, 26, 18), poil, { x: x, y: y + 0.013, z: z + 0.012, e: [0.059, 0.039, 0.045], ry: -s * 0.33 });
      for (i = 0; i < (serre ? 3 : 4); i++) {
        var u = -0.04 + i * (serre ? 0.038 : 0.0265), bx = x + s * u, bz = z + u * 0.33;
        bras.tube([[bx, y + 0.032, bz + 0.012], [bx, y + 0.036, bz - 0.018], [bx, y + 0.012, bz - 0.036], [bx, y - 0.016, bz - 0.028]], serre ? 0.0115 : 0.0158, poil, 12, 12); [[0.032, 0.012], [-0.016, -0.028]].forEach(function (q) { bras.ajout(new THREE.SphereGeometry(serre ? 0.0115 : 0.0158, 12, 9), poil, { x: bx, y: y + q[0], z: bz + q[1] }); }); // bouts de doigts ronds
        if (griffe) bras.barre([bx, y - 0.012, bz - 0.034], [bx, y - 0.034, bz - 0.022], 0.008, serre ? [0.16, 0.14, 0.15] : [1, 0.98, 0.9], 0.0008, 6);
      }
      bras.tube([[x - s * 0.045, y + 0.014, z + 0.02], [x - s * 0.062, y + 0.004, z - 0.002], [x - s * 0.058, y - 0.012, z - 0.018]], 0.0152, poil, 12, 12); [[-0.045, 0.014, 0.02], [-0.058, -0.012, -0.018]].forEach(function (q) { bras.ajout(new THREE.SphereGeometry(0.0152, 12, 9), poil, { x: x + s * q[0], y: y + q[1], z: z + q[2] }); });
      bras.barre([x + s * 0.012, y + 0.008, z + 0.036], [x + s * 0.13, y - 0.13, z + 0.42], 0.036, man, 0.085, 28); bras.barre([x + s * 0.01, y + 0.012, z + 0.03], [x + s * 0.02, y + 0.004, z + 0.056], 0.0415, perso.id === 'reynard' || perso.id === 'tigrou' ? [1, 0.78, 0.15] : man, 0.0445, 28);
    });
    // Poire klaxon
    metal.barre([-0.15, 0.105, 0.03], [-0.15, 0.15, -0.01], 0.008, OR, 0.012, 10); metal.barre([-0.15, 0.15, -0.01], [-0.15, 0.166, -0.05], 0.012, OR, 0.034, 28); var po = new Atelier(); po.ajout(new THREE.SphereGeometry(0.027, 24, 16), [0.9, 0.12, 0.14], { e: [1, 1, 1.25] }); po = po.fin();
    this.poire = new THREE.Mesh(fondre(po, { m: 0.002, e: 0.0021, me: 0.005 }), mats.bd); po.dispose(); this.poire.position.set(-0.15, 0.112, 0.052); this.pivot.add(this.poire);
    // Bocal de frein
    noir.ajout(new THREE.CylinderGeometry(0.021, 0.019, 0.032, 20), [1.1, 1.05, 0.9], { x: 0.165, y: 0.142, z: 0.016 }); noir.ajout(new THREE.CylinderGeometry(0.023, 0.023, 0.009, 20), NOIR, { x: 0.165, y: 0.161, z: 0.016 });
    // Contacteur
    metal.ajout(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 18), [0.5, 0.5, 0.54], { y: 0.022, z: -0.055 });
    // Tête de fourche peinte
    var tf = new THREE.SphereGeometry(1, 28, 16, 0, 6.2832, 0, 1.5708);
    peint.ajout(tf, k, { x: 0, y: 0.03, z: -0.14, e: [0.165, 0.088, 0.13] });
    peint.ajout(new THREE.SphereGeometry(1, 20, 12, 0, 6.2832, 0, 1.5708), [0.95, 0.95, 0.95], { x: 0, y: 0.0325, z: -0.139, e: [0.03, 0.089, 0.131] });
    // Tableau de bord
    noir.ajout(bloc(0.18, 0.106, 0.02, 0.022, 0.005, 8), NOIR, { y: 0.128, z: -0.072, rx: -0.62 });
    noir.ajout(bloc(0.05, 0.03, 0.05, 0.006), NOIR, { y: 0.09, z: -0.075, rx: -0.62 });
    // Deux maillages suffisent, contour encré compris : le métal, et tout le reste
    metal = metal.fin(); mat = mat.fin(); this.pivot.add(new THREE.Mesh(fondre(metal, { m: petit ? 0.0095 : 0.0023, e: 0.0021, me: petit ? 0.022 : 0.0085 }), mats.metal), new THREE.Mesh(fondre(mat, { m: petit ? 0.0088 : 0.0025, e: 0.0021, me: petit ? 0.017 : 0.0085 }), mats.bd)); metal.dispose(); mat.dispose();
    bras = bras.fin(); this.bras = new THREE.Mesh(fondre(bras, { m: petit ? 0.0076 : 0.0028, arete: 0, e: 0.0021, me: petit ? 0.0105 : 0.007 }), mats.bd); bras.dispose(); this.g.add(this.bras);
    if (miroirs.length) this.pivot.add(new THREE.Mesh(assembler(miroirs), mats.miroir));
    // Autocollant du pilote sur la tête de fourche
    var ps = new THREE.PlaneGeometry(0.072, 0.072), uv = uvVisage(perso.id), au = ps.attributes.uv; au.setXY(0, uv[0], uv[3]); au.setXY(1, uv[2], uv[3]); au.setXY(2, uv[0], uv[1]); au.setXY(3, uv[2], uv[1]);
    ps = new THREE.Mesh(ps, mats.visages); ps.position.set(0, 0.052, 0.082); ps.rotation.x = -0.5; ps.renderOrder = 6; this.pivot.add(ps);
    this.ecran = cadran(couleur); this.pivot.add(this.ecran); this.vu = ''; this.couleur = couleur;
  }
  // Compteur : chiffres recopiés d'une planche commune. Rien n'est redessiné ni renvoyé à la carte graphique pendant la course, à part quelques coordonnées.
  var CHIFFRES = null, CAR = '0123456789N';
  function planche() {
    if (CHIFFRES) return CHIFFRES; var c = TEX.toile(512, 128), g = c.getContext('2d'), i; g.fillStyle = '#fff'; g.fillRect(0, 96, 32, 32); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '400 78px "Luckiest Guy","Roboto Condensed",sans-serif'; for (i = 0; i < CAR.length; i++) g.fillText(CAR.charAt(i), i * 46 + 23, 70);
    g.font = '400 27px "Luckiest Guy","Roboto Condensed",sans-serif'; g.fillText('km/h', 110, 122); return CHIFFRES = TEX.texture(c, false, false, { net: true });
  }
  function uvCar(t) { var i = Math.max(0, CAR.indexOf(t)); return [(i * 46 + 1.5) / 512, 1 - 80 / 128, (i * 46 + 44.5) / 512, 1]; }
  var PLEIN = [8 / 512, 8 / 128, 24 / 512, 24 / 128], NQ = 19;
  function cadran(couleur) {
    var g = new THREE.BufferGeometry(), P = [], I = [], i; for (i = 0; i < NQ; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    function q(x, y, w, h) { x = (x / 256 - 0.5) * 0.16; y = (0.5 - y / 144) * 0.09; w *= 0.16 / 256; h *= 0.09 / 144; P.push(x, y - h, 0, x + w, y - h, 0, x + w, y, 0, x, y, 0); }
    q(0, 0, 256, 144); for (i = 0; i < 12; i++) q(12 + i * 19.6, 10, 15, i > 7 ? 24 : 19); for (i = 0; i < 3; i++) q(14 + i * 53, 40, 54, 94); q(178, 104, 72, 30); q(182, 44, 60, 52); q(190, 46, 44, 52);
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(NQ * 8), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NQ * 12), 3)); g.setIndex(I);
    var m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: planche(), vertexColors: true, transparent: true, fog: false, depthTest: false, depthWrite: false })); m.position.set(0, 0.1367, -0.0593); m.rotation.x = -0.62; m.renderOrder = 6;
    m.q = function (i, uv, c) { var u = g.attributes.uv.array, k = g.attributes.color.array, j; u[i * 8] = u[i * 8 + 6] = uv[0]; u[i * 8 + 1] = u[i * 8 + 3] = uv[1]; u[i * 8 + 2] = u[i * 8 + 4] = uv[2]; u[i * 8 + 5] = u[i * 8 + 7] = uv[3]; for (j = 0; j < 4; j++) { k[i * 12 + j * 3] = c[0]; k[i * 12 + j * 3 + 1] = c[1]; k[i * 12 + j * 3 + 2] = c[2]; } };
    m.q(0, PLEIN, [0.03, 0.035, 0.047]); m.q(16, [72 / 512, 0, 148 / 512, 32 / 128], [0.6, 0.65, 0.69]); m.q(17, PLEIN, lin(couleur)); return m;
  }
  var ETEINT = [0.14, 0.16, 0.18], VIF = [0.93, 0.95, 0.96], JAUNE = [1, 0.76, 0.18], ROUGE = [1, 0.23, 0.19], BLEU = [0.31, 0.85, 1], RIEN = [0.42, 0.1, 0.421, 0.101];
  Guidon.prototype.compteur = function (kmh, regime, rapport, turbo) {
    var n = Math.round(regime * 12), cle = kmh + rapport + n + turbo, i, e = this.ecran, t = String(kmh); if (cle === this.vu) return; this.vu = cle; while (t.length < 3) t = ' ' + t;
    for (i = 0; i < 12; i++) e.q(1 + i, PLEIN, i < n ? (turbo ? BLEU : i > 9 ? ROUGE : i > 7 ? JAUNE : VIF) : ETEINT);
    for (i = 0; i < 3; i++) e.q(13 + i, t.charAt(i) === ' ' ? RIEN : uvCar(t.charAt(i)), [1, 1, 1]); e.q(18, uvCar(rapport), [1, 1, 1]); e.geometry.attributes.uv.needsUpdate = e.geometry.attributes.color.needsUpdate = true;
  };
  Guidon.prototype.klaxon = function (k) { this.poire.scale.set(1 + k * 0.45, 1 - k * 0.55, 1 + k * 0.2); }; // on presse la poire
  Guidon.prototype.liberer = function () { this.g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); }); this.ecran.material.dispose(); };

  // ---------- Moto complète avec pilote, vue de l'extérieur ----------
  var MODELES = {}; // un modèle par pilote, gardé d'une course à l'autre
  function modele(perso) { return MODELES[perso.id] || (MODELES[perso.id] = sculpter(perso)); }
  function sculpter(perso) {
    var a = new Atelier(), K = lin(perso.couleur), N = [0.15, 0.14, 0.17], G = [0.62, 0.65, 0.71], CH = [0.86, 0.9, 0.96], CR = [1, 0.96, 0.87], q;
    [[-0.74, 0.32, 0.066, 1.1], [0.66, 0.32, 0.098, 1.35]].forEach(function (r) { // roues à rayons, gros pneus
      a.ajout(new THREE.TorusGeometry(r[1] - r[2] * 0.6, r[2], 7, 18), N, { ry: Math.PI / 2, y: r[1] + 0.03, z: r[0], e: [1, 1, r[3]] });
      a.ajout(new THREE.TorusGeometry(r[1] - r[2] * 1.75, 0.022, 5, 16), CR, { ry: Math.PI / 2, y: r[1] + 0.03, z: r[0], e: [1, 1, 2.6] });
      for (var i = 0; i < 6; i++) { var t = i * 0.5236, l = r[1] - r[2] * 1.75; a.barre([0, r[1] + 0.03 - Math.sin(t) * l, r[0] - Math.cos(t) * l], [0, r[1] + 0.03 + Math.sin(t) * l, r[0] + Math.cos(t) * l], 0.009, CH, 0.009, 5); }
      a.ajout(new THREE.CylinderGeometry(0.07, 0.07, 0.13, 14), CH, { rz: Math.PI / 2, y: r[1] + 0.03, z: r[0] });
    });
    [-1, 1].forEach(function (s) { a.barre([s * 0.1, 0.35, -0.74], [s * 0.1, 1.02, -0.42], 0.03, CH, 0.03, 9); a.barre([s * 0.13, 0.35, 0.66], [s * 0.12, 0.5, 0.1], 0.03, N, 0.03, 8); a.barre([s * 0.15, 0.42, 0.6], [s * 0.16, 0.82, 0.42], 0.032, CR, 0.032, 9); });
    a.ajout(new THREE.TorusGeometry(0.36, 0.06, 7, 14, 1.7), K, { ry: Math.PI / 2, y: 0.35, z: -0.74, rz: 0.75, e: [1, 1, 1.5], ordre: 'YXZ' });
    a.ajout(new THREE.TorusGeometry(0.4, 0.075, 7, 14, 1.9), K, { ry: Math.PI / 2, y: 0.33, z: 0.66, rz: 0.35, e: [1, 1, 1.75], ordre: 'YXZ' });
    // moteur en V et pots chromés
    a.ajout(new THREE.SphereGeometry(1, 12, 8), G, { y: 0.45, z: 0.02, e: [0.17, 0.15, 0.24] });
    [-0.42, 0.42].forEach(function (i) { for (var k = 0; k < 4; k++) a.ajout(new THREE.CylinderGeometry(0.115 - k * 0.006, 0.115 - k * 0.006, 0.028, 12), k % 2 ? N : CH, { y: 0.58 + k * 0.047 * Math.cos(i), z: i * 0.26 + Math.sin(i) * k * 0.047 - 0.02, rx: i }); });
    [0, 1].forEach(function (k) { a.tube([[0.12, 0.56, -0.14 + k * 0.2], [0.19, 0.44, -0.1 + k * 0.16], [0.2, 0.36 + k * 0.11, 0.2], [0.205, 0.4 + k * 0.13, 0.86]], 0.042, CH, 10, 7); a.ajout(new THREE.CylinderGeometry(0.036, 0.036, 0.012, 10), [0.08, 0.07, 0.09], { x: 0.205, y: 0.401 + k * 0.13, z: 0.863, rx: 1.5 }); });
    // réservoir goutte, selle, arrière
    a.ajout(new THREE.SphereGeometry(1, 16, 11), K, { y: 0.88, z: -0.12, e: [0.17, 0.15, 0.33], rx: 0.12 }); a.ajout(new THREE.SphereGeometry(1, 14, 9), CR, { y: 0.885, z: -0.12, e: [0.06, 0.155, 0.335], rx: 0.12 });
    a.ajout(new THREE.SphereGeometry(1, 14, 8), N, { y: 0.85, z: 0.36, e: [0.17, 0.065, 0.34] }); a.ajout(new THREE.SphereGeometry(1, 12, 8), K, { y: 0.85, z: 0.72, e: [0.12, 0.07, 0.15] });
    a.ajout(new THREE.SphereGeometry(0.052, 10, 7), [2.6, 0.3, 0.25], { y: 0.83, z: 0.87 }); a.ajout(bloc(0.17, 0.12, 0.016, 0.012), CR, { y: 0.67, z: 0.985, rx: 0.3 }); a.barre([0, 0.84, 0.8], [0, 0.68, 0.975], 0.018, N, 0.018, 6);
    // phare rond et guidon haut
    a.ajout(new THREE.SphereGeometry(1, 14, 10), CH, { y: 0.98, z: -0.6, e: [0.125, 0.125, 0.12] }); a.ajout(new THREE.SphereGeometry(1, 12, 8), [1.7, 1.55, 0.9], { y: 0.98, z: -0.655, e: [0.1, 0.1, 0.075] });
    a.tube([[-0.42, 1.1, -0.26], [-0.33, 1.12, -0.38], [-0.14, 1.03, -0.42], [0, 1.0, -0.42], [0.14, 1.03, -0.42], [0.33, 1.12, -0.38], [0.42, 1.1, -0.26]], 0.017, CH, 14, 6);
    SILHOUETTE.ajouter(a, perso.id);
    q = a.fin(); var r = { pres: fondre(q, { m: 0.017, arete: 0, e: 0.013, me: 0.046 }), mi: fondre(q, { m: 0.066, arete: 0, e: 0.023, me: 0.12 }), loin: fondre(q, { m: 0.12, arete: 0 }) }; q.dispose(); return r; // trois niveaux de détail, choisis selon la distance
  }
  // Écusson à l'effigie du pilote, façon blouson de motard
  function ecusson(perso) {
    var g = new THREE.CircleGeometry(0.125, 18), u = g.attributes.uv, v = uvVisage(perso.id), i; for (i = 0; i < u.count; i++) u.setXY(i, v[0] + (v[2] - v[0]) * (0.08 + u.getX(i) * 0.84), v[1] + (v[3] - v[1]) * (0.06 + u.getY(i) * 0.84)); return g;
  }

  function etiquette(nom, perso, image) {
    var c = TEX.toile(256, 80), g = c.getContext('2d'), i = PERSOS.indexOf(perso); g.font = '800 34px "Baloo 2","Roboto",sans-serif'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    var w = Math.min(170, g.measureText(nom).width) + 34, x = (256 - w - 58) / 2;
    g.fillStyle = '#17120f'; arrondi(g, x + 38, 14, w + 18, 52, 24); g.fill(); g.fillStyle = perso.couleur; arrondi(g, x + 38, 18, w + 14, 44, 20); g.fill();
    g.fillStyle = '#17120f'; g.beginPath(); g.arc(x + 38, 40, 37, 0, 7); g.fill(); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x + 38, 40, 33, 0, 7); g.fill();
    if (image) { g.save(); g.beginPath(); g.arc(x + 38, 40, 33, 0, 7); g.clip(); var cv = image.width / 3; g.drawImage(image, i % 3 * cv, Math.floor(i / 3) * cv, cv, cv, x + 1, 4, 74, 74); g.restore(); }
    g.strokeStyle = '#17120f'; g.lineWidth = 7; g.strokeText(nom, x + 82, 42, 170); g.fillStyle = '#fff'; g.fillText(nom, x + 82, 42, 170);
    return TEX.texture(c);
  }
  function arrondi(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function materiaux(th, jetables, ciel, visages) {
    function M(t, o) { var m = TEX.matcap(t, th); jetables.push(m); var x = new THREE.MeshMatcapMaterial(Object.assign({ matcap: m, vertexColors: true, fog: false }, o)); jetables.push(x); return x; }
    var r = { metal: M('metal'), moto: M('bd', { fog: true }), bd: M('bd') };
    r.visages = new THREE.MeshBasicMaterial({ map: visages, transparent: true, alphaTest: 0.1, fog: false }); r.dos = new THREE.MeshBasicMaterial({ map: visages, transparent: true, alphaTest: 0.35 }); jetables.push(r.visages, r.dos);
    if (ciel) { r.miroir = new THREE.MeshBasicMaterial({ map: ciel, color: '#dfe6ea', fog: false }); jetables.push(r.miroir); }
    return r;
  }
  return { Atelier: Atelier, contour: contour, fondre: fondre, assembler: assembler, Guidon: Guidon, modele: modele, ecusson: ecusson, arrondi: arrondi, etiquette: etiquette, materiaux: materiaux };
})();
