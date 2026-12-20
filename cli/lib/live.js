const { version, homepage } = require('../package.json');
const { link, deployment } = require('./portfolio');

const counts = ['stars', 'forks', 'reposCount'];
const isCount = n => Number.isSafeInteger(n) && n >= 0;
const clean = text => String(text || '').replace(/[\x00-\x1f\x7f-\x9f]/g, ' ').trim().slice(0, 300);

async function projectStats(project, fetchJson) {
  const metrics = [];
  if (project.github) {
    const repo = new URL(project.github).pathname;
    if (/^\/[\w.-]+\/[\w.-]+\/?$/.test(repo)) {
      metrics.push(['stars', 'https://api.github.com/repos' + repo, 'stargazers_count']);
    }
  }
  const packageName = project.npm && new URL(project.npm).pathname.split('/package/')[1];
  if (packageName && /^(?:@[\w.-]+\/)?[\w.-]+$/.test(packageName)) {
    metrics.push(['weeklyDownloads', 'https://api.npmjs.org/downloads/point/last-week/' + packageName, 'downloads']);
  }
  const values = await Promise.all(metrics.map(async ([key, url, field]) => {
    try {
      const data = await fetchJson(url);
      if (isCount(data?.[field])) return [key, data[field]];
    } catch {
      // A failed registry request should not discard a valid star count.
    }
    return [key, null];
  }));
  if (!values.some(([, count]) => count !== null)) throw new Error('No project metrics available');
  return { slug: project.slug, ...(packageName && { package: packageName }), ...Object.fromEntries(values) };
}

async function loadLive(id, { signal, request = fetch, project } = {}) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, 8000);
  signal?.addEventListener('abort', cancel, { once: true });

  async function fetchJson(url, budget) {
    const attempt = new AbortController();
    const abort = () => attempt.abort();
    const timeout = budget && setTimeout(abort, budget);
    controller.signal.addEventListener('abort', abort, { once: true });
    try {
      if (controller.signal.aborted) throw new Error('Cancelled');
      const response = await request(url, {
        headers: { 'user-agent': 'zuhaibrashid-cli/' + version, accept: 'application/json' },
        signal: attempt.signal,
      });
      if (!response.ok) throw Object.assign(new Error('HTTP ' + response.status), { status: response.status });
      return await response.json();
    } finally {
      clearTimeout(timeout);
      controller.signal.removeEventListener('abort', abort);
    }
  }

  let origin = homepage;
  async function get(path) {
    try {
      return await fetchJson(origin + path, origin === homepage ? 3500 : undefined);
    } catch (error) {
      if (controller.signal.aborted || origin === deployment || (error.status && error.status < 500)) throw error;
      origin = deployment;
      return fetchJson(origin + path);
    }
  }

  try {
    if (signal?.aborted) throw new Error('Cancelled');
    if (id === 'stats') return await projectStats(project, fetchJson);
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
  if (section.id === 'stats') {
    const display = count => count === null ? 'Unavailable' : count.toLocaleString('en-US');
    return { ...section, blocks: [
      ...('stars' in value ? [['GitHub stars', display(value.stars)]] : []),
      ...('weeklyDownloads' in value ? [['npm downloads · last 7 days', display(value.weeklyDownloads) + '  /  ' + value.package]] : []),
    ] };
  }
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
  const labels = { github: 'GitHub stats', music: 'the latest track', stats: 'project activity' };
  const message = offline ? 'Offline mode is on.' : 'Could not load ' + labels[section.id] + '.';
  return { ...section, blocks: [['Unavailable', message]] };
}

module.exports = { loadLive, livePage, unavailable };
