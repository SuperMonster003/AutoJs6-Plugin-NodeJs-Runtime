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

# v1.32.0

###### 2026/10/29

* `追加` Node.js/Bun/Worker の ai.agent タスク制御とイベント, 登録済みスクリプトのコンテキストと結果, パッケージ化アプリの明示的な認可
* `追加` Node.js/Worker に AutoJs6 スクリプトと同じ util, species, s13n, fmt/cvt, jsox ツールモジュールとグローバルデータ関数を追加, autojs6:util などのモジュール名で読み込み
* `修正` chooseFiles() の直後に web.cancelFileChooser() を呼ぶとファイル選択画面が閉じない場合がある問題
* `改善` jsox とバイト単位換算の結果とエラーを AutoJs6 スクリプトと一致させ, jsox.extend/extendAll は現在のスレッドの Math, Array, Number を直接拡張

# v1.31.0

###### 2026/10/22

* `追加` Node.js, Bun と Worker の AI テキスト生成, ストリーミング, モデル一覧と永続セッション, キャンセルと 3-Stone AI によるパッケージアプリごとの許可に対応

# v1.30.0

###### 2026/10/21

* `追加` Node.js, Bun と Worker の Flow within/scope による検索範囲の継承, コンパス移動と結果の射影, および press/swipe/gesture/gestures のオーバーロード

# v1.29.0

###### 2026/10/21

* `追加` Node.js, Bun と Worker の Flow 高度なクリック, スクロール, 入力, リスト収集と実際のイベント待機, 監視準備完了, スナップショット検証とキャンセルに対応

# v1.28.0

###### 2026/10/21

* `追加` Node.js, Bun, Worker 向けの flow 非同期チェーンと条件/安定性待機, 分岐のキャンセル, ステップの再試行, ホスト画面のスナップショットに対応

# v1.27.0

###### 2026/10/21

* `追加` Node.js/Worker: メールアカウント接続, メール操作, 添付ファイルとメールボックス監視, キャンセルと Worker 終了時の解放

# v1.26.0

###### 2026/10/21

* `追加` Node.js/Worker: EPUB 書籍の読み込み, リソース出力, 検索とイベント付きリーダーセッション

# v1.25.0

###### 2026/10/20

* `追加` Node.js/Bun/Worker の speech 音声認識とモデル管理 API で WAV/PCM, 書き起こしとウェイクワードのセッション, モデルのインストールとインポート, 音声合成とキャンセル時の解放に対応

# v1.24.0

###### 2026/10/20

* `追加` Node.js/Bun/Worker の音声合成 API でエンジンと音声の照会, 読み上げ, 無音, 音声ファイル合成とタスクイベントに対応

# v1.23.0

###### 2026/10/20

* `追加` Node.js/Bun/Worker の Java コールバック, サブクラス生成と JAR/DEX 読み込みで Promise の戻り値, 親クラス呼び出しと終了時の解放に対応

# v1.22.0

###### 2026/10/20

* `追加` Node.js/Bun/Worker の Java/Android 相互運用で公開コンストラクターとメンバー, 配列, 正確な long 値, 明示的なオーバーロードとアプリの Context ハンドルに対応
* `修正` Node.js のホストモジュールに java.new などの予約語があると ESM インポートが失敗する問題

# v1.21.0

###### 2026/10/19

* `追加` Node.js, Bun と Worker の Android オブジェクトヘルパー, Paint, ColorStateList, テーマ色と FileProvider URI
* `追加` Node.js と Bun の永続的なカレンダーと IntentTask API, 毎日, 毎週, 毎月, 毎年, 単発, カウントダウンとブロードキャストのタスク

# v1.20.0

###### 2026/10/19

* `追加` Bun と Node.js Worker のデバイス制御とダイアログ API, 明るさ, 音量と独立したウィンドウ解放

# v1.19.0

###### 2026/10/19

* `追加` Bun と Node.js Worker のホストイベントと通知 API, 独立した購読と通知の解放

# v1.18.0

###### 2026/10/19

* `追加` Bun, Node.js と Worker のホスト Shell API, ストリーム入出力, Shizuku 許可とプロセス解放

# v1.17.0

###### 2026/10/19

* `追加` Bun と Node.js Worker のセンサー取得と購読 API, キャンセルとリスナーの自動解放
* `修正` 取得のキャンセル, ポーリング失敗, ホスト終了時の登録によるセンサーリスナーの残留

# v1.16.0

###### 2026/10/19

* `追加` Node.js Worker と Bun の database/sqlite API. パラメーター付きクエリ, トランザクション, 永続化に対応
* `修正` database/sqlite.open がオブジェクト引数の timeoutMs/signal を無視し, 空のオブジェクトを有効なデータベース名として扱う問題

# v1.15.0

###### 2026/10/18

* `追加` Node.js/Bun の WebView 画面共有アダプター, フォアグラウンドサービスによる録音とネイティブのバックグラウンド動画録画, Node Worker にも対応

# v1.14.0

###### 2026/10/18

* `追加` WebView の getUserMedia/MediaRecorder による音声と動画のストリーミング, ページの Promise 待機, Android メディア権限の明示的な要求と Worker のライフサイクル管理

# v1.13.0

###### 2026/10/18

* `追加` Node.js/Worker: WebView の動画撮影と前面での AAC/M4A 録音, メディア設定, 選択待ち時間の指定と一時ファイルの削除

# v1.12.0

###### 2026/10/18

* `追加` Node.js/Worker: WebView のフルサイズ写真撮影, 保存先とディレクトリの選択, 文書バイトの読み取り, blob/data の分割ダウンロードと選択先への出力

