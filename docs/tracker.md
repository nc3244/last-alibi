# G2/G3 working tracker — November 27, 2026

**Three-minute gameplay version accepted by Nikhil; full production scope and
post-review decision pending.** This is a local staging
tracker, not a claim that Asana has been updated. Transfer these rows, dependencies,
acceptance criteria, PPP, and risk links to the course tracker and add actual URLs.

The pasted assignment specifies combined G2/G3 review, November 30 live reviews,
Alpha Wednesday December 2, Beta Friday December 4, and Gold recording Saturday
December 5. These override this working plan's old December 6/20 assumptions.
The November 24 announcement confirms the post deadline: **Saturday November 28,
2026, 11:59 p.m.** Confirm the deadline timezone in CourseWorks. The post's
Changes since G1 section must include **Game agent position: in the game.**
No position switch is proposed. The game agent is separate from the three final
production agents; G2/G3 still asks to show the two starter agents and a handoff.

| ID / task | Owner role | Due / status | Acceptance | Dependencies | Evidence / PR or test |
|---|---|---|---|---|---|
| P01 First playable | Engineering; Nikhil accepts | Nov 27 / timed v0.4.0 implemented locally | Four cams, three workers, 180-second case deadline, immediate supported-case win, warning/door/power, timeout/wrong-case/breach endings | G1 design | `server/`, `public/`, `tests/engine.test.mjs`; PR pending |
| P02 Deterministic CI | Engineering / QA | Nov 25 / 42 local tests passed; workflow prepared | Tests pass on each PR in Node 22 and 24; attach actual green run | P01; push | `.github/workflows/ci.yml`; remote run pending |
| P03 Deploy and evaluate game agent | Runtime AI / Nikhil | Nov 26 / pending provider and hosting | Deployed model call; isolated sessions; forced-timeout fallback; validated output; up to 12 attempts / $0.10 per run; outcomes, failures, tokens, latency, cost; scripted comparison | P01; exact model/prices/key; approved hosting | `docs/configuration.md`, `docs/live-evaluation.md`; deployed/live result pending |
| P04 External playtest | Nikhil / research | Nov 27 / pending | Consent, anonymous code, observed behavior before interpretation, exact build/config, finding linked to change | P01 | `docs/playtest-log.md`; session pending |
| P05 Two starter agents + routed handoff | Nikhil / production | Nov 27 internal target / both executed; human decision pending | Run bounded roles; preserve actual handoff/review and Nikhil's dated decision | P01; instruction-level command/write policies | [Actual handoff](../agent-team/handoffs/001-case-to-qa.md), [QA review](../agent-team/reviews/001-case-fairness.md); human decision pending |
| P06 Review recording and post | Nikhil / EP | Nov 28, 11:59 p.m. / script, draft and silent clip prepared; timezone to confirm | 3–5 min, core loop played, deployed game-agent-v-baseline trace, external observation, handoff decision, CI/live ledger, scope/decision request; exact position line under Changes since G1 | P02–P05 | [Script](recording-script.md), [post draft](g2-g3-post-draft.md), [clip manifest](../artifacts/recording-manifest.json); final narration/upload/post pending |
| P07 Three Braintrust replies | Nikhil | Nov 30 / pending | Three posts with <3 replies; watch recording, verify one repo claim, observation before proposed cause | Classmates' posts | External replies pending; do not execute cloned tools |
| P08 Gate feedback and corrective plan | Nikhil / EP | Dec 1 / pending | Read actual Gate decisions issue; record feedback/corrections; no self-approval | Review | Issue link pending |
| P09 Alpha | Engineering / QA; Nikhil accepts | Dec 2 / pending | Clean checkout wins immediately in both modes; 180-second deadline and interview pause pass; warnings understood in external test or fix linked; all deterministic CI green | P02,P04,P08 | Acceptance run / PR pending |
| P10 Beta | QA / Nikhil | Dec 4 / pending | No blocking survival/UI bugs; live selector meets declared limits or fallback scope explicitly chosen; second external retest; docs/run commands verified | P03,P05,P09 | Retest and scope decision pending |
| P11 Gold recording/package | Nikhil / release | Dec 5 / pending | Reproducible local playable, passing CI for submitted commit, evidence links resolve, 3–5 min final recording, known issues and final scope recorded | P10 | Build tag/recording pending |
| P12 Third final production agent | Nikhil / production | Dec 2 internal target / third role prepared, execution pending | Three distinct production agents configured and evidenced; game agent excluded; bounded engineering role integrated with actual handoffs and human acceptance | P05; runner permission enforcement | `agent-team/engineering-agent.md`, `agent-team/roles.json`; execution pending |

