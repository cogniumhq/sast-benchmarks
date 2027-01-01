# cognium SAST Benchmark Results: 2027-01-01

Detection-quality sweep on cognium 5.3.2 (commit `032b2c6`). 17 corpora, 4069 cases plus 40547 recall-only juliet-java cases reported separately. Static analysis only, default taint configuration, no LLM.

## Scope

- Tool: cognium 5.3.2
- Engine: circle-ir 4.35.0
- Engine commit: `032b2c67d2057ff7ec876206d023dca8e0f10fca`
- Mode: static analysis, default taint configuration, no LLM
- Command: `node scripts/publish-run.mjs --run results/2027-01-01-detection-quality/run-summary.json --date 2027-01-01`
- Runtime: GitHub Actions, node:22-bookworm
- Run: `2027-01-01T12:37:22.891Z`
- Scorecards: `results/2027-01-01-detection-quality/`
- Raw scan JSON (gzip): `raw/2027-01-01/`

A case is flagged when a finding lands in its file with exactly the expected CWE. Score = TPR − FPR where the corpus has safe cases.

## Results by benchmark

| Language | Benchmark | Tests | TP | TN | FP | FN | TPR | FPR | Score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Java | OWASP Benchmark | 2740 | 1375 | 1322 | 3 | 40 | 97.2% | 0.2% | 96.9% |
| Java | SecuriBench Micro | 122 | 99 | 9 | 1 | 13 | 88.4% | 10.0% | 78.4% |
| Java | WebGoat | 29 | 15 | 8 | 0 | 6 | 71.4% | 0.0% | 71.4% |
| Java | DVJA | 7 | 1 | 4 | 0 | 2 | 33.3% | 0.0% | 33.3% |
| Node.js / TypeScript | NodeGoat | 14 | 2 | 9 | 0 | 3 | 40.0% | 0.0% | 40.0% |
| Node.js / TypeScript | Juice Shop | 14 | 8 | 4 | 0 | 2 | 80.0% | 0.0% | 80.0% |
| Node.js / TypeScript | NodeJS Synthetic | 25 | 16 | 9 | 0 | 0 | 100.0% | 0.0% | 100.0% |
| Python | PyGoat | 26 | 10 | 11 | 0 | 5 | 66.7% | 0.0% | 66.7% |
| Rust | Rust Synthetic | 50 | 32 | 12 | 1 | 5 | 86.5% | 7.7% | 78.8% |
| Rust | CWE-Bench-Rust | 30 | 11 | 12 | 0 | 7 | 61.1% | 0.0% | 61.1% |
| Bash | Bash Synthetic | 31 | 18 | 9 | 0 | 4 | 81.8% | 0.0% | 81.8% |
| HTML/JS | HTML/JS Synthetic | 30 | 15 | 11 | 0 | 4 | 78.9% | 0.0% | 78.9% |
| Go | Go Synthetic | 29 | 18 | 10 | 0 | 1 | 94.7% | 0.0% | 94.7% |
| Go | Vulnerability-goapp | 13 | 4 | 7 | 0 | 2 | 66.7% | 0.0% | 66.7% |
| C#/.NET | C# Synthetic | 15 | 11 | 4 | 0 | 0 | 100.0% | 0.0% | 100.0% |
| C#/.NET | Juliet C# (NIST, default config) | 894 | 21 | n/a | n/a | 873 | 2.3% | n/a | 2.3% |
| Java | Juliet Java (NIST, default config) | 40547 | 1194 | n/a | n/a | 39353 | 2.9% | n/a | 2.9% |

Together (excluding juliet-java): TP 1656, FN 967, FP 5, TN 1441 (TPR 63.1%, FPR 0.3%).
Not in that total, recall only: juliet-java, 40547 cases, TP 1194, FN 39353 (TPR 2.9%).

## Language summary

| Language | Perfect 100% | 90%+ | Total benchmarks |
| --- | --- | --- | --- |
| Java | 0 | 1 | 5 |
| Node.js / TypeScript | 1 | 1 | 3 |
| Python | 0 | 0 | 1 |
| Rust | 0 | 0 | 2 |
| Bash | 0 | 0 | 1 |
| HTML/JS | 0 | 0 | 1 |
| Go | 0 | 1 | 2 |
| C#/.NET | 1 | 1 | 2 |
| Total | 2 | 4 | 17 |

## Known limits

- Static analysis only, default taint configuration, no LLM in detection or verification.
- A case counts as flagged when at least one finding lands in its file with exactly the expected CWE. Findings without a CWE are dropped.
- The frozen regression baseline (baseline/detection-quality.json) is not updated by this publish.
- Juliet C# is the full src/testcases tree under the default taint config, recall only. The 2026-09-11 Juliet row is the _01 variant with the corpus source and sink signatures loaded.
- Aggregate TPR and FPR add every corpus together, including recall-only Juliet C#, except juliet-java: reported in its own row and in summary.excluded_from_overall, not in the aggregate. Quote a per-benchmark row for a rate that belongs to one dataset.
