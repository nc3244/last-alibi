# Initial Playtest Log

## Status — November 24, 2026

No external playtest has been conducted or claimed. Automated browser checks
and developer walkthroughs do not count as an external player. Complete the
following for a consenting person outside the course; omit their real name.

## Owner usability feedback — November 27, 2026

Later owner request: replace the dawn wait with three minutes to make a case,
winning immediately on success. Implemented in v0.4.0 / case-180s-v1; automated
clock/boundary and browser tests pass. No human completion-rate or ideal-duration
claim follows from those tests. Observe whether a new player can finish within
the budget and distinguish case rejection, timer expiry, and a missed defense.

Observed report from Nikhil: “theres too many words on the screen and i still
dont know how to win.” This is owner feedback, not the required external test.

Interpretation: the interface emphasized atmospheric prose, logs, and controls
before making the goal and next action clear. Change: persistent win checklist,
three clue slots, shorter context/rules, next-step guidance, one-click defense,
and automatic evidence attachment. Details remain available on demand.

Build/config: v0.3.0 / night-01-v1; identify the revised UI by `uiSha256` in
`artifacts/browser-verification.json`. Developer checks passed; owner retest and
external-player comprehension are still pending. The next external test should
ask whether the player can state the three win conditions without coaching and
react to the first warning using the lock action.

## Session P01 — pending

- Test question: can a new player state the win condition and submit a correct
  supported case within three minutes, while reacting to warnings without coaching?
- Consent: pending; explain voluntary participation, fictional danger, observation,
  and any recording; obtain separate permission to share their voice/screen.
- Anonymous participant code: pending. No contact information in the repository.
- Date / build / configuration / commit or engine hash: pending; prototype
  v0.4.0 / case-180s-v1; copy the actual hash and mode at the time of play.
- Interview mode/order and prior case familiarity: pending.
- Observed actions, **before interpretation**: pending. Record camera choice,
  exact warning response, door intent, question/evidence choices, and accusation.
- Player's own words, only with consent and no identifying details: pending.
- Interpretation after observations: pending.
- Change or open question linked to a specific observation: pending.
- Change commit / acceptance check / retest: pending.

## Capture procedure

Let the player read the built-in briefing. Do not explain the solution. Observe
until the first warning and let them choose their response. At the end, ask what
they thought the saved footage meant, what made them power the door, and whether
the worker addressed a prior claim. Export the run only with consent; raw typed
questions are intentionally omitted. Name and timestamp the actual build.
If comparing modes, alternate order and record prior knowledge of this fixed
case; a second playthrough is not an independent first-exposure trial.
