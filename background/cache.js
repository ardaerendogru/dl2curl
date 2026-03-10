const headerCache = new Map();
const bodyCache = new Map();
const CACHE_TTL = 120000;
const MAX_CACHE = 500;

function cacheHeaders(url, data) {
  headerCache.set(url, { ...data, ts: Date.now() });
  pruneCache();
}

function cacheBody(url, data) {
  bodyCache.set(url, { ...data, ts: Date.now() });
  pruneCache();
}

function getHeaders(url) {
  return headerCache.get(url);
}

function getBody(url) {
  return bodyCache.get(url);
}

function transferCache(oldUrl, newUrl) {
  const h = headerCache.get(oldUrl);
  if (h) headerCache.set(newUrl, { ...h, ts: Date.now() });
  const b = bodyCache.get(oldUrl);
  if (b) bodyCache.set(newUrl, { ...b, ts: Date.now() });
}

function pruneCache() {
  if (headerCache.size <= MAX_CACHE) return;
  const now = Date.now();
  for (const [url, data] of headerCache) {
    if (now - data.ts > CACHE_TTL) headerCache.delete(url);
  }
  for (const [url, data] of bodyCache) {
    if (now - data.ts > CACHE_TTL) bodyCache.delete(url);
  }
}

export { cacheHeaders, cacheBody, getHeaders, getBody, transferCache };
