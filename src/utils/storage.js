const STORAGE_KEY = 'uit_sql_master_progress_v1';
const PREF_KEY = 'uit_sql_master_prefs_v1';

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveProgress(progressObj) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progressObj));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREF_KEY);
    return raw
      ? JSON.parse(raw)
      : {
          theme: 'dark',
          sidebarOpen: true,
          lastQuestionId: 'SEL_101_31',
        };
  } catch {
    return { theme: 'dark', sidebarOpen: true, lastQuestionId: 'SEL_101_31' };
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore
  }
}

export function exportProgressJson(progress) {
  const payload = {
    app: 'UIT SQL Master',
    exportedAt: new Date().toISOString(),
    progress,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `uit-sql-progress-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
