// Liaison avec les téléphones, relayée par le serveur Java de la TV
function couleurDe(j) { var p = j && persoDe(j.avatar); return p ? p.couleur : '#fff6dc'; }
var NET = {
  ws: null, joueurs: [null, null, null, null], surChange: function () {}, surMessage: function () {}, info: null,
  connecter: function () {
    var self = this, w = new WebSocket('ws://' + location.host + '/ws/tv');
    this.ws = w;
    w.onmessage = function (e) { var c = e.data.indexOf('|'); if (c > 0) self.recevoir(e.data.slice(0, c), e.data.slice(c + 1)); };
    w.onclose = function () { setTimeout(function () { self.connecter(); }, 1000); };
  },
  trouver: function (id) { for (var i = 0; i < 4; i++) if (this.joueurs[i] && this.joueurs[i].id === id) return this.joueurs[i]; return null; },
  hote: function () { for (var i = 0; i < 4; i++) if (this.joueurs[i] && this.joueurs[i].la) return this.joueurs[i]; return null; },
  presents: function () { return this.joueurs.filter(function (j) { return j && j.la; }); },
  envoyer: function (j, o) { if (this.ws && this.ws.readyState === 1 && j) this.ws.send((j.id || j) + '|' + JSON.stringify(o)); },
  tous: function (o) { if (this.ws && this.ws.readyState === 1) this.ws.send('*|' + JSON.stringify(o)); },
  accueillir: function (j) { this.envoyer(j, { t: 'bienvenue', num: j.num, nom: j.nom, couleur: couleurDe(j), avatar: j.avatar || '', hote: this.hote() === j }); },
  // Qui a pris quel pilote ; un pilote ne peut servir qu'à un joueur
  avatars: function () { var o = {}; this.joueurs.forEach(function (j) { if (j && j.avatar) o[j.avatar] = j.nom; }); return o; },
  choisir: function (j, id) {
    var pris = this.joueurs.some(function (x) { return x && x !== j && x.avatar === id; });
    if (!persoDe(id) || pris || j.enCourse) { this.envoyer(j, { t: 'avatars', pris: this.avatars(), refus: true }); return false; }
    j.avatar = id; this.majHote(); this.tous({ t: 'avatars', pris: this.avatars() }); this.surChange('avatar', j); return true;
  },
  libre: function () { var o = this.avatars(), L = PERSOS.filter(function (p) { return !o[p.id]; }); return L[Math.floor(Math.random() * L.length)].id; },
  recevoir: function (id, m) {
    var j = this.trouver(id), i;
    if (m.charAt(0) === 'i') { // i,angle,cabre,gaz,frein
      if (!j) return;
      var v = m.split(','), a = parseFloat(v[1]);
      j.angle = isFinite(a) ? a : 0; j.cabre = v[2] === '1'; j.gaz = v[3] === '1' ? 1 : 0; j.frein = v[4] === '1' ? 1 : 0; j.vu = performance.now();
      return;
    }
    var o; try { o = JSON.parse(m); } catch (e) { return; }
    if (!o || typeof o !== 'object') return;
    if (o.t === 'off') {
      if (j) { j.la = false; j.gaz = j.frein = 0; j.cabre = false; j.parti = performance.now(); this.majHote(); this.surChange('depart', j); }
      return;
    }
    if (o.t === 'salut') {
      if (!j) {
        for (i = 0; i < 4 && this.joueurs[i]; i++);
        if (i === 4) for (i = 0; i < 4 && (this.joueurs[i].la || this.joueurs[i].enCourse); i++); // place abandonnée
        if (i === 4) { this.envoyer(id, { t: 'plein' }); return; }
        j = this.joueurs[i] = { id: id, num: i, nom: '', angle: 0, gaz: 0, frein: 0, cabre: false, la: true };
      }
      var retour = !j.la; j.la = true; j.vu = performance.now();
      j.nom = String(o.nom || '').replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Joueur ' + (j.num + 1);
      this.majHote(); this.tous({ t: 'avatars', pris: this.avatars() }); this.surChange(retour ? 'retour' : 'arrivee', j);
      return;
    }
    if (j && o.t === 'avatar') { this.choisir(j, String(o.a)); return; }
    if (j && o.t !== 'on') this.surMessage(j, o);
  },
  majHote: function () { this.joueurs.forEach(function (j) { if (j && j.la) this.accueillir(j); }, this); },
  // Libère les places des téléphones partis (hors course)
  menage: function () { var self = this, ch = false; this.joueurs.forEach(function (j, i) { if (j && !j.la && !j.enCourse && performance.now() - j.parti > 12000) { self.joueurs[i] = null; ch = true; } }); if (ch) { this.tous({ t: 'avatars', pris: this.avatars() }); this.surChange('menage'); } }
};
