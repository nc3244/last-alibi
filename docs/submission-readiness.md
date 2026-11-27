# Review readiness — November 27, 2026

Accepted gameplay baseline: **v0.4.0 / case-180s-v1**, three-minute case. No game
source/canon change was made while preparing the submission tools and documents.

| Item | Current evidence | Remaining human/access step |
|---|---|---|
| First playable | Local game, developer browser run, deterministic cases | Retain accepted build; confirm comprehension with an external person |
| Live game agent | Server adapter, legal-ID validation, actual abort tests; readiness runner says local rules | Choose model/provider, configure private credentials/rates, approve live run, record actual deployed result |
| External playtest | Session card and log template | A consenting person outside the course must actually play |
| Two production agents | Actual case-design proposal, routed handoff, independent QA report | Nikhil's dated decision on the actual review remains pending |
| Third final production agent | Engineering role brief exists | Actual independent execution/evidence remains pending |
| Remote CI / class repo | Workflow exists; personal repository has write access | Class repo access/creation denied; actual remote run link to be recorded after push |
| Documents / plan | GDD/configuration, coverage, risks, PPP, scope and dated acceptance criteria | Fill genuine human/live results and tracker URLs |
| Recording | 4:30 narration script; 61.3-second silent developer gameplay capture completed | Add your narration and required human/live/CI evidence; upload the final recording |
| Discussion post | Draft with correct position line and evidence map | Replace pending links, review, and submit in CourseWorks |

The playable and evidence package is saved in local commit `d1504ad` on
`prototype/first-playable`. The attempted backup push to `nc3244/last-alibi`
was rejected because the current GitHub OAuth login lacks the `workflow` scope
needed for `.github/workflows/ci.yml`. Authorization is pending. No remote CI
run exists for that commit yet; a local pass is not a GitHub Actions result.

Local deterministic checks: **42/42 tests passed** after adding two tests for
the optional live-evaluation runner. The independent QA agent's earlier
**40/40** result remains recorded as observed, not rewritten to the later count.
The gameplay-source hash remains the same. Eight offline scenarios pass.

The [recording manifest](../artifacts/recording-manifest.json) identifies the
silent clip. Recreate it locally with
`/opt/homebrew/opt/python@3.13/bin/python3.13 tools/record-walkthrough.py` when the
local-rule game is running; the generated video stays outside Git. This is a
developer capture, not the required final narrated recording or human playtest.

## Repository access evidence

The logged-in account is `nc3244`. Reading
`columbia-university-ai-games/final-nc3244` returned 404 (missing repository or
insufficient access). An explicitly requested private-repository creation attempt
was rejected: `nc3244 does not have the correct permissions to execute
CreateRepository`. No class repo was created and no visibility workaround was
used. The existing `nc3244/last-alibi` repository has ADMIN/write access. An
instructor/Classroom invitation or manually created accessible class repository
is still needed before claiming the graded destination has been updated.

## Human decisions to record

Already received: keep the current three-minute version. Still pending after
agent review: disposition of the optional interview/threat bypass finding,
whether to apply the proposed neutral Lena-description correction, and approval
of any final production baseline. No agent approves a course gate or merges on
the owner's behalf. A prepared brief, silent recording, or local mock is never
substituted for an actually executed agent, human playtest, or live model trial.
