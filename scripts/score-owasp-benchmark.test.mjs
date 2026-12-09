import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const repo = path.resolve(new URL('..', import.meta.url).pathname);
const script = path.join(repo, 'scripts', 'score-owasp-benchmark.mjs');

// The committed OWASP Benchmark v1.2 ground truth pins these rows; the tests
// below lean on them so a fixture swap fails loudly instead of silently.
//   BenchmarkTest00006  cmdi  vulnerable  CWE-78
//   BenchmarkTest00009  hash   safe       CWE-328
function score(args, out) {
  return execFileSync(process.execPath, [script, ...args, '--out', out], { cwd: repo, encoding: 'utf8' });
}

function scoreExpectExit(args, out, code) {
  try {
    score(args, out);
    assert.fail('expected non-zero exit');
  } catch (e) {
    assert.equal(e.status, code, e.stderr ?? e.stdout ?? '');
  }
}

function write(dir, name, obj) {
  const p = path.join(dir, name);
  fs.writeFileSync(p, JSON.stringify(obj));
  return p;
}

test('a finding with the exact CWE flags the case; a wrong CWE does not', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  const cognium = write(dir, 'scan.json', {
    results: [
      { file: 'src/BenchmarkTest00006.java', vulnerabilities: [{ cwe: 'CWE-78', line: 10, type: 'cmdi' }] },
      // CWE-89 is not BenchmarkTest00006's CWE: it must not count for or against.
      { file: 'src/BenchmarkTest00006.java', vulnerabilities: [{ cwe: 'CWE-89', line: 11, type: 'sqli' }] },
      // Quality findings carry no CWE and are ignored, not scored.
      { file: 'src/BenchmarkTest00006.java', vulnerabilities: [{ line: 12, type: 'quality' }] },
    ],
  });
  const out = path.join(dir, 'out');
  score(['--tool', 'cognium-dev', '--tool-version', '9.9', '--cognium-dev-json', cognium], out);
  const card = JSON.parse(fs.readFileSync(path.join(out, 'cognium-dev.scorecard.json'), 'utf8'));
  assert.equal(card.cases, 2740);
  assert.equal(card.totals.tp, 1);
  assert.equal(card.totals.fp, 0);
  assert.equal(card.totals.fn, 1414);
  // The CWE-less quality finding never leaves the cognium-dev adapter: it is
  // neither counted nor scored.
  assert.equal(card.findings_total, 2);
  assert.equal(card.findings_mapped_to_cases, 2);
  assert.equal(card.findings_without_cwe, 0);
  assert.deepEqual(card.fn_cases.includes('BenchmarkTest00006'), false);
});

test('a finding on a safe case with its CWE is a false positive', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  const cognium = write(dir, 'scan.json', {
    results: [
      { file: 'src/BenchmarkTest00009.java', vulnerabilities: [{ cwe: 'CWE-328', line: 1, type: 'hash' }] },
    ],
  });
  const out = path.join(dir, 'out');
  score(['--tool', 't', '--tool-version', '1', '--cognium-dev-json', cognium], out);
  const card = JSON.parse(fs.readFileSync(path.join(out, 't.scorecard.json'), 'utf8'));
  assert.equal(card.totals.fp, 1);
  assert.equal(card.totals.tn, 1324);
  assert.deepEqual(card.fp_cases, ['BenchmarkTest00009']);
  const md = fs.readFileSync(path.join(out, 't.scorecard.md'), 'utf8');
  assert.match(md, /All 2740 cases scored/);
});

test('the codeql preset translates CWE-94 onto the cmdi category', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  const cognium = write(dir, 'scan.json', {
    results: [
      { file: 'src/BenchmarkTest00006.java', vulnerabilities: [{ cwe: 'CWE-94', line: 1, type: 'cmdi' }] },
    ],
  });
  const mapped = path.join(dir, 'mapped');
  score(['--tool', 'codeql', '--tool-version', '1', '--cognium-dev-json', cognium], mapped);
  const withMap = JSON.parse(fs.readFileSync(path.join(mapped, 'codeql.scorecard.json'), 'utf8'));
  assert.equal(withMap.cwe_map, 'codeql');
  assert.equal(withMap.findings_cwe_translated, 1);
  assert.equal(withMap.totals.tp, 1);

  const plain = path.join(dir, 'plain');
  score(['--tool', 't', '--tool-version', '1', '--cognium-dev-json', cognium], plain);
  const withoutMap = JSON.parse(fs.readFileSync(path.join(plain, 't.scorecard.json'), 'utf8'));
  assert.equal(withoutMap.cwe_map, 'none');
  assert.equal(withoutMap.totals.tp, 0);
  assert.equal(withoutMap.totals.fn, 1415);
});

