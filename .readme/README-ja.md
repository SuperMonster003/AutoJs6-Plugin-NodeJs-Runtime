<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>AutoJs6 向け Node.js 26.13.0 ネイティブランタイムプラグイン</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### 言語 (Languages)

******

現在の README.md は次の言語に対応しています:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- 日本語 [ja] # 現在
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### 概要

******

AutoJs6 Node.js Runtime プラグインは AutoJs6 に組み込み Node.js 26.13.0 ネイティブランタイムを提供し, Node.js スクリプトとプラグインランタイムタスクを実行します. Android 17 以降では, AutoJs6 プラグインセンターで有効にする前に, このプラグインに付近のデバイスへのアクセスを許可してください. プラグインの設定ページでもローカルネットワーク権限を管理できます. 未許可の場合は無効のままとなり, 自動起動は通知せずにスキップされます. この権限はプラグインに属し, AutoJs6 の権限とは独立しています.

******

### 機能

******

- `nodejs` プラグインサービスを提供し, プラグイン ID は `nodejs`, エンジンは `nodejs` です.
- `org.autojs.plugin.nodejs.RUNTIME` を通じて同期スクリプト実行とランタイムの事前ロードをホストに公開します.
- キュー待機と実行の全体を対象とするスクリプトタイムアウトを追加し、超過時に `ERR_AUTOJS6_SCRIPT_TIMEOUT` を返すようにしました。未指定の場合は引き続き無期限で実行できます
- すべての Node.js 組み込みモジュールを Node 自身の `module.builtinModules` 一覧からそのまま返します (`dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` など); リクエスト単位のゲートが残るのは `worker_threads`, `child_process`, `inspector` とネイティブネットワークモジュールのみです (1.6.0 以降).
- ホストの明示的な要求で Debug と Release のローカル Inspector を有効化し, localhost と ADB 転送で接続
- CommonJS/ESM ソース, モジュールソース, 作業ディレクトリ, サンドボックスルート, 環境変数, stdout/stderr 結果ペイロードに対応します.
- モジュールは Node.js 自身の CommonJS / ESM ローダーで実行されます (`require`, `import()`, `import.meta`, `require(esm)`, パッケージ exports / imports はネイティブ); ランタイムは `autojs6:*` ランタイムモジュール, ホスト提供のモジュールソース, リクエスト単位の builtin ゲートのための `module.registerHooks` のみ登録します (1.6.0 以降).
- Node.js 本来の fs モジュールを使用し, ファイルへの到達可否はプラグインアプリの Android 権限のみで決まります; ランタイム独自の `/proc`, `/sys`, `/dev` 拒否はありません (1.6.0 以降).
- ホストが提供する TypeScript 出力を実行し, 実行中に作成された project `.ts`/`.mts`/`.cts` には provider-v3 compilation を要求できます. runtime 型消去 fallback と互換スイッチは削除され, direct raw dispatch は常に fail-closed です.
- ホスト能力ブローカーと live bridge を提供し, `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` などのランタイムモジュールを注入できます.
- `sample/nodejs` プロジェクトとホスト API 能力一覧 `docs/HOST-API.md` を含みます.
- プラグイン情報, 使用説明, README, CHANGELOG はスペイン語/フランス語/ロシア語/アラビア語/日本語/韓国語/英語/簡体字中国語/香港繁体字/台湾繁体字に対応します.
- マルチコール型ターミナルランチャー `libnodexe.so` と npm / corepack アセットを同梱し, `NODE_CLI_*` manifest meta-data で宣言することで, AutoJs6 ターミナル (ホスト 6.8.0 以降) が自身の uid の shell で `node`, `npm`, `npx`, `corepack`, `yarn`, `pnpm` を実行できます.
- プラグイン設定で同時実行スロットを 1-8 (既定 2), 待機キューの上限を設定可能 (既定は無制限); 超過分は FIFO で待機し, 設定変更後も受理済みの処理を保持, idleExitMs でアイドル状態の実行プロセスを解放
- 不要な Web API 初期化を抑えてスクリプト起動を高速化し, ワークスペースと Worker で Node のポータブルなモジュールコンパイルキャッシュを既定で有効化; ワークスペースのコピー間で再利用し, ソース変更時は Node が無効化
- Node.js Worker と Bun の database/sqlite API. パラメーター付きクエリ, トランザクション, 永続化に対応.
- Bun と Node.js Worker のセンサー取得と購読 API, キャンセルとリスナーの自動解放.
- Bun, Node.js と Worker のホスト Shell API, ストリーム入出力, Shizuku 許可とプロセス解放.

