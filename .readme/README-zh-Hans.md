<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>用于 AutoJs6 的 Node.js 26.13.0 原生运行时插件</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### 语言 (Languages)

******

当前 README.md 支持以下语言:

- 简体中文 [zh-Hans] # 当前
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### 简介

******

AutoJs6 Node.js Runtime 插件为 AutoJs6 提供内嵌 Node.js 26.13.0 原生运行时, 用于执行 Node.js 脚本和插件化运行时任务. 在 Android 17 及以上, 在 AutoJs6 插件中心开启此插件前需允许访问附近的设备. 也可在此插件的设置页面中管理本地网络权限. 未获授权时插件保持关闭, 自动启动将静默跳过. 此权限属于插件自身, 与 AutoJs6 的授权相互独立.

******

### 功能

******

- 提供 `nodejs` 插件服务, 插件 ID 为 `nodejs`, 引擎为 `nodejs`.
- 通过 `org.autojs.plugin.nodejs.RUNTIME` 为宿主提供同步脚本执行和运行时预热.
- 支持覆盖排队与执行全过程的脚本超时, 超时返回 `ERR_AUTOJS6_SCRIPT_TIMEOUT`; 未指定超时时仍可无限运行
- 全部 Node.js 内建模块按 Node 自身的 `module.builtinModules` 清单直接返回原生导出 (含 `dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` 等), 仅保留 `worker_threads`, `child_process`, `inspector` 与原生网络模块的请求级门禁 (1.6.0 起).
- 本地 Inspector 调试支持 Debug 和 Release, 由宿主显式请求启用, 使用 localhost 与 ADB 转发
- 支持 CommonJS/ESM 源码, 模块源码, 工作目录, 沙盒根目录, 环境变量, stdout/stderr 结果回传.
- 模块加载由 Node.js 自身的 CommonJS / ESM loader 承担 (`require`, `import()`, `import.meta`, `require(esm)`, package exports / imports 均为原生); 运行时只注册 `module.registerHooks` 提供 `autojs6:*` 运行时模块、宿主提供的模块源码与请求级 builtin 门禁 (1.6.0 起).
- 文件系统使用 Node.js 原生 fs 模块, 文件可达性完全由插件自身的 Android 权限决定; 运行时不再保留 `/proc`, `/sys`, `/dev` 等拒绝边界 (1.6.0 起).
- 执行宿主提供的 TypeScript 编译产物, 并可通过 provider v3 请求按需编译运行中创建的项目 `.ts`/`.mts`/`.cts`; 运行时类型剥离 fallback 与兼容开关已删除, direct raw dispatch 始终 fail-closed.
- 提供宿主能力代理与 live bridge, 可注入 `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` 等运行时模块.
- 附带 `sample/nodejs` 示例项目与 `docs/HOST-API.md` 宿主 API 能力清单.
- 插件信息, 使用说明, README 与 CHANGELOG 均支持西班牙语/法语/俄语/阿拉伯语/日语/韩语/英语/简体中文/香港繁体/台湾繁体.
- 附带多入口终端启动器 `libnodexe.so` 与 npm / corepack 资产, 通过 `NODE_CLI_*` manifest meta-data 声明, 使 AutoJs6 终端 (宿主 6.8.0+) 能在自身 uid 的 shell 中运行 `node`, `npm`, `npx`, `corepack`, `yarn` 与 `pnpm`.
- 插件设置页支持 1-8 个并行执行槽 (默认 2) 与排队上限 (默认不限), 超额脚本按 FIFO 等待, 设置调整保留已接受的任务, idleExitMs 可回收空闲运行进程
- 减少脚本启动时不必要的 Web API 初始化, 工作区与 Worker 默认启用 Node 原生可移植模块编译缓存, 缓存可跨工作区副本复用并由 Node 自动使变更源码失效
- Node.js Worker 与 Bun 的 database/sqlite API, 支持参数化查询, 事务和数据库持久化.
- Bun 与 Node.js Worker 的传感器采样及订阅 API, 支持取消和监听器自动释放.
- Bun, Node.js 及 Worker 的宿主 Shell API, 支持流式输入输出, Shizuku 授权与进程清理.

