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
 const context=vm.createContext({window,location,document,URL,URLSearchParams});vm.runInContext(source,context);vm.runInContext(source,context);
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
// Traffic-source attribution (2026-12-08): external referrer origin on the first view only, utm tags kept.
test('first view carries the Google origin and utm tags; later views and same-host referrers are empty',()=>{
 const location={hostname:'family.integ.life',search:'?utm_source=sitecheck&utm_medium=test&foo=bar',hash:'#/feed'};
 const handlers={};
 const window={history:{pushState(){},replaceState(){}},addEventListener(n,f){handlers[n]=f;}};window.top=window.self=window;
 const document={referrer:'https://www.google.com/search?q=x',createElement(){return {};},head:{append(){}}};
 vm.runInNewContext(source,{window,location,document,URL,URLSearchParams});
 location.hash='#/space';handlers.hashchange();
 const commands=window.dataLayer.map(c=>Array.from(c));
 const views=Array.from(commands.filter(c=>c[1]==='page_view'),c=>c[2]);
 assert.deepEqual(views.map(v=>v.page_referrer),['https://www.google.com/','']);
 assert.deepEqual(views.map(v=>v.page_location),['https://family.integ.life/feed?utm_source=sitecheck&utm_medium=test','https://family.integ.life/space?utm_source=sitecheck&utm_medium=test']);
 assert.ok(!JSON.stringify(commands).includes('foo'));
 const same={hostname:'family.integ.life',search:'',hash:'#/'};
 const w2={history:{pushState(){},replaceState(){}},addEventListener(){}};w2.top=w2.self=w2;
 vm.runInNewContext(source,{window:w2,location:same,document:{referrer:'https://family.integ.life/#/feed',createElement(){return {};},head:{append(){}}},URL,URLSearchParams});
 assert.equal(w2.dataLayer.map(c=>Array.from(c)).find(c=>c[1]==='page_view')[2].page_referrer,'');
});
