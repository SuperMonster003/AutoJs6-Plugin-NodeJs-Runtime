******

### Historique Des Versions

******

# v2.2.0

###### 2026/12/03

* `Ajout` Le module camera de Node.js et Worker correspond aux scripts AutoJs6 (nécessite 3-Prism Camera 1.0.0 ou ultérieur et AutoJs6 6.8.1 ou ultérieur): liste des objectifs, prise de photos, ouverture d'une session pour analyser les images une à une et contrôler le flash, le zoom, l'exposition et la mise au point, avec résultats sous forme de Promise; chaque image est recyclée automatiquement à la fin de son rappel, et quand un script prend du retard, les nouvelles images remplacent les anciennes et sont comptées comme abandonnées; seule la nouvelle capacité camera doit être déclarée: les images et les photos ne nécessitent pas la capacité image (les photos sont recyclées avec camera.recycle); l'exemple camera-frames montre l'analyse image par image et la prise de photo
* `Ajout` À la fermeture d'une session caméra, l'événement close indique la raison (script, host, pluginUi, cameraDisconnected, policy, error); quand l'utilisateur reprend la caméra dans l'interface de 3-Prism Camera (pluginUi), l'exécution en cours se termine, comme dans les scripts AutoJs6
* `Ajout` Les modules video / audio de Node.js et Worker correspondent aux scripts AutoJs6 (nécessite AutoJs6 6.8.1 ou ultérieur; les traitements comme le découpage et la conversion nécessitent aussi 3-Slate Studio): l'enregistrement de l'écran et du son, les informations média, le découpage, la concaténation, le changement de vitesse, le transcodage, l'extraction d'images, la conversion en GIF, le mixage, les sous-titres et les autres méthodes, ainsi que leurs formes Async, renvoient des Promise; onProgress dans les options reçoit la progression, et onStop s'exécute à la fin d'un enregistrement; les capacités se déclarent comme dans les scripts AutoJs6: les traitements nécessitent media, l'enregistrement de l'écran nécessite screen_capture (avec le son, aussi media et media.recording), et l'enregistrement du son nécessite media et media.recording
* `Ajout` Les méthodes speech.prepare / prepareAsync / release et le module speech.resident de Node.js et Worker correspondent aux scripts AutoJs6 (nécessite AutoJs6 6.8.1 ou ultérieur et une version de 3-Macaw Speech qui prend en charge le chargement anticipé et le mot de réveil permanent): prepare charge les moteurs vocaux à l'avance, avec keepLoaded ils restent chargés après la fin du script, et release rend les moteurs gardés; speech.resident lit et écrit les mots de réveil permanents et leurs actions, active ou désactive le réveil permanent et reçoit les détections avec on('hit'); tous les résultats sont des Promise; quand le plugin ou AutoJs6 ne les prend pas en charge, les appels sont rejetés avec FEATURE_UNAVAILABLE et speech.resident.enabled vaut false
* `Ajout` Le module pdf de Node.js et Worker correspond aux scripts AutoJs6 (nécessite 3-Paper PDF 1.0.0 ou ultérieur et AutoJs6 6.8.1 ou ultérieur): la lecture des informations, du texte, du sommaire et des images, la recherche, le rendu des pages en images, la fusion (displayNames dans les options fixe le titre de chaque fichier dans le sommaire), le fractionnement, l'extraction, la suppression, la réorganisation et la rotation des pages, la création de PDF à partir d'images, de texte ou de HTML, le chiffrement et le déchiffrement, l'ouverture de documents et de la visionneuse et les autres méthodes, ainsi que leurs formes Async, renvoient des Promise que cancel(), un signal (AbortSignal) ou timeoutMs (millisecondes) dans les options peut annuler (avec signal et timeoutMs, le premier arrivé l'emporte), et onProgress dans les options reçoit la progression; text renvoie {texts, pages, sources}, le tableau du sommaire renvoyé par outline porte aussi truncated, à true quand le sommaire était trop grand et que seul son début a été renvoyé, et render écrit un fichier PNG par défaut ou renvoie du Base64 quand encoding vaut 'base64', et les résultats des écritures de fichiers portent, à côté de warnings (notes en anglais), warningCodes, un code fixe par note qui permet d'afficher son propre texte selon le code (requiert 3-Paper PDF 1.1.0, null avec les versions antérieures); les capacités se déclarent comme dans les scripts AutoJs6: la lecture nécessite files, l'écriture de fichiers aussi files.write, l'OCR aussi ocr, et la visionneuse files et ui
* `Ajout` Le module pdf gagne les méthodes des scripts AutoJs6 pour lire et remplir les formulaires (forms, fillForm), ajouter un filigrane (watermark), des en-têtes, pieds de page et numéros de page (stamp), ajouter une couche de texte (addTextLayer), compresser (compress), modifier les informations du document (setInfo) et le sommaire (setOutline) et créer des PDF consultables (makeSearchable), ainsi que leurs formes Async, aussi sur les documents ouverts (nécessite 3-Paper PDF 1.1.0 ou ultérieur; avec 1.0.0 elles sont rejetées avec UNSUPPORTED et une invitation à mettre à jour); hormis forms, qui ne nécessite que files, elles nécessitent aussi files.write, et makeSearchable aussi ocr; les champs nommés signal ou timeoutMs dans les values de fillForm sont remplis comme champs du formulaire, pas pris comme options d'annulation
* `Ajout` Les arguments du module pdf de plus de 32 KiB parviennent automatiquement à AutoJs6 par un fichier temporaire privé du plugin, ce qui permet de réécrire un long sommaire ou de générer un PDF à partir d'un long texte; les arguments vont jusqu'à environ 16 MiB et au-delà l'appel échoue avec une erreur indiquant la limite (nécessite AutoJs6 6.8.1 ou ultérieur)
* `Ajout` Le module xlsx de Node.js et Worker correspond aux scripts AutoJs6 (nécessite 3-Tally Sheet 1.0.0 ou ultérieur et AutoJs6 6.8.1 ou ultérieur): la lecture et l'écriture de feuilles xlsx, xls, csv et tsv, l'ajout de lignes, la conversion de formats, la fusion, le fractionnement et la suppression des doublons, le chiffrement et le déchiffrement, l'ouverture de classeurs pour modifier les cellules, les styles, les cellules fusionnées, les mises en forme conditionnelles et la validation des données, l'écriture en flux de grandes feuilles, l'ouverture de la visionneuse de feuilles et les autres méthodes, ainsi que leurs formes Async, renvoient des Promise que cancel() peut annuler, et onProgress dans les options reçoit la progression; sheet.eachRow appelle une fonction pour chaque bloc de lignes ou lit les blocs avec for await, et les dates se lisent et s'écrivent en Date; les capacités se déclarent comme dans les scripts AutoJs6: la lecture nécessite files, l'écriture de fichiers aussi files.write, et la visionneuse files et ui
* `Ajout` Les feuilles xlsx ont les propriétés dynamiques index, rows, cols et dimension des scripts AutoJs6, chaque lecture renvoyant une Promise de la valeur actuelle; les sessions de la visionneuse de feuilles ont les mêmes membres d'événements que dans les scripts AutoJs6 (emit, emitSticky, prependListener, listeners, setMaxListeners, etc.); lors de l'écriture en flux, les appels non attendus s'exécutent quand même dans l'ordre du script, et après l'échec d'un envoi ou son annulation par cancel(), seules les lignes que le plugin n'a pas encore acceptées sont renvoyées, sans écrire deux fois une même ligne
* `Ajout` Le module xlsx gagne les méthodes des scripts AutoJs6 pour remplir des modèles (fill), convertir des feuilles en images (renderImage, aussi sur les feuilles ouvertes), ajouter, lire, modifier et supprimer les graphiques d'une feuille (addChart, charts, updateChart, removeChart) et ajouter des graphiques pendant l'écriture en flux (writer.addChart), ainsi que leurs formes Async (nécessite 3-Tally Sheet 1.1.0 ou ultérieur; avec 1.0.x elles sont rejetées avec UNSUPPORTED et une invitation à mettre à jour); sans chemin de sortie, renderImage renvoie une image comme celles du module images, à libérer avec images.recycle; fill, renderImage et writer.addChart nécessitent aussi files.write, les méthodes de graphiques d'une feuille seulement files; avec 3-Tally Sheet 1.1.0, les feuilles de calcul ods peuvent aussi être lues et écrites (sauf en écriture en flux)
* `Ajout` XlsxError du module xlsx porte les propriétés cause, sheet et ref lorsqu'elles sont connues, comme dans les scripts AutoJs6; quand renderImage est rejeté avec LIMIT_EXCEEDED parce qu'il dépasse les limites d'une seule image, la propriété maxScale indique la plus grande échelle (scale) qui tient
* `Ajout` Option format de la méthode xlsx.fill, pour choisir le format de sortie (xlsx, xlsm, xls ou ods), prioritaire sur l'extension du chemin de sortie
* `Ajout` Les scripts Node.js peuvent être lancés par 3-Probe Debugger en mode attente du débogueur (nécessite 3-Probe Debugger 1.0.0 ou ultérieur et AutoJs6 6.8.1 ou ultérieur): le port de débogage écoute uniquement sur 127.0.0.1, le port 0 choisit un port libre et deux scripts débogués en même temps ont chacun leur propre port; le script ne démarre qu'une fois le débogueur connecté, il peut s'arrêter à la première ligne de code (comme --inspect-brk de Node) et les points d'arrêt posés avant le lancement sont atteints; si aucun débogueur ne se connecte à temps, l'exécution se termine par une erreur ou continue normalement, au choix
* `Correction` Via process.binding('inspector'), un script pouvait écouter les débogueurs sur d'autres adresses réseau que 127.0.0.1, son waitForDebugger pouvait bloquer le script indéfiniment et callAndPauseOnStart avec de mauvais arguments faisait planter le processus
* `Amelioration` Les déclarations TypeScript de video / audio suivent les options de 3-Slate Studio point par point: les options et résultats de chaque méthode et les champs d'une timeline compose ont des types exacts, que l'éditeur peut suggérer et vérifier; les formes que le plugin n'accepte pas (le format webp de frames, height dans frame / thumbnail, une chaîne dither dans toGif) disparaissent des déclarations, et flip accepte both; sans taille, video.record prend une taille par défaut adaptée aux encodeurs H.264 de l'appareil
* `Amelioration` La déclaration TypeScript de images.getScreenCaptureOptions comprend désormais les propriétés shared et participants (nécessite AutoJs6 6.8.1 ou ultérieur), qui indiquent si cette exécution partage sa session de capture d'écran avec d'autres scripts, exécutions ou pages web et combien de participants la session compte actuellement
* `Amelioration` Les déclarations TypeScript de speech intègrent les nouvelles options et les nouveaux champs de 3-Macaw Speech 1.7.0 (nécessite AutoJs6 6.8.1 ou ultérieur): l'option timestamps de la reconnaissance, de listen et du thenListen de wake avec les mots horodatés (words) des résultats, l'autoYield de wake (céder le micro pendant qu'une autre application enregistre), l'autoYield de speech.resident.set et les paused / autoYield que renvoie get, le code d'erreur MICROPHONE_BUSY et les noms de fonctionnalité speechTimestamps, speechPause et speechAutoYield; mettre en pause et reprendre l'activation n'est proposé que dans les scripts AutoJs6, Node.js n'a pas ces membres
* `Amelioration` Dans les applications empaquetées avec AutoJs6 6.8.1 ou ultérieur, les modules gallery, camera, terminal, installer, plugins.tools et yolo ne sont pas disponibles (ils ne sont fournis que dans AutoJs6), et Node.js et les Workers se comportent comme les scripts AutoJs6: isAvailable renvoie false, terminal.state renvoie 'unavailable', installer.status renvoie {available: false, reason}, installer.authorizer.available et plugins.tools.list / providers renvoient un tableau vide, et les autres méthodes sont rejetées avec PACKAGED_APP_UNAVAILABLE, que le plugin correspondant soit installé ou non sur l'appareil
* `Amelioration` Dans les applications empaquetées avec AutoJs6 6.8.1 ou ultérieur, les modules video / audio ne peuvent qu'enregistrer et files.batchRename ne garde que ses membres d'historique (le traitement et le renommage nécessitent des plugins utilisés uniquement dans AutoJs6), et Node.js et les Workers se comportent comme les scripts AutoJs6: isAvailable de video / audio renvoie false et cancelAll renvoie 0, files.batchRename.isAvailable renvoie false, history renvoie un tableau vide, deleteHistory renvoie false, clearHistory renvoie 0, undo est rejeté avec UNDO_UNAVAILABLE, et les autres méthodes sont rejetées avec PACKAGED_APP_UNAVAILABLE, que le plugin correspondant soit installé ou non sur l'appareil
* `Amelioration` La compilation du plugin depuis les sources ne nécessite plus Git LFS: la bibliothèque Node.js libnode.so est téléchargée depuis une Release GitHub et vérifiée pendant la compilation
* `Amelioration` Remplacement des liens vers autojs6.com par leurs adresses GitHub (ce domaine expire en mars 2027)

# v2.1.0

###### 2026/11/01

* `Ajout` Les modules Node.js et Worker ui, floaty, web, compose, terminal, toast, ainsi que le contrôle des fenêtres console, rawInput / input correspondent aux scripts AutoJs6, avec interfaces dans AutoJs6 et résultats sous forme de Promise; terminal nécessite de déclarer la nouvelle capacité terminal
* `Ajout` Les membres Node.js et Worker automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, les sélecteurs globaux et les écouteurs de touches/toucher de events correspondent aux scripts AutoJs6, avec actions et requêtes sous forme de Promise; le contrôle du service d'accessibilité, l'interception des touches, l'écoute tactile et yolo nécessitent respectivement les nouvelles capacités accessibility.service, events.key.intercept, events.touch et yolo
* `Ajout` Les membres Node.js et Worker colors.theme, gallery (nécessite 3-Maple Image), files.batchRename (nécessite Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage et speech.tag; les trois premiers nécessitent respectivement les nouvelles capacités theme, gallery et batch_rename, désactivées par défaut; les applications empaquetées avec une signature indépendante ne peuvent appeler ni 3-Maple Image ni Batch Rename
* `Ajout` Les objets Flow proposent await() et sync(timeout), qui renvoient des Promise sans bloquer le thread du script et s'utilisent avec await chain.sync(); dépasser timeout (millisecondes) provoque un rejet TIMEOUT tandis que le flux continue, comme dans les scripts AutoJs6
* `Correction` Un waitFor de session terminal immédiatement suivi de write pouvait manquer une sortie renvoyée très rapidement et expirer
* `Correction` new Worker(__filename) levait SyntaxError si le projet ne contenait pas de package.json
* `Correction` Les chemins relatifs de files.open, files.toFile et zip n'étaient pas résolus depuis le dossier du script, empêchant de trouver les fichiers voisins
* `Correction` Les types d'erreur des méthodes des objets Color différaient de ceux du module colors
* `Amelioration` Si le système refuse une lecture/écriture du stockage partagé par files (EACCES / EPERM), AutoJs6 propose d'ouvrir les paramètres pour autoriser Node.js Runtime ("Accès à tous les fichiers" à partir d'Android 11, "Stockage" auparavant); les erreurs fs non interceptées déclenchent aussi cette invite, au plus une fois par exécution, sans modifier l'erreur
* `Amelioration` Les rappels setTimeout, setInterval et setImmediate déjà planifiés ne s'exécutent plus après process.exit(), comme dans Node.js natif
* `Amelioration` sysprops.getInt / getBoolean renvoient null pour les propriétés absentes, timers.setIntervalExt renvoie un id numérique et les options des fonctions de tâche acceptent null, comme dans les scripts AutoJs6
* `Amelioration` Les résultats ocr incluent un objet extras en lecture seule, et les déclarations d'options incluent useOpenCL, mergeLine et d'autres options de reconnaissance
* `Amelioration` Les déclarations de speech.models.list incluent updateAvailable et latestVersionCode pour détecter une nouvelle version des modèles installés (nécessite 3-Macaw Speech 1.4.0 ou ultérieur)

# v2.0.0

###### 2026/10/30

* `Note` À partir du plugin 2.0.0, les scripts s'exécutent sous Node.js 26, qui supprime certaines API obsolètes dans Node.js 24 (par exemple SlowBuffer, l'option recursive de fs.rmdir, les constantes comme fs.F_OK, assert.CallTracker et node:_stream_wrap); les scripts qui les utilisent doivent être adaptés. Pour rester sur Node.js 24, désinstallez la version 2.x puis installez une version 1.x (le projet n'est plus maintenu; ni la 1.x ni la 2.x ne recevront de mises à jour)
* `Note` Les addons natifs (.node) compilés directement contre V8 doivent être recompilés pour Node.js 26; les addons Node-API ne sont pas concernés
* `Ajout` L'objet global Temporal intégré à Node.js 26 gère les dates, les heures, les fuseaux horaires et les calendriers sans bibliothèque supplémentaire
* `Ajout` Modules app, shell et shizuku pour Node.js et Workers conformes aux scripts AutoJs6, y compris le lancement, la désinstallation et l'arrêt des applications dupliquées (clones); les commandes passent par Shizuku, root ou le shell ordinaire, selon le premier disponible, et renvoient des Promises
* `Ajout` Modules d'informations système pour Node.js et Workers conformes aux scripts AutoJs6 : autojs, installer, memory, settings, sysprops, power_manager et autojs6:system (setScreenMetrics met aussi à l'échelle les clics et gestes d'accessibilité), ainsi que les interrupteurs et canaux de notification, dialogs.build, engines pour lister et arrêter les scripts de l'hôte, plugins.extend et plugins.tools
* `Ajout` Modules device, sensors et media pour Node.js et Workers conformes aux scripts AutoJs6 : modèle de l'appareil, vérifications d'écran et de fabricant, toutes les options de vibration et d'écran allumé, événements des capteurs, lecture de musique et analyse des médias; la lecture des identifiants de l'appareil exige la nouvelle capacité device.identifiers
* `Ajout` colors/Color, files, zip, mime et l'enregistreur de durées pour Node.js et Workers conformes aux scripts AutoJs6; dayjs, pangu.js, cheerio et banana-i18n sont disponibles via autojs6:global, et les requêtes axios des Workers sont traitées par le thread principal
* `Correction` Les proxys Packages / java / android installés par rhino.install() échouaient à la lecture des champs statiques, à l'appel de describe(), à l'appel de méthodes statiques ou à la création d'objets avec new
* `Correction` shell.exec échouait parfois avec ERR_STREAM_DESTROYED lorsque la commande se terminait rapidement
* `Amelioration` Node.js 26 ne fournit plus corepack; le plugin continue d'embarquer corepack 0.36.0 et son usage dans le terminal ne change pas
* `Amelioration` Les déclarations TypeScript de worker_threads couvrent les options, l'annulation, les délais et les diagnostics de WorkerPool, typées sans @types/node
* `Amelioration` La bibliothèque Node.js est compilée avec le NDK r29 et garde l'alignement de page 16 KB sur les trois ABI; le script de recette des versions exécute la régression complète sur appareil, écrit un rapport JSON et mesure le démarrage à froid
* `Dependance` Mise à jour de Node.js 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3) avec des bibliothèques Android compilées depuis les sources pour les trois ABI
* `Dependance` Mise à jour de npm 11.19.0 -> 11.20.0

