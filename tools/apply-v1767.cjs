const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict');
const file=process.argv[2]||'index.html'; let c=fs.readFileSync(file,'utf8');
const skins=[['ghost','Призрачный'],['bone','Костяной'],['pirate','Пиратский'],['mechanical','Механический'],['fire','Огненный'],['ice','Ледяной'],['heaven','Небесный'],['wood','Древесный'],['coral','Коралловый'],['astral','Астральный']];
function replace(a,b,n=1){if(c.split(a).length-1!==n)throw Error('Anchor mismatch: '+a);c=c.split(a).join(b);}
replace('<!--wk-ver:10.12.2026 · 1766-->','<!--wk-ver:10.12.2026 · 1767-->\n<!-- v1767: ten right-facing parrot skins, shared species-safe cosmetics. -->');
replace('  var SHP_PETSKINPRICE1765=1500,SHP_PETSKINTARGET1765={};','  var SHP_PARROTSKINS1767='+JSON.stringify(skins.map(([k,n])=>['parrot:'+k,n]))+';\n  var SHP_PETSKINPRICE1765=1500,SHP_PETSKINTARGET1765={};');
replace("sp==='rat'?SHP_RATSKINS1766:[];","sp==='rat'?SHP_RATSKINS1766:sp==='parrot'?SHP_PARROTSKINS1767:[];");
replace("SHP_RATSKINS1766.some(function(q){return q[0]===id;})?'rat':'';","SHP_RATSKINS1766.some(function(q){return q[0]===id;})?'rat':SHP_PARROTSKINS1767.some(function(q){return q[0]===id;})?'parrot':'';");
replace('SHP_PETSKINS1765.concat(SHP_RATSKINS1766).find','SHP_PETSKINS1765.concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767).find');
replace("id.replace(/^rat:/,'')","id.replace(/^(rat|parrot):/,'')");
replace("shpPetGet(sp==='cat'?'cat:ginger':'rat:gray')","shpPetGet(sp==='cat'?'cat:ginger':sp==='rat'?'rat:gray':'parrot:red')");
replace("(sp==='cat'?'котов':'крыс')","(sp==='cat'?'котов':sp==='rat'?'крыс':'попугаев')",2);
replace("(sp==='cat'?'кота':'крысу')","(sp==='cat'?'кота':sp==='rat'?'крысу':'попугая')");
replace("shpPetSkinsGroup1766(st,sh,cur,'rat');}","shpPetSkinsGroup1766(st,sh,cur,'rat')+shpPetSkinsGroup1766(st,sh,cur,'parrot');}");
// Test the exact modified cosmetic module, not a reimplementation.
const start=c.indexOf('  var SHP_PETSKINS1765='),end=c.indexOf('  function shpPetBody(',start);assert.ok(start>=0&&end>start);
const pets=[{k:'parrot:red',sp:'parrot',n:'Красный ара',r:'c',P:{}},{k:'parrot:blue',sp:'parrot',n:'Синий ара',r:'r',P:{}},{k:'cat:ginger',sp:'cat',n:'Кот',P:{}},{k:'rat:gray',sp:'rat',n:'Крыса',P:{}}];
const sandbox={shpPetGet:k=>pets.find(p=>p.k===k),shpPetHave:sh=>pets.filter(p=>sh.pets[p.k]),shpPetNm:()=>'',esc:String,fmtB:String,shpPetMini:p=>p.art1765||p.k,track:()=>{},txToast:()=>{},window:{confirm:()=>true}};
vm.createContext(sandbox); new vm.Script(c.slice(start,end),{filename:'pet-skins-v1767.js'}).runInContext(sandbox);
for(const sp of ['cat','rat','parrot'])assert.equal(sandbox.shpPetSkinList1766(sp).length,10);
assert.equal(sandbox.shpPetSkinSpecies1766('parrot:ghost'),'parrot');assert.equal(sandbox.shpPetSkinSpecies1766('rat:ghost'),'rat');
for(const [k] of skins){const p=sandbox.shpPetSkinArt1765('parrot:'+k);assert.equal(p,'assets/webp/pets/skins/parrot/'+k+'.webp');const bytes=fs.readFileSync(p);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
const sh={pets:{'parrot:red':{},'parrot:blue':{},'cat:ginger':{},'rat:gray':{}}},st={belli:1500,spent:0};
const click=(key,id)=>sandbox.shpPetSkinClick1765('shipcrewskin1765',{getAttribute:k=>k==='data-k'?key:id},st,sh,()=>{},()=>{},null,()=>{});
click('parrot:red','parrot:ghost');assert.equal(st.belli,0);assert.equal(st.spent,1500);assert.equal(sandbox.shpPetSkinId1765(sh,'parrot:red'),'parrot:ghost');
click('parrot:blue','parrot:ghost');assert.equal(st.spent,1500);assert.equal(sandbox.shpPetSkinId1765(sh,'parrot:blue'),'parrot:ghost');
assert.equal(sandbox.shpPetSkinVisual1765(sh,pets[1]).r,'r');assert.equal(sandbox.shpPetSkinVisual1765(sh,pets[1]).n,'Синий ара');
click('cat:ginger','parrot:ghost');assert.equal(sh.pets['cat:ginger'].skin1765,undefined);click('parrot:red','parrot:fire');assert.equal(sh.pets['parrot:red'].skin1765,'parrot:ghost');
click('parrot:red','');assert.equal(sh.pets['parrot:red'].skin1765,undefined);assert.equal(st.spent,1500);
const markup=sandbox.shpPetSkinsHTML1765(st,sh,'parrot:blue');assert.ok(markup.includes('Скины попугаев'));assert.ok(markup.includes('Астральный'));assert.ok(markup.includes('Скины котов'));assert.ok(markup.includes('Скины крыс'));
const scripts=[...c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];let checked=0;for(const [,attrs,body] of scripts){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
assert.ok(checked>0);fs.writeFileSync(file,c,'utf8');console.log('PASS: '+checked+' inline scripts; 10 parrot paths; price, shared ownership, free switching, species, rarity/name, UI.');
