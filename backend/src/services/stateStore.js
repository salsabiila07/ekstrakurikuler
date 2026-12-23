import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedFile = path.resolve(__dirname, '../../data/sim-ekskul.json');
const isVercel = Boolean(process.env.VERCEL);
const dataFile = isVercel
  ? path.join(os.tmpdir(), 'sim-ekskul.json')
  : seedFile;

function ensureDataFile() {
  const dir = path.dirname(dataFile);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(dataFile) && fs.existsSync(seedFile)) {
    fs.copyFileSync(seedFile, dataFile);
  }
  return dataFile;
}