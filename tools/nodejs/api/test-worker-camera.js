const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {pathToFileURL} = require('node:url');
const source = fs.readFileSync(path.join(__dirname, '../../../app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
function part(a, z) { const start = source.indexOf(a), end = source.indexOf(z, start); assert(start >= 0 && end > start); return source.slice(start, end); }
const constructor = part('  function __autojs6_worker_constructor(', '  // The worker keeps synchronous metadata');
const modules = part('  function __autojs6_worker_host_modules(', '  async function __autojs6_worker_invoke(');
const preload = part('  function __autojs6_worker_preload(', '  function __autojs6_limited_worker_threads(');
const facade = part('  // Shared camera facade', '  // End shared camera facade.');
const createWorker = new Function('return (' + constructor + ')')();
// Every factory parameter of the preload after createHostModules stays undefined except createCamera.
const parameters = preload.slice(preload.indexOf('(') + 1, preload.indexOf(')')).split(',').map(x => x.trim());
const fillers = parameters.indexOf('createCamera') - parameters.indexOf('createHostModules') - 1;
assert(fillers > 0);
const directory = path.resolve(__dirname, '../../../build/worker-camera-tests'); fs.mkdirSync(directory, {recursive: true});
const preloadPath = path.join(directory, 'preload.cjs');
fs.writeFileSync(preloadPath, facade + `\n(${preload})(require,${constructor},()=>{},${modules},${Array(fillers).fill('undefined').join(',')},__autojs6_create_camera);`);

test('CJS, ESM and nested Workers pull camera frames and close their clients without closing the parent', async () => {
  const clients = new Map([['parent', []]]), recycled = [], frames = new Map(); let next = 0;
  const config = {preloadPath, entryUrl: pathToFileURL(path.join(directory, 'entry.cjs')).href, gatedBuiltins: [], moduleSources: {}, typeScriptSources: {}, resourceLimits: {},
    hostModuleMethods: {camera: ['CameraError', 'isAvailable', 'capabilities', 'list', 'requestPermission', 'capture', 'captureAsync', 'open', 'recycle']}};
  const reply = (client, id, value) => clients.get(client).push({id, data: Buffer.from(JSON.stringify({type: 'resolve', value})).toString('base64'), last: true});
  const Worker = createWorker(require, () => config, async (module, method, args, options) => {
    // Q33 (a): frames and pictures go back through camera.recycle under the camera grant, never through images.
    assert.equal(module, 'camera'); assert.deepEqual(options.permissions, ['camera']);
    if (method === 'recycle') { assert.equal(args.length, 1); recycled.push(args[0].id); return true; }
    if (method === 'open') { const id = 'worker-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    if (method === 'frame') {
      const queue = frames.get(args[0]) || [];
      return queue.length ? queue.shift() : null;
    }
    if (method === 'start') {
      const id = 'op-' + ++next, [client, name] = args;
      if (name === 'openSession') {
        frames.set(id, [1, 2, 3].map(seq => ({image: {id: 'image-' + id + '-' + seq, __autojs6ImageHandle: true, width: 640, height: 480}, meta: {seq, dropped: 0}})));
        reply(client, id, {id, holder: client});
      } else reply(client, id, name === 'isAvailable' ? client : name === 'session.capture' ? {id: 'picture-' + id, __autojs6ImageHandle: true, width: 4000, height: 3000} : true);
      return {id};
    }
    if (method === 'poll') { const queued = clients.get(args[0]), found = queued.filter(x => args[1].includes(x.id)); clients.set(args[0], queued.filter(x => !found.includes(x))); return found; }
    throw Error(method);
  });
  const body = "const client=await camera.isAvailable(),session=await camera.open({resolution:'640x480'}),seen=[];" +
    "await new Promise(resolve=>session.analyze((image,meta)=>{seen.push(image.width+':'+meta.seq);if(seen.length===3)resolve();}));" +
    "await session.stopAnalysis();const picture=await session.capture(),freed=await camera.recycle(picture);" +
    "parentPort.postMessage({client,holder:session.holder,seen,picture:picture.id,freed});setInterval(()=>{},1000);";
  const cjs = "const {parentPort}=require('node:worker_threads'),camera=require('camera');(async()=>{" + body + '})();';
  const esm = "import {parentPort} from 'node:worker_threads';import camera from 'autojs6:camera';" + body;
  const nested = "const {parentPort,Worker}=require('node:worker_threads');const child=new Worker(" + JSON.stringify(cjs) + ",{eval:true});child.on('message',v=>parentPort.postMessage(v));child.on('error',e=>{throw e;});";
  for (const [entry, options] of [[cjs, {eval: true}], [new URL('data:text/javascript,' + encodeURIComponent(esm)), {}], [nested, {eval: true}]]) {
    recycled.length = 0;
    const worker = new Worker(entry, {execArgv: [], ...options});
    const result = await new Promise((resolve, reject) => { worker.once('message', resolve); worker.once('error', reject); });
    assert.deepEqual(result.seen, ['640:1', '640:2', '640:3']); assert.equal(result.holder, result.client);
    assert(clients.has(result.client)); assert.equal(result.freed, true);
    for (let n = 0; n < 100 && recycled.length !== 4; n++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(recycled.length, 4, 'the Worker recycles its three frames and its picture through camera.recycle');
    assert.equal(recycled.filter(id => id.startsWith('image-')).length, 3); assert(recycled.includes(result.picture));
    await worker.terminate();
    for (let n = 0; n < 100 && clients.size !== 1; n++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.deepEqual([...clients.keys()], ['parent']);
  }
});
