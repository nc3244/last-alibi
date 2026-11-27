# Case-designer review 001 — three-minute case

Date: November 27, 2026. Author/runner: actual production-role execution
`/root/case_designer`, dispatched by `/root` through `collaboration.spawn_agent`.
The underlying model identifier is inherited and was not supplied to this role.

**Recommendation:** retain the owner-selected v0.4.0 three-minute prototype for
the review, verify its deterministic boundaries independently, and describe
unmeasured agent/player benefits honestly. This is an agent recommendation, not
human acceptance, canon approval, a release approval, or a course gate decision.

## Reviewed source and execution boundary

- Build/config: **v0.4.0 / case-180s-v1**.
- Engine/source hash recorded in the existing offline report:
  `e06c63725ff4d4bf5262aba584a36d244a48ef1c20e8c60472c639f1a4f8bd14`.
- Report inspected: `artifacts/offline-evaluation.json`, evaluated at
  `2026-11-27T22:59:49.882Z`; it reports 8/8 offline scenarios, zero live calls,
  and $0 runtime API cost. These are prior developer results, not tests run by me.
- Git base HEAD inspected: `1c571c8d81996471144e4b70709a17d3951c5f95`.
  The implemented source is in the working tree; this base commit alone does not
  identify the playable. Use the source hash and subsequent QA report together.
- Read: project/role instructions, current GDD/configuration, case, rules,
  session clock, HTTP/provider/interview boundaries, guidance, relevant test
  definitions, and the offline report.
- Used bounded read commands (`cat`, `rg`, `sed`, `git rev-parse`) and scoped
  `apply_patch` writes. I did not run tests, arbitrary scripts, model requests,
  networking, Git mutations, or child agents. The role restriction is an
  **instruction-level policy, not an operating-system sandbox**.

## Source-level findings

| Finding | Evidence | Implication / recommendation |
|---|---|---|
| The win condition matches the selected version. | `accuse` in `server/engine.mjs` accepts an active case with time remaining, requires Mara plus `dock-frame`, `badge-log`, and `break-frame`, and ends immediately as `solved`. | Keep this clear rule. Wrong or unsupported submissions fail once; the UI should not imply every submission wins. |
| Essential evidence does not depend on a cooperative interview or a narrow live-camera moment. | Each camera's first sweep saves its fixed incident record regardless of current route tick; the historical `time` is separate from `capturedAt`. | Preserve permanent incident buffers. Refusal/fallback cannot remove the objective solve path. QA should rerun the late-recovery test. |
| The three records connect presence, access, and an alibi contradiction. | Dock footage puts Mara with Reed at 23:42; her assigned badge opens the dock at 23:44; the break-room record contradicts her claimed location. | Present this as the designed fixed-case evidence rubric. Do not treat nervousness or ordinary movement as proof. |
| Innocent secrets have independent exonerating records. | The maintenance record places Ivo at his bench 23:39–23:50; the break-room record places Lena asleep 23:40–23:49, covering the approximate 23:45 murder. | Keep the unauthorized repair and sleeping distinct from guilt. The maintenance record is optional under the current engine rubric. |
| Time fairness is explicit in code, but needs the independent HTTP test run. | `advanceClock` expires at zero; `session-clock.mjs` excludes only paused intervals; the HTTP layer pauses the interviewed session around resolution and resumes in `finally`. | Require one-millisecond/zero-boundary, reload, client-timer-tampering, isolated-session, and delayed/fallback tests before reporting timer readiness. |
| Every sixth action can attack only after a visible preceding warning. | `isAttack`, `warning`, and `step` use the same action index. A protected wait costs 8; a zero-power lock cannot hold. | Preserve telegraphing. At exactly 8 power the action drains to zero and fails, so external testing should check whether that edge is understood. |
| The fastest objective solve path can bypass both interviews and the first breach. | Required records can be collected in three sweeps; the engine does not require a claim or defense before accusation. The prior offline win trace even completes four sweeps with zero defenses. | This is a factual scope limitation, not a broken win rule. In the recording, play an interview/confrontation/defense route to show the intended loop. Do not claim the agent is necessary for every win or that survival pressure is already proven. Do not change the accepted rules in this role run. |
| Local adaptive selection differs from the baseline in one inspectable memory scenario, not in unrestricted generated language. | The offline trace chooses `mara_recall` versus `mara_revision`; `interview.mjs` selects canonical legal claim IDs; `provider.mjs` uses the same enum contract for a model. | The evidence establishes that specific selection difference only. Live-model understanding, paraphrase benefit, perceived consequence, latency, and player preference remain unmeasured. |
| Lena's public description is ambiguous against the timeline. | `WORKERS.lena.description` says “Last person to see the auditor alive.” Yet Lena is recorded asleep 23:40–23:49 while dock footage places Mara with Reed at 23:42. | QA should independently assess this wording. A minimal neutral proposal is **“Handles the overnight cleaning rounds.”** This proposes no new crime fact and avoids implying a proven final witness. **Not applied; Nikhil's narrative acceptance is required.** |

## Human decision and remaining evidence

Nikhil's instruction, “ok lets keep this version,” accepts the existing
three-minute baseline. It is **not** a post-review decision on the findings or
the proposed Lena wording. That decision remains pending. I changed no game,
test, configuration, or canon source.

No external playtest, consent, live provider trial, deployment, remote CI result,
or ideal three-minute completion rate is established by this source review.
The game agent is separate from production agents. This document is evidence
of one actual production-role execution, not all three final production agents.

Next recipient: `qa-reviewer`, through the concrete
[handoff](../handoffs/001-case-to-qa.md). QA should run the permitted offline
checks, report observed results and source hash, and send acceptance advice to
Nikhil without treating that advice as approval.