# v1.11.0

###### 2026/10/18

* `追加` Node.js/Worker: WebView の HTTP(S) ダウンロード, システムファイル選択, 非同期 WebViewClient/WebChromeClient コールバックとネイティブのナビゲーションおよびリソース規則

# v1.10.0

###### 2026/10/18

* `追加` Node.js/Worker: WebView のページ読み込みと JavaScript 戻り値, Drawer パネル, Toolbar ナビゲーションとメニュー, ViewPager ページと非同期ネイティブイベント

# v1.9.0

###### 2026/10/18

* `追加` Node.js が一般的な XML フォームとレイアウト, ネイティブ View の非同期プロパティ操作, 順序付き代入, エラー復旧と Worker 呼び出しに対応

# v1.8.0

###### 2026/10/18

* `追加` Node.js が実行に属する View ハンドル, 非同期 AndroidView ファクトリー, XML Compose コンテナへの接続, Worker 終了時の解放とパッケージ化アプリに対応

# v1.7.0

###### 2026/10/18

* `追加` Node.js プロジェクトとスクリプトを独立した署名のアプリにパッケージ化し, 外部 Node.js Runtime プラグインで実行できるようにし, 利用できない場合はインストール手順を表示
* `追加` screen_metrics と autojs6:compat に現在の画面を使う非同期 cX/cY/cXy/cYx と実行ごとの変換基準値を追加し, カバレッジ検査と ESM サンプルを整備
* `追加` Node.js と Bun が非同期 OpenCC 変換と画像のエンコード, デコード, ピクセル読み取り, 変換, 色検索に対応; Bun の画像ファイルアクセスは個別に許可
* `追加` Node.js Worker が親ランタイム経由の OpenCC と画像モジュールに対応し, CJS, ESM, 入れ子の Worker と画像バイナリ転送を提供
* `追加` Node.js Worker が pinyin, pinyin4j, コンソール操作と座標変換に対応し, 親の実行状態を共有しながらネイティブ出力を維持
* `追加` Node.js のメインスレッドと Worker が H.264 MP4 画面録画, マイク/再生/ミックス AAC 音声, 録画中のスクリーンショット, Worker の未保存録画の破棄に対応
* `追加` Node.js images が高度なフィルター, 色空間変換, 複数色検索, 円検出, 類似度指標と URL 読み込みに対応
* `追加` Node.js images が SIFT/ORB 特徴抽出と照合, シーン座標と ObjectFrame の幾何情報, 実行単位の Mat/特徴ハンドル管理に対応
* `追加` Node.js images が PNG 量子化と圧縮, 品質/メモリ指標, バイナリ結果とファイル記述子への出力に対応
* `追加` Node.js UI と Compose がネイティブレイアウト, データコンポーネント, リアクティブ状態, ウィンドウイベント, 個別権限と自動クリーンアップに対応
* `修正` Pinyin/Pinyin4j を小規模な辞書から実際のホストプロバイダーへの非同期呼び出しに変更; Android コンソール操作はホストで実行して Promise を返し, アクセシビリティのジェスチャーと input_observer の型宣言を補完
* `修正` Node.js images.captureScreen が画面取得の許可オプションを画像処理に渡し, 通常のスクリーンショットと録画中の取得が拒否される問題
* `依存関係` Node.js 24.21.0 の Android ランタイムに OpenSSL 3.5.9 のセキュリティ修正をバックポート

# v1.6.0

###### 2026/10/09

