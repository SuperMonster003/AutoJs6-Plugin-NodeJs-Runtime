const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), {spawnSync} = require('node:child_process');
const root = path.join(__dirname, '../../..');
const source = fs.readFileSync(path.join(root, 'app/src/main/cpp/node_bridge_sources.cpp'), 'utf8');
const facade = source.slice(source.indexOf('  // Shared XLSX facade'), source.indexOf('  // End shared XLSX facade.'));
const factory = new Function(facade + ';return __autojs6_create_xlsx;')();
// Listeners run from the poll and rethrow from a timer; this copy collects what they throw instead.
const collecting = thrown => new Function('setTimeout', facade + ';return __autojs6_create_xlsx;')((task, ms) =>
  setTimeout(() => { try { task(); } catch (error) { thrown.push(error.message); } }, ms));
const NL = String.fromCharCode(10);

// The host tables (AutoJs6 RuntimeXlsxBridge / XlsxHandles, 3-Tally Sheet P1.4) and the capability rule of
// XlsxScriptCapabilities.requiredFor; a checkout of the host next to this repository is compared with them below.
const MODULE = [['isAvailable', 0, 0], ['info', 1, 2], ['sheetNames', 1, 2], ['read', 1, 2], ['readAll', 1, 2], ['write', 2, 3],
  ['writeAll', 2, 3], ['append', 2, 3], ['convert', 1, 3], ['toCsv', 1, 3], ['merge', 1, 3], ['split', 1, 3], ['dedupe', 1, 3],
  ['recalc', 1, 2], ['encrypt', 1, 3], ['decrypt', 1, 3], ['sniff', 1, 2], ['open', 1, 2], ['create', 0, 1], ['createWriter', 1, 2],
  ['view', 1, 2], ['fill', 3, 4], ['renderImage', 1, 3]];
const WORKBOOK = [['info', 0, 0], ['sheetNames', 0, 0], ['sheet', 1, 1], ['addSheet', 1, 2], ['removeSheet', 1, 1],
  ['renameSheet', 2, 2], ['copySheet', 2, 2], ['moveSheet', 2, 2], ['setSheetHidden', 2, 2], ['createStyle', 1, 1], ['recalc', 0, 0],
  ['save', 0, 2]];
const SHEET = [['read', 0, 1], ['cell', 1, 3], ['set', 2, 2], ['setRows', 2, 3], ['append', 1, 1], ['insertRows', 1, 2],
  ['deleteRows', 1, 2], ['insertColumns', 1, 2], ['deleteColumns', 1, 2], ['clear', 0, 1], ['setStyle', 2, 2], ['setColumnWidth', 2, 2],
  ['setRowHeight', 2, 2], ['merge', 1, 1], ['unmerge', 1, 1], ['merges', 0, 0], ['freeze', 1, 2], ['autoFilter', 1, 1],
  ['setHyperlink', 2, 3], ['setComment', 2, 3], ['addImage', 2, 2], ['addConditionalFormat', 2, 2], ['conditionalFormats', 0, 0],
  ['addValidation', 2, 2], ['validations', 0, 0], ['clearRules', 1, 1], ['find', 1, 2], ['sort', 1, 2],
  ['renderImage', 0, 2], ['addChart', 1, 1], ['charts', 0, 0], ['removeChart', 1, 1], ['updateChart', 2, 2]];
const WRITER = [['addSheet', 1, 2], ['addRow', 1, 2], ['addRows', 1, 1], ['close', 0, 1], ['abort', 0, 0], ['addChart', 1, 1]];
const VIEW = [['update', 1, 1], ['select', 1, 1], ['state', 0, 0], ['close', 0, 1]];
const MODULE_WRITES = ['write', 'writeAll', 'append', 'convert', 'toCsv', 'merge', 'split', 'dedupe', 'recalc', 'encrypt', 'decrypt', 'createWriter',
  'fill', 'renderImage'];
const WORKBOOK_WRITES = ['workbook.save', 'sheet.renderImage'];
const pairs = list => list.flatMap(([name]) => [name, name + 'Async']);
const EXPORTS = ['XlsxError', ...MODULE.flatMap(([name]) => name === 'isAvailable' ? [name] : [name, name + 'Async'])];
const WORKBOOK_MEMBERS = ['format', 'mode', 'isClosed', ...pairs(WORKBOOK), 'properties', 'close', 'closeAsync', 'toString'];
const SHEET_MEMBERS = ['name', 'index', 'rows', 'cols', 'dimension', ...pairs(SHEET), 'eachRow', 'eachRowAsync', 'properties', 'toString'];
const WRITER_MEMBERS = ['format', 'rowCount', ...pairs(WRITER), 'toString'];
const SESSION_MEMBERS = ['isClosed', 'reason', 'addListener', 'on', 'once', 'prependListener', 'prependOnceListener', 'removeListener', 'off',
  'removeAllListeners', 'emit', 'emitSticky', 'eventNames', 'listenerCount', 'listeners', 'getMaxListeners', 'setMaxListeners', 'getTimer',
  'update', 'select', 'state', 'close', 'toString'];
function requiredFor(operation) {
  const [owner, name] = operation.includes('.') ? operation.split('.') : ['xlsx', operation];
  if (owner === 'view' || name === 'view') return ['files', 'ui'];
  if (owner === 'writer' || WORKBOOK_WRITES.includes(operation) || owner === 'xlsx' && MODULE_WRITES.includes(name)) return ['files', 'files.write'];
  return ['files'];
}

// A host xlsx bridge: an operation client whose events come back in 23-byte fragments. hook.start sees a started operation
// ({name, input, id, reply}); answering a boolean means it replied itself (false: the operation stays pending). Sheets keep
// one id per workbook and name, as the host's handle register does. A Writer row send reports its cancel as the host's
// RuntimeXlsxBridge.reportsCancel (Q104 (b)): its answer and an event begun survive the cancel, and an operation that has not
// answered answers CANCELLED with acceptedRows 0 unless hook.cancel ({client, id, reply}) answers true.
const ROW_SENDS = ['writer.addRows', 'writer.addRow'];
function fixture(hook = {}, create = factory) {
  let next = 0, events = 0;
  const clients = new Map(), calls = [], sheets = new Map(), names = new Map(), removed = new Set(), staged = new Map();
  const reporting = new Set(), answered = new Set(), begun = new Set();
  const send = (client, id, type, value) => {
    const queue = clients.get(client); if (!queue) return;
    const bytes = Buffer.from(JSON.stringify({type, value})), event = ++events, final = type === 'resolve' || type === 'reject';
    if (final) answered.add(id);
    for (let offset = 0; offset < bytes.length; offset += 23) queue.push({id, data: bytes.subarray(offset, offset + 23).toString('base64'), last: offset + 23 >= bytes.length, event, final});
  };
  const sheetOf = (book, selector) => {
    const name = typeof selector === 'string' ? selector : 'Sheet' + selector, key = book + '/' + name;
    if (!sheets.has(key)) { const id = 'sheet-' + ++next; sheets.set(key, id); names.set(id, name); }
    return sheets.get(key);
  };
  const reference = (book, selector) => { const id = sheetOf(book, selector); return {id, type: 'Sheet', name: names.get(id), workbook: book}; };
  const native = async (module, method, args, options) => {
    const entry = {module, method, args, options}; calls.push(entry);
    assert.equal(module, 'xlsx'); assert.equal(options.timeoutMs, 10000);
    if (method === 'open') { const id = 'client-' + ++next; clients.set(id, []); return {id}; }
    if (method === 'close') return clients.delete(args[0]);
    assert(clients.has(args[0]), 'closed client');
    if (method === 'cancel') {
      const [client, id] = args, reads = reporting.has(id);
      clients.set(client, clients.get(client).filter(x => x.id !== id || reads && (x.final || begun.has(x.event))));
      const reply = (type, value) => send(client, id, type, value);
      if (reads && !answered.has(id) && await hook.cancel?.({client, id, reply}) !== true) reply('reject', {code: 'CANCELLED', message: 'XLSX operation cancelled', acceptedRows: 0});
      return true;
    }
    if (method === 'poll') {
      if (hook.poll) await hook.poll(args);
      const queued = clients.get(args[0]), found = [];
      for (let i = 0; i < queued.length && found.length < 3;) {
        if (args[1].includes(queued[i].id)) found.push(...queued.splice(i, 1)); else i++;
      }
      for (const part of found) begun.add(part.event);
      return found.map(({id, data, last}) => ({id, data, last}));
    }
    if (method === 'stage') {
      // The host's RuntimeOperationClients.stage: pieces join by bytes; start takes the upload once (Q41 (a)).
      const upload = args[1] ?? 'upload-' + ++next;
      assert(args[1] === null || staged.has(upload), 'unknown upload');
      staged.set(upload, Buffer.concat([staged.get(upload) || Buffer.alloc(0), Buffer.from(args[2], 'base64')]));
      return {id: upload};
    }
    assert.equal(method, 'start');
    let [client, name, input] = args;
    if (typeof input === 'string') {
      assert(staged.has(input), 'unknown upload');
      const bytes = staged.get(input); staged.delete(input); input = JSON.parse(bytes.toString('utf8'));
    }
    const id = entry.id = 'op-' + ++next;
    entry.input = input;
    if (ROW_SENDS.includes(name)) reporting.add(id);
    const reply = (type, value) => send(client, id, type, value);
    if (hook.start && typeof await hook.start({client, name, input, id, reply}) === 'boolean') return {id};
    if (name === 'isAvailable') reply('resolve', true);
    else if (name === 'open' || name === 'create') reply('resolve', {id, type: 'Workbook', format: 'xlsx', mode: name === 'open' ? 'edit' : 'create'});
    else if (name === 'createWriter') reply('resolve', {id, type: 'Writer', format: input[1]?.format || 'xlsx'});
    else if (name === 'view') reply('resolve', {id, type: 'SheetViewSession'});
    else if (name === 'read' || name === 'sheet.read') reply('resolve', [['name', 'when'], ['a', {$d: 86400000}]]);
    else if (name === 'workbook.sheet' || name === 'workbook.addSheet') reply('resolve', reference(input[0], input[1]));
    else if (name === 'workbook.copySheet') reply('resolve', reference(input[0], input[2]));
    else if (name === 'workbook.renameSheet') {
      const sheet = sheetOf(input[0], input[1]); names.set(sheet, input[2]); sheets.set(input[0] + '/' + input[2], sheet); reply('resolve', null);
    } else if (name === 'workbook.removeSheet') { removed.add(sheetOf(input[0], input[1])); reply('resolve', null); }
    else if (name === 'workbook.properties') reply('resolve', {format: 'xlsx', mode: 'edit', isClosed: false});
    else if (name === 'sheet.properties') {
      if (removed.has(input[0])) reply('reject', {code: 'SHEET_NOT_FOUND', message: "the sheet '" + names.get(input[0]) + "' was removed"});
      else reply('resolve', {name: names.get(input[0]), index: 1, rows: 10, cols: 2, dimension: 'A1:B10'});
    } else if (name === 'sheet.cell') reply('resolve', 'v');
    else if (name === 'view.state') reply('resolve', {sheet: 'S', row: 2, col: 1, rows: 3, cols: 2, token: 't', visible: true});
    else if (name === 'view.close') {
      // The viewer plugin answers a finishing close with its close event on the view operation (RuntimeXlsxBridge.Viewer).
      reply('resolve', null); if (input[1]?.finish) send(client, input[0], 'event', {type: 'close', reason: 'finished'});
    } else if (name === 'writer.close') { reply('progress', {percent: 100, stage: 'close'}); reply('resolve', {path: '/sdcard/out.xlsx', rows: 3, sizeBytes: 9}); }
    else if (name.includes('.')) reply('resolve', null);
    else reply('resolve', {path: '/sdcard/out-' + id + '.xlsx', rows: 1, sizeBytes: 2048});
    return {id};
  };
  const xlsx = create(native);
  return {xlsx, clients, calls, send, staged,
    started: name => calls.filter(x => x.method === 'start' && x.args[1] === name),
    starts: () => calls.filter(x => x.method === 'start').map(x => x.args[1]),
    cancels: () => calls.filter(x => x.method === 'cancel').map(x => x.args[1])};
}
const until = async (condition, label) => {
  for (let n = 0; n < 400; n++) { if (condition()) return; await new Promise(resolve => setTimeout(resolve, 5)); }
  assert.fail('timed out waiting for ' + label);
};
const tick = () => new Promise(resolve => setTimeout(resolve, 20));
const invalid = (promise, message) => assert.rejects(promise, error => error.name === 'XlsxError' && error.code === 'INVALID_ARGUMENT'
  && (message === undefined || error.message === message) || assert.fail(error.code + ': ' + error.message));

