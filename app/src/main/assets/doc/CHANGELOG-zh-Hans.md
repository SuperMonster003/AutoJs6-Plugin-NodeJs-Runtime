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

# v1.32.0

###### 2026/10/29

* `新增` Node.js/Bun/Worker 的 ai.agent 任务控制与事件, 注册脚本上下文和结果回传, 以及打包应用的独立授权
* `新增` Node.js 与 Worker 的 util, species, s13n, fmt/cvt 和 jsox 工具模块及全局数据函数, 与 AutoJs6 脚本一致, 以 autojs6:util 等模块名引入
* `修复` chooseFiles() 之后立即调用 web.cancelFileChooser() 时文件选择器可能没有关闭的问题
* `优化` jsox 与字节单位换算的结果和报错改为与 AutoJs6 脚本一致, jsox.extend/extendAll 直接扩展当前线程的 Math, Array 和 Number

# v1.31.0

###### 2026/10/22

* `新增` Node.js, Bun 和 Worker 的 AI 文本生成, 流式结果, 模型目录与持久会话, 支持取消及 3-Stone AI 对打包应用的逐应用授权

# v1.30.0

###### 2026/10/21

* `新增` Node.js, Bun 与 Worker 的 Flow within/scope 范围继承, 罗盘导航和结果投影, 以及 press/swipe/gesture/gestures 手势重载

# v1.29.0

###### 2026/10/21

* `新增` Node.js, Bun 及 Worker 的 Flow 高级点击, 滚动, 输入, 列表采集与真实事件等待, 支持监听就绪, 快照校验和取消

# v1.28.0

###### 2026/10/21

* `新增` Node.js, Bun 及 Worker 的 flow 异步链与条件/稳定性等待, 支持分支取消, 单步骤重试及宿主界面快照

# v1.27.0

###### 2026/10/21

* `新增` Node.js/Worker: 邮件账户连接, 邮件操作, 附件与邮箱监听, 支持取消及 Worker 退出清理

# v1.26.0

###### 2026/10/21

* `新增` Node.js/Worker: EPUB 书籍读取, 资源导出, 搜索及带事件的阅读器会话

# v1.25.0

###### 2026/10/20

* `新增` Node.js/Bun/Worker 的 speech 语音识别与模型管理接口, 支持 WAV/PCM, 听写与唤醒会话, 模型安装/导入, 语音合成和取消清理

# v1.24.0

###### 2026/10/20

* `新增` Node.js/Bun/Worker 的文字转语音接口, 支持引擎与音色查询, 朗读, 静音任务, 音频文件合成和任务事件

# v1.23.0

###### 2026/10/20

* `新增` Node.js/Bun/Worker 的 Java 回调代理, 子类生成和 JAR/DEX 加载, 支持 Promise 返回值, 父类调用及执行结束清理

# v1.22.0

###### 2026/10/20

* `新增` Node.js/Bun/Worker 的 Java/Android 对象互操作, 支持公开构造器和成员, 数组, 精确 long 值, 显式重载及应用 Context 句柄
* `修复` Node.js 宿主模块包含 java.new 等保留字成员时 ESM 导入失败的问题

# v1.21.0

###### 2026/10/19

* `新增` Node.js/Bun 的 Android 对象辅助接口及 Worker 封装, 支持 Paint, ColorStateList, 主题色和 FileProvider URI
* `新增` Node.js/Bun 的持久日历与 IntentTask API, 支持每日, 每周, 每月, 每年, 一次性, 倒计时和广播任务

# v1.20.0

###### 2026/10/19

* `新增` Bun 与 Node.js Worker 的设备控制和对话框 API, 支持亮度, 音量和独立窗口清理

# v1.19.0

###### 2026/10/19

* `新增` Bun 与 Node.js Worker 的宿主事件和通知 API, 支持独立订阅与通知清理

# v1.18.0

###### 2026/10/19

* `新增` Bun, Node.js 及 Worker 的宿主 Shell API, 支持流式输入输出, Shizuku 授权与进程清理

# v1.17.0

###### 2026/10/19

