const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), {spawnSync} = require('node:child_process');
const root = path.join(__dirname, '../../..');
const source = fs.readFileSync(path.join(root, 'app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
const facade = source.slice(source.indexOf('  // Shared PDF facade'), source.indexOf('  // End shared PDF facade.'));
const factory = new Function(facade + ';return __autojs6_create_pdf;')();
// Listeners run from the poll and rethrow from a timer; this copy collects what they throw instead.
const collecting = thrown => new Function('setTimeout', facade + ';return __autojs6_create_pdf;')((task, ms) =>
  setTimeout(() => { try { task(); } catch (error) { thrown.push(error.message); } }, ms));
const NL = String.fromCharCode(10);

// The host operation table (AutoJs6 RuntimePdfBridge, 3-Paper PDF P1.5, contract version 2 since P6.10) and the capability
// rule of PdfScriptCapabilities.requiredFor; a checkout of the host next to this repository is compared with them below.
const VERSION_2_METHODS = ['forms', 'fillForm', 'watermark', 'stamp', 'addTextLayer', 'compress', 'setInfo', 'setOutline', 'makeSearchable'];
const VERSION_2_WRITES = VERSION_2_METHODS.filter(name => name !== 'forms');
const TABLE_METHODS = ['info', 'text', 'outline', 'search', 'renderToFile', 'images', 'extractImages', 'merge', 'split', 'extract',
  'delete', 'reorder', 'rotate', 'fromImages', 'fromText', 'fromHtml', 'encrypt', 'decrypt', ...VERSION_2_METHODS];
const MODULE_METHODS = [...TABLE_METHODS, 'render', 'open', 'view', 'isAvailable'];
const DOCUMENT_METHODS = ['info', 'pageCount', 'pageSize', 'text', 'outline', 'search', 'render', 'renderToFile', 'images', 'extractImages', 'save',
  ...VERSION_2_METHODS, 'close'];
const VIEW_METHODS = ['goTo', 'state', 'close'];
const MODULE_WRITES = ['renderToFile', 'extractImages', 'merge', 'split', 'extract', 'delete', 'reorder', 'rotate', 'fromImages', 'fromText', 'fromHtml',
  'encrypt', 'decrypt', ...VERSION_2_WRITES];
const DOCUMENT_WRITES = ['renderToFile', 'extractImages', 'save', ...VERSION_2_WRITES];
const EXPORTS = ['PdfError', ...['isAvailable', 'info', 'text', 'outline', 'search', 'render', 'renderToFile', 'images', 'extractImages', 'merge',
  'split', 'extract', 'delete', 'reorder', 'rotate', 'fromImages', 'fromText', 'fromHtml', 'encrypt', 'decrypt', ...VERSION_2_METHODS, 'open', 'view']
  .flatMap(name => [name, name + 'Async'])];
const DOCUMENT_MEMBERS = ['path', 'pageCount', 'isClosed', ...['info', 'pageSize', 'text', 'outline', 'search', 'render', 'renderToFile', 'images',
  'extractImages', 'save', ...VERSION_2_METHODS].flatMap(name => [name, name + 'Async']), 'close', 'toString'];
const SESSION_MEMBERS = ['path', 'page', 'pageCount', 'isClosed', 'reason', 'addListener', 'on', 'once', 'removeListener', 'off',
  'removeAllListeners', 'listenerCount', 'goTo', 'state', 'close', 'toString'];
function requiredFor(operation, options) {
  const [owner, name] = operation.includes('.') ? operation.split('.') : ['pdf', operation];
  if (owner === 'view' || name === 'view') return ['files', 'ui'];
  const result = ['files'];
  if ((owner === 'pdf' ? MODULE_WRITES : DOCUMENT_WRITES).includes(name)) result.push('files.write');
  if (name === 'render' && options?.encoding !== 'base64') result.push('files.write');
  if (name === 'text' && (options?.ocr === true || options?.ocr === 'always') || name === 'makeSearchable') result.push('ocr');
  return result;
}

// A host pdf bridge: an operation client whose events come back in 23-byte fragments. hook.start sees a started operation
// ({name, input, id, reply}); answering a boolean means it replied itself (false: the operation stays pending).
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
    assert.equal(module, 'pdf'); assert.equal(options.timeoutMs, 10000);
    if (method === 'open') { const id = 'client-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    assert(clients.has(args[0]), 'closed client');
    if (method === 'cancel') { const queue = clients.get(args[0]); clients.set(args[0], queue.filter(x => x.id !== args[1])); return true; }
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
    if (hook.start && typeof await hook.start({client, name, input, id, reply}) === 'boolean') return {id};
    if (name === 'isAvailable') reply('resolve', true);
    else if (name === 'open') reply('resolve', {id, path: '/sdcard/Documents/' + input[0], pageCount: 3});
    else if (name === 'view') reply('resolve', {id, path: '/sdcard/Documents/' + input[0]});
    else if (name === 'text' || name === 'document.text') reply('resolve', {texts: ['one', 'two'], pages: [1, 2], sources: ['text', 'ocr']});
    else if (name === 'render' || name === 'document.render') {
      const options = input[2] || {};
      reply('resolve', options.encoding === 'base64' ? {base64: 'iVBORw0K', width: 10, height: 20, format: 'png', sizeBytes: 6}
        : {path: options.output || '/sdcard/.pdf-render/a-render-p1.png', width: 10, height: 20, format: 'png', sizeBytes: 6});
    } else if (name === 'view.state') reply('resolve', {page: 2, pageCount: 3, zoom: 1.5, token: 't', visible: true});
    else if (name === 'view.goTo' || name === 'document.close') reply('resolve', null);
    else if (name === 'view.close') {
      // The viewer plugin answers a close with its close event on the view operation (RuntimePdfBridge.Viewer.onClosed).
      reply('resolve', null); send(client, input[0], 'event', {type: 'close', reason: input[1]?.finish ? 'finished' : 'host'});
    }
    else reply('resolve', {path: '/sdcard/out-' + id + '.pdf', pageCount: 1, sizeBytes: 2048, warnings: []});
    return {id};
  };
  const pdf = create(native);
  return {pdf, clients, calls, send,
    started: name => calls.filter(x => x.method === 'start' && x.args[1] === name),
    cancels: () => calls.filter(x => x.method === 'cancel').map(x => x.args[1])};
}
const until = async (condition, label) => {
  for (let n = 0; n < 400; n++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); }
  assert.fail('timed out waiting for ' + label);
};
const tick = () => new Promise(resolve => setTimeout(resolve, 20));

test('pdf lists the 63 Rhino exports of the host operation table, frozen, with Rhino PdfError', () => {
  const {pdf} = fixture();
  assert.deepEqual(Object.keys(pdf), EXPORTS);
  assert.equal(EXPORTS.length, 63);
  assert.deepEqual(MODULE_METHODS.flatMap(name => [name, name + 'Async']).sort(), EXPORTS.filter(name => name !== 'PdfError').sort());
  assert(Object.isFrozen(pdf));
  assert.equal(pdf.text.name, 'text'); assert.equal(pdf.deleteAsync.name, 'deleteAsync');
  const error = new pdf.PdfError('page 9 of 3', 'PAGE_OUT_OF_RANGE', 'java.lang.IndexOutOfBoundsException');
  assert(error instanceof Error); assert(error instanceof pdf.PdfError);
  assert.equal(error.name, 'PdfError'); assert.equal(error.constructor, pdf.PdfError);
  assert.equal(String(error), 'PdfError [PAGE_OUT_OF_RANGE]: page 9 of 3');
  assert.deepEqual(Object.keys(error), ['code']);
  assert.equal(error.cause, 'java.lang.IndexOutOfBoundsException');
  assert.equal(Object.getOwnPropertyDescriptor(error, 'cause').enumerable, false);
  assert.equal(Object.getOwnPropertyDescriptor(error, 'message').enumerable, false);
  const plain = pdf.PdfError('x');
  assert(plain instanceof pdf.PdfError); assert.equal(plain.code, 'INTERNAL'); assert.equal('cause' in plain, false);
  assert.equal(String(pdf.PdfError(null, null)), 'PdfError [INTERNAL]: ');
});

