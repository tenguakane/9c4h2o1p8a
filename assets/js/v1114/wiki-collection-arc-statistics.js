/* wk-static-js v1114: wiki-collection-arc-statistics */

(function initWikiAchievements(){
  'use strict';
  const MEDAL_ART=window.__wikiAchievementMedalArt||{};
  const WANTED_LEVELS=[
    {target:1,title:'Первый плакат',tier:1},
    {target:10,title:'Коллекционер плакатов',tier:2},
    {target:25,title:'Охотник за головами',tier:3},
    {target:50,title:'Опасный преступник',tier:4},
    {target:100,title:'Угроза Мировому правительству',tier:5},
    {target:130,title:'Самый разыскиваемый',tier:6}
  ];
  const cabin=document.getElementById('favoritesSection');
  const cabinNav=cabin?.querySelector('.cabin-subnav');
  const progressPane=document.getElementById('cabinPaneProgress');
  // В экспортированном HTML вкладка и панель достижений уже могут быть сохранены в разметке.
  // Не выходим из всего модуля из-за существующей вкладки: иначе не запускаются ни рендер достижений,
  // ни редактор медалей, ни предпросмотр всех достижений при проверке спойлеров.
  if(!cabin||!cabinNav||!progressPane)return;

  const CUSTOM_KEY='onePieceWikiCustomAchievementsV1';
  const HIDE_KEY='onePieceWikiHideEarnedAchievementsV1';
  const existingTab=document.getElementById('cabinTabArcStats');
  const tab=existingTab||document.createElement('button');
  if(!existingTab){
    tab.type='button';tab.className='cabin-subtab';tab.id='cabinTabArcStats';
    tab.setAttribute('role','tab');tab.dataset.cabinTab='arcs';
    tab.setAttribute('aria-controls','cabinPaneArcStats');tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
    tab.innerHTML='<span class="cabin-subtab-icon" aria-hidden="true">🏅</span><span>Достижения</span>';
    cabinNav.querySelector('[data-cabin-tab="progress"]')?.insertAdjacentElement('afterend',tab);
  } else {
    tab.dataset.cabinTab='arcs';
    tab.setAttribute('role','tab');
    tab.setAttribute('aria-controls','cabinPaneArcStats');
  }

  const existingPane=document.getElementById('cabinPaneArcStats');
  const pane=existingPane||document.createElement('section');
  if(!existingPane){
    pane.className='cabin-tab-panel cabin-arc-stats-panel';pane.id='cabinPaneArcStats';
    pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby','cabinTabArcStats');pane.hidden=true;
    pane.innerHTML=`
    <div class="achievement-header"><div><h2>Доска достижений</h2><p>Собирай медали, пополняй коллекцию знаний и продвигайся по пути к Рафтелю. Достижения пересчитываются автоматически по прогрессу глав и эпизодов, доступности статей и избранному.</p></div><span class="achievement-kicker">ПУТЬ К РАФТЕЛЮ · МЕДАЛИ</span></div>
    <div id="achievementPreviewNotice" class="achievement-preview-notice" hidden style="margin:0 0 14px;padding:12px 14px;border:1px solid #b78ae3;border-radius:12px;background:linear-gradient(110deg,#6b4a9233,#1f293755);color:#eadcff;font-size:13px;line-height:1.5"><strong>Режим предпросмотра достижений включён.</strong> Все медали временно показываются полученными, в том числе будущие уровни и скрытые достижения. Это только визуальная проверка — реальные прогресс, избранное и данные статей не изменяются.</div>
    <div id="achievementOverview" class="achievement-overview" aria-live="polite"></div>
    <div id="achievementFilters" class="achievement-filters" role="group" aria-label="Фильтр достижений">
      <button type="button" class="achievement-filter" data-achievement-filter="all" aria-pressed="true">Все</button>
      <button type="button" class="achievement-filter" data-achievement-filter="character" aria-pressed="false">👒 Персонажи</button>
      <button type="button" class="achievement-filter" data-achievement-filter="fruit" aria-pressed="false">🍎 Плоды</button>
      <button type="button" class="achievement-filter" data-achievement-filter="reward" aria-pressed="false">💰 Награды</button>
      <button type="button" class="achievement-filter" data-achievement-filter="manga" aria-pressed="false">📘 Манга</button>
      <button type="button" class="achievement-filter" data-achievement-filter="anime" aria-pressed="false">📺 Аниме</button>
      <button type="button" class="achievement-filter" data-achievement-filter="favorites" aria-pressed="false">⭐ Избранное</button><button type="button" class="achievement-filter" data-achievement-filter="reading" aria-pressed="false">📖 Чтение</button>
      <button type="button" class="achievement-filter" data-achievement-filter="special" aria-pressed="false">⚓ Особые</button>
    </div>
    <div class="achievement-tools-row"><div class="achievement-search-wrap"><input class="achievement-search" id="achievementSearch" type="search" placeholder="Найти достижение или сагу…" autocomplete="off" aria-label="Поиск достижений"></div><label class="achievement-hide-earned"><input id="achievementHideEarned" type="checkbox"><span>Скрыть полученные</span></label></div>
    <div id="achievementSections" aria-live="polite"></div>`;
    progressPane.insertAdjacentElement('afterend',pane);
  }

  const $=(selector,root=pane)=>root.querySelector(selector);
  const $$=(selector,root=pane)=>Array.from(root.querySelectorAll(selector));
  const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const title=value=>String(value??'').trim();
  const isDraft=record=>!!(record&&(record.__wikiDraft===true||String(record.__wikiDraft).toLowerCase()==='true'));
  const getRecords=name=>{
    try{let list=[];if(name==='character'&&typeof characters!=='undefined')list=characters;else if(name==='fruit'&&typeof fruits!=='undefined')list=fruits;else if(name==='reward'&&typeof rewards!=='undefined')list=rewards;else if(name==='useful'&&typeof usefulArticles!=='undefined')list=usefulArticles;else if(name==='story'&&typeof storyArcs!=='undefined')list=storyArcs;return Array.isArray(list)?list.filter(x=>!isDraft(x)):[];}catch(_){return[];}
  };
  const progressValue=()=>{const out={chapter:0,episode:0};const take=p=>{if(!p)return;out.chapter=Math.max(out.chapter,Number(p.chapter)||0);out.episode=Math.max(out.episode,Number(p.episode)||0);};try{take(window.__wikiSpoilerProgress);}catch(_){}try{take(JSON.parse(localStorage.getItem('onePieceWikiSpoilerProgressV1')||'{}'));}catch(_){}return out;};
  // Editor spoiler-audit mode is also a visual preview mode for the achievements board.
  // Everything is temporarily presented as earned without writing any achievement state.
  const isAchievementPreviewMode=()=>{try{return window.__wikiAchievementPreviewMode===true||(typeof window.__wikiSpoilerAuditMode==='function'&&window.__wikiSpoilerAuditMode()===true);}catch(_){return window.__wikiAchievementPreviewMode===true;}};
  try{if(typeof window.__wikiAchievementPreviewMode!=='boolean')window.__wikiAchievementPreviewMode=typeof window.__wikiSpoilerAuditMode==='function'&&window.__wikiSpoilerAuditMode()===true;}catch(_){}
  const favoriteCount=()=>{try{const a=JSON.parse(localStorage.getItem('onePieceWikiFavorites')||'[]');return Array.isArray(a)?new Set(a.map(String)).size:0;}catch(_){return 0;}};
  function readCustomAchievements(){
    try{if(Array.isArray(window.__wikiCustomAchievements))return window.__wikiCustomAchievements;const raw=localStorage.getItem(CUSTOM_KEY);if(raw!==null){const parsed=JSON.parse(raw);if(Array.isArray(parsed)){window.__wikiCustomAchievements=parsed;return parsed;}}}catch(_){}
    try{const backup=document.getElementById('wikiEmbeddedBackup');const data=backup?JSON.parse(backup.textContent||'{}'):{};if(Array.isArray(data.customAchievements)){window.__wikiCustomAchievements=data.customAchievements;return data.customAchievements;}}catch(_){}
    window.__wikiCustomAchievements=[];return[];
  }
  function writeCustomAchievements(items){
    const safe=Array.isArray(items)?items:[];window.__wikiCustomAchievements=safe;
    try{localStorage.setItem(CUSTOM_KEY,JSON.stringify(safe));}catch(_){}
    // Keep the normal editable snapshot current, so JSON/HTML exports include medals even before the next article edit.
    try{const raw=localStorage.getItem('onePieceWikiLocalContentV1');if(raw){const data=JSON.parse(raw);data.customAchievements=safe;data.updatedAt=new Date().toISOString();localStorage.setItem('onePieceWikiLocalContentV1',JSON.stringify(data));}}catch(_){}
    try{document.dispatchEvent(new CustomEvent('wiki:custom-achievements-updated'));}catch(_){}
  }
  const locked=(record,type)=>{
    if(!record)return false;
    try{if(typeof window.__wikiIsSpoilerActive==='function')return !!window.__wikiIsSpoilerActive(record,type);}catch(_){}
    const progress=progressValue();let chapterTarget=0,episodeTarget=0;
    const numeric=value=>{const n=Number(String(value??'').trim().replace(/[^0-9]/g,''));return Number.isFinite(n)&&n>0?Math.floor(n):0;};
    if(type==='character'){chapterTarget=numeric(record.chapter);episodeTarget=numeric(record.episode);}else if(type==='fruit'){chapterTarget=numeric(record.appearance);episodeTarget=numeric(record.episode);}else if(type==='reward'||type==='useful'){chapterTarget=numeric(record.appearance_chapter);episodeTarget=numeric(record.appearance_episode);}
    const reached=(chapterTarget>0&&progress.chapter>=chapterTarget)||(episodeTarget>0&&progress.episode>=episodeTarget);
    let speciallyHidden=false;try{speciallyHidden=type==='fruit'&&typeof hiddenFruitIds!=='undefined'&&hiddenFruitIds&&typeof hiddenFruitIds.has==='function'&&hiddenFruitIds.has(String(record.id||''));}catch(_){}
    return (!!record.__wikiSpoiler||speciallyHidden)&&!reached;
  };
  const recordsFor={character:getRecords('character'),fruit:getRecords('fruit'),reward:getRecords('reward')};
  const typeConfig={
    character:{label:'Персонажи',icon:'👒',color:'#b78ae3',typeLabel:'СОБИРАТЕЛЬ КОМАНДЫ',sagaName:'Наследник Соломенной Шляпы'},
    fruit:{label:'Плоды',icon:'🍎',color:'#e58a98',typeLabel:'ХРАНИТЕЛЬ ДЬЯВОЛЬСКИХ СИЛ',sagaName:'Коллекционер дьявольских плодов'},
    reward:{label:'Награды',icon:'☠️',color:'#e3bc65',typeLabel:'ОХОТНИК ЗА ГОЛОВАМИ',sagaName:'Пират в розыске'}
  };
  const categoryMeta={
    character:{label:'Персонажи',icon:'👒',color:'#b78ae3',section:'Особые · Персонажи'},
    fruit:{label:'Плоды',icon:'🍎',color:'#e58a98',section:'Особые · Плоды'},
    reward:{label:'Награды',icon:'💰',color:'#e3bc65',section:'Особые · Награды'},
    manga:{label:'Манга',icon:'📘',color:'#72b9e4',section:'Особые главы'},
    anime:{label:'Аниме',icon:'📺',color:'#6bbfa8',section:'Особые серии'},
    favorites:{label:'Избранное',icon:'⭐',color:'#e3bc65',section:'Избранное'},
    reading:{label:'Чтение',icon:'📖',color:'#7cc4e8',section:'Чтение'},
    special:{label:'Особые',icon:'⚓',color:'#d4a84f',section:'Особые достижения'}
  };
  let activeFilter='all';let allAchievements=[];
  const roman=n=>{const nums=[1000,900,500,400,100,90,50,40,10,9,5,4,1],chars=['M','CM','D','CD','C','XC','L','XL','X','IX','V','IV','I'];let out='';for(let i=0;i<nums.length;i++)while(n>=nums[i]){out+=chars[i];n-=nums[i];}return out||String(n);};
  
  function sagaKey(value){return title(value).toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').replace(/^сага\s+|\s+сага$/g,'').trim();}
  function sagaAchievements(type){
    // Награды больше не группируются по сагам: остаются только общие пороги количества открытых наград.
    return [];
  }
  const COLLECTION_LEVELS={
    fruit:[
      {target:10,art:'fruit_red_mushroom',name:'Первые силы'},
      {target:25,art:'fruit_red_banana',name:'Коллекционер плодов'},
      {target:50,art:'fruit_purple_apple',name:'Знаток дьявольских сил'},
      {target:80,art:'fruit_pink_dahlia',name:'Мастер плодов'},
      {target:120,art:'fruit_flame_orange',name:'Легенда дьявольских плодов'}
    ],
    character:[
      {target:25,art:'crew_wood',name:'Собиратель команды'},
      {target:50,art:'crew_iron',name:'Вербовщик пиратов'},
      {target:100,art:'crew_onyx',name:'Капитан большой команды'},
      {target:200,art:'crew_gold',name:'Легенда морей'},
      {target:300,art:'crew_gemstones',name:'Хронист мира Ван Пис'}
    ]
  };
  function collectionMilestoneAchievements(type){
    const records=recordsFor[type]||[],levels=COLLECTION_LEVELS[type]||[];
    const current=records.filter(record=>!locked(record,type)).length;
    const nextIndex=levels.findIndex(level=>level.target>current);
    const visibleCount=isAchievementPreviewMode()?levels.length:(nextIndex<0?levels.length:nextIndex+1);
    const cfg=typeConfig[type],noun=n=>type==='fruit'?ruPlural(n,'плод','плода','плодов'):ruPlural(n,'персонаж','персонажа','персонажей');
    return levels.slice(0,visibleCount).map((level,index)=>{
      const done=current>=level.target;
      return {
        id:`collection:${type}:${level.target}`,category:type,filter:type,
        section:type==='fruit'?'Коллекция плодов':'Коллекция персонажей',
        sortName:String(level.target).padStart(7,'0'),title:`Открыто ${level.target} ${noun(level.target)}`,
        subtitle:`Открой ${level.target} ${noun(level.target)} в энциклопедии`,
        typeLabel:`${cfg.typeLabel} · УРОВЕНЬ ${roman(index+1)}`,
        icon:'',color:cfg.color,done,progress:Math.min(current,level.target),total:level.target,
        progressLabel:`${current.toLocaleString('ru-RU')} / ${level.target.toLocaleString('ru-RU')}`,
        description:done?'Порог коллекции достигнут.':`До следующей медали осталось ${Math.max(0,level.target-current).toLocaleString('ru-RU')}.`,
        search:`открыто ${noun(level.target)} ${noun(5)} коллекция ${level.target} ${level.name}`,family:'collection',medalTier:index+1,medalArt:level.art
      };
    });
  }
  function deckCollectionAchievements(){
    let pr=[];try{pr=(window.__wkDeckProgress&&window.__wkDeckProgress())||[];}catch(e){}
    if(!pr.length)return [];
    const META={'':{n:'Основная',t:'Собери всю основную коллекцию колоды',c:'#d4a84f',m:'wood'},holo:{n:'Голографическая',t:'Собери всю голографическую коллекцию колоды',c:'#7ad0ff',m:'iron'},gold:{n:'Пламенная',t:'Собери всю пламенную коллекцию колоды',c:'#ff7a1a',m:'gold'},neg:{n:'Негативная',t:'Собери всю негативную коллекцию колоды',c:'#cfcfd8',m:'iron'}};
    const mk=(id,sort,title,sub,label,color,material,have,total,desc)=>({id:`deck:${id}`,category:'special',filter:'special',section:'Колода карточек',sortName:sort,title,subtitle:sub,typeLabel:label,icon:'',color,material,done:total>0&&have>=total,progress:Math.min(have,total),total:Math.max(total,1),progressLabel:`${have.toLocaleString('ru-RU')} / ${total.toLocaleString('ru-RU')}`,description:total>0&&have>=total?desc:`Осталось собрать: ${Math.max(0,total-have).toLocaleString('ru-RU')}.`,search:`колода карточки коллекция ${title}`,alwaysVisible:true,family:'deck'});
    const items=pr.map((x,i)=>{const m=META[x.v]||META[''];return mk(x.v||'base',String(i).padStart(2,'0'),`Закрыть коллекцию «${m.n}»`,m.t,'КОЛОДА · КОЛЛЕКЦИЯ',m.c,m.m,x.have,x.total,`Коллекция «${m.n}» закрыта полностью.`);});
    const th=pr.reduce((a,x)=>a+x.have,0),tt=pr.reduce((a,x)=>a+x.total,0);
    items.push(mk('all','99','Хозяин колоды','Закрой все четыре коллекции: основную, голографическую, пламенную и негативную','КОЛОДА · ВЕРШИНА','#b78ae3','gold',th,tt,'Все коллекции колоды закрыты.'));
    return items;
  }
  /* Достижения про белли и колоду: траты, доходы, наборы, покупки, переработки, ежедневные награды */
  /* Достижения верфи: данные приходят из модуля Колоды */
  function shipAchievements(all){
    let l=[];try{l=(window.__wkShipAch&&window.__wkShipAch(all===true))||[];}catch(e){return [];}
    const fm=n=>Number(n).toLocaleString('ru-RU'),preview=all===true||isAchievementPreviewMode();
    return l.map(a=>{const done=preview||!!a.done,have=preview?a.total:a.have;return{id:`ship:${a.k}`,category:'special',filter:'special',section:'Верфь',sortName:`ship${String(a.i).padStart(2,'0')}`,title:a.title,subtitle:a.sub,typeLabel:a.label,icon:'',color:a.color,material:a.material,done,progress:have,total:a.total,progressLabel:`${fm(have)} / ${fm(a.total)}`,description:done?`${a.sub}: готово. Титул «${a.title}» доступен в Колоде.`:`${a.sub}. Сейчас: ${fm(have)} из ${fm(a.total)}.`,search:`верфь корабль ${a.title}`,alwaysVisible:true,family:'ship'};});
  }
  function economyAchievements(all){
    if(!window.__wkDeckStats)return [];
    let s={};try{s=window.__wkDeckStats()||{};}catch(e){return [];}
    const fm=n=>Number(n).toLocaleString('ru-RU');
    let qz={};try{qz=(window.__wikiQuizSummary&&window.__wikiQuizSummary(localStorage.getItem('onePieceWikiQuizV1')||'{}'))||{};}catch(e){}
    const G=[
      {k:'spent',v:s.spent,label:'ЛАВКА · ТРАТЫ',color:'#e0a93b',lv:[[5000,'Мелкий торговец'],[25000,'Завсегдатай лавки'],[100000,'Купец Гранд-Лайна'],[250000,'Золотой покупатель'],[500000,'Богач Нового Мира']],sub:n=>`Потратить в лавке ${fm(n)} белли`,unit:'белли'},
      {k:'earned',v:s.earned,label:'БЕЛЛИ · ДОХОД',color:'#7bc67e',lv:[[10000,'Первая добыча'],[50000,'Сборщик белли'],[150000,'Казначей экипажа'],[400000,'Хранитель сокровищ'],[1000000,'Король белли']],sub:n=>`Получить ${fm(n)} белли: опросы, продажи, награды и проценты`,unit:'белли'},
      {k:'packs',v:s.packs,label:'КОЛОДА · НАБОРЫ',color:'#7ab8ff',lv:[[5,'Первая распаковка'],[25,'Любопытный вскрыватель'],[75,'Мастер конвертов'],[150,'Лавина наборов'],[300,'Бессменный вскрыватель']],sub:n=>`Открыть наборов: ${fm(n)}`,unit:''},
      {k:'bought',v:s.bought,label:'ЛАВКА · ПОКУПКИ',color:'#d98ad9',lv:[[1,'Первый заказ'],[5,'Постоянный клиент'],[15,'Любимец торговцев'],[40,'Оптовик'],[100,'Скупщик Лог Поза']],sub:n=>`Совершить покупок в лавке: ${fm(n)}`,unit:''},
      {k:'crafted',v:s.crafted,label:'КОЛОДА · ПЕРЕРАБОТКА',color:'#ff9a5a',lv:[[3,'Начинающий кузнец'],[10,'Алхимик повторок'],[30,'Мастер переплавки'],[75,'Кузнец судьбы'],[150,'Хранитель печи']],sub:n=>`Переработать карточки: ${fm(n)} раз`,unit:''},
      {k:'daily',v:s.daily,label:'ВХОД · НАГРАДЫ',color:'#5fd0c0',lv:[[3,'Первые три дня'],[7,'Неделя на борту'],[14,'Две недели в море'],[28,'Полный круг'],[60,'Верный экипаж']],sub:n=>`Собрать ежедневных наград: ${fm(n)}`,unit:''},
      {k:'qok',sec:'Опросы',v:qz.correct,label:'ОПРОСЫ · ВЕРНЫЕ ОТВЕТЫ',color:'#6aa9ff',lv:[[25,'Первые верные ответы'],[100,'Знаток Гранд-Лайна'],[300,'Эрудит Ван Пис'],[750,'Живая энциклопедия'],[1500,'Всезнающий Робин']],sub:n=>`Дать верных ответов в опросах: ${fm(n)}`},
      {k:'qrun',sec:'Опросы',v:qz.streak,label:'ОПРОСЫ · СЕРИЯ ПОБЕД',color:'#ff7f6e',mats:['iron','iron','gold'],lv:[[15,'Горячая серия'],[30,'Непробиваемый ум'],[50,'Безупречный навигатор']],sub:n=>`Верных ответов подряд в опросах: ${fm(n)}`}
    ];
    const items=[],mats=['wood','wood','iron','iron','gold'],preview=all===true||isAchievementPreviewMode();
    G.forEach(g=>{
      const cur=Number(g.v)||0;let count=preview?g.lv.length:1;
      while(count<g.lv.length&&cur>=g.lv[count-1][0])count++;
      for(let i=0;i<count;i++){
        const t=g.lv[i][0],name=g.lv[i][1],done=cur>=t,shown=Math.min(cur,t);
        items.push({id:`eco:${g.k}:${i+1}`,category:'special',filter:'special',section:g.sec||'Лавка и колода',sortName:`${g.k}${i+1}`,title:name,subtitle:g.sub(t),typeLabel:g.label,icon:'',color:g.color,material:(g.mats||mats)[i],done,progress:shown,total:t,progressLabel:`${fm(shown)} / ${fm(t)}`,description:done?`${g.sub(t)}: готово. Титул «${name}» доступен в Колоде.`:`Осталось: ${fm(Math.max(0,t-cur))}.`,search:`лавка колода белли опросы ${g.k} ${name}`,alwaysVisible:true,family:'eco'});
      }
    });
    return items;
  }
  let achDeckT=0;window.addEventListener('wk-deck-changed',()=>{clearTimeout(achDeckT);achDeckT=setTimeout(()=>{try{if(typeof render==='function')render();}catch(e){}},600);});
  function numberList(value){
    const matches=String(value||'').match(/\d+/g)||[];
    return matches.map(Number).filter(n=>Number.isFinite(n)&&n>0);
  }
  function sagaBounds(sagaName){
    const isFlagged=value=>value===true||value===1||String(value).toLowerCase()==='true'||String(value)==='1';
    const records=getRecords('story').filter(record=>sagaKey(record.saga||record.saga_anime)===sagaKey(sagaName))
      .filter(record=>!isFlagged(record.filler)&&!isFlagged(record.movie));
    const values=field=>records.flatMap(record=>numberList(record[field]));
    const chapterNumbers=values('chapters'),episodeNumbers=values('episodes');
    // Канонические границы саг — запасной вариант, если в данных у саги другое название
    // или её арки ещё не загружены. Без этого медали саги просто пропадали с доски.
    const fallback=SAGA_FALLBACK_BOUNDS[sagaKey(sagaName)]||{};
    return {
      startChapter:chapterNumbers.length?Math.min(...chapterNumbers):(fallback.startChapter||0),
      endChapter:chapterNumbers.length?Math.max(...chapterNumbers):(fallback.endChapter||0),
      startEpisode:episodeNumbers.length?Math.min(...episodeNumbers):(fallback.startEpisode||0),
      endEpisode:episodeNumbers.length?Math.max(...episodeNumbers):(fallback.endEpisode||0)
    };
  }
  const SAGA_FALLBACK_BOUNDS=(()=>{
    const raw={
      'Ист-Блю':[1,100,1,53],'Алабаста':[101,217,62,130],'Небесный Остров':[218,302,144,195],'Water 7':[303,441,207,325],
      'Триллер Барк':[442,489,337,381],'Великая Война':[490,597,385,516],'Остров Рыболюдей':[598,653,517,574],'Дресс Роза':[654,801,579,746],
      'Пирожный Остров':[802,908,751,889],'Страна Вано':[909,1057,890,1085],'Финальная':[1058,0,1086,0]
    };
    const out={};Object.keys(raw).forEach(name=>{const v=raw[name];out[sagaKey(name)]={startChapter:v[0],endChapter:v[1],startEpisode:v[2],endEpisode:v[3]};});
    return out;
  })();
  function sagaTrackProgress(current,start,end){
    if(!start||!end||current<start)return 0;
    const total=end-start+1;
    return Math.max(0,Math.min(1,(current-start+1)/total));
  }
  function sagaTrackLabel(current,start,end,label){
    if(!start||!end)return '';
    const shown=current<start?0:Math.min(current-start+1,end-start+1);
    return `${label}: ${shown.toLocaleString('ru-RU')} / ${(end-start+1).toLocaleString('ru-RU')}`;
  }
  const SAGA_MEDALS=[
    {name:'Ист-Блю',art:'saga_east_blue',key:'east_blue'},
    {name:'Алабаста',art:'saga_alabasta',key:'alabasta'},
    {name:'Небесный Остров',art:'saga_sky_island',key:'sky_island'},
    {name:'Water 7',art:'saga_water7',key:'water7'},
    {name:'Триллер Барк',art:'saga_thriller_bark',key:'thriller_bark'},
    {name:'Великая война',dataName:'Великая Война',art:'saga_great_war',key:'great_war'},
    {name:'Остров Рыболюдей',art:'saga_fishman_island',key:'fishman_island'},
    {name:'Дресс Роза',art:'saga_dressrosa',key:'dressrosa'},
    {name:'Пирожный Остров',art:'saga_whole_cake',key:'whole_cake'},
    {name:'Страна Вано',art:'saga_wano',key:'wano'}
  ];
  function storySagaAchievements(progress){
    const items=[];
    SAGA_MEDALS.forEach(saga=>{
      const bounds=sagaBounds(saga.dataName||saga.name);
      if(!bounds.endChapter&&!bounds.endEpisode&&!isAchievementPreviewMode())return;
      const chapterRatio=sagaTrackProgress(progress.chapter,bounds.startChapter,bounds.endChapter);
      const episodeRatio=sagaTrackProgress(progress.episode,bounds.startEpisode,bounds.endEpisode);
      const ratio=Math.max(chapterRatio,episodeRatio);
      const done=(bounds.endChapter>0&&progress.chapter>=bounds.endChapter)||(bounds.endEpisode>0&&progress.episode>=bounds.endEpisode);
      const useManga=chapterRatio>=episodeRatio&&bounds.endChapter>0;
      const route=useManga?'Манга':'Аниме';
      const trackLabel=useManga?sagaTrackLabel(progress.chapter,bounds.startChapter,bounds.endChapter,route):sagaTrackLabel(progress.episode,bounds.startEpisode,bounds.endEpisode,route);
      items.push({id:`saga-complete:${saga.key}`,alwaysVisible:true,category:'special',filter:'special',section:'Завершение саг',sortName:String(SAGA_MEDALS.indexOf(saga)).padStart(2,'0'),title:`Завершить сагу «${saga.name}»`,subtitle:`Пройди сагу «${saga.name}» до конца в манге или аниме`,typeLabel:'ПУТЬ К РАФТЕЛЮ · САГА',icon:'',color:'#d4a84f',done,progress:Math.round(ratio*100),total:100,progressLabel:trackLabel,description:done?`Сага «${saga.name}» завершена по ${useManga?'манге':'аниме'}.`:`Конец саги: глава ${bounds.endChapter||'—'} или эпизод ${bounds.endEpisode||'—'}.`,search:`завершить сагу ${saga.name} ${bounds.endChapter} ${bounds.endEpisode}`,family:'saga-complete',medalArt:saga.art});
    });
    const finalBounds=sagaBounds('Финальная');
    if(finalBounds.startChapter||finalBounds.startEpisode||isAchievementPreviewMode()){
      const chapterRatio=finalBounds.startChapter?Math.min(progress.chapter/finalBounds.startChapter,1):0;
      const episodeRatio=finalBounds.startEpisode?Math.min(progress.episode/finalBounds.startEpisode,1):0;
      const ratio=Math.max(chapterRatio,episodeRatio);
      const done=(finalBounds.startChapter>0&&progress.chapter>=finalBounds.startChapter)||(finalBounds.startEpisode>0&&progress.episode>=finalBounds.startEpisode);
      const useManga=chapterRatio>=episodeRatio&&finalBounds.startChapter>0;
      const current=useManga?progress.chapter:progress.episode,target=useManga?finalBounds.startChapter:finalBounds.startEpisode;
      // Медаль видна всегда: до начала Финальной саги показывается прогресс к ней.
      items.push({id:'saga-start:final',alwaysVisible:true,category:'special',filter:'special',section:'Завершение саг',sortName:'99',title:'Начать сагу «Финальная»',subtitle:`Достигни главы ${finalBounds.startChapter||'—'} или эпизода ${finalBounds.startEpisode||'—'}`,typeLabel:'ПУТЬ К РАФТЕЛЮ · НОВЫЙ ЭТАП',icon:'',color:'#d4a84f',done,progress:done?100:Math.round(ratio*100),total:100,progressLabel:`${useManga?'Манга':'Аниме'}: ${Math.min(current,target).toLocaleString('ru-RU')} / ${target.toLocaleString('ru-RU')}`,description:done?'Финальная сага начата.':`Начало саги: глава ${finalBounds.startChapter||'—'} или эпизод ${finalBounds.startEpisode||'—'}.`,search:`начать сагу финальная egghead ${finalBounds.startChapter} ${finalBounds.startEpisode}`,family:'saga-start',medalArt:'saga_final'});
    }
    return items;
  }
  function wantedMilestoneAchievements(){
    const records=recordsFor.reward||[];
    const current=records.filter(record=>!locked(record,'reward')).length;
    const nextIndex=WANTED_LEVELS.findIndex(level=>level.target>current);
    return WANTED_LEVELS.map((level,index)=>{
      const done=current>=level.target;
      const progress=Math.min(current,level.target);
      const art=`wanted${level.tier}`;
      return {id:`wanted:${level.target}`,category:'reward',filter:'reward',section:'Плакаты WANTED',sortName:String(level.target).padStart(7,'0'),title:level.title,subtitle:`Открой ${level.target.toLocaleString('ru-RU')} ${level.target===1?'плакат с наградой':'плакатов с наградами'}`,typeLabel:`ОХОТНИК ЗА ГОЛОВАМИ · УРОВЕНЬ ${index+1}`,icon:'☠️',color:['#a8804c','#9e793e','#7fb3d1','#c96b6b','#e2b85b','#f2d889'][level.tier-1],done,progress,total:level.target,progressLabel:`${current.toLocaleString('ru-RU')} / ${level.target.toLocaleString('ru-RU')}`,description:done?'Плакат получен в коллекцию.':`Следующая цель — ${level.target.toLocaleString('ru-RU')} доступных наград.`,search:`${level.title} wanted награды плакат ${level.target}`,family:'wanted',isWantedLevel:true,medalArt:art,publicVisible:isAchievementPreviewMode()||done||index===nextIndex};
    });
  }
  function milestoneAchievements(kind,current){
    const isManga=kind==='manga',items=[],emoji=isManga?'📘':'📺',color=isManga?'#72b9e4':'#6bbfa8';
    // Milestone thresholds use clear, memorable numbers, with the final level at the supplied current total.
    const levels=isManga?[
      {target:1,tier:1,name:'Первый шаг',art:'manga_first'},
      {target:100,tier:2,name:'Сто глав',art:'manga_100'},
      {target:250,tier:3,name:'250 глав',art:'manga_250'},
      {target:500,tier:4,name:'500 глав',art:'manga_500'},
      {target:750,tier:5,name:'750 глав',art:'manga_750'},
      {target:1000,tier:6,name:'1000 глав',art:'manga_1000'},
      {target:1180,tier:7,name:'1180 глав',art:'manga_1180'}
    ]:[
      {target:1,tier:1,name:'Первая серия',art:'anime_first'},
      {target:100,tier:2,name:'Сто серий',art:'anime_100'},
      {target:250,tier:3,name:'250 серий',art:'anime_250'},
      {target:500,tier:4,name:'500 серий',art:'anime_500'},
      {target:750,tier:5,name:'750 серий',art:'anime_750'},
      {target:1000,tier:6,name:'1000 серий',art:'anime_1000'},
      {target:1180,tier:7,name:'1180 серий',art:'anime_1180'}
    ];
    // Show all completed levels and just the next level; untouched future medals stay hidden.
    let count=isAchievementPreviewMode()?levels.length:1;
    while(count<levels.length&&current>=levels[count-1].target)count++;
    for(let index=0;index<count;index++){
      const level=levels[index],target=level.target,done=current>=target,shown=Math.min(current,target),tier=level.tier;
      const achievementTitle=isManga?`Летописец Гранд-Лайна ${roman(index+1)}`:`Покоритель Гранд-Лайна ${roman(index+1)}`;
      items.push({id:`milestone:${kind}:${target}`,category:kind,filter:kind,section:isManga?'Юбилейные главы':'Юбилейные серии',sortName:String(target).padStart(7,'0'),title:achievementTitle,subtitle:target===1?(isManga?'Прочитай первую главу манги':'Посмотри первую серию аниме'):`${isManga?'Прочитай':'Посмотри'} ${isManga?'главу':'серию'} ${target}`,typeLabel:`${isManga?'ПУТЬ ЧИТАТЕЛЯ':'ПУТЬ ЗРИТЕЛЯ'} · ${level.name.toUpperCase()}`,icon:emoji,color,done,progress:shown,total:target,progressLabel:`${Math.floor(shown)} / ${target}`,description:done?(target===1?(isManga?'Первая глава прочитана.':'Первая серия просмотрена.'):`${isManga?'Глава':'Серия'} ${target} достигнута.`):`Следующая цель — ${target}.`,search:`${achievementTitle} ${target} ${isManga?'глава манга':'серия эпизод аниме'}`,medalTier:tier,medalArt:level.art});
    }
    return items;
  }

  // Просмотренные статьи: уникальные «тип:id», которые человек открывал.
  const VIEW_LEVELS=[
    {target:10,name:'Юнга-книгочей',art:'views_1',material:'ДЕРЕВО'},
    {target:50,name:'Штурман знаний',art:'views_2',material:'МЕДЬ'},
    {target:100,name:'Корабельный летописец',art:'views_3',material:'ЖЕЛЕЗО'},
    {target:250,name:'Учёный Охары',art:'views_4',material:'ЗОЛОТО'},
    {target:500,name:'Хранитель Понеглифов',art:'views_5',material:'САМОЦВЕТЫ'}
  ];
  const FAVORITE_LEVELS=[
    {target:5,name:'Кладовая Усоппа',art:'flag_wood',material:'ДЕРЕВО'},
    {target:25,name:'Библиотека Охары',art:'flag_iron',material:'ЖЕЛЕЗО'},
    {target:100,name:'Сокровище Рафтеля',art:'flag_gold',material:'ЗОЛОТО'}
  ];
  (function(){const fb={views_1:'ship_wood',views_2:'ship_copper',views_3:'ship_iron',views_4:'ship_gold',views_5:'ship_gemstones'};const d=window.__wikiMedalArtDefaults||(window.__wikiMedalArtDefaults={});Object.keys(fb).forEach(k=>{if(!d[k])d[k]=MEDAL_ART[fb[k]]||'';if(!MEDAL_ART[k])MEDAL_ART[k]=d[k];});})();
  const viewedCount=()=>{try{const a=JSON.parse(localStorage.getItem('onePieceWikiViewedV1')||'[]');return Array.isArray(a)?new Set(a.map(String)).size:0;}catch(_){return 0;}};
  function viewAchievements(){
    const current=viewedCount(),levels=VIEW_LEVELS;
    const nextIndex=levels.findIndex(l=>l.target>current),count=isAchievementPreviewMode()?levels.length:(nextIndex<0?levels.length:nextIndex+1);
    const word=n=>(window.ruPlural?window.ruPlural(n,'статью','статьи','статей'):'статей');
    return levels.slice(0,count).map((l,index)=>({id:`views:${l.target}`,category:'reading',filter:'reading',section:'Чтение',sortName:String(l.target).padStart(7,'0'),title:l.name,subtitle:`Открой ${l.target} разных статей`,typeLabel:`ЧИТАТЕЛЬ ВИКИ · ${l.material}`,icon:'',color:'#7cc4e8',done:current>=l.target,progress:Math.min(current,l.target),total:l.target,progressLabel:`${Math.min(current,l.target)} / ${l.target}`,description:current>=l.target?'Цель выполнена.':`Прочитано ${current} ${word(current)} из ${l.target}.`,search:`чтение статьи просмотр ${l.target} ${l.name}`,medalTier:index+1,medalArt:l.art}));
  }
  function favoriteAchievements(){
    const current=favoriteCount(),levels=[5,25,100],names=['Кладовая Усоппа','Библиотека Охары','Сокровище Рафтеля'],arts=['flag_wood','flag_iron','flag_gold'],materials=['ДЕРЕВО','ЖЕЛЕЗО','ЗОЛОТО'];
    const nextIndex=levels.findIndex(n=>n>current),count=isAchievementPreviewMode()?levels.length:(nextIndex<0?levels.length:nextIndex+1);
    return levels.slice(0,count).map((target,index)=>({id:`favorites:${target}`,category:'favorites',filter:'favorites',section:'Избранное',sortName:String(target).padStart(7,'0'),title:names[index],subtitle:`Добавь ${target} ${target===1?'статью':'статей'} в избранное`,typeLabel:`СОКРОВИЩНИЦА ЗНАНИЙ · ${materials[index]}`,icon:'',color:'#e3bc65',done:current>=target,progress:Math.min(current,target),total:target,progressLabel:`${Math.min(current,target)} / ${target}`,description:current>=target?'Цель выполнена.':`В избранном ${current} ${current===1?'статья':'статей'}.`,search:`избранное коллекция ${target}`,medalTier:index+1,medalArt:arts[index]}));
  }

  function customAchievementItems(p){
    return readCustomAchievements().filter(a=>a&&typeof a==='object'&&String(a.title||'').trim()).map(a=>{
      const category=categoryMeta[a.category]?a.category:'special';
      const condition=a.conditionType==='episode'?'episode':'chapter';
      const target=Math.max(1,Math.floor(Number(a.target)||1));
      const current=condition==='episode'?p.episode:p.chapter;
      const done=current>=target,meta=categoryMeta[category],material=['wood','iron','gold'].includes(a.material)?a.material:'wood';
      return{id:`custom:${String(a.id||'')}`,category,filter:category,section:meta.section,sortName:String(a.title||''),title:String(a.title),subtitle:String(a.description||'').trim()||`${condition==='chapter'?'Дойди до главы':'Дойди до эпизода'} ${target}`,typeLabel:`${meta.label.toUpperCase()} · ${condition==='chapter'?'ГЛАВА МАНГИ':'ЭПИЗОД АНИМЕ'}`,icon:String(a.icon||meta.icon),color:/^#[0-9a-f]{6}$/i.test(String(a.color||''))?a.color:meta.color,material,done,progress:Math.min(current,target),total:target,progressLabel:`${Math.floor(current)} / ${target}`,description:done?`Условие выполнено: ${condition==='chapter'?'глава':'эпизод'} ${target}.`:`Откроется на ${condition==='chapter'?'главе':'эпизоде'} ${target}.`,search:`${a.title} ${a.description||''} ${meta.label} ${condition} ${target}`,condition,target};
    });
  }
  function allBuild(){
    recordsFor.character=getRecords('character');recordsFor.fruit=getRecords('fruit');recordsFor.reward=getRecords('reward');
    const p=progressValue();
    const groups=[...sagaAchievements('reward')];
    const collections=[...collectionMilestoneAchievements('character'),...collectionMilestoneAchievements('fruit'),...deckCollectionAchievements(),...economyAchievements(),...shipAchievements()];
    const sagas=storySagaAchievements(p);
    const wanted=wantedMilestoneAchievements();
    const milestones=[...milestoneAchievements('manga',p.chapter),...milestoneAchievements('anime',p.episode)];
    const favs=[...favoriteAchievements(),...viewAchievements()],custom=customAchievementItems(p);
    allAchievements=[...collections,...sagas,...groups,...wanted,...milestones,...favs,...custom];
    const previewMode=isAchievementPreviewMode();
    if(previewMode){
      allAchievements=allAchievements.map(item=>{
        const total=Math.max(1,Number(item.total)||Number(item.progress)||1);
        return {...item,done:true,publicVisible:true,progress:total,total,
          progressLabel:`${total.toLocaleString('ru-RU')} / ${total.toLocaleString('ru-RU')}`,
          description:'Получено в режиме проверки. Это временный предпросмотр — прогресс достижений не сохранён.'};
      });
    }
    return{p,groups,collections,sagas,wanted,milestones,favs,custom,previewMode};
  }
  /* Список достижений для наград белли: только настоящие (не режим предпросмотра) */
  /* Титулы: красивые названия без спойлеров. Сюжетные арки по имени не называем. */
  const TTL_SAGA={east_blue:'Покинувший родное море',alabasta:'Странник Гранд-Лайна',sky_island:'Бывалый мореход',water7:'Штурман дальних вод',thriller_bark:'Закалённый пират',great_war:'Ветеран штормов',fishman_island:'Морской волк',dressrosa:'Гроза морей',whole_cake:'Легенда горизонта',wano:'Эпический мореход'};
  const TTL_DECK={base:'Хранитель колоды',holo:'Сияющий коллекционер',gold:'Огненный коллекционер',neg:'Коллекционер теней',all:'Хозяин колоды'};
  /* v536: титулы — звания для человека: без названий предметов и римских цифр */
  const TTL_FIX={'Кладовая Усоппа':'Собиратель закладок','Библиотека Охары':'Хранитель закладок','Сокровище Рафтеля':'Смотритель библиотеки','Первые силы':'Вкусивший плод','Коллекционер плодов':'Охотник за плодами','Первый плакат':'Следопыт розыска','Первая добыча':'Добытчик','Первая распаковка':'Распаковщик','Первый заказ':'Новый клиент','Первые три дня':'Новичок на борту','Лавина наборов':'Повелитель наборов','Неделя на борту':'Бывалый юнга','Две недели в море':'Морской странник','Полный круг':'Завсегдатай палубы','Верный экипаж':'Верный член экипажа'};
  ['Юнга-читатель','Читатель-матрос','Читатель-штурман','Летописец Гранд-Лайна','Хранитель страниц','Мудрец Охары','Хранитель всех глав'].forEach((n,i)=>{TTL_FIX['Летописец Гранд-Лайна '+['I','II','III','IV','V','VI','VII'][i]]=n;});
  ['Юнга-зритель','Зритель-матрос','Зритель-штурман','Покоритель Гранд-Лайна','Хранитель эпизодов','Ветеран экрана','Хранитель всех серий'].forEach((n,i)=>{TTL_FIX['Покоритель Гранд-Лайна '+['I','II','III','IV','V','VI','VII'][i]]=n;});
  window.__wkTtlFix=function(s){s=String(s||'');return TTL_FIX[s]||s;};
  /* v536: титулы по статусам из фильтра Персонажей. Открываются, когда человек увидел статус в деле: прочитал статьи нескольких персонажей с ним (3, а если таких меньше, то всех) */
  window.__wkTitleExtra=function(){
    try{
      const ch=(typeof characters!=='undefined'&&Array.isArray(characters))?characters:[];
      let seen=[];try{seen=JSON.parse(localStorage.getItem('onePieceWikiViewedV1')||'[]');}catch(_){}
      const viewed=new Set((Array.isArray(seen)?seen:[]).map(String));
      const by={};
      ch.forEach(c=>{String(c.status||'').split(',').map(s=>s.trim()).filter(Boolean).forEach(s=>{(by[s]=by[s]||[]).push(String(c.id));});});
      return Object.keys(by).map(s=>{const ids=by[s],need=Math.min(3,ids.length),have=ids.filter(i=>viewed.has('character:'+i)).length;return{id:'ttl-status:'+s,done:have>=need,total:need,have:have,cat:'status',tier:0,title:s,tt:s.slice(0,60),ak:'',n:ids.length};}).filter(x=>x.n>=3).sort((a,b)=>b.n-a.n);
    }catch(e){return [];}
  };
  function ttlName(a){
    const id=String(a.id||''),p=id.split(':');
    try{
      if(p[0]==='collection'){const l=(COLLECTION_LEVELS[p[1]]||[]).find(x=>String(x.target)===p[2]);if(l&&l.name)return l.name;}
      if(p[0]==='deck'&&TTL_DECK[p[1]||'base'])return TTL_DECK[p[1]||'base'];
      if(p[0]==='saga-complete'&&TTL_SAGA[p[1]])return TTL_SAGA[p[1]];
      if(id==='saga-start:final')return 'Идущий до конца';
    }catch(e){}
    return window.__wkTtlFix(String(a.title||''));
  }

  window.__wkAchList=function(){try{const d=allBuild();if(d.previewMode)return null;return allAchievements.map(a=>({id:String(a.id),done:!!a.done,total:Number(a.total)||0,cat:String(a.category||''),tier:Number(a.medalTier)||0,title:String(a.title||''),tt:ttlName(a).slice(0,60),ak:(function(){try{return String(artKey(a)||'');}catch(e){return '';}})()}));}catch(e){return null;}};
  window.__wkAchArt=function(k){try{return MEDAL_ART[k]||'';}catch(e){return '';}};
  function artKey(item){
    if(String(item.id||'').indexOf('custom:')===0){const cid=String(item.id).slice(7);const src=readCustomAchievements().find(a=>String(a.id)===cid);if(src&&src.image){const k='customimg:'+cid;MEDAL_ART[k]=src.image;return k;}}
    if(/^(deck|eco|ship):/.test(String(item.id||''))&&MEDAL_ART['ach:'+item.id])return 'ach:'+item.id;
    if(item.material&&['wood','iron','gold'].includes(item.material))return `custom_${item.material}`;
    if(item.medalArt&&MEDAL_ART[item.medalArt])return item.medalArt;
    if(item.isWantedLevel&&item.medalArt)return item.medalArt;
    const category=item.category;
    if(category==='character')return 'strawhat';
    if(category==='fruit')return 'fruit';
    if(category==='reward'){
      const ratio=item.total>0?item.progress/item.total:0;
      return `wanted${Math.max(1,Math.min(5,Math.ceil(ratio*5)))}`;
    }
    if(category==='manga'||category==='anime')return 'ship';
    if(category==='favorites')return 'flag';
    return 'custom_wood';
  }
  function attachArtImages(root){
    (root||document).querySelectorAll('[data-medal-art-key]').forEach(node=>{
      const key=node.getAttribute('data-medal-art-key'),img=node.querySelector('img');
      if(img&&MEDAL_ART[key]&&img.dataset.artLoaded!==key){img.src=MEDAL_ART[key];img.dataset.artLoaded=key;}
    });
  }
  function medal(item){
    const key=artKey(item),wanted=key.startsWith('wanted'),tier=Number(item.medalTier)||0;
    return `<div class="achievement-medal ${wanted?'is-wanted':''} ${item.category==='manga'||item.category==='anime'?'is-milestone':''} ${item.category==='favorites'?'is-favorite-medal':''} ${wanted&&!item.done?'is-wanted-locked':''}" data-medal-art-key="${key}" data-medal-tier="${tier}" role="button" tabindex="0" aria-label="Открыть изображение медали: ${escape(item.title)}" style="--achievement-color:${item.color}"><img class="achievement-medal-image" alt="">${wanted&&item.done?'<span class="achievement-wanted-label">WANTED</span><span class="achievement-wanted-subtitle">DEAD OR ALIVE</span>':''}${item.isWantedLevel&&item.done?`<span class="achievement-wanted-level">${WANTED_LEVELS.findIndex(x=>x.target===item.total)+1}</span>`:''}</div>`;
  }
  function card(item){
    const pct=item.total>0?Math.max(0,Math.min(100,item.progress/item.total*100)):0;
    return `<article class="achievement-card ${item.done?'is-earned':''}" style="--achievement-color:${item.color}" data-achievement-card="${escape(item.id)}" data-achievement-filter-value="${escape(item.filter)}" data-achievement-earned="${item.done?'true':'false'}" data-achievement-search="${escape(`${item.title} ${item.subtitle} ${item.section} ${item.search||''}`.toLocaleLowerCase('ru'))}">
      ${medal(item)}<div class="achievement-copy"><div class="achievement-type">${escape(item.typeLabel)}</div><h4 class="achievement-title">${escape(item.title)}</h4><p class="achievement-desc">${escape(item.subtitle)}</p>
      <div class="achievement-progress-top"><span>Прогресс</span><strong>${escape(plabel(item))}</strong></div><div class="achievement-progress-track" role="progressbar" aria-label="${escape(item.title)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><div class="achievement-progress-fill" style="width:${pct.toFixed(2)}%"></div></div>
      <div class="achievement-status">${item.done?'Получено':'В процессе'}</div></div></article>`;
  }
  function plabel(item){const l=String(item.progressLabel||'');if(!item.done)return l;const m=l.match(/^\d[\d\s\u00a0.,]*?\s*\/\s*(\d[\d\s\u00a0.,]*)$/);return m?m[1]+' / '+m[1]:l;}
  function render(){return window.__wkLazy?window.__wkLazy('cabinPaneArcStats',renderNow):renderNow();}
  /* Живой подсчёт медалей (та же выборка, что в renderNow), чтобы не читать устаревший текст, «запечённый» в файл */
  let achCountMemo=null;
  window.__wkAchCountReset=()=>{achCountMemo=null;};
  ['wk-deck-changed','wiki:cloud-ready','wiki:spoiler-progress-restored','storage'].forEach(ev=>window.addEventListener(ev,()=>{achCountMemo=null;}));
  window.__wkAchCount=function(){if(achCountMemo)return {got:achCountMemo.got,all:achCountMemo.all};try{const d=allBuild(),pm=!!d.previewMode;const v=allAchievements.filter(item=>pm||(item.publicVisible!==false&&(item.alwaysVisible||Number(item.progress)>0||item.done)));const r={got:v.filter(a=>a.done).length,all:v.length};const mm=achCountMemo=r;setTimeout(()=>{if(achCountMemo===mm)achCountMemo=null;},2000);return {got:r.got,all:r.all};}catch(e){return null;}};
  function renderNow(){
    if(typeof window.__wkDeckStats!=='function'&&typeof window.__wkDeckProgress!=='function'&&(renderNow.__r=(renderNow.__r||0)+1)<8)setTimeout(render,700);
    const data=allBuild(),p=data.p,fcount=favoriteCount(),previewMode=!!data.previewMode;
    const previewNotice=$('#achievementPreviewNotice');if(previewNotice)previewNotice.hidden=!previewMode;
    const visibleAchievements=allAchievements.filter(item=>previewMode||(item.publicVisible!==false&&(item.alwaysVisible||Number(item.progress)>0||item.done)));
    const earned=visibleAchievements.filter(a=>a.done).length,total=visibleAchievements.length;
    $('#achievementOverview').innerHTML=`<article class="achievement-stat"><div class="achievement-stat-label"><span>Получено медалей</span></div><strong class="achievement-stat-value">${earned} / ${total}</strong></article><article class="achievement-stat"><div class="achievement-stat-label"><span>Прогресс истории</span></div><strong class="achievement-stat-value">${p.chapter.toLocaleString('ru-RU')} / ${p.episode.toLocaleString('ru-RU')}</strong><div class="achievement-stat-label">главы / серии</div></article><article class="achievement-stat"><div class="achievement-stat-label"><span>В избранном</span></div><strong class="achievement-stat-value">${fcount.toLocaleString('ru-RU')}</strong><div class="achievement-stat-label">сохранённых статей</div></article>`;
    const query=String($('#achievementSearch')?.value||'').trim().toLocaleLowerCase('ru'),hideEarned=!!$('#achievementHideEarned')?.checked;
    const filtered=visibleAchievements.filter(item=>{
      if(hideEarned&&item.done&&!previewMode)return false;
      if(activeFilter!=='all'&&item.filter!==activeFilter)return false;
      return !query||`${item.title} ${item.subtitle} ${item.section} ${item.search||''}`.toLocaleLowerCase('ru').includes(query);
    });
    const sectionOrder=['Коллекция персонажей','Коллекция плодов','Завершение саг','Саги · Награды','Плакаты WANTED','Юбилейные главы','Юбилейные серии','Избранное','Особые · Персонажи','Особые · Плоды','Особые · Награды','Особые главы','Особые серии','Особые достижения'];
    const sections=[];sectionOrder.forEach(name=>{const entries=filtered.filter(x=>x.section===name);if(entries.length)sections.push({name,entries});});
    filtered.forEach(item=>{if(!sectionOrder.includes(item.section)&&!sections.some(s=>s.name===item.section))sections.push({name:item.section,entries:filtered.filter(x=>x.section===item.section)});});
    $('#achievementSections').innerHTML=sections.length?sections.map(section=>`<section class="achievement-section"><div class="achievement-section-head"><h3>${escape(section.name)}</h3><span class="achievement-section-count">${section.entries.filter(x=>x.done).length} из ${section.entries.length} получено</span></div><div class="achievement-grid">${section.entries.map(card).join('')}</div></section>`).join(''):`<div class="achievement-empty">Нет подходящих достижений. Отключи фильтр или измени запрос.</div>`;
    attachArtImages($('#achievementSections'));
  }
  // Mobile-safe filter handling. Use the button's own currentTarget/value instead of
  // relying on event.target.closest(), which can be unreliable in embedded Android WebViews.
  function setAchievementFilter(value){
    value=String(value||'all');
    if(!['all','character','fruit','reward','manga','anime','favorites','reading','special'].includes(value))value='all';
    activeFilter=value;
    const root=$('#achievementFilters');
    if(root)root.querySelectorAll('button[data-achievement-filter]').forEach(button=>{
      const selected=button.getAttribute('data-achievement-filter')===value;
      button.setAttribute('aria-pressed',selected?'true':'false');
      button.classList.toggle('is-active',selected);
    });
    render();
  }
  window.__wikiSetAchievementFilter=value=>setAchievementFilter(value);
  const achievementFilterRoot=$('#achievementFilters');
  if(achievementFilterRoot){
    achievementFilterRoot.querySelectorAll('button[data-achievement-filter]').forEach(button=>{
      const value=button.getAttribute('data-achievement-filter');
      // pointerup is the primary Android/Telegram WebView path; click remains the desktop fallback.
      button.addEventListener('pointerup',event=>{
        if(event.pointerType==='touch'||event.pointerType==='pen')setAchievementFilter(value);
      },{capture:true,passive:true});
      button.addEventListener('touchend',()=>setAchievementFilter(value),{capture:true,passive:true});
      button.addEventListener('click',event=>{
        event.stopPropagation();
        setAchievementFilter(value);
      },{capture:true});
    });
    // Fallback for WebViews that retarget touch events to a text node or wrapper.
    const filterFromPath=event=>{
      const path=typeof event.composedPath==='function'?event.composedPath():[];
      for(const node of path){
        if(node&&node.nodeType===1&&node.matches?.('#achievementFilters button[data-achievement-filter]'))return node;
      }
      const target=event.target?.nodeType===1?event.target:event.target?.parentElement;
      return target?.closest?.('#achievementFilters button[data-achievement-filter]')||null;
    };
    window.addEventListener('click',event=>{
      const button=filterFromPath(event);if(!button)return;
      setAchievementFilter(button.getAttribute('data-achievement-filter'));
    },{capture:true});
  }
  $('#achievementSearch')?.addEventListener('input',render);
  const hideEarned=$('#achievementHideEarned');try{hideEarned.checked=localStorage.getItem(HIDE_KEY)==='true';}catch(_){}
  hideEarned?.addEventListener('change',()=>{try{localStorage.setItem(HIDE_KEY,String(hideEarned.checked));}catch(_){}render();});
  tab.addEventListener('click',()=>setTimeout(render,0));
  tab.addEventListener('keydown',event=>{if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;event.preventDefault();const tabs=Array.from(cabin.querySelectorAll('[data-cabin-tab]'));const i=tabs.indexOf(tab);const next=tabs[(i+(event.key==='ArrowRight'?1:tabs.length-1))%tabs.length];next?.focus();next?.click();});
  document.addEventListener('wiki:cabin-progress-open',render);window.addEventListener('wiki:spoiler-progress-restored',render);document.addEventListener('wiki:custom-achievements-updated',render);document.addEventListener('wiki:spoiler-audit-mode-changed',event=>{if(event&&event.detail&&typeof event.detail.enabled==='boolean')window.__wikiAchievementPreviewMode=event.detail.enabled;render();setTimeout(render,0);});
  window.addEventListener('storage',event=>{if(!event.key||['onePieceWikiFavorites','onePieceWikiSpoilerProgressV1','onePieceWikiLocalContentV1',CUSTOM_KEY].includes(event.key))render();});
  document.addEventListener('click',event=>{if(event.target?.closest?.('[data-favorite-type],.favorite-list-toggle,.favorite-toggle,.favorite-star,#wikiSpoilerProgressSave,#wikiEditorSave,[data-spoiler-save-progress]'))setTimeout(render,180);},true);
  document.addEventListener('change',event=>{if(event.target?.matches?.('#wikiSpoilerProgressChapter,#wikiSpoilerProgressEpisode,#wikiSpoilerAuditMode'))setTimeout(render,180);},true);
  document.addEventListener('click',event=>{if(event.target?.closest?.('[data-spoiler-show-all-global],#wikiSpoilerShowAllBtn'))setTimeout(render,0);},true);

  // Add a medal builder to the existing article editor. Achievements are global wiki data,
  // but the builder lives in the editor and can add, edit or delete them without altering an article.
  function mountAchievementEditor(){
    const host=document.getElementById('wikiEditorForm');if(!host)return;
    const mount=host.querySelector('#wikiEditorAchievementManagerMount');if(!mount||mount.querySelector('.wiki-editor-achievements'))return;
    const section=document.createElement('section');section.className='wiki-editor-achievements';section.id='wikiEditorAchievements';
    section.innerHTML=`<div class="wiki-editor-achievements-head"><div><div class="wiki-editor-achievements-kicker">НАГРАДЫ И МЕДАЛИ</div><h3>Достижения энциклопедии</h3><p>Создавай особые достижения и задавай условие открытия по главе манги или эпизоду аниме. Они сохраняются вместе с данными Wiki.</p></div><button type="button" class="wiki-editor-achievement-new" id="wikiAchievementCreate">＋ Новое достижение</button></div><div class="wiki-editor-achievement-list" id="wikiAchievementEditorList"></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Коллекция WANTED · 5 уровней</strong><small>Незавершённые уровни скрыты в публичной доске, пока не наступит их очередь. Все заготовки остаются видны здесь. Ориентир 1 567 — ориентировочное число персонажей в списке голосования WT100.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiWantedPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Коллекция персонажей · 5 уровней</strong><small>Общий счётчик всех доступных персонажей — без группировки по сагам и аркам.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiCharacterPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Коллекция плодов · 5 уровней</strong><small>Общий счётчик доступных дьявольских плодов — без группировки по сагам и аркам.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiFruitPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Сюжетные саги · 11 достижений</strong><small>Все 11 медалей всегда видны на доске; незавершённые саги показаны с прогрессом.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiSagaPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Избранное · 3 достижения</strong><small>За статьи, сохранённые в избранное.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiFavoritePresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Чтение · 5 достижений</strong><small>За разные открытые статьи (каждая считается один раз).</small></div></div><div class="wiki-editor-wanted-grid" id="wikiViewsPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Юбилейные главы · 7 достижений</strong><small>Путь читателя: за прочитанные главы манги.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiMangaPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Юбилейные серии · 7 достижений</strong><small>Путь зрителя: за просмотренные серии аниме.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiAnimePresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Колода · коллекции · 5 достижений</strong><small>Закрыть основную, голографическую, пламенную и негативную коллекции, плюс общая вершина.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiDeckPresetList"></div></div><div class="wiki-editor-wanted-presets"><div class="wiki-editor-wanted-presets-head"><div><strong>Белли и колода · 30 достижений</strong><small>Шесть линий по пять уровней: траты в лавке, доход, наборы, покупки, переработка и ежедневные награды. Титулы открываются в Колоде.</small></div></div><div class="wiki-editor-wanted-grid" id="wikiEconomyPresetList"></div></div><div class="wiki-editor-achievement-form" id="wikiAchievementEditForm" hidden>
      <div class="wiki-editor-achievement-form-title" id="wikiAchievementFormTitle">Новое достижение</div>
      <div class="wiki-editor-achievement-fields">
        <label class="wiki-editor-achievement-field wide"><span>Название достижения</span><input id="wikiAchievementTitle" maxlength="100" placeholder="Например, Воля наследника"></label>
        <label class="wiki-editor-achievement-field wide"><span>Описание / условие</span><textarea id="wikiAchievementDescription" rows="2" maxlength="240" placeholder="Например, доберись до главы, в которой меняется ход истории"></textarea></label>
        <label class="wiki-editor-achievement-field"><span>Вкладка достижений</span><select id="wikiAchievementCategory"><option value="character">Персонажи</option><option value="fruit">Плоды</option><option value="reward">Награды</option><option value="manga">Манга</option><option value="anime">Аниме</option><option value="favorites">Избранное</option><option value="special">Особые достижения</option></select></label>
        <label class="wiki-editor-achievement-field"><span>Условие открытия</span><select id="wikiAchievementCondition"><option value="chapter">Достичь главы манги</option><option value="episode">Достичь эпизода аниме</option></select></label>
        <label class="wiki-editor-achievement-field"><span>Номер главы / эпизода</span><input id="wikiAchievementTarget" type="number" min="1" step="1" inputmode="numeric" placeholder="100"></label>
        <label class="wiki-editor-achievement-field"><span>Материал основы</span><select id="wikiAchievementMaterial"><option value="wood">Деревянная — мореходная</option><option value="iron">Железная — стальная</option><option value="gold">Золотая — легендарная</option></select></label>
        <label class="wiki-editor-achievement-field"><span>Цвет акцента</span><input id="wikiAchievementColor" type="color" value="#d4a84f"></label>
        <label class="wiki-editor-achievement-field wide"><span>Своя картинка медали (необязательно)</span><span class="wk-medal-input"><input id="wikiAchievementImage" placeholder="Ссылка на изображение или вставьте картинку (Ctrl+V)"><img id="wikiAchievementImagePreview" alt="" hidden></span><small class="wk-medal-hint">Пусто — будет медаль по материалу основы. Можно вставить изображение из буфера или перетащить файл.</small></label>
      </div>
      <div class="wiki-editor-achievement-actions"><span id="wikiAchievementFormStatus" role="status"></span><button type="button" class="wiki-editor-achievement-cancel" id="wikiAchievementCancel">Отмена</button><button type="button" class="wiki-editor-achievement-save" id="wikiAchievementSave">Сохранить медаль</button></div>
    </div>`;
    mount.appendChild(section);
    const byId=id=>section.querySelector('#'+id);let editingAchievementId=null;
    function renderList(){
      const list=byId('wikiAchievementEditorList'),items=readCustomAchievements();
      list.innerHTML=items.length?items.map(a=>{const meta=categoryMeta[a.category]||categoryMeta.special,cond=a.conditionType==='episode'?'эпизод':'глава',material=['wood','iron','gold'].includes(a.material)?a.material:'wood';const artK=a.image?(MEDAL_ART["customimg:"+a.id]=a.image,"customimg:"+a.id):"custom_"+material;return `<div class="wiki-editor-achievement-row"><span class="wiki-editor-achievement-medal" data-medal-art-key="${artK}"><img alt=""></span><div class="wiki-editor-achievement-row-copy"><strong>${escape(a.title||'Без названия')}</strong><small>${escape(meta.label)} · ${escape(cond)} ${escape(a.target||'—')} · ${material==='wood'?'дерево':material==='iron'?'железо':'золото'}</small></div><button type="button" data-achievement-edit="${escape(a.id)}">Изменить</button><button type="button" class="remove" data-achievement-delete="${escape(a.id)}" aria-label="Удалить достижение">Удалить</button></div>`;}).join(''):'<div class="wiki-editor-achievement-empty">Пользовательских достижений пока нет. Нажми «Новое достижение», чтобы создать первое.</div>';
      attachArtImages(list);
    }
    function renderWantedPresets(){
      const list=byId('wikiWantedPresetList');if(!list)return;
      list.innerHTML=WANTED_LEVELS.map((level,index)=>`<div class="wiki-editor-wanted-item" data-medal-art-key="wanted${level.tier}"><img class="wiki-editor-wanted-image" alt=""><div class="wiki-editor-wanted-copy"><strong>${escape(level.title)}</strong><small>цель: ${level.target.toLocaleString('ru-RU')}</small></div><button type="button" class="wk-medal-change" data-medal-change="wanted${level.tier}" title="Сменить картинку">🖼</button></div>`).join('');
      list.querySelectorAll('[data-medal-art-key]').forEach(node=>{const key=node.getAttribute('data-medal-art-key'),img=node.querySelector('img');if(img&&MEDAL_ART[key])img.src=MEDAL_ART[key];});
    }
    function renderFixedAchievementPresets(){
      const characterList=byId('wikiCharacterPresetList'),fruitList=byId('wikiFruitPresetList'),sagaList=byId('wikiSagaPresetList');
      const fill=(list,items)=>{if(!list)return;list.innerHTML=items.map(item=>`<div class="wiki-editor-wanted-item" data-medal-art-key="${escape(item.art)}"><img class="wiki-editor-wanted-image" alt=""><div class="wiki-editor-wanted-copy"><strong>${escape(item.title)}</strong><small>${escape(item.detail||'встроенное достижение')}</small></div><button type="button" class="wk-medal-change" data-medal-change="${escape(item.art)}" title="Сменить картинку">🖼</button></div>`).join('');list.querySelectorAll('[data-medal-art-key]').forEach(node=>{const key=node.getAttribute('data-medal-art-key'),img=node.querySelector('img');if(img&&MEDAL_ART[key])img.src=MEDAL_ART[key];});};
      fill(characterList,COLLECTION_LEVELS.character.map(level=>({art:level.art,title:`Открыто ${ruCount(level.target,'персонаж','персонажа','персонажей')}`,detail:level.name})));
      fill(fruitList,COLLECTION_LEVELS.fruit.map(level=>({art:level.art,title:`Открыто ${ruCount(level.target,'плод','плода','плодов')}`,detail:level.name})));
      const presets=SAGA_MEDALS.map(saga=>({art:saga.art,title:`Завершить сагу «${saga.name}»`,detail:'конец по манге или аниме'}));presets.push({art:'saga_final',title:'Начать сагу «Финальная»',detail:'старт по манге или аниме'});fill(sagaList,presets);
      fill(byId('wikiFavoritePresetList'),FAVORITE_LEVELS.map(l=>({art:l.art,title:l.name,detail:`${l.target} статей в избранном`})));
      fill(byId('wikiViewsPresetList'),VIEW_LEVELS.map(l=>({art:l.art,title:l.name,detail:`открыть ${l.target} разных статей`})));
      const romanN=n=>['I','II','III','IV','V','VI','VII','VIII'][n]||String(n+1);
      fill(byId('wikiMangaPresetList'),[[1,'first'],[100,'100'],[250,'250'],[500,'500'],[750,'750'],[1000,'1000'],[1180,'1180']].map(([t,a],i)=>({art:'manga_'+a,title:'Летописец Гранд-Лайна '+romanN(i),detail:t===1?'первая глава':'глава '+t})));
      const dot=(list,items)=>{if(!list)return;list.innerHTML=items.map(it=>`<div class="wiki-editor-wanted-item"><span class="wk-ach-dot" style="--c:${escape(it.color)}" aria-hidden="true"></span><div class="wiki-editor-wanted-copy"><strong>${escape(it.title)}</strong><small>${escape(it.detail)}</small></div></div>`).join('');};
      const fillAch=(list,items)=>{if(!list)return;list.innerHTML=items.map(it=>{const key='ach:'+it.id,def=MEDAL_ART['custom_'+it.material]||'';(window.__wikiMedalArtDefaults||(window.__wikiMedalArtDefaults={}))[key]=def;return `<div class="wiki-editor-wanted-item" data-medal-art-key="${escape(key)}"><img class="wiki-editor-wanted-image" alt="" src="${escape(MEDAL_ART[key]||def)}"><div class="wiki-editor-wanted-copy"><strong>${escape(it.title)}</strong><small>${escape(it.detail)}</small></div><button type="button" class="wk-medal-change" data-medal-change="${escape(key)}" title="Сменить картинку">🖼</button></div>`;}).join('');};
      fillAch(byId('wikiDeckPresetList'),[['base','Основная','Закрыть всю основную коллекцию','wood'],['holo','Голографическая','Закрыть всю голографическую коллекцию','iron'],['gold','Пламенная','Закрыть всю пламенную коллекцию','gold'],['neg','Негативная','Закрыть всю негативную коллекцию','iron']].map(([k,n,d,m])=>({id:'deck:'+k,title:`Закрыть коллекцию «${n}»`,detail:d,material:m})).concat([{id:'deck:all',title:'Хозяин колоды',detail:'закрыть все четыре коллекции',material:'gold'}]));
      try{fillAch(byId('wikiEconomyPresetList'),economyAchievements(true).concat(shipAchievements(true)).map(a=>({id:a.id,title:a.title,detail:`${a.typeLabel} · ${a.subtitle}`,material:a.material})));}catch(e){}
      fill(byId('wikiAnimePresetList'),[[1,'first'],[100,'100'],[250,'250'],[500,'500'],[750,'750'],[1000,'1000'],[1180,'1180']].map(([t,a],i)=>({art:'anime_'+a,title:'Покоритель Гранд-Лайна '+romanN(i),detail:t===1?'первая серия':'серия '+t})));
    }
    function resetForm(){editingAchievementId=null;byId('wikiAchievementFormTitle').textContent='Новое достижение';byId('wikiAchievementTitle').value='';byId('wikiAchievementDescription').value='';byId('wikiAchievementCategory').value='special';byId('wikiAchievementCondition').value='chapter';byId('wikiAchievementTarget').value='';byId('wikiAchievementMaterial').value='wood';byId('wikiAchievementColor').value='#d4a84f';byId('wikiAchievementImage').value='';wkPreview();byId('wikiAchievementFormStatus').textContent='';byId('wikiAchievementEditForm').hidden=true;}
    function startEdit(item){editingAchievementId=item?.id||null;byId('wikiAchievementFormTitle').textContent=item?'Редактирование достижения':'Новое достижение';byId('wikiAchievementTitle').value=item?.title||'';byId('wikiAchievementDescription').value=item?.description||'';byId('wikiAchievementCategory').value=categoryMeta[item?.category]?item.category:'special';byId('wikiAchievementCondition').value=item?.conditionType==='episode'?'episode':'chapter';byId('wikiAchievementTarget').value=item?.target||'';byId('wikiAchievementMaterial').value=['wood','iron','gold'].includes(item?.material)?item.material:'wood';byId('wikiAchievementColor').value=/^#[0-9a-f]{6}$/i.test(String(item?.color||''))?item.color:'#d4a84f';byId('wikiAchievementEditForm').hidden=false;byId('wikiAchievementTitle').focus();}
    function wkPreview(){const v=byId('wikiAchievementImage').value.trim(),im=byId('wikiAchievementImagePreview');if(v&&/^(https?:\/\/|data:image\/)/i.test(v)){im.src=v;im.hidden=false;}else{im.hidden=true;im.removeAttribute('src');}}
    const __startEdit=startEdit;startEdit=function(item){__startEdit(item);byId('wikiAchievementImage').value=item&&item.image||'';wkPreview();};
    byId('wikiAchievementImage').addEventListener('input',wkPreview);
    if(window.__wikiMedalImageInput)window.__wikiMedalImageInput(byId('wikiAchievementImage'),wkPreview);
    byId('wikiAchievementCreate').addEventListener('click',()=>startEdit(null));byId('wikiAchievementCancel').addEventListener('click',resetForm);
    section.addEventListener('click',event=>{
      const chg=event.target.closest('[data-medal-change]');if(chg&&window.__wikiOpenMedalArtEditor){window.__wikiOpenMedalArtEditor(chg.closest('.wiki-editor-wanted-item'),chg.getAttribute('data-medal-change'),MEDAL_ART);return;}
      const edit=event.target.closest('[data-achievement-edit]');if(edit){const item=readCustomAchievements().find(a=>String(a.id)===edit.dataset.achievementEdit);if(item)startEdit(item);return;}
      const del=event.target.closest('[data-achievement-delete]');if(del){const item=readCustomAchievements().find(a=>String(a.id)===del.dataset.achievementDelete);if(!item||!confirm(`Удалить достижение «${item.title}»?`))return;writeCustomAchievements(readCustomAchievements().filter(a=>String(a.id)!==String(item.id)));renderList();if(editingAchievementId===item.id)resetForm();return;}
      });
    byId('wikiAchievementSave').addEventListener('click',()=>{
      const name=byId('wikiAchievementTitle').value.trim(),description=byId('wikiAchievementDescription').value.trim(),category=byId('wikiAchievementCategory').value,conditionType=byId('wikiAchievementCondition').value,target=Math.floor(Number(byId('wikiAchievementTarget').value)),material=['wood','iron','gold'].includes(byId('wikiAchievementMaterial').value)?byId('wikiAchievementMaterial').value:'wood',color=byId('wikiAchievementColor').value;
      if(!name){byId('wikiAchievementFormStatus').textContent='Укажи название достижения.';byId('wikiAchievementTitle').focus();return;}
      if(!Number.isFinite(target)||target<1){byId('wikiAchievementFormStatus').textContent='Номер главы или эпизода должен быть не меньше 1.';byId('wikiAchievementTarget').focus();return;}
      if(!categoryMeta[category]){byId('wikiAchievementFormStatus').textContent='Выбери вкладку достижений.';return;}
      const items=readCustomAchievements(),existing=items.find(a=>String(a.id)===String(editingAchievementId));
      const image=byId('wikiAchievementImage').value.trim();if(image&&!/^(https?:\/\/|data:image\/)/i.test(image)){byId('wikiAchievementFormStatus').textContent='Картинка должна быть ссылкой (https://…) или вставленным изображением.';return;}
      const next={id:editingAchievementId||`achievement-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,title:name,description,category,conditionType:conditionType==='episode'?'episode':'chapter',target,material,color,image,createdAt:existing?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};
      const result=editingAchievementId?items.map(a=>String(a.id)===String(editingAchievementId)?next:a):[...items,next];writeCustomAchievements(result);renderList();resetForm();
    });
    renderList();renderWantedPresets();renderFixedAchievementPresets();
  }
  window.addEventListener('wiki:open-achievements-manager',()=>setTimeout(mountAchievementEditor,0));
  if(typeof MutationObserver!=='undefined'){const editorObserver=new MutationObserver(()=>{const current=document.getElementById('wikiEditorForm');if(current&&current.querySelector('#wikiEditorAchievementManagerMount')&&!current.querySelector('.wiki-editor-achievements'))setTimeout(mountAchievementEditor,0);});editorObserver.observe(document.documentElement,{childList:true,subtree:true});}
  setTimeout(mountAchievementEditor,0);

  const backup=document.getElementById('wikiEmbeddedBackup');if(backup&&typeof MutationObserver!=='undefined'){const observer=new MutationObserver(()=>setTimeout(render,60));observer.observe(backup,{childList:true,characterData:true,subtree:true});}
  let savedCabinTab='';try{savedCabinTab=localStorage.getItem('onePieceWikiCabinSubtabV3')||'';}catch(_){}
  if(savedCabinTab==='arcs'){cabin.querySelectorAll('[data-cabin-tab]').forEach(button=>{const active=button.dataset.cabinTab==='arcs';button.classList.toggle('active',active);button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;});cabin.querySelectorAll('.cabin-tab-panel').forEach(item=>{item.hidden=item.id!=='cabinPaneArcStats';});}
  render();
})();

