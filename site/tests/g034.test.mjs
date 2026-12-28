import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {clientAddress} from '../src/gx-identity.js';

test('Vite lockfile and installed package exclude the affected 7.x versions (GHSA-p4f5-76q4-ffq7)', async()=>{
  const read = async p => JSON.parse(await readFile(new URL(p,import.meta.url)));
  const manifest=await read('../package.json');
  const lock=await read('../package-lock.json');
  const installed=await read('../node_modules/vite/package.json');
  assert.equal(manifest.devDependencies.vite,'7.3.8');
  assert.equal(lock.packages[''].devDependencies.vite,'7.3.8');
  assert.equal(lock.packages['node_modules/vite'].version,'7.3.8');
  assert.equal(installed.version,'7.3.8');
  assert.match(lock.packages['node_modules/vite'].integrity,/^sha512-/);
});

test('seeded identity mutation fuzz: reject malformed values and preserve IPv4-mapped equivalence',()=>{
  const original={VERCEL:process.env.VERCEL,VERCEL_ENV:process.env.VERCEL_ENV};
  delete process.env.VERCEL; delete process.env.VERCEL_ENV;
  let state=0x144;
  const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state>>>24;};
  try {
    for(let i=0;i<1024;i++){
      const bytes=[rand(),rand(),rand(),rand()];
      const ip=bytes.join('.');
      assert.equal(clientAddress({socket:{remoteAddress:ip}}),ip);
      assert.equal(clientAddress({socket:{remoteAddress:'::ffff:'+ip}}),ip);
      for(const bad of [ip+'!',ip+',192.0.2.1',ip+'\n',ip+':443',' '+ip,[ip],null]){
        assert.equal(clientAddress({socket:{remoteAddress:bad}}),null);
      }
    }
  } finally {
    for(const [k,v] of Object.entries(original)) v===undefined?delete process.env[k]:process.env[k]=v;
  }
});
