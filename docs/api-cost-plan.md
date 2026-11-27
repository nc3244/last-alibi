# Runtime API cost plan — November 27, 2026

No runtime API calls have been made. Current live-model cost is **$0**. The
accepted game version remains v0.4.0 / case-180s-v1; no runtime model was selected
or automatically enabled while preparing this plan.

One candidate is `gpt-6-luna`. The [official model page](https://developers.openai.com/api/docs/models/gpt-6-luna)
lists Standard text rates of **$0.10 per million input tokens** and **$0.50 per
million output tokens**, and supports Responses structured outputs. It supports
`reasoning.effort:none`; the current adapter does not set that parameter, so its
256-output-token / five-second limits still need a compatibility trial before
acceptance. These are dated proposal rates, not measured usage or a guarantee
that this account has access. Do not use the Batch/Flex discounts for interactive
latency estimates or silently choose a model/provider on the owner's behalf.

Illustrative calculation, **not a benchmark**: 12 interviews × (1,500 input +
180 output tokens) costs $0.00288 at those rates, about 0.3 US cents per run.
Longer contexts or failed requests may cost more. The game enforces 12 attempts
and a $0.10 budget reservation cap **per session**, with no automatic retry.
New sessions have separate budgets; this is not an account-wide spending limit.
API credit purchase requirements and hosting charges depend on the selected
account/service and are not established by this estimate. Course-funded Vertex
access may cover eligible model usage if Nikhil has the funded project set up.

## Ready-to-run evaluation

```sh
npm run evaluate:live -- --url http://127.0.0.1:4173 --check
```

That checks the server and makes **zero model calls**. After the owner chooses a
provider/model, configures credentials securely on the runtime server, records
verified rates, and intentionally authorizes live use:

```sh
npm run evaluate:live -- --url YOUR_GAME_URL --confirm-live
```

The runner uses one adaptive session (at most four model attempts) and a scripted
comparison. It records accepted claims, target matches, world-rule checks,
latency, token/cost/fallback metrics, and both case results. It keeps raw player
questions out of reports. Normal tests/CI never invoke it. Do not treat its
availability as a completed trial. A deployed URL, forced-timeout demonstration,
human playtest, and human acceptance remain separate evidence requirements.
