AutoJs6 Node.js Runtime 为 AutoJs6 提供 Node.js 26 运行时: 以 `"nodejs";` 开头的脚本与 Node.js 项目由本插件执行, 可以使用 Node.js 内建模块, npm 包与 AutoJs6 的脚本能力. 本插件同时为 AutoJs6 的终端提供 `node`, `npm` 等命令.

### 开始使用

1. 确认 AutoJs6 插件中心里本插件已启用.
2. 在 AutoJs6 中新建脚本, 第一行写 `"nodejs";`, 其余按 Node.js 的写法编写, 然后运行.
3. 需要读写共享存储 (例如 `/sdcard`) 时, 在系统设置中为本插件授予存储权限 (Android 11 及以上为所有文件访问权限).

### 主要功能

- **Node.js 26**: 内建模块, CommonJS 与 ESM, Worker, `Temporal` 等与桌面版 Node.js 一致, `Intl` 带完整的区域数据.
- **npm 包**: 可以直接使用纯 JavaScript 的 npm 包, 也可以加载为 Android 编译的原生扩展 (`.node`).
- **AutoJs6 模块**: 通过 `require()` 使用 AutoJs6 的 console 窗口, files, images, ui, toast 等模块, 方法返回 Promise.
- **AutoJs6 终端**: 在 AutoJs6 的终端中运行 `node`, `npm`, `npx`, `corepack`, `yarn` 与 `pnpm`.
- **运行设置**: 在 AutoJs6 插件中心打开本插件的设置页 ("打开插件设置页"), 可以调整 "并行执行槽数" (1 - 8, 默认 2) 与 "排队上限" (默认不限).

### 在脚本中使用

第一行的 `"nodejs";` 表示由本插件执行, 其余与桌面版 Node.js 相同:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

使用 AutoJs6 的模块时, 方法返回 Promise, 需要 `await` (显示控制台窗口需要 AutoJs6 的悬浮窗权限):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- `.cjs` 与 `.mjs` 文件, 以及 `project.json` 中 `type` 为 `"node"` 的项目, 同样由本插件执行.
- 项目在 `project.json` 的 `node.permissions` 中声明能力时, 须列出脚本用到的全部 AutoJs6 能力 (例如 `files`, `ui`).
- 脚本默认不限执行时长, 可随时停止; 项目可以用 `node.timeoutMs` (毫秒) 设置执行时限.

### 运行要求

- Android 7.0 或更高版本, AutoJs6 6.8.0 或更高版本; 支持 arm64-v8a, armeabi-v7a 与 x86_64 设备.
- camera, pdf, xlsx, video 等模块需要 AutoJs6 6.8.1 或更高版本, 部分模块还需要安装提供该功能的插件.
- 读写共享存储需要为本插件授予存储权限 (Android 11 及以上为所有文件访问权限). 此权限属于本插件自身, 与 AutoJs6 的授权相互独立.
- Android 17 及以上, 启用本插件前需要在 "本地网络访问" 提示中为本插件允许附近的设备.

### 常见问题

**脚本没有由 Node.js 执行的原因**

脚本的第一条语句须为 `"nodejs";`, 或使用 `.cjs`, `.mjs` 后缀. 没有这一行的普通 `.js` 文件由 AutoJs6 自带的 Rhino 引擎执行.

**读写文件时出现 EACCES 的原因**

本插件没有获得共享存储的访问权限. 在系统设置中为 AutoJs6 Node.js Runtime 授予所有文件访问权限后重新运行; 在 `Download`, `Documents` 等公共目录中读写自己创建的文件不需要该权限.

**多个脚本同时运行时需要等待的原因**

同时运行的 Node.js 脚本数受 "并行执行槽数" 限制 (默认 2), 超出的脚本依次排队. 可以在本插件的设置页中调整.

Node.js 脚本可以使用的 AutoJs6 模块与写法见 [AutoJs6 文档 > 运行时 API (Runtime APIs)](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis), 项目配置见 [项目配置 (Project Config)](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig), 其他信息见 [项目主页](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime).