* `新增` Bun 与 Node.js Worker 的传感器采样及订阅 API, 支持取消和监听器自动释放
* `修复` 传感器单次采样取消, 轮询失败及宿主销毁时排队注册可能遗留监听器的问题

# v1.16.0

###### 2026/10/19

* `新增` Node.js Worker 与 Bun 的 database/sqlite API, 支持参数化查询, 事务和数据库持久化
* `修复` database/sqlite.open 的对象参数忽略 timeoutMs/signal, 并将空对象当作有效数据库名称的问题

# v1.15.0

###### 2026/10/18

* `新增` Node.js/Bun 的 WebView 屏幕共享适配, 前台服务后台录音及原生后台摄像头录像, 包括 Node Worker 封装

# v1.14.0

###### 2026/10/18

* `新增` WebView getUserMedia/MediaRecorder 流式音视频, 支持等待网页 Promise, 显式申请 Android 媒体权限及 Worker 生命周期管理

# v1.13.0

###### 2026/10/18

* `新增` Node.js/Worker: WebView 视频拍摄与前台 AAC/M4A 录音, 支持媒体参数, 可配置选择等待时限和临时文件清理

# v1.12.0

###### 2026/10/18

* `新增` Node.js/Worker: WebView 完整照片拍摄, 保存和目录选择, 文档字节读取, blob/data 分块下载及所选位置输出

# v1.11.0

###### 2026/10/18

* `新增` Node.js/Worker: WebView HTTP(S) 下载, 系统文件选择及异步 WebViewClient/WebChromeClient 回调, 支持原生导航和资源规则

# v1.10.0

###### 2026/10/18

* `新增` Node.js/Worker: WebView 页面加载与 JavaScript 返回值, Drawer 侧栏, Toolbar 导航与菜单, ViewPager 页面及异步原生事件

# v1.9.0

###### 2026/10/18

* `新增` Node.js 支持常用 XML 表单与布局组件及原生 View 异步属性代理, 包含顺序赋值, 错误恢复与 Worker 调用

# v1.8.0

###### 2026/10/18

* `新增` Node.js 支持执行所属 View 句柄, 异步 AndroidView 工厂与 XML Compose 容器挂载, 同步支持 Worker 清理及打包应用

# v1.7.0

###### 2026/10/18

* `新增` Node.js 项目和脚本可打包为独立签名的应用, 运行时调用外部 Node.js Runtime 插件, 插件不可用时显示安装引导
* `新增` screen_metrics 和 autojs6:compat 提供基于当前屏幕的异步 cX/cY/cXy/cYx 及每次执行独立的换算基数, 并补充覆盖检查和 ESM 样例
* `新增` Node.js 和 Bun 支持异步 OpenCC 转换及常用图像编解码, 像素读取, 变换和颜色查找; Bun 图像文件访问独立授权
* `新增` Node.js Worker 支持通过父运行时调用 OpenCC 与图像模块, 包含 CJS, ESM, 嵌套 Worker 和图像二进制传输
* `新增` Node.js Worker 支持 pinyin, pinyin4j, 控制台窗口和坐标换算, 共享父执行状态并保留原生输出流
* `新增` Node.js 主线程与 Worker 支持 H.264 MP4 录屏, 麦克风/播放/混合 AAC 音频, 录制期间并行截图及 Worker 未保存录屏清理
* `新增` Node.js images 支持高级滤镜, 颜色空间转换, 多点找色, 圆检测, 相似度指标及 URL 载入
* `新增` Node.js images 支持 SIFT/ORB 特征提取与匹配, 返回场景坐标和 ObjectFrame 几何信息, 并管理执行内的 Mat/特征句柄
* `新增` Node.js images 支持 PNG 量化和压缩, 提供质量/内存度量, 二进制结果及文件描述符输出
* `新增` Node.js UI 与 Compose 支持原生布局, 数据组件, 响应式状态及窗口事件, 提供独立授权与窗口自动清理
* `修复` Pinyin/Pinyin4j 改为异步调用真实宿主插件, 移除小字典替代实现; Android 控制台操作通过宿主执行并返回 Promise; 补齐无障碍手势和 input_observer 类型声明
* `修复` Node.js images.captureScreen 将授权选项误传给截图处理入口, 导致普通截图和录制期间截图被拒绝的问题
* `依赖` 为 Node.js 24.21.0 Android 运行时回补 OpenSSL 3.5.9 安全修复

