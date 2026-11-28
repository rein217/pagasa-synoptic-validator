import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx={console}; ctx.window=ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../dist/js/ruleset-config.js',import.meta.url),'utf8')+'\n'+fs.readFileSync(new URL('../dist/js/ruleset.js',import.meta.url),'utf8')+'\nglobalThis.check=SynopRuleset.validate;',ctx);
const base='SIPH20 RPLC 241500 AAXX 24151 98327 32468';
const code=(n,nh,cloud,groups)=>`${base} ${n}3401 10270 20233 39971 40144 50007 ${cloud} 333 ${groups} =JD/AP`;
const check=x=>ctx.check(x,{p3:null,p24:null,rainOccurred:false});
const issue=(r,title)=>r.issues.find(x=>x.title===title);
const noMissingMiddle=r=>!r.issues.some(x=>/middle-cloud (layer needs review|group missing)/i.test(x.title));
// 1: height ordered 1/3/5 with CB exception; middle cannot be inferred from N-Nh alone.
for(const n of [6,8]) {
  const r=check(code(n,3,'83970','56990 81915 83620 94945'));
  assert.equal(issue(r,'Middle-cloud layer needs review')?.severity,'warning',`case 1 N=${n}`);
  assert.match(issue(r,'Middle-cloud layer needs review').detail,/requires at least 5 oktas/);
  assert.ok(!issue(r,'Reportable middle-cloud group missing'));
}
const heightOrder=check(code(6,3,'83970','56990 81710 81915 83360 94945'));
assert.ok(!issue(heightOrder,'Cloud layer does not meet the 1-3-5 amount rule'),'CB 1 after Stratus 1 must not consume second selection; middle 3 qualifies');
// 2: zero direction can mean stationary low clouds; no zero-motion conflict.
const stationary=check(code(3,3,'83507','56009 83620'));
assert.ok(!stationary.issues.some(x=>/direction conflicts with no cloud/.test(x.title)),'DL=0 is stationary/absent ambiguous');
assert.match(stationary.decoded['Cloud movement (low)'],/stationary cloud/);
// 3: N=2 is below the next (second) selection threshold of 3.
const lowTotal=check(code(2,2,'82570','56990 82620'));
assert.ok(noMissingMiddle(lowTotal),'N=2 must suppress missing-middle warning');
// 4: N=5, Nh=6 impossible, hierarchy error must appear before dependent warnings.
const hierarchy=check(code(5,6,'86570','56990 84620'));
assert.equal(hierarchy.issues[0].title,'Low-cloud cover exceeds total cloud cover');
assert.equal(hierarchy.issues[0].severity,'error');
assert.ok(!issue(hierarchy,'Middle-cloud layer needs review'),'defer upper layers while N/Nh invalid');
assert.equal(issue(hierarchy,'Nh exceeds reported low-cloud coverage')?.severity,'warning');
// 5: CL and Nh explicitly indicate low clouds but only middle cloud reported.
const missingLow=check(code(6,3,'83570','56990 83360'));
assert.equal(issue(missingLow,'Reportable low-cloud group missing')?.severity,'error');
// 6: invalid 3-group at 15 UTC must not waive station pressure.
const malformed=check(`${base} 63401 10270 20233 3971 401544 50007 83570 333 56990 83620 86360 =JD/AP`);
assert.equal(issue(malformed,'Station-pressure group missing or unusable')?.severity,'error');
assert.ok(issue(malformed,'Invalid Section 1 group format'));
assert.ok(issue(malformed,'MSLP group not found'));
// 7: bare 555 is invalid.
const empty5=check(`${base} 63401 10270 20233 39971 40144 50007 83570 333 56990 83620 86360 555 =JD/AP`);
assert.equal(issue(empty5,'Empty Section 5')?.severity,'error');
// Conservative boundaries: amount less than minimum 3 may be omitted even when middle exists.
const upperAt2=check(code(2,2,'82570','56990 82620'));
assert.ok(noMissingMiddle(upperAt2));
console.log('All seven consolidated cases passed, including CB height-order and ambiguity boundaries');
