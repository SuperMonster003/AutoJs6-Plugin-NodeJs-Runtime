******

### 릴리스 기록

******

# v2.2.0

###### 2026/12/05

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

# v1.32.0

###### 2026/10/29

* `추가` Node.js/Bun/Worker의 ai.agent 작업 제어와 이벤트, 등록된 스크립트의 컨텍스트와 결과, 패키징된 앱의 명시적 승인
* `추가` Node.js/Worker에 AutoJs6 스크립트와 같은 util, species, s13n, fmt/cvt, jsox 도구 모듈과 전역 데이터 함수 추가, autojs6:util 등의 모듈 이름으로 가져오기
* `수정` chooseFiles() 직후 web.cancelFileChooser()를 호출하면 파일 선택기가 닫히지 않을 수 있는 문제
* `개선` jsox와 바이트 단위 변환의 결과와 오류를 AutoJs6 스크립트와 일치시키고, jsox.extend/extendAll은 현재 스레드의 Math, Array, Number를 직접 확장

# v1.31.0

###### 2026/10/22

* `추가` Node.js, Bun 및 Worker의 AI 텍스트 생성, 스트리밍, 모델 목록 및 영구 세션, 취소와 3-Stone AI의 패키지 앱별 접근 승인 지원

# v1.30.0

###### 2026/10/21

* `추가` Node.js, Bun 및 Worker의 Flow within/scope 검색 범위 상속, 나침반 탐색 및 결과 투영과 press/swipe/gesture/gestures 오버로드

# v1.29.0

###### 2026/10/21

* `추가` Node.js, Bun 및 Worker의 Flow 고급 클릭, 스크롤, 입력, 목록 수집 및 실제 이벤트 대기, 구독 준비, 스냅샷 검증 및 취소 지원

# v1.28.0

###### 2026/10/21

* `추가` Node.js, Bun, Worker의 flow 비동기 체인 및 조건/안정성 대기, 분기 취소, 단계 재시도, 호스트 화면 스냅샷 지원

# v1.27.0

###### 2026/10/21

* `추가` Node.js/Worker: 메일 계정 연결, 메시지 작업, 첨부 파일 및 메일함 감시, 취소와 Worker 종료 시 정리

# v1.26.0

###### 2026/10/21

* `추가` Node.js/Worker: EPUB 도서 읽기, 리소스 내보내기, 검색 및 이벤트를 지원하는 리더 세션

# v1.25.0

###### 2026/10/20

* `추가` Node.js/Bun/Worker의 speech 음성 인식 및 모델 관리 API로 WAV/PCM, 받아쓰기와 호출어 세션, 모델 설치와 가져오기, 음성 합성 및 취소 시 정리 지원

# v1.24.0

###### 2026/10/20

* `추가` Node.js/Bun/Worker의 음성 합성 API로 엔진과 음성 조회, 읽기, 무음, 오디오 파일 합성 및 작업 이벤트 지원

# v1.23.0

###### 2026/10/20

* `추가` Node.js/Bun/Worker의 Java 콜백, 하위 클래스 생성 및 JAR/DEX 로드로 Promise 반환값, 부모 클래스 호출 및 실행 종료 정리 지원

# v1.22.0

###### 2026/10/20

* `추가` Node.js/Bun/Worker의 Java/Android 상호 운용으로 공개 생성자와 멤버, 배열, 정확한 long 값, 명시적 오버로드 및 앱 Context 핸들 지원
* `수정` Node.js 호스트 모듈에 java.new 같은 예약어 멤버가 있을 때 ESM 가져오기가 실패하는 문제

# v1.21.0

###### 2026/10/19

* `추가` Node.js, Bun 및 Worker의 Android 객체 도우미, Paint, ColorStateList, 테마 색상 및 FileProvider URI 지원
* `추가` Node.js 및 Bun의 영구 달력 및 IntentTask API, 일간, 주간, 월간, 연간, 일회성, 카운트다운 및 브로드캐스트 작업 지원

# v1.20.0

###### 2026/10/19

* `추가` Bun 및 Node.js Worker의 기기 제어와 대화상자 API, 밝기, 음량 및 독립 창 정리

# v1.19.0

###### 2026/10/19

* `추가` Bun 및 Node.js Worker의 호스트 이벤트 및 알림 API, 독립 구독과 알림 정리

# v1.18.0

###### 2026/10/19

* `추가` Bun, Node.js 및 Worker의 호스트 Shell API, 스트리밍 입출력, Shizuku 승인 및 프로세스 정리

# v1.17.0

###### 2026/10/19

* `추가` Bun 및 Node.js Worker 센서 샘플링과 구독 API, 취소 및 리스너 자동 해제
* `수정` 샘플 취소, 폴링 실패 또는 호스트 종료 중 등록으로 센서 리스너가 남는 문제

# v1.16.0

###### 2026/10/19

* `추가` Node.js Worker 및 Bun의 database/sqlite API, 매개변수 쿼리, 트랜잭션 및 데이터베이스 영속성 지원
* `수정` database/sqlite.open이 객체 옵션의 timeoutMs/signal을 무시하고 빈 객체를 유효한 데이터베이스 이름으로 처리하는 문제

# v1.15.0

###### 2026/10/18

* `추가` Node.js/Bun WebView 화면 공유 어댑터, 포그라운드 서비스 녹음 및 네이티브 백그라운드 카메라 녹화, Node Worker 지원

# v1.14.0

###### 2026/10/18

* `추가` WebView getUserMedia/MediaRecorder 오디오 및 비디오 스트리밍, 페이지 Promise 대기, 명시적 Android 미디어 권한 요청 및 Worker 수명 주기 관리

# v1.13.0

###### 2026/10/18

* `추가` Node.js/Worker: WebView 동영상 촬영과 전면 AAC/M4A 오디오 녹음, 미디어 옵션, 선택 대기 시간 설정 및 임시 파일 정리

# v1.12.0

###### 2026/10/18

* `추가` Node.js/Worker: WebView 원본 크기 사진 촬영, 저장 및 디렉터리 선택, 문서 바이트 읽기, blob/data 분할 다운로드와 선택한 위치로 출력

# v1.11.0

###### 2026/10/18

