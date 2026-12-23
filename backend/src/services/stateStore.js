import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const filePath = process.env.SIM_DATA_FILE
  ? resolve(process.env.SIM_DATA_FILE)
  : fileURLToPath(new URL('../../data/sim-ekskul.json', import.meta.url));
let state;

function readState() {
  if (state) return state;
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Format penyimpanan data tidak valid.');
    state = parsed;
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error(`Data backend tidak dapat dibaca: ${error.message}`);
    state = {};
  }
  return state;
}

function persist(nextState) {
  mkdirSync(dirname(filePath), { recursive: true });
  const temporaryPath = `${filePath}.tmp`;
  writeFileSync(temporaryPath, `${JSON.stringify(nextState, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
  renameSync(temporaryPath, filePath);
  state = nextState;
}

export function loadCollection(name, defaults) {
  const current = readState();
  if (Object.hasOwn(current, name)) {
    if (!Array.isArray(current[name])) throw new Error(`Koleksi data ${name} tidak valid.`);
    return current[name];
  }
  const collection = structuredClone(defaults);
  persist({ ...current, [name]: collection });
  return collection;
}

export function saveCollection(name, collection) {
  if (!Array.isArray(collection)) throw new TypeError(`Koleksi data ${name} harus berupa daftar.`);
  persist({ ...readState(), [name]: collection });
}
