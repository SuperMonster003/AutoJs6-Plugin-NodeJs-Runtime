# Node 脚本可用的宿主 API 清单

> 盘点日期: 2026-10-09。Node builtin 使用原生加载器; 以下清单区分插件运行时模块与宿主 `NodeBridgeProtocol.kt` 的 dispatch 路由。
>
> 用法: Node 脚本内 `const toast = require("toast")` 即可, 无需 import 前缀; 也可以 `require("autojs6:bridge").callAutoJs({ module, method, args })` 直接发底层调用。

## 状态说明

| 状态 | 含义 |
|---|---|
| **bridged** | 经 live bridge 到宿主真实实现, 默认可用 |
| **bridged-host-provider** | 模块可用但部分方法被宿主 fail-closed |
| **bridged-policy** | 能力已稳定启用, 但仍受宿主权限、声明或外部插件可用性约束 |
| **local-shim** | 插件内纯 JS 实现, 不出进程 |
| **denied** | 结构性拒绝 |

## Node.js 内建模块

M23.2 (2026-10-07) 起, 内嵌 Node.js (当前 26.13) 的全部内建模块按 Node 自身的 `module.builtinModules` 清单直接返回原生导出 (含 `cluster`, `domain`, `repl`, `trace_events`, `wasi`, `constants`, `node:sea`, `node:sqlite`, `node:test` 等), 普通名称与 `node:` 前缀名称共享同一模块对象, `require` / `require.resolve` / `import` / `process.getBuiltinModule` / `module.isBuiltin` 与桌面 Node 一致 (`require.resolve("node:fs")` 返回 `"node:fs"`); 不再有 allowlist / denylist。仅 `console` 一个薄包装保留 (stdout/stderr 捕获); `module` 自 M23.3 起为原生模块 (`createRequire` / `registerHooks` / `enableCompileCache` / `findPackageJSON` 均为原生)。仍可被请求级门禁关闭的只有 `worker_threads`, `child_process`, `inspector` 的开启与 Session (需显式请求, Debug/Release 均支持, 见 M23.5) 与原生网络模块 (`rawNodeNetworkModulesEnabled=false` 时 `http` / `https` / `net` / `tls` / `dns` / `dgram` / `http2` 直接返回 `ERR_AUTOJS6_BUILTIN_DISABLED`, 原来仅在该模式可达的受限 facade 已删除)。异步 crypto、完整 EventEmitter/AsyncLocalStorage、流与序列化遵循对应 Node API, 不再受原子集包装器的方法或输入大小限制。`node:test` 与 `node:test/reporters` 使用原生实现; 普通脚本中的 `test()` 会由默认 spec reporter 输出到 stdout, 失败测试使执行退出码为 1, `node-test-project` 提供可运行样例。

M23.3 (2026-10-08) 起, 模块加载由 Node 自身的 CommonJS / ESM loader 承担: `require` / `require.resolve` / `require.cache` / `require.extensions` / `Module._resolveFilename` / `module.register` / `import()` / `import.meta` / `require(esm)` 全部为 Node 原生行为; 入口按 Node 主模块的方式运行 (`require.main === module`, `require.main.id === "."`, `__filename` / `process.argv[1]` 为 realpath, 在 Android 上即 `/data/data/...` 而非 `/data/user/0/...` 拼写, 栈帧仍按请求的 sourceURL 显示)。运行时只注册同步的 `module.registerHooks({ resolve, load })`: `autojs6:*` 运行时模块与兼容 shim 以 `autojs6:` scheme 提供 (在 `require.cache` 中以该 url 为键; 同名已安装 npm 包仍优先于 `axios` / `colors` / `mime` / `nanoid` / `opencc` / `undici` 这些 shim), 请求级 builtin 门禁在 resolve 阶段判定, 请求随附的模块源码、module-source provider 物化的源码、TypeScript 快照与按需编译产物以及入口的内联源码由 load 钩子提供, 其余一律交由 Node。不再有 `vm.SourceTextModule` 自管 linker、自定义 resolver、动态 `import()` 改写与 `eval` / `Function` 守卫; `esmEnabled` / `dynamicImportEnabled` 请求键不再起作用 (始终为原生)。ESM 中对运行时模块的具名导入 (`import { esmLoaderProfile } from "autojs6:profile"`) 按模块对象的自有可枚举键提供。

文件中的密钥既可先用 `node:fs` 读取字节再交给 `crypto.createPrivateKey` 或签名 API, 也可直接传入 `file:` URL (WHATWG `URL` 对象): Node 的 OpenSSL STORE 密钥加载器自 1.6.0 (M23.1) 起在 Android 构建中与桌面版一致, 此前返回 `ERR_ACCESS_DENIED` 的禁用补丁已移除, 可达性同样只由 Android 权限决定。PEM/DER/JWK/KeyObject 等密钥输入继续使用 Node 原生实现。

`os` 自 M23.2 起为原生模块 (`require("os") === process.getBuiltinModule("os")`): 运行时在引导时把执行环境变量 `HOME` / `TMPDIR` 设为工作目录 (请求提供的 env 优先), `os.homedir()` 经 libuv 读取 `HOME`; `os.tmpdir()` 在 Node 中经 `safeGetenv` 读取, 而 Android 应用进程带 AT_SECURE 标志, Node 会拒绝读取并回答不存在的 `/tmp`, 因此运行时在检测到这种情况时把 Node 自己模块对象上的 `tmpdir` 绑定为 `TMPDIR` (不是 Proxy, 模块身份不变); `os.userInfo()` 返回真实的 Android 应用用户。`process` 仅保留 `exit` 的生命周期映射 (槽进程跨执行复用), `dlopen` / `abort` / `kill` / `umask` / `binding` / `_linkedBinding` / `report` / `features` 及 POSIX 身份调用均为 Node 原生 (Android 决定它们能做什么; `process.abort` 会结束当前槽进程并走 M12.5 崩溃报告)。`fs` / `fs/promises` 自 M23.1 (2026-10-07) 起直接返回 Node 原生模块 (`require("fs") === process.getBuiltinModule("fs")`): 没有包装层, 没有 `/proc`、`/sys`、`/dev` 边界, 异步 API 经 libuv 线程池执行而非在 `setImmediate` 中同步完成; 执行开始时以原生 `process.chdir` 进入工作目录, `process.cwd()` / `process.chdir()` 为原生行为; `url.pathToFileURL` / `fileURLToPath` 均为原生。`process`、`module`、子进程、worker、网络和 inspector 的请求级策略见对应章节。

成功结果在 Node 事件循环完成、触发最终 `exit` 时生成, 因此原生异步工作及 `beforeExit` 中追加的任务均可完成, 最终 stdout/stderr 与 `process.exitCode` 会正确回传。`process.exit()` 则结束执行: 尚未触发的定时器不再运行, Worker 被终止; 打开的 socket 等其他句柄要到关闭后事件循环才结束。

文件流、gzip/deflate/Brotli 压缩流和基础 VM 脚本/上下文能力已正式化; 显式启用的 Inspector 在 Debug/Release 的 localhost 范围内均可用。可运行项目见 `sample/nodejs/streams-compression` 和 `sample/nodejs/vm-context`。这里的 stable 表示插件对文档范围内能力的支持, 不改变 Node 上游 API 稳定性; VM Modules 仍属于上游实验 API。

嵌入执行使用 `--disable-warning=ExperimentalWarning`, 因此正常 ESM 运行不会再把内部 VM Modules 提示输出到 stderr。`process.on('warning')` 事件、普通警告、弃用警告、异常和显式 stderr 输出均保留。宿主终端直接启动的 `node` 保持上游默认行为, 可由用户显式传入同一参数。宿主 API 仍需要相应 provider 和 Android 权限。

`node:sqlite` 提供 Node 原生同步 SQLite 引擎, 支持 `DatabaseSync`、预编译语句、CRUD、事务、函数与备份, 主线程和 worker 均可使用。普通名 `sqlite` 继续表示宿主异步数据库桥。数据库路径、`ATTACH`、`VACUUM INTO`、PRAGMA 和 `backup` 遵循 Node/SQLite 原生行为, 文件访问由 Android 按插件 UID 裁决。原生 API 的稳定性级别跟随随包 Node 版本, 嵌入执行的上游提示输出遵循上面的统一策略。

SQL 里的文件操作完全交给原生 SQLite (M23.1, 2026-10-07; 取代 M20.2 第九批的 authorizer 边界): `node:sqlite` 直接返回 Node 原生模块, `ATTACH` (字面量、绑定参数或表达式给出的文件名)、`VACUUM INTO`、`PRAGMA temp_store_directory` / `data_store_directory`、只读打开与相对路径解析 (按进程工作目录) 均为 SQLite 自身行为, 路径可达性由 Android 决定, 系统路径上的失败是 SQLite 自己的 `ERR_SQLITE_ERROR` (如 procfs 文件 "file is not a database", `/sys` `/dev` 下无法创建); `ERR_AUTOJS6_SQLITE_FILE_OPERATION_UNSUPPORTED` 退役。`db.setAuthorizer()` 为 Node 原生实现 (不再有运行时边界回调, 对未打开连接的行为随 Node 上游); `enableLoadExtension` / `allowExtension` 按 Node 原生状态机 (构造时未开启 `allowExtension` 则 `ERR_INVALID_STATE`), 扩展本身的加载随 M23.4 原生扩展放开。

M23.4 起, 主线程和 Worker 的 `process.dlopen` / `Module._extensions[".node"]` 使用 Node 原生实现, Node Environment 不再设置 kNoNativeAddons. 通过 require 或 createRequire 加载磁盘上的 Android addon; 二进制不进入 JavaScript module-source provider, 扩展名省略时也保留 Node 对 .node 的查找. JS 插件可携带并 require 原生依赖, JS 插件本身的入口仍遵循 .js/.cjs 契约.

`sample/nodejs/native-addon` 提供三 ABI 的真实 Node-API 示例, 按 process.arch 选择文件; `tools/nodejs/addon` 提供源码与离线 NDK/CMake 构建命令. addon 及依赖须匹配 Android、运行进程 ABI 和设备页大小, 示例以 16 KB 对齐构建并链接随包 libnode.so. 随包 npm 含 node-gyp 的 JavaScript 脚本, 但插件不提供 NDK/Python 编译环境; addon 通常在桌面交叉编译或使用 Android 预编译分发. 直接 ESM import .node 的处理仍由 Node 决定, ESM 项目可使用 createRequire.

错 ABI、缺依赖、损坏二进制由 Node/Android 动态链接器报告 (例如 ERR_DLOPEN_FAILED), 不再返回 ERR_AUTOJS6_NATIVE_ADDON_DISABLED 或 ERR_AUTOJS6_PROCESS_API_DISABLED. 原生代码在运行时槽进程中执行, 崩溃走既有 M12.5 slotExit / 系统 tombstone 报告. 设备端 npm registry 安装见 M23.6 下方说明; 插件不在设备内提供编译工具链.

## MediaInfo 多流查询

`require('mediainfo')` 和 compat facade 的 `mediainfo` 均提供异步查询. `get(path, streamKind, parameter, options?)` 的 `options.streamNumber` 是从 0 开始的整数, 缺省为 0; `options.infoKind` 缺省为 `TEXT`, 支持 `NAME`, `TEXT`, `MEASURE`, `OPTIONS`, `NAME_TEXT`, `MEASURE_TEXT`, `INFO`, `HOWTO`, `DOMAIN`, 忽略大小写. 例如 `await mi.get('sample.mka', 'audio', 'SamplingRate', {streamNumber: 1, infoKind: 'MEASURE'})` 查询第 2 条音轨的采样率单位.

`await mi.countGet(path, streamKind)` 返回同类流数量, 类型不存在时为 0, 原生文件打开失败时为 -1. `capabilities()` 返回的 `streamNumber`, `streamCount` 和 `infoKinds` 表示索引查询, 流计数及详细字段能力. 非缺省索引或 infoKind 查询会先协商宿主能力; 不支持时抛出包含 `MEDIAINFO_QUERY_UNSUPPORTED` 的错误, 防止旧宿主忽略选项后返回第 1 条流. 负数, 小数, 数字字符串及未知 infoKind 均拒绝. 原有不带选项的 get 调用保持兼容.

报告的 `Complete name` 与 `get(path, 'general', 'CompleteName')` 使用宿主解析后的原始路径. 插件私有缓存路径只用于内部解析; snapshot 的 `fileName` (v1) 和 `file.name` (v2) 继续为显示文件名. `Info_Parameters` 尚未开放.

配套宿主接入提交为 AutoJs6 `b3b3b29dc`; 宿主与本插件均已整合至主分支, 并在 ARM64 16 KB 三星设备验证真实 MediaInfo 调用.

## 标准输入与宿主消息

`process.stdin` 是 Node 原生 `Readable`, 支持 `readline` / `readline/promises`、`data` 事件、编码、管道及异步迭代。读取输入会保持脚本存活; 暂停、关闭 readline、EOF 或取消执行会释放相应等待。`stdin.unref()` 可取消它对事件循环的保活, `ref()` 恢复。`host-input` 样例连续询问两行, 使用支持输入的新宿主时控制台自动显示输入框。

`require('autojs6:host')` 或 `import host from 'autojs6:host'` 返回每次执行独立的 EventEmitter。`host.on('message', value => ...)` 接收 JSON 值; `once/off/removeAllListeners` 遵循 Node 事件语义。消息监听器默认保持脚本存活, `host.unref()` 取消保活, `ref()` 恢复。此模块仅在主脚本使用; worker 可通过父线程的 MessagePort 转发。

宿主在 AIDL 末尾追加的 v3 事务 `postMessage(executionId, Bundle)` 投递消息, 原有四个事务号保持不变。`getRuntimeInfo().contractVersion` 继续为 2, 以兼容严格检查版本 2 的已发布宿主; 新字段 `maxContractVersion=3` 表示支持新增事务。新宿主只在该字段至少为 3 时调用 `postMessage`; 旧插件缺字段视为 2, 旧宿主可继续正常执行无需输入的脚本。脚本请求接受版本 2..3, 缺省仍为 2。

| Bundle 字段 | `kind=stdin` | `kind=message` |
|---|---|---|
| `data` | 文本字符串, 按 UTF-8 推入流; 调用方负责追加换行 | JSON 值编码成字符串, JS 监听器收到解析后的值 |
| `eof` | 可选 boolean, 默认 false; 在当前文本后结束流 | 忽略 |

每条 data 最多 64 KiB UTF-8。JNI 队列最多 32 条且总 JSON 编码最多 384 KiB; stdin 每次只接受一个待投递块, 遵循流的读取需求。`false` 表示执行不存在/已退出、类型或大小无效、没有相应读取者或队列已满, 调用方可在下一次读取需求后重试; `true` 表示已入队, 取消执行仍可能使尚未消费的消息丢弃, 不表示脚本已处理成功。stdin 的 `stdin_state` callback 以 text=`true`/`false` 告知能否接收下一块; 新宿主用它登记和取消现有控制台输入队列中的请求, 输入提交在后台执行 Binder 调用。旧宿主忽略这个新增事件。

## 一. 已桥接 — 默认可用

| 模块 | 方法 | 备注 |
|---|---|---|
| `toast` | showToast, toast | 真 toast |
| `app` | launchPackage, launchApp, openAppSetting, startActivity, openUrl, sendEmail, uninstall, intent, startService, sendBroadcast, sendLocalBroadcastSync, getInstalledApps, getInstalledPackages, getApkInfo, getAppByAlias, getPackageInfo, getPackageName, getAppName, isInstalled, viewFile, editFile, kill, 双开辅助 (launchDual*, startDualActivity, openDualUrl, isDualInstalled, uninstallDual, killDual 等) | Android Intent 与包查询; 邮件打开编辑页, 卸载打开确认页; root / shizuku / dual intent 选项与双开辅助经 shell 路线, 见 "应用与 shell 族的 Rhino 对照"; 主线程与 Worker 相同 |
| `accessibility` | isEnabled, ensureEnabled, click, back, home, recentApps, findByText, clickText, findOne, findAll, longClick, setText, scrollForward, scrollBackward, **swipe, gesture** (M3.2) | 真无障碍; 有每秒限速; 服务未启用时返回 capabilityProviderMissing。swipe/gesture 需显式声明 `accessibility.gesture` 权限 (不被 `accessibility` 隐含), 时长上限 10s |
| `clipboard` | getText, setText, hasText | 真剪贴板 |
| `device` | info, getWidth/Height/Density/DensityDpi, getBrightness/Mode, getBattery/isCharging, getSdkInt/Release/Model/Brand/Product/Board/Bootloader/Hardware/Fingerprint/BuildId, getTotalMem/AvailMem, isScreenOn, wakeUp, vibrate, setBrightness/Mode, keepScreenOn, cancelKeepingAwake, isIgnoringBatteryOptimizations, openBatteryOptimizationSettings | 控制需 device.power; 亮度写入另需 Android 修改系统设置权限; 硬件标识符 (imei/androidId/serial/mac) 仍 blocked |
| `shell` / `shizuku` | exec, spawn, open, streams, access/permission, Rhino 的 execCommand / getCommand / fromIntent / kill / setDefaultOptions / current* / 状态查询, 全局按键与输入函数 | 宿主进程与 Shizuku 用户服务; Root/Shizuku 独立授权, Node/Worker/Bun 共用封装 |
| `dialogs` | alert, confirm, input/prompt, rawInput, select, singleChoice, multiChoice, progress.show/update/dismiss, build | Activity 持有真实对话框; 请求超时/关闭/脚本结束释放 |
| `keys` | notifications, quickSettings, lockScreen, takeScreenshot, splitScreen, powerDialog, Rhino 的 KeyEvent 常量 | 声明 keys 且开启无障碍; 返回 Android 是否接受该全局动作 |
| `autojs6:automator` / `autojs6:auto` / `autojs6:selector` | Rhino 的 automator 动作与全局动作, auto 的服务 / 窗口 / 事件, selector 的单次探测 | 声明 accessibility 且开启无障碍; 手势另需 accessibility.gesture, 服务管理另需 accessibility.service; 见 "自动化族的 Rhino 对照" |
| `engines` | myEngine, all / getEngines, stopAll, stopAllAndToast, stopSelf, execScript, execScriptFile, execAutoFile | 宿主脚本引擎; all 与 stopAll 为宿主视角 (见 "系统信息与引擎族的 Rhino 对照") |
| `storage` / `storages` | get, put, remove, clear, keys, contains | |
| `database` / `sqlite` | open, exec, run, get, all, transaction, close | 单线程 executor |
| `notifications` | notify, cancel, cancelAll, getPermissionStatus, openSettings, Rhino notice 的 isEnabled / ensureEnabled / launchSettings / config / builder / getBuilder / channel.* | 受 POST_NOTIFICATIONS 权限门禁 |
| `autojs6:autojs` / `autojs6:installer` / `autojs6:memory` / `autojs6:settings` / `autojs6:sysprops` / `autojs6:power_manager` / `autojs6:system` | Rhino 的 autojs (含 version, R), installer, memory, settings, sysprops, powerManager 与全局系统函数 | 宿主 RuntimeSystemBridge; 能力见 "系统信息与引擎族的 Rhino 对照" |
| `sensors` | getAvailableSensors, once, subscribe, unsubscribe, drainEvents | 真 SensorManager |
| `ui` | showLayout, update, batchUpdate, close, drainEvents | Activity-owned 声明式 UI |
| `work_manager` | scheduleOnce, schedulePeriodic, cancel, list | WorkManager 真调度 |
| `autojs6:events` | observeNotification, observeToast, observeKey, observeBroadcasts, on/once/off, close, Rhino 的 events 成员 (见 "自动化族的 Rhino 对照") | events 根声明仅授权屏幕/电池广播; 通知/Toast/按键各需显式子能力和 Android 对应权限 |
| `autojs6:lifecycle` | checkpoint, readCheckpoint, clearCheckpoint | 注意: 宿主 getBrokerInfo 能力清单里不含它 (由 policy 层单独补), 以本清单为准 |

`app.intent()` 继续返回 JSON 描述符, action/data/type/extras/flags 保留给 Android。`startService()` 返回组件名或 null, 使用普通服务启动并遵循 Android 后台限制; `sendBroadcast()` 使用宿主身份发广播, 接收权限由 Android 检查。`getInstalledApps({includeSystem})` 和 `getPackageInfo(packageName)` 返回 Android 可见包的名称、版本、系统标记及安装/更新时间, 不存在的包返回 null。应用查询须显式声明 app.query, 服务/广播须显式声明 app.activity, 与既有 app 子能力规则一致。

`dialogs.rawInput()` 只返回文本, 不求值; 取消时 input/rawInput 返回 null、confirm 返回 false、单选返回 -1、多选返回 []。singleChoice/multiChoice 接受初始索引。`const progress = await dialogs.progress.show({title, message, max:100, value:0})` 后可 `await progress.update({value:50})` 与 `await progress.dismiss()`; 也可通过 dialogs.progress.update/dismiss 使用 id。进度窗口持续到显式关闭或脚本结束, 不需要悬浮窗权限。Android 若不允许当前应用启动 Activity, 本次调用会失败或超时。

`keys.takeScreenshot()` 触发系统截图操作, 不返回像素, 图片处理请用 images。`keys.powerDialog()` 的决策为开放 Android 电源菜单, 后续关机/重启仍由菜单中的用户选择。无障碍关闭返回 permission-denied; 服务可用但设备不支持或拒绝某个全局动作时返回 false。

### Worker 的 OpenCC 与图像模块

CJS, ESM 和嵌套 Worker 可以导入 opencc / autojs6:opencc, image / images 及 autojs6:image / autojs6:images.
全部 33 个 OpenCC 成员和 41 个图像函数复用主线程公开封装, 不再要求脚本自行编写原始 bridge 调用.
OpenCC 文本在 Worker 内先转为字符串, 保持 Buffer 和自定义 toString 的语义. 裸名 opencc 仍可由已安装 npm 包优先解析.

异步操作经父线程转发, 大图上传继续使用 PFD; 返回 Worker 的字节经过结构化克隆并恢复为独立 Buffer.
getSize/getWidth/getHeight/isRecycled 同步读取线程内信息. isRecycled 不跟踪其他线程的回收.
句柄属于整个执行, 可通过 postMessage 交接并在 Worker 退出后继续使用; 调用者负责协调共享句柄的回收.
无法交付给已退出 Worker 的新图像会回收. Worker 终止时也会取消该次尚未完成的录屏授权申请.
权限仍由本次执行的宿主 manifest 决定, 这些模块不会授予其他主线程高级模块或安装 Rhino 全局.

## 二. 依赖宿主提供方和 Android 授权 (bridged)

| 模块 | live 方法 | blocked 方法 |
|---|---|---|
| `image` / `images` | 编解码, 像素读取, 复制, 裁剪, 缩放, 旋转, 翻转, 滤镜, 模板与颜色搜索, 回收, 既有截图接口 | 缩放, 滤镜和搜索需宿主 OpenCV 插件; 截图需 Android 授权 |
| `media_projection` | requestScreenCapture, nextImage, stop | 需用户确认 Android 录屏授权 |
| `recorder` | getStatus, start, stop | 需 media + media.recording 及 Android RECORD_AUDIO; 真机录音 Check 待补 |
| `media` | getAudioStreamVolume/MaxVolume/Info, setAudioStreamVolume; play, pause, resume, stop, seekTo, getPlaybackStatus (会话播放) | 音量方法需 media + media.audio, 遵循 Android 音量/DND 策略; 播放方法需 media + media.playback, 经宿主 ScriptMusicService 前台媒体通知播放, 同一应用同一时刻只有一个脚本音乐会话; 需含媒体 provider 的宿主 (2026-09-17 已合并进宿主 master) |
| `mediainfo` | read, get, countGet, capabilities (Android 可访问的文件路径; 缺省保持 Node v1, 插件明确宣告后可显式请求插件 v1/v2) | — |
| `media_store` | capabilities, query, get, insert, update, delete, scanFile, exportFile | 读需 media + media.library (Android 13+ 为 READ_MEDIA_AUDIO/IMAGES/VIDEO, 更早为 READ_EXTERNAL_STORAGE); insert/update/delete 另需 media.library.mutate, Android 10+ 只能改本应用创建的记录, Android 9- 需 WRITE_EXTERNAL_STORAGE; 需含媒体 provider 的宿主 (2026-09-17 已合并进宿主 master) |
| `ui.overlay` | show, update, drainEvents, close, closeAll, hasPermission, openPermissionSettings | 需 SYSTEM_ALERT_WINDOW; 真实窗口、属性更新、拖动、推送与退出清理 |
| `package_manager` / `npm` | 字符串/字符串数组 install/update/remove 通过随包 npm 在工作区运行, 支持 registry 下载与生命周期脚本; npm.cli/exec/runScript/pack 提供原生命令行; 对象请求及 list/verify/prune/plan* 保留宿主本地库兼容路径 | 设备未内置 node-gyp/NDK; 下载后文件的执行由 Android 裁决 |
| `gallery` | open, start, poll, cancel, close (操作 pick, view, viewAsync, view.close, edit, convert, isAvailable) | 需 3-Maple Image 3.4.0 或以上; 插件缺失时 GalleryError 为 PLUGIN_UNAVAILABLE; 打包应用 (宿主 6.8.1 起) 为 PACKAGED_APP_UNAVAILABLE |
| `camera` | open, start, poll, cancel, close, frame, recycle (操作 isAvailable, capabilities, list, requestPermission, capture, openSession 与 session.*) | 需 3-Prism Camera 1.0.0 或以上与宿主 6.8.1 (构建 6641 起); 插件缺失时 CameraError 为 PLUGIN_NOT_INSTALLED; preview / stopPreview 为 UNSUPPORTED (运行时没有视图); recycle 只凭 camera 能力回收本模块的帧与照片 (Q33 (a)); 打包应用 (宿主 6.8.1 起) 为 PACKAGED_APP_UNAVAILABLE |
| `media_studio` | open, start, poll, cancel, close (操作为 Rhino 的方法名: video.* / audio.* 含 xxxAsync, video.subtitles.*, record.stop / cancel / status / capture) | 录制由宿主完成; 加工需 3-Slate Studio, 插件缺失时 MediaStudioError 为 PLUGIN_UNAVAILABLE; 需宿主 6.8.1 (构建 6641 起); 能力按调用声明, 见下文 "视频与音频"; 打包应用只能录制, 见 "打包应用里需要插件的部分" |
| `pdf` | open, start, poll, cancel, close (操作为 Rhino 的方法名: 模块方法, document.* 与 view.*) | 需 3-Paper PDF 1.0.0 或以上与宿主 6.8.1 (契约版本 2 的 forms, fillForm 等 9 个方法需 3-Paper PDF 1.1.0); 插件缺失时 PdfError 为 PLUGIN_UNAVAILABLE; 能力按调用声明, 见下文 "PDF" |
| `xlsx` | open, stage, start, poll, cancel, close (操作为 Rhino 的方法名: 模块方法, workbook.*, sheet.*, writer.* 与 view.*) | 需 3-Tally Sheet 1.0.0 或以上与宿主 6.8.1; 插件缺失时 XlsxError 为 PLUGIN_UNAVAILABLE; 能力按调用声明, 见下文 "XLSX" |
| `input_observer` | observeKeys, drainEvents, close, getAvailableSources (fake/accessibility) | 实源需可运行的无障碍服务; 不拦截按键, touch/intercept 仍拒绝 |

截屏需声明 `screen_capture` 与 `image`。`await images.requestScreenCapture()` 打开宿主既有 Android 授权流程, 授权后才启动 mediaProjection 前台服务; `captureScreen` / `media_projection.nextImage` 返回宿主图片句柄。`saveImage(handle, path, {format, quality})` 保存 PNG/JPEG/WebP, 默认 PNG, quality 为 0..100。`images.stopScreenCapture()` / capturer.stop、系统撤销和脚本结束释放会话; 未授权捕获返回 `permission-denied`。图片延续每次执行默认 32 个活跃句柄的既有限制, recycle 或执行结束释放。M14.1 未授权回归与真实授权链均已验收: 2026-09-10 Sony XQ-DQ72 返回 1096x2560 截图, PNG 尺寸与设备分辨率一致, 裁剪模板回读匹配到 (468,1220), 偏差 0 px。

M14.2 图像操作保持输入句柄有效, clip/resize/grayscale/threshold 返回独立的新句柄。找图使用宿主 Rhino Images 同用的 TemplateMatching, 找色使用 ColorFinder, 图像变换调用同一 OpenCV 后端; clip 与编码使用 Android Bitmap。模板阈值默认 0.9, 范围 0..1; matchTemplate 的 limit/max 默认 5, 范围 1..1000。找色阈值默认 4, 范围 0..255; region 为 `[x,y,width,height]`, 返回坐标位于输入图片中, 不做屏幕比例缩放。多点找色偏移可为负, 匹配点须在原图范围内。grayscale 使用 RGBA→GRAY, threshold 对灰度执行指定二值化类型。未安装可用 OpenCV 插件时, 捕获、读取、保存、裁剪和回收仍可调用, 依赖 OpenCV 的操作返回宿主插件错误。

