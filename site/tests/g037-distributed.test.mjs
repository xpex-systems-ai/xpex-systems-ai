// Opt-in real datastore laboratory. Requires local valkey-server/valkey-cli and openssl.
// No service is provisioned; all sockets are local and temporary.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFile,spawn} from 'node:child_process';
import {promisify} from 'node:util';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
import {createServer} from 'node:https';
import {setTimeout as delay} from 'node:timers/promises';
import {QUOTA_LUA} from '../src/gx-rate-limit.js';

const exec=promisify(execFile);
const serverBin=process.env.G037_VALKEY_SERVER || 'valkey-server';
const cliBin=process.env.G037_VALKEY_CLI || 'valkey-cli';
const api=new URL('../api/gx.js',import.meta.url).href;
const prefix='{gx-rate-v1-preview-lab}';
const keys=[prefix+':counts',prefix+':expiry'];
const token=randomBytes(24).toString('hex');
const secret=randomBytes(32).toString('hex');

test('real Valkey, TLS REST bridge and separate GX processes', {timeout:120000}, async t=>{
  const dir=await mkdtemp(join(tmpdir(),'gx-g037-'));
  const socket=join(dir,'valkey.sock');
  const key=join(dir,'key.pem'),cert=join(dir,'cert.pem');
  let valkey,bridge;
  t.after(async()=>{
    if(bridge) await new Promise(resolve=>bridge.close(resolve));
    if(valkey && valkey.exitCode===null && !valkey.signalCode) {
      valkey.kill();await new Promise(resolve=>valkey.once('exit',resolve));
    }
    await rm(dir,{recursive:true,force:true});
  });
  await exec('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-keyout',key,'-out',cert,'-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1'],{timeout:15000});
  valkey=spawn(serverBin,['--port','0','--unixsocket',socket,'--unixsocketperm','700','--save','','--appendonly','no','--protected-mode','yes','--maxmemory-policy','noeviction','--dir',dir],{stdio:['ignore','ignore','pipe']});
  let serverError=''; valkey.stderr.on('data',c=>{serverError=(serverError+c).slice(-4000);});
  const cli=async(...args)=>{
    const {stdout}=await exec(cliBin,['-s',socket,'--json','-e',...args],{timeout:3000,maxBuffer:1024*1024});
    return JSON.parse(stdout);
  };
  let ready=false;
  for(let i=0;i<50;i++){
    try{if(await cli('PING')==='PONG'){ready=true;break;}}catch{}
    await delay(50);
  }
  assert.ok(ready,'Valkey did not start: '+serverError);
  bridge=createServer({key:await readFile(key),cert:await readFile(cert)},async(req,res)=>{
    const reply=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(body));};
    if(req.method!=='POST'||req.url!=='/'||req.headers.authorization!=='Bearer '+token)return reply(403,{error:'fixture authentication'});
    try{
      let raw='';for await(const c of req){raw+=c;if(raw.length>12000)return reply(413,{error:'fixture size'});}
      const cmd=JSON.parse(raw);
      if(cmd[0]!=='EVAL'||cmd[1]!==QUOTA_LUA||cmd[2]!=='2')return reply(400,{error:'fixture command'});
      return reply(200,{result:await cli(...cmd)});
    }catch{return reply(502,{error:'fixture backing service unavailable'});}
  });
  await new Promise(resolve=>bridge.listen(0,'127.0.0.1',resolve));
  const endpoint='https://127.0.0.1:'+bridge.address().port+'/';
  const env={PATH:process.env.PATH,NODE_EXTRA_CA_CERTS:cert,VERCEL:'1',VERCEL_ENV:'preview',
    GX_RATE_LIMIT_REST_URL:endpoint,GX_RATE_LIMIT_REST_TOKEN:token,GX_RATE_LIMIT_HMAC_KEY:secret,
    GX_RATE_LIMIT_NAMESPACE:'lab',GX_AI_ENABLED:'false'};
  const worker=String.raw`
    import gx from ${JSON.stringify(api)};
    const endpoint=process.env.GX_RATE_LIMIT_REST_URL;
    const actualFetch=globalThis.fetch;
    globalThis.fetch=(url,options)=>{if(url!==endpoint)throw Error('non-local request refused');return actualFetch(url,options);};
    const [ip,n]=process.argv.slice(1);
    const statuses=await Promise.all(Array.from({length:Number(n)},async()=>{
      let status;
      await gx({method:'POST',headers:{'x-vercel-forwarded-for':ip},body:{}},
        {setHeader(){},status(s){status=s;return this;},json(){}});
      return status;
    }));
    console.log(JSON.stringify({pid:process.pid,statuses}));
  `;
  const run=async(ip,n)=>JSON.parse((await exec(process.execPath,['--input-type=module','-e',worker,ip,String(n)],{env,timeout:15000})).stdout);
  await t.test('40 concurrent requests from four processes use one 15-request quota',async()=>{
    const batches=await Promise.all(Array.from({length:4},(_,i)=>run(i%2?'::ffff:192.0.2.10':'192.0.2.10',10)));
    assert.equal(new Set(batches.map(b=>b.pid)).size,4);
    const statuses=batches.flatMap(b=>b.statuses);
    assert.equal(statuses.filter(s=>s===400).length,15);
    assert.equal(statuses.filter(s=>s===429).length,25);
    const stored=await cli('HKEYS',keys[0]);
    assert.equal(stored.length,1);assert.match(stored[0],/^[0-9a-f]{64}$/);
    assert.equal(await cli('HGET',keys[0],stored[0]),'15');
    assert.ok(await cli('PTTL',keys[0])<=300000);
    console.log('four processes; 15 accepted/25 denied; shared pseudonymous key');
  });
  await t.test('different client gets its own quota; capacity prevents uncontrolled cardinality',async()=>{
    assert.deepEqual((await run('192.0.2.11',1)).statuses,[400]);
    const fill=`for i=1,4094 do local m=string.format('%064x',i); redis.call('HSET',KEYS[1],m,1); redis.call('ZADD',KEYS[2],ARGV[1],m); end return redis.call('ZCARD',KEYS[2])`;
    assert.equal(await cli('EVAL',fill,'2',...keys,String(Date.now()+300000)),4096);
    assert.deepEqual((await run('192.0.2.12',1)).statuses,[429]);
    assert.equal(await cli('HLEN',keys[0]),4096);
    assert.equal(await cli('ZCARD',keys[1]),4096);
  });
  await t.test('expiry clears stale identities and a fresh request succeeds',async()=>{
    const expire=`local m=redis.call('ZRANGE',KEYS[1],0,-1); for _,v in ipairs(m) do redis.call('ZADD',KEYS[1],0,v); end return #m`;
    assert.equal(await cli('EVAL',expire,'1',keys[1]),4096);
    assert.deepEqual((await run('192.0.2.12',1)).statuses,[400]);
    assert.equal(await cli('ZCARD',keys[1]),1);
    const short=['{gx-fixture-expiry}:counts','{gx-fixture-expiry}:expiry'];
    const m='f'.repeat(64);
    assert.equal(await cli('EVAL',QUOTA_LUA,'2',...short,m,'1000','1','2'),1);
    assert.equal(await cli('EVAL',QUOTA_LUA,'2',...short,m,'1000','1','2'),0);
    await delay(1200);
    assert.equal(await cli('EXISTS',...short),0);
    assert.equal(await cli('EVAL',QUOTA_LUA,'2',...short,m,'1000','1','2'),1);
  });
  await t.test('inconsistent datastore state refuses requests rather than resetting quota',async()=>{
    await cli('DEL',keys[1]);
    assert.deepEqual((await run('192.0.2.12',1)).statuses,[503]);
  });
  await t.test('actual backing datastore outage returns 503 in a new process',async()=>{
    valkey.kill();await new Promise(resolve=>valkey.once('exit',resolve));valkey=null;
    assert.deepEqual((await run('192.0.2.10',1)).statuses,[503]);
  });
});