test('a call starts the host operation of its Rhino name with JSON arguments and answers the bridge shapes', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name !== 'text') return;
    for (const [current, total] of [[1, 2], [2, 2]]) reply('progress', {opId: 'x', percent: current * 50, stage: 'text', current, total});
    reply('resolve', {texts: ['第一页 one', ''], pages: [1, 2], sources: ['text', 'ocr']});
  }});
  const seen = [];
  const texts = await f.pdf.text('a.pdf', {pages: '1-2', onProgress: value => seen.push(value.percent + ':' + value.stage + ':' + value.current + '/' + value.total)});
  assert.deepEqual(texts, {texts: ['第一页 one', ''], pages: [1, 2], sources: ['text', 'ocr']});
  assert.deepEqual(seen, ['50:text:1/2', '100:text:2/2']);
  assert.deepEqual(f.started('text')[0].args[2], ['a.pdf', {pages: '1-2'}]);
  await f.pdf.textAsync('a.pdf', null);
  assert.deepEqual(f.started('text')[1].args[2], ['a.pdf', null], 'the Async twin starts the same operation');
  assert.deepEqual(await f.pdf.render('a.pdf', 1, {encoding: 'base64', dpi: 72}), {base64: 'iVBORw0K', width: 10, height: 20, format: 'png', sizeBytes: 6});
  assert.deepEqual(await f.pdf.renderAsync('a.pdf', 1), {path: '/sdcard/.pdf-render/a-render-p1.png', width: 10, height: 20, format: 'png', sizeBytes: 6});
  assert.equal((await f.pdf.render('a.pdf', 2, {output: 'p2.png'})).path, 'p2.png');
  assert.equal(await f.pdf.isAvailable(), true);
  assert.equal((await f.pdf.merge(['a.pdf', 'b.pdf'], 'ab.pdf', {outline: 'keep', passwords: [null, 'b']})).sizeBytes, 2048);
  assert.deepEqual(f.started('merge')[0].args[2], [['a.pdf', 'b.pdf'], 'ab.pdf', {outline: 'keep', passwords: [null, 'b']}]);
  await f.pdf.search('a.pdf', 'word', undefined);
  assert.deepEqual(f.started('search')[0].args[2], ['a.pdf', 'word']);
  await f.pdf.extract('a.pdf', 'b.pdf', undefined, {password: 'p'});
  assert.deepEqual(f.started('extract')[0].args[2], ['a.pdf', 'b.pdf', null, {password: 'p'}]);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 1, 'one client for the execution');
});

test('outline answers the Rhino outline array with a hidden read-only truncated (Q270 (b), Q280), module and document, sync and Async', async () => {
  const items = [{title: 'One', page: 1, level: 0, children: [{title: 'One.A', page: null, level: 1, children: []}]},
    {title: 'Two', page: 9, level: 0, children: []}];
  let answer = {items, truncated: true};
  const f = fixture({start: ({name, reply}) => {
    if (name !== 'outline' && name !== 'document.outline') return;
    reply('resolve', answer); return true;
  }});
  // Cut by the plugin's answer budget: the array a script used before, plus truncated true that nothing enumerates.
  const cut = await f.pdf.outline('a.pdf');
  assert(Array.isArray(cut));
  assert.deepEqual(cut, items);
  assert.equal(cut.truncated, true);
  assert.deepEqual(Object.getOwnPropertyDescriptor(cut, 'truncated'), {value: true, writable: false, enumerable: false, configurable: true});
  assert.deepEqual(Object.keys(cut), ['0', '1']);
  const keys = []; for (const key in cut) keys.push(key);
  assert.deepEqual(keys, ['0', '1']);
  assert.equal(JSON.stringify(cut), JSON.stringify(items));
  cut.truncated = false;
  assert.equal(cut.truncated, true, 'read-only');
  assert.equal(cut.concat([]).truncated, undefined, 'a new array does not carry it');
  assert.equal(cut.slice(0).truncated, undefined);
  assert.equal(JSON.parse(JSON.stringify(cut)).truncated, undefined);
  assert.deepEqual(f.started('outline')[0].args[2], ['a.pdf']);
  // Whole: the same array with truncated false.
  answer = {items, truncated: false};
  const whole = await f.pdf.outlineAsync('a.pdf', {password: 'p'});
  assert.deepEqual(whole, items);
  assert.equal(whole.truncated, false);
  assert.equal(JSON.stringify(whole), JSON.stringify(items));
  assert.deepEqual(f.started('outline')[1].args[2], ['a.pdf', {password: 'p'}]);
  // PdfDocument.outline and outlineAsync answer the same shape.
  const doc = await f.pdf.open('a.pdf');
  answer = {items, truncated: true};
  const documentCut = await doc.outline();
  assert.deepEqual(documentCut, items);
  assert.equal(documentCut.truncated, true);
  answer = {items: [], truncated: false};
  const none = await doc.outlineAsync();
  assert.deepEqual(none, []);
  assert.equal(none.truncated, false);
  assert.equal(f.started('document.outline').length, 2);
  // An array answer (a host before Q280) passes as it is.
  answer = items;
  const plain = await f.pdf.outline('a.pdf');
  assert.deepEqual(plain, items);
  assert.equal('truncated' in plain, false);
  await doc.close();
});

