'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html','utf8');
const page = [...html.matchAll(/<!--wk-ver:(\d{2}\.\d{2}\.\d{4} · (\d+))-->/g)];
assert.equal(page.length,1,'Unique site version');
function script(id) {
  const tags = [...html.matchAll(/<script\b([^>]*?)>/gi)].filter(x=>new RegExp('\\bid="'+id+'"').test(x[1]));
  assert.equal(tags.length,1,'Unique script: '+id);
  const attrs = Object.fromEntries([...tags[0][1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));
  const start=tags[0].index+tags[0][0].length;
  return {attrs,body:html.slice(start,html.indexOf('</script>',start))};
}
const mod=script('wk-encyclopedia1116'),deck=script('wk-deck-timeline'),guard=script('wk-build-guard1747');
const expected=page[0][2];
assert.equal(mod.attrs['data-wk-encyclopedia-build'],'inline');
assert.ok(!mod.attrs.src);
assert.ok(!/assets\/js\/v\d+\/wk-encyclopedia1116\.js/.test(html),'No external encyclopedia reference');
const js=mod.body;
assert.match(js,/w\.__wkEncyclopediaBuild=v\[1\]/);
assert.match(js,/wkElderEarlyPhoto1781/);
new vm.Script(js,{filename:'inline-encyclopedia.js'});
new vm.Script(deck.body,{filename:'inline-deck.js'});
assert.match(js,/const WIKI_VERSION = String\(window\.__wkSiteVersion \|\| ""\)/);
assert.equal(deck.attrs['data-wk-deck-build'],'inline');
assert.ok(!deck.attrs.src);
const node=attrs=>({getAttribute:k=>attrs[k]??null,hasAttribute:k=>Object.hasOwn(attrs,k)});
function run(actual,actualDeck,version=page[0][1],extra={}){
  const window={__wkSiteVersion:page[0][1],__wkEncyclopediaBuild:actual,__wkDeckBuild:actualDeck,...extra};
  const document={getElementById:id=>id==='wk-encyclopedia1116'?node(mod.attrs):id==='wk-deck-timeline'?node(deck.attrs):null};
  vm.runInNewContext(guard.body,{window,document,WIKI_VERSION:version});
  return window.__wkBuildState1747();
}
const valid=run(expected,page[0][2]);
assert.equal(run('',page[0][2]).wrongModule,true);
assert.equal(deck.attrs['data-wk-deck-lazy'],'1872');assert.equal(deck.attrs.type,'text/plain');
assert.equal(run(expected,'').wrongDeck,false);assert.equal(run(expected,'').deckPending,true); // v1872: deferred start
assert.equal(run(expected,'',page[0][1],{__wkDeckLazyFailed1872:true}).wrongDeck,true);
const lazy1872=script('wk-deck-lazy1872');new vm.Script(lazy1872.body,{filename:'deck-lazy.js'});assert.match(lazy1872.body,/wiki:cloud-ready/);
assert.equal(valid.wrongModule,false);
assert.equal(valid.wrongDeck,false);
assert.equal(run('0',page[0][2]).wrongModule,true);
assert.equal(run(expected,'0').wrongDeck,true);
assert.equal(run(expected,page[0][2],'wrong').wrongModule,true);
console.log('Build guard OK: site '+page[0][2]+', encyclopedia '+expected);

// v1784: migrated classic scripts must remain in the atomic document.
const inline1784 = ["story-useful-cabin-card-view-logic", "cabin-new-experience-logic", "useful-article-images-and-view-fix-script", "cabin-progress-dashboard-feature", "wiki-collection-arc-statistics", "wiki-cabin-redesign-script", "wiki-story-tools-script", "wiki-editor-tools-script"];
for (const id of inline1784) {
  const part = script(id);
  assert.ok(!part.attrs.src && !part.attrs["data-wk-static-js"], "External runtime: "+id);
  assert.equal(part.attrs["data-wk-inline-js"], "1784");
  assert.ok(part.body.trim(), "Empty inline script: "+id);
  new vm.Script(part.body,{filename:id+".js"});
}
console.log("Inline UI scripts OK: "+inline1784.length);

// v1785: preserve atomic cloud loader and migrated UI.
const inline1785 = ["story-article-photo-support", "cabin-storyline-vertical-timeline", "wiki-character-article-plus", "wiki-cabin-compact-script", "wiki-cabin-storyline-compact-script", "wiki-cabin-extra-tabs", "wiki-editor-plus", "wiki-editor-comfort", "wiki-editor-fill"];
for(const id of inline1785){const part=script(id);assert.ok(!part.attrs.src&&!part.attrs["data-wk-static-js"]);assert.equal(part.attrs["data-wk-inline-js"],"1785");assert.ok(part.body.trim());new vm.Script(part.body,{filename:id+".js"});}

const cloud1785=script('wiki-cloud-module');
assert.equal(cloud1785.attrs['data-wk-inline-js'],'1785');
assert.equal(cloud1785.attrs['data-wk-cloud-validation'],'1759');
assert.ok(!cloud1785.attrs.src&&!cloud1785.attrs['data-wk-static-js']);
assert.ok(!html.includes('assets/js/v1602/wiki-cloud-module.js'));
new vm.Script(cloud1785.body,{filename:'cloud-loader.js'});
const embedded1785=cloud1785.body.match(/var source=("(?:\\.|[^"\\])*");/);
assert.ok(embedded1785,'Embedded cloud source');
const source1785=JSON.parse(embedded1785[1]);
let hash1785=2166136261;
for(let i=0;i<source1785.length;i++)hash1785=Math.imul(hash1785^source1785.charCodeAt(i),16777619)>>>0;
assert.equal(source1785.length,315711); // v2060: viewer edits articles; v1841: viewer role (v1837: deckCollections)
assert.equal(hash1785,0x1c14242c);
new vm.Script(source1785,{filename:'cloud-source.js'});
assert.ok(cloud1785.body.includes('cloud-module-source-mismatch'));
assert.ok(cloud1785.body.includes('cloud-module-guard-mismatch'));
assert.ok(cloud1785.body.includes('cloud-module-execution-failed'));
assert.ok(cloud1785.body.includes('w.__wkStale=true'));
assert.ok(source1785.includes("if(!force&&!islandChangesValid1413(cur,sl0))throw new Error('invalid-island-state1413');"));
// Execute loader with fake document: verify exact patched runtime and fail-closed on corruption.
function loadCloud(body){
  let inserted=null;
  const window={};
  const document={readyState:'loading',addEventListener(){},createElement(){return {};}};
  document.currentScript={parentNode:{insertBefore(node){inserted=node.textContent;window.__wkCloudRuntime1759=1;window.__wkDeckCloud={};}}};
  vm.runInNewContext(body,{window,document,console:{error(){}}});
  return {window,inserted};
}
const good1785=loadCloud(cloud1785.body);
assert.equal(good1785.window.__wkCloudRuntime1759,1);
assert.ok(!good1785.window.__wkStale);
new vm.Script(good1785.inserted,{filename:'patched-cloud.js'});
const bad1785=loadCloud(cloud1785.body.replace(embedded1785[1],JSON.stringify(source1785+'x')));
assert.equal(bad1785.inserted,null);
assert.equal(bad1785.window.__wkStale,true);
assert.match(bad1785.window.__wkCloudPatch1759Error,/source-mismatch/);
console.log('Atomic cloud: source hash, patched syntax and fail-closed tamper test OK; UI scripts: '+inline1785.length);

// v1786: atomic settings and visual effects.
const inline1786 = ["wiki-tilt", "wiki-card-fx", "wiki-medal-fx", "wiki-gyro", "wiki-settings", "wiki-title-font", "wiki-title-style-v1-js", "wiki-card-style-v1-js", "wiki-fx-groups", "wiki-bolt-v1-js", "wiki-fx-v5-js"];
for(const id of inline1786){const part=script(id);assert.ok(!part.attrs.src&&!part.attrs["data-wk-static-js"]);assert.equal(part.attrs["data-wk-inline-js"],"1786");assert.ok(part.body.trim());new vm.Script(part.body,{filename:id+".js"});}
console.log("Inline settings and effects: "+inline1786.length);

// v1787: Friends tops and atomic navigation.
const inline1787=["wk-profile-js", "wk-mobile-live1236", "wk-panorama1300"];
for(const id of inline1787){const part=script(id);assert.equal(part.attrs["data-wk-inline-js"],"1787");assert.ok(!part.attrs.src);new vm.Script(part.body,{filename:id+".js"});}
assert.match(script("wiki-cabin-extra-tabs").body,/data-top-person1787/);
assert.doesNotMatch(script("wiki-cabin-extra-tabs").body,/key: 'tops', icon:/);
assert.match(deck.body,/__wkRenderFriendTops1787/);
console.log("Friends tops navigation: inline syntax and route checks OK");

// v1788: final pack layout only; preserve reward handling.
const fit1788=script('wk-pack-fit1788-js');
new vm.Script(fit1788.body,{filename:'pack-fit1788.js'});
assert.match(html,/id="wk-pack-fit1788"/);
const formula1788=fit1788.body.match(/function bestWidth\(n,w,h\)\{[\s\S]*?return Math.max\(32,best\);\s*\}/)[0];
const width1788=vm.runInNewContext('('+formula1788+')');
for(const [n,w,h] of [[7,1700,730],[7,1256,650],[7,366,650],[7,296,425],[12,366,650],[7,810,235]]){
 const size=width1788(n,w,h), cols=Math.floor((w+8)/(size+8)), rows=Math.ceil(n/cols);
 assert.ok(size>32 && rows*(size*4.3/3+59)+(rows-1)*8<=h+1,JSON.stringify({n,w,h,size,rows}));
}
console.log('Final pack fitting geometry OK');

// v1790: verify actual progress scope and fail-closed draw pool.
const scope1790=js.slice(js.indexOf('window.__wkWithRealDeckProgress1790='),js.indexOf('    const curSP='));
const ctx1790={window:{},wkHistoricalMoment1560:{chapter:500},spoilerAuditMode:true,wkExamMoment1561:{actual:999},spoilerProgress:{chapter:10,episode:20}};
vm.runInNewContext(scope1790,ctx1790);
const old1790=ctx1790.wkHistoricalMoment1560, exam1790=ctx1790.wkExamMoment1561;
ctx1790.window.__wkWithRealDeckProgress1790(()=>{assert.equal(ctx1790.wkHistoricalMoment1560,ctx1790.spoilerProgress);assert.equal(ctx1790.spoilerAuditMode,false);assert.equal(ctx1790.wkExamMoment1561,null);});
assert.throws(()=>ctx1790.window.__wkWithRealDeckProgress1790(()=>{throw Error('test');}));
assert.equal(ctx1790.wkHistoricalMoment1560,old1790);assert.equal(ctx1790.spoilerAuditMode,true);assert.equal(ctx1790.wkExamMoment1561,exam1790);
const pool1790=deck.body.slice(deck.body.indexOf('  function packPool1196('),deck.body.indexOf('  function drawPack('));
const filter1790=vm.runInNewContext(pool1790+';packPool1196',{RORD:['legendary','epic','rare','common']});
const sample1790=[{key:'safe',r:'common',dropBlocked1790:false},{key:'future',r:'legendary',dropBlocked1790:true},{key:'unknown',r:'rare'},{key:'owned-locked',r:'rare',sp:1,dropBlocked1790:false}];
assert.equal(JSON.stringify(filter1790(sample1790,{}).map(k=>k.key)),JSON.stringify(['safe']));
assert.match(deck.body,/k\.dropBlocked1790=!packEligible1790\(k\)/);
console.log('Card drops: real progress scope, restoration and fail-closed pool OK');
