import { createPublicKey, verify } from 'node:crypto';
import { rehearse } from '../src/agent-buyer-hub.js';

const APP_ID = '1582202229429895293';
const PUBLIC_KEY = '3c491796290be273a009f1ca539878b4a7d698b93d5f5fce41868d900e452ae6';
const MAX_BYTES = 65536;
const MAX_SKEW_SECONDS = 300;
const SITE = 'https://xpex-systems-ai.vercel.app';
const CONTACT = 'https://www.linkedin.com/in/ceojuniorsena';
const HEADERS = { 'Cache-Control': 'no-store' };
const json = (value, status=200) => Response.json(value, { status, headers: HEADERS });
const reply = content => json({type:4,data:{content,flags:64,allowed_mentions:{parse:[]}}});

export function createHandler({appId=APP_ID, publicKey=PUBLIC_KEY, now=()=>Date.now()}={}) {
  if (!/^[a-f0-9]{64}$/i.test(publicKey)) throw new Error('Invalid Discord public key');
  const key = createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from(publicKey,'hex')]),format:'der',type:'spki'});
  return async function fetch(request) {
    if(request.method === 'GET') return json({service:'GXEON Intelligence',applicationId:appId,mode:'preview_non_financial',commands:['validate','marketplace','pilot'],paymentEnabled:false,localSyntaxPreview:true,maxJsonCharacters:2000});
    if(request.method !== 'POST') return json({error:'METHOD_NOT_ALLOWED'},405);
    const sig = request.headers.get('x-signature-ed25519') || '';
    const ts = request.headers.get('x-signature-timestamp') || '';
    if(!/^[a-f0-9]{128}$/i.test(sig) || !/^\d{1,12}$/.test(ts) || Math.abs(now()/1000-Number(ts))>MAX_SKEW_SECONDS) return json({error:'INVALID_SIGNATURE'},401);
    if(!request.body) return json({error:'INVALID_BODY'},400);
    const length=request.headers.get('content-length');
    if(length && Number(length)>MAX_BYTES) return json({error:'PAYLOAD_TOO_LARGE'},413);
    const reader=request.body.getReader();
    const chunks=[];let size=0;
    try {
      while(true) {
        const {done,value}=await reader.read();if(done)break;
        size+=value.byteLength;
        if(size>MAX_BYTES){await reader.cancel();return json({error:'PAYLOAD_TOO_LARGE'},413);}
        chunks.push(Buffer.from(value));
      }
    } catch {return json({error:'INVALID_BODY'},400);}
    finally {reader.releaseLock();}
    const raw=Buffer.concat(chunks,size);
    if(!verify(null,Buffer.concat([Buffer.from(ts),raw]),key,Buffer.from(sig,'hex'))) return json({error:'INVALID_SIGNATURE'},401);
    let interaction;
    try {interaction=JSON.parse(raw.toString('utf8'));} catch {return json({error:'INVALID_JSON'},400);}
    if(!interaction || typeof interaction!=='object' || Array.isArray(interaction) || (interaction.application_id!==undefined && interaction.application_id!==appId)) return json({error:'INVALID_APPLICATION'},401);
    if(interaction.type===1) return json({type:1});
    if(interaction.application_id!==appId) return json({error:'INVALID_APPLICATION'},401);
    if(interaction.type!==2) return json({error:'UNSUPPORTED_INTERACTION'},400);
    switch(interaction.data?.name) {
      case 'validate': {
        const options=interaction.data?.options;
        const input=options?.find?.(x=>x?.name==='json')?.value;
        if(input!==undefined) {
          if(typeof input!=='string'||input.length===0||input.length>2000||Buffer.byteLength(input,'utf8')>8000) return reply('JSON input must contain 1–2000 characters (max 8000 bytes).');
          if(options?.some?.(x=>x?.name==='scenario')) return reply('Choose either a JSON sample or a synthetic scenario, not both.');
          // Do not echo, persist, log, or forward user input. Syntax only; never execute input.
          try { JSON.parse(input); }
          catch { return reply('GXEON JSON Validate — syntax: INVALID. Check quotes, commas and brackets. No payment; no schema validation.'); }
          return reply('GXEON JSON Validate — syntax: VALID. No payment; no schema validation. Input is not echoed or stored by this handler.');
        }
        const scenario=interaction.data?.options?.find?.(x=>x?.name==='scenario')?.value ?? 'valid';
        if(!['valid','syntax','missing'].includes(scenario)) return reply('Unknown synthetic scenario.');
        const result=rehearse(scenario);
        return reply('GXEON JSON Validate — local synthetic rehearsal (not the paid API).\nScenario: '+scenario+'\nValid: '+result.valid+'\nErrors: '+(result.errors.join(', ')||'none')+'\nNo payment, receipt or personal data.');
      }
      case 'marketplace': return reply('XPeX Systems AI | GXEON JSON Validate — preview. Commercial acceptance pending. No active paid offer through Discord.\n'+SITE);
      case 'pilot': return reply('Request a human-reviewed, non-billing pilot with synthetic examples only. No reservation or purchase. Do not share credentials or personal data.\n'+CONTACT);
      default: return reply('Unknown command. Use /validate, /marketplace or /pilot.');
    }
  };
}
export default {fetch:createHandler()};
