// Copies the app screenshots listed in captures.mjs out of the app repos.
//
//   npm run assets:sync                 # every app
//   npm run assets:sync -- pocket runway
//
// Repos are found next to this one, or under PROJECTS_DIR. Files are read from the
// repo's origin/main as last fetched, so a dirty or outdated checkout cannot leak in.
// src/data/captures.json records the commit each app's files came from.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAPTURES } from './captures.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROJECTS = process.env.PROJECTS_DIR ?? path.resolve(ROOT, '..');
const RECORD = path.join(ROOT, 'src/data/captures.json');
const REF = 'origin/main';

const wanted = process.argv.slice(2);
for (const id of wanted)
  if (!CAPTURES[id]) throw new Error(`unknown app "${id}"`);

const record = JSON.parse(readFileSync(RECORD, 'utf8'));
for (const id of wanted.length ? wanted : Object.keys(CAPTURES)) {
  const { repo, files } = CAPTURES[id];
  const git = (...args) =>
    execFileSync('git', ['-C', path.join(PROJECTS, repo), ...args], {
      maxBuffer: 64 * 1024 * 1024,
    });
  const out = path.join(ROOT, 'src/assets/captures', id);
  mkdirSync(out, { recursive: true });
  for (const file of files)
    writeFileSync(
      path.join(out, file),
      git('show', `${REF}:docs/screenshots/${file}`),
    );
  record[id] = git('rev-parse', '--short=9', REF).toString().trim();
  console.log(`${id}: ${files.length} files from ${repo}@${record[id]}`);
}
writeFileSync(RECORD, `${JSON.stringify(record, null, 2)}\n`);
