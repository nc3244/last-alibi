// Guidance uses only recovered records and accepted claims, never hidden state.
export const PROOF = [
  { id: 'dock-frame', camera: 'dock', label: 'Crime scene', location: 'Loading bay', summary: 'Mara entered the loading bay with Reed at 23:42.' },
  { id: 'badge-log', camera: 'corridor', label: 'Door access', location: 'East corridor', summary: 'Mara’s badge opened the loading-bay door at 23:44.' },
  { id: 'break-frame', camera: 'breakroom', label: 'False alibi', location: 'Break room', summary: 'Mara’s chair was empty. Lena was asleep in the break room.' }
];
export const CAMERA_RECORD = { dock: 'dock-frame', workshop: 'relay-report', breakroom: 'break-frame', corridor: 'badge-log' };
export function collectedProof(state) { return PROOF.filter(p => state.evidence.some(e => e.id === p.id)); }
export function evidenceSummary(record) {
  return PROOF.find(p => p.id === record.id)?.summary || (record.id === 'relay-report' ? 'The bench recording places Ivo in maintenance during the murder.' : record.id === 'incident' ? 'Reed was killed at 23:45. You have 3 minutes to make a case.' : record.title);
}
export function canConfront(state, worker) {
  return worker === 'mara' && state.claims.some(c => c.claimId === 'mara_denial') && state.evidence.some(e => e.id === 'dock-frame') && !state.claims.some(c => c.worker === worker && c.revises === 'mara_denial');
}
export function nextMove(state) {
  if (state.phase === 'ended') return { title: state.outcome === 'solved' ? 'Case closed. You win.' : 'Case over. Review your result.', tab: 'evidence' };
  if (state.warning) return { title: 'Someone is at your door. Lock it now.', danger: true };
  if (collectedProof(state).length === 3) return { title: 'All 3 clues found. Make your case now.', ready: true };
  if (!state.claims.length) return { title: 'Ask a worker where they were.', tab: 'intercom' };
  if (canConfront(state, 'mara')) return { title: 'The footage challenges Mara’s alibi. Confront her.', tab: 'intercom', worker: 'mara', evidenceId: 'dock-frame' };
  const missing = PROOF.find(p => !state.evidence.some(e => e.id === p.id));
  if (missing) return { title: `Check ${missing.location} for a clue.`, tab: 'cameras', camera: missing.camera };
  return { title: 'Make your case before time runs out.', ready: true };
}
