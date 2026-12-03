<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>Плагин нативной среды выполнения Node.js 26.13.0 для AutoJs6</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### Языки

******

Текущий README.md поддерживает следующие языки:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- Русский [ru] # текущий
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### Введение

******

Плагин AutoJs6 Node.js Runtime предоставляет AutoJs6 встроенную нативную среду выполнения Node.js 26.13.0 для скриптов Node.js и задач среды выполнения плагинов. На Android 17 и новее разрешите доступ к устройствам поблизости перед включением этого плагина в центре плагинов AutoJs6. Разрешением локальной сети также можно управлять на странице настроек плагина. Без разрешения плагин остается выключенным, а автозапуск пропускается без уведомления. Разрешение принадлежит плагину и не зависит от разрешения AutoJs6.

******

### Возможности

******

- Предоставляет сервис плагина `nodejs` с ID плагина `nodejs` и движком `nodejs`.
- Открывает синхронное выполнение скриптов и предварительный прогрев среды выполнения для хоста через `org.autojs.plugin.nodejs.RUNTIME`.
- Добавлен тайм-аут скрипта, охватывающий очередь и выполнение, с ошибкой `ERR_AUTOJS6_SCRIPT_TIMEOUT`; без заданного тайм-аута скрипты по-прежнему могут работать неограниченно
- Возвращает все встроенные модули Node.js так, как их экспортирует Node, напрямую из собственного перечня `module.builtinModules` (`dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` и остальные); ограничение на уровне запроса сохраняют только `worker_threads`, `child_process`, `inspector` и сетевые модули (с 1.6.0).
- Локальная отладка Inspector в Debug и Release по явному запросу хоста, через localhost и перенаправление ADB
- Поддерживает исходный код CommonJS/ESM, исходники модулей, рабочий каталог, корень песочницы, переменные окружения и результаты stdout/stderr.
- Выполняет модули через собственные загрузчики CommonJS / ESM Node.js (`require`, `import()`, `import.meta`, `require(esm)`, exports / imports пакетов нативны); среда выполнения регистрирует только `module.registerHooks` для модулей среды `autojs6:*`, исходников модулей от хоста и запросного шлюза встроенных модулей (с 1.6.0).
- Использует собственный модуль fs Node.js; доступность файлов определяется только разрешениями Android приложения плагина, без собственного запрета `/proc`, `/sys` или `/dev` в среде выполнения (с 1.6.0).
- Выполняет результат TypeScript от хоста и может запросить provider-v3 compilation для созданных во время выполнения проектных `.ts`/`.mts`/`.cts`; прямая raw-отправка всегда отклоняется, поскольку fallback стирания и переключатель совместимости удалены.
- Предоставляет брокер возможностей хоста и live bridge с модулями среды выполнения, такими как `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config` и `autojs6:bridge-permissions`.
- Включает проекты `sample/nodejs` и перечень возможностей API хоста `docs/HOST-API.md`.
- Метаданные плагина, инструкции по использованию, README и CHANGELOG локализованы на испанский, французский, русский, арабский, японский, корейский, английский, упрощенный китайский, традиционный китайский Гонконга и традиционный китайский Тайваня.
- Поставляет многовходовый терминальный лаунчер `libnodexe.so` и архив npm / corepack, объявленные через manifest meta-data `NODE_CLI_*`, чтобы терминал AutoJs6 (хост 6.8.0+) мог запускать `node`, `npm`, `npx`, `corepack`, `yarn` и `pnpm` в shell под собственным uid.
- В настройках плагина доступны 1-8 параллельных запусков (по умолчанию 2) и размер очереди (по умолчанию без ограничений); остальные скрипты ожидают в порядке FIFO, изменения сохраняют принятые задачи, а idleExitMs освобождает простаивающие процессы
- Ускорен запуск скриптов за счет устранения лишней инициализации Web API и включения переносимого кеша компиляции модулей Node для рабочих каталогов и Worker по умолчанию; кеш используется между копиями, а Node сбрасывает записи при изменении исходников
- API database/sqlite хоста для Bun и Workers Node.js с параметризованными запросами, транзакциями и сохранением данных.
- Измерения и подписки датчиков для Bun и Workers Node.js с отменой и автоматическим освобождением слушателей.
- Shell хоста с потоковым вводом и выводом, разрешением Shizuku и очисткой процессов для Bun, Node.js и Workers.

