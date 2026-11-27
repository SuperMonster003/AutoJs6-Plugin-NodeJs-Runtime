const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), {spawnSync} = require('node:child_process');
const source = fs.readFileSync(path.join(__dirname, '../../../app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
const facade = source.slice(source.indexOf('  // Shared media studio facade'), source.indexOf('  // End shared media studio facade.'));
const factory = new Function(facade + ';return __autojs6_create_media_studio;')();
// The facade runs onStop from a timer; this copy collects what it throws instead.
const collecting = thrown => new Function('setTimeout', facade + ';return __autojs6_create_media_studio;')((task, ms) =>
  setTimeout(() => { try { task(); } catch (error) { thrown.push(error.message); } }, ms));

const VIDEO = ['MediaStudioError', 'isAvailable', 'version', 'tasks', 'cancelAll', 'record',
  ...['probe', 'trim', 'concat', 'speed', 'transform', 'overlay', 'frames', 'frame', 'thumbnail', 'toGif', 'extractAudio',
    'removeAudio', 'transcode', 'compose', 'burnSubtitles'].flatMap(name => [name, name + 'Async']), 'subtitles'];
const AUDIO = ['MediaStudioError', 'isAvailable', 'version', 'tasks', 'cancelAll', 'record',
  ...['probe', 'trim', 'concat', 'mix', 'volume', 'convert', 'speed'].flatMap(name => [name, name + 'Async'])];

// A host media_studio bridge: an operation client whose events come back in 23-byte fragments. hook.start answers a
// started operation ({name, input, id, reply}); returning false leaves it pending.
function fixture(hook = {}, create = factory) {
  let next = 0;
  const clients = new Map(), calls = [];
  const send = (client, id, type, value) => {
    const queue = clients.get(client); if (!queue) return;
    const bytes = Buffer.from(JSON.stringify({type, value}));
    for (let offset = 0; offset < bytes.length; offset += 23) queue.push({id, data: bytes.subarray(offset, offset + 23).toString('base64'), last: offset + 23 >= bytes.length});
  };
  const native = async (module, method, args, options) => {
    const entry = {module, method, args, options}; calls.push(entry);
    assert.equal(module, 'media_studio'); assert.equal(options.timeoutMs, 10000);
    if (method === 'open') { const id = 'client-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    assert(clients.has(args[0]), 'closed client');
    if (method === 'poll') {
      if (hook.poll) await hook.poll(args);
      const queued = clients.get(args[0]), found = [];
      for (let i = 0; i < queued.length && found.length < 3;) {
        if (args[1].includes(queued[i].id)) found.push(...queued.splice(i, 1)); else i++;
      }
      return found;
    }
    assert.equal(method, 'start');
    const [client, name, input] = args, id = entry.id = 'op-' + ++next;
    const reply = (type, value) => send(client, id, type, value);
    // hook.start answering true replied itself, false leaves the operation pending.
    if (hook.start && typeof await hook.start({client, name, input, id, reply}) === 'boolean') return {id};
    if (name === 'video.record' || name === 'audio.record') reply('resolve', {id: 'rec-' + id, path: '/sdcard/rec-' + id + '.mp4'});
    else if (name === 'record.capture' || name === 'video.frame' || name === 'video.frameAsync') reply('resolve', {id: 'image-' + id, __autojs6ImageHandle: true, width: 1080, height: 2400});
    else if (name === 'video.isAvailable' || name === 'audio.isAvailable') reply('resolve', true);
    else reply('resolve', {path: '/sdcard/out-' + id + '.mp4', durationMillis: 1000, sizeBytes: 2048, mime: 'video/mp4', warnings: [], taskId: 7});
    return {id};
  };
  const studio = create(native);
  return {studio, video: studio.video, audio: studio.audio, clients, calls, send,
    started: name => calls.filter(x => x.method === 'start' && x.args[1] === name)};
}
const until = async (condition, label) => {
  for (let n = 0; n < 400; n++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); }
  assert.fail('timed out waiting for ' + label);
};

test('video and audio list Rhino members, share one MediaStudioError and are frozen', () => {
  const {video, audio} = fixture();
  assert.deepEqual(Object.keys(video), VIDEO);
  assert.deepEqual(Object.keys(audio), AUDIO);
  assert.deepEqual(Object.keys(video.subtitles), ['parse', 'parseAsync', 'write', 'writeAsync']);
  assert(Object.isFrozen(video) && Object.isFrozen(audio) && Object.isFrozen(video.subtitles));
  assert.equal(video.MediaStudioError, audio.MediaStudioError);
  const error = new video.MediaStudioError('no plugin', 'PLUGIN_UNAVAILABLE', 12);
  assert(error instanceof Error); assert.equal(error.name, 'MediaStudioError');
  assert.equal(String(error), 'MediaStudioError [PLUGIN_UNAVAILABLE, task 12]: no plugin');
  assert.equal(String(video.MediaStudioError('x')), 'MediaStudioError [INTERNAL_ERROR]: x');
  assert.deepEqual(Object.keys(error), ['code', 'taskId']);
});

test('a processing call sends the Rhino method and its arguments, reassembles fragments and reports progress', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name !== 'video.trim') return;
    for (const percent of [10, 55, 100]) reply('progress', {percent, stage: 'encode', etaMillis: 100 - percent, taskId: 7});
    reply('resolve', {path: '/sdcard/clip 片段.mp4', durationMillis: 3000, sizeBytes: 9, mime: 'video/mp4', warnings: [], taskId: 7});
  }});
  const seen = [];
  const result = await f.video.trim('/sdcard/in.mp4', {start: 1, end: 4, onProgress: value => seen.push(value.percent + ':' + value.stage)}, undefined);
  assert.equal(result.path, '/sdcard/clip 片段.mp4');
  assert.deepEqual(seen, ['10:encode', '55:encode', '100:encode']);
  const [start] = f.started('video.trim');
  assert.deepEqual(start.args[2], ['/sdcard/in.mp4', {start: 1, end: 4, onProgress: {__autojs6Callback: true}}]);
  assert.deepEqual(start.options.permissions, ['media']);
  assert.equal((await f.video.trimAsync('/sdcard/in.mp4', {start: 0, duration: 1}, null)).taskId, 7);
  assert.deepEqual(f.started('video.trimAsync')[0].args[2], ['/sdcard/in.mp4', {start: 0, duration: 1}, null]);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 1);
});

