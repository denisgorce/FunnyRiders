# Funny Riders

Jeu de moto en vue pilote pour TV Android et Fire TV. De 1 à 4 joueurs, chacun avec son téléphone comme guidon et son personnage.

## Mettre en ligne et compiler

1. Envoyer le contenu du dossier dans un dépôt GitHub (**Add file > Upload files**).
2. Vérifier que `.github/workflows/apk.yml` est bien présent. Le dossier `.github` est masqué sur certains ordinateurs : s'il manque, **Add file > Create new file**, taper `.github/workflows/apk.yml` comme nom, puis coller le contenu du fichier.
3. L'onglet **Actions** compile l'APK à chaque envoi. Il arrive dans **Releases** sous le nom `FunnyRiders.apk`.

Lien direct vers la dernière version, utilisable dans l'application Downloader de la TV si le dépôt est public :
`https://github.com/COMPTE/DEPOT/releases/latest/download/FunnyRiders.apk`

### Signature

Sans réglage, GitHub crée une clé et la garde en cache. Si aucun envoi n'a lieu pendant 7 jours, ce cache expire et la mise à jour suivante demande de désinstaller l'ancienne version. Pour une clé permanente, créer le secret `SIGNING_KEY` au format `motdepasse|keystore_en_base64` (le même que pour Sync TV convient).

## Jouer

1. Ouvrir le jeu sur la TV et scanner le QR code avec le téléphone, sur le même Wi-Fi.
2. À la première connexion, le téléphone affiche un avertissement de sécurité. Il est normal : la page indique quoi toucher. Les navigateurs ne donnent accès au gyroscope que sur une liaison chiffrée, et la TV utilise son propre certificat.
3. Choisir son pilote sur le téléphone : toucher une carte affiche son **super pouvoir** et le pilote dit **sa phrase** sur la TV, avec un timbre bien à lui (baryton théâtral de Léo, voix caverneuse de Kong, cri rauque de Rambo...), puis « Je le prends ! » confirme. La TV affiche aussi le pouvoir de chaque pilote ; un pilote ne peut servir qu'à un joueur, l'ordinateur prend parmi les autres.
4. Choisir la tenue du téléphone, **Horizontal** ou **Vertical**, à l'entrée ou ensuite dans le menu et en pause (bouton en haut de la manette). Le choix est mémorisé sur chaque téléphone.

| Geste | Effet |
| --- | --- |
| Pencher à gauche ou à droite | Tourner |
| Bouton Gaz | Accélérer ; relâché, la moto ralentit progressivement |
| Bouton Frein | Freiner |
| Frein en penchant | Déraper ; relâcher le frein donne un mini turbo |
| Relever le téléphone | Cabrer, pour attraper les éclats « ? » suspendus |
| Bouton rond | Utiliser le bonus |
| Bouton étoile | Déclencher le pouvoir du pilote quand sa jauge est pleine |
| Bouton rose | Klaxonner, avec un son propre à chaque pilote |

La position neutre est calée pendant les feux de départ. **Départ parfait** : ouvrir les gaz pile au vert donne un élan. Gaz tenus trop tôt : le moteur cale un instant (jamais au niveau Très facile). En sortie de piste, la moto repart à l'arrêt au centre de la route.

### Bonus

Un bonus attrapé doit servir dans les **30 secondes**, sinon il est perdu. Le compte à rebours s'affiche sur la TV et sur le téléphone.

| Bonus | Effet |
| --- | --- |
| Turbo | Forte accélération pendant 2,4 s |
| Bouclier | Actif tout de suite, 30 s au plus ; encaisse la prochaine sortie de piste ou le prochain obstacle |
| Chewing-gum | Ralentit tous les autres pilotes pendant 2,5 s, devant comme derrière |
| Fumée | Cache la route sur l'écran de tous les autres pendant 3 s |
| Tache d'huile | Posée derrière la moto, fait glisser celui qui passe dessus |
| Ralentisseur | Bride pendant 2,5 s toutes les motos placées devant |
| Boue | Salit pendant 2,5 s l'écran de toutes les motos placées devant |
| Missile | Vise la moto juste devant et l'envoie en toupie. La cible voit une alerte rouge et entend des bips : un coup de guidon au dernier moment peut l'éviter, le bouclier l'arrête. Personne devant : il file droit et pulvérise un obstacle |
| Delta-plane | Vol de 6,5 s au-dessus des obstacles, des missiles et des autres motos. Pencher pour virer, relever le téléphone pour monter |
| Échange | Très rare (environ 2 %), jamais pour le premier : prend la place du premier |

