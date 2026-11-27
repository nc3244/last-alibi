export const VERSION = '0.4.0';
export const CONFIG_VERSION = 'case-180s-v1';
export const CASE_DURATION_MS = 180000;
export const CULPRIT = 'mara';
export const isAttack = tick => tick > 0 && tick % 6 === 0;
export const COST = Object.freeze({ sweep: 3, interview: 2, wait: 1, door: 7 });
export const WORKERS = Object.freeze({
  mara: { id: 'mara', name: 'Mara Voss', role: 'Shift supervisor', initials: 'MV', color: '#b99b75', description: 'Twelve years on the night shift. Knows every lock.' },
  ivo: { id: 'ivo', name: 'Ivo Chen', role: 'Maintenance technician', initials: 'IC', color: '#82a4a0', description: 'Called in to repair a failing security relay.' },
  lena: { id: 'lena', name: 'Lena Ortiz', role: 'Cleaner', initials: 'LO', color: '#9d96b6', description: 'Last person to see the auditor alive.' }
});
export const CAMERAS = [
  { id: 'dock', number: '01', name: 'Loading bay', note: 'Freight doors · west wing', clue: 'dock-frame' },
  { id: 'workshop', number: '02', name: 'Maintenance', note: 'Repair benches · lower level', clue: 'relay-report' },
  { id: 'breakroom', number: '03', name: 'Break room', note: 'Staff facilities · north wing', clue: 'break-frame' },
  { id: 'corridor', number: '04', name: 'East corridor', note: 'Office approach · east wing', clue: 'badge-log' }
];
export const EVIDENCE = {
  'incident': { id: 'incident', title: 'The incident', type: 'Dispatch', time: '23:58', text: 'Auditor Elias Reed was killed in the loading bay at approximately 23:45. The killer is still inside. You have three minutes to submit a supported case before the emergency lockdown fails.', supports: [] },
  'dock-frame': { id: 'dock-frame', title: 'Someone was at the dock', type: 'Recovered footage', time: '23:42', text: 'The incident buffer shows Mara Voss entering the loading bay behind Elias Reed. Her supervisor badge is visible. Compare this timestamp with her account of the night.', supports: ['mara'] },
  'relay-report': { id: 'relay-report', title: 'A bypass, not a weapon', type: 'Maintenance record', time: '23:41', text: 'Ivo bypassed a failing camera relay without authorization. The workbench recorder places him in maintenance from 23:39 to 23:50. His hidden repair explains the outage, and supports his alibi.', supports: ['ivo'], exonerates: true },
  'break-frame': { id: 'break-frame', title: 'The empty chair', type: 'Recovered footage', time: '23:43', text: 'Mara’s break-room chair is empty. Lena is visible asleep in the corner from 23:40 to 23:49. Lena broke shift rules, but the footage places her away from the murder.', supports: ['mara', 'lena'], exonerates: true },
  'badge-log': { id: 'badge-log', title: 'The supervisor override', type: 'Access record', time: '23:44', text: 'Badge M-01, assigned to Mara Voss, opened the loading-bay service door at 23:44. The tamper sensor records no forced entry. This independently corroborates the dock footage.', supports: ['mara'] }
};

// Each worker gets only their own legal statements. The model selects IDs;
// authoritative sentences and all world facts stay in code.
export const CLAIMS = {
  mara: {
    mara_denial: { text: 'I was in the break room from half past eleven until lockdown. I never went to the loading bay.', topic: 'alibi' },
    mara_motive: { text: 'Reed was reviewing the freight accounts. Missing inventory does not make me a murderer.', topic: 'motive' },
    mara_deflect: { text: 'Ask Ivo about the camera outage. He had the relay cabinet open all night.', topic: 'general' },
    mara_revision: { text: 'All right. I went to the dock. Reed wanted the freight ledger. We argued, but that is all I am saying.', topic: 'evidence', requires: ['dock-frame', 'badge-log'], revises: 'mara_denial' },
    mara_recall: { text: 'Yes, I told you I stayed in the break room. I wanted you out of my business. Your footage makes that impossible to maintain.', topic: 'recall', requires: ['dock-frame', 'badge-log'], revises: 'mara_denial', memory: 'mara_denial' }
  },
  ivo: {
    ivo_alibi: { text: 'I was at the maintenance bench when Reed died. The bench recorder should still have its own backup.', topic: 'alibi' },
    ivo_motive: { text: 'Reed could have reported my unauthorized relay bypass. I was afraid of losing my job, not of him living.', topic: 'motive' },
    ivo_general: { text: 'The office latch is on the emergency circuit. Lock it when you hear someone approach. Holding it all night will drain you dry.', topic: 'general' },
    ivo_repair: { text: 'That is my bypass in the report. I hid the repair because it broke protocol. The workbench recording also shows I never left.', topic: 'evidence', requires: ['relay-report'] },
    ivo_recall: { text: 'I said to check the bench recorder. Now you have it: the repair was unauthorized, but my alibi holds.', topic: 'recall', requires: ['relay-report'], memory: 'ivo_alibi' }
  },
  lena: {
    lena_alibi: { text: 'I was in the staff room. Please check that camera before you blame me for anything.', topic: 'alibi' },
    lena_motive: { text: 'Reed had caught me sleeping on shift before. I thought another report would get me fired.', topic: 'motive' },
    lena_general: { text: 'Mara told everyone to stay away from the loading bay. Reed went there with her anyway.', topic: 'general' },
    lena_sleep: { text: 'Yes, I was asleep in that corner. I was ashamed to admit it. The timestamp is my alibi.', topic: 'evidence', requires: ['break-frame'] },
    lena_recall: { text: 'I told you to check the staff-room camera. You can see why I did not want to explain, and why I could not have been at the dock.', topic: 'recall', requires: ['break-frame'], memory: 'lena_alibi' }
  }
};

export function locations(tick) {
  const phase = tick % 6;
  return {
    mara: phase >= 4 ? 'corridor' : ['breakroom', 'dock', 'dock', 'workshop'][phase],
    ivo: ['workshop', 'workshop', 'corridor', 'workshop', 'breakroom', 'workshop'][phase],
    lena: ['breakroom', 'corridor', 'breakroom', 'dock', 'breakroom', 'dock'][phase]
  };
}
