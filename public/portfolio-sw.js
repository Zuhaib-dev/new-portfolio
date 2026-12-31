// Keep public documents separate from immutable, content-hashed bundles.
const prefix = "zuhaib-portfolio-";
const version = "v2";
const pages = prefix + "pages-" + version;
const assets = prefix + "assets-" + version;
const core = ["/", "/blogs", "/projects", "/resume"];
const files = [
  "/offline.html",
  "/ladakh-night-compact.webp",
  "/ladakh-day-compact.webp",
  "/dal-lake-compact.webp",
  "/dal-lake-morning-compact.webp",
  "/dal-lake-sleeve.webp",
  "/profilePic.webp",
  "/projects/flourish-ui.webp",
  "/projects/traceora.webp",
  "/why-i-built-traceora.webp",
  "/human-element.webp",
  "/experience/internpe.webp",
  "/experience/perfect-healthcare.webp",
  "/experience/travel-with-tehseen.webp",
  "/education/university.webp",
  "/education/sheryians.webp",
  "/education/jkbose.webp",
  "/mcp-context.js",
  "/icons/app-192.png",
  "/icons/app-512.png",
  "/Zuhaib-Rashid-Resume.pdf",
  "/work.svg",
  "/journal.svg",
];
const pagePath =
  /^\/(?:about|hire|lab|playground|books|contact|developers|gears|movies|privacy|resume|setup|terminal|(?:blogs|projects)(?:\/[a-z0-9-]+)?)?$/;

function isAsset(url) {
  if (url.origin !== self.location.origin) return false;
  if (url.pathname === "/_next/image")
    return /^\/(?!\/)[\w./-]+\.(png|webp|jpg|svg)$/i.test(url.searchParams.get("url") || "");
  if (url.pathname.startsWith("/_next/static/")) return /\.(js|css|woff2)$/.test(url.pathname);
  return (
    !url.search &&
    (files.includes(url.pathname) || /^\/(?:(?:education|projects)\/)?[\w-]+\.(webp|svg)$/.test(url.pathname))
  );
}

async function store(name, key, response) {
  const cache = await caches.open(name);
  await cache.put(key, response);
  if (name === assets) {
    const keys = await cache.keys();
    if (keys.length > 180) {
      const removable = keys.filter((key) => !files.includes(new URL(key.url).pathname));
      await Promise.all(removable.slice(0, keys.length - 180).map((key) => cache.delete(key)));
    }
  }
}

// The four entry pages share most of their bundles. Fetch each only once.
const pending = new Map();
async function warmAsset(path) {
  const url = new URL(path, self.location.origin).href;
  if (!pending.has(url))
    pending.set(
      url,
      staticFile(url).finally(() => pending.delete(url)),
    );
  await pending.get(url);
}

async function staticFile(request) {
  const cache = await caches.open(assets);
  const saved = await cache.match(request, { ignoreVary: true });
  if (saved) return saved;
  let response;
  try {
    response = await fetch(request);
  } catch (error) {
    const url = new URL(typeof request === "string" ? request : request.url, self.location.origin);
    if (url.pathname === "/_next/image") {
      const original = await cache.match(url.searchParams.get("url"), { ignoreVary: true });
      if (original) return original;
    }
    const compact = url.pathname.replace(/\.webp$/, "-compact.webp");
    if (files.includes(compact)) {
      const fallback = await cache.match(compact, { ignoreVary: true });
      if (fallback) return fallback;
    }
    throw error;
  }
  if (
    response.status === 200 &&
    !response.redirected &&
    !response.headers.get("content-type")?.includes("html")
  )
    await store(assets, request, response.clone()).catch(() => {});
  return response;
}

function publicPage(response) {
  return (
    response.status === 200 &&
    !response.redirected &&
    response.headers.get("content-type")?.includes("text/html") &&
    !/private|no-store/i.test(response.headers.get("cache-control") || "")
  );
}

async function savePage(path) {
  const response = await fetch(path, { headers: { Accept: "text/html" } });
  if (!publicPage(response)) return;
  const html = await response.clone().text();
  await store(pages, path, response);
  const bundles = [...html.matchAll(/(?:href|src)="(\/_next\/static\/[^"]+\.(?:js|css))"/g)];
  await Promise.allSettled([...new Set(bundles.map((match) => match[1]))].map(warmAsset));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await (await caches.open(assets)).addAll(files);
      await Promise.all(core.map(savePage));
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== pages && name !== assets) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (data?.type !== "visit" || !pagePath.test(data.path) || !Array.isArray(data.assets)) return;
  event.waitUntil(
    (async () => {
      const tasks = data.assets
        .slice(-100)
        .filter((value) => isAsset(new URL(value)))
        .map(warmAsset);
      // A Link transition might have fetched only the React component stream.
      const cache = await caches.open(pages);
      if (!(await cache.match(data.path, { ignoreVary: true }))) tasks.push(savePage(data.path));
      await Promise.allSettled(tasks);
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    request.headers.has("RSC") ||
    (request.headers.has("range") && url.pathname !== "/Zuhaib-Rashid-Resume.pdf") ||
    url.searchParams.has("_rsc") ||
    url.searchParams.has("mode")
  )
    return;
  if (request.headers.has("range")) {
    // PDF viewers request byte ranges. Let the browser use the full cached file offline.
    event.respondWith(
      fetch(request).catch(
        async () => (await caches.match(url.href, { ignoreVary: true })) || Response.error(),
      ),
    );
    return;
  }
  if (isAsset(url)) {
    event.respondWith(staticFile(request));
    return;
  }
  if (request.mode !== "navigate" || !pagePath.test(url.pathname)) return;
  const online = fetch(request);
  event.waitUntil(
    online
      .then((response) => {
        if (!url.search && publicPage(response))
          return store(pages, url.pathname, response.clone());
      })
      .catch(() => {}),
  );
  event.respondWith(
    online.catch(async () => {
      const saved = await (await caches.open(pages)).match(url.pathname, { ignoreVary: true });
      return saved || (await caches.match("/offline.html")) || Response.error();
    }),
  );
});
