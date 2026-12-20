const assert = require('node:assert/strict');
const test = require('node:test');
const { loadLive } = require('../lib/live');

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
  for (const url of ['invalid', 'https://example.com/', 'https://name@last.fm/test', 'file:///foo']) {
    const result = await track(url);
    assert.doesNotMatch(result.title, /[\x00-\x1f]/);
    assert.equal(result.songUrl, undefined);
  }
  const safe = 'https://www.last.fm/music/test';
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
