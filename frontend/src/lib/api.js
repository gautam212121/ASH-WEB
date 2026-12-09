// ============================================================
// LEADPRO SAAS - CENTRALIZED API CLIENT & CONNECTION MANAGER
// ============================================================

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
export const API_URL = API_BASE; // Backwards compatibility alias

/**
 * Robust fetch wrapper that guarantees consistent error reporting
 * across all frontend modules.
 */
export async function apiClient(endpoint, options = {}) {
  const { headers = {}, body, timeout = 10000, ...rest } = options;

  const authHeaders = {
    ...headers
  };

  // Set JSON content-type only when body is provided
  if (body && !authHeaders['Content-Type']) {
    authHeaders['Content-Type'] = 'application/json';
  }

  // AbortController for timeout
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  const fullUrl = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  let response;
  try {
    response = await fetch(fullUrl, {
      ...rest,
      headers: authHeaders,
      credentials: 'include',
      body: body && typeof body === 'object' && !(body instanceof FormData) ? JSON.stringify(body) : body,
      signal: controller.signal
    });
  } catch (networkError) {
    clearTimeout(timer);
    const isTimeout = networkError.name === 'AbortError';
    const err = new Error(
      isTimeout
        ? `Request timed out after ${timeout / 1000}s while contacting ${API_BASE}. Backend may be under heavy load.`
        : `Cannot connect to LeadPro backend at ${API_BASE}. Please ensure the backend server is running (e.g. "npm start" on port 5001).`
    );
    err.isNetworkError = true;
    err.isTimeout = isTimeout;
    err.endpoint = endpoint;
    err.apiUrl = API_BASE;
    throw err;
  } finally {
    clearTimeout(timer);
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
    const timer = setTimeout(() => controller.abort(), 4000);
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
  } catch (err) {
    return { ok: false, url: API_BASE, status: 0, error: `Backend offline at ${API_BASE}` };
  }
}
