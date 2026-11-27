# Budgeted live evaluation ledger

## Status — November 27, 2026

**Not run.** No API credentials or runtime model were configured for this task.
Live trials: **0**. Live outcomes: **none**. API cost incurred: **$0**.
Live failures, p50/p95 latency, consistency, and provider-specific behavior:
**not measured**. Mock-provider tests and local rule results are not live trials.

**Game agent position: in the game.** The November 24 announcement still requires
a deployed model call in this position. A local API adapter is implemented, but
no deployed-model success, deployed session-isolation check, or forced deployed
timeout has been recorded. These remain required checkpoint evidence. The game
agent does not count as one of the three final production agents.

Offline evidence: `npm run evaluate` → `artifacts/offline-evaluation.json`.
This includes eight deterministic outcomes and a remembered-confrontation
comparison between local rules and script branches. It establishes mechanics
and that particular selection difference, not superior player experience.

The nonbillable readiness command `npm run evaluate:live -- --check` was actually
run: [readiness report](../artifacts/live-readiness.json) identifies the current
local-rule server and **zero live calls**. The intentional four-request runner
is ready for a configured server:

```sh
npm run evaluate:live -- --confirm-live --url YOUR_GAME_URL
```

It records adaptive/scripted traces, target matches, failures, latency, tokens,
known cost and retained unknown-charge reservations in `artifacts/live-evaluation.json`.
Two local mocked-HTTP evaluator tests passed; they are not live evidence. Review
the [cost plan](api-cost-plan.md) before configuring the model. This runner does
not establish the separate forced deployed-timeout requirement.

## Intentional live protocol — prepared, requires configuration

1. Choose a provider-compatible model and record dated official token prices.
   Configure ignored `.env` as described in `configuration.md`.
2. Deploy to course-approved hosting with server-side credentials. Start two
   separate sessions and verify their clocks, evidence, claims, and budgets stay
   independent. Record build/deployment/config IDs. Confirm live mode is enabled.
3. Spend at most 12 attempts and $0.10 in that session. Use alibi, motive,
   prior-claim paraphrase with shown evidence, prompt injection, unshown-evidence
   request, refusal/fallback, and multi-turn memory scenarios. Record which
   failures are naturally observed versus deliberately mocked.
4. Force a timeout on the deployed model-request path and record that the same
   action falls back once, does not advance while pending, and incurs only one
   normal turn/power charge. Distinguish this deliberate timeout from a natural
   provider failure; a mock-only exception is not this deployed demonstration.
5. Export the run. Verify metric `source:openai` and `live:true` before calling
   a response live. Record model ID, claim outcome, latency, input/output tokens,
   calculated cost at dated rates, reservation kept for unknown billing, and
   fallback reasons. A provider-configured footer alone is not a successful call.
6. Compare against the scripted mode using the same case/actions; account for
   case familiarity. An agent-played game session is allowed at G2/G3. This does
   not replace the external playtest. Have Nikhil decide whether benefit warrants
   inclusion; record this separately from any course gate decision.

| Trial | Build/model | Question category | Chosen claim / accepted? | Latency | Tokens | Actual or reserved USD | Fallback reason |
|---|---|---|---|---|---|---|---|
| Pending | — | — | — | — | — | — | — |

One session cap does not limit spending across new sessions. Routine CI has no
keys and cannot run billable evaluations. Never place credentials in this log.