test('each call declares the capabilities of PdfScriptCapabilities.requiredFor', async () => {
  const f = fixture();
  // A viewer left open keeps the test process alive, so the sessions of view / viewAsync are closed.
  const declared = async (promise, name) => {
    const value = await promise, calls = f.started(name), permissions = calls[calls.length - 1].options.permissions;
    if (name === 'view') await value.close();
    return permissions;
  };
  const args = {isAvailable: [], info: ['a.pdf'], text: ['a.pdf'], outline: ['a.pdf'], search: ['a.pdf', 'k'], render: ['a.pdf', 1],
    renderToFile: ['a.pdf', 1, 'a.png'], images: ['a.pdf'], extractImages: ['a.pdf', 'dir'], merge: [['a.pdf'], 'b.pdf'], split: ['a.pdf', 'dir', {every: 1}],
    extract: ['a.pdf', 'b.pdf', '1'], delete: ['a.pdf', 'b.pdf', '1'], reorder: ['a.pdf', 'b.pdf', [1]], rotate: ['a.pdf', 'b.pdf', 90],
    fromImages: [['a.png'], 'b.pdf'], fromText: ['text', 'b.pdf'], fromHtml: ['<p>x</p>', 'b.pdf'], encrypt: ['a.pdf', 'b.pdf', {userPassword: 'u'}],
    decrypt: ['a.pdf', 'b.pdf'], open: ['a.pdf'], view: ['a.pdf'],
    forms: ['a.pdf'], fillForm: ['a.pdf', 'b.pdf', {name: 'x'}], watermark: ['a.pdf', 'b.pdf', {text: 'W'}], stamp: ['a.pdf', {pageNumbers: true}],
    addTextLayer: ['a.pdf', 'b.pdf', []], compress: ['a.pdf'], setInfo: ['a.pdf', 'b.pdf', {title: 't'}], setOutline: ['a.pdf', 'b.pdf', null],
    makeSearchable: ['a.pdf', 'b.pdf', {ocrDpi: 200}]};
  for (const name of MODULE_METHODS) {
    assert.deepEqual(await declared(f.pdf[name](...args[name]), name), requiredFor(name), name);
    assert.deepEqual(await declared(f.pdf[name + 'Async'](...args[name]), name), requiredFor(name), name + 'Async');
  }
  for (const ocr of [true, 'always']) assert.deepEqual(await declared(f.pdf.text('a.pdf', {ocr}), 'text'), ['files', 'ocr']);
  for (const ocr of [false, null, 'missing']) assert.deepEqual(await declared(f.pdf.text('a.pdf', {ocr}), 'text'), ['files']);
  assert.deepEqual(await declared(f.pdf.render('a.pdf', 1, {encoding: 'base64'}), 'render'), ['files']);
  assert.deepEqual(await declared(f.pdf.render('a.pdf', 1, {output: 'a.png'}), 'render'), ['files', 'files.write']);
  const document = await f.pdf.open('a.pdf');
  const documentArgs = {info: [], pageSize: [1], text: [], outline: [], search: ['k'], render: [1], renderToFile: [1, 'a.png'], images: [],
    extractImages: ['dir'], save: ['b.pdf'], forms: [], fillForm: [{name: 'x'}], watermark: ['b.pdf', {image: 'w.png'}], stamp: [{footer: 'f'}],
    addTextLayer: [[]], compress: ['b.pdf', {preset: 'high'}], setInfo: [{author: null}], setOutline: [[]], makeSearchable: []};
  for (const name of Object.keys(documentArgs)) {
    assert.deepEqual(await declared(document[name](...documentArgs[name]), 'document.' + name), requiredFor('document.' + name), 'PdfDocument.' + name);
  }
  assert.deepEqual(await declared(document.text({ocr: 'always'}), 'document.text'), ['files', 'ocr']);
  assert.deepEqual(await declared(document.text('1-2'), 'document.text'), ['files']);
  assert.deepEqual(await declared(document.render(1, {encoding: 'base64'}), 'document.render'), ['files']);
  await document.close();
  assert.deepEqual(f.started('document.close')[0].options.permissions, ['files']);
  const session = await f.pdf.view('a.pdf');
  assert.deepEqual(await declared(session.goTo(2), 'view.goTo'), ['files', 'ui']);
  assert.deepEqual(await declared(session.state(), 'view.state'), ['files', 'ui']);
  assert.deepEqual(await declared(session.close(), 'view.close'), ['files', 'ui']);
  assert(f.calls.filter(x => x.method !== 'start').every(x => x.options.permissions.length === 0), 'client calls declare nothing');
});

test('the methods of contract version 2 (3-Paper PDF 1.1.0) start their Rhino operations; the fillForm values stay fields', async () => {
  const field = {name: 'signal', type: 'text', value: 'on', defaultValue: null, label: null, readOnly: false, required: false, page: 1,
    rect: [10, 20, 110, 40], widgets: [{page: 1, rect: [10, 20, 110, 40]}], multiline: false, password: false, maxLength: null};
  const f = fixture({start: ({name, reply}) => {
    if (name === 'forms' || name === 'document.forms') { reply('resolve', [field]); return true; }
    if (name === 'compress') {
      reply('progress', {opId: 'x', percent: 90, stage: 'verifying', current: 1, total: 1});
      reply('resolve', {path: '/sdcard/c.pdf', pageCount: 3, sizeBytes: 900, warnings: [], sourceBytes: 4000,
        images: {total: 5, recompressed: 3, skipped: 2}, objectStreams: true});
      return true;
    }
    if (name === 'makeSearchable') {
      reply('progress', {opId: 'x', percent: 50, stage: 'ocr', current: 1, total: 2});
      reply('resolve', {path: '/sdcard/s.pdf', pageCount: 2, sizeBytes: 1, warnings: [], ocrPages: 2, layerPages: 2, skippedPages: 0, lines: 7});
      return true;
    }
    // A plugin that negotiated contract version 1 (RuntimePdfBridge through PdfPeer.requireSupported).
    if (name === 'watermark' || name === 'document.setOutline') {
      reply('reject', {code: 'UNSUPPORTED', message: 'Requires 3-Paper PDF 1.1.0 or later (the plugin negotiated contract version 1)'});
      return true;
    }
  }});
  assert.deepEqual(await f.pdf.forms('a.pdf', {password: 'p'}), [field]);
  assert.deepEqual(f.started('forms')[0].args[2], ['a.pdf', {password: 'p'}]);

  // The values of fillForm name fields: `signal` and `timeoutMs` there are fields, not the call's options (Node only has
  // those options, Rhino scripts may name fields so); the options after them still take both.
  const values = {signal: 'on', timeoutMs: '30', age: 30, agree: true, colors: ['red'], note: null};
  await f.pdf.fillForm('a.pdf', 'b.pdf', values, {flatten: ['signal']});
  await f.pdf.fillFormAsync('a.pdf', values);
  await f.pdf.fillForm('a.pdf', null, values, {ignoreMissing: true, signal: new AbortController().signal});
  assert.deepEqual(f.started('fillForm').map(x => x.args[2]), [['a.pdf', 'b.pdf', values, {flatten: ['signal']}], ['a.pdf', values],
    ['a.pdf', null, values, {ignoreMissing: true}]]);

  const seen = [];
  const compressed = await f.pdf.compress('a.pdf', {preset: 'low', imageQuality: 50, onProgress: value => seen.push(value.stage)});
  assert.deepEqual(compressed, {path: '/sdcard/c.pdf', pageCount: 3, sizeBytes: 900, warnings: [], sourceBytes: 4000,
    images: {total: 5, recompressed: 3, skipped: 2}, objectStreams: true});
  assert.deepEqual(f.started('compress')[0].args[2], ['a.pdf', {preset: 'low', imageQuality: 50}]);
  const searchable = await f.pdf.makeSearchable('a.pdf', 's.pdf', {pages: '1-2', ocrDpi: 200, ocrOptions: {mode: 'accurate'}, onProgress: value => seen.push(value.stage)});
  assert.deepEqual([searchable.ocrPages, searchable.layerPages, searchable.skippedPages, searchable.lines], [2, 2, 0, 7]);
  assert.deepEqual(seen, ['verifying', 'ocr']);
  assert.deepEqual(f.started('makeSearchable')[0].options.permissions, ['files', 'files.write', 'ocr']);

  // stamp passes pageNumbers.start on, the host turns it into the page offset (Q211).
  const stamp = {pageNumbers: {format: '{page}', start: 5}, header: {left: '{name}', right: '{date}'}, items: [{type: 'text', text: 'x', pageOffset: 2}]};
  await f.pdf.stamp('a.pdf', 'b.pdf', stamp);
  await f.pdf.setOutline('a.pdf', [{title: 'One', page: 1, children: [{title: 'Two', page: null}]}]);
  await f.pdf.setInfo('a.pdf', {title: 'T', author: null});
  await f.pdf.addTextLayer('a.pdf', 'b.pdf', [{page: 1, width: 100, height: 200, lines: [{text: 'x', bounds: [1, 2, 3, 4]}]}], {force: true});
  assert.deepEqual(f.started('stamp')[0].args[2], ['a.pdf', 'b.pdf', stamp]);
  assert.deepEqual(f.started('setOutline')[0].args[2], ['a.pdf', [{title: 'One', page: 1, children: [{title: 'Two', page: null}]}]]);
  assert.deepEqual(f.started('setInfo')[0].args[2], ['a.pdf', {title: 'T', author: null}]);
  assert.equal(f.started('addTextLayer')[0].args[2][3].force, true);

  const document = await f.pdf.open('a.pdf'), id = f.started('open')[0].id;
  assert.deepEqual(await document.formsAsync(), [field]);
  await document.fillForm(values, {flatten: true});
  await document.fillForm('c.pdf', values);
  await document.makeSearchable('d.pdf', {force: true});
  assert.deepEqual(f.started('document.fillForm').map(x => x.args[2]), [[id, values, {flatten: true}], [id, 'c.pdf', values]]);
  assert.deepEqual(f.started('document.makeSearchable')[0].args[2], [id, 'd.pdf', {force: true}]);
  assert.deepEqual(f.started('document.makeSearchable')[0].options.permissions, ['files', 'files.write', 'ocr']);

  // Version 1: UNSUPPORTED with the upgrade hint, as in Rhino.
  for (const promise of [f.pdf.watermark('a.pdf', {text: 'W'}), document.setOutline(null)]) {
    await assert.rejects(promise, error => error instanceof f.pdf.PdfError && error.code === 'UNSUPPORTED'
      && error.message.startsWith('Requires 3-Paper PDF 1.1.0 or later'));
  }
  await document.close();
});

