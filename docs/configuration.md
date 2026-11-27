# Last Alibi — Configuration v0.4.0

## Current timing contract — case-180s-v1

- The case has 180,000 ms of player time. `server/session-clock.mjs` uses a
  server-side monotonic clock; `advanceClock` handles expiration in pure rules.
- The server synchronizes time before reads/actions/submissions. At exactly
  zero the result is timeout; a supported case with time remaining wins at once.
  There is no 24-action limit or dawn gate.
- Intro/rules precede session creation. Once started, reading, help, suspect
  selection, reloads, and hidden tabs all count. Only the session waiting for a
  server-side interview is paused; other sessions continue to consume time.
- The client interpolates the countdown between server snapshots without
  replacing focused inputs. The server ignores client timer/pause fields.
- A correct culprit plus all three collected objective records is a full win.
  A wrong/unsupported submission fails; only one submission is allowed.
- The optional runtime model cannot affect the clock, the result, or the case.
  The same interview fallback costs one action; waiting for it costs no player time.

Deterministic checks exercise one millisecond remaining, the exact 180-second
boundary, early wins, reload/session isolation, malicious client timer fields,
and timeout fallback pauses. Browser QA also advances an isolated test server's
clock over stdin while the case form is open; the production game exposes no
time-control HTTP endpoint. This is automated evidence, not a human playtest.

## UI/audio update — November 27, 2026

The simplified UI in `public/app.js` and `public/play.css` keeps the win condition
and evidence count visible. `public/guidance.js` derives suggestions from the
public state only; it reads no hidden culprit or future attack schedule. Clue
summaries render only after those records are recovered. History and full records
are available on demand rather than continuously occupying the screen.

**Lock door & wait** sends `{kind:"wait",locked:true}`; regular actions send
`locked:false`. This replaces the player-facing checkbox without changing the
engine's action schema, cost, warning, or breach order. When the player opens Make your case, the client
preselects only collected objective evidence IDs and leaves suspect selection
to the player. The engine still validates everything and awards the result.
Guidance tests check that warnings take priority and auto-attachments satisfy
the actual engine rubric without crediting optional or missing records.

The pre-shift evidence board loads only the public incident and worker profiles
from `GET /api/briefing`. This endpoint creates no session and exposes no hidden
clues or culprit field. Continue opens the rules; Begin or Skip creates the run
at tick 0 / 100 power. The onboarding completion marker permits reload to resume
a started run without replaying the introduction; New night repeats the flow.

`public/audio.js` synthesizes the original ambient score through Web Audio. The
AudioContext is created only on a user gesture. Music is enabled by default,
with remembered on/off preference, a soft fade, and a shared context for ambient
music and interface cues. Muting suspends the context; hiding the page pauses
it. Browsers without working audio can still complete the game. Audio has no
control over the night clock or game state and makes no network requests.

## Changes since G1 — November 24, 2026

**Game agent position: in the game.** Worker interview selection remains part of
the core loop. It does not count toward the three final production agents.

Executable browser/Node prototype replaces the proposed Godot scaffold for the
first playable. No runtime packages, build step, cloud service, or API key is
needed offline. The G1 configuration is preserved as historical proposal text.

## Run and checks

Node >=22.9; validated locally with Node 25.5.0. CI targets Node 22 and 24.

```sh
npm start                 # http://127.0.0.1:4173
npm test                  # deterministic unit + local HTTP integration checks
npm run evaluate          # eight offline scenarios; writes the JSON report
npm run dev               # optional server watch/restart during development
```

Server restart loses in-memory sessions. Browser reload resumes a run while
the server remains up. Run **New night** if a session has expired. Intended for
one person's local play; no hosted deployment or multi-user service is claimed.

## Authoritative boundary and interview modes

`case.mjs` holds immutable facts, canonical statements, worker routes, and tuning.
`engine.mjs` validates actions and owns power, time, attacks, evidence, and result.
Browser buttons submit proposals; submitted tick, power, score, or culprit fields
are never trusted. The client receives recovered records and saved observations,
not a hidden route table or culprit field before the ending.

`interview.mjs` creates one worker's context. Legal claims exclude disclosures
unless appropriate evidence is actually shown, and exclude remembered replies
unless that earlier statement was accepted. Model output is an enum-constrained
`{claimId, approach}` proposal, checked again outside the model. All displayed
sentences are code-owned. No unrestricted model prose, browser tools, or shell.

- **Scripted:** fixed topic/evidence branch; no natural-language interpretation.
- **Adaptive, local rules:** keywords + evidence + memory choose a legal claim.
  It is deterministic and labeled **no live model** in the interface.
