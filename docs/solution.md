# Developer walkthrough — spoilers

Current build: v0.4.0 / case-180s-v1. You have three minutes of player time;
the countdown pauses only for an interview response. A supported case wins now.

1. Begin either mode. The countdown starts at 3:00; the intro/rules are free.
2. Check Loading bay, East corridor, and Break room. Each check costs 3 power;
   changing cameras and reading take countdown time but no power.
3. At 3/3 clues, click **Make your case**. The crime-scene, access, and false-alibi
   records are attached automatically.
4. Select Mara Voss and **Submit case & win** before 0:00. You win immediately;
   there is no need to wait for dawn or complete a fixed number of actions.

For the agent comparison, first ask Mara for her alibi. Recover the dock frame,
then confront it with an original follow-up or **Confront with footage**.
The adaptive local rules select `mara_recall`; scripts select `mara_revision`.
This local comparison is not evidence of a live model. Continue with the other
two required records and submit your case while time remains.

Every sixth committed action can breach the office. The preceding action ends
with an explicit warning. Use **Lock door & wait** for 8 power, or submit your
complete, correct case before advancing again. Power at zero cannot hold the lock.

The server rejects late cases even if the form was opened before the deadline.
Reloading does not restore time. A new case gets a new three-minute budget.
