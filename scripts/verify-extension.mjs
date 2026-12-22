import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const DIST = resolve(process.cwd(), 'dist');
const errors = [];

function fail(msg) {
  errors.push(msg);
}

if (!existsSync(DIST)) {
  console.error('QC FAIL: dist/ directory not found. Run npm run build first.');
  process.exit(1);
}

const manifestPath = join(DIST, 'manifest.json');
if (!existsSync(manifestPath)) {
  fail('Missing dist/manifest.json');
} else {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

  if (manifest.manifest_version !== 3) {
    fail(`Expected manifest_version 3, got ${manifest.manifest_version}`);
  }
  if (!manifest.name || manifest.name.length > 75) {
    fail(`Invalid manifest.name: ${manifest.name}`);
  }
  if (!manifest.description || manifest.description.length > 132) {
    fail(`manifest.description missing or exceeds 132 chars (${manifest.description?.length})`);
  }
  if (!manifest.action) {
    fail('Missing "action" key in manifest.json');
  }
  if (manifest.action?.default_popup && !existsSync(join(DIST, manifest.action.default_popup))) {
    fail(`Missing popup file: ${manifest.action.default_popup}`);
  }
  if (
    manifest.chrome_url_overrides?.newtab &&
    !existsSync(join(DIST, manifest.chrome_url_overrides.newtab))
  ) {
    fail(`Missing newtab file: ${manifest.chrome_url_overrides.newtab}`);
  }
  if (
    manifest.background?.service_worker &&
    !existsSync(join(DIST, manifest.background.service_worker))
  ) {
    fail(`Missing service worker file: ${manifest.background.service_worker}`);
  }
  if (manifest.host_permissions && manifest.host_permissions.includes('<all_urls>')) {
    fail('Avoid <all_urls> host_permissions for Chrome Web Store approval');
  }

  // Verify icon existence and exact PNG dimensions
  for (const [sizeStr, relPath] of Object.entries(manifest.icons ?? {})) {
    const iconFile = join(DIST, String(relPath));
    if (!existsSync(iconFile)) {
      fail(`Icon file missing: ${relPath}`);
      continue;
    }
    const buf = readFileSync(iconFile);
    const sig = buf.subarray(0, 8).toString('hex');
    if (sig !== '89504e470d0a1a0a') {
      fail(`Icon is not a valid PNG: ${relPath}`);
      continue;
    }
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    const expected = Number(sizeStr);
    if (width !== expected || height !== expected) {
      fail(`Icon ${relPath} dimensions ${width}x${height} do not match ${expected}x${expected}`);
    }
  }
}

// Check HTML files for inline scripts / inline event handlers
function walk(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) results.push(...walk(full));
    else results.push(full);
  }
  return results;
}

const files = walk(DIST);
for (const file of files) {
  if (file.endsWith('.html')) {
    const html = readFileSync(file, 'utf8');
    const inlineScripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
    if (inlineScripts.length > 0) {
      fail(`Inline <script> detected in ${file} (violates MV3 CSP)`);
    }
    if (/\son[a-z]+\s*=/i.test(html)) {
      fail(`Inline event handler attribute detected in ${file} (violates MV3 CSP)`);
    }
  }
  if (file.endsWith('.js')) {
    const js = readFileSync(file, 'utf8');
    if (/\beval\s*\(/.test(js)) {
      fail(`eval() call detected in ${file} (violates MV3 CSP)`);
    }
  }
}

if (errors.length > 0) {
  console.error('QC VERIFICATION FAILED:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`QC PASS: Verified dist/ (${files.length} files), MV3 manifest, PNG dimensions, and CSP rules.`);