* `追加` プラグイン設定で同時実行スロットを 1-8 (既定 2), 待機キューの上限を設定可能 (既定は無制限); 超過分は FIFO で待機し, 設定変更後も受理済みの処理を保持, idleExitMs でアイドル状態の実行プロセスを解放
* `修正` プロジェクトウィザードが対応済みのネイティブ依存関係, npm ライフサイクルスクリプト, package exports と Inspector を利用不可と誤判定する問題を修正し, ホスト権限宣言の確認は維持
* `改善` fs, fs/promises および node:sqlite は Node.js 本来のモジュールになりました: ランタイム独自の /proc, /sys, /dev 拒否とパス検証ラッパーを撤去し, ファイルへの到達可否は Android の権限のみで決まり, 非同期ファイル API はイベントループを塞がず libuv スレッドプールで実行され, パスエラーは Node.js 本来のコードを返します (ERR_AUTOJS6_FS_NUL_BYTE, ERR_AUTOJS6_FS_PATH_ESCAPE, ERR_AUTOJS6_FS_SCOPED_PATH および ERR_AUTOJS6_SQLITE_FILE_OPERATION_UNSUPPORTED はファイル / データベース操作から発生しなくなりました)
* `改善` process.cwd と process.chdir は Node.js 本来の動作になり, 実行開始時に実際の chdir で作業ディレクトリへ移動し, 相対パスは Node.js 自身が解決します
* `改善` node:sqlite の ATTACH (バインドパラメータや式によるファイル名を含む), VACUUM INTO, ディレクトリ PRAGMA および setAuthorizer は SQLite 本来の動作となり, enableLoadExtension と allowExtension は Node.js 本来の状態チェックに従います
* `改善` Node.js ランタイムライブラリを完全な ICU データで構築 (--with-intl=full-icu) し, Intl とロケール書式がデスクトップ版 Node.js と一致, NODE_ICU_DATA は不要になりました
* `改善` crypto.createPrivateKey と署名 API が file: URL 形式の OpenSSL STORE 鍵入力を受け付けます (Android 向けの無効化パッチを撤去)
* `改善` すべての Node.js 組み込みモジュール (cluster, domain, repl, trace_events, wasi, constants, node:sea など) を Node 自身の module.builtinModules 一覧からそのまま返すようになり, require, require.resolve, import, process.getBuiltinModule, module.isBuiltin はデスクトップ版と同じ動作になりました; リクエスト単位のゲートが残るのは worker_threads, child_process, inspector とネイティブネットワークモジュールのみで, node:wasi は /proc 境界の撤去とともに開放されました (tracing を含まない現在の libnode では trace_events は Node と同様に ERR_TRACE_EVENTS_UNAVAILABLE を投げます)
* `改善` process は exit のライフサイクル処理のみを保持; dlopen, abort, kill, umask, binding, report, features と POSIX ID 呼び出しは Node 本来の実装を使用; os はネイティブで homedir と tmpdir は HOME/TMPDIR に従い, userInfo は Android アプリのユーザーを返す
* `改善` プラグイン情報 (INFO) とランタイム診断の supportedAbis は, ビルド時にマニフェストへ書き込まれる org.autojs.plugin.contract.SUPPORTED_ABIS meta-data (AutoJs6-Gradle-Platform-Versions 1.9.0 以降の nativeAlignment プラグイン) から取得するようになり, インストール済みの split ではなくプラグインがビルドされた全 ABI を表します; meta-data がない場合はインストール済み APK にパッケージされた ABI にフォールバックし, 手書きの ABI 定数は削除
* `改善` モジュール読み込みは Node.js 自身の CommonJS / ESM ローダーになり, require, require.resolve, require.cache, require.extensions, Module._resolveFilename, module.register, import(), import.meta, require(esm) はすべてネイティブ, エントリは Node のメインモジュールとして実行 (require.main === module, __filename / process.argv[1] は realpath); ランタイムは module.registerHooks のみ登録し, autojs6:* ランタイムモジュールと互換 shim (autojs6: scheme, 同名の npm パッケージは引き続き shim より優先), リクエスト単位の builtin ゲート, リクエスト添付 / provider 実体化 / TypeScript スナップショットのモジュールソースとエントリのインラインソースを提供; vm.SourceTextModule 自前リンカー, 独自 resolver, 動的 import() の書き換え, eval / Function ガードは撤去, esmEnabled / dynamicImportEnabled リクエストキーは無効化
* `改善` ネイティブ Worker がネスト, MessagePort API, stdio, argv, execArgv とプリロードの継承に対応; プラグイン独自の Worker 数と起動時間の上限を削除し, resourceLimits は上書き可能な既定値に変更; WorkerPool のキュー数とタスク時間は既定で無制限, Inspector セッションは実行要求と現在のビルドに従う
* `改善` Worker とネストした Worker から親の MessagePort 経由で autojs6:bridge.callAutoJs を利用可能; ホスト broker の権限検査, エラー, タイムアウトとキャンセルを維持し, worker-host-bridge で実際のホスト端末情報の取得を示す; ブリッジ API の TypeScript 宣言を提供
* `改善` 未コンパイルの .ts / .mts / .cts のエントリーとインポート先は、引き続きホスト Compiler が生成した JavaScript を必要とします。スナップショットの対応付けと provider v3 のオンデマンドコンパイルを維持し、従来の AutoJs6 ESM / 動的インポートエラーコードを Node 本来のエラーに置き換えました。
* `改善` メインスクリプトと Worker で Android ネイティブアドオンを Node からロード可能; process.dlopen と .node はネイティブ動作となり, 独自の署名やハッシュ許可リストを設けない; native-addon は 3 ABI の 16 KB アラインメント済み Node-API バイナリとオフライン NDK/CMake ビルドを提供; ABI 不一致や破損は ERR_DLOPEN_FAILED などの Node エラーとなり, 端末用 NDK や Python は同梱しない
* `改善` ホストの明示的な許可により Debug と Release ビルドで Inspector を利用可能; inspector と inspector/promises は Node のネイティブモジュールを維持し, メインスクリプトと Worker で Session を使用可能, 待受は 127.0.0.1 のみでブロッキング待機は不可; 未許可時は url() が undefined を返し, 有効化と Session 作成は無効
* `改善` package_manager の install/update/remove が npm パッケージ指定を受け取り, 同梱 npm を作業領域で実行; npm.cli/exec/runScript/pack は実際の CLI を使用し, registry/プロキシ/ライフサイクル設定は npm とプロジェクトの .npmrc に従う, 出力を逐次転送して npm エラーコードを保持; CLI 資産は初回使用時のみ準備し, オブジェクト形式の要求は既存のホストローカルストア契約を維持
* `改善` 不要な Web API 初期化を抑えてスクリプト起動を高速化し, ワークスペースと Worker で Node のポータブルなモジュールコンパイルキャッシュを既定で有効化; ワークスペースのコピー間で再利用し, ソース変更時は Node が無効化
* `改善` 実装済みの動作に合わせてランタイム能力の暫定状態を整理; UI などのサンプルは必要なホスト提供機能を明記し, 未計画のプラグイン市場と更新チャネルの項目を削除

# v1.5.7

###### 2026/10/05

* `改善` プラグインセンターのアイコンに Icon Studio で調整したサイズ, 位置, 明暗の図稿と円形背景を適用し, 再生成可能な原稿とパラメーターを保持
* `改善` Android のアプリ情報アイコンに Icon Studio と共通の図案と明暗の背景色を使用し, プラグインセンターの透明な図案と既存のランチャー設定を維持

# v1.5.6

###### 2026/09/19

