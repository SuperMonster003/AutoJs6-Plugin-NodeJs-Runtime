<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>Node.js 26.13.0 native runtime plugin for AutoJs6</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### Languages

******

The current README.md supports the following languages:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- English [en] # current
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### Introduction

******

The AutoJs6 Node.js Runtime Plugin provides an embedded Node.js 26.13.0 native runtime for AutoJs6 scripts and plugin runtime tasks. On Android 17 or later, allow Nearby devices before enabling this plugin in the AutoJs6 plugin center. You can also manage this permission from the Settings page for this plugin. Without permission, the plugin stays disabled and automatic startup is skipped silently. The grant belongs to this plugin, independently of AutoJs6.

******

### Features

******

- Provides the `nodejs` plugin service with plugin ID `nodejs` and engine `nodejs`.
- Exposes synchronous script execution and runtime prewarm to the host through `org.autojs.plugin.nodejs.RUNTIME`.
- Added script timeouts covering queueing and execution, returning `ERR_AUTOJS6_SCRIPT_TIMEOUT`; scripts without a timeout can still run indefinitely
- Returns every Node.js builtin as Node exports it, straight from Node's own `module.builtinModules` inventory (`dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` and the rest); only `worker_threads`, `child_process`, `inspector` and the raw network modules keep a request-level gate (since 1.6.0).
- Local Inspector debugging works in Debug and Release after an explicit host request, using localhost and ADB forwarding
- Supports CommonJS/ESM source, module sources, working directory, sandbox root, environment variables, and stdout/stderr result payloads.
- Runs modules through Node.js's own CommonJS / ESM loaders (`require`, `import()`, `import.meta`, `require(esm)`, package exports / imports are native); the runtime only registers `module.registerHooks` for the `autojs6:*` runtime modules, host-provided module sources and the request-level builtin gate (since 1.6.0).
- Uses Node.js's own fs module; file reachability is decided solely by the plugin app's Android permissions, with no runtime-owned denial of `/proc`, `/sys` or `/dev` (since 1.6.0).
- Executes host-supplied TypeScript compiler output and can request provider-v3 compilation for runtime-created project `.ts`/`.mts`/`.cts`; direct raw dispatch always fails closed because no runtime erasure fallback or compatibility switch remains.
- Provides host capability broker and live bridge support with runtime modules such as `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, and `autojs6:bridge-permissions`.
- Includes `sample/nodejs` projects and the `docs/HOST-API.md` host API capability inventory.
- Plugin metadata, usage instructions, README, and CHANGELOG are localized for Spanish, French, Russian, Arabic, Japanese, Korean, English, Simplified Chinese, Hong Kong Traditional Chinese, and Taiwan Traditional Chinese.
- Ships the multi-call terminal launcher `libnodexe.so` and an npm / corepack asset archive declared through `NODE_CLI_*` manifest meta-data, so the AutoJs6 terminal (host 6.8.0+) can run `node`, `npm`, `npx`, `corepack`, `yarn` and `pnpm` in a shell of its own uid.
- The plugin settings page provides 1-8 parallel execution slots (default 2) and a queue limit (unlimited by default); surplus scripts wait in FIFO order, settings take effect without interrupting accepted work, and idleExitMs releases idle runtime processes
- Faster script startup by preserving native Web API initialization and enabling Node's portable module compile cache for workspaces and Workers by default; cache entries survive workspace copies and Node invalidates changed sources
- Host database/sqlite APIs for Bun and Node.js Workers with parameterized queries, transactions and persistence.
- Sensor sampling and subscriptions for Bun and Node.js Workers with cancellation and automatic listener cleanup.
- Host Shell streaming, Shizuku authorization and process cleanup for Bun, Node.js and Workers.

******

### Usage

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

Install and enable the plugin in the AutoJs6 plugin center, then start Node.js scripts with the `"nodejs";` directive. More examples are available in `sample/nodejs`.

******

### Quick Start

******

- **Install** — Download the APK for your ABI from [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) (pick `universal` when unsure) and install it, or build locally with `.\gradlew.bat :app:assembleDebug` and install from `app/build/outputs/apk/debug/`. Then enable this plugin in the AutoJs6 plugin center. On Android 11+, grant this plugin All files access in system settings when scripts need shared storage; `EACCES` is expected without that grant.
- **Run** — Create a script in the AutoJs6 editor whose first line is `"nodejs";` and write the rest like desktop Node.js (CommonJS/ESM, pure-JS npm packages, and network builtins are supported). Hit run; output streams live and the script can be stopped at any time. Raw `.ts`/`.mts`/`.cts` currently must be compiled to JavaScript by the host first; the plugin does not bundle `tsc`.
- **When something fails** — Script failures print the JS stack plus a one-line error code (such as `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`) to the console; for more detail inspect the plugin process log with `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin`. Host API availability is documented in `docs/HOST-API.md`.

******

### Runtime Profile

******

- Runtime slot: `node26_13`.
- Plugin ID: `nodejs`, engine: `nodejs`.
- Runtime service action: `org.autojs.plugin.nodejs.RUNTIME`.
- Native runtime libraries: `libnode.so`, `libautojs6-node.so` and `libnodexe.so`.
- Intl: ICU 78 with full locale data (`--with-intl=full-icu` since 1.6.0; 1.5.1 to 1.5.7 shipped English-only small-icu); `Intl`, locale formatting, Unicode property escapes in regular expressions and Node's own error output on stderr match desktop Node, with no `NODE_ICU_DATA` needed.
- Temporal: since 2.0.0 the built-in `Temporal` global of Node.js 26 handles dates, times, time zones and calendars without extra libraries.
- ABIs: `arm64-v8a`, `armeabi-v7a`, `x86_64`, and `universal`.
- Filesystem: Node.js's own fs module; any device path allowed by Android permissions is reachable and the runtime keeps no denial of its own.
- TypeScript: accepts host output, maps precompiled snapshots and can request provider-v3 compilation; raw TypeScript modules on disk load through Node's own type stripping, while a raw TypeScript entry dispatched directly still returns `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: Node.js's own loader with `module.registerHooks`; live bindings, cyclic dependencies, `import.meta`, `data:` URLs and `require(esm)` as on desktop.
- Capabilities: sync script execution, bundle transport, native embedded runtime, host capability broker, host capability live bridge.
- File streams, gzip/deflate/Brotli streams and basic VM execution are stable plugin capabilities; the explicitly enabled Inspector (Debug/Release) is stable within its localhost scope.
- Embedded execution no longer prints ExperimentalWarning notices; warning events, ordinary warnings, deprecations and errors remain available. Upstream Node API stability and terminal defaults are unchanged.
- Native Worker threads support nesting, MessagePort APIs, stdio, argv, execArgv and inherited preloads; plugin worker-count and startup-timeout limits are removed, request resourceLimits are overridable defaults, and WorkerPool has no default queue limit or task timeout; Inspector sessions follow the execution request and current build support
- Android native addons load through Node in main scripts and Workers: process.dlopen and the .node extension are native, with no plugin-specific signature or hash allowlist; native-addon provides Node-API binaries for three ABIs with 16 KB alignment and an offline NDK/CMake build; wrong ABI or invalid binaries report Node errors such as ERR_DLOPEN_FAILED, while a device NDK/Python build toolchain is not bundled
- Inspector supports Debug and Release builds after an explicit host request; inspector and inspector/promises keep native module identity, sessions work in root scripts and Workers, listeners bind only to 127.0.0.1 and blocking waits are unavailable; without permission url() returns undefined while activation and Session creation remain disabled
- package_manager install/update/remove accept npm package specs and run the bundled npm in the workspace; npm.cli/exec/runScript/pack use the real CLI, registry/proxy/lifecycle options follow npm and project .npmrc, output streams back and failures retain npm codes; CLI assets are prepared only on first use, while object requests keep the existing host local-store contract
- Node.js 24 line: the source of plugin 1.x (Node.js 24.21.0) is on the `release/1.x` branch. The project is no longer maintained; neither 1.x nor 2.x will receive further updates.

