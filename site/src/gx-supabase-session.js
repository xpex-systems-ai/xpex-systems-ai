// Server-only. No disk persistence, logging, admin API or service-role key.
import { createHash } from 'node:crypto';
const RENEW_BEFORE_SECONDS=60;
const COOLDOWN_MS=5000;
const ID_PATTERN=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let cached=null;

export function scopedTokenClaims(token,{origin,environment,subject}){
  try{
    if(typeof token!=='string'||!token.length||token.length>4096||/[\x00-\x20\x7f]/.test(token))return null;
    const parts=token.split('.');
    if(parts.length!==3||parts.some(p=>!/^[A-Za-z0-9_-]+$/.test(p)))return null;
    const c=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
    const now=Math.floor(Date.now()/1000);
    if(c.role!=='gx_quota_'+environment||c.iss!==origin.origin+'/auth/v1'||
      c.aud!=='authenticated'||!Number.isSafeInteger(c.iat)||!Number.isSafeInteger(c.exp)||
      c.iat>now+30||c.exp<=now||c.exp<=c.iat||c.exp-c.iat>3600||
      (subject!==undefined&&(c.sub!==subject||c.is_anonymous!==false||c.exp-c.iat>600)))return null;
    return c;
  }catch{return null;}
}
export function parseSessionConfig(env,base){
  const token=env.GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN;
  const email=env.GX_RATE_LIMIT_SUPABASE_AUTH_EMAIL;
  const password=env.GX_RATE_LIMIT_SUPABASE_AUTH_PASSWORD;
  const subject=env.GX_RATE_LIMIT_SUPABASE_AUTH_SUB;
  const dynamic=[email,password,subject].some(v=>v!==undefined);
  if(dynamic){
    if(token!==undefined||typeof email!=='string'||email.length>254||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||
       typeof password!=='string'||password.length<16||password.length>512||/[\x00-\x1f\x7f]/.test(password)||
       typeof subject!=='string'||!ID_PATTERN.test(subject))return null;
    const binding={...base,subject:subject.toLowerCase()};
    // Process-local single slot; no unbounded maps or credentials persisted.
    const fingerprint=createHash('sha256').update(JSON.stringify([base.origin.origin,base.environment,base.namespace,base.apiKey,email,password,binding.subject])).digest('hex');
    return {...binding,email,password,fingerprint,mode:'session'};
  }
  if(!scopedTokenClaims(token,base))return null;
  return {...base,token,mode:'static'};
}
function aborted(){return new Error('quota deadline exceeded');}
// Also bounds mocks or transports that do not honor AbortSignal. An aborted
// operation never updates a cached token nor admits traffic later.
export function withinDeadline(start,signal){
  if(signal.aborted)return Promise.reject(aborted());
  return new Promise((resolve,reject)=>{
    const stop=()=>reject(aborted());
    signal.addEventListener('abort',stop,{once:true});
    Promise.resolve().then(()=>{
      if(signal.aborted)throw aborted();
      return start();
    }).then(value=>{signal.removeEventListener('abort',stop);signal.aborted?reject(aborted()):resolve(value);},
      error=>{signal.removeEventListener('abort',stop);reject(error);});
  });
}
async function getSession(slot,config,fetcher,signal){
  try{
    const refresh=slot.refresh;
    const target=new URL('/auth/v1/token',config.origin);
    target.searchParams.set('grant_type',refresh?'refresh_token':'password');
    const body=refresh?{refresh_token:refresh}:{email:config.email,password:config.password};
    const response=await withinDeadline(()=>fetcher(target.toString(),{
      method:'POST',headers:{'Content-Type':'application/json',apikey:config.apiKey},
      body:JSON.stringify(body),redirect:'error',cache:'no-store',signal
    }),signal);
    if(!response.ok)throw Error('auth refused');
    const data=await withinDeadline(()=>response.json(),signal);
    const claims=scopedTokenClaims(data?.access_token,config);
    if(!claims||claims.exp-Math.floor(Date.now()/1000)<=RENEW_BEFORE_SECONDS||typeof data?.refresh_token!=='string'||data.refresh_token.length<1||
      data.refresh_token.length>4096||/[\x00-\x20\x7f]/.test(data.refresh_token))throw Error('unusable auth response');
    if(signal.aborted)throw aborted();
    slot.token=data.access_token;slot.exp=claims.exp;slot.refresh=data.refresh_token;slot.retryAt=0;
    return slot.token;
  }catch{
    // Rotation may have consumed the old refresh token. Do not replay it or
    // perform a second auth operation inside this request.
    slot.token=null;slot.exp=0;slot.refresh=null;slot.retryAt=Date.now()+COOLDOWN_MS;
    return null;
  }finally{slot.pending=null;}
}
export async function acquireScopedToken(config,fetcher,signal){
  if(signal.aborted)return null;
  if(config.mode==='static')return scopedTokenClaims(config.token,config)?config.token:null;
  if(cached?.fingerprint!==config.fingerprint)cached={fingerprint:config.fingerprint,token:null,exp:0,refresh:null,pending:null,retryAt:0};
  const slot=cached;
  if(slot.token && slot.exp-Math.floor(Date.now()/1000)>RENEW_BEFORE_SECONDS &&
      scopedTokenClaims(slot.token,config))return slot.token;
  if(Date.now()<slot.retryAt)return null;
  // Auth single-flight is process-scoped only. Independent instances obtain
  // independent Auth sessions and refresh-tokens (never share refresh state).
  if(!slot.pending)slot.pending=getSession(slot,config,fetcher,signal);
  const pending=slot.pending;
  const token=await withinDeadline(()=>pending,signal);
  return token&&scopedTokenClaims(token,config)?token:null;
}
export function invalidateScopedToken(config,token){
  if(config.mode==='session'&&cached?.fingerprint===config.fingerprint&&cached.token===token){
    cached.token=null;cached.refresh=null;cached.exp=0;cached.retryAt=Date.now()+COOLDOWN_MS;
  }
}