* `追加` ランタイムスロットで Node.js の致命的エラー (JavaScript ヒープのメモリ不足、内部チェックの失敗) が起きると、Node 自身の診断レポートをプラグインのキャッシュに残すようになりました (crash/<executionId>.json、中止前に書き出し、シグナルハンドラは導入しません)。失敗結果は slotExit.crash とエラーメッセージにイベント・ヒープ使用量・JS スタック・レポートのパスを含み (例: CRASH_NATIVE (SIGABRT; see the logcat tombstone; Node.js fatal error: Allocation failed - JavaScript heap out of memory; JS heap 61.9 MB used of 64.0 MB limit; report .../crash/<executionId>.json))、getRuntimeInfo は最新のレポートを lastCrash として公開します (ディスパッチャ再起動後も読めます)。新しいリクエストオプション maxOldGenerationSizeMb は 1 回の実行の JS ヒープ上限 (V8 の old generation、MB 単位) を設定し、回帰テストもこれでクラッシュを再現します
* `修正` 大きな CommonJS モジュールを require すると、ランタイムスロットが V8 のヒープメモリ不足で中止する (CRASH_NATIVE / SIGABRT として報告される) 問題を修正しました。ローダーのコメント・文字列マスクが 1 文字ずつ連結していたため 22 MiB のモジュールに約 700 MB のヒープが必要でしたが、現在は同じ結果を連続区間単位で出力し (約 44 MB)、CommonJS の import / export 走査も全文字を検査せず候補位置間をジャンプします
* `修正` 共有ビルドプラグイン 1.8.3 により, AGP 9.1 での SDK XML v4 解析警告と, JVM 単体テストの組み立て時に APK ネイティブライブラリのアラインメント検証が誤って実行される問題

# v1.5.5

###### 2026/09/18

