// Copies the web app's runtime files into www/ for the Android (Capacitor) build.
// The game is served from the repo root (GitHub Pages), so everything is copied except
// development and packaging folders.
import { cpSync, mkdirSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');
const SKIP = new Set(['www', 'android', 'node_modules', 'scripts', 'tests', 'tools', 'docs', 'store',
  '.git', '.github', '.gitignore', '.claude', 'package.json', 'package-lock.json', 'capacitor.config.json',
  'README.md', 'LICENSE', 'CLAUDE.md']);

// package.json "webSkip": extra paths (relative to the repo root) left out of the app, e.g. promo videos.
const extra = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).webSkip || [];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
let n = 0;
for (const name of readdirSync(root)) {
  if (SKIP.has(name) || name.startsWith('.')) continue;
  cpSync(join(root, name), join(out, name), {
    recursive: true,
    filter: (src) => !extra.some(x => src === join(root, x)) && !/\.(mp4|bat)$/i.test(src),
  });
  n++;
}
console.log(`Copied ${n} top-level items to www/`);
