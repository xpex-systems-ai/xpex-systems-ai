import test from 'node:test';
import assert from 'node:assert/strict';
import { createGxHandler } from '../api/gx.js';
import { localRateLimit } from '../src/gx-rate-limit.js';
// Test identity and canonicalization in isolation; G037 tests the production shared gate.
const gx = createGxHandler({rateLimiter:localRateLimit});

const buckets = globalThis.__gxRateBuckets;
const field = 'x-vercel-forwarded-for';
const a = '192.0.2.10';
const b = '192.0.2.11';

function setup(t, mode) {
  const saved = {VERCEL:process.env.VERCEL, VERCEL_ENV:process.env.VERCEL_ENV};
  buckets.clear();
  t.mock.timers.enable({apis:['Date','setTimeout'], now:1000000});
  t.after(() => {
    buckets.clear();
    for (const [key,value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
  delete process.env.VERCEL;
  delete process.env.VERCEL_ENV;
  if (mode) {
    process.env.VERCEL = '1';
    process.env.VERCEL_ENV = mode;
  }
  return async (ip, headers={}, rawHeaders) => {
    let code;
    await gx({method:'POST', socket:{remoteAddress:ip}, headers, rawHeaders, body:{}},
      {setHeader(){}, status(n){code=n; return this;}, json(){}});
    return code;
  };
}

test('direct transport owns the quota despite changing forwarding metadata', async t => {
  const post = setup(t);
  for (let i=0; i<16; i++) {
    const value = '198.51.100.' + (i+1);
    assert.equal(await post(a, {[field]:value,'x-forwarded-for':value,'x-vercel-id':'mock'}),
      i<15 ? 400 : 429);
  }
  assert.equal(await post(b),400);
  assert.equal(buckets.size,2);
});

test('development uses transport even with Vercel CLI markers', async t => {
  const post = setup(t,'development');
  await post(a, {[field]:a,'x-forwarded-for':a});
  await post(a, {[field]:b,'x-forwarded-for':b});
  assert.equal(buckets.size,1);
});

test('missing or malformed transport cannot fall back to a header', async t => {
  const post = setup(t);
  for (const ip of [undefined,'',a+':80','010.0.0.1','fe80::1%eth0','::1\n',[a]]) {
    assert.equal(await post(ip,{[field]:a}),503);
  }
  assert.equal(buckets.size,0);
});

test('managed preview isolates clients behind a shared socket', async t => {
  const post = setup(t,'preview');
  assert.equal(await post(a,{[field]:a},[field,a]),400);
  assert.equal(await post(a,{[field]:b}),400);
  assert.equal(buckets.size,2);
});

test('managed identity is mandatory and single-valued', async t => {
  const post = setup(t,'production');
  for (const value of [undefined,null,'',a+','+b,[a],a+' ',a+':443','[::1]','::1%lo','999.1.1.1']) {
    assert.equal(await post(a,{[field]:value,'x-forwarded-for':b,'x-real-ip':a}),503);
  }
  assert.equal(await post(a,{[field]:a},[field,a,field.toUpperCase(),a]),503);
  assert.equal(await post(a,{[field]:a},[field,b]),503);
  assert.equal(await post(a,{[field]:a,[field.toUpperCase()]:b}),503);
  assert.equal(buckets.size,0);
});

test('mapped IPv6 and IPv4 share quota and expire together', async t => {
  const post = setup(t,'production');
  for(let i=0;i<15;i++) assert.equal(await post(a,{[field]:a}),400);
  assert.equal(await post(b,{[field]:'::ffff:192.0.2.10','x-forwarded-for':b}),429);
  assert.equal(await post(b,{[field]:'::FFFF:c000:20a'}),429);
  t.mock.timers.tick(300000);
  assert.equal(await post(b,{[field]:a}),400);
});

test('equivalent IPv6 text uses a single pseudonymous bucket', async t => {
  const post = setup(t);
  await post('2001:0DB8:0:0:0:0:0:1');
  await post('2001:db8::1');
  assert.equal(buckets.size,1);
  assert.match([...buckets.keys()][0],/^[a-f0-9]{64}$/);
});

test('unknown managed runtime fails closed', async t => {
  const post = setup(t,'unknown');
  assert.equal(await post(a,{[field]:a}),503);
  assert.equal(buckets.size,0);
});
