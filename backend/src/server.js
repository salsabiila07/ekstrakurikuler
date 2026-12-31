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
  'https://manajemen-ekstrakurikuler.vercel.app',
  'https://sim-ekstrakurikuler.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const unprefixedApiRoutes = [
  '/auth',
  '/dashboard',
  '/extracurriculars',
  '/registrations',
  '/schedules',
  '/attendance',
  '/assessments',
  '/reports',
];

function applyCorsHeaders(request, response) {
  const origin = request.headers.origin;

  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
  }

  response.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  );

  response.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization'
  );

  response.setHeader('Access-Control-Max-Age', '86400');
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
  });

  response.end(JSON.stringify(body));
}

function normalizePathname(rawPathname) {
  let pathname = rawPathname.replace(/\/+$/, '') || '/';

  if (pathname.startsWith('/api/v1/')) {
    return pathname.replace(/^\/api\/v1/, '/api');
  }

  const matchedUnprefixed = unprefixedApiRoutes.find(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  if (matchedUnprefixed) {
    return `/api${pathname}`;
  }

  return pathname;
}

export async function handleRequest(request, response) {
  try {
    applyCorsHeaders(request, response);

    if (request.method === 'OPTIONS') {
      response.writeHead(204);
      response.end();
      return;
    }

    const requestUrl = new URL(request.url || '/', 'http://localhost');
    const pathname = normalizePathname(requestUrl.pathname);

    request.url = pathname + requestUrl.search;

    await refreshCollections();

    // Halaman utama
    if (pathname === '/' && request.method === 'GET') {
      sendJson(response, 200, {
        success: true,
        message: 'SIM Ekstrakurikuler Backend Aktif',
        data: {
          status: 'running',
          service: 'SIM Ekstrakurikuler API',
        },
      });
      return;
    }

    // Health check
    if (pathname === '/api/health' && request.method === 'GET') {
      sendJson(response, 200, {
        success: true,
        message: 'Backend siap',
        data: {
          status: 'ok',
        },
      });
      return;
    }

    // Authentication
    if (pathname === '/api/auth' || pathname.startsWith('/api/auth/')) {
      await authRouter(request, response);
      return;
    }

    // Dashboard
    if (pathname === '/api/dashboard' || pathname.startsWith('/api/dashboard/')) {
      await dashboardRouter(request, response);
      return;
    }

    // Ekstrakurikuler
    if (pathname === '/api/extracurriculars' || pathname.startsWith('/api/extracurriculars/')) {
      await extracurricularRouter(request, response);
      return;
    }

    // Pendaftaran
    if (pathname === '/api/registrations' || pathname.startsWith('/api/registrations/')) {
      await registrationsRouter(request, response);
      return;
    }

    // Jadwal
    if (pathname === '/api/schedules' || pathname.startsWith('/api/schedules/')) {
      await schedulesRouter(request, response);
      return;
    }

    // Absensi
    if (pathname === '/api/attendance' || pathname.startsWith('/api/attendance/')) {
      await attendanceRouter(request, response);
      return;
    }

    // Penilaian
    if (pathname === '/api/assessments' || pathname.startsWith('/api/assessments/')) {
      await assessmentsRouter(request, response);
      return;
    }

    // Laporan
    if (pathname === '/api/reports' || pathname.startsWith('/api/reports/')) {
      await reportsRouter(request, response);
      return;
    }

    sendJson(response, 404, {
      success: false,
      message: 'Rute tidak ditemukan',
      path: pathname,
      errors: [],
    });
  } catch (error) {
    console.error('API request failed:', error);

    if (!response.headersSent) {
      sendJson(response, 500, {
        success: false,
        message: 'Terjadi kesalahan pada server',
        errors: [error.message],
      });
    } else {
      response.end();
    }
  }
}

if (!process.env.VERCEL) {
  const server = createServer(handleRequest);

  server.listen(port, '0.0.0.0', () => {
    console.log(`SIM Ekstrakurikuler API berjalan di port ${port}`);
  });
}