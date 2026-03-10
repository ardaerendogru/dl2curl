import { escHtml, escAttr, formatSize } from './utils.js';
import { generateCurl, generateWget, generateAria2 } from './commands.js';

let includeAll = false;
let allDL = [];
let cfg = {};

function setIncludeAll(val) {
  includeAll = val;
}

function setAllDL(val) {
  allDL = val;
}

function setCfg(val) {
  cfg = val;
}

function render() {
  const el = document.getElementById('list');

  if (!allDL.length) {
    el.innerHTML =
      '<div class="empty">' +
      '<p>No downloads captured yet.</p>' +
      '<p class="hint">Start any download and it will appear here with<br>' +
      'ready-to-paste curl / wget / aria2c commands.</p>' +
      '</div>';
    return;
  }

  let html = '';
  for (let i = 0; i < allDL.length; i++) {
    const dl = allDL[i];
    const t = new Date(dl.timestamp).toLocaleTimeString();
    const sz = dl.fileSize ? formatSize(dl.fileSize) : '';

    html += '<div class="dl-entry" data-idx="' + i + '">';
    html += '<div class="dl-head" tabindex="0" role="button" aria-expanded="false">';
    html += '<span class="expand-arrow" aria-hidden="true">▶</span>';
    html += '<div class="dl-info">';
    html += '<div class="dl-name" title="' + escAttr(dl.filename) + '">' + escHtml(dl.filename) + '</div>';
    html += '<div class="dl-url" title="' + escAttr(dl.url) + '">' + escHtml(dl.url) + '</div>';
    html += '<div class="dl-meta">';
    html += '<span>' + t + '</span>';
    if (sz) html += '<span>' + sz + '</span>';
    if (dl.mime) html += '<span>' + escHtml(dl.mime) + '</span>';
    html += '</div></div>';
    html += '<div class="dl-btns">';
    html += '<button class="qc btn-qc" data-tool="curl" data-idx="' + i + '" aria-label="Copy curl command">curl</button>';
    html += '<button class="qc btn-qc" data-tool="wget" data-idx="' + i + '" aria-label="Copy wget command">wget</button>';
    html += '<button class="qc btn-qc" data-tool="aria2" data-idx="' + i + '" aria-label="Copy aria2c command">aria2</button>';
    html += '<button class="rm btn-rm" data-id="' + dl.id + '" title="Remove" aria-label="Remove entry">✕</button>';
    html += '</div></div>';

    if (dl.paused) {
      html += '<div class="paused-bar">';
      html += '<button class="btn-resume" data-id="' + dl.id + '">▶ Resume in browser</button>';
      html += '<button class="btn-cancel" data-id="' + dl.id + '">✕ Cancel</button>';
      html += '</div>';
    }

    html += '<div class="dl-body">';
    html += makeCmdBlock('curl', generateCurl(dl, includeAll), i);
    html += makeCmdBlock('wget', generateWget(dl, includeAll), i);
    html += makeCmdBlock('aria2c', generateAria2(dl, includeAll), i);
    html += '</div>';
    html += '</div>';
  }

  el.innerHTML = html;
  attachListeners(el);
}

function makeCmdBlock(label, cmd, idx) {
  const key = idx + '-' + label;
  return '<div class="cmd-section">' +
    '<div class="cmd-label">' +
    '<span>' + label + '</span>' +
    '<button class="btn-copy" data-key="' + key + '">Copy</button>' +
    '</div>' +
    '<div class="cmd-box" id="box-' + key + '">' + escHtml(cmd) + '</div>' +
    '</div>';
}

function attachListeners(el) {
  el.querySelectorAll('.dl-head').forEach(h => {
    h.addEventListener('click', function(e) {
      if (e.target.closest('.dl-btns')) return;
      toggleEntry(this);
    });
    h.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!e.target.closest('.dl-btns')) {
          toggleEntry(this);
        }
      }
    });
  });

  el.querySelectorAll('.btn-qc').forEach(b => {
    b.addEventListener('click', function(e) {
      e.stopPropagation();
      const idx = parseInt(this.getAttribute('data-idx'));
      const tool = this.getAttribute('data-tool');
      const dl = allDL[idx];
      let cmd;
      if (tool === 'curl') cmd = generateCurl(dl, includeAll);
      else if (tool === 'wget') cmd = generateWget(dl, includeAll);
      else cmd = generateAria2(dl, includeAll);
      
      window.dispatchEvent(new CustomEvent('quickcopy', {
        detail: { idx, tool, cmd }
      }));
    });
  });

  el.querySelectorAll('.btn-copy').forEach(b => {
    b.addEventListener('click', function(e) {
      e.stopPropagation();
      const key = this.getAttribute('data-key');
      const box = document.getElementById('box-' + key);
      
      window.dispatchEvent(new CustomEvent('copycmd', {
        detail: { text: box.textContent, button: this, key }
      }));
    });
  });

  el.querySelectorAll('.btn-rm').forEach(b => {
    b.addEventListener('click', function(e) {
      e.stopPropagation();
      const id = parseInt(this.getAttribute('data-id'));
      window.dispatchEvent(new CustomEvent('removeentry', {
        detail: { id }
      }));
    });
  });

  el.querySelectorAll('.btn-resume').forEach(b => {
    b.addEventListener('click', function() {
      const id = parseInt(this.getAttribute('data-id'));
      window.dispatchEvent(new CustomEvent('resumedownload', {
        detail: { id }
      }));
    });
  });

  el.querySelectorAll('.btn-cancel').forEach(b => {
    b.addEventListener('click', function() {
      const id = parseInt(this.getAttribute('data-id'));
      window.dispatchEvent(new CustomEvent('canceldownload', {
        detail: { id }
      }));
    });
  });
}

function toggleEntry(headEl) {
  const entry = headEl.closest('.dl-entry');
  const isOpen = entry.classList.toggle('open');
  headEl.setAttribute('aria-expanded', isOpen);
  const body = entry.querySelector('.dl-body');
  if (body) body.setAttribute('aria-hidden', !isOpen);
}

export { render, setIncludeAll, setAllDL, setCfg };