******

### 使用例

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

AutoJs6 プラグインセンターでプラグインをインストールして有効化し, `"nodejs";` ディレクティブで Node.js スクリプトを開始します. その他の例は `sample/nodejs` にあります.

******

### クイックスタート

******

- **インストール** — [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) から ABI に合った APK をダウンロードしてインストールします (不明な場合は `universal` を選択). あるいは `.\gradlew.bat :app:assembleDebug` でローカルビルドし `app/build/outputs/apk/debug/` からインストールします. その後 AutoJs6 のプラグインセンターで本プラグインを有効化します. Android 11 以降で共有ストレージを使う場合は, システム設定で本プラグインに「すべてのファイルへのアクセス」を許可してください. 未許可時の `EACCES` は想定動作です.
- **実行** — AutoJs6 エディタで先頭行が `"nodejs";` のスクリプトを作成し, 残りはデスクトップ Node.js と同様に記述します (CommonJS/ESM, 純 JS npm パッケージ, ネットワーク組み込みモジュールに対応). 実行すると出力がリアルタイムで流れ, いつでも停止できます. 未コンパイルの `.ts`/`.mts`/`.cts` は先にホストで JavaScript へ変換する必要があり, プラグインは `tsc` を内蔵しません.
- **エラー時の確認先** — スクリプトの失敗時はコンソールに JS スタックと 1 行のエラーコード (例: `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`) が表示されます. 詳細は `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin` でプラグインプロセスのログを確認してください. ホスト API の可用性は `docs/HOST-API.md` を参照してください.

******

### ランタイムプロファイル

******

