import test from 'node:test';
import assert from 'node:assert/strict';
import { newGame, step } from '../server/engine.mjs';
import { resolveInterview, newUsage, providerConfig, LIMITS } from '../server/provider.mjs';
const config = { enabled: true, key: 'unit-test-only', model: 'mock-model', inputRate: 1, outputRate: 5 };
const action = { kind: 'interview', worker: 'mara', question: 'Where were you?', evidenceIds: [], topic: 'alibi', locked: false };
const mock = (candidate = { claimId: 'mara_denial', approach: 'direct' }, extra = {}) => async () => ({ ok: true, json: async () => ({ status: 'completed', output: [{ content: [{ type: 'output_text', text: JSON.stringify(candidate) }] }], usage: { input_tokens: 100, output_tokens: 20 }, ...extra }) });
test('live provider requires explicit model, key, and valid verified rates', () => {
  for (const env of [{}, { OPENAI_API_KEY: 'x', COURSE_MODEL: 'x' }, { OPENAI_API_KEY: 'x', COURSE_MODEL: 'x', MODEL_INPUT_USD_PER_MILLION: '-1', MODEL_OUTPUT_USD_PER_MILLION: 'NaN' }]) assert.equal(providerConfig(env).enabled, false);
});
test('offline adaptive and scripted modes never make a model request', async () => {
  const fail = () => { throw Error('No traffic allowed'); };
  assert.equal((await resolveInterview(newGame(), action, newUsage(), { enabled: false }, fail)).metric.source, 'local-rules');
  assert.equal((await resolveInterview(newGame('scripted'), action, newUsage(), config, fail)).metric.source, 'scripted');
});
test('valid model result uses legal canonical text and records actual usage', async () => {
  const s = newGame(), usage = newUsage();
  const result = await resolveInterview(s, action, usage, config, mock());
  assert.equal(result.proposal.source, 'openai'); assert.equal(usage.attempts, 1);
  assert.equal(result.metric.tokens.input, 100); assert.ok(Math.abs(usage.chargedUsd - .0002) < 1e-10);
  assert.equal(s.tick, 0); assert.equal(step(s, action, result.proposal).tick, 1);
});
test('malicious model state changes fall back for the same action', async () => {
  const result = await resolveInterview(newGame(), action, newUsage(), config, mock({ claimId: 'mara_denial', approach: 'direct', power: 100 }));
  assert.equal(result.metric.reason, 'invalid-proposal');
  const s = step(newGame(), action, result.proposal);
  assert.equal(s.tick, 1); assert.equal(s.power, 98); assert.equal(s.claims[0].source, 'scripted-fallback');
});
test('invalid JSON, refusals, incomplete responses, HTTP errors, and timeouts all fall back', async () => {
  const cases = [
    [mock({}, { output: [{ content: [{ type: 'output_text', text: '{broken' }] }] }), 'invalid-or-network'],
    [mock({}, { output: [{ content: [{ type: 'refusal' }] }] }), 'refusal'],
    [mock({}, { status: 'incomplete' }), 'incomplete'],
    [async () => ({ ok: false, status: 429 }), 'http-429'],
    [async () => { throw new DOMException('timeout', 'TimeoutError'); }, 'timeout']
  ];
  for (const [fetcher, reason] of cases) {
    const usage = newUsage();
    const result = await resolveInterview(newGame(), action, usage, config, fetcher);
    assert.equal(result.metric.reason, reason); assert.equal(result.proposal.source, 'scripted-fallback');
    assert.equal(usage.attempts, 1); assert.ok(usage.chargedUsd > 0);
  }
});
test('call cap and budget gate prevent requests before spending', async () => {
  let calls = 0; const fetcher = async (...args) => { calls++; return mock()(...args); };
  const usage = newUsage();
  for (let i = 0; i < LIMITS.calls; i++) await resolveInterview(newGame(), action, usage, config, fetcher);
  assert.equal((await resolveInterview(newGame(), action, usage, config, fetcher)).metric.reason, 'call-cap');
  assert.equal(calls, 12);
  const budget = newUsage(); budget.chargedUsd = .09999;
  assert.equal((await resolveInterview(newGame(), action, budget, config, fetcher)).metric.reason, 'budget-cap');
  assert.equal(calls, 12);
});
test('unknown timeout charges retain the reservation and do not retry', async () => {
  const usage = newUsage(); let requests = 0;
  await resolveInterview(newGame(), action, usage, config, async () => { requests++; throw new DOMException('late', 'TimeoutError'); });
  assert.equal(requests, 1); assert.equal(usage.attempts, 1); assert.ok(usage.chargedUsd > 0);
});
test('outgoing model request has a timeout, strict per-worker enum, no tools, and no persistence', async () => {
  await resolveInterview(newGame(), action, newUsage(), config, async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.ok(init.signal instanceof AbortSignal);
    const body = JSON.parse(init.body);
    assert.equal(body.store, false); assert.equal(body.tools, undefined);
    assert.equal(body.text.format.strict, true);
    assert.ok(body.text.format.schema.properties.claimId.enum.every(id => id.startsWith('mara_')));
    assert.equal(body.max_output_tokens, 256);
    return mock()();
  });
});
