const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';let c=fs.readFileSync(file,'utf8');
const skins=[["fox:kitsune","Кицунэ"],["fox:ghost","Призрачная"],["fox:magma","Вулканическая"],["fox:ice","Ледяная"],["fox:forest","Лесная"],["fox:sand","Песчаная"],["fox:storm","Грозовая"],["fox:pirate","Пиратская"],["fox:heaven","Небесная"],["fox:bone","Костяная"]];
function replace(a,b,n=1){assert.equal(c.split(a).length-1,n,'Anchor mismatch: '+a);c=c.split(a).join(b);}
replace("<!--wk-ver:10.12.2026 · 1768-->","<!--wk-ver:10.12.2026 · 1769-->\n<!-- v1769: ten right-facing fox skins, shared species-safe cosmetics. -->");
replace("  function shpPetSkinFamily1768(sp)","  var SHP_FOXSKINS1769="+JSON.stringify(skins)+";\n  function shpPetSkinFamily1768(sp)");
replace("shpPetSkinFamily1768(sp)==='monkey'?SHP_MONKEYSKINS1768:[];","shpPetSkinFamily1768(sp)==='monkey'?SHP_MONKEYSKINS1768:sp==='fox'?SHP_FOXSKINS1769:[];");
replace("SHP_MONKEYSKINS1768.some(function(q){return q[0]===id;})?'monkey':'';","SHP_MONKEYSKINS1768.some(function(q){return q[0]===id;})?'monkey':SHP_FOXSKINS1769.some(function(q){return q[0]===id;})?'fox':'';");
replace("concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767,SHP_MONKEYSKINS1768)","concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767,SHP_MONKEYSKINS1768,SHP_FOXSKINS1769)");
replace("/^(rat|parrot|monkey):/","/^(rat|parrot|monkey|fox):/");
replace("sp==='parrot'?'parrot:red':'monkey:brown'","sp==='parrot'?'parrot:red':sp==='fox'?'fox:red':'monkey:brown'");
replace("sp==='parrot'?'попугаев':'обезьян'","sp==='parrot'?'попугаев':sp==='fox'?'лис':'обезьян'",2);
replace("sp==='parrot'?'попугая':'обезьяну'","sp==='parrot'?'попугая':sp==='fox'?'лису':'обезьяну'");
replace("+shpPetSkinsGroup1766(st,sh,cur,'monkey');","+shpPetSkinsGroup1766(st,sh,cur,'monkey')+shpPetSkinsGroup1766(st,sh,cur,'fox');");
let checked=0;for(const [,attrs,body] of c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
const a=c.indexOf('  var SHP_PETR ='),b=c.indexOf('  function shpPetMap',a),s0=c.indexOf('  var SHP_PETSKINS1765='),s1=c.indexOf('  function shpPetBody(',s0);
const ctx={esc:String,fmtB:String,shpPetMini:p=>p.art1765||p.k,track:()=>{},txToast:()=>{},window:{confirm:()=>true},shpPetNm:()=>''};vm.createContext(ctx);vm.runInContext(c.slice(a,b)+c.slice(s0,s1),ctx);
for(const sp of ['cat','rat','parrot','monkey','snow','fox'])assert.equal(ctx.shpPetSkinList1766(sp).length,10);
const ps=ctx.SHP_PETS.filter(p=>p.sp==='fox');assert.equal(ps.length,5);const original=JSON.stringify(ps);
const sh={pets:{'fox:red':{nm:'Test'},'fox:azure':{},'cat:ginger':{}}},st={belli:1500,spent:0};const click=(key,id)=>ctx.shpPetSkinClick1765('shipcrewskin1765',{getAttribute:k=>k==='data-k'?key:id},st,sh,()=>{},()=>{},null,()=>{});
click('fox:red','fox:kitsune');assert.equal(st.belli,0);assert.equal(st.spent,1500);assert.equal(sh.pets['fox:red'].nm,'Test');click('fox:azure','fox:kitsune');assert.equal(st.spent,1500);assert.equal(ctx.shpPetSkinId1765(sh,'fox:azure'),'fox:kitsune');assert.equal(ctx.shpPetSkinVisual1765(sh,ps[4]).sp,'fox');assert.equal(ctx.shpPetSkinVisual1765(sh,ps[4]).r,ps[4].r);assert.equal(ctx.shpPetV(ctx.shpPetSkinVisual1765(sh,ps[4])),ctx.shpPetV(ps[4]));click('cat:ginger','fox:kitsune');assert.equal(sh.pets['cat:ginger'].skin1765,undefined);click('fox:azure','');assert.equal(sh.pets['fox:azure'].skin1765,undefined);assert.equal(st.spent,1500);assert.equal(JSON.stringify(ps),original);
for(const [id] of skins){const p=ctx.shpPetSkinArt1765(id);assert.equal(p,'assets/webp/pets/skins/fox/'+id.split(':')[1]+'.webp');const bytes=fs.readFileSync(p);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
const markup=ctx.shpPetSkinsHTML1765(st,sh,'fox:red');assert.ok(markup.includes('Скины лис'));assert.ok(markup.includes('Кицунэ'));assert.ok(markup.includes('Скины обезьян'));assert.ok(markup.includes('Скины попугаев'));
fs.writeFileSync(file,c,'utf8');console.log('PASS '+checked+' inline scripts; 10 fox skins, 5 pets, unchanged bonus/rarity/name, species isolation, free switching, shared ownership, UI.');