test('warningCodes of the host (3-Paper PDF Q264 (b), Q302) pass through beside the warnings; an older answer passes as it is', async () => {
  const notSmaller = 'The output (5000000000 bytes) is not smaller than the source (4000 bytes); it was written anyway';
  const f = fixture({start: ({name, reply}) => {
    if (name === 'compress') {
      reply('resolve', {path: '/sdcard/c.pdf', pageCount: 3, sizeBytes: 5000000000, warnings: [notSmaller, 'newer'],
        warningCodes: ['OUTPUT_NOT_SMALLER', null], sourceBytes: 4000, images: {total: 0, recompressed: 0, skipped: 0}, objectStreams: true});
      return true;
    }
    if (name === 'split') {
      reply('resolve', {paths: ['/sdcard/a-1.pdf', '/sdcard/a-2.pdf'], warnings: ['outline'], warningCodes: ['OUTLINE_DAMAGED']});
      return true;
    }
    if (name === 'document.save') {
      reply('resolve', {path: '/sdcard/b.pdf', pageCount: 3, sizeBytes: 9, warnings: ['a', 'b'], warningCodes: ['FUTURE_CODE', 'OUTLINE_NOT_ADJUSTED']});
      return true;
    }
  }});
  const compressed = await f.pdf.compress('a.pdf');
  assert.deepEqual(Object.keys(compressed), ['path', 'pageCount', 'sizeBytes', 'warnings', 'warningCodes', 'sourceBytes', 'images', 'objectStreams']);
  assert.deepEqual([compressed.warnings, compressed.warningCodes], [[notSmaller, 'newer'], ['OUTPUT_NOT_SMALLER', null]]);
  assert.deepEqual(JSON.parse(JSON.stringify(compressed)).warningCodes, ['OUTPUT_NOT_SMALLER', null]);
  assert.deepEqual((await f.pdf.compressAsync('a.pdf')).warningCodes, ['OUTPUT_NOT_SMALLER', null]);
  assert.deepEqual(await f.pdf.split('a.pdf', {every: 1}), {paths: ['/sdcard/a-1.pdf', '/sdcard/a-2.pdf'], warnings: ['outline'], warningCodes: ['OUTLINE_DAMAGED']});
  // A code the documentation does not list (a later plugin) reaches the script too; the script shows the English text for it.
  const document = await f.pdf.open('a.pdf');
  assert.deepEqual((await document.save('b.pdf')).warningCodes, ['FUTURE_CODE', 'OUTLINE_NOT_ADJUSTED']);
  await document.close();
  // A host before Q264 (b) answers no warningCodes; the facade adds none.
  const older = await f.pdf.decrypt('a.pdf', {password: 'p'});
  assert.deepEqual(older.warnings, []);
  assert.equal(Object.prototype.hasOwnProperty.call(older, 'warningCodes'), false);
});

test('Rhino argument checks reject with INVALID_ARGUMENT before anything starts', async () => {
  const f = fixture();
  const invalid = (promise, message) => assert.rejects(promise, error => error instanceof f.pdf.PdfError && error.code === 'INVALID_ARGUMENT'
    && (message === undefined || error.message === message));
  await invalid(f.pdf.info(), 'pdf.info only accepts a number of arguments in the range [1..2], got 0');
  await invalid(f.pdf.isAvailableAsync(1), 'pdf.isAvailableAsync only accepts a number of arguments in the range [0..0], got 1');
  await invalid(f.pdf.rotate('a', 'b', 90, {}, 1));
  await invalid(f.pdf.text('a.pdf', {onProgress: 1}), "'options.onProgress' must be a function, got 1 (number)");
  await invalid(f.pdf.info(() => {}), 'argument must be JSON-compatible, got () => {} (function)');
  const cycle = {}; cycle.self = cycle;
  await assert.rejects(f.pdf.merge([cycle], 'b.pdf'), error => error.code === 'INVALID_ARGUMENT' && error.message.startsWith('argument must be JSON-compatible: '));
  await invalid(f.pdf.render('a.pdf', 10n));
  await invalid(f.pdf.compress(), 'pdf.compress only accepts a number of arguments in the range [1..3], got 0');
  // As in Rhino (PdfCalls.onProgress), an onProgress among the fillForm values is read as the listener.
  await invalid(f.pdf.fillForm('a.pdf', {onProgress: 'x'}));
  assert.equal(f.started.length, 1); assert.equal(f.calls.filter(x => x.method === 'start').length, 0);
  // The last options object with an onProgress wins, null and undefined are skipped (PdfCalls.onProgress).
  const seen = [];
  const g = fixture({start: ({reply}) => { reply('progress', {percent: 1}); reply('resolve', {path: 'x'}); return true; }});
  await g.pdf.renderToFile('a.pdf', 1, 'a.png', {onProgress: null});
  await g.pdf.merge(['a.pdf'], 'b.pdf', {onProgress: () => seen.push('merge')});
  assert.deepEqual(seen, ['merge']);
});

test('a throwing onProgress cancels the call on the host and the call rejects with it', async () => {
  const f = fixture({start: ({name, reply}) => { if (name === 'split' || name === 'fromText') { for (const percent of [1, 2, 3]) reply('progress', {percent}); return false; } }});
  let count = 0;
  await assert.rejects(f.pdf.split('a.pdf', 'dir', {every: 1, onProgress: () => { count++; throw new Error('callback broke'); }}), {message: 'callback broke'});
  assert.equal(count, 1);
  assert.deepEqual(f.cancels(), [f.started('split')[0].id]);
  count = 0;
  await assert.rejects(f.pdf.fromTextAsync('text', 'b.pdf', {onProgress: async () => { count++; throw new Error('async broke'); }}), {message: 'async broke'});
  assert.equal(count, 1);
  await until(() => f.cancels().length === 2, 'cancel of fromText');
});

test('cancel() is a non-enumerable member of each answer: true while the call runs, CANCELLED, and the host cancels', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const f = fixture({start: async ({name}) => { if (name === 'encrypt') return false; if (name === 'decrypt') { await gate; return false; } }});
  const running = f.pdf.encrypt('a.pdf', 'b.pdf', {userPassword: 'u'});
  assert.equal(Object.getOwnPropertyDescriptor(running, 'cancel').enumerable, false);
  assert.equal(Object.getOwnPropertyDescriptor(running, 'cancel').writable, false);
  await until(() => f.started('encrypt').length === 1, 'start');
  await tick();
  assert.equal(running.cancel(), true);
  await assert.rejects(running, error => error instanceof f.pdf.PdfError && error.code === 'CANCELLED' && error.message === 'PDF operation cancelled');
  assert.equal(running.cancel(), false);
  await until(() => f.cancels().includes(f.started('encrypt')[0].id), 'host cancel');
  // A cancel while start is on its way reaches the host once the operation id is known.
  const early = f.pdf.decryptAsync('a.pdf', 'b.pdf');
  await until(() => f.calls.some(x => x.method === 'start' && x.args[1] === 'decrypt'), 'start sent');
  assert.equal(early.cancel(), true);
  await assert.rejects(early, {code: 'CANCELLED'});
  release();
  await until(() => f.cancels().length === 2, 'late cancel');
  const done = f.pdf.isAvailable();
  assert.equal(await done, true);
  assert.equal(done.cancel(), false);
});

