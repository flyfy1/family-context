import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('./analytics.js',import.meta.url),'utf8');
test('reports only public route names and ignores private parameters',()=>{
 const location={hostname:'family.integ.life',hash:'#/feed?member=private-canary'};
 const handlers={},scripts=[];
 const window={history:{pushState(){},replaceState(){}},addEventListener(n,f){handlers[n]=f;}};window.top=window.self=window;
 const document={createElement(){return {};},head:{append(s){scripts.push(s);}}};
 const context=vm.createContext({window,location,document});vm.runInContext(source,context);vm.runInContext(source,context);
 location.hash='#/space';handlers.hashchange();handlers.hashchange();
 const commands=window.dataLayer.map(c=>Array.from(c));
 assert.equal(scripts.length,1);assert.equal(commands.filter(c=>c[1]==='page_view').length,2);
 assert.ok(!JSON.stringify(commands).includes('private-canary'));
 assert.ok(JSON.stringify(commands).includes('https://family.integ.life/space'));
 // Also reports to the shared integ.life rollup property: one config each, every view sent to both.
 assert.deepEqual(Array.from(commands.filter(c=>c[0]==='config'),c=>c[1]),['G-1BT6RCD1CZ','G-S3SWEL5RC8']);
 for(const view of commands.filter(c=>c[1]==='page_view')) assert.deepEqual(Array.from(view[2].send_to),['G-1BT6RCD1CZ','G-S3SWEL5RC8']);
 assert.ok(scripts[0].src.endsWith('G-1BT6RCD1CZ'));
});
test('self-hosted copies do not initialize Google',()=>{vm.runInNewContext(source,{location:{hostname:'localhost'}});});
