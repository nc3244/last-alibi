# Development role coverage — November 27, 2026

Nikhil owns acceptance. The implementation assistant built the prototype; two
distinct production-role agents then actually ran through the collaboration
runner on November 27. The case designer produced a proposal and routed handoff;
the independent QA reviewer read that handoff, ran the approved checks, and
returned a review. Nikhil's dated decision on that review is still pending.

**Game agent position: in the game.** The worker interview selector is a runtime
game agent and contributes **zero** toward the three final production agents.
The two starter production roles are `case-designer` and `qa-reviewer`; the
prepared third final role is `engineering-agent`. Two production roles have
execution evidence; the third still needs an actual independent run and handoff.
Human role coverage does not substitute for that three-agent requirement.

| Development role | Coverage |
|---|---|
| Executive Producer / gate owner | Nikhil: I do this myself; scope, budget, submission, and gate response |
| Creative Director | Nikhil: I do this myself; original concept and canon acceptance |
| Game design / narrative | Executed `/root/case_designer`; proposal and handoff linked below; Nikhil's decision pending |
| Engineering / integration | Current coding assistant implemented the prototype; prepared third `engineering-agent` role for final production; independent execution pending; Nikhil accepts/merges |
| QA / testing | Executed `/root/qa_reviewer`; 40/40 then-current tests and 8/8 offline scenarios passed; independent review linked below; human acceptance pending |
| Playtest research | Nikhil: I do this myself; consent, external observation, interpretation |
| Art / UI / UX | Current coding assistant authored procedural artwork/UI; Nikhil accepts usability |
| Audio | Original synthesized ambient music and warning layer implemented; separate audio agent not needed for this scope |
| Production / tracking / PPP | Nikhil: I do this myself; local tracker prepared for Asana transfer |
| Runtime AI design / evaluation | Current coding assistant prepared bounded selector and offline checks; Nikhil selects provider and approves live spend |
| Release / recording | Nikhil: I do this myself; package, narrate, submit |
| Community / multiplayer / localization | Not needed: single-player English first playable; no community operations |

Role prompts and machine-readable permission proposals: [roles.json](roles.json),
[case designer](case-designer.md), [QA reviewer](qa-reviewer.md),
[engineering agent](engineering-agent.md).
Actual evidence: [designer proposal](proposals/001-timed-case-review.md),
[routed handoff](handoffs/001-case-to-qa.md), and
[independent QA review](reviews/001-case-fairness.md). Their recorded source hash
matches. The runner used instruction-level command/write restrictions; this was
not an operating-system sandbox. Root subsequently added two evaluator tests;
the expanded suite passed 42/42 without changing the reviewed gameplay source.
See the [origin note](origin-note.md) for the historical preparation gap.
