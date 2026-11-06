"nodejs";

// Continuous camera frames through the 3-Prism Camera plugin (1.0.0+, host 6.8.1+), then one picture.
const camera = require("camera");

const SECONDS = 10;
const RESOLUTION = "640x480";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

(async function main() {
  const available = await camera.isAvailable();
  console.log("camera.available=" + available);
  if (!available) throw new Error("Install and enable 3-Prism Camera in the Plugin Center first.");
  // The first call shows the plugin's permission dialog; AutoJs6 must be in the foreground.
  const permitted = await camera.requestPermission();
  console.log("camera.permission=" + permitted);
  if (!permitted) throw new Error("3-Prism Camera has no camera permission.");

  const session = await camera.open({ resolution: RESOLUTION });
  session.on("error", error => console.error("camera.error=" + error.code + " " + error.message));
  const closed = new Promise(resolve => session.once("close", reason => {
    console.log("camera.close=" + reason);
    resolve(reason);
  }));

  // The frame is valid only while the callback runs; the facade recycles it when the callback returns.
  let frames = 0, size = "", first = 0, last = 0;
  await session.analyze((frame, meta) => {
    last = Date.now();
    if (frames++ === 0) {
      first = last;
      size = meta.width + "x" + meta.height;
    }
  });
  await sleep(SECONDS * 1000);
  await session.stopAnalysis();
  const fps = frames > 1 ? Math.round((frames - 1) * 10000 / (last - first)) / 10 : 0;
  console.log("camera.frames=" + JSON.stringify({ resolution: RESOLUTION, seconds: SECONDS, frames, fps, dropped: session.dropped, size }));

  // A picture is the script's to recycle; camera.recycle needs only the camera capability.
  const picture = await session.capture();
  console.log("camera.capture=" + (picture ? picture.width + "x" + picture.height : "null"));
  if (picture) console.log("camera.recycle=" + await camera.recycle(picture));
  await session.close();
  await closed;
  if (frames === 0 || !picture) throw new Error("No frame or no picture.");
  console.log("sample.camera-frames=PASS");
})().catch(error => {
  console.error(error && error.stack || error);
  process.exitCode = 1;
});