******

### 使用示例

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

将插件安装并在 AutoJs6 插件中心启用后, 以 `"nodejs";` 指令启动 Node.js 脚本. 更多示例位于 `sample/nodejs`.

******

### 快速上手

******

- **怎么装** — 从 [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) 下载对应 ABI 的 APK (不确定就选 `universal`) 并安装; 或本地构建 `.\gradlew.bat :app:assembleDebug` 后安装 `app/build/outputs/apk/debug/` 下的产物. 然后在 AutoJs6 的插件中心启用本插件. Android 11+ 如需访问共享存储, 还要在系统设置中为本插件授予“所有文件访问”; 未授予时出现 `EACCES` 属预期行为.
- **怎么跑** — 在 AutoJs6 编辑器中新建脚本, 首行写 `"nodejs";`, 其余按桌面 Node.js 写法编写 (支持 CommonJS/ESM/npm 纯 JS 包/网络内建模块), 点击运行即可. 运行中即时输出, 可随时手动停止. raw `.ts`/`.mts`/`.cts` 当前必须先由宿主编译为 JavaScript; 插件不内置 `tsc`.
- **出错了看哪里** — 脚本报错时控制台显示 JS 栈与一行错误码 (如 `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`); 更多细节用 `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin` 查看插件进程日志. 宿主 API 可用性以 `docs/HOST-API.md` 为准.

******

### 运行时资料

******

- 运行时槽位: `node26_13`.
- 插件 ID: `nodejs`, 引擎: `nodejs`.
- 运行时服务动作: `org.autojs.plugin.nodejs.RUNTIME`.
- 原生运行库: `libnode.so`, `libautojs6-node.so` 和 `libnodexe.so`.
- Intl: ICU 78 完整区域数据 (`--with-intl=full-icu`, 1.6.0 起; 1.5.1 至 1.5.7 为仅含英文数据的 small-icu); `Intl`, 区域格式化, 正则表达式的 Unicode 属性转义以及 Node 自身写到 stderr 的错误输出均与桌面版一致, 无需 `NODE_ICU_DATA`.
- Temporal: 2.0.0 起提供 Node.js 26 内置的 `Temporal` 全局对象, 可直接处理日期, 时间, 时区与日历, 不需要额外安装库.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`, 以及 `universal`.
- 文件系统: Node.js 原生 fs 模块, Android 权限允许范围内可访问任意设备路径, 运行时自身不保留拒绝边界.
- TypeScript: 接受宿主编译产物, 映射预编译快照并可请求 provider v3 按需编译; 磁盘上的 raw TypeScript 模块经 Node 自身的类型剥离加载, 直接派发的 raw TypeScript 入口仍返回 `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: Node.js 原生 loader + `module.registerHooks`; live binding, 循环依赖, `import.meta`, `data:` URL 与 `require(esm)` 与桌面一致.
- 能力: 同步脚本执行, bundle transport, 原生内嵌运行时, 宿主能力代理, host capability live bridge.
- 文件流、gzip/deflate/Brotli 压缩流和基础 VM 执行正式化; 显式启用的 Inspector (Debug/Release) 在 localhost 范围内正式支持.
- 嵌入执行不再输出 ExperimentalWarning 提示, 保留 warning 事件、普通警告、弃用警告和错误; Node 上游 API 稳定性与终端默认行为不变.
- 原生 Worker 支持嵌套, MessagePort API, stdio, argv, execArgv 与预加载继承; 删除插件自设的 Worker 数量和启动时限, 请求 resourceLimits 仅作可覆盖的默认值, WorkerPool 默认不限制排队数量或任务时长; Inspector 会话遵循执行请求与当前构建支持
- 主脚本与 Worker 可通过 Node 加载 Android native addon, process.dlopen 与 .node 扩展恢复原生行为, 不设插件自有签名或哈希白名单; native-addon 示例提供三 ABI 的 16 KB 对齐 Node-API 产物和离线 NDK/CMake 构建; 错 ABI 或损坏二进制返回 ERR_DLOPEN_FAILED 等 Node 错误, 设备端不随包提供 NDK 或 Python
- Inspector 在宿主显式允许后支持 Debug 和 Release 构建; inspector 与 inspector/promises 保留 Node 原生模块对象, 主脚本和 Worker 可使用 Session, 监听仅绑定 127.0.0.1 且不支持阻塞等待; 未开启时 url() 返回 undefined, 激活和 Session 创建保持关闭
- package_manager 的 install/update/remove 支持 npm 包规格, 在工作区调用随包 npm; npm.cli/exec/runScript/pack 使用真实命令行, registry/代理/生命周期选项遵循 npm 与项目 .npmrc, 输出流式回传并保留 npm 错误码; CLI 资产仅在首次调用时准备, 对象请求保留原宿主本地库契约
- Node.js 24 版本线: 插件 1.x (Node.js 24.21.0) 的源码在 `release/1.x` 分支. 项目已停止维护, 1.x 与 2.x 都不再更新.

