<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>Plugin de runtime nativo Node.js 26.13.0 para AutoJs6</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### Idiomas

******

El README.md actual admite los siguientes idiomas:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- Español [es] # actual
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### Introduccion

******

El plugin AutoJs6 Node.js Runtime proporciona a AutoJs6 un runtime nativo integrado de Node.js 26.13.0 para scripts Node.js y tareas de runtime de plugins. En Android 17 o posterior, permita Dispositivos cercanos antes de activar este plugin en el centro de plugins de AutoJs6. También puede gestionar el permiso de red local en los ajustes del plugin. Sin permiso, el plugin permanece desactivado y el inicio automático se omite sin avisos. El permiso pertenece al plugin y es independiente del permiso de AutoJs6.

******

### Funciones

******

- Proporciona el servicio de plugin `nodejs` con ID de plugin `nodejs` y motor `nodejs`.
- Expone ejecucion sincronica de scripts y precalentamiento del runtime al host mediante `org.autojs.plugin.nodejs.RUNTIME`.
- Se añadieron tiempos límite que cubren la cola y la ejecución de scripts, con el error `ERR_AUTOJS6_SCRIPT_TIMEOUT`; sin límite definido, los scripts pueden seguir ejecutándose indefinidamente
- Devuelve todos los módulos integrados de Node.js tal como Node los exporta, directamente desde el inventario `module.builtinModules` de Node (`dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` y el resto); solo `worker_threads`, `child_process`, `inspector` y los módulos de red nativos conservan una puerta a nivel de solicitud (desde 1.6.0).
- Depuración local con Inspector en Debug y Release mediante solicitud explícita del anfitrión, localhost y reenvío ADB
- Admite codigo CommonJS/ESM, fuentes de modulos, directorio de trabajo, raiz de sandbox, variables de entorno y resultados stdout/stderr.
- Ejecuta los módulos con los loaders CommonJS / ESM nativos de Node.js (`require`, `import()`, `import.meta`, `require(esm)`, exports / imports de paquetes son nativos); el runtime solo registra `module.registerHooks` para los módulos de runtime `autojs6:*`, las fuentes de módulos aportadas por el host y la barrera de builtins por solicitud (desde 1.6.0).
- Usa el módulo fs nativo de Node.js; la accesibilidad de los archivos la deciden únicamente los permisos de Android de la aplicación del plugin, sin denegación de `/proc`, `/sys` o `/dev` propia del runtime (desde 1.6.0).
- Ejecuta la salida TypeScript suministrada por el host y puede solicitar compilación provider-v3 para `.ts`/`.mts`/`.cts` de proyecto creados durante la ejecución; el envío raw directo siempre falla de forma cerrada porque ya no existe un fallback de borrado ni un conmutador de compatibilidad.
- Proporciona broker de capacidades del host y live bridge con modulos de runtime como `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config` y `autojs6:bridge-permissions`.
- Incluye proyectos `sample/nodejs` y el inventario de capacidades de API del host `docs/HOST-API.md`.
- Los metadatos del plugin, las instrucciones de uso, el README y el CHANGELOG estan localizados en espanol, frances, ruso, arabe, japones, coreano, ingles, chino simplificado, chino tradicional de Hong Kong y chino tradicional de Taiwan.
- Incluye el lanzador de terminal multi-llamada `libnodexe.so` y un archivo npm / corepack declarados mediante los meta-data de manifest `NODE_CLI_*`, para que el terminal de AutoJs6 (host 6.8.0+) pueda ejecutar `node`, `npm`, `npx`, `corepack`, `yarn` y `pnpm` en un shell con su propio uid.
- La página de ajustes del plugin permite elegir 1-8 ejecuciones simultáneas (2 por defecto) y un límite de cola (sin límite por defecto); los scripts adicionales esperan en FIFO, los cambios conservan las tareas aceptadas e idleExitMs libera los procesos inactivos
- Inicio de scripts más rápido al evitar inicializaciones Web API innecesarias y activar por defecto la caché de compilación portátil nativa de Node para espacios de trabajo y Workers; reutilización entre copias e invalidación de fuentes modificadas a cargo de Node
- API database/sqlite del anfitrión para Bun y Workers de Node.js, con consultas parametrizadas, transacciones y persistencia.
- Muestras y suscripciones de sensores para Bun y Workers de Node.js, con cancelación y liberación automática de escuchas.
- Shell del anfitrión con flujos, autorización Shizuku y limpieza de procesos para Bun, Node.js y Workers.

