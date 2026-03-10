import { cacheHeaders, cacheBody, getHeaders, getBody, transferCache } from './cache.js';
import { loadDownloads, saveDownloads, addDownload, extractFilename, getDownloads } from './downloads.js';
import { loadSettings, getSettings } from './settings.js';
import { handleMessage, updateBadge } from './messaging.js';

async function boot() {
  try {
    await loadDownloads();
    await loadSettings();
    updateBadge();
  } catch (e) {
    console.error('[dl2curl] boot error:', e);
  }
}

boot();
chrome.runtime.onStartup.addListener(boot);
chrome.runtime.onInstalled.addListener(boot);

chrome.webRequest.onSendHeaders.addListener(
  (details) => {
    cacheHeaders(details.url, {
      headers: details.requestHeaders || [],
      method: details.method
    });
  },
  { urls: ['<all_urls>'] },
  ['requestHeaders', 'extraHeaders']
);

chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    if (details.requestBody) {
      cacheBody(details.url, { body: details.requestBody });
    }
  },
  { urls: ['<all_urls>'] },
  ['requestBody']
);

chrome.webRequest.onBeforeRedirect.addListener(
  (details) => {
    transferCache(details.url, details.redirectUrl);
  },
  { urls: ['<all_urls>'] }
);

chrome.downloads.onCreated.addListener(async (item) => {
  if (!item.url || /^(blob|data|chrome|about|javascript):/.test(item.url)) return;

  const url = item.finalUrl || item.url;
  const cached = getHeaders(url) || getHeaders(item.url);
  const body = getBody(url) || getBody(item.url);

  let cookies = [];
  try {
    cookies = await chrome.cookies.getAll({ url: item.url });
  } catch (e) {
    console.warn('[dl2curl] cookie fetch failed:', e);
  }

  const entry = {
    id: item.id,
    url: item.url,
    finalUrl: url,
    filename: extractFilename(item),
    fileSize: item.fileSize > 0 ? item.fileSize : null,
    mime: item.mime || '',
    method: cached ? cached.method : 'GET',
    headers: cached ? cached.headers : [],
    requestBody: body ? body.body : null,
    cookies: cookies.map(c => ({ name: c.name, value: c.value })),
    referrer: item.referrer || '',
    timestamp: Date.now(),
    paused: false
  };

  addDownload(entry);

  const settings = getSettings();
  if (settings.interceptMode === 'pause') {
    try {
      await chrome.downloads.pause(item.id);
      entry.paused = true;
    } catch (e) {
      console.warn('[dl2curl] pause failed:', e);
    }
  }

  await saveDownloads();
  updateBadge();
});

chrome.downloads.onChanged.addListener(async (delta) => {
  if (!delta.filename) return;
  const dl = getDownloads().find(d => d.id === delta.id);
  if (!dl) return;
  const parts = (delta.filename.current || '').replace(/\\/g, '/').split('/');
  const name = parts[parts.length - 1];
  if (name) {
    dl.filename = name;
    await saveDownloads();
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  handleMessage(msg)
    .then(sendResponse)
    .catch(e => {
      console.error('[dl2curl] message error:', e);
      sendResponse({ error: e.message });
    });
  return true;
});
