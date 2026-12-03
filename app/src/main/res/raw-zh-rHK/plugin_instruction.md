AutoJs6 Node.js Runtime 為 AutoJs6 提供 Node.js 26 運行時: 以 `"nodejs";` 開頭的腳本與 Node.js 項目由本插件執行, 可以使用 Node.js 內建模塊, npm 包與 AutoJs6 的腳本能力. 本插件同時為 AutoJs6 的終端提供 `node`, `npm` 等命令.

### 開始使用

1. 確認 AutoJs6 插件中心裏本插件已啟用.
2. 在 AutoJs6 中新建腳本, 第一行寫 `"nodejs";`, 其餘按 Node.js 的寫法編寫, 然後運行.
3. 需要讀寫共享存儲 (例如 `/sdcard`) 時, 在系統設置中為本插件授予存儲權限 (Android 11 及以上為所有檔案存取權限).

### 主要功能

- **Node.js 26**: 內建模塊, CommonJS 與 ESM, Worker, `Temporal` 等與桌面版 Node.js 一致, `Intl` 帶完整的區域數據.
- **npm 包**: 可以直接使用純 JavaScript 的 npm 包, 也可以加載為 Android 編譯的原生擴展 (`.node`).
- **AutoJs6 模塊**: 通過 `require()` 使用 AutoJs6 的 console 窗口, files, images, ui, toast 等模塊, 方法返回 Promise.
- **AutoJs6 終端**: 在 AutoJs6 的終端中運行 `node`, `npm`, `npx`, `corepack`, `yarn` 與 `pnpm`.
- **執行設定**: 在 AutoJs6 插件中心打開本插件的設置頁 ("開啟插件設定頁"), 可以調整 "並行執行槽數" (1 - 8, 默認 2) 與 "排隊上限" (默認不限).

### 在腳本中使用

第一行的 `"nodejs";` 表示由本插件執行, 其餘與桌面版 Node.js 相同:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

使用 AutoJs6 的模塊時, 方法返回 Promise, 需要 `await` (顯示控制台窗口需要 AutoJs6 的懸浮窗權限):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- `.cjs` 與 `.mjs` 文件, 以及 `project.json` 中 `type` 為 `"node"` 的項目, 同樣由本插件執行.
- 項目在 `project.json` 的 `node.permissions` 中聲明能力時, 須列出腳本用到的全部 AutoJs6 能力 (例如 `files`, `ui`).
- 腳本默認不限執行時長, 可隨時停止; 項目可以用 `node.timeoutMs` (毫秒) 設置執行時限.

### 運行要求

- Android 7.0 或更高版本, AutoJs6 6.8.0 或更高版本; 支持 arm64-v8a, armeabi-v7a 與 x86_64 設備.
- camera, pdf, xlsx, video 等模塊需要 AutoJs6 6.8.1 或更高版本, 部分模塊還需要安裝提供該功能的插件.
- 讀寫共享存儲需要為本插件授予存儲權限 (Android 11 及以上為所有檔案存取權限). 此權限屬於本插件自身, 與 AutoJs6 的授權相互獨立.
- Android 17 及以上, 啟用本插件前需要在 "本地網絡存取" 提示中為本插件允許附近的裝置.

### 常見問題

**腳本沒有由 Node.js 執行的原因**

腳本的第一條語句須為 `"nodejs";`, 或使用 `.cjs`, `.mjs` 後綴. 沒有這一行的普通 `.js` 文件由 AutoJs6 自帶的 Rhino 引擎執行.

**讀寫文件時出現 EACCES 的原因**

本插件沒有獲得共享存儲的存取權限. 在系統設置中為 AutoJs6 Node.js Runtime 授予所有檔案存取權限後重新運行; 在 `Download`, `Documents` 等公共目錄中讀寫自己創建的文件不需要該權限.

**多個腳本同時運行時需要等待的原因**

同時運行的 Node.js 腳本數受 "並行執行槽數" 限制 (默認 2), 超出的腳本依次排隊. 可以在本插件的設置頁中調整.

Node.js 腳本可以使用的 AutoJs6 模塊與寫法見 [AutoJs6 文檔 > 運行時 API (Runtime APIs)](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis), 項目配置見 [項目配置 (Project Config)](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig), 其他信息見 [項目主頁](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime).
