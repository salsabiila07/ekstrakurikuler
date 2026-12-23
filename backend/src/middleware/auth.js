import { createHmac, timingSafeEqual } from 'node:crypto';

const AUTH_SECRET = process.env.AUTH_SECRET || process.env.SESSION_SECRET || (!process.env.VERCEL ? 'sim-ekskul-dev-secret' : '');
if (!AUTH_SECRET) throw new Error('AUTH_SECRET wajib diatur untuk deployment Vercel.');

function verifyAuthToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payload, signature] = parts;
  if (!payload || !signature) return null;

  const expectedSig = createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (sigBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded || typeof decoded !== 'object') return null;
    if (typeof decoded.exp !== 'number' || decoded.exp <= Math.floor(Date.now() / 1000)) return null;
    if (!decoded.user || typeof decoded.user !== 'object') return null;
    return decoded;
  } catch {
    return null;
  }
}

export function requireAuth(request, response) {
  const authorization = request.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');
  const verified = scheme?.toLowerCase() === 'bearer' && token ? verifyAuthToken(token) : null;

  if (!verified) {
    response.writeHead(401, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({ success: false, message: 'Sesi tidak valid atau sudah berakhir', errors: [] }));
    return null;
  }

  request.auth = { user: verified.user, token };
  return request.auth;
}

export function allowRoles(...roles) {
  return (request, response) => {
    if (!request.auth || !roles.includes(request.auth.user.role)) {
      response.writeHead(403, { 'content-type': 'application/json; charset=utf-8' });
      response.end(JSON.stringify({ success: false, message: 'Anda tidak memiliki akses ke sumber daya ini', errors: [] }));
      return false;
    }
    return true;
  };
}