### Pouvoirs des pilotes

Chaque pilote a un pouvoir. La jauge à étoile, sous son nom, se remplit en 70 s environ, plus vite avec les figures, les missiles réussis, les raccourcis et les bonus. Le bouton étoile du téléphone clignote quand elle est pleine.

| Pilote | Pouvoir | Effet |
| --- | --- | --- |
| Léo | Rugissement | Les pilotes placés devant tremblent et ralentissent, les obstacles proches sautent |
| Lupo | Hurlement | Long turbo, tous les pièges subis sont effacés |
| Raptor | Grand vol | Ses ailes le portent au-dessus de la piste pendant 4 s |
| Tigrou | Bulle géante | Intouchable pendant 6 s, il fait rebondir les autres |
| Kong | Bananes | Quatre peaux de banane derrière lui |
| Croc | Mâchoires | Croque le bonus du pilote le plus proche |
| Barnabé | Burger géant | Énorme pendant 6 s, il écrase tout sur son passage |
| Reynard | Ruse | Disparaît et réapparaît 55 m plus loin |
| Rambo | Charge | Fonce tête baissée et fait voler les autres |

### Rester au contact

- **Aspiration** : rouler une seconde juste derrière une moto, à moins de 26 m, donne un élan pour la doubler. Des filets d'air apparaissent sur les côtés pendant la charge.
- **Coup de pouce aux derniers** (Réglages) : *Non*, *Léger* (choix de départ) ou *Fort*. Un joueur loin derrière le premier joueur avance un peu plus vite, sans que la conduite change. En simulation avec quatre joueurs de niveaux différents, l'écart à l'arrivée entre le premier et le dernier passe de 30 s à 15 s (Léger) ou 9 s (Fort).

### Dérapage

À plus de 50 km/h, freiner en penchant fait glisser la moto : elle tourne plus serré et garde sa vitesse. Étincelles bleues : petit mini turbo au relâchement du frein. Étincelles orange : le grand.

### Points de style

Figures, dérapages, looping, raccourcis, aspiration, départ parfait, longue roue arrière et missile évité rapportent des points. Enchaîner des gestes différents en moins de 7 s multiplie les points, jusqu'à 4 fois. Le meilleur total reçoit le prix du **plus beau pilote**, qui vaut 3 points au championnat.

### Bataille de ballons

De 2 à 4 motos sur un anneau court et large, tout le monde dans le même sens. Trois arènes : Bonbon, Néon et Lunaire.

- **3 ballons chacun, 3 manches** de 2 minutes au plus. Le dernier à avoir des ballons gagne la manche ; au bout du temps, c'est celui qui en a le plus. Points par manche : 3, 2, 1, 0.
- Un ballon éclate sur un **missile**, une **tache d'huile**, une **peau de banane**, ou un **choc par l'arrière** d'une moto nettement plus rapide. Intouchable pendant 3 s ensuite.
- Pas besoin de cabrer : rouler dans un éclat « ? » suffit.
- **Sans ballon, on devient fantôme** : on continue à rouler et à poser des bananes. Si l'une d'elles crève un ballon, on revient en jeu avec un ballon.
- **La dernière minute**, les murs se rapprochent jusqu'à la moitié de la largeur.
- Pouvoirs : Croc vole un ballon, Rambo et Barnabé en crèvent en percutant, Tigrou est protégé dans sa bulle, Raptor s'envole hors de portée.

### Boss de circuit

Au dernier tour, la course s'arrête pour tout le monde et le boss est **présenté en plein écran** : son nom et comment le battre. OK sur la télécommande ou « Reprendre la course » sur un téléphone passe la présentation, sinon elle dure 7 secondes. Après 3, 2, 1, chacun repart avec la vitesse qu'il avait. Le géant bombarde ensuite deux zones de la piste. Une cible rouge au sol montre où l'impact va tomber : il faut s'en écarter. Deux missiles suffisent à l'assommer, ce qui recharge le pouvoir du tireur. Réglage **Boss** pour le désactiver.

