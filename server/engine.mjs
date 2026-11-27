import { VERSION, CONFIG_VERSION, CASE_DURATION_MS, CULPRIT, isAttack, COST, CAMERAS, EVIDENCE, WORKERS, locations } from './case.mjs';
import { acceptedClaim, localReply, scriptedReply } from './interview.mjs';

export function time(milliseconds) { const seconds = Math.floor(milliseconds / 1000); return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }
const stamp = state => time(state.durationMs - state.remainingMs);
export function newGame(mode = 'adaptive') {
  if (!['adaptive', 'scripted'].includes(mode)) throw new Error('Unknown interview mode');
  return {
    version: VERSION, configVersion: CONFIG_VERSION, mode, tick: 0, power: 100,
    durationMs: CASE_DURATION_MS, remainingMs: CASE_DURATION_MS, timerRunning: true,
    door: false, phase: 'night', outcome: null, evidence: [{ ...EVIDENCE.incident, capturedAt: '00:00' }],
    claims: [], captures: {}, attacksBlocked: 0, trace: [],
    events: [{ time: '00:00', text: 'Three minutes. Recover the clues, identify the killer, and submit your case.', kind: 'info' }]
  };
}
export function warning(state) {
  return state.phase === 'night' && isAttack(state.tick + 1);
}
export function caseLinks(state) {
  const ids = new Set(state.evidence.map(e => e.id));
  return [
    { id: 'presence', title: 'Place someone at the scene', hint: 'Recover the loading-bay incident buffer.', complete: ids.has('dock-frame') },
    { id: 'access', title: 'Independently verify access', hint: 'Recover the east-corridor access log.', complete: ids.has('badge-log') },
    { id: 'alibi', title: 'Test the break-room alibi', hint: 'Recover the break-room incident buffer.', complete: ids.has('break-frame') }
  ];
}
export function validateAction(state, input) {
  if (state.phase !== 'night' || state.remainingMs <= 0) throw new Error('This case has ended');
  if (!input || typeof input !== 'object') throw new Error('Choose an action');
  if (!['sweep', 'interview', 'wait'].includes(input.kind)) throw new Error('Unknown action');
  if (typeof input.locked !== 'boolean') throw new Error('Choose the next door state');
  const action = { kind: input.kind, locked: input.locked };
  if (input.kind === 'sweep') {
    if (!CAMERAS.some(c => c.id === input.camera)) throw new Error('Unknown camera');
    action.camera = input.camera;
  }
  if (input.kind === 'interview') {
    if (!Object.hasOwn(WORKERS, input.worker)) throw new Error('Unknown worker');
    if (typeof input.question !== 'string' || !input.question.trim() || input.question.length > 600) throw new Error('Ask a question of 1–600 characters');
    if (!Array.isArray(input.evidenceIds) || input.evidenceIds.length > 3 || input.evidenceIds.some(id => !state.evidence.some(e => e.id === id))) throw new Error('Only recovered evidence can be shown');
    if (input.topic && !['alibi', 'motive', 'general'].includes(input.topic)) throw new Error('Unknown topic');
    Object.assign(action, { worker: input.worker, question: input.question.trim(), evidenceIds: [...new Set(input.evidenceIds)], topic: input.topic || 'alibi' });
  }
  return action;
}
function event(state, text, kind = 'info') { state.events.unshift({ time: stamp(state), text, kind }); }
export function advanceClock(previous, elapsedMs) {
  if (!Number.isFinite(elapsedMs) || elapsedMs < 0) throw new Error('Invalid elapsed time');
  if (previous.phase === 'ended') return previous;
  const state = structuredClone(previous);
  state.remainingMs = Math.max(0, state.remainingMs - elapsedMs);
  if (state.remainingMs === 0) {
    state.phase = 'ended'; state.outcome = 'timeout'; state.timerRunning = false;
    event(state, 'Time ran out before you submitted a complete case.', 'danger');
  }
  return state;
}

