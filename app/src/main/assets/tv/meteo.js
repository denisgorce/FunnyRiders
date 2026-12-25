// Météo : teinte générale, phares la nuit, précipitations, flaques. Un seul réglage partagé par tous les matériaux du décor.
var VIF = '1.26'; // saturation des couleurs du jeu (1.0 : couleurs d'origine)
var AMB = { uA: { value: new THREE.Vector3(1, 1, 1) }, uP: { value: 0 } };
function ambiance(sh) { // ajoutée à chaque matériau : couleurs vives partout, brume et météo pour le décor
  if (!sh.vif) { sh.vif = 1; sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\nfloat gv = dot(gl_FragColor.rgb, vec3(0.3, 0.55, 0.15)); gl_FragColor.rgb = clamp(mix(vec3(gv), gl_FragColor.rgb, ' + VIF + ') * 1.03, 0.0, 1.0);'); }
  if (sh.fragmentShader.indexOf('#include <fog_fragment>') < 0) return; sh.uniforms.uA = AMB.uA; sh.uniforms.uP = AMB.uP;
  sh.vertexShader = 'varying vec2 vPh;\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\nvPh = mvPosition.xy;\n#endif');
  sh.fragmentShader = 'varying vec2 vPh; uniform vec3 uA; uniform float uP;\n' + sh.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\nfloat fc = 0.0; if (uP > 0.0) { vec2 q = vPh / max(vFogDepth, 0.5) - vec2(0.0, -0.05); fc = (1.0 - smoothstep(0.3, 1.0, length(q * vec2(1.0, 1.75)))) * (1.0 - smoothstep(20.0, 130.0, vFogDepth)) * uP; }\ngl_FragColor.rgb *= mix(uA, vec3(1.08, 1.02, 0.88), fc);\n#endif\n#include <fog_fragment>');
}
Object.getPrototypeOf(THREE.MeshBasicMaterial.prototype).onBeforeCompile = ambiance;