test('xlsx lists the 46 Rhino exports of the host module table, frozen, with Rhino XlsxError', () => {
  const {xlsx} = fixture();
  assert.deepEqual(Object.keys(xlsx), EXPORTS);
  assert.equal(EXPORTS.length, 46);
  assert(Object.isFrozen(xlsx));
  assert.equal(xlsx.read.name, 'read'); assert.equal(xlsx.createWriterAsync.name, 'createWriterAsync');
  const error = new xlsx.XlsxError('the sheet is missing', 'SHEET_NOT_FOUND');
  assert(error instanceof Error); assert(error instanceof xlsx.XlsxError);
  assert.equal(error.name, 'XlsxError'); assert.equal(error.constructor, xlsx.XlsxError);
  assert.equal(String(error), 'XlsxError [SHEET_NOT_FOUND]: the sheet is missing');
  assert.deepEqual(Object.keys(error), ['code']);
  assert.equal(Object.getOwnPropertyDescriptor(error, 'message').enumerable, false);
  assert.equal(typeof error.stack, 'string');
  const plain = xlsx.XlsxError('x');
  assert(plain instanceof xlsx.XlsxError); assert.equal(plain.code, 'INTERNAL');
  assert.equal(String(xlsx.XlsxError(null, null)), 'XlsxError [INTERNAL]: ');
});

test('a call starts the host operation of its Rhino name; dates travel as {$d} both ways and onProgress stays here', async () => {
  const when = new Date(Date.UTC(2026, 10, 13, 8, 30));
  const f = fixture({start: ({name, reply}) => {
    if (name !== 'write') return;
    for (const [current, total] of [[1, 2], [2, 2]]) reply('progress', {percent: current * 50, stage: 'write', current, total});
    reply('resolve', {path: '/sdcard/a.xlsx', rows: 2, sizeBytes: 9, modified: {$d: when.getTime()}});
    return true;
  }});
  const seen = [];
  const result = await f.xlsx.write('a.xlsx', [['when', when], {name: '中文', at: when}], {sheet: 'S', onProgress: p => seen.push(p.percent + ':' + p.stage)});
  assert.deepEqual(f.started('write')[0].args[2], ['a.xlsx', [['when', {$d: when.getTime()}], {name: '中文', at: {$d: when.getTime()}}], {sheet: 'S'}]);
  assert(result.modified instanceof Date); assert.equal(result.modified.getTime(), when.getTime());
  assert.deepEqual(seen, ['50:write', '100:write']);
  await f.xlsx.writeAsync('b.xlsx', [[1]], {onProgress: p => seen.push('async ' + p.percent)});
  assert.deepEqual(seen.slice(2), ['async 50', 'async 100'], 'the Async twin starts the same operation and reports progress');
  assert.equal(f.started('write').length, 2);
  const rows = await f.xlsx.readAsync('a.xlsx', undefined);
  assert.deepEqual(f.started('read')[0].args[2], ['a.xlsx'], 'trailing undefined arguments are left out');
  assert(rows[1][1] instanceof Date); assert.equal(rows[1][1].getTime(), 86400000);
  await f.xlsx.info('a.xlsx', null);
  assert.deepEqual(f.started('info')[0].args[2], ['a.xlsx', null]);
  await f.xlsx.convert('a.xlsx', undefined, {format: 'csv'});
  assert.deepEqual(f.started('convert')[0].args[2], ['a.xlsx', null, {format: 'csv'}]);
  assert.equal(await f.xlsx.isAvailable(), true);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 1, 'one client for the execution');
});

test('each call declares the capabilities of XlsxScriptCapabilities.requiredFor', async () => {
  const f = fixture();
  const declared = async (promise, name) => {
    const value = await promise, calls = f.started(name);
    if (name === 'view') await value.close();
    return calls[calls.length - 1].options.permissions;
  };
  const args = {isAvailable: [], info: ['a.xlsx'], sheetNames: ['a.xlsx'], read: ['a.xlsx'], readAll: ['a.xlsx'], write: ['a.xlsx', [[1]]],
    writeAll: ['a.xlsx', {S: [[1]]}], append: ['a.xlsx', [[1]]], convert: ['a.xlsx', 'a.csv'], toCsv: ['a.xlsx'], merge: [['a.xlsx', 'b.xlsx']],
    split: ['a.xlsx'], dedupe: ['a.xlsx'], recalc: ['a.xlsx'], encrypt: ['a.xlsx', 'b.xlsx', {password: 'p'}], decrypt: ['a.xlsx', 'b.xlsx'],
    sniff: ['a.csv'], open: ['a.xlsx'], create: [], createWriter: ['o.xlsx'], view: ['a.xlsx'], fill: ['t.xlsx', 'o.xlsx', {}],
    renderImage: ['a.xlsx', 'a.png']};
  for (const [name] of MODULE) {
    assert.deepEqual(await declared(f.xlsx[name](...args[name]), name), requiredFor(name), name);
    if (name !== 'isAvailable') assert.deepEqual(await declared(f.xlsx[name + 'Async'](...args[name]), name), requiredFor(name), name + 'Async');
  }
  const book = await f.xlsx.open('a.xlsx');
  const bookArgs = {info: [], sheetNames: [], sheet: ['S'], addSheet: ['T'], removeSheet: ['T'], renameSheet: ['S', 'R'], copySheet: ['R', 'C'],
    moveSheet: ['C', 1], setSheetHidden: ['C', true], createStyle: [{bold: true}], recalc: [], save: ['b.xlsx']};
  for (const [name] of WORKBOOK) {
    assert.deepEqual(await declared(book[name](...bookArgs[name]), 'workbook.' + name), requiredFor('workbook.' + name), 'Workbook.' + name);
  }
  const sheet = await book.sheet('S');
  for (const [name, min] of SHEET) {
    assert.deepEqual(await declared(sheet[name](...Array(min).fill(1)), 'sheet.' + name), requiredFor('sheet.' + name), 'Sheet.' + name);
  }
  assert.deepEqual(requiredFor('sheet.renderImage'), ['files', 'files.write'], 'a render writes even without an output (B.10)');
  assert.deepEqual(await declared(sheet.eachRow(() => {}), 'sheet.eachRow'), ['files']);
  assert.deepEqual(await declared(sheet.properties(), 'sheet.properties'), ['files']);
  assert.deepEqual(await declared(sheet.rows, 'sheet.properties'), ['files']);
  assert.deepEqual(await declared(book.properties(), 'workbook.properties'), ['files']);
  await book.close();
  assert.deepEqual(f.started('workbook.close')[0].options.permissions, ['files']);
  const writer = await f.xlsx.createWriter('o.xlsx');
  assert.deepEqual(await declared(writer.addSheet('S'), 'writer.addSheet'), ['files', 'files.write']);
  assert.deepEqual(await declared(writer.addRow([1], {style: {bold: true}}), 'writer.addRow'), ['files', 'files.write']);
  assert.deepEqual(await declared(writer.addRows([[1]]), 'writer.addRows'), ['files', 'files.write']);
  assert.deepEqual(await declared(writer.addChart({type: 'line', series: [{values: 'B2:B3'}]}), 'writer.addChart'), ['files', 'files.write']);
  assert.deepEqual(await declared(writer.close(), 'writer.close'), ['files', 'files.write']);
  assert.deepEqual(await declared((await f.xlsx.createWriter('p.csv')).abort(), 'writer.abort'), ['files', 'files.write']);
  const session = await f.xlsx.view('a.xlsx');
  for (const [name, call] of [['update', () => session.update([[1]])], ['select', () => session.select(2)], ['state', () => session.state()], ['close', () => session.close()]]) {
    assert.deepEqual(await declared(call(), 'view.' + name), ['files', 'ui'], 'SheetViewSession.' + name);
  }
  assert(f.calls.filter(x => x.method !== 'start').every(x => x.options.permissions.length === 0), 'client calls declare nothing');
});

test('Rhino argument checks reject with INVALID_ARGUMENT before anything starts', async () => {
  const f = fixture();
  await invalid(f.xlsx.read(), 'xlsx.read needs at least 1 argument(s), got 0');
  await invalid(f.xlsx.isAvailable(1), 'xlsx.isAvailable takes at most 0 argument(s), got 1');
  await invalid(f.xlsx.writeAsync('a.xlsx', [], {}, 1), 'xlsx.writeAsync takes at most 3 argument(s), got 4');
  await invalid(f.xlsx.readAll('a.xlsx', {onProgress: 1}), "'options.onProgress' must be a function, got 1 (number)");
  await invalid(f.xlsx.info(() => {}), 'argument must be JSON-compatible, got () => {} (function)');
  const cycle = {}; cycle.self = cycle;
  await assert.rejects(f.xlsx.write('a.xlsx', [cycle]), error => error.code === 'INVALID_ARGUMENT' && error.message.startsWith('argument must be JSON-compatible: '));
  await assert.rejects(f.xlsx.write('a.xlsx', [[1, NaN]]), error => error.code === 'INVALID_ARGUMENT' && error.message === "'1' holds NaN, which JSON cannot carry");
  await assert.rejects(f.xlsx.write('a.xlsx', [{at: new Date(NaN)}]), {code: 'INVALID_ARGUMENT', message: "'at' is an invalid Date"});
  await invalid(f.xlsx.read('a.xlsx', {limit: 10n}));
  assert.equal(f.calls.filter(x => x.method === 'start').length, 0);
  // Only the last argument carries onProgress, never a row argument; null is skipped, and methods without progress ignore it (D47).
  const seen = [];
  const g = fixture({start: ({name, reply}) => { reply('progress', {percent: 1}); reply('resolve', name.includes('.') ? null : {path: 'x'}); return true; }});
  await g.xlsx.convert('a.xlsx', 'b.csv', {onProgress: null});
  assert.deepEqual(g.started('convert')[0].args[2], ['a.xlsx', 'b.csv', {}]);
  await g.xlsx.info('a.xlsx', {onProgress: () => seen.push('info')});
  assert.deepEqual(g.started('info')[0].args[2], ['a.xlsx', {}]);
  await g.xlsx.dedupe('a.xlsx', 'b.xlsx', {onProgress: () => seen.push('dedupe')});
  assert.deepEqual(seen, ['dedupe']);
});

test('a throwing onProgress cancels the call on the host and the call rejects with it', async () => {
  const f = fixture({start: ({name, reply}) => { if (name === 'merge' || name === 'encrypt') { for (const percent of [1, 2, 3]) reply('progress', {percent}); return false; } }});
  let count = 0;
  await assert.rejects(f.xlsx.merge(['a.xlsx', 'b.xlsx'], 'c.xlsx', {onProgress: () => { count++; throw new Error('callback broke'); }}), {message: 'callback broke'});
  assert.equal(count, 1);
  await until(() => f.cancels().length === 1, 'cancel of merge');
  assert.deepEqual(f.cancels(), [f.started('merge')[0].id]);
  count = 0;
  await assert.rejects(f.xlsx.encryptAsync('a.xlsx', 'b.xlsx', {password: 'p', onProgress: async () => { count++; throw new Error('async broke'); }}), {message: 'async broke'});
  assert.equal(count, 1);
  await until(() => f.cancels().length === 2, 'cancel of encrypt');
});

