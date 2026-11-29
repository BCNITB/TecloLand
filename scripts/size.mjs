// Peso de `dist` sin los audios: falla si pasa del límite (docs/PLAN.md).
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = join(import.meta.dirname, '../dist');
const MAX_BYTES = 5 * 1024 * 1024;

const files = readdirSync(DIST, { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .map((path) => ({ name: relative(DIST, path).replaceAll('\\', '/'), bytes: statSync(path).size }))
  .filter(({ name }) => !/\.(mp3|m4a)$/.test(name));

const total = files.reduce((sum, { bytes }) => sum + bytes, 0);
console.log(`dist sin audios: ${(total / 1024 / 1024).toFixed(2)} MB`);
for (const { name, bytes } of files.sort((a, b) => b.bytes - a.bytes).slice(0, 5)) {
  console.log(`  ${(bytes / 1024).toFixed(0)} KB  ${name}`);
}
if (total > MAX_BYTES) {
  console.error('Pasa de 5 MB.');
  process.exit(1);
}
