# Deep-Dive SDK Pipeline Latency Analysis: Methodology and Findings

## Executive Summary

The thesis's original per-stage latency table (Table 6-7) reported mean, median, p95, and max latency for five SDK pipeline stages, but gave no explanation for why sample size (N) differed across stages, how the statistics were derived, or what drove outliers. This work built two Python scripts to produce a statistically grounded, repeatable replacement: `deep_benchmark_analysis.py`, which fires ten controlled, identical test runs against the live pipeline and captures per-run and per-stage timing data, and `check_run_boundaries.py`, a verification tool. During the first run of this new methodology, a measurement bug was discovered and proven: the script's run-boundary detection let one alert's data bleed across two consecutive "runs," affecting 16 of 36 alerts (44%). The bug was fixed by replacing a generic timing heuristic with a trace-aware completion check, verified to produce zero data bleed (0 of 35 alerts) on a second run. The corrected data also surfaced two genuine findings about the live system: a ~5.4 second dispatch delay traced to an unreachable target in the first session (absent in the second), and an intermittent alert consistent with UDP packet loss, present in only 5 of 10 identical trials. This document records what was needed, what was built, what changed, and what each finding means for the thesis.

## 1. Background: Why This Work Was Needed

The thesis originally reported a single table (Table 6-7, "Per-Stage SDK Pipeline Latency") summarizing timing data for five pipeline stages: `consume_deserialize`, `workflow_load`, `policy_match`, `command_dispatch`, and `registry_route_dispatch`. The table showed n, mean, median, p95, and max per stage, with N varying widely (for example, n=439 for `consume_deserialize` versus n=24 for `workflow_load`).

The thesis advisor's feedback identified three gaps in this table:

1. It did not explain why N differed across stages.
2. It did not explain how the mean, median, p95, and max figures were derived.
3. It did not explain or account for outliers.

The data behind Table 6-7 was also accumulated from ad hoc testing sessions over time, not from a fixed, repeatable number of controlled trials. This made it impossible to assess run-to-run consistency or reproducibility. A new, deeper analysis was needed to address all of the above and produce defensible, explainable statistics for the thesis results chapter.

## 2. What Was Built

Two scripts were added to the `scripts/` directory. Both build on the project's existing instrumentation: `StageTimer` (in `nis-thesis-sdk`), which writes one CSV row per completed pipeline stage (`traceId,stage,startTime,endTime,durationMs`) to two separate output directories, `WorkflowEngine/benchmark_output/` and `ModuleRegistryLifecycleManager/benchmark_output/`. The pre-existing `scripts/summarize_benchmark.py` is what originally produced Table 6-7 by aggregating all rows in those CSVs with no run-level separation.

### 2.1 `scripts/deep_benchmark_analysis.py`

**What it is**: an orchestration and analysis script that runs the SDK's end-to-end alert pipeline multiple times under controlled, identical conditions and produces a structured latency report.

**What it does**: it fires the project's existing `simulate_all_sources.py --source all` command (which sends one fixed alert from each of five simulated sources: Suricata, Zeek, Maltrail, Fail2ban, Sysmon) a configurable number of times (10 by default), isolates each run's resulting StageTimer rows, and writes a Markdown report (`deep_analysis_report.md`) with three sections:

1. **Per-run tables**: one table per run, showing n, mean, median, p95, and max per stage for that run only.
2. **Per-stage deep-dive tables**: one table per stage (so `consume_deserialize` gets its own table, etc.), with one row per run plus a "Pooled" row (every individual duration across all runs combined) and an "Across-run" row (the distribution of the 10 per-run means, i.e. run-to-run variability rather than within-run variability).
3. **End-to-end per-alert total**: the same per-run and pooled/across-run treatment applied to the sum of all five stages for each complete alert trace.

Raw per-run CSV slices (`run_01.csv` through `run_10.csv`) are also saved for reproducibility and later re-analysis.

**How it works**:

- It assumes the live pipeline (RabbitMQ, the modules, WorkflowEngine, ModuleRegistry) is already running; it does not start these services itself.
- Before firing each run, it records ("watermarks") the current row count of every `benchmark_run_*.csv` file in the two watched output directories. This is necessary because both WorkflowEngine and ModuleRegistryLifecycleManager are long-running Java processes that resolve their StageTimer output path once and cannot be redirected to a fresh file per run without restarting them.
- It then invokes `simulate_all_sources.py --source all` as a subprocess.
- It polls the watched CSVs until it determines the run's data has fully arrived (see Section 3 for how this determination was fixed), then treats every row appended since the watermark as that run's data.
- After all runs complete, it computes statistics (mean, median, p95 using the same `statistics.quantiles(..., method="inclusive")` approach as `summarize_benchmark.py`, max) and writes the three-section Markdown report described above.

Key command-line options: `--runs` (default 10), `--source` (default `all`), `--settle-seconds`, `--poll-interval`, `--max-wait`, `--pause-between-runs`, `--out-dir`, `--watch-dir` (repeatable, defaults to the two known output directories).

### 2.2 `scripts/check_run_boundaries.py`

**What it is**: a diagnostic script used to verify whether the per-run CSV slices produced by `deep_benchmark_analysis.py` are correctly isolated, i.e. whether any run's data bled into an adjacent run's file.

**What it does**: for each `run_NN.csv` file, it reports the time window (minimum and maximum `startTime`) covered by that run's `registry_route_dispatch` rows (the only stage with populated timestamps; the other four stages are written without timestamps by the current instrumentation), flags rows that look like stragglers from a previous run, and checks whether consecutive runs' time windows overlap.

**How it works**: it parses each CSV's `startTime` column, computes per-run time windows, and compares the end of run N against the start of run N+1. This timestamp-overlap check proved too narrow on its own (see Section 3); the more reliable diagnostic that was actually used to confirm and then verify the fix was a direct check of whether any single `traceId` appears in more than one run file, since each alert fires exactly once per run and should never span two run files if the capture boundary is correct.

## 3. The Measurement Bug: Cross-Run Data Bleed

### 3.1 Root cause

The first version of `deep_benchmark_analysis.py` decided a run was finished using a generic heuristic: if no new CSV rows appeared for `--settle-seconds` (4 seconds by default), the run was considered complete, capped at `--max-wait` (60 seconds).

This heuristic does not account for how `ModuleRegistryLifecycleManager` processes commands: it routes dispatched commands one at a time, and in the first test session, each command routed to an unreachable target (consistent with a disconnected SDN controller; see Section 5) blocked for approximately 5.4 seconds before being logged. If an alert produced several commands and the fast ones wrote quickly while a slow one was still blocked, a 4-second gap in writes could occur before that slow command finished, causing the script to wrongly declare the run complete and begin firing the next run's alerts. The slow command's row, once finally written, fell within the next run's watermark window and was attributed to the wrong run.

### 3.2 Evidence

Direct inspection of the first session's 10 raw run CSVs confirmed this: `traceId 6ccc233a`'s `command_dispatch` rows were written during what the script labeled "run 6," but its corresponding `registry_route_dispatch` row did not complete until it was captured inside `run_07.csv`. A systematic check across all 10 run files found that **16 of 36 distinct real alerts (44%) had rows split across two consecutive run files.**

### 3.3 The fix

The completion check was changed from a generic quiet-period heuristic to a trace-aware one. For every alert seen in a run (identified by its `consume_deserialize` row, excluding heartbeat traceIds prefixed `hb-`), the script now tracks whether that alert's `registry_route_dispatch` row count has caught up to its `command_dispatch` row count, since each dispatched command produces exactly one route attempt. The run is not allowed to close until every alert it fired satisfies this condition, with the quiet-period check retained only as an additional buffer afterward. Default timing parameters were also increased (`--settle-seconds` from 4 to 5, `--max-wait` from 60 to 90) to give slow dispatches more room.

### 3.4 Verification

The fix was smoke-tested with a synthetic scenario reproducing the exact failure pattern (two commands per alert, the second resolving six seconds later via a fully decoupled background process), confirming both the fast and slow rows landed in the correct run. It was then verified against a second live 10-run session: **0 of 35 real alerts had data split across run files**, and every alert's `command_dispatch` count matched its `registry_route_dispatch` count exactly (0 mismatches).

