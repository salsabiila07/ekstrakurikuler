import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import { loadCollection, saveCollection } from '../services/stateStore.js';
import { requireAuth } from '../middleware/auth.js';

const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  process.env.SESSION_SECRET ||
  (!process.env.VERCEL ? 'sim-ekskul-dev-secret' : '');
if (!AUTH_SECRET) throw new Error('AUTH_SECRET wajib diatur untuk deployment Vercel.');

function toBase64Url(value) {
  return Buffer.from(value, 'utf8').toString('base64url');
}

function signAuthToken(user, ttlSeconds = 60 * 60 * 24) {
  const payload = toBase64Url(
    JSON.stringify({
      user,
      exp: Math.floor(Date.now() / 1000) + ttlSeconds,
    })
  );
  const sig = createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

const defaultAccounts =
  process.env.NODE_ENV === 'development' || process.env.DEMO_AUTH === 'true'
    ? [
        {
          id: 'demo-admin',
          name: 'Admin Demo',
          username: 'admin',
          email: 'admin@giriharjo.sch.id',
          password: 'admin123',
          role: 'admin',
          status: 'active',
        },
        {
          id: 'demo-coach',
          name: 'Pembina Demo',
          username: 'pembina',
          email: 'pembina@giriharjo.sch.id',
          password: 'pembina123',
          role: 'coach',
          status: 'active',
        },
        {
          id: 'demo-student',
          name: 'Siswa Demo',
          username: 'siswa',
          email: 'siswa@giriharjo.sch.id',
          password: 'siswa123',
          role: 'student',
          status: 'active',
        },
        {
          id: 'demo-principal',
          name: 'Kepala Sekolah Demo',
          username: 'kepala',
          email: 'kepala@giriharjo.sch.id',
          password: 'kepala123',
          role: 'principal',
          status: 'active',
        },
      ]
    : [];

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const [salt, expectedHex] = storedHash.split(':');
  if (!salt || !/^[a-f0-9]{128}$/i.test(expectedHex || '')) return false;
  const expected = Buffer.from(expectedHex, 'hex');
  const actual = scryptSync(password, salt, expected.length);
  return timingSafeEqual(actual, expected);
}

const seededDefaultAccounts = defaultAccounts.map(({ password, ...account }) => ({
  ...account,
  passwordHash: hashPassword(password),
}));

async function getAccountsCollection() {
  const loaded = await loadCollection('accounts', seededDefaultAccounts);
  const current = Array.isArray(loaded) ? [...loaded] : [...seededDefaultAccounts];

  if (process.env.DEMO_AUTH === 'true') {
    for (const demo of seededDefaultAccounts) {
      const exists = current.some(
        (acc) => acc.username === demo.username || acc.email === demo.email
      );
      if (!exists) {
        current.push({ ...demo });
      }
    }
  }

  return current;
}

function normalizeAuthPath(rawPathname) {
  const trimmed = rawPathname.replace(/\/+$/, '') || '/';
  if (trimmed === '/auth' || trimmed.startsWith('/auth/')) {
    return `/api${trimmed}`;
  }
  if (trimmed === '/api/v1/auth' || trimmed.startsWith('/api/v1/auth/')) {
    return trimmed.replace(/^\/api\/v1\//, '/api/');
  }
  return trimmed;
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 8192) throw new Error('Ukuran permintaan terlalu besar');
  }
  return JSON.parse(body || '{}');
}