test('cancel() is a non-enumerable member of each answer: true while the call runs, CANCELLED, and the host cancels', async () => {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const f = fixture({start: async ({name}) => { if (name === 'toCsv') return false; if (name === 'split') { await gate; return false; } }});
  const running = f.xlsx.toCsv('a.xlsx', 'a.csv');
  assert.equal(Object.getOwnPropertyDescriptor(running, 'cancel').enumerable, false);
  assert.equal(Object.getOwnPropertyDescriptor(running, 'cancel').writable, false);
  await until(() => f.started('toCsv').length === 1, 'start');
  await tick();
  assert.equal(running.cancel(), true);
  await assert.rejects(running, error => error instanceof f.xlsx.XlsxError && error.code === 'CANCELLED' && error.message === 'XLSX operation cancelled');
  assert.equal(running.cancel(), false);
  await until(() => f.cancels().includes(f.started('toCsv')[0].id), 'host cancel');
  // A cancel while start is on its way reaches the host once the operation id is known.
  const early = f.xlsx.splitAsync('a.xlsx', 'dir');
  await until(() => f.calls.some(x => x.method === 'start' && x.args[1] === 'split'), 'start sent');
  assert.equal(early.cancel(), true);
  await assert.rejects(early, {code: 'CANCELLED'});
  release();
  await until(() => f.cancels().length === 2, 'late cancel');
  const done = f.xlsx.isAvailable();
  assert.equal(await done, true);
  assert.equal(done.cancel(), false);
});

test('rejections and request failures answer XlsxError with the Rhino code and keep the capability fields', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name === 'info') { reply('reject', {code: 'WRONG_PASSWORD', message: 'the password is wrong'}); return true; }
    if (name === 'sniff') throw Object.assign(new Error('unknown option'), {code: 'ERR_AUTOJS6_XLSX_INVALID_ARGUMENT'});
    if (name === 'write') throw Object.assign(new Error('Capability files.write is not declared'), {code: 'ERR_AUTOJS6_CAPABILITY_NOT_DECLARED', capability: 'files.write', missingCapabilities: ['files.write']});
  }});
  await assert.rejects(f.xlsx.info('a.xlsx', {password: 'x'}), error => error instanceof f.xlsx.XlsxError && error.code === 'WRONG_PASSWORD' && error.message === 'the password is wrong');
  await assert.rejects(f.xlsx.sniff('a.csv'), {name: 'XlsxError', code: 'INVALID_ARGUMENT', message: 'unknown option'});
  await assert.rejects(f.xlsx.write('a.xlsx', [[1]]), error => error.code === 'ERR_AUTOJS6_CAPABILITY_NOT_DECLARED' && error.capability === 'files.write'
    && error.missingCapabilities[0] === 'files.write');
});

test('rejections keep the details of Rhino XlsxError: cause, sheet, ref and the maxScale of a render beyond the ceilings (3-Tally Sheet Q228 (a), D427)', async () => {
  const f = fixture({start: ({name, reply}) => {
    if (name === 'renderImage') { reply('reject', {code: 'LIMIT_EXCEEDED', message: 'the largest scale that fits is 0.36', maxScale: 0.36}); return true; }
    if (name === 'recalc') { reply('reject', {code: 'FORMULA_ERROR', message: '#DIV/0!', cause: 'ArithmeticException', sheet: 'Data', ref: 'B2'}); return true; }
    if (name === 'info') { reply('reject', {code: 'LIMIT_EXCEEDED', message: 'old host'}); return true; }
  }});
  await assert.rejects(f.xlsx.renderImage('a.xlsx', 'a.png', {scale: 4}), error => error instanceof f.xlsx.XlsxError && error.code === 'LIMIT_EXCEEDED'
    && error.maxScale === 0.36 && Object.keys(error).includes('maxScale'));
  await assert.rejects(f.xlsx.recalc('a.xlsx'), error => error.code === 'FORMULA_ERROR' && error.cause === 'ArithmeticException' && error.sheet === 'Data'
    && error.ref === 'B2' && !('maxScale' in error));
  // A host without the fields (6.8.1 builds before Q228) leaves them undefined. zh-CN: 没有这些字段的宿主不设置它们.
  await assert.rejects(f.xlsx.info('a.xlsx'), error => error.code === 'LIMIT_EXCEEDED' && !('maxScale' in error) && error.cause === undefined);
});

test('open answers a frozen Workbook whose sheet / addSheet / copySheet answer Sheets; names follow renames and removals', async () => {
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'workbook.save') { reply('progress', {percent: 50}); reply('resolve', {path: input[1] || '/sdcard/a.xlsx', sizeBytes: 9}); return true; }
  }});
  const book = await f.xlsx.open('a.xlsx', {password: 'p'});
  const id = f.started('open')[0].id;
  assert(Object.isFrozen(book));
  assert.deepEqual(Object.keys(book), WORKBOOK_MEMBERS);
  assert.equal(book.format, 'xlsx'); assert.equal(book.mode, 'edit'); assert.equal(book.isClosed, false);
  assert.equal(String(book), 'Workbook { format: xlsx, mode: edit }');
  const sheet = await book.sheet('Data');
  assert(Object.isFrozen(sheet));
  assert.deepEqual(Object.keys(sheet), SHEET_MEMBERS);
  assert.deepEqual(f.started('workbook.sheet')[0].args[2], [id, 'Data']);
  assert.equal(sheet.name, 'Data'); assert.equal(String(sheet), 'Sheet { name: Data }');
  assert.equal(await book.sheetAsync('Data'), sheet, 'one Sheet per host id');
  assert.deepEqual(await sheet.properties(), {name: 'Data', index: 1, rows: 10, cols: 2, dimension: 'A1:B10'});
  assert.equal(await book.renameSheet('Data', 'Renamed'), null);
  assert.equal(sheet.name, 'Renamed');
  const copy = await book.copySheet('Renamed', 'Copy');
  assert.equal(copy.name, 'Copy');
  const other = await book.addSheet('Other', {index: 1});
  assert.deepEqual(f.started('workbook.addSheet')[0].args[2], [id, 'Other', {index: 1}]);
  await book.removeSheet('Other');
  assert.equal(String(other), 'Sheet { name: Other, removed }');
  assert.equal(String(copy), 'Sheet { name: Copy }');
  const sheetId = f.started('sheet.properties')[0].args[2][0];
  await sheet.set('A1', new Date(0));
  assert.deepEqual(f.started('sheet.set')[0].args[2], [sheetId, 'A1', {$d: 0}]);
  const rows = await sheet.read({range: 'A1:B2'});
  assert(rows[1][1] instanceof Date);
  const seen = [];
  assert.equal((await book.saveAsync('b.xlsx', {onProgress: value => seen.push(value.percent)})).path, 'b.xlsx');
  assert.deepEqual(seen, [50]);
  assert.deepEqual(f.started('workbook.save')[0].args[2], [id, 'b.xlsx', {}]);
  assert.deepEqual(await book.properties(), {format: 'xlsx', mode: 'edit', isClosed: false});
  await invalid(book.renameSheet('x'), 'Workbook.renameSheet needs at least 2 argument(s), got 1');
  await invalid(sheet.cellAsync(), 'Sheet.cellAsync needs at least 1 argument(s), got 0');
  const closing = book.close();
  assert.equal(book.isClosed, true);
  assert.equal(book.closeAsync(), closing);
  assert.equal(await closing, undefined);
  assert.deepEqual(f.started('workbook.close').map(x => x.args[2]), [[id]]);
  assert.equal(String(book), 'Workbook { format: xlsx, mode: edit, closed }');
  const before = f.calls.length;
  await assert.rejects(book.infoAsync(), error => error instanceof f.xlsx.XlsxError && error.code === 'SESSION_CLOSED' && error.message === 'the workbook is closed');
  await assert.rejects(sheet.read(), {code: 'SESSION_CLOSED', message: 'the workbook is closed'});
  assert.equal(f.calls.filter((x, i) => i >= before && x.method === 'start').length, 0);
});

test('index / rows / cols / dimension answer the live figure as a Promise on every read, after the calls before them (Q110 (b))', async () => {
  let rows = 10;
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'sheet.append') { rows += input[1].length; reply('resolve', null); return true; }
    if (name === 'sheet.properties') { reply('resolve', {name: 'Data', index: 2, rows, cols: 3, dimension: 'A1:C' + rows}); return true; }
  }});
  const book = await f.xlsx.create();
  const sheet = await book.sheet('Data');
  const reads = () => f.started('sheet.properties').length;
  const reading = sheet.rows;
  assert(reading instanceof Promise);
  assert.equal(typeof reading.cancel, 'function');
  assert.equal(await reading, 10);
  assert.deepEqual([await sheet.index, await sheet.cols, await sheet.dimension], [2, 3, 'A1:C10']);
  assert.equal(reads(), 4, 'each read asks the plugin');
  assert.deepEqual(Object.getOwnPropertyDescriptor(sheet, 'rows').set, undefined);
  // Not awaited, the append still comes first: the reads after it answer the new figures.
  const appending = sheet.append([[1], [2]]);
  const after = sheet.rows, dimension = sheet.dimension;
  assert.equal(await after, 12);
  assert.equal(await dimension, 'A1:C12');
  assert.equal(await appending, null);
  assert.deepEqual(f.started('sheet.properties').map(x => x.args[2]).at(-1), [f.started('sheet.append')[0].args[2][0]]);
  // A read nobody awaits does not end the script; an awaited one rejects as the other calls of a closed workbook.
  await book.close();
  const unhandled = [], listen = reason => unhandled.push(reason);
  process.on('unhandledRejection', listen);
  try {
    void sheet.cols;
    assert.equal(JSON.stringify(sheet), JSON.stringify({name: 'Data', index: {}, rows: {}, cols: {}, dimension: {}}));
    await tick();
  } finally {
    process.off('unhandledRejection', listen);
  }
  assert.deepEqual(unhandled, []);
  await assert.rejects(sheet.index, {code: 'SESSION_CLOSED', message: 'the workbook is closed'});
  assert.equal(reads(), 6, 'a closed workbook asks nothing');
});

test('the calls on one workbook and its sheets reach the host in the script order; other calls do not wait', async () => {
  const f = fixture({start: ({name}) => { if (name === 'sheet.set') return false; }});
  const book = await f.xlsx.create();
  const sheet = await book.addSheet('S');
  const setting = sheet.set('A1', 1), reading = sheet.cell('A1'), naming = book.sheetNames();
  assert.equal(await f.xlsx.isAvailable(), true, 'a module call does not wait for the workbook');
  await until(() => f.started('sheet.set').length === 1, 'set');
  await tick();
  assert.equal(f.started('sheet.cell').length, 0, 'the next call waits for the previous one');
  assert.equal(f.started('workbook.sheetNames').length, 0, 'the workbook shares the order of its sheets');
  const set = f.started('sheet.set')[0];
  f.send(set.args[0], set.id, 'resolve', null);
  assert.equal(await setting, null); assert.equal(await reading, 'v'); assert.equal(await naming, null);
  assert.deepEqual(f.starts().slice(-3), ['sheet.set', 'sheet.cell', 'workbook.sheetNames']);
  // A call cancelled in the queue never starts, and the calls after it still wait for the one running.
  const blocking = sheet.set('A2', 2), queued = sheet.cell('A2'), after = sheet.cell('A3');
  await until(() => f.started('sheet.set').length === 2, 'second set');
  assert.equal(queued.cancel(), true);
  await assert.rejects(queued, {code: 'CANCELLED'});
  await tick();
  assert.equal(f.started('sheet.cell').length, 1);
  const second = f.started('sheet.set')[1];
  f.send(second.args[0], second.id, 'resolve', null);
  await blocking; assert.equal(await after, 'v');
  assert.deepEqual(f.started('sheet.cell').map(x => x.args[2][1]), ['A1', 'A3']);
});

