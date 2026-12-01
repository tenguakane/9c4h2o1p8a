/* v1248: unified mobile game shell; retain existing content renderers and operations. */
(function (w,d) {
  'use strict';
  if(w.__wkMobileLive1236 || !w.WKMobileHub1233 || !w.WKMobileBackground1240?.mount || !d.body) return;
  w.__wkMobileLive1236=true;
  const api=w.WKMobileHub1233, media=w.matchMedia('(max-width:760px)');
  const css=d.createElement('style'); css.id='wk-mobile-live-css1236'; css.textContent=`
#wkHub1236[hidden],#wkHubReturn1236[hidden]{display:none!important}
#wkHub1236{display:none}#wkHubReturn1236{display:none}
@media(max-width:760px){
html body #wkHub1236:not([hidden]){position:fixed!important;inset:0!important;z-index:1800!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;overflow:auto!important;overscroll-behavior:contain;touch-action:pan-y;isolation:isolate;min-width:0;color:#fff!important;background:#142b40 var(--wk-hub-bg) var(--wk-hub-pos1240,center)/var(--wk-hub-size1240,cover) no-repeat!important;padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px))!important;font:600 14px/1.2 system-ui,sans-serif!important}
#wkHub1236::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:-1;background:linear-gradient(180deg,#07121ec9 0%,#07121e36 21%,transparent 64%,#07121eb8 100%),linear-gradient(90deg,#08121b66,transparent 28%,transparent 72%,#08121b66)}
html body.wk-hub-open1236{overflow:hidden!important}
#wkHub1236 *,#wkHub1236 *::before,#wkHub1236 *::after{box-sizing:border-box}
html body #wkHub1236 button{font:inherit!important;color:#fff!important;background:none!important;border:0!important;box-shadow:none!important;min-width:0!important;margin:0!important;cursor:pointer;text-transform:none!important;letter-spacing:normal!important;-webkit-tap-highlight-color:transparent}
#wkHub1236 button:focus-visible,#wkHubReturn1236:focus-visible{outline:2px solid var(--c-accent,#f1cf86)!important;outline-offset:3px;border-radius:10px}
#wkHub1236 button:active{transform:scale(.95)}
#wkHub1236 .hub-top{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;flex-shrink:0}
html body #wkHub1236 .hub-player{display:flex!important;align-items:center;gap:9px;text-align:left;padding:7px!important;background:color-mix(in srgb,var(--c-surface,#142438) 22%,#101d2cdd)!important;border:1px solid color-mix(in srgb,var(--c-accent,#e5bb68) 40%,transparent)!important;border-radius:14px!important;min-height:64px!important}
#wkHub1236 .hub-avatar{display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;border-radius:12px;overflow:hidden;background:#233b52;border:2px solid var(--c-accent,#e4bd72);font-size:24px;color:#fff}
#wkHub1236 .hub-avatar img{display:block;width:100%!important;height:100%!important;object-fit:cover!important;max-width:none!important}
#wkHub1236 .hub-ident{display:flex;flex-direction:column;min-width:0;gap:4px}#wkHub1236 .hub-name,#wkHub1236 .hub-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#wkHub1236 .hub-name{font-size:15px;font-weight:850;color:#fff}#wkHub1236 .hub-title{font-size:11px;color:#f9dfa2;font-weight:650}
#wkHub1236 .hub-belli{border-radius:12px;background:#101d2cda;border:1px solid #e5bc6770;padding:8px 10px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;color:#ffda83;max-width:42vw;overflow:hidden;text-overflow:ellipsis}#wkHub1236 .hub-belli small{display:block;font-size:10px;color:#e8d4ab;font-weight:600}#wkHub1236 .hub-belli strong{font-size:clamp(12px,3.9vw,17px);font-weight:850}
#wkHub1236 .hub-tools{display:flex;justify-content:flex-end;gap:11px;padding-top:9px;flex-shrink:0}
html body #wkHub1236 .hub-tool{width:44px;height:44px;display:grid!important;place-items:center;padding:2px!important;background:#1424388c!important;border-radius:11px!important}
#wkHub1236 .hub-tool img{width:32px;height:32px;object-fit:contain;filter:drop-shadow(0 2px 3px #0009)}
#wkHub1236 .hub-scene{flex:1 0 auto;display:grid;grid-template-columns:clamp(70px,21vw,94px) minmax(0,1fr) clamp(70px,21vw,94px);align-items:start;gap:0;min-height:385px;padding-top:12px;padding-bottom:12px}
#wkHub1236 .hub-col{display:flex;flex-direction:column;align-items:center;gap:clamp(8px,2vh,20px)}
html body #wkHub1236 .hub-entry{display:flex!important;flex-direction:column!important;align-items:center;justify-content:flex-start;gap:3px;padding:0 2px!important;width:100%;min-height:64px!important;border-radius:12px!important;white-space:normal!important;text-align:center;line-height:1.15!important;position:relative}
#wkHub1236 .hub-entry img{width:clamp(42px,12.5vw,62px);height:clamp(42px,12.5vw,62px);object-fit:contain;filter:drop-shadow(0 3px 4px #000a);pointer-events:none}
#wkHub1236 .hub-label{display:block;font-size:clamp(11px,3.1vw,13px);font-weight:850;line-height:1.18;text-shadow:0 1px 2px #000,0 0 4px #000,0 0 8px #000;color:#fff}
#wkHub1236 .hub-timer{display:block;font-variant-numeric:tabular-nums;font-size:11px;font-weight:800;color:#ffdf91;background:#152133e8;padding:4px 6px;border-radius:6px;border:1px solid #d9b26080;white-space:nowrap}
#wkHub1236 .hub-timer.ready{color:#13261d;background:#a9e1b3;border-color:#e1ffe3}
#wkHub1236 .hub-bottom{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:4px;flex-shrink:0;text-shadow:0 1px 3px #000}
html body #wkHub1236 .hub-harbor{display:flex!important;align-items:center;justify-content:center;gap:7px;min-height:44px!important;padding:4px 10px!important;font-size:12px!important;font-weight:750!important;border-radius:12px!important;background:#102133a6!important}
#wkHub1236 .hub-harbor img{width:32px;height:32px;object-fit:contain}
#wkHub1236 .hub-dots{display:flex;gap:6px;align-items:center}#wkHub1236 .hub-dots i{width:6px;height:6px;border-radius:10px;background:#fff8}#wkHub1236 .hub-dots i:first-child{width:18px;background:var(--c-accent,#f3cf7d)}
html body #wkHubReturn1236:not([hidden]){position:fixed!important;right:10px!important;bottom:calc(82px + env(safe-area-inset-bottom,0px))!important;z-index:800!important;display:flex!important;align-items:center;justify-content:center;gap:6px;min-height:44px!important;padding:8px 13px!important;border:1px solid var(--c-accent,#d8b45a)!important;border-radius:24px!important;background:var(--c-surface,#152436)!important;color:var(--c-text,#fff)!important;box-shadow:0 4px 16px #0006!important;font:700 13px system-ui,sans-serif!important;cursor:pointer}
html body.wk-hub-open1236 :is(#wkNoticeButton1187,#mobileBottomNav,.wk-totop,.ios-tabbar,.ios-topbar,body > header){visibility:hidden!important;pointer-events:none!important}
html body.wk-hub-open1236 > .container{visibility:hidden!important}
@media(max-height:640px){#wkHub1236 .hub-col{gap:7px}#wkHub1236 .hub-scene{min-height:330px;padding-top:5px}#wkHub1236 .hub-entry img{width:40px;height:40px}#wkHub1236 .hub-entry{min-height:54px!important}}

#wkHub1236 [hidden]{display:none!important}
#wkHub1236[data-scene="harbor"] .hub-dots i:first-child{width:6px;background:#fff8}
#wkHub1236[data-scene="harbor"] .hub-dots i:last-child{width:18px;background:var(--c-accent,#f3cf7d)}
#wkHub1236 .hub-port{flex:1 0 auto;min-width:0;padding:12px 0;display:flex;flex-direction:column;gap:10px}
#wkHub1236 .hub-port h2,#wkHub1236 .hub-port h3{margin:0!important;color:#fff!important;text-shadow:0 2px 5px #000;font-weight:850;letter-spacing:0}
#wkHub1236 .hub-port h2{font-size:23px}#wkHub1236 .hub-port h3{font-size:15px}
#wkHub1236 .hp-panel{background:color-mix(in srgb,var(--c-surface,#132638) 24%,#08131c);border:1px solid #e5bc6766;border-radius:15px;padding:11px;box-shadow:0 4px 16px #0006;color:#fff;min-width:0}
#wkHub1236 .hp-head{display:flex;align-items:center;gap:10px}#wkHub1236 .hp-head>img{width:55px;height:55px;object-fit:contain;filter:drop-shadow(0 2px 4px #0008)}
#wkHub1236 .hp-head>div{flex:1;min-width:0}html body #wkHub1236 .hp-home{flex:0 0 auto;background:#142438c9!important;border:1px solid #ffffff55!important;border-radius:9px!important;min-height:44px!important;padding:7px!important;font-size:12px!important}#wkHub1236 .hp-muted{font-size:11px;color:#c7d5e3;line-height:1.4;display:block}
#wkHub1236 .hp-counts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin:9px 0 0}
#wkHub1236 .hp-counts>span{display:flex;flex-direction:column;gap:3px;text-align:center;background:#0b182ba8;border-radius:9px;padding:6px 2px;color:#dce6ef;font-size:10px}
#wkHub1236 .hp-counts b{font-size:19px;color:#ffe1a2;font-variant-numeric:tabular-nums}
#wkHub1236 .hp-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:9px}
html body #wkHub1236 .hp-action{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:#101e31a8!important;border:1px solid #ffffff24!important;border-radius:10px!important;padding:5px 2px!important;min-height:62px!important;font-size:11px!important;line-height:1.18!important;text-align:center}
#wkHub1236 .hp-action img{width:38px;height:38px;object-fit:contain}
#wkHub1236 .hp-list{display:grid;gap:7px;margin-top:8px}#wkHub1236 .hp-ship{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;padding:8px;background:#081625b0;border:1px solid #ffffff20;border-radius:11px}
#wkHub1236 .hp-ship>img{width:44px;height:44px;object-fit:contain;align-self:start}
#wkHub1236 .hp-ship[data-status="returned"],#wkHub1236 .hp-ship[data-status="huntReady"],#wkHub1236 .hp-ship[data-status="expeditionReady"]{border-color:#f4ca70;background:#4b371fdd}
#wkHub1236 .hp-name{display:block;overflow-wrap:anywhere;font-size:14px;line-height:1.2}#wkHub1236 .hp-status{color:#ffe0a1;font-size:12px;margin:4px 0;display:block;overflow-wrap:anywhere}
#wkHub1236 .hp-timer{font-variant-numeric:tabular-nums;color:#bfe4ff;font-size:12px}#wkHub1236 .hp-meter{height:5px;border-radius:6px;background:#ffffff25;overflow:hidden;margin:4px 0}#wkHub1236 .hp-meter>i{display:block;height:100%;background:#72d5b1;border-radius:6px}
html body #wkHub1236 .hp-open{border:1px solid #e2bd7777!important;background:#21394e!important;border-radius:9px!important;padding:6px 8px!important;min-height:40px!important;min-width:0!important;font-size:12px!important;font-weight:750!important;text-align:center!important;white-space:normal!important;display:block;width:100%;margin-top:7px!important}
#wkHub1236 .hp-task{padding:7px 0;border-bottom:1px solid #ffffff1f;font-size:12px;line-height:1.35}#wkHub1236 .hp-task:last-child{border-bottom:0}#wkHub1236 .hp-task b{display:block;overflow-wrap:anywhere}#wkHub1236 .hp-task em{font-style:normal;color:#ffe0a1}#wkHub1236 .hp-tasks summary{cursor:pointer;padding:8px 0;color:#ffdf9a;font-size:12px;font-weight:800}
#wkHub1236 .hp-task.ready{color:#ffe1a2}#wkHub1236 .hp-task.claimed{opacity:.7}
#wkHub1236 .hp-empty{padding:10px 0;font-size:12px;line-height:1.5;color:#dce6ef}
@media(max-width:350px){#wkHub1236 .hp-counts>span{font-size:9px}#wkHub1236 .hp-panel{padding:8px}#wkHub1236 .hp-actions{gap:3px}}

@media(prefers-reduced-motion:reduce){#wkHub1236 *,#wkHubReturn1236{transition:none!important;animation:none!important}}
}

#wkHub1236 .hub-badge[hidden],#wkHub1236 .hub-completed[hidden]{display:none!important}
#wkHub1236 .hub-badge{position:absolute;top:0;right:8%;min-width:22px;height:22px;padding:2px 5px;display:grid;place-items:center;border:1px solid #ffc8b9;border-radius:99px;background:#c83d36;color:#fff;font-size:11px;font-weight:850;box-shadow:0 2px 4px #0009;font-variant-numeric:tabular-nums;pointer-events:none}
#wkHub1236 .hub-completed{display:block;border-radius:6px;background:#123b32e8;border:1px solid #8ed6b7;color:#d0ffe4;font-size:10px;padding:3px 5px;white-space:nowrap;text-shadow:none;pointer-events:none}
#wkHub1236 .hub-harbor{position:relative}#wkHub1236 .hub-harbor .hub-badge{top:-5px;right:-5px}
@media(max-width:760px){
html body.wk-hub-pack1239{overflow:hidden!important}
html body.wk-hub-pack1239 #wkHubReturn1236,html body.wk-hub-pack1239 :is(#mobileBottomNav,.ios-tabbar,.wk-totop){visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-hub-pack1239 #wkCabinPaneDeck{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;z-index:1900!important;overflow:auto!important;overscroll-behavior:contain!important;box-sizing:border-box!important;padding:calc(16px + env(safe-area-inset-top,0px)) 12px calc(16px + env(safe-area-inset-bottom,0px))!important;margin:0!important;background:linear-gradient(#071321df,#071321df),var(--wk-hub-pack-bg1239,none) center/cover no-repeat #071321!important;display:flex!important;flex-direction:column!important;justify-content:safe center!important;align-items:center!important;gap:0!important;border:0!important;border-radius:0!important;transform:none!important}
html body.wk-hub-pack1239 #wkCabinPaneDeck>:not(#wkDkPack):not(#wkDkRules){display:none!important}
html body.wk-hub-pack1239 #wkCabinPaneDeck>#wkDkPack{width:100%!important;max-width:480px!important;min-width:0!important;margin:0!important;position:relative}
html body.wk-hub-pack1239 #wkDkPack:has(>.wk-dk-stage.idle){box-sizing:border-box;background:var(--c-surface,#20354a);color:var(--c-text,#fff);border:1px solid var(--c-accent,#e6b966);border-radius:16px;padding:14px;box-shadow:0 12px 40px #0008}
html body.wk-hub-pack1239 #wkDkPack>.hub-pack-head1239{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 12px;font:800 16px/1.2 system-ui,sans-serif}
html body.wk-hub-pack1239 #wkDkPack>.hub-pack-head1239 button{min-width:44px;min-height:44px;padding:7px;border:1px solid var(--c-line,#668097);border-radius:10px;background:var(--c-surface-2,#294459);color:var(--c-text,#fff);font:700 13px system-ui,sans-serif;cursor:pointer}
html body.wk-hub-pack1239 #wkDkPack>.hub-pack-head1239 button:disabled{opacity:.45;cursor:wait}
html body.wk-hub-pack1239 #wkDkPack>.wk-dk-stage.idle #wkDkCta{display:flex!important;flex-direction:column!important;align-items:stretch!important}
html body.wk-hub-pack1239 #wkDkPack>.wk-dk-stage.idle #wkDkCta>:not(.wk-dk-open){display:none!important}
}
`; d.head.append(css);
  const root=d.createElement('main');root.id='wkHub1236';root.hidden=true;root.setAttribute('aria-label','Главное игровое меню');
  const back=d.createElement('button');back.id='wkHubReturn1236';back.hidden=true;back.type='button';back.textContent='⌂ Главная';back.setAttribute('aria-label','Вернуться на главный экран');
  const art=k=>`<img src="${api.iconPath(k)}" alt="" draggable="false" decoding="async">`;
  const icon=(k,label,extra='')=>`<button type="button" class="hub-entry" data-hub-route="${k}">${art(k)}<span class="hub-label">${label}</span>${extra}</button>`;
  root.innerHTML=`<div class="hub-top"><button type="button" class="hub-player" data-hub-route="profile" aria-label="Мой профиль"><span class="hub-avatar" id="wkHubAvatar1236">?</span><span class="hub-ident"><span class="hub-name" id="wkHubName1236">Игрок</span><span class="hub-title" id="wkHubTitle1236">—</span></span></button><div class="hub-belli" aria-label="Баланс белли"><small>Белли</small><span class="hub-money1248"><img src="assets/webp/currency/coin.webp?v=1184" alt="" width="23" height="23" draggable="false"><strong id="wkHubBelli1236">—</strong></span></div></div><div class="hub-tools"><button type="button" class="hub-tool" aria-label="Настройки" data-hub-route="settings">${art('settings')}</button><button type="button" class="hub-tool" aria-label="Журнал" data-hub-route="journal">${art('journal')}</button><button type="button" class="hub-tool hub-account1248" aria-label="Меню аккаунта" title="Меню аккаунта"><span aria-hidden="true">⋯</span></button></div><div class="hub-scene" data-hub-swipe-zone><div class="hub-col">${icon('articles','Статьи')}${icon('pack','Бесплатный набор','<span class="hub-timer" id="wkHubTimer1236">--:--:--</span><span class="hub-label" id="wkHubPackState1239" hidden></span>')}${icon('achievements','Достижения','<span class="hub-badge" data-hub-count="achievements" hidden></span>')}${icon('progress','Прогресс')}</div><div aria-hidden="true"></div><div class="hub-col">${icon('deck','Колода')}${icon('voyages','Плавания','<span class="hub-badge" data-hub-count="voyages" hidden></span>')}${icon('polls','Опросы','<span class="hub-badge" data-hub-count="polls" hidden></span><span class="hub-completed" data-hub-count="quizCompleted" hidden></span>')}</div></div><div class="hub-bottom"><div class="hub-dots" aria-hidden="true"><i></i><i></i></div><button type="button" class="hub-harbor" data-hub-route="harbor">${art('harbor')}Гавань →</button></div>`;
  root.dataset.scene='home';root.setAttribute('data-hub-swipe-zone','');
  const homeScene=root.querySelector('.hub-scene'), port=d.createElement('section');port.className='hub-port';port.hidden=true;port.setAttribute('aria-label','Гавань');homeScene.after(port);
  const harborButton=root.querySelector('.hub-harbor');
  d.body.append(root,back);root.style.setProperty('--wk-hub-bg',`url("${api.backgroundFor(api.defaultBackground).path}")`);
  const $=id=>d.getElementById(id);const text=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
  let packModal=null, packHadActive=false, owner=null, wantHome=false, routeToken=0, initial=true, active=false, inerted=[], avatarSig='', scene='home', returnScene='home', harborSig='', harborData=null;
  const initialParams=new URLSearchParams(w.__wkHubInitialUrl1236||'');
  const deepLink=!!(w.__wkHubInitialHash1236||initialParams.has('tab')||initialParams.has('article')||initialParams.has('id')||initialParams.has('cab')||initialParams.has('q'));
  function session(){try{return w.__wikiCloud?.session?.()||null;}catch(e){return null;}}
  function loginOpen(){const el=$('wkLogin');return !!(el&&!el.hidden&&el.getClientRects().length);}
  function usable(){return media.matches&&!!session()&&!loginOpen();}
  const identity=s=>s?JSON.stringify([String(s.role||""),String(s.login||"")]):null;
  function legacyInert(on){if(on){inerted=[];for(const el of [d.querySelector('body > header'),$('mobileBottomNav'),d.querySelector('body > .container')])if(el&&!el.inert){el.inert=true;inerted.push(el);}}else{for(const el of inerted)el.inert=false;inerted=[];}}
  function hide(){appearance.close(false);if(active)legacyInert(false);active=false;root.hidden=true;d.body.classList.remove('wk-hub-open1236');back.hidden=!usable();if(typeof shellSync1248==='function')shellSync1248();}
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const formatNum=v=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(v);
  const states={idle:'В гавани',sail:'В плавании',returned:'Ожидает разгрузки',hunt:'На охоте',huntReady:'Охота завершена',waiting:'Ждёт напарника',expedition:'В экспедиции',expeditionReady:'Экспедиция завершена',repair:'На ремонте'};
  const due=x=>['returned','huntReady','expeditionReady'].includes(x.status);
  const underway=x=>['sail','hunt','expedition','waiting'].includes(x.status);
  const meter=(v,m)=>`<div class="hp-meter" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,m?100*v/m:0))}%"></i></div>`;
  const duration=ms=>{const n=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(n/3600);return `${String(h).padStart(2,'0')}:${String(Math.floor(n/60)%60).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;};
  const openBtn=(tab,label,id)=>`<button type="button" class="hp-open" data-hp-tab="${esc(tab)}"${Number.isInteger(id)?` data-hp-ship="${id}"`:''}>${esc(label)}</button>`;
  const action=(route,label)=>`<button type="button" class="hp-action" data-hub-route="${route}">${art(route)}<span>${label}</span></button>`;
  function clearHarbor(){harborData=null;harborSig='';port.replaceChildren();}
  function switchScene(next){
    const changed=scene!==next;scene=next;root.dataset.scene=next;homeScene.hidden=next!=='home';port.hidden=next!=='harbor';
    root.setAttribute('aria-label',next==='harbor'?'Гавань':'Главное игровое меню');
    harborButton.dataset.hubRoute=next==='harbor'?'home':'harbor';
    if(changed||!harborButton.dataset.scene){harborButton.dataset.scene=next;harborButton.innerHTML=next==='harbor'?`${art('harbor')}← Главная`:`${art('harbor')}Гавань →`;}
    appearance.apply();
    if(!harborButton.querySelector('[data-hub-count]'))harborButton.insertAdjacentHTML('beforeend','<span class="hub-badge" data-hub-count="harborTasks" hidden></span>');
    if(changed)root.scrollTop=0;
    if(next==='harbor')refreshHarbor();
  }
  function refreshHarbor(projected){
    if(scene!=='harbor'||!active)return;
    const s=session();let data=null;try{const raw=projected===undefined?w.__wkMobileHarborSnapshot1237?.():projected;if(raw&&s&&s.role!=='guest'&&raw.login===s.login)data=raw;}catch(e){}
    harborData=data;
    const signature=JSON.stringify([s?.login,s?.role,data]);
    if(signature!==harborSig){
      harborSig=signature;
      const expanded=Array.from(port.querySelectorAll('details[open]')).map(x=>x.dataset.period);
      let html=`<div class="hp-head">${art('harbor')}<div><h2>Гавань</h2><span class="hp-muted">Флот, задания и морские путешествия</span></div><button type="button" class="hp-home" data-hub-route="home" aria-label="Вернуться на главный экран">← Главная</button></div>`;
      if(!data){html+=`<div class="hp-panel hp-empty">${s?.role==='guest'?'Гавань доступна участникам после входа.':'Загрузка данных флота…'}</div>`;}
      else{
        const ships=Array.isArray(data.ships)?data.ships:[], backCount=ships.filter(due).length, sailing=ships.filter(underway).length, dock=ships.length-backCount-sailing;
        html+=`<section class="hp-panel"><h3>Мой флот · ${ships.length}</h3><div class="hp-counts"><span><b>${dock}</b>В порту / ремонт</span><span><b>${sailing}</b>В море / ожидание</span><span><b>${backCount}</b>Вернулись</span></div><div class="hp-actions">${action('harborTasks','Задания')}${action('currentVoyages','Плавания')}<button type="button" class="hp-action" data-hp-tab="build">${art('harbor')}Верфь</button></div></section>`;
        html+=`<section class="hp-panel"><h3>Корабли и текущие плавания</h3><div class="hp-list">`;
        if(!ships.length)html+=`<div class="hp-empty">Пока нет кораблей. Построй лодку, чтобы открыть плавания.${openBtn('build','Открыть постройку')}</div>`;
        if(data.building)html+=`<div class="hp-ship">${art('harbor')}<div><b class="hp-name">${esc(data.building.name)} · строится</b><span class="hp-timer" data-hp-end="${Number(data.building.end)||0}"></span>${openBtn('build','К постройке')}</div></div>`;
        for(const x of ships){const label=due(x)?(x.status==='returned'?'К разгрузке':x.status==='huntReady'?'К итогам боя':'К находкам'):x.status==='idle'?'К кораблю':'Открыть плавание / ремонт';html+=`<article class="hp-ship" data-status="${esc(x.status)}">${art('voyages')}<div><b class="hp-name">${esc(x.name)}</b><span class="hp-muted">${esc(x.type)} · прочность ${Math.round(x.hp)}%</span>${meter(x.hp,100)}<span class="hp-status">${esc(states[x.status]||'Статус неизвестен')}</span>${x.status!=='idle'?`<span class="hp-muted">${esc(x.detail)}</span>`:''}${x.end>0&&!due(x)&&x.status!=='waiting'?`<span class="hp-timer" data-hp-end="${Number(x.end)}"></span>`:''}${openBtn(x.status==='idle'?'build':x.tab,label,x.id)}</div></article>`;}
        if(data.stash>0)html+=`<div class="hp-task ready"><b>Добыча автоплаваний: ${Math.floor(data.stash)} рейсов</b>${openBtn('voy','К трюму')}</div>`;
        html+='</div></section>';
        const taskReady=[...(data.daily||[]),...(data.weekly||[])].filter(x=>!x.claimed&&x.current>=x.total).length;
        html+=`<section class="hp-panel hp-tasks"><div class="hp-head">${art('harborTasks')}<div><h3>Задания Гавани</h3><span class="hp-muted">Путь к Ван Пис · ${data.goalDone} из ${data.goalTotal}${taskReady?' · доступно наград: '+taskReady:''}</span></div></div>${meter(data.goalDone,data.goalTotal)}`;
        html+=data.goal?`<div class="hp-task"><b>${esc(data.goal.title)}</b>${meter(data.goal.current,data.goal.total)}<span class="hp-muted">${data.goal.current} из ${data.goal.total} · ${esc(data.goal.reward)}</span></div>`:'<div class="hp-task">Все главные цели выполнены.</div>';
        for(const [key,title,rows] of [['daily','Задания дня',data.daily],['weekly','Задания недели',data.weekly]]){if(!rows){html+=`<div class="hp-muted hp-task">${title}: ${ships.length?'открой доску для обновления':'после постройки лодки'}</div>`;continue;}const count=rows.filter(x=>x.claimed).length,ready=rows.filter(x=>!x.claimed&&x.current>=x.total).length;html+=`<details data-period="${key}"${expanded.includes(key)||ready?' open':''}><summary>${title} · ${count}/${rows.length}${ready?' · '+ready+' к получению':''}</summary>${rows.map(x=>`<div class="hp-task ${x.claimed?'claimed':x.current>=x.total?'ready':''}"><b>${esc(x.title)}</b>${meter(x.current,x.total)}<span class="hp-muted">${x.current} из ${x.total} · ${formatNum(x.reward)} белли</span><em>${x.claimed?'Получено':x.current>=x.total?'Награда доступна':'Выполняется'}</em></div>`).join('')}</details>`;}
        html+=openBtn('quest','Открыть доску заданий')+'</section>';
      }
      port.innerHTML=html;
    }
    for(const el of port.querySelectorAll('[data-hp-end]'))text(el,'Осталось '+duration(+el.dataset.hpEnd-Date.now()));
  }
  function badge(key,n,label){
    const el=root.querySelector(`[data-hub-count="${key}"]`);if(!el)return;
    const count=Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
    el.hidden=!count;
    if(count){text(el,key==='quizCompleted'?'✓ '+count+'/6':count>99?'99+':String(count));el.setAttribute('aria-label',label+': '+count);el.title=label+': '+count;}else{el.removeAttribute('aria-label');el.removeAttribute('title');}
  }
  function rewardIndicators(s,data){
    let r=null,h=null;
    if(data&&s.role!=='guest'){
      try{const a=w.__wkMobileRewardSnapshot1239?.();if(a?.login===s.login)r=a;}catch(e){}
      try{const a=w.__wkMobileHarborSnapshot1237?.();if(a?.login===s.login)h=a;}catch(e){}
    }
    badge('achievements',r?.achievements,'Незабранные награды за достижения');
    badge('polls',r?.examPacks,'Наградные наборы за экзамены');
    badge('quizCompleted',r?.quizCompleted,'Выполненные задания опросов (награды начисляются автоматически)');
    badge('voyages',h?.ships?.filter(due).length,'Корабли с завершённым плаванием или охотой');
    badge('harborTasks',h&&scene==='home'?[...(h.daily||[]),...(h.weekly||[])].filter(x=>!x.claimed&&x.current>=x.total).length:0,'Незабранные награды Гавани');return h;
  }
  function clearPackModal(){packModal=null;packHadActive=false;d.body.classList.remove('wk-hub-pack1239');d.body.style.removeProperty('--wk-hub-pack-bg1239');d.querySelector('#wkDkPack>.hub-pack-head1239')?.remove();}
  function closePackModal(){if(!packModal||w.__wkMobilePackCheck1239?.()||$('wkDkRules'))return;const h=$('wkDkPack');if(h?.querySelector('.wk-dk-stage:not(.idle)'))return;clearPackModal();home();}
  function syncPackModal(){
    if(!packModal)return;
    const ss=session(), pane=$('wkCabinPaneDeck');
    if(!media.matches||!ss||ss.login!==packModal.login||packModal.token!==routeToken||!pane||!pane.getClientRects().length){clearPackModal();return;}
    const host=pane.querySelector('#wkDkPack'), stage=host?.querySelector('.wk-dk-stage');
    if(!stage)return;
    if(!d.body.classList.contains('wk-hub-pack1239')){d.body.style.setProperty('--wk-hub-pack-bg1239',root.style.getPropertyValue('--wk-hub-bg'));d.body.classList.add('wk-hub-pack1239');}
    const opening=!stage.classList.contains('idle');
    if(opening){packHadActive=true;host.querySelector('.hub-pack-head1239')?.remove();return;}
    if(packHadActive){closePackModal();return;}
    let head=host.querySelector('.hub-pack-head1239');
    if(!head){head=d.createElement('div');head.className='hub-pack-head1239';head.innerHTML='<span>Бесплатный набор</span><button type="button" aria-label="Закрыть окно набора">Закрыть</button>';host.prepend(head);head.querySelector('button').addEventListener('click',closePackModal);}
    const disabled=!!w.__wkMobilePackCheck1239?.();head.querySelector('button').disabled=disabled;
  }
  d.addEventListener('keydown',e=>{if(e.key==='Escape'&&packModal){closePackModal();}});
  // Existing pack renderer may replace the host after cloud checks or card animations.
  d.addEventListener('click',e=>{if(packModal&&e.target.closest('#wkDkPack'))w.setTimeout(syncPackModal,0);},true);
  function clearPlayer(){avatarSig="";$("wkHubAvatar1236").textContent="?";text($("wkHubName1236"),"Игрок");text($("wkHubTitle1236"),"—");text($("wkHubBelli1236"),"—");text($("wkHubTimer1236"),"--:--:--");$("wkHubTimer1236").classList.remove("ready");$("wkHubPackState1239").hidden=true;text($("wkHubPackState1239"),"");for(const el of root.querySelectorAll("[data-hub-count]")){el.hidden=true;el.textContent="";el.removeAttribute("title");el.removeAttribute("aria-label");}}
  function refresh(){
    if(!active)return;appearance.apply();const s=session();if(!s||identity(s)!==owner){clearPlayer();return;}
    let snap=null;try{snap=w.__wkMobileHomeSnapshot1236?.();}catch(e){console.warn("mobile snapshot",e);}const data=snap&&snap.login===s.login&&s.role!=='guest'?snap:null;
    text($('wkHubName1236'),String(s.name||s.login||'Гость'));
    text($('wkHubTitle1236'),data?(data.title||'Без титула'):(s.role==='guest'?'Гость':'Загрузка профиля…'));
    text($('wkHubBelli1236'),data?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0}).format(data.belli):'—');
    let av='';try{if(s.role!=='guest')av=w.__wkAvHTML?.(s.login)||'';}catch(e){}
    const sig=String(s.login)+'|'+av+'|'+s.name;if(sig!==avatarSig){avatarSig=sig;const host=$('wkHubAvatar1236');if(av)host.innerHTML=av;else host.textContent=String(s.name||s.login||'?').charAt(0).toUpperCase();}
    const label=data?duration(data.remainingMs):'--:--:--';
    const timer=$('wkHubTimer1236'), status=$('wkHubPackState1239');text(timer,label);timer.classList.toggle('ready',!!data&&(data.pendingPack||data.remainingMs<=0));
    const statusText=data?(data.pendingPack?'Досмотреть':data.remainingMs<=0?'Готов к открытию':''):'';text(status,statusText);status.hidden=!statusText;
    const harbor=rewardIndicators(s,data);if(scene==='harbor')refreshHarbor(harbor);
  }
  function show(){if(!usable()){hide();return;}routeToken++;if(!active)legacyInert(true);active=true;root.hidden=false;back.hidden=true;d.body.classList.add('wk-hub-open1236');switchScene(controller.getState().scene);refresh();if(typeof shellSync1248==='function')shellSync1248();}
  function notice(s){if(typeof w.__wkToast==='function')w.__wkToast(s);else console.warn(s);}
  function retry(token,fn,n=0){if(token!==routeToken||!usable()||identity(session())!==owner)return;try{if(fn())return;}catch(e){console.warn('mobile route',e);}if(n<30)w.setTimeout(()=>retry(token,fn,n+1),100);else {notice('Раздел не загрузился. Вернись на главный экран и попробуй снова.');if(typeof shellSync1248==='function')shellSync1248();}}
  function openCab(k,token){if(typeof w.switchTab!=='function')return false;w.switchTab('favorites');retry(token,()=>{const b=d.querySelector(`#favoritesSection .cabin-subnav [data-cabin-tab="${k}"],#favoritesSection .cabin-subnav [data-wk-cabin-tab="${k}"]`);if(k==='overview'){if(typeof w.__wkCabOpen==='function'){w.__wkCabOpen('overview');return true;}const o=d.querySelector('#favoritesSection .wk-ov-tab');if(o){o.click();return true;}return false;}if(!b)return false;if(d.documentElement.classList.contains('ios-app')&&typeof w.__wkCabOpen==='function')w.__wkCabOpen(k);else b.click();return true;});return true;}
  function go(route,tab,ship){
    if(route==='settings'){try{if(appearance.open()!==false)return;}catch(e){console.warn('mobile appearance',e);}controller.dispatch({type:'back'});go('legacySettings');return;}
    if(route==='journal'){const b=$('wkNoticeButton1187');controller.dispatch({type:'back'});if(b&&!b.hidden){b.click();}else notice('Журнал доступен после загрузки колоды участника.');return;}
    returnScene=scene;back.textContent=returnScene==='harbor'?'← Гавань':'⌂ Главная';back.setAttribute('aria-label',returnScene==='harbor'?'Вернуться в Гавань':'Вернуться на главный экран');
    const token=++routeToken;wantHome=false;pending1248={route,until:Date.now()+3200,token};hide();
    const legacyTab={articles:'characters',story:'story',fruits:'fruits',rewards:'rewards',useful:'useful'}[route];
    if(legacyTab){retry(token,()=>{if(typeof w.switchTab!=='function')return false;w.switchTab(legacyTab);return true;});return;}
    if(route==='deck'||route==='pack'){retry(token,()=>{if(typeof w.wkOpenDeckTab!=='function')return false;if(typeof w.__wkMobileDeckEntry1238==='function')w.__wkMobileDeckEntry1238();w.wkOpenDeckTab();if(route==='pack')retry(token,()=>{const p=$('wkCabinPaneDeck');if(!p||!p.getClientRects().length)return false;const pack=$('wkDkPack');if(pack&&pack.getClientRects().length&&pack.querySelector('.wk-dk-stage')){if(session()?.role==='guest'){pack.scrollIntoView({block:'center',behavior:'auto'});return true;}packModal={login:session().login,token};packHadActive=false;syncPackModal();return true;}const me=p.querySelector('[data-tx="tab"][data-t="me"]');if(me&&!me.classList.contains('on')&&!me.classList.contains('active')&&!me.dataset.hubPackTried1236){me.dataset.hubPackTried1236='1';me.click();}if(p.querySelector('.wk-dk-gate'))return true;return false;});return true;});return;}
    if(['voyages','harborTasks','currentVoyages','harborLegacy'].includes(route)){retry(token,()=>{if(typeof w.wkOpenShipTab!=='function')return false;let target=tab||(route==='harborTasks'?'quest':null);if(!target&&route==='currentVoyages'){const a=harborData?.ships||[];const x=a.find(due)||a.find(underway)||a.find(x=>x.status==='repair');target=x?.tab||'voy';ship=x?.id;}if(target&&typeof w.__wkMobileHarborTab1237==='function')w.__wkMobileHarborTab1237(target,ship);w.wkOpenShipTab();return true;});return;}
    if(route==='legacySettings'){retry(token,()=>{if(typeof w.__wikiOpenSettings!=='function')return false;w.__wikiOpenSettings();return true;});return;}
    const cab={profile:'overview',achievements:'arcs',progress:'storyline',polls:'quiz'}[route];if(cab)retry(token,()=>openCab(cab,token));
  }
  let appearance;try{appearance=w.WKMobileBackground1240.mount(root,{session,onClose(){if(active&&controller.getState().screen==='settings')controller.dispatch({type:'back'});},onGeneral(){go('legacySettings');}});}catch(e){root.remove();back.remove();css.remove();console.warn('Mobile hub unavailable; legacy navigation retained',e);return;}
  const controller=api.mount(root,{media,render(s){if(!active)return;const route=s.modal||s.screen;if(route)go(route);else switchScene(s.scene);},onInactive(){routeToken++;hide();back.hidden=true;}});
  port.addEventListener('click',e=>{const b=e.target.closest('[data-hp-tab]');if(!b||!active||scene!=='harbor')return;go('harborLegacy',b.dataset.hpTab,b.hasAttribute('data-hp-ship')?Number(b.dataset.hpShip):undefined);});
  function home(){pending1248=null;clearPackModal();if(!usable())return;const next=returnScene;controller.dispatch({type:'reset'});if(next==='harbor')controller.dispatch({type:'open',route:'harbor'});wantHome=true;show();root.querySelector(next==='harbor'?'.hub-harbor':'.hub-player').focus({preventScroll:true});}
  back.addEventListener('click',home);
  function update(){const s=session();appearance.sync(s);const who=identity(s);if(who!==owner){pending1248=null;if(shell1248)closeAccount1248();clearPackModal();owner=who;routeToken++;clearPlayer();returnScene='home';back.textContent='⌂ Главная';back.setAttribute('aria-label','Вернуться на главный экран');clearHarbor();wantHome=!!who&&(!initial||!deepLink);if(who)initial=false;hide();controller.dispatch({type:'reset'});}if(!usable()){clearPackModal();if(active)hide();clearPlayer();clearHarbor();back.hidden=true;return;}if(wantHome&&!active){controller.dispatch({type:'reset'});show();}else if(!active)back.hidden=false;syncPackModal();refresh();if(typeof shellSync1248==='function')shellSync1248();}
  media.addEventListener('change',()=>{if(!media.matches){pending1248=null;clearPackModal();wantHome=false;hide();back.hidden=true;}else{wantHome=true;returnScene='home';controller.dispatch({type:'reset'});update();}});
  // Explicit deep links and browser navigation must not be covered by the hub.
  w.addEventListener('popstate',()=>{pending1248=null;clearPackModal();wantHome=false;routeToken++;hide();});
  w.addEventListener('wk-deck-changed',update);w.addEventListener('wk-exam-pack-change1149',update);d.addEventListener('wk-avatars-changed',update);w.addEventListener('storage',update);d.addEventListener('visibilitychange',()=>{if(!d.hidden)update();});
  // Push notification routes open the legacy screen directly.
  w.navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.kind==='wk-push-open1189'){clearPackModal();wantHome=false;routeToken++;hide();}});
  w.setInterval(()=>{if(!d.hidden&&media.matches)update();},1000);
  w.setInterval(()=>{if(packModal&&!d.hidden)syncPackModal();},150);
  // Single mobile shell: only the navigation chrome is replaced, never the article or game DOM.
  var pending1248=null, shell1248, articleNav1248, load1248, menu1248, menuParent1248;
  const sections1248=[['characters','Персонажи','Персонажі'],['fruits','Плоды','Плоди'],['rewards','Награды','Нагороди'],['useful','Полезное','Корисне'],['story','Сюжет','Сюжет']];
  const shellStyle1248=d.createElement('style');shellStyle1248.id='wk-game-shell-css1248';shellStyle1248.textContent=`
#wkGameTop1248,#wkGameArticles1248,#wkGameLoading1248{display:none}
#wkGameTop1248[hidden],#wkGameArticles1248[hidden],#wkGameLoading1248[hidden]{display:none!important}
@media(max-width:760px){
#wkHub1236 .hub-money1248{display:flex;align-items:center;justify-content:flex-end;gap:5px;min-width:0}
#wkHub1236 .hub-money1248 img{width:23px!important;height:23px!important;flex:none;object-fit:contain}
#wkHub1236 .hub-money1248 strong{overflow:hidden;text-overflow:ellipsis;min-width:0}
#wkHub1236 .hub-account1248 span{font-size:24px;font-weight:800;line-height:1}
html:root:root body.wk-game-mobile1248>header,html:root:root body.wk-game-mobile1248 :is(#mobileBottomNav,.ios-tabbar,.ios-large,.mobile-swipe-hint){display:none!important;visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-game-mobile1248 :is(.wk-grp,#wkNoticeButton1187){display:none!important}
/* Override legacy density rules with repeated IDs, not just the older single-ID selector. */
html:root:root body.wk-game-mobile1248 #mobileBottomNav#mobileBottomNav#mobileBottomNav{display:none!important;visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-game-mobile1248 #wkCabinPaneDeck#wkCabinPaneDeck#wkCabinPaneDeck .wk-dbar:has(.wk-mdeck1238)>:is(.wk-db-main,.wk-db-sub){display:none!important}
html:root:root body.wk-game-mobile1248 #wkCabinPaneDeck#wkCabinPaneDeck .wk-sh-bal.wk-sh-bal{display:flex!important;justify-content:space-between;align-items:center}

html:root:root body.wk-game-mobile1248.wk-game-page1248:not(.wk-hub-pack1239):not(.wk-pack-open) #wkGameTop1248:not([hidden]){position:sticky!important;top:0!important;z-index:850!important;display:flex!important;align-items:center;gap:6px;min-height:54px;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 6px!important;box-sizing:border-box;background:var(--c-surface,var(--panel,#17283c));color:var(--c-text,var(--text,#f3f6fb));border-bottom:1px solid var(--c-line,#607187);box-shadow:0 3px 12px #0002}
#wkGameTop1248 button{display:grid!important;place-items:center;min-height:44px!important;min-width:44px!important;padding:5px!important;margin:0!important;border-radius:11px!important;border:1px solid var(--c-line,#61758b)!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;color:var(--c-text,var(--text,#fff))!important;box-shadow:none!important;font:700 14px/1.15 system-ui,sans-serif!important;cursor:pointer}
#wkGameTop1248 button[hidden]{display:none!important}
html:root:root body #wkGameTop1248 #wkHubReturn1236:not([hidden]){position:static!important;inset:auto!important;z-index:auto!important;min-width:44px!important;padding:5px!important;border-radius:11px!important;box-shadow:none!important;white-space:nowrap;font:700 12px/1.1 system-ui,sans-serif!important;color:var(--c-text,var(--text,#fff))!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;border:1px solid var(--c-line,#61758b)!important}
#wkGameTop1248 #wkHubReturn1236 img{width:26px;height:26px;object-fit:contain;margin:0 auto}
#wkGameTop1248 .game-title1248{min-width:0;flex:1;display:flex;align-items:center;gap:7px;overflow:hidden}
#wkGameTop1248 .game-title1248 img{width:33px;height:33px;object-fit:contain;flex:none}
#wkGameTop1248 .game-title1248 b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:800 15px/1.2 system-ui,sans-serif}
#wkGameTop1248 .game-fav1248[aria-pressed=true]{color:#d6a53e!important;border-color:#d6a53e!important}
html:root:root body.wk-game-mobile1248.wk-game-page1248>.container{padding-top:8px!important;padding-bottom:calc(22px + env(safe-area-inset-bottom,0px))!important;min-width:0}
html:root:root body.wk-game-articles1248.wk-game-page1248>.container{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}
html:root:root body.wk-game-mobile1248.wk-mobile-deck1238.wk-game-page1248>.container{padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}
html:root:root body.wk-game-articles1248.wk-game-page1248 #wkGameArticles1248:not([hidden]){position:fixed!important;inset:auto 0 0!important;z-index:750!important;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:6px 5px calc(6px + env(safe-area-inset-bottom,0px))!important;box-sizing:border-box;background:var(--c-surface,var(--panel,#17283c));border-top:1px solid var(--c-line,#607187);box-shadow:0 -4px 15px #0002}
#wkGameArticles1248 button{display:flex!important;align-items:center;justify-content:center;min-width:0!important;min-height:48px!important;margin:0!important;padding:5px 1px!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center;font:700 clamp(10px,2.7vw,13px)/1.15 system-ui,sans-serif!important;text-transform:none!important;letter-spacing:0!important;color:var(--c-text,var(--text,#fff))!important;background:transparent!important;border:1px solid transparent!important;border-radius:10px!important;box-shadow:none!important}
#wkGameArticles1248 button[aria-current=page]{border-color:var(--c-accent,#dcb86f)!important;background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--c-surface,#20354a))!important}
html:root:root body.wk-game-mobile1248 :is(#wkGameTop1248,#wkGameArticles1248) button:focus-visible{outline:2px solid var(--c-accent,#e6b966)!important;outline-offset:1px}
html:root:root body.wk-game-mobile1248.wk-game-deck1248 #favoritesSection :is(.cabin-subnav,.ios-cab-menu),html:root:root body.wk-game-mobile1248.wk-game-ship1248 #favoritesSection :is(.cabin-subnav,.ios-cab-menu){display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-secs{position:relative!important;top:auto!important;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;padding:6px!important;border:1px solid var(--c-line,#607187)!important;border-radius:13px!important;background:var(--c-surface,var(--panel,#17283c))!important;overflow:visible!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-secs button{min-height:44px!important;min-width:0!important;white-space:normal!important;padding:6px!important;border-radius:9px!important;font:700 12px/1.15 system-ui,sans-serif!important;box-shadow:none!important;border:1px solid var(--c-line,#607187)!important;background:var(--c-surface-2,var(--c-surface,#20354a))!important;color:var(--c-text,var(--text,#fff))!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-secs button.on{border-color:var(--c-accent,#dcb86f)!important;background:color-mix(in srgb,var(--c-accent,#dcb86f) 18%,var(--c-surface,#20354a))!important}
html:root:root body.wk-game-mobile1248.wk-game-ship1248 #wkCabinPaneDeck .wk-shp-nav{position:relative!important;top:auto!important}
html:root:root body.wk-game-mobile1248 :is(.wk-sh-bal.wk-sh-bal){display:flex!important;justify-content:space-between;align-items:center;gap:6px;margin:8px 0;padding:8px 10px;border-radius:10px;background:var(--c-surface,#20344a)}
html:root:root body.wk-game-mobile1248 #wkHdrBelli{display:none!important}
html:root:root body.wk-game-mobile1248.wk-game-loading1248>.container{visibility:hidden!important;pointer-events:none!important}
html:root:root body.wk-game-mobile1248.wk-game-loading1248 #wkGameLoading1248:not([hidden]){display:grid!important;place-items:center;min-height:120px;color:var(--c-text,var(--text,#fff));font:700 15px system-ui,sans-serif}
html:root:root body.wk-game-mobile1248>#wkMeMenu:not([hidden]){display:block!important;position:fixed!important;inset:var(--wk-game-menu-top1248,calc(62px + env(safe-area-inset-top,0px))) 10px auto auto!important;z-index:2400!important;width:min(320px,calc(100vw - 20px))!important;max-height:calc(100dvh - var(--wk-game-menu-top1248,62px) - 12px)!important;overflow:auto!important;background:var(--c-surface,var(--panel,#17283c))!important;color:var(--c-text,var(--text,#fff))!important;border:1px solid var(--c-line,#607187)!important;border-radius:13px!important;box-shadow:0 12px 40px #0007;padding:8px!important}
html:root:root body.wk-game-mobile1248>#wkMeMenu button{display:block!important;width:100%!important;min-height:44px!important;white-space:normal!important;text-align:left!important;padding:8px!important;color:inherit!important}
html:root:root body.wk-game-mobile1248>#wkMeMenu[hidden]{display:none!important}
html:root:root body.wk-game-mobile1248.wk-hub-pack1239 :is(#wkGameTop1248,#wkGameArticles1248),html:root:root body.wk-game-mobile1248.wk-pack-open :is(#wkGameTop1248,#wkGameArticles1248){display:none!important}
@media(max-width:350px){#wkGameTop1248 .game-title1248 img{display:none}#wkGameTop1248 .game-title1248 b{font-size:13px}#wkGameTop1248{gap:4px!important}}
}
`;d.head.append(shellStyle1248);
  shell1248=d.createElement('div');shell1248.id='wkGameTop1248';shell1248.hidden=true;shell1248.setAttribute('role','navigation');shell1248.setAttribute('aria-label','Игровой раздел');
  shell1248.innerHTML=`<button type="button" class="game-article-back1248" aria-label="Назад к списку" hidden>←</button><span class="game-title1248"><img alt="" draggable="false"><b>Статьи</b></span><button type="button" class="game-fav1248" aria-label="В избранное" hidden>☆</button><button type="button" class="game-search1248" aria-label="Глобальный поиск">⌕</button><button type="button" class="game-account1248" aria-label="Меню аккаунта">⋯</button>`;
  shell1248.prepend(back);const container1248=d.querySelector('body > .container');if(container1248)container1248.before(shell1248);else d.body.prepend(shell1248);
  articleNav1248=d.createElement('nav');articleNav1248.id='wkGameArticles1248';articleNav1248.hidden=true;articleNav1248.setAttribute('aria-label','Категории статей');articleNav1248.innerHTML=sections1248.map(([k,label])=>`<button type="button" data-game-article="${k}">${label}</button>`).join('');d.body.append(articleNav1248);
  load1248=d.createElement('div');load1248.id='wkGameLoading1248';load1248.hidden=true;load1248.setAttribute('role','status');load1248.textContent='Загрузка раздела…';shell1248.after(load1248);
  const activeSection1248=()=>d.querySelector('body > .container > .section.active');
  const visible1248=e=>!!(e&&!e.hidden&&e.getClientRects().length&&w.getComputedStyle(e).display!=='none'&&w.getComputedStyle(e).visibility!=='hidden');
  const article1248=sec=>sec&&Array.from(sec.querySelectorAll(':scope > .article')).find(visible1248);
  function closeAccount1248(restore=false){if(menu1248){menu1248.hidden=true;if(restore&&menuParent1248?.isConnected&&menu1248.isConnected){menuParent1248.append(menu1248);menu1248=null;menuParent1248=null;}}}
  function openAccount1248(e){e.stopPropagation();if(!usable())return;const btn=$('wkMe'),menu=$('wkMeMenu');if(!btn||!menu){notice('Меню аккаунта ещё загружается.');return;}if(menu.parentNode!==d.body){menuParent1248=menu.parentNode;d.body.append(menu);}menu1248=menu;menu.style.setProperty("--wk-game-menu-top1248",Math.ceil(e.currentTarget.getBoundingClientRect().bottom+6)+"px");btn.click();}
  root.querySelector('.hub-account1248').addEventListener('click',openAccount1248);shell1248.querySelector('.game-account1248').addEventListener('click',openAccount1248);
  shell1248.querySelector('.game-search1248').addEventListener('click',()=>{if(typeof w.openGlobalSearch==='function')w.openGlobalSearch();else d.querySelector('.global-search-mobile-trigger')?.click();});
  function favTarget1248(a){return a?.querySelector('.article-topbar .favorite-button,.article-topbar [id$="ArticleFavorite"] button');}
  shell1248.querySelector('.game-fav1248').addEventListener('click',()=>{favTarget1248(article1248(activeSection1248()))?.click();scheduleShell1248();});
  shell1248.querySelector('.game-article-back1248').addEventListener('click',()=>{const a=article1248(activeSection1248());if(!a)return;const b=a.querySelector('.back-button');if(b)b.click();else if(typeof w.switchTab==='function')w.switchTab(activeSection1248().id.replace(/Section$/,''));scheduleShell1248();});
  articleNav1248.addEventListener('click',e=>{const b=e.target.closest('[data-game-article]');if(!b||active||!usable()||typeof w.switchTab!=='function')return;const k=b.dataset.gameArticle;if(!sections1248.some(x=>x[0]===k))return;if(activeSection1248()?.id===k+'Section'&&!article1248(activeSection1248()))return;pending1248=null;routeToken++;w.switchTab(k);w.scrollTo(0,0);shellSync1248();});
  back.addEventListener('click',()=>closeAccount1248());
  function shellSync1248(){
    if(!shell1248)return;
    const on=usable(),page=on&&!active,body=d.body;
    body.classList.toggle('wk-game-mobile1248',on);body.classList.toggle('wk-game-page1248',page);
    if(!on)closeAccount1248(true);
    const sec=activeSection1248(),key=sec?.id.replace(/Section$/,'')||'',group=sections1248.find(x=>x[0]===key),a=page&&article1248(sec),pane=$('wkCabinPaneDeck');
    // Visibility is calculated after clearing the previous loading veil (otherwise it would hide its own readiness check).
    const paneReady=!!(pane&&!pane.hidden&&pane.getClientRects().length&&w.getComputedStyle(pane).display!=='none'&&key==='favorites');
    const ship=page&&paneReady&&!!w.__wkShipOn?.(),deck=page&&paneReady&&!ship;
    body.classList.toggle('wk-game-articles1248',!!(page&&group));body.classList.toggle('wk-game-deck1248',!!deck);body.classList.toggle('wk-game-ship1248',!!ship);
    if(pending1248&&(pending1248.token!==routeToken||!page||Date.now()>=pending1248.until))pending1248=null;
    const expect=pending1248?.route;
    const waitDeck=expect==='deck'||expect==='pack',waitShip=['voyages','harborTasks','currentVoyages','harborLegacy'].includes(expect);
    if((waitDeck&&deck)||(waitShip&&ship)||(expect&&!waitDeck&&!waitShip))pending1248=null;
    const loading=!!(page&&pending1248&&(waitDeck||waitShip));body.classList.toggle('wk-game-loading1248',loading);load1248.hidden=!loading;
    const pack=body.classList.contains('wk-hub-pack1239')||body.classList.contains('wk-pack-open');
    shell1248.hidden=!page||pack;articleNav1248.hidden=!page||!group||pack||loading;
    if(!page)return;
    const uk=/^uk/i.test(d.documentElement.lang||'')||body.classList.contains('lang-uk');
    for(const b of articleNav1248.querySelectorAll('button')){const r=sections1248.find(x=>x[0]===b.dataset.gameArticle);text(b,r[uk?2:1]);const v=r[0]===key?'page':'false';if(b.getAttribute('aria-current')!==v)b.setAttribute('aria-current',v);}
    const cabTitle=d.querySelector('.ios-large h1')?.textContent?.trim();
    const title=loading?(waitShip?'Верфь':'Колода'):group?(a?(a.querySelector('h1')?.textContent?.trim()||group[uk?2:1]):'Статьи'):ship?'Верфь':deck?'Колода':cabTitle||'Каюта';
    text(shell1248.querySelector('.game-title1248 b'),title);const im=shell1248.querySelector('.game-title1248 img'),path=api.iconPath(group?'articles':ship||waitShip&&loading?'harbor':deck||waitDeck&&loading?'deck':'journal');if(im.getAttribute('src')!==path)im.setAttribute('src',path);
    const fb=favTarget1248(a),fav=shell1248.querySelector('.game-fav1248'),isFav=!!(fb&&(/★|в избранном|убрать/i.test(fb.textContent)||fb.classList.contains('active')||fb.classList.contains('is-favorite')));fav.hidden=!fb;fav.setAttribute('aria-pressed',String(isFav));fav.setAttribute('aria-label',isFav?'Убрать из избранного':'В избранное');text(fav,isFav?'★':'☆');shell1248.querySelector('.game-article-back1248').hidden=!a;
    // Do not overwrite or duplicate the existing back handler; keep the return destination.
    const label=returnScene==='harbor'?'Гавань':'Главная';if(back.textContent!=='← '+label)back.textContent='← '+label;
    back.hidden=false;
  }
  let shellFrame1248=0;function scheduleShell1248(){if(shellFrame1248)return;shellFrame1248=w.requestAnimationFrame(()=>{shellFrame1248=0;shellSync1248();});}
  // Watch only route-related mutations, not animations or every image change.
  const shellObserver1248=new MutationObserver(ms=>{if(ms.some(m=>{const t=m.target;return t===d.body||t===d.documentElement||t.matches?.('.container > .section,.container > .section > .article,#wkCabinPaneDeck,.cabin-new-shell,.ios-large h1')||m.type==='childList'&&Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.matches?.('#wkCabinPaneDeck,.article,.section,.ios-large')||n.querySelector?.('#wkCabinPaneDeck')));}))scheduleShell1248();});
  shellObserver1248.observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden']});
  d.addEventListener('click',scheduleShell1248,true);w.addEventListener('resize',scheduleShell1248);w.addEventListener('popstate',scheduleShell1248);w.setInterval(()=>{if(!d.hidden&&media.matches)shellSync1248();},250);

  update();
})(window,document);
