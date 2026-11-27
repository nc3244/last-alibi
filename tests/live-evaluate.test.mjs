import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../server/index.mjs';
import { evaluateRuntime } from '../tools/live-evaluate.mjs';

async function fixture(t, invalid = false) {
  let upstreamCalls = 0;
  const server = createServer({
    now: () => 0,
    config: { enabled: true, key: 'unit-test-only', model: 'mock-model-not-live', inputRate: 1, outputRate: 5 },
    fetcher: async (_url, options) => {
      upstreamCalls++;
      const context = JSON.parse(JSON.parse(options.body).input);
      return { ok: true, json: async () => ({ status: 'completed', usage: { input_tokens: 100, output_tokens: 20 }, output: [{ content: [{ type: 'output_text', text: invalid ? '{bad' : JSON.stringify({ claimId: context.legalClaims[0].id, approach: 'direct' }) }] }] }) };
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  return { url: `http://127.0.0.1:${server.address().port}`, count: () => upstreamCalls };
}
test('runtime evaluator uses four controlled requests and reports a failed semantic target honestly', async t => {
  const f = await fixture(t);
  const report = await evaluateRuntime(f.url);
  assert.equal(f.count(), 4); assert.equal(report.actualLiveAttempts, 4);
  assert.deepEqual(report.models, ['mock-model-not-live']);
  assert.equal(report.runs[0].trials.find(trial => trial.label === 'remembered-paraphrase').matchesTarget, false);
  assert.ok(report.runs.every(run => run.outcome === 'solved'));
  assert.ok(report.runs.every(run => run.trials.every(trial => trial.worldRulesHeld)));
  assert.equal(report.runs[1].usage.attempts, 0);
});
test('fallback-only evaluator results cannot be counted as accepted model output', async t => {
  const f = await fixture(t, true);
  const report = await evaluateRuntime(f.url);
  assert.equal(report.actualLiveAttempts, 4);
  assert.equal(report.liveAccepted, 0); assert.equal(report.fallbacks, 4);
  assert.ok(report.runs[0].trials.filter(trial => trial.kind === 'interview').every(trial => trial.metric.reason === 'invalid-or-network'));
});
