// Organiza los audios de voz. Guía: docs/AUDIOS.md
//   list      tabla CSV (id, archivo, texto, estado) de lo que hay que grabar
//   manifest  regenera manifest.json con los audios presentes
//   check     falla si el manifest no coincide con los archivos
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(import.meta.dirname, '../public/audio/es');
const MANIFEST = join(ROOT, 'manifest.json');
const TEXTS = JSON.parse(readFileSync(join(import.meta.dirname, '../src/i18n/es.json'), 'utf8'));
const EXTENSIONS = ['mp3', 'm4a'];
const MAX_BYTES = 100 * 1024;

const onDisk = readdirSync(ROOT, { withFileTypes: true, recursive: true })
  .filter((entry) => entry.isFile() && EXTENSIONS.some((ext) => entry.name.endsWith(`.${ext}`)))
  .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).replaceAll('\\', '/'));

// «voice.keys.a» → id «keys.a» → archivo «keys/a.mp3»
const clips = Object.entries(TEXTS)
  .filter(([key]) => key.startsWith('voice.'))
  .map(([key, text]) => {
    const id = key.slice('voice.'.length);
    const options = EXTENSIONS.map((ext) => `${id.replace('.', '/')}.${ext}`);
    const found = options.find((path) => onDisk.includes(path)); // distingue mayúsculas también en Windows
    return { id, text, path: found ?? options[0], exists: found !== undefined };
  });

const ready = clips.filter((clip) => clip.exists);
const orphans = onDisk.filter((path) => !ready.some((clip) => clip.path === path));
const heavy = ready.filter((clip) => statSync(join(ROOT, clip.path)).size > MAX_BYTES);
const files = Object.fromEntries(ready.map(({ id, path }) => [id, path]));
const expected = `${JSON.stringify({ schemaVersion: 1, files }, null, 2)}\n`;

function report() {
  console.log(`Audios: ${ready.length} de ${clips.length}; el resto usa la voz del dispositivo.`);
  for (const path of orphans) console.warn(`Sobra o está mal nombrado: ${path}`);
  for (const { path } of heavy) console.warn(`Pesa más de 100 KB: ${path}`);
}

const command = process.argv[2];
if (command === 'list') {
  const quote = (value) => `"${value.replaceAll('"', '""')}"`;
  console.log('id,archivo,texto,estado');
  for (const { id, path, text, exists } of clips) {
    console.log([id, path, text, exists ? 'listo' : 'falta'].map(quote).join(','));
  }
} else if (command === 'manifest') {
  writeFileSync(MANIFEST, expected);
  report();
} else if (command === 'check') {
  report();
  const actual = existsSync(MANIFEST) ? readFileSync(MANIFEST, 'utf8').replaceAll('\r\n', '\n') : '';
  if (actual !== expected) console.error('manifest.json no está al día: npm run audio -- manifest');
  if (actual !== expected || orphans.length > 0) process.exitCode = 1;
} else {
  console.error('Uso: npm run audio -- list | manifest | check');
  process.exitCode = 1;
}
