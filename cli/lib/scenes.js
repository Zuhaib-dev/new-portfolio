const { data } = require('./portfolio');
const { fit, reveal, rule } = require('./design');
const width = require('string-width');

const secrets = {
  'meow': {
    art: [' /\u005c_/\u005c ', '( o.o )', ' > ^ < '],
    caption: 'A visitor from my website.',
  },
  'summit': {
    art: ['         /\u005c       ', '    /\u005c  /  \u005c  /\u005c  ', '   /  \u005c/    \u005c/  \u005c ', '  /              \u005c'],
    caption: 'A little piece of Kashmir.',
  },
};

function scene(view, { size, height, inset }, t, progress) {
  const { profile } = data;
  const secret = secrets[view.entry.secret];
  const rows = [];
  function center(line, style = text => text) {
    const text = fit(line, size);
    rows.push(inset + ' '.repeat(Math.floor((size - width(text)) / 2)) + style(text));
  }
  if (secret) {
    for (const line of secret.art) center(line, text => reveal(text, progress, t.accent, t));
    rows.push('');
    center(secret.caption, t.ink);
    center('Esc to return', t.soft);
  } else {
    center('Thanks for visiting.', t.soft);
    rows.push('');
    center(profile.name, text => reveal(text, Math.min(1, progress * 1.8), t.ink, t));
    const len = Math.min(size, 35);
    rows.push(inset + ' '.repeat(Math.floor((size - len) / 2)) + rule(len, t, progress));
    for (const url of [profile.github, profile.twitter]) {
      center(url.replace('https://', ''), text => reveal(text, Math.min(1, progress * 2), t.accent, t));
    }
  }
  const lead = Math.max(0, Math.floor((height - rows.length) / 2));
  return Array.from({ length: height }, (_, i) => rows[i - lead] || '');
}

// Use the same reverse chronological order as the site's experience section.
// On a short screen, collapse each stop to a single selectable row.
function timeline(view, size, rows, t, progress) {
  const { items } = view.entry;
  const { index } = view;
  const step = rows >= items.length * 6 ? 6 : rows >= items.length * 4 ? 4 : rows >= items.length * 2 ? 2 : 1;
  const count = Math.min(items.length, rows);
  const start = Math.max(0, index + 1 - count);
  const lines = [];
  for (let i = start; i < start + count; i++) {
    const job = items[i];
    const selected = i === index;
    const visible = progress === 1 || progress * items.length > i;
    const dot = !visible ? '·' : selected ? '◆' : '○';
    const stem = i === items.length - 1 ? '   ' : (visible ? t.accent : t.rule)('│  ');
    const label = step === 1 && size >= 50 ? job.title + '   ' + job.meta : job.title;
    const phase = Math.max(0, Math.min(1, progress * items.length - i));
    lines.push((selected ? t.gold : t.accent)(dot + '  ') +
      reveal(fit(' ' + label + ' ', size - 3), phase, selected ? t.active : t.ink, t));
    if (step >= 2) lines.push(stem + t.gold(fit(' ' + job.meta, size - 3)));
    if (step >= 4) {
      lines.push(stem + t.soft(fit(' ' + job.blocks[0][1], size - 3)));
      if (step === 6) {
        const stack = job.blocks.at(-1)[1];
        lines.push(stem + t.soft(fit(' ' + stack, size - 3)), stem);
      }
      lines.push(stem);
    }
  }
  return lines;
}

module.exports = { scene, secrets, timeline };
