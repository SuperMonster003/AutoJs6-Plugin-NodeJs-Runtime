const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {pathToFileURL} = require('node:url');
const source = fs.readFileSync(path.join(__dirname, '../../../app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
function part(a, z) { const start = source.indexOf(a), end = source.indexOf(z, start); assert(start >= 0 && end > start); return source.slice(start, end); }
const constructor = part('  function __autojs6_worker_constructor(', '  // The worker keeps synchronous metadata');
const modules = part('  function __autojs6_worker_host_modules(', '  async function __autojs6_worker_invoke(');
const preload = part('  function __autojs6_worker_preload(', '  function __autojs6_limited_worker_threads(');
const facade = part('  // Shared media studio facade', '  // End shared media studio facade.');
const methodsOf = new Function(facade + '\nconst studio = __autojs6_create_media_studio(() => {}); return {video: Object.keys(studio.video), audio: Object.keys(studio.audio)};')();
const createWorker = new Function('return (' + constructor + ')')();
// Every factory parameter of the preload after createHostModules stays undefined except createMediaStudio (later ones are omitted).
const parameters = preload.slice(preload.indexOf('(') + 1, preload.indexOf(')')).split(',').map(x => x.trim());
assert(parameters.includes('createMediaStudio'));
const fillers = parameters.indexOf('createMediaStudio') - parameters.indexOf('createHostModules') - 1;
assert(fillers > 0);
const directory = path.resolve(__dirname, '../../../build/worker-media-studio-tests'); fs.mkdirSync(directory, {recursive: true});
const preloadPath = path.join(directory, 'preload.cjs');
fs.writeFileSync(preloadPath, facade + `\n(${preload})(require,${constructor},()=>{},${modules},${Array(fillers).fill('undefined').join(',')},__autojs6_create_media_studio);`);

test('CJS, ESM and nested Workers record and process through video / audio and close their clients without closing the parent', async () => {
  const clients = new Map([['parent', []]]), starts = []; let next = 0;
  const config = {preloadPath, entryUrl: pathToFileURL(path.join(directory, 'entry.cjs')).href, gatedBuiltins: [], moduleSources: {}, typeScriptSources: {}, resourceLimits: {},
    hostModuleMethods: methodsOf};
  const send = (client, id, event) => clients.get(client).push({id, data: Buffer.from(JSON.stringify(event)).toString('base64'), last: true});
  const Worker = createWorker(require, () => config, async (module, method, args, options) => {
    assert.equal(module, 'media_studio');
    if (method === 'open') { const id = 'worker-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    if (method === 'start') {
      const id = 'op-' + ++next, [client, name, list] = args;
      starts.push({name, permissions: options.permissions});
      if (name === 'video.record') send(client, id, {type: 'resolve', value: {id: 'rec-' + id, path: '/sdcard/Movies/a.mp4'}});
      else if (name === 'record.stop') send(client, id, {type: 'resolve', value: {id: list[0], path: '/sdcard/Movies/a.mp4', reason: 'script', durationMillis: 5000}});
      else if (name === 'audio.trim') {
        send(client, id, {type: 'progress', value: {percent: 50, stage: 'encode', etaMillis: 10, taskId: 7}});
        send(client, id, {type: 'resolve', value: {path: '/sdcard/Music/b.m4a', taskId: 7}});
      } else send(client, id, {type: 'resolve', value: true});
      return {id};
    }
    if (method === 'poll') { const queued = clients.get(args[0]), found = queued.filter(x => args[1].includes(x.id)); clients.set(args[0], queued.filter(x => !found.includes(x))); return found; }
    throw Error(method);
  });
  const body = "const available=await video.isAvailable(),rec=await video.record(null,{audio:'none'}),info=await rec.stop(),seen=[];" +
    "const trimmed=await audio.trim('/sdcard/Music/a.m4a',{start:0,end:1000,onProgress:p=>seen.push(p.percent)});" +
    "parentPort.postMessage({available,frozen:Object.isFrozen(rec),info:info.durationMillis,trimmed:trimmed.path,seen,shared:video.MediaStudioError===audio.MediaStudioError});setInterval(()=>{},1000);";
  const cjs = "const {parentPort}=require('node:worker_threads'),video=require('video'),audio=require('audio');(async()=>{" + body + '})();';
  const esm = "import {parentPort} from 'node:worker_threads';import video from 'autojs6:video';import audio from 'autojs6:audio';" + body;
  const nested = "const {parentPort,Worker}=require('node:worker_threads');const child=new Worker(" + JSON.stringify(cjs) + ",{eval:true});child.on('message',v=>parentPort.postMessage(v));child.on('error',e=>{throw e;});";
  for (const [entry, options] of [[cjs, {eval: true}], [new URL('data:text/javascript,' + encodeURIComponent(esm)), {}], [nested, {eval: true}]]) {
    starts.length = 0;
    const worker = new Worker(entry, {execArgv: [], ...options});
    const result = await new Promise((resolve, reject) => { worker.once('message', resolve); worker.once('error', reject); });
    assert.deepEqual(result, {available: true, frozen: true, info: 5000, trimmed: '/sdcard/Music/b.m4a', seen: [50], shared: true});
    assert.deepEqual(starts, [
      {name: 'video.isAvailable', permissions: []},
      {name: 'video.record', permissions: ['screen_capture']},
      {name: 'record.stop', permissions: []},
      {name: 'audio.trim', permissions: ['media']},
    ]);
    await worker.terminate();
    for (let n = 0; n < 100 && clients.size !== 1; n++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.deepEqual([...clients.keys()], ['parent']);
  }
});
