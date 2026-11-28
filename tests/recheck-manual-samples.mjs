import fs from 'node:fs'; import vm from 'node:vm';
const content=fs.readFileSync(new URL('../MANUAL_TEST_CHECKLIST.md',import.meta.url),'utf8');
const ctx={console};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../dist/js/ruleset-config.js',import.meta.url),'utf8')+'\n'+fs.readFileSync(new URL('../dist/js/ruleset.js',import.meta.url),'utf8')+'\nglobalThis.check=SynopRuleset.validate;',ctx);
const all=[...content.matchAll(/\*\*((?:BASE|CLD|STR|SEC)-\d+)\s+—[^\n]*\*\*\s*\n+```text\s*\n([\s\S]*?)```/g)];
for(const [,id,input] of all){let r=ctx.check(input.trim(),{p3:null,p24:null,rainOccurred:false});console.log(id+'\t'+r.issues.filter(x=>['error','warning'].includes(x.severity)).map(x=>`${x.severity.toUpperCase()}: ${x.title}`).join(' | '));}