# v1.6.0

###### 2026/10/09

* `新增` 插件设置页支持 1-8 个并行执行槽 (默认 2) 与排队上限 (默认不限), 超额脚本按 FIFO 等待, 设置调整保留已接受的任务, idleExitMs 可回收空闲运行进程
* `修复` 项目向导不再将已支持的原生依赖, npm 安装脚本, package exports 和 Inspector 误判为不可用, 保留宿主权限声明检查
* `优化` fs, fs/promises 及 node:sqlite 模块改为直接使用 Node.js 原生实现, 移除运行时自设的 /proc, /sys, /dev 拒绝边界与路径校验包装层, 文件可达性完全由 Android 权限决定, 异步文件 API 经 libuv 线程池执行而不再阻塞事件循环, 路径错误返回 Node.js 原生错误码 (ERR_AUTOJS6_FS_NUL_BYTE, ERR_AUTOJS6_FS_PATH_ESCAPE, ERR_AUTOJS6_FS_SCOPED_PATH 及 ERR_AUTOJS6_SQLITE_FILE_OPERATION_UNSUPPORTED 不再由文件及数据库操作产生)
* `优化` process.cwd 与 process.chdir 改为 Node.js 原生行为, 脚本执行开始时以原生 chdir 进入工作目录, 相对路径由 Node.js 自行解析
* `优化` node:sqlite 的 ATTACH (含绑定参数及表达式形式的文件名), VACUUM INTO, 目录 PRAGMA 及 setAuthorizer 均为 SQLite 原生行为, enableLoadExtension 与 allowExtension 遵循 Node.js 原生状态检查
* `优化` Node.js 运行库改用完整 ICU 数据构建 (--with-intl=full-icu), Intl 及各区域的格式化行为与桌面版 Node.js 一致, 不再需要 NODE_ICU_DATA
* `优化` crypto.createPrivateKey 及签名 API 支持 file: URL 形式的 OpenSSL STORE 密钥输入 (移除 Android 构建中的禁用补丁)
* `优化` 全部 Node.js 内建模块 (含 cluster, domain, repl, trace_events, wasi, constants, node:sea 等) 按 Node 自身的 module.builtinModules 清单直接返回原生导出, require, require.resolve, import, process.getBuiltinModule 与 module.isBuiltin 行为与桌面版一致, 仅保留 worker_threads, child_process, inspector 及原生网络模块的请求级门禁; node:wasi 随 /proc 边界的删除一并放开 (trace_events 在当前未启用 tracing 的运行库中与 Node 一样抛出 ERR_TRACE_EVENTS_UNAVAILABLE)
* `优化` process 仅保留 exit 的生命周期映射; dlopen, abort, kill, umask, binding, report, features 及 POSIX 身份调用使用 Node 原生实现; os 为原生模块, homedir 与 tmpdir 遵循 HOME/TMPDIR, userInfo 返回 Android 应用用户
* `优化` 插件信息 (INFO) 与运行时诊断的 supportedAbis 改为读取构建期写入清单的 org.autojs.plugin.contract.SUPPORTED_ABIS meta-data (需要 AutoJs6-Gradle-Platform-Versions 1.9.0 起的 nativeAlignment 插件), 表示插件构建支持的全部 ABI 而非已安装分包; meta-data 缺失时回退为已安装包内实际打包的 ABI, 手写的 ABI 常量已删除
* `优化` 模块加载改为 Node.js 原生 CommonJS / ESM loader: require, require.resolve, require.cache, require.extensions, Module._resolveFilename, module.register, import(), import.meta 与 require(esm) 全部为 Node 原生行为, 入口按 Node 主模块方式运行 (require.main === module, __filename / process.argv[1] 为 realpath); 运行时只注册 module.registerHooks 提供 autojs6:* 运行时模块与兼容 shim (autojs6: scheme, 同名 npm 包仍优先于 shim)、请求级 builtin 门禁、请求随附 / provider 物化 / TypeScript 快照的模块源码与入口内联源码; vm.SourceTextModule 自管 linker, 自定义 resolver, 动态 import 改写与 eval / Function 守卫全部移除, esmEnabled / dynamicImportEnabled 请求键不再起作用
* `优化` 原生 Worker 支持嵌套, MessagePort API, stdio, argv, execArgv 与预加载继承; 删除插件自设的 Worker 数量和启动时限, 请求 resourceLimits 仅作可覆盖的默认值, WorkerPool 默认不限制排队数量或任务时长; Inspector 会话遵循执行请求与当前构建支持
* `优化` Worker 与嵌套 Worker 可通过父线程 MessagePort 使用 autojs6:bridge.callAutoJs, 复用宿主 broker 的权限检查, 错误, 超时与取消; worker-host-bridge 示例演示读取真实宿主设备信息, 并提供桥 API 的 TypeScript 声明
* `优化` 原始 .ts / .mts / .cts 入口与导入模块仍须由宿主 Compiler 编译为 JavaScript; 保留快照映射与 provider v3 按需编译。模块加载失败使用 Node 原生错误码, 原 AutoJs6 ESM 与动态导入错误码退役。
* `优化` 主脚本与 Worker 可通过 Node 加载 Android native addon, process.dlopen 与 .node 扩展恢复原生行为, 不设插件自有签名或哈希白名单; native-addon 示例提供三 ABI 的 16 KB 对齐 Node-API 产物和离线 NDK/CMake 构建; 错 ABI 或损坏二进制返回 ERR_DLOPEN_FAILED 等 Node 错误, 设备端不随包提供 NDK 或 Python
* `优化` Inspector 在宿主显式允许后支持 Debug 和 Release 构建; inspector 与 inspector/promises 保留 Node 原生模块对象, 主脚本和 Worker 可使用 Session, 监听仅绑定 127.0.0.1 且不支持阻塞等待; 未开启时 url() 返回 undefined, 激活和 Session 创建保持关闭
* `优化` package_manager 的 install/update/remove 支持 npm 包规格, 在工作区调用随包 npm; npm.cli/exec/runScript/pack 使用真实命令行, registry/代理/生命周期选项遵循 npm 与项目 .npmrc, 输出流式回传并保留 npm 错误码; CLI 资产仅在首次调用时准备, 对象请求保留原宿主本地库契约
* `优化` 减少脚本启动时不必要的 Web API 初始化, 工作区与 Worker 默认启用 Node 原生可移植模块编译缓存, 缓存可跨工作区副本复用并由 Node 自动使变更源码失效
* `优化` 运行时能力元数据按实际行为表述, 清除临时状态标记; UI 等依赖宿主的样例明确所需提供方, 移除未规划的插件市场和更新渠道字段

