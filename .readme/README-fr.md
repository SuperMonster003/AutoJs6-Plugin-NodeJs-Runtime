<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>Plugin de runtime natif Node.js 26.13.0 pour AutoJs6</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### Langues

******

Le README.md actuel prend en charge les langues suivantes:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- Français [fr] # actuel
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### Introduction

******

Le plugin AutoJs6 Node.js Runtime fournit a AutoJs6 un runtime natif Node.js 26.13.0 embarque pour les scripts Node.js et les taches de runtime de plugins. Sous Android 17 ou version ultérieure, autorisez les appareils à proximité avant de permettre ce plugin dans le centre de plugins AutoJs6. Cette autorisation se gère aussi dans les paramètres du plugin. Sans autorisation, le plugin reste désactivé et le démarrage automatique est ignoré sans message. Cette autorisation appartient au plugin et est indépendante de celle de AutoJs6.

******

### Fonctionnalites

******

- Fournit le service de plugin `nodejs` avec l'ID de plugin `nodejs` et le moteur `nodejs`.
- Expose l'execution synchrone de scripts et le prechauffage du runtime a l'hote via `org.autojs.plugin.nodejs.RUNTIME`.
- Ajout d’un délai maximal couvrant l’attente et l’exécution des scripts, avec l’erreur `ERR_AUTOJS6_SCRIPT_TIMEOUT`; sans délai défini, les scripts peuvent toujours s’exécuter indéfiniment
- Renvoie chaque module intégré de Node.js tel que Node l'exporte, directement depuis l'inventaire `module.builtinModules` de Node (`dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` et les autres) ; seuls `worker_threads`, `child_process`, `inspector` et les modules réseau bruts conservent un verrou au niveau de la requête (depuis 1.6.0).
- Débogage Inspector local dans Debug et Release sur demande explicite de l'hôte, via localhost et transfert ADB
- Prend en charge le code CommonJS/ESM, les sources de modules, le repertoire de travail, la racine de bac a sable, les variables d'environnement et les resultats stdout/stderr.
- Exécute les modules via les loaders CommonJS / ESM natifs de Node.js (`require`, `import()`, `import.meta`, `require(esm)`, exports / imports de paquets sont natifs) ; le runtime n'enregistre que des `module.registerHooks` pour les modules runtime `autojs6:*`, les sources de modules fournies par l'hôte et la barrière de builtins au niveau de la requête (depuis 1.6.0).
- Utilise le module fs natif de Node.js ; l'accessibilité des fichiers dépend uniquement des permissions Android de l'application du plugin, sans refus de `/proc`, `/sys` ou `/dev` propre au runtime (depuis 1.6.0).
- Exécute la sortie TypeScript fournie par l'hôte et peut demander une compilation provider-v3 pour les `.ts`/`.mts`/`.cts` de projet créés pendant l'exécution; l'envoi brut direct échoue toujours de façon fermée, sans fallback d'effacement ni commutateur de compatibilité.
- Fournit un agent de capacites hote et un live bridge avec des modules de runtime comme `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config` et `autojs6:bridge-permissions`.
- Inclut les projets `sample/nodejs` et l'inventaire des capacités API hôte `docs/HOST-API.md`.
- Les metadonnees du plugin, les instructions d'utilisation, le README et le CHANGELOG sont localises en espagnol, francais, russe, arabe, japonais, coreen, anglais, chinois simplifie, chinois traditionnel de Hong Kong et chinois traditionnel de Taiwan.
- Fournit le lanceur de terminal multi-appel `libnodexe.so` et une archive npm / corepack déclarés via les meta-data manifest `NODE_CLI_*`, afin que le terminal AutoJs6 (hôte 6.8.0+) puisse exécuter `node`, `npm`, `npx`, `corepack`, `yarn` et `pnpm` dans un shell sous son propre uid.
- La page de réglages du plugin permet de choisir 1-8 exécutions simultanées (2 par défaut) et une limite de file (illimitée par défaut); les scripts excédentaires attendent en FIFO, les changements préservent les tâches acceptées et idleExitMs libère les processus inactifs
- Démarrage des scripts accéléré en évitant les initialisations Web API inutiles et en activant par défaut le cache de compilation portable natif de Node pour les espaces de travail et les Workers; réutilisation entre copies et invalidation des sources modifiées par Node
- API hôtes database/sqlite pour Bun et les Workers Node.js, avec requêtes paramétrées, transactions et persistance.
- Mesures et abonnements aux capteurs pour Bun et les Workers Node.js, avec annulation et libération automatique des écouteurs.
- Shell hôte avec flux, autorisation Shizuku et nettoyage des processus pour Bun, Node.js et les Workers.

