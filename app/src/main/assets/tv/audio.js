// Musique (11 morceaux au choix) et sons synthétisés : moteurs, effets rigolos, cris des pilotes
var MORCEAUX = [
  { id: 'gaz', titre: 'Gaz, Gomme et Victoire', genre: 'Pop-punk' },
  { id: 'hairpin', titre: 'Hairpin Turn Mayhem', genre: 'Jazz cartoon' },
  { id: 'winner', titre: "Winner's Lap", genre: 'Synthwave arcade' },
  { id: 'bone', titre: 'Throttle and Bone', genre: 'Ambiance ferraille et ténèbres' },
  { id: 'sable', titre: 'Sable et Vitesse', genre: 'Ambiance plage, aloha !' },
  { id: 'guirlandes', titre: 'Plein gaz sous les guirlandes', genre: 'Ambiance Noël' },
  { id: 'acier', titre: 'Рёв стальных сердец', genre: "Cœurs d'acier, en russe" },
  { id: 'banane', titre: 'Banana Peel Drift', genre: 'Glissade fluo' },
  { id: 'fuego', titre: 'Fuego en el Asfalto', genre: 'Latino brûlant' },
  { id: 'brise', titre: 'Throttle in the Warm Air', genre: 'Balade au soleil' },
  { id: 'hijinks', titre: 'Grand Prix Hijinks', genre: 'Gramophone électrique' }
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
    lecteur.onended = function () { if (tirage) { tirage = null; musique(demande, true); } };
    if (demande) { var q = demande; demande = ''; musique(q); }
  }

  // ---------- Musique ----------
  function musique(id, force) {
    if (!ctx) { demande = id; return; }
    if (id === demande && !force) return; demande = id; tirage = null;
    if (id === 'alea') { var L = MORCEAUX.filter(function (m) { return m.id !== joue; }); id = L[Math.floor(Math.random() * L.length)].id; tirage = id; }
    if (id === 'radio') { id = RADIO.titre(); tirage = id; }
    if (id === 'aucune' || !id) { joue = ''; prevenir(); gainM.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(function () { if (!joue) lecteur.pause(); }, 700); return; }
    if (id === joue && !lecteur.paused) { niveau(); return; }
    joue = id; prevenir(); gainM.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    (cache[id] ? Promise.resolve(cache[id]) : fetch('/lib/musique/' + id + '.m4a').then(function (r) { return r.blob(); })).then(function (b) {
      if (joue !== id) return; cache = {}; cache[id] = b;
      if (blob) URL.revokeObjectURL(blob); blob = URL.createObjectURL(b); lecteur.src = blob; lecteur.loop = !tirage; var p = lecteur.play(); if (p && p.catch) p.catch(function () {}); niveau();
    }).catch(function () {});
  }
  function prevenir() { setTimeout(function () { if (SON.surMorceau) SON.surMorceau(joue); }, 0); }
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
    'prise:gomme': [0.8, -2.5, function () { montee(ATTRAPE, 0.05, 0.2); ligne(0.24, 0.42, [230, 300, 640], 'sine', 0.3, { trem: 9, prof: 14 }); souffle(0.66, 0.06, 1800, 700, 0.5); note(560, 0.66, 0.08, 'triangle', 0.24, 190); }],
    'prise:fumee': [0.8, 4, function () { montee(ATTRAPE, 0.05, 0.2); souffle(0.22, 0.7, 500, 2200, 0.3, 0.8); souffle(0.5, 0.5, 2400, 600, 0.2, 0.8); }],
    'gomme': [0.9, 0, function () { ligne(0, 0.5, [150, 210, 170, 420], 'sawtooth', 0.2, { f: [500, 1500, 700, 2200], q: 3 }); grave(0.42, 190, 60, 0.2, 0.45); [0.46, 0.56, 0.68].forEach(function (t, i) { ligne(t, 0.16, [300 + i * 90, 620 + i * 120], 'sine', 0.24); }); }],
    'gommeSubi': [1.6, 0, function () { flac(0, 0.4); ligne(0.12, 0.85, [440, 260, 330, 120], 'sawtooth', 0.22, { f: [1500, 600, 1100, 260], q: 3.6, trem: 7, prof: 12 }); ligne(0.95, 0.42, [180, 240, 520], 'sine', 0.26); souffle(1.36, 0.07, 2000, 700, 0.6); note(480, 1.36, 0.09, 'triangle', 0.26, 160); }],
    'fumee': [1, 6, function () { grave(0, 130, 46, 0.3, 0.55); souffle(0, 1, 2600, 420, 0.5, 0.5); souffle(0.1, 0.9, 900, 300, 0.36, 0.7); }],
    'fumeeSubie': [1.4, 0, function () { souffle(0, 1.2, 350, 1600, 0.5, 0.6); grave(0, 120, 50, 0.3, 0.45); [0.5, 0.72, 1.02].forEach(function (t, i) { souffle(t, 0.09, 700, 320, 0.7, 2); ligne(t, 0.13, [260 - i * 20, 150], 'sawtooth', 0.22, { f: [900, 400], q: 2 }); }); }],
    'obstacle': [0.6, 0, function () { grave(0, 190, 44, 0.3, 0.66); souffle(0, 0.16, 2400, 500, 0.6, 0.6); cloche(300, 0, 0.35, 0.18, 1.43); ligne(0.06, 0.5, [260, 820, 380, 700], 'triangle', 0.24); ligne(0.3, 0.5, [900, 1700, 400], 'sine', 0.16); }],
    'saut': [0.4, 0, function () { ligne(0, 0.5, [170, 420, 760], 'triangle', 0.3); souffle(0, 0.6, 500, 2600, 0.3, 0.9); }],
    'acrobatie': [1, 0, function () { [0, 0.22, 0.44, 0.66].forEach(function (t, i) { souffle(t, 0.2, 700 + i * 250, 2600 + i * 300, 0.42, 1.6); }); ligne(0, 0.95, [330, 700, 520, 1100], 'sine', 0.2, { trem: 12, prof: 30 }); }],
    'figure': [1.5, 4, function () { grave(0, 160, 50, 0.22, 0.5); [784, 988, 1175, 1568].forEach(function (f, i) { note(f, 0.04 + i * 0.07, i === 3 ? 0.6 : 0.14, 'square', 0.07); cloche(f, 0.04 + i * 0.07, 0.5, 0.13, 2); }); foule(0.1, 1.5, 0.34); }],
    'prise:missile': [0.8, 0, function () { montee(ATTRAPE, 0.05, 0.2); [0.24, 0.36, 0.48].forEach(function (t) { ligne(t, 0.08, [1500, 1500], 'square', 0.12); }); ligne(0.58, 0.3, [240, 900], 'sawtooth', 0.18, { f: [700, 3200] }); }],
    'prise:delta': [0.9, -2, function () { montee(ATTRAPE, 0.05, 0.2); [784, 988, 1319].forEach(function (f, i) { ligne(0.24 + i * 0.09, 0.5, [f, f * 1.01], 'sine', 0.14, { trem: 6, prof: 9 }); }); souffle(0.22, 0.8, 500, 3200, 0.24, 1); }],
    'missile': [1.1, 0, function () { souffle(0, 0.12, 2600, 900, 0.6, 0.6); grave(0, 170, 60, 0.3, 0.55); souffle(0.04, 1.1, 900, 4600, 0.5, 1.2); ligne(0.04, 1, [260, 760, 1900], 'sawtooth', 0.16, { f: [900, 3600, 5200] }); }],
    'missileAlerte': [1.6, 0, function () { [0, 0.24, 0.46, 0.66, 0.84, 1, 1.14, 1.26, 1.36].forEach(function (t, i) { ligne(t, 0.09, [1180 + i * 40, 1180 + i * 40], 'square', 0.17); }); }],
    'missileTouche': [1.4, 0, function () { grave(0, 210, 32, 0.7, 0.8); souffle(0, 0.7, 2200, 160, 0.9, 0.5); souffle(0, 0.09, 5200, 1800, 0.6, 0.6); ligne(0.12, 0.9, [420, 1300, 620, 1100, 240], 'triangle', 0.24, { trem: 11, prof: 40 }); eclats(0.2, 7, 0.09); }],
    'missileBoum': [0.7, 1, function () { grave(0, 190, 38, 0.5, 0.7); souffle(0, 0.5, 1900, 200, 0.7, 0.5); }],
    'missileOk': [1.2, 0, function () { grave(0, 160, 40, 0.4, 0.5); souffle(0, 0.35, 1500, 220, 0.5, 0.5); [659, 784, 1047, 1319].forEach(function (f, i) { note(f, 0.18 + i * 0.08, i === 3 ? 0.45 : 0.12, 'square', 0.08); cloche(f, 0.18 + i * 0.08, 0.4, 0.12, 2); }); foule(0.3, 0.9, 0.24); }],
    'missileRate': [0.9, 0, function () { souffle(0, 0.5, 4200, 700, 0.55, 1.6); ligne(0, 0.5, [1500, 420], 'sawtooth', 0.12, { f: [4000, 900] }); [523, 659, 784].forEach(function (f, i) { cloche(f, 0.45 + i * 0.07, 0.4, 0.13, 2); }); }],
    'delta': [1.4, -2.5, function () { souffle(0, 0.09, 1400, 500, 0.6); note(210, 0, 0.12, 'triangle', 0.3, 110); souffle(0.06, 1.3, 320, 2200, 0.42, 0.9); [392, 523, 659, 784, 1047].forEach(function (f, i) { ligne(0.1 + i * 0.09, 0.55, [f, f * 1.006], 'sine', 0.13, { trem: 6, prof: 7 }); }); }],
    'deltaFin': [0.4, 0, function () { souffle(0, 0.5, 2000, 420, 0.32, 1); ligne(0, 0.4, [880, 520], 'sine', 0.18); }],
    'bete:ferme': [0.6, 0, function () { [0, 0.12, 0.24].forEach(function (t) { ligne(t, 0.07, [620, 760], 'sawtooth', 0.26, { f: [1500, 2100], bande: 1, q: 3 }); }); ligne(0.38, 0.34, [640, 1180, 760], 'sawtooth', 0.3, { f: [1500, 2600, 1700], bande: 1, q: 3 }); ligne(0.62, 0.8, [150, 205, 190, 140], 'sawtooth', 0.26, { f: [320, 760, 700, 300], q: 3 }); }],
    'bete:jungle': [0.6, 0, function () { [0, 0.3, 0.6].forEach(function (t) { ligne(t, 0.2, [120, 250, 170], 'sawtooth', 0.34, { f: [420, 1500, 600], q: 4, trem: 38, prof: 40 }); }); }],
    'bete:falaises': [0.6, 7, function () { for (var i = 0; i < 9; i++) { souffle(i * 0.07, 0.03, 3000, 1700, 0.7, 3); note(900 + i % 3 * 160, i * 0.07, 0.03, 'square', 0.14, 500); } }],
    'bete:volcan': [0.6, 0, function () { ligne(0, 0.55, [420, 760, 520, 300], 'sawtooth', 0.28, { f: [900, 2300, 900], q: 2, trem: 26, prof: 60 }); souffle(0.3, 0.45, 600, 2400, 0.4, 0.8); }],
    'bete:espace': [0.6, 0, function () { [0, 0.11, 0.22, 0.33, 0.44, 0.55].forEach(function (t, i) { ligne(t, 0.1, [[900, 1500], [1700, 1100], [700, 1900]][i % 3], 'sine', 0.26); }); }],
    'bete:foret': [0.6, 0, function () { [0, 0.16, 0.3].forEach(function (t, i) { ligne(t, 0.11, [1500 + i * 200, 2500, 1700], 'sine', 0.26); }); }],
    'bete:corniche': [0.6, 8, function () { [0, 0.2, 0.4].forEach(function (t) { ligne(t, 0.15, [310, 390, 260], 'sawtooth', 0.34, { f: [900, 1500, 800], bande: 1, q: 3.5 }); }); }],
    'pouvoirPret': [0.5, 2, function () { [784, 988, 1175, 1568, 1976].forEach(function (f, i) { cloche(f, i * 0.045, 0.5, 0.13, 2); }); souffle(0, 0.5, 2500, 7000, 0.12, 1.5); }],
    'pouvoir': [1.3, 0, function () { grave(0, 180, 44, 0.45, 0.6); souffle(0, 0.7, 500, 5200, 0.42, 1); [392, 523, 659, 784].forEach(function (f, i) { ligne(i * 0.06, 0.7, [f, f * 1.5], 'sawtooth', 0.08, { f: [900, 4200] }); }); }],
    'pouvoirFin': [0.3, 0, function () { ligne(0, 0.4, [900, 260], 'triangle', 0.24); }],
    'peur': [1, 0, function () { ligne(0, 0.9, [900, 1300, 850, 1200, 700], 'sine', 0.26, { trem: 19, prof: 120 }); for (var i = 0; i < 8; i++) { note(1500, i * 0.07, 0.03, 'square', 0.12); } }],
    'croque': [0.7, 0, function () { [0, 0.16].forEach(function (t) { souffle(t, 0.05, 2600, 700, 0.9, 1); grave(t, 240, 80, 0.12, 0.5); }); ligne(0.3, 0.4, [700, 380], 'triangle', 0.26); }],
    'bouscule': [0.8, 0, function () { grave(0, 220, 50, 0.3, 0.7); ligne(0, 0.8, [160, 620, 260, 520, 300], 'triangle', 0.36, { trem: 20, prof: 26 }); }],
    'ecrase': [0.3, 8, function () { grave(0, 160, 40, 0.24, 0.6); souffle(0, 0.2, 1500, 300, 0.5, 0.7); eclats(0, 4, 0.1); }],
    'raccourci': [1, 0, function () { [0, 0.05, 0.11].forEach(function (t) { souffle(t, 0.09, 1700, 420, 0.8, 1.4); note(260 + t * 900, t, 0.07, 'square', 0.2, 120); }); grave(0, 170, 50, 0.24, 0.6); [523, 659, 784, 1047, 1319].forEach(function (f, i) { cloche(f, 0.22 + i * 0.07, 0.6, 0.14, 2); }); }],
    'ballon': [0.6, 2, function () { souffle(0, 0.05, 4200, 900, 1, 0.7); grave(0, 260, 70, 0.12, 0.6); ligne(0.06, 0.5, [900, 1300, 700, 1000, 320], 'sawtooth', 0.12, { trem: 26, prof: 90, f: [1400, 1900, 800], bande: 1, q: 3 }); }],
    'ballonOk': [0.3, 0, function () { souffle(0, 0.05, 3800, 1200, 0.7, 0.7); [784, 1047, 1319].forEach(function (f, i) { cloche(f, 0.06 + i * 0.06, 0.4, 0.13, 2); }); }],
    'elimine': [1, 0, function () { ligne(0, 1.1, [660, 620, 490, 440, 300, 180], 'sine', 0.3, { trem: 7, prof: 30 }); souffle(0, 0.9, 1800, 300, 0.25, 1.5); }],
    'revit': [0.8, 0, function () { [392, 523, 659, 784, 1047].forEach(function (f, i) { cloche(f, i * 0.06, 0.5, 0.15, 2); }); souffle(0, 0.5, 500, 3800, 0.35, 1); }],
    'retrecit': [1.2, 0, function () { [0, 0.4, 0.8].forEach(function (t) { ligne(t, 0.3, [440, 660], 'square', 0.12); }); grave(0, 80, 60, 1.2, 0.35); }],
    'departParfait': [0.8, 0, function () { souffle(0, 0.5, 600, 4200, 0.55, 1.1); [659, 880, 1175, 1568].forEach(function (f, i) { cloche(f, i * 0.05, 0.6, 0.13, 2); }); }],
    'cale': [0.6, 0, function () { [0, 0.16, 0.3, 0.42].forEach(function (t, i) { grave(t, 120 - i * 18, 40, 0.1, 0.5); souffle(t, 0.07, 900, 300, 0.35, 1); }); ligne(0.5, 0.5, [260, 150, 90], 'triangle', 0.2); }],
    'derape': [0, -6, function () { ligne(0, 0.44, [980, 1120, 1010], 'sawtooth', 0.1, { trem: 37, prof: 60, f: [2100, 2500, 2000], bande: 1, q: 3 }); souffle(0, 0.46, 2400, 1900, 0.3, 3); }],
    'etincelles': [0, -2, function () { cloche(1760, 0, 0.25, 0.1, 2.4); cloche(2349, 0.06, 0.25, 0.08, 2.4); }],
    'derapeOk': [0.4, 0, function () { souffle(0, 0.38, 700, 3800, 0.5, 1.2); ligne(0, 0.3, [330, 660, 990], 'sawtooth', 0.1); }],
    'aspiration': [0.4, 0, function () { souffle(0, 0.5, 400, 4400, 0.5, 1.4); ligne(0, 0.42, [294, 440, 880], 'triangle', 0.16); }],
    'bande': [0.5, 5, function () { souffle(0, 0.42, 500, 3600, 0.5, 1.2); ligne(0, 0.34, [220, 440, 880], 'sawtooth', 0.12); cloche(1319, 0.12, 0.35, 0.08, 2); }],
    'looping': [1, 0, function () { grave(0, 90, 60, 0.7, 0.45); souffle(0, 0.8, 300, 2600, 0.5, 0.9); souffle(0.8, 0.75, 2600, 500, 0.45, 0.9); ligne(0, 1.5, [330, 494, 659, 880, 1175, 880, 659], 'triangle', 0.16); }],
    'loopingFin': [0.4, 3, function () { grave(0, 150, 50, 0.22, 0.4); [659, 784, 988, 1319].forEach(function (f, i) { cloche(f, i * 0.06, 0.5, 0.12, 2); }); }],
    'raccourciFin': [0.2, 13, function () { souffle(0, 0.5, 700, 3800, 0.4, 1); }],
    'mare': [0, 6, function () { souffle(0, 0.22, 3200, 900, 0.5, 0.7); [0.04, 0.1, 0.17].forEach(function (t) { goutte(t, 500 + Math.random() * 600, 0.16); }); }],
    'boss': [2.2, 0, function () { [[0, 110], [0.42, 104], [0.84, 98], [1.26, 73]].forEach(function (n, i) { [1, 1.5, 2].forEach(function (k) { ligne(n[0], i === 3 ? 0.95 : 0.34, [n[1] * k * 1.03, n[1] * k], 'sawtooth', 0.17, { f: [500, 2200, 700], q: 2 }); }); grave(n[0], 110, 34, 0.35, 0.7); }); }],
    'bossImpact': [0.4, 4, function () { grave(0, 170, 34, 0.45, 0.75); souffle(0, 0.4, 1500, 160, 0.7, 0.5); }],
    'bossTouche': [1.1, 0, function () { grave(0, 220, 36, 0.5, 0.8); souffle(0, 0.5, 2000, 180, 0.8, 0.5); ligne(0.1, 0.9, [500, 1300, 620, 1000, 260], 'triangle', 0.24, { trem: 12, prof: 40 }); }],
    'bossBlesse': [0.9, 0, function () { grave(0, 200, 40, 0.4, 0.7); ligne(0.05, 0.8, [260, 150, 210, 90], 'sawtooth', 0.4, { f: [800, 1700, 400], q: 2.5, trem: 22, prof: 26 }); }],
    'bossKo': [2, 0, function () { grave(0, 160, 28, 0.8, 0.85); ligne(0, 1.1, [420, 300, 160, 60], 'sawtooth', 0.4, { f: [1600, 900, 260], q: 2, trem: 13, prof: 26 }); [523, 659, 784, 1047, 1319].forEach(function (f, i) { note(f, 0.7 + i * 0.09, i === 4 ? 0.7 : 0.13, 'square', 0.08); cloche(f, 0.7 + i * 0.09, 0.6, 0.13, 2); }); foule(0.8, 1.6, 0.34); }],
    'atterrir': [0.3, 0, function () { grave(0, 170, 44, 0.24, 0.6); souffle(0, 0.12, 1500, 500, 0.4, 0.8); ligne(0.04, 0.26, [160, 330, 210], 'triangle', 0.22); }],
    'bord': [0, 1, function () { for (var i = 0; i < 9; i++) { note(92, i * 0.042, 0.032, 'square', 0.3, 70); souffle(i * 0.042, 0.022, 900, 420, 0.4, 0.8); } }],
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
  function foule(t, d, g) { // public en délire
    souffle(t, d, 900, 1300, g * 0.9, 0.7); souffle(t + 0.05, d * 0.9, 1900, 1500, g * 0.5, 1.2); for (var i = 0; i < 4; i++) ligne(t + Math.random() * d * 0.4, 0.4 + Math.random() * 0.4, [380 + Math.random() * 260, 620 + Math.random() * 380, 430], 'sawtooth', g * 0.09, { f: [900, 1700, 1000], bande: 1, q: 2, trem: 7, prof: 16 });
  }
  // Voix de l'animateur : passe devant la musique, qui baisse pendant qu'il parle
  var voixG = null, voixS = null, jeton = 0, volV = 0.9;
  function parler(ab, d, vol) { // vol : volume imposé (phrases des pilotes), sinon celui de la radio
    if (!ctx) return; if (!voixG) { voixG = ctx.createGain(); var k = ctx.createDynamicsCompressor(); voixG.connect(k); k.connect(ctx.destination); } voixG.gain.value = (vol || volV) * 1.15; var j = ++jeton;
    var p = ctx.decodeAudioData(ab, function (b) { if (j !== jeton) return; taireVoix(); jeton = j; voixS = ctx.createBufferSource(); voixS.buffer = b; voixS.connect(voixG); voixS.start(); if (vol || volV > 0) creuser(d, 0.3); }, function () {}); if (p && p.catch) p.catch(function () {});
  }
  function taireVoix() { jeton++; if (voixS) { try { voixS.stop(); } catch (e) {} voixS = null; } }
  // Bruit de fond de la météo
  var amb = null; function ambianceSon(m) {
    if (amb) { var a = amb; amb = null; a.g.gain.setTargetAtTime(0, ctx.currentTime, 0.3); setTimeout(function () { try { a.s.stop(); } catch (e) {} }, 1500); } var K = { pluie: [2600, 0.5, 0.1], neige: [700, 0.7, 0.16], cendres: [420, 0.6, 0.12], brouillard: [260, 0.8, 0.08] }[m]; if (!ctx || !K) return;
    var s = source(), f = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); f.type = 'bandpass'; f.frequency.value = K[0]; f.Q.value = K[1]; g.gain.value = 0; g.gain.setTargetAtTime(K[2], ctx.currentTime, 0.8); l.frequency.value = 0.23; lg.gain.value = K[0] * (m === 'pluie' ? 0.06 : 0.4); l.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); g.connect(maitre); s.start(); l.start(); amb = { s: s, g: g };
  }
  // Un klaxon par pilote
  function cuivre(t, d, f, g) { ligne(t, d, [f * 0.97, f, f], 'sawtooth', g, { f: [700, 2600, 1800], q: 1.4, tenue: 0.85 }); ligne(t, d, [f * 0.97, f * 1.006, f * 1.006], 'square', g * 0.4, { f: [600, 1900, 1300], tenue: 0.85 }); }
  var KLAXONS = {
    leo: function () { cuivre(0, 0.12, 392, 0.3); cuivre(0.14, 0.12, 523, 0.3); cuivre(0.28, 0.55, 659, 0.32); cuivre(0.28, 0.55, 784, 0.18); }, // fanfare royale
    lupo: function () { ligne(0, 0.95, [150, 470, 560, 520, 170], 'sawtooth', 0.36, { f: [700, 2300, 2600, 2200, 600], q: 2.4, trem: 34, prof: 26, tenue: 0.8 }); }, // aouga
    raptor: function () { [0, 0.17].forEach(function (t) { ligne(t, 0.11, [1180, 1240], 'square', 0.17, { tenue: 0.9 }); ligne(t, 0.11, [1480, 1540], 'square', 0.1, { tenue: 0.9 }); }); }, // bip bip
    tigrou: function () { [0, 0.24].forEach(function (t) { ligne(t, 0.19, [430, 560, 390], 'sawtooth', 0.5, { f: [900, 1500, 800], bande: 1, q: 3 }); souffle(t, 0.05, 1600, 900, 0.2); }); }, // poire en caoutchouc
    kong: function () { [139, 175, 208, 278].forEach(function (f, i) { ligne(0, 0.95, [f * 0.94, f, f, f * 0.97], 'sawtooth', 0.2 - i * 0.02, { f: [500, 1500, 1500, 600], tenue: 0.86 }); }); }, // camion
    croc: function () { [[0, 392], [0.12, 392], [0.24, 392], [0.36, 523], [0.6, 659]].forEach(function (n, i) { cuivre(n[0], i > 2 ? 0.22 : 0.1, n[1], 0.28); }); }, // klaxon mexicain
    barnabe: function () { [98, 147, 196].forEach(function (f, i) { ligne(0, 1.05, [f * 0.9, f, f, f * 0.95], 'sawtooth', 0.3 - i * 0.05, { f: [260, 820, 820, 300], q: 2, tenue: 0.85 }); }); }, // corne de brume
    reynard: function () { [440, 587, 740, 880, 740, 880].forEach(function (f, i) { cuivre(i * 0.105, i === 5 ? 0.3 : 0.1, f, 0.24); }); }, // sportive italienne
    rambo: function () { [0, 0.42].forEach(function (t) { for (var i = 0; i < 7; i++) cloche(1960, t + i * 0.045, i === 6 ? 0.5 : 0.09, 0.2, 2.76); }); } // sonnette de vélo
  };
  function klaxon(id, pan) { if (!ctx || !KLAXONS[id]) return; var b = panner(pan || 0), r = ctx.createGain(); r.gain.value = { tigrou: 1.9, rambo: 1.35, raptor: 1.15 }[id] || 0.85; b.connect(r); r.connect(fxG); cible = b; try { KLAXONS[id](); } catch (e) {} cible = null; setTimeout(function () { r.disconnect(); }, 3000); creuser(0.7); }
  function creuser(d, fond) { var T = ctx.currentTime; if (T + d > tCreux) { tCreux = T + d; creux.gain.cancelScheduledValues(T); creux.gain.setTargetAtTime(fond || 0.38, T, 0.03); creux.gain.setTargetAtTime(1, tCreux, 0.18); } } // la musique s'efface un instant
  function fx(n, pan) { // pan : côté de l'écran du joueur concerné
    var F = FX[n], T = ctx && ctx.currentTime; if (!ctx || !F || T - (derniers[n + pan] || -9) < 0.3) return; derniers[n + pan] = T;
    var b = panner(pan || 0), r = ctx.createGain(); r.gain.value = Math.pow(10, F[1] / 20); b.connect(r); r.connect(fxG); b.echo = /^prise|bouclierUse|echange/.test(n); cible = b; try { F[2](); } catch (e) {} cible = null; setTimeout(function () { r.disconnect(); }, 4000);
    if (F[0]) creuser(F[0]);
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
    ralenti: function () { ligne(0, 1.4, [420, 90], 'sine', 0.08, { trem: 5, prof: 14 }); souffle(0, 1.6, 2600, 260, 0.12, 1); }, declic: function () { souffle(0, 0.03, 5200, 3000, 0.6, 1); souffle(0.07, 0.05, 3000, 1500, 0.55, 1); note(2200, 0.1, 0.5, 'sine', 0.12, 5200); },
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
    parler: parler, taireVoix: taireVoix, volumeVoix: function (v) { volV = v; if (voixG) voixG.gain.value = v * 1.15; }, ambiance: ambianceSon,
    fx: fx, klaxon: klaxon, surMorceau: null, noms: function () { return Object.keys(FX); },
    effet: function (n) { if (!ctx || !EFFETS[n]) return; if (!plus) { plus = ctx.createGain(); plus.gain.value = 1.8; plus.connect(fxG); } cible = plus; try { EFFETS[n](); } catch (e) {} cible = null; },
    cri: function (n) { if (ctx && CRIS[n]) try { CRIS[n](); } catch (e) {} },
    moteurs: function (pans) { moteurs.forEach(function (m) { m.stop(); }); moteurs = []; if (ctx) pans.forEach(function (p) { moteurs.push(new Moteur(p, 1 / Math.pow(pans.length, 0.55))); }); },
    regler: function (i, r, g, v, t) { if (ctx && moteurs[i]) moteurs[i].regler(r, g, v, t); }
  };
})();
