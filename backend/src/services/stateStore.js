import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const isVercel = Boolean(process.env.VERCEL);
const dataDir = isVercel
  ? path.join(os.tmpdir(), 'sim-ekskul-data')
  : path.resolve(process.cwd(), 'backend/data');

function persist(filePath, data) {
  const targetDir = isVercel ? dataDir : path.dirname(filePath);
  fs.mkdirSync(targetDir, { recursive: true });
  const targetFile = isVercel
    ? path.join(targetDir, path.basename(filePath))
    : filePath;
  fs.writeFileSync(targetFile, JSON.stringify(data, null, 2), 'utf8');
}