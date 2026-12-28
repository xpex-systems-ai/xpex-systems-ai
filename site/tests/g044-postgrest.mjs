// Real, disposable PostgREST API; no hosted credentials, no network outside the
// isolated PostgreSQL container namespace. JWT signing keys generated per CI run.
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import gx from '../api/gx.js';
import {authorizeRateLimit,rateLimitConfigured} from '../src/gx-rate-limit.js';
const exec=promisify(execFile);
const secret=process.env.G044_SECRET;
assert.match(secret||'',/^[a-f0-9]{64}$/);
const issuer='https://fixture.supabase.co/auth/v1';
const subject='11111111-1111-4111-8111-111111111111';
const now=Number(process.env.G044_IAT);
assert.ok(Number.isSafeInteger(now));
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const sign=(claims={},key=secret)=>{
 const jwt=encode({alg:'HS256',typ:'JWT'})+'.'+encode({role:'gx_quota_preview',iss:issuer,aud:'authenticated',iat:now,exp:now+600,sub:subject,is_anonymous:false,...claims});
 return jwt+'.'+createHmac('sha256',key).update(jwt).digest('base64url');
};
const valid=sign();
const fixture={VERCEL:'1',VERCEL_ENV:'preview',GX_RATE_LIMIT_BACKEND:'supabase',
 GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co/',GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_synthetic_fixture',
 GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:valid,GX_RATE_LIMIT_HMAC_KEY:'ab'.repeat(32),GX_RATE_LIMIT_NAMESPACE:'rest-lab',GX_AI_ENABLED:'false'};