test('eachRow(callback, options?) hands over row chunks with Dates and answers the rows delivered; false and throws stop the host', async () => {
  const chunks = (reply, count) => {
    for (let i = 0; i < count; i++) reply('rows', {rows: [[i * 2 + 1, {$d: 0}], [i * 2 + 2, null]], startRow: i * 2 + 1});
    reply('resolve', null);
  };
  const f = fixture({start: ({name, reply}) => { if (name === 'sheet.eachRow') { chunks(reply, 5); return true; } }});
  const book = await f.xlsx.open('a.xlsx'), sheet = await book.sheet(1);
  const seen = [];
  const count = await sheet.eachRow((rows, startRow) => { seen.push(startRow + ':' + rows.length + ':' + (rows[0][1] instanceof Date)); }, {header: false});
  assert.equal(count, 10);
  assert.deepEqual(seen, ['1:2:true', '3:2:true', '5:2:true', '7:2:true', '9:2:true']);
  assert.deepEqual(f.started('sheet.eachRow')[0].args[2].slice(1), [{header: false}]);
  // Only false stops, and the rows of the stopping chunk count.
  assert.equal(await sheet.eachRowAsync((rows, startRow) => startRow === 3 ? false : 0), 4);
  await until(() => f.cancels().includes(f.started('sheet.eachRow')[1].id), 'stop cancels the reader');
  // An answered Promise is awaited before the next chunk.
  const order = [];
  assert.equal(await sheet.eachRow(async (rows, startRow) => { order.push('in ' + startRow); await tick(); order.push('out ' + startRow); }), 10);
  assert.deepEqual(order.slice(0, 4), ['in 1', 'out 1', 'in 3', 'out 3']);
  await assert.rejects(sheet.eachRow(rows => { if (rows[0][0] === 5) throw new Error('callback broke'); }), {message: 'callback broke'});
  await until(() => f.cancels().includes(f.started('sheet.eachRow')[3].id), 'a throw cancels the reader');
  await invalid(sheet.eachRow(() => {}, {}, 1), 'Sheet.eachRow takes at most 2 argument(s), got 3');
  await invalid(sheet.eachRowAsync(() => {}, 1, 2), 'Sheet.eachRowAsync takes at most 2 argument(s), got 3');
  const g = fixture({start: ({name, reply}) => { if (name === 'sheet.eachRow') { reply('rows', {rows: [[1]], startRow: 1}); reply('reject', {code: 'IO_ERROR', message: 'read failed'}); return true; } }});
  const failing = await (await g.xlsx.open('a.xlsx')).sheet(1);
  const delivered = [];
  await assert.rejects(failing.eachRow(rows => delivered.push(rows.length)), {name: 'XlsxError', code: 'IO_ERROR'});
  assert.deepEqual(delivered, [1], 'the chunks before the failure were delivered');
});

test('a slow eachRow callback pauses the poll of its reader with two chunks waiting, and resumes as they drain', async () => {
  const polls = [];
  const f = fixture({poll: args => polls.push(args[1].slice()), start: ({name, reply}) => {
    if (name !== 'sheet.eachRow') return;
    for (let i = 0; i < 6; i++) reply('rows', {rows: [[i], [i]], startRow: i * 2 + 1});
    reply('resolve', null); return true;
  }});
  const sheet = await (await f.xlsx.open('a.xlsx')).sheet(1);
  const answers = [];
  const counting = sheet.eachRow(() => new Promise(resolve => answers.push(resolve)));
  await until(() => answers.length === 1, 'first chunk');
  const id = () => f.started('sheet.eachRow')[0].id;
  // Nothing else is pending, so a paused reader leaves the client unpolled.
  let last = -1;
  await until(() => { const stable = polls.length > 0 && polls.length === last; last = polls.length; return stable; }, 'pause');
  const paused = polls.length;
  await tick(); await tick();
  assert.equal(polls.length, paused, 'no poll while the reader is paused');
  assert(f.clients.get(f.started('sheet.eachRow')[0].args[0]).some(x => x.id === id()), 'its events wait on the host');
  for (let n = 1; n <= 6; n++) { answers[n - 1](); await until(() => answers.length === Math.min(n + 1, 6) || n === 6, 'chunk ' + (n + 1)); }
  assert.equal(await counting, 12);
});

test('eachRow(options?) is a lazy async iterator of {rows, startRow}; break and cancel() stop the reader', async () => {
  const f = fixture({start: ({name, input, reply}) => {
    if (name !== 'sheet.eachRow') return;
    if (input[1]?.fail) { reply('rows', {rows: [[1]], startRow: 1}); reply('reject', {code: 'IO_ERROR', message: 'read failed'}); return true; }
    for (let i = 0; i < 4; i++) reply('rows', {rows: [[i, {$d: 1000}]], startRow: i + 1});
    reply('resolve', null); return true;
  }});
  const sheet = await (await f.xlsx.open('a.xlsx')).sheet('S');
  const iterator = sheet.eachRow({header: false});
  assert.equal(typeof iterator[Symbol.asyncIterator], 'function');
  assert.equal(Object.getOwnPropertyDescriptor(iterator, 'cancel').enumerable, false);
  await tick();
  assert.equal(f.started('sheet.eachRow').length, 0, 'nothing starts before the first next()');
  const seen = [];
  for await (const chunk of iterator) seen.push(chunk.startRow + ':' + chunk.rows.length + ':' + (chunk.rows[0][1] instanceof Date));
  assert.deepEqual(seen, ['1:1:true', '2:1:true', '3:1:true', '4:1:true']);
  assert.deepEqual(f.started('sheet.eachRow')[0].args[2].slice(1), [{header: false}]);
  assert.deepEqual(await iterator.next(), {value: undefined, done: true});
  for await (const chunk of sheet.eachRowAsync()) if (chunk.startRow === 2) break;
  await until(() => f.cancels().includes(f.started('sheet.eachRow')[1].id), 'break cancels the reader');
  const cancelled = sheet.eachRow();
  assert.equal((await cancelled.next()).value.startRow, 1);
  assert.equal(cancelled.cancel(), true);
  assert.equal(cancelled.cancel(), false);
  assert.deepEqual(await cancelled.next(), {value: undefined, done: true});
  await until(() => f.cancels().includes(f.started('sheet.eachRow')[2].id), 'cancel() cancels the reader');
  const failing = sheet.eachRow({fail: true});
  assert.equal((await failing.next()).value.startRow, 1);
  await assert.rejects(failing.next(), {name: 'XlsxError', code: 'IO_ERROR', message: 'read failed'});
  assert.deepEqual(await failing.next(), {value: undefined, done: true});
  await invalid(sheet.eachRow({}, 1).next(), 'Sheet.eachRow takes at most 1 argument(s), got 2');
});

test('createWriter answers a Writer: addRow rows leave by 1000 in order, other calls send them first, close reports progress', async () => {
  const f = fixture();
  const writer = await f.xlsx.createWriter('out.xlsx', {format: 'xlsx'});
  const id = f.started('createWriter')[0].id;
  assert(Object.isFrozen(writer));
  assert.deepEqual(Object.keys(writer), WRITER_MEMBERS);
  assert.equal(writer.format, 'xlsx');
  assert.equal(await writer.addSheet('S', {header: ['n', 'when']}), null);
  const answers = [];
  for (let i = 0; i < 2500; i++) answers.push(writer.addRow(i === 1500 ? {n: i, when: new Date(0)} : [i, 'x' + i]));
  assert.equal(writer.rowCount, 2500);
  assert.equal(f.started('writer.addRow').length, 0, 'plain rows wait here');
  assert.deepEqual(await Promise.all(answers.slice(0, 3)), [null, null, null]);
  await writer.addRows([[1, 2], [3, 4]]);
  await writer.addRowAsync([5], {style: {bold: true}});
  assert.deepEqual(f.started('writer.addRows').map(x => x.args[2][1].length), [1000, 1000, 500, 2]);
  assert.deepEqual(f.started('writer.addRows')[0].args[2][1][0], [0, 'x0']);
  assert.deepEqual(f.started('writer.addRows')[1].args[2][1][500], {n: 1500, when: {$d: 0}});
  assert.deepEqual(f.started('writer.addRow')[0].args[2], [id, [5], {style: {bold: true}}]);
  await invalid(writer.addRow([NaN]), "'0' holds NaN, which JSON cannot carry");
  assert.deepEqual(f.starts().filter(x => x.startsWith('writer.')), ['writer.addSheet', 'writer.addRows', 'writer.addRows', 'writer.addRows', 'writer.addRows', 'writer.addRow']);
  assert.equal(writer.rowCount, 2503);
  assert.equal(String(writer), 'Writer { format: xlsx, rowCount: 2503 }');
  writer.addRow(['last']);
  const seen = [];
  assert.deepEqual(await writer.close({onProgress: p => seen.push(p.percent + ':' + p.stage)}), {path: '/sdcard/out.xlsx', rows: 3, sizeBytes: 9});
  assert.deepEqual(seen, ['100:close']);
  assert.deepEqual(f.starts().slice(-2), ['writer.addRows', 'writer.close'], 'close sends the waiting rows first');
  assert.deepEqual(f.started('writer.close')[0].args[2], [id, {}]);
  await assert.rejects(writer.closeAsync(), {code: 'SESSION_CLOSED', message: 'the writer is closed'});
  await assert.rejects(writer.addRow([1]), {code: 'SESSION_CLOSED'});
  assert.equal(await writer.abort(), null);
  assert.equal(f.started('writer.abort').length, 0, 'abort after close does nothing');
  await invalid(writer.addRows(), 'Writer.addRows needs at least 1 argument(s), got 0');
  await invalid(writer.close(1, 2), 'Writer.close takes at most 1 argument(s), got 2');
});

test('arguments above 24 KiB reach the host in 16 KiB stage pieces and start names the upload (Q41 (a))', async () => {
  const f = fixture();
  await f.xlsx.write('small.xlsx', [['a', 1]]);
  assert.equal(f.calls.filter(x => x.method === 'stage').length, 0, 'small arguments go with start');
  assert.deepEqual(f.started('write')[0].args[2], ['small.xlsx', [['a', 1]]]);
  // 1000 rows of about 60 bytes, with CJK text the pieces cut through and Dates. zh-CN: 约 60 字节的 1000 行, 含被分段切开的汉字与日期.
  const rows = Array.from({length: 1000}, (_, i) => ['名称-' + i, i, 'x'.repeat(30), new Date(i)]);
  const progress = [];
  await f.xlsx.write('big.xlsx', rows, {onProgress: p => progress.push(p)});
  const expected = ['big.xlsx', rows.map(([a, b, c, d]) => [a, b, c, {$d: d.getTime()}]), {}];
  const bytes = Buffer.byteLength(JSON.stringify(expected));
  assert(bytes > 24 * 1024, String(bytes));
  const stages = f.calls.filter(x => x.method === 'stage'), start = f.started('write')[1];
  assert.equal(stages.length, Math.ceil(bytes / (16 * 1024)));
  assert.equal(stages[0].args[0], start.args[0]);
  assert.equal(stages[0].args[1], null);
  for (const stage of stages.slice(1)) assert.equal(stage.args[1], start.args[2]);
  for (const stage of stages) assert(Buffer.from(stage.args[2], 'base64').length <= 16 * 1024);
  assert.equal(typeof start.args[2], 'string');
  assert.deepEqual(start.input, expected);
  assert.deepEqual(start.options.permissions, ['files', 'files.write'], 'start still declares the capabilities');
  assert.equal(f.staged.size, 0);
  // A writer's chunk of 1000 rows is staged as well. zh-CN: Writer 的 1000 行一块同样分段送达.
  const writer = await f.xlsx.createWriter('w.xlsx');
  for (let i = 0; i < 1000; i++) writer.addRow(['行-' + i, i, 'y'.repeat(30)]);
  await writer.close();
  const chunk = f.started('writer.addRows')[0];
  assert.equal(typeof chunk.args[2], 'string');
  assert.equal(chunk.input[1].length, 1000);
  assert.deepEqual(chunk.input[1][999], ['行-999', 999, 'y'.repeat(30)]);
  assert.equal(f.staged.size, 0);
});