test('a throwing onProgress stops its callbacks and rejects a successful call; a failed task wins', async () => {
  let fail = false;
  const f = fixture({start: ({reply}) => {
    for (const percent of [1, 2, 3]) reply('progress', {percent, stage: 'encode', etaMillis: 0, taskId: 3});
    if (fail) reply('reject', {code: 'IO_ERROR', message: 'disk full', taskId: 3}); else reply('resolve', {path: '/sdcard/x.mp4', taskId: 3});
  }});
  let count = 0;
  const onProgress = () => { count++; throw new Error('callback broke'); };
  await assert.rejects(f.video.speed('/sdcard/in.mp4', {factor: 2, onProgress}), {message: 'callback broke'});
  assert.equal(count, 1);
  fail = true; count = 0;
  await assert.rejects(f.video.speed('/sdcard/in.mp4', {factor: 2, onProgress}), error =>
    error instanceof f.video.MediaStudioError && error.code === 'IO_ERROR' && error.taskId === 3 && error.message === 'disk full');
  assert.equal(count, 1);
  fail = false; count = 0;
  await assert.rejects(f.audio.volume('/sdcard/a.m4a', {gain: 2, onProgress: async () => { count++; throw new Error('async broke'); }}), {message: 'async broke'});
  assert.equal(count, 1);
});

test('rejections and request failures answer MediaStudioError with the Rhino code', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name === 'audio.probe') reply('reject', {code: 'PLUGIN_UNAVAILABLE', message: '3-Slate Studio is not installed'});
    if (name === 'video.probe') throw Object.assign(new Error('capability media is not declared'), {code: 'ERR_AUTOJS6_MEDIA_STUDIO_PERMISSION_DENIED', capability: 'media', missingCapabilities: ['media']});
  }});
  await assert.rejects(f.audio.probe('/sdcard/a.m4a'), error => error.name === 'MediaStudioError' && error.code === 'PLUGIN_UNAVAILABLE' && error.taskId === null);
  await assert.rejects(f.video.probe('/sdcard/v.mp4'), error =>
    error.code === 'PERMISSION_DENIED' && error.capability === 'media' && error.missingCapabilities[0] === 'media');
  const cycle = {}; cycle.self = cycle;
  await assert.rejects(f.video.overlay('/sdcard/v.mp4', [cycle]), {name: 'MediaStudioError', code: 'INVALID_OPTIONS'});
  await assert.rejects(f.video.frame('/sdcard/v.mp4', 10n), {code: 'INVALID_OPTIONS'});
});