# v1.32.0

###### 2026/10/29

* `Ajout` Contrôle des tâches ai.agent, événements et contexte/résultats des scripts enregistrés pour Node.js, Bun et Workers, avec autorisation explicite des applications empaquetées
* `Ajout` Modules d'outils util, species, s13n, fmt/cvt et jsox et fonctions globales de données pour Node.js et Workers, conformes aux scripts AutoJs6 et importables via des noms comme autojs6:util
* `Correction` web.cancelFileChooser() appelé juste après chooseFiles() pouvait laisser le sélecteur de fichiers ouvert
* `Amelioration` Les résultats et erreurs de jsox et de la conversion d'unités d'octets correspondent désormais aux scripts AutoJs6, et jsox.extend/extendAll étendent directement Math, Array et Number du thread courant

# v1.31.0

###### 2026/10/22

* `Ajout` Génération de texte IA, flux, catalogue de modèles et sessions persistantes pour Node.js, Bun et Workers, avec annulation et consentement par application dans 3-Stone AI

# v1.30.0

###### 2026/10/21

* `Ajout` Flow within/scope pour Node.js, Bun et les Workers, avec racines de recherche héritées, navigation par boussole, projections typées et surcharges press/swipe/gesture/gestures

# v1.29.0

###### 2026/10/21