### Météo

Réglage **Météo** : Surprise (tirage à chaque course), Beau, Pluie, Brouillard ou Nuit.

- **Pluie** : adhérence réduite de 14 % et flaques glissantes. Elle devient neige au Col en Fête, cendres au Volcan Chamallow et étoiles filantes sur Lune Party.
- **Brouillard** : la route se découvre au dernier moment.
- **Nuit** : seuls les phares éclairent la piste. Neon City, déjà nocturne, passe sous la pluie à la place.

### Raccourcis secrets

Un par circuit, caché derrière une palissade « Rien à voir, circulez ! » qui vole en éclats quand on fonce dedans. Le gain est de 1 à 3 s, mais le passage est étroit. Le nom du passage s'affiche quand on l'emprunte.

### Niveaux de jeu

Réglage **Niveau de jeu**, avant la course.

| Niveau | Conduite |
| --- | --- |
| Très facile | Sortie de route impossible : au bord, la moto ralentit jusqu'à 54 km/h et le téléphone vibre comme sur des bandes rugueuses. Direction et freinage très assistés, obstacles moins pénalisants |
| Facile | Direction et freinage assistés |
| Normal | Direction légèrement assistée |
| Expert | Presque aucune aide |

### Obstacles et rampes

- **Obstacles** : 2 ou 3 sortes par circuit, placés autrement à chaque course, avec toujours un passage libre. Un choc fait perdre plus de la moitié de la vitesse. En turbo, la moto les pulvérise.
- **Obstacles vivants** : poules, vaches, grenouilles, tortues, crabes, bébés dragons, extraterrestres, robots, canards et hérissons traversent la route. Le **klaxon** les fait fuir.
- **Bandes d'accélération** : 2 ou 3 par circuit (jusqu'à 4 selon le réglage), tapis cyan à flèche jaune. Rouler dessus donne un élan de 1,3 s. Les motos de l'ordinateur les cherchent aussi.
- **Looping** : au Canyon Disco, dans la longue ligne droite après le raccourci. Un panneau l'annonce, un muret guide vers la voie de gauche, la sortie se fait à droite. Impossible d'en tomber : la moto garde au moins 150 km/h dans l'anneau et repart avec un élan. Pas de bonus, de pouvoir ni de missile à l'intérieur.
- **Rampes** : 2 ou 3 par circuit (jusqu'à 6 selon le réglage), repérées par un carré jaune sur le plan.
- **Rythme** : Réglages > **Obstacles et bonus**. *Espacés* (choix de départ) : environ un rendez-vous tous les 300 m, avec au moins 130 m de route libre entre deux. *Moyens* : tous les 200 m. *Nombreux* : tous les 120 m, avec des obstacles à sauter derrière chaque rampe.
- **Trêve** : après un piège subi, les adversaires de l'ordinateur laissent le joueur tranquille pendant 14 s.
- **Tremplin bleu** : un par circuit de la Coupe Volcan, il fait décoller en delta-plane sans bonus.
- **Ponts** : ravins, lave, mer ou espace dessous. Aucune marge au bord : passer la rambarde compte comme une sortie de piste (sauf au niveau Très facile).
- **Figures** : relever le téléphone sur la rampe. Téléphone droit : salto arrière. Téléphone penché : vrille de ce côté. Une figure donne un mini turbo à l'atterrissage. Sur un très long saut (Lune Party), relever le téléphone une deuxième fois enchaîne une double figure.

### Circuits

De 2,3 à 3,8 km par tour. Un tour dure de 1 à 2 minutes : 2 tours donnent déjà une vraie course.

| Coupe Gelato | Ambiance | Coupe Volcan | Ambiance |
| --- | --- | --- | --- |
| Riviera Gelato | Glaces géantes et canards en bord de mer | Ferme en Folie | Poules, vaches et ponts de bois |
| Forêt Bonbon | Virages rapides entre les champignons | Jungle Tamtam | Temples, grenouilles et ponts de lianes |
| Canyon Disco | Lignes droites, cactus à lunettes et looping | Falaises Pirates | Ponts suspendus au-dessus des pieuvres |
| Col en Fête | Lacets enneigés, sapins et sucres d'orge | Volcan Chamallow | Rivières de lave, dragons et guimauves |
| Neon City | Angles droits sous les boules à facettes | Lune Party | Faible gravité : des sauts géants |

Où chercher les raccourcis : Grotte aux Glaces (Riviera Gelato), Tronc Creux (Forêt Bonbon), Mine Abandonnée (Canyon Disco), Grotte de Glace (Col en Fête), Tunnel du Métro (Neon City), Grange Mystère (Ferme en Folie), Temple Oublié (Jungle Tamtam), Cale du Galion (Falaises Pirates), Tube de Lave (Volcan Chamallow), Trou de Ver (Lune Party).

### Ralenti et photo du podium

- À l'arrivée, le vainqueur repasse au ralenti en trois plans : la caméra file devant lui, l'attend sur la ligne au grand ralenti, puis l'accompagne pendant qu'il cabre dans les confettis. Si le deuxième arrive moins d'une demi-seconde après, la caméra reste sur la ligne pour le voir passer. Environ 8 s, OK pour passer.
- Le podium de la course unique ou du championnat devient une photo souvenir envoyée sur tous les téléphones connectés, à enregistrer ou à partager. Le bouton **Photo** du menu la rouvre.

### Effets

Chaque bonus a son propre son et son propre effet à l'écran quand il est attrapé, utilisé ou subi. La musique baisse un instant pour laisser passer l'effet.

### Vibrations et écran du téléphone

- Le téléphone vibre et s'allume d'une couleur à chaque bonus, choc, sortie de piste et atterrissage de cabrage. Une vibration sert de test au moment d'entrer dans le jeu.
- Sur iPhone, les pages web n'ont pas accès au vibreur : le haut-parleur émet un ronflement à la place.
- L'écran reste allumé tant que la manette est affichée.

### Bande son

**Radio Plein Gaz** est le choix de départ : Coco Décibel, perroquet et animateur, choisit les morceaux selon le circuit, les annonce et commente la course (présentation, départ, bonus, pouvoirs, boss, dernier tour, arrivée). La musique baisse quand il parle et son texte s'affiche en bas de l'écran. Il cite les pilotes par leur nom de personnage, car ses répliques sont enregistrées avec une voix de synthèse. **Volume de l'animateur** dans **Réglages**, 0 % pour garder seulement le texte.

Menu **Bande son** : la radio, 11 morceaux, Surprise (au hasard) ou Sans musique. Le joueur 1 a aussi un bouton musique sur son téléphone : liste complète au menu et en pause, morceau suivant pendant la course. Le choix est aussi possible depuis la pause. Le décor danse sur les basses du morceau. Volumes de la musique et des effets séparés dans **Réglages**.

### Menus

Télécommande : flèches, OK, Retour. Le téléphone du premier joueur connecté sert aussi de télécommande. Pendant la course, OK ou Retour met en pause. Sur l'écran des avatars, OK attribue un pilote au hasard à ceux qui n'ont pas choisi.

- **Course unique** : un des 10 circuits (gauche et droite pour passer de l'un à l'autre, puis à l'autre coupe), 1 à 5 tours, 0 à 3 motos de l'ordinateur.
- **Bataille** : une des 3 arènes, 4 motos au plus.
- **Championnat** : Coupe Gelato ou Coupe Volcan (gauche et droite pour choisir), 5 courses à la suite, points 10, 8, 6, 5, 4, 3, 2. Le dernier du classement part devant.

## En cas de problème

| Symptôme | Solution |
| --- | --- |
| Le QR code ne mène nulle part | Téléphone et TV doivent être sur le même réseau, sans Wi-Fi invité ni VPN |
| Le guidon ne réagit pas | Rescanner le QR code et accepter l'accès au mouvement (iPhone) |
| Le téléphone Android ne vibre pas | Quitter le mode silencieux complet, activer le vibreur dans Paramètres > Sons et vibration, couper l'économiseur de batterie, utiliser Chrome |
| L'écran du téléphone s'éteint | Couper l'économiseur de batterie, ou allonger le délai de mise en veille |
| Direction trop vive ou trop molle | Réglages > Sensibilité du guidon |
| Image saccadée | En *Automatique*, le jeu passe seul à 30 images par seconde régulières si la TV ne tient pas 60, puis baisse la définition au prochain arrêt. Pour l'imposer tout de suite : Réglages > Qualité d'image > Fluide |
| Chargement long | Attendre une seconde ou deux sur le circuit choisi : il se prépare déjà en arrière-plan. **Réglages** affiche la durée du dernier chargement |
| Message « Chargement impossible » ou « Décor incomplet » | Noter le texte affiché après les deux-points : il désigne l'étape en panne |
| Écran sans 3D | Mettre à jour Android System WebView sur la TV |

## Où modifier

Tout est dans `app/src/main/assets`.

| Fichier | Contenu |
| --- | --- |
| `tv/track.js` | Tracé, largeur et nom des circuits, ponts, raccourcis, tremplin bleu, obstacles vivants, gravité, coupes (`COUPES`) |
| `tv/mondes.js` | Les 5 mondes de la Coupe Volcan : ambiances, relief, flore, ponts, volcans, grands décors |
| `tv/sim.js` | Physique, bonus, adversaires, points (`REGLES`, dont `bonusDuree`, `AIDES`, `BONUS`, `RAMPE`, `DELTA`, `POUVOIRS`, `METEO`, `BOSS`), écart entre obstacles et bonus (`RYTHMES`), trêve (`TREVE`), aspiration (`ASPI`), coup de pouce (`POUCE`), départ (`DEPART`), dérapage (`DERAPE`), style (`STYLE`) |
| `tv/bataille.js` | Mode bataille : règles (`BATAILLE`), adversaires, ballons, murs ; arènes en fin de liste dans `tv/track.js` |
| `tv/looping.js` | Looping (anneau, entonnoir, portique) et bandes d'accélération ; position du looping : `looping` dans `tv/track.js`, vitesses : `LOOPING` et `BANDE` dans `tv/sim.js` |
| `tv/obstacles.js` | Formes des obstacles, des rampes, du missile et du delta-plane |
| `tv/meteo.js` | Pluie, neige, brouillard, nuit et phares ; éclat général des couleurs (`VIF`, 1 = neutre) |
| `tv/raccourcis.js` | Entrées, galeries et palissades des raccourcis |
| `tv/boss.js` | Les 10 géants et leurs tirs |
| `tv/radio.js`, `tv/voix.js` | Animateur : choix des morceaux (`GOUTS`), moments de parole, textes affichés ; phrases des pilotes (`PHRASES`, mêmes textes dans `pad/pad.js`) |
| `tv/photo.js` | Ralenti de l'arrivée et photo du podium |
| `tv/perso.js` | Les 9 pilotes : couleurs, cris, modèles 3D |
| `tv/world.js`, `tv/tex.js` | Décors, publicités, textures |
| `tv/bike.js` | Guidon et motos |
| `tv/audio.js` | Liste des morceaux (`MORCEAUX`), cris, sons des bonus et des chocs (`FX`), klaxons (`KLAXONS`) |
| `tv/fx.js` | Effets spéciaux : particules du décor et effets à l'écran de chaque joueur |
| `tv/chargement.js` | Chargement par étapes, préparation du circuit suivant pendant les menus, carte graphique |
| `tv/main.js`, `tv/tv.css` | Menus, écran partagé, affichage, présentation du boss, fluidité (`PALIERS`) |
| `pad/` | Manette et galerie sur téléphone ; motifs de vibration dans `SENS` (`pad.js`) |
| `lib/avatars`, `lib/musique`, `lib/radio` | Images des pilotes, morceaux et pochettes, répliques de l'animateur (`voix.bin`, `bataille.bin`) et phrases des pilotes (`pilotes.bin`) |

Bibliothèques incluses : three.js (MIT), qrcode-generator (MIT), polices Luckiest Guy (Apache 2.0) et Baloo 2 (OFL). Répliques de l'animateur et phrases des pilotes générées avec Supertonic 3 (voix de synthèse, MIT). Aucun service externe, le jeu fonctionne sans Internet.
