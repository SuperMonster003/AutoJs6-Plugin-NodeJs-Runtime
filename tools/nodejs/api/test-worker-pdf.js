const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const {pathToFileURL} = require('node:url');
const source = fs.readFileSync(path.join(__dirname, '../../../app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
function part(a, z) { const start = source.indexOf(a), end = source.indexOf(z, start); assert(start >= 0 && end > start); return source.slice(start, end); }
const constructor = part('  function __autojs6_worker_constructor(', '  // The worker keeps synchronous metadata');
const modules = part('  function __autojs6_worker_host_modules(', '  async function __autojs6_worker_invoke(');
const preload = part('  function __autojs6_worker_preload(', '  function __autojs6_limited_worker_threads(');
const facade = part('  // Shared PDF facade', '  // End shared PDF facade.');
const methods = new Function(facade + ';return Object.keys(__autojs6_create_pdf(() => {}));')();
const createWorker = new Function('return (' + constructor + ')')();
// Every factory parameter of the preload after createHostModules stays undefined except createPdf (later ones are omitted).
const parameters = preload.slice(preload.indexOf('(') + 1, preload.indexOf(')')).split(',').map(x => x.trim());
assert(parameters.includes('createPdf'));
const fillers = parameters.indexOf('createPdf') - parameters.indexOf('createHostModules') - 1;
assert(fillers > 0);
const directory = path.resolve(__dirname, '../../../build/worker-pdf-tests'); fs.mkdirSync(directory, {recursive: true});
const preloadPath = path.join(directory, 'preload.cjs');
fs.writeFileSync(preloadPath, facade + ';(' + preload + ')(require,' + constructor + ',()=>{},' + modules + ',' + Array(fillers).fill('undefined').join(',') + ',__autojs6_create_pdf);');

test('CJS, ESM and nested Workers read and render through pdf and close their clients without closing the parent', async () => {
  const clients = new Map([['parent', []]]), starts = [], cancels = []; let next = 0;
  const config = {preloadPath, entryUrl: pathToFileURL(path.join(directory, 'entry.cjs')).href, gatedBuiltins: [], moduleSources: {}, typeScriptSources: {}, resourceLimits: {},
    hostModuleMethods: {pdf: methods}};
  const send = (client, id, event) => clients.get(client).push({id, data: Buffer.from(JSON.stringify(event)).toString('base64'), last: true});
  const Worker = createWorker(require, () => config, async (module, method, args, options) => {
    assert.equal(module, 'pdf');
    if (method === 'open') { const id = 'worker-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    if (method === 'start') {
      const id = 'op-' + ++next, [client, name, list] = args;
      starts.push({name, args: list, permissions: options.permissions});
      if (name === 'isAvailable') send(client, id, {type: 'resolve', value: true});
      else if (name === 'info') send(client, id, {type: 'resolve', value: {pageCount: 2, pages: [], encrypted: false}});
      else if (name === 'text') {
        send(client, id, {type: 'progress', value: {opId: 3, percent: 50, stage: 'text', current: 1, total: 2}});
        send(client, id, {type: 'resolve', value: {texts: ['a', 'b'], pages: [1, 2], sources: ['text', 'text']}});
      } else if (name === 'render') send(client, id, {type: 'resolve', value: {base64: 'iVBORw0K', width: 4, height: 6, format: 'png', sizeBytes: 6}});
      else if (name === 'open') send(client, id, {type: 'resolve', value: {id, path: '/sdcard/a.pdf', pageCount: 2}});
      else if (name !== 'search') send(client, id, {type: 'resolve', value: null}); // A search never answers: its timeout ends it.
      return {id};
    }
    if (method === 'cancel') { cancels.push(args[1]); return true; }
    if (method === 'poll') { const queued = clients.get(args[0]), found = queued.filter(x => args[1].includes(x.id)); clients.set(args[0], queued.filter(x => !found.includes(x))); return found; }
    throw Error(method);
  });
  const body = "const available=await pdf.isAvailable(),info=await pdf.info('a.pdf'),seen=[];" +
    "const text=await pdf.textAsync('a.pdf',{pages:'1-2',signal:new AbortController().signal,timeoutMs:60000,onProgress:p=>seen.push(p.percent)});" +
    "const aborted=await pdf.info('a.pdf',{signal:AbortSignal.abort('w')}).then(()=>'resolved',e=>e.code+' '+e.cause);" +
    "const shot=await pdf.render('a.pdf',1,{encoding:'base64'}),doc=await pdf.open('a.pdf');doc.close();" +
    "const timed=await pdf.search('a.pdf','x',{timeoutMs:20}).then(()=>'resolved',e=>e.code+' '+e.cause.name);" +
    "await pdf.makeSearchable('a.pdf','b.pdf',{ocrDpi:200});await pdf.fillFormAsync('a.pdf',{signal:'on'});" +
    "parentPort.postMessage({available,pages:info.pageCount,texts:text.texts,seen,aborted,timed,base64:shot.base64,frozen:Object.isFrozen(doc),closed:doc.isClosed,error:new pdf.PdfError('x','IO_ERROR').toString()});setInterval(()=>{},1000);";
  const cjs = "const {parentPort}=require('node:worker_threads'),pdf=require('pdf');(async()=>{" + body + '})();';
  const esm = "import {parentPort} from 'node:worker_threads';import pdf from 'autojs6:pdf';" + body;
  const nested = "const {parentPort,Worker}=require('node:worker_threads');const child=new Worker(" + JSON.stringify(cjs) + ",{eval:true});child.on('message',v=>parentPort.postMessage(v));child.on('error',e=>{throw e;});";
  for (const [entry, options] of [[cjs, {eval: true}], [new URL('data:text/javascript,' + encodeURIComponent(esm)), {}], [nested, {eval: true}]]) {
    starts.length = 0; cancels.length = 0;
    const worker = new Worker(entry, {execArgv: [], ...options});
    const result = await new Promise((resolve, reject) => { worker.once('message', resolve); worker.once('error', reject); });
    assert.deepEqual(result, {available: true, pages: 2, texts: ['a', 'b'], seen: [50], aborted: 'CANCELLED w', timed: 'CANCELLED TimeoutError', base64: 'iVBORw0K', frozen: true, closed: true,
      error: 'PdfError [IO_ERROR]: x'});
    assert.deepEqual(starts.slice(0, 5), [
      {name: 'isAvailable', args: [], permissions: ['files']},
      {name: 'info', args: ['a.pdf'], permissions: ['files']},
      {name: 'text', args: ['a.pdf', {pages: '1-2'}], permissions: ['files']},
      {name: 'render', args: ['a.pdf', 1, {encoding: 'base64'}], permissions: ['files']},
      {name: 'open', args: ['a.pdf'], permissions: ['files']},
    ]);
    // The timeout of the search took timeoutMs off its options and cancelled it on the host.
    const search = starts.find(x => x.name === 'search');
    assert.deepEqual(search.args, ['a.pdf', 'x', {}]);
    // Contract version 2 (P6.10): makeSearchable also declares ocr, a fillForm field called signal stays a field.
    assert.deepEqual(starts.find(x => x.name === 'makeSearchable'), {name: 'makeSearchable', args: ['a.pdf', 'b.pdf', {ocrDpi: 200}], permissions: ['files', 'files.write', 'ocr']});
    assert.deepEqual(starts.find(x => x.name === 'fillForm'), {name: 'fillForm', args: ['a.pdf', {signal: 'on'}], permissions: ['files', 'files.write']});
    for (let n = 0; n < 100 && !cancels.length; n++) await new Promise(resolve => setTimeout(resolve, 10));
    const cancelled = cancels.length;
    await worker.terminate();
    assert.equal(cancelled, 1);
    for (let n = 0; n < 100 && clients.size !== 1; n++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.deepEqual([...clients.keys()], ['parent']);
  }
});