* `Ajout` Clics avancés, défilement, saisie, collecte de listes et attente des événements réels Flow pour Node.js, Bun et Workers, avec préparation des abonnements, validation des instantanés et annulation

# v1.28.0

###### 2026/10/21

* `Ajout` Chaînes asynchrones flow et attentes de condition/stabilité pour Node.js, Bun et Workers, avec annulation des branches, reprise des étapes et instantanés de l'interface hôte

# v1.27.0

###### 2026/10/21

* `Ajout` Node.js/Worker: Connexions aux comptes mail, messages, pièces jointes et surveillance des boîtes, avec annulation et nettoyage des Workers

# v1.26.0

###### 2026/10/21

* `Ajout` Node.js/Worker: Lecture EPUB, export des ressources, recherche et sessions du lecteur avec événements

# v1.25.0

###### 2026/10/20

* `Ajout` API speech de reconnaissance vocale et de gestion des modèles pour Node.js, Bun et Workers avec WAV/PCM, dictée et activation vocale, installation/importation, synthèse et annulation

# v1.24.0

###### 2026/10/20

* `Ajout` API de synthèse vocale pour Node.js, Bun et Workers avec requêtes des moteurs et voix, lecture, silence, fichiers audio et événements des tâches

# v1.23.0

###### 2026/10/20

* `Ajout` Callbacks Java, sous-classes générées et chargement JAR/DEX pour Node.js, Bun et Workers, avec retours Promise, appels de la superclasse et libération en fin de session

# v1.22.0

###### 2026/10/20

* `Ajout` Interopérabilité Java/Android pour Node.js, Bun et Workers, avec constructeurs et membres publics, tableaux, valeurs long exactes, surcharges explicites et handles Context
* `Correction` Échec des imports ESM Node.js lorsque le module hôte exporte un nom réservé tel que java.new

# v1.21.0

###### 2026/10/19

* `Ajout` Objets Android pour Node.js, Bun et les Workers, avec Paint, ColorStateList, couleurs du thème et URI FileProvider
* `Ajout` API persistantes de calendrier et IntentTask pour Node.js et Bun, avec tâches quotidiennes, hebdomadaires, mensuelles, annuelles, ponctuelles, différées et de diffusion

# v1.20.0

###### 2026/10/19

* `Ajout` Commandes de périphérique et dialogues pour Bun et les Workers Node.js, avec luminosité, volume et nettoyage indépendant des fenêtres

# v1.19.0

###### 2026/10/19

* `Ajout` Événements et notifications hôtes pour Bun et les Workers Node.js, avec nettoyage indépendant des abonnements et notifications

# v1.18.0

###### 2026/10/19

* `Ajout` Shell hôte avec flux, autorisation Shizuku et nettoyage des processus pour Bun, Node.js et les Workers

# v1.17.0

###### 2026/10/19

* `Ajout` Mesures et abonnements aux capteurs pour Bun et les Workers Node.js, avec annulation et libération automatique des écouteurs
* `Correction` Écouteurs de capteurs conservés après annulation, échec de lecture ou inscription pendant la destruction du fournisseur

# v1.16.0

###### 2026/10/19

* `Ajout` API hôtes database/sqlite pour Bun et les Workers Node.js, avec requêtes paramétrées, transactions et persistance
* `Correction` database/sqlite.open ignorait timeoutMs/signal dans les options objet et acceptait un objet vide comme nom de base

# v1.15.0

