import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync, sign} from 'node:crypto';
import {createHandler} from '../api/discord.js';

const {privateKey,publicKey}=generateKeyPairSync('ed25519');
const appId='123456789012345678';
const now=1700000000000;
const key=publicKey.export({format:'der',type:'spki'}).subarray(-32).toString('hex');
const handler=createHandler({appId,publicKey:key,now:()=>now});
const timestamp=String(now/1000);
function request(payload,{ts=timestamp,bodyOverride,signatureOverride}={}){
  const body=JSON.stringify(payload);
  const signature=sign(null,Buffer.from(ts+body),privateKey).toString('hex');
  return new Request('https://example.test/api/discord',{method:'POST',headers:{'x-signature-timestamp':ts,'x-signature-ed25519':signatureOverride??signature,'content-type':'application/json'},body:bodyOverride??body});
}
test('signed Discord PING responds with PONG',async()=>{
  const response=await handler(request({type:1,application_id:appId}));
  assert.equal(response.status,200);assert.deepEqual(await response.json(),{type:1});
});
test('invalid, unsigned, changed or stale signatures fail closed',async()=>{
  const p={type:1,application_id:appId};
  for(const r of [request(p,{signatureOverride:'0'.repeat(128)}),request(p,{bodyOverride:JSON.stringify({...p,type:2})}),request(p,{ts:String(now/1000-301)}),new Request('https://example.test/api/discord',{method:'POST',body:'{}'})])assert.equal((await handler(r)).status,401);
  assert.equal((await handler(request({...p,application_id:'wrong'}))).status,401);
});
test('commands respond privately, avoid mentions, and never represent payment',async()=>{
  for(const [scenario,valid] of [['valid',true],['syntax',false],['missing',false]]){
    const response=await handler(request({type:2,application_id:appId,data:{name:'validate',options:[{name:'scenario',value:scenario}]}}));
    const j=await response.json();assert.equal(j.type,4);assert.equal(j.data.flags,64);assert.deepEqual(j.data.allowed_mentions,{parse:[]});assert.ok(j.data.content.includes('Valid: '+valid));assert.match(j.data.content,/No payment/);
  }
  for(const [name,expected] of [['marketplace',/No active paid offer/],['pilot',/No reservation or purchase/]]){
    const j=await (await handler(request({type:2,application_id:appId,data:{name}}))).json();assert.match(j.data.content,expected);
  }
});
test('oversized request rejected and GET reports non-financial preview',async()=>{
  assert.equal((await handler(request({type:1,application_id:appId,padding:'x'.repeat(65536)}))).status,413);
  const j=await (await handler(new Request('https://example.test/api/discord'))).json();assert.equal(j.paymentEnabled,false);
});

test('user-supplied JSON is checked privately without echoing or claiming paid/schema execution',async()=>{
  const run=async(options)=>(await handler(request({type:2,application_id:appId,data:{name:'validate',options}}))).json();
  const input='{"id":"private-sample-123"}';
  for(const [value,expected] of [[input,'syntax: VALID'],['{"id":}','syntax: INVALID'],['null','syntax: VALID'],['[1,2]','syntax: VALID']]){
    const j=await run([{name:'json',value}]);
    assert.equal(j.data.flags,64);
    assert.ok(j.data.content.includes(expected));
    assert.match(j.data.content,/No payment/);
    assert.match(j.data.content,/no schema validation/i);
    assert.ok(!j.data.content.includes('private-sample-123'));
  }
  for(const value of ['', 'x'.repeat(2001), 123]){
    const j=await run([{name:'json',value}]);
    assert.match(j.data.content,/2000 characters/);
  }
  const j=await run([{name:'json',value:'{}'},{name:'scenario',value:'valid'}]);
  assert.match(j.data.content,/not both/);
});
