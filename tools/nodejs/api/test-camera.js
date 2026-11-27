const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), {spawnSync} = require('node:child_process');
const source = fs.readFileSync(path.join(__dirname, '../../../app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
const facade = source.slice(source.indexOf('  // Shared camera facade'), source.indexOf('  // End shared camera facade.'));
const factory = new Function(facade + ';return __autojs6_create_camera;')();
// The facade rethrows listener and callback errors from a timer; this copy collects them instead.
const collecting = thrown => new Function('setTimeout', facade + ';return __autojs6_create_camera;')((task, ms) =>
  setTimeout(() => { try { task(); } catch (error) { thrown.push(error.message); } }, ms));

// A host camera bridge: an operation client whose events come back in 29-byte fragments, sessions keyed by the id of
// their openSession operation and `frame(sessionId)` answering the newest queued frame or null.
function fixture(hook, hooks = {}, create = factory) {
  let next = 0;
  const clients = new Map(), calls = [], sessions = new Map(), recycled = [], exits = [];
  const send = (client, id, type, value) => {
    const queue = clients.get(client); if (!queue) return;
    const bytes = Buffer.from(JSON.stringify({type, value}));
    for (let offset = 0; offset < bytes.length; offset += 29) queue.push({id, data: bytes.subarray(offset, offset + 29).toString('base64'), last: offset + 29 >= bytes.length});
  };
  const image = (width = 640, height = 480) => ({id: 'image-' + ++next, __autojs6ImageHandle: true, channels: 4, width, height});
  const native = async (module, method, args, options) => {
    calls.push({module, method, args, options});
    assert.equal(module, 'camera'); assert.deepEqual(options.permissions, ['camera']);
    if (method === 'open') { const id = 'client-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    if (method === 'frame') {
      assert.equal(args.length, 1);
      const session = sessions.get(args[0]);
      if (!session || session.closed) throw Object.assign(new Error('frame: the camera session is closed'), {code: 'ERR_AUTOJS6_CAMERA_SESSION_CLOSED'});
      if (hook?.frame) { const answer = await hook.frame(session); if (answer !== undefined) return answer; }
      return session.analyzing && session.frames.length ? session.frames.shift() : null;
    }
    // camera.recycle (host 6641, Q31 (b) / Q33 (a)): the camera grant alone frees a frame or picture of this bridge.
    if (method === 'recycle') {
      assert.equal(args.length, 1); assert.equal(options.timeoutMs, 5000);
      if (hook?.recycle) { const answer = await hook.recycle(args[0]); if (answer !== undefined) return answer; }
      recycled.push(args[0].id);
      return true;
    }
    assert(clients.has(args[0]), 'closed client');
    if (method === 'poll') {
      if (hook?.poll) await hook.poll(args);
      const queued = clients.get(args[0]), found = [];
      for (let i = 0; i < queued.length && found.length < 24;) {
        if (args[1].includes(queued[i].id)) found.push(...queued.splice(i, 1)); else i++;
      }
      return found;
    }
    if (method === 'cancel') { const queued = clients.get(args[0]); clients.set(args[0], queued.filter(x => x.id !== args[1])); return true; }
    assert.equal(method, 'start');
    const [client, name, input] = args, id = 'op-' + ++next;
    const reply = (type, value) => send(client, id, type, value);
    if (hook?.start && await hook.start({client, name, input, id, reply, send, sessions, image}) === false) return {id};
    if (name === 'openSession') {
      sessions.set(id, {id, client, options: input[0], analyzing: false, closed: false, frames: [], events: []});
      reply('resolve', {id, holder: 'script-7', features: ['analysis']});
    } else if (name.startsWith('session.')) {
      const session = sessions.get(input[0]);
      if (!session || session.closed) reply('reject', {code: 'SESSION_CLOSED', message: name + ': the camera session is closed'});
      else {
        session.events.push(name);
        if (name === 'session.analyze') { session.analyzing = true; session.analyzeOptions = input[1]; }
        if (name === 'session.stopAnalysis') session.analyzing = false;
        if (name === 'session.close') { session.closed = true; session.analyzing = false; send(session.client, session.id, 'close', 'script'); }
        reply('resolve', name === 'session.capture' ? image(4000, 3000) : name === 'session.state' ? {open: true, analyzing: session.analyzing} : true);
      }
    } else if (name === 'capture') reply('resolve', image(4000, 3000));
    else if (name === 'list') reply('resolve', [{id: '0', facing: 'back', name: '后置 📷'.repeat(40)}]);
    else reply('resolve', name === 'capabilities' ? {contractVersion: 1, features: ['analysis', 'capture']} : true);
    return {id};
  };
  const camera = create(native, {exit: () => { exits.push(true); }, ...hooks});
  const frame = (session, seq, dropped = 0) => session.frames.push({image: image(), meta: {seq, width: 640, height: 480, rotationDegrees: 90, upright: true, mirrored: false, timestamp: seq * 33, facing: 'back', dropped}});
  return {camera, clients, calls, sessions, recycled, exits, send, frame, started: name => calls.filter(x => x.method === 'start' && x.args[1] === name)};
}
const until = async (condition, label) => {
  for (let n = 0; n < 400; n++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); }
  assert.fail('timed out waiting for ' + label);
};

test('module operations reassemble fragments and answer frozen image handles', async () => {
  const f = fixture();
  assert.equal(await f.camera.isAvailable(), true);
  assert.deepEqual(await f.camera.capabilities(), {contractVersion: 1, features: ['analysis', 'capture']});
  assert.equal((await f.camera.list())[0].name, '后置 📷'.repeat(40));
  const picture = await f.camera.capture({resolution: '1920x1080'});
  assert(Object.isFrozen(picture)); assert.equal(picture.width, 4000);
  assert.deepEqual(f.started('capture')[0].args[2], [{resolution: '1920x1080'}]);
  assert.equal((await f.camera.captureAsync()).height, 3000);
  assert.deepEqual(f.started('capture')[1].args[2], [null]);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 1);
  assert.equal(f.calls.find(x => x.method === 'start').options.timeoutMs, 10000);
  assert.deepEqual(Object.keys(f.camera).sort(), ['CameraError', 'capabilities', 'capture', 'captureAsync', 'isAvailable', 'list', 'open', 'recycle', 'requestPermission']);
  assert(Object.isFrozen(f.camera));
});