var CIELS = { // a : teinte du décor ; voile du ciel ; brume : [teinte, début, fin] ; phares
  beau: null,
  pluie: { a: [0.7, 0.75, 0.86], voile: ['#5a6684', '#8a97ad', 0.8], brume: ['#8c98ae', 50, 520] },
  neige: { a: [0.82, 0.86, 0.96], voile: ['#8fa6d4', '#dbe6fa', 0.8], brume: ['#dbe6fa', 14, 260] },
  cendres: { a: [0.74, 0.6, 0.66], voile: ['#3a1a3a', '#a8403a', 0.66], brume: ['#8f3f42', 40, 480] },
  etoiles: { a: [0.86, 0.82, 1], voile: ['#1a0a4a', '#5a2f9a', 0.35], brume: ['#7a3fb0', 90, 800] },
  brouillard: { a: [0.86, 0.88, 0.94], voile: ['#aebcd0', '#d3dbe6', 0.93], brume: ['#d3dbe6', 5, 118] },
  nuit: { a: [0.27, 0.31, 0.56], voile: ['#050a28', '#1c2a5e', 0.93], brume: ['#141f4a', 40, 420], phares: 1 }
};
var CHUTES = { pluie: { n: 900, l: 1.05, e: 0.017, v: [1.2, -30, 0], c: '#e4f2ff', op: 0.66 }, neige: { n: 620, l: 0.1, e: 0.055, v: [5.5, -5, 2.4], c: '#ffffff', op: 0.95 }, cendres: { n: 300, l: 0.14, e: 0.05, v: [1.6, -3, 0.8], c: '#ffb04a', op: 0.95 }, etoiles: { n: 90, l: 2.4, e: 0.035, v: [16, -13, 6], c: '#fff4a8', op: 0.95 } };
Monde.prototype.regler = function (meteo) { // appelé avant la construction du décor
  this.meteo = meteo; var M = CIELS[meteo]; if (!M) return; this.th = Object.assign({}, this.th, { brume: { teinte: M.brume[0], pres: Math.min(M.brume[1], this.th.brume.pres), loin: Math.min(M.brume[2], this.th.brume.loin) } });
  if (M.phares) this.th.phares = true;
};
Monde.prototype.voiler = function () { // assombrit ou noie le ciel déjà peint
  var M = CIELS[this.meteo]; if (!M) return; var c = this.texCiel.image, g = c.getContext('2d'), W = c.width, H = c.height, yH = H * 60 / 68, a = g.createLinearGradient(0, 0, 0, yH), r = hasard(77), i; a.addColorStop(0, M.voile[0]); a.addColorStop(1, M.voile[1]); g.globalAlpha = M.voile[2]; g.fillStyle = a; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  if (this.meteo === 'nuit') { for (i = 0; i < 520; i++) { var y = r() * yH * 0.92; g.globalAlpha = (1 - y / yH) * (0.4 + r() * 0.6); g.fillStyle = ['#ffffff', '#ffe9a8', '#a8d8ff'][i % 3]; g.beginPath(); g.arc(r() * W, y, 0.8 + r() * 1.6, 0, 7); g.fill(); } g.globalAlpha = 1; // lune rieuse
    var X = W * 0.3, Y = H * 0.52; [-W, 0, W].forEach(function (o) { g.fillStyle = 'rgba(255,240,180,.16)'; g.beginPath(); g.arc(X + o, Y, 92, 0, 7); g.fill(); g.fillStyle = TEX.ENCRE; g.beginPath(); g.arc(X + o, Y, 57, 0, 7); g.fill(); g.fillStyle = '#fff2b8'; g.beginPath(); g.arc(X + o, Y, 52, 0, 7); g.fill(); g.fillStyle = 'rgba(200,170,90,.35)'; [[-22, -18, 9], [18, 22, 12], [26, -20, 6]].forEach(function (q) { g.beginPath(); g.arc(X + o + q[0], Y + q[1], q[2], 0, 7); g.fill(); }); g.strokeStyle = TEX.ENCRE; g.lineWidth = 5; g.beginPath(); g.arc(X + o - 17, Y - 2, 8, 0.2, 2.9); g.stroke(); g.beginPath(); g.arc(X + o + 17, Y - 2, 8, 0.2, 2.9); g.stroke(); g.beginPath(); g.arc(X + o, Y + 12, 14, 0.4, 2.7); g.stroke(); }); }
  g.fillStyle = M.brume[0]; g.fillRect(0, yH + 3, W, H); a = g.createLinearGradient(0, yH - 40, 0, yH + 4); a.addColorStop(0, TEX.rgb(TEX.hex(M.brume[0]), 0)); a.addColorStop(1, M.brume[0]); g.fillStyle = a; g.fillRect(0, yH - 40, W, 44); this.texCiel.needsUpdate = true;
};
Monde.prototype.allumer = function () { var M = CIELS[this.meteo]; AMB.uA.value.set.apply(AMB.uA.value, M ? M.a : [1, 1, 1]); AMB.uP.value = M && M.phares ? 1 : 0; };
// Précipitations : traits dans une boîte qui suit chaque caméra, tout est calculé par la carte graphique
Monde.prototype.averse = function () {
  var K = CHUTES[this.meteo]; if (!K) return; var P = [], Q = [], I = [], C = [], i, j, r = hasard(9), v = new THREE.Vector3().fromArray(K.v), l = v.length(), co = TEX.hex(K.c).map(function (x) { return x / 255; });
  for (i = 0; i < K.n; i++) { var b = [r(), r(), r()], t = 0.7 + r() * 0.6, z = P.length / 3; for (j = 0; j < 4; j++) { P.push(b[0], b[1], b[2]); Q.push(j % 2 ? 1 : -1, j > 1 ? 1 : 0, t); C.push(co[0], co[1], co[2]); } I.push(z, z + 1, z + 3, z, z + 3, z + 2); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('coin', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  var m = this.garder(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: K.op, depthWrite: false, fog: false, side: THREE.DoubleSide })), U = { uT: ANIM.uT, uV: { value: v.clone() }, uL: { value: K.l }, uE: { value: K.e } };
  m.onBeforeCompile = function (s) { for (var k in U) s.uniforms[k] = U[k]; s.vertexShader = 'attribute vec3 coin; uniform float uT; uniform vec3 uV; uniform float uL; uniform float uE;\n' + s.vertexShader.replace('#include <project_vertex>', 'vec3 bo = vec3(34.0, 20.0, 34.0); vec3 vi = uV * coin.z; vec3 pp = mod(position * bo + vi * uT - cameraPosition, bo) - bo * 0.5 + cameraPosition; vec3 di = normalize(vi); vec4 mvPosition = viewMatrix * vec4(pp + di * coin.y * uL, 1.0); vec3 dv = (viewMatrix * vec4(di, 0.0)).xyz; vec2 no = normalize(vec2(-dv.y, dv.x) + vec2(0.0001)); mvPosition.xy += no * coin.x * smoothstep(1.2, 5.0, -mvPosition.z) * uE; gl_Position = projectionMatrix * mvPosition;'); };
  m.customProgramCacheKey = function () { return 'averse'; }; var M = new THREE.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 9; this.scene.add(M); this.pluie = M;
};
// Flaques posées par la course : une texture, un seul maillage
Monde.prototype.poserMares = function (L) {
  if (!L.length) return null; var P = this.piste, c = TEX.toile(128, 128), g = c.getContext('2d'), r = hasard(21), i, T = { pluie: ['#3f5f8f', '#8fc4e8', '#e8f6ff'], neige: ['#6fa8d8', '#c8ecff', '#ffffff'], cendres: ['#c8321f', '#ff8a24', '#ffe45a'], etoiles: ['#6a3fd0', '#ff8fe8', '#fff4a8'] }[this.meteo] || ['#3f5f8f', '#8fc4e8', '#e8f6ff'], p = [], u = [], ix = [];
  [[0, 1], [1, 0.84], [2, 0.34]].forEach(function (q) { r = hasard(21); g.fillStyle = q[0] ? T[q[0]] : T[0]; g.beginPath(); for (i = 0; i <= 26; i++) { var a = i / 26 * 6.2832, d = (46 + Math.sin(a * 3 + 1) * 8 + Math.sin(a * 5) * 5) * q[1]; g.lineTo(64 - (q[0] === 2 ? 14 : 0) + Math.cos(a) * d, 64 - (q[0] === 2 ? 16 : 0) + Math.sin(a) * d * (q[0] === 2 ? 0.5 : 1)); } g.fill(); });
  L.forEach(function (m) { [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { var w = P.point(m.s + a * m.r * 1.35, m.d + b * m.r, 0.055); p.push(w.x, w.y, w.z); u.push((a + 1) / 2, (b + 1) / 2); }); }); var n = p.length / 3 - 4; ix.push(n, n + 1, n + 3, n, n + 3, n + 2); });
  var ge = this.garder(new THREE.BufferGeometry()); ge.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); ge.setIndex(ix); var M = new THREE.Mesh(ge, this.garder(new THREE.MeshBasicMaterial({ map: this.garder(TEX.texture(c)), transparent: true, opacity: 0.86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide }))); M.frustumCulled = false; M.renderOrder = 4; this.scene.add(M); return M;
};