******

### Uso

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

Instala y activa el plugin en el centro de plugins de AutoJs6, luego inicia scripts Node.js con la directiva `"nodejs";`. Hay mas ejemplos en `sample/nodejs`.

******

### Inicio rápido

******

- **Instalación** — Descargue el APK para su ABI desde [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) (elija `universal` si tiene dudas) e instálelo, o compile localmente con `.\gradlew.bat :app:assembleDebug` e instale desde `app/build/outputs/apk/debug/`. Luego habilite este plugin en el centro de plugins de AutoJs6. En Android 11+, conceda al plugin acceso a todos los archivos si los scripts usan almacenamiento compartido; sin el permiso se espera `EACCES`.
- **Ejecución** — Cree un script en el editor de AutoJs6 cuya primera línea sea `"nodejs";` y escriba el resto como Node.js de escritorio (se admiten CommonJS/ESM, paquetes npm de JS puro y módulos de red integrados). Ejecute: la salida se transmite en vivo y el script puede detenerse en cualquier momento. Los `.ts`/`.mts`/`.cts` sin compilar deben convertirse primero a JavaScript en el host; el plugin no incluye `tsc`.
- **Cuando algo falla** — Los fallos del script imprimen la pila JS más un código de error de una línea (como `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`) en la consola; para más detalles inspeccione el registro del proceso del plugin con `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin`. La disponibilidad de las API del host está documentada en `docs/HOST-API.md`.

******

### Perfil Del Runtime

******

- Slot de runtime: `node26_13`.
- ID de plugin: `nodejs`, motor: `nodejs`.
- Accion del servicio runtime: `org.autojs.plugin.nodejs.RUNTIME`.
- Bibliotecas nativas de runtime: `libnode.so`, `libautojs6-node.so` y `libnodexe.so`.
- Intl: ICU 78 con datos regionales completos (`--with-intl=full-icu` desde 1.6.0; de 1.5.1 a 1.5.7, small-icu solo en inglés); `Intl`, el formato regional, los escapes de propiedades Unicode en expresiones regulares y la salida de error de Node en stderr coinciden con el Node de escritorio, sin necesidad de `NODE_ICU_DATA`.
- Temporal: desde 2.0.0 el objeto global `Temporal` integrado en Node.js 26 maneja fechas, horas, zonas horarias y calendarios sin bibliotecas adicionales.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64` y `universal`.
- Sistema de archivos: módulo fs nativo de Node.js; cualquier ruta del dispositivo permitida por los permisos de Android es accesible y el runtime no conserva ninguna denegación propia.
- TypeScript: acepta la salida del host, aplica instantáneas precompiladas y puede solicitar compilación provider v3; los módulos TypeScript sin compilar en disco se cargan con la eliminación de tipos nativa de Node, mientras que una entrada TypeScript sin compilar enviada directamente sigue devolviendo `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: loader nativo de Node.js con `module.registerHooks`; enlaces vivos, dependencias cíclicas, `import.meta`, URL `data:` y `require(esm)` como en escritorio.
- Capacidades: ejecucion sincronica de scripts, bundle transport, runtime nativo integrado, broker de capacidades del host, host capability live bridge.
- Los flujos de archivos, gzip/deflate/Brotli y la ejecución básica de VM son estables; Inspector (Debug/Release), activado explícitamente, es estable dentro de localhost.
- La ejecución integrada deja de imprimir avisos ExperimentalWarning; conserva los eventos warning, advertencias normales, avisos de obsolescencia y errores. La estabilidad de las API de Node y los valores predeterminados del terminal no cambian.
- Los Workers nativos admiten anidación, MessagePort, stdio, argv, execArgv y precargas heredadas; se eliminan los límites del plugin sobre cantidad y tiempo de arranque, resourceLimits aporta valores predeterminados modificables y WorkerPool no limita por defecto la cola ni la duración de las tareas; Inspector sigue la solicitud y la compilación
- Los scripts principales y Workers cargan addons nativos Android mediante Node; process.dlopen y .node son nativos y no requieren listas propias de firmas o hashes; native-addon incluye tres ABI alineadas a 16 KB y compilación NDK/CMake sin conexión; ABI incorrectas o binarios dañados producen errores Node como ERR_DLOPEN_FAILED, sin incluir NDK ni Python en el dispositivo
- Inspector funciona en Debug y Release con permiso explícito del anfitrión; inspector e inspector/promises conservan los módulos nativos de Node, con Session en scripts y Workers, escucha solo en 127.0.0.1 y sin esperas bloqueantes; sin permiso url() devuelve undefined y se impiden la activación y la creación de Session
- install/update/remove de package_manager aceptan especificaciones npm y ejecutan el npm incluido en el espacio de trabajo; npm.cli/exec/runScript/pack usan la CLI real, con registry/proxy/ciclo de vida según npm y .npmrc del proyecto, salida en tiempo real y códigos de error npm; los archivos CLI se preparan al primer uso y las solicitudes de objeto conservan el contrato del almacén local del anfitrión
- Línea Node.js 24: el código fuente del plugin 1.x (Node.js 24.21.0) está en la rama `release/1.x`. El proyecto ya no se mantiene; ni 1.x ni 2.x recibirán más actualizaciones.