###### 2026/10/18

* `Ajout` Adaptateur de partage ecran WebView, capture audio par service de premier plan et enregistrement camera natif en arriere-plan pour Node.js/Bun et Node Worker

# v1.14.0

###### 2026/10/18

* `Ajout` Flux audio et video WebView getUserMedia/MediaRecorder, attente des Promise de page, demandes explicites de permissions multimedia Android et cycle de vie des Worker

# v1.13.0

###### 2026/10/18

* `Ajout` Node.js/Worker: Capture vidéo WebView et enregistrement audio AAC/M4A au premier plan, avec options média, délais configurables et nettoyage des fichiers temporaires

# v1.12.0

###### 2026/10/18

* `Ajout` Node.js/Worker: Capture photo WebView en pleine résolution, sélection de fichiers et dossiers, lecture des octets et téléchargements blob/data vers les emplacements choisis

# v1.11.0

###### 2026/10/18

* `Ajout` Node.js/Worker: Téléchargements HTTP(S) WebView, sélection de fichiers système et rappels WebViewClient/WebChromeClient asynchrones avec règles natives de navigation et de ressources

# v1.10.0

###### 2026/10/18

* `Ajout` Node.js/Worker: Chargement WebView et résultats JavaScript, panneaux Drawer, navigation et menus Toolbar, pages ViewPager et événements natifs asynchrones

# v1.9.0

###### 2026/10/18

* `Ajout` Node.js prennent en charge les formulaires et interfaces XML courants, les propriétés View asynchrones, les affectations ordonnées, la reprise après erreur et les Workers

# v1.8.0

###### 2026/10/18

* `Ajout` Node.js prennent en charge les handles View propres à une exécution, les fabriques AndroidView asynchrones, les conteneurs XML Compose, la fermeture des Workers et les applications empaquetées

# v1.7.0

###### 2026/10/18

* `Ajout` Les projets et scripts Node.js peuvent être empaquetés en applications signées indépendamment, exécutées par le plugin externe Node.js Runtime, avec une aide à l'installation si le runtime est indisponible
* `Ajout` screen_metrics et autojs6:compat proposent cX/cY/cXy/cYx asynchrones avec les dimensions actuelles et des bases par exécution, avec contrôles de couverture et exemple ESM
* `Ajout` Node.js et Bun prennent en charge OpenCC asynchrone, les codecs, la lecture des pixels, les transformations et la recherche de couleurs; accès aux fichiers image de Bun autorisé séparément
* `Ajout` Les Workers Node.js utilisent OpenCC et les images via le runtime parent, avec CJS, ESM, Workers imbriqués et transfert binaire
* `Ajout` Les Workers Node.js proposent pinyin, pinyin4j, les commandes de console et les coordonnées, avec état parent partagé et flux natifs conservés
* `Ajout` Le thread principal Node.js et les Workers prennent en charge la capture H.264 MP4 avec audio AAC du microphone, de lecture ou mixte, les captures simultanees et la suppression des enregistrements Worker non sauvegardes
* `Ajout` Node.js images prend en charge les filtres avancés, la conversion des couleurs, les recherches multicolores, les cercles, les mesures de similarité et les URL
* `Ajout` Node.js images prend en charge SIFT/ORB avec coordonnées de scène, géométrie ObjectFrame et handles Mat/caractéristiques propres à chaque exécution
* `Ajout` Node.js images prend en charge la quantification PNG et la compression avec mesures de qualité/mémoire, résultats binaires et sortie par descripteur de fichier
* `Ajout` Node.js UI et Compose prennent en charge les interfaces natives, composants de données, états réactifs et événements, avec autorisations distinctes et fermeture automatique
* `Correction` Pinyin/Pinyin4j appellent les fournisseurs hôtes de façon asynchrone au lieu du petit dictionnaire local; les commandes de console Android exécutent leurs actions sur l'hôte et renvoient des Promises; déclarations des gestes et de input_observer complétées
* `Correction` Node.js images.captureScreen ne transmet plus les options de consentement au traitement des captures, ce qui permet les captures ordinaires et pendant un enregistrement
* `Dependance` Rétroportage des correctifs de sécurité OpenSSL 3.5.9 vers le moteur Android Node.js 24.21.0

# v1.6.0

###### 2026/10/09

* `Ajout` La page de réglages du plugin permet de choisir 1-8 exécutions simultanées (2 par défaut) et une limite de file (illimitée par défaut); les scripts excédentaires attendent en FIFO, les changements préservent les tâches acceptées et idleExitMs libère les processus inactifs
* `Correction` L’assistant de projet ne rejette plus les dépendances natives, scripts de cycle de vie npm, package exports et Inspector pris en charge; les déclarations de permissions de l’hôte restent vérifiées
* `Amelioration` fs, fs/promises et node:sqlite sont les modules natifs de Node.js : le refus de /proc, /sys, /dev propre au runtime et sa couche de validation des chemins ont disparu, l'accessibilité des fichiers est décidée uniquement par les permissions Android, les API de fichiers asynchrones s'exécutent dans le pool de threads libuv au lieu de bloquer la boucle d'événements, et les erreurs de chemin portent les codes propres à Node.js (ERR_AUTOJS6_FS_NUL_BYTE, ERR_AUTOJS6_FS_PATH_ESCAPE, ERR_AUTOJS6_FS_SCOPED_PATH et ERR_AUTOJS6_SQLITE_FILE_OPERATION_UNSUPPORTED ne sont plus produits par les opérations de fichiers ou de base de données)
* `Amelioration` process.cwd et process.chdir ont le comportement natif de Node.js ; une exécution entre dans son répertoire de travail par un vrai chdir et les chemins relatifs sont résolus par Node.js lui-même
* `Amelioration` ATTACH de node:sqlite (y compris les noms de fichiers par paramètre lié ou expression), VACUUM INTO, les PRAGMA de répertoire et setAuthorizer sont le comportement natif de SQLite ; enableLoadExtension et allowExtension suivent les vérifications d'état propres à Node.js
* `Amelioration` La bibliothèque d'exécution Node.js est construite avec les données ICU complètes (--with-intl=full-icu) : Intl et le formatage régional correspondent au Node.js de bureau et NODE_ICU_DATA n'est plus nécessaire
* `Amelioration` crypto.createPrivateKey et les API de signature acceptent les clés OpenSSL STORE sous forme d'URL file: (le correctif de désactivation propre à Android est retiré)
* `Amelioration` Chaque module intégré de Node.js (cluster, domain, repl, trace_events, wasi, constants, node:sea et les autres) est renvoyé tel que Node l'exporte, directement depuis l'inventaire module.builtinModules de Node ; require, require.resolve, import, process.getBuiltinModule et module.isBuiltin se comportent comme sur le bureau, et seuls worker_threads, child_process, inspector et les modules réseau bruts conservent un verrou au niveau de la requête ; node:wasi s'ouvre avec la suppression de la frontière /proc (sur la libnode actuelle, compilée sans traçage, trace_events lève ERR_TRACE_EVENTS_UNAVAILABLE exactement comme Node)
* `Amelioration` process conserve uniquement la gestion du cycle de vie de exit; dlopen, abort, kill, umask, binding, report, features et les appels d’identité POSIX utilisent Node; os est natif, homedir et tmpdir suivent HOME/TMPDIR et userInfo décrit l’utilisateur Android de l’application
* `Amelioration` supportedAbis dans les informations du plugin (INFO) et les diagnostics d'exécution provient désormais de la meta-data de manifeste org.autojs.plugin.contract.SUPPORTED_ABIS écrite à la compilation (plugin nativeAlignment d'AutoJs6-Gradle-Platform-Versions 1.9.0 ou plus récent), c'est-à-dire toutes les ABI pour lesquelles le plugin est construit et non le split installé ; sans cette meta-data il revient aux ABI empaquetées dans les APK installés, et les constantes ABI écrites à la main sont supprimées
* `Amelioration` Le chargement des modules est le loader CommonJS / ESM natif de Node.js : require, require.resolve, require.cache, require.extensions, Module._resolveFilename, module.register, import(), import.meta et require(esm) sont natifs, et l'entrée s'exécute comme module principal de Node (require.main === module, __filename / process.argv[1] sont des realpaths) ; le runtime n'enregistre que des module.registerHooks servant les modules runtime autojs6:* et les shims de compatibilité (schéma autojs6: ; un paquet npm installé masque toujours le shim du même nom), la barrière de builtins au niveau de la requête, les sources de modules jointes à la requête / matérialisées par le provider / issues de l'instantané TypeScript et la source en ligne de l'entrée ; le linker vm.SourceTextModule, le resolver maison, la réécriture de import() dynamique et les gardes eval / Function disparaissent, et les clés de requête esmEnabled / dynamicImportEnabled n'ont plus d'effet
* `Amelioration` Les Workers natifs prennent en charge l’imbrication, MessagePort, stdio, argv, execArgv et les préchargements hérités; les limites du nombre de Workers et du délai de démarrage sont supprimées, resourceLimits fournit des valeurs par défaut modifiables et WorkerPool ne limite par défaut ni la file ni la durée des tâches; Inspector suit la requête et le build
* `Amelioration` autojs6:bridge.callAutoJs est disponible dans les Workers, même imbriqués, via les MessagePorts parents et conserve les permissions, erreurs, délais et annulations du broker hôte; worker-host-bridge montre la lecture des informations réelles de l’appareil hôte et les déclarations TypeScript couvrent cette API
* `Amelioration` Les points d’entrée et modules importés .ts / .mts / .cts nécessitent toujours le JavaScript produit par le Compiler hôte; la correspondance des instantanés et la compilation à la demande du provider v3 sont conservées. Les erreurs natives de Node remplacent les anciens codes AutoJs6 ESM et d’import dynamique.
* `Amelioration` Les scripts principaux et Workers chargent les addons natifs Android avec Node; process.dlopen et .node sont natifs, sans liste propre au plugin de signatures ou de hachages; native-addon fournit trois ABI alignées sur 16 KB et une compilation NDK/CMake hors ligne; les incompatibilités ABI ou fichiers invalides produisent des erreurs Node telles que ERR_DLOPEN_FAILED, sans NDK ni Python embarqués sur l'appareil
* `Amelioration` Inspector fonctionne dans les versions Debug et Release après autorisation explicite de l'hôte; inspector et inspector/promises conservent les modules natifs Node, avec Session dans les scripts et Workers, écoute sur 127.0.0.1 uniquement et sans attente bloquante; sans autorisation url() renvoie undefined et l'activation ainsi que la création de Session restent désactivées
* `Amelioration` install/update/remove de package_manager acceptent les spécifications npm et exécutent npm fourni dans le projet; npm.cli/exec/runScript/pack utilisent la CLI réelle, avec registry/proxy/cycle de vie selon npm et le .npmrc du projet, sortie en continu et codes d'erreur npm; les fichiers CLI sont préparés au premier appel et les requêtes objet conservent le contrat du stockage local de l'hôte
* `Amelioration` Démarrage des scripts accéléré en évitant les initialisations Web API inutiles et en activant par défaut le cache de compilation portable natif de Node pour les espaces de travail et les Workers; réutilisation entre copies et invalidation des sources modifiées par Node
* `Amelioration` Les métadonnées décrivent les fonctions implémentées sans états provisoires; les exemples UI précisent les services hôtes requis et les champs de marché de plugins et de mises à jour non planifiés sont retirés

