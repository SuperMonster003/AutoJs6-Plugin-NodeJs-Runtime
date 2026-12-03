<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>AutoJs6 용 Node.js 26.13.0 네이티브 런타임 플러그인</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### 언어 (Languages)

******

현재 README.md 는 다음 언어를 지원합니다:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- 한국어 [ko] # 현재
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- [العربية [ar]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ar.md)

******

### 소개

******

AutoJs6 Node.js Runtime 플러그인은 AutoJs6 에 내장 Node.js 26.13.0 네이티브 런타임을 제공하여 Node.js 스크립트와 플러그인 런타임 작업을 실행합니다. Android 17 이상에서는 AutoJs6 플러그인 센터에서 이 플러그인을 켜기 전에 주변 기기 권한을 허용하세요. 이 플러그인의 설정 페이지에서도 로컬 네트워크 권한을 관리할 수 있습니다. 권한이 없으면 플러그인이 꺼진 상태로 유지되고 자동 시작은 알림 없이 건너뜁니다. 이 권한은 플러그인에 속하며 AutoJs6 권한과 별개입니다.

******

### 기능

******

- `nodejs` 플러그인 서비스를 제공하며 플러그인 ID 는 `nodejs`, 엔진은 `nodejs` 입니다.
- `org.autojs.plugin.nodejs.RUNTIME` 를 통해 동기 스크립트 실행과 런타임 프리웜을 호스트에 제공합니다.
- 대기열과 실행 전체에 적용되는 스크립트 시간 제한을 추가하고, 초과 시 `ERR_AUTOJS6_SCRIPT_TIMEOUT`을 반환합니다. 시간 제한을 지정하지 않으면 계속 무기한 실행할 수 있습니다
- 모든 Node.js 내장 모듈을 Node 자체의 `module.builtinModules` 목록에서 그대로 반환합니다 (`dgram`, `http2`, `trace_events`, `wasi`, `cluster`, `repl` 등); 요청 수준 게이트는 `worker_threads`, `child_process`, `inspector` 및 네이티브 네트워크 모듈에만 남습니다 (1.6.0 부터).
- 호스트의 명시적 요청으로 Debug 및 Release 로컬 Inspector 디버깅 활성화, localhost 및 ADB 전달로 연결
- CommonJS/ESM 소스, 모듈 소스, 작업 디렉터리, 샌드박스 루트, 환경 변수, stdout/stderr 결과 페이로드를 지원합니다.
- 모듈을 Node.js 고유 CommonJS / ESM 로더로 실행합니다 (`require`, `import()`, `import.meta`, `require(esm)`, 패키지 exports / imports 는 네이티브); 런타임은 `autojs6:*` 런타임 모듈, 호스트 제공 모듈 소스, 요청 단위 builtin 게이트를 위한 `module.registerHooks` 만 등록합니다 (1.6.0 부터).
- Node.js 고유 fs 모듈을 사용하며 파일 접근 가능 여부는 플러그인 앱의 Android 권한만으로 결정됩니다; 런타임 자체의 `/proc`, `/sys`, `/dev` 거부는 없습니다 (1.6.0 부터).
- 호스트가 제공한 TypeScript 출력을 실행하고 실행 중 생성된 project `.ts`/`.mts`/`.cts`에 provider-v3 compilation을 요청할 수 있습니다. runtime 타입 제거 fallback과 호환 스위치가 삭제되어 direct raw dispatch는 항상 fail-closed입니다.
- 호스트 기능 브로커와 live bridge 를 제공하며 `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` 같은 런타임 모듈을 주입할 수 있습니다.
- `sample/nodejs` 프로젝트와 호스트 API 능력 목록 `docs/HOST-API.md` 를 포함합니다.
- 플러그인 정보, 사용 설명, README, CHANGELOG 는 스페인어/프랑스어/러시아어/아랍어/일본어/한국어/영어/간체 중국어/홍콩 번체/대만 번체를 지원합니다.
- 멀티콜 터미널 런처 `libnodexe.so`와 npm / corepack 자산을 포함하고 `NODE_CLI_*` manifest meta-data로 선언하여, AutoJs6 터미널 (호스트 6.8.0 이상) 이 자신의 uid shell에서 `node`, `npm`, `npx`, `corepack`, `yarn`, `pnpm`을 실행할 수 있습니다.
- 플러그인 설정에서 동시 실행 슬롯 1-8 개 (기본 2) 및 대기열 한도 (기본 무제한) 설정 지원; 초과 스크립트는 FIFO 로 대기하며 설정 변경 시 수락된 작업을 유지하고 idleExitMs 로 유휴 실행 프로세스 회수
- 불필요한 Web API 초기화를 줄여 스크립트 시작을 개선하고 작업 공간과 Worker 에 Node 기본 이식 가능한 모듈 컴파일 캐시 활성화; 작업 공간 복사본 간에 재사용하며 소스 변경은 Node 가 무효화
- Node.js Worker 및 Bun의 database/sqlite API, 매개변수 쿼리, 트랜잭션 및 데이터베이스 영속성 지원.
- Bun 및 Node.js Worker 센서 샘플링과 구독 API, 취소 및 리스너 자동 해제.
- Bun, Node.js 및 Worker의 호스트 Shell API, 스트리밍 입출력, Shizuku 승인 및 프로세스 정리.

