/* wk-static-js v1496: achievements scheduler, render deduplication and deferred medal art.
   The v1114 achievement module remains the authority for every condition and title. */
(function(w,d){
  'use strict';
  if(w.__wkAchievementPerf1354)return;
  const baseLazy=w.__wkLazy, pane=d.getElementById('cabinPaneArcStats'), cabin=d.getElementById('favoritesSection');
  if(!pane||typeof baseLazy!=='function')return;
  const board=d.getElementById('achievementSections'), overview=d.getElementById('achievementOverview');
  const html=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  const src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
  const marks=new WeakMap(), pendingArt=new Map();
  const perf={requests:0,coalesced:0,hiddenDeferrals:0,renders:0,errors:0,claimRefreshes:0,markupWrites:0,markupSkipped:0,imagesQueued:0,imagesStarted:0,lastMs:0,maxMs:0};
  let fn=null,dirty=false,running=false,wasOpen=false,frame=0,paintFrame=0;
  const now=()=>performance.now();
  function visible(){return !d.hidden&&pane.isConnected&&!pane.hidden&&pane.getClientRects().length>0;}
  function forget(im){if(!pendingArt.delete(im))return;imageIO?.unobserve(im);}
  function pruneArt(){for(const im of pendingArt.keys())if(!im.isConnected||!board?.contains(im))forget(im);}
  function startArt(im){
    const item=pendingArt.get(im);if(!item)return;
    forget(im);if(!im.isConnected||!board?.contains(im))return;
    // Do not replace a source explicitly changed by the medal editor or another module.
    const attr=im.getAttribute('src');if(attr!==item.previous&&attr!==item.url)return;
    if(attr!==item.url){src.set.call(im,item.url);perf.imagesStarted++;}
  }
  const imageIO=typeof IntersectionObserver==='function'&&src?.set?new IntersectionObserver(entries=>{
    if(!visible())return;for(const e of entries)if(e.isIntersecting)startArt(e.target);
  },{rootMargin:'400px 0px',threshold:0}):null;
  function queueArt(im,url){
    url=String(url);const attr=im.getAttribute('src');
    if(!imageIO||!url){forget(im);if(attr!==url)src.set.call(im,url);return;}
    if(attr===url){forget(im);return;}
    if(pendingArt.get(im)?.url===url)return;
    forget(im);pendingArt.set(im,{url,previous:attr});perf.imagesQueued++;imageIO.observe(im);
  }
  function wakeArt(){pruneArt();if(imageIO&&visible())for(const im of pendingArt.keys()){imageIO.unobserve(im);imageIO.observe(im);}}
  // A quick tap or keyboard activation must work before the next intersection callback.
  function artForInteraction(e){const holder=e.target?.closest?.('.achievement-medal');if(holder&&board?.contains(holder)){const im=holder.querySelector('img');if(im)startArt(im);}}
  d.addEventListener('click',artForInteraction,true);
  d.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')artForInteraction(e);},true);
  function prepareImages(restore){
    if(!board)return;
    for(const holder of board.querySelectorAll('[data-medal-art-key]')){
      const im=holder.querySelector('img');if(!im)continue;
      if(im.loading!=='lazy')im.loading='lazy';if(im.decoding!=='async')im.decoding='async';
      // An unchanged board can still have a changed medal-art URL (editor/cloud import).
      const key=holder.getAttribute('data-medal-art-key'), art=w.__wikiAchievementMedalArt?.[key];
      if(art&&im.dataset.artLoaded===key&&im.getAttribute('src')!==art&&pendingArt.get(im)?.url!==art)delete im.dataset.artLoaded;
      if(!imageIO||!src||Object.hasOwn(im,'src')||(!art&&im.dataset.artLoaded))continue;
      try{
        Object.defineProperty(im,'src',{configurable:true,get(){return src.get.call(this);},set(value){queueArt(this,value);}});
        restore.push(()=>{delete im.src;});
      }catch(_){/* native lazy loading remains available */}
    }
  }
  // v1459: use thematic art only for new ship medals; old medals remain untouched.
  function applyDevelopmentArt1459(){
    if(!board||typeof w.__wkShipAchArt1459!=='function')return;
    for(const card of board.querySelectorAll('[data-achievement-card^="ship:dev1459_"]')){
      const id=card.getAttribute('data-achievement-card'),url=w.__wkShipAchArt1459(id.slice(5));
      const holder=card.querySelector('.achievement-medal');if(!url||!holder)continue;
      const key='dev1459_'+url.split('/').pop().replace('.webp','');
      let custom;try{custom=JSON.parse(localStorage.getItem('onePieceWikiMedalArtV1')||'{}');}catch(_){custom={};}
      const art=custom?.[key]||url;w.__wikiAchievementMedalArt=w.__wikiAchievementMedalArt||{};w.__wikiAchievementMedalArt[key]=art;
      holder.setAttribute('data-medal-art-key',key);holder.classList.add('wk-ach-medal1459');
      let im=holder.querySelector('img');if(!im){im=d.createElement('img');im.className='achievement-medal-image';holder.appendChild(im);}
      im.alt='';im.loading='lazy';im.decoding='async';im.dataset.artLoaded=key;
      if(src?.set)queueArt(im,art);else if(im.getAttribute('src')!==art)im.src=art;
    }
  }
  function sameChildren(el,old){return old.children.length===el.childNodes.length&&old.children.every((n,i)=>n===el.childNodes[i]);}
  // Only the two legacy render destinations are intercepted, and only for the duration
  // of the synchronous render callback. No global DOM or Storage prototype patches.
  function protectMarkup(el,force,restore){
    if(!el||!html?.set||Object.hasOwn(el,'innerHTML'))return;
    try{
      Object.defineProperty(el,'innerHTML',{configurable:true,get(){return html.get.call(this);},set(value){
        const old=marks.get(this), same=!force&&old&&old.value===value&&sameChildren(this,old);
        if(!same){html.set.call(this,value);marks.set(this,{value,children:[...this.childNodes]});perf.markupWrites++;}
        else perf.markupSkipped++;
        if(this===board){pruneArt();prepareImages(restore);}
      }});
      restore.push(()=>{delete el.innerHTML;});
    }catch(_){/* legacy rendering is still functional */}
  }
  function cancel(){if(frame)w.cancelAnimationFrame(frame);if(paintFrame)w.cancelAnimationFrame(paintFrame);frame=paintFrame=0;}
  function run(force=false){
    if(!fn||running||!visible())return false;
    if(!force&&!dirty)return true;
    cancel();dirty=false;running=true;perf.renders++;if(force)perf.claimRefreshes++;
    const start=now(),restore=[];let ok=false;
    try{
      protectMarkup(overview,force,restore);protectMarkup(board,force,restore);
      fn();ok=true;
    }catch(e){perf.errors++;console.warn('achievements v1354',e);}
    finally{
      for(let i=restore.length-1;i>=0;i--)try{restore[i]();}catch(_){}
      running=false;perf.lastMs=Math.round((now()-start)*10)/10;perf.maxMs=Math.max(perf.maxMs,perf.lastMs);pruneArt();
    }
    if(ok){try{applyDevelopmentArt1459();}catch(e){console.warn('development medal art',e);}w.dispatchEvent(new Event('wk-achievements-rendered1354'));}
    if(dirty)queue();return ok;
  }
  function queue(){
    if(!fn||!dirty||running||frame||paintFrame)return;
    if(!visible()){perf.hiddenDeferrals++;return;}
    // Give the native mobile/Panorama/classic navigation a paint before the heavy calculation.
    frame=w.requestAnimationFrame(()=>{frame=0;if(!visible())return;paintFrame=w.requestAnimationFrame(()=>{paintFrame=0;run();});});
  }
  function request(next){if(typeof next==='function')fn=next;if(!fn)return;perf.requests++;if(dirty||running||frame||paintFrame)perf.coalesced++;dirty=true;queue();}
  function visibility(){
    const open=visible();if(!open){wasOpen=false;cancel();return;}
    if(!wasOpen){wasOpen=true;dirty=true;wakeArt();}queue();
  }
  w.__wkLazy=function(id,callback){if(id!=='cabinPaneArcStats')return baseLazy.apply(this,arguments);request(callback);};
  if(typeof MutationObserver==='function'){
    const mo=new MutationObserver(visibility);const options={attributes:true,attributeFilter:['hidden','class','style']};mo.observe(pane,options);if(cabin)mo.observe(cabin,options);if(board)new MutationObserver(pruneArt).observe(board,{childList:true});
  }
  if(typeof IntersectionObserver==='function')new IntersectionObserver(visibility).observe(pane);
  d.addEventListener('visibilitychange',visibility);
  // Keep the original triggers, add missing direct cloud/content/film invalidations;
  // the scheduler merges them with v1114's own delayed render calls.
  ['wiki:cloud-ready','wiki:cloud-logout','wiki:film-progress-updated'].forEach(ev=>w.addEventListener(ev,()=>request()));
  ['wiki:content-updated','wiki:custom-achievements-updated'].forEach(ev=>d.addEventListener(ev,()=>request()));
  w.__wkAchievementPerf1354={
    refreshForClaim(){return run(true);},
    report(){return {...perf,dirty,running,scheduled:!!(frame||paintFrame),pendingImages:pendingArt.size,visible:visible()};}
  };
  visibility();
})(window,document);
