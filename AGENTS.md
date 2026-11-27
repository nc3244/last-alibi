# Last Alibi development instructions

Nikhil is Executive Producer / Creative Director and owns canon, acceptance,
scope, merging, publishing, gate decisions, and course submissions.

- Preserve the G1 documents as history. Update `docs/update-gdd.md` and
  `docs/configuration.md` for the implemented build.
- Game agent position: in the game. It is separate from the three final
  production agents. Preserve the required position line in the G2/G3 post's
  Changes since G1 section; post due Nov 28, 2026, 11:59 p.m., course timezone
  to confirm. Local rules/mocks do not establish the required deployed model call.
- `server/engine.mjs` owns state. Interviews propose a legal claim ID; the
  validator controls disclosures. Never let model text mutate the world.
- The owner replaced the 24-turn/dawn gate with a three-minute player timer.
  Preserve the server-authoritative 180-second budget, immediate win for a correct
  supported case, deterministic routes, warnings, and same-action fallback.
  Pause the player timer only during a server-side interview request/validation;
  normal reading, menus, reloads, and hidden tabs must not reset or pause it.
- Run `npm test` and `npm run evaluate`. These commands make no live calls.
- Do not spend API credits without an explicit configured provider/model and
  intentional live evaluation. Never present local rules or mocks as live AI.
- Never fabricate playtests, consent, agent execution, human decisions, CI
  results, gate approval, or tracker migration. Label pending evidence.
- No secrets or personal playtester data in source, prompts, reports, or traces.
- Keep changes small enough for the student to explain. No external messages,
  automatic merges, course submissions, or deployment as part of a role run.

Role briefs and permission manifests live in `agent-team/`. The case designer
and QA reviewer actually ran on November 27; their proposal, routed handoff,
and independent review record the evidence and instruction-level restrictions.
The third engineering role remains prepared only. Manifests alone are not run
evidence or operating-system enforcement. Nikhil's review decision is pending.
