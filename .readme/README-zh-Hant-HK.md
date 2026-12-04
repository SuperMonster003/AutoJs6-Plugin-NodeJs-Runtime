<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>用於 AutoJs6 的 Node.js 26.13.0 原生運行時插件</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### 語言 (Languages)

******

目前 README.md 支援以下語言:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- 繁體中文 (香港) [zh-Hant-HK] # 目前
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### 簡介

******

AutoJs6 Node.js Runtime 插件為 AutoJs6 提供內嵌 Node.js 26.13.0 原生運行時, 用於執行 Node.js 腳本和插件化運行時任務. 在 Android 17 或以上, 在 AutoJs6 外掛程式中心啟用此外掛程式前須允許存取附近的裝置. 亦可在此外掛程式的設定頁面管理區域網絡權限. 未獲授權時外掛程式保持關閉, 自動啟動將靜默略過. 此權限屬於外掛程式本身, 與 AutoJs6 的授權互相獨立.

******

### 功能

******

- 提供 `nodejs` 插件服務, 插件 ID 為 `nodejs`, 引擎為 `nodejs`.
- 通過 `org.autojs.plugin.nodejs.RUNTIME` 為宿主提供同步腳本執行和運行時預熱.
- 支援涵蓋排隊與執行全程的腳本逾時, 逾時回傳 `ERR_AUTOJS6_SCRIPT_TIMEOUT`; 未指定逾時時仍可無限執行
- 全部 Node.js 內建模組按 Node 自身的 `module.builtinModules` 清單直接回傳原生匯出 (含 `dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` 等), 僅保留 `worker_threads`, `child_process`, `inspector` 與原生網絡模組的請求級閘控 (1.6.0 起).
- 本機 Inspector 除錯支援 Debug 及 Release, 由宿主明確請求啟用, 使用 localhost 及 ADB 轉發
- 支援 CommonJS/ESM 源碼, 模組源碼, 工作目錄, 沙盒根目錄, 環境變數, stdout/stderr 結果回傳.
- 模組載入由 Node.js 自身的 CommonJS / ESM loader 承擔 (`require`, `import()`, `import.meta`, `require(esm)`, package exports / imports 均為原生); 執行階段只註冊 `module.registerHooks` 提供 `autojs6:*` 執行階段模組、宿主提供的模組原始碼與請求級 builtin 閘門 (1.6.0 起).
- 檔案系統使用 Node.js 原生 fs 模組, 檔案可達性完全由外掛自身的 Android 權限決定; 執行時不再保留 `/proc`, `/sys`, `/dev` 等拒絕邊界 (1.6.0 起).
- 執行宿主提供的 TypeScript 編譯產物, 並可透過 provider v3 請求按需編譯執行期間建立的項目 `.ts`/`.mts`/`.cts`; 運行時類型剝離 fallback 與兼容開關已刪除, direct raw dispatch 始終 fail-closed.
- 提供宿主能力代理與 live bridge, 可注入 `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` 等運行時模組.
- 附帶 `sample/nodejs` 示例項目與 `docs/HOST-API.md` 宿主 API 能力清單.
- 插件資訊, 使用說明, README 與 CHANGELOG 均支援西班牙語/法語/俄語/阿拉伯語/日語/韓語/英語/簡體中文/香港繁體/台灣繁體.
- 附帶多入口終端啟動器 `libnodexe.so` 與 npm / corepack 資產, 透過 `NODE_CLI_*` manifest meta-data 宣告, 使 AutoJs6 終端 (宿主 6.8.0+) 能在自身 uid 的 shell 中執行 `node`, `npm`, `npx`, `corepack`, `yarn` 與 `pnpm`.
- 插件設定頁支援 1-8 個並行執行槽 (預設 2) 與排隊上限 (預設不限), 超額腳本按 FIFO 等待, 設定調整保留已接受的任務, idleExitMs 可回收閒置執行進程
- 減少腳本啟動時不必要的 Web API 初始化, 工作區與 Worker 預設啟用 Node 原生可攜式模組編譯快取, 快取可跨工作區副本重用並由 Node 自動使變更源碼失效
- Node.js Worker 與 Bun 的 database/sqlite API, 支援參數化查詢, 交易和資料庫持久化.
- Bun 與 Node.js Worker 的感應器取樣及訂閱 API, 支援取消和監聽器自動釋放.
- Bun, Node.js 及 Worker 的宿主 Shell API, 支援串流輸入輸出, Shizuku 授權與進程清理.

