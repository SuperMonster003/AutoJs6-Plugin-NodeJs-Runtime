AutoJs6 Node.js Runtime 為 AutoJs6 提供 Node.js 26 執行環境: 以 `"nodejs";` 開頭的指令碼與 Node.js 專案由本外掛執行, 可以使用 Node.js 內建模組, npm 套件與 AutoJs6 的指令碼能力. 本外掛同時為 AutoJs6 的終端機提供 `node`, `npm` 等指令.

### 開始使用

1. 確認 AutoJs6 外掛中心裡本外掛已啟用.
2. 在 AutoJs6 中新增指令碼, 第一行寫 `"nodejs";`, 其餘按 Node.js 的寫法撰寫, 然後執行.
3. 需要讀寫共用儲存空間 (例如 `/sdcard`) 時, 在系統設定中為本外掛授予儲存空間權限 (Android 11 以上為所有檔案存取權).

### 主要功能

- **Node.js 26**: 內建模組, CommonJS 與 ESM, Worker, `Temporal` 等與桌面版 Node.js 一致, `Intl` 帶完整的地區資料.
- **npm 套件**: 可以直接使用純 JavaScript 的 npm 套件, 也可以載入為 Android 編譯的原生擴充 (`.node`).
- **AutoJs6 模組**: 透過 `require()` 使用 AutoJs6 的 console 視窗, files, images, ui, toast 等模組, 方法回傳 Promise.
- **AutoJs6 終端機**: 在 AutoJs6 的終端機中執行 `node`, `npm`, `npx`, `corepack`, `yarn` 與 `pnpm`.
- **執行設定**: 在 AutoJs6 外掛中心開啟本外掛的設定頁 ("開啟外掛設定頁"), 可以調整 "平行執行槽數" (1 - 8, 預設 2) 與 "排隊上限" (預設不限).

### 在指令碼中使用

第一行的 `"nodejs";` 表示由本外掛執行, 其餘與桌面版 Node.js 相同:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

使用 AutoJs6 的模組時, 方法回傳 Promise, 需要 `await` (顯示主控台視窗需要 AutoJs6 的懸浮視窗權限):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- `.cjs` 與 `.mjs` 檔案, 以及 `project.json` 中 `type` 為 `"node"` 的專案, 同樣由本外掛執行.
- 專案在 `project.json` 的 `node.permissions` 中宣告能力時, 須列出指令碼用到的全部 AutoJs6 能力 (例如 `files`, `ui`).
- 指令碼預設不限執行時長, 可隨時停止; 專案可以用 `node.timeoutMs` (毫秒) 設定執行時限.

### 執行需求

- Android 7.0 或更高版本, AutoJs6 6.8.0 或更高版本; 支援 arm64-v8a, armeabi-v7a 與 x86_64 裝置.
- camera, pdf, xlsx, video 等模組需要 AutoJs6 6.8.1 或更高版本, 部分模組還需要安裝提供該功能的外掛.
- 讀寫共用儲存空間需要為本外掛授予儲存空間權限 (Android 11 以上為所有檔案存取權). 此權限屬於本外掛自身, 與 AutoJs6 的授權相互獨立.
- Android 17 以上, 啟用本外掛前需要在 "本機網路存取" 提示中為本外掛允許鄰近裝置.

### 常見問題

**指令碼沒有由 Node.js 執行的原因**

指令碼的第一個陳述式須為 `"nodejs";`, 或使用 `.cjs`, `.mjs` 副檔名. 沒有這一行的一般 `.js` 檔案由 AutoJs6 內建的 Rhino 引擎執行.

**讀寫檔案時出現 EACCES 的原因**

本外掛沒有取得共用儲存空間的存取權限. 在系統設定中為 AutoJs6 Node.js Runtime 授予所有檔案存取權後重新執行; 在 `Download`, `Documents` 等公用目錄中讀寫自己建立的檔案不需要該權限.

**多個指令碼同時執行時需要等待的原因**

同時執行的 Node.js 指令碼數受 "平行執行槽數" 限制 (預設 2), 超出的指令碼依序排隊. 可以在本外掛的設定頁中調整.

Node.js 指令碼可以使用的 AutoJs6 模組與寫法見 [AutoJs6 文件 > 執行環境 API (Runtime APIs)](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis), 專案設定見 [專案設定 (Project Config)](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig), 其他資訊見 [專案主頁](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime).
