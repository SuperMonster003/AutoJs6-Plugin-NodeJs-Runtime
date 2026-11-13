// Minimal CDP frontend on Node's built-in fetch / WebSocket (Node 22+), used by
// external_client_check.py where `node inspect` cannot run (on Windows it fails on the device's
// POSIX file URLs). Attaches to 127.0.0.1:<port>, enables the debugger, releases the waiting
// launch, prints "PAUSE <reason> <url>:<line>" (0-based) for each pause and resumes, prints "END"
// when the execution context goes away and then disconnects.
const port = Number(process.argv[2]);
let targets;
for (let attempt = 0; attempt < 50 && !targets; ++attempt) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  } catch {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}
if (!targets || !targets.length) {
  console.log("ERROR no target");
  process.exit(2);
}
const socket = new WebSocket(targets[0].webSocketDebuggerUrl);
const urls = new Map();
let nextId = 0;
const send = (method, params) => socket.send(JSON.stringify({ id: ++nextId, method, params }));
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === "Debugger.scriptParsed") urls.set(message.params.scriptId, message.params.url);
  if (message.method === "Debugger.paused") {
    const top = message.params.callFrames[0];
    console.log(`PAUSE ${message.params.reason} ${urls.get(top.location.scriptId) || top.url}:${top.location.lineNumber}`);
    send("Debugger.resume");
  }
  if (message.method === "Runtime.executionContextDestroyed") {
    console.log("END");
    socket.close();
  }
};
socket.onopen = () => {
  send("Runtime.enable");
  send("Debugger.enable");
  send("Runtime.runIfWaitingForDebugger");
};
socket.onclose = () => process.exit(0);
socket.onerror = () => {
  console.log("ERROR socket");
  process.exit(3);
};
