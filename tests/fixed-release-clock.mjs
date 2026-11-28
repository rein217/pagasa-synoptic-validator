// Existing regression fixtures use October 2026 dates and finite history retention.
// Apply only to test processes, never to the deployed validator.
const OriginalDate=Date;
const now=OriginalDate.parse('2026-10-13T04:06:00Z');
globalThis.Date=class extends OriginalDate{constructor(...args){super(...(args.length?args:[now]));}static now(){return now;}};
// The suites also create VM browser contexts; use the same clock there.
const vm=(await import('node:vm')).default;
const originalRun=vm.runInContext;
vm.runInContext=function(code,context,...options){if(!Object.hasOwn(context,'Date'))context.Date=globalThis.Date;return originalRun.call(this,code,context,...options);};
