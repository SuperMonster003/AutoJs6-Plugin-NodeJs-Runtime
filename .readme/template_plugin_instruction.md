{{ instruction_p_what }}

### {{ instruction_h3_start }}

{{ placeholder_instruction_start_steps }}

### {{ instruction_h3_features }}

{{ placeholder_instruction_features }}

### {{ instruction_h3_script }}

{{ instruction_p_script }}

```js
"nodejs";

const os = require("os");
const fs = require("fs");

console.log(process.version, os.arch());
fs.writeFileSync("./hello.txt", "Hello, Node.js");
console.log(fs.readFileSync("./hello.txt", "utf8"));
```

{{ instruction_p_script_host }}

```js
"nodejs";

(async () => {
    await console.show();
    await console.setTitle("Node.js");
    console.log("Hello, AutoJs6");
})();
```

{{ placeholder_instruction_script_notes }}

### {{ instruction_h3_requirements }}

{{ placeholder_instruction_requirements }}

### {{ instruction_h3_faq }}

{{ placeholder_instruction_faq }}

{{ instruction_p_more }}
