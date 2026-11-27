# Last Alibi

**DRAFT — not posted.** Replace the explicit pending fields with actual evidence
before submitting. Post deadline: November 28, 2026, 11:59 p.m.; course timezone
must be confirmed in CourseWorks.

- Recording: **PENDING — owner-narrated 3–5 minute video URL**.
- Assigned class repository: **PENDING — final-nc3244 in the course organization**.
- Development repository: https://github.com/nc3244/last-alibi (confirm the graded
  destination; the personal repository alone is not claimed as the class submission).

## Changes since G1

**Game agent position: in the game.**

Last Alibi is now a playable browser/Node mystery. Following my usability review,
I reduced the interface to Cameras, Talk, and Clues, shortened the introduction,
added a persistent goal/counter and one-click defense, and replaced the 24-turn
dawn wait with three minutes to submit a supported case. A correct culprit plus
three recovered objective records wins immediately. Interview-response time is
excluded from the player timer; reading and choosing suspects still consume it.

The bounded interview agent selects canonical claim IDs from one worker's
allowed knowledge, shown evidence, and accepted prior claims. The deterministic
engine owns truth, routes, attacks, power, time, and score. Local preview rules
and a scripted baseline run the same case; live/deployed model evidence remains
pending and is not represented by the local comparison.

## Evidence map

The README links the [Update GDD](update-gdd.md), [Configuration](configuration.md),
[coverage map](../agent-team/coverage-map.md), [actual routed handoff](../agent-team/handoffs/001-case-to-qa.md),
[independent QA review](../agent-team/reviews/001-case-fairness.md),
[origin note](../agent-team/origin-note.md), [Playtest Log](playtest-log.md),
[working tracker / PPP](tracker.md), and [Risk Register](risk-register.md).

- Production agents: case-designer and independent QA reviewer executed; their
  actual handoff/review exists. My dated decision on the recommendations is
  **PENDING**. The third final production role is prepared, not executed.
- Deterministic checks: local results exist. **Replace with the actual GitHub
  Actions run URL before claiming remote CI passed.**
- Runtime model evaluation: **PENDING**. Zero actual runtime model trials and
  $0 API cost so far. The intentional evaluation runner is prepared; local rules
  and mocked tests are not live evidence.
- External playtest: **PENDING**. Add consent, exact build/config/hash, observed
  behavior before interpretation, and a linked change or unresolved question.
  Developer browser automation and my own feedback are not external playtests.

## Scope lock and request

Retain one case, three workers, four cameras, a three-minute player budget,
warned action-based threats, one powered door, legal claim memory, a scripted
baseline, and safe fallback. Exclude free roam, 3D, voice, generated crimes,
multiplayer, additional nights, and an engine port. The tracker records owners,
dates, dependencies, acceptance criteria and trigger/action fallbacks, with
Alpha December 2, Beta December 4, and Gold recording December 5.

Request G2 approval to continue the demonstrated loop and G3 approval of this
production baseline once the required evidence is complete. A Hold should name
corrective evidence. **No gate or final scope approval is claimed here.**

Known review findings: a camera-only route can bypass interviews and the first
threat, so agent necessity is not established; Lena's metadata description needs
a human wording decision. Preserve these as explicit findings, not hidden gaps.