* `추가` Node.js/Worker: WebView HTTP(S) 다운로드, 시스템 파일 선택, 비동기 WebViewClient/WebChromeClient 콜백 및 네이티브 탐색과 리소스 규칙

# v1.10.0

###### 2026/10/18

* `추가` Node.js/Worker: WebView 페이지 로딩과 JavaScript 반환값, Drawer 패널, Toolbar 탐색과 메뉴, ViewPager 페이지 및 비동기 네이티브 이벤트

# v1.9.0

###### 2026/10/18

* `추가` Node.js에서 일반 XML 양식과 레이아웃, 네이티브 View 비동기 속성, 순차 대입, 오류 복구 및 Worker 호출 지원

# v1.8.0

###### 2026/10/18

* `추가` Node.js에서 실행 소유 View 핸들, 비동기 AndroidView 팩터리, XML Compose 컨테이너 연결, Worker 종료 시 정리 및 패키징 앱 지원

# v1.7.0

###### 2026/10/18

* `추가` Node.js 프로젝트와 스크립트를 독립적으로 서명된 앱으로 패키징하고 외부 Node.js Runtime 플러그인으로 실행하며, 런타임을 사용할 수 없으면 설치 안내를 표시
* `추가` screen_metrics와 autojs6:compat에 현재 화면을 사용하는 비동기 cX/cY/cXy/cYx 및 실행별 변환 기준값을 추가하고 커버리지 검사와 ESM 예제를 제공
* `추가` Node.js와 Bun에서 비동기 OpenCC 변환 및 이미지 인코딩, 디코딩, 픽셀 읽기, 변환과 색상 검색 지원; Bun 이미지 파일 접근은 별도로 허용
* `추가` Node.js Worker에서 부모 런타임을 통한 OpenCC 및 이미지 모듈 지원, CJS, ESM, 중첩 Worker와 이미지 바이너리 전송 포함
* `추가` Node.js Worker에서 pinyin, pinyin4j, 콘솔 창 및 좌표 변환 지원, 부모 실행 상태 공유와 네이티브 출력 스트림 유지
* `추가` Node.js 메인 스레드와 Worker에서 H.264 MP4 화면 녹화, 마이크/재생/혼합 AAC 오디오, 녹화 중 동시 스크린샷 및 Worker의 미저장 녹화 정리 지원
* `추가` Node.js images에서 고급 필터, 색 공간 변환, 다중 색상 검색, 원 검출, 유사도 지표 및 URL 로드 지원
* `추가` Node.js images에서 SIFT/ORB 특징 추출과 매칭, 장면 좌표와 ObjectFrame 기하 정보 및 실행별 Mat/특징 핸들 관리 지원
* `추가` Node.js images에서 PNG 양자화와 압축, 품질/메모리 지표, 바이너리 결과 및 파일 디스크립터 출력 지원
* `추가` Node.js UI 및 Compose에서 기본 레이아웃, 데이터 구성 요소, 반응형 상태, 창 이벤트, 개별 권한 및 자동 창 정리 지원
* `수정` Pinyin/Pinyin4j가 작은 로컬 사전 대신 실제 호스트 공급자를 비동기로 호출하며, Android 콘솔 제어는 호스트에서 실행 후 Promise를 반환하고 접근성 제스처 및 input_observer 형식 선언을 보완
* `수정` Node.js images.captureScreen이 캡처 권한 옵션을 이미지 처리에 전달하여 일반 캡처와 녹화 중 캡처가 거부되는 문제
* `의존성` Node.js 24.21.0 Android 런타임에 OpenSSL 3.5.9 보안 수정 사항을 백포트

# v1.6.0

###### 2026/10/09

