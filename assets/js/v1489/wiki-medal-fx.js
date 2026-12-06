/* wk-static-js v1489: medal effects, scoped observers; settings format preserved from v1121. */
(function () {
  'use strict';
  var KEY='onePieceWikiMedalArtV1', STORAGE_KEY='onePieceWikiLocalContentV1';
  var LIST=[
    {v:'shine',n:'Блик по металлу',d:'светлая полоса бежит по медали (по её форме)'},
    {v:'holo',n:'Голографическая',d:'радужная фольга только на металле'},
    {v:'coin',n:'Толщина монеты',d:'при наклоне видно ребро'},
    {v:'aura',n:'Ореол',d:'мягкое свечение вокруг контура'},
    {v:'pearl',n:'Перламутр',d:'оттенок переливается при наклоне'},
    {v:'rays',n:'Лучи',d:'вращающиеся лучи позади'},
    {v:'spark',n:'Искры',d:'мерцающие звёздочки по краям'}
  ];
  var stats={passes:0,mapReads:0,decorations:0,skipped:0,editorPasses:0};
  function readMap(){stats.mapReads++;try{var v=JSON.parse(localStorage.getItem(KEY)||'{}');return v&&typeof v==='object'?v:{};}catch(e){return {};}}
  function writeMap(map){
    try{localStorage.setItem(KEY,JSON.stringify(map));}catch(e){}
    try{var raw=localStorage.getItem(STORAGE_KEY);if(raw){var d=JSON.parse(raw);d.medalArt=map;d.updatedAt=new Date().toISOString();localStorage.setItem(STORAGE_KEY,JSON.stringify(d));}}catch(e){}
  }
  function fxFor(key,m){m=m||readMap();var own=m['fx:'+key];return own!=null?String(own):String(m['fx:*']||'');}
  function hasOwn(key,m){m=m||readMap();return m['fx:'+key]!=null||m['tfx:'+key]!=null;}
  function tfxFor(key,m){m=m||readMap();var v=m['tfx:'+key];if(v==null||v==='')v=m['tfx:*']||'';return v==='none'?'':String(v);}
  function setFx(key,list){var m=readMap();if(list===null)delete m['fx:'+key];else m['fx:'+key]=list.join(' ');writeMap(m);}
  function filterFor(set,base){
    var f=[];if(base&&base!=='none')f.push(base);
    if(set.indexOf('pearl')>=0)f.push('hue-rotate(calc(var(--ry-n, 0) * 40deg + var(--rx-n, 0) * 25deg)) saturate(1.25)');
    if(set.indexOf('coin')>=0)f.push('drop-shadow(calc(var(--ry-n, 0) * -2px) calc(var(--rx-n, 0) * 2px) 0 rgba(70,50,15,.95))','drop-shadow(calc(var(--ry-n, 0) * -2px) calc(var(--rx-n, 0) * 2px) 0 rgba(40,28,8,.95))');
    if(set.indexOf('aura')>=0)f.push('drop-shadow(0 0 6px rgba(255,226,150,.85))','drop-shadow(0 0 14px rgba(255,200,90,.45))');return f.join(' ');
  }
  function placeMask(holder,img,span){
    if(img.offsetWidth){var x=0,y=0,e=img;while(e&&e!==holder){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent;}if(e===holder){span.style.left=x+'px';span.style.top=y+'px';span.style.width=img.offsetWidth+'px';span.style.height=img.offsetHeight+'px';return;}}
    var hr=holder.getBoundingClientRect(),ir=img.getBoundingClientRect();if(!ir.width)return;
    span.style.left=(ir.left-hr.left)+'px';span.style.top=(ir.top-hr.top)+'px';span.style.width=ir.width+'px';span.style.height=ir.height+'px';
  }
  var ro=window.ResizeObserver?new ResizeObserver(function(ents){ents.forEach(function(en){var im=en.target,h=im.closest('[data-mfx]');if(h)h.querySelectorAll(':scope > .wk-mfx-mask').forEach(function(m){placeMask(h,im,m);});});}):null;
  var observed=new Set();
  function release(img){if(!img||!observed.delete(img))return;if(ro)ro.unobserve(img);img.__wkRO=0;}
  function observe(img){if(ro&&!observed.has(img)){observed.add(img);img.__wkRO=1;ro.observe(img);}}
  function prune(){observed.forEach(function(img){if(!img.isConnected||!img.closest('[data-mfx]')||!img.getClientRects().length)release(img);});}
  function hashDelay(k){var x=0;String(k||'').split('').forEach(function(c){x=(x*31+c.charCodeAt(0))>>>0;});return (x%7000)/1000;}
  function clear(holder,img){release(img);holder.removeAttribute('data-mfx');img.style.removeProperty('filter');holder.querySelectorAll(':scope > .wk-mfx-mask, :scope > .wk-mfx-rays, :scope > .wk-mfx-spark').forEach(function(n){n.remove();});}
  function decorate(holder,img,key,map){
    var fx=fxFor(key,map).split(/\s+/).filter(Boolean),src=img.currentSrc||img.getAttribute('src')||'',sig=fx.join(' ')+'|'+src;
    if(!src){stats.skipped++;return;}
    if(holder.__wkMfx===sig){if(fx.length)observe(img);stats.skipped++;return;}
    holder.__wkMfx=sig;stats.decorations++;
    if(!fx.length){if(holder.hasAttribute('data-mfx'))clear(holder,img);return;}
    if(img.__wkBaseFilter===undefined){img.style.removeProperty('filter');img.__wkBaseFilter=getComputedStyle(img).filter;}
    holder.setAttribute('data-mfx',fx.join(' '));holder.style.setProperty('--mfx-delay',hashDelay(key).toFixed(2)+'s');observe(img);
    if(!img.complete&&!img.__wkFxLoad1354){img.__wkFxLoad1354=1;var ready=function(){img.__wkFxLoad1354=0;img.removeEventListener('load',ready);img.removeEventListener('error',ready);holder.__wkMfx='';schedule();};img.addEventListener('load',ready);img.addEventListener('error',ready);}
    var f=filterFor(fx,img.__wkBaseFilter);if(f)img.style.setProperty('filter',f,'important');else img.style.removeProperty('filter');
    function ensure(cls){var n=holder.querySelector(':scope > .'+cls.split(' ').join('.'));if(!n){n=document.createElement('span');n.className=cls;n.setAttribute('aria-hidden','true');holder.appendChild(n);}return n;}
    ['shine','holo'].forEach(function(k){var m=ensure('wk-mfx-mask '+k),u='url("'+src.replace(/"/g,'%22')+'")';m.style.webkitMaskImage=u;m.style.maskImage=u;placeMask(holder,img,m);});
    ensure('wk-mfx-rays');ensure('wk-mfx-spark a');ensure('wk-mfx-spark b');
    try{var c=getComputedStyle(holder).getPropertyValue('--achievement-color').trim();if(c)holder.style.setProperty('--mfx-c',c);}catch(e){}
  }
  var board=document.getElementById('achievementSections'),pane=document.getElementById('cabinPaneArcStats'),cabin=document.getElementById('favoritesSection'),iv=document.getElementById('imageViewer');
  var lastMedal={key:'',src:'',t:0};
  document.addEventListener('click',function(e){var m=e.target&&e.target.closest&&e.target.closest('.achievement-medal[data-medal-art-key]');if(m){var im=m.querySelector('img');lastMedal={key:m.getAttribute('data-medal-art-key'),src:im?(im.currentSrc||im.src):'',t:Date.now()};}},true);
  function keyBySrc(src){if(lastMedal.key&&lastMedal.src===src)return lastMedal.key;try{var m=window.__wikiAchievementMedalArt||{};return Object.keys(m).find(function(k){return k.indexOf('fx:')!==0&&m[k]===src;})||'';}catch(e){return '';}}
  function visible(){return !document.hidden&&pane&&!pane.hidden&&pane.getClientRects().length>0;}
  function run(){
    pend=0;var shown=visible(),w=document.querySelector('#imageViewer .wk-tilt.is-medal'),vi=document.getElementById('imageViewerImage'),viewer=iv&&iv.classList.contains('active')&&w&&vi;
    if(!shown&&!viewer){if(w&&vi&&w.hasAttribute('data-mfx')){w.__wkMfx='';clear(w,vi);}prune();return;}
    stats.passes++;var map=readMap();
    if(shown&&board)board.querySelectorAll('.achievement-card').forEach(function(card){
      var h=card.querySelector('.achievement-medal[data-medal-art-key]'),t=card.querySelector('.achievement-title'),earned=card.classList.contains('is-earned'),key=h&&h.getAttribute('data-medal-art-key'),v=earned&&key?tfxFor(key,map):'';
      if(t){if(v){if(t.getAttribute('data-tfx')!==v)t.setAttribute('data-tfx',v);}else if(t.hasAttribute('data-tfx'))t.removeAttribute('data-tfx');}
      var img=h&&h.querySelector('img');if(!img)return;if(earned)decorate(h,img,key,map);else if(h.hasAttribute('data-mfx')){h.__wkMfx='';clear(h,img);}
    });
    if(viewer){var k=keyBySrc(vi.getAttribute('src'));if(k)decorate(w,vi,k,map);else if(w.hasAttribute('data-mfx')){w.__wkMfx='';clear(w,vi);}}
    else if(w&&vi&&w.hasAttribute('data-mfx')){w.__wkMfx='';clear(w,vi);}
    prune();
  }
  var pend=0,runAt=0;
  function schedule(){if(pend)return;var g=Date.now()-runAt,go=function(){runAt=Date.now();run();};pend=g>=500?requestAnimationFrame(go):setTimeout(go,500-g);}
  function relevant(ms,root){return ms.some(function(m){if(m.type==='attributes')return m.attributeName==='src'&&m.target.tagName==='IMG';if(m.target===root)return true;return Array.from(m.addedNodes).concat(Array.from(m.removedNodes)).some(function(n){return n.nodeType===1&&(n.matches('.achievement-card,.achievement-medal,.wk-tilt,img')||n.querySelector('.achievement-card,.achievement-medal,.wk-tilt,img'));});});}
  if(board)new MutationObserver(function(ms){if(relevant(ms,board))schedule();}).observe(board,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});
  if(iv)new MutationObserver(function(ms){if(ms.some(function(m){return m.target===iv&&m.attributeName==='class';})||relevant(ms,iv))schedule();}).observe(iv,{childList:true,subtree:true,attributes:true,attributeFilter:['src','class']});
  var vis=new MutationObserver(schedule),opts={attributes:true,attributeFilter:['hidden','style','class']};if(pane)vis.observe(pane,opts);if(cabin)vis.observe(cabin,opts);
  function invalidate(){document.querySelectorAll('[data-mfx],.achievement-medal').forEach(function(h){h.__wkMfx='';});schedule();}
  document.addEventListener('wiki:custom-achievements-updated',invalidate);
  window.addEventListener('wk-achievements-rendered1354',schedule);
  window.addEventListener('wiki:cloud-ready',schedule);
  window.addEventListener('storage',function(e){if(!e.key||e.key===KEY)schedule();});
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('resize',function(){if(!ro)invalidate();else schedule();});
  window.__wkAchievementFxPerf1354=function(){return Object.assign({},stats,{observed:observed.size,pending:!!pend});};
  setTimeout(schedule,800);
  /* Editor: same storage keys, effect names, reset and global/per-medal controls. */
  function popover(anchor,key,title){
    var old=document.querySelector('.wk-mfx-pop');if(old){var same=old.parentNode===anchor;old.remove();if(same)return;}
    var m0=readMap(),cur=(key==='*'?String(m0['fx:*']||''):fxFor(key,m0)).split(/\s+/).filter(Boolean),pop=document.createElement('div');pop.className='wk-mfx-pop';
    var TL=window.__wikiTextFxList||[],tcur=String(m0['tfx:'+key]||'');
    var tsel='<label class="wk-mfx-tfx"><span>🔤 Эффект заголовка</span><select data-tfx-sel>'+(key==='*'?'':'<option value="">Как у всех'+(m0['tfx:*']?' — '+((TL.find(function(x){return x.v===m0['tfx:*'];})||{}).n||''):'')+'</option>')+TL.map(function(x){return '<option value="'+x.v+'"'+(tcur===x.v||(!tcur&&key==='*'&&x.v==='none')?' selected':'')+'>'+x.n+'</option>';}).join('')+'</select></label>';
    pop.innerHTML='<b>'+(title||'Эффекты медали')+'</b>'+LIST.map(function(x){return '<label><input type="checkbox" value="'+x.v+'"'+(cur.indexOf(x.v)>=0?' checked':'')+'><span>'+x.n+'<small>'+x.d+'</small></span></label>';}).join('')+tsel+'<div class="row"><button type="button" class="primary" data-a="save">Сохранить</button>'+(key!=='*'&&hasOwn(key,m0)?'<button type="button" data-a="reset" title="Взять эффекты «для всех медалей»">↩ Как у всех</button>':'')+'<button type="button" data-a="close">Отмена</button></div>';
    anchor.appendChild(pop);
    pop.addEventListener('click',function(e){e.stopPropagation();var b=e.target.closest('[data-a]');if(!b)return;var a=b.getAttribute('data-a');
      if(a==='save'){var list=[].slice.call(pop.querySelectorAll('input:checked')).map(function(i){return i.value;});if(key==='*'){var m=readMap();m['fx:*']=list.join(' ');writeMap(m);}else setFx(key,list);var ts=pop.querySelector('[data-tfx-sel]'),tv=ts?ts.value:'',m2=readMap();if(key==='*'&&tv==='none')tv='';if(tv)m2['tfx:'+key]=tv;else delete m2['tfx:'+key];writeMap(m2);}
      if(a==='reset'){setFx(key,null);var m3=readMap();delete m3['tfx:'+key];writeMap(m3);}
      pop.remove();markEditor(true);invalidate();
    });
  }
  function names(list){return list.split(/\s+/).filter(Boolean).map(function(v){return (LIST.find(function(x){return x.v===v;})||{}).n||v;}).join(', ')||'без эффектов';}
  function markEditor(force){var root=document.getElementById('wikiEditorAchievements');if(!root)return;stats.editorPasses++;var map=readMap();
    root.querySelectorAll('.wiki-editor-wanted-item[data-medal-art-key]').forEach(function(it){var key=it.getAttribute('data-medal-art-key');if(!it.querySelector('.wk-mfx-btn')){var btn=document.createElement('button');btn.type='button';btn.className='wk-mfx-btn';btn.textContent='✨';btn.title='Эффекты медали';btn.addEventListener('click',function(e){e.stopPropagation();popover(it,key,'Эффекты: '+((it.querySelector('strong')||{}).textContent||'медаль'));});it.appendChild(btn);}it.classList.toggle('has-mfx',hasOwn(key,map));var b=it.querySelector('.wk-mfx-btn');if(b){var tn=tfxFor(key,map);b.title='Эффекты медали: '+names(fxFor(key,map))+(tn?' · заголовок: '+((window.__wikiTextFxList||[]).find(function(x){return x.v===tn;})||{}).n:'')+(hasOwn(key,map)?'':' (как у всех)');}});
    var first=root.querySelector('.wiki-editor-wanted-presets');if(first&&!root.querySelector('.wk-mfx-default')){var box=document.createElement('div');box.className='wk-mfx-default';first.parentNode.insertBefore(box,first);}var d=root.querySelector('.wk-mfx-default');if(d){var dt=tfxFor('*',map),dtn=dt?((window.__wikiTextFxList||[]).find(function(x){return x.v===dt;})||{}).n:'обычный';d.innerHTML='<span>✨ Эффекты для всех полученных медалей: <b>'+names(String(map['fx:*']||''))+'</b>, заголовок — <b>'+dtn+'</b>. У отдельной медали можно поставить свои — кнопка ✨ на ней.</span><button type="button" class="wiki-editor-btn">Выбрать</button>';d.querySelector('button').addEventListener('click',function(e){e.stopPropagation();popover(d,'*','Эффекты для всех медалей');});}
  }
  var pend2=0;
  function editorSchedule(){if(!pend2)pend2=requestAnimationFrame(function(){pend2=0;var r=document.getElementById('wikiEditorAchievements');if(r&&r.querySelector('.wiki-editor-wanted-item[data-medal-art-key]:not(:has(.wk-mfx-btn))'))markEditor();});}
  new MutationObserver(function(ms){if(ms.some(function(m){return Array.from(m.addedNodes).some(function(n){return n.nodeType===1&&(n.matches('#wikiEditorAchievements,.wiki-editor-wanted-item[data-medal-art-key]')||n.querySelector('#wikiEditorAchievements,.wiki-editor-wanted-item[data-medal-art-key]'));});}))editorSchedule();}).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('click',function(e){var p=document.querySelector('.wk-mfx-pop');if(p&&!p.contains(e.target)&&!e.target.closest('.wk-mfx-btn, .wk-mfx-default button'))p.remove();});
  editorSchedule();
})();
