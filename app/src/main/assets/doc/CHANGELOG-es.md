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

# v1.32.0

###### 2026/10/29

* `Nuevo` Control de tareas ai.agent, eventos y contexto/resultados de scripts registrados para Node.js, Bun y Workers, con autorización explícita para las aplicaciones empaquetadas
* `Nuevo` Módulos de herramientas util, species, s13n, fmt/cvt y jsox y funciones globales de datos para Node.js y Workers, coherentes con los scripts de AutoJs6 e importables con nombres como autojs6:util
* `Correccion` web.cancelFileChooser() llamado justo después de chooseFiles() podía dejar abierto el selector de archivos
* `Mejora` Los resultados y errores de jsox y de la conversión de unidades de bytes coinciden ahora con los scripts de AutoJs6, y jsox.extend/extendAll amplían directamente Math, Array y Number del hilo actual

# v1.31.0

###### 2026/10/22

* `Nuevo` Generación de texto con IA, transmisión, catálogo de modelos y sesiones persistentes para Node.js, Bun y Workers, con cancelación y consentimiento por aplicación en 3-Stone AI

# v1.30.0

###### 2026/10/21

* `Nuevo` Flow within/scope para Node.js, Bun y Workers, con raíces de búsqueda heredadas, navegación por brújula, proyecciones tipadas y sobrecargas press/swipe/gesture/gestures

# v1.29.0

###### 2026/10/21

* `Nuevo` Clics avanzados, desplazamiento, entrada, recopilación de listas y espera de eventos reales de Flow para Node.js, Bun y Workers, con suscripciones listas, validación de instantáneas y cancelación

# v1.28.0

###### 2026/10/21

* `Nuevo` Cadenas asíncronas flow y esperas de condición/estabilidad para Node.js, Bun y Workers, con cancelación de ramas, reintentos por paso e instantáneas de la interfaz del anfitrión

# v1.27.0

###### 2026/10/21

* `Nuevo` Node.js/Worker: Conexiones de correo, mensajes, adjuntos y vigilancia de buzones, con cancelación y limpieza de Workers

# v1.26.0

###### 2026/10/21

* `Nuevo` Node.js/Worker: Lectura de EPUB, exportación de recursos, búsqueda y sesiones del lector con eventos

# v1.25.0

###### 2026/10/20

* `Nuevo` API speech de reconocimiento y gestión de modelos para Node.js, Bun y Workers con WAV/PCM, dictado y activación por voz, instalación/importación, síntesis y cancelación

# v1.24.0

###### 2026/10/20

* `Nuevo` API de síntesis de voz para Node.js, Bun y Workers con consultas de motores y voces, lectura, silencio, archivos de audio y eventos de tareas

# v1.23.0

###### 2026/10/20

* `Nuevo` Callbacks Java, subclases generadas y carga de JAR/DEX para Node.js, Bun y Workers, con resultados Promise, llamadas a la superclase y limpieza al terminar

# v1.22.0

###### 2026/10/20

* `Nuevo` Interoperabilidad Java/Android para Node.js, Bun y Workers, con constructores y miembros públicos, matrices, valores long exactos, sobrecargas explícitas y referencias Context
* `Correccion` Error de importación ESM en Node.js cuando el módulo anfitrión exporta un nombre reservado como java.new

# v1.21.0

###### 2026/10/19

* `Nuevo` Objetos Android para Node.js, Bun y Workers, con Paint, ColorStateList, colores del tema y URI FileProvider
* `Nuevo` API persistentes de calendario e IntentTask para Node.js y Bun, con tareas diarias, semanales, mensuales, anuales, únicas, de cuenta atrás y de difusión

# v1.20.0

###### 2026/10/19

* `Nuevo` Control del dispositivo y diálogos para Bun y Workers de Node.js, con brillo, volumen y limpieza independiente de ventanas

# v1.19.0

###### 2026/10/19

* `Nuevo` Eventos y notificaciones del anfitrión para Bun y Workers de Node.js, con limpieza independiente de suscripciones y notificaciones

# v1.18.0

###### 2026/10/19

* `Nuevo` Shell del anfitrión con flujos, autorización Shizuku y limpieza de procesos para Bun, Node.js y Workers

# v1.17.0

###### 2026/10/19

* `Nuevo` Muestras y suscripciones de sensores para Bun y Workers de Node.js, con cancelación y liberación automática de escuchas
* `Correccion` Escuchas de sensores retenidas tras cancelación, fallo de sondeo o registro durante la destrucción del proveedor

# v1.16.0

###### 2026/10/19

* `Nuevo` API database/sqlite del anfitrión para Bun y Workers de Node.js, con consultas parametrizadas, transacciones y persistencia
* `Correccion` database/sqlite.open ignoraba timeoutMs/signal en opciones de objeto y aceptaba objetos vacíos como nombres de bases

# v1.15.0

###### 2026/10/18

* `Nuevo` Adaptador para compartir pantalla WebView, captura de audio mediante servicio en primer plano y grabacion de camara nativa en segundo plano para Node.js/Bun y Node Worker

# v1.14.0

###### 2026/10/18

* `Nuevo` Audio y video en directo con WebView getUserMedia/MediaRecorder, espera de Promise de pagina, solicitudes explicitas de permisos multimedia Android y ciclo de vida de Worker

# v1.13.0

###### 2026/10/18

* `Nuevo` Node.js/Worker: Captura de vídeo WebView y audio AAC/M4A en primer plano, con opciones multimedia, plazos configurables y limpieza de archivos temporales

# v1.12.0

###### 2026/10/18

* `Nuevo` Node.js/Worker: Captura WebView de fotos completas, selección de archivos y directorios, lectura de bytes y descargas blob/data hacia los destinos elegidos

