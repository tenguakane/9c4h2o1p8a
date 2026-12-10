const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';let c=fs.readFileSync(file,'utf8');
function rep(a,b,n=1){assert.equal(c.split(a).length-1,n,'Anchor: '+a);c=c.split(a).join(b);}
rep('<!--wk-ver:10.12.2026 · 1775-->','<!--wk-ver:10.12.2026 · 1776-->\n<!-- v1776: separate unique resource line and source guide for voyages and warehouse; unchanged loot. -->');
const helpers = `  function shpRareMatRoute1776(m){return SHP_ROUTES.find(function(r){return SHP_RMAT[r.id]===m;})||null;}
  function shpRareMatLine1776(r){
    var m=r&&SHP_RMAT[r.id];if(!m||!SHP_MAT[m])return '';
    return '<span class="wk-rare-line1776">'+shpIco(m,22)+'<span class="wk-rare-copy1776"><span class="wk-rare-label1776">Уникальный материал</span><strong>'+esc(SHP_MAT[m].n)+'</strong></span><span class="wk-rare-chance1776">85%<small>за рейс</small></span></span>';
  }
  function shpRareMatGuide1776(t){
    var mats=SHP_MAT_ORDER.filter(function(m){return SHP_MAT_BASE.indexOf(m)<0;});
    return '<section class="wk-rare-guide1776" aria-label="Где добыть уникальные материалы"><h4>Где добыть уникальные материалы</h4><p>Гранд Лайн · с первого галеона. Базовый шанс в рейсе — 85%.</p><div class="wk-rare-grid1776">'+mats.map(function(m){
      var r=shpRareMatRoute1776(m);if(!r)return '';
      var prod=typeof SHP_PRODSPEC1397!=='undefined'&&Object.keys(SHP_PRODSPEC1397).find(function(k){return SHP_PRODSPEC1397[k].m[m];});
      var more=prod?'База '+(prod==='newworld'?'Алабасты':prod==='gl_sky'?'Скайпии':prod)+' · производство с '+SHP_PRODSPEC1397[prod].m[m]+' ур.':'';
      var solo=typeof SHP_BH!=='undefined'&&SHP_BH.some(function(b){return b.rm===m;}),team=typeof SHP_TB!=='undefined'&&SHP_TB.some(function(b){return b.rm===m;});
      var exp=typeof SHP_EXP_ISLAND_REWARD1409!=='undefined'&&Object.keys(SHP_EXP_ISLAND_REWARD1409).find(function(k){return SHP_EXP_ISLAND_REWARD1409[k][m];});
      return '<div class="wk-rare-source1776">'+shpIco(m,32)+'<div><strong>'+esc(SHP_MAT[m].n)+'</strong><span class="wk-rare-route1776">'+esc(r.n)+' · 85%'+(t!=null&&t<r.min?' · нужен галеон':'')+'</span>'+(more?'<small>'+esc(more)+'</small>':'')+(solo||team?'<small>'+[solo?'Победа над подходящим боссом ×1–2':'',team?'Совместная охота ×2–3':''].filter(Boolean).join(' · ')+'</small>':'')+(exp?'<small>Разовая награда за 100% изученности '+(exp==='newworld'?'Алабасты':exp==='gl_sky'?'Скайпии':esc(exp))+' ×'+SHP_EXP_ISLAND_REWARD1409[exp][m]+'</small>':'')+'</div></div>';
    }).join('')+'</div></section>';
  }
`;
rep('  function shpRouteMatMeta1775(r,t){',helpers+'\n  function shpRouteMatMeta1775(r,t){');
rep("+(rare?chip(rare,'rare','85%'):'')+",'+');
rep(".join(', ')+'</span></span>';\n  }\n\n  function shpVoyRes", ".join(', ')+'</span></span>'+shpRareMatLine1776(r);\n  }\n\n  function shpVoyRes");
rep("r.d += '. Добыча: ' + SHP_MAT[SHP_RMAT[r.id]].n.toLowerCase();","r.d += '. Уникальный материал: ' + SHP_MAT[SHP_RMAT[r.id]].n + ' · 85% за рейс';");
rep("'+(hp>=SHP_HPMIN?shpInsRow(sh,t,routeGrand,sel):'')+'<div class=\"wk-shp-rt wk-vq-routes1356\">'","'+(hp>=SHP_HPMIN?shpInsRow(sh,t,routeGrand,sel):'')+shpRareMatGuide1776(t)+'<div class=\"wk-shp-rt wk-vq-routes1356\">'");
rep("Адамово дерево и морской камень добывают в плаваниях по Гранд Лайн. Шёлк и диалы также можно медленно производить на базах Алабасты и Скайпии с 3 уровня. Их нельзя продать или подарить. Они идут на Галеон II и III, базы 4 и 5 уровня, Обсерваторию, башню и эпические украшения.","Уникальные материалы нельзя продать или подарить. Они нужны для старших галеонов, развития баз и украшений. Точные источники добычи указаны ниже.");
rep("SHP_MAT[m].n + '</small></span></span>'; }).join('') + '</div>';","SHP_MAT[m].n + '</small></span></span>'; }).join('') + '</div>'+shpRareMatGuide1776(null);");
const css='<style id="wk-rare-materials1776">.wk-rare-line1776{display:flex;align-items:center;gap:7px;margin-top:4px;padding:7px 9px;border:1px solid rgba(197,157,83,.52);border-radius:8px;background:rgba(125,91,34,.16);color:var(--c-text,#e1e8f1);min-width:0;text-align:left}.wk-rare-line1776>.wk-shp-ic,.wk-rare-source1776>.wk-shp-ic{flex-shrink:0}.wk-rare-copy1776{display:grid;gap:2px;min-width:0;flex:1}.wk-rare-label1776{font-size:10px;color:#d5b573;line-height:1.2}.wk-rare-copy1776 strong{font-size:13px;color:#f0cf87;line-height:1.25;overflow-wrap:anywhere}.wk-rare-chance1776{display:grid;gap:1px;text-align:right;font-size:15px;font-weight:700;color:#f0cf87;white-space:nowrap}.wk-rare-chance1776 small{font-size:10px;font-weight:400;color:var(--c-muted,#a9b9cc)}.wk-rare-guide1776{border:1px solid rgba(197,157,83,.35);border-radius:10px;padding:10px;margin:8px 0 12px;background:rgba(125,91,34,.08);min-width:0}.wk-rare-guide1776 h4{font-size:13px;margin:0 0 4px;color:#e8c98c}.wk-rare-guide1776 p{font-size:11px;color:var(--c-muted,#a9b9cc);margin:0 0 9px}.wk-rare-grid1776{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:6px}.wk-rare-source1776{display:flex;align-items:flex-start;gap:8px;padding:7px;border:1px solid rgba(148,163,184,.22);border-radius:7px;background:rgba(15,23,42,.25);min-width:0}.wk-rare-source1776>div{display:grid;gap:3px;min-width:0}.wk-rare-source1776 strong{font-size:12px;color:var(--c-text,#e1e8f1)}.wk-rare-route1776{font-size:12px;color:#e8c98c;overflow-wrap:anywhere}.wk-rare-source1776 small{font-size:10px;color:var(--c-muted,#a9b9cc);line-height:1.3;overflow-wrap:anywhere}@media(max-width:500px){.wk-rare-line1776{padding:6px;gap:5px}.wk-rare-copy1776 strong{font-size:12px}.wk-rare-grid1776{grid-template-columns:1fr}}</style>';
rep('</body></html>',css+'\n</body></html>');
let checked=0;for(const [,attrs,body] of c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
const ctx={esc:String,shpIco:m=>'<span>'+m+'</span>',SHP_BH:[{rm:'sea'},{rm:'adam'},{rm:'dial'},{rm:'silk'}],SHP_TB:[{rm:'sea'},{rm:'adam'},{rm:'dial'},{rm:'silk'}],SHP_EXP_ISLAND_REWARD1409:{newworld:{silk:3},gl_sky:{dial:2}},SHP_PRODSPEC1397:{newworld:{m:{silk:3}},gl_sky:{m:{dial:3}}}};vm.createContext(ctx);
const a=c.indexOf('  var SHP_MAT ='),b=c.indexOf('  var SHP_ICO =',a),r=c.indexOf('  var SHP_ROUTES ='),r1=c.indexOf('  SHP_ROUTES.forEach',r),h=c.indexOf('  var SHP_ROUTE_MATS1775='),e=c.indexOf('  function shpVoyRes(',h);
vm.runInContext(c.slice(a,b)+c.slice(r,r1)+c.slice(h,e),ctx);
for(const [id,m] of Object.entries(ctx.SHP_RMAT)){const route=ctx.SHP_ROUTES.find(r=>r.id===id),html=ctx.shpRouteMatMeta1775(route,4);assert.ok(html.includes('Уникальный материал')&&html.includes(ctx.SHP_MAT[m].n)&&html.includes('85%'));assert.equal((html.match(/85%/g)||[]).length,1);assert.equal(ctx.shpRareMatRoute1776(m).id,id);}
assert.ok(!ctx.shpRouteMatMeta1775({id:'coast'},0).includes('Уникальный материал'));
const guide=ctx.shpRareMatGuide1776(0);for(const [id,m] of Object.entries(ctx.SHP_RMAT)){assert.ok(guide.includes(ctx.SHP_MAT[m].n));assert.ok(guide.includes(ctx.SHP_ROUTES.find(r=>r.id===id).n));}assert.ok(guide.includes('нужен галеон')&&guide.includes('производство с 3 ур.')&&guide.includes('×1–2')&&guide.includes('×2–3'));assert.ok(!ctx.shpRareMatGuide1776(4).includes('нужен галеон'));
assert.ok(c.includes('var RM = SHP_RMAT[r.id]; if (RM && rnd() < .85)'));
fs.writeFileSync(file,c,'utf8');console.log('PASS '+checked+' inline scripts; four unique sources, separate route line, warehouse guide, early ship hints, unchanged reward logic.');
