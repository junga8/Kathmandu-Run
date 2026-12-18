// The size rule: the whole game, as players download it, stays under 15 MB (the owner's rule since 18 Dec 2026; it was
// about 10 MB before). Measured like the itch.io zip: every file the game ships, each one compressed the way a zip does.
// Run with `npm test` (with the other tests) or `npm run size` (just this). Files in local/ never ship, so they don't count.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const LIMIT_MB = 15;
const MB = 1000 * 1000;
const root = fileURLToPath(new URL('..', import.meta.url));
// What a player gets: the page, the scripts, the models and pictures, the icons, three.js, and the credits.
const SHIPPED = ['index.html', 'manifest.webmanifest', 'sw.js', 'js', 'assets', 'icons', 'vendor', 'docs/LICENSES.md'];

function shippedFiles() {
  // tracked files plus new ones not yet committed (but never ignored ones, such as local/)
  const out = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...SHIPPED], { cwd: root });
  return [...new Set(out.toString().split('\0').filter(Boolean))];
}

export function measure() {
  let raw = 0, zipped = 22;   // 22: the zip's closing record
  const files = [];
  for (const f of shippedFiles()) {
    let b; try { b = readFileSync(root + f); } catch { continue; }   // deleted but not yet committed
    const z = Math.min(b.length, deflateRawSync(b, { level: 9 }).length);   // a zip stores a file as it is when that is smaller
    raw += b.length; zipped += z + 76 + 2 * Buffer.byteLength(f);   // 76 + name twice: each file's headers in a zip
    files.push([f, b.length, z]);
  }
  return { raw, zipped, files };
}

test(`the game downloads in under ${LIMIT_MB} MB`, () => {
  const { raw, zipped, files } = measure();
  const mb = (n) => (n / MB).toFixed(2) + ' MB';
  const big = files.sort((a, b) => b[2] - a[2]).slice(0, 5).map(([f, , z]) => `${f} ${mb(z)}`).join(', ');
  console.log(`size: ${files.length} files, ${mb(zipped)} to download (${mb(raw)} unpacked); limit ${LIMIT_MB} MB, ${mb(LIMIT_MB * MB - zipped)} to spare. Biggest: ${big}`);
  assert.ok(zipped <= LIMIT_MB * MB, `the game is ${mb(zipped)} to download, over the ${LIMIT_MB} MB limit`);
});
