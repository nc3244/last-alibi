import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, step, view, warning, accuse } from '../server/engine.mjs';
import { collectedProof, nextMove, canConfront } from '../public/guidance.js';

test('guidance prioritizes the observed door warning over every investigation suggestion', () => {
  let s = newGame();
  assert.equal(nextMove(view(s)).tab, 'intercom');
  while (s.tick < 5) s = step(s, { kind: 'wait', locked: false });
  assert.equal(nextMove(view(s)).danger, true);
  s = step(s, { kind: 'wait', locked: true });
  assert.equal(nextMove(view(s)).danger, undefined);
  assert.equal(s.attacksBlocked, 1);
});
test('the UI attaches only collected proof and its complete set satisfies the engine rubric', () => {
  let s = newGame();
  s = step(s, { kind: 'sweep', camera: 'workshop', locked: false });
  assert.equal(collectedProof(view(s)).length, 0);
  for (const camera of ['dock', 'corridor', 'breakroom']) s = step(s, { kind: 'sweep', camera, locked: false });
  assert.equal(collectedProof(view(s)).length, 3);
  const ids = collectedProof(view(s)).map(p => p.id);
  assert.ok(!ids.includes('relay-report'));
  assert.equal(accuse(s, 'mara', ids).outcome, 'solved');
  const empty = newGame();
  assert.deepEqual(collectedProof(view(empty)), []);
  assert.equal(canConfront(view(empty), 'mara'), false);
});
