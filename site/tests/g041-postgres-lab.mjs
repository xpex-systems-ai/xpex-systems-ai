import {fakeAccessToken,fixtureKey} from './g043-fixture.mjs';
// Isolated embedded PostgreSQL lab only; never connects to a project.
// G041_PGLITE_MODULE points to a pinned local @electric-sql/pglite 0.3.14 module.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {authorizeRateLimit} from '../src/gx-rate-limit.js';
import gx from '../api/gx.js';
const {PGlite}=await import(process.env.G041_PGLITE_MODULE || '@electric-sql/pglite');
const db=new PGlite();
const fixture={VERCEL_ENV:'preview',GX_RATE_LIMIT_BACKEND:'supabase',GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co',
 GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY:fixtureKey,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:fakeAccessToken(),GX_RATE_LIMIT_HMAC_KEY:'ab'.repeat(32),GX_RATE_LIMIT_NAMESPACE:'lab'};
try{
 console.log((await db.query('select version()')).rows[0].version);
 await db.exec('CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;');
 await db.exec(await readFile(new URL('../supabase/g041-quota.sql',import.meta.url),'utf8'));
 await db.exec(await readFile(new URL('../supabase/g043-retention-roles.sql',import.meta.url),'utf8'));
 const admit=async(ns,m)=>(await db.query('SELECT public.gx_quota_admit_v1($1,$2) AS r',[ns,m])).rows[0].r;
 // Exercise the real Node adapter and actual SQL. PGlite serializes requests in one engine;
 // this does NOT prove independent connection concurrency or live REST performance.
 await db.exec('SET ROLE gx_quota_preview');
 const result=await Promise.all(Array.from({length:40},()=>authorizeRateLimit('192.0.2.11',fixture,async(url,req)=>{
   assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/gx_quota_admit_v1');
   const p=JSON.parse(req.body);
   return {ok:true,json:async()=>admit(p.p_namespace,p.p_member)};
 })));
 await db.exec('RESET ROLE');
 assert.equal(result.filter(x=>x==='allowed').length,15);
 assert.equal(result.filter(x=>x==='denied').length,25);
 console.log('PASS 40 logical requests: 15 admitted / 25 refused (single embedded engine)');
 const rows=(await db.query('SELECT member,count,expires_at FROM gx_quota_private.buckets')).rows;
 assert.equal(rows.length,1);assert.match(rows[0].member,/^[0-9a-f]{64}$/);assert.equal(rows[0].count,15);
 console.log('PASS one pseudonymous row, count=15');
 for(const role of ['anon','authenticated','service_role']){
   await db.exec('SET ROLE '+role);
   await assert.rejects(()=>db.query("SELECT public.gx_quota_admit_v1('preview-lab',repeat('a',64))"),{code:'42501'});
   await assert.rejects(()=>db.query('SELECT * FROM gx_quota_private.buckets'),{code:'42501'});
   await db.exec('RESET ROLE');
 }
 console.log('PASS public roles cannot read table or run RPC');
 assert.equal(await admit('production-lab',rows[0].member),1);
 console.log('PASS environment isolation');
 await assert.rejects(()=>admit('preview-lab','192.0.2.11'),{code:'22023'});
 console.log('PASS raw IP rejected');
 await db.exec("INSERT INTO gx_quota_private.buckets SELECT 'preview-lab',lpad(to_hex(n),64,'0'),1,clock_timestamp()+interval '5 minutes' FROM generate_series(1,4095) n");
 assert.equal(await admit('preview-lab','f'.repeat(64)),0);
 assert.equal(Number((await db.query("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-lab'")).rows[0].count),4096);
 console.log('PASS cap: 4096, new identity refused');
 await db.exec("UPDATE gx_quota_private.buckets SET expires_at=clock_timestamp()-interval '1 second' WHERE namespace='preview-lab'");
 assert.equal(await admit('preview-lab','f'.repeat(64)),1);
 assert.equal(Number((await db.query("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-lab'")).rows[0].count),1);
 console.log('PASS expiration and reuse');
 await db.exec('SET ROLE gx_quota_preview');
 assert.equal(Number((await db.query("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='production-lab'")).rows[0].count),0);
 await assert.rejects(()=>db.query("SELECT public.gx_quota_admit_v1('production-lab',repeat('9',64))"),{code:'42501'});
 await assert.rejects(()=>db.query("UPDATE gx_quota_private.buckets SET expires_at=clock_timestamp()"),{code:'42501'});
 await assert.rejects(()=>db.query("SELECT gx_quota_private.cleanup_expired_v1()"),{code:'42501'});
 await db.exec('RESET ROLE');
 await db.exec("INSERT INTO gx_quota_private.buckets VALUES ('preview-idle',repeat('1',64),1,clock_timestamp()-interval '1 second'),('preview-idle',repeat('2',64),1,clock_timestamp()+interval '5 minutes')");
 await db.exec('SET ROLE gx_quota_cleanup');
 await assert.rejects(()=>db.query("SELECT member FROM gx_quota_private.buckets"),{code:'42501'});
 await assert.rejects(()=>db.query("SELECT public.gx_quota_admit_v1('preview-idle',repeat('5',64))"),{code:'42501'});
 assert.equal((await db.query("SELECT gx_quota_private.cleanup_expired_v1() AS r")).rows[0].r,1);
 await db.exec('RESET ROLE');
 assert.equal(Number((await db.query("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-idle'")).rows[0].count),1);
 console.log('PASS scoped roles and restricted cleanup preserve active row');

 const routeEnv={...fixture,VERCEL:'1',GX_RATE_LIMIT_NAMESPACE:'route-lab',GX_AI_ENABLED:'false'};
 const saved=Object.fromEntries(Object.keys(routeEnv).map(k=>[k,process.env[k]]));
 const originalFetch=globalThis.fetch;
 try {
   Object.assign(process.env,routeEnv);
   await db.exec('SET ROLE gx_quota_preview');
   globalThis.fetch=async(url,req)=>{
     assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/gx_quota_admit_v1');
     const p=JSON.parse(req.body);
     return {ok:true,json:async()=>admit(p.p_namespace,p.p_member)};
   };
   const send=async()=>{let status;
     await gx({method:'POST',headers:{'x-vercel-forwarded-for':'192.0.2.25'},body:{}},
       {setHeader(){},status(n){status=n;return this;},json(){}});
     return status;
   };
   const statuses=await Promise.all(Array.from({length:40},send));
   assert.equal(statuses.filter(x=>x===400).length,15);
   assert.equal(statuses.filter(x=>x===429).length,25);
   globalThis.fetch=async()=>{throw Error('synthetic unavailable')};
   assert.equal(await send(),503);
   console.log('PASS actual GX handler: 15 admitted to validation, 25 blocked, simulated outage 503');
 } finally {
   globalThis.fetch=originalFetch;
   for(const [k,v] of Object.entries(saved))v===undefined?delete process.env[k]:process.env[k]=v;
   await db.exec('RESET ROLE');
 }

} finally {await db.close()}
