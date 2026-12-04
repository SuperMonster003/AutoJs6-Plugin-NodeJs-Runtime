<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>用於 AutoJs6 的 Node.js 26.13.0 原生執行階段插件</p>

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
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- 繁體中文 (台灣) [zh-Hant-TW] # 目前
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

AutoJs6 Node.js Runtime 插件為 AutoJs6 提供內嵌 Node.js 26.13.0 原生執行階段, 用於執行 Node.js 腳本和插件化執行階段任務. 在 Android 17 以上, 在 AutoJs6 外掛程式中心啟用此外掛程式前須允許存取附近的裝置. 也可在此外掛程式的設定頁面管理區域網路權限. 未獲授權時外掛程式保持關閉, 自動啟動將靜默略過. 此權限屬於外掛程式本身, 與 AutoJs6 的授權相互獨立.

******

### 功能

******

- 提供 `nodejs` 插件服務, 插件 ID 為 `nodejs`, 引擎為 `nodejs`.
- 透過 `org.autojs.plugin.nodejs.RUNTIME` 為宿主提供同步腳本執行和執行階段預熱.
- 支援涵蓋排隊與執行全程的指令碼逾時, 逾時傳回 `ERR_AUTOJS6_SCRIPT_TIMEOUT`; 未指定逾時時仍可無限執行
- 全部 Node.js 內建模組按 Node 自身的 `module.builtinModules` 清單直接回傳原生匯出 (含 `dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` 等), 僅保留 `worker_threads`, `child_process`, `inspector` 與原生網路模組的請求級閘控 (1.6.0 起).
- 本機 Inspector 偵錯支援 Debug 與 Release, 由宿主明確請求啟用, 使用 localhost 與 ADB 轉送
- 支援 CommonJS/ESM 原始碼, 模組原始碼, 工作目錄, 沙盒根目錄, 環境變數, stdout/stderr 結果回傳.
- 模組載入由 Node.js 自身的 CommonJS / ESM loader 承擔 (`require`, `import()`, `import.meta`, `require(esm)`, package exports / imports 均為原生); 執行階段只註冊 `module.registerHooks` 提供 `autojs6:*` 執行階段模組、宿主提供的模組原始碼與請求級 builtin 閘門 (1.6.0 起).
- 檔案系統使用 Node.js 原生 fs 模組, 檔案可達性完全由外掛自身的 Android 權限決定; 執行階段不再保留 `/proc`, `/sys`, `/dev` 等拒絕邊界 (1.6.0 起).
- 執行宿主提供的 TypeScript 編譯產物, 並可透過 provider v3 請求按需編譯執行期間建立的專案 `.ts`/`.mts`/`.cts`; 執行階段型別移除 fallback 與相容開關已刪除, direct raw dispatch 始終 fail-closed.
- 提供宿主能力代理與 live bridge, 可注入 `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` 等執行階段模組.
- 附帶 `sample/nodejs` 範例專案與 `docs/HOST-API.md` 宿主 API 能力清單.
- 插件資訊, 使用說明, README 與 CHANGELOG 均支援西班牙語/法語/俄語/阿拉伯語/日語/韓語/英語/簡體中文/香港繁體/台灣繁體.
- 附帶多入口終端機啟動器 `libnodexe.so` 與 npm / corepack 資產, 透過 `NODE_CLI_*` manifest meta-data 宣告, 使 AutoJs6 終端機 (宿主 6.8.0+) 能在自身 uid 的 shell 中執行 `node`, `npm`, `npx`, `corepack`, `yarn` 與 `pnpm`.
- 外掛設定頁支援 1-8 個平行執行槽 (預設 2) 與排隊上限 (預設不限), 超額指令碼按 FIFO 等待, 設定調整保留已接受的工作, idleExitMs 可回收閒置執行程序
- 減少指令碼啟動時不必要的 Web API 初始化, 工作區與 Worker 預設啟用 Node 原生可攜式模組編譯快取, 快取可跨工作區副本重用並由 Node 自動使變更原始碼失效
- Node.js Worker 與 Bun 的 database/sqlite API, 支援參數化查詢, 交易和資料庫持久化.
- Bun 與 Node.js Worker 的感測器取樣及訂閱 API, 支援取消和監聽器自動釋放.
- Bun, Node.js 及 Worker 的宿主 Shell API, 支援串流輸入輸出, Shizuku 授權與程序清理.