## Triggered fallbacks

| Trigger | Concrete action | Preserved experience |
|---|---|---|
| One interview exceeds 5 seconds, refuses, or returns invalid output | Use scripted reply for that same action; show/export source and failure reason; no extra tick | Fair survival and fixed evidence |
| Session reaches 12 attempts or next reservation exceeds $0.10 | Stop model traffic for that session; scripted fallback for remaining interviews | Same complete case/route |
| No funded/configured model or deployed call by Nov 26 | Keep explicit local-rule mode and baseline playable; record the unsatisfied deployment/live requirement and request instructor guidance before the Nov 28 post | Playability; **does not satisfy the required deployed game agent** |
| Model paraphrase evaluation adds no value beyond script | Retain fixed case and fallback; Nikhil decides whether the selector is worth keeping; state hypothesis unsupported | Survival/deduction; G2 hold risk remains explicit |
| External player misses the first warning or cannot find next-turn door control | Increase warning/control prominence; replay with a new player or record the unanswered question | Warned, avoidable threat |
| P0 solvability/power failure discovered by Alpha | Freeze other work, restore last passing deterministic costs/routes, replay both modes | Complete survive-and-solve path |
| Behind schedule at Alpha | Cut camera-detail polish and secondary dialogue; add no new nights/rooms/engine port | Core loop, evidence, validation, baseline |
| Course-approved hosting unavailable by Nov 26 | Preserve local build; seek deployment guidance and state the missing deployed-call evidence in the Nov 28 review package | Reproducible playable; deployment requirement remains unmet |

## Weekly PPP — week of November 23

**Progress:** cloned G1 repository; implemented first playable, bounded interview
selector/local rule preview, trace export, deterministic test suite, offline
evaluation, original camera/UI/audio assets, and assignment-document scaffolding.
The owner accepted the three-minute version. Two actual starter production roles
ran with a routed handoff and independent QA review; the QA role observed 40/40
tests and 8/8 scenarios. Two additional evaluator tests bring root's local suite
to 42/42. A nonbillable live-readiness check confirmed local rules/zero live
calls. A 61.3-second silent gameplay clip, narration script, session card, and
discussion draft are prepared.

**Plans:** obtain an external playtest; deploy and measure a live game agent;
record Nikhil's decision on the completed starter handoff; prepare/evidence the third
production agent for the final; push/review changes so CI runs remotely; migrate
this proposed plan to the course tracker; record and post by Nov 28, 11:59 p.m.

**Problems:** no live credentials/model selected, no external-player or human
handoff decision evidence, no deployed model call, remote CI pending, course
deadline timezone to confirm, and school repository unavailable: read returned
404 and requested creation was denied by the organization's permissions.

The pasted assignment names `columbia-university-ai-games/final-<github-login>`;
work currently lives in the requested `nc3244/last-alibi` checkout. Do not assume
the latter is the correct graded destination or change visibility to compensate.

## Decision request for the review

G2 approval would authorize continuing the demonstrated survival/deduction loop
with the bounded interview selector, subject to actual playtest/live evidence.
G3 approval would authorize the single-case scope and milestone acceptance checks
above as Final. Only the course reviewer can approve gates; Nikhil approves his
production baseline. A Hold needs named corrective evidence, such as a tested
solve path, readable defense warning, missing live/agent comparison, or missing
external playtest/handoff. This file records no approval.