## 4. Results: Before and After

| | Session 1 (buggy script) | Session 2 (fixed script) |
|---|---|---|
| Alerts split across run files | 16 of 36 (44%) | 0 of 35 (0%) |
| `registry_route_dispatch` typical max | ~5,417 to 5,434 ms in every run | 46 to 99 ms |
| End-to-end per-alert total (complete traces) | Often ~10,858 to 10,876 ms (multiple of ~5.4s timeouts), up to 21,678 ms | 25 to 329 ms |
| Alerts seen per run | Inconsistent due to bleed, not independently interpretable | 3 alerts every run; a 4th alert present in 5 of 10 runs |
| `command_dispatch` n per run | Bimodal 9 or 21, partly a bleed artifact | 9, 15, or 21, explained by alert presence/absence (Section 5.2) |

The large drop in `registry_route_dispatch` and end-to-end latency between the two sessions reflects a change in test environment, not the bug fix itself; see Section 5.1.

## 5. Key Findings for the Thesis

### 5.1 Why registry_route_dispatch was dominated by a ~5.4 second outlier cluster (Session 1)

In every run of Session 1, `registry_route_dispatch` showed a clearly bimodal distribution: median consistently 0 ms, but max consistently in a tight 5,417 to 5,434 ms band. This matches the project's own `TESTING_GUIDE.md`, which documents that Maltrail's `INITIATE_MITIGATION` command has no real SDN controller connected in the test environment and logs "module offline." The cluster is consistent with a fixed connection/retry timeout being hit on dispatches to that unreachable target, not genuine SDK dispatch cost.

In Session 2, this cluster is absent; all `registry_route_dispatch` durations are under 100 ms. This is consistent with the dispatch target becoming reachable (a real or stub controller) between sessions, but this has not been confirmed and should be stated explicitly in the methods section, since it changes what the Session 2 numbers represent.

### 5.2 Why N varies per stage

N differs across stages for two distinct reasons, which should both be stated in the methodology section:

1. **Structural (expected)**: each stage counts a different unit of analysis. `consume_deserialize` fires once per raw message (including any later rejected). `workflow_load` and `policy_match` fire once per alert that reaches workflow matching. `command_dispatch` and `registry_route_dispatch` fire once per response command, and one matched alert can trigger multiple commands, so these two stages have the largest N.
2. **Delivery reliability (Session 2 finding)**: across 10 identical trials firing the same fixed 5-alert batch, three alerts appeared in every single run with stable, reproducible command counts (4, 4, and 1 commands respectively). A fourth alert appeared in only 5 of 10 runs. With the Section 3 bug ruled out as the cause, the most plausible explanation is UDP packet loss: two of the five simulated sources (Maltrail, Sysmon) are sent over UDP with no delivery guarantee, and `TESTING_GUIDE.md` already documents UDP delivery as a fragile point in this test setup. This should be reported as a separate delivery-reliability finding (a 50% arrival rate over UDP in this harness across 10 trials) rather than folded into the latency tables, since an alert's presence or absence changes N for reasons unrelated to processing speed.

One outlier remains unexplained: in the one run where the fourth alert arrived with a different command count (6 instead of the usual 12), no root cause has been established. This should be reported as a single unexplained outlier, not generalized into a claim.

### 5.3 Why workflow_load decreases across runs

In both sessions, `workflow_load`'s per-run mean shows a declining trend across the 10 runs (for example, Session 2: 16.7, 14.7, 9.5, 7.5, 4.3, 4.5, 7.3, 4.5, 4.5, 3.3 ms). This pattern is consistent with JIT compilation or file-cache warm-up rather than random variation. Pooling all 10 runs as statistically interchangeable, as the "Pooled" and "Across-run" rows currently do, blends warm-up cost into what should be a steady-state figure. The thesis should either exclude the first one or two runs as warm-up, or report the trend explicitly.

### 5.4 Statistical caveats for low-N stages