test('CameraError and host failures follow the Rhino camera codes', async () => {
  const {CameraError} = fixture().camera;
  const bare = CameraError('boom');
  assert(bare instanceof CameraError && bare instanceof Error);
  assert.equal(bare.name, 'CameraError'); assert.equal(bare.code, 'INTERNAL');
  assert.deepEqual(bare.details, {holder: null, cameraId: null, limit: null, reason: null});
  assert.equal(Object.keys(bare).includes('message'), false);
  const busy = new CameraError('held', 'CAMERA_BUSY', {holder: 'other', limit: 1});
  assert.equal(String(busy), 'CameraError [CAMERA_BUSY]: held'); assert.equal(busy.details.limit, 1); assert.equal(busy.details.cameraId, null);
  const f = fixture({start: ({name, reply}) => {
    if (name === 'capture') { reply('reject', {code: 'CAMERA_BUSY', message: 'the camera is busy'}); return false; }
    if (name === 'requestPermission') throw Object.assign(new Error('3-Prism Camera is not installed'), {code: 'ERR_AUTOJS6_CAMERA_PLUGIN_NOT_INSTALLED'});
  }});
  await assert.rejects(f.camera.capture(), error => error instanceof f.camera.CameraError && error.code === 'CAMERA_BUSY' && error.details.reason === 'the camera is busy');
  await assert.rejects(f.camera.requestPermission(), {name: 'CameraError', code: 'PLUGIN_NOT_INSTALLED', message: '3-Prism Camera is not installed'});
  await assert.rejects(f.camera.capture('front'), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(f.camera.open([]), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(f.camera.list(5), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(f.camera.list({timeoutMs: 0}), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(f.camera.list({signal: {}}), {code: 'INVALID_ARGUMENT'});
});

test('signal and timeoutMs end a waiting operation and cancel it on the host', async () => {
  const f = fixture({start: ({name}) => { if (name === 'requestPermission' || name === 'capture') return false; }});
  const controller = new AbortController(), waiting = f.camera.requestPermission({signal: controller.signal});
  await until(() => f.started('requestPermission').length, 'start');
  controller.abort();
  await assert.rejects(waiting, {code: 'CANCELLED', details: {holder: null, cameraId: null, limit: null, reason: 'aborted'}});
  await assert.rejects(f.camera.capture({ui: true}, {timeoutMs: 30}), {code: 'TIMEOUT'});
  await until(() => f.calls.filter(x => x.method === 'cancel').length === 2, 'cancel');
  await assert.rejects(f.camera.list({signal: AbortSignal.abort()}), {code: 'CANCELLED'});
  assert.equal(f.started('list').length, 0);
});

test('analyze pulls frames on this thread, recycles each after its callback and reports drops', async () => {
  const f = fixture();
  const session = await f.camera.open({facing: 'back', resolution: '640x480'});
  assert.equal(session.holder, 'script-7'); assert.equal(session.isClosed(), false); assert.equal(session.reason, null);
  assert.equal(String(session), 'CameraSession { holder: script-7, closed: false }');
  assert.deepEqual(f.started('openSession')[0].args[2], [{facing: 'back', resolution: '640x480'}]);
  const host = [...f.sessions.values()][0];
  for (const [seq, dropped] of [[1, 0], [2, 0], [5, 2], [6, 2], [8, 3]]) f.frame(host, seq, dropped);
  const seen = [], drops = [], listened = [];
  session.on('dropped', (total, lastSeq) => drops.push([total, lastSeq]));
  session.on('frame', (image, meta) => listened.push(meta.seq));
  let release;
  const held = new Promise(resolve => { release = resolve; });
  assert.equal(await session.analyze(async function (image, meta) {
    assert.equal(this, session); assert(Object.isFrozen(image));
    assert.equal(f.recycled.includes(image.id), false, 'recycled before the callback ended');
    seen.push(meta.seq);
    if (meta.seq === 2) await held;
  }, {fps: 15}), session);
  assert.deepEqual(host.analyzeOptions, {fps: 15});
  await until(() => seen.length === 2, 'second frame');
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.deepEqual(seen, [1, 2], 'an unfinished callback holds the next frame back');
  assert.equal(f.recycled.length, 1);
  release();
  await until(() => seen.length === 5 && f.recycled.length === 5, 'all frames');
  assert.deepEqual(listened, [1, 2, 5, 6, 8]);
  assert.deepEqual(drops, [[2, 4], [3, 7]]); assert.equal(session.dropped, 3);
  assert.equal(await session.stopAnalysis(), session); assert.equal(host.analyzing, false);
  assert.deepEqual(await session.state(), {open: true, analyzing: false});
  assert.equal(session.dropped, 3, 'the last analysis keeps its count');
  const closes = []; session.on('close', function (reason) { assert.equal(this, session); closes.push(reason); });
  await session.close(); await session.close();
  assert.deepEqual(closes, ['script']); assert.equal(session.isClosed(), true); assert.equal(session.reason, 'script');
  assert.equal(String(session), 'CameraSession { holder: script-7, closed: true, reason: script }');
  assert.equal(f.started('session.close').length, 1);
  await assert.rejects(session.torch(true), {code: 'SESSION_CLOSED'});
  await assert.rejects(session.analyze(), {code: 'SESSION_CLOSED'});
  assert.equal(await session.stopAnalysis(), session);
  assert.deepEqual(f.exits, []);
});

test('callback errors do not stop the loop and session controls map to session operations', async () => {
  const thrown = [], f = fixture(null, {}, collecting(thrown)), session = await f.camera.open(), host = [...f.sessions.values()][0];
  f.frame(host, 1); f.frame(host, 2);
  let count = 0;
  session.on('frame', () => { throw new Error('listener failed'); });
  await session.analyze(() => { if (++count === 1) throw new Error('callback failed'); });
  await until(() => count === 2 && f.recycled.length === 2 && thrown.length === 2, 'frames');
  assert.deepEqual(thrown, ['callback failed', 'listener failed']);
  session.off('frame');
  assert.equal(await session.torch(true), session);
  assert.equal(await session.flashMode('auto'), session);
  assert.equal(await session.zoom(2), session);
  assert.equal(await session.zoomLinear(0.5), session);
  assert.equal(await session.exposure(-1), session);
  assert.equal(await session.focusAt(0.5, 0.5), true);
  assert.equal((await session.capture({quality: 90})).width, 4000);
  for (const [name, args] of [['session.torch', [true]], ['session.flashMode', ['auto']], ['session.zoom', [2]], ['session.zoomLinear', [0.5]], ['session.exposure', [-1]], ['session.focusAt', [0.5, 0.5, null]], ['session.capture', [{quality: 90}]]])
    assert.deepEqual(f.started(name)[0].args[2], [host.id, ...args], name);
  await assert.rejects(session.preview(), {code: 'UNSUPPORTED'});
  await assert.rejects(session.stopPreview(), {code: 'UNSUPPORTED'});
  await assert.rejects(session.analyze(() => {}, {}, 3), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(session.analyze('fast', {}), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(session.analyze(7), {code: 'INVALID_ARGUMENT'});
  await assert.rejects(session.capture(1), {code: 'INVALID_ARGUMENT'});
  assert.throws(() => session.on('frame', 1), TypeError);
  assert.equal(session.listenerCount('frame'), 0);
  const once = []; session.once('error', e => once.push(e.code)).on('error', () => {});
  assert.equal(session.listenerCount('error'), 2);
  f.send(host.client, host.id, 'error', {code: 'CAMERA_UNAVAILABLE', message: 'camera error 3'});
  f.send(host.client, host.id, 'error', {code: 'INTERNAL', message: 'again'});
  await until(() => once.length === 1 && session.listenerCount('error') === 1, 'error events');
  assert.deepEqual(once, ['CAMERA_UNAVAILABLE']);
  session.removeAllListeners('error'); assert.equal(session.listenerCount('error'), 0);
  await session.close();
});

test('a plugin close ends the session and pluginUi ends the script after the close listeners', async () => {
  const f = fixture(), session = await f.camera.open(), host = [...f.sessions.values()][0];
  f.frame(host, 1);
  let frames = 0;
  await session.analyze(() => { frames++; });
  await until(() => frames === 1, 'frame');
  const order = [];
  session.on('close', reason => { order.push('close:' + reason); assert.deepEqual(f.exits, []); });
  f.send(host.client, host.id, 'close', 'pluginUi'); host.closed = true;
  await until(() => f.exits.length === 1, 'exit');
  assert.deepEqual(order, ['close:pluginUi']); assert.equal(session.reason, 'pluginUi'); assert.equal(session.isClosed(), true);
  await session.close();
  assert.equal(f.started('session.close').length, 0, 'a closed session sends no close');
  const other = await f.camera.open(), second = [...f.sessions.values()][1];
  const reasons = []; other.on('close', reason => reasons.push(reason));
  f.send(second.client, second.id, 'close', 'cameraDisconnected'); second.closed = true;
  await until(() => reasons.length === 1, 'close');
  assert.deepEqual(reasons, ['cameraDisconnected']); assert.equal(f.exits.length, 1);
});

test('frame failures stop the analysis with an error event, a closed session stops it quietly', async () => {
  let failing = 'INTERNAL';
  const f = fixture({frame: () => { if (failing) throw Object.assign(new Error('frame failed'), {code: 'ERR_AUTOJS6_CAMERA_' + failing}); }});
  const session = await f.camera.open(), errors = [];
  session.on('error', error => errors.push(error.code));
  await session.analyze();
  await until(() => errors.length === 1 && f.started('session.stopAnalysis').length === 1, 'error');
  assert.deepEqual(errors, ['INTERNAL']);
  failing = 'SESSION_CLOSED';
  await session.analyze();
  await new Promise(resolve => setTimeout(resolve, 40));
  assert.deepEqual(errors, ['INTERNAL']); assert.equal(f.started('session.stopAnalysis').length, 1);
  failing = null; await session.close();
});

test('camera.recycle frees pictures under the camera grant alone, a failed frame recycle does not stop the loop', async () => {
  let refuse = true;
  const f = fixture({recycle: image => {
    if (refuse && image.id === 'image-x') throw Object.assign(new Error('camera.recycle only frees the camera frames and pictures of this execution'), {code: 'ERR_AUTOJS6_CAMERA_INVALID_ARGUMENT'});
  }});
  const picture = await f.camera.capture();
  assert.equal(await f.camera.recycle(picture), true);
  assert.deepEqual(f.recycled, [picture.id]);
  await assert.rejects(f.camera.recycle({id: 'image-x', __autojs6ImageHandle: true}), {name: 'CameraError', code: 'INVALID_ARGUMENT'});
  for (const value of [undefined, null, 'image-1', 7]) await assert.rejects(f.camera.recycle(value), {name: 'CameraError', code: 'INVALID_ARGUMENT'});
  assert.equal(f.calls.filter(x => x.method === 'recycle').length, 2, 'invalid values never reach the host');
  const session = await f.camera.open(), host = [...f.sessions.values()][0];
  host.frames.push({image: {id: 'image-x', __autojs6ImageHandle: true, width: 640, height: 480}, meta: {seq: 1, dropped: 0}});
  f.frame(host, 2);
  const seen = [];
  await session.analyze((image, meta) => { seen.push(meta.seq); });
  await until(() => seen.length === 2 && f.recycled.length === 2, 'frames');
  assert.deepEqual(seen, [1, 2]);
  refuse = false;
  await session.close();
  assert(f.calls.every(x => x.module === 'camera' && x.options.permissions.length === 1 && x.options.permissions[0] === 'camera'));
});

test('a failed poll rejects waiting operations, ends sessions with error and opens a new client', async () => {
  let broken = false;
  const f = fixture({poll: () => { if (broken) { broken = false; throw Object.assign(new Error('binder died'), {code: 'ERR_AUTOJS6_CAMERA_INTERNAL'}); } },
    start: ({name}) => { if (name === 'requestPermission') return false; }});
  const session = await f.camera.open(), reasons = [], errors = [];
  session.on('close', reason => reasons.push(reason)).on('error', error => errors.push(error.code));
  const waiting = f.camera.requestPermission();
  await until(() => f.started('requestPermission').length === 1, 'start');
  broken = true;
  await assert.rejects(waiting, {code: 'INTERNAL', message: 'binder died'});
  await until(() => reasons.length === 1, 'close');
  assert.deepEqual(reasons, ['error']); assert.deepEqual(errors, ['INTERNAL']);
  await until(() => f.clients.size === 0, 'old client closed');
  assert.equal(await f.camera.isAvailable(), true);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 2);
});

test('an idle open session lets the script end, a running analysis keeps it alive', () => {
  const host = `
    const sessions = new Set(); let next = 0, queued = [];
    const call = async (module, method, args) => {
      if (method === 'open') return {id: 'client'};
      if (method === 'start') { const id = 'op-' + ++next; queued.push({id, data: Buffer.from(JSON.stringify({type: 'resolve', value: args[1] === 'openSession' ? {id, holder: 'h'} : true})).toString('base64'), last: true}); return {id}; }
      if (method === 'poll') { const found = queued.filter(x => args[1].includes(x.id)); queued = queued.filter(x => !found.includes(x)); return found; }
      if (method === 'frame') return null;
      return true;
    };
    const camera = factory(call);`;
  const directory = path.resolve(__dirname, '../../../build/camera-tests'); fs.mkdirSync(directory, {recursive: true});
  const run = (name, body) => {
    const file = path.join(directory, name + '.js');
    fs.writeFileSync(file, facade + ';const factory = __autojs6_create_camera;' + host + body);
    return spawnSync(process.execPath, [file], {timeout: 5000, encoding: 'utf8'});
  };
  const idle = run('idle', `camera.open().then(() => console.log('opened'));`);
  assert.equal(idle.error, undefined, 'the idle session kept the script alive'); assert.equal(idle.status, 0, idle.stderr); assert.equal(idle.stdout.trim(), 'opened');
  const busy = run('busy', `camera.open().then(s => s.analyze()).then(() => { console.log('analyzing'); setTimeout(() => { console.log('alive'); process.exit(0); }, 600).unref(); });`);
  assert.equal(busy.status, 0, busy.stderr); assert.equal(busy.stdout.trim(), 'analyzing\nalive');
});

test('the camera module is wired into the Node tables, Workers and the capability catalog', () => {
  assert(source.includes('camera:Object.keys(__autojs6_create_camera(()=>{})),'));
  assert(source.includes('if(createCamera && methods.camera) modules.set("camera",createCamera(bridgeCall,'));
  // Q33 (a): Node frees frames and pictures with camera.recycle like Bun, so the facade no longer goes through images.
  for (const gone of ['"images"', 'hooks.recycle', 'hooks.missing', 'NOT_GRANTED']) assert.equal(facade.includes(gone), false, gone);
  assert(source.includes('message.module==="camera" && message.method==="open"'));
  assert(source.includes('if (moduleName === "camera") return ["camera"];'));
  assert.equal(source.split('camera: __autojs6_limited_camera(),').length - 1, 2);
  assert(source.includes('camera: function() { return __autojs6_limited_camera(); },'));
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../app/src/main/assets/nodejs/node-capability-catalog.json'), 'utf8'));
  assert(catalog.bridge.modules.some(x => x.id === 'camera'));
  const operations = catalog.bridge.operations.filter(x => x.module === 'camera').map(x => x.method).sort();
  assert.deepEqual(operations, ['cancel', 'close', 'frame', 'open', 'poll', 'recycle', 'start']);
  const types = fs.readFileSync(path.join(__dirname, '../../../docs/nodejs/types/autojs6-node/camera.d.ts'), 'utf8');
  for (const member of Object.keys(factory(() => {}))) assert(types.includes(member === 'CameraError' ? member : member + '('), member);
});

// A packaged application (AutoJs6 6.8.1, inrt-slim D65) has no camera module: the host answers every request with
// ERR_AUTOJS6_CAMERA_PACKAGED_APP_UNAVAILABLE. isAvailable answers false there, as Rhino's placeholder does; the rest rejects.
test('a packaged application answers isAvailable false and rejects the other members', async () => {
  const unavailable = () => Object.assign(new Error('camera is only available in AutoJs6'), {code: 'ERR_AUTOJS6_CAMERA_PACKAGED_APP_UNAVAILABLE'});
  const camera = factory(async () => { throw unavailable(); }, {exit: () => {}});
  assert.equal(await camera.isAvailable(), false);
  for (const member of ['capabilities', 'list', 'requestPermission', 'capture', 'open'])
    await assert.rejects(camera[member](), error => error instanceof camera.CameraError && error.code === 'PACKAGED_APP_UNAVAILABLE', member);
  // Other failures of isAvailable still reject.
  const failing = factory(async () => { throw Object.assign(new Error('late'), {code: 'ERR_AUTOJS6_CAMERA_INTERNAL'}); }, {exit: () => {}});
  await assert.rejects(failing.isAvailable(), {code: 'INTERNAL'});
});