******

### Historial De Versiones

******

# v2.2.0

###### 2026/12/05

* `Nuevo` El módulo camera de Node.js y Worker coincide con los scripts AutoJs6 (requiere 3-Prism Camera 1.0.0 o posterior y AutoJs6 6.8.1 o posterior): lista las lentes, toma fotos y abre una sesión para analizar fotogramas uno a uno y controlar el flash, el zoom, la exposición y el enfoque, con resultados como Promise; cada fotograma se recicla automáticamente al terminar su callback, y cuando un script se retrasa, los fotogramas nuevos reemplazan a los anteriores y se cuentan como descartados; solo hay que declarar la nueva capacidad camera: los fotogramas y las fotos no requieren la capacidad image (las fotos se reciclan con camera.recycle); el ejemplo camera-frames demuestra el análisis fotograma a fotograma y la toma de fotos
* `Nuevo` Al cerrarse una sesión de cámara, el evento close indica el motivo (script, host, pluginUi, cameraDisconnected, policy, error); cuando el usuario toma el control de la cámara en la interfaz de 3-Prism Camera (pluginUi), la ejecución actual termina, igual que en los scripts AutoJs6
* `Nuevo` Los módulos video / audio de Node.js y Worker coinciden con los scripts AutoJs6 (requiere AutoJs6 6.8.1 o posterior; el procesamiento como recortar y convertir requiere además 3-Slate Studio): la grabación de pantalla y de sonido, la información multimedia, el recorte, la concatenación, el cambio de velocidad, la transcodificación, la extracción de fotogramas, la conversión a GIF, la mezcla, los subtítulos y los demás métodos, junto con sus formas Async, devuelven Promise; onProgress en las opciones recibe el progreso y onStop se ejecuta al terminar una grabación; las capacidades se declaran como en los scripts AutoJs6: el procesamiento requiere media, la grabación de pantalla requiere screen_capture (con sonido, también media y media.recording) y la grabación de sonido requiere media y media.recording
* `Nuevo` Los métodos speech.prepare / prepareAsync / release y el módulo speech.resident de Node.js y Worker coinciden con los scripts AutoJs6 (requiere AutoJs6 6.8.1 o posterior y una versión de 3-Macaw Speech que admita la carga anticipada y la palabra de activación permanente): prepare carga de antemano los motores de voz, con keepLoaded siguen cargados después de que termine el script, y release devuelve los motores conservados; speech.resident lee y escribe las palabras de activación permanentes y sus acciones, activa o desactiva la activación permanente y recibe las detecciones con on('hit'); todos los resultados son Promise; cuando el plugin o AutoJs6 no los admite, las llamadas se rechazan con FEATURE_UNAVAILABLE y speech.resident.enabled vale false
* `Nuevo` El módulo pdf de Node.js y Worker coincide con los scripts AutoJs6 (requiere 3-Paper PDF 1.0.0 o posterior y AutoJs6 6.8.1 o posterior): la lectura de la información, el texto, el índice y las imágenes, la búsqueda, el renderizado de páginas como imágenes, la unión (displayNames en las opciones fija el título de cada archivo en el índice), la división, la extracción, la eliminación, la reordenación y la rotación de páginas, la creación de PDF a partir de imágenes, texto o HTML, el cifrado y el descifrado, la apertura de documentos y del visor y los demás métodos, junto con sus formas Async, devuelven Promise que cancel(), un signal (AbortSignal) o timeoutMs (milisegundos) en las opciones puede cancelar (con signal y timeoutMs, gana el primero que llegue), y onProgress en las opciones recibe el progreso; text devuelve {texts, pages, sources}, el array del índice que devuelve outline lleva también truncated, que vale true cuando el índice era demasiado grande y solo se devolvió su comienzo, y render escribe un archivo PNG por defecto o devuelve Base64 cuando encoding es 'base64', y los resultados que escriben archivos llevan, junto a warnings (avisos en inglés), warningCodes, un código fijo por aviso que permite mostrar un texto propio según el código (requiere 3-Paper PDF 1.1.0, null con versiones anteriores); las capacidades se declaran como en los scripts AutoJs6: la lectura requiere files, escribir archivos requiere además files.write, el OCR además ocr, y el visor files y ui
* `Nuevo` El módulo pdf añade los métodos de los scripts AutoJs6 para leer y rellenar formularios (forms, fillForm), añadir marcas de agua (watermark), encabezados, pies de página y números de página (stamp), añadir una capa de texto (addTextLayer), comprimir (compress), modificar la información del documento (setInfo) y el índice (setOutline) y crear PDF con texto buscable (makeSearchable), junto con sus formas Async, también en los documentos abiertos (requiere 3-Paper PDF 1.1.0 o posterior; con 1.0.0 se rechazan con UNSUPPORTED y un aviso para actualizar); salvo forms, que solo requiere files, requieren además files.write, y makeSearchable además ocr; los campos llamados signal o timeoutMs en los values de fillForm se rellenan como campos del formulario, no se toman como opciones de cancelación
* `Nuevo` Los argumentos del módulo pdf de más de 32 KiB llegan a AutoJs6 automáticamente a través de un archivo temporal privado del plugin, de modo que se puede reescribir un índice largo o generar un PDF a partir de un texto largo; los argumentos admiten hasta unos 16 MiB y los mayores fallan con un error que indica el límite (requiere AutoJs6 6.8.1 o posterior)
* `Nuevo` El módulo xlsx de Node.js y Worker coincide con los scripts AutoJs6 (requiere 3-Tally Sheet 1.0.0 o posterior y AutoJs6 6.8.1 o posterior): la lectura y escritura de hojas xlsx, xls, csv y tsv, la adición de filas, la conversión de formatos, la unión, la división y la eliminación de duplicados, el cifrado y el descifrado, la apertura de libros para editar celdas, estilos, celdas combinadas, formatos condicionales y validación de datos, la escritura en flujo de hojas grandes, la apertura del visor de hojas y los demás métodos, junto con sus formas Async, devuelven Promise que cancel() puede cancelar, y onProgress en las opciones recibe el progreso; sheet.eachRow llama a una función por cada bloque de filas o lee los bloques con for await, y las fechas se leen y escriben como Date; las capacidades se declaran como en los scripts AutoJs6: la lectura requiere files, escribir archivos requiere además files.write, y el visor files y ui
* `Nuevo` Las hojas xlsx tienen las propiedades dinámicas index, rows, cols y dimension de los scripts AutoJs6, y cada lectura devuelve una Promise del valor actual; las sesiones del visor de hojas tienen los mismos miembros de eventos que en los scripts AutoJs6 (emit, emitSticky, prependListener, listeners, setMaxListeners, etc.); en la escritura en flujo, las llamadas sin await también se ejecutan en el orden del script, y tras fallar un envío o cancelarse con cancel(), solo se vuelven a enviar las filas que el plugin aún no ha aceptado, sin escribir ninguna fila dos veces
* `Nuevo` El módulo xlsx añade los métodos de los scripts AutoJs6 para rellenar plantillas (fill), convertir hojas en imágenes (renderImage, también en hojas abiertas), añadir, leer, modificar y eliminar los gráficos de una hoja (addChart, charts, updateChart, removeChart) y añadir gráficos durante la escritura en flujo (writer.addChart), junto con sus formas Async (requiere 3-Tally Sheet 1.1.0 o posterior; con 1.0.x se rechazan con UNSUPPORTED y un aviso para actualizar); sin ruta de salida, renderImage devuelve una imagen como las del módulo images, que se libera con images.recycle; fill, renderImage y writer.addChart requieren además files.write, y los métodos de gráficos de una hoja solo files; con 3-Tally Sheet 1.1.0 también se pueden leer y escribir hojas de cálculo ods (salvo con la escritura en flujo)
* `Nuevo` XlsxError del módulo xlsx incluye las propiedades cause, sheet y ref cuando se conocen, como en los scripts AutoJs6; cuando renderImage se rechaza con LIMIT_EXCEEDED por superar los límites de una sola imagen, la propiedad maxScale indica la mayor escala (scale) que cabe
* `Nuevo` Opción format del método xlsx.fill, para elegir el formato de salida (xlsx, xlsm, xls u ods), con prioridad sobre la extensión de la ruta de salida
* `Nuevo` Los scripts de Node.js pueden iniciarse desde 3-Probe Debugger en modo de espera del depurador (requiere 3-Probe Debugger 1.0.0 o posterior y AutoJs6 6.8.1 o posterior): el puerto de depuración solo escucha en 127.0.0.1, el puerto 0 asigna uno libre y dos scripts depurados a la vez usan cada uno su propio puerto; el script no empieza hasta que se conecta el depurador, puede detenerse en la primera línea de código (como --inspect-brk de Node) y se alcanzan los puntos de interrupción puestos antes del inicio; si ningún depurador se conecta a tiempo, la ejecución termina con un error o continúa con normalidad, según se elija
* `Correccion` Mediante process.binding('inspector') un script podía escuchar depuradores en direcciones de red distintas de 127.0.0.1, su waitForDebugger podía dejar el script bloqueado indefinidamente y callAndPauseOnStart con argumentos incorrectos cerraba el proceso de forma abrupta
* `Mejora` Las declaraciones TypeScript de video / audio siguen las opciones de 3-Slate Studio punto por punto: las opciones y resultados de cada método y los campos de una línea de tiempo de compose tienen tipos exactos, que el editor puede sugerir y comprobar; las formas que el plugin no acepta (el formato webp de frames, height en frame / thumbnail, una cadena dither en toGif) desaparecen de las declaraciones, y flip acepta both; sin tamaño, video.record toma un tamaño predeterminado adecuado a los codificadores H.264 del dispositivo
* `Mejora` La declaración TypeScript de images.getScreenCaptureOptions incluye las propiedades shared y participants (requiere AutoJs6 6.8.1 o posterior), que indican si esta ejecución comparte su sesión de captura de pantalla con otros scripts, ejecuciones o páginas web y cuántos participantes tiene la sesión en ese momento
* `Mejora` Las declaraciones TypeScript de speech incorporan las nuevas opciones y campos de 3-Macaw Speech 1.7.0 (requiere AutoJs6 6.8.1 o posterior): la opción timestamps del reconocimiento, de listen y del thenListen de wake con las palabras con tiempos (words) de los resultados, el autoYield de wake (ceder el micrófono mientras otra aplicación graba), el autoYield de speech.resident.set y los paused / autoYield que devuelve get, el código de error MICROPHONE_BUSY y los nombres de función speechTimestamps, speechPause y speechAutoYield; pausar y reanudar la activación solo se ofrece en los scripts de AutoJs6, Node.js no tiene esos miembros
* `Mejora` En las aplicaciones empaquetadas con AutoJs6 6.8.1 o posterior, los módulos gallery, camera, terminal, installer, plugins.tools y yolo no están disponibles (solo se ofrecen en AutoJs6), y Node.js y los Workers se comportan como los scripts de AutoJs6: isAvailable devuelve false, terminal.state devuelve 'unavailable', installer.status devuelve {available: false, reason}, installer.authorizer.available y plugins.tools.list / providers devuelven un array vacío, y los demás métodos se rechazan con PACKAGED_APP_UNAVAILABLE, esté o no instalado el plugin correspondiente en el dispositivo
* `Mejora` En las aplicaciones empaquetadas con AutoJs6 6.8.1 o posterior, los módulos video / audio solo pueden grabar y files.batchRename solo conserva sus miembros de historial (el procesamiento y el cambio de nombre necesitan plugins que solo se usan en AutoJs6), y Node.js y los Workers se comportan como los scripts de AutoJs6: isAvailable de video / audio devuelve false y cancelAll devuelve 0, files.batchRename.isAvailable devuelve false, history devuelve un array vacío, deleteHistory devuelve false, clearHistory devuelve 0, undo se rechaza con UNDO_UNAVAILABLE, y los demás métodos se rechazan con PACKAGED_APP_UNAVAILABLE, esté o no instalado el plugin correspondiente en el dispositivo
* `Mejora` Compilar el plugin desde el código fuente ya no requiere Git LFS: la biblioteca de Node.js libnode.so se descarga de una Release de GitHub y se verifica durante la compilación
* `Mejora` Se reemplazaron los enlaces a autojs6.com por sus direcciones en GitHub (el dominio caduca en marzo de 2027)

