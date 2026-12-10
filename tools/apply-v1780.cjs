const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file='index.html',before=fs.readFileSync(file,'utf8');let s=before;
const pairs=[
  [
    "<!--wk-ver:10.12.2026 · 1779-->",
    "<!--wk-ver:10.12.2026 · 1780-->\n<!-- v1780: eight distinct mystical artifacts, versioned excavation odds; existing collection bonuses unchanged. -->"
  ],
  [
    "[\"giant_axe\",\"ruins\",\"Рунный топор великанов\",\"legendary\",20,3]",
    "[\"giant_axe\",\"ruins\",\"Рунный топор великанов\",\"legendary\",20,3],[\"amber_egg\",\"volcano\",\"Янтарное яйцо динозавра\",\"epic\",8,4],[\"ritual_drum\",\"ruins\",\"Ритуальный барабан великанов\",\"special\",12,4]"
  ],
  [
    "[\"miner_watch\",\"mine\",\"Часы северного шахтёра\",\"legendary\",20,3]",
    "[\"miner_watch\",\"mine\",\"Часы северного шахтёра\",\"legendary\",20,3],[\"polar_elixir\",\"peaks\",\"Полярный эликсир\",\"epic\",8,4],[\"winter_censer\",\"mine\",\"Кадильник вечной зимы\",\"special\",12,4]"
  ],
  [
    "[\"pharaoh_blade\",\"tombs\",\"Клинок фараона\",\"legendary\",20,3]",
    "[\"pharaoh_blade\",\"tombs\",\"Клинок фараона\",\"legendary\",20,3],[\"eclipse_astrolabe\",\"temple\",\"Астролябия затмения\",\"epic\",8,4],[\"sun_chalice\",\"tombs\",\"Чаша жреца солнца\",\"special\",12,4]"
  ],
  [
    "[\"solar_dial\",\"skyruins\",\"Солнечный диал\",\"legendary\",20,3]",
    "[\"solar_dial\",\"skyruins\",\"Солнечный диал\",\"legendary\",20,3],[\"celestial_harp\",\"yard\",\"Небесная арфа\",\"epic\",8,4],[\"storm_sphere\",\"skyruins\",\"Сфера грозового святилища\",\"special\",12,4]"
  ],
  [
    "([1,2,3].includes(j.digOdds1755))",
    "([1,2,3,4].includes(j.digOdds1755))"
  ],
  [
    "(![1,2,3].includes(j.digOdds1755))",
    "(![1,2,3,4].includes(j.digOdds1755))"
  ],
  [
    "next.digOdds1755=3;b.dig1564=next;",
    "next.digOdds1755=4;b.dig1564=next;"
  ],
  [
    "j.digOdds1755===3?'':' Для этой ранее начатой раскопки действуют прежние шансы и каталог.'",
    "j.digOdds1755===4?'':' Для этой ранее начатой раскопки действуют прежние шансы и каталог.'"
  ]
];
const records=[["grand","giant_axe","volcano","amber_egg","Янтарное яйцо динозавра","ruins","ritual_drum","Ритуальный барабан великанов","little-garden"],["gl_drum","miner_watch","peaks","polar_elixir","Полярный эликсир","mine","winter_censer","Кадильник вечной зимы","drum"],["newworld","pharaoh_blade","temple","eclipse_astrolabe","Астролябия затмения","tombs","sun_chalice","Чаша жреца солнца","alabasta"],["gl_sky","solar_dial","yard","celestial_harp","Небесная арфа","skyruins","storm_sphere","Сфера грозового святилища","skypiea"]];
for(const [a,b] of pairs){assert.equal(s.split(a).length,2,'Anchor mismatch: '+a);s=s.replace(a,()=>b);}

