import { createServer } from 'node:http';
import { authRouter } from './routes/auth.js';
import { extracurricularRouter } from './routes/extracurriculars.js';
import { registrationsRouter } from './routes/registrations.js';
import { schedulesRouter } from './routes/schedules.js';
import { attendanceRouter } from './routes/attendance.js';
import { assessmentsRouter } from './routes/assessments.js';
import { reportsRouter } from './routes/reports.js';
import { dashboardRouter } from './routes/dashboard.js';
import { refreshCollections } from './services/stateStore.js';

const port = Number(process.env.PORT) || 3000;

const allowedOrigins = new Set([
  'https://sim-ekstrakurikuler.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

function applyCorsHeaders(request, response) {
  const origin = request.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('access-control-allow-origin', origin);
    response.setHeader('vary', 'Origin');
  }
  response.setHeader('access-control-allow-methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  response.setHeader('access-control-allow-headers', 'Content-Type, Authorization');
  response.setHeader('access-control-max-age', '86400');
}

function sendJson(response, status, body) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body));
}

export async function handleRequest(request, response) {
  try {
    await refreshCollections();
    applyCorsHeaders(request, response);

    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();
      return;
    }

    const requestUrl = new URL(request.url || '/', 'http://localhost');
    if (requestUrl.pathname.startsWith('/api/v1/')) {
      request.url = `${requestUrl.pathname.replace(/^\/api\/v1/, '/api')}${requestUrl.search}`;
    }

    if (request.url === '/api/health' && request.method === 'GET') {
      sendJson(response, 200, { success: true, message: 'Backend siap', data: { status: 'ok' } });
      return;
    }

    if (request.url?.startsWith('/api/auth')) {
      await authRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/dashboard')) {
      await dashboardRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/extracurriculars')) {
      await extracurricularRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/registrations')) {
      await registrationsRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/schedules')) {
      await schedulesRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/attendance')) {
      await attendanceRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/assessments')) {
      await assessmentsRouter(request, response);
      return;
    }

    if (request.url?.startsWith('/api/reports')) {
      await reportsRouter(request, response);
      return;
    }

    sendJson(response, 404, { success: false, message: 'Rute tidak ditemukan', errors: [] });
  } catch (error) {
    console.error('API request failed:', error);
    if (!response.headersSent) {
      sendJson(response, 500, { success: false, message: 'Terjadi kesalahan pada server', errors: [] });
    } else {
      response.end();
    }
  }
}

if (!process.env.VERCEL) {
  const server = createServer(handleRequest);
  server.listen(port, () => {
    console.log(`SIM Ekstrakurikuler API berjalan di port ${port}`);
  });
}
