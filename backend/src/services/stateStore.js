import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
const directory = path.dirname(fileURLToPath(import.meta.url));
const seedFilePath = path.resolve(directory, '../../data/sim-ekskul.json');
const isVercel = Boolean(process.env.VERCEL);
const dataFilePath = process.env.SIM_DATA_FILE
  ? path.resolve(process.env.SIM_DATA_FILE)
  : seedFilePath;

let memoryStore = null;
let pool = null;

function readInitialState() {
  for (const candidate of [dataFilePath, seedFilePath]) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, 'utf8');
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    }
  }
  return {};
}

async function initializeStore() {
  const connectionString = process.env.DATABASE_URL
    || process.env.POSTGRES_URL
    || process.env.POSTGRES_PRISMA_URL
    || process.env.POSTGRES_URL_NON_POOLING;
  if (!connectionString) {
    if (isVercel) {
      throw new Error('PostgreSQL belum dikonfigurasi. Tambahkan DATABASE_URL atau POSTGRES_URL pada Environment Variables Vercel.');
    }
    memoryStore = readInitialState();
    return;
  }

  pool = new Pool({
    connectionString,
    max: isVercel ? 1 : 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
  });
  await pool.query(`
    CREATE TABLE IF NOT EXISTS sim_ekskul_state (
      collection_name TEXT PRIMARY KEY,
      collection_data JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  const result = await pool.query('SELECT collection_name, collection_data FROM sim_ekskul_state');
  memoryStore = Object.fromEntries(result.rows.map(({ collection_name, collection_data }) => [collection_name, collection_data]));
}

await initializeStore();

function persistLocalStore(store) {
  const targetDir = path.dirname(dataFilePath);
  const temporaryPath = `${dataFilePath}.tmp`;
  try {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(temporaryPath, `${JSON.stringify(store, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(temporaryPath, dataFilePath);
  } catch {
    try { fs.rmSync(temporaryPath, { force: true }); } catch {}
    throw new Error(`Gagal menyimpan state ke ${dataFilePath}`);
  }
}

export function loadCollection(collectionName, fallback = []) {
  if (!Array.isArray(memoryStore[collectionName])) {
    memoryStore[collectionName] = structuredClone(Array.isArray(fallback) ? fallback : []);
  }
  return memoryStore[collectionName];
}

export async function saveCollection(collectionName, items) {
  if (!Array.isArray(items)) throw new TypeError(`Koleksi data ${collectionName} harus berupa daftar.`);
  memoryStore[collectionName] = items;

  if (pool) {
    await pool.query(
      `INSERT INTO sim_ekskul_state (collection_name, collection_data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (collection_name) DO UPDATE
       SET collection_data = EXCLUDED.collection_data, updated_at = NOW()`,
      [collectionName, JSON.stringify(items)],
    );
    return items;
  }

  if (isVercel) throw new Error('DATABASE_URL wajib diatur agar perubahan data tersimpan permanen di Vercel.');
  persistLocalStore(memoryStore);
  return items;
}

export async function refreshCollections() {
  if (!pool) return;
  const result = await pool.query('SELECT collection_name, collection_data FROM sim_ekskul_state');
  for (const { collection_name, collection_data } of result.rows) {
    const current = memoryStore[collection_name];
    if (Array.isArray(current) && Array.isArray(collection_data)) {
      current.splice(0, current.length, ...collection_data);
    } else {
      memoryStore[collection_name] = collection_data;
    }
  }
}
