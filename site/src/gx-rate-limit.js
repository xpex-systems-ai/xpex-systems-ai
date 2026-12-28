import { createHmac, randomBytes } from 'node:crypto';

const buckets = globalThis.__gxRateBuckets || new Map();
globalThis.__gxRateBuckets = buckets;
const localKey = randomBytes(32);
const MAX_CLIENTS = 4096;
const WINDOW_MS = 300000;
const MAX_REQUESTS = 15;
const endpointKeys = ['GX_RATE_LIMIT_REST_URL', 'GX_RATE_LIMIT_REST_TOKEN', 'GX_RATE_LIMIT_HMAC_KEY', 'GX_RATE_LIMIT_NAMESPACE', 'GX_RATE_LIMIT_BACKEND', 'GX_RATE_LIMIT_SUPABASE_URL', 'GX_RATE_LIMIT_SUPABASE_SERVICE_KEY', 'GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY', 'GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN'];

// The two keys share a cluster hash tag. All transitions are performed atomically
// on the backing datastore. TIME is the datastore clock, never the caller's.
export const QUOTA_LUA = `
local t = redis.call('TIME')
local now = tonumber(t[1]) * 1000 + math.floor(tonumber(t[2])/1000)
local member = ARGV[1]
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local cap = tonumber(ARGV[4])
local counts = KEYS[1]
local expiry = KEYS[2]
if redis.call('EXISTS',counts) ~= redis.call('EXISTS',expiry) then return -1 end
if redis.call('HLEN',counts) ~= redis.call('ZCARD',expiry) then return -1 end
local expired = redis.call('ZRANGEBYSCORE',expiry,'-inf',now)
for _,m in ipairs(expired) do
  redis.call('HDEL',counts,m)
  redis.call('ZREM',expiry,m)
end
local count = redis.call('HGET',counts,member)
if count then
  if not redis.call('ZSCORE',expiry,member) then return -1 end
  if tonumber(count) >= limit then return 0 end
  redis.call('HINCRBY',counts,member,1)
  return 1
end
if redis.call('ZCARD',expiry) >= cap then return 0 end
redis.call('HSET',counts,member,1)
redis.call('ZADD',expiry,now+window,member)
redis.call('PEXPIRE',counts,window)
redis.call('PEXPIRE',expiry,window)
return 1
`;

export function localRateLimit(ip) {
  const now = Date.now();
  const key = createHmac('sha256',localKey).update(ip).digest('hex');
  for (const [id, entry] of buckets) {
    if (now - entry.start < WINDOW_MS) break;
    buckets.delete(id);
  }
  let bucket = buckets.get(key);
  if (!bucket) {
    if (buckets.size >= MAX_CLIENTS) return 'denied';
    bucket = {start:now,count:0};
    buckets.set(key,bucket);
    const timer = setTimeout(() => {
      if (buckets.get(key) === bucket) buckets.delete(key);
    },WINDOW_MS);
    timer.unref?.();
  }
  if (bucket.count >= MAX_REQUESTS) return 'denied';
  bucket.count++;
  return 'allowed';
}

export function sharedRequired(env=process.env) {
  return env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'production' ||
    env.NODE_ENV === 'production' || env.GX_RATE_LIMIT_REQUIRED === 'true' ||
    endpointKeys.some(k => env[k] !== undefined);
}

function redisConfig(env) {
  try {
    const endpoint = new URL(env.GX_RATE_LIMIT_REST_URL);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password ||
        endpoint.pathname !== '/' || endpoint.search || endpoint.hash) return null;
    const token = env.GX_RATE_LIMIT_REST_TOKEN;
    const secret = env.GX_RATE_LIMIT_HMAC_KEY;
    const namespace = env.GX_RATE_LIMIT_NAMESPACE;
    if (typeof token !== 'string' || !token.length || token.length > 4096 ||
        /[\x00-\x20\x7f]/.test(token)) return null;
    if (typeof secret !== 'string' || !/^[a-fA-F0-9]{64}$/.test(secret)) return null;
    if (typeof namespace !== 'string' || !/^[a-z0-9-]{1,40}$/.test(namespace)) return null;
    // Preview and production never share keys even if a namespace is reused.
    const environment = ['preview','production'].includes(env.VERCEL_ENV)
      ? env.VERCEL_ENV : (env.NODE_ENV === 'production' ? 'production' : 'local');
    const prefix = '{gx-rate-v1-'+environment+'-'+namespace+'}';
    return {endpoint,token,key:Buffer.from(secret,'hex'),prefix};
  } catch { return null; }
}

