// ============================================================
// LEADPRO INTERNAL CRM - CENTRALIZED API CLIENT & CONNECTION MANAGER
// ============================================================

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
export const API_URL = API_BASE; // Backwards compatibility alias

const TOKEN_STORAGE_KEY = 'leadpro_auth_token';

export function getStoredAuthToken() {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAuthToken(token) {
  if (typeof window === 'undefined') return;
  try {
    if (token) window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    else window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function clearStoredAuthToken() {
  setStoredAuthToken('');
}

/**
 * Low-level fetch wrapper returning raw Response with Bearer token fallback,
 * 30s timeout, and 1 automatic retry on transient GET failures.
 */
export async function authFetch(endpoint, options = {}) {
  const { headers = {}, body, timeout = 30000, ...rest } = options;
  const method = String(rest.method || 'GET').toUpperCase();

  const authHeaders = { ...headers };
  const token = getStoredAuthToken();
  if (token && !authHeaders['Authorization'] && !authHeaders['authorization']) {
    authHeaders['Authorization'] = `Bearer ${token}`;
  }
  if (body && !(body instanceof FormData) && !authHeaders['Content-Type']) {
    authHeaders['Content-Type'] = 'application/json';
  }

  const fullUrl = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const maxAttempts = method === 'GET' ? 2 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(fullUrl, {
        ...rest,
        method,
        headers: authHeaders,
        credentials: 'include',
        body: body && typeof body === 'object' && !(body instanceof FormData) ? JSON.stringify(body) : body,
        signal: controller.signal
      });
      clearTimeout(timer);

      if (attempt < maxAttempts && [502, 503, 504].includes(response.status)) {
        await new Promise(r => setTimeout(r, 1200));
        continue;
      }
      return response;
    } catch (networkError) {
      clearTimeout(timer);
      if (attempt < maxAttempts) {
        await new Promise(r => setTimeout(r, 1200));
        continue;
      }
      throw networkError;
    }
  }
}

/**
 * High-level JSON API client that parses response and throws structured Errors.
 */
export async function apiClient(endpoint, options = {}) {
  const timeout = options.timeout ?? 30000;
  let response;
  try {
    response = await authFetch(endpoint, options);
  } catch (networkError) {
    const isTimeout = networkError?.name === 'AbortError';
    const err = new Error(
      isTimeout
        ? `Request timed out after ${timeout / 1000}s while contacting ${API_BASE}. Backend may be waking up.`
        : `Cannot connect to LeadPro backend at ${API_BASE}. Please try again in a few seconds.`
    );
    err.isNetworkError = true;
    err.isTimeout = isTimeout;
    err.endpoint = endpoint;
    err.apiUrl = API_BASE;
    throw err;
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const errorMsg = data.error || data.message || `API Error ${response.status} (${response.statusText})`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    err.endpoint = endpoint;
    err.isAuthError = response.status === 401;
    err.isForbidden = response.status === 403;
    throw err;
  }

  return data;
}

/**
 * Health check to verify live backend status
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch(`${API_BASE}/api/health`, {
      cache: 'no-store',
      signal: controller.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: true, url: API_BASE, data };
    }
    return { ok: false, url: API_BASE, status: res.status, error: `Health check returned HTTP ${res.status}` };
  } catch {
    return { ok: false, url: API_BASE, status: 0, error: `Backend waking up or offline at ${API_BASE}` };
  }
}

/**
 * Resolves backend-hosted /api/public/media/:id URLs against API_BASE while
 * leaving absolute HTTP(S) URLs and local public assets untouched.
 */
export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('/api/')) return `${API_BASE}${url}`;
  return url;
}
