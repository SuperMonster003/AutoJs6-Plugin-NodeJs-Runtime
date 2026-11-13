"""Debug launch acceptance with a Node client over adb forward (3-Probe P6.2).

Starts InspectorDebugLaunchTest#externalNodeInspectClientStopsOnTheEntryFirstLine on the device,
reads the announced port from logcat, forwards it with `adb forward`, attaches a Node client,
expects "Break on start" in the entry, continues and lets the launch finish. Prints one PASS /
FAIL line per entry kind with the key values only.

Clients: `inspect` is Node's own `node inspect`; `websocket` is cdp_client.mjs next to this file
(Node's built-in fetch / WebSocket). `auto` picks `node inspect` except on Windows, where
`node inspect` fails on the device's POSIX file URLs (its REPL converts every file URL to a local
path, and on Windows that needs a drive letter).

Needs the debug plugin APK and its androidTest APK installed, and `node` 22 or later on PATH.
Usage:

    py tools/nodejs/inspector/external_client_check.py --serial <serial> [--kind cjs] [--kind mjs]
        [--client auto|inspect|websocket]
"""

import argparse
import os
import re
import subprocess
import sys
import threading
import time

PACKAGE = "io.github.supermonster003.autojs6.plugin.nodejs"
RUNNER = PACKAGE + ".test/androidx.test.runner.AndroidJUnitRunner"
TEST = PACKAGE + ".InspectorDebugLaunchTest#externalNodeInspectClientStopsOnTheEntryFirstLine"
TAG = "InspectorDebugLaunch"
CDP_CLIENT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "cdp_client.mjs")


def adb(serial, *args, timeout=60):
    return subprocess.run(["adb", "-s", serial, *args], capture_output=True, text=True,
                          encoding="utf-8", errors="replace", timeout=timeout)


class Lines:
    """Collects a process's output lines on a background thread."""

    def __init__(self, stream):
        self.lines = []
        self._thread = threading.Thread(target=self._read, args=(stream,), daemon=True)
        self._thread.start()

    def _read(self, stream):
        for line in stream:
            self.lines.append(line.rstrip())

    def wait_for(self, pattern, timeout):
        regex = re.compile(pattern)
        deadline = time.time() + timeout
        while time.time() < deadline:
            for line in list(self.lines):
                match = regex.search(line)
                if match:
                    return match
            time.sleep(0.05)
        return None

    def tail(self, count):
        return " | ".join(re.sub(r"ws://\S+", "ws://<redacted>", line) for line in self.lines[:count])[:400]


def wait_for_port(serial, kind, timeout):
    regex = re.compile(r"metric external\.port=(\d+) kind=" + kind)
    deadline = time.time() + timeout
    while time.time() < deadline:
        out = adb(serial, "logcat", "-d", "-s", TAG + ":I").stdout
        match = regex.search(out)
        if match:
            return int(match.group(1))
        time.sleep(0.25)
    return None


def attach_node_inspect(node, local_port, kind):
    client = subprocess.Popen([node, "inspect", "127.0.0.1:%d" % local_port], stdin=subprocess.PIPE,
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                              encoding="utf-8", errors="replace")
    out = Lines(client.stdout)
    brk = out.wait_for(r"Break on start in (\S*launch-external\." + kind + r"):(\d+)", 20)
    if brk is None:
        return client, None, "node inspect did not report Break on start in the entry: " + out.tail(8)
    where = "%s:%d" % (brk.group(1).rsplit("/", 1)[-1], int(brk.group(2)) - 1)
    client.stdin.write("cont\n")
    client.stdin.flush()
    # The script finishes, then the runtime waits for the client to disconnect (Node's own
    # behaviour); leaving the client releases the launch.
    time.sleep(2.0)
    client.stdin.write(".exit\n")
    client.stdin.flush()
    return client, "Break on start " + where, None


def attach_websocket(node, local_port, kind):
    client = subprocess.Popen([node, CDP_CLIENT, str(local_port)], stdout=subprocess.PIPE,
                              stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
    out = Lines(client.stdout)
    brk = out.wait_for(r"^PAUSE (Break on start) (\S*launch-external\." + kind + r"):(\d+)", 20)
    if brk is None:
        return client, None, "client did not report Break on start in the entry: " + out.tail(8)
    if out.wait_for(r"^END", 30) is None:
        return client, None, "execution context was not destroyed: " + out.tail(8)
    return client, "%s %s:%s" % (brk.group(1), brk.group(2).rsplit("/", 1)[-1], brk.group(3)), None


def check(serial, node, kind, client_kind):
    adb(serial, "logcat", "-c")
    instrument = subprocess.Popen(
        ["adb", "-s", serial, "shell", "am", "instrument", "-w", "-e", "inspectorExternalClient", kind,
         "-e", "class", TEST, RUNNER],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
    instrument_out = Lines(instrument.stdout)
    local_port = None
    client = None
    try:
        device_port = wait_for_port(serial, kind, 30)
        if device_port is None:
            return False, "no inspector_waiting port within 30 s"
        forwarded = adb(serial, "forward", "tcp:0", "tcp:%d" % device_port)
        if forwarded.returncode != 0 or not forwarded.stdout.strip().isdigit():
            return False, "adb forward failed"
        local_port = int(forwarded.stdout.strip())
        attach = attach_node_inspect if client_kind == "inspect" else attach_websocket
        client, pause, error = attach(node, local_port, kind)
        if error:
            return False, error
        try:
            client.wait(15)
        except subprocess.TimeoutExpired:
            client.kill()
        try:
            instrument.wait(60)
        except subprocess.TimeoutExpired:
            return False, "launch did not finish after the client left (%s)" % pause
        if instrument_out.wait_for(r"^OK \(1 test\)", 2) is None:
            failure = instrument_out.wait_for(r"(AssertionError.*|Exception.*)", 1)
            return False, "instrumentation failed: %s" % (failure.group(1)[:200] if failure else "see logcat")
        return True, "client=%s pause=\"%s\" (0-based line) device_port=%d" % (client_kind, pause, device_port)
    finally:
        if client is not None and client.poll() is None:
            client.kill()
        if instrument.poll() is None:
            instrument.kill()
        if local_port is not None:
            adb(serial, "forward", "--remove", "tcp:%d" % local_port)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--serial", required=True)
    parser.add_argument("--node", default="node")
    parser.add_argument("--kind", action="append", choices=["cjs", "mjs"])
    parser.add_argument("--client", choices=["auto", "inspect", "websocket"], default="auto")
    args = parser.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    client_kind = args.client
    if client_kind == "auto":
        client_kind = "websocket" if os.name == "nt" else "inspect"
    all_ok = True
    for kind in args.kind or ["cjs", "mjs"]:
        ok, detail = check(args.serial, args.node, kind, client_kind)
        all_ok = all_ok and ok
        print("%s external-node-client-%s %s" % ("PASS" if ok else "FAIL", kind, detail))
    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(main())