******

### Использование

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

Установите и включите плагин в центре плагинов AutoJs6, затем запускайте скрипты Node.js директивой `"nodejs";`. Дополнительные примеры находятся в `sample/nodejs`.

******

### Быстрый старт

******

- **Установка** — Скачайте APK для вашего ABI со страницы [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) (при сомнениях выбирайте `universal`) и установите его, либо соберите локально командой `.\gradlew.bat :app:assembleDebug` и установите из `app/build/outputs/apk/debug/`. Затем включите этот плагин в центре плагинов AutoJs6. На Android 11+ предоставьте плагину доступ ко всем файлам в системных настройках, если скриптам нужно общее хранилище; без разрешения ожидается `EACCES`.
- **Запуск** — Создайте в редакторе AutoJs6 скрипт, первая строка которого — `"nodejs";`, а остальное пишите как для настольного Node.js (поддерживаются CommonJS/ESM, чистые JS-пакеты npm и встроенные сетевые модули). Запустите: вывод передаётся в реальном времени, скрипт можно остановить в любой момент. Исходные `.ts`/`.mts`/`.cts` сначала должны быть скомпилированы хостом в JavaScript; плагин не включает `tsc`.
- **Если что-то сломалось** — При сбое скрипта в консоль выводится стек JS и однострочный код ошибки (например `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`); подробности смотрите в логе процесса плагина: `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin`. Доступность API хоста описана в `docs/HOST-API.md`.

******

### Профиль Среды Выполнения

******

- Слот среды выполнения: `node26_13`.
- ID плагина: `nodejs`, движок: `nodejs`.
- Действие сервиса среды выполнения: `org.autojs.plugin.nodejs.RUNTIME`.
- Нативные библиотеки среды выполнения: `libnode.so`, `libautojs6-node.so` и `libnodexe.so`.
- Intl: ICU 78 с полными региональными данными (`--with-intl=full-icu` с 1.6.0; с 1.5.1 по 1.5.7 поставлялся small-icu только с английскими данными); `Intl`, региональное форматирование, экранирование свойств Unicode в регулярных выражениях и собственный вывод ошибок Node в stderr совпадают с настольным Node, `NODE_ICU_DATA` не требуется.
- Temporal: начиная с 2.0.0 встроенный в Node.js 26 глобальный объект `Temporal` работает с датами, временем, часовыми поясами и календарями без дополнительных библиотек.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64` и `universal`.
- Файловая система: собственный модуль fs Node.js; доступен любой путь устройства, разрешённый правами Android, и среда выполнения не хранит собственных запретов.
- TypeScript: принимает вывод хоста, сопоставляет предкомпилированные снимки и может запрашивать компиляцию provider v3; сырые модули TypeScript на диске загружаются собственным удалением типов Node, а сырая точка входа TypeScript, отправленная напрямую, по-прежнему возвращает `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: собственный загрузчик Node.js с `module.registerHooks`; живые привязки, циклические зависимости, `import.meta`, URL `data:` и `require(esm)` как на десктопе.
- Возможности: синхронное выполнение скриптов, bundle transport, нативная встроенная среда выполнения, брокер возможностей хоста, host capability live bridge.
- Потоки файлов, gzip/deflate/Brotli и базовое выполнение VM переведены в стабильные возможности; явно включенный Inspector (Debug/Release) стабилен в пределах localhost.
- Встроенное выполнение больше не выводит ExperimentalWarning; события warning, обычные предупреждения, предупреждения об устаревании и ошибки сохранены. Стабильность API Node и настройки терминала по умолчанию не изменены.
- Нативные Worker поддерживают вложенность, MessagePort, stdio, argv, execArgv и наследование предварительной загрузки; удалены ограничения плагина на число Worker и время запуска, resourceLimits задаёт переопределяемые значения по умолчанию, а WorkerPool по умолчанию не ограничивает очередь и время задач; Inspector учитывает запрос и текущую сборку
- Главные скрипты и Worker загружают нативные Android-аддоны через Node; process.dlopen и .node работают нативно без отдельных списков подписей или хешей; пример native-addon содержит три ABI с выравниванием 16 KB и офлайн-сборку NDK/CMake; неверная ABI или повреждённый файл возвращает ошибки Node, например ERR_DLOPEN_FAILED, NDK и Python на устройство не включены
- Inspector работает в сборках Debug и Release с явного разрешения хоста; inspector и inspector/promises сохраняют нативные модули Node, Session доступен в основных скриптах и Worker, прослушивание только на 127.0.0.1 без блокирующего ожидания; без разрешения url() возвращает undefined, активация и создание Session отключены
- install/update/remove в package_manager принимают спецификации npm и запускают встроенный npm в рабочем каталоге; npm.cli/exec/runScript/pack используют настоящую CLI, настройки registry/прокси/скриптов следуют npm и .npmrc проекта, вывод передается потоково с сохранением кодов ошибок npm; файлы CLI готовятся при первом вызове, объектные запросы сохраняют контракт локального хранилища хоста
- Линия Node.js 24: исходный код плагина 1.x (Node.js 24.21.0) находится в ветке `release/1.x`. Проект больше не поддерживается; ни 1.x, ни 2.x больше не будут обновляться.