`await images.toBytes(handle, {format: "png"})` 返回原生 Node Buffer. 格式支持 png/jpg/jpeg/webp/rgba, quality 为 0-100, region 为 [x,y,width,height]. RGBA 为紧密排列的直通 alpha sRGB RGBA8; 图像回收后 Buffer 仍有效. `fromBytes` 接受编码后的图片, 经 PFD 上传避免 Binder JSON 大小限制; `fromBase64` 先解码再走同一通道. `toBase64` 对编码结果做 Base64 转换. `readPixels` 通过 RGBA 二进制数据返回 `{data,width,height}`, data 为按行排列的有符号 ARGB32 数组.

`copy`, `rotate`, `scale`, `flip`, `blur`, `gaussianBlur`, `medianBlur`, `invert` 返回独立句柄, 不消耗输入. 全图裁剪, 零度旋转和不翻转也保持独立回收. `detectsColor` 支持 threshold 和 diff/rgb/rgb+/hs/h/equal/oklab 算法; `findAllPointsForColor` 按不透明像素的 RGB 各通道阈值查找, 返回图像坐标, 最多 4096 个点, 超限拒绝而非截断. Node 的公开 readPixels 不受宿主原始 JSON readPixels 的 16384 像素上限限制. `getSize/getWidth/getHeight/isRecycled` 同步读取本地句柄信息; isRecycled 不跟踪绕过客户端的原始桥接回收.

`autojs6:opencc` 可调用, 并提供 convert 与全部 32 个转换方法, 均返回 Promise<string>. 转换类型不区分大小写, 原生类型和组合链与 Rhino 共用宿主 OpenCC provider. 空字符串有效, null/undefined 拒绝, 插件缺失或执行失败不伪造原文成功结果. 完整转换名称以 docs/nodejs/types/autojs6-node/opencc.d.ts 为准.

`ocr.recognizeText(handle)` 与 `barcode.detect(handle, {formats: ["QR_CODE"]})` 可直接使用同一图片句柄, 分别需声明 `image` + `ocr` / `barcode`。OCR 选项支持 `engineId` / `engine` / `variant` / `useOpenCL` / `cpuThreadNum` / `useSlim` / `useCls` / `detLongSize` / `detLimitSideLen` / `scoreThreshold` / `maxSideLen` / `boxScoreThresh` / `mergeLine`, 含义与缺省值同 Rhino, 按实际选中的引擎解析 (AutoJs6 6.8.0 起; 例如 Paddle OCR 的 `useSlim` 缺省为 true, Rapid OCR 没有此选项); 未指定时宿主按 ML Kit OCR, Paddle OCR, Rapid OCR 的顺序自动选择已启用的引擎 (AutoJs6 6.8.0 起; 更早的宿主固定使用 ML Kit OCR); 找不到已启用的兼容识别插件时错误 category 为 `unavailable`, 实际识别失败仍返回 provider 错误。每个 OCR 结果带冻结的 `extras` 对象, 转换规则与 Rhino 的 OcrResult.extras 相同 (`quad` 随 region 偏移), 例外是 NaN 与无穷大转为 null; 引擎未提供或宿主早于 6.8.0 时为空对象。`mergeLine` 只对 Paddle OCR 生效, 合并规则与 Rhino 相同 (`extras` 只保留各片段相同的键, 多片段合并后没有 `quad`), `recognizeText` 同 Rhino 不合并。OCR 与截图 OCR 样例申请 Android 截屏授权后执行真实识别, 在 finally 中回收图片并停止截屏; 只有权限拒绝或插件不可用才输出可读 skip。M14.4 已在小米与 x86_64 上识别宿主显示的 ROADMAP 2026 和二维码, 测试输入由 UiAutomation 截屏落盘后 readImage 取得; 2026-09-10 用户通过 MediaProjection 真实截图识别到 AutoJs6 文件界面文字, 补齐人工授权链; 截屏/屏幕 OCR 样例及同调用链的 Pro 片段转为 stable。

`recorder.start({path:"record.m4a", maxDurationMs:3000})` 在宿主项目目录内通过 PFD 写入 AAC/MPEG-4 单声道文件, 返回录音 id/path; 默认时长 60 s, 可设 1..300 s。开始前检查 Android 麦克风权限, 并先建立带停止按钮的 microphone 前台通知; Android 后台启动限制仍适用。sampleRate 默认 44100 (8000..192000), bitRate 默认 128000 (16000..320000), 设备不支持的编码组合返回 provider-failed。stop 返回 path/byteCount/durationMs/reason 或尚未录音时的 null, 重复 stop 返回上一结果。时长到达、通知停止按钮和脚本退出均关闭 MediaRecorder/PFD 并移除通知。getStatus 包含 microphonePermissionGranted、recording、starting、active 和 lastRecording。权限拒绝返回 permission-denied; MediaInfo 插件未安装返回 unavailable。M15.4 的权限与窗口自动化回归已通过; 2026-09-10 用户完成真实 3 s 录音, 自动停止后文件 51,938 bytes, MediaInfo 解析到 AAC LC / 单声道 / 44.1 kHz 音轨, 录音样例及同调用链的 Pro 片段转为 stable。

`ui.overlay.update()` 可更新选定 id (默认根节点) 的 text/textSize/textColor/backgroundColor/padding/width/height/enabled/visible/type/children; content 替换整棵树。window 可更新位置、尺寸、touchable/focusable/draggable 与 alpha (0.2..1), disclosure 替换时需同时提供 title/text。尺寸和坐标输入为 dp, 返回 bounds 为 px; wrap_content 可在更新时恢复。JNI 上 click/move/update/close 走推送, file 传输保留 drainEvents; move 事件含实际 x/y。窗口随脚本结束自动移除, close 幂等, handle.closed 实时更新; 未获悬浮窗权限时拒绝创建。

## 三. 稳定能力与外部依赖 (bridged-policy)

| 模块 | 门禁 |
|---|---|
| `autojs6:fetch` / `autojs6:websocket` / `axios` / `undici` | 宿主 OkHttp 网络栈, 需项目声明 `network` 并满足宿主网络策略; `fetch` / `websocket` 旧模块名保留兼容 |
| `websocket` | 同上 |
| `ocr` | 需 OCR 外部插件 (ML Kit OCR, Paddle OCR 或 Rapid OCR 任一; 未指定 `engine` 时宿主按此顺序自动选择已启用的引擎) |
| `barcode` / `qrcode` | 需 Barcode 外部插件; `autojs6:qrcode` 只识别二维码 |
| `yolo` | 需 YOLO 外部插件 (yolo.load 的 options.component 指定), 声明 `yolo` 与 `image`; 打包应用 (宿主 6.8.1 起) 为 PACKAGED_APP_UNAVAILABLE |
| `java` | 默认启用; 宿主以声明表 (类 → 可构造 / 静态方法 / 实例方法 / 静态字段 / 实例字段) 定义白名单并按表反射执行, 表经 `getBrokerInfo()` 的 `javaInteropPolicyJson` 公布为 `java.policy`; 反射/ClassLoader/进程与原生库加载继续拒绝 |
| `rhino` | 默认提供显式迁移入口; 执行请求使用 `explicit: true`, 不会自动安装旧 Rhino 全局对象; `rhino.install` 装入的 `Packages` / `java` / `android` 代理支持静态调用与构造, 并在类路径上提供 `getStatic(field)` / `describe()` (转发 `java.getStatic` / `java.type`, 由宿主白名单裁决) |
| `worker_threads` | 默认启用, 返回 Node 模块对象; Worker 仅增加执行配置预加载与生命周期清理, 数量不设插件上限且允许嵌套. MessageChannel / MessagePort / 结构化克隆 / stdio / argv / execArgv / environment data 为 Node 原生行为; CJS、ESM、动态 import、require(esm)、JSON attributes 与工作区包解析使用 Node loader. raw 网络开关沿执行继承, fs 交由 Android; worker 中的 autojs6:bridge.callAutoJs 经父线程 MessagePort 到根执行的宿主 broker, 权限、超时和取消继续由现有桥处理. Inspector Session 按执行请求开放 (Debug/Release 均支持), open 仍限 localhost 且 wait=false. WorkerPool 为兼容扩展, 默认并发取 CPU 并行度, 默认不设队列上限与任务超时 |
| `child_process` | 默认启用并遵循 Node 原生语义; 受 Android UID/SELinux/清单与调用方校验约束，但不继承独立 `shell` 桥的私有可执行文件白名单或资源预算，脚本必须自行校验命令、限制 stdio/超时并回收子进程 |

全局 `fetch`、`Request`、`Response`、`Headers`、`FormData`、`WebSocket` 使用 Node 自带的 Web API (网络实现为内置 Undici)。全局网络请求与 raw Node http/https 一样默认可用, 无需宿主 `network` 声明; 请求设 `rawNodeNetworkModulesEnabled=false` 会拒绝全局 fetch/WebSocket 的网络操作, 非联网的数据类仍可用。需要宿主代理、证书与网络策略时, 显式使用 `require("autojs6:fetch")` 或 `require("autojs6:websocket")`, 这两个桥模块仍独立检查宿主 `network` 能力。桥接版的超时上限、响应体大小、方法集合与 WebSocket 消息 / 队列尺寸由宿主网络提供者决定 (宿主 `ControlledFetchPolicy` / `ControlledWebSocketPolicy`: fetch 超时 ≤ 120 s、响应默认 32 MiB / 上限 64 MiB、仅 GET / POST; WebSocket 连接超时 ≤ 60 s、消息默认 64 KiB / 上限 1 MiB、队列默认 32 / 上限 128), 运行时只填 Node 风格默认值 (fetch 超时 30 s、WebSocket 连接超时 10 s、跟随重定向至多 20 次) 并把调用者选项原样传给宿主, `policy.limitsEnforcedBy` 为 `host_provider`。桥接 fetch 的响应体经 ParcelFileDescriptor 交付 (M20.2 第十三批: 请求带 `binary: true`, 支持的宿主把正文写入缓存文件并以 `bodyTransport: "pfd"` 附带描述符, 运行时 mmap 后挂为 Buffer; 空正文与旧宿主仍内联 base64), 响应体只受宿主 `maxResponseBytes` 约束; 插件到宿主方向 (M20.2 第十四批): fetch 请求正文与 WebSocket 消息超过 256 KiB 时, 运行时把字节写入会话上传目录, 插件服务以只读 ParcelFileDescriptor 随请求 Bundle (`KEY_BRIDGE_REQUEST_BINARY_PFD` / `KEY_BRIDGE_REQUEST_BINARY_BYTE_COUNT`) 交给宿主, 描述符只带 `bodyTransport` / `messageTransport: "pfd"` 与字节数, 宿主 OkHttp 直接流式读取文件 (WebSocket 消息按 maxMessageBytes 校验后读入发送), 上行正文只受宿主 `HARD_MAX_REQUEST_BYTES` (64 MiB) / `maxMessageBytes` 约束; 仅当宿主 `getBrokerInfo()` 公布 `bridgeRequestBinaryTransport=pfd` 时启用, 旧宿主仍走内联 base64 (单次 Binder 事务约 1 MB); 宿主回复超过 Binder 事务尺寸时 (如未带 binary 的旧插件收到 2 MiB 内联响应), 第十三批宿主改为立即回一条小体积 BRIDGE_PROVIDER_FAILED, 脚本不再等到超时。

宿主可通过 `runtimeModuleSources` 传入 JSON 模块 `autojs6:worker-policy`, 现仅消费 `resourceLimits`, 例如 `{"resourceLimits":{"maxOldGenerationSizeMb":256}}`. 这些值是 Worker 默认值; `new Worker(file, {resourceLimits})` 可向上或向下覆盖, 数值含义与校验由 Node 处理. 旧 maxWorkers / startupTimeoutMs / taskTimeoutMs 请求字段不再施加限制. WorkerPool 可通过自身 options 设置 maxWorkers、queueLimit、taskTimeoutMs, 单任务也可指定 timeoutMs; 未指定队列上限时 policy.workerPool.queueLimit 为 null.

运行时以 `--require` 注册 Worker 同步加载钩子, 适用于文件、ESM、data URL 与 eval 入口, 并支持嵌套 Worker. 预加载文件只包含插件代码, 位于执行会话的 sandbox 外, 不回写项目; 请求模块源码、已编译 TS 快照与桥端口通过 Node environment data 在内存中传递. 父线程仍能为 Provider 支持的 Worker 入口取源. 任意用户同步 hook 不会自动复制到子线程, 用户的 --require / --import 预加载按 execArgv 继承; 显式 execArgv 可覆盖用户预加载. process.execArgv 现在报告实际的运行时启动参数 (包括 VM Modules 与 ExperimentalWarning 输出设置), 不再伪装为空数组.

Worker 中使用 `require("autojs6:bridge").callAutoJs("device", "info", [], {timeoutMs: 5000, signal})` 调用宿主; 也可从 autojs6:bridge 具名导入 callAutoJs. 高层 device / ui 等 facade 仍在主脚本线程, 嵌套 Worker 通过各级父端口转发到同一根执行, 不为每个 isolate 注册一套 JNI broker. 参数与结果遵循 Node 结构化克隆 (例如 Buffer 跨线程成为 Uint8Array), 错误码与错误字段透传. `worker-cpu`、`wasm-worker` 与 `worker-host-bridge` 提供计算、WASM 与宿主调用示例.

## 四. 本地工具与宿主桥接模块

`files` (Rhino 的 files, 见 "文件与数据族的 Rhino 对照"), `base64`, `colors`, `formatter`/`fmt`, `converter`/`cvt`, `s13n`, `mime`, `nanoid`, `jsox` (+.mathx/.arrayx/.numberx), `autojs6:util`, `species`, `autojs6:global`, `plugins` (本地 ./plugins 目录扫描), `autojs6:threads`, `autojs6:continuation`, `autojs6:timers` (Rhino 的 threads / continuation / timers, 见 "自动化族的 Rhino 对照") 由插件本地实现. `autojs6:opencc` 通过真实宿主插件提供异步转换, 需要 `opencc` 能力; 裸名 `opencc` 仍可被已安装的同名 npm 包覆盖.

宿主还提供显式桥调用 `files.list/stat/read/write/mkdir/rename/delete`, `console.tail`, 用于宿主工作区和日志读取. 它们分别使用 `files` (+ 写入时 `files.write`, 删除时 `files.delete`), `console` 声明. 原生 Node fs 仍使用插件 UID.

### JS 工具族与 Rhino 对照 (2026-10-29)

`autojs6:util` (Rhino 的 util, 不是 `node:util`; 裸名 `util` 仍是 Node 原生模块), `species` / `autojs6:species`, `autojs6:global` (Rhino 的全局数据函数 random / randomInt / randomFloat / isInteger / isPrimitive / isObject / isReference / isBigInt / isEmptyObject / isObjectSpecies, 主线程另有 axios), `s13n`, `formatter`/`fmt`, `converter`/`cvt`, `jsox` 与 `jsox.mathx` / `jsox.arrayx` / `jsox.numberx` 由同一份自包含实现 (`node_bridge_sources.cpp` 的 "Shared JS tools core" 段) 提供, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 一致; 主线程还可经 `$autojs.util` / `species` / `global` / `jsox` / `s13n` / `fmt` / `cvt` 访问. 实现按宿主 `runtime/api/modules/**` 移植, 参数个数, 参数转换与错误类型 (TypeError / RangeError) 与 Rhino 相同; 每个函数在真机 Rhino 上的结果记录在 `tools/nodejs/api/js-tools/rhino-expected.json`, `node tools/nodejs/api/test-js-tools.js` 逐例对照, `tools/nodejs/api/js-tools/device_js_tools.py` 在真机上对照主线程, ESM 与嵌套 Worker. `util.inspect` / `util.format` 按宿主 Inspector 移植 (选项与默认值相同, 不是 `node:util.inspect`), Java 句柄按普通对象打印 (Rhino 打印 Java 对象的 toString). `util.toRegularAndCall` / `toRegularAndApply` 缺参数时抛出的错误 name 为 ObsoletedRhinoFunctionException (Rhino 为 JavaException).

需要 Java 对象的成员经现有 Java 门面在宿主进程执行, 返回 Promise 并需要 `java_interop`: `util.java.*` (instanceof / instanceOf / array / toJsArray / objectToMap / mapToObject), `s13n.point` (android.graphics.Point 句柄), `s13n.throwable` (java.lang.Throwable 句柄), `util.morseCode.vibrate` (宿主 Device.doVibrate). `util.isJavaObject` / `isJavaArray` 与 `species.isJavaObject` / `isJavaClass` 同步判断 Java 句柄与 `java.type()` 类描述; Node 没有 Java 包对象, `species.isJavaPackage` 总为 false.

`util.dpToPx` / `pxToDp` / `spToPx` / `pxToSp` 与 `util.version.sdkInt` 使用插件进程启动时的屏幕密度与 SDK 版本 (与宿主同一台设备), 按宿主 DisplayUtils 的 float 运算. sp 换算按 scaledDensity 线性计算: Android 14 起系统字体放大时宿主使用非线性曲线, 此时结果与 Rhino 有差异 (api-coverage Q60). `jsox.extend` / `extendAll` 与 Rhino 一样把成员装到当前线程的 Math / Array.prototype / Number.prototype / Number 上 (api-coverage Q59); 不再接受目标对象参数.

### 文件与数据族的 Rhino 对照 (2026-10-29, api-coverage P3.2b)

colors (含 Color), files, mime, 计时 recorder 与 zip 也移入共享核心, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 一致, 每个线程首次访问时创建. 入口: `colors` / `autojs6:colors`, `files`, `mime`, `recorder` (计时成员与音频的 getStatus / start / stop 合为一个模块), `autojs6:zip` (裸名 `zip` 仍留给同名 npm 包) 与主线程 `$autojs.zip`; Rhino 全局的 `open` (即 files.open) 与 `Color` 在 `autojs6:global` 中. 实现按宿主 `runtime/api/modules/**` 与 ScriptArgs 移植, 参数个数, 转换与错误相同; Java 异常是以简单类名为 name 的 Error (Rhino 为 JavaException, 经 `e.javaException` 取类), 找不到重载为 InternalError. Rhino 的结果记录在 `tools/nodejs/api/files-data/rhino-expected.json`, `tools/nodejs/api/files-data/device_files_data.py` 在真机上对照主线程, ESM 与嵌套 Worker. 旧的 Node files / mime / colors 实现被替换: files 不再接受 file: URL 与 Buffer 路径, mime 不再转小写也不再默认 application/octet-stream, colors 的 isEqual / isSimilar / luminance / summary / build / to*String 改按宿主.

- files: 文件操作在插件进程用 node:fs 同步执行 (插件 UID 与 Android 存储权限), 相对路径按执行工作目录 (`process.cwd()`) 解析, 路径规范化按 java.io.File; `sdcardPath` 为当前 Android 用户的 `/storage/emulated/<user>`. open / toFile / readAssets 经 Java 门面 (`java_interop`) 在宿主进程执行并返回 Promise, 句柄由调用方释放 (`java.release`); open / toFile 的相对路径按脚本源目录解析 (见下面 zip 一条). readBytes 返回 Uint8Array (Rhino 为有符号的 byte[]), writeBytes / appendBytes 另接受 Uint8Array / Int8Array / Uint8ClampedArray; 内置 UTF-8, UTF-16 (BE / LE), ISO-8859-1 与 US-ASCII, 其他字符集只能读 (TextDecoder); 字符集名称与 Android 一样先按 ICU 的宽松规则查找 (忽略大小写与字母数字以外的字符, `"utf 8"` 即 UTF-8), 查不到时才检查名称是否合法; formatSizeWithUnit 总用 "." 作小数点 (Rhino 随设备区域); listDir 的顺序按 libuv. files.batchRename 尚无入口 (api-coverage Q82).
- colors / Color: 75 个模块函数, 四张颜色表 (android / css / web / material, 冻结的普通对象), parseColor / RGBToHSV / colorToHSV / HSVToColor. 需要 Java 对象的成员 (toColorStateList, setPaintColor, extract, themeColor, 以及传入 float[] 句柄的 toHsv / toHsva / toHsl) 返回 Promise; extract 的图像可以是 ImageWrapper 或 android.graphics.Bitmap 句柄, 也可以是 images.readPixels 给出的像素对象 (`{ data, width, height }`; Node 脚本拿不到需要宿主 ScriptRuntime 的 ImageWrapper), 区域只接受 `[x, y, w, h]`, 取色经宿主的 ColorQuantizer (`java_interop`). 宿主 Rhino 中 Color 的部分成员 (toInt / toHex / alpha / toHsv / isSimilar / blend / build / oklab 等) 出错时与宿主 Rhino 一样抛出对应 Colors 函数自身的错误 (InternalError 或 IllegalArgumentException, api-coverage Q127). Color 的成员在共享原型上, 脱离实例调用抛 TypeError. 旧 Node 成员 createColorStateList / createPaint / getThemeColor 保留 (不可枚举). colors.theme 尚无入口 (api-coverage Q80).
- mime: `mime(mimeString)` (参数分隔与键名判断按 Android ICU 正则的 `\s` / `\w`, 即 Unicode 空白与各文种的字母数字) 与 getMediaType / parseMediaType / fromFile / fromFileOr / fromFileOrWildcard / getType / getSubtype. fromFile 只按扩展名查 Android MimeTypeMap 的表 (Android 10 - 14 一张, Android 15 起另一张, 按 SDK 版本选择), 不读取文件; MediaType 为脚本对象, charset() 返回字符集名称. 2540 个类型常量与 Rhino 一样不可枚举 (ESM 只导出方法); 旧的 parse 保留.
- recorder: 计时的 recorder(key?, ts?) 与 save / load / isLessThan / isGreaterThan / has / remove / clear 同步执行, 记录按线程保存 (Rhino 按脚本运行时); recorder(fn) 中 fn 抛出的错误原样传出 (Rhino 包装为 WrappedRuntimeException).
- zip: zip4j 经 Java 门面在宿主进程执行, 文件由宿主打开 (宿主 UID). 相对路径按脚本源目录解析 (`engines.myEngine().hostCwd`, 宿主启动执行时传入的工作目录; api-coverage Q120 (b)), 与 Rhino 相同; 不是 `process.cwd()`: 那是插件私有目录中的项目副本 (`.../cache/node-plugin-workspaces/<id>/sandbox`), 宿主进程无法读写. 所以写进 `process.cwd()` 的文件 (node:fs 或 files 的写入) 不能直接交给 zip 与 files.open / toFile, 要先放到共享存储 (例如以 `files.sdcardPath` 开头的路径). 宿主的通用 Java 门面不知道哪个参数是路径, 由这些成员在发请求前解析成绝对路径; 其他带路径的桥接 (images, media, mediainfo, recorder, media_store) 本来就在宿主侧按同一目录解析. 模块函数 resolve 一个 Zip; Rhino 在开工前就做的参数检查同步抛出, 其余 reject. zip4j 调用不设超时, 同一个 Zip 的调用依次执行. Zip 的 zipFile / zipParameters / unzipParameters 改为返回句柄的异步方法 (D-12), getZipFile() 每次返回新句柄, FileHeader 等句柄由调用方释放; getFileHeader 找不到条目时与 Rhino 一样以 NullPointerException 拒绝.
- storages / storage: names / all 列出本包与本工作目录下由 Node 脚本写入过且非空的存储 (运行时在同一作用域的登记存储 `__autojs6_storage_names__` 中记录名称; api-coverage Q79); Storage#size 是返回 Promise 的方法 (Rhino 为属性). Worker 新增 storages / storage, 调用经主线程执行.
- mediainfo: snapshot(path, options?) 返回 Rhino 的插件快照 (未指定 schema 时用插件的默认 schema), 常量 SNAPSHOT_SCHEMA_V1 / SNAPSHOT_SCHEMA_V2; Worker 同样可用. EpubBook#toString 与 Rhino 相同 (`EpubBook { path: ... }`).
- dayjs / pangu / cheerio / i18n (api-coverage Q61 (b)): 与宿主相同的构建 (dayjs, pangu.js 10.1.0, cheerio 单文件构建, banana-i18n) 随插件 APK 发布 (`assets/nodejs/libraries`, 运行时服务在执行前解出到应用私有目录), 是 `autojs6:global` 上的 getter, 每个线程首次访问时编译; i18n 载入工作目录的 `./i18n` (或 `./assets/i18n`) 中的 JSON. APK 增量见下.
- Worker 的 axios (api-coverage Q61): Worker 中 `autojs6:global` 的 axios 经主线程的 axios 发出请求 (网络策略相同), 状态检查在 Worker 内完成; diagnostics() 返回 Promise; 没有 interceptors, 也不接受 adapter 选项.

APK 增量 (P3.2b, 按 arm64 调试包计): 四个库文件 716 KB (APK 中压缩后约 196 KB), 内嵌脚本 (`libautojs6-node.so`) 增加约 333 KB (压缩后约 110 KB), 单 ABI 包合计约增加 0.3 MB, universal 包约增加 0.5 MB; 首次执行后应用私有目录另有约 0.7 MB 解出的库文件.

### 拼音, 控制台与坐标 (2026-10-17)

`require("pinyin")` / `require("pinyin4j")` 与 ESM 同名导入现在直接调用宿主拼音 provider. 需要 `node.permissions` 中的 `pinyin` / `pinyin4j`, 以及安装对应转换插件. 不再使用少量汉字的内置字典. 所有转换方法返回 Promise, 必须等待: `await pinyin.simple("北京上海")`, `await pinyin4j.of("北京上海", " ")`. `pinyin.convert` 支持宿主的分词, 多音字, 风格, 模式与 `customDictionary`; 返回矩阵具有异步 `compact()`, 生成候选音节的组合矩阵, 不返回拼接字符串. `pinyin4j.readings` 也透传宿主的罗马化配置. Provider 缺失和参数错误通过 Promise 拒绝报告, 不返回原文假装转换成功.

`pinyin.compare` 也返回 Promise, 不能直接作为 `Array.sort` 的同步比较器. 批量排序时先通过 `Promise.all` 计算各项的拼音排序键, 再同步比较这些键.

`console` / `node:console` 模块, 默认全局 `console`, 以及 `autojs6:compat.console` 的窗口控制使用宿主当前执行的控制台. `show/hide/expand/collapse/reset/launch/clear`, `setSize/setPosition/setTitle`, 标题/内容的字号, 颜色, 背景, tint/alpha, `setExitOnClose/setTouchable` 以及全局日志配置都返回 `Promise<void>`, 需要 `console` capability. `showConsole/openConsole`, `launchConsole`, `clearConsole` 是对应方法的别名. 例如:

```js
await console.setTitle("Node script");
await console.show();
console.log("ready");
await console.hide();
```

不再支持原来的同步链式空操作 `console.show().setTitle(...)`. `show(reset?: boolean)` 的可选参数控制重置, 不是自动隐藏. 正常日志输出仍同步. `build/input/rawInput` 继续明确报不支持. 窗口显示受宿主悬浮窗权限约束; 配置错误和权限失败不得静默吞掉.

`require("screen_metrics")` / ESM 同名导入提供 `cX/cY/cXy/cYx`, `getInfo`, `getScaleBases/getScaleBaseX/getScaleBaseY`, `setScaleBases/setScaleBaseX/setScaleBaseY`. 全部异步并使用既有 `device` capability. 每次换算使用当前屏幕尺寸; `getInfo()` 返回 `{width,height,rotation,baseX,baseY}`. `autojs6:compat` 提供四个换算函数与六个基数函数, 显式 `install({globals: true})` 后也可使用对应全局名.

参数规则复用 Rhino: 无参 `cX()/cY()` 返回当前宽/高; 绝对坐标使用当前或显式正整数基数; 比例模式为 `true/false/"auto"`, 默认在 `abs(value) < 1` 时使用比例. 第三个参数是比例模式, 不是舍入开关. 跨轴比例支持宽高比 `"16:9"`; 所有结果取最近整数, 中点向正无穷舍入. NaN/Infinity 在序列化前拒绝. 基数按执行隔离, 每轴只能成功设置一次, `setScaleBases(x,y)` 原子校验两轴. `setScreenMetrics` 不等同于这些基数方法.

高层模块适用于主线程 CJS/ESM. Worker 使用 `autojs6:bridge.callAutoJs("screen_metrics", "cX", [0.5])` 等通用桥接; 原生终端 `node` 不注入宿主模块. 样例见 `sample/nodejs/host-api-coverage`. 手动回归运行 `node tools/nodejs/api/test-host-api-coverage.js`, `tsc -p tools/nodejs/api/tsconfig.json`; 后者只通过公开 `index.d.ts` 载入声明, 能检测孤立声明文件没有被引用的问题.

`await device.info()` 返回现有 `autojs6-bridge-device-info-v1` 结构的实时快照, 追加 screen 的 density/brightness/brightnessMode/canWriteSettings, battery.isCharging, memory.totalMem/availMem 和 build.bootloader/fingerprint。异步 `get*` 方法从该快照读取对应值; 同步的 device.width/height/density/sdkInt 及 Build 字符串属性为脚本启动时的设备信息。内存单位 bytes, 电量为百分比, 不支持的亮度设置值为 -1。系统构建 fingerprint 是固件构建信息, 不包含硬件唯一标识。