- **Adaptive, OpenAI:** configured model chooses a legal claim from filtered
  context. The selector has not been live-tested. It cannot invent wording.
- **Scripted fallback:** invalid/late/refused/provider-limited requests resolve
  the same interview once, with identical turn/power cost.

## Live setup — optional for offline play, required for course evidence

The November 24 announcement requires a **deployed model call** in every allowed
game-agent position. The current local server and mocked tests are not evidence
of that deployment. Configure a real model, choose course-approved hosting,
exercise the deployed call, and record a forced-timeout fallback before claiming
this requirement complete. Keeping a playable local fallback is still valuable.

These are existing checkpoint obligations; the announcement adds only the post's
position line for an already working in-game agent. The announcement itself does
not specify a public URL or a hosting platform. Course-approved hosting above is
our proposed delivery plan; the exact meaning of deployed comes from the
November 23 checkpoint and course deployment guidance, which were not supplied
in this conversation. No public-hosting requirement is inferred from this notice
alone. With zero live calls, current evidence is incomplete under either reading.

Copy `.env.example` to ignored `.env`. Set `OPENAI_API_KEY`, `COURSE_MODEL`, and
verified positive USD/M input and output rates for that exact model, then
restart. No model or price is silently selected. Keys stay server-side.
Normal tests and evaluation never call a live provider even if credentials exist.
Playing adaptive mode with all settings populated intentionally enables calls.

Uses the [official Responses structured-output contract](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses)
with a strict JSON schema, no tools, `store:false`, one attempt, 256 output-token
cap, and a 5-second HTTP abort deadline. No automatic retry. Live use requires a
model compatible with that output cap; incomplete output falls back.

Limits: 12 attempts and $0.10 **per session**, using the configured rates. Before
each call, reserve a conservative token allowance (UTF-8 context bytes + 1,024
overhead, plus 256 output tokens). Context capped at 16,000 bytes. Known usage
replaces its reservation with calculated actual cost. Unknown timeout/failure
charges retain the reservation. This is local budget accounting at user-supplied
rates, not a provider billing guarantee or an account-wide cap across sessions.
Price changes or a new night require human awareness of the separate budget.

## Concurrency, privacy, and retention

Worker movement and breaches are action-driven. The case countdown measures real player time; awaiting a provider pauses it and cannot advance a tick. A per-session
busy lock rejects overlapping actions. The server binds loopback, rejects foreign
browser origins, serves only `public/`, has no secret-reading client endpoint,
and limits sessions/request sizes. It is a local prototype, not hardened hosting.

## Game-agent checkpoint readiness

| Requirement | Implemented evidence | Still needed for review |
|---|---|---|
| Declared position | In the game: worker interview selector | Include the exact position line in the post |
| Deployed model call | Local server-side Responses adapter | Approved deployment and successful live trace |
| Isolated session state | Two-session HTTP integration test isolates clock, power, evidence, claims, and usage; concurrent-action check covers busy flag | Verify the same isolation in the submitted runtime |
| Forced-timeout fallback | HTTP integration test holds a simulated upstream until the real five-second AbortSignal fires, then checks one fallback/turn/charge | Record a forced timeout in the submitted runtime; the local simulated-upstream test is not a live-provider trial |
| Validated output | Per-worker enum, evidence/memory gating, validator tests | Live outcomes, rejection/fallback counts |
| Latency/cost budgets | 5 seconds, 12 attempts, $0.10 per session with reservations | Exact model, dated rates, measured latency/cost |
| Scripted baseline | Same case, power, threats, legal claims | Comparable live-agent session and baseline trace |

These are evidence gaps, not waived requirements. Changing to an around/about
position would still require all rows, plus the position-specific role and
demonstration updates in the course's longer guidance. No such switch is made.

Only accepted canonical claims, action metadata, validation, timing, token counts,
and cost/reservation metrics are retained in memory/export. Raw player question
text is sent to the configured provider when enabled, but is omitted from traces
and not written to disk by the server. Export is initiated by the player. Local
exports may be deleted by the player. Restart clears server memory; idle sessions
are pruned after one hour when a new session is made. No telemetry or analytics.

## Assets and dependencies

Warehouse CCTV scenes are original procedural canvas drawings; UI/favicon and
original ambient soundtrack and interface tones are original code. System fonts only. Node built-ins
provide HTTP/testing/crypto. No borrowed franchise artwork, audio, font files,
or Godot dependencies. See [asset provenance](assets.md).
