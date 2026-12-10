function patch1765(c) {
 const original=c,changed=[];
 function rep(a,b){const n=c.split(a).length-1;if(n!==1)throw Error('Anchor count '+n+' for '+a.slice(0,100));c=c.replace(a,()=>b);changed.push(a.slice(0,75));}
 rep('<!--wk-ver:10.12.2026 · 1764-->','<!--wk-ver:10.12.2026 · 1765-->\n<!-- v1765: cosmetic cat skins, one-time purchases and free changes. -->');
 const lib=`  /* v1765: cosmetics do not alter catalog IDs, rarity or bonuses. */
  var SHP_PETSKINS1765=[['siamese','Сиамский'],['calico','Трёхцветный'],['tuxedo','Смокинг'],['persian','Белый персидский'],['bengal','Бенгальский'],['british','Британский'],['sand','Песочный'],['gray_smoke','Серый дым'],['smoky','Дымчатый'],['scottish','Шотландский']];
  var SHP_PETSKINPRICE1765=1500,SHP_PETSKINTARGET1765='';
  function shpPetSkinFind1765(id){return SHP_PETSKINS1765.find(function(q){return q[0]===id;})||null;}
  function shpPetSkinOwn1765(sh,id){return !!(shpPetSkinFind1765(id)&&sh&&sh.petSkins1765&&sh.petSkins1765[id]===1);}
  function shpPetSkinId1765(sh,k){var p=shpPetGet(k),e=sh&&sh.pets&&sh.pets[k],id=e&&e.skin1765;return p&&p.sp==='cat'&&shpPetSkinOwn1765(sh,id)?id:'';}
  function shpPetSkinArt1765(id){return shpPetSkinFind1765(id)?'assets/webp/pets/skins/cat/'+id+'.webp':'';}
  function shpPetSkinApply1765(p,id){return p&&p.sp==='cat'&&shpPetSkinFind1765(id)?Object.assign({},p,{art1765:shpPetSkinArt1765(id)}):p;}
  function shpPetSkinVisual1765(sh,p){return p?shpPetSkinApply1765(p,shpPetSkinId1765(sh,p.k)):p;}
  function shpPetSkinTarget1765(sh,cur){var cats=shpPetHave(sh).filter(function(p){return p.sp==='cat';});return cats.find(function(p){return p.k===SHP_PETSKINTARGET1765;})||cats.find(function(p){return p.k===cur;})||cats[0]||null;}
  function shpPetSkinsHTML1765(st,sh,cur){
    var cats=shpPetHave(sh).filter(function(p){return p.sp==='cat';}),target=shpPetSkinTarget1765(sh,cur),have=SHP_PETSKINS1765.filter(function(q){return shpPetSkinOwn1765(sh,q[0]);}).length,active=target?shpPetSkinId1765(sh,target.k):'',bel=+st.belli||0;
    var choose=cats.map(function(p){return '<button type="button" class="wk-tx-btn'+(target&&p.k===target.k?' pri':'')+'" data-tx="shipcrewskinpick1765" data-k="'+p.k+'" aria-pressed="'+(target&&p.k===target.k)+'">'+esc(shpPetNm(sh,p.k)||p.n)+'</button>';}).join('');
    var base=target||shpPetGet('cat:ginger');
    var rows=[['','Стандартный облик']].concat(SHP_PETSKINS1765).map(function(q){
      var id=q[0],own=!id||shpPetSkinOwn1765(sh,id),on=!!target&&active===id,can=!!target&&(own||bel>=SHP_PETSKINPRICE1765),p=shpPetSkinApply1765(base,id);
      var caption=on?'Надет':own?'Надеть':'Купить · '+fmtB(SHP_PETSKINPRICE1765);
      return '<div class="wk-shp-skin1765'+(on?' on':'')+'">'+shpPetMini(p)+'<b>'+esc(q[1])+'</b><small>'+(own?'Доступен':fmtB(SHP_PETSKINPRICE1765))+'</small><button type="button" class="wk-tx-btn'+(can&&!on?' pri':'')+'" data-tx="shipcrewskin1765" data-k="'+(target?target.k:'')+'" data-v="'+id+'"'+(!can||on?' disabled':'')+'>'+caption+'</button></div>';
    }).join('');
    return '<section class="wk-shp-skins1765"><h4 class="wk-shp-h4">Скины котов <small class="wk-shp-achc">'+have+' из '+SHP_PETSKINS1765.length+'</small></h4><p class="wk-sh-hint">Один скин — '+fmtB(SHP_PETSKINPRICE1765)+'. Покупка навсегда открывает облик для всех твоих котов. Смена бесплатна; редкость, бонус и имя не меняются.</p>'+(target?'<div class="wk-shp-skin-target1765" aria-label="Выбрать кота">'+choose+'</div>':'<p class="wk-sh-hint">Сначала найди кота в плавании. Пока можно посмотреть все облики.</p>')+'<div class="wk-shp-skin-grid1765">'+rows+'</div></section>';
  }
  function shpPetSkinClick1765(a,b,st,sh,sv,ba,pane,repaint){
    var key=b.getAttribute('data-k')||'',p=shpPetGet(key),e=sh.pets&&sh.pets[key];
    if(!p||p.sp!=='cat'||!e)return true;
    if(a==='shipcrewskinpick1765'){SHP_PETSKINTARGET1765=key;repaint();return true;}
    var id=b.getAttribute('data-v')||'',skin=shpPetSkinFind1765(id);
    if(id&&!skin)return true;
    var b0=+st.belli||0,paid=!!id&&!shpPetSkinOwn1765(sh,id);
    if(paid){
      if(b0<SHP_PETSKINPRICE1765){txToast('Не хватает белли');return true;}
      if(!window.confirm('Купить скин «'+skin[1]+'» за '+fmtB(SHP_PETSKINPRICE1765)+'?'))return true;
      if(!sh.petSkins1765||typeof sh.petSkins1765!=='object'||Array.isArray(sh.petSkins1765))sh.petSkins1765={};
      sh.petSkins1765[id]=1;st.belli=b0-SHP_PETSKINPRICE1765;st.spent=(+st.spent||0)+SHP_PETSKINPRICE1765;track(st,'spend',SHP_PETSKINPRICE1765);
    }
    if(id)e.skin1765=id;else delete e.skin1765;
    SHP_PETSKINTARGET1765=key;sv(st);repaint();if(paid)ba(pane,b0);
    txToast(paid?'Скин куплен и надет':id?'Скин надет':'Стандартный облик возвращён');return true;
  }
`;
 rep('  function shpPetBody(p, noPerch1526) {',lib+'  function shpPetBody(p, noPerch1526) {');
 rep('var art886 = SHP_PETART886[p.k];','var art886 = p.art1765 || SHP_PETART886[p.k];');
 rep('glow886 = p.P.g ?','glow886 = !p.art1765 && p.P.g ?');
 rep('var pet0 = o.pet ? shpPetGet(o.pet) : null;','var pet0 = o.pet ? shpPetSkinApply1765(shpPetGet(o.pet),o.petSkin1765) : null;');
 rep('pet: shpPetOf(sh,t), hp:','pet: shpPetOf(sh,t), petSkin1765:shpPetSkinId1765(sh,shpPetOf(sh,t)), hp:');
 rep('pet: shpPetOf(sh, sc.t), t: sc.t, built:','pet: shpPetOf(sh, sc.t), petSkin1765:shpPetSkinId1765(sh,shpPetOf(sh,sc.t)), t: sc.t, built:');
 rep('  function shpPetHTML(sh) {','  function shpPetHTML(sh,st) {');
 rep("shpPetMini(cp) + '<div><b>'","shpPetMini(shpPetSkinVisual1765(sh,cp)) + '<div><b>'");
 rep("aria-pressed=\"' + on + '\">' + shpPetMini(p) + '<b>'","aria-pressed=\"' + on + '\">' + shpPetMini(shpPetSkinVisual1765(sh,p)) + '<b>'");
 rep("return head + now + '<div class=\"wk-shp-pgrid\">' + rows + '</div>' +","return head + now + '<div class=\"wk-shp-pgrid\">' + rows + '</div>' + shpPetSkinsHTML1765(st,sh,cur) +");
 rep(' + shpPetHTML(sh);',' + shpPetHTML(sh,st);');
 rep("    if (a === 'shipcrewpick') { SHP_PICK","    if (a==='shipcrewskin1765'||a==='shipcrewskinpick1765') return shpPetSkinClick1765(a,b,st,sh,sv,ba,pane,repaint);\n    if (a === 'shipcrewpick') { SHP_PICK");
 rep("data-v=\"' + id + '\">' + shpPetMini(pp) + '<b>' + nm","data-v=\"' + id + '\">' + shpPetMini(shpPetSkinVisual1765(sh,pp)) + '<b>' + nm");
 rep("var pet = pp ? '<div class=\"wk-shp-petnow\">' + shpPetMini(pp)","var pet = pp ? '<div class=\"wk-shp-petnow\">' + shpPetMini(shpPetSkinVisual1765(fs,pp))");
 rep("return '<div class=\"wk-shp-it\">' + shpPetMini(p) + '<b>' + esc(shpPetNm(fs, p.k)","return '<div class=\"wk-shp-it\">' + shpPetMini(shpPetSkinVisual1765(fs,p)) + '<b>' + esc(shpPetNm(fs, p.k)");
 const css=`<style id="wk-pet-skins1765">
.wk-shp-skins1765{margin:18px 0;padding:12px;border:1px solid var(--c-line,#334155);border-radius:12px;background:rgba(15,23,42,.24)}
.wk-shp-skin-target1765{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}
.wk-shp-skin-grid1765{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,124px),1fr));gap:8px}
.wk-shp-skin1765{min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:7px;border:1px solid rgba(148,163,184,.25);border-radius:8px;background:#111925;text-align:center}
.wk-shp-skin1765.on{border-color:#d7b86b;box-shadow:0 0 8px #d7b86330}
.wk-shp-skin1765 .wk-shp-mini{display:block;width:100%;height:auto;max-height:114px;aspect-ratio:36/35}
.wk-shp-skin1765 b{font-size:12px;overflow-wrap:anywhere}.wk-shp-skin1765 small{color:var(--c-muted,#9aa6bb);font-size:11px}
.wk-shp-skin1765 .wk-tx-btn{width:100%;margin-top:auto;padding:5px;font-size:11px;white-space:normal}
@media(max-width:450px){.wk-shp-skin-grid1765{grid-template-columns:repeat(2,minmax(0,1fr))}.wk-shp-skins1765{padding:8px}}
</style>
`;
 rep('</body></html>',css+'</body></html>');
 const blocks=s=>Array.from(s.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi),m=>m[1]);const a=blocks(original),b=blocks(c);if(a.length!==b.length)throw Error('Script count changed');let checked=0;for(let i=0;i<b.length;i++)if(a[i]!==b[i]){new Function(b[i]);checked++;}if(checked!==1)throw Error('Unexpected modified block count '+checked);
 return {html:c,changed,checked};
}
if(typeof module!=='undefined'&&module.exports)module.exports=patch1765;
if(typeof require==='function'&&typeof module!=='undefined'&&require.main===module){const fs=require('fs'),p=process.argv[2]||'index.html';const r=patch1765(fs.readFileSync(p,'utf8'));fs.writeFileSync(p+'.v1765.tmp',r.html);fs.renameSync(p+'.v1765.tmp',p);console.log('Applied v1765: '+r.changed.length+' anchors, '+r.checked+' changed JS block checked');}