const { sections, search, page } = require('./portfolio');
const { home, fit, pad, wrap, spread, rule, highlight, documentLines } = require('./design');

const help = page('help', 'Keyboard guide', [
  ['Move', 'Arrow keys or h j k l   ·   Enter opens an entry\nHome / End jump to the first or last item.'],
  ['Find anything', 'Press / and search for a title, tool or topic. Enter opens a result. Escape returns.'],
  ['Read', 'Up / Down scroll. Page Up / Page Down move a screen at a time.'],
  ['Quickstarts', 'Press G on Flourish UI or Traceora to read the setup guide. The CLI only displays the code.'],
  ['Links', 'Tab or Shift+Tab selects a link. O opens it in the default app. Y copies the address.'],
  ['Appearance', 'T cycles dark, light and monochrome. M toggles motion. Space replays the intro on the home screen.'],
  ['Live data', 'R refreshes GitHub or Listening. You can leave while a request is running.'],
  ['Leave', 'Escape goes back. Q exits outside search. Ctrl+C exits from anywhere.'],
]);

function directory(view, size, rows, t, focusProgress) {
  const { entry, index, query } = view;
  const items = entry.items;
  const lines = [];
  if (query !== undefined) lines.push(t.accent('/ ') + query.slice(-(size - 4)) + t.gold('▎'));
  if (!items.length) return [...lines, '', t.soft('No matches')];
  const preview = size >= 70 && rows >= 8;
  const listWidth = preview ? Math.floor(size * 0.4) : size;
  const limit = Math.min(items.length, rows - lines.length);
  const start = Math.max(0, Math.min(items.length - limit, index - Math.floor(limit / 2)));
  const selected = items[index];
  const rightWidth = size - listWidth - 5;
  const right = [];
  if (preview) {
    right.push(...wrap(selected.title, rightWidth).map(l => t.ink(l)));
    const sub = selected.summary || selected.group;
    if (sub) right.push(...wrap(sub, rightWidth).map(l => t.gold(l)));
    if (selected.blocks?.length) {
      right.push('', ...wrap(selected.blocks[0][1], rightWidth).map(l => t.soft(l)));
    } else if (selected.items) {
      right.push('', t.soft(selected.items.length + ' entries'));
    }
  }

  const lineCount = Math.min(rows - lines.length, Math.max(limit, right.length));
  for (let i = 0; i < lineCount; i++) {
    const at = i + start;
    let left = '';
    if (i < limit) {
      const item = items[at];
      const label = fit(item.title, listWidth - 5);
      const prefix = String(at + 1).padStart(2, '0') + '  ';
      left = at === index ? highlight(' ›  ' + label, listWidth, t, focusProgress) : t.soft(prefix) + label;
    }
    lines.push(preview ? pad(left, listWidth) + t.rule('  │  ') + (right[i] || '') : left);
  }
  return lines;
}

function reader(view, size, rows, t) {
  const { lines, links } = documentLines(view.entry, size - 2, t);
  const limit = Math.max(0, lines.length - rows);
  view.offset = Math.min(limit, Math.max(view.offset, 0));
  const selected = links[view.link];
  const end = links[view.link + 1] ?? lines.length;
  if (view.follow && links.length) {
    if (selected < view.offset || end > view.offset + rows) view.offset = Math.min(limit, selected);
    view.follow = false;
  }
  view.linkVisible = selected >= view.offset && Math.min(end, selected + rows) <= view.offset + rows;
  const contents = lines.slice(view.offset, view.offset + rows).map((line, i) =>
    (i + view.offset === selected ? t.gold('› ') : '  ') + line);
  return { contents, limit };
}

function frame(view, layout, t, { progress = 1, focusProgress = 1, status = '', tick = 0 } = {}) {
  const { size, height, inset } = layout;
  const { entry, index } = view;
  const isHome = entry.id === 'home';
  const isSearch = view.query !== undefined;
  view.linkVisible = false;
  if (size < 16 || height < 8) {
    const message = ['Zuhaib Rashid', 'Resize terminal', 'Q quit'];
    return Array.from({ length: height }, (_, i) => fit(message[i] || '', size));
  }
  const rows = height - 4;
  let title = t.ink('@zuhaib-dev');
  let info = t.accent('● Open to work');
  let body;
  let keys = '↑↓←→ Move   Enter Select   / Search   ? Keys   Q Quit';
  let short = size < 30 ? '↵  /  ?  Q Quit' : '↵ Pick  / Find  ? Help  Q Quit';
  if (isHome) {
    body = home(view, layout, t, progress, focusProgress);
    if (size >= 59 && height >= 19) title = t.ink('Zuhaib Rashid') + t.soft('   /   @zuhaib-dev');
    if (progress < 1) info = t.gold('Any key to skip');
  } else {
    const heading = entry.items ? entry.title : entry.group || view.parent || 'Portfolio';
    title = t.accent('ZR  /  ') + t.ink(fit(heading, size - 7));
    info = '';
    if (entry.items) {
      body = directory(view, size, rows, t, focusProgress);
      info = t.gold((entry.items.length ? index + 1 : 0) + ' / ' + entry.items.length);
      keys = isSearch ? '↑↓ Move   Enter Select   Esc Cancel' : '↑↓ Move   Enter Select   / Search   Esc Back   Q Quit';
      short = size >= 22 ? '↑↓  ↵ Select  Esc Back' : '↑↓  ↵  Esc Back';
    } else if (view.loading) {
      const spin = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
      body = ['', t.accent(spin[tick % spin.length]) + ' Loading…'];
      keys = short = 'Esc Back   Q Quit';
    } else {
      const { contents, limit } = reader(view, size, rows, t);
      body = contents;
      if (limit) info = t.soft(Math.round(view.offset / limit * 100) + '%');
      const actions = entry.links.length ? 'Tab Link   O Open   Y Copy   ' : '';
      const refresh = entry.live ? 'R Refresh   ' : '';
      const guide = entry.guide ? 'G Guide   ' : '';
      keys = (limit ? '↑↓ Scroll   ' : '') + guide + actions + refresh + 'Esc Back   ? Keys   Q Quit';
      short = (limit ? '↑↓  ' : '') + (guide ? 'G Guide  ' : '') + (actions ? 'Tab O Y  ' : '') + (refresh ? 'R  ' : '') + 'Esc Back';
      if (short.length > size) short = (guide ? 'G  ' : '') + (actions ? 'Tab  ' : '') + 'Esc';
      if (!view.linkVisible && actions) info = t.gold('Tab for links');
    }
  }
  const foot = status ? t.gold(fit(status, size)) : t.soft(fit(keys.length <= size ? keys : short, size));
  const lines = [spread(title, info, size), ...(isHome ? [] : [rule(size, t, progress)]), ...body];
  while (lines.length < height - 2) lines.push('');
  return [...lines.slice(0, height - 2), rule(size, t), foot].map(line => line ? inset + line : '');
}

function createView(entry = { id: 'home', items: sections }, parent) {
  return { entry, parent, index: 0, link: 0, offset: 0 };
}

function searchView(query = '') {
  return { ...createView({ id: 'search', title: 'Search', items: search(query) }), query };
}

module.exports = { frame, createView, searchView, help };
