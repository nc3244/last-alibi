# Origin / capability gap

## Actual starter executions — November 27, 2026

The earlier preparation gap below is now partly resolved. At the owner's request,
the implementation assistant dispatched `/root/case_designer`, routed its actual
[handoff](handoffs/001-case-to-qa.md) to `/root/qa_reviewer`, and received the
[independent review](reviews/001-case-fairness.md). QA passed 40/40 then-current
tests and 8/8 offline scenarios on the matching gameplay hash. Both runs used
instruction-level command/write policies, not an operating-system sandbox.

The agents confirmed that the shortest camera-only win can bypass interviews
and defense, and proposed a neutral correction to Lena's contradictory worker
description. The compact UI does not show that description, but the runtime
context includes it. No gameplay/canon edit was applied. Nikhil's decision on
the review and wording proposal remains pending. The third engineering role is
still unexecuted, and live-agent usefulness remains unmeasured.

## Preparation history — November 24, 2026

G1 proposed production roles but supplied no executable agent configurations.
While starting the G2/G3 assignment, the implementation assistant prepared two
game-specific role briefs and permission manifests, plus a bounded runtime
interview selector. Neither development role has yet been installed/executed as
an independent agent. These are new preparation artifacts, not historical runs.

Evidence: G1 configuration says “no production agents are deployed”; current
`roles.json` labels proposed permissions and the handoff labels pending execution.
The runtime mock tests demonstrate legal-ID filtering and remembered claims,
but not live selector usefulness or model latency.

Gap: a local keyword rule agent can match an explicit “earlier you said”
challenge but cannot reliably understand arbitrary paraphrases. Plan: have
Nikhil select/configure a model and rates, run a budgeted comparison with
non-keyword paraphrases, and keep scripted fallback if it offers no measured
improvement. Record the outcome and human decision before claiming agent benefit.

## Announcement follow-up — November 24, 2026

The newly supplied instructor announcement explicitly separates the deployed
game agent from **three final production agents**. It retains the two starter
agents at G2/G3 while making clear that the runtime interview selector cannot
fill a production-agent slot. Based on that dated evidence, the implementation
assistant prepared a third `engineering-agent` role, with source/test edit
permissions, offline checks, a QA handoff, and no deployment/credential/approval
authority. `roles.json` v0.2.0 records the distinction and in-game position.

This third role is a preparation artifact only. Its runner setup, independent
execution, actual handoff, and Nikhil's acceptance remain pending. No production
agent or game-agent completion is claimed by adding the brief.
