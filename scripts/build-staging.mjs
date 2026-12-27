import { mkdir, copyFile, cp, rm, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const output = resolve(root, 'dist');
const files = ['index.html', 'script.js', 'styles.css'];
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const name of files) {
  await stat(resolve(root, name));
  await copyFile(resolve(root, name), resolve(output, name));
}
await cp(resolve(root, 'images'), resolve(output, 'images'), { recursive: true });
console.log('Staging static files prepared in dist/ (no backend, docs or secrets).');
