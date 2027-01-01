import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(new URL('..', import.meta.url).pathname);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'import-tier1-java-targets.mjs');

const HEADER = 'Rank,Repo,URL,Stars,License,Last Push,Category,In OSS-Fuzz? (verify),OpenSSF Scorecard (verify),Best Practices badge (verify),Notes';

function importCsv(dir, rows, env = {}) {
  const csv = path.join(dir, 'targets.csv');
  fs.writeFileSync(csv, [HEADER, ...rows].join('\n') + '\n');
  const outDir = path.join(dir, 'out');
  const stdout = execFileSync(process.execPath, [script, csv], {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, OUT_DIR: outDir, ...env },
  });
  const doc = JSON.parse(fs.readFileSync(path.join(outDir, 'projects.json'), 'utf8'));
  const csvOut = fs.readFileSync(path.join(outDir, 'projects.csv'), 'utf8');
  return { doc, csvOut, stdout, outDir };
}

test('a quoted comma in stars and quotes in notes round-trip through the CSV parser', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'import-tier1-'));
  // Stars is quoted with a thousands separator; Notes carries embedded
  // doubled quotes and a comma inside quotes, exercising parseCsvLine.
  const { doc, csvOut, stdout } = importCsv(dir, [
    '1,owasp/zxing,https://github.com/owasp/zxing,"33,972",Apache-2.0,2026-06-08,Parser/Format,,,,"note with ""quotes"", and comma"',
  ]);

  assert.match(stdout, /Parsed 1 tier-1 targets/);
  assert.equal(doc.projects.length, 1);
  const p = doc.projects[0];
  assert.equal(p.rank, 1);
  assert.equal(p.full_name, 'owasp/zxing');
  assert.equal(p.owner, 'owasp');
  assert.equal(p.name, 'zxing');
  assert.equal(p.stars, 33972);
  assert.equal(p.license, 'Apache-2.0');
  assert.equal(p.pushed_at, '2026-06-08T00:00:00Z');
  assert.equal(p.category, 'Parser/Format');
  assert.equal(p.notes, 'note with "quotes", and comma');
  assert.equal(p.clone_url, 'https://github.com/owasp/zxing.git');
  assert.equal(p.ssh_url, 'git@github.com:owasp/zxing.git');
  assert.equal(p.default_branch, null);
  assert.equal(p.fork, false);
  assert.equal(p.archived, false);
  assert.equal(p.language, 'Java');
  assert.equal(p.description, 'Parser/Format');
  assert.equal(doc.selection.total_count, 1);
  assert.equal(doc.selection.per_page, 1);
  // notes is parsed into projects.json but is not one of the output CSV
  // columns, so it must not leak into projects.csv as an extra column.
  assert.doesNotMatch(csvOut, /note with/);
  assert.equal(csvOut.trim().split(String.fromCharCode(10))[0], 'rank,full_name,html_url,clone_url,default_branch,stars,forks,open_issues,pushed_at,license,category,description');
});

test('dash and em-dash licenses become null, non-numeric stars become null, empty stars are 0, and an ISO timestamp keeps its time', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'import-tier1-'));
  const { doc } = importCsv(dir, [
    '2,example/alpha,https://github.com/example/alpha,not-a-number,—,2026-01-02T03:04:05,HTTP/Client,,,,plain note',
    '3,example/beta,https://github.com/example/beta,, -,2026-02-03T10:00:00Z,Auth,,,,',
  ]);

  const [alpha, beta] = doc.projects;
  assert.equal(alpha.stars, null);
  assert.equal(alpha.license, null);
  assert.equal(alpha.pushed_at, '2026-01-02T03:04:05Z');
  assert.equal(alpha.notes, 'plain note');
  // An empty Stars cell is Number('') === 0 in parseStars, distinct from
  // the non-numeric cell above which yields null.
  assert.equal(beta.stars, 0);
  assert.equal(beta.license, null);
  assert.equal(beta.pushed_at, '2026-02-03T10:00:00Z');
  assert.equal(beta.category, 'Auth');
  assert.equal(beta.notes, '');
});

test('a missing category falls back to an empty description', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'import-tier1-'));
  const { doc, csvOut } = importCsv(dir, [
    '4,example/gamma,https://github.com/example/gamma,"1,234",MIT,2026-03-04,,,,,',
  ]);

  const p = doc.projects[0];
  assert.equal(p.category, '');
  assert.equal(p.description, '');
  assert.equal(p.stars, 1234);
  assert.equal(p.license, 'MIT');
  assert.match(csvOut, /example\/gamma/);
});
