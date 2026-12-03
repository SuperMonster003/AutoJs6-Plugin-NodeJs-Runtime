AutoJs6 Node.js Runtime은 AutoJs6에 Node.js 26 런타임을 제공합니다. `"nodejs";`로 시작하는 스크립트와 Node.js 프로젝트는 이 플러그인에서 실행되며 Node.js 내장 모듈, npm 패키지와 AutoJs6의 스크립트 기능을 사용할 수 있습니다. AutoJs6 터미널에도 `node`, `npm` 등의 명령을 제공합니다.

### 시작하기

1. AutoJs6 플러그인 센터에서 이 플러그인이 활성화되어 있는지 확인합니다.
2. AutoJs6에서 스크립트를 새로 만들고 첫 줄에 `"nodejs";`를 쓴 뒤 나머지를 Node.js 코드로 작성하고 실행합니다.
3. 공유 저장소 (예: `/sdcard`) 를 읽고 쓰려면 시스템 설정에서 이 플러그인에 저장소 권한 (Android 11 이상은 모든 파일 액세스) 을 부여합니다.

### 주요 기능

- **Node.js 26**: 내장 모듈, CommonJS와 ESM, Worker, `Temporal` 등이 데스크톱 Node.js와 같이 동작하며 `Intl`은 전체 로캘 데이터를 갖추고 있습니다.
- **npm 패키지**: 순수 JavaScript npm 패키지는 바로 사용할 수 있고, Android용으로 빌드한 네이티브 애드온 (`.node`) 도 불러올 수 있습니다.
- **AutoJs6 모듈**: `require()`로 AutoJs6의 console 창, files, images, ui, toast 등의 모듈을 사용하며, 메서드는 Promise를 반환합니다.
- **AutoJs6 터미널**: AutoJs6 터미널에서 `node`, `npm`, `npx`, `corepack`, `yarn`, `pnpm`을 실행합니다.
- **실행 설정**: AutoJs6 플러그인 센터에서 이 플러그인의 설정 페이지 ("플러그인 설정 페이지 열기") 를 열어 "동시 실행 슬롯 수" (1 - 8, 기본값 2) 와 "대기열 한도" (기본값 무제한) 를 조정할 수 있습니다.

### 스크립트에서 사용하기

첫 줄의 `"nodejs";`는 이 플러그인이 스크립트를 실행한다는 뜻이며, 나머지는 데스크톱 Node.js와 같습니다:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

AutoJs6 모듈의 메서드는 Promise를 반환하므로 `await`가 필요합니다 (console 창을 표시하려면 AutoJs6의 플로팅 창 권한이 필요합니다):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- `.cjs`와 `.mjs` 파일, 그리고 `project.json`의 `type`이 `"node"`인 프로젝트도 이 플러그인에서 실행됩니다.
- 프로젝트가 `project.json`의 `node.permissions`에서 기능을 선언할 때는 스크립트가 사용하는 AutoJs6 기능 (예: `files`, `ui`) 을 모두 나열해야 합니다.
- 스크립트는 기본적으로 실행 시간 제한이 없고 언제든 중지할 수 있습니다. 프로젝트는 `node.timeoutMs` (밀리초) 로 제한 시간을 설정할 수 있습니다.

### 요구 사항

- Android 7.0 이상, AutoJs6 6.8.0 이상. arm64-v8a, armeabi-v7a, x86_64 기기를 지원합니다.
- camera, pdf, xlsx, video 등의 모듈은 AutoJs6 6.8.1 이상이 필요하며, 일부는 해당 기능을 제공하는 플러그인도 설치해야 합니다.
- 공유 저장소를 읽고 쓰려면 이 플러그인에 저장소 권한 (Android 11 이상은 모든 파일 액세스) 이 필요합니다. 이 권한은 플러그인 자체의 것이며 AutoJs6의 권한과는 별개입니다.
- Android 17 이상에서는 이 플러그인을 활성화하기 전에 "로컬 네트워크 접근" 안내에서 이 플러그인에 주변 기기를 허용해야 합니다.

### 자주 묻는 질문

**스크립트가 Node.js에서 실행되지 않는 이유**

스크립트의 첫 문장이 `"nodejs";`이거나 파일 확장자가 `.cjs` 또는 `.mjs`여야 합니다. 이 줄이 없는 일반 `.js` 파일은 AutoJs6에 내장된 Rhino 엔진에서 실행됩니다.

**파일을 읽거나 쓸 때 EACCES가 발생하는 이유**

이 플러그인에 공유 저장소 접근 권한이 없습니다. 시스템 설정에서 AutoJs6 Node.js Runtime에 모든 파일 액세스를 허용한 뒤 다시 실행하십시오. `Download`, `Documents` 등 공용 폴더에서 스크립트가 직접 만든 파일에는 필요하지 않습니다.

**여러 스크립트를 동시에 실행할 때 대기하는 이유**

동시에 실행되는 Node.js 스크립트 수는 "동시 실행 슬롯 수" (기본값 2) 로 제한되며, 초과한 스크립트는 차례로 대기합니다. 이 플러그인의 설정 페이지에서 조정할 수 있습니다.

Node.js 스크립트에서 사용할 수 있는 AutoJs6 모듈과 작성 방법은 [AutoJs6 문서 > 런타임 API (Runtime APIs)](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis)를, 프로젝트 설정은 [프로젝트 설정 (Project Config)](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig)을, 그 밖의 정보는 [프로젝트 페이지](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime)를 참고하십시오.