* `추가` 플러그인 설정에서 동시 실행 슬롯 1-8 개 (기본 2) 및 대기열 한도 (기본 무제한) 설정 지원; 초과 스크립트는 FIFO 로 대기하며 설정 변경 시 수락된 작업을 유지하고 idleExitMs 로 유휴 실행 프로세스 회수
* `수정` 프로젝트 마법사가 지원되는 네이티브 의존성, npm 수명 주기 스크립트, package exports 및 Inspector를 사용할 수 없다고 잘못 판단하던 문제를 수정하고 호스트 권한 선언 검사는 유지
* `개선` fs, fs/promises 및 node:sqlite 가 Node.js 고유 모듈이 되었습니다: 런타임 자체의 /proc, /sys, /dev 거부와 경로 검증 래퍼를 제거하여 파일 접근 가능 여부는 Android 권한만으로 결정되고, 비동기 파일 API 는 이벤트 루프를 막지 않고 libuv 스레드 풀에서 실행되며, 경로 오류는 Node.js 고유 코드를 반환합니다 (ERR_AUTOJS6_FS_NUL_BYTE, ERR_AUTOJS6_FS_PATH_ESCAPE, ERR_AUTOJS6_FS_SCOPED_PATH 및 ERR_AUTOJS6_SQLITE_FILE_OPERATION_UNSUPPORTED 는 더 이상 파일 / 데이터베이스 작업에서 발생하지 않음)
* `개선` process.cwd 와 process.chdir 가 Node.js 고유 동작이 되어 실행 시작 시 실제 chdir 로 작업 디렉터리에 진입하고 상대 경로는 Node.js 가 직접 해석합니다
* `개선` node:sqlite 의 ATTACH (바인드 매개변수 및 표현식 파일명 포함), VACUUM INTO, 디렉터리 PRAGMA 및 setAuthorizer 는 SQLite 고유 동작이며, enableLoadExtension 과 allowExtension 은 Node.js 고유 상태 검사를 따릅니다
* `개선` Node.js 런타임 라이브러리를 전체 ICU 데이터로 빌드 (--with-intl=full-icu) 하여 Intl 및 로케일 서식이 데스크톱 Node.js 와 일치하고 NODE_ICU_DATA 가 더 이상 필요하지 않습니다
* `개선` crypto.createPrivateKey 및 서명 API 가 file: URL 형식의 OpenSSL STORE 키 입력을 지원합니다 (Android 전용 비활성화 패치 제거)
* `개선` 모든 Node.js 내장 모듈 (cluster, domain, repl, trace_events, wasi, constants, node:sea 등) 을 Node 자체의 module.builtinModules 목록에서 그대로 반환하여 require, require.resolve, import, process.getBuiltinModule, module.isBuiltin 이 데스크톱과 동일하게 동작합니다; 요청 수준 게이트는 worker_threads, child_process, inspector 및 네이티브 네트워크 모듈에만 남고 node:wasi 는 /proc 경계 제거와 함께 개방되었습니다 (tracing 없이 빌드된 현재 libnode 에서는 trace_events 가 Node 와 동일하게 ERR_TRACE_EVENTS_UNAVAILABLE 을 던집니다)
* `개선` process는 exit의 수명주기 처리만 유지; dlopen, abort, kill, umask, binding, report, features 및 POSIX ID 호출은 Node 기본 구현을 사용; os는 네이티브이며 homedir과 tmpdir은 HOME/TMPDIR을 따르고 userInfo는 Android 앱 사용자를 반환
* `개선` 플러그인 정보 (INFO) 와 런타임 진단의 supportedAbis는 이제 빌드 시 매니페스트에 기록되는 org.autojs.plugin.contract.SUPPORTED_ABIS meta-data (AutoJs6-Gradle-Platform-Versions 1.9.0 이상의 nativeAlignment 플러그인) 에서 읽으며, 설치된 split이 아니라 플러그인이 빌드된 모든 ABI를 의미; meta-data가 없으면 설치된 APK에 패키징된 ABI로 되돌아가고 수기로 작성된 ABI 상수는 제거
* `개선` 모듈 로딩이 Node.js 고유 CommonJS / ESM 로더로 바뀌어 require, require.resolve, require.cache, require.extensions, Module._resolveFilename, module.register, import(), import.meta, require(esm) 가 모두 네이티브 동작이며, 진입 스크립트는 Node 의 메인 모듈로 실행 (require.main === module, __filename / process.argv[1] 은 realpath); 런타임은 module.registerHooks 만 등록하여 autojs6:* 런타임 모듈과 호환 shim (autojs6: scheme, 같은 이름의 설치된 npm 패키지가 여전히 shim 보다 우선), 요청 단위 builtin 게이트, 요청 첨부 / provider 실체화 / TypeScript 스냅샷 모듈 소스와 진입 스크립트의 인라인 소스를 제공; vm.SourceTextModule 자체 링커, 자체 resolver, 동적 import() 재작성, eval / Function 가드는 모두 제거되고 esmEnabled / dynamicImportEnabled 요청 키는 더 이상 영향을 주지 않음
* `개선` 네이티브 Worker가 중첩, MessagePort API, stdio, argv, execArgv 및 사전 로드 상속을 지원; 플러그인의 Worker 수와 시작 시간 제한을 제거하고 요청 resourceLimits를 재정의 가능한 기본값으로 변경; WorkerPool은 기본 대기열 및 작업 시간 제한이 없으며 Inspector 세션은 실행 요청과 현재 빌드 지원을 따름
* `개선` Worker와 중첩 Worker에서 부모 MessagePort를 통해 autojs6:bridge.callAutoJs를 사용 가능; 호스트 broker의 권한 검사, 오류, 시간 초과 및 취소를 유지하며 worker-host-bridge 예제로 실제 호스트 기기 정보 조회를 제공; 브리지 API의 TypeScript 선언도 제공
* `개선` 원본 .ts / .mts / .cts 진입점과 가져온 모듈에는 여전히 호스트 Compiler가 생성한 JavaScript가 필요합니다. 스냅샷 매핑과 provider v3의 요청 시 컴파일을 유지하고, 기존 AutoJs6 ESM 및 동적 가져오기 오류 코드를 Node 기본 오류로 대체했습니다.
* `개선` 메인 스크립트와 Worker에서 Node를 통해 Android 네이티브 애드온을 로드 가능; process.dlopen과 .node는 기본 동작을 사용하며 별도 서명 또는 해시 허용 목록이 없음; native-addon은 3개 ABI의 16 KB 정렬 Node-API 바이너리와 오프라인 NDK/CMake 빌드를 제공; ABI 불일치나 손상은 ERR_DLOPEN_FAILED 등의 Node 오류로 반환되며 기기용 NDK 또는 Python는 포함하지 않음
* `개선` 호스트의 명시적 허용으로 Debug 및 Release 빌드에서 Inspector 사용 가능; inspector와 inspector/promises는 Node 기본 모듈 객체를 유지하고 메인 스크립트와 Worker에서 Session을 지원하며, 수신 주소는 127.0.0.1로 제한되고 블로킹 대기는 지원하지 않음; 허용되지 않으면 url()은 undefined를 반환하고 활성화 및 Session 생성은 비활성화됨
* `개선` package_manager의 install/update/remove가 npm 패키지 사양을 받아 작업 공간에서 내장 npm 실행; npm.cli/exec/runScript/pack은 실제 CLI를 사용하고 registry/프록시/수명 주기 옵션은 npm 및 프로젝트 .npmrc를 따르며, 출력을 스트리밍하고 npm 오류 코드를 유지; CLI 파일은 최초 사용 시 준비하고 객체 요청은 기존 호스트 로컬 저장소 계약을 유지
* `개선` 불필요한 Web API 초기화를 줄여 스크립트 시작을 개선하고 작업 공간과 Worker 에 Node 기본 이식 가능한 모듈 컴파일 캐시 활성화; 작업 공간 복사본 간에 재사용하며 소스 변경은 Node 가 무효화
* `개선` 구현된 동작에 맞게 런타임 기능의 임시 상태 표시 정리; UI 등의 예제에 필요한 호스트 제공 기능을 명시하고 미계획 플러그인 마켓 및 업데이트 채널 필드 제거

# v1.5.7

###### 2026/10/05

* `개선` 플러그인 센터 아이콘에 Icon Studio에서 조정한 크기, 위치, 밝은 이미지와 어두운 이미지 및 원형 배경을 적용하고 재생성 가능한 원본과 매개변수를 유지
* `개선` Android 앱 정보 아이콘에 Icon Studio의 그림과 밝은 배경 및 어두운 배경을 사용하고 플러그인 센터의 투명 그림과 기존 런처 옵션을 유지

# v1.5.6

###### 2026/09/19