export async function authRouter(request, response) {
  const rawPath = new URL(request.url, 'http://localhost').pathname;
  const path = normalizeAuthPath(rawPath);

  if (path === '/api/auth/signup' && request.method === 'POST') {
    let body;
    try {
      body = await readBody(request);
    } catch {
      sendJson(response, 400, { success: false, message: 'Permintaan tidak valid', errors: [] });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmation =
      typeof body.passwordConfirmation === 'string' ? body.passwordConfirmation : '';
    const errors = [];
    if (name.length < 2 || name.length > 80) {
      errors.push({ field: 'name', message: 'Nama harus berisi 2–80 karakter.' });
    }
    if (username.length < 3) {
      errors.push({ field: 'username', message: 'Username atau email minimal 3 karakter.' });
    }
    if (password.length < 8) {
      errors.push({ field: 'password', message: 'Kata sandi minimal 8 karakter.' });
    }
    if (password !== confirmation) {
      errors.push({ field: 'passwordConfirmation', message: 'Konfirmasi kata sandi tidak sama.' });
    }
    if (errors.length) {
      sendJson(response, 400, {
        success: false,
        message: 'Periksa data pendaftaran Anda',
        errors,
      });
      return;
    }

    const accounts = await getAccountsCollection();
    const exists = accounts.some(
      (candidate) => candidate.username === username || candidate.email === username
    );
    if (exists) {
      sendJson(response, 409, {
        success: false,
        message: 'Username atau email sudah terdaftar',
        errors: [{ field: 'username', message: 'Gunakan username atau email lain.' }],
      });
      return;
    }

    const account = {
      id: randomUUID(),
      name,
      username,
      email: username.includes('@') ? username : `${username}@giriharjo.sch.id`,
      passwordHash: hashPassword(password),
      role: 'student',
      status: 'active',
    };
    accounts.push(account);
    await saveCollection('accounts', accounts);
    sendJson(response, 201, {
      success: true,
      message: 'Akun berhasil dibuat. Silakan masuk.',
      data: { username: account.username },
    });
    return;
  }

  if (path === '/api/auth/login' && request.method === 'POST') {
    let credentials;
    try {
      credentials = await readBody(request);
    } catch {
      sendJson(response, 400, { success: false, message: 'Permintaan tidak valid', errors: [] });
      return;
    }

    const username =
      typeof credentials.username === 'string' ? credentials.username.trim().toLowerCase() : '';
    const password = typeof credentials.password === 'string' ? credentials.password : '';
    if (!username || !password) {
      sendJson(response, 400, { success: false, message: 'Wajib mengisi data.', errors: [] });
      return;
    }

    const accounts = await getAccountsCollection();
    const account = accounts.find(
      (candidate) => candidate.username === username || candidate.email === username
    );
    if (!account || account.status !== 'active') {
      sendJson(response, 401, { success: false, message: 'Akun tidak ditemukan.', errors: [] });
      return;
    }
    if (!verifyPassword(password, account.passwordHash)) {
      sendJson(response, 401, { success: false, message: 'Password salah.', errors: [] });
      return;
    }

    const user = {
      id: account.id,
      name: account.name,
      username: account.username,
      role: account.role,
    };
    const token = signAuthToken(user);
    sendJson(response, 200, { success: true, message: 'Berhasil masuk', data: { user, token } });
    return;
  }

  if (path === '/api/auth/forgot-password' && request.method === 'POST') {
    let body;
    try {
      body = await readBody(request);
    } catch {
      sendJson(response, 400, { success: false, message: 'Permintaan tidak valid', errors: [] });
      return;
    }

    const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
    if (!identifier) {
      sendJson(response, 400, {
        success: false,
        message: 'Nama pengguna atau email wajib diisi',
        errors: [],
      });
      return;
    }

    sendJson(response, 200, {
      success: true,
      message: 'Jika akun terdaftar, instruksi reset akan dikirim.',
      data: null,
    });
    return;
  }

  if (path === '/api/auth/me' && request.method === 'GET') {
    const auth = requireAuth(request, response);
    if (auth) {
      sendJson(response, 200, { success: true, message: 'Sesi aktif', data: { user: auth.user } });
    }
    return;
  }

  if (path === '/api/auth/logout' && request.method === 'POST') {
    const auth = requireAuth(request, response);
    if (!auth) return;
    sendJson(response, 200, { success: true, message: 'Berhasil keluar', data: null });
    return;
  }

  sendJson(response, 404, { success: false, message: 'Rute tidak ditemukan', errors: [] });
}