let checked=0;
for(const [,attrs,body] of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
 if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;
 new vm.Script(body);checked++;
}
assert(checked>0);
const catalog=JSON.parse(s.match(/^artifacts:(\{.*\}),$/m)[1]),oldCatalog=JSON.parse(before.match(/^artifacts:(\{.*\}),$/m)[1]);
const cfg={digOdds:{common:55,rare:35,epic:65,legendary:40,special:15},oldDigOdds:{common:55,rare:25,epic:40,legendary:22,special:3}};
const ctx={SHP_DIG_ODDS1442:cfg.digOdds,SHP_DIG_OLD1755:cfg.oldDigOdds,SHP_ART1441:catalog,shpArtCatalog1441:id=>catalog[id]||[],shpDigPool1442:(id,key)=>catalog[id].filter(a=>a[1]===key),esc:String,SHP_EXP_GOAL1409:3,shpExpRoutes1402:id=>Array.from(new Set(catalog[id].map(a=>a[1])),k=>({k})),shpExpCount1409:(b,k)=>b.expProgress1409[k]||0};
vm.createContext(ctx);
for(const name of ['shpArtOdds1778','shpDigPick1442','shpArtFolder1446','shpArtImage1443','shpArtMap1441','shpArtRecord1441','shpArtInventory1441','shpArtSets1746','shpArtSetBonus1746','shpMuseumComplete1447']){
 const start=s.indexOf('  function '+name+'(');assert(start>=0,name);
 const end=s.indexOf('\n  function ',start+4),comment=s.indexOf('\n  /*',start+4);
 const stop=Math.min(...[end,comment].filter(x=>x>start));vm.runInContext(s.slice(start,stop),ctx);
}
const sets=s.match(/var SHP_ART_SETS1746=\{[\s\S]*?\n  \};/)[0];assert.equal(sets,before.match(/var SHP_ART_SETS1746=\{[\s\S]*?\n  \};/)[0]);vm.runInContext(sets,ctx);
const cloudLine=s.split('\n').find(l=>l.includes('var n=0,odds=job.digOdds1755>=1?'));assert(cloudLine);
const cloudPick=new Function('pool','cfg','job',cloudLine+'return hit||null;');
let cases=0;
for(const [id,prior,mid,k1,n1,late,k2,n2,folder] of records){
 const items=catalog[id];assert.equal(items.length,10,id);assert.deepEqual(items.filter(a=>a[5]!==4),oldCatalog[id]);
 assert.equal(new Set(items.map(a=>a[0])).size,10);
 for(const [key,odds] of [[k1,8],[k2,12]]){
  const extra=items.find(a=>a[0]===key);assert.equal(ctx.shpArtOdds1778(extra),odds);
  const path=ctx.shpArtImage1443(id,extra).match(/src="([^"]+)"/)[1];assert.equal(path,'assets/webp/artifacts/'+folder+'/'+key+'.webp');assert(fs.existsSync(path));const data=fs.readFileSync(path);assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');assert.equal(data.toString('ascii',12,16),'VP8X');assert(data[20]&16,'Alpha flag absent');
 }
 for(const key of new Set(items.map(a=>a[1]))){
  const pool=items.filter(a=>a[1]===key);assert(pool.reduce((n,a)=>n+ctx.shpArtOdds1778(a),0)<=100);const counts={};
  for(const version of [undefined,1,2,3,4])for(let roll=0;roll<100;roll++){
   const client=ctx.shpDigPick1442(id,key,roll,version),cloud=cloudPick(items,cfg,{k:key,dig1442:roll,digOdds1755:version});
   assert.equal(client?.[0],cloud?.[0]);cases++;
   if(version!==4){let n=0;const old=oldCatalog[id].filter(a=>a[1]===key&&(a.length<5||(version||0)>=(a[5]||2))).find(a=>{n+=a.length>=5?a[4]:(version>=1?cfg.digOdds:cfg.oldDigOdds)[a[3]];return roll<n;});assert.equal(client?.[0],old?.[0]);}
   if(version===4&&client)counts[client[0]]=(counts[client[0]]||0)+1;
  }
  for(const a of pool)assert.equal(counts[a[0]],ctx.shpArtOdds1778(a));
 }
 const inventory=Object.fromEntries(oldCatalog[id].map(a=>[a[0],{count:1,firstAt:1,lastAt:1}]));
 const routes=ctx.shpExpRoutes1402(id);const base={lv:5,expProgress1409:Object.fromEntries(routes.map(r=>[r.k,3])),artifacts1441:inventory};
 assert(ctx.shpMuseumComplete1447(base,id));assert.equal(ctx.shpArtInventory1441(base,id).unique,8);
 const priorBonuses=routes.map(r=>ctx.shpArtSetBonus1746(base,id,r));
 for(const key of [k1,k2])inventory[key]={count:1,firstAt:2,lastAt:2};
 assert(ctx.shpMuseumComplete1447(base,id));assert.equal(ctx.shpArtInventory1441(base,id).unique,10);
 assert.deepEqual(routes.map(r=>ctx.shpArtSetBonus1746(base,id,r)),priorBonuses);
}
assert.equal(cases,6000);
assert(s.includes('shpBaseLv(sh,id)>=1;}).map(function(id)'));
assert(!s.includes('+shpExpProgressHTML1409(b,id)+shpArtHTML1441(b,id);'));
fs.writeFileSync(file,s);console.log('Validated '+checked+' scripts, '+cases+' roll combinations, 8 transparent WebP paths, old inventories and unchanged bonus sets.');