* `추가` 런타임 슬롯에서 Node.js 치명적 오류 (JavaScript 힙 메모리 부족, 내부 검사 실패) 가 발생하면 이제 Node 자체 진단 보고서를 플러그인 캐시에 남깁니다 (crash/<executionId>.json, 중단 전에 기록, 시그널 핸들러는 설치하지 않음). 실패 결과는 slotExit.crash 와 오류 메시지에 이벤트, 힙 사용량, JS 스택, 보고서 경로를 담고 (예: CRASH_NATIVE (SIGABRT; see the logcat tombstone; Node.js fatal error: Allocation failed - JavaScript heap out of memory; JS heap 61.9 MB used of 64.0 MB limit; report .../crash/<executionId>.json)), getRuntimeInfo 는 최신 보고서를 lastCrash 로 노출합니다 (디스패처 재시작 후에도 읽힘). 새 요청 옵션 maxOldGenerationSizeMb 는 한 번의 실행에 대한 JS 힙 상한 (V8 old generation, MB 단위) 을 설정하며 회귀 테스트도 이를 통해 해당 크래시를 재현합니다
* `수정` 큰 CommonJS 모듈을 require 할 때 런타임 슬롯이 V8 힙 메모리 부족으로 중단되던 (CRASH_NATIVE / SIGABRT 로 보고) 문제를 수정했습니다. 로더의 주석 및 문자열 마스킹이 한 문자씩 이어 붙여 22 MiB 모듈에 약 700 MB 의 힙이 필요했으나, 이제 동일한 결과를 연속 구간 단위로 생성하고 (약 44 MB) CommonJS 의 import / export 스캔도 모든 문자를 검사하는 대신 후보 위치 사이를 건너뜁니다
* `수정` 공유 빌드 플러그인 1.8.3을 통해 AGP 9.1의 SDK XML v4 파싱 경고 및 JVM 단위 테스트 조립 작업에서 APK 네이티브 라이브러리 정렬 검사가 잘못 실행되는 문제 해결

# v1.5.5

###### 2026/09/18