# v1.5.7

###### 2026/10/05

* `优化` 插件中心图标采用统一工作台调整后的尺寸, 位置, 亮暗图稿与圆形底色, 保留可重建原稿和参数
* `优化` Android 系统应用信息图标与图标工作台共用图稿和亮暗底色, 保留插件中心透明图稿及现有启动器选项

# v1.5.6

###### 2026/09/19

* `新增` Node.js 致命错误支持生成诊断报告, 失败结果及 getRuntimeInfo 可读取崩溃原因, 堆用量, 调用栈和报告路径, maxOldGenerationSizeMb 选项支持设置单次执行的 V8 老生代堆上限
* `修复` require 加载大型 CommonJS 模块时因扫描过程占用过多堆内存而崩溃的问题
* `修复` AGP 9.1 构建时的 SDK XML v4 解析警告, 以及 JVM 单元测试误触发 APK 原生库对齐检查的问题 (共享构建插件 1.8.3)

# v1.5.5

###### 2026/09/18

* `修复` runtimeInfo 中能力目录版本及摘要过期的问题, 改为从运行时资源读取
* `修复` Worker 的 eval 模式将代码字符串误当作文件路径的问题
* `优化` 能力目录按实际运行时更新, TypeScript 宿主编译标为稳定, 移除已废弃的类型剥离及未实现的执行模式
* `优化` autojs6:profile 诊断信息按实际能力更新, 明确文件权限, process, Worker, 进程池, WASI 及原生扩展的支持范围
* `优化` 完善 ESM, 动态导入, Wasm 及桌面兼容性示例, 对照测试改为实际执行, 移除仅打印元数据的依赖安装示例 (编译缓存示例标为不适用)
* `优化` require/import 及 Worker 支持绝对路径, 上级目录及 file: URL, 文件访问遵循 Android 权限 (node_modules 从工作区查找, /proc, /sys, /dev 仍不可访问)
* `优化` Worker 消息及文件监听遵循 Node.js 原生限制, 移除额外的消息大小, 排队数量, 监听器及事件频率限制
* `优化` Worker 中的 process.exit 仅结束当前线程, process.getBuiltinModule 按 Worker 模块白名单开放
* `优化` Worker 支持通过工作区 node_modules 解析包名, 包含 exports/main/index 及包自引用
* `优化` Worker 支持动态 import, 包含相对或绝对路径, file: URL, 工作区包, 允许的内置模块及 JSON 导入属性
* `优化` 实体按键及通知访问示例完成真机验收, host-events 示例标为稳定
* `优化` scheduled-node-task 示例支持显示生命周期策略及保留定时任务, 补充 scheduled 执行模式测试
* `优化` scheduled 执行模式完成宿主 WorkManager 验证, 能力目录标为可用
* `优化` media.play 支持返回可控制的播放会话, media_store 支持受权限约束的媒体库读写, 兼容层补充 playMusic 等 Rhino 别名 (需要配套宿主及相应媒体能力授权)
* `优化` 媒体播放及媒体库示例完成宿主集成验证并标为稳定, 发布 1.5.5 能力目录快照供宿主核对
* `优化` fs 的流选项, 递归监听, 复制过滤, glob, readableWebStream 及文件类型构造器遵循 Node.js 24 原生行为, 移除额外选项拦截
* `优化` 递归 readdir/opendir 移除 4096 条目上限, readlink/chmod/chown/utimes 支持绝对路径, 普通文件错误保留 Node.js 错误码 (仍执行路径安全检查)
* `优化` 移除运行时自设的模块大小及数量限制, CommonJS 入口路径及 fs.mkdtemp 的路径和编码行为与 Node.js 保持一致
* `优化` node:sqlite 通过原生授权回调校验 ATTACH/VACUUM INTO 的路径, 支持 file: URI 及空临时库, 保留 /proc, /sys, /dev 边界限制 (仍拒绝通过绑定参数或表达式指定 ATTACH 文件名)
* `优化` 宿主桥接调用超出并发窗口时按顺序排队, 图像句柄及网络连接配额统一由宿主控制, 移除运行时重复限制及对应策略字段
* `优化` 桥接 fetch/WebSocket/axios 的超时, 大小及队列限制统一由宿主控制, 运行时最多跟随 20 次重定向, policy 改用 limitsEnforcedBy 描述限制来源
* `优化` opendir 返回原生惰性 fs.Dir, 保留调用者的路径写法, rm/rmdir 移除额外根目录限制并遵循 Node.js 与 Android 行为 (仍检查 NUL 字节及路径越界)
* `优化` 模块传输预算采用宿主公布的限制, fetch 响应体支持文件描述符传输, 超大 Binder 回复立即返回 ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED (需要配套宿主)
* `优化` fetch 请求正文及 WebSocket 消息超过 256 KiB 时支持文件描述符传输, 大小由宿主策略限制 (需要宿主声明 bridgeRequestBinaryTransport=pfd)
* `优化` 桥接 fetch 的 Response.url 返回最终响应地址, 避免始终为空字符串
* `优化` Java 互操作统一采用宿主提供的类及成员白名单, 支持对象句柄, getStatic/describe 及成员异常回传
* `优化` npm 同名包优先规则仅用于 axios/colors/mime/nanoid/opencc/undici 等替代模块, 保留 AutoJs6 专用模块, 运行时模块裸名支持 ESM 导入, Packages 代理支持 getStatic/describe
* `优化` 运行时进程异常退出时回报系统记录的低内存或原生崩溃原因, 结果附带 slotExit, getRuntimeInfo 提供 lastSlotExit (需要 Android 11+, 低版本提示原因不可用)

