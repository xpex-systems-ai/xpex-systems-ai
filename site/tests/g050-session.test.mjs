import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {setTimeout as delay} from 'node:timers/promises';
import {authorizeRateLimit,rateLimitConfigured} from '../src/gx-rate-limit.js';
import gx from '../api/gx.js';
const sub='11111111-1111-4111-8111-111111111111';
const configuration=(name)=>({
 VERCEL:'1',VERCEL_ENV:'preview',GX_RATE_LIMIT_BACKEND:'supabase',
 GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co/',
 GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_synthetic_fixture',
 GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL:name+'@example.invalid',
 GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD:'synthetic-fixture-not-a-real-password',
 GX_RATE_LIMIT_SUPABASE_AUTH_SUB:sub,GX_RATE_LIMIT_HMAC_KEY:'ab'.repeat(32),GX_RATE_LIMIT_NAMESPACE:name,
 GX_AI_ENABLED:'false'
});
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=(override={})=>{
 const now=Math.floor(Date.now()/1000);
 return encode({alg:'ES256',typ:'JWT'})+'.'+encode({iss:'https://fixture.supabase.co/auth/v1',aud:'authenticated',
  role:'gx_quota_preview',sub,is_anonymous:false,iat:now,exp:now+300,...override})+'.fixture';
};
const response=(value,status=200)=>({ok:status>=200&&status<300,status,json:async()=>value});
const call=(env,fetcher)=>authorizeRateLimit('192.0.2.5',env,fetcher);
test('dynamic config requires scoped subject and no static/admin/Redis credentials',async()=>{
 for(const patch of [{GX_RATE_LIMIT_SUPABASE_AUTH_SUB:''},{GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD:'short'},
  {GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL:undefined},{GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:jwt()},
  {GX_RATE_LIMIT_SUPABASE_SERVICE_KEY:'sb_secret_fixture'},{GX_RATE_LIMIT_REST_URL:'https://fixture.invalid/'}]) {
  const env={...configuration('config'),...patch};
  assert.equal(rateLimitConfigured(env),false);
  assert.equal(await call(env,()=>assert.fail('invalid config contacted network')),'unavailable');
 }
});
test('20 concurrent calls share one password exchange and never send credentials to quota RPC',async()=>{
 const env=configuration('singleflight');
 let auth=0,rpc=0;const token=jwt();
 const fetcher=async(url,req)=>{
  if(url.includes('/auth/v1/token')){
   auth++;assert.equal(url,'https://fixture.supabase.co/auth/v1/token?grant_type=password');
   assert.deepEqual(JSON.parse(req.body),{email:env.GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL,password:env.GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD});
   assert.equal(req.headers.Authorization,undefined);await delay(20);
   return response({access_token:token,refresh_token:'synthetic-refresh-1'});
  }
  rpc++;assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/gx_quota_admit_v1');
  assert.equal(req.headers.Authorization,'Bearer '+token);
  assert.equal(req.body.includes(env.GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD),false);
  assert.equal(req.body.includes(env.GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL),false);
  return response(1);
 };
 assert.deepEqual(await Promise.all(Array.from({length:20},()=>call(env,fetcher))),Array(20).fill('allowed'));
 assert.equal(await call(env,fetcher),'allowed');assert.equal(auth,1);assert.equal(rpc,21);
});
test('rotation uses the newest refresh token and no extra password exchange',async t=>{
 let wall=Date.now(); t.mock.method(Date,'now',()=>wall);
 const env=configuration('rotation');let auth=0,rpc=0;const grants=[];
 const fetcher=async(url,req)=>{
  if(url.includes('/auth/v1/token')){
   auth++;const grant=new URL(url).searchParams.get('grant_type');grants.push([grant,JSON.parse(req.body)]);
   return response({access_token:jwt(),refresh_token:'refresh-fixture-'+auth});
  }
  rpc++;return response(1);
 };
 assert.equal(await call(env,fetcher),'allowed');
 wall+=250000;
 assert.equal(await call(env,fetcher),'allowed');
 wall+=250000;
 assert.equal(await call(env,fetcher),'allowed');
 assert.equal(auth,3);assert.equal(rpc,3);
 assert.deepEqual(grants.slice(1),[['refresh_token',{refresh_token:'refresh-fixture-1'}],['refresh_token',{refresh_token:'refresh-fixture-2'}]]);
});
test('refresh refusal fails closed; cooldown prevents storm and next request can re-authenticate',async t=>{
 let wall=Date.now();t.mock.method(Date,'now',()=>wall);
 const env=configuration('cooldown');let login=0,refresh=0,rpc=0;
 const fetcher=async(url)=>{
  if(url.includes('grant_type=password')){login++;return response({access_token:jwt(),refresh_token:'refresh-fixture'});}
  if(url.includes('grant_type=refresh_token')){refresh++;return response({},401);}
  rpc++;return response(1);
 };
 assert.equal(await call(env,fetcher),'allowed');
 wall+=250000;
 assert.equal(await call(env,fetcher),'unavailable');assert.equal(login,1);assert.equal(refresh,1);assert.equal(rpc,1);
 assert.deepEqual(await Promise.all(Array.from({length:20},()=>call(env,fetcher))),Array(20).fill('unavailable'));
 assert.equal(login,1);assert.equal(refresh,1);
 wall+=5001;assert.equal(await call(env,fetcher),'allowed');assert.equal(login,2);assert.equal(rpc,2);
});
test('invalid scoped identity, issuer, audience, expiry and role never reach quota',async()=>{
 const variants=[{sub:'22222222-2222-4222-8222-222222222222'},{iss:'https://wrong.invalid/auth/v1'},{aud:'wrong'},
 {role:'authenticated'},{is_anonymous:true},{exp:Math.floor(Date.now()/1000)+1200},{exp:Math.floor(Date.now()/1000)-1}];
 for(const [i,claims] of variants.entries()){
  const env=configuration('invalid-'+i);
  assert.equal(await call(env,async(url)=>{
   assert.ok(url.includes('/auth/v1/token'));
   return response({access_token:jwt(claims),refresh_token:'synthetic-refresh'});
  }),'unavailable');
 }
});
test('401/403 from RPC invalidates session, no retry within same request',async()=>{
 const env=configuration('revoked');let auth=0,rpc=0;
 const fetcher=async(url)=>{
  if(url.includes('/auth/v1/token')){auth++;return response({access_token:jwt(),refresh_token:'fixture-refresh'});}
  rpc++;return response({},403);
 };
 assert.equal(await call(env,fetcher),'unavailable');assert.equal(await call(env,fetcher),'unavailable');
 assert.equal(auth,1);assert.equal(rpc,1);
});
test('cold Auth that ignores signal still respects hard 1500ms limit',async()=>{
 const env=configuration('auth-timeout');let rpc=0;
 const start=performance.now();
 const out=await call(env,async url=>{
  if(url.includes('/auth/v1/token')){await delay(1800);return response({access_token:jwt(),refresh_token:'late-refresh'});}
  rpc++;return response(1);
 });
 const elapsed=performance.now()-start;
 assert.equal(out,'unavailable');assert.equal(rpc,0);assert.ok(elapsed>=1300&&elapsed<1850,elapsed);
 await delay(350);assert.equal(rpc,0);
 console.log('cold timeout measured ms',Math.round(elapsed));
});
test('auth plus RPC share one 1500ms budget; actual GX returns 503',async t=>{
 const env=configuration('total-timeout'),names=Object.keys(env);
 const saved=Object.fromEntries(names.map(k=>[k,process.env[k]]));
 t.after(()=>{for(const [k,v]of Object.entries(saved))v===undefined?delete process.env[k]:process.env[k]=v;});
 Object.assign(process.env,env);let rpc=0;const signals=[];
 t.mock.method(globalThis,'fetch',async(url,req)=>{
  signals.push(req.signal);
  if(url.includes('/auth/v1/token')){await delay(800);return response({access_token:jwt(),refresh_token:'fixture-refresh'});}
  rpc++;await delay(900);return response(1);
 });
 let status;const start=performance.now();
 await gx({method:'POST',headers:{'x-vercel-forwarded-for':'192.0.2.5'},body:{}},
  {setHeader(){},status(n){status=n;return this;},json(){}});
 const elapsed=performance.now()-start;
 assert.equal(status,503);assert.equal(rpc,1);assert.strictEqual(signals[0],signals[1]);
 assert.ok(elapsed>=1300&&elapsed<1850,elapsed);
 await delay(250);console.log('end-to-end deadline measured ms',Math.round(elapsed));
});
