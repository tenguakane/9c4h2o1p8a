const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file='index.html',before=fs.readFileSync(file,'utf8');let s=before;
const pairs=[
  [
    "<!--wk-ver:10.12.2026 · 1777-->",
    "<!--wk-ver:10.12.2026 · 1778-->\n<!-- v1778: four additional rare artifacts, fixed old excavation rolls, preserved museum bonuses. -->"
  ],
  [
    "[\"giant_relic\",\"ruins\",\"Реликвия великанов\",\"special\"]",
    "[\"giant_relic\",\"ruins\",\"Реликвия великанов\",\"special\"],[\"predator_fang\",\"volcano\",\"Зуб древнего хищника\",\"rare\",25]"
  ],
  [
    "[\"winter_crown\",\"mine\",\"Корона вечной зимы\",\"special\"]",
    "[\"winter_crown\",\"mine\",\"Корона вечной зимы\",\"special\"],[\"glacier_heart\",\"peaks\",\"Сердце ледника\",\"rare\",25]"
  ],
  [
    "[\"desert_relic\",\"tombs\",\"Реликвия пустынных царей\",\"special\"]",
    "[\"desert_relic\",\"tombs\",\"Реликвия пустынных царей\",\"special\"],[\"pharaoh_scarab\",\"temple\",\"Скарабей фараона\",\"rare\",25]"
  ],
  [
    "[\"sky_relic\",\"skyruins\",\"Реликвия небесного города\",\"special\"]",
    "[\"sky_relic\",\"skyruins\",\"Реликвия небесного города\",\"special\"],[\"thunder_dial\",\"yard\",\"Громовой диал\",\"rare\",25]"
  ],
  [
    "j.digOdds1755===1&&j.duration1755===1",
    "(j.digOdds1755===1||j.digOdds1755===2)&&j.duration1755===1"
  ],
  [
    "var n=0,odds=job.digOdds1755===1?cfg.digOdds:cfg.oldDigOdds,hit=pool.filter(function(x){return x[1]===job.k;}).find(function(x){n+=odds[x[3]];return job.dig1442<n;});",
    "var n=0,odds=job.digOdds1755>=1?cfg.digOdds:cfg.oldDigOdds,hit=pool.filter(function(x){return x[1]===job.k&&(x.length<5||job.digOdds1755===2);}).find(function(x){n+=x.length>=5?x[4]:odds[x[3]];return job.dig1442<n;});"
  ],
  [
    "j.digOdds1755!==1||!scoutRank1458",
    "(j.digOdds1755!==1&&j.digOdds1755!==2)||!scoutRank1458"
  ],
  [
    "function shpDigPick1442(id,key,roll,legacy){var pool=shpDigPool1442(id,key),n=0,odds=legacy?SHP_DIG_OLD1755:SHP_DIG_ODDS1442;for(var a of pool){n+=odds[a[3]];if(roll<n)return a;}return null;}",
    "function shpArtOdds1778(a){return a.length>=5?a[4]:SHP_DIG_ODDS1442[a[3]];}\n  function shpDigPick1442(id,key,roll,version){var pool=shpDigPool1442(id,key),n=0,odds=version>=1?SHP_DIG_ODDS1442:SHP_DIG_OLD1755;for(var a of pool){if(a.length>=5&&version!==2)continue;n+=a.length>=5?a[4]:odds[a[3]];if(roll<n)return a;}return null;}"
  ],
  [
    "next.digOdds1755=1;b.dig1564=next;",
    "next.digOdds1755=2;b.dig1564=next;"
  ],
  [
    "shpDigPick1442(id,key,j.dig1442,j.digOdds1755!==1)",
    "shpDigPick1442(id,key,j.dig1442,j.digOdds1755)"
  ],
  [
    "SHP_DIG_ODDS1442[a[3]]+'%</p>'",
    "shpArtOdds1778(a)+'%</p>'"
  ],
  [
    "var pct=SHP_DIG_ODDS1442[a[3]];",
    "var pct=shpArtOdds1778(a);"
  ],
  [
    "j.digOdds1755===1?'':' Для этой ранее начатой раскопки действуют прежние шансы.'",
    "j.digOdds1755===2?'':' Для этой ранее начатой раскопки действуют прежние шансы и каталог.'"
  ],
  [
    "Бонус за 5 разных находок",
    "Бонус за два основных набора"
  ],
  [
    "Собери 5 разных артефактов и полностью изучи остров, чтобы получать +2 основных материала за обычную экспедицию.",
    "Собери оба основных набора, полностью изучи остров и развей базу до 5 уровня, чтобы получать +2 основных материала за обычную экспедицию. Дополнительная находка не обязательна для бонуса."
  ],
  [
    "complete=rows.filter(function(x){return x.complete;}).length;",
    "complete=rows.filter(function(x){return x.inv.valid&&x.inv.unique===x.cat.length;}).length;"
  ],
  [
    "if(inv.unique===shpArtCatalog1441(id).length)m.collections++;",
    "if(shpArtCatalog1441(id).filter(function(a){return a.length<5;}).every(function(a){return !!inv.items[a[0]];}))m.collections++;"
  ],
  [
    "Собрать все 5 артефактов одного острова",
    "Собрать 5 основных артефактов одного острова"
  ],
  [
    "Собрать все 20 уникальных артефактов",
    "Собрать 20 уникальных артефактов"
  ],
  [
    "Собери 5 артефактов одного острова, изучи все его локации",
    "Собери 5 основных артефактов одного острова, изучи все его локации"
  ]
];
for(const [a,b] of pairs){assert.equal(s.split(a).length,2,'Anchor mismatch: '+a);s=s.replace(a,()=>b);}

