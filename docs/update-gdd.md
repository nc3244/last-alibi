# Last Alibi — Update GDD

## Current changes since G1 — November 27, 2026

**Game agent position: in the game.**

The owner's latest timing change supersedes the earlier 24-turn/dawn prototype:
**three minutes of player time to make a case; a correct, supported submission
wins immediately.** The timer starts only after Begin, runs while reading,
typing, switching panels, and choosing a suspect, and survives reloads/hidden
tabs. It pauses during server-side interview generation, validation, and fallback.
At zero, a late action or case cannot win. Wrong/unsupported cases and office
breaches end the attempt. The UI attaches collected proof and enables Make your
case as soon as the three objective clues have been recovered.

Current build/config: **v0.4.0 / case-180s-v1**. The server owns elapsed-time
accounting; a client cannot choose a longer duration or pause its session.
Worker movement remains action-driven, with a warning before every sixth-action
breach; there is no action-24 ending. Power and original case facts remain fixed.
Three minutes is an owner-selected initial tuning value, not a measured ideal
duration. The next external playtest should check reading time, case completion,
and whether timer pressure helps or obstructs deduction.

Earlier November 27 UI revisions are recorded below; their dawn references have
been superseded by the timing rule above.

Owner feedback after the onboarding revision: too much on-screen text, and the
win condition was still unclear. A second UI pass removes the sidebars and live
log, uses three tabs (Cameras/Talk/Clues), keeps a concise win checklist and 0/3
counter visible, and gives a next-step suggestion based only on public records
and accepted statements. Full record text and history remain available on demand.

The door toggle is replaced in the player UI by **Lock door & wait** during a
warning. It submits the existing protected wait action, costing 8 power and one
turn. No attack or resource rules changed. Collected objective records are
automatically attached when making a case; the player still interprets them and chooses
the suspect. This removes attachment bookkeeping while retaining the original
correct-culprit / complete-evidence rubric. The ending explicitly says **You win**,
or identifies the missing survival/case condition.

The opening board and rules are also shorter. This change responds to actual
owner feedback, not an external playtest. Developer browser checks cover the
guided route, one-click defense, clue slots, automatic attachments, and both
endings. Whether a new external player can explain how to win remains untested.

Owner-requested onboarding update: show the evidence board before the night
starts, with the initial incident report and the three workers' public profiles.
Continue opens the rules in a modal; either read and begin or use **Skip rules &
start**. Returning to the board is free. No game action, tick, power charge,
interview call, or new session is committed until the player starts the shift.
In-progress runs still resume on reload, and the New night path repeats the
case-board/rules sequence before replacing the old run.

An original synthesized ambient score adds low drones, sparse minor-key bells,
filtered air, and warehouse reverb. It starts after a player interaction, has a
visible music/mute control on the case board, rules, and terminal, remembers the
mute preference, and pauses when the page is hidden. The warning adds a quiet
tension layer. No audio files, licensed tracks, or new runtime dependencies.

The case, power rules, routes, warning schedule, legal claims, and solution are
unchanged. This is a requested UI/audio change, not external playtest evidence.

## Changes since G1 — November 24, 2026

**Game agent position: in the game.**

The November 24 course announcement permits in/around/about positions. Last
Alibi is not required to switch: for a working in-game agent, the only new step
is the position line in the post. The deployment and evaluation obligations below
are existing checkpoint requirements, not new work introduced by the announcement.

Last
Alibi retains worker interviews inside its turn-based core loop: generation
pauses the clock, so it does not interrupt a real-time rhythm. No position switch
is proposed. The game agent is separate from the three final production agents.
All positions still require a deployed model call, isolated session state,
forced-timeout fallback, validated output, latency/cost budgets, and a scripted
baseline. Local rules alone do not meet that requirement. Deployment and live
evidence are still pending; an agent-played session can supply the game-agent
demonstration at G2/G3, but does not replace the separately required external
playtest. Add the position line to the post's own Changes since G1 section too.

First playable v0.3.0 implements the original stationary surveillance concept:
four cameras, three human workers, a 24-action night, emergency power, one door,
saved incident buffers, accepted claim memory, and a dawn accusation.