******

### Release History

******

# v2.2.0

###### 2026/12/03

* `Feature` The Node.js and Worker camera module matches AutoJs6 scripts (requires 3-Prism Camera 1.0.0 or later and AutoJs6 6.8.1 or later): list lenses, take pictures, and open a session to analyze frames one by one and control the flash, zoom, exposure and focus, with results returned as Promise values; each frame is recycled automatically when its callback ends, and when a script falls behind, newer frames replace older ones and are counted as dropped; only the new camera capability needs to be declared: frames and pictures need no image capability (pictures are recycled with camera.recycle); the camera-frames sample demonstrates frame analysis and taking a picture
* `Feature` When a camera session closes, the close event reports the reason (script, host, pluginUi, cameraDisconnected, policy, error); when the user takes over the camera in the 3-Prism Camera interface (pluginUi), the current execution ends, as in AutoJs6 scripts
* `Feature` The Node.js and Worker video / audio modules match AutoJs6 scripts (requires AutoJs6 6.8.1 or later; processing such as trimming and converting also requires 3-Slate Studio): screen and sound recording, media info, trimming, concatenation, speed changes, transcoding, frame extraction, GIF conversion, mixing, subtitles and the other methods, plus their Async forms, return Promise values; onProgress in the options receives progress, and onStop runs after a recording ends; capabilities are declared as in AutoJs6 scripts: processing requires media, screen recording requires screen_capture (recording sound also requires media and media.recording), and sound recording requires media and media.recording
* `Feature` The Node.js and Worker speech.prepare / prepareAsync / release and speech.resident match AutoJs6 scripts (requires AutoJs6 6.8.1 or later and a 3-Macaw Speech version that supports loading in advance and the resident wake word): prepare loads the speech engines in advance, with keepLoaded they stay loaded after the script ends, and release gives the kept engines back; speech.resident reads and writes the resident wake words and their actions, turns resident wake on or off, and receives hits through on('hit'); all results are Promise values; when the plugin or AutoJs6 does not support them, the calls reject with FEATURE_UNAVAILABLE and speech.resident.enabled is false
* `Feature` The Node.js and Worker pdf module matches AutoJs6 scripts (requires 3-Paper PDF 1.0.0 or later and AutoJs6 6.8.1 or later): reading info, text, outlines and images, searching, rendering pages to images, merging (displayNames in the options sets the outline title of each file), splitting, extracting, deleting, reordering and rotating pages, creating PDF files from images, text or HTML, encryption and decryption, opening documents and the viewer and the other methods, plus their Async forms, return Promise values that cancel(), a signal (AbortSignal) or timeoutMs (milliseconds) in the options can stop, whichever of signal and timeoutMs comes first, and onProgress in the options receives progress; text returns {texts, pages, sources}, the outline array of outline also has truncated, true when the outline was too large and only its beginning came back, and render writes a PNG file by default or returns Base64 when encoding is 'base64', and the results of writing files carry warningCodes next to warnings (English notes), a fixed code per note so that scripts can show their own text by code (requires 3-Paper PDF 1.1.0, null with earlier versions); capabilities are declared as in AutoJs6 scripts: reading requires files, writing files also requires files.write, OCR also requires ocr, and the viewer requires files and ui
* `Feature` The pdf module adds the methods of AutoJs6 scripts for reading and filling forms (forms, fillForm), watermarks (watermark), headers, footers and page numbers (stamp), adding a text layer (addTextLayer), compression (compress), editing the document information (setInfo) and outline (setOutline) and making searchable PDF files (makeSearchable), plus their Async forms, also on opened documents (requires 3-Paper PDF 1.1.0 or later; with 1.0.0 they reject with UNSUPPORTED and an upgrade hint); except forms, which only requires files, they also require files.write, and makeSearchable also requires ocr; fields named signal or timeoutMs in the fillForm values are filled as form fields, not taken as cancellation options
* `Feature` Arguments of the pdf module above 32 KiB reach AutoJs6 through a private temporary file of the plugin automatically, so a long outline can be written back or a PDF generated from a long text; arguments take up to about 16 MiB, and larger ones fail with an error naming the limit (requires AutoJs6 6.8.1 or later)
* `Feature` The Node.js and Worker xlsx module matches AutoJs6 scripts (requires 3-Tally Sheet 1.0.0 or later and AutoJs6 6.8.1 or later): reading and writing xlsx, xls, csv and tsv sheets, appending rows, converting formats, merging, splitting and removing duplicates, encryption and decryption, opening workbooks to edit cells, styles, merged cells, conditional formats and data validation, streaming writes of large sheets, opening the sheet viewer and the other methods, plus their Async forms, return Promise values that cancel() can stop, and onProgress in the options receives progress; sheet.eachRow calls a callback for each chunk of rows or reads the chunks with for await, and dates are read and written as Date; capabilities are declared as in AutoJs6 scripts: reading requires files, writing files also requires files.write, and the viewer requires files and ui
* `Feature` xlsx sheets have the live index, rows, cols and dimension properties of AutoJs6 scripts, each read returning a Promise of the current value; sheet viewer sessions have the same event members as in AutoJs6 scripts (emit, emitSticky, prependListener, listeners, setMaxListeners and others); in streaming writes, calls that are not awaited still run in script order, and after a send fails or is cancelled with cancel(), only the rows the plugin has not yet accepted are sent again, so no row is written twice
* `Feature` The xlsx module adds the methods of AutoJs6 scripts for filling templates (fill), rendering sheets as images (renderImage, also on opened sheets), adding, reading, updating and removing the charts of a sheet (addChart, charts, updateChart, removeChart) and adding charts while streaming (writer.addChart), plus their Async forms (requires 3-Tally Sheet 1.1.0 or later; with 1.0.x they reject with UNSUPPORTED and an upgrade hint); without an output path, renderImage returns an image like those of the images module, recycled with images.recycle; fill, renderImage and writer.addChart also require files.write, while the chart methods of a sheet only require files; with 3-Tally Sheet 1.1.0, ods spreadsheets can also be read and written (except by streaming writes)
* `Feature` xlsx XlsxError carries the cause, sheet and ref properties when known, as in AutoJs6 scripts; when renderImage rejects with LIMIT_EXCEEDED for going beyond the limits of one image, the maxScale property gives the largest scale that fits
* `Feature` format option of the xlsx.fill method, for choosing the output format (xlsx, xlsm, xls or ods), taking precedence over the extension of the output path
* `Feature` Node.js scripts can be started by 3-Probe Debugger in wait-for-debugger mode (requires 3-Probe Debugger 1.0.0 or later and AutoJs6 6.8.1 or later): the debug port listens only on 127.0.0.1, port 0 picks a free port, and two scripts debugged at the same time each get their own port; the script does not start until the debugger connects, it can stop on the first line of code (as Node's --inspect-brk does), and breakpoints set before the start are hit; if no debugger connects in time, the run either ends with an error or goes on as usual, as chosen
* `Fix` Through process.binding('inspector') a script could listen for debuggers on network addresses other than 127.0.0.1, its waitForDebugger could leave the script stuck forever, and callAndPauseOnStart with wrong arguments crashed the process
* `Improvement` The video / audio TypeScript declarations follow the 3-Slate Studio options item by item: the options and results of every method and the fields of a compose timeline have exact types, so editors can suggest and check them; forms the plugin does not take (the webp format of frames, height in frame / thumbnail, a dither string in toGif) are gone from the declarations, and flip accepts both; without a size, video.record takes a default size that fits the H.264 encoders of the device
* `Improvement` The TypeScript declaration of images.getScreenCaptureOptions gains the shared and participants properties (requires AutoJs6 6.8.1 or later), telling whether this execution shares its screen capture session with other scripts, executions or web pages and how many participants the session currently has
* `Improvement` The speech TypeScript declarations gain the new options and fields of 3-Macaw Speech 1.7.0 (requires AutoJs6 6.8.1 or later): the timestamps option of recognition, listen and the thenListen of wake with the timed words of the results, the autoYield of wake (yield the microphone while another app records), the autoYield of speech.resident.set and the paused / autoYield that get returns, the error code MICROPHONE_BUSY, and the feature names speechTimestamps, speechPause and speechAutoYield; pausing and resuming wake are offered by AutoJs6 scripts only, Node.js has no such members
* `Improvement` In packaged apps built with AutoJs6 6.8.1 or later, the gallery, camera, terminal, installer, plugins.tools and yolo modules are unavailable (they are only provided in AutoJs6), and Node.js and Workers behave as AutoJs6 scripts do: isAvailable returns false, terminal.state returns 'unavailable', installer.status returns {available: false, reason}, installer.authorizer.available and plugins.tools.list / providers return an empty array, and the other methods reject with PACKAGED_APP_UNAVAILABLE, whether or not the corresponding plugin is installed on the device
* `Improvement` In packaged apps built with AutoJs6 6.8.1 or later, the video / audio modules can only record and files.batchRename keeps only its history members (processing and renaming need plugins that are only used in AutoJs6), and Node.js and Workers behave as AutoJs6 scripts do: video / audio isAvailable returns false and cancelAll returns 0, files.batchRename.isAvailable returns false, history returns an empty array, deleteHistory returns false, clearHistory returns 0, undo rejects with UNDO_UNAVAILABLE, and the other methods reject with PACKAGED_APP_UNAVAILABLE, whether or not the corresponding plugin is installed on the device
* `Improvement` Building the plugin from source no longer needs Git LFS: the Node.js runtime library libnode.so is downloaded from a GitHub Release and verified during the build
* `Improvement` Updated the links to autojs6.com to their GitHub addresses (the domain expires in March 2027)

# v2.1.0

###### 2026/11/01

* `Feature` The Node.js and Worker ui, floaty, web, compose, terminal and toast modules, plus console window controls, rawInput / input, match AutoJs6 scripts, with interfaces displayed in AutoJs6 and results returned as Promise values; using terminal requires declaring the new terminal capability
* `Feature` The Node.js and Worker automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, global selector functions and events key/touch listeners match AutoJs6 scripts, with actions and queries returning Promise values; accessibility service control, key interception, touch listening and yolo require the new accessibility.service, events.key.intercept, events.touch and yolo capabilities respectively
* `Feature` The Node.js and Worker colors.theme, gallery (requires 3-Maple Image), files.batchRename (requires Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage and speech.tag; the first three require declaring the new theme, gallery and batch_rename capabilities respectively, disabled by default; independently signed packaged apps cannot call 3-Maple Image or Batch Rename
* `Feature` Flow objects provide await() and sync(timeout), both returning Promise values without blocking the script thread, used as await chain.sync(); exceeding timeout (milliseconds) rejects with TIMEOUT while the flow continues, as in AutoJs6 scripts
* `Fix` A terminal session waitFor immediately followed by write could miss rapidly echoed output and time out
* `Fix` new Worker(__filename) threw SyntaxError when the project had no package.json
* `Fix` Relative paths in files.open, files.toFile and zip were not resolved against the script directory, preventing files alongside the script from being found
* `Fix` Errors from Color object methods used types inconsistent with the colors module
* `Improvement` When the system denies shared storage reads or writes by the files module (EACCES / EPERM), AutoJs6 shows a prompt linking to system settings to authorize Node.js Runtime ("All files access" on Android 11 or later, "Storage" on earlier versions); uncaught fs errors also trigger the prompt, at most once per execution, without changing the error itself
* `Improvement` Scheduled setTimeout, setInterval and setImmediate callbacks no longer run after process.exit(), matching native Node.js
* `Improvement` sysprops.getInt / getBoolean return null for missing properties, timers.setIntervalExt returns a numeric id, and task function options accept null, matching AutoJs6 scripts
* `Improvement` ocr results include a read-only extras object, and option declarations include recognition options such as useOpenCL and mergeLine
* `Improvement` Type declarations for speech.models.list include updateAvailable and latestVersionCode to indicate whether an installed model has a newer version (requires 3-Macaw Speech 1.4.0 or later)

# v2.0.0

###### 2026/10/30

* `Hint` From plugin 2.0.0 on, scripts run on Node.js 26, which removes some APIs deprecated in Node.js 24 (for example SlowBuffer, the recursive option of fs.rmdir, constants such as fs.F_OK, assert.CallTracker and node:_stream_wrap); scripts that use them need updating. To stay on Node.js 24, uninstall 2.x and install a 1.x version (the project is no longer maintained; neither 1.x nor 2.x will receive further updates)
* `Hint` Native addons (.node) built directly against V8 must be rebuilt for Node.js 26; Node-API addons are not affected
* `Feature` The Temporal global built into Node.js 26 handles dates, times, time zones and calendars without extra libraries
* `Feature` app, shell and shizuku modules for Node.js and Workers matching AutoJs6 scripts, including launching, uninstalling and stopping dual (cloned) apps; commands run through Shizuku, root or the plain shell, whichever is available first, and return Promises
* `Feature` System information modules for Node.js and Workers matching AutoJs6 scripts: autojs, installer, memory, settings, sysprops, power_manager and autojs6:system (setScreenMetrics also scales accessibility clicks and gestures), plus notification switches and channels, dialogs.build, engines listing and stopping host scripts, plugins.extend and plugins.tools
* `Feature` device, sensors and media modules for Node.js and Workers matching AutoJs6 scripts: device model, screen and manufacturer checks, the full vibration and keep-screen-on options, sensor events, music playback and media scanning; reading device identifiers requires the new device.identifiers capability
* `Feature` colors/Color, files, zip, mime and the timing recorder for Node.js and Workers matching AutoJs6 scripts; dayjs, pangu.js, cheerio and banana-i18n are available through autojs6:global, and axios requests in Workers are handled by the main thread
* `Fix` The Packages / java / android proxies installed by rhino.install() threw errors when reading static fields, calling describe(), calling static methods or creating objects with new
* `Fix` shell.exec occasionally failed with ERR_STREAM_DESTROYED when the command finished quickly
* `Improvement` Node.js 26 no longer ships corepack; the plugin keeps bundling corepack 0.36.0 and the terminal usage is unchanged
* `Improvement` TypeScript declarations of worker_threads cover WorkerPool options, cancellation, timeouts and diagnostics, so the module is typed without @types/node
* `Improvement` The Node.js runtime library is built with NDK r29 and keeps 16 KB page alignment on all three ABIs; the release acceptance script runs the full device regression, writes a JSON report and measures cold start
* `Dependency` Upgraded Node.js 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3) using source-built Android libraries for all three ABIs
* `Dependency` Upgraded npm 11.19.0 -> 11.20.0

##### For more release history

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-en.md)