# v1.11.0

###### 2026/10/18

* `Nuevo` Node.js/Worker: Descargas HTTP(S) de WebView, selección de archivos del sistema y callbacks asíncronos WebViewClient/WebChromeClient con reglas nativas de navegación y recursos

# v1.10.0

###### 2026/10/18

* `Nuevo` Node.js/Worker: Carga WebView y resultados JavaScript, paneles Drawer, navegación y menús Toolbar, páginas ViewPager y eventos nativos asíncronos

# v1.9.0

###### 2026/10/18

* `Nuevo` Node.js admiten formularios y diseños XML comunes, propiedades View asíncronas, asignaciones ordenadas, recuperación de errores y Workers

# v1.8.0

###### 2026/10/18

* `Nuevo` Node.js admiten identificadores View de cada ejecución, fábricas AndroidView asíncronas, contenedores XML Compose, limpieza de Workers y aplicaciones empaquetadas

# v1.7.0

###### 2026/10/18

* `Nuevo` Los proyectos y scripts Node.js se empaquetan como aplicaciones con firma independiente, usan el plugin externo Node.js Runtime y muestran instrucciones de instalación cuando no está disponible
* `Nuevo` screen_metrics y autojs6:compat ofrecen cX/cY/cXy/cYx asíncronos con la pantalla actual y bases por ejecución, con comprobaciones de cobertura y ejemplo ESM
* `Nuevo` Node.js y Bun admiten OpenCC asíncrono, códecs de imagen, lectura de píxeles, transformaciones y búsqueda de colores; acceso a archivos de imagen de Bun autorizado por separado
* `Nuevo` Los Workers de Node.js usan OpenCC e imágenes mediante el runtime padre, con CJS, ESM, Workers anidados y transferencia binaria
* `Nuevo` Los Workers de Node.js ofrecen pinyin, pinyin4j, controles de consola y coordenadas, compartiendo el estado padre y conservando los flujos nativos
* `Nuevo` El hilo principal de Node.js y los Workers admiten grabacion H.264 MP4 con audio AAC de microfono, reproduccion o mixto, capturas simultaneas y limpieza de grabaciones Worker sin guardar
* `Nuevo` Node.js images admite filtros avanzados, conversión de color, búsquedas multicolor, círculos, métricas de similitud y carga de URL
* `Nuevo` Node.js images admite extracción y coincidencia SIFT/ORB con coordenadas de escena, geometría ObjectFrame y handles Mat/características por ejecución
* `Nuevo` Node.js images admite cuantización PNG y compresión con métricas de calidad/memoria, resultados binarios y salida mediante descriptor de archivo
* `Nuevo` Node.js UI y Compose admiten diseños nativos, componentes de datos, estado reactivo y eventos, con permisos independientes y cierre automático
* `Correccion` Pinyin/Pinyin4j llaman de forma asíncrona a los proveedores del anfitrión en lugar del pequeño diccionario local; los controles de consola Android se ejecutan en el anfitrión y devuelven Promises; se completan los tipos de gestos e input_observer
* `Correccion` Node.js images.captureScreen deja de enviar opciones de consentimiento al procesamiento de capturas, permitiendo capturas normales y durante la grabación
* `Dependencia` Se incorporaron las correcciones de seguridad de OpenSSL 3.5.9 al entorno Android de Node.js 24.21.0

# v1.6.0

###### 2026/10/09

