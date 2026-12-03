AutoJs6 Node.js Runtime fournit un environnement d'exécution Node.js 26 à AutoJs6: les scripts qui commencent par `"nodejs";` et les projets Node.js s'exécutent dans ce plugin et peuvent utiliser les modules intégrés de Node.js, les paquets npm et les capacités de script d'AutoJs6. Il fournit aussi `node`, `npm` et d'autres commandes au terminal d'AutoJs6.

### Prise en main

1. Vérifiez que ce plugin est activé dans le Centre des plugins d'AutoJs6.
2. Créez un script dans AutoJs6, écrivez `"nodejs";` sur la première ligne, écrivez la suite en Node.js, puis exécutez-le.
3. Pour lire ou écrire dans le stockage partagé (par exemple `/sdcard`), accordez à ce plugin l'autorisation de stockage dans les paramètres du système (accès à tous les fichiers sur Android 11 et versions ultérieures).

### Fonctionnalités principales

- **Node.js 26**: les modules intégrés, CommonJS et ESM, Worker, `Temporal` et le reste se comportent comme dans Node.js pour ordinateur, et `Intl` dispose des données régionales complètes.
- **Paquets npm**: les paquets npm en JavaScript pur fonctionnent directement, et les extensions natives (`.node`) compilées pour Android peuvent aussi être chargées.
- **Modules AutoJs6**: utilisez la fenêtre console, files, images, ui, toast et d'autres modules d'AutoJs6 avec `require()`; leurs méthodes renvoient des Promise.
- **Terminal AutoJs6**: exécutez `node`, `npm`, `npx`, `corepack`, `yarn` et `pnpm` dans le terminal d'AutoJs6.
- **Paramètres du moteur**: ouvrez la page des paramètres de ce plugin depuis le Centre des plugins d'AutoJs6 ("Ouvrir les paramètres du plugin") pour régler "Nombre de scripts simultanés" (1 - 8, 2 par défaut) et "Limite de la file" (illimitée par défaut).

### Utilisation dans les scripts

Le `"nodejs";` de la première ligne confie le script à ce plugin; le reste est identique à Node.js pour ordinateur:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

Les méthodes des modules AutoJs6 renvoient des Promise et nécessitent `await` (afficher la fenêtre console nécessite l'autorisation de fenêtre flottante d'AutoJs6):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- Les fichiers `.cjs` et `.mjs`, ainsi que les projets dont le `type` vaut `"node"` dans `project.json`, s'exécutent aussi dans ce plugin.
- Lorsqu'un projet déclare des capacités dans `node.permissions` de `project.json`, il doit lister toutes les capacités d'AutoJs6 utilisées par le script (par exemple `files` et `ui`).
- Les scripts n'ont pas de limite de durée par défaut et peuvent être arrêtés à tout moment; un projet peut en fixer une en millisecondes avec `node.timeoutMs`.

### Prérequis

- Android 7.0 ou version ultérieure et AutoJs6 6.8.0 ou version ultérieure; les appareils arm64-v8a, armeabi-v7a et x86_64 sont pris en charge.
- Les modules tels que camera, pdf, xlsx et video nécessitent AutoJs6 6.8.1 ou version ultérieure, et certains nécessitent aussi le plugin qui fournit la fonction.
- Lire ou écrire dans le stockage partagé nécessite l'autorisation de stockage pour ce plugin (accès à tous les fichiers sur Android 11 et versions ultérieures). Cette autorisation appartient à ce plugin et ne dépend pas de celles d'AutoJs6.
- Sur Android 17 et versions ultérieures, autorisez les appareils à proximité pour ce plugin dans l'invite "Accès au réseau local" avant de l'activer.

### Questions fréquentes

**Raisons pour lesquelles un script ne s'exécute pas dans Node.js**

La première instruction du script doit être `"nodejs";`, ou le fichier doit se terminer par `.cjs` ou `.mjs`. Un simple fichier `.js` sans cette ligne s'exécute dans le moteur Rhino intégré à AutoJs6.

**Raisons de l'erreur EACCES lors de la lecture ou de l'écriture de fichiers**

Ce plugin n'a pas accès au stockage partagé. Accordez à AutoJs6 Node.js Runtime l'accès à tous les fichiers dans les paramètres du système, puis relancez le script; les fichiers que le script crée lui-même dans des dossiers publics comme `Download` et `Documents` n'en ont pas besoin.

**Raisons de l'attente lorsque plusieurs scripts s'exécutent**

Le nombre de scripts Node.js exécutés en même temps est limité par "Nombre de scripts simultanés" (2 par défaut), et les scripts suivants attendent dans la file. Ce réglage se modifie dans la page des paramètres de ce plugin.

Voir [Documentation AutoJs6 > Runtime APIs](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) pour les modules d'AutoJs6 disponibles dans les scripts Node.js, [Project Config](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig) pour la configuration des projets, et la [page du projet](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime) pour plus d'informations.