# v1.5.7

###### 2026/10/05

* `Amelioration` Les icônes du centre de plugins utilisent les tailles, positions, images claires et sombres et fonds circulaires réglés dans Icon Studio, avec les sources et paramètres permettant de les reproduire
* `Amelioration` Les icônes des informations d'application Android utilisent les illustrations et les fonds clairs et sombres d'Icon Studio, en conservant les images transparentes du centre de plugins et les choix du lanceur

# v1.5.6

###### 2026/09/19

* `Ajout` Une erreur fatale Node.js dans un slot du runtime (tas JavaScript épuisé, vérification interne échouée) laisse désormais le rapport de diagnostic propre à Node dans le cache du plugin (crash/<executionId>.json, écrit avant l'abort ; aucun gestionnaire de signal n'est installé) : le résultat d'échec porte l'événement, les chiffres du tas, la pile JS et le chemin dans slotExit.crash et dans le message d'erreur (par exemple CRASH_NATIVE (SIGABRT; see the logcat tombstone; Node.js fatal error: Allocation failed - JavaScript heap out of memory; JS heap 61.9 MB used of 64.0 MB limit; report .../crash/<executionId>.json)), et getRuntimeInfo expose le rapport le plus récent en lastCrash même après un redémarrage du dispatcher ; la nouvelle option de requête maxOldGenerationSizeMb plafonne le tas JS d'une exécution (ancienne génération V8, en Mo), ce qui est aussi la façon dont le test de régression reproduit le plantage
* `Correction` Correction de la mort du slot du runtime par épuisement du tas V8 (signalée comme CRASH_NATIVE / SIGABRT) lors du require d'un gros module CommonJS : le masquage des commentaires et chaînes du chargeur concaténait caractère par caractère, si bien qu'un module de 22 MiB nécessitait environ 700 MB de tas ; il émet désormais des segments avec un résultat identique (environ 44 MB), et les analyses import / export de CommonJS sautent entre les candidats au lieu de tester chaque caractère
* `Correction` Avertissements de lecture SDK XML v4 avec AGP 9.1 et contrôles d'alignement natif des APK déclenchés par erreur lors de l'assemblage des tests unitaires JVM, avec les plugins de compilation partagés 1.8.3

# v1.5.5

###### 2026/09/18