* `Nuevo` La página de ajustes del plugin permite elegir 1-8 ejecuciones simultáneas (2 por defecto) y un límite de cola (sin límite por defecto); los scripts adicionales esperan en FIFO, los cambios conservan las tareas aceptadas e idleExitMs libera los procesos inactivos
* `Correccion` El asistente de proyectos deja de rechazar dependencias nativas, scripts de ciclo de vida npm, package exports e Inspector compatibles; conserva la comprobación de permisos declarados del anfitrión
* `Mejora` fs, fs/promises y node:sqlite son los módulos nativos de Node.js: desaparecen la denegación de /proc, /sys, /dev propia del runtime y su capa de validación de rutas, la accesibilidad de los archivos la deciden únicamente los permisos de Android, las API de archivos asíncronas se ejecutan en el pool de hilos de libuv en lugar de bloquear el bucle de eventos, y los errores de ruta llevan los códigos propios de Node.js (ERR_AUTOJS6_FS_NUL_BYTE, ERR_AUTOJS6_FS_PATH_ESCAPE, ERR_AUTOJS6_FS_SCOPED_PATH y ERR_AUTOJS6_SQLITE_FILE_OPERATION_UNSUPPORTED ya no los producen las operaciones de archivos ni de base de datos)
* `Mejora` process.cwd y process.chdir tienen el comportamiento nativo de Node.js; una ejecución entra en su directorio de trabajo con un chdir real y las rutas relativas las resuelve el propio Node.js
* `Mejora` ATTACH de node:sqlite (incluidos nombres de archivo por parámetro enlazado o expresión), VACUUM INTO, los PRAGMA de directorio y setAuthorizer son comportamiento nativo de SQLite; enableLoadExtension y allowExtension siguen las comprobaciones de estado propias de Node.js
* `Mejora` La biblioteca de ejecución de Node.js se compila con los datos ICU completos (--with-intl=full-icu), de modo que Intl y el formato regional coinciden con el Node.js de escritorio y NODE_ICU_DATA ya no es necesario
* `Mejora` crypto.createPrivateKey y las API de firma aceptan claves OpenSSL STORE en forma de URL file: (se elimina el parche de desactivación exclusivo de Android)
* `Mejora` Todos los módulos integrados de Node.js (cluster, domain, repl, trace_events, wasi, constants, node:sea y el resto) se devuelven tal como Node los exporta, directamente desde el inventario module.builtinModules de Node; require, require.resolve, import, process.getBuiltinModule y module.isBuiltin se comportan como en escritorio, y solo worker_threads, child_process, inspector y los módulos de red nativos conservan una puerta a nivel de solicitud; node:wasi queda disponible junto con la eliminación del límite /proc (en la libnode actual, compilada sin trazado, trace_events lanza ERR_TRACE_EVENTS_UNAVAILABLE exactamente como Node)
* `Mejora` process conserva solo la gestión del ciclo de vida de exit; dlopen, abort, kill, umask, binding, report, features y las llamadas de identidad POSIX usan Node; os es nativo, homedir y tmpdir siguen HOME/TMPDIR y userInfo devuelve el usuario Android de la aplicación
* `Mejora` supportedAbis en la información del plugin (INFO) y en los diagnósticos de ejecución procede ahora de la meta-data de manifiesto org.autojs.plugin.contract.SUPPORTED_ABIS escrita en la compilación (plugin nativeAlignment de AutoJs6-Gradle-Platform-Versions 1.9.0 o posterior), es decir, todas las ABI para las que se compila el plugin y no el split instalado; sin esa meta-data recurre a las ABI empaquetadas en los APK instalados, y se eliminan las constantes ABI escritas a mano
* `Mejora` La carga de módulos es el loader CommonJS / ESM nativo de Node.js: require, require.resolve, require.cache, require.extensions, Module._resolveFilename, module.register, import(), import.meta y require(esm) son nativos, y la entrada se ejecuta como módulo principal de Node (require.main === module, __filename / process.argv[1] son realpaths); el runtime solo registra module.registerHooks que sirven los módulos de runtime autojs6:* y los shims de compatibilidad (esquema autojs6:; un paquete npm instalado sigue ocultando al shim del mismo nombre), la barrera de builtins por solicitud, las fuentes de módulos adjuntas a la solicitud / materializadas por el provider / de la instantánea TypeScript y la fuente en línea de la entrada; desaparecen el linker vm.SourceTextModule, el resolver propio, la reescritura de import() dinámico y las guardas eval / Function, y las claves de solicitud esmEnabled / dynamicImportEnabled ya no tienen efecto
* `Mejora` Los Workers nativos admiten anidación, MessagePort, stdio, argv, execArgv y precargas heredadas; se eliminan los límites del plugin sobre cantidad y tiempo de arranque, resourceLimits aporta valores predeterminados modificables y WorkerPool no limita por defecto la cola ni la duración de las tareas; Inspector sigue la solicitud y la compilación
* `Mejora` autojs6:bridge.callAutoJs está disponible en Workers y Workers anidados mediante MessagePorts de sus padres, conservando permisos, errores, tiempos de espera y cancelación del broker del host; worker-host-bridge demuestra la lectura de información real del dispositivo e incluye declaraciones TypeScript para la API
* `Mejora` Las entradas y los módulos importados .ts / .mts / .cts siguen necesitando JavaScript generado por el Compiler del host; se mantienen el mapeo de instantáneas y la compilación bajo demanda del provider v3. Los errores nativos de Node sustituyen los antiguos códigos AutoJs6 de ESM e importación dinámica.
* `Mejora` Los scripts principales y Workers cargan addons nativos Android mediante Node; process.dlopen y .node son nativos y no requieren listas propias de firmas o hashes; native-addon incluye tres ABI alineadas a 16 KB y compilación NDK/CMake sin conexión; ABI incorrectas o binarios dañados producen errores Node como ERR_DLOPEN_FAILED, sin incluir NDK ni Python en el dispositivo
* `Mejora` Inspector funciona en Debug y Release con permiso explícito del anfitrión; inspector e inspector/promises conservan los módulos nativos de Node, con Session en scripts y Workers, escucha solo en 127.0.0.1 y sin esperas bloqueantes; sin permiso url() devuelve undefined y se impiden la activación y la creación de Session
* `Mejora` install/update/remove de package_manager aceptan especificaciones npm y ejecutan el npm incluido en el espacio de trabajo; npm.cli/exec/runScript/pack usan la CLI real, con registry/proxy/ciclo de vida según npm y .npmrc del proyecto, salida en tiempo real y códigos de error npm; los archivos CLI se preparan al primer uso y las solicitudes de objeto conservan el contrato del almacén local del anfitrión
* `Mejora` Inicio de scripts más rápido al evitar inicializaciones Web API innecesarias y activar por defecto la caché de compilación portátil nativa de Node para espacios de trabajo y Workers; reutilización entre copias e invalidación de fuentes modificadas a cargo de Node
* `Mejora` Los metadatos describen las funciones implementadas sin estados provisionales; los ejemplos UI indican los proveedores anfitriones necesarios y se eliminan los campos de mercado y actualización de plugins sin plan

# v1.5.7

###### 2026/10/05

* `Mejora` Los iconos del centro de plugins usan los tamaños, posiciones, imágenes claras y oscuras y fondos circulares ajustados en Icon Studio, conservando fuentes y parámetros reproducibles
* `Mejora` Los iconos de información de la aplicación de Android comparten las imágenes y los fondos claros y oscuros de Icon Studio, conservando las imágenes transparentes del centro de plugins y las opciones del lanzador

# v1.5.6

###### 2026/09/19

