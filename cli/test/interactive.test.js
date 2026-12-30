const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');
const { setImmediate } = require('node:timers/promises');
const test = require('node:test');
const width = require('string-width');
const { interactive } = require('../lib/interactive');
const { dimensions, theme, themes } = require('../lib/design');
const { createView, frame, help, searchView } = require('../lib/screens');
const { sections, recruiter, data } = require('../lib/portfolio');

test('portrait, directories and readers fit narrow, standard and wide terminals', () => {
  const entries = sections.flatMap(section => [section, ...(section.items || [])]);
  entries.push(...entries.filter(entry => entry.guide).map(entry => entry.guide));
  for (const [c, r] of [[12, 5], [18, 8], [30, 12], [36, 18], [40, 24], [60, 18],
    [65, 24], [71, 22], [76, 24], [80, 24], [96, 31], [120, 45]]) {
    const layout = dimensions(c, r);
    const home = createView();
    home.index = sections.length - 1;
    for (const view of [home, searchView('react'), searchView('', true), createView(help), createView(recruiter),
      createView({ id: 'farewell' }), createView({ secret: 'summit' }), ...entries.map(entry => createView(entry))]) {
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
  const songUrl = 'https://open.spotify.com/track/test';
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

test('search follows the matching URL on narrow screens and can open a guide directly', t => {
  const ui = terminal(t);
  ui.resize(34, 12);
  ui.press('/linkedin\ry');
  ui.back();
  ui.back();
  ui.press('/traceora npm\ry');
  ui.back();
  ui.back();
  ui.press('/resume pdf\ry');
  assert.deepEqual(ui.actions.map(([url]) => url), [
    data.profile.linkedin, 'https://www.npmjs.com/package/@traceora/core', data.resume.pdf,
  ]);
  ui.resize(80, 24);
  ui.press('/traceora quickstart\r');
  assert.match(ui.read(), /npm install @traceora/);
});

test('Ctrl+K runs theme, navigation and motion commands and preserves history', t => {
  const ui = terminal(t);
  ui.press('\x0btokyo night\r');
  assert.match(ui.read(), /Theme  \/  tokyo-night/);
  ui.press('\x0btrcr\r');
  assert.match(ui.read(), /traceora-web/);
  ui.back();
  assert.match(ui.read(), /› About me/);
  ui.press('\x0bmotion\r');
  assert.match(ui.read(), /Motion on/);
  ui.press('\x0b');
  assert.match(ui.read(), /Command palette/);
  ui.press('\x0b');
  assert.match(ui.read(), /Open to work/);
});

test('all six themes are distinct and respect disabled colors', () => {
  const paint = (level, name) => frame(createView(), dimensions(80, 24), theme(level, name)).join('\n');
  assert.equal(new Set(themes.map(name => paint(3, name))).size, 6);
  for (const name of themes) assert.doesNotMatch(paint(0, name), /\x1b/);
  assert.doesNotMatch(paint(3, 'mono'), /\x1b/);
});

test('recruiter shortcut, timeline selection and hidden scenes are reachable', t => {
  const ui = terminal(t);
  ui.press('ry');
  assert.equal(ui.actions[0][0], data.resume.pdf);
  ui.back();
  ui.press('ll\r');
  assert.match(ui.read(), /◆\s+Internpe/);
  ui.press('j\r');
  assert.match(ui.read(), /healthcare portal/);
  ui.back();
  assert.match(ui.read(), /◆\s+Perfect Health Care/);
  ui.press('/meow\r');
  assert.match(ui.read(), /A visitor from my website/);
  ui.back();
  ui.back();
  ui.press('/summit\r');
  assert.match(ui.read(), /A little piece of Kashmir/);
});

test('stats only loads on request, refreshes, and respects offline mode', async t => {
  let calls = 0;
  const load = async (id, { project }) => {
    calls++;
    assert.equal(id, 'stats');
    assert.equal(project.slug, 'traceora');
    return { stars: 10, package: '@traceora/core', weeklyDownloads: 300 };
  };
  const ui = terminal(t, {}, load);
  ui.press('/traceora\r');
  assert.equal(calls, 0);
  ui.press('s');
  await setImmediate();
  assert.match(ui.read(), /300  \/  @traceora\/core/);
  ui.press('r');
  await setImmediate();
  assert.equal(calls, 2);
  ui.back();
  assert.match(ui.read(), /traceora-web/);
  const offline = terminal(t, { offline: true }, load);
  offline.press('\x0btraceora stats\r');
  assert.match(offline.read(), /Offline mode is on/);
  assert.equal(calls, 2);
});

test('farewell can be skipped and Ctrl+C always exits immediately', t => {
  for (const key of ['q', '\x03']) {
    const ui = terminal(t, { motion: true });
    ui.read();
    ui.press(key);
    if (key === 'q') {
      assert.match(ui.read(), /Thanks for visiting/);
      ui.press(' ');
    }
    assert.equal(ui.input.isRaw, false);
    assert.match(ui.read(), /\x1b\[\?25h\x1b\[\?1049l/);
  }
});
