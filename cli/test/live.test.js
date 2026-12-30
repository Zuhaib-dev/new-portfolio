const assert = require('node:assert/strict');
const test = require('node:test');
const { loadLive, livePage } = require('../lib/live');
const { data, work, deployment } = require('../lib/portfolio');

const response = value => ({ ok: true, json: async () => value });

test('GitHub totals count every page once', async () => {
  const urls = [];
  const result = await loadLive('github', { request: async url => {
    urls.push(url);
    if (urls.length === 1) return response({
      stars: 20, forks: 1, reposCount: 10, pagination: { hasNextPage: true, nextCursor: 'Mg==' },
    });
    return response({ stars: 5, forks: 2, reposCount: 4, pagination: { hasNextPage: false } });
  } });
  assert.match(urls[1], /github\?cursor=Mg%3D%3D$/);
  assert.deepEqual([result.stars, result.forks, result.reposCount, result.pages], [25, 3, 14, 2]);
});

test('failed and looping responses cannot masquerade as real statistics', async () => {
  const request = async () => response({
    stars: 1, forks: 0, reposCount: 10, pagination: { hasNextPage: true, nextCursor: 'same' },
  });
  await assert.rejects(loadLive('github', { request }), /pagination/);
  await assert.rejects(loadLive('github', { request: async () => response({ error: 'Unavailable' }) }));
  await assert.rejects(loadLive('github', { request: async () => ({ ok: false, status: 429 }) }), /429/);
});

test('Listening strips control characters and drops invalid or untrusted URLs', async () => {
  const track = songUrl => loadLive('music', { request: async () => response({
    hasTrack: true, isPlaying: true, title: 'Title\x1b[2J\n', artist: 'Singer', songUrl,
  }) });
  for (const url of ['invalid', 'https://example.com/', 'https://name@open.spotify.com/test', 'file:///foo']) {
    const result = await track(url);
    assert.doesNotMatch(result.title, /[\x00-\x1f]/);
    assert.equal(result.songUrl, undefined);
  }
  const safe = 'https://open.spotify.com/track/test';
  assert.equal((await track(safe)).songUrl, safe);
  const empty = await loadLive('music', { request: async () => response({ hasTrack: false }) });
  assert.equal(empty.hasTrack, false);
});

test('leaving a live section cancels its network request', async () => {
  const controller = new AbortController();
  const waiting = loadLive('music', {
    signal: controller.signal,
    request: (_, { signal }) => new Promise((resolve, reject) => {
      signal.addEventListener('abort', () => reject(new Error('aborted')));
    }),
  });
  controller.abort();
  await assert.rejects(waiting, /aborted/);
});

test('portfolio DNS failure switches to the deployment for the remaining pages', async () => {
  const urls = [];
  const request = async url => {
    urls.push(url);
    if (url.startsWith(data.profile.website)) throw new TypeError('fetch failed');
    return response({ stars: 1, forks: 2, reposCount: 3, pagination: { hasNextPage: urls.length === 2, nextCursor: 'page2' } });
  };
  const result = await loadLive('github', { request });
  assert.equal(result.stars, 2);
  assert.deepEqual(urls, [data.profile.website + '/api/v1/github', deployment + '/api/v1/github',
    deployment + '/api/v1/github?cursor=page2']);
  let calls = 0;
  await assert.rejects(loadLive('music', { request: async () => {
    calls++;
    return { ok: false, status: 429 };
  } }), /429/);
  assert.equal(calls, 1);
});

test('project stats distinguish zero, unavailable and missing package metrics', async () => {
  const entry = work.items.find(p => p.id === 'traceora').stats;
  const urls = [];
  const request = async url => {
    urls.push(url);
    return url.includes('github.com') ? response({ stargazers_count: 0 }) : response({ downloads: 321 });
  };
  const stats = await loadLive('stats', { project: entry.project, request });
  assert.deepEqual(stats, { slug: 'traceora', package: '@traceora/core', stars: 0, weeklyDownloads: 321 });
  assert.deepEqual(urls, ['https://api.github.com/repos/zuhaib-dev/traceora',
    'https://api.npmjs.org/downloads/point/last-week/@traceora/core']);
  const partial = await loadLive('stats', { project: entry.project, request: async () => response({ downloads: 4 }) });
  assert.equal(partial.stars, null);
  assert.equal(livePage(entry, partial).blocks[0][1], 'Unavailable');
  const githubOnly = await loadLive('stats', { project: data.projects.find(p => p.slug === 'healos'), request });
  assert.deepEqual(githubOnly, { slug: 'healos', stars: 0 });
  await assert.rejects(loadLive('stats', { project: entry.project, request: async () => response({ downloads: -1 }) }));
});
