const chalk = require('chalk');
const width = require('string-width');
const wrapAnsi = require('wrap-ansi');
const portraits = require('../assets/portraits.json');
const { data, sections } = require('./portfolio');

const { profile } = data;
const words = [
  [
    '▀▀▀██ ██  █ ██  █ ▄█▀▀▄ ▀██▀  ██▀▀▄',
    ' ▄█▀  ██  █ ██▄▄█ ██▄▄█  ██   ██▄▄▀',
    '██    ██  █ ██  █ ██  █  ██   ██  █',
    '▀▀▀▀▀  ▀▀▀  ▀▀  ▀ ▀▀  ▀ ▀▀▀▀  ▀▀▀▀',
  ],
  [
    '██▀▀▄ ▄█▀▀▄ ▄█▀▀▀ ██  █ ▀██▀  ██▀▀▄',
    '██▄▄▀ ██▄▄█ ▀█▄▄  ██▄▄█  ██   ██  █',
    '██▀▄  ██  █    ██ ██  █  ██   ██  █',
    '▀▀  ▀ ▀▀  ▀ ▀▀▀▀  ▀▀  ▀ ▀▀▀▀  ▀▀▀▀',
  ],
];

function theme(level, light = false) {
  const c = new chalk.Instance({ level });
  const tone = (darkHex, lightHex, basic) => level >= 2 ? c.hex(light ? lightHex : darkHex) : c[basic];
  return {
    ink: c.bold,
    accent: tone('#58e7cf', '#00675c', 'cyan'),
    gold: tone('#ffbd79', '#9c4300', 'yellow'),
    soft: tone('#a2adbc', '#525d6e', 'gray'),
    rule: tone('#526172', '#97a3ad', 'gray'),
    active: level >= 2 ? c.bgHex(light ? '#00675c' : '#58e7cf').hex(light ? '#ffffff' : '#101b21').bold : c.inverse.bold,
    portrait: ['#f0f6fc', '#c1e8ed', '#83d6d3', '#5cb7b4', '#528f99'].map((hex, i) =>
      tone(hex, ['#1a2230', '#233f4a', '#116466', '#177479', '#297b81'][i], i < 2 ? 'bold' : 'cyan')),
  };
}

function fit(value, size) {
  if (size <= 0) return '';
  if (width(value) <= size) return value;
  let result = '';
  for (const ch of value) {
    if (width(result + ch) >= size) break;
    result += ch;
  }
  return result + '…';
}

const pad = (text, size) => text + ' '.repeat(Math.max(0, size - width(text)));
const wrap = (text, size) => wrapAnsi(text, Math.max(size, 1), { hard: true }).split('\n');

// Grow the background behind the selection without moving or hiding the text.
function highlight(label, size, t, progress) {
  const text = pad(label, size);
  if (progress >= 1) return t.active(text);
  const end = Math.ceil(size * (1 - (1 - progress) ** 3));
  return t.active(text.slice(0, end)) + t.ink(text.slice(end));
}

function spread(left, right, size) {
  if (width(left) + width(right) + 2 > size) return left;
  return pad(left, size - width(right)) + right;
}

function rule(size, t, progress = 1) {
  const line = '─'.repeat(size);
  if (progress >= 1) return t.rule(line);
  const x = Math.floor((size + 5) * progress);
  return t.rule(line.slice(0, Math.max(0, x - 5))) +
    t.accent(line.slice(Math.max(0, x - 5), x)) + t.rule(line.slice(x));
}

// Keep every frame the same size. A bright edge moves across the lettering
// while the portrait resolves from a sparse dot pattern.
function reveal(text, progress, style, t) {
  if (progress >= 1) return style(text);
  const end = Math.max(0, Math.floor((text.length + 2) * progress));
  const head = Math.max(0, end - 2);
  return style(text.slice(0, head)) + t.gold(text.slice(head, end)) +
    t.rule(text.slice(end).replace(/\S/g, '·'));
}

function hero(size, height, t, progress) {
  const wide = size >= 59 && height >= 10;
  const room = wide ? size - 39 : size >= 36 ? size - 19 : size;
  const side = [46, 38, 32, 26, 20, 16].find(n => n <= room && n / 2 <= height);
  const name = reveal(profile.name, progress, t.ink, t);
  if (!side || size < 36) {
    const lines = [name, t.accent(fit('Full-stack developer', size)), t.soft(fit('Srinagar, Kashmir', size))];
    if (side && height >= 11) {
      const compact = [26, 20, 16].find(n => n <= size && n / 2 <= height - 3);
      lines.unshift(...portrait(compact, t, progress));
    }
    return lines.slice(0, height);
  }

  const art = portrait(side, t, progress);
  const gap = Math.min(6, size - side - (wide ? 35 : 17));
  const roomRight = size - side - gap;
  let intro;
  if (wide) {
    intro = [
      ...words[0].map(s => reveal(s, progress * 1.4, t.ink, t)),
      '',
      ...words[1].map(s => reveal(s, progress * 1.35 - 0.3, t.accent, t)),
    ];
    if (art.length >= 12) intro.push('');
    intro.push(t.ink('Full-stack developer') + t.soft('  /  ') + t.gold('Srinagar'));
    if (art.length >= 12) intro.push(t.soft('React  ·  Next.js  ·  TypeScript'));
    if (art.length >= 16) intro.push('', ...wrap('I build tools for developers and interfaces for the web.', roomRight).map(l => t.soft(l)));
  } else {
    intro = [name, ...wrap('Full-stack developer', roomRight).map(l => t.accent(l)), t.soft('Srinagar, Kashmir'), ''];
    const bio = wrap('I build developer tools and interactive web apps.', roomRight);
    if (intro.length + bio.length <= art.length) intro.push(...bio);
  }
  const space = Math.floor((art.length - intro.length) / 2);
  return art.map((row, i) => pad(row, side + gap) + (intro[i - space] || ''));
}

