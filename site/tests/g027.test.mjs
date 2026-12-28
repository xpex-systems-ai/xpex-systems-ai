import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import gx from '../api/gx.js';

const buckets = globalThis.__gxRateBuckets;
async function post(ip = '192.0.2.1') {
  let status;
  // Empty synthetic requests exercise the limiter before any gateway call.
  await gx({method:'POST', headers:{}, socket:{remoteAddress:ip}, body:{}}, {
    setHeader() {}, status(code) { status = code; return this; }, json() {}
  });
  return status;
}

function setup(t) {
  buckets.clear();
  t.mock.timers.enable({apis:['Date','setTimeout'], now:1000000});
  t.after(() => buckets.clear());
}

test('GX permits fifteen requests per client and renews at five minutes', async t => {
  setup(t);
  for (let i=0; i<15; i++) assert.equal(await post(), 400);
  assert.equal(await post(), 429);
  assert.equal(await post('192.0.2.2'), 400);
  t.mock.timers.tick(300000);
  assert.equal(await post(), 400);
});

test('GX does not keep the literal address as a key', async t => {
  setup(t);
  await post();
  assert.equal(buckets.size, 1);
  assert.equal(buckets.has('192.0.2.1'), false);
});

test('GX expires idle clients independently without another request', async t => {
  setup(t);
  await post();
  t.mock.timers.tick(1000);
  await post('192.0.2.2');
  t.mock.timers.tick(299000);
  assert.equal(buckets.size, 1);
  t.mock.timers.tick(1000);
  assert.equal(buckets.size, 0);
});

test('GX refuses new clients at capacity and recovers after expiry', async t => {
  setup(t);
  await post();
  for (let i=1; i<4096; i++) buckets.set(String(i), {start:Date.now(), count:1});
  assert.equal(await post('192.0.2.2'), 429);
  assert.equal(await post(), 400);
  t.mock.timers.tick(300000);
  assert.equal(await post('192.0.2.2'), 400);
});

test('corporate status binds the historical G026 deployment to its SHA', async () => {
  const md = await readFile(new URL('../../STATUS.md', import.meta.url), 'utf8');
  const section = md.split('## Corporate public website')[1].split('### XPeX Systems Command')[0];
  assert.ok(section.includes('G026'));
  assert.match(section, /dpl_6yjzcExujzybWGdRayEqkL6amiSM/);
  assert.match(section, /58bb12ff918bae01f56123370502648b664c4f64/);
});
