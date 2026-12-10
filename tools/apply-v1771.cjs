const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';let c=fs.readFileSync(file,'utf8');
const skins=[['ghost','Призрачный'],['ice','Ледяной'],['magma','Вулканический'],['storm','Грозовой'],['cosmic','Космический'],['coral','Коралловый'],['bone','Костяной'],['pirate','Пиратский'],['lunar','Лунный'],['gold','Золотой']].map(([k,n])=>['whale:'+k,n]);
function replace(a,b,n=1){assert.equal(c.split(a).length-1,n,'Anchor mismatch: '+a);c=c.split(a).join(b);}
replace('<!--wk-ver:10.12.2026 · 1770-->','<!--wk-ver:10.12.2026 · 1771-->\n<!-- v1771: ten whale cosmetics, unchanged salvage and water placement. -->');
replace('  function shpPetSkinFamily1768(sp)','  var SHP_WHALESKINS1771='+JSON.stringify(skins)+';\n  function shpPetSkinFamily1768(sp)');
replace("sp==='fox'?SHP_FOXSKINS1769:[];","sp==='fox'?SHP_FOXSKINS1769:sp==='whale'?SHP_WHALESKINS1771:[];");
replace("SHP_FOXSKINS1769.some(function(q){return q[0]===id;})?'fox':'';","SHP_FOXSKINS1769.some(function(q){return q[0]===id;})?'fox':SHP_WHALESKINS1771.some(function(q){return q[0]===id;})?'whale':'';");
replace('concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767,SHP_MONKEYSKINS1768,SHP_FOXSKINS1769)','concat(SHP_RATSKINS1766,SHP_PARROTSKINS1767,SHP_MONKEYSKINS1768,SHP_FOXSKINS1769,SHP_WHALESKINS1771)');
replace('/^(rat|parrot|monkey|fox):/','/^(rat|parrot|monkey|fox|whale):/');
replace("sp==='fox'?'fox:red':'monkey:brown'","sp==='fox'?'fox:red':sp==='whale'?'whale:blue':'monkey:brown'");
replace("sp==='fox'?'лис':'обезьян'","sp==='fox'?'лис':sp==='whale'?'китов':'обезьян'",2);
replace("sp==='fox'?'лису':'обезьяну'","sp==='fox'?'лису':sp==='whale'?'кита':'обезьяну'");
replace("+shpPetSkinsGroup1766(st,sh,cur,'fox');","+shpPetSkinsGroup1766(st,sh,cur,'fox')+shpPetSkinsGroup1766(st,sh,cur,'whale');");
let checked=0;for(const [,attrs,body] of c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
const a=c.indexOf('  var SHP_PETR ='),b=c.indexOf('  function shpPetMap',a),s0=c.indexOf('  var SHP_PETART886 ='),s1=c.indexOf('  var shpUid =',s0);
const ctx={esc:String,fmtB:String,shpLazyArt1109:x=>x,track:()=>{},txToast:()=>{},window:{confirm:()=>true},shpPetNm:()=>'',shpF:String};vm.createContext(ctx);vm.runInContext(c.slice(a,b)+c.slice(s0,s1),ctx);
for(const sp of ['cat','rat','parrot','monkey','snow','fox','whale'])assert.equal(ctx.shpPetSkinList1766(sp).length,10);
const ps=ctx.SHP_PETS.filter(p=>p.sp==='whale');assert.equal(ps.length,4);assert.deepEqual(Array.from(ps,p=>ctx.shpPetV(p)),[10,10,16,24]);const original=JSON.stringify(ps);
const sh={pets:{'whale:blue':{nm:'Test'},'whale:royal':{},'cat:ginger':{}}},st={belli:1500,spent:0};const click=(key,id)=>ctx.shpPetSkinClick1765('shipcrewskin1765',{getAttribute:k=>k==='data-k'?key:id},st,sh,()=>{},()=>{},null,()=>{});
click('whale:blue','whale:cosmic');assert.equal(st.belli,0);assert.equal(st.spent,1500);assert.equal(sh.pets['whale:blue'].nm,'Test');click('whale:royal','whale:cosmic');assert.equal(st.spent,1500);const p=ctx.shpPetSkinVisual1765(sh,ps[3]);assert.equal(p.r,'e');assert.equal(ctx.shpPetV(p),24);assert.equal(ctx.shpPetDsId(p),'petw');assert.ok(ctx.shpPetMiniRaw1109(p).includes('assets/webp/pets/skins/whale/cosmic.webp'));assert.ok(ctx.shpPetDraw(p,{T:{H:34,id:'boat'},L:200,vx:0,vw:360,bx:240,wl:160,Hh:260},{},false).includes('assets/webp/pets/skins/whale/cosmic.webp'));click('cat:ginger','whale:cosmic');assert.equal(sh.pets['cat:ginger'].skin1765,undefined);click('whale:royal','');assert.equal(sh.pets['whale:royal'].skin1765,undefined);assert.equal(st.spent,1500);assert.equal(JSON.stringify(ps),original);
for(const [id] of skins){const p=ctx.shpPetSkinArt1765(id);assert.equal(p,'assets/webp/pets/skins/whale/'+id.split(':')[1]+'.webp');const bytes=fs.readFileSync(p);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}
const markup=ctx.shpPetSkinsHTML1765(st,sh,'whale:blue');assert.ok(markup.includes('Скины китов'));assert.ok(markup.includes('Космический'));assert.ok(markup.includes('Скины лис'));assert.ok(ctx.shpPetSkinsGroup1766(st,{pets:{}},'','whale').includes('Сначала найди кита'));
fs.writeFileSync(file,c,'utf8');console.log('PASS '+checked+' inline scripts; 10 whale skins, 4 whale pets, unchanged salvage and water placement, species isolation, shared ownership, free switching, UI.');
