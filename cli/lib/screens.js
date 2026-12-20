const { sections, search, page } = require('./portfolio');
const { home, fit, pad, wrap, spread, rule, highlight, documentLines, theme, themes } = require('./design');
const { scene, secrets, timeline } = require('./scenes');
const { normalize, fuzzy } = require('./search');

const help = page('help', 'Keyboard guide', [
  ['Move', 'Arrow keys or h j k l   ·   Enter opens an entry\nHome / End jump to the first or last item.'],
  ['Find anything', 'Press / to search. Ctrl+K opens the command palette for pages, project stats, themes and motion.'],
  ['Recruiter brief', 'Press R at home for selected work, experience and a PDF resume.'],
  ['Read', 'Up / Down scroll. Page Up / Page Down move a screen at a time.'],
  ['Quickstarts', 'Press G on Flourish UI or Traceora to read the setup guide. The CLI only displays the code.'],
  ['Links', 'Tab or Shift+Tab selects a link. O opens it in the default app. Y copies the address.'],
  ['Appearance', 'T cycles themes. M toggles motion. Space replays the intro at home.'],
  ['Live data', 'S opens project stats where available. R refreshes a live panel. Esc cancels a request.'],
  ['Leave', 'Escape goes back. Q exits outside search. Ctrl+C exits from anywhere.'],
]);

function directory(view, size, rows, t, focusProgress) {
  const { entry, index, query } = view;
  const items = entry.items;
  const lines = [];
  if (query !== undefined) lines.push(t.accent(view.palette ? '> ' : '/ ') + query.slice(-(size - 4)) + t.gold('▎'));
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
    if (selected.theme) {
      const sample = theme(t.level, selected.theme);
      right.push('', sample.accent('◆  Zuhaib Rashid'), sample.gold('   Srinagar, Kashmir'), '',
        sample.active(' › Projects  '), '   Experience', '   Contact', '',
        ...wrap('Press Enter to apply this theme.', rightWidth).map(l => t.soft(l)));
    } else if (selected.matchLink !== undefined) {
      const link = selected.links[selected.matchLink];
      right.push('', t.accent(link.label), ...wrap(link.url, rightWidth).map(l => t.soft(l)));
    } else if (selected.blocks?.length) {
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
      const label = fit(item.matchLink === undefined ? item.title : item.links[item.matchLink].label + ' / ' + item.title, listWidth - 5);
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
  if (entry.secret || entry.id === 'farewell') return scene(view, layout, t, progress);
  const rows = height - 4;
  let title = t.ink('@zuhaib-dev');
  let info = t.accent('● Open to work');
  let body;
  let keys = '↑↓←→ Move  ↵ Select  / Find  Ctrl+K Palette  R Recruiter  ? Keys  Q Quit';
  let short = size < 30 ? '↵  /  ?  Q Quit' : size < 45 ? '↵ Pick  / Find  ? Help  Q Quit' : '↵ Pick  / Find  Ctrl+K  R Recruiter  ?  Q';
  if (isHome) {
    body = home(view, layout, t, progress, focusProgress);
    if (size >= 59 && height >= 19) title = t.ink('Zuhaib Rashid') + t.soft('   /   @zuhaib-dev');
    if (progress < 1) info = t.gold('Any key to skip');
  } else {
    const heading = entry.items ? entry.title : entry.group || view.parent || 'Portfolio';
    title = t.accent('ZR  /  ') + t.ink(fit(heading, size - 7));
    info = '';
    if (entry.items) {
      body = entry.id === 'experience' ? timeline(view, size, rows, t, progress) :
        directory(view, size, rows, t, focusProgress);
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
      const guide = (entry.guide ? 'G Guide  ' : '') + (entry.stats ? 'S Stats  ' : '');
      keys = (limit ? '↑↓ Scroll   ' : '') + guide + actions + refresh + 'Esc Back   ? Keys   Q Quit';
      short = (limit ? '↑↓  ' : '') + guide + (actions ? 'Tab O Y  ' : '') + (refresh ? 'R  ' : '') + 'Esc Back';
      if (short.length > size) short = (entry.guide ? 'G ' : '') + (entry.stats ? 'S ' : '') + (actions ? 'Tab ' : '') + 'Esc';
      if (!view.linkVisible && actions) info = t.gold('Tab for links');
    }
  }
  const foot = status ? t.gold(fit(status, size)) : t.soft(fit(keys.length <= size ? keys : short, size));
  const lines = [spread(title, info, size), ...(isHome ? [] : [rule(size, t, progress)]), ...body];
  while (lines.length < height - 2) lines.push('');
  return [...lines.slice(0, height - 2), rule(size, t), foot].map(line => line ? inset + line : '');
}

function createView(entry = { id: 'home', items: sections }, parent) {
  return { entry, parent, index: 0, link: entry.matchLink ?? 0, follow: entry.matchLink !== undefined, offset: 0 };
}

const commands = [
  ...themes.map(name => ({ title: 'Theme / ' + name, theme: name, group: 'Appearance' })),
  { title: 'Toggle motion', toggleMotion: true, group: 'Appearance' },
  { title: 'Keyboard help', guidePage: true, group: 'Help' },
];

function searchView(query = '', palette = false) {
  const text = normalize(query);
  const items = search(query);
  if (palette) {
    const words = text.split(' ');
    const actions = commands.filter(c => {
      const title = normalize(c.title);
      return words.every(w => title.includes(w) || title.split(' ').some(s => fuzzy(w, s)));
    });
    const namedTheme = actions.some(c => c.theme && normalize(c.theme).startsWith(text));
    if (!text || namedTheme || /\b(theme|stats|motion|keyboard|help)\b/.test(text) || !items.length) items.unshift(...actions);
    else items.push(...actions);
  }
  if (Object.hasOwn(secrets, text)) items.unshift({ title: text, secret: text, group: 'Secret' });
  const title = palette ? 'Command palette' : 'Search';
  return { ...createView({ id: 'search', title, items }), query, palette };
}

module.exports = { frame, createView, searchView, help };