******

### Build

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release build:

```powershell
.\gradlew.bat :app:assembleRelease
```

Build parameters come from `version.properties`, the current minimum SDK is 24 and target SDK is 37.

The Node.js runtime library `libnode.so` (one per ABI) is not stored in Git. It is published as gzip archives (`.so.gz`) in the GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), and the file names, sizes and SHA-256 digests of the archives and of the decompressed files are listed in `app/libnode.lock.json`.

- Automatic download: before the native build, the Gradle task `:app:prepareNodeLibraries` checks `app/src/main/jniLibs/<abi>/libnode.so`. For a missing or mismatching file it downloads the archive from that Release, verifies it, decompresses it and verifies the result, and the build fails if a digest does not match. Matching files need no network access.
- Manual placement: where the build cannot reach the network, download the `.so.gz` file for each ABI from that Release, decompress it, rename it to `libnode.so` and put it in `app/src/main/jniLibs/<abi>/`; the build verifies it the same way.
- Other download locations: set the Gradle property `-Pautojs6.libnode.baseUrl=<url>` or the environment variable `AUTOJS6_LIBNODE_BASE_URL` to a directory holding these archives under their Release names; `https://`, `http://` and `file:///` addresses are supported.

******

### Resource Layout

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` contains localized plugin descriptions; `plugin_instruction.md` contains usage instructions displayed by the host. README and CHANGELOG files are generated from JSON sources by `.python/generate_markdown.py`.

******

### Links

******

- AutoJs6 documentation: https://supermonster003.github.io/AutoJs6-Documentation
- Node.js official project: https://github.com/nodejs/node
- Node.js runtime build plan: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