* `Nuevo` Un error fatal de Node.js en una ranura del runtime (heap de JavaScript agotado, comprobación interna fallida) ahora deja el informe de diagnóstico propio de Node en la caché del plugin (crash/<executionId>.json, escrito antes del abort; no se instala ningún manejador de señales): el resultado de fallo lleva su evento, cifras del heap, pila JS y ruta en slotExit.crash y en el mensaje de error (por ejemplo CRASH_NATIVE (SIGABRT; see the logcat tombstone; Node.js fatal error: Allocation failed - JavaScript heap out of memory; JS heap 61.9 MB used of 64.0 MB limit; report .../crash/<executionId>.json)), y getRuntimeInfo expone el informe más reciente como lastCrash incluso tras reiniciar el despachador; la nueva opción de solicitud maxOldGenerationSizeMb limita el heap JS de una ejecución (generación vieja de V8, en MB), que es también como la prueba de regresión reproduce el fallo
* `Correccion` Se corrigió la muerte de la ranura del runtime por agotamiento del heap de V8 (informado como CRASH_NATIVE / SIGABRT) al hacer require de un módulo CommonJS grande: el enmascarado de comentarios y cadenas del cargador concatenaba carácter a carácter, por lo que un módulo de 22 MiB necesitaba unos 700 MB de heap; ahora emite tramos con el mismo resultado (unos 44 MB) y los escaneos de import / export de CommonJS saltan entre candidatos en lugar de comprobar cada carácter
* `Correccion` Advertencias de lectura de SDK XML v4 con AGP 9.1 y comprobaciones de alineación nativa de APK activadas por error al ensamblar pruebas unitarias JVM, mediante los plugins de compilación compartidos 1.8.3

# v1.5.5

###### 2026/09/18