const http=globalThis.fetch;
const rpc='http://127.0.0.1:3000/rpc/gx_quota_admit_v1';
const input={p_namespace:'preview-direct',p_member:'a'.repeat(64)};
const direct=(token,body=input)=>http(rpc,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(4000)});
const routeFetch=(url,req)=>{
 assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/gx_quota_admit_v1');
 assert.equal(req.redirect,'error');assert.ok(req.signal instanceof AbortSignal);
 // Only route target rewritten; headers, body, timeout and real API response
 // are untouched. Supabase edge gateway and TLS are not part of this lab.
 return http(rpc,req);
};
async function send(token=valid,namespace='rest-lab'){
 Object.assign(process.env,fixture,{GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:token,GX_RATE_LIMIT_NAMESPACE:namespace});
 globalThis.fetch=routeFetch;
 let status;
 try{
  await gx({method:'POST',headers:{'x-vercel-forwarded-for':'192.0.2.11'},body:{}},
   {setHeader(){},status(n){status=n;return this;},json(){}});
  return status;
 }finally{globalThis.fetch=http;}
}
async function ready(){
 for(let i=0;i<100;i++){
   try{const r=await http('http://127.0.0.1:3000/',{signal:AbortSignal.timeout(1000)});
     if(r.status<500) return;
   }catch{}
   await new Promise(r=>setTimeout(r,250));
 }
 throw Error('PostgREST did not become ready');
}
const phase=process.argv[2];
if(phase==='worker'){
 const statuses=[];
 for(let i=0;i<10;i++)statuses.push(await send());
 console.log(JSON.stringify({pid:process.pid,statuses}));
}else if(phase==='dynamic'){
 await ready();
 const env={...fixture,GX_RATE_LIMIT_NAMESPACE:'dynamic-rest',GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL:'lab@example.invalid',
  GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD:'synthetic-fixture-not-a-real-password',GX_RATE_LIMIT_SUPABASE_AUTH_SUB:subject};
 delete env.GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN;
 let auth=0;
 const results=await Promise.all(Array.from({length:16},()=>authorizeRateLimit('192.0.2.12',env,async(url,req)=>{
  if(url.includes('/auth/v1/token')){
   auth++;assert.equal(new URL(url).searchParams.get('grant_type'),'password');
   return {ok:true,status:200,json:async()=>({access_token:sign(),refresh_token:'synthetic-refresh'})};
  }
  return routeFetch(url,req);
 })));
 assert.equal(auth,1);assert.equal(results.filter(x=>x==='allowed').length,15);
 assert.equal(results.filter(x=>x==='denied').length,1);
 console.log('PASS dynamic GX session via synthetic token issuer and real G049 PostgREST policy: one login, 15 admitted, 1 blocked');
}else if(phase==='disabled'){
 await ready();
 const r=await direct(valid,{...input,p_namespace:'preview-disabled'});
 assert.ok(!r.ok);assert.equal(await send(valid,'disabled'),503);
 console.log('PASS G049 allowlist deactivation immediately rejects the still-signed token on real PostgREST');
}else if(phase==='revoked'){
 await ready();
 const r=await direct(valid,{...input,p_namespace:'preview-revoked'});
 assert.ok(!r.ok);
 assert.equal(await send(valid,'revoked'),503);
 console.log('PASS existing signed token fails after authenticator role membership revoked; GX returns 503');
}else if(phase==='rotated'){
 await ready();
 const previous=process.env.G044_PREVIOUS_SECRET;assert.match(previous||'',/^[a-f0-9]{64}$/);
 assert.equal((await direct(sign({},previous))).status,401);
 assert.equal((await direct(valid,{...input,p_namespace:'preview-rotation'})).status,200);
 console.log('PASS old signature rejected after laboratory signing-key rotation; new signature allowed');
}else{
 await ready();
 const batches=await Promise.all(Array.from({length:4},()=>exec(process.execPath,[new URL(import.meta.url).pathname,'worker'],{timeout:60000})));
 const parsed=batches.map(b=>JSON.parse(b.stdout));assert.equal(new Set(parsed.map(p=>p.pid)).size,4);
 const statuses=parsed.flatMap(p=>p.statuses);
 assert.equal(statuses.filter(s=>s===400).length,15);
 assert.equal(statuses.filter(s=>s===429).length,25);
 console.log('PASS four actual GX processes through real HTTP PostgREST: 15 admitted, 25 blocked');
 const forged=sign({},'b'.repeat(64));
 const expired=sign({iat:now-600,exp:now-120});
 const wrongAud=sign({aud:'unknown-audience'});
 assert.equal((await direct(forged)).status,401);
 assert.equal((await direct(expired)).status,401);
 assert.equal((await direct(wrongAud)).status,401);
 assert.equal(await send(forged,'forged'),503);
 assert.equal(rateLimitConfigured({...fixture,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:expired}),false);
 assert.equal(rateLimitConfigured({...fixture,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:sign({iss:'https://wrong.invalid/auth/v1'})}),false);
 assert.equal(rateLimitConfigured({...fixture,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:wrongAud}),false);
 assert.equal(rateLimitConfigured({...fixture,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:sign({exp:now+7200})}),false);
 console.log('PASS genuine API rejects forged/expired/wrong audience JWT; GX rejects wrong issuer and long-lived token');
 for(const t of [undefined,sign({role:'anon'}),sign({role:'authenticated'}),sign({role:'service_role'}),sign({role:'gx_quota_cleanup'})]){
  const r=await direct(t);assert.ok(!r.ok);
 }
 const cross=await direct(valid,{p_namespace:'production-direct',p_member:'a'.repeat(64)});assert.ok(!cross.ok);
 assert.equal((await direct(sign({role:'gx_quota_production'}),{p_namespace:'production-direct',p_member:'a'.repeat(64)})).status,200);
 assert.equal(rateLimitConfigured({...fixture,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:sign({role:'gx_quota_production'})}),false);
 console.log('PASS anonymous, ordinary auth, service and cleanup roles rejected; preview cannot cross production');
 const hidden=await http('http://127.0.0.1:3000/buckets',{headers:{Authorization:'Bearer '+valid},signal:AbortSignal.timeout(4000)});
 assert.equal(hidden.status,404);
 const allowed=await direct(valid);assert.equal(allowed.status,200);assert.equal(await allowed.json(),1);
 console.log('PASS private table not exposed and invoker RPC returns actual numeric result');
}
