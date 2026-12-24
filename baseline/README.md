# Baseline

`detection-quality.json` is the reference the nightly sweep scores against. A
run below it on any corpus is a regression: the workflow fails and files a
defect naming the cases that changed.

It is a frozen copy of a verified run, not "whichever dated folder is newest" —
so `results/` can accumulate history without any of it silently becoming the
thing that decides pass or fail.

## Current baseline

| | |
|---|---|
| Established | 2026-12-24 |
| Engine | cognium 5.2.0, circle-ir 4.30.1 |
| Scope | 17 corpora: 7 vendored synthetic, 10 fetched and pinned by `dataset_revision` |
| Overall | TPR 63.0%, FPR 0.3% (4,069 cases; Juliet Java's 40,547 recall-only cases are excluded from overall, TPR 3.2%) |

Promoted from the 2026-12-24 nightly. The 2026-12-23 nightly, a separate CI
run on engine 4.29.0, produced identical detected, missed and spurious case
lists on all 17 corpora, and the 12-18 and 12-19 nightlies on 4.27.0 the same
counts, so the zero-tolerance policy below still holds for the fetched
corpora.

Before this, the baseline held only the 7 vendored corpora (2026-09-21,
cognium-dev 4.9.20, 210 cases, TPR 81.7%, FPR 7.4%). The 10 fetched corpora
had no row, so every one of their misses was filed again each night
(cognium-dev#1704). Their misses are now the recorded gap, and the nightly
files only new ones.

Juliet Java's `missed_cases` include files the scan never reads because of the
CLI's source-size limit (cognium-dev#1320). They are recorded as misses, not
scanned and missed. When that limit is fixed they show as a TPR gain, and the
baseline should be promoted again.

`detected_cases` is left out of this file. `coverage.json` records detections,
and nothing reads them from here.

## Updating it

Promote a verified run deliberately:

1. Confirm the change is intended — a new detector, a fixed false positive, a
   corpus correction. `compare-baseline.mjs` prints improvements as well as
   regressions, so the diff is visible before you promote anything.
2. Copy that run's `run-summary.json` over `detection-quality.json`, keeping
   the `_comment`, `established`, `established_by` and `verified` fields
   current.
3. Say in the PR *why* the numbers moved.

**Never update the baseline to make a failing run pass.** If a regression is
acceptable — a deliberate precision/recall trade, say — record that reasoning
in the promoting PR. A baseline edited to silence a failure is worse than no
baseline, because it looks like the gate is working.

## Known failures

`known-failures.json` registers corpora cognium-dev currently fails on, each
tied to an open defect. It exists so a corpus that aborts cannot hold the whole
gate red — a gate that is red every night stops being read.

The register is empty as of 2026-10-22. The three 2026-09-21 entries (PyGoat
regex crash, NodeGoat hang, Vulnerability-goapp hang) were removed because
cognium-dev 4.17.0 finishes those scans. Their scores are in
`results/2026-10-22/` and are not in `detection-quality.json`, so the nightly
records them and does not gate them. A labelled case the scan does not detect
on one of those corpora is still logged: `compare-baseline.mjs --defects`
writes it, and the workflow files one issue for the set. A miss already named
in this baseline's `missed_cases` is the accepted gap and is not logged again.

## Daily coverage

`coverage.json` is the set of labelled vulnerable cases a daily scan has
detected. The nightly adds to it and does not remove from it. A later run
that misses a case in that file fails, even when the corpus is not in
`detection-quality.json`. Cases the scan has never detected stay out of the
file; they are the defect log, not the coverage bar. The file starts empty
and fills on the first nightly that records `detected_cases`.

It is an **exemption register, not a way to make a red gate green.** Four rules
keep it honest, all covered by tests:

| Situation | Outcome |
|---|---|
| Listed corpus fails with the recorded error | suppressed, reported under "known failures, not gated" |
| Listed corpus fails with a **different** error | **fails** — "pygoat is broken" must not cover pygoat breaking in a new way |
| Unlisted corpus fails | **fails** |
| Listed corpus **starts working** | **fails** — the exemption is stale and must be removed, or that corpus silently stops being gated |

That last rule is the important one. Without it the register rots: the engine
gets fixed, nobody notices, and the corpus quietly drops out of the gate while
every run stays green.

Adding an entry requires an open issue. Removing one is the expected outcome of
fixing that issue — the gate will tell you when it is time.