******

### Utilisation

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

Installez et activez le plugin dans le centre de plugins AutoJs6, puis demarrez les scripts Node.js avec la directive `"nodejs";`. D'autres exemples sont disponibles dans `sample/nodejs`.

******

### Démarrage rapide

******

- **Installation** — Téléchargez l'APK correspondant à votre ABI depuis [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) (choisissez `universal` en cas de doute) et installez-le, ou compilez localement avec `.\gradlew.bat :app:assembleDebug` puis installez depuis `app/build/outputs/apk/debug/`. Activez ensuite ce plugin dans le centre de plugins AutoJs6. Sous Android 11+, accordez au plugin l'accès à tous les fichiers si les scripts utilisent le stockage partagé; sans cette autorisation, `EACCES` est attendu.
- **Exécution** — Créez un script dans l'éditeur AutoJs6 dont la première ligne est `"nodejs";` et écrivez le reste comme du Node.js de bureau (CommonJS/ESM, paquets npm JS purs et modules réseau intégrés pris en charge). Lancez : la sortie s'affiche en direct et le script peut être arrêté à tout moment. Les fichiers `.ts`/`.mts`/`.cts` bruts doivent actuellement être compilés en JavaScript par l'hôte; le plugin n'intègre pas `tsc`.
- **En cas d'erreur** — Les échecs de script affichent la pile JS et un code d'erreur d'une ligne (par exemple `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`) dans la console ; pour plus de détails, consultez le journal du processus du plugin avec `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin`. La disponibilité des API hôte est documentée dans `docs/HOST-API.md`.

******

### Profil Du Runtime

******

