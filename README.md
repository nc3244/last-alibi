# Last Alibi
An original night-shift survival mystery: monitor four cameras, question three human warehouse workers, ration security power, and submit a supported murder case within three minutes.

**Status:** timed playable v0.4.0, November 27, 2026. Original browser/Node prototype; local play works without API credentials. Live-model and external-playtest evidence are pending.
**Owner:** Nikhil Chagam — individual project; Executive Producer and Creative Director directing a planned agent team.

## The core choice
Investigate footage and workers' alibis while watching power and the three-minute deadline. Worker movement advances after committed actions; interview resolution pauses the player countdown. Deterministic code controls attacks, power, doors and scoring. The optional model selects a validated canonical response. The shortest camera-only solve can bypass interviews and the first threat; its effect on play remains an open question.

## Play now

On macOS, double-click **[Play Last Alibi.command](Play%20Last%20Alibi.command)**.
Keep its Terminal window open while playing. Node.js **22.9 or later** is required.
Alternatively, from this folder:

```sh
npm start
```

Open **http://127.0.0.1:4173**. No dependency installation, engine, build step,
or paid account is needed. The opening evidence board introduces the incident
and three workers. Select **Continue to the rules**, then **Begin the night
shift** or **Skip rules & start**. The night starts at full power only when you
begin; reading the pre-game case or rules costs nothing. After Begin, reading and choosing suspects use the countdown; interview-loading time is paused.
Server restarts clear runs; refreshing the browser resumes while the server lives.

- Switching panels/cameras, reading, and typing cost no power. The countdown continues.
- **To win:** collect 3 clues and submit the correct killer before the **3:00** countdown reaches zero. A complete, correct case wins immediately.
- Use **Cameras**, **Talk**, and **Clues**. The next-step card suggests a move;
  the three clue slots show which records are still missing.
- **Check camera** costs 3 power, and a question costs 2. Actions move the workers; the case deadline counts real player time.
- On a red footsteps warning, click **Lock door & wait**. One click protects
  and advances the workers for 8 power. The lock releases when power reaches zero.
- As soon as all 3 clues are ready, select **Make your case**. The records attach
  automatically. Choose the killer and **Submit case & win**. There is no dawn wait.
- The countdown continues in the case form and survives browser reloads. Time
  running out, a wrong case, or an undefended breach ends the attempt.
- Use **Export run** for canonical claims, action traces, and provider metrics.
- Camera shortcuts: **1–4**.
- Original creepy ambient music starts when you continue from the case board.
  Use the **Music on/off** button to mute it; your preference is remembered.

The adaptive preview uses **local rules**, evidence, and claim memory. It is
explicitly not a live model. Scripted mode uses preset branches in the same world.
For optional server-side OpenAI setup, budgets, and the exact knowledge boundary,
see [Configuration](docs/configuration.md), the [cost plan](docs/api-cost-plan.md),
and `.env.example`. No live calls were
made while building this prototype. [Spoiler walkthrough](docs/solution.md).

## Validate

```sh
npm test
npm run evaluate
```

Deterministic unit/integration tests use Node's built-in test runner and mocked
providers; evaluation writes eight offline scenarios to
[artifacts/offline-evaluation.json](artifacts/offline-evaluation.json). Routine
tests never spend API credits. [CI](.github/workflows/ci.yml) runs on pushes and
every PR using Node 22 and 24; a remote green run is pending the first push.

## G2/G3 assignment evidence

**Game agent position: in the game.** The worker interview selector stays inside
the turn-based loop. The November 24 announcement confirms the G2/G3 post is due
**Saturday November 28, 2026, 11:59 p.m.** (confirm the course timezone). Include
the position line in the post's **Changes since G1** section.

For an already working in-game agent, that line is the announcement's only new
step. Switching positions is optional; the existing criteria and points remain.

All three allowed positions still require a deployed model call, isolated
sessions, a forced-timeout fallback, validated output, latency/cost budgets,
and a scripted baseline. This local playable does not yet establish deployed
live-model evidence. The game agent is separate from the **three production
agents required for the final**; G2/G3 asks to demonstrate the two starter agents
and a routed handoff. An agent-played session may demonstrate the game agent at
G2/G3; it does not replace the external playtest.

| Item | Location / status |
|---|---|
| Update GDD, dated changes since G1 | [Update GDD](docs/update-gdd.md) |
| Runtime/configuration, limits/fallback | [Configuration](docs/configuration.md) |
| Development role coverage | [Coverage map](agent-team/coverage-map.md), [role manifests](agent-team/roles.json); two starter roles executed; third final role prepared only |
| Routed handoff + human decision | [Actual handoff](agent-team/handoffs/001-case-to-qa.md), [independent QA review](agent-team/reviews/001-case-fairness.md); Nikhil's dated decision pending |
| Added-agent origin / known gap | [Origin note](agent-team/origin-note.md) |
| Initial external Playtest Log | [Playtest Log](docs/playtest-log.md), [ready-to-use session card](docs/playtest-session-card.md); consented external session pending |
| Scope, owner roles, dependencies, acceptance, dates, PPP | [Working tracker](docs/tracker.md); Asana migration pending |
| Updated risks and evidence for rating changes | [Risk Register](docs/risk-register.md) |
| Budgeted live trials / outcomes / cost / failures | [Live ledger](docs/live-evaluation.md), [nonbillable readiness check](artifacts/live-readiness.json); zero live trials, $0 runtime API cost |
| Recording / post | [4:30 script](docs/recording-script.md), [recording outline](docs/recording-outline.md), [discussion draft](docs/g2-g3-post-draft.md); silent gameplay captured, final narration/upload/post pending |
| Current package status | [Submission readiness](docs/submission-readiness.md); remaining requirements are explicit |
| Original assets / provenance | [Asset register](docs/assets.md) |

The current pasted assignment specifies combined review and **Alpha Dec 2,
Beta Dec 4, Gold recording Dec 5**. Older dates below remain only in G1 history.
It also names the graded repository as
`columbia-university-ai-games/final-<github-login>`; confirm the assigned school
destination before submission. This requested checkout is `nc3244/last-alibi`.
Class repository access/creation is currently denied. No class submission, gate
approval, human playtest or human handoff acceptance is claimed. The actual two
production-role runs are linked above; their findings are preserved for review.

## G1 history
- [Initial GDD](docs/initial-gdd.md)
- [Initial Configuration Document](docs/initial-configuration.md)
- [Initial Project Plan](docs/initial-project-plan.md)
- [Seven-slide G1 deck](https://docs.google.com/presentation/d/1zRL4ogjdb5r7MVhqNQkOLrDQKXv6wV3Q1HGVCmi6vQs/edit)

- [G1 presentation recording](https://youtu.be/PtRrq9FKMV8)

## Original proposed stack
G1 proposed Godot 4 / GDScript plus a server-side OpenAI API. The first playable
uses a browser and Node for immediate local access; this change and the narrowed
canonical-claim selector are documented in the Update GDD. No Godot port or hosted
deployment is included.

## Design references
Five Nights at Freddy's: fixed-station camera surveillance and limited-power defense. L.A. Noire: evidence confrontation. Return of the Obra Dinn: deduction records. Original setting, human characters, writing, audiovisual assets and branding; no franchise content is included and no affiliation is claimed.

Historical G1 plan used December 6/20 gate dates. See the current tracker for
the pasted assignment's earlier milestones; final course submission details
still require confirmation from CourseWorks.
