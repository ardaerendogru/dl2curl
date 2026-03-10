let settings = {
  interceptMode: 'pause',
  includeAllHeaders: false
};

async function loadSettings() {
  try {
    const res = await chrome.storage.local.get('settings');
    if (res.settings) settings = { ...settings, ...res.settings };
  } catch (e) {
    console.error('[dl2curl] load settings error:', e);
  }
  return settings;
}

async function saveSettings(newSettings) {
  settings = { ...settings, ...newSettings };
  try {
    await chrome.storage.local.set({ settings });
  } catch (e) {
    console.error('[dl2curl] save settings error:', e);
  }
}

function getSettings() {
  return settings;
}

export { loadSettings, saveSettings, getSettings };
