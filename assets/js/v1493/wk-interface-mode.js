/* wk-static-js v1493: exclusive interface selection; no game state or polling. */
(function (w,d) {
  'use strict';
  if (w.WKInterfaceMode1299) return;
  const key='wkDesktopInterfaceV1', mobileMedia=w.matchMedia('(max-width:760px)'), coarse=w.matchMedia('(max-width:700px) and (pointer:coarse)');
  const root=d.documentElement;
  const phoneUA=/iPhone|iPod|Android.*Mobile|Windows Phone|IEMobile|Opera Mini|iPad/i.test(w.navigator.userAgent)||w.navigator.userAgentData?.mobile===true||(w.navigator.platform==='MacIntel'&&w.navigator.maxTouchPoints>1)||w.__wkPhoneReadOnly===true;
  const isDesktop=()=>!mobileMedia.matches&&!phoneUA&&!coarse.matches;
  function read(){try{return w.localStorage.getItem(key)==='game'?'game':'classic';}catch(e){return 'classic';}}
  let preference=read(), state=null, renderer=null, mounted=null, scheduled=null, failed=false;
  function desired(){return mobileMedia.matches?'mobile-game':isDesktop()&&preference==='game'?'desktop-game':'desktop-classic';}
  function publish(){
    const requested=desired(), active=mounted?'desktop-game':mobileMedia.matches?'mobile-game':'desktop-classic';
    const next=Object.freeze({preference,requested,active,desktopEligible:isDesktop(),panoramaReady:!!renderer,pending:requested==='desktop-game'&&active!=='desktop-game'});
    if(state&&Object.keys(next).every(k=>state[k]===next[k]))return;
    state=next;root.dataset.wkInterfaceMode=active;root.dataset.wkInterfaceRequested=requested;
    w.dispatchEvent(new CustomEvent('wk-interface-mode1299',{detail:state}));
  }
  function stop(){
    if(!mounted)return;
    const current=mounted;mounted=null;
    // Synchronous release before native mobile media listeners run. Registered
    // renderers must bind all resources to signal or return a synchronous cleanup.
    current.abort.abort();
    try{current.cleanup?.();}catch(e){console.error('Panorama cleanup',e);}
  }
  function reconcile(){
    const target=desired();
    if(target!=='desktop-game'||!renderer){if(scheduled!==null){w.clearTimeout(scheduled);scheduled=null;}stop();publish();return;}
    publish();
    if(mounted||scheduled!==null||failed)return;
    // One deferred task (not a poll): allow all native media listeners to finish
    // mobile teardown, including listeners registered after this controller.
    scheduled=w.setTimeout(()=>{
      scheduled=null;
      if(desired()!=='desktop-game'||!renderer||mounted||failed)return;
      const abort=new AbortController(), start=renderer;
      try{
        const cleanup=start({signal:abort.signal});
        if(cleanup!==undefined&&typeof cleanup!=='function')throw new TypeError('Panorama cleanup must be synchronous');
        if(desired()!=='desktop-game'||renderer!==start){abort.abort();cleanup?.();publish();return;}
        mounted={abort,cleanup};
      }catch(e){abort.abort();failed=true;console.error('Panorama unavailable; classic retained',e);}
      publish();
    },0);
  }
  function setPreference(value){
    if(!isDesktop()||!['classic','game'].includes(value))return false;
    try{w.localStorage.setItem(key,value);if(w.localStorage.getItem(key)!==value)return false;}catch(e){return false;}
    preference=value;failed=false;reconcile();return true;
  }
  // Exactly one synchronous renderer; classic remains available if mounting fails.
  function registerPanorama(start){
    if(typeof start!=='function'||renderer)throw new TypeError('One Panorama renderer allowed');
    renderer=start;failed=false;reconcile();let removed=false;
    return ()=>{if(removed)return;removed=true;renderer=null;stop();reconcile();};
  }
  w.WKInterfaceMode1299=Object.freeze({mobileMedia,isDesktop,getState:()=>state,setPreference,registerPanorama});
  mobileMedia.addEventListener('change',()=>{failed=false;reconcile();});
  coarse.addEventListener('change',reconcile);
  w.addEventListener('storage',e=>{if(e.key!==null&&e.key!==key)return;preference=read();failed=false;reconcile();});
  reconcile();
})(window,document);
