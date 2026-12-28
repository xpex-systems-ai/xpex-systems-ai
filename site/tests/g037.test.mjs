import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import gx from '../api/gx.js';
import { authorizeRateLimit, rateLimitConfigured, QUOTA_LUA } from '../src/gx-rate-limit.js';

const config = () => ({
  VERCEL:'1',VERCEL_ENV:'preview',
  GX_RATE_LIMIT_REST_URL:'https://fixture.invalid/',
  GX_RATE_LIMIT_REST_TOKEN:'synthetic-fixture-token',
  GX_RATE_LIMIT_HMAC_KEY:'ab'.repeat(32),
  GX_RATE_LIMIT_NAMESPACE:'test'
});
const noNetwork=()=>{throw Error('unexpected network');};
test('managed and production modes never silently fall back to process memory', async()=>{
  for(const env of [{VERCEL:'1',VERCEL_ENV:'preview'},{NODE_ENV:'production'},
    {GX_RATE_LIMIT_REQUIRED:'true'},{GX_RATE_LIMIT_REST_URL:'https://fixture.invalid/'}]){
    assert.equal(rateLimitConfigured(env),false);
    assert.equal(await authorizeRateLimit('192.0.2.5',env,noNetwork),'unavailable');
  }
});
test('invalid shared backend config fails closed before fetch',async()=>{
  for(const [key,value] of [['GX_RATE_LIMIT_REST_URL','http://fixture.invalid/'],
    ['GX_RATE_LIMIT_REST_URL','https://u:p@fixture.invalid/'],
    ['GX_RATE_LIMIT_REST_URL','https://fixture.invalid/?source=other'],
    ['GX_RATE_LIMIT_REST_TOKEN','bad token'],
    ['GX_RATE_LIMIT_HMAC_KEY','short'],['GX_RATE_LIMIT_NAMESPACE','../../other']]){
    assert.equal(await authorizeRateLimit('192.0.2.5',{...config(),[key]:value},noNetwork),'unavailable');
  }
});
test('shared request is a single atomic operation, HMAC only, namespace isolated, no redirect',async()=>{
  const ip='192.0.2.5';
  const seen=[];
  const call=async(url,options)=>{
    assert.equal(url,'https://fixture.invalid/');
    assert.equal(options.redirect,'error');
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.headers.Authorization,'Bearer synthetic-fixture-token');
    assert.equal(options.body.includes(ip),false);
    assert.equal(options.body.includes(config().GX_RATE_LIMIT_HMAC_KEY),false);
    const q=JSON.parse(options.body);
    assert.deepEqual(q.slice(0,3),['EVAL',QUOTA_LUA,'2']);
    assert.equal(q[5],createHmac('sha256',Buffer.from(config().GX_RATE_LIMIT_HMAC_KEY,'hex')).update(ip).digest('hex'));
    assert.deepEqual(q.slice(6),['300000','15','4096']);
    seen.push(q.slice(3,5));
    return {ok:true,json:async()=>({result:1})};
  };
  assert.equal(await authorizeRateLimit(ip,config(),call),'allowed');
  assert.equal(await authorizeRateLimit(ip,{...config(),VERCEL_ENV:'production'},call),'allowed');
  assert.notDeepEqual(seen[0],seen[1]);
});
test('shared refusal, HTTP failure, corrupt result and transport failure have distinct semantics',async()=>{
  for(const [result,expected] of [[0,'denied'],[1,'allowed'],[-1,'unavailable'],['1','unavailable'],[null,'unavailable']]){
    assert.equal(await authorizeRateLimit('192.0.2.5',config(),async()=>({ok:true,json:async()=>({result})})),expected);
  }
  for(const fetcher of [async()=>({ok:false}),async()=>({ok:true,json:async()=>({result:1,error:'denied'})}),
    async()=>{throw Error('synthetic transport fault');}]) {
    assert.equal(await authorizeRateLimit('192.0.2.5',config(),fetcher),'unavailable');
  }
});
test('default managed HTTP handler refuses before AI gateway when limiter is missing',async t=>{
  const names=['VERCEL','VERCEL_ENV','GX_AI_ENABLED','AI_GATEWAY_API_KEY',...Object.keys(config()).filter(k=>k.startsWith('GX_RATE_LIMIT_'))];
  const saved=Object.fromEntries(names.map(k=>[k,process.env[k]]));
  t.after(()=>{for(const [k,v] of Object.entries(saved))v===undefined?delete process.env[k]:process.env[k]=v;});
  for(const k of names) delete process.env[k];
  Object.assign(process.env,{VERCEL:'1',VERCEL_ENV:'preview',GX_AI_ENABLED:'true',AI_GATEWAY_API_KEY:'fixture-key'});
  let requests=0;
  t.mock.method(globalThis,'fetch',async()=>{requests++;throw Error('unexpected network');});
  let code,body;
  const res={setHeader(){},status(n){code=n;return this;},json(value){body=value;}};
  await gx({method:'POST',headers:{'x-vercel-forwarded-for':'192.0.2.5'},body:{message:'test'}},res);
  assert.equal(code,503);assert.equal(body.error,'Rate limit service unavailable.');
  await gx({method:'GET'},res);assert.equal(body.rateLimitConfigured,false);assert.equal(body.aiEnabled,false);
  assert.equal(requests,0);
});