* `Correccion` La versión y el resumen del catálogo de capacidades que informa runtimeInfo ahora derivan del runtime kit, corrigiendo los valores obsoletos 1.5.0 que 1.5.4 seguía informando
* `Correccion` worker_threads acepta new Worker(code, { eval: true }) como en Node en lugar de tratar el código como ruta de script
* `Mejora` La ruta de compilación TypeScript del host pasa a stable en el catálogo de capacidades y se eliminan los metadatos retirados de legacy stripping; el catálogo de ciclo de vida solo enumera modos de ejecución ejecutables, quitando la superficie packaged_long_running y los nombres reservados node_sandboxed / worker_computation; los metadatos de transporte, admisión y cancelación coinciden con el runtime real
* `Mejora` Los diagnósticos de autojs6:profile describen el runtime real en lugar de las marcas históricas partial / reserved / deferred: acceso a archivos limitado por Android, el subconjunto de process, los canales de worker, el pool de procesos y las decisiones de WASI / native addon
* `Mejora` Auditoría de ejemplos: packaged-esm, packaged-dynamic-import, require-esm, wasm-basic, wasm-plugin y desktop-parity-suite pasan a stable; las dos suites de paridad ejecutan sus fragmentos en lugar de imprimir texto de catálogo; compile-cache se marca como no aplicable y se elimina el ejemplo package-install, que solo mostraba metadatos
* `Mejora` La carga de módulos sigue el acceso a archivos de Android como en Node: require, import y Worker aceptan rutas absolutas, destinos en directorios superiores y URL file: (/proc, /sys y /dev siguen denegados); la búsqueda en node_modules permanece anclada al espacio de trabajo
* `Mejora` Los mensajes de Worker y los observadores de fs siguen los límites nativos de Node: se eliminan los topes de 64 KB por mensaje y 32 en cola, y las cuotas de 16 observadores / 64 eventos por segundo; solo la memoria de Android los limita
* `Mejora` Dentro de los workers process.exit() termina solo el hilo del worker como en Node y process.getBuiltinModule() sigue la lista de builtins permitidos del worker en lugar de estar deshabilitado
* `Mejora` Los workers resuelven especificadores de paquete sin ruta a través del node_modules del espacio de trabajo como en Node (condiciones exports, main, index, autorreferencia) en lugar de rechazarlos
* `Mejora` El import() dinámico dentro de los workers pasa por el cargador ESM parcial del worker (rutas locales, URL file:, paquetes del espacio de trabajo, builtins permitidos, with { type: "json" }) en lugar de rechazarse
* `Mejora` La muestra host-events pasa a stable tras superar la aceptación manual de tecla física y acceso a notificaciones
* `Mejora` La muestra scheduled-node-task imprime su política de ciclo de vida y puede conservar la tarea programada para una ejecución real de WorkManager; el modo scheduled obtiene regresión del lado del plugin
* `Mejora` El modo de ejecución scheduled pasa a available en el catálogo de capacidades tras una ejecución real del runner programado de WorkManager del host a través del plugin
* `Mejora` media.play() devuelve una sesión de reproducción (pause/resume/seekTo/stop/status) a través del servicio de música de scripts del host, y el nuevo módulo media_store expone un acceso acotado a MediaStore (capabilities/query/get/insert/update/delete/scanFile/exportFile) protegido por las capacidades media.playback / media.library / media.library.mutate; autojs6:compat.media añade los alias estilo Rhino playMusic; ambos requieren la compilación del host correspondiente
* `Mejora` Los ejemplos media-playback / media-library pasan a stable tras la aceptación manual con los proveedores de medios del host ya integrados; la instantánea 1.5.5 del catálogo de capacidades se publica en releases/nodejs-capability-catalog y la tarea de alineación con el host ahora la referencia
* `Mejora` El envoltorio fs elimina sus propias restricciones de opciones: las opciones fs / fd heredado / flags de los streams, watch({ recursive: true }), filtros cp asíncronos (cpSync conserva ERR_INVALID_RETURN_VALUE de Node), patrones glob absolutos / de directorio padre / '!' literal con arrays exclude, type / encoding de readableWebStream y los constructores Stats / Dirent / Dir siguen ahora el Node 24 nativo; filesystemProfile.advancedApis.recursiveWatch informa native
* `Mejora` readdir / opendir recursivos pasan a ser nativos (desaparecen el tope de 4096 entradas y la comprobación realpath por entrada; readdir('/') lista los nombres proc/sys/dev como Node), readlink / chmod / chown / utimes aceptan rutas absolutas y chmod sigue los enlaces simbólicos, y los errores de política fs se reducen a ERR_AUTOJS6_FS_NUL_BYTE / ERR_AUTOJS6_FS_PATH_ESCAPE (límite duro, compartido con el cargador) / ERR_AUTOJS6_FS_SCOPED_PATH mientras los fallos fs ordinarios conservan solo su código Node
* `Mejora` el runtime elimina sus propios presupuestos de código de módulos (16 MiB por módulo, 64 MiB en total, 8192 módulos, recuento de peticiones al provider), una entrada CommonJS recibe __filename / require.main.filename / process.argv[1] absolutos como en Node con require.main.id '.', y fs.mkdtemp* pasa a ser nativo: devuelve el prefijo tal como lo escribió el llamador más el sufijo en la codificación pedida y ya no rechaza un directorio padre que sea enlace simbólico
* `Mejora` node:sqlite delega las operaciones de archivo del SQL a SQLite nativo: ATTACH con un nombre de archivo literal (incluidos los URI file:) se comprueba con el autorizador de SQLite contra el límite /proc, /sys, /dev en lugar de escanear el texto SQL, los destinos de VACUUM INTO pasan la misma comprobación a través del ATTACH interno de SQLite, los PRAGMA de directorio ya no se interceptan, las cadenas URI file: y la base de datos temporal vacía se abren, y setAuthorizer() se compone con esa comprobación (solo se sigue rechazando ATTACH con un nombre de archivo enlazado o calculado)
* `Mejora` Las cuotas del puente se delegan al host: las llamadas que superan la ventana maxPendingBridgeCalls de autojs6:bridge-limits ahora esperan en orden de llegada en lugar de fallar con ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT, el runtime ya no limita por su cuenta el número de handles de imagen, de solicitudes fetch controladas simultáneas ni de conexiones WebSocket controladas (el broker del host sigue aplicando su política), y require('fetch').policy.maxConcurrentRequests / require('websocket').policy.maxConnections se retiran
* `Mejora` Las fachadas puenteadas fetch / WebSocket / axios delegan sus topes al host: tiempos de espera, tamaño de respuesta, número de redirecciones, tamaños de mensaje y de cola y método HTTP se pasan al proveedor del host sin recortar (aplica su propia política), el runtime sigue hasta 20 redirecciones como Node, y los campos hard*/tamaños por defecto retirados de policy se sustituyen por limitsEnforcedBy
* `Mejora` opendir devuelve el fs.Dir perezoso nativo de Node (bufferSize, encoding y recursive van al opendir nativo, ENOENT / ENOTDIR / ERR_DIR_CLOSED son errores de Node; solo dir.path y parentPath conservan la escritura del llamador), y se retira la protección del runtime contra eliminar la raíz de alcance del sistema de archivos, de modo que rm / rmdir de la raíz lo deciden Node y Android como cualquier otra ruta (los códigos de política fs quedan en FS_NUL_BYTE y FS_PATH_ESCAPE)
* `Mejora` El transporte del provider del host adopta los tamaños por fuente / totales / de recuento de peticiones que el host anuncia mediante getNativeDiagnostics() (los valores integrados 16 MiB / 64 MiB / 139264 son solo un respaldo), los cuerpos de respuesta del fetch puenteado llegan por descriptor de archivo (bodyTransport "pfd") y por tanto solo los acota la política maxResponseBytes del host y no el tamaño de transacción de Binder, y una respuesta del host que supere el tamaño de transacción de Binder se notifica de inmediato como ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED (rama del host node-m20-2-binder-body-pfd) en lugar de un tiempo de espera del puente
* `Mejora` Los cuerpos de petición del fetch puenteado y los mensajes WebSocket de más de 256 KiB llegan ahora al host como un descriptor de archivo de solo lectura (bodyTransport / messageTransport "pfd") en lugar de JSON base64 en línea, en hosts que anuncian bridgeRequestBinaryTransport=pfd (rama del host node-m20-2-binder-body-pfd), de modo que las subidas solo las acotan la política de peticiones del host (64 MiB) y maxMessageBytes y no el tamaño de transacción de Binder
* `Mejora` Las respuestas del fetch controlado ahora exponen la URL final del proveedor mediante Response.url (ResponseInit no incluye url, por lo que antes siempre era una cadena vacía)
* `Mejora` La interoperabilidad Java ahora reenvía todas las llamadas a la lista blanca declarativa del host (clase → constructores, métodos estáticos y de instancia, campos; el host los ejecuta por reflexión con primitivos JSON y handles de objetos), el runtime deja de mantener su propia tabla de clases y lee la publicada por el host como java.policy, se añaden getStatic() / describe() y las excepciones del propio miembro se reportan como ERR_AUTOJS6_JAVA_CALL_FAILED
* `Mejora` La precedencia de npm sobre los módulos del runtime se limita ahora a los módulos que sustituyen paquetes npm reales (axios, colors, mime, nanoid, opencc, undici): un paquete homónimo en node_modules ya no reemplaza las fachadas java, fetch, websocket, device ni las demás de AutoJs6, require.resolve sigue la misma regla que require, cualquier nombre de módulo del runtime puede importarse desde ESM, autojs6:profile publica la regla como moduleResolutionProfile y el proxy Packages de Rhino incorpora getStatic() / describe()
* `Mejora` Cuando un proceso de ranura del runtime muere en mitad de un script (eliminado por el low-memory killer, fallo nativo, kill directo), el resultado de error ahora informa el registro de salida del sistema en lugar de un simple DeadObjectException: el mensaje es, por ejemplo, LOW_MEMORY (killed by the system low-memory killer; rss 2.6 GB) o CRASH_NATIVE (SIGABRT; see the logcat tombstone), el resultado incluye slotExit y getRuntimeInfo incluye lastSlotExit (Android 11+; los sistemas anteriores informan que el motivo no está disponible)