# v2.1.0

###### 2026/11/01

* `Nuevo` Los módulos Node.js y Worker ui, floaty, web, compose, terminal, toast, los controles de ventana de console y rawInput / input coinciden con los scripts AutoJs6, con interfaces en AutoJs6 y resultados como Promise; usar terminal requiere declarar la nueva capacidad terminal
* `Nuevo` Los miembros Node.js y Worker automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, selectores globales y oyentes de teclas/toques de events coinciden con los scripts AutoJs6, con acciones y consultas que devuelven Promise; controlar el servicio de accesibilidad, interceptar teclas, escuchar toques y usar yolo requiere declarar respectivamente las nuevas capacidades accessibility.service, events.key.intercept, events.touch y yolo
* `Nuevo` Los miembros Node.js y Worker colors.theme, gallery (requiere 3-Maple Image), files.batchRename (requiere Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage y speech.tag; los tres primeros requieren declarar respectivamente las nuevas capacidades theme, gallery y batch_rename, desactivadas de forma predeterminada; las aplicaciones empaquetadas con firma independiente no pueden llamar a 3-Maple Image ni Batch Rename
* `Nuevo` Los objetos Flow ofrecen await() y sync(timeout), ambos devuelven Promise sin bloquear el hilo del script y se usan como await chain.sync(); superar timeout (milisegundos) rechaza con TIMEOUT mientras el flujo continúa, igual que en los scripts AutoJs6
* `Correccion` Un waitFor de una sesión terminal seguido inmediatamente de write podía perder una salida reflejada muy rápidamente y agotar el tiempo de espera
* `Correccion` new Worker(__filename) lanzaba SyntaxError cuando el proyecto no tenía package.json
* `Correccion` Las rutas relativas de files.open, files.toFile y zip no se resolvían desde el directorio del script, impidiendo encontrar archivos junto a él
* `Correccion` Los errores de métodos de objetos Color usaban tipos distintos a los del módulo colors
* `Mejora` Si el sistema deniega la lectura/escritura de almacenamiento compartido por files (EACCES / EPERM), AutoJs6 muestra un aviso para abrir los ajustes y autorizar Node.js Runtime ("Acceso a todos los archivos" desde Android 11, "Almacenamiento" en versiones anteriores); los errores fs no capturados también activan el aviso, como máximo una vez por ejecución y sin cambiar el error
* `Mejora` Las llamadas setTimeout, setInterval y setImmediate programadas dejan de ejecutarse tras process.exit(), igual que en Node.js nativo
* `Mejora` sysprops.getInt / getBoolean devuelven null para propiedades inexistentes, timers.setIntervalExt devuelve un id numérico y las opciones de funciones de tareas aceptan null, igual que en los scripts AutoJs6
* `Mejora` Los resultados ocr incluyen un objeto extras de solo lectura, y las declaraciones incluyen opciones de reconocimiento como useOpenCL y mergeLine
* `Mejora` Las declaraciones de speech.models.list incluyen updateAvailable y latestVersionCode para detectar nuevas versiones de los modelos instalados (requiere 3-Macaw Speech 1.4.0 o posterior)

# v2.0.0

###### 2026/10/30

* `Nota` Desde el plugin 2.0.0 los scripts se ejecutan con Node.js 26, que elimina algunas API obsoletas en Node.js 24 (por ejemplo SlowBuffer, la opción recursive de fs.rmdir, constantes como fs.F_OK, assert.CallTracker y node:_stream_wrap); los scripts que las usan deben actualizarse. Para seguir con Node.js 24, desinstale la versión 2.x e instale una versión 1.x (el proyecto ya no se mantiene; ni 1.x ni 2.x recibirán más actualizaciones)
* `Nota` Los addons nativos (.node) compilados directamente contra V8 deben recompilarse para Node.js 26; los addons de Node-API no se ven afectados
* `Nuevo` El objeto global Temporal incluido en Node.js 26 maneja fechas, horas, zonas horarias y calendarios sin bibliotecas adicionales
* `Nuevo` Módulos app, shell y shizuku para Node.js y Workers coherentes con los scripts de AutoJs6, incluido iniciar, desinstalar y detener apps duplicadas (clonadas); los comandos se ejecutan mediante Shizuku, root o la shell normal, la primera disponible, y devuelven Promises
* `Nuevo` Módulos de información del sistema para Node.js y Workers coherentes con los scripts de AutoJs6: autojs, installer, memory, settings, sysprops, power_manager y autojs6:system (setScreenMetrics también escala los toques y gestos de accesibilidad), además de interruptores y canales de notificación, dialogs.build, engines para listar y detener scripts del host, plugins.extend y plugins.tools
* `Nuevo` Módulos device, sensors y media para Node.js y Workers coherentes con los scripts de AutoJs6: modelo del dispositivo, comprobaciones de pantalla y fabricante, todas las opciones de vibración y de pantalla encendida, eventos de sensores, reproducción de música y escaneo de medios; leer identificadores del dispositivo requiere la nueva capacidad device.identifiers
* `Nuevo` colors/Color, files, zip, mime y el registro de tiempos para Node.js y Workers coherentes con los scripts de AutoJs6; dayjs, pangu.js, cheerio y banana-i18n están disponibles mediante autojs6:global, y las solicitudes axios de los Workers las atiende el hilo principal
* `Correccion` Los proxies Packages / java / android que instala rhino.install() fallaban al leer campos estáticos, llamar a describe(), llamar a métodos estáticos o crear objetos con new
* `Correccion` shell.exec fallaba ocasionalmente con ERR_STREAM_DESTROYED cuando el comando terminaba rápidamente
* `Mejora` Node.js 26 ya no incluye corepack; el plugin sigue incluyendo corepack 0.36.0 y su uso en el terminal no cambia
* `Mejora` Las declaraciones TypeScript de worker_threads cubren las opciones, la cancelación, los tiempos de espera y el diagnóstico de WorkerPool, con tipos sin necesidad de @types/node
* `Mejora` La biblioteca de Node.js se compila con el NDK r29 y mantiene la alineación de página de 16 KB en las tres ABI; el script de aceptación de versiones ejecuta la regresión completa en dispositivo, genera un informe JSON y mide el arranque en frío
* `Dependencia` Actualización de Node.js 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3) con bibliotecas Android compiladas desde el código fuente para las tres ABI
* `Dependencia` Actualización de npm 11.19.0 -> 11.20.0

