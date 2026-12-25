// Textures dessinées par le code : aucune image à télécharger
// Parallélépipède aux arêtes arrondies (44 triangles) : la lumière glisse d'une face à l'autre
function Cube(w, h, d, r) {
  var X = [w / 2, h / 2, d / 2], P = [], N = [], I = [], a, i, m = Math.min(w, h, d); r = Math.min(m * 0.49, r || Math.min(m * 0.34, 0.12 + m * 0.12));
  for (i = 0; i < 8; i++) for (a = 0; a < 3; a++) for (var k = 0; k < 3; k++) { var s = i >> k & 1 ? 1 : -1; P.push(s * (X[k] - (k === a ? 0 : r))); N.push(k === a ? s : 0); }
  function tri(p, q, t) { var A = p * 3, B = q * 3, C = t * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2]; if ((uy * vz - uz * vy) * (P[A] + P[B] + P[C]) + (uz * vx - ux * vz) * (P[A + 1] + P[B + 1] + P[C + 1]) + (ux * vy - uy * vx) * (P[A + 2] + P[B + 2] + P[C + 2]) > 0) I.push(p, q, t); else I.push(p, t, q); }
  for (a = 0; a < 3; a++) { var b = 1 << (a + 1) % 3, c = 1 << (a + 2) % 3, z = 1 << a; [0, z].forEach(function (f) { var q = [f, f + b, f + b + c, f + c].map(function (n) { return n * 3 + a; }); tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }); // faces, puis chanfreins le long de l'axe a
    [0, b, c, b + c].forEach(function (f) { var u = (a + 1) % 3, v = (a + 2) % 3, q = [f * 3 + u, f * 3 + v, (f + z) * 3 + v, (f + z) * 3 + u]; tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3]); }); }
  for (i = 0; i < 8; i++) tri(i * 3, i * 3 + 1, i * 3 + 2);
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
var TEX = (function () {
  function toile(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // Bruit de valeur, raccordable avec la période "per" (puissance de 2)
  function Bruit(graine) {
    var r = hasard(graine), T = new Float32Array(65536), i;
    for (i = 0; i < 65536; i++) T[i] = r();
    function val(x, y, m) { // m : masque de la période
      var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, x0 = ix & m & 255, x1 = (ix + 1) & m & 255, y0 = (iy & m & 255) << 8, y1 = ((iy + 1) & m & 255) << 8;
      fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      var a = T[x0 + y0], b = T[x1 + y0], c = T[x0 + y1], d = T[x1 + y1];
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    }
    function n(x, y, per) { return val(x, y, per ? per - 1 : 255); }
    n.fbm = function (x, y, oct, per) {
      var s = 0, a = 0.5, t = 0, m = per ? per - 1 : 255;
      for (var o = 0; o < oct; o++) { s += a * val(x, y, m); t += a; a *= 0.5; x *= 2; y *= 2; if (per) m = m * 2 + 1; }
      return s / t;
    };
    // Même calcul que fbm(x / div, y / div, oct, per), pour une image entière
    n.nappe = function (S, div, oct, per) {
      var R = new Float64Array(S * S), a = 0.5, t = 0, m = per - 1, e = 1, X0 = new Int32Array(S), X1 = new Int32Array(S), F = new Float64Array(S), o, x, y, k;
      for (o = 0; o < oct; o++) {
        for (x = 0; x < S; x++) { var u = x / div * e, i = Math.floor(u), f = u - i; X0[x] = i & m & 255; X1[x] = (i + 1) & m & 255; F[x] = f * f * (3 - 2 * f); }
        for (y = 0, k = 0; y < S; y++) {
          var v = y / div * e, j = Math.floor(v), g = v - j, y0 = (j & m & 255) << 8, y1 = ((j + 1) & m & 255) << 8; g = g * g * (3 - 2 * g);
          for (x = 0; x < S; x++, k++) { var A = T[X0[x] + y0], B = T[X1[x] + y0], C = T[X0[x] + y1], D = T[X1[x] + y1], fx = F[x]; R[k] += a * (A + (B - A) * fx + (C - A) * g + (A - B - C + D) * fx * g); }
        }
        t += a; a *= 0.5; e *= 2; m = m * 2 + 1;
      }
      for (k = 0; k < R.length; k++) R[k] /= t; return R;
    };
    return n;
  }

  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function hex(h) { var v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
  function hexa(c) { return '#' + c.map(function (v) { return (256 + Math.round(borner(v, 0, 255))).toString(16).slice(1); }).join(''); }
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')'; }

  function pixels(w, h, f) {
    var c = toile(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, o = [0, 0, 0, 255], i = 0;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      o[3] = 255; f(x, y, o);
      D[i++] = o[0]; D[i++] = o[1]; D[i++] = o[2]; D[i++] = o[3];
    }
    g.putImageData(im, 0, 0);
    return c;
  }

  function texture(c, rx, ry, opt) {
    var t = new THREE.CanvasTexture(c);
    t.wrapS = rx ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.wrapT = ry ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = (opt && opt.aniso) || 1;
    if (opt && opt.net) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
    return t;
  }

  var ENCRE = '#2a1233', TITRE = '"Luckiest Guy","Roboto Condensed",sans-serif';
  function paliers(v, n) { return Math.min(n - 1, Math.floor(v * n)) / (n - 1); } // aplats façon sérigraphie

  // Chaussée : 1 tuile = toute la largeur x 12,5 m
  // Forme souple tracée en courbes, façon dessin vectoriel ; répétée aux bords pour que la texture se raccorde
  function galet(g, S, x, y, rx, ry, rot, r, coul, mou) {
    var n = 9, L = [], i, k, q, co = Math.cos(rot), si = Math.sin(rot), R = Math.max(rx, ry) * 1.3; for (i = 0; i < n; i++) { var a = i / n * 6.2832, d = 1 - (mou === undefined ? 0.28 : mou) * r(), u = Math.cos(a) * rx * d, v = Math.sin(a) * ry * d; L.push([u * co - v * si, u * si + v * co]); }
    g.fillStyle = coul; for (k = -1; k < 2; k++) for (q = -1; q < 2; q++) { var X = x + k * S, Y = y + q * S; if (X < -R || X > S + R || Y < -R || Y > S + R) continue; g.beginPath(); for (i = 0; i <= n; i++) { var p = L[i % n], z = L[(i + 1) % n], mx = X + (p[0] + z[0]) / 2, my = Y + (p[1] + z[1]) / 2; if (i) g.quadraticCurveTo(X + p[0], Y + p[1], mx, my); else g.moveTo(mx, my); } g.fill(); }
  }
  function ton(c, v) { return rgb([Math.min(255, c[0] * v), Math.min(255, c[1] * v), Math.min(255, c[2] * v)]); }
  function route(th, graine) {
    var S = 512, r = hasard(graine + 1), base = hex(th.route.base), i, c = toile(S, S), g = c.getContext('2d'); g.fillStyle = ton(base, 1); g.fillRect(0, 0, S, S);
    for (i = 0; i < 7; i++) galet(g, S, r() * S, r() * S, 34 + r() * 46, 80 + r() * 120, (r() - 0.5) * 0.3, r, ton(base, i % 2 ? 1.06 : 0.95));
    g.fillStyle = rgb([base[0] * 0.8, base[1] * 0.78, base[2] * 0.86], 0.35); [0.29, 0.71].forEach(function (u) { MOTO_arrondi(g, u * S - 21, -40, 42, S + 80, 20); g.fill(); }); // traces de roues
    for (i = 0; i < 9; i++) { var x = 50 + r() * 410, y = r() * S; g.fillStyle = ton(base, 1.16); MOTO_arrondi(g, x, y, 4, 16 + r() * 34, 2); g.fill(); }
    g.fillStyle = 'rgba(30,14,50,0.24)'; g.fillRect(S * 0.03, 0, 17, S); g.fillRect(S * 0.97 - 17, 0, 17, S);
    g.fillStyle = th.route.marque; g.fillRect(S * 0.036, 0, 11, S); g.fillRect(S * 0.964 - 11, 0, 11, S);
    g.fillStyle = 'rgba(30,14,50,0.24)'; MOTO_arrondi(g, S / 2 - 11, S * 0.085, 22, S * 0.32, 11); g.fill(); g.fillStyle = th.route.axe; MOTO_arrondi(g, S / 2 - 8, S * 0.095, 16, S * 0.3, 8); g.fill();
    return texture(c, false, true, { aniso: 8 });
  }
  function MOTO_arrondi(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  // Sol en aplats de couleur, avec petits motifs dessinés (1 tuile = 9 m)
  function sol(th, graine) {
    var S = 512, r = hasard(graine + 8), A = th.sol.type === 'dalles' ? th.sol.tons.map(hex) : apaiser(th.sol.tons, 0.42), i, c = toile(S, S), g = c.getContext('2d'), k; g.lineCap = g.lineJoin = 'round'; // tons rapprochés : le sol accompagne la route au lieu de la concurrencer
    if (th.sol.type === 'dalles') {
      g.fillStyle = rgb(A[2]); g.fillRect(0, 0, S, S); for (i = 0; i < 16; i++) { var qx = i % 4, qy = i >> 2; g.fillStyle = rgb(A[(qx + qy) % 2]); MOTO_arrondi(g, qx * 128 + 3, qy * 128 + 3, 122, 122, 20); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; MOTO_arrondi(g, qx * 128 + 14, qy * 128 + 12, 100, 14, 7); g.fill(); }
      return texture(c, true, true, { aniso: 4 });
    }
    g.fillStyle = rgb(A[1]); g.fillRect(0, 0, S, S); for (i = 0; i < 11; i++) { var gx = r() * S, gy = r() * S, ga = 38 + r() * 62, gb = 30 + r() * 44, gr = r() * 3, C0 = A[i % 2 ? 0 : 2], z0 = hasard(graine + i * 7), z1 = hasard(graine + i * 7); galet(g, S, gx, gy, ga * 1.16, gb * 1.18, gr, z0, rgb(mix(A[1], C0, 0.45))); galet(g, S, gx, gy, ga, gb, gr, z1, rgb(C0)); }
    g.globalAlpha = 0.8; for (i = 0; i < 64; i++) {
      var x = r() * S, y = r() * S, t = th.sol.type; k = A[Math.floor(r() * 3)];
      if (t === 'herbe') { g.strokeStyle = rgb([k[0] * 0.72, k[1] * 0.78, k[2] * 0.6]); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 6, y - 9); g.lineTo(x, y); g.lineTo(x + 1, y - 13); g.moveTo(x, y); g.lineTo(x + 7, y - 9); g.stroke(); if (r() < 0.25) { g.fillStyle = ['#ff6fb1', '#ffffff', '#ffd23a'][i % 3]; for (var q = 0; q < 5; q++) { g.beginPath(); g.arc(x + 22 + Math.cos(q * 1.257) * 5, y + Math.sin(q * 1.257) * 5, 4, 0, 7); g.fill(); } g.fillStyle = '#ff9a24'; g.beginPath(); g.arc(x + 22, y, 3.4, 0, 7); g.fill(); } }
      else if (t === 'feuilles') { g.save(); g.translate(x, y); g.rotate(r() * 6.28); g.fillStyle = ['#ff5f5f', '#ffd23a', '#ff8a2a', '#d8407a', '#7fcf6a'][i % 5]; g.beginPath(); g.moveTo(-9, 0); g.quadraticCurveTo(0, -9, 10, 0); g.quadraticCurveTo(0, 9, -9, 0); g.fill(); g.restore(); }
      else if (t === 'sable') { g.fillStyle = rgb([k[0] * 0.8, k[1] * 0.72, k[2] * 0.74]); g.beginPath(); g.ellipse(x, y, 3 + r() * 8, 2 + r() * 4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,200,0.45)'; g.beginPath(); g.ellipse(x - 1, y - 2, 2 + r() * 4, 1.4, 0, 0, 7); g.fill(); }
      else if (t === 'cendre') { if (i % 3) { g.fillStyle = 'rgba(42,18,51,0.28)'; g.beginPath(); g.ellipse(x, y, 4 + r() * 9, 3 + r() * 5, r() * 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,190,150,0.35)'; g.beginPath(); g.ellipse(x - 2, y - 2, 2 + r() * 4, 1.6, 0, 0, 7); g.fill(); } else if (i % 9 === 0) { [[9, 'rgba(42,18,51,0.5)'], [5, '#ff7a2a'], [2, '#ffe04a']].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y + 9); g.lineTo(x + 24, y + 2); g.lineTo(x + 40, y + 14); g.stroke(); }); } }
      else if (t === 'lune') { if (i < 60) { var R = 5 + r() * 17; g.fillStyle = 'rgba(80,60,150,0.3)'; g.beginPath(); g.ellipse(x, y, R, R * 0.8, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, R, R * 0.8, 0, 0.3, 2.8); g.stroke(); } else { g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(x, y, 1.4 + r() * 2, 0, 7); g.fill(); } }
      else { g.strokeStyle = 'rgba(150,170,235,0.5)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 8 + r() * 16, 3.5, 5.6); g.stroke(); }
    }
    return texture(c, true, true, { aniso: 4 });
  }

  function apaiser(L, k) { L = L.map(hex); var m = [0, 1, 2].map(function (q) { return L.reduce(function (s, c) { return s + c[q]; }, 0) / L.length; }); return L.map(function (c) { return mix(c, m, k); }); } // rapproche des tons de leur moyenne
  // Bas-côté : liseré ondulé
  function basCote(th) {
    var k = hex(th.route.gravier);
    return texture(pixels(64, 256, function (x, y, o) {
      var u = x / 64, b = 0.62 + 0.13 * Math.sin(y / 256 * 6.2832 * 5) + 0.06 * Math.sin(y / 256 * 6.2832 * 12), v = u > b - 0.1 ? 0.8 : 1;
      o[0] = k[0] * v; o[1] = k[1] * v; o[2] = k[2] * v; o[3] = u < b && u > 0.05 ? 255 : 0;
    }), false, true, { aniso: 4 });
  }

  // Roches en larges strates douces, dans des tons voisins
  function roche(th, graine) {
    var S = 512, n = Bruit(graine + 31), A = apaiser(th.roche, 0.5), G = n.nappe(S, 64, 3, 8);
    return texture(pixels(S, S, function (x, y, o) {
      var w = G[y * S + x], v = y / S, a = x / S * 6.2832, st = v * 6 + Math.sin(a * 2) * 0.2 + Math.sin(a * 5 + 1.3) * 0.1 + (w - 0.5) * 0.3, f = st - Math.floor(st), id = Math.floor(st), c = A[((id % A.length) + A.length) % A.length], l = 1;
      l = (f < 0.05 ? 0.88 : f < 0.12 ? 0.88 + (f - 0.05) * 2.6 : 1.07 - f * 0.1) * (0.96 + w * 0.08);
      if (th.neige && f > 0.7 + 0.12 * Math.sin(a * 3 + id * 2)) { c = [244, 247, 255]; l = f > 0.95 ? 0.92 : 1; }
      o[0] = Math.min(255, c[0] * l); o[1] = Math.min(255, c[1] * l); o[2] = Math.min(255, c[2] * l);
    }), true, true, { aniso: 2 });
  }

  // Végétation et accessoires BD : 4 vignettes de 256 x 512, puis les touffes et monticules du sous-bois
  function arbres(th, graine) {
    var c = toile(1280, 512), g = c.getContext('2d'), r = hasard(graine + 41); g.lineCap = g.lineJoin = 'round';
    function doux(h) { return typeof h === 'string' && h.charAt(0) === '#' ? rgb(mix(hex(h), [42, 18, 51], 0.6)) : ENCRE; } // contour dans le ton de l'objet, plus fondu dans le paysage
    function encre(p, l, coul) { g.strokeStyle = doux(coul); g.lineWidth = (l || 9) * 0.8; g.beginPath(); p(); g.stroke(); g.fillStyle = coul; g.beginPath(); p(); g.fill(); }
    function boules(L, tons) { // masse arrondie : contour, ombre, ton, lumière
      g.fillStyle = doux(tons[0]); L.forEach(function (b) { g.beginPath(); g.arc(b[0], b[1], b[2] + 4.5, 0, 7); g.fill(); });
      [[0, 0, 1, tons[0]], [-5, -8, 0.9, tons[1]], [-13, -18, 0.55, tons[2]]].forEach(function (t) { g.fillStyle = t[3]; L.forEach(function (b) { g.beginPath(); g.arc(b[0] + t[0] * b[2] / 50, b[1] + t[1] * b[2] / 50, b[2] * t[2], 0, 7); g.fill(); }); });
    }
    function trait(pts, l, coul) { [[l + 8, doux(coul)], [l, coul]].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.beginPath(); g.moveTo(pts[0], pts[1]); if (pts.length === 4) g.lineTo(pts[2], pts[3]); else g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); }); }
    function yeux(x, y, e, soleil) {
      if (soleil) { g.fillStyle = '#17120f'; g.beginPath(); g.ellipse(x - 15 * e, y, 14 * e, 11 * e, 0, 0, 7); g.ellipse(x + 15 * e, y, 14 * e, 11 * e, 0, 0, 7); g.fill(); g.fillRect(x - 5 * e, y - 4 * e, 10 * e, 5 * e); g.fillStyle = '#8fe8ff'; g.beginPath(); g.ellipse(x - 19 * e, y - 4 * e, 4 * e, 2.6 * e, -0.5, 0, 7); g.ellipse(x + 11 * e, y - 4 * e, 4 * e, 2.6 * e, -0.5, 0, 7); g.fill(); }
      else [-1, 1].forEach(function (s) { g.fillStyle = ENCRE; g.beginPath(); g.arc(x + s * 13 * e, y, 12 * e, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + s * 13 * e, y, 9 * e, 0, 7); g.fill(); g.fillStyle = ENCRE; g.beginPath(); g.arc(x + s * 11 * e, y + 1, 4 * e, 0, 7); g.fill(); });
      g.strokeStyle = ENCRE; g.lineWidth = 5 * e; g.beginPath(); g.arc(x, y + 14 * e, 11 * e, 0.3, 2.84); g.stroke();
    }
    function palmier(x0, feuille, clair, tronc) {
      var cx = x0 + 128; trait([cx - 20, 508, cx - 26, 320, cx, 150], 17, tronc); g.strokeStyle = 'rgba(42,18,51,0.5)'; g.lineWidth = 5; for (var i = 0; i < 9; i++) { var y = 480 - i * 36, x = cx - 21 + Math.pow(i / 9, 2) * 18; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x + 8, y - 5); g.stroke(); }
      [[-112, 70], [-96, -4], [-48, -66], [40, -72], [98, -10], [112, 66]].forEach(function (p, k) {
        encre(function () { g.moveTo(cx, 146); g.quadraticCurveTo(cx + p[0] * 0.5, 122 + p[1] * 0.42 - 34, cx + p[0], 146 + p[1]); g.quadraticCurveTo(cx + p[0] * 0.55, 146 + p[1] * 0.55 + 22, cx, 156); }, 11, k % 2 ? feuille : clair);
      });
      [[-9, 168], [12, 170]].forEach(function (p) { encre(function () { g.arc(cx + p[0], p[1], 12, 0, 7); }, 8, '#a5561f'); });
    }
    function rond(x0, tons, tronc) { var cx = x0 + 128, y; trait([cx, 508, cx, 300], 26, tronc); trait([cx, 380, cx + 40, 330], 13, tronc); boules([[cx - 58, 250, 50], [cx + 60, 252, 48], [cx, 285, 48], [cx - 50, 170, 55], [cx + 50, 165, 56], [cx, 105, 60], [cx, 200, 66]], tons); }
    function buisson(x0, tons, fleurs) { boules([[x0 + 55, 470, 36], [x0 + 200, 468, 38], [x0 + 95, 432, 42], [x0 + 160, 428, 44], [x0 + 128, 470, 40]], tons); if (fleurs) for (var i = 0; i < 9; i++) { var x = x0 + 50 + r() * 155, y = 405 + r() * 80; g.fillStyle = fleurs; for (var q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.257) * 7, y + Math.sin(q * 1.257) * 7, 6, 0, 7); g.fill(); } g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } g.clearRect(x0, 509, 256, 3); }
    function cactus(x0, tons, extra) {
      var cx = x0 + 128; trait([cx - 76, 340, cx - 80, 390, cx, 385], 34, tons[1]); trait([cx - 76, 345, cx - 76, 255], 34, tons[1]); trait([cx + 76, 290, cx + 80, 345, cx, 345], 34, tons[1]); trait([cx + 76, 295, cx + 76, 190], 34, tons[1]); trait([cx, 500, cx, 130], 66, tons[1]);
      g.strokeStyle = tons[2]; g.lineWidth = 9; [[cx - 18, 480, 135], [cx - 82, 335, 258], [cx + 70, 290, 195]].forEach(function (q) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0], q[2]); g.stroke(); }); g.strokeStyle = tons[0]; g.lineWidth = 6; [[cx + 14, 490, 130], [cx + 26, 490, 150]].forEach(function (q) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0], q[2]); g.stroke(); });
      if (extra === 'lunettes') { yeux(cx, 180, 1.35, true); encre(function () { g.moveTo(cx - 18, 238); g.quadraticCurveTo(cx - 40, 226, cx - 44, 246); g.quadraticCurveTo(cx - 14, 262, cx, 244); g.quadraticCurveTo(cx + 14, 262, cx + 44, 246); g.quadraticCurveTo(cx + 40, 226, cx + 18, 238); }, 4, ENCRE); encre(function () { g.ellipse(cx, 104, 84, 17, 0, 0, 7); }, 10, '#ffcf3f'); encre(function () { g.moveTo(cx - 40, 100); g.quadraticCurveTo(cx - 30, 36, cx, 36); g.quadraticCurveTo(cx + 30, 36, cx + 40, 100); }, 10, '#ffcf3f'); g.fillStyle = '#e2342b'; g.fillRect(cx - 38, 82, 76, 15); }
      else if (extra) { for (var i = 0; i < 6; i++) encre(function () { g.arc(cx + Math.cos(i * 1.047) * 19, 92 + Math.sin(i * 1.047) * 19, 13, 0, 7); }, 6, extra); encre(function () { g.arc(cx, 92, 11, 0, 7); }, 5, '#ffd23a'); yeux(cx, 200, 1.1, false); }
    }
    function sapin(x0, tons, guirlande) {
      var cx = x0 + 128, i, L = [[470, 116], [370, 98], [272, 78], [180, 56]]; trait([cx, 508, cx, 455], 26, '#9a5a34');
      L.forEach(function (q, k) {
        encre(function () { g.moveTo(cx - q[1], q[0]); g.quadraticCurveTo(cx - q[1] * 0.5, q[0] + 26, cx, q[0] + 8); g.quadraticCurveTo(cx + q[1] * 0.5, q[0] + 26, cx + q[1], q[0]); g.lineTo(cx, q[0] - 150); g.closePath(); }, 12, tons[k % 2]);
        g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx, q[0] - 148); g.lineTo(cx - q[1] * 0.62, q[0] - 56); g.quadraticCurveTo(cx - q[1] * 0.3, q[0] - 36, cx - q[1] * 0.16, q[0] - 66); g.quadraticCurveTo(cx + 2, q[0] - 34, cx + q[1] * 0.2, q[0] - 64); g.quadraticCurveTo(cx + q[1] * 0.4, q[0] - 42, cx + q[1] * 0.62, q[0] - 56); g.closePath(); g.fill();
        if (guirlande) for (i = -3; i <= 3; i++) { g.fillStyle = ENCRE; g.beginPath(); g.arc(cx + i * q[1] * 0.27, q[0] - 6 + (9 - i * i) * 1.6, 10, 0, 7); g.fill(); g.fillStyle = ['#ff4f6d', '#ffd23a', '#46d8ff', '#ff8fd0'][(i + k + 9) % 4]; g.beginPath(); g.arc(cx + i * q[1] * 0.27, q[0] - 6 + (9 - i * i) * 1.6, 7, 0, 7); g.fill(); }
      });
      if (guirlande) etoile(cx, 30, 26, '#ffd23a');
    }
    function etoile(x, y, R, coul) { encre(function () { for (var k = 0; k < 10; k++) { var a = k * 0.6283 - 1.5708, q = k % 2 ? R * 0.45 : R; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }, 8, coul); }
    function bonhomme(x0, casque) {
      var cx = x0 + 128; [[430, 84], [300, 62], [196, 48]].forEach(function (q) { encre(function () { g.arc(cx, q[0], q[1], 0, 7); }, 12, '#cfdcf7'); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx - q[1] * 0.1, q[0] - q[1] * 0.13, q[1] * 0.86, 0, 7); g.fill(); });
      trait([cx - 58, 300, cx - 118, 236], 9, '#9a5a34'); trait([cx + 58, 300, cx + 112, 216], 9, '#9a5a34'); encre(function () { g.moveTo(cx - 50, 240); g.quadraticCurveTo(cx, 268, cx + 50, 240); g.lineTo(cx + 46, 262); g.quadraticCurveTo(cx, 288, cx - 46, 262); g.closePath(); }, 9, '#ff6fb1'); encre(function () { g.moveTo(cx + 22, 262); g.lineTo(cx + 50, 322); g.lineTo(cx + 24, 328); g.lineTo(cx + 6, 268); g.closePath(); }, 9, '#ff6fb1');
      yeux(cx, 188, 1.05, true); encre(function () { g.moveTo(cx - 4, 200); g.lineTo(cx + 50, 214); g.lineTo(cx - 2, 214); g.closePath(); }, 7, '#ff8a1c');
      encre(function () { g.arc(cx, 176, 54, 3.14159, 0); g.closePath(); }, 11, casque); g.fillStyle = '#fff6dc'; g.fillRect(cx - 12, 126, 24, 46); [320, 350, 400].forEach(function (y) { g.fillStyle = ENCRE; g.beginPath(); g.arc(cx, y, 7, 0, 7); g.fill(); });
    }
    function champignon(x0, chap) { var cx = x0 + 128; encre(function () { g.moveTo(cx - 34, 508); g.quadraticCurveTo(cx - 22, 400, cx - 40, 300); g.lineTo(cx + 40, 300); g.quadraticCurveTo(cx + 22, 400, cx + 34, 508); g.closePath(); }, 12, '#fff3dc'); yeux(cx, 372, 1.05, false); encre(function () { g.moveTo(cx - 118, 316); g.quadraticCurveTo(cx - 112, 150, cx, 142); g.quadraticCurveTo(cx + 112, 150, cx + 118, 316); g.quadraticCurveTo(cx, 350, cx - 118, 316); }, 13, chap); g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(cx - 46, 205, 30, 16, -0.7, 0, 7); g.fill(); [[-70, 270, 18], [-18, 232, 23], [48, 200, 16], [70, 276, 21], [14, 300, 13], [-34, 178, 12]].forEach(function (q) { g.fillStyle = ENCRE; g.beginPath(); g.arc(cx + q[0], q[1], q[2] + 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + q[0], q[1], q[2], 0, 7); g.fill(); }); }
    function glace(x0) { var cx = x0 + 128, i; encre(function () { g.moveTo(cx - 66, 300); g.lineTo(cx, 506); g.lineTo(cx + 66, 300); g.closePath(); }, 12, '#f2a64a'); g.strokeStyle = '#c4702a'; g.lineWidth = 5; g.save(); g.beginPath(); g.moveTo(cx - 62, 304); g.lineTo(cx, 498); g.lineTo(cx + 62, 304); g.clip(); for (i = -6; i < 9; i++) { g.beginPath(); g.moveTo(cx - 120 + i * 26, 300); g.lineTo(cx + i * 26, 510); g.moveTo(cx + 120 - i * 26, 300); g.lineTo(cx - i * 26, 510); g.stroke(); } g.restore(); boules([[cx - 42, 268, 52], [cx + 42, 268, 52]], ['#e0559a', '#ff8fc8', '#ffc3e2']); boules([[cx, 190, 62]], ['#2fb8b0', '#6fe8d8', '#c0fff2']); encre(function () { g.arc(cx + 6, 112, 20, 0, 7); }, 9, '#ff3f55'); yeux(cx, 262, 1.1, true); }
    function parasol(x0) { var cx = x0 + 128, k; trait([cx, 508, cx, 210], 12, '#fff6dc'); for (k = 0; k < 6; k++) (function (k) { var a = Math.PI + k * Math.PI / 6, b = a + Math.PI / 6; g.fillStyle = k % 2 ? '#fff6dc' : '#ff4f6d'; g.beginPath(); g.moveTo(cx, 110); g.lineTo(cx + Math.cos(a) * 118, 252 + Math.sin(a) * 140); g.arc(cx, 252, 118, a, b); g.closePath(); g.fill(); })(k); g.strokeStyle = ENCRE; g.lineWidth = 10; g.beginPath(); g.ellipse(cx, 252, 118, 132, 0, Math.PI, 0); g.closePath(); g.stroke(); boules([[cx - 72, 470, 32]], ['#e8a13c', '#ffd23a', '#fff0a0']); g.fillStyle = '#ff4f6d'; g.beginPath(); g.moveTo(cx - 72, 438); g.lineTo(cx - 90, 500); g.lineTo(cx - 56, 500); g.fill(); }
    function neon(x0, a, b) { var cx = x0 + 128; function t(f, col, l) { [[l + 12, ENCRE], [l, col], [l * 0.35, '#ffffff']].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.beginPath(); f(); g.stroke(); }); } t(function () { g.moveTo(cx - 14, 505); g.quadraticCurveTo(cx - 22, 320, cx, 160); }, a, 13); [[-108, 66], [-90, -10], [-40, -66], [44, -68], [94, -8], [108, 64]].forEach(function (p) { t(function () { g.moveTo(cx, 158); g.quadraticCurveTo(cx + p[0] * 0.55, 120 + p[1] * 0.4, cx + p[0], 158 + p[1]); }, b, 12); }); }
    function disco(x0) { var cx = x0 + 128, i, j; trait([cx, 508, cx, 260], 16, '#6a5ad0'); encre(function () { g.arc(cx, 170, 98, 0, 7); }, 13, '#8a7ff0'); g.save(); g.beginPath(); g.arc(cx, 170, 96, 0, 7); g.clip(); for (j = -5; j < 6; j++) for (i = -5; i < 6; i++) { g.fillStyle = ['#ffffff', '#ff8fd8', '#7fe8ff', '#c9b8ff', '#ffe27a', '#8f7af0'][Math.floor(r() * 6)]; var k = Math.sqrt(Math.max(0, 1 - Math.pow(j / 5.6, 2))); g.fillRect(cx + i * 19 * k - 8 * k, 170 + j * 18 - 7, 16 * k, 14); } g.restore(); }
    var T = th.arbres;
    if (FLORE[T]) FLORE[T]({ g: g, r: r, encre: encre, boules: boules, trait: trait, yeux: yeux, palmier: palmier, rond: rond, buisson: buisson, etoile: etoile, arrondi: MOTO_arrondi });
    else if (T === 'cote') { palmier(0, '#17a88f', '#4fd68a', '#e08a4a'); rond(256, ['#0f8f86', '#25c4a0', '#9cf0b0'], '#c4663a'); glace(512); parasol(768); }
    else if (T === 'automne') { rond(0, ['#c9361f', '#ff7a2a', '#ffc14a'], '#7a4a5a'); rond(256, ['#c22a78', '#ff5f9a', '#ffb0cc'], '#7a4a5a'); rond(512, ['#e09a12', '#ffd23a', '#fff08a'], '#7a4a5a'); champignon(768, '#f0353c'); }
    else if (T === 'desert') { cactus(0, ['#0f7f6a', '#1fb88a', '#8ff0b0'], 'lunettes'); buisson(256, ['#8a3fa0', '#c95fc0', '#ffa8e0'], '#ffd23a'); cactus(512, ['#2a8f3a', '#5fc94a', '#c8f08a'], '#ff5fa2'); buisson(768, ['#1a8f86', '#35c9a8', '#a8f5d0'], '#ff5fa2'); }
    else if (T === 'neige') { sapin(0, ['#17a08f', '#1fbf9f'], true); sapin(256, ['#2f7fd0', '#4aa0f0'], false); bonhomme(512, '#e2342b'); bonhomme(768, '#ffc21f'); }
    else { neon(0, '#ff4fb8', '#46e8ff'); neon(256, '#46e8ff', '#ff4fb8'); disco(512); rond(768, ['#5a2aa0', '#8f4fe0', '#ff8ff0'], '#3a2a70'); }
    (function () { // sous-bois : monticule en bas, touffe en haut, dans les tons du sol
      var A = apaiser(th.sol.tons, 0.6), b = mix(A[0], A[1], 0.5), t = th.sol.type, D = [0.62, 0.8, 0.95].map(function (k) { return hexa(b.map(function (v) { return v * k; })); }), cx = 1152, i;
      if (t === 'dalles') return; if (t === 'neige') D = ['#a9b8e8', '#dfe8ff', '#ffffff'];
      boules([[cx - 82, 486, 34], [cx + 84, 484, 36], [cx - 40, 462, 46], [cx + 38, 458, 50], [cx, 474, 44]], D);
      if (t === 'herbe' || t === 'feuilles') { for (i = 0; i < 9; i++) { var x = cx - 88 + r() * 176, y = 452 + r() * 40; g.fillStyle = t === 'herbe' ? ['#ffffff', '#ffe27a', '#ff9fc8'][i % 3] : ['#ffd23a', '#ff8a4a', '#fff0b0'][i % 3]; for (var q = 0; q < 5; q++) { g.beginPath(); g.arc(x + Math.cos(q * 1.257) * 5, y + Math.sin(q * 1.257) * 5, 4, 0, 7); g.fill(); } } }
      if (t === 'cendre') for (i = 0; i < 6; i++) { g.strokeStyle = '#ff8a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - 80 + i * 30, 470 + r() * 20); g.lineTo(cx - 66 + i * 30, 480 + r() * 16); g.stroke(); }
      if (t === 'lune') for (i = 0; i < 5; i++) { g.fillStyle = 'rgba(80,60,150,.35)'; g.beginPath(); g.ellipse(cx - 70 + i * 34, 474 + r() * 22, 9, 6, 0, 0, 7); g.fill(); }
      for (i = 0; i < 9; i++) { var u = (i - 4) / 4, h = 150 * (1 - Math.abs(u) * 0.45) * (0.8 + r() * 0.3); trait([cx + u * 34, 252, cx + u * 60, 252 - h * 0.6, cx + u * 98, 252 - h], t === 'neige' ? 7 : 10, D[i % 3]); }
      g.clearRect(1024, 509, 256, 3); g.clearRect(1024, 254, 256, 4);
    })();
    return texture(c, false, false, { aniso: 2 });
  }

  // Ciel panoramique (-8 à 60 degrés) : dégradé pop, rayons de soleil et nuages ronds
  function ciel(th, graine) {
    var W = 2048, H = 512, n = Bruit(graine + 61), z = hex(th.ciel.zenith), m = hex(th.ciel.milieu), h = hex(th.ciel.horizon), so = hex(th.soleil.teinte), saz = Math.atan2(th.soleil.dir[2], th.soleil.dir[0]), sel = th.ciel.astre * Math.PI / 180, r = hasard(graine + 62), x, y, i;
    if (saz < 0) saz += 6.2832;
    var c = toile(W, H), g = c.getContext('2d'), Y = function (el) { return H * (60 - el) / 68; }, yH = Y(0), sx = saz / 6.2832 * W, sy = Y(th.ciel.astre);
    var gr = g.createLinearGradient(0, 0, 0, yH); gr.addColorStop(0, th.ciel.zenith); gr.addColorStop(0.55, th.ciel.milieu); gr.addColorStop(1, th.ciel.horizon); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.globalAlpha = th.ciel.rayons; // rayons rétro tout autour de l'astre
    [-W, 0, W].forEach(function (o) { for (i = 0; i < 22; i++) { var a = i * 0.2856, R = 1500; var f = g.createRadialGradient(sx + o, sy, 60, sx + o, sy, 820); f.addColorStop(0, rgb(so, 0.9)); f.addColorStop(1, rgb(so, 0)); g.fillStyle = f; g.beginPath(); g.moveTo(sx + o, sy); g.lineTo(sx + o + Math.cos(a) * R, sy + Math.sin(a) * R); g.lineTo(sx + o + Math.cos(a + 0.143) * R, sy + Math.sin(a + 0.143) * R); g.fill(); } }); g.restore();
    [-W, 0, W].forEach(function (o) {
      if (th.nuit) { // soleil synthwave
        var q = g.createLinearGradient(0, sy - 120, 0, sy + 120); q.addColorStop(0, '#ffe45a'); q.addColorStop(0.5, '#ff7a6a'); q.addColorStop(1, '#ff3fa0'); g.save(); g.beginPath(); g.arc(sx + o, sy, 120, 0, 7); g.clip(); g.fillStyle = q; g.fillRect(sx + o - 130, sy - 130, 260, 260); g.fillStyle = th.ciel.milieu; for (i = 0; i < 7; i++) g.fillRect(sx + o - 130, sy + 2 + i * 17, 260, 3 + i * 1.7); g.restore();
      } else { g.fillStyle = rgb(so, 0.55); g.beginPath(); g.arc(sx + o, sy, 60, 0, 7); g.fill(); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(sx + o, sy, 44, 0, 7); g.fill(); }
    });
    if (th.nuit || th.ciel.etoiles) for (i = 0; i < 420; i++) { var ey = r() * yH * 0.75; g.fillStyle = ['#ffffff', '#ffc8f0', '#a8f0ff'][i % 3]; g.globalAlpha = (1 - ey / yH) * (0.4 + r() * 0.6); g.beginPath(); g.arc(r() * W, ey, 0.8 + r() * 1.6, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (th.ciel.planetes) [[150, 300, 66, '#ff9f5a', '#ffc98a', 1], [520, 336, 30, '#7de85a', '#c8ffb0', 0], [960, 286, 46, '#5fd8e8', '#b8f8ff', 0], [1330, 318, 74, '#ff6fb1', '#ffb0d8', 1], [1760, 300, 36, '#ffe04a', '#fff4a8', 0]].forEach(function (q) { // planètes rieuses
      var X = q[0], Z = q[1], R = q[2]; function anneau(a, b) { if (!q[5]) return; [[R * 0.3, ENCRE], [R * 0.2, '#ffe27a']].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.beginPath(); g.ellipse(X, Z, R * 1.65, R * 0.46, -0.25, a, b); g.stroke(); }); }
      anneau(3.14, 6.29); g.fillStyle = ENCRE; g.beginPath(); g.arc(X, Z, R + 5, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(X, Z, R, 0, 7); g.clip(); g.fillStyle = q[3]; g.fillRect(X - R, Z - R, R * 2, R * 2); g.fillStyle = q[4]; for (i = -2; i < 3; i += 2) g.fillRect(X - R, Z + i * R * 0.33 - R * 0.1, R * 2, R * 0.24); g.fillStyle = 'rgba(40,10,80,0.25)'; g.beginPath(); g.arc(X, Z, R * 1.02, 0, 7); g.arc(X - R * 0.32, Z - R * 0.26, R * 1.02, 0, 7, true); g.fill('evenodd'); g.restore(); anneau(0, 3.14);
      [-1, 1].forEach(function (s) { g.fillStyle = ENCRE; g.beginPath(); g.ellipse(X + s * R * 0.3, Z - R * 0.12, R * 0.1, R * 0.15, 0, 0, 7); g.fill(); }); g.strokeStyle = ENCRE; g.lineWidth = R * 0.08; g.beginPath(); g.arc(X, Z + R * 0.02, R * 0.26, 0.4, 2.74); g.stroke();
    });
    // reliefs lointains, silhouettes franches superposées
    function reliefs() {
      th.ciel.reliefs.forEach(function (R, i) {
        var pts = [], pa = R.table ? 8 : 16; function trace(dy) { pts.forEach(function (p, k) { var q = pts[k + 1]; if (!k) g.lineTo(p[0], p[1] + dy); if (q) g.quadraticCurveTo(p[0], p[1] + dy, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + dy); else g.lineTo(p[0], p[1] + dy); }); } // crêtes arrondies
        for (x = 0; x <= W; x += pa) { var a = x / W * 6.2832, cx = Math.cos(a) * R.freq + 40 + i * 17, cy = Math.sin(a) * R.freq + 40, v = R.crete ? 0.3 + (1 - Math.abs(2 * n(cx * 1.6, cy * 1.6, 0) - 1)) * 0.5 : n.fbm(cx, cy, R.table ? 4 : 2, 0); if (R.table) v = Math.min(0.62, Math.max(0.36, v * 1.4 - 0.08)); pts.push([x, yH - Math.max(2, (v - 0.22) * R.haut * 2)]); }
        g.fillStyle = R.teinte; g.beginPath(); g.moveTo(0, H); trace(0); g.lineTo(W, H); g.fill();
        g.strokeStyle = R.clair; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, pts[0][1] + 3); trace(3); g.stroke();
      });
    }
    function nuage(x, y, t) {
      var L = [], k = 4 + Math.floor(r() * 3); for (i = 0; i < k; i++) { var u = i / (k - 1); L.push([x + (u - 0.5) * t * 2.5, y - Math.sin(u * 3.14) * t * 0.42, t * (0.36 + Math.sin(u * 3.14) * 0.34 + r() * 0.08)]); }
      var x0 = L[0][0] - L[0][2], x1 = L[k - 1][0] + L[k - 1][2]; L.forEach(function (b) { b[1] = Math.min(b[1], y + t * 0.22 - b[2]); }); // base en galet : aucun angle
      [-W, 0, W].forEach(function (o) { if (x + o < -t * 3 || x + o > W + t * 3) return; [[0, 1, th.ciel.ombre], [-0.1, 0.96, th.ciel.nuage]].forEach(function (s) { g.fillStyle = s[2]; L.forEach(function (b) { g.beginPath(); g.arc(b[0] + o, b[1] + s[0] * t, b[2] * s[1], 0, 7); g.fill(); }); MOTO_arrondi(g, x0 + o, y + t * (s[0] - 0.4), x1 - x0, t * 0.62, t * 0.31); g.fill(); }); });
    }
    for (i = 0; i < 0; i++); var NB = th.ciel.nuages; for (var q2 = 0; q2 < NB; q2++) { var e = 5 + r() * 36; nuage((q2 + r() * 0.7) / NB * W, Y(e), 16 + e * 1.5 + r() * 18); }
    reliefs();
    if (th.ciel.ville) for (var pl = 0; pl < 2; pl++) for (x = 0; x < W;) {
      var bw = 24 + r() * 38, bh = (pl ? 14 : 34) + r() * r() * (pl ? 70 : 110); g.fillStyle = pl ? '#2b1766' : '#4a2a94'; g.fillRect(x, yH - bh, bw, bh + 40); if (r() < 0.4) g.fillRect(x + bw / 2 - 2, yH - bh - 14, 4, 16);
      if (pl) { var nc = ['#ff5fc4', '#4fe8ff', '#ffd94a'][Math.floor(r() * 3)]; g.fillStyle = nc; for (y = yH - bh + 6; y < yH - 2; y += 9) for (i = 4; i < bw - 6; i += 9) if (r() < 0.45) g.fillRect(x + i, y, 5, 4); if (r() < 0.35) { g.strokeStyle = nc; g.lineWidth = 2.5; g.strokeRect(x + 1.5, yH - bh + 1.5, bw - 3, bh); } }
      x += bw + r() * 6;
    }
    gr = g.createLinearGradient(0, yH - 30, 0, yH + 4); gr.addColorStop(0, rgb(hex(th.brume.teinte), 0)); gr.addColorStop(1, rgb(hex(th.brume.teinte), 1)); g.fillStyle = gr; g.fillRect(0, yH - 30, W, 60); g.fillStyle = th.brume.teinte; g.fillRect(0, yH + 3, W, H);
    return texture(c, true, false, { net: true });
  }

  // Façades néon : 4 immeubles, 1 tuile = 4 fenêtres x 4 étages
  function facades(graine) {
    var S = 256, c = toile(S * 4, S), g = c.getContext('2d'), r = hasard(graine + 71);
    [['#3f2a8c', '#5fe8ff'], ['#5a2690', '#ff6fc8'], ['#2a3a9a', '#ffd94a'], ['#7a2a86', '#7dffb0']].forEach(function (t, i) {
      var x0 = i * S, y, x; g.fillStyle = t[0]; g.fillRect(x0, 0, S, S); g.fillStyle = 'rgba(20,5,50,0.35)'; g.fillRect(x0 + S * 0.72, 0, S * 0.28, S);
      for (y = 0; y < 4; y++) { g.fillStyle = 'rgba(20,5,50,0.55)'; g.fillRect(x0, y * 64, S, 5); g.fillStyle = t[1]; g.globalAlpha = 0.85; g.fillRect(x0, y * 64 + 5, S, 2.5); g.globalAlpha = 1;
        for (x = 0; x < 4; x++) { var fx = x0 + x * 64 + 13, fy = y * 64 + 17, al = r(); g.fillStyle = '#1c0b3e'; MOTO_arrondi(g, fx - 4, fy - 4, 46, 44, 7); g.fill(); g.fillStyle = al < 0.3 ? '#ffe27a' : al < 0.5 ? '#ff8fd8' : al < 0.68 ? '#7fe8ff' : '#3a1f78'; MOTO_arrondi(g, fx, fy, 38, 36, 4); g.fill(); if (al < 0.68) { g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(fx + 4, fy + 32); g.lineTo(fx + 18, fy + 3); g.lineTo(fx + 26, fy + 3); g.lineTo(fx + 12, fy + 32); g.fill(); if (al < 0.1) { g.fillStyle = '#1c0b3e'; g.beginPath(); g.arc(fx + 20, fy + 22, 7, 0, 7); g.fill(); g.fillRect(fx + 11, fy + 28, 18, 9); } } }
      }
    });
    return texture(c, true, true, { aniso: 2 });
  }

  var PUBS = [['leo', 'COIFFEUR LÉO', 'Brushing à 200 km/h', '#e2342b'], ['lupo', 'LUPO ROCK FM', 'Aouuuh non-stop', '#1f6fc4'], ['raptor', 'AIR RAPTOR', 'Décollage immédiat', '#4a44b8'], ['tigrou', 'GOMME TIGROU', 'Ça colle à la route', '#ff5fa2'], ['kong', 'BANANES KONG', '100 % régime', '#7a2fc0'], ['croc', 'CROC DENTISTE', '80 dents, 0 carie', '#1f8f4a'], ['barnabe', 'BURGER BARNABÉ', 'Ouvert même en virage', '#c4561c'], ['reynard', 'GPS REYNARD', 'Malin, le raccourci', '#e8501c'], ['rambo', 'RAMBO ASSURANCES', 'On fonce pour vous', '#17a0a8']];
  // Planche de signalisation, publicités et public (1024 x 1024)
  function planche(th, graine, IM) {
    var c = toile(1024, 1024), g = c.getContext('2d'), r = hasard(graine + 81), i, x; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    function titre(t, X, Y, px, coul, max, bord) { g.font = '400 ' + px + 'px ' + TITRE; var w = g.measureText(t).width; g.save(); g.translate(X, Y); if (w > max) g.scale(max / w, max / w); g.strokeStyle = ENCRE; g.lineWidth = bord || px * 0.24; g.strokeText(t, 0, 0); g.fillStyle = coul; g.fillText(t, 0, 0); g.restore(); }
    // 0,0 : chevrons de virage
    [0, 1].forEach(function (k) { g.save(); g.translate(k * 256, 0); if (k) { g.translate(256, 0); g.scale(-1, 1); } g.fillStyle = ENCRE; g.fillRect(0, 0, 256, 256); g.fillStyle = th.vib[0]; g.fillRect(12, 12, 232, 232); [[74, ENCRE], [50, '#fff6dc']].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.beginPath(); g.moveTo(80, 40); g.lineTo(168, 128); g.lineTo(80, 216); g.stroke(); }); g.restore(); });
    // 512,0 : glissière ; 512,64 : muret ; 512,128 : vibreurs ; 512,192 : damier
    [[0, '#fff6dc'], [14, ENCRE], [19, th.vib[1]], [44, ENCRE], [49, '#fff6dc']].forEach(function (s) { g.fillStyle = s[1]; g.fillRect(512, s[0], 512, 64 - s[0]); }); for (i = 0; i < 8; i++) { g.fillStyle = ENCRE; g.beginPath(); g.arc(544 + i * 64, 31, 5, 0, 7); g.fill(); }
    for (i = 0; i < 4; i++) { g.fillStyle = th.muret[i % th.muret.length]; g.fillRect(512 + i * 128, 64, 128, 64); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(512 + i * 128, 64, 128, 14); g.fillStyle = 'rgba(42,18,51,0.35)'; g.fillRect(512 + i * 128, 112, 128, 16); g.fillStyle = ENCRE; g.fillRect(512 + i * 128, 64, 4, 64); } g.fillRect(512, 64, 512, 5);
    for (i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fffaf0' : th.vib[0]; g.fillRect(512 + i * 64, 128, 64, 64); }
    for (i = 0; i < 16; i++) for (x = 0; x < 2; x++) { g.fillStyle = (i + x) % 2 ? ENCRE : '#fffaf0'; g.fillRect(512 + i * 32, 192 + x * 32, 32, 32); }
    // 0,256 : portique
    var gp = g.createLinearGradient(0, 256, 0, 384); gp.addColorStop(0, '#ff8fc4'); gp.addColorStop(1, '#ff4f9a'); g.fillStyle = ENCRE; g.fillRect(0, 256, 1024, 128); g.fillStyle = gp; g.fillRect(0, 264, 1024, 112);
    for (i = 0; i < 30; i++) { g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.arc(r() * 1024, 264 + r() * 112, 5 + r() * 16, 0, 7); g.fill(); } [[70, '#ffd23a'], [954, '#ffd23a']].forEach(function (q) { eclat(g, q[0], 320, 50, 30, 12, q[1], 8); }); titre('FUNNY RIDERS !', 512, 326, 100, '#ffd23a', 740);
    // 0,384 : public (animaux) ; 512,384 : enseignes
    g.fillStyle = '#4a2a6a'; g.fillRect(0, 384, 512, 128); var CO = ['#ff5f5f', '#ffd23a', '#46c8f0', '#ff8fc8', '#7fdc6a', '#ffa04a', '#c08af0', '#fff6dc'];
    for (var y = 0; y < 4; y++) for (i = 0; i < 26; i++) { var px = i * 20 + (y % 2) * 10 + r() * 4, py = 396 + y * 31 + r() * 5, k = CO[Math.floor(r() * 8)], p = r(); g.fillStyle = ENCRE; g.beginPath(); g.arc(px, py + 5, 11.5, 0, 7); g.fill(); [-1, 1].forEach(function (s) { g.beginPath(); if (p < 0.5) g.arc(px + s * 8, py - 5, 5.5, 0, 7); else { g.moveTo(px + s * 2, py - 3); g.lineTo(px + s * 11, py - 15); g.lineTo(px + s * 12, py + 1); } g.fill(); }); g.fillStyle = k; g.beginPath(); g.arc(px, py + 5, 9, 0, 7); g.fill(); [-1, 1].forEach(function (s) { g.beginPath(); if (p < 0.5) g.arc(px + s * 8, py - 5, 3.4, 0, 7); else { g.moveTo(px + s * 4, py - 2); g.lineTo(px + s * 10, py - 10); g.lineTo(px + s * 10, py); } g.fill(); }); g.fillStyle = ENCRE; g.fillRect(px - 5, py + 2, 3, 4); g.fillRect(px + 2, py + 2, 3, 4); g.beginPath(); g.arc(px, py + 8, 3.4, 0, 3.14); g.fill(); }
    [['BANANA BAR', '#ffd94a'], ["CROC'TAILS", '#7dffb0'], ['LE RUGISSANT', '#ff6fc8'], ['BÊÊÊAUTÉ', '#5fe8ff']].forEach(function (e, k) { var ex = 512 + (k % 2) * 256, ey = 384 + Math.floor(k / 2) * 64; g.fillStyle = '#1c0b3e'; g.fillRect(ex, ey, 256, 64); g.font = '400 38px ' + TITRE; g.shadowColor = e[1]; g.shadowBlur = 14; g.fillStyle = e[1]; g.fillText(e[0], ex + 128, ey + 35, 220); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillText(e[0], ex + 128, ey + 35, 220); g.strokeStyle = e[1]; g.lineWidth = 4; g.strokeRect(ex + 6, ey + 6, 244, 52); });
    // 0,512 : 9 publicités (341 x 128)
    PUBS.forEach(function (p, k) {
      var X = k % 3 * 341, Yp = 512 + Math.floor(k / 3) * 128, im = IM && IM.perso[p[0]]; g.save(); g.beginPath(); g.rect(X, Yp, 341, 128); g.clip(); g.fillStyle = ENCRE; g.fillRect(X, Yp, 341, 128); g.fillStyle = p[3]; g.fillRect(X + 6, Yp + 6, 329, 116);
      g.fillStyle = 'rgba(255,255,255,0.16)'; for (i = 0; i < 16; i++) { var a = i * 0.3927; g.beginPath(); g.moveTo(X + 75, Yp + 80); g.lineTo(X + 75 + Math.cos(a) * 400, Yp + 80 + Math.sin(a) * 400); g.lineTo(X + 75 + Math.cos(a + 0.196) * 400, Yp + 80 + Math.sin(a + 0.196) * 400); g.fill(); }
      if (im) { var hh = 112, ww = im.width / im.height * hh; if (ww > 160) { hh *= 160 / ww; ww = 160; } g.drawImage(im, X + 78 - ww / 2, Yp + 122 - hh, ww, hh); }
      var m = p[1].split(' '), t2 = m.slice(1).join(' '); titre(m[0], X + 245, Yp + 32, 34, '#ffd23a', 166); titre(t2, X + 245, Yp + 66, 34, '#ffffff', 166); g.font = '800 19px "Baloo 2","Roboto",sans-serif'; g.fillStyle = '#fff'; g.fillText(p[2], X + 245, Yp + 101, 168); g.restore();
    });
    // 0,896 : borne ; 128,896 : aplats ; 384,896 : flèche « on cabre » ; 512,896 : éclat « ? »
    g.fillStyle = '#fff6dc'; g.fillRect(0, 896, 96, 128); g.fillStyle = th.cap; g.fillRect(0, 896, 96, 46); titre(th.borne, 48, 921, 26, '#ffffff', 84); titre('KM 1', 48, 982, 30, '#ffd23a', 84);
    ['#c9d2dc', '#2a1233', '#a5561f', '#fffaf0', '#e2342b', '#6a5ad0', '#8a7f9a', '#ffd23a'].forEach(function (k, j) { g.fillStyle = k; g.fillRect(128 + j * 32, 896, 32, 32); });
    g.clearRect(384, 896, 640, 128); g.save(); g.translate(448, 960); [[34, ENCRE], [20, '#ffd23a']].forEach(function (s) { g.strokeStyle = s[1]; g.lineWidth = s[0]; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 4); g.lineTo(0, -34); g.lineTo(34, 4); g.moveTo(-34, 40); g.lineTo(0, 2); g.lineTo(34, 40); g.stroke(); }); g.restore();
    return texture(c, false, false, { aniso: 4 });
  }
  function eclat(g, x, y, R, q, n, coul, bord) { [[1, ENCRE], [0, coul]].forEach(function (s) { g.fillStyle = s[1]; g.beginPath(); for (var k = 0; k < n * 2; k++) { var a = k * Math.PI / n, d = (k % 2 ? q : R) + (s[0] ? bord : 0); g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); }); }
  function uvPlanche(x, y, w, h) { return [x / 1024 + 0.0008, 1 - (y + h) / 1024 + 0.0008, (x + w) / 1024 - 0.0008, 1 - y / 1024 - 0.0008]; }

  function halo() {
    var c = toile(128, 128), g = c.getContext('2d'), a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    a.addColorStop(0, 'rgba(255,255,255,1)'); a.addColorStop(0.18, 'rgba(255,255,255,0.7)'); a.addColorStop(0.45, 'rgba(255,255,255,0.2)'); a.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = a; g.fillRect(0, 0, 128, 128); return texture(c, false, false);
  }

  function mer(graine) { // aplats arrondis et vaguelettes
    var S = 256, A = ['#08a9cf', '#19c8e0', '#5ce6ea'], c = toile(S, S), g = c.getContext('2d'), r = hasard(graine + 92), i; g.fillStyle = A[1]; g.fillRect(0, 0, S, S);
    for (i = 0; i < 9; i++) galet(g, S, r() * S, r() * S, 20 + r() * 40, 11 + r() * 17, (r() - 0.5) * 0.5, r, A[i % 2 ? 0 : 2]);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 3.4; g.lineCap = 'round'; for (i = 0; i < 12; i++) { var x = r() * 220, y = 10 + r() * 236; g.beginPath(); g.arc(x + 8, y, 8, 3.3, 6.1); g.arc(x + 24, y, 8, 3.3, 6.1); g.stroke(); }
    return texture(c, true, true, { aniso: 4 });
  }

  function lave(graine) { // galets sombres sur coulée brillante
    var S = 256, c = toile(S, S), g = c.getContext('2d'), r = hasard(graine + 95), i; g.fillStyle = '#ff8a1c'; g.fillRect(0, 0, S, S);
    for (i = 0; i < 8; i++) galet(g, S, r() * S, r() * S, 22 + r() * 34, 14 + r() * 22, r() * 3, r, i % 2 ? '#ff4f1a' : '#ffcf2e'); for (i = 0; i < 7; i++) { var x = r() * S, y = r() * S, a = 14 + r() * 20, o = r() * 3, z = hasard(graine + i), w = hasard(graine + i); galet(g, S, x, y, a * 1.22, a * 0.9, o, z, '#ffe45a'); galet(g, S, x, y, a, a * 0.7, o, w, '#8a2440'); }
    return texture(c, true, true, { aniso: 4 });
  }

  // Matcaps : éclairage "peint" sur une sphère, très peu coûteux et d'aspect réaliste
  function matcap(type, th) {
    var S = 192, hz = hex(th.ciel.horizon), z = hex(th.ciel.milieu), so = hex(th.soleil.teinte), so2 = hex(th.reflet || '#3a3631');
    return texture(pixels(S, S, function (x, y, o) {
      var nx = (x + 0.5) / S * 2 - 1, ny = 1 - (y + 0.5) / S * 2, q = nx * nx + ny * ny;
      if (q > 1) { var l = Math.sqrt(q); nx /= l; ny /= l; q = 1; }
      var nz = Math.sqrt(Math.max(0, 1 - q)), k;
      var dl = Math.max(0, nx * -0.42 + ny * 0.74 + nz * 0.52), ry = 2 * nz * ny, rx = 2 * nz * nx, sp = Math.max(0, rx * -0.42 + ry * 0.74 + (2 * nz * nz - 1) * 0.52), fr = Math.pow(1 - nz, 3);
      var amb = 0.34 + 0.3 * (ny * 0.5 + 0.5);
      if (type === 'metal') {
        var e = ry * 0.9 + rx * 0.12, c = e > 0.04 ? mix(hz, z, borner(e * 1.3, 0, 1)) : mix([58, 34, 104], so2, borner(-e * 0.7, 0, 0.6));
        var b = Math.exp(-Math.pow((e - 0.02) / 0.05, 2)); c = mix(c, [42, 18, 72], b * 0.75);
        var f = 0.55 + 0.45 * dl + Math.pow(sp, 26) * 1.6; k = [c[0] * f, c[1] * f, c[2] * f];
      } else if (type === 'caoutchouc') {
        var v = (0.3 + dl * 0.75) * 46 + Math.pow(sp, 7) * 46 + fr * 42; k = [v * 0.98, v, v * 1.04];
      } else if (type === 'peinture') { // blanc à teinter
        var v2 = 255 * (amb + dl * 0.62), r2 = Math.pow(sp, 34) * 210 + (ry > 0.05 ? fr * 120 : 0); k = [v2 + r2, v2 + r2, v2 + r2];
      } else if (type === 'bd') { // aplats façon bande dessinée : ombre, ton, lumière, éclat
        var L = nx * -0.4 + ny * 0.72 + nz * 0.56, pal = function (a, b) { return borner((L - a) / (b - a), 0, 1); }, v4 = 0.62 + 0.24 * pal(-0.02, 0.09) + 0.18 * pal(0.52, 0.63) + 0.3 * borner((sp - 0.95) / 0.02, 0, 1) + 0.16 * borner((fr - 0.2) / 0.14, 0, 1) * pal(-0.5, 0.3);
        k = [255 * v4, 255 * v4 * (0.96 + 0.04 * pal(0, 0.07)), 255 * v4 * (1.04 - 0.04 * pal(0, 0.07))];
      } else { // mat (tissu, cuir), à teinter
        var v3 = 255 * (amb * 0.95 + dl * 0.55) + Math.pow(sp, 6) * 26; k = [v3, v3, v3];
      }
      var sc = th.lumiereObjets || 1, ts = th.teinteObjets || [1, 1, 1];
      o[0] = k[0] * sc * ts[0]; o[1] = k[1] * sc * ts[1]; o[2] = k[2] * sc * ts[2];
    }), false, false, { net: true });
  }

  return { toile: toile, Bruit: Bruit, mix: mix, hex: hex, rgb: rgb, pixels: pixels, texture: texture, route: route, sol: sol, basCote: basCote, roche: roche, arbres: arbres, ciel: ciel, facades: facades, planche: planche, eclat: eclat, ENCRE: ENCRE, TITRE: TITRE, PUBS: PUBS, arrondi: MOTO_arrondi, uvPlanche: uvPlanche, halo: halo, mer: mer, lave: lave, matcap: matcap };
})();