function supabaseConfig(env) {
  try {
    const origin = new URL(env.GX_RATE_LIMIT_SUPABASE_URL);
    if (origin.protocol !== 'https:' || !/^[a-z0-9]+\.supabase\.co$/.test(origin.hostname) ||
        origin.port || origin.username || origin.password || origin.pathname !== '/' ||
        origin.search || origin.hash) return null;
    const token = env.GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN;
    const apiKey = env.GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY;
    const secret = env.GX_RATE_LIMIT_HMAC_KEY;
    const namespace = env.GX_RATE_LIMIT_NAMESPACE;
    if (typeof token !== 'string' || !token.length || token.length > 4096 ||
        /[\x00-\x20\x7f]/.test(token)) return null;
    if (typeof secret !== 'string' || !/^[a-fA-F0-9]{64}$/.test(secret)) return null;
    if (typeof namespace !== 'string' || !/^[a-z0-9-]{1,40}$/.test(namespace)) return null;
    const environment = ['preview','production'].includes(env.VERCEL_ENV)
      ? env.VERCEL_ENV : (env.NODE_ENV === 'production' ? 'production' : 'local');
    if (env.GX_RATE_LIMIT_SUPABASE_SERVICE_KEY !== undefined ||
        typeof apiKey !== 'string' || !/^sb_publishable_[A-Za-z0-9_-]{8,200}$/.test(apiKey)) return null;
    // This decode is a fail-closed configuration check ONLY. The provider must
    // cryptographically verify the token and map the signed role on every request.
    const parts=token.split('.');
    if (parts.length!==3 || parts.some(p=>! /^[A-Za-z0-9_-]+$/.test(p))) return null;
    const claims=JSON.parse(Buffer.from(parts[1],'base64url').toString('utf8'));
    const now=Math.floor(Date.now()/1000);
    if (claims.role!=='gx_quota_'+environment || claims.iss!==origin.origin+'/auth/v1' ||
        claims.aud!=='authenticated' || !Number.isSafeInteger(claims.iat) ||
        !Number.isSafeInteger(claims.exp) || claims.iat>now+30 ||
        claims.exp<=now || claims.exp<=claims.iat || claims.exp-claims.iat>3600) return null;
    return {backend:'supabase', endpoint:new URL('/rest/v1/rpc/gx_quota_admit_v1',origin),
      token,apiKey,key:Buffer.from(secret,'hex'),namespace:environment+'-'+namespace};
  } catch { return null; }
}

function config(env) {
  const backend=env.GX_RATE_LIMIT_BACKEND ?? 'redis';
  const redisSet=env.GX_RATE_LIMIT_REST_URL !== undefined || env.GX_RATE_LIMIT_REST_TOKEN !== undefined;
  const supabaseSet=['GX_RATE_LIMIT_SUPABASE_URL','GX_RATE_LIMIT_SUPABASE_SERVICE_KEY','GX_RATE_LIMIT_SUPABASE_PUBLISHABLE_KEY','GX_RATE_LIMIT_SUPABASE_ACCESS_TOKEN'].some(k=>env[k]!==undefined);
  if (backend==='supabase' && !redisSet) return supabaseConfig(env);
  if (backend==='redis' && !supabaseSet) return redisConfig(env);
  return null;
}

export function rateLimitConfigured(env=process.env) {
  return !sharedRequired(env) || config(env) !== null;
}

export async function authorizeRateLimit(ip, env=process.env, fetcher=globalThis.fetch) {
  if (!sharedRequired(env)) return localRateLimit(ip);
  const c = config(env);
  // Never downgrade to process-local counters if a shared datastore is required.
  if (!c) return 'unavailable';
  const member = createHmac('sha256',c.key).update(ip).digest('hex');
  if (c.backend==='supabase') {
    try {
      const headers={'Content-Type':'application/json',apikey:c.apiKey,Authorization:'Bearer '+c.token};
      const response = await fetcher(c.endpoint.toString(), {
        method:'POST',headers,
        body:JSON.stringify({p_namespace:c.namespace,p_member:member}),
        redirect:'error',cache:'no-store',signal:AbortSignal.timeout(1500)
      });
      if (!response.ok) return 'unavailable';
      const value=await response.json();
      return value===1?'allowed':value===0?'denied':'unavailable';
    } catch { return 'unavailable'; }
  }
  const body = JSON.stringify(['EVAL',QUOTA_LUA,'2',
    c.prefix+':counts',c.prefix+':expiry',member,
    String(WINDOW_MS),String(MAX_REQUESTS),String(MAX_CLIENTS)]);
  try {
    const response = await fetcher(c.endpoint.toString(),{
      method:'POST',
      headers:{'Content-Type':'application/json',Authorization:'Bearer '+c.token},
      body,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(1500)
    });
    if (!response.ok) return 'unavailable';
    const value = await response.json();
    if (!value || value.error != null) return 'unavailable';
    if (value.result === 1) return 'allowed';
    if (value.result === 0) return 'denied';
    return 'unavailable';
  } catch { return 'unavailable'; }
}
