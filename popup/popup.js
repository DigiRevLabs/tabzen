import { classifyUrl } from '../shared/classifier.js';

const tabCountBadge = document.getElementById('tabCountBadge');
const groupBtn = document.getElementById('groupBtn');
const dedupeBtn = document.getElementById('dedupeBtn');
const ungroupBtn = document.getElementById('ungroupBtn');
const statusBar = document.getElementById('statusBar');
const searchInput = document.getElementById('searchInput');
const tabList = document.getElementById('tabList');
const sessionNameInput = document.getElementById('sessionNameInput');
const saveSessionBtn = document.getElementById('saveSessionBtn');
const sessionList = document.getElementById('sessionList');

let currentTabs = [];
let statusTimer = null;

function showStatus(message) {
  statusBar.textContent = message;
  statusBar.classList.remove('hidden');
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => {
    statusBar.classList.add('hidden');
  }, 2600);
}

async function refreshTabs() {
  currentTabs = await chrome.tabs.query({ currentWindow: true });
  tabCountBadge.textContent = `${currentTabs.length} ${currentTabs.length === 1 ? 'tab' : 'tabs'}`;
  renderTabList(searchInput.value);
}

function renderTabList(query = '') {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? currentTabs.filter(
        (t) =>
          (t.title || '').toLowerCase().includes(q) ||
          (t.url || '').toLowerCase().includes(q)
      )
    : currentTabs;

  tabList.replaceChildren();
  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No matching tabs.';
    tabList.appendChild(empty);
    return;
  }

  for (const tab of filtered.slice(0, 30)) {
    const li = document.createElement('li');
    li.className = 'list-item clickable';

    const title = document.createElement('span');
    title.className = 'item-title';
    title.textContent = tab.title || tab.url || 'Untitled tab';

    const cat = classifyUrl(tab.url);
    const meta = document.createElement('span');
    meta.className = 'item-meta';
    meta.textContent = cat.name;

    li.append(title, meta);
    li.addEventListener('click', async () => {
      await chrome.tabs.update(tab.id, { active: true });
      window.close();
    });
    tabList.appendChild(li);
  }
}

async function smartGroupTabs() {
  const tabs = await chrome.tabs.query({ currentWindow: true, pinned: false });
  if (tabs.length === 0) {
    showStatus('No unpinned tabs to group.');
    return;
  }

  const buckets = new Map();
  for (const tab of tabs) {
    const { name, color, isFallback } = classifyUrl(tab.url);
    if (!buckets.has(name)) {
      buckets.set(name, { name, color, isFallback: Boolean(isFallback), tabIds: [] });
    }
    buckets.get(name).tabIds.push(tab.id);
  }

  // Merge single-tab fallback domains into "Misc" to avoid 1-tab clutter
  const miscIds = [];
  const finalGroups = [];
  for (const bucket of buckets.values()) {
    if (bucket.isFallback && bucket.tabIds.length < 2) {
      miscIds.push(...bucket.tabIds);
    } else {
      finalGroups.push(bucket);
    }
  }
  if (miscIds.length >= 2) {
    finalGroups.push({ name: 'Misc', color: 'grey', tabIds: miscIds });
  }

  let groupCount = 0;
  for (const group of finalGroups) {
    const groupId = await chrome.tabs.group({ tabIds: group.tabIds });
    await chrome.tabGroups.update(groupId, {
      title: group.name,
      color: group.color,
      collapsed: false
    });
    groupCount += 1;
  }

  showStatus(`Organized into ${groupCount} ${groupCount === 1 ? 'group' : 'groups'}.`);
  await refreshTabs();
}

async function ungroupAllTabs() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const groupedIds = tabs.filter((t) => t.groupId !== chrome.tabGroups.TAB_GROUP_ID_NONE).map((t) => t.id);
  if (groupedIds.length === 0) {
    showStatus('No grouped tabs found.');
    return;
  }
  await chrome.tabs.ungroup(groupedIds);
  showStatus(`Ungrouped ${groupedIds.length} tabs.`);
  await refreshTabs();
}

async function closeDuplicateTabs() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const seen = new Set();
  const duplicateIds = [];

  for (const tab of tabs) {
    if (!tab.url) continue;
    const key = tab.url.replace(/#.*$/, '');
    if (seen.has(key)) {
      duplicateIds.push(tab.id);
    } else {
      seen.add(key);
    }
  }

  if (duplicateIds.length === 0) {
    showStatus('No duplicate tabs found.');
    return;
  }

  await chrome.tabs.remove(duplicateIds);
  showStatus(`Closed ${duplicateIds.length} duplicate ${duplicateIds.length === 1 ? 'tab' : 'tabs'}.`);
  await refreshTabs();
}

async function loadSessions() {
  const { sessions = [] } = await chrome.storage.local.get('sessions');
  renderSessions(sessions);
}

function renderSessions(sessions) {
  sessionList.replaceChildren();
  if (sessions.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty';
    empty.textContent = 'No saved sessions yet.';
    sessionList.appendChild(empty);
    return;
  }

  for (const session of sessions) {
    const li = document.createElement('li');
    li.className = 'list-item';

    const title = document.createElement('span');
    title.className = 'item-title';
    title.textContent = session.name;

    const meta = document.createElement('span');
    meta.className = 'item-meta';
    meta.textContent = `${session.urls.length}t`;

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const openBtn = document.createElement('button');
    openBtn.className = 'icon-btn';
    openBtn.textContent = 'Open';
    openBtn.addEventListener('click', async () => {
      await chrome.windows.create({ url: session.urls });
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.textContent = '×';
    delBtn.title = 'Delete session';
    delBtn.addEventListener('click', async () => {
      const { sessions: current = [] } = await chrome.storage.local.get('sessions');
      const next = current.filter((s) => s.id !== session.id);
      await chrome.storage.local.set({ sessions: next });
      renderSessions(next);
      showStatus(`Deleted "${session.name}".`);
    });

    actions.append(openBtn, delBtn);
    li.append(title, meta, actions);
    sessionList.appendChild(li);
  }
}

async function saveCurrentSession() {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const urls = tabs.map((t) => t.url).filter((u) => u && /^https?:\/\//.test(u));
  if (urls.length === 0) {
    showStatus('No web tabs to save.');
    return;
  }

  const rawName = sessionNameInput.value.trim();
  const name = rawName || `Session ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  const { sessions = [] } = await chrome.storage.local.get('sessions');
  const next = [{ id: crypto.randomUUID(), name, urls, savedAt: Date.now() }, ...sessions].slice(0, 20);
  await chrome.storage.local.set({ sessions: next });

  sessionNameInput.value = '';
  renderSessions(next);
  showStatus(`Saved "${name}" (${urls.length} tabs).`);
}

groupBtn.addEventListener('click', smartGroupTabs);
ungroupBtn.addEventListener('click', ungroupAllTabs);
dedupeBtn.addEventListener('click', closeDuplicateTabs);
saveSessionBtn.addEventListener('click', saveCurrentSession);
searchInput.addEventListener('input', (e) => renderTabList(e.target.value));
sessionNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveCurrentSession();
});

await Promise.all([refreshTabs(), loadSessions()]);

