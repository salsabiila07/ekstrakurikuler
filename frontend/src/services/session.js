const SESSION_KEY = 'sim-ekskul-session';

export function getSessionToken() {
  return localStorage.getItem(SESSION_KEY);
}

export function storeSessionToken(token) {
  if (token) localStorage.setItem(SESSION_KEY, token);
  else localStorage.removeItem(SESSION_KEY);
}
