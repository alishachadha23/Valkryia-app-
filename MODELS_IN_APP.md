# Models in the app

The statistical models tested in the lab (`C:\valkryia_models`, report in `results\REPORT.md`) now run
**on the phone, in TypeScript**, in `src/logic/models/`. There is no Python server. Only the raw data she
enters (period starts and ends, daily logs, profile) is synced to Supabase. No computed result (dates,
phases, patterns, flags) is ever uploaded.

**Where the numbers come from**
- Every constant is in `src/logic/models/constants.json`, a copy of the lab's `results\app_export\model_constants.json`.
- That file was made by `scripts\stage7_export.py` on 27 December 2026 (lab commit `8d00c2e`).
- Each constant there is `{value, source}`, where source names the lab file it came from.
  - "ASSUMPTION" marks a value the lab chose without a medical source.

**How the app is checked against the lab**
- `src/logic/models/models.test-vectors.test.ts` replays the lab's 185 test cases from `test_vectors.json`. Tolerances:
  - days and probabilities: 1e-6;
  - p-values: 1e-9 relative;
  - whole-day windows, alarms and flag decisions: must match exactly.
- Run with `npm test`.

**Which population she is compared with** (`constants.profiles`; this is an app choice, an ASSUMPTION):
- **PCOS answer:** the simulated PCOS-like users.
- **Perimenopause answer:** the simulated perimenopause-like users.
- **Everyone else:** the real Marquette data.

---

## A. Cycle card: typical length and "usually between X and Y days" (`cycle.ts`)

**Model**
- Typical length:
  - with 1–2 cycles, shrinkage towards the population average with k = 1;
  - from 3 cycles, her median.
- Range: her median ± 1.28 × a "shrunk SD", which blends her SD with the population SD counted as 3 pseudo-cycles.
  - This was the only range that held about 80% of her next cycles at every history length.

**Constants:** k, the 3-cycle switch and the populations' mean and within-woman variance.
- Sources: `results\a_bootstrap.csv`, `results\a_typical.csv`, `results\a_spread.csv`, and `pop_params()` on the lab's cleaned cycles.
- The 3 pseudo-cycles is a lab ASSUMPTION.

**Known weaknesses**
- For PCOS-like users the range is wide: about 37–44 days in the simulation.
- The PCOS and perimenopause populations are simulated, not real.

**Rerun with real data:** `scripts\run_a.py` on Valkryia's own cycles, with populations per onboarding answer.

## B. Next period: most likely date and 80% window (`cycle.ts`)

**Model**
- The lab winner was the hierarchical Bayesian model, where each woman has her own mean and her own spread.
- PyMC can't run on a phone, so the app uses a closed-form version:
  - the conjugate normal / scaled-inverse-chi-square model;
  - made robust to odd cycles by iterative re-weighting (Student-t cycles), 30 fixed iterations.

**Constants:** four prior numbers and the Student-t degrees of freedom, for Marquette and for the simulation.
- They come from the **converged** PyMC fits on all women, refitted on 27 December 2026 with 3,000 tuning steps, 2,000 draws, target_accept 0.95 and the centred form:

| Fit | Highest R-hat | Lowest effective sample size |
|---|---|---|
| Marquette | 1.0009 | 1,593 |
| Simulated | 1.0035 | 751 |

- Sources: `results\*_hier_pymc_summary_v2.csv`.

**How close the closed form is** (`results\closed_vs_pymc_summary.csv`):

| Dataset | Typical error, PyMC vs app | Window coverage, PyMC vs app |
|---|---|---|
| Marquette | 2.13 vs 2.16 days | 86% vs 83% |
| Simulated | 7.96 vs 8.09 days (a statistical tie) | 82% vs 78% |