* `수정` runtimeInfo가 보고하는 기능 카탈로그 버전과 다이제스트를 runtime kit에서 파생하도록 변경하여 1.5.4에 남아 있던 1.5.0 이전 값을 수정
* `수정` worker_threads가 Node와 같이 new Worker(code, { eval: true })를 지원하며 코드 문자열을 스크립트 경로로 취급하지 않음
* `개선` 호스트 TypeScript 컴파일 경로를 기능 카탈로그에서 stable로 전환하고 퇴역한 legacy stripping 메타데이터를 제거; 수명주기 카탈로그는 실행 가능한 모드만 나열하며 packaged_long_running 실행 표면과 node_sandboxed / worker_computation 예약 이름을 제거; 전송, 수락 및 취소 메타데이터를 실제 런타임에 맞게 정렬
* `개선` autojs6:profile 진단 객체가 과거의 partial / reserved / deferred 표기 대신 실제 런타임을 설명: Android 권한에 따른 파일 접근, process 부분 집합, worker 채널, 프로세스 풀 및 WASI / native addon 결정
* `개선` 샘플 점검: packaged-esm, packaged-dynamic-import, require-esm, wasm-basic, wasm-plugin, desktop-parity-suite를 stable로 승격. 두 parity 스위트는 카탈로그 문구를 출력하는 대신 스니펫을 실제로 실행. compile-cache는 해당 없음으로 표시하고 메타데이터만 출력하던 package-install 샘플 삭제
* `개선` 모듈 로딩이 Node처럼 Android 파일 접근을 따름: require, import, Worker가 절대 경로, 상위 디렉터리 대상, file: URL을 허용 (/proc, /sys, /dev는 계속 거부). node_modules 탐색은 워크스페이스에 고정
* `개선` Worker 메시지와 fs 감시자가 Node 네이티브 제한을 따름: 64 KB 메시지 / 32개 대기열 상한과 16개 감시자 / 초당 64 이벤트 할당량 제거. Android 메모리만이 한계
* `개선` worker 내 process.exit()가 Node처럼 해당 worker 스레드만 종료하고, process.getBuiltinModule()이 worker builtin 허용 목록을 따름 (일괄 비활성화 해제)
* `개선` worker 내 bare 패키지 지정자를 Node처럼 워크스페이스 node_modules에서 해석 (exports 조건, main, index, 자기 참조). 일괄 거부 해제
* `개선` worker 내 동적 import()를 worker의 partial ESM 로더로 처리 (상대/절대 경로, file: URL, 워크스페이스 패키지, 허용 builtin, with { type: "json" }). 거부 해제
* `개선` 실물 키와 알림 접근 수동 검수 통과 후 host-events 샘플을 stable로 승격
* `개선` scheduled-node-task 샘플이 수명주기 정책을 출력하고 WorkManager 실행을 위해 작업을 유지할 수 있음; scheduled 실행 모드에 플러그인 측 회귀 추가
* `개선` 호스트 WorkManager 예약 러너가 플러그인을 통해 실제 실행된 후 scheduled 실행 모드를 기능 카탈로그에서 available로 승격
* `개선` media.play()는 호스트 스크립트 음악 서비스로 재생하는 세션 객체 (pause/resume/seekTo/stop/status)를 반환하고, 새 media_store 모듈은 media.playback / media.library / media.library.mutate 권한으로 보호되는 제한된 MediaStore capabilities/query/get/insert/update/delete/scanFile/exportFile을 제공; autojs6:compat.media에 Rhino 스타일 playMusic 계열 별칭 추가; 모두 대응하는 호스트 빌드 필요
* `개선` media-playback / media-library 샘플이 병합된 호스트 미디어 provider로 수동 검수를 통과해 stable로 승격; 기능 카탈로그 스냅샷 1.5.5를 releases/nodejs-capability-catalog에 게시하고 호스트 정합 작업이 이를 참조
* `개선` fs 래퍼의 자체 옵션 제한 제거: 스트림의 fs / 상속된 fd / flags 옵션, watch({ recursive: true }), 비동기 cp filter (cpSync는 Node의 ERR_INVALID_RETURN_VALUE 유지), 절대 경로 / 상위 디렉터리 / 리터럴 '!' glob 패턴과 exclude 배열, readableWebStream의 type / encoding, Stats / Dirent / Dir 생성자가 모두 Node 24 네이티브 동작을 따름; filesystemProfile.advancedApis.recursiveWatch는 native를 보고
* `개선` 재귀 readdir / opendir를 네이티브에 위임 (4096 항목 상한과 항목별 realpath 검사 제거; readdir('/')는 Node처럼 proc/sys/dev 이름을 나열), readlink / chmod / chown / utimes가 절대 경로를 허용하고 chmod는 심볼릭 링크를 따라감, fs 정책 오류 코드는 ERR_AUTOJS6_FS_NUL_BYTE / ERR_AUTOJS6_FS_PATH_ESCAPE (하드 경계, loader와 공유) / ERR_AUTOJS6_FS_SCOPED_PATH로 수렴하고 일반 fs 실패는 Node 코드만 유지
* `개선` 런타임 자체 모듈 소스 예산 (모듈당 16 MiB, 총 64 MiB, 8192개 모듈, provider 요청 수) 제거, CommonJS 진입점의 __filename / require.main.filename / process.argv[1]이 Node처럼 절대 경로가 되고 require.main.id는 '.', fs.mkdtemp*는 네이티브에 위임: 호출자의 접두사 표기에 접미사를 붙여 요청한 인코딩으로 반환하고 부모 디렉터리가 심볼릭 링크여도 거부하지 않음
* `개선` node:sqlite가 SQL 파일 작업을 네이티브 SQLite에 맡김: 리터럴 파일명의 ATTACH (file: URI 포함)는 SQL 텍스트를 훑는 대신 SQLite authorizer로 /proc, /sys, /dev 경계를 검사하고, VACUUM INTO 대상은 SQLite 내부 ATTACH를 통해 같은 경계 검사를 거치고, 디렉터리 PRAGMA는 더 이상 가로채지 않으며, file: URI 문자열과 빈 임시 데이터베이스를 열 수 있고, setAuthorizer()는 경계 검사와 결합됨 (바인드 매개변수나 식으로 파일명을 주는 ATTACH만 계속 거부)
* `개선` 브리지 할당량을 호스트에 맡김: autojs6:bridge-limits의 maxPendingBridgeCalls 창을 넘는 호출은 ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT로 실패하지 않고 선입선출로 대기하며, 런타임은 이미지 핸들 수·동시 제어 fetch 요청 수·제어 WebSocket 연결 수를 더 이상 자체 제한하지 않고 (호스트 broker는 계속 자체 정책을 적용), require('fetch').policy.maxConcurrentRequests와 require('websocket').policy.maxConnections는 폐기됨
* `개선` 브리지 fetch / WebSocket / axios facade의 상한을 호스트에 맡김: 타임아웃·응답 크기·리디렉션 횟수·메시지와 큐 크기·HTTP 메서드를 자르지 않고 호스트 제공자에 전달하며 (호스트 정책 적용), 런타임은 Node처럼 최대 20회 리디렉션을 따르고, policy에서 폐기된 hard*/기본 크기 필드는 limitsEnforcedBy로 대체
* `개선` opendir가 Node 자체의 지연 fs.Dir를 반환 (bufferSize·encoding·recursive는 네이티브 opendir로 전달, ENOENT / ENOTDIR / ERR_DIR_CLOSED는 Node 오류; dir.path와 parentPath만 호출자 표기를 유지). 런타임의 파일 시스템 도달 루트 삭제 방지 가드는 폐기되어 루트의 rm / rmdir도 다른 경로처럼 Node와 Android가 결정 (fs 정책 코드는 FS_NUL_BYTE와 FS_PATH_ESCAPE만 남음)
* `개선` 호스트 provider 전송은 호스트가 getNativeDiagnostics()로 공개하는 소스별 / 합계 / 요청 수 한도를 채택 (내장 16 MiB / 64 MiB / 139264 값은 폴백일 뿐), 브리지 fetch 응답 본문은 파일 디스크립터로 전달되어 (bodyTransport "pfd") Binder 트랜잭션 크기가 아닌 호스트 maxResponseBytes 정책만으로 제한되며, Binder 트랜잭션 크기를 넘는 호스트 응답은 브리지 타임아웃 대신 즉시 ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED로 보고 (호스트 브랜치 node-m20-2-binder-body-pfd)
* `개선` 브리지 fetch 요청 본문과 WebSocket 메시지가 256 KiB를 넘으면 인라인 base64 JSON 대신 읽기 전용 파일 디스크립터 (bodyTransport / messageTransport "pfd")로 호스트에 전달되어 (호스트가 bridgeRequestBinaryTransport=pfd를 공개하는 경우, 호스트 브랜치 node-m20-2-binder-body-pfd) 업로드 크기가 Binder 트랜잭션 크기가 아닌 호스트 요청 정책 (64 MiB)과 maxMessageBytes만으로 제한됨
* `개선` 제어된 fetch 응답이 이제 Response.url 로 provider 의 최종 URL 을 노출합니다 (ResponseInit 에 url 이 없어 이전에는 항상 빈 문자열이었음)
* `개선` Java 상호 운용이 호스트의 선언형 허용 목록 (클래스 → 생성자 / 정적·인스턴스 메서드 / 필드, 호스트가 표에 따라 리플렉션으로 실행, 인수는 JSON 원시값과 객체 핸들) 으로 전부 전달되며, 런타임 자체 클래스 표를 없애고 호스트가 공개한 표를 java.policy 로 읽어오고, getStatic() / describe() 를 추가하며, 멤버 자체가 던진 예외는 ERR_AUTOJS6_JAVA_CALL_FAILED 로 보고합니다
* `개선` 런타임 모듈에 대한 npm 우선 규칙이 실제 npm 패키지를 대신하는 모듈 (axios, colors, mime, nanoid, opencc, undici) 로만 좁혀졌습니다. node_modules 의 동명 패키지가 java, fetch, websocket, device 등 AutoJs6 파사드를 더 이상 대체하지 않고, require.resolve 가 require 와 같은 규칙을 따르며, 모든 런타임 모듈 이름을 ESM 에서 import 할 수 있고, autojs6:profile 이 moduleResolutionProfile 로 규칙을 공개하며, Rhino Packages 프록시에 getStatic() / describe() 가 추가되었습니다
* `개선` 스크립트 실행 중 런타임 슬롯 프로세스가 종료되면 (저메모리 킬러에 의한 종료, 네이티브 크래시, 직접 kill) 실패 결과가 DeadObjectException 만이 아니라 시스템이 기록한 종료 이유를 보고합니다. 메시지는 LOW_MEMORY (killed by the system low-memory killer; rss 2.6 GB) 또는 CRASH_NATIVE (SIGABRT; see the logcat tombstone) 와 같으며, 결과에는 slotExit, getRuntimeInfo 에는 lastSlotExit 가 포함됩니다 (Android 11 이상; 이전 버전은 이유를 확인할 수 없다고 보고)