******

### 사용 예

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

AutoJs6 플러그인 센터에서 플러그인을 설치하고 활성화한 뒤 `"nodejs";` 지시문으로 Node.js 스크립트를 시작합니다. 더 많은 예제는 `sample/nodejs` 에 있습니다.

******

### 빠른 시작

******

- **설치** — [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) 에서 ABI 에 맞는 APK 를 내려받아 설치합니다 (모르면 `universal` 선택). 또는 `.\gradlew.bat :app:assembleDebug` 로 로컬 빌드 후 `app/build/outputs/apk/debug/` 에서 설치합니다. 그런 다음 AutoJs6 플러그인 센터에서 이 플러그인을 활성화합니다. Android 11 이상에서 공유 저장소가 필요하면 시스템 설정에서 이 플러그인에 모든 파일 접근 권한을 부여하세요. 권한이 없을 때의 `EACCES` 는 예상 동작입니다.
- **실행** — AutoJs6 편집기에서 첫 줄이 `"nodejs";` 인 스크립트를 만들고 나머지는 데스크톱 Node.js 처럼 작성합니다 (CommonJS/ESM, 순수 JS npm 패키지, 네트워크 내장 모듈 지원). 실행하면 출력이 실시간으로 스트리밍되며 언제든 중지할 수 있습니다. 원시 `.ts`/`.mts`/`.cts` 는 먼저 호스트에서 JavaScript 로 컴파일해야 하며 플러그인에는 `tsc` 가 포함되지 않습니다.
- **오류 발생 시 확인 위치** — 스크립트 실패 시 콘솔에 JS 스택과 한 줄 오류 코드 (예: `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`) 가 표시됩니다. 자세한 내용은 `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin` 으로 플러그인 프로세스 로그를 확인하세요. 호스트 API 가용성은 `docs/HOST-API.md` 를 참조하세요.

******

### 런타임 프로필

******

