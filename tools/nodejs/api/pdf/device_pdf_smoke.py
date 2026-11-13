#!/usr/bin/env python3
"""Runs the pdf facade of the Node runtime (main thread and Worker) and of the Bun runtime (host.pdf) on a device against
3-Paper PDF (3-Paper PDF roadmap P1.5, Q55 (B)).

Usage: py -3 tools/nodejs/api/pdf/device_pdf_smoke.py SERIAL [--runtimes node,node-worker,bun]
       [--paper-repo ../AutoJs6-Plugin-Three-Paper-PDF]

- Every runtime runs the same checks on the fixtures of the 3-Paper PDF repository (samples/fixtures): isAvailable,
  info, text, render to a file (<cwd>/.pdf-render/) and as base64, merge of two files, then an AbortSignal that is
  aborted in the first progress callback of a 100-input merge (the call must reject with the CANCELLED PdfError whose
  cause is the abort reason, and leave no output), an already aborted signal and AbortSignal.timeout.
- node runs a Node project (project.json with the files and files.write capabilities); node-worker runs the same code
  inside a Worker of a small main.cjs that relays its console lines. bun runs a Bun script through host.pdf in three
  rounds, setting the host's Bun grants with a host script (host preferences, as tools/api-coverage/device_bun_js_tools.py
  of the host does) and restoring their previous values afterwards: pdf.control denied (NOT_GRANTED), pdf.control granted
  with ocr.control denied (the checks above, then text with ocr: true rejects with NOT_GRANTED whose message names
  ocr.control) and both granted (text with ocr: true recognizes scanned.pdf when an OCR plugin is installed,
  OCR_UNAVAILABLE otherwise).
- The host must be a build with the pdf bridge (versionCode >= 6641) and 3-Paper PDF must be installed and enabled; the
  host needs shared storage access (the files are pushed to /sdcard/Download/aj6-pdf-smoke). No dialog is answered here.
  Every run brings the host launcher activity to the front first, starts the script through RunIntentActivity and reads
  its console lines (GlobalConsole logcat; not usable on OPD2413, which drops console lines). One line per check: PASS /
  FAIL, runtime, label and key values (never the recognized text). Pushed files are removed after each run.

zh-CN: 在设备上用 3-Paper PDF 运行 Node 运行时 (主线程与 Worker) 与 Bun 运行时 (host.pdf) 的 pdf 门面 (3-Paper PDF 路线图 P1.5, Q55 (B)).
每个运行时用 3-Paper PDF 仓库的样例 (samples/fixtures) 做同样的检查: isAvailable, info, text, render 写文件 (<cwd>/.pdf-render/) 与 base64,
合并两个文件, 然后在 100 个输入的合并的第一次进度回调里中止 AbortSignal (调用须以 CANCELLED 的 PdfError reject, cause 为中止原因, 不留产物),
已中止的 signal 与 AbortSignal.timeout. node 运行 Node 项目 (project.json 声明 files 与 files.write 能力); node-worker 在一个小 main.cjs 的
Worker 中运行同样的代码并转发 console 行. bun 经 host.pdf 分三轮运行 Bun 脚本, 用宿主脚本设置宿主的 Bun 授权 (宿主偏好, 与宿主
tools/api-coverage/device_bun_js_tools.py 的做法相同), 结束后恢复原值: 拒绝 pdf.control (NOT_GRANTED), 授予 pdf.control 但拒绝 ocr.control
(上述检查, 然后 ocr: true 的 text 以 NOT_GRANTED reject, message 点名 ocr.control), 两者都授予 (装有 OCR 插件时 ocr: true 的 text 识别 scanned.pdf, 否则为 OCR_UNAVAILABLE).
宿主须为带 pdf 桥的构建 (versionCode >= 6641), 3-Paper PDF 须已安装并启用, 宿主须有共享存储权限 (文件推到 /sdcard/Download/aj6-pdf-smoke);
不代答任何对话框. 每次运行先把宿主启动器活动切到前台, 经 RunIntentActivity 启动脚本并读取其 console 行 (GlobalConsole logcat; OPD2413 会丢
console 行, 不适用). 每项检查输出一行: PASS / FAIL, 运行时, 名称与关键数值 (从不输出识别出的文字). 每次运行后删除推送的文件.
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys
import threading
import time
import uuid

HERE = pathlib.Path(__file__).resolve().parent
NODE_REPO = HERE.parents[3]
HOST = "org.autojs.autojs6"
PLUGIN = "io.github.supermonster003.autojs6.plugin.three.paper.pdf"
NODE = "io.github.supermonster003.autojs6.plugin.nodejs"
BUN = "io.github.supermonster003.autojs6.plugin.bun.runtime"
RUN_ACTIVITY = "org.autojs.autojs.external.open.RunIntentActivity"
DEVICE_DIR = "/sdcard/Download/aj6-pdf-smoke"
MIN_HOST = 6641
FIXTURES = ("text.pdf", "outline.pdf", "scanned.pdf")
OCR_WORDS = ("SCANNED", "PAGE", "PAPER", "PDF", "HELLO", "WORLD", "2026")
PREFIX = re.compile(r"^\d\d:\d\d:\d\d\.\d{3}/[A-Z]: ")
MARK = "AJ6PDFRT "

# The checks every runtime runs; AJ6_DIR, AJ6_ROUND and AJ6_WORDS are replaced before the push. The code is plain
# CommonJS-compatible JavaScript, so the Node main thread, a Worker (eval) and a Bun module all run it unchanged.
# zh-CN: 每个运行时都运行的检查; 推送前替换 AJ6_DIR, AJ6_ROUND 与 AJ6_WORDS. 代码兼容 CommonJS, Node 主线程, Worker (eval) 与 Bun 模块都可原样运行.
CHECKS_JS = r"""
async function smoke(pdf, fs, log) {
  const DIR = AJ6_DIR, ROUND = AJ6_ROUND, WORDS = AJ6_WORDS;
  const TEXT = DIR + '/text.pdf', OUTLINE = DIR + '/outline.pdf', SCANNED = DIR + '/scanned.pdf';
  const started = Date.now();
  const check = async (label, body) => {
    const start = Date.now();
    try {
      const detail = await body();
      log('AJ6PDFRT PASS ' + label + ' ' + (detail === undefined ? '' : detail + ' ') + (Date.now() - start) + 'ms');
    } catch (e) {
      log('AJ6PDFRT FAIL ' + label + ' ' + (e && e.code ? e.code + ' ' : '') + String(e && e.message !== undefined ? e.message : e).slice(0, 200));
    }
  };
  const expect = (condition, message) => { if (!condition) throw new Error(message); };
  const rejection = async (promise, code) => {
    try {
      await promise;
    } catch (e) {
      expect(e instanceof pdf.PdfError, 'not a PdfError: ' + e);
      expect(e.code === code, 'code ' + e.code + ', expected ' + code + ': ' + String(e.message).slice(0, 160));
      return e;
    }
    throw new Error('resolved, expected ' + code);
  };
  // The runtime's own fs may not reach shared storage (the plugin's UID decides); the output checks then ask the host.
  // zh-CN: 运行时自己的 fs 可能访问不到共享存储 (由插件的 UID 决定), 此时产物检查改问宿主.
  let fsAccess = true;
  try { fs.readdirSync(DIR); } catch (e) { fsAccess = false; log('AJ6PDFRT INFO fs=' + (e && e.code || e) + ', output checks go through the host'); }
  const sizeMatches = r => !fsAccess || fs.statSync(r.path).size === r.sizeBytes;
  const absent = async name => {
    if (fsAccess) return fs.readdirSync(DIR).filter(n => n.indexOf(name) >= 0).length === 0;
    try { await pdf.info(DIR + '/' + name + '.pdf'); return false; } catch (e) { return e instanceof pdf.PdfError && e.code === 'FILE_NOT_FOUND'; }
  };
  const inputs = count => new Array(count).fill(OUTLINE);

  if (ROUND === 'denied') {
    await check('denied', async () => {
      const e = await rejection(pdf.info(TEXT), 'NOT_GRANTED');
      return 'NOT_GRANTED capability=' + e.capability;
    });
    log('AJ6PDFRT DONE ' + (Date.now() - started) + 'ms');
    return;
  }
  if (ROUND === 'ocr') {
    await check('ocr', async () => {
      try {
        const r = await pdf.text(SCANNED, { ocr: true });
        const text = r.texts.join('\n').toUpperCase();
        const found = WORDS.filter(w => text.indexOf(w) >= 0).length;
        expect(r.sources[0] === 'ocr' && found >= 6, 'sources=' + r.sources + ' words=' + found + '/' + WORDS.length);
        return 'sources=ocr words=' + found + '/' + WORDS.length;
      } catch (e) {
        if (e instanceof pdf.PdfError && e.code === 'OCR_UNAVAILABLE') return 'OCR_UNAVAILABLE (no OCR plugin)';
        throw e;
      }
    });
    log('AJ6PDFRT DONE ' + (Date.now() - started) + 'ms');
    return;
  }
  await check('isAvailable', async () => {
    const available = await pdf.isAvailable();
    expect(available === true, 'isAvailable=' + available);
    return 'true';
  });
  await check('info', async () => {
    const info = await pdf.info(TEXT);
    expect(info.pageCount === 1 && info.title === 'Text sample' && info.sizeBytes === 1376, 'info=' + JSON.stringify(info).slice(0, 160));
    return 'pageCount=1 title sizeBytes=1376';
  });
  await check('text', async () => {
    const r = await pdf.text(OUTLINE, { pages: '2-3' });
    expect(r.pages.join() === '2,3' && r.sources.join() === 'text,text' && r.texts[0].indexOf('needle') >= 0, 'text=' + JSON.stringify(r).slice(0, 160));
    return 'pages=2,3 sources=text';
  });
  await check('render.file', async () => {
    const r = await pdf.render(TEXT, 1, { dpi: 72 });
    expect(r.path.indexOf('/.pdf-render/') >= 0 && r.width === 595 && r.height === 842 && r.format === 'png', 'render=' + JSON.stringify(r));
    expect(sizeMatches(r), 'size on disk != ' + r.sizeBytes);
    return r.path.slice(r.path.indexOf('.pdf-render/')) + ' 595x842 sizeBytes=' + r.sizeBytes;
  });
  await check('render.base64', async () => {
    const r = await pdf.render(TEXT, 1, { dpi: 72, encoding: 'base64' });
    const bytes = Buffer.from(r.base64, 'base64');
    expect(bytes.length === r.sizeBytes && bytes[0] === 0x89 && bytes[1] === 0x50 && r.path === undefined, 'base64 ' + bytes.length + ' / ' + r.sizeBytes);
    return 'png sizeBytes=' + r.sizeBytes;
  });
  await check('merge', async () => {
    const r = await pdf.merge([TEXT, OUTLINE], DIR + '/merged.pdf');
    expect(r.pageCount === 7 && sizeMatches(r), 'merge=' + JSON.stringify(r));
    return 'pageCount=7 sizeBytes=' + r.sizeBytes;
  });
  await check('signal.abort', async () => {
    const controller = new AbortController();
    let at = -1;
    const task = pdf.merge(inputs(100), DIR + '/aborted.pdf', {
      outline: 'none',
      signal: controller.signal,
      onProgress: p => { if (at < 0) { at = p.percent; controller.abort('smoke-abort'); } },
    });
    const e = await rejection(task, 'CANCELLED');
    await new Promise(resolve => setTimeout(resolve, 500));
    expect(at >= 0, 'no progress before the end');
    expect(String(e.cause) === 'smoke-abort', 'cause=' + e.cause);
    expect(await absent('aborted'), 'aborted.pdf left behind');
    return 'CANCELLED at ' + at + '% cause=smoke-abort no output';
  });
  await check('signal.preAborted', async () => {
    const e = await rejection(pdf.info(TEXT, { signal: AbortSignal.abort('early') }), 'CANCELLED');
    return 'CANCELLED cause=' + e.cause;
  });
  await check('signal.timeout', async () => {
    const e = await rejection(pdf.merge(inputs(100), DIR + '/timeout.pdf', { outline: 'none', signal: AbortSignal.timeout(100) }), 'CANCELLED');
    await new Promise(resolve => setTimeout(resolve, 500));
    expect(await absent('timeout'), 'timeout.pdf left behind');
    return 'CANCELLED cause=' + (e.cause && e.cause.name);
  });
  await check('signal.invalid', async () => {
    await rejection(pdf.info(TEXT, { signal: 'not a signal' }), 'INVALID_ARGUMENT');
    return 'INVALID_ARGUMENT';
  });
  if (ROUND === 'ocr-denied') {
    await check('ocr.denied', async () => {
      // capability names the called grant (pdf.control), the message the missing one.
      // zh-CN: capability 是所调用的授权 (pdf.control), 消息里是缺少的授权.
      const e = await rejection(pdf.text(SCANNED, { ocr: true }), 'NOT_GRANTED');
      expect(String(e.message).indexOf('ocr.control') >= 0, 'message: ' + String(e.message).slice(0, 160));
      return 'NOT_GRANTED capability=' + e.capability + ' message names ocr.control';
    });
  }
  log('AJ6PDFRT DONE ' + (Date.now() - started) + 'ms');
}
"""

NODE_MAIN = """"nodejs";
const fs = require('node:fs'), pdf = require('pdf');
console.log('AJ6PDFRT INFO node=' + process.version + ' thread=main');
smoke(pdf, fs, line => console.log(line)).catch(e => console.error('Error: ' + (e && e.stack || e)));
"""

WORKER_BODY = """const { parentPort } = require('node:worker_threads');
const fs = require('node:fs'), pdf = require('pdf');
parentPort.postMessage('AJ6PDFRT INFO node=' + process.version + ' thread=worker');
smoke(pdf, fs, line => parentPort.postMessage(line)).catch(e => parentPort.postMessage('Error: ' + (e && e.stack || e)));
"""

WORKER_MAIN = """"nodejs";
const { Worker } = require("node:worker_threads");
const worker = new Worker(AJ6_SOURCE, { eval: true });
worker.on("message", line => console.log(String(line)));
worker.on("error", error => { console.error("Error: " + (error && error.stack || error)); process.exitCode = 1; });
worker.on("exit", code => { if (code) process.exitCode = code; });
"""

BUN_MAIN = """"bun";
const sdk = process.env.AUTOJS6_HOST_CLIENT_MODULE;
if (!sdk) throw new Error("Enable the Bun host capability bridge in AutoJs6 Plugin Center");
const { createHostClient } = await import(sdk);
const fs = await import("node:fs");
const host = await createHostClient();
console.log("AJ6PDFRT INFO bun=" + Bun.version + " round=" + AJ6_ROUND);
try {
  await smoke(host.pdf, fs, line => console.log(line));
} catch (e) {
  console.error("Error: " + (e && e.stack || e));
}
"""

PROJECT = {"name": "aj6-pdf-smoke", "type": "node", "main": "main.cjs", "node": {"timeoutMs": 300000, "permissions": ["files", "files.write"]}}

GRANT_JS = """
var key = org.autojs.autojs.core.pref.keys.CredentialKeys.BUN_HOST_CAPABILITY_GRANT.key(AJ6_GRANT);
var before = key.storedOrNull();
if (AJ6_VALUE === 'absent') key.set(null, true); else key.set(java.lang.Boolean.valueOf(AJ6_VALUE === 'true'), true);
var after = key.storedOrNull();
console.log('AJ6PDFRT grant ' + AJ6_RUN + ' ' + (before === null ? 'absent' : String(before)) + ' ' + (after === null ? 'absent' : String(after)));
"""

# Bun rounds and their grants. zh-CN: Bun 的各轮及其授权.
BUN_ROUNDS = (
    ("denied", {"pdf.control": "false"}),
    ("ocr-denied", {"pdf.control": "true", "ocr.control": "false"}),
    ("ocr", {"pdf.control": "true", "ocr.control": "true"}),
)


def adb(serial, *args, check=False, timeout=120):
    return subprocess.run(["adb", "-s", serial, *args], capture_output=True, text=True, encoding="utf-8",
                          errors="replace", check=check, timeout=timeout)


def shell(serial, command):
    return adb(serial, "shell", command).stdout


def version_code(serial, package):
    match = re.search(r"versionCode=(\d+)", shell(serial, "dumpsys package " + package))
    return int(match.group(1)) if match else None


def front(serial):
    """Force-stops the host and starts its launcher activity in a cleared task, so the script runs in the foreground."""
    shell(serial, "am force-stop " + HOST)
    out = shell(serial, "cmd package query-activities --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER " + HOST)
    activity = next((line.strip() for line in out.splitlines() if line.strip().startswith(HOST + "/") and "leakcanary" not in line), None)
    if activity:
        shell(serial, "am start -f 0x10008000 -n " + activity)
        time.sleep(4)


class Console:
    """Collects the GlobalConsole lines of one run until [done] matches a line or the wait ends."""

    def __init__(self, serial, done):
        self.lines, self.done, self.finished = [], done, threading.Event()
        adb(serial, "logcat", "-c")
        self.process = subprocess.Popen(["adb", "-s", serial, "logcat", "-v", "raw", "-s", "GlobalConsole:*"],
                                        stdout=subprocess.PIPE, text=True, encoding="utf-8", errors="replace")
        threading.Thread(target=self.read, daemon=True).start()

    def read(self):
        for line in self.process.stdout:
            line = PREFIX.sub("", line.rstrip(chr(13) + chr(10)))
            self.lines.append(line)
            if self.done(line):
                self.finished.set()

    def close(self):
        self.process.kill()


def run(serial, files, main, wait, done):
    """Pushes [files] (name to text or bytes) into a fresh device directory, runs [main] and returns the console lines."""
    # One local folder per device, so runs on several devices at once do not share files.
    # zh-CN: 每台设备一个本地目录, 多台设备同时运行时不共用文件.
    local = HERE / "__pycache__" / re.sub(r"[^A-Za-z0-9._-]", "_", serial)
    local.mkdir(parents=True, exist_ok=True)
    shell(serial, "rm -rf '%s'; mkdir -p '%s'" % (DEVICE_DIR, DEVICE_DIR))
    for name, content in files.items():
        path = local / name
        if isinstance(content, bytes):
            path.write_bytes(content)
        else:
            path.write_text(content, encoding="utf-8", newline="\n")
        try:
            adb(serial, "push", str(path), "%s/%s" % (DEVICE_DIR, name), check=True)
        finally:
            path.unlink(missing_ok=True)
    local.rmdir()
    front(serial)
    console = Console(serial, done)
    try:
        time.sleep(0.5)
        adb(serial, "shell", "am", "start", "-n", "%s/%s" % (HOST, RUN_ACTIVITY), "-e", "path", "%s/%s" % (DEVICE_DIR, main), check=True)
        console.finished.wait(wait)
    finally:
        console.close()
        shell(serial, "rm -rf '%s'" % DEVICE_DIR)
    return console.lines


def set_grant(serial, name, value):
    """Sets the host's Bun grant [name] to 'true' / 'false' / 'absent' and returns its previous value."""
    token = uuid.uuid4().hex[:8]
    script = "var AJ6_RUN = '%s', AJ6_GRANT = '%s', AJ6_VALUE = '%s';%s" % (token, name, value, GRANT_JS)
    pattern = re.compile(r"AJ6PDFRT grant %s (\S+) (\S+)" % token)
    lines = run(serial, {"aj6_pdf_grant.js": script}, "aj6_pdf_grant.js", 30, lambda line: pattern.search(line) is not None)
    found = next((pattern.search(line) for line in lines if pattern.search(line)), None)
    if not found:
        sys.exit("FAIL grant %s: no answer from the host script" % name)
    print("INFO grant %s: %s -> %s" % (name, found.group(1), found.group(2)), flush=True)
    return found.group(1)


