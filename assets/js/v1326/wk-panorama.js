/* wk-static-js v1326: desktop-only Panorama home; existing game routes remain authoritative. */
(function(w,d){'use strict';
 const mode=w.WKInterfaceMode1299,hub=w.WKMobileHub1233;if(!mode||!hub)return;
 const items=[['articles','Статьи','▤'],['deck','Колода','▣'],['voyages','Плавания','⚓'],['pack','Набор карт','▧'],['polls','Опросы','?'],['friends','Друзья','♧'],['achievements','Достижения','★'],['progress','Прогресс','▥']];
 const session=()=>{try{return w.__wikiCloud?.session?.()||null;}catch(e){return null;}};
 const owner=s=>s?JSON.stringify([s.role,s.login]):'';
 const set=(el,v)=>{v=String(v);if(el.textContent!==v)el.textContent=v;};
 const fmt=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:0});
 const visible=el=>!!(el&&!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden');
 const busy=()=>d.body.classList.contains('wiki-editor-open')||d.body.classList.contains('wk-pack-open')||!!d.querySelector('dialog[open],#wikiEditorOverlay.open,#wkArOv')||visible(d.querySelector('#wkDkPack .wk-dk-stage:not(.idle):not(.fin)'));
 const toast=t=>{if(w.__wkToast)w.__wkToast(t);else console.warn(t);};
 const img=k=>hub.iconPath(k)?`<img src="${hub.iconPath(k)}" alt="" draggable="false" decoding="async" loading="lazy">`:'';
 const entry=([k,t,f])=>`<button type="button" class="pano-entry" data-pano="${k}">${img(k)||'<img hidden alt="">'}<i aria-hidden="true" class="pano-fallback">${f}</i><span class="pano-entry-caption1317"><span>${t}</span>${k==='pack'?'<small data-pano-timer>--:--</small><i class="pano-pack-ready1326" hidden aria-hidden="true"></i>':''}</span>${k==='friends'?'<i class="pano-trade1324" hidden aria-hidden="true"></i>':''}</button>`;
 function mount({signal}){
   // v1315: undo partial construction even when an exception precedes full cleanup.
   const partialNodes=[],partialDisposers=[];let cleanupReady=false;
   signal.addEventListener('abort',()=>{if(cleanupReady)return;for(const dispose of partialDisposers.reverse()){try{dispose();}catch(e){console.warn('Panorama partial cleanup',e);}}for(const node of partialNodes.reverse())node.remove();},{once:true});
   const ownNode=node=>{partialNodes.push(node);return node;};
   const root=ownNode(d.createElement('main'));root.id='wkPanorama1300';root.hidden=true;root.setAttribute('aria-label','Главное меню Панорама');
   root.innerHTML=`<div class="pano-top"><div class="pano-left1323"><button type="button" class="pano-player" data-pano="profile" aria-label="Мой профиль"><span class="pano-avatar"><span class="pano-avatar-photo">?</span></span><span class="pano-id"><span class="pano-name">Игрок</span><span class="pano-title">—</span></span></button><form class="pano-progress1323" aria-label="Мой прогресс" hidden><h2>Мой прогресс</h2><div class="pano-progress-fields1323"><label>Манга · глава<input name="chapter" type="number" min="0" max="999999" step="1" inputmode="numeric" required disabled></label><label>Аниме · серия<input name="episode" type="number" min="0" max="999999" step="1" inputmode="numeric" required disabled></label></div><button type="submit" disabled>Сохранить</button><p role="status" aria-live="polite" class="pano-progress-status1323" hidden></p></form></div><div class="pano-right1317"><div class="pano-tools"><div class="pano-balance" aria-label="Баланс белли"><small>Белли</small><span class="pano-money"><img src="assets/webp/currency/coin.webp?v=1184" width="26" height="26" alt="" draggable="false" decoding="async"><span class="pano-coin-fallback" aria-hidden="true">฿</span><strong>—</strong></span></div><button type="button" class="pano-tool" data-pano="journal" aria-label="Журнал" title="Журнал">${img('journal')}<span>Журнал</span><i class="pano-journal-count" hidden aria-hidden="true"></i></button><button type="button" class="pano-tool pano-background-tool" data-pano="background" aria-label="Фон Панорамы" title="Фон Панорамы"><span aria-hidden="true">▧</span><span>Фон</span></button><button type="button" class="pano-tool" data-pano="settings" aria-label="Настройки" title="Настройки">${img('settings')}<span>Настройки</span></button></div><aside class="pano-side" aria-label="Состояние экипажа"><h2 data-pano-heading>Состояние экипажа</h2><p data-pano-info>Загрузка игровых данных…</p><div class="pano-crew-list1317" data-pano-crew></div></aside></div></div><nav class="pano-scenes" aria-label="Игровые сцены"><button type="button" data-pano="bases" aria-pressed="false">Базы</button><button type="button" data-pano="home" aria-pressed="true">Главная</button><button type="button" data-pano="harbor" aria-pressed="false">Гавань</button></nav><section class="pano-space"><section class="pano-bases-scene" hidden><div class="pano-scene-art">${img('progress')}<span aria-hidden="true">🔒</span></div><h1>Базы</h1><p>Базы откроются по сюжету.</p><button type="button" data-pano="home">Вернуться на главную</button></section><section class="pano-harbor-scene" hidden aria-label="Гавань"><div class="pano-harbor-header"><div><h1>Гавань</h1><p>Флот, задания и морские путешествия</p></div><div class="pano-harbor-actions"><button type="button" data-pano="shipyard">${img('harbor')}Верфь</button><button type="button" data-pano="voyages">${img('currentVoyages')}Плавания</button><button type="button" data-pano="harborTasks">${img('harborTasks')}Задания</button><button type="button" data-pano="harborVisitors">${img('friends')}Флоты участников</button></div></div><div class="pano-harbor-data"></div></section></section><div class="pano-dock-wrap"><nav class="pano-dock" aria-label="Игровые разделы">${items.map(entry).join('')}</nav><div class="pano-footer1313"><small class="pano-build">One Piece · v1326 · Панорама</small><button type="button" data-pano="keys" class="pano-keys1313">Клавиши и управление</button></div></div>`;
   const back=ownNode(d.createElement('button'));back.id='wkPanoramaBack1300';back.type='button';back.hidden=true;back.textContent='⌂ Главная';back.setAttribute('aria-label','Вернуться в Панораму');
   d.body.append(root,back);
   const q=s=>root.querySelector(s), avatar=q('.pano-avatar'), photo=q('.pano-avatar-photo'), name=q('.pano-name'), title=q('.pano-title'), balance=q('.pano-balance strong'),timer=q('[data-pano-timer]'),packReadyDot=q('.pano-pack-ready1326');
   const homeParams1326=['tab','cab','article','id','wkLaunch'];
   const isHomeRoute1326=()=>{try{return new URLSearchParams(w.location.search).get('pano')==='home';}catch(e){return false;}};
   const hasLegacyRoute1326=()=>{try{const p=new URLSearchParams(w.location.search);return homeParams1326.some(k=>p.has(k));}catch(e){return false;}};
   function syncHomeRoute1326(on){try{const u=new URL(w.location.href);if(on){for(const k of homeParams1326)u.searchParams.delete(k);u.searchParams.set('pano','home');}else if(u.searchParams.get('pano')==='home')u.searchParams.delete('pano');u.hash='';if(u.href!==w.location.href)w.history.replaceState(w.history.state,'',u.href);}catch(e){}}
   let wantHome=(isHomeRoute1326()||!hasLegacyRoute1326())&&!busy(), scene='home',returnScene='home',harborSig='',lastHarborRead=0,clock=null,routeJob=null,routeEpoch=0,inerted=[],who='',avatarSig='',snapshot=null,frame=null,loginObserver=null,disposed=false,lastProfileRead=0,packDeadline=null;
   const perf={syncs:0,clockTicks:0,homeReads:0,harborReads:0,harborRenders:0,hiddenDeferrals:0};
   const perfView=()=>({...perf,active:!disposed,scene:root.hidden?'interior':scene,clockActive:clock!==null,routePending:routeJob!==null,framePending:frame!==null||packFrame!==null,observers:Number(!!loginObserver)+Number(!!packObserver)+Number(!disposed)});
   const on=(t,k,fn,opt={})=>t.addEventListener(k,fn,{...opt,signal});
   // v1323: quick progress uses the same spoiler setter as the existing profile/mobile screen.
   // The form owns only an unsaved draft; account data stays in the existing storage and cloud flow.
   const progressForm=q('.pano-progress1323'), progressKeys=['chapter','episode'], progressInputs=progressKeys.map(k=>progressForm.elements[k]), progressSave=progressForm.querySelector('button'), progressStatus=progressForm.querySelector('[role=status]');
   let progressOwner='',progressBase=null,progressDirty=false;
   function progressMessage(message){set(progressStatus,message);progressStatus.hidden=!message;}
   function progressDisable(disabled){for(const input of progressInputs)input.disabled=disabled;progressSave.disabled=disabled;}
   function progressClear(){progressBase=null;progressDirty=false;for(const input of progressInputs)input.value='';progressDisable(true);progressMessage('');}
   function progressRead(s){
     if(!s||!w.__wikiSpoilerProgress||typeof w.__wikiSetSpoilerProgress!=='function')return null;
     if(w.__wikiCloud?.enabled&&!w.__wikiCloud.personalProgressReady1323?.())return null;
     const p=w.__wikiSpoilerProgress, values=progressKeys.map(k=>Number(p[k]));
     if(!values.every(v=>Number.isSafeInteger(v)&&v>=0))return null;
     // A remote write can update storage before the original wiki runtime reloads.
     // Don't overwrite it with an older snapshot of the reading position.
     if(w.__wikiCloud?.enabled){try{const stored=JSON.parse(w.localStorage.getItem('onePieceWikiSpoilerProgressV1')||'{}');if(progressKeys.some((k,i)=>Number(stored?.[k]||0)!==values[i]))return null;}catch(e){return null;}}
     return values;
   }
   function syncProgress1323(s){
     const key=s?JSON.stringify([s.uid||'',s.role,s.login]):'';
     if(key!==progressOwner){progressOwner=key;progressClear();}
     progressForm.hidden=scene!=='home';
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
     if(signal.aborted||root.hidden||scene!=='home'||busy()||!key||key!==progressOwner||visible(d.getElementById('wkLogin')))return;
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

   root.querySelectorAll('img').forEach(el=>{if(!el.hasAttribute('src'))return;if(el.closest('.pano-dock,.pano-top'))el.loading='eager';const failed=()=>{el.hidden=true;};on(el,'error',failed);if(el.complete&&!el.naturalWidth)failed();});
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
   articleNav.innerHTML=`<div class="pa-heading"><button type="button" data-pa="home">← Главная</button><div class="pa-brand">${img('articles')}<span><small>ПАНОРАМА · ЭНЦИКЛОПЕДИЯ</small><strong>Статьи</strong></span></div><div class="pa-tools"><button type="button" data-pa="search">Поиск по Wiki <kbd>Ctrl K</kbd></button><button type="button" data-pa="settings">Настройки</button></div></div><div class="pa-categories" role="group" aria-label="Категории статей">${articleCategories.map(([k,t])=>`<button type="button" data-pa="${k}" aria-pressed="false">${t}</button>`).join('')}</div>`;
   if(articleHost)articleHost.prepend(articleNav);
   const articleIcon=articleNav.querySelector('img');if(articleIcon){const fail=()=>{articleIcon.hidden=true;};on(articleIcon,'error',fail);if(articleIcon.complete&&!articleIcon.naturalWidth)fail();}
   // v1306: native deck tabs and catalog remain authoritative. The additional
   // navigation is outside the renderDeck subtree, so re-renders retain it.
   const deckNav=ownNode(d.createElement('nav'));deckNav.id='wkPanoDeck1306';deckNav.setAttribute('aria-label','Колода Панорамы');
   deckNav.innerHTML=`<button type="button" data-pd="home">← Главная</button><div class="pd-brand">${img('deck')}<span><small>ПАНОРАМА · КОЛЛЕКЦИЯ</small><strong>Колода</strong></span></div><span class="pd-wallet" aria-label="Баланс белли"><span>Белли</span> <b>—</b></span><button type="button" data-pd="album">К альбому ↓</button><button type="button" data-pd="admin" aria-expanded="false" hidden>Инструменты Димы ▾</button><button type="button" data-pd="rules">Правила</button><button type="button" data-pd="cloud">Облако</button><button type="button" data-pd="journal">Журнал <i class="pd-journal1325" hidden aria-hidden="true"></i></button>`;
   if(articleHost)articleHost.prepend(deckNav);
   const deckIcon=deckNav.querySelector('img');if(deckIcon){const fail=()=>{deckIcon.hidden=true;};on(deckIcon,'error',fail);if(deckIcon.complete&&!deckIcon.naturalWidth)fail();}
   const deckNative1325=()=>d.querySelector('#wkCabinPaneDeck > .wk-pane-head');
   const deckAdmin1325=deckNav.querySelector('[data-pd="admin"]');
   function syncDeckTools1325(){const admin=deckNative1325()?.querySelector('.wk-dk-admin');deckAdmin1325.hidden=!admin;attr(deckAdmin1325,'aria-expanded',String(!!admin?.open));}
   on(w,'wk-pano-social-render1324',syncDeckTools1325);
   on(d,'toggle',e=>{if(e.target.matches?.('#wkCabinPaneDeck > .wk-pane-head .wk-dk-admin'))syncDeckTools1325();},{capture:true});
   function syncDeckNav(){syncDeckTools1325();
     if(!session()||back.hidden||root.hidden===false){set(deckNav.querySelector('.pd-wallet b'),'—');return;}
     if(d.body.dataset.activeTab!=='favorites'||!visible(deckNav))return;
     set(deckNav.querySelector('[data-pd="home"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);
     const s=session(),x=readSnapshot(s);set(deckNav.querySelector('.pd-wallet b'),x&&Number.isFinite(x.belli)?fmt.format(x.belli):'—');
   }
   on(deckNav,'click',e=>{const b=e.target.closest('button[data-pd]');if(!b||!visible(deckNav)||busy())return;
     if(b.dataset.pd==='home')goHome();else if(b.dataset.pd==='journal')route('journal');else if(b.dataset.pd==='admin'){const admin=deckNative1325()?.querySelector('.wk-dk-admin');if(admin){admin.open=!admin.open;syncDeckTools1325();}}else if(['rules','cloud'].includes(b.dataset.pd)){const native=deckNative1325()?.querySelector('[data-act="'+b.dataset.pd+'"]');if(native&&!native.disabled)native.click();else toast('Раздел ещё загружается.');}else if(b.dataset.pd==='album'){
       const el=d.querySelector('#wkCabinPaneDeck #wkDkColl');if(visible(el)){el.scrollIntoView({block:'start'});el.querySelector('[data-alq]')?.focus({preventScroll:true});}
     }
   });
   // Arrow keys move focus within original tab bars; activation stays with native Enter/click handlers.
   
   // v1307: one native pack host. No reparenting, draw, write, extra timer or automatic open.
   const packNav=ownNode(d.createElement('nav'));packNav.id='wkPanoPack1307';packNav.hidden=true;packNav.setAttribute('aria-label','Набор карт Панорамы');
   packNav.innerHTML=`<button type="button" data-pp="back">← Главная</button><div><small>ПАНОРАМА · ЕЖЕЧАСНЫЙ НАБОР</small><strong>Набор карт</strong></div><span data-pp-status role="status"></span><button type="button" data-pp="rules">Правила</button><button type="button" data-pp="cloud">Облако</button>`;
   if(articleHost)articleHost.prepend(packNav);
   let packOwner='',packObserver=null,packFrame=null,packHistory=null,packSig='',packLimit=4,packStage=null,packActive=false,historyDirty=true;
   const packPane=()=>d.getElementById('wkCabinPaneDeck');
   function packClear(){packOwner='';packObserver?.disconnect();packObserver=null;if(packFrame!==null)w.cancelAnimationFrame(packFrame);packFrame=null;packHistory?.remove();packHistory=null;packSig='';packLimit=4;packStage=null;packActive=false;historyDirty=true;packNav.hidden=true;d.body.classList.remove('wk-pano-pack1307');}
   function packBlocked(){return !!(w.__wkMobilePackCheck1239?.()||d.getElementById('wkDkRules')||d.querySelector('dialog[open],#wkArOv,#wkDkCloud,.wk-dk-modal[aria-modal="true"]')||packPane()?.querySelector('#wkDkPack>.wk-dk-stage:not(.idle)'));}
   function packReturn(){if(packBlocked()||busy()||w.__wkMobileReloadBlocked1267?.()){toast('Заверши проверку или открытие набора.');return;}goHome();}
   function historyRow(p){const a=make('article','pp-history-row'),h=make('div','pp-history-meta'),dt=new Date(p.t);h.append(make('b','',Number.isFinite(dt.getTime())?dt.toLocaleString('ru-RU'):'—'),make('small','',p.source==='auto'?'Юнга':p.source==='legacy'?'Редкое выпадение':'Вручную'));a.append(h);const list=make('ul');for(const c of p.cards||[]){const li=make('li'),label=make('div','',c.name||'Карточка недоступна');if(['common','rare','epic','legendary'].includes(c.rarity))li.dataset.r=c.rarity;const sub=[c.arc,c.rarityName,c.variant].filter(Boolean).join(' · ');if(sub)label.append(make('small','',sub));li.append(label);if(typeof c.fresh==='boolean'&&c.rarity)li.append(make('em',c.fresh?'fresh':'',c.fresh?'НОВАЯ':'Повтор'));list.append(li);}a.append(list);return a;}
   function paintPackHistory(host,s){let view=null;try{const x=w.__wkMobileFreeHistory1260?.();if(x?.login===s.login&&s.role!=='guest')view=x;}catch(e){}const sig=JSON.stringify([packOwner,packLimit,view]);if(packHistory?.parentNode===host&&packSig===sig)return;
     const expanded=packHistory?.querySelector('details')?.open||false;packHistory?.remove();packHistory=make('section','pp-history');packHistory.id='wkPanoHistory1307';packHistory.setAttribute('aria-label','История бесплатных наборов');packHistory.append(make('h2','','История открытий'),make('p','','Последние ручные и автоматические бесплатные наборы. Полная история ведётся с v1260.'));packSig=sig;
     if(!view){packHistory.append(make('p','','История пока недоступна.'));}else{const rows=Array.isArray(view.rows)?view.rows:[],grid=make('div','pp-history-grid');for(const p of rows.slice(0,packLimit))grid.append(historyRow(p));packHistory.append(grid);if(!rows.length)packHistory.append(make('p','','Пока нет сохранённых полных открытий.'));if(rows.length>packLimit){const more=make('button','pp-more','Показать ещё · '+(rows.length-packLimit));more.type='button';more.dataset.ppMore='1';packHistory.append(more);}if(view.legacy?.length){const det=make('details');det.open=expanded;det.append(make('summary','','Прежние редкие выпадения · '+view.legacy.length),make('p','','Старый журнал хранит только редкие события, не весь состав набора. Возможны совпадения.'));const legacy=make('div','pp-history-grid');for(const p of view.legacy)legacy.append(historyRow(p));det.append(legacy);packHistory.append(det);}}
     host.append(packHistory);
   }
   function syncPack(){if(!packOwner||signal.aborted)return;const s=session(),pane=packPane(),host=pane?.querySelector('#wkDkPack'),stage=host?.querySelector(':scope > .wk-dk-stage');if(owner(s)!==packOwner||wantHome||visible(d.getElementById('wkLogin'))||d.body.dataset.activeTab!=='favorites'||d.documentElement.classList.contains('wk-shipmain')){packClear();return;}
     if(!stage||!visible(pane)){packNav.hidden=true;d.body.classList.remove('wk-pano-pack1307');if(packActive){packClear();}return;}
     packActive=true;d.body.classList.add('wk-pano-pack1307');const opening=!stage.classList.contains('idle'),checking=!!w.__wkMobilePackCheck1239?.();packNav.hidden=opening;packNav.querySelector('[data-pp="back"]').disabled=checking;set(packNav.querySelector('[data-pp="back"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);set(packNav.querySelector('[data-pp-status]'),checking?'Проверка облачной колоды…':stage.querySelector('#wkDkCta [data-act="open"]')?.disabled?'Ожидание следующего набора':'Набор готов');
     if(opening||checking){packHistory?.remove();packHistory=null;packSig='';}else if(historyDirty||packHistory?.parentNode!==host||packStage!==stage){historyDirty=false;paintPackHistory(host,s);}
     if(packStage!==stage){packStage=stage;if(stage.classList.contains('sealed')){const hint=stage.querySelector('.wk-wrp-hint');if(hint)set(hint,'Проведи мышью по линии отрыва или нажми Enter.');}if(!opening&&!checking&&d.activeElement===d.body)packNav.querySelector('[data-pp="back"]').focus({preventScroll:true});}
   }
   function queuePack(){if(d.hidden||signal.aborted)return;if(packOwner&&packFrame===null)packFrame=w.requestAnimationFrame(()=>{packFrame=null;syncPack();});}
   function startPack(){packClear();packOwner=owner(session());const section=d.getElementById('favoritesSection');if(!packOwner||!section)return;packObserver=new MutationObserver(records=>{if(records.some(r=>{const t=r.target;if(t.closest?.('#wkPanoHistory1307')||(t.id==='wkDkPack'&&[...r.addedNodes,...r.removedNodes].length&&[...r.addedNodes,...r.removedNodes].every(n=>n.id==='wkPanoHistory1307')))return false;if(t.closest?.('#wkDkPack'))return true;const pane=packPane();return t===section||t===pane||!!(pane&&t.contains?.(pane))||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('#wkCabinPaneDeck,#wkDkPack')||n.querySelector?.('#wkCabinPaneDeck,#wkDkPack')));}))queuePack();});packObserver.observe(section,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','disabled']});syncPack();}
   on(packNav,'click',e=>{const b=e.target.closest('button[data-pp]');if(!b||packNav.hidden)return;if(b.dataset.pp==='back')packReturn();else if(!packBlocked())packPane()?.querySelector('.wk-pane-head [data-act="'+b.dataset.pp+'"]')?.click();});
   on(d,'click',e=>{if(!packOwner||!e.target.closest?.('#wkPanoHistory1307 [data-pp-more]'))return;packLimit+=4;historyDirty=true;queuePack();});
   
   // v1308: original quiz pane and its native render/award/timer handlers stay in place.
   const quizNav=ownNode(d.createElement('nav'));quizNav.id='wkPanoQuiz1308';quizNav.setAttribute('aria-label','Опросы Панорамы');
   quizNav.innerHTML=`<button type="button" data-pq="back">← Главная</button><div class="pq-brand">${img('polls')}<span><small>ПАНОРАМА · ЗНАНИЯ</small><strong>Опросы и экзамены</strong></span></div><button type="button" data-pq="settings">Настройки</button>`;
   if(articleHost)articleHost.prepend(quizNav);
   const quizIcon=quizNav.querySelector('img');if(quizIcon){const fail=()=>{quizIcon.hidden=true;};on(quizIcon,'error',fail);if(quizIcon.complete&&!quizIcon.naturalWidth)fail();}
   function quizPane(){return d.getElementById('wkCabinPaneQuiz');}
   function quizExit(){const pane=quizPane();if(!visible(quizNav)||!visible(pane?.querySelector('.wk-ex-bar')))return true;
     const tab=pane.querySelector('.wk-seg [data-view="exam"]');if(!tab)return false;
     if(!w.confirm('Прервать текущий экзамен? Незавершённая попытка не сохраняется.'))return false;
     // Native render calls exStop(), clearing its own timer. Never simulate an answer or award.
     tab.click();return !pane.querySelector('.wk-ex-bar');
   }
   on(quizNav,'click',e=>{const b=e.target.closest('button[data-pq]');if(!b||!visible(quizNav)||busy())return;if(b.dataset.pq==='back')goHome();else if(!visible(quizPane()?.querySelector('.wk-ex-bar')))w.__wikiOpenSettings?.();else toast('Заверши экзамен перед изменением настроек.');});
   
   // v1309: original shipyard quest board owns reward buttons and all transactions.
   const harborNav=ownNode(d.createElement('nav'));harborNav.id='wkPanoHarbor1309';harborNav.setAttribute('aria-label','Доска заданий Гавани');
   harborNav.innerHTML=`<button type="button" data-ph="back">← Гавань</button><div class="ph-brand">${img('harborTasks')}<span><small>ПАНОРАМА · ГАВАНЬ</small><strong>Доска заданий</strong></span></div><span class="ps-wallet1321" aria-label="Баланс белли"><img src="assets/webp/currency/coin.webp?v=1184" alt="" width="22" height="22"><span class="ps-coin1321" hidden aria-hidden="true">฿</span><span>Белли <b>—</b></span></span><button type="button" data-ph="journal">Журнал <i class="ps-journal1321" hidden></i></button><button type="button" data-ph="cloud">Облако</button><button type="button" data-ph="settings">Настройки</button>`;
   if(articleHost)articleHost.prepend(harborNav);
   const harborIcon=harborNav.querySelector('.ph-brand img');if(harborIcon){const fail=()=>{harborIcon.hidden=true;};on(harborIcon,'error',fail);if(harborIcon.complete&&!harborIcon.naturalWidth)fail();}
   on(harborNav,'click',e=>{const b=e.target.closest('button[data-ph]');if(!b||!visible(harborNav)||busy())return;if(b.dataset.ph==='back'){const prev=returnScene;returnScene='harbor';goHome();if(root.hidden)returnScene=prev;updateBack();}else if(b.dataset.ph==='journal')route('journal');else if(b.dataset.ph==='cloud'){const native=d.querySelector('#wkCabinPaneDeck .wk-yard-head [data-act=cloud]');if(native&&!native.disabled)native.click();else toast('Облако ещё загружается.');}else w.__wikiOpenSettings?.();});
   // v1310: navigation outside the native shipyard repaint subtree. No second game state.
   const shipNav=ownNode(d.createElement('nav'));shipNav.id='wkPanoShip1310';shipNav.setAttribute('aria-label','Верфь Панорамы');
   shipNav.innerHTML=`<button type="button" data-ps="back">← Гавань</button><div class="ps-brand">${img('currentVoyages')}<span><small>ПАНОРАМА · ФЛОТ</small><strong>Верфь и плавания</strong></span></div><span class="ps-wallet1321" aria-label="Баланс белли"><img src="assets/webp/currency/coin.webp?v=1184" alt="" width="22" height="22"><span class="ps-coin1321" hidden aria-hidden="true">฿</span><span>Белли <b>—</b></span></span><button type="button" data-ps="journal">Журнал <i class="ps-journal1321" hidden></i></button><button type="button" data-ps="cloud">Облако</button><button type="button" data-ps="settings">Настройки</button>`;
   if(articleHost)articleHost.prepend(shipNav);
   const shipIcon=shipNav.querySelector('.ps-brand img');if(shipIcon){const fail=()=>{shipIcon.hidden=true;};on(shipIcon,'error',fail);if(shipIcon.complete&&!shipIcon.naturalWidth)fail();}
   on(shipNav,'click',e=>{const b=e.target.closest('button[data-ps]');if(!b||!visible(shipNav)||busy())return;if(b.dataset.ps==='back'){goHome();updateBack();}else if(b.dataset.ps==='journal')route('journal');else if(b.dataset.ps==='cloud'){const native=d.querySelector('#wkCabinPaneDeck .wk-yard-head [data-act=cloud]');if(native&&!native.disabled)native.click();else toast('Облако ещё загружается.');}else w.__wikiOpenSettings?.();});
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
     layoutShip1321();const s=session(),activeNav=[shipNav,harborNav].find(visible),x=activeNav&&s&&s.role!=='guest'?readSnapshot(s):null;
     for(const nav of [shipNav,harborNav]){const active=nav===activeNav&&s&&s.role!=='guest'&&!!s.login;set(nav.querySelector('.ps-wallet1321 b'),active&&x&&Number.isFinite(x.belli)?fmt.format(x.belli):'—');const cb=nav.querySelector('[data-ps=cloud],[data-ph=cloud]');cb.disabled=!active||!d.querySelector('#wkCabinPaneDeck .wk-yard-head [data-act=cloud]:not(:disabled)');}
     syncJournal1312();
   }
   partialDisposers.push(restoreShip1321);on(w,'wk-pano-ship-render1321',syncShip1321);on(w,'wk-interface-mode1299',syncShip1321);
   // Only move focus within visible native tab groups; Enter/Space trigger native handlers.
   
   // v1311: profile/social chrome stays outside native render subtrees.
   const socialNav=ownNode(d.createElement('nav'));socialNav.id='wkPanoSocial1311';socialNav.setAttribute('aria-label','Друзья Панорамы');
   socialNav.innerHTML=`<button type="button" data-pfnav="back">← Главная</button><div class="pfs-brand">${img('friends')}<span><small>ПАНОРАМА · КОМАНДА</small><strong>Друзья</strong></span></div><div class="pfs-links" role="group" aria-label="Инструменты друзей"><button type="button" data-pfnav="rules">Правила</button><button type="button" data-pfnav="cloud">Облако</button><button type="button" data-pfnav="settings">Настройки</button></div><div class="pfs-tabs1324" role="group" aria-label="Разделы друзей"><button type="button" data-pfnav="people" aria-pressed="false">Колоды участников</button><button type="button" data-pfnav="ships" aria-pressed="false">Корабли участников</button><button type="button" data-pfnav="feed" aria-pressed="true">Лента</button><button type="button" data-pfnav="trade" aria-pressed="false">Обмен <i class="pfs-trade1324" hidden aria-hidden="true"></i></button><button type="button" data-pfnav="bases" aria-pressed="false">Базы участников</button></div>`;
   const profileNav=ownNode(d.createElement('nav'));profileNav.id='wkPanoProfile1311';profileNav.setAttribute('aria-label','Профиль Панорамы');
   profileNav.innerHTML=`<button type="button" data-pfnav="back">← Главная</button><div class="pfs-brand"><span><small>ПАНОРАМА · ЛИЧНАЯ СТРАНИЦА</small><strong>Профиль</strong></span></div><button type="button" data-pfnav="showcase">Моя витрина · порядок карт</button>`;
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
     for(const [btn,badge,label] of [[dockBtn,dockBtn.querySelector('.pano-trade1324'),'Друзья'],[tradeBtn,tradeBtn.querySelector('.pfs-trade1324'),'Обмен']]){
       badge.hidden=!n;set(badge,n>99?'99+':n||'');const desc=label+(n?' · входящих предложений: '+n:'');attr(btn,'aria-label',desc);attr(btn,'title',desc+(btn===dockBtn?' · клавиша 6':''));
     }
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
       w.wkOpenShipTab();queueSync();syncSocial1324();return;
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
       if(!w.__wkMobileDeckNav1259.open('me'))return false;
       const sc=p.querySelector('.wk-sc.mine:not(.wl)');if(visible(sc)){sc.scrollIntoView({block:'center'});sc.querySelector('.wk-sc-grip1295,button[data-tx="showedit"]')?.focus({preventScroll:true});}return true;});
   }
   for(const nav of [socialNav,profileNav])on(nav,'click',e=>{const b=e.target.closest('button[data-pfnav]');if(!b||!visible(nav)||socialBlocked())return;const k=b.dataset.pfnav;
     if(k==='back')goHome();else if(k==='settings')w.__wikiOpenSettings?.();else if(k==='showcase')showcaseEntry();else if(['rules','cloud'].includes(k)){const native=d.querySelector('#wkCabinPaneDeck > .wk-pane-head [data-act="'+k+'"]');if(native&&!native.disabled)native.click();else toast('Раздел ещё загружается.');}else if(['feed','trade','people','ships','bases'].includes(k))openSocial1324(k);
   });
   
   // v1319: native achievement/progress panes, with independent presentation only.
   // CSS follows native hidden state; no second renderer, observer or polling.
   const journeyNavs=[['arcs','Достижения','achievements','storyline','Прогресс'],['storyline','Прогресс','progress','arcs','Достижения']].map(([key,label,icon,other,otherLabel])=>{
     const nav=ownNode(d.createElement('nav'));nav.id=key==='arcs'?'wkPanoAchievements1319':'wkPanoProgress1319';nav.className='pano-journey1319';nav.setAttribute('aria-label',label+' Панорамы');
     nav.innerHTML=`<button type="button" data-pj="back">← Главная</button><div class="pj-brand">${img(icon)}<span><small>ПАНОРАМА · ПУТЬ ПО ГРАНД-ЛАЙНУ</small><strong>${label}</strong></span></div><div class="pj-links" role="group" aria-label="Разделы путешествия"><button type="button" aria-current="page" data-pj="${key}">${label}</button><button type="button" data-pj="${other}">${otherLabel}</button></div><button type="button" data-pj="settings">Настройки</button>`;
     if(articleHost)articleHost.prepend(nav);
     const iconEl=nav.querySelector('img');if(iconEl){const fail=()=>{iconEl.hidden=true;};on(iconEl,'error',fail);if(iconEl.complete&&!iconEl.naturalWidth)fail();}
     on(nav,'click',e=>{const btn=e.target.closest('button[data-pj]');if(!btn||!visible(nav)||socialBlocked())return;const k=btn.dataset.pj;if(k==='back'){goHome();return;}if(k==='settings'){w.__wikiOpenSettings?.();return;}if(k===key)return;
       // Click the original tab, without rebuilding or re-entering Cabin.
       const native=d.getElementById(k==='arcs'?'cabinTabArcStats':'cabinTabStoryline');if(native&&!native.disabled){native.click();const next=d.getElementById(k==='arcs'?'wkPanoAchievements1319':'wkPanoProgress1319');if(visible(next))next.querySelector('[aria-current="page"]')?.focus({preventScroll:true});}else toast('Раздел ещё загружается.');
     });return nav;
   });
   function syncArticles(){
     const tab=d.body.dataset.activeTab,active=!!articleHost&&root.hidden&&!back.hidden&&!!session()&&!visible(d.getElementById('wkLogin'))&&articleCategories.some(([k])=>k===tab);
     d.body.classList.toggle('wk-pano-articles1304',active);articleNav.hidden=!active;
     for(const b of articleNav.querySelectorAll('.pa-categories button'))b.setAttribute('aria-pressed',String(b.dataset.pa===tab));
     set(articleNav.querySelector('[data-pa="home"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);
   }
   // Reuse the existing body observer: opening the native editor pauses the home HUD.
   let editorOpen=d.body.classList.contains('wiki-editor-open');
   function syncEditor(){const next=d.body.classList.contains('wiki-editor-open');if(next===editorOpen)return;editorOpen=next;root.inert=next;back.inert=next;articleNav.inert=next;deckNav.inert=next;quizNav.inert=next;packNav.inert=next;harborNav.inert=next;shipNav.inert=next;socialNav.inert=next;profileNav.inert=next;journeyNavs.forEach(nav=>nav.inert=next);if(next)stopClock();else if(!root.hidden)queueSync();}
   root.inert=editorOpen;back.inert=editorOpen;articleNav.inert=editorOpen;deckNav.inert=editorOpen;quizNav.inert=editorOpen;packNav.inert=editorOpen;harborNav.inert=editorOpen;shipNav.inert=editorOpen;socialNav.inert=editorOpen;profileNav.inert=editorOpen;journeyNavs.forEach(nav=>nav.inert=editorOpen);
   const articleObserver=new MutationObserver(records=>{if(d.hidden){perf.hiddenDeferrals++;return;}if(records.some(r=>r.attributeName==='data-active-tab')){if(d.body.dataset.activeTab!=='favorites')clearFleet1324(true);syncArticles();syncDeckNav();queuePack();syncSocial1324();}if(records.some(r=>r.attributeName==='class'))syncEditor();});partialDisposers.push(()=>articleObserver.disconnect());articleObserver.observe(d.body,{attributes:true,attributeFilter:['data-active-tab','class']});
   on(articleNav,'click',e=>{const b=e.target.closest('button[data-pa]');if(!b||articleNav.hidden||busy())return;const k=b.dataset.pa;
     if(k==='home'){goHome();return;}if(k==='search'){w.openGlobalSearch?.();return;}if(k==='settings'){w.__wikiOpenSettings?.();return;}
     if(articleCategories.some(([key])=>key===k)&&typeof w.switchTab==='function'){w.switchTab(k);syncArticles();}
   });
   
   function attr(el,k,v){if(v){if(el.getAttribute(k)!==v)el.setAttribute(k,v);}else el.removeAttribute(k);}
   function cosmetics(c={}){const n=c.nkt==='n'||c.nkt==='b'?c.nkc:'',t=c.nkt==='t'||c.nkt==='b'?c.nkc:'';attr(avatar,'data-wk-frm',c.avf);attr(name,'data-wk-nk',n);attr(title,'data-wk-nk',t);name.classList.toggle('wk-nm',!!n);title.classList.toggle('wk-ttl',!!t);}
   function readSnapshot(s){perf.homeReads++;let x=null;try{x=w.__wkMobileHomeSnapshot1236?.();}catch(e){}return x&&s&&s.role!=='guest'&&x.login===s.login?x:null;}
   function updateTimer(){const left=packDeadline===null?NaN:Math.max(0,packDeadline-Date.now()),sec=Math.max(0,Math.ceil(left/1000)),pending=!!snapshot?.pendingPack,reward=!!snapshot?.pendingReward1322,ready=!pending&&!reward&&Number.isFinite(left)&&left<=0;set(timer,pending?'Досмотреть':reward?'Награда ждёт':!Number.isFinite(left)?'--:--':ready?'':`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`);timer.hidden=ready;if(packReadyDot)packReadyDot.hidden=!ready;}
   function refreshProfile(s){snapshot=readSnapshot(s);lastProfileRead=Date.now();packDeadline=Number.isFinite(snapshot?.remainingMs)?lastProfileRead+snapshot.remainingMs:null;updateTimer();paintIdentity(s);paintAvatar(s);syncProgress1323(s);}
   const sceneLabels={home:'Главная',harbor:'Гавань',bases:'Базы'};
   const statuses={idle:'В гавани',sail:'В плавании',returned:'Ожидает разгрузки',hunt:'На охоте',huntReady:'Охота завершена',waiting:'Ждёт напарника',expedition:'В экспедиции',expeditionReady:'Экспедиция завершена',repair:'На ремонте'};
   const ready=x=>['returned','huntReady','expeditionReady'].includes(x.status), sailing=x=>['sail','hunt','expedition','waiting'].includes(x.status);
   function readHarbor(s){if(!s||s.role==='guest')return null;try{perf.harborReads++;const a=w.__wkMobileHarborSnapshot1237?.({summaryOnly:true});return a&&a.login===s.login?a:null;}catch(e){return null;}}
   function make(tag,cls,value){const el=d.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=String(value);return el;}
   function action(label,route,tab,ship){const b=make('button','',label);b.type='button';b.dataset.pano=route;if(tab)b.dataset.panoTab=tab;if(Number.isInteger(ship))b.dataset.panoShip=String(ship);return b;}
   function meter(current,total){const m=make('progress','pano-meter');m.max=Math.max(1,Number(total)||0);m.value=Math.min(m.max,Math.max(0,Number(current)||0));m.setAttribute('aria-label',`${current} из ${total}`);return m;}
   function tickHarbor(){for(const el of q('.pano-harbor-data').querySelectorAll('[data-pano-end]')){const sec=Math.max(0,Math.ceil((Number(el.dataset.panoEnd)-Date.now())/1000));set(el,sec?`Осталось ${Math.floor(sec/3600)}:${String(Math.floor(sec/60)%60).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:'Время вышло · открой раздел');}}
   function renderHarbor(s){
     if(scene!=='harbor'||root.hidden)return;lastHarborRead=Date.now();const a=readHarbor(s),host=q('.pano-harbor-data'),sig=JSON.stringify([owner(s),a]);if(sig===harborSig){tickHarbor();return;}harborSig=sig;perf.harborRenders++;
     const focus=host.contains(d.activeElement)?[d.activeElement.dataset.pano,d.activeElement.dataset.panoTab,d.activeElement.dataset.panoShip,d.activeElement.dataset.panoKey]:null;const scroll=q('.pano-harbor-scene').scrollTop;
     host.replaceChildren();if(!a){host.append(make('p','pano-panel',s?.role==='guest'?'Гавань доступна участникам после входа.':'Загрузка данных флота…'));return;}
     const ships=Array.isArray(a.ships)?a.ships:[], counts=make('div','pano-fleet-counts');for(const [label,num] of [['В порту',ships.filter(x=>x.status==='idle').length],['На ремонте',ships.filter(x=>x.status==='repair').length],['В море / ожидание',ships.filter(sailing).length],['Вернулись',ships.filter(ready).length]]){const box=make('div','pano-panel');box.append(make('strong','',num),make('span','',label));counts.append(box);}host.append(counts);
     const columns=make('div','pano-harbor-columns'),fleet=make('section','pano-panel pano-fleet'),tasks=make('section','pano-panel pano-tasks');fleet.append(make('h2','','Мой флот · '+ships.length));tasks.append(make('h2','','Задания Гавани'));columns.append(fleet,tasks);host.append(columns);
     if(!ships.length)fleet.append(make('p','','Пока нет кораблей. Построй лодку, чтобы открыть плавания.'),action('К постройке','shipyard'));
     if(a.building){const row=make('div','pano-ship'),t=make('small','');t.dataset.panoEnd=String(a.building.end);row.append(make('b','',a.building.name+' · строится'),t,action('К постройке','shipyard'));fleet.append(row);}
     for(const x of ships){const row=make('article','pano-ship'),info=make('div','pano-ship-info');row.dataset.status=x.status;info.append(make('b','',x.name),make('small','',x.type+' · прочность '+Math.round(Number(x.hp)||0)+'%'),meter(x.hp,100),make('span','pano-ship-status',statuses[x.status]||'Статус неизвестен'));if(x.status!=='idle'&&x.detail)info.append(make('small','',x.detail));if(x.end>0&&!ready(x)&&x.status!=='waiting'){const t=make('small','');t.dataset.panoEnd=String(x.end);info.append(t);}row.append(info,action(ready(x)?'К результатам':x.status==='idle'?'К кораблю':x.status==='repair'?'К ремонту':'Открыть', 'harborShip',x.status==='idle'?'build':x.tab,x.id));fleet.append(row);}
     if(a.voyPacks>0||a.voyPackActive)fleet.append(make('p','','Наборы из плаваний: '+(a.voyPacks||0)),action(a.voyPackActive?'Продолжить распаковку':'К наборам','voyages'));if(a.stash>0)fleet.append(make('p','','Добыча автоплаваний: '+a.stash+' рейсов'),action('К трюму','voyages'));
     tasks.append(make('b','','Путь к Ван Пис · '+a.goalDone+' из '+a.goalTotal),meter(a.goalDone,a.goalTotal));if(a.goal){tasks.append(make('p','',a.goal.title),meter(a.goal.current,a.goal.total),make('small','',a.goal.current+' из '+a.goal.total+' · '+a.goal.reward));}else tasks.append(make('p','','Все главные цели выполнены.'));
     for(const [key,label,rows] of [['daily','Задания дня',a.daily],['weekly','Задания недели',a.weekly]]){
       const group=make('section','pano-task-summary');group.append(make('h3','',label));
       if(Array.isArray(rows)){
         const done=rows.filter(x=>x.claimed).length,claim=rows.filter(x=>!x.claimed&&x.current>=x.total).length;
         group.append(meter(done,rows.length),make('small','',`${done} из ${rows.length} · ${claim} к получению`));
         for(const x of rows){const card=make('article','pano-task-card'),status=x.claimed?'claimed':x.current>=x.total?'ready':'progress';card.dataset.taskState=status;
           const head=make('div','pano-task-head');head.append(make('b','',x.title||'Задание'),make('span','pano-task-state',status==='claimed'?'Получено':status==='ready'?'Можно забрать':'В процессе'));
           card.append(head,meter(x.current,x.total));const meta=make('div','pano-task-meta');meta.append(make('small','',`${x.current} из ${x.total}`),make('small','',`Награда: ${fmt.format(x.reward||0)} белли`));card.append(meta);group.append(card);
         }
       }else group.append(make('small','',ships.length?'Открой доску для обновления':'После постройки лодки'));
       const btn=action('Открыть доску заданий','harborTasks');btn.dataset.panoKey=key;if(Array.isArray(rows)&&rows.some(x=>!x.claimed&&x.current>=x.total)){btn.textContent='К получению наград';btn.classList.add('pano-task-ready');}group.append(btn);tasks.append(group);
     }
     tickHarbor();if(focus){const next=[...host.querySelectorAll('button')].find(b=>b.dataset.pano===focus[0]&&b.dataset.panoTab===focus[1]&&b.dataset.panoShip===focus[2]&&b.dataset.panoKey===focus[3]);next?.focus({preventScroll:true});}q('.pano-harbor-scene').scrollTop=scroll;
   }
   let crewSig1317='';
   // v1320: the visible countdown reaches its own terminal label without waiting for a snapshot.
   const crewDone1320={sail:'returned',hunt:'huntReady',expedition:'expeditionReady',repair:'idle'};
   function tickCrew1317(){if(scene!=='home'||root.hidden)return;for(const el of q('[data-pano-crew]').querySelectorAll('[data-crew-end]')){const sec=Math.max(0,Math.ceil((Number(el.dataset.crewEnd)-Date.now())/1000));set(el,sec?`${String(Math.floor(sec/3600)).padStart(2,'0')}:${String(Math.floor(sec/60)%60).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:el.dataset.crewDone);if(!sec&&el.dataset.crewReady){const row=el.parentElement;if(row.dataset.status!==el.dataset.crewReady)row.dataset.status=el.dataset.crewReady;attr(el,'title',el.dataset.crewDone);}}}
   function renderSide(s){if(scene==='harbor'){renderHarbor(s);return;}if(scene!=='home')return;const info=q('[data-pano-info]'),a=readHarbor(s),ships=a?.ships,host=q('[data-pano-crew]');set(info,Array.isArray(ships)?`Корабли в плавании: ${ships.filter(sailing).length} из ${ships.length}`:s?.role==='guest'?'Гостевой режим':'Игровые данные загружаются…');
     const rows=Array.isArray(ships)?ships.map(x=>[x.id,x.name,x.status,x.end]):[],sig=JSON.stringify([owner(s),rows]);if(crewSig1317!==sig){crewSig1317=sig;const panel=q('.pano-side'),scroll=panel.scrollTop;host.replaceChildren();for(const x of rows){const [id,label,status,end]=x,row=make('div','pano-crew-row1317'),n=make('span','pano-crew-name1317',label),val=make('span','pano-crew-time1317',statuses[status]||'Нет данных');n.title=label;row.dataset.status=status;val.title=statuses[status]||'';if(['sail','hunt','expedition','repair'].includes(status)&&Number.isFinite(Number(end))&&Number(end)>0){val.dataset.crewEnd=String(end);val.dataset.crewReady=crewDone1320[status];val.dataset.crewDone=status==='repair'?'Ремонт завершён':statuses[crewDone1320[status]];}row.append(n,val);host.append(row);}panel.scrollTop=scroll;}
     tickCrew1317();
   }
   function paintScene(){root.dataset.scene=scene;syncProgress1323(session());root.setAttribute('aria-label',sceneLabels[scene]+' · Панорама');q('.pano-side').hidden=scene!=='home';q('.pano-bases-scene').hidden=scene!=='bases';q('.pano-harbor-scene').hidden=scene!=='harbor';q('.pano-background-tool').hidden=scene!=='home';for(const b of q('.pano-scenes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.pano===scene));}
   function updateBack(){set(shipNav.querySelector('[data-ps=back]'),'← '+sceneLabels[returnScene]);for(const nav of journeyNavs)set(nav.querySelector('[data-pj="back"]'),'← '+sceneLabels[returnScene]);for(const nav of [socialNav,profileNav])set(nav.querySelector('[data-pfnav=back]'),'← '+sceneLabels[returnScene]);set(quizNav.querySelector('[data-pq="back"]'),returnScene==='home'?'← Главная':'← '+sceneLabels[returnScene]);back.textContent=returnScene==='home'?'⌂ Главная':'← '+sceneLabels[returnScene];back.setAttribute('aria-label','Вернуться: '+sceneLabels[returnScene]);}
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
     const failed=()=>{if(avatarSig===sig&&photo.contains(im))photo.textContent=fallback;};on(im,'error',failed,{once:true});if(im.complete&&!im.naturalWidth)failed();
   }
   function syncJournal1312(){const b=q('[data-pano="journal"]'),badge=b.querySelector('.pano-journal-count'),native=d.getElementById('wkNoticeButton1187'),s=session();const ready=!!(s&&s.role!=='guest'&&s.login&&native&&!native.hidden&&native.dataset.njOwner1312===String(s.login));const n=ready?Math.max(0,Math.trunc(Number(native.dataset.njCount1312)||0)):0;badge.hidden=!n;set(badge,n>99?'99+':n||'');const label=ready?'Журнал · '+n+' непрочитанных':'Журнал · доступен после загрузки колоды';attr(b,'aria-label',label);attr(b,'title',label);for(const nav of [shipNav,harborNav,deckNav]){const sb=nav.querySelector('[data-ps=journal],[data-ph=journal],[data-pd=journal]'),si=sb.querySelector('i');si.hidden=!n;set(si,n>99?'99+':n||'');attr(sb,'aria-label',label);attr(sb,'title',label);}}
   function refresh(s){if(!s)return;refreshProfile(s);renderSide(s);}
   function hide(){background?.close();root.hidden=true;restore();stopClock();}
   function sync(){if(signal.aborted)return;if(d.hidden){perf.hiddenDeferrals++;stopClock();return;}perf.syncs++;syncEditor();const s=session(),id=owner(s),eligible=!!s&&!visible(d.getElementById('wkLogin'));syncJournal1312();if(id!==who){clearFleet1324(true);packClear();cancelRoute();who=id;progressOwner='';progressClear();avatarSig='';snapshot=null;packDeadline=null;lastProfileRead=0;set(deckNav.querySelector('.pd-wallet b'),'—');photo.textContent='?';set(name,'Игрок');set(title,'—');set(balance,'—');attr(name,'title','');attr(title,'title','');attr(q('.pano-balance'),'aria-label','Баланс белли: —');set(timer,'--:--');timer.hidden=false;if(packReadyDot)packReadyDot.hidden=true;cosmetics();scene='home';returnScene='home';harborSig='';crewSig1317='';q('[data-pano-crew]').replaceChildren();q('.pano-harbor-data').replaceChildren();paintScene();updateBack();if(!id)wantHome=false;background?.sync(s);}syncSocial1324();if(!eligible||!wantHome||(root.hidden&&busy())){hide();back.hidden=!eligible;syncArticles();syncDeckNav();syncShip1321();queuePack();return;}back.hidden=true;root.hidden=false;syncHomeRoute1326(true);syncArticles();take();background?.resize();if(!d.hidden&&!editorOpen){refresh(s);if(clock===null)clock=w.setInterval(()=>{const cur=session();if(signal.aborted||d.hidden||root.hidden||editorOpen){stopClock();return;}if(owner(cur)!==who||visible(d.getElementById('wkLogin'))){sync();return;}perf.clockTicks++;if(Date.now()-lastProfileRead>=5000){refreshProfile(cur);if(scene==='home')renderSide(cur);}else updateTimer();if(scene==='home')tickCrew1317();if(scene==='harbor'){if(Date.now()-lastHarborRead>=5000)renderHarbor(cur);else tickHarbor();}},1000);}else stopClock();}
   function queueSync(){if(signal.aborted)return;if(d.hidden){perf.hiddenDeferrals++;return;}if(frame===null)frame=w.requestAnimationFrame(()=>{frame=null;sync();});}
   // Observe only login visibility while mounted; no document-wide observation or polling in interior screens.
   function watchLogin(){loginObserver?.disconnect();const el=d.getElementById('wkLogin');if(el){loginObserver=new MutationObserver(queueSync);loginObserver.observe(el,{attributes:true,attributeFilter:['hidden','class','style']});}}
   function chooseScene(k){if(!Object.hasOwn(sceneLabels,k))return;if(scene!==k){harborSig='';q('.pano-harbor-data').replaceChildren();}scene=k;paintScene();root.scrollTop=0;q('.pano-harbor-scene').scrollTop=0;renderSide(session());}
   function goHome(){if(busy()||w.__wkMobileReloadBlocked1267?.()){toast('Заверши текущую операцию перед возвращением на главный экран.');return;}if(!quizExit())return;clearFleet1324(true);packClear();cancelRoute();wantHome=true;chooseScene(returnScene);sync();if(!root.hidden)q(`.pano-scenes [data-pano="${scene}"]`).focus({preventScroll:true});}
   function retry(fn){const at=routeEpoch,account=owner(session());let n=0;const step=()=>{routeJob=null;if(signal.aborted||at!==routeEpoch||owner(session())!==account||wantHome)return;try{if(fn())return;}catch(e){console.warn('Panorama route',e);}if(++n<25)routeJob=w.setTimeout(step,100);else toast('Раздел ещё не готов. Попробуй открыть его повторно.');};step();}
   function leave(){clearFleet1324(true);packClear();cancelRoute();returnScene=scene;updateBack();wantHome=false;syncHomeRoute1326(false);hide();back.hidden=false;syncArticles();}
   function cab(k){if(typeof w.switchTab!=='function')return false;w.switchTab('favorites');retry(()=>{if(k==='overview'&&typeof w.__wkCabOpen==='function'){w.__wkCabOpen(k);return true;}const b=k==='overview'?d.querySelector('#favoritesSection .wk-ov-tab'):d.querySelector(`#favoritesSection .cabin-subnav [data-cabin-tab="${k}"],#favoritesSection .cabin-subnav [data-wk-cabin-tab="${k}"]`);if(!b||b.disabled||b.getAttribute('aria-disabled')==='true')return false;b.click();return true;});return true;}
   // v1313: one scoped keyboard dispatcher, no writes or synthetic game commands.
   // Native buttons retain Enter/Space, native dialogs retain their Escape and Tab.
   const dock=q('.pano-dock'),scenes=q('.pano-scenes'),footerHelp=q('[data-pano="keys"]');
   let keyHelp=null,keyHelpTrigger=null;
   const modalSelector='dialog[open],[role="dialog"]:not(.wk-set-ov),.wk-set-ov.open,#globalSearchModal.active,#imageViewer.active,#wikiEditorOverlay.open,#wkShopPriceEditor,#wkDkZoom,#wkArOv,#wkDkRules,#wkDkCloud,#wkTxComp,.wk-shp-ov,.wk-pr-overlay';
   function modalOpen1313(){return [...d.querySelectorAll(modalSelector)].some(el=>visible(el)&&(!el.matches('dialog')||el.open)&&el.getAttribute('aria-hidden')!=='true');}
   function controlsBlocked1313(){return signal.aborted||d.hidden||!session()||visible(d.getElementById('wkLogin'))||editorOpen||busy()||modalOpen1313()||!!w.__wkMobileReloadBlocked1267?.()||!!(packOwner&&packBlocked());}
   function editable1313(el){return !!(el?.isContentEditable||el?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="combobox"],[role="slider"],[role="spinbutton"],iframe,video,audio'));}
   function focusables1313(bar,selector='button'){return [...bar.querySelectorAll(selector)].filter(b=>!b.disabled&&b.getAttribute('aria-disabled')!=='true'&&!b.closest('[inert]')&&visible(b));}
   function markKeys1313(){items.forEach(([k,t],i)=>{const b=dock.querySelector('[data-pano="'+k+'"]');if(!b)return;const key=String(i+1);b.setAttribute('aria-keyshortcuts',key);b.title=t+' · клавиша '+key;const tip=d.createElement('kbd');tip.className='pano-keycap1313';tip.setAttribute('aria-hidden','true');tip.textContent=key;b.append(tip);});footerHelp.setAttribute('aria-keyshortcuts','Shift+K');footerHelp.title='Управление · Shift+K';back.setAttribute('aria-keyshortcuts','Shift+H');back.title='Вернуться к игровой сцене · Shift+H';}
   function showKeys1313(){if(controlsBlocked1313()||(!root.hidden&&!visible(root)))return;keyHelpTrigger=d.activeElement;if(!keyHelp){keyHelp=d.createElement('dialog');keyHelp.id='wkPanoKeys1313';keyHelp.setAttribute('aria-labelledby','wkPanoKeysTitle1313');keyHelp.innerHTML=`<div class="pkeys-head"><div><small>ПАНОРАМА · ПК</small><h2 id="wkPanoKeysTitle1313">Клавиши и управление</h2></div><button type="button" data-close-keys>Закрыть</button></div><p>Цифры работают на главном игровом экране. В разделах горячие клавиши возврата и справки доступны, когда фокус находится на панели Панорамы.</p><div class="pkeys-grid">${items.map(([k,t],i)=>`<div><kbd>${i+1}</kbd><span>${t}</span></div>`).join('')}</div><dl><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Выбор элемента панели; на панели сцен — переход между сценами.</dd><dt><kbd>Home</kbd> <kbd>End</kbd></dt><dd>Первый и последний элемент выбранной панели.</dd><dt><kbd>Tab</kbd> / <kbd>Shift+Tab</kbd></dt><dd>Следующий и предыдущий элемент.</dd><dt><kbd>Enter</kbd> / <kbd>Space</kbd></dt><dd>Открыть выбранный раздел или нажать кнопку.</dd><dt><kbd>Shift+H</kbd></dt><dd>Вернуться к игровой сцене.</dd><dt><kbd>Shift+K</kbd></dt><dd>Открыть эту справку.</dd><dt><kbd>Esc</kbd></dt><dd>Закрыть текущее окно; из ожидающего набора — вернуться к сцене.</dd></dl><p class="pkeys-note">Мышь: нажимай иконки и кнопки сцен. Наведение на иконку показывает её клавишу. Горячие клавиши не действуют при вводе текста, открытых диалогах или незавершённых операциях.</p>`;d.body.append(keyHelp);on(keyHelp,'click',e=>{if(e.target.closest('[data-close-keys]'))keyHelp.close();});on(keyHelp,'close',()=>{const prev=keyHelpTrigger;keyHelpTrigger=null;if(!signal.aborted&&visible(prev)&&!prev.closest('[inert]'))prev.focus({preventScroll:true});});}if(!keyHelp.open){keyHelp.showModal();keyHelp.querySelector('[data-close-keys]').focus();}}
   function nativeReturn1313(){if(!root.hidden){chooseScene('home');q('.pano-scenes [data-pano="home"]').focus({preventScroll:true});return;}
     // Prefer section-specific return actions (shipyard/tasks go to harbor).
     for(const [nav,sel] of [[packNav,'[data-pp="back"]'],[harborNav,'[data-ph="back"]'],[shipNav,'[data-ps="back"]'],[quizNav,'[data-pq="back"]'],[socialNav,'[data-pfnav="back"]'],[profileNav,'[data-pfnav="back"]'],...journeyNavs.map(nav=>[nav,'[data-pj="back"]']),[deckNav,'[data-pd="home"]'],[articleNav,'[data-pa="home"]']]){const b=nav.querySelector(sel);if(visible(nav)&&visible(b)&&!b.disabled){b.click();return;}}if(visible(back))back.click();}
   function ownedFocus1313(el){return el===d.body||el===d.documentElement||[root,back,articleNav,deckNav,packNav,quizNav,harborNav,shipNav,socialNav,profileNav,...journeyNavs].some(x=>x.contains(el)&&visible(x));}
   function keydown1313(e){
     if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.ctrlKey||e.altKey||e.metaKey||e.getModifierState?.('AltGraph')||editable1313(e.target)||editable1313(d.activeElement)||controlsBlocked1313())return;
     if(root.hidden&&back.hidden)return;
     const t=e.target,own=ownedFocus1313(t),home=!root.hidden&&visible(root),key=e.key,code=e.code;
     if(e.shiftKey){if(!own||e.repeat||!['KeyH','KeyK'].includes(code))return;e.preventDefault();if(code==='KeyH')nativeReturn1313();else showKeys1313();return;}
     if(home&&own){const n=/^[1-8]$/.test(key)?Number(key):/^Digit[1-8]$/.test(code)?Number(code.slice(-1)):0;if(n){if(e.repeat){e.preventDefault();return;}const b=dock.querySelector('[data-pano="'+items[n-1][0]+'"]');if(!visible(b)||b.disabled)return;e.preventDefault();b.click();return;}}
     if(key==='Escape'&&packOwner&&!packNav.hidden&&!packBlocked()&&(own||packPane()?.querySelector('#wkDkPack')?.contains(t))&&!e.repeat){e.preventDefault();packReturn();return;}
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(key))return;
     const btn=t.closest?.('button');if(!btn||btn!==t)return;
     if(home&&scenes.contains(btn)&&['ArrowLeft','ArrowRight','Home','End'].includes(key)){const keys=['bases','home','harbor'],i=keys.indexOf(scene),next=key==='Home'?0:key==='End'?2:Math.max(0,Math.min(2,i+(key==='ArrowLeft'?-1:1)));e.preventDefault();chooseScene(keys[next]);scenes.querySelector('[data-pano="'+keys[next]+'"]').focus();return;}
     let bar=null,selector='button',vertical=false;
     if(home){bar=btn.closest('.pano-dock,.pano-tools,.pano-harbor-actions,.pano-side-buttons');}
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
   function route(k,button){if(k==='keys'){showKeys1313();return;}if(k==='background'){background?.open();return;}if(k==='settings'){if(w.__wikiOpenSettings)w.__wikiOpenSettings();else toast('Настройки ещё загружаются.');return;}if(k==='journal'){const b=d.getElementById('wkNoticeButton1187'),s=session();if(b&&!b.hidden&&s?.role!=='guest'&&s?.login&&b.dataset.njOwner1312===String(s.login))b.click();else toast('Журнал доступен после загрузки колоды.');return;}if(['home','harbor','bases'].includes(k)){if(!busy())chooseScene(k);return;}
     if(busy())return;if(k==='pack'){const pending=w.__wkMobileRewardPending1253?.(),u=session();if(pending&&u?.role!=='guest'&&pending.login===u?.login&&!snapshot?.pendingPack){if(!w.__wkRewardResume1322?.())toast('Наградной набор пока недоступен. Проверь Облако.');return;}}leave();try{
       if(k==='articles'){if(typeof w.switchTab==='function'){w.switchTab('characters');return;}}
       else if(['deck','pack','friends'].includes(k)&&typeof w.wkOpenDeckTab==='function'){w.__wkMobileDeckEntry1238?.(k);w.wkOpenDeckTab();queueSync();if(k==='friends')retry(()=>{if(session()?.role==='guest'||d.querySelector('#wkCabinPaneDeck .wk-dk-gate'))return true;const st=w.__wkMobileDeckNav1259?.state();if(!st?.ready)return false;return !!w.__wkMobileDeckNav1259?.open('feed');});if(k==='pack'){startPack();retry(()=>{if(d.querySelector('#wkCabinPaneDeck .wk-dk-gate'))return true;const p=d.getElementById('wkDkPack');if(visible(p)){syncPack();w.scrollTo(0,0);return true;}return false;});}return;}
       else if(['voyages','shipyard','harborTasks','harborShip','harborVisitors'].includes(k)&&typeof w.wkOpenShipTab==='function'){const tab=k==='harborShip'?button?.dataset.panoTab:k==='harborTasks'?'quest':k==='harborVisitors'?'port':k==='shipyard'?'build':'voy';const ship=k==='harborShip'?Number(button?.dataset.panoShip):undefined;w.__wkMobileHarborTab1237?.(tab,ship);w.wkOpenShipTab();queueSync();return;}
       else if({profile:'overview',polls:'quiz',achievements:'arcs',progress:'storyline'}[k]&&cab({profile:'overview',polls:'quiz',achievements:'arcs',progress:'storyline'}[k]))return;
     }catch(e){console.warn('Panorama route',e);}toast('Раздел ещё загружается.');goHome();}
   on(root,'click',e=>{const b=e.target.closest('[data-pano]');if(b&&root.contains(b)&&!root.hidden)route(b.dataset.pano,b);});on(back,'click',goHome);
   on(w,'resize',()=>background?.resize(),{passive:true});on(w,'wk-deck-changed',()=>{historyDirty=true;queueSync();});on(w,'wk-settings',queueSync);on(w,'wk-journal-status1312',syncJournal1312);on(w,'wiki:cloud-logout',()=>{syncJournal1312();syncTrade1324();queueSync();});on(w,'wiki:cloud-ready',()=>{watchLogin();if(!who&&session()&&!busy()&&(isHomeRoute1326()||!hasLegacyRoute1326()))wantHome=true;queueSync();});on(d,'wk-avatars-changed',queueSync);on(w,'storage',queueSync);on(d,'visibilitychange',()=>{if(d.hidden){stopClock();if(frame!==null)w.cancelAnimationFrame(frame);frame=null;if(packFrame!==null)w.cancelAnimationFrame(packFrame);packFrame=null;}else queueSync();});on(w,'popstate',()=>{leave();queueSync();});if(w.navigator.serviceWorker)on(w.navigator.serviceWorker,'message',e=>{if(e.data?.kind==='wk-push-open1189')leave();});
   function cleanup(){if(disposed)return;disposed=true;clearFleet1324(true);if(w.__wkPanoramaPerf1314===perfView)delete w.__wkPanoramaPerf1314;keyHelp?.remove();keyHelp=null;keyHelpTrigger=null;socialNav.remove();profileNav.remove();journeyNavs.forEach(nav=>nav.remove());restoreShip1321();shipNav.remove();harborNav.remove();quizNav.remove();packClear();packNav.remove();cancelRoute();stopClock();if(frame!==null)w.cancelAnimationFrame(frame);frame=null;loginObserver?.disconnect();articleObserver.disconnect();articleNav.remove();deckNav.remove();d.body.classList.remove('wk-pano-articles1304');background?.destroy();restore();root.remove();back.remove();}
   signal.addEventListener('abort',cleanup,{once:true});cleanupReady=true;partialNodes.length=0;partialDisposers.length=0;w.__wkPanoramaPerf1314=perfView;paintScene();updateBack();watchLogin();sync();return cleanup;
 }
 mode.registerPanorama(mount);
})(window,document);
