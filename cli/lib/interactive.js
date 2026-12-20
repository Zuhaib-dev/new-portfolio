const readline = require('node:readline');
const { dimensions, theme, themes } = require('./design');
const { createView, frame, searchView, help } = require('./screens');
const { loadLive, livePage, unavailable } = require('./live');
const { useLink } = require('./actions');
const { recruiter } = require('./portfolio');

function interactive(options, level, {
  input = process.stdin, output = process.stdout, load = loadLive, action = useLink,
} = {}) {
  const history = [createView()];
  const current = () => history[history.length - 1];
  const layout = () => dimensions(output.columns || 80, output.rows || 24);
  let motion = options.motion;
  let palette = options.theme;
  let t = theme(level, palette);
  let status = '';
  let progress = 1;
  let focusProgress = 1;
  let tick = 0;
  let animation;
  let spinner;
  let timeout;
  let previous = [];
  let stopped = false;
  const raw = input.isRaw;

  // Paint changed rows in a single write. The alternate buffer preserves
  // the caller's scrollback. --no-clear uses a reserved inline area instead.
  function draw() {
    if (stopped) return;
    const lines = frame(current(), layout(), t, { progress, focusProgress, status, tick });
    let batch = '';
    let cursor = previous.length - 1;
    if (!options.clear && !previous.length) {
      batch = '\r\n'.repeat(lines.length);
      cursor = lines.length - 1;
    }
    for (const [i, line] of lines.entries()) {
      if (line === previous[i]) continue;
      if (options.clear) batch += '\x1b[' + (i + 1) + ';1H';
      else {
        batch += '\r';
        if (i !== cursor) batch += '\x1b[' + Math.abs(i - cursor) + (i < cursor ? 'A' : 'B');
        cursor = i;
      }
      batch += line + '\x1b[K';
    }
    if (!options.clear && cursor < lines.length - 1) batch += '\x1b[' + (lines.length - 1 - cursor) + 'B';
    previous = lines;
    if (batch) output.write(batch);
  }

  function transition(kind = 'page') {
    clearInterval(animation);
    const duration = { intro: 850, page: 180, focus: 135, timeline: 480, farewell: 850, secret: 400 }[kind];
    const animate = motion && (kind !== 'page' || history.length > 1);
    function paint(p) {
      progress = kind === 'focus' ? 1 : p;
      focusProgress = kind === 'intro' ? 1 : p;
      draw();
    }
    if (!animate) return paint(1);
    const start = Date.now();
    paint(0);
    animation = setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / duration);
      if (p === 1) clearInterval(animation);
      paint(p);
      if (p === 1 && kind === 'farewell') stop();
    }, 34);
  }

  function notify(message) {
    if (stopped) return;
    status = message;
    draw();
    clearTimeout(timeout);
    timeout = setTimeout(() => { status = ''; draw(); }, 2200);
  }

  function updateSpinner() {
    clearInterval(spinner);
    if (motion && current().loading) {
      spinner = setInterval(() => { tick++; draw(); }, 90);
    }
  }

  async function refresh(view) {
    const section = view.source;
    if (view.loading) return;
    if (options.offline) {
      view.entry = unavailable(section, true);
      draw();
      return;
    }
    view.loading = true;
    view.controller = new AbortController();
    view.link = view.offset = 0;
    draw();
    updateSpinner();
    try {
      const value = await load(section.id, { signal: view.controller.signal, project: section.project });
      view.entry = livePage(section, value);
    } catch {
      view.entry = unavailable(section);
    } finally {
      view.loading = false;
      if (!stopped && current() === view) {
        updateSpinner();
        draw();
      }
    }
  }

  function open(view) {
    history.push(view);
    updateSpinner();
    if (view.entry.live) {
      view.source = view.entry;
      refresh(view);
    }
    transition(view.entry.id === 'experience' ? 'timeline' : view.entry.secret ? 'secret' : 'page');
  }

  function back() {
    if (history.length === 1) return draw();
    history.pop().controller?.abort();
    updateSpinner();
    transition();
  }

  function linkAction(view, copy) {
    const link = view.entry.links[view.link];
    if (!link) return;
    if (!view.linkVisible) {
      view.follow = true;
      draw();
      return;
    }
    action(link.url, copy).then(
      () => { if (current() === view) notify((copy ? 'Copied ' : 'Opened ') + link.label); },
      () => { if (current() === view) notify(copy ? 'No clipboard available. Select the address to copy.' : 'Could not open link. Press Y to copy.'); },
    );
  }

  function applyTheme(name) {
    palette = name;
    t = theme(level, name);
    notify('Theme  /  ' + name);
  }

  function toggleMotion() {
    motion = !motion;
    updateSpinner();
    notify('Motion ' + (motion ? 'on' : 'off'));
  }

  function select(view) {
    const item = view.entry.items[view.index];
    if (view.palette) {
      history.pop();
      if (item.theme) {
        updateSpinner();
        return applyTheme(item.theme);
      }
      if (item.toggleMotion) return toggleMotion();
      if (item.guidePage) return open(createView(help));
    }
    open(createView(item, view.entry.title));
  }

  function keypress(text, key = {}) {
    const view = current();
    const { entry } = view;
    const home = history.length === 1;
    const searching = view.query !== undefined;
    const name = key.name;
    clearInterval(animation);
    progress = focusProgress = 1;
    status = '';
    if (stopped || entry.id === 'farewell' || (key.ctrl && (name === 'c' || name === 'd'))) return stop();
    const { size, height, cols } = layout();
    if (size < 16 || height < 8) return name === 'q' ? stop() : draw();
    if (name === 'escape' || (!searching && name === 'backspace')) return back();
    if (key.ctrl && name === 'k') return view.palette ? back() : open(searchView('', true));
    if (searching && (name === 'backspace' || /^[ -~]$/.test(text || ''))) {
      const next = name === 'backspace' ? view.query.slice(0, -1) : (view.query + text).slice(0, 80);
      history[history.length - 1] = searchView(next, view.palette);
      return draw();
    }
    if (!searching) {
      if (name === 'q') {
        if (!motion) return stop();
        history.push(createView({ id: 'farewell' }));
        updateSpinner();
        return transition('farewell');
      }
      if (text === '/') return open(searchView());
      if (text === '?') return entry === help ? back() : open(createView(help));
      if (name === 'space' && home) return transition('intro');
      if (name === 'r' && home) return open(createView(recruiter, 'Recruiter brief'));
      if (name === 'm') return toggleMotion();
      if (name === 't') return applyTheme(themes[(themes.indexOf(palette) + 1) % themes.length]);
      if (entry.secret) return back();
    }
    const move = { up: -1, down: 1, k: -1, j: 1, left: -1, right: 1, h: -1, l: 1 }[name];
    const vertical = ['up', 'down', 'k', 'j'].includes(name);
    const page = Math.max(1, height - 5);
    const enter = name === 'return' || name === 'enter';
    if (entry.items) {
      const length = entry.items.length;
      if (enter && length) return select(view);
      if (length) {
        const before = view.index;
        if (move) {
          const step = home && vertical ? cols : 1;
          view.index = (view.index + move * step + length) % length;
        }
        if (name === 'home') view.index = 0;
        if (name === 'end') view.index = length - 1;
        if (name === 'pageup') view.index = Math.max(0, view.index - page);
        if (name === 'pagedown') view.index = Math.min(length - 1, view.index + page);
        if (view.index !== before) return transition('focus');
      }
    } else if (!view.loading) {
      if (name === 'g' && entry.guide) return open(createView(entry.guide, 'Projects'));
      if (name === 's' && entry.stats) return open(createView(entry.stats, 'Project stats'));
      if (name === 'r' && entry.live) return refresh(view);
      if (name === 'left' || name === 'h') return back();
      if (vertical) view.offset += move;
      if (name === 'pageup') view.offset -= page;
      if (name === 'pagedown' || name === 'space') view.offset += page;
      if (name === 'home') view.offset = 0;
      if (name === 'end') view.offset = Infinity;
      const count = entry.links.length;
      if (name === 'tab' && count) {
        if (view.linkVisible) {
          view.link = (view.link + (key.shift ? -1 : 1) + count) % count;
        }
        view.follow = true;
      }
      if (name === 'o' || name === 'y') return linkAction(view, name === 'y');
    }
    draw();
  }

  function resize() {
    previous = [];
    draw();
  }

  function stop() {
    if (stopped) return;
    stopped = true;
    clearInterval(animation);
    clearInterval(spinner);
    clearTimeout(timeout);
    for (const view of history) view.controller?.abort();
    input.off('keypress', keypress);
    input.off('end', stop);
    output.off('resize', resize);
    for (const signal of signals) process.off(signal, stop);
    input.setRawMode(Boolean(raw));
    input.pause();
    output.write('\x1b[0m\x1b[?25h' + (options.clear ? '\x1b[?1049l' : '\r\n'));
  }

  const signals = ['exit', 'SIGINT', 'SIGTERM', 'SIGHUP'];
  for (const signal of signals) process.once(signal, stop);
  readline.emitKeypressEvents(input, { escapeCodeTimeout: 60 });
  input.setRawMode(true);
  input.on('keypress', keypress);
  input.on('end', stop);
  input.resume();
  output.on('resize', resize);
  output.write((options.clear ? '\x1b[?1049h' : '') + '\x1b[?25l');
  transition('intro');
  return stop;
}

module.exports = { interactive };
