const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const file='index.html';let s=fs.readFileSync(file,'utf8');
function rep(a,b){assert.equal(s.split(a).length,2,'Anchor mismatch: '+a);s=s.replace(a,()=>b);}
rep('<!--wk-ver:10.12.2026 · 1776-->','<!--wk-ver:10.12.2026 · 1777-->\n<!-- v1777: artifact museum only; filter catalog and counters by completed bases. -->');
rep('var bases=sh&&sh.base||{};return Object.keys(SHP_MUSEUM_NAMES1447).map(function(id)','var bases=sh&&shpBases(sh)||{};return Object.keys(SHP_MUSEUM_NAMES1447).filter(function(id){return sh&&shpBaseLv(sh,id)>=1;}).map(function(id)');
rep('Все острова · коллекции и бонусы','Открытые базы · коллекции и бонусы');
rep('var rows=shpMuseumModel1447(sh),current=rows.some','var rows=shpMuseumModel1447(sh);if(!rows.length)return;var current=rows.some');
rep('+shpExpProgressHTML1409(b,id)+shpArtHTML1441(b,id);','+shpExpProgressHTML1409(b,id);');
let checked=0;for(const [,attrs,body] of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
assert(checked>0);
const model=s.match(/function shpMuseumModel1447\(sh\)\{[^\n]+\}/)[0];
const button=s.match(/function shpMuseumButton1447\(sh,id\)\{[^\n]+\}/)[0];
const ctx={SHP_MUSEUM_NAMES1447:{grand:'Литл Гарден',gl_drum:'Драм',newworld:'Алабаста',gl_sky:'Скайпия'},shpBases:sh=>sh.base,shpBaseLv:(sh,id)=>sh.base[id]?.lv||0,shpArtCatalog1441:()=>Array(5).fill(0),shpArtInventory1441:b=>({unique:b?.found||0}),shpMuseumComplete1447:()=>false};
vm.createContext(ctx);vm.runInContext(model+'\n'+button,ctx);
for(const [bases,expected,total] of [[{},[],0],[{grand:{lv:1,found:2},gl_drum:{lv:0}},['grand'],5],[{grand:{lv:1,found:2},gl_drum:{lv:2,found:1}},['grand','gl_drum'],10]]){
const sh={base:bases};assert.deepEqual(Array.from(ctx.shpMuseumModel1447(sh),x=>x.id),expected);assert(ctx.shpMuseumButton1447(sh,'grand').includes('/ '+total+' ›'));}
fs.writeFileSync(file,s);console.log('Validated '+checked+' inline scripts and museum visibility.');
