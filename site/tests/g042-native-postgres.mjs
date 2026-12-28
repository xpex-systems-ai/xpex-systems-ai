import {fakeAccessToken,fixtureKey} from './g043-fixture.mjs';
// Disposable CI container only. No TCP ports, hosted credentials or external DBs.
import assert from 'node:assert/strict';
import {spawn,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import gx from '../api/gx.js';
const exec=promisify(execFile);
const container=process.env.G042_CONTAINER;
if (!/^gx-g042-[0-9]+-[0-9]+$/.test(container||'')) throw Error('disposable CI container required');
const fixture={VERCEL:'1',VERCEL_ENV:'preview',GX_RATE_LIMIT_BACKEND:'supabase',
 GX_RATE_LIMIT_SUPABASE_URL:'https://fixture.supabase.co',GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY:fixtureKey,GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN:fakeAccessToken(),
 GX_RATE_LIMIT_HMAC_KEY:'ab'.repeat(32),GX_RATE_LIMIT_NAMESPACE:'lab',GX_AI_ENABLED:'false'};
const sql=(query,timeout=10000)=>new Promise((resolve,reject)=>{
 const child=spawn('docker',['exec','-i',container,'psql','-X','-q','-A','-t','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],
   {stdio:['pipe','pipe','pipe']});
 let out='',err='';
 const timer=setTimeout(()=>child.kill(),timeout);
 child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d);
 child.on('error',e=>{clearTimeout(timer);reject(e)});
 child.on('close',code=>{clearTimeout(timer);code===0?resolve(out.trim()):reject(Error(err.trim()||'database unavailable'))});
 child.stdin.on('error',()=>{});child.stdin.end(query+'\n');
});
const admit=async(ns,m)=>{
 assert.match(ns,/^(preview|production|local)-[a-z0-9-]{1,40}$/);
 assert.match(m,/^[a-f0-9]{64}$/);
 return Number(await sql("SET ROLE gx_quota_"+ns.split("-")[0]+"; SELECT public.gx_quota_admit_v1('"+ns+"','"+m+"');"));
};
function setupGateway(){
 Object.assign(process.env,fixture);
 globalThis.fetch=async(url,request)=>{
   assert.equal(url,'https://fixture.supabase.co/rest/v1/rpc/gx_quota_admit_v1');
   assert.equal(request.headers.apikey,fixtureKey);
   const p=JSON.parse(request.body);
   return {ok:true,json:async()=>admit(p.p_namespace,p.p_member)};
 };
}
async function send(ip){
 let status;
 await gx({method:'POST',headers:{'x-vercel-forwarded-for':ip},body:{}},
 {setHeader(){},status(n){status=n;return this;},json(){}});
 return status;
}
if(process.argv[2]==='worker'){
 setupGateway();
 const statuses=[];
 for(let i=0;i<10;i++)statuses.push(await send('192.0.2.11'));
 console.log(JSON.stringify({pid:process.pid,statuses}));
} else {
 assert.equal((await exec('docker',['inspect','-f','{{.HostConfig.NetworkMode}}',container])).stdout.trim(),'none');
 assert.equal((await exec('docker',['port',container])).stdout.trim(),'');
 console.log(await sql('SELECT version();'));
 await sql('CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;');
 await sql(await readFile(new URL('../supabase/g041-quota.sql',import.meta.url),'utf8'));
 await sql(await readFile(new URL('../supabase/g043-retention-roles.sql',import.meta.url),'utf8'));
 const batches=await Promise.all(Array.from({length:4},()=>exec(process.execPath,[new URL(import.meta.url).pathname,'worker'],{timeout:60000})));
 const parsed=batches.map(b=>JSON.parse(b.stdout));
 assert.equal(new Set(parsed.map(p=>p.pid)).size,4);
 const statuses=parsed.flatMap(p=>p.statuses);
 assert.equal(statuses.filter(s=>s===400).length,15);
 assert.equal(statuses.filter(s=>s===429).length,25);
 assert.equal(await sql("SELECT count(*)||':'||max(count) FROM gx_quota_private.buckets WHERE namespace='preview-lab'"),'1:15');
 console.log('PASS four independent GX OS processes, 40 real separate SQL connections: 15 admitted / 25 blocked; one row count 15');
 for(const role of ['anon','authenticated','service_role']){
   await assert.rejects(()=>sql("SET ROLE "+role+"; SELECT public.gx_quota_admit_v1('preview-lab',repeat('a',64))"),/permission denied/);
   await assert.rejects(()=>sql("SET ROLE "+role+"; SELECT * FROM gx_quota_private.buckets"),/permission denied/);
 }
 console.log('PASS anonymous/authenticated access denied');
 const member=await sql("SELECT member FROM gx_quota_private.buckets WHERE namespace='preview-lab'");
 assert.equal(await admit('production-lab',member),1);
 await assert.rejects(()=>sql("SET ROLE gx_quota_preview; SELECT public.gx_quota_admit_v1('preview-lab','192.0.2.11')"),/invalid quota identity/);
 console.log('PASS environment separation and raw IP rejection');
 await sql("INSERT INTO gx_quota_private.buckets SELECT 'preview-lab',lpad(to_hex(n),64,'0'),1,clock_timestamp()+interval '5 minutes' FROM generate_series(1,4095) n");
 assert.equal(await admit('preview-lab','f'.repeat(64)),0);
 assert.equal(await sql("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-lab'"),'4096');
 console.log('PASS cap 4096');
 await sql("UPDATE gx_quota_private.buckets SET expires_at=clock_timestamp()-interval '1 second' WHERE namespace='preview-lab'");
 assert.equal(await admit('preview-lab','f'.repeat(64)),1);
 assert.equal(await sql("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-lab'"),'1');
 console.log('PASS expiry and reuse');
 // One session holds the lock; poll pg_locks for evidence before provoking timeout.
 const lock=sql("BEGIN; SELECT pg_advisory_xact_lock(41001,hashtext('preview-lab')); SELECT pg_sleep(4); ROLLBACK;",8000);
 let held=false;
 for(let i=0;i<25;i++){
   if((await sql("SELECT count(*) FROM pg_locks WHERE locktype='advisory' AND classid=41001 AND granted"))!=='0'){held=true;break;}
   await new Promise(r=>setTimeout(r,75));
 }
 assert.ok(held);
 await assert.rejects(()=>admit('preview-lab','e'.repeat(64)),/lock timeout/);
 await lock;
 assert.equal(await admit('preview-lab','e'.repeat(64)),1);
 console.log('PASS independent transaction contention, timeout and recovery');
 // Least privilege checks with actual database roles and RLS.
 assert.equal(await sql("SET ROLE gx_quota_preview; SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='production-lab'"),'0');
 await assert.rejects(()=>sql("SET ROLE gx_quota_preview; SELECT public.gx_quota_admit_v1('production-lab',repeat('9',64))"),/row-level security/);
 await assert.rejects(()=>sql("SET ROLE gx_quota_preview; UPDATE gx_quota_private.buckets SET expires_at=clock_timestamp()"),/permission denied/);
 await assert.rejects(()=>sql("SET ROLE gx_quota_preview; SELECT gx_quota_private.cleanup_expired_v1()"),/permission denied/);
 await assert.rejects(()=>sql("SET ROLE gx_quota_cleanup; SELECT public.gx_quota_admit_v1('preview-lab',repeat('c',64))"),/permission denied/);
 await assert.rejects(()=>sql("SET ROLE gx_quota_cleanup; SELECT member FROM gx_quota_private.buckets"),/permission denied/);
 await sql("CREATE SCHEMA unrelated_fixture; CREATE TABLE unrelated_fixture.private_data(id integer); INSERT INTO unrelated_fixture.private_data VALUES (1)");
 await assert.rejects(()=>sql("SET ROLE gx_quota_preview; SELECT * FROM unrelated_fixture.private_data"),/permission denied/);
 await assert.rejects(()=>sql("SET ROLE gx_quota_cleanup; SELECT * FROM unrelated_fixture.private_data"),/permission denied/);
 console.log('PASS scoped identity cannot cross environments, modify expiration, run cleanup or access unrelated data; cleanup cannot read HMAC or admit');
 // Idle retention: no GX requests are made between seeding and scheduled cleanup.
 await sql("INSERT INTO gx_quota_private.buckets VALUES ('preview-idle',repeat('1',64),1,clock_timestamp()-interval '1 second'),('production-idle',repeat('2',64),1,clock_timestamp()-interval '1 second'),('preview-idle',repeat('3',64),1,clock_timestamp()+interval '5 minutes'),('preview-locked',repeat('4',64),1,clock_timestamp()-interval '1 second')");
 await sql("SET ROLE gx_quota_cleanup; DELETE FROM gx_quota_private.buckets WHERE namespace='preview-idle' AND expires_at>statement_timestamp()");
 assert.equal(await sql("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-idle' AND member=repeat('3',64)"),'1');
 // Test cleanup skips an admission lock and doesn't block traffic.
 const heldLock=sql("BEGIN; SELECT pg_advisory_xact_lock(41001,hashtext('preview-locked')); SELECT pg_sleep(4); ROLLBACK;",8000);
 let cleanupHeld=false;
 for(let i=0;i<25;i++){
   if((await sql("SELECT count(*) FROM pg_locks WHERE locktype='advisory' AND classid=41001 AND granted"))!=='0'){cleanupHeld=true;break;}
   await new Promise(r=>setTimeout(r,75));
 }
 assert.ok(cleanupHeld);
 assert.equal(await sql("SET ROLE gx_quota_cleanup; SELECT gx_quota_private.cleanup_expired_v1()"),'2');
 assert.equal(await sql("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-locked'"),'1');
 await heldLock;
 console.log('PASS cleanup skips busy scope, deletes only expired rows, preserves active row');
 await sql("INSERT INTO gx_quota_private.buckets VALUES ('production-idle',repeat('5',64),1,clock_timestamp()-interval '1 second')");
 await sql("CREATE EXTENSION pg_cron; CREATE ROLE gx_quota_cleanup_scheduler LOGIN INHERIT NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS; GRANT gx_quota_cleanup TO gx_quota_cleanup_scheduler;");
 const jobId=await sql("SELECT cron.schedule_in_database('gx-g043-retention','1 seconds','SELECT gx_quota_private.cleanup_expired_v1();','postgres','gx_quota_cleanup_scheduler',true)");
 assert.match(jobId,/^[0-9]+$/);
 let cronPassed=false;
 for(let i=0;i<45;i++){
   const remaining=await sql("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace IN ('preview-locked','production-idle') AND expires_at<=statement_timestamp()");
   const runs=await sql("SELECT count(*) FROM cron.job_run_details WHERE jobid="+jobId+" AND status='succeeded' AND username='gx_quota_cleanup_scheduler'");
   if(remaining==='0' && runs!=='0'){cronPassed=true;break;}
   await new Promise(r=>setTimeout(r,1000));
 }
 assert.ok(cronPassed,'pg_cron did not independently remove idle expired rows');
 assert.equal(await sql("SELECT count(*) FROM gx_quota_private.buckets WHERE namespace='preview-idle' AND member=repeat('3',64)"),'1');
 assert.equal(await sql("SELECT cron.unschedule("+jobId+")"),'t');
 console.log('PASS actual pg_cron recurring job under restricted scheduler role deleted idle expired rows; active row preserved; job unscheduled');
 setupGateway();
 await exec('docker',['stop',container],{timeout:15000});
 assert.equal(await send('192.0.2.11'),503);
 console.log('PASS actual PostgreSQL shutdown makes GX return 503');
}
