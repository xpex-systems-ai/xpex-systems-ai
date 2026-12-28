import assert from 'node:assert/strict';
import fs from 'node:fs';

const radar=JSON.parse(fs.readFileSync(new URL('../public/data/global-launch-radar-v1.json', import.meta.url),'utf8'));

assert.equal(radar.schema_version,'1.0');
assert.equal(radar.snapshot_date,'2026-10-07');
assert.ok(Array.isArray(radar.priority_targets));
assert.ok(radar.priority_targets.length >= 10);

const ids=radar.priority_targets.map(x=>x.id);
assert.equal(new Set(ids).size,ids.length,'target ids must be unique');

const yc=radar.priority_targets.find(x=>x.id==='yc-w27');
assert.equal(yc.status,'OPEN');
assert.equal(yc.deadline,'2026-11-02T20:00:00-08:00');

const alchemist=radar.priority_targets.find(x=>x.id==='alchemist');
assert.equal(alchemist.status,'ROLLING');
assert.equal(alchemist.fit,'VERY_HIGH');

for(const target of radar.priority_targets){
  assert.ok(/^https:\/\//.test(target.source),target.id+' must have HTTPS official source');
  assert.ok(['P0','P1','P2'].includes(target.priority),target.id+' invalid priority');
  assert.ok(['VERY_HIGH','HIGH','MEDIUM','LOW'].includes(target.fit),target.id+' invalid fit');
}

const payload=JSON.stringify(radar).toLowerCase();
for(const forbidden of ['accepted by','partnered with','funded by y combinator','yc-backed','techstars-backed']){
  assert.equal(payload.includes(forbidden),false,'unsupported affiliation claim: '+forbidden);
}

console.log(`Global Launch Radar Validation OK — ${radar.priority_targets.length} tracked programs / ${radar.investor_watch.length} investor targets`);

const launchModule = await import('../src/global-launch.js');
assert.equal(typeof launchModule.snapshotStatus, 'function');
assert.equal(launchModule.snapshotStatus(yc, Date.parse('2026-12-28T00:00:00Z')), 'RECORDED DEADLINE PASSED');
assert.equal(launchModule.snapshotStatus(alchemist, Date.parse('2026-12-28T00:00:00Z')), 'ROLLING (SNAPSHOT — RECHECK)');
assert.equal(launchModule.snapshotStatus(yc, Date.parse('2026-10-08T00:00:00Z')), 'OPEN (SNAPSHOT — RECHECK)');