******

### История Выпусков

******

# v2.2.0

###### 2026/12/03

* `Новое` Модуль camera в Node.js и Worker согласован со скриптами AutoJs6 (требуются 3-Prism Camera 1.0.0 или новее и AutoJs6 6.8.1 или новее): список объективов, съемка фото, открытие сеанса для покадрового анализа и управления вспышкой, зумом, экспозицией и фокусом, результаты возвращаются через Promise; каждый кадр освобождается автоматически после завершения обратного вызова, а если скрипт не успевает, новые кадры заменяют старые и учитываются как отброшенные; достаточно объявить новую возможность camera: кадрам и фото возможность image не нужна (фото освобождаются через camera.recycle); пример camera-frames показывает покадровый анализ и съемку фото
* `Новое` При закрытии сеанса камеры событие close сообщает причину (script, host, pluginUi, cameraDisconnected, policy, error); если пользователь забирает камеру в интерфейсе 3-Prism Camera (pluginUi), текущее выполнение завершается, как и в скриптах AutoJs6
* `Новое` Модули video / audio в Node.js и Worker согласованы со скриптами AutoJs6 (требуется AutoJs6 6.8.1 или новее; для обработки, например обрезки и конвертации, также нужен 3-Slate Studio): запись экрана и звука, сведения о медиафайле, обрезка, склейка, изменение скорости, перекодирование, извлечение кадров, преобразование в GIF, микширование, субтитры и другие методы, а также их формы Async возвращают Promise; onProgress в параметрах получает ход выполнения, а onStop вызывается после окончания записи; возможности объявляются как в скриптах AutoJs6: для обработки нужна media, для записи экрана screen_capture (при записи звука также media и media.recording), для записи звука media и media.recording
* `Новое` Методы speech.prepare / prepareAsync / release и модуль speech.resident в Node.js и Worker согласованы со скриптами AutoJs6 (требуется AutoJs6 6.8.1 или новее и версия 3-Macaw Speech с поддержкой предварительной загрузки и постоянного ожидания слова активации): prepare заранее загружает речевые движки, с keepLoaded они остаются загруженными после завершения скрипта, а release возвращает удержанные движки; speech.resident читает и записывает слова активации для постоянного ожидания и их действия, включает и выключает постоянное ожидание и принимает срабатывания через on('hit'); все результаты возвращаются как Promise; если плагин или AutoJs6 их не поддерживает, вызовы отклоняются с FEATURE_UNAVAILABLE, а speech.resident.enabled равно false
* `Новое` Модуль pdf в Node.js и Worker согласован со скриптами AutoJs6 (требуются 3-Paper PDF 1.0.0 или новее и AutoJs6 6.8.1 или новее): чтение сведений, текста, оглавления и изображений, поиск, отрисовка страниц в изображения, объединение (displayNames в параметрах задает заголовок каждого файла в оглавлении), разделение, извлечение, удаление, перестановка и поворот страниц, создание PDF из изображений, текста или HTML, шифрование и расшифровка, открытие документов и просмотрщика и другие методы, а также их формы Async возвращают Promise, который можно отменить через cancel(), signal (AbortSignal) или timeoutMs (миллисекунды) в параметрах (если заданы signal и timeoutMs, срабатывает то, что наступит раньше), а onProgress в параметрах получает ход выполнения; text возвращает {texts, pages, sources}, массив оглавления, который возвращает outline, содержит также truncated, равный true, если оглавление было слишком большим и вернулось только его начало, а render по умолчанию записывает файл PNG или возвращает Base64, если encoding равен 'base64', при этом результаты записи файлов содержат рядом с warnings (предупреждения на английском) ещё и warningCodes, постоянный код каждого предупреждения, чтобы показывать свой текст по коду (нужен 3-Paper PDF 1.1.0, с более ранними версиями null); возможности объявляются как в скриптах AutoJs6: для чтения нужна files, для записи файлов также files.write, для OCR также ocr, для просмотрщика files и ui
* `Новое` В модуле pdf появились методы скриптов AutoJs6 для чтения и заполнения форм (forms, fillForm), водяных знаков (watermark), колонтитулов и номеров страниц (stamp), добавления текстового слоя (addTextLayer), сжатия (compress), изменения сведений о документе (setInfo) и оглавления (setOutline) и создания PDF с поиском по тексту (makeSearchable), а также их формы Async, в том числе у открытых документов (требуется 3-Paper PDF 1.1.0 или новее; с 1.0.0 они отклоняются с UNSUPPORTED и подсказкой обновиться); кроме forms, которому нужна только files, им нужна также files.write, а makeSearchable также ocr; поля с именами signal или timeoutMs в values метода fillForm заполняются как поля формы и не считаются параметрами отмены
* `Новое` Аргументы модуля pdf больше 32 KiB автоматически передаются в AutoJs6 через закрытый временный файл плагина, поэтому можно записать обратно длинное оглавление или создать PDF из длинного текста; аргументы занимают примерно до 16 MiB, при превышении возникает ошибка с указанием предела (требуется AutoJs6 6.8.1 или новее)
* `Новое` Модуль xlsx в Node.js и Worker согласован со скриптами AutoJs6 (требуются 3-Tally Sheet 1.0.0 или новее и AutoJs6 6.8.1 или новее): чтение и запись таблиц xlsx, xls, csv и tsv, добавление строк, преобразование форматов, объединение, разделение и удаление дубликатов, шифрование и расшифровка, открытие книг для правки ячеек, стилей, объединённых ячеек, условного форматирования и проверки данных, потоковая запись больших таблиц, открытие просмотрщика таблиц и другие методы, а также их формы Async возвращают Promise, который можно отменить через cancel(), а onProgress в параметрах получает ход выполнения; sheet.eachRow вызывает функцию для каждой порции строк или читает порции через for await, а даты читаются и записываются как Date; возможности объявляются как в скриптах AutoJs6: для чтения нужна files, для записи файлов также files.write, для просмотрщика files и ui
* `Новое` Листы xlsx имеют динамические свойства index, rows, cols и dimension, как в скриптах AutoJs6, и каждое чтение возвращает Promise с текущим значением; сеансы просмотрщика таблиц имеют те же члены событий, что и в скриптах AutoJs6 (emit, emitSticky, prependListener, listeners, setMaxListeners и др.); при потоковой записи вызовы без await тоже выполняются в порядке скрипта, а после сбоя отправки или её отмены через cancel() повторно отправляются только строки, которые плагин ещё не принял, поэтому ни одна строка не записывается дважды
* `Новое` В модуле xlsx появились методы скриптов AutoJs6 для заполнения шаблонов (fill), преобразования листов в изображения (renderImage, в том числе на открытых листах), добавления, чтения, изменения и удаления диаграмм листа (addChart, charts, updateChart, removeChart) и добавления диаграмм при потоковой записи (writer.addChart), а также их формы Async (требуется 3-Tally Sheet 1.1.0 или новее; с 1.0.x они отклоняются с UNSUPPORTED и предложением обновиться); без пути вывода renderImage возвращает изображение, как в модуле images, которое освобождается через images.recycle; fill, renderImage и writer.addChart требуют также files.write, а методам диаграмм листа достаточно files; с 3-Tally Sheet 1.1.0 можно также читать и записывать таблицы ods (кроме потоковой записи)
* `Новое` XlsxError модуля xlsx, как и в скриптах AutoJs6, содержит свойства cause, sheet и ref, если они известны; когда renderImage отклоняется с LIMIT_EXCEEDED из-за выхода за пределы одного изображения, свойство maxScale указывает наибольший масштаб (scale), при котором изображение помещается
* `Новое` Параметр format метода xlsx.fill для выбора выходного формата (xlsx, xlsm, xls или ods), имеет приоритет над расширением выходного пути
* `Новое` Скрипты Node.js можно запускать из 3-Probe Debugger в режиме ожидания отладчика (требуются 3-Probe Debugger 1.0.0 или новее и AutoJs6 6.8.1 или новее): порт отладки слушает только 127.0.0.1, порт 0 выбирает свободный порт, а два скрипта, отлаживаемые одновременно, получают каждый свой порт; скрипт не начинает работу, пока не подключится отладчик, может остановиться на первой строке кода (как --inspect-brk в Node), а точки останова, заданные до запуска, срабатывают; если отладчик не подключился вовремя, выполнение по выбору завершается с ошибкой или продолжается как обычно
* `Исправление` Через process.binding('inspector') скрипт мог слушать подключения отладчика на сетевых адресах, отличных от 127.0.0.1, его waitForDebugger мог бесконечно блокировать скрипт, а callAndPauseOnStart с неверными аргументами аварийно завершал процесс
* `Улучшение` TypeScript-объявления video / audio сверены с параметрами 3-Slate Studio по пунктам: параметры и результаты каждого метода и поля временной шкалы compose получили точные типы, редактор может подсказывать и проверять их; формы, которые плагин не принимает (формат webp у frames, height у frame / thumbnail, строка dither у toGif), удалены из объявлений, а flip принимает both; без указания размера video.record берет размер по умолчанию, подходящий для кодировщиков H.264 устройства
* `Улучшение` TypeScript-объявление images.getScreenCaptureOptions дополнено свойствами shared и participants (требуется AutoJs6 6.8.1 или новее), которые показывают, использует ли это выполнение сеанс захвата экрана совместно с другими скриптами, выполнениями или веб-страницами, и сколько участников у сеанса сейчас
* `Улучшение` Объявления TypeScript для speech получили новые параметры и поля 3-Macaw Speech 1.7.0 (требуется AutoJs6 6.8.1 или новее): параметр timestamps распознавания, listen и thenListen у wake со словами с отметками времени (words) в результатах, autoYield у wake (уступать микрофон, пока записывает другое приложение), autoYield у speech.resident.set и paused / autoYield, которые возвращает get, код ошибки MICROPHONE_BUSY и названия возможностей speechTimestamps, speechPause и speechAutoYield; приостановка и возобновление пробуждения есть только в скриптах AutoJs6, в Node.js таких членов нет
* `Улучшение` В упакованных приложениях, собранных AutoJs6 6.8.1 или новее, модули gallery, camera, terminal, installer, plugins.tools и yolo недоступны (они есть только в AutoJs6), а Node.js и Worker ведут себя так же, как скрипты AutoJs6: isAvailable возвращает false, terminal.state возвращает 'unavailable', installer.status возвращает {available: false, reason}, installer.authorizer.available и plugins.tools.list / providers возвращают пустой массив, а остальные методы отклоняются с PACKAGED_APP_UNAVAILABLE, независимо от того, установлен ли на устройстве соответствующий плагин
* `Улучшение` В упакованных приложениях, собранных AutoJs6 6.8.1 или новее, модули video / audio могут только записывать, у files.batchRename остаются только методы истории (обработка и переименование требуют плагинов, которые используются только в AutoJs6), а Node.js и Worker ведут себя так же, как скрипты AutoJs6: isAvailable у video / audio возвращает false, cancelAll возвращает 0, files.batchRename.isAvailable возвращает false, history возвращает пустой массив, deleteHistory возвращает false, clearHistory возвращает 0, undo отклоняется с UNDO_UNAVAILABLE, а остальные методы отклоняются с PACKAGED_APP_UNAVAILABLE, независимо от того, установлен ли на устройстве соответствующий плагин
* `Улучшение` Для сборки плагина из исходников больше не нужен Git LFS: библиотека Node.js libnode.so загружается из GitHub Release и проверяется во время сборки
* `Улучшение` Ссылки на autojs6.com заменены адресами на GitHub (срок регистрации домена истекает в марте 2027 года)

