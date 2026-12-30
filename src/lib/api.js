const REMOTE_API_BASE_URL = 'https://chillghar-be-1.onrender.com/api/v1';
const AUTH_STORAGE_KEY = 'chillghar_admin_auth_v1';

export class ApiError extends Error {
  constructor(status, code, message, retryAfterSeconds = null) {
    super(message || code || `Request failed (${status})`);
    this.name = 'ApiError';
    this.status = status;
    this.code = code || 'unknown_error';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

let apiBaseUrl = REMOTE_API_BASE_URL;
let refreshPromise = null;
const authListeners = new Set();

export function setApiBaseUrl(url) {
  const clean = (url || '').trim().replace(/\/+$/, '');
  apiBaseUrl = clean || REMOTE_API_BASE_URL;
}

export function getApiBaseUrl() {
  return apiBaseUrl;
}

function isBrowserProxyNeeded(baseUrl) {
  if (typeof window === 'undefined') return false;
  if (window.__TAURI_INTERNALS__) return false;
  return baseUrl === REMOTE_API_BASE_URL;
}

function buildApiUrl(path) {
  const effectiveBase = isBrowserProxyNeeded(apiBaseUrl) ? '/api/v1' : apiBaseUrl;
  const raw = `${effectiveBase}${path}`;
  return raw.startsWith('/') && typeof window !== 'undefined'
    ? new URL(raw, window.location.origin)
    : new URL(raw);
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.access_token || !parsed?.refresh_token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setStoredSession(session) {
  if (!session) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } else {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  }
  authListeners.forEach((fn) => fn(session));
}

export function subscribeAuth(listener) {
  authListeners.add(listener);
  return () => authListeners.delete(listener);
}

function normalizeSession(data, email) {
  return {
    ...data,
    email: email || getStoredSession()?.email || null,
    expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
  };
}

async function parseResponse(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new ApiError(res.status, 'invalid_json', text.slice(0, 200));
  }
  if (!res.ok) {
    const err = json?.error || {};
    throw new ApiError(
      res.status,
      err.code || `http_${res.status}`,
      err.message || res.statusText || 'Request failed',
      err.retry_after_seconds ?? null
    );
  }
  return Object.prototype.hasOwnProperty.call(json, 'data') ? json.data : json;
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  const current = getStoredSession();
  if (!current?.refresh_token) {
    setStoredSession(null);
    return null;
  }

  refreshPromise = (async () => {
    try {
      const res = await fetch(buildApiUrl('/auth/refresh').toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: current.refresh_token }),
      });
      const data = await parseResponse(res);
      const nextSession = normalizeSession(data, current.email);
      setStoredSession(nextSession);
      return nextSession;
    } catch {
      setStoredSession(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, auth = false, lang, query } = options;
  const url = buildApiUrl(path);

  if (lang) url.searchParams.set('lang', lang);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });
  }

  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const session = auth ? getStoredSession() : null;
  if (auth && !session?.access_token) {
    throw new ApiError(401, 'not_authenticated', 'Please sign in as admin staff first.');
  }
  if (auth && session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }

  const res = await fetch(url.toString(), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth) {
    const refreshed = await refreshAccessToken();
    if (refreshed?.access_token) {
      const retryHeaders = { ...headers, Authorization: `Bearer ${refreshed.access_token}` };
      const retryRes = await fetch(url.toString(), {
        method,
        headers: retryHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return parseResponse(retryRes);
    }
    throw new ApiError(401, 'session_expired', 'Admin session expired. Please sign in again.');
  }

  return parseResponse(res);
}

// ---------- Auth Endpoints ----------

export async function adminLogin(email, password) {
  const data = await apiRequest('/auth/admin/login', {
    method: 'POST',
    body: { email, password },
  });
  const session = normalizeSession(data, email);
  setStoredSession(session);
  return session;
}

export async function adminLogout() {
  const session = getStoredSession();
  try {
    if (session?.refresh_token) {
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: { refresh_token: session.refresh_token },
      });
    }
  } finally {
    setStoredSession(null);
  }
}

// ---------- Catalogue Endpoints (Public) ----------

export function getCategories(lang = 'en') {
  return apiRequest('/catalog/categories', { lang });
}

export function getServices(category, lang = 'en') {
  return apiRequest('/catalog/services', {
    lang,
    query: category ? { category } : undefined,
  });
}

export function getServiceDetail(slug, lang = 'en') {
  return apiRequest(`/catalog/services/${encodeURIComponent(slug)}`, { lang });
}

export function getCities(lang = 'en') {
  return apiRequest('/cities', { lang });
}

// ---------- Admin Partner Endpoints (Authenticated) ----------

export function listAdminPartners({ status = 'submitted', limit = 20, cursor } = {}) {
  return apiRequest('/admin/partners', {
    auth: true,
    query: { status, limit, cursor },
  });
}

export function getAdminPartnerDetail(id) {
  return apiRequest(`/admin/partners/${encodeURIComponent(id)}`, {
    auth: true,
  });
}

export function approveAdminPartner(id) {
  return apiRequest(`/admin/partners/${encodeURIComponent(id)}/approve`, {
    method: 'POST',
    auth: true,
  });
}

export function rejectAdminPartner(id, reason) {
  return apiRequest(`/admin/partners/${encodeURIComponent(id)}/reject`, {
    method: 'POST',
    auth: true,
    body: { reason },
  });
}
