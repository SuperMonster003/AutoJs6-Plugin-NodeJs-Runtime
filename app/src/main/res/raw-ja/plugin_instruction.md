AutoJs6 Node.js Runtime は AutoJs6 に Node.js 26 のランタイムを提供します. `"nodejs";` で始まるスクリプトと Node.js プロジェクトは本プラグインで実行され, Node.js の組み込みモジュール, npm パッケージと AutoJs6 のスクリプト機能を使えます. AutoJs6 のターミナルにも `node`, `npm` などのコマンドを提供します.

### はじめに

1. AutoJs6 のプラグインセンターで本プラグインが有効になっていることを確認します.
2. AutoJs6 でスクリプトを新規作成し, 1 行目に `"nodejs";` と書き, 残りを Node.js のコードとして書いて実行します.
3. 共有ストレージ (例えば `/sdcard`) を読み書きする場合は, システム設定で本プラグインにストレージ権限 (Android 11 以降はすべてのファイルへのアクセス) を付与します.

### 主な機能

- **Node.js 26**: 組み込みモジュール, CommonJS と ESM, Worker, `Temporal` などはデスクトップ版 Node.js と同じように動作し, `Intl` は完全なロケールデータを備えます.
- **npm パッケージ**: 純粋な JavaScript の npm パッケージはそのまま使え, Android 向けにビルドされたネイティブアドオン (`.node`) も読み込めます.
- **AutoJs6 モジュール**: `require()` で AutoJs6 の console ウィンドウ, files, images, ui, toast などのモジュールを使えます. メソッドは Promise を返します.
- **AutoJs6 のターミナル**: AutoJs6 のターミナルで `node`, `npm`, `npx`, `corepack`, `yarn`, `pnpm` を実行できます.
- **実行設定**: AutoJs6 のプラグインセンターから本プラグインの設定ページ ("プラグインの設定ページを開く") を開くと, "同時実行スロット数" (1 - 8, 既定は 2) と "待機キューの上限" (既定は無制限) を調整できます.

### スクリプトでの使い方

1 行目の `"nodejs";` で本プラグインが実行することを示し, それ以外はデスクトップ版 Node.js と同じです:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

AutoJs6 のモジュールのメソッドは Promise を返すため `await` が必要です (console ウィンドウの表示には AutoJs6 のフローティングウィンドウ権限が必要です):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- `.cjs` と `.mjs` ファイル, および `project.json` の `type` が `"node"` のプロジェクトも本プラグインで実行されます.
- プロジェクトが `project.json` の `node.permissions` で機能を宣言する場合は, スクリプトが使う AutoJs6 の機能 (例えば `files`, `ui`) をすべて列挙する必要があります.
- スクリプトの実行時間は既定では無制限で, いつでも停止できます. プロジェクトは `node.timeoutMs` (ミリ秒) で制限時間を設定できます.

### 動作要件

- Android 7.0 以降, AutoJs6 6.8.0 以降. arm64-v8a, armeabi-v7a, x86_64 のデバイスに対応します.
- camera, pdf, xlsx, video などのモジュールには AutoJs6 6.8.1 以降が必要で, 一部はその機能を提供するプラグインも必要です.
- 共有ストレージの読み書きには本プラグインのストレージ権限 (Android 11 以降はすべてのファイルへのアクセス) が必要です. この権限は本プラグイン自身のもので, AutoJs6 の許可とは独立しています.
- Android 17 以降では, 本プラグインを有効にする前に "ローカルネットワークへのアクセス" の案内で本プラグインに付近のデバイスを許可する必要があります.

### よくある質問

**スクリプトが Node.js で実行されない理由**

スクリプトの最初の文が `"nodejs";` であるか, ファイルの拡張子が `.cjs` または `.mjs` である必要があります. この行のない通常の `.js` ファイルは AutoJs6 に組み込まれた Rhino エンジンで実行されます.

**ファイルの読み書きで EACCES が発生する理由**

本プラグインに共有ストレージへのアクセス権がありません. システム設定で AutoJs6 Node.js Runtime にすべてのファイルへのアクセスを許可してから再実行してください. `Download`, `Documents` などの公開フォルダでスクリプト自身が作成したファイルには不要です.

**複数のスクリプトを同時に実行すると待たされる理由**

同時に実行できる Node.js スクリプトの数は "同時実行スロット数" (既定は 2) で制限され, それを超えたスクリプトは順番に待機します. 本プラグインの設定ページで調整できます.

Node.js スクリプトで使える AutoJs6 のモジュールと書き方は [AutoJs6 ドキュメント > ランタイム API (Runtime APIs)](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) を, プロジェクトの設定は [プロジェクト設定 (Project Config)](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig) を, その他の情報は [プロジェクトページ](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime) を参照してください.
