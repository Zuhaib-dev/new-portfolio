const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const test = require('node:test');
const { data, sections } = require('../lib/portfolio');

function run(...args) {
  const result = spawnSync(process.execPath, [path.resolve(__dirname, '../index.js'), ...args], {
    encoding: 'utf8', timeout: 5000, env: { ...process.env, FORCE_COLOR: '3' },
  });
  assert.ifError(result.error);
  return result;
}

function json(status, ...args) {
  const result = run(...args);
  assert.equal(result.status, status, result.stderr);
  assert.doesNotMatch(result.stdout, /\x1b/);
  return JSON.parse(result.stdout);
}

test('profile keeps its original JSON fields and includes offline sections', () => {
  assert.deepEqual(json(0, '--json'), data);
  assert.equal(data.profile.repository, 'https://github.com/zuhaib-dev/new-portfolio');
  assert.ok(data.projects.length >= 12);
  assert.ok(data.blogs.length >= 6);
  assert.ok(data.skills.backend.includes('Node.js'));
});

test('every static section has a matching JSON command', () => {
  for (const section of sections.filter(s => !s.live)) {
    const key = ['about', 'contact'].includes(section.id) ? 'profile' : section.id;
    assert.deepEqual(json(0, section.id, '--json'), { [key]: data[key] });
  }
  assert.deepEqual(json(0, '--json', 'links').profile, data.profile);
  assert.deepEqual(json(0, '--json', 'writing').blogs, data.blogs);
});

test('project lookup accepts mixed case and keeps older slugs', () => {
  const { project } = json(0, '--json', 'project', 'TrAceoRA');
  assert.equal(project.name, 'Traceora');
  assert.match(project.npm, /@traceora\/core/);
  assert.equal(json(0, 'project', 'healos', '--json').project.name, 'HealOS');
});

test('setup guides expose the original code as text and JSON', () => {
  const guide = json(0, '--json', 'quickstart', 'Traceora').quickstart;
  assert.match(guide.steps[0].code, /^npm install @traceora/);
  assert.match(run('--plain', 'quickstart', 'flourish-ui').stdout, /<BotanicalPixelDispersion \/>/);
  assert.equal(json(1, '--json', 'quickstart', 'healos').error, 'quickstart_not_found');
});

test('JSON failures return a usable error and non-zero status', () => {
  const result = json(1, '--json', 'project', 'missing-project');
  assert.equal(result.error, 'project_not_found');
  assert.ok(result.availableProjects.includes('healos'));
  assert.equal(json(1, '--json', 'project').error, 'invalid_arguments');
  assert.equal(json(1, 'oops', '--json').error, 'invalid_arguments');
  assert.equal(json(1, 'github', '--json', '--offline').error.code, 'github_stats_unavailable');
  assert.equal(json(1, 'listening', '--json', '--offline').error.code, 'music_unavailable');
});

test('search prioritizes names, matches all words, and handles empty results', () => {
  const find = (...words) => json(0, 'search', ...words, '--json').results;
  assert.equal(find('Traceora')[0].id, 'traceora');
  assert.equal(find('WebGL', 'react')[0].id, 'flourish-ui');
  assert.equal(find('linkedin')[0].id, 'contact');
  assert.deepEqual(find('zzzznoresults'), []);
});

test('direct search returns the requested link instead of the first link', () => {
  const traceora = data.projects.find(p => p.slug === 'traceora');
  for (const [query, url] of [
    ['linkedin', data.profile.linkedin], ['leetcode', data.profile.leetcode],
    ['resume pdf', data.resume.pdf], ['traceora npm', traceora.npm],
    ['traceora code', traceora.github], ['traceora github', traceora.github],
    ['email', 'mailto:' + data.profile.email],
  ]) {
    assert.equal(json(0, 'search', ...query.split(' '), '--json').results[0].url, url, query);
  }
});

test('search normalizes JS names and indexes setup guides and fuzzy project names', () => {
  const { search } = require('../lib/portfolio');
  const ids = term => search(term).map(entry => entry.id);
  for (const name of ['node', 'next', 'react']) {
    assert.deepEqual(ids(name + '.js'), ids(name + 'js'));
    assert.deepEqual(ids(name + ' js'), ids(name + 'js'));
  }
  assert.equal(ids('tracoera')[0], 'traceora');
  assert.equal(ids('trcr')[0], 'traceora');
  assert.equal(ids('api')[0], 'developers');
  assert.equal(ids('github stats')[0], 'github');
  assert.deepEqual(ids('ts'), ids('typescript'));
  assert.ok(!ids('node').includes('contact'));
  assert.deepEqual(ids('quickstart'), ['flourish-ui-guide', 'traceora-guide']);
  assert.equal(ids('traceora quickstart')[0], 'traceora-guide');
  assert.equal(json(0, 'search', 'traceora', 'stats', '--offline', '--json').results[0].command, 'stats traceora');
});

test('recruiter mode includes the public PDF, jobs, contact and two featured projects', () => {
  const { recruiter } = json(0, '--json', 'recruiter');
  assert.equal(recruiter.profile.email, data.profile.email);
  assert.equal(recruiter.experience.length, data.experience.length);
  assert.equal(recruiter.resume.pdf, data.resume.pdf);
  assert.deepEqual(recruiter.projects.map(p => p.name), ['Flourish UI', 'Traceora']);
  const plain = run('recruiter', '--plain').stdout;
  for (const text of [data.resume.pdf, data.profile.email, 'Internpe', 'Traceora']) assert.ok(plain.includes(text));
  assert.doesNotMatch(plain, /\x1b/);
});

test('stats reports missing projects and offline state without a network request', () => {
  assert.equal(json(1, 'stats', 'missing', '--json').error, 'project_not_found');
  assert.equal(json(1, 'stats', 'traceora', '--offline', '--json').error.code, 'stats_unavailable');
  for (const p of data.projects) assert.match(p.github, /^https:\/\/github\.com\/zuhaib-dev\//i);
});

test('piped and plain output never paints a screen or waits for input', () => {
  for (const args of [[], ['--plain'], ['--no-interactive'], ['about'], ['--plain', 'project', 'traceora']]) {
    const result = run(...args);
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Zuhaib Rashid|Traceora/);
    assert.doesNotMatch(result.stdout, /[\x1b─⠁-⣿]/);
  }
  assert.equal(run('--version').stdout.trim(), require('../package.json').version);
  assert.match(run('--help').stdout, /--no-motion/);
});

test('preview includes the real portrait and navigation in monochrome', () => {
  const result = run('--preview', '--theme', 'mono');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /[⠁-⣿]/);
  assert.match(result.stdout, /▀▀▀██/);
  assert.match(result.stdout, /› About me/);
  assert.match(result.stdout, /Listening/);
  assert.doesNotMatch(result.stdout, /\x1b/);
});
