import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx={console};ctx.window=ctx;vm.createContext(ctx);
for(const name of ['ruleset-config.js','ruleset.js']) {
  vm.runInContext(fs.readFileSync(new URL('../dist/js/'+name,import.meta.url),'utf8'),ctx);
}
const code='SMPH20 RP// 190000 AAXX 19001 98329 11575 30403 10293 20230 30076 40162 53022 69904 72161 82530 33311 20253 55081 56990 59005 79999 82620 = DMT';
const validate=ctx.SynopRuleset.validate;
const withIndicators=validate(code,{});
const plain=validate(code.replace('33311','333'),{});
const falsePositives=['Duplicate dew-point or humidity group','Duplicate station-pressure group','Duplicate pressure-tendency group','Duplicate present/past-weather group'];
for(const title of falsePositives){
  assert.ok(!withIndicators.issues.some(i=>i.title===title),`33311 must not create ${title}`);
}
assert.equal(withIndicators.p.has333,true);
assert.equal(withIndicators.p.sec1.at(-1),'82530');
assert.equal(withIndicators.p.sec3[0],'20253');
assert.equal(withIndicators.p.sec3.at(-1),'82620');
assert.equal(withIndicators.p.sec3.length,6);
assert.deepEqual(Array.from(withIndicators.p.sec1),Array.from(plain.p.sec1));
assert.deepEqual(Array.from(withIndicators.p.sec3),Array.from(plain.p.sec3));
assert.deepEqual(withIndicators.issues.map(i=>[i.severity,i.title]),plain.issues.map(i=>[i.severity,i.title]),'Both valid section markers should yield identical validation findings');
for(const marker of ['33300','33311','33319','33399']){
  const p=validate(code.replace('33311',marker),{}).p;
  assert.equal(p.has333,true,`${marker} should be recognized`);
  assert.equal(p.sec3[0],'20253');
}
for(const marker of ['3331','333111','333AB']){
  const p=validate(code.replace('33311',marker),{}).p;
  assert.equal(p.has333,false,`${marker} is not a supported section delimiter`);
}
assert.ok(withIndicators.issues.some(i=>i.title==='Originator format'),'unrelated header warnings should remain');
console.log('Section 3 333/333i7i8 checks passed');
// The regional indicator checks are independent from the header parser.
const missingCloud=validate(code.replace('33311','33312'),{});
assert.ok(missingCloud.issues.some(i=>i.title==='i8 reportable-cloud count mismatch'), 'i8=2 requires two 8NsChshs groups');
assert.ok(!withIndicators.issues.some(i=>i.title==='i8 reportable-cloud count mismatch'), 'one cloud group agrees with i8=1');
const zeroRain=validate(code.replace('69904','60004').replace('79999','70000'),{});
assert.ok(zeroRain.issues.some(i=>i.title==='i7 rainfall occurrence conflicts with dry 24-hour report'),'i7=1 must not agree with encoded zero rainfall');
const missingRain=validate(code.replace('69904','6////').replace('79999','7////'),{});
assert.ok(missingRain.issues.some(i=>i.title==='i7 24-hour rainfall needs confirmation'),'unavailable rainfall evidence must warn, not be treated as dry');
const plainDry=validate(code.replace('33311','333').replace('69904','60004').replace('79999','70000'),{});
assert.ok(!plainDry.issues.some(i=>i.title.startsWith('i7 ')||i.title.startsWith('i8 ')), 'plain 333 must not force indicator checks');
console.log('Section 3 indicator semantics tests passed');
