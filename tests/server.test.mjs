import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server/index.mjs';
import { LIMITS } from '../server/provider.mjs';
async function fixture(t, options = {}) {
  const server = createServer({ now: () => 0, ...options });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, body) => fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  return { call, base };
}
test('serves game assets, keeps server source private, and rejects cross-origin actions', async t => {
  const { call, base } = await fixture(t, { config: { enabled: false } });
  assert.equal((await call('/')).status, 200);
  assert.equal((await call('/app.js')).status, 200);
  assert.equal((await call('/server/case.mjs')).status, 404);
  const briefing = await (await call('/api/briefing')).json();
  assert.equal(briefing.incident.id, 'incident');
  assert.equal(briefing.workers.length, 3);
  assert.equal(briefing.culprit, undefined);
  assert.equal(briefing.claims, undefined);
  assert.ok(!JSON.stringify(briefing).includes('dock-frame'));
  assert.equal((await fetch(base + '/api/sessions', { method: 'POST', headers: { Origin: 'https://elsewhere.example', 'Content-Type': 'application/json' }, body: '{}' })).status, 403);
  assert.equal((await fetch(base + '/%2e%2e%2fserver/case.mjs')).status, 403);
});
test('invalid commands do not mutate server state and client score fields are ignored', async t => {
  const { call } = await fixture(t, { config: { enabled: false } });
  const { id } = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  assert.equal((await call(`/api/sessions/${id}/action`, { kind: 'interview', locked: false, worker: 'mara', question: 'x', evidenceIds: ['fake'] })).status, 400);
  let result = await (await call(`/api/sessions/${id}`)).json();
  assert.equal(result.state.tick, 0);
  result = await (await call(`/api/sessions/${id}/action`, { kind: 'wait', locked: false, power: 1000, tick: 24 })).json();
  assert.equal(result.state.tick, 1); assert.equal(result.state.power, 99);
});
test('pending model generation freezes world and rejects overlapping commits', async t => {
  let release, started;
  const ready = new Promise(resolve => { started = resolve; });
  const deferred = new Promise(resolve => { release = resolve; });
  const { call } = await fixture(t, {
    config: { enabled: true, key: 'test-only', model: 'mock', inputRate: 1, outputRate: 5 },
    fetcher: async () => { started(); await deferred; return { ok: true, json: async () => ({ status: 'completed', output: [{ content: [{ type: 'output_text', text: '{"claimId":"mara_denial","approach":"direct"}' }] }] }) }; }
  });
  const { id } = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  const pending = call(`/api/sessions/${id}/action`, { kind: 'interview', worker: 'mara', question: 'Where were you?', evidenceIds: [], locked: false });
  await ready;
  const before = await (await call(`/api/sessions/${id}`)).json();
  assert.equal(before.state.tick, 0); assert.equal(before.state.power, 100);
  assert.equal((await call(`/api/sessions/${id}/action`, { kind: 'wait', locked: false })).status, 409);
  release();
  const after = await (await pending).json(); assert.equal(after.state.tick, 1); assert.equal(after.state.power, 98);
});
test('separate sessions isolate time, power, recovered evidence, accepted claims, and usage', async t => {
  const { call } = await fixture(t, {
    config: { enabled: true, key: 'test-only', model: 'mock', inputRate: 1, outputRate: 5 },
    fetcher: async () => ({ ok: true, json: async () => ({ status: 'completed', output: [{ content: [{ type: 'output_text', text: '{"claimId":"mara_denial","approach":"direct"}' }] }], usage: { input_tokens: 100, output_tokens: 20 } }) })
  });
  const first = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  const second = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  assert.notEqual(first.id, second.id);
  await call(`/api/sessions/${first.id}/action`, { kind: 'sweep', camera: 'dock', locked: false });
  await call(`/api/sessions/${first.id}/action`, { kind: 'interview', worker: 'mara', question: 'Where were you?', evidenceIds: [], locked: false });
  const changed = await (await call(`/api/sessions/${first.id}`)).json();
  const untouched = await (await call(`/api/sessions/${second.id}`)).json();
  assert.deepEqual([changed.state.tick, changed.state.power, changed.state.evidence.length, changed.state.claims.length, changed.usage.attempts], [2, 95, 2, 1, 1]);
  assert.deepEqual(untouched, {
    state: second.state, provider: second.provider, usage: second.usage, lastInterview: second.lastInterview
  });
  assert.equal(untouched.usage.chargedUsd, 0);
});
test('the real five-second abort deadline falls back exactly once without advancing pending time', { timeout: 15000 }, async t => {
  let started, aborted = false, attempts = 0;
  const ready = new Promise(resolve => { started = resolve; });
  const { call } = await fixture(t, {
    config: { enabled: true, key: 'test-only', model: 'mock', inputRate: 1, outputRate: 5 },
    // Simulate a hung upstream while honoring the actual production AbortSignal.
    // This exercises the timer, rather than immediately throwing a timeout error.
    fetcher: async (_url, { signal }) => {
      attempts++;
      return new Promise((_resolve, reject) => {
        const guard = setTimeout(() => reject(new Error('Abort deadline did not fire')), LIMITS.deadlineMs + 4000);
        signal.addEventListener('abort', () => {
          clearTimeout(guard); aborted = true; reject(signal.reason);
        }, { once: true });
        started();
      });
    }
  });
  const { id } = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  const pending = call(`/api/sessions/${id}/action`, { kind: 'interview', worker: 'mara', question: 'Where were you?', evidenceIds: [], locked: false });
  await ready;
  const before = await (await call(`/api/sessions/${id}`)).json();
  assert.deepEqual([before.state.tick, before.state.power, before.state.claims.length], [0, 100, 0]);
  const response = await pending;
  assert.equal(response.status, 200);
  const after = await response.json();
  assert.equal(aborted, true); assert.equal(attempts, 1);
  assert.deepEqual([after.state.tick, after.state.power, after.state.claims.length], [1, 98, 1]);
  assert.equal(after.state.claims[0].source, 'scripted-fallback');
  assert.equal(after.lastInterview.reason, 'timeout');
  assert.equal(after.usage.attempts, 1); assert.ok(after.usage.chargedUsd > 0);
});
test('the server countdown survives reload and client deadline/pause fields cannot extend it', async t => {
  let clock = 0;
  const { call } = await fixture(t, { config: { enabled: false }, now: () => clock });
  const { id } = await (await call('/api/sessions', { mode: 'adaptive', durationMs: 999999 })).json();
  clock = 100000;
  let snapshot = await (await call(`/api/sessions/${id}`)).json();
  assert.equal(snapshot.state.remainingMs, 80000);
  const acted = await (await call(`/api/sessions/${id}/action`, { kind: 'sweep', camera: 'dock', locked: false, remainingMs: 999999, timerRunning: false })).json();
  assert.equal(acted.state.remainingMs, 80000);
  clock = 179999;
  snapshot = await (await call(`/api/sessions/${id}`)).json();
  assert.equal(snapshot.state.remainingMs, 1);
  clock = 180000;
  snapshot = await (await call(`/api/sessions/${id}/action`, { kind: 'sweep', camera: 'corridor', locked: false })).json();
  assert.equal(snapshot.state.outcome, 'timeout');
  assert.equal(snapshot.state.tick, 1);
  const late = await (await call(`/api/sessions/${id}/accuse`, { suspect: 'mara', evidenceIds: ['dock-frame', 'badge-log', 'break-frame'] })).json();
  assert.equal(late.state.outcome, 'timeout');
});
test('only the pending interview session pauses; timeout fallback does not consume player time', async t => {
  let clock = 0, began, finish;
  const ready = new Promise(resolve => { began = resolve; });
  const delayed = new Promise(resolve => { finish = resolve; });
  const { call } = await fixture(t, {
    now: () => clock,
    config: { enabled: true, key: 'test-only', model: 'mock', inputRate: 1, outputRate: 5 },
    fetcher: async () => { began(); await delayed; throw new DOMException('forced', 'TimeoutError'); }
  });
  const first = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  const second = await (await call('/api/sessions', { mode: 'adaptive' })).json();
  clock = 170000;
  const pending = call(`/api/sessions/${first.id}/action`, { kind: 'interview', worker: 'mara', question: 'Where were you?', evidenceIds: [], locked: false });
  await ready;
  clock = 230000;
  const paused = await (await call(`/api/sessions/${first.id}`)).json();
  assert.equal(paused.state.remainingMs, 10000); assert.equal(paused.state.timerRunning, false);
  assert.equal((await (await call(`/api/sessions/${second.id}`)).json()).state.outcome, 'timeout');
  finish();
  const result = await (await pending).json();
  assert.equal(result.state.remainingMs, 10000); assert.equal(result.state.timerRunning, true);
  assert.equal(result.state.tick, 1); assert.equal(result.lastInterview.reason, 'timeout');
  clock = 239999;
  assert.equal((await (await call(`/api/sessions/${first.id}`)).json()).state.remainingMs, 1);
  clock = 240000;
  assert.equal((await (await call(`/api/sessions/${first.id}`)).json()).state.outcome, 'timeout');
});