test('a SARIF rule tag CWE flags the case; findings outside test files are ignored', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  const sarif = write(dir, 'r.sarif', {
    version: '2.1.0',
    runs: [{
      tool: {
        driver: {
          name: 'X',
          rules: [
            { id: 'js/sql-injection', properties: { tags: ['security', 'external/cwe/cwe-089'] } },
            { id: 'no-cwe-rule' },
          ],
        },
      },
      results: [
        {
          ruleId: 'no-cwe-rule',
          locations: [{ physicalLocation: { artifactLocation: { uri: 'src/BenchmarkTest00006.java' }, region: { startLine: 1 } } }],
        },
        {
          ruleId: 'js/sql-injection',
          locations: [{ physicalLocation: { artifactLocation: { uri: 'other/app.js' }, region: { startLine: 9 } } }],
        },
      ],
    }],
  });
  const out = path.join(dir, 'out');
  score(['--tool', 't', '--tool-version', '1', '--sarif', sarif], out);
  const card = JSON.parse(fs.readFileSync(path.join(out, 't.scorecard.json'), 'utf8'));
  // One finding without a CWE, one outside any BenchmarkTest file: nothing scored.
  assert.equal(card.findings_without_cwe, 1);
  assert.equal(card.findings_outside_test_cases, 1);
  assert.equal(card.totals.tp, 0);
  assert.equal(card.totals.fp, 0);
});

test('a CWE carried only by the SARIF rule id still flags the case', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  const sarif = write(dir, 'r.sarif', {
    version: '2.1.0',
    runs: [{
      tool: { driver: { name: 'X', rules: [] } },
      results: [{
        ruleId: 'cwe-078-warn',
        locations: [{ physicalLocation: { artifactLocation: { uri: 'x/BenchmarkTest00006.java' }, region: { startLine: 2 } } }],
      }],
    }],
  });
  const out = path.join(dir, 'out');
  score(['--tool', 't', '--tool-version', '1', '--sarif', sarif], out);
  const card = JSON.parse(fs.readFileSync(path.join(out, 't.scorecard.json'), 'utf8'));
  assert.equal(card.totals.tp, 1);
  const normalized = JSON.parse(fs.readFileSync(path.join(out, 't.normalized-findings.json'), 'utf8'));
  assert.equal(normalized[0].file, 'BenchmarkTest00006.java');
});

test('--multi-cwe first counts only the first tag of a multi-CWE rule', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  // BenchmarkTest00003 is hash/CWE-328; the rule declares 327 then 328.
  const sarif = write(dir, 'r.sarif', {
    version: '2.1.0',
    runs: [{
      tool: {
        driver: {
          name: 'X',
          rules: [{ id: 'multi', properties: { tags: ['external/cwe/cwe-327', 'external/cwe/cwe-328'] } }],
        },
      },
      results: [{
        ruleId: 'multi',
        locations: [{ physicalLocation: { artifactLocation: { uri: 'x/BenchmarkTest00003.java' }, region: { startLine: 1 } } }],
      }],
    }],
  });
  const all = path.join(dir, 'all');
  score(['--tool', 'semgrep', '--tool-version', '1', '--sarif', sarif], all);
  assert.equal(JSON.parse(fs.readFileSync(path.join(all, 'semgrep.scorecard.json'), 'utf8')).totals.tp, 1);
  const first = path.join(dir, 'first');
  score(['--tool', 'semgrep', '--tool-version', '1', '--sarif', sarif, '--multi-cwe', 'first'], first);
  assert.equal(JSON.parse(fs.readFileSync(path.join(first, 'semgrep.scorecard.json'), 'utf8')).totals.tp, 0);
});

test('usage errors exit non-zero: no input, bad --multi-cwe, unknown --cwe-map', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  scoreExpectExit(['--tool', 't'], path.join(dir, 'o1'), 1);
  const findings = write(dir, 'f.json', []);
  scoreExpectExit(['--tool', 't', '--findings', findings, '--multi-cwe', 'bogus'], path.join(dir, 'o2'), 1);
  scoreExpectExit(['--tool', 't', '--findings', findings, '--cwe-map', 'bogus'], path.join(dir, 'o3'), 1);
});

test('normalized findings, csv and markdown agree on the totals', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'score-owasp-'));
  const findings = write(dir, 'f.json', [
    { file: 'src/BenchmarkTest00006.java', cwe: 78, line: 1, rule: 'r' },
    { file: 'src/BenchmarkTest00009.java', cwe: 328, line: 1, rule: 'r' },
  ]);
  const out = path.join(dir, 'out');
  score(['--tool', 'acme', '--tool-version', '2.0', '--findings', findings], out);
  const card = JSON.parse(fs.readFileSync(path.join(out, 'acme.scorecard.json'), 'utf8'));
  assert.equal(card.totals.tp, 1);
  assert.equal(card.totals.fp, 1);
  const csv = fs.readFileSync(path.join(out, 'acme.per-cwe.csv'), 'utf8');
  assert.match(csv, /^tool,tool_version,category,cwe,total,vulnerable,tp,fp,fn,tn,tpr,fpr,precision,f1,youden$/m);
  assert.match(csv, /^acme,2\.0,TOTAL,,2740,1415,1,1,1414,1324,/m);
  const md = fs.readFileSync(path.join(out, 'acme.scorecard.md'), 'utf8');
  assert.match(md, /\| 2740 \| 1 \| 1 \| 1414 \| 1324 \|/);
});