* `修正` runtimeInfo が報告する能力カタログのバージョンとダイジェストを runtime kit から導出し、1.5.4 で残っていた 1.5.0 の旧値を修正
* `修正` worker_threads が Node と同様に new Worker(code, { eval: true }) をサポートし、コード文字列をスクリプトパスとして扱わない
* `改善` ホストの TypeScript コンパイル経路を能力カタログで stable に変更し、退役済みの legacy stripping メタデータを削除; ライフサイクルカタログは実行可能なモードのみを列挙し、packaged_long_running 起動面と node_sandboxed / worker_computation の予約名を削除; 転送・受付・キャンセルのメタデータを実際のランタイムに合わせて整合
* `改善` autojs6:profile 診断オブジェクトは過去の partial / reserved / deferred 表記ではなく実際のランタイムを記述: Android 権限に基づくファイルアクセス、process サブセット、worker チャネル、プロセスプール、WASI / native addon の決定
* `改善` サンプル棚卸し: packaged-esm、packaged-dynamic-import、require-esm、wasm-basic、wasm-plugin、desktop-parity-suite を stable に昇格。両 parity スイートはカタログ文言を出力する代わりにスニペットを実際に実行。compile-cache は適用外とし、メタデータのみの package-install サンプルを削除
* `改善` モジュール読み込みは Node と同様に Android のファイルアクセスに従う: require、import、Worker が絶対パス、親ディレクトリのターゲット、file: URL を受け付ける (/proc、/sys、/dev は引き続き拒否)。node_modules の探索はワークスペースに固定のまま
* `改善` Worker メッセージと fs ウォッチャーは Node ネイティブの制限に従う: 64 KB メッセージ / 32 件キュー上限と 16 ウォッチャー / 毎秒 64 イベントのクォータを撤廃。制約は Android のメモリのみ
* `改善` worker 内の process.exit() は Node と同様にその worker スレッドのみを終了し、process.getBuiltinModule() は worker の builtin 許可リストに従う (一律無効化を廃止)
* `改善` worker 内のベアなパッケージ指定子を Node と同様にワークスペースの node_modules から解決 (exports 条件、main、index、自己参照)。一律拒否を廃止
* `改善` worker 内の動的 import() を worker の partial ESM ローダー経由で実行 (相対/絶対パス、file: URL、ワークスペースのパッケージ、許可された builtin、with { type: "json" })。拒否を廃止
* `改善` 実機キーと通知アクセスの手動受け入れに合格し、host-events サンプルを stable に昇格
* `改善` scheduled-node-task サンプルがライフサイクルポリシーを出力し、WorkManager の実行のためにタスクを保持可能に。scheduled 実行モードにプラグイン側の回帰テストを追加
* `改善` ホストの WorkManager スケジュールランナーがプラグイン経由で実行できたため、scheduled 実行モードを能力カタログで available に昇格
* `改善` media.play() はホストのスクリプト音楽サービスで再生するセッション (pause/resume/seekTo/stop/status) を返し、新しい media_store モジュールは media.playback / media.library / media.library.mutate 能力で保護された限定的な MediaStore の capabilities/query/get/insert/update/delete/scanFile/exportFile を提供; autojs6:compat.media に Rhino 風の playMusic 系エイリアスを追加; いずれも対応するホストビルドが必要
* `改善` media-playback / media-library サンプルは、統合されたホストのメディア provider での手動受け入れを経て stable に昇格; 能力カタログのスナップショット 1.5.5 を releases/nodejs-capability-catalog に公開し、ホスト整合タスクはそれを参照
* `改善` fs ラッパーの独自オプション制限を撤廃: ストリームの fs / 継承した fd / flags オプション、watch({ recursive: true })、非同期 cp filter (cpSync は Node の ERR_INVALID_RETURN_VALUE を維持)、絶対パス / 親ディレクトリ / リテラル '!' の glob パターンと exclude 配列、readableWebStream の type / encoding、および Stats / Dirent / Dir コンストラクターは Node 24 のネイティブ動作に従う; filesystemProfile.advancedApis.recursiveWatch は native を報告
* `改善` 再帰的な readdir / opendir をネイティブに委譲 (4096 エントリ上限とエントリごとの realpath 検査を撤廃; readdir('/') は Node と同様に proc/sys/dev の名前を列挙), readlink / chmod / chown / utimes は絶対パスを受け付け chmod はシンボリックリンクを辿る, fs ポリシーエラーコードは ERR_AUTOJS6_FS_NUL_BYTE / ERR_AUTOJS6_FS_PATH_ESCAPE (ハード境界, loader と共通) / ERR_AUTOJS6_FS_SCOPED_PATH に収束し, 通常の fs 失敗は Node のコードのみを保持
* `改善` ランタイム独自のモジュールソース予算 (モジュールあたり 16 MiB, 合計 64 MiB, 8192 モジュール, provider リクエスト数) を撤廃, CommonJS エントリの __filename / require.main.filename / process.argv[1] は Node と同様に絶対パスになり require.main.id は '.', fs.mkdtemp* はネイティブに委譲: 呼び出し側のプレフィックス表記にサフィックスを付けて要求されたエンコーディングで返し, 親ディレクトリがシンボリックリンクでも拒否しない
* `改善` node:sqlite は SQL のファイル操作をネイティブ SQLite に委ねる: リテラルのファイル名を持つ ATTACH (file: URI を含む) は SQL テキストの走査ではなく SQLite の authorizer で /proc、/sys、/dev 境界を検査し, VACUUM INTO の出力先は SQLite 内部の ATTACH を通じて同じ境界検査を受け, ディレクトリ PRAGMA は遮断されなくなり, file: URI 文字列と空の一時データベースを開け, setAuthorizer() は境界検査と合成される (バインドパラメータや式でファイル名を与える ATTACH のみ引き続き拒否)
* `改善` ブリッジのクォータをホストに委ねる: autojs6:bridge-limits の maxPendingBridgeCalls ウィンドウを超える呼び出しは ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT で失敗せず先入れ先出しで待機するようになり, ランタイム自身は画像ハンドル数・同時実行の制御付き fetch 数・制御付き WebSocket 接続数を制限しなくなり (ホストの broker は引き続き自身のポリシーを適用), require('fetch').policy.maxConcurrentRequests と require('websocket').policy.maxConnections は廃止
* `改善` ブリッジ経由の fetch / WebSocket / axios facade の上限をホストに委ねる: タイムアウト・応答サイズ・リダイレクト回数・メッセージとキューのサイズ・HTTP メソッドを切り詰めずにホストのプロバイダへ渡し (ホスト側ポリシーが適用), ランタイムは Node と同様に最大 20 回のリダイレクトを追い, policy から廃止した hard*/既定サイズ項目は limitsEnforcedBy に置き換え
* `改善` opendir は Node 自身の遅延 fs.Dir を返す (bufferSize・encoding・recursive はネイティブ opendir に渡り, ENOENT / ENOTDIR / ERR_DIR_CLOSED は Node のエラー; dir.path と parentPath だけ呼び出し側の表記を保つ). ランタイム独自のファイルシステム到達ルート削除ガードは廃止し, ルートの rm / rmdir も他のパスと同様に Node と Android の判断に委ねる (fs ポリシーコードは FS_NUL_BYTE と FS_PATH_ESCAPE のみ)
* `改善` ホスト provider トランスポートはホストが getNativeDiagnostics() で公開するソース単体 / 合計 / リクエスト数の上限を採用 (組み込みの 16 MiB / 64 MiB / 139264 はフォールバックのみ), ブリッジ fetch のレスポンス本文はファイルディスクリプタ経由で届き (bodyTransport "pfd") Binder トランザクションサイズではなくホストの maxResponseBytes ポリシーだけで制限され, Binder トランザクションサイズを超えるホスト応答はブリッジタイムアウトではなく直ちに ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED として報告 (ホストブランチ node-m20-2-binder-body-pfd)
* `改善` ブリッジ fetch のリクエスト本文と WebSocket メッセージが 256 KiB を超える場合, インライン base64 JSON ではなく読み取り専用ファイルディスクリプタ (bodyTransport / messageTransport "pfd") でホストへ届くようになり (ホストが bridgeRequestBinaryTransport=pfd を公開する場合, ホストブランチ node-m20-2-binder-body-pfd), 上りサイズは Binder トランザクションサイズではなくホストのリクエストポリシー (64 MiB) と maxMessageBytes だけで制限される
* `改善` 制御付き fetch のレスポンスが Response.url でプロバイダーの最終 URL を公開するようになりました (ResponseInit に url が無いため, 従来は常に空文字列でした)
* `改善` Java 相互運用はホストの宣言的ホワイトリスト (クラス → コンストラクタ / 静的・インスタンスメソッド / フィールド、ホストがテーブルに従ってリフレクションで実行、引数は JSON プリミティブとオブジェクトハンドル) へ全面的に転送されるようになり、ランタイム独自のクラス表を廃止してホストが公開した表を java.policy として読み戻し、getStatic() / describe() を追加、メンバー自身が投げた例外は ERR_AUTOJS6_JAVA_CALL_FAILED で報告されます
* `改善` ランタイムモジュールに対する npm 優先ルールは、実在の npm パッケージを代替するモジュール (axios、colors、mime、nanoid、opencc、undici) のみに限定されました。node_modules 内の同名パッケージが java、fetch、websocket、device などの AutoJs6 ファサードを置き換えることはなくなり、require.resolve は require と同じルールに従い、すべてのランタイムモジュール名を ESM から import でき、autojs6:profile が moduleResolutionProfile としてルールを公開し、Rhino の Packages プロキシに getStatic() / describe() が追加されました
* `改善` スクリプト実行中にランタイムスロットのプロセスが終了した場合 (低メモリキラーによる強制終了、ネイティブクラッシュ、直接の kill)、失敗結果は DeadObjectException だけではなくシステムが記録した終了理由を報告するようになりました。メッセージは LOW_MEMORY (killed by the system low-memory killer; rss 2.6 GB) や CRASH_NATIVE (SIGABRT; see the logcat tombstone) のようになり、結果には slotExit、getRuntimeInfo には lastSlotExit が付きます (Android 11 以降; それ以前のバージョンでは理由が取得できない旨を報告)