# v1.5.4

###### 2026/09/17

* `修复` 嵌入执行输出多余 ExperimentalWarning 提示的问题, 保留警告事件, 普通警告, 弃用警告及错误 (不改变终端行为)
* `优化` 文件流, gzip/deflate/Brotli 压缩流及基础 VM 执行转为正式支持, Debug Inspector 支持显式启用且仅监听 localhost

# v1.5.3

###### 2026/09/16

* `优化` Android 17 本地网络授权移至插件中心启用流程及插件设置, 移除启动器授权页面 (未授权时保持关闭并跳过自动启动)
* `优化` 适配 Android 17 (SDK 37), 提供插件独立的本地网络权限控制及恢复引导

# v1.5.2

###### 2026/09/15

* `优化` compileSdk 升级至 37 (Android 17), targetSdk 保持 36

# v1.5.1

###### 2026/09/15

* `修复` Node.js 致命错误及警告仅写入 logcat, 导致终端静默退出的问题
* `优化` Node.js 启用 small-icu, 支持 Intl 及正则 Unicode 属性转义, corepack 可运行 pnpm 11/Yarn Berry (内置英文区域数据, 可通过 NODE_ICU_DATA 加载完整 ICU 数据)

# v1.5.0

###### 2026/09/14

* `新增` node/npm/npx/corepack/yarn/pnpm 终端启动器, 支持各 ABI 及 16 KB 内存页
* `新增` 内置 Node.js 24.21.0 官方发行包中的 npm 11.19.0 及 corepack 0.36.0, 通过插件信息及 runtimeInfo 声明终端能力

