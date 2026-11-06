#!/usr/bin/env python3
"""Runs the camera-frames samples of the Node runtime (sample/nodejs/camera-frames) and the Bun runtime
(samples/camera-frames.bun.js of the sibling Bun checkout) on a device, against 3-Prism Camera (roadmap item after P1.5,
appendix D Q21 (a) / Q4).

Usage: py -3 tools/nodejs/api/camera/device_camera_frames.py SERIAL [--runtimes rhino,node,bun] [--runs sample,480p,720p]
       [--bun-repo ../AutoJs6-Plugin-Bun-Runtime]

- sample: the sample as shipped (640x480, 10 s); 480p / 720p: the same script with SECONDS = 30 and RESOLUTION 640x480
  or 1280x720 (the throughput measurement). The runtime rhino is the comparison: the same frame loop in a plain AutoJs6
  script, without the bridge and without a picture. Every run brings the host launcher activity to the front first, starts the
  script through RunIntentActivity and reads its console lines (GlobalConsole logcat; not usable on OPD2413, which drops
  console lines).
- The host must be a build with the camera bridge (versionCode >= 6641) and 3-Prism Camera must be installed with its
  camera permission granted: no dialog is answered here. A Bun run turns on the host's Bun grants camera.control and
  image.process with a host script (host preferences, as the host's tools/api-coverage/device_bun_js_tools.py grant
  phase does) and restores their previous values afterwards.
- One line per run: PASS / FAIL, runtime, resolution, seconds, frames, fps, dropped, frame size, picture size, close
  reason. Pushed files are removed after each run.

zh-CN: 在设备上运行 Node 与 Bun 的 camera-frames 样例 (Q21 (a) / Q4 的吞吐实测). sample 为原样样例 (640x480, 10 秒), 480p / 720p
为同一脚本改成 30 秒与对应分辨率; rhino 为对照 (普通 AutoJs6 脚本的同样帧循环, 不经桥接, 不拍照). 宿主须 >= 6641, 插件须已安装并已获相机权限 (不代答对话框); Bun 运行前经宿主脚本打开 camera.control 与
image.process 授权, 结束后恢复原值. 每次运行输出一行结果.
"""
import argparse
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
PLUGIN = "io.github.supermonster003.autojs6.plugin.three.prism.camera"
NODE = "io.github.supermonster003.autojs6.plugin.nodejs"
BUN = "io.github.supermonster003.autojs6.plugin.bun.runtime"
RUN_ACTIVITY = "org.autojs.autojs.external.open.RunIntentActivity"
DEVICE_DIR = "/sdcard/Download/aj6-camera-frames"
MIN_HOST = 6641
RUNS = {"sample": (None, None), "480p": (30, "640x480"), "720p": (30, "1280x720")}
GRANTS = ["camera.control", "image.process"]
PREFIX = re.compile(r"^\d\d:\d\d:\d\d\.\d{3}/[A-Z]: ")

# The baseline of --runtimes rhino: the host's camera module in a plain AutoJs6 script, the same frame loop without the
# bridge (no picture: it only measures the analysis). zh-CN: rhino 基线: 宿主 camera 模块的普通脚本, 同样的帧循环但不经桥接 (不拍照).
RHINO_JS = """
const SECONDS = 10;
const RESOLUTION = "640x480";
let session = camera.open({ resolution: RESOLUTION });
let frames = 0, first = 0, last = 0, size = '';
session.on('close', reason => console.log('camera.close=' + reason));
session.analyze((img, meta) => { last = Date.now(); if (frames++ === 0) { first = last; size = meta.width + 'x' + meta.height; } });
setTimeout(() => {
    session.stopAnalysis();
    let fps = frames > 1 ? Math.round((frames - 1) * 10000 / (last - first)) / 10 : 0;
    console.log('camera.frames=' + JSON.stringify({ resolution: RESOLUTION, seconds: SECONDS, frames: frames, fps: fps, dropped: session.state().dropped, size: size }));
    console.log('camera.capture=skipped');
    session.close();
    setTimeout(() => console.log('sample.camera-frames=PASS'), 500);
}, SECONDS * 1000);
"""

GRANT_JS = """
var key = org.autojs.autojs.core.pref.keys.CredentialKeys.BUN_HOST_CAPABILITY_GRANT.key(AJ6_GRANT);
var before = key.storedOrNull();
if (AJ6_VALUE === 'absent') key.set(null, true); else key.set(java.lang.Boolean.valueOf(AJ6_VALUE === 'true'), true);
var after = key.storedOrNull();
console.log('AJ6CAM grant ' + AJ6_RUN + ' ' + (before === null ? 'absent' : String(before)) + ' ' + (after === null ? 'absent' : String(after)));
"""


def adb(serial, *args, check=False, timeout=120):
    return subprocess.run(["adb", "-s", serial, *args], capture_output=True, text=True, encoding="utf-8",
                          errors="replace", check=check, timeout=timeout)


def shell(serial, command):
    return adb(serial, "shell", command).stdout


def version_code(serial, package):
    match = re.search(r"versionCode=(\d+)", shell(serial, "dumpsys package " + package))
    return int(match.group(1)) if match else None


