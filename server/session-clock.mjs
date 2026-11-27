import { advanceClock } from './engine.mjs';

// Only the server measures player time. Client deadlines and pause fields are ignored.
export function syncClock(session, now) {
  const elapsed = Math.max(0, now - session.clockUpdatedAt);
  session.clockUpdatedAt = Math.max(now, session.clockUpdatedAt);
  if (!session.clockPaused) session.state = advanceClock(session.state, elapsed);
  session.state.timerRunning = session.state.phase === 'night' && !session.clockPaused;
}
export function pauseClock(session, now) {
  syncClock(session, now);
  session.clockPaused = true;
  session.state.timerRunning = false;
}
export function resumeClock(session, now) {
  syncClock(session, now);
  session.clockPaused = false;
  session.state.timerRunning = session.state.phase === 'night';
}
