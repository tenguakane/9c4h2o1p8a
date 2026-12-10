const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file='index.html',before=fs.readFileSync(file,'utf8');let s=before;
const pairs=[
  [
    "<!--wk-ver:10.12.2026 · 1778-->",
    "<!--wk-ver:10.12.2026 · 1779-->\n<!-- v1779: eight illustrated artifacts, optional thematic sets, backward-compatible excavation catalog. -->"
  ],
  [
    "[\"predator_fang\",\"volcano\",\"Зуб древнего хищника\",\"rare\",25]",
    "[\"predator_fang\",\"volcano\",\"Зуб древнего хищника\",\"rare\",25],[\"shaman_mask\",\"jungle\",\"Маска древнего шамана\",\"epic\",8,3],[\"giant_axe\",\"ruins\",\"Рунный топор великанов\",\"legendary\",20,3]"
  ],
  [
    "[\"glacier_heart\",\"peaks\",\"Сердце ледника\",\"rare\",25]",
    "[\"glacier_heart\",\"peaks\",\"Сердце ледника\",\"rare\",25],[\"frost_horn\",\"ice\",\"Рог вечного мороза\",\"epic\",8,3],[\"miner_watch\",\"mine\",\"Часы северного шахтёра\",\"legendary\",20,3]"
  ],
  [
    "[\"pharaoh_scarab\",\"temple\",\"Скарабей фараона\",\"rare\",25]",
    "[\"pharaoh_scarab\",\"temple\",\"Скарабей фараона\",\"rare\",25],[\"caravan_stamp\",\"oasis\",\"Печать караванщика\",\"epic\",8,3],[\"pharaoh_blade\",\"tombs\",\"Клинок фараона\",\"legendary\",20,3]"
  ],
  [
    "[\"thunder_dial\",\"yard\",\"Громовой диал\",\"rare\",25]",
    "[\"thunder_dial\",\"yard\",\"Громовой диал\",\"rare\",25],[\"winged_idol\",\"clouds\",\"Крылатый идол\",\"epic\",8,3],[\"solar_dial\",\"skyruins\",\"Солнечный диал\",\"legendary\",20,3]"
  ],
  [
    "(j.digOdds1755===1||j.digOdds1755===2)&&j.duration1755===1",
    "([1,2,3].includes(j.digOdds1755))&&j.duration1755===1"
  ],
  [
    "(x.length<5||job.digOdds1755===2)",
    "(x.length<5||(job.digOdds1755||0)>=(x[5]||2))"
  ],
  [
    "(j.digOdds1755!==1&&j.digOdds1755!==2)",
    "(![1,2,3].includes(j.digOdds1755))"
  ],
  [
    "if(a.length>=5&&version!==2)continue;",
    "if(a.length>=5&&(version||0)<(a[5]||2))continue;"
  ],
  [
    "next.digOdds1755=2;b.dig1564=next;",
    "next.digOdds1755=3;b.dig1564=next;"
  ],
  [
    "j.digOdds1755===2?'':' Для этой ранее начатой раскопки действуют прежние шансы и каталог.'",
    "j.digOdds1755===3?'':' Для этой ранее начатой раскопки действуют прежние шансы и каталог.'"
  ],
  [
    "routes:q[2],n:n,done:inv.valid&&n===q[1].length",
    "routes:q[2],optional:!!q[3],n:n,done:inv.valid&&n===q[1].length"
  ],
  [
    "shpArtSets1746(id,inv).every(function(q){return q.done;})",
    "shpArtSets1746(id,inv).filter(function(q){return !q.optional;}).every(function(q){return q.done;})"
  ],
  [
    "Дополнительная находка не обязательна для бонуса.",
    "Дополнительные находки и наборы не обязательны для основного бонуса музея."
  ],
  [
    "<header><b>'+esc(q.name)+'</b><strong>",
    "<header><b>'+esc(q.name)+(q.optional?' · дополнительный набор':'')+'</b><strong>"
  ],
  [
    "    grand:[['Доисторический лес',['fossil','amber'],['jungle']],['Наследие великанов',['obsidian','giant_compass','giant_relic'],['volcano','ruins']]],",
    "    grand:[['Доисторический лес',['fossil','amber'],['jungle']],['Наследие великанов',['obsidian','giant_compass','giant_relic'],['volcano','ruins']],[\"Обряды древних племён\",[\"shaman_mask\",\"predator_fang\",\"giant_axe\"],[\"volcano\"],true]],"
  ],
  [
    "    gl_drum:[['Тайны северного ветра',['ice_shard','snow_amulet'],['ice']],['Сокровища гор',['summit_bell','silver_lantern','winter_crown'],['peaks','mine']]],",
    "    gl_drum:[['Тайны северного ветра',['ice_shard','snow_amulet'],['ice']],['Сокровища гор',['summit_bell','silver_lantern','winter_crown'],['peaks','mine']],[\"Хранители вечной зимы\",[\"frost_horn\",\"glacier_heart\",\"miner_watch\"],[\"peaks\"],true]],"
  ],
  [
    "    newworld:[['Следы караванов',['sand_seal','oasis_vessel'],['oasis']],['Наследие пустынных царей',['sun_idol','ancient_tablet','desert_relic'],['temple','tombs']]],",
    "    newworld:[['Следы караванов',['sand_seal','oasis_vessel'],['oasis']],['Наследие пустынных царей',['sun_idol','ancient_tablet','desert_relic'],['temple','tombs']],[\"Сокровища древней династии\",[\"caravan_stamp\",\"pharaoh_scarab\",\"pharaoh_blade\"],[\"temple\"],true]],"
  ],
  [
    "    gl_sky:[['Дары облачного моря',['cloud_fragment','sky_shell'],['clouds']],['Наследие небесного города',['sky_compass','golden_feather','sky_relic'],['yard','skyruins']]]",
    "    gl_sky:[['Дары облачного моря',['cloud_fragment','sky_shell'],['clouds']],['Наследие небесного города',['sky_compass','golden_feather','sky_relic'],['yard','skyruins']],[\"Реликвии небесных жрецов\",[\"winged_idol\",\"thunder_dial\",\"solar_dial\"],[\"yard\"],true]]"
  ]
];
const records=[["grand","predator_fang","jungle","shaman_mask","Маска древнего шамана","ruins","giant_axe","Рунный топор великанов","Обряды древних племён","volcano","little-garden"],["gl_drum","glacier_heart","ice","frost_horn","Рог вечного мороза","mine","miner_watch","Часы северного шахтёра","Хранители вечной зимы","peaks","drum"],["newworld","pharaoh_scarab","oasis","caravan_stamp","Печать караванщика","tombs","pharaoh_blade","Клинок фараона","Сокровища древней династии","temple","alabasta"],["gl_sky","thunder_dial","clouds","winged_idol","Крылатый идол","skyruins","solar_dial","Солнечный диал","Реликвии небесных жрецов","yard","skypiea"]];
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
vm.runInContext(s.match(/var SHP_ART_SETS1746=\{[\s\S]*?\n  \};/)[0],ctx);
const cloudLine=s.split('\n').find(l=>l.includes('var n=0,odds=job.digOdds1755>=1?'));assert(cloudLine);
const cloudPick=new Function('pool','cfg','job',cloudLine+'return hit||null;');
let cases=0;
for(const [id,prior,early,k1,n1,late,k2,n2,set,mid,folder] of records){
 const items=catalog[id];assert.equal(items.length,8,id);assert.deepEqual(items.filter(a=>a.length<6),oldCatalog[id]);
 for(const [key,odds] of [[k1,8],[k2,20]]){
  const extra=items.find(a=>a[0]===key);assert.equal(ctx.shpArtOdds1778(extra),odds);
  const path=ctx.shpArtImage1443(id,extra).match(/src="([^"]+)"/)[1];assert.equal(path,'assets/webp/artifacts/'+folder+'/'+key+'.webp');assert(fs.existsSync(path));const data=fs.readFileSync(path);assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');
 }
 for(const key of new Set(items.map(a=>a[1]))){
  const pool=items.filter(a=>a[1]===key);assert(pool.reduce((n,a)=>n+ctx.shpArtOdds1778(a),0)<=100);const counts={};
  for(const version of [undefined,1,2,3])for(let roll=0;roll<100;roll++){
   const client=ctx.shpDigPick1442(id,key,roll,version),cloud=cloudPick(items,cfg,{k:key,dig1442:roll,digOdds1755:version});
   assert.equal(client?.[0],cloud?.[0]);cases++;
   if(version!==3){let n=0;const old=oldCatalog[id].filter(a=>a[1]===key&&(a.length<5||version===2)).find(a=>{n+=a.length>=5?a[4]:(version>=1?cfg.digOdds:cfg.oldDigOdds)[a[3]];return roll<n;});assert.equal(client?.[0],old?.[0]);}
   if(version===3&&client)counts[client[0]]=(counts[client[0]]||0)+1;
  }
  for(const a of pool)assert.equal(counts[a[0]],ctx.shpArtOdds1778(a));
 }
 const inventory=Object.fromEntries(oldCatalog[id].filter(a=>a.length===4).map(a=>[a[0],{count:1,firstAt:1,lastAt:1}]));
 const base={lv:5,expProgress1409:Object.fromEntries([early,mid,late].map(k=>[k,3])),artifacts1441:inventory};
 assert(ctx.shpMuseumComplete1447(base,id));assert.equal(ctx.shpArtSetBonus1746(base,id,{k:mid}),2);
 for(const key of [prior,k1,k2])inventory[key]={count:1,firstAt:2,lastAt:2};
 assert(ctx.shpMuseumComplete1447(base,id));assert.equal(ctx.shpArtInventory1441(base,id).unique,8);assert.equal(ctx.shpArtSetBonus1746(base,id,{k:mid}),4);
 assert.equal(ctx.shpArtSetBonus1746(base,id,{k:early}),2);assert.equal(ctx.shpArtSetBonus1746(base,id,{k:late}),2);
}
assert.equal(cases,4800);
assert(s.includes('shpBaseLv(sh,id)>=1;}).map(function(id)'));
assert(!s.includes('+shpExpProgressHTML1409(b,id)+shpArtHTML1441(b,id);'));
fs.writeFileSync(file,s);console.log('Validated '+checked+' scripts, '+cases+' roll combinations, 8 WebP paths, old/new sets and bonus retention.');