test('rows that fail to leave stay counted; a close whose rows fail aborts the writer; abort keeps the waiting rows counted (D201)', async () => {
  let failing = true;
  const f = fixture({start: ({name, reply}) => { if (name === 'writer.addRows' && failing) { reply('reject', {code: 'IO_ERROR', message: 'disk full'}); return true; } }});
  const writer = await f.xlsx.createWriter('o.csv');
  for (let i = 0; i < 999; i++) writer.addRow([i]);
  await assert.rejects(writer.addRow([999]), {code: 'IO_ERROR', message: 'disk full'});
  assert.equal(writer.rowCount, 1000, 'the rows are back in the buffer');
  await assert.rejects(writer.close(), {code: 'IO_ERROR'});
  await until(() => f.started('writer.abort').length === 1, 'abort');
  assert.equal(f.started('writer.close').length, 0);
  assert.equal(writer.rowCount, 1000, 'a failed close keeps the count');
  await assert.rejects(writer.addRow([1000]), {code: 'SESSION_CLOSED'});
  await assert.rejects(writer.addRows([[1000]]), {code: 'SESSION_CLOSED'});
  assert.equal(writer.rowCount, 1000);
  failing = false;
  const other = await f.xlsx.createWriterAsync('p.csv');
  other.addRow([1]); other.addRow([2]);
  assert.equal(await other.abortAsync(), null);
  assert.equal(other.rowCount, 2, 'as Rhino, abort keeps the count');
  await assert.rejects(other.addRow([3]), {code: 'SESSION_CLOSED'});
  await assert.rejects(other.addSheet('T'), {code: 'SESSION_CLOSED'});
  assert.equal(other.rowCount, 2);
  assert.equal(await other.abort(), null);
  assert.equal(f.started('writer.abort').length, 2);
  assert.equal(f.started('writer.addRows').length, 2, 'the aborted rows never left');
  assert.equal(f.started('writer.addSheet').length, 0);
});

test('a failed send keeps only the rows the plugin did not accept, addRows counts what left, a retry repeats no row (Q100 (a))', async () => {
  // The host takes the rows of `failing.accept` before it rejects with `failing.error` (its acceptedRows, if any).
  // zh-CN: 宿主先接收 `failing.accept` 行, 再以 `failing.error` (可带 acceptedRows) 拒绝.
  let failing = null;
  const written = [];
  const f = fixture({start: ({name, input, reply}) => {
    if (name !== 'writer.addRows') return;
    const rows = input[1];
    if (!failing) { written.push(...rows); return; }
    written.push(...rows.slice(0, failing.accept));
    reply('reject', failing.error); failing = null; return true;
  }});
  const writer = await f.xlsx.createWriter('q.csv');
  failing = {accept: 600, error: {code: 'LIMIT_EXCEEDED', message: 'chunk 2 failed', acceptedRows: 600}};
  for (let i = 0; i < 999; i++) writer.addRow([i]);
  const error = await writer.addRow([999]).then(() => assert.fail('the send should fail'), error => error);
  assert.equal(error.code, 'LIMIT_EXCEEDED');
  assert.equal(error.acceptedRows, undefined, 'no field beyond Rhino XlsxError');
  assert.deepEqual(Object.keys(error), ['code']);
  assert.equal(writer.rowCount, 1000, 'the 400 rows the plugin did not take are back in the buffer');
  await writer.addSheet('next');
  assert.deepEqual(f.started('writer.addRows')[1].input[1], Array.from({length: 400}, (_, i) => [600 + i]));
  assert.deepEqual(written, Array.from({length: 1000}, (_, i) => [i]), 'every row once, in order');
  assert.equal(writer.rowCount, 1000);
  // An explicit addRows counts the rows that left, as Rhino; the script retries the rest. zh-CN: 显式 addRows 按已发出的行计数, 同 Rhino; 脚本重试其余的行.
  const rows = [['a'], ['b'], ['c']], before = writer.rowCount;
  failing = {accept: 1, error: {code: 'INVALID_ARGUMENT', message: 'row 2 is invalid', acceptedRows: 1}};
  await assert.rejects(writer.addRows(rows), {code: 'INVALID_ARGUMENT'});
  assert.equal(writer.rowCount, before + 1);
  await writer.addRows(rows.slice(writer.rowCount - before));
  assert.equal(writer.rowCount, before + 3);
  assert.deepEqual(written.slice(-3), rows);
  // Rows sent ahead of an addRows count once: their send read the count, the addRows that failed with it adds none.
  // zh-CN: addRows 之前发出的缓冲行只计一次: 计数由其发送读取, 随之失败的 addRows 不再计入.
  writer.addRow(['x']); writer.addRow(['y']);
  failing = {accept: 1, error: {code: 'IO_ERROR', message: 'disk full', acceptedRows: 1}};
  await assert.rejects(writer.addRows([['z']]), {code: 'IO_ERROR'});
  assert.equal(writer.rowCount, before + 5, 'x left, y waits, z was refused');
  assert.deepEqual(written.slice(-1), [['x']]);
  // A host without acceptedRows (a 6.8.1 pre-release) or with a count above the rows sent puts back the whole send.
  // zh-CN: 没有 acceptedRows 的宿主 (6.8.1 预发布构建), 或计数超过发送行数时, 整批放回.
  for (const extra of [{}, {acceptedRows: 5}, {acceptedRows: -1}, {acceptedRows: 0.5}]) {
    failing = {accept: 0, error: {code: 'IO_ERROR', message: 'binder failed', ...extra}};
    await assert.rejects(writer.addSheet('S'), {code: 'IO_ERROR'});
    assert.equal(writer.rowCount, before + 5);
  }
  await writer.close();
  assert.deepEqual(written.slice(-1), [['y']]);
  assert.equal(written.length, before + 5);
  // A SESSION_CLOSED of the host closes the facade's writer as well (D201). zh-CN: 宿主的 SESSION_CLOSED 同样关闭门面的写出器 (D201).
  const lost = await f.xlsx.createWriter('r.csv');
  lost.addRow([1]);
  failing = {accept: 0, error: {code: 'SESSION_CLOSED', message: 'the writer is closed (addRows)', acceptedRows: 0}};
  await assert.rejects(lost.addSheet('S'), {code: 'SESSION_CLOSED'});
  await assert.rejects(lost.addRow([2]), {code: 'SESSION_CLOSED', message: 'the writer is closed'});
  assert.equal(lost.rowCount, 1);
});

test('calls the script did not await keep the order of rows and sheets around a failed send (Q104 (b))', async () => {
  // The host writes [sheet, row]; a failing send takes `failing.accept` rows first. zh-CN: 宿主按 [工作表, 行] 记录; 失败的发送先接收 `failing.accept` 行.
  let failing = null, sheet = null;
  const written = [];
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'writer.addSheet') sheet = input[1];
    if (name !== 'writer.addRows') return;
    const rows = input[1];
    if (!failing) { written.push(...rows.map(row => [sheet, ...row])); return; }
    written.push(...rows.slice(0, failing.accept).map(row => [sheet, ...row]));
    reply('reject', failing.error); failing = null; return true;
  }});
  const writer = await f.xlsx.createWriter('o.xlsx');
  failing = {accept: 300, error: {code: 'IO_ERROR', message: 'disk full', acceptedRows: 300}};
  const answers = [];
  for (let i = 0; i < 1000; i++) answers.push(writer.addRow(['a', i]));
  answers.push(writer.addRows([['a', 'x']]), writer.addSheet('B'));
  for (let i = 0; i < 5; i++) answers.push(writer.addRow(['b', i]));
  answers.push(writer.close());
  const settled = await Promise.allSettled(answers);
  assert.deepEqual(settled.flatMap((x, i) => x.status === 'rejected' ? [i + ':' + x.reason.code] : []), ['999:IO_ERROR'], 'only the send that failed rejects');
  const expected = [...Array.from({length: 1000}, (_, i) => [null, 'a', i]), [null, 'a', 'x'], ...Array.from({length: 5}, (_, i) => ['B', 'b', i])];
  assert.deepEqual(written, expected, 'every row once, in order, in the sheet it was added for');
  assert.deepEqual(f.starts().filter(x => x.startsWith('writer.')), ['writer.addRows', 'writer.addRows', 'writer.addRows', 'writer.addSheet', 'writer.addRows', 'writer.close']);
  assert.deepEqual(f.started('writer.addRows').map(x => x.input[1].length), [1000, 700, 1, 5]);
  assert.equal(writer.rowCount, 1006);
  // Rows a failed send left count toward the next 1000, as in the host's buffer. zh-CN: 失败发送留下的行计入下一个 1000 行, 同宿主缓冲.
  const next = await f.xlsx.createWriter('n.csv');
  failing = {accept: 400, error: {code: 'IO_ERROR', message: 'disk full', acceptedRows: 400}};
  for (let i = 0; i < 999; i++) next.addRow([i]);
  await assert.rejects(next.addRow([999]), {code: 'IO_ERROR'});
  for (let i = 1000; i < 1399; i++) next.addRow([i]);
  assert.equal(f.started('writer.addRows').length, 5, '999 rows wait');
  await next.addRow([1399]);
  assert.deepEqual(f.started('writer.addRows')[5].input[1], Array.from({length: 1000}, (_, i) => [400 + i]));
  assert.equal(next.rowCount, 1400);
});