The proposed Godot desktop implementation is replaced **for this prototype** by
a dependency-free browser client and local Node server. Godot was unavailable
in the working environment. This makes the first playable accessible without
engine installation. A Godot port is excluded from the proposed production
baseline unless Nikhil changes that decision. No hosted platform was selected.

Open G1 tuning now has executable values: camera 3 power, interview 2, wait 1,
powered door +7; 100 starting power. Attacks resolve on actions 6, 12, 18, 24;
the preceding action ends with a persistent global warning. A tested four-camera
route survives with 40 power, using the door only on warned actions.

All incident clues are recoverable at any later tick. The scene snapshot and
the recovered historical record have separate timestamps. This avoids making
the fixed case insoluble because the player watched a different camera early.

The full accusation requires the culprit plus three attached independent
records: dock presence, badge access, and the disproved break-room alibi. Wrong
or incomplete accusations give a survival-only result. The last breach resolves
before dawn; zero power unlocks the door but does not itself end the run.

Adaptive interviews are now deliberately constrained: an optional model selects
from canonical claim IDs using one worker's allowed knowledge, shown evidence,
and accepted prior claims. It cannot write new facts or unrestricted dialogue.
Without credentials, an explicitly labeled local rule agent makes this choice.
The scripted baseline uses preset topic/evidence branches. Local remembered
confrontation differs from the baseline in an executable comparison, but this
does **not** establish a live model or player-experience benefit. G1's broader
adaptive-language hypothesis remains untested.

These are proposed implementation/scope changes made while starting G2/G3 work;
they do not imply Nikhil has approved production scope or a course gate.

## Core experience

You are the overnight guard at Harrow Distribution. Auditor Elias Reed has
been killed. Mara Voss (supervisor), Ivo Chen (maintenance), and Lena Ortiz
(cleaner) remain inside. One is trying to reach your office. The emergency lockdown fails in three
minutes. Monitor footage, compare alibis, and submit a supported case before the
countdown reaches zero; a correct case wins immediately.

Act → timestamped observation or validated interview → power cost → deterministic
worker movement and breach resolution → clock update → interpret saved records
and claims → next action. Reviewing, typing, switching panels/cameras, and
selecting evidence cost no power but use the three-minute countdown. The simplified UI offers a single protected wait
action when warned; door intent still takes effect only on a committed action.

## Tested evidence and open questions

`npm test` exercises rules, hidden-knowledge boundaries, budget gates, fallback,
pending-interview freeze, and API integration with mocked provider responses.
`artifacts/offline-evaluation.json` records eight deterministic scenarios and
includes a source hash. These are developer checks, not external playtests.

Open: do players understand next-turn protection; can they distinguish a saved
frame from incident footage; does survival pressure help deduction; does a live
selector offer enough benefit beyond local rules and scripted branches?

## Proposed scope lock

Keep one case/night, four procedural camera illustrations, three workers, text
intercom, deterministic defense, evidence/claim board, live selector with safe
fallback, trace export, accessibility, and evidence collection. Exclude Godot
port, free roam, 3D, voice, generated crimes, extra nights, multiplayer, combat,
bespoke animation, and deep relationships. Cut scene polish before fair warnings,
the solve path, or validation. Each fallback and milestone check is in the
[working tracker](tracker.md). Nikhil approves the final baseline at G3.

## G2/G3 evidence navigation

- [Runtime and configuration](configuration.md)
- [Role coverage](../agent-team/coverage-map.md)
- [Actual handoff](../agent-team/handoffs/001-case-to-qa.md) and [independent review](../agent-team/reviews/001-case-fairness.md), human decision pending
- [Initial Playtest Log](playtest-log.md), awaiting an external player
- [Live evaluation ledger](live-evaluation.md), zero live trials
- [Tracker / acceptance / PPP](tracker.md) and [Risk Register](risk-register.md)
- [Recording outline](recording-outline.md) and [spoiler walkthrough](solution.md)

The pasted current assignment supersedes the old G1 dates for this working
plan: post due **Saturday November 28, 2026, 11:59 p.m.** per the November 24
announcement; live review November 30; Alpha December 2; Beta December 4; Gold
recording December 5. The announcement does not specify the deadline's timezone;
confirm the CourseWorks course timezone.
No recording, external playtest, Asana migration, human handoff decision, remote
CI pass, or gate approval is claimed.
