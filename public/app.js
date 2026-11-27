import { drawCamera } from './camera.js';
import { NightSoundtrack } from './audio.js';
import { PROOF, CAMERA_RECORD, collectedProof, evidenceSummary, canConfront, nextMove } from './guidance.js';

const app = document.querySelector('#app');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const paths = {
  camera: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
  chat: '<path d="M21 11a8 8 0 0 1-8 8H6l-4 3 1-7a8 8 0 0 1-1-4 8 8 0 0 1 8-8h3a8 8 0 0 1 8 8Z"/><path d="M7 10h9M7 14h5"/>',
  board: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 3v18M12 8h5M12 12h5M12 16h3"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  power: '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
  shield: '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Z"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  file: '<path d="M14 2H5v20h14V7l-5-5Zm0 0v6h5M8 12h8M8 16h6"/>',
  sound: '<path d="M11 4 5 9H2v6h3l6 5V4Zm4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  check: '<path d="m5 12 4 4L20 5"/>',
  reset: '<path d="M3 10a9 9 0 1 1 1 8M3 3v7h7"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
const brand = `<span class="brand-mark">L<span>•</span></span><span>LAST ALIBI</span>`;
let sessionId = localStorage.getItem('last-alibi-session');
let data = null, briefing = null, briefingError = '', restoring = Boolean(sessionId);
let started = false, introStep = 'context', busy = false, modal = null;
let tab = 'cameras', camera = 'dock', worker = 'mara', mode = 'adaptive';
let question = '', topic = 'alibi', shown = [], accused = '', selected = [], recordId = null;
let audio = localStorage.getItem('last-alibi-sound') !== 'off';
let timerRemaining = 180000, timerSyncedAt = performance.now(), timerRunning = false;
let pendingInterview = false, polling = false, requestEpoch = 0, recordReturn = null;
const soundtrack = new NightSoundtrack();
const state = () => data.state;
const remaining = () => Math.max(0, timerRemaining - (timerRunning && !pendingInterview ? performance.now() - timerSyncedAt : 0));
const countdown = milliseconds => { const seconds = Math.ceil(milliseconds / 1000); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; };
const available = () => !busy && state().phase === 'night' && remaining() > 0;
const disabled = () => available() ? '' : 'disabled';
function acceptData(result) {
  data = result;
  timerRemaining = result.state.remainingMs;
  timerSyncedAt = performance.now();
  timerRunning = result.state.phase === 'night' && result.state.timerRunning;
}
function paintTimer() {
  if (!started || !data) return;
  const left = remaining();
  document.querySelectorAll('[data-countdown]').forEach(node => { const text = countdown(left); if (node.textContent !== text) node.textContent = text; });
  document.querySelectorAll('.timer-pill').forEach(node => node.classList.toggle('time-low', left <= 30000 && state().phase === 'night'));
  document.querySelectorAll('[data-clock-status]').forEach(node => { node.textContent = pendingInterview || !timerRunning && state().phase === 'night' ? 'Paused for reply' : 'left'; });
  soundtrack.setThreat(state().phase === 'night' && (state().warning || left <= 30000));
  if (left === 0 && state().phase === 'night' && !busy) pollTimer();
}
async function pollTimer() {
  if (!started || !sessionId || !data || state().phase !== 'night' || busy || polling) return;
  polling = true;
  const epoch = requestEpoch, id = sessionId;
  try {
    const result = await api(`/api/sessions/${id}`);
    if (epoch !== requestEpoch || id !== sessionId) return;
    acceptData(result);
    if (state().phase === 'ended') { modal = 'ending'; render(); }
    else paintTimer();
  } catch { /* Keep the local countdown running; the server enforces the deadline. */ }
  finally { polling = false; }
}

async function api(path, body) {
  const response = await fetch(path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Connection interrupted');
  return result;
}
function toast(text) {
  const node = document.querySelector('#toast'); node.textContent = text; node.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => node.classList.remove('show'), 3500);
}
function musicButton() {
  return `<button class="music-toggle ${audio ? 'on' : ''}" data-action="sound" aria-label="${audio ? 'Mute' : 'Enable'} music" aria-pressed="${audio}">${icon('sound')}<span>Music ${audio ? 'on' : 'off'}</span></button>`;
}
function audioFailure() { audio = false; toast('Music unavailable. You can keep playing.'); render(); }
function unlockAudio() {
  if (audio && (!soundtrack.enabled || soundtrack.context?.state !== 'running')) soundtrack.setEnabled(true).catch(audioFailure);
}
function prepareAccusation() {
  selected = collectedProof(state()).map(p => p.id);
  tab = 'evidence'; modal = 'accusation';
}
async function newNight() {
  if (busy) return;
  requestEpoch++;
  busy = true; render();
  try {
    acceptData(await api('/api/sessions', { mode })); sessionId = data.id;
    localStorage.setItem('last-alibi-session', sessionId);
    localStorage.setItem('last-alibi-onboarded-session', sessionId);
    started = true; shown = []; selected = []; accused = ''; question = ''; modal = null; tab = 'cameras'; camera = 'dock';
  } catch (error) { toast(error.message); }
  busy = false; render();
}
async function commit(kind, protect = false) {
  if (!available()) return;
  if (kind === 'interview' && !question.trim()) return toast('Type a question or use Ask alibi.');
  requestEpoch++;
  pendingInterview = kind === 'interview';
  if (pendingInterview) { timerRemaining = Math.max(0, timerRemaining - (timerRunning ? performance.now() - timerSyncedAt : 0)); timerSyncedAt = performance.now(); }
  busy = true; render();
  const priorProof = collectedProof(state()).length;
  try {
    acceptData(await api(`/api/sessions/${sessionId}/action`, {
      kind, locked: protect,
      ...(kind === 'sweep' ? { camera } : {}),
      ...(kind === 'interview' ? { worker, question, evidenceIds: shown, topic } : {})
    }));
    if (kind === 'interview') { question = ''; shown = []; }
    if (collectedProof(state()).length > priorProof) toast(`Clue found · ${collectedProof(state()).length}/3`);
    else if (protect && state().outcome !== 'breach') toast('The lock held. You’re safe for now.');
    soundtrack.tone(state().warning || state().outcome === 'breach');
    if (state().phase === 'ended') modal = 'ending';
  } catch (error) {
    toast(error.message);
    try { acceptData(await api(`/api/sessions/${sessionId}`)); if (state().phase === 'ended') modal = 'ending'; }
    catch { timerRunning = state().phase === 'night'; }
  }
  pendingInterview = false; busy = false; render();
}
async function quickQuestion(confront = false) {
  topic = 'alibi';
  if (confront) { shown = ['dock-frame']; question = 'Earlier you said you never left the break room. Explain this footage.'; }
  else { shown = []; question = 'Where were you when Reed died?'; }
  return commit('interview');
}
function mission() {
  const s = state(), proof = collectedProof(s).length;
  return `<section class="mission" aria-label="How to win"><p><strong>To win:</strong> submit the killer + 3 clues before 0:00.</p><div class="mission-goals"><span class="timer-pill">${icon('clock')}<b data-countdown>${countdown(remaining())}</b> <span data-clock-status>left</span></span><button data-tab="evidence" class="${proof === 3 ? 'done' : ''}">${icon('board')}<b>${proof}/3</b> clues</button><span class="${s.outcome === 'solved' ? 'done' : ''}">${icon('shield')}${s.outcome === 'solved' ? 'Case accepted' : 'Submit to win'}</span></div></section>`;
}
function guidance() {
  const s = state(), next = nextMove(s);
  if (next.danger) return `<section class="next-move danger" role="alert"><div>${icon('lock')}<span><strong>Footsteps at your door!</strong><small>${collectedProof(s).length === 3 ? 'Lock the door, or submit your case now.' : 'Lock it before your next move.'}</small></span></div><button class="primary-button defend-button" data-action="defend" ${disabled()}>Lock door & wait <small>8 power</small></button></section>`;
  const go = s.phase === 'night' && next.tab && (tab !== next.tab || next.camera && camera !== next.camera || next.worker && worker !== next.worker);
  return `<section class="next-move ${next.ready ? 'ready' : ''}" aria-label="Next step"><div>${icon(next.ready ? 'check' : 'file')}<span><small>${next.ready ? 'CASE READY' : 'NEXT STEP'}</small><strong>${esc(next.title)}</strong></span></div>${go ? '<button class="secondary-button" data-action="next-step">Go there</button>' : ''}</section>`;
}
function shell() {
  const s = state();
  return `<div class="game-shell"><header class="play-header"><a class="brand" href="#" data-action="brief" aria-label="Last Alibi help">${brand}</a><div class="play-resources"><span class="timer-pill" aria-label="Time remaining">${icon('clock')}<strong data-countdown>${countdown(remaining())}</strong><small data-clock-status>left</small></span><span class="${s.power < 25 ? 'low' : ''}">${icon('power')}<strong>${s.power}%</strong><small>power</small></span></div><div class="play-settings">${musicButton()}<button class="secondary-button help-button" data-action="brief">Help</button></div></header>
    <main class="play-main" id="main-content">${mission()}<nav class="play-tabs" aria-label="Security terminal">${[['cameras', 'Cameras', 'camera'], ['intercom', 'Talk', 'chat'], ['evidence', 'Clues', 'board']].map(([id, label, glyph]) => `<button class="nav-button ${tab === id ? 'active' : ''}" data-tab="${id}" aria-current="${tab === id ? 'page' : 'false'}">${icon(glyph)}${label}${id === 'evidence' ? `<b>${collectedProof(s).length}/3</b>` : ''}</button>`).join('')}</nav>${guidance()}${tab === 'cameras' ? camerasPanel() : tab === 'intercom' ? intercomPanel() : boardPanel()}</main>
    <footer class="play-footer"><span>${s.phase === 'night' ? (pendingInterview ? 'Timer paused for reply' : 'Make your case before time runs out') : 'Case complete'}</span><div><button data-action="history">History</button><button data-action="export">Export run</button><button data-action="restart">New case</button></div></footer></div>`;
}
function camerasPanel() {
  const s = state(), cam = s.cameras.find(c => c.id === camera), capture = s.captures[camera];
  const record = s.evidence.find(e => e.id === CAMERA_RECORD[camera]);
  return `<section class="camera-panel" aria-label="Cameras"><div class="camera-strip">${s.cameras.map(c => `<button class="camera-select ${camera === c.id ? 'selected' : ''}" data-camera="${c.id}" aria-pressed="${camera === c.id}">${icon('camera')}<span><strong>${c.name}</strong><small>${s.captures[c.id] ? 'Checked' : 'Unchecked'}</small></span>${s.captures[c.id] ? icon('check') : ''}</button>`).join('')}</div>
    <div class="monitor"><canvas id="camera-feed" role="img" aria-label="${esc(cam.name)}. ${capture ? `Saved frame at ${capture.time}.` : 'Camera not checked yet.'}"></canvas><div class="monitor-top"><span>CAM ${cam.number} · ${esc(cam.name).toUpperCase()}</span><span>${capture ? capture.time : 'NO CAPTURE'}</span></div><div class="monitor-bottom"><span>${capture ? 'SAVED FRAME' : 'CHECK CAMERA TO RECOVER FOOTAGE'}</span></div></div>
    <div class="camera-actions"><span>Switching cameras is free.</span><button class="primary-button" data-action="sweep" ${disabled()}>${busy ? 'Checking…' : 'Check camera'} <small>3 power</small></button></div>
    ${record ? `<article class="clue-result">${icon('check')}<div><strong>${PROOF.some(p => p.id === record.id) ? 'Clue collected' : 'Extra record found'}</strong><p>${esc(evidenceSummary(record))}</p></div><button class="secondary-button" data-record="${record.id}">Read record</button></article>` : ''}${waitControl()}</section>`;
}
function waitControl() {
  if (state().phase !== 'night') return '';
  const ready = collectedProof(state()).length === 3;
  return `<div class="case-control"><span>${ready ? '3 clues ready. Choose the killer.' : `Find ${3 - collectedProof(state()).length} more clue${collectedProof(state()).length === 2 ? '' : 's'} to make a case.`}</span><button class="primary-button" data-action="accuse-open" ${!ready || !available() ? 'disabled' : ''}>Make your case</button></div>`;
}
function claimBubble(claim) {
  const person = state().workers.find(w => w.id === claim.worker);
  return `<article class="claim-bubble"><span>${esc(person.name)} <time>${claim.time}</time></span><p>${esc(claim.text)}</p>${claim.revises ? '<small class="revision">Changed an earlier statement</small>' : ''}</article>`;
}
function intercomPanel() {
  const s = state(), claims = s.claims.filter(c => c.worker === worker), confront = canConfront(s, worker);
  const source = s.mode === 'scripted' ? 'Scripted baseline' : data.provider === 'openai' ? 'Live model enabled' : 'Local rules · no live AI';
  return `<section class="talk-panel" aria-label="Talk to workers"><div class="worker-tabs">${s.workers.map(w => `<button class="worker-tab ${worker === w.id ? 'selected' : ''}" data-worker="${w.id}" aria-pressed="${worker === w.id}"><span class="avatar" style="--worker:${w.color}">${w.initials}</span><span><strong>${w.name}</strong><small>${w.role}</small></span></button>`).join('')}</div><div class="talk-actions"><button class="${confront ? 'secondary-button' : 'primary-button'}" data-action="ask-alibi" ${disabled()}>Ask alibi <small>2 power</small></button>${confront ? `<button class="primary-button" data-action="confront" ${disabled()}>Confront with footage <small>2 power</small></button>` : ''}<span class="interview-source">${source}</span></div>
    <div class="conversation" id="conversation">${claims.length ? claims.slice(-2).map(claimBubble).join('') : '<div class="empty-talk">' + icon('chat') + '<p>Ask where they were when Reed died.</p></div>'}${busy ? '<p class="pending">Listening… time is paused.</p>' : ''}</div>${claims.length > 2 ? `<details class="earlier-claims"><summary>Earlier statements (${claims.length - 2})</summary>${claims.slice(0, -2).map(claimBubble).join('')}</details>` : ''}
    <form id="question-form"><label for="question">Or ask your own question</label><div class="question-row"><textarea id="question" maxlength="600" placeholder="What doesn’t add up?" rows="1" ${busy ? 'disabled' : ''}>${esc(question)}</textarea><button class="secondary-button" type="submit" ${disabled()}>Ask <small>2 power</small></button></div></form>${s.evidence.length > 1 ? `<details class="show-evidence" ${shown.length ? 'open' : ''}><summary>Show a clue ${shown.length ? `(${shown.length} selected)` : ''}</summary><div>${s.evidence.filter(e => e.id !== 'incident').map(e => `<label class="attachment ${shown.includes(e.id) ? 'chosen' : ''}"><input type="checkbox" data-show="${e.id}" ${shown.includes(e.id) ? 'checked' : ''}>${esc(PROOF.find(p => p.id === e.id)?.label || 'Maintenance record')}</label>`).join('')}</div></details>` : ''}${waitControl()}</section>`;
}
function boardPanel() {
  const s = state();
  return `<section class="proof-board" aria-label="Clue board"><div class="proof-heading"><h1>Your case: ${collectedProof(s).length}/3 clues</h1><p>${collectedProof(s).length === 3 ? 'Evidence ready. Make your case before time runs out.' : 'Find these three records. Read them to decide who is lying.'}</p></div><div class="proof-slots">${PROOF.map(p => {
    const record = s.evidence.find(e => e.id === p.id);
    return `<article class="proof-slot ${record ? 'collected' : ''}"><span class="proof-icon">${icon(record ? 'check' : 'camera')}</span><h2>${p.label}</h2><p>${record ? esc(p.summary) : `Not found · ${p.location}`}</p><button class="${record ? 'secondary-button' : 'primary-button'}" ${record ? `data-record="${p.id}"` : `data-camera="${p.camera}"`}>${record ? 'Read record' : `Go to ${p.location}`}</button></article>`;
  }).join('')}</div><details class="extra-records"><summary>Case notes & statements</summary><article><strong>Elias Reed · murdered at 23:45</strong><p>The killer is still inside. Submit a supported case within 3 minutes.</p></article>${s.evidence.filter(e => !PROOF.some(p => p.id === e.id) && e.id !== 'incident').map(e => `<button class="secondary-button" data-record="${e.id}">${esc(e.title)}</button>`).join('')}${s.claims.map(claimBubble).join('') || '<p>No statements yet. Try the Talk tab.</p>'}</details>${waitControl()}</section>`;
}
function contextBoard() {
  return `<div class="case-intro compact-intro"><header class="case-intro-header"><a class="brand" href="#" aria-label="Last Alibi case file">${brand}</a>${musicButton()}</header><main class="case-intro-main" aria-labelledby="case-intro-title"><div class="case-intro-heading"><div><span class="eyebrow">TONIGHT’S CASE</span><h1 id="case-intro-title" tabindex="-1">3 minutes.<br><em>Catch the killer.</em></h1></div></div><section class="intro-evidence-board" aria-label="Evidence board: case context"><article class="dispatch-note"><span class="paper-pin"></span><span class="paper-label">VICTIM · ELIAS REED</span><h2>Murdered at 23:45.</h2><p>You’re the security guard. The killer is still inside.</p><div class="dispatch-facts"><div><span>CRIME SCENE</span><strong>Loading bay</strong></div><div><span>CASE DEADLINE</span><strong>03:00</strong></div></div></article><div class="intro-worker-files"><h2>Three workers. One killer.</h2>${(briefing?.workers || []).map(w => `<article class="worker-file"><span class="avatar" style="--worker:${w.color}">${esc(w.initials)}</span><div><h3>${esc(w.name)}</h3><span>${esc(w.role)}</span></div></article>`).join('')}</div></section><div class="intro-win"><span>${icon('board')}Find 3 clues</span><span>${icon('chat')}Pick the killer</span><span>${icon('shield')}Submit your case</span></div><div class="case-intro-bottom"><span class="intro-paused">The 3-minute timer starts when you begin.</span>${briefingError ? '<button class="primary-button" data-action="retry-briefing">Reconnect</button>' : `<button class="primary-button" data-action="review-rules" ${!briefing || restoring ? 'disabled' : ''}>${!briefing || restoring ? 'Loading…' : 'Continue to the rules'}</button>`}</div>${data && state().tick > 0 ? '<button class="text-button return-to-run" data-action="resume-current">Back to your current run</button>' : ''}</main></div>`;
}
function brief(isIntro = false) {
  return `<div class="overlay"><section class="brief modal rules-modal simple-rules" role="dialog" aria-modal="true" aria-labelledby="brief-title"><div class="rules-top">${isIntro ? '<span class="eyebrow">HOW TO WIN</span>' : `<span class="timer-pill">${icon('clock')}<b data-countdown>${countdown(remaining())}</b> left</span>`}${musicButton()}</div><h1 id="brief-title" tabindex="-1">Make a case in 3 minutes.</h1><div class="brief-rules"><div>${icon('camera')}<p><strong>Find 3 clues.</strong>Check cameras. Compare what workers say.</p></div><div>${icon('lock')}<p><strong>Choose the killer.</strong>Read the clues. Compare the workers’ stories.</p></div><div>${icon('shield')}<p><strong>Submit before 0:00.</strong>A correct case with 3 clues wins immediately.</p></div></div><p class="rule-danger-tip">Footsteps? Use <b>Lock door & wait</b>. The timer pauses for interview replies.</p>${isIntro ? '<details class="play-options"><summary>Interview options</summary><div class="mode-picker">' + ['adaptive', 'scripted'].map(m => `<label><input type="radio" name="mode" value="${m}" ${mode === m ? 'checked' : ''}><span><strong>${m === 'adaptive' ? 'Adaptive interviews' : 'Scripted baseline'}</strong><small>${m === 'adaptive' ? 'Local rules without API setup' : 'Preset responses'}</small></span></label>`).join('') + '</div></details>' : ''}<button class="primary-button wide" data-action="${isIntro ? 'start' : 'close'}" ${busy ? 'disabled' : ''}>${busy ? 'Starting…' : isIntro ? 'Begin the night shift' : 'Back to the game'}</button>${isIntro ? '<button class="skip-rules" data-action="skip-rules" ' + (busy ? 'disabled' : '') + '>Skip rules & start</button><button class="text-button modal-back" data-action="back-to-case">Back to the evidence board</button>' : ''}</section></div>`;
}
function accusationModal() {
  const s = state(), count = selected.length;
  return `<div class="overlay"><section class="modal accusation-modal simple-accusation" role="dialog" aria-modal="true" aria-labelledby="accuse-title"><div class="case-modal-heading"><span class="eyebrow">MAKE YOUR CASE</span><span class="timer-pill">${icon('clock')}<b data-countdown>${countdown(remaining())}</b> left</span></div><h1 id="accuse-title" tabindex="-1">Who killed Reed?</h1><p>${count === 3 ? 'Your 3 clues are attached. Choose the killer and submit.' : `You need ${3 - count} more clue${count === 2 ? '' : 's'} for a complete case.`}</p><div class="accuse-workers">${s.workers.map(w => `<label class="${accused === w.id ? 'chosen' : ''}"><input type="radio" name="accused" value="${w.id}" ${accused === w.id ? 'checked' : ''}><span class="avatar" style="--worker:${w.color}">${w.initials}</span><span><strong>${w.name}</strong><small>${w.role}</small></span></label>`).join('')}</div><div class="auto-attached" aria-label="Attached evidence"><strong>${count}/3 clues attached</strong>${PROOF.map(p => `<div class="attached-proof ${selected.includes(p.id) ? 'done' : 'missing'}">${icon(selected.includes(p.id) ? 'check' : 'file')}<span>${p.label}</span>${selected.includes(p.id) ? `<button class="text-button" data-record="${p.id}">Read</button>` : '<small>Not found</small>'}</div>`).join('')}</div><button class="primary-button wide" data-action="accuse-submit" ${!accused || count !== 3 || !available() ? 'disabled' : ''}>Submit case & win</button><button class="text-button modal-back" data-action="close">Back to clues</button></section></div>`;
}
function endingModal() {
  const s = state(), win = s.outcome === 'solved', expired = s.outcome === 'timeout', dead = s.outcome === 'breach';
  const reason = expired ? 'The 3 minutes ran out before you submitted a complete case.' : dead ? s.power === 0 ? 'Power ran out. The office lock opened.' : 'You left the door open when the footsteps reached you.' : s.accusation?.correct ? 'The case needed all 3 clues.' : 'Your accusation didn’t match the evidence.';
  return `<div class="overlay"><section class="modal ending-modal ${!win ? 'lost' : ''}" role="dialog" aria-modal="true" aria-labelledby="ending-title"><div class="ending-icon">${icon(win ? 'shield' : expired ? 'clock' : 'lock')}</div><h1 id="ending-title" tabindex="-1">${win ? 'You win.' : expired ? 'Time’s up.' : dead ? 'You didn’t make it.' : 'Case rejected.'}</h1><p>${win ? `Case accepted with ${countdown(s.remainingMs)} left. You proved who killed Reed.` : reason}</p><div class="result-checklist"><span class="${collectedProof(s).length === 3 ? 'done' : ''}">${icon(collectedProof(s).length === 3 ? 'check' : 'file')}${collectedProof(s).length}/3 clues found</span><span class="${s.accusation?.correct ? 'done' : ''}">${icon(s.accusation?.correct ? 'check' : 'shield')}Correct killer identified</span><span class="${win ? 'done' : ''}">${icon(win ? 'check' : 'clock')}Supported case before 0:00</span></div>${dead ? '<p class="retry-tip">When the warning turns red, use <b>Lock door & wait</b>.</p>' : win || s.outcome === 'case_failed' ? `<details><summary>Case explanation</summary><p>${esc(s.solution.explanation)}</p></details>` : '<p class="retry-tip">Next time, submit as soon as your 3 clues are ready.</p>'}<button class="primary-button wide" data-action="restart">Try another case</button><div class="ending-buttons"><button class="text-button" data-action="export">Export this run</button><button class="text-button" data-action="close">Review the terminal</button></div></section></div>`;
}
function otherModal() {
  let title = '', body = '';
  if (modal === 'restart') {
    title = 'Start a new case?'; body = '<p>Your current run stays available until you begin.</p><button class="primary-button wide" data-action="restart-confirm">Review the case file</button><button class="text-button modal-back" data-action="close">Keep current run</button>';
  } else if (modal === 'history') {
    title = 'Shift history'; body = `<div class="history-list">${state().events.map(e => `<article><time>${e.time}</time><p>${esc(e.text)}</p></article>`).join('')}</div><button class="secondary-button wide" data-action="close">Back</button>`;
  } else if (modal === 'record') {
    const record = state().evidence.find(e => e.id === recordId);
    if (!record) return '';
    title = PROOF.find(p => p.id === record.id)?.label || record.title;
    body = `<span class="record-time">${esc(record.type)} · ${record.time}</span><p>${esc(record.text)}</p><button class="primary-button wide" data-action="record-close">Back</button>`;
  }
  return `<div class="overlay"><section class="modal detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title"><div class="case-modal-heading"><h1 id="detail-title" tabindex="-1">${title}</h1>${state().phase === 'night' ? `<span class="timer-pill">${icon('clock')}<b data-countdown>${countdown(remaining())}</b> left</span>` : ''}</div>${body}</section></div>`;
}
function render() {
  const active = document.activeElement;
  const focusSelector = active?.id ? `#${CSS.escape(active.id)}` : active?.dataset.action ? `[data-action="${CSS.escape(active.dataset.action)}"]` : active?.name ? `input[name="${CSS.escape(active.name)}"][value="${CSS.escape(active.value)}"]` : null;
  const screen = !started ? `intro-${introStep}` : modal || 'game';
  const changed = render.previousScreen !== screen;
  if (!started) app.innerHTML = `<div ${introStep === 'rules' ? 'inert aria-hidden="true"' : ''}>${contextBoard()}</div>${introStep === 'rules' ? brief(true) : ''}`;
  else app.innerHTML = `<div ${modal ? 'inert aria-hidden="true"' : ''}>${shell()}</div>` + (modal === 'brief' ? brief() : modal === 'accusation' ? accusationModal() : modal === 'ending' ? endingModal() : modal ? otherModal() : '');
  bind();
  const canvas = document.querySelector('#camera-feed'); if (canvas) drawCamera(canvas, camera, state().captures[camera], state().tick);
  const conversation = document.querySelector('#conversation'); if (conversation) conversation.scrollTop = conversation.scrollHeight;
  if (changed && document.querySelector('.modal')) document.querySelector('.modal h1')?.focus({ preventScroll: true });
  else if (!changed && focusSelector) document.querySelector(`${document.querySelector('.modal') ? '.modal ' : ''}${focusSelector}`)?.focus({ preventScroll: true });
  if (changed) { document.querySelector('.overlay')?.scrollTo(0, 0); if (!started && introStep === 'context') window.scrollTo(0, 0); }
  if (started && !modal && render.previousScreen?.startsWith('intro-')) window.scrollTo(0, 0);
  if (started && state().warning && !render.wasWarning) document.querySelector('.next-move.danger')?.scrollIntoView({ block: 'center' });
  render.wasWarning = started && Boolean(data?.state.warning);
  render.previousScreen = screen;
  paintTimer();
}
async function doAction(action) {
  if (action === 'sound') {
    audio = !audio; localStorage.setItem('last-alibi-sound', audio ? 'on' : 'off');
    soundtrack.setEnabled(audio).catch(audioFailure); render(); return;
  }
  unlockAudio();
  if (action === 'start' || action === 'skip-rules') return newNight();
  if (action === 'retry-briefing') return loadBriefing();
  if (action === 'sweep' || action === 'wait') return commit(action);
  if (action === 'defend') return commit('wait', true);
  if (action === 'ask-alibi' || action === 'confront') return quickQuestion(action === 'confront');
  if (action === 'review-rules' && briefing && !restoring) introStep = 'rules';
  if (action === 'back-to-case') introStep = 'context';
  if (action === 'brief') modal = 'brief';
  if (action === 'history') modal = 'history';
  if (action === 'close') modal = null;
  if (action === 'record-close') modal = recordReturn;
  if (action === 'restart') modal = 'restart';
  if (action === 'restart-confirm') { started = false; introStep = 'context'; modal = null; }
  if (action === 'resume-current' && data) { started = true; modal = state().phase === 'ended' ? 'ending' : null; }
  if (action === 'next-step') {
    const next = nextMove(state());
    if (next.tab) tab = next.tab;
    if (next.camera) camera = next.camera;
    if (next.worker) worker = next.worker;
    if (next.evidenceId) shown = [next.evidenceId];
  }
  if (action === 'accuse-open' && available()) prepareAccusation();
  if (action === 'accuse-submit' && accused && available()) {
    requestEpoch++;
    busy = true; render();
    try { acceptData(await api(`/api/sessions/${sessionId}/accuse`, { suspect: accused, evidenceIds: selected })); modal = 'ending'; }
    catch (error) { toast(error.message); }
    busy = false;
  }
  if (action === 'export' && sessionId) {
    try {
      const trace = await api(`/api/sessions/${sessionId}/export`);
      const url = URL.createObjectURL(new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), ...trace }, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = `last-alibi-${state().mode}-turn-${state().tick}.json`; link.click(); URL.revokeObjectURL(url); toast('Run exported.');
    } catch (error) { toast(error.message); }
  }
  render();
}
function bind() {
  document.querySelectorAll('[data-action]').forEach(el => el.addEventListener('click', event => { event.preventDefault(); doAction(el.dataset.action); }));
  document.querySelectorAll('[data-tab]').forEach(el => el.addEventListener('click', () => { tab = el.dataset.tab; render(); }));
  document.querySelectorAll('[data-camera]').forEach(el => el.addEventListener('click', () => { camera = el.dataset.camera; tab = 'cameras'; render(); }));
  document.querySelectorAll('[data-worker]').forEach(el => el.addEventListener('click', () => { worker = el.dataset.worker; shown = []; render(); }));
  document.querySelectorAll('[data-record]').forEach(el => el.addEventListener('click', () => { recordId = el.dataset.record; recordReturn = modal === 'accusation' ? 'accusation' : null; modal = 'record'; render(); }));
  document.querySelector('#question')?.addEventListener('input', event => { question = event.target.value; });
  document.querySelector('#question-form')?.addEventListener('submit', event => { event.preventDefault(); commit('interview'); });
  document.querySelectorAll('[data-show]').forEach(el => el.addEventListener('change', () => {
    const id = el.dataset.show;
    if (el.checked && shown.length >= 3) { el.checked = false; return toast('Show up to three clues.'); }
    shown = el.checked ? [...shown, id] : shown.filter(value => value !== id); render();
  }));
  document.querySelectorAll('input[name=mode]').forEach(el => el.addEventListener('change', () => { mode = el.value; }));
  document.querySelectorAll('input[name=accused]').forEach(el => el.addEventListener('change', () => { accused = el.value; render(); }));
}
document.addEventListener('keydown', event => {
  const dialog = document.querySelector('.modal');
  if (event.key === 'Tab' && dialog) {
    const nodes = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), summary')].filter(el => el.getClientRects().length);
    const first = nodes[0], last = nodes.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog.querySelector('h1'))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
  if (event.key === 'Escape' && !busy) {
    if (!started && introStep === 'rules') introStep = 'context';
    else if (modal === 'record') modal = recordReturn;
    else modal = null;
    render();
  }
  if (modal || !data || !started || busy || /INPUT|TEXTAREA/.test(event.target.tagName)) return;
  if (['1', '2', '3', '4'].includes(event.key)) { camera = state().cameras[Number(event.key) - 1].id; tab = 'cameras'; render(); }
});
document.addEventListener('visibilitychange', () => soundtrack.visibilityChanged(document.hidden).catch(() => {}));
async function loadBriefing() {
  briefingError = ''; render();
  try { briefing = await api('/api/briefing'); } catch (error) { briefingError = error.message; }
  render();
}
async function restoreSession() {
  if (!sessionId) return;
  try {
    acceptData(await api(`/api/sessions/${sessionId}`)); mode = state().mode;
    started = state().tick > 0 || localStorage.getItem('last-alibi-onboarded-session') === sessionId;
    if (started && state().phase === 'ended') modal = 'ending';
  } catch { localStorage.removeItem('last-alibi-session'); sessionId = null; }
}
render();
await Promise.allSettled([loadBriefing(), restoreSession()]);
restoring = false; render();
setInterval(paintTimer, 200);
setInterval(pollTimer, 1000);
