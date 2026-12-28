import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import enterprise from '../api/mcp/enterprise.js';
import gx from '../api/mcp/gx.js';
import rest from '../api/agent-api.js';
import {readEcosystem} from '../api/ecosystem.js';
import {discoveryManifest} from '../src/data/enterprise-router.js';

async function post(handler,body) {
  const out = {};
  await handler({method:'POST',body},{
    setHeader(){}, status(n){out.status=n;return this;}, json(value){out.body=value;}
  });
  return out;
}
const call=(handler,name,args)=>post(handler,{jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}});

test('Enterprise requires the advertised need and enforces the company limit',async()=>{
  for (const args of [{},{need:'agents',company_type:'a'.repeat(301)},{need:['agents']},{need:'agents',other:true}]) {
    const r=await call(enterprise,'xpex_enterprise_match_need',args);
    assert.equal(r.body.error?.code,-32602);
  }
});
test('GX respects integer bounds before searching',async()=>{
  for (const limit of [1.5,11,'2']) {
    const r=await call(gx,'xpex_gx_search_evidence',{query:'systems',limit});
    assert.equal(r.body.error?.code,-32602);
  }
});
test('null initialization parameters return a protocol error',async()=>{
  for (const handler of [gx,enterprise]) {
    const r=await post(handler,{id:2,jsonrpc:'2.0',method:'initialize',params:null});
    assert.equal(r.body.error?.code,-32602);
  }
});
test('upstream diagnostics stay private',async t=>{
  t.mock.method(globalThis,'fetch',async()=>{throw new Error('fixture-internal-detail');});
  const r=await call(gx,'xpex_gx_get_recent_changes',{});
  assert.equal(r.body.result.isError,true);
  assert.equal(JSON.stringify(r.body).includes('fixture-internal-detail'),false);
});
test('zero score yields no offer or pilot',async()=>{
  const need='zzfixtureunrelatedzz';
  const r=await post(rest,{need});
  assert.equal(r.body.matches.length,0);
  assert.equal(r.body.best_match,null);
  assert.equal((await post(rest,{action:'pilot',need})).status,404);
});
test('REST rejects non-string discovery inputs',async()=>{
  assert.equal((await post(rest,{need:['agents']})).status,400);
});
test('catalog rejects non-scalar identifiers and misleading content types',async()=>{
  for (const [serviceId,type] of [[['gxeon_json_validate_v1'],'application/json'],['gxeon_json_validate_v1','application/jsonp']]) {
    const services=[{serviceId,status:'AVAILABLE',unit:'payload',unitPriceCredits:1}];
    const result=await readEcosystem({now:1000,fetcher:async()=>new Response(JSON.stringify({services}),{headers:{'Content-Type':type}})});
    assert.equal(result.modules.services.status,'UNAVAILABLE');
  }
});
test('public agent endpoints and machine assets agree across the catalog',async()=>{
  const read=async path=>JSON.parse(await readFile(new URL('../public/'+path,import.meta.url)));
  const {assets}=await read('data/enterprise-agent-catalog-v1.json');
  const {endpoints}=await read('.well-known/xpex-agent-api.json');
  assert.equal(new Set(assets.map(x=>x.id)).size,assets.length);
  for(const key of ['rest','mcp']) assert.equal(endpoints[key],discoveryManifest().endpoints[key]);
  const r=await call(enterprise,'xpex_enterprise_get_agent_assets',{});
  const machine=assets.filter(x=>x.endpoint||x.rest);
  assert.equal(r.body.result.structuredContent.assets.length,machine.length);
  for(const entry of machine) {
    const match=r.body.result.structuredContent.assets.find(x=>x.name===entry.name);
    assert.equal(match.endpoint,entry.endpoint||entry.rest);
    assert.equal(match.mcp,entry.mcp);
    assert.equal(match.state,entry.status);
    assert.equal(new URL(match.endpoint).protocol,'https:');
  }
});
