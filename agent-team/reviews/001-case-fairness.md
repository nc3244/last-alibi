# Independent QA review 001 — three-minute case

Date: November 27, 2026. Actual reviewer: `/root/qa_reviewer`, dispatched by
`/root` through `collaboration.spawn_agent` after the completed
[`case-designer` handoff](../handoffs/001-case-to-qa.md). The model identifier is
inherited and was not supplied to this role.

**Result:** the approved offline checks passed on the handed-off v0.4.0 build.
Retain the owner-selected three-minute mechanics, disclose the two findings
below, and obtain Nikhil's decision on the wording recommendation and review.
This is an agent recommendation, **not** human acceptance, release approval,
production scope approval, or a course gate decision.

## Source identity and actual execution

Build/config: **v0.4.0 / case-180s-v1**.

Regenerated source hash:

`e06c63725ff4d4bf5262aba584a36d244a48ef1c20e8c60472c639f1a4f8bd14`

This exactly matches the designer's handoff hash. The regenerated evaluator
timestamp is `2026-11-27T23:12:06.448Z`. The inspected Git base HEAD was
`1c571c8d81996471144e4b70709a17d3951c5f95`; the playable implementation was in the
working tree. The base commit alone does not identify the reviewed game.

Commands actually executed by this QA role:

```sh
npm test
npm run evaluate
```

| Check command | Observed result |
|---|---|
| `npm test` | Exit 0; **40 tests, 40 passed, 0 failed**, total about 5.14 seconds |
| `npm run evaluate` | Exit 0; **8/8 offline scenarios passed**, **0 live calls**, **$0 runtime API cost** |
| Regenerated hash versus routed input | Identical; no source mismatch |

Read access used bounded `cat`, `rg`, `sed`, and `git rev-parse` commands. This
review writes only this file and the approved evaluator output
`artifacts/offline-evaluation.json`. No game, UI, canon, configuration, or test
source was edited. No secrets, provider calls, external networking, Git
mutations, publication, external messages, or child agents were used. Approved
tests use local loopback HTTP fixtures and simulated providers. This was an
**instruction-level tool/write policy, not an operating-system sandbox**.

## Independent acceptance evidence

| Boundary | Observed test/source evidence | Assessment |
|---|---|---|
| Immediate supported case | Engine test “a supported case wins immediately in either mode, without waiting for dawn”; both offline early-win scenarios | Pass. A correct culprit and all three collected objective records produce `solved` while time remains; no dawn/action-24 gate. |
| Exact deadline and late submissions | Engine one-millisecond/zero-boundary test; HTTP countdown/tampering test | Pass. One millisecond remaining can win. Exactly zero becomes `timeout`; a later action cannot add evidence and a late accusation cannot replace that outcome. |
| Reload/client timer tampering | HTTP test supplies client `durationMs`, `remainingMs`, and `timerRunning` values and reads the same session over time | Pass. The server's 180,000 ms budget remains authoritative. Reads/actions do not restore elapsed time. Hidden-tab behavior was inspected at the server-clock boundary, not exercised in a browser by this role. |
| Isolated state and clocks | Separate-session HTTP test plus controlled-clock pending-interview test | Pass. Power, claims, evidence, usage, and clocks stay session-local. The pending interview retains 10,000 ms while a second session expires. |
| Pending generation and fallback | Pending-world/overlapping-commit test; real five-second abort test; controlled-clock timeout/fallback test | Pass for the simulated upstream. The actual production `AbortSignal` fired after about **5,003.7 ms**. The fallback committed one claim, one tick, and one ordinary 2-power interview charge. Pending generation did not advance the world or consume the interviewed session's player time. This is not measured live-provider latency. |
| Knowledge and output validation | Per-worker context, foreign/unsupported claim, extra state mutation, and invented-recall tests | Pass. Output must name a currently legal claim; unshown evidence and unspoken prior statements cannot unlock their gated disclosures/recall. Unsupported model proposals fall back for the same action. |
| Route/defense fairness | Warning-before-breach through 30 actions, ignored-warning, zero-power, exact-exhaustion, and protected-action tests | Pass. Every sixth action has an earlier global warning. A powered lock blocks it; a lock whose action exactly exhausts power cannot hold. No stochastic unseen attack is used. |
| Clue availability and score | Late-recovery, duplicate-sweep, guidance/engine rubric, wrong/weak case tests | Pass. Incident records remain recoverable, duplicates do not add proof, the optional maintenance record does not replace objective proof, and a wrong/unsupported submission fails once. |
| Scripted comparison | Accepted-denial/dock-frame memory test and offline comparison trace | Pass for the specific local comparison: `mara_recall` versus scripted `mara_revision`. It establishes neither live-model usefulness nor novel generated language. |