# v1.5.4

###### 2026/09/17

* `Correccion` La ejecución integrada deja de imprimir avisos ExperimentalWarning; conserva los eventos warning, advertencias normales, avisos de obsolescencia y errores. La estabilidad de las API de Node y los valores predeterminados del terminal no cambian
* `Mejora` Los flujos de archivos, gzip/deflate/Brotli y la ejecución básica de VM son estables; Debug Inspector, activado explícitamente, es estable dentro de localhost

# v1.5.3

###### 2026/09/16

* `Mejora` Autorización de red local de Android 17 integrada en la activación y los ajustes del plugin, sin página de permisos en el lanzador; sin permiso, el plugin permanece desactivado y se omite el inicio automático sin avisos
* `Mejora` Compatibilidad con Android 17 (SDK 37), controles de permiso de red local propios del plugin y ayuda para recuperar el acceso

# v1.5.2

###### 2026/09/15

* `Mejora` compileSdk sube a 37 (Android 17); targetSdk se mantiene en 36 hasta verificar el comportamiento que depende del objetivo

# v1.5.1

###### 2026/09/15

* `Correccion` El texto de errores fatales y advertencias de Node se escribe en el stderr real en Android además de en logcat, de modo que un terminal muestra las excepciones no capturadas en lugar de salir en silencio
* `Mejora` `libnode.so` recompilado con `--with-intl=small-icu`: `Intl` y los escapes de propiedades Unicode (`\p{...}`) en expresiones regulares están disponibles con datos de configuración regional solo en inglés (`NODE_ICU_DATA` acepta un archivo de datos ICU completo), por lo que corepack puede ejecutar pnpm 11 y Yarn Berry en el terminal de AutoJs6

# v1.5.0

###### 2026/09/14

* `Nuevo` Lanzador de terminal multi-llamada `libnodexe.so` (node / npm / npx / corepack / yarn / pnpm) empaquetado para cada ABI con `DT_RUNPATH $ORIGIN` y alineación de páginas de 16 KB
* `Nuevo` Archivo de npm 11.19.0 y corepack 0.36.0 tomado de la distribución oficial de Node.js 24.21.0, declarado mediante los meta-data de manifest `NODE_CLI_*` (schema 1) y reflejado en runtimeInfo / PluginInfo como la capacidad `nodeCli`

# v1.4.2

###### 2026/09/13

* `Correccion` Informar solo de las ABI nativas presentes en el APK instalado
* `Correccion` Usar fechas de compilación en inglés independientemente del idioma de la máquina
* `Correccion` Metadatos de versión coherentes en los paquetes y archivos de publicación
* `Correccion` Compatibilidad de archivos del espacio de trabajo en Android 7 con aislamiento de descriptores

# v1.4.1

###### 2026/09/13

* `Mejora` Verificación de compilación de la alineación de páginas de 16 KB en bibliotecas nativas de 64 bits, con controles del contrato manifest e informes JSON
* `Mejora` Activación del host, metadatos, documentación traducida y recopilación de APK firmados conforme a las convenciones comunes

# v1.4.0

###### 2026/09/10

* `Nuevo` Las consultas MediaInfo admiten streamNumber desde 0, countGet e infoKind para unidades, descripciones y nombres legibles; Rhino y Node mantienen TEXT del primer flujo por defecto y negocian las capacidades del plugin
* `Correccion` Las rutas de MediaInfo e imágenes admiten rutas absolutas, directorios superiores y nombres válidos; las grabaciones siguen las mismas reglas de acceso de Android con el anfitrión actualizado
* `Correccion` Los errores de capacidades del puente indican las declaraciones node.permissions que faltan sin exigir el perfil pro_compat_opt_in, usado solo para diagnóstico
* `Correccion` El validador de proyectos deja de rechazar rutas fs absolutas o directorios superiores con FS_OUTSIDE_SCOPE; Android determina el acceso real
* `Mejora` Proyectos independientes de eventos Android y grabación de audio de tres segundos, con declaraciones y pasos manuales para captura, OCR, teclas físicas y MediaInfo
* `Mejora` La búsqueda en capturas, el OCR y la grabación AAC de tres segundos superaron la validación manual en un dispositivo; sus ejemplos y fragmentos de paridad Pro con las mismas llamadas son estables
* `Mejora` El ejemplo de validación de eventos indica cómo desactivar temporalmente el atajo de parada con subir volumen; el host actualizado lee node.timeoutMs de project.json para permitir esperas de más de cinco segundos

# v1.3.0

###### 2026/09/09

