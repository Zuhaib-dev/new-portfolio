const { version, homepage } = require('../package.json');
const { link } = require('./portfolio');

const counts = ['stars', 'forks', 'reposCount'];
const isCount = n => Number.isSafeInteger(n) && n >= 0;
const clean = text => String(text || '').replace(/[\x00-\x1f\x7f-\x9f]/g, ' ').trim().slice(0, 300);

async function loadLive(id, { signal, request = fetch } = {}) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, 8000);
  signal?.addEventListener('abort', cancel, { once: true });

  async function get(path) {
    const response = await request(homepage + path, {
      headers: { 'user-agent': 'zuhaibrashid-cli/' + version, accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }

  try {
    if (signal?.aborted) throw new Error('Cancelled');
    if (id === 'music') {
      const track = await get('/api/spotify');
      if (track?.hasTrack === false) return { hasTrack: false };
      const title = clean(track?.title);
      const artist = clean(track?.artist);
      if (!track?.hasTrack || !title || !artist) throw new Error('Invalid track');
      let songUrl;
      if (typeof track.songUrl === 'string') {
        try {
          const url = new URL(track.songUrl);
          if (!url.username && !url.password && url.protocol === 'https:' &&
              ['www.last.fm', 'last.fm', 'open.spotify.com'].includes(url.host)) songUrl = url.href;
        } catch {
          // Invalid optional links shouldn't hide otherwise readable track details.
        }
      }
      return { hasTrack: true, isPlaying: track.isPlaying === true, title, artist, album: clean(track.album), songUrl };
    }

    // The site's counters are per page. Follow the cursor within one deadline.
    const total = { stars: 0, forks: 0, reposCount: 0 };
    const seen = new Set();
    let path = '/api/v1/github';
    for (;;) {
      const result = await get(path);
      if (result?.error || !counts.every(key => isCount(result?.[key]))) throw new Error('Invalid statistics');
      for (const key of counts) total[key] += result[key];
      if (!result.pagination?.hasNextPage) return { ...result, ...total, pages: seen.size + 1 };
      const cursor = result.pagination.nextCursor;
      if (!cursor || seen.has(cursor) || seen.size >= 30) throw new Error('Invalid pagination');
      seen.add(cursor);
      path = '/api/v1/github?cursor=' + encodeURIComponent(cursor);
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

function livePage(section, value) {
  if (section.id === 'github') {
    return { ...section, blocks: [
      ['Public repositories', value.reposCount.toLocaleString('en-US')],
      ['Stars', value.stars.toLocaleString('en-US')],
      ['Forks', value.forks.toLocaleString('en-US')],
    ] };
  }
  if (!value.hasTrack) return { ...section, blocks: [['Last.fm', 'No recent track available.']] };
  return {
    ...section,
    blocks: [
      [value.isPlaying ? 'Now playing' : 'Recently played', value.title],
      ['Artist', value.artist], ...(value.album ? [['Album', value.album]] : []),
    ],
    links: value.songUrl ? [link('Listen', value.songUrl), ...section.links] : section.links,
  };
}

function unavailable(section, offline = false) {
  const message = offline ? 'Offline mode is on.' : 'Could not load ' + (section.id === 'github' ? 'GitHub stats' : 'the latest track') + '.';
  return { ...section, blocks: [['Unavailable', message]] };
}

module.exports = { loadLive, livePage, unavailable };
