"use strict";
// 3-Paper PDF Q320 (c): the argument file channel of the embedded bridge. Exercises the real __autojs6_call_autojs and the
// record lifecycle with a fake transport: calls of an operation the host lists switch to an upload file above its inline
// ceiling, the file holds exactly the JSON arguments and is removed on every settle path, larger arguments fail with the
// ceiling in the message, and other operations, hosts without the channel and explicit uploads keep the inline path.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "../../../app/src/main/cpp/node_bridge_sources.cpp"), "utf8");
function segment(a, b) { const start = source.indexOf(a), end = source.indexOf(b, start); assert(start >= 0 && end > start, a); return source.slice(start, end); }

const uploadDir = fs.mkdtempSync(path.join(os.tmpdir(), "aj6-args-upload-"));
const offer = { version: 1, maxBytes: 4096, operations: { "pdf.start": { inlineMaxBytes: 1024, maxBytes: 4096 } } };
let config = null;
const posted = [];
const factory = new Function("fs", "liveConfig", "posted", `
  let __autojs6_bridge_destroyed = false, __autojs6_bridge_draining = false, __autojs6_bridge_native_unavailable = false, nextId = 0;
  const __autojs6_bridge_pending = new Map(), __autojs6_bridge_waiting = [];
  const __autojs6_bridge_error = (message, code, module, method) => Object.assign(new Error(message), { code, module, method });
  const __autojs6_bridge_timeout_ms = value => Number(value) > 0 ? Number(value) : 30000;
  const __autojs6_bridge_effective_permissions = (module, method, permissions) => permissions || [];
  const __autojs6_bridge_missing_capabilities = () => [];
  const __autojs6_bridge_capability_not_declared_error = () => new Error("not declared");
  const __autojs6_bridge_cancelled_error = (module, method) => Object.assign(new Error("cancelled"), { code: "ERR_AUTOJS6_BRIDGE_CANCELLED" });
  const __autojs6_bridge_next_id = () => "call-" + (++nextId);
  const __autojs6_bridge_args = value => Array.isArray(value) ? value : [];
  const __autojs6_bridge_live_config = liveConfig;
  const __autojs6_bridge_limits_policy = () => ({ maxPendingBridgeCalls: 32 });
  const __autojs6_bridge_publish_diagnostics = () => {};
  const __autojs6_fs_module = () => fs;
  const __autojs6_bridge_transport = { postMessage(message) { posted.push(JSON.parse(message)); } };
  const __autojs6_bridge_post_live_host_message = () => false;
  const __autojs6_bridge_post_queued_host_message = () => false;
  ${segment("  // 3-Paper PDF Q320 (c): the operations whose arguments", "  function __autojs6_bridge_receive_live_read_error(")}
  ${segment("  function __autojs6_bridge_forget_record(record) {", "  function __autojs6_bridge_receive_message(message) {")}
  ${segment("  function __autojs6_call_autojs(moduleName, methodName, args, options) {", "  function __autojs6_bridge_module() {")}
  return {
    call: __autojs6_call_autojs,
    configOf: __autojs6_bridge_args_upload_from_config,
    settle(id, value) { __autojs6_bridge_resolve_pending(__autojs6_bridge_pending.get(id), value); },
    fail(id, error) { __autojs6_bridge_reject_pending(__autojs6_bridge_pending.get(id), error); },
    pending: () => __autojs6_bridge_pending.size
  };
`);
const bridge = factory(fs, () => config, posted);
const live = () => Object.freeze({ uploadDir, argsUpload: bridge.configOf(offer, uploadDir) });
/** pdf.start arguments [client, op, [path, text]] whose JSON is exactly `bytes` long. */
function argsOf(bytes) {
  const base = JSON.stringify(["client", "fromText", ["/sdcard/out.pdf", ""]]);
  return ["client", "fromText", ["/sdcard/out.pdf", "a".repeat(bytes - base.length)]];
}
const files = () => fs.readdirSync(uploadDir);