# v1.5.4

###### 2026/09/17

* `수정` 내장 실행에서 ExperimentalWarning 출력을 중단하고 warning 이벤트, 일반 경고, 사용 중단 경고 및 오류를 유지; Node 상위 API 안정성과 터미널 기본 동작은 변경되지 않음
* `개선` 파일 스트림, gzip/deflate/Brotli 스트림 및 기본 VM 실행을 정식 지원; 명시적으로 활성화한 Debug Inspector는 localhost 범위에서 정식 지원

# v1.5.3

###### 2026/09/16

* `개선` Android 17 로컬 네트워크 권한 요청을 플러그인 센터의 활성화 흐름과 설정으로 통합하고 런처 권한 페이지 제거; 권한이 없으면 비활성 상태를 유지하고 자동 시작을 조용히 건너뜀
* `개선` Android 17 (SDK 37) 대응 및 플러그인별 로컬 네트워크 권한 설정과 복구 안내 제공

# v1.5.2

###### 2026/09/15

* `개선` compileSdk 를 37 (Android 17) 로 올리며, targetSdk 는 대상 버전에 의존하는 동작을 검증할 때까지 36 으로 유지

# v1.5.1

###### 2026/09/15

* `수정` Node 자체의 치명적 오류와 경고 텍스트를 Android 에서 logcat 외에 실제 stderr 에도 기록하여, 터미널이 조용히 종료되는 대신 처리되지 않은 예외를 표시합니다
* `개선` `libnode.so` 를 `--with-intl=small-icu` 로 다시 빌드: 영어 로케일 데이터만으로 `Intl` 과 정규식의 유니코드 속성 이스케이프 (`\p{...}`) 를 사용할 수 있으며 (`NODE_ICU_DATA` 로 전체 ICU 데이터 파일 지정 가능), 이에 따라 corepack 이 AutoJs6 터미널에서 pnpm 11 과 Yarn Berry 를 실행할 수 있습니다

# v1.5.0

###### 2026/09/14

* `추가` 멀티콜 터미널 런처 `libnodexe.so` (node / npm / npx / corepack / yarn / pnpm) 를 모든 ABI에 포함, `DT_RUNPATH $ORIGIN` 및 16 KB 페이지 정렬 적용
* `추가` 공식 Node.js 24.21.0 배포판에서 가져온 npm 11.19.0 및 corepack 0.36.0 자산, `NODE_CLI_*` manifest meta-data (schema 1) 로 선언하고 `nodeCli` 기능으로 runtimeInfo / PluginInfo에 미러링

# v1.4.2

###### 2026/09/13

* `수정` 설치된 APK에 실제 포함된 네이티브 ABI만 보고
* `수정` 빌드 환경 언어와 관계없이 플러그인 메타데이터의 빌드 날짜를 영어로 통일
* `수정` 릴리스 패키지와 보관 파일의 버전 정보 일치
* `수정` 파일 디스크립터 격리를 유지하면서 Android 7 작업 파일 호환성 개선

# v1.4.1

###### 2026/09/13

* `개선` 64비트 네이티브 라이브러리의 16 KB 페이지 정렬을 빌드 시 검증, manifest 계약 검사 및 JSON 보고서 지원
* `개선` 호스트 활성화, 메타데이터, 다국어 문서 및 서명된 APK 수집을 공통 규칙에 맞게 정리

# v1.4.0

###### 2026/09/10

* `추가` MediaInfo 쿼리는 0부터 시작하는 streamNumber, countGet 스트림 수, 단위와 설명 및 표시 이름을 위한 infoKind를 지원; Rhino와 Node는 첫 스트림의 TEXT 기본 쿼리를 유지하고 플러그인 확장 기능을 확인
* `수정` MediaInfo 및 이미지 파일 경로가 절대 경로, 상위 디렉터리 및 유효한 파일 이름을 지원; 녹음 출력도 업데이트된 호스트에서 동일한 Android 파일 접근 규칙 적용
* `수정` 브리지 기능 오류가 누락된 node.permissions 선언을 안내하며 진단 전용 pro_compat_opt_in 프로필을 요구하지 않도록 수정
* `수정` 프로젝트 검증기가 fs 절대 경로와 상위 디렉터리를 FS_OUTSIDE_SCOPE로 거부하지 않도록 수정; 실제 파일 접근은 Android에서 결정
* `개선` Android 이벤트 및 3초 녹음 독립 프로젝트와 화면 캡처, OCR, 물리 키, MediaInfo의 프로젝트 선언 및 수동 검증 절차 제공
* `개선` 스크린샷 이미지 검색, 화면 OCR 및 3초 AAC 녹음의 실제 기기 수동 검증을 완료하고 해당 예제와 동일한 호출을 사용하는 Pro 호환 코드 조각을 안정 상태로 전환
* `개선` 이벤트 검증 예제에 호스트의 볼륨 높이기 중지 단축키를 잠시 끄는 절차를 추가; 업데이트된 호스트는 project.json의 node.timeoutMs를 읽어 긴 대기가 약 5초 후 종료되는 문제를 해결

# v1.3.0

###### 2026/09/09