******

### 使用示例

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

將插件安裝並在 AutoJs6 插件中心啟用後, 以 `"nodejs";` 指令啟動 Node.js 腳本. 更多示例位於 `sample/nodejs`.

******

### 快速上手

******

- **怎麼裝** — 從 [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) 下載對應 ABI 的 APK (不確定就選 `universal`) 並安裝; 或本地構建 `.\gradlew.bat :app:assembleDebug` 後安裝 `app/build/outputs/apk/debug/` 下的產物. 然後在 AutoJs6 的插件中心啟用本插件. Android 11+ 如需存取共享儲存空間, 還要在系統設定為本插件授予「所有檔案存取」; 未授予時出現 `EACCES` 屬預期行為.
- **怎麼跑** — 在 AutoJs6 編輯器中新建腳本, 首行寫 `"nodejs";`, 其餘按桌面 Node.js 寫法編寫 (支持 CommonJS/ESM/npm 純 JS 包/網絡內建模塊), 點擊運行即可. 運行中即時輸出, 可隨時手動停止. raw `.ts`/`.mts`/`.cts` 目前必須先由宿主編譯為 JavaScript; 插件不內置 `tsc`.
- **出錯了看哪裏** — 腳本報錯時控制枱顯示 JS 棧與一行錯誤碼 (如 `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`); 更多細節用 `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin` 查看插件進程日誌. 宿主 API 可用性以 `docs/HOST-API.md` 為準.

******

### 運行時資料

******

- 運行時槽位: `node26_13`.
- 插件 ID: `nodejs`, 引擎: `nodejs`.
- 運行時服務動作: `org.autojs.plugin.nodejs.RUNTIME`.
- 原生運行庫: `libnode.so`, `libautojs6-node.so` 和 `libnodexe.so`.
- Intl: ICU 78 完整地區資料 (`--with-intl=full-icu`, 1.6.0 起; 1.5.1 至 1.5.7 為僅含英文資料的 small-icu); `Intl`, 地區格式化, 正規表示式的 Unicode 屬性轉義以及 Node 自身寫到 stderr 的錯誤輸出均與桌面版一致, 無需 `NODE_ICU_DATA`.
- Temporal: 2.0.0 起提供 Node.js 26 內置的 `Temporal` 全域物件, 可直接處理日期, 時間, 時區與曆法, 不需要另外安裝程式庫.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`, 以及 `universal`.
- 檔案系統: Node.js 原生 fs 模組, Android 權限允許範圍內可存取任意裝置路徑, 執行時自身不保留拒絕邊界.
- TypeScript: 接受宿主編譯產物, 對應預編譯快照並可請求 provider v3 隨需編譯; 磁碟上的 raw TypeScript 模組經 Node 自身的型別剝離載入, 直接派發的 raw TypeScript 入口仍回傳 `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: Node.js 原生 loader + `module.registerHooks`; live binding, 循環相依, `import.meta`, `data:` URL 與 `require(esm)` 與桌面一致.
- 能力: 同步腳本執行, bundle transport, 原生內嵌運行時, 宿主能力代理, host capability live bridge.
- 檔案串流、gzip/deflate/Brotli 壓縮串流和基本 VM 執行正式化; 明確啟用的 Inspector (Debug/Release) 在 localhost 範圍內正式支援.
- 嵌入執行不再輸出 ExperimentalWarning 提示, 保留 warning 事件、一般警告、棄用警告和錯誤; Node 上游 API 穩定性與終端預設行為不變.
- 原生 Worker 支援巢狀執行, MessagePort API, stdio, argv, execArgv 與預載入繼承; 移除外掛自設的 Worker 數量和啟動時限, 請求 resourceLimits 僅作可覆寫的預設值, WorkerPool 預設不限制排隊數量或工作時長; Inspector 工作階段遵循執行請求與目前組建支援
- 主腳本與 Worker 可透過 Node 載入 Android native addon, process.dlopen 與 .node 副檔名恢復原生行為, 不設外掛自有簽章或雜湊允許清單; native-addon 範例提供三 ABI 的 16 KB 對齊 Node-API 產物和離線 NDK/CMake 建置; 錯誤 ABI 或損壞二進位檔回傳 ERR_DLOPEN_FAILED 等 Node 錯誤, 裝置端不隨附 NDK 或 Python
- Inspector 在宿主明確允許後支援 Debug 和 Release 建置; inspector 與 inspector/promises 保留 Node 原生模組物件, 主腳本和 Worker 可使用 Session, 監聽僅綁定 127.0.0.1 且不支援阻塞等待; 未開啟時 url() 回傳 undefined, 啟用和 Session 建立保持關閉
- package_manager 的 install/update/remove 支援 npm 套件規格, 在工作區呼叫隨附 npm; npm.cli/exec/runScript/pack 使用真實命令列, registry/代理/生命週期選項遵循 npm 與專案 .npmrc, 輸出串流回傳並保留 npm 錯誤碼; CLI 資產僅在首次呼叫時準備, 物件請求保留原宿主本機庫契約
- Node.js 24 版本線: 插件 1.x (Node.js 24.21.0) 的源碼在 `release/1.x` 分支. 項目已停止維護, 1.x 與 2.x 都不再更新.