test('options.signal (Q55 (B)): an abort is cancel(), an aborted signal rejects at once, the signal never reaches the host', async () => {
  const f = fixture({start: ({name}) => { if (name === 'merge' || name === 'split' || name === 'document.render') return false; }});
  const reason = new Error('stop');
  await assert.rejects(f.pdf.merge(['a.pdf', 'b.pdf'], 'ab.pdf', {signal: AbortSignal.abort(reason)}),
    error => error instanceof f.pdf.PdfError && error.code === 'CANCELLED' && error.message === 'PDF operation cancelled' && error.cause === reason);
  await assert.rejects(f.pdf.info('a.pdf', {signal: 1}), {code: 'INVALID_ARGUMENT', message: "'options.signal' must be an AbortSignal, got 1 (number)"});
  await assert.rejects(f.pdf.text('a.pdf', {signal: {aborted: false}}), {code: 'INVALID_ARGUMENT'});
  assert.equal(f.calls.filter(x => x.method === 'start').length, 0);
  // An abort while the call runs cancels it on the host; cancel() answers false afterwards.
  const controller = new AbortController();
  const running = f.pdf.mergeAsync(['a.pdf', 'b.pdf'], 'ab.pdf', {signal: controller.signal, onProgress: () => {}});
  await until(() => f.started('merge').length === 1, 'start');
  assert.deepEqual(f.started('merge')[0].args[2], [['a.pdf', 'b.pdf'], 'ab.pdf', {}]);
  await tick();
  controller.abort('user');
  await assert.rejects(running, error => error.code === 'CANCELLED' && error.cause === 'user');
  assert.equal(running.cancel(), false);
  await until(() => f.cancels().includes(f.started('merge')[0].id), 'host cancel');
  // AbortSignal.timeout is the timeout; documents take a signal as well.
  await assert.rejects(f.pdf.split('a.pdf', 'dir', {every: 1, signal: AbortSignal.timeout(30)}), error => error.code === 'CANCELLED' && error.cause?.name === 'TimeoutError');
  const doc = await f.pdf.open('a.pdf'), stop = new AbortController();
  const page = doc.render(1, {dpi: 72, signal: stop.signal});
  await until(() => f.started('document.render').length === 1, 'document start');
  assert.deepEqual(f.started('document.render')[0].args[2].slice(1), [1, {dpi: 72}]);
  stop.abort();
  await assert.rejects(page, {code: 'CANCELLED'});
  await until(() => f.cancels().length === 3, 'document cancel');
  // A settled call drops its listener, so a later abort changes nothing; fromHtml passes javaScript through.
  const listeners = new Set();
  const signal = {aborted: false, addEventListener: (type, listener) => listeners.add(listener), removeEventListener: (type, listener) => listeners.delete(listener)};
  assert.equal((await f.pdf.fromHtml('<p>x</p>', 'x.pdf', {javaScript: false, signal})).pageCount, 1);
  assert.equal(listeners.size, 0);
  assert.deepEqual(f.started('fromHtml')[0].args[2], ['<p>x</p>', 'x.pdf', {javaScript: false}]);
  // PdfViewSession.close answers no cancel() (Q54) and leaves a signal alone.
  const session = await f.pdf.view('a.pdf', {page: 2, signal: new AbortController().signal});
  assert.deepEqual(f.started('view')[0].args[2], ['a.pdf', {page: 2}]);
  assert.equal(await session.close({finish: true, signal: AbortSignal.abort()}), session);
  assert.deepEqual(f.started('view.close')[0].args[2].slice(1), [{finish: true}]);
  assert.equal(f.cancels().length, 3);
});

// A copy whose timers of 4321 ms are held here (fired by hand, counted while armed); other timers run as usual.
function timedFactory(timers) {
  let next = 0;
  return new Function('setTimeout', 'clearTimeout', facade + ';return __autojs6_create_pdf;')(
    (task, ms) => { if (ms !== 4321) return setTimeout(task, ms); const id = 'timer-' + ++next; timers.set(id, task); return id; },
    id => typeof id === 'string' ? timers.delete(id) : clearTimeout(id));
}

test('options.timeoutMs (Q93 (C)): AbortSignal.timeout beside signal, whichever comes first, the option never reaches the host', async () => {
  const timers = new Map(), fire = () => { const [id, task] = [...timers][0]; timers.delete(id); task(); };
  const f = fixture({start: ({name}) => { if (name === 'merge' || name === 'split' || name === 'document.render') return false; }}, timedFactory(timers));
  for (const bad of [0, -1, NaN, Infinity, 2147483648, '10', true, {}]) {
    await assert.rejects(f.pdf.info('a.pdf', {timeoutMs: bad}), {code: 'INVALID_ARGUMENT'});
  }
  await assert.rejects(f.pdf.info('a.pdf', {timeoutMs: 0}),
    {code: 'INVALID_ARGUMENT', message: "'options.timeoutMs' must be a positive number of milliseconds up to 2147483647, got 0 (number)"});
  // A signal aborted already still rejects at once with its own reason.
  await assert.rejects(f.pdf.info('a.pdf', {timeoutMs: 4321, signal: AbortSignal.abort('first')}), {code: 'CANCELLED', cause: 'first'});
  assert.equal(f.calls.filter(x => x.method === 'start').length, 0);
  assert.equal(timers.size, 0);
  // The timeout expires: CANCELLED with the TimeoutError of AbortSignal.timeout and a host cancel; displayNames (Q81 (B)) pass through.
  const merging = f.pdf.mergeAsync(['a.pdf', 'b.pdf'], 'ab.pdf', {timeoutMs: 4320.2, displayNames: ['Cover', null]});
  await until(() => f.started('merge').length === 1, 'start');
  assert.deepEqual(f.started('merge')[0].args[2], [['a.pdf', 'b.pdf'], 'ab.pdf', {displayNames: ['Cover', null]}]);
  assert.equal(timers.size, 1);
  fire();
  let timedOut;
  await assert.rejects(merging, error => (timedOut = error).code === 'CANCELLED' && error.message === 'PDF operation cancelled');
  assert.equal(merging.cancel(), false);
  await until(() => f.cancels().includes(f.started('merge')[0].id), 'host cancel');
  // The same rejection as signal: AbortSignal.timeout(ms).
  let viaSignal;
  await assert.rejects(f.pdf.split('a.pdf', 'dir', {every: 1, signal: AbortSignal.timeout(10)}), error => (viaSignal = error).code === 'CANCELLED');
  const shape = error => [error.code, error.message, error.cause instanceof DOMException, error.cause.name, error.cause.message, error.cause.code];
  assert.deepEqual(shape(timedOut), shape(viaSignal));
  assert.deepEqual(shape(timedOut).slice(2), [true, 'TimeoutError', 'The operation was aborted due to timeout', 23]);
  // Whichever comes first: an abort clears the timer, a timeout drops the abort listener.
  const controller = new AbortController();
  const aborted = f.pdf.split('a.pdf', 'dir', {every: 1, signal: controller.signal, timeoutMs: 4321});
  await until(() => f.started('split').length === 2, 'split start');
  assert.deepEqual(f.started('split')[1].args[2], ['a.pdf', 'dir', {every: 1}]);
  assert.equal(timers.size, 1);
  controller.abort('user');
  await assert.rejects(aborted, {code: 'CANCELLED', cause: 'user'});
  assert.equal(timers.size, 0);
  const listeners = new Set();
  const signal = {aborted: false, addEventListener: (type, listener) => listeners.add(listener), removeEventListener: (type, listener) => listeners.delete(listener)};
  const doc = await f.pdf.open('a.pdf', {timeoutMs: 4321});
  assert.equal(timers.size, 0);
  const page = doc.render(1, {dpi: 72, signal, timeoutMs: 4321});
  await until(() => f.started('document.render').length === 1, 'document start');
  assert.deepEqual(f.started('document.render')[0].args[2].slice(1), [1, {dpi: 72}]);
  assert.equal(listeners.size, 1);
  fire();
  await assert.rejects(page, error => error.code === 'CANCELLED' && error.cause?.name === 'TimeoutError');
  assert.equal(listeners.size, 0);
  await until(() => f.cancels().includes(f.started('document.render')[0].id), 'document cancel');
  // A call that ends first clears its timer.
  assert.equal((await f.pdf.info('a.pdf', {timeoutMs: 4321})).pageCount, 1);
  assert.equal(timers.size, 0);
  assert.deepEqual(f.started('info')[0].args[2], ['a.pdf', {}]);
  // A viewer opens under the timeout; session methods leave timeoutMs alone like signal (Q54) and never send it.
  const session = await f.pdf.view('a.pdf', {page: 2, timeoutMs: 4321});
  assert.equal(timers.size, 0);
  assert.deepEqual(f.started('view')[0].args[2], ['a.pdf', {page: 2}]);
  assert.equal(await session.close({finish: true, timeoutMs: 0}), session);
  assert.deepEqual(f.started('view.close')[0].args[2].slice(1), [{finish: true}]);
});