* `추가` Node.js 브리지 구독에서 기존 콜백으로 센서, WebSocket, UI, 오버레이 및 입력 이벤트를 전달하며 on/once/off, 크기가 제한된 큐 및 drainEvents 호환성 지원
* `추가` Node.js 런타임에 선택적 idleExitMs 유휴 종료 및 다음 스크립트 재연결 지원, idleForMs 진단 제공 및 기본 상주 동작 유지
* `추가` 전역 fetch, Request, Response, Headers, FormData, WebSocket에 Node 네이티브 Web API 사용; autojs6:fetch 및 autojs6:websocket은 호스트 네트워크 스택 제공
* `추가` 파일 경계를 검사하는 네이티브 node:sqlite로 CRUD, 트랜잭션 및 백업을 지원. 네이티브 node:test 리포터와 실행 가능한 예제를 제공하고 오프라인 npm corpus에 zod, cheerio, date-fns, mqtt, ws를 추가
* `추가` process.stdin / readline 콘솔 입력과 autojs6:host 실행별 JSON 메시지 지원; v3 postMessage는 기존 호스트와 호환
* `추가` Node.js 화면 캡처 세션에 Android 승인과 기존 포그라운드 서비스를 연결하고 이미지 핸들, PNG/JPEG/WebP 저장 및 중지나 스크립트 종료 시 정리를 지원
* `추가` Node.js 이미지 핸들이 호스트 이미지 처리 기능을 통한 자르기, 크기 조절, 회색조, 임계값 처리, 템플릿 매칭 및 색상 검색을 지원하고 독립된 출력 이미지와 실행 종료 시 정리를 제공
* `추가` Node.js image.toBytes가 파일 디스크립터로 PNG 또는 RGBA 픽셀을 네이티브 Buffer에 전달하고 JNI 및 파일 브리지를 지원하며 사용 후, 시간 초과 또는 실행 종료 시 첨부 데이터를 정리
* `추가` Node device API가 실시간 빌드, 화면, 배터리 및 메모리 정보, 밝기 제어와 시간 제한 화면 켜짐 유지를 제공하며, media는 Android 권한에 따라 오디오 스트림 볼륨 설정을 지원
* `추가` autojs6:events가 명시적 권한과 구독 자동 정리로 Android 알림, 외부 Toast, 접근성 키, 화면 및 배터리 이벤트를 푸시 콜백으로 관찰하며 Node 기본 events 호환성을 유지
* `추가` Node app이 Android 서비스 시작, 브로드캐스트 전송 및 설치된 앱 조회를 지원; dialogs는 텍스트 입력, 단일 및 다중 선택과 스크립트 종료 시 닫히는 진행 창을 제공하고 keys는 접근성 시스템 동작을 제공
* `추가` Node recorder가 마이크 권한, 포그라운드 알림, 시간 제한과 스크립트 종료 시 정리를 적용한 AAC 녹음을 지원; ui.overlay는 선언형 속성 갱신, 끌기 및 이벤트 전송을 지원
* `추가` Node 스크립트를 두 개의 독립 런타임 프로세스에서 동시에 실행하며 FIFO 대기열을 공유하고 실행별 취소와 입력 전달을 지원
* `수정` 상주 스크립트의 브리지 요청 및 응답 기록이 계속 쌓이던 문제를 수정하고, 완료된 요청을 정리하며 진단에는 크기 제한과 함께 최근 32개 응답만 유지
* `수정` 네이티브 비동기 작업 완료 전에 성공으로 판정하여 오류와 종료 코드가 누락되는 문제 수정; Node 이벤트 루프 최종 종료 시 결과 확정
* `수정` OpenSSL STORE 키 URL이 파일 시스템 제한을 우회하는 문제 (node:fs로 키 바이트를 읽어서 사용)
* `개선` 실시간 브리지에 기본 JNI/Binder 전송과 Node 이벤트 루프 응답을 적용해 지연을 줄이고, 파일 전송 대체 경로와 대기 중인 호출 수 제한 유지
* `개선` Node.js stream, crypto, timers, util, node:test 등의 네이티브 내보내기 복원, 파일 시스템 경계 및 호스트 디렉터리 정책 유지
* `개선` 네이티브 worker 기본 수를 CPU 병렬도 (최대 8개)로 변경하고 실행의 네트워크 및 파일 설정과 요청별 리소스 상한을 적용. 풀 작업의 기본 시간 제한을 제거하고 CPU/WASM 예제를 실제 worker 실행으로 변경
* `개선` 파일 시스템 경계를 유지하도록 원시 WASI를 계속 비활성화하고 비활성 WASI 예제 두 개 제거; 일반 WebAssembly 및 WASM worker는 계속 사용 가능
* `개선` 화면 OCR 예제가 Android 캡처 승인을 요청하고 실제 이미지 핸들을 인식하며, OCR 또는 바코드 플러그인을 사용할 수 없으면 읽기 쉬운 unavailable 오류를 반환하고 인식 실패는 오류로 처리
* `개선` Node 스크립트는 협상된 비동기 시작을 지원하고, 장기 실행 중 Binder 스레드를 해제하며, 종료 후 작업 공간 변경 사항을 반환하고 기존 동기 호스트와 호환
* `의존성` Node.js 24.5.0 → 24.21.0 업그레이드, 세 ABI 모두 소스에서 빌드한 Android 라이브러리 사용

# v1.2.0

###### 2026/08/29

