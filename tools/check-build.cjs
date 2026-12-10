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
const path=/^\.\/assets\/js\/v(\d+)\/wk-encyclopedia1116\.js(?:\?v=(\d+))?$/.exec(mod.attrs.src);
assert.ok(path,'Versioned encyclopedia path');
const expected=path[1];
assert.equal(mod.attrs['data-wk-static-js'],expected);
assert.equal(mod.attrs['data-wk-encyclopedia-build'],expected);
if(path[2])assert.equal(path[2],expected);
const js=fs.readFileSync(mod.attrs.src.split('?')[0],'utf8');
const stamps=[...js.matchAll(/window\.__wkEncyclopediaBuild\s*=\s*["'](\d+)["']\s*;/g)];
assert.equal(stamps.length,1,'Unique internal encyclopedia build stamp');
assert.equal(stamps[0][1],expected,'Internal build matches HTML and path');
assert.match(js,/const WIKI_VERSION = String\(window\.__wkSiteVersion \|\| ""\)/);
assert.equal(deck.attrs['data-wk-deck-build'],'inline');
assert.ok(!deck.attrs.src);
const node=attrs=>({getAttribute:k=>attrs[k]??null,hasAttribute:k=>Object.hasOwn(attrs,k)});
function run(actual,actualDeck,version=page[0][1]){
  const window={__wkSiteVersion:page[0][1],__wkEncyclopediaBuild:actual,__wkDeckBuild:actualDeck};
  const document={getElementById:id=>id==='wk-encyclopedia1116'?node(mod.attrs):id==='wk-deck-timeline'?node(deck.attrs):null};
  vm.runInNewContext(guard.body,{window,document,WIKI_VERSION:version});
  return window.__wkBuildState1747();
}
const valid=run(expected,page[0][2]);
assert.equal(valid.wrongModule,false);
assert.equal(valid.wrongDeck,false);
assert.equal(run('0',page[0][2]).wrongModule,true);
assert.equal(run(expected,'0').wrongDeck,true);
assert.equal(run(expected,page[0][2],'wrong').wrongModule,true);
console.log('Build guard OK: site '+page[0][2]+', encyclopedia '+expected);