******

### 使用範例

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

將插件安裝並在 AutoJs6 插件中心啟用後, 以 `"nodejs";` 指令啟動 Node.js 腳本. 更多範例位於 `sample/nodejs`.

******

### 快速上手

******

- **怎麼裝** — 從 [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) 下載對應 ABI 的 APK (不確定就選 `universal`) 並安裝; 或本地建置 `.\gradlew.bat :app:assembleDebug` 後安裝 `app/build/outputs/apk/debug/` 下的產物. 然後在 AutoJs6 的外掛中心啟用本外掛. Android 11+ 如需存取共用儲存空間, 還要在系統設定為本外掛授予「所有檔案存取權」; 未授予時出現 `EACCES` 屬預期行為.
- **怎麼跑** — 在 AutoJs6 編輯器中新建指令碼, 首行寫 `"nodejs";`, 其餘按桌面 Node.js 寫法編寫 (支援 CommonJS/ESM/npm 純 JS 套件/網路內建模組), 點擊執行即可. 執行中即時輸出, 可隨時手動停止. raw `.ts`/`.mts`/`.cts` 目前必須先由宿主編譯為 JavaScript; 外掛不內建 `tsc`.
- **出錯了看哪裡** — 指令碼報錯時主控台顯示 JS 堆疊與一行錯誤碼 (如 `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`); 更多細節用 `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin` 查看外掛程序日誌. 宿主 API 可用性以 `docs/HOST-API.md` 為準.

******

### 執行階段資料

******

- 執行階段槽位: `node26_13`.
- 插件 ID: `nodejs`, 引擎: `nodejs`.
- 執行階段服務動作: `org.autojs.plugin.nodejs.RUNTIME`.
- 原生執行庫: `libnode.so`, `libautojs6-node.so` 和 `libnodexe.so`.
- Intl: ICU 78 完整地區資料 (`--with-intl=full-icu`, 1.6.0 起; 1.5.1 至 1.5.7 為僅含英文資料的 small-icu); `Intl`, 地區格式化, 正規表示式的 Unicode 屬性跳脫以及 Node 自身寫到 stderr 的錯誤輸出均與桌面版一致, 無需 `NODE_ICU_DATA`.
- Temporal: 2.0.0 起提供 Node.js 26 內建的 `Temporal` 全域物件, 可直接處理日期, 時間, 時區與曆法, 不需要另外安裝函式庫.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`, 以及 `universal`.
- 檔案系統: Node.js 原生 fs 模組, Android 權限允許範圍內可存取任意裝置路徑, 執行階段自身不保留拒絕邊界.
- TypeScript: 接受宿主編譯產物, 對應預編譯快照並可請求 provider v3 隨需編譯; 磁碟上的 raw TypeScript 模組經 Node 自身的型別剝離載入, 直接派發的 raw TypeScript 入口仍回傳 `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: Node.js 原生 loader + `module.registerHooks`; live binding, 循環相依, `import.meta`, `data:` URL 與 `require(esm)` 與桌面一致.
- 能力: 同步腳本執行, bundle transport, 原生內嵌執行階段, 宿主能力代理, host capability live bridge.
- 檔案串流、gzip/deflate/Brotli 壓縮串流和基本 VM 執行正式化; 明確啟用的 Inspector (Debug/Release) 在 localhost 範圍內正式支援.
- 嵌入執行不再輸出 ExperimentalWarning 提示, 保留 warning 事件、一般警告、淘汰警告和錯誤; Node 上游 API 穩定性與終端預設行為不變.
- 原生 Worker 支援巢狀執行, MessagePort API, stdio, argv, execArgv 與預載入繼承; 移除外掛自設的 Worker 數量和啟動時限, 請求 resourceLimits 僅作可覆寫的預設值, WorkerPool 預設不限制排隊數量或工作時長; Inspector 工作階段遵循執行請求與目前組建支援
- 主腳本與 Worker 可透過 Node 載入 Android native addon, process.dlopen 與 .node 副檔名恢復原生行為, 不設外掛自有簽章或雜湊允許清單; native-addon 範例提供三 ABI 的 16 KB 對齊 Node-API 產物和離線 NDK/CMake 建置; 錯誤 ABI 或損壞二進位檔回傳 ERR_DLOPEN_FAILED 等 Node 錯誤, 裝置端不隨附 NDK 或 Python
- Inspector 在宿主明確允許後支援 Debug 和 Release 建置; inspector 與 inspector/promises 保留 Node 原生模組物件, 主腳本和 Worker 可使用 Session, 監聽僅綁定 127.0.0.1 且不支援阻塞等待; 未開啟時 url() 回傳 undefined, 啟用和 Session 建立保持關閉
- package_manager 的 install/update/remove 支援 npm 套件規格, 在工作區呼叫隨附 npm; npm.cli/exec/runScript/pack 使用真實命令列, registry/代理/生命週期選項遵循 npm 與專案 .npmrc, 輸出串流回傳並保留 npm 錯誤碼; CLI 資產僅在首次呼叫時準備, 物件請求保留原宿主本機庫契約
- Node.js 24 版本線: 插件 1.x (Node.js 24.21.0) 的原始碼在 `release/1.x` 分支. 專案已停止維護, 1.x 與 2.x 都不再更新.