- 런타임 슬롯: `node26_13`.
- 플러그인 ID: `nodejs`, 엔진: `nodejs`.
- 런타임 서비스 액션: `org.autojs.plugin.nodejs.RUNTIME`.
- 네이티브 런타임 라이브러리: `libnode.so`, `libautojs6-node.so` 및 `libnodexe.so`.
- Intl: 전체 로케일 데이터가 포함된 ICU 78 (`--with-intl=full-icu`, 1.6.0 부터; 1.5.1 ~ 1.5.7 은 영어 전용 small-icu); `Intl`, 로케일 서식, 정규식의 Unicode 속성 이스케이프 및 Node 자체의 stderr 오류 출력이 데스크톱 Node 와 일치하며 `NODE_ICU_DATA` 가 필요하지 않습니다.
- Temporal: 2.0.0 부터 Node.js 26 에 내장된 `Temporal` 전역 객체로 날짜, 시간, 시간대, 달력을 추가 라이브러리 없이 다룰 수 있습니다.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`, 그리고 `universal`.
- 파일 시스템: Node.js 고유 fs 모듈, Android 권한이 허용하는 모든 기기 경로에 접근할 수 있으며 런타임 자체의 거부는 없습니다.
- TypeScript: 호스트 출력을 받아들이고 사전 컴파일 스냅샷을 매핑하며 provider v3 컴파일을 요청할 수 있습니다; 디스크상의 raw TypeScript 모듈은 Node 고유의 타입 제거로 로드되고, 직접 디스패치된 raw TypeScript 진입 스크립트는 여전히 `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED` 를 반환합니다.
- ESM: `module.registerHooks` 를 갖춘 Node.js 고유 로더; 라이브 바인딩, 순환 의존성, `import.meta`, `data:` URL, `require(esm)` 가 데스크톱과 동일합니다.
- 기능: 동기 스크립트 실행, bundle transport, 네이티브 내장 런타임, 호스트 기능 브로커, host capability live bridge.
- 파일 스트림, gzip/deflate/Brotli 스트림 및 기본 VM 실행을 정식 지원; 명시적으로 활성화한 Inspector (Debug/Release)는 localhost 범위에서 정식 지원.
- 내장 실행에서 ExperimentalWarning 출력을 중단하고 warning 이벤트, 일반 경고, 사용 중단 경고 및 오류를 유지; Node 상위 API 안정성과 터미널 기본 동작은 변경되지 않음.
- 네이티브 Worker가 중첩, MessagePort API, stdio, argv, execArgv 및 사전 로드 상속을 지원; 플러그인의 Worker 수와 시작 시간 제한을 제거하고 요청 resourceLimits를 재정의 가능한 기본값으로 변경; WorkerPool은 기본 대기열 및 작업 시간 제한이 없으며 Inspector 세션은 실행 요청과 현재 빌드 지원을 따름
- 메인 스크립트와 Worker에서 Node를 통해 Android 네이티브 애드온을 로드 가능; process.dlopen과 .node는 기본 동작을 사용하며 별도 서명 또는 해시 허용 목록이 없음; native-addon은 3개 ABI의 16 KB 정렬 Node-API 바이너리와 오프라인 NDK/CMake 빌드를 제공; ABI 불일치나 손상은 ERR_DLOPEN_FAILED 등의 Node 오류로 반환되며 기기용 NDK 또는 Python는 포함하지 않음
- 호스트의 명시적 허용으로 Debug 및 Release 빌드에서 Inspector 사용 가능; inspector와 inspector/promises는 Node 기본 모듈 객체를 유지하고 메인 스크립트와 Worker에서 Session을 지원하며, 수신 주소는 127.0.0.1로 제한되고 블로킹 대기는 지원하지 않음; 허용되지 않으면 url()은 undefined를 반환하고 활성화 및 Session 생성은 비활성화됨
- package_manager의 install/update/remove가 npm 패키지 사양을 받아 작업 공간에서 내장 npm 실행; npm.cli/exec/runScript/pack은 실제 CLI를 사용하고 registry/프록시/수명 주기 옵션은 npm 및 프로젝트 .npmrc를 따르며, 출력을 스트리밍하고 npm 오류 코드를 유지; CLI 파일은 최초 사용 시 준비하고 객체 요청은 기존 호스트 로컬 저장소 계약을 유지
- Node.js 24 계열: 플러그인 1.x (Node.js 24.21.0) 의 소스는 `release/1.x` 브랜치에 있습니다. 프로젝트는 유지 관리가 종료되어 1.x 와 2.x 모두 더 이상 업데이트되지 않습니다.

******

### 릴리스 기록

******

# v2.2.0

###### 2026/12/03

* `추가` Node.js 및 Worker의 camera 모듈이 AutoJs6 스크립트와 일치 (3-Prism Camera 1.0.0 이상 및 AutoJs6 6.8.1 이상 필요): 렌즈 목록, 사진 촬영, 세션을 열어 프레임을 하나씩 분석하고 플래시, 줌, 노출 및 초점을 제어하며 결과는 Promise로 반환; 각 프레임은 콜백이 끝나면 자동으로 회수되고, 처리가 밀리면 새 프레임이 이전 프레임을 대체하며 버린 프레임 수에 집계됨; 새 camera 기능만 선언하면 되며 프레임과 사진에는 image 기능이 필요 없음 (사진은 camera.recycle로 회수); camera-frames 예제로 프레임별 분석과 사진 촬영을 제공
* `추가` 카메라 세션이 닫히면 close 이벤트가 이유 (script, host, pluginUi, cameraDisconnected, policy, error)를 알림; 사용자가 3-Prism Camera 화면에서 카메라를 넘겨받으면 (pluginUi) 이번 실행도 함께 종료되며 AutoJs6 스크립트와 동일
* `추가` Node.js 및 Worker의 video / audio 모듈이 AutoJs6 스크립트와 일치 (AutoJs6 6.8.1 이상 필요, 자르기와 변환 등 가공에는 3-Slate Studio도 필요): 화면 녹화와 녹음, 미디어 정보, 자르기, 이어 붙이기, 속도 변경, 트랜스코딩, 프레임 추출, GIF 변환, 믹싱, 자막 등의 메서드와 Async 형태는 모두 Promise로 반환하며, 옵션의 onProgress로 진행 상황을 받고 onStop은 녹화나 녹음이 끝난 뒤 실행됨; 기능 선언은 AutoJs6 스크립트와 같아서 가공에는 media, 화면 녹화에는 screen_capture (소리도 녹음하면 media와 media.recording 추가), 녹음에는 media와 media.recording이 필요
* `추가` Node.js 및 Worker의 speech.prepare / prepareAsync / release와 speech.resident가 AutoJs6 스크립트와 일치 (AutoJs6 6.8.1 이상과, 미리 불러오기와 상시 호출어를 지원하는 3-Macaw Speech 필요): prepare는 음성 엔진을 미리 불러오고, keepLoaded를 지정하면 스크립트가 끝난 뒤에도 불러온 상태를 유지하며, release는 유지 중인 엔진을 반납함; speech.resident는 상시 호출어와 그 동작을 읽고 쓰며, 상시 호출을 켜고 끄고, on('hit')으로 감지를 받음; 결과는 모두 Promise로 반환하며, 플러그인이나 AutoJs6가 지원하지 않으면 FEATURE_UNAVAILABLE로 거부하고 speech.resident.enabled는 false가 됨
* `추가` Node.js 및 Worker의 pdf 모듈이 AutoJs6 스크립트와 일치 (3-Paper PDF 1.0.0 이상과 AutoJs6 6.8.1 이상 필요): 정보, 텍스트, 목차와 이미지 읽기, 검색, 페이지를 이미지로 렌더링, 페이지 병합 (옵션의 displayNames로 각 파일의 목차 제목 지정), 분할, 추출, 삭제, 재정렬과 회전, 이미지, 텍스트나 HTML로 PDF 만들기, 암호화와 복호화, 문서와 뷰어 열기 등의 메서드와 Async 형태는 모두 Promise로 반환하며, cancel(), 옵션의 signal (AbortSignal) 또는 timeoutMs (밀리초)로 취소할 수 있고 (signal과 timeoutMs를 함께 주면 먼저 도달한 쪽이 적용) 옵션의 onProgress로 진행 상황을 받음; text는 {texts, pages, sources}, outline이 반환하는 목차 배열에는 truncated도 있어 목차가 너무 커서 앞부분만 반환되면 true를 반환하고, render는 기본적으로 PNG 파일을 쓰며 encoding이 'base64'이면 Base64를 반환하며, 파일을 쓰는 결과에는 warnings (영문 안내) 옆에 warningCodes도 있어 안내마다 정해진 코드로 스크립트 자체 문구를 표시할 수 있음 (3-Paper PDF 1.1.0 필요, 이전 버전에서는 null); 기능 선언은 AutoJs6 스크립트와 같아서 읽기에는 files, 파일 쓰기에는 files.write 추가, OCR에는 ocr 추가, 뷰어에는 files와 ui가 필요
* `추가` pdf 모듈에 AutoJs6 스크립트와 같은 양식 읽기와 채우기 (forms, fillForm), 워터마크 (watermark), 머리글, 바닥글과 페이지 번호 (stamp), 텍스트 레이어 추가 (addTextLayer), 압축 (compress), 문서 정보 (setInfo)와 목차 (setOutline) 수정, 검색 가능한 PDF 만들기 (makeSearchable) 등의 메서드와 Async 형태가 추가되었으며 열린 문서에서도 사용 가능 (3-Paper PDF 1.1.0 이상 필요, 1.0.0에서는 UNSUPPORTED로 거부하고 업그레이드 안내); files만 필요한 forms 외에는 files.write가 추가로 필요하고 makeSearchable은 ocr도 필요; fillForm의 values에서 이름이 signal 또는 timeoutMs인 필드는 양식 필드로 채워지며 취소 옵션으로 쓰이지 않음
* `추가` pdf 모듈의 인수가 32 KiB를 넘으면 플러그인의 비공개 임시 파일을 통해 자동으로 AutoJs6에 전달되어 긴 목차를 다시 쓰거나 긴 텍스트로 PDF를 만들 수 있음, 인수는 최대 약 16 MiB이며 넘으면 상한을 밝힌 오류가 발생 (AutoJs6 6.8.1 이상 필요)
* `추가` Node.js 및 Worker의 xlsx 모듈이 AutoJs6 스크립트와 일치 (3-Tally Sheet 1.0.0 이상과 AutoJs6 6.8.1 이상 필요): xlsx, xls, csv와 tsv 표 읽기와 쓰기, 행 추가, 형식 변환, 병합, 분할과 중복 제거, 암호화와 복호화, 통합 문서를 열어 셀, 스타일, 셀 병합, 조건부 서식과 데이터 유효성 검사 편집, 큰 표의 스트리밍 쓰기, 표 뷰어 열기 등의 메서드와 Async 형태는 모두 Promise로 반환하며, cancel()로 취소할 수 있고 옵션의 onProgress로 진행 상황을 받음; sheet.eachRow는 행 묶음마다 콜백을 호출하거나 for await로 묶음 단위로 읽을 수 있으며, 날짜는 Date로 읽고 씀; 기능 선언은 AutoJs6 스크립트와 같아서 읽기에는 files, 파일 쓰기에는 files.write 추가, 뷰어에는 files와 ui가 필요
* `추가` xlsx 시트는 AutoJs6 스크립트와 마찬가지로 index, rows, cols와 dimension 실시간 속성을 가지며, 읽을 때마다 현재 값을 Promise로 반환; 표 뷰어 세션은 AutoJs6 스크립트와 같은 이벤트 멤버 (emit, emitSticky, prependListener, listeners, setMaxListeners 등)를 가짐; 스트리밍 쓰기에서 await하지 않은 호출도 스크립트의 순서대로 실행되며, 전송이 실패하거나 cancel()로 취소된 뒤에는 플러그인이 아직 받지 않은 행만 다시 보내므로 행이 중복으로 쓰이지 않음
* `추가` xlsx 모듈에 AutoJs6 스크립트와 같은 템플릿 채우기 (fill), 표를 이미지로 변환 (renderImage, 열린 시트에서도 사용 가능), 시트 차트의 추가, 읽기, 수정과 삭제 (addChart, charts, updateChart, removeChart), 스트리밍 쓰기 중 차트 추가 (writer.addChart) 등의 메서드와 Async 형태가 추가됨 (3-Tally Sheet 1.1.0 이상 필요, 1.0.x에서는 UNSUPPORTED로 거부하고 업그레이드 안내); renderImage는 출력 경로를 생략하면 images 모듈과 같은 이미지를 반환하며 images.recycle로 회수; fill, renderImage와 writer.addChart는 files.write가 추가로 필요하고 시트의 차트 메서드는 files만 필요; 3-Tally Sheet 1.1.0에서는 ods 표도 읽고 쓸 수 있음 (스트리밍 쓰기 제외)
* `추가` xlsx의 XlsxError가 AutoJs6 스크립트와 같이 알려진 경우 cause, sheet, ref 속성을 가짐; renderImage가 이미지 한 장의 한도를 넘어 LIMIT_EXCEEDED로 거부할 때 maxScale 속성이 들어갈 수 있는 최대 scale을 알려줌
* `추가` xlsx.fill 메서드의 format 옵션, 출력 형식 (xlsx, xlsm, xls 또는 ods) 지정에 사용하며 출력 경로의 확장자보다 우선함
* `추가` Node.js 스크립트를 3-Probe Debugger에서 디버거 대기 방식으로 시작 가능 (3-Probe Debugger 1.0.0 이상 및 AutoJs6 6.8.1 이상 필요): 디버그 포트는 127.0.0.1에서만 수신하고, 포트를 0으로 지정하면 빈 포트를 자동 할당하며, 두 스크립트를 동시에 디버깅해도 각자 다른 포트를 사용; 디버거가 연결되기 전에는 스크립트가 시작되지 않고, 코드의 첫 줄에서 멈출 수 있으며 (Node의 --inspect-brk와 동일), 시작 전에 설정한 중단점에서도 멈춤; 제한 시간 안에 디버거가 연결되지 않으면 오류로 종료할지 평소대로 실행할지 선택 가능
* `수정` 스크립트가 process.binding('inspector')를 통해 127.0.0.1 외의 네트워크 주소에서 디버그 포트를 수신할 수 있고, waitForDebugger가 스크립트를 무기한 멈추게 하며, callAndPauseOnStart에 잘못된 인수를 넘기면 프로세스가 충돌하던 문제
* `개선` video / audio의 TypeScript 선언을 3-Slate Studio 옵션과 항목별로 대조: 각 메서드의 옵션, 반환값, 타임라인 (compose) 필드에 정확한 타입이 지정되어 편집기에서 자동 완성과 검사가 가능; 플러그인이 받지 않는 형식 (frames의 webp 형식, frame / thumbnail의 height, toGif의 dither 문자열)은 선언에서 제거하고 flip에 both 추가; video.record는 크기를 지정하지 않으면 기기의 H.264 인코더 성능에 맞춘 기본 크기를 사용
* `개선` images.getScreenCaptureOptions의 TypeScript 선언에 shared와 participants 속성 추가 (AutoJs6 6.8.1 이상 필요), 이번 실행이 다른 스크립트, 실행 또는 웹 페이지와 화면 캡처 세션을 공유하는지 여부와 세션의 현재 참여자 수를 나타냄
* `개선` speech의 TypeScript 선언에 3-Macaw Speech 1.7.0의 새 옵션과 필드를 추가 (AutoJs6 6.8.1 이상 필요): 인식, listen, wake의 thenListen의 timestamps 옵션과 결과의 시간이 붙은 단어 words, wake의 autoYield (다른 앱이 녹음하는 동안 마이크를 양보), speech.resident.set의 autoYield와 get이 반환하는 paused / autoYield, 오류 코드 MICROPHONE_BUSY, 기능 이름 speechTimestamps, speechPause, speechAutoYield; 웨이크 일시 중지와 재개는 AutoJs6 스크립트에서만 제공되며 Node.js에는 해당 멤버가 없습니다
* `개선` AutoJs6 6.8.1 이상으로 생성한 패키지 앱에서는 gallery, camera, terminal, installer, plugins.tools 및 yolo 모듈을 사용할 수 없으며 (이 모듈들은 AutoJs6에서만 제공), Node.js와 Worker는 AutoJs6 스크립트와 동일하게 동작함: isAvailable은 false, terminal.state는 'unavailable', installer.status는 {available: false, reason}, installer.authorizer.available과 plugins.tools.list / providers는 빈 배열을 반환하고, 그 밖의 메서드는 PACKAGED_APP_UNAVAILABLE로 거부함; 기기에 해당 플러그인이 설치되어 있는지와 관계없음
* `개선` AutoJs6 6.8.1 이상으로 생성한 패키지 앱에서는 video / audio 모듈은 녹화 / 녹음만, files.batchRename은 기록 멤버만 사용할 수 있으며 (가공과 이름 변경에 필요한 플러그인은 AutoJs6에서만 사용), Node.js와 Worker는 AutoJs6 스크립트와 동일하게 동작함: video / audio의 isAvailable은 false, cancelAll은 0, files.batchRename.isAvailable은 false, history는 빈 배열, deleteHistory는 false, clearHistory는 0을 반환하고, undo는 UNDO_UNAVAILABLE로, 그 밖의 메서드는 PACKAGED_APP_UNAVAILABLE로 거부함; 기기에 해당 플러그인이 설치되어 있는지와 관계없음
* `개선` 소스에서 플러그인을 빌드할 때 Git LFS가 더 이상 필요하지 않으며, Node.js 런타임 라이브러리 libnode.so는 빌드 시 GitHub Release에서 다운로드하여 검증
* `개선` autojs6.com으로 연결되던 링크를 GitHub 주소로 변경함 (해당 도메인은 2027년 3월에 만료됨)

# v2.1.0

###### 2026/11/01

* `추가` Node.js 및 Worker의 ui, floaty, web, compose, terminal, toast 모듈과 console 창 제어, rawInput / input이 AutoJs6 스크립트와 일치하며 화면은 AutoJs6에 표시되고 결과는 Promise로 반환; terminal 사용 시 새 terminal 기능 선언 필요
* `추가` Node.js 및 Worker의 automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers, 전역 선택자 함수 및 events의 키/터치 리스너가 AutoJs6 스크립트와 일치하며 동작과 조회는 Promise로 반환; 접근성 서비스 제어, 키 가로채기, 터치 감지 및 yolo에는 각각 새 accessibility.service, events.key.intercept, events.touch 및 yolo 기능 선언 필요
* `추가` Node.js 및 Worker의 colors.theme, gallery (3-Maple Image 필요), files.batchRename (Batch Rename 필요), speech.speaker, speech.diarize, speech.detectLanguage 및 speech.tag; 앞의 세 항목은 각각 새 theme, gallery 및 batch_rename 기능 선언이 필요하며 기본적으로 비활성화됨; 독립적으로 서명된 패키지 앱에서는 3-Maple Image 및 Batch Rename 호출 불가
* `추가` Flow 객체의 await() 및 sync(timeout)은 모두 스크립트 스레드를 차단하지 않고 Promise를 반환하며 await chain.sync()로 사용; timeout (밀리초) 초과 시 TIMEOUT 오류로 거부하지만 흐름은 AutoJs6 스크립트처럼 계속 실행
* `수정` terminal 세션에서 waitFor 직후 write를 호출하면 빠른 에코 출력을 waitFor가 놓쳐 시간 초과가 발생할 수 있던 문제
* `수정` 프로젝트에 package.json이 없으면 new Worker(__filename)이 SyntaxError를 발생시키던 문제
* `수정` files.open, files.toFile 및 zip의 상대 경로가 스크립트 디렉터리를 기준으로 해석되지 않아 스크립트 옆 파일을 찾지 못하던 문제
* `수정` Color 객체 메서드의 오류 타입이 colors 모듈과 일치하지 않던 문제
* `개선` files 모듈의 공유 저장소 읽기/쓰기가 시스템에서 거부되면 (EACCES / EPERM), AutoJs6가 Node.js Runtime 권한을 허용할 시스템 설정으로 이동하는 안내를 표시 (Android 11 이상은 "모든 파일 접근", 이전 버전은 "저장소"); 처리되지 않은 fs 오류에도 실행당 최대 한 번 안내하며 오류 자체는 유지
* `개선` process.exit() 이후 예약된 setTimeout, setInterval 및 setImmediate가 더 이상 실행되지 않아 네이티브 Node.js와 일치
* `개선` sysprops.getInt / getBoolean은 속성이 없으면 null을 반환하고, timers.setIntervalExt는 숫자 id를 반환하며, 작업 함수의 옵션은 null을 허용하여 AutoJs6 스크립트와 일치
* `개선` ocr 결과에 읽기 전용 extras 객체를 포함하고 옵션 선언에 useOpenCL, mergeLine 등 인식 옵션 보완
* `개선` speech.models.list 타입 선언에 updateAvailable 및 latestVersionCode를 추가하여 설치된 모델의 새 버전 여부 확인 가능 (3-Macaw Speech 1.4.0 이상 필요)

# v2.0.0

###### 2026/10/30

* `힌트` 플러그인 2.0.0부터 Node.js 26에서 실행되며, Node.js 24에서 지원 중단된 일부 API (SlowBuffer, fs.rmdir의 recursive 옵션, fs.F_OK 등의 상수, assert.CallTracker, node:_stream_wrap 등) 가 제거되어 이를 사용하는 스크립트는 수정해야 함; Node.js 24를 계속 사용하려면 2.x를 제거한 뒤 1.x 버전을 설치 (프로젝트 유지 관리가 종료되어 1.x와 2.x 모두 더 이상 업데이트되지 않음)
* `힌트` V8 API를 직접 사용해 빌드한 native addon (.node) 은 Node.js 26용으로 다시 빌드해야 하며, Node-API 기반 확장은 영향 없음
* `추가` Node.js 26에 내장된 Temporal 전역 객체로 추가 라이브러리 없이 날짜, 시간, 시간대, 달력을 처리
* `추가` Node.js/Worker에 AutoJs6 스크립트와 같은 app, shell, shizuku 모듈 추가, 듀얼 (복제) 앱의 실행, 제거, 중지를 포함하며 명령은 Shizuku, root, 일반 shell 중 먼저 사용 가능한 방식으로 실행되고 Promise를 반환
* `추가` Node.js/Worker에 AutoJs6 스크립트와 같은 시스템 정보 모듈 추가: autojs, installer, memory, settings, sysprops, power_manager, autojs6:system (setScreenMetrics는 접근성 클릭과 제스처 좌표도 조정), 알림 스위치와 채널, dialogs.build, 호스트 스크립트를 나열하고 중지하는 engines, plugins.extend 및 plugins.tools
* `추가` Node.js/Worker에 AutoJs6 스크립트와 같은 device, sensors, media 모듈 추가: 기기 모델, 화면 및 제조사 판별, 진동과 화면 켜짐 유지의 전체 옵션, 센서 이벤트, 음악 재생과 미디어 스캔; 기기 식별자를 읽으려면 새 device.identifiers 기능을 선언해야 함
* `추가` Node.js/Worker에 AutoJs6 스크립트와 같은 colors/Color, files, zip, mime, 타이밍 기록기 추가; autojs6:global로 dayjs, pangu.js, cheerio, banana-i18n을 사용할 수 있고 Worker의 axios 요청은 메인 스레드가 처리
* `수정` rhino.install()로 설치한 Packages / java / android 프록시에서 정적 필드 읽기, describe() 호출, 정적 메서드 호출, new로 객체 생성 시 오류가 발생하던 문제
* `수정` 빠르게 끝나는 명령에서 shell.exec가 가끔 ERR_STREAM_DESTROYED 오류로 실패하던 문제
* `개선` Node.js 26은 더 이상 corepack을 포함하지 않지만 플러그인은 계속 corepack 0.36.0을 포함하며 터미널 사용법은 그대로
* `개선` worker_threads의 TypeScript 선언에 WorkerPool 옵션, 취소, 시간 제한, 진단을 추가하여 @types/node 없이도 타입 지원
* `개선` Node.js 런타임 라이브러리를 NDK r29로 빌드하고 세 ABI 모두 16 KB 페이지 정렬 유지; 릴리스 검수 스크립트가 기기 전체 회귀 테스트, JSON 보고서 작성, 콜드 스타트 측정을 지원
* `의존성` Node.js 24.21.0 -> 26.13.0 업그레이드 (V8 14.6, OpenSSL 3.5.9, ICU 78.3), 세 ABI 모두 소스에서 빌드한 Android 라이브러리 사용
* `의존성` npm 11.19.0 -> 11.20.0 업그레이드

##### 더 많은 릴리스 기록

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-ko.md)

******

### 빌드

******

```powershell
.\gradlew.bat :app:assembleDebug
```

Release 빌드:

```powershell
.\gradlew.bat :app:assembleRelease
```

빌드 매개변수는 `version.properties` 에서 가져오며 현재 최소 SDK 는 24, 대상 SDK 는 37 입니다.

Node.js 런타임 라이브러리 `libnode.so` (ABI 마다 하나) 는 Git 저장소에 포함되지 않고 gzip 압축 파일 (`.so.gz`) 로 GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0) 에 게시되어 있으며, 압축 파일과 압축을 푼 파일의 이름, 크기와 SHA-256 은 `app/libnode.lock.json` 에 기록되어 있습니다.

- 자동 다운로드: 네이티브 코드를 빌드하기 전에 Gradle 작업 `:app:prepareNodeLibraries` 가 `app/src/main/jniLibs/<abi>/libnode.so` 를 확인하고, 파일이 없거나 SHA-256 이 일치하지 않으면 위 Release 에서 압축 파일을 다운로드하여 검증한 뒤 압축을 풀고 다시 검증합니다. 검증에 실패하면 빌드가 실패하며, 파일이 일치하면 네트워크에 연결하지 않습니다.
- 수동 배치: 빌드 중 네트워크에 연결할 수 없는 환경에서는 위 Release 에서 ABI 별 `.so.gz` 파일을 내려받아 압축을 풀고 이름을 `libnode.so` 로 바꾼 뒤 `app/src/main/jniLibs/<abi>/` 에 넣으면 됩니다. 빌드할 때 똑같이 검증합니다.
- 다른 다운로드 위치: Gradle 속성 `-Pautojs6.libnode.baseUrl=<주소>` 또는 환경 변수 `AUTOJS6_LIBNODE_BASE_URL` 로 이 압축 파일들을 Release 와 같은 이름으로 둔 디렉터리를 지정합니다. `https://`, `http://`, `file:///` 주소를 지원합니다.

******

### 리소스 구조

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

`strings.xml` 은 현지화된 플러그인 설명을 제공합니다; `plugin_instruction.md` 는 호스트에 표시되는 사용 설명을 제공합니다. README 와 CHANGELOG 는 `.python/generate_markdown.py` 가 JSON 소스에서 생성합니다.

******

### 관련 링크

******

- AutoJs6 문서: https://supermonster003.github.io/AutoJs6-Documentation
- Node.js 공식 프로젝트: https://github.com/nodejs/node
- Node.js 런타임 빌드 계획: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
