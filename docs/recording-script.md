# Narration preparation — target 4:30

This is a script aid for Nikhil, not a completed recording. Speak in your own
words. Resolve the marked evidence gaps before presenting them as done. A silent
developer gameplay segment can be captured with `tools/record-walkthrough.py`;
it is neither a live-model demonstration nor an external-player recording.

## 0:00–0:25 — purpose and owner decision

“This is Last Alibi, build 0.4.0, configuration case-180s-v1. You are a security
guard with three minutes to identify a murderer among three workers. Check the
cameras, challenge an alibi, and submit a correct case with three supporting
records. I kept this three-minute version after finding the earlier interface
too wordy and its win condition unclear. Game agent position: in the game.”

## 0:25–1:35 — play the loop

Show Ask alibi, loading-bay capture, remembered confrontation, the first warned
defense, and the complete clue board. Finish a supported case before zero.

“I ask Mara where she was. Her accepted claim is saved outside the model. The
camera record places her at the loading bay. I can show that record and challenge
the earlier statement. The reply changes, but the camera fact and murder case
cannot. Every check or interview advances the workers. Now the warning appears,
so I choose Lock door & wait rather than another investigation action. That is
my power decision. With three objective records, I can make my case immediately;
the collected records attach, and I still choose the suspect.”

## 1:35–2:05 — game agent and baseline

**Replace this segment after real runtime evaluation.** Show the actual exported
source/model/validation/token/latency fields, and the timeout/fallback evidence.
Current truthful statement if still incomplete:

“This preview uses local rules. The remembered challenge selects a recall claim,
while the scripted branch selects a generic revision. That demonstrates this
bounded selection difference, not a measured live-model benefit. The deployed
call and live evaluation remain incomplete. Tests force the actual five-second
abort path with a simulated hung upstream; I am not calling that a live trial.”

## 2:05–2:35 — external playtest

**Pending real consenting external player.** State the test question, consent,
build/config/hash and mode. Say “The player did [observed action]” before “I think
[interpretation].” Then show the resulting change or open question. Never replace
this with developer automation, invented observation, or owner feedback.

## 2:35–3:10 — production agents and your decision

“My case-design agent reviewed fairness and routed a bounded handoff to an
independent QA reviewer. The handoff identifies the source hash, what to inspect,
what to produce, and the expected acceptance checks. QA reproduced the mechanics
and flagged two limits: the case can finish without interviews, and a metadata
description needs a timeline wording decision. These are agent recommendations.
My decision is [YOUR ACTUAL DATED ACCEPT/REJECT/CHANGE DECISION].”

Show the real handoff and review. The game agent is separate from the production
agent count. The third final production role is prepared, not independently run.

## 3:10–3:45 — checks and live ledger

Open the actual GitHub Actions run, not just a local terminal. State exact test
and scenario counts from that run. Show exact-deadline rejection, isolated
session state, and the response pause. For the live ledger, report actual trials,
outcomes, latency, cost at dated rates, and failures. Say zero/not run when that
is the evidence. Do not present an API budget ceiling as the actual amount spent.

## 3:45–4:30 — scope, milestones, decision requested

“I am keeping one case, three workers, four cameras, the three-minute case limit,
and a small validated interview boundary. I exclude free roam, voice, extra
nights and an engine port. Timeout or invalid output falls back for the same
action. If the next request exceeds the session budget, model calls stop.
Alpha on December 2 checks reproducibility and the timed solve path; Beta on
December 4 checks blockers and the chosen live/fallback scope; Gold recording on
December 5 requires a reproducible build and resolving evidence links. I request
G2 and G3 approval for [THE ACTUAL DEMONSTRATED/PROPOSED SCOPE]. A Hold needs named
corrective work. I do not approve those gates myself.”