function portrait(side, t, progress) {
  const rows = portraits[side];
  return rows.map((row, y) => {
    const color = t.portrait[Math.floor(y * t.portrait.length / rows.length)];
    if (progress >= 1) return color(row);
    const p = progress * 1.65 - (y / rows.length) * 0.65;
    return (p < 0.5 ? t.rule : p < 0.8 ? t.accent : color)(
      Array.from(row, (ch, x) => {
        if (ch === ' ' || p >= 0.9) return ch;
        if (p < 0.04) return ' ';
        return ((x * 7 + y * 3) % 11) / 11 < p ? ch : '⠂';
      }).join(''));
  });
}

// Document lines are also used for one-shot commands. In plain mode links
// stay on their own line so redirected URLs are always copyable.
function documentLines(page, size, t, plain = false) {
  const lines = [];
  const links = [];
  const write = (text, style = s => s) => {
    for (const line of plain ? text.split('\n') : wrap(text, size)) lines.push(style(line));
  };
  const title = text => write(text, t.ink);
  const gap = () => { if (lines.length) lines.push(''); };
  title(page.title);
  if (page.meta) write(page.meta, t.gold);
  if (page.items) {
    for (const entry of page.items) {
      gap();
      title(entry.title + (page.id === 'projects' ? '  /  ' + entry.id : ''));
      if (entry.summary) write(entry.summary, t.soft);
      if (entry.blocks[0]?.[1]) write(entry.blocks[0][1]);
      if (entry.links[0]) write(entry.links[0].url, t.accent);
    }
  } else {
    for (const [heading, value, code] of page.blocks) {
      gap();
      if (heading) write(heading, t.accent);
      write(value);
      if (code) {
        gap();
        for (const line of code.split('\n')) {
          const parts = plain ? [line] : wrapAnsi(line, size, { hard: true, trim: false }).split('\n');
          lines.push(...parts.map(part => t.gold(part)));
        }
      }
    }
    if (page.links.length) gap();
    for (const { label, url } of page.links) {
      links.push(lines.length);
      const address = url.replace(/^mailto:/, '');
      if (plain) lines.push(label + ': ' + address);
      else if (size >= width(address) + 19) lines.push(t.soft(pad(label, 18)) + t.accent(address));
      else {
        write(label, t.soft);
        write(address, t.accent);
      }
    }
  }
  return { lines, links };
}

function dimensions(columns, rows) {
  const size = Math.max(1, Math.min(108, columns - (columns >= 52 ? 6 : 2)));
  const height = Math.max(1, rows);
  const cols = size >= 70 ? 4 : size >= 34 ? 2 : 1;
  return { size, height, cols, inset: ' '.repeat(Math.floor((columns - size) / 2)) };
}

function home(view, { size, height, cols }, t, p, focusProgress) {
  const lines = [];
  const count = Math.ceil(sections.length / cols);
  const reserve = size < 36 ? 16 : 13;
  const menuRows = Math.min(count, Math.max(1, height - (height >= 17 ? reserve : 7)));
  const introHeight = height - menuRows - 5;
  const intro = hero(size, Math.max(0, introHeight), t, p);
  const spare = introHeight - intro.length;
  if (spare > 1) lines.push(...Array(Math.floor(spare / 2)).fill(''));
  lines.push(...intro);
  if (spare > 0) lines.push(...Array(Math.ceil(spare / 2)).fill(''));
  const row = Math.floor(view.index / cols);
  const start = Math.max(0, Math.min(count - menuRows, row - Math.floor(menuRows / 2)));
  const focus = sections[view.index];
  const hint = focus.items ? focus.items.length + ' entries' : focus.live ? 'Live' :
    ({ about: 'What I build and why', resume: 'Web + PDF', contact: profile.email,
      developers: 'OpenAPI + MCP', skills: 'Languages + tools', terminal: 'Shell + CLI tools',
      setup: 'Settings + extensions', gear: 'Devices + software', education: 'Schools + courses',
    })[focus.id];
  const title = 'Explore  ' + String(view.index + 1).padStart(2, '0') + ' / ' + sections.length;
  lines.push(spread(t.gold(title), t.soft(hint), size), rule(size, t, p));
  const cell = Math.floor(size / cols);
  for (let y = start; y < start + menuRows; y++) {
    let line = '';
    for (let x = 0; x < cols; x++) {
      const index = y * cols + x;
      const selected = index === view.index;
      const label = fit(sections[index].title, cell - 4);
      line += (selected ? highlight('› ' + label, cell - 1, t, focusProgress) : pad('  ' + label, cell - 1)) + ' ';
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

module.exports = { theme, fit, pad, wrap, spread, rule, highlight, documentLines, dimensions, home };