******

### 发行历史

******

# v2.2.0

###### 2026/12/03

* `新增` Node.js 与 Worker 的 camera 模块与 AutoJs6 脚本一致 (需要 3-Prism Camera 1.0.0 或以上与 AutoJs6 6.8.1 或以上): 列出镜头, 拍照, 打开会话后逐帧分析画面并控制闪光灯, 变焦, 曝光与对焦, 结果以 Promise 返回; 每一帧在回调结束后自动回收, 处理不过来时新帧替换旧帧并计入丢帧数; 只需声明新增的 camera 能力, 帧与照片都不需要 image 能力 (照片用 camera.recycle 回收); camera-frames 示例演示逐帧分析与拍照
* `新增` 相机会话关闭时 close 事件给出原因 (script, host, pluginUi, cameraDisconnected, policy, error); 用户在 3-Prism Camera 的界面接管相机 (pluginUi) 时本次执行随之结束, 与 AutoJs6 脚本相同
* `新增` Node.js 与 Worker 的 video / audio 模块与 AutoJs6 脚本一致 (需要 AutoJs6 6.8.1 或以上, 剪辑与转换等加工另需 3-Slate Studio): 录屏与录音, 媒体信息, 裁剪, 拼接, 变速, 转码, 抽帧, 转 GIF, 混音与字幕等方法及其 Async 形态均以 Promise 返回, 选项中的 onProgress 接收进度, onStop 在录制结束后执行; 能力声明与 AutoJs6 脚本相同: 加工需要 media, 录屏需要 screen_capture (录声音另需 media 与 media.recording), 录音需要 media 与 media.recording
* `新增` Node.js 与 Worker 的 speech.prepare / prepareAsync / release 与 speech.resident 与 AutoJs6 脚本一致 (需要 AutoJs6 6.8.1 或以上, 以及支持提前加载与常驻唤醒的 3-Macaw Speech): prepare 提前加载语音引擎, 加 keepLoaded 时脚本结束后仍保持加载, release 归还保持加载的引擎; speech.resident 读写常驻唤醒词及其动作, 开关常驻唤醒, on('hit') 接收命中; 结果均以 Promise 返回, 插件或 AutoJs6 不支持时以 FEATURE_UNAVAILABLE 拒绝, speech.resident.enabled 此时为 false
* `新增` Node.js 与 Worker 的 pdf 模块与 AutoJs6 脚本一致 (需要 3-Paper PDF 1.0.0 或以上与 AutoJs6 6.8.1 或以上): 读取信息, 文本, 目录与图片, 搜索, 把页面渲染为图片, 合并 (选项 displayNames 指定每个文件在目录中的标题), 拆分, 提取, 删除, 重排与旋转页面, 由图片, 文本或 HTML 生成 PDF, 加密与解密, 打开文档与查看器等方法及其 Async 形态均以 Promise 返回, 可用 cancel(), 选项中的 signal (AbortSignal) 或 timeoutMs (毫秒) 取消, signal 与 timeoutMs 同时给出时先到者生效, 选项中的 onProgress 接收进度; text 返回 {texts, pages, sources}, outline 返回的目录数组另带 truncated, 目录太大而只返回了前面一部分时为 true, render 默认写入 PNG 文件, encoding 为 'base64' 时返回 Base64, 写文件的结果在 warnings (英文提示) 旁另带 warningCodes, 每条提示对应一个固定代码, 便于按代码显示自己的文字 (需要 3-Paper PDF 1.1.0, 更早的版本为 null); 能力声明与 AutoJs6 脚本相同: 读取需要 files, 写文件另需 files.write, OCR 另需 ocr, 查看器需要 files 与 ui
* `新增` pdf 模块新增与 AutoJs6 脚本一致的表单读取与填写 (forms, fillForm), 水印 (watermark), 页眉页脚与页码 (stamp), 添加文本层 (addTextLayer), 压缩 (compress), 修改文档信息 (setInfo) 与目录 (setOutline), 生成可搜索 PDF (makeSearchable) 等方法及其 Async 形态, 打开的文档也可以使用 (需要 3-Paper PDF 1.1.0 或以上, 插件为 1.0.0 时以 UNSUPPORTED 拒绝并提示升级); 除 forms 只需 files 外, 这些方法另需 files.write, makeSearchable 还需 ocr; fillForm 的 values 中名为 signal 或 timeoutMs 的字段按表单字段填写, 不作为取消选项
* `新增` pdf 模块的参数超过 32 KiB 时自动经插件的私有临时文件交给 AutoJs6, 可以写回很长的目录或用长文本生成 PDF, 参数最多约 16 MiB, 超出时报错并写明上限 (需要 AutoJs6 6.8.1 或以上)
* `新增` Node.js 与 Worker 的 xlsx 模块与 AutoJs6 脚本一致 (需要 3-Tally Sheet 1.0.0 或以上与 AutoJs6 6.8.1 或以上): 读写 xlsx, xls, csv 与 tsv 表格, 追加行, 转换格式, 合并, 拆分与去重, 加密与解密, 打开工作簿编辑单元格, 样式, 合并单元格, 条件格式与数据有效性, 流式写入大表, 打开表格查看器等方法及其 Async 形态均以 Promise 返回, 可用 cancel() 取消, 选项中的 onProgress 接收进度; sheet.eachRow 可传入回调逐块处理行, 也可用 for await 逐块读取, 日期以 Date 读写; 能力声明与 AutoJs6 脚本相同: 读取需要 files, 写文件另需 files.write, 查看器需要 files 与 ui
* `新增` xlsx 的工作表与 AutoJs6 脚本一样有 index, rows, cols 与 dimension 实时属性, 每次读取都以 Promise 返回当前数值; 表格查看器会话具有与 AutoJs6 脚本相同的事件成员 (emit, emitSticky, prependListener, listeners, setMaxListeners 等); 流式写入时未等待的调用也按脚本中的顺序执行, 某次发送失败或被 cancel() 取消后只再发出插件尚未接收的行, 不会重复写出
* `新增` xlsx 模块新增与 AutoJs6 脚本一致的模板填充 (fill), 表格转图片 (renderImage, 打开的工作表也可以使用), 工作表图表的添加, 读取, 修改与删除 (addChart, charts, updateChart, removeChart) 以及流式写入时添加图表 (writer.addChart) 等方法及其 Async 形态 (需要 3-Tally Sheet 1.1.0 或以上, 插件为 1.0.x 时以 UNSUPPORTED 拒绝并提示升级); renderImage 不给输出路径时返回与 images 模块相同的图片, 用 images.recycle 回收; fill, renderImage 与 writer.addChart 另需 files.write, 工作表上的图表方法只需 files; 使用 3-Tally Sheet 1.1.0 时也可以读写 ods 表格 (流式写入除外)
* `新增` xlsx 的 XlsxError 与 AutoJs6 脚本一样在已知时带有 cause, sheet 与 ref 属性; renderImage 超出单张图片的上限而以 LIMIT_EXCEEDED 拒绝时, maxScale 属性给出能放下的最大 scale
* `新增` xlsx.fill 方法支持 format 选项参数, 用于指定输出格式 (xlsx, xlsm, xls 或 ods), 优先于输出路径的扩展名
* `新增` Node.js 脚本可由 3-Probe Debugger 以等待调试器的方式启动 (需要 3-Probe Debugger 1.0.0 或以上与 AutoJs6 6.8.1 或以上): 调试端口只监听本机 127.0.0.1, 端口为 0 时自动分配空闲端口, 同时调试两个脚本时各用各的端口; 调试器连上之前脚本不会开始运行, 可以停在第一行代码 (与 Node 的 --inspect-brk 相同), 启动前设好的断点也能命中; 等不到调试器时, 可选择到时报错结束或照常运行
* `修复` 脚本经 process.binding('inspector') 能在 127.0.0.1 以外的网络地址监听调试端口, waitForDebugger 会让脚本一直卡住, callAndPauseOnStart 传错参数会让进程崩溃的问题
* `优化` video / audio 的 TypeScript 声明逐项对照 3-Slate Studio 的选项: 每个方法的选项, 返回值与时间线 (compose) 的字段都有确切类型, 编辑器能提示并检查; 插件不支持的写法 (frames 的 webp 格式, frame / thumbnail 的 height, toGif 的 dither 字符串) 不再出现在声明中, flip 可取 both; video.record 不指定尺寸时按设备的 H.264 编码器能力取默认尺寸
* `优化` images.getScreenCaptureOptions 的 TypeScript 声明增加 shared 与 participants 属性 (需要 AutoJs6 6.8.1 或以上), 分别表示本次执行是否与其他脚本, 执行或网页共用屏幕捕获会话, 以及会话当前的参与者数
* `优化` speech 的 TypeScript 声明补上 3-Macaw Speech 1.7.0 的新选项与字段 (需要 AutoJs6 6.8.1 或以上): 识别, listen 与 wake 的 thenListen 的 timestamps 选项及结果中带时间的逐字结果 words, wake 的 autoYield (别的应用录音时让出麦克风), speech.resident.set 的 autoYield 与 get 返回的 paused / autoYield, 错误码 MICROPHONE_BUSY, 以及功能名 speechTimestamps, speechPause 与 speechAutoYield; 暂停与恢复唤醒只在 AutoJs6 脚本中提供, Node.js 中没有对应成员
* `优化` 在 AutoJs6 6.8.1 或以上生成的打包应用中, gallery, camera, terminal, installer, plugins.tools 与 yolo 模块不可用 (这些模块只在 AutoJs6 中提供), Node.js 与 Worker 的表现与 AutoJs6 脚本一致: isAvailable 返回 false, terminal.state 返回 'unavailable', installer.status 返回 {available: false, reason}, installer.authorizer.available 与 plugins.tools.list / providers 返回空数组, 其余方法以 PACKAGED_APP_UNAVAILABLE 拒绝, 与设备上是否安装了对应插件无关
* `优化` 在 AutoJs6 6.8.1 或以上生成的打包应用中, video / audio 模块只能录制, files.batchRename 只保留历史成员 (加工与改名需要的插件只在 AutoJs6 中使用), Node.js 与 Worker 的表现与 AutoJs6 脚本一致: video / audio 的 isAvailable 返回 false, cancelAll 返回 0, files.batchRename.isAvailable 返回 false, history 返回空数组, deleteHistory 返回 false, clearHistory 返回 0, undo 以 UNDO_UNAVAILABLE 拒绝, 其余方法以 PACKAGED_APP_UNAVAILABLE 拒绝, 与设备上是否安装了对应插件无关
* `优化` 从源码构建插件不再需要 Git LFS, Node.js 运行库 libnode.so 在构建时从 GitHub Release 下载并校验
* `优化` 指向 autojs6.com 的链接改为 GitHub 上的地址 (该域名将于 2027 年 3 月到期)

