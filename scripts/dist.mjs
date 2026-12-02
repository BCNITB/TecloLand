// Empaqueta TecloLand para Windows: release/TecloLand/ (TecloLand.exe + app/) y release/TecloLand-windows.zip.
// Requiere `npm run build` antes (lo hace `npm run dist`). El .exe se compila con el csc de .NET Framework 4.
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const windir = process.env.SystemRoot ?? 'C:\\Windows';
const out = join('release', 'TecloLand');
const obj = join('release', 'obj');

if (!existsSync(join('dist', 'index.html'))) throw new Error('Falta dist/: ejecuta antes npm run build');
const csc = ['Framework64', 'Framework']
  .map((f) => join(windir, 'Microsoft.NET', f, 'v4.0.30319', 'csc.exe'))
  .find((p) => existsSync(p));
if (!csc) throw new Error('No se encuentra csc.exe de .NET Framework 4 (solo Windows)');

rmSync('release', { recursive: true, force: true });
mkdirSync(obj, { recursive: true });
cpSync('dist', join(out, 'app'), { recursive: true });
copyFileSync(join('launcher', 'LEEME.txt'), join(out, 'LEEME.txt'));

// .ico con la imagen PNG dentro (válido desde Windows Vista)
const png = readFileSync(join('public', 'icons', 'icon-192.png'));
const head = Buffer.alloc(22);
head.writeUInt16LE(1, 2); // tipo: icono
head.writeUInt16LE(1, 4); // una imagen
head.writeUInt8(192, 6);
head.writeUInt8(192, 7);
head.writeUInt16LE(1, 10); // planos
head.writeUInt16LE(32, 12); // bits por píxel
head.writeUInt32LE(png.length, 14);
head.writeUInt32LE(22, 18); // posición de la imagen
const ico = join(obj, 'icon.ico');
writeFileSync(ico, Buffer.concat([head, png]));

execFileSync(
  csc,
  [
    '/nologo',
    '/target:winexe',
    '/optimize+',
    `/out:${join(out, 'TecloLand.exe')}`,
    `/win32icon:${ico}`,
    '/r:System.Windows.Forms.dll',
    '/r:System.Drawing.dll',
    join('launcher', 'TecloLand.cs'),
  ],
  { stdio: 'inherit' },
);
rmSync(obj, { recursive: true, force: true });

// tar de Windows (bsdtar) crea .zip con -a
execFileSync(join(windir, 'System32', 'tar.exe'), [
  '-a',
  '-c',
  '-f',
  join('release', 'TecloLand-windows.zip'),
  '-C',
  'release',
  'TecloLand',
]);
console.log('Listo: release/TecloLand-windows.zip');
