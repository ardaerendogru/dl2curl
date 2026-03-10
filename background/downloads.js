let downloads = [];

async function loadDownloads() {
  try {
    const res = await chrome.storage.local.get('downloads');
    if (res.downloads) downloads = res.downloads;
  } catch (e) {
    console.error('[dl2curl] load downloads error:', e);
  }
  return downloads;
}

async function saveDownloads() {
  try {
    await chrome.storage.local.set({ downloads });
  } catch (e) {
    console.error('[dl2curl] save downloads error:', e);
  }
}

function addDownload(entry) {
  downloads.unshift(entry);
  if (downloads.length > 100) {
    downloads = downloads.slice(0, 100);
  }
}

function getDownloads() {
  return downloads;
}

function findDownload(id) {
  return downloads.find(d => d.id === id);
}

function removeDownload(id) {
  downloads = downloads.filter(d => d.id !== id);
}

function clearDownloads() {
  downloads = [];
}

function extractFilename(item) {
  if (item.filename) {
    const parts = item.filename.replace(/\\/g, '/').split('/');
    const name = parts[parts.length - 1];
    if (name) return name;
  }
  try {
    const u = new URL(item.finalUrl || item.url);
    const parts = u.pathname.split('/');
    const last = parts[parts.length - 1];
    if (last) return decodeURIComponent(last);
  } catch (e) {}
  return 'download';
}

export {
  loadDownloads,
  saveDownloads,
  addDownload,
  getDownloads,
  findDownload,
  removeDownload,
  clearDownloads,
  extractFilename
};