# v2.1.0

###### 2026/11/01

* `新增` Node.js 与 Worker 的 ui, floaty, web, compose, terminal, toast 模块及 console 的窗口控制, rawInput / input 与 AutoJs6 脚本一致, 界面在 AutoJs6 中显示, 结果以 Promise 返回; 使用 terminal 需要声明新增的 terminal 能力
* `新增` Node.js 与 Worker 的 automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, 全局选择器函数与 events 的按键, 触摸监听与 AutoJs6 脚本一致, 动作与查询以 Promise 返回; 控制无障碍服务, 按键拦截, 触摸监听和 yolo 需要分别声明新增的 accessibility.service, events.key.intercept, events.touch 和 yolo 能力
* `新增` Node.js 与 Worker 的 colors.theme, gallery (需要 3-Maple Image), files.batchRename (需要 Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage 和 speech.tag; 前三项需要分别声明新增的 theme, gallery 和 batch_rename 能力, 默认关闭; 独立签名的打包应用调用不到 3-Maple Image 与 Batch Rename
* `新增` Flow 对象的 await() 和 sync(timeout), 两者都返回 Promise, 不会阻塞脚本线程, 写作 await chain.sync(); 超过 timeout (毫秒) 时以 TIMEOUT 错误拒绝, 流程继续运行, 与 AutoJs6 脚本相同
* `修复` terminal 会话的 waitFor 之后紧跟 write 时, 回显很快的输出可能被 waitFor 错过而超时的问题
* `修复` 项目没有 package.json 时 new Worker(__filename) 抛出 SyntaxError 的问题
* `修复` files.open, files.toFile 和 zip 的相对路径没有按脚本所在目录解析, 找不到脚本旁边的文件的问题
* `修复` Color 对象的方法出错时报错类型与 colors 模块不一致的问题
* `优化` files 模块读写共享存储被系统拒绝 (EACCES / EPERM) 时, AutoJs6 提示一次并可跳转到系统设置为 Node.js Runtime 授权 (Android 11 起是 "所有文件访问权限", 更早是 "存储"), 未捕获的 fs 错误同样提示; 每次执行最多一次, 错误本身不变
* `优化` process.exit() 之后已排的 setTimeout, setInterval 和 setImmediate 不再运行, 与原生 Node.js 一致
* `优化` sysprops.getInt / getBoolean 在属性不存在时返回 null, timers.setIntervalExt 返回数字 id, 任务函数的选项可传 null, 与 AutoJs6 脚本一致
* `优化` ocr 的结果带有只读的 extras 对象, 选项声明补全 useOpenCL, mergeLine 等识别选项
* `优化` speech.models.list 的类型声明补全 updateAvailable 和 latestVersionCode, 可据此判断已安装的模型有没有新版本 (需要 3-Macaw Speech 1.4.0 或以上)

# v2.0.0

###### 2026/10/30

* `提示` 插件 2.0.0 起使用 Node.js 26, 移除了 Node.js 24 中已弃用的部分接口 (例如 SlowBuffer, fs.rmdir 的 recursive 选项, fs.F_OK 等常量, assert.CallTracker 和 node:_stream_wrap), 依赖它们的脚本需要改写; 需要继续使用 Node.js 24 时可以卸载 2.x 后安装 1.x 版本 (项目已停止维护, 1.x 与 2.x 都不再更新)
* `提示` 直接调用 V8 接口编译的 native addon (.node) 需要针对 Node.js 26 重新编译, 基于 Node-API 的扩展不受影响
* `新增` Node.js 26 内置的 Temporal 全局对象, 可直接处理日期, 时间, 时区与日历, 不需要额外安装库
* `新增` Node.js 与 Worker 的 app, shell 和 shizuku 模块与 AutoJs6 脚本一致, 包括分身应用的启动, 卸载与停止, 命令按 Shizuku, root, 普通 shell 的顺序选择可用的方式执行, 结果以 Promise 返回
* `新增` Node.js 与 Worker 的系统信息模块与 AutoJs6 脚本一致: autojs, installer, memory, settings, sysprops, power_manager 和 autojs6:system (setScreenMetrics 同时缩放无障碍点击与手势坐标), 以及通知开关与渠道, dialogs.build, engines 列出与停止宿主中的脚本, plugins.extend 与 plugins.tools
* `新增` Node.js 与 Worker 的 device, sensors 和 media 模块与 AutoJs6 脚本一致: 设备型号, 屏幕与厂商判断, 振动与保持亮屏的完整用法, 传感器事件, 音乐播放与媒体扫描; 读取设备标识需要声明新增的 device.identifiers 能力
* `新增` Node.js 与 Worker 的 colors/Color, files, zip, mime 和计时记录器与 AutoJs6 脚本一致; 可通过 autojs6:global 使用 dayjs, pangu.js, cheerio 和 banana-i18n, Worker 中的 axios 请求交给主线程执行
* `修复` rhino.install() 装入的 Packages / java / android 代理在读取静态字段, 调用 describe(), 调用静态方法或用 new 创建对象时报错的问题
* `修复` shell.exec 执行很快结束的命令时偶尔以 ERR_STREAM_DESTROYED 错误失败的问题
* `优化` Node.js 26 不再自带 corepack, 插件继续随包提供 corepack 0.36.0, 终端用法不变
* `优化` worker_threads 模块的 TypeScript 声明补充 WorkerPool 的选项, 取消, 超时与诊断, 不安装 @types/node 也有类型提示
* `优化` Node.js 运行库改用 NDK r29 构建, 三个 ABI 继续保持 16 KB 内存页对齐; 发布验收脚本可运行完整设备回归, 输出 JSON 报告并测量冷启动耗时
* `依赖` 升级 Node.js 版本 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3), 三个 ABI 均从源码构建
* `依赖` 升级 npm 版本 11.19.0 -> 11.20.0