test('a cancelled send answers once the host told the rows it took; the calls after it wait, and a retry repeats no row (Q104 (b))', async () => {
  // `held` sends wait for the test; a cancel answers through `cancelled` with the rows taken. zh-CN: `held` 的发送等待用例作答; 取消经 `cancelled` 带已接收行数作答.
  let hold = false, delay = 0;
  const written = [], held = [], cancelled = [];
  const f = fixture({
    start: async ({name, input, id, reply}) => {
      if (name !== 'writer.addRows') return;
      const rows = input[1];
      if (delay) { await new Promise(resolve => setTimeout(resolve, delay)); written.push(...rows); reply('resolve', null); return true; }
      if (!hold) { written.push(...rows); return; }
      held.push({id, rows, reply}); return false;
    },
    cancel: ({id, reply}) => { cancelled.push({id, reply}); return true; }
  });
  const writer = await f.xlsx.createWriter('c.csv');
  hold = true;
  for (let i = 0; i < 999; i++) writer.addRow([i]);
  const sending = writer.addRow([999]);
  await until(() => held.length === 1, 'send');
  hold = false;
  const after = writer.addSheet('next');
  assert.equal(sending.cancel(), true);
  assert.equal(sending.cancel(), false);
  await until(() => cancelled.length === 1, 'host cancel');
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.deepEqual(f.starts().filter(x => x.startsWith('writer.')), ['writer.addRows'], 'the next call waits for the answer');
  // The plugin took 400 rows before the cancel. zh-CN: 插件在取消前接收了 400 行.
  written.push(...held[0].rows.slice(0, 400));
  cancelled[0].reply('reject', {code: 'CANCELLED', message: 'XLSX operation cancelled', acceptedRows: 400});
  const error = await sending.then(() => assert.fail('the send should be cancelled'), error => error);
  assert(error instanceof f.xlsx.XlsxError);
  assert.equal(error.code, 'CANCELLED');
  assert.equal(error.message, 'XLSX operation cancelled');
  assert.deepEqual(Object.keys(error), ['code']);
  assert.equal(writer.rowCount, 1000);
  assert.equal(await after, null);
  assert.deepEqual(f.started('writer.addRows')[1].input[1], Array.from({length: 600}, (_, i) => [400 + i]));
  assert.deepEqual(f.starts().filter(x => x.startsWith('writer.')), ['writer.addRows', 'writer.addRows', 'writer.addSheet']);
  assert.deepEqual(written, Array.from({length: 1000}, (_, i) => [i]), 'every row once, in order');
  // A send cancelled before its turn never starts; its rows leave with the next. zh-CN: 轮到之前被取消的发送不会开始, 其行随下一次发送送出.
  hold = true;
  let last = null;
  for (let i = 1000; i < 2000; i++) last = writer.addRow([i]);
  const running = last;
  await until(() => held.length === 2, 'second send');
  hold = false;
  for (let i = 2000; i < 3000; i++) last = writer.addRow([i]);
  assert.equal(last.cancel(), true);
  await assert.rejects(last, {code: 'CANCELLED'});
  written.push(...held[1].rows); held[1].reply('resolve', null);
  assert.equal(await running, null);
  assert.equal(writer.rowCount, 3000);
  await writer.addSheet('more');
  assert.deepEqual(f.started('writer.addRows')[3].input[1], Array.from({length: 1000}, (_, i) => [2000 + i]));
  // A cancel the host answers after the plugin took every row counts them all. zh-CN: 宿主在插件接收全部行之后才回应的取消, 全部计入.
  delay = 20;
  for (let i = 3000; i < 3999; i++) writer.addRow([i]);
  const late = writer.addRow([3999]);
  await until(() => f.started('writer.addRows').length === 5, 'fifth send');
  assert.equal(late.cancel(), true);
  await assert.rejects(late, {code: 'CANCELLED'});
  assert.equal(writer.rowCount, 4000);
  delay = 0;
  await writer.close();
  assert.deepEqual(f.started('writer.addRows').map(x => x.input[1].length), [1000, 600, 1000, 1000, 1000]);
  assert.deepEqual(written, Array.from({length: 4000}, (_, i) => [i]), 'every row once, in order');
  assert.equal(writer.rowCount, 4000);
});

test('a host that never answers a cancelled send is given up after 30 s as if it took no row (Q104 (b))', async () => {
  const quick = new Function('setTimeout', facade + ';return __autojs6_create_xlsx;')((task, ms) => setTimeout(task, ms === 30000 ? 10 : ms));
  let hold = true;
  const written = [];
  const f = fixture({
    start: ({name, input}) => { if (name !== 'writer.addRows') return; if (hold) return false; written.push(...input[1]); },
    cancel: () => true
  }, quick);
  const writer = await f.xlsx.createWriter('s.csv');
  for (let i = 0; i < 999; i++) writer.addRow([i]);
  const sending = writer.addRow([999]);
  await until(() => f.started('writer.addRows').length === 1, 'send');
  hold = false;
  sending.cancel();
  await assert.rejects(sending, {code: 'CANCELLED'});
  assert.equal(writer.rowCount, 1000);
  await writer.close();
  assert.deepEqual(written, Array.from({length: 1000}, (_, i) => [i]));
});

test('view answers a SheetViewSession: buffered select events, update / select / state / close, the close event ends it', async () => {
  const thrown = [];
  const f = fixture({start: ({name, id, reply}) => {
    if (name !== 'view') return;
    // The viewer may report a selection before the view operation answers.
    reply('event', {type: 'select', sheet: 'S', row: 1, col: 1, values: ['a', {$d: 0}]});
    reply('resolve', {id, type: 'SheetViewSession'});
    return true;
  }}, collecting(thrown));
  const session = await f.xlsx.view([['a', new Date(0)]], {title: 'T'});
  const view = f.started('view')[0];
  assert(Object.isFrozen(session));
  assert.deepEqual(Object.keys(session), SESSION_MEMBERS);
  assert.deepEqual(view.args[2], [[['a', {$d: 0}]], {title: 'T'}]);
  assert.equal(session.isClosed, false); assert.equal(session.reason, null);
  assert.equal(String(session), 'SheetViewSession { open }');
  const selections = [];
  assert.equal(session.on('select', function (event) { selections.push([this === session, event.row, event.values[1] instanceof Date]); }), session);
  await tick();
  assert.deepEqual(selections, [[true, 1, true]], 'the early select event waited for a listener');
  for (let row = 1; row <= 40; row++) f.send(view.args[0], view.id, 'event', {type: 'select', sheet: 'S', row, col: 1, values: [row]});
  await until(() => selections.length === 41, 'select events');
  session.removeAllListeners('select');
  assert.equal(session.listenerCount('select'), 0);
  for (let row = 1; row <= 40; row++) f.send(view.args[0], view.id, 'event', {type: 'select', sheet: 'S', row, col: 1, values: [row]});
  await until(() => f.clients.get(view.args[0]).length === 0, 'unheard select events');
  await tick();
  const late = [];
  session.once('select', event => late.push(event.row));
  session.on('select', event => { late.push(-event.row); if (event.row === 9) throw new Error('listener broke'); });
  await tick();
  assert.equal(late.filter(x => x > 0).length, 1, 'once');
  assert.equal(late.filter(x => x < 0).length, 32, 'the second listener got the 32 buffered events (rows 9 to 40)');
  assert.deepEqual(thrown, ['listener broke']);
  assert.throws(() => session.on('select', 1), {name: 'TypeError', message: 'SheetViewSession listener must be a function, got 1 (number)'});
  assert.equal(await session.update('b.xlsx'), session);
  assert.deepEqual(f.started('view.update')[0].args[2], [view.id, 'b.xlsx']);
  assert.equal(await session.select(3), session);
  assert.deepEqual(await session.state(), {sheet: 'S', row: 2, col: 1, rows: 3, cols: 2, token: 't', visible: true});
  await invalid(session.select(), 'SheetViewSession.select needs at least 1 argument(s), got 0');
  const closes = [];
  session.on('close', event => closes.push(event));
  assert.equal(await session.close({finish: true}), session);
  assert.deepEqual(f.started('view.close')[0].args[2], [view.id, {finish: true}]);
  await until(() => closes.length === 1, 'close event');
  assert.deepEqual(closes, [{reason: 'finished'}]);
  assert.equal(session.isClosed, true); assert.equal(session.reason, 'finished');
  assert.equal(String(session), 'SheetViewSession { closed }');
  await assert.rejects(session.update([[1]]), {code: 'SESSION_CLOSED', message: 'the viewer session is closed'});
  await assert.rejects(session.state(), {code: 'SESSION_CLOSED'});
  assert.equal(await session.close(), session);
  assert.equal(f.started('view.close').length, 1, 'closing a closed session does nothing');
});

test('the listener members of SheetViewSession follow Rhino EventEmitter: order, prepend, sticky, limit, newListener / removeListener (Q111 (b))', async () => {
  const f = fixture();
  const session = await f.xlsx.view('a.xlsx');
  const view = f.started('view')[0];
  const calls = [], added = [], removed = [];
  const a = function (...args) { calls.push(['a', this === session, ...args]); };
  const b = (...args) => calls.push(['b', ...args]);
  const c = (...args) => calls.push(['c', ...args]);
  const onAdded = (name, listener) => added.push([name, listener]);
  const onRemoved = (name, listener) => removed.push([name, listener]);
  session.on('newListener', onAdded);
  session.on('removeListener', onRemoved);
  // Order: the prepend forms go first, a once listener leaves before it is called.
  assert.equal(session.on('custom', a), session);
  assert.equal(session.prependListener('custom', b), session);
  assert.equal(session.prependOnceListener('custom', c), session);
  assert.deepEqual(session.listeners('custom'), [c, b, a]);
  assert.equal(session.emit('custom', 1, 2), true);
  assert.deepEqual(calls, [['c', 1, 2], ['b', 1, 2], ['a', true, 1, 2]]);
  assert.deepEqual(session.listeners('custom'), [b, a]);
  assert.equal(session.emit('nobody', 1), false);
  // A snapshot: a listener added during the emit waits for the next one; a once listener an earlier one removed is skipped.
  const race = [], later = () => race.push('later'), joined = () => race.push('joined');
  session.on('race', () => { race.push('first'); session.off('race', later); session.on('race', joined); });
  session.once('race', later);
  session.emit('race');
  assert.deepEqual(race, ['first']);
  // Sticky arguments: on / addListener / once call the listener at once (once then adds nothing), the prepend forms do not.
  calls.length = 0;
  assert.equal(session.emitSticky('ready', 'x'), false);
  session.addListener('ready', a);
  session.once('ready', b);
  session.prependListener('ready', c);
  assert.deepEqual(calls, [['a', true, 'x'], ['b', 'x']]);
  assert.deepEqual(session.listeners('ready'), [c, a]);
  assert.equal(session.emitSticky('ready', 'y'), true);
  assert.deepEqual(calls.slice(2), [['c', 'y'], ['a', true, 'y']]);
  session.on('ready', b);
  assert.deepEqual(calls.at(-1), ['b', 'y'], 'the last sticky arguments');
  // newListener follows every add, the once that took the sticky arguments too.
  assert.deepEqual(added.slice(0, 11).map(([name]) => name),
    ['newListener', 'removeListener', 'custom', 'custom', 'custom', 'race', 'race', 'race', 'ready', 'ready', 'ready']);
  assert.equal(added[9][1], b);
  // removeListener only for a listener that was there; a name stays in eventNames() until removeAllListeners (listeners() adds one).
  removed.length = 0;
  session.off('custom', b); session.removeListener('custom', a); session.off('custom', a);
  assert.deepEqual(removed, [['custom', b], ['custom', a]]);
  session.listeners('touched');
  assert.deepEqual(session.eventNames(), ['newListener', 'removeListener', 'custom', 'race', 'ready', 'touched']);
  removed.length = 0;
  session.removeAllListeners('ready');
  assert.deepEqual(removed, [['ready', c], ['ready', a], ['ready', b]]);
  assert.deepEqual(session.eventNames(), ['newListener', 'removeListener', 'custom', 'race', 'touched']);
  // At most getMaxListeners() listeners of a name, 0 for no limit.
  assert.equal(session.getMaxListeners(), 10);
  assert.equal(session.setMaxListeners(2), session);
  session.on('many', a); session.on('many', b);
  assert.throws(() => session.on('many', c), {name: 'RangeError', message: 'Max listeners exceeded: 2.'});
  assert.throws(() => session.prependOnceListener('many', c), {name: 'RangeError'});
  session.setMaxListeners(0);
  session.on('many', c);
  assert.equal(session.listenerCount('many'), 3);
  assert.equal(session.getTimer(), null);
  // removeAllListeners() reports each listener, its own removeListener listener too, then forgets every name.
  removed.length = 0;
  session.removeAllListeners();
  assert.deepEqual(session.eventNames(), []);
  assert.deepEqual(removed.map(([name]) => name), ['newListener', 'removeListener', 'race', 'race', 'many', 'many', 'many']);
  // The viewer's events reach the listeners in the same order; a script emit does not wait for a listener, and its listener's
  // throw reaches the caller as in Rhino.
  const order = [];
  session.on('select', event => order.push('on:' + event.row));
  session.prependListener('select', event => order.push('prepend:' + event.row));
  f.send(view.args[0], view.id, 'event', {type: 'select', sheet: 'S', row: 5, col: 1, values: []});
  await until(() => order.length === 2, 'select');
  assert.deepEqual(order, ['prepend:5', 'on:5']);
  session.removeAllListeners('select');
  assert.equal(session.emit('select', {row: 6}), false);
  session.on('select', event => order.push('late:' + event.row));
  await tick();
  assert.deepEqual(order, ['prepend:5', 'on:5']);
  session.on('boom', () => { throw new Error('boom'); });
  assert.throws(() => session.emit('boom'), {message: 'boom'});
  await session.close();
});

