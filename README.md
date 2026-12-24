# Moto Simulator: Funny Riders!

Jeu de moto en vue pilote pour TV Android et Fire TV. De 1 à 4 joueurs, chacun avec son téléphone comme guidon et son personnage.

## Mettre en ligne et compiler

1. Envoyer le contenu du dossier dans un dépôt GitHub (**Add file > Upload files**).
2. Vérifier que `.github/workflows/apk.yml` est bien présent. Le dossier `.github` est masqué sur certains ordinateurs : s'il manque, **Add file > Create new file**, taper `.github/workflows/apk.yml` comme nom, puis coller le contenu du fichier.
3. L'onglet **Actions** compile l'APK à chaque envoi. Il arrive dans **Releases** sous le nom `RoueArriere.apk`.

Lien direct vers la dernière version, utilisable dans l'application Downloader de la TV si le dépôt est public :
`https://github.com/COMPTE/DEPOT/releases/latest/download/RoueArriere.apk`

### Signature

Sans réglage, GitHub crée une clé et la garde en cache. Si aucun envoi n'a lieu pendant 7 jours, ce cache expire et la mise à jour suivante demande de désinstaller l'ancienne version. Pour une clé permanente, créer le secret `SIGNING_KEY` au format `motdepasse|keystore_en_base64` (le même que pour Sync TV convient).

## Jouer

1. Ouvrir le jeu sur la TV et scanner le QR code avec le téléphone, sur le même Wi-Fi.
2. À la première connexion, le téléphone affiche un avertissement de sécurité. Il est normal : la page indique quoi toucher. Les navigateurs ne donnent accès au gyroscope que sur une liaison chiffrée, et la TV utilise son propre certificat.
3. Choisir son pilote sur le téléphone. La galerie se met à jour en direct sur la TV ; un pilote ne peut servir qu'à un joueur, l'ordinateur prend parmi les autres.
4. Choisir la tenue du téléphone, **Horizontal** ou **Vertical**, à l'entrée ou ensuite dans le menu et en pause (bouton en haut de la manette). Le choix est mémorisé sur chaque téléphone.

| Geste | Effet |
| --- | --- |
| Pencher à gauche ou à droite | Tourner |
| Bouton Gaz | Accélérer ; relâché, la moto ralentit progressivement |
| Bouton Frein | Freiner |
| Relever le téléphone | Cabrer, pour attraper les éclats « ? » suspendus |
| Bouton rond | Utiliser le bonus |
| Bouton rose | Klaxonner, avec un son propre à chaque pilote |

La position neutre est calée pendant les feux de départ. En sortie de piste, la moto repart à l'arrêt au centre de la route.

### Bonus

Un bonus attrapé doit servir dans les **30 secondes**, sinon il est perdu. Le compte à rebours s'affiche sur la TV et sur le téléphone.

| Bonus | Effet |
| --- | --- |
| Turbo | Forte accélération pendant 2,4 s |
| Bouclier | Actif tout de suite, 30 s au plus ; encaisse la prochaine sortie de piste ou le prochain obstacle |
| Chewing-gum | Ralentit tous les autres pilotes pendant 3,5 s, devant comme derrière |
| Fumée | Cache la route sur l'écran de tous les autres pendant 5 s |
| Tache d'huile | Posée derrière la moto, fait glisser celui qui passe dessus |
| Ralentisseur | Bride pendant 3 s toutes les motos placées devant |
| Boue | Salit l'écran de toutes les motos placées devant |
| Échange | Très rare (3 %), jamais pour le premier : prend la place du premier |

### Niveaux de jeu

Réglage **Niveau de jeu**, avant la course.

| Niveau | Conduite |
| --- | --- |
| Très facile | Sortie de route impossible : au bord, la moto ralentit jusqu'à 54 km/h et le téléphone vibre comme sur des bandes rugueuses. Direction et freinage très assistés, obstacles moins pénalisants |
| Facile | Direction et freinage assistés |
| Normal | Direction légèrement assistée |
| Expert | Presque aucune aide |

### Obstacles et rampes

