AutoJs6 Node.js Runtime provides a Node.js 26 runtime for AutoJs6: scripts that start with `"nodejs";` and Node.js projects run in this plugin and can use Node.js built-in modules, npm packages and the scripting capabilities of AutoJs6. It also provides `node`, `npm` and related commands to the AutoJs6 terminal.

### Getting started

1. Make sure this plugin is enabled in the AutoJs6 Plugin Center.
2. Create a script in AutoJs6, write `"nodejs";` on the first line, write the rest as Node.js code, then run it.
3. To read or write shared storage (such as `/sdcard`), grant this plugin the storage permission in the system settings (all files access on Android 11 and later).

### Main features

- **Node.js 26**: built-in modules, CommonJS and ESM, Worker, `Temporal` and more behave as in desktop Node.js, and `Intl` has the full locale data.
- **npm packages**: pure JavaScript npm packages work directly, and native addons (`.node`) built for Android can be loaded too.
- **AutoJs6 modules**: use the console window, files, images, ui, toast and other AutoJs6 modules through `require()`; their methods return Promises.
- **AutoJs6 terminal**: run `node`, `npm`, `npx`, `corepack`, `yarn` and `pnpm` in the AutoJs6 terminal.
- **Runtime settings**: open this plugin's settings page from the AutoJs6 Plugin Center ("Open plugin settings") to adjust "Parallel execution slots" (1 - 8, 2 by default) and "Queue limit" (unlimited by default).

### Using it in scripts

The `"nodejs";` on the first line makes this plugin run the script; the rest is the same as desktop Node.js:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

Methods of AutoJs6 modules return Promises and need `await` (showing the console window needs the floating window permission of AutoJs6):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- `.cjs` and `.mjs` files, and projects whose `type` is `"node"` in `project.json`, also run in this plugin.
- When a project declares capabilities in `node.permissions` of `project.json`, it must list every AutoJs6 capability the script uses (such as `files` and `ui`).
- Scripts have no time limit by default and can be stopped at any time; a project can set one in milliseconds with `node.timeoutMs`.

### Requirements

- Android 7.0 or later and AutoJs6 6.8.0 or later; arm64-v8a, armeabi-v7a and x86_64 devices are supported.
- Modules such as camera, pdf, xlsx and video need AutoJs6 6.8.1 or later, and some also need the plugin that provides the feature.
- Reading or writing shared storage needs the storage permission for this plugin (all files access on Android 11 and later). The permission belongs to this plugin and is independent of the grants of AutoJs6.
- On Android 17 and later, allow nearby devices for this plugin in the "Local network access" prompt before enabling it.

### FAQ

**Why a script does not run in Node.js**

The first statement of the script must be `"nodejs";`, or the file must end with `.cjs` or `.mjs`. A plain `.js` file without that line runs in the Rhino engine built into AutoJs6.

**Why EACCES occurs when reading or writing files**

This plugin has no access to shared storage. Grant AutoJs6 Node.js Runtime all files access in the system settings and run the script again; files that the script creates itself in public folders such as `Download` and `Documents` do not need it.

**Why scripts wait when several run at once**

The number of Node.js scripts running at the same time is limited by "Parallel execution slots" (2 by default), and further scripts wait in the queue. It can be adjusted on this plugin's settings page.

See [AutoJs6 documentation > Runtime APIs](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) for the AutoJs6 modules available to Node.js scripts, [Project Config](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig) for project settings, and the [project homepage](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime) for more information.
