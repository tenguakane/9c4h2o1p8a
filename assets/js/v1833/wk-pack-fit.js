/* v1833: same fitter as v1740, but a new card is fitted before the first paint, so it never flashes at the wrong size. */
(function(w,d){'use strict';
 if(w.__wkPackFit1740)return;w.__wkPackFit1740=true;
 const selector='#wkDkPack > .wk-dk-stage:not(.idle),#wkArOv .wk-ar-body > .wk-dk-stage';
 const ratio=4.3/3;let frame=0,active=new Map(),observer=null;
 const num=v=>parseFloat(v)||0;
 const visible=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).display!=='none';
 function size(e){const c=getComputedStyle(e);return e.offsetHeight+num(c.marginTop)+num(c.marginBottom);}
 function set(e,k,v){if(e.style.getPropertyValue(k)!==v)e.style.setProperty(k,v);}
 function fit(stage){
  const row=stage.querySelector(':scope > .wk-dk-row'),wrap=stage.querySelector(':scope > .wk-wrp');
  const type=stage.classList.contains('sealed')?'seal':stage.classList.contains('wk-seq1389')?'single':'grid';
  if(stage.dataset.wkFit1740!==type)stage.dataset.wkFit1740=type;
  if(!visible(stage)||!stage.clientHeight)return;
  const c=getComputedStyle(stage),gap=num(c.rowGap),children=Array.from(stage.children).filter(visible),target=type==='seal'?wrap:row;
  if(!target)return;
  const h=Math.max(0,stage.clientHeight-num(c.paddingTop)-num(c.paddingBottom)-gap*Math.max(0,children.length-1)-children.filter(x=>x!==target).reduce((s,e)=>s+size(e),0)-4);
  const width=Math.max(0,stage.clientWidth-num(c.paddingLeft)-num(c.paddingRight)-4);
  if(type==='single'||type==='seal'){
    const margins=num(getComputedStyle(target).marginTop)+num(getComputedStyle(target).marginBottom);
    const max=type==='single'?Math.min(365,width-44):Math.min(300,width-12);
    set(stage,'--fitcw1740',Math.max(1,Math.floor(Math.min(max,(h-margins)/(type==='single'?ratio:1.30))))+'px');return;
  }
  const cards=Array.from(row.children).filter(e=>e.classList.contains('wk-pk')&&visible(e));if(!cards.length)return;
  const badges=cards.some(e=>e.classList.contains('wk-pack-result1487'));
  // Reserve the tallest outside labels on every row, including special variants.
  let top=badges?26:0,bottom=badges?30:0;
  if(badges){for(const card of cards){const a=card.querySelector('.wk-pack-top1487'),b=card.querySelector('.wk-pack-bottom1487');if(a)top=Math.max(top,a.offsetHeight+7);if(b)bottom=Math.max(bottom,b.offsetHeight+7);}}
  const n=cards.length, spacing=6;let best={cw:1,cols:1};
  for(let cols=1;cols<=n;cols++){
   const rows=Math.ceil(n/cols),cw=Math.floor(Math.min(188,(width-(cols-1)*spacing)/cols,((h-(rows-1)*spacing)/rows-top-bottom)/ratio));
   if(cw>best.cw)best={cw,cols};
  }
  set(stage,'--fittop1740',top+'px');set(stage,'--fitbottom1740',bottom+'px');set(stage,'--fitcw1740',best.cw+'px');set(stage,'--fitrow1740',(best.cols*best.cw+(best.cols-1)*spacing)+'px');
 }
 function run(){frame=0;const stages=Array.from(d.querySelectorAll(selector));for(const [stage,ro] of active){if(!stages.includes(stage)){ro?.disconnect();active.delete(stage);}}
  for(const stage of stages){if(!active.has(stage)){const ro=typeof ResizeObserver==='function'?new ResizeObserver(schedule):null;active.set(stage,ro);ro?.observe(stage);if(stage.closest('#wkArOv'))ro?.observe(stage.closest('.wk-ar-body'));}fit(stage);const ro=active.get(stage);if(ro)for(const child of stage.children)if(!child.classList.contains('wk-dk-row')&&!child.classList.contains('wk-wrp'))ro.observe(child);}}
 function schedule(){if(!frame)frame=w.requestAnimationFrame(run);}
 function relevant(n){return n?.nodeType===1&&(n.matches?.('#wkDkPack,#wkArOv,.wk-dk-stage')||n.querySelector?.('#wkDkPack,#wkArOv,.wk-dk-stage'));}
 function start(){observer=new MutationObserver(records=>{for(const r of records){if(r.target.closest?.('#wkDkPack,#wkArOv')||Array.from(r.addedNodes).some(relevant)||Array.from(r.removedNodes).some(relevant)){if(frame){w.cancelAnimationFrame(frame);frame=0;}run();break;}}});observer.observe(d.body,{childList:true,subtree:true});schedule();}
 w.addEventListener('resize',schedule,{passive:true});w.visualViewport?.addEventListener('resize',schedule,{passive:true});d.fonts?.ready.then(schedule);if(d.body)start();else d.addEventListener('DOMContentLoaded',start,{once:true});
})(window,document);