# v2.1.0

###### 2026/11/01

* `Новое` Модули Node.js и Worker ui, floaty, web, compose, terminal, toast, управление окнами console и rawInput / input согласованы со скриптами AutoJs6, интерфейсы отображаются в AutoJs6, результаты возвращаются через Promise; для terminal нужно объявить новую возможность terminal
* `Новое` Члены Node.js и Worker automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, глобальные селекторы и обработчики клавиш/касаний events согласованы со скриптами AutoJs6, действия и запросы возвращают Promise; управление службой специальных возможностей, перехват клавиш, отслеживание касаний и yolo требуют новых возможностей accessibility.service, events.key.intercept, events.touch и yolo соответственно
* `Новое` Члены Node.js и Worker colors.theme, gallery (требуется 3-Maple Image), files.batchRename (требуется Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage и speech.tag; первые три требуют объявления новых возможностей theme, gallery и batch_rename соответственно, отключенных по умолчанию; упакованные приложения с независимой подписью не могут вызывать 3-Maple Image и Batch Rename
* `Новое` Объекты Flow предоставляют await() и sync(timeout), оба возвращают Promise без блокировки потока скрипта и используются как await chain.sync(); превышение timeout (миллисекунды) отклоняет Promise с TIMEOUT, но поток продолжает работу, как в скриптах AutoJs6
* `Исправление` waitFor сеанса terminal с последующим немедленным write мог пропустить быстрый эхо-вывод и завершиться по тайм-ауту
* `Исправление` new Worker(__filename) выдавал SyntaxError, если в проекте не было package.json
* `Исправление` Относительные пути files.open, files.toFile и zip не разрешались относительно каталога скрипта, поэтому соседние файлы не находились
* `Исправление` Типы ошибок методов объектов Color отличались от модуля colors
* `Улучшение` При системном отказе в чтении/записи общего хранилища через files (EACCES / EPERM) AutoJs6 предлагает открыть настройки разрешений Node.js Runtime ("Доступ ко всем файлам" начиная с Android 11, "Хранилище" ранее); необработанные ошибки fs также вызывают сообщение не более раза за запуск, без изменения самой ошибки
* `Улучшение` Запланированные setTimeout, setInterval и setImmediate больше не выполняются после process.exit(), как в обычном Node.js
* `Улучшение` sysprops.getInt / getBoolean возвращают null для отсутствующих свойств, timers.setIntervalExt возвращает числовой id, а параметры функций задач принимают null, как в скриптах AutoJs6
* `Улучшение` Результаты ocr содержат объект extras только для чтения, а объявления параметров включают useOpenCL, mergeLine и другие параметры распознавания
* `Улучшение` Объявления speech.models.list включают updateAvailable и latestVersionCode для проверки новых версий установленных моделей (требуется 3-Macaw Speech 1.4.0 или новее)

# v2.0.0

###### 2026/10/30

* `Подсказка` Начиная с плагина 2.0.0 скрипты выполняются в Node.js 26, где удалены некоторые API, устаревшие в Node.js 24 (например SlowBuffer, опция recursive у fs.rmdir, константы вида fs.F_OK, assert.CallTracker и node:_stream_wrap); использующие их скрипты нужно доработать. Чтобы остаться на Node.js 24, удалите версию 2.x и установите версию 1.x (проект больше не поддерживается; ни 1.x, ни 2.x больше не будут обновляться)
* `Подсказка` Нативные аддоны (.node), собранные напрямую с API V8, нужно пересобрать для Node.js 26; аддоны на Node-API это не затрагивает
* `Новое` Глобальный объект Temporal из Node.js 26 работает с датами, временем, часовыми поясами и календарями без дополнительных библиотек
* `Новое` Модули app, shell и shizuku для Node.js и Workers, совместимые со скриптами AutoJs6, включая запуск, удаление и остановку двойных (клонированных) приложений; команды выполняются через Shizuku, root или обычную оболочку, смотря что доступно первым, и возвращают Promise
* `Новое` Модули системной информации для Node.js и Workers, совместимые со скриптами AutoJs6: autojs, installer, memory, settings, sysprops, power_manager и autojs6:system (setScreenMetrics также масштабирует нажатия и жесты специальных возможностей), а также переключатели и каналы уведомлений, dialogs.build, engines для просмотра и остановки скриптов хоста, plugins.extend и plugins.tools
* `Новое` Модули device, sensors и media для Node.js и Workers, совместимые со скриптами AutoJs6: модель устройства, проверки экрана и производителя, все варианты вибрации и удержания экрана включённым, события датчиков, воспроизведение музыки и сканирование медиафайлов; для чтения идентификаторов устройства нужно объявить новую возможность device.identifiers
* `Новое` colors/Color, files, zip, mime и регистратор времени для Node.js и Workers, совместимые со скриптами AutoJs6; dayjs, pangu.js, cheerio и banana-i18n доступны через autojs6:global, а запросы axios из Workers выполняет главный поток
* `Исправление` Прокси Packages / java / android, устанавливаемые rhino.install(), выдавали ошибку при чтении статических полей, вызове describe(), вызове статических методов и создании объектов через new
* `Исправление` shell.exec иногда завершался ошибкой ERR_STREAM_DESTROYED, если команда быстро завершалась
* `Улучшение` Node.js 26 больше не поставляет corepack; плагин по-прежнему включает corepack 0.36.0, использование в терминале не меняется
* `Улучшение` Объявления TypeScript для worker_threads описывают параметры, отмену, тайм-ауты и диагностику WorkerPool, типы работают без @types/node
* `Улучшение` Библиотека Node.js собирается с NDK r29 и сохраняет выравнивание страниц 16 KB для всех трёх ABI; скрипт приёмки релизов выполняет полную регрессию на устройстве, пишет отчёт JSON и измеряет холодный запуск
* `Зависимость` Обновление Node.js 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3) с библиотеками Android, собранными из исходного кода для всех трёх ABI
* `Зависимость` Обновление npm 11.19.0 -> 11.20.0