* `Correction` La version et l'empreinte du catalogue de capacités rapportées par runtimeInfo dérivent désormais du runtime kit, corrigeant les anciennes valeurs 1.5.0 encore rapportées par 1.5.4
* `Correction` worker_threads accepte new Worker(code, { eval: true }) comme Node au lieu de traiter le code comme un chemin de script
* `Amelioration` La route de compilation TypeScript de l'hôte devient stable dans le catalogue de capacités et les métadonnées retirées de legacy stripping sont supprimées; le catalogue de cycle de vie ne liste que les modes d'exécution exécutables, en retirant la surface packaged_long_running et les noms réservés node_sandboxed / worker_computation; les métadonnées de transport, d'admission et d'annulation correspondent au runtime réel
* `Amelioration` Les diagnostics autojs6:profile décrivent le runtime réel au lieu des marqueurs historiques partial / reserved / deferred : accès aux fichiers borné par Android, sous-ensemble process, canaux worker, pool de processus et décisions WASI / native addon
* `Amelioration` Audit des exemples : packaged-esm, packaged-dynamic-import, require-esm, wasm-basic, wasm-plugin et desktop-parity-suite passent en stable ; les deux suites de parité exécutent réellement leurs extraits au lieu d'imprimer le texte du catalogue ; compile-cache est marqué non applicable et l'exemple package-install, purement métadonnées, est supprimé
* `Amelioration` Le chargement des modules suit l'accès aux fichiers Android comme Node : require, import et Worker acceptent les chemins absolus, les cibles dans les répertoires parents et les URL file: (/proc, /sys et /dev restent refusés) ; la recherche node_modules reste ancrée à l'espace de travail
* `Amelioration` Les messages Worker et les observateurs fs suivent les limites natives de Node : les plafonds de 64 Ko par message et 32 en file, ainsi que les quotas de 16 observateurs / 64 événements par seconde, sont supprimés ; seule la mémoire Android les borne
* `Amelioration` Dans les workers, process.exit() termine uniquement le thread du worker comme dans Node et process.getBuiltinModule() suit la liste des builtins autorisés du worker au lieu d'être désactivé
* `Amelioration` Les workers résolvent les spécificateurs de paquet nus via le node_modules de l'espace de travail comme dans Node (conditions exports, main, index, auto-référence) au lieu de les refuser
* `Amelioration` L'import() dynamique dans les workers passe par le chargeur ESM partiel du worker (chemins locaux, URL file:, paquets de l'espace de travail, builtins autorisés, with { type: "json" }) au lieu d'être refusé
* `Amelioration` L'exemple host-events passe en stable après la validation manuelle de la touche physique et de l'accès aux notifications
* `Amelioration` L'exemple scheduled-node-task affiche sa politique de cycle de vie et peut conserver la tâche planifiée pour une exécution réelle de WorkManager ; le mode scheduled obtient une régression côté plugin
* `Amelioration` Le mode d'exécution scheduled passe à available dans le catalogue de capacités après une exécution réelle du runner planifié WorkManager de l'hôte via le plugin
* `Amelioration` media.play() renvoie une session de lecture (pause/resume/seekTo/stop/status) via le service musical de scripts de l'hôte, et le nouveau module media_store expose un accès délimité à MediaStore (capabilities/query/get/insert/update/delete/scanFile/exportFile) protégé par les capacités media.playback / media.library / media.library.mutate ; autojs6:compat.media gagne les alias de style Rhino playMusic ; les deux nécessitent la version d'hôte correspondante
* `Amelioration` Les exemples media-playback / media-library passent en stable après l'acceptation manuelle avec les fournisseurs média de l'hôte fusionnés ; l'instantané 1.5.5 du catalogue de capacités est publié sous releases/nodejs-capability-catalog et la tâche d'alignement avec l'hôte le référence désormais
* `Amelioration` L'enveloppe fs abandonne ses propres restrictions d'options : les options fs / fd hérité / flags des flux, watch({ recursive: true }), les filtres cp asynchrones (cpSync conserve ERR_INVALID_RETURN_VALUE de Node), les motifs glob absolus / de répertoire parent / '!' littéral avec tableaux exclude, type / encoding de readableWebStream et les constructeurs Stats / Dirent / Dir suivent désormais Node 24 natif ; filesystemProfile.advancedApis.recursiveWatch signale native
* `Amelioration` readdir / opendir récursifs deviennent natifs (fin du plafond de 4096 entrées et de la vérification realpath par entrée ; readdir('/') liste les noms proc/sys/dev comme Node), readlink / chmod / chown / utimes acceptent les chemins absolus et chmod suit les liens symboliques, et les erreurs de politique fs se réduisent à ERR_AUTOJS6_FS_NUL_BYTE / ERR_AUTOJS6_FS_PATH_ESCAPE (limite dure, partagée avec le chargeur) / ERR_AUTOJS6_FS_SCOPED_PATH tandis que les échecs fs ordinaires ne gardent que leur code Node
* `Amelioration` le runtime abandonne ses propres budgets de sources de modules (16 MiB par module, 64 MiB au total, 8192 modules, nombre de requêtes au provider), une entrée CommonJS reçoit des __filename / require.main.filename / process.argv[1] absolus comme dans Node avec require.main.id '.', et fs.mkdtemp* devient natif : il renvoie le préfixe tel qu'écrit par l'appelant plus le suffixe dans l'encodage demandé et ne rejette plus un répertoire parent qui est un lien symbolique
* `Amelioration` node:sqlite confie les opérations de fichiers du SQL à SQLite natif : ATTACH avec un nom de fichier littéral (y compris les URI file:) est vérifié par l'autorisateur SQLite contre la limite /proc, /sys, /dev au lieu d'analyser le texte SQL, les cibles de VACUUM INTO passent la même vérification via l'ATTACH interne de SQLite, les PRAGMA de répertoire ne sont plus interceptés, les chaînes URI file: et la base temporaire vide s'ouvrent, et setAuthorizer() se compose avec cette vérification (seul ATTACH avec un nom de fichier lié ou calculé reste refusé)
* `Amelioration` Les quotas du pont sont confiés à l'hôte : les appels au-delà de la fenêtre maxPendingBridgeCalls de autojs6:bridge-limits attendent désormais dans l'ordre d'arrivée au lieu d'échouer avec ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT, le runtime ne plafonne plus lui-même le nombre de handles d'image, de requêtes fetch contrôlées simultanées ni de connexions WebSocket contrôlées (le broker de l'hôte continue d'appliquer sa politique), et require('fetch').policy.maxConcurrentRequests / require('websocket').policy.maxConnections sont retirés
* `Amelioration` Les façades pontées fetch / WebSocket / axios confient leurs plafonds à l'hôte : délais, taille de réponse, nombre de redirections, tailles de message et de file et méthode HTTP sont transmis au fournisseur de l'hôte sans écrêtage (sa propre politique s'applique), le runtime suit jusqu'à 20 redirections comme Node, et les champs hard*/tailles par défaut retirés de policy sont remplacés par limitsEnforcedBy
* `Amelioration` opendir renvoie le fs.Dir paresseux natif de Node (bufferSize, encoding et recursive vont à l'opendir natif, ENOENT / ENOTDIR / ERR_DIR_CLOSED sont les erreurs de Node ; seuls dir.path et parentPath gardent l'écriture de l'appelant), et le garde-fou du runtime contre la suppression de la racine d'accès au système de fichiers est retiré : rm / rmdir de la racine relèvent de Node et d'Android comme tout autre chemin (les codes de politique fs se limitent à FS_NUL_BYTE et FS_PATH_ESCAPE)
* `Amelioration` Le transport du provider hôte adopte les tailles par source / totale / nombre de requêtes que l'hôte annonce via getNativeDiagnostics() (les valeurs intégrées 16 MiB / 64 MiB / 139264 ne servent que de repli), les corps de réponse du fetch relayé arrivent par descripteur de fichier (bodyTransport "pfd") et ne sont donc bornés que par la politique maxResponseBytes de l'hôte et non par la taille de transaction Binder, et une réponse de l'hôte dépassant la taille de transaction Binder est signalée aussitôt par ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED (branche hôte node-m20-2-binder-body-pfd) au lieu d'un délai d'attente du pont
* `Amelioration` Les corps de requête du fetch relayé et les messages WebSocket de plus de 256 Kio parviennent désormais à l'hôte par un descripteur de fichier en lecture seule (bodyTransport / messageTransport "pfd") au lieu d'un JSON base64 en ligne, sur les hôtes annonçant bridgeRequestBinaryTransport=pfd (branche hôte node-m20-2-binder-body-pfd), de sorte que les envois ne sont bornés que par la politique de requête de l'hôte (64 Mio) et maxMessageBytes et non par la taille de transaction Binder
* `Amelioration` Les réponses du fetch contrôlé exposent désormais l'URL finale du fournisseur via Response.url (ResponseInit ne porte pas d'url, la valeur était donc toujours une chaîne vide)
* `Amelioration` L'interopérabilité Java transmet désormais chaque appel à la liste blanche déclarative de l'hôte (classe → constructeurs, méthodes statiques et d'instance, champs ; l'hôte les exécute par réflexion avec des primitives JSON et des handles d'objets), le runtime abandonne sa propre table de classes et relit celle publiée par l'hôte comme java.policy, getStatic() / describe() sont ajoutés et les exceptions levées par le membre lui-même sont signalées par ERR_AUTOJS6_JAVA_CALL_FAILED
* `Amelioration` La priorité npm sur les modules du runtime se limite désormais aux modules qui remplacent de vrais paquets npm (axios, colors, mime, nanoid, opencc, undici) : un paquet homonyme dans node_modules ne remplace plus les façades java, fetch, websocket, device ni les autres façades AutoJs6, require.resolve suit la même règle que require, tout nom de module du runtime peut être importé depuis ESM, autojs6:profile publie la règle sous moduleResolutionProfile et le proxy Packages de Rhino gagne getStatic() / describe()
* `Amelioration` Lorsqu'un processus de slot du runtime meurt au milieu d'un script (tué par le low-memory killer, plantage natif, kill direct), le résultat d'échec rapporte désormais l'enregistrement de sortie du système au lieu d'un simple DeadObjectException : le message est par exemple LOW_MEMORY (killed by the system low-memory killer; rss 2.6 GB) ou CRASH_NATIVE (SIGABRT; see the logcat tombstone), le résultat contient slotExit et getRuntimeInfo contient lastSlotExit (Android 11+ ; les systèmes plus anciens indiquent que la raison n'est pas disponible)

# v1.5.4

###### 2026/09/17

* `Correction` L'exécution intégrée n'affiche plus les avis ExperimentalWarning; les événements warning, avertissements ordinaires, dépréciations et erreurs restent disponibles. La stabilité des API Node et les valeurs par défaut du terminal sont inchangées
* `Amelioration` Les flux de fichiers, les flux gzip/deflate/Brotli et l'exécution VM de base sont stables; le Debug Inspector explicitement activé est stable dans son périmètre localhost

# v1.5.3

###### 2026/09/16

* `Amelioration` Autorisation du réseau local sous Android 17 intégrée au parcours activation et aux paramètres du plugin, sans page du lanceur; sans autorisation, le plugin reste désactivé et le démarrage automatique est silencieux
* `Amelioration` Cibler Android 17 (SDK 37) avec des autorisations réseau local propres au plugin et une aide à la récupération

# v1.5.2

###### 2026/09/15

* `Amelioration` compileSdk passe à 37 (Android 17) ; targetSdk reste à 36 jusqu'à la vérification du comportement dépendant de la cible

# v1.5.1

###### 2026/09/15

* `Correction` Le texte des erreurs fatales et des avertissements de Node est écrit sur le vrai stderr sous Android en plus de logcat, de sorte qu'un terminal affiche les exceptions non interceptées au lieu de se terminer silencieusement
* `Amelioration` `libnode.so` reconstruit avec `--with-intl=small-icu` : `Intl` et les échappements de propriétés Unicode (`\p{...}`) dans les expressions régulières sont disponibles avec les seules données de locale anglaises (`NODE_ICU_DATA` accepte un fichier de données ICU complet), ce qui permet à corepack d'exécuter pnpm 11 et Yarn Berry dans le terminal AutoJs6

# v1.5.0

###### 2026/09/14

* `Ajout` Lanceur de terminal multi-appel `libnodexe.so` (node / npm / npx / corepack / yarn / pnpm) empaqueté pour chaque ABI avec `DT_RUNPATH $ORIGIN` et un alignement de pages de 16 KB
* `Ajout` Archive npm 11.19.0 et corepack 0.36.0 issue de la distribution officielle Node.js 24.21.0, déclarée via les meta-data manifest `NODE_CLI_*` (schema 1) et reflétée dans runtimeInfo / PluginInfo en tant que capacité `nodeCli`

# v1.4.2

###### 2026/09/13

* `Correction` Indiquer uniquement les ABI natives présentes dans l’APK installé
* `Correction` Utiliser des dates de compilation en anglais indépendamment de la langue de la machine
* `Correction` Métadonnées de version cohérentes dans les paquets et les archives de publication
* `Correction` Compatibilité des fichiers de travail sous Android 7 en conservant l'isolation des descripteurs

# v1.4.1

###### 2026/09/13

* `Amelioration` Vérification à la compilation de l'alignement des pages de 16 KB des bibliothèques natives 64 bits, avec contrôle du contrat manifest et rapports JSON
* `Amelioration` Harmonisation de l'activation, des métadonnées, de la documentation traduite et de la collecte des APK signés

# v1.4.0

###### 2026/09/10

* `Ajout` Les requêtes MediaInfo prennent en charge streamNumber à partir de 0, countGet et infoKind pour les unités, descriptions et noms lisibles; Rhino et Node conservent TEXT sur le premier flux par défaut et négocient les capacités du plugin
* `Correction` Les chemins MediaInfo et image acceptent les chemins absolus, les dossiers parents et les noms valides; les enregistrements suivent les mêmes droits Android avec un hôte mis à jour
* `Correction` Les erreurs de capacité du pont indiquent les déclarations node.permissions manquantes sans exiger le profil pro_compat_opt_in réservé au diagnostic
* `Correction` Le validateur ne rejette plus les chemins fs absolus ou les dossiers parents avec FS_OUTSIDE_SCOPE; Android détermine l’accès réel aux fichiers
* `Amelioration` Projets autonomes pour les événements Android et un enregistrement audio de trois secondes, avec déclarations et étapes de validation manuelle pour la capture, l'OCR, les touches physiques et MediaInfo
* `Amelioration` La recherche dans les captures, l'OCR et l'enregistrement AAC de trois secondes ont passé la validation manuelle sur appareil; les exemples et extraits de parité Pro utilisant les mêmes appels sont stables
* `Amelioration` L’exemple de validation des événements indique de désactiver temporairement le raccourci d’arrêt par volume haut; l’hôte mis à jour lit node.timeoutMs dans project.json pour permettre les attentes supérieures à cinq secondes

# v1.3.0

###### 2026/09/09

* `Ajout` Les abonnements du pont Node.js transmettent les événements des capteurs, WebSocket, interfaces, fenêtres flottantes et entrées via les callbacks existants, avec on/once/off, files bornées et compatibilité drainEvents
* `Ajout` Option idleExitMs pour arrêter le processus Node.js inactif et reconnecter le script suivant, avec diagnostic idleForMs et maintien en mémoire par défaut
* `Ajout` Les objets globaux fetch, Request, Response, Headers, FormData et WebSocket utilisent les API Web natives de Node; autojs6:fetch et autojs6:websocket conservent la pile réseau hôte
* `Ajout` Ajout de node:sqlite natif avec contrôle des chemins, CRUD, transactions et sauvegardes; reporters natifs node:test et exemple exécutable, avec zod, cheerio, date-fns, mqtt et ws dans le corpus npm hors ligne
* `Ajout` Entrée console native avec process.stdin / readline et messages JSON par exécution via autojs6:host; transaction postMessage v3 compatible avec les anciens hôtes
* `Ajout` Les sessions de capture Node.js utilisent le consentement Android et le service de premier plan existant, avec des handles d’image, la sauvegarde PNG/JPEG/WebP et la libération à l’arrêt ou à la fin du script
* `Ajout` Les handles d’image Node.js prennent en charge le découpage, le redimensionnement, les niveaux de gris, le seuillage et la recherche de modèles ou de couleurs via le moteur hôte, avec des images indépendantes et leur libération en fin d’exécution
* `Ajout` Node.js image.toBytes transfère les pixels PNG ou RGBA par descripteurs de fichiers vers des Buffer natifs, via JNI ou le pont fichier, et libère les pièces jointes après usage, expiration ou fin d’exécution
* `Ajout` Les API Node device exposent les informations actuelles du système, de l’écran, de la batterie et de la mémoire, le réglage de luminosité et le maintien temporaire de l’écran allumé; media règle le volume selon les autorisations Android
* `Ajout` autojs6:events observe les notifications Android, les Toast externes, les touches d’accessibilité et les événements écran ou batterie par callbacks, avec autorisations explicites et nettoyage automatique; events natif de Node reste compatible
* `Ajout` Node app prend en charge les services Android, les broadcasts et la recherche des applications installées; dialogs propose la saisie, les choix et les fenêtres de progression fermées avec le script, et keys expose les actions système d’accessibilité
* `Ajout` Node recorder prend en charge l’enregistrement AAC avec autorisation du microphone, notification, limite de durée et arrêt avec le script; ui.overlay permet la mise à jour des propriétés, le déplacement et les événements transmis
* `Ajout` Les scripts Node peuvent s’exécuter dans deux processus indépendants avec une file FIFO partagée et un routage des annulations et des entrées par exécution
* `Correction` Correction de l’accumulation des requêtes et réponses du pont dans les scripts résidents : suppression des requêtes terminées et conservation des 32 dernières réponses avec une taille de diagnostic limitée
* `Correction` Correction des résultats de succès prématurés perdant les erreurs asynchrones natives et les codes de sortie tardifs; fin alignée sur la sortie finale de la boucle Node
* `Correction` Les URL de clés OpenSSL STORE contournaient les restrictions du système de fichiers (lire les octets de la clé avec node:fs)
* `Amelioration` Réduction de la latence du pont grâce au transport JNI/Binder par défaut et aux réponses via la boucle événementielle Node, avec repli sur fichiers et limites des appels en attente
* `Amelioration` Restauration des exports natifs Node.js pour stream, crypto, timers, util, node:test et les modules associés, avec maintien des limites du système de fichiers et des répertoires hôtes
* `Amelioration` Les workers natifs suivent le parallélisme CPU (huit maximum), les réglages réseau et fichiers de chaque exécution et les plafonds de ressources par requête; aucun délai de tâche de pool par défaut, avec de vrais exemples CPU et WASM
* `Amelioration` WASI natif reste désactivé pour préserver les limites du système de fichiers; suppression des deux exemples WASI désactivés, avec WebAssembly et les workers WASM toujours disponibles
* `Amelioration` Les exemples OCR demandent le consentement Android et reconnaissent de vraies images; les plugins OCR ou codes-barres indisponibles renvoient une erreur unavailable lisible, et les échecs de reconnaissance restent des erreurs
* `Amelioration` Les scripts Node prennent en charge un démarrage asynchrone négocié, libèrent les threads Binder pendant les longues exécutions et renvoient les modifications de l’espace de travail à la fin, avec compatibilité des anciens hôtes synchrones
* `Dependance` Mise à jour de Node.js 24.5.0 → 24.21.0 avec des bibliothèques Android compilées depuis les sources pour les trois ABI

# v1.2.0

###### 2026/08/29

* `Ajout` Ajout de `capabilities()` à la façade `mediainfo` et de la sélection explicite des snapshots v1/v2 du plugin dans son entrée appelable et `read()`; l'omission du schéma continue de renvoyer le snapshot Node v1 existant appartenant à l'hôte
* `Ajout` Ajout du module-source provider v3 pour compiler à la demande les fichiers `.ts/.mts/.cts` créés pendant l'exécution via des PFD bornés par octets et SHA-256, avec un budget de compilation indépendant de 30 s, le refus stable des sorties de chemin, liens symboliques et ambiguïtés, ainsi que les diagnostics TypeScript et la remise en correspondance Source Map de l'hôte
* `Ajout` Activation d'un accès au système de fichiers comparable au bureau dans les limites des autorisations Android, avec refus permanent de `/proc`, `/sys` et `/dev`
* `Ajout` Ajout de `accessibility.swipe` et `accessibility.gesture` derrière la capacité dédiée `accessibility.gesture`
* `Ajout` Ajout d’un délai maximal couvrant l’attente et l’exécution des scripts, avec l’erreur `ERR_AUTOJS6_SCRIPT_TIMEOUT`; sans délai défini, les scripts peuvent toujours s’exécuter indéfiniment
* `Ajout` Activation par défaut de `dgram` (UDP) et `http2`, avec une erreur explicite de désactivation pour `trace_events`
* `Ajout` Ajout du débogage local `inspector`, activé explicitement dans les versions Debug, avec écoute uniquement sur localhost et connexion via `adb forward`
* `Ajout` Ajout d’une activation sans interface protégée par la permission du plugin hôte, des descriptions du centre de plugins et désactivation de la sauvegarde des données
* `Correction` Échec fermé du TypeScript brut sans sortie de compilation fournie par l'hôte, mappage des imports dynamiques de snapshot et normalisation des piles générées/importées
* `Correction` Remplacement de l'adaptateur ESM partiel basé sur des snapshots par le linker natif V8, corrigeant les exports mutables non mis à jour dans les réexports cycliques
* `Correction` Correction des imports ESM des façades de compatibilité AutoJs6 et de la détection de suffixes TypeScript inexistants, tout en préservant la priorité des paquets npm installés
* `Amelioration` Suppression du fallback legacy d'effacement TypeScript fondé sur des regex et de son commutateur de requête; les `.ts/.mts/.cts` bruts exigent désormais toujours la sortie du compilateur hôte
* `Amelioration` Alignement du contrat v2 hôte/plugin, des manifestes de capacités et de la frontière de responsabilité du runtime plugin-only
* `Amelioration` Centralisation dans le dépôt du plugin des exemples Node.js, des déclarations TypeScript, de l'assistant de projet, des valeurs par défaut du runtime et des contrôles d'alignement avec l'hôte, avec suppression des options Gradle et des ressources de développement dupliquées côté hôte
* `Amelioration` Extension des tests npm à 15 paquets, avec axios, express et les paquets ESM-only nanoid, p-limit et yocto-queue
* `Amelioration` Le champ de requête `executionMode` fait désormais autorité pour le mode de cycle de vie; le champ sans effet `runtimeAdapter` est obsolète
* `Amelioration` Suppression de dix anciens exemples affichant uniquement des états fixes et indication dans les types de l’absence de fournisseurs hôtes pour la capture d’écran, l’analyse d’images et l’enregistrement audio

# v1.1.0

###### 2026/08/18

* `Ajout` Ajout du flux stdout/stderr en direct et de l'annulation coopérative via `node::Stop`
* `Ajout` Remplacement du rejet BUSY par une file série bornée à trois attentes et ajout du cycle de vie des scripts résidents de longue durée
* `Ajout` Activation par défaut des modules réseau Node natifs, de `worker_threads` et de `child_process`, avec validation de dix paquets npm JavaScript purs courants
* `Amelioration` Ajout des espaces de travail direct-run et de la négociation tolérante v1..v2 du provider de sources, avec codes d'erreur concis et piles JavaScript

# v1.0.0

###### 2026/07/18

* `Ajout` Ajout du service de plugin runtime Node.js avec ID de plugin `nodejs`, moteur `nodejs` et slot de runtime `node24_5`
* `Ajout` Fourniture du runtime natif Node.js 24.5.0 via `libnode.so` et `libautojs6-node.so`
* `Ajout` Execution du runtime Node.js dans un processus persistant independant qui reutilise l'etat Node/V8 global au processus tout en creant un isolate et un Environment neufs pour chaque execution
* `Ajout` Ajout de la decouverte des informations du plugin via `org.autojs.plugin.INFO` et de l'appel du runtime via `org.autojs.plugin.nodejs.RUNTIME`
* `Ajout` Prise en charge du code CommonJS/ESM, des sources de modules, du repertoire de travail, de la racine de bac a sable, des variables d'environnement, des resultats stdout/stderr et du prechauffage du runtime
* `Ajout` Prise en charge du transport d'archive d'espace de travail v2 limite a la requete, avec mappage explicite des entrees, execution dans un espace prive du plugin, reecriture des sorties et manifestes tombstone de suppression, sans analyser le sandbox hote
* `Ajout` Admission d'une seule execution active sans file, avec contre-pression `ERR_AUTOJS6_NODE_PLUGIN_BUSY` et annulation par redemarrage du processus
* `Ajout` Ajout de l'agent de capacites hote et du live bridge avec des modules de runtime comme `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config` et `autojs6:bridge-permissions`
* `Ajout` Ajout de builds APK separes par ABI pour `arm64-v8a`, `armeabi-v7a`, `x86_64` et un APK `universal`
* `Ajout` `libc++_shared.so` empaquete avec les bibliotheques du runtime Node.js dans les sorties APK separees et `universal`
* `Ajout` Ajout des projets `sample/nodejs`, d'un outil de diagnostic du resolveur Node et d'outils de verification du plan de build du runtime
* `Ajout` Ajout des metadonnees du plugin, des instructions d'utilisation, du README et des ressources CHANGELOG localisees en espagnol, francais, russe, arabe, japonais, coreen, anglais, chinois simplifie, chinois traditionnel de Hong Kong et chinois traditionnel de Taiwan
* `Correction` L'annulation par redemarrage du processus pouvait valider un instantane partiel de l'espace de travail pendant le recyclage du processus d'execution
* `Correction` Les descripteurs de fichier du transport d'archive d'espace de travail pouvaient fuir lors d'un echec de validation du contrat de requete ou de materialisation de l'espace de travail, car leur propriete n'etait pas finalisee sur tous les chemins de sortie
* `Amelioration` Metadonnees et diagnostics du contrat R5 pour ABI/capacites, etat du runtime persistant, admission, annulation et attribution au processus independant
* `Amelioration` Ajout de diagnostics monotones par phase pour la construction de la source d'execution, le bootstrap, l'execution du script, la creation et la recuperation du resultat et le nettoyage par execution, avec distinction des etats ignore et non applicable
