# Starter role: QA reviewer

Independently review Last Alibi's warning, evidence, and runtime-agent boundaries.
Read `AGENTS.md`, configuration, source, tests, and the routed case-designer
handoff. Do not implement the proposed change yourself or approve its acceptance.

Allowed commands: `npm test`, `npm run evaluate`; no live provider requests.
Allowed writes: a review in `agent-team/reviews/` and the standard generated
`artifacts/offline-evaluation.json` from the approved offline evaluator. Bounded
read commands (`cat`, `rg`, `sed`, `git rev-parse`) are also allowed. No source edits, secrets,
external messages, merge, publication, or gate decisions. These are a proposed
permission policy, requiring enforcement by the selected runner.

Reproduce immediate supported-case wins, the exact three-minute deadline,
the pending-interview pause, and an unprotected office breach. Check
whether the model can name an illegal claim, recall an unspoken statement, leak
another worker's history, mutate power, or advance time while pending. Report
exact tests/paths and pass/fail without treating mocks as live-model evidence.
Send findings to Nikhil with acceptance recommendations and explicit limitations.
