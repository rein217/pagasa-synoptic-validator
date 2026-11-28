import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
for(const name of ['ruleset-config.js','ruleset.js'])vm.runInContext(fs.readFileSync(new URL('../dist/js/'+name,import.meta.url),'utf8'),ctx);
const check=ctx.SynopRuleset.validate;
const base='SMPH20 RPLC 150000 AAXX 15001 98327 11456 81805 10277 20251 39917 40090 53013 60034 70362 84931 333 20249 55020 56900 59008 82710 555 20005=';
const rain24={rain24:{tenths:34,trace:false}};
const wet24=(code=base,h=rain24)=>check(code,h).issues;
const has=(issues,title,sev)=>issues.some(i=>i.title===title&&(!sev||i.severity===sev));
// October correction-fragment reconstructions; use full SYNOP codes, not isolated groups.
const missingR24=base.replace(' 555',' 555');
const headerR24=base.replace(' 333 ',' 33311 ').replace(' 82710',' 82710');
const missingSix=base.replace(' 20005=','=');
// Cases expected after implementation; baseline first run should FAIL these assertions.
assert.ok(has(wet24(missingR24),'Section 3 exact 24-hour rainfall group missing','error'),'October omission 1: missing 7R24...');
assert.ok(has(wet24(headerR24),'Section 3 exact 24-hour rainfall group missing','error'),'October omission 2: missing 7R24... with 333i7i8');
assert.ok(has(check(missingSix,{rain6:{tenths:5,trace:false}}).issues,'Section 5 six-hour rainfall group missing','error'),'October omission 3: missing 2RRRR');
console.log('rainfall omission regression passed');

// Valid coding, boundaries and rain states: avoid treating unknown as zero.
const addR24=code=>code.replace(' 82710',' 70034 82710');
const positive=addR24(base);
assert.ok(!has(wet24(positive),'Section 3 exact 24-hour rainfall group missing'));
const zero=base.replace(' 82710',' 70000 82710').replace(' 20005=',' 20000=');
assert.ok(!has(check(zero,{rain24:{tenths:0,trace:false},rain6:{tenths:0,trace:false}}).issues,'Section 3 exact 24-hour rainfall group missing'));
assert.ok(!has(check(zero,{rain24:{tenths:0,trace:false},rain6:{tenths:0,trace:false}}).issues,'Section 5 six-hour rainfall group missing'));
const trace=base.replace(' 82710',' 79999 82710').replace(' 20005=',' 29999=');
assert.ok(!has(check(trace,{rain24:{trace:true,tenths:null},rain6:{trace:true,tenths:null}}).issues,'Section 3 exact 24-hour rainfall group missing'));
assert.ok(!has(check(trace,{rain24:{trace:true,tenths:null},rain6:{trace:true,tenths:null}}).issues,'Section 5 six-hour rainfall group missing'));
assert.ok(has(check(base,{rain24:{trace:true,tenths:null}}).issues,'Section 3 exact 24-hour rainfall group missing','error'));
assert.ok(has(check(missingSix,{rain6:{trace:true,tenths:null}}).issues,'Section 5 six-hour rainfall group missing','error'));
const dry=base.replace(' 11456',' 31456').replace(' 60034','').replace(' 20005=','=');
for(const item of [check(dry,{}),check(missingSix,{})]){
  assert.ok(!has(item.issues,'Section 5 six-hour rainfall group missing'),'dry/unknown is not positive rain');
  assert.ok(!has(item.issues,'Section 3 exact 24-hour rainfall group missing'),'dry/unknown is not positive rain');
}
const anchorR24=wet24(missingR24).find(i=>i.title==='Section 3 exact 24-hour rainfall group missing');
assert.equal(anchorR24.insertBefore,'82710');
assert.match(anchorR24.suggestion,/7R24R24R24R24/);
const anchorSix=check(missingSix,{rain6:{tenths:5,trace:false}}).issues.find(i=>i.title==='Section 5 six-hour rainfall group missing');
assert.equal(anchorSix.insertAfter,'555');
assert.match(anchorSix.suggestion,/2RRRR/);
const missingNational=check(missingSix.replace(' 555=','='),{rain6:{tenths:5,trace:false}}).issues.find(i=>i.title==='Section 5 six-hour rainfall group missing');
assert.ok(missingNational?.suggestion.includes('555'));
const masked=check(base.replace(' 82710',' 7//// 82710').replace(' 20005=',' 2////='),{rain24:{tenths:34,trace:false},rain6:{tenths:5,trace:false}});
assert.ok(has(masked.issues,'Section 3 exact 24-hour rainfall group missing'));
assert.ok(has(masked.issues,'Section 5 six-hour rainfall group missing'));
const app=fs.readFileSync(new URL('../dist/js/app.js',import.meta.url),'utf8');
assert.match(app,/issue\.insertBefore\|\|issue\.insertAfter/);
assert.match(app,/if\(period&&!period\.invalid&&!h\.rain6\)h\.rain6=period/);
console.log('Zero, Trace, dry, unknown, masked codes and insertion targets passed');
const saved24=check(base,{savedWet24:true});
assert.ok(has(saved24.issues,'Section 3 exact 24-hour rainfall group needs confirmation','warning'));
const saved6=check(missingSix,{savedWet6:true});
assert.ok(has(saved6.issues,'Section 5 six-hour rainfall group needs confirmation','warning'));
console.log('Nonexact saved wet evidence yields targeted warnings');