# v1.4.2

###### 2026/09/13

* `修复` 插件信息报告安装包未包含的原生 ABI 的问题
* `修复` 插件信息中的构建日期受构建环境语言影响, 未统一使用英文格式的问题
* `修复` 发行包与归档版本信息不一致的问题
* `修复` Android 7 的工作目录文件兼容性问题 (保留文件描述符隔离)

# v1.4.1

###### 2026/09/13

* `优化` 构建阶段校验 64 位原生库的 16 KB 内存页对齐及 Manifest 配置, 并输出校验报告
* `优化` 统一宿主激活流程, 插件信息及多语言文档, 并完善签名发布校验

# v1.4.0

###### 2026/09/10

* `新增` MediaInfo 查询增加 streamNumber 流序号, countGet 流计数及 infoKind 信息类型 (流序号从 0 开始, 默认查询第 1 条流的 TEXT 信息)
* `修复` MediaInfo, 图像及录音路径的额外限制问题, 文件访问统一交由配套宿主按 Android 权限处理
* `修复` 缺少桥接能力时错误要求配置 pro_compat_opt_in 的问题, 改为提示所需 node.permissions
* `修复` 项目向导将 fs 绝对路径及上级目录误报为 FS_OUTSIDE_SCOPE 的问题
* `优化` 补充 Android 事件及 3 秒录音示例项目, 完善截屏, OCR, 实体按键及 MediaInfo 的声明和验收说明
* `优化` 截屏找图, 屏幕 OCR 及 3 秒 AAC 录音示例完成真机验收, 对应示例及 Pro 兼容片段标为稳定
* `优化` 事件示例增加音量加停止快捷键提示, 宿主支持读取 node.timeoutMs, 避免长时间等待的脚本提前超时

# v1.3.0

###### 2026/09/09