test('rejections and request failures answer PdfError with the Rhino code and keep the capability fields', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name === 'info') { reply('reject', {code: 'WRONG_PASSWORD', message: 'the password is wrong'}); return true; }
    if (name === 'outline') throw Object.assign(new Error('unknown option'), {code: 'ERR_AUTOJS6_PDF_INVALID_ARGUMENT'});
    if (name === 'images') throw Object.assign(new Error('Capability files.write is not declared'), {code: 'ERR_AUTOJS6_CAPABILITY_NOT_DECLARED', capability: 'files.write', missingCapabilities: ['files.write']});
  }});
  await assert.rejects(f.pdf.info('a.pdf', {password: 'x'}), error => error instanceof f.pdf.PdfError && error.code === 'WRONG_PASSWORD' && error.message === 'the password is wrong');
  await assert.rejects(f.pdf.outline('a.pdf'), {name: 'PdfError', code: 'INVALID_ARGUMENT', message: 'unknown option'});
  await assert.rejects(f.pdf.images('a.pdf'), error => error.code === 'ERR_AUTOJS6_CAPABILITY_NOT_DECLARED' && error.capability === 'files.write'
    && error.missingCapabilities[0] === 'files.write');
});

test('open answers a frozen PdfDocument over document.* operations; close is idempotent and later calls read SESSION_CLOSED', async () => {
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'document.pageSize') { reply('resolve', {width: 595, height: 842, rotation: 0}); return true; }
    if (name === 'document.save') { reply('progress', {percent: 50}); reply('resolve', {path: input[1], pageCount: 2, sizeBytes: 9, warnings: []}); return true; }
  }});
  const document = await f.pdf.open('a.pdf', {password: 'p'});
  const id = f.started('open')[0].id;
  assert(Object.isFrozen(document));
  assert.deepEqual(Object.keys(document), DOCUMENT_MEMBERS);
  assert.equal(document.path, '/sdcard/Documents/a.pdf'); assert.equal(document.pageCount, 3); assert.equal(document.isClosed, false);
  assert.equal(String(document), 'PdfDocument { path: /sdcard/Documents/a.pdf }');
  assert.deepEqual(await document.pageSize(1), {width: 595, height: 842, rotation: 0});
  assert.deepEqual(f.started('document.pageSize')[0].args[2], [id, 1]);
  const seen = [];
  assert.equal((await document.saveAsync('b.pdf', {order: [2, 1], onProgress: value => seen.push(value.percent)})).path, 'b.pdf');
  assert.deepEqual(seen, [50]);
  assert.deepEqual(f.started('document.save')[0].args[2], [id, 'b.pdf', {order: [2, 1]}]);
  assert.deepEqual(await document.text('1'), {texts: ['one', 'two'], pages: [1, 2], sources: ['text', 'ocr']});
  await assert.rejects(document.pageSize(), {code: 'INVALID_ARGUMENT', message: 'PdfDocument.pageSize only accepts a number of arguments in the range [1..1], got 0'});
  const closing = document.close();
  assert.equal(document.isClosed, true);
  assert.equal(document.close(), closing);
  assert.equal(await closing, undefined);
  assert.deepEqual(f.started('document.close').map(x => x.args[2]), [[id]]);
  assert.equal(String(document), 'PdfDocument { path: /sdcard/Documents/a.pdf, closed }');
  const before = f.calls.length;
  await assert.rejects(document.infoAsync(), error => error instanceof f.pdf.PdfError && error.code === 'SESSION_CLOSED' && error.message === 'the document is closed');
  assert.equal(f.calls.filter((x, i) => i >= before && x.method === 'start').length, 0);
});

test('view answers a PdfViewSession: buffered page events, goTo / state / close, the close event ends it', async () => {
  const thrown = [];
  const f = fixture({start: ({name, id, reply}) => {
    if (name !== 'view') return;
    // The viewer may report its first page before the view operation answers.
    reply('event', {type: 'page', page: 1, pageCount: 3});
    reply('resolve', {id, path: '/sdcard/Documents/a.pdf'});
    return true;
  }}, collecting(thrown));
  const session = await f.pdf.view('a.pdf', {page: 1});
  const view = f.started('view')[0];
  assert(Object.isFrozen(session));
  assert.deepEqual(Object.keys(session), SESSION_MEMBERS);
  assert.deepEqual(view.args[2], ['a.pdf', {page: 1}]);
  assert.equal(session.page, 1); assert.equal(session.pageCount, 3); assert.equal(session.isClosed, false); assert.equal(session.reason, null);
  const pages = [];
  assert.equal(session.on('page', function (event) { pages.push([this === session, event.page, event.pageCount]); }), session);
  await tick();
  assert.deepEqual(pages, [[true, 1, 3]], 'the early page event waited for a listener');
  for (let page = 1; page <= 40; page++) f.send(view.args[0], view.id, 'event', {type: 'page', page, pageCount: 40});
  await until(() => pages.length === 41, 'page events');
  assert.equal(session.page, 40); assert.equal(session.pageCount, 40);
  session.removeAllListeners('page');
  assert.equal(session.listenerCount('page'), 0);
  for (let page = 1; page <= 40; page++) f.send(view.args[0], view.id, 'event', {type: 'page', page, pageCount: 40});
  await until(() => session.page === 40 && f.clients.get(view.args[0]).length === 0, 'unheard page events');
  await tick();
  const late = [];
  session.once('page', event => late.push(event.page));
  session.on('page', event => { late.push(-event.page); if (event.page === 9) throw new Error('listener broke'); });
  await tick();
  assert.equal(late.filter(x => x > 0).length, 1, 'once');
  assert.equal(late.filter(x => x < 0).length, 32, 'the second listener got the 32 buffered events (pages 9 to 40)');
  assert.deepEqual(thrown, ['listener broke']);
  assert.equal(await session.goTo(3), session);
  assert.deepEqual(f.started('view.goTo')[0].args[2], [view.id, 3]);
  assert.deepEqual(await session.state(), {page: 2, pageCount: 3, zoom: 1.5, token: 't', visible: true});
  const closes = [];
  session.on('close', event => closes.push(event));
  assert.equal(await session.close({finish: true}), session);
  assert.deepEqual(f.started('view.close')[0].args[2], [view.id, {finish: true}]);
  await until(() => closes.length === 1, 'close event');
  assert.deepEqual(closes, [{reason: 'finished'}]);
  assert.equal(session.isClosed, true); assert.equal(session.reason, 'finished');
  assert.equal(String(session), 'PdfViewSession { path: /sdcard/Documents/a.pdf, page: 40, pageCount: 40, reason: finished }');
  await assert.rejects(session.goTo(1), {code: 'SESSION_CLOSED', message: 'the viewer session is closed'});
  await assert.rejects(session.state(), {code: 'SESSION_CLOSED'});
  assert.equal(await session.close(), session);
  assert.equal(f.started('view.close').length, 1, 'closing a closed session does nothing');
  assert.equal(f.started('view.goTo').length, 1);
});