// A packaged application (AutoJs6 6.8.1, inrt-slim D55, D65, Q221) has no processing part: the host rejects every call but
// record with PACKAGED_APP_UNAVAILABLE. isAvailable answers false and cancelAll 0 there, as Rhino's do; the rest rejects.
test('a packaged application answers isAvailable false and cancelAll 0, rejects the processing calls and still records', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name.endsWith('.record')) return;
    reply('reject', {code: 'PACKAGED_APP_UNAVAILABLE', message: name + ': only available in AutoJs6, not in packaged applications.'});
    return true;
  }});
  for (const module of [f.video, f.audio]) {
    assert.equal(await module.isAvailable(), false);
    assert.equal(await module.cancelAll(), 0);
    await assert.rejects(module.version(), error => error instanceof module.MediaStudioError && error.code === 'PACKAGED_APP_UNAVAILABLE');
    await assert.rejects(module.tasks(), {code: 'PACKAGED_APP_UNAVAILABLE'});
    await assert.rejects(module.trimAsync('/sdcard/a.mp4', 0, 1000), {code: 'PACKAGED_APP_UNAVAILABLE'});
  }
  await assert.rejects(f.video.subtitles.parse('/sdcard/a.srt'), {code: 'PACKAGED_APP_UNAVAILABLE'});
  const handle = await f.video.record();
  assert.equal(handle.path, '/sdcard/rec-' + f.started('video.record')[0].id + '.mp4');
  // The argument checks of isAvailable and cancelAll and other failures still reject.
  const other = fixture({start: ({name, reply}) => { reply('reject', {code: name === 'audio.isAvailable' ? 'INVALID_OPTIONS' : 'INTERNAL_ERROR', message: 'late'}); return true; }});
  await assert.rejects(other.audio.isAvailable('x'), {code: 'INVALID_OPTIONS'});
  await assert.rejects(other.video.cancelAll(), {code: 'INTERNAL_ERROR'});
});

test('each call declares the capabilities of its Rhino method', async () => {
  const f = fixture();
  const declared = async (member, args, name) => { await member(...args); const calls = f.started(name); return calls[calls.length - 1].options.permissions; };
  assert.deepEqual(await declared(f.video.isAvailable, [], 'video.isAvailable'), []);
  assert.deepEqual(await declared(f.audio.version, [], 'audio.version'), []);
  assert.deepEqual(await declared(f.video.tasks, [], 'video.tasks'), ['media']);
  assert.deepEqual(await declared(f.audio.cancelAll, [], 'audio.cancelAll'), ['media']);
  assert.deepEqual(await declared(f.video.subtitles.parse, ['/sdcard/a.srt'], 'video.subtitles.parse'), ['media']);
  assert.deepEqual(await declared(f.audio.record, ['/sdcard/a.m4a', {source: 'playback'}], 'audio.record'), ['media', 'media.recording']);
  assert.deepEqual(await declared(f.video.record, [], 'video.record'), ['screen_capture']);
  for (const audio of [null, false, 'none', {source: 'none'}]) assert.deepEqual(await declared(f.video.record, [{audio}], 'video.record'), ['screen_capture']);
  for (const audio of ['microphone', 'mixed', {}, {source: null}, {source: 'playback'}, true])
    assert.deepEqual(await declared(f.video.record, ['/sdcard/v.mp4', {audio}], 'video.record'), ['screen_capture', 'media', 'media.recording']);
  const handle = await f.video.record();
  assert.deepEqual(await declared(handle.status, [], 'record.status'), []);
});

test('record answers a frozen handle whose methods send record.*; onStop runs once after the recording ended', async () => {
  const thrown = [], ended = [];
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'record.stop') { reply('resolve', {path: '/sdcard/v.mp4', durationMillis: 5000, width: 1080, height: 2400, sizeBytes: 10, audio: false}); stops.push(input[0]); return true; }
    if (name === 'record.cancel') { reply('resolve', true); return true; }
    if (name === 'record.status') { reply('resolve', {state: 'recording', durationMillis: 100}); return true; }
  }}, collecting(thrown));
  const stops = [];
  const video = await f.video.record('/sdcard/v.mp4', {onStop: info => { ended.push(info); throw new Error('onStop broke'); }});
  assert(Object.isFrozen(video)); assert.deepEqual(Object.keys(video), ['id', 'path', 'stop', 'cancel', 'status', 'capture']);
  const record = f.started('video.record')[0];
  assert.deepEqual(record.args[2], ['/sdcard/v.mp4', {onStop: {__autojs6Callback: true}}]);
  assert.equal((await video.status()).state, 'recording');
  const picture = await video.capture();
  assert(Object.isFrozen(picture)); assert.equal(picture.width, 1080);
  assert.equal((await video.stop()).durationMillis, 5000);
  assert.deepEqual(stops, [video.id]);
  assert.deepEqual(f.started('record.capture')[0].args[2], [video.id]);
  assert.equal(ended.length, 0, 'onStop waits for the event');
  f.send(record.args[0], record.id, 'event', {path: '/sdcard/v.mp4', durationMillis: 5000});
  await until(() => ended.length === 1, 'onStop');
  assert.deepEqual(ended, [{path: '/sdcard/v.mp4', durationMillis: 5000}]);
  assert.deepEqual(thrown, ['onStop broke']);
  const sound = await f.audio.record();
  assert.deepEqual(Object.keys(sound), ['id', 'path', 'stop', 'cancel', 'status']);
  assert.equal(await sound.cancel(), true);
});