# v1.5.4

###### 2026/09/17

* `修正` 組み込み実行で ExperimentalWarning の表示を停止し、warning イベント、通常の警告、非推奨警告とエラーを維持; Node 上流 API の安定性と端末の既定動作は変更なし
* `改善` ファイルストリーム、gzip/deflate/Brotli ストリームと基本 VM 実行を正式サポート; 明示的に有効化した Debug Inspector は localhost の範囲で正式サポート

# v1.5.3

###### 2026/09/16

* `改善` Android 17 のローカルネットワーク認可をプラグインセンターの有効化操作と設定に統一し, ランチャーの認可ページを削除; 未許可時は無効のまま自動起動を通知せずにスキップ
* `改善` Android 17 (SDK 37) に対応し, プラグイン独立のローカルネットワーク権限設定と復旧案内を提供

# v1.5.2

###### 2026/09/15

* `改善` compileSdk を 37 (Android 17) に引き上げ, targetSdk はターゲット依存の動作を検証するまで 36 のまま

# v1.5.1

###### 2026/09/15

* `修正` Node 自身の致命的エラーと警告のテキストを Android で logcat に加えて実際の stderr にも書き出すようにし, ターミナルが無言で終了せず未捕捉の例外を表示するようにしました
* `改善` `libnode.so` を `--with-intl=small-icu` で再構築: `Intl` と正規表現の Unicode プロパティエスケープ (`\p{...}`) が英語ロケールデータのみで利用可能に (`NODE_ICU_DATA` で完全な ICU データファイルを指定可能). これにより corepack が AutoJs6 ターミナルで pnpm 11 と Yarn Berry を実行できます

# v1.5.0

###### 2026/09/14

* `追加` マルチコール型ターミナルランチャー `libnodexe.so` (node / npm / npx / corepack / yarn / pnpm) を全 ABI に同梱, `DT_RUNPATH $ORIGIN` と 16 KB ページアライメント付き
* `追加` 公式 Node.js 24.21.0 配布物から取得した npm 11.19.0 と corepack 0.36.0 のアセット, `NODE_CLI_*` manifest meta-data (schema 1) で宣言し, `nodeCli` 機能として runtimeInfo / PluginInfo にミラー

# v1.4.2

###### 2026/09/13

* `修正` インストール済み APK に含まれるネイティブ ABI のみを報告
* `修正` ビルド環境の言語にかかわらずプラグインのビルド日付を英語に統一
* `修正` リリースパッケージとアーカイブのバージョン情報を統一
* `修正` ファイル記述子の分離を保ちながら Android 7 の作業ファイルに対応

# v1.4.1

###### 2026/09/13

* `改善` 64 ビットのネイティブライブラリの 16 KB ページアラインメントをビルド時に検証, manifest 契約の検査と JSON レポートに対応
* `改善` ホストからの有効化, メタデータ, 多言語文書および署名済み APK の収集を共通規約に統一

# v1.4.0

###### 2026/09/10

* `追加` MediaInfo クエリが 0 始まりの streamNumber, countGet によるストリーム数, 単位や説明や表示名を取得する infoKind に対応; Rhino と Node は既定の先頭ストリームの TEXT クエリを維持し, プラグインの拡張機能を確認
* `修正` MediaInfo と画像のファイルパスで絶対パス, 親ディレクトリと有効なファイル名に対応; 録音出力も更新済みホストの Android ファイル権限に従って処理
* `修正` ブリッジ権限エラーは不足する node.permissions 宣言を示し, 診断専用の pro_compat_opt_in プロファイルを要求しなくなった
* `修正` プロジェクト検証で fs の絶対パスや親ディレクトリを FS_OUTSIDE_SCOPE として拒否しなくなった; 実際のファイルアクセスは Android が判断
* `改善` Android イベントと 3 秒間の録音を試す独立プロジェクトを追加し, 画面キャプチャ, OCR, 物理キー, MediaInfo の宣言と手動検証手順を整備
* `改善` スクリーンショットの画像検索, 画面 OCR, 3 秒間の AAC 録音が実機での手動検証に合格し, 対応するサンプルと同じ呼び出しを使う Pro 互換スニペットを安定版に変更
* `改善` イベント検証サンプルに音量上キーによる宿主の停止ショートカットを一時的に無効にする手順を追加; 更新済み宿主は project.json の node.timeoutMs を読み取り, 長い待機が約 5 秒で終了する問題を解消

# v1.3.0

###### 2026/09/09