* `Nuevo` Las suscripciones del puente Node.js envían eventos de sensores, WebSocket, interfaz, ventanas flotantes y entrada mediante callbacks existentes, con on/once/off, colas limitadas y compatibilidad con drainEvents
* `Nuevo` Opción idleExitMs para cerrar el proceso Node.js inactivo y reconectar el siguiente script, con diagnóstico idleForMs y permanencia en memoria por defecto
* `Nuevo` Los objetos globales fetch, Request, Response, Headers, FormData y WebSocket usan las API web nativas de Node; autojs6:fetch y autojs6:websocket mantienen la pila de red del host
* `Nuevo` Añadido node:sqlite nativo con control de rutas, CRUD, transacciones y copias; reporteros nativos node:test y ejemplo ejecutable, con zod, cheerio, date-fns, mqtt y ws en el corpus npm sin conexión
* `Nuevo` Entrada de consola con process.stdin / readline y mensajes JSON por ejecución mediante autojs6:host; postMessage v3 compatible con anfitriones anteriores
* `Nuevo` Las sesiones de captura de Node.js usan el consentimiento de Android y el servicio en primer plano existente, con identificadores de imagen, guardado PNG/JPEG/WebP y limpieza al detenerse o terminar el script
* `Nuevo` Los identificadores de imagen de Node.js admiten recorte, redimensionado, escala de grises, umbralización y búsqueda de plantillas o colores mediante el motor anfitrión, con imágenes independientes y limpieza al terminar
* `Nuevo` Node.js image.toBytes transfiere píxeles PNG o RGBA mediante descriptores de archivo a Buffer nativos, por JNI o el puente de archivos, y libera los adjuntos tras su uso, al vencer el plazo o al terminar
* `Nuevo` Las API Node device ofrecen información actual del sistema, pantalla, batería y memoria, control de brillo y pantalla encendida por tiempo limitado; media permite ajustar el volumen según los permisos de Android
* `Nuevo` autojs6:events observa notificaciones Android, Toast externos, teclas de accesibilidad y eventos de pantalla o batería mediante callbacks, con permisos explícitos y limpieza automática; events nativo de Node mantiene su compatibilidad
* `Nuevo` Node app admite servicios Android, broadcasts y consultas de aplicaciones instaladas; dialogs ofrece entrada de texto, selección y ventanas de progreso que se cierran al terminar el script, y keys incorpora acciones del sistema de accesibilidad
* `Nuevo` Node recorder admite grabación AAC con permiso de micrófono, notificación, límite de duración y limpieza al terminar el script; ui.overlay admite cambios de propiedades, arrastre y envío de eventos
* `Nuevo` Los scripts Node pueden ejecutarse en dos procesos independientes con una cola FIFO compartida y cancelación y entrada dirigidas a cada ejecución
* `Correccion` Corregida la acumulación de solicitudes y respuestas del puente en scripts residentes: se eliminan las solicitudes completadas y se conservan las últimas 32 respuestas con un límite de tamaño para los diagnósticos
* `Correccion` Corregidos los resultados exitosos prematuros que perdían errores asíncronos nativos y códigos de salida tardíos; la finalización sigue la salida final del bucle Node
* `Correccion` Las URL de claves OpenSSL STORE eludían las restricciones del sistema de archivos (leer los bytes de la clave mediante node:fs)
* `Mejora` Se redujo la latencia del puente con transporte JNI/Binder predeterminado y respuestas mediante el bucle de eventos de Node, conservando la alternativa por archivos y los límites de llamadas pendientes
* `Mejora` Restauradas las exportaciones nativas Node.js de stream, crypto, timers, util, node:test y módulos relacionados, manteniendo los límites del sistema de archivos y los directorios del host
* `Mejora` Los workers nativos usan el paralelismo de CPU (hasta ocho), heredan los ajustes de red y archivos y admiten límites por solicitud; las tareas del pool no tienen plazo predeterminado y los ejemplos CPU y WASM ejecutan workers reales
* `Mejora` WASI nativo sigue desactivado para conservar los límites del sistema de archivos; se eliminan los dos ejemplos WASI desactivados y se mantienen WebAssembly y los workers WASM
* `Mejora` Los ejemplos OCR solicitan el consentimiento de Android y reconocen imágenes reales; los plugins OCR o de códigos de barras no disponibles devuelven un error unavailable legible, y los fallos de reconocimiento siguen siendo errores
* `Mejora` Los scripts de Node admiten inicio asíncrono negociado, liberan los hilos Binder durante ejecuciones prolongadas y devuelven los cambios del espacio de trabajo al finalizar, con compatibilidad para hosts síncronos anteriores
* `Dependencia` Actualización de Node.js 24.5.0 → 24.21.0 con bibliotecas Android compiladas desde el código fuente para las tres ABI

# v1.2.0

###### 2026/08/29