test('an undrained viewer ends with reason overflow; a failed poll ends viewers with error and rejects waiting calls', async () => {
  let broken = false;
  const f = fixture({poll: () => { if (broken) { broken = false; throw Object.assign(new Error('binder died'), {code: 'ERR_AUTOJS6_PDF_INTERNAL'}); } },
    start: ({name}) => { if (name === 'fromHtml') return false; }});
  const overflowing = await f.pdf.view('a.pdf');
  const reasons = [];
  overflowing.on('close', event => reasons.push(event.reason));
  const view = f.started('view')[0];
  f.send(view.args[0], view.id, 'event', {type: 'close', reason: 'overflow'});
  await until(() => reasons.length === 1, 'overflow');
  assert.deepEqual(reasons, ['overflow']); assert.equal(overflowing.reason, 'overflow');
  const document = await f.pdf.open('a.pdf');
  const session = await f.pdf.view('b.pdf');
  session.on('close', event => reasons.push(event.reason));
  const waiting = f.pdf.fromHtml('<p>x</p>', 'b.pdf');
  await until(() => f.started('fromHtml').length === 1, 'start');
  broken = true;
  await assert.rejects(waiting, {name: 'PdfError', code: 'INTERNAL', message: 'binder died'});
  await until(() => reasons.length === 2, 'error close');
  assert.deepEqual(reasons, ['overflow', 'error']);
  assert.equal(document.isClosed, true, 'documents of the old client read closed');
  await until(() => f.clients.size === 0, 'old client closed');
  assert.equal(await f.pdf.isAvailable(), true);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 2);
});

test('an open viewer keeps the script alive until its close event; an open document does not', () => {
  const host = `
    let next = 0, queued = [];
    const push = (id, type, value) => queued.push({id, data: Buffer.from(JSON.stringify({type, value})).toString('base64'), last: true});
    const call = async (module, method, args) => {
      if (method === 'open') return {id: 'client'};
      if (method === 'start') {
        const id = 'op-' + ++next;
        if (args[1] === 'view') { push(id, 'resolve', {id, path: '/sdcard/a.pdf'}); setTimeout(() => push(id, 'event', {type: 'close', reason: 'closed'}), 400).unref(); }
        else push(id, 'resolve', {id, path: '/sdcard/a.pdf', pageCount: 2});
        return {id};
      }
      if (method === 'poll') { const found = queued.filter(x => args[1].includes(x.id)); queued = queued.filter(x => !found.includes(x)); return found; }
      return true;
    };
    const pdf = factory(call);`;
  const directory = path.resolve(root, 'build/pdf-tests'); fs.mkdirSync(directory, {recursive: true});
  const run = (name, body) => {
    const file = path.join(directory, name + '.js');
    fs.writeFileSync(file, facade + ';const factory = __autojs6_create_pdf;' + host + body);
    return spawnSync(process.execPath, [file], {timeout: 5000, encoding: 'utf8'});
  };
  const idle = run('document', `pdf.open('a.pdf').then(document => console.log('open ' + document.pageCount));`);
  assert.equal(idle.error, undefined, 'an open document kept the script alive'); assert.equal(idle.status, 0, idle.stderr); assert.equal(idle.stdout.trim(), 'open 2');
  const viewing = run('viewer', `pdf.view('a.pdf').then(session => { console.log('viewing'); session.on('close', event => console.log('closed ' + event.reason)); });`);
  assert.equal(viewing.status, 0, viewing.stderr); assert.equal(viewing.stdout.trim(), 'viewing' + NL + 'closed closed');
});

test('pdf is wired into the Node tables, Workers, the capability catalog and the types', () => {
  assert(source.includes('pdf:Object.keys(__autojs6_create_pdf(()=>{})),'));
  assert(source.includes('if(createPdf && methods.pdf) modules.set("pdf",createPdf(bridgeCall));'));
  assert(source.includes('const createsPdf=message.module==="pdf" && message.method==="open";'));
  assert(source.includes('for(const id of pdfClients)closePdf(id);pdfClients.clear();'));
  assert(source.includes('__autojs6_create_media_studio.toString() + ", " + __autojs6_create_pdf.toString() + ", "'));
  assert.equal(source.split('      pdf: __autojs6_limited_pdf(),').length - 1, 2);
  assert(source.includes('    pdf: function() { return __autojs6_limited_pdf(); },'));
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'app/src/main/assets/nodejs/node-capability-catalog.json'), 'utf8'));
  assert(catalog.bridge.modules.some(x => x.id === 'pdf'));
  const operations = catalog.bridge.operations.filter(x => x.module === 'pdf');
  assert.deepEqual(operations.map(x => x.method).sort(), ['cancel', 'close', 'open', 'poll', 'start']);
  assert.deepEqual(operations.find(x => x.method === 'start').requiredCapabilities, ['files']);
  for (const method of ['open', 'poll', 'cancel', 'close']) assert.deepEqual(operations.find(x => x.method === method).requiredCapabilities, []);
  const types = fs.readFileSync(path.join(root, 'docs/nodejs/types/autojs6-node/pdf.d.ts'), 'utf8');
  for (const member of EXPORTS.filter(name => name !== 'PdfError')) assert(types.includes(' ' + member + '('), 'pdf.' + member);
  assert(types.includes('PdfError: PdfErrorConstructor;'));
  for (const member of DOCUMENT_MEMBERS) assert(types.includes(' ' + member + '(') || types.includes(' ' + member + ':'), 'PdfDocument.' + member);
  for (const member of SESSION_MEMBERS) assert(types.includes(' ' + member + '(') || types.includes(' ' + member + ':'), 'PdfViewSession.' + member);
  // Q81 (B) and Q93 (C): merge names its outline entries, every call takes a timeout beside its signal.
  assert(/interface MergeOptions extends ProgressOptions \{[^}]*displayNames\?: Array<string \| null>;/.test(types), 'MergeOptions.displayNames');
  assert(/interface ProgressOptions \{[^}]*timeoutMs\?: number \| null;/.test(types), 'ProgressOptions.timeoutMs');
  // Q264 (b) / Q302: both result shapes carry the code of each warning.
  for (const shape of ['PdfResult', 'PathsResult']) {
    assert(new RegExp('interface ' + shape + ' \\{[^}]*readonly warningCodes: Array<WarningCode \\| null>;').test(types), shape + '.warningCodes');
  }
  assert(types.includes("type WarningCode = 'IMAGES_UNDECODABLE' |"), 'WarningCode');
  for (const file of ['index.d.ts', 'autojs_global.d.ts', 'rhino_compat.d.ts']) {
    assert(fs.readFileSync(path.join(root, 'docs/nodejs/types/autojs6-node', file), 'utf8').includes('pdf'), file);
  }
});

