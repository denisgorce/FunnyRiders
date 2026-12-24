// Musique (3 morceaux au choix) et sons synthétisés : moteurs, effets rigolos, cris des pilotes
var MORCEAUX = [
  { id: 'gaz', titre: 'Gaz, Gomme et Victoire', genre: 'Pop-punk' },
  { id: 'hairpin', titre: 'Hairpin Turn Mayhem', genre: 'Jazz cartoon' },
  { id: 'winner', titre: "Winner's Lap", genre: 'Synthwave arcade' }
];
var SON = (function () {
  var ctx = null, maitre = null, bruit = null, moteurs = [], volume = 0.8;
  var fxG = null, cible = null, echo = null, creux = null, tCreux = 0, derniers = {}, plus = null;
  var lecteur = null, gainM = null, analyse = null, spectre = null, volM = 0.7, joue = '', demande = '', blob = '', cache = {}, moy = 60, pouls = 0, tPouls = 0, enCourse = false, tirage = null;
  function init() {
    if (ctx) return;
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { ctx = new C(); } catch (e) { return; }
    var comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    maitre = ctx.createGain(); maitre.gain.value = volume; maitre.connect(comp);
    gainM = ctx.createGain(); gainM.gain.value = 0; analyse = ctx.createAnalyser(); analyse.fftSize = 256; analyse.smoothingTimeConstant = 0.3; spectre = new Uint8Array(analyse.frequencyBinCount); creux = ctx.createGain(); gainM.connect(creux); creux.connect(comp);
    fxG = ctx.createGain(); fxG.gain.value = 2.8; fxG.connect(maitre); // les effets passent au-dessus de la musique
    echo = ctx.createDelay(0.5); echo.delayTime.value = 0.13; var eg = ctx.createGain(), ef = ctx.createBiquadFilter(), er = ctx.createGain(); eg.gain.value = 0.3; er.gain.value = 0.34; ef.type = 'lowpass'; ef.frequency.value = 2600; echo.connect(ef); ef.connect(er); er.connect(echo); ef.connect(eg); eg.connect(fxG);
    bruit = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); var d = bruit.getChannelData(0), i; for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    lecteur = new Audio(); lecteur.preload = 'auto'; try { var s = ctx.createMediaElementSource(lecteur); s.connect(analyse); s.connect(gainM); } catch (e) {}
    lecteur.onended = function () { if (tirage) { tirage = null; musique('alea', true); } };
    if (demande) { var q = demande; demande = ''; musique(q); }
  }

  // ---------- Musique ----------
  function musique(id, force) {
    if (!ctx) { demande = id; return; }
    if (id === demande && !force) return; demande = id; tirage = null;
    if (id === 'alea') { var L = MORCEAUX.filter(function (m) { return m.id !== joue; }); id = L[Math.floor(Math.random() * L.length)].id; tirage = id; }
    if (id === 'aucune' || !id) { joue = ''; gainM.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(function () { if (!joue) lecteur.pause(); }, 700); return; }
    if (id === joue && !lecteur.paused) { niveau(); return; }
    joue = id; gainM.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    (cache[id] ? Promise.resolve(cache[id]) : fetch('/lib/musique/' + id + '.m4a').then(function (r) { return r.blob(); })).then(function (b) {
      if (joue !== id) return; cache = {}; cache[id] = b;
      if (blob) URL.revokeObjectURL(blob); blob = URL.createObjectURL(b); lecteur.src = blob; lecteur.loop = !tirage; var p = lecteur.play(); if (p && p.catch) p.catch(function () {}); niveau();
    }).catch(function () {});
  }
  function niveau() { if (gainM) gainM.gain.setTargetAtTime(joue ? volM * (enCourse ? 0.46 : 0.4) : 0, ctx.currentTime, 0.25); }
  function lirePouls() { // énergie des basses, 0 à 1, pour faire danser le décor
    var t = performance.now(); if (t - tPouls < 12) return pouls; var dt = Math.min(0.1, (t - tPouls) / 1000); tPouls = t;
    if (ctx && joue && lecteur && !lecteur.paused) { analyse.getByteFrequencyData(spectre); var e = (spectre[0] + spectre[1] + spectre[2]) / 3; moy += (e - moy) * Math.min(1, dt * 1.5); var v = borner((e - moy * 0.98) / 34, 0, 1); pouls = Math.max(pouls * Math.pow(0.02, dt), v); }
    else pouls = Math.pow(Math.max(0, Math.sin(t / 1000 * 6.2832 * 1.05)), 3) * 0.7;
    return pouls;
  }

  // ---------- Moteurs ----------
  function source() { var s = ctx.createBufferSource(); s.buffer = bruit; s.loop = true; return s; }
  function panner(p) { if (ctx.createStereoPanner) { var n = ctx.createStereoPanner(); n.pan.value = p; return n; } return ctx.createGain(); }
  function Moteur(pan, part) {
    var o1 = this.o1 = ctx.createOscillator(), o2 = this.o2 = ctx.createOscillator(), o3 = this.o3 = ctx.createOscillator(), g2 = ctx.createGain(), g3 = ctx.createGain(), w = ctx.createWaveShaper(), k = new Float32Array(257), i;
    for (i = 0; i < 257; i++) { var x = i / 128 - 1; k[i] = Math.tanh(x * 2.6 + 0.25) - 0.22; } w.curve = k;
    o1.type = 'sawtooth'; o2.type = 'square'; o3.type = 'sawtooth'; g2.gain.value = 0.5; g3.gain.value = 0.35;
    this.f = ctx.createBiquadFilter(); this.f.type = 'lowpass'; this.f.Q.value = 2.2; this.g = ctx.createGain(); this.g.gain.value = 0;
    var p = panner(pan); o1.connect(w); o2.connect(g2); g2.connect(w); o3.connect(g3); g3.connect(w); w.connect(this.f); this.f.connect(this.g); this.g.connect(p); p.connect(maitre);
    this.v = source(); this.vf = ctx.createBiquadFilter(); this.vf.type = 'bandpass'; this.vf.Q.value = 0.6; this.vg = ctx.createGain(); this.vg.gain.value = 0; this.v.connect(this.vf); this.vf.connect(this.vg); this.vg.connect(p);
    o1.start(); o2.start(); o3.start(); this.v.start(); this.part = part;
  }
  Moteur.prototype.regler = function (regime, gaz, vit, turbo) {
    var t = ctx.currentTime, f = 48 + regime * 150 + (turbo ? 26 : 0), c = 0.05;
    this.o1.frequency.setTargetAtTime(f, t, c); this.o2.frequency.setTargetAtTime(f / 2, t, c); this.o3.frequency.setTargetAtTime(f * 1.503, t, c);
    this.f.frequency.setTargetAtTime(260 + regime * 900 + gaz * 1500 + (turbo ? 1200 : 0), t, 0.06);
    this.g.gain.setTargetAtTime((0.04 + gaz * 0.065 + regime * 0.025) * this.part, t, 0.06);
    this.vf.frequency.setTargetAtTime(300 + vit * 14, t, 0.1); this.vg.gain.setTargetAtTime(Math.pow(vit / 62, 2) * 0.1 * this.part, t, 0.1);
  };
  Moteur.prototype.stop = function () { var s = this; this.g.gain.setTargetAtTime(0, ctx.currentTime, 0.08); this.vg.gain.setTargetAtTime(0, ctx.currentTime, 0.08); setTimeout(function () { [s.o1, s.o2, s.o3, s.v].forEach(function (o) { try { o.stop(); } catch (e) {} }); }, 500); };

  // ---------- Effets ----------
  function note(f, t, d, type, g, f2) {
    var o = ctx.createOscillator(), a = ctx.createGain(), T = ctx.currentTime + t; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, T); if (f2) o.frequency.exponentialRampToValueAtTime(f2, T + d);
    a.gain.setValueAtTime(0.0001, T); a.gain.linearRampToValueAtTime(g, T + 0.012); a.gain.exponentialRampToValueAtTime(0.0001, T + d); o.connect(a); a.connect(cible || fxG); o.start(T); o.stop(T + d + 0.05);
  }
  function souffle(t, d, f1, f2, g, q) {
    var s = source(), b = ctx.createBiquadFilter(), a = ctx.createGain(), T = ctx.currentTime + t; b.type = 'bandpass'; b.Q.value = q || 0.8; b.frequency.setValueAtTime(f1, T); b.frequency.exponentialRampToValueAtTime(f2, T + d);
    a.gain.setValueAtTime(g, T); a.gain.exponentialRampToValueAtTime(0.0001, T + d); s.connect(b); b.connect(a); a.connect(cible || fxG); s.start(T, Math.random()); s.stop(T + d + 0.05);
  }
  // Voix : oscillateur filtré, courbe de hauteur, tremblement
  function voix(pts, d, type, g, trem, prof, filtre, q) {
    var o = ctx.createOscillator(), a = ctx.createGain(), b = ctx.createBiquadFilter(), T = ctx.currentTime, i; o.type = type; b.type = filtre ? 'bandpass' : 'lowpass'; b.Q.value = q || 1; b.frequency.setValueAtTime(filtre ? filtre[0] : 6000, T); if (filtre) for (i = 1; i < filtre.length; i++) b.frequency.linearRampToValueAtTime(filtre[i], T + d * i / (filtre.length - 1));
    o.frequency.setValueAtTime(pts[0], T); for (i = 1; i < pts.length; i++) o.frequency.linearRampToValueAtTime(pts[i], T + d * i / (pts.length - 1));
    a.gain.setValueAtTime(0.0001, T); a.gain.linearRampToValueAtTime(g, T + d * 0.12); a.gain.setValueAtTime(g, T + d * 0.7); a.gain.exponentialRampToValueAtTime(0.0001, T + d);
    if (trem) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = trem; lg.gain.value = prof; l.connect(lg); lg.connect(o.frequency); l.start(T); l.stop(T + d); }
    o.connect(b); b.connect(a); a.connect(cible || fxG); o.start(T); o.stop(T + d + 0.05);
  }
  // Glissement de hauteur : pts en Hz, o = { f: filtre, q, trem, prof }
  function ligne(t, d, pts, type, g, o) {
    o = o || {}; var s = ctx.createOscillator(), a = ctx.createGain(), T = ctx.currentTime + t, i, n = s; s.type = type; s.frequency.setValueAtTime(pts[0], T); for (i = 1; i < pts.length; i++) s.frequency.exponentialRampToValueAtTime(pts[i], T + d * i / (pts.length - 1));
    a.gain.setValueAtTime(0.0001, T); a.gain.linearRampToValueAtTime(g, T + Math.min(0.03, d * 0.15)); a.gain.setValueAtTime(g, T + d * (o.tenue || 0.65)); a.gain.exponentialRampToValueAtTime(0.0001, T + d);
    if (o.trem) { var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.trem; lg.gain.value = o.prof; l.connect(lg); lg.connect(s.frequency); l.start(T); l.stop(T + d); }
    if (o.f) { var b = ctx.createBiquadFilter(); b.type = o.bande ? 'bandpass' : 'lowpass'; b.Q.value = o.q || 1.5; b.frequency.setValueAtTime(o.f[0], T); for (i = 1; i < o.f.length; i++) b.frequency.exponentialRampToValueAtTime(o.f[i], T + d * i / (o.f.length - 1)); s.connect(b); n = b; }
    n.connect(a); a.connect(cible || fxG); s.start(T); s.stop(T + d + 0.05);
  }
  function cloche(f, t, d, g, r) { // métal ou cristal selon le rapport r
    var p = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), a = ctx.createGain(), T = ctx.currentTime + t; p.frequency.value = f; m.frequency.value = f * (r || 3.01); mg.gain.setValueAtTime(f * 1.6, T); mg.gain.exponentialRampToValueAtTime(f * 0.02, T + d * 0.7);
    a.gain.setValueAtTime(0.0001, T); a.gain.linearRampToValueAtTime(g, T + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, T + d); m.connect(mg); mg.connect(p.frequency); p.connect(a); a.connect(cible || fxG); if (cible && cible.echo) a.connect(echo); p.start(T); m.start(T); p.stop(T + d + 0.05); m.stop(T + d + 0.05);
  }
  function grave(t, f1, f2, d, g) { note(f1, t, d, 'sine', g, f2); note(f1 * 2.02, t, d * 0.45, 'triangle', g * 0.4, f2 * 1.6); } // audible aussi sur de petits haut-parleurs
  function goutte(t, f, g) { note(f, t, 0.09, 'sine', g, f * 2.6); }
  function flac(t, g) { souffle(t, 0.05, 3200, 1200, g, 0.7); souffle(t + 0.02, 0.26, 1500, 180, g * 1.1, 1.1); grave(t, 190, 60, 0.22, g * 0.7); for (var i = 0; i < 4; i++) goutte(t + 0.06 + Math.random() * 0.3, 190 + Math.random() * 420, g * 0.32); }
  function eclats(t, n, g) { for (var i = 0; i < n; i++) cloche(1700 + Math.random() * 2900, t + Math.random() * 0.22, 0.16 + Math.random() * 0.25, g, 2.41); }
  function montee(notes, pas, g) { notes.forEach(function (f, i) { cloche(f, i * pas, i === notes.length - 1 ? 0.6 : 0.2, g, 2); note(f, i * pas, 0.11, 'square', g * 0.3); }); }
  var ATTRAPE = [1047, 1319, 1568, 2093];
  // Bonus : [durée du creux de la musique, réglage en dB, son]. prise = attrapé, nom seul = utilisé, Subi = reçu
  var FX = {
    'prise:turbo': [0.8, 0, function () { montee(ATTRAPE, 0.05, 0.2); ligne(0.2, 0.55, [90, 260, 150, 420], 'sawtooth', 0.2, { f: [500, 2400, 900, 3000] }); }],
    'prise:bouclier': [1, 2.5, function () { montee(ATTRAPE, 0.05, 0.18); [523, 784, 1047, 1568].forEach(function (f) { cloche(f, 0.24, 1, 0.1, 1.5); }); souffle(0.2, 0.6, 1500, 6500, 0.1, 2); }],
    'prise:huile': [0.8, 2.5, function () { montee(ATTRAPE, 0.05, 0.2); [0.24, 0.33, 0.45, 0.52, 0.64].forEach(function (t, i) { goutte(t, [240, 330, 210, 420, 300][i], 0.26); }); }],
    'prise:frein': [0.8, -1.5, function () { montee(ATTRAPE, 0.05, 0.2); ligne(0.24, 0.5, [980, 760, 250], 'triangle', 0.26, { trem: 7, prof: 16 }); }],
    'prise:boue': [0.8, 3.5, function () { montee(ATTRAPE, 0.05, 0.2); flac(0.26, 0.3); }],
    'prise:echange': [1.7, 0, function () { for (var i = 0; i < 15; i++) cloche([523, 587, 659, 784, 880][i % 5] * Math.pow(2, Math.floor(i / 5)), i * 0.05, 0.5, 0.12, 2); [523, 659, 784, 1047].forEach(function (f) { note(f, 0.78, 0.75, 'square', 0.055); cloche(f * 2, 0.78, 1, 0.08, 2); }); souffle(0.76, 1, 6000, 3500, 0.16, 0.6); }],
    'turbo': [1.7, 0, function () { grave(0, 170, 38, 0.55, 0.62); souffle(0, 0.16, 2600, 700, 0.55, 0.6); souffle(0.05, 1.7, 420, 4200, 0.4, 1.1); ligne(0.04, 1.5, [85, 210, 560], 'sawtooth', 0.17, { f: [500, 2600, 3600] }); ligne(0.04, 1.5, [128, 316, 842], 'square', 0.06, { f: [500, 2600, 3600] }); }],
    'huile': [0.7, 0, function () { flac(0, 0.34); ligne(0.04, 0.42, [760, 300, 170], 'sine', 0.24); [0.2, 0.31, 0.46, 0.6].forEach(function (t, i) { goutte(t, 330 - i * 48, 0.3); }); }],
    'frein': [0.8, 0, function () { ligne(0, 0.3, [2300, 900, 190], 'sawtooth', 0.17, { f: [5200, 900] }); ligne(0.17, 0.34, [2500, 900, 150], 'square', 0.11, { f: [5200, 800] }); grave(0, 150, 60, 0.2, 0.4); cloche(230, 0.44, 0.7, 0.24, 2.76); }],
    'boue': [0.9, -3, function () { grave(0, 160, 42, 0.32, 0.62); souffle(0, 0.12, 900, 240, 0.6, 0.6); ligne(0.12, 0.62, [1500, 1150, 420], 'sine', 0.24, { trem: 11, prof: 22 }); flac(0.72, 0.16); }],
    'echange': [1.4, -3, function () { ligne(0, 0.75, [210, 900, 2500], 'sine', 0.26, { trem: 15, prof: 60 }); souffle(0, 0.75, 400, 5200, 0.3, 1.6); grave(0.72, 180, 48, 0.4, 0.55); eclats(0.74, 9, 0.1); [784, 1175, 1568].forEach(function (f) { cloche(f, 0.76, 0.8, 0.1, 2); }); }],
    'bouclierUse': [0.9, -4, function () { ligne(0, 0.75, [150, 520, 230, 430, 260, 370], 'triangle', 0.4, { trem: 23, prof: 26 }); grave(0, 200, 70, 0.2, 0.45); eclats(0.05, 10, 0.12); souffle(0.02, 0.3, 5200, 2400, 0.2, 0.9); }],
    'glisse': [1.2, -2.5, function () { ligne(0, 0.95, [780, 990, 830, 640], 'sawtooth', 0.2, { trem: 41, prof: 90, f: [1700, 2300, 1300], bande: 1, q: 2.4 }); souffle(0, 0.95, 1900, 1300, 0.34, 4); ligne(0.1, 1.15, [420, 1250, 520, 1100, 360], 'sine', 0.22); }],
    'freinSubi': [1.9, -1.5, function () { ligne(0, 0.75, [520, 210, 42], 'sawtooth', 0.26, { f: [3200, 700, 170] }); ligne(0, 0.75, [780, 315, 63], 'square', 0.1, { f: [3200, 700, 170] }); [[0.72, 196, 0.24], [1, 185, 0.24], [1.28, 174, 0.75]].forEach(function (n) { ligne(n[0], n[2], [n[1], n[1] * (n[2] > 0.5 ? 0.86 : 0.98)], 'sawtooth', 0.3, { f: [320, 1500, 340], q: 3.2, trem: n[2] > 0.5 ? 6 : 0, prof: 5, tenue: 0.8 }); }); }],
    'boueSubie': [1, 0, function () { flac(0, 0.5); flac(0.13, 0.3); flac(0.27, 0.34); ligne(0.42, 0.5, [205, 240, 120], 'sawtooth', 0.26, { f: [520, 1150, 300], q: 3.4, trem: 17, prof: 12 }); }],
    'echangeSubi': [1.4, -3, function () { ligne(0, 0.7, [2500, 900, 150], 'sine', 0.26, { trem: 15, prof: 60 }); souffle(0, 0.7, 5000, 300, 0.32, 1.6); grave(0.68, 150, 40, 0.42, 0.6); note(392, 0.85, 0.2, 'triangle', 0.24); note(311, 1.06, 0.5, 'triangle', 0.24, 262); }],
    'choc': [0.35, 1, function () { grave(0, 210, 58, 0.2, 0.62); cloche(380 + Math.random() * 90, 0, 0.32, 0.2, 1.71); souffle(0, 0.09, 2800, 800, 0.5, 0.6); ligne(0.05, 0.34, [190, 470, 250, 360], 'triangle', 0.22); }],
    'sortie': [1.2, -1, function () { souffle(0, 0.32, 1900, 1200, 0.36, 5); grave(0.26, 150, 34, 0.55, 0.72); souffle(0.26, 0.5, 1500, 170, 0.7, 0.6); [0.27, 0.4, 0.58].forEach(function (t, i) { cloche([410, 620, 300][i], t, 0.4, 0.17, [1.71, 2.4, 1.43][i]); }); [0.95, 1.1, 1.32, 1.47].forEach(function (t) { ligne(t, 0.11, [2300, 3300, 2700], 'sine', 0.13); }); }],
    'retombe': [0.2, 7, function () { grave(0, 140, 48, 0.17, 0.5); souffle(0.01, 0.08, 1500, 900, 0.26, 3); }],
    'expire': [0.5, 0, function () { souffle(0, 0.5, 2200, 260, 0.34, 1.2); ligne(0, 0.55, [720, 520, 210], 'triangle', 0.24, { trem: 9, prof: 18 }); }]
  };
  function fx(n, pan) { // pan : côté de l'écran du joueur concerné
    var F = FX[n], T = ctx && ctx.currentTime; if (!ctx || !F || T - (derniers[n + pan] || -9) < 0.3) return; derniers[n + pan] = T;
    var b = panner(pan || 0), r = ctx.createGain(); r.gain.value = Math.pow(10, F[1] / 20); b.connect(r); r.connect(fxG); b.echo = /^prise|bouclierUse|echange/.test(n); cible = b; try { F[2](); } catch (e) {} cible = null; setTimeout(function () { r.disconnect(); }, 4000);
    if (T + F[0] > tCreux) { tCreux = T + F[0]; creux.gain.cancelScheduledValues(T); creux.gain.setTargetAtTime(0.38, T, 0.03); creux.gain.setTargetAtTime(1, tCreux, 0.18); } // la musique s'efface un instant
  }
  var CRIS = {
    lion: function () { voix([170, 210, 120, 70], 1.0, 'sawtooth', 0.3, 31, 34, [500, 900, 350], 1.2); souffle(0, 0.9, 700, 200, 0.24, 0.9); },
    loup: function () { voix([300, 560, 640, 620, 480], 1.5, 'triangle', 0.24, 6, 12); },
    aigle: function () { voix([1500, 2400, 1700, 1100], 0.55, 'sawtooth', 0.1, 42, 160, [2600, 2000], 1.6); setTimeout(function () { voix([1700, 2500, 1300], 0.45, 'sawtooth', 0.09, 42, 160, [2600, 1800], 1.6); }, 330); },
    bulle: function () { note(210, 0, 0.55, 'sine', 0.24, 760); souffle(0.55, 0.07, 1800, 700, 0.6); note(520, 0.56, 0.08, 'triangle', 0.24, 180); },
    gorille: function () { for (var i = 0; i < 7; i++) note(i % 2 ? 118 : 134, i * 0.105, 0.14, 'sine', 0.42, 62); voix([150, 190, 130], 0.8, 'sawtooth', 0.12, 9, 14, [420, 620, 380], 1.6); },
    croco: function () { for (var i = 0; i < 5; i++) { souffle(i * 0.12, 0.045, 2400, 900, 0.7, 1.2); note(320, i * 0.12, 0.05, 'square', 0.12, 140); } },
    ours: function () { voix([150, 190, 140, 200, 130], 0.9, 'sawtooth', 0.26, 5, 6, [260, 1000, 300, 1100, 280], 2.4); },
    renard: function () { for (var i = 0; i < 3; i++) note(820 + i * 90, i * 0.15, 0.11, 'triangle', 0.26, 1650); },
    belier: function () { voix([340, 360, 330, 300], 1.05, 'sawtooth', 0.24, 10.5, 38, [1000, 1300, 950], 2.2); }
  };
  var EFFETS = {
    bip: function () { note(440, 0, 0.18, 'square', 0.12); }, go: function () { note(880, 0, 0.55, 'square', 0.14); note(1318, 0, 0.55, 'triangle', 0.1); note(330, 0, 0.12, 'square', 0.16); note(330, 0.17, 0.3, 'square', 0.16); },
    menu: function () { note(520, 0, 0.07, 'triangle', 0.12, 700); }, ok: function () { note(660, 0, 0.09, 'triangle', 0.14); note(990, 0.07, 0.16, 'triangle', 0.14, 1200); },
    refus: function () { note(200, 0, 0.14, 'square', 0.12, 150); }, tour: function () { note(988, 0, 0.1, 'triangle', 0.2); note(1318, 0.1, 0.2, 'triangle', 0.2); },
    arrivee: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { note(f, i * 0.13, 0.28, 'square', 0.08); note(f / 2, i * 0.13, 0.28, 'triangle', 0.12); }); }
  };
  return {
    init: init,
    reprendre: function () { if (ctx && ctx.state === 'suspended') ctx.resume(); if (lecteur && joue && lecteur.paused && lecteur.src) { var p = lecteur.play(); if (p && p.catch) p.catch(function () {}); } },
    veille: function () { if (lecteur) lecteur.pause(); },
    volume: function (v) { volume = v; if (maitre) maitre.gain.setTargetAtTime(v, ctx.currentTime, 0.05); },
    musique: musique, volumeMusique: function (v) { volM = v; niveau(); }, course: function (b) { enCourse = b; niveau(); }, pouls: lirePouls,
    enCours: function () { return joue; }, etat: function () { return { joue: joue, pause: lecteur ? lecteur.paused : true, t: lecteur ? lecteur.currentTime : 0, ctx: ctx && ctx.state, gain: gainM && gainM.gain.value }; },
    fx: fx, noms: function () { return Object.keys(FX); },
    effet: function (n) { if (!ctx || !EFFETS[n]) return; if (!plus) { plus = ctx.createGain(); plus.gain.value = 1.8; plus.connect(fxG); } cible = plus; try { EFFETS[n](); } catch (e) {} cible = null; },
    cri: function (n) { if (ctx && CRIS[n]) try { CRIS[n](); } catch (e) {} },
    moteurs: function (pans) { moteurs.forEach(function (m) { m.stop(); }); moteurs = []; if (ctx) pans.forEach(function (p) { moteurs.push(new Moteur(p, 1 / Math.pow(pans.length, 0.55))); }); },
    regler: function (i, r, g, v, t) { if (ctx && moteurs[i]) moteurs[i].regler(r, g, v, t); }
  };
})();
