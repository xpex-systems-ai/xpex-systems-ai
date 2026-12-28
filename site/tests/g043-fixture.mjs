// Synthetic token-shaped fixture only. Hosted signature validation is NOT simulated as proof.
export const fakeAccessToken=(scope='preview',exp=Math.floor(Date.now()/1000)+3600)=>
  Buffer.from(JSON.stringify({alg:'ES256',typ:'JWT'})).toString('base64url')+'.'+
  Buffer.from(JSON.stringify({role:'gx_quota_'+scope,iss:'https://fixture.supabase.co/auth/v1',aud:'authenticated',iat:Math.floor(Date.now()/1000),exp})).toString('base64url')+'.fixture';
export const fixtureKey='sb_publishable_synthetic_fixture';