##### 更多发行历史可参阅

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-zh-Hans.md)

******

### 构建

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release 构建:

```powershell
.\gradlew.bat :app:assembleRelease
```

构建参数来自 `version.properties`, 当前最低 SDK 为 24, 目标 SDK 为 37.

Node.js 运行库 `libnode.so` (每个 ABI 一个) 不在 Git 仓库中, 以 gzip 压缩包 (`.so.gz`) 发布在 GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), 压缩包与解压后文件的文件名, 大小与 SHA-256 记录在 `app/libnode.lock.json`.

- 自动下载: 构建原生代码之前, Gradle 任务 `:app:prepareNodeLibraries` 核对 `app/src/main/jniLibs/<abi>/libnode.so`, 文件缺失或 SHA-256 不符时从上述 Release 下载压缩包, 校验后解压并再次校验, 校验失败则构建失败; 文件相符时不联网.
- 手动放置: 无法在构建时联网的环境, 可以先从上述 Release 下载对应 ABI 的 `.so.gz` 文件, 解压后改名为 `libnode.so` 放到 `app/src/main/jniLibs/<abi>/`, 构建时同样会校验.
- 其他下载地址: 用 Gradle 属性 `-Pautojs6.libnode.baseUrl=<地址>` 或环境变量 `AUTOJS6_LIBNODE_BASE_URL` 指定存放这些压缩包的目录, 支持 `https://`, `http://` 与 `file:///` 地址, 文件名与 Release 中的相同.

******

### 资源结构

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` 提供插件描述本地化; `plugin_instruction.md` 提供宿主侧展示的插件使用说明. README 与 CHANGELOG 由 `.python/generate_markdown.py` 根据 JSON 源文件生成.

******

### 相关链接

******

- AutoJs6 文档: https://supermonster003.github.io/AutoJs6-Documentation
- Node.js 官方项目: https://github.com/nodejs/node
- Node.js 运行时构建计划: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
