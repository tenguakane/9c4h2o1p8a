/* wk-static-js v1337: wk-mobile-hub1233 */
/* v1274: scoped touch listeners and directional gesture lock; navigation remains isolated. */
(function (global) {
  'use strict';
  const routes = Object.freeze(Object.fromEntries(Object.entries({
    bases:['Базы','scene'], home:['Главная','scene'], harbor:['Гавань','scene'],
    articles:['Статьи','screen'], story:['Сюжетные статьи','screen'], fruits:['Плоды','screen'], useful:['Полезное','screen'], rewards:['Награды','screen'],
    deck:['Колода','screen'], shop:['Магазин','screen'], friends:['Друзья','screen'], sell:['Продажа','screen'], recycle:['Переработка','screen'],
    voyages:['Плавания','screen'], harborTasks:['Задания Гавани','screen'], currentVoyages:['Текущие плавания','screen'],
    pack:['Набор карт','modal'], polls:['Опросы и экзамены','screen'], achievements:['Достижения','screen'], progress:['Прогресс','screen'], profile:['Профиль','screen'], settings:['Настройки','screen'], journal:['Журнал','modal']
  }).map(([key,[title,kind]])=>[key,Object.freeze({title,kind})])));
  const deckRoutes = new Set(['deck','shop','sell','recycle']);
  const sceneOrder1264 = Object.freeze(['bases','home','harbor']);
  const sceneRoutes = new Set(sceneOrder1264);
  const own = key => typeof key === 'string' && Object.prototype.hasOwnProperty.call(routes,key);
  const initial = () => ({scene:'home',screen:null,modal:null,trail:[]});
  function reduce(state, action) {
    if (!action || typeof action !== 'object') return state;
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
  const legacy=Object.freeze({articles:'switchTab:characters',story:'switchTab:story',fruits:'switchTab:fruits',useful:'switchTab:useful',rewards:'switchTab:rewards',deck:'wkOpenDeckTab / data-tx=tab data-t=me',shop:'data-tx=tab data-t=shop',friends:'existing feed/trade and friend deck views',sell:'shop / sell tab',recycle:'data-tx=tab data-t=craft',voyages:'wkOpenShipTab',journal:'#wkNoticeButton1187',pack:'#wkDkPack (existing opening flow)',polls:'#wkCabinPaneQuiz',profile:'#wkProf',progress:'#cabinPaneStoryline / progress dashboard'});
  const icons=Object.freeze({"articles": "assets/webp/mobile-hub/articles.webp", "pack": "assets/webp/mobile-hub/free-pack.webp", "achievements": "assets/webp/mobile-hub/achievements.webp", "progress": "assets/webp/mobile-hub/progress.webp", "deck": "assets/webp/mobile-hub/deck.webp", "voyages": "assets/webp/mobile-hub/voyages.webp", "polls": "assets/webp/mobile-hub/polls.webp", "settings": "assets/webp/mobile-hub/settings.webp", "journal": "assets/webp/mobile-hub/journal.webp", "harbor": "assets/webp/mobile-hub/harbor.webp", "harborTasks": "assets/webp/mobile-hub/harbor-tasks.webp", "currentVoyages": "assets/webp/mobile-hub/current-voyages.webp", "shop": "assets/webp/mobile-hub/shop.webp", "friends": "assets/webp/mobile-hub/friends.webp", "sell": "assets/webp/mobile-hub/sell.webp", "recycle": "assets/webp/mobile-hub/recycle.webp"});
  function iconPath(route) { return Object.prototype.hasOwnProperty.call(icons,route) ? icons[route] : null; }
  const backgrounds=Object.freeze([{"id": "sunny-harbor", "title": "Солнечная гавань", "path": "assets/webp/mobile-hub/backgrounds/sunny-harbor.webp", "free": true}, {"id": "straw-hat-deck", "title": "Палуба Мугивар", "path": "assets/webp/mobile-hub/backgrounds/straw-hat-deck.webp", "free": true}, {"id": "adventure-map", "title": "Карта приключений", "path": "assets/webp/mobile-hub/backgrounds/adventure-map.webp", "free": true}, {"id": "moonlit-sea", "title": "Ночное море", "path": "assets/webp/mobile-hub/backgrounds/moonlit-sea.webp", "free": true}, {"id": "captains-cabin", "title": "Каюта капитана", "path": "assets/webp/mobile-hub/backgrounds/captains-cabin.webp", "free": true}].map(item=>Object.freeze(item)));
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
  global.WKMobileHub1233=Object.freeze({routes,initial,reduce,direction,mount,legacy,icons,iconPath,backgrounds,defaultBackground,backgroundFor,packView1333,packHistory1333,progressRead1334,journey1334});
})(typeof window==='undefined'?globalThis:window);
