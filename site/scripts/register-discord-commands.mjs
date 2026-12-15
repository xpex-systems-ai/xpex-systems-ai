// Run only by the authorized app owner, with secrets supplied locally or by a reviewed runner.
const app='1582202229429895293';
const token=process.env.DISCORD_BOT_TOKEN;
const guild='1582129403381547113';
const expectedGuildName='Servidor de Xpex systems ai-Agen';
if(!token) throw Error('Set DISCORD_BOT_TOKEN securely in the authorized runner.');
if(process.env.DISCORD_GUILD_ID && process.env.DISCORD_GUILD_ID!==guild) throw Error('Guild is not authorized for this pilot.');
const identity=await fetch('https://discord.com/api/v10/oauth2/applications/@me',{headers:{Authorization:'Bot '+token}});
if(!identity.ok) throw Error('Discord application identity check failed: HTTP '+identity.status);
const identityData=await identity.json();
if(identityData.id!==app) throw Error('Bot credential does not match the institutional application.');
const expectedEndpoint='https://xpex-systems-nw9yq4quy-xpex-neural.vercel.app/api/discord';
console.log('Interaction endpoint matches expected:',identityData.interactions_endpoint_url===expectedEndpoint);
if(identityData.interactions_endpoint_url!==expectedEndpoint) throw Error('Endpoint mismatch. No command writes attempted.');

// Verify access to the exact authorized guild before attempting any writes.
const auth={Authorization:'Bot '+token};
const guildProbe=await fetch('https://discord.com/api/v10/guilds/'+guild,{headers:auth});
const guildBody=await guildProbe.json().catch(()=>({}));
console.log('Authorized guild access:',guildProbe.status,'Discord code:',typeof guildBody.code==='number'?guildBody.code:'none');
if(!guildProbe.ok || guildBody.id!==guild || guildBody.name!==expectedGuildName){
  const memberships=await fetch('https://discord.com/api/v10/users/@me/guilds?limit=200',{headers:auth});
  const data=await memberships.json().catch(()=>null);
  if(memberships.ok && Array.isArray(data)) {
    console.log('Visible guild count:',data.length,'Target listed:',data.some(x=>x.id===guild));
    // Exact server name confirmed by the operator's installation screenshot; do not disclose other guilds.
    const matches=data.filter(x=>x.name===expectedGuildName && typeof x.id==='string' && /^\d{17,20}$/.test(x.id));
    if(matches.length===1) console.log('Institutional guild candidate ID (read-only; confirm before registration):',matches[0].id);
    else console.log('Institutional guild exact-name match:',matches.length);
  }
  else console.log('Guild membership lookup HTTP:',memberships.status);
  throw Error('Guild preflight failed. Confirm server ID and installation; no command writes attempted.');
}
const commandsProbe=await fetch('https://discord.com/api/v10/applications/'+app+'/guilds/'+guild+'/commands',{headers:auth});
const commandsBody=await commandsProbe.json().catch(()=>null);
console.log('Guild command read access:',commandsProbe.status,'Discord code:',typeof commandsBody?.code==='number'?commandsBody.code:'none');
if(!commandsProbe.ok || !Array.isArray(commandsBody)) throw Error('Command access preflight failed. No writes attempted.');
// Never advertise user input until the configured public endpoint reports support.
const capability=await fetch(expectedEndpoint,{redirect:'error',signal:AbortSignal.timeout(10000)});
const capabilityBody=await capability.json().catch(()=>null);
if(!capability.ok||capabilityBody?.applicationId!==app||capabilityBody?.localSyntaxPreview!==true||capabilityBody?.maxJsonCharacters!==2000||capabilityBody?.paymentEnabled!==false) throw Error('Public endpoint has not been homologated for JSON input. Existing commands unchanged.');
const commands=[
{name:'validate',description:'Validate sample JSON syntax or run a synthetic rehearsal',type:1,options:[{name:'json',description:'Non-sensitive sample JSON (max 2000 characters)',type:3,required:false,min_length:1,max_length:2000},{name:'scenario',description:'Choose synthetic sample',type:3,required:false,choices:[{name:'Valid JSON',value:'valid'},{name:'Invalid syntax',value:'syntax'},{name:'Missing id',value:'missing'}]}]},
{name:'marketplace',description:'Discover XPeX products and their current maturity',type:1},
{name:'pilot',description:'Find the contact for a non-billing pilot',type:1}
];
for(const command of commands){
  const r=await fetch('https://discord.com/api/v10/applications/'+app+'/guilds/'+guild+'/commands',{method:'POST',headers:{Authorization:'Bot '+token,'Content-Type':'application/json'},body:JSON.stringify(command)});
  if(!r.ok){const e=await r.json().catch(()=>({}));throw Error('Command registration failed for '+command.name+': HTTP '+r.status+' Discord code '+(typeof e.code==='number'?e.code:'unknown'));}
  const result=await r.json();console.log('Registered',result.name,result.id);
}

const check=await fetch('https://discord.com/api/v10/applications/'+app+'/guilds/'+guild+'/commands',{headers:{Authorization:'Bot '+token}});
if(!check.ok) throw Error('Command verification failed: HTTP '+check.status);
const registered=await check.json();
for(const command of commands){if(!registered.some(x=>x.name===command.name&&x.type===command.type)) throw Error('Command missing: '+command.name);}
const validation=registered.find(x=>x.name==='validate'&&x.type===1);
if(!validation?.options?.some(x=>x.name==='json'&&x.type===3&&x.max_length===2000)) throw Error('JSON option was not verified.');
console.log('Verified /validate JSON input option and 2000-character limit via Discord API.');
console.log('Verified 3/3 guild commands via Discord API.');
