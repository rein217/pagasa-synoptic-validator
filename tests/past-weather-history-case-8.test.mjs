import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../dist/js/ruleset-config.js',import.meta.url),'utf8')+'\n'+fs.readFileSync(new URL('../dist/js/ruleset.js',import.meta.url),'utf8')+'\nglobalThis.run=SynopRuleset.validate;',ctx);
const base='SMPH20 RPLC 250000 AAXX 25001 98327 11456 83401 10277 20251 39921 40094 52003 60144 76001 83570 33312 20249 55020 56990 58004 70141 83620 88360 555 20020 =TEST';
const input=ww=>base.replace('76001',ww);
const when=Date.parse('2026-11-25T00:00:00Z');
const prev={time:Date.parse('2026-11-24T21:00:00Z'),group:'79581',ww:95,w1:8,w2:1};
const history=(extras={})=>({p3:1009.1,p24:1009.0,rainOccurred:true,rain6:{tenths:20,trace:false},rain24:{tenths:141,trace:false},currentTime:when,savedWeatherObservations:[],...extras});
const finding=(r,title)=>r.issues.find(x=>x.title===title);
const good=ctx.run(input('76098'),history({savedWeatherObservations:[prev]}));
assert.ok(!finding(good,'Past weather conflicts with saved observations'),'98 must accept thunderstorm and showers history');
assert.ok(!finding(good,'Past-weather indicators out of order'),'98 ordering valid');
assert.ok(!finding(good,'Rainfall and past weather need verification'),'no duplicate warning when W codes support rain');
// Three known phenomena: thunderstorms (9), showers (8) and rain (6).
// W1W2=98 is sufficient; the third, lower-ranked 6 must not be required.
const rainAndStorm=ctx.run(input('76098'),history({savedWeatherObservations:[prev,{time:when-3600000,group:'76000',ww:60,w1:0,w2:0}]}));
assert.ok(!finding(rainAndStorm,'Past weather conflicts with saved observations'),'W=98 correctly covers the two highest known categories, without requiring rain=6 as a third code');
const bad=ctx.run(input('76001'),history({savedWeatherObservations:[prev]}));
assert.equal(finding(bad,'Past weather conflicts with saved observations')?.severity,'error');
assert.match(finding(bad,'Past weather conflicts with saved observations').suggestion,/98/);
assert.equal(finding(bad,'Past-weather indicators out of order')?.severity,'error');
// A single saved rain observation establishes rain, but does not prove showers.
const rainOnly=ctx.run(input('76000'),history({savedWeatherObservations:[{time:prev.time,group:'76000',ww:60,w1:0,w2:0}]}));
assert.equal(finding(rainOnly,'Past weather conflicts with saved observations')?.severity,'error');
assert.ok(!/showers/.test(finding(rainOnly,'Past weather conflicts with saved observations').detail));
const unknownWeather=ctx.run(input('76000'),history({savedWeatherObservations:[]}));
assert.equal(finding(unknownWeather,'Rainfall and past weather need verification')?.severity,'warning');
assert.ok(!finding(unknownWeather,'Past weather conflicts with saved observations'));
const noRainEvidence=ctx.run(input('70300'),{p3:1009.1,p24:1009.0,currentTime:when,savedWeatherObservations:[],rainOccurred:false});
assert.ok(!finding(noRainEvidence,'Past weather conflicts with saved observations'));
assert.equal(finding(noRainEvidence,'Rainfall and past weather need verification')?.severity,'warning'); // code itself records wet rainfall
// 3-hour intermediate report: previous observation at start cannot prove a phenomenon inside window.
const intermediate='SIPH20 RPLC 240900 AAXX 24091 98327 21456 83401 10277 20251 39918 40091 57004 70000 83570 333 20249 55020 56990 69947 83620 88360 =TEST';
const intermediateHist={currentTime:Date.parse('2026-11-24T09:00:00Z'),rainOccurred:true,rain3:{tenths:4,trace:false},savedWeatherObservations:[{time:Date.parse('2026-11-24T06:00:00Z'),group:'79581',ww:95,w1:8,w2:1}]};
const inter=ctx.run(intermediate,intermediateHist);
assert.ok(!finding(inter,'Past weather conflicts with saved observations'),'window start previous ww cannot prove current past weather');
// If current report has a positive 6-h group and checkbox is off, still warn.
const codedWet=ctx.run(input('76000'),{currentTime:when,savedWeatherObservations:[],rainOccurred:false});
assert.equal(finding(codedWet,'Rainfall and past weather need verification')?.severity,'warning');
console.log('Case 8 past-weather/rainfall history assertions passed');
