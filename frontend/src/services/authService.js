import { apiUrl } from './apiClient.js';
import { getSessionToken, storeSessionToken } from './session.js';

async function request(path, options = {}, token = getSessionToken()) {
  const response = await fetch(apiUrl(path), {
    ...options,
    headers: {
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || 'Tidak dapat terhubung ke layanan login');
    error.status = response.status;
    error.errors = result?.errors || [];
    throw error;
  }
  return result.data;
}

export const authService = {
  hasSession: () => Boolean(getSessionToken()),

  async login(credentials) {
    const data = await request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }, null);
    storeSessionToken(data.token);
    return data.user;
  },

  async requestPasswordReset(identifier) {
    return request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }, null);
  },

  async signup(credentials) {
    return request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }, null);
  },

  async restore() {
    const token = getSessionToken();
    if (!token) return null;
    try {
      const data = await request('/auth/me', {}, token);
      return data.user;
    } catch {
      storeSessionToken(null);
      return null;
    }
  },

  async logout() {
    const token = getSessionToken();
    storeSessionToken(null);
    if (token) await request('/auth/logout', { method: 'POST' }, token).catch(() => {});
  },
};