* `Nuevo` Se agregó `capabilities()` al facade `mediainfo` y selección explícita de snapshots v1/v2 del plugin a su entrada invocable y `read()`; omitir schema continúa devolviendo el snapshot Node v1 existente propiedad del host
* `Nuevo` Se añadió module-source provider v3 para compilar bajo demanda archivos `.ts/.mts/.cts` creados durante la ejecución mediante PFD acotados por bytes y SHA-256, con un presupuesto de compilación independiente de 30 s, rechazo estable de rutas, enlaces simbólicos y ambigüedad, además de diagnósticos TypeScript y mapeo de pila Source Map del host
* `Nuevo` Se habilitó el acceso al sistema de archivos similar al escritorio dentro de los permisos Android, manteniendo bloqueados `/proc`, `/sys` y `/dev`
* `Nuevo` Se añadieron `accessibility.swipe` y `accessibility.gesture` tras la capacidad dedicada `accessibility.gesture`
* `Nuevo` Se añadieron tiempos límite que cubren la cola y la ejecución de scripts, con el error `ERR_AUTOJS6_SCRIPT_TIMEOUT`; sin límite definido, los scripts pueden seguir ejecutándose indefinidamente
* `Nuevo` Se habilitaron `dgram` (UDP) y `http2` de forma predeterminada, con un error explícito de desactivación para `trace_events`
* `Nuevo` Se añadió depuración local con `inspector`, activada explícitamente en compilaciones Debug, escuchando solo en localhost y conectándose mediante `adb forward`
* `Nuevo` Se añadió una entrada de activación sin interfaz protegida por el permiso del complemento del anfitrión, se completaron las descripciones y se desactivó la copia de seguridad de datos
* `Correccion` TypeScript sin compilar ahora falla de forma cerrada si el host no aporta la salida del compilador; también se mapearon imports dinámicos de snapshot y se normalizaron las pilas generadas/importadas
* `Correccion` Se reemplazó el adaptador ESM parcial basado en snapshots por el linker nativo de V8, corrigiendo exports mutables que no se actualizaban mediante reexports cíclicos
* `Correccion` Se corrigieron las importaciones ESM de las fachadas de compatibilidad de AutoJs6 y el sondeo de sufijos TypeScript inexistentes, manteniendo la prioridad de los paquetes npm instalados
* `Mejora` Se eliminó el fallback legacy de borrado TypeScript basado en regex y su conmutador de solicitud; `.ts/.mts/.cts` raw ahora siempre requieren salida del compilador del host
* `Mejora` Se alinearon el contrato v2 host/plugin, los manifiestos de capacidades y el límite de responsabilidad del runtime solo en el plugin
* `Mejora` Se centralizaron en el repositorio del plugin los ejemplos de Node.js, las declaraciones de TypeScript, el asistente de proyectos, los valores predeterminados del runtime y las comprobaciones de alineación con el host, eliminando los conmutadores Gradle y los recursos de desarrollo duplicados del host
* `Mejora` Se amplió la cobertura npm verificada a 15 paquetes, incorporando axios, express y los paquetes ESM-only nanoid, p-limit y yocto-queue
* `Mejora` El campo de solicitud `executionMode` pasa a determinar el modo del ciclo de vida y el campo sin efecto `runtimeAdapter` queda obsoleto
* `Mejora` Se eliminaron diez ejemplos históricos que solo imprimían estados fijos y se indicó en los tipos la ausencia de proveedores del anfitrión para captura de pantalla, análisis de imágenes y grabación

# v1.1.0

###### 2026/08/18

* `Nuevo` Se añadió streaming en vivo de stdout/stderr y cancelación cooperativa mediante `node::Stop`
* `Nuevo` Se sustituyó el rechazo BUSY por una cola serial limitada a tres esperas y se añadió el ciclo de vida de scripts residentes de larga duración
* `Nuevo` Se habilitaron por defecto los módulos de red nativos de Node, `worker_threads` y `child_process`, y se verificaron diez paquetes npm populares de JavaScript puro
* `Mejora` Se añadieron espacios direct-run y negociación tolerante v1..v2 del provider de fuentes, con códigos de error concisos y pilas JavaScript

# v1.0.0

###### 2026/07/18

* `Nuevo` Se agrego el servicio de plugin de runtime Node.js con ID de plugin `nodejs`, motor `nodejs` y slot de runtime `node24_5`
* `Nuevo` Se proporciono el runtime nativo Node.js 24.5.0 mediante `libnode.so` y `libautojs6-node.so`
* `Nuevo` Ejecucion del runtime Node.js en un proceso persistente independiente que reutiliza el estado Node/V8 global del proceso y crea un isolate y un Environment nuevos para cada ejecucion
* `Nuevo` Se agrego descubrimiento de informacion del plugin mediante `org.autojs.plugin.INFO` e invocacion del runtime mediante `org.autojs.plugin.nodejs.RUNTIME`
* `Nuevo` Se admitio codigo CommonJS/ESM, fuentes de modulos, directorio de trabajo, raiz de sandbox, variables de entorno, resultados stdout/stderr y precalentamiento del runtime
* `Nuevo` Se admitio el transporte de archivo de espacio de trabajo v2 por solicitud, con mapeo explicito de entradas, ejecucion en un espacio privado del plugin, escritura de resultados y manifiestos tombstone de eliminacion, sin escanear el sandbox del host
* `Nuevo` Admision de una unica ejecucion activa sin cola, con contrapresion `ERR_AUTOJS6_NODE_PLUGIN_BUSY` y cancelacion mediante reinicio del proceso
* `Nuevo` Se agrego broker de capacidades del host y live bridge con modulos de runtime como `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config` y `autojs6:bridge-permissions`
* `Nuevo` Se agregaron builds APK separados por ABI para `arm64-v8a`, `armeabi-v7a`, `x86_64` y un APK `universal`
* `Nuevo` `libc++_shared.so` empaquetado con las bibliotecas del runtime Node.js en salidas APK separadas y `universal`
* `Nuevo` Se agregaron proyectos `sample/nodejs`, una herramienta de diagnostico del resolver de Node y herramientas de verificacion del plan de build del runtime
* `Nuevo` Se agregaron metadatos del plugin, instrucciones de uso, README y recursos CHANGELOG localizados en espanol, frances, ruso, arabe, japones, coreano, ingles, chino simplificado, chino tradicional de Hong Kong y chino tradicional de Taiwan
* `Correccion` La cancelacion mediante reinicio del proceso podia confirmar una instantanea parcial del espacio de trabajo mientras se retiraba el proceso de runtime
* `Correccion` Los descriptores de archivo del transporte de espacio de trabajo podian filtrarse al fallar la validacion del contrato de solicitud o la materializacion del espacio de trabajo, porque la propiedad no se completaba en todas las rutas de salida
* `Mejora` Metadatos y diagnosticos del contrato R5 para ABI/capacidades, estado del runtime persistente, admision, cancelacion y atribucion al proceso independiente
* `Mejora` Agregados diagnosticos monotonicos por fase para la construccion de la fuente de ejecucion, bootstrap, ejecucion del script, creacion y recuperacion del resultado y limpieza por ejecucion, distinguiendo los estados omitido y no aplicable
