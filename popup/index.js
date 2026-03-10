import { sendMsg, copyText } from './utils.js';
import { render, setIncludeAll, setAllDL, setCfg } from './render.js';

let allDL = [];
let cfg = {};

document.addEventListener('DOMContentLoaded', async function() {
  try {
    const d = await sendMsg({ action: 'getDownloads' });
    const s = await sendMsg({ action: 'getSettings' });
    allDL = (d && d.downloads) || [];
    cfg = (s && s.settings) || {};
    const includeAll = cfg.includeAllHeaders || false;

    setAllDL(allDL);
    setCfg(cfg);
    setIncludeAll(includeAll);

    document.getElementById('opt-intercept').value = cfg.interceptMode || 'pause';
    document.getElementById('opt-allheaders').checked = includeAll;

    render();
    bindEvents();
  } catch (e) {
    console.error('Init error:', e);
    document.getElementById('list').innerHTML =
      '<div class="empty"><p>Error loading. Check console.</p></div>';
  }
});

function bindEvents() {
  document.getElementById('btn-settings').addEventListener('click', function() {
    document.getElementById('settings-panel').classList.toggle('hidden');
  });

  document.getElementById('btn-clear').addEventListener('click', async function() {
    await sendMsg({ action: 'clearAll' });
    allDL = [];
    setAllDL(allDL);
    render();
  });

  document.getElementById('opt-intercept').addEventListener('change', function(e) {
    cfg.interceptMode = e.target.value;
    setCfg(cfg);
    sendMsg({ action: 'saveSettings', settings: cfg });
  });

  document.getElementById('opt-allheaders').addEventListener('change', function(e) {
    const includeAll = e.target.checked;
    cfg.includeAllHeaders = includeAll;
    setIncludeAll(includeAll);
    setCfg(cfg);
    sendMsg({ action: 'saveSettings', settings: cfg });
    render();
  });

  window.addEventListener('quickcopy', function(e) {
    copyText(e.detail.cmd);
    showToast();
  });

  window.addEventListener('copycmd', function(e) {
    copyText(e.detail.text);
    const btn = e.detail.button;
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(function() {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 1200);
  });

  window.addEventListener('removeentry', async function(e) {
    const id = e.detail.id;
    await sendMsg({ action: 'removeEntry', id: id });
    allDL = allDL.filter(function(d) { return d.id !== id; });
    setAllDL(allDL);
    render();
  });

  window.addEventListener('resumedownload', async function(e) {
    const id = e.detail.id;
    await sendMsg({ action: 'resumeDownload', id: id });
    const dl = allDL.find(function(d) { return d.id === id; });
    if (dl) dl.paused = false;
    setAllDL(allDL);
    render();
  });

  window.addEventListener('canceldownload', async function(e) {
    const id = e.detail.id;
    await sendMsg({ action: 'cancelDownload', id: id });
    const dl = allDL.find(function(d) { return d.id === id; });
    if (dl) dl.paused = false;
    setAllDL(allDL);
    render();
  });
}

let toastTimer = null;
function showToast() {
  const t = document.getElementById('toast');
  t.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    t.classList.add('hidden');
  }, 1000);
}
