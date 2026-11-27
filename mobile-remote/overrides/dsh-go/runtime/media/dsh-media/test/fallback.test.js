import test from 'node:test';
import assert from 'node:assert/strict';
import { withMediaFallback } from '../src/fallback.js';
import { MediaError } from '../src/errors.js';
import { createBudgetLedger } from '../src/budget-ledger.js';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('explicit rejection switches to a compatible candidate and reports the actual result', async () => {
  const calls = [], changes = [];
  const result = await withMediaFallback(['a','b','c'], async model => {
    calls.push(model);
    if (model === 'a') throw new MediaError('model_unavailable');
    return {model, file:'real.png'};
  }, undefined, model => changes.push(model));
  assert.deepEqual(calls, ['a','b']);
  assert.deepEqual(changes, ['b']);
  assert.equal(result.model, 'b');
});
for (const code of ['submission_unknown','remote_may_continue','timeout','network','policy','storage','cancelled']) {
  test(code + ' never creates a second generation', async () => {
    let calls = 0;
    await assert.rejects(withMediaFallback(['a','b'], async () => {
      calls++; throw new MediaError(code);
    }), error => error.code === code);
    assert.equal(calls, 1);
  });
}
test('fallback is bounded and abort retires all remaining candidates', async () => {
  let calls = 0;
  await assert.rejects(withMediaFallback(['a','b','c','d'], async () => {
    calls++; throw new MediaError('rate_limit');
  }));
  assert.equal(calls, 3);
  const stop = new AbortController(); stop.abort();
  await assert.rejects(withMediaFallback(['a'], async () => { throw Error('must not run'); }, stop.signal), /取消/);
});
test('only rejected taskless intent can release a reservation for fallback', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-fallback-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const ledger = createBudgetLedger(join(dir,'budget'));
  const rid = 'm_11111111-1111-1111-1111-111111111111';
  const input = { rid, estimateMicros: 1_000_000, request: {
    sessionId:'session', serviceId:'relay', modelId:'model', profile:'openai-video',
    region:'relay', baseUrl:'https://relay.example/v1', keyRef:'RELAY_KEY',
    cwd:dir, workspaceRoot:dir, paramsHash:'a'.repeat(64),
  }};
  const { record } = await ledger.reserve(input);
  await ledger.beginSubmission(rid, record.identity);
  await ledger.rejectSubmission(rid, record.identity);
  assert.equal((await ledger.snapshot()).requests[0].state, 'released');
  const next = {...input, rid:'m_22222222-2222-2222-2222-222222222222'};
  const other = (await ledger.reserve(next)).record;
  await ledger.beginSubmission(next.rid, other.identity);
  await ledger.markSubmitted(next.rid, other.identity, 'accepted-task');
  await assert.rejects(ledger.rejectSubmission(next.rid, other.identity), error => error.code === 'submission_may_have_happened');
});

test('account billing journals tasks without inventing a zero price or exhausting local estimates', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'deepoperation-account-billing-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  const ledger = createBudgetLedger(join(dir,'budget'));
  const snapshot = await ledger.snapshot();
  await ledger.setDailyLimit(1, snapshot.revision);
  const request = {sessionId:'session', serviceId:'relay', modelId:'model', profile:'openai-video',
    region:'relay', baseUrl:'https://relay.example/v1', keyRef:'RELAY_KEY', cwd:dir,workspaceRoot:dir,paramsHash:'b'.repeat(64)};
  for (const number of [1,2]) {
    const rid = 'm_' + String(number).repeat(8) + '-1111-1111-1111-111111111111';
    const {record} = await ledger.reserve({rid, request, accountBilled:true, estimateMicros:0});
    await ledger.beginSubmission(rid,record.identity);
    await ledger.markSubmitted(rid,record.identity,'task-'+number);
    await assert.rejects(ledger.settle(rid,record.identity,{chargeMicros:0,basis:'estimate'}));
    await ledger.settle(rid,record.identity,{chargeMicros:0,basis:'account-quota'});
  }
  const restored = await ledger.snapshot();
  assert.equal(restored.requests.length,2);
  assert.ok(restored.requests.every(row=>row.accountBilled && row.basis==='account-quota'));
  await assert.rejects(ledger.reserve({rid:'m_33333333-1111-1111-1111-111111111111',request,estimateMicros:0}),e=>e.code==='invalid_amount');
});
