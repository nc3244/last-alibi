# Risk Register — November 27, 2026

Ratings reflect local implementation evidence, not human playtesting or a live
provider evaluation. Each row states what changed since the G1 proposal.

| Risk | Current / change | Evidence and reason | Trigger / action | Owner |
|---|---|---|---|---|
| Impossible solve route | Medium, updated for v0.4.0 | Three required camera records enable an immediate supported case; scripted/adaptive deterministic routes pass; human timing unmeasured | Any supported-case/deadline regression → fix and rerun before release | Engineering / Nikhil |
| Three-minute reading budget | High, new owner-selected tuning | Nov 27 owner chose a 180-second case deadline and immediate wins. Automated timing works; actual player reading/completion rate is unknown | External player cannot understand/finish within budget → shorten presentation or retune duration with owner | UX / Nikhil |
| Goal and door comprehension | High, unchanged after revision | Nov 27 owner reported too much text and not knowing how to win. Added visible win checklist, 3 clue slots, next-step guidance, and one-click lock. Browser checks pass; owner/external comprehension retest pending | New player cannot state the win conditions or misses first defense → revise action/goal presentation and retest | UX / Nikhil |
| Runtime truth/knowledge leakage | Medium, down from High | Enum-only canonical replies, per-worker contexts, disclosure/memory checks, mocked adversarial proposals | Any accepted illegal claim → disable live mode until validator regression passes | Runtime AI / QA |
| Adaptive value below baseline | High, unchanged | Local keyword recall works; no live or player evidence of benefit | Live follow-up offers no measured gain → human scope decision, document unsupported hypothesis | Design / Nikhil |
| Latency / provider cost | High, unchanged | Timeout and reservation gates tested with mocks only; no live price/model/trials | Limit/failure → same-action script; missing funded model Nov 26 → explicit evidence gap | Runtime AI / Nikhil |
| Browser prototype stack revision | Medium, new | Godot not installed; browser/Node works locally; final platform choice pending human acceptance | Need engine port before Gold → exclude port or obtain explicit scope change | Nikhil |
| Evidence / submission destination | High, updated | Two roles actually ran, but human decision/live/external/remote CI evidence is pending. School repo read returned 404 and creation was denied by org permissions | Missing before Nov 28 post → complete evidence or report gaps/request guidance honestly; obtain Classroom invitation/access | Production / Nikhil |
| Timeline | High, changed basis | Nov 24 announcement confirms Nov 28, 11:59 p.m. post; Dec 2/4/5 milestones remain | Missing deployment by Nov 26 → seek guidance; behind at Alpha → cut cosmetic scope and extra dialogue | Nikhil |
| Individual team capacity | High, unchanged | Two independent starter roles ran and routed a review; one human still owns decisions and integration | Unreviewed agent output → keep as proposal; no autonomous canon/merge/gate | Nikhil |
| IP / original content | Low, down from Medium | Procedural artwork, original fictional case, system fonts, no borrowed franchise files | New external asset → record provenance/license before inclusion | Art / Nikhil |
| Hosting / persistence | High, raised from Medium | Nov 24 announcement explicitly requires deployed model call; local loopback server/in-memory runs have no deployment evidence | No approved hosting by Nov 26 → seek guidance and report unmet requirement; preserve local playable | Engineering / Nikhil |
| Production-agent count | Medium, down from High on execution evidence | [Actual handoff](../agent-team/handoffs/001-case-to-qa.md) and [independent review](../agent-team/reviews/001-case-fairness.md) establish two starter runs. Third engineering role is prepared only; human acceptance pending | By Alpha, run third role with bounded permissions and evidence; game agent never fills this count | Production / Nikhil |
| Agent/threat bypass | High, newly confirmed | Both production roles confirmed three camera records plus correct culprit can win before action 6 without interviews/defense | Preserve owner-selected immediate wins; show actual interview/defense in demonstration; observe whether an external player chooses them before changing scope | Design / Nikhil |
| Lena metadata contradiction | Medium, newly confirmed | [QA-02](../agent-team/reviews/001-case-fairness.md) confirms description conflicts with 23:42 evidence; compact UI does not render it but model context includes it | Obtain human decision on proposed neutral wording; rerun checks/source hash if accepted | Narrative / Nikhil |

Next update follows a real external playtest and live-model trial. Do not reduce
human-experience or live-model risks merely because deterministic tests pass.