**On screen**
- The most likely date and the window "usually somewhere between X and Y", labelled as an estimate.
- If her own spread is above 4 days (the lab's irregular cut-off, an ASSUMPTION), a gentle note says her cycles vary a lot, so the dates are a rough guide. It quotes the tested coverage, "about 7 in 10".
  - The tested coverage ranged from 68% to 74%: Marquette irregular women, and the simulated irregular, PCOS-like and perimenopause-like users.

**Known weaknesses**
- Windows for irregular users catch only about 7 in 10 periods; PyMC's caught 84% for simulated irregular users.
- PCOS-like windows are about 35 days wide.

**App choices (not tested in the lab)**
- With no complete cycle but a stated cycle length, her stated length counts as one past cycle.
- With neither, the window comes from women like her (Feature G's population).

**Rerun with real data:** `scripts\stage7_hier_converge.py`, then `stage7_compare_closed.py`, then `stage7_export.py`. Then copy the three files from `results\app_export\` into `src/logic/models/`.

## C. Current phase (`phase.ts`)

**Model**
- Phase probabilities from the Feature B prediction.
- This is a deterministic version of the lab's Monte Carlo (`bayes_probs_exact`). It gives the same Brier score on Marquette: 0.2286 against 0.2287.
- Luteal and period lengths come from Marquette.

**Definitions used internally**
- Luteal = from ovulation to the next period.
- "Around ovulation" is ovulation ± 1 day (a lab ASSUMPTION). On screen it is described as a window around ovulation, not as a separate phase.

**On screen:** the most likely phase and its chance in words ("about 7 in 10"). The lab found these probabilities well calibrated (ECE 0.019).

**Not used:** the hidden Markov models. They were trained on simulated true phases that real users never give us.

**Known weaknesses**
- Weak for PCOS-like users.
- Ovulation can't be seen from dates.

## D. Symptom patterns (`patterns.ts`)

**Model**
- Fisher's exact test, two-sided, from the hypergeometric distribution.
- Benjamini–Hochberg at 0.05 across the app's two tests:
  - cramps in the 2 days before and the first 2 days of the period;
  - low mood in the 5 days before the period.
- A pattern is shown only if it passes and the symptom is *more* common inside the window.

**Data rules**
- Only days she actually logged count. A day she didn't log is never treated as "no symptom".
- Cramps are tested after 3 complete logged cycles and low mood after 6.
  - Source: `results\d_app_family.csv`, which checked exactly this setup. Two-sided costs at most 1.5 points of detection against the lab's one-sided test; false alarms stay at 2.7% or below.

**Wording:** "Cramps have tended to come in the days around your period", "From N cycles you logged. This describes your logs, not a diagnosis."

**Known weakness:** the simulated patterns are strong (odds ratio about 27 for cramps). Real ones will be weaker and need more cycles.

## E. Symptom forecast (`forecast.ts`): SWITCHED OFF

**Model:** pooled logistic regression on cycle day, days to the predicted period and her own past rate. The coefficients were fitted on all simulated users.

**Why it's off**
- The coefficients were learned from **simulated symptoms built on assumptions** (`data\SIMULATION_ASSUMPTIONS.md` in the lab).
- `constants.feature_e.enabled` is false, and `symptomForecast()` returns nothing unless a test forces it.

**Before switching it on:** refit on real users' logs, check calibration, and only then set enabled to true.

## F. Flags (`flags.ts`, `rules.json`)

**Model**
- The rule engine is ported from the lab: JSON rules with id, version, a JsonLogic condition, urgency, message template, suggested tests, specialist, medical source and approval status. Unknown operators are refused.
- The z-score change detector raises an alarm when 2 cycles in a row are more than 3 SD from her first 4 cycles (SD floored at 1.5 days, a lab ASSUMPTION).
  - In the lab it detected 46% of changes, with 12% false alarms for regular users.

**What's switched off:** every rule is a **pending placeholder** awaiting gynaecologist review, so nothing is shown.
- `flagsForDisplay()` is the only function screens may use. It returns only approved rules that also name a reviewer and a review date and are not placeholders.
- Tests prove that pending, rejected, retired and fake-approved rules stay silent.

**Before anything is shown:** a gynaecologist must approve rules and thresholds.

## G. "I don't remember my last period" (`unknownPeriod.ts`, `src/logic/estimate.ts`)

**Model:** `bayes_wait`.
- Every day of her cycle is equally likely to be the day she answered.
- Her cycle length follows the population pool:
  - PCOS-like, for a PCOS answer;
  - everyone else, for any other answer.
- Each day without a period rules out dates already passed, so the window moves and narrows daily.

**When she logs a real period:** the real models take over (Feature B).

**Constants:** the simulated cycle-length pools (`data\sim\truth_cycles.csv`, via `scripts\run_g.py`).

**Known weaknesses**
- The pools are simulated.
- The lab's test favours this model, because its joining day is uniform by design.

## Period end question

- When she logs a period start, Home asks **"When did it end?"**. Her options are a date, "not yet" (asked again later, while the period is 2–14 days old) or Skip.
- Without this, period length was unknown for 80% of cycles in the lab.
- The date is saved to `periods.end_date` (`supabase/2026-12-27_period_end.sql`, already run). If that column were missing, the app would save starts only.

## Sample data

- "Load sample data" appears and works only in demo mode, which has no server.
- Every sample record is marked `sample: true`, and the sync code refuses to upload anything marked that way.

## What to rerun once real user data exists

- **When:** there are a few hundred women with 6 or more cycles, including enough PCOS and perimenopause users.
- **Steps:**
  1. Clean the real data the same way as Marquette.
  2. Rerun features A–G.
  3. Refit PyMC until R-hat ≤ 1.01, and redo the closed-form comparison.
  4. Refit Feature E on real symptoms.
  5. Recheck Feature D detection on real logs.
  6. Re-export, then copy `model_constants.json`, `rules.json` and `test_vectors.json` into `src/logic/models/`.
