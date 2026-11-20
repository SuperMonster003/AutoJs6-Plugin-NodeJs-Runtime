const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {pathToFileURL} = require('node:url');
const source = fs.readFileSync(path.join(__dirname, '../../../app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
function part(a, z) { const start = source.indexOf(a), end = source.indexOf(z, start); assert(start >= 0 && end > start); return source.slice(start, end); }
const constructor = part('  function __autojs6_worker_constructor(', '  // The worker keeps synchronous metadata');
const modules = part('  function __autojs6_worker_host_modules(', '  async function __autojs6_worker_invoke(');
const preload = part('  function __autojs6_worker_preload(', '  function __autojs6_limited_worker_threads(');
const facade = part('  // Shared XLSX facade', '  // End shared XLSX facade.');
const methods = new Function(facade + ';return Object.keys(__autojs6_create_xlsx(() => {}));')();
const createWorker = new Function('return (' + constructor + ')')();
// Every factory parameter of the preload after createHostModules stays undefined except createXlsx.
const parameters = preload.slice(preload.indexOf('(') + 1, preload.indexOf(')')).split(',').map(x => x.trim());
assert(parameters.includes('createXlsx'));
const fillers = parameters.indexOf('createXlsx') - parameters.indexOf('createHostModules') - 1;
assert(fillers > 0);
const directory = path.resolve(__dirname, '../../../build/worker-xlsx-tests'); fs.mkdirSync(directory, {recursive: true});
const preloadPath = path.join(directory, 'preload.cjs');
fs.writeFileSync(preloadPath, facade + ';(' + preload + ')(require,' + constructor + ',()=>{},' + modules + ',' + Array(fillers).fill('undefined').join(',') + ',__autojs6_create_xlsx);');

test('CJS, ESM and nested Workers read, stream and write through xlsx and close their clients without closing the parent', async () => {
  const clients = new Map([['parent', []]]), starts = []; let next = 0;
  const config = {preloadPath, entryUrl: pathToFileURL(path.join(directory, 'entry.cjs')).href, gatedBuiltins: [], moduleSources: {}, typeScriptSources: {}, resourceLimits: {},
    hostModuleMethods: {xlsx: methods}};
  const send = (client, id, event) => clients.get(client).push({id, data: Buffer.from(JSON.stringify(event)).toString('base64'), last: true});
  const Worker = createWorker(require, () => config, async (module, method, args, options) => {
    assert.equal(module, 'xlsx');
    if (method === 'open') { const id = 'worker-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    if (method === 'cancel') return true;
    if (method === 'start') {
      const id = 'op-' + ++next, [client, name, list] = args;
      starts.push({name, args: list, permissions: options.permissions});
      if (name === 'isAvailable') send(client, id, {type: 'resolve', value: true});
      else if (name === 'read') send(client, id, {type: 'resolve', value: [['when'], [{$d: 86400000}]]});
      else if (name === 'open') send(client, id, {type: 'resolve', value: {id, type: 'Workbook', format: 'xlsx', mode: 'edit'}});
      else if (name === 'workbook.sheet') send(client, id, {type: 'resolve', value: {id, type: 'Sheet', name: 'S', workbook: list[0]}});
      else if (name === 'sheet.eachRow') {
        for (let i = 0; i < 3; i++) send(client, id, {type: 'rows', value: {rows: [[i], [i]], startRow: i * 2 + 1}});
        send(client, id, {type: 'resolve', value: null});
      } else if (name === 'createWriter') send(client, id, {type: 'resolve', value: {id, type: 'Writer', format: 'csv'}});
      else if (name === 'writer.close') {
        send(client, id, {type: 'progress', value: {percent: 100, stage: 'close'}});
        send(client, id, {type: 'resolve', value: {path: '/sdcard/o.csv', rows: 2, sizeBytes: 4}});
      } else if (name === 'renderImage') send(client, id, {type: 'resolve', value: {id: 'image-1', __autojs6ImageHandle: 'image-1', channels: 4, width: 8, height: 4}});
      else send(client, id, {type: 'resolve', value: null});
      return {id};
    }
    if (method === 'poll') { const queued = clients.get(args[0]), found = queued.filter(x => args[1].includes(x.id)); clients.set(args[0], queued.filter(x => !found.includes(x))); return found; }
    throw Error(method);
  });
  const body = "const available=await xlsx.isAvailable(),rows=await xlsx.read('a.xlsx'),seen=[],chunks=[];" +
    "const book=await xlsx.open('a.xlsx'),sheet=await book.sheet('S');for await(const chunk of sheet.eachRow())chunks.push(chunk.startRow+':'+chunk.rows.length);" +
    "await book.close();const writer=await xlsx.createWriterAsync('o.csv');writer.addRow([1]);writer.addRow([2]);" +
    "const written=await writer.closeAsync({onProgress:p=>seen.push(p.percent)});const image=await xlsx.renderImageAsync('a.xlsx',{range:'A1:B2'});" +
    "parentPort.postMessage({available,date:rows[1][0] instanceof Date,chunks,closed:book.isClosed,written:written.rows,seen,frozen:Object.isFrozen(writer)," +
    "image:Object.isFrozen(image)&&image.__autojs6ImageHandle," +
    "error:new xlsx.XlsxError('x','IO_ERROR').toString()});setInterval(()=>{},1000);";
  const cjs = "const {parentPort}=require('node:worker_threads'),xlsx=require('xlsx');(async()=>{" + body + '})();';
  const esm = "import {parentPort} from 'node:worker_threads';import xlsx from 'autojs6:xlsx';" + body;
  const nested = "const {parentPort,Worker}=require('node:worker_threads');const child=new Worker(" + JSON.stringify(cjs) + ",{eval:true});child.on('message',v=>parentPort.postMessage(v));child.on('error',e=>{throw e;});";
  for (const [entry, options] of [[cjs, {eval: true}], [new URL('data:text/javascript,' + encodeURIComponent(esm)), {}], [nested, {eval: true}]]) {
    starts.length = 0;
    const worker = new Worker(entry, {execArgv: [], ...options});
    const result = await new Promise((resolve, reject) => { worker.once('message', resolve); worker.once('error', reject); });
    assert.deepEqual(result, {available: true, date: true, chunks: ['1:2', '3:2', '5:2'], closed: true, written: 2, seen: [100], frozen: true,
      image: 'image-1', error: 'XlsxError [IO_ERROR]: x'});
    assert.deepEqual(starts.map(x => x.name), ['isAvailable', 'read', 'open', 'workbook.sheet', 'sheet.eachRow', 'workbook.close', 'createWriter',
      'writer.addRows', 'writer.close', 'renderImage']);
    assert.deepEqual(starts.find(x => x.name === 'renderImage').permissions, ['files', 'files.write'], 'a render without an output still declares files.write');
    assert.deepEqual(starts.find(x => x.name === 'writer.addRows').args.slice(1), [[[1], [2]]]);
    assert.deepEqual(starts.find(x => x.name === 'writer.close').permissions, ['files', 'files.write']);
    assert.deepEqual(starts.find(x => x.name === 'read').permissions, ['files']);
    await worker.terminate();
    for (let n = 0; n < 100 && clients.size !== 1; n++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.deepEqual([...clients.keys()], ['parent']);
  }
});
