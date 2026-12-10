const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';let c=fs.readFileSync(file,'utf8');
const skins=[['ghost','Призрачная'],['pirate','Пиратская'],['bone','Костяная'],['heaven','Небесная'],['snow','Снежная'],['wood','Древесная'],['crystal','Кристальная'],['magma','Магмовая'],['smoke','Дымная'],['astral','Астральная']];
function replace(a,b,n=1){assert.equal(c.split(a).length-1,n,'Anchor mismatch: '+a);c=c.split(a).join(b);}
replace('<!--wk-ver:10.12.2026 · 1767-->','<!--wk-ver:10.12.2026 · 1768-->\n<!-- v1768: ten monkey skins, snow macaque grouped with monkeys while retaining its distinct bonus and unlock. -->');
replace('  var SHP_PETSKINPRICE1765=1500,SHP_PETSKINTARGET1765={};','  var SHP_MONKEYSKINS1768='+JSON.stringify(skins.map(([k,n])=>['monkey:'+k,n]))+';\n  function shpPetSkinFamily1768(sp){return sp===\'snow\'?\'monkey\':sp;}\n  var SHP_PETSKINPRICE1765=1500,SHP_PETSKINTARGET1765={};');
replace("sp==='parrot'?SHP_PARROTSKINS1767:[];","sp==='parrot'?SHP_PARROTSKINS1767:shpPetSkinFamily1768(sp)==='monkey'?SHP_MONKEYSKINS1768:[];");
replace("SHP_PARROTSKINS1767.some(function(q){return q[0]===id;})?'parrot':'';","SHP_PARROTSKINS1767.some(function(q){return q[0]===id;})?'parrot':SHP_MONKEYSKINS1768.some(function(q){return q[0]===id;})?'monkey':'';");
replace('SHP_PETSKINS1765.concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767).find','SHP_PETSKINS1765.concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767,SHP_MONKEYSKINS1768).find');
replace('p.sp===shpPetSkinSpecies1766(id)','shpPetSkinFamily1768(p.sp)===shpPetSkinSpecies1766(id)',2);
replace("id.replace(/^(rat|parrot):/,'')","id.replace(/^(rat|parrot|monkey):/,'')");
replace('return p.sp===sp;','return shpPetSkinFamily1768(p.sp)===sp;',2);
replace("sp==='rat'?'rat:gray':'parrot:red'","sp==='rat'?'rat:gray':sp==='parrot'?'parrot:red':'monkey:brown'");
replace("sp==='rat'?'крыс':'попугаев'","sp==='rat'?'крыс':sp==='parrot'?'попугаев':'обезьян'",2);
replace("sp==='rat'?'крысу':'попугая'","sp==='rat'?'крысу':sp==='parrot'?'попугая':'обезьяну'");
replace("shpPetSkinsGroup1766(st,sh,cur,'parrot');}","shpPetSkinsGroup1766(st,sh,cur,'parrot')+shpPetSkinsGroup1766(st,sh,cur,'monkey');}");
replace('SHP_PETSKINTARGET1765[p.sp]=key','SHP_PETSKINTARGET1765[shpPetSkinFamily1768(p.sp)]=key',2);
replace('shpPetSkinSpecies1766(id)!==p.sp','shpPetSkinSpecies1766(id)!==shpPetSkinFamily1768(p.sp)');
replace('var rows = Object.keys(SHP_PETSP).map(function (sp) {','var rows = Object.keys(SHP_PETSP).filter(function(sp){return sp!==\'snow\';}).map(function (sp) {');
replace('SHP_PETS.filter(function (p) { return p.sp === sp; }).map(function (p) {','SHP_PETS.filter(function (p) { return shpPetSkinFamily1768(p.sp) === sp; }).map(function (p) {');
replace("var own = !!(sh.pets && sh.pets[p.k]), on = cur === p.k, elsewhere", "var petSpecies = SHP_PETSP[p.sp];\n        var own = !!(sh.pets && sh.pets[p.k]), on = cur === p.k, elsewhere");
replace('Sx.t(v)', 'petSpecies.t(v)',2);
// Verify full inline script syntax and exact cosmetic functions.
let checked=0;for(const [,attrs,body] of c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
const a=c.indexOf('  var SHP_PETR ='),b=c.indexOf('  function shpPetMap',a),s0=c.indexOf('  var SHP_PETSKINS1765='),s1=c.indexOf('  function shpPetBody(',s0);
const ctx={esc:String,fmtB:String,shpPetMini:p=>p.art1765||p.k,track:()=>{},txToast:()=>{},window:{confirm:()=>true},shpPetNm:()=>''};vm.createContext(ctx);vm.runInContext(c.slice(a,b)+c.slice(s0,s1),ctx);
for(const sp of ['cat','rat','parrot','monkey','snow'])assert.equal(ctx.shpPetSkinList1766(sp).length,10);
const ps=ctx.SHP_PETS.filter(p=>ctx.shpPetSkinFamily1768(p.sp)==='monkey');assert.equal(ps.length,5);assert.equal(ps[4].k,'snow:onsen');assert.equal(ps[4].sp,'snow');assert.equal(ps[4].u,1);assert.equal(ctx.shpPetV(ps[4]),14);assert.equal(ctx.SHP_PETSP.snow.fx,'nw');assert.equal(ctx.shpPetV(ps[0]),25);
const sh={pets:{'monkey:brown':{nm:'Test'},'snow:onsen':{},'cat:ginger':{}}},st={belli:1500,spent:0};const click=(key,id)=>ctx.shpPetSkinClick1765('shipcrewskin1765',{getAttribute:k=>k==='data-k'?key:id},st,sh,()=>{},()=>{},null,()=>{});
click('monkey:brown','monkey:smoke');assert.equal(st.belli,0);assert.equal(st.spent,1500);assert.equal(sh.pets['monkey:brown'].nm,'Test');click('snow:onsen','monkey:smoke');assert.equal(st.spent,1500);assert.equal(ctx.shpPetSkinId1765(sh,'snow:onsen'),'monkey:smoke');assert.equal(ctx.shpPetSkinVisual1765(sh,ps[4]).sp,'snow');click('cat:ginger','monkey:smoke');assert.equal(sh.pets['cat:ginger'].skin1765,undefined);click('snow:onsen','');assert.equal(sh.pets['snow:onsen'].skin1765,undefined);assert.equal(st.spent,1500);
for(const [k] of skins){const p=ctx.shpPetSkinArt1765('monkey:'+k);assert.equal(p,'assets/webp/pets/skins/monkey/'+k+'.webp');const bytes=fs.readFileSync(p);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
const markup=ctx.shpPetSkinsHTML1765(st,sh,'snow:onsen');assert.ok(markup.includes('Скины обезьян'));assert.ok(markup.includes('Дымная'));assert.ok(markup.includes('Скины попугаев'));assert.ok(markup.includes('Снежная макака'));
fs.writeFileSync(file,c,'utf8');console.log('PASS '+checked+' inline scripts; 10 monkey skins, 5 pets, snow distinct bonus, species isolation, free switching, shared ownership, UI.');