##### Больше истории выпусков

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-ru.md)

******

### Сборка

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release сборка:

```powershell
.\gradlew.bat :app:assembleRelease
```

Параметры сборки берутся из `version.properties`, текущий минимальный SDK равен 24, целевой SDK равен 37.

Библиотека среды выполнения Node.js `libnode.so` (по одной на ABI) не хранится в Git. Она опубликована в виде архивов gzip (`.so.gz`) в GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), а имена файлов, размеры и хеши SHA-256 архивов и распакованных файлов указаны в `app/libnode.lock.json`.

- Автоматическая загрузка: перед сборкой нативного кода задача Gradle `:app:prepareNodeLibraries` проверяет `app/src/main/jniLibs/<abi>/libnode.so`. Для отсутствующего или не совпадающего по SHA-256 файла она загружает архив из этого Release, проверяет его, распаковывает и проверяет результат, при несовпадении хеша сборка завершается с ошибкой. Если файлы совпадают, доступ к сети не нужен.
- Ручное размещение: если при сборке нет доступа к сети, скачайте файл `.so.gz` для каждого ABI из этого Release, распакуйте его, переименуйте в `libnode.so` и поместите в `app/src/main/jniLibs/<abi>/`; при сборке он проверяется так же.
- Другие адреса загрузки: укажите в свойстве Gradle `-Pautojs6.libnode.baseUrl=<url>` или в переменной окружения `AUTOJS6_LIBNODE_BASE_URL` каталог, где лежат эти архивы под именами из Release; поддерживаются адреса `https://`, `http://` и `file:///`.

******

### Структура Ресурсов

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` содержит локализованные описания плагина; `plugin_instruction.md` содержит инструкции по использованию для хоста. README и CHANGELOG генерируются из JSON источников через `.python/generate_markdown.py`.

******

### Ссылки

******

- Документация AutoJs6: https://supermonster003.github.io/AutoJs6-Documentation
- Официальный проект Node.js: https://github.com/nodejs/node
- План сборки среды выполнения Node.js: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
