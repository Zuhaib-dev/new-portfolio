const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const { setImmediate } = require('node:timers/promises');
const test = require('node:test');
const width = require('string-width');
const { interactive } = require('../lib/interactive');
const { dimensions, theme } = require('../lib/design');
const { createView, frame, help, searchView } = require('../lib/screens');
const { sections } = require('../lib/portfolio');

test('portrait, directories and readers fit narrow, standard and wide terminals', () => {
  const entries = sections.flatMap(section => [section, ...(section.items || [])]);
  entries.push(...entries.filter(entry => entry.guide).map(entry => entry.guide));
  for (const [c, r] of [[12, 5], [18, 8], [30, 12], [36, 18], [40, 24], [60, 18],
    [65, 24], [71, 22], [76, 24], [80, 24], [96, 31], [120, 45]]) {
    const layout = dimensions(c, r);
    const home = createView();
    home.index = sections.length - 1;
    for (const view of [home, searchView('react'), createView(help), ...entries.map(entry => createView(entry))]) {
      const lines = frame(view, layout, theme(3));
      assert.ok(lines.length <= r);
      assert.ok(lines.every(line => width(line) < c), c + 'x' + r + ' ' + view.entry.id);
      if (view === home && c >= 18) assert.match(lines.join('\n'), /› Contact/);
    }
  }
});

test('animation is deterministic, keeps its bounds and resolves into the complete menu', () => {
  const home = createView();
  const t = theme(0);
  const render = progress => frame(home, dimensions(80, 24), t, { progress }).join('\n');
  assert.match(render(0), /Any key to skip/);
  assert.notEqual(render(0), render(0.5));
  assert.match(render(1), /Open to work/);
  assert.doesNotMatch(render(1), /Any key/);
  assert.equal(render(1), render());
  for (const progress of [0, 0.3, 0.7, 1]) {
    assert.equal(render(progress).split('\n').length, 24);
    assert.ok(render(progress).split('\n').every(line => width(line) < 80));
  }
});

function terminal(t, options = {}, load) {
  const input = new PassThrough();
  const output = new PassThrough();
  const actions = [];
  let raw = '';
  output.on('data', chunk => { raw += chunk; });
  input.setRawMode = value => { input.isRaw = value; };
  output.columns = 80;
  output.rows = 24;
  const stop = interactive({ theme: 'dark', clear: true, motion: false, ...options }, 0, {
    input, output, load, action: async (url, copy) => { actions.push([url, copy]); },
  });
  t.after(stop);
  return {
    input, actions,
    press: keys => input.write(keys),
    back: () => input.emit('keypress', '\x1b', { name: 'escape' }),
    read() { const last = raw; raw = ''; return last; },
    resize(columns, rows) {
      output.columns = columns;
      output.rows = rows;
      output.emit('resize');
    },
  };
}

test('arrows, link selection, search, back and exit work through raw keypresses', t => {
  const ui = terminal(t);
  assert.equal(ui.input.isRaw, true);
  assert.match(ui.read(), /\x1b\[\?1049h/);
  ui.press('\x1b[C\r\x1b[B\r');
  assert.match(ui.read(), /traceora-web/);
  ui.press('\ty');
  assert.deepEqual(ui.actions, [['https://github.com/zuhaib-dev/traceora', true]]);
  ui.press('g');
  assert.match(ui.read(), /npm install @traceora/);
  ui.back();
  assert.match(ui.read(), /› Code/);
  ui.press('/whiplash\r');
  assert.match(ui.read(), /My notes/);
  ui.back();
  assert.match(ui.read(), /whiplash/);
  ui.back();
  assert.match(ui.read(), /› Code/);
  ui.back();
  assert.match(ui.read(), /›  Traceora/);
  ui.back();
  assert.match(ui.read(), /› Projects/);
  ui.press('q');
  assert.equal(ui.input.isRaw, false);
  assert.ok(ui.input.isPaused());
  assert.match(ui.read(), /\x1b\[\?25h\x1b\[\?1049l/);
});

test('narrow view reveals a hidden link before allowing an action, then resizes', t => {
  const ui = terminal(t, { clear: false });
  ui.resize(36, 12);
  ui.press('\r');
  assert.doesNotMatch(ui.read(), /1049h/);
  ui.press('o');
  assert.deepEqual(ui.actions, []);
  assert.match(ui.read(), /› Portfolio/);
  ui.press('o');
  assert.deepEqual(ui.actions, [['https://www.zuhaibrashid.com', false]]);
  ui.resize(100, 30);
  assert.match(ui.read(), /About me/);
  ui.press('/test\x03');
  assert.equal(ui.input.isRaw, false);
  assert.doesNotMatch(ui.read(), /1049l/);
});

test('motion can be skipped and an undersized terminal still accepts quit in search', t => {
  const ui = terminal(t, { motion: true });
  assert.match(ui.read(), /Any key to skip/);
  ui.press('m');
  assert.match(ui.read(), /Motion off/);
  ui.press(' /');
  assert.doesNotMatch(ui.read(), /Any key to skip/);
  ui.resize(15, 6);
  assert.match(ui.read(), /Resize/);
  ui.press('q');
  assert.equal(ui.input.isRaw, false);
});

test('refresh drops old song links and returning during a request cancels it', async t => {
  const songUrl = 'https://www.last.fm/music/test';
  let calls = 0;
  let cancelled = false;
  const ui = terminal(t, {}, async (_, { signal }) => {
    calls++;
    if (calls === 1) return { hasTrack: true, title: 'Now', artist: 'Tester', songUrl };
    if (calls === 2) return { hasTrack: false };
    return new Promise(resolve => signal.addEventListener('abort', () => {
      cancelled = true;
      resolve({ hasTrack: false });
    }));
  });
  ui.press('/listening\r');
  await setImmediate();
  ui.press('y');
  ui.press('r');
  await setImmediate();
  ui.press('y');
  assert.deepEqual(ui.actions, [[songUrl, true], ['https://www.zuhaibrashid.com', true]]);
  ui.press('r');
  ui.back();
  assert.equal(cancelled, true);
});