* `新增` 传感器, WebSocket, UI, 悬浮窗及输入事件推送, 支持 on/once/off 及 drainEvents
* `新增` idleExitMs 空闲退出选项及 idleForMs 诊断信息, 支持后续脚本重新连接 (默认常驻)
* `新增` 全局 fetch, Request, Response, Headers, FormData 与 WebSocket 默认使用 Node 原生 Web API; autojs6:fetch 与 autojs6:websocket 显式模块继续提供宿主网络栈
* `新增` node:sqlite 数据库及 node:test 报告器, 支持数据库增删改查, 事务及备份, 补充 zod/cheerio/date-fns/mqtt/ws 离线示例
* `新增` process.stdin/readline 控制台输入及 autojs6:host 执行级 JSON 消息, postMessage v3 兼容旧版宿主
* `新增` Node.js 截屏会话接入 Android 授权和既有前台服务, 支持图片句柄, PNG/JPEG/WebP 保存及停止或脚本退出时清理
* `新增` Node.js 图片句柄支持裁剪, 缩放, 灰度, 阈值, 找图及找色, 复用宿主图像后端, 返回独立图片并在执行结束时清理
* `新增` image.toBytes 方法, 支持通过文件描述符传输 PNG 或 RGBA 像素至 Buffer, 并自动回收传输附件
* `新增` device 设备, 屏幕, 电池及内存信息查询, 亮度及保持亮屏控制, media 音量设置 (遵循 Android 权限)
* `新增` autojs6:events 通知, 外部 Toast, 无障碍按键及屏幕和电池广播监听, 支持自动清理订阅
* `新增` app 服务启动, 广播及应用查询, dialogs 输入, 单选, 多选及进度对话框, keys 无障碍系统操作
* `新增` recorder AAC 录音及 ui.overlay 浮窗更新, 拖动和事件推送, 录音支持权限申请, 前台通知, 时长限制及自动清理
* `新增` 两个独立进程并发执行 Node.js 脚本, 支持按执行任务取消及发送输入
* `修复` 长期运行的脚本持续累积桥接请求及响应记录的问题, 完成后及时清理并仅保留最近 32 条响应
* `修复` 原生异步任务完成前返回成功结果, 导致后续错误及退出码丢失的问题
* `修复` OpenSSL STORE 密钥 URL 绕过文件系统限制的问题 (请通过 node:fs 读取密钥字节)
* `优化` 宿主桥接默认使用 JNI/Binder 传输以降低延迟, 保留文件传输回退及待处理调用上限
* `优化` Node.js stream, crypto, timers, util, node:test 等内建模块恢复原生导出, 保留文件系统边界与宿主目录策略
* `优化` Worker 默认按 CPU 并行度运行且最多 8 个, 支持执行级网络及文件开关和请求级限制, 池任务默认不设超时
* `优化` 移除两个已禁用的 WASI 示例, 保留原生 WASI 限制及普通 WebAssembly/WASM Worker 支持
* `优化` 屏幕 OCR 示例使用真实截屏及图像句柄, 缺少 OCR 或条码插件时返回 unavailable 错误
* `优化` Node.js 脚本支持异步启动及完成回调, 长期运行时释放 Binder 线程, 兼容旧版同步宿主
* `依赖` 升级 Node.js 版本 24.5.0 -> 24.21.0, 三个 ABI 均从源码构建

# v1.2.0

###### 2026/08/29

