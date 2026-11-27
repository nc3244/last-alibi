import { CLAIMS, WORKERS } from './case.mjs';

export function legalClaims(state, worker, shown = []) {
  const history = state.claims.filter(c => c.worker === worker).map(c => c.claimId);
  return Object.entries(CLAIMS[worker]).filter(([, c]) =>
    (!c.requires || c.requires.some(id => shown.includes(id))) &&
    (!c.memory || history.includes(c.memory))
  ).map(([id, claim]) => ({ id, ...claim }));
}

export function interviewContext(state, action) {
  return {
    worker: WORKERS[action.worker],
    question: action.question,
    shownEvidence: action.evidenceIds.map(id => {
      const { supports, exonerates, ...visible } = state.evidence.find(e => e.id === id);
      return visible;
    }),
    priorClaims: state.claims.filter(c => c.worker === action.worker).map(({ claimId, text, time }) => ({ claimId, text, time })),
    legalClaims: legalClaims(state, action.worker, action.evidenceIds).map(({ id, text, topic, revises }) => ({ id, text, topic, ...(revises ? { revises } : {}) }))
  };
}

export function scriptedReply(state, action) {
  const legal = legalClaims(state, action.worker, action.evidenceIds);
  const selected = legal.find(c => c.topic === 'evidence') || legal.find(c => c.topic === (action.topic || 'alibi')) || legal[0];
  return { claimId: selected.id, approach: 'direct', source: 'scripted' };
}

export function localReply(state, action) {
  const legal = legalClaims(state, action.worker, action.evidenceIds);
  const recall = /earlier|before|said|told|remember|claim|story|lied|lying|contradict/i.test(action.question);
  const alibi = /where|when|alibi|location|what were|doing|time/i.test(action.question);
  const motive = /why|motive|audit|reed|afraid|fired|ledger|accounts/i.test(action.question);
  const wanted = recall && legal.some(c => c.topic === 'recall') ? 'recall' :
    action.evidenceIds.length && legal.some(c => c.topic === 'evidence') ? 'evidence' :
    motive && !alibi ? 'motive' : /door|power|advice|help|happen/i.test(action.question) ? 'general' : 'alibi';
  return { claimId: (legal.find(c => c.topic === wanted) || legal[0]).id, approach: recall ? 'remembered' : action.evidenceIds.length ? 'confronted' : 'direct', source: 'local-rules' };
}

export function validateReply(state, action, proposal) {
  if (!proposal || typeof proposal !== 'object' || Array.isArray(proposal)) return false;
  if (Object.keys(proposal).some(k => !['claimId', 'approach', 'source'].includes(k))) return false;
  return legalClaims(state, action.worker, action.evidenceIds).some(c => c.id === proposal.claimId) &&
    ['direct', 'confronted', 'remembered'].includes(proposal.approach);
}

export function acceptedClaim(state, action, proposal) {
  if (!validateReply(state, action, proposal)) throw new Error('Invalid interview proposal');
  const claim = CLAIMS[action.worker][proposal.claimId];
  return { worker: action.worker, claimId: proposal.claimId, text: claim.text, revises: claim.revises || null, approach: proposal.approach, source: proposal.source };
}
