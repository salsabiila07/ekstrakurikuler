import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedFilePath = path.resolve(__dirname, '../../data/sim-ekskul.json');
const isVercel = Boolean(process.env.VERCEL);

const dataFilePath = isVercel
  ? path.join(os.tmpdir(), 'sim-ekskul-data', 'sim-ekskul.json')
  : seedFilePath;

let memoryStore = null;

function readInitialState() {
  const candidates = [dataFilePath, seedFilePath];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const raw = fs.readFileSync(candidate, 'utf8');
      return JSON.parse(raw);
    }
  }
  return {};
}

function ensureStore() {
  if (memoryStore) return memoryStore;

  const initial = readInitialState();
  memoryStore = typeof initial === 'object' && initial !== null ? initial : {};

  if (isVercel) {
    try {
      fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
      if (!fs.existsSync(dataFilePath)) {
        fs.writeFileSync(dataFilePath, JSON.stringify(memoryStore, null, 2), 'utf8');
      }
    } catch {
      // Fallback ke memori jika filesystem sementara gagal ditulis
    }
  }

  return memoryStore;
}

function persistStore(store) {
  const targetDir = path.dirname(dataFilePath);
  try {
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(dataFilePath, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    if (!isVercel) throw new Error(`Gagal menyimpan state ke ${dataFilePath}`);
  }
}

export function loadCollection(collectionName, fallback = []) {
  const store = ensureStore();
  if (!Array.isArray(store[collectionName])) {
    store[collectionName] = Array.isArray(fallback) ? [...fallback] : [];
  }
  return store[collectionName];
}

export function saveCollection(collectionName, items) {
  const store = ensureStore();
  store[collectionName] = Array.isArray(items) ? items : [];
  persistStore(store);
  return store[collectionName];
}