export function step(previous, raw, proposal) {
  const action = validateAction(previous, raw);
  const state = structuredClone(previous);
  const before = { tick: state.tick, power: state.power };
  let reply = null;
  if (action.kind === 'sweep') {
    const camera = CAMERAS.find(c => c.id === action.camera);
    const positions = locations(state.tick);
    const occupants = Object.entries(positions).filter(([, room]) => room === action.camera).map(([worker]) => action.camera === 'corridor' && worker === CULPRIT ? 'unknown' : worker);
    state.captures[action.camera] = { time: stamp(state), tick: state.tick, occupants };
    if (!state.evidence.some(e => e.id === camera.clue)) {
      state.evidence.push({ ...EVIDENCE[camera.clue], capturedAt: stamp(state) });
      event(state, `Incident buffer recovered: ${EVIDENCE[camera.clue].title}. Saved to the evidence board.`, 'evidence');
    } else event(state, `${camera.name} sweep saved. ${occupants.length ? 'Movement recorded.' : 'No movement recorded.'}`);
  }
  if (action.kind === 'interview') {
    const selected = proposal || (state.mode === 'scripted' ? scriptedReply(state, action) : localReply(state, action));
    reply = { ...acceptedClaim(state, action, selected), time: stamp(state), tick: state.tick, shownEvidence: action.evidenceIds };
    state.claims.push(reply);
    event(state, `${WORKERS[action.worker].name}: “${reply.text}”`, 'interview');
  }
  const cost = COST[action.kind] + (action.locked ? COST.door : 0);
  state.power = Math.max(0, state.power - cost);
  state.door = action.locked && state.power > 0;
  const nextTick = state.tick + 1;
  if (isAttack(nextTick)) {
    if (state.door) {
      state.attacksBlocked++;
      event(state, 'A violent impact shakes the office door. The powered lock holds. The footsteps retreat.', 'defense');
    } else {
      state.phase = 'ended'; state.outcome = 'breach';
      event(state, 'The office door opens. You are not alone anymore.', 'danger');
    }
  } else if (action.kind === 'wait') event(state, state.door ? 'You hold the office door and listen.' : 'You hold position. The door is unpowered.');
  state.tick = nextTick;
  if (warning(state)) event(state, 'FOOTSTEPS AT THE OFFICE. A hand tests the handle. Power the door on your NEXT action.', 'danger');
  if (state.phase === 'ended') state.timerRunning = false;
  if (state.power === 0 && before.power > 0) event(state, 'Emergency power exhausted. The office lock has released.', 'danger');
  state.trace.push({ action: { ...action, question: action.kind === 'interview' ? '[omitted; player text is not retained in trace]' : undefined }, before, after: { tick: state.tick, power: state.power, phase: state.phase }, cost, reply: reply ? { claimId: reply.claimId, source: reply.source, approach: reply.approach } : null });
  return state;
}
export function accuse(previous, suspect, ids) {
  if (previous.phase !== 'night' || previous.remainingMs <= 0) throw new Error('This case has ended');
  if (!Object.hasOwn(WORKERS, suspect)) throw new Error('Choose one worker');
  if (!Array.isArray(ids) || ids.length > 5 || ids.some(id => !previous.evidence.some(e => e.id === id))) throw new Error('Choose recovered evidence');
  const state = structuredClone(previous);
  const selected = [...new Set(ids)];
  const supported = ['dock-frame', 'badge-log', 'break-frame'].every(id => selected.includes(id));
  state.phase = 'ended';
  state.outcome = suspect === CULPRIT && supported ? 'solved' : 'case_failed';
  state.timerRunning = false;
  state.accusation = { suspect, evidenceIds: selected, correct: suspect === CULPRIT, supported };
  event(state, state.outcome === 'solved' ? 'Case accepted. The footage, access record, and broken alibi establish Mara Voss as the killer.' : 'The submitted case does not establish the correct culprit with all three records.', state.outcome === 'solved' ? 'defense' : 'danger');
  return state;
}
export function view(state) {
  return {
    ...state, time: stamp(state), warning: warning(state), links: caseLinks(state),
    evidence: state.evidence.map(({ supports, exonerates, ...visible }) => visible),
    workers: Object.values(WORKERS), cameras: CAMERAS.map(({ clue, ...camera }) => camera), cost: COST,
    ...(state.phase === 'ended' ? { solution: { culprit: CULPRIT, explanation: 'Mara followed Reed into the loading bay at 23:42 and used her assigned badge at 23:44. The break-room buffer disproves her alibi. Ivo’s unauthorized repair and Lena’s sleeping were unrelated secrets.' } } : {})
  };
}
