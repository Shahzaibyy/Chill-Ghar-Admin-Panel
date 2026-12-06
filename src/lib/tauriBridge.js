import { invoke } from '@tauri-apps/api/core';

const LOCAL_KEY = 'cg.admin.state.v1';

export const isTauri = () =>
  typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__);

export async function loadAdminState() {
  if (isTauri()) {
    try {
      const raw = await invoke('load_admin_state');
      if (raw && raw.trim()) return JSON.parse(raw);
      return null;
    } catch (err) {
      console.warn('Tauri load_admin_state failed, falling back to localStorage:', err);
    }
  }
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveAdminState(state) {
  const payload = JSON.stringify(state);
  if (isTauri()) {
    try {
      await invoke('save_admin_state', { payload });
      return;
    } catch (err) {
      console.warn('Tauri save_admin_state failed, falling back to localStorage:', err);
    }
  }
  try {
    localStorage.setItem(LOCAL_KEY, payload);
  } catch {
    // ignore quota errors
  }
}

export async function exportReportFile(filename, content) {
  if (isTauri()) {
    const path = await invoke('export_report', { filename, content });
    return { mode: 'tauri', path };
  }
  const isCsv = filename.toLowerCase().endsWith('.csv');
  const mime = isCsv ? 'text/csv;charset=utf-8;' : 'application/json;charset=utf-8;';
  const data = isCsv ? `\uFEFF${content}` : content;
  const blob = new Blob([data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { mode: 'browser', path: filename };
}

export async function exportExcelFile(filename, uint8Array) {
  const blob = new Blob([uint8Array], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { mode: isTauri() ? 'tauri-webview' : 'browser', path: filename };
}

export async function fetchSystemInfo() {
  if (isTauri()) {
    try {
      return await invoke('get_system_info');
    } catch {
      // fallback below
    }
  }
  return {
    appName: 'Chill Ghar Admin (Web Preview)',
    version: '1.0.0',
    os: navigator.platform || 'browser',
    arch: 'web',
    dataDir: 'Browser localStorage (cg.admin.state.v1)',
  };
}