##### Para mas historial de versiones

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-es.md)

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

Los parametros de build vienen de `version.properties`, el SDK minimo actual es 24 y el SDK objetivo es 37.

La biblioteca de ejecución de Node.js `libnode.so` (una por ABI) no se guarda en Git. Se publica como archivos gzip (`.so.gz`) en la Release de GitHub [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), y los nombres de archivo, tamaños y resúmenes SHA-256 de los archivos comprimidos y de los descomprimidos figuran en `app/libnode.lock.json`.

- Descarga automática: antes del build nativo, la tarea de Gradle `:app:prepareNodeLibraries` comprueba `app/src/main/jniLibs/<abi>/libnode.so`. Si falta el archivo o su SHA-256 no coincide, descarga el archivo comprimido de esa Release, lo verifica, lo descomprime y verifica el resultado, y el build falla si algún resumen no coincide. Con archivos que coinciden no se necesita acceso a la red.
- Colocación manual: si el build no puede acceder a la red, descarga el archivo `.so.gz` de cada ABI de esa Release, descomprímelo, cámbiale el nombre a `libnode.so` y colócalo en `app/src/main/jniLibs/<abi>/`; el build lo verifica de la misma forma.
- Otras ubicaciones de descarga: indica con la propiedad de Gradle `-Pautojs6.libnode.baseUrl=<url>` o la variable de entorno `AUTOJS6_LIBNODE_BASE_URL` un directorio que contenga estos archivos comprimidos con sus nombres de la Release; se admiten direcciones `https://`, `http://` y `file:///`.

******

### Estructura De Recursos

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` contiene descripciones localizadas del plugin; `plugin_instruction.md` contiene instrucciones de uso mostradas por el host. README y CHANGELOG se generan desde fuentes JSON con `.python/generate_markdown.py`.

******

### Enlaces

******

- Documentacion de AutoJs6: https://supermonster003.github.io/AutoJs6-Documentation
- Proyecto oficial Node.js: https://github.com/nodejs/node
- Plan de build del runtime Node.js: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
