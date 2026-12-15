// Genesis 002: audit bot permissions and proposed channel inventory; never mutate Discord.
import { planHub, targetGuild, targetName } from './plan-discord-buyer-hub.mjs';

function auditBot({guild,bot,member,channels},expectedGuild,expectedName) {
  const snow = x=>typeof x==='string' && /^\d{17,20}$/.test(x);
  const bits = x=>{if(typeof x!=='string'||!/^\d{1,40}$/.test(x))throw Error('Invalid permission field');return BigInt(x)};
  if(guild?.id!==expectedGuild||guild?.name!==expectedName||!snow(bot?.id)||bot.bot!==true||member?.user?.id!==bot.id||!Array.isArray(member.roles)||!Array.isArray(guild.roles)||!Array.isArray(channels))throw Error('Incomplete or mismatched audit snapshot');
  if(!snow(guild.owner_id)||new Set(member.roles).size!==member.roles.length||member.roles.some(x=>!snow(x)))throw Error('Invalid role assignment');
  const roleMap=new Map();
  for(const role of guild.roles){if(!snow(role.id)||roleMap.has(role.id))throw Error('Invalid role inventory');roleMap.set(role.id,bits(role.permissions));}
  if(!roleMap.has(expectedGuild)||member.roles.some(id=>!roleMap.has(id)||id===expectedGuild))throw Error('Missing role definition');
  let base=roleMap.get(expectedGuild);
  for(const id of member.roles)base|=roleMap.get(id);
  const has=(p,mask)=>(p&mask)===mask;
  const admin=bot.id===guild.owner_id||has(base,8n);
  const ids=new Set();
  let visible=0,manageable=0,restricted=0;
  for(const c of channels){
    if(!snow(c?.id)||ids.has(c.id)||!Array.isArray(c.permission_overwrites))throw Error('Incomplete channel inventory');
    ids.add(c.id);
    let p=base, everyone=null, deny=0n,allow=0n,own=null;
    const seen=new Set();
    for(const o of c.permission_overwrites){
      if(!snow(o?.id)||![0,1].includes(o.type)||seen.has(o.type+':'+o.id))throw Error('Invalid channel overwrite');
      seen.add(o.type+':'+o.id);
      const a=bits(o.allow),d=bits(o.deny);
      if((a&d)!==0n)throw Error('Conflicting permission overwrite');
      if(o.type===0&&o.id===expectedGuild)everyone={a,d};
      else if(o.type===0&&member.roles.includes(o.id)){allow|=a;deny|=d;}
      else if(o.type===1&&o.id===bot.id)own={a,d};
    }
    if(everyone)p=(p&~everyone.d)|everyone.a;
    p=(p&~deny)|allow;
    if(own)p=(p&~own.d)|own.a;
    if(admin||has(p,1024n))visible++;
    if(admin||has(p,1024n|16n))manageable++;
    if(c.permission_overwrites.length)restricted++;
  }
  return {mode:'read-only',writesEnabled:false,administrator:admin,manageChannelsAtGuild:admin||has(base,16n),manageRolesAtGuild:admin||has(base,268435456n),channelsObserved:channels.length,visibleChannels:visible,manageableChannels:manageable,channelsWithOverwrites:restricted,releaseBlocked:true,reason:admin?'ADMINISTRATOR_NOT_ALLOWED':'INDEPENDENT_PERMISSION_REVIEW_REQUIRED'};
}

function selfTest(audit) {
  const id='1582129658961330318',name='test',botId='111111111111111111',role='222222222222222222',channel='333333333333333333',owner='444444444444444444';
  const snapshot={guild:{id,name,owner_id:owner,roles:[{id,permissions:'1024'},{id:role,permissions:'16'}]},bot:{id:botId,bot:true},member:{user:{id:botId},roles:[role]},channels:[{id:channel,permission_overwrites:[]}]};
  let passed=0;const check=(ok)=>{if(!ok)throw Error('Assertion failed '+(passed+1));passed++};const rejects=(fn)=>{let failed=false;try{fn()}catch{failed=true}check(failed)};
  const run=s=>audit(s,id,name);
  const base=run(snapshot);check(base.manageChannelsAtGuild);check(!base.administrator);check(base.manageableChannels===1);check(base.releaseBlocked&&!base.writesEnabled);
  const override={id:botId,type:1,allow:'0',deny:'16'};
  check(run({...snapshot,channels:[{id:channel,permission_overwrites:[override]}]}).manageableChannels===0);
  check(run({...snapshot,guild:{...snapshot.guild,roles:[{id,permissions:'8'},{id:role,permissions:'0'}]}}).administrator);
  rejects(()=>run({...snapshot,guild:{...snapshot.guild,id:owner}}));
  rejects(()=>run({...snapshot,member:{...snapshot.member,roles:[owner]}}));
  rejects(()=>run({...snapshot,channels:[{id:channel}]}));
  rejects(()=>run({...snapshot,channels:[{id:channel,permission_overwrites:[override,override]}]}));
  rejects(()=>run({...snapshot,guild:{...snapshot.guild,roles:[{id,permissions:'bad'}]}}));
  check(run({...snapshot,channels:[{id:channel,permission_overwrites:[{id,type:0,allow:'0',deny:'1024'},{id:role,type:0,allow:'1024',deny:'0'}]}]}).visibleChannels===1);
  return passed;
}

const app='1582202229429895293';
async function liveAudit(){
  const token=process.env.DISCORD_BOT_TOKEN;
  if(!token)throw Error('Authorized runner must supply DISCORD_BOT_TOKEN; never paste it into chat');
  const get=async(path)=>{
    const response=await fetch('https://discord.com/api/v10'+path,{method:'GET',headers:{Authorization:'Bot '+token},redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Discord read-only probe failed: HTTP '+response.status);
    return response.json();
  };
  const identity=await get('/oauth2/applications/@me');
  if(identity.id!==app)throw Error('Application mismatch');
  const bot=await get('/users/@me');
  if(!/^\d{17,20}$/.test(bot.id)||bot.bot!==true)throw Error('Invalid bot identity');
  const guild=await get('/guilds/'+targetGuild);
  if(guild.id!==targetGuild||guild.name!==targetName)throw Error('Guild mismatch');
  const member=await get('/guilds/'+targetGuild+'/members/'+bot.id);
  const channels=await get('/guilds/'+targetGuild+'/channels');
  const permissions=auditBot({guild,bot,member,channels},targetGuild,targetName);
  // API inventory excludes threads; planner only targets top-level categories and text channels.
  const plan=planHub({guildId:guild.id,guildName:guild.name,complete:true,channels:channels.map(({id,name,type,parent_id})=>({id,name,type,parent_id}))});
  // Redacted summary only; no token, member list, channel IDs, user input or raw response.
  console.log(JSON.stringify({permissions,plan},null,2));
}
try {
  if(process.argv.length===2||process.argv[2]==='--self-test') console.log('Synthetic assertions passed: '+selfTest(auditBot));
  else if(process.argv[2]==='--live-read-only'&&process.argv.length===3) await liveAudit();
  else throw Error('Unknown mode; no Discord calls');
} catch(error) {
  // Do not print arbitrary network exceptions or response bodies.
  console.error('Audit blocked. Review authorized configuration and synthetic tests. No writes attempted.');
  process.exitCode=1;
}
