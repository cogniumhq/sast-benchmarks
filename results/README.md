# Results

Dated benchmark summaries live here.

Recommended layout:

```text
results/YYYY-MM-DD/summary.md
results/YYYY-MM-DD/results.json
results/YYYY-MM-DD/results.csv
raw/YYYY-MM-DD/
```

Use one folder per publication date. If multiple benchmark tracks run on the
same date, keep benchmark names inside the summary and result files.

## Published Results

Static-analysis snapshots (mirrored by `https://cognium.dev/benchmark`):

- `2026-04-22`: cognium-dev 3.19.4 (published then as `circle-ir`)
  static-analysis results imported from `https://cognium.dev/benchmark/`.
  16 benchmarks, 6 language groups.
- `2026-09-11`: cognium-dev 4.9.13 first scored Go and C#/.NET results
  (4 benchmarks). Extends language coverage; does not re-score the April set.
- `2026-09-11-owasp-java-comparison`: OWASP Benchmark Java v1.2, **all 2,740
  cases, official scorecard rule**, one scorer for every tool — the lane for
  comparing cognium-dev with CodeQL, Semgrep, SonarQube, SpotBugs. cognium-dev
  4.9.13: TPR 91.0% / FPR 17.4% / Youden 73.5. Competitor rows follow.
- `2026-10-22`: cognium-dev 4.17.0 (`d95544f`) detection-quality sweep,
  16 corpora, 4,065 cases, via `scripts/run-corpus.mjs --all-corpora`.
  OWASP Benchmark TPR 92.7% / FPR 19.7% / Youden 73.0. Scorecards in
  `2026-10-22-detection-quality/`. The frozen baseline is unchanged.

<!-- automated-sweeps:start -->
- `2026-11-02`: cognium-dev 4.19.0 (`4f8af97`) detection-quality sweep, 16 corpora, 4065 cases, TPR 59.9% / FPR 6.1%. Scorecards in `2026-11-02-detection-quality/`.
- `2026-11-05`: cognium-dev 4.17.0 (`c45d2e4`) detection-quality sweep, 16 corpora, 4065 cases, TPR 58.7% / FPR 5.1%. Scorecards in `2026-11-05-detection-quality/`.
- `2026-11-07`: cognium-dev 4.20.0 (`337d9db`) detection-quality sweep, 16 corpora, 4065 cases, TPR 61.8% / FPR 5.0%. Scorecards in `2026-11-07-detection-quality/`.
- `2026-11-11`: cognium-dev 4.20.0 (`337d9db`) detection-quality sweep, 16 corpora, 4065 cases, TPR 61.8% / FPR 5.0%. Scorecards in `2026-11-11-detection-quality/`.
- `2026-11-14`: cognium-dev 4.20.0 (`337d9db`) detection-quality sweep, 16 corpora, 4065 cases, TPR 61.8% / FPR 5.0%. Scorecards in `2026-11-14-detection-quality/`.
- `2026-11-16`: cognium-dev 4.21.1 (`533347a`) detection-quality sweep, 16 corpora, 4065 cases, TPR 62.5% / FPR 4.8%. Scorecards in `2026-11-16-detection-quality/`.
- `2026-11-17`: cognium-dev 4.22.0 (`1e5d1f3`) detection-quality sweep, 16 corpora, 4065 cases, TPR 62.5% / FPR 4.8%. Scorecards in `2026-11-17-detection-quality/`.
- `2026-11-20`: cognium-dev 4.23.0 (`4fbbfb4`) detection-quality sweep, 17 corpora, 4065 cases, TPR 62.5% / FPR 4.8% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-20-detection-quality/`.
- `2026-11-21`: cognium-dev 4.23.0 (`4fbbfb4`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.8% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-21-detection-quality/`.
- `2026-11-22`: cognium-dev 4.23.0 (`4fbbfb4`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.8% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-22-detection-quality/`.
- `2026-11-25`: cognium-dev 4.23.0 (`4fbbfb4`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.8% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-25-detection-quality/`.
- `2026-11-26`: cognium-dev 4.23.0 (`4fbbfb4`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.8% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-26-detection-quality/`.
- `2026-11-28`: cognium-dev 4.23.0 (`4fbbfb4`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.8% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-28-detection-quality/`.
- `2026-11-29`: cognium-dev 4.24.0 (`e5d75f6`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.7% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-29-detection-quality/`.
- `2026-11-30`: cognium-dev 4.26.0 (`df0f198`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.7% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-11-30-detection-quality/`.
- `2026-12-17`: cognium 5.0.0 (`52f98fd`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 4.7% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2026-12-17-detection-quality/`.
- `2026-12-24`: cognium 5.2.0 (`56c5023`) detection-quality sweep, 17 corpora, 4069 cases, TPR 63.0% / FPR 0.3% (juliet-java separate: 40547 cases, TPR 3.2%). Scorecards in `2026-12-24-detection-quality/`.
- `2026-12-26`: cognium 5.2.0 (`f2b1a74`) detection-quality sweep, 17 corpora, 4069 cases, TPR 62.9% / FPR 0.3% (juliet-java separate: 40547 cases, TPR 3.2%). Scorecards in `2026-12-26-detection-quality/`.
- `2027-01-01`: cognium 5.3.2 (`032b2c6`) detection-quality sweep, 17 corpora, 4069 cases, TPR 63.1% / FPR 0.3% (juliet-java separate: 40547 cases, TPR 2.9%). Scorecards in `2027-01-01-detection-quality/`.
- `2027-01-02`: cognium 5.3.2 (`5982fa6`) detection-quality sweep, 17 corpora, 4069 cases, TPR 63.2% / FPR 0.3% (juliet-java separate: 40547 cases, TPR 3.1%). Scorecards in `2027-01-02-detection-quality/`.
<!-- automated-sweeps:end -->

The block above is rewritten by `scripts/publish-run.mjs` on the monthly run
(04:00 UTC on the 1st) and on a dispatch with `publish` set. The nightly run
does not write here.

cognium-ai (SAST + LLM) runs:

- `2026-05-03`: top 100 GitHub Java projects selected and queued for batched
  cognium-ai LLM analysis (plan plus one sample run).
- `2026-05-05`: JavaScript top-10 static baseline results.
- `2026-05-27`: Java / JavaScript / Python top-10 LLM-enriched runs plus a
  CWE-Bench-Java model comparison. Its "static" table uses the cognium-ai
  CLI's own scoring on a later engine and is not the page's static snapshot.
