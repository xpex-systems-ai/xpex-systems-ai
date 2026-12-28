import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {PGlite}=await import(process.env.G049_PGLITE_MODULE || '@electric-sql/pglite');
const db=new PGlite();
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
const now=Math.floor(Date.now()/1000);
const event=(uid=a,method='password',role='authenticated',overrides={})=>({user_id:uid,authentication_method:method,claims:{sub:uid,role,aud:'authenticated',iat:now,exp:now+3600,is_anonymous:false,...overrides}});
try{
 await db.exec('CREATE ROLE anon NOLOGIN;CREATE ROLE authenticated NOLOGIN;CREATE ROLE service_role NOLOGIN BYPASSRLS;CREATE ROLE supabase_auth_admin NOLOGIN; CREATE SCHEMA auth;CREATE TABLE auth.users(id uuid PRIMARY KEY);');
 for(const f of ['../supabase/g041-quota.sql','../supabase/g043-retention-roles.sql','../supabase/g049-auth-guard.sql'].map(f=>new URL(f,import.meta.url)))await db.exec(await readFile(f,'utf8'));
 await db.query('INSERT INTO auth.users VALUES($1),($2)',[a,b]);
 await db.query("INSERT INTO gx_quota_private.preview_identity(user_id,enabled,expires_at) VALUES($1,true,clock_timestamp()+interval '30 minutes')",[a]);
 const hook=async e=>{
  await db.exec('SET ROLE supabase_auth_admin');
  try{return (await db.query('SELECT public.gx_quota_access_token_hook($1::jsonb) AS r',[JSON.stringify(e)])).rows[0].r.claims}
  finally{await db.exec('RESET ROLE')}
 };
 let issued=await hook(event());
 assert.equal(issued.role,'gx_quota_preview');assert.equal(issued.exp,now+600);
 assert.equal((await hook(event(a,'token_refresh'))).role,'gx_quota_preview');
 for(const e of [event(b),event(b,'token_refresh','gx_quota_preview'),event(a,'oauth'),event(a,'password','authenticated',{is_anonymous:true}),event(a,'password','authenticated',{sub:b}),event(b,'password','authenticated',{user_metadata:{role:'gx_quota_preview'}})])assert.equal((await hook(e)).role,'authenticated');
 console.log('PASS only admin-listed user, password or refresh, can receive preview role; short lifetime; metadata spoofing and stale role rejected');
 for(const role of ['anon','authenticated','service_role','gx_quota_preview']){
   await db.exec('SET ROLE '+role);
   await assert.rejects(()=>db.query('SELECT public.gx_quota_access_token_hook($1::jsonb)',[JSON.stringify(event())]),{code:'42501'});
   await db.exec('RESET ROLE');
 }
 console.log('PASS hook denied to all API roles');
 const rpc=async uid=>{
  await db.exec('SET ROLE gx_quota_preview');
  await db.query("SELECT set_config('request.jwt.claims',$1,false)",[JSON.stringify({sub:uid})]);
  try{return (await db.query("SELECT public.gx_quota_admit_v1('preview-auth',repeat('a',64)) AS r")).rows[0].r}
  finally{await db.exec('RESET ROLE')}
 };
 assert.equal(await rpc(a),1);
 await assert.rejects(()=>rpc(b),{code:'42501'});
 await db.exec('UPDATE gx_quota_private.preview_identity SET enabled=false');
 assert.equal((await hook(event(a,'token_refresh','gx_quota_preview'))).role,'authenticated');
 await assert.rejects(()=>rpc(a),{code:'42501'});
 console.log('PASS allowlist disable rejects same previously authorized subject immediately, even on already-issued claim');
}finally{await db.close()}