******

### 發行歷史

******

# v2.2.0

###### 2026/12/05

* `新增` Node.js 與 Worker 的 camera 模組與 AutoJs6 指令碼一致 (需要 3-Prism Camera 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 列出鏡頭, 拍照, 開啟會話後逐影格分析畫面並控制閃光燈, 變焦, 曝光與對焦, 結果以 Promise 返回; 每個影格在回呼結束後自動回收, 處理不及時以新影格取代舊影格並計入捨棄影格數; 只需宣告新增的 camera 能力, 影格與照片都不需要 image 能力 (照片用 camera.recycle 回收); camera-frames 範例示範逐影格分析與拍照
* `新增` 相機會話關閉時 close 事件提供原因 (script, host, pluginUi, cameraDisconnected, policy, error); 使用者在 3-Prism Camera 的介面接管相機 (pluginUi) 時本次執行隨之結束, 與 AutoJs6 指令碼相同
* `新增` Node.js 與 Worker 的 video / audio 模組與 AutoJs6 指令碼一致 (需要 AutoJs6 6.8.1 或以上, 剪輯與轉換等處理另需 3-Slate Studio): 螢幕錄影與錄音, 媒體資訊, 裁剪, 串接, 變速, 轉碼, 擷取影格, 轉 GIF, 混音與字幕等方法及其 Async 形式均以 Promise 返回, 選項中的 onProgress 接收進度, onStop 在錄製結束後執行; 能力宣告與 AutoJs6 指令碼相同: 處理需要 media, 螢幕錄影需要 screen_capture (錄製聲音另需 media 與 media.recording), 錄音需要 media 與 media.recording
* `新增` Node.js 與 Worker 的 speech.prepare / prepareAsync / release 與 speech.resident 與 AutoJs6 指令碼一致 (需要 AutoJs6 6.8.1 或以上, 以及支援預先載入與常駐喚醒的 3-Macaw Speech): prepare 預先載入語音引擎, 加上 keepLoaded 時指令碼結束後仍保持載入, release 歸還保持載入的引擎; speech.resident 讀寫常駐喚醒詞及其動作, 開關常駐喚醒, on('hit') 接收命中; 結果均以 Promise 返回, 外掛或 AutoJs6 不支援時以 FEATURE_UNAVAILABLE 拒絕, speech.resident.enabled 此時為 false
* `新增` Node.js 與 Worker 的 pdf 模組與 AutoJs6 指令碼一致 (需要 3-Paper PDF 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 讀取資訊, 文字, 目錄與圖片, 搜尋, 將頁面算繪為圖片, 合併 (選項 displayNames 指定每個檔案在目錄中的標題), 分割, 擷取, 刪除, 重新排序與旋轉頁面, 由圖片, 文字或 HTML 產生 PDF, 加密與解密, 開啟文件與檢視器等方法及其 Async 形式均以 Promise 返回, 可用 cancel(), 選項中的 signal (AbortSignal) 或 timeoutMs (毫秒) 取消, signal 與 timeoutMs 同時提供時先到者生效, 選項中的 onProgress 接收進度; text 返回 {texts, pages, sources}, outline 返回的目錄陣列另帶 truncated, 目錄太大而只返回了前面一部分時為 true, render 預設寫入 PNG 檔案, encoding 為 'base64' 時返回 Base64, 寫入檔案的結果在 warnings (英文提示) 旁另帶 warningCodes, 每則提示對應一個固定代碼, 方便依代碼顯示自己的文字 (需要 3-Paper PDF 1.1.0, 較早的版本為 null); 能力宣告與 AutoJs6 指令碼相同: 讀取需要 files, 寫入檔案另需 files.write, OCR 另需 ocr, 檢視器需要 files 與 ui
* `新增` pdf 模組新增與 AutoJs6 指令碼一致的表單讀取與填寫 (forms, fillForm), 浮水印 (watermark), 頁首頁尾與頁碼 (stamp), 加入文字層 (addTextLayer), 壓縮 (compress), 修改文件資訊 (setInfo) 與目錄 (setOutline), 產生可搜尋 PDF (makeSearchable) 等方法及其 Async 形式, 開啟的文件也可以使用 (需要 3-Paper PDF 1.1.0 或以上, 外掛為 1.0.0 時以 UNSUPPORTED 拒絕並提示升級); 除 forms 只需 files 外, 這些方法另需 files.write, makeSearchable 還需 ocr; fillForm 的 values 中名為 signal 或 timeoutMs 的欄位按表單欄位填寫, 不作為取消選項
* `新增` pdf 模組的參數超過 32 KiB 時自動經外掛的私有暫存檔案交給 AutoJs6, 可以寫回很長的目錄或用長文字產生 PDF, 參數最多約 16 MiB, 超出時回報錯誤並寫明上限 (需要 AutoJs6 6.8.1 或以上)
* `新增` Node.js 與 Worker 的 xlsx 模組與 AutoJs6 指令碼一致 (需要 3-Tally Sheet 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 讀寫 xlsx, xls, csv 與 tsv 試算表, 附加列, 轉換格式, 合併, 分割與移除重複項目, 加密與解密, 開啟活頁簿編輯儲存格, 樣式, 合併儲存格, 條件式格式與資料驗證, 串流寫入大型表格, 開啟表格檢視器等方法及其 Async 形式均以 Promise 返回, 可用 cancel() 取消, 選項中的 onProgress 接收進度; sheet.eachRow 可傳入回呼逐塊處理列, 也可用 for await 逐塊讀取, 日期以 Date 讀寫; 能力宣告與 AutoJs6 指令碼相同: 讀取需要 files, 寫入檔案另需 files.write, 檢視器需要 files 與 ui
* `新增` xlsx 的工作表與 AutoJs6 指令碼一樣有 index, rows, cols 與 dimension 即時屬性, 每次讀取都以 Promise 返回目前數值; 表格檢視器會話具有與 AutoJs6 指令碼相同的事件成員 (emit, emitSticky, prependListener, listeners, setMaxListeners 等); 串流寫入時未等待的呼叫也按指令碼中的順序執行, 某次傳送失敗或被 cancel() 取消後只再送出外掛尚未接收的列, 不會重複寫出
* `新增` xlsx 模組新增與 AutoJs6 指令碼一致的範本填入 (fill), 表格轉圖片 (renderImage, 開啟的工作表也可以使用), 工作表圖表的新增, 讀取, 修改與刪除 (addChart, charts, updateChart, removeChart) 以及串流寫入時新增圖表 (writer.addChart) 等方法及其 Async 形式 (需要 3-Tally Sheet 1.1.0 或以上, 外掛為 1.0.x 時以 UNSUPPORTED 拒絕並提示升級); renderImage 未提供輸出路徑時傳回與 images 模組相同的圖片, 用 images.recycle 回收; fill, renderImage 與 writer.addChart 另需 files.write, 工作表上的圖表方法只需 files; 使用 3-Tally Sheet 1.1.0 時也可以讀寫 ods 試算表 (串流寫入除外)
* `新增` xlsx 的 XlsxError 與 AutoJs6 指令碼一樣在已知時帶有 cause, sheet 與 ref 屬性; renderImage 超出單張圖片的上限而以 LIMIT_EXCEEDED 拒絕時, maxScale 屬性提供能容納的最大 scale
* `新增` xlsx.fill 方法支援 format 選項參數, 用於指定輸出格式 (xlsx, xlsm, xls 或 ods), 優先於輸出路徑的副檔名
* `新增` Node.js 指令碼可由 3-Probe Debugger 以等待偵錯工具的方式啟動 (需要 3-Probe Debugger 1.0.0 或以上與 AutoJs6 6.8.1 或以上): 偵錯連接埠只監聽本機 127.0.0.1, 連接埠為 0 時自動分配可用的連接埠, 同時偵錯兩個指令碼時各用各的連接埠; 偵錯工具連上之前指令碼不會開始執行, 可以停在第一行程式碼 (與 Node 的 --inspect-brk 相同), 啟動前設定好的中斷點也能命中; 等不到偵錯工具時, 可選擇到時回報錯誤並結束或照常執行
* `修復` 指令碼經由 process.binding('inspector') 能在 127.0.0.1 以外的網路位址監聽偵錯連接埠, waitForDebugger 會讓指令碼一直卡住, callAndPauseOnStart 傳錯參數會讓處理程序當機的問題
* `優化` video / audio 的 TypeScript 宣告逐項對照 3-Slate Studio 的選項: 每個方法的選項, 傳回值與時間軸 (compose) 的欄位都有確切型別, 編輯器能提示並檢查; 外掛不支援的寫法 (frames 的 webp 格式, frame / thumbnail 的 height, toGif 的 dither 字串) 不再出現在宣告中, flip 可取 both; video.record 未指定尺寸時依裝置的 H.264 編碼器能力取預設尺寸
* `優化` images.getScreenCaptureOptions 的 TypeScript 宣告增加 shared 與 participants 屬性 (需要 AutoJs6 6.8.1 或以上), 分別表示本次執行是否與其他指令碼, 執行或網頁共用螢幕擷取工作階段, 以及工作階段目前的參與者數
* `優化` speech 的 TypeScript 宣告補上 3-Macaw Speech 1.7.0 的新選項與欄位 (需要 AutoJs6 6.8.1 或以上): 辨識, listen 與 wake 的 thenListen 的 timestamps 選項及結果中附時間的逐字結果 words, wake 的 autoYield (其他應用程式錄音時讓出麥克風), speech.resident.set 的 autoYield 與 get 傳回的 paused / autoYield, 錯誤碼 MICROPHONE_BUSY, 以及功能名稱 speechTimestamps, speechPause 與 speechAutoYield; 暫停與繼續喚醒只在 AutoJs6 指令碼中提供, Node.js 中沒有對應成員
* `優化` 在 AutoJs6 6.8.1 或以上產生的打包應用中, gallery, camera, terminal, installer, plugins.tools 與 yolo 模組無法使用 (這些模組只在 AutoJs6 中提供), Node.js 與 Worker 的行為與 AutoJs6 指令碼一致: isAvailable 傳回 false, terminal.state 傳回 'unavailable', installer.status 傳回 {available: false, reason}, installer.authorizer.available 與 plugins.tools.list / providers 傳回空陣列, 其餘方法以 PACKAGED_APP_UNAVAILABLE 拒絕, 與裝置上是否安裝了對應外掛無關
* `優化` 在 AutoJs6 6.8.1 或以上產生的打包應用中, video / audio 模組只能錄製, files.batchRename 只保留歷史成員 (處理與重新命名需要的外掛只在 AutoJs6 中使用), Node.js 與 Worker 的行為與 AutoJs6 指令碼一致: video / audio 的 isAvailable 傳回 false, cancelAll 傳回 0, files.batchRename.isAvailable 傳回 false, history 傳回空陣列, deleteHistory 傳回 false, clearHistory 傳回 0, undo 以 UNDO_UNAVAILABLE 拒絕, 其餘方法以 PACKAGED_APP_UNAVAILABLE 拒絕, 與裝置上是否安裝了對應外掛無關
* `優化` 從原始碼建置外掛程式不再需要 Git LFS, Node.js 執行階段函式庫 libnode.so 會在建置時從 GitHub Release 下載並驗證
* `優化` 指向 autojs6.com 的連結改為 GitHub 上的網址 (該網域將於 2027 年 3 月到期)

# v2.1.0

###### 2026/11/01

* `新增` Node.js 與 Worker 的 ui, floaty, web, compose, terminal, toast 模組及 console 的視窗控制, rawInput / input 與 AutoJs6 指令碼一致, 介面在 AutoJs6 中顯示, 結果以 Promise 返回; 使用 terminal 需要宣告新增的 terminal 能力
* `新增` Node.js 與 Worker 的 automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, 全域性選擇器函式與 events 的按鍵, 觸控監聽與 AutoJs6 指令碼一致, 動作與查詢以 Promise 返回; 控制無障礙服務, 按鍵攔截, 觸控監聽和 yolo 需要分別宣告新增的 accessibility.service, events.key.intercept, events.touch 和 yolo 能力
* `新增` Node.js 與 Worker 的 colors.theme, gallery (需要 3-Maple Image), files.batchRename (需要 Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage 和 speech.tag; 前三項需要分別宣告新增的 theme, gallery 和 batch_rename 能力, 預設關閉; 獨立簽名的打包應用呼叫不到 3-Maple Image 與 Batch Rename
* `新增` Flow 物件的 await() 和 sync(timeout), 兩者都返回 Promise, 不會阻塞指令碼執行緒, 寫作 await chain.sync(); 超過 timeout (毫秒) 時以 TIMEOUT 錯誤拒絕, 流程繼續執行, 與 AutoJs6 指令碼相同
* `修復` terminal 會話的 waitFor 之後緊跟 write 時, 回顯很快的輸出可能被 waitFor 錯過而超時的問題
* `修復` 專案沒有 package.json 時 new Worker(__filename) 丟擲 SyntaxError 的問題
* `修復` files.open, files.toFile 和 zip 的相對路徑沒有按指令碼所在目錄解析, 找不到指令碼旁邊的檔案的問題
* `修復` Color 物件的方法出錯時報錯型別與 colors 模組不一致的問題
* `優化` files 模組讀寫共享儲存被系統拒絕 (EACCES / EPERM) 時, AutoJs6 提示一次並可跳轉到系統設定為 Node.js Runtime 授權 (Android 11 起是 "所有檔案訪問許可權", 更早是 "儲存"), 未捕獲的 fs 錯誤同樣提示; 每次執行最多一次, 錯誤本身不變
* `優化` process.exit() 之後已排的 setTimeout, setInterval 和 setImmediate 不再執行, 與原生 Node.js 一致
* `優化` sysprops.getInt / getBoolean 在屬性不存在時返回 null, timers.setIntervalExt 返回數字 id, 任務函式的選項可傳 null, 與 AutoJs6 指令碼一致
* `優化` ocr 的結果帶有隻讀的 extras 物件, 選項宣告補全 useOpenCL, mergeLine 等識別選項
* `優化` speech.models.list 的型別宣告補全 updateAvailable 和 latestVersionCode, 可據此判斷已安裝的模型有沒有新版本 (需要 3-Macaw Speech 1.4.0 或以上)

# v2.0.0

###### 2026/10/30

* `提示` 外掛程式 2.0.0 起使用 Node.js 26, 移除了 Node.js 24 中已棄用的部分介面 (例如 SlowBuffer, fs.rmdir 的 recursive 選項, fs.F_OK 等常數, assert.CallTracker 和 node:_stream_wrap), 依賴它們的指令碼需要改寫; 需要繼續使用 Node.js 24 時可以解除安裝 2.x 後安裝 1.x 版本 (專案已停止維護, 1.x 與 2.x 都不再更新)
* `提示` 直接呼叫 V8 介面編譯的 native addon (.node) 需要針對 Node.js 26 重新編譯, 基於 Node-API 的擴充功能不受影響
* `新增` Node.js 26 內建的 Temporal 全域物件, 可直接處理日期, 時間, 時區與曆法, 不需要額外安裝函式庫
* `新增` Node.js 與 Worker 的 app, shell 和 shizuku 模組與 AutoJs6 指令碼一致, 包括分身應用程式的啟動, 解除安裝與停止, 指令按 Shizuku, root, 一般 shell 的順序選擇可用的方式執行, 結果以 Promise 傳回
* `新增` Node.js 與 Worker 的系統資訊模組與 AutoJs6 指令碼一致: autojs, installer, memory, settings, sysprops, power_manager 和 autojs6:system (setScreenMetrics 同時縮放無障礙點擊與手勢座標), 以及通知開關與頻道, dialogs.build, engines 列出與停止宿主中的指令碼, plugins.extend 與 plugins.tools
* `新增` Node.js 與 Worker 的 device, sensors 和 media 模組與 AutoJs6 指令碼一致: 裝置型號, 螢幕與製造商判斷, 震動與螢幕常亮的完整用法, 感測器事件, 音樂播放與媒體掃描; 讀取裝置識別碼需要宣告新增的 device.identifiers 能力
* `新增` Node.js 與 Worker 的 colors/Color, files, zip, mime 和計時記錄器與 AutoJs6 指令碼一致; 可透過 autojs6:global 使用 dayjs, pangu.js, cheerio 和 banana-i18n, Worker 中的 axios 請求交由主執行緒執行
* `修復` rhino.install() 裝入的 Packages / java / android 代理在讀取靜態欄位, 呼叫 describe(), 呼叫靜態方法或用 new 建立物件時報錯的問題
* `修復` shell.exec 執行很快結束的指令時偶爾以 ERR_STREAM_DESTROYED 錯誤失敗的問題
* `優化` Node.js 26 不再內附 corepack, 外掛程式繼續隨附 corepack 0.36.0, 終端機用法不變
* `優化` worker_threads 模組的 TypeScript 宣告補充 WorkerPool 的選項, 取消, 逾時與診斷, 不安裝 @types/node 也有型別提示
* `優化` Node.js 執行階段函式庫改用 NDK r29 建置, 三個 ABI 繼續保持 16 KB 記憶體頁對齊; 發布驗收指令碼可執行完整裝置迴歸測試, 輸出 JSON 報告並測量冷啟動耗時
* `依賴` 升級 Node.js 24.21.0 -> 26.13.0 (V8 14.6, OpenSSL 3.5.9, ICU 78.3), 三個 ABI 均使用自建 Android 原始碼產物
* `依賴` 升級 npm 11.19.0 -> 11.20.0

##### 更多發行歷史可參閱

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-zh-Hant-TW.md)

******

### 建置

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release 建置:

```powershell
.\gradlew.bat :app:assembleRelease
```

建置參數來自 `version.properties`, 目前最低 SDK 為 24, 目標 SDK 為 37.

Node.js 執行庫 `libnode.so` (每個 ABI 一個) 不在 Git 儲存庫中, 以 gzip 壓縮檔 (`.so.gz`) 發布在 GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), 壓縮檔與解壓縮後檔案的檔名, 大小與 SHA-256 記錄在 `app/libnode.lock.json`.

- 自動下載: 建置原生程式碼之前, Gradle 工作 `:app:prepareNodeLibraries` 核對 `app/src/main/jniLibs/<abi>/libnode.so`, 檔案缺少或 SHA-256 不符時從上述 Release 下載壓縮檔, 驗證後解壓縮並再次驗證, 驗證失敗則建置失敗; 檔案相符時不需要連網.
- 手動放置: 建置時無法連網的環境, 可以先從上述 Release 下載對應 ABI 的 `.so.gz` 檔案, 解壓縮後重新命名為 `libnode.so` 放到 `app/src/main/jniLibs/<abi>/`, 建置時同樣會驗證.
- 其他下載位置: 用 Gradle 屬性 `-Pautojs6.libnode.baseUrl=<網址>` 或環境變數 `AUTOJS6_LIBNODE_BASE_URL` 指定存放這些壓縮檔的目錄, 支援 `https://`, `http://` 與 `file:///` 網址, 檔名與 Release 中的相同.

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

`strings.xml` 提供插件描述本地化; `plugin_instruction.md` 提供宿主側展示的插件使用說明. README 與 CHANGELOG 由 `.python/generate_markdown.py` 根據 JSON 來源檔案生成.

******

### 相關連結

******

- AutoJs6 文件: https://supermonster003.github.io/AutoJs6-Documentation
- Node.js 官方專案: https://github.com/nodejs/node
- Node.js 執行階段建置計劃: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
