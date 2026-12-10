const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const file=process.argv[2]||'index.html';let c=fs.readFileSync(file,'utf8');
function rep(a,b,n=1){assert.equal(c.split(a).length-1,n,'Anchor: '+a);c=c.split(a).join(b);}
rep('<!--wk-ver:10.12.2026 · 1774-->','<!--wk-ver:10.12.2026 · 1775-->\n<!-- v1775: route-specific material profiles, guaranteed primary resource and transparent voyage cards. -->');
const helpers = `  /* v1775: each route has a primary and secondary ordinary resource. One base draw is guaranteed primary; other draws use weights 4:2:1. Bronze retains the existing ship restriction. */
  var SHP_ROUTE_MATS1775={
    coast:['wood','tar'],isles:['rope','canvas'],trade:['iron','canvas'],grand:['wood','rope'],gl_drum:['iron','tar'],newworld:['canvas','bronze'],gl_alab:['canvas','rope'],gl_sky:['bronze','iron'],
    wreck:['wood','rope'],cove:['tar','iron'],fish:['rope','canvas'],sunken:['iron','bronze'],reef:['iron','rope'],ghost:['canvas','tar'],lumber:['wood','tar'],lighthouse:['tar','iron'],storm:['canvas','wood'],shipyard:['wood','rope'],lagoon:['rope','canvas'],market:['canvas','iron'],fort:['iron','bronze'],oyster:['bronze','iron'],stash:['iron','canvas'],jelly:['canvas','rope'],crab:['rope','wood'],watch:['iron','tar']
  };
  function shpRouteMatProfile1775(r,t){
    var pool=SHP_MAT_BASE.filter(function(m){return m!=='bronze'||t>=2;}),p=SHP_ROUTE_MATS1775[r&&(r.dr?r.k:r.id)]||['wood','rope'];
    var main=p.filter(function(m){return pool.indexOf(m)>=0;});
    if(!main.length)main=[pool[0]];
    if(main.length===1)main.push(pool.find(function(m){return m!==main[0]&&m!=='bronze';}));
    return {main:main[0],secondary:main[1],pool:pool,weights:pool.map(function(m){return m===main[0]?4:m===main[1]?2:1;})};
  }
  function shpRouteMatPick1775(r,t,roll,guaranteed,enabled){
    var p=shpRouteMatProfile1775(r,t);
    if(!enabled)return p.pool[Math.min(p.pool.length-1,Math.floor(roll*p.pool.length))];
    if(guaranteed)return p.main;
    var total=p.weights.reduce(function(a,b){return a+b;},0),x=roll*total;
    for(var i=0;i<p.pool.length;i++){x-=p.weights[i];if(x<0)return p.pool[i];}
    return p.pool[p.pool.length-1];
  }
  function shpRouteMatMeta1775(r,t){
    var p=shpRouteMatProfile1775(r,t),rare=SHP_RMAT[r.id];
    function chip(m,cls,label){return '<span class="wk-vq-mat1775 '+cls+'">'+shpIco(m,17)+'<span>'+esc(SHP_MAT[m].n)+'</span>'+(label?'<b>'+label+'</b>':'')+'</span>';}
    return '<span class="wk-vq-mats1775" aria-label="Специализация добычи"><span class="wk-vq-matlead1775">Добыча:</span>'+chip(p.main,'primary','гарант.')+chip(p.secondary,'secondary','чаще')+(rare?chip(rare,'rare','85%'):'')+'<span class="wk-vq-matlow1775">Реже: '+p.pool.filter(function(m){return m!==p.main&&m!==p.secondary;}).map(function(m){return esc(SHP_MAT[m].n.toLowerCase());}).join(', ')+'</span></span>';
  }
`;
rep('  function shpVoyRes(sh, t, vy, pirateOnly1448) {',helpers+'\n  function shpVoyRes(sh, t, vy, pirateOnly1448) {');
rep('m = pool[Math.floor(rnd() * pool.length)], q = Math.max(1, Math.round(SHP_MSCALE[t] * (r.h / 4) * (m === \'bronze\' ? .1 : .35)))','m = shpRouteMatPick1775(r,t,rnd(),false,vy.mat1775===1), q = Math.max(1, Math.round(SHP_MSCALE[t] * (r.h / 4) * (m === \'bronze\' ? .1 : .35)))');
rep('var m = pool[Math.floor(rnd() * pool.length)], q = SHP_MSCALE[t] * (r.h / 4)','var m = shpRouteMatPick1775(r,t,rnd(),j===0,vy.mat1775===1), q = SHP_MSCALE[t] * (r.h / 4)');
rep('pirates1451: 1, perks1750: 1, level1453:', 'pirates1451: 1, perks1750: 1, mat1775: 1, level1453:',2);
rep("esc(extras.join(' · '))+'</small>';","esc(extras.join(' · '))+'</small>'+shpRouteMatMeta1775(q,t);");
rep("esc(SHP_T[q.min].n.toLowerCase())+'</small>';","esc(SHP_T[q.min].n.toLowerCase())+'</small>'+shpRouteMatMeta1775(q,q.min);");
const css='<style id="wk-route-materials1775">.wk-vq-mats1775{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;margin-top:5px;font-size:11px;line-height:1.3;color:var(--c-muted,#a9b9cc)}.wk-vq-matlead1775{font-weight:600}.wk-vq-mat1775{display:inline-flex;align-items:center;gap:3px;padding:2px 5px;border:1px solid #53687c70;border-radius:5px;background:#1a293a;color:var(--c-text,#dce7f3);white-space:nowrap}.wk-vq-mat1775.primary{border-color:#5e956c;background:#23433255}.wk-vq-mat1775.primary b{color:#8cdaa0}.wk-vq-mat1775.secondary b{color:#9ecaf6}.wk-vq-mat1775.rare{border-color:#9f8357}.wk-vq-mat1775.rare b{color:#e7c47f}.wk-vq-mat1775 b{font-size:10px;font-weight:600}.wk-vq-matlow1775{font-size:10px;flex-basis:100%;color:var(--c-muted,#a9b9cc)}@media(max-width:500px){.wk-vq-mats1775{gap:3px 4px}.wk-vq-mat1775{font-size:10px}.wk-vq-matlow1775{font-size:10px;white-space:normal}}</style>';
rep('</body></html>',css+'\n</body></html>');
let checked=0;for(const [,attrs,body] of c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);checked++;}
const ctx={esc:String,shpIco:m=>'<span>'+m+'</span>'};vm.createContext(ctx);
const a=c.indexOf('  var SHP_MAT ='),b=c.indexOf('  var SHP_ICO =',a);
const h=c.indexOf('  var SHP_ROUTE_MATS1775='),e=c.indexOf('  function shpVoyRes(',h);
vm.runInContext(c.slice(a,b)+c.slice(h,e),ctx);
const routes=Object.keys(ctx.SHP_ROUTE_MATS1775);assert.equal(routes.length,26);
for(const key of routes){const r={id:key,k:key,dr:!['coast','isles','trade','grand','gl_drum','newworld','gl_alab','gl_sky'].includes(key)};for(let t=0;t<7;t++){const p=ctx.shpRouteMatProfile1775(r,t);assert.notEqual(p.main,p.secondary);assert.ok(p.pool.includes(p.main)&&p.pool.includes(p.secondary));const counts={};for(let i=0;i<10000;i++){const roll=(i+.5)/10000,m=ctx.shpRouteMatPick1775(r,t,roll,false,true);counts[m]=(counts[m]||0)+1;assert.equal(ctx.shpRouteMatPick1775(r,t,roll,true,true),p.main);assert.equal(ctx.shpRouteMatPick1775(r,t,roll,false,false),p.pool[Math.floor(roll*p.pool.length)]);}assert.ok(counts[p.main]>counts[p.secondary]);for(const m of p.pool.filter(m=>m!==p.main&&m!==p.secondary))assert.ok(counts[p.secondary]>counts[m]);if(t<2)assert.ok(!counts.bronze);const html=ctx.shpRouteMatMeta1775(r,t);assert.ok(html.includes(ctx.SHP_MAT[p.main].n)&&html.includes('гарант.')&&html.includes('Реже:'));}}
assert.equal(ctx.shpRouteMatProfile1775({dr:1,k:'lumber'},0).main,'wood');
assert.equal(ctx.shpRouteMatProfile1775({dr:1,k:'sunken'},2).secondary,'bronze');
assert.ok(ctx.shpRouteMatMeta1775({id:'gl_sky'},4).includes('Диалы'));
assert.equal((c.match(/mat1775: 1/g)||[]).length,2);
fs.writeFileSync(file,c,'utf8');console.log('PASS '+checked+' inline scripts; 26 route profiles, 7 ship tiers, guaranteed primary, weighted secondary, bronze gate, old RNG compatibility, route labels.');
