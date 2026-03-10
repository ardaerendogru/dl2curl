import { shellEsc } from './utils.js';

const SKIP_HEADERS = new Set([
  'host', 'connection', 'content-length', 'accept-encoding',
  'sec-ch-ua', 'sec-ch-ua-mobile', 'sec-ch-ua-platform',
  'sec-ch-ua-full-version-list',
  'sec-fetch-dest', 'sec-fetch-mode', 'sec-fetch-site', 'sec-fetch-user',
  'upgrade-insecure-requests', 'pragma', 'cache-control', 'te', 'dnt',
  ':method', ':authority', ':scheme', ':path'
]);

const IMPORTANT_HEADERS = new Set([
  'cookie', 'authorization', 'referer', 'user-agent',
  'origin', 'accept', 'accept-language', 'content-type', 'x-requested-with'
]);

function getRelevantHeaders(dl, includeAll) {
  const out = [];
  const seen = {};

  if (!dl.headers || !dl.headers.length) {
    out.push(['User-Agent',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36']);
    if (dl.referrer) out.push(['Referer', dl.referrer]);
    return out;
  }

  for (const h of dl.headers) {
    const lo = h.name.toLowerCase();
    if (seen[lo] || lo === 'cookie') continue;
    seen[lo] = true;
    if (includeAll) {
      if (!SKIP_HEADERS.has(lo)) out.push([h.name, h.value]);
    } else {
      if (IMPORTANT_HEADERS.has(lo)) out.push([h.name, h.value]);
    }
  }

  if (dl.referrer && !seen['referer']) {
    out.push(['Referer', dl.referrer]);
  }

  return out;
}

function getCookieString(dl) {
  if (dl.headers) {
    for (const h of dl.headers) {
      if (h.name.toLowerCase() === 'cookie') {
        return h.value;
      }
    }
  }
  if (dl.cookies && dl.cookies.length) {
    return dl.cookies.map(c => c.name + '=' + c.value).join('; ');
  }
  return '';
}

function generateCurl(dl, includeAll) {
  const parts = ['curl -L'];
  const headers = getRelevantHeaders(dl, includeAll);
  for (const h of headers) {
    parts.push("  -H '" + shellEsc(h[0] + ': ' + h[1]) + "'");
  }
  const ck = getCookieString(dl);
  if (ck) parts.push("  -b '" + shellEsc(ck) + "'");
  if (dl.method && dl.method !== 'GET') {
    parts.push('  -X ' + dl.method);
  }
  if (dl.filename && dl.filename !== 'download') {
    parts.push("  -o '" + shellEsc(dl.filename) + "'");
  } else {
    parts.push('  -O -J');
  }
  parts.push("  '" + shellEsc(dl.url) + "'");
  return parts.join(' \\\n');
}

function generateWget(dl, includeAll) {
  const parts = ['wget --content-disposition'];
  const headers = getRelevantHeaders(dl, includeAll);
  for (const h of headers) {
    parts.push("  --header='" + shellEsc(h[0] + ': ' + h[1]) + "'");
  }
  const ck = getCookieString(dl);
  if (ck) parts.push("  --header='" + shellEsc('Cookie: ' + ck) + "'");
  if (dl.filename && dl.filename !== 'download') {
    parts.push("  -O '" + shellEsc(dl.filename) + "'");
  }
  parts.push("  '" + shellEsc(dl.url) + "'");
  return parts.join(' \\\n');
}

function generateAria2(dl, includeAll) {
  const parts = ['aria2c'];
  const headers = getRelevantHeaders(dl, includeAll);
  for (const h of headers) {
    parts.push("  --header='" + shellEsc(h[0] + ': ' + h[1]) + "'");
  }
  const ck = getCookieString(dl);
  if (ck) parts.push("  --header='" + shellEsc('Cookie: ' + ck) + "'");
  if (dl.filename && dl.filename !== 'download') {
    parts.push("  -o '" + shellEsc(dl.filename) + "'");
  }
  parts.push('  -x 16 -s 16 --file-allocation=none');
  parts.push("  '" + shellEsc(dl.url) + "'");
  return parts.join(' \\\n');
}

export { generateCurl, generateWget, generateAria2 };
