# External playtest session card

Give this to one person outside the course. This is preparation, not a completed
playtest. Use a participant code, not their name/contact details, in repository
logs. Ask before observing and separately before recording/sharing their voice
or screen. Participation is voluntary; they may stop at any time.

Suggested consent request: “May I observe you playing a fictional mystery game
for about five minutes and take anonymous notes for my course? May I also record
your screen/voice and share that recording in the course review?” Record each
answer; declining recording does not prevent a consented observation session.

1. Note the date, participant code, build v0.4.0, config case-180s-v1, source/UI
   hashes, interview mode, and whether they have seen the case before.
2. Let them read the opening/rules. Do not explain the solution or direct choices.
3. Observe first camera/question, reaction to the first warning, whether they
   understand 0/3 clues and Make your case, and whether they submit before zero.
4. Write what they did before writing why you think they did it. Record clock,
   power, and accepted claim/evidence choices with consent. Export the run only
   if they agree; exports omit raw typed questions.
5. Ask: “What did you have to do to win?”, “What made you choose that suspect?”,
   “What did the warning mean?”, and “Did the worker address the earlier claim?”
6. Fill `playtest-log.md` with observations, then interpretation, then a change
   or open question linked to the finding. Add a retest/commit if a change follows.

The primary question: can a new player understand the goal and finish a supported
case in three minutes without coaching? Do not count automated agent play or
Nikhil's own feedback as this required external observation.