* `追加` Node.js ブリッジの購読でセンサー, WebSocket, UI, オーバーレイ, 入力イベントを既存のコールバック経由で配信し, on/once/off, 有界キュー, drainEvents 互換性を提供
* `追加` Node.js ランタイムに任意の idleExitMs によるアイドル終了と次のスクリプトの再接続を追加, idleForMs 診断を提供し既定では常駐を維持
* `追加` グローバル fetch, Request, Response, Headers, FormData, WebSocket に Node ネイティブ Web API を使用; autojs6:fetch と autojs6:websocket はホストのネットワークスタックを提供
* `追加` ファイル境界を検査するネイティブ node:sqlite を追加し、CRUD・トランザクション・バックアップに対応。node:test のネイティブレポーターと実行可能なサンプルを提供し、オフライン npm corpus に zod、cheerio、date-fns、mqtt、ws を追加
* `追加` process.stdin / readline がコンソール入力に対応し, autojs6:host が実行ごとの JSON メッセージを受信; v3 postMessage は旧ホストと互換
* `追加` Node.js の画面キャプチャに Android の許可と既存のフォアグラウンドサービスを使用し, 画像ハンドル, PNG/JPEG/WebP 保存, 停止時およびスクリプト終了時の解放に対応
* `追加` Node.js の画像ハンドルがホストの画像処理による切り抜き, 拡大縮小, グレースケール, しきい値処理, テンプレート照合, 色検索に対応し, 独立した出力画像と実行終了時の解放を提供
* `追加` Node.js image.toBytes がファイル記述子で PNG または RGBA の画素をネイティブ Buffer に転送し, JNI とファイルブリッジに対応, 使用後やタイムアウト, 実行終了時に添付データを解放
* `追加` Node device API がビルド, 画面, バッテリー, メモリの最新情報, 明るさ制御と時間指定の画面点灯維持に対応し, media が Android 権限に従って音声ストリームの音量設定に対応
* `追加` autojs6:events が明示的な権限と購読の自動解放により Android 通知, 外部 Toast, ユーザー補助キー, 画面とバッテリーのイベントをプッシュ通知で監視し, Node 標準の events は互換性を維持
* `追加` Node app が Android サービスの起動, ブロードキャスト送信とインストール済みアプリの照会に対応; dialogs が文字入力, 単一選択, 複数選択とスクリプト終了時に閉じる進捗ウィンドウを提供し, keys がユーザー補助のシステム操作を提供
* `追加` Node recorder がマイク権限, フォアグラウンド通知, 時間制限とスクリプト終了時の解放を備えた AAC 録音に対応; ui.overlay が宣言的な属性更新, ドラッグとイベント配信に対応
* `追加` Node スクリプトが 2 つの独立したランタイムプロセスで並行実行可能になり, FIFO キューの共有と実行単位のキャンセルおよび入力転送に対応
* `修正` 常駐スクリプトのブリッジでリクエストと応答の履歴が増え続ける問題を修正し, 完了したリクエストを削除して直近 32 件の応答のみをサイズ上限付きで診断に保持
* `修正` ネイティブ非同期処理の完了前に成功と判定してエラーや終了コードが失われる問題を修正; Node イベントループの最終終了時に結果を確定
* `修正` OpenSSL STORE の鍵 URL がファイルシステム制限を回避する問題 (node:fs で鍵データを読み込んで使用)
* `改善` ライブブリッジを既定の JNI/Binder 転送と Node イベントループ応答に変更して遅延を削減し、ファイル転送への切り替えと保留中の呼び出し数制限を維持
* `改善` Node.js の stream, crypto, timers, util, node:test などのネイティブエクスポートを復元, ファイルシステム境界とホストディレクトリポリシーを維持
* `改善` ネイティブ worker の既定数を CPU 並列度 (最大 8) に変更し、実行のネットワークとファイル設定、リクエスト単位のリソース上限に対応。プールタスクの既定タイムアウトを撤廃し、CPU/WASM サンプルを実際の worker 実行に更新
* `改善` ファイルシステム境界を維持するため raw WASI の無効化を継続し, 無効な WASI サンプル 2 件を削除; 通常の WebAssembly と WASM worker は引き続き利用可能
* `改善` 画面 OCR サンプルが Android のキャプチャ許可を要求して実際の画像ハンドルを認識し, OCR またはバーコードプラグインが利用不可なら読みやすい unavailable エラーを返し, 認識失敗はエラーとして処理
* `改善` Node スクリプトはネゴシエーションによる非同期起動に対応し, 長時間実行中の Binder スレッドを解放, 終了後にワークスペースの変更を返却し, 従来の同期ホストとも互換
* `依存関係` Node.js 24.5.0 → 24.21.0 に更新し, 3 つの ABI すべてで Android 向けにソースからビルドしたライブラリを使用

# v1.2.0

###### 2026/08/29