def front(serial):
    """Force-stops the host and starts its launcher activity, so the script runs with the host in the foreground."""
    shell(serial, "am force-stop " + HOST)
    out = shell(serial, "cmd package query-activities --brief -a android.intent.action.MAIN -c android.intent.category.LAUNCHER " + HOST)
    activity = next((line.strip() for line in out.splitlines() if line.strip().startswith(HOST + "/") and "leakcanary" not in line), None)
    if activity:
        shell(serial, "am start -n " + activity)
        time.sleep(4)


class Console:
    """Collects the GlobalConsole lines of one run until [done] matches a line or the wait ends."""

    def __init__(self, serial, done):
        self.lines = []
        self.done = done
        self.finished = threading.Event()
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
    """Pushes [files] (name to text) into a fresh device directory, runs [main] and returns the console lines."""
    local = HERE / "__pycache__"
    local.mkdir(exist_ok=True)
    shell(serial, "rm -rf '%s'; mkdir -p '%s'" % (DEVICE_DIR, DEVICE_DIR))
    for name, text in files.items():
        path = local / name
        path.write_text(text, encoding="utf-8", newline="\n")
        try:
            adb(serial, "push", str(path), "%s/%s" % (DEVICE_DIR, name), check=True)
        finally:
            path.unlink(missing_ok=True)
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
    pattern = re.compile(r"AJ6CAM grant %s (\S+) (\S+)" % token)
    lines = run(serial, {"aj6_camera_grant.js": script}, "aj6_camera_grant.js", 30, lambda line: pattern.search(line) is not None)
    found = next((pattern.search(line) for line in lines if pattern.search(line)), None)
    if not found:
        sys.exit("FAIL grant %s: no answer from the host script" % name)
    print("INFO grant %s: %s -> %s" % (name, found.group(1), found.group(2)), flush=True)
    return found.group(1)


def configure(source, seconds, resolution):
    if seconds is None:
        return source
    text, count = re.subn(r"const SECONDS = \d+;", "const SECONDS = %d;" % seconds, source)
    text, count2 = re.subn(r'const RESOLUTION = "[0-9x]+";', 'const RESOLUTION = "%s";' % resolution, text)
    if count != 1 or count2 != 1:
        sys.exit("FAIL the sample no longer declares SECONDS and RESOLUTION once")
    return text


def summarize(runtime, label, lines):
    def value(key):
        found = [line.split("=", 1)[1] for line in lines if line.startswith(key + "=")]
        return found[-1] if found else None
    passed = any(line == "sample.camera-frames=PASS" for line in lines)
    frames = value("camera.frames")
    parts = ["runtime=" + runtime, "run=" + label, "frames=" + (frames or "-"), "capture=" + (value("camera.capture") or "-"),
             "close=" + (value("camera.close") or "-")]
    if not passed:
        errors = [line for line in lines if "Error" in line or line.startswith("camera.error=")][:3]
        parts.append("lines=%d last=%s" % (len(lines), " | ".join(errors or lines[-3:])[:600]))
    print(("PASS " if passed else "FAIL ") + " ".join(parts), flush=True)
    return passed


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("serial")
    parser.add_argument("--runtimes", default="node,bun")
    parser.add_argument("--runs", default="sample,480p,720p")
    parser.add_argument("--bun-repo", type=pathlib.Path, default=NODE_REPO.parent / "AutoJs6-Plugin-Bun-Runtime")
    args = parser.parse_args()
    serial = args.serial
    host = version_code(serial, HOST)
    granted = "android.permission.CAMERA: granted=true" in shell(serial, "dumpsys package " + PLUGIN)
    print("INFO host=%s plugin=%s pluginCameraGranted=%s node=%s bun=%s" % (
        host, version_code(serial, PLUGIN), granted, version_code(serial, NODE), version_code(serial, BUN)), flush=True)
    if not host or host < MIN_HOST:
        sys.exit("FAIL the host must be a build >= %d" % MIN_HOST)
    if not granted:
        sys.exit("FAIL grant 3-Prism Camera the camera permission on the device first")
    runtimes = [r.strip() for r in args.runtimes.split(",") if r.strip()]
    labels = [r.strip() for r in args.runs.split(",") if r.strip()]
    done = lambda line: line == "sample.camera-frames=PASS" or line.startswith("Error") or "Error:" in line
    failures = 0
    node_dir = NODE_REPO / "sample" / "nodejs" / "camera-frames"
    for runtime in runtimes:
        saved = {}
        try:
            if runtime == "bun":
                for name in GRANTS:
                    saved[name] = set_grant(serial, name, "true")
            for label in labels:
                seconds, resolution = RUNS[label]
                wait = (seconds or 10) + 60
                if runtime == "node":
                    files = {name: (node_dir / name).read_text(encoding="utf-8") for name in ("project.json", "package.json")}
                    files["main.cjs"] = configure((node_dir / "main.cjs").read_text(encoding="utf-8"), seconds, resolution)
                    lines = run(serial, files, "main.cjs", wait, done)
                elif runtime == "rhino":
                    lines = run(serial, {"camera_frames_rhino.js": configure(RHINO_JS, seconds or 10, resolution or "640x480")},
                                "camera_frames_rhino.js", wait, done)
                else:
                    source = (args.bun_repo / "samples" / "camera-frames.bun.js").read_text(encoding="utf-8")
                    lines = run(serial, {"camera_frames_bun.js": configure(source, seconds, resolution)}, "camera_frames_bun.js", wait, done)
                failures += not summarize(runtime, label, lines)
        finally:
            for name, value in saved.items():
                set_grant(serial, name, value)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
