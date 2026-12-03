AutoJs6 Node.js Runtime proporciona un entorno de ejecución Node.js 26 para AutoJs6: los scripts que empiezan por `"nodejs";` y los proyectos Node.js se ejecutan en este plugin y pueden usar los módulos integrados de Node.js, paquetes npm y las capacidades de script de AutoJs6. También proporciona `node`, `npm` y otros comandos al terminal de AutoJs6.

### Primeros pasos

1. Compruebe que este plugin está activado en el Centro de plugins de AutoJs6.
2. Cree un script en AutoJs6, escriba `"nodejs";` en la primera línea, escriba el resto como código Node.js y ejecútelo.
3. Para leer o escribir en el almacenamiento compartido (por ejemplo `/sdcard`), conceda a este plugin el permiso de almacenamiento en los ajustes del sistema (acceso a todos los archivos en Android 11 y posteriores).

### Funciones principales

- **Node.js 26**: los módulos integrados, CommonJS y ESM, Worker, `Temporal` y lo demás se comportan como en Node.js de escritorio, e `Intl` incluye los datos regionales completos.
- **Paquetes npm**: los paquetes npm de JavaScript puro funcionan directamente, y también se pueden cargar extensiones nativas (`.node`) compiladas para Android.
- **Módulos de AutoJs6**: use la ventana de consola, files, images, ui, toast y otros módulos de AutoJs6 con `require()`; sus métodos devuelven Promise.
- **Terminal de AutoJs6**: ejecute `node`, `npm`, `npx`, `corepack`, `yarn` y `pnpm` en el terminal de AutoJs6.
- **Ajustes del motor**: abra la página de configuración de este plugin desde el Centro de plugins de AutoJs6 ("Abrir la configuración del plugin") para ajustar "Ejecuciones simultáneas" (1 - 8, 2 por defecto) y "Límite de la cola" (sin límite por defecto).

### Uso en scripts

El `"nodejs";` de la primera línea hace que este plugin ejecute el script; el resto es igual que en Node.js de escritorio:

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

Los métodos de los módulos de AutoJs6 devuelven Promise y necesitan `await` (mostrar la ventana de consola requiere el permiso de ventana flotante de AutoJs6):

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

- Los archivos `.cjs` y `.mjs`, así como los proyectos cuyo `type` es `"node"` en `project.json`, también se ejecutan en este plugin.
- Cuando un proyecto declara capacidades en `node.permissions` de `project.json`, debe incluir todas las capacidades de AutoJs6 que usa el script (por ejemplo `files` y `ui`).
- Los scripts no tienen límite de tiempo por defecto y se pueden detener en cualquier momento; un proyecto puede fijar uno en milisegundos con `node.timeoutMs`.

### Requisitos

- Android 7.0 o posterior y AutoJs6 6.8.0 o posterior; se admiten dispositivos arm64-v8a, armeabi-v7a y x86_64.
- Módulos como camera, pdf, xlsx y video necesitan AutoJs6 6.8.1 o posterior, y algunos también necesitan el plugin que ofrece la función.
- Leer o escribir en el almacenamiento compartido requiere el permiso de almacenamiento para este plugin (acceso a todos los archivos en Android 11 y posteriores). Este permiso pertenece a este plugin y es independiente de los de AutoJs6.
- En Android 17 y posteriores, permita los dispositivos cercanos para este plugin en el aviso "Acceso a la red local" antes de activarlo.

### Preguntas frecuentes

**Motivos por los que un script no se ejecuta en Node.js**

La primera sentencia del script debe ser `"nodejs";`, o el archivo debe terminar en `.cjs` o `.mjs`. Un archivo `.js` normal sin esa línea se ejecuta en el motor Rhino integrado en AutoJs6.

**Motivos del error EACCES al leer o escribir archivos**

Este plugin no tiene acceso al almacenamiento compartido. Conceda a AutoJs6 Node.js Runtime el acceso a todos los archivos en los ajustes del sistema y vuelva a ejecutar el script; los archivos que el propio script crea en carpetas públicas como `Download` y `Documents` no lo necesitan.

**Motivos de la espera cuando se ejecutan varios scripts**

El número de scripts Node.js que se ejecutan a la vez está limitado por "Ejecuciones simultáneas" (2 por defecto), y los demás esperan en la cola. Se puede ajustar en la página de configuración de este plugin.

Consulte [Documentación de AutoJs6 > Runtime APIs](https://supermonster003.github.io/AutoJs6-Documentation/#/runtimeApis) para los módulos de AutoJs6 disponibles en los scripts Node.js, [Project Config](https://supermonster003.github.io/AutoJs6-Documentation/#/projectConfig) para la configuración de proyectos y la [página del proyecto](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime) para más información.