test('the batch 5 keys reach the host as given and a viewer taken over ends with reason replaced (3-Tally Q30 (b), Q31 (c), Q35 (a), Q36 (b))', async () => {
  const f = fixture();
  for (const options of [{outputPassword: 's3cret'}, {outputPassword: null}, {outputPassword: ''}, {outputPassword: undefined, header: false}]) {
    await f.xlsx.merge(['a.xlsx', 'b.xlsx'], 'c.xlsx', options);
  }
  assert.deepEqual(f.started('merge').map(x => x.args[2][2]), [{outputPassword: 's3cret'}, {outputPassword: null}, {outputPassword: ''}, {header: false}]);
  await f.xlsx.splitAsync('a.xlsx', 'out', {by: {rows: 100}, header: false});
  await f.xlsx.split('a.xlsx', null, {by: {column: 'C'}, header: true});
  assert.deepEqual(f.started('split').map(x => x.args[2]), [['a.xlsx', 'out', {by: {rows: 100}, header: false}], ['a.xlsx', null, {by: {column: 'C'}, header: true}]]);
  const first = await f.xlsx.view('a.xlsx', {selectable: 'cell'});
  const second = await f.xlsx.view([['x']], {selectable: 'none'});
  const third = await f.xlsx.view('b.xlsx', {selectable: true});
  const views = f.started('view');
  assert.deepEqual(views.map(x => x.args[2][1]), [{selectable: 'cell'}, {selectable: 'none'}, {selectable: true}]);
  const reasons = [];
  first.on('close', event => reasons.push(event.reason));
  f.send(views[0].args[0], views[0].id, 'event', {type: 'close', reason: 'replaced'});
  await until(() => reasons.length === 1, 'replaced');
  assert.equal(first.isClosed, true); assert.equal(first.reason, 'replaced');
  await assert.rejects(first.state(), {code: 'SESSION_CLOSED'});
  assert.equal(await first.close(), first);
  assert.equal(f.started('view.close').length, 0, 'closing a replaced session does nothing');
  assert.equal(second.isClosed, false);
  assert.equal(await second.select(2), second);
  assert.deepEqual(f.started('view.select')[0].args[2], [views[1].id, 2]);
  // The user closes the viewer: the sessions still open end, and with them the keep-alive of the script.
  for (const view of views.slice(1)) f.send(view.args[0], view.id, 'event', {type: 'close', reason: 'closed'});
  await until(() => second.isClosed && third.isClosed, 'closed');
  assert.equal(second.reason, 'closed');
});

test('close() without finish leaves the viewer to the user: no close event, the session detaches', async () => {
  const f = fixture();
  const session = await f.xlsx.viewAsync('a.xlsx');
  const view = f.started('view')[0], closes = [];
  session.on('close', event => closes.push(event));
  assert.equal(await session.close(), session);
  assert.equal(session.isClosed, true); assert.equal(session.reason, null);
  await until(() => f.cancels().includes(view.id), 'the view operation ends');
  f.send(view.args[0], view.id, 'event', {type: 'select', sheet: 'S', row: 1, col: 1, values: []});
  await tick();
  assert.deepEqual(closes, []);
  await assert.rejects(session.select(1), {code: 'SESSION_CLOSED'});
});

test('an undrained viewer ends with reason overflow; a failed poll ends viewers with error and closes the objects of the old client', async () => {
  let broken = false;
  const f = fixture({poll: () => { if (broken) { broken = false; throw Object.assign(new Error('binder died'), {code: 'ERR_AUTOJS6_XLSX_INTERNAL'}); } },
    start: ({name}) => { if (name === 'recalc') return false; }});
  const overflowing = await f.xlsx.view('a.xlsx');
  const reasons = [];
  overflowing.on('close', event => reasons.push(event.reason));
  const view = f.started('view')[0];
  f.send(view.args[0], view.id, 'event', {type: 'close', reason: 'overflow'});
  await until(() => reasons.length === 1, 'overflow');
  assert.deepEqual(reasons, ['overflow']); assert.equal(overflowing.reason, 'overflow');
  const book = await f.xlsx.open('a.xlsx'), sheet = await book.sheet(1), writer = await f.xlsx.createWriter('o.xlsx');
  const session = await f.xlsx.view('b.xlsx');
  session.on('close', event => reasons.push(event.reason));
  const waiting = f.xlsx.recalc('a.xlsx');
  await until(() => f.started('recalc').length === 1, 'start');
  broken = true;
  await assert.rejects(waiting, {name: 'XlsxError', code: 'INTERNAL', message: 'binder died'});
  await until(() => reasons.length === 2, 'error close');
  assert.deepEqual(reasons, ['overflow', 'error']);
  assert.equal(book.isClosed, true, 'workbooks of the old client read closed');
  await assert.rejects(sheet.cell('A1'), {code: 'SESSION_CLOSED'});
  await assert.rejects(writer.addRows([[1]]), {code: 'SESSION_CLOSED'});
  await until(() => f.clients.size === 0, 'old client closed');
  assert.equal(await f.xlsx.isAvailable(), true);
  assert.equal(f.calls.filter(x => x.method === 'open').length, 2);
});

test('an open viewer keeps the script alive until its close event; an open workbook or an abandoned row iterator does not', () => {
  const host = `
    let next = 0, queued = [];
    const push = (id, type, value) => queued.push({id, data: Buffer.from(JSON.stringify({type, value})).toString('base64'), last: true});
    const call = async (module, method, args) => {
      if (method === 'open') return {id: 'client'};
      if (method === 'start') {
        const id = 'op-' + ++next, name = args[1];
        if (name === 'view') { push(id, 'resolve', {id, type: 'SheetViewSession'}); setTimeout(() => push(id, 'event', {type: 'close', reason: 'closed'}), 400).unref(); }
        else if (name === 'open') push(id, 'resolve', {id, type: 'Workbook', format: 'xlsx', mode: 'edit'});
        else if (name === 'workbook.sheet') push(id, 'resolve', {id: 'sheet', type: 'Sheet', name: 'S', workbook: args[2][0]});
        else if (name === 'sheet.eachRow') for (let i = 1; i <= 5; i++) push(id, 'rows', {rows: [[i]], startRow: i});
        return {id};
      }
      if (method === 'poll') { const found = queued.filter(x => args[1].includes(x.id)); queued = queued.filter(x => !found.includes(x)); return found; }
      return true;
    };
    const xlsx = factory(call);`;
  const directory = path.resolve(root, 'build/xlsx-tests'); fs.mkdirSync(directory, {recursive: true});
  const run = (name, body) => {
    const file = path.join(directory, name + '.js');
    fs.writeFileSync(file, facade + ';const factory = __autojs6_create_xlsx;' + host + body);
    return spawnSync(process.execPath, [file], {timeout: 5000, encoding: 'utf8'});
  };
  const idle = run('workbook', `xlsx.open('a.xlsx').then(book => console.log('open ' + book.format));`);
  assert.equal(idle.error, undefined, 'an open workbook kept the script alive'); assert.equal(idle.status, 0, idle.stderr); assert.equal(idle.stdout.trim(), 'open xlsx');
  const reading = run('iterator', `xlsx.open('a.xlsx').then(book => book.sheet('S')).then(sheet => sheet.eachRow().next()).then(chunk => console.log('first ' + chunk.value.startRow));`);
  assert.equal(reading.error, undefined, 'an abandoned iterator kept the script alive'); assert.equal(reading.status, 0, reading.stderr); assert.equal(reading.stdout.trim(), 'first 1');
  const viewing = run('viewer', `xlsx.view('a.xlsx').then(session => { console.log('viewing'); session.on('close', event => console.log('closed ' + event.reason)); });`);
  assert.equal(viewing.status, 0, viewing.stderr); assert.equal(viewing.stdout.trim(), 'viewing' + NL + 'closed closed');
});

test('fill and renderImage start their host operations with Rhino counts; a render without an output answers a frozen image handle (3-Tally Sheet P11.2)', async () => {
  const handle = {id: 'image-1', __autojs6ImageHandle: 'image-1', channels: 4, width: 120, height: 40};
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'fill') {
      reply('progress', {percent: 100, stage: 'fill'});
      reply('resolve', {path: '/sdcard/o.xlsx', format: 'xlsx', sheets: [{name: 'S', rows: 3, cols: 2}], sizeBytes: 9, warnings: []});
      return true;
    }
    if (name !== 'renderImage') return;
    const output = typeof input[1] === 'string' ? input[1] : null;
    reply('progress', {percent: 100, stage: 'render'});
    reply('resolve', output ? {path: output, format: 'png', range: 'A1:B3', width: 120, height: 40, sizeBytes: 7, warnings: []} : {...handle});
    return true;
  }});
  const when = new Date(Date.UTC(2026, 10, 20));
  const seen = [];
  const filled = await f.xlsx.fill('t.xlsx', 'o.xlsx', {name: 'n', at: when}, {missing: 'keep', onProgress: p => seen.push(p.stage)});
  assert.deepEqual(f.started('fill')[0].args[2], ['t.xlsx', 'o.xlsx', {name: 'n', at: {$d: when.getTime()}}, {missing: 'keep'}]);
  assert.deepEqual(filled.sheets, [{name: 'S', rows: 3, cols: 2}]);
  // As Rhino (no row argument): the data object as the last argument may carry onProgress. zh-CN: 同 Rhino: 作为最后一个参数的数据对象可携带 onProgress.
  await f.xlsx.fillAsync('t.xlsx', 'o.xlsx', {name: 'n', onProgress: p => seen.push('data ' + p.stage)});
  assert.deepEqual(f.started('fill')[1].args[2], ['t.xlsx', 'o.xlsx', {name: 'n'}]);
  assert.deepEqual(seen, ['fill', 'data fill']);
  const written = await f.xlsx.renderImage('a.xlsx', 'a.png', {scale: 2, onProgress: p => seen.push(p.stage)});
  assert.deepEqual(written, {path: 'a.png', format: 'png', range: 'A1:B3', width: 120, height: 40, sizeBytes: 7, warnings: []});
  assert(!Object.isFrozen(written), 'a result stays a plain object');
  const image = await f.xlsx.renderImageAsync('a.xlsx', {range: 'A1:B3'});
  assert.deepEqual(f.started('renderImage')[1].args[2], ['a.xlsx', {range: 'A1:B3'}]);
  assert.deepEqual(image, handle); assert(Object.isFrozen(image));
  // Rows are a row argument: their objects keep an onProgress key, the options after them give it. zh-CN: 行是行参数: 其中对象的 onProgress 键保留.
  const rows = [['a', 1], {name: 'b', onProgress: 1}];
  await f.xlsx.renderImage(rows);
  assert.deepEqual(f.started('renderImage')[2].args[2], [[['a', 1], {name: 'b', onProgress: 1}]]);
  await f.xlsx.renderImage(rows, {title: 'T', onProgress: p => seen.push('rows ' + p.stage)});
  assert.deepEqual(f.started('renderImage')[3].args[2], [[['a', 1], {name: 'b', onProgress: 1}], {title: 'T'}]);
  assert.deepEqual(seen, ['fill', 'data fill', 'render', 'rows render']);
  await invalid(f.xlsx.fill('t.xlsx', 'o.xlsx'), 'xlsx.fill needs at least 3 argument(s), got 2');
  await invalid(f.xlsx.renderImageAsync(), 'xlsx.renderImageAsync needs at least 1 argument(s), got 0');
  await invalid(f.xlsx.renderImage('a.xlsx', 'a.png', {}, 4), 'xlsx.renderImage takes at most 3 argument(s), got 4');
});