Source/test references:
[engine tests](../../tests/engine.test.mjs),
[HTTP tests](../../tests/server.test.mjs),
[provider tests](../../tests/provider.test.mjs),
[guidance tests](../../tests/guidance.test.mjs),
[offline report](../../artifacts/offline-evaluation.json),
[authoritative rules](../../server/engine.mjs),
[session clock](../../server/session-clock.mjs), and
[interview validation](../../server/interview.mjs).

## Findings independently confirmed

Priorities below are review priorities, not course grades or gate decisions.

### QA-01 — Medium: interviews and survival pressure are optional on the shortest win route

The designer's concern is confirmed. `step` awards each camera's incident record
on its first sweep; `accuse` requires only the correct suspect and the three
objective evidence IDs. It does not require an interview, a remembered claim,
or a blocked breach. `isAttack` first attacks at action 6. Therefore three
required camera checks followed by a correct submission can win before that
attack. The observed offline win traces use four sweeps, **zero interviews**,
**zero defenses**, and finish with 88 power.

This is **not a broken early-win rule**: the owner explicitly selected immediate
supported wins. It limits what the recording can truthfully claim about agent
necessity and experienced survival pressure. Keep the accepted mechanics unless
Nikhil requests a design change. For the review demonstration, actually play an
interview, an evidence-based follow-up, and a warned defense; compare the actual
selected response with the scripted baseline. External testing should ask
whether players choose these interactions and what value they experience.

### QA-02 — Medium: Lena's unqualified description conflicts with the case timeline

Confirmed in `server/case.mjs`: Lena's description is **“Last person to see the
auditor alive.”** The dock record places Mara with Reed at **23:42**, and the
break-room record places Lena asleep from **23:40–23:49**. As an unqualified
omniscient description, the final-witness claim is unsupported and apparently
inconsistent with those records.

An important visibility limit: the current compact UI renders worker **names
and roles**, not this description. I did not establish that a player currently
sees the phrase on screen. It is nevertheless included in public worker data
and in `interviewContext`'s selected worker object, so it can pollute the live
model's context or a later UI that displays descriptions.

Recommendation: after Nikhil accepts the narrative edit, replace only the
description with the designer's neutral **“Handles the overnight cleaning
rounds.”** Do not alter the culprit, evidence, timeline, or innocent alibi.
No correction was applied in this QA run. Any accepted edit needs a fresh source
hash and rerun of the required checks; this identical-hash review covers the
current text as inspected.

### QA-03 — Low: exact remaining-power requirement needs human comprehension evidence

The lock action costs 8 power in the normal protected-wait path, but the engine
requires **positive power remaining after the charge**. Exactly 8 available
power drains to zero, unlocks, and loses if a breach is due. The regression test
passes and confirms the designed rule. Whether a new player understands this
edge has not been measured. Keep it in the external-playtest question rather
than calling the interface proven intuitive from automated checks.

## What this review does not establish

I did not perform a browser playthrough, a human playtest, a live model call,
hosting deployment, provider pricing verification, GitHub push/CI check, or a
third production-agent run. Local mocks and loopback fixtures are not deployed
live-model evidence. The actual two-role handoff is inspectable here, but its
existence does not complete the rest of the G2/G3 package.

The three-minute duration is owner-selected tuning. These passing checks do not
measure whether a new player can read, investigate, and submit within that time,
whether the game is tense, or whether the model improves the experience.

## Recommendation and human decision

**QA recommendation:** retain the tested v0.4.0 mechanics for the prototype;
carry QA-01 as an explicit design/evaluation limitation, seek acceptance of the
minimal QA-02 wording correction, and test QA-03 with an actual consenting
external player. The local deterministic boundary checks have no observed
failures. Required live/deployed evidence and human-experience evidence remain
separate work.

**Nikhil's decision on this completed handoff/review: pending.** His earlier
“ok lets keep this version” accepts the three-minute baseline; it is not a
post-review decision on QA-01/QA-02/QA-03. Record his actual dated accept,
reject, or change decision after he reviews these findings. No agent accepts
canon, merges a PR, publishes a build, locks production scope, or approves a
course gate on his behalf.
