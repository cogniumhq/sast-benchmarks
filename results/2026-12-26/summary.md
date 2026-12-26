# cognium SAST Benchmark Results: 2026-12-26

Detection-quality sweep on cognium 5.2.0 (commit `f2b1a74`). 17 corpora, 4069 cases plus 40547 recall-only juliet-java cases reported separately. Static analysis only, default taint configuration, no LLM.

## Scope

- Tool: cognium 5.2.0
- Engine: circle-ir 4.31.0
- Engine commit: `f2b1a745b91d422b5e96ade30cb737aaec8bd002`
- Mode: static analysis, default taint configuration, no LLM
- Command: `node scripts/publish-run.mjs --run results/2026-12-26-detection-quality/run-summary.json --date 2026-12-26`
- Runtime: GitHub Actions, node:22-bookworm
- Run: `2026-12-26T03:02:26.418Z`
- Scorecards: `results/2026-12-26-detection-quality/`
- Raw scan JSON (gzip): `raw/2026-12-26/`

A case is flagged when a finding lands in its file with exactly the expected CWE. Score = TPR − FPR where the corpus has safe cases.

## Results by benchmark

| Language | Benchmark | Tests | TP | TN | FP | FN | TPR | FPR | Score |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Java | OWASP Benchmark | 2740 | 1375 | 1322 | 3 | 40 | 97.2% | 0.2% | 96.9% |
| Java | SecuriBench Micro | 122 | 99 | 9 | 1 | 13 | 88.4% | 10.0% | 78.4% |
| Java | WebGoat | 29 | 16 | 8 | 0 | 5 | 76.2% | 0.0% | 76.2% |
| Java | DVJA | 7 | 1 | 4 | 0 | 2 | 33.3% | 0.0% | 33.3% |
| Node.js / TypeScript | NodeGoat | 14 | 2 | 9 | 0 | 3 | 40.0% | 0.0% | 40.0% |
| Node.js / TypeScript | Juice Shop | 14 | 5 | 4 | 0 | 5 | 50.0% | 0.0% | 50.0% |
| Node.js / TypeScript | NodeJS Synthetic | 25 | 16 | 9 | 0 | 0 | 100.0% | 0.0% | 100.0% |
| Python | PyGoat | 26 | 9 | 11 | 0 | 6 | 60.0% | 0.0% | 60.0% |
| Rust | Rust Synthetic | 50 | 33 | 12 | 1 | 4 | 89.2% | 7.7% | 81.5% |
| Rust | CWE-Bench-Rust | 30 | 12 | 12 | 0 | 6 | 66.7% | 0.0% | 66.7% |
| Bash | Bash Synthetic | 31 | 18 | 9 | 0 | 4 | 81.8% | 0.0% | 81.8% |
| HTML/JS | HTML/JS Synthetic | 30 | 12 | 11 | 0 | 7 | 63.2% | 0.0% | 63.2% |
| Go | Go Synthetic | 29 | 16 | 10 | 0 | 3 | 84.2% | 0.0% | 84.2% |
| Go | Vulnerability-goapp | 13 | 4 | 7 | 0 | 2 | 66.7% | 0.0% | 66.7% |
| C#/.NET | C# Synthetic | 15 | 11 | 4 | 0 | 0 | 100.0% | 0.0% | 100.0% |
| C#/.NET | Juliet C# (NIST, default config) | 894 | 21 | n/a | n/a | 873 | 2.3% | n/a | 2.3% |
| Java | Juliet Java (NIST, default config) | 40547 | 1296 | n/a | n/a | 39251 | 3.2% | n/a | 3.2% |

Together (excluding juliet-java): TP 1650, FN 973, FP 5, TN 1441 (TPR 62.9%, FPR 0.3%).
Not in that total, recall only: juliet-java, 40547 cases, TP 1296, FN 39251 (TPR 3.2%).

## Language summary

| Language | Perfect 100% | 90%+ | Total benchmarks |
| --- | --- | --- | --- |
| Java | 0 | 1 | 5 |
| Node.js / TypeScript | 1 | 1 | 3 |
| Python | 0 | 0 | 1 |
| Rust | 0 | 0 | 2 |
| Bash | 0 | 0 | 1 |
| HTML/JS | 0 | 0 | 1 |
| Go | 0 | 0 | 2 |
| C#/.NET | 1 | 1 | 2 |
| Total | 2 | 3 | 17 |

## Known limits

- Static analysis only, default taint configuration, no LLM in detection or verification.
- A case counts as flagged when at least one finding lands in its file with exactly the expected CWE. Findings without a CWE are dropped.
- The frozen regression baseline (baseline/detection-quality.json) is not updated by this publish.
- Juliet C# is the full src/testcases tree under the default taint config, recall only. The 2026-09-11 Juliet row is the _01 variant with the corpus source and sink signatures loaded.
- Aggregate TPR and FPR add every corpus together, including recall-only Juliet C#, except juliet-java: reported in its own row and in summary.excluded_from_overall, not in the aggregate. Quote a per-benchmark row for a rate that belongs to one dataset.