* `新增` mediainfo.capabilities 能力查询及 v1/v2 快照选择, read 支持指定 schema (默认保持宿主 Node v1 格式)
* `新增` 模块源码协议 v3, 支持按需编译运行中创建的 .ts/.mts/.cts 文件, 校验源码大小及摘要, 保留诊断及 Source Map (独立编译超时为 30 秒)
* `新增` Android 权限范围内的桌面式文件访问 (仍不可访问 /proc, /sys, /dev)
* `新增` accessibility.swipe/gesture 手势接口, 需要声明 accessibility.gesture 能力
* `新增` 脚本超时选项, 覆盖排队及执行过程, 超时返回 ERR_AUTOJS6_SCRIPT_TIMEOUT (默认不设超时)
* `新增` 默认启用 dgram (UDP) 与 http2, 并对 trace_events 返回明确的禁用错误
* `新增` 支持 Debug 构建显式开启本地 inspector 调试, 仅监听 localhost 并通过 `adb forward` 连接
* `新增` 插件中心无界面激活入口及使用说明, 禁用应用数据备份
* `修复` 缺少宿主编译产物时仍尝试执行 TypeScript 的问题, 补充动态导入映射及调用栈映射
* `修复` ESM 循环重导出时可变导出未实时更新的问题, 改用 V8 原生链接器
* `修复` AutoJs6 兼容模块的 ESM 导入及 TypeScript 后缀探测问题 (保留已安装 npm 包优先规则)
* `优化` 移除基于正则的 TypeScript 类型剥离及其选项, .ts/.mts/.cts 统一使用宿主编译产物
* `优化` 宿主及插件 v2 契约, 能力清单和职责说明
* `优化` 将 Node.js 样例, TypeScript 类型声明, 项目向导, 运行时默认值及宿主对齐校验统一归属插件仓库, 移除宿主侧 Gradle 开关与重复开发资产
* `优化` npm 兼容性验证扩展至 15 个包, 包含 axios/express/nanoid/p-limit/yocto-queue
* `优化` 执行模式统一使用 executionMode, 废弃无实际作用的 runtimeAdapter
* `优化` 移除仅输出固定状态的示例, 类型声明明确截图, 图像分析及录音尚无宿主实现

# v1.1.0

###### 2026/08/18

* `新增` stdout/stderr 实时输出及协作式取消
* `新增` 串行执行队列, 支持最多 3 个等待任务及长期运行的脚本
* `新增` Node.js 原生网络模块, worker_threads 及 child_process, 完成 10 个常用纯 JavaScript npm 包的兼容性验证
* `优化` 无需工作区归档的直接执行及模块源码协议 v1/v2 协商, 错误输出包含错误码及 JavaScript 调用栈

# v1.0.0

###### 2026/07/18

* `新增` Node.js 运行时插件, 插件及引擎标识为 nodejs, 运行时版本标识为 node24_5
* `新增` 通过 libnode.so 和 `libautojs6-node.so` 提供 Node.js 24.5.0 原生运行时
* `新增` 独立常驻进程, 每次执行创建独立的 V8 上下文及 Node.js 环境
* `新增` 支持通过 org.autojs.plugin.INFO 发现插件信息, 并通过 org.autojs.plugin.nodejs.RUNTIME 调用运行时服务
* `新增` 支持 CommonJS/ESM 源码, 模块源码, 工作目录, 沙盒根目录, 环境变量, stdout/stderr 结果回传和运行时预热
* `新增` 工作区归档传输 v2, 支持输入映射, 私有工作区, 输出回写及删除记录 (不扫描宿主沙盒)
* `新增` 单任务执行及重启进程式取消, 忙碌时返回 ERR_AUTOJS6_NODE_PLUGIN_BUSY
* `新增` 宿主能力桥接及 autojs6:host-app-info/device-info/engine-info/lifecycle-config/bridge-permissions 等运行时模块
* `新增` arm64-v8a/armeabi-v7a/x86_64 独立安装包及通用安装包
* `新增` 分包及通用 APK 输出均随 Node.js 运行库打包 `libc++_shared.so`
* `新增` `sample/nodejs` 示例项目, Node 解析诊断工具和运行时构建计划校验工具
* `新增` 插件信息, 使用说明, README 及 CHANGELOG 支持 10 种语言 (西班牙语/法语/俄语/阿拉伯语/日语/韩语/英语/简体中文/香港繁体/台湾繁体)
* `修复` 重启进程式取消期间, 运行时进程回收时可能提交不完整工作区快照的问题
* `修复` 请求校验或工作区准备失败时, 归档文件描述符可能泄漏的问题
* `优化` 运行时诊断信息, 覆盖 ABI, 能力, 常驻状态, 任务准入, 取消及独立进程
* `优化` 分阶段耗时诊断, 覆盖源码准备, 启动, 执行, 结果生成及清理, 区分已跳过与不适用状态
