// Run only by the authorized app owner, with secrets supplied locally or by a reviewed runner.
const app='1582202229429895293';
const token=process.env.DISCORD_BOT_TOKEN;
const guild='1582127528867532801';
if(!token) throw Error('Set DISCORD_BOT_TOKEN securely in the authorized runner.');
if(process.env.DISCORD_GUILD_ID && process.env.DISCORD_GUILD_ID!==guild) throw Error('Guild is not authorized for this pilot.');
const identity=await fetch('https://discord.com/api/v10/oauth2/applications/@me',{headers:{Authorization:'Bot '+token}});
if(!identity.ok) throw Error('Discord application identity check failed: HTTP '+identity.status);
const identityData=await identity.json();
if(identityData.id!==app) throw Error('Bot credential does not match the institutional application.');
const expectedEndpoint='https://xpex-systems-597pqiebj-xpex-neural.vercel.app/api/discord';
console.log('Interaction endpoint matches expected:',identityData.interactions_endpoint_url===expectedEndpoint);

const commands=[
{name:'validate',description:'Run a free synthetic JSON validation rehearsal',type:1,options:[{name:'scenario',description:'Choose synthetic sample',type:3,required:false,choices:[{name:'Valid JSON',value:'valid'},{name:'Invalid syntax',value:'syntax'},{name:'Missing id',value:'missing'}]}]},
{name:'marketplace',description:'Discover XPeX products and their current maturity',type:1},
{name:'pilot',description:'Find the contact for a non-billing pilot',type:1}
];
for(const command of commands){
  const r=await fetch('https://discord.com/api/v10/applications/'+app+'/guilds/'+guild+'/commands',{method:'POST',headers:{Authorization:'Bot '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});
  if(!r.ok) throw Error('Command registration failed for '+command.name+': HTTP '+r.status);
  const result=await r.json();console.log('Registered',result.name,result.id);
}

const check=await fetch('https://discord.com/api/v10/applications/'+app+'/guilds/'+guild+'/commands',{headers:{Authorization:'Bot '+token}});
if(!check.ok) throw Error('Command verification failed: HTTP '+check.status);
const registered=await check.json();
for(const command of commands){if(!registered.some(x=>x.name===command.name&&x.type===command.type)) throw Error('Command missing: '+command.name);}
console.log('Verified 3/3 guild commands via Discord API.');