* `追加` `mediainfo` facade に `capabilities()` を追加し, 呼び出し可能エントリと `read()` でプラグイン snapshot v1/v2 の明示選択に対応; schema 省略時は従来のホスト所有 Node v1 snapshot を引き続き返却
* `追加` 実行中に作成された `.ts/.mts/.cts` を byte count と SHA-256 で拘束された PFD によりオンデマンドコンパイルする module-source provider v3 を追加し, 独立した 30 s compilation budget, 安定した path escape/symlink/ambiguity 拒否, host TypeScript diagnostics と Source Map stack mapping を提供
* `追加` Android アプリ権限の範囲でデスクトップ相当のファイルシステムアクセスを有効化し, `/proc`, `/sys`, `/dev` は引き続き拒否
* `追加` 専用能力 `accessibility.gesture` の下で `accessibility.swipe` と `accessibility.gesture` を追加
* `追加` キュー待機と実行の全体を対象とするスクリプトタイムアウトを追加し、超過時に `ERR_AUTOJS6_SCRIPT_TIMEOUT` を返すようにしました。未指定の場合は引き続き無期限で実行できます
* `追加` `dgram` (UDP) と `http2` をデフォルトで有効化し、`trace_events` には明示的な無効化エラーを返すようにしました
* `追加` Debug ビルドで明示的に有効化するローカル `inspector` デバッグを追加しました。localhost のみで待ち受け、`adb forward` 経由で接続します
* `追加` ホストのプラグイン権限で保護された画面なしの有効化入口を追加し、プラグインセンターの説明を補完してアプリデータのバックアップを無効化しました
* `修正` ホストがコンパイラ出力を提供しない未コンパイル TypeScript を fail-closed に変更し, snapshot 動的 import のマッピングと生成/インポートスタックフレームの正規化を追加
* `修正` snapshot ベースの partial ESM adapter を V8 native linker に置き換え, 循環 re-export で可変 export が更新されない問題を修正
* `修正` AutoJs6 互換ファサードの ESM インポートと存在しない TypeScript 拡張子の探索を修正し, インストール済み npm パッケージの優先順位を維持
* `改善` regex ベースの legacy TypeScript 型消去 fallback と request switch を削除し, raw `.ts/.mts/.cts` は常に host compiler output を要求
* `改善` ホスト/プラグイン v2 コントラクト, 能力マニフェスト, plugin-only ランタイムの責務境界を整合
* `改善` Node.js サンプル, TypeScript 型宣言, プロジェクトウィザード, ランタイム既定値, ホスト整合性チェックをプラグインリポジトリに集約し, ホスト側の Gradle スイッチと重複する開発アセットを削除
* `改善` npm の実行確認対象を 15 パッケージに拡大し、axios、express と ESM-only の nanoid、p-limit、yocto-queue を追加しました
* `改善` リクエストの `executionMode` をライフサイクルモードの優先情報源とし、動作に影響しない `runtimeAdapter` を非推奨にしました
* `改善` 固定状態だけを出力する旧サンプルを 10 件削除し、画面キャプチャ、画像解析、録音のホスト provider が未提供であることを型宣言に明記しました

# v1.1.0

###### 2026/08/18

* `追加` stdout/stderr のライブストリーミングと `node::Stop` による協調キャンセルを追加
* `追加` BUSY 即時拒否を最大 3 待機の有界直列キューへ置き換え, 常駐長時間スクリプトのライフサイクルを追加
* `追加` Node ネイティブネットワーク組み込み, `worker_threads`, `child_process` を既定で有効化し, 人気の純 JavaScript npm パッケージ 10 個を検証
* `改善` direct-run ワークスペースと v1..v2 モジュールソース provider の寛容な交渉を追加し, 簡潔なエラーコードと JavaScript スタックへ整理

# v1.0.0

###### 2026/07/18

* `追加` プラグイン ID `nodejs`, エンジン `nodejs`, ランタイムスロット `node24_5` の Node.js ランタイムプラグインサービスを追加
* `追加` `libnode.so` と `libautojs6-node.so` による Node.js 24.5.0 ネイティブランタイムを追加
* `追加` Node.js ランタイムを独立した常駐プロセスで実行し, プロセス全体の Node/V8 状態を再利用しながら実行ごとに新しい isolate と Environment を作成
* `追加` `org.autojs.plugin.INFO` によるプラグイン情報検出と `org.autojs.plugin.nodejs.RUNTIME` によるランタイム呼び出しを追加
* `追加` CommonJS/ESM ソース, モジュールソース, 作業ディレクトリ, サンドボックスルート, 環境変数, stdout/stderr 結果ペイロード, ランタイム事前ロードをサポート
* `追加` リクエスト単位のワークスペースアーカイブ転送 v2 に対応し, 明示的な入力マッピング/プラグイン専用ワークスペースでの実行/出力の書き戻し/削除 tombstone マニフェストをホストサンドボックス走査なしで提供
* `追加` 単一実行ゼロキューの受け入れ制御で `ERR_AUTOJS6_NODE_PLUGIN_BUSY` バックプレッシャーを返し, プロセス再起動方式のキャンセルに対応
* `追加` `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` などのランタイムモジュールを使うホスト能力ブローカーと live bridge を追加
* `追加` `arm64-v8a`, `armeabi-v7a`, `x86_64`, および `universal` APK の ABI 分割ビルドを追加
* `追加` 分割 APK と `universal` APK の Node.js ランタイムライブラリに `libc++_shared.so` を同梱
* `追加` `sample/nodejs` プロジェクト, Node resolver 診断ツール, ランタイムビルド計画検証ツールを追加
* `追加` スペイン語/フランス語/ロシア語/アラビア語/日本語/韓国語/英語/簡体字中国語/香港繁体字/台湾繁体字向けのプラグイン情報, 使用説明, README, CHANGELOG リソースを追加
* `修正` プロセス再起動方式のキャンセル中にランタイムプロセスが終了処理される際, 不完全なワークスペーススナップショットがコミットされる可能性がある問題
* `修正` リクエストコントラクト検証またはワークスペース展開の失敗時に所有権処理がすべての終了経路で完了せず, ワークスペースアーカイブのファイルディスクリプタがリークする可能性がある問題
* `改善` ABI/能力/常駐ランタイム状態/受け入れ制御/キャンセル/独立プロセス帰属を網羅する R5 コントラクトメタデータと診断を整備
* `改善` 実行ソース構築/ブートストラップ/スクリプト実行/結果生成と取得/実行単位クリーンアップに単調時計によるフェーズ別診断を追加し, スキップと非適用の状態を区別