test('a failed poll rejects waiting calls and opens a new client', async () => {
  let broken = false;
  const f = fixture({poll: () => { if (broken) { broken = false; throw Object.assign(new Error('binder died'), {code: 'ERR_AUTOJS6_MEDIA_STUDIO_INTERNAL_ERROR'}); } },
    start: ({name}) => { if (name === 'video.toGif') return false; }});
  const waiting = f.video.toGif('/sdcard/v.mp4', {fps: 10});
  await until(() => f.started('video.toGif').length === 1, 'start');
  broken = true;
  await assert.rejects(waiting, {code: 'INTERNAL_ERROR', message: 'binder died'});
  await until(() => f.clients.size === 0, 'old client closed');
  assert.equal(await f.video.isAvailable(), true);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 2);
});

test('a pending onStop keeps the script alive, a recording without onStop lets it end', () => {
  const host = `
    let next = 0, queued = [];
    const push = (id, type, value) => queued.push({id, data: Buffer.from(JSON.stringify({type, value})).toString('base64'), last: true});
    const call = async (module, method, args) => {
      if (method === 'open') return {id: 'client'};
      if (method === 'start') { const id = 'op-' + ++next; push(id, 'resolve', {id: 'rec', path: '/sdcard/v.mp4'}); if (args[1] === 'video.record' && args[2][0]?.onStop) setTimeout(() => push(id, 'event', {path: '/sdcard/v.mp4'}), 400).unref(); return {id}; }
      if (method === 'poll') { const found = queued.filter(x => args[1].includes(x.id)); queued = queued.filter(x => !found.includes(x)); return found; }
      return true;
    };
    const {video} = factory(call);`;
  const directory = path.resolve(__dirname, '../../../build/media-studio-tests'); fs.mkdirSync(directory, {recursive: true});
  const run = (name, body) => {
    const file = path.join(directory, name + '.js');
    fs.writeFileSync(file, facade + ';const factory = __autojs6_create_media_studio;' + host + body);
    return spawnSync(process.execPath, [file], {timeout: 5000, encoding: 'utf8'});
  };
  const idle = run('idle', `video.record().then(() => console.log('recording'));`);
  assert.equal(idle.error, undefined, 'a recording without onStop kept the script alive'); assert.equal(idle.status, 0, idle.stderr); assert.equal(idle.stdout.trim(), 'recording');
  const waiting = run('waiting', `video.record({onStop: info => console.log('stopped ' + info.path)}).then(() => console.log('recording'));`);
  assert.equal(waiting.status, 0, waiting.stderr); assert.equal(waiting.stdout.trim(), 'recording\nstopped /sdcard/v.mp4');
});

test('video and audio are wired into the Node tables, Workers and the capability catalog', () => {
  assert(source.includes('video:Object.keys(__autojs6_create_media_studio(()=>{}).video),'));
  assert(source.includes('audio:Object.keys(__autojs6_create_media_studio(()=>{}).audio),'));
  assert(source.includes('if(createMediaStudio && (methods.video || methods.audio)){'));
  assert(source.includes('message.module==="media_studio" && message.method==="open"'));
  assert(source.includes('__autojs6_create_camera.toString() + ", " + __autojs6_create_media_studio.toString() + ", "'));
  assert.equal(source.split('video: __autojs6_limited_media_studio().video,').length - 1, 2);
  assert.equal(source.split('audio: __autojs6_limited_media_studio().audio,').length - 1, 2);
  assert(source.includes('video: function() { return __autojs6_limited_media_studio().video; },'));
  assert(source.includes('audio: function() { return __autojs6_limited_media_studio().audio; },'));
  const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../app/src/main/assets/nodejs/node-capability-catalog.json'), 'utf8'));
  assert(catalog.bridge.modules.some(x => x.id === 'media_studio'));
  const operations = catalog.bridge.operations.filter(x => x.module === 'media_studio');
  assert.deepEqual(operations.map(x => x.method).sort(), ['cancel', 'close', 'open', 'poll', 'start']);
  assert.deepEqual(operations.find(x => x.method === 'start').requiredCapabilities, ['media']);
  const {video, audio} = factory(() => {});
  for (const [file, members] of [['video', Object.keys(video).concat(Object.keys(video.subtitles))], ['audio', Object.keys(audio)]]) {
    const types = fs.readFileSync(path.join(__dirname, '../../../docs/nodejs/types/autojs6-node/' + file + '.d.ts'), 'utf8');
    for (const member of members) assert(types.includes(member + (member === 'MediaStudioError' ? ':' : '(')) || types.includes(member + ':'), file + '.' + member);
  }
});