let checked=0;
for(const [,attrs,body] of s.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
 if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;
 new vm.Script(body);checked++;
}
assert(checked>0);
const catalog=JSON.parse(s.match(/^artifacts:(\{.*\}),$/m)[1]);
const oldCatalog=JSON.parse(before.match(/^artifacts:(\{.*\}),$/m)[1]);
const cfg={digOdds:{common:55,rare:35,epic:65,legendary:40,special:15},oldDigOdds:{common:55,rare:25,epic:40,legendary:22,special:3}};
const ctx={SHP_DIG_ODDS1442:cfg.digOdds,SHP_DIG_OLD1755:cfg.oldDigOdds,SHP_ART1441:catalog,shpArtCatalog1441:id=>catalog[id]||[],shpDigPool1442:(id,key)=>catalog[id].filter(a=>a[1]===key),esc:String};
vm.createContext(ctx);
for(const name of ['shpArtOdds1778','shpDigPick1442','shpArtFolder1446','shpArtImage1443','shpArtMap1441','shpArtRecord1441','shpArtInventory1441']){
 const start=s.indexOf('  function '+name+'(');assert(start>=0,name);
 const end=s.indexOf('\n  function ',start+4),comment=s.indexOf('\n  /*',start+4);
 const stop=Math.min(...[end,comment].filter(x=>x>start));vm.runInContext(s.slice(start,stop),ctx);
}
const cloudLine=s.split('\n').find(l=>l.includes('var n=0,odds=job.digOdds1755>=1?'));assert(cloudLine);
const cloudPick=new Function('pool','cfg','job',cloudLine+'return hit||null;');
let cases=0;
const newKeys=['predator_fang','glacier_heart','pharaoh_scarab','thunder_dial'];
for(const [id,items] of Object.entries(catalog)){
 assert.equal(items.length,6,id);assert.deepEqual(items.filter(a=>a.length===4),oldCatalog[id]);
 const extra=items.find(a=>a.length===5);assert(newKeys.includes(extra[0]));assert.equal(extra[4],25);
 assert.equal(ctx.shpArtOdds1778(extra),25);
 const path=ctx.shpArtImage1443(id,extra).match(/src="([^"]+)"/)[1];assert(fs.existsSync(path),path);const data=fs.readFileSync(path);assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');
 for(const key of new Set(items.map(a=>a[1]))){
  const pool=items.filter(a=>a[1]===key);
  assert(pool.reduce((n,a)=>n+ctx.shpArtOdds1778(a),0)<=100);
  let added=0;
  for(const version of [undefined,1,2])for(let roll=0;roll<100;roll++){
   const client=ctx.shpDigPick1442(id,key,roll,version),cloud=cloudPick(items,cfg,{k:key,dig1442:roll,digOdds1755:version});
   assert.equal(client?.[0],cloud?.[0]);cases++;
   if(version!==2){let n=0;const old=oldCatalog[id].filter(a=>a[1]===key).find(a=>{n+=(version===1?cfg.digOdds:cfg.oldDigOdds)[a[3]];return roll<n;});assert.equal(client?.[0],old?.[0]);}
   if(version===2&&client?.[0]===extra[0])added++;
  }
  assert.equal(added,key===extra[1]?25:0);
 }
 const records=Object.fromEntries(oldCatalog[id].map(a=>[a[0],{count:1,firstAt:1,lastAt:1}]));
 assert.equal(ctx.shpArtInventory1441({artifacts1441:records},id).unique,5);
 assert(ctx.shpArtInventory1441({artifacts1441:records},id).valid);
 records[extra[0]]={count:1,firstAt:2,lastAt:2};
 assert.equal(ctx.shpArtInventory1441({artifacts1441:records},id).unique,6);
}
assert.equal(cases,3600);
assert(s.includes('shpBaseLv(sh,id)>=1;}).map(function(id)'));
assert(!s.includes('+shpExpProgressHTML1409(b,id)+shpArtHTML1441(b,id);'));
const sets=before.match(/var SHP_ART_SETS1746=\{[\s\S]*?\n  \};/)[0];
assert(s.includes(sets),'Old thematic sets changed');
assert.equal(s.match(/function shpMuseumComplete1447[^\n]+/)[0],before.match(/function shpMuseumComplete1447[^\n]+/)[0]);
fs.writeFileSync(file,s);
console.log('Validated '+checked+' inline scripts, '+cases+' excavation outcomes, 4 WebP paths, legacy catalog and inventory, unchanged bonus formulas.');
