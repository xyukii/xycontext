import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DIST = resolve(process.cwd(), 'dist');
const RELEASE_DIR = resolve(process.cwd(), 'release');

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run npm run build first.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(DIST, 'manifest.json'), 'utf8'));
const zipName = `xycontext-v${manifest.version}.zip`;
const zipPath = join(RELEASE_DIR, zipName);

mkdirSync(RELEASE_DIR, { recursive: true });
if (existsSync(zipPath)) rmSync(zipPath);

if (process.platform === 'win32') {
  execFileSync(
    'powershell.exe',
    [
      '-NoProfile',
      '-Command',
      `Compress-Archive -Path '${join(DIST, '*')}' -DestinationPath '${zipPath}' -Force`,
    ],
    { stdio: 'inherit' },
  );
} else {
  execFileSync('zip', ['-r', zipPath, '.'], { cwd: DIST, stdio: 'inherit' });
}

const bytes = statSync(zipPath).size;
console.log(`Packaged Chrome Web Store ZIP: ${zipPath} (${(bytes / 1024).toFixed(1)} KB)`);