* `추가` `mediainfo` facade에 `capabilities()`를 추가하고 호출 가능한 진입점과 `read()`에서 플러그인 snapshot v1/v2를 명시적으로 선택하도록 지원; schema를 생략하면 기존 호스트 소유 Node v1 snapshot을 계속 반환
* `추가` 실행 중 생성된 `.ts/.mts/.cts`를 byte count와 SHA-256으로 고정된 PFD를 통해 on-demand compile하는 module-source provider v3를 추가하고, 독립적인 30 s compilation budget, 안정적인 path escape/symlink/ambiguity 거부, host TypeScript diagnostics 및 Source Map stack mapping을 제공
* `추가` Android 앱 권한 범위에서 데스크톱과 유사한 파일 시스템 접근을 활성화하고 `/proc`, `/sys`, `/dev` 는 계속 거부
* `추가` 전용 기능 `accessibility.gesture` 아래에 `accessibility.swipe` 와 `accessibility.gesture` 추가
* `추가` 대기열과 실행 전체에 적용되는 스크립트 시간 제한을 추가하고, 초과 시 `ERR_AUTOJS6_SCRIPT_TIMEOUT`을 반환합니다. 시간 제한을 지정하지 않으면 계속 무기한 실행할 수 있습니다
* `추가` `dgram` (UDP)과 `http2`를 기본으로 활성화하고, `trace_events`에는 명확한 비활성화 오류를 반환합니다
* `추가` Debug 빌드에서 명시적으로 활성화하는 로컬 `inspector` 디버깅을 추가했습니다. localhost에서만 수신하고 `adb forward`로 연결합니다
* `추가` 호스트 플러그인 권한으로 보호되는 화면 없는 활성화 진입점을 추가하고 플러그인 센터 설명을 보완했으며 앱 데이터 백업을 비활성화했습니다
* `수정` 호스트가 컴파일러 출력을 제공하지 않은 원시 TypeScript 를 fail-closed 로 변경하고 snapshot 동적 import 매핑과 생성/가져온 스택 프레임 정규화 추가
* `수정` snapshot 기반 partial ESM adapter 를 V8 native linker 로 교체하여 순환 re-export 에서 변경 가능한 export 가 갱신되지 않던 문제 수정
* `수정` 설치된 npm 패키지 우선순위를 유지하면서 AutoJs6 호환 퍼사드의 ESM 가져오기와 존재하지 않는 TypeScript 확장자 탐색을 수정
* `개선` regex 기반 legacy TypeScript 타입 제거 fallback과 request switch를 삭제하여 raw `.ts/.mts/.cts`가 항상 host compiler output을 요구하도록 변경
* `개선` 호스트/플러그인 v2 계약, 기능 매니페스트 및 plugin-only 런타임 책임 경계를 정렬
* `개선` Node.js 샘플, TypeScript 타입 선언, 프로젝트 마법사, 런타임 기본값 및 호스트 정렬 검사를 플러그인 저장소로 통합하고 호스트 측 Gradle 스위치와 중복 개발 자산을 제거
* `개선` 검증된 npm 패키지를 15개로 확대하고 axios, express 및 ESM-only 패키지 nanoid, p-limit, yocto-queue를 추가했습니다
* `개선` 요청의 `executionMode` 필드가 수명 주기 모드를 결정하도록 하고, 효과가 없는 `runtimeAdapter` 필드를 사용 중단 예정으로 표시했습니다
* `개선` 고정 상태만 출력하던 기존 예제 10개를 제거하고 화면 캡처, 이미지 분석, 녹음에 호스트 provider가 없음을 타입 선언에 명시했습니다

# v1.1.0

###### 2026/08/18

* `추가` stdout/stderr 실시간 스트리밍과 `node::Stop` 기반 협력 취소 추가
* `추가` BUSY 즉시 거부를 최대 3개 대기의 제한된 직렬 큐로 교체하고 상주 장기 실행 스크립트 수명 주기 지원 추가
* `추가` Node 네이티브 네트워크 내장 모듈, `worker_threads`, `child_process` 를 기본 활성화하고 인기 순수 JavaScript npm 패키지 10개 검증
* `개선` direct-run 워크스페이스와 v1..v2 모듈 소스 provider 관대한 협상을 추가하고 간결한 오류 코드와 JavaScript 스택으로 정리

# v1.0.0

###### 2026/07/18

* `추가` 플러그인 ID `nodejs`, 엔진 `nodejs`, 런타임 슬롯 `node24_5` 를 가진 Node.js 런타임 플러그인 서비스를 추가
* `추가` `libnode.so` 및 `libautojs6-node.so` 를 통해 Node.js 24.5.0 네이티브 런타임을 제공
* `추가` Node.js 런타임을 독립 상주 프로세스에서 실행하고 프로세스 전역 Node/V8 상태를 재사용하면서 실행마다 새로운 isolate와 Environment 생성
* `추가` `org.autojs.plugin.INFO` 를 통한 플러그인 정보 검색과 `org.autojs.plugin.nodejs.RUNTIME` 를 통한 런타임 호출을 추가
* `추가` CommonJS/ESM 소스, 모듈 소스, 작업 디렉터리, 샌드박스 루트, 환경 변수, stdout/stderr 결과 페이로드, 런타임 프리웜을 지원
* `추가` 요청 범위 워크스페이스 아카이브 전송 v2에서 명시적 입력 매핑, 플러그인 전용 워크스페이스 실행, 출력 쓰기 반영, 삭제 tombstone 매니페스트를 지원하며 호스트 샌드박스를 스캔하지 않음
* `추가` 단일 활성 제로 큐 승인 제어에서 `ERR_AUTOJS6_NODE_PLUGIN_BUSY` 백프레셔를 반환하고 프로세스 재시작 방식 취소 지원
* `추가` `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, `autojs6:bridge-permissions` 같은 런타임 모듈을 사용하는 호스트 기능 브로커와 live bridge 를 추가
* `추가` `arm64-v8a`, `armeabi-v7a`, `x86_64`, 그리고 `universal` APK 용 ABI 분할 빌드를 추가
* `추가` 분할 및 `universal` APK의 Node.js 런타임 라이브러리와 함께 `libc++_shared.so` 패키징
* `추가` `sample/nodejs` 프로젝트, Node resolver 진단 도구, 런타임 빌드 계획 검증 도구를 추가
* `추가` 스페인어/프랑스어/러시아어/아랍어/일본어/한국어/영어/간체 중국어/홍콩 번체/대만 번체용 플러그인 정보, 사용 설명, README, CHANGELOG 리소스를 추가
* `수정` 프로세스 재시작 방식 취소 중 런타임 프로세스를 회수할 때 불완전한 워크스페이스 스냅샷이 커밋될 수 있는 문제
* `수정` 요청 계약 검증 또는 워크스페이스 생성 실패 시 모든 종료 경로에서 소유권 처리가 완료되지 않아 워크스페이스 아카이브 파일 디스크립터가 누수될 수 있는 문제
* `개선` ABI/기능/상주 런타임 상태/승인/취소/독립 프로세스 귀속을 포괄하는 R5 계약 메타데이터 및 진단 정비
* `개선` 실행 소스 구성/부트스트랩/스크립트 실행/결과 생성과 조회/실행별 정리에 단조 시계 기반 단계별 진단을 추가하고 건너뜀과 해당 없음 상태를 구분
