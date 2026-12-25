chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    const existing = await chrome.storage.local.get('sessions');
    if (!existing.sessions) {
      await chrome.storage.local.set({ sessions: [] });
    }
  }
});

