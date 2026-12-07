/* wk-static-js v1594: desktop-only Panorama home; existing game routes remain authoritative. */
(function(w,d){'use strict';
 const mode=w.WKInterfaceMode1299,hub=w.WKMobileHub1233;if(!mode||!hub)return;
 const panoModuleBuild1378=d.currentScript?.dataset.wkStaticJs||'';
 const panoBuild1378=()=>{const m=typeof WIKI_VERSION==='undefined'?null:/·\s*(\d+)\s*$/.exec(String(WIKI_VERSION));const fallback=/^\d+$/.test(panoModuleBuild1378)?panoModuleBuild1378:'';return 'One Piece · '+(m?'v'+m[1]:fallback?'v'+fallback:'версия не определена')+' · Панорама';};
 const items=[...new Map([...hub.dockFor1378('home'),...hub.dockFor1378('harbor'),...hub.dockFor1378('bases')].map(x=>[x[0],x])).values()];
 const session=()=>{try{return w.__wikiCloud?.session?.()||null;}catch(e){return null;}};
 const owner=s=>s?JSON.stringify([s.role,s.login,s.uid||'']):'';
 const set=(el,v)=>{v=String(v);if(el.textContent!==v)el.textContent=v;};
 const fmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
 const visible=el=>!!(el&&!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
 const busy=()=>d.body.classList.contains('wiki-editor-open')||d.body.classList.contains('wk-pack-open')||!!d.querySelector('dialog[open],#wikiEditorOverlay.open,#wkArOv')||visible(d.querySelector('#wkDkPack .wk-dk-stage:not(.idle):not(.fin)'));
 const toast=t=>{if(w.__wkToast)w.__wkToast(t);else console.warn(t);};
 const img=k=>hub.iconPath(k)?`<img src="${hub.iconPath(k)}" alt="" draggable="false" decoding="async" loading="lazy">`:'';
 const entry=([k,t,f])=>`<button type="button" class="pano-entry" data-pano="${k}">${img(k)||'<img hidden alt="">'}<i aria-hidden="true" class="pano-fallback">${f}</i><span class="pano-entry-caption1317"><span>${t}</span>${k==='pack'?'<small data-pano-timer>--:--</small><i class="pano-pack-ready1326" hidden aria-hidden="true"></i>':''}</span>${k==='friends'?'<i class="pano-trade1324" hidden aria-hidden="true"></i>':''}${['voyages','polls','achievements','harborTasks'].includes(k)?`<i class="pano-count1328" data-pano-count="${k}" hidden aria-hidden="true"></i>`:''}${k==='polls'?'<i class="pano-completed1328" data-pano-count="quizCompleted" hidden aria-hidden="true"></i>':''}</button>`;
 // v1473: read-only desktop HUD. Positions/collapse are local UI preferences, never game saves.
 function mountStatusPanels1473(root,signal){
   const doc=root.ownerDocument,win=doc.defaultView,layer=doc.createElement('div');layer.className='pano-widgets1473';layer.hidden=true;root.append(layer);
   const defaults={ships:{x:1,y:0,collapsed:false},bases:{x:0,y:0,collapsed:false},exp:{x:.5,y:0,collapsed:false}};
   const clamp=(n)=>Math.max(0,Math.min(1,n)), listen=(el,k,fn)=>el.addEventListener(k,fn,{signal});
   const make=(tag,cls,txt)=>{const el=doc.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;};
   const button=(cls,txt,label)=>{const b=make('button',cls,txt);b.type='button';b.title=label;b.setAttribute('aria-label',label);return b;};
   let state={},key=null,drag=null,serial=0,rows=[],lastSig='',data=null;
   const panels={};
   function save(){if(!key)return;try{win.localStorage.setItem(key,JSON.stringify(state));}catch(e){}}
   function load(next){if(next===key)return;finish();key=next;let raw={};try{raw=JSON.parse(win.localStorage.getItem(key)||'{}')||{};}catch(e){}state={};for(const id of Object.keys(defaults)){const p=raw[id]||{},f=defaults[id];state[id]={x:Number.isFinite(p.x)?clamp(p.x):f.x,y:Number.isFinite(p.y)?clamp(p.y):f.y,collapsed:p.collapsed===true};applyCollapsed(id);}lastSig='';data=null;rows=[];}
   function applyCollapsed(id){const p=panels[id],c=state[id].collapsed;p.body.hidden=c;p.panel.dataset.collapsed=String(c);p.toggle.textContent=c?'+':'−';p.toggle.setAttribute('aria-expanded',String(!c));p.toggle.title=(c?'Развернуть: ':'Свернуть: ')+p.title;p.toggle.setAttribute('aria-label',p.toggle.title);}
   function limits(p){return [Math.max(0,layer.clientWidth-p.offsetWidth),Math.max(0,layer.clientHeight-p.offsetHeight)];}
   function place(id){if(layer.hidden||root.hidden||!state[id])return;const p=panels[id].panel,[mx,my]=limits(p);p.style.left=Math.round(mx*state[id].x)+'px';p.style.top=Math.round(my*state[id].y)+'px';}
   function layout(){if(layer.hidden||root.hidden)return;const r=root.getBoundingClientRect(),top=root.querySelector('.pano-top').getBoundingClientRect(),dock=root.querySelector('.pano-dock-wrap').getBoundingClientRect();const pad=12,y=Math.max(pad,top.bottom-r.top+10),bottom=Math.max(0,r.bottom-dock.top+10);layer.style.inset=`${y}px ${pad}px ${bottom}px ${pad}px`;for(const id of Object.keys(panels))place(id);}
   function raise(p){p.style.zIndex=String(++serial);}
   function finish(){if(!drag)return;const {handle,pointer}=drag;drag=null;if(handle.hasPointerCapture?.(pointer))try{handle.releasePointerCapture(pointer);}catch(e){}save();}
   function install(id,title,existing){const panel=existing||make('aside','pano-side');panel.classList.add('pano-widget1473');panel.setAttribute('aria-label',title);const h=make('div','pano-widget-head1473'),grip=button('pano-widget-grip1473','⠿','Переместить: '+title+' (стрелки клавиатуры или перетаскивание)'),heading=existing?.querySelector('h2')||make('h2','',title);heading.textContent=title;const reset=button('pano-widget-reset1473','↺','Вернуть панель на исходное место: '+title),toggle=button('pano-widget-toggle1473','−','Свернуть: '+title),body=make('div','pano-widget-body1473');body.id='pano-widget-body1473-'+id;toggle.setAttribute('aria-controls',body.id);for(const el of [...panel.childNodes])if(el!==heading)body.append(el);h.append(grip,heading,reset,toggle);panel.replaceChildren(h,body);layer.append(panel);panels[id]={panel,body,toggle,title};state[id]={...defaults[id]};applyCollapsed(id);
     listen(panel,'pointerdown',()=>raise(panel));listen(toggle,'click',()=>{state[id].collapsed=!state[id].collapsed;applyCollapsed(id);place(id);save();});listen(reset,'click',()=>{Object.assign(state[id],{x:defaults[id].x,y:defaults[id].y});place(id);save();});
     listen(h,'pointerdown',e=>{if(e.target.closest('button')&&e.target!==grip)return;if(e.button!==0||!e.isPrimary)return;finish();const r=panel.getBoundingClientRect();drag={id,handle:grip,pointer:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};grip.setPointerCapture(e.pointerId);e.preventDefault();});
     listen(grip,'pointermove',e=>{if(!drag||drag.pointer!==e.pointerId||drag.id!==id)return;const r=layer.getBoundingClientRect(),[mx,my]=limits(panel);state[id].x=mx?clamp((e.clientX-r.left-drag.dx)/mx):0;state[id].y=my?clamp((e.clientY-r.top-drag.dy)/my):0;place(id);});
     for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(grip,type,e=>{if(drag?.pointer===e.pointerId)finish();});
     listen(grip,'keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();e.stopPropagation();raise(panel);const [mx,my]=limits(panel),step=e.shiftKey?40:12;state[id].x=mx?clamp(state[id].x+delta[0]*step/mx):0;state[id].y=my?clamp(state[id].y+delta[1]*step/my):0;place(id);save();});
   }
   install('ships','Состояние кораблей',root.querySelector('.pano-side'));install('bases','Склады баз');install('exp','Исследования');
   function summary(p){const info=make('p','pano-widget-summary1473','Загрузка игровых данных…'),list=make('div','pano-widget-list1473'),open=button('pano-widget-open1473','Открыть','Открыть раздел');open.dataset.pano=p==='bases'?'baseManage':'baseExplore';open.textContent=p==='bases'?'К базам':'К исследованиям';panels[p].body.append(info,list,open);return {info,list,open};}
   const base=summary('bases'),exp=summary('exp');
   const nf=new Intl.NumberFormat('ru-RU');
   const num=n=>Math.max(0,Number(n)||0), percent=n=>Math.floor(clamp(n)*100), time=ms=>{let s=Math.max(0,Math.ceil(ms/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(x=>String(x).padStart(2,'0')).join(':');};
   function row(host,title,id,route){const el=button('pano-widget-row1473 pano-widget-link1474','',(route==='baseManage'?'Открыть базу: ':'Открыть исследования: ')+title),line=make('span','pano-widget-line1473'),label=make('b','',title),v=make('strong',''),desc=make('small',''),progress=make('progress','');progress.max=100;progress.value=0;progress.setAttribute('aria-label',title);el.dataset.pano=route;el.dataset.panoIsland=id;el.removeAttribute('aria-label');line.append(label,v);el.append(line,progress,desc);host.append(el);return {el,v,desc,progress};}
   function setText(el,t){if(el.textContent!==t)el.textContent=t;}
   function setProgress(el,n){if(el.value!==n)el.value=n;}
   function tick(){if(root.hidden||layer.hidden)return;const now=Date.now();let active=0,done=0,full=0;for(const {base:b,exp:e,dig:g,x} of rows){const store=x.storage1473||{},cap=num(store.capacity),stored=Math.min(cap,num(store.stored)),pct=cap?percent(stored/cap):0;if(cap&&stored>=cap)full++;b.el.dataset.ready=String(!!cap&&stored>=cap);setText(b.v,pct+'%');setProgress(b.progress,pct);setText(b.desc,nf.format(stored)+' / '+nf.format(cap)+' белли'+(store.festival>0?' · ярмарка +'+nf.format(store.festival):''));for(const [job,ui,free] of [[x.exploration1414,e,'Разведчик свободен'],[x.excavation1564,g,'Археолог свободен']]){const j=job||{},end=num(j.end),start=num(j.start1473),event=!!j.event,ready=end>0&&end<=now,p=end>start&&start>0?percent((now-start)/(end-start)):0; if(!j.invalid&&end&&!ready)active++;if(!j.invalid&&ready)done++;ui.el.dataset.ready=String(!j.invalid&&(ready||event));setText(ui.v,j.invalid?'Ошибка':event?'Событие':ready?'Готово':end?time(end-now):'Свободен');ui.progress.hidden=!end||j.invalid;setProgress(ui.progress,p);setText(ui.desc,j.invalid?'Проверь данные в исследованиях':end?(j.name||'Исследование')+' · '+p+'%'+(event?' · ждёт решения':''):free);}}setText(base.info,rows.length?'Баз: '+rows.length+' · полных складов: '+full:emptyLabel());setText(exp.info,rows.length?'В работе: '+active+' · готово: '+done:emptyLabel());}
   let emptyLabel=()=>data?.unlocked?'Нет построенных баз':data?'Базы пока закрыты':'Данные загружаются…';
   function render(s,snapshot){load(s?.login?'wk-pano-status1473:'+JSON.stringify([s.login,s.uid||'']):'wk-pano-status1473:guest');data=snapshot||null;emptyLabel=()=>s?.role==='guest'?'Гостевой режим':data?.unlocked?'Нет построенных баз':data?'Базы пока закрыты':'Данные загружаются…';const built=(data?.rows||[]).filter(x=>x.level>0),sig=JSON.stringify(built.map(x=>[x.id,x.name]));if(sig!==lastSig){lastSig=sig;base.list.replaceChildren();exp.list.replaceChildren();rows=built.map(x=>({x,base:row(base.list,x.name,x.id,'baseManage'),exp:row(exp.list,x.name+' · Экспедиция',x.id,'baseExplore'),dig:row(exp.list,x.name+' · Раскопки',x.id,'baseExplore')}));}else rows.forEach((r,i)=>r.x=built[i]);base.open.disabled=!data?.unlocked;exp.open.disabled=!data?.unlocked;tick();layout();}
   function show(on){layer.hidden=!on;if(!on)finish();else layout();}
   listen(win,'resize',layout);signal.addEventListener('abort',()=>{finish();layer.remove();},{once:true});
   return {render,tick,show,layout};
 }

 function mount({signal}){
   // v1315: undo partial construction even when an exception precedes full cleanup.
   const partialNodes=[],partialDisposers=[];let cleanupReady=false;
   signal.addEventListener('abort',()=>{if(cleanupReady)return;delete w.__wkPanoHistory1327;d.documentElement.classList.remove('wk-pano-boot1327');w.clearTimeout(w.__wkPanoBootTimer1327);if(w.__wkPanoScene1327)w.__wkPanoRouteWrite1327?.(null,'fallback');for(const dispose of partialDisposers.reverse()){try{dispose();}catch(e){console.warn('Panorama partial cleanup',e);}}for(const node of partialNodes.reverse())node.remove();},{once:true});
   const ownNode=node=>{partialNodes.push(node);return node;};
   const root=ownNode(d.createElement('main'));root.id='wkPanorama1300';root.hidden=true;root.toggleAttribute('data-pano-suspended1347',d.hidden);root.setAttribute('aria-label','Главное меню Панорама');
   const rootTemplate1341=d.createElement('template');rootTemplate1341.innerHTML=`<div class="pano-top"><div class="pano-left1323"><button type="button" class="pano-player" data-pano="profile" aria-label="Мой профиль"><span class="pano-avatar"><span class="pano-avatar-photo">?</span></span><span class="pano-id"><span class="pano-name">Игрок</span><span class="pano-title">—</span></span></button><form class="pano-progress1323" aria-label="Мой прогресс" hidden><h2>Мой прогресс</h2><div class="pano-progress-fields1323"><label>Манга · глава<input name="chapter" type="number" min="0" max="999999" step="1" inputmode="numeric" required disabled></label><label>Аниме · серия<input name="episode" type="number" min="0" max="999999" step="1" inputmode="numeric" required disabled></label></div><button type="submit" disabled>Сохранить</button><p role="status" aria-live="polite" class="pano-progress-status1323" hidden></p></form></div><div class="pano-right1317"><div class="pano-tools"><div class="pano-balance" aria-label="Баланс белли"><small>Белли</small><span class="pano-money"><img src="assets/webp/currency/coin.webp?v=1184" width="26" height="26" alt="" draggable="false" decoding="async"><span class="pano-coin-fallback" aria-hidden="true">฿</span><strong>—</strong></span></div><button type="button" class="pano-tool" data-pano="harborTasks" aria-label="Общая доска заданий" title="Задания">${img('harborTasks')}<span>Задания</span></button><button type="button" class="pano-tool" data-pano="journal" aria-label="Журнал" title="Журнал">${img('journal')}<span>Журнал</span><i class="pano-journal-count" hidden aria-hidden="true"></i></button><button type="button" class="pano-tool pano-background-tool" data-pano="background" aria-label="Фон Панорамы" title="Фон Панорамы"><span aria-hidden="true">▧</span><span>Фон</span></button><button type="button" class="pano-tool" data-pano="settings" aria-label="Настройки" title="Настройки">${img('settings')}<span>Настройки</span></button></div><aside class="pano-side" aria-label="Состояние экипажа"><h2 data-pano-heading>Состояние экипажа</h2><p data-pano-info>Загрузка игровых данных…</p><div class="pano-crew-list1317" data-pano-crew></div></aside></div></div><nav class="pano-scenes" aria-label="Игровые сцены"><button type="button" data-pano="bases" aria-pressed="false">Базы<i class="pano-count1328 pano-harbor-count1328" data-pano-count="sceneBases1421" hidden aria-hidden="true"></i></button><button type="button" data-pano="home" aria-pressed="true">Главная</button><button type="button" data-pano="harbor" aria-pressed="false">Гавань<i class="pano-count1328 pano-harbor-count1328" data-pano-count="sceneHarbor1421" hidden aria-hidden="true"></i></button></nav><section class="pano-space"><section class="pano-bases-scene" hidden aria-label="Базы"><div class="base-overview1384"></div></section><section class="pano-harbor-scene" hidden aria-label="Гавань"><div class="pano-harbor-header"><div><h1>Плавания</h1><p>Загрузка данных флота… Если данные ещё недоступны, используй кнопку «Плавания» в нижней панели.</p></div></div><div class="pano-harbor-data"></div></section></section><div class="pano-dock-wrap"><nav class="pano-dock" aria-label="Игровые разделы">${items.map(entry).join('')}</nav><div class="pano-footer1313"><small class="pano-build">${panoBuild1378()}</small><button type="button" data-pano="keys" class="pano-keys1313">Клавиши и управление</button><button type="button" data-pano="resumeReward" class="pano-resume1328" hidden></button></div></div>`;
   const back=ownNode(d.createElement('button'));back.id='wkPanoramaBack1300';back.type='button';back.hidden=true;back.textContent='⌂ Главная';back.setAttribute('aria-label','Вернуться в Панораму');
   // v1341: root artwork is inert until its scene is actually shown. Keep
   // the original URLs and DOM nodes; browser HTTP/decode cache owns the bytes.
   for(const im of rootTemplate1341.content.querySelectorAll('img[src]')){im.dataset.panoSrc1341=im.getAttribute('src');im.removeAttribute('src');}
   root.append(rootTemplate1341.content);
   const persistent1388=ownNode(d.createElement('div'));persistent1388.id='wkPanoPersistent1388';persistent1388.hidden=true;
   const dockWrap1388=root.querySelector('.pano-dock-wrap');
   const dockBack1388=d.createElement('button');dockBack1388.type='button';dockBack1388.className='pano-keys1313 pano-back1388';dockBack1388.dataset.pano='returnScene';dockBack1388.hidden=true;dockWrap1388.querySelector('.pano-footer1313').prepend(dockBack1388);
   // Use the same scene switcher and dock nodes rather than copying listeners or state.
   root.querySelector('.pano-top').insertBefore(root.querySelector('.pano-scenes'),root.querySelector('.pano-right1317'));
   d.body.append(root,back,persistent1388);
   const homeShip1423=hub.mountHomeShip1423(root);
   const q=s=>root.querySelector(s)||persistent1388.querySelector(s), avatar=q('.pano-avatar'), photo=q('.pano-avatar-photo'), name=q('.pano-name'), title=q('.pano-title'), balance=q('.pano-balance strong'),timer=q('[data-pano-timer]'),packReadyDot=q('.pano-pack-ready1326');
   const panoScenes1327=['home','harbor','bases'];
   const urlScene1327=()=>{const p=new URLSearchParams(w.location.search),v=p.get('pano');return !p.has('article')&&!p.has('id')&&p.get('wkLaunch')!=='push'&&panoScenes1327.includes(v)?v:null;};
   const hasLegacyRoute1327=()=>['tab','cab','article','id','wkLaunch'].some(k=>new URLSearchParams(w.location.search).has(k));
   const initialScene1327=(w.__wkLinks1415?.pending()&&!w.__wkLinks1415.scene(w.__wkLinks1415.pending().view)?null:urlScene1327())||w.__wkPanoScene1327||(!hasLegacyRoute1327()?'home':null);
   const endBoot1327=()=>{const was=d.documentElement.classList.contains('wk-pano-boot1327');d.documentElement.classList.remove('wk-pano-boot1327');w.clearTimeout(w.__wkPanoBootTimer1327);if(was)w.__wkPerf1270?.boot?.('veilRemoved');};
   const syncSceneRoute1327=(how='replace')=>{if(wantHome){if(!w.__wkLinks1415?.current())w.__wkLinks1415?.open(scene,scene);w.__wkPanoRouteWrite1327?.(scene,how);}};
   let wantHome=!!initialScene1327, scene=initialScene1327||'home',returnScene=scene,harborSig='',lastHarborRead=0,clock=null,routeJob=null,routeEpoch=0,inerted=[],who='',avatarSig='',snapshot=null,frame=null,loginObserver=null,disposed=false,lastProfileRead=0,packDeadline=null;
   const perf={syncs:0,clockTicks:0,homeReads:0,harborReads:0,harborRenders:0,hiddenDeferrals:0,artReads1329:0,artRenders1329:0,artFailures1329:0,journalSkipped1339:0,journalPaints1339:0,imageStarts1341:0};
   const perfView=()=>({...perf,active:!disposed,scene:root.hidden?'interior':scene,clockActive:clock!==null,routePending:routeJob!==null,framePending:frame!==null||packFrame!==null||harborArtFrame1329!==null,observers:Number(!!loginObserver)+Number(!!packObserver)+Number(!!harborArtObserver1329)+Number(!disposed)});
   const on=(t,k,fn,opt={})=>t.addEventListener(k,fn,{...opt,signal});
   // v1323: quick progress uses the same spoiler setter as the existing profile/mobile screen.
   // The form owns only an unsaved draft; account data stays in the existing storage and cloud flow.
   const progressForm=q('.pano-progress1323'), progressKeys=['chapter','episode'], progressInputs=progressKeys.map(k=>progressForm.elements[k]), progressSave=progressForm.querySelector('button'), progressStatus=progressForm.querySelector('[role=status]');
   const progressHome1334=progressForm.parentElement;
   let progressOwner='',progressBase=null,progressDirty=false;
   function progressMessage(message){set(progressStatus,message);progressStatus.hidden=!message;}
   function progressDisable(disabled){for(const input of progressInputs)input.disabled=disabled;progressSave.disabled=disabled;}
   function progressClear(){progressBase=null;progressDirty=false;for(const input of progressInputs)input.value='';progressDisable(true);progressMessage('');}
   function progressRead(s){return hub.progressRead1334(s);}
   function progressInterior1334(){return root.hidden&&visible(journeyNavs[1])&&!busy();}
   function syncProgress1323(s){
     const key=s?JSON.stringify([s.uid||'',s.role,s.login]):'';
     if(key!==progressOwner){progressOwner=key;progressClear();}
     const interior=progressInterior1334(),host=interior?journeyNavs[1]:progressHome1334;
     if(progressForm.parentElement!==host)host.append(progressForm);
     progressForm.hidden=interior?false:root.hidden||scene!=='home';
     if(progressForm.hidden)return;
     const p=progressRead(s);
     if(!p){progressDisable(true);progressMessage('Прогресс ещё не загружен. Если данные изменились, обнови страницу.');return;}
     progressDisable(false);
     if(!progressBase||p.some((v,i)=>v!==progressBase[i])){
       const conflict=progressDirty&&!!progressBase;
       progressBase=p;progressDirty=false;progressInputs.forEach((input,i)=>{input.value=String(p[i]);});
       progressMessage(conflict?'Прогресс изменился. Проверь новые значения.':'');
     }else if(progressStatus.textContent.startsWith('Прогресс ещё не загружен'))progressMessage('');
   }
   on(progressForm,'input',()=>{progressDirty=true;progressMessage('');});
   on(progressForm,'submit',e=>{
     e.preventDefault();const s=session(),key=s?JSON.stringify([s.uid||'',s.role,s.login]):'';
     if(signal.aborted||progressForm.hidden||!visible(progressForm)||(!progressInterior1334()&&(root.hidden||scene!=='home'))||busy()||!key||key!==progressOwner||visible(d.getElementById('wkLogin')))return;
     const p=progressRead(s),draft=progressInputs.map(input=>input.valueAsNumber);
     if(!p||!progressBase||p.some((v,i)=>v!==progressBase[i])){syncProgress1323(s);return;}
     if(!draft.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=999999)){progressMessage('Введи целые числа от 0 до 999999.');return;}
     try{
       if(draft.some((v,i)=>v!==p[i]))w.__wikiSetSpoilerProgress({chapter:draft[0],episode:draft[1]});
       progressDirty=false;progressBase=null;syncProgress1323(s);
       const actual=progressRead(s);progressMessage(actual&&actual.every((v,i)=>v===draft[i])?'Прогресс обновлён.':'Не удалось подтвердить сохранение.');
     }catch(err){progressMessage('Не удалось обновить прогресс.');}
   });
   on(w,'wiki:spoiler-progress-restored',queueSync);

   const sceneImages1341=Array.from(root.querySelectorAll('img[data-pano-src1341]'));
   function loadSceneImages1341(){
     if(signal.aborted||d.hidden||(root.hidden&&persistent1388.hidden))return;
     for(const el of sceneImages1341){
       if(!el.hasAttribute('data-pano-src1341')||el.closest('[hidden]'))continue;
       const src=el.dataset.panoSrc1341;
       el.loading='eager';el.decoding='async';
       el.fetchPriority=el.closest('.pano-dock')?'high':'auto';
       el.src=src;delete el.dataset.panoSrc1341;perf.imageStarts1341++;
     }
   }
   for(const el of sceneImages1341)on(el,'error',()=>{if(el.hasAttribute('src'))el.hidden=true;});
   function chrome(on){if(d.body.classList.contains('wk-panorama-home1300')===on)return;d.body.classList.toggle('wk-panorama-home1300',on);w.dispatchEvent(new Event('wk-panorama-chrome1301'));}
   function restore(){for(const el of inerted)el.inert=false;inerted=[];chrome(false);}
   function take(){if(!inerted.length)for(const el of [d.querySelector('body > header'),d.querySelector('body > .container'),d.getElementById('mobileBottomNav')])if(el&&!el.inert){el.inert=true;inerted.push(el);}chrome(true);}
   function cancelRoute(){routeEpoch++;if(routeJob!==null){w.clearTimeout(routeJob);routeJob=null;}}
   function stopClock(){if(clock!==null){w.clearInterval(clock);clock=null;}}
   const background=w.WKPanoramaBackground1302?.mount(root,{session,signal});
   // The original catalog remains in place: no copied cards, filters, listeners or data.
   const articleCategories=[['characters','Персонажи'],['story','Сюжет'],['fruits','Плоды'],['rewards','Награды'],['useful','Полезное']];
   const articleHost=d.querySelector('body > .container');
   const articleNav=ownNode(d.createElement('nav'));articleNav.id='wkPanoArticles1304';articleNav.hidden=true;articleNav.setAttribute('aria-label','Энциклопедия Панорамы');
   articleNav.innerHTML=`<div class="pa-heading"><button type="button" data-pa="home">← Главная</button><div class="pa-brand">${img('articles')}<span><small>ПАНОРАМА · ЭНЦИКЛОПЕДИЯ</small><strong>Статьи</strong></span></div><div class="pa-tools"><button type="button" data-pa="search">Поиск по Wiki <kbd>Ctrl K</kbd></button><button type="button" data-pa="journal">Журнал <i class="pano-journal1332" hidden aria-hidden="true"></i></button><button type="button" data-pa="editor" hidden>Редактор</button><button type="button" data-pa="articleCloud1567" hidden>Облако статей</button><button type="button" data-pa="settings">Настройки</button></div></div><div class="pa-categories" role="group" aria-label="Категории статей">${articleCategories.map(([k,t])=>`<button type="button" data-pa="${k}" aria-pressed="false">${t}</button>`).join('')}</div>`;
   if(articleHost)articleHost.prepend(articleNav);
   const articleIcon=articleNav.querySelector('img');if(articleIcon){const fail=()=>{articleIcon.hidden=true;};on(articleIcon,'error',fail);if(articleIcon.complete&&!articleIcon.naturalWidth)fail();}
   // v1306: native deck tabs and catalog remain authoritative. The additional
   // navigation is outside the renderDeck subtree, so re-renders retain it.
   const deckNav=ownNode(d.createElement('nav'));deckNav.id='wkPanoDeck1306';deckNav.setAttribute('aria-label','Колода Панорамы');
   deckNav.innerHTML=`<button type="button" data-pd="home">← Главная</button><div class="pd-brand">${img('deck')}<span><small>ПАНОРАМА · КОЛЛЕКЦИЯ</small><strong>Колода</strong></span></div><span class="pd-wallet" aria-label="Баланс белли"><span class="berry-symbol" aria-hidden="true"></span><span>Белли</span> <b>—</b></span><button type="button" data-pd="album">К альбому ↓</button><button type="button" data-pd="admin" aria-expanded="false" hidden>Инструменты Димы ▾</button><button type="button" data-pd="rules">Правила</button><button type="button" data-pd="cloud">Облако</button><button type="button" data-pd="editor" hidden>Редактор</button><button type="button" data-pd="journal">Журнал <i class="pd-journal1325" hidden aria-hidden="true"></i></button>`;
   if(articleHost)articleHost.prepend(deckNav);
   const deckIcon=deckNav.querySelector('img');if(deckIcon){const fail=()=>{deckIcon.hidden=true;};on(deckIcon,'error',fail);if(deckIcon.complete&&!deckIcon.naturalWidth)fail();}
   const deckNative1325=()=>d.querySelector('#wkCabinPaneDeck > .wk-pane-head');
   const deckAdmin1325=deckNav.querySelector('[data-pd="admin"]');
   const deckEditor1482=deckNav.querySelector('[data-pd="editor"]');
   function syncDeckEditor1482(s){hideIf1339(deckEditor1482,!articleEditorRole1426(s));}
   // v1481: use the original admin controls as an out-of-flow popup, without cloning IDs or listeners.
   function placeDeckTools1481(){const head=deckNative1325();if(!head?.querySelector('.wk-dk-admin[open]')||!visible(deckNav))return;const bottom=Math.round(deckNav.getBoundingClientRect().bottom);const top=Math.max(12,Math.min(bottom+10,Math.max(12,w.innerHeight-100)));const value=top+'px';if(head.style.getPropertyValue('--wk-admin-top1481')!==value)head.style.setProperty('--wk-admin-top1481',value);}
   function syncDeckTools1325(){const admin=deckNative1325()?.querySelector('.wk-dk-admin');deckAdmin1325.hidden=!admin;attr(deckAdmin1325,'aria-expanded',String(!!admin?.open));placeDeckTools1481();}
   function closeDeckTools1481(focus=false){const admin=deckNative1325()?.querySelector('.wk-dk-admin[open]');if(!admin||!visible(deckNav))return false;admin.open=false;syncDeckTools1325();if(focus)deckAdmin1325.focus({preventScroll:true});return true;}
   on(d,'pointerdown',e=>{const admin=deckNative1325()?.querySelector('.wk-dk-admin[open]');if(admin&&visible(deckNav)&&!admin.contains(e.target)&&!deckAdmin1325.contains(e.target))closeDeckTools1481();},{capture:true});
   on(d,'keydown',e=>{if(e.key==='Escape'&&!busy()&&!d.querySelector('#wkDkRules,#wkDkCloud,.wk-dk-modal[aria-modal="true"]')&&closeDeckTools1481(true)){e.preventDefault();e.stopPropagation();}},{capture:true});
   on(w,'resize',placeDeckTools1481,{passive:true});on(d,'scroll',placeDeckTools1481,{capture:true,passive:true});
   on(w,'wk-pano-social-render1324',syncDeckTools1325);
   on(d,'toggle',e=>{if(e.target.matches?.('#wkCabinPaneDeck > .wk-pane-head .wk-dk-admin'))syncDeckTools1325();},{capture:true});
   function syncDeckNav(){syncDeckTools1325();syncDeckEditor1482(session());
     if(!session()||back.hidden||root.hidden===false){set(deckNav.querySelector('.pd-wallet b'),'—');return;}
     if(d.body.dataset.activeTab!=='favorites'||!visible(deckNav))return;
     set(deckNav.querySelector('[data-pd="home"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);
     const s=session(),x=readSnapshot(s);set(deckNav.querySelector('.pd-wallet b'),x&&Number.isFinite(x.belli)?fmt.format(x.belli):'—');
   }
   on(deckNav,'click',e=>{const b=e.target.closest('button[data-pd]');if(!b||!visible(deckNav)||busy())return;
     if(b.dataset.pd==='editor'){closeDeckTools1481();openArticleEditor1426();return;}if(b.dataset.pd==='home')goHome();else if(b.dataset.pd==='journal')route('journal',b);else if(b.dataset.pd==='admin'){const admin=deckNative1325()?.querySelector('.wk-dk-admin');if(admin){admin.open=!admin.open;syncDeckTools1325();}}else if(['rules','cloud'].includes(b.dataset.pd)){const native=deckNative1325()?.querySelector('[data-act="'+b.dataset.pd+'"]');if(native&&!native.disabled)native.click();else toast('Раздел ещё загружается.');}else if(b.dataset.pd==='album'){
       const el=d.querySelector('#wkCabinPaneDeck #wkDkColl');if(visible(el)){el.scrollIntoView({block:'start'});el.querySelector('[data-alq]')?.focus({preventScroll:true});}
     }
   });
   // Arrow keys move focus within original tab bars; activation stays with native Enter/click handlers.
   
   // v1307: one native pack host. No reparenting, draw, write, extra timer or automatic open.
   const packNav=ownNode(d.createElement('nav'));packNav.id='wkPanoPack1307';packNav.hidden=true;packNav.setAttribute('aria-label','Набор карт Панорамы');
   packNav.innerHTML=`<button type="button" data-pp="back">← Главная</button><div><small>ПАНОРАМА · ЕЖЕЧАСНЫЙ НАБОР</small><strong>Набор карт</strong></div><span data-pp-status role="status"></span><button type="button" data-pp="rules">Правила</button><button type="button" data-pp="cloud">Облако</button>`;
   if(articleHost)articleHost.prepend(packNav);
   let packOwner='',packObserver=null,packFrame=null,packHistory=null,packSig='',packLimit=hub.packHistory1333.initial,packStage=null,packActive=false,historyDirty=true,packAuto1333=false;
   const packPane=()=>d.getElementById('wkCabinPaneDeck');
   function packClear(){packOwner='';packObserver?.disconnect();packObserver=null;if(packFrame!==null)w.cancelAnimationFrame(packFrame);packFrame=null;packHistory?.remove();packHistory=null;packSig='';packLimit=hub.packHistory1333.initial;packAuto1333=false;packStage=null;packActive=false;historyDirty=true;packNav.hidden=true;d.body.classList.remove('wk-pano-pack1307');}
   function packBlocked(){return !!(w.__wkMobilePackCheck1239?.()||d.getElementById('wkDkRules')||d.querySelector('dialog[open],#wkArOv,#wkDkCloud,.wk-dk-modal[aria-modal="true"]')||packPane()?.querySelector('#wkDkPack>.wk-dk-stage:not(.idle)'));}
   function packReturn(){if(packBlocked()||busy()||w.__wkMobileReloadBlocked1267?.()){toast('Заверши проверку или открытие набора.');return;}goHome();}
   function historyRow(p){const a=make('article','pp-history-row'),h=make('div','pp-history-meta'),dt=hub.packHistory1333.date(p.t);h.append(make('b','',dt),make('small','',hub.packHistory1333.source(p)));a.append(h);const list=make('ul');for(const c of p.cards||[]){const li=make('li'),label=make('div','',c.name||'Карточка недоступна');if(['common','rare','epic','legendary'].includes(c.rarity))li.dataset.r=c.rarity;const sub=[c.arc,c.rarityName,c.variant].filter(Boolean).join(' · ');if(sub)label.append(make('small','',sub));li.append(label);if(typeof c.fresh==='boolean'&&c.rarity)li.append(make('em',c.fresh?'fresh':'',c.fresh?'НОВАЯ':'Повтор'));list.append(li);}a.append(list);return a;}
   function paintPackHistory(host,s){let view=null;try{const x=w.__wkMobileFreeHistory1260?.();if(x?.login===s.login&&s.role!=='guest')view=x;}catch(e){}const sig=JSON.stringify([packOwner,packLimit,view]);if(packHistory?.parentNode===host&&packSig===sig)return;
     const expanded=packHistory?.querySelector('details')?.open||false;packHistory?.remove();packHistory=make('section','pp-history');packHistory.id='wkPanoHistory1307';packHistory.setAttribute('aria-label','История бесплатных наборов');packHistory.append(make('h2','','История открытий'),make('p','',hub.packHistory1333.intro));packSig=sig;
     if(!view){packHistory.append(make('p','','История пока недоступна.'));}else{const rows=Array.isArray(view.rows)?view.rows:[],grid=make('div','pp-history-grid');for(const p of rows.slice(0,packLimit))grid.append(historyRow(p));packHistory.append(grid);if(!rows.length)packHistory.append(make('p','','Пока нет сохранённых полных открытий.'));if(rows.length>packLimit){const more=make('button','pp-more','Показать ещё · '+(rows.length-packLimit));more.type='button';more.dataset.ppMore='1';packHistory.append(more);}if(view.legacy?.length){const det=make('details');det.open=expanded;det.append(make('summary','','Прежние редкие выпадения · '+view.legacy.length),make('p','',hub.packHistory1333.legacy));const legacy=make('div','pp-history-grid');for(const p of view.legacy)legacy.append(historyRow(p));det.append(legacy);packHistory.append(det);}}
     host.append(packHistory);
   }
   function syncPack(){if(!packOwner||signal.aborted||d.hidden)return;const s=session(),pane=packPane(),host=pane?.querySelector('#wkDkPack'),stage=host?.querySelector(':scope > .wk-dk-stage');if(owner(s)!==packOwner||wantHome||visible(d.getElementById('wkLogin'))){packClear();return;}
     // v1353: a legacy tab switch can settle asynchronously. Do not cancel the first-click intent while it is settling.
     const inDeck=d.body.dataset.activeTab==='favorites'&&!d.documentElement.classList.contains('wk-shipmain')&&!!pane?.closest('#favoritesSection.active')&&!pane.hidden;
     if(!inDeck){if(packActive)packClear();return;}
     if(!stage){packNav.hidden=true;d.body.classList.remove('wk-pano-pack1307');if(packActive&&!pane.querySelector('.wk-dk-gate'))packClear();return;}
     // The ordinary deck deliberately hides an idle pack. Activate its dedicated layout BEFORE testing visibility.
     d.body.classList.add('wk-pano-pack1307');if(!visible(pane)||!visible(host)){packNav.hidden=true;return;}packActive=true;const opening=!stage.classList.contains('idle'),checking=!!w.__wkMobilePackCheck1239?.();packNav.hidden=opening;for(const b of packNav.querySelectorAll('button[data-pp]')){const k=b.dataset.pp,native=k==='back'?null:pane.querySelector('.wk-pane-head [data-act="'+k+'"]');const disabled=checking||(k!=='back'&&(!native||native.disabled));if(b.disabled!==disabled)b.disabled=disabled;}
     // Only one deliberate click on the home icon can request automatic opening. Never retry a failed transaction.
     if(checking||stage.querySelector('.wk-test-pack1393'))packAuto1333=false;
     if(packAuto1333&&!opening&&!checking&&!packBlocked()){let live=null;try{live=w.__wkMobileHomeSnapshot1236?.();}catch(e){}if(live?.login===s.login){const v=hub.packView1333(live,s.login);if(!v.ready){if(v.state!=='waiting'||Number.isFinite(live.remainingMs))packAuto1333=false;}else{const b=stage.querySelector('#wkDkCta [data-act=open]');if(b&&!b.disabled&&visible(b)){packAuto1333=false;b.click();return;}}}}if(opening)packAuto1333=false;set(packNav.querySelector('[data-pp="back"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);set(packNav.querySelector('[data-pp-status]'),checking?'Проверка облачной колоды…':stage.querySelector('#wkDkCta [data-act="open"]')?.disabled?'Ожидание следующего набора':'Набор готов');
     if(opening||checking){packHistory?.remove();packHistory=null;packSig='';}else if(historyDirty||packHistory?.parentNode!==host||packStage!==stage){historyDirty=false;paintPackHistory(host,s);}
     if(packStage!==stage){packStage=stage;if(stage.classList.contains('sealed')){const hint=stage.querySelector('.wk-wrp-hint');if(hint)set(hint,'Проведи мышью по линии отрыва или нажми Enter.');}if(!opening&&!checking&&d.activeElement===d.body)packNav.querySelector('[data-pp="back"]').focus({preventScroll:true});}
   }
   function queuePack(){if(d.hidden||signal.aborted)return;if(packOwner&&packFrame===null)packFrame=w.requestAnimationFrame(()=>{packFrame=null;syncPack();});}
   function startPack(auto=false){packClear();packAuto1333=auto;packOwner=owner(session());const section=d.getElementById('favoritesSection');if(!packOwner||!section)return;packObserver=new MutationObserver(records=>{if(records.some(r=>{const t=r.target;if(t.closest?.('#wkPanoHistory1307')||(t.id==='wkDkPack'&&[...r.addedNodes,...r.removedNodes].length&&[...r.addedNodes,...r.removedNodes].every(n=>n.id==='wkPanoHistory1307')))return false;if(t.closest?.('#wkDkPack'))return true;const pane=packPane();return t===section||t===pane||!!(pane&&t.contains?.(pane))||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#wkCabinPaneDeck,#wkDkPack')||n.querySelector?.('#wkCabinPaneDeck,#wkDkPack')));}))queuePack();});packObserver.observe(section,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','disabled']});syncPack();}
   on(packNav,'click',e=>{const b=e.target.closest('button[data-pp]');if(!b||packNav.hidden)return;if(b.dataset.pp==='back')packReturn();else if(!packBlocked())packPane()?.querySelector('.wk-pane-head [data-act="'+b.dataset.pp+'"]')?.click();});
   on(d,'click',e=>{if(!packOwner||!e.target.closest?.('#wkPanoHistory1307 [data-pp-more]'))return;packLimit+=hub.packHistory1333.step;historyDirty=true;queuePack();});
   
   // v1308: original quiz pane and its native render/award/timer handlers stay in place.
   const quizNav=ownNode(d.createElement('nav'));quizNav.id='wkPanoQuiz1308';quizNav.setAttribute('aria-label','Опросы Панорамы');
   quizNav.innerHTML=`<button type="button" data-pq="back">← Главная</button><div class="pq-brand">${img('polls')}<span><small>ПАНОРАМА · ЗНАНИЯ</small><strong>Опросы и экзамены</strong></span></div><button type="button" data-pq="journal">Журнал <i class="pano-journal1332" hidden aria-hidden="true"></i></button><button type="button" data-pq="settings">Настройки</button>`;
   if(articleHost)articleHost.prepend(quizNav);
   const quizIcon=quizNav.querySelector('img');if(quizIcon){const fail=()=>{quizIcon.hidden=true;};on(quizIcon,'error',fail);if(quizIcon.complete&&!quizIcon.naturalWidth)fail();}
   function quizPane(){return d.getElementById('wkCabinPaneQuiz');}
   function quizExit(){const pane=quizPane();if(!visible(quizNav)||!visible(pane?.querySelector('.wk-ex-bar')))return true;
     const tab=pane.querySelector('.wk-seg [data-view="exam"]');if(!tab)return false;
     if(!w.confirm('Прервать текущий экзамен? Незавершённая попытка не сохраняется.'))return false;
     // Native render calls exStop(), clearing its own timer. Never simulate an answer or award.
     tab.click();return !pane.querySelector('.wk-ex-bar');
   }
   on(quizNav,'click',e=>{const b=e.target.closest('button[data-pq]');if(!b||!visible(quizNav)||busy())return;if(b.dataset.pq==='back')goHome();else if(!visible(quizPane()?.querySelector('.wk-ex-bar'))){if(b.dataset.pq==='journal')route('journal',b);else w.__wikiOpenSettings?.();}else toast('Заверши экзамен перед изменением настроек.');});
   
   // v1309: original shipyard quest board owns reward buttons and all transactions.
   const harborNav=ownNode(d.createElement('nav'));harborNav.id='wkPanoHarbor1309';harborNav.setAttribute('aria-label','Общая доска заданий');
   harborNav.innerHTML=`<button type="button" data-ph="back">← Гавань</button><div class="ph-brand">${img('harborTasks')}<span><small>ПАНОРАМА · ГАВАНЬ</small><strong>Доска заданий</strong></span></div><span class="ps-wallet1321" aria-label="Баланс белли"><img src="assets/webp/currency/coin.webp?v=1184" alt="" width="22" height="22"><span class="ps-coin1321" hidden aria-hidden="true">฿</span><span>Белли <b>—</b></span></span><button type="button" data-ph="journal">Журнал <i class="ps-journal1321" hidden></i></button><button type="button" data-ph="cloud">Облако</button><button type="button" data-ph="settings">Настройки</button>`;
   if(articleHost)articleHost.prepend(harborNav);
   const harborIcon=harborNav.querySelector('.ph-brand img');if(harborIcon){const fail=()=>{harborIcon.hidden=true;};on(harborIcon,'error',fail);if(harborIcon.complete&&!harborIcon.naturalWidth)fail();}
   on(harborNav,'click',e=>{const b=e.target.closest('button[data-ph]');if(!b||!visible(harborNav)||busy())return;if(b.dataset.ph==='back'){const prev=returnScene;returnScene='harbor';goHome();if(root.hidden)returnScene=prev;updateBack();}else if(b.dataset.ph==='journal')route('journal',b);else if(b.dataset.ph==='cloud'){const native=d.querySelector('#wkCabinPaneDeck .wk-yard-head [data-act=cloud]');if(native&&!native.disabled)native.click();else toast('Облако ещё загружается.');}else w.__wikiOpenSettings?.();});
   // v1310: navigation outside the native shipyard repaint subtree. No second game state.
   const shipNav=ownNode(d.createElement('nav'));shipNav.id='wkPanoShip1310';shipNav.setAttribute('aria-label','Верфь Панорамы');
   shipNav.innerHTML=`<button type="button" data-ps="back">← Гавань</button><div class="ps-brand">${img('currentVoyages')}<span><small>ПАНОРАМА · ФЛОТ</small><strong>Верфь и плавания</strong></span></div><span class="ps-wallet1321" aria-label="Баланс белли"><img src="assets/webp/currency/coin.webp?v=1184" alt="" width="22" height="22"><span class="ps-coin1321" hidden aria-hidden="true">฿</span><span>Белли <b>—</b></span></span><button type="button" data-ps="journal">Журнал <i class="ps-journal1321" hidden></i></button><button type="button" data-ps="cloud">Облако</button><button type="button" data-ps="settings">Настройки</button>`;
   if(articleHost)articleHost.prepend(shipNav);
   const shipIcon=shipNav.querySelector('.ps-brand img');if(shipIcon){const fail=()=>{shipIcon.hidden=true;};on(shipIcon,'error',fail);if(shipIcon.complete&&!shipIcon.naturalWidth)fail();}
   on(shipNav,'click',e=>{const b=e.target.closest('button[data-ps]');if(!b||!visible(shipNav)||busy())return;if(b.dataset.ps==='back'){goHome();updateBack();}else if(b.dataset.ps==='journal')route('journal',b);else if(b.dataset.ps==='cloud'){const native=d.querySelector('#wkCabinPaneDeck .wk-yard-head [data-act=cloud]');if(native&&!native.disabled)native.click();else toast('Облако ещё загружается.');}else w.__wikiOpenSettings?.();});
   for(const nav of [shipNav,harborNav]){const icon=nav.querySelector('.ps-wallet1321 img'),fallback=nav.querySelector('.ps-coin1321');const fail=()=>{icon.hidden=true;fallback.hidden=false;};on(icon,'error',fail);if(icon.complete&&!icon.naturalWidth)fail();}
   // v1321: reorder original map and voyage nodes; anchors restore classic layout on exit.
   let shipLayout1321=null;
   function restoreShip1321(){const a=shipLayout1321;shipLayout1321=null;if(!a)return;for(const [node,mark] of a.moves.reverse()){if(mark.parentNode)mark.replaceWith(node);}a.sp.classList.remove('pano-ship-order1321');}
   function layoutShip1321(){
     if(signal.aborted)return;const pane=d.getElementById('wkCabinPaneDeck'),sp=pane?.querySelector('.wk-shp-sp');
     if(!sp||!d.documentElement.classList.contains('wk-shipmain')){restoreShip1321();return;}
     if(shipLayout1321?.sp===sp)return;restoreShip1321();
     const boss=sp.querySelector(':scope > .wk-bhm'),fold=sp.querySelector(':scope > .wk-shp-vmap'),near=fold?.querySelector(':scope > .wk-shp-map');
     if(!boss&&!near)return;
     const a=shipLayout1321={sp,moves:[]};
     const move=(node,parent,before=null)=>{if(!node)return;const mark=d.createComment('pano1321');node.before(mark);a.moves.push([node,mark]);parent.insertBefore(node,before);};
     const parts=Array.from(sp.children);
     if(boss){
       const mapTitle=boss.previousElementSibling, controls=boss.querySelector(':scope > .wk-mpz-bar'),map=boss.querySelector(':scope > .wk-mpz');
       const palette=boss.querySelector(':scope > .wk-mapcol1064');
       // Keep the native map root as the common ancestor of map markers AND live rows.
       for(const el of parts.slice(parts.indexOf(boss)+1))move(el,boss);
       move(mapTitle,boss);move(controls,boss);move(palette,boss);move(map,boss);
     }else{
       const kids=Array.from(near.children),svg=near.querySelector(':scope > .wk-mp-svg');
       // Live fleet rows stay visible even when the map is collapsed. Keep native map root.
       move(near,sp,sp.firstChild);
       for(const el of parts)if(el!==fold)move(el,near);
       move(fold,near);
       const mapParts=svg?kids.slice(kids.indexOf(svg)):[];
       // Original sequence: SVG, refresh, palette, legend, then fleet rows and leaderboard.
       // Only map-specific controls travel into the fold; stats/rows stay before voyage actions.
       for(const el of mapParts){if(el.matches('h3,.wk-mp-rows,.wk-mp-tb')||el.textContent.includes('Сейчас никто не в плавании')||el.textContent.includes('Мили считаются'))break;move(el,fold);}
     }
     sp.classList.add('pano-ship-order1321');
   }
   function syncShip1321(){
     updateBack();layoutShip1321();const workspace=d.querySelector('#wkCabinPaneDeck [data-workspace1352]')?.dataset.workspace1352;const baseMode1395=d.querySelector('#wkCabinPaneDeck [data-base-mode1395]')?.dataset.baseMode1395;
     const labels1382={bases:'Базы',duels:'Дуэли',voyages:'Плавания',fleet:'Флот',crew:'Экипаж',tasks:'Задания Гавани',visitors:'Флоты участников'};
     const arts1382={bases:'baseManage',duels:'duel',voyages:'voyages',fleet:'fleet',crew:'crew',tasks:'harborTasks',visitors:'friends'};
     set(shipNav.querySelector('.ps-brand strong'),hub.routes[baseMode1395]?.title||labels1382[workspace]||'Верфь и плавания');
     const art1382=shipNav.querySelector('.ps-brand img'),path1382=hub.iconPath(baseMode1395||arts1382[workspace]||'currentVoyages');
     if(art1382&&path1382&&art1382.getAttribute('src')!==path1382){art1382.hidden=false;art1382.setAttribute('src',path1382);}
     const s=session(),activeNav=[shipNav,harborNav].find(visible),x=activeNav&&s&&s.role!=='guest'?readSnapshot(s):null;
     for(const nav of [shipNav,harborNav]){const active=nav===activeNav&&s&&s.role!=='guest'&&!!s.login;set(nav.querySelector('.ps-wallet1321 b'),active&&x&&Number.isFinite(x.belli)?fmt.format(x.belli):'—');const cb=nav.querySelector('[data-ps=cloud],[data-ph=cloud]');cb.disabled=!active||!d.querySelector('#wkCabinPaneDeck .wk-yard-head [data-act=cloud]:not(:disabled)');}
     syncJournal1312();
   }
   partialDisposers.push(restoreShip1321);on(w,'wk-pano-ship-render1321',syncShip1321);on(w,'wk-interface-mode1299',()=>{syncShip1321();queueSync();});
   // Only move focus within visible native tab groups; Enter/Space trigger native handlers.
   
   // v1311: profile/social chrome stays outside native render subtrees.
   const socialNav=ownNode(d.createElement('nav'));socialNav.id='wkPanoSocial1311';socialNav.setAttribute('aria-label','Друзья Панорамы');
   socialNav.innerHTML=`<button type="button" data-pfnav="back">← Главная</button><div class="pfs-brand">${img('friends')}<span><small>ПАНОРАМА · КОМАНДА</small><strong>Друзья</strong></span></div><div class="pfs-links" role="group" aria-label="Инструменты друзей"><button type="button" data-pfnav="rules">Правила</button><button type="button" data-pfnav="cloud">Облако</button><button type="button" data-pfnav="journal">Журнал <i class="pano-journal1332" hidden aria-hidden="true"></i></button><button type="button" data-pfnav="settings">Настройки</button></div><div class="pfs-tabs1324" role="group" aria-label="Разделы друзей"><button type="button" data-pfnav="people" aria-pressed="false">Колоды участников</button><button type="button" data-pfnav="ships" aria-pressed="false">Корабли участников</button><button type="button" data-pfnav="feed" aria-pressed="true">Лента</button><button type="button" data-pfnav="trade" aria-pressed="false">Обмен <i class="pfs-trade1324" hidden aria-hidden="true"></i></button><button type="button" data-pfnav="bases" aria-pressed="false">Базы участников</button></div>`;
   const profileNav=ownNode(d.createElement('nav'));profileNav.id='wkPanoProfile1311';profileNav.setAttribute('aria-label','Профиль Панорамы');
   profileNav.innerHTML=`<button type="button" data-pfnav="back">← Главная</button><div class="pfs-brand"><span><small>ПАНОРАМА · ЛИЧНАЯ СТРАНИЦА</small><strong>Профиль</strong></span></div><div class="pj-links journey-links1334" role="group" aria-label="Личная страница">${hub.journey1334.map(([k,label])=>`<button type="button" data-pfnav="${k}"${k==='profile'?' aria-current="page"':''}>${label}</button>`).join('')}</div><button type="button" data-pfnav="showcase">Изменить витрину</button><button type="button" data-pfnav="journal">Журнал <i class="pano-journal1332" hidden aria-hidden="true"></i></button>`;
   if(articleHost)articleHost.prepend(socialNav,profileNav);
   const socialIcon=socialNav.querySelector('img');if(socialIcon){const fail=()=>{socialIcon.hidden=true;};on(socialIcon,'error',fail);if(socialIcon.complete&&!socialIcon.naturalWidth)fail();}
   function socialBlocked(){return busy()||!!d.querySelector('#wkTxComp,.wk-set-ov.open')||w.__wkMobileReloadBlocked1267?.();}
   function clearFleet1324(restore=false){
     const was=d.body.hasAttribute('data-wk-pano-social-fleet1324');delete d.body.dataset.wkPanoSocialFleet1324;
     if(was&&restore)w.__wkPanoramaFleetClose1324?.();
   }
   partialDisposers.push(()=>clearFleet1324(true));
   function syncTrade1324(){
     const s=session();let n=0;try{const x=w.__wkPanoramaTradeCount1324?.();if(s&&s.role!=='guest'&&s.login&&x?.ready&&x.login===s.login)n=Math.max(0,Math.trunc(Number(x.incoming)||0));}catch(e){}
     const dockBtn=q('[data-pano="friends"]'),tradeBtn=socialNav.querySelector('[data-pfnav="trade"]');
     // Only actionable incoming trades count on the global dock, not feed activity.
     const total=n,badge=dockBtn.querySelector('.pano-trade1324'),tb=tradeBtn.querySelector('.pfs-trade1324');
     hideIf1339(badge,!total);set(badge,total>99?'99+':total||'');hideIf1339(tb,!n);set(tb,n>99?'99+':n||'');
     const desc='Друзья'+(n?' · входящих предложений: '+n:'');
     attr(dockBtn,'aria-label',desc);const key=hub.dockFor1378(scene).findIndex(x=>x[0]==='friends')+1;attr(dockBtn,'title',desc+(key?' · клавиша '+key:''));
     const tradeDesc='Обмен'+(n?' · входящих предложений: '+n:'');attr(tradeBtn,'aria-label',tradeDesc);attr(tradeBtn,'title',tradeDesc);
   }
   function syncSocial1324(){
     const pane=d.getElementById('wkCabinPaneDeck'),fleet=pane?.querySelector('.wk-pano-fleet1324');let selected='feed';
     if(fleet)selected=d.body.dataset.wkPanoSocialFleet1324||'ships';
     else if(root.hidden&&pane?.querySelector('.wk-db-sub,#wkDkFriend')){const st=w.__wkMobileDeckNav1259?.state();if(['people','feed','trade'].includes(st?.tab))selected=st.tab;else if(pane?.querySelector('#wkDkFriend'))selected='people';}
     for(const button of socialNav.querySelectorAll('.pfs-tabs1324 button'))attr(button,'aria-pressed',String(button.dataset.pfnav===selected));
     syncTrade1324();
   }
   function openSocial1324(k){
     if(!session()||session()?.role==='guest'){toast('Войди в аккаунт, чтобы открыть раздел.');return;}
     cancelRoute();
     if(['ships','bases'].includes(k)){
       if(typeof w.wkOpenShipTab!=='function'||typeof w.__wkMobileHarborTab1237!=='function'){toast('Верфь ещё загружается.');return;}
       d.body.dataset.wkPanoSocialFleet1324=k;
       if(!w.__wkMobileHarborTab1237('port')){clearFleet1324();toast('Данные флота ещё загружаются.');return;}
       w.wkOpenShipTab();w.__wkRouteDeckCapture1415?.();queueSync();syncSocial1324();return;
     }
     const fromFleet=d.body.hasAttribute('data-wk-pano-social-fleet1324')||d.documentElement.classList.contains('wk-shipmain');
     clearFleet1324();
     if(fromFleet){if(typeof w.wkOpenDeckTab!=='function')return;w.__wkMobileDeckEntry1238?.('friends');w.wkOpenDeckTab();}
     retry(()=>{if(!w.__wkMobileDeckNav1259?.state()?.ready)return false;if(!w.__wkMobileDeckNav1259.open(k))return false;syncSocial1324();queueSync();return true;});
   }
   on(w,'wk-pano-trades1324',syncTrade1324);on(w,'wk-pano-social-render1324',syncSocial1324);
   function showcaseEntry(){
     if(session()?.role==='guest'){toast('Войди в аккаунт, чтобы изменить витрину.');return;}
     if(typeof w.wkOpenDeckTab!=='function'){toast('Колода ещё загружается.');return;}
     route('deck');retry(()=>{const p=d.getElementById('wkCabinPaneDeck');if(!visible(p)||!w.__wkMobileDeckNav1259?.state()?.ready)return false;
       if(w.__wkMobileDeckNav1259.state().tab!=='me'||w.__wkMobileDeckNav1259.state().group==='people'){if(!w.__wkMobileDeckNav1259.open('me'))return false;}
       const sc=p.querySelector('.wk-sc.mine:not(.wl)'),edit=sc?.querySelector('button[data-tx="showedit"]');if(!visible(edit)||edit.disabled)return false;edit.click();return true;});
   }
   for(const nav of [socialNav,profileNav])on(nav,'click',e=>{const b=e.target.closest('button[data-pfnav]');if(!b||!visible(nav)||socialBlocked())return;const k=b.dataset.pfnav;
     if(k==='back')goHome();else if(k==='journal')route('journal',b);else if(k==='settings')w.__wikiOpenSettings?.();else if(k==='showcase')showcaseEntry();else if(k==='progress'||k==='achievements')route(k);else if(k==='profile')return;else if(['rules','cloud'].includes(k)){const native=d.querySelector('#wkCabinPaneDeck > .wk-pane-head [data-act="'+k+'"]');if(native&&!native.disabled)native.click();else toast('Раздел ещё загружается.');}else if(['feed','trade','people','ships','bases'].includes(k))openSocial1324(k);
   });
   
   // v1319: native achievement/progress panes, with independent presentation only.
   // CSS follows native hidden state; no second renderer, observer or polling.
   const journeyNavs=[['arcs','Достижения','achievements','storyline','Прогресс'],['storyline','Прогресс','progress','arcs','Достижения']].map(([key,label,icon,other,otherLabel])=>{
     const nav=ownNode(d.createElement('nav'));nav.id=key==='arcs'?'wkPanoAchievements1319':'wkPanoProgress1319';nav.className='pano-journey1319';nav.setAttribute('aria-label',label+' Панорамы');
     nav.innerHTML=`<button type="button" data-pj="back">← Главная</button><div class="pj-brand">${img(icon)}<span><small>ПАНОРАМА · ПУТЬ ПО ГРАНД-ЛАЙНУ</small><strong>${label}</strong></span></div><div class="pj-links" role="group" aria-label="Разделы путешествия">${hub.journey1334.map(([k,t])=>`<button type="button" data-pj="${k}"${(key==='arcs'?k==='achievements':k==='progress')?' aria-current="page"':''}>${t}</button>`).join('')}${key==='storyline'?'<button type="button" data-pj="participants">Прогресс участников</button>':''}</div><button type="button" data-pj="journal">Журнал <i class="pano-journal1332" hidden aria-hidden="true"></i></button><button type="button" data-pj="settings">Настройки</button>`;
     if(articleHost)articleHost.prepend(nav);
     const iconEl=nav.querySelector('img');if(iconEl){const fail=()=>{iconEl.hidden=true;};on(iconEl,'error',fail);if(iconEl.complete&&!iconEl.naturalWidth)fail();}
     on(nav,'click',e=>{const btn=e.target.closest('button[data-pj]');if(!btn||!visible(nav)||socialBlocked())return;const k=btn.dataset.pj;if(k==='back'){goHome();return;}if(k==='journal'){route('journal',btn);return;}if(k==='settings'){w.__wikiOpenSettings?.();return;}if(btn.getAttribute('aria-current')==='page')return;
       if(k==='participants'){route('profile');return;}
       if(['profile','progress','achievements'].includes(k))route(k);
     });return nav;
   });
   // v1426: the native editor remains authoritative, including its auth/draft checks.
   const articleEditor1426=articleNav.querySelector('[data-pa="editor"]'),articleCloud1567=articleNav.querySelector('[data-pa="articleCloud1567"]');
   function articleEditorRole1426(s){return s?.role==='admin'||s?.role==='editor';}
   function openArticleEditor1426(){
     if(!articleEditorRole1426(session()))return;
     if(typeof w.openWikiEditor!=='function'||typeof w.__wikiCanEdit!=='function'){toast('Редактор ещё загружается.');return;}
     if(!w.__wikiCanEdit()){toast(w.__wkArticleEditAccess1265?.()?.message||'Редактирование сейчас недоступно.');return;}
     w.openWikiEditor();
   }
   function syncArticles(){
     const tab=d.body.dataset.activeTab,active=!!articleHost&&root.hidden&&!back.hidden&&!!session()&&!visible(d.getElementById('wkLogin'))&&articleCategories.some(([k])=>k===tab);
     d.body.classList.toggle('wk-pano-articles1304',active);articleNav.hidden=!active;
     articleEditor1426.hidden=!active||!articleEditorRole1426(session());articleCloud1567.hidden=articleEditor1426.hidden;
     for(const b of articleNav.querySelectorAll('.pa-categories button'))attr(b,'aria-pressed',String(b.dataset.pa===tab));
     set(articleNav.querySelector('[data-pa="home"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);
   }
   // Reuse the existing body observer: opening the native editor pauses the home HUD.
   let editorOpen=d.body.classList.contains('wiki-editor-open');
   function syncEditor(){const next=d.body.classList.contains('wiki-editor-open');if(next===editorOpen)return;editorOpen=next;root.inert=next;persistent1388.inert=next;back.inert=next;articleNav.inert=next;deckNav.inert=next;quizNav.inert=next;packNav.inert=next;harborNav.inert=next;shipNav.inert=next;socialNav.inert=next;profileNav.inert=next;journeyNavs.forEach(nav=>nav.inert=next);if(next){stopHarborArt1329();stopClock();}else if(!root.hidden)queueSync();}
   root.inert=editorOpen;persistent1388.inert=editorOpen;back.inert=editorOpen;articleNav.inert=editorOpen;deckNav.inert=editorOpen;quizNav.inert=editorOpen;packNav.inert=editorOpen;harborNav.inert=editorOpen;shipNav.inert=editorOpen;socialNav.inert=editorOpen;profileNav.inert=editorOpen;journeyNavs.forEach(nav=>nav.inert=editorOpen);
   const articleObserver=new MutationObserver(records=>{if(d.hidden){perf.hiddenDeferrals++;return;}if(records.some(r=>r.attributeName==='data-active-tab')){if(d.body.dataset.activeTab!=='favorites')clearFleet1324(true);syncArticles();syncDeckNav();queuePack();syncSocial1324();syncDockBack1421();}if(records.some(r=>r.attributeName==='class'))syncEditor();});partialDisposers.push(()=>articleObserver.disconnect());articleObserver.observe(d.body,{attributes:true,attributeFilter:['data-active-tab','class']});
   on(articleNav,'click',e=>{const b=e.target.closest('button[data-pa]');if(!b||articleNav.hidden||busy())return;const k=b.dataset.pa;
     if(k==='articleCloud1567'){w.__wkArticleMigration1567?.();return;}if(k==='editor'){openArticleEditor1426();return;}if(k==='home'){goHome();return;}if(k==='journal'){route('journal',b);return;}if(k==='search'){w.openGlobalSearch?.();return;}if(k==='settings'){w.__wikiOpenSettings?.();return;}
     if(articleCategories.some(([key])=>key===k)&&typeof w.switchTab==='function'){w.switchTab(k);syncArticles();}
   });
   
   function attr(el,k,v){if(v){if(el.getAttribute(k)!==v)el.setAttribute(k,v);}else if(el.hasAttribute(k))el.removeAttribute(k);}
   function hideIf1339(el,v){if(el.hidden!==v)el.hidden=v;}
   function cosmetics(c={}){const n=c.nkt==='n'||c.nkt==='b'?c.nkc:'',t=c.nkt==='t'||c.nkt==='b'?c.nkc:'';attr(avatar,'data-wk-frm',c.avf);attr(name,'data-wk-nk',n);attr(title,'data-wk-nk',t);name.classList.toggle('wk-nm',!!n);title.classList.toggle('wk-ttl',!!t);}
   function readSnapshot(s){perf.homeReads++;let x=null;try{x=w.__wkMobileHomeSnapshot1236?.();}catch(e){}return x&&s&&s.role!=='guest'&&x.login===s.login?x:null;}
   // v1328: presentation only, reuse the account-scoped mobile snapshots and existing clock.
   function count1328(n){return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;}
   function badge1328(key,n,label,completed=false){const count=count1328(n);for(const el of [...root.querySelectorAll('[data-pano-count="'+key+'"]'),...persistent1388.querySelectorAll('[data-pano-count="'+key+'"]')]){hideIf1339(el,!count);set(el,count?(completed?'✓ '+count+'/6':count>99?'99+':count):'');attr(el,'title',count?label+': '+count:'');}return count;}
   function label1328(key,base,details){const b=q('[data-pano="'+key+'"]'),label=base+details.filter(Boolean).map(x=>' · '+x).join('');attr(b,'aria-label',label);const hot=b.getAttribute('aria-keyshortcuts');attr(b,'title',label+(hot?' · клавиша '+hot:''));}
   function pendingReward1328(s){if(!s?.login||s.role==='guest')return null;try{const p=w.__wkMobileRewardPending1253?.();return p?.login===s.login&&count1328(p.n)>0?p:null;}catch(e){return null;}}
   function rewardIndicators1328(s,data){
     let r=null,h=null,p=null,bases=null;
     if(data&&s?.login&&s.role!=='guest'&&data.login===s.login){
       try{const a=w.__wkMobileRewardSnapshot1239?.();if(a?.login===s.login)r=a;}catch(e){}
       try{const a=w.__wkMobileHarborBadges1283?.();if(a?.login===s.login)h=a;}catch(e){}
       bases=hub.readBases1384(s);
       p=pendingReward1328(s);
     }
     const a=badge1328('achievements',r?.achievements,'Незабранные награды за достижения'),e=badge1328('polls',r?.examPacks,'Наградные наборы за экзамены'),c=badge1328('quizCompleted',r?.quizCompleted,'Выполненные задания опросов',true),v=badge1328('voyages',h?.returned,'Корабли с завершёнными рейсами'),t=badge1328('harborTasks',h?.tasks,'Незабранные награды Гавани');
     label1328('achievements','Достижения',[a?'наград к получению: '+a:'']);label1328('polls','Опросы',[e?'наградных наборов: '+e:'',c?'выполнено заданий: '+c+'/6':'']);label1328('voyages','Плавания',[v?'завершённых рейсов: '+v:'']);const notices=hub.sceneNotices1421(h,bases);badge1328('sceneHarbor1421',notices.harbor,notices.harborDetails.join(' · '));badge1328('sceneBases1421',notices.bases,notices.baseDetails.join(' · '));label1328('harbor','Гавань',notices.harborDetails);label1328('bases','Базы',notices.baseDetails);label1328('harborTasks','Задания',[t?'наград к получению: '+t:'']);
     const resume=q('[data-pano="resumeReward"]');hideIf1339(resume,!p);if(resume.disabled!==!!data?.pendingPack)resume.disabled=!!data?.pendingPack;set(resume,p?'Продолжить: '+p.title+' · '+p.n:'');attr(resume,'title',p?(resume.disabled?'Сначала заверши обычный набор':resume.textContent):'');
   }
   function updateTimer(){const left=packDeadline===null?NaN:Math.max(0,packDeadline-Date.now()),view=hub.packView1333(snapshot,session()?.login,left);set(timer,view.timer);hideIf1339(timer,view.state!=='waiting');hideIf1339(packReadyDot,view.state==='waiting');if(packReadyDot.dataset.state!==view.state)packReadyDot.dataset.state=view.state;label1328('pack','Набор карт',[view.detail]);}
   function refreshProfile(s){snapshot=readSnapshot(s);lastProfileRead=Date.now();packDeadline=Number.isFinite(snapshot?.remainingMs)?lastProfileRead+snapshot.remainingMs:null;updateTimer();paintIdentity(s);paintAvatar(s);syncProgress1323(s);rewardIndicators1328(s,snapshot);syncTrade1324();}
   const sceneLabels={home:'Главная',harbor:'Гавань',bases:'Базы'};
   const statuses={idle:'В гавани',sail:'В плавании',returned:'Ожидает разгрузки',hunt:'На охоте',huntReady:'Охота завершена',waiting:'Ждёт напарника',expedition:'В экспедиции',expeditionReady:'Экспедиция завершена',repair:'На ремонте'};
   const ready=x=>['returned','huntReady','expeditionReady'].includes(x.status), sailing=x=>['sail','hunt','expedition','waiting'].includes(x.status);
   function readHarbor(s,withArt=false){if(!s||s.role==='guest')return null;try{perf.harborReads++;const a=w.__wkMobileHarborSnapshot1237?.({summaryOnly:!withArt});return a&&a.login===s.login?a:null;}catch(e){return null;}}
   function make(tag,cls,value){const el=d.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=String(value);return el;}
   function action(label,route,tab,ship){const b=make('button','',label);b.type='button';b.dataset.pano=route;if(tab)b.dataset.panoTab=tab;if(Number.isInteger(ship))b.dataset.panoShip=String(ship);return b;}
   function meter(current,total){const m=make('progress','pano-meter');m.max=Math.max(1,Number(total)||0);m.value=Math.min(m.max,Math.max(0,Number(current)||0));m.setAttribute('aria-label',`${current} из ${total}`);return m;}
   // v1329: read-only ship art, prepared only in the visible Harbor. Keep the
   // same saved renderer, ownership and revision checks used by the mobile hub.
   let harborArtObserver1329=null,harborArtFrame1329=null,harborArtQueue1329=new Set(),harborArtData1329=null;
   const harborArtHost1329=()=>q('.pano-harbor-data');
   const harborArtActive1329=()=>!signal.aborted&&!d.hidden&&!root.hidden&&scene==='harbor'&&!editorOpen;
   function stopHarborArt1329(){harborArtObserver1329?.disconnect();harborArtObserver1329=null;if(harborArtFrame1329!==null)w.cancelAnimationFrame(harborArtFrame1329);harborArtFrame1329=null;harborArtQueue1329.clear();}
   partialDisposers.push(stopHarborArt1329);
   function clearHarborArt1329(){stopHarborArt1329();harborArtData1329=null;}
   function harborModel1329(x){const el=make('div','pano-ship-art1329'),rev=Number(x.artRev)||0;el.dataset.shipId=String(x.id);el.dataset.shipRev=String(rev);el.dataset.artState=rev>0?'pending':'fallback';el.setAttribute('aria-hidden','true');el.append(make('span','pano-art-placeholder1329',rev>0?'Изображение корабля загружается…':'Изображение пока недоступно'));return el;}
   function failHarborArt1329(el){const n=(Number(el.dataset.artAttempts)||0)+1;el.dataset.artAttempts=String(n);el.dataset.artRetry=String(Date.now()+1500*n);el.dataset.artState='fallback';set(el.firstElementChild,'Изображение пока недоступно');perf.artFailures1329++;}
   function renderHarborArt1329(el){
     const ss=session(),id=Number(el.dataset.shipId),rev=Number(el.dataset.shipRev);
     if(!harborArtActive1329()||!el.isConnected||!harborArtHost1329().contains(el)||!ss||owner(ss)!==who||ss.role==='guest'||harborArtData1329?.login!==ss.login)return;
     if(!harborArtData1329.ships?.some(x=>x.id===id&&x.artRev===rev))return;
     perf.artReads1329++;let res=null;try{res=w.__wkMobileHarborArt1256?.(ss.login,id,rev);}catch(e){}
     if(!res||res.login!==ss.login||res.id!==id||res.rev!==rev||typeof res.svg!=='string'){failHarborArt1329(el);return;}
     const t=d.createElement('template');t.innerHTML=res.svg;const svg=t.content.firstElementChild;
     if(t.content.children.length!==1||svg?.localName!=='svg'||svg.namespaceURI!=='http://www.w3.org/2000/svg'){failHarborArt1329(el);return;}
     // v1480: preserve trusted inline SVG weather and motion layers in Harbor ship art.
     // Keep masks, filters, WebP layers and internal SVG animation elements.
     svg.querySelectorAll('script,foreignObject,iframe,object,embed,a').forEach(n=>n.remove());
     for(const n of [svg,...svg.querySelectorAll('*')])for(const a of Array.from(n.attributes)){
       if(/^on/i.test(a.name))n.removeAttribute(a.name);
       else if(/^(?:xlink:)?href$/i.test(a.name)){
         const v=a.value.trim(),image=n.localName==='image'||n.localName==='feImage';
         if(!v.startsWith('#')&&!(image&&/^(?:https?:\/\/|data:image\/|(?:\.\/)?assets\/webp\/)/i.test(v)))n.removeAttribute(a.name);
       }
     }
     svg.setAttribute('aria-hidden','true');svg.removeAttribute('role');svg.removeAttribute('aria-label');svg.setAttribute('focusable','false');
     el.replaceChildren(svg);el.dataset.artState='ready';perf.artRenders1329++;
   }
   function drainHarborArt1329(){harborArtFrame1329=null;if(!harborArtActive1329()){stopHarborArt1329();return;}const el=harborArtQueue1329.values().next().value;if(el){harborArtQueue1329.delete(el);try{renderHarborArt1329(el);}catch(e){if(el.isConnected&&el.dataset.artState!=='ready')failHarborArt1329(el);}}if(harborArtQueue1329.size)harborArtFrame1329=w.requestAnimationFrame(drainHarborArt1329);}
   function enqueueHarborArt1329(el){if(!harborArtActive1329()||el.dataset.artState!=='pending'||!el.isConnected)return;harborArtQueue1329.add(el);if(harborArtFrame1329===null)harborArtFrame1329=w.requestAnimationFrame(drainHarborArt1329);}
   function observeHarborArt1329(){
     if(!harborArtActive1329())return;const host=harborArtHost1329();
     for(const el of host.querySelectorAll('.pano-ship-art1329[data-art-state="fallback"][data-art-retry]'))if(Number(el.dataset.artAttempts)<3&&Date.now()>=Number(el.dataset.artRetry)){el.dataset.artState='pending';set(el.firstElementChild,'Изображение корабля загружается…');}
     const nodes=host.querySelectorAll('.pano-ship-art1329[data-art-state="pending"]');if(!nodes.length)return;
     if(!w.IntersectionObserver){nodes.forEach(enqueueHarborArt1329);return;}
     if(!harborArtObserver1329)harborArtObserver1329=new w.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){harborArtObserver1329?.unobserve(e.target);enqueueHarborArt1329(e.target);}},{root:q('.pano-harbor-scene'),rootMargin:'100px 0px'});
     nodes.forEach(el=>{if(!harborArtQueue1329.has(el))harborArtObserver1329.observe(el);});
   }
   function tickHarbor(){for(const el of q('.pano-harbor-data').querySelectorAll('[data-pano-end]')){const sec=Math.max(0,Math.ceil((Number(el.dataset.panoEnd)-Date.now())/1000));set(el,sec?`Осталось ${Math.floor(sec/3600)}:${String(Math.floor(sec/60)%60).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:'Время вышло · открой раздел');}}
   function renderHarbor(s){
     if(scene!=='harbor'||root.hidden)return;lastHarborRead=Date.now();const a=readHarbor(s,true),host=q('.pano-harbor-data'),sig=JSON.stringify([owner(s),a]);harborArtData1329=a;if(sig===harborSig){tickHarbor();observeHarborArt1329();return;}harborSig=sig;perf.harborRenders++;stopHarborArt1329();const oldModels=new Map([...host.querySelectorAll('.pano-ship-art1329')].map(el=>[el.dataset.shipId+'|'+el.dataset.shipRev,el]));
     const focus=host.contains(d.activeElement)?[d.activeElement.dataset.pano,d.activeElement.dataset.panoTab,d.activeElement.dataset.panoShip,d.activeElement.dataset.panoKey]:null;const scroll=q('.pano-harbor-scene').scrollTop;
     host.replaceChildren();if(!a){host.append(make('p','pano-panel',s?.role==='guest'?'Гавань доступна участникам после входа.':'Загрузка данных флота…'));return;}
     const ships=Array.isArray(a.ships)?a.ships:[], overview=hub.harborOverview1383(a),c=overview.counts,counts=make('div','pano-fleet-counts');for(const [label,num] of [['В порту',c.idle],['На ремонте',c.repair],['В море',c.sailing],['Вернулись',c.ready]]){const box=make('div','pano-panel');box.append(make('strong','',num),make('span','',label));counts.append(box);}host.append(counts);
     const columns=make('div','pano-harbor-columns pano-overview1383'),fleet=make('section','pano-panel pano-fleet'),tasks=make('section','pano-panel pano-tasks');fleet.append(make('h2','','Мой флот · '+ships.length));tasks.append(make('h2','','Задания Гавани'));columns.append(fleet,tasks);host.append(columns);
     if(!ships.length&&!a.building)fleet.append(make('p','','Пока нет кораблей. Построй лодку в разделе «Флот».'));
     if(a.building){const row=make('div','pano-ship'),t=make('small','');t.dataset.panoEnd=String(a.building.end);row.append(make('b','',a.building.name+' · строится'),t);fleet.append(row);}
     for(const x of ships){const row=make('article','pano-ship'),info=make('div','pano-ship-info');row.dataset.status=x.status;info.append(make('b','',x.name),make('small','',x.type+' · прочность '+Math.round(Number(x.hp)||0)+'%'),meter(x.hp,100),make('span','pano-ship-status',statuses[x.status]||'Статус неизвестен'));if(x.status!=='idle'&&x.detail)info.append(make('small','',x.detail));if(x.end>0&&!ready(x)&&x.status!=='waiting'){const t=make('small','');t.dataset.panoEnd=String(x.end);info.append(t);}row.classList.add('pano-ship-with-art1329');const model=oldModels.get(x.id+'|'+(Number(x.artRev)||0))||harborModel1329(x);const label=hub.harborAction1383(x);if(label)info.append(action(label,'harborShip',x.tab,x.id));row.append(model,info);fleet.append(row);}
     if(a.voyPacks>0||a.voyPackActive||a.stash>0){const rewards=make('section','pano-rewards1383');rewards.append(make('h3','','Добыча и награды'));if(a.voyPacks>0||a.voyPackActive)rewards.append(make('p','','Наборы из плаваний: '+(a.voyPacks||0)));if(a.voyPackActive)rewards.append(make('small','','Есть недосмотренный набор'));if(a.stash>0)rewards.append(make('p','','Добыча автоплаваний: '+a.stash+' рейсов'));rewards.append(action(a.voyPackActive?'Продолжить распаковку':'К добыче','voyages'));fleet.append(rewards);}
     tasks.append(make('b','','Путь к Ван Пис · '+a.goalDone+' из '+a.goalTotal),meter(a.goalDone,a.goalTotal));if(a.goal){tasks.append(make('p','',a.goal.title),meter(a.goal.current,a.goal.total),make('small','',a.goal.current+' из '+a.goal.total+' · '+a.goal.reward));}else tasks.append(make('p','','Все главные цели выполнены.'));
     for(const p of overview.periods){const group=make('section','pano-task-summary pano-task-summary1383');group.append(make('h3','',p.label));if(p.total!==null){group.append(meter(p.done,p.total),make('small',p.ready?'pano-ready1383':'',`Получено ${p.done} из ${p.total}${p.ready?' · '+p.ready+' к получению':''}`));}else group.append(make('small','',ships.length?'Открой доску для обновления':'После постройки лодки'));tasks.append(group);}
     tickHarbor();if(focus){const next=[...host.querySelectorAll('button')].find(b=>b.dataset.pano===focus[0]&&b.dataset.panoTab===focus[1]&&b.dataset.panoShip===focus[2]&&b.dataset.panoKey===focus[3]);next?.focus({preventScroll:true});}q('.pano-harbor-scene').scrollTop=scroll;observeHarborArt1329();
   }
   const statusPanels1473=mountStatusPanels1473(root,signal);
   let crewSig1317='';
   // v1320: the visible countdown reaches its own terminal label without waiting for a snapshot.
   const crewDone1320={sail:'returned',hunt:'huntReady',expedition:'expeditionReady',repair:'idle'};
   function tickCrew1317(){if(scene==='bases'&&!root.hidden){hub.tickBaseJobs1396(q('.base-overview1384'));return;}if(scene!=='home'||root.hidden)return;statusPanels1473.tick();for(const el of q('[data-pano-crew]').querySelectorAll('[data-crew-end]')){const sec=Math.max(0,Math.ceil((Number(el.dataset.crewEnd)-Date.now())/1000));set(el,sec?`${String(Math.floor(sec/3600)).padStart(2,'0')}:${String(Math.floor(sec/60)%60).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:el.dataset.crewDone);if(!sec&&el.dataset.crewReady){const row=el.parentElement;if(row.dataset.status!==el.dataset.crewReady)row.dataset.status=el.dataset.crewReady;attr(el,'title',el.dataset.crewDone);}}}
   function renderSide(s){homeShip1423.sync(s,scene==='home'&&!editorOpen);if(scene==='harbor')return;if(scene==='bases'){hub.paintBases1384(q('.base-overview1384'),dock,s);return;}if(scene!=='home')return;const info=q('[data-pano-info]'),a=readHarbor(s),ships=a?.ships,host=q('[data-pano-crew]');set(info,Array.isArray(ships)?`Корабли в плавании: ${ships.filter(sailing).length} из ${ships.length}`:s?.role==='guest'?'Гостевой режим':'Игровые данные загружаются…');
     const rows=Array.isArray(ships)?ships.map(x=>[x.id,x.name,x.status,x.end]):[],sig=JSON.stringify([owner(s),rows]);if(crewSig1317!==sig){crewSig1317=sig;const panel=q('.pano-side'),scroll=panel.scrollTop;host.replaceChildren();for(const x of rows){const [id,label,status,end]=x,row=make('button','pano-crew-row1317'),n=make('span','pano-crew-name1317',label),val=make('span','pano-crew-time1317',statuses[status]||'Нет данных');n.title=label;row.type='button';row.dataset.pano='crewShortcut1422';row.dataset.panoShip=String(id);row.dataset.status=status;row.title='Открыть корабль: '+label;val.title=statuses[status]||'';if(['sail','hunt','expedition','repair'].includes(status)&&Number.isFinite(Number(end))&&Number(end)>0){val.dataset.crewEnd=String(end);val.dataset.crewReady=crewDone1320[status];val.dataset.crewDone=status==='repair'?'Ремонт завершён':statuses[crewDone1320[status]];}row.append(n,val);host.append(row);}panel.scrollTop=scroll;}
     statusPanels1473.render(s,hub.readBases1384(s,{hud1473:true}));tickCrew1317();
   }
   function paintScene(){root.dataset.scene=scene;persistent1388.dataset.scene=scene;paintDock1378();syncProgress1323(session());root.setAttribute('aria-label',sceneLabels[scene]+' · Панорама');statusPanels1473.show(scene==='home');q('.pano-bases-scene').hidden=scene!=='bases';q('.pano-harbor-scene').hidden=scene!=='harbor';q('.pano-background-tool').hidden=scene!=='home';for(const b of q('.pano-scenes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.pano===scene));}
   function harborBack1464(){const r=w.__wkLinks1415?.current();return returnScene==='harbor'&&['voyages','currentVoyages'].includes(r?.view)?'home':returnScene;}
   function updateBack(){const target=harborBack1464(),label=target==='harbor'?'Плавания':sceneLabels[target];set(shipNav.querySelector('[data-ps=back]'),'← '+label);for(const nav of journeyNavs)set(nav.querySelector('[data-pj="back"]'),'← '+label);for(const nav of [socialNav,profileNav])set(nav.querySelector('[data-pfnav=back]'),'← '+label);set(quizNav.querySelector('[data-pq="back"]'),target==='home'?'← Главная':'← '+label);back.textContent=target==='home'?'⌂ Главная':'← '+label;back.setAttribute('aria-label','Вернуться: '+label);set(dockBack1388,'← '+label);dockBack1388.setAttribute('aria-label','Вернуться: '+label);}
   // Profile is read-only and scoped to the active account. Keep image DOM stable
   // across balance changes so saved crop and ongoing CSS effects never restart.
   function paintIdentity(s){
     const label=String(s.name||s.login||'Гость'), caption=snapshot?(snapshot.title||'Без титула'):s.role==='guest'?'Гость':'Загрузка профиля…';
     set(name,label);set(title,caption);attr(name,'title',label);attr(title,'title',caption);
     const amount=snapshot&&Number.isFinite(snapshot.belli)?fmt.format(snapshot.belli):'—';set(balance,amount);attr(q('.pano-balance'),'aria-label','Баланс белли: '+amount);
     cosmetics(snapshot?.cosmetics||{});
   }
   function paintAvatar(s){
     const fallback=String(s.name||s.login||'?').charAt(0).toUpperCase();let av='';try{if(s.role!=='guest')av=w.__wkAvHTML?.(s.login)||'';}catch(e){}
     const sig=owner(s)+'|'+av+'|'+fallback;if(sig===avatarSig)return;avatarSig=sig;
     if(!av){photo.textContent=fallback;return;}
     photo.innerHTML=av;const im=photo.querySelector('img');if(!im){photo.textContent=fallback;return;}
     im.decoding='async';im.loading='eager';
     const failed=()=>{if(avatarSig===sig&&photo.contains(im))photo.textContent=fallback;};on(im,'error',failed,{once:true});if(im.complete&&!im.naturalWidth)failed();
   }
   let journalKey1339=null,journalButtons1339=null;
   function syncJournal1312(){
     const native=d.getElementById('wkNoticeButton1187'),s=session();const ready=!!(s&&s.role!=='guest'&&s.login&&native&&!native.hidden&&native.dataset.njOwner1312===String(s.login));const n=ready?Math.max(0,Math.trunc(Number(native.dataset.njCount1312)||0)):0;
     const key=JSON.stringify([owner(s),ready,n]);if(key===journalKey1339){perf.journalSkipped1339++;return;}
     if(!journalButtons1339)journalButtons1339=[q('[data-pano="journal"]'),...[shipNav,harborNav,deckNav,articleNav,quizNav,socialNav,profileNav,...journeyNavs].map(nav=>nav.querySelector('[data-ps=journal],[data-ph=journal],[data-pd=journal],[data-pa=journal],[data-pq=journal],[data-pfnav=journal],[data-pj=journal]'))];
     const label=ready?'Журнал · '+n+' непрочитанных':'Журнал · доступен после загрузки колоды';
     for(const btn of journalButtons1339){const badge=btn.querySelector('i');hideIf1339(badge,!n);set(badge,n>99?'99+':n||'');attr(btn,'aria-label',label);attr(btn,'title',label);}
     journalKey1339=key;perf.journalPaints1339++;
   }
   function refresh(s){if(!s)return;refreshProfile(s);renderSide(s);}
   function syncDockBack1421(){
     const upper=[articleNav.querySelector('[data-pa="home"]'),deckNav.querySelector('[data-pd="home"]'),packNav.querySelector('[data-pp="back"]'),quizNav.querySelector('[data-pq="back"]'),harborNav.querySelector('[data-ph="back"]'),shipNav.querySelector('[data-ps="back"]'),socialNav.querySelector('[data-pfnav="back"]'),profileNav.querySelector('[data-pfnav="back"]'),...journeyNavs.map(nav=>nav.querySelector('[data-pj="back"]'))];
     dockBack1388.hidden=persistent1388.hidden||upper.some(visible);
   }
   function dockLocation1388(interior){
     persistent1388.hidden=!interior;dockBack1388.hidden=!interior;
     persistent1388.dataset.scene=scene;
     const target=interior?persistent1388:root;
     if(dockWrap1388.parentNode!==target)target.append(dockWrap1388);
     if(interior)loadSceneImages1341();
   }
   function refreshInterior1388(s){
     if(!s||persistent1388.hidden||d.hidden||editorOpen)return;
     if(!articleNav.hidden){hideIf1339(articleEditor1426,!articleEditorRole1426(s));hideIf1339(articleCloud1567,!articleEditorRole1426(s));}
     syncDeckEditor1482(s);
     if(Date.now()-lastProfileRead>=5000){refreshProfile(s);if(scene==='bases')hub.paintBases1384(q('.base-overview1384'),dock,s);if(visible(deckNav))set(deckNav.querySelector('.pd-wallet b'),snapshot&&Number.isFinite(snapshot.belli)?fmt.format(snapshot.belli):'—');}else updateTimer();syncDockBack1421();
   }
   function hide(){
     homeShip1423.clear();
     if(!root.hidden&&scene==='harbor'){clearHarborArt1329();harborSig='';q('.pano-harbor-data').replaceChildren();}
     else stopHarborArt1329();
     background?.close();root.hidden=true;restore();stopClock();
   }
   function sync(){if(signal.aborted)return;if(d.hidden){perf.hiddenDeferrals++;stopClock();return;}perf.syncs++;syncEditor();const s=session(),id=owner(s),eligible=!!s&&!visible(d.getElementById('wkLogin'));syncJournal1312();if(id!==who){clearHarborArt1329();clearFleet1324(true);packClear();cancelRoute();who=id;progressOwner='';progressClear();avatarSig='';snapshot=null;packDeadline=null;lastProfileRead=0;set(deckNav.querySelector('.pd-wallet b'),'—');photo.textContent='?';set(name,'Игрок');set(title,'—');set(balance,'—');attr(name,'title','');attr(title,'title','');attr(q('.pano-balance'),'aria-label','Баланс белли: —');set(timer,'--:--');timer.hidden=false;if(packReadyDot)packReadyDot.hidden=true;rewardIndicators1328(null,null);label1328('pack','Набор карт',[]);cosmetics();scene=wantHome?(urlScene1327()||scene):(w.__wkLinks1415?.current()?.scene||'home');returnScene=scene;harborSig='';crewSig1317='';q('[data-pano-crew]').replaceChildren();q('.pano-harbor-data').replaceChildren();paintScene();updateBack();background?.sync(s);}if(eligible&&mode.getState()?.active==='desktop-game'&&w.__wkLinks1415?.pending()&&!busy()){if(restoreRoute1415())return;}if(eligible&&wantHome&&scene==='harbor'&&!busy()&&(s.role==='guest'||w.__wkDeckApi?.ready?.())&&route('voyages')===true)return;if(!eligible||!wantHome||(root.hidden&&busy())){syncSocial1324();hide();back.hidden=!eligible;dockLocation1388(eligible&&!wantHome);if(eligible&&!wantHome){refreshInterior1388(s);if(clock===null)clock=w.setInterval(()=>{if(signal.aborted||d.hidden||persistent1388.hidden||editorOpen){stopClock();return;}const cur=session();if(owner(cur)!==who||visible(d.getElementById('wkLogin'))){sync();return;}refreshInterior1388(cur);},1000);}syncArticles();syncDeckNav();syncShip1321();queuePack();syncDockBack1421();syncProgress1323(eligible?s:null);return;}back.hidden=true;if(!persistent1388.hidden)stopClock();dockLocation1388(false);root.hidden=false;loadSceneImages1341();syncSceneRoute1327();syncArticles();take();endBoot1327();background?.resize();if(!d.hidden&&!editorOpen){refresh(s);if(clock===null)clock=w.setInterval(()=>{const cur=session();if(signal.aborted||d.hidden||root.hidden||editorOpen){stopClock();return;}if(owner(cur)!==who||visible(d.getElementById('wkLogin'))){sync();return;}perf.clockTicks++;if(Date.now()-lastProfileRead>=5000){refreshProfile(cur);if(scene==='home'||scene==='bases')renderSide(cur);}else updateTimer();if(scene==='home'||scene==='bases')tickCrew1317();},1000);}else{syncProgress1323(s);stopClock();}markReady1340();}
   // v1340: only mark startup once the active Panorama scene is actually visible.
   let readyMarked1340=false;
   function markReady1340(){if(readyMarked1340||signal.aborted||d.hidden||root.hidden||scene!=='home'||d.documentElement.classList.contains('wk-boot')||mode.getState()?.active!=='desktop-game')return;readyMarked1340=true;w.__wkPerf1270?.boot?.('homeReady');}
   on(w,'wk-interface-mode1299',()=>{markReady1340();queueSync();});
   on(w,'load',markReady1340,{once:true});
   on(w,'wk-legacy-boot-finished1340',markReady1340,{once:true});
   function queueSync(){if(signal.aborted)return;if(d.hidden){perf.hiddenDeferrals++;return;}if(frame===null)frame=w.requestAnimationFrame(()=>{frame=null;sync();});}
   // Observe only login visibility while mounted; no document-wide observation or polling in interior screens.
   function watchLogin(){loginObserver?.disconnect();const el=d.getElementById('wkLogin');if(el){loginObserver=new MutationObserver(queueSync);loginObserver.observe(el,{attributes:true,attributeFilter:['hidden','class','style']});}}
   function chooseScene(k){if(!Object.hasOwn(sceneLabels,k))return;if(k==='harbor'){clearHarborArt1329();harborSig='';scene='harbor';paintScene();if(route('voyages')===true)return true;/* data not ready: retain dock, never render the obsolete overview */}
     if(!w.__wkLinks1415?.pending())w.__wkLinks1415?.open(k,k);if(scene!==k){clearHarborArt1329();harborSig='';q('.pano-harbor-data').replaceChildren();}scene=k;paintScene();loadSceneImages1341();if(!root.hidden)syncSceneRoute1327();root.scrollTop=0;q('.pano-harbor-scene').scrollTop=0;renderSide(session());}
   function goHome(){if(busy()||w.__wkMobileReloadBlocked1267?.()){toast('Заверши текущую операцию перед возвращением на главный экран.');return;}if(!quizExit())return;clearFleet1324(true);packClear();cancelRoute();wantHome=true;const target=harborBack1464();if(chooseScene(target)===true)return;syncSceneRoute1327(urlScene1327()?'replace':'pano-push');sync();if(!root.hidden)q(`.pano-scenes [data-pano="${scene}"]`).focus({preventScroll:true});}
   function retry(fn,limit=25,onTimeout){const at=routeEpoch,account=owner(session());let n=0;const step=()=>{routeJob=null;if(signal.aborted||at!==routeEpoch||owner(session())!==account||wantHome)return;try{if(fn())return;}catch(e){console.warn('Panorama route',e);}if(++n<limit)routeJob=w.setTimeout(step,100);else if(onTimeout)onTimeout();else toast('Раздел ещё не готов. Попробуй открыть его повторно.');};step();}
   function leave(){wantHome=false;w.__wkPanoScene1327=null;clearFleet1324(true);packClear();cancelRoute();returnScene=scene;updateBack();endBoot1327();hide();back.hidden=false;dockLocation1388(!!session()&&!visible(d.getElementById('wkLogin')));queueSync();syncArticles();}
   function cab(k){if(typeof w.switchTab!=='function')return false;w.switchTab('favorites');retry(()=>{if(k==='overview'&&typeof w.__wkCabOpen==='function'){w.__wkCabOpen(k);queueSync();return true;}const b=k==='overview'?d.querySelector('#favoritesSection .wk-ov-tab'):d.querySelector(`#favoritesSection .cabin-subnav [data-cabin-tab="${k}"],#favoritesSection .cabin-subnav [data-wk-cabin-tab="${k}"]`);if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return false;b.click();queueSync();return true;});return true;}
   // v1313: one scoped keyboard dispatcher, no writes or synthetic game commands.
   // Native buttons retain Enter/Space, native dialogs retain their Escape and Tab.
   const dock=q('.pano-dock'),scenes=q('.pano-scenes'),footerHelp=q('[data-pano="keys"]');
   let keyHelp=null,keyHelpTrigger=null;
   const modalSelector='dialog[open],[role="dialog"]:not(.wk-set-ov),.wk-set-ov.open,#globalSearchModal.active,#imageViewer.active,#wikiEditorOverlay.open,#wkShopPriceEditor,#wkDkZoom,#wkArOv,#wkDkRules,#wkDkCloud,#wkTxComp,.wk-shp-ov,.wk-pr-overlay';
   function modalOpen1313(){return [...d.querySelectorAll(modalSelector)].some(el=>visible(el)&&(!el.matches('dialog')||el.open)&&el.getAttribute('aria-hidden')!=='true');}
   function controlsBlocked1313(){return signal.aborted||d.hidden||!session()||visible(d.getElementById('wkLogin'))||editorOpen||busy()||modalOpen1313()||!!w.__wkMobileReloadBlocked1267?.()||!!(packOwner&&packBlocked());}
   function editable1313(el){return !!(el?.isContentEditable||el?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="combobox"],[role="slider"],[role="spinbutton"],iframe,video,audio'));}
   function focusables1313(bar,selector='button'){return [...bar.querySelectorAll(selector)].filter(b=>!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&!b.closest('[inert]')&&visible(b));}
   function paintDock1378(){
     if(dock.dataset.scene1378===scene)return;dock.dataset.scene1378=scene;
     const active=hub.dockFor1378(scene), keys=active.map(x=>x[0]);
     dock.hidden=!active.length;dock.setAttribute('aria-label','Разделы: '+sceneLabels[scene]);dock.style.setProperty('--pano-dock-count1378',String(Math.max(1,active.length)));
     for(const b of dock.querySelectorAll('.pano-entry')){
       const i=keys.indexOf(b.dataset.pano);b.hidden=i<0;
       if(i<0){b.removeAttribute('aria-keyshortcuts');continue;}
       const key=String(i+1);b.style.order=String(i);b.setAttribute('aria-keyshortcuts',key);
       const label=b.getAttribute('aria-label')||active[i][1];b.title=label+' · клавиша '+key;
       let tip=b.querySelector('.pano-keycap1313');if(!tip){tip=d.createElement('kbd');tip.className='pano-keycap1313';tip.setAttribute('aria-hidden','true');b.append(tip);}set(tip,key);
     }
     // Match DOM order to visual order for Tab and arrow navigation. No node recreation.
     for(const k of keys){const b=dock.querySelector('[data-pano="'+k+'"]');if(b)dock.append(b);}
   }
   function markKeys1313(){footerHelp.setAttribute('aria-keyshortcuts','Shift+K');footerHelp.title='Управление · Shift+K';back.setAttribute('aria-keyshortcuts','Shift+H');back.title='Вернуться к игровой сцене · Shift+H';}
   function showKeys1313(){if(controlsBlocked1313()||(!root.hidden&&!visible(root)))return;keyHelpTrigger=d.activeElement;if(!keyHelp){keyHelp=d.createElement('dialog');keyHelp.id='wkPanoKeys1313';keyHelp.setAttribute('aria-labelledby','wkPanoKeysTitle1313');keyHelp.innerHTML=`<div class="pkeys-head"><div><small>ПАНОРАМА · ПК</small><h2 id="wkPanoKeysTitle1313">Клавиши и управление</h2></div><button type="button" data-close-keys>Закрыть</button></div><p>Цифры открывают разделы текущей сцены, когда фокус находится на панели Панорамы или на странице вне поля ввода.</p><div class="pkeys-grid">${hub.dockFor1378(scene).map(([k,t],i)=>`<div><kbd>${i+1}</kbd><span>${t}</span></div>`).join('')}</div><dl><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Выбор элемента панели; на панели сцен — переход между сценами.</dd><dt><kbd>Home</kbd> <kbd>End</kbd></dt><dd>Первый и последний элемент выбранной панели.</dd><dt><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd></dt><dd>Следующий и предыдущий элемент.</dd><dt><kbd>Enter</kbd> / <kbd>Space</kbd></dt><dd>Открыть выбранный раздел или нажать кнопку.</dd><dt><kbd>Shift+H</kbd></dt><dd>Вернуться к игровой сцене.</dd><dt><kbd>Shift+K</kbd></dt><dd>Открыть эту справку.</dd><dt><kbd>Esc</kbd></dt><dd>Закрыть текущее окно; из ожидающего набора — вернуться к сцене.</dd></dl><p class="pkeys-note">Мышь: нажимай иконки и кнопки сцен. Наведение на иконку показывает её клавишу. Горячие клавиши не действуют при вводе текста, открытых диалогах или незавершённых операциях.</p>`;d.body.append(keyHelp);on(keyHelp,'click',e=>{if(e.target.closest('[data-close-keys]'))keyHelp.close();});on(keyHelp,'close',()=>{const prev=keyHelpTrigger;keyHelpTrigger=null;if(!signal.aborted&&visible(prev)&&!prev.closest('[inert]'))prev.focus({preventScroll:true});});}if(!keyHelp.open){keyHelp.querySelector('.pkeys-grid').innerHTML=hub.dockFor1378(scene).map(([k,t],i)=>`<div><kbd>${i+1}</kbd><span>${t}</span></div>`).join('');keyHelp.showModal();keyHelp.querySelector('[data-close-keys]').focus();}}
   function nativeReturn1313(){if(!root.hidden){chooseScene('home');q('.pano-scenes [data-pano="home"]').focus({preventScroll:true});return;}
     // Prefer section-specific return actions (shipyard/tasks go to harbor).
     for(const [nav,sel] of [[packNav,'[data-pp="back"]'],[harborNav,'[data-ph="back"]'],[shipNav,'[data-ps="back"]'],[quizNav,'[data-pq="back"]'],[socialNav,'[data-pfnav="back"]'],[profileNav,'[data-pfnav="back"]'],...journeyNavs.map(nav=>[nav,'[data-pj="back"]']),[deckNav,'[data-pd="home"]'],[articleNav,'[data-pa="home"]']]){const b=nav.querySelector(sel);if(visible(nav)&&visible(b)&&!b.disabled){b.click();return;}}if(visible(back))back.click();}
   function ownedFocus1313(el){return el===d.body||el===d.documentElement||[root,persistent1388,back,articleNav,deckNav,packNav,quizNav,harborNav,shipNav,socialNav,profileNav,...journeyNavs].some(x=>x.contains(el)&&visible(x));}
   function keydown1313(e){
     if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||e.getModifierState?.('AltGraph')||editable1313(e.target)||editable1313(d.activeElement)||controlsBlocked1313())return;
     if(root.hidden&&back.hidden)return;
     const t=e.target,own=ownedFocus1313(t),home=!root.hidden&&visible(root),key=e.key,code=e.code;
     if(e.shiftKey){if(!own||e.repeat||!['KeyH','KeyK'].includes(code))return;e.preventDefault();if(code==='KeyH')nativeReturn1313();else showKeys1313();return;}
     if((home||visible(persistent1388))&&own){const n=/^[1-8]$/.test(key)?Number(key):/^Digit[1-8]$/.test(code)?Number(code.slice(-1)):0;if(n){if(e.repeat){e.preventDefault();return;}const item=hub.dockFor1378(scene)[n-1];if(!item)return;const b=dock.querySelector('[data-pano="'+item[0]+'"]');if(!visible(b)||b.disabled)return;e.preventDefault();b.click();return;}}
     if(key==='Escape'&&packOwner&&!packNav.hidden&&!packBlocked()&&(own||packPane()?.querySelector('#wkDkPack')?.contains(t))&&!e.repeat){e.preventDefault();packReturn();return;}
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key))return;
     const btn=t.closest?.('button');if(!btn||btn!==t)return;
     if(home&&scenes.contains(btn)&&['ArrowLeft','ArrowRight','Home','End'].includes(key)){const keys=['bases','home','harbor'],i=keys.indexOf(scene),next=key==='Home'?0:key==='End'?2:Math.max(0,Math.min(2,i+(key==='ArrowLeft'?-1:1)));e.preventDefault();chooseScene(keys[next]);if(!root.hidden)scenes.querySelector('[data-pano="'+keys[next]+'"]').focus();return;}
     let bar=null,selector='button',vertical=false;
     if(home||persistent1388.contains(btn)){bar=btn.closest('.pano-dock,.pano-tools,.pano-harbor-actions,.pano-side-buttons');}
     else if(visible(articleNav)&&articleNav.contains(btn))bar=btn.closest('.pa-categories');
     else if((visible(socialNav)||visible(profileNav))&&(bar=btn.closest('.pfs-tabs1324,.pfs-links,#wkProf .pf-strip,#wkCabinPaneDeck .wk-fr-list,#wkCabinPaneDeck .wk-dbar'))){if(socialBlocked())return;}
     else if(journeyNavs.some(nav=>visible(nav))){bar=btn.closest('.pj-links,#achievementFilters,#cabinPaneStoryline .wk-pg-bar');}
     else if(visible(quizNav))bar=btn.closest('#wkCabinPaneQuiz :is(.wk-seg,.wk-qz-modes)');
     else if(visible(shipNav)){bar=btn.closest('#wkCabinPaneDeck :is(.wk-shp-side,.wk-shp-secs,.wk-shp-stabs,.wk-shp-vsw,.wk-shp-dtabs)');selector='button[role="tab"]';vertical=true;}
     else if(visible(deckNav)){bar=btn.closest('#wkCabinPaneDeck :is(.wk-db-main,.wk-db-sub,.wk-sht)');selector='button[role="tab"]';vertical=true;}
     if(!bar||(!vertical&&['ArrowUp','ArrowDown'].includes(key)))return;const list=focusables1313(bar,selector),i=list.indexOf(btn);if(i<0||!list.length)return;
     e.preventDefault();const next=key==='Home'?0:key==='End'?list.length-1:(i+(['ArrowLeft','ArrowUp'].includes(key)?-1:1)+list.length)%list.length;list[next].focus();
   }
   markKeys1313();on(d,'keydown',keydown1313);
   // Read the fresh snapshot on click: the countdown may have ended since the row was painted.
   function crewShortcut1422(button){
     if(busy()||w.__wkMobileReloadBlocked1267?.())return false;
     const id=Number(button?.dataset.panoShip),s=session(),a=readHarbor(s),x=a?.ships?.find(q=>q.id===id);
     if(!x||!Number.isInteger(id)){toast('Данные корабля ещё загружаются.');return false;}
     const tab='voy',old=scene;
     scene='harbor';paintScene();
     const ok=route('voyages',{dataset:{panoTab:tab,panoShip:String(id)}});
     if(ok===false){scene=old;paintScene();}return ok;
   }
   function route(k,button){if(k==='crewShortcut1422')return crewShortcut1422(button);if(k==='keys'){showKeys1313();return;}if(k==='background'){background?.open();return;}if(k==='settings'){if(w.__wikiOpenSettings)w.__wikiOpenSettings();else toast('Настройки ещё загружаются.');return;}if(k==='journal'){if(busy())return;const b=d.getElementById('wkNoticeButton1187'),s=session();if(b&&!b.hidden&&s?.role!=='guest'&&s?.login&&b.dataset.njOwner1312===String(s.login)){button?.focus({preventScroll:true});b.click();}else toast('Журнал доступен после загрузки колоды.');return;}if(['home','harbor','bases'].includes(k)){if(!busy())chooseScene(k);return;}
     if(busy())return;
     if(['voyages','fleet','shipyard','harborTasks','crew','duel','harborShip','harborVisitors','harborLegacy','currentVoyages'].includes(k)){
       const tab=(['harborShip','harborLegacy'].includes(k)||k==='voyages'&&button?.dataset.panoTab)?button?.dataset.panoTab:k==='harborTasks'?'quest':k==='crew'?'crew':k==='duel'?'duel':k==='harborVisitors'?'port':(k==='shipyard'||k==='fleet')?'build':'voy';
       const ship=['harborShip','harborLegacy','voyages'].includes(k)&&button?.dataset.panoShip!=null?Number(button.dataset.panoShip):undefined;
       if(typeof w.wkOpenShipTab!=='function'||!tab||(session()?.role!=='guest'&&!w.__wkMobileHarborTab1237?.(tab,ship))){toast('Данные флота ещё загружаются. Попробуй снова.');return false;}
       w.__wkLinks1415?.open(k,scene,{panel:tab,...(Number.isInteger(ship)?{ship:String(ship)}:{})});const r=w.__wkLinks1415?.replaying();if(r)w.__wkRouteDeckDetails1415?.(r);leave();w.wkOpenShipTab();queueSync();return true;
     }
     if(['baseManage','baseStaff','baseProduction','baseExplore','baseMaterials'].includes(k)){
       // v1474: HUD rows carry stable island IDs rather than display names. No reward/collection actions here.
       const island=button?.dataset.panoIsland,shortcut=typeof island==='string'&&(k==='baseManage'||k==='baseExplore');
       if(shortcut){const s=session(),fresh=hub.readBases1384(s);if(w.__wkMobileReloadBlocked1267?.()||!fresh?.unlocked||!fresh.rows?.some(x=>x.id===island&&x.level>0)){toast('Данные базы ещё загружаются. Попробуй снова.');return false;}}
       if(typeof w.wkOpenShipTab!=='function'||!w.__wkMobileHarborTab1237?.(k,shortcut?island:undefined)){toast('Раздел пока недоступен.');return false;}
       if(shortcut&&scene==='home'){scene='bases';paintScene();}
       w.__wkLinks1415?.open(k,scene,shortcut?{panel:'build',island,detail:k==='baseExplore'?'baseExplore':''}:{});const r=w.__wkLinks1415?.replaying();if(r)w.__wkRouteDeckDetails1415?.(r);leave();w.wkOpenShipTab();queueSync();return true;}if(k==='resumeReward'){const s=session(),p=pendingReward1328(s);if(owner(s)!==who||snapshot?.login!==s?.login||!p||snapshot?.pendingPack)return;if(!w.__wkRewardResume1322?.())toast('Наградной набор пока недоступен. Проверь Облако.');return;}let autoPack1333=false;const restore1415=w.__wkLinks1415?.replaying();if(k==='pack'&&!restore1415){const u=session();let view;try{if(u&&u.role!=='guest')view=hub.packView1333(w.__wkMobileHomeSnapshot1236?.(),u.login);}catch(e){}if(view?.state==='reward'){if(!w.__wkRewardResume1322?.())toast('Наградной набор пока недоступен. Проверь Облако.');return;}autoPack1333=!!view?.ready||!!(u&&u.role!=='guest'&&!view)||!!(u&&u.role!=='guest'&&view?.detail==='Данные загружаются');}w.__wkLinks1415?.open(k,scene);leave();try{
       if(['articles','story','fruits','rewards','useful'].includes(k)){if(typeof w.switchTab==='function'){w.switchTab(restore1415?.articleTab||({articles:'characters',story:'story',fruits:'fruits',rewards:'rewards',useful:'useful'}[k]));return;}}
       else if(['deck','pack','friends'].includes(k)&&typeof w.wkOpenDeckTab==='function'){w.__wkMobileDeckEntry1238?.(k);if(restore1415)w.__wkRouteDeckDetails1415?.(restore1415);w.wkOpenDeckTab();queueSync();if(k==='friends')retry(()=>{if(session()?.role==='guest'||d.querySelector('#wkCabinPaneDeck .wk-dk-gate'))return true;const st=w.__wkMobileDeckNav1259?.state();if(!st?.ready)return false;if(restore1415?.social){openSocial1324(restore1415.social);return true;}return !!w.__wkMobileDeckNav1259?.open(['feed','people','trade'].includes(restore1415?.panel)?restore1415.panel:'feed');});if(k==='pack'){startPack(autoPack1333);let repaired=false;retry(()=>{
         if(!packOwner)return true;syncPack();if(packActive){w.scrollTo(0,0);return true;}
         const pane=packPane();if(!pane?.closest('#favoritesSection.active')||pane.hidden||d.documentElement.classList.contains('wk-shipmain'))return false;
         if(pane.querySelector('.wk-dk-gate'))return true; // native cloud gate remains accessible; observer resumes when the deck arrives.
         const bridge=w.__wkMobileDeckNav1259,st=bridge?.state();if(!repaired&&st?.ready&&st.login===session()?.login&&!pane.querySelector('#wkDkPack>.wk-dk-stage')){repaired=true;bridge.open('me');syncPack();}return packActive;
       },100,()=>{packClear();toast('Не удалось загрузить набор. Проверь Облако и повтори.');});}return;}
       
       else if({profile:'overview',polls:'quiz',achievements:'arcs',progress:'storyline',progressScale:'storyline',progressPeople:'overview'}[k]&&cab(restore1415?.cabinTab||({profile:'overview',polls:'quiz',achievements:'arcs',progress:'storyline',progressScale:'storyline',progressPeople:'overview'}[k]))){if(k==='polls'&&restore1415)w.__wkLinks1415?.restoreQuiz(restore1415.panel);return;}
     }catch(e){console.warn('Panorama route',e);}toast('Раздел ещё загружается.');goHome();}
   on(root,'click',e=>{const b=e.target.closest('[data-pano]');if(b&&root.contains(b)&&!root.hidden)route(b.dataset.pano,b);});on(back,'click',goHome);
   on(persistent1388,'click',e=>{const b=e.target.closest('button[data-pano]');if(!b||b.disabled||!visible(persistent1388)||controlsBlocked1313())return;const k=b.dataset.pano;if(k==='returnScene'){goHome();return;}if(k!=='keys'&&!quizExit())return;route(k,b);});
   on(w,'resize',()=>{background?.resize();if(!root.hidden&&scene==='home')homeShip1423.sync(session(),!editorOpen);},{passive:true});on(w,'wk-deck-changed',()=>{historyDirty=true;queueSync();});on(w,'wk-settings',queueSync);on(w,'wk-home-ship1425',()=>{homeShip1423.sync(session(),!root.hidden&&scene==='home'&&!editorOpen);});on(w,'wk-journal-status1312',syncJournal1312);on(w,'wiki:cloud-logout',()=>{rewardIndicators1328(null,null);syncJournal1312();syncTrade1324();queueSync();});on(w,'wiki:cloud-ready',()=>{watchLogin();if(!who&&session()&&(urlScene1327()||!hasLegacyRoute1327()))wantHome=true;queueSync();});on(d,'wk-avatars-changed',queueSync);on(w,'storage',queueSync);on(d,'visibilitychange',()=>{root.toggleAttribute('data-pano-suspended1347',d.hidden);if(d.hidden){homeShip1423.clear();stopHarborArt1329();stopClock();if(frame!==null)w.cancelAnimationFrame(frame);frame=null;if(packFrame!==null)w.cancelAnimationFrame(packFrame);packFrame=null;}else queueSync();});// Called before the shared history restore, so its URL/title writes see the right owner.
   let waitingRoute1415='';
   function restoreRoute1415(){const l=w.__wkLinks1415,r=l?.pending();if(!r||!session())return false;
     if((l.marine(r.view)||l.deck(r.view))&&session()?.role!=='guest'&&!w.__wkDeckApi?.ready?.()){wantHome=false;const key=JSON.stringify(r);if(waitingRoute1415!==key){waitingRoute1415=key;try{(l.marine(r.view)?w.wkOpenShipTab:w.wkOpenDeckTab)?.();}catch(e){}}return false;}
     waitingRoute1415='';const old=l.begin();try{scene=returnScene=old.scene;paintScene();updateBack();if(l.scene(old.view)){wantHome=true;l.open(old.view,old.view);queueSync();return true;}
       wantHome=false;w.__wkPanoScene1327=null;const key=old.view,btn=old.panel?{dataset:{panoTab:old.panel,panoShip:old.ship}}:undefined;
       const ok=route(key,btn);if(l.marine(old.view)&&ok===false){wantHome=true;l.finish();l.open(old.scene,old.scene);queueSync();}return true;
     }finally{l.finish();}}
   function history1327(){const next=w.__wkLinks1415?.pending()?null:urlScene1327();leave();if(next){wantHome=true;scene=returnScene=next;w.__wkPanoScene1327=next;paintScene();updateBack();}queueSync();return !!next;}
   w.__wkPanoHistory1327=history1327;
   if(w.navigator.serviceWorker)on(w.navigator.serviceWorker,'message',e=>{if(e.data?.kind==='wk-push-open1189'){w.__wkLinks1415?.clear();leave();}},{capture:true});
   function cleanup(){if(disposed)return;disposed=true;clearHarborArt1329();endBoot1327();if(w.__wkPanoHistory1327===history1327)delete w.__wkPanoHistory1327;if(w.__wkPanoScene1327||urlScene1327())w.__wkPanoRouteWrite1327?.(null,'fallback');clearFleet1324(true);if(w.__wkPanoramaPerf1314===perfView)delete w.__wkPanoramaPerf1314;keyHelp?.remove();keyHelp=null;keyHelpTrigger=null;socialNav.remove();profileNav.remove();journeyNavs.forEach(nav=>nav.remove());restoreShip1321();shipNav.remove();harborNav.remove();quizNav.remove();packClear();packNav.remove();cancelRoute();stopClock();if(frame!==null)w.cancelAnimationFrame(frame);frame=null;loginObserver?.disconnect();articleObserver.disconnect();articleNav.remove();deckNav.remove();d.body.classList.remove('wk-pano-articles1304');background?.destroy();restore();root.remove();back.remove();persistent1388.remove();}
   signal.addEventListener('abort',cleanup,{once:true});cleanupReady=true;partialNodes.length=0;partialDisposers.length=0;w.__wkPanoramaPerf1314=perfView;paintScene();updateBack();watchLogin();sync();return cleanup;
 }
 mode.registerPanorama(mount);
})(window,document);
