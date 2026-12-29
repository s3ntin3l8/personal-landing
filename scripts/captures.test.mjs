import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { CAPTURES } from './captures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');
const sources = readdirSync(path.join(ROOT, 'src'), { recursive: true })
  .filter((f) => f.endsWith('.astro'))
  .map((f) => read(path.join('src', f)))
  .join('\n');

test('src/assets/captures holds exactly the listed captures', () => {
  const dir = path.join(ROOT, 'src/assets/captures');
  const onDisk = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)));
  const listed = Object.entries(CAPTURES).flatMap(([id, c]) =>
    c.files.map((f) => path.join(id, f)),
  );
  assert.deepEqual(onDisk.sort(), listed.sort());
});

test('every app with captures has a recorded source commit', () => {
  const record = JSON.parse(read('src/data/captures.json'));
  assert.deepEqual(Object.keys(record).sort(), Object.keys(CAPTURES).sort());
  for (const sha of Object.values(record)) assert.match(sha, /^[0-9a-f]{7,}$/);
});

test('every listed capture is used by a page', () => {
  for (const [id, { files }] of Object.entries(CAPTURES))
    for (const file of files)
      assert.ok(
        sources.includes(`captures/${id}/${file}`),
        `${id}/${file} is not imported anywhere; drop it from captures.mjs`,
      );
});
