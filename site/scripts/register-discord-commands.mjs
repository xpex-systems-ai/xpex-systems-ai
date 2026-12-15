// Run only by the authorized app owner, with secrets supplied locally or by a reviewed runner.
const app='1582202229429895293';
const token=process.env.DISCORD_BOT_TOKEN;
const guild=process.env.DISCORD_GUILD_ID;
if(!token || !/^\d{17,20}$/.test(guild||'')) throw Error('Set DISCORD_BOT_TOKEN and DISCORD_GUILD_ID securely.');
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