`setBrightness(0..255)` / `setBrightnessMode(0|1)` 需 `device.power` 和宿主的 [Android 修改系统设置权限](https://developer.android.com/reference/android/provider/Settings.System#canWrite(android.content.Context)); 未授权时返回 permission-denied, 不自动跳转设置页。`keepScreenOn(timeoutMs)` 要求正整数, 持有当前脚本独立的定时屏幕 WakeLock, 超时、cancelKeepingAwake 或脚本退出释放。`media.setAudioStreamVolume(stream, volume)` 接受该流 minVolume..maxVolume 的整数且不播放提示音; device 的 get/setMusicVolume, NotificationVolume, AlarmVolume 便捷方法委托该桥。设置同一流音量仍受 Android DND 权限限制。

注意 (M2.4 语义, 2026-09-18 收窄): 只有代替真实 npm 包的运行时模块 (`axios`、`colors`、`mime`、`nanoid`、`opencc`、`undici`) 会被工作区 node_modules 里安装的同名包覆盖 (桌面 Node 语义, 未安装时 shim 照常回答); 其余运行时模块与宿主能力 facade (`java`、`fetch`、`websocket`、`device`、`files` 等)、Node builtin 以及 `node:` / `autojs6:` 前缀不受同名包影响, `require` / `require.resolve` / ESM `import` 三处规则一致 (ESM 裸名 import 现覆盖全部运行时模块名); 策略经 `autojs6:profile` 的 `moduleResolutionProfile` 公布 (`npmPrecedence: "npm_shims_only"`, `npmShadowableModules`)。

## 主题色, 相册与批量重命名 (2026-10-30, api-coverage P3.5 / P4.5)

三个新桥接模块, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同, Bun 经 host client 共用同一门面. 各需声明自己的能力: `theme` / `gallery` / `batch_rename` (Q195 (a)).

- colors.theme (Q80 (a), 模块 `theme`): get / set / reset / libraries / activate / deactivate / next / state / current, 全部返回 Promise. 参数检查与错误文本同 Rhino (TypeError / RangeError, 在门面完成), 宿主记录为 "脚本: 名称" 并在 500 ms 内合并.
- gallery / `autojs6:gallery` (Q81 (a), 模块 `gallery`): pick / edit / convert / isAvailable 及其 Async 形态经操作客户端 (open, start, poll, cancel, close), 参数规则同 Rhino 的 GalleryScriptArguments. 没有默认期限 (选择器与编辑器等待用户), callOptions 的 signal / timeoutMs 可结束等待. view 返回 Promise<GalleryViewSession>: 监听器在 await 之后添加也能收到已发生的事件, 执行保持到 close 事件; signal 也结束活动的查看器 (reason 为 cancelled). 执行结束时查看器留给用户, 等待中的选择器与编辑器结束.
- files.batchRename (Q82 (a), 模块 `batch_rename`): 可调用的 files.batchRename(paths, options) 与 plan / preview / apply / undo / history / presets / importPresets / deleteHistory / clearHistory / isAvailable, Async 形态同 Rhino 的 6 个. 方案属于本次执行, Worker 可以执行主线程的方案. onProgress 在调用方 JS 线程运行, 抛错不中断批次, 完成后以该错误 reject; 进度事件在脚本不取时丢弃, 批次照常记入日志. 打包应用 (宿主 6.8.1 起) 的表现见 "打包应用里需要插件的部分".
- speech (Q114): 补 diarize / detectLanguage / tag 及其 Async 形态, 与 speech.speaker 的 enroll / verify / identify (含 Async) / list / remove, 需 3-Macaw Speech 1.3.0 或以上.

回归: `node --test tools/nodejs/api/test-plugin-family.js`.

## 相机 (2026-11-06, 3-Prism Camera P1.5)

`camera` / `autojs6:camera` (附录 D Q21 (a)), 以及 `$autojs.camera` 与 `autojs6:compat` 的 camera, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同, Bun 的 `host.camera` 共用同一门面. 只需声明 `camera` 能力: 帧与照片的图片句柄经宿主桥 CAMERA 域的 `recycle` 回收 (宿主构建 6641 起, 附录 D Q31 (b) / Q33 (a)), 不需要 `image`.

- 模块: isAvailable / capabilities / list / requestPermission / capture (captureAsync) / open / recycle, 全部返回 Promise; 选项, 错误码 (CameraError 的 code 与 details) 与关闭原因同 Rhino 的 camera. open 与 capture 省略 facing / id, resolution 或 fps 时宿主不发送对应键, 由插件设置页的默认值补齐 (默认镜头, 默认分析分辨率与帧率; 宿主构建 6641 起, 3-Prism Camera 附录 D Q41 (b)), 实际生效的值见 `state()` 与帧的 meta. 没有默认期限 (授权与取景器等待用户), callOptions 的 signal / timeoutMs 可结束等待, 此时 code 为 CANCELLED 或 TIMEOUT.
- 照片 (模块或会话的 capture) 由脚本用 `camera.recycle(image)` 回收, 结果为 true; 幂等, 已回收的句柄也返回 true; 其他模块的图片与非句柄值以 INVALID_ARGUMENT reject (其他图片用 `images.recycle`). 未回收的照片在执行结束时清理.
- 会话: open 得到 CameraSession, 控制方法 (torch, flashMode, zoom, zoomLinear, exposure, focusAt, state, capture, close) 返回 Promise. `analyze(callback?, options?)` 启动分析并在本线程循环拉帧: 回调收到 (image, meta), 图片在回调 (或它返回的 Promise) 结束后由门面回收 (D11, 回收失败不中断循环); 回调未结束期间到达的帧互相替换, 计入 `dropped` 与 `dropped` 事件. 事件 frame / dropped / error / close 在 await 之后添加也能收到其后的事件.
- 关闭: close() 幂等, 原因为 script; 插件关闭时 close 事件带 host / pluginUi / cameraDisconnected / policy / error. pluginUi (用户在插件界面接管相机) 在 close 监听器运行后结束本次执行 (Q7). 只有空闲会话时不阻止执行结束; 执行结束或 Worker 退出关闭它打开的会话.
- 预览需要视图, 运行时没有, preview / stopPreview 以 UNSUPPORTED reject.

回归: `node --test tools/nodejs/api/test-camera.js tools/nodejs/api/test-worker-camera.js`.

## 视频与音频 (2026-11-06, 3-Slate Studio P1.6)

`video` / `autojs6:video` 与 `audio` / `autojs6:audio` (3-Slate Studio 看板 Q22 (B) / Q30 (A)), 以及 `$autojs.video` / `$autojs.audio` 与 `autojs6:compat` 的同名成员, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同, Bun 的 `host.video` / `host.audio` 共用同一门面. 宿主桥模块 `media_studio`, 每次执行一个客户端 (open / start / poll / cancel / close), start 的方法名即 Rhino 的方法名.

- 成员: isAvailable, version, tasks, cancelAll, record, 加工方法及其 xxxAsync (video: probe, trim, concat, speed, transform, overlay, frames, frame, thumbnail, toGif, extractAudio, removeAudio, transcode, compose, burnSubtitles; audio: probe, trim, concat, mix, volume, convert, speed), `video.subtitles` 的 parse / write (含 Async), 以及共用的 MediaStudioError. 全部返回 Promise; 参数, 选项, 结果与错误码同 Rhino. video.ffmpeg 属于插件 1.1.0, 尚未提供.
- 能力 (按调用声明, 与 Rhino 同表): 加工, tasks 与 cancelAll 需 `media`; video.record 需 `screen_capture` (先在同一执行里 `await images.requestScreenCapture()`, 否则 PERMISSION_DENIED), 录声音 (`audio` 不是 none / false / null) 另需 `media` 与 `media.recording`; audio.record 需 `media` 与 `media.recording` (Android RECORD_AUDIO); isAvailable, version 与录制句柄的方法不需要能力.
- 函数不过桥: 门面保留 `options.onProgress` (加工) 与 `options.onStop` (录制), 原位发送标记. onProgress 在本线程收到进度 (积压超过 16 条时宿主丢弃中间进度); 它抛出 (或返回的 Promise reject) 后不再收到进度, 任务成功时调用以该错误 reject, 任务失败时以任务的错误 reject. 其他位置出现函数为 INVALID_OPTIONS; 参数不是 JSON 值 (循环引用, BigInt) 同样为 INVALID_OPTIONS.
- 录制: record 返回冻结的句柄 `{id, path, stop, cancel, status}` (video 另有 capture, 返回图片句柄, 由脚本回收). 带 onStop 时它在录制结束后执行一次, 期间脚本保持运行; 不带 onStop 的录制不阻止执行结束, 执行结束时宿主保存仍在进行的录制, 并取消本执行的进行中任务.
- 错误: 调用结果的失败为 MediaStudioError (`code`, `message` 不可枚举, `taskId` 为数字或 null; toString 为 `MediaStudioError [CODE, task N]: message`). 请求本身被拒 (open / start, 例如缺能力) 时宿主错误码 `ERR_AUTOJS6_MEDIA_STUDIO_<code>` 去掉前缀后作为 code, 并保留 capability / missingCapabilities.
- 轮询失败时等待中的调用以该错误 reject, 下一次调用打开新客户端; Worker 退出关闭它打开的客户端.
- 打包应用 (宿主 6.8.1 起): 只有 record 与录制句柄可用, 其余见 "打包应用里需要插件的部分".

回归: `node --test tools/nodejs/api/test-media-studio.js tools/nodejs/api/test-worker-media-studio.js`.

## PDF (2026-11-12, 3-Paper PDF P1.5; 契约版本 2: 2026-11-19, P6.10)

`pdf` / `autojs6:pdf` (3-Paper PDF 看板 Q28 (A)), 以及 `$autojs.pdf` 与 `autojs6:compat` 的同名成员, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同, Bun 的 `host.pdf` 共用同一门面. 宿主桥模块 `pdf`, 每次执行一个客户端 (open / start / poll / cancel / close), start 的操作名即 Rhino 的方法名 (`text`, `document.save`, `view.goTo` 等).

- 成员: 与 Rhino `pdf` 的 63 个导出相同: isAvailable, info, text, outline, search, render, renderToFile, images, extractImages, merge, split, extract, delete, reorder, rotate, fromImages, fromText, fromHtml, encrypt, decrypt, forms, fillForm, watermark, stamp, addTextLayer, compress, setInfo, setOutline, makeSearchable, open, view, 各带 xxxAsync, 以及 PdfError. 同步名与 xxxAsync 都返回 Promise, 参数个数, 参数, 选项与错误码同 Rhino; 个数不符时以 INVALID_ARGUMENT reject, 不同步抛出.
- 契约版本 2 (3-Paper PDF 1.1.0, P6.10): forms 至 makeSearchable 这 9 个方法 (模块与 PdfDocument 各 9 个, 宿主 RuntimePdfBridge 的操作表随 PdfScriptCapabilities.VERSION_2_METHODS). 插件协商为契约版本 1 (3-Paper PDF 1.0.0) 时宿主以 UNSUPPORTED reject, 消息提示升级到 3-Paper PDF 1.1.0, 与 Rhino 相同; 其余方法照常可用.
- 返回值: text 为 `{texts, pages, sources}` (Q22 (A)); outline 与 Rhino 相同, 是大纲数组, 另带不可枚举的只读 `truncated` (3-Paper PDF 看板 Q270 (b) / Q280): 插件单次应答约 320,000 字符, 更大的大纲只返回前面的条目, 此时为 true, 否则为 false; 宿主线格式为 `{items, truncated}`, 由门面还原为数组 (宿主旧的数组应答原样返回), `concat`, `slice`, `map` 与 JSON 往返得到的新数组不带它; render 默认写 PNG 到 `<cwd>/.pdf-render/`, 返回 `{path, width, height, format, sizeBytes}`, `encoding: 'base64'` 时返回 `{base64, width, height, format, sizeBytes}` (上限 16 MiB, 超出为 LIMIT_EXCEEDED); 其余与 Rhino 相同 (info 的 PdfInfo, 写操作的 `{path, pageCount, sizeBytes, warnings, warningCodes}`, split / extractImages 的 `{paths, warnings, warningCodes}`). `warnings` 仍是插件的英文原文; `warningCodes` 与它等长同序, 每项是对应警告的稳定代码 (如 `OUTPUT_NOT_SMALLER`, 共 18 个, 3-Paper PDF 看板 Q264 (b) / Q302), 插件没有给出代码时为 null (3-Paper PDF 1.0.0 全为 null), 脚本可按代码显示自己的文字, 不认识的代码照常显示英文原文; 宿主已对齐长度, 门面原样转交. 契约版本 2: forms 返回 PdfFormField 数组; fillForm 在写操作结果上加 `filled`; addTextLayer 加 `layerPages`, `skippedPages`, `lines`; compress 加 `sourceBytes`, `images` (`{total, recompressed, skipped}`), `objectStreams`; makeSearchable 在 addTextLayer 的字段上加 `ocrPages`; watermark, stamp, setInfo 与 setOutline 为写操作结果. info 的 PdfInfo 可带 `formFieldCount` 与 `xfa`; 进度的 stage 另有 `verifying` (compress) 与 `ocr` (makeSearchable).
- 能力 (按调用声明, 与宿主 PdfScriptCapabilities.requiredFor 同表): 全部调用需 `files` (含 isAvailable); 写操作 (含契约版本 2 除 forms 外的 8 个方法), renderToFile, extractImages, document.save 与不带 `encoding: 'base64'` 的 render 另需 `files.write`; `ocr` 为 true 或 'always' 的 text 与 makeSearchable (模块与文档) 另需 `ocr`; view 与查看器会话需 `files` 与 `ui`. 缺能力时宿主报 `ERR_AUTOJS6_CAPABILITY_NOT_DECLARED`, 门面保留 capability / missingCapabilities.
- 取消与进度: 每个返回的 Promise 带不可枚举的 `cancel()`, 调用进行中返回 true, 该调用以 CANCELLED reject, 宿主取消任务. `options.onProgress` 留在本线程, 收到 `{opId, percent, stage, current, total}`; 它抛出 (或返回的 Promise reject) 时取消任务, 调用以该错误 reject. `options.signal` (AbortSignal, Q55 (B)) 也留在本线程, 不发给宿主: 进行中中止等同 `cancel()`, 传入已中止的 signal 时调用立即 reject, 两者都是 CANCELLED, `cause` 为中止原因; 调用结束后中止不再起作用, 监听随之移除. `options.timeoutMs` (毫秒, 3-Paper PDF 看板 Q93 (C)) 同样留在本线程: 等同 `signal: AbortSignal.timeout(timeoutMs)`, 与 `signal` 同时给出时先到者取消, 到期以 CANCELLED reject, `cause` 为 `AbortSignal.timeout` 同款的 TimeoutError DOMException (Q112); 取值须大于 0 且不超过 2147483647, 小数向上取整, 否则为 INVALID_ARGUMENT (Q113); 不写或 null 时不限时 (Q7). open 与 view 的 signal / timeoutMs 只作用到文档或查看器就绪为止; PdfViewSession 的 goTo / state / close 不可取消, 不理会 signal 与 timeoutMs (Q54), 也不发给宿主. 其他参数须为 JSON 值, 否则为 INVALID_ARGUMENT.
- 选项: 与 Rhino 相同, 原样发给宿主; fillForm 的 values (模块为第 2 或第 3 个参数, 文档为第 1 或第 2 个) 是字段名到值的映射, 其中名为 `signal` 或 `timeoutMs` 的字段是表单字段, 原样发给宿主, 不当作取消选项 (Rhino 没有这两个选项); 名为 `onProgress` 的字段与 Rhino 的 PdfCalls.onProgress 一样被当作进度监听器 (不是函数时为 INVALID_ARGUMENT); stamp 的 `pageNumbers.start` 原样发送, 由宿主换算成页码偏移; merge 的 `displayNames` (Q81 (B), 每个输入一个书签标题, null 项为该输入去掉 `.pdf` 的文件名, 不写时宿主发送文件名; 空白标题由插件回退为文档标题; 长度或类型不符为 INVALID_ARGUMENT, 超出选项大小上限为 LIMIT_EXCEEDED) 需要含该改动的宿主; fromHtml 的 `javaScript` (缺省 true, false 时不执行页面里的脚本, Q35 (C) / Q61 (A)) 需要含该契约改动的宿主与 3-Paper PDF 插件.
- 文档: open 返回冻结的 PdfDocument (`path`, `pageCount`, `isClosed`, info, pageSize, text, outline, search, render, renderToFile, images, extractImages, save, forms, fillForm, watermark, stamp, addTextLayer, compress, setInfo, setOutline, makeSearchable 及其 Async, close). 文档的契约版本 2 方法沿用打开时的密码, 选项里带 `password` 时宿主以 INVALID_ARGUMENT 拒绝; 文档的 setInfo 与 setOutline 没有选项参数. close 幂等且总是 resolve, 之后的调用为 SESSION_CLOSED; 执行结束时宿主关闭脚本未关的文档. 打开的文档不阻止执行结束.
- 查看器: view 返回冻结的 PdfViewSession (`path`, `page`, `pageCount`, `isClosed`, `reason`, on / addListener, once, off / removeListener, removeAllListeners, listenerCount, goTo, state, close). 事件 `page` 为 `{page, pageCount}`, `close` 为 `{reason}`; 没有监听器时每个事件名最多缓存 32 条, 添加监听器后回放. goTo 与 close 解析为会话本身, state 返回 `{page, pageCount, zoom, token, visible}`. `close()` 把查看器留给用户, `close({finish: true})` 结束它, 随后收到 reason 为 `host` 或 `finished` 的 close 事件; 其他 reason 为 `closed` (用户或系统关闭查看器), `replaced` (另一次 view 接管查看器), `timeout` (查看器没有接手会话), `overflow` 与 `error` (插件进程退出或桥接失败) (Q143 (A)). 查看器打开期间脚本保持运行; 脚本不取的事件积压到 1024 条时宿主以 `reason` 为 `overflow` 结束查看器 (Q27 (A)).
- 错误: 调用结果的失败为 PdfError (`code`, `message` 不可枚举, toString 为 `PdfError [CODE]: message`), 请求本身被拒时宿主错误码 `ERR_AUTOJS6_PDF_<code>` 去掉前缀后作为 code. 轮询失败时等待中的调用以该错误 reject, 打开的查看器以 `reason` `error` 结束, 下一次调用打开新客户端; Worker 退出关闭它打开的客户端.
- 大参数 (2.2.0, 3-Paper PDF 看板 Q320 (c)): 一次调用的参数 (UTF-8 JSON) 超过宿主给 `pdf.start` 的内联上限 (32 KiB) 时, 运行时自动改走参数文件通道 (见 "实时桥传输"), 脚本不用改写; setOutline 写回大纲, fromText / fromHtml 的长文本, addTextLayer / fillForm 的大载荷都在此列, CJS, ESM 与 Worker 相同. 参数总上限 16,842,752 字节, 即 pdf 契约的载荷上限 16 MiB 加选项上限 64 KiB, 超出时不写文件, 以 code 为 `ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT` 的 PdfError reject, 消息写明上限. 宿主照旧按参数内容检查能力 (例如 `ocr: true` 的 text 仍需 `ocr`). 需要宿主 6.8.1; 旧宿主照旧内联, 超过 32 KiB 仍是原来的错误.

回归: `node --test tools/nodejs/api/test-pdf.js tools/nodejs/api/test-worker-pdf.js`.

## XLSX (2026-11-13, 3-Tally Sheet P1.4)

`xlsx` / `autojs6:xlsx` (3-Tally Sheet 看板 Q24 (a)), 以及 `$autojs.xlsx` 与 `autojs6:compat` 的同名成员, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同, Bun 的 `host.xlsx` 共用同一门面. 宿主桥模块 `xlsx`, 每次执行一个客户端 (open / stage / start / poll / cancel / close), start 的操作名即 Rhino 的方法名 (`read`, `workbook.save`, `sheet.eachRow`, `writer.addRows`, `view.select` 等). 参数的 JSON 超过 24 KiB 时 (例如 1000 行的 addRows), 门面先以 stage 按 16 KiB 分段 (base64) 送到宿主, start 再以返回的上传 id 代替参数数组 (3-Tally Sheet Q41 (a), Node broker 每次调用的参数上限为 32 KiB, Bun 每个请求 64 KiB); 每个客户端最多暂存 64 MiB, 超出时为 LIMIT_EXCEEDED, stage 不需要能力.

- 成员: 与 Rhino `xlsx` 的 46 个导出相同: isAvailable, info, sheetNames, read, readAll, write, writeAll, append, convert, toCsv, merge, split, dedupe, recalc, encrypt, decrypt, sniff, open, create, createWriter, view, fill, renderImage, 除 isAvailable 外各带 xxxAsync, 以及 XlsxError. 同步名与 xxxAsync 是同一个返回 Promise 的调用, 两者都接受选项中的 `onProgress` (D108); 参数个数, 参数, 选项与错误码同 Rhino, 个数不符时以 INVALID_ARGUMENT reject, 不同步抛出.
- 值: 参数须为 JSON 值, Date 以 `{$d: epochMillis}` 发给宿主, 结果里的 `{$d}` 还原为 Date (D31); NaN 与 Infinity 为 INVALID_ARGUMENT.
- 能力 (按调用声明, 与宿主 XlsxScriptCapabilities.requiredFor 同表): 全部调用需 `files` (含 isAvailable); write, writeAll, append, convert, toCsv, merge, split, dedupe, recalc, encrypt, decrypt, createWriter, fill, renderImage (不给输出时也算), Workbook.save, Sheet.renderImage 与 Writer 的全部方法另需 `files.write`; view 与查看器会话需 `files` 与 `ui`. 编辑 Sheet 只改打开的工作簿, save 之前只需 `files`. 缺能力时宿主报 `ERR_AUTOJS6_CAPABILITY_NOT_DECLARED`, 门面保留 capability / missingCapabilities.
- 取消与进度: 每个返回的 Promise 带不可枚举的 `cancel()`, 调用进行中返回 true, 该调用以 CANCELLED reject, 宿主取消任务. `options.onProgress` 留在本线程, 只有报告进度的方法 (写文件的模块方法, sniff, fill, renderImage, Workbook.save, Sheet.renderImage, Writer.close) 调用它, 收到 `{opId, percent, stage, current, total}`; 它抛出 (或返回的 Promise reject) 时取消任务, 调用以该错误 reject. Writer.close 的 `close({onProgress})` 需要含 Q40 (a) 的宿主 (2dcfe33025).
- 顺序 (D105): 同一工作簿 (含其工作表), 同一 Writer, 同一查看器会话上的调用按脚本发起的顺序到达宿主, 前一个结束后才开始下一个; 流式的 eachRow 开始后即放行后续调用 (回调里可以读同一工作表); 在队列中被取消的调用只放行它自己.
- 工作簿与工作表: open / create 返回冻结的 Workbook (`format`, `mode`, `isClosed`, Rhino 的 12 个方法及其 Async, properties, close / closeAsync); sheet / addSheet / copySheet 返回冻结的 Sheet (`name`, `index`, `rows`, `cols`, `dimension`, Rhino 的 33 个方法, eachRow 及其 Async, properties). `name` 随 renameSheet 更新; `index` / `rows` / `cols` / `dimension` 与 Rhino 的实时属性一样每次读取都向宿主查询一次 (sheet.properties, 排在同一工作簿之前的调用之后), 读取结果为带 cancel() 的 Promise, 不等待的读取失败时不报未处理的拒绝 (3-Tally Sheet Q110 (b)), 一次取得全部数值用 `properties()`; 被 removeSheet 删除的工作表 toString 标注 removed, 之后的调用为 SHEET_NOT_FOUND. close 幂等且总是 resolve, 排在之前的调用之后, 之后的调用为 SESSION_CLOSED; 执行结束时宿主关闭脚本未关的工作簿. 打开的工作簿不阻止执行结束.
- 逐行读取 (D107): `sheet.eachRow(callback, options?)` 返回已交付的行数, 回调收到 `(rows, startRow)`, 返回 `false` 时停止 (该块的行计入), 返回 Promise 时等它完成; `sheet.eachRow(options?)` 返回 `{rows, startRow}` 块的异步迭代器, 第一次 `next()` 时才开始读, `for await` 的 break 或 `cancel()` 停止读取. 处理方落后两块时门面暂停轮询, 宿主的读取随之等待 (RuntimeXlsxBridge.EACH_ROW_PENDING_CHUNKS); 被遗弃的迭代器不阻止执行结束.
- 流式写入 (D106): createWriter 返回冻结的 Writer (`format`, `rowCount`, addSheet, addRow, addRows, close, abort, addChart 及其 Async). 不带选项的 addRow 先在本线程缓存, 每 1000 行作为一次 addRows 发出 (与宿主 Writer 的缓冲相同), 其他调用先发出缓存的行; `rowCount` 为已发出或在途的行加缓存的行. 发送失败时只有插件未接收的行退回缓存 (宿主在 reject 中带回已接收的行数 `acceptedRows`, 不暴露给脚本; 没有该字段的宿主按一行未接收处理), 显式 addRows 失败时 `rowCount` 计入已被接收的行, 与 Rhino 相同, 所以重试只需补发 `rowCount` 增量之外的行, 不会重复写出 (3-Tally Sheet Q100 (a)). close 发出余下的行后结束文件, 这些行写入失败时与宿主一样中止 Writer; close (含失败的 close), abort, 以及宿主报 SESSION_CLOSED 之后, 除 abort 外的调用立即以 SESSION_CLOSED reject, `rowCount` 不变, 缓存的行仍计入但不再发出 (D201); abort 幂等. 不等待的调用也保持脚本中的顺序: 发送失败或被 `cancel()` 取消后, 之后的调用等宿主答复已接收的行数再执行, 留下的行先于之后加入的行发出 (3-Tally Sheet Q104 (b)). 被取消的发送在宿主答复后以 CANCELLED reject, 宿主的取消答复带 `acceptedRows`, 插件在取消前已接收的行计入 `rowCount`, 不再发出; 不答复接收行数的宿主 (较早的 6.8.1 开发版本) 按一行未接收处理, 被取消的发送 30 秒后结束. 依赖 `rowCount` 重试时, 先等失败的调用结束. 执行结束时宿主丢弃未完成的文件.
- 查看器: view 返回冻结的 SheetViewSession (`isClosed`, `reason`, update, select, state, close, 以及 Rhino EventEmitter 的成员 on / addListener, once, prependListener, prependOnceListener, off / removeListener, removeAllListeners, emit, emitSticky, eventNames, listenerCount, listeners, getMaxListeners, setMaxListeners, getTimer). 监听器成员的语义同 Rhino 的 EventEmitter (3-Tally Sheet Q111 (b)): emit 遍历监听器的快照并返回是否有监听器, once 监听器在调用前移除; emitSticky 的参数立即交给之后用 on / addListener / once 添加的监听器 (once 因此不注册, prepend 形态不用); 每个事件名最多 getMaxListeners() 个监听器 (默认 10, 0 为不限, 超出时抛出 RangeError); 添加与移除时触发 newListener / removeListener; 名称留在 eventNames() 中直到 removeAllListeners; getTimer() 为 null (Rhino 的会话没有定时器). 事件 `select` 为 `{sheet, row, col, values}`, `close` 为 `{reason}`; 没有监听器时查看器的每个事件名最多缓存 32 条, 添加监听器后回放, 脚本 emit 的事件不缓存. update 与 select 解析为会话本身, state 返回 `{sheet, row, col, rows, cols, token}`. `close()` 把查看器留给用户, `close({finish: true})` 结束它, 随后收到 reason 为 `finished` 的 close 事件; 其他 reason 为 `closed`, `replaced`, `timeout`, `overflow` (脚本不取的事件积压) 与 `error` (桥接失败). 查看器打开期间脚本保持运行. 查看器正显示同一线程 (主线程或同一个 Worker, 即同一个宿主客户端) 上一个会话时, 再次 view 就地替换它 (宿主不必在前台, 3-Tally Sheet Q36 (b)), 上一个会话收到 reason 为 `replaced` 的 close 事件, 与新 view 的 resolve 孰先孰后不保证.
- 契约 2 的方法 (3-Tally Sheet P11.2, 需要 3-Tally Sheet 1.1.0, 插件为 1.0.x 时以 UNSUPPORTED reject 并提示升级): 模块的 `fill(template, output, data, options?)` (模板填充, 返回 `{path, format, sheets, sizeBytes, warnings}`) 与 `renderImage(source, output?, options?)` (source 为路径或行数组; 有输出时返回 `{path, format, range, width, height, sizeBytes, warnings}`, 分页时 `{paths, format, pages, warnings}`), Sheet 的 `renderImage(output?, options?)` (画打开的工作簿在内存中的状态), `addChart(spec)` / `updateChart(index, spec)` (返回 `{index, name}`, 序号从 1 开始), `charts()` (返回 ChartInfo 数组), `removeChart(index)`, 以及 Writer 的 `addChart(spec)` (先发出缓存的行, 图表的范围能看到它们). 不给输出的 renderImage 返回运行时的冻结图片句柄 `{id, __autojs6ImageHandle, channels, width, height}` (单页 png, 宿主 RuntimeXlsxBridge 经 NodeBridgeProtocol.registerImage 登记, 与 images / camera 返回的句柄相同; 3-Tally Sheet D355), 用 `images.recycle` 回收或留到执行结束; 句柄数达到上限时为 LIMIT_EXCEEDED. Rhino 返回 ImageWrapper. fill 的数据是最后一个参数时 (不带选项) 其 `onProgress` 作为进度回调取出, 与 Rhino 相同; renderImage 的第 0 个参数是行参数, 行里对象的 `onProgress` 键原样发送. 选项与图表规格由宿主校验, 键见 xlsx.d.ts 的 FillOptions, RenderOptions, ChartSpec; fill 的输出格式取选项 `format` (xlsx, xlsm, xls 或 ods), 其次取输出路径的扩展名, 再次取模板的格式 (3-Tally Sheet Q224 (b), 需要含该项的宿主 6.8.1). ods 路径可用于 createWriter 以外的方法 (Format 含 `'ods'`).
- 批次 5 的选项 (3-Tally Sheet Q30 (b) / Q31 (c) / Q35 (a)): 门面把选项原样交给宿主, 由宿主校验. merge 的 `outputPassword` (字符串加密工作簿输出, `null` 或 `''` 输出不加密, 不写时沿用第一个带密码的输入的密码; csv / tsv 输出带非空值为 INVALID_ARGUMENT), split 的 `header` (false 时第 1 行按数据行拆分), view 的 `selectable` 可为布尔或 `'row'` / `'cell'` / `'none'`. `outputPassword: undefined` 与不写相同 (JSON 不带 undefined).
- 错误: 调用结果的失败为 XlsxError (`code`, `message` 不可枚举, toString 为 `XlsxError [CODE]: message`), 请求本身被拒时宿主错误码 `ERR_AUTOJS6_XLSX_<code>` 去掉前缀后作为 code. 宿主的 reject 值带有 Rhino XlsxError 的详情时门面照样设置: `cause`, `sheet`, `ref` (已知时), 以及转图片超出单张图片上限的 LIMIT_EXCEEDED 所带的 `maxScale` (能放下的最大 scale, 0.25 都放不下时没有; 3-Tally Sheet Q228 (a), 需要含该项的宿主 6.8.1, 较早的开发版本不带这些字段). 轮询失败时等待中的调用以该错误 reject, 打开的查看器以 `reason` `error` 结束, 已有的对象失效 (SESSION_CLOSED), 下一次调用打开新客户端; Worker 退出关闭它打开的客户端.

回归: `node --test tools/nodejs/api/test-xlsx.js tools/nodejs/api/test-worker-xlsx.js` (宿主仓库在旁边或 `AUTOJS6_HOST_ROOT` 指向它时, 另与宿主的方法表与能力表比对).

## 五. 文件访问与工作区传输

`fs`, `fs/promises` 与 `node:sqlite` 直接使用 Node 原生实现. 普通文件访问的权限边界由 Android 的应用 UID, SELinux, 存储授权和动态链接器决定; 插件不再叠加路径沙盒或敏感目录拒绝表. `/proc`, `/sys`, `/dev` 和其他目录一样, 能否访问以 Android 实际结果为准.

- 绝对路径, 相对路径, 父目录, 符号链接以及原生 fd 操作遵循 Node 26 语义. 进入执行时进行真实 chdir, `process.cwd` / `process.chdir` 返回或改变实际工作目录.
- 异步文件操作由 libuv 线程池执行; stream, watch, glob, Dir/FileHandle/Stats/Dirent 保持原生对象和选项. 错误保留 `ENOENT`, `EACCES`, `ERR_INVALID_ARG_VALUE` 等 Node/Android 代码.
- SQLite ATTACH, VACUUM INTO 和目录 PRAGMA 使用 SQLite 原生行为, 不设置运行时 authorizer 路径规则. `enableLoadExtension` 与 `allowExtension` 仍遵循 Node 的 API 配置.
- Node 文件操作使用插件 UID; MediaInfo, 图片, 录音, 媒体播放等宿主桥使用宿主 UID. 一方有权限的路径不保证另一方可访问, `filesystemRoots` 等项目字段是兼容元数据, 不授予 Android 权限.
- 读写共享存储 (如 `/sdcard`) 要在系统设置里给 Node.js Runtime 授权: Android 11 起是 "所有文件访问权限", 更早是 "存储". 未授权时 Android 报 EACCES 或 EPERM (Android 11 起在共享存储根目录新建文件是 EPERM), 错误原样抛出. `files` 模块内的拒绝 (包括返回 false 的方法) 向 stderr 写一行, 宿主看到 stderr 或未捕获错误里共享存储的这两种错误后提示一次并可跳转到设置页 (每次执行最多一次, Q228 (b)). 脚本自己 catch 且不打印的 `fs` 错误不提示.
- 宿主私有项目通过工作区归档或 module-source provider 交付. 归档条目, 描述符, 字节数, tombstone 与输出提交校验属于跨进程传输契约, 不定义普通 `fs` 的访问范围. 输出归档当前不传递符号链接; npm 项目需要回传 bin 入口时使用 `bin-links=false` 或 `--no-bin-links`.
- 大正文桥接使用 PFD: 宿主大响应可通过响应体描述符交付, 支持对应协议的宿主接收超过内联阈值的 fetch/WebSocket 上传描述符. 请求上限由实际宿主 provider 决定, 运行时不把这些桥协议上限套到 Node 原生网络或文件 API.

退役路径策略码见 [错误目录](nodejs/ERROR_CATALOG.md). 旧实现的演进记录保存在 [历史说明](nodejs/history/FILESYSTEM_M20_NOTES.md).

## 六. TypeScript 编译要求

插件运行时负责**执行 JavaScript 编译产物**, 不内置 `tsc`、SWC 或其他完整 TypeScript 编译器:

- raw `.ts` / `.mts` / `.cts` **直接派给本插件**仍会 fail-closed, 返回 `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`。当前 AutoJs6 宿主源码已接通独立 TypeScript Compiler 0.6.0+ 的完整 `Program` 编译链: 宿主先编译项目快照, 再把 JavaScript 产物派给本插件; 用户从宿主启动 `.ts` 项目时无需自行生成中间文件。
- 运行时不再提供正则剥离回退或兼容请求开关。raw `.ts` / `.mts` / `.cts` 无论语法是否可擦除都返回同一个 compiler-required 错误; 只有宿主编译器产出的 JavaScript 快照进入执行链。
- 已编译项目快照可通过 `typeScriptPrecompiledSnapshot` 与 `typeScriptPrecompiledSourceNames` 标记; 运行时先把 `.ts`/`.mts`/`.cts` 静态或动态说明符映射到请求中已存在的 JavaScript 模块。若 compiler-backed Node 项目在运行期间新建精确普通文件, module-source provider v3 可使用 `compile_missing_typescript` 把 no-follow 读取的源码以 PFD + byte count + SHA-256 交回宿主编译, 成功状态为 `compiled_typescript`。v1/v2 provider 仍保持 snapshot not-found。
- v3 只接受项目私有 workspace 内非声明形式的 lowercase `.ts/.mts/.cts`; 路径逃逸、符号链接、identity 变化、大小写/extensionless 歧义、Host 项目或生成目标碰撞都会 fail closed。单个 Host 编译输入最终受 8 MiB 上限约束; ordinary provider 操作仍最多 5 s, v3 compile transport 独立最多 30 s。
- 编译器 source map 与宿主控制台中的 `.ts` 原始栈回映由宿主编译链负责。当前链路已覆盖入口、导入模块、dynamic import 与 v3 运行时源码; 插件负责归一化生成代码和导入 CommonJS 的栈位置, 但不会凭空生成 source map。动态类型错误使用 `ERR_AUTOJS6_TYPESCRIPT_COMPILATION_FAILED`, 并保留文件名与 TypeScript diagnostic。

- 能力目录 (catalog 1.5.5 起) 把 `typescript` 标为 **stable**: 宿主编译路由 (预编译快照 + module-source provider v3 的 `compile_missing_typescript` 按需编译) 是正式能力, raw TypeScript 直派 fail-closed 属于设计而非未完成项; 目录中已退役的 `legacyStrippingRequestKey` / `typeScriptLegacyStrippingRequestKey` 字段一并删除, 运行时没有对应的请求键。

普通 `.js` / `.cjs` / `.mjs` 与 npm 纯 JavaScript 包不受此限制。

## 七. 执行总预算与取消

`runScript` / `startScript` 请求中的 `timeoutMs` 采用**等待 + 执行的 wall-clock 总预算**:

- 正数预算从插件 Binder 入口开始计时, 包含契约检查、串行队列等待、工作区/模块准备和原生 Node 执行。队列阶段耗尽同样返回脚本超时, 不再伪装成 `BUSY`。
- 超时结果固定为 `timedOut=true`、`errorCode=ERR_AUTOJS6_SCRIPT_TIMEOUT`, 并回显 `timeoutMs`。诊断 payload 记录超时发生在 `queue_wait`、`pre_*` 或 `execution` 阶段。
- 执行阶段超时复用协作取消链: watchdog 先请求 `node::Stop`; 若 3 秒内仍未释放目标工作槽, 则只重启该工作进程。另一个工作槽及全局等待队列保持可用; 能协作停止时下一脚本可复用同一 PID。
- 请求缺少 `timeoutMs` 或传 `<=0` 时, **脚本执行本身不设时限**, 保持长驻服务语义; 无显式预算的队列等待仍有插件内部 10 分钟安全上限。宿主或项目配置若主动填入正数, 该值就是总预算; 有意长驻的调用应传 `0`。
- AutoJs6 宿主 (api-coverage Q126 起) 只在项目配置 `node.timeoutMs` 为正数或启动参数显式覆盖时填入正数预算; 未设置 (或设为 `0`) 的项目、单文件脚本、npm script 与 bin 都传 `0`, 与 Rhino 脚本一样不限时 (此前项目默认 5000 ms, 扣除排队与工作区准备后脚本约 4.8 s 即超时; 单文件默认 300 s)。TypeScript 项目的正数预算至少 30 秒。
- 执行期间 stdout/stderr (含 console.log) 经执行回调逐段推送到宿主控制台, 不等脚本结束; 结束结果中的整段输出只在未推送过任何片段时由宿主补打印 (api-coverage Q119 在 x86_64 模拟器上核实: 定时器与同步忙循环每 500 ms 一行的输出均按时到达)。
- AutoJs6 宿主另保留 `timeoutMs + 5s` 的 Binder 响应兜底; 插件异常未返回时, 宿主会先发 `cancelScript` 再向调用方返回同一规范化超时码。

M8.1 设备证据覆盖 API 28/36/37 模拟器与 3 台真机: `while(true)` 在 3 秒预算后均得到规范化超时, 且后继脚本 6/6 复用同一 PID; 队列预算、无 timeout 长驻与人工取消也均通过。

`runScript` / `startScript` / `prewarmRuntime` 可以携带 `idleExitMs` (Long)。缺失或非正数为 0, 保持常驻; 正数表示最后一个执行完成且队列为空后, 空闲这么多毫秒便退出专用运行时进程。只有实际获准执行的请求会更新策略, 后续未带此字段的请求会恢复默认常驻; 队列等待、执行与预热期间不计为空闲。`getRuntimeInfo` 返回当前 `idleExitMs` 和 `idleForMs` (忙碌时为 0), 查询本身不重置计时。AutoJs6 的 `NodePluginScriptRequest.idleExitMs` 会透传正数, 旧宿主无需变更。

例如 `idleExitMs=3000` 会在目标工作槽执行完成后空闲约 3 秒时退出。退出前在同一准入锁内再次确认无执行并关闭准入, 防止定时器误杀新任务。Android 在客户端仍绑定时不会仅因 `stopSelf()` 就销毁服务, 因此这里先停止服务再退出工作 PID; 调度器负责重连, 宿主继续使用原公开 Binder。该策略不限制长驻脚本的执行时长, Android 调度或设备休眠也可能使实际退出晚于设定时间。参见 [Android 服务生命周期](https://developer.android.com/develop/background-work/services)。

`executionMode` 是 lifecycle config 的请求级权威来源。缺失时仅为兼容旧 contract-v2 调用方而回退宿主 `engine-info`, 两处都缺失则为 `one_shot`; 不带 `engine-info` 的显式 `interactive_long_running` 请求按 `interactive_session` 生成配置并开启 checkpoint 门。checkpoint 只用于脚本主动保存/读取 JSON 进度, `automaticRestart=false` 与 `restartPolicy=never` 不变; 真正的宿主 lifecycle bridge 仍会独立校验 execution mode 与 launch surface。能力目录 1.5.5 起只列出可运行的执行模式: `one_shot` (script)、`interactive_long_running` (interactive_session, available) 与 `scheduled` (scheduled_runner, 2026-09-17 起 available: 宿主 WorkManager 定时运行器经真实 Binder 拉起插件的实跑通过); `packaged_long_running` 启动面与 `node_sandboxed` / `worker_computation` 保留名已移除, 插件不再把 `packaged_long_running` 视为开启 checkpoint 的启动面 (导出 APK 无法打包本运行时, 宿主也从未发送该启动面)。目录的 `lifecycle.admission` / `cancellation` / `transport.output` 现与 `getRuntimeInfo` 一致: 每进程单活 + 可配置 1-8 槽 (默认 2) + 默认不限的全局 FIFO、协作取消 + 进程重启兜底、流式输出。

`runtimeAdapter` 是保留字面值的 deprecated no-op 键: 运行时槽位由已绑定插件服务的 runtime info 决定, 单次请求不能覆盖。当前 AutoJs6 宿主不再建模或发送该键; 旧调用方继续发送时会被宽容忽略。native payload 中的 `embedded_script.runtime_adapter.*` 是插件内部 C++ adapter 诊断, 与这个废弃请求键无关。

公开 RUNTIME 服务在 `:nodejs_runtime` 中调度。M23.7 起, 从 AutoJs6 插件中心 > 此插件 > 设置 > 跳转到启动页进入运行设置, 可选择 **并行执行槽数 1-8 (默认 2)** 与 **排队上限 (默认不限)**。上限留空表示不限, 输入 0 则不接受等待任务, 正整数表示最多等待任务数; 只有显式上限已满或 executionId 重复才返回 BUSY。槽全忙时新任务进入全局 FIFO, 等待任务不占执行线程, 队列深处仍可立即取消或按请求的 timeoutMs 超时; 未指定 timeoutMs 时也没有隐含的 10 分钟排队期限。

设置保存在插件私有空间, 由调度进程统一读写, 保存后立即影响后续调度。扩容会调度已有队列; 缩容不停止运行中的脚本, 等活跃任务数降到新容量以下后再派发; 降低排队上限不丢弃已接受的任务。最多八个不导出的工作服务运行于 `:nodejs_runtime0` 至 `:nodejs_runtime7`, 只有分配任务或显式 prewarmRuntime 才绑定启动。每进程仍保持一个 Node Environment; 脚本内 worker_threads 不占进程槽, 数量与资源由 Node / Android 管理。prewarmRuntime 预热配置范围内的空闲槽, 不打断脚本。idleExitMs 继续按各槽最近的执行请求回收空闲进程; 调度器解除已退出空闲槽的绑定, 后续工作按需重连。内存压力由 Android lmkd 处理, 不新增内存门禁。

getRuntimeInfo 回报 processModel=process_pool、实际配置的 processPoolMaxConcurrentExecutions、dispatcherPid 与 slots 数组。queueUnlimited=true 表示不限, 此时 queueCapacity=2147483647, 保持旧宿主要求非负整数的校验兼容; 有限队列的 queueUnlimited=false, queueCapacity 为设置值。每槽含 slotId/pid/active (executionId 或空串)/queued/rss (bytes)/ready/enabled。未启动或已回收的槽 pid=-1、rss=0; 查询状态本身不启动槽。缩容期间仍在运行的额外槽保留在数组中, enabled=false, 完成后移除。等待任务属于全局队列, 因此每槽 queued 为 0, 总数位于 queuedExecutions。顶层 pid/processName 兼容表示第 0 槽, activeExecutionId 表示当前第一个活跃槽; 精确状态使用 slots。maxConcurrentExecutions 保持 1, 表示每进程的单活容量; 池总容量使用 processPoolMaxConcurrentExecutions。结果和回调包含 slotId (尚未分配时为 -1), 输出回调经调度器转发, 工作区和宿主 broker Binder 继续直接在执行进程调用。AIDL 事务号、v2 握手及 v3 异步启动协议不变。

M23.8 起, `prewarmRuntime` 的可选 `prewarmSlots` 限定只预热前 N 个配置槽 (最小 1, 最大当前池容量; 缺失仍检查整个池). 宿主启动预热和用户启动准备请求使用 1, 与 TypeScript 编译, 宿主引擎初始化和工作区归档并行. 执行请求可接手正在预热的同一个槽, 不为这次执行再启动一个备用进程; 预热失败仍由实际执行按原有路径报告. 默认 idleExitMs=0 保持常驻, 用户显式设置空闲回收仍有效.

启动诊断继续放在结果的 `nativeValues` 中, 不改变 AIDL 事务号. 插件侧 `timing.pool_queue.ms` / `timing.pool_connect.ms` 分别记录排队与工作服务连接; runtimeInfo 的预热 payload 中 `timing.dlopen_cpp.ms` / `timing.dlopen_node.ms` / `timing.dlopen_bridge.ms` 记录库加载, `timing.process_runtime_initialize.ms` 包含 Node/V8 平台初始化. 每次新 isolate 的 `timing.isolate_create.ms` / `timing.environment_create.ms` / `timing.node_bootstrap.ms` / `timing.bootstrap.ms` 分别记录 isolate, 环境及 Node 基础初始化, LoadEnvironment 到 embedder preload 回调, 内嵌运行时 JS 初始化. `timing.load_environment.ms` 是包含后几段的总阶段, 不可与子阶段相加. `embedded_script.execution_source.bytes` / `.lines` 记录生成脚本体积.

宿主结果增加 `timing.host.typescript_prepare.ms`, `engine_prepare.ms`, `request_prepare.ms`, `workspace_archive.ms`, `bridge_prepare.ms`, `session_and_dispatch.ms`, `launch_to_dispatch.ms`, `dispatch_to_first_stdout.ms`, `launch_to_first_stdout.ms` (后续键共用 `timing.host.` 前缀). 起点为编辑器/文件运行入口或定时 Intent 处理, WorkManager 为 worker 开始准备执行; 不包含操作系统决定何时调度任务的等待. 无 stdout 时对应值为 -1. 编译器冷启动计入 TypeScript 准备; WorkManager 的 `lastRun.nativeValues` 保留这些耗时. 预热与准备可重叠, 总耗时以首输出时间为准.

Node 原生 `module.enableCompileCache` 默认在加载工作区模块前启用, Worker 继承. 缓存位于插件私有 cache 目录, 通过工作区外的临时别名与 Node 的 portable 模式跨执行副本复用; 别名不会进入回传归档. 源码/Node 版本失效与写入原子性由 Node 处理, 初始化失败不阻止脚本. 可用 `NODE_DISABLE_COMPILE_CACHE=1` 关闭, 或 `NODE_COMPILE_CACHE` 指定 Android 允许访问的目录; `module.enableCompileCache` / `getCompileCacheDir` / `flushCompileCache` 保持 Node API. profile 的 compileCache 报告 enabled / directory / customLoader=false, 不声称 Node 未提供的命中率. 参阅 [Node 26 模块缓存文档](https://nodejs.org/docs/latest-v26.x/api/module.html#module-compile-cache) 与 sample/nodejs/compile-cache.

cancelScript 和 postMessage 按 executionId 路由, 取消排队脚本不会执行其源码。同步原生调用无法响应 node::Stop 时, 3 s 兜底只重启目标槽, 调度器将已请求的取消/超时返回对应终态; 其他进程死亡返回 unavailable, 不重放脚本。槽进程在执行中意外死亡 (非取消兜底) 时, 调度器读取系统为该 pid 保留的 `ApplicationExitInfo` (Android 11+; 最多等待 2 s; 系统从进程死亡通知、zygote 退出状态和 lmkd 三处按任意顺序补齐记录, 先落下的可能是 reason=UNKNOWN、CRASH_NATIVE 但 signal 0 或纯 SIGKILL, 因此记录连续 400 ms 未再变化才采信), 失败结果的错误码仍为 `ERR_AUTOJS6_NODE_PLUGIN_UNAVAILABLE`, 消息改为 `Node runtime slot <槽> (pid <pid>) exited during the execution: <summary>.`, summary 形如 `LOW_MEMORY (killed by the system low-memory killer; rss 2.6 GB)`、`CRASH_NATIVE (SIGABRT; see the logcat tombstone)`、`SIGNALED (SIGKILL)`、`EXIT_SELF (exit code 1)`, 记录未落盘时为 `exit reason not recorded yet`, Android 10 及以下为 `exit reason unavailable below Android 11`; 结果附 `slotExit` Bundle (available / source / pid / slotId / executionId / processName / reason / reasonName / status / signal / nativeCrash / rssBytes / pssBytes / timestamp / description / summary / waitedMs), getRuntimeInfo 附最近一次的 `lastSlotExit`。插件不装信号处理器, tombstone 与退出原因都由系统记录。调度器自身死亡时仍由宿主既有 execution-lost 逻辑处理。M16.2 已验证第二槽 stdin、FIFO/队列满载/取消、超时、空闲重连与强制重启后另一槽持续运行。

### 异步执行

异步执行使用第六个 AIDL 事务 `startScript(request, callback)`。调用前必须同时确认 `maxContractVersion >= 3` 和 capabilities 中的 `asyncScriptExecution`; 早期仅支持 postMessage 的 v3 插件没有该标记。基础握手仍为 contractVersion=2, 前五个事务号与旧 runScript 返回值保持兼容。

- 非空 callback 为必需参数。`accepted=true` 和 executionId 表示已经登记并进入执行或等待队列, 不是执行成功; 返回后可立即取消。拒绝时直接返回 `accepted=false` 的错误结果, 不发送终态回调。
- 接受后 stdout/stderr/stdin_state 按原格式推送, 唯一的 `finished` 事件增加 `result` Bundle, 内容与同步 runScript 的完整结果相同, 并回显 executionId/slotId。该事件在工作进程及调度器关闭工作区 FD、释放执行后发送, 宿主此时才验证并回传输出归档。
- 调度器与工作进程均在普通执行线程等待长驻脚本; Binder 只处理短启动事务和既有事件/取消/输入调用。callback 保持原同步 AIDL, 以保留已发布客户端的回复协议与输出背压, 不改为 oneway。
- 新宿主协商后使用 startScript, 插件或调度器死亡则结束等待并报告响应丢失, 不重放。未广告异步能力的插件继续使用同步 runScript。正数总预算与宿主额外 5 s 响应兜底适用于两种入口。

### 实时桥传输

实时桥默认通过 JNI 直达 Java/Binder 宿主 broker, 响应经 `uv_async_t` 回到 Node 事件循环后交付给原调用的 Promise。JNI 路径不创建请求/响应文件, 也不启动文件轮询线程。JSON 以 UTF-8 字节数组跨 JNI 传输, 支持补充平面字符及 JSON 转义后的 NUL。

`autojs6:bridge-live-config` 的可选 `transport` 字段接受 `"jni"` (默认) 或 `"file"`。宿主可在运行时模块中传入 `{"transport":"file"}` 强制保留原文件协议; 缓存目录由插件生成。JNI 初始化或接收请求前不可用时自动回退文件传输; 已接受的调用发生 broker 错误会直接拒绝 Promise, 避免重新派发产生重复副作用。`embedded_script.bridge_live_transport` 报告实际通道, JNI 模式下 `bridge_live_dispatch_poll_count=0`。

参数文件通道 (2.2.0, 3-Paper PDF 看板 Q320 (c)): 宿主 `getBrokerInfo()` 的 `bridgeArgsUploadJson` (`{version: 1, maxBytes, operations: {"<module>.<method>": {inlineMaxBytes, maxBytes}}}`, 宿主 `NodeCapabilityBrokerPolicy.argsUploadOfferJson`, 目前只有 `pdf.start`) 列出参数可以走文件的操作, 插件服务校验形状后放进 `autojs6:bridge-live-config` 的 `argsUpload` (仅在宿主也公布 `bridgeRequestBinaryTransport=pfd` 时). `__autojs6_call_autojs` 在参数 UTF-8 JSON 超过该操作的 inlineMaxBytes 时把参数写入会话上传目录 (目录 0700, 文件 0600), 请求改为 `args: []`, `argsUpload: true` 与 `upload: {path, byteCount}`, 插件服务按第十四批的方式以只读 ParcelFileDescriptor 交给宿主. 宿主按 maxBytes 读出参数 (严格 UTF-8, 字节数须与描述相符), 还原成内联请求后才做 preflight, 能力声明与许可检查, 所以许可不因通道放宽; 请求 JSON 自称的 `argsUploaded` 无效, 只有宿主读过描述符才算. 参数超过 maxBytes 时运行时不写文件, 以 `ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT` 拒绝并写明上限; 宿主收到超限或未声明操作的上传时分别回 `ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT` / `ERR_AUTOJS6_BRIDGE_INVALID_REQUEST`. 调用结束 (成功, 失败, 超时, 取消, 桥销毁) 时删除文件; 会话目录的 `.owner` 记着属主进程 pid, 进程被杀后留下的会话目录在之后任一运行时进程开始会话时清掉 (`/proc/<pid>/cmdline` 已不是本插件的进程, 或没有 `.owner` 且超过 1 小时). JNI 与文件两条通道相同. 没有公布该键的旧宿主, 以及不认识它的旧插件, 都照旧内联. 回归: `node --test tools/nodejs/api/test-bridge-args-upload.js`, JVM 的 `PluginNodeBridgeArgsUploadTest`.

两条通道共享 `autojs6:bridge-limits.maxPendingBridgeCalls` (默认 32, 硬上限 128) 作为在途调用窗口: 超出窗口的调用在运行时内按先进先出排队等待空位 (超时从发起时计, 排队中同样可超时或取消), 不再以 `ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT` 拒绝; Java 与 JNI 通道保留同一上限作为传输护栏。`autojs6:bridge-limits` 的其余字段 (maxImageHandles / maxShellCommands / maxNetworkRequests / maxWebSocketConnections / accessibilityQueriesPerSecond) 由宿主 broker 读取同一模块自行执行, 运行时不再复制这些配额; `autojs.profile.bridgeLimits` 以 `runtimeEnforced` / `hostEnforced` 标出各方执行的字段。JNI 响应队列仅接受当前通道的待处理请求, 重复响应与超时/取消后迟到的响应不再交付。超时会解除原生事件循环引用; 脚本结束时清理 V8 回调、请求队列和 JNI 通道, 下一次执行使用独立通道编号。

### 订阅事件推送

`require("autojs6:events")` 提供 Android 观察者, `require("events")` / `require("node:events")` 继续返回原生 Node EventEmitter。声明 `events` 后, `on/once("screen_on" | "screen_off" | "battery_changed", listener)` 自动启动系统广播订阅, 也可显式 `await observeBroadcasts()`。初始电池状态与后续变化采用同一事件结构。

`await observeNotification()` 另需 `events.notification` 和 [Android NotificationListenerService 通知读取授权](https://developer.android.com/reference/android/service/notification/NotificationListenerService), 回调包含系统通知 id/key/packageName/title/text/postTime; 不通过自行调用脚本监听器模拟通知。`observeToast()` 另需 `events.toast` 与无障碍, 沿用宿主对外部应用 Toast 的观察范围。`observeKey()` 另需 `events.key` 与无障碍, 复用 input_observer 的真实按键来源, 事件只观察、不消费。三个子能力均须显式声明, 不由 events 根能力隐含授予; 缺少 Android 授权返回 permission-denied, 已授权但系统服务未连接返回 unavailable。

每种来源每个脚本保留一个订阅, 重复 observe 返回相同订阅; close 后可重新订阅。返回对象和模块支持 on/once/off, 返回对象可 close/drainEvents。JNI 使用 M12 的现有推送通道, file 兼容模式以 drainEvents 工作。脚本结束释放监听器和广播接收器, 通知/无障碍服务断开会关闭对应订阅。`await events.close()` 关闭全部来源并清除模块监听器。真机物理按键仍按 Roadmap 的人工验收要求记录。

`host-events` 人工样例等待 45 秒, 项目配置 `node.timeoutMs: 65000`。宿主提交 `36d1e8c52` 修正项目启动忽略该字段的问题, 超时优先级为启动参数显式覆盖值、项目的正数配置, 两者都没有时不限时 (宿主 api-coverage Q126 起, 此前为 5000 ms 默认值); 原有 Node 1.3.0 可使用此修复。测试音量加键前须暂时关闭宿主 "使用音量加键控制脚本运行", 否则全局停止快捷键会取消脚本。测试后恢复设置; 通知读取授权与 Toast 无障碍权限分别检查。完整步骤见 [人工验收指南](nodejs/MANUAL-ACCEPTANCE.md)。

```javascript
const events = require("autojs6:events");
try {
  const battery = await new Promise(resolve => events.once("battery_changed", resolve));
  console.log(battery.percent, battery.isCharging);
} finally {
  await events.close();
}
```

`sensors.subscribe`, `websocket.connect`, `ui.showLayout`, `ui.overlay.show` 与 `input_observer.observeKeys` 在 JNI 通道上协商事件推送。建立订阅的请求带可选 `events=true`; 支持推送的宿主在原成功结果中增加 `subscriptionId`。此后同一个 `INodeJsHostCapabilityCallback.onResponse` 可多次收到 `event=true` 的 Bundle, `KEY_BRIDGE_RESPONSE_JSON` 对应如下信封:

```json
{"id":"原订阅请求 ID","ok":true,"event":true,"subscriptionId":"订阅 ID","result":{"type":"event","event":{"type":"accelerometer","values":[0,0,9.8]}}}
```

宿主先交付订阅确认, 再发送注册期间积累的事件。旧宿主未返回 `subscriptionId`、或显式使用文件通道时, facade 继续采用 `drainEvents`。现有能力声明与 AIDL 事务不变; 缺省 `events=false` 的旧请求继续使用原协议。

订阅句柄提供 `on/once/off`, 传感器可使用 `sensors.subscribe("accelerometer", undefined, {samplingIntervalMs:20}).on("event", listener)`。传感器最小可请求间隔为 20 ms, 默认仍为 250 ms; Android 将采样间隔视为调度提示, 实际首事件还取决于传感器产生数据的时间 ([SensorManager 文档](https://developer.android.com/reference/android/hardware/SensorManager))。WebSocket 的属性回调与 `addEventListener/removeEventListener` 继续可用。UI 的 `on/once` 保留返回取消函数的约定, `off` 显式移除监听。UI、悬浮窗和输入观察者只在存在监听时保持事件循环存活; 传感器订阅及 WebSocket 在关闭前保持活动。

`drainEvents` 保留原有有界队列。显式同时使用推送和拉取时可在两处读到同一事件, facade 不会再自动重复拉取已经协商推送的订阅。关闭句柄或脚本结束会撤销事件回调和原生循环引用; 宿主资源继续由既有资源注册表清理。

原生等待交付的事件队列最多 128 条、4 MiB, 超限丢弃最旧事件; 普通 RPC 响应保留各自的待处理上限并不被事件流挤出。`embedded_script.bridge_live_event_count` 统计已接收推送, `embedded_script.bridge_live_event_dropped_count` 报告原生队列丢弃数。宿主在订阅确认前也只保留最近 128 条事件。

### 长驻桥会话诊断

`embedded_script.bridge_live_responses_json` 是最近 32 条响应的诊断摘要, 不再保存整段会话的所有响应。每条诊断最多 1536 UTF-8 字节; 大响应的诊断副本替换为带 `diagnosticTruncated=true` 与 `responseCharacters` 的记录, 实际交付给脚本的响应保持完整。响应数组最多 49185 字节, 调用总计数与失败计数继续累计。

请求文件完成删除后立即释放内存中的去重记录。`embedded_script.bridge_live_retained_request_count` 与 `embedded_script.bridge_live_retained_response_count` 报告当前保留数量, 用于区分仍待处理的请求和有界的历史响应。

### 本地 Inspector (Debug / Release)

M23.5 起, `inspectorEnabled` 是默认 false 的请求级开关, Debug 与签名 Release 宿主/插件均支持. 插件 Java 层和 C++ 不再复核构建类型. 宿主在 "关于应用与开发者" 页面长按应用图标进入开发者选项, 开启 "允许 Node.js 脚本使用 Inspector" 后, 普通脚本、项目及后台执行都会在派发时读取该设置; 默认关闭, 修改影响后续执行. 宿主内部调用方可显式传 true/false 覆盖设置, 直接 Binder 请求缺少字段时仍为 false. 开关只允许使用调试能力, 不自动开启监听.

`inspector` 与 `inspector/promises` 返回 Node 自身模块, CJS/ESM、`process.getBuiltinModule` 以及 Worker 使用同一套入口规则. 未开启时 `inspector.url()` 返回 undefined, `open` 和 Session 构造报 `ERR_AUTOJS6_BUILTIN_DISABLED`; 环境不创建 Inspector agent. 显式启用后可以使用原生 Callback/Promise Session、CPU Profiler 和 HeapProfiler. `open` 强制绑定 `127.0.0.1`, 接受 localhost 别名, 拒绝其他地址与 `wait=true`; `waitForDebugger` 的阻塞等待也不可用. `NODE_OPTIONS=--inspect*` 继续遵循既有启动环境处理.

2.2.0 起旧式内部绑定 `process.binding("inspector")` 遵守同一规则 (3-Probe Q51): 引导时插件先取走 Node 的原语, 再把绑定上的 `open` / `waitForDebugger` / `callAndPauseOnStart` 换成限制版. `open` 只监听 127.0.0.1 (其他地址报 `ERR_INVALID_ARG_VALUE`), `waitForDebugger` 直接报 `ERR_INVALID_ARG_VALUE` 而不阻塞, `callAndPauseOnStart` 第一个参数不是函数时报 `ERR_INVALID_ARG_VALUE` (Node 原语对此会 abort 整个槽进程), 是函数时照常调用; 未开启时 `open` 与 `callAndPauseOnStart` 报 `ERR_AUTOJS6_BUILTIN_DISABLED`. 此前脚本可以经该绑定监听 `0.0.0.0` (XQ-AT72 上修复前的 2.2.0 构建实测得到 `ws://0.0.0.0:<端口>`). Worker 的预载同样替换.

桌面联调: 脚本执行 `inspector.open(0, "127.0.0.1", false)` 并打印 `inspector.url()`, 取得设备端口后执行 `adb -s <serial> forward tcp:9229 tcp:<device-port>`, 在 `chrome://inspect` 配置 localhost:9229 后连接. 调试完成关闭连接、调用 `inspector.close()`, 并移除该转发. 开关关闭后新的执行不接受 Inspector 激活.

CDP 按 Node 原生协议提供源码路径、运行时值、CPU profile 与 heap 数据. 导出和清理分析文件由脚本负责; 项目元数据不能替代宿主设置, 打包 APK 支持仍属 M24. 可运行示例: `inspector-debug`、`cpu-profile`、`heap-snapshot`.

### 调试启动: 等待调试前端 (2.2.0, 3-Probe P6.2)

能力 `inspectorDebugLaunch` 表示插件接受下列请求键 (契约 nodejs-api 1.10.0; AutoJs6 6.8.1 起由 3-Probe Debugger 的调试启动发送). 请求带 `inspectorPort` 即为调试启动; 宿主发送前先确认 capabilities 含该能力, 不认识这些键的旧插件会忽略它们, 按普通执行运行. 调试启动由宿主的调试入口决定是否允许, 插件对这次执行强制开启 Inspector, 不再看 `inspectorEnabled`. 不带 `inspectorPort` 的普通执行完全不变 (不打开端口, 不发事件, 结果里没有下文的诊断键).

| 键 | 类型 | 说明 |
|---|---|---|
| `inspectorPort` | Int | 0-65535; 0 = 由系统分配空闲端口. 只监听 127.0.0.1. |
| `inspectorWaitForFrontendTimeoutMs` | Long (也接受 Int) | 等待前端的最长时间, 截到 0-600000; 缺失或 0 = 不等待 (仍发事件, 入口立即运行). AutoJs6 宿主默认 30000. |
| `inspectorWaitTimeoutAction` | String | `fail` (默认): 到点结束执行, 错误码 `ERR_AUTOJS6_NODE_INSPECTOR_WAIT_TIMEOUT`, `timedOut=false`, 入口不运行, 槽进程复用; `continue`: 到点照常运行入口. |
| `inspectorBreakOnStart` | Boolean | true 时前端放行后停在第一行用户代码 (与 Node `--inspect-brk` 相同, 见下); 默认 false. |

键类型或取值不对 (例如端口传 String, 动作不是 `fail` / `continue`) 时请求在派发前被拒绝, 错误码 `ERR_AUTOJS6_NODE_PLUGIN_INVALID_REQUEST`, 消息点名该键.

流程: 引导完成后, 入口脚本运行前, 运行时在 `127.0.0.1:<端口>` 打开 Inspector, 经执行回调 `onEvent` 同步发出 `inspector_waiting` 事件, 然后阻塞等待前端发送 `Runtime.runIfWaitingForDebugger`. 事件字段:

| 字段 | 说明 |
|---|---|
| `executionId` | 本次执行 |
| `inspectorHost` | 固定 `127.0.0.1` |
| `inspectorPort` | 实际监听端口 (请求 0 时为系统分配的端口) |
| `inspectorEntryUrl` | 入口文件的 URL, 与 V8 `Debugger.scriptParsed` 报告的 url 相同, 可直接用于 `Debugger.setBreakpointByUrl` |
| `inspectorRemoteRoot` | 本次执行的沙箱目录, 供前端把设备路径映射回本机工程. 插件每次执行都在自己的沙箱 (`<插件缓存目录>/node-plugin-workspaces/<哈希>/sandbox`) 里运行, 宿主的项目运行经工作区归档把工程放进这里, 所以它是这份副本而不是请求的 `workingDirectory`, 入口与它导入的文件的 url 都在它下面. 取 realpath, 与 Node 报告磁盘上模块的拼法一致 |
| `inspectorWaitForFrontendTimeoutMs` / `inspectorWaitTimeoutAction` | 生效的等待时间 (截取后) 与超时动作 |

前端接法: `adb forward tcp:<本机端口> tcp:<inspectorPort>`, 用 HTTP GET `/json/list` 取 `webSocketDebuggerUrl`, 连接后先 `Debugger.enable` 并设断点, 再发 `Runtime.runIfWaitingForDebugger`; `node inspect 127.0.0.1:<本机端口>` 也可直接连接 (Windows 上的 `node inspect` 会在第一次暂停时报内部错误 `ERR_INVALID_FILE_URL_PATH`: 它把设备报来的 POSIX `file://` 路径转成本机路径时要求盘符, 是 `node inspect` 自身的限制; Windows 上可改用 Chrome DevTools (`chrome://inspect`); Linux 与 WSL 上的 `node inspect` 没有这个问题, 见下文要点). 仓库内的 `tools/nodejs/inspector/external_client_check.py` 按这套接法在设备上做一次完整附加 (CJS 与 ESM 入口各一次). 要点:

- `inspectorBreakOnStart` 只对已执行 `Debugger.enable` 的会话生效 (V8 的 break on start 语义), 暂停原因为 `Break on start`, 暂停点与 Node 自身 `--inspect-brk` 相同: CommonJS 入口停在入口文件第 0 行; ESM 入口 (`.mjs`, `type: module` 或 ESM 语法) 停在第一个被实例化的模块第 0 行, 入口没有静态导入时就是入口本身, 有静态导入时是依赖图里最先实例化的叶子依赖. 经 `require()` 同步加载的 ESM 入口不停 (Node 同样不停). ESM 的布置用到 Node 内部的 `ModuleJob` (经 embedder preload 的内部 require 取得, 只在 Inspector 开启的执行里存在, 用一次即丢, 脚本拿不到); 以后升级 Node 时由 InspectorDebugLaunchTest 的 ESM 用例把关.
- 同时调试两个脚本时请求端口 0, 两个槽各自分到不同端口.
- 计时: 请求若带正数 `timeoutMs`, 总预算仍从派发起算, 包含等待前端与停在断点的时间 (3-Probe Q52); AutoJs6 宿主的调试启动不发送 `timeoutMs`.
- 取消: 等待前端期间 `cancelScript` 约 20 ms 结束, 结果 `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`, 槽进程不重启. 停在断点时主线程处于 V8 的暂停消息循环, 无法响应 `node::Stop`, 取消走 3 s 兜底并重启该槽进程, 结果码相同.
- `fail` 超时由插件 Java 层计时, 到点经协作停止结束等待 (不重启); `continue` 超时由运行时内部的 Worker 会话到点放行. 前端先放行则取消计时.
- 端口打不开 (例如已被占用) 时执行失败, 错误码 `ERR_AUTOJS6_NODE_INSPECTOR_OPEN_FAILED`, 不发 `inspector_waiting`, 入口不运行.
- 调试会话随执行结束: 脚本跑完时若前端仍连着, 运行时先发 `Runtime.executionContextDestroyed`, 再等前端断开 (Node 自身的行为, 与命令行 `node --inspect` 跑完脚本时一致), 之后 Environment 销毁, Inspector 关闭, 端口释放, 执行结果才返回. 前端收到 `Runtime.executionContextDestroyed` 后应关闭 WebSocket; `adb forward` 由前端自行移除.
- 在 WSL 里用 `node inspect` (3-Probe Q71, 2026-11-14 实测): WSL Ubuntu-24.04 (镜像网络模式, 与 Windows 共用回环) 里的 Node 26.13.1 (官方 linux-x64 包) 经 Windows 侧 adb 的 `adb forward` 执行 `node inspect 127.0.0.1:<本机端口>`, 附加 AutoJs6 宿主发起的调试启动 (`target.launch` 引擎 `node`, `stopOnEntry`, 插件 2.2.0, Redmi 22120RN86C / Android 13), 两次都走完: 停在首行 (`Break on start in <入口>:1`, node inspect 的行号从 1 计), `sb(3)` 后 `cont` 停在第 3 行, `exec b` 读到 42, 再 `cont`, 最后 `.exit`, 执行以退出码 0 结束. 远程脚本跑完时 `node inspect` 不显示任何提示 (它不打印 `Runtime.executionContextDestroyed`), 而执行要等前端断开才返回, 所以脚本结束后要输入 `.exit` (或连按两次 Ctrl+C). 官方 Node 26 linux-x64 包依赖 `libatomic.so.1`, 精简的 WSL 镜像要先装 `libatomic1`. 宿主仓库的 `tools/debug/node_debug_launch_check.py --case port --frontend node-inspect --wsl-distro <发行版> --node <node 路径>` 可以复跑这一流程.
- 已知问题: Node 26.13.0 的 Inspector WebSocket 帧解码在一帧被拆成多次 TCP 读取时会越界读, 可能使插件进程崩溃 (上游 nodejs/node 93df195185 已修, 未含于 26.13.0, 随下次 libnode 重建引入). 前端把每帧一次写出并开启 TCP_NODELAY 可降低触发概率; 插件的仪器测试 (InspectorDebugLaunchTest) 即如此发送.

诊断键 (仅调试启动, 位于 `nativeValues` 的 payload): `embedded_script.runtime_plugin.inspector_launch.requested_port` / `port` / `wait_ms` / `timeout_action` / `break_on_start` / `break_on_start_armed` (`cjs`, `esm` 或 `none`) / `released_by` (`frontend`, `timeout` 或 `none`) / `waited_ms`.

## 八. 明确不可用 (denied)

| 项 | 原因 |
|---|---|
| accessibility 的 powerDialog / waitFor / rawNode | 此旧入口仍 blocked; 电源菜单通过 keys.powerDialog, swipe/gesture 见第一节 |
| 硬件标识符 (imei 等) | 隐私 fail-closed |
| RootAutomator / Shizuku 输入通道 | M15.5 决定不新增; gesture/swipe 用无障碍, 设备有 root 时可显式使用 shell.execRoot |
| 请求级门禁关闭的 builtin (`worker_threads` / `child_process` / 原生网络模块), 以及未获许可的 Inspector 激活/Session | `ERR_AUTOJS6_BUILTIN_DISABLED`; 其余 Node 内建模块 (含 `wasi`, M23.2) 全部可用 |

`media_projection` 已接入 Android 授权和前台服务流程, 不属于 denied; 授权条件及当前验收范围见第二节。

2026-09-08 特权输入决策: 保留 `shell.execRoot(command)` 和显式 `shell.root` 声明, 由已有 shell provider 执行用户提供的 input/sendevent 命令并遵循设备 root 授权。当前没有需要另建 RootAutomator 的已复现输入缺口, 因此不增加设备事件节点映射、注入会话或额外取消机制。Shizuku 需要另一套授权与服务依赖, 本阶段不接入, `shell.execShizuku()` 继续拒绝。常规触摸自动化使用已实现的无障碍 gesture/swipe。

`node:wasi` 使用 Node 原生实现, 可在 Android 权限范围内访问资源. WASI 的 preopens 等参数不是 Android 权限替代品; `wasm-basic` 与 `wasm-worker` 提供可运行示例.

## 九. 真机验证矩阵

"已桥接" ≠ "已真机验证"。当前有真机断言证据的:

| 路径 | 用例 | 状态 |
|---|---|---|
| `device.isScreenOn` | 宿主 `pluginRuntimeUsesLiveHostBridgeForDeviceCall` | ✅ M1.1 |
| device 信息 / 亮屏 / 音量 | 宿主 NodeDeviceControlsInstrumentationTest, 三 ABI 各 2/2; 逐项类型、正值/非空、权限拒绝和 5 s 亮屏窗口 | ✅ M15.1 |
| `toast` + `clipboard` + `storage` + `shell.exec` + `app.getAppName` | 宿主 `pluginRuntimeDrivesCommonAutomationApisThroughLiveBridge` | ✅ M3.1 |
| 加密模块 provider (v1) | 宿主 `pluginRuntimeDecryptsEncryptedModuleThroughHostV1Provider` | ✅ M1.3 |
| TypeScript provider (v3) | 宿主 `compilesRuntimeCreatedTypeScriptAndKeepsSnapshotErrorsStable`、`runtimeCreatedTypeScriptTypeErrorsReturnReadableDiagnostics`、`mapsRuntimeCreatedTypeScriptFailureBackToDynamicSource` | ✅ T5-1, API 35 Xiaomi 23046RP50C |
| `accessibility.swipe` 派发链 + `accessibility.gesture` 能力门禁 | 宿主 `pluginRuntimeSwipesThroughAccessibilityGestureCapability` (服务未开时断言可读 capabilityProviderMissing; 未声明能力被插件本地拒绝且零派发) | ✅ M3.2 |
| `accessibility.*` 动作在服务开启下的完成路径 | 无障碍开启依赖手工授权 (小米 adb 不可直写 secure settings), 待手工开启后跑同一用例补证 | ⚠️ 部分验证 |
| `image.toBytes` PNG/RGBA + pngjs | 1080p 实际截图夹具, 三 ABI / JNI 与 file, 像素及 Buffer/FD 生命周期 | ✅ M14.3 |
| `ocr.recognizeText` + `barcode.detect` | 宿主画面 ROADMAP 2026 与二维码; 小米 arm64 与 x86_64, OCR/条码回归各 11/11 | ✅ M14.4 识别链及 2026-09-10 MediaProjection 人工授权链 |
| 其余 bridged 模块 | 无真机断言 | ⚠️ 未验证 |

## 十. 与 Node 原生重叠的能力: 选择指引 (M3.3)

原则: **能用 Node 原生就用 Node 原生**。桥接调用要跨进程 (文件轮询传输, 单次 ~10ms 级), Node 原生在 V8 里直接执行; 且原生 API 与桌面 Node 教程/npm 生态零差异。不为重叠能力重复造桥。

| 需求 | 用这个 (Node 原生) | 不要用 | 备注 |
|---|---|---|---|
| 读写文件 | `fs` / `fs/promises` (Node 原生模块, Android 权限范围) | `files` shim | shim 本身就是 fs 封装, 直接用 fs 少一层; 共享存储授权见第五节 |
| HTTP/HTTPS 客户端 | 全局 `fetch`、`http` / `https`, 或工作区安装的 npm 包 | `autojs6:fetch` / `axios` / `undici` | 全局 fetch 使用 Node 内置 Undici; 显式桥接版走宿主 OkHttp, 代理/证书策略跟随宿主 |
| WebSocket 客户端 | 全局 `WebSocket`, 或工作区安装的 npm 包 | `autojs6:websocket` | 原生 API 遵循 Web 标准事件接口; 桥接 API 提供异步 connect/send/close 与宿主策略 |
| HTTP 服务器 | `http.createServer` | — | 桥接版无服务器能力 |
| Base64 | `Buffer.from(x, "base64")` / `buf.toString("base64")` | `base64` shim | |
| MIME 判型 | npm `mime` 包 (M2.4 已实测) | `mime` shim | 装了 npm 包时它自动优先于 shim |
| 时间/格式化/工具函数 | npm (dayjs/lodash/ms 等, M2.4 已实测) | `formatter`/`converter` shim | |
| 定时任务 (进程内) | `setInterval`/`setTimeout` + 长驻脚本 (M2.5) | — | 跨进程/重启存活的调度才用 `work_manager` 桥 |
| 键值存储 | 小数据: 工作目录 JSON 文件 | — | 需跨脚本/跨工作区共享时用 `storages` 桥 (宿主级存储) |
| DNS | `dns` / `dns/promises` | — | |

仍然只能走桥的: 屏幕/无障碍/toast/剪贴板/传感器/通知/对话框/宿主 shell 等设备能力 (第一节), 以及需要"宿主身份"的场景 (宿主级 storage、WorkManager 调度、宿主网络栈)。

## 十一. 与 M3.2 目标的对照

M3.2 原定 "补齐 toast / app.launch / click / swipe / text 查找 / 剪贴板 / shell" — **已全部达成**:

- toast, app.launch, click, text 查找, 剪贴板, shell 在盘点时即已桥接, M3.1 补了真机证据。
- swipe/gesture (原唯一缺口) 于 M3.2 落地: 宿主 `dispatchGesture` 派发 (swipe 四坐标+时长; gesture 自由路径) + 独立 `accessibility.gesture` 能力 (插件/宿主双侧均要求显式声明) + 插件 JS `accessibility.swipe/gesture` 方法。

### 新能力登记顺序

桥能力采用双侧预检: 插件在脚本进入 Binder 前做快速拒绝, 宿主在真实派发前按自身权限和 provider 状态再次校验。两份预检服务于不同的进程边界, 不应合并为单份实现。

新增或修改能力时按以下顺序登记, 并在提交前运行本插件的手动任务 `verifyNodeHostIntegration` (含 verifyNodeHostCapabilityManifestAlignment 和 verifyNodeHostApiMirror):

1. 插件 `node_bridge_sources.cpp`: 声明脚本侧所需能力并完成本地预检。
2. 插件 `NodeBridgePermissionManifest.java`: 加入插件已知能力清单。
3. 宿主 `NodeBridgePermissionManifest.kt`: 加入宿主能力常量、清单和方法映射。
4. 插件 capability catalog: 在新 catalog 版本的 `bridge.permissionCapabilities` 与相关 `bridge.operations` 中登记。

发布快照 `nodejs-capability-catalog/1.3.0` 保持原有 48 个能力。M14/M15 的本地 catalog 1.4.0 增加图像、device/media、事件观察者和 app 方法, 同步宿主已有的 console / files / files.write / files.delete / pinyin / pinyin4j 能力, 尚未对外发布。M14/M15 时 verifyNodeHostCapabilityManifestAlignment 验证 host=59 / plugin=59 / catalog=59; verifyNodeHostApiMirror 的 10 个公共 API 文件通过。M18.2 第七批 (media.playback / media.library / media.library.mutate) 后插件清单为 62, 宿主 master 于 2026-09-17 合并媒体 provider 后同为 62, 发布快照 `nodejs-capability-catalog/1.5.5` 同步发布 (1.4.0 及更早快照不变), 该任务现验证 host=62 / plugin=62 / catalog=62。契约支持上限同步为 3, 旧同步执行契约仍为 2。

### 普通媒体和图片路径 (v1.4.0 开发版)

`mediainfo.read/get`、`image.readImage/saveImage`、`recorder.start({path})`、`media.play(path)`、`media_store.insert({source})`、`media_store.scanFile(path)` 与 `media_store.exportFile(..., destination)` 接受绝对文件路径, 或以宿主执行工作目录为基准的相对路径。父目录与符号链接由 Android 文件 API 解析; 文件名中的 `..`、冒号和空格保留, 只拒绝空路径和 NUL。访问身份为执行该能力的宿主应用, Android 的权限、应用私有目录和存储访问规则仍然生效。文件 URI / content URI 不是这些方法的输入类型。

此行为需要同时升级插件和包含 Android 文件解析器修复的宿主; v1.3.0 发布包与旧宿主仍有原来的媒体路径限制。工作区归档、模块传输和 MCP files 授权是其他调用接口, 不由这次文件 API 调整改变。

### 媒体播放会话与 MediaStore (M18.2 第七批, 宿主 master 已于 2026-09-17 合并)

`media.play(path, { volume, looping })` 经宿主 `ScriptMusicPlayer` 租约在 `ScriptMusicService` (Media3, 前台媒体通知) 中播放, 返回冻结的会话对象 `{ id, path, looping, volume, status(), pause(), resume(), seekTo(ms), stop() }`; 模块级 `media.pause/resume/stop/seekTo/getPlaybackStatus(options)` 默认作用于当前执行的会话, `options.session` 可传会话对象、状态对象或 id, 过期 id 得到 `active=false` 的快照而不是错误。每次调用都返回 `autojs6-node-media-playback-v1` 快照 `{ id, path, looping, volume, active, playing, ended, durationMs, positionMs }` (未激活时 `durationMs=0`, `positionMs=-1`)。`volume` 为 0..1, 超出范围在插件侧抛 TypeError; 同一应用同一时刻只有一个脚本音乐会话, 新的 play 会替换旧会话; 执行结束时宿主释放租约并撤下通知。Android 前台服务资格 (宿主需在前台或持有可见悬浮窗) 不满足时 play 以 provider 错误结束。

`media_store` 只经 JSON 行交换数据: `capabilities()` 报告 `sdkInt`、`scopedStorage`、集合 (`audio`/`images`/`video`, Android 10+ 另有 `downloads`)、各集合可用列、读权限状态与 `queryPolicy`/`mutatePolicy`; `query(collection, { filter, sort, limit, offset, columns })` 的 filter 是结构化 JSON (标量 eq、null 为 IS NULL、数组为 IN, 运算符 eq/ne/gt/gte/lt/lte/like/contains/startsWith/endsWith/in/isNull, `ownedOnly` 在 Android 10+ 限定本应用创建的记录), 由宿主编译为参数化 selection, 脚本不能提交 SQL; `sort` 接受 `"-dateAdded"` / `"dateAdded desc"` 形式, `limit` 1..1000 (默认 100)。`get` 返回 `autojs6-node-media-store-item-v1` 记录或 `null`; `insert(collection, { displayName, mimeType, source, relativePath })` 把宿主可读文件复制为新记录 (Android 10+ 走 IS_PENDING, 更早版本写公共目录并需 WRITE_EXTERNAL_STORAGE); `update` 只接受 `displayName` 与 `relativePath` (TITLE 等元数据列由 MediaProvider 推导, 桥拒绝而不是假装写入); `delete`、`scanFile(path, { mimeType })` 与 `exportFile(collection, id, destination)` 同样只返回 JSON。游标、Uri、描述符、Context 等原生对象不跨桥 (rawObjectPolicy)。

`autojs6:compat.media` 在 Node 媒体模块之上补充 Rhino 风格别名 `playMusic(path, volume, looping)`、`pauseMusic`、`resumeMusic`、`stopMusic`、`musicSeekTo`、`isMusicPlaying`、`getMusicDuration` (无会话时 0)、`getMusicCurrentPosition` (无会话时 -1) 与 `scanFile` (返回布尔)。这些方法在插件私有工作区副本中运行时, 相对路径按宿主的项目目录解析, 因此样例把 `tone.wav` 作为项目资产随目录一起复制; 宿主侧的隐私披露 `media_library` 面已登记, 插件侧的 `__autojs6_privacy_disclosure_policy_report` 未同步扩展。

## npm registry 与命令行

M23.6 起, `await require("package_manager").install("is-number@7.0.0")` 在当前工作目录运行随包 npm, 安装后可以直接 `require("is-number")`. 字符串、字符串数组或不传参数的 install/update/remove 分别调用 npm install/update/uninstall; update 遵循 package.json 中的版本范围, 改到指定范围可使用 install. 若已加载模块再更新文件, require.cache 仍遵循 Node 行为, 不会自动清空.

```javascript
const pm = require("package_manager");
await pm.install("is-number@7.0.0");
await pm.update("is-number");
const npm = require("npm");
await npm.cli(["ls", "--json"]);
await npm.runScript("build", ["--verbose"]);
```

第二个参数可传 cwd、registry、ignoreScripts、offline、env、npmArgs、signal、timeoutMs. npmArgs 是额外的 npm 参数, 放在命令前; npm.runScript 的第二个参数是脚本参数数组, 选项放在第三个参数. 不传时遵循 npm 默认值和工作区 .npmrc, 包括代理、registry、ignore-scripts 与 bin-links. 选项中的 registry/ignoreScripts/offline 显式覆盖相应 npm 配置. CLI 路径仍遵循 child_process 请求开关, 不需要宿主 package_manager.mutate 权限或 allowMutation 确认字段.

CLI 首次调用时才在插件 filesDir 解压既有 npm/corepack 资产, 按现有资产 lock 的摘要、条目数及字节数校验并原子提交; 槽进程共享该目录. 通过安装目录内的 libnodexe.so (argv0=npm) 启动 npm, PATH 中提供指向该启动器的 node/npm 等命令链接, 供生命周期脚本使用. 普通脚本不承担解压开销. 随包 npm 11.20.0 资产内含 node-gyp 12.4.0 的 JavaScript 脚本, 不额外安装 NDK、Python、git 或编译器; 依赖设备编译工具链的包由 npm/系统给出实际错误.

返回结果含 command/args/cwd、exitCode=0、stdout/stderr 与 npmVersion; 输出同时通过既有执行回调流式回传. 失败的 Promise 保留 npm 输出、exitCode、signal, 并从 npm 错误行提供 E404、ENOTCACHED 等原生 code; 无该错误行时使用退出码或信号. spawn/AbortSignal 错误保持 Node 自身行为, CLI 资产准备失败报告 ERR_AUTOJS6_NPM_CLI_SETUP_FAILED. 不设额外默认超时; 可用 timeoutMs/signal 控制此次子进程.

带 sourceDir/name/version 等字段的对象请求保留旧宿主本地库路径, 继续使用原来的权限、allowMutation 与 expectedIntegrity 契约. list/verify/prune 和本地 plan* 同样属于该路径. planRegistryInstall/planTarballInstall 仅解释传入元数据, 不联网、不修改文件, status 为 metadata_only; 实际解析、缓存、下载和解包全部由 npm 执行.

npm 在执行中创建的 .bin 链接保持原样. 现有工作区归档协议不支持符号链接回传; 需要回写宿主项目且依赖带 bin 入口时, 在 .npmrc 设置 bin-links=false 或显式传 npmArgs: ["--no-bin-links"]. 这不是 npm 调用的默认覆盖. Android 也可能拒绝执行 app data 中的脚本或下载二进制; JS 工具可显式通过 node 读取入口文件. 可运行项目见 sample/nodejs/npm-registry. 真正外网验收单独运行 NpmRegistryDeviceTest 并传 nodeNpmOnline=true; 常规 NpmCliSmokeTest 只访问回环测试 registry.

### 本地 JS 插件与能力状态 (1.6.0)

`pluginSystemProfile` 描述当前本地 JS 插件管理器及生命周期; Android provider 插件, 远程市场, 签名归档分发与更新渠道属于未规划产品方向, 不作为运行时能力字段输出. `packageIntegrityProfile` 描述现有宿主本地存储的校验与恢复流程. `rhino` 安装状态的 shadowing 为 not_installed / installed, child_process 被请求关闭时 stdin 为 denied_with_child_process. 这些标记说明实际行为, 不扩大宿主授权.

样例状态仅使用 stable 与 host_provider_required. 后者说明需要真实宿主 provider 和相应 Android 权限, 不表示样例 API 未完成. 旧 Phase 14/15 声明矩阵保留在类型目录 history 下, 仅供旧代码类型兼容, 不代表当前能力. Node 自身的 ExperimentalWarning 和上游 VM Modules 状态不属于插件的暂定标记.


### 打包应用调用外部 Node 运行时 (1.7.0 开发版, M24)

Node 项目和带有 `"nodejs";` 入口的脚本通过配套宿主与 APK Builder Template 打包. 生成的应用不嵌入 libnode, 设备需要安装 Node.js Runtime 插件. 项目使用 Node 时, 打包界面的 Node.js Runtime 依赖会自动选中且不可取消; 旧 Embedded Node.js 配置继续提示迁移.

独立签名应用声明普通权限 `org.autojs.plugin.nodejs.permission.RUNTIME`, 使用 `org.autojs.plugin.nodejs.PACKAGED_RUNTIME` 服务动作. `PACKAGED_WAKE` 无界面激活入口供用户启动的应用激活尚未运行的插件. 这些入口共享既有运行时进程池, AIDL 事务保持不变. 原 INFO / RUNTIME / WAKE 入口保留原有 `org.autojs.permission.PLUGIN` 契约.

任何声明专用普通权限的应用均可使用新入口. Node 代码以运行时插件的 UID 执行, Android 能力桥在生成应用自己的 UID 下运行, 仍需要该应用的能力声明和 Android 授权. 独立应用按运行时协议版本协商, 不把应用自身的 versionCode 与 AutoJs6 宿主版本号比较. 插件不可用时, 交互式启动会显示下载引导.

需要包含本项实现的宿主和 Runtime Kit, 以及配套 APK Builder Template. 当前公共发行版仍为 1.6.0; 1.7.0, nodejs-api 1.8.0 和相关宿主改动尚未对外发布. TypeScript 仍需 Compiler 产出的 JavaScript, 不在 Node 插件内直接编译.

### 打包应用里的宿主专用模块 (Node 2.2.0 / Bun 0.23.0, 宿主 6.8.1 起, inrt-slim D64 / D65)

gallery, camera, terminal, installer, plugins.tools 与 yolo 只在 AutoJs6 里可用. 宿主 6.8.1 起的打包应用不含它们, 宿主桥对这些模块的每个调用都以带码错误应答, 与设备上是否安装了对应插件无关: gallery 与 camera 为 `ERR_AUTOJS6_GALLERY_PACKAGED_APP_UNAVAILABLE` / `ERR_AUTOJS6_CAMERA_PACKAGED_APP_UNAVAILABLE` (GalleryError / CameraError 的 code 为 `PACKAGED_APP_UNAVAILABLE`), terminal 为 code 是 `PACKAGED_APP_UNAVAILABLE` 的 TerminalError, installer 为同一 code 的 InstallerError, plugins.tools 为 `ERR_AUTOJS6_PLUGIN_TOOLS_PACKAGED_APP_UNAVAILABLE`, yolo.load 为 `PACKAGED_APP_UNAVAILABLE`. message 与 Rhino 占位的文本相同, 例如 "installer.status: only available in AutoJs6, not in packaged applications." (文字随打包应用的语言变化).

状态查询在门面里映射成 Rhino 占位的返回值, 不 reject: gallery, camera, terminal 与 installer 的 isAvailable (含 Async 形态) 为 false, terminal.state 为 "unavailable", installer.status 为 `{ available: false, reason }` (reason 是宿主错误的 message), installer.authorizer.available 与 plugins.tools.list / providers 为 []. 只有上述代码会被映射, 其他失败照常 reject; 其余成员 reject 上述错误. Bun 的 `host.*` 共用同一门面, 行为相同. 回归: `node --test tools/nodejs/api/test-camera.js tools/nodejs/api/test-plugin-family.js tools/nodejs/api/test-system-rhino.js tools/nodejs/api/test-ui-rhino.js`.

### 打包应用里需要插件的部分 (Node 2.2.0 / Bun 0.23.0, 宿主 6.8.1 起, inrt-slim D55 / D65)

video / audio 与 files.batchRename 在打包应用里保留不需要插件的部分, 需要插件的部分只在 AutoJs6 里可用, 与设备上是否安装了对应插件无关:

- video / audio: record 与录制句柄照常由宿主完成. version, tasks, 加工方法 (含 Async) 与 `video.subtitles` 由宿主以 code 为 `PACKAGED_APP_UNAVAILABLE` 的 MediaStudioError 应答 (宿主错误码 `ERR_AUTOJS6_MEDIA_STUDIO_PACKAGED_APP_UNAVAILABLE` 去掉前缀). 门面把 isAvailable 映射为 false, cancelAll 映射为 0, 与 Rhino 相同; 其余成员 reject 该错误.
- files.batchRename: 打包应用做不出方案, 也不会记录批次. 宿主对调用本身, plan, preview, apply, presets 与 importPresets (含 Async) 以 `ERR_AUTOJS6_BATCH_RENAME_PACKAGED_APP_UNAVAILABLE` 应答 (BatchRenameError 的 code 为 `PACKAGED_APP_UNAVAILABLE`); 历史成员按 AutoJs6 中日志为空时的结果应答, 参数检查与 Rhino 相同: history 为 [], deleteHistory 为 false, clearHistory 为 0, undo 以 UNDO_UNAVAILABLE reject. 门面把 isAvailable 映射为 false.

message 与 Rhino 占位的文本相同 (例如 "video.trim: only available in AutoJs6, not in packaged applications.", 文字随打包应用的语言变化). 只有上述代码会被映射, 其他失败 (含 isAvailable / cancelAll 自己的参数检查) 照常 reject. ai.agent 在打包应用里仍交给已安装的 AutoJs6 运行, 不受影响. Bun 的 `host.*` 共用同一门面, 行为相同. 回归: `node --test tools/nodejs/api/test-media-studio.js tools/nodejs/api/test-plugin-family.js`.

### Worker 拼音, 控制台与坐标

Worker 还提供 `pinyin` / `autojs6:pinyin`, `pinyin4j` / `autojs6:pinyin4j`, `screen_metrics` / `autojs6:screen_metrics` 和 `console` / `node:console` / `autojs6:console`, 支持 CJS, ESM 和嵌套 Worker. 拼音常量保持数字值, 可调用入口等价于 convert/of; `await pinyin(...)` 的二维数组保留异步 `compact()` 方法. 文本在进入结构化克隆之前转换, Buffer 和自定义 toString 对象不会被误解释为字节列表或普通对象.

坐标换算每次读取当前屏幕信息, `cX/cY/cXy/cYx` 的重载与主线程一致. 基数属于整个执行, 主线程和所有 Worker 共享同一个状态, 每个轴仍只能设置一次. 原生 Worker stdout/stderr 和自定义 Console 流保持在线程内运行; 窗口控制方法异步作用于父执行的控制台, 全局日志配置方法仍影响宿主全局. Worker 的全局 console 同样提供这些控制方法, 不把普通日志输出转为异步宿主调用. Rhino 的 input/rawInput/build 仍明确报不支持.

## Screen recording in main and Worker threads (2026-10-17)

`require("screen_recorder")` and `autojs6:screen_recorder` export async start(path,
options?), stop(options?), cancel(options?) and getStatus(options?). ESM and nested
Workers use the same provider. Request Android capture consent first through images
or media_projection. screen_capture is required; audio additionally needs media,
media.recording and Android RECORD_AUDIO. The host checks raw bridge calls too.

Options match Bun: even width/height in 2..8192, frameRate 1..120 (30 default),
positive bitRate (8000000 default), audio none/false (default), microphone, playback
or mixed. Audio is AAC-LC 48 kHz mono, target 128 kbit/s; playback/mixed need API 29+.
Playback policy and Android microphone foreground requirements still apply.
Screenshots remain available during recording, including rotation, at capture
dimensions; video output dimensions stay fixed. See screen_recorder.d.ts for all
status/result fields. Stop publishes the MP4 without replacing an existing file;
cancel, projection revocation and execution exit discard partial output.

Main and Workers share one recording. Optional stop/cancel {id} protects against
stale cross-thread cleanup (null/false on mismatch). Worker exit discards recordings
started by it or descendants and not yet explicitly saved. An aborted start waits
for its native result and discards that ID. Worker media_projection handles retain
nextImage/stop methods locally. The existing audio-only recorder is also available
in Workers, with its original max-duration and execution lifetime, independent of
the screen-recorder exit rule. Multiple simultaneous microphone inputs remain
subject to Android/device behavior. Unlisted modules are not claimed as covered.

Manual wrapper regressions: node tools/nodejs/api/test-screen-recording.js and
test-worker-host-modules.js. Physical evidence belongs to the host's
docs/dev/runtime-node-recording-2026-10-17.md.

Capture uses the authorized session orientation. Legacy captureScreen orientation and
requireExistingPermission fields remain accepted, but are not sent to the screenshot
encoder; all captures always require an existing session. Set orientation while requesting
consent. This avoids the previous invalid-option failure for ordinary screenshots too.


## Advanced images (2026-10-17)

image/images and their autojs6: aliases now expose all 81 host-registered image
function names, plus readImage and the portable ObjectFrame constructor. Main,
CJS/ESM/nested Workers use the same adapters. The canonical image.d.ts documents
filters/color conversion, circles/concat, multi-color search/count/mean, similarity,
SIFT/ORB features, Mat handles, URL loading, compression and PNG quantization.
Functions with host work are asynchronous; dimensions, recycle bookkeeping, region
builders and ObjectFrame construction remain local. This is the documented portable
parameter contract, not arbitrary Java Bitmap/Mat/enum interop or every Rhino coercion.

Native channel information survives cvtColor chains. imread yields an opaque BGR Mat;
matToImage creates an independent RGB image. Mat/features/images share execution
ownership and the existing handle limit. Feature regions/scales are restored to
scene coordinates in the returned ObjectFrame, including when reconstructed in a
Worker. Delivered handles survive the creating Worker's exit but never execution
exit. Undeliverable late Worker resources are recycled. Recycle accepts arrays and
multiple handles; local isRecycled bookkeeping does not track other threads/raw calls.

load requires image + network. Other image operations retain image, with screen
capture also needing screen_capture. quantize and PNG compression below quality 100
require the Image Quantization resource-control API; no fallback pretends to quantize.
quantize/compressToBytes retain PFD/Buffer transport, including Worker Buffer copies.
quantizeToFile streams to a temporary descriptor and replaces the target after success.
All quantization metadata stays typed; execution destruction cancels native work.

Run tools/nodejs/api/test-advanced-images.js plus the existing image/Worker/recording
regressions. Device acceptance is recorded in the host's
docs/dev/runtime-image-parity-2026-10-17.md. Unlisted Java object/prototype behavior
and unrelated runtime modules are not claimed as direct parity.

## Portable UI and Compose (2026-10-18)

Node main and CJS/ESM/nested Workers expose `ui` and `compose`, including their
`autojs6:` imports. Both use the `ui` manifest capability. Bun exposes the same
local facades as `host.ui` and `host.compose` through separate, default-off
`ui.layout` and `ui.compose` grants. Compose uses the real enabled and authorized
3-Block Compose renderer, its 54 portable V1/V2 components and catalog validation.

UI has JSON layouts, state/bind, window update/batchUpdate/close and on/once/off.
Compose has component/modifier constructors, state/ref/batch/memo, theme, mount,
dialog, floaty, local node mutations and Promise-based window/command effects.
Mount waits for renderer attachment. Event callbacks receive a scalar data object
on the creating JS thread. Text edits preserve the native edit sequence. Ref values
are accepted-frame references, cleared on removal/close. Worker exit closes owned
windows, including late creation replies; other owners remain usable.

Arbitrary Java View/Context objects/property reflection and native overlay adjustment
chrome remain outside the portable contract. `version()` is asynchronous; `sessions`
is a snapshot. `Image.src` accepts execution-owned image handles or host drawable
names. Overlay options use physical pixels and require Android overlay permission.
Bun retains its request/result/concurrency/call limits; event polling counts as
host calls. See the host report `docs/dev/runtime-ui-compose-2026-10-18.md` for
the executed validation and remaining boundaries.

Sessions also expose `showSnackbar` with one action/dismiss callback. Floating
sessions have asynchronous position, size, focus and touch controls. Rotation
recreates native owners while retaining state, text and callback routing.

## Native View interop and packaged applications (2026-10-18)

Host build 5562, Node 1.8.0 and Bun 0.2.7 add ui.context/inflate/createView/findView/view,
native handle get/set/findView/dispose/on/once/off, AndroidView and compose.attach.
XML strings use the supported layout widgets plus a Compose container. Java objects,
arbitrary Android classes and Rhino E4X syntax are not transported. Context factories
run in JavaScript and return a native token asynchronously, not a Java Context.

View handles belong to the execution; only roots can be disposed. Children are aliases.
Compose borrows Views, rejects duplicate/parented/foreign/disposed handles and cycles,
and releases claims on close. Dispose borrowing sessions before their View roots.
Closing/disposal of a container closes its composition, even before it is displayed.
Rotation retains native identity and reconnects lifecycle owners. A successful attach
replaces the previous composition in that container; close it first to reuse its View.
Worker structuredClone transports the identity; ui.view restores local methods.
Only one thread may drain a View event queue. Worker exit closes its sessions but
delivered View handles remain execution-owned. Undelivered creations are disposed.

XML showLayout owns its inflated root. showLayout(handle) borrows the caller's root.
AndroidView factories cache by component identity; new component objects create new
Views, so use an existing handle or memo for stable identity. Factory context exposes
inflate/createView returning raw tokens, which ui.view may wrap. All effects are Promises.

Packaged apps use installed external runtime/Compose plugins and a matching APK Builder
Runtime Kit. Application versionCode 1 is independent from runtimeVersionCode 5562.
Node declares node.permissions:["ui"]. Bun declares bun.hostCapabilities explicitly,
e.g. ["ui.layout","ui.compose"], in project.json; omitted capabilities are not offered.
AndroidView factories and XML attachments need both Bun grants. Bundle host-client.mjs
with the Bun project and import it relatively. The packaged Bun entry uses a separate
normal-permission service; host-only services retain their signature permission, and
execution/cancellation keys include the calling UID. Runtime scripts remain trusted
code under the plugin UID. No native Bun payload or AIDL transaction changed.

## Common XML widgets and native properties (2026-10-18)

Host 5563 and the Node 1.9.0/Bun 0.2.8 clients add 12 native widgets: HorizontalScrollView,
Space, RelativeLayout, CardView, Spinner, SeekBar, RatingBar, RadioGroup, RadioButton,
ToggleButton, CheckedTextView and NumberPicker. XML aliases include hscroll/relative/card/
spinner/seekbar/ratingbar/radiogroup/radio/toggle/checkedtext/numberpicker; img and linear
also map to the existing renderer. Child width, height, margins and weight are retained.
Relative rules accept layout_ aliases and refer to unique sibling XML IDs.

Native View handles expose 46 typed property accessors. Reads return Promises; assignments
queue in order per local wrapper. Await a read or flush() to observe completion and deferred
errors. A reported error does not poison later writes. Values are copied at assignment.
dispose() drains writes and still attempts cleanup after an assignment failure. Non-JSON
values reject synchronously. set(patch) remains explicitly awaitable. Native validation
rejects unknown/read-only properties and unsupported widget/property combinations.

The six read-only accessors are attached, layoutWidth, layoutHeight, drawableWidth,
drawableHeight and xmlId. id/type/context remain synchronous identity metadata. Dimensions
write dp by default or explicit px; geometry/inset/card reads return pixels. textSize reads
sp. flush() confirms submission, not a completed Android layout/draw. Cross-thread callers
coordinate shared handles and event consumption. Image src accepts execution-owned image
handles (copied pixels), host/framework drawable resources or null, without implicit file/URL
access. Limits and widget-specific fields are documented in runtimeApis and the declarations.

Ace offers the async property signatures and XML tag/attribute completion inside typed
ui.inflate literal strings. This remains a finite native widget/property contract, not
arbitrary Java reflection or complete Rhino XML expression binding.
The host report docs/dev/runtime-xml-views-2026-10-18.md records actual device and packaged
application validation, including the matched 6.8.0+5563 Runtime Kit.

## WebView, Drawer, Toolbar and ViewPager (2026-10-18)

Host 6.8.0+5564 with Node.js Runtime 1.10.0 / Bun Runtime 0.2.9 adds four native
components through ui.inflate/createView and XML aliases webview/drawer/toolbar/viewpager.
The same handle wrappers run in Node main, CJS/ESM/nested Workers and Bun host.ui.
Native assignments and the 12 component commands share one ordered queue per wrapper.
The property surface now has 58 writable names and 11 read-only async accessors.

WebView supports loadUrl/loadHtml, evaluateJavascript (decoded JSON), goBack/goForward,
reload/stopLoading and native page/title/progress/error events. JavaScript and DOM storage
start disabled; set javaScriptEnabled before evaluation. Loading resolves on submission;
observe pageFinished for completion. Android permissions, network security and WebView
policies apply. There is no injected Java interface, implicit web permission grant or SSL
bypass. The next section documents the portable WebView client and file APIs.
Destroying an execution/root releases WebViews, including offscreen ViewPager pages.

Drawer accepts one content child and at most one start/end panel using layout_gravity;
openDrawer/closeDrawer accept side (start/end, default start) and animate (default true).
Toolbar exposes title/subtitle, navigationIcon/navigationContentDescription and a menu
array of unique id/title entries with optional icon, enabled, visible and showAsAction.
Navigation/menu clicks return JSON events. showOverflowMenu/hideOverflowMenu return
Android's boolean result; the Toolbar is not automatically an Activity ActionBar.

ViewPager owns the fixed child page list, exposes currentItem/offscreenPageLimit/pageCount
and setCurrentItem(index,smoothScroll=true). Indexes are checked. Native selection/scroll
events and lookup of offscreen descendants are supported. Managed XML/handle windows
retain Views and WebView DOM across Activity recreation. Shared handles remain owned by
the whole execution after the creating Worker exits; close borrowing sessions/windows
before disposing a root. Arbitrary Java reflection and Rhino expression binding remain
outside this contract. See runtimeApis and host docs/dev/runtime-view-components-2026-10-18.md.

## WebView downloads, file selection and clients (2026-10-18)

Host 6.8.0+5565, Node.js Runtime 1.11.0 and Bun Runtime 0.2.10 add the same
WebView facade in Node main, CJS/ESM/nested Workers and Bun host.ui. This adds
19 WebViewClient callbacks, 20 WebChromeClient callbacks and onDownloadStart.
setWebViewClient(client, options), setWebChromeClient(client, options) and
setDownloadListener(callback) accept null to remove the corresponding handlers.
Handlers receive typed JSON data; their this value is the local NativeViewHandle.
The declarations enumerate the supported callbacks and request/reply shapes.

Navigation, resource interception and key decisions must be synchronous in Android.
Submit navigationRules, resourceRules and blockedKeyCodes before loading a page.
Rules match url/urlPrefix, optionally method and mainFrame, in order; the first
match wins. A resource response supplies MIME/encoding/status/headers and body or
bodyBase64. shouldOverrideUrlLoading, shouldInterceptRequest and shouldOverrideKeyEvent
are notifications of the applied decision, not JavaScript return-value hooks.
consumeConsoleMessages is a native option; onConsoleMessage is also a notification.
The bridge never cancels navigation merely to replay loadUrl from an async callback.

Dialog, file, HTTP-auth, SSL, client-certificate, safe-browsing, permission,
geolocation, visited-history and popup requests support Promise-returning handlers.
Unknown, failed, expired and replaced requests cancel or deny by default. Handler
timeouts default to 15 seconds, or 120 seconds for onShowFileChooser; callbackTimeoutMs
accepts 100..2147483647 from host 5567. SSL proceeds only on an explicit 'proceed' reply. Android camera,
microphone and location permissions are still required for an allowed web request.
onCreateWindow may return a new, empty, execution-owned WebView or null; close its
borrowed window before disposing it. Fullscreen uses a private Activity, can be
disabled with fullscreen:false, and can be closed with exitFullscreen().

Without custom handlers, attached WebViews show native JavaScript dialogs and the
system document picker. chooseFiles({acceptTypes, multiple, initialUri}) returns
Promise<string[] | null>; cancelFileChooser() cancels the current selection.
Only readable content URIs from other providers are accepted. The SDK retains new
persistable read grants until View disposal and preserves pre-existing user grants.
Temporary grants from custom handlers keep their Android-defined lifetime.
Open/multiple selection is available from host 5565; camera/save/directory modes
are added by the next section. Arbitrary filesystem paths are not accepted.

setDownloadListener receives URL, agent, disposition, MIME, length and Android's
suggested filename. download(options) explicitly enqueues an HTTP(S) DownloadManager
job in public Downloads and returns {id,url,fileName}; no listener auto-downloads.
getDownload(id) returns its state or null. readDownload(id,offset=0,length=32768)
returns Uint8Array, up to 32768 bytes per read. cancelDownload removes the job/file.
Jobs survive WebView closure. Packaged projects must retain android.permission.INTERNET
in their Android permissions array for network pages/downloads; runtime-plugin
permissions do not replace the packaged app permission. Cookies are included only with includeCookies:true;
custom headers are optional. blob:/data: transfers are added by the next section.

evaluateJavascript(source,{timeoutMs}) now submits an asynchronous native task;
its result does not hold a Bun RPC open while a person answers a dialog. timeoutMs
defaults to 30000 and accepts 100..120000. Callback handlers can read the View or
open chooseFiles without blocking behind the pending evaluation. Android's JSON
result semantics remain unchanged; webpage Promises are not automatically awaited.
The Node project execution budget is independent: since host api-coverage Q126 a
project without node.timeoutMs has no budget, and an interactive project.json that
sets one (alongside node.permissions:["ui"]) should leave room for these waits.
A WebView evaluation/callback timeout does not extend that project-wide budget.

Window/session closure cancels pending native UI requests. View disposal additionally
releases file grants. Worker exit clears only its own client registrations and tasks;
it cannot erase a newer client installed by another thread. A shared View still has
one event-queue reader, so transfer ownership of event consumption explicitly.
Callbacks returning raw Java objects/Bitmaps/Views, obsolete database/quota hooks and
arbitrary Java WebViewClient subclassing remain outside this portable contract.
Ace exposes typed callback names, event fields and Promise results under default
runtime settings. No JSOX prototype extension is required.

## WebView camera, SAF and page downloads (2026-10-18)

Host 6.8.0+5566, Node 1.12.0 and Bun 0.2.11 extend the same main/Worker WebView
facades. chooseFiles accepts mode open/multiple/directory/save or Android values
0/1/2/3. Save creates a new document with fileName; directory returns one tree URI.
writable defaults to true for directory/save and can be disabled for directory.
initialUri is a provider-dependent location hint. Android's restricted directory
rules remain in force. A page's native folder/save requests depend on its WebView
version; explicit chooseFiles uses SAF independently of the page API version.

captureEnabled prefers a full-size system camera image for image acceptTypes.
Host 5567 adds video/audio capture as described below. The image camera receives an output
content URI for a new temporary JPEG, not a thumbnail request. An app declaring
CAMERA must grant that permission; an undeclared delegated camera intent follows
Android's normal rules. Denial/cancellation returns null. The captured file stays
valid until its selected View and active transfers release it. It is not implicitly
published to the gallery. Only these registered capture URIs are admitted from the
app's private provider. Existing user document grants remain intact.

readDocument(uri,offset=0,length=32768) returns Promise<Uint8Array> for a readable
granted document or retained camera result. Reads return up to the requested count;
continue by the actual count until an empty result. Save/tree choices request the
needed read/write grants, which are reference counted with active transfers.

download now also accepts data:, same-page blob: and readable content: URLs.
HTTP(S) with the default destination continues to use DownloadManager. Other
sources, or destinationUri/directoryUri targets, use native staged transfers.
Blob bytes are pulled from the originating JavaScript-enabled WebView in at most
32 KiB chunks with backpressure and no addJavascriptInterface. data URLs preserve
percent-encoded binary bytes, literal plus signs and base64. Large inline data URLs
still obey the runtime request-size limit; use page blob URLs for large data.

destinationUri must be an empty writable document, normally obtained from save
mode. directoryUri creates a new child with fileName. They are mutually exclusive.
Existing contents are rejected and remain unchanged. cancelDownload removes a
running job and incomplete output; a completed explicitly selected SAF document
is user-owned and preserved. managed:false in the local job state describes this
behavior. Completed default Downloads output is managed and removed on cancellation.
SAF reads after View disposal still require a valid Android grant.

Download IDs are opaque: numeric IDs for DownloadManager, web: UUID strings for
native transfers. Pass the returned ID to getDownload/readDownload/cancelDownload.
Local failed states include error; reason remains numeric. Local/page/SAF timeoutMs
defaults to 120000 and accepts 100..2147483647. A source-page navigation/closure
cancels unfinished blob reads. Completed default downloads survive View disposal.
Local transfers do not resume after process termination; interrupted records are
reported as failed. The Node project execution budget is still independent.

Workers use the same APIs and structured-cloned IDs/bytes. Native transfers do not
depend on the creating JavaScript thread remaining alive, but unfinished blobs
still require their source page. A Worker-owned window closes on Worker exit.
Video/audio capture is described below. Arbitrary filesystem access and exhaustive
cloud-provider compatibility are not implied by these additions. See runtimeApis and the host
report docs/dev/runtime-webview-files-2026-10-18.md for accepted device evidence.

Bun projects can set bun.timeoutMs in project.json (default 60000 ms, clamped to 1..600000 ms). Explicit bun.timeoutMillis execution arguments take precedence. This also applies to packaged applications; a WebView wait or download timeout does not extend the whole execution budget.

## WebView video and audio capture (host 5567)

The paired Node 1.13.0/Bun 0.2.12 declarations extend chooseFiles for main-thread
and Worker callers. With captureEnabled:true, a single image/video/audio MIME
family selects its capture flow. captureKind:'image'|'video'|'audio' can select
one family explicitly for mixed or wildcard acceptTypes. Save/tree modes still
use SAF. Returned URI arrays/null and readDocument/download remain unchanged.

Video uses Android ACTION_VIDEO_CAPTURE with a private output URI. videoQuality
is 0 (low) or 1 (high); durationLimitSeconds (1..2147483) and sizeLimitBytes
(positive safe integer) are camera hints, not a promise that every camera honors
them. If a camera returns a separate readable content URI, its media is copied
into the temporary capture; the external application's original is not deleted.

Audio uses an explicit foreground recorder with Start, Stop, Use and Cancel
controls, and AAC in M4A (audio/mp4, 48 kHz mono). acceptTypes does not select a different audio codec. It does not depend on an installed
RECORD_SOUND intent handler. RECORD_AUDIO must be declared in a packaged project's
Android permissions and granted by the user. The microphone opens only after
Start; leaving the foreground stops recording, while rotation reattaches its UI.
Duration/size limits stop the audio recorder, allowing the user to confirm the
result; container/frame overhead can exceed the requested byte limit slightly.

chooseFiles.timeoutMs is 100..2147483647 ms, default 120000. For HTML file inputs,
WebChromeClientOptions.callbackTimeoutMs controls the chooser callback and default
picker wait; e.timeoutMs carries that value into this.chooseFiles(e). The callback
range now also reaches 2147483647. The overall Node/Bun execution deadline still
applies independently. Nothing records automatically or continues as a hidden
background audio service. Cancellation, navigation, window/Worker shutdown and
View disposal close the capture and release owned temporary files. Confirmed
files remain available while the View or a copying download holds them.


## WebView streaming media (2026-10-18)

Host build 5568 adds `evaluateJavascriptAsync(source, {timeoutMs})`: await a page expression or Promise, returning JSON with page errors propagated. The default is 30000 ms (100..2147483647). Waiting does not occupy the UI command queue or a Bun RPC. Navigation, disposal and Worker exit cancel pending results; timeout cannot abort arbitrary page code. Keep DOM MediaStream/MediaRecorder objects in the page and stop tracks explicitly in finally.

`onPermissionRequest` also accepts `{resources, requestAndroidPermissions:true}` after checking the requesting origin. This explicitly requests missing CAMERA/RECORD_AUDIO through Android. An array still requires existing Android grants. The installed host or packaged app must declare the relevant permissions. Missing callbacks, rejected OS prompts and undeclared permissions deny capture. Pending media authorization is cancelled on navigation, client replacement and View disposal.

Use a secure page (HTTPS or loopback), actual WebView `navigator.mediaDevices.getUserMedia` and `MediaRecorder`. Pause/resume/requestData/stop remain page APIs. Transfer each emitted Blob through existing download/readDownload calls (32768 bytes per read), and concatenate chunks in order for the final recording. Codec availability and timing depend on WebView. This does not add DOM globals to Node or Bun, guarantee background capture, or implement getDisplayMedia. See host docs/dev/runtime-webview-streams-2026-10-18.md for device evidence.

Closing a window that hosted a media-authorized WebView navigates that page to about:blank to release its camera/microphone; the View identity remains reusable after reloading. Worker exit closes only its own windows. Clearing/replacing a Chrome callback alone does not revoke a previously granted page permission.

Chromium audio capture also requires the normal MODIFY_AUDIO_SETTINGS manifest permission. APK Builder 1.2.6 retains it when RECORD_AUDIO is selected; other packagers must declare it explicitly.


## WebView display sharing and background recording (2026-10-18)

Host 5569 supports `enableDisplayCapture({origin,maxWidth,maxHeight,frameRate,timeoutMs})` / `disableDisplayCapture(id?)`: an opt-in same-page getDisplayMedia adapter only when the native method is absent. It uses fresh Android MediaProjection consent and a real canvas MediaStream, with a visible-page user gesture. Screen audio is not supplied. Navigation, window disposal, last track/clone stop and Worker registration cleanup release sharing.

`onPermissionRequest` accepts `backgroundCapture:true` with an explicit origin/resource decision and Android permission request. The foreground service supports microphone capture while the app is hidden. It does not override Chromium camera muting; tested WebViews 111/130 mute hidden getUserMedia camera tracks.

`startBackgroundRecording(options)` / `getBackgroundRecording()` / `stopBackgroundRecording()` / `cancelBackgroundRecording(id?)` provide native Camera2/MediaRecorder H.264/MP4 recording, optionally AAC microphone audio. Start from a visible WebView, then continue in a foreground service. Copy/read the temporary content URI before disposing the View. Notification stop and limits finalize native output; cancellation/closing its window discards unfinished output. Worker cleanup uses recording IDs so it cannot cancel a later replacement. `stopMediaCapture()` cancels active work and navigates to about:blank; save page recorder data before calling it.

Builder 1.2.7 retains foreground camera/microphone dependencies and base FOREGROUND_SERVICE for selected service types. Screen sharing projects explicitly select FOREGROUND_SERVICE_MEDIA_PROJECTION. OS consent and while-in-use rules remain in force. See the host delivery report `docs/dev/runtime-webview-display-2026-10-18.md` for device and packaged evidence.


## Host databases and Worker facades (2026-10-19)

Host 5580, Node Runtime 1.16.0 and Bun Runtime 0.5.0 share the public database/sqlite factory. Bun uses a separate default-off database.control grant; Node main/CJS/ESM/nested Workers use database/sqlite and their autojs6: aliases. Object open options preserve timeoutMs/signal and reject missing names. Typed query parameters preserve NULL/numbers, multirow INSERT reports its actual count, and owner-thread cleanup rolls back unfinished manual transactions. Worker exit and unclaimed cancelled Bun opens release their handles. Host scope/SQL budgets remain separate from native node:sqlite and Bun SQLite. Verification: host docs/dev/bun-database-2026-10-19.md.


## Sensors in Bun and Node Workers (2026-10-19)

Host 5581, Node Runtime 1.17.0 and Bun Runtime 0.6.0 share sensors.getAvailableSensors/once/subscribe and subscription lifecycle. Bun uses the default-off sensors.control grant; Node uses sensors, including autojs6:sensors in CommonJS/ESM/nested Workers. Only actual accelerometer/gyroscope/light hardware is exposed. Sampling intervals are hints. once uses a temporary subscription and counts toward the shared four-subscription limit. Abort, timeout, Worker termination and abandoned registration clean up listeners. Main threads preserve pushed events; Workers and Bun poll bounded queues. Bun retains its 1024-call execution budget, so continuous polling is not an unlimited streaming channel. See host docs/dev/bun-sensors-2026-10-19.md for device and packaged verification.


## Host Shell streams and Shizuku (2026-10-19)

Host 5583, Node Runtime 1.18.0 and Bun Runtime 0.7.0 share shell/shizuku facades in main threads and CJS/ESM/nested Workers. Bun adds independent shell.control/shell.root/shell.shizuku grants. Native streams, line readers, stdin, PTY, explicit Shizuku permission requests and cancellation use execution-owned processes. checkAccess remains a synchronous grant report; getAccess queries Android state. Host paths follow Android permissions. Worker exit, abandoned creation and Bun quota exhaustion release owned shells. Bun retains its bounded transport budget. See host docs/dev/runtime-shell-2026-10-19.md for real-device/package evidence and limitations.


## 应用与 shell 族的 Rhino 对照 (2026-10-29, api-coverage P3.1a)

`app` 改由共享工厂 `__autojs6_create_app` 提供, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同 (此前 Worker 没有 app 模块); `shell` / `shizuku` 补齐 Rhino 成员, 同样主线程与 Worker 一致. 入口为 `autojs6:app` / `autojs6:shell` / `autojs6:shizuku` (裸名同样可用) 与主线程 `$autojs.app` / `shell` / `shizuku`, 不新增全局函数. Rhino 的同步成员在 Node 中返回 Promise (api-coverage Q93).

- 双开辅助 (D-4): launchDual / launchDualPackage / launchDualApp / launchDualSettings / launchDualAppDetailsSettings / openDualAppSetting(s) / startDualActivity / openDualUrl / uninstallDual / isDualInstalled / killDual 照 Rhino 对其他用户 (UserManager.userProfiles) 运行 `am start ... --user N`, `am force-stop ... --user N`, `cmd package list packages --user N`, 某个用户成功即停止; kill 运行 `am force-stop` (所有用户). 路线按 Rhino 顺序取第一个已声明且设备可用的: Shizuku (`shell.shizuku`), Root (`shell.root`), 普通 shell (`shell`); startDualActivity 的 intent 选项 root 为真 (或 shizuku 为假且 root 不为假) 时 Root 在前. 另需与非双开版本相同的 app 子能力 (启动类 `app.launch`, 设置页 `app.settings`, startDualActivity / openDualUrl / uninstallDual `app.activity`) 与 `app.query` (解析别名 / 包名 / 应用名, 读取用户列表), 不新增能力 (Q89). 缺少声明时 reject `ERR_AUTOJS6_BRIDGE_CAPABILITY_NOT_DECLARED` 并带 `missingCapabilities` (Q90, 与其他 Node 桥接的缺声明错误相同); 已声明但设备没有 Root / Shizuku 时照 Rhino 回落普通 shell, 通常因 Android 权限不足返回 false 或以 `ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED` (带 result) reject. 没有其他用户时照 Rhino (Q91): launchDual* / killDual resolve true, isDualInstalled 为 false, 其余不做任何事. launchDualPackage 只接受别名或包名, launchDualApp 另接受应用名; openDualUrl 与 Rhino 一样启动不带 BROWSABLE 类别的 VIEW intent.
- startActivity / startService / sendBroadcast 接受 Rhino 的 root / shizuku / dual intent 选项 (Q92): 请求, 已声明 (`shell` 加 `shell.shizuku` / `shell.root`) 且设备可用时经 Shizuku 或 Root 运行 `am start` / `am startservice` / `am broadcast` (另需 `app.activity`), 否则走普通调用; dual 等同 startDualActivity; 只有 startActivity 检查命令结果. 仍拒绝 user / userId 选项.
- 新宿主方法 (宿主 6.8.0 起): getInstalledPackages / getApkInfo / getAppByAlias 需 `app.query`, 返回 JSON 快照 (`{get, match}` 为 PackageManager 标志名, 如 `{get: ["activities"]}`; getInstalledPackages 由宿主分页返回, 带全部组件列表时也不超过 Binder 事务大小; getApkInfo 的路径须在脚本工作目录内, Rhino 接受任意路径); sendLocalBroadcastSync 需 `app.activity`, 在宿主进程同步投递本地广播. resolvePackage / getUserProfiles 供双开辅助与 shell.kill 内部使用. app.autojs 随 autojs 模块另行提供 (Q93).
- shell: execCommand (Rhino `shell(cmd, args?, withRoot?)`; 参数对象 / "a|b=1" 字符串按 Rhino 转成选项, root / adb / exit 键选择路线; 结果 `{code, result, error, timedOut, truncated}`, 每行以 "
" 结尾, stderr 非空时退出码 0 记为 1; 命令开头的 "adb shell" 被去掉, adb 经 Shizuku, 同时 root 时为 `su -c`; 进程无法启动时 resolve 退出码 1 与带原因的 error, 与 Rhino 的 ProcessShell 相同; 经 Shizuku 而 Shizuku 不可用时 reject, 对应 Rhino 抛出的 IllegalStateException), getCommand, fromIntent (只收 JSON intent, 同 app.intentToShell), setDefaultOptions (`{root, adb}`, 影响 execCommand / spawn / 全局按键与输入函数; null 清除), kill (Root 下 `am force-stop`, 无 Root 为 false), isRootAvailable, currentPackage / currentActivity / currentComponent (Root 读 `dumpsys activity activities` 的 Resumed 行, 无 Root 为 ""), 全局 Menu / Home / Back / Up / Down / Left / Right / OK / VolumeUp / VolumeDown / Power / Camera / KeyCode / Text / Input / Tap / Swipe / Screencap / SetScreenMetrics (按键优先可用的 Shizuku, 否则 Root; 输入与截图用 Root, setDefaultOptions({adb: true}) 后用 Shizuku; 坐标按 SetScreenMetrics 缩放到设备尺寸; 与 Rhino 一样不报告命令结果). spawn 另接受命令数组与布尔 root.
- shizuku: execCommand / getCommand (总是经 Shizuku, 忽略 root), kill, currentPackage / currentActivity / currentComponent, isInstalled / hasService / isRunning / hasPermission / isOperational 与 state (属性, 每次读取返回新的 Promise). `getAccess()` 新增 shizukuInstalled / shizukuHasService / shizukuOperational.
- ShellProcess: isAlive, getInputStream / getErrorStream (即 stdout / stderr 流; 直接读流后不能再 readLine / readErrorLine), getOutputStream (stdin), toString, 以及 EventEmitter 别名 addListener / removeListener / listenerCount / prependListener / prependOnceListener (Q31).
- 与 Rhino 的差异: 上述 Promise 返回值; fromIntent 与 app.intentToShell 相同, 给 data 加引号且省略为 0 的 -f (Rhino 为 `-f 0 -d https://...`); shizuku 的 current* 经 Shizuku 运行 dumpsys (Rhino 用 Shizuku 用户服务的 getRunningTasks), activity 总是完整类名; KeyCode 的键名表取自 Android 16 (API 36) 的 KeyEvent, Rhino 用设备自身的 KeyEvent.keyCodeFromString (Android 10 以下只认数字与 KEYCODE_ 形式); 键名无效时 reject RangeError (ERR_OUT_OF_RANGE). 真机结果见宿主 `docs/dev/runtime-app-shell-2026-10-29.md`.

## 系统信息与引擎族的 Rhino 对照 (2026-10-30, api-coverage P3.1b)

共享工厂 `__autojs6_create_system` 提供 `autojs6:autojs` (Rhino 的 autojs, 含 autojs.version 与 R; `app.autojs` 是同一对象), `autojs6:installer`, `autojs6:memory`, `autojs6:settings`, `autojs6:sysprops`, `autojs6:power_manager` (Rhino 的 powerManager) 与 `autojs6:system` (Rhino 的全局系统函数), 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同; 这些模块只认 `autojs6:` 名, 不遮蔽同名 npm 包. 宿主路由在 RuntimeSystemBridge (宿主 ea2e5bad4 起), 阻塞调用 (installer, memory.collect, settings.export) 在宿主自己的线程池里执行. 新能力 (Q133 (b)): `autojs`, `autojs.control`, `settings`, `settings.write`, `sysprops`, `memory`, `memory.dump`, `installer`, `installer.mutate`; 带点的四个不被父能力隐含. powerManager 用 `device` 与 `device.power` (同 device.isIgnoringBatteryOptimizations), notice 的开关与渠道用 `notifications` (ensureEnabled / launchSettings 另需 `notifications.settings`), plugins.tools 用 `plugin_tools`.

- autojs: versionCode / versionName / versionDate / name / packageName 与 version.code / name / date 是同步常量; version.isHigherThan / isLowerThan / isEqual / isAtLeast 同步比较, 照宿主的 io.github.g00fy2.versioncompare 1.5.0 移植 (`tools/nodejs/api/system/version-compare-expected.json` 为该库的 112 组结果). 其余成员返回 Promise: getRootMode 同 Rhino 返回 RootMode 对象 (key, description, name(), ordinal(), toString(); 每种模式一个冻结对象, Q135 (b)), setRootMode 接受该对象, Rhino 的 1 / 0 / -1 / 布尔 / "root" / "non-root" / "auto" 与枚举名, getLanguage 返回 Intl.Locale, getter rotation / orientation / themeColor 每次读取返回新的 Promise, `R.<type>.<name>` 解析为资源 id. restart / exit 的脚本名照 Rhino 补 ".js", "@" 为当前脚本.
- installer: 参数, 选项与结果同 Rhino, 均返回 Promise (*Async 为同一函数), 失败以 installer.InstallerError reject (code, retryable, status, systemMessage, packageName, authorizer). session() 打开并启动会话后 resolve 一个 EventEmitter (stage / progress / complete / error, wait / cancel), 事件由宿主排队, 门面每 200 ms 取一次; 宿主单次调用上限 15 分钟. 打包应用 (宿主 6.8.1 起) 见 "打包应用里的宿主专用模块".
- memory: snapshot / collect / retained / dumpHeap (dumpHeap 仅调试构建或开启开发者选项); memory.watch 记 not-portable (runtime-native, Q134), 等价写法为 FinalizationRegistry 与 node:v8 writeHeapSnapshot.
- settings / sysprops / power_manager: 参数同 Rhino, 返回 Promise. requestIgnoreBatteryOptimizations 打开系统对话框, 由用户确认.
- notifications (Rhino notice 的别名): isEnabled, ensureEnabled (未开启时打开设置页并 reject), launchSettings, config (本线程的默认值, defaultTitle / defaultContent / defaultChannelId / defaultChannelName 用于 notify), getBuilder / builder (经 Java 门面取 NotificationCompat.Builder 句柄, 需 `java_interop`), notify(builder 句柄) 经 Java 门面发出, channel.create / createIfNeeded / contains / get / getAll / remove (Android 8 起; 省略 id 时同 Rhino: config 的 defaultChannelId, 否则为脚本文件名 (如 main.js), useScriptNameAsDefaultChannelId 为 false 时为 "script_channel", Q135 (b)).
- dialogs.build (Q132 (a)): 本地句柄, show() 按属性选路线 (items 按 itemsSelectMode 走 select / singleChoice / multiChoice, inputHint / inputPrefill 走 input, 有 negative 走 confirm, 否则 alert), 发出 Rhino 的事件 (show, positive / negative, input, item_select / single_choice / multi_choice, cancel, dismiss) 并 resolve 路线结果.
- engines (Q131 (a), 宿主视角同 Rhino): all / getEngines 列出宿主全部执行; stopAll 默认停止宿主全部执行 (含本执行, `{scope: "plugin"}` 保留插件进程视角); stopAllAndToast 与 execAutoFile 为新宿主方法; execScript* 的 timeoutMs 可省略, 默认为宿主上限 60000. Worker 中 engines 经主线程转发, myEngine 为主执行的快照.
- plugins: extend / extendAll / extendAllBut 作用于共享 jsox (Mathx / Arrayx / Numberx; 同 Rhino, extendAllBut 忽略未知名称, 排除的名称对本线程之后的 extendAll 仍有效); plugins.tools.list / providers / call / callAsync / cancel 经宿主 plugin_tools (能力 `plugin_tools`, 它隐含 `plugin_tools.user_granted`: 同 Rhino 列出并运行 USER_GRANTED 提供者的工具, Q135 (b)). 打包应用 (宿主 6.8.1 起) 见 "打包应用里的宿主专用模块".
- autojs6:system: currentPackage / currentActivity / currentComponent 按 mode (auto 依次 Shizuku, Root, 无障碍), waitForActivity / waitForPackage 照 Rhino 的 limit (小于 100 为次数, 否则为毫秒) / interval / callback 规则, isStopped / isShuttingDown / notStopped / isRunning (主线程在宿主请求停止时也变为已停止, Worker 只反映自身的 exit), exit / stop (经 process.exit 结束执行, Worker 中结束主执行), requiresApi / requiresAutojsVersion, WIDTH / HEIGHT (启动时的设备屏幕尺寸), setScreenMetrics (缩放本线程 accessibility.click / swipe / gesture 的坐标, 同 Rhino ScreenMetrics.scaleX / scaleY), isAutoJs6 (属性, 值为 true), getClip / setClip (系统剪贴板, 需 `clipboard`; Android 10 起 AutoJs6 不在前台时读取为空, Rhino 在有悬浮窗权限时借悬浮窗焦点读取, 见 Q135). 同 Rhino, 这些成员与 autojs6:autojs 的 R 也是全局变量 (Q135 (b)): 主线程与 Worker 启动时以访问器装到 globalThis, 赋值即替换为普通值, 已有的同名属性不覆盖; autojs6:compat 的 install({globals: true}) 可直接替换其中的 getClip / setClip.
- 与 Rhino 的差异: 上述 Promise 返回值; current* 无障碍模式经宿主 flowForeground; getClip 不读 Rhino 的脚本内剪贴板变量 (runtime.clip), 只读系统剪贴板. 对照用例: `tools/nodejs/api/test-system-rhino.js` (桌面), `tools/nodejs/api/system/` (真机).

## 设备, 传感器与媒体族的 Rhino 对照 (2026-10-30, api-coverage P3.1c)

`autojs6:device` / `autojs6:sensors` / `autojs6:media` (裸名同样可用, 主线程另有 `$autojs.device` 等) 补齐 Rhino 成员, 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同; Worker 的 media 经主线程转发 (此前 Worker 没有 media 模块). 宿主路由在 RuntimeDeviceBridge (宿主 bb01a8323 起), 指针位置与共享设备 id 在宿主线程池里执行. 新能力 `device.identifiers` (Q146 (a), 不被 `device` 隐含).

- device 同步成员 (Q148 (a), 插件进程启动快照, 规则同宿主的 Device / RomUtils): Build 字段 (buildId 同 Rhino 为 Build.DISPLAY, getBuildId() 仍为 Build.ID; buildDisplay, manufacturer, device, incremental, baseOS, securityPatch, codename), width / height (整屏短边 / 长边, 横竖屏不变, 同 Rhino 与 Bun e6b4296; 也是 autojs6:system 的 WIDTH / HEIGHT 与 setScreenMetrics 的基准), density (dpi, 同 Rhino; 此前为 DisplayMetrics.density, 缩放系数见 info().screen 与 util 的 dp 换算), pageSize, digest(), getMarketName(), isManufacturer(name), manufacturers 的 17 个 isXxx(), brands 的 isXperia / isRedmi / isMiMix(), roms 的 isMiui / isEmui / isOppo / isSmartisan / isVivo / isGionee / isLenovo / isFlyme / isQiku(). 插件进程与 AutoJs6 同为普通应用, 读到的系统属性相同.
- device Promise 成员: rotation / orientation / imei / serial 是 getter, 每次读取返回新的 Promise (不进 ESM 具名导出, 经默认导出读取); summary, getOrientation / getRotation, isScreenOff / isScreenPortrait / isScreenLandscape, isPowerSourceAC / USB / Wireless / Dock, getIpAddress(useIPv4?) / getIpv6Address / getGatewayAddress / isActiveNetworkMetered / isConnectedOrConnecting / isWifiAvailable, isPointerLocationEnabled / Disabled, hasReadPhoneStatePermission / ensureReadPhoneStatePermission, roms.isBackgroundStartGranted 需 `device`; getIMEI / getSerial / getAndroidId(useSystemId?) / getMacAddress / getSharedDeviceId 需 `device` 与 `device.identifiers` (IMEI 与序列号另需 AutoJs6 的电话状态权限); setPointerLocation(enabled) / setPointerLocationEnabled / setPointerLocationDisabled / togglePointerLocation 需 `device.power` (经 Root 或 Shizuku 改设置).
- 唤醒与振动: keepScreenOn(timeout?) 的超时可省略 (同 Rhino, 持有到 cancelKeepingAwake 或执行结束), keepScreenDim(timeout?) 与 keepAwake(flags, timeout?) 需 `device.power`; wakeUpIfNeeded 在屏幕关闭时 wakeUp; vibrate 接受 Rhino 的重载 (millis, timings, 摩尔斯码字符串, (off, millis), (timingsWithoutOff, off), (morseCode, delay)), 时序以延迟开头, 摩尔斯码按 util.morseCode.getPattern 换算, 单个时长仍以 10 秒为限; cancelVibration 停止振动.
- sensors (Q147 (a)): 模块与 register 返回的 SensorEventEmitter 是 Rhino 语义的事件发射器 (emit 按顺序同步调用监听器, emitSticky 的参数传给之后加入的监听器, 每个事件最多 getMaxListeners() 个监听器 (默认 10, 0 不限), 加入 / 移除时发出 newListener / removeListener, getTimer() 返回带 Rhino Timer 成员的本线程计时器). register(name, delay?) 同步返回: 名称为 Rhino 的 12 个 (accelerometer, ambient_temperature, gravity, gyroscope, light, linear_acceleration, magnetic_field, orientation, pressure, proximity, relative_humidity, temperature) 或任意 Sensor.TYPE_ 名 (小写), 设备没有时返回 null, ignoresUnsupportedSensor 为 true 时发出 unsupported_sensor 并返回不会触发的发射器; 未声明 `sensors` 时同步抛出 ERR_AUTOJS6_BRIDGE_CAPABILITY_NOT_DECLARED. delay 为 sensors.delay (normal 3 / ui 2 / game 1 / fastest 0, fastest 按 game 档, 约 20 ms) 或以微秒计的采样周期. 采样以 change (event, ...values) 发出, event 带 sensor, values, accuracy, timestamp; 精度变化以 accuracy_change (accuracy) 发出; 宿主失败交给发射器的 error 监听器, 没有时打印警告. unregister(emitter) / emitter.unregister() / unregisterAll() 关闭订阅. getSensor(name) 返回启动快照中的传感器属性 (name, vendor, version, type, stringType, maximumRange, resolution, power, minDelay, maxDelay, reportingMode, wakeUpSensor, fifo*), 没有时为 null. sensors.once(type, options) 仍是 Node 的单次采样, 第二个参数为函数时是 Rhino 的 once 监听. 同时活动的订阅仍最多 policy.maxSubscriptions (4) 个.
- media (Q149 (a)): playMusic(path, volume?, looping?) / musicSeekTo / isMusicPlaying / pauseMusic / resumeMusic / stopMusic / getMusicDuration / getMusicCurrentPosition / scanFile 进 `autojs6:media`, 与 autojs6:compat 的 media 为同一组函数; 播放类需 `media` 与 `media.playback`, scanFile 需 `media` 与 `media.library`. Worker 中 play / playMusic 返回本线程的会话句柄, 选项里的会话句柄按 id 转发.
- 与 Rhino 的差异: 查询类返回 Promise; imei / serial 每次读取都问宿主 (Rhino 在构造 Device 时取一次); playMusic 返回 PlaybackSession, scanFile 返回是否已扫描 (Rhino 均无返回值); register 的订阅受宿主上限 4 个; getSensor 返回属性快照而非 android.hardware.Sensor. 对照用例: `tools/nodejs/api/test-device-media-rhino.js` (桌面), `tools/nodejs/api/device-media/` (真机).

## 自动化族的 Rhino 对照 (2026-10-30, api-coverage P3.4)

`autojs6:automator` / `autojs6:auto` / `autojs6:threads` / `autojs6:continuation` / `autojs6:timers` / `autojs6:yolo` / `autojs6:selector` / `autojs6:qrcode` 由共享工厂 `__autojs6_create_automation` 提供 (只认 `autojs6:` 名, 不遮蔽同名 npm 包), 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同; `keys`, `ocr`, `autojs6:events` 与 `autojs6:system` 补齐 Rhino 成员. 宿主路由在 RuntimeAutomationBridge 与 NodeAutomationObservers (宿主 0feda5cfc 起). 新能力 (Q178 (a), 都不被父能力隐含): `accessibility.service` (auto.start / stop / launchSettings / clearCache), `events.key.intercept` (按键拦截), `events.touch` (触摸), 另有 `yolo`.

- automator: click / longClick 接受 (x, y), [x, y], {x, y}, bounds 或节点快照 (点中心), (text, index?) 与 (left, top, right, bottom); press (默认 100 ms) / swipe / gesture / gestures 接受 Rhino 的全部参数形式, 需 `accessibility` 与 `accessibility.gesture`; gestureAsync / gesturesAsync 立即返回, 末尾的回调 (函数, 或 onCompleted / onCancelled) 收到结果; 坐标按 setScreenMetrics 缩放. 另有 scrollUp / scrollDown, input (追加) / setText (替换), switchToInputMethod(WithId), isServiceRunning, ensureService, waitForService, captureScreen (Android 11+ 的无障碍截图, 返回 images 句柄, 另需 `screen_capture` 与 `image`) 与 retry (默认 times 3, delay 500 ms, backoff 1). back / home / recents 只需 `accessibility`; 其余全局动作 (notifications, quickSettings, powerDialog, splitScreen, lockScreen, takeScreenshot, headsetHook, accessibilityButton, accessibilityButtonChooser, accessibilityShortcut, accessibilityAllApps, dismissNotificationShade) 同 keys 模块, 需 `keys`.
- auto: auto() / auto(forceRestart) / auto(mode, forceRestart?) 设定模式后确保服务运行; setMode / setFlags (含 "!name") / clearFlags / setWindowFilter 是本线程的设置, 模式与 appWindowsFallback 随窗口查询传给宿主; service / services / windows / root / rootInActiveWindow / windowRoots / state / stats 是 getter, 每次读取返回新的 Promise (不进 ESM 具名导出); findWindows / findWindowRoots / getWindowRoot 按 Rhino 的窗口匹配参数筛选; registerEvent(s) / removeEvent(s) 与 stateListener 打开宿主的无障碍事件 / 服务状态会话, distinct (window / source / true / 键函数, 默认 500 ms 内) 与 debounce 在插件端执行; explain / dump 经无障碍诊断; currentPackage / currentActivity / currentComponent 同 autojs6:system. auto.waitFor (D-1, Q179 (b)): 能免设置页开启时先开启, 再每 200 ms 查询一次, 超时同 Rhino 结束整个执行 (与 autojs6:system 的 exit() 相同, Promise 不再落定).
- events (Rhino 的 events 模块, Q18 的原型行): `autojs6:events` 增加 EventEmitter 的成员 (addListener, prependListener, prependOnceListener, removeListener, removeAllListeners, emit, eventNames, getMaxListeners / setMaxListeners, listenerCount, listeners), emitSticky (之后加入的监听器立即收到), emitter() (同语义的新发射器), getTimer(), broadcast (emit 经宿主的进程级广播表到达所有脚本, 包括 Rhino 脚本; 监听时打开会话, 最后一个监听器移除后关闭, 不再让执行保持运行; emit 先等正在打开的会话, 紧跟第一次 on 的广播本脚本也能收到), onKeyDown / onceKeyDown / onKeyUp / onceKeyUp / removeAllKeyDownListeners / removeAllKeyUpListeners (按键事件同时发出键名, `__key_down__#键名` 与 key_down (keyCode, event)), setKeyInterceptionEnabled(enabled) / (key, enabled) (会话存活期间消费按键, 需 `events.key.intercept`), observeTouch / onTouch / removeAllTouchListeners / getTouchEventTimeout / setTouchEventTimeout (全局输入事件观察器, 需 Root 或 Shizuku 与 `events.touch`, 每次位置变化一条, 相邻两条至少间隔触摸超时, 默认 10 ms), onNotification / onToast / removeNotificationObserver / removeToastObserver. 没有监听器的 error 事件不抛出 (同 Rhino).
- threads (D-6, Q175 (a)): threads.start(fn) 在本线程以异步任务运行, 返回带 isAlive / interrupt / join(timeout?) / waitFor 的句柄, fn 收到 AbortSignal, interrupt 后任务内 sleep / wait / disposable 的等待以 AbortError 拒绝; pool(options) 是并发上限为 maxPoolSize (否则 corePoolSize, 否则不限) 的任务队列, maxPoolSize 非 0 而 corePoolSize 更大时抛 RangeError (同 Rhino); atomic / lock (Q176 (a)) 存在 SharedArrayBuffer 里, 把 `.buffer` 经 postMessage 交给 Worker 后用 threads.atomic(buffer) / threads.lock(buffer) 打开同一个值或锁, lock 不可重入; disposable() 是 Rhino 的 VolatileDispose (blockedGet / blockedGetOrThrow 返回 Promise); sync(fn, lock?) 让同一锁上的调用依次执行; currentThread() 在任务内返回任务句柄.
- continuation (D-8, Q179 (b)): enabled 为 false (同未开启 continuation 特性的 Rhino 引擎, Node 用原生 await); create() 返回可 resume / resumeError 的 Promise 包装, await(value) 与 delay(ms) 返回 Promise. timers: keepAlive(timeout?) 用空的 Node 计时器保持事件循环, 同 Rhino 返回数字 id (Q179 (b), 可交给 clearTimeout / clearInterval), setIntervalExt(listener, interval?, timeoutOrCondition?, callback?) 同 Rhino, loop() 只警告一次 (Rhino 已弃用). sleep(min, max?) 与 wait(condition, limit?, interval?, callback?) (limit 小于 100 为次数, 否则为毫秒, 默认 10000; interval 默认 200; wait.async 即 flow.waitAsync) 是 autojs6:system 的成员.
- selector: pickup / detect / existsOne / existsAll 是 flow.wait 的单次探测, 缺失时返回 null / false. yolo (需 YOLO 外部插件, `yolo` 与 `image`): yolo.load(modelDir, {component, ...}) 返回 YoloDetector 会话 (detect(image, options?) / close()), 宿主失败的 Rhino 代码 (YOLO_*) 写进 error.code. ocr: mode / tap(mode) / options.mode (auto, mlkit, paddle, rapid) 选择引擎, detect 即 detectTextBounds, 另有 summary / toString 与固定引擎的 ocr.mlkit / paddle / rapid. keys 增加 Rhino 的 KeyEvent 常量 (home / back / menu / volumeUp / volumeDown 及其大写与下划线写法). qrcode 是只识别二维码的 barcode.
- 全局 (Q177 (a)): automator 的 20 个动作 (back, click, gesture, gestureAsync, gestures, gesturesAsync, home, input, longClick, notifications, powerDialog, press, quickSettings, recents, retry, scrollDown, scrollUp, setText, splitScreen, swipe), sync, keepAlive, loop 与 selector 的 4 个函数在主线程与 Worker 中都是 globalThis 上的访问器 (赋值即替换, 不覆盖已有的同名全局); sleep / wait 随 autojs6:system 的全局安装.
- 与 Rhino 的差异: 动作与查询返回 Promise, Rhino 的阻塞调用 (sleep, wait, join, blockedGet, lock) 需要 await; threads.start 不开新的 Java 线程, CPU 密集的任务用 worker_threads; lock 不可重入; ocr.recognizeText 返回一个字符串 (Rhino 返回行数组); key 事件的监听器收到 Node 的事件对象; 节点快照点中心坐标; auto.stats 是服务状态加本线程的模式与标志 (Rhino 的节点查找计数留在宿主); setFlags 的其他标志只记在本线程 (Rhino 的 useUsageStats / useShell 改变 currentPackage 等的取法, useUsageStats 在没有使用情况访问权限时抛 SecurityException 并打开设置页; Node 的 auto.current* 固定用无障碍取法); Flow#await / Flow#sync 仍待定 (Q31). 对照用例: `tools/nodejs/api/test-automation-rhino.js` (桌面), `tools/nodejs/api/automation/` (真机).

## UI 族的 Rhino 对照 (2026-10-30, api-coverage P3.3)

ui / console / toast / compose 补齐 Rhino 成员, 新增 `autojs6:floaty` / `autojs6:web` / `autojs6:terminal` (只认 autojs6: 名称); 主线程与 Worker (CJS, ESM, 嵌套 Worker) 成员相同. 本地部分在共享的 `tools/nodejs/api/portable-ui-compose.js` (`sync-ui-compose.js` 同步到 Bun), 宿主路由在 RuntimeUiInterop / RuntimeUiWindowControls / RuntimeFloatyWindow / RuntimeConsoleBridge / RuntimeTerminalBridge (宿主 P3.3 提交起). 新能力 `terminal` (Q167 (a), 不被 shell / shell.root 隐含).

- ui 内容视图 (D-17, Q164 (a)): 一个执行一个内容窗口 (showLayout 的 Activity, 宿主选项 contentView). layout(xml) / layoutFile(path, 相对工作目录) / setContentView(View 句柄) 返回 Promise, 再次调用在同一 Activity 里替换根视图; XML 的 id 在 Promise 落定前解析为原生 View 句柄, 所以 root / findById / findByStringId 同步返回; finish() 关闭窗口. emitter 是本线程的事件发射器, 收到 create / resume / pause / stop / destroy / back_pressed; 有 back_pressed 监听器时宿主拦截返回键, 监听器跑完 `e.consumed` 仍为 false 时运行时调用 finish. run(fn) 在本线程立即执行并返回 Promise, post(fn, delay?) = setTimeout, isUiThread() 与全局 isUiThread() 恒为 false. registerWidget / Widget: 自定义标签在本地展开 (render() 返回 XML, defineAttr 的 setter / applier 与 onViewCreated / onFinishInflation 收到 View 句柄); bindingContext 是 `{{表达式}}` 的求值作用域 (默认 globalThis), 在 layout 前于本线程求值; R.drawable.foo 等返回 "@drawable/foo" 字符串 (不是 Rhino 的整数 id); useAndroidLayout 只记录 (Node 的 XML 读取不区分). layoutInflater 是 Rhino 的 Java 对象, 记 not-portable (Q169 (a), 等价写法 ui.inflate / ui.createView).
- ui 窗口成员 (R7): keepScreenOn / backgroundColor / statusBarColor / statusBarIconLight / statusBarIconLightBy / navigationBarColor / navigationBarIconLight / navigationBarIconLightBy 作用于内容窗口 (未打开时记下, 打开时应用; 颜色接受字符串或整数), 返回 Promise; get[Visible]StatusBarHeight / get[Visible]NavigationBarHeight(options?) 与四个高度属性每次读取都问宿主 (Promise, 属性不进 ESM 具名导出).
- console (D-7): rawInput(提示?, ...参数) 先按 log 打印提示, 显示控制台浮窗与输入框, 返回 Promise<string> (宿主 ConsoleImpl.requestInput, 与 process.stdin 同一队列先到先得; 执行结束 / 取消时 reject, 窗口隐藏且无悬浮窗权限时立即 reject), input = rawInput 后在本线程全局作用域间接 eval (Q165 (a)); Worker 的 rawInput 经主线程的同一队列. build(options?) 返回本地 ConsoleConfigurator (Rhino 52 个成员: setXxx 链式记录, 同名 getter / isXxx() 读记录值 (未设为 null), show(isReset?) 经宿主 console.configure 一次应用并显示, Q166 (a)). 窗口控制补齐 isShowing (Promise<boolean>), resetBackgroundAlpha / resetContentBackgroundAlpha / resetTitleBackgroundAlpha, setAvoidStatusBar / setColorful / setGravity / setInputVisible / setTimeFormat / setTimeVisible / setTouchThrough.
- toast: dismissAll() 取消本执行显示的 toast; toastLog / toastInfo / toastWarn / toastError / toastVerbose(text, isLong?) = toast 加对应级别的控制台输出 (只打印第一个参数, 同 Rhino), 进 toast 模块并装到 globalThis (含小写别名 toastlog 等).
- floaty (Q168 (a)): window(xml | View 句柄) 为可调整外框窗口, rawWindow 为普通窗口, 返回 Promise<FloatyWindow / RawWindow>; 窗口在显示且 id 解析后落定, `w.<id>` 与 findView 同步返回 View 句柄; x / y / width / height 每次读取问宿主 (Promise); setPosition / setSize / requestFocus / disableFocus / close, FloatyWindow 另有 isAdjustEnabled / setAdjustEnabled, RawWindow 另有 setTouchable (需 `floaty.touch`); exitOnClose() 在窗口关闭时结束执行. closeAll, hasPermission / checkPermission (Promise<boolean>), requestPermission (打开设置页), ensurePermission (无权限时打开设置页并 reject, 代码 ERR_AUTOJS6_FLOATY_PERMISSION), getClip (宿主剪贴板路由). 能力 `ui` 与 `ui.overlay`, rawWindow 另需 `floaty.raw`. 执行结束时宿主关闭本执行的悬浮窗.
- web (Q168 (a)): newWebSocket(url, options?) 立即返回, 经 autojs6:websocket 的受控连接 (能力 `network`) 连接, 事件同 Rhino (open, message 与 text / bytes, closing, closed, failure, max_rebuilds; 监听器最后一个参数是该 WebSocket), send 在打开前排队并返回 true, 关闭后返回 false; close(code?, reason?) / close(reason), cancel, queueSize, rebuild(max?), exitOnClose(timeout?), request() 返回 {url, method, headers}, client 恒为 null, getTimer() 返回本线程计时器, emitSticky. ByteString 为本地类 (okio 的成员子集, 只支持 UTF-8). newInjectableWebClient() 返回可传给 setWebViewClient 的客户端, inject / injectAndWait 在第一次 onPageFinished 后求值; newInjectableWebView(url?) 返回带 inject 的 WebView 原生 View 句柄. 三个 new* 也装到 globalThis.
- terminal (Q167 (a)): 3-Shell Terminal 插件的会话与可见执行, 宿主 RuntimeTerminalBridge 调 TerminalService (与 Rhino 同一服务, 参数同 TerminalScriptArguments). open / sessions / session / close / closeAll / show / state / isAvailable / exec / env / npm.run 及 Async 形式 (同一调用) 都返回 Promise; TerminalSession 为本地句柄 (write / waitFor / transcript / isAlive / show / close 及 Async), 失败 reject TerminalError (code 为插件代码, 会话方法带 sessionId). 会话输出事件 (line / overflow / end) 不传递, 用 waitFor / transcript. waitFor 从调用时刻订阅输出 (同 Rhino). 等待命令的输出时先发起 waitFor 再 write (`const line = s.waitFor(re); await s.write(cmd); await line;`): 同一会话的 write 排在此前发起的 waitFor 订阅生效之后 (宿主路由 waitForStart 在订阅运行后应答, waitForResult 取结果, Q227 (a)), 较快的输出不会错过; 先 write 后 waitFor 时输出仍可能先于订阅到达 (真机对照 `tools/nodejs/api/ui-family`). 打包应用 (宿主 6.8.1 起) 见 "打包应用里的宿主专用模块".
- compose: ComposeError (compose.ComposeError 与全局, Rhino 的构造器与 retryable 规则), 门面的参数错误改为 ComposeError (code INVALID_ARGUMENT, 原为 ERR_AUTOJS6_COMPOSE_INVALID_ARGUMENT); ComposeNode 增加 type / key / nodeId / parent / children 与 w / h / padding / bg / weight / alpha / testTag / contentDescription 访问器 (写入即 set, Q104).
- 与 Rhino 的差异: 宿主调用返回 Promise; Node 线程不是 Android UI 线程; ui.R 是引用字符串; ui.emitter 的事件只送到设置内容视图的线程; compose 悬浮窗相当于 Rhino 的 raw 窗口 (没有调整外框). 对照用例: `tools/nodejs/api/test-ui-rhino.js` (桌面), 宿主 `tools/api-coverage/check-runtime-ui.mjs` (结构).

## Host events and notifications (2026-10-19)

Host 5584, Node Runtime 1.19.0 and Bun Runtime 0.8.0 share event and notification facades across main threads and CJS/ESM/nested Workers. Bun has six independent default-off grants. Observers use immutable snapshots, lifecycle cancellation and bounded queues with overflow reports; notification IDs are scoped to their execution and client. Worker exit and late creation cleanup preserve parent resources. Native Node events remains EventEmitter. Android accessibility, notification-listener access and posting permission are separate prerequisites; Bun retains its existing bounded transport budget. Validation is recorded in host docs/dev/runtime-events-2026-10-19.md.


## Device controls and dialogs (2026-10-19)

Host 5585, Node Runtime 1.20.0 and Bun Runtime 0.9.0 share device and dialog facades across main threads and CJS/ESM/nested Workers. Bun has four independent default-off grants: device.control, device.power, device.audio and dialogs.control. Its legacy device.info format is preserved; getInfo returns the full live snapshot. Timed wake locks and Activity dialogs have independent client lifetimes and cancellation cleanup. Native Android settings and background Activity restrictions remain applicable. Progress handles reflect successful updates. Packaging derives the required Android permissions without granting special access. Validation is recorded in host docs/dev/runtime-device-dialogs-2026-10-19.md.


## Android objects and persistent tasks (2026-10-19)

Host 5586, Node Runtime 1.21.0 and Bun Runtime 0.10.0 provide native Paint/ColorStateList/theme/URI helpers and persistent calendar/IntentTask facades across main threads and CJS/ESM/nested Workers. Bun adds android.objects and tasks.control as independent default-off grants. Confirmed tasks survive execution exit; native object handles and unconfirmed registrations are cleaned up. Calendar recurrences follow local dates through DST, and receiver registration respects local/category/MIME distinctions. The legacy compat one-shot WorkManager path keeps string IDs; the tasks module uses numeric database IDs. Android exact-alarm access and background restrictions still apply. Full contracts are in Documentation api/runtimeApis.md; validation is recorded in host docs/dev/runtime-android-tasks-2026-10-19.md.

## Java/Android object interop (2026-10-20)

Host 5591, Node Runtime 1.22.0 and Bun Runtime 0.11.0 share public Java object facades across main threads and CJS/ESM/nested Workers. Bun adds the independent default-off java.interop grant. Public constructors, methods, field reads/writes, typed arrays, exact long values, explicit overload signatures and application Context handles replace the old nine-class host allowlist. Call options select the main Looper when required. Worker ownership and abandoned-result cleanup preserve parent handles. ESM exports use aliases for reserved names such as new. Android permissions remain applicable. Explicit callbacks, subclasses and loadDex/loadJar are supplied by the subsequent host 5592 / Node 1.23.0 / Bun 0.12.0 delivery. See Documentation api/runtimeApis.md for the contract and host docs/dev/runtime-java-interop-2026-10-20.md for validation. No native Bun payload or compatibility expansion is included.

## Java callbacks and class loading (2026-10-20)

Host 5592, Node Runtime 1.23.0 and Bun Runtime 0.12.0 share Java interface adapters, generated subclasses, callSuper, borrowed-reference retention and JAR/DEX loading across main threads and CJS/ESM/nested Workers. Callback functions execute in their owning JS runtime and may return Promises; Java reentry preserves the waiting native thread. Classes and read-only code copies belong to the execution; Worker callback owners close on termination. Bun retains java.interop and its bounded transport, with a dedicated callback-control path. Object snapshots no longer invoke arbitrary toString methods. The native Bun payload and compatibility matrix are unchanged. See Documentation api/runtimeApis.md and host docs/dev/runtime-java-callbacks-2026-10-20.md.


## Runtime TTS

Host 5603, Node 1.24.0 and Bun 0.13.0 add the explicit tts/autojs6:tts module and host.tts. The shared Android TTS actor supports engine/voice/language queries, speech, silence, atomic file synthesis and observable task events, with isolated Worker clients and execution cleanup. Await task creation, then await task.result; audio events contain Uint8Array. Bun requires the independent default-off tts.control grant and retains its transport budgets. Node projects declare tts. No microphone permission or model installation is implied. See Documentation api/runtimeApis.md and host docs/dev/runtime-tts-2026-10-20.md for the contract and validation.


## Speech recognition and model management

The speech facade is available through `require("autojs6:speech")` in Node main threads and CJS/ESM/nested Workers, and through `host.speech` in Bun. It provides WAV/PCM recognition, VAD, microphone and wake sessions, model listing/install/import/default/removal/catalog refresh, and plugin synthesis. All host calls return Promises; callbacks stay on the originating JS thread. Node declares `speech`; Bun explicitly grants `speech.control`, including in packaged projects. The speech plugin owns the microphone permission and installed models.

PCM views preserve offsets and are transferred in chunks. Speech operations use short requests with cancellable event polling; Bun speech calls do not consume the ordinary 1024-call budget, while request/result, grant and concurrency bounds remain. `speech.close()` cancels owned work; Worker exit releases its own client, including a late creation reply. No global speech object or automatic model/license installation is added.

Speech contract version 3 (host 6.8.1, Node Runtime 2.2.0 and Bun Runtime 0.23.0, 3-Macaw Speech Q153 (c)) matches the AutoJs6 script module. `prepare` / `prepareAsync` load the engines of a model ahead of the first session and hold them with a lease of the client; `release(leaseId)` resolves whether the plugin still held that lease (false for a lease of another client), and `release()` returns every lease of the client and resolves how many the plugin still held. `listen` / `wake` accept `keepLoaded` (`true`, or 1 to 1440 minutes; the `ready` event carries the `leaseId`), and `wake` accepts `background: true` with `paused` / `resumed` events. `speech.resident` offers get / set / enable / disable, the `enabled` getter (a Promise that resolves false instead of rejecting) and `on('hit')` / `off('hit')`, whose Promises settle once the watch is registered or ended; the execution stays alive while a hit listener exists. A plugin without these features answers `FEATURE_UNAVAILABLE`, and so does a host before 6.8.1. Closing the client or ending the execution returns every lease and ends the watch.

3-Macaw Speech 1.7.0 (host 6.8.1) adds options that the facade passes on unchanged, so Node Runtime 2.2.0 and Bun Runtime 0.23.0 need no new code for them. `timestamps: true` on recognition, `listen` and the `thenListen` of `wake` gives segments and `final` events their `words` (`{ text, startMillis, endMillis }`; an older plugin or a model without word times warns with `FEATURE_UNAVAILABLE`). `wake` accepts `autoYield`, which yields the microphone while another app records (`paused` / `resumed` with the reason `'app'`; without it a `background` session follows the plugin's setting). `speech.resident.set({ autoYield })` writes that setting and keeps the rules, and `speech.resident.get()` reports `paused` and `autoYield`. A microphone session hears `MICROPHONE_BUSY` (a warning or an error, with the code kept) when another app starts recording. Pausing wake sessions and the resident wake word (`pause()`, `resume()`, `speech.resident.paused`) is offered by the Rhino module only (3-Macaw Speech Q202 (a)): Node and Bun have no such members.

See the [runtime reference](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) for signatures, event types, limits and model license options. Regression commands: `node tools/host-client/sync-speech.mjs --check` in Bun, and `node --test tools/nodejs/api/test-speech.js tools/nodejs/api/test-worker-speech.js` in Node.

Independently signed applications need the build 5621 Runtime Kit and the separate packaged entry of 3-Macaw Speech 1.1.0/build 69 or later. The builder requests org.autojs.plugin.speech.permission.RUNTIME for speech access. Microphone/wake calls also require the application's own declared and granted RECORD_AUDIO permission; WAV/PCM and model operations do not. Applications share the plugin model store and defaults. The original host signature entry stays protected.

## EPUB books and reader sessions (2026-10-21)

Node 1.26.0 adds `epub` / `autojs6:epub` and explicit `$autojs.epub` in main threads and the shared EPUB factory in CJS/ESM/nested Workers. Declare `epub` in the project capabilities. All 20 registered root method names have asynchronous counterparts, including the `Async` aliases. Books provide ready metadata/toc/spine/position properties and Promise text, resource export, search, annotation and close methods. `cover()` returns encoded image bytes; a supplied output path exports the resource instead.

Reader controls return Promises and events stay on the owning JS thread. Their fields match the EPUB script contract, including `totalProgression` and `chapterTitle`; startup events are buffered for listeners attached after `read()`. An operation defaults to a 60000 ms deadline and accepts an AbortSignal. Closing a client or Worker releases its own books and sessions, including late creation results; the default session close leaves the user's reader visible, while `close({finish:true})` closes it.

The host uses the actual 3-Folio EPUB implementation and its existing file/resource limits. Independently signed applications require its separate permissioned service and reader alias from 2.1.0, plus a paired Runtime Kit. Builder derives `org.autojs.plugin.epub.permission.RUNTIME` from the declared capability. The plugin checks each book/control handle's creating UID. Protocol versions and AIDL transaction order are unchanged.

See [Runtime APIs](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) for signatures and shared reader state. Local regressions are `node --test tools/nodejs/api/test-epub.js tools/nodejs/api/test-worker-epub.js`; physical acceptance is recorded separately in the host audit.


## Mail accounts, messages and watches (2026-10-21)

Node 1.27.0 exposes `mail` / `autojs6:mail` and explicit `$autojs.mail` in the main thread, with the same facade in CommonJS, ESM and nested Workers. Bun 0.16.0 exposes `host.mail` under the independent, default-off `mail.control` grant. The 57 registered root names cover default-account forwarding, provider presets and saved-account queries. Network operations return Promises; Async names are aliases and `folder()` is a local helper. Clients also support folder/message/attachment helpers and observable watches.

Each client owns its account and watches. `mail.close()` closes the default account; `mail.dispose()` releases all accounts and watches belonging to that facade. Worker exit releases only its own resources. Message dates are Date objects, attachments can download to files with progress, and watch callbacks run on the originating JS thread. Token providers may return Promises, including the one refresh after an authentication failure. Operations default to a 60000 ms deadline and accept AbortSignal cancellation; the deadline includes token callbacks and late results are cleaned up.

The bridge reuses the host mail argument checks, streaming downloads and watch recovery. Bun mail polling and response fragments are exempt from the ordinary 1024-call execution quota; permissions, payload sizes, concurrency and per-request deadlines still apply. The Node bridge is rebuilt with this facade; Node/Bun engine versions and the Bun compatibility matrix are unchanged.

Independently signed apps need 3-Stamp Mail 2.1.0 and the matching Runtime Kit. Builder derives `org.autojs.plugin.mail.permission.RUNTIME`. This separate entry accepts only credentials supplied by the calling app and pins session/watch handles to its UID. Saved account aliases, account enumeration and background watches remain restricted to the original signature-protected host entry. Account credentials are never bundled automatically.

See [Runtime APIs](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) for the shared contract. Node regressions are `node --test tools/nodejs/api/test-mail.js tools/nodejs/api/test-worker-mail.js`; Bun checks are `node tools/host-client/sync-mail.mjs --check` and `node --test tools/host-client/mail.test.mjs`. Physical and packaged-app acceptance is recorded separately in the host audit.


## 2026-10-21 Flow core

Node 1.28.0 and Bun 0.17.0 share asynchronous Flow chains, predicate/selector/stability waits, Promise combinators, branch cancellation and single-step retry across main threads and CJS/ESM/nested Workers. Node uses flow/autojs6:flow and explicit $autojs.flow; Bun uses host.flow. Host UI snapshots and foreground waits require accessibility or the existing default-off accessibility.control grant and the calling application's bound Android service. Local callbacks need no host grant. Bun retains its 1024-call budget; native payloads and compatibility are unchanged. This core-only checkpoint preceded the tools/event batch below; synchronous Rhino terminals remain separate work; within/scope is supplied by the later scope batch. See Documentation api/runtimeApis.md and host docs/dev/runtime-flow-core-2026-10-21.md for semantics and acceptance.

## 2026-10-21 Flow tools and event waits

Node 1.29.0 and Bun 0.18.0 extend the shared Flow facade to all 52 registered root names, including advanced click/scroll/input/collection tools and idle/accessibility/toast/notification waits. Node main threads and CommonJS/ESM/nested Workers share the same implementation. Bun native tools require the independent default-off flow.control grant plus the applicable accessibility, gesture, app, clipboard and event grants. Only flow.control streaming is exempt from the ordinary 1024-call budget; existing accessibility polling keeps that budget.

Node snapshots are relocated and checked before actions. EventFlow.ready confirms real subscription installation. Async tool/filter callbacks run on their owning JS thread, may reenter tools, preserve original errors and participate in cancellation/deadlines. Results use UTF-8 chunks; Worker exit and late open replies close only owned clients. workers counts pending native operations; dispose() cancels pending work and closes the facade's native client. This historical tools checkpoint preceded the scope/gesture batch below. Synchronous Rhino terminals and arbitrary Java UiObject methods remain outside this contract. See Documentation api/runtimeApis.md for signatures, defaults and limits. Device and actual packaged acceptance is recorded separately in the host batch report.

## 2026-10-21 Flow scopes and gestures

Node 1.30.0 and Bun 0.19.0 add Flow instance within/scope, inherited root/compass/resultType, branch-local overrides, and press/swipe/gesture/gestures overloads. Search roots are relocated snapshots; stale roots reject instead of widening the search. Result aliases use the core picker table, compass uses the core parser, and projections return data or navigation snapshots rather than Java objects. Node arrays can perform actions on every element. Global gestures retain their input and validate gesture permission before dispatch; cancellation cannot undo strokes already accepted by Android. Scope reads retain the accessibility query grant; gesture actions also use flow.control in Bun. See Documentation api/runtimeApis.md for overloads and type inference. Native Node/Bun payloads and compatibility matrices are unchanged. Physical/package acceptance will be recorded in host docs/dev/runtime-flow-scope-2026-10-21.md.

## 2026-10-31 Flow await and sync

Node 2.1.0 and Bun 0.22.0 add the Rhino terminals await() and sync(timeout?) to the Flow handle, on main threads and in Workers (Q202). Neither blocks the script thread: both answer with the Promise of the settlement, so scripts write `await chain.sync()`. sync(timeout) rejects with a TIMEOUT FlowError (step and reason `sync`, elapsed the timeout) while the chain keeps running, as in Rhino; no timeout, null and Infinity wait without a limit. await() and sync() are the Promise of toPromise(), and a timed sync() left unobserved is not an unhandled rejection. Rhino's limits on the UI thread and the flow worker thread do not apply here.

## 2026-11-01 Host build for Node 2.1.0

Host 6.8.0+6551, Node 2.1.0 and Bun 0.22.0 are built and tested together. The plugin still declares the lowest host versionCode 3923, as 2.0.0 did (host Q206); the modules added since 2.0.0 use routes that only host 6.8.0 has.

## 2026-11-06 Host build for Node 2.2.0

Host 6.8.1+6641, 3-Prism Camera 1.0.0 (build 9), Node 2.2.0 and Bun 0.23.0 are built and tested together. The plugin still declares the lowest host versionCode 3923; the camera module needs host build 6641 or newer and 3-Prism Camera, older hosts do not have its route. The video / audio modules also need host build 6641 or newer (recording is done by the host, processing needs 3-Slate Studio); older hosts do not have the `media_studio` route.

## AI provider core

`ai` / `autojs6:ai` and explicit `$autojs.ai` expose callable ask, chat, stream, catalog and native persistent sessions in Node main threads and CJS/ESM/nested Workers. Declare the `ai` capability. Streams return immediately with event listeners plus `ready` and `result` Promises; calls accept separate AbortSignal/timeoutMs controls. `close()` releases only this facade, and Worker exit releases its owned clients. Provider controls, explicit target selection and the existing single-provider admission remain in the host AI core.

Independently signed apps declare the normal `org.autojs.permission.AI_RUNTIME` entry permission and request explicit consent in 3-Stone AI with `ai.requestAccess()`; `hasAccess()` reads only their own consent. Authorization binds the package, UID, signer and installation, and can be revoked from the plugin settings, cancelling active requests. The grant covers local models and configured online accounts, which may use paid quota. API keys stay in 3-Stone AI. The original host signature entry stays available. Agent task controls are described below; Rhino globals/prototypes are outside the portable contract.

## AI Agent tasks

Node 1.32.0 exposes `ai.agent` in main threads and CJS/ESM/nested Workers, using the independent `ai.agent` permission on host build 5850 or newer. The `ai` permission does not imply task control. The nine roots are run/create/get/list/catalog/presets/status/context/result. `run` and `get` return Promise handles; `create` keeps a local JSON option snapshot. AgentRun exposes typed state/progress/step/input/confirmation/done/error events, async respond/confirm/cancel/join, immutable metadata and a result Promise. A join timeout does not cancel the task.

Registered Node and Bun scripts, including their Node Workers, share the execution-owned context and last accepted JSON result slot. Outside registered execution context/result return null/false. Worker exit closes its observers and cancels owned non-detached tasks, while borrowed handles and detached tasks keep their existing ownership rules. Aborting a pending run submission cancels a late admission even if it requested detached execution. Agent control does not implement another model or tool loop; it uses the existing 3-Stove Agent registry.

Packaged applications use the installed official AutoJs6 host's model and device brokers. Builder adds `org.autojs.permission.AGENT_RUNTIME`; the application still needs explicit `ai.agent.requestAccess()` consent in AutoJs6. The host binds access to package, UID, current signers and installation time, filters task queries by application and stops its tasks on revocation. Manage access in Plugin Center settings. Existing Agent tool/confirmation/budget rules remain, and no credentials are copied to the packaged app. `ai.agent.hasAccess()` only reads authorization. `ai.agent.close()` releases the facade; `ai.close()` also closes its owned ordinary Agent tasks. See Documentation `api/ai.md` and the host Agent batch report for full signatures and device evidence.