- **Obstacles** : 2 sortes par circuit, placés autrement à chaque course, avec toujours un passage libre. Un choc fait perdre plus de la moitié de la vitesse. En turbo, la moto les pulvérise.
- **Rampes** : 3 ou 4 par circuit, repérées par un carré jaune sur le plan. Elles permettent de sauter par-dessus les obstacles.
- **Figures** : relever le téléphone sur la rampe. Téléphone droit : salto arrière. Téléphone penché : vrille de ce côté. Une figure donne un mini turbo à l'atterrissage.

### Effets

Chaque bonus a son propre son et son propre effet à l'écran quand il est attrapé, utilisé ou subi. La musique baisse un instant pour laisser passer l'effet.

### Vibrations et écran du téléphone

- Le téléphone vibre et s'allume d'une couleur à chaque bonus, choc, sortie de piste et atterrissage de cabrage. Une vibration sert de test au moment d'entrer dans le jeu.
- Sur iPhone, les pages web n'ont pas accès au vibreur : le haut-parleur émet un ronflement à la place.
- L'écran reste allumé tant que la manette est affichée.

### Bande son

Menu **Bande son** : 7 morceaux, Surprise (au hasard) ou Sans musique. Le joueur 1 a aussi un bouton musique sur son téléphone : liste complète au menu et en pause, morceau suivant pendant la course. Le choix est aussi possible depuis la pause. Le décor danse sur les basses du morceau. Volumes de la musique et des effets séparés dans **Réglages**.

### Menus

Télécommande : flèches, OK, Retour. Le téléphone du premier joueur connecté sert aussi de télécommande. Pendant la course, OK ou Retour met en pause. Sur l'écran des avatars, OK attribue un pilote au hasard à ceux qui n'ont pas choisi.

- **Course unique** : un des 5 circuits, 1 à 5 tours, 0 à 3 motos de l'ordinateur.
- **Championnat** : les 5 circuits à la suite, points 10, 8, 6, 5, 4, 3, 2. Le dernier du classement part devant.

## En cas de problème

| Symptôme | Solution |
| --- | --- |
| Le QR code ne mène nulle part | Téléphone et TV doivent être sur le même réseau, sans Wi-Fi invité ni VPN |
| Le guidon ne réagit pas | Rescanner le QR code et accepter l'accès au mouvement (iPhone) |
| Le téléphone Android ne vibre pas | Quitter le mode silencieux complet, activer le vibreur dans Paramètres > Sons et vibration, couper l'économiseur de batterie, utiliser Chrome |
| L'écran du téléphone s'éteint | Couper l'économiseur de batterie, ou allonger le délai de mise en veille |
| Direction trop vive ou trop molle | Réglages > Sensibilité du guidon |
| Image saccadée | Réglages > Qualité d'image > Fluide |
| Écran sans 3D | Mettre à jour Android System WebView sur la TV |

## Où modifier

Tout est dans `app/src/main/assets`.

| Fichier | Contenu |
| --- | --- |
| `tv/track.js` | Tracé, largeur et nom des circuits |
| `tv/sim.js` | Physique, bonus, adversaires, points (`REGLES`, dont `bonusDuree`, `AIDES`, `BONUS`, `RAMPE`) |
| `tv/obstacles.js` | Formes des obstacles et des rampes |
| `tv/perso.js` | Les 9 pilotes : couleurs, cris, modèles 3D |
| `tv/world.js`, `tv/tex.js` | Décors, publicités, textures |
| `tv/bike.js` | Guidon et motos |
| `tv/audio.js` | Liste des morceaux (`MORCEAUX`), cris, sons des bonus et des chocs (`FX`), klaxons (`KLAXONS`) |
| `tv/fx.js` | Effets spéciaux : particules et animations par joueur |
| `tv/main.js`, `tv/tv.css` | Menus, écran partagé, affichage |
| `pad/` | Manette et galerie sur téléphone ; motifs de vibration dans `SENS` (`pad.js`) |
| `lib/avatars`, `lib/musique` | Images des pilotes, morceaux et pochettes |

Bibliothèques incluses : three.js (MIT), qrcode-generator (MIT), polices Luckiest Guy (Apache 2.0) et Baloo 2 (OFL). Aucun service externe, le jeu fonctionne sans Internet.
