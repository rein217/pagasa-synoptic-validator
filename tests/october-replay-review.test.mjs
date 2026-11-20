import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c={console};c.window=c;vm.createContext(c);
for(const file of ['ruleset-config.js','ruleset.js'])vm.runInContext(fs.readFileSync(new URL('../dist/js/'+file,import.meta.url),'utf8'),c);
const validate=c.SynopRuleset.validate;
const rows=JSON.parse(fs.readFileSync(new URL('../OCTOBER_FIXTURE_EXCERPTS.json',import.meta.url)));
const locate=(day,station,kind)=>rows.find(x=>x.Date===`2026-10-${day}`&&x.Station===station&&x['Report error group']===kind);
const issue=(res,title)=>res.issues.find(x=>x.title===title);
function dateTime(row){return Date.parse(`${row.Date}T${row.UTC}:00Z`)}
// Synthetic source reports, with explicit confirmed rain inputs from the corrected fragment.
for(const [day,station,kind,key,amount,title] of [
  ['02','98433','24HR RAINFALL','rain24',4,'Section 3 exact 24-hour rainfall group missing'],
  ['05','98430','24HR RAINFALL','rain24',4,'Section 3 exact 24-hour rainfall group missing'],
  ['31','98329','24HR RAINFALL','rain24',6,'Section 3 exact 24-hour rainfall group missing'],
  ['12','98433','555 RR','rain6',93,'Section 5 six-hour rainfall group missing'],
  ['30','98433','555 RR','rain6',6,'Section 5 six-hour rainfall group missing'],
]){
 const row=locate(day,station,kind);assert.ok(row?.['Synthetic original SYNOP'],`${day} fixture available`);
 const h={[key]:{tenths:amount,trace:false},currentTime:dateTime(row)};
 const detected=issue(validate(row['Synthetic original SYNOP'],h),title);
 assert.ok(detected,`${day} ${kind} should identify ${title}`);
 assert.match(detected.suggestion,/Section (3|5)|333|555/);
}
const example=locate('02','98433','24HR RAINFALL')['Synthetic original SYNOP'];
assert.ok(issue(validate(example,{rain24:{trace:true,tenths:null}}),'Section 3 exact 24-hour rainfall group missing'));
for(const value of [{rain24:{trace:false,tenths:0}},{}, {rain24:null}])assert.ok(!issue(validate(example,value),'Section 3 exact 24-hour rainfall group missing'));
assert.ok(!issue(validate(locate('12','98433','555 RR')['Synthetic original SYNOP'],{rain6:{tenths:0,trace:false}}),'Section 5 six-hour rainfall group missing'));
assert.ok(issue(validate(locate('12','98433','555 RR')['Synthetic original SYNOP'],{rain6:{trace:true,tenths:null}}),'Section 5 six-hour rainfall group missing'));
console.log('October rainfall missing-group fixtures: 5 cases, Trace, zero, unknown passed');
// Alabat 98435 compares MSLP, never station pressure. Corrected SYNOP fragments
// supply the fixture delta; they are NOT measured preceding observations.
const alabatT=locate('17','98435','PRESSURE TENDENCY');
assert.ok(alabatT);
const p3=validate(alabatT['Synthetic original SYNOP'],{currentTime:dateTime(alabatT),p3:1001.8});
const bad3=issue(p3,'5appp amount does not match pressure history');assert.ok(bad3);
assert.match(bad3.detail,/MSLP at 2026-10-17 15:00 UTC: 1001\.8 hPa/);
assert.match(p3.decoded['3-hour pressure reference'],/MSLP/);
const absent3=validate(alabatT['Synthetic original SYNOP'],{currentTime:dateTime(alabatT)});
assert.match(issue(absent3,'Previous 3-hour MSLP required').detail,/2026-10-17 15:00 UTC: NOT AVAILABLE/);
const alabat24=locate('15','98435','24HR PRESSURE');assert.ok(alabat24);
// Corrected 59014 = negative 1.4 hPa; current synthetic MSLP 1010.0 hPa.
const p24=validate(alabat24['Synthetic original SYNOP'],{currentTime:dateTime(alabat24),p24:1011.4});
const bad24=issue(p24,'24-hour pressure change mismatch');assert.ok(bad24);
assert.match(bad24.detail,/MSLP at 2026-10-14 00:00 UTC: 1011\.4 hPa/);
const missing24=validate(alabat24['Synthetic original SYNOP'],{currentTime:dateTime(alabat24)});
assert.match(issue(missing24,'24-hour MSLP required').detail,/2026-10-14 00:00 UTC: NOT AVAILABLE/);
for(const station of ['98427','98433']){
 const syn=`SMPH20 RPLC 150000 AAXX 15001 ${station} 41660 40000 10260 20240 39600 40100 53015 333 58014=`;
 const x=validate(syn,{currentTime:Date.parse('2026-10-15T00:00:00Z'),p3:961.5,p24:958.6});
 assert.match(x.decoded['3-hour pressure reference'],/station pressure at 2026-10-14 21:00 UTC/);
 assert.match(x.decoded['24-hour pressure reference'],/station pressure at 2026-10-14 00:00 UTC/);
}
console.log('Pressure references, missing-history directions and station basis passed');
// Tanay cases are reconstructed; only confirm purely structural and N-consistency checks.
const tanay66=locate('08','98433','8TH GROUP');
const x66=validate(tanay66['Synthetic original SYNOP'],{});
assert.ok(issue(x66,'Individual cloud layer exceeds total cloud cover'));
assert.match(x66.decoded['Section 3 cloud 85607'],/Ns=5.*C=6.*hshs=07.*total cloud N=4/);
const badIndicator=locate('09','98433','8TH GROUP');
assert.ok(issue(validate(badIndicator['Synthetic original SYNOP'],{}),'Reportable-cloud group has the wrong indicator'));
const validDifferent=locate('13','98433','8TH GROUP'); // two rows: 85808 vs 84808 and 83357 vs 84357
assert.ok(validDifferent);
const plausible=rows.find(x=>x.Case==='106');assert.ok(plausible);
const plausibleRes=validate(plausible['Synthetic original SYNOP'],{});
assert.match(plausibleRes.decoded['Section 3 cloud 83357'],/Ns=3.*C=3.*hshs=57/);
assert.ok(!issue(plausibleRes,'Section 3 cloud group length'));
for(const [text,title] of [
 [tanay66['Synthetic original SYNOP'].replace('85607','856071'),'Section 3 cloud group length'],
 [tanay66['Synthetic original SYNOP'].replace('333 85607','333 8560'),'Section 3 cloud group length'],
 [tanay66['Synthetic original SYNOP'].replace('333 85607','333 555 85607'),'Reportable cloud group in Section 5'],
])assert.ok(issue(validate(text,{}),title),`should detect ${title}`);
console.log('Tanay cloud group decoding, length, placement and N-consistency passed');