- Slot de runtime: `node26_13`.
- ID de plugin: `nodejs`, moteur: `nodejs`.
- Action du service runtime: `org.autojs.plugin.nodejs.RUNTIME`.
- Bibliotheques natives de runtime: `libnode.so`, `libautojs6-node.so` et `libnodexe.so`.
- Intl : ICU 78 avec les données régionales complètes (`--with-intl=full-icu` depuis 1.6.0 ; de 1.5.1 à 1.5.7, small-icu en anglais uniquement) ; `Intl`, le formatage régional, les échappements de propriétés Unicode dans les expressions régulières et la sortie d'erreur de Node sur stderr correspondent au Node de bureau, sans `NODE_ICU_DATA`.
- Temporal : depuis 2.0.0, l'objet global `Temporal` intégré à Node.js 26 gère dates, heures, fuseaux horaires et calendriers sans bibliothèque supplémentaire.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64` et `universal`.
- Système de fichiers : module fs natif de Node.js ; tout chemin de l'appareil autorisé par les permissions Android est accessible et le runtime ne conserve aucun refus propre.
- TypeScript : accepte la sortie de l'hôte, applique les instantanés précompilés et peut demander une compilation provider v3 ; les modules TypeScript bruts sur disque se chargent via la suppression de types native de Node, tandis qu'une entrée TypeScript brute envoyée directement renvoie toujours `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM : loader natif de Node.js avec `module.registerHooks` ; liaisons vivantes, dépendances cycliques, `import.meta`, URL `data:` et `require(esm)` comme sur le bureau.
- Capacites: execution synchrone de scripts, bundle transport, runtime natif embarque, agent de capacites hote, host capability live bridge.
- Les flux de fichiers, les flux gzip/deflate/Brotli et l'exécution VM de base sont stables; le Inspector (Debug/Release) explicitement activé est stable dans son périmètre localhost.
- L'exécution intégrée n'affiche plus les avis ExperimentalWarning; les événements warning, avertissements ordinaires, dépréciations et erreurs restent disponibles. La stabilité des API Node et les valeurs par défaut du terminal sont inchangées.
- Les Workers natifs prennent en charge l’imbrication, MessagePort, stdio, argv, execArgv et les préchargements hérités; les limites du nombre de Workers et du délai de démarrage sont supprimées, resourceLimits fournit des valeurs par défaut modifiables et WorkerPool ne limite par défaut ni la file ni la durée des tâches; Inspector suit la requête et le build
- Les scripts principaux et Workers chargent les addons natifs Android avec Node; process.dlopen et .node sont natifs, sans liste propre au plugin de signatures ou de hachages; native-addon fournit trois ABI alignées sur 16 KB et une compilation NDK/CMake hors ligne; les incompatibilités ABI ou fichiers invalides produisent des erreurs Node telles que ERR_DLOPEN_FAILED, sans NDK ni Python embarqués sur l'appareil
- Inspector fonctionne dans les versions Debug et Release après autorisation explicite de l'hôte; inspector et inspector/promises conservent les modules natifs Node, avec Session dans les scripts et Workers, écoute sur 127.0.0.1 uniquement et sans attente bloquante; sans autorisation url() renvoie undefined et l'activation ainsi que la création de Session restent désactivées
- install/update/remove de package_manager acceptent les spécifications npm et exécutent npm fourni dans le projet; npm.cli/exec/runScript/pack utilisent la CLI réelle, avec registry/proxy/cycle de vie selon npm et le .npmrc du projet, sortie en continu et codes d'erreur npm; les fichiers CLI sont préparés au premier appel et les requêtes objet conservent le contrat du stockage local de l'hôte
- Branche Node.js 24 : le code source du plugin 1.x (Node.js 24.21.0) se trouve sur la branche `release/1.x`. Le projet n'est plus maintenu ; ni la 1.x ni la 2.x ne recevront de mises à jour.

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

##### Pour plus d'historique des versions

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-fr.md)

******

### Build

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Build Release:

```powershell
.\gradlew.bat :app:assembleRelease
```

Les parametres de build viennent de `version.properties`, le SDK minimal actuel est 24 et le SDK cible est 37.

La bibliothèque d'exécution Node.js `libnode.so` (une par ABI) n'est pas stockée dans Git. Elle est publiée sous forme d'archives gzip (`.so.gz`) dans la Release GitHub [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), et les noms de fichiers, tailles et empreintes SHA-256 des archives et des fichiers décompressés figurent dans `app/libnode.lock.json`.

- Téléchargement automatique : avant le build natif, la tâche Gradle `:app:prepareNodeLibraries` vérifie `app/src/main/jniLibs/<abi>/libnode.so`. Pour un fichier absent ou dont l'empreinte SHA-256 ne correspond pas, elle télécharge l'archive depuis cette Release, la vérifie, la décompresse puis vérifie le résultat, et le build échoue si une empreinte ne correspond pas. Des fichiers conformes ne nécessitent aucun accès réseau.
- Placement manuel : si le build n'a pas accès au réseau, téléchargez le fichier `.so.gz` de chaque ABI depuis cette Release, décompressez-le, renommez-le en `libnode.so` et placez-le dans `app/src/main/jniLibs/<abi>/` ; le build le vérifie de la même façon.
- Autres emplacements de téléchargement : indiquez avec la propriété Gradle `-Pautojs6.libnode.baseUrl=<url>` ou la variable d'environnement `AUTOJS6_LIBNODE_BASE_URL` un répertoire contenant ces archives sous leurs noms de la Release ; les adresses `https://`, `http://` et `file:///` sont prises en charge.

******

### Structure Des Ressources

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` contient les descriptions localisees du plugin; `plugin_instruction.md` contient les instructions d'utilisation affichees par l'hote. Les fichiers README et CHANGELOG sont generes depuis des sources JSON par `.python/generate_markdown.py`.

******

### Liens

******

- Documentation AutoJs6: https://supermonster003.github.io/AutoJs6-Documentation
- Projet officiel Node.js: https://github.com/nodejs/node
- Plan de build du runtime Node.js: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
