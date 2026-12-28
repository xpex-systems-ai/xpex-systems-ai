import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {authorizeRateLimit,rateLimitConfigured} from '../src/gx-rate-limit.js';
const fixture={
  VERCEL_ENV:'preview', GX_RATE_LIMIT_BACKEND:'supabase',
  GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co/',
  GX_RATE_LIMIT_SUPABASE_SERVICE_KEY:'sb_secret_synthetic',
  GX_RATE_LIMIT_HMAC_KEY:'ab'.repeat(32), GX_RATE_LIMIT_NAMESPACE:'lab'
};
const ip='192.0.2.11';
test('reject ambiguous and incomplete shared configuration, never fall back',async()=>{
  for (const patch of [
    {GX_RATE_LIMIT_BACKEND:'unknown'},
    {GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co.evil.invalid/'},
    {GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co:8443/'},
    {GX_RATE_LIMIT_REST_URL:'https://fixture.invalid/'},
    {GX_RATE_LIMIT_SUPABASE_SERVICE_KEY:''},
    {GX_RATE_LIMIT_HMAC_KEY:'short'}
  ]) {
    const env={...fixture,...patch};
    assert.equal(rateLimitConfigured(env),false);
    assert.equal(await authorizeRateLimit(ip,env,()=>assert.fail('network forbidden')),'unavailable');
  }
});
test('RPC sends only a scoped HMAC, strict host, no redirect and 1500ms timeout',async()=>{
  const observed=[];
  for(const scope of ['preview','production']) {
    const env={...fixture,VERCEL_ENV:scope};
    assert.equal(await authorizeRateLimit(ip,env,async(url,req)=>{
      assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/gx_quota_admit_v1');
      assert.equal(req.headers.apikey,fixture.GX_RATE_LIMIT_SUPABASE_SERVICE_KEY);
      assert.equal(req.headers.Authorization,undefined);
      assert.equal(req.redirect,'error');
      assert.equal(req.cache,'no-store');
      assert.ok(req.signal instanceof AbortSignal);
      assert.ok(!req.body.includes(ip));
      assert.ok(!req.body.includes(fixture.GX_RATE_LIMIT_HMAC_KEY));
      const payload=JSON.parse(req.body);observed.push(payload.p_namespace);
      assert.equal(payload.p_member,createHmac('sha256',Buffer.from(fixture.GX_RATE_LIMIT_HMAC_KEY,'hex')).update(ip).digest('hex'));
      return {ok:true,json:async()=>1};
    }),'allowed');
  }
  assert.deepEqual(observed,['preview-lab','production-lab']);
});
test('HTTP, malformed and transport failures are closed; only numeric 0 and 1 accepted',async()=>{
  for(const [response,expected] of [[0,'denied'],[1,'allowed'],[null,'unavailable'],['1','unavailable'],[{result:1},'unavailable']]) {
    assert.equal(await authorizeRateLimit(ip,fixture,async()=>({ok:true,json:async()=>response})),expected);
  }
  assert.equal(await authorizeRateLimit(ip,fixture,async()=>({ok:false})),'unavailable');
  assert.equal(await authorizeRateLimit(ip,fixture,async()=>{throw Error('fixture offline')}),'unavailable');
});