// The tables above against the host sources when an AutoJs6 checkout sits next to this repository (AUTOJS6_HOST_ROOT
// names another place); CI has none and skips.
const hostRoot = process.env.AUTOJS6_HOST_ROOT || path.resolve(root, '../AutoJs6');
const bridgeFile = path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/engine/RuntimePdfBridge.kt');
const capabilitiesFile = path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/core/plugin/pdf/PdfScriptCapabilities.kt');
test('the operation table and the capability rule match the host sources', {skip: !fs.existsSync(bridgeFile) && 'no AutoJs6 checkout'}, () => {
  // `val NAME = listOf(...)`, followed on the same line by `+ PdfScriptCapabilities.OTHER` lists and `+ "name"` items.
  const list = (text, name) => {
    const start = text.indexOf('val ' + name), open = text.indexOf('listOf(', start), close = text.indexOf(')', open);
    assert(start >= 0 && open > start, name);
    const items = text.slice(open + 7, close).split(',').map(x => x.trim()).filter(Boolean).map(x => JSON.parse(x));
    for (const term of text.slice(close + 1, text.indexOf(NL, close)).split('+').map(x => x.trim()).filter(Boolean)) {
      items.push(...(term.startsWith('"') ? [JSON.parse(term)] : list(capabilities, term.slice(term.lastIndexOf('.') + 1))));
    }
    return items;
  };
  const bridge = fs.readFileSync(bridgeFile, 'utf8'), capabilities = fs.readFileSync(capabilitiesFile, 'utf8');
  assert.deepEqual(list(bridge, 'TABLE_METHODS'), TABLE_METHODS);
  assert.deepEqual(list(bridge, 'DOCUMENT_METHODS'), DOCUMENT_METHODS);
  assert.deepEqual(list(bridge, 'VIEW_METHODS'), VIEW_METHODS);
  assert(bridge.includes('addAll(listOf("render", "open", "view", "isAvailable"))'));
  assert.deepEqual([...list(capabilities, 'MODULE_READ_METHODS'), ...list(capabilities, 'MODULE_WRITE_METHODS'), 'view'].sort(), [...MODULE_METHODS].sort());
  assert.deepEqual(list(capabilities, 'MODULE_WRITE_METHODS'), MODULE_WRITES);
  assert.deepEqual(list(capabilities, 'DOCUMENT_WRITE_METHODS'), DOCUMENT_WRITES);
  assert.deepEqual(list(capabilities, 'VERSION_2_METHODS'), VERSION_2_METHODS);
  assert.deepEqual(list(capabilities, 'OCR_METHODS'), ['makeSearchable']);
  assert.deepEqual([...list(capabilities, 'DOCUMENT_READ_METHODS'), ...DOCUMENT_WRITES].sort(), [...DOCUMENT_METHODS].sort());
  assert(bridge.includes('options?.optString("encoding") != ENCODING_BASE64'), 'a render without base64 writes a file');
  // The merge options the types declare are those the host reads (Q81 (B) opened displayNames to scripts).
  const scriptArguments = fs.readFileSync(path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/runtime/api/pdf/PdfScriptArguments.kt'), 'utf8');
  const merge = scriptArguments.slice(scriptArguments.indexOf('    fun merge('), scriptArguments.indexOf('    const val MERGE_REQUEST_BUDGET'));
  const read = [...merge.matchAll(/(?:element|choice)\("(\w+)"/g)].map(x => x[1]).sort();
  assert.deepEqual(read, ['displayNames', 'outline', 'passwords']);
  const types = fs.readFileSync(path.join(root, 'docs/nodejs/types/autojs6-node/pdf.d.ts'), 'utf8');
  const declared = types.slice(types.indexOf('interface MergeOptions'), types.indexOf('}', types.indexOf('interface MergeOptions')));
  assert.deepEqual([...declared.matchAll(/^\s+(\w+)\?:/gm)].map(x => x[1]).sort(), read);
  // The choices the types declare are those the host accepts (layout: board Q140 (A)) and the close reasons those it sends
  // (Q143 (A)): the plugin's, PdfViewerClient's and the bridge's overflow; the facade adds error when the bridge fails.
  const constants = file => Object.fromEntries([...fs.readFileSync(path.join(hostRoot, file), 'utf8').matchAll(/const val (\w+) = "([^"]*)"/g)].map(x => [x[1], x[2]]));
  const contract = constants('plugin-api/pdf-api/src/main/java/org/autojs/plugin/pdf/api/PdfContract.kt');
  const named = (table, prefix) => Object.entries(table).filter(([name]) => name.startsWith(prefix + '_')).map(([, value]) => value).sort();
  const literals = pattern => {
    const match = types.match(pattern);
    assert(match, String(pattern));
    return [...match[1].matchAll(/'([^']+)'/g)].map(x => x[1]).sort();
  };
  assert.deepEqual(literals(/ layout\?: ([^;]+);/), named(contract, 'LAYOUT'));
  assert.deepEqual(literals(/ outline\?: ([^;]+);/), named(contract, 'OUTLINE'));
  assert.deepEqual(literals(/ fit\?: ([^;]+);/), named(contract, 'FIT'));
  assert.deepEqual(literals(/ orientation\?: ([^;]+);/), named(contract, 'ORIENTATION'));
  assert.deepEqual(literals(/type PageSize = ([^;]+);/), named(contract, 'PAGE_SIZE'));
  const ocr = constants('app/src/main/java/org/autojs/autojs/core/plugin/pdf/PdfOcr.kt');
  assert.deepEqual(literals(/type ProgressStage = ([^;]+);/), [...named(contract, 'STAGE'), ...named(ocr, 'STAGE')].sort());
  // Contract version 2 (P6.10): form field types, XFA kinds, stamp positions and layers, compress presets.
  assert.deepEqual(literals(/type FormFieldType = ([^;]+);/), named(contract, 'FORM_FIELD'));
  assert.deepEqual(literals(/ xfa\?: ([^;]+);/), named(contract, 'XFA'));
  assert.deepEqual(literals(/type StampPositionName = ([^;]+);/), named(contract, 'POSITION'));
  assert.deepEqual(literals(/ layer\?: ([^;]+);/), named(contract, 'LAYER'));
  assert.deepEqual(literals(/ preset\?: ([^;]+);/), named(contract, 'COMPRESS_PRESET'));
  const reasons = [...named(contract, 'REASON'), ...named(constants('app/src/main/java/org/autojs/autojs/core/plugin/pdf/PdfClients.kt'), 'REASON'),
    ...named(constants('app/src/main/java/org/autojs/autojs/engine/RuntimePdfBridge.kt'), 'REASON')];
  assert.deepEqual(literals(/type CloseReason = ([^;]+);/), reasons.sort());
  assert(facade.includes('{type: "close", reason: "error"}'), 'the facade closes a viewer with error when the bridge fails');
  const baseline = path.join(hostRoot, 'tools/api-coverage/pending-baseline.json');
  if (fs.existsSync(baseline)) {
    const pending = JSON.parse(fs.readFileSync(baseline, 'utf8')).pending;
    for (const column of Object.keys(pending)) for (const name of pending[column].filter(x => String(x).startsWith('pdf.'))) {
      assert(EXPORTS.includes(name.slice(4)), column + ' ' + name);
    }
  }
});