(async () => {
  // The offer: invalid shapes and missing upload directories give no channel.
  assert.equal(bridge.configOf(offer, ""), null);
  assert.equal(bridge.configOf({ ...offer, version: 2 }, uploadDir), null);
  assert.equal(bridge.configOf({ version: 1 }, uploadDir), null);
  assert.equal(bridge.configOf({ version: 1, operations: { "pdf.start": { inlineMaxBytes: 10, maxBytes: 5 } } }, uploadDir), null);
  assert.deepEqual(bridge.configOf(offer, uploadDir).operations["pdf.start"], { inlineMaxBytes: 1024, maxBytes: 4096 });

  config = live();
  // At the inline ceiling the call stays inline.
  let call = bridge.call("pdf", "start", argsOf(1024), { timeoutMs: 5000 });
  let request = posted.at(-1);
  assert.equal(JSON.stringify(request.args).length, 1024);
  assert.equal(request.argsUpload, undefined);
  assert.equal(request.upload, undefined);
  bridge.settle(request.id, "inline");
  assert.equal(await call, "inline");

  // One byte above it the arguments travel as an upload file holding exactly their JSON.
  const big = argsOf(1025);
  call = bridge.call("pdf", "start", big, { timeoutMs: 5000 });
  request = posted.at(-1);
  assert.deepEqual(request.args, []);
  assert.equal(request.argsUpload, true);
  assert.equal(request.upload.byteCount, 1025);
  assert.equal(path.dirname(request.upload.path), uploadDir);
  assert.equal(fs.readFileSync(request.upload.path, "utf8"), JSON.stringify(big));
  if (process.platform !== "win32") assert.equal(fs.statSync(request.upload.path).mode & 0o777, 0o600);
  bridge.settle(request.id, "uploaded");
  assert.equal(await call, "uploaded");
  assert.deepEqual(files(), [], "the file is removed once the call succeeds");

  // Non-ASCII text is measured in UTF-8 bytes.
  call = bridge.call("pdf", "start", ["client", "fromText", ["/sdcard/out.pdf", "第".repeat(400)]], { timeoutMs: 5000 });
  request = posted.at(-1);
  assert.equal(request.argsUpload, true);
  assert.equal(request.upload.byteCount, Buffer.byteLength(fs.readFileSync(request.upload.path)));
  bridge.fail(request.id, Object.assign(new Error("host failed"), { code: "ERR_AUTOJS6_BRIDGE_PROVIDER_FAILED" }));
  await assert.rejects(call, /host failed/);
  assert.deepEqual(files(), [], "the file is removed when the call fails");

  // A timeout and an abort also remove it.
  call = bridge.call("pdf", "start", argsOf(2000), { timeoutMs: 20 });
  await assert.rejects(call, error => error.code === "ERR_AUTOJS6_BRIDGE_TIMEOUT");
  assert.deepEqual(files(), [], "the file is removed when the call times out");
  const controller = new AbortController();
  call = bridge.call("pdf", "start", argsOf(2000), { timeoutMs: 5000, signal: controller.signal });
  assert.equal(files().length, 1);
  controller.abort();
  await assert.rejects(call, error => error.code === "ERR_AUTOJS6_BRIDGE_CANCELLED");
  assert.deepEqual(files(), [], "the file is removed when the call is aborted");
  assert.equal(bridge.pending(), 0);

  // Above the file ceiling the call fails at once with the ceiling, and nothing is written or posted.
  const count = posted.length;
  await assert.rejects(bridge.call("pdf", "start", argsOf(4097), { timeoutMs: 5000 }), error =>
    error.code === "ERR_AUTOJS6_BRIDGE_RESOURCE_LIMIT" && /4097 bytes, above the 4096-byte limit/.test(error.message));
  assert.equal(posted.length, count);
  assert.deepEqual(files(), []);
  // The file ceiling itself passes.
  call = bridge.call("pdf", "start", argsOf(4096), { timeoutMs: 5000 });
  assert.equal(posted.at(-1).upload.byteCount, 4096);
  bridge.settle(posted.at(-1).id, true);
  await call;

  // Operations the host does not list, explicit uploads and hosts without the channel keep the inline path.
  call = bridge.call("xlsx", "start", argsOf(3000), { timeoutMs: 5000 });
  assert.equal(posted.at(-1).argsUpload, undefined);
  assert.equal(posted.at(-1).args.length, 3);
  bridge.settle(posted.at(-1).id, true);
  await call;
  call = bridge.call("pdf", "start", argsOf(3000), { timeoutMs: 5000, upload: { path: "/data/body.bin", byteCount: 7 } });
  assert.deepEqual(posted.at(-1).upload, { path: "/data/body.bin", byteCount: 7 });
  assert.equal(posted.at(-1).argsUpload, undefined);
  bridge.settle(posted.at(-1).id, true);
  await call;
  config = Object.freeze({ uploadDir, argsUpload: null });
  call = bridge.call("pdf", "start", argsOf(3000), { timeoutMs: 5000 });
  assert.equal(posted.at(-1).argsUpload, undefined);
  assert.equal(JSON.stringify(posted.at(-1).args).length, 3000);
  bridge.settle(posted.at(-1).id, true);
  await call;
  config = null;
  call = bridge.call("pdf", "start", argsOf(3000), { timeoutMs: 5000 });
  assert.equal(posted.at(-1).argsUpload, undefined);
  bridge.settle(posted.at(-1).id, true);
  await call;
  assert.deepEqual(files(), []);

  fs.rmSync(uploadDir, { recursive: true, force: true });
  console.log("bridge args upload: ok");
})().catch(error => {
  fs.rmSync(uploadDir, { recursive: true, force: true });
  console.error(error);
  process.exitCode = 1;
});