`workflow_load` and `policy_match` have only 3 to 5 observations per run. At this sample size, p95 and max are unstable point estimates (p95 of 3 to 5 points is close to the single highest value), not stable percentiles. This should be stated as an explicit caveat alongside any table reporting these figures.

### 5.5 Heartbeat traces

Some `consume_deserialize` rows have `traceId` values prefixed `hb-` (for example `hb-631782d7-...`). These are module heartbeat events, not real alerts; they never proceed past `consume_deserialize` and would be miscounted as "incomplete traces" if not filtered out. This is noted as an observation; filtering these from the analysis has not yet been implemented in either script.

### 5.6 Relation to the previously cited end-to-end figure

An earlier draft of the thesis cited an end-to-end latency figure of approximately 1,672 ms from a single test. None of the 10 controlled runs in either session reproduce that figure directly. Session 1's complete-trace totals range from 25 ms to 21,678 ms depending on how many commands hit the unreachable target; Session 2's range from 25 ms to 329 ms. The 1,672 ms figure's originating conditions should be identified and reconciled with, or replaced by, the data in this report before it is cited again.

## 6. Methodology Review

Two independent five-advisor review panels (an internal LLM Council process) were run against this work to pressure-test it before it was finalized:

1. **Is unequal N across stages a problem?** Verdict: no. All five advisors and all five peer reviewers agreed unequal N is structural, not a flaw, and that subsampling or restricting to alerts with all five stages present would discard real data and introduce survivorship bias. The main recommendation adopted was to state each table's unit of analysis explicitly, which is reflected in Section 5.2 above.
2. **Was the first 10-run dataset thesis-viable as collected?** Verdict: not as-is. The panel's strongest finding (independently ranked highest by peer reviewers) was that the per-run count variability, not the timeout cluster, was the more serious open question, since it meant the "typical" structure of a run's data was not yet known. This directly motivated the investigation in Section 3 that found and fixed the watermarking bug.

## 7. Recommendations for the Thesis Write-Up

1. State explicitly which test condition (dispatch target connected or disconnected) produced each dataset cited in the results chapter; the two are not directly comparable without this label.
2. Report `registry_route_dispatch` and any end-to-end total conditioned on whether the dispatch target was reachable, not as one blended figure, if both conditions are reported.
3. State the unit of analysis per stage (messages, alerts, or commands) in the methodology section to explain why N differs structurally.
4. Report the UDP delivery-reliability finding (Section 5.2) as a separate result from the latency tables.
5. Exclude or flag the first one to two runs in any pooled `workflow_load` statistic, or report the warm-up trend explicitly.
6. Add a caveat on p95 and max for stages with N below approximately 10.
7. Identify and reconcile the previously cited 1,672 ms figure with the data in this report.
8. Confirm what changed in the test environment between Session 1 and Session 2 before citing Session 2's lower latency figures as representative.

## 8. Open Items

- Root cause of the single 6-versus-12 command count outlier in Session 2, run 6, is not established.
- Confirmation of what changed in the dispatch target's reachability between sessions is pending.
- Filtering of heartbeat (`hb-`) traces from incomplete-trace counts has not been implemented.

## Appendix: Files and Usage

| File | Purpose |
|---|---|
| `scripts/deep_benchmark_analysis.py` | Fires N controlled runs and produces the deep-dive Markdown report plus raw per-run CSVs. |
| `scripts/check_run_boundaries.py` | Verifies per-run CSV time windows for overlap or stragglers, given a directory of `run_*.csv` files. |
| `scripts/summarize_benchmark.py` | Pre-existing script; aggregates all rows in given CSV files or directories into a single summary (the basis of the original Table 6-7). |
| `nis-thesis-sdk/.../telemetry/StageTimer.java` | Pre-existing instrumentation; writes one CSV row per completed pipeline stage. |

To run a new 10-run session (pipeline must already be running):

```bash
python3 scripts/deep_benchmark_analysis.py
```

To verify run isolation against a completed session's output:

```bash
python3 scripts/check_run_boundaries.py <output-dir-containing-run_*.csv>
```
