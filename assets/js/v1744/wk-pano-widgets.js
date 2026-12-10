/* wk-static-js v1744: account-scoped local visibility for the three home HUDs. */
(function(w,d){
  'use strict';
  if(w.__wkHudVisibility1744)return;
  const root=d.documentElement;
  const names={ships:'Состояние кораблей',bases:'Склады баз',exp:'Исследования и экспедиции'};
  const ids=Object.keys(names), prefix='wk-pano-hud-visible1744:';
  let key=null, prefs={}, group=null;
  function accountKey(){
    try{const s=w.__wikiCloud?.session?.();if(s?.login&&s.role!=='guest')return prefix+JSON.stringify([s.login,s.uid||'']);}catch(e){}
    return prefix+'guest';
  }
  function read(){
    let raw={};try{raw=JSON.parse(w.localStorage.getItem(key)||'{}')||{};}catch(e){}
    return Object.fromEntries(ids.map(id=>[id,raw[id]!==false]));
  }
  function paint(){
    for(const id of ids)root.toggleAttribute('data-wk-hud-hide-'+id+'1744',prefs[id]===false);
    if(group?.isConnected)for(const input of group.querySelectorAll('input[data-hud1744]'))input.checked=prefs[input.dataset.hud1744]!==false;
  }
  function refresh(force=false){const next=accountKey();if(force||key!==next){key=next;prefs=read();paint();}}
  function set(id,on){
    refresh();if(!ids.includes(id))return;
    prefs[id]=!!on;
    try{w.localStorage.setItem(key,JSON.stringify(prefs));}catch(e){}
    paint();
    // The existing Panorama render pass repositions all visible panels.
    w.dispatchEvent(new Event('wk-settings'));
  }
  function install(ov){
    if(!ov?.matches('.wk-set-ov'))return;
    const desktop=ov.querySelector('[data-wk-desktop1298]');if(!desktop)return;
    group=desktop.querySelector('[data-wk-hud-settings1744]');
    if(group){refresh();paint();return;}
    group=d.createElement('section');group.dataset.wkHudSettings1744='1';group.setAttribute('aria-label','Панели главного экрана');
    const title=d.createElement('div');title.className='wk-hud-title1744';title.textContent='Панели главного экрана';
    const note=d.createElement('p');note.className='wk-hud-desc1744';note.textContent='Отметь панели, которые хочешь видеть. Склады и исследования появятся только после постройки первой базы.';
    group.append(title,note);
    for(const id of ids){
      const label=d.createElement('label');label.className='wk-hud-row1744';
      const span=d.createElement('span');span.textContent=names[id];
      const input=d.createElement('input');input.type='checkbox';input.dataset.hud1744=id;input.checked=prefs[id]!==false;
      input.addEventListener('change',()=>set(id,input.checked));label.append(span,input);group.append(label);
    }
    desktop.append(group);refresh();paint();
  }
  refresh();
  for(const event of ['wiki:cloud-ready','wiki:cloud-logout','wk-deck-changed','wk-interface-mode1299'])w.addEventListener(event,()=>refresh());
  w.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh(true);});
  d.addEventListener('visibilitychange',()=>{if(!d.hidden)refresh();});
  // Settings overlay is constructed lazily and appended directly to body by wiki-settings.
  function boot(){
    d.querySelectorAll('.wk-set-ov').forEach(install);
    new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1&&n.matches('.wk-set-ov'))install(n);}).observe(d.body,{childList:true});
    // Refresh on reopening an existing settings overlay (before the user's click is handled).
    d.addEventListener('click',e=>{if(e.target.closest?.('[data-pano="settings"],[data-pfnav="settings"],.wiki-theme-gear'))refresh();},true);
  }
  if(d.body)boot();else d.addEventListener('DOMContentLoaded',boot,{once:true});
  w.__wkHudVisibility1744=Object.freeze({refresh:()=>refresh()});
})(window,document);
