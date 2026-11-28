/* wk-static-js v1115: cabin-storyline-vertical-timeline */

(function(){
  'use strict';
  if(window.__wikiCabinStorylineVerticalV3) return;
  window.__wikiCabinStorylineVerticalV3 = true;
  const section=document.getElementById('favoritesSection');
  if(!section)return;
  const nav=section.querySelector('.cabin-subnav');
  const progressTab=document.getElementById('cabinTabProgress');
  const progressPane=document.getElementById('cabinPaneProgress');
  if(!nav||!progressTab||!progressPane)return;

  let tab=document.getElementById('cabinTabStoryline');
  if(!tab){
    tab=document.createElement('button');tab.type='button';tab.className='cabin-subtab';tab.id='cabinTabStoryline';
    tab.dataset.cabinTab='storyline';tab.setAttribute('role','tab');tab.setAttribute('aria-controls','cabinPaneStoryline');
    tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
    tab.innerHTML='<span class="cabin-subtab-icon" aria-hidden="true">🧭</span><span>Прогресс</span>';
    progressTab.insertAdjacentElement('afterend',tab);
  } else { const label=tab.querySelector(':scope > span:not(.cabin-subtab-icon):not(.cabin-subtab-count)');if(label)label.textContent='Прогресс'; }
  let pane=document.getElementById('cabinPaneStoryline');
  if(!pane){
    pane=document.createElement('section');pane.className='cabin-tab-panel cabin-storyline-panel';pane.id='cabinPaneStoryline';
    pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby','cabinTabStoryline');pane.hidden=true;
    pane.innerHTML='<div class="cabin-panel-head"><div><h2>Прогресс</h2><p>Две дорожки показывают продвижение по манге и аниме; длина сегмента зависит от объёма арки. Фильмы отмечаются просмотренными в редакторе соответствующей статьи.</p></div><span class="cabin-panel-kicker">STORY PROGRESS</span></div>'+ 
      '<div class="cabin-storyline-overview" id="cabinStorylineOverview" aria-label="Общий прогресс манги, аниме и полнометражных фильмов"></div>'+ 
      '<div class="cabin-storyline-legend"><span><i class="legend-manga"></i> Манга</span><span><i class="legend-anime"></i> Аниме</span><span><i class="legend-unseen"></i> Впереди</span><span><i class="legend-filler"></i> Филлер</span></div>'+ 
      '<div class="cabin-storyline-options"><label class="cabin-storyline-hide-covers" for="cabinStorylineHideCovers"><input type="checkbox" id="cabinStorylineHideCovers"><span class="cabin-storyline-toggle-track" aria-hidden="true"><span></span></span><span>Не отображать обложки</span></label></div>'+ 
      '<div class="cabin-storyline-mount" id="cabinStorylineMount" aria-live="polite"></div>';
    const arcStatsPane=document.getElementById('cabinPaneArcStats');
    if(arcStatsPane&&arcStatsPane.parentNode===progressPane.parentNode)progressPane.parentNode.insertBefore(pane,arcStatsPane);
    else progressPane.insertAdjacentElement('afterend',pane);
  }

  const HIDE_COVERS_KEY='onePieceWikiHideCoverStoriesV1';
  function hideCoverStories(){try{return localStorage.getItem(HIDE_COVERS_KEY)==='1';}catch(e){return false;}}
  function saveHideCoverStories(hidden){try{localStorage.setItem(HIDE_COVERS_KEY,hidden?'1':'0');}catch(e){}}
  if(!pane.querySelector('#cabinStorylineHideCovers')){
    const legend=pane.querySelector('.cabin-storyline-legend');
    if(legend){const options=document.createElement('div');options.className='cabin-storyline-options';options.innerHTML='<label class="cabin-storyline-hide-covers" for="cabinStorylineHideCovers"><input type="checkbox" id="cabinStorylineHideCovers"><span class="cabin-storyline-toggle-track" aria-hidden="true"><span></span></span><span>Не отображать обложки</span></label>';legend.insertAdjacentElement('afterend',options);}
  }
  const hideCoversToggle=pane.querySelector('#cabinStorylineHideCovers');
  if(hideCoversToggle){hideCoversToggle.checked=hideCoverStories();hideCoversToggle.addEventListener('change',()=>{saveHideCoverStories(hideCoversToggle.checked);render();});}
  function records(){try{if(typeof storyArcs!=='undefined'&&Array.isArray(storyArcs))return storyArcs;}catch(e){}return Array.isArray(window.storyArcs)?window.storyArcs:[];}
  function safeProgress(track){
    const key=track==='manga'?'chapter':'episode';
    try{if(typeof storyOngoingProgressValue==='function'){const n=Number(storyOngoingProgressValue(key));if(Number.isFinite(n)&&n>0)return Math.floor(n);}}catch(e){}
    try{const live=window.__wikiSpoilerProgress;const n=Number(live&&(track==='manga'?live.chapter:live.episode));if(Number.isFinite(n)&&n>0)return Math.floor(n);}catch(e){}
    try{const saved=JSON.parse(localStorage.getItem('onePieceWikiSpoilerProgressV1')||'{}');const n=Number(track==='manga'?saved.chapter:saved.episode);if(Number.isFinite(n)&&n>0)return Math.floor(n);}catch(e){}
    try{const backup=window.__wikiBackupRO?window.__wikiBackupRO():{};const n=Number(backup.spoilerProgress&&(track==='manga'?backup.spoilerProgress.chapter:backup.spoilerProgress.episode));if(Number.isFinite(n)&&n>0)return Math.floor(n);}catch(e){}
    return 0;
  }
  function value(record,key){try{if(typeof rawValue==='function')return rawValue(record,key);}catch(e){}return record&&record[key]!=null?record[key]:'';}
  function esc(text){if(typeof escapeHTML==='function')return escapeHTML(String(text??''));return String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function truthy(v){return v===true||v===1||v==='1'||String(v).toLowerCase()==='true';}
  function sagaName(record){return String(value(record,'saga')||'Без саги').trim()||'Без саги';}
  function isMovie(record){return truthy(value(record,'movie'))||sagaName(record).toLocaleLowerCase('ru-RU')==='полнометражные фильмы';}
  function isFiller(record){return truthy(value(record,'filler'))||/\(филлер\)/i.test(String(value(record,'name')||''));}
  function isCover(record){const saga=sagaName(record).toLocaleLowerCase('ru-RU').replace(/ё/g,'е');return saga==='обложки'||saga==='сага обложек'||saga==='сага обложки'||/обложк/.test(saga);}
  function range(raw){let list=[];try{if(typeof parseStoryRangeSegments==='function')list=parseStoryRangeSegments(raw)||[];}catch(e){}if(!list.length)list=[...String(raw??'').split('(')[0].matchAll(/(\d+)\s*(?:[-–—]\s*(\d+))?/g)].map(m=>({start:Number(m[1]),end:m[2]===undefined?Number(m[1]):Number(m[2])}));return list.map(p=>({start:Number(p.start),end:Number(p.end)})).filter(p=>Number.isFinite(p.start)&&Number.isFinite(p.end)&&p.start>0&&p.end>0).map(p=>({start:Math.min(p.start,p.end),end:Math.max(p.start,p.end)})).sort((a,b)=>a.start-b.start||a.end-b.end);}
  function trackRange(record,track){if(track!=='manga'&&String(value(record,'saga')||'').trim().toLowerCase()==='обложки')return [];return range(value(record,track==='manga'?'chapters':'episodes'));}
  function totalUnits(parts){return parts.reduce((sum,p)=>sum+p.end-p.start+1,0);}
  function displayRange(parts){return parts.map(p=>p.start===p.end?String(p.start):p.start+'–'+p.end).join(', ');}
  function mergeRanges(parts){const sorted=parts.slice().sort((a,b)=>a.start-b.start||a.end-b.end),out=[];for(const p of sorted){const last=out[out.length-1];if(last&&p.start<=last.end+1)last.end=Math.max(last.end,p.end);else out.push({start:p.start,end:p.end});}return out;}
  function countLabel(n,unit){const forms=unit==='глав'?['глава','главы','глав']:['эпизод','эпизода','эпизодов'];const mod10=n%10,mod100=n%100;const form=mod10===1&&mod100!==11?forms[0]:mod10>=2&&mod10<=4&&(mod100<12||mod100>14)?forms[1]:forms[2];return n+' '+form;}
  function accentColors(){
    let saved={};try{saved=JSON.parse(localStorage.getItem('onePieceWikiAccentSettingsV1')||'{}');}catch(e){}
    try{const backup=window.__wikiBackupRO?window.__wikiBackupRO():{};saved={...(backup.accentSettings||{}),...saved};}catch(e){}
    const active=window.__wikiActiveAccentSettings||{};saved={...saved,...active};
    const pick=(key,fallback)=>/^#[\da-f]{6}$/i.test(String(saved[key]||''))?String(saved[key]).toLowerCase():fallback;
    const colors={manga:pick('progress::Манга','#efc66b'),anime:pick('progress::Аниме','#60d9ff'),movie:pick('saga::Полнометражные фильмы','#a5ed7a')};
    try{document.documentElement.style.setProperty('--wiki-progress-manga',colors.manga);document.documentElement.style.setProperty('--wiki-progress-anime',colors.anime);}catch(e){}
    return colors;
  }
  function watchedFilms(){
    try{const raw=localStorage.getItem('onePieceWikiFilmProgressV1');if(raw!==null){const parsed=JSON.parse(raw);if(Array.isArray(parsed))return new Set(parsed.map(String));}}catch(e){}
    try{if(Array.isArray(window.__wikiFilmProgress))return new Set(window.__wikiFilmProgress.map(String));}catch(e){}
    try{const backup=window.__wikiBackupRO?window.__wikiBackupRO():{};return new Set(Array.isArray(backup.filmProgress)?backup.filmProgress.map(String):[]);}catch(e){}
    return new Set();
  }
  function trackState(record,track,now){
    if(window.__wikiIsArcSkipped&&record&&window.__wikiIsArcSkipped(record.id,track)){const sp=trackRange(record,track);return {known:!!sp.length,parts:sp,total:totalUnits(sp),passed:0,percent:0,complete:false,inside:false,skipped:true};}
    const parts=trackRange(record,track);if(!parts.length)return {known:false,parts,total:0,passed:0,percent:0,complete:false,inside:false};
    const total=totalUnits(parts);let passed=0;for(const p of parts)passed+=Math.max(0,Math.min(now,p.end)-p.start+1);
    passed=Math.min(total,passed);const pct=total?Math.max(0,Math.min(100,passed/total*100)):0;
    return {known:true,parts,total,passed,percent:pct,complete:now>0&&now>=parts[parts.length-1].end,inside:now>0&&parts.some(p=>now>=p.start&&now<=p.end)};
  }
  function overallPercent(all,track,now){
    let eligible=all.filter(r=>!isMovie(r)&&trackRange(r,track).length);
    if(track==='manga')eligible=eligible.filter(r=>!isFiller(r)&&!isCover(r));
    const ranges=mergeRanges(eligible.flatMap(r=>trackRange(r,track)));const total=totalUnits(ranges);if(!total||!now)return {percent:0,covered:0,total};
    let covered=0;for(const p of ranges)covered+=Math.max(0,Math.min(now,p.end)-p.start+1);
    covered=Math.min(total,covered);return {percent:Math.round(covered/total*100),covered,total};
  }
  function ring(title,icon,percent,sub,color,hasProgress=true){
    const visual=hasProgress?percent+'%':'—';
    const aria=hasProgress?percent+'%':'Прогресс не указан';
    const pct=hasProgress?Math.max(0,Math.min(100,percent)):0,C=2*Math.PI*42,offset=(C*(1-pct/100)).toFixed(2);
    const number=hasProgress?'<span class="cabin-ring-value">'+pct+'<small>%</small></span>':'<span class="cabin-ring-value is-empty">—</span>';
    return '<div class="cabin-progress-ring-card'+(hasProgress?'':' is-empty')+(pct>=100?' is-done':'')+'" style="--ring-color:'+color+';--ring-progress:'+pct+'%"><div class="cabin-progress-ring" role="img" aria-label="'+esc(title)+': '+esc(aria)+'"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="cabin-ring-track" cx="50" cy="50" r="42"></circle><circle class="cabin-ring-bar" cx="50" cy="50" r="42" stroke-dasharray="'+C.toFixed(2)+'" stroke-dashoffset="'+offset+'"></circle></svg>'+number+'</div><div class="cabin-progress-ring-copy"><div class="cabin-progress-ring-title"><span aria-hidden="true">'+icon+'</span> '+esc(title)+'</div><div class="cabin-progress-ring-sub">'+esc(sub)+'</div><div class="cabin-progress-ring-meter" aria-hidden="true"><i style="width:'+pct+'%"></i></div></div></div>';
  }
  function renderOverview(all){
    const host=document.getElementById('cabinStorylineOverview');if(!host)return;
    const mc=safeProgress('manga'),ac=safeProgress('anime'),m=overallPercent(all,'manga',mc),a=overallPercent(all,'anime',ac);
    const films=all.filter(isMovie),seen=watchedFilms(),done=films.filter(r=>seen.has(String(value(r,'id')||''))).length;
    const filmPct=films.length?Math.round(done/films.length*100):0,c=accentColors();
    host.innerHTML=ring('Манга','▤',m.percent,mc?countLabel(m.covered,'глав')+' из '+countLabel(m.total,'глав'): 'Прогресс не указан',c.manga,mc>0)+
      ring('Аниме','▶',a.percent,ac?countLabel(a.covered,'эпизодов')+' из '+countLabel(a.total,'эпизодов'):'Прогресс не указан',c.anime,ac>0)+
      ring('Фильмы','🎬',filmPct,done+' из '+films.length+' просмотрено',c.movie,films.length>0);
  }
  function arcPosition(record){
    if(isCover(record)&&String(value(record,'id')||'')==='arc_prikl_baggi')return 44.5;
    const episodes=trackRange(record,'anime');if(episodes.length)return episodes[0].start;
    const chapters=trackRange(record,'manga');return chapters.length?10000+chapters[0].start:Number.POSITIVE_INFINITY;
  }
  function arcHeight(record){const ch=isFiller(record)||isCover(record)?0:totalUnits(trackRange(record,'manga'));const ep=totalUnits(trackRange(record,'anime'));const units=Math.max(ep,ch/2.2);return Math.round(Math.max(92,Math.min(430,84+units*2.35)));}
  function nodeButton(id,name,accent,complete){return '<button type="button" class="cabin-timeline-node" style="--node-accent:'+accent+'" data-storyline-open="'+esc(id)+'" aria-label="Открыть статью: '+esc(name)+'" title="Открыть статью: '+esc(name)+'"><span aria-hidden="true"></span></button>';}
  function laneMarkup(track,state,record,colors){
    const color=colors[track];const dashed=isFiller(record);
    const showCurrent=state.inside&&!state.complete&&state.percent>0;
    return '<div class="cabin-timeline-lane lane-'+track+(dashed?' is-dashed':'')+'" style="--lane-color:'+color+';--lane-progress:'+state.percent.toFixed(2)+'%" aria-label="'+(track==='anime'?'Аниме':'Манга')+': '+Math.round(state.percent)+'%"><span class="cabin-timeline-lane-base"></span><span class="cabin-timeline-lane-fill"></span>'+(showCurrent?'<i class="cabin-timeline-current-point"></i>':'')+'</div>';
  }
  function sideMarkup(track,state,record){
    const isManga=track==='manga',n=state.total,unit=isManga?'глав':'эпизодов';
    const label=isManga?'Манга':'Аниме';
    if(!state.known){
      const note=isManga&&isFiller(record)?'В манге отсутствует':isManga&&isCover(record)?'Побочная история':'Диапазон не указан';
      return '<div class="cabin-timeline-meta cabin-timeline-meta-'+track+' is-unavailable"><div class="cabin-meta-top"><b>'+label+'</b><strong>—</strong></div><span>'+note+'</span></div>';
    }
    if(state.skipped){return '<div class="cabin-timeline-meta cabin-timeline-meta-'+track+' is-skipped" title="Отмечено как '+(isManga?'непрочитанное':'непросмотренное')+'"><div class="cabin-meta-top"><b>'+label+'</b><strong>⊘</strong></div><i class="cabin-meta-bar" aria-hidden="true"><i></i></i><span>'+(isManga?'не читал(а)':'не смотрел(а)')+'</span></div>';}
    const pct=Math.round(state.percent);
    return '<div class="cabin-timeline-meta cabin-timeline-meta-'+track+(state.complete?' is-complete':'')+(pct>0&&!state.complete?' is-active':'')+'" style="--meta-progress:'+state.percent.toFixed(2)+'%" title="'+(isManga?'Главы ':'Эпизоды ')+esc(displayRange(state.parts))+'"><div class="cabin-meta-top"><b>'+label+'</b><strong>'+(state.complete?'✓ ':'')+pct+'%</strong></div><i class="cabin-meta-bar" aria-hidden="true"><i></i></i><span>'+countLabel(n,unit)+'</span></div>';
  }
  function openArc(id){if(!id)return;if(typeof window.openArticleByType==='function')window.openArticleByType('story',id,'favorites');else if(typeof window.openStoryArticle==='function')window.openStoryArticle(id,'favorites');}
  function render(){return window.__wkLazy?window.__wkLazy('cabinPaneStoryline',renderNow):renderNow();}
  function renderNow(){
    const mount=document.getElementById('cabinStorylineMount');if(!mount)return;
    const colors=accentColors();
    const sourceRecords=records().filter(record=>{try{return !(window.__wikiIsSpoilerActive?window.__wikiIsSpoilerActive(record,'story'):record.__wikiSpoiler);}catch(e){return true;}});
    const all=sourceRecords.filter(record=>!isMovie(record)).filter(record=>!hideCoverStories()||!isCover(record)).filter(record=>!isCover(record)||trackRange(record,'anime').length>0)
      .sort((a,b)=>{const pa=arcPosition(a),pb=arcPosition(b);if(pa!==pb)return pa-pb;const ca=trackRange(a,'manga'),cb=trackRange(b,'manga');return (ca[0]?.start||Infinity)-(cb[0]?.start||Infinity)||String(value(a,'name')||'').localeCompare(String(value(b,'name')||''),'ru');});
    renderOverview(sourceRecords);
    if(!all.length){mount.innerHTML='<div class="cabin-storyline-empty">Не удалось найти арки сюжета для отображения.</div>';return;}
    const mangaNow=safeProgress('manga'),animeNow=safeProgress('anime'),c=accentColors();
    let previousSaga='',lastMangaDone=null,lastAnimeDone=null,lastDashed=false,firstRow=true;
    const sagaStats={};
    all.forEach(record=>{if(isCover(record))return;const saga=sagaName(record),m=trackState(record,'manga',mangaNow),a=trackState(record,'anime',animeNow);const rel=[];if(a.known)rel.push(a);if(m.known&&!isFiller(record)&&!isCover(record))rel.push(m);const st=sagaStats[saga]||(sagaStats[saga]={total:0,done:0});st.total++;if(rel.length&&rel.every(x=>x.complete))st.done++;});
    const rows=all.map(record=>{
      const id=String(value(record,'id')||''),name=String(value(record,'name')||id||'Арка').replace(/^(?:Арка|Фильм|Обложка):\s*/i,'');
      const saga=sagaName(record),cover=isCover(record),isNewSaga=!cover&&saga!==previousSaga;if(!cover)previousSaga=saga;
      const manga=trackState(record,'manga',mangaNow),anime=trackState(record,'anime',animeNow);
      const relevant=[];if(anime.known)relevant.push(anime);if(manga.known&&!isFiller(record)&&!isCover(record))relevant.push(manga);
      const complete=relevant.length>0&&relevant.every(x=>x.complete);
      const height=arcHeight(record),accent=(()=>{const settings=window.__wikiActiveAccentSettings||{};let v=settings['saga::'+saga];if(!/^#[\da-f]{6}$/i.test(String(v||''))){try{const el=[...document.querySelectorAll('#storyList .story-saga-folder')].find(n=>n.getAttribute('data-story-saga')===saga);v=el&&(getComputedStyle(el).getPropertyValue('--story-accent').trim()||getComputedStyle(el).getPropertyValue('--catalog-accent').trim());}catch(e){}}return /^#[\da-f]{6}$/i.test(String(v||''))?v:({'Ист-Блю':'#51bff6','Алабаста':'#ffce6b','Небесный Остров':'#6fddeb','Water 7':'#6f92fb','Триллер Барк':'#d59af9','Великая Война':'#f56161','Остров Рыболюдей':'#5ca8eb','Дресс Роза':'#ff8fcb','Пирожный Остров':'#b98cd9','Страна Вано':'#ec7979','Финальная':'#ac90d5','Обложки':'#aafde8'}[saga]||'#8196b8');})();
      const nameMarkup='<button type="button" class="cabin-timeline-arc-link" data-storyline-open="'+esc(id)+'">'+esc(name)+'</button>';
      const sagaMarkup='<span class="cabin-timeline-saga-chip" style="--saga-chip:'+accent+'">'+esc(saga)+'</span>';
      const kind=isFiller(record)?'<span class="cabin-timeline-kind">Филлер</span>':isCover(record)?'<span class="cabin-timeline-kind is-cover">Обложка</span>':'';
      const status=complete?'complete':(relevant.some(x=>x.percent>0)?'current':'upcoming');
      const here=status==='current'&&relevant.some(x=>x.inside&&!x.complete);
      const partLabel=status==='current'&&!here?(anime.known&&anime.complete?'Аниме пройдено':manga.known&&manga.complete?'Манга пройдена':'Начата'):'';
      const statusPill=status==='complete'?'<span class="cabin-timeline-status is-complete">Пройдено</span>':here?'<span class="cabin-timeline-status is-current">Ты здесь</span>':status==='current'?'<span class="cabin-timeline-status is-partial">'+partLabel+'</span>':'';
      let divider='';
      if(isNewSaga){
        const st=sagaStats[saga]||{total:0,done:0};
        const laneState=(done)=>done===null?'':'<span class="cabin-saga-lane'+(done?' is-filled':'')+'"></span>';
        divider='<div class="cabin-timeline-saga-divider'+(firstRow?' is-first':'')+(st.total&&st.done===st.total?' is-complete':'')+'" style="--saga-accent:'+accent+'" role="presentation"><div class="cabin-saga-count">'+st.done+' / '+st.total+'<small>арок</small></div><div class="cabin-saga-rail">'+(firstRow?'':['is-top','is-bottom'].map(half=>'<span class="cabin-saga-lane lane-anime '+half+(lastAnimeDone?' is-filled':'')+(lastDashed?' is-dashed':'')+'"></span><span class="cabin-saga-lane lane-manga '+half+(lastMangaDone?' is-filled':'')+(lastDashed?' is-dashed':'')+'"></span>').join(''))+'<i class="cabin-saga-diamond"></i></div><div class="cabin-saga-title"><small>Сага</small><span>'+esc(saga)+'</span></div></div>';
      }
      firstRow=false;lastDashed=isFiller(record);
      if(anime.known)lastAnimeDone=anime.complete;
      if(manga.known&&!isFiller(record)&&!isCover(record))lastMangaDone=manga.complete;
      return divider+'<article class="cabin-timeline-entry'+(complete?' is-complete':'')+(isFiller(record)?' is-filler':'')+(here?' is-here':'')+'" style="--entry-height:'+height+'px;--entry-accent:'+accent+'" data-status="'+status+'">'+
        '<div class="cabin-timeline-side cabin-timeline-side-stats">'+sideMarkup('manga',manga,record)+sideMarkup('anime',anime,record)+'</div>'+
        '<div class="cabin-timeline-rail">'+laneMarkup('anime',anime,record,c)+(isFiller(record)?'<div class="cabin-timeline-lane lane-manga is-passthrough is-dashed" style="--lane-color:'+c.manga+';--lane-progress:'+(lastMangaDone?100:0)+'%" aria-hidden="true"><span class="cabin-timeline-lane-base"></span><span class="cabin-timeline-lane-fill"></span></div>':laneMarkup('manga',manga,record,c))+nodeButton(id,name,accent,complete)+'</div>'+
        '<div class="cabin-timeline-side cabin-timeline-side-manga"><div class="cabin-timeline-card">'+nameMarkup+'<div class="cabin-timeline-subline">'+statusPill+(kind||'')+'</div></div></div></article>';
    }).join('');
    mount.innerHTML='<div class="cabin-storyline-timeline">'+rows+'</div>';
    alignDashes();
  }
  /* Единый шаг пунктира по всей шкале: штрихи не сбиваются на стыках арок и саг. */
  let dashObserver=null;
  function alignDashes(){
    const timeline=document.querySelector('#cabinStorylineMount .cabin-storyline-timeline');if(!timeline)return;
    const apply=()=>{
      if(!timeline.offsetHeight)return;
      const base=timeline.getBoundingClientRect().top;
      const stops=[...timeline.querySelectorAll('.cabin-timeline-node,.cabin-saga-diamond')].map(el=>{const r=el.getBoundingClientRect();return {top:r.top-base,bottom:r.bottom-base};}).sort((a,b)=>a.top-b.top);
      const stopAt=y=>stops.find(st=>y>=st.top-2&&y<=st.bottom+2);
      ['lane-anime','lane-manga'].forEach(lane=>{
        const items=[...timeline.querySelectorAll('.cabin-timeline-lane.is-dashed.'+lane+',.cabin-saga-lane.is-dashed.'+lane)].map(el=>{const r=el.getBoundingClientRect();return {el,top:r.top-base,bottom:r.bottom-base};}).sort((a,b)=>a.top-b.top);
        const segments=[];let current=null;
        items.forEach(item=>{
          const startsAtStop=stopAt(item.top);
          if(!current||startsAtStop||item.top>current.bottom+2){current={items:[],start:startsAtStop?startsAtStop.bottom:item.top,bottom:item.bottom};segments.push(current);}
          current.items.push(item);current.bottom=Math.max(current.bottom,item.bottom);
        });
        segments.forEach(seg=>{
          const endStop=stopAt(seg.bottom);const endY=endStop?endStop.top:seg.bottom;
          const length=Math.max(7,endY-seg.start);
          const count=Math.max(1,Math.round((length+5)/12));
          const unit=length/(12*count-5),dash=7*unit,period=12*unit;
          seg.items.forEach(item=>{
            const offset=(((seg.start-item.top)%period)+period)%period-period;
            item.el.style.setProperty('--dash-len',dash.toFixed(3)+'px');
            item.el.style.setProperty('--dash-period',period.toFixed(3)+'px');
            item.el.style.setProperty('--dash-offset',offset.toFixed(3)+'px');
            item.el.style.backgroundPositionY='';
            item.el.querySelectorAll('.cabin-timeline-lane-base,.cabin-timeline-lane-fill').forEach(child=>child.style.backgroundPositionY='');
          });
        });
      });
    };
    try{if(dashObserver)dashObserver.disconnect();if(typeof ResizeObserver==='function'){dashObserver=new ResizeObserver(()=>requestAnimationFrame(apply));dashObserver.observe(timeline);}}catch(e){}
    apply();
  }
  pane.addEventListener('click',event=>{const button=event.target.closest('[data-storyline-open]');if(button){event.preventDefault();openArc(button.dataset.storylineOpen);}});
  tab.addEventListener('keydown',event=>{if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;const tabs=[...section.querySelectorAll('[data-cabin-tab]:not(#cabinTabProgress)')];const index=tabs.indexOf(tab),next=tabs[(index+(event.key==='ArrowRight'?1:tabs.length-1))%tabs.length];event.preventDefault();next?.focus();next?.click();});
  document.addEventListener('wiki:cabin-storyline-open',render);
  document.addEventListener('wiki:accent-settings-changed',render);
  document.addEventListener('wiki:film-progress-updated',render);
  document.addEventListener('wiki:spoiler-progress-restored',render);
  document.addEventListener('wiki:content-updated',render);
  window.addEventListener('storage',event=>{if(!event.key||['onePieceWikiSpoilerProgressV1','onePieceWikiFilmProgressV1','onePieceWikiAccentSettingsV1'].includes(event.key))render();});
  document.addEventListener('click',event=>{if(event.target?.closest?.('#wikiSpoilerProgressSave,#wikiEditorSave'))setTimeout(render,180);});
  /* Вкладка может быть восстановлена раньше, чем этот скрипт подписался на событие, — рисуем сразу и после загрузки. */
  const safeRender=()=>{try{render();}catch(e){console.warn('[cabin-storyline] render failed',e);}};
  safeRender();
  if(document.readyState!=='complete')window.addEventListener('load',safeRender,{once:true});
  setTimeout(safeRender,350);
})();
