// Keep punctuation variants like Node.js, nodejs and Node JS equivalent.
function normalize(value) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '')
    .replace(/\b(node|next|react|express|three)[. ]+js\b/g, '$1js')
    .replace(/\bleet code\b/g, 'leetcode').replace(/\blinked in\b/g, 'linkedin')
    .replace(/\bts\b/g, 'typescript').replace(/[^a-z0-9]+/g, ' ').trim();
}

// Permit a missing letter, a transposition or an abbreviation in names.
// Prose stays literal so incidental words don't fill the results.
function fuzzy(word, candidate) {
  if (word.length < 3) return false;
  let i = 0;
  for (const c of candidate) if (c === word[i]) i++;
  if (i === word.length) return true;
  if (word.length < 4 || Math.abs(word.length - candidate.length) > 1) return false;
  let at = 0;
  while (word[at] && word[at] === candidate[at]) at++;
  const a = word.slice(at);
  const b = candidate.slice(at);
  return a.slice(1) === b || a === b.slice(1) || a.slice(1) === b.slice(1) ||
    (a[0] === b[1] && b[0] === a[1] && a.slice(2) === b.slice(2));
}

function buildSearch(sections, recruiter, name) {
  const index = [];
  function add(entry, group, aliases = '') {
    const names = [entry.title, entry.id, aliases].map(normalize).filter(Boolean);
    const tokens = names.join(' ').split(' ');
    const aliasesByLabel = {
      Code: 'github repo source', 'Live demo': 'preview', 'Project page': 'case study',
      'Resume PDF': 'cv download', X: 'twitter',
    };
    const labels = (entry.links || []).map(link =>
      normalize(link.label + ' ' + (aliasesByLabel[link.label] || '')).split(' '));
    const body = normalize([group, entry.meta, ...(entry.blocks || []).flat()].join(' '));
    index.push({ entry, group, names, tokens, labels, body });
  }

  for (const section of sections) {
    add(section, 'Menu', {
      about: name, blogs: 'writing', music: 'listening', contact: 'links', experience: 'timeline',
      developers: 'api', github: 'github stats',
    }[section.id]);
    for (const item of section.items || []) {
      add(item, section.title);
      if (item.guide) add(item.guide, 'Guides', 'quick start');
      if (item.stats) add({ ...item.stats, title: item.title + ' stats' }, 'Live', 'stars downloads activity');
    }
  }
  add(recruiter, 'Menu', 'recruiter hiring brief');

  return function search(query) {
    const text = normalize(query);
    const words = text ? text.split(' ') : [];
    const results = [];
    for (const { entry, group, names, tokens, labels, body } of index) {
      if (entry.id === 'stats' && !words.some(w => ['stats', 'stars', 'activity', 'downloads'].includes(w))) continue;
      if (entry.id === 'stats' && words.includes('downloads') && !entry.project.npm) continue;
      // Pick a single destination that satisfies the link-specific words.
      // Never pair a matching contact label with an unrelated first URL.
      const inName = word => tokens.some(token => token.startsWith(word));
      const linkWords = words.filter(w => !inName(w) && labels.some(l => l.includes(w)));
      let link = linkWords.length ? labels.findIndex(l => linkWords.every(w => l.includes(w))) : -1;
      const missing = words.filter(w => !inName(w) && !body.includes(w));
      if (link < 0 && missing.length) {
        link = labels.findIndex(l => missing.every(w => l.some(s => s.startsWith(w))));
        if (link < 0) link = labels.findIndex(l => missing.every(w => w.length >= 5 && l.some(s => fuzzy(w, s))));
      }
      const exactName = names.includes(text);
      let score = !text ? 0 : exactName ? 1000 : 0;
      let matched = true;
      for (const word of words) {
        if (tokens.includes(word)) score += 45;
        else if (inName(word)) score += 35;
        else if (link >= 0 && labels[link].some(s => s.startsWith(word))) score += 30;
        else if (body.includes(word)) score += group === 'Menu' ? 6 : 10;
        else if (tokens.some(token => fuzzy(word, token)) || (link >= 0 && labels[link].some(s => fuzzy(word, s)))) score += 2;
        else { matched = false; break; }
      }
      if (!matched) continue;
      if (text && entry.id === 'contact' && link >= 0 && linkWords.length) score += 12;
      if (text && group === 'Projects' && words.some(word => tokens.includes(word))) score += 10;
      if (text && entry.id === 'recruiter' && !exactName) score -= 15;
      if (text && group === 'Guides' && !text.includes('guide') && !text.includes('quick')) score -= 12;
      results.push({ score, item: { ...entry, group, ...(link >= 0 && !exactName && { matchLink: link }) } });
    }
    return results.sort((a, b) => b.score - a.score).map(result => result.item);
  };
}

module.exports = { buildSearch, normalize, fuzzy };
