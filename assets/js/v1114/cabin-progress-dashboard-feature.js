/* wk-static-js v1114: cabin-progress-dashboard-feature */

(function(){
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const PROGRESS_KEY = 'onePieceWikiSpoilerProgressV1';
  const FILM_PROGRESS_KEY = 'onePieceWikiFilmProgressV1';
  try{if(!Array.isArray(window.__wikiFilmProgress)){const bakedFilms=document.getElementById('wikiEmbeddedBackup');const bakedData=bakedFilms?JSON.parse(bakedFilms.textContent||'{}'):{};window.__wikiFilmProgress=Array.isArray(bakedData.filmProgress)?bakedData.filmProgress.map(String):[];}}catch(e){if(!Array.isArray(window.__wikiFilmProgress))window.__wikiFilmProgress=[];}
  const PREF_KEY = 'onePieceWikiProgressViewPreferencesV2';
  const DEFAULT_PREFS = { mode:'all', hideViewed:true };
  let prefs = loadPrefs();
  function loadPrefs(){
    try {
      const value=JSON.parse(localStorage.getItem(PREF_KEY)||'{}');
      return {mode:['all','manga','anime','films'].includes(value.mode)?value.mode:'all',hideViewed:Object.prototype.hasOwnProperty.call(value,'hideViewed')?value.hideViewed===true:true};
    } catch(e){ return {...DEFAULT_PREFS}; }
  }
  function savePrefs(){ try { localStorage.setItem(PREF_KEY,JSON.stringify(prefs)); } catch(e){} }
  function textValue(record,key){
    try { if(typeof rawValue==='function') return rawValue(record,key); } catch(e){}
    return record?.[key] ?? '';
  }
  function embeddedProgress(track){
    // A file opened from Telegram's content:// URL can have isolated or stale
    // browser storage. The bundled backup belongs to this exact HTML file and
    // is therefore the final fallback for the progress dashboard.
    try {
      if(!document.getElementById('wikiEmbeddedBackup')) return 0;
      const backup=window.__wikiBackupRO();
      const progress=backup&&backup.spoilerProgress;
      const n=Number(progress&&(track==='manga'?progress.chapter:progress.episode));
      return Number.isFinite(n)&&n>0?Math.floor(n):0;
    } catch(e){ return 0; }
  }
  function getProgress(track){
    try {
      const live=window.__wikiSpoilerProgress;
      const n=Number(live && (track==='manga'?live.chapter:live.episode));
      if(Number.isFinite(n)&&n>0) return Math.floor(n);
    } catch(e){}
    try {
      const saved=JSON.parse(localStorage.getItem(PROGRESS_KEY)||'{}');
      const n=Number(track==='manga'?saved.chapter:saved.episode);
      if(Number.isFinite(n)&&n>0) return Math.floor(n);
    } catch(e){}
    // Do not let a stale zero in localStorage mask progress saved into the HTML.
    const bundled=embeddedProgress(track);
    if(bundled>0){
      try {
        const live=window.__wikiSpoilerProgress||{};
        const next={chapter:Number(live.chapter)||0,episode:Number(live.episode)||0};
        if(track==='manga') next.chapter=bundled; else next.episode=bundled;
        window.__wikiSpoilerProgress=next;
      } catch(e){}
    }
    return bundled;
  }
  function records(){
    try { if(typeof storyArcs!=='undefined'&&Array.isArray(storyArcs)) return storyArcs; } catch(e){}
    return Array.isArray(window.storyArcs)?window.storyArcs:[];
  }
  function segments(value){
    let parsed=[];
    try {
      if(typeof parseStoryRangeSegments==='function') parsed=parseStoryRangeSegments(value)||[];
      else {
        const source=String(value??'').split('(')[0];
        parsed=[...source.matchAll(/(\d+)\s*(?:[-–—]\s*(\d+))?/g)].map(m=>{
          const a=Number(m[1]),b=m[2]===undefined?a:Number(m[2]);
          return {start:Math.min(a,b),end:Math.max(a,b)};
        });
      }
    } catch(e){ parsed=[]; }
    const sorted=parsed.map(x=>({start:Number(x.start),end:Number(x.end)}))
      .filter(x=>Number.isFinite(x.start)&&Number.isFinite(x.end)&&x.start>0&&x.end>0)
      .map(x=>({start:Math.min(x.start,x.end),end:Math.max(x.start,x.end)}))
      .sort((a,b)=>a.start-b.start||a.end-b.end);
    const merged=[];
    sorted.forEach(seg=>{
      const last=merged[merged.length-1];
      if(last&&seg.start<=last.end+1) last.end=Math.max(last.end,seg.end);
      else merged.push({...seg});
    });
    return merged;
  }
  function arcMetric(record,track){
    const field=track==='manga'?'chapters':'episodes';
    const filler=isFillerRecord(record), movie=isMovieRecord(record);
    const cover=ruLower(sagaName(record))==='обложки';
    if(movie || (track==='manga'&&filler) || (track!=='manga'&&cover)) return {known:false,covered:0,total:0,fraction:0,percent:0,status:'unknown',segments:[],ongoing:false,filler,movie};
    let seg=segments(textValue(record,field));
    const current=getProgress(track);
    const ongoing=record?.ongoing===true||record?.ongoing===1||record?.ongoing==='true';
    if(ongoing&&seg.length){
      const start=Math.min(...seg.map(x=>x.start));
      seg=[{start,end:Math.max(start,current||start)}];
    }
    if(!seg.length) return {known:false,covered:0,total:0,fraction:0,percent:0,status:'unknown',segments:[],ongoing};
    const total=seg.reduce((n,r)=>n+(r.end-r.start+1),0);
    const skipped=!!(window.__wikiIsArcSkipped&&record&&window.__wikiIsArcSkipped(record.id,track));
    const covered=skipped?0:seg.reduce((n,r)=>n+Math.max(0,Math.min(current,r.end)-r.start+1),0);
    const fraction=total?Math.max(0,Math.min(1,covered/total)):0;
    let status='upcoming';
    if(ongoing&&current>=seg[0].start) status='current';
    else if(current>0&&covered>=total) status='complete';
    else if(current>0&&covered>0) status='current';
    return {known:true,covered,total,fraction,percent:total?Math.round(fraction*100):0,status,segments:seg,ongoing};
  }
  function sagaName(record){ return String(textValue(record,'saga')||'Без саги').trim()||'Без саги'; }
  // Позиция арки для хронологической сортировки.
  const arcStartMemo=new Map();
  function arcStart(record,track){
    const field=track==='manga'?'chapters':'episodes';
    const raw=textValue(record,field), key=String(raw??'');
    let value=arcStartMemo.get(key);
    if(value===undefined){
      const parsed=segments(raw);
      value=parsed.length?Math.min(...parsed.map(part=>part.start)):Number.POSITIVE_INFINITY;
      if(arcStartMemo.size>4000) arcStartMemo.clear();
      arcStartMemo.set(key,value);
    }
    return value;
  }
  const ruLowerMemo=new Map();
  function ruLower(text){
    let value=ruLowerMemo.get(text);
    if(value===undefined){ value=text.toLocaleLowerCase('ru-RU'); if(ruLowerMemo.size>2000) ruLowerMemo.clear(); ruLowerMemo.set(text,value); }
    return value;
  }
  function isCoverStoryRecord(record){ return ruLower(sagaName(record))==='обложки'; }
  // Переводит номер эпизода в приблизительную позицию манги по обычным сюжетным
  // аркам, у которых заполнены оба диапазона. Это нужно для филлеров без глав и
  // особенно для историй на обложках: они адаптированы в аниме позже, чем идут
  // соответствующие главы, поэтому нельзя ставить всю сагу «Обложки» в начало.
  function chapterPositionForEpisode(episode){
    if(!Number.isFinite(episode)) return Number.POSITIVE_INFINITY;
    const anchors=[];
    records().forEach(record=>{
      if(isCoverStoryRecord(record)||isMovieRecord(record)||isFillerRecord(record)) return;
      const chapter=arcStart(record,'manga'), ep=arcStart(record,'anime');
      if(Number.isFinite(chapter)&&Number.isFinite(ep)) anchors.push({episode:ep,chapter});
    });
    anchors.sort((a,b)=>a.episode-b.episode||a.chapter-b.chapter);
    const unique=[];
    for(const anchor of anchors){
      const last=unique[unique.length-1];
      if(last&&last.episode===anchor.episode){
        // When two arcs begin in the same episode, keep the earliest manga point.
        last.chapter=Math.min(last.chapter,anchor.chapter);
      } else unique.push({...anchor});
    }
    if(!unique.length) return episode;
    if(episode<=unique[0].episode) return unique[0].chapter+(episode-unique[0].episode);
    for(let i=1;i<unique.length;i++){
      const right=unique[i], left=unique[i-1];
      if(episode<=right.episode){
        const span=right.episode-left.episode;
        if(span<=0) return right.chapter;
        return left.chapter+(right.chapter-left.chapter)*(episode-left.episode)/span;
      }
    }
    const a=unique[unique.length-2]||unique[unique.length-1], b=unique[unique.length-1];
    const span=b.episode-a.episode;
    return span>0?b.chapter+(episode-b.episode)*(b.chapter-a.chapter)/span:b.chapter+(episode-b.episode);
  }
  function arcSortPosition(record,mode=prefs.mode){
    if(mode==='manga') return arcStart(record,'manga');
    if(mode==='anime') return arcStart(record,'anime');
    // In combined mode regular story arcs use manga chronology. Cover stories use
    // their anime placement when available; episode-only arcs are mapped to the
    // same approximate chapter timeline. This prevents their grouped saga from
    // jumping to the very top just because its cover chapters began early.
    if(isCoverStoryRecord(record)){
      const episode=arcStart(record,'anime');
      if(Number.isFinite(episode)) return chapterPositionForEpisode(episode);
    }
    const chapter=arcStart(record,'manga');
    if(Number.isFinite(chapter)) return chapter;
    const episode=arcStart(record,'anime');
    return Number.isFinite(episode)?chapterPositionForEpisode(episode):Number.POSITIVE_INFINITY;
  }
  function compareArcRecords(left,right,mode=prefs.mode){
    const leftPosition=arcSortPosition(left,mode), rightPosition=arcSortPosition(right,mode);
    if(leftPosition!==rightPosition) return leftPosition-rightPosition;
    const leftChapter=arcStart(left,'manga'), rightChapter=arcStart(right,'manga');
    if(leftChapter!==rightChapter) return leftChapter-rightChapter;
    const leftEpisode=arcStart(left,'anime'), rightEpisode=arcStart(right,'anime');
    if(leftEpisode!==rightEpisode) return leftEpisode-rightEpisode;
    return String(textValue(left,'name')||textValue(left,'id')||'').localeCompare(String(textValue(right,'name')||textValue(right,'id')||''),'ru');
  }
  
  function truthyFlag(value){ return value===true||value===1||value==='1'||String(value).toLowerCase()==='true'; }
  function isFillerRecord(record){ const value=textValue(record,'filler'); return value!==undefined && value!==null && value!=='' ? truthyFlag(value) : /\(филлер\)/i.test(String(textValue(record,'name')||'')); }
  function isMovieRecord(record){ return truthyFlag(textValue(record,'movie')) || ruLower(sagaName(record))==='полнометражные фильмы'; }
  function loadWatchedFilms(){
    try { const raw=localStorage.getItem(FILM_PROGRESS_KEY); if(raw!==null){const value=JSON.parse(raw);if(Array.isArray(value))return new Set(value.map(String));} }
    catch(e){}
    return new Set(Array.isArray(window.__wikiFilmProgress)?window.__wikiFilmProgress.map(String):[]);
  }
  function saveWatchedFilms(value){
    const items=[...new Set([...value].map(String))];
    try{window.__wikiFilmProgress=items;}catch(e){}
    try{localStorage.setItem(FILM_PROGRESS_KEY,JSON.stringify(items));}catch(e){}
  }
  function yearFromFilm(record){
    const raw=textValue(record,'release_year'); const n=Number(raw);
    if(Number.isFinite(n)&&n>=1900&&n<=2100)return n;
    const match=String(textValue(record,'name')||'').match(/\((19|20)\d{2}\)/); return match?Number(match[0].slice(1,-1)):9999;
  }
  function viewControlsMarkup(){
    const modes=[['all','Всё вместе'],['manga','Манга'],['anime','Аниме'],['films','Фильмы']];
    return `<div class="voyage-view-controls" role="group" aria-label="Формат статистики"><span class="voyage-view-label">Показывать</span><div class="voyage-view-switch">${modes.map(([value,label])=>`<button type="button" class="voyage-view-button ${prefs.mode===value?'active':''}" data-voyage-mode="${value}" aria-pressed="${prefs.mode===value?'true':'false'}">${label}</button>`).join('')}</div><label class="voyage-hide-viewed"><input type="checkbox" data-voyage-hide-viewed ${prefs.hideViewed?'checked':''}><span class="voyage-hide-check" aria-hidden="true">✓</span><span>Скрыть просмотренное</span></label><span class="voyage-view-hint">${esc(({all:'Манга + аниме',manga:'Только манга',anime:'Только аниме',films:'Полнометражные фильмы'})[prefs.mode]||'')}</span></div>`;
  }
  function renderFilmsMode(mount,all){
    const films=all.filter(isMovieRecord).sort((a,b)=>yearFromFilm(a)-yearFromFilm(b)||String(textValue(a,'name')||'').localeCompare(String(textValue(b,'name')||''),'ru'));
    const watched=loadWatchedFilms();
    const done=films.filter(r=>watched.has(String(textValue(r,'id')||''))).length;
    const percent=films.length?Math.round(done/films.length*100):0;
    const visible=prefs.hideViewed?films.filter(r=>!watched.has(String(textValue(r,'id')||''))):films;
    const cards=visible.map(record=>{
      const id=String(textValue(record,'id')||''); const title=String(textValue(record,'name')||id||'Фильм'); const year=yearFromFilm(record); const isDone=watched.has(id);
      const desc=String(textValue(record,'description')||'');
      return `<article class="voyage-arc voyage-film-card" data-status="${isDone?'complete':'upcoming'}"><div class="voyage-arc-top"><div class="voyage-arc-title-wrap"><div class="voyage-arc-name">${esc(title)}</div><div class="voyage-arc-saga">${year<9999?`${year} год · `:''}Полнометражный фильм · филлер</div>${desc?`<div class="voyage-arc-range">${esc(desc)}</div>`:''}</div><span class="voyage-arc-state" data-status="${isDone?'complete':'upcoming'}">${isDone?'✓ Просмотрен':'◇ Не просмотрен'}</span></div><button type="button" class="voyage-film-toggle voyage-arc-open" data-voyage-film-toggle="${esc(id)}" aria-pressed="${isDone?'true':'false'}">${isDone?'✓ Отметить как непросмотренный':'Отметить просмотренным'}</button></article>`;
    }).join('');
    const modeNames={all:'Манга + аниме',manga:'Только манга',anime:'Только аниме',films:'Полнометражные фильмы'};
    mount.innerHTML=`<section class="voyage-hero"><div class="voyage-hero-copy"><div class="voyage-eyebrow">ТВОЁ ПУТЕШЕСТВИЕ · ЛИЧНАЯ СТАТИСТИКА</div><h2 class="voyage-title">Полнометражные фильмы</h2><p class="voyage-desc">Отмечай каждый просмотренный фильм отдельно. Фильмы считаются филлерным контентом и не влияют на прогресс манги или сериала.</p><div class="voyage-current-point"><div class="voyage-current-icon">🎬</div><div><div class="voyage-current-label">Просмотрено фильмов</div><div class="voyage-current-value">${done} из ${films.length}</div></div></div></div><div class="voyage-rings"><div class="voyage-ring-card"><div class="voyage-ring" style="--p:${percent}"><span class="voyage-ring-number">${percent}%</span></div><div class="voyage-ring-label">🎬 Фильмы</div><div class="voyage-ring-sub">${done} из ${films.length} просмотрено</div></div></div></section>${viewControlsMarkup()}<div class="voyage-kpis">${kpi('🎬',`${done}/${films.length}`,'Просмотрено фильмов')}${kpi('⌛',films.length-done,'Осталось посмотреть')}${kpi('📚',films.length,'Фильмов в каталоге')}</div><div class="voyage-section-heading voyage-arc-heading"><div><h3>Список фильмов</h3><p>${prefs.hideViewed?'Показаны фильмы, которые ещё не отмечены просмотренными.':'Показаны все фильмы; статус можно переключать.'}</p></div><div class="voyage-legend"><span><i></i> Просмотрен</span><span><i class="legend-current"></i> Не просмотрен</span></div></div><div class="voyage-arcs">${cards||`<div class="voyage-no-data">${films.length?'Все фильмы отмечены просмотренными. Отключи «Скрыть просмотренное», чтобы увидеть их снова.':'Фильмы пока не добавлены. Создай сюжетные статьи и выбери сагу «Полнометражные фильмы».'}</div>`}</div>`;
  }
  function metrics(list,track){
    const all=list.map(r=>arcMetric(r,track)).filter(m=>m.known);
    const total=all.reduce((n,m)=>n+m.total,0), covered=all.reduce((n,m)=>n+m.covered,0);
    return {known:all.length,total,covered,percent:total?Math.max(0,Math.min(100,Math.round(covered/total*100))):0,
      complete:all.filter(x=>x.status==='complete').length,current:all.filter(x=>x.status==='current').length,
      upcoming:all.filter(x=>x.status==='upcoming').length,status:!all.length?'unknown':(all.every(x=>x.status==='complete')?'complete':(all.some(x=>x.status==='current'||x.status==='complete')?'current':'upcoming'))};
  }
  function esc(value){
    if(typeof escapeHTML==='function') return escapeHTML(String(value??''));
    return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }
  function tracksForMetrics(m,a,mode=prefs.mode){
    if(mode==='manga') return getProgress('manga')&&m.known?[{track:'manga',metric:m}]:[];
    if(mode==='anime') return getProgress('anime')&&a.known?[{track:'anime',metric:a}]:[];
    const tracks=[];
    if(getProgress('manga')&&m.known) tracks.push({track:'manga',metric:m});
    if(getProgress('anime')&&a.known) tracks.push({track:'anime',metric:a});
    return tracks;
  }
  function overallStatus(m,a,mode=prefs.mode){
    const tracks=tracksForMetrics(m,a,mode);
    if(!tracks.length) return 'upcoming';
    if(tracks.every(x=>x.metric.status==='complete')) return 'complete';
    if(tracks.some(x=>x.metric.status==='current'||x.metric.status==='complete')) return 'current';
    return 'upcoming';
  }
  function isViewed(m,a,mode=prefs.mode){
    const tracks=tracksForMetrics(m,a,mode);
    return tracks.length>0&&tracks.every(x=>x.metric.status==='complete');
  }
  function isStarted(m,a,mode=prefs.mode){
    const tracks=tracksForMetrics(m,a,mode);
    return tracks.some(x=>x.metric.status==='current'||x.metric.status==='complete');
  }
  function statusLabel(status,metric,track){
    if(!getProgress(track)) return 'Прогресс не задан';
    if(!metric||!metric.total) return 'Нет диапазона';
    const count=Number(metric.total)||0;
    if(metric.ongoing&&status==='current'){
      const unit=track==='manga'?'глав':'эпизодов';
      return `Выходит · учтено ${count} ${unit}`;
    }
    const percent=Number.isFinite(Number(metric.percent))?Math.max(0,Math.min(100,Math.round(Number(metric.percent)))):0;
    if(status==='complete') return `Пройдена · ${percent}%`;
    if(status==='current') return `Начата · ${percent}%`;
    return 'Впереди';
  }
  function bar(track,metric){
    const current=getProgress(track), status=metric?.known?metric.status:'unknown';
    const percent=current&&metric?.total?Math.max(0,Math.min(100,Number(metric.percent)||0)):0;
    const label=metric?.known?statusLabel(status,metric,track):'Диапазон не указан';
    return `<div class="voyage-saga-track" data-track-wrap="${track}"><div class="voyage-saga-track-head"><span>${track==='manga'?'📖 Манга':'📺 Аниме'}</span><strong>${esc(label)}</strong></div><div class="voyage-bar" data-track="${track}" data-status="${status}" data-ongoing="${metric?.ongoing ? "true" : "false"}"><span style="width:${percent}%"></span></div></div>`;
  }
  function ring(track,title,icon,current,m){
    const percent=current&&m.total?Math.max(0,Math.min(100,m.percent||0)):0;
    const label=current?(track==='manga'?'Глава ':'Эпизод ')+current:'Не указан';
    const done=current?`${m.complete} из ${m.known} ${ruPlural(m.known,'арки','арок','арок')} ${m.complete===1?'завершена':'завершены'}`:'Прогресс не задан';
    return `<div class="voyage-ring-card" data-track-wrap="${track}"><div class="voyage-ring" data-track="${track}" style="--p:${percent}"><span class="voyage-ring-number">${current?percent+'%':'—'}</span></div><div class="voyage-ring-label">${icon} ${title}</div><div class="voyage-ring-sub">${esc(label)}<br>${esc(done)}</div></div>`;
  }
  function trackBars(m,a){
    if(prefs.mode==='manga') return bar('manga',m);
    if(prefs.mode==='anime') return bar('anime',a);
    return bar('manga',m)+bar('anime',a);
  }
  function sagaCard(name,list){
    const m=metrics(list,'manga'), a=metrics(list,'anime');
    const mNow=getProgress('manga'), aNow=getProgress('anime');
    const status=overallStatus(m,a);
    const count=list.filter(r=>arcMetric(r,'manga').known||arcMetric(r,'anime').known).length;
    const mangaArcCount=list.filter(r=>arcMetric(r,'manga').known).length;
    const animeArcCount=list.filter(r=>arcMetric(r,'anime').known).length;
    const countLabel=prefs.mode==='manga'?`${ruCount(mangaArcCount,'арка','арки','арок')} манги`:prefs.mode==='anime'?`${ruCount(animeArcCount,'арка','арки','арок')} аниме`:`${ruCount(mangaArcCount,'арка','арки','арок')} манги · ${ruCount(animeArcCount,'арка','арки','арок')} аниме`;
    const mBars=prefs.mode==='anime'?'':bar('manga',m);
    const aBars=prefs.mode==='manga'?'':bar('anime',a);
    const counts=prefs.mode==='manga'?(mNow&&m.known?`📖 ${m.complete}/${m.known} арок пройдено`:'📖 Прогресс не задан'):
      prefs.mode==='anime'?(aNow&&a.known?`📺 ${a.complete}/${a.known} арок пройдено`:'📺 Прогресс не задан'):
      `${mNow&&m.known?`📖 ${m.complete}/${m.known}`:'📖 —'} &nbsp; · &nbsp; ${aNow&&a.known?`📺 ${a.complete}/${a.known}`:'📺 —'} арок пройдено`;
    return `<article class="voyage-saga" data-status="${status}"><div class="voyage-saga-top"><div><div class="voyage-saga-name">${esc(name)}</div><div class="voyage-saga-meta">${esc(countLabel)}</div></div><span class="voyage-saga-status" data-status="${status}"><span class="voyage-saga-mark" aria-hidden="true">${status==='complete'?'✓':status==='current'?'◉':'◇'}</span><span>${status==='complete'?'Пройдена':status==='current'?'Начата':'Впереди'}</span></span></div>${mBars}${aBars}<div class="voyage-saga-meta voyage-saga-counts">${counts}</div></article>`;
  }
  function storyCountLabel(count, kind){
    const n=Math.max(0,Math.floor(Number(count)||0));
    const mod10=n%10, mod100=n%100;
    const form=mod10===1&&mod100!==11?0:(mod10>=2&&mod10<=4&&!(mod100>=12&&mod100<=14)?1:2);
    const words=kind==='chapter'?['глава','главы','глав']:['эпизод','эпизода','эпизодов'];
    return `${n.toLocaleString('ru-RU')} ${words[form]}`;
  }
  function rangeTotal(value){
    return segments(value).reduce((sum,seg)=>sum+Math.max(0,seg.end-seg.start+1),0);
  }
  function arcCard(record){
    const name=String(textValue(record,'name')||textValue(record,'id')||'Арка');
    const saga=sagaName(record);
    const m=arcMetric(record,'manga'), a=arcMetric(record,'anime');
    const status=overallStatus(m,a);
    const ongoing=record?.ongoing===true||record?.ongoing===1||record?.ongoing==='true';
    const chapterRange=String(textValue(record,'chapters')||'');
    const episodeRange=String(textValue(record,'episodes')||'');
    const chapterCount=rangeTotal(chapterRange);
    const episodeCount=rangeTotal(episodeRange);
    const metadata=[chapterCount?storyCountLabel(chapterCount,'chapter'):'',episodeCount?storyCountLabel(episodeCount,'episode'):''].filter(Boolean).join(' · ');
    const filler=isFillerRecord(record);
    const fillerBadge=filler?'<div class="voyage-arc-range voyage-filler-note">⚑ ФИЛЛЕР · в манге отсутствует</div>':'';
    const progressBars=filler?(prefs.mode==='manga'?'':bar('anime',a)):trackBars(m,a);
    const arcId=String(textValue(record,'id')||'');
    const openButton=arcId?`<button type="button" class="voyage-arc-open" data-voyage-open-arc="${esc(arcId)}" title="Открыть статью об арке"><span aria-hidden="true">↗</span> Открыть статью</button>`:'';
    return `<article class="voyage-arc" data-status="${status}"><div class="voyage-arc-top"><div class="voyage-arc-title-wrap"><div class="voyage-arc-name">${esc(name)}</div><div class="voyage-arc-saga">${esc(saga)}</div>${fillerBadge}${metadata?`<div class="voyage-arc-range">${esc(metadata)}</div>`:''}</div><span class="voyage-arc-state" data-status="${status}">${status==='complete'?'✓ Пройдена':status==='current'?'◉ Начата':'◇ Впереди'}</span></div>${progressBars}${openButton}</article>`;
  }
  function currentArcEntry(track,all){
    const now=getProgress(track); if(!now) return null;
    const entries=all.filter(r=>sagaName(r).toLocaleLowerCase('ru-RU')!=='обложки')
      .map((r,index)=>({r,index,m:arcMetric(r,track)}))
      .filter(x=>x.m.known&&x.m.segments.some(seg=>now>=seg.start&&now<=seg.end));
    return entries[0]||null;
  }
  function currentPointLabel(all){
    const manga=currentArcEntry('manga',all), anime=currentArcEntry('anime',all);
    if(prefs.mode==='manga') return manga?`${String(textValue(manga.r,'name')||'Текущая арка')} · манга`: (getProgress('manga')?'Между основными арками манги':'Прогресс манги не задан');
    if(prefs.mode==='anime') return anime?`${String(textValue(anime.r,'name')||'Текущая арка')} · аниме`: (getProgress('anime')?'Между основными арками аниме':'Прогресс аниме не задан');
    if(!manga&&!anime) return (getProgress('manga')||getProgress('anime'))?'Между основными арками':'Путешествие ещё не отмечено';
    if(manga&&!anime) return `${String(textValue(manga.r,'name')||'Текущая арка')} · манга`;
    if(anime&&!manga) return `${String(textValue(anime.r,'name')||'Текущая арка')} · аниме`;
    // Compare by the catalog's story order first. If both formats are in the same
    // arc, prefer the one with the greater progress within that arc.
    if(manga.index!==anime.index){
      const farther=manga.index>anime.index?manga:anime;
      return `${String(textValue(farther.r,'name')||'Текущая арка')} · ${farther===manga?'манга':'аниме'}`;
    }
    const farther=manga.m.fraction>=anime.m.fraction?manga:anime;
    return `${String(textValue(farther.r,'name')||'Текущая арка')} · ${farther===manga?'манга':'аниме'}`;
  }
  function kpi(icon,value,label){return `<div class="voyage-kpi"><div class="voyage-kpi-icon">${icon}</div><div class="voyage-kpi-value">${value}</div><div class="voyage-kpi-label">${label}</div></div>`;}
  function render(){
    const mount=$('#cabinProgressDashboard'); if(!mount) return;
    const all=records();
    if(!all.length){ mount.innerHTML='<div class="voyage-no-data">Не удалось загрузить сюжетные данные для расчёта прогресса.</div>'; return; }
    if(prefs.mode==='films'){ renderFilmsMode(mount,all); return; }
    const mNow=getProgress('manga'), aNow=getProgress('anime');
    const m=metrics(all,'manga'), a=metrics(all,'anime');
    // Establish chronological order before applying the visibility filter. This keeps
    // the relative ordering stable when completed arcs are hidden from the dashboard.
    const allArcEntries=all.map(record=>({record,m:arcMetric(record,'manga'),a:arcMetric(record,'anime')}))
      .sort((a,b)=>compareArcRecords(a.record,b.record,prefs.mode));
    const isVisibleArcEntry=x=>isStarted(x.m,x.a)&&(!prefs.hideViewed||!isViewed(x.m,x.a));
    const arcEntries=allArcEntries.filter(isVisibleArcEntry);
    const sagas=new Map();
    all.forEach(r=>{const name=sagaName(r);if(!sagas.has(name))sagas.set(name,[]);sagas.get(name).push(r);});
    const sagaEntries=Array.from(sagas.entries()).map(([name,list])=>({name,list,m:metrics(list,'manga'),a:metrics(list,'anime')}))
      .filter(x=>isStarted(x.m,x.a)&&(!prefs.hideViewed||!isViewed(x.m,x.a)))
      .sort((a,b)=>{
        // When completed arcs are hidden, sort each saga by its first visible arc,
        // rather than by an earlier arc which has been filtered out of the display.
        const aVisible=prefs.hideViewed?arcEntries.find(x=>sagaName(x.record)===a.name)?.record:null;
        const bVisible=prefs.hideViewed?arcEntries.find(x=>sagaName(x.record)===b.name)?.record:null;
        const aFirst=aVisible||a.list.slice().sort((x,y)=>compareArcRecords(x,y,prefs.mode))[0];
        const bFirst=bVisible||b.list.slice().sort((x,y)=>compareArcRecords(x,y,prefs.mode))[0];
        return compareArcRecords(aFirst,bFirst,prefs.mode)||a.name.localeCompare(b.name,'ru');
      });
    const displayedRings=prefs.mode==='manga'?ring('manga','Манга','📖',mNow,m):prefs.mode==='anime'?ring('anime','Аниме','📺',aNow,a):ring('manga','Манга','📖',mNow,m)+ring('anime','Аниме','📺',aNow,a);
    const currentLabel=currentPointLabel(all);
    const kpis=prefs.mode==='manga'
      ? kpi('📖',mNow?`${m.complete}/${m.known}`:'—','Пройдено арок манги')+kpi('⚓',mNow?m.current:'—','Текущих арок манги')+kpi('🗺️',sagaEntries.length,'Саг на твоём пути')
      : prefs.mode==='anime'
        ? kpi('📺',aNow?`${a.complete}/${a.known}`:'—','Пройдено арок аниме')+kpi('⚓',aNow?a.current:'—','Текущих арок аниме')+kpi('🗺️',sagaEntries.length,'Саг на твоём пути')
        : kpi('🗺️',sagaEntries.length,'Саг на твоём пути')+kpi('📖',mNow?`${m.complete}/${m.known}`:'—','Пройдено арок манги')+kpi('📺',aNow?`${a.complete}/${a.known}`:'—','Пройдено арок аниме')+kpi('⚓',(mNow?m.current:0)+(aNow?a.current:0),'Текущих арок');
    const modeNames={all:'Манга + аниме',manga:'Только манга',anime:'Только аниме',films:'Полнометражные фильмы'};
    mount.innerHTML=`<section class="voyage-hero">
      <div class="voyage-hero-copy"><div class="voyage-eyebrow">ТВОЁ ПУТЕШЕСТВИЕ · ЛИЧНАЯ СТАТИСТИКА</div><h2 class="voyage-title">Путь к Ван Пис</h2><p class="voyage-desc">Прогресс по сюжетным аркам. Выбери формат просмотра, чтобы сосредоточиться на манге, аниме или на обоих.</p>
      <div class="voyage-current-point"><div class="voyage-current-icon">🧭</div><div><div class="voyage-current-label">Текущая точка путешествия</div><div class="voyage-current-value">${esc(currentLabel)}</div></div></div></div>
      <div class="voyage-rings">${displayedRings}</div>
    </section>
    ${viewControlsMarkup()}
    <div class="voyage-kpis">${kpis}</div>
    <div class="voyage-section-heading"><div><h3>Саги на твоём пути</h3><p>${prefs.hideViewed?'Показаны начатые саги; завершённые скрыты.':'Показаны только саги, которые уже начаты или пройдены.'}</p></div><div class="voyage-legend"><span><i></i> Пройдено</span><span><i class="legend-current"></i> Начато</span></div></div>
    <div class="voyage-sagas">${sagaEntries.length?sagaEntries.map(x=>sagaCard(x.name,x.list)).join(''):'<div class="voyage-no-data">Нет саг для выбранного фильтра. Измени формат просмотра или отключи «Скрыть просмотренное».</div>'}</div>
    <div class="voyage-section-heading voyage-arc-heading"><div><h3>Арки на твоём пути</h3><p>${prefs.hideViewed?'Показаны начатые арки; завершённые скрыты.':'Только арки, уже начатые или пройденные в выбранном формате.'}</p></div><div class="voyage-legend"><span><i></i> Пройдена</span><span><i class="legend-current"></i> Начата</span></div></div>
    <div class="voyage-arcs">${arcEntries.length?arcEntries.map(x=>arcCard(x.record)).join(''):'<div class="voyage-no-data">Нет арок для выбранного фильтра. Измени формат просмотра или отключи «Скрыть просмотренное».</div>'}</div>`;
  }
  let queued=false;
  function schedule(){ if(queued)return; queued=true; setTimeout(()=>{queued=false;render();},50); }
  function init(){
    render();
    const mount=$('#cabinProgressDashboard');
    if(mount){
      mount.addEventListener('click',event=>{
        const filmButton=event.target?.closest?.('[data-voyage-film-toggle]');
        if(filmButton){
          event.preventDefault();
          const id=String(filmButton.dataset.voyageFilmToggle||'');
          if(!id)return;
          const watched=loadWatchedFilms();
          if(watched.has(id))watched.delete(id);else watched.add(id);
          saveWatchedFilms(watched);render();return;
        }
        const openArc=event.target?.closest?.('[data-voyage-open-arc]');
        if(openArc){
          event.preventDefault();
          const arcId=String(openArc.dataset.voyageOpenArc||'');
          if(arcId&&typeof window.openArticleByType==='function') window.openArticleByType('story',arcId,'story');
          return;
        }
        const button=event.target?.closest?.('[data-voyage-mode]');
        if(!button) return;
        const mode=button.dataset.voyageMode;
        if(!['all','manga','anime','films'].includes(mode)) return;
        prefs.mode=mode; savePrefs(); render();
      });
      mount.addEventListener('change',event=>{
        if(!event.target?.matches?.('[data-voyage-hide-viewed]')) return;
        prefs.hideViewed=!!event.target.checked; savePrefs(); render();
      });
    }
    const section=$('#favoritesSection');
    // Observe structural changes elsewhere in the cabin, but ignore this dashboard's
    // own render mutations to avoid a render/observer loop.
    if(section&&window.MutationObserver){
      const observer=new MutationObserver(changes=>{
        if(changes.some(change=>!(mount&&(change.target===mount||mount.contains(change.target))))) schedule();
      });
      observer.observe(section,{childList:true,subtree:true});
    }
    document.addEventListener('wiki:cabin-progress-open',schedule);
    window.addEventListener('wiki:spoiler-progress-restored',schedule);
    document.addEventListener('click',event=>{
      if(event.target?.closest?.('#wikiSpoilerProgressSave')) setTimeout(render,120);
      if(event.target?.closest?.('#wikiEditorSave')) setTimeout(render,180);
    });
    window.addEventListener('storage',event=>{if(!event.key||event.key===PROGRESS_KEY)schedule();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