def checks(round_name):
    return (CHECKS_JS.replace("AJ6_DIR", json.dumps(DEVICE_DIR)).replace("AJ6_ROUND", json.dumps(round_name))
            .replace("AJ6_WORDS", json.dumps(list(OCR_WORDS))))


def report(runtime, round_name, lines):
    """Prints the result lines of one run and returns the number of failures (a missing DONE line counts as one)."""
    failures, finished = 0, False
    for line in lines:
        if line.startswith(MARK + "INFO"):
            print("INFO %s %s" % (runtime, line[len(MARK) + 5:]), flush=True)
        elif line.startswith(MARK + "PASS") or line.startswith(MARK + "FAIL"):
            verdict, rest = line[len(MARK):].split(" ", 1)
            failures += verdict == "FAIL"
            print("%s %s %s" % (verdict, runtime, rest), flush=True)
        elif line.startswith(MARK + "DONE"):
            finished = True
    if not finished:
        errors = [line for line in lines if "Error" in line][:3]
        print("FAIL %s round=%s did not finish: %s" % (runtime, round_name, " | ".join(errors or lines[-3:])[:600]), flush=True)
        failures += 1
    return failures


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("serial")
    parser.add_argument("--runtimes", default="node,node-worker,bun")
    parser.add_argument("--paper-repo", type=pathlib.Path, default=NODE_REPO.parent / "AutoJs6-Plugin-Three-Paper-PDF")
    args = parser.parse_args()
    serial = args.serial
    host = version_code(serial, HOST)
    print("INFO host=%s plugin=%s node=%s bun=%s" % (host, version_code(serial, PLUGIN), version_code(serial, NODE), version_code(serial, BUN)), flush=True)
    if not host or host < MIN_HOST:
        sys.exit("FAIL the host must be a build >= %d" % MIN_HOST)
    fixtures = {name: (args.paper_repo / "samples" / "fixtures" / name).read_bytes() for name in FIXTURES}
    done = lambda line: line.startswith(MARK + "DONE") or line.startswith("Error")
    failures = 0
    for runtime in [r.strip() for r in args.runtimes.split(",") if r.strip()]:
        if runtime in ("node", "node-worker"):
            body = checks("run")
            if runtime == "node":
                source = body + NODE_MAIN.replace('"nodejs";\n', "", 1)
                source = '"nodejs";\n' + source
            else:
                source = WORKER_MAIN.replace("AJ6_SOURCE", json.dumps(body + WORKER_BODY))
            files = dict(fixtures, **{"project.json": json.dumps(PROJECT, indent=2), "main.cjs": source})
            failures += report(runtime, "run", run(serial, files, "main.cjs", 300, done))
            continue
        saved = {}
        try:
            for round_name, grants in BUN_ROUNDS:
                for name, value in grants.items():
                    previous = set_grant(serial, name, value)
                    saved.setdefault(name, previous)
                source = BUN_MAIN.replace("AJ6_ROUND", json.dumps(round_name)) + checks(round_name)
                files = dict(fixtures, **{"aj6_pdf_smoke.bun.js": source})
                failures += report("bun:" + round_name, round_name, run(serial, files, "aj6_pdf_smoke.bun.js", 300, done))
        finally:
            for name, value in saved.items():
                set_grant(serial, name, value)
    print("PASS all" if failures == 0 else "FAIL %d" % failures, flush=True)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
