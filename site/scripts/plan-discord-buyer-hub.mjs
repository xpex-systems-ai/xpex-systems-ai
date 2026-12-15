// Genesis 002: offline, read-only planning. No network, credentials or mutations.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export const targetGuild = '1582129403381547113';
export const targetName = 'Servidor de Xpex systems ai-Agen';
export const blueprint = Object.freeze([
  ['START HERE', ['welcome','rules','announcements']],
  ['BUYER LAB', ['json-validate','integration-help','pilot-requests']],
  ['MARKETPLACE', ['product-catalog','api-documentation','partner-opportunities']],
  ['BUYER NETWORK', ['agent-passport','buyer-requests','partner-network']]
].map(([name,channels])=>Object.freeze({name,channels:Object.freeze(channels)})));

export function planHub(snapshot) {
  if (snapshot?.guildId !== targetGuild || snapshot?.guildName !== targetName ||
      snapshot?.complete !== true || !Array.isArray(snapshot?.channels)) {
    throw new Error('Unverified or incomplete guild snapshot; no plan');
  }
  const channels = snapshot.channels;
  const ids = new Set();
  for (const c of channels) {
    if (!c || typeof c.name !== 'string' || !/^\d{17,20}$/.test(c.id) ||
        !Number.isInteger(c.type) || ids.has(c.id) ||
        !(c.parent_id == null || /^\d{17,20}$/.test(c.parent_id))) {
      throw new Error('Malformed or duplicate channel snapshot; no plan');
    }
    ids.add(c.id);
  }
  const actions = [];
  for (const group of blueprint) {
    const categories = channels.filter(c=>c.name.toLowerCase()===group.name.toLowerCase());
    if (categories.length>1 || categories.some(c=>c.type!==4 || c.parent_id!=null)) {
      throw new Error('Ambiguous category: '+group.name);
    }
    const category = categories[0];
    actions.push({kind:category?'review-existing-category':'propose-category',name:group.name});
    for (const name of group.channels) {
      const matches = channels.filter(c=>c.name.toLowerCase()===name.toLowerCase());
      if(matches.length>1 || matches.some(c=>!category || c.parent_id!==category.id || c.type!==0)) {
        throw new Error('Channel conflict: '+name);
      }
      actions.push({kind:matches.length?'review-existing-channel':'propose-channel',category:group.name,name});
    }
  }
  return {mode:'preview-only',writesEnabled:false,paymentsEnabled:false,
    actions,blocked:['role changes','private operations channels','live provisioning',
      'buyer persistence','promotional credits','payments','automated outreach'],
    releaseGates:['verify live guild inventory and effective permissions','review channel and role diffs',
      'confirm custom JSON acceptance','independent review and explicit activation approval']};
}

export function selfTest() {
  const empty={guildId:targetGuild,guildName:targetName,complete:true,channels:[]};
  const plan=planHub(empty);
  assert.equal(plan.actions.length,16);
  assert.equal(plan.writesEnabled,false);
  assert.equal(plan.paymentsEnabled,false);
  assert.throws(()=>planHub({...empty,guildId:'000000000000000000'}));
  assert.throws(()=>planHub({...empty,complete:false}));
  const category={id:'111111111111111111',name:'START HERE',type:4,parent_id:null};
  const channel={id:'222222222222222222',name:'welcome',type:0,parent_id:category.id};
  const existing=planHub({...empty,channels:[category,channel]});
  assert.equal(existing.actions[0].kind,'review-existing-category');
  assert.equal(existing.actions[1].kind,'review-existing-channel');
  assert.throws(()=>planHub({...empty,channels:[channel]}));
  assert.throws(()=>planHub({...empty,channels:[category,category]}));
  assert.throws(()=>planHub({...empty,channels:[category,{...channel,type:2}]}));
  assert.throws(()=>planHub({...empty,channels:[category,channel,{...channel,id:'333333333333333333'}]}));
  assert.throws(()=>planHub({...empty,channels:[{...category,id:'invalid'}]}));
  assert.deepEqual(planHub(empty),plan);
  return 'Genesis 002 offline planner: assertions passed';
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) console.log(selfTest());
