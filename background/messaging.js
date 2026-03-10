import { getDownloads, removeDownload, clearDownloads, saveDownloads, findDownload } from './downloads.js';
import { getSettings, saveSettings } from './settings.js';

function updateBadge() {
  const downloads = getDownloads();
  const paused = downloads.filter(d => d.paused).length;
  if (paused > 0) {
    chrome.action.setBadgeText({ text: String(paused) });
    chrome.action.setBadgeBackgroundColor({ color: '#f38ba8' });
  } else if (downloads.length > 0) {
    chrome.action.setBadgeText({ text: String(downloads.length) });
    chrome.action.setBadgeBackgroundColor({ color: '#89b4fa' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

async function handleMessage(msg) {
  switch (msg.action) {
    case 'getDownloads':
      return { downloads: getDownloads() };

    case 'getSettings':
      return { settings: getSettings() };

    case 'saveSettings':
      await saveSettings(msg.settings);
      return { ok: true };

    case 'clearAll':
      clearDownloads();
      await saveDownloads();
      updateBadge();
      return { ok: true };

    case 'removeEntry':
      removeDownload(msg.id);
      await saveDownloads();
      updateBadge();
      return { ok: true };

    case 'resumeDownload':
      try {
        await chrome.downloads.resume(msg.id);
      } catch (e) {
        console.warn('[dl2curl] resume failed:', e);
      }
      {
        const dl = findDownload(msg.id);
        if (dl) dl.paused = false;
        await saveDownloads();
        updateBadge();
      }
      return { ok: true };

    case 'cancelDownload':
      try {
        await chrome.downloads.cancel(msg.id);
      } catch (e) {
        console.warn('[dl2curl] cancel failed:', e);
      }
      {
        const dl = findDownload(msg.id);
        if (dl) dl.paused = false;
        await saveDownloads();
        updateBadge();
      }
      return { ok: true };

    default:
      return { error: 'unknown action' };
  }
}

export { handleMessage, updateBadge };