test('the chart members of a Sheet and Writer#addChart reach the host in order; Sheet#renderImage answers an image handle without an output (3-Tally Sheet P11.2)', async () => {
  const spec = {type: 'column', title: 'Sales', categories: 'A2:A4', series: [{name: 'Q1', values: 'B2:B4', color: '#3366CC'}], anchor: 'D2'};
  const info = {index: 1, name: 'Chart 1', type: 'column', threeD: false, title: 'Sales', anchor: 'D2:K16', categories: 'S!$A$2:$A$4',
    series: [{name: 'Q1', values: 'S!$B$2:$B$4', x: null, size: null}], supported: true};
  const f = fixture({start: ({name, input, reply}) => {
    if (name === 'sheet.addChart' || name === 'sheet.updateChart' || name === 'writer.addChart') { reply('resolve', {index: 1, name: 'Chart 1'}); return true; }
    if (name === 'sheet.charts') { reply('resolve', [info]); return true; }
    if (name !== 'sheet.renderImage') return;
    reply('progress', {percent: 100, stage: 'render'});
    reply('resolve', typeof input[1] === 'string' ? {path: input[1], format: 'png', range: 'A1:B4', width: 9, height: 9, sizeBytes: 3, warnings: []}
      : {id: 'image-2', __autojs6ImageHandle: 'image-2', channels: 4, width: 9, height: 9});
    return true;
  }});
  const book = await f.xlsx.open('a.xlsx'), sheet = await book.sheet('S');
  assert.deepEqual(await sheet.addChart(spec), {index: 1, name: 'Chart 1'});
  const id = f.started('sheet.addChart')[0].args[2][0];
  assert.match(id, /^sheet-/);
  assert.deepEqual(f.started('sheet.addChart')[0].args[2], [id, spec]);
  assert.deepEqual(await sheet.chartsAsync(), [info]);
  assert.deepEqual(await sheet.updateChart(1, {title: 'Sales 2026'}), {index: 1, name: 'Chart 1'});
  assert.deepEqual(f.started('sheet.updateChart')[0].args[2], [id, 1, {title: 'Sales 2026'}]);
  assert.equal(await sheet.removeChartAsync(1), null);
  assert.deepEqual(f.started('sheet.removeChart')[0].args[2], [id, 1]);
  const seen = [];
  const image = await sheet.renderImageAsync({range: 'A1:B4', onProgress: p => seen.push(p.stage)});
  assert.deepEqual(f.started('sheet.renderImage')[0].args[2], [id, {range: 'A1:B4'}]);
  assert(Object.isFrozen(image)); assert.equal(image.__autojs6ImageHandle, 'image-2');
  assert.equal((await sheet.renderImage('s.png')).path, 's.png');
  assert.deepEqual(seen, ['render']);
  assert.deepEqual(f.starts().filter(x => x.startsWith('sheet.')), ['sheet.addChart', 'sheet.charts', 'sheet.updateChart', 'sheet.removeChart',
    'sheet.renderImage', 'sheet.renderImage']);
  await invalid(sheet.addChart(), 'Sheet.addChart needs at least 1 argument(s), got 0');
  await invalid(sheet.updateChartAsync(1), 'Sheet.updateChartAsync needs at least 2 argument(s), got 1');
  await invalid(sheet.charts(1), 'Sheet.charts takes at most 0 argument(s), got 1');
  await invalid(sheet.renderImage('s.png', {}, 1), 'Sheet.renderImage takes at most 2 argument(s), got 3');
  // Writer#addChart sends the waiting rows first, so its anchor sees them (B.9). zh-CN: Writer#addChart 先发出等待的行, 使锚点能看到它们.
  const writer = await f.xlsx.createWriter('o.xlsx'), writerId = f.started('createWriter')[0].id;
  writer.addRow(['m', 1]); writer.addRow(['n', 2]);
  assert.deepEqual(await writer.addChartAsync(spec), {index: 1, name: 'Chart 1'});
  assert.deepEqual(f.starts().slice(-2), ['writer.addRows', 'writer.addChart']);
  assert.deepEqual(f.started('writer.addChart')[0].args[2], [writerId, spec]);
  assert.equal(writer.rowCount, 2);
  await invalid(writer.addChart(spec, 1), 'Writer.addChart takes at most 1 argument(s), got 2');
  await writer.close();
  await assert.rejects(writer.addChart(spec), {code: 'SESSION_CLOSED'});
});

test('xlsx is wired into the Node tables, Workers, the capability catalog and the types', () => {
  assert(source.includes('xlsx:Object.keys(__autojs6_create_xlsx(()=>{})),'));
  assert(source.includes('if(createXlsx && methods.xlsx) modules.set("xlsx",createXlsx(bridgeCall));'));
  assert(source.includes('const createsXlsx=message.module==="xlsx" && message.method==="open";'));
  assert(source.includes('for(const id of xlsxClients)closeXlsx(id);xlsxClients.clear();'));
  assert(source.includes('__autojs6_create_pdf.toString() + ", " + __autojs6_create_xlsx.toString() + ");";'));
  assert.equal(source.split('      xlsx: __autojs6_limited_xlsx(),').length - 1, 2);
  assert(source.includes('    xlsx: function() { return __autojs6_limited_xlsx(); },'));
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'app/src/main/assets/nodejs/node-capability-catalog.json'), 'utf8'));
  assert(catalog.bridge.modules.some(x => x.id === 'xlsx'));
  const operations = catalog.bridge.operations.filter(x => x.module === 'xlsx');
  assert.deepEqual(operations.map(x => x.method).sort(), ['cancel', 'close', 'open', 'poll', 'stage', 'start']);
  assert.deepEqual(operations.find(x => x.method === 'start').requiredCapabilities, ['files']);
  for (const method of ['open', 'stage', 'poll', 'cancel', 'close']) assert.deepEqual(operations.find(x => x.method === method).requiredCapabilities, []);
  const types = fs.readFileSync(path.join(root, 'docs/nodejs/types/autojs6-node/xlsx.d.ts'), 'utf8');
  for (const member of EXPORTS.filter(name => name !== 'XlsxError')) assert(types.includes(' ' + member + '('), 'xlsx.' + member);
  assert(types.includes('XlsxError: XlsxErrorConstructor;'));
  for (const [kind, members] of [['Workbook', WORKBOOK_MEMBERS], ['Sheet', SHEET_MEMBERS], ['Writer', WRITER_MEMBERS], ['SheetViewSession', SESSION_MEMBERS]]) {
    for (const member of members) assert(types.includes(' ' + member + '(') || types.includes(' ' + member + ':'), kind + '.' + member);
  }
  for (const file of ['index.d.ts', 'autojs_global.d.ts', 'rhino_compat.d.ts']) {
    assert(fs.readFileSync(path.join(root, 'docs/nodejs/types/autojs6-node', file), 'utf8').includes('xlsx'), file);
  }
});

// The tables above against the host sources when an AutoJs6 checkout sits next to this repository (AUTOJS6_HOST_ROOT
// names another place); CI has none and skips.
const hostRoot = process.env.AUTOJS6_HOST_ROOT || path.resolve(root, '../AutoJs6');
const bridgeFile = path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/engine/RuntimeXlsxBridge.kt');
const handlesFile = path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/runtime/api/xlsx/XlsxHandles.kt');
const capabilitiesFile = path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/core/plugin/xlsx/XlsxScriptCapabilities.kt');
test('the method tables and the capability rule match the host sources', {skip: !fs.existsSync(bridgeFile) && 'no AutoJs6 checkout'}, () => {
  // Line comments inside a table (the contract version 2 rows carry one) are left out before its closing parenthesis is sought.
  const body = (text, open) => { const rest = text.slice(open).replace(/\/\/[^\n]*/g, ''); return rest.slice(0, rest.indexOf(')')); };
  const table = (text, after) => {
    const start = text.indexOf(after), open = text.indexOf('linkedMapOf(', start);
    assert(start >= 0 && open > start, after);
    return [...body(text, open).matchAll(/"(\w+)" to (\d+)\.\.(\d+)/g)].map(m => [m[1], Number(m[2]), Number(m[3])]);
  };
  const list = (text, name) => {
    const start = text.indexOf('val ' + name), open = text.indexOf('listOf(', start);
    assert(start >= 0 && open > start, name);
    return body(text, open + 7).split(',').map(x => x.trim()).filter(Boolean).map(x => JSON.parse(x));
  };
  const bridge = fs.readFileSync(bridgeFile, 'utf8'), handles = fs.readFileSync(handlesFile, 'utf8'), capabilities = fs.readFileSync(capabilitiesFile, 'utf8');
  assert.deepEqual(table(bridge, 'val MODULE_METHODS'), MODULE);
  const workbook = table(handles, 'class XlsxWorkbookHandle');
  assert.deepEqual(workbook.filter(([name]) => name !== 'close'), WORKBOOK);
  assert.deepEqual(workbook.find(([name]) => name === 'close'), ['close', 0, 0]);
  const sheet = table(handles, 'class XlsxSheetHandle');
  assert.deepEqual(sheet.filter(([name]) => name !== 'info' && name !== 'eachRow'), SHEET);
  assert.deepEqual(sheet.find(([name]) => name === 'eachRow'), ['eachRow', 1, 2]);
  assert.deepEqual(table(handles, 'class XlsxWriterHandle'), WRITER);
  assert.deepEqual(table(handles, 'class XlsxViewHandle'), VIEW);
  assert.deepEqual(list(capabilities, 'MODULE_WRITE_METHODS'), MODULE_WRITES);
  assert.deepEqual(list(capabilities, 'WORKBOOK_WRITE_METHODS'), ['Workbook.save', 'Sheet.renderImage']);
  // Every contract version 2 method is a member here (3-Tally Sheet P11.2, D312). zh-CN: 契约版本 2 的每个方法在这里都有成员.
  const version2 = list(capabilities, 'VERSION_2_METHODS').map(x => x.replace('$MODULE.', 'xlsx.'));
  assert.deepEqual(version2, ['xlsx.fill', 'xlsx.renderImage', 'Sheet.addChart', 'Sheet.charts', 'Sheet.removeChart', 'Sheet.updateChart',
    'Sheet.renderImage', 'Writer.addChart']);
  for (const method of version2) {
    const [kind, name] = method.split('.');
    assert((kind === 'xlsx' ? MODULE : kind === 'Sheet' ? SHEET : WRITER).some(([member]) => member === name), method);
  }
  const bridge2 = fs.readFileSync(bridgeFile, 'utf8');
  assert(!bridge2.includes('PENDING_METHODS'), 'the bridge carries every contract version 2 method');
  assert(capabilities.includes('const val WRITER_OBJECT = "Writer"'));
  // Node and Bun route stage for xlsx (Q41 (a)). zh-CN: Node 与 Bun 为 xlsx 路由 stage.
  const engine = path.join(hostRoot, 'app/src/main/java/org/autojs/autojs/engine');
  assert(fs.readFileSync(path.join(engine, 'NodeBridgeProtocol.kt'), 'utf8').includes('XLSX to RuntimeOperationClients.STAGED_METHODS,'));
  assert(fs.readFileSync(path.join(engine, 'BunAutomationBridge.kt'), 'utf8').includes('Grants.XLSX_CONTROL to RuntimeOperationClients.STAGED_METHODS,'));
  assert(fs.readFileSync(path.join(engine, 'RuntimeOperationClients.kt'), 'utf8').includes('val STAGED_METHODS = METHODS + "stage"'));
  const baseline = path.join(hostRoot, 'tools/api-coverage/pending-baseline.json');
  if (fs.existsSync(baseline)) {
    const pending = JSON.parse(fs.readFileSync(baseline, 'utf8')).pending;
    for (const column of Object.keys(pending)) for (const name of pending[column].filter(x => String(x).startsWith('xlsx.'))) {
      assert(EXPORTS.includes(name.slice(5)), column + ' ' + name);
    }
  }
});
