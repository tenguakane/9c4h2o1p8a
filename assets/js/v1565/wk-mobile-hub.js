/* wk-static-js v1565: wk-mobile-hub1233 */
/* v1274: scoped touch listeners and directional gesture lock; navigation remains isolated. */
(function (global) {
  'use strict';
  const routes = Object.freeze(Object.fromEntries(Object.entries({
    bases:['Базы','scene'], home:['Главная','scene'], harbor:['Гавань','scene'],
    articles:['Статьи','screen'], story:['Сюжетные статьи','screen'], fruits:['Плоды','screen'], useful:['Полезное','screen'], rewards:['Награды','screen'],
    deck:['Колода','screen'], shop:['Магазин','screen'], friends:['Друзья','screen'], sell:['Продажа','screen'], recycle:['Переработка','screen'],
    baseManage:['Мои базы','screen'], baseStaff:['Персонал','screen'], baseProduction:['Производство','screen'], baseExplore:['Исследования','screen'], baseMaterials:['Материалы','screen'], voyages:['Плавания','screen'], fleet:['Флот','screen'], crew:['Экипаж','screen'], duel:['Дуэли','screen'], harborTasks:['Доска заданий','screen'], currentVoyages:['Текущие плавания','screen'],
    pack:['Набор карт','modal'], polls:['Опросы и экзамены','screen'], achievements:['Достижения','screen'], progress:['Прогресс','screen'], profile:['Профиль','screen'], settings:['Настройки','screen'], journal:['Журнал','modal']
  }).map(([key,[title,kind]])=>[key,Object.freeze({title,kind})])));
  const deckRoutes = new Set(['deck','shop','sell','recycle']);
  const sceneOrder1264 = Object.freeze(['bases','home','harbor']);
  const sceneRoutes = new Set(sceneOrder1264);
  const own = key => typeof key === 'string' && Object.prototype.hasOwnProperty.call(routes,key);
  const initial = () => ({scene:'home',screen:null,modal:null,trail:[]});
  function reduce(state, action) {
    if (!action || typeof action !== 'object') return state;
    if(global.WKMobileLite1512?.active() && (action.type==='swipe'||action.type==='open'&&global.WKMobileLite1512.marine(action.route))) return state;
    if (action.type==='reset') return state.scene==='home'&&!state.screen&&!state.modal&&!state.trail.length?state:initial();
    if (action.type==='back') {
      if (state.modal) return {...state,modal:null};
      if (state.trail.length) return {...state,screen:state.trail.at(-1),trail:state.trail.slice(0,-1)};
      if (state.screen) return {...state,screen:null};
      if (state.scene!=='home') return initial();
      return state;
    }
    if (action.type==='swipe') {
      if(state.screen||state.modal) return state;
      const i=sceneOrder1264.indexOf(state.scene);
      const step=action.direction==='left'?1:action.direction==='right'?-1:0;
      const key=i>=0&&step?sceneOrder1264[i+step]:null;
      return key&&key!==state.scene?{...state,scene:key}:state;
    }
    if(action.type!=='open'||!own(action.route)) return state;
    const key=action.route;
    if(state.modal) return state;
    if(sceneRoutes.has(key)) return state.scene===key&&!state.screen&&!state.trail.length?state:{scene:key,screen:null,modal:null,trail:[]};
    if(routes[key].kind==='modal') return {...state,modal:key};
    if(state.screen===key) return state;
    const replace=deckRoutes.has(key)&&deckRoutes.has(state.screen)&&!['sell','recycle'].includes(key);
    return {...state,screen:key,trail:state.screen&&!replace?[...state.trail,state.screen]:state.trail.slice()};
  }
  const interactive='button,a,input,select,textarea,label,summary,[contenteditable],[role="button"],[role="slider"],[role="tab"],[data-hub-no-swipe],dialog,[data-wiki-gestures],[data-wiki-pinch]';
  function canStart(target,root) {
    if(!target||!root.contains(target)||target.closest(interactive)||!target.closest('[data-hub-swipe-zone]')) return false;
    for(let el=target;el&&el!==root;el=el.parentElement) {
      if(el.scrollWidth>el.clientWidth+4&&/auto|scroll/.test(global.getComputedStyle(el).overflowX)) return false;
    }
    return true;
  }
  function direction(dx,dy,elapsed) {
    return elapsed>=0&&elapsed<=900&&Math.abs(dx)>=60&&Math.abs(dx)>=1.5*Math.abs(dy)?(dx<0?'left':'right'):null;
  }
  function mount(root,options={}) {
    if(!root||typeof options.render!=='function') throw new TypeError('root/render required');
    let state=initial(), gesture=null, disposed=false;
    const media=options.media||global.matchMedia('(max-width:760px)');
    const view=()=>({...state,trail:state.trail.slice()});
    const render=()=>options.render(view());
    const enabled=()=>!disposed&&media.matches&&!root.hidden&&root.isConnected;
    function dispatch(action){if(disposed||!media.matches)return false;const next=reduce(state,action);if(next===state)return false;state=next;render();return true;}
    function click(e){const b=e.target.closest('[data-hub-route],[data-hub-back]');if(!b||!root.contains(b)||!enabled())return;if(b.hasAttribute('data-hub-back'))dispatch({type:'back'});else dispatch({type:'open',route:b.dataset.hubRoute});}
    // The hub owns only eligible single-finger gestures, never interactive controls.
    // A direction is chosen once; horizontal movement never reads scroll geometry.
    let captured=false, listening=false, requested=options.gesturesActive!==false;
    const doc=global.document;
    function start(e){
      gesture=null;
      if(!enabled()||state.modal||state.screen||e.touches.length!==1||!canStart(e.target,root)||options.canGesture?.()===false)return;
      const t=e.touches[0];
      gesture={id:t.identifier,x:t.clientX,y:t.clientY,at:e.timeStamp,scene:state.scene,canRefresh:state.scene==='home'&&typeof options.onRefresh==='function'&&root.scrollTop<=1,axis:''};
    }
    function move(e){
      const g=gesture;if(!g)return;
      if(e.touches.length!==1||e.touches[0].identifier!==g.id){gesture=null;return;}
      if(g.axis==='horizontal')return;
      if(g.axis==='pull'){if(e.cancelable)e.preventDefault();return;}
      const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y,ax=Math.abs(dx),ay=Math.abs(dy);
      if(ax>=12&&ax>=1.5*ay){g.axis='horizontal';return;}
      if(g.canRefresh&&dy>=10&&dy>=1.5*ax&&root.scrollTop<=1){g.axis='pull';if(e.cancelable)e.preventDefault();return;}
      if(ay>30&&ay>ax)gesture=null; // native vertical scroll, not navigation
    }
    function cancel(){gesture=null;}
    function end(e){
      const g=gesture;gesture=null;
      if(!g||!enabled()||e.touches.length||state.scene!==g.scene||state.screen||state.modal||options.canGesture?.()===false)return;
      let t=null;for(let i=0;i<e.changedTouches.length;i++){if(e.changedTouches[i].identifier===g.id){t=e.changedTouches[i];break;}}
      if(!t)return;
      const dx=t.clientX-g.x,dy=t.clientY-g.y,elapsed=e.timeStamp-g.at;
      if(g.axis!=='horizontal'&&g.canRefresh&&state.scene==='home'&&dy>=90&&dy>=1.5*Math.abs(dx)&&elapsed>=0&&elapsed<=1800&&root.scrollTop<=1){options.onRefresh();return;}
      if(g.axis==='pull')return;
      const d=direction(dx,dy,elapsed);if(d)dispatch({type:'swipe',direction:d});
    }
    function captureStart(e){if(captured){e.stopPropagation();cancel();return;}if(!enabled()||!root.contains(e.target))return;start(e);captured=!!gesture;if(captured)e.stopPropagation();}
    function captureMove(e){if(!captured)return;e.stopPropagation();move(e);}
    function captureEnd(e){if(!captured)return;e.stopPropagation();if(e.touches.length){cancel();return;}captured=false;end(e);}
    function captureCancel(e){if(!captured)return;captured=false;e.stopPropagation();cancel();}
    const events=[['touchstart',captureStart],['touchmove',captureMove],['touchend',captureEnd],['touchcancel',captureCancel]];
    // Retain capture priority over legacy document gestures and a non-passive move
    // for pull-to-refresh, but only while the mobile hub is actually shown.
    function reconcileGestures(){
      const next=requested&&enabled()&&!doc?.hidden;
      if(next===listening)return;listening=next;
      if(next)events.forEach(([name,fn])=>global.addEventListener(name,fn,{capture:true,passive:name!=='touchmove'}));
      else{events.forEach(([name,fn])=>global.removeEventListener(name,fn,true));captured=false;cancel();}
    }
    function setGestureActive(value){requested=!!value;reconcileGestures();}
    function resize(){cancel();if(!media.matches){state=initial();if(options.onInactive)options.onInactive();}else render();reconcileGestures();}
    root.addEventListener('click',click,{passive:true});
    doc?.addEventListener('visibilitychange',reconcileGestures);
    media.addEventListener?.('change',resize);if(media.matches)render();reconcileGestures();
    return Object.freeze({dispatch,getState:view,setGestureActive,destroy(){if(disposed)return;disposed=true;setGestureActive(false);root.removeEventListener('click',click);doc?.removeEventListener('visibilitychange',reconcileGestures);media.removeEventListener?.('change',resize);options.onInactive?.();}});
  }
  // Legacy bindings are explicit, read-only descriptions. No simulated economic button clicks.
  const legacy=Object.freeze({articles:'switchTab:characters',story:'switchTab:story',fruits:'switchTab:fruits',useful:'switchTab:useful',rewards:'switchTab:rewards',deck:'wkOpenDeckTab / data-tx=tab data-t=me',shop:'data-tx=tab data-t=shop',friends:'existing feed/trade and friend deck views',sell:'shop / sell tab',recycle:'data-tx=tab data-t=craft',voyages:'wkOpenShipTab',fleet:'wkOpenShipTab / build',crew:'wkOpenShipTab / crew',duel:'wkOpenShipTab / duel',journal:'#wkNoticeButton1187',pack:'#wkDkPack (existing opening flow)',polls:'#wkCabinPaneQuiz',profile:'#wkProf',progress:'#cabinPaneStoryline / progress dashboard'});
  const icons=Object.freeze({"articles": "assets/webp/mobile-hub/articles.webp", "pack": "assets/webp/mobile-hub/free-pack.webp", "achievements": "assets/webp/mobile-hub/achievements.webp", "progress": "assets/webp/mobile-hub/progress.webp", "deck": "assets/webp/mobile-hub/deck.webp", "voyages": "assets/webp/mobile-hub/voyages.webp", "fleet": "assets/webp/mobile-hub/fleet.webp", "baseManage": "assets/webp/mobile-hub/bases.webp", "baseStaff": "assets/webp/mobile-hub/crew.webp", "baseProduction": "assets/webp/mobile-hub/production.webp", "baseExplore": "assets/webp/mobile-hub/exploration.webp", "baseMaterials": "assets/webp/mobile-hub/shop.webp", "crew": "assets/webp/mobile-hub/crew.webp", "duel": "assets/webp/mobile-hub/duel.webp", "polls": "assets/webp/mobile-hub/polls.webp", "settings": "assets/webp/mobile-hub/settings.webp", "journal": "assets/webp/mobile-hub/journal.webp", "harbor": "assets/webp/mobile-hub/harbor.webp", "harborTasks": "assets/webp/mobile-hub/harbor-tasks.webp", "currentVoyages": "assets/webp/mobile-hub/current-voyages.webp", "shop": "assets/webp/mobile-hub/shop.webp", "friends": "assets/webp/mobile-hub/friends.webp", "sell": "assets/webp/mobile-hub/sell.webp", "recycle": "assets/webp/mobile-hub/recycle.webp"});
  function iconPath(route) { return Object.prototype.hasOwnProperty.call(icons,route) ? icons[route] : null; }
  const backgrounds=Object.freeze([{"id": "sunny-harbor", "title": "Солнечная гавань", "path": "assets/webp/mobile-hub/backgrounds/sunny-harbor.webp", "free": true}, {"id": "straw-hat-deck", "title": "Палуба Мугивар", "path": "assets/webp/mobile-hub/backgrounds/straw-hat-deck.webp", "free": true}, {"id": "adventure-map", "title": "Карта приключений", "path": "assets/webp/mobile-hub/backgrounds/adventure-map.webp", "free": true}, {"id": "moonlit-sea", "title": "Ночное море", "path": "assets/webp/mobile-hub/backgrounds/moonlit-sea.webp", "free": true}, {"id": "captains-cabin", "title": "Каюта капитана", "path": "assets/webp/mobile-hub/backgrounds/captains-cabin.webp", "free": true}].map(item=>Object.freeze(item)));
  // v1381: shared scene-specific dock, using only existing artwork and working routes.
  const dockItems1378=Object.freeze(Object.fromEntries(Object.entries({
    home:[['articles','Статьи','▤'],['deck','Колода','▣'],['pack','Набор карт','▧'],['polls','Опросы','?'],['friends','Друзья','♧'],['achievements','Достижения','★'],['progress','Прогресс','▥']],
    harbor:[['voyages','Плавания','⚓'],['fleet','Флот','⚓'],['harborTasks','Задания','▤'],['crew','Экипаж','♟'],['duel','Дуэли','⚔'],['friends','Друзья','♧'],['achievements','Достижения','★']],
    bases:[['baseManage','Мои базы','⚑'],['baseStaff','Персонал','♟'],['baseProduction','Производство','⚒'],['baseExplore','Исследования','⌖'],['baseMaterials','Материалы','▣'],['friends','Друзья','♧'],['achievements','Достижения','★']]
  }).map(([scene,items])=>[scene,Object.freeze(items.map(Object.freeze))])));
  const dockFor1378=scene=>dockItems1378[scene]||dockItems1378.bases;
  const harborBackgrounds1431=Object.freeze([{"id":"royal-shipyard","title":"Королевская верфь","path":"assets/webp/mobile-hub/backgrounds/harbor/royal-shipyard.webp","width":900,"height":1600,"free":true},{"id":"night-pirate-port","title":"Ночной пиратский порт","path":"assets/webp/mobile-hub/backgrounds/harbor/night-pirate-port.webp","width":522,"height":928,"free":true},{"id":"shipwright-cove","title":"Бухта корабельных мастеров","path":"assets/webp/mobile-hub/backgrounds/harbor/shipwright-cove.webp","width":522,"height":928,"free":true}].map(Object.freeze));
  const basesBackgrounds1432=Object.freeze([{"id":"tropical-colony","title":"Тропическая колония","path":"assets/webp/mobile-hub/backgrounds/bases/tropical-colony.webp","width":512,"height":1024,"free":true},{"id":"island-fortress","title":"Островная крепость","path":"assets/webp/mobile-hub/backgrounds/bases/island-fortress.webp","width":512,"height":1024,"free":true},{"id":"explorer-settlement","title":"Поселение исследователей","path":"assets/webp/mobile-hub/backgrounds/bases/explorer-settlement.webp","width":512,"height":1024,"free":true}].map(Object.freeze));
  const defaultBackground=backgrounds[0].id;
  function backgroundFor(id){return backgrounds.find(item=>item.id===id)||backgrounds[0];}
  // v1333: one read-only presentation of a saved pack, shared by both game shells.
  function packView1333(data,login,left=data?.remainingMs){
    const valid=!!data&&!!login&&data.login===login;
    const pending=valid&&!!data.pendingPack,reward=valid&&!!data.pendingReward1322;
    const known=valid&&Number.isFinite(left),ready=known&&left<=0&&!pending&&!reward;
    const sec=known?Math.max(0,Math.ceil(left/1000)):0;
    const timer=known?`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`:'--:--';
    const state=pending?'pending':reward?'reward':ready?'ready':'waiting';
    return {state,timer,detail:pending?'Продолжить обычный набор':reward?'Наградной набор ждёт':ready?'Набор готов':known?'До набора: '+timer:'Данные загружаются',ready};
  }
  const packHistory1333=Object.freeze({initial:4,step:4,intro:'Последние ручные и автоматические бесплатные наборы. Полная история ручных открытий ведётся с v1260.',legacy:'Старый журнал хранит только отдельные редкие выпадения, не весь состав набора. Возможны совпадения.',date(t){const dt=new Date(t);return Number.isFinite(dt.getTime())?dt.toLocaleString('ru-RU',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';},source(p){return p.source==='auto'?'Юнга':p.source==='legacy'?'Редкое выпадение':'Вручную';}});
  // v1334: shared read-only progress guard; the existing setter remains the only writer.
  function progressRead1334(session){
    try{if(!session||!global.__wikiSpoilerProgress||typeof global.__wikiSetSpoilerProgress!=='function')return null;
      if(global.__wikiCloud?.enabled){const current=global.__wikiCloud.session?.();if(!current||current.uid!==session.uid||current.login!==session.login||current.role!==session.role||!global.__wikiCloud.personalProgressReady1323?.())return null;}
      const keys=['chapter','episode'],values=keys.map(k=>Number(global.__wikiSpoilerProgress[k]));
      if(!values.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=999999))return null;
      if(global.__wikiCloud?.enabled){const stored=JSON.parse(global.localStorage.getItem('onePieceWikiSpoilerProgressV1')||'{}');if(keys.some((k,i)=>Number(stored?.[k]||0)!==values[i]))return null;}
      return values;
    }catch(e){return null;}
  }
  const journey1334=Object.freeze([Object.freeze(['profile','Профиль']),Object.freeze(['progress','Прогресс']),Object.freeze(['achievements','Достижения'])]);
  // v1383: identical read-only overview counters in both shells.
  function harborOverview1383(data){
    const ships=Array.isArray(data?.ships)?data.ships:[], counts={idle:0,repair:0,sailing:0,ready:0};
    for(const x of ships){if(x.status==='idle')counts.idle++;else if(x.status==='repair')counts.repair++;else if(['sail','hunt','expedition','waiting'].includes(x.status))counts.sailing++;else if(['returned','huntReady','expeditionReady'].includes(x.status))counts.ready++;}
    const periods=[['Задания дня',data?.daily],['Задания недели',data?.weekly]].map(([label,rows])=>Array.isArray(rows)?{label,total:rows.length,done:rows.filter(x=>x.claimed).length,ready:rows.filter(x=>!x.claimed&&x.current>=x.total).length}:{label,total:null,done:0,ready:0});
    return {counts,periods};
  }
  const harborAction1383=x=>({returned:'К разгрузке',huntReady:'К итогам боя',expeditionReady:'К находкам'}[x.status]||'');
  // v1384: read-only shared base overview; native ship/base actions remain authoritative.
  function readBases1384(session,options){if(global.WKMobileLite1512?.active())return null;try{if(!session||session.role==='guest')return null;const a=global.__wkBaseSnapshot1384?.(options);return a&&a.login===session.login?a:null;}catch(e){return null;}}
  // v1421: actionable notifications only; one count per expedition even if it also has an unresolved event.
  function sceneNotices1421(harbor,bases,now=Date.now()){
    const count=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
    const returned=count(harbor?.returned),tasks=count(harbor?.tasks);
    let expeditions=0,events=0,full=0;
    if(bases?.unlocked&&Array.isArray(bases.rows))for(const row of bases.rows){
      if(!row||!(row.level>0))continue;
      for(const exp of [row.exploration1414,row.excavation1564])if(exp&&!exp.invalid&&(exp.event||(Number.isFinite(exp.end)&&exp.end>0&&exp.end<=now)))expeditions++;
      if(row.eventPending1411)events++;
      full+=Math.min(count(row.production1414?.slots),count(row.production1414?.full));
    }
    return {harbor:returned+tasks,bases:expeditions+events+full,harborDetails:[returned?'вернувшиеся корабли: '+returned:'',tasks?'награды за задания: '+tasks:''].filter(Boolean),baseDetails:[expeditions?'исследования требуют внимания: '+expeditions:'',events?'события баз: '+events:'',full?'заполненные склады: '+full:''].filter(Boolean)};
  }
  const baseFmt1385=new Intl.NumberFormat('ru-RU');
  const baseControls1385=new WeakMap();
  function paintBases1384(host,dock,session){
    const a=readBases1384(session),rows=a?.rows||[],unlocked=!!a?.unlocked,staff=unlocked&&rows.some(x=>x.level>0);
    let controls=baseControls1385.get(dock);
    if(!controls){controls=Object.fromEntries(['baseManage','baseStaff','baseProduction','baseExplore','baseMaterials'].map(key=>[key,dock.querySelector(`[data-hub-route="${key}"],[data-pano="${key}"]`)]));baseControls1385.set(dock,controls);}
    for(const [key,on] of [['baseManage',unlocked],['baseStaff',staff],['baseProduction',unlocked],['baseExplore',unlocked],['baseMaterials',!!a]]){const b=controls[key];if(!b)continue;const disabled=!on;if(b.disabled!==disabled)b.disabled=disabled;const aria=String(disabled);if(b.getAttribute('aria-disabled')!==aria)b.setAttribute('aria-disabled',aria);}
    const sig=JSON.stringify([session?.login,session?.role,a]);if(host.dataset.baseSig1384===sig){tickBaseJobs1396(host);return;}host.dataset.baseSig1384=sig;
    const d=host.ownerDocument,make=(tag,cls,text)=>{const x=d.createElement(tag);x.className=cls;if(text!==undefined)x.textContent=text;return x;};
    const heading=make('div','base-head1384'),im=make('img','base-art1384');im.src=iconPath('baseManage');im.alt='';im.width=96;im.height=96;heading.append(im,make('h2','','Базы'));host.replaceChildren(heading);
    if(!a){host.append(make('p','',session?.role==='guest'?'Войди в аккаунт, чтобы управлять базами.':'Данные баз загружаются…'));return;}
    if(!unlocked){host.append(make('p','','Построй галеон, чтобы открыть Гранд Лайн. Затем победи босса острова для открытия строительства базы.'),make('p','base-muted1384','Кораблей построено: '+a.fleetLevel+' из 5'));return;}
    host.append(make('p','','Построено баз: '+rows.filter(x=>x.level>0).length+' из '+rows.length));
    const list=make('div','base-list1384');for(const x of rows){const card=make('article','base-row1384'),status=x.job?'Идёт строительство':x.level?'Уровень '+x.level+' из 5':x.open?'Можно строить':'Закрыто · победи босса';card.append(make('b','',x.name),make('span','',status));if(x.job&&x.jobEnd>0){const timer=make('small','base-muted1384');timer.dataset.baseEnd1396=String(x.jobEnd);timer.dataset.baseName1396=x.jobName||'Здание';card.append(timer);}if(x.level)card.append(make('small','base-muted1384','Доход: '+baseFmt1385.format(x.rate)+' белли/ч'));const prod=x.production1414,exp=x.exploration1414;if(prod){card.append(make('small',prod.ready?'base-event1411-notice':'base-muted1384','Мастерская ур. '+prod.level+' · ячейки '+prod.active+'/'+prod.slots+' · готово: '+prod.ready+' ед.'));if(prod.end){const timer=make('small','base-muted1384');timer.dataset.baseEnd1396=String(prod.end);timer.dataset.baseName1396='Мастерская → ур. '+prod.target;card.append(timer);}}if(exp){card.append(make('small','base-muted1384','Изученность острова: '+exp.pct+'%'));if(exp.invalid)card.append(make('small','base-event1411-notice','Экспедиция: проверь сохранение'));else if(exp.end){const timer=make('small','base-muted1384');timer.dataset.baseEnd1396=String(exp.end);timer.dataset.baseName1396=exp.name;timer.dataset.baseReady1414='отряд вернулся · Исследования';card.append(timer);}else card.append(make('small','base-muted1384','Отряд свободен'));if(exp.event)card.append(make('small','base-event1411-notice','Событие экспедиции ждёт решения'));}const dig=x.excavation1564;if(dig){if(dig.invalid)card.append(make('small','base-event1411-notice','Раскопки: проверь сохранение'));else if(dig.end){const timer=make('small','base-muted1384');timer.dataset.baseEnd1396=String(dig.end);timer.dataset.baseName1396=dig.name;timer.dataset.baseReady1414='результат готов · Исследования';card.append(timer);}else card.append(make('small','base-muted1384','Археолог свободен'));}if(x.eventPending1411)card.append(make('small','base-event1411-notice','Событие ждёт решения · Исследования'));list.append(card);}host.append(list);tickBaseJobs1396(host);if(!staff)host.append(make('p','base-muted1384','Персонал доступен после постройки первой базы.'));
  }
  function tickBaseJobs1396(host){if(!host)return;for(const el of host.querySelectorAll('[data-base-end1396]')){const sec=Math.max(0,Math.ceil((+el.dataset.baseEnd1396-Date.now())/1000)),time=Math.floor(sec/3600)+':'+String(Math.floor(sec/60)%60).padStart(2,'0')+':'+String(sec%60).padStart(2,'0'),label=el.dataset.baseName1396+' · '+(sec?'осталось '+time:(el.dataset.baseReady1414||'готово · открой базу'));if(el.textContent!==label)el.textContent=label;}}
  function mountHomeShip1423(root,preview=false){
    const d=root.ownerDocument,host=d.createElement('div');host.className=preview?'wk-home-ship-preview1425':'wk-home-ship1423';host.hidden=true;host.setAttribute('aria-hidden','true');root.prepend(host);
    let key='',lastOwner='',lastAspect=0;
    function clear(){host.hidden=true;host.replaceChildren();key='';lastOwner='';lastAspect=0;}
    function sync(s,active,selected){
      if(global.WKMobileLite1512?.active()||!active||root.hidden||d.hidden||!s?.login||s.role==='guest'){clear();return;}
      if(lastOwner!==s.login){clear();lastOwner=s.login;}
      // Rounded aspect prevents repeated rendering from tiny viewport changes.
      const aspect=Math.max(.35,Math.min(3,Math.round(20*(root.clientWidth||global.innerWidth)/Math.max(1,root.clientHeight||global.innerHeight))/20));
      // v1516: desktop framing is part of the SVG scene, not a CSS transform of the backdrop.
      const desktop=root.id==='wkPanorama1300'||(preview&&!!root.closest('#wkPanoramaBg1302'));
      const frame1516=desktop?(global.innerWidth<=1100?'compact':'wide'):null;
      let a;try{a=global.__wkHomeShip1423?.(s.login,aspect,key,selected,frame1516);}catch(e){a=null;}
      if(!a){clear();return;}if(a.key===key&&host.firstElementChild){host.hidden=false;return;}
      if(typeof a.svg!=='string')return;
      const t=d.createElement('template');t.innerHTML=a.svg;const svg=t.content.firstElementChild;
      if(t.content.children.length!==1||svg?.namespaceURI!=='http://www.w3.org/2000/svg'||svg.localName!=='svg'){clear();return;}
      // v1480: preserve trusted inline SVG weather and motion layers for the home-ship preview.
      svg.querySelectorAll('script,foreignObject,iframe,object,embed,a').forEach(n=>n.remove());
      for(const n of [svg,...svg.querySelectorAll('*')])for(const attr of [...n.attributes]){
        if(/^on/i.test(attr.name))n.removeAttribute(attr.name);
        else if(/^(?:xlink:)?href$/i.test(attr.name)){const v=attr.value.trim(),im=n.localName==='image'||n.localName==='feImage';if(!v.startsWith('#')&&!(im&&/^(?:https?:\/\/|data:image\/|(?:\.\/)?assets\/webp\/)/i.test(v)))n.removeAttribute(attr.name);}
      }
      svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.removeAttribute('role');svg.removeAttribute('aria-label');svg.setAttribute('preserveAspectRatio',desktop?'xMidYMid slice':'xMidYMid meet');
      host.replaceChildren(svg);key=a.key;lastAspect=aspect;host.hidden=false;
    }
    return {sync,clear};
  }
  // v1437: in-dialog picker, no native select popup or extra modal.
  function shipAppearance1425(dialog,preview,session){
    const d=dialog.ownerDocument,old=dialog.querySelector('[data-home-ship1425]'),note=dialog.querySelector('[data-home-ship-note1425]'),panel=old.closest('.wk-home-ship-settings1425'),art=mountHomeShip1423(preview,true);
    const label=old.parentElement, heading=label.querySelector('b');
    const field=d.createElement('button'),list=d.createElement('div');
    field.type='button';field.className='wk-ship-choice1437';field.dataset.homeShip1425='';field.setAttribute('aria-expanded','false');field.setAttribute('aria-controls',dialog.id+'-ship-list1437');
    list.id=dialog.id+'-ship-list1437';list.className='wk-ship-list1437';list.hidden=true;list.setAttribute('role','group');list.setAttribute('aria-label','Доступные корабли');
    label.replaceWith(heading,field,list);
    let owner='',selection=null,dirty=false,available=false,opened=false,disabled=true,ships=[];
    function choices(){const s=session();if(!s?.login||s.role==='guest')return null;try{return global.__wkHomeShipChoices1425?.(s.login)||null;}catch(e){return null;}}
    const title=ship=>ship.name===ship.type?ship.name:ship.name+' · '+ship.type;
    function collapse(focus=false){list.hidden=true;field.setAttribute('aria-expanded','false');if(focus&&!field.disabled)field.focus({preventScroll:true});}
    function paintChoices(){const opts=[{id:null,name:'Без корабля — обычный фон'},...ships.map(x=>({id:x.id,name:title(x)}))];if(selection!==null&&!opts.some(x=>x.id===selection))opts.push({id:selection,name:'Сохранённый корабль (недоступен)',unavailable:true});
      const picked=opts.find(x=>x.id===selection);field.textContent=(picked?.name||'Выбрать корабль')+' ▾';field.setAttribute('aria-label','Корабль на заставке: '+(picked?.name||'Выбрать корабль'));
      list.replaceChildren();for(const item of opts){const b=d.createElement('button');b.type='button';b.textContent=item.name;b.dataset.shipChoice1437=item.id===null?'none':String(item.id);b.setAttribute('aria-pressed',String(item.id===selection));b.disabled=disabled||!available||!!item.unavailable;b.addEventListener('click',()=>{if(!opened||disabled||!available||session()?.login!==owner)return;selection=item.id;dirty=true;paintChoices();collapse(true);repaint();});list.append(b);}
      if(!available||!ships.length){const msg=d.createElement('small');msg.textContent=available?'Построй первый корабль, чтобы выбрать заставку.':'Данные флота загружаются. Нажми ещё раз, чтобы повторить проверку.';list.append(msg);}
    }
    function updateChoices(){const data=choices();if(!data){available=false;ships=[];return;}available=true;ships=Array.isArray(data.ships)?data.ships:[];if(!dirty)selection=data.selected??null;}
    function repaint(){if(!opened)return;const s=session();art.sync(s,selection!==null&&s?.login===owner,selection);note.textContent=selection!==null?'Используется фон и оформление этого корабля. Настройки обычного фона сохраняются отдельно.':available?'Обычный фон главного меню.':'Данные флота ещё не загружены. Нажми на выбор корабля повторно.';}
    function begin(){const s=session();owner=s?.login||'';opened=true;dirty=false;selection=null;panel.hidden=!owner||s?.role==='guest';collapse();updateChoices();paintChoices();repaint();}
    field.addEventListener('click',()=>{if(!opened||disabled||session()?.login!==owner)return;if(!list.hidden){collapse();return;}updateChoices();paintChoices();repaint();list.hidden=false;field.setAttribute('aria-expanded','true');});
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();collapse(true);}});
    function reset(){if(!opened)return;selection=null;dirty=true;collapse();paintChoices();repaint();}
    function commit(){if(!opened||!dirty)return;if(session()?.login!==owner)throw Error('Аккаунт изменился.');if(typeof global.__wkHomeShipSave1425!=='function')throw Error('Модуль флота не загружен.');global.__wkHomeShipSave1425(owner,selection);dirty=false;}
    function controls(value){disabled=!!value;field.disabled=disabled;if(disabled)collapse();for(const b of list.querySelectorAll('button'))b.disabled=disabled||!available||(b.dataset.shipChoice1437!=='none'&&!ships.some(x=>String(x.id)===b.dataset.shipChoice1437));}
    function close(){opened=false;dirty=false;owner='';collapse();art.clear();}
    return {begin,repaint,reset,commit,controls,close};
  }
  global.WKMobileHub1233=Object.freeze({routes,initial,reduce,direction,mount,legacy,icons,iconPath,backgrounds,defaultBackground,backgroundFor,harborBackgrounds1431,basesBackgrounds1432,packView1333,packHistory1333,progressRead1334,journey1334,dockFor1378,harborOverview1383,harborAction1383,readBases1384,paintBases1384,tickBaseJobs1396,sceneNotices1421,mountHomeShip1423,shipAppearance1425});
})(typeof window==='undefined'?globalThis:window);