******

### 發行歷史

******

# v2.2.0

###### 2026/12/05

* `新增` Node.js 與 Worker 的 camera 模塊與 AutoJs6 腳本一致 (需要 3-Prism Camera 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 列出鏡頭, 拍照, 打開會話後逐幀分析畫面並控制閃光燈, 變焦, 曝光與對焦, 結果以 Promise 返回; 每一幀在回呼結束後自動回收, 處理不及時新幀替換舊幀並計入丟幀數; 只需聲明新增的 camera 能力, 幀與相片都不需要 image 能力 (相片用 camera.recycle 回收); camera-frames 範例示範逐幀分析與拍照
* `新增` 相機會話關閉時 close 事件給出原因 (script, host, pluginUi, cameraDisconnected, policy, error); 用戶在 3-Prism Camera 的界面接管相機 (pluginUi) 時本次執行隨之結束, 與 AutoJs6 腳本相同
* `新增` Node.js 與 Worker 的 video / audio 模塊與 AutoJs6 腳本一致 (需要 AutoJs6 6.8.1 或以上, 剪輯與轉換等加工另需 3-Slate Studio): 錄屏與錄音, 媒體資訊, 裁剪, 拼接, 變速, 轉碼, 抽幀, 轉 GIF, 混音與字幕等方法及其 Async 形態均以 Promise 返回, 選項中的 onProgress 接收進度, onStop 在錄製結束後執行; 能力聲明與 AutoJs6 腳本相同: 加工需要 media, 錄屏需要 screen_capture (錄聲音另需 media 與 media.recording), 錄音需要 media 與 media.recording
* `新增` Node.js 與 Worker 的 speech.prepare / prepareAsync / release 與 speech.resident 與 AutoJs6 腳本一致 (需要 AutoJs6 6.8.1 或以上, 以及支援預先載入與常駐喚醒的 3-Macaw Speech): prepare 預先載入語音引擎, 加上 keepLoaded 時腳本結束後仍保持載入, release 歸還保持載入的引擎; speech.resident 讀寫常駐喚醒詞及其動作, 開關常駐喚醒, on('hit') 接收命中; 結果均以 Promise 返回, 插件或 AutoJs6 不支援時以 FEATURE_UNAVAILABLE 拒絕, speech.resident.enabled 此時為 false
* `新增` Node.js 與 Worker 的 pdf 模塊與 AutoJs6 腳本一致 (需要 3-Paper PDF 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 讀取資訊, 文字, 目錄與圖片, 搜尋, 把頁面渲染為圖片, 合併 (選項 displayNames 指定每個檔案在目錄中的標題), 拆分, 擷取, 刪除, 重排與旋轉頁面, 由圖片, 文字或 HTML 生成 PDF, 加密與解密, 開啟文件與檢視器等方法及其 Async 形態均以 Promise 返回, 可用 cancel(), 選項中的 signal (AbortSignal) 或 timeoutMs (毫秒) 取消, signal 與 timeoutMs 同時給出時先到者生效, 選項中的 onProgress 接收進度; text 返回 {texts, pages, sources}, outline 返回的目錄陣列另帶 truncated, 目錄太大而只返回了前面一部分時為 true, render 預設寫入 PNG 檔案, encoding 為 'base64' 時返回 Base64, 寫入檔案的結果在 warnings (英文提示) 旁另帶 warningCodes, 每條提示對應一個固定代碼, 方便按代碼顯示自己的文字 (需要 3-Paper PDF 1.1.0, 較早的版本為 null); 能力聲明與 AutoJs6 腳本相同: 讀取需要 files, 寫入檔案另需 files.write, OCR 另需 ocr, 檢視器需要 files 與 ui
* `新增` pdf 模塊新增與 AutoJs6 腳本一致的表單讀取與填寫 (forms, fillForm), 水印 (watermark), 頁眉頁腳與頁碼 (stamp), 加入文字層 (addTextLayer), 壓縮 (compress), 修改文件資訊 (setInfo) 與目錄 (setOutline), 生成可搜尋 PDF (makeSearchable) 等方法及其 Async 形態, 開啟的文件也可以使用 (需要 3-Paper PDF 1.1.0 或以上, 插件為 1.0.0 時以 UNSUPPORTED 拒絕並提示升級); 除 forms 只需 files 外, 這些方法另需 files.write, makeSearchable 還需 ocr; fillForm 的 values 中名為 signal 或 timeoutMs 的欄位按表單欄位填寫, 不作為取消選項
* `新增` pdf 模塊的參數超過 32 KiB 時自動經插件的私有臨時檔案交給 AutoJs6, 可以寫回很長的目錄或用長文字生成 PDF, 參數最多約 16 MiB, 超出時報錯並寫明上限 (需要 AutoJs6 6.8.1 或以上)
* `新增` Node.js 與 Worker 的 xlsx 模塊與 AutoJs6 腳本一致 (需要 3-Tally Sheet 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 讀寫 xlsx, xls, csv 與 tsv 表格, 追加行, 轉換格式, 合併, 拆分與去重, 加密與解密, 開啟活頁簿編輯儲存格, 樣式, 合併儲存格, 條件格式與數據驗證, 串流寫入大表, 開啟表格檢視器等方法及其 Async 形態均以 Promise 返回, 可用 cancel() 取消, 選項中的 onProgress 接收進度; sheet.eachRow 可傳入回調逐塊處理行, 也可用 for await 逐塊讀取, 日期以 Date 讀寫; 能力聲明與 AutoJs6 腳本相同: 讀取需要 files, 寫入檔案另需 files.write, 檢視器需要 files 與 ui
* `新增` xlsx 的工作表與 AutoJs6 腳本一樣有 index, rows, cols 與 dimension 實時屬性, 每次讀取都以 Promise 返回當前數值; 表格檢視器會話具有與 AutoJs6 腳本相同的事件成員 (emit, emitSticky, prependListener, listeners, setMaxListeners 等); 串流寫入時未等待的調用也按腳本中的順序執行, 某次發送失敗或被 cancel() 取消後只再發出插件尚未接收的行, 不會重複寫出
* `新增` xlsx 模塊新增與 AutoJs6 腳本一致的模板填充 (fill), 表格轉圖片 (renderImage, 開啟的工作表也可以使用), 工作表圖表的加入, 讀取, 修改與刪除 (addChart, charts, updateChart, removeChart) 以及串流寫入時加入圖表 (writer.addChart) 等方法及其 Async 形態 (需要 3-Tally Sheet 1.1.0 或以上, 插件為 1.0.x 時以 UNSUPPORTED 拒絕並提示升級); renderImage 不提供輸出路徑時返回與 images 模塊相同的圖片, 用 images.recycle 回收; fill, renderImage 與 writer.addChart 另需 files.write, 工作表上的圖表方法只需 files; 使用 3-Tally Sheet 1.1.0 時也可以讀寫 ods 表格 (串流寫入除外)
* `新增` xlsx 的 XlsxError 與 AutoJs6 腳本一樣在已知時帶有 cause, sheet 與 ref 屬性; renderImage 超出單張圖片的上限而以 LIMIT_EXCEEDED 拒絕時, maxScale 屬性給出能放下的最大 scale
* `新增` xlsx.fill 方法支援 format 選項參數, 用於指定輸出格式 (xlsx, xlsm, xls 或 ods), 優先於輸出路徑的副檔名
* `新增` Node.js 腳本可由 3-Probe Debugger 以等待調試器的方式啟動 (需要 3-Probe Debugger 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 調試端口只監聽本機 127.0.0.1, 端口為 0 時自動分配空閒端口, 同時調試兩個腳本時各用各的端口; 調試器連上之前腳本不會開始運行, 可以停在第一行代碼 (與 Node 的 --inspect-brk 相同), 啟動前設好的斷點也能命中; 等不到調試器時, 可選擇到時報錯結束或照常運行
* `修復` 腳本經 process.binding('inspector') 能在 127.0.0.1 以外的網絡地址監聽調試端口, waitForDebugger 會令腳本一直卡住, callAndPauseOnStart 傳錯參數會令進程崩潰的問題
* `優化` video / audio 的 TypeScript 聲明逐項對照 3-Slate Studio 的選項: 每個方法的選項, 返回值與時間線 (compose) 的欄位都有確切類型, 編輯器能提示並檢查; 插件不支援的寫法 (frames 的 webp 格式, frame / thumbnail 的 height, toGif 的 dither 字串) 不再出現在聲明中, flip 可取 both; video.record 不指定尺寸時按裝置的 H.264 編碼器能力取預設尺寸
* `優化` images.getScreenCaptureOptions 的 TypeScript 聲明增加 shared 與 participants 屬性 (需要 AutoJs6 6.8.1 或以上), 分別表示本次執行是否與其他腳本, 執行或網頁共用屏幕捕獲會話, 以及會話當前的參與者數
* `優化` speech 的 TypeScript 聲明補上 3-Macaw Speech 1.7.0 的新選項與欄位 (需要 AutoJs6 6.8.1 或以上): 識別, listen 與 wake 的 thenListen 的 timestamps 選項及結果中帶時間的逐字結果 words, wake 的 autoYield (其他應用程式錄音時讓出麥克風), speech.resident.set 的 autoYield 與 get 返回的 paused / autoYield, 錯誤碼 MICROPHONE_BUSY, 以及功能名稱 speechTimestamps, speechPause 與 speechAutoYield; 暫停與恢復喚醒只在 AutoJs6 腳本中提供, Node.js 中沒有對應成員
* `優化` 在 AutoJs6 6.8.1 或以上生成的打包應用中, gallery, camera, terminal, installer, plugins.tools 與 yolo 模組不可用 (這些模組只在 AutoJs6 中提供), Node.js 與 Worker 的行為與 AutoJs6 腳本一致: isAvailable 返回 false, terminal.state 返回 'unavailable', installer.status 返回 {available: false, reason}, installer.authorizer.available 與 plugins.tools.list / providers 返回空陣列, 其餘方法以 PACKAGED_APP_UNAVAILABLE 拒絕, 與裝置上是否安裝了對應插件無關
* `優化` 在 AutoJs6 6.8.1 或以上生成的打包應用中, video / audio 模組只能錄製, files.batchRename 只保留歷史成員 (加工與改名需要的插件只在 AutoJs6 中使用), Node.js 與 Worker 的行為與 AutoJs6 腳本一致: video / audio 的 isAvailable 返回 false, cancelAll 返回 0, files.batchRename.isAvailable 返回 false, history 返回空陣列, deleteHistory 返回 false, clearHistory 返回 0, undo 以 UNDO_UNAVAILABLE 拒絕, 其餘方法以 PACKAGED_APP_UNAVAILABLE 拒絕, 與裝置上是否安裝了對應插件無關
* `優化` 從源碼建置插件不再需要 Git LFS, Node.js 執行時程式庫 libnode.so 會在建置時從 GitHub Release 下載並校驗
* `優化` 指向 autojs6.com 的連結改為 GitHub 上的地址 (該域名將於 2027 年 3 月到期)

# v2.1.0

###### 2026/11/01

* `新增` Node.js 與 Worker 的 ui, floaty, web, compose, terminal, toast 模塊及 console 的窗口控制, rawInput / input 與 AutoJs6 腳本一致, 界面在 AutoJs6 中顯示, 結果以 Promise 返回; 使用 terminal 需要聲明新增的 terminal 能力
* `新增` Node.js 與 Worker 的 automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, 全局選擇器函數與 events 的按鍵, 觸摸監聽與 AutoJs6 腳本一致, 動作與查詢以 Promise 返回; 控制無障礙服務, 按鍵攔截, 觸摸監聽和 yolo 需要分別聲明新增的 accessibility.service, events.key.intercept, events.touch 和 yolo 能力
* `新增` Node.js 與 Worker 的 colors.theme, gallery (需要 3-Maple Image), files.batchRename (需要 Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage 和 speech.tag; 前三項需要分別聲明新增的 theme, gallery 和 batch_rename 能力, 默認關閉; 獨立簽名的打包應用調用不到 3-Maple Image 與 Batch Rename
* `新增` Flow 對象的 await() 和 sync(timeout), 兩者都返回 Promise, 不會阻塞腳本線程, 寫作 await chain.sync(); 超過 timeout (毫秒) 時以 TIMEOUT 錯誤拒絕, 流程繼續運行, 與 AutoJs6 腳本相同
* `修復` terminal 會話的 waitFor 之後緊跟 write 時, 回顯很快的輸出可能被 waitFor 錯過而超時的問題
* `修復` 項目沒有 package.json 時 new Worker(__filename) 拋出 SyntaxError 的問題
* `修復` files.open, files.toFile 和 zip 的相對路徑沒有按腳本所在目錄解析, 找不到腳本旁邊的文件的問題
* `修復` Color 對象的方法出錯時報錯類型與 colors 模塊不一致的問題
* `優化` files 模塊讀寫共享存儲被系統拒絕 (EACCES / EPERM) 時, AutoJs6 提示一次並可跳轉到系統設置為 Node.js Runtime 授權 (Android 11 起是 "所有文件訪問權限", 更早是 "存儲"), 未捕獲的 fs 錯誤同樣提示; 每次執行最多一次, 錯誤本身不變
* `優化` process.exit() 之後已排的 setTimeout, setInterval 和 setImmediate 不再運行, 與原生 Node.js 一致
* `優化` sysprops.getInt / getBoolean 在屬性不存在時返回 null, timers.setIntervalExt 返回數字 id, 任務函數的選項可傳 null, 與 AutoJs6 腳本一致
* `優化` ocr 的結果帶有隻讀的 extras 對象, 選項聲明補全 useOpenCL, mergeLine 等識別選項
* `優化` speech.models.list 的類型聲明補全 updateAvailable 和 latestVersionCode, 可據此判斷已安裝的模型有沒有新版本 (需要 3-Macaw Speech 1.4.0 或以上)

# v2.0.0

###### 2026/10/30

* `提示` 插件 2.0.0 起使用 Node.js 26, 移除了 Node.js 24 中已棄用的部分介面 (例如 SlowBuffer, fs.rmdir 的 recursive 選項, fs.F_OK 等常數, assert.CallTracker 和 node:_stream_wrap), 依賴它們的指令碼需要改寫; 需要繼續使用 Node.js 24 時可以解除安裝 2.x 後安裝 1.x 版本 (項目已停止維護, 1.x 與 2.x 都不再更新)
* `提示` 直接呼叫 V8 介面編譯的 native addon (.node) 需要針對 Node.js 26 重新編譯, 基於 Node-API 的擴充不受影響
* `新增` Node.js 26 內建的 Temporal 全域物件, 可直接處理日期, 時間, 時區與曆法, 不需要額外安裝程式庫
* `新增` Node.js 與 Worker 的 app, shell 和 shizuku 模組與 AutoJs6 指令碼一致, 包括分身應用程式的啟動, 解除安裝與停止, 指令按 Shizuku, root, 一般 shell 的順序選擇可用的方式執行, 結果以 Promise 傳回
* `新增` Node.js 與 Worker 的系統資訊模組與 AutoJs6 指令碼一致: autojs, installer, memory, settings, sysprops, power_manager 和 autojs6:system (setScreenMetrics 同時縮放無障礙點按與手勢座標), 以及通知開關與頻道, dialogs.build, engines 列出與停止宿主中的指令碼, plugins.extend 與 plugins.tools
* `新增` Node.js 與 Worker 的 device, sensors 和 media 模組與 AutoJs6 指令碼一致: 裝置型號, 螢幕與廠商判斷, 震動與保持亮屏的完整用法, 感應器事件, 音樂播放與媒體掃描; 讀取裝置識別碼需要宣告新增的 device.identifiers 能力
* `新增` Node.js 與 Worker 的 colors/Color, files, zip, mime 和計時記錄器與 AutoJs6 指令碼一致; 可透過 autojs6:global 使用 dayjs, pangu.js, cheerio 和 banana-i18n, Worker 中的 axios 請求交由主執行緒執行
* `修復` rhino.install() 裝入的 Packages / java / android 代理在讀取靜態欄位, 呼叫 describe(), 呼叫靜態方法或用 new 建立物件時報錯的問題
* `修復` shell.exec 執行很快結束的指令時偶爾以 ERR_STREAM_DESTROYED 錯誤失敗的問題
* `優化` Node.js 26 不再內附 corepack, 插件繼續隨附 corepack 0.36.0, 終端機用法不變
* `優化` worker_threads 模組的 TypeScript 宣告補充 WorkerPool 的選項, 取消, 逾時與診斷, 不安裝 @types/node 也有型別提示
* `優化` Node.js 執行時程式庫改用 NDK r29 建置, 三個 ABI 繼續保持 16 KB 記憶體頁對齊; 發佈驗收指令碼可執行完整裝置迴歸測試, 輸出 JSON 報告並量度冷啟動耗時
* `依賴` 升級 Node.js 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3), 三個 ABI 均使用自建 Android 原始碼產物
* `依賴` 升級 npm 11.19.0 -> 11.20.0

##### 更多發行歷史可參閱

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-zh-Hant-HK.md)

******

### 構建

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release 構建:

```powershell
.\gradlew.bat :app:assembleRelease
```

構建參數來自 `version.properties`, 目前最低 SDK 為 24, 目標 SDK 為 37.

Node.js 運行庫 `libnode.so` (每個 ABI 一個) 不在 Git 倉庫中, 以 gzip 壓縮檔 (`.so.gz`) 發佈在 GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), 壓縮檔與解壓後檔案的檔案名稱, 大小與 SHA-256 記錄在 `app/libnode.lock.json`.

- 自動下載: 構建原生代碼之前, Gradle 任務 `:app:prepareNodeLibraries` 核對 `app/src/main/jniLibs/<abi>/libnode.so`, 檔案缺失或 SHA-256 不符時從上述 Release 下載壓縮檔, 校驗後解壓並再次校驗, 校驗失敗則構建失敗; 檔案相符時不需要連接網絡.
- 手動放置: 構建時無法連接網絡的環境, 可以先從上述 Release 下載對應 ABI 的 `.so.gz` 檔案, 解壓後改名為 `libnode.so` 放到 `app/src/main/jniLibs/<abi>/`, 構建時同樣會校驗.
- 其他下載地址: 用 Gradle 屬性 `-Pautojs6.libnode.baseUrl=<地址>` 或環境變數 `AUTOJS6_LIBNODE_BASE_URL` 指定存放這些壓縮檔的目錄, 支援 `https://`, `http://` 與 `file:///` 地址, 檔案名稱與 Release 中的相同.

******

### 資源結構

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` 提供插件描述本地化; `plugin_instruction.md` 提供宿主側展示的插件使用說明. README 與 CHANGELOG 由 `.python/generate_markdown.py` 根據 JSON 源文件生成.

******

### 相關連結

******

- AutoJs6 文件: https://supermonster003.github.io/AutoJs6-Documentation
- Node.js 官方項目: https://github.com/nodejs/node
- Node.js 運行時構建計劃: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