- ランタイムスロット: `node26_13`.
- プラグイン ID: `nodejs`, エンジン: `nodejs`.
- ランタイムサービスアクション: `org.autojs.plugin.nodejs.RUNTIME`.
- ネイティブランタイムライブラリ: `libnode.so`, `libautojs6-node.so` と `libnodexe.so`.
- Intl: 完全なロケールデータ付き ICU 78 (`--with-intl=full-icu`, 1.6.0 以降; 1.5.1 から 1.5.7 は英語のみの small-icu); `Intl`, ロケール書式, 正規表現の Unicode プロパティエスケープ, Node 自身の stderr へのエラー出力はデスクトップ版 Node と一致し, `NODE_ICU_DATA` は不要です.
- Temporal: 2.0.0 から Node.js 26 組み込みの `Temporal` グローバルオブジェクトで, 日付, 時刻, タイムゾーン, 暦を追加ライブラリなしで扱えます.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`, および `universal`.
- ファイルシステム: Node.js 本来の fs モジュール, Android 権限で許可された任意のデバイスパスに到達でき, ランタイム独自の拒否はありません.
- TypeScript: ホストの出力を受け入れ, プリコンパイル済みスナップショットを対応付け, provider v3 のコンパイルを要求可能; ディスク上の raw TypeScript モジュールは Node 自身の型除去で読み込まれ, 直接ディスパッチされた raw TypeScript エントリは引き続き `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED` を返します.
- ESM: `module.registerHooks` 付きの Node.js ネイティブローダー; ライブバインディング, 循環依存, `import.meta`, `data:` URL, `require(esm)` はデスクトップと同じ.
- 能力: 同期スクリプト実行, bundle transport, ネイティブ組み込みランタイム, ホスト能力ブローカー, host capability live bridge.
- ファイルストリーム、gzip/deflate/Brotli ストリームと基本 VM 実行を正式サポート; 明示的に有効化した Inspector (Debug/Release) は localhost の範囲で正式サポート.
- 組み込み実行で ExperimentalWarning の表示を停止し、warning イベント、通常の警告、非推奨警告とエラーを維持; Node 上流 API の安定性と端末の既定動作は変更なし.
- ネイティブ Worker がネスト, MessagePort API, stdio, argv, execArgv とプリロードの継承に対応; プラグイン独自の Worker 数と起動時間の上限を削除し, resourceLimits は上書き可能な既定値に変更; WorkerPool のキュー数とタスク時間は既定で無制限, Inspector セッションは実行要求と現在のビルドに従う
- メインスクリプトと Worker で Android ネイティブアドオンを Node からロード可能; process.dlopen と .node はネイティブ動作となり, 独自の署名やハッシュ許可リストを設けない; native-addon は 3 ABI の 16 KB アラインメント済み Node-API バイナリとオフライン NDK/CMake ビルドを提供; ABI 不一致や破損は ERR_DLOPEN_FAILED などの Node エラーとなり, 端末用 NDK や Python は同梱しない
- ホストの明示的な許可により Debug と Release ビルドで Inspector を利用可能; inspector と inspector/promises は Node のネイティブモジュールを維持し, メインスクリプトと Worker で Session を使用可能, 待受は 127.0.0.1 のみでブロッキング待機は不可; 未許可時は url() が undefined を返し, 有効化と Session 作成は無効
- package_manager の install/update/remove が npm パッケージ指定を受け取り, 同梱 npm を作業領域で実行; npm.cli/exec/runScript/pack は実際の CLI を使用し, registry/プロキシ/ライフサイクル設定は npm とプロジェクトの .npmrc に従う, 出力を逐次転送して npm エラーコードを保持; CLI 資産は初回使用時のみ準備し, オブジェクト形式の要求は既存のホストローカルストア契約を維持
- Node.js 24 系: プラグイン 1.x (Node.js 24.21.0) のソースは `release/1.x` ブランチにあります. プロジェクトはメンテナンスを終了しており, 1.x と 2.x のどちらも今後更新されません.

******

### リリース履歴

******

# v2.2.0

###### 2026/12/05

* `追加` Node.js と Worker の camera モジュールを AutoJs6 スクリプトと統一 (3-Prism Camera 1.0.0 以降と AutoJs6 6.8.1 以降が必要): レンズの一覧, 撮影, セッションを開いてフレームを 1 枚ずつ解析し, フラッシュ, ズーム, 露出, フォーカスを制御して結果を Promise で返す; 各フレームはコールバックの終了後に自動で回収され, 処理が追いつかない場合は新しいフレームが古いフレームを置き換えて破棄数に数えられる; 新しい camera 能力の宣言だけでよく, フレームと写真に image 能力は不要 (写真は camera.recycle で回収); camera-frames サンプルでフレームごとの解析と撮影を示す
* `追加` カメラセッションが閉じると close イベントで理由 (script, host, pluginUi, cameraDisconnected, policy, error) を通知; ユーザーが 3-Prism Camera の画面でカメラを引き継いだ (pluginUi) 場合は今回の実行も終了し, AutoJs6 スクリプトと同じ動作
* `追加` Node.js と Worker の video / audio モジュールを AutoJs6 スクリプトと統一 (AutoJs6 6.8.1 以降が必要, トリミングや変換などの加工には 3-Slate Studio も必要): 画面録画と録音, メディア情報, トリミング, 結合, 速度変更, トランスコード, フレーム抽出, GIF 変換, ミックス, 字幕などのメソッドとその Async 形式はすべて Promise を返し, オプションの onProgress で進捗を受け取り, onStop は録画や録音の終了後に実行される; 能力の宣言は AutoJs6 スクリプトと同じで, 加工には media, 画面録画には screen_capture (音声も録る場合は media と media.recording も), 録音には media と media.recording が必要
* `追加` Node.js と Worker の speech.prepare / prepareAsync / release と speech.resident を AutoJs6 スクリプトと統一 (AutoJs6 6.8.1 以降と, 事前読み込みと常時ウェイクワードに対応した 3-Macaw Speech が必要): prepare は音声エンジンを事前に読み込み, keepLoaded を付けるとスクリプト終了後も読み込んだまま保ち, release は保持したエンジンを返す; speech.resident は常時ウェイクワードとその動作を読み書きし, 常時ウェイクのオンとオフを切り替え, on('hit') で検出を受け取る; 結果はすべて Promise で返り, プラグインまたは AutoJs6 が対応していない場合は FEATURE_UNAVAILABLE で拒否され, speech.resident.enabled は false になる
* `追加` Node.js と Worker の pdf モジュールを AutoJs6 スクリプトと統一 (3-Paper PDF 1.0.0 以降と AutoJs6 6.8.1 以降が必要): 情報, テキスト, 目次と画像の読み取り, 検索, ページの画像へのレンダリング, ページの結合 (オプションの displayNames で各ファイルの目次タイトルを指定), 分割, 抽出, 削除, 並べ替えと回転, 画像, テキストや HTML からの PDF 作成, 暗号化と復号, ドキュメントとビューアーを開くなどのメソッドとその Async 形式はすべて Promise を返し, cancel(), オプションの signal (AbortSignal) または timeoutMs (ミリ秒) で取り消せて (signal と timeoutMs を両方指定すると先に来た方が有効), オプションの onProgress で進捗を受け取る; text は {texts, pages, sources}, outline が返す目次の配列には truncated も付き, 目次が大きすぎて先頭部分だけが返されたときは true を返し, render は既定で PNG ファイルを書き出し, encoding が 'base64' のときは Base64 を返す, ファイルを書き出す結果には warnings (英語の注意) と並んで warningCodes も付き, 注意ごとの固定コードでスクリプト独自の文言を表示できる (3-Paper PDF 1.1.0 が必要, それより前の版では null); 能力の宣言は AutoJs6 スクリプトと同じで, 読み取りには files, ファイルの書き出しには files.write も, OCR には ocr も, ビューアーには files と ui が必要
* `追加` pdf モジュールに AutoJs6 スクリプトと同じフォームの読み取りと入力 (forms, fillForm), 透かし (watermark), ヘッダー, フッターとページ番号 (stamp), テキストレイヤーの追加 (addTextLayer), 圧縮 (compress), 文書情報 (setInfo) と目次 (setOutline) の変更, 検索可能な PDF の作成 (makeSearchable) などのメソッドとその Async 形式を追加し, 開いたドキュメントでも使える (3-Paper PDF 1.1.0 以降が必要, 1.0.0 では UNSUPPORTED で拒否してアップグレードを案内); files だけで済む forms 以外は files.write も, makeSearchable は ocr も必要; fillForm の values で signal または timeoutMs という名前のフィールドはフォームのフィールドとして入力され, 取り消しのオプションとしては扱わない
* `追加` pdf モジュールの引数が 32 KiB を超えると, プラグインのプライベートな一時ファイルを通して自動的に AutoJs6 に渡されるため, 長い目次の書き戻しや長いテキストからの PDF 作成ができる, 引数は最大約 16 MiB で, 超えると上限を示すエラーになる (AutoJs6 6.8.1 以降が必要)
* `追加` Node.js と Worker の xlsx モジュールを AutoJs6 スクリプトと統一 (3-Tally Sheet 1.0.0 以降と AutoJs6 6.8.1 以降が必要): xlsx, xls, csv と tsv の表の読み書き, 行の追記, 形式の変換, 結合, 分割と重複の削除, 暗号化と復号, ブックを開いてのセル, スタイル, セルの結合, 条件付き書式とデータの入力規則の編集, 大きな表のストリーミング書き出し, 表ビューアーを開くなどのメソッドとその Async 形式はすべて Promise を返し, cancel() で取り消せて, オプションの onProgress で進捗を受け取る; sheet.eachRow は行のまとまりごとにコールバックを呼ぶか, for await でまとまりごとに読み取れて, 日付は Date で読み書きする; 能力の宣言は AutoJs6 スクリプトと同じで, 読み取りには files, ファイルの書き出しには files.write も, ビューアーには files と ui が必要
* `追加` xlsx のシートは AutoJs6 スクリプトと同じく index, rows, cols と dimension のライブプロパティを持ち, 読み取るたびに現在の値を Promise で返す; 表ビューアーのセッションは AutoJs6 スクリプトと同じイベントのメンバー (emit, emitSticky, prependListener, listeners, setMaxListeners など) を持つ; ストリーミング書き出しでは await しない呼び出しもスクリプトの順序どおりに実行され, 送信が失敗するか cancel() で取り消された後はプラグインがまだ受け取っていない行だけを送り直すため, 行が重複して書き出されない
* `追加` xlsx モジュールに AutoJs6 スクリプトと同じテンプレートへの差し込み (fill), 表の画像化 (renderImage, 開いたシートでも使える), シートのグラフの追加, 読み取り, 変更と削除 (addChart, charts, updateChart, removeChart), ストリーミング書き込み中のグラフ追加 (writer.addChart) などのメソッドとその Async 形式を追加 (3-Tally Sheet 1.1.0 以降が必要, 1.0.x では UNSUPPORTED で拒否してアップグレードを案内); renderImage は出力パスを省略すると images モジュールと同じ画像を返し, images.recycle で回収する; fill, renderImage と writer.addChart は files.write も必要で, シートのグラフのメソッドは files だけで済む; 3-Tally Sheet 1.1.0 なら ods の表も読み書きできる (ストリーミング書き込みを除く)
* `追加` xlsx の XlsxError は AutoJs6 スクリプトと同じく, 分かっている場合に cause, sheet, ref プロパティを持つ; renderImage が 1 枚の画像の上限を超えて LIMIT_EXCEEDED で拒否した場合, maxScale プロパティで収まる最大の scale を示す
* `追加` xlsx.fill メソッドの format オプション, 出力形式 (xlsx, xlsm, xls または ods) の指定に使い, 出力パスの拡張子より優先される
* `追加` Node.js スクリプトを 3-Probe Debugger からデバッガー待機モードで起動可能 (3-Probe Debugger 1.0.0 以降と AutoJs6 6.8.1 以降が必要): デバッグポートは 127.0.0.1 のみで待ち受け, ポート 0 では空きポートを自動で割り当て, 2 つのスクリプトを同時にデバッグしてもそれぞれ別のポートを使用; デバッガーが接続するまでスクリプトは開始せず, 最初のコード行で停止でき (Node の --inspect-brk と同じ), 起動前に設定したブレークポイントでも停止; 時間内にデバッガーが接続しない場合は, エラーで終了するか通常どおり実行するかを選択可能
* `修正` process.binding('inspector') を通じてスクリプトが 127.0.0.1 以外のネットワークアドレスでデバッグポートを待ち受けでき, waitForDebugger でスクリプトが止まったままになり, callAndPauseOnStart に誤った引数を渡すとプロセスがクラッシュする問題
* `改善` video / audio の TypeScript 宣言を 3-Slate Studio のオプションと項目ごとに照合: 各メソッドのオプション, 戻り値, タイムライン (compose) のフィールドに正確な型が付き, エディターで補完とチェックができる; プラグインが受け付けない書き方 (frames の webp 形式, frame / thumbnail の height, toGif の dither 文字列) は宣言から削除し, flip に both を追加; video.record はサイズを指定しないとき端末の H.264 エンコーダーの能力に合わせた既定サイズを使う
* `改善` images.getScreenCaptureOptions の TypeScript 宣言に shared と participants プロパティを追加 (AutoJs6 6.8.1 以降が必要), この実行が他のスクリプト, 実行, Web ページと画面キャプチャセッションを共有しているかどうかと, セッションの現在の参加者数を示す
* `改善` speech の TypeScript 宣言に 3-Macaw Speech 1.7.0 の新しいオプションとフィールドを追加 (AutoJs6 6.8.1 以降が必要): 認識, listen, wake の thenListen の timestamps オプションと結果の時刻付きの単語 words, wake の autoYield (他のアプリが録音している間マイクを譲る), speech.resident.set の autoYield と get が返す paused / autoYield, エラーコード MICROPHONE_BUSY, 機能名 speechTimestamps, speechPause, speechAutoYield; ウェイクの一時停止と再開は AutoJs6 スクリプトでのみ提供され, Node.js には対応するメンバーはありません
* `改善` AutoJs6 6.8.1 以降で生成したパッケージアプリでは gallery, camera, terminal, installer, plugins.tools, yolo モジュールを使用できず (これらは AutoJs6 でのみ提供), Node.js と Worker は AutoJs6 スクリプトと同じ動作になる: isAvailable は false, terminal.state は 'unavailable', installer.status は {available: false, reason}, installer.authorizer.available と plugins.tools.list / providers は空の配列を返し, その他のメソッドは PACKAGED_APP_UNAVAILABLE で拒否される; デバイスに対応するプラグインがインストールされているかどうかには関係しない
* `改善` AutoJs6 6.8.1 以降で生成したパッケージアプリでは video / audio モジュールは録画 / 録音のみ, files.batchRename は履歴メンバーのみを使用でき (加工と名前変更に必要なプラグインは AutoJs6 でのみ使用), Node.js と Worker は AutoJs6 スクリプトと同じ動作になる: video / audio の isAvailable は false, cancelAll は 0, files.batchRename.isAvailable は false, history は空の配列, deleteHistory は false, clearHistory は 0 を返し, undo は UNDO_UNAVAILABLE で, その他のメソッドは PACKAGED_APP_UNAVAILABLE で拒否される; デバイスに対応するプラグインがインストールされているかどうかには関係しない
* `改善` ソースからのプラグインのビルドに Git LFS が不要になり, Node.js ランタイムライブラリ libnode.so はビルド時に GitHub Release からダウンロードして検証
* `改善` autojs6.com へのリンクを GitHub 上のアドレスに変更 (このドメインは 2027 年 3 月で期限切れ)

# v2.1.0

###### 2026/11/01

* `追加` Node.js と Worker の ui, floaty, web, compose, terminal, toast モジュールと console のウィンドウ制御, rawInput / input を AutoJs6 スクリプトと統一し, 画面を AutoJs6 に表示して結果を Promise で返す; terminal には新しい terminal 能力の宣言が必要
* `追加` Node.js と Worker の automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, グローバルセレクター関数と events のキー/タッチ監視を AutoJs6 スクリプトと統一し, 操作と照会を Promise で返す; アクセシビリティサービス制御, キーの遮断, タッチ監視, yolo にはそれぞれ新しい accessibility.service, events.key.intercept, events.touch, yolo 能力の宣言が必要
* `追加` Node.js と Worker の colors.theme, gallery (3-Maple Image が必要), files.batchRename (Batch Rename が必要), speech.speaker, speech.diarize, speech.detectLanguage, speech.tag; 最初の 3 項目にはそれぞれ新しい theme, gallery, batch_rename 能力の宣言が必要で, 既定では無効; 独立署名されたパッケージアプリは 3-Maple Image と Batch Rename を呼び出せない
* `追加` Flow オブジェクトの await() と sync(timeout) はどちらもスクリプトスレッドをブロックせず Promise を返し, await chain.sync() と記述; timeout (ミリ秒) を超えると TIMEOUT で拒否するが, フローは AutoJs6 スクリプトと同様に継続
* `修正` terminal セッションで waitFor の直後に write を呼ぶと, 高速なエコー出力を waitFor が見逃してタイムアウトすることがあった問題
* `修正` プロジェクトに package.json がないと new Worker(__filename) が SyntaxError を発生させた問題
* `修正` files.open, files.toFile, zip の相対パスがスクリプトのディレクトリを基準に解決されず, 同じ場所のファイルを見つけられなかった問題
* `修正` Color オブジェクトのメソッドのエラー型が colors モジュールと一致しなかった問題
* `改善` files モジュールの共有ストレージへの読み書きがシステムに拒否されると (EACCES / EPERM), AutoJs6 が Node.js Runtime に許可を与えるシステム設定への案内を表示 (Android 11 以降は "すべてのファイルへのアクセス", 以前は "ストレージ"); 未捕捉の fs エラーでも実行ごとに最大 1 回表示し, エラー自体は変更しない
* `改善` process.exit() 後は登録済みの setTimeout, setInterval, setImmediate を実行せず, ネイティブの Node.js と一致
* `改善` sysprops.getInt / getBoolean はプロパティがない場合に null を返し, timers.setIntervalExt は数値 id を返し, タスク関数のオプションは null を許容して AutoJs6 スクリプトと一致
* `改善` ocr の結果に読み取り専用の extras オブジェクトを追加し, オプション宣言に useOpenCL, mergeLine などの認識オプションを追加
* `改善` speech.models.list の型宣言に updateAvailable と latestVersionCode を追加し, インストール済みモデルの更新を判定可能 (3-Macaw Speech 1.4.0 以降が必要)

# v2.0.0

###### 2026/10/30

* `ヒント` プラグイン 2.0.0 から Node.js 26 で動作し, Node.js 24 で非推奨だった一部の API (SlowBuffer, fs.rmdir の recursive オプション, fs.F_OK などの定数, assert.CallTracker, node:_stream_wrap など) が削除されたため, これらを使うスクリプトは書き換えが必要; Node.js 24 を使い続けるには 2.x をアンインストールしてから 1.x 版をインストール (プロジェクトはメンテナンスを終了しており, 1.x と 2.x のどちらも今後更新されません)
* `ヒント` V8 の API を直接使ってビルドした native addon (.node) は Node.js 26 向けに再ビルドが必要, Node-API ベースの拡張は影響なし
* `追加` Node.js 26 組み込みの Temporal グローバルオブジェクトで, 追加ライブラリなしに日付, 時刻, タイムゾーン, 暦を扱える
* `追加` Node.js/Worker に AutoJs6 スクリプトと同じ app, shell, shizuku モジュールを追加, デュアル (クローン) アプリの起動, アンインストール, 停止を含み, コマンドは Shizuku, root, 通常の shell のうち最初に使えるもので実行され Promise を返す
* `追加` Node.js/Worker に AutoJs6 スクリプトと同じシステム情報モジュールを追加: autojs, installer, memory, settings, sysprops, power_manager, autojs6:system (setScreenMetrics はアクセシビリティのクリックとジェスチャー座標も拡大縮小), 通知のスイッチとチャネル, dialogs.build, ホストのスクリプトを一覧, 停止する engines, plugins.extend と plugins.tools
* `追加` Node.js/Worker に AutoJs6 スクリプトと同じ device, sensors, media モジュールを追加: 端末モデル, 画面とメーカーの判定, 振動と画面点灯維持の全オプション, センサーイベント, 音楽再生とメディアスキャン; 端末識別子の読み取りには新しい device.identifiers 能力の宣言が必要
* `追加` Node.js/Worker に AutoJs6 スクリプトと同じ colors/Color, files, zip, mime, 計時レコーダーを追加; autojs6:global から dayjs, pangu.js, cheerio, banana-i18n を利用でき, Worker の axios リクエストはメインスレッドが処理
* `修正` rhino.install() で導入した Packages / java / android プロキシで, 静的フィールドの読み取り, describe() の呼び出し, 静的メソッドの呼び出し, new によるオブジェクト生成がエラーになる問題
* `修正` すぐに終了するコマンドで shell.exec がまれに ERR_STREAM_DESTROYED エラーで失敗する問題
* `改善` Node.js 26 は corepack を同梱しなくなったが, プラグインは引き続き corepack 0.36.0 を同梱し, ターミナルでの使い方は変わらない
* `改善` worker_threads の TypeScript 宣言に WorkerPool のオプション, キャンセル, タイムアウト, 診断を追加, @types/node なしでも型が付く
* `改善` Node.js ランタイムライブラリを NDK r29 でビルドし, 3 つの ABI で 16 KB ページアラインメントを維持; リリース受け入れスクリプトは端末での完全な回帰テスト, JSON レポート出力, コールドスタート計測に対応
* `依存関係` Node.js 24.21.0 -> 26.13.0 に更新 (V8 14.6, OpenSSL 3.5.9, ICU 78.3), 3 つの ABI すべてで Android 向けにソースからビルドしたライブラリを使用
* `依存関係` npm 11.19.0 -> 11.20.0 に更新

##### その他のリリース履歴

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-ja.md)

******

### ビルド

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release ビルド:

```powershell
.\gradlew.bat :app:assembleRelease
```

ビルドパラメータは `version.properties` から取得されます, 現在の最小 SDK は 24, ターゲット SDK は 37 です.

Node.js ランタイムライブラリ `libnode.so` (ABI ごとに 1 つ) は Git リポジトリに含まれず, gzip 圧縮ファイル (`.so.gz`) として GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0) で公開されています. 圧縮ファイルと展開後のファイルのファイル名, サイズ, SHA-256 は `app/libnode.lock.json` に記録されています.

- 自動ダウンロード: ネイティブコードのビルド前に Gradle タスク `:app:prepareNodeLibraries` が `app/src/main/jniLibs/<abi>/libnode.so` を確認し, ファイルがないか SHA-256 が一致しない場合は上記の Release から圧縮ファイルをダウンロードして検証し, 展開してから再度検証します. 検証に失敗するとビルドは失敗します. ファイルが一致する場合はネットワークに接続しません.
- 手動配置: ビルド時にネットワークに接続できない環境では, 上記の Release から各 ABI の `.so.gz` ファイルをダウンロードして展開し, `libnode.so` に名前を変えて `app/src/main/jniLibs/<abi>/` に置いてください. ビルド時に同じように検証されます.
- 別のダウンロード元: Gradle プロパティ `-Pautojs6.libnode.baseUrl=<URL>` または環境変数 `AUTOJS6_LIBNODE_BASE_URL` に, これらの圧縮ファイルを Release と同じファイル名で置いたディレクトリを指定します. `https://`, `http://`, `file:///` のアドレスに対応しています.

******

### リソース構成

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` はローカライズされたプラグイン説明を提供します; `plugin_instruction.md` はホストに表示される使用説明を提供します. README と CHANGELOG は `.python/generate_markdown.py` により JSON ソースから生成されます.

******

### 関連リンク

******

- AutoJs6 ドキュメント: https://supermonster003.github.io/AutoJs6-Documentation
- Node.js 公式プロジェクト: https://github.com/nodejs/node
- Node.js ランタイムビルド計画: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
